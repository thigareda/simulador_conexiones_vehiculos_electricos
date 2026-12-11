import {
  DTC_CATALOG,
  PID_CATALOG,
  getDtcByCode,
  getDtcsForVehicle,
  getVehicleById,
} from "./catalog";
import type {
  DerivedCounters,
  DtcEntry,
  ExamRubricResult,
  ScannerMode,
  SimState,
  StoredDtc,
} from "./types";

/**
 * Baseline nominal de los 20 PIDs OBD-II (determinista, sin Math.random()).
 */
const BASELINE_PIDS: Record<string, number> = {
  "04": 22.0,   // Carga calculada (%)
  "05": 88.0,   // Temp refrigerante (°C)
  "06": 0.5,    // STFT B1 (%)
  "07": 1.2,    // LTFT B1 (%)
  "0B": 34.0,   // Presión MAP (kPa)
  "0C": 760,    // RPM motor
  "0D": 0,      // Velocidad (km/h)
  "0E": 12.5,   // Avance encendido (°)
  "0F": 31.0,   // Temp aire admisión (°C)
  "10": 3.4,    // Flujo MAF (g/s)
  "11": 14.2,   // Posición mariposa (%)
  "14": 0.45,   // Sensor O2 B1S1 (V)
  "1F": 180,    // Tiempo desde arranque (s)
  "21": 0,      // Distancia con MIL encendido (km)
  "2C": 12.0,   // EGR comandada (%)
  "2F": 62.0,   // Nivel combustible (%)
  "33": 99.0,   // Presión barométrica (kPa)
  "42": 13.8,   // Tensión módulo control (V)
  "46": 24.0,   // Temp aire ambiente (°C)
  "5C": 92.0,   // Temp aceite motor (°C)
};

/**
 * Acoplamiento determinista falla -> alteraciones de PIDs.
 * Garantiza que cada falla activa altere >= 2 PIDs de forma coherente.
 */
