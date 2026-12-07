/**
 * SimuCANConnect — Simulador de Conducción EV y Grabador de Datasets CAN (1 a 3 min)
 * Maneja física básica (W/S/A/D, flechas Arriba/Abajo), tablero completo de cabina
 * (luces, direccionales, intermitentes, limpiaparabrisas, EPB, HVAC, seguros, claxon),
 * grabación sincronizada de tramas CAN, exportación CSV y guardado híbrido BD/local.
 */
(function () {
  const DATASETS_KEY = "didaktikos.simucan.datasets";
  const GEAR_ORDER = ["P", "R", "N", "D"];

  class DriverSimulator {
    constructor() {
      this.keysDown = new Set();
      this.state = {
        gear: "D",          // P, R, N, D
        speedKmh: 0,        // -35 .. 160
        rpm: 0,             // 0 .. 11000
        powerKw: 0,         // -60 (regen) .. 150
        socPct: 86.4,       // 0 .. 100
        throttlePct: 0,     // 0 .. 100
        brakePct: 0,        // 0 .. 100
        steeringDeg: 0,     // -450 .. +450
        lights: "low",      // off, park, low, high
        turnSignal: "off",  // off, left, right
        hazard: false,
        wipers: "off",      // off, int, low, high
        epb: false,
        hvacOn: true,
        doorsLocked: true,
        hornActive: false,
        roadOffset: 0
      };

      // Grabador de Dataset (60s, 120s, 180s)
      this.recording = false;
      this.durationSec = 60;
      this.recordStartMs = 0;
      this.elapsedSec = 0;
      this.records = [];
      this.savedDatasets = this.loadSavedList();
      this.onUpdate = null;
    }

    setKey(code, isDown) {
      if (isDown) this.keysDown.add(code);
      else this.keysDown.delete(code);
    }

    shiftGear(direction) {
      const idx = GEAR_ORDER.indexOf(this.state.gear);
      const nextIdx = direction > 0
        ? Math.min(GEAR_ORDER.length - 1, idx + 1)
        : Math.max(0, idx - 1);
      const nextGear = GEAR_ORDER[nextIdx];

      // Protección básica: para pasar a P o invertir entre R y D, velocidad debe ser baja
      if (Math.abs(this.state.speedKmh) > 8 && (nextGear === "P" || (this.state.gear === "D" && nextGear === "R") || (this.state.gear === "R" && nextGear === "D"))) {
        return false;
      }
      this.state.gear = nextGear;
      if (nextGear === "P") {
        this.state.epb = true;
        this.state.speedKmh = 0;
      } else if (this.state.epb && (nextGear === "D" || nextGear === "R")) {
        this.state.epb = false;
      }
      return true;
    }

    cycleLights() {
      const modes = ["off", "park", "low", "high"];
      const i = (modes.indexOf(this.state.lights) + 1) % modes.length;
      this.state.lights = modes[i];
      return this.state.lights;
    }

    cycleWipers() {
      const modes = ["off", "int", "low", "high"];
      const i = (modes.indexOf(this.state.wipers) + 1) % modes.length;
      this.state.wipers = modes[i];
      return this.state.wipers;
    }

    toggleTurnSignal(side) {
      this.state.turnSignal = (this.state.turnSignal === side) ? "off" : side;
      return this.state.turnSignal;
    }

    toggleHazard() {
      this.state.hazard = !this.state.hazard;
      return this.state.hazard;
    }

    toggleEpb() {
      this.state.epb = !this.state.epb;
      if (this.state.epb && Math.abs(this.state.speedKmh) < 5) {
        this.state.speedKmh = 0;
      }
      return this.state.epb;
    }

    toggleHvac() {
      this.state.hvacOn = !this.state.hvacOn;
      return this.state.hvacOn;
    }

    toggleDoors() {
      this.state.doorsLocked = !this.state.doorsLocked;
      return this.state.doorsLocked;
    }

    setHorn(active) {
      this.state.hornActive = Boolean(active);
    }

    /**
     * Avanza la física del vehículo EV en deltaSec segundos.
     */
    stepPhysics(deltaSec, bus) {
      const s = this.state;
      const dt = Math.max(0.01, Math.min(0.25, deltaSec));

      const wDown = this.keysDown.has("KeyW");
      const sDown = this.keysDown.has("KeyS");
      const aDown = this.keysDown.has("KeyA");
      const dDown = this.keysDown.has("KeyD");

      s.throttlePct = wDown ? Math.min(100, s.throttlePct + 260 * dt) : Math.max(0, s.throttlePct - 320 * dt);
      s.brakePct = sDown ? Math.min(100, s.brakePct + 320 * dt) : Math.max(0, s.brakePct - 380 * dt);

      // Dirección (-450° a +450°) con auto-centrado suave
      if (aDown && !dDown) {
        s.steeringDeg = Math.max(-450, s.steeringDeg - 380 * dt);
      } else if (dDown && !aDown) {
        s.steeringDeg = Math.min(450, s.steeringDeg + 380 * dt);
      } else {
        const recenter = 260 * dt;
        if (Math.abs(s.steeringDeg) <= recenter) s.steeringDeg = 0;
        else s.steeringDeg -= Math.sign(s.steeringDeg) * recenter;
      }

      const ptReady = !bus || (bus.isNodeActive("VCU") && bus.isNodeActive("MCU") && bus.isNodeActive("BMS"));

      // Aceleración según marcha y disponibilidad Powertrain
      let accelKmhPerSec = 0;
      if (s.epb || s.gear === "P") {
        accelKmhPerSec = -Math.sign(s.speedKmh) * 35;
      } else if (s.brakePct > 5) {
        accelKmhPerSec = -Math.sign(s.speedKmh) * (0.45 * s.brakePct);
      } else if (ptReady && s.throttlePct > 2) {
        if (s.gear === "D") accelKmhPerSec = 0.28 * s.throttlePct;
        else if (s.gear === "R") accelKmhPerSec = -0.16 * s.throttlePct;
      }

      // Resistencia aerodinámica y rodadura
      const drag = s.speedKmh * 0.22;
      s.speedKmh += (accelKmhPerSec - drag) * dt;
      if (s.gear === "D" && s.speedKmh < 0) s.speedKmh = 0;
      if (s.gear === "R" && s.speedKmh > 0) s.speedKmh = 0;
      if (s.gear === "D" && s.speedKmh > 160) s.speedKmh = 160;
      if (s.gear === "R" && s.speedKmh < -35) s.speedKmh = -35;
      if (Math.abs(s.speedKmh) < 0.15 && s.throttlePct < 2) s.speedKmh = 0;

      const absSpeed = Math.abs(s.speedKmh);
      s.rpm = Math.round(absSpeed * 68);
      if (s.brakePct > 5 && absSpeed > 3) {
        s.powerKw = -Math.round(Math.min(55, (s.brakePct / 100) * 45 + absSpeed * 0.12));
      } else if (ptReady && s.throttlePct > 2 && (s.gear === "D" || s.gear === "R")) {
        s.powerKw = Math.round((s.throttlePct / 100) * 140);
      } else {
        s.powerKw = s.hvacOn ? 2 : 0;
      }

      // Consumo / regeneración SOC
      const socDelta = -(s.powerKw * 0.00018) * dt;
      s.socPct = Math.max(5, Math.min(100, s.socPct + socDelta));

      // Desplazamiento visual de carretera
      s.roadOffset = (s.roadOffset + s.speedKmh * dt * 1.4) % 100;

      // Actualizar cronómetro de grabación
      if (this.recording) {
        this.elapsedSec = (Date.now() - this.recordStartMs) / 1000;
        if (this.elapsedSec >= this.durationSec) {
          this.elapsedSec = this.durationSec;
          this.stopRecording(true);
        }
      }
    }

    startRecording(durationSec) {
      this.durationSec = Math.max(60, Math.min(180, Number(durationSec) || 60));
      this.records = [];
      this.elapsedSec = 0;
      this.recordStartMs = Date.now();
      this.recording = true;
      if (typeof this.onUpdate === "function") this.onUpdate("rec-start", this.getRecordStatus());
    }

    stopRecording(autoCompleted = false) {
      if (!this.recording) return;
      this.recording = false;
      this.elapsedSec = Math.min(this.durationSec, (Date.now() - this.recordStartMs) / 1000);
      if (typeof this.onUpdate === "function") {
        this.onUpdate(autoCompleted ? "rec-complete" : "rec-stop", this.getRecordStatus());
      }
    }

    captureFrames(frames) {
      if (!this.recording || !frames || !frames.length) return;
      const s = this.state;
      const nowWall = Date.now();
      const elapsed = Number(((nowWall - this.recordStartMs) / 1000).toFixed(3));

      for (const f of frames) {
        this.records.push({
          timestamp_ms: nowWall,
          elapsed_s: elapsed,
          domain: f.domain,
          can_id: f.canIdHex,
          dlc: f.dlc,
          source_node: f.sourceId,
          routed_by_cgw: f.routedByCgw ? 1 : 0,
          data_hex: f.dataHex,
          speed_kmh: Number(s.speedKmh.toFixed(1)),
          rpm: s.rpm,
          soc_pct: Number(s.socPct.toFixed(2)),
          gear: s.gear,
          steering_deg: Math.round(s.steeringDeg),
          throttle_pct: Math.round(s.throttlePct),
          brake_pct: Math.round(s.brakePct),
          lights: s.lights,
          turn_signal: s.turnSignal,
          wipers: s.wipers,
          hazard: s.hazard ? 1 : 0,
          epb: s.epb ? 1 : 0
        });
      }
    }

    getRecordStatus() {
      return {
        recording: this.recording,
        durationSec: this.durationSec,
        elapsedSec: this.elapsedSec,
        sampleCount: this.records.length
      };
    }

    toCsv(rows) {
      const list = rows || this.records;
      const headers = [
        "timestamp_ms", "elapsed_s", "domain", "can_id", "dlc", "source_node",
        "routed_by_cgw", "data_hex", "speed_kmh", "rpm", "soc_pct", "gear",
        "steering_deg", "throttle_pct", "brake_pct", "lights", "turn_signal",
        "wipers", "hazard", "epb"
      ];
      const escapeCsv = (val) => {
        const str = String(val ?? "");
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };
      const lines = [headers.join(",")];
      for (const r of list) {
        lines.push(headers.map(h => escapeCsv(r[h])).join(","));
      }
      return lines.join("\n");
    }

    downloadCsv(rows, filenamePrefix = "simucan_dataset") {
      const csv = this.toCsv(rows);
      const pad = (n) => String(n).padStart(2, "0");
      const d = new Date();
      const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
      const filename = `${filenamePrefix}_${stamp}.csv`;

      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return filename;
    }

    loadSavedList() {
      try {
        const raw = localStorage.getItem(DATASETS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    /**
     * Guarda el dataset en MariaDB (/api/v1/simucan/datasets vía DidakApi) si está disponible,
     * con respaldo automático offline en localStorage (didaktikos.simucan.datasets).
     */
    async saveDatasetToDatabase() {
      if (!this.records.length) {
        return { ok: false, mode: "empty", message: "No hay datos grabados aún." };
      }

      const entry = {
        id: "ds_" + Date.now(),
        createdAt: new Date().toISOString(),
        durationSec: Math.round(this.elapsedSec || this.durationSec),
        sampleCount: this.records.length,
        rows: this.records.slice(0, 3500)
      };

      // Intentar guardado remoto en base de datos si DidakApi está en HTTP/HTTPS con sesión
      if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
        try {
          const res = await window.DidakApi.post("simucan/datasets", entry);
          if (res && res.ok) {
            this.persistLocalDataset(entry);
            return { ok: true, mode: "database", message: `Guardado en BD (${entry.sampleCount} tramas).` };
          }
        } catch (_) {}
      }

      const savedLocal = this.persistLocalDataset(entry);
      return savedLocal
        ? { ok: true, mode: "offline", message: `Guardado local offline (${entry.sampleCount} tramas).` }
        : { ok: false, mode: "error", message: "No se pudo guardar el dataset." };
    }

    persistLocalDataset(entry) {
      const list = this.loadSavedList();
      list.unshift(entry);
      const trimmed = list.slice(0, 8);
      this.savedDatasets = trimmed;
      try {
        localStorage.setItem(DATASETS_KEY, JSON.stringify(trimmed));
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  window.SimuCANDriver = {
    DATASETS_KEY,
    GEAR_ORDER,
    DriverSimulator
  };
})();
