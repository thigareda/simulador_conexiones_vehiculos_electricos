/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-08 · VelDron (Dron detector de gases tóxicos MQ-2/MQ-135 + RTH) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor || i.batPct < 25.0 || !i.btLink) {
      return { flightMode: 3, alarmBase: true, buzzerDron: true, rthCommand: true };
    }
    var danger = (i.mq2Ppm >= 380.0 || i.mq135Ppm >= 420.0);
    if (danger) return { flightMode: 2, alarmBase: true, buzzerDron: true, rthCommand: false };
    return { flightMode: 1, alarmBase: false, buzzerDron: false, rthCommand: false };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202508);
    var p = opts.params || {};
    var plume = R.clamp(p.plumeIntensity !== undefined ? p.plumeIntensity : 1.1, 0.4, 1.8);
    var wind = R.clamp(p.windDrift !== undefined ? p.windDrift : 1.0, 0.8, 1.6);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var bat = 92.0, trace = [];
    var gasOk = true, batRthOk = true, linkOk = true, faultRthOk = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 96 && k <= 112;
      var btLink = !(k >= 70 && k <= 80);
      var distPlume = Math.abs(k - 42);
      var gFactor = Math.exp(-(distPlume * distPlume) / 140);
      var mq2 = fault ? 0 : R.clamp(90 + 420 * plume * gFactor + (rng() - 0.5) * 14, 50, 950);
      var mq135 = fault ? 0 : R.clamp(110 + 440 * plume * gFactor + (rng() - 0.5) * 16, 60, 980);
      bat = R.clamp(bat - 0.72 * wind * dt * 2.5, 10, 100);

      var r = ctrlFn({ mq2Ppm: mq2, mq135Ppm: mq135, batPct: bat, btLink: btLink, faultSensor: fault, step: k });
      var fm = Math.round(R.clamp(r.flightMode, 0, 3));
      if (!fault && btLink && bat >= 25 && (mq2 >= 390 || mq135 >= 430) && !r.alarmBase) gasOk = false;
      if (bat < 25 && (!r.rthCommand || fm !== 3)) batRthOk = false;
      if (!btLink && !r.rthCommand) linkOk = false;
      if (fault && (!r.rthCommand || fm !== 3)) faultRthOk = false;

      trace.push({
        t: R.round2(k * dt), mq2Ppm: Math.round(mq2), mq135Ppm: Math.round(mq135),
        batPct: R.round1(bat), btLink: btLink, faultSensor: fault,
        flightMode: fm, alarmBase: Boolean(r.alarmBase), buzzerDron: Boolean(r.buzzerDron), rthCommand: Boolean(r.rthCommand),
        droneX: Math.round(40 + (r.rthCommand ? Math.max(0, 1 - (k % 15) * 0.06) : Math.sin(k * 0.07) * 0.5 + 0.5) * 140),
        serial: "mq2=" + Math.round(mq2) + ",mq135=" + Math.round(mq135) + ",bat=" + R.round1(bat) +
          ",bt=" + (btLink ? 1 : 0) + ",rth=" + (r.rthCommand ? 1 : 0) + ",alarm=" + (r.alarmBase ? 1 : 0)
      });
    }
    return { practice: "cp08", trace: trace, metrics: { gasOk: gasOk, batRthOk: batRthOk, linkOk: linkOk, faultRthOk: faultRthOk } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "toxic_gas_detect", label: "Detecta gas tóxico/inflamable y alerta base", passed: Boolean(m.gasOk) },
      { id: "low_bat_rth", label: "Batería < 25 % activa RTH obligatorio", passed: Boolean(m.batRthOk) },
      { id: "link_loss_safe", label: "Pérdida enlace BLE activa RTH", passed: Boolean(m.linkOk) },
      { id: "fault_rth", label: "Falla sensor: RTH + alarma", passed: Boolean(m.faultRthOk) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador VelDron CP-08");
    R.svgEl("rect", { x: 20, y: 24, width: 212, height: 158, rx: 12, fill: "#140E24", stroke: "#7CDBD5", "stroke-width": 1.6 }, svg);
    var plume = R.svgEl("circle", { cx: 146, cy: 96, r: 44, fill: "#F53240", "fill-opacity": 0.25, stroke: "#F53240", "stroke-dasharray": "4 4" }, svg);
    R.svgEl("rect", { x: 30, y: 146, width: 40, height: 22, rx: 4, fill: "#02C8A7" }, svg);
    R.svgEl("text", { x: 50, y: 161, "text-anchor": "middle", fill: "#1A132B", "font-size": 9, "font-weight": 700 }, svg, "BASE");
    var dron = R.svgEl("g", { transform: "translate(90 70)" }, svg);
    R.svgEl("circle", { cx: 0, cy: 0, r: 10, fill: "#F9BE02", stroke: "#1A132B", "stroke-width": 2 }, dron);
    R.svgEl("circle", { cx: -14, cy: -10, r: 5, fill: "#7CDBD5" }, dron);
    R.svgEl("circle", { cx: 14, cy: -10, r: 5, fill: "#7CDBD5" }, dron);
    R.svgEl("circle", { cx: -14, cy: 10, r: 5, fill: "#7CDBD5" }, dron);
    R.svgEl("circle", { cx: 14, cy: 10, r: 5, fill: "#7CDBD5" }, dron);
    var mq2 = R.addCardBox(svg, 248, 24, 130, 72, "#F53240", "MQ-2 (ppm)", "90", "#22C55E");
    var mq135 = R.addCardBox(svg, 390, 24, 130, 72, "#F9BE02", "MQ-135 (ppm)", "110", "#F8FAFC");
    var bat = R.addCardBox(svg, 532, 24, 130, 72, "#02C8A7", "BATERÍA", "92%", "#02C8A7");
    var mode = R.addCardBox(svg, 248, 112, 130, 72, "#7CDBD5", "MODO VUELO", "PATRULLA", "#7CDBD5");
    var bt = R.addCardBox(svg, 390, 112, 130, 72, "#02C8A7", "ENLACE BLE", "OK", "#22C55E");
    var rth = R.addCardBox(svg, 532, 112, 130, 72, "#F53240", "COMANDO RTH", "NO", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { plume: plume, dron: dron, mq2: mq2, mq135: mq135, bat: bat, mode: mode, bt: bt, rth: rth, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    var modes = ["STANDBY", "PATRULLA", "MUESTREO", "RTH SEGURO"];
    refs.dron.setAttribute("transform", "translate(" + f.droneX + " " + (f.rthCommand ? 120 : 84) + ")");
    refs.plume.setAttribute("fill-opacity", Math.min(0.65, (f.mq2Ppm / 600) * 0.5).toFixed(2));
    refs.mq2.textContent = f.faultSensor ? "ERR" : f.mq2Ppm + "";
    refs.mq135.textContent = f.faultSensor ? "ERR" : f.mq135Ppm + "";
    refs.bat.textContent = f.batPct.toFixed(0) + "%";
    refs.bat.setAttribute("fill", f.batPct < 25 ? "#F53240" : "#02C8A7");
    refs.mode.textContent = modes[f.flightMode] || "STANDBY";
    refs.bt.textContent = f.btLink ? "OK" : "PERDIDO";
    refs.bt.setAttribute("fill", f.btLink ? "#22C55E" : "#F53240");
    refs.rth.textContent = f.rthCommand ? "ACTIVO!" : "NO";
    refs.rth.setAttribute("fill", f.rthCommand ? "#F53240" : "#22C55E");
    refs.footer.textContent = "Plan ADD: NO operar en atmósfera explosiva real (ATEX) ni sobre personas.";
  }

  var sim = {
    id: "CP-08", practiceId: "cp08", defaultBoard: "nano",
    sliders: [
      { id: "plumeIntensity", label: "Concentración de pluma de gas", min: 0.4, max: 1.8, step: 0.1, value: 1.1, unit: "×" },
      { id: "windDrift", label: "Descarga de batería extra", min: 0.8, max: 1.6, step: 0.1, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
