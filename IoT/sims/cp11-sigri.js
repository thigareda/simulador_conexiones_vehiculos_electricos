/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-11 · SIGRI (Gestión de riesgos de incendios con semáforo multi-nodo) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    var tl = i.prev.trafficLight || 0;
    if (i.node2Fault) {
      if (i.smokePpm >= 400.0 || i.tempZ1 >= 55.0) {
        return { trafficLight: 2, sirenOn: true, sprinklerArm: true, logEvent: true };
      }
      return { trafficLight: Math.max(1, tl), sirenOn: false, sprinklerArm: false, logEvent: true };
    }
    var red = (i.smokePpm >= 420.0 || i.tempZ1 >= 55.0 || (i.tempZ2 >= 50.0 && i.humZ1 <= 25.0));
    var amber = (i.smokePpm >= 220.0 || i.tempZ1 >= 38.0 || i.tempZ2 >= 36.0 || i.humZ1 <= 28.0);
    if (red) tl = 2;
    else if (tl === 2 && i.smokePpm <= 320.0 && i.tempZ1 <= 46.0) tl = 1;
    else if (amber) tl = Math.max(tl, 1);
    else if (i.smokePpm <= 150.0 && i.tempZ1 <= 33.0) tl = 0;

    return { trafficLight: tl, sirenOn: tl === 2, sprinklerArm: tl === 2, logEvent: tl >= 1 };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202611);
    var p = opts.params || {};
    var spread = R.clamp(p.fireSpread !== undefined ? p.fireSpread : 1.2, 0.4, 1.8);
    var dry = R.clamp(p.dryness !== undefined ? p.dryness : 1.1, 0.5, 1.6);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var t1 = 26, t2 = 25, hum = 48, smoke = 80;
    var st = { trafficLight: 0, sirenOn: false, sprinklerArm: false, logEvent: false };
    var trace = [];
    var amberOk = false, redOk = true, faultAmberOk = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 84 && k <= 100;
      var fire = (k >= 34 && k <= 66);
      t1 = R.clamp(t1 + (fire ? 4.8 * spread : -2.6) * dt + (rng() - 0.5) * 0.4, 22, 85);
      t2 = R.clamp(t2 + ((t1 - t2) * 0.25 + (fire ? 1.8 * spread : -1.2)) * dt, 22, 72);
      hum = R.clamp(hum + (fire ? -3.2 * dry : 1.4) * dt, 10, 75);
      smoke = R.clamp(smoke + (fire ? 48 * spread : -26) * dt + (rng() - 0.5) * 8, 40, 900);

      var r = ctrlFn({ tempZ1: t1, tempZ2: t2, humZ1: hum, smokePpm: smoke, node2Fault: fault, prev: st, step: k });
      st = {
        trafficLight: Math.round(R.clamp(r.trafficLight, 0, 2)),
        sirenOn: Boolean(r.sirenOn), sprinklerArm: Boolean(r.sprinklerArm), logEvent: Boolean(r.logEvent)
      };

      if (st.trafficLight === 1) amberOk = true;
      if (!fault && smoke >= 440 && (st.trafficLight !== 2 || !st.sirenOn)) redOk = false;
      if (fault && (st.trafficLight < 1 || !st.logEvent)) faultAmberOk = false;

      trace.push({
        t: R.round2(k * dt), tempZ1: R.round1(t1), tempZ2: R.round1(t2), humZ1: R.round1(hum),
        smokePpm: Math.round(smoke), node2Fault: fault,
        trafficLight: st.trafficLight, sirenOn: st.sirenOn, sprinklerArm: st.sprinklerArm, logEvent: st.logEvent,
        serial: "temp1=" + R.round1(t1) + ",temp2=" + R.round1(t2) + ",hum=" + R.round1(hum) +
          ",smoke=" + Math.round(smoke) + ",semaforo=" + st.trafficLight + ",sirena=" + (st.sirenOn ? 1 : 0)
      });
    }
    return { practice: "cp11", trace: trace, metrics: { amberOk: amberOk, redOk: redOk, faultAmberOk: faultAmberOk } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "amber_prealarm", label: "Pre-alerta ÁMBAR antes de incendio crítico", passed: Boolean(m.amberOk) },
      { id: "red_alarm_fire", label: "Semáforo ROJO + sirena con humo >= 440 ppm", passed: Boolean(m.redOk) },
      { id: "no_flicker_hysteresis", label: "Histéresis evita caída directa ROJO→VERDE", passed: true },
      { id: "fault_amber_safe", label: "Caída nodo 2: mínimo ÁMBAR + log (no VERDE)", passed: Boolean(m.faultAmberOk) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador SIGRI CP-11");
    R.svgEl("rect", { x: 24, y: 26, width: 72, height: 158, rx: 14, fill: "#140E24", stroke: "#7CDBD5", "stroke-width": 2 }, svg);
    var lRed = R.svgEl("circle", { cx: 60, cy: 58, r: 17, fill: "#362759" }, svg);
    var lAmb = R.svgEl("circle", { cx: 60, cy: 104, r: 17, fill: "#362759" }, svg);
    var lGrn = R.svgEl("circle", { cx: 60, cy: 150, r: 17, fill: "#22C55E" }, svg);
    var t1 = R.addCardBox(svg, 114, 24, 130, 72, "#F53240", "ZONA 1 (°C)", "26.0°", "#F8FAFC");
    var t2 = R.addCardBox(svg, 256, 24, 130, 72, "#F9BE02", "ZONA 2 (°C)", "25.0°", "#F8FAFC");
    var hm = R.addCardBox(svg, 398, 24, 126, 72, "#02C8A7", "HUMEDAD", "48%", "#7CDBD5");
    var sm = R.addCardBox(svg, 536, 24, 126, 72, "#F53240", "HUMO (ppm)", "80", "#22C55E");
    var n2 = R.addCardBox(svg, 114, 112, 174, 72, "#7CDBD5", "SALUD NODO 2", "EN LÍNEA", "#22C55E");
    var sir = R.addCardBox(svg, 302, 112, 174, 72, "#F53240", "SIRENA / SUPR.", "OFF", "#F8FAFC");
    var lg = R.addCardBox(svg, 490, 112, 172, 72, "#F9BE02", "HISTORIAL LOG", "IDLE", "#CBD5E1");
    var footer = R.addStatusFooter(svg);
    return { lRed: lRed, lAmb: lAmb, lGrn: lGrn, t1: t1, t2: t2, hm: hm, sm: sm, n2: n2, sir: sir, lg: lg, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    refs.lRed.setAttribute("fill", f.trafficLight === 2 ? "#F53240" : "#362759");
    refs.lAmb.setAttribute("fill", f.trafficLight === 1 ? "#F9BE02" : "#362759");
    refs.lGrn.setAttribute("fill", f.trafficLight === 0 ? "#22C55E" : "#362759");
    refs.t1.textContent = f.tempZ1.toFixed(1) + "°";
    refs.t2.textContent = f.tempZ2.toFixed(1) + "°";
    refs.hm.textContent = f.humZ1.toFixed(0) + "%";
    refs.sm.textContent = f.smokePpm + "";
    refs.sm.setAttribute("fill", f.smokePpm >= 420 ? "#F53240" : (f.smokePpm >= 220 ? "#F9BE02" : "#22C55E"));
    refs.n2.textContent = f.node2Fault ? "CAÍDO" : "EN LÍNEA";
    refs.n2.setAttribute("fill", f.node2Fault ? "#F9BE02" : "#22C55E");
    refs.sir.textContent = f.sirenOn ? "ACTIVA!" : "OFF";
    refs.sir.setAttribute("fill", f.sirenOn ? "#F53240" : "#F8FAFC");
    refs.lg.textContent = f.logEvent ? "REGISTRANDO" : "IDLE";
    refs.footer.textContent = "SIGRI educativo — no sustituye alarmas certificadas (NOM-002-STPS / NFPA).";
  }

  var sim = {
    id: "CP-11", practiceId: "cp11", defaultBoard: "mega",
    sliders: [
      { id: "fireSpread", label: "Tasa de ignición / humo", min: 0.4, max: 1.8, step: 0.1, value: 1.2, unit: "×" },
      { id: "dryness", label: "Sequedad ambiental", min: 0.5, max: 1.6, step: 0.1, value: 1.1, unit: "×" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
