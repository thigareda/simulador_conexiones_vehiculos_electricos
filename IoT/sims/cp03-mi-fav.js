/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-03 · MI FAV (Pulsera de monitoreo y alertamiento — uso didáctico, no médico) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor || i.spo2Pct <= 0) {
      return { vibAlert: false, buzzerAlert: false, ledAlert: true, sosTx: false };
    }
    var lowSpo2 = i.spo2Pct < 92.0;
    var highBpm = i.bpm >= 120.0;
    var highStress = i.gsrStress >= 700.0;
    var vibAlert = i.prev.vibAlert ? (highStress || lowSpo2 || highBpm) : (i.gsrStress >= 750.0 || lowSpo2 || highBpm);
    var buzzerAlert = (lowSpo2 || (highBpm && highStress));
    var ledAlert = vibAlert || buzzerAlert;
    var sosTx = i.rfidValid && (lowSpo2 || (highBpm && i.gsrStress >= 780.0));
    return { vibAlert: vibAlert, buzzerAlert: buzzerAlert, ledAlert: ledAlert, sosTx: sosTx };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202303);
    var p = opts.params || {};
    var stressEvent = R.clamp(p.stressEvent !== undefined ? p.stressEvent : 0.8, 0, 1);
    var spo2Drop = R.clamp(p.spo2Drop !== undefined ? p.spo2Drop : 8, 0, 15);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var st = { vibAlert: false, buzzerAlert: false, ledAlert: false, sosTx: false };
    var trace = [];
    var spo2Ok = true, stressOk = true, rfidGateOk = true, faultNoSos = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 88 && k <= 104;
      var episode = (k >= 35 && k <= 62);
      var rfidValid = !(k >= 5 && k <= 18);
      var bpm = fault ? 0 : R.clamp(78 + (episode ? 58 * stressEvent : 0) + Math.sin(k * 0.4) * 5 + (rng() - 0.5) * 4, 0, 190);
      var spo2 = fault ? 0 : R.clamp(97.5 - (episode ? spo2Drop : 0) + (rng() - 0.5) * 0.8, 70, 100);
      var gsr = fault ? 0 : R.clamp(320 + (episode ? 560 * stressEvent : 0) + (rng() - 0.5) * 30, 0, 1023);

      var r = ctrlFn({ bpm: bpm, spo2Pct: spo2, gsrStress: gsr, rfidValid: rfidValid, faultSensor: fault, prev: st, step: k });
      st = { vibAlert: Boolean(r.vibAlert), buzzerAlert: Boolean(r.buzzerAlert), ledAlert: Boolean(r.ledAlert), sosTx: Boolean(r.sosTx) };

      if (!fault && spo2 < 91.5 && rfidValid && !st.sosTx) spo2Ok = false;
      if (!fault && gsr >= 780 && !st.vibAlert) stressOk = false;
      if (!rfidValid && st.sosTx) rfidGateOk = false;
      if (fault && (st.sosTx || !st.ledAlert)) faultNoSos = false;

      trace.push({
        t: R.round2(k * dt), bpm: Math.round(bpm), spo2Pct: R.round1(spo2),
        gsrStress: Math.round(gsr), rfidValid: rfidValid, faultSensor: fault,
        vibAlert: st.vibAlert, buzzerAlert: st.buzzerAlert, ledAlert: st.ledAlert, sosTx: st.sosTx,
        serial: "bpm=" + Math.round(bpm) + ",spo2=" + R.round1(spo2) + ",gsr=" + Math.round(gsr) +
          ",rfid=" + (rfidValid ? 1 : 0) + ",sos=" + (st.sosTx ? 1 : 0)
      });
    }
    return { practice: "cp03", trace: trace, metrics: { spo2Ok: spo2Ok, stressOk: stressOk, rfidGateOk: rfidGateOk, faultNoSos: faultNoSos } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "spo2_alert", label: "SOS seudonimizado ante SpO2 < 91.5 %", passed: Boolean(m.spo2Ok) },
      { id: "stress_hysteresis", label: "Alerta háptica ante GSR >= 780", passed: Boolean(m.stressOk) },
      { id: "rfid_gate", label: "Compuerta RFID evita SOS sin token válido", passed: Boolean(m.rfidGateOk) },
      { id: "fault_no_false_sos", label: "Falla sensor: LED técnico ON y CERO falso SOS", passed: Boolean(m.faultNoSos) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador MI FAV CP-03");
    R.svgEl("rect", { x: 40, y: 80, width: 160, height: 48, rx: 14, fill: "#362759" }, svg);
    R.svgEl("rect", { x: 76, y: 50, width: 88, height: 108, rx: 18, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2.4 }, svg);
    var led = R.svgEl("circle", { cx: 120, cy: 76, r: 9, fill: "#22C55E" }, svg);
    var sosBadge = R.svgEl("text", { x: 120, y: 112, "text-anchor": "middle", fill: "#7CDBD5", "font-size": 13, "font-weight": 700 }, svg, "OK");
    var rfidTxt = R.svgEl("text", { x: 120, y: 140, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 9.5 }, svg, "RFID: VÁLIDO");
    R.svgEl("text", { x: 120, y: 184, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10 }, svg, "PULSERA MI FAV (DIDÁCTICO)");
    var bpm = R.addCardBox(svg, 232, 24, 134, 72, "#F53240", "PULSO (BPM)", "78", "#F8FAFC");
    var spo2 = R.addCardBox(svg, 380, 24, 134, 72, "#02C8A7", "SpO2 (%)", "97.5%", "#7CDBD5");
    var gsr = R.addCardBox(svg, 528, 24, 134, 72, "#F9BE02", "GSR ESTRÉS", "320", "#F9BE02");
    var vib = R.addCardBox(svg, 232, 114, 134, 72, "#7CDBD5", "VIBRACIÓN", "OFF", "#F8FAFC");
    var buz = R.addCardBox(svg, 380, 114, 134, 72, "#F9BE02", "ZUMBADOR", "OFF", "#F8FAFC");
    var sos = R.addCardBox(svg, 528, 114, 134, 72, "#F53240", "TRAMA SOS", "NO", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { led: led, sosBadge: sosBadge, rfidTxt: rfidTxt, bpm: bpm, spo2: spo2, gsr: gsr, vib: vib, buz: buz, sos: sos, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.bpm.textContent = f.faultSensor ? "ERR" : String(f.bpm);
    refs.spo2.textContent = f.faultSensor ? "ERR" : f.spo2Pct.toFixed(1) + "%";
    refs.gsr.textContent = String(f.gsrStress);
    refs.vib.textContent = f.vibAlert ? "ON" : "OFF";
    refs.buz.textContent = f.buzzerAlert ? "ON" : "OFF";
    refs.sos.textContent = f.sosTx ? "ENVIADO" : "NO";
    refs.sos.setAttribute("fill", f.sosTx ? "#F53240" : "#22C55E");
    refs.led.setAttribute("fill", f.sosTx ? "#F53240" : (f.ledAlert ? "#F9BE02" : "#22C55E"));
    refs.sosBadge.textContent = f.faultSensor ? "DESPR." : (f.sosTx ? "SOS!" : (f.ledAlert ? "AVISO" : "OK"));
    refs.rfidTxt.textContent = "RFID: " + (f.rfidValid ? "TOKEN OK" : "SIN ID");
    refs.footer.textContent = "USO EDUCATIVO · NO MÉDICO · " + (f.faultSensor ? "FALLA SENSOR (NO SOS)" : (f.sosTx ? "SOS SEUDONIMIZADO" : "MONITOREO"));
  }

  var sim = {
    id: "CP-03", practiceId: "cp03", defaultBoard: "nano",
    sliders: [
      { id: "stressEvent", label: "Intensidad de evento estrés", min: 0, max: 1, step: 0.1, value: 0.8, unit: "" },
      { id: "spo2Drop", label: "Caída SpO2 simulada", min: 0, max: 15, step: 1, value: 8, unit: "%" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
