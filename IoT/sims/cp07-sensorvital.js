/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-07 · SensorVital (Minería subterránea ESP32 + LoRaWAN/HTTP + Gateway) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { alertLevel: 3, sirenEvac: true, bufferFrame: true, fallbackLora: true };
    }
    var alertLevel = 0;
    if (i.gasMqPpm >= 420.0 || i.tempC >= 38.0) alertLevel = 3;
    else if (i.gasMqPpm >= 260.0 || i.ruidoDb >= 92.0) alertLevel = 2;
    else if (i.gasMqPpm >= 160.0 || i.luzLux < 20.0) alertLevel = 1;

    var sirenEvac = (alertLevel >= 3);
    var bufferFrame = !i.linkUp;
    var fallbackLora = (!i.linkUp || alertLevel >= 2);
    return { alertLevel: alertLevel, sirenEvac: sirenEvac, bufferFrame: bufferFrame, fallbackLora: fallbackLora };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202507);
    var p = opts.params || {};
    var gasSurge = R.clamp(p.gasSurge !== undefined ? p.gasSurge : 1.2, 0.5, 2.0);
    var blackout = Number(p.blackout !== undefined ? p.blackout : 1) >= 1;
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var trace = [];
    var gasOk = true, loraOk = true, bufOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 92 && k <= 110;
      var linkUp = !(blackout && k >= 50 && k <= 80);
      var gasSpike = (k >= 55 && k <= 84) ? 400 * gasSurge : 90;
      var gas = fault ? 0 : R.clamp(gasSpike + (rng() - 0.5) * 20, 50, 950);
      var temp = R.clamp(27 + (k >= 45 && k <= 85 ? 8 : 0) + (rng() - 0.5) * 0.6, 20, 44);
      var hum = R.clamp(78 + (rng() - 0.5) * 4, 55, 96);
      var luz = R.clamp(35 - (k >= 55 && k <= 75 ? 22 : 0), 5, 120);
      var ruido = R.clamp(74 + (k >= 40 && k <= 65 ? 20 : 0) + (rng() - 0.5) * 4, 55, 110);

      var r = ctrlFn({ tempC: temp, humPct: hum, luzLux: luz, ruidoDb: ruido, gasMqPpm: gas, linkUp: linkUp, faultSensor: fault, step: k });
      var lv = Math.round(R.clamp(r.alertLevel, 0, 3));
      if (!fault && gas >= 430 && (!r.sirenEvac || lv < 3)) gasOk = false;
      if (!linkUp && !r.fallbackLora) loraOk = false;
      if (!linkUp && !r.bufferFrame) bufOk = false;
      if (fault && (lv < 3 || !r.sirenEvac || !r.fallbackLora)) faultSafe = false;

      trace.push({
        t: R.round2(k * dt), tempC: R.round1(temp), humPct: R.round1(hum), luzLux: Math.round(luz),
        ruidoDb: R.round1(ruido), gasMqPpm: Math.round(gas), linkUp: linkUp, faultSensor: fault,
        alertLevel: lv, sirenEvac: Boolean(r.sirenEvac), bufferFrame: Boolean(r.bufferFrame), fallbackLora: Boolean(r.fallbackLora),
        serial: "temp=" + R.round1(temp) + ",hum=" + R.round1(hum) + ",gas=" + Math.round(gas) +
          ",link=" + (linkUp ? 1 : 0) + ",lora=" + (r.fallbackLora ? 1 : 0) + ",evac=" + (r.sirenEvac ? 1 : 0)
      });
    }
    return { practice: "cp07", trace: trace, metrics: { gasOk: gasOk, loraOk: loraOk, bufOk: bufOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "gas_evac", label: "Sirena de evacuación ante gas >= 420 ppm", passed: Boolean(m.gasOk) },
      { id: "http_to_lora_failover", label: "Conmuta a LoRaWAN al caer enlace HTTP", passed: Boolean(m.loraOk) },
      { id: "local_buffer_on_drop", label: "Activa buffer local sin conexión HTTP", passed: Boolean(m.bufOk) },
      { id: "fault_safe", label: "Falla sensor gas: nivel 3 + evac + LoRaWAN", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador SensorVital CP-07");
    R.svgEl("rect", { x: 20, y: 36, width: 220, height: 146, rx: 12, fill: "#231A38", stroke: "#7CDBD5", "stroke-width": 1.6 }, svg);
    R.svgEl("text", { x: 130, y: 58, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5, "font-weight": 700 }, svg, "GALERÍA SUBTERRÁNEA");
    R.svgEl("rect", { x: 38, y: 90, width: 64, height: 48, rx: 8, fill: "#281D42", stroke: "#02C8A7", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 70, y: 118, "text-anchor": "middle", fill: "#02C8A7", "font-size": 10, "font-weight": 700 }, svg, "ESP32");
    var httpLine = R.svgEl("line", { x1: 102, y1: 102, x2: 170, y2: 102, stroke: "#02C8A7", "stroke-width": 3 }, svg);
    var loraLine = R.svgEl("line", { x1: 102, y1: 126, x2: 170, y2: 126, stroke: "#362759", "stroke-width": 3, "stroke-dasharray": "6 4" }, svg);
    R.svgEl("rect", { x: 170, y: 90, width: 54, height: 48, rx: 8, fill: "#281D42", stroke: "#F9BE02", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 197, y: 118, "text-anchor": "middle", fill: "#F9BE02", "font-size": 9.5, "font-weight": 700 }, svg, "GW RPi");
    var dot = R.addAlarmDot(svg, 70, 158);
    var linkLbl = R.svgEl("text", { x: 145, y: 162, "text-anchor": "middle", fill: "#02C8A7", "font-size": 10.5, "font-weight": 700 }, svg, "HTTP ACTIVO");
    var gas = R.addCardBox(svg, 256, 24, 128, 72, "#F53240", "GAS MQ (ppm)", "90", "#22C55E");
    var tmp = R.addCardBox(svg, 396, 24, 128, 72, "#F9BE02", "TEMP / HUM", "27°C", "#F8FAFC");
    var lvl = R.addCardBox(svg, 536, 24, 126, 72, "#F53240", "NIVEL ALERTA", "0", "#22C55E");
    var prot = R.addCardBox(svg, 256, 112, 128, 72, "#7CDBD5", "ENLACE", "HTTP", "#02C8A7");
    var buf = R.addCardBox(svg, 396, 112, 128, 72, "#F9BE02", "BUFFER LOCAL", "OFF", "#F8FAFC");
    var sir = R.addCardBox(svg, 536, 112, 126, 72, "#F53240", "EVACUACIÓN", "NO", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { httpLine: httpLine, loraLine: loraLine, dot: dot, linkLbl: linkLbl, gas: gas, tmp: tmp, lvl: lvl, prot: prot, buf: buf, sir: sir, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.httpLine.setAttribute("stroke", f.linkUp ? "#02C8A7" : "#362759");
    refs.loraLine.setAttribute("stroke", f.fallbackLora ? "#F9BE02" : "#362759");
    refs.linkLbl.textContent = f.linkUp ? "HTTP ACTIVO" : "CORTE → LoRaWAN";
    refs.linkLbl.setAttribute("fill", f.linkUp ? "#02C8A7" : "#F9BE02");
    refs.dot.setAttribute("fill", f.sirenEvac ? "#F53240" : (f.alertLevel >= 1 ? "#F9BE02" : "#22C55E"));
    refs.gas.textContent = f.faultSensor ? "ERR" : f.gasMqPpm + " ppm";
    refs.gas.setAttribute("fill", (f.faultSensor || f.gasMqPpm >= 420) ? "#F53240" : "#22C55E");
    refs.tmp.textContent = f.tempC.toFixed(0) + "° / " + Math.round(f.humPct) + "%";
    refs.lvl.textContent = "NV " + f.alertLevel;
    refs.prot.textContent = f.fallbackLora ? "LoRaWAN" : "HTTP";
    refs.buf.textContent = f.bufferFrame ? "GUARDANDO" : "OFF";
    refs.sir.textContent = f.sirenEvac ? "EVACUAR!" : "NO";
    refs.sir.setAttribute("fill", f.sirenEvac ? "#F53240" : "#22C55E");
    refs.footer.textContent = "Alarma local autónoma (no depende de nube) · " + (f.faultSensor ? "FALLA SENSOR GAS" : "OK");
  }

  var sim = {
    id: "CP-07", practiceId: "cp07", defaultBoard: "mega",
    sliders: [
      { id: "gasSurge", label: "Fuga de gas en galería", min: 0.5, max: 2.0, step: 0.1, value: 1.2, unit: "×" },
      { id: "blackout", label: "Forzar corte HTTP (0/1)", min: 0, max: 1, step: 1, value: 1, unit: "" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
