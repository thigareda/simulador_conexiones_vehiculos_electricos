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

  var WORLD_SILHOUETTE_D = "M381,42 L417,48 L417,56 L440,54 L440,59 L435,59 L432,65 L426,65 L420,71 L429,80 L423,89 L426,98 L417,101 L417,116 L411,116 L408,125 L387,128 L384,137 L372,137 L366,143 L366,152 L360,161 L348,158 L342,152 L342,146 L336,143 L336,137 L333,137 L336,122 L330,122 L324,92 L321,89 L295,89 L295,83 L286,77 L292,71 L304,71 L304,65 L289,62 L289,68 L280,68 L280,74 L271,77 L271,86 L265,86 L268,95 L247,95 L247,101 L274,101 L274,107 L289,110 L298,119 L298,125 L307,128 L312,137 L310,137 L310,143 L304,137 L298,137 L307,146 L304,155 L289,152 L289,146 L271,143 L271,140 L280,140 L280,134 L286,134 L286,128 L277,125 L280,131 L274,131 L274,122 L262,119 L262,134 L256,134 L256,140 L265,149 L256,152 L256,149 L250,149 L250,143 L244,143 L244,146 L238,146 L238,152 L229,155 L229,167 L235,172 L244,172 L247,178 L259,178 L259,187 L268,190 L274,169 L271,169 L271,155 L265,155 L265,152 L286,152 L295,167 L304,167 L304,161 L307,161 L310,169 L315,169 L315,178 L321,178 L327,184 L327,199 L336,202 L336,211 L333,211 L333,208 L321,205 L324,196 L315,196 L312,202 L310,202 L310,196 L301,196 L301,202 L307,202 L307,211 L318,208 L318,214 L312,214 L307,220 L292,217 L292,226 L283,226 L277,247 L271,247 L262,256 L265,277 L262,277 L256,262 L241,262 L241,265 L226,262 L220,268 L220,288 L226,294 L235,294 L238,285 L247,285 L244,300 L259,303 L256,318 L265,324 L256,324 L256,318 L250,318 L247,309 L238,309 L229,300 L220,303 L220,300 L202,294 L199,282 L190,277 L188,268 L182,268 L182,271 L190,282 L182,277 L182,271 L176,271 L176,262 L182,262 L182,259 L173,262 L170,250 L164,250 L155,241 L152,202 L143,199 L143,190 L128,187 L128,184 L134,184 L134,175 L122,175 L122,167 L92,158 L92,164 L74,164 L74,167 L80,167 L80,172 L68,169 L68,175 L57,178 L65,172 L65,167 L42,164 L45,149 L51,149 L51,143 L39,140 L45,134 L51,137 L51,131 L42,128 L42,122 L51,122 L60,113 L80,113 L80,116 L113,119 L113,122 L125,122 L125,119 L170,122 L167,107 L161,107 L161,113 L149,110 L152,98 L161,95 L161,98 L173,98 L179,104 L202,101 L202,116 L211,116 L208,122 L217,122 L217,119 L223,119 L226,110 L214,113 L208,104 L211,101 L226,104 L226,95 L211,95 L202,86 L214,83 L214,86 L220,86 L220,92 L226,92 L223,83 L226,83 L229,71 L223,68 L223,62 L235,54 L250,54 L259,48 L286,48 L286,45 L289,48 L310,48 L315,54 L327,54 L327,51 L348,51 L351,54 L351,48 L357,48 L357,45 L381,45 Z M310,54 L307,54 L307,59 L315,59 L315,54 L312,54 Z M622,54 L625,54 L625,59 L643,59 L643,62 L607,65 L616,56 L619,59 L622,56 Z M595,59 L604,59 L598,65 L595,62 Z M714,59 L726,59 L726,65 L741,68 L747,83 L765,86 L768,101 L780,101 L780,104 L807,101 L810,113 L815,113 L815,110 L824,113 L824,110 L839,107 L836,95 L830,95 L824,89 L851,89 L848,95 L842,95 L845,107 L863,107 L866,113 L887,113 L890,119 L935,119 L935,122 L940,122 L952,131 L961,131 L967,137 L961,143 L940,140 L938,143 L940,152 L929,152 L920,161 L902,161 L902,167 L896,167 L899,175 L893,175 L893,181 L884,193 L878,190 L878,172 L887,169 L887,164 L893,164 L899,155 L893,155 L893,158 L881,155 L875,161 L875,167 L842,164 L827,178 L827,184 L845,181 L845,196 L848,196 L845,217 L851,217 L851,220 L839,223 L839,229 L842,229 L839,247 L827,247 L827,250 L821,247 L821,253 L815,253 L815,259 L810,259 L812,247 L827,244 L827,238 L836,238 L842,202 L836,202 L833,211 L821,223 L812,223 L807,229 L810,247 L804,247 L804,253 L801,253 L798,232 L783,232 L783,238 L792,238 L792,241 L786,241 L789,268 L783,271 L783,277 L777,282 L762,285 L759,294 L756,294 L759,285 L750,288 L750,297 L756,300 L756,315 L750,321 L741,318 L741,309 L732,309 L732,321 L735,321 L735,327 L741,327 L741,339 L744,339 L741,348 L750,348 L747,360 L768,363 L768,366 L804,366 L804,369 L798,369 L798,372 L795,369 L786,369 L786,372 L783,369 L762,369 L762,366 L750,366 L735,351 L729,351 L729,339 L720,339 L720,330 L726,330 L729,336 L735,336 L735,330 L729,324 L726,300 L717,300 L711,285 L699,285 L688,300 L682,300 L682,321 L685,321 L685,327 L682,327 L682,324 L670,321 L664,294 L661,294 L661,288 L652,285 L649,277 L631,277 L631,274 L619,271 L619,277 L628,282 L622,288 L622,294 L595,306 L595,309 L586,309 L586,315 L601,315 L601,312 L607,312 L607,315 L604,315 L601,330 L577,351 L577,360 L574,360 L577,390 L562,398 L565,413 L560,413 L554,431 L545,440 L521,443 L521,434 L518,434 L512,413 L509,413 L509,401 L503,395 L506,363 L497,354 L497,333 L488,333 L485,327 L449,333 L446,327 L438,324 L438,318 L429,309 L429,297 L432,297 L429,282 L435,277 L435,268 L429,268 L429,265 L443,268 L446,256 L455,250 L455,241 L449,241 L449,220 L470,220 L470,211 L461,205 L461,202 L467,202 L467,196 L461,196 L458,190 L446,193 L446,181 L455,178 L452,169 L464,167 L476,193 L482,193 L485,187 L494,184 L494,172 L497,172 L497,167 L488,169 L485,152 L500,146 L500,140 L506,140 L506,134 L524,116 L536,116 L536,113 L554,116 L560,122 L580,128 L580,134 L586,134 L586,125 L592,125 L592,131 L598,131 L598,122 L601,122 L601,128 L610,122 L631,125 L631,119 L646,122 L646,113 L652,110 L655,101 L661,104 L661,110 L667,110 L667,104 L682,107 L682,101 L696,101 L696,95 L708,92 L708,89 L720,89 L720,86 L732,89 L738,83 L738,77 L717,71 L717,68 L708,68 L714,62 Z M524,62 L533,62 L542,68 L539,71 L524,68 L518,86 L509,83 L509,77 L500,71 L500,65 L524,65 Z M199,68 L214,71 L214,77 L208,80 L199,71 Z M235,77 L232,77 L232,83 L244,83 L244,77 L238,77 Z M527,74 L536,80 L527,80 L527,77 Z M176,77 L188,77 L188,80 L179,80 L179,86 L185,92 L190,92 L190,83 L193,83 L193,89 L199,89 L199,95 L179,98 L179,92 L155,89 L164,80 L173,80 L173,83 L176,80 Z M244,86 L241,86 L241,92 L250,92 L250,86 L247,86 Z M643,83 L652,83 L652,86 L637,89 L619,101 L622,116 L607,113 L607,107 L613,104 L613,98 L622,89 L643,86 Z M244,95 L229,110 L232,110 L235,122 L244,122 L244,131 L250,131 L253,119 L241,116 L244,98 Z M854,92 L866,92 L866,95 L854,95 Z M940,110 L946,110 L938,116 L940,113 Z M158,134 L155,134 L155,140 L164,140 L164,134 L161,134 Z M414,134 L417,137 L432,134 L432,137 L438,137 L438,143 L420,149 L417,143 L411,143 L411,137 L414,137 Z M533,137 L518,152 L521,167 L515,169 L515,175 L509,175 L509,184 L527,181 L527,172 L533,167 L533,161 L527,161 L527,149 L536,143 L536,137 Z M565,137 L562,137 L565,146 L568,146 L568,137 Z M568,208 L562,211 L562,217 L557,211 L551,211 L545,226 L560,226 L560,223 L577,226 L577,220 L568,217 L571,208 Z M604,208 L595,211 L595,223 L601,226 L601,238 L613,241 L610,223 L604,220 L604,214 L610,214 L610,208 L607,208 Z M509,214 L506,214 L506,220 L515,226 L512,214 Z M497,217 L482,220 L482,226 L476,226 L473,235 L467,241 L461,241 L461,247 L467,247 L473,241 L497,241 L500,238 L503,253 L512,253 L515,259 L524,259 L524,253 L545,256 L545,259 L551,259 L551,256 L562,259 L565,247 L557,247 L557,241 L551,241 L551,244 L542,241 L539,232 L533,232 L533,241 L530,241 L530,235 L524,238 L524,232 L515,235 L509,226 L500,223 L500,217 Z M494,223 L497,223 L497,235 L494,235 L494,226 Z M601,262 L598,262 L598,268 L607,274 L607,280 L613,280 L616,271 L604,268 L604,262 Z M565,274 L562,277 L568,282 L568,294 L574,294 L574,303 L583,303 L580,291 L574,288 L574,280 L568,274 Z M259,280 L271,282 L277,288 L295,291 L295,294 L277,291 L277,297 L271,297 L271,285 L259,282 Z M786,294 L792,294 L789,306 L795,306 L801,312 L801,330 L798,327 L786,330 L792,324 L792,315 L786,312 L786,303 L783,303 L786,297 Z M283,312 L286,315 L292,315 L292,312 L295,315 L315,315 L315,321 L324,330 L339,330 L348,348 L369,351 L369,354 L381,357 L381,363 L384,363 L384,369 L372,381 L372,395 L369,395 L366,407 L351,410 L348,425 L339,428 L336,440 L327,443 L324,455 L312,455 L310,467 L304,470 L304,476 L301,476 L304,485 L295,494 L298,506 L304,506 L298,511 L286,508 L283,500 L277,500 L283,446 L289,437 L286,428 L289,428 L292,395 L274,384 L271,369 L262,363 L262,348 L271,339 L271,321 L277,321 L277,315 L283,315 Z M774,327 L780,327 L780,345 L798,342 L792,348 L792,360 L783,360 L783,348 L777,348 L777,357 L759,354 L756,339 L762,339 L774,330 Z M804,339 L807,339 L807,351 L804,351 L804,342 Z M815,345 L821,351 L830,351 L830,348 L842,351 L851,360 L866,360 L866,363 L857,363 L857,369 L866,369 L866,375 L854,372 L854,366 L830,369 L833,360 L824,357 L824,363 L821,363 L821,354 L815,354 L815,348 Z M881,363 L890,366 L890,372 L881,366 Z M810,375 L827,378 L827,390 L833,390 L833,393 L839,393 L842,375 L845,375 L845,384 L851,384 L854,398 L860,398 L860,404 L872,416 L872,434 L866,437 L863,452 L842,455 L842,452 L836,452 L833,440 L824,443 L821,434 L801,434 L795,440 L774,443 L768,407 L774,401 L789,398 L789,393 L795,393 L801,381 L810,384 L810,378 Z M598,378 L604,381 L604,387 L601,387 L598,407 L589,416 L583,407 L586,390 L592,390 L598,381 Z M923,443 L938,455 L932,458 L932,464 L926,464 L917,473 L917,479 L905,479 L911,470 L917,470 L920,461 L926,461 L926,446 L923,446 Z M848,461 L857,461 L857,470 L851,470 L851,464 L848,464 Z";

  var WORLD_REGIONS = [
    { code: "CA", name_es: "Canadá", name_en: "Canada", name_zh: "加拿大", cx: 205, cy: 130 },
    { code: "US", name_es: "Estados Unidos", name_en: "United States", name_zh: "美国", cx: 195, cy: 198 },
    { code: "MX", name_es: "México", name_en: "Mexico", name_zh: "墨西哥", cx: 202, cy: 252 },
    { code: "CO", name_es: "Colombia", name_en: "Colombia", name_zh: "哥伦比亚", cx: 286, cy: 304 },
    { code: "BR", name_es: "Brasil", name_en: "Brazil", name_zh: "巴西", cx: 340, cy: 345 },
    { code: "AR", name_es: "Argentina", name_en: "Argentina", name_zh: "阿根廷", cx: 304, cy: 428 },
    { code: "GB", name_es: "Reino Unido", name_en: "United Kingdom", name_zh: "英国", cx: 468, cy: 150 },
    { code: "ES", name_es: "España", name_en: "Spain", name_zh: "西班牙", cx: 465, cy: 198 },
    { code: "FR", name_es: "Francia", name_en: "France", name_zh: "法国", cx: 484, cy: 176 },
    { code: "DE", name_es: "Alemania", name_en: "Germany", name_zh: "德国", cx: 508, cy: 162 },
    { code: "IN", name_es: "India", name_en: "India", name_zh: "印度", cx: 682, cy: 250 },
    { code: "CN", name_es: "China", name_en: "China", name_zh: "中国", cx: 742, cy: 206 },
    { code: "JP", name_es: "Japón", name_en: "Japan", name_zh: "日本", cx: 836, cy: 194 },
    { code: "AU", name_es: "Australia", name_en: "Australia", name_zh: "澳大利亚", cx: 825, cy: 392 }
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
    svg.setAttribute("viewBox", "30 35 945 485");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", t("visitas_by_country"));

    var land = document.createElementNS(SVG_NS, "path");
    land.setAttribute("d", WORLD_SILHOUETTE_D);
    land.setAttribute("fill", "color-mix(in srgb, var(--ddk-text-secondary) 28%, var(--ddk-bg-surface))");
    land.setAttribute("stroke", "var(--ddk-bg-surface)");
    land.setAttribute("stroke-width", "1");
    land.setAttribute("stroke-linejoin", "round");
    svg.appendChild(land);

    WORLD_REGIONS.forEach(function (reg) {
      var v = visitsByCode[reg.code] || 0;
      var hasInst = Boolean(activeInstCountries[reg.code]);
      if (v <= 0 && !hasInst) return;

      var g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "ddk-map-country");

      var halo = document.createElementNS(SVG_NS, "circle");
      halo.setAttribute("cx", String(reg.cx));
      halo.setAttribute("cy", String(reg.cy));
      halo.setAttribute("r", v > 0 ? "22" : "15");
      halo.setAttribute("fill", v > 0 ? "var(--ddk-accent-strong)" : "var(--ddk-accent)");
      halo.setAttribute("fill-opacity", "0.28");

      var dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", String(reg.cx));
      dot.setAttribute("cy", String(reg.cy));
      dot.setAttribute("r", v > 0 ? "10" : "7");
      dot.setAttribute("fill", v > 0 ? "var(--ddk-accent-strong)" : "var(--ddk-accent)");
      dot.setAttribute("stroke", "var(--ddk-bg-surface)");
      dot.setAttribute("stroke-width", "2");

      var lbl = document.createElementNS(SVG_NS, "text");
      lbl.setAttribute("x", String(reg.cx));
      lbl.setAttribute("y", String(reg.cy - 14));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("font-size", "16");
      lbl.setAttribute("font-weight", "800");
      lbl.setAttribute("fill", "var(--ddk-text-primary)");
      lbl.textContent = reg.code;

      var title = document.createElementNS(SVG_NS, "title");
      title.textContent = countryName(reg.code) + ": " + v;
      g.appendChild(halo);
      g.appendChild(dot);
      g.appendChild(lbl);
      g.appendChild(title);
      svg.appendChild(g);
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
