/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-09 · Aqua-sense (Calidad de agua flotante + reposición 3Tanques) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { aireadorOn: true, valvRecirc: false, bombaB1: false, alarm: true };
    }
    var aireadorOn = i.prev.aireadorOn;
    if (i.doMgL < 5.0 || i.tempAguaC >= 30.0) aireadorOn = true;
    else if (i.doMgL >= 7.0 && i.tempAguaC <= 27.5) aireadorOn = false;

    var bombaB1 = i.prev.bombaB1;
    if (i.h1 < 60.0) bombaB1 = true;
    else if (i.h1 >= 88.0) bombaB1 = false;

    var valvRecirc = (i.h1 > 22.0 && i.h3 < 72.0 && i.phAgua >= 6.5 && i.phAgua <= 8.5);
    var alarm = (i.doMgL < 4.0 || i.phAgua < 6.5 || i.phAgua > 8.6 || i.h1 > 95.0 || i.h3 > 95.0);
    return { aireadorOn: aireadorOn, valvRecirc: valvRecirc, bombaB1: bombaB1, alarm: alarm };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202609);
    var p = opts.params || {};
    var bioLoad = R.clamp(p.bioLoad !== undefined ? p.bioLoad : 1.1, 0.5, 1.8);
    var heatWave = R.clamp(p.heatWave !== undefined ? p.heatWave : 1.0, 0.6, 1.5);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var doMgL = 6.8, ph = 7.4, temp = 25.0, h1 = 55.0, h2 = 42.0, h3 = 35.0;
    var st = { aireadorOn: false, valvRecirc: false, bombaB1: true, alarm: false };
    var trace = [];
    var doOk = true, phOk = true, tempCompOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 86 && k <= 104;
      var warm = (k >= 25 && k <= 70) ? 1.8 * heatWave : 0.2;
      temp = R.clamp(temp + (warm - (st.aireadorOn ? 1.0 : 0)) * dt, 18, 36);
      var doSat = R.clamp(11.0 - 0.14 * temp, 5.2, 9.5);
      doMgL = R.clamp(doMgL + (-1.45 * bioLoad + (st.aireadorOn ? 2.8 : 0) + (doSat - doMgL) * 0.08 + (rng() - 0.5) * 0.15) * dt, 1.5, 9.5);
      ph = R.clamp(ph + ((k >= 50 && k <= 76) ? 0.32 : -0.08) * dt + (rng() - 0.5) * 0.03, 5.8, 9.4);

      var q1 = st.bombaB1 ? 12.0 : 0;
      var qR = st.valvRecirc && h1 > 2 ? 8.0 : 0;
      h1 = R.clamp(h1 + (q1 - qR) * dt, 0, 100);
      h2 = R.clamp(h2 + (qR * 0.5 - 2.0) * dt, 10, 95);
      h3 = R.clamp(h3 + (qR - 4.2) * dt, 10, 96);

      var r = ctrlFn({ doMgL: fault ? 0 : doMgL, phAgua: ph, tempAguaC: temp, h1: h1, h2: h2, h3: h3, faultSensor: fault, prev: st, step: k });
      st = { aireadorOn: Boolean(r.aireadorOn), valvRecirc: Boolean(r.valvRecirc), bombaB1: Boolean(r.bombaB1), alarm: Boolean(r.alarm) };

      if (!fault && doMgL < 4.9 && !st.aireadorOn) doOk = false;
      if (!fault && (ph > 8.65 || ph < 6.45) && !st.alarm) phOk = false;
      if (!fault && temp >= 30.2 && !st.aireadorOn) tempCompOk = false;
      if (fault && (!st.aireadorOn || st.bombaB1 || !st.alarm)) faultSafe = false;

      trace.push({
        t: R.round2(k * dt), doMgL: fault ? 0 : R.round1(doMgL), phAgua: R.round2(ph), tempAguaC: R.round1(temp),
        h1: R.round1(h1), h2: R.round1(h2), h3: R.round1(h3),
        aireadorOn: st.aireadorOn, valvRecirc: st.valvRecirc, bombaB1: st.bombaB1, alarm: st.alarm, faultSensor: fault,
        serial: "do=" + (fault ? 0 : R.round1(doMgL)) + ",ph=" + R.round2(ph) + ",temp=" + R.round1(temp) +
          ",h1=" + R.round1(h1) + ",aireador=" + (st.aireadorOn ? 1 : 0) + ",alarm=" + (st.alarm ? 1 : 0)
      });
    }
    return { practice: "cp09", trace: trace, metrics: { doOk: doOk, phOk: phOk, tempCompOk: tempCompOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "do_aeration", label: "Aireador activo con DO < 5.0 mg/L", passed: Boolean(m.doOk) },
      { id: "ph_alarm", label: "Alarma ante pH fuera de banda (6.5–8.6)", passed: Boolean(m.phOk) },
      { id: "temp_compensation", label: "Aireación preventiva a temp >= 30 °C", passed: Boolean(m.tempCompOk) },
      { id: "fault_safe", label: "Falla sonda: aireador ON (supervivencia), B1 OFF y alarma", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Aqua-sense CP-09");
    R.svgEl("rect", { x: 20, y: 74, width: 210, height: 96, rx: 14, fill: "#0F3D4C", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    R.svgEl("rect", { x: 96, y: 50, width: 58, height: 34, rx: 10, fill: "#F9BE02", stroke: "#1A132B", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 125, y: 71, "text-anchor": "middle", fill: "#1A132B", "font-size": 9, "font-weight": 700 }, svg, "BOYA");
    var bubbles = R.svgEl("line", { x1: 54, y1: 124, x2: 196, y2: 124, stroke: "#362759", "stroke-width": 5, "stroke-dasharray": "4 8" }, svg);
    var dot = R.addAlarmDot(svg, 206, 46);
    R.svgEl("text", { x: 125, y: 188, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "ESTANQUE AQUA-SENSE · CP-09");
    var doV = R.addCardBox(svg, 248, 24, 130, 72, "#02C8A7", "OXÍGENO (mg/L)", "6.8", "#02C8A7");
    var phV = R.addCardBox(svg, 390, 24, 130, 72, "#F9BE02", "pH AGUA", "7.40", "#F8FAFC");
    var tmV = R.addCardBox(svg, 532, 24, 130, 72, "#F53240", "TEMP AGUA", "25.0°", "#F8FAFC");
    var air = R.addCardBox(svg, 248, 112, 130, 72, "#02C8A7", "AIREADOR", "OFF", "#F8FAFC");
    var b1 = R.addCardBox(svg, 390, 112, 130, 72, "#7CDBD5", "BOMBA B1 / T1", "55%", "#7CDBD5");
    var rc = R.addCardBox(svg, 532, 112, 130, 72, "#F9BE02", "RECIRC. / T3", "35%", "#F8FAFC");
    var footer = R.addStatusFooter(svg);
    return { bubbles: bubbles, dot: dot, doV: doV, phV: phV, tmV: tmV, air: air, b1: b1, rc: rc, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.bubbles.setAttribute("stroke", f.aireadorOn ? "#7CDBD5" : "#362759");
    refs.dot.setAttribute("fill", (f.alarm || f.faultSensor) ? "#F53240" : "#22C55E");
    refs.doV.textContent = f.faultSensor ? "ERR" : f.doMgL.toFixed(1);
    refs.doV.setAttribute("fill", (f.faultSensor || f.doMgL < 5) ? "#F53240" : "#02C8A7");
    refs.phV.textContent = f.phAgua.toFixed(2);
    refs.tmV.textContent = f.tempAguaC.toFixed(1) + "°";
    refs.air.textContent = f.aireadorOn ? "ON" : "OFF";
    refs.air.setAttribute("fill", f.aireadorOn ? "#02C8A7" : "#F8FAFC");
    refs.b1.textContent = (f.bombaB1 ? "ON " : "OFF ") + Math.round(f.h1) + "%";
    refs.rc.textContent = (f.valvRecirc ? "ON " : "OFF ") + Math.round(f.h3) + "%";
    refs.footer.textContent = "Arduino (adquisición) + ESP32 (HMI) · Acoplado a 3Tanques · " + (f.faultSensor ? "FALLA SONDA DO" : (f.alarm ? "ALARMA" : "OK"));
  }

  var sim = {
    id: "CP-09", practiceId: "cp09", defaultBoard: "uno",
    sliders: [
      { id: "bioLoad", label: "Demanda biológica (caída DO)", min: 0.5, max: 1.8, step: 0.1, value: 1.1, unit: "×" },
      { id: "heatWave", label: "Calentamiento solar", min: 0.6, max: 1.5, step: 0.1, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
