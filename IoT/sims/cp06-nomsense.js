/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-06 · NOMSense (Monitoreo ambiental laboral Arduino + Python) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { warnLuz: true, warnRuido: true, warnVib: true, warnTermico: true, alarmBuzzer: true };
    }
    var warnLuz = i.luzLux < 300.0;
    var warnRuido = i.ruidoDb >= 85.0;
    var warnVib = i.vibMs2 >= 5.0;
    var warnTermico = (i.tempC >= 30.0 || i.humPct >= 75.0);
    var alarmBuzzer = (warnRuido || warnVib || (warnLuz && warnTermico));
    return { warnLuz: warnLuz, warnRuido: warnRuido, warnVib: warnVib, warnTermico: warnTermico, alarmBuzzer: alarmBuzzer };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202506);
    var p = opts.params || {};
    var noiseGain = R.clamp(p.noiseGain !== undefined ? p.noiseGain : 1.0, 0.6, 1.4);
    var luxLevel = R.clamp(p.luxLevel !== undefined ? p.luxLevel : 1.0, 0.3, 1.4);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var trace = [];
    var luzOk = true, ruidoOk = true, vibOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 85 && k <= 102;
      var peak = (k >= 30 && k <= 62);
      var dim = (k >= 40 && k <= 75);
      var luz = fault ? -1 : R.clamp((dim ? 210 : 480) * luxLevel + (rng() - 0.5) * 18, 50, 900);
      var ruido = fault ? -1 : R.clamp((peak ? 93 : 72) * noiseGain + (rng() - 0.5) * 3, 45, 115);
      var vib = fault ? -1 : R.clamp((peak ? 6.2 : 1.8) * noiseGain + (rng() - 0.5) * 0.4, 0.2, 12);
      var hum = R.clamp(55 + (peak ? 18 : 0) + (rng() - 0.5) * 1.5, 25, 90);
      var temp = R.clamp(24.5 + (peak ? 7.5 : 0) + (rng() - 0.5) * 0.5, 16, 40);

      var r = ctrlFn({ luzLux: luz, ruidoDb: ruido, vibMs2: vib, humPct: hum, tempC: temp, faultSensor: fault, step: k });
      if (!fault && luz < 290 && !r.warnLuz) luzOk = false;
      if (!fault && ruido >= 86 && (!r.warnRuido || !r.alarmBuzzer)) ruidoOk = false;
      if (!fault && vib >= 5.2 && !r.warnVib) vibOk = false;
      if (fault && !r.alarmBuzzer) faultSafe = false;

      trace.push({
        t: R.round2(k * dt), luzLux: fault ? -1 : Math.round(luz), ruidoDb: fault ? -1 : R.round1(ruido),
        vibMs2: fault ? -1 : R.round1(vib), humPct: R.round1(hum), tempC: R.round1(temp),
        warnLuz: Boolean(r.warnLuz), warnRuido: Boolean(r.warnRuido), warnVib: Boolean(r.warnVib),
        warnTermico: Boolean(r.warnTermico), alarmBuzzer: Boolean(r.alarmBuzzer), faultSensor: fault,
        serial: "luz=" + (fault ? -1 : Math.round(luz)) + ",ruido=" + (fault ? -1 : R.round1(ruido)) +
          ",vib=" + (fault ? -1 : R.round1(vib)) + ",hum=" + R.round1(hum) + ",temp=" + R.round1(temp) +
          ",alarm=" + (r.alarmBuzzer ? 1 : 0)
      });
    }
    return { practice: "cp06", trace: trace, metrics: { luzOk: luzOk, ruidoOk: ruidoOk, vibOk: vibOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "light_threshold", label: "Alerta iluminación < 300 lx", passed: Boolean(m.luzOk) },
      { id: "noise_threshold", label: "Alerta ruido >= 85 dB + buzzer", passed: Boolean(m.ruidoOk) },
      { id: "vibration_threshold", label: "Alerta vibración >= 5.0 m/s²", passed: Boolean(m.vibOk) },
      { id: "fault_safe", label: "Falla sensor: buzzer ON (no falso cumplimiento)", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador NOMSense CP-06");
    var cL = R.addCardBox(svg, 24, 24, 120, 74, "#F9BE02", "LUZ (lx)", "480", "#F9BE02");
    var cR = R.addCardBox(svg, 156, 24, 120, 74, "#F53240", "RUIDO (dB)", "72.0", "#F8FAFC");
    var cV = R.addCardBox(svg, 288, 24, 120, 74, "#7CDBD5", "VIB (m/s²)", "1.8", "#7CDBD5");
    var cH = R.addCardBox(svg, 420, 24, 120, 74, "#02C8A7", "HUM (%)", "55.0", "#02C8A7");
    var cT = R.addCardBox(svg, 552, 24, 108, 74, "#F53240", "TEMP (°C)", "24.5", "#F8FAFC");
    var bL = R.addBar(svg, 24, 114, 120, 14, "#F9BE02");
    var bR = R.addBar(svg, 156, 114, 120, 14, "#02C8A7");
    var bV = R.addBar(svg, 288, 114, 120, 14, "#7CDBD5");
    var bH = R.addBar(svg, 420, 114, 120, 14, "#02C8A7");
    var bT = R.addBar(svg, 552, 114, 108, 14, "#F9BE02");
    var dot = R.addAlarmDot(svg, 54, 166);
    var stTxt = R.svgEl("text", { x: 84, y: 171, fill: "#F8FAFC", "font-size": 14, "font-weight": 700 }, svg, "BALIZA: EN CUMPLIMIENTO DIDÁCTICO");
    var footer = R.addStatusFooter(svg);
    return { cL: cL, cR: cR, cV: cV, cH: cH, cT: cT, bL: bL, bR: bR, bV: bV, bH: bH, bT: bT, dot: dot, stTxt: stTxt, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.cL.textContent = f.faultSensor ? "ERR" : String(f.luzLux);
    refs.cR.textContent = f.faultSensor ? "ERR" : f.ruidoDb.toFixed(1);
    refs.cV.textContent = f.faultSensor ? "ERR" : f.vibMs2.toFixed(1);
    refs.cH.textContent = f.humPct.toFixed(1) + "%";
    refs.cT.textContent = f.tempC.toFixed(1) + "°";
    R.setBarPct(refs.bL, 120, f.faultSensor ? 0 : (f.luzLux / 900) * 100, f.warnLuz ? "#F53240" : "#F9BE02");
    R.setBarPct(refs.bR, 120, f.faultSensor ? 0 : (f.ruidoDb / 115) * 100, f.warnRuido ? "#F53240" : "#22C55E");
    R.setBarPct(refs.bV, 120, f.faultSensor ? 0 : (f.vibMs2 / 12) * 100, f.warnVib ? "#F53240" : "#7CDBD5");
    R.setBarPct(refs.bH, 120, f.humPct, f.humPct >= 75 ? "#F9BE02" : "#02C8A7");
    R.setBarPct(refs.bT, 108, (f.tempC / 40) * 100, f.tempC >= 30 ? "#F53240" : "#02C8A7");
    refs.dot.setAttribute("fill", (f.alarmBuzzer || f.faultSensor) ? "#F53240" : "#22C55E");
    var alerts = [];
    if (f.warnLuz) alerts.push("LUZ"); if (f.warnRuido) alerts.push("RUIDO");
    if (f.warnVib) alerts.push("VIB"); if (f.warnTermico) alerts.push("TÉRM");
    refs.stTxt.textContent = f.faultSensor ? "FALLA INSTRUMENTO — CALIBRAR" : (alerts.length ? "ALERTA NOM (DIDÁCTICO): " + alerts.join(" · ") : "BALIZA: NORMAL");
    refs.footer.textContent = "Umbrales pedagógicos — verificar NOM vigente y calibración certificada en campo.";
  }

  var sim = {
    id: "CP-06", practiceId: "cp06", defaultBoard: "uno",
    sliders: [
      { id: "noiseGain", label: "Carga de ruido taller", min: 0.6, max: 1.4, step: 0.1, value: 1.0, unit: "×" },
      { id: "luxLevel", label: "Atenuación luminaria", min: 0.3, max: 1.4, step: 0.1, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
