export type SignalCategory = "ice" | "ev" | "can";

export interface SignalDefinition {
  id: string;
  name: string;
  category: SignalCategory;
  kind: "analog" | "digital" | "can";
  defaultVoltDiv: number;
  defaultTimeDivMs: number;
  unit: string;
  safetyNote?: string;
}

export interface ScopeParams {
  rpm: number;
  throttlePct: number;
  coolantTempC: number;
  batteryVoltV: number;
  batteryCurrentA: number;
  batterySocPct: number;
  inverterTempC: number;
  vehicleSpeedKmh: number;
  canBitrateKbps: 125 | 250 | 500 | 1000;
  activeScopeFaults: string[];
}

const RAW_SIGNALS: Omit<SignalDefinition, "unit">[] = [
  // A. Motor ICE
  { id: "ckp", name: "CKP · Posición cigüeñal (60-2)", category: "ice", kind: "analog", defaultVoltDiv: 2, defaultTimeDivMs: 2 },
  { id: "cmp", name: "CMP · Árbol de levas (Hall)", category: "ice", kind: "digital", defaultVoltDiv: 2, defaultTimeDivMs: 5 },
  { id: "tps", name: "TPS · Posición acelerador", category: "ice", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10 },
  { id: "map", name: "MAP · Presión múltiple", category: "ice", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10 },
  { id: "maf", name: "MAF · Flujo de aire", category: "ice", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10 },
  { id: "ect", name: "ECT · Temp. refrigerante", category: "ice", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 20 },
  { id: "iat", name: "IAT · Temp. aire admisión", category: "ice", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 20 },
  { id: "o2", name: "O2 · Sensor oxígeno B1S1", category: "ice", kind: "analog", defaultVoltDiv: 0.2, defaultTimeDivMs: 200 },
  { id: "injector", name: "Inyector · Pulso + pico inductivo", category: "ice", kind: "analog", defaultVoltDiv: 10, defaultTimeDivMs: 2 },
  { id: "ignition_primary", name: "Bobina · Encendido primario", category: "ice", kind: "analog", defaultVoltDiv: 20, defaultTimeDivMs: 2 },
  { id: "vss", name: "VSS · Velocidad vehículo", category: "ice", kind: "digital", defaultVoltDiv: 2, defaultTimeDivMs: 5 },
  { id: "app", name: "APP · Pedal acelerador", category: "ice", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10 },
  // B. Vehículo eléctrico NEV (atenuación virtual / pinza Hall aislada)
  { id: "ev_app", name: "EV · Pedal acelerador (APP1)", category: "ev", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10 },
  { id: "ev_brake", name: "EV · Pedal de freno", category: "ev", kind: "digital", defaultVoltDiv: 2, defaultTimeDivMs: 10 },
  { id: "ev_bat_temp", name: "EV · NTC Temp. batería", category: "ev", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 20 },
  { id: "ev_bat_curr", name: "EV · Corriente pack (Hall 10mV/A)", category: "ev", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10, safetyNote: "Pinza Hall aislada virtual (10 mV/A)" },
  { id: "ev_bat_volt", name: "EV · Tensión pack (Sonda 100:1)", category: "ev", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 20, safetyNote: "Sonda diferencial atenuada 100:1 (EPP/HVIL)" },
  { id: "ev_rotor_pos", name: "EV · Resolver posición rotor", category: "ev", kind: "analog", defaultVoltDiv: 2, defaultTimeDivMs: 2 },
  { id: "ev_pwm_inv", name: "EV · PWM puerta inversor IGBT", category: "ev", kind: "digital", defaultVoltDiv: 5, defaultTimeDivMs: 0.05 },
  { id: "ev_phase_uvw", name: "EV · Corriente fase U (inversor)", category: "ev", kind: "analog", defaultVoltDiv: 2, defaultTimeDivMs: 2, safetyNote: "Pinza Hall aislada en salida trifásica U/V/W" },
  { id: "ev_inv_temp", name: "EV · NTC Temp. inversor", category: "ev", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 20 },
  { id: "ev_contactor", name: "EV · Control contactor AT / HVIL", category: "ev", kind: "digital", defaultVoltDiv: 5, defaultTimeDivMs: 10 },
  { id: "ev_12v", name: "EV · Red auxiliar 12 V", category: "ev", kind: "analog", defaultVoltDiv: 5, defaultTimeDivMs: 10 },
  { id: "ev_5v", name: "EV · Referencia sensores 5 V", category: "ev", kind: "analog", defaultVoltDiv: 1, defaultTimeDivMs: 10 },
  // C. Bus CAN
  { id: "can_h", name: "CAN-H · Bus físico (2.5V–3.5V)", category: "can", kind: "can", defaultVoltDiv: 1, defaultTimeDivMs: 0.02 },
  { id: "can_l", name: "CAN-L · Bus físico (2.5V–1.5V)", category: "can", kind: "can", defaultVoltDiv: 1, defaultTimeDivMs: 0.02 },
  { id: "can_diff", name: "CAN-Diff · (CAN-H − CAN-L)", category: "can", kind: "can", defaultVoltDiv: 1, defaultTimeDivMs: 0.02 },
];

