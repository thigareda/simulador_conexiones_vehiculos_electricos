/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-20 · TechGuard (Alarma automotriz por rotura de cristal vs ruido base) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor && i.systemArmed) {
      return { glassBreakDetected: false, alarmSiren: true, falseAlarmFiltered: false, tamperAlert: true };
    }
    if (!i.systemArmed) {
      return { glassBreakDetected: false, alarmSiren: false, falseAlarmFiltered: false, tamperAlert: false };
    }
    var delta = i.impactG - i.baselineG;
    var isBreak = (delta >= 4.5 && i.vibDurationMs >= 8.0);
    var minorBump = (delta >= 1.2 && !isBreak);
    return { glassBreakDetected: isBreak, alarmSiren: isBreak, falseAlarmFiltered: minorBump, tamperAlert: false };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202420);
    var p = opts.params || {};
    var bump = R.clamp(p.bumpNoise !== undefined ? p.bumpNoise : 0.8, 0.2, 2.0);
    var armedParam = Number(p.armMode !== undefined ? p.armMode : 1) >= 1;
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var trace = [];
    var minorOk = true, breakOk = true, armOk = true, tamperOk = true;

    for (var k = 0; k < steps; k++) {
      var armed = armedParam ? (k >= 10) : false;
      var fault = faultOn && k >= 88 && k <= 104;
      var base = 0.55 + (rng() - 0.5) * 0.1;
      var bumpEvt = (k >= 24 && k <= 30);
      var breakEvt = (k >= 58 && k <= 64);
      var impact = base + (bumpEvt ? 1.8 * Math.min(1.5, bump) : 0) + (breakEvt ? 7.8 : 0);
      var dur = breakEvt ? 12.5 : (bumpEvt ? 4.0 : 1.0);

      var r = ctrlFn({ impactG: fault ? -1 : impact, baselineG: base, vibDurationMs: dur, systemArmed: armed, faultSensor: fault, step: k });
      if (bumpEvt && !breakEvt && r.glassBreakDetected) minorOk = false;
      if (armed && !fault && breakEvt && (!r.glassBreakDetected || !r.alarmSiren)) breakOk = false;
      if (!armed && r.alarmSiren) armOk = false;
      if (armed && fault && (!r.tamperAlert || !r.alarmSiren)) tamperOk = false;

      trace.push({
        t: R.round2(k * dt), impactG: fault ? -1 : R.round2(impact), baselineG: R.round2(base),
        vibDurationMs: dur, systemArmed: armed, faultSensor: fault,
        glassBreakDetected: Boolean(r.glassBreakDetected), alarmSiren: Boolean(r.alarmSiren),
        falseAlarmFiltered: Boolean(r.falseAlarmFiltered), tamperAlert: Boolean(r.tamperAlert),
        serial: "impact=" + (fault ? -1 : R.round2(impact)) + ",base=" + R.round2(base) +
          ",dur=" + dur + ",armed=" + (armed ? 1 : 0) + ",break=" + (r.glassBreakDetected ? 1 : 0) + ",siren=" + (r.alarmSiren ? 1 : 0)
      });
    }
    return { practice: "cp20", trace: trace, metrics: { minorOk: minorOk, breakOk: breakOk, armOk: armOk, tamperOk: tamperOk } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "filters_minor_bump", label: "Filtra golpes menores/tráfico (sin falsa alarma)", passed: Boolean(m.minorOk) },
      { id: "detects_glass_break", label: "Detecta rotura de cristal (delta >= 4.5g, dur >= 8ms)", passed: Boolean(m.breakOk) },
      { id: "respects_armed_state", label: "Respeta estado desarmado", passed: Boolean(m.armOk) },
      { id: "tamper_fault_safe", label: "Sabotaje sensor armado: tamperAlert + sirena", passed: Boolean(m.tamperOk) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador TechGuard CP-20");
    R.svgEl("path", { d: "M34 156 L58 52 L198 52 L212 156 Z", fill: "#1E3A5F", "fill-opacity": 0.45, stroke: "#7CDBD5", "stroke-width": 2.4 }, svg);
    var crack = R.svgEl("path", { d: "M124 98 L98 72 M124 98 L156 76 M124 98 L108 138 M124 98 L162 128", stroke: "#362759", "stroke-width": 3, "stroke-linecap": "round" }, svg);
    var piezo = R.svgEl("circle", { cx: 124, cy: 98, r: 9, fill: "#F9BE02", stroke: "#1A132B", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 124, y: 182, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "CRISTAL + PIEZO · CP-20");
    var imp = R.addCardBox(svg, 236, 24, 134, 72, "#F53240", "IMPACTO (g)", "0.55 g", "#22C55E");
    var bas = R.addCardBox(svg, 382, 24, 134, 72, "#7CDBD5", "BASELINE (g)", "0.55 g", "#7CDBD5");
    var dur = R.addCardBox(svg, 528, 24, 134, 72, "#F9BE02", "DURACIÓN", "1.0 ms", "#F9BE02");
    var bar = R.addBar(svg, 236, 108, 426, 16, "#22C55E");
    var arm = R.addCardBox(svg, 236, 136, 134, 54, "#02C8A7", "ARMADO", "SÍ", "#02C8A7");
    var brk = R.addCardBox(svg, 382, 136, 134, 54, "#F53240", "ROTURA", "NO", "#22C55E");
    var tmp = R.addCardBox(svg, 528, 136, 134, 54, "#F9BE02", "SABOTAJE", "OK", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { crack: crack, piezo: piezo, imp: imp, bas: bas, dur: dur, bar: bar, arm: arm, brk: brk, tmp: tmp, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.crack.setAttribute("stroke", f.glassBreakDetected ? "#F53240" : "#362759");
    refs.piezo.setAttribute("fill", f.alarmSiren ? "#F53240" : (f.falseAlarmFiltered ? "#F9BE02" : "#22C55E"));
    refs.imp.textContent = f.faultSensor ? "ERR" : f.impactG.toFixed(2) + " g";
    refs.bas.textContent = f.baselineG.toFixed(2) + " g";
    refs.dur.textContent = f.vibDurationMs.toFixed(1) + " ms";
    R.setBarPct(refs.bar, 426, f.faultSensor ? 0 : (f.impactG / 10) * 100, f.glassBreakDetected ? "#F53240" : (f.falseAlarmFiltered ? "#F9BE02" : "#22C55E"));
    refs.arm.textContent = f.systemArmed ? "ARMADO" : "DESARM.";
    refs.brk.textContent = f.glassBreakDetected ? "ROTURA!" : (f.falseAlarmFiltered ? "FILTRADO" : "NO");
    refs.brk.setAttribute("fill", f.glassBreakDetected ? "#F53240" : (f.falseAlarmFiltered ? "#F9BE02" : "#22C55E"));
    refs.tmp.textContent = f.tamperAlert ? "ALERTA!" : "OK";
    refs.tmp.setAttribute("fill", f.tamperAlert ? "#F53240" : "#22C55E");
    refs.footer.textContent = "POR_CONFIRMAR (2024) · En prototipo real definir paro automático de sirena.";
  }

  var sim = {
    id: "CP-20", practiceId: "cp20", defaultBoard: "nano",
    sliders: [
      { id: "bumpNoise", label: "Golpe accidental / tráfico", min: 0.2, max: 2.0, step: 0.2, value: 0.8, unit: "g" },
      { id: "armMode", label: "Sistema armado (0/1)", min: 0, max: 1, step: 1, value: 1, unit: "" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
