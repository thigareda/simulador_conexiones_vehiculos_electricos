// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Bandeja de Triaje de Feedback con Material Design 3 Filter/Input/Assist Chips.
 * Se monta en #ddk_feedback_triage_panel para roles staff:
 * admin_global, admin_institucional, mantenimiento, profesor_evaluador.
 */
(function () {
  "use strict";

  var STAFF_ROLES = {
    admin_global: true,
    admin_institucional: true,
    mantenimiento: true,
    profesor_evaluador: true
  };

  var STRINGS = {
    es: {
      title: "Bandeja de Fallas y Mejoras (M3 Chips)",
      subtitle: "Clasificación automática y triaje colaborativo por institución.",
      searchPlaceholder: "Buscar código FB-..., texto o ruta...",
      all: "Todos",
      empty: "No hay reportes que coincidan con los filtros seleccionados.",
      promote: "Promover a ticket de mantenimiento",
      promoted: "Ticket",
      save: "Guardar estado",
      statusLabels: {
        new: "Nuevo",
        triaged: "En revisión",
        in_progress: "En progreso",
        resolved: "Resuelto",
        dismissed: "Descartado"
      }
    },
    en: {
      title: "Bugs & Improvements Triage (M3 Chips)",
      subtitle: "Automatic classification and institution-scoped triage.",
      searchPlaceholder: "Search FB-... code, text or route...",
      all: "All",
      empty: "No reports match the active filter chips.",
      promote: "Promote to maintenance ticket",
      promoted: "Ticket",
      save: "Save status",
      statusLabels: {
        new: "New",
        triaged: "Triaged",
        in_progress: "In progress",
        resolved: "Resolved",
        dismissed: "Dismissed"
      }
    },
    zh: {
      title: "故障与改进分诊台（M3 标签）",
      subtitle: "自动分类与按高校隔离的协同处理。",
      searchPlaceholder: "搜索 FB-... 编号、内容或页面...",
      all: "全部",
      empty: "没有符合当前筛选标签的反馈。",
      promote: "升级为维护工单",
      promoted: "工单",
      save: "保存状态",
      statusLabels: {
        new: "新建",
        triaged: "审核中",
        in_progress: "处理中",
        resolved: "已解决",
        dismissed: "已忽略"
      }
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem("simulador_lang") || document.documentElement.lang || "es";
      return l === "en" || l === "zh" ? l : "es";
    } catch (_) {
      return "es";
    }
  }

  function t(k) {
    var l = getLang();
    return (STRINGS[l] && STRINGS[l][k]) || STRINGS.es[k] || k;
  }

  function chipLabel(c) {
    var l = getLang();
    if (l === "en") return c.label_en || c.labelEn || c.label_es || c.labelEs;
    if (l === "zh") return c.label_zh || c.labelZh || c.label_es || c.labelEs;
    return c.label_es || c.labelEs;
  }

  function mount() {
    var host = document.getElementById("ddk_feedback_triage_panel");
    if (!host || window.location.protocol === "file:") return;

    fetch("/api/v1/auth/me", { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.ok || !data.user) return;
        var roles = data.user.roles || [];
        var isStaff = roles.some(function (r) { return STAFF_ROLES[r.code]; });
        if (!isStaff) return;
        var canPromote = roles.some(function (r) { return r.code === "admin_global" || r.code === "mantenimiento"; });
        initPanel(host, canPromote);
      })
      .catch(function () {});
  }

  function initPanel(host, canPromote) {
    var activeChip = "";
    var searchQ = "";
    host.hidden = false;

    function load() {
      var qs = [];
      if (activeChip) qs.push("chip=" + encodeURIComponent(activeChip));
      if (searchQ) qs.push("q=" + encodeURIComponent(searchQ));
      fetch("/api/v1/feedback" + (qs.length ? "?" + qs.join("&") : ""), { credentials: "include" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !data.ok) return;
          render(data);
        })
        .catch(function () {});
    }

    function render(data) {
      while (host.firstChild) host.removeChild(host.firstChild);
      host.className = "ddk-triage-section";

      var head = document.createElement("div");
      head.className = "ddk-triage-head";

      var titleWrap = document.createElement("div");
      var h2 = document.createElement("h2");
      h2.textContent = t("title") + " (" + data.total + ")";
      var sub = document.createElement("p");
      sub.className = "ddk-fb-note";
      sub.textContent = t("subtitle");
      titleWrap.appendChild(h2);
      titleWrap.appendChild(sub);

      var search = document.createElement("input");
      search.type = "search";
      search.className = "ddk-triage-search";
      search.placeholder = t("searchPlaceholder");
      search.value = searchQ;
      search.addEventListener("change", function () {
        searchQ = search.value.trim();
        load();
      });

      head.appendChild(titleWrap);
      head.appendChild(search);
      host.appendChild(head);

      // Filter Chips
      var filterRow = document.createElement("div");
      filterRow.className = "ddk-chip-row";

      var allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "ddk-chip ddk-chip--filter";
      allBtn.setAttribute("aria-pressed", activeChip === "" ? "true" : "false");
      allBtn.textContent = t("all");
      allBtn.addEventListener("click", function () {
        activeChip = "";
        load();
      });
      filterRow.appendChild(allBtn);

      (data.chipsCatalog || []).forEach(function (c) {
        if (c.axis !== "tipo" && c.axis !== "estado" && c.axis !== "modulo") return;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ddk-chip ddk-chip--filter ddk-chip--tone-" + (c.tone_token || "neutral");
        btn.setAttribute("aria-pressed", activeChip === c.chip_code ? "true" : "false");
        btn.textContent = chipLabel(c) + " (" + (c.usage_count || 0) + ")";
        btn.addEventListener("click", function () {
          activeChip = activeChip === c.chip_code ? "" : c.chip_code;
          load();
        });
        filterRow.appendChild(btn);
      });
      host.appendChild(filterRow);

      var list = document.createElement("div");
      list.className = "ddk-triage-list";
      if (!data.items || !data.items.length) {
        var emptyP = document.createElement("p");
        emptyP.className = "ddk-fb-note";
        emptyP.textContent = t("empty");
        list.appendChild(emptyP);
        host.appendChild(list);
        return;
      }

      data.items.forEach(function (item) {
        var card = document.createElement("article");
        card.className = "ddk-triage-card";

        var meta = document.createElement("div");
        meta.className = "ddk-triage-meta";
        meta.textContent = item.publicCode + " · " + item.authorName + " (" + (item.authorRole || "") + (item.institutionCode ? " · " + item.institutionCode : "") + ") · " + item.pagePath;
        card.appendChild(meta);

        var body = document.createElement("p");
        body.className = "ddk-triage-comment";
        body.textContent = item.comment;
        card.appendChild(body);

        var chipsRow = document.createElement("div");
        chipsRow.className = "ddk-chip-row";
        (item.chips || []).forEach(function (ch) {
          var el = document.createElement("span");
          el.className = "ddk-chip ddk-chip--input ddk-chip--tone-" + (ch.toneToken || "neutral");
          el.textContent = chipLabel(ch);
          chipsRow.appendChild(el);
        });
        card.appendChild(chipsRow);

        var actions = document.createElement("div");
        actions.className = "ddk-triage-actions";

        var sel = document.createElement("select");
        sel.className = "ddk-triage-select";
        var labels = t("statusLabels");
        ["new", "triaged", "in_progress", "resolved", "dismissed"].forEach(function (st) {
          var opt = document.createElement("option");
          opt.value = st;
          opt.textContent = labels[st] || st;
          if (item.status === st) opt.selected = true;
          sel.appendChild(opt);
        });
        actions.appendChild(sel);

        var saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "ddk-chip ddk-chip--assist ddk-chip--tone-sky";
        saveBtn.textContent = t("save");
        saveBtn.addEventListener("click", function () {
          fetch("/api/v1/feedback/" + encodeURIComponent(item.publicCode), {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json", "X-Didaktikos-CSRF": "1" },
            body: JSON.stringify({ status: sel.value })
          }).then(function () { load(); });
        });
        actions.appendChild(saveBtn);

        if (item.promotedTicketCode) {
          var tk = document.createElement("span");
          tk.className = "ddk-chip ddk-chip--input ddk-chip--tone-ok";
          tk.textContent = t("promoted") + ": " + item.promotedTicketCode;
          actions.appendChild(tk);
        } else if (canPromote) {
          var promBtn = document.createElement("button");
          promBtn.type = "button";
          promBtn.className = "ddk-chip ddk-chip--assist ddk-chip--tone-golden";
          promBtn.textContent = t("promote");
          promBtn.addEventListener("click", function () {
            fetch("/api/v1/feedback/" + encodeURIComponent(item.publicCode) + "/promote-ticket", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json", "X-Didaktikos-CSRF": "1" },
              body: "{}"
            }).then(function () { load(); });
          });
          actions.appendChild(promBtn);
        }

        card.appendChild(actions);
        list.appendChild(card);
      });

      host.appendChild(list);
    }

    window.addEventListener("sim:langchange", load);
    load();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
