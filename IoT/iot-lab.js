/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Controlador del Laboratorio Interactivo IoT · Didaktikos v3.4.0.
 * - 100 % CSP-safe (cero eval/new Function, cero innerHTML con datos dinámicos).
 * - Retrocompatible con tres_tanques y multi_sensor.
 * - Integra los 20 simuladores dedicados CP-01..CP-20 con sección didáctica
 *   «Cómo funciona el caso de estudio», sliders y selector de placa AVR.
 */
(function () {
  "use strict";

  var DATA = window.IOT_DATA || { practices: [], cases: [] };
  var CATALOG = Array.isArray(window.IOT_CASE_CATALOG) ? window.IOT_CASE_CATALOG : [];
  var REG = window.IOT_CASE_REGISTRY || null;
  var PHYS = window.IOT_PHYSICS || null;

  var currentPracticeId = "tres_tanques";
  var currentCaseObj = null;
  var currentSimObj = null;
  var currentSvgRefs = null;
  var currentSliderParams = {};
  var activeLangTab = "arduino";
  var activeFilter = "ALL";
  var searchQuery = "";
  var currentTrace = [];
  var frameIdx = 0;
  var playing = false;
  var rafTimer = null;
  var buffers = {};

  function el(id) { return document.getElementById(id); }

  function clearNode(n) {
    if (!n) return;
    while (n.firstChild) n.removeChild(n.firstChild);
  }

  function t(key, fallback) {
    if (window.I18N && typeof window.I18N.t === "function") {
      var v = window.I18N.t(key);
      if (v !== key) return v;
    }
    return fallback || key;
  }

  function findLegacyPractice(id) {
    for (var i = 0; i < DATA.practices.length; i++) {
      if (DATA.practices[i].id === id) return DATA.practices[i];
    }
    return DATA.practices[0];
  }

  function findCatalogCase(idOrPractice) {
    var norm = String(idOrPractice || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    for (var i = 0; i < CATALOG.length; i++) {
      if (CATALOG[i].practiceId === norm || CATALOG[i].id.toLowerCase().replace("-", "") === norm) {
        return CATALOG[i];
      }
    }
    return null;
  }

  function getStarter(id) {
    var cat = findCatalogCase(id);
    if (cat) return { arduino: cat.arduinoStarter || "", python: cat.pythonStarter || "" };
    var p = findLegacyPractice(id);
    return { arduino: (p && p.arduinoStarter) || "", python: (p && p.pythonStarter) || "" };
  }

  function saveBuffer() {
    var ed = el("iot_code_editor");
    if (!ed) return;
    if (!buffers[currentPracticeId]) buffers[currentPracticeId] = {};
    buffers[currentPracticeId][activeLangTab] = ed.value;
  }

  function loadBuffer() {
    if (!buffers[currentPracticeId]) {
      buffers[currentPracticeId] = getStarter(currentPracticeId);
    }
    var ed = el("iot_code_editor");
    if (ed) ed.value = buffers[currentPracticeId][activeLangTab] || "";

    var titleEl = el("iot_prac_title");
    var descEl = el("iot_prac_desc");
    var srcEl = el("iot_prac_source");
    var badgeEl = el("iot_prac_badge");
    var navWiki = el("iot_nav_wiki");

    if (currentCaseObj) {
      if (badgeEl) badgeEl.textContent = currentCaseObj.id + " · " + currentCaseObj.nivel;
      if (titleEl) titleEl.textContent = currentCaseObj.id + " · " + currentCaseObj.nombre;
      if (descEl) descEl.textContent = currentCaseObj.resumen;
      if (srcEl) srcEl.textContent = currentCaseObj.arduinoFn + " · " + currentCaseObj.sourceCitation;
      if (navWiki) navWiki.setAttribute("href", "../wiki/index.html#" + currentCaseObj.wikiAnchor);
    } else {
      var prac = findLegacyPractice(currentPracticeId);
      if (badgeEl) badgeEl.textContent = t("area_iot_badge", "Conectividad & sensores");
      if (titleEl && prac) titleEl.textContent = t(prac.titleKey, prac.id);
      if (descEl && prac) descEl.textContent = t(prac.descKey, "");
      if (srcEl && prac) srcEl.textContent = prac.sourceCase;
      if (navWiki) navWiki.setAttribute("href", "../wiki/index.html#f42");
    }
  }

  function switchTab(tab) {
    saveBuffer();
    activeLangTab = tab;
    var bAr = el("iot_tab_arduino"), bPy = el("iot_tab_python");
    if (bAr) bAr.classList.toggle("is-active", tab === "arduino");
    if (bPy) bPy.classList.toggle("is-active", tab === "python");
    loadBuffer();
  }

  function renderSliders() {
    var bar = el("iot_sliders_bar");
    if (!bar) return;
    clearNode(bar);
    if (!currentSimObj || !Array.isArray(currentSimObj.sliders) || !currentSimObj.sliders.length) {
      bar.classList.add("iot-hidden");
      return;
    }
    bar.classList.remove("iot-hidden");
    currentSliderParams = {};
    currentSimObj.sliders.forEach(function (s) {
      currentSliderParams[s.id] = s.value;
      var wrap = document.createElement("label");
      wrap.className = "iot-slider-item";
      var head = document.createElement("span");
      head.textContent = s.label + ": " + s.value + (s.unit ? " " + s.unit : "");
      var inp = document.createElement("input");
      inp.type = "range";
      inp.min = String(s.min);
      inp.max = String(s.max);
      inp.step = String(s.step);
      inp.value = String(s.value);
      inp.addEventListener("input", function () {
        var val = Number(inp.value);
        currentSliderParams[s.id] = val;
        head.textContent = s.label + ": " + val + (s.unit ? " " + s.unit : "");
        runOfflineSimulation(playing);
      });
      wrap.appendChild(head);
      wrap.appendChild(inp);
      bar.appendChild(wrap);
    });
  }

  function openLightbox(src, alt) {
    var overlay = document.createElement("div");
    overlay.className = "iot-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "iot-lightbox-close";
    closeBtn.textContent = "✕";
    var big = document.createElement("img");
    big.src = src;
    big.alt = alt || "";
    overlay.appendChild(closeBtn);
    overlay.appendChild(big);
    function close() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    overlay.addEventListener("click", function (e) { if (e.target === overlay || e.target === closeBtn) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
  }

  function renderHowSection(cat) {
    var sec = el("iot_how_section");
    if (!sec) return;
    if (!cat) {
      sec.classList.add("iot-hidden");
      return;
    }
    sec.classList.remove("iot-hidden");
    var wikiLink = el("iot_how_wiki_link");
    if (wikiLink) wikiLink.setAttribute("href", "../wiki/index.html#" + cat.wikiAnchor);

    var meta = el("iot_how_meta");
    clearNode(meta);
    [
      "Origen: " + cat.origen,
      "Año: " + cat.anio,
      "Nivel IoT: " + cat.nivel,
      "Confianza: " + cat.confianza,
      "Dificultad: N" + cat.dificultad,
      "Cita: " + cat.sourceCitation,
      "Placa AVR sim.: " + cat.recommendedBoard.toUpperCase()
    ].forEach(function (txt) {
      var pill = document.createElement("span");
      pill.className = "iot-metric-pill";
      pill.textContent = txt;
      meta.appendChild(pill);
    });

    setText("iot_how_summary", cat.resumen);
    setText("iot_how_flow", cat.flujoDatoDecisionAccion);
    setText("iot_how_physics_txt", cat.physicsModel);
    setText("iot_how_fault_txt", "Falla inyectada: " + cat.faultScenario);
    setText("iot_how_hw_note", cat.hardwareRealNote);
    setText("iot_how_ethics", cat.eticaYLimites);

    fillList("iot_how_sensors_list", cat.sensors);
    fillList("iot_how_actuators_list", cat.actuators);
    fillList("iot_how_retos", cat.retos);

    var gal = el("iot_how_gallery");
    clearNode(gal);
    (cat.diagramas || []).forEach(function (d) {
      var fig = document.createElement("figure");
      fig.className = "iot-diag-card";
      var img = document.createElement("img");
      img.src = d.rutaWeb;
      img.alt = cat.id + " · " + cat.nombre + " — " + d.archivo;
      img.loading = "lazy";
      img.addEventListener("click", function () { openLightbox(d.rutaWeb, img.alt); });
      var cap = document.createElement("figcaption");
      var label = d.archivo.indexOf("arquitectura") !== -1 ? "Arquitectura"
        : (d.archivo.indexOf("flujo") !== -1 ? "Flujo de datos" : "Ruta didáctica");
      cap.textContent = label + " · " + cat.id;
      fig.appendChild(img);
      fig.appendChild(cap);
      gal.appendChild(fig);
    });
  }

  function fillList(id, arr) {
    var ul = el(id);
    if (!ul) return;
    clearNode(ul);
    (arr || []).forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });
  }

  function updateUrlParam(paramKey, paramVal) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.delete("case");
      url.searchParams.delete("practice");
      url.searchParams.set(paramKey, paramVal);
      window.history.replaceState(null, "", url.toString());
    } catch (_) {
      // file:// o navegador antiguo
    }
  }

  function switchPractice(id, opts) {
    opts = opts || {};
    saveBuffer();
    stopPlayback();

    var cat = findCatalogCase(id);
    var sim = (cat && REG) ? REG.get(cat.practiceId) : null;
    if (cat && sim) {
      currentCaseObj = cat;
      currentSimObj = sim;
      currentPracticeId = cat.practiceId;
      if (!opts.skipUrl) updateUrlParam("case", cat.id);
    } else {
      currentCaseObj = null;
      currentSimObj = null;
      currentPracticeId = (id === "multi_sensor") ? "multi_sensor" : "tres_tanques";
      if (!opts.skipUrl) updateUrlParam("practice", currentPracticeId);
    }

    var bT = el("iot_prac_tanks"), bM = el("iot_prac_multi");
    if (bT) bT.classList.toggle("is-active", !currentCaseObj && currentPracticeId === "tres_tanques");
    if (bM) bM.classList.toggle("is-active", !currentCaseObj && currentPracticeId === "multi_sensor");

    var sT = el("iot_stage_tanks"), sM = el("iot_stage_multi"), sC = el("iot_stage_case");
    if (sT) sT.classList.toggle("iot-hidden", Boolean(currentCaseObj) || currentPracticeId !== "tres_tanques");
    if (sM) sM.classList.toggle("iot-hidden", Boolean(currentCaseObj) || currentPracticeId !== "multi_sensor");
    if (sC) {
      sC.classList.toggle("iot-hidden", !currentCaseObj);
      if (currentCaseObj && currentSimObj) {
        currentSvgRefs = currentSimObj.mountSvg(sC);
      } else {
        currentSvgRefs = null;
        clearNode(sC);
      }
    }

    var boardSel = el("iot_board_select");
    if (boardSel && currentCaseObj && currentCaseObj.recommendedBoard) {
      boardSel.value = currentCaseObj.recommendedBoard;
    }
    var avrBox = el("iot_avr_metrics");
    if (avrBox) { clearNode(avrBox); avrBox.classList.add("iot-hidden"); }

    renderSliders();
    renderHowSection(currentCaseObj);
    loadBuffer();
    renderCases();
    runOfflineSimulation(false);
    if (opts.scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function renderFrame(fr) {
    if (!fr) return;
    var ser = el("iot_serial_out");
    if (ser) ser.textContent = "t=" + fr.t.toFixed(2) + "s | " + fr.serial;

    if (currentSimObj && currentSvgRefs) {
      currentSimObj.renderFrame(currentSvgRefs, fr);
      return;
    }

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
    if (n) n.textContent = txt == null ? "" : String(txt);
  }

  function renderCriteria(results) {
    var list = el("iot_criteria_list");
    if (!list) return;
    clearNode(list);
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

  function renderAvrMetrics(m) {
    var box = el("iot_avr_metrics");
    if (!box) return;
    clearNode(box);
    if (!m) { box.classList.add("iot-hidden"); return; }
    box.classList.remove("iot-hidden");
    var items = ["Placa: " + (m.label || m.board) + (m.compiled ? " · OK" : " · ERROR")];
    if (m.flashBytes != null) items.push("Flash: " + m.flashBytes + "/" + m.flashMaxBytes + " B (" + m.flashPct + "%)");
    if (m.ramBytes != null) items.push("RAM: " + m.ramBytes + "/" + m.ramMaxBytes + " B (" + m.ramPct + "%)");
    items.forEach(function (txt) {
      var pill = document.createElement("span");
      pill.className = "iot-metric-pill";
      pill.textContent = txt;
      box.appendChild(pill);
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

  function stepFrame() {
    stopPlayback();
    if (!currentTrace.length) return;
    frameIdx = (frameIdx + 1) % currentTrace.length;
    renderFrame(currentTrace[frameIdx]);
  }

  function resetSim() {
    stopPlayback();
    frameIdx = 0;
    if (currentTrace.length) renderFrame(currentTrace[0]);
  }

  function runOfflineSimulation(autoPlay) {
    var injectFault = el("iot_chk_fault") ? el("iot_chk_fault").checked : true;
    var sim, criteria;

    if (currentSimObj) {
      sim = currentSimObj.simulate({
        steps: 120, injectFault: injectFault, seed: 2026, params: currentSliderParams
      });
      currentTrace = sim.trace;
      frameIdx = 0;
      renderFrame(currentTrace[0]);
      criteria = [{ label: "Simulación determinista offline (referencia)", passed: true }]
        .concat(currentSimObj.evaluateTrace(sim.trace, sim.metrics));
      renderCriteria(criteria);
      if (autoPlay) startPlayback();
      return;
    }

    if (!PHYS) return;
    sim = currentPracticeId === "tres_tanques"
      ? PHYS.simulateThreeTanks({ steps: 120, injectFault: injectFault, seed: 2026 })
      : PHYS.simulateMultiSensor({ steps: 120, disturbance: "mixed", seed: 1337 });
    currentTrace = sim.trace;
    frameIdx = 0;
    renderFrame(currentTrace[0]);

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
    var board = el("iot_board_select") ? el("iot_board_select").value : "uno";
    var payload = {
      practiceId: currentPracticeId,
      target: "fullstack",
      board: board,
      arduinoCode: buf.arduino || "",
      pythonCode: buf.python || "",
      injectFault: injectFault,
      seed: 2026
    };

    appendConsole("Compilando y verificando en servidor (" + board.toUpperCase() + ")…");
    if (window.location.protocol === "file:") {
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
            ((res.data && (res.data.error || res.data.message || (res.data.diagnostics && res.data.diagnostics.join(" ")))) || "fallback offline aplicado")
          );
          return;
        }
        var d = res.data;
        renderAvrMetrics(d.avrMetrics || null);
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
    clearNode(grid);
    var sourceList = CATALOG.length ? CATALOG : (DATA.cases || []);
    var q = searchQuery.trim().toLowerCase();

    sourceList.forEach(function (c) {
      if (activeFilter !== "ALL" && c.nivel !== activeFilter) return;
      var hay = (c.id + " " + c.nombre + " " + (c.resumen || "") + " " + (c.modulos || []).join(" ")).toLowerCase();
      if (q && hay.indexOf(q) === -1) return;

      var card = document.createElement("button");
      card.type = "button";
      card.className = "iot-case-mini" + ((currentCaseObj && currentCaseObj.id === c.id) ? " is-selected" : "");
      var tag = document.createElement("span");
      tag.className = c.nivel === "IOT_CONECTADO" ? "iot-badge-ok" : "iot-badge-warn";
      tag.textContent = c.id + " · " + c.nivel;
      var h4 = document.createElement("h4");
      h4.textContent = c.nombre;
      var p = document.createElement("p");
      p.textContent = (c.resumen || "").slice(0, 118) + (c.resumen && c.resumen.length > 118 ? "…" : "");
      var cta = document.createElement("span");
      cta.className = "iot-case-open-tag";
      cta.textContent = (window.I18N && window.I18N.t("iot_btn_open_sim")) || "Abrir simulador →";

      card.appendChild(tag);
      card.appendChild(h4);
      card.appendChild(p);
      card.appendChild(cta);
      card.addEventListener("click", function () {
        switchPractice(c.id, { scrollTop: true });
      });
      grid.appendChild(card);
    });
  }

  function restoreStarter() {
    buffers[currentPracticeId] = getStarter(currentPracticeId);
    loadBuffer();
    appendConsole("Plantilla de referencia restaurada para " + (currentCaseObj ? currentCaseObj.id : currentPracticeId) + ".");
  }

  function readInitialRoute() {
    try {
      var params = new URLSearchParams(window.location.search);
      var c = params.get("case");
      if (c && findCatalogCase(c)) return c;
      var p = params.get("practice");
      if (p) return p;
    } catch (_) {
      // noop
    }
    return "tres_tanques";
  }

  function init() {
    var bAr = el("iot_tab_arduino"), bPy = el("iot_tab_python");
    var bT = el("iot_prac_tanks"), bM = el("iot_prac_multi");
    var bRun = el("iot_btn_verify"), bPlay = el("iot_btn_play"), bPause = el("iot_btn_pause");
    var bStep = el("iot_btn_step"), bReset = el("iot_btn_reset"), bRest = el("iot_btn_restore");
    var sInp = el("iot_case_search"), fBar = el("iot_filter_bar"), chkF = el("iot_chk_fault");

    if (bAr) bAr.addEventListener("click", function () { switchTab("arduino"); });
    if (bPy) bPy.addEventListener("click", function () { switchTab("python"); });
    if (bT) bT.addEventListener("click", function () { switchPractice("tres_tanques"); });
    if (bM) bM.addEventListener("click", function () { switchPractice("multi_sensor"); });
    if (bRun) bRun.addEventListener("click", verifyWithServer);
    if (bPlay) bPlay.addEventListener("click", startPlayback);
    if (bPause) bPause.addEventListener("click", stopPlayback);
    if (bStep) bStep.addEventListener("click", stepFrame);
    if (bReset) bReset.addEventListener("click", resetSim);
    if (bRest) bRest.addEventListener("click", restoreStarter);
    if (chkF) chkF.addEventListener("change", function () { runOfflineSimulation(playing); });

    if (sInp) {
      sInp.addEventListener("input", function () {
        searchQuery = sInp.value || "";
        renderCases();
      });
    }
    if (fBar) {
      fBar.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest(".iot-chip") : null;
        if (!btn) return;
        activeFilter = btn.getAttribute("data-filter") || "ALL";
        var all = fBar.querySelectorAll(".iot-chip");
        for (var i = 0; i < all.length; i++) all[i].classList.toggle("is-active", all[i] === btn);
        renderCases();
      });
    }

    window.addEventListener("sim:langchange", function () {
      loadBuffer();
      renderCases();
    });
    var bTour = el("iot_btn_tour");
    if (bTour) {
      bTour.addEventListener("click", function () {
        if (window.DidakTour && typeof window.DidakTour.start === "function") {
          window.DidakTour.start("iot_lab");
        }
      });
    }
    switchPractice(readInitialRoute(), { skipUrl: true });
    if (window.DidakTour && typeof window.DidakTour.boot === "function") {
      window.DidakTour.boot("iot_lab");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
