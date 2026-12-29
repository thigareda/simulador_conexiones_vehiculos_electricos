/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Controlador del Laboratorio Interactivo IoT (100 % CSP-safe, cero eval/new Function).
 * Soporta verificación en servidor (POST /api/v1/iot/compile-verify) y simulación
 * offline determinista (file://) mediante window.IOT_PHYSICS.
 */
(function () {
  "use strict";

  var DATA = window.IOT_DATA || { practices: [], cases: [] };
  var PHYS = window.IOT_PHYSICS;

  var currentPracticeId = "tres_tanques";
  var activeLangTab = "arduino";
  var currentTrace = [];
  var frameIdx = 0;
  var playing = false;
  var rafTimer = null;
  var buffers = {};

  function el(id) { return document.getElementById(id); }

  function t(key, fallback) {
    if (window.I18N && typeof window.I18N.t === "function") {
      var v = window.I18N.t(key);
      if (v !== key) return v;
    }
    return fallback || key;
  }

  function findPractice(id) {
    for (var i = 0; i < DATA.practices.length; i++) {
      if (DATA.practices[i].id === id) return DATA.practices[i];
    }
    return DATA.practices[0];
  }

  function saveBuffer() {
    var ed = el("iot_code_editor");
    if (!ed) return;
    if (!buffers[currentPracticeId]) buffers[currentPracticeId] = {};
    buffers[currentPracticeId][activeLangTab] = ed.value;
  }

  function loadBuffer() {
    var prac = findPractice(currentPracticeId);
    if (!prac) return;
    if (!buffers[currentPracticeId]) {
      buffers[currentPracticeId] = {
        arduino: prac.arduinoStarter,
        python: prac.pythonStarter
      };
    }
    var ed = el("iot_code_editor");
    if (ed) ed.value = buffers[currentPracticeId][activeLangTab] || "";
    var titleEl = el("iot_prac_title");
    var descEl = el("iot_prac_desc");
    var srcEl = el("iot_prac_source");
    if (titleEl) titleEl.textContent = t(prac.titleKey, prac.id);
    if (descEl) descEl.textContent = t(prac.descKey, "");
    if (srcEl) srcEl.textContent = prac.sourceCase;
  }

  function switchTab(tab) {
    saveBuffer();
    activeLangTab = tab;
    var bAr = el("iot_tab_arduino"), bPy = el("iot_tab_python");
    if (bAr) bAr.classList.toggle("is-active", tab === "arduino");
    if (bPy) bPy.classList.toggle("is-active", tab === "python");
    loadBuffer();
  }

  function switchPractice(id) {
    saveBuffer();
    currentPracticeId = id;
    var bT = el("iot_prac_tanks"), bM = el("iot_prac_multi");
    if (bT) bT.classList.toggle("is-active", id === "tres_tanques");
    if (bM) bM.classList.toggle("is-active", id === "multi_sensor");
    var sT = el("iot_stage_tanks"), sM = el("iot_stage_multi");
    if (sT) sT.classList.toggle("iot-hidden", id !== "tres_tanques");
    if (sM) sM.classList.toggle("iot-hidden", id !== "multi_sensor");
    loadBuffer();
    runOfflineSimulation(false);
  }

  function renderFrame(fr) {
    if (!fr) return;
    var ser = el("iot_serial_out");
    if (ser) ser.textContent = "t=" + fr.t.toFixed(2) + "s | " + fr.serial;

    if (currentPracticeId === "tres_tanques") {
      setTankVisual("lab_f1", "lab_l1", fr.h1);
      setTankVisual("lab_f2", "lab_l2", fr.h2);
      setTankVisual("lab_f3", "lab_l3", fr.h3);
      setPipe("lab_p1", fr.b1);
      setPipe("lab_p12", fr.v12);
      setPipe("lab_p23", fr.v23);
      setPipe("lab_p2", fr.b2);
      var led = el("lab_led_alarm");
      if (led) led.setAttribute("fill", (fr.alarm || fr.faultSensor) ? "#F53240" : "#22C55E");
      var st = el("lab_tanks_status");
      if (st) {
        st.textContent = "B1:" + (fr.b1 ? "ON" : "OFF") + " · V12:" + (fr.v12 ? "ON" : "OFF") +
          " · V23:" + (fr.v23 ? "ON" : "OFF") + " · B2:" + (fr.b2 ? "ON" : "OFF") +
          (fr.faultSensor ? " · FALLA SENSOR" : (fr.alarm ? " · ALARMA" : " · NORMAL"));
      }
    } else {
      setText("msl_temp", fr.temp.toFixed(1) + " °C");
      setText("msl_hum", fr.hum.toFixed(1) + " %");
      setText("msl_gas", fr.gas + " ppm");
      setText("msl_luz", fr.luz + " lx");
      setText("msl_fan", String(fr.fanPwm));
      setText("msl_riego", fr.riegoOn ? "ON" : "OFF");
      var gBadge = el("msl_gas_alarm");
      if (gBadge) {
        gBadge.textContent = fr.alarmaGas ? "ALARMA GAS" : "NORMAL";
        gBadge.setAttribute("fill", fr.alarmaGas ? "#F53240" : "#22C55E");
      }
      setText("msl_luz_apoyo", fr.luzApoyo ? "ON" : "OFF");
    }
  }

  function setTankVisual(rectId, labelId, val) {
    var rect = el(rectId), lbl = el(labelId);
    var c = Math.max(0, Math.min(100, Number(val) || 0));
    if (rect) {
      var px = (c / 100) * 136;
      rect.setAttribute("y", (178 - px).toFixed(1));
      rect.setAttribute("height", px.toFixed(1));
      rect.setAttribute("fill", c > 95 ? "#F53240" : "#7CDBD5");
    }
    if (lbl) lbl.textContent = Math.round(c) + "%";
  }

  function setPipe(id, on) {
    var node = el(id);
    if (node) node.setAttribute("stroke", on ? "#02C8A7" : "#362759");
  }

  function setText(id, txt) {
    var n = el(id);
    if (n) n.textContent = txt;
  }

  function renderCriteria(results) {
    var list = el("iot_criteria_list");
    if (!list) return;
    while (list.firstChild) list.removeChild(list.firstChild);
    (results || []).forEach(function (c) {
      var li = document.createElement("li");
      li.className = "iot-criteria-item";
      var name = document.createElement("span");
      name.textContent = c.label;
      var badge = document.createElement("span");
      badge.className = c.passed ? "iot-badge-ok" : "iot-badge-fail";
      badge.textContent = c.passed ? "PASS" : "FAIL";
      li.appendChild(name);
      li.appendChild(badge);
      list.appendChild(li);
    });
  }

  function stopPlayback() {
    playing = false;
    if (rafTimer) { clearInterval(rafTimer); rafTimer = null; }
  }

  function startPlayback() {
    stopPlayback();
    if (!currentTrace.length) return;
    playing = true;
    rafTimer = setInterval(function () {
      if (!playing) return;
      renderFrame(currentTrace[frameIdx]);
      frameIdx = (frameIdx + 1) % currentTrace.length;
    }, 120);
  }

  function runOfflineSimulation(autoPlay) {
    if (!PHYS) return;
    var injectFault = el("iot_chk_fault") ? el("iot_chk_fault").checked : true;
    var sim = currentPracticeId === "tres_tanques"
      ? PHYS.simulateThreeTanks({ steps: 120, injectFault: injectFault, seed: 2026 })
      : PHYS.simulateMultiSensor({ steps: 120, disturbance: "mixed", seed: 1337 });
    currentTrace = sim.trace;
    frameIdx = 0;
    renderFrame(currentTrace[0]);

    var criteria;
    if (currentPracticeId === "tres_tanques") {
      criteria = [
        { label: "Modo offline determinista (referencia)", passed: true },
        { label: "Sin desbordamiento (>95 %)", passed: sim.metrics.overflowCount === 0 },
        { label: "Sin trabajo en seco B2 (<10 %)", passed: sim.metrics.dryRunCount === 0 },
        { label: "Fail-safe ante falla de sensor", passed: sim.metrics.faultHandled }
      ];
    } else {
      criteria = [
        { label: "Modo offline determinista (referencia)", passed: true },
        { label: "Control térmico ventilador PWM", passed: sim.metrics.thermalOk },
        { label: "Control riego por histéresis", passed: sim.metrics.irrigationOk },
        { label: "Seguridad de gas MQ >= 400 ppm", passed: sim.metrics.gasOk }
      ];
    }
    renderCriteria(criteria);
    if (autoPlay) startPlayback();
  }

  function appendConsole(msg) {
    var box = el("iot_console_out");
    if (box) box.textContent = msg;
  }

  function verifyWithServer() {
    saveBuffer();
    var buf = buffers[currentPracticeId] || {};
    var injectFault = el("iot_chk_fault") ? el("iot_chk_fault").checked : true;
    var payload = {
      practiceId: currentPracticeId,
      target: "fullstack",
      arduinoCode: buf.arduino || "",
      pythonCode: buf.python || "",
      injectFault: injectFault,
      seed: currentPracticeId === "tres_tanques" ? 2026 : 1337
    };

    appendConsole("Compilando y verificando en servidor…");
    var isFile = window.location.protocol === "file:";
    if (isFile) {
      runOfflineSimulation(true);
      appendConsole("[Modo offline file://] API no disponible; ejecutada traza determinista de referencia.");
      return;
    }

    fetch("/api/v1/iot/compile-verify", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Didaktikos-CSRF": "1"
      },
      body: JSON.stringify(payload)
    })
      .then(function (resp) { return resp.json().then(function (j) { return { status: resp.status, data: j }; }); })
      .then(function (res) {
        if (res.status >= 400 || !res.data || !res.data.ok) {
          runOfflineSimulation(true);
          appendConsole(
            "Respuesta servidor (" + res.status + "): " +
            ((res.data && (res.data.error || res.data.message)) || "fallback offline aplicado")
          );
          return;
        }
        var d = res.data;
        if (Array.isArray(d.trace) && d.trace.length) {
          currentTrace = d.trace;
          frameIdx = 0;
          startPlayback();
        }
        renderCriteria(d.criteriaResults || []);
        var lines = [
          "Motor: " + (d.engine || "sandbox") + " · Puntaje: " + d.score + "/100",
          "Compilación: " + (d.compiled ? "OK" : "ERROR")
        ];
        if (Array.isArray(d.diagnostics) && d.diagnostics.length) {
          lines.push("Diagnósticos: " + d.diagnostics.join(" | "));
        }
        if (d.pythonOutput) {
          lines.push("Salida Python: " + JSON.stringify(d.pythonOutput));
        }
        appendConsole(lines.join("\n"));
      })
      .catch(function () {
        runOfflineSimulation(true);
        appendConsole("[Fallback offline] No se pudo contactar /api/v1/iot/compile-verify; usando traza determinista.");
      });
  }

  function renderCases() {
    var grid = el("iot_cases_grid");
    if (!grid) return;
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    (DATA.cases || []).forEach(function (c) {
      var card = document.createElement("article");
      card.className = "iot-case-mini";
      var tag = document.createElement("span");
      tag.className = "iot-badge-warn";
      tag.textContent = c.id + " · " + c.nivel;
      var h4 = document.createElement("h4");
      h4.textContent = c.nombre;
      var p = document.createElement("p");
      p.textContent = (c.resumen || "").slice(0, 130) + (c.resumen && c.resumen.length > 130 ? "…" : "");
      card.appendChild(tag);
      card.appendChild(h4);
      card.appendChild(p);
      grid.appendChild(card);
    });
  }

  function init() {
    var bAr = el("iot_tab_arduino"), bPy = el("iot_tab_python");
    var bT = el("iot_prac_tanks"), bM = el("iot_prac_multi");
    var bRun = el("iot_btn_verify"), bPlay = el("iot_btn_play"), bPause = el("iot_btn_pause");
    if (bAr) bAr.addEventListener("click", function () { switchTab("arduino"); });
    if (bPy) bPy.addEventListener("click", function () { switchTab("python"); });
    if (bT) bT.addEventListener("click", function () { switchPractice("tres_tanques"); });
    if (bM) bM.addEventListener("click", function () { switchPractice("multi_sensor"); });
    if (bRun) bRun.addEventListener("click", verifyWithServer);
    if (bPlay) bPlay.addEventListener("click", startPlayback);
    if (bPause) bPause.addEventListener("click", stopPlayback);

    window.addEventListener("sim:langchange", loadBuffer);
    renderCases();
    switchPractice("tres_tanques");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
