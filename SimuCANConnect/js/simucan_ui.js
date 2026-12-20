/**
 * SimuCANConnect — Controlador de Interfaz y Telemetría en Tiempo Real
 * Conecta VirtualCANBus con la topología multi-dominio, Node Manager,
 * Live CAN Traffic Console, Inspector de Tramas y pila AUTOSAR.
 */
(function () {
  const { DOMAIN_META } = window.SimuCANNodes;
  const { VirtualCANBus } = window.SimuCANBus;
  const { DriverSimulator } = window.SimuCANDriver;

  const DOMAIN_ORDER_LEFT = ["PT-CAN", "CH-CAN", "DIAG-CAN"];
  const DOMAIN_ORDER_RIGHT = ["ADAS-CAN", "BD-CAN"];

  document.addEventListener("DOMContentLoaded", () => {
    const bus = new VirtualCANBus();
    const driver = new DriverSimulator();
    bus.attachDriver(driver);
    let logPaused = false;
    let domainFilter = "ALL";
    let selectedFrame = null;

    const el = {
      kpiActive: document.getElementById("sc_kpi_active"),
      kpiActivePct: document.getElementById("sc_kpi_active_pct"),
      kpiActiveBar: document.getElementById("sc_kpi_active_bar"),
      kpiMsgRate: document.getElementById("sc_kpi_msg_rate"),
      kpiMsgBars: document.getElementById("sc_kpi_msg_bars"),
      kpiLoad: document.getElementById("sc_kpi_load"),
      kpiLoadBar: document.getElementById("sc_kpi_load_bar"),
      kpiHealth: document.getElementById("sc_kpi_health"),
      kpiScore: document.getElementById("sc_kpi_score"),
      hudXp: document.getElementById("sc_hud_xp"),
      hudPts: document.getElementById("sc_hud_pts"),
      leftDomains: document.getElementById("sc_domains_left"),
      rightDomains: document.getElementById("sc_domains_right"),
      cgwBox: document.getElementById("sc_cgw_box"),
      cgwStatusTag: document.getElementById("sc_cgw_status_tag"),
      managerList: document.getElementById("sc_node_manager_list"),
      btnPlay: document.getElementById("sc_btn_play"),
      btnReset: document.getElementById("sc_btn_reset"),
      btnSave: document.getElementById("sc_btn_save"),
      btnLoad: document.getElementById("sc_btn_load"),
      btnConfig: document.getElementById("sc_btn_config"),
      configDrawer: document.getElementById("sc_config_drawer"),
      chkCgwRouting: document.getElementById("sc_chk_cgw_routing"),
      selSpeed: document.getElementById("sc_sel_speed"),
      btnUdsPing: document.getElementById("sc_btn_uds_ping"),
      btnToggleCgw: document.getElementById("sc_btn_toggle_cgw"),
      trafficConsole: document.getElementById("sc_traffic_console"),
      selFilterDomain: document.getElementById("sc_filter_domain"),
      btnPauseLog: document.getElementById("sc_btn_pause_log"),
      btnClearLog: document.getElementById("sc_btn_clear_log"),
      frameAnatomy: document.getElementById("sc_frame_anatomy"),
      autosarStack: document.getElementById("sc_autosar_stack"),
      learningBar: document.getElementById("sc_learning_bar"),
      learningPct: document.getElementById("sc_learning_pct"),
      footerStatus: document.getElementById("sc_footer_status"),
      // Cabina y Dataset
      drvSpeed: document.getElementById("sc_drv_speed"),
      drvPower: document.getElementById("sc_drv_power"),
      drvSoc: document.getElementById("sc_drv_soc"),
      drvRpm: document.getElementById("sc_drv_rpm"),
      drvGears: document.getElementById("sc_drv_gears"),
      steeringWheel: document.getElementById("sc_steering_wheel"),
      barThrottle: document.getElementById("sc_bar_throttle"),
      barBrake: document.getElementById("sc_bar_brake"),
      roadCenter: document.getElementById("sc_road_center"),
      headlightBeam: document.getElementById("sc_headlight_beam"),
      wipersEl: document.getElementById("sc_wipers"),
      indLeft: document.getElementById("sc_ind_left"),
      indRight: document.getElementById("sc_ind_right"),
      indLights: document.getElementById("sc_ind_lights"),
      indEpb: document.getElementById("sc_ind_epb"),
      indWarn: document.getElementById("sc_ind_warn"),
      cabLights: document.getElementById("sc_cab_lights"),
      cabTurnL: document.getElementById("sc_cab_turn_l"),
      cabTurnR: document.getElementById("sc_cab_turn_r"),
      cabHazard: document.getElementById("sc_cab_hazard"),
      cabWipers: document.getElementById("sc_cab_wipers"),
      cabEpb: document.getElementById("sc_cab_epb"),
      cabHvac: document.getElementById("sc_cab_hvac"),
      cabDoors: document.getElementById("sc_cab_doors"),
      cabHorn: document.getElementById("sc_cab_horn"),
      cabGearUp: document.getElementById("sc_cab_gear_up"),
      cabGearDown: document.getElementById("sc_cab_gear_down"),
      recDuration: document.getElementById("sc_rec_duration"),
      recTimer: document.getElementById("sc_rec_timer"),
      recProgress: document.getElementById("sc_rec_progress"),
      recStatus: document.getElementById("sc_rec_status"),
      btnRec: document.getElementById("sc_btn_rec"),
      btnSaveDb: document.getElementById("sc_btn_save_db"),
      btnExportCsv: document.getElementById("sc_btn_export_csv")
    };

    function formatTime(ms) {
      const totalSec = Math.floor(ms / 1000);
      const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
      const secs = String(totalSec % 60).padStart(2, "0");
      const rem = String(Math.floor(ms % 1000)).padStart(3, "0");
      return `${mins}:${secs}.${rem}`;
    }

    function renderDomainGroup(container, domainCodes, nodes) {
      if (!container) return;
      container.innerHTML = "";
      for (const code of domainCodes) {
        const meta = DOMAIN_META[code];
        const domainNodes = nodes.filter(n => n.domain === code);
        const box = document.createElement("div");
        box.className = "sc-domain-box";
        box.id = `sc_domain_${code}`;
        box.style.setProperty("--domain-color", meta.hex);

        const chipsHtml = domainNodes.map(n => `
          <button type="button"
                  class="sc-ecu-chip ${n.isActive ? "" : "is-off"}"
                  data-node-id="${n.id}"
                  title="${n.name} (${n.canIdHex}) — Clic para activar/desactivar">
            <span class="sc-ecu-led" aria-hidden="true"></span>
            <span class="sc-ecu-icon" aria-hidden="true">${n.icon}</span>
            <span class="sc-ecu-name">${n.shortName}</span>
          </button>
        `).join("");

        box.innerHTML = `
          <div class="sc-domain-header">
            <span class="sc-domain-title">${meta.label}</span>
            <span class="sc-domain-badge">★ ${meta.badge}</span>
          </div>
          <div class="sc-domain-baud">${meta.baudText}</div>
          <div class="sc-ecu-row">${chipsHtml}</div>
          <div class="sc-bus-label">${meta.busName}</div>
        `;

        box.querySelectorAll(".sc-ecu-chip").forEach(btn => {
          btn.addEventListener("click", () => {
            bus.toggleNode(btn.getAttribute("data-node-id"));
          });
        });

        container.appendChild(box);
      }
    }

    function renderManagerList(nodes) {
      if (!el.managerList) return;
      el.managerList.innerHTML = "";
      for (const n of nodes) {
        const row = document.createElement("div");
        row.className = "sc-node-row";
        row.innerHTML = `
          <div class="sc-node-info" title="${n.name} · ${n.domain} (${n.canIdHex})">
            <span>${n.isActive ? "✅" : "🔴"}</span>
            <span>${n.shortName}</span>
          </div>
          <button type="button"
                  class="ddk-toggle sc-toggle-mini"
                  role="switch"
                  aria-checked="${n.isActive ? "true" : "false"}"
                  aria-label="Alternar ${n.shortName}"
                  data-node-id="${n.id}">
            <span class="ddk-toggle-thumb"></span>
          </button>
          <span class="sc-node-xp">+${n.xpReward} XP</span>
        `;
        const toggleBtn = row.querySelector(".ddk-toggle");
        toggleBtn.addEventListener("click", () => {
          bus.toggleNode(n.id);
        });
        el.managerList.appendChild(row);
      }
    }

    function updateKpis(snap) {
      if (el.kpiActive) el.kpiActive.textContent = `${snap.activeNodes} / ${snap.totalNodes}`;
      if (el.kpiActivePct) el.kpiActivePct.textContent = `${snap.activePct}%`;
      if (el.kpiActiveBar) el.kpiActiveBar.style.width = `${snap.activePct}%`;
      if (el.kpiMsgRate) el.kpiMsgRate.textContent = `${snap.msgPerSec} msg/s`;
      if (el.kpiLoad) el.kpiLoad.textContent = `${snap.busLoadPct.toFixed(1)} %`;
      if (el.kpiLoadBar) el.kpiLoadBar.style.width = `${Math.min(100, snap.busLoadPct)}%`;
      if (el.kpiScore) el.kpiScore.textContent = `${snap.score.toLocaleString()} pts`;
      if (el.hudXp) el.hudXp.textContent = snap.xp.toLocaleString();
      if (el.hudPts) el.hudPts.textContent = snap.score.toLocaleString();

      if (el.kpiHealth) {
        el.kpiHealth.textContent = snap.healthKey === "optimal"
          ? "✔ ÓPTIMA"
          : (snap.healthKey === "high" ? "⚠ ALTA CARGA" : "✖ DEGRADADA");
        el.kpiHealth.classList.toggle("is-degraded", snap.healthKey === "degraded");
        el.kpiHealth.classList.toggle("is-high", snap.healthKey === "high");
      }

      if (el.kpiMsgBars) {
        const bars = el.kpiMsgBars.querySelectorAll(".sc-mini-bar");
        bars.forEach((b, idx) => {
          const factor = snap.running ? (0.3 + ((snap.msgPerSec + idx * 3) % 10) * 0.07) : 0.15;
          b.style.height = `${Math.round(factor * 100)}%`;
        });
      }

      const cgwNode = snap.nodes.find(n => n.id === "CGW");
      const cgwOn = Boolean(cgwNode && cgwNode.isActive && snap.cgwRoutingEnabled);
      if (el.cgwBox) el.cgwBox.classList.toggle("is-off", !cgwOn);
      if (el.cgwStatusTag) {
        el.cgwStatusTag.textContent = cgwOn ? "Ruteo CGW: ACTIVO" : "Ruteo CGW: AISLADO";
      }

      if (el.btnPlay) {
        el.btnPlay.innerHTML = snap.running
          ? '<span>⏸ PAUSAR SIMULACIÓN</span><span>■</span>'
          : '<span>▶ INICIAR SIMULACIÓN</span><span>➔</span>';
      }

      const progressPct = Math.min(100, Math.max(15, Math.round((snap.xp / 15000) * 100)));
      if (el.learningBar) el.learningBar.style.width = `${progressPct}%`;
      if (el.learningPct) el.learningPct.textContent = `${progressPct}%`;

      if (el.footerStatus) {
        el.footerStatus.textContent = snap.running
          ? `Simulación activa (${snap.speedMultiplier}x) · CGW ${cgwOn ? "ON" : "OFF"}`
          : "Sistema Listo · En espera";
      }
    }

    function updateAutosarLayers(activeLayers) {
      if (!el.autosarStack) return;
      const set = new Set(activeLayers || []);
      el.autosarStack.querySelectorAll(".sc-autosar-layer").forEach(layerEl => {
        const key = layerEl.getAttribute("data-layer");
        layerEl.classList.toggle("is-active", set.has(key));
      });
    }

    function renderFrameAnatomy(frame) {
      if (!el.frameAnatomy || !frame) return;
      el.frameAnatomy.innerHTML = `
        <div class="sc-frame-cell"><strong>SOF</strong>0</div>
        <div class="sc-frame-cell"><strong>ID (${frame.isExtended ? "29b" : "11b"})</strong>${frame.canIdHex}</div>
        <div class="sc-frame-cell"><strong>DLC</strong>0x${frame.dlc.toString(16).toUpperCase().padStart(2, "0")}</div>
        <div class="sc-frame-cell"><strong>DATA</strong>${frame.dataHex}</div>
        <div class="sc-frame-cell"><strong>CRC</strong>OK</div>
        <div class="sc-frame-cell"><strong>ACK</strong>0</div>
        <div class="sc-frame-cell"><strong>EOF</strong>7b</div>
      `;
    }

    function appendTrafficFrames(frames) {
      if (!el.trafficConsole || logPaused || !frames || !frames.length) return;
      const frag = document.createDocumentFragment();
      for (const f of frames) {
        if (domainFilter !== "ALL") {
          if (domainFilter === "CGW" && !f.routedByCgw) continue;
          if (domainFilter !== "CGW" && f.domain !== domainFilter) continue;
        }
        const row = document.createElement("div");
        row.className = "sc-log-row";
        const meta = DOMAIN_META[f.domain];
        const domColor = meta ? meta.hex : "#7CDBD5";
        row.innerHTML = `
          <span>[${formatTime(f.timestamp)}]</span>
          <span style="color:${domColor};font-weight:700;">[${f.domain}]</span>
          <span style="color:#FDE047;">[${f.canIdHex}]</span>
          <span>[${f.sourceName}]</span>
          <span>${f.dataHex}</span>
        `;
        row.addEventListener("click", () => {
          selectedFrame = f;
          el.trafficConsole.querySelectorAll(".sc-log-row").forEach(r => r.classList.remove("is-selected"));
          row.classList.add("is-selected");
          renderFrameAnatomy(f);
        });
        frag.appendChild(row);
      }
      el.trafficConsole.appendChild(frag);
      while (el.trafficConsole.childElementCount > 120) {
        el.trafficConsole.removeChild(el.trafficConsole.firstChild);
      }
      el.trafficConsole.scrollTop = el.trafficConsole.scrollHeight;
      if (!selectedFrame && frames[0]) {
        selectedFrame = frames[0];
        renderFrameAnatomy(selectedFrame);
      }
    }

    function pulseDomains(frames) {
      if (!frames || !frames.length) return;
      const domains = new Set(frames.map(f => f.domain));
      domains.forEach(d => {
        const box = document.getElementById(`sc_domain_${d}`);
        if (!box) return;
        box.classList.add("is-pulsing");
        setTimeout(() => box.classList.remove("is-pulsing"), 180);
      });
    }

    function formatDuration(sec) {
      const s = Math.max(0, Math.floor(sec));
      const m = String(Math.floor(s / 60)).padStart(2, "0");
      const r = String(s % 60).padStart(2, "0");
      return `${m}:${r}`;
    }

    function updateCockpit() {
      const s = driver.state;
      const clusterOk = bus.isNodeActive("CLUSTER");
      const escAndCgwOk = bus.isNodeActive("ESC") && bus.isNodeActive("CGW");
      const bmsOk = bus.isNodeActive("BMS");
      const lightOk = bus.isNodeActive("LIGHT");
      const bcmOk = bus.isNodeActive("BCM");

      if (el.drvSpeed) {
        el.drvSpeed.textContent = (clusterOk && escAndCgwOk) ? Math.round(Math.abs(s.speedKmh)) : "--";
      }
      if (el.drvPower) el.drvPower.textContent = s.powerKw;
      if (el.drvSoc) el.drvSoc.textContent = bmsOk ? Math.round(s.socPct) : "--";
      if (el.drvRpm) el.drvRpm.textContent = bus.isNodeActive("MCU") ? s.rpm : "--";

      if (el.drvGears) {
        el.drvGears.querySelectorAll("span").forEach(sp => {
          sp.classList.toggle("is-active", sp.getAttribute("data-gear") === s.gear);
        });
      }

      if (el.steeringWheel) {
        el.steeringWheel.style.transform = `rotate(${Math.round(s.steeringDeg * 0.4)}deg)`;
      }
      if (el.barThrottle) el.barThrottle.style.height = `${Math.round(s.throttlePct)}%`;
      if (el.barBrake) el.barBrake.style.height = `${Math.round(s.brakePct)}%`;

      if (el.roadCenter) {
        el.roadCenter.setAttribute("stroke-dashoffset", String(-s.roadOffset));
        const steerShift = Math.round((s.steeringDeg / 450) * 28);
        el.roadCenter.setAttribute("x1", String(140 - steerShift));
      }
      if (el.headlightBeam) {
        el.headlightBeam.setAttribute("data-mode", lightOk ? s.lights : "off");
      }
      if (el.wipersEl) {
        el.wipersEl.setAttribute("data-speed", bcmOk ? s.wipers : "off");
      }

      const blinkOn = Math.floor(Date.now() / 380) % 2 === 0;
      el.indLeft?.classList.toggle("is-on", lightOk && (s.turnSignal === "left" || s.hazard) && blinkOn);
      el.indRight?.classList.toggle("is-on", lightOk && (s.turnSignal === "right" || s.hazard) && blinkOn);
      el.indLights?.classList.toggle("is-on", lightOk && s.lights !== "off");
      el.indEpb?.classList.toggle("is-on", s.epb);
      el.indWarn?.classList.toggle("is-on", !escAndCgwOk || !bmsOk || !bus.isNodeActive("VCU"));

      const lightNames = { off: "OFF", park: "Cuartos", low: "Bajas", high: "Altas" };
      const wiperNames = { off: "OFF", int: "INT", low: "Lento", high: "Rápido" };
      if (el.cabLights) {
        el.cabLights.textContent = `💡 Luces: ${lightNames[s.lights]}`;
        el.cabLights.classList.toggle("is-on", s.lights !== "off");
      }
      if (el.cabTurnL) el.cabTurnL.classList.toggle("is-on", s.turnSignal === "left");
      if (el.cabTurnR) el.cabTurnR.classList.toggle("is-on", s.turnSignal === "right");
      if (el.cabHazard) el.cabHazard.classList.toggle("is-alert", s.hazard);
      if (el.cabWipers) {
        el.cabWipers.textContent = `🌧️ Limpia: ${wiperNames[s.wipers]}`;
        el.cabWipers.classList.toggle("is-on", s.wipers !== "off");
      }
      if (el.cabEpb) {
        el.cabEpb.textContent = `🅿️ EPB: ${s.epb ? "ON" : "OFF"}`;
        el.cabEpb.classList.toggle("is-alert", s.epb);
      }
      if (el.cabHvac) {
        el.cabHvac.textContent = `❄️ HVAC: ${s.hvacOn ? "ON" : "OFF"}`;
        el.cabHvac.classList.toggle("is-on", s.hvacOn);
      }
      if (el.cabDoors) {
        el.cabDoors.textContent = `🔒 Seguros: ${s.doorsLocked ? "ON" : "OFF"}`;
        el.cabDoors.classList.toggle("is-on", s.doorsLocked);
      }
    }

    function updateRecorderUI() {
      const st = driver.getRecordStatus();
      const targetSec = st.recording ? st.durationSec : Number(el.recDuration?.value || 60);
      if (el.recTimer) {
        el.recTimer.textContent = `${formatDuration(st.elapsedSec)} / ${formatDuration(targetSec)}`;
      }
      if (el.recProgress) {
        const pct = Math.min(100, Math.round((st.elapsedSec / targetSec) * 100));
        el.recProgress.style.width = `${pct}%`;
      }
      if (el.btnRec) {
        el.btnRec.textContent = st.recording ? "⏹ Detener" : "🔴 Grabar";
      }
      if (el.recStatus && (st.recording || st.sampleCount > 0)) {
        el.recStatus.textContent = `${st.sampleCount} tramas capturadas${st.recording ? " (grabando...)" : " (listo)"}`;
      }
    }

    function renderAll(snap) {
      renderDomainGroup(el.leftDomains, DOMAIN_ORDER_LEFT, snap.nodes);
      renderDomainGroup(el.rightDomains, DOMAIN_ORDER_RIGHT, snap.nodes);
      renderManagerList(snap.nodes);
      updateKpis(snap);
      updateAutosarLayers(snap.activeAutosarLayers);
      updateCockpit();
      updateRecorderUI();
    }

    bus.subscribe((event, payload) => {
      if (event === "tick") {
        updateKpis(payload.snapshot);
        updateAutosarLayers(payload.snapshot.activeAutosarLayers);
        appendTrafficFrames(payload.emitted);
        pulseDomains(payload.emitted);
        updateCockpit();
        updateRecorderUI();
      } else if (event === "frame") {
        updateKpis(payload.snapshot);
        appendTrafficFrames(payload.frames);
        pulseDomains(payload.frames);
      } else if (event === "log-cleared") {
        if (el.trafficConsole) el.trafficConsole.innerHTML = "";
      } else {
        renderAll(payload);
      }
    });

    driver.onUpdate = (ev, st) => {
      updateRecorderUI();
      if (ev === "rec-complete" && el.recStatus) {
        el.recStatus.textContent = `Completado: ${st.sampleCount} tramas (${Math.round(st.durationSec)} s). Listo para BD o CSV.`;
      }
    };

    // Controles de conducción por teclado (W/S/A/D + Flechas Arriba/Abajo)
    const DRIVE_KEYS = new Set(["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown"]);
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (!DRIVE_KEYS.has(e.code)) return;

      e.preventDefault();
      if (e.code === "ArrowUp") {
        driver.shiftGear(1);
        updateCockpit();
      } else if (e.code === "ArrowDown") {
        driver.shiftGear(-1);
        updateCockpit();
      } else {
        driver.setKey(e.code, true);
        if (!bus.running) bus.start();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (DRIVE_KEYS.has(e.code)) driver.setKey(e.code, false);
    });

    // Botones del tablero de cabina
    el.cabGearUp?.addEventListener("click", () => { driver.shiftGear(1); updateCockpit(); });
    el.cabGearDown?.addEventListener("click", () => { driver.shiftGear(-1); updateCockpit(); });
    el.cabLights?.addEventListener("click", () => { driver.cycleLights(); updateCockpit(); });
    el.cabTurnL?.addEventListener("click", () => { driver.toggleTurnSignal("left"); updateCockpit(); });
    el.cabTurnR?.addEventListener("click", () => { driver.toggleTurnSignal("right"); updateCockpit(); });
    el.cabHazard?.addEventListener("click", () => { driver.toggleHazard(); updateCockpit(); });
    el.cabWipers?.addEventListener("click", () => { driver.cycleWipers(); updateCockpit(); });
    el.cabEpb?.addEventListener("click", () => { driver.toggleEpb(); updateCockpit(); });
    el.cabHvac?.addEventListener("click", () => { driver.toggleHvac(); updateCockpit(); });
    el.cabDoors?.addEventListener("click", () => { driver.toggleDoors(); updateCockpit(); });
    el.cabHorn?.addEventListener("mousedown", () => { driver.setHorn(true); });
    el.cabHorn?.addEventListener("mouseup", () => { driver.setHorn(false); });
    el.cabHorn?.addEventListener("mouseleave", () => { driver.setHorn(false); });

    // Grabador de Dataset (1 a 3 min) + BD / CSV
    el.btnRec?.addEventListener("click", () => {
      if (driver.recording) {
        driver.stopRecording(false);
      } else {
        const dur = Number(el.recDuration?.value || 60);
        if (!bus.running) bus.start();
        driver.startRecording(dur);
      }
      updateRecorderUI();
    });
    el.recDuration?.addEventListener("change", updateRecorderUI);

    el.btnSaveDb?.addEventListener("click", async () => {
      const res = await driver.saveDatasetToDatabase();
      if (el.recStatus) el.recStatus.textContent = res.message;
    });

    el.btnExportCsv?.addEventListener("click", () => {
      if (!driver.records.length) {
        if (el.recStatus) el.recStatus.textContent = "Graba al menos 1 segundo antes de exportar CSV.";
        return;
      }
      const file = driver.downloadCsv();
      if (el.recStatus) el.recStatus.textContent = `Descargado: ${file}`;
    });

    // Controles principales
    el.btnPlay?.addEventListener("click", () => bus.toggleRun());
    el.btnReset?.addEventListener("click", () => {
      selectedFrame = null;
      bus.reset();
      if (el.trafficConsole) el.trafficConsole.innerHTML = "";
    });
    el.btnSave?.addEventListener("click", () => {
      const ok = bus.saveToStorage();
      if (el.footerStatus) el.footerStatus.textContent = ok ? "Configuración guardada en localStorage" : "Error al guardar";
    });
    el.btnLoad?.addEventListener("click", () => {
      const ok = bus.loadFromStorage();
      if (el.footerStatus) el.footerStatus.textContent = ok ? "Configuración restaurada" : "Sin guardado previo";
    });
    el.btnConfig?.addEventListener("click", () => {
      if (el.configDrawer) el.configDrawer.hidden = !el.configDrawer.hidden;
    });
    el.chkCgwRouting?.addEventListener("change", (e) => {
      bus.setCgwRoutingEnabled(e.target.checked);
    });
    el.selSpeed?.addEventListener("change", (e) => {
      bus.setSpeedMultiplier(parseFloat(e.target.value));
    });
    el.btnUdsPing?.addEventListener("click", () => bus.triggerUdsPing());
    el.btnToggleCgw?.addEventListener("click", () => bus.toggleNode("CGW"));

    el.selFilterDomain?.addEventListener("change", (e) => {
      domainFilter = e.target.value;
    });
    el.btnPauseLog?.addEventListener("click", () => {
      logPaused = !logPaused;
      if (el.btnPauseLog) el.btnPauseLog.textContent = logPaused ? "▶ Reanudar log" : "⏸ Pausar log";
    });
    el.btnClearLog?.addEventListener("click", () => bus.clearLog());

    // Render inicial
    renderAll(bus.getSnapshot());

    window.DidakTour?.maybeAutoStart("simucanconnect", { delayMs: 700 });
  });
})();
