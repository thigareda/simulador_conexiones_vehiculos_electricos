/**
 * SimuCANConnect — Arquitectura de Nodos CAN Bus para Vehículo Eléctrico (EV)
 * Define la clase base CANNode, subclases por dominio y generadores de tramas hexadecimales.
 * Compatible con file:// (IIFE clásico sin ES Modules).
 */
(function () {
  function toHexByte(val) {
    const clamped = Math.max(0, Math.min(255, Math.round(val)));
    return clamped.toString(16).toUpperCase().padStart(2, "0");
  }

  function formatCanId(id, isExtended) {
    const hex = id.toString(16).toUpperCase();
    return "0x" + (isExtended ? hex.padStart(8, "0") : hex.padStart(3, "0"));
  }

  class CANNode {
    constructor(config) {
      this.id = config.id;
      this.name = config.name;
      this.shortName = config.shortName || config.name;
      this.domain = config.domain;
      this.baudrate = config.baudrate;
      this.canId = config.canId;
      this.isExtended = Boolean(config.isExtended);
      this.dlc = config.dlc || 8;
      this.txPeriodMs = config.txPeriodMs || 250;
      this.xpReward = config.xpReward || 200;
      this.icon = config.icon || "🔌";
      this.role = config.role || "";
      this.isActive = config.isActive !== undefined ? Boolean(config.isActive) : true;
      this.lastTxAt = 0;
      this.txCount = 0;
    }

    /**
     * Genera un arreglo de bytes [0..255] coherente con la función del nodo.
     * Las subclases sobrescriben este método.
     */
    buildPayloadBytes(_simState) {
      return [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
    }

    /**
     * Emite una trama CAN si el nodo está activo y cumplió su período de transmisión.
     */
    tick(nowMs, simState) {
      if (!this.isActive) return null;
      if (nowMs - this.lastTxAt < this.txPeriodMs) return null;
      this.lastTxAt = nowMs;
      this.txCount += 1;

      const bytes = this.buildPayloadBytes(simState);
      const dataHex = bytes.slice(0, Math.min(bytes.length, 8)).map(toHexByte).join(" ");
      const displayHex = this.dlc > 8 ? `${dataHex} ... (+${this.dlc - 8}B)` : dataHex;

      return {
        timestamp: nowMs,
        domain: this.domain,
        canId: this.canId,
        canIdHex: formatCanId(this.canId, this.isExtended),
        isExtended: this.isExtended,
        dlc: this.dlc,
        sourceId: this.id,
        sourceName: this.shortName,
        bytes,
        dataHex: displayHex,
        routedByCgw: false
      };
    }
  }

  class PowertrainNode extends CANNode {
    buildPayloadBytes(s) {
      const drv = s.driver || {};
      const gearMap = { P: 0x00, R: 0x01, N: 0x02, D: 0x03 };
      switch (this.id) {
        case "VCU": {
          const torqueReq = Math.round((drv.throttlePct || 0) * 2.55);
          const driveMode = gearMap[drv.gear] !== undefined ? gearMap[drv.gear] : 0x03;
          const hvReady = s.isNodeActive("BMS") && s.isNodeActive("MCU") ? 0x01 : 0x00;
          const brakeFlag = (drv.brakePct || 0) > 5 ? 0x01 : 0x00;
          return [hvReady, driveMode, toHexVal(torqueReq), brakeFlag, 0x10, 0x00, 0x8F, s.seq & 0xFF];
        }
        case "MCU": {
          const rpm = Math.round(drv.rpm !== undefined ? drv.rpm : 2800);
          const rpmHi = (rpm >> 8) & 0xFF;
          const rpmLo = rpm & 0xFF;
          const pwrByte = toHexVal((drv.powerKw || 0) + 60); // offset +60 kW para regen
          const invTemp = Math.round(45 + Math.abs(drv.powerKw || 0) * 0.15);
          return [rpmHi, rpmLo, pwrByte, invTemp, 0x1C, 0x80, 0x01, s.seq & 0xFF];
        }
        case "BMS": {
          const soc = Math.round(drv.socPct !== undefined ? drv.socPct : 82);
          const packDv = Math.round(3500 + soc * 5.2 - (drv.powerKw || 0) * 0.4);
          const maxTemp = Math.round(32 + Math.abs(drv.powerKw || 0) * 0.08);
          return [(packDv >> 8) & 0xFF, packDv & 0xFF, soc, maxTemp, 0x01, 0xFA, 0x22, s.seq & 0xFF];
        }
        case "OBC":
          return [0x01, 0x16, 0x00, 0xDC, 0x2A, 0x00, 0x05, s.seq & 0xFF];
        case "DCDC": {
          const lvDv = Math.round(142 + ((drv.lights && drv.lights !== "off") ? -1 : 1));
          return [lvDv, 0x28, 0x01, 0x30, 0x00, 0x11, 0x00, s.seq & 0xFF];
        }
        default:
          return super.buildPayloadBytes(s);
      }
    }
  }

  class ChassisNode extends CANNode {
    buildPayloadBytes(s) {
      const drv = s.driver || {};
      switch (this.id) {
        case "EPS": {
          // -450..+450° mapeado a 0..255 (128 = centro)
          const angleByte = toHexVal(128 + ((drv.steeringDeg || 0) / 450) * 127);
          return [angleByte, 0x14, 0x02, 0x01, 0x50, 0x00, 0x00, s.seq & 0xFF];
        }
        case "ESC": {
          const spd = Math.round(Math.abs(drv.speedKmh || 0));
          const brk = toHexVal((drv.brakePct || 0) * 2.55);
          return [spd, spd, spd, spd, brk > 10 ? 0x01 : 0x00, brk, 0x12, s.seq & 0xFF];
        }
        case "EPB":
          return [drv.epb ? 0x01 : 0x00, 0x01, 0x10, 0x00, 0x00, 0x00, 0x02, s.seq & 0xFF];
        case "SUSP":
          return [0x32, 0x32, 0x2E, 0x2E, 0x01, 0x04, 0x00, s.seq & 0xFF];
        default:
          return super.buildPayloadBytes(s);
      }
    }
  }

  class BodyNode extends CANNode {
    buildPayloadBytes(s) {
      const drv = s.driver || {};
      const wiperMap = { off: 0x00, int: 0x01, low: 0x02, high: 0x03 };
      const lightMap = { off: 0x00, park: 0x01, low: 0x02, high: 0x03 };
      const turnMap = { off: 0x00, left: 0x01, right: 0x02 };
      switch (this.id) {
        case "BCM":
          return [
            drv.doorsLocked ? 0x01 : 0x00,
            drv.hazard ? 0x01 : 0x00,
            wiperMap[drv.wipers] || 0x00,
            drv.hornActive ? 0x01 : 0x00,
            0x80, 0x00, 0x01, s.seq & 0xFF
          ];
        case "CLUSTER": {
          const speedDisp = (s.isNodeActive("ESC") && s.isNodeActive("CGW"))
            ? Math.round(Math.abs(drv.speedKmh || 0))
            : 0x00;
          const bmsWarn = s.isNodeActive("BMS") ? 0x00 : 0x04;
          const socDisp = s.isNodeActive("BMS") ? Math.round(drv.socPct || 0) : 0x00;
          return [speedDisp, bmsWarn, socDisp, 0x00, 0x1A, 0x40, 0x00, s.seq & 0xFF];
        }
        case "HVAC": {
          const cabinTemp = drv.hvacOn ? 22 : 27;
          return [cabinTemp, drv.hvacOn ? 0x04 : 0x00, 0x18, drv.hvacOn ? 0x01 : 0x00, 0x00, 0x33, 0x00, s.seq & 0xFF];
        }
        case "PEPS":
          return [0xA5, 0x01, 0x01, 0x00, 0x7B, 0x00, 0x00, s.seq & 0xFF];
        case "LIGHT":
          return [
            lightMap[drv.lights] || 0x00,
            turnMap[drv.turnSignal] || 0x00,
            (drv.brakePct || 0) > 5 ? 0x01 : 0x00,
            drv.hazard ? 0x01 : 0x00,
            0x00, 0x00, 0x00, s.seq & 0xFF
          ];
        default:
          return super.buildPayloadBytes(s);
      }
    }
  }

  class AdasNode extends CANNode {
    buildPayloadBytes(s) {
      switch (this.id) {
        case "CAMERA":
          return [0x11, 0x2A, 0x03, 0x4F, 0x00, 0x88, 0x10, s.seq & 0xFF];
        case "RADAR": {
          const distM = Math.round(35 + 15 * Math.cos(s.phase * 0.4));
          return [distM, 0x02, 0x1E, 0x00, 0x9A, 0x01, 0x00, s.seq & 0xFF];
        }
        case "LIDAR":
          return [0x0C, 0x60, 0x14, 0x02, 0xFF, 0x10, 0x08, s.seq & 0xFF];
        case "ADAS_ECU":
          return [0x01, 0x00, 0x22, 0x40, 0x05, 0x00, 0x90, s.seq & 0xFF];
        default:
          return super.buildPayloadBytes(s);
      }
    }
  }

  class DiagnosticsNode extends CANNode {
    buildPayloadBytes(s) {
      switch (this.id) {
        case "UDS_TESTER":
          // UDS ReadDataByIdentifier (0x22) DID 0xF190 (VIN) o TesterPresent (0x3E)
          return (s.seq % 2 === 0)
            ? [0x03, 0x22, 0xF1, 0x90, 0xAA, 0xAA, 0xAA, 0xAA]
            : [0x02, 0x3E, 0x00, 0xAA, 0xAA, 0xAA, 0xAA, 0xAA];
        case "FLASH_TOOL":
          return [0x02, 0x10, 0x02, 0x55, 0x55, 0x55, 0x55, 0x55];
        case "CAL_TOOL":
          return [0x03, 0x22, 0x01, 0x0A, 0x00, 0x00, 0x00, 0x00];
        case "SEC_ACCESS":
          return [0x02, 0x27, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00];
        default:
          return super.buildPayloadBytes(s);
      }
    }
  }

  class GatewayNode extends CANNode {
    buildPayloadBytes(s) {
      // Heartbeat de Network Management (NM) y estado de ruteo multi-dominio
      return [0x01, 0x1F, 0x05, 0x00, 0xA0, 0x01, 0x00, s.seq & 0xFF];
    }
  }

  function toHexVal(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
  }

  const DOMAIN_META = {
    "PT-CAN": {
      code: "PT-CAN",
      label: "POWERTRAIN CAN (PT-CAN)",
      busName: "CAN_PT (Powertrain CAN)",
      baudText: "500 kbps – 1 Mbps | Propulsión y Gestión de Energía",
      badge: "Powertrain Expert · Level 4",
      colorVar: "--ddk-coral",
      hex: "#F53240",
      capacityBps: 500000
    },
    "CH-CAN": {
      code: "CH-CAN",
      label: "CHASSIS CAN (CH-CAN)",
      busName: "CAN_CH (Chassis CAN)",
      baudText: "250 – 500 kbps | Dinámica Vehicular y Seguridad",
      badge: "Dynamics Specialist · Level 3",
      colorVar: "--ddk-sky",
      hex: "#7CDBD5",
      capacityBps: 500000
    },
    "DIAG-CAN": {
      code: "DIAG-CAN",
      label: "DIAGNOSTICS (DIAG-CAN)",
      busName: "CAN_DIAG (Diagnostics CAN)",
      baudText: "500 kbps | UDS, Programación, Calibración y Seguridad",
      badge: "Diagnostic Master · Level 5",
      colorVar: "--ddk-golden",
      hex: "#F9BE02",
      capacityBps: 500000
    },
    "ADAS-CAN": {
      code: "ADAS-CAN",
      label: "ADAS CAN (ADAS-CAN)",
      busName: "CAN_ADAS (ADAS CAN)",
      baudText: "500 kbps – 2 Mbps | Percepción, Fusión y Funciones AD",
      badge: "Autonomous Systems · Level 5",
      colorVar: "--ddk-purple",
      hex: "#914499",
      capacityBps: 2000000
    },
    "BD-CAN": {
      code: "BD-CAN",
      label: "BODY CAN (BD-CAN)",
      busName: "CAN_BD (Body CAN)",
      baudText: "125 – 500 kbps | Confort, Carrocería e Info-entretenimiento",
      badge: "Comfort Architect · Level 2",
      colorVar: "--ddk-aquamarine",
      hex: "#02C8A7",
      capacityBps: 250000
    }
  };

  function createDefaultNodes() {
    return [
      // Powertrain CAN (High Speed)
      new PowertrainNode({ id: "VCU", name: "Vehicle Control Unit", shortName: "VCU", domain: "PT-CAN", baudrate: 500000, canId: 0x101, txPeriodMs: 220, xpReward: 250, icon: "🧠", role: "Supervisor de tracción EV" }),
      new PowertrainNode({ id: "MCU", name: "Motor Control Unit / Inverter", shortName: "MCU", domain: "PT-CAN", baudrate: 500000, canId: 0x112, txPeriodMs: 240, xpReward: 250, icon: "⚡", role: "Control inversor trifásico" }),
      new PowertrainNode({ id: "BMS", name: "Battery Management System", shortName: "BMS", domain: "PT-CAN", baudrate: 500000, canId: 0x120, txPeriodMs: 280, xpReward: 300, icon: "🔋", role: "Voltaje, SOC y balanceo HV" }),
      new PowertrainNode({ id: "OBC", name: "On-Board Charger", shortName: "OBC", domain: "PT-CAN", baudrate: 500000, canId: 0x134, txPeriodMs: 450, xpReward: 200, icon: "🔌", role: "Cargador AC/DC embarcado" }),
      new PowertrainNode({ id: "DCDC", name: "DC-DC Converter", shortName: "DCDC", domain: "PT-CAN", baudrate: 500000, canId: 0x145, txPeriodMs: 400, xpReward: 200, icon: "🔄", role: "Conversión HV a 12V LV" }),

      // Chassis CAN (High Speed)
      new ChassisNode({ id: "EPS", name: "Electric Power Steering", shortName: "EPS", domain: "CH-CAN", baudrate: 500000, canId: 0x210, txPeriodMs: 260, xpReward: 180, icon: "🎡", role: "Dirección asistida eléctrica" }),
      new ChassisNode({ id: "ESC", name: "ABS / ESC Stability Control", shortName: "ESC", domain: "CH-CAN", baudrate: 500000, canId: 0x220, txPeriodMs: 250, xpReward: 220, icon: "🛑", role: "Estabilidad y velocidad ruedas" }),
      new ChassisNode({ id: "EPB", name: "Electric Park Brake", shortName: "EPB", domain: "CH-CAN", baudrate: 500000, canId: 0x235, txPeriodMs: 520, xpReward: 160, icon: "🅿️", role: "Freno de estacionamiento" }),
      new ChassisNode({ id: "SUSP", name: "Suspension ECU", shortName: "Suspension ECU", domain: "CH-CAN", baudrate: 500000, canId: 0x248, txPeriodMs: 480, xpReward: 180, icon: "🔩", role: "Amortiguación adaptativa" }),

      // Body CAN (Low Speed)
      new BodyNode({ id: "BCM", name: "Body Control Module", shortName: "BCM", domain: "BD-CAN", baudrate: 250000, canId: 0x310, txPeriodMs: 360, xpReward: 180, icon: "🚗", role: "Puertas, seguros y carrocería" }),
      new BodyNode({ id: "CLUSTER", name: "Instrument Cluster", shortName: "Instrument Cluster", domain: "BD-CAN", baudrate: 250000, canId: 0x320, txPeriodMs: 320, xpReward: 200, icon: "📊", role: "Tablero digital de instrumentos" }),
      new BodyNode({ id: "HVAC", name: "HVAC Climate Control", shortName: "HVAC", domain: "BD-CAN", baudrate: 250000, canId: 0x330, txPeriodMs: 500, xpReward: 160, icon: "❄️", role: "Climatización y bomba de calor" }),
      new BodyNode({ id: "PEPS", name: "Passive Entry Passive Start", shortName: "PEPS", domain: "BD-CAN", baudrate: 250000, canId: 0x342, txPeriodMs: 600, xpReward: 160, icon: "🔑", role: "Acceso sin llave e inmovilizador" }),
      new BodyNode({ id: "LIGHT", name: "Lighting ECU", shortName: "Lighting ECU", domain: "BD-CAN", baudrate: 250000, canId: 0x355, txPeriodMs: 560, xpReward: 150, icon: "💡", role: "Iluminación LED exterior" }),

      // ADAS CAN (High Speed / CAN FD)
      new AdasNode({ id: "CAMERA", name: "Front Camera", shortName: "Camera", domain: "ADAS-CAN", baudrate: 2000000, canId: 0x18DAF110, isExtended: true, dlc: 64, txPeriodMs: 340, xpReward: 240, icon: "📷", role: "Visión artificial carril/señales" }),
      new AdasNode({ id: "RADAR", name: "Front Radar", shortName: "Radar", domain: "ADAS-CAN", baudrate: 2000000, canId: 0x18DAF120, isExtended: true, dlc: 64, txPeriodMs: 300, xpReward: 240, icon: "📡", role: "Distancia ACC y AEB" }),
      new AdasNode({ id: "LIDAR", name: "LiDAR Sensor", shortName: "LiDAR", domain: "ADAS-CAN", baudrate: 2000000, canId: 0x18DAF130, isExtended: true, dlc: 64, txPeriodMs: 420, xpReward: 260, icon: "🔦", role: "Nube de puntos 3D" }),
      new AdasNode({ id: "ADAS_ECU", name: "ADAS Domain Controller", shortName: "ADAS ECU", domain: "ADAS-CAN", baudrate: 2000000, canId: 0x18DAF140, isExtended: true, dlc: 64, txPeriodMs: 280, xpReward: 350, icon: "🤖", role: "Fusión sensorial y conducción AD" }),

      // Diagnostics (OBD-II / UDS)
      new DiagnosticsNode({ id: "UDS_TESTER", name: "UDS Tester (OBD-II)", shortName: "UDS Tester", domain: "DIAG-CAN", baudrate: 500000, canId: 0x7DF, txPeriodMs: 900, xpReward: 250, icon: "🩺", role: "Peticiones diagnóstico UDS", isActive: false }),
      new DiagnosticsNode({ id: "FLASH_TOOL", name: "Flash Tool", shortName: "Flash Tool", domain: "DIAG-CAN", baudrate: 500000, canId: 0x7E1, txPeriodMs: 1400, xpReward: 200, icon: "💾", role: "Reprogramación de ECUs", isActive: false }),
      new DiagnosticsNode({ id: "CAL_TOOL", name: "Calibration Tool", shortName: "Calibration Tool", domain: "DIAG-CAN", baudrate: 500000, canId: 0x7E2, txPeriodMs: 1200, xpReward: 200, icon: "🎛️", role: "Calibración XCP/UDS", isActive: false }),
      new DiagnosticsNode({ id: "SEC_ACCESS", name: "Security Access", shortName: "Security Access", domain: "DIAG-CAN", baudrate: 500000, canId: 0x7E3, txPeriodMs: 1500, xpReward: 220, icon: "🔐", role: "Seed & Key UDS 0x27", isActive: false }),

      // Central Gateway (CGW)
      new GatewayNode({ id: "CGW", name: "Central Gateway (AUTOSAR)", shortName: "Central Gateway", domain: "CGW", baudrate: 500000, canId: 0x010, txPeriodMs: 500, xpReward: 400, icon: "🔀", role: "Ruteo multi-dominio y filtrado PDU" })
    ];
  }

  window.SimuCANNodes = {
    CANNode,
    PowertrainNode,
    ChassisNode,
    BodyNode,
    AdasNode,
    DiagnosticsNode,
    GatewayNode,
    DOMAIN_META,
    createDefaultNodes,
    formatCanId,
    toHexByte
  };
})();
