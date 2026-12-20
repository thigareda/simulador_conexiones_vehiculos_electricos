import type { ScopeParams } from "./signalGenerator";

export interface CanMessageDef {
  idHex: string;
  variable: string;
  unit: string;
  dlc: number;
  byteOrder: "big-endian" | "little-endian";
  scale: number;
  offset: number;
  periodMs: number;
  ecu: string;
}

export interface CanFrame {
  idHex: string;
  dlc: number;
  dataHex: string;
  bytes: number[];
  timestampMs: number;
  ecu: string;
  variable: string;
  decodedValue: number;
  unit: string;
  periodMs: number;
}

/**
 * Definición didáctica explícita de mensajes CAN para vehículo eléctrico NEV.
 * Nota: identificadores y formatos son exclusivamente didácticos (no norma universal OEM).
 */
export const EV_CAN_SIGNALS: CanMessageDef[] = [
  { idHex: "0x100", variable: "Voltaje de batería", unit: "V", dlc: 8, byteOrder: "big-endian", scale: 0.1, offset: 0, periodMs: 20, ecu: "BMS" },
  { idHex: "0x101", variable: "Corriente de batería", unit: "A", dlc: 8, byteOrder: "big-endian", scale: 0.1, offset: -500, periodMs: 20, ecu: "BMS" },
  { idHex: "0x102", variable: "Estado de carga SOC", unit: "%", dlc: 8, byteOrder: "big-endian", scale: 0.5, offset: 0, periodMs: 100, ecu: "BMS" },
  { idHex: "0x103", variable: "Temp. máxima batería", unit: "°C", dlc: 8, byteOrder: "big-endian", scale: 1, offset: -40, periodMs: 100, ecu: "BMS" },
  { idHex: "0x104", variable: "Temp. mínima batería", unit: "°C", dlc: 8, byteOrder: "big-endian", scale: 1, offset: -40, periodMs: 100, ecu: "BMS" },
  { idHex: "0x200", variable: "Velocidad del motor", unit: "RPM", dlc: 8, byteOrder: "big-endian", scale: 1, offset: 0, periodMs: 10, ecu: "MCU" },
  { idHex: "0x201", variable: "Par motor", unit: "Nm", dlc: 8, byteOrder: "big-endian", scale: 0.5, offset: -400, periodMs: 10, ecu: "MCU" },
  { idHex: "0x202", variable: "Temperatura del inversor", unit: "°C", dlc: 8, byteOrder: "big-endian", scale: 1, offset: -40, periodMs: 100, ecu: "MCU" },
  { idHex: "0x300", variable: "Posición del acelerador", unit: "%", dlc: 8, byteOrder: "big-endian", scale: 0.4, offset: 0, periodMs: 20, ecu: "VCU" },
  { idHex: "0x301", variable: "Velocidad del vehículo", unit: "km/h", dlc: 8, byteOrder: "big-endian", scale: 0.5, offset: 0, periodMs: 20, ecu: "ABS/VCU" },
];

export function encodeCanValue(def: CanMessageDef, physicalVal: number): number[] {
  const raw = Math.max(0, Math.min(65535, Math.round((physicalVal - def.offset) / def.scale)));
  const hi = (raw >> 8) & 0xff;
  const lo = raw & 0xff;
  return [hi, lo, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
}

export function decodeCanBytes(def: CanMessageDef, bytes: number[]): number {
  const hi = bytes[0] ?? 0;
  const lo = bytes[1] ?? 0;
  const raw = def.byteOrder === "big-endian" ? ((hi << 8) | lo) : ((lo << 8) | hi);
  return +(raw * def.scale + def.offset).toFixed(2);
}

export function buildLiveCanFrames(params: ScopeParams, tickMs: number): CanFrame[] {
  if (params.activeScopeFaults.includes("fault_can_loss")) {
    return [];
  }

  const valMap: Record<string, number> = {
    "0x100": params.batteryVoltV,
    "0x101": params.batteryCurrentA,
    "0x102": params.batterySocPct,
    "0x103": params.coolantTempC + 4,
    "0x104": params.coolantTempC - 2,
    "0x200": params.rpm,
    "0x201": +(params.throttlePct * 2.8).toFixed(1),
    "0x202": params.inverterTempC,
    "0x300": params.throttlePct,
    "0x301": params.vehicleSpeedKmh,
  };

  return EV_CAN_SIGNALS.map((def, idx) => {
    const val = valMap[def.idHex] ?? 0;
    const bytes = encodeCanValue(def, val);
    return {
      idHex: def.idHex,
      dlc: def.dlc,
      dataHex: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
      bytes,
      timestampMs: tickMs + idx * 2,
      ecu: def.ecu,
      variable: def.variable,
      decodedValue: decodeCanBytes(def, bytes),
      unit: def.unit,
      periodMs: def.periodMs,
    };
  });
}
