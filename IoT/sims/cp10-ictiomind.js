/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-10 · IctioMind (Cerebro predictivo acuícola por especie + clima) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function speciesLimits(id) {
    if (id === 1) return { name: "Trucha", doMin: 6.0, tMax: 20.0, phLo: 6.5, phHi: 8.2 };
    if (id === 2) return { name: "Camarón", doMin: 4.5, tMax: 31.0, phLo: 7.2, phHi: 8.8 };
    return { name: "Tilapia", doMin: 4.0, tMax: 30.0, phLo: 6.5, phHi: 8.5 };
  }

  function defaultController(i) {
    if (i.faultSensor) {
      return { riskScore: 95, aeratorBoost: true, holdFeeding: true, alarm: true };
    }
    var lim = speciesLimits(i.speciesId);
    var score = 0;
    if (i.doMgL < lim.doMin) score += 35;
    if (i.tempC > lim.tMax) score += 25;
    if (i.phAgua < lim.phLo || i.phAgua > lim.phHi) score += 20;
    if (i.rainMmH >= 15.0) score += 15;
    if (i.dDoDt <= -0.25) score += 20;
    score = Math.min(100, score);
    return {
      riskScore: score,
      aeratorBoost: score >= 45 || i.dDoDt <= -0.25,
      holdFeeding: score >= 60,
      alarm: score >= 60
    };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202610);
    var p = opts.params || {};
    var speciesId = Math.round(R.clamp(p.speciesId !== undefined ? p.speciesId : 1, 0, 2));
    var storm = R.clamp(p.stormFactor !== undefined ? p.stormFactor : 1.0, 0, 1.8);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var doVal = speciesId === 1 ? 7.2 : 6.2, prevDo = doVal, ph = 7.4;
    var temp = speciesId === 1 ? 16.5 : 26.5;
    var trace = [];
    var boundsOk = true, trendOk = true, holdOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 80 && k <= 96;
      var stormOn = (k >= 32 && k <= 62);
      var rain = stormOn ? 22 * storm : 0;
      temp = R.clamp(temp + (stormOn ? 1.8 : -0.3) * dt + (rng() - 0.5) * 0.2, 12, 35);
      ph = R.clamp(ph + (stormOn ? -0.38 * storm : 0.08) * dt, 5.8, 9.2);
      prevDo = doVal;
      doVal = R.clamp(doVal + (stormOn ? -2.2 * storm : 0.9) * dt + (rng() - 0.5) * 0.08, 2.5, 9.5);
      var dDoDt = (doVal - prevDo) / dt;

      var r = ctrlFn({ speciesId: speciesId, doMgL: fault ? 0 : doVal, phAgua: ph, tempC: temp, rainMmH: rain, dDoDt: fault ? -1 : dDoDt, faultSensor: fault, step: k });
      var rs = Math.round(R.clamp(r.riskScore, 0, 100));
      var lim = speciesLimits(speciesId);
      if (!fault && doVal < lim.doMin && rs < 35) boundsOk = false;
      if (!fault && dDoDt <= -0.3 && !r.aeratorBoost) trendOk = false;
      if (!fault && rs >= 60 && !r.holdFeeding) holdOk = false;
      if (fault && (!r.aeratorBoost || !r.holdFeeding || !r.alarm)) faultSafe = false;

      trace.push({
        t: R.round2(k * dt), species: lim.name, doMgL: fault ? 0 : R.round1(doVal), phAgua: R.round2(ph),
        tempC: R.round1(temp), rainMmH: R.round1(rain), dDoDt: R.round2(dDoDt),
        riskScore: rs, aeratorBoost: Boolean(r.aeratorBoost), holdFeeding: Boolean(r.holdFeeding),
        alarm: Boolean(r.alarm), faultSensor: fault,
        serial: "especie=" + speciesId + ",do=" + (fault ? 0 : R.round1(doVal)) + ",ph=" + R.round2(ph) +
          ",temp=" + R.round1(temp) + ",rain=" + R.round1(rain) + ",dDoDt=" + R.round2(dDoDt) + ",risk=" + rs
      });
    }
    return { practice: "cp10", trace: trace, metrics: { boundsOk: boundsOk, trendOk: trendOk, holdOk: holdOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "species_bounds", label: "Aplica umbrales biológicos por especie", passed: Boolean(m.boundsOk) },
      { id: "trend_prediction", label: "Aireación intensiva por tendencia dDO/dt negativa", passed: Boolean(m.trendOk) },
      { id: "feed_hold_safety", label: "Suspende alimento con riesgo >= 60", passed: Boolean(m.holdOk) },
      { id: "fault_safe", label: "Falla sonda/API: modo conservador + alarma", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador IctioMind CP-10");
    var sp = R.addCardBox(svg, 20, 24, 150, 72, "#7CDBD5", "ESPECIE", "Trucha", "#7CDBD5");
    var rk = R.addCardBox(svg, 184, 24, 150, 72, "#F53240", "RIESGO PREDICTIVO", "0 / 100", "#22C55E");
    var doV = R.addCardBox(svg, 348, 24, 150, 72, "#02C8A7", "OXÍGENO / dDO/dt", "7.2", "#02C8A7");
    var rn = R.addCardBox(svg, 512, 24, 148, 72, "#F9BE02", "LLUVIA API", "0 mm/h", "#F9BE02");
    R.svgEl("text", { x: 24, y: 122, fill: "#CBD5E1", "font-size": 10.5 }, svg, "Índice de crisis biológica:");
    var rBar = R.addBar(svg, 184, 110, 476, 16, "#22C55E");
    var phT = R.addCardBox(svg, 20, 134, 204, 58, "#7CDBD5", "pH / TEMPERATURA", "7.4 / 16.5°C", "#F8FAFC");
    var ae = R.addCardBox(svg, 238, 134, 204, 58, "#02C8A7", "AIREACIÓN BOOST", "OFF", "#F8FAFC");
    var fd = R.addCardBox(svg, 456, 134, 204, 58, "#F9BE02", "ALIMENTACIÓN", "ACTIVA", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { sp: sp, rk: rk, doV: doV, rn: rn, rBar: rBar, phT: phT, ae: ae, fd: fd, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    var c = f.riskScore >= 60 ? "#F53240" : (f.riskScore >= 35 ? "#F9BE02" : "#22C55E");
    refs.sp.textContent = f.species;
    refs.rk.textContent = f.riskScore + " / 100";
    refs.rk.setAttribute("fill", c);
    refs.doV.textContent = f.faultSensor ? "ERR" : (f.doMgL.toFixed(1) + " (" + f.dDoDt.toFixed(2) + ")");
    refs.rn.textContent = f.rainMmH.toFixed(0) + " mm/h";
    R.setBarPct(refs.rBar, 476, f.riskScore, c);
    refs.phT.textContent = f.phAgua.toFixed(2) + " / " + f.tempC.toFixed(1) + "°C";
    refs.ae.textContent = f.aeratorBoost ? "BOOST ON" : "OFF";
    refs.ae.setAttribute("fill", f.aeratorBoost ? "#02C8A7" : "#F8FAFC");
    refs.fd.textContent = f.holdFeeding ? "SUSPENDIDA" : "ACTIVA";
    refs.fd.setAttribute("fill", f.holdFeeding ? "#F53240" : "#22C55E");
    refs.footer.textContent = "Motor determinista auditable por especie · " + (f.faultSensor ? "FALLA API/SONDA" : "EN LÍNEA");
  }

  var sim = {
    id: "CP-10", practiceId: "cp10", defaultBoard: "mega",
    sliders: [
      { id: "speciesId", label: "Especie (0=Til, 1=Tru, 2=Cam)", min: 0, max: 2, step: 1, value: 1, unit: "" },
      { id: "stormFactor", label: "Intensidad tormenta API", min: 0, max: 1.8, step: 0.2, value: 1.0, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
