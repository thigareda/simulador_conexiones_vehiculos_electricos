/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-15 · Bambú Casa Inteligente (RF24 + Kalman 1D + puente H) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    // Filtro de Kalman 1D simplificado (ganancia fija educativa K=0.35)
    var kEst = i.prevEstCm + 0.35 * (i.rawDistCm - i.prevEstCm);
    var people = Number(i.prevPeople) || 0;
    if (kEst < 85.0 && i.prevEstCm >= 85.0) people = Math.min(20, people + 1);
    var lightOn = (i.ambientLux < 200.0 && (people > 0 || i.nightSchedule));
    var rfRetry = !i.rfOk;
    var hBridgeDir = rfRetry ? 0 : (i.nightSchedule ? -1 : (i.ambientLux > 650.0 ? 1 : 0));
    return { kalmanDistCm: kEst, peopleCount: people, hBridgeDir: hBridgeDir, lightOn: lightOn, rfRetry: rfRetry };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 201815);
    var p = opts.params || {};
    var noise = R.clamp(p.sensorNoise !== undefined ? p.sensorNoise : 10, 0, 25);
    var rfDrop = R.clamp(p.rfDropPct !== undefined ? p.rfDropPct : 20, 0, 50);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var est = 120, people = 0, trace = [];
    var kalOk = true, rfOkFlag = true, hbSafe = true, pplSeen = false;

    for (var k = 0; k < steps; k++) {
      var trueDist = (k >= 25 && k <= 45) || (k >= 55 && k <= 68) ? 62 : 128;
      var rawDist = R.clamp(trueDist + (rng() - 0.5) * noise * 2, 10, 250);
      var rfOk = !(faultOn && k >= 70 && k <= 95) && ((k * 17) % 100 >= rfDrop);
      var lux = (k >= 60) ? 120 : 710;
      var night = k >= 65;

      var r = ctrlFn({ rawDistCm: rawDist, prevEstCm: est, prevPeople: people, ambientLux: lux, rfOk: rfOk, nightSchedule: night, step: k });
      est = R.clamp(r.kalmanDistCm, 0, 300);
      people = Math.max(0, Math.round(r.peopleCount));
      if (Math.abs(est - rawDist) > noise * 2.5 + 40) kalOk = false;
      if (people > 0) pplSeen = true;
      if (!rfOk && !r.rfRetry) rfOkFlag = false;
      if (!rfOk && r.hBridgeDir !== 0) hbSafe = false;

      trace.push({
        t: R.round2(k * dt), rawDistCm: R.round1(rawDist), kalmanDistCm: R.round1(est),
        peopleCount: people, ambientLux: lux, rfOk: rfOk, nightSchedule: night,
        hBridgeDir: Math.round(R.clamp(r.hBridgeDir, -1, 1)), lightOn: Boolean(r.lightOn), rfRetry: Boolean(r.rfRetry),
        serial: "dist=" + R.round1(est) + ",people=" + people + ",light=" + (r.lightOn ? 1 : 0) +
          ",hbridge=" + r.hBridgeDir + ",rf=" + (rfOk ? 1 : 0) + ",retry=" + (r.rfRetry ? 1 : 0)
      });
    }
    return { practice: "cp15", trace: trace, metrics: { kalOk: kalOk, pplSeen: pplSeen, rfOkFlag: rfOkFlag, hbSafe: hbSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "kalman_smoothing", label: "Filtro Kalman 1D suaviza ultrasónico", passed: Boolean(m.kalOk) },
      { id: "people_count", label: "Cuenta cruces de personas sin rebotes", passed: Boolean(m.pplSeen) },
      { id: "rf_retry_local_mode", label: "Pérdida RF24 activa reintento y modo local", passed: Boolean(m.rfOkFlag) },
      { id: "hbridge_safe", label: "Puente H detenido si cae enlace RF24", passed: Boolean(m.hbSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Bambú TecnoHouse CP-15");
    R.svgEl("rect", { x: 24, y: 26, width: 198, height: 158, rx: 12, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 123, y: 48, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5, "font-weight": 700 }, svg, "PLANTA BAMBÚ · RF24");
    var roomLamp = R.svgEl("circle", { cx: 74, cy: 96, r: 22, fill: "#362759" }, svg);
    R.svgEl("text", { x: 74, y: 100, "text-anchor": "middle", fill: "#1A132B", "font-size": 9, "font-weight": 700 }, svg, "LUZ");
    var rfLink = R.svgEl("line", { x1: 100, y1: 96, x2: 156, y2: 96, stroke: "#02C8A7", "stroke-width": 3, "stroke-dasharray": "6 4" }, svg);
    var shutter = R.svgEl("rect", { x: 156, y: 74, width: 46, height: 44, rx: 6, fill: "#1E3A5F", stroke: "#F9BE02" }, svg);
    R.svgEl("text", { x: 179, y: 100, "text-anchor": "middle", fill: "#F8FAFC", "font-size": 9, "font-weight": 700 }, svg, "P. H");
    var hbLbl = R.svgEl("text", { x: 123, y: 162, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "Persiana: STOP");
    var kal = R.addCardBox(svg, 240, 24, 134, 72, "#7CDBD5", "KALMAN / RAW (cm)", "120", "#7CDBD5");
    var ppl = R.addCardBox(svg, 386, 24, 134, 72, "#02C8A7", "PERSONAS", "0", "#02C8A7");
    var rf = R.addCardBox(svg, 532, 24, 130, 72, "#F9BE02", "RADIO RF24", "OK", "#22C55E");
    var lt = R.addCardBox(svg, 240, 112, 134, 72, "#F9BE02", "ILUMINACIÓN", "OFF", "#F8FAFC");
    var hb = R.addCardBox(svg, 386, 112, 134, 72, "#7CDBD5", "PUENTE H", "0", "#F8FAFC");
    var rt = R.addCardBox(svg, 532, 112, 130, 72, "#F53240", "REINTENTO RF", "NO", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { roomLamp: roomLamp, rfLink: rfLink, shutter: shutter, hbLbl: hbLbl, kal: kal, ppl: ppl, rf: rf, lt: lt, hb: hb, rt: rt, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.roomLamp.setAttribute("fill", f.lightOn ? "#FDE047" : "#362759");
    refs.rfLink.setAttribute("stroke", f.rfOk ? "#02C8A7" : "#F53240");
    refs.kal.textContent = f.kalmanDistCm.toFixed(0) + "/" + f.rawDistCm.toFixed(0);
    refs.ppl.textContent = String(f.peopleCount);
    refs.rf.textContent = f.rfOk ? "OK" : "CAÍDO";
    refs.rf.setAttribute("fill", f.rfOk ? "#22C55E" : "#F53240");
    refs.lt.textContent = f.lightOn ? "ON" : "OFF";
    var dirTxt = f.hBridgeDir > 0 ? "ABRIR (+1)" : (f.hBridgeDir < 0 ? "CERRAR (-1)" : "STOP (0)");
    refs.hb.textContent = dirTxt;
    refs.hbLbl.textContent = "Persiana: " + dirTxt;
    refs.rt.textContent = f.rfRetry ? "SÍ" : "NO";
    refs.rt.setAttribute("fill", f.rfRetry ? "#F9BE02" : "#22C55E");
    refs.footer.textContent = "Arduino Mega/Uno/Nano + RF24 (abstraído en AVR) · Cero credenciales MySQL en cliente.";
  }

  var sim = {
    id: "CP-15", practiceId: "cp15", defaultBoard: "mega",
    sliders: [
      { id: "sensorNoise", label: "Ruido ultrasónico", min: 0, max: 25, step: 2, value: 10, unit: "cm" },
      { id: "rfDropPct", label: "Pérdida de paquetes RF24", min: 0, max: 50, step: 10, value: 20, unit: "%" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
