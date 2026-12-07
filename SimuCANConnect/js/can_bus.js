/**
 * SimuCANConnect — Motor de Bus Virtual CAN y Central Gateway (CGW)
 * Implementa aislamiento por dominio, reglas de ruteo AUTOSAR PDU, respuestas UDS
 * y cálculo en tiempo real de Bus Load (%) y Salud de Red.
 */
(function () {
  const STORAGE_KEY = "didaktikos.simucan";

  // Reglas de ruteo del Central Gateway:
  // Los mensajes de un dominio origen NO cruzan a otro dominio a menos que CGW esté activo
  // y la regla correspondiente esté habilitada.
  const DEFAULT_ROUTING_RULES = [
    { sourceId: "BMS", from: "PT-CAN", to: "BD-CAN", targetId: 0x321, desc: "SOC/Voltaje BMS → Cluster" },
    { sourceId: "ESC", from: "CH-CAN", to: "BD-CAN", targetId: 0x322, desc: "Velocidad rueda → Cluster" },
    { sourceId: "HVAC", from: "BD-CAN", to: "PT-CAN", targetId: 0x185, desc: "Demanda térmica HVAC → VCU" },
    { sourceId: "ADAS_ECU", from: "ADAS-CAN", to: "CH-CAN", targetId: 0x205, desc: "Frenado AEB → ESC" },
    { sourceId: "UDS_TESTER", from: "DIAG-CAN", to: "PT-CAN", targetId: 0x7DF, desc: "Petición UDS OBD-II → Powertrain" }
  ];

  class VirtualCANBus {
    constructor() {
      this.nodes = window.SimuCANNodes.createDefaultNodes();
      this.nodeMap = new Map(this.nodes.map(n => [n.id, n]));
      this.routingRules = DEFAULT_ROUTING_RULES.map(r => ({ ...r }));
      this.cgwRoutingEnabled = true;
      this.running = false;
      this.speedMultiplier = 1;
      this.tickCount = 0;
      this.seq = 0;
      this.phase = 0;
      this.simTimeMs = 0;

      this.xp = 12460;
      this.score = 9750;
      this.framesLog = [];
      this.maxLogSize = 180;
      this.recentFrameTimestamps = [];
      this.recentDomainBits = new Map();
      this.activeAutosarLayers = new Set();
      this.listeners = new Set();
      this.intervalId = null;
      this.driver = null;
    }

    attachDriver(driverSim) {
      this.driver = driverSim;
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit(event, payload) {
      this.listeners.forEach(fn => {
        try {
          fn(event, payload);
        } catch (_) {}
      });
    }

    isNodeActive(nodeId) {
      const n = this.nodeMap.get(nodeId);
      return Boolean(n && n.isActive);
    }

    setNodeActive(nodeId, active) {
      const node = this.nodeMap.get(nodeId);
      if (!node) return;
      const next = Boolean(active);
      if (node.isActive === next) return;

      node.isActive = next;
      if (next) {
        this.xp += Math.round(node.xpReward * 0.1);
        this.score += 50;
      }
      this.emit("nodes", this.getSnapshot());
    }

    toggleNode(nodeId) {
      const node = this.nodeMap.get(nodeId);
      if (!node) return;
      this.setNodeActive(nodeId, !node.isActive);
    }

    setCgwRoutingEnabled(enabled) {
      this.cgwRoutingEnabled = Boolean(enabled);
      this.emit("config", this.getSnapshot());
    }

    setSpeedMultiplier(mult) {
      this.speedMultiplier = Math.max(0.5, Math.min(4, Number(mult) || 1));
      this.emit("config", this.getSnapshot());
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.intervalId = setInterval(() => this.step(120), 120);
      this.emit("state", this.getSnapshot());
    }

    pause() {
      if (!this.running) return;
      this.running = false;
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
      this.emit("state", this.getSnapshot());
    }

    toggleRun() {
      if (this.running) this.pause();
      else this.start();
    }

    reset() {
      this.pause();
      this.nodes = window.SimuCANNodes.createDefaultNodes();
      this.nodeMap = new Map(this.nodes.map(n => [n.id, n]));
      this.cgwRoutingEnabled = true;
      this.speedMultiplier = 1;
      this.tickCount = 0;
      this.seq = 0;
      this.phase = 0;
      this.simTimeMs = 0;
      this.framesLog = [];
      this.recentFrameTimestamps = [];
      this.recentDomainBits.clear();
      this.activeAutosarLayers.clear();
      this.emit("reset", this.getSnapshot());
    }

    clearLog() {
      this.framesLog = [];
      this.emit("log-cleared", this.getSnapshot());
    }

    /**
     * Dispara manualmente una petición UDS de diagnóstico (0x7DF) hacia el bus.
     */
    triggerUdsPing() {
      const tester = this.nodeMap.get("UDS_TESTER");
      if (tester && !tester.isActive) {
        tester.isActive = true;
      }
      const now = this.simTimeMs || Date.now();
      const reqFrame = {
        timestamp: now,
        domain: "DIAG-CAN",
        canId: 0x7DF,
        canIdHex: "0x7DF",
        isExtended: false,
        dlc: 8,
        sourceId: "UDS_TESTER",
        sourceName: "UDS Tester",
        bytes: [0x03, 0x22, 0xF1, 0x90, 0xAA, 0xAA, 0xAA, 0xAA],
        dataHex: "03 22 F1 90 AA AA AA AA",
        routedByCgw: false
      };
      this.recordFrame(reqFrame);
      this.routeThroughGateway(reqFrame);
      this.xp += 40;
      this.score += 120;
      this.emit("frame", { frames: [reqFrame], snapshot: this.getSnapshot() });
    }

    step(deltaMs) {
      const dt = deltaMs * this.speedMultiplier;
      this.simTimeMs += dt;
      this.tickCount += 1;
      this.seq += 1;
      this.phase += 0.18 * this.speedMultiplier;

      if (this.driver) {
        this.driver.stepPhysics(dt / 1000, this);
      }

      const simState = {
        phase: this.phase,
        seq: this.seq,
        tickCount: this.tickCount,
        driver: this.driver ? this.driver.state : null,
        isNodeActive: (id) => this.isNodeActive(id)
      };

      const emitted = [];
      this.activeAutosarLayers.clear();

      for (const node of this.nodes) {
        const frame = node.tick(this.simTimeMs, simState);
        if (!frame) continue;

        this.recordFrame(frame);
        emitted.push(frame);
        this.activeAutosarLayers.add("COM");
        this.activeAutosarLayers.add("CanIf");
        this.activeAutosarLayers.add("CanDrv");
        this.activeAutosarLayers.add("CAN_HW");

        const routed = this.routeThroughGateway(frame);
        routed.forEach(rf => emitted.push(rf));
      }

      if (this.driver) {
        this.driver.captureFrames(emitted);
      }

      this.pruneWindow();
      this.emit("tick", { emitted, snapshot: this.getSnapshot() });
    }

    /**
     * Central Gateway (CGW): aísla los dominios y solo traduce/rutea si CGW está activo.
     */
    routeThroughGateway(frame) {
      const cgwActive = this.isNodeActive("CGW") && this.cgwRoutingEnabled;
      if (!cgwActive) return [];

      const routedFrames = [];
      for (const rule of this.routingRules) {
        if (rule.sourceId === frame.sourceId && rule.from === frame.domain) {
          this.activeAutosarLayers.add("PduR");
          const forwarded = {
            ...frame,
            domain: rule.to,
            canId: rule.targetId,
            canIdHex: window.SimuCANNodes.formatCanId(rule.targetId, false),
            sourceId: "CGW",
            sourceName: `CGW (${frame.sourceName}→${rule.to})`,
            routedByCgw: true,
            routeDesc: rule.desc
          };
          this.recordFrame(forwarded);
          routedFrames.push(forwarded);

          // Respuesta UDS simulada si el tester consulta Powertrain y BMS está activo
          if (frame.sourceId === "UDS_TESTER" && this.isNodeActive("BMS")) {
            const udsResp = {
              timestamp: frame.timestamp + 8,
              domain: "DIAG-CAN",
              canId: 0x7E8,
              canIdHex: "0x7E8",
              isExtended: false,
              dlc: 8,
              sourceId: "BMS",
              sourceName: "BMS→CGW (UDS Resp)",
              bytes: [0x06, 0x62, 0xF1, 0x90, 0x44, 0x44, 0x4B, 0x31],
              dataHex: "06 62 F1 90 44 44 4B 31",
              routedByCgw: true
            };
            this.recordFrame(udsResp);
            routedFrames.push(udsResp);
          }
        }
      }
      return routedFrames;
    }

    recordFrame(frame) {
      const wallNow = Date.now();
      this.framesLog.push(frame);
      if (this.framesLog.length > this.maxLogSize) {
        this.framesLog.shift();
      }
      this.recentFrameTimestamps.push(wallNow);

      const bitEstimate = 47 + frame.dlc * 8;
      const list = this.recentDomainBits.get(frame.domain) || [];
      list.push({ ts: wallNow, bits: bitEstimate });
      this.recentDomainBits.set(frame.domain, list);
    }

    pruneWindow() {
      const cutoff = Date.now() - 1000;
      while (this.recentFrameTimestamps.length && this.recentFrameTimestamps[0] < cutoff) {
        this.recentFrameTimestamps.shift();
      }
      for (const [domain, list] of this.recentDomainBits.entries()) {
        const filtered = list.filter(item => item.ts >= cutoff);
        this.recentDomainBits.set(domain, filtered);
      }
    }

    getSnapshot() {
      this.pruneWindow();
      const activeNodes = this.nodes.filter(n => n.isActive).length;
      const totalNodes = this.nodes.length;
      const msgPerSec = this.recentFrameTimestamps.length;

      // Carga de bus realista ponderada (en el simulador escalamos para feedback didáctico claro)
      let totalBits = 0;
      for (const list of this.recentDomainBits.values()) {
        for (const item of list) totalBits += item.bits;
      }
      const rawLoad = (totalBits / 12000) * 100;
      const busLoadPct = this.running ? Math.min(98, Math.max(2.5, Number(rawLoad.toFixed(1)))) : 0;

      const cgwOn = this.isNodeActive("CGW");
      let health = "ÓPTIMA";
      let healthKey = "optimal";
      if (!cgwOn || activeNodes < totalNodes * 0.5) {
        health = "DEGRADADA";
        healthKey = "degraded";
      } else if (busLoadPct > 75) {
        health = "ALTA CARGA";
        healthKey = "high";
      }

      return {
        running: this.running,
        cgwRoutingEnabled: this.cgwRoutingEnabled,
        speedMultiplier: this.speedMultiplier,
        activeNodes,
        totalNodes,
        activePct: Math.round((activeNodes / totalNodes) * 100),
        msgPerSec,
        busLoadPct,
        health,
        healthKey,
        xp: this.xp,
        score: this.score,
        activeAutosarLayers: Array.from(this.activeAutosarLayers),
        nodes: this.nodes.map(n => ({
          id: n.id,
          name: n.name,
          shortName: n.shortName,
          domain: n.domain,
          isActive: n.isActive,
          xpReward: n.xpReward,
          icon: n.icon,
          role: n.role,
          canIdHex: window.SimuCANNodes.formatCanId(n.canId, n.isExtended),
          txCount: n.txCount
        }))
      };
    }

    saveToStorage() {
      const payload = {
        savedAt: Date.now(),
        xp: this.xp,
        score: this.score,
        cgwRoutingEnabled: this.cgwRoutingEnabled,
        speedMultiplier: this.speedMultiplier,
        nodeStates: Object.fromEntries(this.nodes.map(n => [n.id, n.isActive]))
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        return true;
      } catch (_) {
        return false;
      }
    }

    loadFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return false;
        const data = JSON.parse(raw);
        if (!data || typeof data !== "object") return false;
        if (typeof data.xp === "number") this.xp = data.xp;
        if (typeof data.score === "number") this.score = data.score;
        if (typeof data.cgwRoutingEnabled === "boolean") this.cgwRoutingEnabled = data.cgwRoutingEnabled;
        if (typeof data.speedMultiplier === "number") this.speedMultiplier = data.speedMultiplier;
        if (data.nodeStates && typeof data.nodeStates === "object") {
          for (const node of this.nodes) {
            if (typeof data.nodeStates[node.id] === "boolean") {
              node.isActive = data.nodeStates[node.id];
            }
          }
        }
        this.emit("nodes", this.getSnapshot());
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  window.SimuCANBus = {
    STORAGE_KEY,
    DEFAULT_ROUTING_RULES,
    VirtualCANBus
  };
})();
