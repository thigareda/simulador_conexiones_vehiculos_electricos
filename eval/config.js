/**
 * Evaluación de Electromovilidad · Configuración
 * ---------------------------------------------------------------------------
 * Ajusta aquí la composición, los tiempos y la fecha de liberación.
 *
 * LÍMITE DE TIEMPO
 *   questionCount × secondsPerQuestion = 10 × 16 = 160 s
 *   totalSeconds = 165 s (2:45) como tope duro, siempre por debajo de 3 min.
 *
 * RETROALIMENTACIÓN
 *   La calificación y las respuestas correctas se muestran de inmediato al
 *   finalizar cada intento (`releaseAt` en fecha pasada).
 */
window.EVAL_CONFIG = {
  questionCount: 10,
  secondsPerQuestion: 16,
  totalSeconds: 165,
  composition: { mc: 6, case: 2, dynamic: 2 },
  maxInfractions: 2,
  releaseAt: "2026-01-01T00:00:00-06:00",
  attemptsKey: "didaktikos.eval.attempts",
  currentKey: "didaktikos.eval.current",
  maxStoredAttempts: 30
};
