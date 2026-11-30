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
 *   Por seguridad académica, la calificación y las respuestas correctas solo
 *   se muestran a partir de `releaseAt` (fecha de cierre para todo el grupo).
 *   Para revisar el módulo antes de esa fecha, cambia `releaseAt` por una
 *   fecha pasada en una copia local; no lo publiques así.
 */
window.EVAL_CONFIG = {
  questionCount: 10,
  secondsPerQuestion: 16,
  totalSeconds: 165,
  composition: { mc: 6, case: 2, dynamic: 2 },
  maxInfractions: 2,
  releaseAt: "2026-12-17T23:59:59-06:00",
  attemptsKey: "didaktikos.eval.attempts",
  currentKey: "didaktikos.eval.current",
  maxStoredAttempts: 30
};
