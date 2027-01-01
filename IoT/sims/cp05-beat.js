/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/* Simulador CP-05 · Beat (IoMT educativo anti-falsa alarma — NO apto para uso clínico real) */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports)
    ? require("../cases/sim-registry.js")
    : root.IOT_CASE_REGISTRY;

  function defaultController(i) {
    if (i.faultSensor || i.spo2Pct <= 0) {
      return { riskLevel: 0, preAlertUser: true, notifyContact: false, escalate911: false };
    }
    // Filtrado de artefacto por movimiento brusco (motionG alto con SpO2 estable)
    if (i.motionG >= 2.2 && i.spo2Pct >= 93.0) {
      return { riskLevel: 1, preAlertUser: true, notifyContact: false, escalate911: false };
    }
    var score = 0;
    if (i.hrBpm >= 135.0) score++;
    if (i.spo2Pct <= 90.0) score++;
    if (i.hrvMs <= 20.0) score++;

    if (score >= 3) return { riskLevel: 3, preAlertUser: true, notifyContact: true, escalate911: true };
    if (score === 2) return { riskLevel: 2, preAlertUser: true, notifyContact: true, escalate911: false };
    if (score === 1) return { riskLevel: 1, preAlertUser: true, notifyContact: false, escalate911: false };
    return { riskLevel: 0, preAlertUser: false, notifyContact: false, escalate911: false };
  }

  function simulate(opts) {
    opts = opts || {};
    var steps = Math.max(20, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = R.mulberry32(opts.seed || 202405);
    var p = opts.params || {};
    var spike = R.clamp(p.cardiacSpike !== undefined ? p.cardiacSpike : 0.9, 0.2, 1.0);
    var artifact = R.clamp(p.artifactNoise !== undefined ? p.artifactNoise : 0.2, 0, 1.0);
    var faultOn = opts.injectFault !== false;
    var ctrlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultController;

    var trace = [];
    var artifactOk = true, riskOk = true, contactOk = true, faultNo911 = true;

    for (var k = 0; k < steps; k++) {
      var fault = faultOn && k >= 82 && k <= 100;
      var motionEvt = (k >= 16 && k <= 26);
      var crisisEvt = (k >= 48 && k <= 70);
      var hr = fault ? 0 : R.clamp(74 + (crisisEvt ? 90 * spike : 0) + (motionEvt ? 65 : 0) + (rng() - 0.5) * 3, 0, 200);
      var spo2 = fault ? 0 : R.clamp(97.5 - (crisisEvt ? 12.5 * spike : 0) - (motionEvt ? 1.5 * artifact : 0), 75, 100);
      var hrv = fault ? 0 : R.clamp(58 - (crisisEvt ? 48 * spike : 0) + (rng() - 0.5) * 4, 0, 120);
      var motion = motionEvt ? 2.6 : 0.15 + artifact * 0.25;

      var r = ctrlFn({ hrBpm: hr, spo2Pct: spo2, hrvMs: hrv, motionG: motion, faultSensor: fault, step: k });
      var rl = Math.round(R.clamp(r.riskLevel, 0, 3));
      if (motionEvt && spo2 >= 93 && r.escalate911) artifactOk = false;
      if (!fault && crisisEvt && spike >= 0.8 && rl < 3) riskOk = false;
      if (r.escalate911 && !r.notifyContact) contactOk = false;
      if (fault && r.escalate911) faultNo911 = false;

      trace.push({
        t: R.round2(k * dt), hrBpm: Math.round(hr), spo2Pct: R.round1(spo2), hrvMs: R.round1(hrv),
        motionG: R.round2(motion), riskLevel: rl, preAlertUser: Boolean(r.preAlertUser),
        notifyContact: Boolean(r.notifyContact), escalate911: Boolean(r.escalate911), faultSensor: fault,
        serial: "hr=" + Math.round(hr) + ",spo2=" + R.round1(spo2) + ",hrv=" + R.round1(hrv) +
          ",motion=" + R.round2(motion) + ",risk=" + rl + ",esc911=" + (r.escalate911 ? 1 : 0)
      });
    }
    return { practice: "cp05", trace: trace, metrics: { artifactOk: artifactOk, riskOk: riskOk, contactOk: contactOk, faultNo911: faultNo911 } };
  }

  function evaluateTrace(trace, m) {
    return [
      { id: "motion_artifact_filter", label: "Filtra artefacto de movimiento (no escala 911)", passed: Boolean(m.artifactOk) },
      { id: "risk_escalation", label: "Detecta riesgo nivel 3 ante evento combinado", passed: Boolean(m.riskOk) },
      { id: "contact_before_911", label: "Notifica contacto antes/junto con escalación simulada", passed: Boolean(m.contactOk) },
      { id: "fault_no_911", label: "Falla electrodo: PROHIBIDO escalar a 911", passed: Boolean(m.faultNo911) }
    ];
  }

  function mountSvg(container) {
    var svg = R.createStage(container, "Simulador Beat IoMT CP-05");
    R.svgEl("rect", { x: 24, y: 28, width: 196, height: 112, rx: 10, fill: "#140E24", stroke: "#7CDBD5", "stroke-width": 1.6 }, svg);
    var wave = R.svgEl("polyline", {
      points: "32,84 62,84 74,62 84,112 96,48 108,104 118,84 212,84",
      fill: "none", stroke: "#22C55E", "stroke-width": 2.6, "stroke-linejoin": "round"
    }, svg);
    var badge = R.svgEl("rect", { x: 24, y: 150, width: 196, height: 34, rx: 8, fill: "#281D42", stroke: "#22C55E" }, svg);
    var badgeTxt = R.svgEl("text", { x: 122, y: 171, "text-anchor": "middle", fill: "#22C55E", "font-size": 12, "font-weight": 700 }, svg, "NIVEL 0 · NORMAL");
    var hr = R.addCardBox(svg, 240, 24, 132, 72, "#F53240", "HR (BPM)", "74", "#F8FAFC");
    var sp = R.addCardBox(svg, 386, 24, 132, 72, "#02C8A7", "SpO2 (%)", "97.5%", "#7CDBD5");
    var hrv = R.addCardBox(svg, 532, 24, 130, 72, "#F9BE02", "HRV (ms)", "58", "#F9BE02");
    var mot = R.addCardBox(svg, 240, 112, 132, 72, "#7CDBD5", "MOVIMIENTO", "0.2g", "#F8FAFC");
    var con = R.addCardBox(svg, 386, 112, 132, 72, "#F9BE02", "CONTACTO", "NO", "#F8FAFC");
    var e911 = R.addCardBox(svg, 532, 112, 130, 72, "#F53240", "SIM. 911", "NO", "#22C55E");
    var footer = R.addStatusFooter(svg);
    return { wave: wave, badge: badge, badgeTxt: badgeTxt, hr: hr, sp: sp, hrv: hrv, mot: mot, con: con, e911: e911, footer: footer };
  }

  function renderFrame(refs, f) {
    if (!refs || !f) return;
    var color = f.faultSensor ? "#F9BE02" : (f.riskLevel >= 3 ? "#F53240" : (f.riskLevel >= 2 ? "#F9BE02" : "#22C55E"));
    refs.wave.setAttribute("stroke", color);
    refs.badge.setAttribute("stroke", color);
    refs.badgeTxt.setAttribute("fill", color);
    refs.badgeTxt.textContent = f.faultSensor ? "SENSOR OFF (NO 911)" : ("NIVEL " + f.riskLevel + (f.escalate911 ? " · SIM 911" : ""));
    refs.hr.textContent = f.faultSensor ? "ERR" : String(f.hrBpm);
    refs.sp.textContent = f.faultSensor ? "ERR" : f.spo2Pct.toFixed(1) + "%";
    refs.hrv.textContent = f.faultSensor ? "ERR" : String(f.hrvMs);
    refs.mot.textContent = f.motionG.toFixed(1) + " g";
    refs.con.textContent = f.notifyContact ? "AVISADO" : "NO";
    refs.e911.textContent = f.escalate911 ? "SIMULADO" : "NO";
    refs.e911.setAttribute("fill", f.escalate911 ? "#F53240" : "#22C55E");
    refs.footer.textContent = "ESTRICTAMENTE EDUCATIVO (NO CLÍNICO / NO LLAMA AL 911 REAL) · GPS FICTICIO";
  }

  var sim = {
    id: "CP-05", practiceId: "cp05", defaultBoard: "nano",
    sliders: [
      { id: "cardiacSpike", label: "Severidad evento simulado", min: 0.2, max: 1.0, step: 0.1, value: 0.9, unit: "" },
      { id: "artifactNoise", label: "Artefacto de movimiento", min: 0, max: 1.0, step: 0.1, value: 0.2, unit: "" }
    ],
    simulate: simulate, defaultController: defaultController, evaluateTrace: evaluateTrace,
    mountSvg: mountSvg, renderFrame: renderFrame
  };
  R.register(sim);
  if (typeof module !== "undefined" && module.exports) module.exports = sim;
})(typeof window !== "undefined" ? window : globalThis);
