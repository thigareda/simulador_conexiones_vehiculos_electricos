export type OriginType = "G" | "E" | "C";
export type SeverityLevel = "leve" | "media" | "alta" | "segura";
export type DtcStatus = "pending" | "confirmed" | "permanent";
export type ScannerMode = "practice" | "exam_4" | "exam_10";
export type TabletScreen =
  | "home"
  | "vci"
  | "topology"
  | "dtcs"
  | "live_data"
  | "freeze_frame"
  | "active_tests"
  | "diagnosis"
  | "report";

export interface Vehicle {
  id: string;
  marca: string;
  modelo: string;
  anio: number;
  motor: string;
  combustible: string;
  combustible_label: string;
  transmision: string;
  kilometraje: string;
  protocolo: string;
  vin: string;
  vin_practica: boolean;
  modulos: string[];
  uso_didactico: string;
}

export interface DtcEntry {
  codigo: string;
  procedencia: OriginType;
  cita: string | null;
  fault_ref: string | null;
  sistema: string;
  modulo: string;
  descripcion: string;
  gravedad: SeverityLevel;
  monitor: "continuo" | "ciclo";
  freeze_frame: boolean;
  ciclos_para_confirmar: number;
  permanente_al_borrar: boolean;
  testigo: string;
  vehiculos: string[];
  altera: {
    pids: string[];
    efecto: string;
  };
}

export interface PidEntry {
  pid: string;
  nombre: string;
  bytes: number;
  formula: string;
  unit?: string;
  unidad: string;
  min: number;
  max: number;
  uso: "vivo" | "vivo+congelado";
}

export interface StoredDtc {
  code: string;
  module: string;
  status: DtcStatus;
  cyclesSeen: number;
  clearedWithoutRepair: boolean;
  freezeFrame: Record<string, number> | null;
}

export interface SimState {
  vehicleId: string;
  mode: ScannerMode;
  vciConnected: boolean;
  vinRead: boolean;
  scannedModules: boolean;
  driveCycles: number;
  /** Physical faults currently active on the vehicle */
  activeFaultCodes: string[];
  /** DTCs stored in ECU memory (survive fault repair until cleared) */
  storedDtcs: StoredDtc[];
  /** Selected PIDs for Live Data */
  selectedPids: string[];
  /** Active tests executed */
  testsExecuted: string[];
  /** Live Data samples viewed */
  liveDataViewed: boolean;
  /** Freeze frame viewed */
  freezeFrameViewed: boolean;
  /** Exam-specific opaque seed & timing */
  examSeed: number | null;
  examStartedAtMs: number | null;
  examPenaltyPoints: number;
  examSubmitted: boolean;
  examResult: ExamRubricResult | null;
  /** Protocol trace log */
  protocolLog: string[];
}

export interface DerivedCounters {
  activeFaultsCount: number;
  storedDtcsCount: number;
  faultyModulesCount: number;
  faultyModules: string[];
  milOn: boolean;
}

export interface ExamRubricResult {
  score: number;
  maxScore: 100;
  passed: boolean;
  dimensions: {
    vciAndScan: number;
    liveAndFreeze: number;
    activeTest: number;
    diagnosisAndOrder: number;
  };
  penalty: number;
  selectedDiagnosis: string;
  targetDiagnosis: string;
  receiptCode: string;
}