const FAULT_PID_DELTAS: Record<string, Record<string, number>> = {
  P0115: { "05": 31.0, "04": 18.0, "0C": 190, "0E": -4.0 },     // Sensor ECT: sube temp / carga / ralenti
  P0117: { "05": 38.0, "04": 15.0, "0C": 210 },                 // ECT señal baja (alta temp)
  P0118: { "05": -128.0, "04": 20.0, "07": 9.5 },               // ECT circuito abierto (-40°C)
  P0128: { "05": -24.0, "07": 7.5, "0C": 120 },                 // Termostato abierto
  P0300: { "0C": -85, "07": 8.4, "14": -0.25, "04": 11.0 },     // Misfire aleatorio
  P0301: { "0C": -65, "07": 6.8, "14": -0.22 },                 // Misfire cil 1
  P0171: { "06": 18.5, "07": 21.0, "14": -0.30, "10": -0.9 },   // Mezcla pobre
  P0172: { "06": -16.0, "07": -18.5, "14": 0.35, "10": 1.4 },   // Mezcla rica
  P0102: { "10": -3.1, "04": -10.0, "07": 12.0 },               // MAF bajo
  P0122: { "11": -12.0, "0C": -110, "04": -8.0 },               // TPS bajo
  P0420: { "14": 0.28, "07": 4.2, "04": 5.0 },                  // Eficiencia catalizador
  P0442: { "06": 6.5, "07": 5.0, "2C": 8.0 },                   // Fuga EVAP pequeña
  P0562: { "42": -3.1, "0C": 140, "04": 9.0 },                  // Tensión sistema baja
  P2452: { "0B": 18.0, "04": 14.0, "10": -0.8 },                 // Sensor presión DPF A (diésel)
  P0A3F: { "04": 28.0, "05": 14.0, "42": -0.6 },                // Motor tracción NEV
  P0A1C: { "42": -1.4, "04": 22.0, "05": 18.0 },                // Inversor/batería NEV
  P0AA6: { "42": -0.9, "04": 15.0, "05": 12.0 },                // Aislamiento HV NEV
  U0100: { "0C": -760, "0D": 0, "42": -1.1 },                   // Pérdida CAN ECM
  "P1C8E-04": { "04": 19.0, "42": -0.8, "05": 16.0 },           // Falla NEV corpus
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createInitialState(vehicleId = "aveo-2018", mode: ScannerMode = "practice"): SimState {
  const veh = getVehicleById(vehicleId);
  return {
    vehicleId: veh.id,
    mode,
    vciConnected: false,
    vinRead: false,
    scannedModules: false,
    driveCycles: 1,
    activeFaultCodes: [],
    storedDtcs: [],
    selectedPids: ["0C", "05", "04", "42", "07", "14"],
    testsExecuted: [],
    liveDataViewed: false,
    freezeFrameViewed: false,
    examSeed: null,
    examStartedAtMs: null,
    examPenaltyPoints: 0,
    examSubmitted: false,
    examResult: null,
    protocolLog: ["[INIT] Sistema listo. Conecta el VCI para iniciar comunicación CAN 500 kbit/s."],
  };
}

export function computeLivePids(state: SimState): Record<string, number> {
  const values: Record<string, number> = { ...BASELINE_PIDS };
  const phase = (state.driveCycles % 5) * 0.2;

  for (const code of state.activeFaultCodes) {
    const dtc = getDtcByCode(code);
    const customDeltas = FAULT_PID_DELTAS[code];
    if (customDeltas) {
      for (const [pid, delta] of Object.entries(customDeltas)) {
        if (values[pid] !== undefined) {
          values[pid] = +(values[pid] + delta).toFixed(2);
        }
      }
    } else if (dtc && Array.isArray(dtc.altera?.pids)) {
      // Garantiza al menos 2 PIDs alterados de forma determinista y coherente dentro de rango
      dtc.altera.pids.forEach((pid, idx) => {
        const meta = PID_CATALOG.find((p) => p.pid === pid);
        if (meta && values[pid] !== undefined) {
          const span = Math.max(1, (meta.max - meta.min) * 0.18);
          const sign = idx % 2 === 0 ? 1 : -1;
          values[pid] = +(values[pid] + sign * span).toFixed(2);
        }
      });
    }
  }

  // Distancia con MIL si hay algún DTC confirmado
  const hasConfirmed = state.storedDtcs.some((d) => d.status === "confirmed" || d.status === "permanent");
  if (hasConfirmed) {
    values["21"] = state.driveCycles * 18;
  }

  // Ajuste determinista leve por ciclo de conducción + clamp al rango físico
  for (const meta of PID_CATALOG) {
    if (values[meta.pid] !== undefined) {
      let v = values[meta.pid];
      if (meta.pid === "1F") v += state.driveCycles * 120;
      if (meta.pid === "0C" && v > 0) v += Math.round(phase * 15);
      v = Math.max(meta.min, Math.min(meta.max, v));
      values[meta.pid] = +v.toFixed(2);
    }
  }
  return values;
}

export function activateFault(state: SimState, code: string): SimState {
  const dtc = getDtcByCode(code);
  if (!dtc) return state;
  if (!dtc.vehiculos.includes(state.vehicleId)) return state;
  if (state.activeFaultCodes.includes(code)) return state;

  const nextActive = [...state.activeFaultCodes, code];
  const nextState: SimState = {
    ...state,
    activeFaultCodes: nextActive,
    protocolLog: [...state.protocolLog, `[SIM] Falla activada: ${code} (${dtc.modulo}) · ${dtc.altera.pids.join(", ")}`],
  };

  // Actualizar memoria de ECU con snapshot Freeze Frame determinista
  const pidSnapshot = computeLivePids(nextState);
  const existing = nextState.storedDtcs.find((d) => d.code === code);
  if (!existing) {
    const status = dtc.ciclos_para_confirmar <= 1 ? "confirmed" : "pending";
    nextState.storedDtcs = [
      ...nextState.storedDtcs,
      {
        code,
        module: dtc.modulo,
        status,
        cyclesSeen: 1,
        clearedWithoutRepair: false,
        freezeFrame: dtc.freeze_frame ? pidSnapshot : null,
      },
    ];
  }
  return nextState;
}

/**
 * Desactivar (reparar físicamente) la falla NO borra el DTC almacenado (Invariante 2).
 */
export function deactivateFault(state: SimState, code: string): SimState {
  if (!state.activeFaultCodes.includes(code)) return state;
  return {
    ...state,
    activeFaultCodes: state.activeFaultCodes.filter((c) => c !== code),
    protocolLog: [...state.protocolLog, `[SIM] Falla reparada/desactivada: ${code} (DTC permanece en memoria hasta borrar)`],
  };
}

export function connectVci(state: SimState): SimState {
  return {
    ...state,
    vciConnected: true,
    protocolLog: [...state.protocolLog, "[ISO 15765-4] VCI enlazado · CAN 500 kbit/s 11-bit OK"],
  };
}

export function readAutoVin(state: SimState): SimState {
  if (!state.vciConnected) return state;
  const veh = getVehicleById(state.vehicleId);
  return {
    ...state,
    vinRead: true,
    protocolLog: [...state.protocolLog, `[Modo 09 PID 02] VIN=${veh.vin} · ${veh.marca} ${veh.modelo}`],
  };
}

export function scanAllModules(state: SimState): SimState {
  if (!state.vciConnected) return state;
  const veh = getVehicleById(state.vehicleId);
  return {
    ...state,
    scannedModules: true,
    protocolLog: [...state.protocolLog, `[UDS 0x19] Escaneo de ${veh.modulos.length} módulos completado (${state.storedDtcs.length} DTC)`],
  };
}

export function advanceDriveCycle(state: SimState): SimState {
  const nextCycles = state.driveCycles + 1;
  const updatedDtcs: StoredDtc[] = [];

  for (const d of state.storedDtcs) {
    const meta = getDtcByCode(d.code);
    const isStillActive = state.activeFaultCodes.includes(d.code);
    if (isStillActive) {
      const seen = d.cyclesSeen + 1;
      const reqCycles = meta?.ciclos_para_confirmar ?? 2;
      const nextStatus = d.status === "permanent"
        ? "permanent"
        : (seen >= reqCycles ? "confirmed" : "pending");
      updatedDtcs.push({ ...d, cyclesSeen: seen, status: nextStatus });
    } else if (d.status !== "permanent") {
      // Si ya fue reparado y no está permanente, permanece hasta borrar o 3 ciclos limpios
      updatedDtcs.push(d);
    }
    // Si estaba permanente y ya fue reparado, el ciclo limpio lo limpia
  }

  // Re-detectar fallas activas que hubieran sido borradas
  for (const code of state.activeFaultCodes) {
    if (!updatedDtcs.some((d) => d.code === code)) {
      const meta = getDtcByCode(code);
      updatedDtcs.push({
        code,
        module: meta?.modulo || "ECM",
        status: "confirmed",
        cyclesSeen: 2,
        clearedWithoutRepair: false,
        freezeFrame: null,
      });
    }
  }

  return {
    ...state,
    driveCycles: nextCycles,
    storedDtcs: updatedDtcs,
    protocolLog: [...state.protocolLog, `[CICLO #${nextCycles}] Ciclo de conducción completado`],
  };
}

/**
 * Modo 04: Borrar DTCs.
 * Invariante 3: Si la falla física sigue activa, el código queda en permanente (Modo 0A)
 * y se penaliza en Modo Examen por borrar sin reparar.
 */
export function clearDtcs(state: SimState): SimState {
  if (!state.vciConnected) return state;
  const remaining: StoredDtc[] = [];
  let penaltyDelta = 0;

  for (const d of state.storedDtcs) {
    const stillActive = state.activeFaultCodes.includes(d.code);
    const meta = getDtcByCode(d.code);
    if (stillActive) {
      if (state.mode !== "practice") penaltyDelta += 15;
      if (meta?.permanente_al_borrar !== false) {
        remaining.push({
          ...d,
          status: "permanent",
          clearedWithoutRepair: true,
        });
      }
    }
  }

  return {
    ...state,
    storedDtcs: remaining,
    examPenaltyPoints: state.examPenaltyPoints + penaltyDelta,
    protocolLog: [
      ...state.protocolLog,
      remaining.length > 0
        ? `[Modo 04 -> 0A] Borrado ejecutado; ${remaining.length} DTC persiste(n) como PERMANENTE por falla activa`
        : "[Modo 04] Memoria de DTC borrada (0 códigos)",
    ],
  };
}

export function runActiveTest(state: SimState, testId: string): { state: SimState; resultText: string } {
  const isActive = state.activeFaultCodes.length > 0;
  const nextTests = state.testsExecuted.includes(testId)
    ? state.testsExecuted
    : [...state.testsExecuted, testId];

  let resultText = "Actuador responde dentro de especificación nominal.";
  if (testId === "cooling_fan" && state.activeFaultCodes.some((c) => ["P0115", "P0117", "P0118", "P0128"].includes(c))) {
    resultText = "Anomalía detectada: ventilador encendido en modo de emergencia por lectura ECT fuera de rango.";
  } else if (testId === "hv_contactor" && state.activeFaultCodes.some((c) => ["P0AA6", "P0A1C", "P0A3F"].includes(c))) {
    resultText = "Bloqueo de seguridad HV: el contactor principal rechaza cierre por falla de aislamiento/inversor.";
  } else if (isActive) {
    resultText = "Prueba completada con desviación respecto al patrón nominal (revisar DTC activos).";
  }

  return {
    state: {
      ...state,
      testsExecuted: nextTests,
      protocolLog: [...state.protocolLog, `[Prueba activa · ${testId}] ${resultText}`],
    },
    resultText,
  };
}

/**
 * Invariante 4: Todos los contadores del panel derecho se derivan del estado.
 */
export function deriveCounters(state: SimState): DerivedCounters {
  const faultyModulesSet = new Set<string>();
  for (const d of state.storedDtcs) {
    faultyModulesSet.add(d.module);
  }
  for (const code of state.activeFaultCodes) {
    const dtc = getDtcByCode(code);
    if (dtc) faultyModulesSet.add(dtc.modulo);
  }
  const milOn = state.storedDtcs.some((d) => {
    const meta = getDtcByCode(d.code);
    return (d.status === "confirmed" || d.status === "permanent") && Boolean(meta?.testigo) && meta?.testigo !== "ninguno";
  });

  return {
    activeFaultsCount: state.activeFaultCodes.length,
    storedDtcsCount: state.storedDtcs.length,
    faultyModulesCount: faultyModulesSet.size,
    faultyModules: Array.from(faultyModulesSet),
    milOn,
  };
}

/**
 * Inicia un caso de examen opaco con semilla determinista.
 */
export function startExamSession(vehicleId: string, mode: "exam_4" | "exam_10", seed: number): SimState {
  const base = createInitialState(vehicleId, mode);
  const candidates = getDtcsForVehicle(vehicleId);
  const rng = mulberry32(seed);
  const picked: DtcEntry = candidates[Math.floor(rng() * candidates.length)] || DTC_CATALOG[0];

  const withFault = activateFault(base, picked.codigo);
  return {
    ...withFault,
    examSeed: seed,
    examStartedAtMs: Date.now(),
    protocolLog: [`[EXAMEN] Caso asignado (semilla ${seed}). Diagnóstico opaco iniciado.`],
  };
}

/**
 * Califica el examen con rúbrica de 4 dimensiones (100 pts) + penalización por borrado prematuro.
 */
export function evaluateExamRubric(state: SimState, selectedDiagnosisCode: string): ExamRubricResult {
  const target = state.activeFaultCodes[0] || state.storedDtcs[0]?.code || "";
  const vciAndScan = (state.vciConnected ? 10 : 0) + (state.scannedModules ? 15 : 0); // 25
  const liveAndFreeze = (state.liveDataViewed ? 15 : 0) + (state.freezeFrameViewed ? 10 : 0); // 25
  const activeTest = state.testsExecuted.length > 0 ? 20 : 0; // 20
  const diagnosisCorrect = selectedDiagnosisCode === target ? 30 : 0; // 30

  const rawScore = vciAndScan + liveAndFreeze + activeTest + diagnosisCorrect;
  const finalScore = Math.max(0, Math.min(100, rawScore - state.examPenaltyPoints));
  const receiptSeed = (state.examSeed || 1) ^ finalScore;

  return {
    score: finalScore,
    maxScore: 100,
    passed: finalScore >= 70,
    dimensions: {
      vciAndScan,
      liveAndFreeze,
      activeTest,
      diagnosisAndOrder: diagnosisCorrect,
    },
    penalty: state.examPenaltyPoints,
    selectedDiagnosis: selectedDiagnosisCode,
    targetDiagnosis: target,
    receiptCode: `ESC-${(receiptSeed >>> 0).toString(36).toUpperCase().padStart(6, "0")}`,
  };
}
