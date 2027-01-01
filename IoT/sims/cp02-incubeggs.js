/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-02 · IncubEggs (Incubadora automatizada con volteo y control térmico) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { heaterPwm: 0, humidifierOn: false, fanOn: true, turnServo: false, alarm: true };
    }
    var heaterPwm = 0;
    if (i.tempC < 37.2) heaterPwm = 230;
    else if (i.tempC < 37.6) heaterPwm = 135;
    else if (i.tempC <= 37.9) heaterPwm = 60;
    else heaterPwm = 0;

    var humidifierOn = i.prev.humidifierOn;
    if (i.humPct < 52.0) humidifierOn = true;
    else if (i.humPct >= 60.0) humidifierOn = false;

    var fanOn = (i.tempC > 37.9 || i.humPct > 65.0 || heaterPwm > 100);
    var period = Math.max(4, Number(i.turnPeriodS) || 6);
    var turnServo = (Math.floor(i.elapsedSec / period) % 2) === 1;
    var alarm = (i.tempC > 39.0 || i.tempC < 35.5 || i.humPct < 42.0 || i.humPct > 72.0);
    return { heaterPwm: heaterPwm, humidifierOn: humidifierOn, fanOn: fanOn, turnServo: turnServo, alarm: alarm };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202202);
    var p = opts.params || {};
    var ambientC = R.clamp(p.ambientC !== undefined ? p.ambientC : 22, 15, 34);
    var turnPeriodS = R.clamp(p.turnPeriodS !== undefined ? p.turnPeriodS : 6, 4, 12);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var tempC = 36.4, humPct = 49.0;
    var st = { heaterPwm: 100, humidifierOn: false, fanOn: true, turnServo: false, alarm: false };
    var trace = [];
    var tempOk = true, humOk = true, turnSeen = false, turnOffSeen = false, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var elapsed = k * dt;
      var fault = faultOn && k >= 85 && k <= 102;
      var loss = (tempC - ambientC) * 0.085;
      var heat = (st.heaterPwm / 255) * 2.55;
      var cool = st.fanOn && tempC > 38.0 ? 0.9 : 0.0;
      tempC = R.clamp(tempC + (heat - loss - cool + (rng() - 0.5) * 0.08) * dt, 18, 43);
      humPct = R.clamp(humPct + ((st.humidifierOn ? 5.8 : -1.6) - (st.fanOn ? 0.7 : 0.0) + (rng() - 0.5) * 0.3) * dt, 25, 85);

      var r = ctrlFn({ tempC: tempC, humPct: humPct, elapsedSec: elapsed, turnPeriodS: turnPeriodS, faultSensor: fault, prev: st, step: k });
      st = {
        heaterPwm: Math.round(R.clamp(r.heaterPwm, 0, 255)),
        humidifierOn: Boolean(r.humidifierOn),
        fanOn: Boolean(r.fanOn),
        turnServo: Boolean(r.turnServo),
        alarma: Boolean(r.alarm),
        alarm: Boolean(r.alarm)
      };

      if (k >= 25 && k < 85 && !fault && (tempC > 39.2 || tempC < 35.8)) tempOk = false;
      if (k >= 25 && k < 85 && !fault && (humPct < 45 || humPct > 68)) humOk = false;
      if (st.turnServo) turnSeen = true; else turnOffSeen = true;
      if (fault && (st.heaterPwm !== 0 || st.humidifierOn || !st.alarm)) faultSafe = false;

      trace.push({
        t: R.round2(elapsed), tempC: R.round1(tempC), humPct: R.round1(humPct),
        heaterPwm: st.heaterPwm, humidifierOn: st.humidifierOn, fanOn: st.fanOn,
        turnServo: st.turnServo, alarm: st.alarm, faultSensor: fault,
        serial: "temp=" + R.round1(tempC) + ",hum=" + R.round1(humPct) + ",heater=" + st.heaterPwm +
          ",humid=" + (st.humidifierOn ? 1 : 0) + ",fan=" + (st.fanOn ? 1 : 0) + ",turn=" + (st.turnServo ? 1 : 0) + ",alarm=" + (st.alarm ? 1 : 0)
      });
    }
    return {
      practice: "cp02",
      trace: trace,
      metrics: { tempOk: tempOk, humOk: humOk, turnOk: turnSeen && turnOffSeen, faultSafe: faultSafe }
    };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "temp_band", label: "Estabilidad térmica en cámara (35.8–39.2 °C)", passed: Boolean(m.tempOk) },
      { id: "humidity_band", label: "Humedad relativa controlada (45–68 %)", passed: Boolean(m.humOk) },
      { id: "turning_cycle", label: "Alternancia automática de volteo", passed: Boolean(m.turnOk) },
      { id: "fault_safe", label: "Fail-safe: calefactor/humidificador OFF y alarma", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador IncubEggs CP-02");
    R.svgEl("rect", { x: 24, y: 26, width: 206, height: 150, rx: 14, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    var tray = R.svgEl("g", { transform: "rotate(-12 127 118)" }, svg);
    R.svgEl("rect", { x: 56, y: 112, width: 142, height: 12, rx: 4, fill: "#F9BE02" }, tray);
    R.svgEl("ellipse", { cx: 88, cy: 99, rx: 11, ry: 15, fill: "#F8FAFC" }, tray);
    R.svgEl("ellipse", { cx: 127, cy: 99, rx: 11, ry: 15, fill: "#FDE68A" }, tray);
    R.svgEl("ellipse", { cx: 166, cy: 99, rx: 11, ry: 15, fill: "#F8FAFC" }, tray);
    var heater = R.svgEl("line", { x1: 52, y1: 158, x2: 202, y2: 158, stroke: "#362759", "stroke-width": 7, "stroke-linecap": "round" }, svg);
    var dot = R.addAlarmDot(svg, 208, 46);
    R.svgEl("text", { x: 127, y: 192, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "CÁMARA INCUBEGGS · CP-02");
    var tVal = R.addCardBox(svg, 250, 26, 130, 72, "#F53240", "TEMPERATURA", "37.5 °C", "#F8FAFC");
    var hVal = R.addCardBox(svg, 394, 26, 130, 72, "#02C8A7", "HUMEDAD", "55 %", "#7CDBD5");
    var pVal = R.addCardBox(svg, 538, 26, 122, 72, "#F9BE02", "CALEFACTOR PWM", "0", "#F9BE02");
    var mVal = R.addCardBox(svg, 250, 112, 130, 72, "#7CDBD5", "HUMIDIFICADOR", "OFF", "#F8FAFC");
    var fVal = R.addCardBox(svg, 394, 112, 130, 72, "#02C8A7", "VENTILADOR", "ON", "#02C8A7");
    var sVal = R.addCardBox(svg, 538, 112, 122, 72, "#F9BE02", "BANDEJA VOLTEO", "IZQ", "#F8FAFC");
    var footer = R.addStatusFooter(svg);
    return { tray: tray, heater: heater, dot: dot, tVal: tVal, hVal: hVal, pVal: pVal, mVal: mVal, fVal: fVal, sVal: sVal, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.tray.setAttribute("transform", "rotate(" + (f.turnServo ? "16" : "-16") + " 127 118)");
    refs.heater.setAttribute("stroke", f.heaterPwm > 120 ? "#F53240" : (f.heaterPwm > 0 ? "#F9BE02" : "#362759"));
    refs.dot.setAttribute("fill", (f.alarm || f.faultSensor) ? "#F53240" : "#22C55E");
    refs.tVal.textContent = f.tempC.toFixed(1) + " °C";
    refs.hVal.textContent = f.humPct.toFixed(1) + " %";
    refs.pVal.textContent = String(f.heaterPwm);
    refs.mVal.textContent = f.humidifierOn ? "ON" : "OFF";
    refs.mVal.setAttribute("fill", f.humidifierOn ? "#02C8A7" : "#F8FAFC");
    refs.fVal.textContent = f.fanOn ? "ON" : "OFF";
    refs.sVal.textContent = f.turnServo ? "DER (+16°)" : "IZQ (-16°)";
    refs.footer.textContent = "T:" + f.tempC.toFixed(1) + "°C · H:" + f.humPct.toFixed(1) + "% · PWM:" + f.heaterPwm +
      " · Volteo:" + (f.turnServo ? "DER" : "IZQ") + (f.faultSensor ? " · FALLA SONDA" : (f.alarm ? " · ALARMA" : " · ESTABLE"));
  }

  var sim = {
    id: "CP-02", practiceId: "cp02", defaultBoard: "uno",
    sliders: [
      { id: "ambientC", label: "Temperatura exterior", min: 15, max: 34, step: 1, value: 22, unit: "°C" },
      { id: "turnPeriodS", label: "Periodo de volteo", min: 4, max: 12, step: 1, value: 6, unit: "s" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