export const SIGNAL_LIBRARY: SignalDefinition[] = RAW_SIGNALS.map((s) => ({ ...s, unit: "V" }));

function seededNoise(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (((x ^ (x >>> 16)) >>> 0) / 4294967296) * 2 - 1;
}

function canBitStreamAt(tSec: number, bitrateKbps: number): number {
  const bitTime = 1 / (bitrateKbps * 1000);
  const bitIdx = Math.floor(tSec / bitTime);
  // Trama determinista realista: SOF(0), ID, DLC, datos y CRC
  const pattern = [
    0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0,
    0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1,
  ];
  return pattern[Math.abs(bitIdx) % pattern.length]; // 0 = dominante, 1 = recesivo
}

export function sampleSignal(
  signalId: string,
  tSec: number,
  params: ScopeParams,
  sampleIndex = 0
): number {
  const f = new Set(params.activeScopeFaults);
  const rpm = Math.max(400, params.rpm || 760);
  const thr = Math.max(0, Math.min(100, params.throttlePct)) / 100;
  let v = 0;

  switch (signalId) {
    case "ckp": {
      const revHz = rpm / 60;
      const toothHz = revHz * 60;
      const toothPhase = (tSec * toothHz) % 60;
      if (toothPhase >= 58) {
        v = 0; // Hueco de sincronización 60-2
      } else if (f.has("fault_ckp") && Math.floor(toothPhase) % 9 === 0) {
        v = 0.1; // Pulsos ausentes/irregulares
      } else {
        v = 3.2 * Math.sin(2 * Math.PI * (toothPhase % 1));
      }
      break;
    }
    case "cmp": {
      const camHz = (rpm / 60) * 0.5;
      const ph = (tSec * camHz) % 1;
      if (f.has("fault_cmp") && ph > 0.45 && ph < 0.6) {
        v = 0.2;
      } else {
        v = ph < 0.25 || (ph > 0.5 && ph < 0.7) ? 5.0 : 0.1;
      }
      break;
    }
    case "tps":
    case "app":
    case "ev_app": {
      v = 0.5 + thr * 4.0;
      if (f.has("fault_tps") && (sampleIndex % 17 < 3)) {
        v = 0.05; // Microcortes / saltos en pista resistiva
      }
      break;
    }
    case "map": {
      v = f.has("fault_map") ? 4.92 : (1.1 + thr * 3.4 + 0.12 * Math.sin(2 * Math.PI * (rpm / 30) * tSec));
      break;
    }
    case "maf": {
      v = 0.9 + thr * 3.6 + 0.08 * Math.sin(2 * Math.PI * (rpm / 20) * tSec);
      break;
    }
    case "ect":
    case "ev_bat_temp":
    case "ev_inv_temp": {
      const tempC = signalId === "ev_inv_temp" ? params.inverterTempC : params.coolantTempC;
      v = f.has("fault_ect") || f.has("fault_temp_sensor")
        ? 4.95
        : Math.max(0.3, Math.min(4.7, 3.8 - (tempC / 120) * 3.1));
      break;
    }
    case "iat": {
      v = 2.6 + 0.05 * Math.sin(2 * Math.PI * 2 * tSec);
      break;
    }
    case "o2": {
      v = 0.48 + 0.36 * Math.sin(2 * Math.PI * 1.4 * tSec);
      break;
    }
    case "injector": {
      const cycleSec = 120 / rpm;
      const ph = (tSec % cycleSec) / cycleSec;
      const pw = 0.04 + thr * 0.06;
      if (f.has("fault_injector")) {
        v = 13.8; // Circuito abierto: sin pulso a masa
      } else if (ph < pw) {
        v = 0.2; // Inyector energizado a masa
      } else if (ph < pw + 0.012) {
        v = 52.0 * Math.exp(-(ph - pw) * 280); // Pico inductivo de cierre
      } else {
        v = 13.8;
      }
      break;
    }
    case "ignition_primary": {
      const cycleSec = 60 / rpm;
      const ph = (tSec % cycleSec) / cycleSec;
      if (f.has("fault_coil")) {
        v = ph < 0.12 ? 0.3 : 13.8; // Sin pico inductivo de alta
      } else if (ph < 0.12) {
        v = 0.2; // Dwell
      } else if (ph < 0.145) {
        v = 180 * Math.exp(-(ph - 0.12) * 180) + 14; // Pico primario
      } else {
        v = 13.8;
      }
      break;
    }
    case "vss": {
      const spdHz = Math.max(2, params.vehicleSpeedKmh * 1.8);
      v = ((tSec * spdHz) % 1) < 0.5 ? 5.0 : 0.1;
      break;
    }
    case "ev_brake": {
      v = thr < 0.05 ? 12.0 : 0.1;
      break;
    }
    case "ev_bat_curr": {
      // Pinza Hall 10 mV/A -> 100 A = 1.0 V
      const curr = f.has("fault_current_sensor")
        ? params.batteryCurrentA + 160 * seededNoise(77, sampleIndex)
        : params.batteryCurrentA;
      v = 2.5 + curr * 0.01;
      break;
    }
    case "ev_bat_volt": {
      // Sonda 100:1 -> 400 V = 4.00 V
      v = params.batteryVoltV / 100;
      break;
    }
    case "ev_rotor_pos": {
      const elHz = (rpm / 60) * 4;
      v = 2.5 * Math.sin(2 * Math.PI * elHz * tSec);
      break;
    }
    case "ev_pwm_inv": {
      const pwmHz = 10000;
      const duty = 0.2 + thr * 0.65;
      v = ((tSec * pwmHz) % 1) < duty ? 15.0 : 0.0;
      break;
    }
    case "ev_phase_uvw": {
      const elHz = (rpm / 60) * 4;
      const amp = 1.2 + thr * 3.5;
      v = amp * Math.sin(2 * Math.PI * elHz * tSec);
      break;
    }
    case "ev_contactor": {
      v = f.has("fault_can_loss") ? 0.0 : 12.0;
      break;
    }
    case "ev_12v": {
      v = 13.8 + 0.04 * Math.sin(2 * Math.PI * 120 * tSec);
      break;
    }
    case "ev_5v": {
      v = 5.0 + 0.01 * Math.sin(2 * Math.PI * 50 * tSec);
      break;
    }
    case "can_h":
    case "can_l":
    case "can_diff": {
      if (f.has("fault_can_loss")) {
        v = signalId === "can_diff" ? 0.0 : 2.5;
        break;
      }
      const bit = canBitStreamAt(tSec, params.canBitrateKbps);
      const isDom = bit === 0;
      let canH = isDom ? 3.5 : 2.5;
      let canL = isDom ? 1.5 : 2.5;

      if (f.has("fault_can_h_short")) canH = 0.2;
      if (f.has("fault_can_l_short")) canL = 4.8;
      if (f.has("fault_can_term")) {
        // Terminación 120 Ω abierta -> ringing determinista en flancos
        const bitTime = 1 / (params.canBitrateKbps * 1000);
        const bitFrac = (tSec % bitTime) / bitTime;
        const ring = 0.55 * Math.exp(-bitFrac * 6) * Math.sin(2 * Math.PI * 4 * bitFrac);
        canH += ring;
        canL -= ring;
      }
      v = signalId === "can_h" ? canH : (signalId === "can_l" ? canL : +(canH - canL).toFixed(3));
      break;
    }
    default:
      v = 0;
  }

  if (f.has("fault_emi_noise")) {
    v += 0.45 * seededNoise(1337, sampleIndex) + 0.25 * Math.sin(2 * Math.PI * 8000 * tSec);
  }
  return +v.toFixed(4);
}

export function generateWaveform(
  signalId: string,
  totalTimeSec: number,
  sampleCount: number,
  params: ScopeParams,
  coupling: "DC" | "AC" = "DC",
  tOffsetSec = 0
): number[] {
  const out = new Array<number>(sampleCount);
  let sum = 0;
  for (let i = 0; i < sampleCount; i++) {
    const t = tOffsetSec + (i / Math.max(1, sampleCount - 1)) * totalTimeSec;
    const val = sampleSignal(signalId, t, params, i);
    out[i] = val;
    sum += val;
  }
  if (coupling === "AC" && sampleCount > 0) {
    const avg = sum / sampleCount;
    for (let i = 0; i < sampleCount; i++) {
      out[i] = +(out[i] - avg).toFixed(4);
    }
  }
  return out;
}
