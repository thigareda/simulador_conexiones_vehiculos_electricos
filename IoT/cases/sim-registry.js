/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Registro central de simuladores de casos de estudio IoT (CP-01..CP-20).
 * Compatible con navegador clásico (window.IOT_CASE_REGISTRY) y pruebas Node (CommonJS).
 * - Determinismo estricto con PRNG mulberry32 sembrado.
 * - Compatible con CSP estricta (solo createElementNS / textContent).
 */
(function (root) {
  "use strict";

  var registry = Object.create(null);
  var order = [];

  function mulberry32(seed) {
    var a = (Number(seed) || 2026) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    var n = Number(v);
    if (!Number.isFinite(n)) return lo;
    return n < lo ? lo : (n > hi ? hi : n);
  }

  function round1(v) {
    return Math.round(clamp(v, -1e9, 1e9) * 10) / 10;
  }

  function round2(v) {
    return Math.round(clamp(v, -1e9, 1e9) * 100) / 100;
  }

  function register(sim) {
    if (!sim || !sim.id || !sim.practiceId) return;
    var key = String(sim.practiceId).toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(registry, key)) {
      order.push(key);
    }
    registry[key] = sim;
  }

  function get(idOrPractice) {
    if (!idOrPractice) return null;
    var key = String(idOrPractice).toLowerCase().replace(/[^a-z0-9]/g, "");
    return Object.prototype.hasOwnProperty.call(registry, key) ? registry[key] : null;
  }

  function listCaseIds() {
    return order.slice().sort();
  }

  function listAll() {
    return listCaseIds().map(function (k) { return registry[k]; });
  }

  /** Utilidades CSP-safe para construir escenas SVG sin innerHTML */
  var SVG_NS = "http://www.w3.org/2000/svg";

  function clearEl(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function svgEl(tag, attrs, parent, text) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function createStage(parent, ariaLabel) {
    clearEl(parent);
    var svg = svgEl("svg", {
      class: "iot-stage-svg",
      viewBox: "0 0 680 245",
      role: "img",
      "aria-label": ariaLabel || "Simulación interactiva IoT"
    }, parent);
    svgEl("rect", { x: 0, y: 0, width: 680, height: 245, rx: 12, fill: "#1A132B" }, svg);
    return svg;
  }

  function addCardBox(svg, x, y, w, h, stroke, title, initValue, valueColor) {
    svgEl("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#281D42", stroke: stroke, "stroke-width": 1.6 }, svg);
    svgEl("text", { x: x + w / 2, y: y + 20, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5, "font-weight": 600 }, svg, title);
    return svgEl("text", {
      x: x + w / 2,
      y: y + h - 18,
      "text-anchor": "middle",
      fill: valueColor || "#F8FAFC",
      "font-size": 17,
      "font-weight": 700
    }, svg, initValue || "—");
  }

  function addBar(svg, x, y, w, h, fillColor) {
    svgEl("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#140E24", stroke: "#362759", "stroke-width": 1 }, svg);
    return svgEl("rect", { x: x + 1, y: y + 1, width: Math.max(0, w - 2) * 0.5, height: h - 2, rx: 3, fill: fillColor }, svg);
  }

  function setBarPct(rect, maxW, pct, color) {
    if (!rect) return;
    var p = clamp(pct, 0, 100) / 100;
    rect.setAttribute("width", (Math.max(0, maxW - 2) * p).toFixed(1));
    if (color) rect.setAttribute("fill", color);
  }

  function addStatusFooter(svg) {
    svgEl("rect", { x: 16, y: 204, width: 648, height: 28, rx: 8, fill: "#140E24", stroke: "rgba(124,219,213,0.2)" }, svg);
    return svgEl("text", {
      x: 340, y: 222, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 11.5, "font-weight": 600
    }, svg, "Listo");
  }

  function addAlarmDot(svg, cx, cy) {
    return svgEl("circle", { cx: cx, cy: cy, r: 9, fill: "#22C55E", stroke: "#140E24", "stroke-width": 2 }, svg);
  }

  var api = {
    register: register,
    get: get,
    listCaseIds: listCaseIds,
    listAll: listAll,
    mulberry32: mulberry32,
    clamp: clamp,
    round1: round1,
    round2: round2,
    clearEl: clearEl,
    svgEl: svgEl,
    createStage: createStage,
    addCardBox: addCardBox,
    addBar: addBar,
    setBarPct: setBarPct,
    addStatusFooter: addStatusFooter,
    addAlarmDot: addAlarmDot
  };

  if (root) root.IOT_CASE_REGISTRY = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
