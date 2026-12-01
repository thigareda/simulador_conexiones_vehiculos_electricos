/**
 * Didaktikos · Tracker de Uso de Simuladores (MariaDB)
 * ---------------------------------------------------------------------------
 * Registra inicio, fin, duración y métricas de cada sesión de simulador
 * mediante POST /api/v1/simulations/runs.
 */
(function () {
  "use strict";

  var activeSessions = new Map();

  function start(simCode, meta) {
    if (!simCode) return;
    activeSessions.set(simCode, {
      simCode: simCode,
      startedAtMs: Date.now(),
      startedAtIso: new Date().toISOString(),
      meta: meta || {},
      submitted: false,
    });
  }

  function finish(simCode, opts) {
    if (!simCode) return Promise.resolve(null);
    var options = opts || {};
    var session = activeSessions.get(simCode);
    var nowMs = Date.now();
    var startedAtIso = options.startedAt || (session ? session.startedAtIso : new Date(nowMs - (options.durationMs || 0)).toISOString());
    var durationMs = options.durationMs != null
      ? Math.max(0, Math.round(Number(options.durationMs)))
      : (session ? Math.max(0, nowMs - session.startedAtMs) : 0);

    if (session) {
      session.submitted = true;
    }

    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      return Promise.resolve({ ok: false, offline: true });
    }

    var payload = {
      simCode: simCode,
      runMode: options.runMode || (session && session.meta && session.meta.runMode) || "practice",
      completionStatus: options.completionStatus || "completed",
      scorePct: options.scorePct != null ? Number(options.scorePct) : 100,
      xpAwarded: options.xpAwarded != null ? Number(options.xpAwarded) : 50,
      durationMs: durationMs,
      startedAt: startedAtIso,
      metrics: options.metrics || null,
      telemetrySamples: Array.isArray(options.telemetrySamples) ? options.telemetrySamples : undefined,
    };

    return window.DidakApi.post("simulations/runs", payload).catch(function () {
      return null;
    });
  }

  window.DidakSimTracker = {
    start: start,
    finish: finish,
  };
})();
