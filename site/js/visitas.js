// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Controlador cliente para visitas.html (Didaktikos v3.7.0)
 * - 100% tokens --ddk-*, cero innerHTML con datos API, cero descargas GeoIP.
 * - Mapa mundial SVG coroplético ligero (< 8 KB), sparklines, filtro institución/fechas,
 *   exportación CSV (BOM UTF-8) e impresión PDF (@media print).
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var currentRange = "all";
  var currentFrom = "";
  var currentTo = "";
  var currentInst = "";
  var lastData = null;

  var WORLD_REGIONS = [
    { code: "CA", name_es: "Canadá", name_en: "Canada", name_zh: "加拿大", d: "M90,55 L210,48 L225,95 L105,102 Z" },
    { code: "US", name_es: "Estados Unidos", name_en: "United States", name_zh: "美国", d: "M95,105 L220,100 L215,148 L112,148 Z" },
    { code: "MX", name_es: "México", name_en: "Mexico", name_zh: "墨西哥", d: "M115,152 L176,152 L190,192 L154,196 L124,174 Z" },
    { code: "CO", name_es: "Colombia", name_en: "Colombia", name_zh: "哥伦比亚", d: "M196,204 L230,204 L232,232 L198,232 Z" },
    { code: "BR", name_es: "Brasil", name_en: "Brazil", name_zh: "巴西", d: "M225,222 L292,232 L286,294 L232,286 Z" },
    { code: "AR", name_es: "Argentina", name_en: "Argentina", name_zh: "阿根廷", d: "M226,292 L262,296 L248,354 L222,346 Z" },
    { code: "ES", name_es: "España", name_en: "Spain", name_zh: "西班牙", d: "M356,122 L392,122 L390,146 L354,146 Z" },
    { code: "FR", name_es: "Francia", name_en: "France", name_zh: "法国", d: "M374,98 L408,98 L406,122 L372,122 Z" },
    { code: "DE", name_es: "Alemania", name_en: "Germany", name_zh: "德国", d: "M410,88 L438,88 L438,116 L410,116 Z" },
    { code: "GB", name_es: "Reino Unido", name_en: "United Kingdom", name_zh: "英国", d: "M358,76 L378,76 L378,98 L358,98 Z" },
    { code: "AF", name_es: "África", name_en: "Africa", name_zh: "非洲", d: "M366,162 L462,162 L478,248 L436,312 L392,262 Z" },
    { code: "IN", name_es: "India", name_en: "India", name_zh: "印度", d: "M534,154 L582,154 L568,214 L540,198 Z" },
    { code: "CN", name_es: "China", name_en: "China", name_zh: "中国", d: "M556,92 L674,88 L684,158 L586,162 L552,134 Z" },
    { code: "JP", name_es: "Japón", name_en: "Japan", name_zh: "日本", d: "M702,102 L722,96 L724,140 L702,144 Z" },
    { code: "AU", name_es: "Australia", name_en: "Australia", name_zh: "澳大利亚", d: "M636,264 L722,264 L728,324 L644,322 Z" }
  ];

  function getLang() {
    try {
      var l = localStorage.getItem("simulador_lang") || document.documentElement.lang || "es";
      return l === "en" || l === "zh" ? l : "es";
    } catch (_) {
      return "es";
    }
  }

  function t(key) {
    return (window.I18N && typeof window.I18N.t === "function") ? window.I18N.t(key) : key;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function countryName(code) {
    var l = getLang();
    for (var i = 0; i < WORLD_REGIONS.length; i++) {
      if (WORLD_REGIONS[i].code === code) {
        return WORLD_REGIONS[i]["name_" + l] || WORLD_REGIONS[i].name_es;
      }
    }
    return code;
  }

  function pctText(part, total) {
    if (!total || total <= 0) return "0 %";
    var val = Math.min(100, Math.round((part / total) * 1000) / 10);
    return val + " %";
  }

  function renderSparkline(container, series, field, strokeVar) {
    clearNode(container);
    if (!container) return;
    var pts = Array.isArray(series) && series.length ? series.map(function (r) { return Number(r[field] || 0); }) : [0, 0];
    if (pts.length === 1) pts = [pts[0], pts[0]];
    var maxV = Math.max.apply(null, pts.concat([1]));
    var w = 84;
    var h = 36;
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var coords = pts.map(function (v, i) {
      var x = Math.round((i / Math.max(1, pts.length - 1)) * (w - 6)) + 3;
      var y = h - 4 - Math.round((v / maxV) * (h - 10));
      return x + "," + y;
    }).join(" ");
    var poly = document.createElementNS(SVG_NS, "polyline");
    poly.setAttribute("fill", "none");
    poly.setAttribute("stroke", strokeVar);
    poly.setAttribute("stroke-width", "2.2");
    poly.setAttribute("stroke-linecap", "round");
    poly.setAttribute("stroke-linejoin", "round");
    poly.setAttribute("points", coords);
    svg.appendChild(poly);
    container.appendChild(svg);
  }

  function renderProgressBarSvg(pct, colorVar) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 200 10");
    svg.setAttribute("class", "ddk-visitas-bar-svg");
    svg.setAttribute("aria-hidden", "true");
    var bg = document.createElementNS(SVG_NS, "rect");
    bg.setAttribute("x", "0");
    bg.setAttribute("y", "1");
    bg.setAttribute("width", "200");
    bg.setAttribute("height", "8");
    bg.setAttribute("rx", "4");
    bg.setAttribute("fill", "var(--ddk-bg-surface-soft)");
    var fg = document.createElementNS(SVG_NS, "rect");
    fg.setAttribute("x", "0");
    fg.setAttribute("y", "1");
    fg.setAttribute("width", String(Math.max(0, Math.min(200, Math.round(pct * 2)))));
    fg.setAttribute("height", "8");
    fg.setAttribute("rx", "4");
    fg.setAttribute("fill", colorVar);
    svg.appendChild(bg);
    svg.appendChild(fg);
    return svg;
  }

  function renderWorldMap(container, byCountry, byUniversity) {
    clearNode(container);
    if (!container) return;
    var visitsByCode = {};
    (byCountry || []).forEach(function (c) { visitsByCode[c.code] = c.visits; });
    var activeInstCountries = {};
    (byUniversity || []).forEach(function (u) {
      if (u.countryCode) activeInstCountries[u.countryCode] = true;
    });

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 800 380");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", t("visitas_by_country"));

    WORLD_REGIONS.forEach(function (reg) {
      var path = document.createElementNS(SVG_NS, "path");
      var v = visitsByCode[reg.code] || 0;
      var hasInst = Boolean(activeInstCountries[reg.code]);
      path.setAttribute("d", reg.d);
      path.setAttribute("class", "ddk-map-country");
      path.setAttribute(
        "fill",
        v > 0
          ? "var(--ddk-accent-strong)"
          : (hasInst ? "var(--ddk-sky)" : "var(--ddk-border-subtle)")
      );
      path.setAttribute("stroke", "var(--ddk-bg-surface)");
      path.setAttribute("stroke-width", "1.5");
      var title = document.createElementNS(SVG_NS, "title");
      title.textContent = countryName(reg.code) + ": " + v;
      path.appendChild(title);
      svg.appendChild(path);
    });

    container.appendChild(svg);
  }

  function renderCountryList(container, rows, totalVisits) {
    clearNode(container);
    if (!container) return;
    if (!rows || !rows.length) {
      container.appendChild(el("p", "ddk-visitas-kpi__meta", t("visitas_empty_period")));
      return;
    }
    var list = el("div", "ddk-visitas-rows");
    var denom = Math.max(1, totalVisits || 0);
    rows.forEach(function (r) {
      var row = el("div");
      var top = el("div", "ddk-visitas-row__top");
      top.appendChild(el("span", "", countryName(r.code) + " (" + r.code + ")"));
      top.appendChild(el("span", "ddk-visitas-row__num", r.visits + " · " + pctText(r.visits, totalVisits)));
      var pct = totalVisits > 0 ? Math.min(100, (r.visits / denom) * 100) : 0;
      row.appendChild(top);
      row.appendChild(renderProgressBarSvg(pct, "var(--ddk-accent-strong)"));
      list.appendChild(row);
    });
    container.appendChild(list);
  }

  function renderStateList(container, rows) {
    clearNode(container);
    if (!container) return;
    if (!rows || !rows.length) {
      container.appendChild(el("p", "ddk-visitas-kpi__meta", t("visitas_empty_period")));
      return;
    }
    var maxV = Math.max.apply(null, rows.map(function (r) { return r.visits; }).concat([1]));
    var list = el("div", "ddk-visitas-rows");
    rows.forEach(function (r) {
      var row = el("div");
      var top = el("div", "ddk-visitas-row__top");
      top.appendChild(el("span", "", r.stateRegion + " (" + r.countryCode + ")"));
      top.appendChild(el("span", "ddk-visitas-row__num", String(r.visits)));
      row.appendChild(top);
      row.appendChild(renderProgressBarSvg((r.visits / maxV) * 100, "var(--ddk-sky)"));
      list.appendChild(row);
    });
    container.appendChild(list);
  }

  function renderUniversityList(container, rows) {
    clearNode(container);
    if (!container) return;
    if (!rows || !rows.length) {
      container.appendChild(el("p", "ddk-visitas-kpi__meta", t("visitas_empty_period")));
      return;
    }
    var maxV = Math.max.apply(null, rows.map(function (r) { return r.visits; }).concat([1]));
    var maxU = Math.max.apply(null, rows.map(function (r) { return r.registeredUsers; }).concat([1]));
    var list = el("div", "ddk-visitas-rows");

    rows.forEach(function (r, idx) {
      var item = el("div", "ddk-univ-item");
      var av = el("span", "ddk-univ-avatar" + (idx % 2 === 1 ? " ddk-univ-avatar--alt" : ""), String(r.code || "?").slice(0, 4));
      var body = el("div", "ddk-univ-body");
      body.appendChild(el("span", "ddk-univ-name", r.code + " · " + r.name));
      body.appendChild(el("span", "ddk-univ-meta", r.stateRegion + " (" + r.countryCode + ") · " + r.visits + " / " + r.registeredUsers));
      body.appendChild(renderProgressBarSvg((r.visits / maxV) * 100, "var(--ddk-purple)"));
      body.appendChild(renderProgressBarSvg((r.registeredUsers / maxU) * 100, "var(--ddk-aquamarine)"));
      item.appendChild(av);
      item.appendChild(body);
      list.appendChild(item);
    });
    container.appendChild(list);
  }

  function syncInstitutionOptions(catalog) {
    var sel = document.getElementById("visitas_inst_filter");
    if (!sel || !Array.isArray(catalog)) return;
    var prev = currentInst;
    while (sel.options.length > 1) sel.remove(1);
    catalog.forEach(function (inst) {
      var opt = document.createElement("option");
      opt.value = inst.code;
      opt.textContent = inst.code + " · " + inst.name;
      sel.appendChild(opt);
    });
    sel.value = prev;
  }

  function paintData(data) {
    lastData = data;
    var s = data.summary || {};
    var prev = data.previousSummary || {};
    var setText = function (id, txt) {
      var n = document.getElementById(id);
      if (n) n.textContent = txt;
    };

    setText("vk_users", String(s.registeredUsers || 0));
    setText("vk_total", String(s.totalVisits || 0));
    setText("vk_verified", String(s.verifiedVisits || 0));
    setText("vk_public", String(s.unknownVisits || 0));
    setText("vk_verified_pct", pctText(s.verifiedVisits || 0, s.totalVisits || 0));
    setText("vk_public_pct", pctText(s.unknownVisits || 0, s.totalVisits || 0));

    if (typeof prev.registeredUsersDeltaPct === "number") {
      setText("vk_users_delta", (prev.registeredUsersDeltaPct >= 0 ? "+" : "") + prev.registeredUsersDeltaPct + "%");
    } else {
      setText("vk_users_delta", t("visitas_kpi_users_sub"));
    }
    if (typeof prev.totalVisitsDeltaPct === "number") {
      setText("vk_visits_delta", (prev.totalVisitsDeltaPct >= 0 ? "+" : "") + prev.totalVisitsDeltaPct + "%");
    } else {
      setText("vk_visits_delta", t("visitas_kpi_total_sub"));
    }

    renderSparkline(document.getElementById("vk_users_spark"), data.dailySeries, "verifiedVisits", "var(--ddk-aquamarine)");
    renderSparkline(document.getElementById("vk_visits_spark"), data.dailySeries, "totalVisits", "var(--ddk-accent-strong)");

    syncInstitutionOptions(data.institutionsCatalog);
    renderWorldMap(document.getElementById("chart_world_map"), data.byCountry, data.byUniversity);
    renderCountryList(document.getElementById("chart_country"), data.byCountry, s.totalVisits || 0);
    renderStateList(document.getElementById("chart_state"), data.byState);
    renderUniversityList(document.getElementById("chart_university"), data.byUniversity);

    var upd = document.getElementById("visitas_updated_at");
    if (upd && data.generatedAt) {
      upd.textContent = t("visitas_updated_prefix") + " " + new Date(data.generatedAt).toLocaleString();
    }
  }

  function loadData() {
    if (window.location.protocol === "file:") return;
    var qs = ["range=" + encodeURIComponent(currentRange)];
    if (currentRange === "custom" && currentFrom && currentTo) {
      qs.push("from=" + encodeURIComponent(currentFrom));
      qs.push("to=" + encodeURIComponent(currentTo));
    }
    if (currentInst) qs.push("institution=" + encodeURIComponent(currentInst));

    fetch("/api/v1/stats/geo-breakdown?" + qs.join("&"))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.ok) paintData(data);
      })
      .catch(function () {});
  }

  function exportCsv() {
    if (!lastData) return;
    var lines = ["section,code,name,region,visits,registered_users"];
    var s = lastData.summary || {};
    lines.push(["summary", "ALL", "Total", "", s.totalVisits || 0, s.registeredUsers || 0].join(","));
    (lastData.byCountry || []).forEach(function (c) {
      lines.push(["country", c.code, '"' + countryName(c.code) + '"', "", c.visits, ""].join(","));
    });
    (lastData.byState || []).forEach(function (st) {
      lines.push(["state", st.countryCode, '"' + st.stateRegion + '"', st.countryCode, st.visits, ""].join(","));
    });
    (lastData.byUniversity || []).forEach(function (u) {
      lines.push(["university", u.code, '"' + String(u.name || "").replace(/"/g, '""') + '"', '"' + u.stateRegion + '"', u.visits, u.registeredUsers].join(","));
    });
    var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "didaktikos-visitas-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function init() {
    var btns = document.querySelectorAll("[data-visitas-range]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentRange = btn.getAttribute("data-visitas-range") || "all";
        btns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        loadData();
      });
    });

    var applyDates = document.getElementById("visitas_apply_dates");
    if (applyDates) {
      applyDates.addEventListener("click", function () {
        var fEl = document.getElementById("visitas_from");
        var tEl = document.getElementById("visitas_to");
        if (fEl && tEl && fEl.value && tEl.value) {
          currentFrom = fEl.value;
          currentTo = tEl.value;
          currentRange = "custom";
          btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          loadData();
        }
      });
    }

    var instSel = document.getElementById("visitas_inst_filter");
    if (instSel) {
      instSel.addEventListener("change", function () {
        currentInst = instSel.value || "";
        loadData();
      });
    }

    var csvBtn = document.getElementById("visitas_export_csv");
    if (csvBtn) csvBtn.addEventListener("click", exportCsv);

    var printBtn = document.getElementById("visitas_print_pdf");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

    var fbBtn = document.getElementById("visitas_feedback_btn");
    if (fbBtn) {
      fbBtn.addEventListener("click", function () {
        var fab = document.getElementById("ddk_feedback_fab");
        if (fab) fab.click();
      });
    }

    window.addEventListener("sim:langchange", function () {
      if (lastData) paintData(lastData);
    });

    loadData();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
