/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-12 · Access (Kiosko inteligente IR con anti-rebote y control de aforo) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    var occ = Number(i.prevOcc) || 0;
    if (i.faultSensor) {
      return { occupancy: occ, gateLock: true, capacityFull: occ >= i.capacityMax, alarm: true, logEntry: false };
    }
    var logEntry = false;
    if (i.irEntry && !i.prevIrEntry) {
      if (occ < i.capacityMax) { occ++; logEntry = true; }
    }
    if (i.irExit && !i.prevIrExit) {
      if (occ > 0) occ--;
    }
    var full = occ >= i.capacityMax;
    return { occupancy: occ, gateLock: full, capacityFull: full, alarm: false, logEntry: logEntry };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202612);
    var p = opts.params || {};
    var rate = R.clamp(p.arrivalRate !== undefined ? p.arrivalRate : 1.0, 0.4, 1.8);
    var capMax = Math.round(R.clamp(p.capMax !== undefined ? p.capMax : 25, 10, 60));
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var occ = 0, prevIn = false, prevOut = false, trace = [];
    var noNeg = true, capOk = true, faultSafe = true, edgeOk = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 88 && k <= 104;
      // Pulsos de 2 ticks para probar detección por flanco ascendente (anti-rebote)
      var irIn = fault ? true : (k < 75 && ((k % Math.max(2, Math.round(4 / rate))) < 2) && rng() > 0.15);
      var irOut = fault ? false : (k >= 60 && (k % 8 === 0));

      var before = occ;
      var r = ctrlFn({ irEntry: irIn, irExit: irOut, prevIrEntry: prevIn, prevIrExit: prevOut, prevOcc: occ, capacityMax: capMax, faultSensor: fault, step: k });
      occ = Math.round(Number(r.occupancy) || 0);
      if (occ < 0) noNeg = false;
      if (occ > capMax) capOk = false;
      if (!fault && irIn && prevIn && occ > before) edgeOk = false;
      if (occ >= capMax && !r.gateLock) capOk = false;
      if (fault && (!r.gateLock || !r.alarm || occ !== before)) faultSafe = false;

      prevIn = irIn; prevOut = irOut;
      trace.push({
        t: R.round2(k * dt), irEntry: irIn, irExit: irOut, occupancy: occ, capacityMax: capMax,
        gateLock: Boolean(r.gateLock), capacityFull: Boolean(r.capacityFull),
        alarm: Boolean(r.alarm), logEntry: Boolean(r.logEntry), faultSensor: fault,
        serial: "evento=" + (r.logEntry ? "ENTRADA" : (irOut ? "SALIDA" : "IDLE")) +
          ",occupancy=" + occ + ",max=" + capMax + ",full=" + (r.capacityFull ? 1 : 0) + ",fault=" + (fault ? 1 : 0)
      });
    }
    return { practice: "cp12", trace: trace, metrics: { noNeg: noNeg, capOk: capOk, edgeOk: edgeOk, faultSafe: faultSafe } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "edge_debounce", label: "Detección por flanco (sin doble conteo)", passed: Boolean(m.edgeOk) },
      { id: "no_negative_count", label: "Ocupación siempre >= 0", passed: Boolean(m.noNeg) },
      { id: "capacity_lock", label: "Bloquea torniquete al llegar a aforo máximo", passed: Boolean(m.capOk) },
      { id: "fault_safe", label: "Haz IR bloqueado: congela conteo + alarma", passed: Boolean(m.faultSafe) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Access CP-12");
    R.svgEl("rect", { x: 24, y: 28, width: 196, height: 156, rx: 12, fill: "#281D42", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    R.svgEl("text", { x: 122, y: 50, "text-anchor": "middle", fill: "#CBD5E1", "font-size": 10.5, "font-weight": 700 }, svg, "KIOSKO ACCESS · CP-12");
    var bIn = R.svgEl("line", { x1: 42, y1: 88, x2: 202, y2: 88, stroke: "#02C8A7", "stroke-width": 4, "stroke-dasharray": "8 6" }, svg);
    var bOut = R.svgEl("line", { x1: 42, y1: 122, x2: 202, y2: 122, stroke: "#F9BE02", "stroke-width": 4, "stroke-dasharray": "8 6" }, svg);
    var gate = R.svgEl("rect", { x: 64, y: 144, width: 116, height: 18, rx: 6, fill: "#22C55E" }, svg);
    var gateLbl = R.svgEl("text", { x: 122, y: 157, "text-anchor": "middle", fill: "#1A132B", "font-size": 10, "font-weight": 700 }, svg, "ABIERTO");
    var oc = R.addCardBox(svg, 240, 24, 200, 72, "#02C8A7", "OCUPACIÓN / MÁX", "0 / 25", "#7CDBD5");
    var fl = R.addCardBox(svg, 456, 24, 206, 72, "#F53240", "ESTADO AFORO", "DISPONIBLE", "#22C55E");
    var bar = R.addBar(svg, 240, 108, 422, 18, "#02C8A7");
    var ie = R.addCardBox(svg, 240, 138, 132, 54, "#02C8A7", "IR ENTRADA", "0", "#F8FAFC");
    var ix = R.addCardBox(svg, 386, 138, 132, 54, "#F9BE02", "IR SALIDA", "0", "#F8FAFC");
    var al = R.addCardBox(svg, 532, 138, 130, 54, "#F53240", "SABOTAJE IR", "OK", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { bIn: bIn, bOut: bOut, gate: gate, gateLbl: gateLbl, oc: oc, fl: fl, bar: bar, ie: ie, ix: ix, al: al, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.bIn.setAttribute("stroke", f.irEntry ? "#F53240" : "#02C8A7");
    refs.bOut.setAttribute("stroke", f.irExit ? "#F9BE02" : "#362759");
    refs.gate.setAttribute("fill", f.gateLock ? "#F53240" : "#22C55E");
    refs.gateLbl.textContent = f.gateLock ? "BLOQUEADO" : "ABIERTO";
    refs.oc.textContent = f.occupancy + " / " + f.capacityMax;
    refs.fl.textContent = f.capacityFull ? "LLENO" : "DISPONIBLE";
    refs.fl.setAttribute("fill", f.capacityFull ? "#F53240" : "#22C55E");
    R.setBarPct(refs.bar, 422, (f.occupancy / Math.max(1, f.capacityMax)) * 100, f.capacityFull ? "#F53240" : "#02C8A7");
    refs.ie.textContent = f.irEntry ? "PULSO" : "0";
    refs.ix.textContent = f.irExit ? "PULSO" : "0";
    refs.al.textContent = f.faultSensor ? "ALERTA" : "OK";
    refs.al.setAttribute("fill", f.faultSensor ? "#F53240" : "#22C55E");
    refs.footer.textContent = "Arduino Mega/ESP32 + Python · Datos anonimizados (salida emergencia fail-safe).";
  }

  var sim = {
    id: "CP-12", practiceId: "cp12", defaultBoard: "mega",
    sliders: [
      { id: "arrivalRate", label: "Flujo de llegada", min: 0.4, max: 1.8, step: 0.2, value: 1.0, unit: "×" },
      { id: "capMax", label: "Aforo máximo", min: 10, max: 60, step: 5, value: 25, unit: "pax" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
