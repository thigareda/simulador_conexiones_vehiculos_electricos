// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Controlador cliente para visitas.html (datos verificados sin GeoIP externo).
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var currentRange = "all";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderSvgBars(container, rows, labelFn, valFn, color) {
    while (container.firstChild) container.removeChild(container.firstChild);
    if (!rows || !rows.length) {
      var empty = el("p", "ddk-visitas-kpi__lbl", "—");
      container.appendChild(empty);
      return;
    }
    var maxVal = Math.max.apply(null, rows.map(valFn).concat([1]));
    var rowH = 30;
    var h = rows.length * rowH + 8;
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 420 " + h);
    svg.setAttribute("class", "ddk-visitas-svg");
    svg.setAttribute("role", "img");

    rows.forEach(function (r, idx) {
      var y = idx * rowH + 6;
      var v = valFn(r);
      var w = Math.max(6, Math.round((v / maxVal) * 200));

      var txt = document.createElementNS(SVG_NS, "text");
      txt.setAttribute("x", "2");
      txt.setAttribute("y", String(y + 15));
      txt.setAttribute("font-size", "12");
      txt.setAttribute("fill", "currentColor");
      txt.textContent = String(labelFn(r)).slice(0, 26);

      var rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", "185");
      rect.setAttribute("y", String(y + 3));
      rect.setAttribute("width", String(w));
      rect.setAttribute("height", "16");
      rect.setAttribute("rx", "4");
      rect.setAttribute("fill", color);

      var num = document.createElementNS(SVG_NS, "text");
      num.setAttribute("x", String(192 + w));
      num.setAttribute("y", String(y + 15));
      num.setAttribute("font-size", "12");
      num.setAttribute("font-weight", "700");
      num.setAttribute("fill", "currentColor");
      num.textContent = String(v);

      svg.appendChild(txt);
      svg.appendChild(rect);
      svg.appendChild(num);
    });

    container.appendChild(svg);
  }

  function loadData() {
    if (window.location.protocol === "file:") return;
    fetch("/api/v1/stats/geo-breakdown?range=" + encodeURIComponent(currentRange))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.ok) return;
        var s = data.summary || {};
        var setNum = function (id, val) {
          var node = document.getElementById(id);
          if (node) node.textContent = String(val || 0);
        };
        setNum("vk_users", s.registeredUsers);
        setNum("vk_total", s.totalVisits);
        setNum("vk_verified", s.verifiedVisits);
        setNum("vk_public", s.unknownVisits);

        var cBox = document.getElementById("chart_country");
        var sBox = document.getElementById("chart_state");
        var uBox = document.getElementById("chart_university");
        if (cBox) renderSvgBars(cBox, data.byCountry, function (r) { return r.code; }, function (r) { return r.visits; }, "#0284c7");
        if (sBox) renderSvgBars(sBox, data.byState, function (r) { return r.stateRegion + " (" + r.countryCode + ")"; }, function (r) { return r.visits; }, "#0d9488");
        if (uBox) renderSvgBars(uBox, data.byUniversity, function (r) { return r.code + " · " + r.name; }, function (r) { return (r.visits || 0) + (r.registeredUsers || 0); }, "#8b5cf6");
      })
      .catch(function () {});
  }

  function init() {
    var btns = document.querySelectorAll("[data-visitas-range]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentRange = btn.getAttribute("data-visitas-range") || "all";
        btns.forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        loadData();
      });
    });
    loadData();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
