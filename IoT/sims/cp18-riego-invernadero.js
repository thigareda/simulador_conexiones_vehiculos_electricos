/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-18 · Control autónomo de riego para invernadero solar */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { valvRiego: false, ventanaOn: true, mallaSombra: true, selfTestOk: false, alarm: true };
    }
    var lowBat = i.batSolarPct < 20.0;
    var valvRiego = i.prevValv;
    if (lowBat) valvRiego = false;
    else if (i.humSuelo <= 35.0) valvRiego = true;
    else if (i.humSuelo >= 58.0) valvRiego = false;

    var ventanaOn = (i.tempC >= 29.5 || i.humRel >= 78.0);
    var mallaSombra = (i.luzLux >= 850.0 || i.tempC >= 32.0);
    return { valvRiego: valvRiego, ventanaOn: ventanaOn, mallaSombra: mallaSombra, selfTestOk: true, alarm: lowBat };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 201618);
    var p = opts.params || {};
    var drought = R.clamp(p.drought !== undefined ? p.drought : 1.1, 0.5, 1.8);
    var clouds = R.clamp(p.clouds !== undefined ? p.clouds : 0.8, 0.2, 1.0);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var temp = 25, humS = 44, humR = 56, bat = 52, valv = false, trace = [];
    var irrigOk = true, shadeOk = true, batOk = true, faultOk = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 85 && k <= 102;
      var luz = R.clamp((420 + Math.sin(k * 0.08) * 520) * (1.2 - clouds * 0.3), 120, 1100);
      temp = R.clamp(temp + (1.4 * clouds - (valv ? 0.5 : 0)) * dt + (rng() - 0.5) * 0.3, 18, 38);
      humS = R.clamp(humS + (-2.8 * drought + (valv ? 8.2 : 0)) * dt, 15, 88);
      humR = R.clamp(humR + (valv ? 1.5 : -0.9) * dt, 30, 88);
      bat = R.clamp(bat + ((luz / 1000) * 1.6 - (valv ? 2.4 : 0.6)) * dt, 8, 100);

      var r = ctrlFn({ tempC: temp, humSuelo: fault ? -1 : humS, humRel: humR, luzLux: luz, batSolarPct: bat, faultSensor: fault, prevValv: valv, step: k });
      valv = Boolean(r.valvRiego);
      if (!fault && bat >= 22 && humS <= 33 && !valv) irrigOk = false;
      if (!fault && luz >= 860 && !r.mallaSombra) shadeOk = false;
      if (!fault && bat < 19 && valv) batOk = false;
      if (fault && (valv || r.selfTestOk || !r.alarm)) faultOk = false;

      trace.push({
        t: R.round2(k * dt), tempC: R.round1(temp), humSuelo: fault ? -1 : R.round1(humS), humRel: R.round1(humR),
        luzLux: Math.round(luz), batSolarPct: R.round1(bat), valvRiego: valv,
        ventanaOn: Boolean(r.ventanaOn), mallaSombra: Boolean(r.mallaSombra),
        selfTestOk: Boolean(r.selfTestOk), alarm: Boolean(r.alarm), faultSensor: fault,
        serial: "temp=" + R.round1(temp) + ",humSuelo=" + (fault ? -1 : R.round1(humS)) + ",hr=" + R.round1(humR) +
          ",luz=" + Math.round(luz) + ",bat=" + R.round1(bat) + ",valv=" + (valv ? 1 : 0) + ",selfTest=" + (r.selfTestOk ? 1 : 0)
      });
    }
    return { practice: "cp18", trace: trace, metrics: { irrigOk: irrigOk, shadeOk: shadeOk, batOk: batOk, faultOk: faultOk } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "irrigation_hysteresis", label: "Riego activo en suelo seco (<= 35 %)", passed: Boolean(m.irrigOk) },
      { id: "shade_vent_logic", label: "Malla sombra desplegada ante alta radiación", passed: Boolean(m.shadeOk) },
      { id: "solar_low_bat_guard", label: "Batería solar < 20 % cierra válvula", passed: Boolean(m.batOk) },
      { id: "fault_selftest_safe", label: "Falla sensor: selfTest=false, riego OFF y alarma", passed: Boolean(m.faultOk) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Riego Solar Invernadero CP-18");
    R.svgEl("rect", { x: 24, y: 24, width: 100, height: 34, rx: 6, fill: "#1D4E89", stroke: "#F9BE02", "stroke-width": 1.6 }, svg);
    R.svgEl("text", { x: 74, y: 45, "text-anchor": "middle", fill: "#F9BE02", "font-size": 10, "font-weight": 700 }, svg, "PANEL FV");
    var batBar = R.addBar(svg, 134, 30, 88, 22, "#22C55E");
    R.svgEl("path", { d: "M28 164 L28 96 L124 68 L220 96 L220 164 Z", fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    var drip = R.svgEl("line", { x1: 48, y1: 146, x2: 200, y2: 146, stroke: "#362759", "stroke-width": 5, "stroke-dasharray": "4 7" }, svg);
    R.svgEl("text", { x: 124, y: 184, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10 }, svg, "INVERNADERO SOLAR · CP-18");
    var hs = R.addCardBox(svg, 240, 24, 134, 72, "#02C8A7", "HUM. SUELO", "44%", "#02C8A7");
    var tm = R.addCardBox(svg, 386, 24, 134, 72, "#F53240", "TEMP / HR", "25°/56%", "#F8FAFC");
    var bt = R.addCardBox(svg, 532, 24, 130, 72, "#F9BE02", "BATERÍA FV", "52%", "#22C55E");
    var vl = R.addCardBox(svg, 240, 112, 134, 72, "#02C8A7", "VÁLVULA RIEGO", "OFF", "#F8FAFC");
    var sh = R.addCardBox(svg, 386, 112, 134, 72, "#F9BE02", "VENT / MALLA", "OFF", "#F8FAFC");
    var st = R.addCardBox(svg, 532, 112, 130, 72, "#7CDBD5", "AUTOTEST", "OK", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { batBar: batBar, drip: drip, hs: hs, tm: tm, bt: bt, vl: vl, sh: sh, st: st, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    R.setBarPct(refs.batBar, 88, f.batSolarPct, f.batSolarPct < 20 ? "#F53240" : "#22C55E");
    refs.drip.setAttribute("stroke", f.valvRiego ? "#02C8A7" : "#362759");
    refs.hs.textContent = f.faultSensor ? "ERR" : f.humSuelo.toFixed(1) + "%";
    refs.tm.textContent = f.tempC.toFixed(0) + "° / " + Math.round(f.humRel) + "%";
    refs.bt.textContent = f.batSolarPct.toFixed(0) + "%";
    refs.bt.setAttribute("fill", f.batSolarPct < 20 ? "#F53240" : "#22C55E");
    refs.vl.textContent = f.valvRiego ? "ABIERTA" : "CERRADA";
    refs.vl.setAttribute("fill", f.valvRiego ? "#02C8A7" : "#F8FAFC");
    refs.sh.textContent = (f.ventanaOn ? "V" : "-") + " / " + (f.mallaSombra ? "M" : "-");
    refs.st.textContent = f.selfTestOk ? "OK" : "FALLA";
    refs.st.setAttribute("fill", f.selfTestOk ? "#22C55E" : "#F53240");
    refs.footer.textContent = "Anteproyecto 2016 (POR_CONFIRMAR, confianza C) · Completar BOM solar en reto.";
  }

  var sim = {
    id: "CP-18", practiceId: "cp18", defaultBoard: "uno",
    sliders: [
      { id: "drought", label: "Tasa de evaporación", min: 0.5, max: 1.8, step: 0.1, value: 1.1, unit: "×" },
      { id: "clouds", label: "Nubosidad / calor", min: 0.2, max: 1.0, step: 0.1, value: 0.8, unit: "" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
