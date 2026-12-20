export interface ScopeFaultDef {
  id: string;
  name: string;
  signalIds: string[];
  linkedDtc?: string;
  linkedAmef?: string;
  description: string;
  causes: string[];
}

export const SCOPE_FAULTS: ScopeFaultDef[] = [
  {
    id: "fault_ckp",
    name: "Sensor CKP defectuoso",
    signalIds: ["ckp"],
    linkedDtc: "P0300",
    description: "Pulsos ausentes o irregulares en la rueda fónica 60-2.",
    causes: ["Entrehierro excesivo", "Diente dañado en rueda fónica", "Bobina captadora intermitente"],
  },
  {
    id: "fault_cmp",
    name: "Sensor CMP defectuoso",
    signalIds: ["cmp"],
    linkedDtc: "P0301",
    description: "Pérdida o deformación de pulsos en el sensor Hall del árbol de levas.",
    causes: ["Sensor Hall degradado", "Falso contacto en arnés de 5 V"],
  },
  {
    id: "fault_tps",
    name: "TPS / APP defectuoso",
    signalIds: ["tps", "app", "ev_app"],
    description: "Saltos bruscos, microcortes a 0 V e interrupciones en la rampa de voltaje.",
    causes: ["Pista resistiva desgastada", "Conector sulfatado", "Pérdida de masa de sensores"],
  },
  {
    id: "fault_map",
    name: "MAP defectuoso",
    signalIds: ["map"],
    description: "Señal fija pegada cerca de 5 V (fuera de rango alto).",
    causes: ["Masa del sensor abierta", "Manguera de vacío desconectada", "Transductor en corto a 5 V"],
  },
  {
    id: "fault_ect",
    name: "Sensor ECT defectuoso",
    signalIds: ["ect"],
    linkedDtc: "P0115",
    description: "Voltaje fijo cercano a 5 V indicando temperatura incoherente (-40 °C).",
    causes: ["Termistor NTC abierto", "Conector desconectado", "Cable de señal roto"],
  },
  {
    id: "fault_injector",
    name: "Inyector defectuoso",
    signalIds: ["injector"],
    linkedDtc: "P0301",
    description: "Ausencia de pulso a masa y pérdida de pico inductivo de 50 V.",
    causes: ["Bobina de inyector abierta", "Driver de ECM dañado", "Fusible de inyectores abierto"],
  },
  {
    id: "fault_coil",
    name: "Bobina de encendido defectuosa",
    signalIds: ["ignition_primary"],
    linkedDtc: "P0300",
    description: "Desaparición del pico inductivo primario tras el tiempo de dwell.",
    causes: ["Devanado primario en corto", "Transistor IGBT abierto", "Falla de alimentación +12 V"],
  },
  {
    id: "fault_current_sensor",
    name: "Sensor de corriente defectuoso",
    signalIds: ["ev_bat_curr"],
    linkedAmef: "F-013",
    description: "Lectura errática con oscilaciones de alta amplitud sin carga real.",
    causes: ["Deriva de sensor Hall", "Blindaje dañado cerca de barras de AT"],
  },
  {
    id: "fault_temp_sensor",
    name: "Sensor de temperatura EV defectuoso",
    signalIds: ["ev_bat_temp", "ev_inv_temp"],
    linkedAmef: "F-012",
    description: "Lectura fija fuera de rango en termistor NTC de batería/inversor.",
    causes: ["NTC abierto por vibración", "Humedad en conector de arnés"],
  },
  {
    id: "fault_can_loss",
    name: "Pérdida de comunicación CAN",
    signalIds: ["can_h", "can_l", "can_diff", "ev_contactor"],
    linkedDtc: "U0100",
    linkedAmef: "F-005",
    description: "Ausencia total de tramas CAN; ambas líneas permanecen en estado recesivo (2.5 V).",
    causes: ["ECU sin alimentación 12 V / masa", "Transceptor CAN dañado", "Bus desconectado"],
  },
  {
    id: "fault_can_h_short",
    name: "CAN-H en cortocircuito a masa",
    signalIds: ["can_h", "can_diff"],
    linkedAmef: "F-118",
    description: "CAN-H cae a ~0.2 V destruyendo la señal diferencial CAN.",
    causes: ["Aislante rozado contra chasis", "Agua en conector de puerta/compuerta"],
  },
  {
    id: "fault_can_l_short",
    name: "CAN-L en cortocircuito a positivo",
    signalIds: ["can_l", "can_diff"],
    linkedAmef: "F-118",
    description: "CAN-L queda fija en ~4.8 V impidiendo alcanzar estado dominante.",
    causes: ["Cortocircuito de CAN-L con cable de 5 V o 12 V"],
  },
  {
    id: "fault_emi_noise",
    name: "Ruido eléctrico / EMI superpuesto",
    signalIds: ["ckp", "tps", "can_h", "can_l", "ev_bat_curr"],
    description: "Interferencias de alta frecuencia superpuestas sobre señales analógicas y CAN.",
    causes: ["Trenzado de par CAN perdido", "Blindaje de inversor/cable AT sin masa", "Alternador con diodo abierto"],
  },
  {
    id: "fault_can_term",
    name: "Terminación CAN incorrecta (120 Ω abierta)",
    signalIds: ["can_h", "can_l", "can_diff"],
    description: "Sobreimpulso y reflexión (ringing) en cada flanco de bit por impedancia de 120 Ω en lugar de 60 Ω.",
    causes: ["Resistencia de terminación de 120 Ω abierta en ECU extrema", "Módulo terminal desconectado"],
  },
];
