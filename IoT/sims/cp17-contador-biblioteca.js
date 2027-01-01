/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-17 · Contador de personas de biblioteca (barrera cuadratura A/B) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    var inC = Number(i.prevIn) || 0, outC = Number(i.prevOut) || 0;
    if (i.faultBeam) {
      return { inCount: inC, outCount: outC, currentInside: Math.max(0, inC - outC), alarm: true };
    }
    if (i.beamB && !i.prevB && i.prevA) inC++;
    else if (i.beamA && !i.prevA && i.prevB) outC++;
    return { inCount: inC, outCount: outC, currentInside: Math.max(0, inC - outC), alarm: false };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var p = opts.params || {};
    var rush = R.clamp(p.rushHour !== undefined ? p.rushHour : 1.0, 0.5, 1.8);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var inC = 0, outC = 0, prevA = false, prevB = false, trace = [];
    var nonNeg = true, faultFreeze = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 82 && k <= 98;
      var slot = k % Math.max(4, Math.round(6 / rush));
      var beamA = false, beamB = false;
      if (fault) { beamA = true; beamB = true; }
      else if (k < 55) { // Flujo entrada A -> B
        if (slot === 0) beamA = true;
        else if (slot === 1) { beamA = true; beamB = true; }
        else if (slot === 2) beamB = true;
      } else if (k >= 60) { // Flujo salida B -> A
        if (slot === 0) beamB = true;
        else if (slot === 1) { beamA = true; beamB = true; }
        else if (slot === 2) beamA = true;
      }

      var bIn = inC, bOut = outC;
      var r = ctrlFn({ beamA: beamA, beamB: beamB, prevA: prevA, prevB: prevB, faultBeam: fault, prevIn: inC, prevOut: outC, step: k });
      inC = Math.max(0, Math.round(r.inCount));
      outC = Math.max(0, Math.round(r.outCount));
      var cur = Math.round(r.currentInside);
      if (cur < 0) nonNeg = false;
      if (fault && (inC !== bIn || outC !== bOut || !r.alarm)) faultFreeze = false;
      prevA = beamA; prevB = beamB;

      trace.push({
        t: R.round2(k * dt), beamA: beamA, beamB: beamB, inCount: inC, outCount: outC,
        currentInside: cur, alarm: Boolean(r.alarm), faultBeam: fault,
        serial: "hora=11,in=" + inC + ",out=" + outC + ",actual=" + cur + ",fault=" + (fault ? 1 : 0)
      });
    }
    return { practice: "cp17", trace: trace, metrics: { inOk: inC > 0, outOk: outC > 0, nonNeg: nonNeg, faultFreeze: faultFreeze } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "direction_in_detect", label: "Detecta entradas en cuadratura (A→B)", passed: Boolean(m.inOk) },
      { id: "direction_out_detect", label: "Detecta salidas en cuadratura (B→A)", passed: Boolean(m.outOk) },
      { id: "non_negative_occupancy", label: "Ocupación siempre >= 0", passed: Boolean(m.nonNeg) },
      { id: "fault_freeze", label: "Haz obstruido: congela conteo y alarma ON", passed: Boolean(m.faultFreeze) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Contador Biblioteca CP-17");
    R.svgEl("rect", { x: 24, y: 26, width: 196, height: 158, rx: 12, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 122, y: 50, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5, "font-weight": 700 }, svg, "BARRERA ÓPTICA A/B");
    var lA = R.svgEl("line", { x1: 78, y1: 68, x2: 78, y2: 166, stroke: "#02C8A7", "stroke-width": 5, "stroke-dasharray": "6 5" }, svg);
    var lB = R.svgEl("line", { x1: 166, y1: 68, x2: 166, y2: 166, stroke: "#F9BE02", "stroke-width": 5, "stroke-dasharray": "6 5" }, svg);
    R.svgEl("text", { x: 78, y: 179, "text-anchor": "middle", fill: "#02C8A7", "font-size": 10, "font-weight": 700 }, svg, "HAZ A");
    R.svgEl("text", { x: 166, y: 179, "text-anchor": "middle", fill: "#F9BE02", "font-size": 10, "font-weight": 700 }, svg, "HAZ B");
    var inV = R.addCardBox(svg, 240, 24, 134, 72, "#02C8A7", "ENTRADAS", "0", "#02C8A7");
    var outV = R.addCardBox(svg, 386, 24, 134, 72, "#F9BE02", "SALIDAS", "0", "#F9BE02");
    var cur = R.addCardBox(svg, 532, 24, 130, 72, "#7CDBD5", "ADENTRO", "0", "#7CDBD5");
    R.svgEl("text", { x: 244, y: 120, fill: "#CBD5E1", "font-size": 10.5 }, svg, "Ocupación instantánea:");
    var bar = R.addBar(svg, 240, 130, 422, 18, "#7CDBD5");
    var alm = R.svgEl("text", { x: 451, y: 172, "text-anchor": "middle", fill: "#22C55E", "font-size": 13, "font-weight": 700 }, svg, "ESTADO: OPERATIVO (ANÓNIMO)");
    var footer = R.addStatusFooter(svg);
    return { lA: lA, lB: lB, inV: inV, outV: outV, cur: cur, bar: bar, alm: alm, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.lA.setAttribute("stroke", f.beamA ? "#F53240" : "#02C8A7");
    refs.lB.setAttribute("stroke", f.beamB ? "#F53240" : "#F9BE02");
    refs.inV.textContent = String(f.inCount);
    refs.outV.textContent = String(f.outCount);
    refs.cur.textContent = String(f.currentInside);
    R.setBarPct(refs.bar, 422, Math.min(100, f.currentInside * 5), f.alarm ? "#F53240" : "#7CDBD5");
    refs.alm.textContent = f.alarm ? "OBSTRUCCIÓN DE HAZ — CONGELADO" : "ESTADO: OPERATIVO (ANÓNIMO)";
    refs.alm.setAttribute("fill", f.alarm ? "#F53240" : "#22C55E");
    refs.footer.textContent = "Confianza C · Privacidad por diseño: solo conteo estadístico, sin cámaras ni PII.";
  }

  var sim = {
    id: "CP-17", practiceId: "cp17", defaultBoard: "uno",
    sliders: [
      { id: "rushHour", label: "Intensidad hora pico", min: 0.5, max: 1.8, step: 0.1, value: 1.0, unit: "×" },
      { id: "backToBack", label: "Cruces simultáneos", min: 0, max: 1, step: 1, value: 0, unit: "" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
