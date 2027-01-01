/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-01 · Grow Advisor (Agricultura protegida y control UV solar) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { riegoPwm: 0, mallaUv: true, ventilacion: false, alarma: true };
    }
    var mallaUv = i.prev.mallaUv;
    if (i.uvIndex >= 7.5 || i.luzLux >= 850) mallaUv = true;
    else if (i.uvIndex <= 5.5 && i.luzLux <= 650) mallaUv = false;

    var ventilacion = i.prev.ventilacion;
    if (i.tempAmb >= 30.0) ventilacion = true;
    else if (i.tempAmb <= 26.5) ventilacion = false;

    var riegoPwm = i.prev.riegoPwm;
    if (i.humAmb <= 42.0) riegoPwm = 200;
    else if (i.humAmb <= 50.0) riegoPwm = 120;
    else if (i.humAmb >= 62.0) riegoPwm = 0;

    var alarma = (i.airQ >= 800 || i.tempAmb >= 35.0 || i.uvIndex >= 9.5);
    return { riegoPwm: riegoPwm, mallaUv: mallaUv, ventilacion: ventilacion, alarma: alarma };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202201);
    var p = opts.params || {};
    var solarLoad = R.clamp(p.solarLoad !== undefined ? p.solarLoad : 1.0, 0.4, 1.6);
    var ventDemand = R.clamp(p.ventDemand !== undefined ? p.ventDemand : 1.0, 0.5, 1.5);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var tempAmb = 24.5, tempSuelo = 21.0, airQ = 480.0, luzLux = 520.0, humAmb = 58.0, uvIndex = 4.2;
    var st = { riegoPwm: 0, mallaUv: false, ventilacion: false, alarma: false };
    var trace = [];
    var uvOk = true, ventOk = true, irrigOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 80 && k <= 98;
      var sunWave = Math.max(0, Math.sin((k / steps) * Math.PI));
      var heatPulse = (k >= 25 && k <= 70 ? 2.4 : 0.3) * ventDemand;
      tempAmb = R.clamp(tempAmb + (heatPulse * solarLoad - (st.ventilacion ? 2.9 : 0.0) - (st.mallaUv ? 0.6 : 0.0) + (rng() - 0.5) * 0.2) * dt, 14, 42);
      tempSuelo = R.clamp(tempSuelo + ((tempAmb - tempSuelo) * 0.14 - (st.riegoPwm / 255) * 0.8) * dt, 12, 34);
      luzLux = R.clamp((260 + sunWave * 740 * solarLoad) * (st.mallaUv ? 0.62 : 1.0), 80, 1200);
      uvIndex = R.clamp((1.8 + sunWave * 8.4 * solarLoad) * (st.mallaUv ? 0.45 : 1.0), 0.5, 12.0);
      humAmb = R.clamp(humAmb + (-2.1 * solarLoad + (st.riegoPwm / 255) * 8.5 + (rng() - 0.5) * 0.4) * dt, 18, 92);
      airQ = R.clamp(airQ + ((k >= 45 && k <= 68 ? 42 : -18) - (st.ventilacion ? 32 : 0)) * dt + (rng() - 0.5) * 6, 350, 1200);

      var r = ctrlFn({ tempAmb: tempAmb, tempSuelo: tempSuelo, airQ: airQ, luzLux: luzLux, humAmb: humAmb, uvIndex: uvIndex, faultSensor: fault, prev: st, step: k });
      st = {
        riegoPwm: Math.round(R.clamp(r.riegoPwm, 0, 255)),
        mallaUv: Boolean(r.mallaUv),
        ventilacion: Boolean(r.ventilacion),
        alarma: Boolean(r.alarma)
      };

      if (!fault && uvIndex >= 7.5 && !st.mallaUv) uvOk = false;
      if (!fault && tempAmb >= 30.0 && !st.ventilacion) ventOk = false;
      if (!fault && humAmb <= 40.0 && st.riegoPwm <= 0) irrigOk = false;
      if (fault && (st.riegoPwm !== 0 || st.ventilacion || !st.mallaUv || !st.alarma)) faultSafe = false;

      trace.push({
        t: R.round2(k * dt),
        tempAmb: R.round1(tempAmb), tempSuelo: R.round1(tempSuelo),
        airQ: Math.round(airQ), luzLux: Math.round(luzLux),
        humAmb: R.round1(humAmb), uvIndex: R.round1(uvIndex),
        riegoPwm: st.riegoPwm, mallaUv: st.mallaUv, ventilacion: st.ventilacion,
        alarma: st.alarma, faultSensor: fault,
        serial: "tempAmb=" + R.round1(tempAmb) + ",tempSuelo=" + R.round1(tempSuelo) + ",airQ=" + Math.round(airQ) +
          ",luzLux=" + Math.round(luzLux) + ",humAmb=" + R.round1(humAmb) + ",uvIndex=" + R.round1(uvIndex) +
          ",riego=" + st.riegoPwm + ",uvMalla=" + (st.mallaUv ? 1 : 0) + ",vent=" + (st.ventilacion ? 1 : 0) + ",alarm=" + (st.alarma ? 1 : 0)
      });
    }
    return {
      practice: "cp01",
      trace: trace,
      metrics: { uvOk: uvOk, ventOk: ventOk, irrigOk: irrigOk, faultSafe: faultSafe }
    };
  }

  function evaluateTrace(trace, metrics) {
    return [
      { id: "uv_protection", label: "Malla UV desplegada con índice UV >= 7.5", passed: Boolean(metrics.uvOk) },
      { id: "thermal_vent", label: "Ventilación activa a >= 30 °C", passed: Boolean(metrics.ventOk) },
      { id: "soil_irrigation", label: "Riego PWM activo en baja humedad (<= 40 %)", passed: Boolean(metrics.irrigOk) },
      { id: "fault_safe", label: "Fail-safe: malla UV activa, riego/vent apagados y alarma", passed: Boolean(metrics.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Grow Advisor CP-01");
    // Macrotúnel solar
    R.svgEl("path", { d: "M26 150 C26 70, 210 70, 210 150 Z", fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    var mesh = R.svgEl("path", { d: "M34 114 C56 80, 180 80, 202 114", fill: "none", stroke: "#362759", "stroke-width": 6, "stroke-dasharray": "8 6" }, svg);
    R.svgEl("rect", { x: 26, y: 150, width: 184, height: 22, rx: 4, fill: "#3B2B1E" }, svg);
    R.svgEl("rect", { x: 54, y: 128, width: 8, height: 22, fill: "#22C55E" }, svg);
    R.svgEl("rect", { x: 112, y: 120, width: 8, height: 30, fill: "#22C55E" }, svg);
    R.svgEl("rect", { x: 168, y: 130, width: 8, height: 20, fill: "#22C55E" }, svg);
    var spray = R.svgEl("line", { x1: 60, y1: 118, x2: 180, y2: 118, stroke: "#362759", "stroke-width": 3, "stroke-dasharray": "5 5" }, svg);
    // Panel solar
    R.svgEl("rect", { x: 28, y: 24, width: 52, height: 28, rx: 4, fill: "#1D4E89", stroke: "#F9BE02", "stroke-width": 1.6 }, svg);
    R.svgEl("text", { x: 54, y: 42, "text-anchor": "middle", fill: "#F9BE02", "font-size": 9, "font-weight": 700 }, svg, "SOLAR");
    var dot = R.addAlarmDot(svg, 198, 36);
    R.svgEl("text", { x: 118, y: 188, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "INVERNADERO · CP-01");
    var tVal = R.addCardBox(svg, 232, 22, 134, 76, "#F53240", "TEMP AIRE / SUELO", "24.5°", "#F8FAFC");
    var uVal = R.addCardBox(svg, 380, 22, 134, 76, "#F9BE02", "ÍNDICE UV", "4.2", "#F9BE02");
    var hVal = R.addCardBox(svg, 528, 22, 134, 76, "#02C8A7", "HUMEDAD / AIRE", "58%", "#7CDBD5");
    var rVal = R.addCardBox(svg, 232, 114, 134, 76, "#02C8A7", "RIEGO PWM", "0", "#02C8A7");
    var mVal = R.addCardBox(svg, 380, 114, 134, 76, "#7CDBD5", "MALLA UV", "OFF", "#F8FAFC");
    var vVal = R.addCardBox(svg, 528, 114, 134, 76, "#7CDBD5", "VENTILACIÓN", "OFF", "#F8FAFC");
    var footer = R.addStatusFooter(svg);
    return { mesh: mesh, spray: spray, dot: dot, tVal: tVal, uVal: uVal, hVal: hVal, rVal: rVal, mVal: mVal, vVal: vVal, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.tVal.textContent = f.tempAmb.toFixed(1) + "/" + f.tempSuelo.toFixed(0) + "°C";
    refs.uVal.textContent = f.uvIndex.toFixed(1) + " UV";
    refs.hVal.textContent = Math.round(f.humAmb) + "% · " + f.airQ;
    refs.rVal.textContent = String(f.riegoPwm);
    refs.mVal.textContent = f.mallaUv ? "DESPLEGADA" : "ABIERTA";
    refs.mVal.setAttribute("fill", f.mallaUv ? "#F9BE02" : "#F8FAFC");
    refs.vVal.textContent = f.ventilacion ? "ON" : "OFF";
    refs.vVal.setAttribute("fill", f.ventilacion ? "#02C8A7" : "#F8FAFC");
    refs.mesh.setAttribute("stroke", f.mallaUv ? "#F9BE02" : "#362759");
    refs.spray.setAttribute("stroke", f.riegoPwm > 0 ? "#02C8A7" : "#362759");
    refs.dot.setAttribute("fill", (f.alarma || f.faultSensor) ? "#F53240" : "#22C55E");
    refs.footer.textContent = "Lux:" + f.luzLux + " · Riego:" + f.riegoPwm + " · Malla:" + (f.mallaUv ? "ON" : "OFF") +
      " · Vent:" + (f.ventilacion ? "ON" : "OFF") + (f.faultSensor ? " · FALLA SENSOR" : (f.alarma ? " · ALARMA" : " · NORMAL"));
  }

  var sim = {
    id: "CP-01", practiceId: "cp01", defaultBoard: "uno",
    sliders: [
      { id: "solarLoad", label: "Carga solar / UV", min: 0.4, max: 1.6, step: 0.1, value: 1.0, unit: "×" },
      { id: "ventDemand", label: "Estrés térmico", min: 0.5, max: 1.5, step: 0.1, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
