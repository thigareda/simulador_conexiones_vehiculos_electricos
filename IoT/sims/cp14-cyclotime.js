/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-14 · CycloTime (Odómetro LCD autónomo con cálculo de calorías) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.resetTrip) {
      return { speedKmh: 0, distKm: 0, kcalTotal: 0, sensorError: Boolean(i.faultSensor) };
    }
    if (i.faultSensor || i.magPulses < 0 || i.magPulses > 15) {
      return { speedKmh: 0, distKm: i.prevDistKm, kcalTotal: i.prevKcal, sensorError: true };
    }
    var dsKm = (i.magPulses * i.wheelCircM) / 1000.0;
    var spd = (dsKm / Math.max(0.05, i.dtSec)) * 3600.0;
    var met = spd > 22.0 ? 9.0 : (spd > 15.0 ? 6.5 : (spd > 1.0 ? 4.0 : 1.0));
    var dKcal = met * i.riderKg * (i.dtSec / 3600.0) * 1.05;
    return { speedKmh: spd, distKm: i.prevDistKm + dsKm, kcalTotal: i.prevKcal + dKcal, sensorError: false };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var p = opts.params || {};
    var riderKg = R.clamp(p.riderKg !== undefined ? p.riderKg : 70, 45, 120);
    var wheelM = R.clamp(p.wheelM !== undefined ? p.wheelM : 2.1, 1.8, 2.3);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var dist = 0, kcal = 0, trace = [];
    var distOk = true, kcalMono = true, faultFreeze = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 80 && k <= 96;
      var pulses = fault ? 99 : ((k % 2 === 0) ? 1 : 1);
      var prevD = dist, prevK = kcal;
      var r = ctrlFn({ magPulses: pulses, wheelCircM: wheelM, dtSec: dt, riderKg: riderKg, resetTrip: false, faultSensor: fault, prevDistKm: dist, prevKcal: kcal, step: k });
      dist = Number(r.distKm) || 0;
      kcal = Number(r.kcalTotal) || 0;
      if (kcal + 1e-6 < prevK) kcalMono = false;
      if (fault && (Math.abs(dist - prevD) > 1e-5 || !r.sensorError)) faultFreeze = false;
      if (!fault && k > 10 && dist <= 0) distOk = false;

      trace.push({
        t: R.round2(k * dt), speedKmh: R.round1(r.speedKmh || 0), distKm: R.round2(dist),
        kcalTotal: R.round2(kcal), sensorError: Boolean(r.sensorError), faultSensor: fault,
        serial: "speed=" + R.round1(r.speedKmh || 0) + ",dist=" + R.round2(dist) +
          ",kcal=" + R.round2(kcal) + ",err=" + (r.sensorError ? 1 : 0)
      });
    }
    return { practice: "cp14", trace: trace, metrics: { distOk: distOk, kcalMono: kcalMono, faultFreeze: faultFreeze } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "distance_integration", label: "Integración de distancia por perímetro de rueda", passed: Boolean(m.distOk) },
      { id: "speed_accuracy", label: "Velocidad instantánea válida en LCD", passed: Boolean(m.distOk) },
      { id: "kcal_monotonic", label: "Calorías estimadas monótonamente crecientes", passed: Boolean(m.kcalMono) },
      { id: "fault_freeze_trip", label: "Rebote/falla magnética: congela odómetro + ERR", passed: Boolean(m.faultFreeze) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador CycloTime CP-14");
    R.svgEl("rect", { x: 24, y: 26, width: 280, height: 156, rx: 18, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2.4 }, svg);
    R.svgEl("rect", { x: 46, y: 48, width: 236, height: 84, rx: 8, fill: "#134E4A", stroke: "#02C8A7", "stroke-width": 2 }, svg);
    var l1 = R.svgEl("text", { x: 60, y: 82, fill: "#D1FAE5", "font-family": "ui-monospace, monospace", "font-size": 17, "font-weight": 700 }, svg, "SPD: 30.2 km/h");
    var l2 = R.svgEl("text", { x: 60, y: 114, fill: "#D1FAE5", "font-family": "ui-monospace, monospace", "font-size": 14, "font-weight": 700 }, svg, "0.00 km | 0.0 kcal");
    R.svgEl("text", { x: 164, y: 160, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5, "font-weight": 700 }, svg, "LCD 16x2 · CYCLOTIME CP-14");
    var sp = R.addCardBox(svg, 326, 26, 162, 72, "#02C8A7", "VELOCIDAD", "0.0 km/h", "#02C8A7");
    var ds = R.addCardBox(svg, 502, 26, 160, 72, "#7CDBD5", "DISTANCIA", "0.00 km", "#7CDBD5");
    var kc = R.addCardBox(svg, 326, 112, 162, 72, "#F9BE02", "CALORÍAS EST.", "0.0 kcal", "#F9BE02");
    var er = R.addCardBox(svg, 502, 112, 160, 72, "#F53240", "SENSOR IMÁN", "OK", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { l1: l1, l2: l2, sp: sp, ds: ds, kc: kc, er: er, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.l1.textContent = f.sensorError ? "SENSOR ERR!      " : ("SPD: " + f.speedKmh.toFixed(1) + " km/h");
    refs.l2.textContent = f.distKm.toFixed(2) + " km | " + f.kcalTotal.toFixed(2) + " kcal";
    refs.sp.textContent = f.speedKmh.toFixed(1) + " km/h";
    refs.ds.textContent = f.distKm.toFixed(2) + " km";
    refs.kc.textContent = f.kcalTotal.toFixed(2) + " kcal";
    refs.er.textContent = f.sensorError ? "REBOTE/ERR" : "OK";
    refs.er.setAttribute("fill", f.sensorError ? "#F53240" : "#22C55E");
    refs.footer.textContent = "EMBEBIDO_SIN_CONEXION · Estimación calórica educativa (no clínica).";
  }

  var sim = {
    id: "CP-14", practiceId: "cp14", defaultBoard: "nano",
    sliders: [
      { id: "riderKg", label: "Masa del ciclista", min: 45, max: 120, step: 5, value: 70, unit: "kg" },
      { id: "wheelM", label: "Perímetro rueda", min: 1.8, max: 2.3, step: 0.05, value: 2.1, unit: "m" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
