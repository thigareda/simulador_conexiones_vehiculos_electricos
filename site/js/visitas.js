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
    { code: "GL", name_es: "Groenlandia", name_en: "Greenland", name_zh: "格陵兰", d: "M330,22 L410,18 L435,44 L395,88 L355,90 L336,56 Z" },
    { code: "CA", name_es: "Canadá", name_en: "Canada", name_zh: "加拿大", d: "M82,82 L126,52 L212,48 L290,54 L318,86 L296,120 L255,118 L235,128 L122,124 L92,108 Z" },
    { code: "US", name_es: "Estados Unidos", name_en: "United States", name_zh: "美国", d: "M108,125 L254,125 L292,118 L302,136 L278,164 L264,190 L248,176 L218,178 L194,194 L144,182 L114,162 Z" },
    { code: "MX", name_es: "México", name_en: "Mexico", name_zh: "墨西哥", d: "M138,180 L195,192 L205,212 L228,224 L214,234 L182,226 L158,208 L142,196 Z" },
    { code: "CR", name_es: "Centroamérica", name_en: "Central America", name_zh: "中美洲", d: "M214,232 L238,242 L254,262 L244,268 L224,252 L208,240 Z" },
    { code: "CO", name_es: "Colombia", name_en: "Colombia", name_zh: "哥伦比亚", d: "M250,262 L286,260 L294,288 L266,304 L248,288 Z" },
    { code: "BR", name_es: "Brasil", name_en: "Brazil", name_zh: "巴西", d: "M282,272 L344,286 L378,318 L356,368 L314,390 L288,354 L274,316 Z" },
    { code: "AR", name_es: "Argentina", name_en: "Argentina", name_zh: "阿根廷", d: "M272,354 L312,386 L296,448 L272,472 L262,430 L264,376 Z" },
    { code: "GB", name_es: "Reino Unido", name_en: "United Kingdom", name_zh: "英国", d: "M452,96 L468,94 L472,118 L452,122 Z" },
    { code: "SE", name_es: "Escandinavia", name_en: "Scandinavia", name_zh: "北欧", d: "M486,52 L538,44 L554,74 L528,104 L496,98 L484,74 Z" },
    { code: "ES", name_es: "España", name_en: "Spain", name_zh: "西班牙", d: "M452,146 L486,144 L484,170 L452,170 Z" },
    { code: "FR", name_es: "Francia", name_en: "France", name_zh: "法国", d: "M466,120 L498,118 L500,146 L470,146 Z" },
    { code: "DE", name_es: "Alemania", name_en: "Germany", name_zh: "德国", d: "M500,108 L536,106 L544,142 L500,144 Z" },
    { code: "IT", name_es: "Italia", name_en: "Italy", name_zh: "意大利", d: "M506,146 L526,148 L538,176 L526,182 L512,162 Z" },
    { code: "RU", name_es: "Eurasia Norte", name_en: "Northern Eurasia", name_zh: "欧亚北部", d: "M544,54 L760,48 L885,68 L898,104 L792,114 L684,116 L552,112 Z" },
    { code: "AF", name_es: "África", name_en: "Africa", name_zh: "非洲", d: "M458,184 L538,182 L582,216 L608,248 L576,304 L554,368 L522,380 L496,312 L462,256 L444,218 Z" },
    { code: "SA", name_es: "Medio Oriente", name_en: "Middle East", name_zh: "中东", d: "M560,164 L628,162 L636,204 L592,226 L566,196 Z" },
    { code: "IN", name_es: "India", name_en: "India", name_zh: "印度", d: "M658,174 L708,176 L692,238 L674,244 L658,202 Z" },
    { code: "CN", name_es: "China", name_en: "China", name_zh: "中国", d: "M668,120 L774,114 L806,142 L794,186 L748,198 L704,188 L664,162 Z" },
    { code: "JP", name_es: "Japón", name_en: "Japan", name_zh: "日本", d: "M832,130 L852,122 L856,164 L836,174 L828,154 Z" },
    { code: "ID", name_es: "Sudeste Asiático", name_en: "SE Asia", name_zh: "东南亚", d: "M726,206 L776,214 L816,252 L792,266 L734,252 Z" },
    { code: "AU", name_es: "Australia", name_en: "Australia", name_zh: "澳大利亚", d: "M764,312 L846,302 L884,344 L868,396 L812,402 L758,372 Z" }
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
    svg.setAttribute("viewBox", "60 10 860 475");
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
          : (hasInst ? "var(--ddk-accent)" : "color-mix(in srgb, var(--ddk-text-secondary) 26%, var(--ddk-bg-surface))")
      );
      path.setAttribute("stroke", "var(--ddk-bg-surface)");
      path.setAttribute("stroke-width", "1.6");
      path.setAttribute("stroke-linejoin", "round");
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
