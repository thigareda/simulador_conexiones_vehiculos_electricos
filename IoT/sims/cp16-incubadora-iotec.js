/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-16 · Incubadora IoTec (bandeja automatizada + STC-3028 + finales de carrera) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.motorStall || (i.limitLeft && i.limitRight)) {
      return { motorDir: 0, heaterRelay: i.stcTempC < 37.5, faultStop: true, cycleDone: false };
    }
    var diff = i.targetDeg - i.angleDeg;
    var motorDir = 0;
    if (Math.abs(diff) > 1.5) {
      if (diff > 0 && !i.limitRight) motorDir = 1;
      else if (diff < 0 && !i.limitLeft) motorDir = -1;
    }
    var heaterRelay = i.prevHeater;
    if (i.stcTempC <= 37.4) heaterRelay = true;
    else if (i.stcTempC >= 37.9) heaterRelay = false;
    var cycleDone = (motorDir === 0 && Math.abs(diff) <= 1.5);
    return { motorDir: motorDir, heaterRelay: heaterRelay, faultStop: false, cycleDone: cycleDone };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202616);
    var p = opts.params || {};
    var targetAbs = R.clamp(p.targetDeg !== undefined ? p.targetDeg : 45, 25, 45);
    var loadFactor = R.clamp(p.loadFactor !== undefined ? p.loadFactor : 1.0, 0.6, 1.4);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var angle = 0, temp = 37.1, heater = true, trace = [];
    var reachOk = false, limitOk = true, stcOk = true, stallOk = true;

    for (var k = 0; k < steps; k++) {
      var target = (k >= 45 && k < 95) ? -targetAbs : targetAbs;
      var limL = angle <= -46, limR = angle >= 46;
      var stall = faultOn && k >= 75 && k <= 92;
      temp = R.clamp(temp + ((heater ? 0.52 : -0.34) + (rng() - 0.5) * 0.08) * dt, 35, 40);

      var r = ctrlFn({ angleDeg: angle, targetDeg: target, stcTempC: temp, limitLeft: limL, limitRight: limR, motorStall: stall, prevHeater: heater, step: k });
      var dir = Math.round(R.clamp(r.motorDir, -1, 1));
      heater = Boolean(r.heaterRelay);
      if (limR && dir > 0) limitOk = false;
      if (limL && dir < 0) limitOk = false;
      if (stall && (dir !== 0 || !r.faultStop)) stallOk = false;
      if (!stall && dir !== 0) {
        angle = R.clamp(angle + dir * (16.0 / loadFactor) * dt, -48, 48);
      }
      if (Math.abs(angle - target) <= 2.0) reachOk = true;
      if (k > 25 && (temp < 36.2 || temp > 38.8)) stcOk = false;

      trace.push({
        t: R.round2(k * dt), angleDeg: R.round1(angle), targetDeg: target, stcTempC: R.round1(temp),
        limitLeft: limL, limitRight: limR, motorStall: stall, motorDir: dir,
        heaterRelay: heater, faultStop: Boolean(r.faultStop), cycleDone: Boolean(r.cycleDone),
        serial: "angle=" + R.round1(angle) + ",target=" + target + ",temp=" + R.round1(temp) +
          ",stall=" + (stall ? 1 : 0) + ",fault=" + (r.faultStop ? 1 : 0)
      });
    }
    return { practice: "cp16", trace: trace, metrics: { reachOk: reachOk, limitOk: limitOk, stcOk: stcOk, stallOk: stallOk } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "tilt_reaches_target", label: "Bandeja alcanza ángulo objetivo (±45°)", passed: Boolean(m.reachOk) },
      { id: "limit_switch_protection", label: "Respeta finales de carrera izq/der", passed: Boolean(m.limitOk) },
      { id: "stc_thermal_band", label: "Control térmico tipo STC-3028 (36.2–38.8 °C)", passed: Boolean(m.stcOk) },
      { id: "stall_fault_stop", label: "Atasco motor (stall): paro inmediato + faultStop", passed: Boolean(m.stallOk) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Incubadora IoTec CP-16");
    R.svgEl("rect", { x: 24, y: 26, width: 204, height: 158, rx: 12, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    var beam = R.svgEl("g", { transform: "rotate(0 126 112)" }, svg);
    R.svgEl("rect", { x: 56, y: 106, width: 140, height: 12, rx: 4, fill: "#02C8A7" }, beam);
    R.svgEl("circle", { cx: 88, cy: 96, r: 7, fill: "#FDE68A" }, beam);
    R.svgEl("circle", { cx: 126, cy: 96, r: 7, fill: "#F8FAFC" }, beam);
    R.svgEl("circle", { cx: 164, cy: 96, r: 7, fill: "#FDE68A" }, beam);
    var swL = R.svgEl("rect", { x: 34, y: 138, width: 18, height: 14, rx: 3, fill: "#362759" }, svg);
    var swR = R.svgEl("rect", { x: 200, y: 138, width: 18, height: 14, rx: 3, fill: "#362759" }, svg);
    R.svgEl("text", { x: 126, y: 174, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10 }, svg, "BANDEJA IOTEC · STC-3028");
    var ang = R.addCardBox(svg, 246, 24, 134, 72, "#02C8A7", "ÁNGULO / OBJ.", "0° / 45°", "#02C8A7");
    var tmp = R.addCardBox(svg, 392, 24, 134, 72, "#F53240", "STC-3028 (°C)", "37.1°", "#F8FAFC");
    var mot = R.addCardBox(svg, 538, 24, 124, 72, "#F9BE02", "MOTORREDUCTOR", "STOP", "#F9BE02");
    var htr = R.addCardBox(svg, 246, 112, 134, 72, "#F53240", "RELÉ TÉRMICO", "ON", "#F53240");
    var stl = R.addCardBox(svg, 392, 112, 134, 72, "#F9BE02", "PARO ATASCO", "OK", "#22C55E");
    var cyc = R.addCardBox(svg, 538, 112, 124, 72, "#7CDBD5", "CICLO VOLTEO", "MOV", "#7CDBD5");
    var footer = R.addStatusFooter(svg);
    return { beam: beam, swL: swL, swR: swR, ang: ang, tmp: tmp, mot: mot, htr: htr, stl: stl, cyc: cyc, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.beam.setAttribute("transform", "rotate(" + f.angleDeg.toFixed(1) + " 126 112)");
    refs.swL.setAttribute("fill", f.limitLeft ? "#F9BE02" : "#362759");
    refs.swR.setAttribute("fill", f.limitRight ? "#F9BE02" : "#362759");
    refs.ang.textContent = f.angleDeg.toFixed(0) + "° / " + f.targetDeg + "°";
    refs.tmp.textContent = f.stcTempC.toFixed(1) + " °C";
    refs.mot.textContent = f.motorDir > 0 ? "DER (+1)" : (f.motorDir < 0 ? "IZQ (-1)" : "STOP (0)");
    refs.htr.textContent = f.heaterRelay ? "ON" : "OFF";
    refs.stl.textContent = f.faultStop ? "PARO!" : "OK";
    refs.stl.setAttribute("fill", f.faultStop ? "#F53240" : "#22C55E");
    refs.cyc.textContent = f.cycleDone ? "COMPLETO" : "EN CURSO";
    refs.footer.textContent = "Confianza A: bandeja real usa STC-3028 comercial (no confundir con propuesta previa ESP32).";
  }

  var sim = {
    id: "CP-16", practiceId: "cp16", defaultBoard: "uno",
    sliders: [
      { id: "targetDeg", label: "Ángulo objetivo", min: 25, max: 45, step: 5, value: 45, unit: "°" },
      { id: "loadFactor", label: "Inercia de carga huevos", min: 0.6, max: 1.4, step: 0.2, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
