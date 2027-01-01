/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-04 · Tlallinnova (Diagnóstico de suelo NPK/pH y viabilidad agrícola) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor || i.phSuelo <= 0 || i.phSuelo >= 14) {
      return { viabilidadPct: 0, reqRiego: false, reqCal: false, reqNpk: false, alarm: true };
    }
    var scoreN = Math.min(100, (i.nMgKg / 45.0) * 100.0);
    var scoreP = Math.min(100, (i.pMgKg / 30.0) * 100.0);
    var scoreK = Math.min(100, (i.kMgKg / 140.0) * 100.0);
    var phDiff = Math.abs(i.phSuelo - 6.5);
    var scorePh = Math.max(0, 100.0 - phDiff * 30.0);
    var scoreHum = Math.max(0, 100.0 - Math.abs(i.humPct - 50.0) * 2.5);
    var viab = Math.round(scoreN * 0.2 + scoreP * 0.15 + scoreK * 0.15 + scorePh * 0.3 + scoreHum * 0.2);

    var reqRiego = i.humPct < 35.0;
    var reqCal = i.phSuelo < 5.8;
    var reqNpk = (i.nMgKg < 30.0 || i.pMgKg < 20.0 || i.kMgKg < 100.0);
    var alarm = (viab < 55 || i.phSuelo < 5.0 || i.phSuelo > 8.2);
    return { viabilidadPct: R.clamp(viab, 0, 100), reqRiego: reqRiego, reqCal: reqCal, reqNpk: reqNpk, alarm: alarm };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202304);
    var p = opts.params || {};
    var acid = R.clamp(p.acidification !== undefined ? p.acidification : 0.8, 0, 2.0);
    var leach = R.clamp(p.leaching !== undefined ? p.leaching : 1.0, 0.5, 1.8);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var n = 44.0, pp = 28.0, kk = 135.0, ph = 6.5, hum = 50.0;
    var trace = [];
    var phOk = true, npkOk = true, viabOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 75 && k <= 92;
      n = R.clamp(n - 0.65 * leach * dt + (rng() - 0.5) * 0.3, 12, 60);
      pp = R.clamp(pp - 0.42 * leach * dt + (rng() - 0.5) * 0.2, 8, 45);
      kk = R.clamp(kk - 1.35 * leach * dt + (rng() - 0.5) * 0.6, 55, 180);
      ph = R.clamp(ph - (acid * 0.065) * dt + (rng() - 0.5) * 0.02, 4.2, 8.5);
      hum = R.clamp(hum - (k >= 20 && k <= 70 ? 1.8 : 0.5) * dt + (rng() - 0.5) * 0.2, 15, 75);

      var r = ctrlFn({ nMgKg: n, pMgKg: pp, kMgKg: kk, phSuelo: fault ? 0 : ph, humPct: hum, faultSensor: fault, step: k });
      var v = Math.round(R.clamp(r.viabilidadPct, 0, 100));
      if (!fault && ph < 5.6 && !r.reqCal) phOk = false;
      if (!fault && (n < 28 || pp < 18) && !r.reqNpk) npkOk = false;
      if (!fault && (v < 0 || v > 100)) viabOk = false;
      if (fault && (r.reqCal || r.reqNpk || r.reqRiego || !r.alarm)) faultSafe = false;

      trace.push({
        t: R.round2(k * dt), nMgKg: R.round1(n), pMgKg: R.round1(pp), kMgKg: R.round1(kk),
        phSuelo: fault ? 0 : R.round2(ph), humPct: R.round1(hum), viabilidadPct: v,
        reqRiego: Boolean(r.reqRiego), reqCal: Boolean(r.reqCal), reqNpk: Boolean(r.reqNpk),
        alarm: Boolean(r.alarm), faultSensor: fault,
        serial: "n=" + R.round1(n) + ",p=" + R.round1(pp) + ",k=" + R.round1(kk) +
          ",ph=" + (fault ? 0 : R.round2(ph)) + ",hum=" + R.round1(hum) + ",viab=" + v
      });
    }
    return { practice: "cp04", trace: trace, metrics: { viabOk: viabOk, phOk: phOk, npkOk: npkOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "viability_calc", label: "Índice de viabilidad calculado (0–100 %)", passed: Boolean(m.viabOk) },
      { id: "ph_amendment", label: "Bandera de enmienda cal cuando pH < 5.6", passed: Boolean(m.phOk) },
      { id: "npk_flag", label: "Bandera NPK ante déficit de nutrientes", passed: Boolean(m.npkOk) },
      { id: "fault_safe", label: "Sonda pH abierta: congela dosis y alarma ON", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Tlallinnova CP-04");
    R.svgEl("rect", { x: 24, y: 34, width: 196, height: 40, rx: 6, fill: "#1E3A5F" }, svg);
    R.svgEl("rect", { x: 24, y: 74, width: 196, height: 34, fill: "#5A3E2B" }, svg);
    R.svgEl("rect", { x: 24, y: 108, width: 196, height: 68, rx: 4, fill: "#3B2618" }, svg);
    R.svgEl("rect", { x: 96, y: 42, width: 8, height: 106, fill: "#7CDBD5" }, svg);
    R.svgEl("rect", { x: 140, y: 42, width: 8, height: 106, fill: "#F9BE02" }, svg);
    R.svgEl("text", { x: 122, y: 192, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5 }, svg, "PERFIL SUELO · CP-04");
    var viab = R.addCardBox(svg, 240, 22, 134, 72, "#02C8A7", "VIABILIDAD", "80 %", "#02C8A7");
    var ph = R.addCardBox(svg, 388, 22, 134, 72, "#F9BE02", "pH SUELO", "6.5", "#F8FAFC");
    var hum = R.addCardBox(svg, 536, 22, 126, 72, "#7CDBD5", "HUMEDAD", "50 %", "#7CDBD5");
    R.svgEl("text", { x: 242, y: 118, fill: "#CBD5E1", "font-size": 10.5 }, svg, "N");
    var bN = R.addBar(svg, 260, 108, 175, 14, "#02C8A7");
    R.svgEl("text", { x: 242, y: 144, fill: "#CBD5E1", "font-size": 10.5 }, svg, "P");
    var bP = R.addBar(svg, 260, 134, 175, 14, "#F9BE02");
    R.svgEl("text", { x: 242, y: 170, fill: "#CBD5E1", "font-size": 10.5 }, svg, "K");
    var bK = R.addBar(svg, 260, 160, 175, 14, "#7CDBD5");
    var recs = R.addCardBox(svg, 456, 108, 206, 72, "#F53240", "RECOMENDACIÓN", "ÓPTIMO", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { viab: viab, ph: ph, hum: hum, bN: bN, bP: bP, bK: bK, recs: recs, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.viab.textContent = f.faultSensor ? "ERR" : f.viabilidadPct + " %";
    refs.ph.textContent = f.faultSensor ? "OPEN" : f.phSuelo.toFixed(2);
    refs.hum.textContent = f.humPct.toFixed(1) + " %";
    R.setBarPct(refs.bN, 175, (f.nMgKg / 45) * 100, f.nMgKg < 30 ? "#F53240" : "#02C8A7");
    R.setBarPct(refs.bP, 175, (f.pMgKg / 30) * 100, f.pMgKg < 20 ? "#F53240" : "#F9BE02");
    R.setBarPct(refs.bK, 175, (f.kMgKg / 140) * 100, f.kMgKg < 100 ? "#F53240" : "#7CDBD5");
    var flags = [];
    if (f.reqRiego) flags.push("RIEGO");
    if (f.reqCal) flags.push("CAL");
    if (f.reqNpk) flags.push("NPK");
    refs.recs.textContent = f.faultSensor ? "REVISAR SONDA" : (flags.length ? flags.join("+") : "ÓPTIMO");
    refs.recs.setAttribute("fill", f.faultSensor ? "#F53240" : (flags.length ? "#F9BE02" : "#22C55E"));
    refs.footer.textContent = "N:" + f.nMgKg + " P:" + f.pMgKg + " K:" + f.kMgKg + " mg/kg · pH:" + (f.faultSensor ? "ERR" : f.phSuelo) + " · Viab:" + f.viabilidadPct + "%";
  }

  var sim = {
    id: "CP-04", practiceId: "cp04", defaultBoard: "uno",
    sliders: [
      { id: "acidification", label: "Acidificación del suelo", min: 0, max: 2.0, step: 0.2, value: 0.8, unit: "pH" },
      { id: "leaching", label: "Lavado de nutrientes", min: 0.5, max: 1.8, step: 0.1, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
