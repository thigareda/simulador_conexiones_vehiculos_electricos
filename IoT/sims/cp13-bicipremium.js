/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-13 · BiciPremium (Luces LED, efecto Hall y presión de neumático) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultHall) {
      return { speedKmh: 0, ledMode: 2, brakeLight: false, lowPressureWarn: i.pressurePsi < 35.0 };
    }
    var spd = ((i.hallPulses * i.wheelCircM) / Math.max(0.05, i.dtSec)) * 3.6;
    var ledMode = i.ambientLux < 250.0 ? 2 : 1;
    var brakeLight = (i.prevSpeedKmh - spd) >= 4.0;
    var lowPressureWarn = i.pressurePsi < 35.0;
    return { speedKmh: spd, ledMode: ledMode, brakeLight: brakeLight, lowPressureWarn: lowPressureWarn };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202513);
    var p = opts.params || {};
    var cad = R.clamp(p.cadence !== undefined ? p.cadence : 1.0, 0.4, 1.6);
    var leak = Number(p.tireLeak !== undefined ? p.tireLeak : 1) >= 1;
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var wheelCirc = 2.1, prevSpd = 0, psi = 44.0, trace = [];
    var hallOk = true, nightOk = true, brakeOk = false, psiOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 85 && k <= 100;
      var braking = (k >= 52 && k <= 58);
      var pulses = fault ? 0 : Math.max(0, Math.round((braking ? 0.2 : 0.85 * cad) + (k >= 20 && k < 52 ? 0.4 : 0) + (rng() > 0.5 ? 0 : 0)));
      var lux = (k >= 40 && k <= 95) ? 110 : 520;
      if (leak) psi = R.clamp(psi - 0.16 * dt * 2.2, 24, 50);

      var r = ctrlFn({ hallPulses: pulses, dtSec: dt, wheelCircM: wheelCirc, pressurePsi: psi, ambientLux: lux, prevSpeedKmh: prevSpd, faultHall: fault, step: k });
      var spd = Number.isFinite(r.speedKmh) ? R.clamp(r.speedKmh, 0, 90) : NaN;
      if (!Number.isFinite(spd)) hallOk = false;
      if (lux < 200 && r.ledMode < 2) nightOk = false;
      if (r.brakeLight) brakeOk = true;
      if (psi < 34.0 && !r.lowPressureWarn) psiOk = false;
      if (fault && (spd !== 0 || r.ledMode < 1)) faultSafe = false;
      prevSpd = Number.isFinite(spd) ? spd : 0;

      trace.push({
        t: R.round2(k * dt), hallPulses: pulses, speedKmh: Number.isFinite(spd) ? R.round1(spd) : 0,
        pressurePsi: R.round1(psi), ambientLux: lux, ledMode: Math.round(R.clamp(r.ledMode, 0, 2)),
        brakeLight: Boolean(r.brakeLight), lowPressureWarn: Boolean(r.lowPressureWarn), faultHall: fault,
        wheelAngle: (k * pulses * 52) % 360,
        serial: "speed=" + (Number.isFinite(spd) ? R.round1(spd) : 0) + ",psi=" + R.round1(psi) +
          ",lux=" + lux + ",mode=" + r.ledMode + ",warn_psi=" + (r.lowPressureWarn ? 1 : 0)
      });
    }
    return { practice: "cp13", trace: trace, metrics: { hallOk: hallOk, nightOk: nightOk, brakeOk: brakeOk, psiOk: psiOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "hall_speed_calc", label: "Cálculo km/h desde efecto Hall sin NaN", passed: Boolean(m.hallOk) },
      { id: "night_led_mode", label: "Modo LED nocturno fijo con luz < 250 lx", passed: Boolean(m.nightOk) },
      { id: "brake_detection", label: "Luz de freno activa ante desaceleración", passed: Boolean(m.brakeOk) },
      { id: "low_pressure_warn", label: "Alerta baja presión (< 35 psi)", passed: Boolean(m.psiOk) && Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador BiciPremium CP-13");
    R.svgEl("circle", { cx: 120, cy: 108, r: 58, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 4 }, svg);
    var spoke = R.svgEl("g", { transform: "rotate(0 120 108)" }, svg);
    R.svgEl("line", { x1: 120, y1: 52, x2: 120, y2: 164, stroke: "#02C8A7", "stroke-width": 2 }, spoke);
    R.svgEl("line", { x1: 64, y1: 108, x2: 176, y2: 108, stroke: "#02C8A7", "stroke-width": 2 }, spoke);
    R.svgEl("circle", { cx: 120, cy: 58, r: 5, fill: "#F9BE02" }, spoke);
    var headLed = R.svgEl("circle", { cx: 204, cy: 76, r: 10, fill: "#F9BE02" }, svg);
    var brakeLed = R.svgEl("circle", { cx: 40, cy: 108, r: 10, fill: "#362759" }, svg);
    R.svgEl("text", { x: 120, y: 188, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "RUEDA + IMÁN HALL · CP-13");
    var spd = R.addCardBox(svg, 240, 24, 134, 72, "#02C8A7", "VELOCIDAD", "0.0 km/h", "#02C8A7");
    var psi = R.addCardBox(svg, 386, 24, 134, 72, "#F9BE02", "PRESIÓN", "44.0 psi", "#F8FAFC");
    var lux = R.addCardBox(svg, 532, 24, 130, 72, "#7CDBD5", "LUZ AMB.", "520 lx", "#7CDBD5");
    var mod = R.addCardBox(svg, 240, 112, 134, 72, "#F9BE02", "MODO FARO", "DIURNO", "#F9BE02");
    var brk = R.addCardBox(svg, 386, 112, 134, 72, "#F53240", "LUZ FRENO", "OFF", "#F8FAFC");
    var pwn = R.addCardBox(svg, 532, 112, 130, 72, "#F53240", "AVISO PSI", "OK", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { spoke: spoke, headLed: headLed, brakeLed: brakeLed, spd: spd, psi: psi, lux: lux, mod: mod, brk: brk, pwn: pwn, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.spoke.setAttribute("transform", "rotate(" + f.wheelAngle + " 120 108)");
    refs.headLed.setAttribute("fill", f.ledMode === 2 ? "#FDE047" : (f.ledMode === 1 ? "#F9BE02" : "#362759"));
    refs.brakeLed.setAttribute("fill", f.brakeLight ? "#F53240" : "#362759");
    refs.spd.textContent = f.faultHall ? "ERR (0)" : f.speedKmh.toFixed(1) + " km/h";
    refs.psi.textContent = f.pressurePsi.toFixed(1) + " psi";
    refs.lux.textContent = f.ambientLux + " lx";
    refs.mod.textContent = f.ledMode === 2 ? "NOCTURNO" : (f.ledMode === 1 ? "DIURNO" : "OFF");
    refs.brk.textContent = f.brakeLight ? "FRENO!" : "OFF";
    refs.brk.setAttribute("fill", f.brakeLight ? "#F53240" : "#F8FAFC");
    refs.pwn.textContent = f.lowPressureWarn ? "BAJA!" : "OK";
    refs.pwn.setAttribute("fill", f.lowPressureWarn ? "#F53240" : "#22C55E");
    refs.footer.textContent = "EMBEBIDO_SIN_CONEXION (ESP32 real / Nano AVR sim.) · Reto N3: añadir BLE.";
  }

  var sim = {
    id: "CP-13", practiceId: "cp13", defaultBoard: "nano",
    sliders: [
      { id: "cadence", label: "Velocidad de pedaleo", min: 0.4, max: 1.6, step: 0.1, value: 1.0, unit: "×" },
      { id: "tireLeak", label: "Fuga de presión (0/1)", min: 0, max: 1, step: 1, value: 1, unit: "" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
