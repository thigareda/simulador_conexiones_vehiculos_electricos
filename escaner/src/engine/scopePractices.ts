import type { WaveformMeasurements } from "./signalMeasurements";

export interface ScopePractice {
  id: string;
  number: number;
  title: string;
  objective: string;
  scenario: string;
  recommendedSignal: string;
  recommendedFault?: string;
  steps: string[];
  question: string;
  options: string[];
  correctOption: number;
  expectedHint: string;
  evaluateSignal: (signalId: string, m: WaveformMeasurements) => boolean;
}

export const SCOPE_PRACTICES: ScopePractice[] = [
  {
    id: "p1_ckp",
    number: 1,
    title: "Práctica 1 · Identificación de señal CKP (60-2)",
    objective: "Identificar los pulsos inductivos de la rueda fónica 60-2 y el hueco de referencia TDC.",
    scenario: "Motor en ralentí (~760 RPM). Observa la señal CKP en CH1.",
    recommendedSignal: "ckp",
    steps: [
      "Selecciona CKP en CH1.",
      "Ajusta Time/Div a 2 ms y Volt/Div a 2 V.",
      "Activa Measure y verifica la frecuencia de los dientes (> 500 Hz).",
    ],
    question: "¿Qué indica la zona plana periódica en una rueda fónica 60-2?",
    options: [
      "Los 2 dientes faltantes que marcan la referencia angular del cigüeñal",
      "Una falla grave del sensor de árbol de levas",
      "Que el alternador dejó de cargar",
    ],
    correctOption: 0,
    expectedHint: "Vpp ~6.4 V y frecuencia de dientes proporcional a RPM (760 RPM → ~760 Hz).",
    evaluateSignal: (sig, m) => sig === "ckp" && m.vpp > 3 && m.freqHz > 300,
  },
  {
    id: "p2_ckp_cmp",
    number: 2,
    title: "Práctica 2 · Comparación de señales CKP y CMP",
    objective: "Comprobar la relación de frecuencia 2:1 entre cigüeñal (CKP) y árbol de levas (CMP).",
    scenario: "Visualiza CKP en CH1 y CMP en CH2 para verificar sincronización mecánica.",
    recommendedSignal: "cmp",
    steps: [
      "Asigna CKP a CH1 y CMP a CH2.",
      "Ajusta Time/Div a 5 ms o 10 ms.",
      "Observa que el árbol de levas gira a la mitad de RPM que el cigüeñal.",
    ],
    question: "En un motor de 4 tiempos, ¿cuántas vueltas da el cigüeñal por cada vuelta del árbol de levas?",
    options: ["1 vuelta", "2 vueltas", "4 vueltas"],
    correctOption: 1,
    expectedHint: "CMP opera a la mitad de la frecuencia de giro del cigüeñal (relación 2:1).",
    evaluateSignal: (sig, m) => sig === "cmp" && m.vpp >= 4,
  },
  {
    id: "p3_tps",
    number: 3,
    title: "Práctica 3 · Diagnóstico de sensor TPS defectuoso",
    objective: "Detectar microcortes y caídas a 0 V en la pista resistiva del TPS.",
    scenario: "El cliente reporta jaloneos al acelerar. Inyecta la falla de TPS y mueve el acelerador.",
    recommendedSignal: "tps",
    recommendedFault: "fault_tps",
    steps: [
      "Selecciona TPS en CH1 y activa la falla 'TPS / APP defectuoso'.",
      "Varía el acelerador entre 20 % y 80 %.",
      "Observa las caídas intermitentes hacia 0 V.",
    ],
    question: "¿Qué indica una caída súbita a 0.05 V mientras el pedal se mantiene estable?",
    options: [
      "Interrupción o desgaste en la pista resistiva del sensor TPS",
      "Funcionamiento normal de ralentí",
      "Batería de 12 V sobrecargada",
    ],
    correctOption: 0,
    expectedHint: "Sin falla: voltaje estable (0.5–4.5 V). Con falla: caídas periódicas a ~0.05 V.",
    evaluateSignal: (sig, m) => sig === "tps" && m.vMin < 0.2,
  },
  {
    id: "p4_injector",
    number: 4,
    title: "Práctica 4 · Identificación de pulsos de inyección",
    objective: "Distinguir el tiempo de activación a masa y el pico inductivo de cierre del inyector.",
    scenario: "Mide un inyector de combustible en CH1 y varía la carga con el acelerador.",
    recommendedSignal: "injector",
    steps: [
      "Selecciona Inyector en CH1 (Volt/Div 10 V, Time/Div 2 ms).",
      "Mide el ancho del pulso negativo y observa el pico inductivo (> 40 V).",
    ],
    question: "¿Qué origina el pico positivo de ~50 V justo al terminar el pulso a masa?",
    options: [
      "La fuerza contraelectromotriz al colapsar el campo magnético de la bobina del inyector",
      "Un cortocircuito directo con la batería de alto voltaje",
      "El pulso de encendido de la bujía",
    ],
    correctOption: 0,
    expectedHint: "Nivel base ~13.8 V, caída a ~0.2 V durante la inyección y pico inductivo > 40 V.",
    evaluateSignal: (sig, m) => sig === "injector" && m.vMax > 30,
  },
  {
    id: "p5_pwm",
    number: 5,
    title: "Práctica 5 · Análisis de señal PWM del inversor EV",
    objective: "Medir frecuencia fija y variación de ciclo de trabajo (Duty Cycle) al acelerar.",
    scenario: "Vehículo eléctrico NEV: observa la señal PWM de puerta IGBT en CH1.",
    recommendedSignal: "ev_pwm_inv",
    steps: [
      "Selecciona EV · PWM puerta inversor IGBT en CH1 (Time/Div 0.05 ms).",
      "Cambia el acelerador de 20 % a 80 % y observa el Duty Cycle en Measure.",
    ],
    question: "Al aumentar la demanda de par con el acelerador en una señal PWM, ¿qué parámetro cambia?",
    options: [
      "El ciclo de trabajo (Duty Cycle %)",
      "El voltaje pico de la batería de 12 V",
      "La resistencia de terminación CAN",
    ],
    correctOption: 0,
    expectedHint: "Frecuencia ~10 kHz, amplitud ~15 V, Duty Cycle proporcional al acelerador.",
    evaluateSignal: (sig, m) => sig === "ev_pwm_inv" && m.freqHz > 5000 && m.dutyCyclePct > 15,
  },
  {
    id: "p6_can_phys",
    number: 6,
    title: "Práctica 6 · Interpretación eléctrica de CAN-H y CAN-L",
    objective: "Comprobar los niveles dominante (3.5 V / 1.5 V) y recesivo (2.5 V / 2.5 V).",
    scenario: "Conecta CH1 a CAN-H, CH2 a CAN-L y CH3 a CAN Diferencial a 500 kbps.",
    recommendedSignal: "can_h",
    steps: [
      "Asigna CAN-H a CH1, CAN-L a CH2 y CAN-Diff a CH3.",
      "Ajusta Time/Div a 0.02 ms (20 µs) y mide Vpp y diferencial.",
    ],
    question: "¿Cuál es la tensión diferencial nominal (CAN-H − CAN-L) en estado dominante?",
    options: ["0.0 V", "2.0 V", "12.0 V"],
    correctOption: 1,
    expectedHint: "CAN-H oscila entre 2.5 V y 3.5 V; CAN-L entre 2.5 V y 1.5 V (ΔV = 2.0 V).",
    evaluateSignal: (sig, m) => sig === "can_h" && m.vMax >= 3.3 && m.vMin >= 2.3,
  },
  {
    id: "p7_can_decode",
    number: 7,
    title: "Práctica 7 · Decodificación de mensajes CAN NEV",
    objective: "Relacionar los bytes hexadecimales de tramas didácticas con variables físicas (SOC, RPM, V_pack).",
    scenario: "Abre el Analizador CAN y observa las tramas 0x100, 0x102 y 0x200 mientras cambias el acelerador.",
    recommendedSignal: "can_diff",
    steps: [
      "Abre la pestaña Analizador CAN.",
      "Selecciona la trama 0x300 (acelerador) o 0x200 (RPM) y verifica su decodificación.",
    ],
    question: "¿Qué diferencia hay entre la señal eléctrica CAN y un mensaje decodificado?",
    options: [
      "La forma de onda muestra niveles dominantes/recesivos; los valores físicos se decodifican de los bytes de datos",
      "Cada sensor transmite un voltaje analógico continuo por CAN-H",
      "No hay diferencia",
    ],
    correctOption: 0,
    expectedHint: "Señal diferencial de 2.0 Vpp y tramas decodificadas coherentes con SimState.",
    evaluateSignal: (sig, m) => sig === "can_diff" && m.vMax >= 1.8,
  },
  {
    id: "p8_ev_vi",
    number: 8,
    title: "Práctica 8 · Análisis de voltaje y corriente de batería EV",
    objective: "Medir tensión de pack (sonda 100:1) y corriente de tracción (pinza Hall) bajo carga.",
    scenario: "En el BYD e5, compara tensión de batería (CH1) y corriente (CH2) al acelerar.",
    recommendedSignal: "ev_bat_volt",
    steps: [
      "Selecciona EV · Tensión pack (100:1) en CH1 y EV · Corriente pack (Hall) en CH2.",
      "Aumenta el acelerador y observa el incremento de corriente.",
    ],
    question: "Si la sonda atenuada 100:1 marca 3.85 V en pantalla, ¿cuál es la tensión real del pack?",
    options: ["38.5 V", "385 V", "3.85 V"],
    correctOption: 1,
    expectedHint: "Con atenuación 100:1, 3.8–4.0 V en pantalla equivalen a 380–400 V de pack.",
    evaluateSignal: (sig, m) => sig === "ev_bat_volt" && m.vAvg >= 3.0,
  },
  {
    id: "p9_can_loss",
    number: 9,
    title: "Práctica 9 · Diagnóstico de pérdida de comunicación CAN",
    objective: "Reconocer un bus en silencio (recesivo fijo a 2.5 V) y ausencia de tramas.",
    scenario: "Activa la falla 'Pérdida de comunicación CAN' y comprueba tanto el osciloscopio como la tabla CAN.",
    recommendedSignal: "can_diff",
    recommendedFault: "fault_can_loss",
    steps: [
      "Activa la falla 'Pérdida de comunicación CAN'.",
      "Observa que CAN-Diff cae a 0 Vpp y la tabla de mensajes queda vacía.",
    ],
    question: "¿Qué indica una señal CAN-Diff plana en 0 V con CAN-H y CAN-L fijas en 2.5 V?",
    options: [
      "Bus en reposo o pérdida total de transmisión de las ECUs",
      "Cortocircuito directo a 12 V",
      "Aumento de velocidad a 1 Mbps",
    ],
    correctOption: 0,
    expectedHint: "Con pérdida CAN activa, CAN-Diff tiene Vpp ≈ 0 V.",
    evaluateSignal: (sig, m) => sig === "can_diff" && m.vpp < 0.1,
  },
  {
    id: "p10_emi_noise",
    number: 10,
    title: "Práctica 10 · Identificación de ruido e interferencias EMI",
    objective: "Detectar ruido de alta frecuencia superpuesto sobre señales de sensores o bus CAN.",
    scenario: "Activa 'Ruido eléctrico / EMI superpuesto' sobre la señal TPS o CAN-H y mide su Vpp.",
    recommendedSignal: "tps",
    recommendedFault: "fault_emi_noise",
    steps: [
      "Activa la falla 'Ruido eléctrico / EMI superpuesto'.",
      "Observa el rizado de alta frecuencia sobre una señal DC estable como TPS o 5 V.",
    ],
    question: "¿Cuál es una causa típica de ruido EMI sobre líneas CAN o sensores en un EV?",
    options: [
      "Pérdida de trenzado del par CAN o blindaje de cableado de alta tensión sin masa",
      "Neumáticos con baja presión",
      "Nivel alto de líquido limpiaparabrisas",
    ],
    correctOption: 0,
    expectedHint: "El ruido EMI eleva el Vpp de una señal estable (> 0.6 Vpp).",
    evaluateSignal: (sig, m) => (sig === "tps" || sig === "ev_5v" || sig === "can_h") && m.vpp > 0.6,
  },
];
