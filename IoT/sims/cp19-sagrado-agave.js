/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-19 · Sagrado Agave (Industria 4.0 en destilería de mezcal · ciclo PDCA) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor) {
      return { pdcaPhase: 3, coolJacket: true, wasteDispatch: i.wasteFillPct >= 85.0, qualityOk: false, alarm: true };
    }
    var coolJacket = i.prevCool;
    if (i.fermTempC >= 34.0) coolJacket = true;
    else if (i.fermTempC <= 30.0) coolJacket = false;

    var phOk = (i.fermPh >= 3.8 && i.fermPh <= 4.6);
    var qualityOk = (phOk && i.fermTempC >= 26.0 && i.fermTempC <= 35.5);
    var wasteDispatch = (i.wasteFillPct >= 85.0);
    var alarm = (!qualityOk || wasteDispatch || i.erosionIdx >= 0.7);
    var pdcaPhase = alarm ? 3 : (wasteDispatch ? 2 : (i.step % 40 < 10 ? 0 : (i.step % 40 < 25 ? 1 : 2)));
    return { pdcaPhase: pdcaPhase, coolJacket: coolJacket, wasteDispatch: wasteDispatch, qualityOk: qualityOk, alarm: alarm };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202619);
    var p = opts.params || {};
    var fermHeat = R.clamp(p.fermHeat !== undefined ? p.fermHeat : 1.0, 0.6, 1.6);
    var wasteRate = R.clamp(p.wasteRate !== undefined ? p.wasteRate : 1.1, 0.5, 1.8);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var soilM = 46, erosion = 0.42, fTemp = 29.5, fPh = 4.25, waste = 20, cool = false, trace = [];
    var fermOk = true, phOkFlag = true, wasteOk = true, faultSafe = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 84 && k <= 100;
      soilM = R.clamp(soilM - 0.5 * dt, 20, 70);
      erosion = R.clamp(0.38 + (k >= 45 && k <= 75 ? 0.36 : 0), 0.1, 0.95);
      fTemp = R.clamp(fTemp + (2.3 * fermHeat - (cool ? 3.2 : 0) + (rng() - 0.5) * 0.2) * dt, 22, 42);
      fPh = R.clamp(fPh + (k >= 48 && k <= 70 ? -0.25 : 0.06) * dt, 3.3, 5.1);
      waste = R.clamp(waste + 3.2 * wasteRate * dt, 0, 100);

      var r = ctrlFn({ soilMoistPct: soilM, erosionIdx: erosion, fermTempC: fault ? -1 : fTemp, fermPh: fPh, wasteFillPct: waste, faultSensor: fault, prevCool: cool, step: k });
      cool = Boolean(r.coolJacket);
      if (!fault && fTemp >= 34.5 && !cool) fermOk = false;
      if (!fault && fPh < 3.75 && r.qualityOk) phOkFlag = false;
      if (waste >= 86 && !r.wasteDispatch) wasteOk = false;
      if (fault && (r.qualityOk || !r.alarm)) faultSafe = false;
      if (r.wasteDispatch && waste >= 96) waste = 25;

      trace.push({
        t: R.round2(k * dt), soilMoistPct: R.round1(soilM), erosionIdx: R.round2(erosion),
        fermTempC: fault ? -1 : R.round1(fTemp), fermPh: R.round2(fPh), wasteFillPct: R.round1(waste),
        pdcaPhase: Math.round(R.clamp(r.pdcaPhase, 0, 3)), coolJacket: cool,
        wasteDispatch: Boolean(r.wasteDispatch), qualityOk: Boolean(r.qualityOk),
        alarm: Boolean(r.alarm), faultSensor: fault,
        serial: "fermTemp=" + (fault ? -1 : R.round1(fTemp)) + ",fermPh=" + R.round2(fPh) +
          ",waste=" + R.round1(waste) + ",erosion=" + R.round2(erosion) + ",pdca=" + r.pdcaPhase + ",alarm=" + (r.alarm ? 1 : 0)
      });
    }
    return { practice: "cp19", trace: trace, metrics: { fermOk: fermOk, phOkFlag: phOkFlag, wasteOk: wasteOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "ferm_thermal_control", label: "Camisa de enfriamiento ON a >= 34 °C", passed: Boolean(m.fermOk) },
      { id: "ph_quality_window", label: "Invalida calidad si pH sale de 3.8–4.6", passed: Boolean(m.phOkFlag) },
      { id: "waste_dispatch", label: "Orden recolección residuos >= 85 %", passed: Boolean(m.wasteOk) },
      { id: "fault_safe", label: "Falla sonda tina: qualityOk=false + alarma", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Sagrado Agave CP-19");
    R.svgEl("rect", { x: 20, y: 28, width: 120, height: 150, rx: 10, fill: "#281D42", stroke: "#02C8A7", "stroke-width": 1.6 }, svg);
    R.svgEl("text", { x: 80, y: 50, "text-anchor": "middle", fill: "#02C8A7", "font-size": 10.5, "font-weight": 700 }, svg, "1. PARCELA");
    var erV = R.svgEl("text", { x: 80, y: 104, "text-anchor": "middle", fill: "#F8FAFC", "font-size": 15, "font-weight": 700 }, svg, "0.42");
    R.svgEl("text", { x: 80, y: 124, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10 }, svg, "Índice erosión");
    var smV = R.svgEl("text", { x: 80, y: 154, "text-anchor": "middle", fill: "#7CDBD5", "font-size": 12, "font-weight": 700 }, svg, "Hum: 46%");
    R.svgEl("rect", { x: 156, y: 28, width: 146, height: 150, rx: 10, fill: "#281D42", stroke: "#F9BE02", "stroke-width": 1.6 }, svg);
    R.svgEl("text", { x: 229, y: 50, "text-anchor": "middle", fill: "#F9BE02", "font-size": 10.5, "font-weight": 700 }, svg, "2. FERMENTACIÓN");
    var ftV = R.svgEl("text", { x: 229, y: 98, "text-anchor": "middle", fill: "#F8FAFC", "font-size": 18, "font-weight": 700 }, svg, "29.5°C");
    var fpV = R.svgEl("text", { x: 229, y: 126, "text-anchor": "middle", fill: "#7CDBD5", "font-size": 14, "font-weight": 700 }, svg, "pH 4.25");
    var cjV = R.svgEl("text", { x: 229, y: 156, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 11, "font-weight": 700 }, svg, "Enfriam.: OFF");
    var wsCard = R.addCardBox(svg, 318, 28, 162, 72, "#F53240", "3. BAGAZO / RESIDUOS", "20%", "#F8FAFC");
    var pdCard = R.addCardBox(svg, 496, 28, 164, 72, "#7CDBD5", "FASE PDCA", "PLAN", "#7CDBD5");
    var qlCard = R.addCardBox(svg, 318, 112, 162, 66, "#02C8A7", "CALIDAD LOTE", "OK", "#22C55E");
    var dsCard = R.addCardBox(svg, 496, 112, 164, 66, "#F9BE02", "RECOLECTA RESIDUO", "NO", "#F8FAFC");
    var footer = R.addStatusFooter(svg);
    return { erV: erV, smV: smV, ftV: ftV, fpV: fpV, cjV: cjV, wsCard: wsCard, pdCard: pdCard, qlCard: qlCard, dsCard: dsCard, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    var phases = ["PLAN", "DO", "CHECK", "ACT"];
    refs.erV.textContent = f.erosionIdx.toFixed(2);
    refs.smV.textContent = "Hum: " + f.soilMoistPct.toFixed(0) + "%";
    refs.ftV.textContent = f.faultSensor ? "ERR" : f.fermTempC.toFixed(1) + "°C";
    refs.fpV.textContent = "pH " + f.fermPh.toFixed(2);
    refs.cjV.textContent = "Enfriam.: " + (f.coolJacket ? "ON" : "OFF");
    refs.wsCard.textContent = f.wasteFillPct.toFixed(0) + "%";
    refs.pdCard.textContent = phases[f.pdcaPhase] || "PLAN";
    refs.qlCard.textContent = f.qualityOk ? "OK" : "REVISAR";
    refs.qlCard.setAttribute("fill", f.qualityOk ? "#22C55E" : "#F53240");
    refs.dsCard.textContent = f.wasteDispatch ? "DESPACHAR" : "NO";
    refs.footer.textContent = "Regla IIoT: «proceso malo + tecnología = proceso malo más rápido» (normalizar PDCA primero).";
  }

  var sim = {
    id: "CP-19", practiceId: "cp19", defaultBoard: "mega",
    sliders: [
      { id: "fermHeat", label: "Exotermia fermentación", min: 0.6, max: 1.6, step: 0.1, value: 1.0, unit: "×" },
      { id: "wasteRate", label: "Generación de bagazo", min: 0.5, max: 1.8, step: 0.1, value: 1.1, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
