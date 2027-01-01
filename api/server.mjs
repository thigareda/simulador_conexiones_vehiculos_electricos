// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos & Simulador de Electromovilidad — Servidor API REST (/api/v1/*)
 * Conectado a MariaDB 12.3.4 (base `simulador`) con Node.js 22 Zero-Dependency.
 */
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import { MariaPool } from "./lib/mariadb-client.mjs";
import {
  getConcepts as getEvalConcepts,
  getBankStats as getEvalBankStats,
  generateExamQuestions,
  sanitizeQuestionsForClient,
} from "./lib/eval-bank.mjs";
import {
  loadBankV2,
  composeExamV2,
  sanitizeV2,
  gradeQuestionV2,
  gradeAttemptV2,
  normalizeMediaPathV2,
} from "./lib/eval-bank-v2.mjs";
import { handleTeacherRoutes } from "./lib/teacher-routes.mjs";
import { handlePilotoRoutes } from "./lib/piloto-routes.mjs";
import { handleDiagRoutes } from "./lib/diag-routes.mjs";
import { handleAreasRoutes } from "./lib/areas-routes.mjs";
import { handleIoTRoutes } from "./lib/iot-routes.mjs";
import { handleFeedbackRoutes } from "./lib/feedback-routes.mjs";
import { handleStatsRoutes } from "./lib/stats-routes.mjs";
import { verifyGoogleIdToken } from "./lib/google-oauth.mjs";
import {
  hashPassword,
  verifyPassword,
  verifyPasswordDummy,
  sha256Hex,
  randomTokenHex,
  serializeSessionCookie,
  clearSessionCookie,
  getClientIp,
  verifyCsrfAndOrigin,
  RateLimiter,
  authenticateRequest,
  hasPermission,
  hasRole,
  safeNextPath,
  applyToursPatch,
  MAX_EXTRA_UI_SETTINGS_BYTES,
} from "./lib/security.mjs";

const PORT = Number(process.env.APP_PORT || 4000);
const HOST = process.env.APP_HOST || "127.0.0.1";
const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "ddk_sid";
const SESSION_TTL = Number(process.env.SESSION_TTL_SECONDS || 86400);
const GOOGLE_OAUTH_CLIENT_ID = String(process.env.GOOGLE_OAUTH_CLIENT_ID || "").trim();
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "https://didaktikos.com.mx,https://www.didaktikos.com.mx,http://127.0.0.1:4000,http://localhost:4000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const db = new MariaPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "simulador_app",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "simulador",
  poolMax: Number(process.env.DB_POOL_MAX || 12),
});

const loginLimiter = new RateLimiter(12, 60_000);
const loginAccountLimiter = new RateLimiter(10, 60_000);
const registerLimiter = new RateLimiter(8, 60_000);
const simRunLimiter = new RateLimiter(20, 60_000);
const evalAttemptLimiter = new RateLimiter(10, 300_000);
const interestLimiter = new RateLimiter(6, 600_000);
const iotCompileLimiter = new RateLimiter(8, 60_000);
const feedbackLimiter = new RateLimiter(5, 300_000);
const statsLimiter = new RateLimiter(10, 60_000);
const apiLimiter = new RateLimiter(120, 60_000);

// Carga segura del banco v2 al iniciar (degrada a v1 si falla)
const HERE_DIR = path.dirname(fileURLToPath(import.meta.url));
let BANK_V2 = null;
try {
  BANK_V2 = loadBankV2(path.resolve(HERE_DIR, "../Conocimiento acumulado/banco_preguntas.json"));
  console.log(`[didaktikos-api] Banco v2 cargado: ${BANK_V2.total_reactivos} reactivos`);
} catch (err) {
  console.error("[didaktikos-api] Banco v2 no disponible (degradando a v1):", err.message);
  BANK_V2 = null;
}

async function isEvalV2Enabled(dbPool, authUser) {
  if (!BANK_V2) return false;
  try {
    const flag = await dbPool.queryOne(
      "SELECT is_enabled, rollout_rules_json FROM feature_flags WHERE flag_key = 'eval_banco_v2' LIMIT 1"
    );
    if (!flag || !Number(flag.is_enabled)) return false;
    const rules = parseJsonSafe(flag.rollout_rules_json, null);
    if (!rules || typeof rules !== "object") return true;
    if (Array.isArray(rules.usuarios) && rules.usuarios.length > 0 && authUser) {
      if (rules.usuarios.includes(authUser.userId) || rules.usuarios.includes(authUser.username)) {
        return true;
      }
      if (!rules.porcentaje) return false;
    }
    if (Array.isArray(rules.instituciones) && rules.instituciones.length > 0 && authUser) {
      const roleRow = await dbPool.queryOne(
        "SELECT institution_id FROM user_roles WHERE user_id = ? AND is_active = 1 LIMIT 1",
        [authUser.userId]
      );
      if (roleRow && rules.instituciones.includes(Number(roleRow.institution_id))) return true;
      if (!rules.porcentaje) return false;
    }
    if (typeof rules.porcentaje === "number" && rules.porcentaje > 0 && rules.porcentaje < 100 && authUser) {
      return (Number(authUser.userId) % 100) < rules.porcentaje;
    }
    return true;
  } catch {
    return false;
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 1048576) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error("Payload too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        resolve(parsed && typeof parsed === "object" ? parsed : {});
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { statusCode: 400 }));
      }
    });
    req.on("error", (err) => reject(err));
  });
}

function isHttpsRequest(req) {
  return req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production";
}

function parseUtcDateMs(val) {
  if (!val) return NaN;
  if (val instanceof Date) return val.getTime();
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(s) && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
    return Date.parse(s.replace(" ", "T") + "Z");
  }
  return Date.parse(s);
}

function toUtcIso(val) {
  const ms = parseUtcDateMs(val);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

function parseJsonSafe(raw, fallback) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
}

async function loadFrozenAttemptQuestions(dbOrTx, attemptId) {
  const rows = await dbOrTx.query(
    `SELECT question_order, item_kind, question_type, module_number, question_code, frozen_prompt_es,
            media_path, frozen_options_json, payload_json, dynamic_params_json,
            correct_option_index, correct_indices_json, selected_option_index, selected_indices_json,
            is_correct, score_partial
     FROM eval_attempt_answers
     WHERE attempt_id = ?
     ORDER BY question_order ASC`,
    [attemptId]
  );
  return rows.map((r) => {
    const opts = parseJsonSafe(r.frozen_options_json, []);
    const meta = parseJsonSafe(r.dynamic_params_json, {});
    const payload = parseJsonSafe(r.payload_json, null);
    const correctIndices = parseJsonSafe(r.correct_indices_json, null);
    const selectedIndices = parseJsonSafe(r.selected_indices_json, null);
    const tipo = r.question_type || null;

    const base = {
      order: Number(r.question_order),
      id: r.question_code || `q-${r.question_order}`,
      kind: r.item_kind || "mc",
      tipo,
      dificultad: payload?.dificultad || "intermedia",
      module: r.module_number != null ? Number(r.module_number) : null,
      prompt: r.frozen_prompt_es || "",
      enunciado: r.frozen_prompt_es || "",
      imagen: r.media_path || null,
      imagen_alt: payload?.alt || "",
      alt: payload?.alt || "",
      options: Array.isArray(opts) ? opts : [],
      opciones: Array.isArray(opts) ? opts : [],
      correctIndex: Number(r.correct_option_index),
      correctIndices,
      respuesta_correcta: correctIndices,
      selectedIndex: r.selected_option_index != null ? Number(r.selected_option_index) : null,
      selectedIndices,
      isCorrect: Boolean(r.is_correct),
      scorePartial: r.score_partial != null ? Number(r.score_partial) : (r.is_correct ? 1 : 0),
      explanation: meta?.explanation || payload?.feedback || "",
      feedback: payload?.feedback || meta?.explanation || "",
      source: meta?.source || payload?.fuente || "",
      fuente: payload?.fuente || meta?.source || "",
      payload,
    };

    if (tipo === "multiple_choice" || tipo === "negative_choice") {
      base.clave = new Set(Array.isArray(correctIndices) ? correctIndices.map(Number) : []);
    } else if (tipo === "matching_columns" && payload) {
      base.columna_izquierda = payload.columna_izquierda || [];
      base.columna_derecha = payload.columna_derecha || [];
    } else if (tipo === "image_hotspot" && payload) {
      base.imagen_ancho = payload.imagen_ancho;
      base.imagen_alto = payload.imagen_alto;
      base.zona_correcta = payload.zona_correcta;
      base.tolerancia = payload.tolerancia || 0;
    } else if (tipo === "scenario_branching" && payload) {
      base.contexto = payload.contexto || "";
      base.decisiones = payload.decisiones || [];
      base.consecuencias = payload.consecuencias || {};
      base.optima = payload.optima || "";
    }
    return base;
  });
}

async function finalizeAttemptServerSide(dbPool, { attempt, authUser, submittedAnswers = null, extraInfractions = 0, clientInvalidated = false, reason = "submitted" }) {
  const frozen = await loadFrozenAttemptQuestions(dbPool, attempt.id);
  const totalQ = frozen.length || Number(attempt.total_questions || 10);
  const infractions = Math.max(Number(attempt.infractions_count || 0), extraInfractions);
  const invalidated = Boolean(clientInvalidated) || infractions >= Number(attempt.max_infractions || 2) || reason === "violation";
  const deadlineMs = parseUtcDateMs(attempt.deadline_at);
  const pastDeadline = Number.isFinite(deadlineMs) && Date.now() > deadlineMs + 45_000;
  const finalStatus = invalidated
    ? "voided_by_infractions"
    : ((reason === "timeout" || pastDeadline) ? "timed_out" : "submitted");

  const isV2 = attempt.bank_version === "2.0" || frozen.some((q) => Boolean(q.tipo));

  let correctCount = 0;
  let totalPartial = 0;
  let autoScorePct = 0;

  if (isV2) {
    const resolvedAnswers = frozen.map((q, idx) => {
      if (Array.isArray(submittedAnswers) && idx < submittedAnswers.length && submittedAnswers[idx] !== undefined && submittedAnswers[idx] !== null) {
        return submittedAnswers[idx];
      }
      return q.selectedIndices !== null && q.selectedIndices !== undefined ? q.selectedIndices : null;
    });
    const resV2 = gradeAttemptV2(frozen, resolvedAnswers);
    correctCount = resV2.correctasPlenas;
    totalPartial = Number(resV2.total.toFixed(3));
    autoScorePct = invalidated || totalQ === 0 ? 0 : resV2.pct;

    await dbPool.withTransaction(async (tx) => {
      await tx.query(
        `UPDATE eval_attempts
         SET status = ?, current_question_index = ?, total_questions = ?, correct_count = ?,
             score_partial = ?, infractions_count = GREATEST(infractions_count, ?),
             auto_score_pct = ?, finished_at = UTC_TIMESTAMP(3)
         WHERE id = ?`,
        [finalStatus, totalQ, totalQ, correctCount, totalPartial, infractions, autoScorePct, attempt.id]
      );
      for (let i = 0; i < frozen.length; i++) {
        const q = frozen[i];
        const det = resV2.detalle[i];
        const ansVal = resolvedAnswers[i];
        await tx.query(
          `UPDATE eval_attempt_answers
           SET selected_indices_json = ?, is_correct = ?, score_partial = ?,
               answered_at = COALESCE(answered_at, UTC_TIMESTAMP(3))
           WHERE attempt_id = ? AND question_order = ?`,
          [JSON.stringify(ansVal ?? null), det.score === 1 ? 1 : 0, Number(det.score.toFixed(4)), attempt.id, q.order]
        );
      }
      if (!invalidated && autoScorePct >= 70 && authUser) {
        const xp = Math.round(autoScorePct * 3);
        await tx.query(
          `INSERT INTO gamification_xp_ledger (user_id, source_type, reference_id, xp_delta, coins_delta, reason_es)
           VALUES (?, 'exam_completed', ?, ?, ?, ?)`,
          [authUser.userId, attempt.id, xp, Math.round(xp / 5), `Evaluación v2 ${attempt.attempt_code} completada (${autoScorePct}%)`]
        );
        await tx.query(
          `UPDATE user_gamification_state SET total_xp_points = total_xp_points + ?, spendable_coins = spendable_coins + ? WHERE user_id = ?`,
          [xp, Math.round(xp / 5), authUser.userId]
        );
      }
    });
    return { finalStatus, totalQ, correctCount, totalPartial, infractions, invalidated, autoScorePct };
  }

  const graded = frozen.map((q, idx) => {
    let chosen = q.selectedIndex;
    if (Array.isArray(submittedAnswers) && idx < submittedAnswers.length) {
      const cand = submittedAnswers[idx];
      if (cand === null || cand === undefined) {
        if (chosen === null) chosen = null;
      } else {
        const num = Number(cand);
        if (Number.isInteger(num) && num >= 0 && num < (q.options.length || 4)) {
          chosen = num;
        }
      }
    }
    const isCorr = chosen !== null && chosen === q.correctIndex ? 1 : 0;
    if (isCorr) correctCount++;
    return { order: q.order, chosen, isCorr };
  });

  autoScorePct = invalidated || totalQ === 0 ? 0 : Number(((correctCount / totalQ) * 100).toFixed(2));

  await dbPool.withTransaction(async (tx) => {
    await tx.query(
      `UPDATE eval_attempts
       SET status = ?, current_question_index = ?, total_questions = ?, correct_count = ?,
           infractions_count = GREATEST(infractions_count, ?), auto_score_pct = ?, finished_at = UTC_TIMESTAMP(3)
       WHERE id = ?`,
      [finalStatus, totalQ, totalQ, correctCount, infractions, autoScorePct, attempt.id]
    );
    for (const g of graded) {
      await tx.query(
        `UPDATE eval_attempt_answers
         SET selected_option_index = ?, is_correct = ?, answered_at = COALESCE(answered_at, UTC_TIMESTAMP(3))
         WHERE attempt_id = ? AND question_order = ?`,
        [g.chosen, g.isCorr, attempt.id, g.order]
      );
    }
    if (!invalidated && autoScorePct >= 70 && authUser) {
      const xp = Math.round(autoScorePct * 3);
      await tx.query(
        `INSERT INTO gamification_xp_ledger (user_id, source_type, reference_id, xp_delta, coins_delta, reason_es)
         VALUES (?, 'exam_completed', ?, ?, ?, ?)`,
        [authUser.userId, attempt.id, xp, Math.round(xp / 5), `Evaluación ${attempt.attempt_code} completada (${autoScorePct}%)`]
      );
      await tx.query(
        `UPDATE user_gamification_state SET total_xp_points = total_xp_points + ?, spendable_coins = spendable_coins + ? WHERE user_id = ?`,
        [xp, Math.round(xp / 5), authUser.userId]
      );
    }
  });

  return { finalStatus, totalQ, correctCount, infractions, invalidated, autoScorePct };
}

async function writeAuditLog(conn, { actorUserId, actorRoleCode, actionCode, targetTable, targetRecordId, beforeState, afterState, req }) {
  await conn.query(
    `INSERT INTO audit_logs (actor_user_id, actor_role_code, action_code, target_table, target_record_id, before_state_json, after_state_json, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      actorUserId || null,
      actorRoleCode || null,
      actionCode,
      targetTable,
      String(targetRecordId),
      beforeState ? JSON.stringify(beforeState) : null,
      afterState ? JSON.stringify(afterState) : null,
      getClientIp(req),
      String(req.headers["user-agent"] || "").slice(0, 255),
    ]
  );
}

async function buildUserEnvelope(user) {
  const gam = await db.queryOne(
    `SELECT ugs.current_level, ugs.total_xp_points, ugs.spendable_coins, ugs.current_streak_days,
            gr.rank_code, gr.name_es AS rank_name_es, gr.name_en AS rank_name_en, gr.name_zh AS rank_name_zh,
            gr.theme_code, gr.accent_hex, gr.shield_svg_path
     FROM user_gamification_state ugs
     JOIN gamification_ranks gr ON gr.id = ugs.current_rank_id
     WHERE ugs.user_id = ?`,
    [user.userId]
  );
  return {
    publicId: user.publicId,
    username: user.username,
    displayName: user.displayName,
    email: user.email,
    avatarUrl: user.avatarUrl,
    matricula: user.matricula,
    academicTitle: user.academicTitle,
    primaryRole: user.primaryRole,
    roles: user.roles,
    permissions: user.permissions,
    preferences: user.preferences,
    gamification: gam || {
      current_level: 1,
      total_xp_points: 0,
      spendable_coins: 0,
      current_streak_days: 1,
      rank_code: "novato",
      rank_name_es: "Novato",
      theme_code: "sky",
      accent_hex: "#7CDBD5",
      shield_svg_path: "web/vendor/didaktikos/assets/svg/simbolos/escudo-novato.svg",
    },
  };
}

// =============================================================================
// ROUTER PRINCIPAL
// =============================================================================
async function isDeferredReleaseGateEnabled(db) {
  const row = await db.queryOne("SELECT is_enabled FROM feature_flags WHERE flag_key = 'eval.deferred_release_gate' LIMIT 1");
  return row ? Boolean(row.is_enabled) : false;
}

function isReleaseDateReached(releaseAtValue) {
  const releaseMs = parseUtcDateMs(releaseAtValue);
  return Number.isFinite(releaseMs) && releaseMs <= Date.now();
}

const server = http.createServer(async (req, res) => {
  const ip = getClientIp(req);
  if (!apiLimiter.check(ip)) {
    return sendJson(res, 429, { ok: false, error: "rate_limited" });
  }

  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const path = reqUrl.pathname;
  const method = (req.method || "GET").toUpperCase();

  if (method === "OPTIONS") {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.length > 0 && !ALLOWED_ORIGINS.includes(origin)) {
      return sendJson(res, 403, { ok: false, error: "origin_rejected" });
    }
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Didaktikos-CSRF",
    });
    return res.end();
  }

  if (!verifyCsrfAndOrigin(req, ALLOWED_ORIGINS)) {
    return sendJson(res, 403, { ok: false, error: "csrf_or_origin_rejected" });
  }

  try {
    // -------------------------------------------------------------------------
    // 1. HEALTH & BOOTSTRAP
    // -------------------------------------------------------------------------
    if (method === "GET" && path === "/api/v1/health") {
      const dbVer = await db.queryOne("SELECT VERSION() AS version");
      const flags = await db.query("SELECT flag_key, is_enabled FROM feature_flags ORDER BY flag_key");
      return sendJson(res, 200, {
        ok: true,
        service: "didaktikos-api",
        mariadb: dbVer?.version || "unknown",
        timestampUtc: new Date().toISOString(),
        featureFlags: Object.fromEntries(flags.map((f) => [f.flag_key, Boolean(f.is_enabled)])),
      });
    }

    // -------------------------------------------------------------------------
    // 2. AUTENTICACIÓN Y SESIONES (Módulo 1)
    // -------------------------------------------------------------------------
    if (method === "GET" && path === "/api/v1/auth/config") {
      return sendJson(res, 200, {
        ok: true,
        google: {
          enabled: Boolean(GOOGLE_OAUTH_CLIENT_ID),
          clientId: GOOGLE_OAUTH_CLIENT_ID || null,
        },
      });
    }

    if (method === "POST" && path === "/api/v1/auth/google") {
      if (!loginLimiter.check(`login:${ip}`)) {
        return sendJson(res, 429, { ok: false, code: "rate_limited", error: "Demasiados intentos; espera un minuto." });
      }
      if (!GOOGLE_OAUTH_CLIENT_ID) {
        return sendJson(res, 503, { ok: false, code: "google_not_configured", error: "Google OAuth no está configurado en el servidor." });
      }

      const body = await readJsonBody(req);
      const credential = String(body.credential || body.idToken || "").trim();
      const nextPath = safeNextPath(body.next);
      if (!credential) {
        return sendJson(res, 400, { ok: false, code: "missing_credential", error: "Falta la credencial de Google." });
      }

      let googleProfile;
      try {
        googleProfile = await verifyGoogleIdToken(credential, GOOGLE_OAUTH_CLIENT_ID);
      } catch (err) {
        await db.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent, failure_code)
           VALUES (NULL, ?, 'login_failed', 'google', ?, ?, ?, ?)`,
          [
            "google_oauth",
            nextPath,
            ip,
            String(req.headers["user-agent"] || "").slice(0, 255),
            String(err?.message || "invalid_google_token").slice(0, 60),
          ]
        );
        return sendJson(res, 401, {
          ok: false,
          code: "invalid_google_token",
          error: "No se pudo verificar la cuenta de Google en el servidor.",
        });
      }

      const rawToken = randomTokenHex(32);
      const tokenHash = sha256Hex(rawToken);
      const sessionUuid = crypto.randomUUID();
      let isNewUser = false;
      let accountBlocked = null;
      let resolvedUsername = "";

      await db.withTransaction(async (tx) => {
        const oauthRow = await tx.queryOne(
          `SELECT o.id AS oauth_id, o.user_id, u.username, u.email, u.account_status, u.deleted_at, u.primary_role_hint
             FROM user_oauth_identities o
             JOIN users u ON u.id = o.user_id
            WHERE o.provider = 'google' AND o.provider_subject_id = ?
            LIMIT 1`,
          [googleProfile.sub]
        );

        let userId = null;

        if (oauthRow) {
          if (oauthRow.deleted_at || oauthRow.account_status !== "active") {
            accountBlocked = oauthRow.account_status || "suspended";
            return;
          }
          userId = oauthRow.user_id;
          resolvedUsername = oauthRow.username;

          await tx.query(
            `UPDATE user_oauth_identities
                SET provider_email = ?, avatar_picture_url = ?, raw_profile_json = ?, last_authenticated_at = UTC_TIMESTAMP(3)
              WHERE id = ?`,
            [
              googleProfile.email,
              googleProfile.picture,
              JSON.stringify(googleProfile.rawPayload),
              oauthRow.oauth_id,
            ]
          );
          await tx.query(
            `UPDATE users
                SET last_login_at = UTC_TIMESTAMP(3),
                    email_verified_at = COALESCE(email_verified_at, UTC_TIMESTAMP(3))
              WHERE id = ?`,
            [userId]
          );
        } else {
          const existingByEmail = await tx.queryOne(
            `SELECT id, username, account_status, deleted_at
               FROM users
              WHERE LOWER(email) = ? AND deleted_at IS NULL
              LIMIT 1`,
            [googleProfile.email]
          );

          if (existingByEmail) {
            if (existingByEmail.account_status !== "active") {
              accountBlocked = existingByEmail.account_status || "suspended";
              return;
            }
            userId = existingByEmail.id;
            resolvedUsername = existingByEmail.username;

            await tx.query(
              `INSERT INTO user_oauth_identities (user_id, provider, provider_subject_id, provider_email, avatar_picture_url, raw_profile_json, last_authenticated_at)
               VALUES (?, 'google', ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
              [
                userId,
                googleProfile.sub,
                googleProfile.email,
                googleProfile.picture,
                JSON.stringify(googleProfile.rawPayload),
              ]
            );
            await tx.query(
              `UPDATE users
                  SET last_login_at = UTC_TIMESTAMP(3),
                      email_verified_at = COALESCE(email_verified_at, UTC_TIMESTAMP(3))
                WHERE id = ?`,
              [userId]
            );
          } else {
            isNewUser = true;
            let baseUser = String(googleProfile.email.split("@")[0] || "usuario")
              .toLowerCase()
              .replace(/[^a-z0-9._-]+/g, ".")
              .replace(/^[._-]+|[._-]+$/g, "")
              .slice(0, 24);
            if (baseUser.length < 3) baseUser = `usr.${baseUser || "google"}`;

            let candidate = baseUser;
            for (let attempt = 0; attempt < 8; attempt++) {
              const dup = await tx.queryOne(
                "SELECT id FROM users WHERE LOWER(username) = ? LIMIT 1",
                [candidate]
              );
              if (!dup) break;
              const suffix = crypto.randomInt(100, 9999);
              candidate = `${baseUser.slice(0, 27)}.${suffix}`;
            }
            resolvedUsername = candidate;

            const publicId = crypto.randomUUID();
            const studentRole = await tx.queryOne("SELECT id FROM roles WHERE code = 'alumno' LIMIT 1");
            const noviceRank = await tx.queryOne("SELECT id FROM gamification_ranks WHERE rank_code = 'novato' LIMIT 1");

            const insUser = await tx.query(
              `INSERT INTO users (public_id, username, email, password_hash, password_algo, primary_role_hint, account_status, email_verified_at, last_login_at)
               VALUES (?, ?, ?, NULL, 'external_only', 'alumno', 'active', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))`,
              [publicId, resolvedUsername, googleProfile.email]
            );
            userId = insUser.insertId;

            await tx.query(
              `INSERT INTO user_profiles (user_id, display_name, first_name, last_name, second_last_name, avatar_url)
               VALUES (?, ?, ?, ?, ?, COALESCE(?, 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png'))`,
              [
                userId,
                googleProfile.fullName,
                googleProfile.firstName,
                googleProfile.lastName,
                googleProfile.secondLastName,
                googleProfile.picture,
              ]
            );
            await tx.query(
              `INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled)
               VALUES (?, 'es', 'sky', 1, 1)`,
              [userId]
            );
            if (studentRole) {
              await tx.query(
                `INSERT INTO user_roles (user_id, role_id, assignment_note, is_active)
                 VALUES (?, ?, 'Auto-registro Google OAuth', 1)`,
                [userId, studentRole.id]
              );
            }
            if (noviceRank) {
              await tx.query(
                `INSERT INTO user_gamification_state (user_id, current_rank_id, current_level, total_xp_points, spendable_coins, current_streak_days, best_streak_days, last_activity_date)
                 VALUES (?, ?, 1, 0, 0, 1, 1, UTC_DATE())`,
                [userId, noviceRank.id]
              );
            }
            await tx.query(
              `INSERT INTO user_oauth_identities (user_id, provider, provider_subject_id, provider_email, avatar_picture_url, raw_profile_json, last_authenticated_at)
               VALUES (?, 'google', ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
              [
                userId,
                googleProfile.sub,
                googleProfile.email,
                googleProfile.picture,
                JSON.stringify(googleProfile.rawPayload),
              ]
            );
            await writeAuditLog(tx, {
              actorUserId: userId,
              actorRoleCode: "alumno",
              actionCode: "USER_REGISTERED_GOOGLE",
              targetTable: "users",
              targetRecordId: userId,
              beforeState: null,
              afterState: { username: resolvedUsername, email: googleProfile.email, provider: "google", role: "alumno" },
              req,
            });
          }
        }

        await tx.query(
          `INSERT INTO user_sessions (session_token_id, user_id, token_sha256, auth_method, ip_address, user_agent, next_redirect_path, expires_at)
           VALUES (?, ?, ?, 'google_oauth', ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))`,
          [sessionUuid, userId, tokenHash, ip, String(req.headers["user-agent"] || "").slice(0, 255), nextPath, SESSION_TTL]
        );
        await tx.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent)
           VALUES (?, ?, 'oauth_login', 'google', ?, ?, ?)`,
          [userId, resolvedUsername, nextPath, ip, String(req.headers["user-agent"] || "").slice(0, 255)]
        );
      });

      if (accountBlocked) {
        return sendJson(res, 403, { ok: false, code: "account_inactive", error: "La cuenta está suspendida o inactiva." });
      }

      const fakeReq = { headers: { cookie: `${COOKIE_NAME}=${rawToken}` } };
      const authUser = await authenticateRequest(fakeReq, db, COOKIE_NAME);
      const envelope = await buildUserEnvelope(authUser);

      return sendJson(
        res,
        isNewUser ? 201 : 200,
        { ok: true, isNewUser, user: envelope },
        { "Set-Cookie": serializeSessionCookie(COOKIE_NAME, rawToken, SESSION_TTL, isHttpsRequest(req)) }
      );
    }

    if (method === "POST" && path === "/api/v1/auth/login") {
      if (!loginLimiter.check(`login:${ip}`)) {
        return sendJson(res, 429, { ok: false, code: "rate_limited", error: "Demasiados intentos; espera un minuto." });
      }
      const body = await readJsonBody(req);
      const usernameInput = String(body.username || body.user || "").trim().toLowerCase().slice(0, 120);
      const passwordInput = String(body.password || "");
      const nextPath = safeNextPath(body.next);

      if (!usernameInput || !passwordInput || passwordInput.length > 256) {
        return sendJson(res, 400, { ok: false, code: "empty" });
      }
      if (!loginAccountLimiter.check(`acct:${usernameInput}`)) {
        return sendJson(res, 429, { ok: false, code: "rate_limited", error: "Demasiados intentos; espera un minuto." });
      }

      const userRow = await db.queryOne(
        `SELECT id, public_id, username, email, password_hash, password_algo, account_status,
                failed_login_attempts, locked_until
         FROM users
         WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND deleted_at IS NULL
         LIMIT 1`,
        [usernameInput, usernameInput]
      );

      if (!userRow || userRow.account_status !== "active") {
        verifyPasswordDummy(passwordInput);
        await db.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent, failure_code)
           VALUES (?, ?, 'login_failed', 'local', ?, ?, ?, 'unknown_or_inactive')`,
          [userRow?.id || null, usernameInput, nextPath, ip, String(req.headers["user-agent"] || "").slice(0, 255)]
        );
        return sendJson(res, 401, { ok: false, code: "credentials" });
      }

      if (userRow.locked_until && new Date(userRow.locked_until).getTime() > Date.now()) {
        return sendJson(res, 423, { ok: false, code: "locked" });
      }

      if (!verifyPassword(passwordInput, userRow.password_hash)) {
        const nextFails = (userRow.failed_login_attempts || 0) + 1;
        const lockSql = nextFails >= 8 ? "DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 10 MINUTE)" : "NULL";
        await db.query(
          `UPDATE users SET failed_login_attempts = ?, locked_until = ${lockSql} WHERE id = ?`,
          [nextFails, userRow.id]
        );
        await db.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent, failure_code)
           VALUES (?, ?, 'login_failed', 'local', ?, ?, ?, 'invalid_password')`,
          [userRow.id, usernameInput, nextPath, ip, String(req.headers["user-agent"] || "").slice(0, 255)]
        );
        return sendJson(res, 401, { ok: false, code: "credentials" });
      }

      const rawToken = randomTokenHex(32);
      const tokenHash = sha256Hex(rawToken);
      const sessionUuid = crypto.randomUUID();
      const authMethod = userRow.username === "didaktiko" ? "demo_token" : "local_password";

      await db.withTransaction(async (tx) => {
        await tx.query(
          `UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = UTC_TIMESTAMP(3) WHERE id = ?`,
          [userRow.id]
        );
        await tx.query(
          `INSERT INTO user_sessions (session_token_id, user_id, token_sha256, auth_method, ip_address, user_agent, next_redirect_path, expires_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))`,
          [sessionUuid, userRow.id, tokenHash, authMethod, ip, String(req.headers["user-agent"] || "").slice(0, 255), nextPath, SESSION_TTL]
        );
        await tx.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent)
           VALUES (?, ?, 'login_success', 'local', ?, ?, ?)`,
          [userRow.id, userRow.username, nextPath, ip, String(req.headers["user-agent"] || "").slice(0, 255)]
        );
      });

      const fakeReq = { headers: { cookie: `${COOKIE_NAME}=${rawToken}` } };
      const authUser = await authenticateRequest(fakeReq, db, COOKIE_NAME);
      const envelope = await buildUserEnvelope(authUser);

      return sendJson(
        res,
        200,
        { ok: true, user: envelope },
        { "Set-Cookie": serializeSessionCookie(COOKIE_NAME, rawToken, SESSION_TTL, isHttpsRequest(req)) }
      );
    }

    if (method === "POST" && path === "/api/v1/auth/register") {
      if (!registerLimiter.check(`register:${ip}`)) {
        return sendJson(res, 429, { ok: false, code: "rate_limited", error: "Demasiados registros desde esta IP; espera un minuto." });
      }
      const body = await readJsonBody(req);
      const fullName = String(body.fullName || body.displayName || "").trim().replace(/\s+/g, " ");
      const usernameInput = String(body.username || "").trim().toLowerCase();
      const emailInput = String(body.email || "").trim().toLowerCase();
      const passwordInput = String(body.password || "");
      const passwordConfirm = String(body.passwordConfirm || "");
      const nextPath = safeNextPath(body.next);

      if (!fullName || !usernameInput || !emailInput || !passwordInput || !passwordConfirm) {
        return sendJson(res, 400, { ok: false, code: "empty", error: "Todos los campos son obligatorios." });
      }
      if (fullName.length < 3 || fullName.length > 120) {
        return sendJson(res, 400, { ok: false, code: "invalid_name", error: "El nombre completo debe tener entre 3 y 120 caracteres." });
      }
      if (!/^[a-z0-9._-]{3,32}$/.test(usernameInput)) {
        return sendJson(res, 400, { ok: false, code: "invalid_username", error: "El usuario debe tener 3 a 32 caracteres (letras, números, ., _ o -)." });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput) || emailInput.length > 190) {
        return sendJson(res, 400, { ok: false, code: "invalid_email", error: "Ingresa un correo electrónico válido." });
      }
      if (passwordInput.length < 8 || !/[A-Za-z]/.test(passwordInput) || !/\d/.test(passwordInput)) {
        return sendJson(res, 400, { ok: false, code: "weak_password", error: "La contraseña debe tener al menos 8 caracteres, una letra y un número." });
      }
      if (passwordInput !== passwordConfirm) {
        return sendJson(res, 400, { ok: false, code: "password_mismatch", error: "Las contraseñas no coinciden." });
      }

      const existing = await db.queryOne(
        `SELECT id, username, email FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1`,
        [usernameInput, emailInput]
      );
      if (existing) {
        const isEmailDup = existing.email && existing.email.toLowerCase() === emailInput;
        return sendJson(res, 409, {
          ok: false,
          code: isEmailDup ? "email_taken" : "username_taken",
          error: isEmailDup ? "Este correo electrónico ya está registrado." : "Este nombre de usuario ya está en uso.",
        });
      }

      const nameParts = fullName.split(" ");
      const firstName = nameParts[0].slice(0, 120);
      const lastName = (nameParts[1] || nameParts[0]).slice(0, 120);
      const secondLastName = nameParts.length > 2 ? nameParts.slice(2).join(" ").slice(0, 120) : null;
      const passwordHash = hashPassword(passwordInput);
      const publicId = crypto.randomUUID();
      const rawToken = randomTokenHex(32);
      const tokenHash = sha256Hex(rawToken);
      const sessionUuid = crypto.randomUUID();

      await db.withTransaction(async (tx) => {
        const studentRole = await tx.queryOne("SELECT id FROM roles WHERE code = 'alumno' LIMIT 1");
        const noviceRank = await tx.queryOne("SELECT id FROM gamification_ranks WHERE rank_code = 'novato' LIMIT 1");

        const insUser = await tx.query(
          `INSERT INTO users (public_id, username, email, password_hash, password_algo, primary_role_hint, account_status, last_login_at)
           VALUES (?, ?, ?, ?, 'scrypt', 'alumno', 'active', UTC_TIMESTAMP(3))`,
          [publicId, usernameInput, emailInput, passwordHash]
        );
        const newUserId = insUser.insertId;

        await tx.query(
          `INSERT INTO user_profiles (user_id, display_name, first_name, last_name, second_last_name)
           VALUES (?, ?, ?, ?, ?)`,
          [newUserId, fullName.slice(0, 120), firstName, lastName, secondLastName]
        );
        await tx.query(
          `INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled)
           VALUES (?, 'es', 'sky', 1, 1)`,
          [newUserId]
        );
        if (studentRole) {
          await tx.query(
            `INSERT INTO user_roles (user_id, role_id, assignment_note, is_active)
             VALUES (?, ?, 'Auto-registro web (Sign Up)', 1)`,
            [newUserId, studentRole.id]
          );
        }
        if (noviceRank) {
          await tx.query(
            `INSERT INTO user_gamification_state (user_id, current_rank_id, current_level, total_xp_points, spendable_coins, current_streak_days, best_streak_days, last_activity_date)
             VALUES (?, ?, 1, 0, 0, 1, 1, UTC_DATE())`,
            [newUserId, noviceRank.id]
          );
        }
        await tx.query(
          `INSERT INTO user_sessions (session_token_id, user_id, token_sha256, auth_method, ip_address, user_agent, next_redirect_path, expires_at)
           VALUES (?, ?, ?, 'local_password', ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))`,
          [sessionUuid, newUserId, tokenHash, ip, String(req.headers["user-agent"] || "").slice(0, 255), nextPath, SESSION_TTL]
        );
        await tx.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent)
           VALUES (?, ?, 'login_success', 'local', ?, ?, ?)`,
          [newUserId, usernameInput, nextPath, ip, String(req.headers["user-agent"] || "").slice(0, 255)]
        );
        await writeAuditLog(tx, {
          actorUserId: newUserId,
          actorRoleCode: "alumno",
          actionCode: "USER_REGISTERED",
          targetTable: "users",
          targetRecordId: newUserId,
          beforeState: null,
          afterState: { username: usernameInput, email: emailInput, role: "alumno" },
          req,
        });
      });

      const fakeReq = { headers: { cookie: `${COOKIE_NAME}=${rawToken}` } };
      const authUser = await authenticateRequest(fakeReq, db, COOKIE_NAME);
      const envelope = await buildUserEnvelope(authUser);

      return sendJson(
        res,
        201,
        { ok: true, user: envelope },
        { "Set-Cookie": serializeSessionCookie(COOKIE_NAME, rawToken, SESSION_TTL, isHttpsRequest(req)) }
      );
    }

    if (method === "POST" && path === "/api/v1/auth/logout") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (authUser) {
        await db.query(
          `UPDATE user_sessions SET revoked_at = UTC_TIMESTAMP(3), revoked_reason = 'user_logout' WHERE id = ?`,
          [authUser.sessionId]
        );
        await db.query(
          `INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, ip_address, user_agent)
           VALUES (?, ?, 'logout', 'local', ?, ?)`,
          [authUser.userId, authUser.username, ip, String(req.headers["user-agent"] || "").slice(0, 255)]
        );
      }
      return sendJson(
        res,
        200,
        { ok: true },
        { "Set-Cookie": clearSessionCookie(COOKIE_NAME, isHttpsRequest(req)) }
      );
    }

    if (method === "GET" && path === "/api/v1/auth/me") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      return sendJson(res, 200, { ok: true, user: await buildUserEnvelope(authUser) });
    }

    if (method === "PATCH" && path === "/api/v1/user/preferences") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      const body = await readJsonBody(req);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return sendJson(res, 400, { ok: false, error: "invalid_preferences_payload" });
      }
      if (body.tours !== undefined && Buffer.byteLength(JSON.stringify(body.tours), "utf8") > MAX_EXTRA_UI_SETTINGS_BYTES) {
        return sendJson(res, 400, { ok: false, error: "extra_ui_settings_too_large" });
      }
      const validLangs = new Set(["es", "en", "zh"]);
      const validThemes = new Set(["sky", "golden", "coral", "aquamarine", "purple"]);
      const lang = validLangs.has(body.lang) ? body.lang : authUser.preferences.lang;
      const theme = validThemes.has(body.theme) ? body.theme : authUser.preferences.theme;
      const darkMode = body.darkMode !== undefined ? (body.darkMode ? 1 : 0) : (authUser.preferences.darkMode ? 1 : 0);
      const soundEnabled = body.soundEnabled !== undefined ? (body.soundEnabled ? 1 : 0) : (authUser.preferences.soundEnabled ? 1 : 0);

      let extraSettingsSerialized = null;
      let toursResult = authUser.preferences.tours;
      if (body.tours !== undefined) {
        const merged = applyToursPatch(authUser.extraUiSettings, body.tours);
        if (!merged.ok) {
          return sendJson(res, 400, { ok: false, error: merged.error });
        }
        extraSettingsSerialized = merged.serialized;
        toursResult = merged.tours;
      }

      if (extraSettingsSerialized !== null) {
        await db.query(
          `INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled, extra_ui_settings_json)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE lang_code = VALUES(lang_code), theme_code = VALUES(theme_code),
             dark_mode = VALUES(dark_mode), sound_enabled = VALUES(sound_enabled),
             extra_ui_settings_json = VALUES(extra_ui_settings_json)`,
          [authUser.userId, lang, theme, darkMode, soundEnabled, extraSettingsSerialized]
        );
      } else {
        await db.query(
          `INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE lang_code = VALUES(lang_code), theme_code = VALUES(theme_code),
             dark_mode = VALUES(dark_mode), sound_enabled = VALUES(sound_enabled)`,
          [authUser.userId, lang, theme, darkMode, soundEnabled]
        );
      }
      return sendJson(res, 200, {
        ok: true,
        preferences: {
          lang,
          theme,
          darkMode: Boolean(darkMode),
          soundEnabled: Boolean(soundEnabled),
          notificationsEnabled: Boolean(authUser.preferences.notificationsEnabled),
          tours: toursResult,
        },
      });
    }

    // -------------------------------------------------------------------------
    // 3. DASHBOARD DINÁMICO MULTI-ROL (Módulos 1, 2, 3, 4, 5, 6, 7, 8)
    // -------------------------------------------------------------------------
    if (method === "GET" && path === "/api/v1/dashboard") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });

      const userEnvelope = await buildUserEnvelope(authUser);

      // Logros, retos, partidas guardadas y cuadro de honor
      const achievements = await db.query(
        `SELECT a.achievement_code, a.tier_level, a.title_es, a.xp_reward, a.badge_svg_path, ua.unlocked_at
         FROM user_achievements ua
         JOIN achievements a ON a.id = ua.achievement_id
         WHERE ua.user_id = ?
         ORDER BY ua.unlocked_at DESC`,
        [authUser.userId]
      );
      const savedGames = await db.query(
        `SELECT sgs.id, sc.sim_code, sc.title_es AS sim_title, sc.route_url, sgs.slot_number, sgs.slot_title, sgs.session_state, sgs.progress_pct, sgs.last_played_at
         FROM saved_game_sessions sgs
         JOIN sim_catalog sc ON sc.id = sgs.simulator_id
         WHERE sgs.user_id = ?
         ORDER BY sgs.last_played_at DESC`,
        [authUser.userId]
      );
      const challenges = await db.query(
        `SELECT tc.challenge_code, tc.title_es, tc.xp_reward, tc.ends_at, cp.status AS user_status, cp.achieved_score
         FROM timed_challenges tc
         LEFT JOIN challenge_participations cp ON cp.challenge_id = tc.id AND cp.user_id = ?
         WHERE tc.is_active = 1
         ORDER BY tc.ends_at ASC`,
        [authUser.userId]
      );
      const leaderboard = await db.query(
        `SELECT ls.rank_position, u.username, up.display_name, ls.xp_points, ls.medals_count, i.code AS institution_code
         FROM leaderboard_snapshots ls
         JOIN users u ON u.id = ls.user_id
         JOIN user_profiles up ON up.user_id = u.id
         LEFT JOIN institutions i ON i.id = ls.institution_id
         WHERE ls.period_type = 'monthly'
         ORDER BY ls.xp_points DESC
         LIMIT 10`
      );
      const notifications = await db.query(
        `SELECT id, notification_type, title, message, action_url, is_read, created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC LIMIT 8`,
        [authUser.userId]
      );
      const reportCards = await db.query(
        `SELECT * FROM vw_student_consolidated_report_card WHERE student_username = ?`,
        [authUser.username]
      );
      const eprixLeaderboard = await db.query(
        `SELECT circuit_code, circuit_name, car_name, driver_name, prng_seed, total_race_time_s, finish_position, final_soc_pct, max_temp_c, energy_ledger_error_pct
         FROM vw_eprix_global_leaderboard
         ORDER BY total_race_time_ms ASC
         LIMIT 10`
      );
      const recentRuns = await db.query(
        `SELECT sr.run_uuid, sc.sim_code, sc.title_es AS sim_title, sr.run_mode, sr.completion_status, sr.score_pct, sr.xp_awarded, sr.duration_ms, sr.started_at
         FROM simulation_runs sr
         JOIN sim_catalog sc ON sc.id = sr.simulator_id
         WHERE sr.user_id = ?
         ORDER BY sr.started_at DESC LIMIT 10`,
        [authUser.userId]
      );

      // Paneles condicionales por rol RBAC
      const rolePanels = {};

      if (hasRole(authUser, "usuario_mayor", "admin_global")) {
        rolePanels.editorialLineage = await db.query(
          `SELECT * FROM vw_cms_editorial_lineage ORDER BY created_at DESC LIMIT 20`
        );
        rolePanels.wikiArticlesMeta = await db.query(
          `SELECT wa.article_code, wa.article_number, wav.version_label, wav.title, wav.predominant_confidence
           FROM wiki_articles wa
           JOIN wiki_article_versions wav ON wav.id = wa.published_version_id
           ORDER BY wa.article_number ASC`
        );
      }

      if (hasRole(authUser, "profesor_evaluador", "admin_global", "admin_institucional")) {
        rolePanels.examIntegrityAlerts = await db.query(
          `SELECT * FROM vw_exam_integrity_alerts ORDER BY started_at DESC LIMIT 15`
        );
        rolePanels.labSubmissions = await db.query(
          `SELECT ls.id AS submission_id, e.id AS enrollment_id, u.username AS student_username, up.display_name AS student_name,
                  r.id AS rubric_id, r.rubric_code, r.title AS rubric_title, ls.submission_status, ls.total_rubric_score,
                  ls.student_notes, ls.teacher_general_feedback, ls.submitted_at
           FROM lab_submissions ls
           JOIN enrollments e ON e.id = ls.enrollment_id
           JOIN users u ON u.id = e.student_user_id
           JOIN user_profiles up ON up.user_id = u.id
           JOIN rubrics r ON r.id = ls.rubric_id
           ORDER BY ls.submitted_at DESC LIMIT 20`
        );
        rolePanels.rubricCriteria = await db.query(
          `SELECT rc.id AS criterion_id, rc.rubric_id, rc.criterion_order, rc.criterion_code, rc.title, rc.weight_points
           FROM rubric_criteria rc
           ORDER BY rc.rubric_id, rc.criterion_order`
        );
        rolePanels.cohortReportCards = await db.query(
          `SELECT * FROM vw_student_consolidated_report_card ORDER BY final_weighted_grade DESC LIMIT 25`
        );
      }

      if (hasRole(authUser, "tutor")) {
        rolePanels.tutorStudents = await db.query(
          `SELECT rc.*
           FROM student_tutor_links stl
           JOIN users su ON su.id = stl.student_user_id
           JOIN vw_student_consolidated_report_card rc ON rc.student_username = su.username
           WHERE stl.tutor_user_id = ? AND stl.is_active = 1`,
          [authUser.userId]
        );
      }

      if (hasRole(authUser, "admin_global", "admin_institucional", "mantenimiento")) {
        rolePanels.licenseUtilization = await db.query(`SELECT * FROM vw_university_license_utilization`);
        rolePanels.maintenanceTickets = await db.query(
          `SELECT mt.ticket_code, mt.category, mt.priority, mt.status, mt.subject, mt.created_at, up.display_name AS reporter_name
           FROM maintenance_tickets mt
           JOIN user_profiles up ON up.user_id = mt.reported_by_user_id
           ORDER BY mt.created_at DESC LIMIT 12`
        );
        rolePanels.healthChecks = await db.query(
          `SELECT check_suite, health_status, assertions_passed, assertions_failed, latency_ms, checked_at
           FROM system_health_checks ORDER BY checked_at DESC LIMIT 10`
        );
        rolePanels.featureFlags = await db.query(
          `SELECT flag_key, description, is_enabled, updated_at FROM feature_flags ORDER BY flag_key`
        );
        rolePanels.auditLogs = await db.query(
          `SELECT al.id, u.username AS actor_username, al.actor_role_code, al.action_code, al.target_table, al.target_record_id, al.ip_address, al.created_at
           FROM audit_logs al
           LEFT JOIN users u ON u.id = al.actor_user_id
           ORDER BY al.created_at DESC LIMIT 15`
        );
      }

      return sendJson(res, 200, {
        ok: true,
        user: userEnvelope,
        achievements,
        savedGames,
        challenges,
        leaderboard,
        notifications,
        reportCards,
        eprixLeaderboard,
        recentRuns,
        rolePanels,
      });
    }

    // -------------------------------------------------------------------------
    // 4. CURSOS Y WIKI VERSIONADA (Módulo 3 — Público lectura, RBAC escritura)
    // -------------------------------------------------------------------------
    if (method === "GET" && path === "/api/v1/courses") {
      const areas = await db.query("SELECT id, slug, name_es, name_en, name_zh, icon_emoji, accent_color_hex FROM subject_areas WHERE is_active = 1 ORDER BY display_order");
      const courses = await db.query(
        `SELECT c.code, c.slug, c.title_es, c.title_en, c.title_zh, c.difficulty_rank_code, c.estimated_hours,
                sa.slug AS area_slug, cv.version_label, cv.summary_es, cv.published_at
         FROM courses c
         JOIN subject_areas sa ON sa.id = c.subject_area_id
         LEFT JOIN course_versions cv ON cv.id = c.published_version_id
         WHERE c.deleted_at IS NULL
         ORDER BY c.id`
      );
      return sendJson(res, 200, { ok: true, areas, courses });
    }

    if (method === "GET" && path === "/api/v1/wiki/articles") {
      const rawLang = String(reqUrl.searchParams.get("lang") || "es").toLowerCase();
      const lang = ["es", "en", "zh"].includes(rawLang) ? rawLang : "es";
      const rows = await db.query(
        `SELECT wa.article_code, wa.article_number, wa.slug, wa.icon_emoji, wa.demo_route_url,
                wav.version_label, wav.lang_code, wav.title, wav.didactic_summary, wav.citations_json,
                wav.predominant_confidence, wav.published_at, up.display_name AS author_name,
                (wav.lang_code <> ?) AS is_fallback,
                ROUND(COALESCE(AVG(cr.rating_stars), 5.0), 1) AS avg_rating,
                COUNT(cr.id) AS reviews_count
         FROM wiki_articles wa
         JOIN wiki_article_versions wav_es ON wav_es.id = wa.published_version_id
         LEFT JOIN wiki_article_versions wav_loc ON wav_loc.id = (
           SELECT v2.id
           FROM wiki_article_versions v2
           WHERE v2.wiki_article_id = wa.id
             AND v2.lang_code = ?
             AND v2.editorial_status = 'published'
           ORDER BY v2.published_at DESC, v2.id DESC
           LIMIT 1
         )
         JOIN wiki_article_versions wav ON wav.id = COALESCE(wav_loc.id, wav_es.id)
         JOIN user_profiles up ON up.user_id = wav.author_user_id
         LEFT JOIN content_reviews cr ON cr.wiki_article_id = wa.id AND cr.target_type = 'wiki_article'
         WHERE wa.is_public = 1
         GROUP BY wa.id, wa.article_code, wa.article_number, wa.slug, wa.icon_emoji, wa.demo_route_url,
                  wav.version_label, wav.lang_code, wav.title, wav.didactic_summary, wav.citations_json,
                  wav.predominant_confidence, wav.published_at, up.display_name
         ORDER BY wa.article_number ASC`,
        [lang, lang]
      );
      return sendJson(res, 200, {
        ok: true,
        requestedLang: lang,
        articles: rows.map((r) => ({ ...r, isFallback: Boolean(Number(r.is_fallback)) })),
      });
    }

    const wikiMatch = path.match(/^\/api\/v1\/wiki\/articles\/(f\d{2})$/);
    if (method === "GET" && wikiMatch) {
      const code = wikiMatch[1];
      const rawLang = String(reqUrl.searchParams.get("lang") || "es").toLowerCase();
      const lang = ["es", "en", "zh"].includes(rawLang) ? rawLang : "es";
      const article = await db.queryOne(
        `SELECT wa.id, wa.article_code, wa.article_number, wa.slug, wa.icon_emoji, wa.demo_route_url,
                wav.id AS version_id, wav.version_label, wav.lang_code, wav.title, wav.didactic_summary, wav.markdown_body,
                wav.citations_json, wav.predominant_confidence, wav.changelog_note, wav.published_at,
                (wav.lang_code <> ?) AS is_fallback,
                up.display_name AS author_name, u.username AS author_username
         FROM wiki_articles wa
         JOIN wiki_article_versions wav_es ON wav_es.id = wa.published_version_id
         LEFT JOIN wiki_article_versions wav_loc ON wav_loc.id = (
           SELECT v2.id
           FROM wiki_article_versions v2
           WHERE v2.wiki_article_id = wa.id
             AND v2.lang_code = ?
             AND v2.editorial_status = 'published'
           ORDER BY v2.published_at DESC, v2.id DESC
           LIMIT 1
         )
         JOIN wiki_article_versions wav ON wav.id = COALESCE(wav_loc.id, wav_es.id)
         JOIN users u ON u.id = wav.author_user_id
         JOIN user_profiles up ON up.user_id = u.id
         WHERE wa.article_code = ? AND wa.is_public = 1
         LIMIT 1`,
        [lang, lang, code]
      );
      if (!article) return sendJson(res, 404, { ok: false, error: "article_not_found" });
      return sendJson(res, 200, {
        ok: true,
        requestedLang: lang,
        isFallback: Boolean(Number(article.is_fallback)),
        article,
      });
    }

    if (method === "POST" && path === "/api/v1/cms/wiki-versions") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      if (!hasPermission(authUser, "cms.wiki.edit_version")) {
        return sendJson(res, 403, { ok: false, error: "forbidden_requires_usuario_mayor" });
      }
      const body = await readJsonBody(req);
      const articleCode = String(body.articleCode || "").trim();
      const versionLabel = String(body.versionLabel || "").trim();
      const title = String(body.title || "").trim();
      const summary = String(body.didacticSummary || "").trim();
      const markdownBody = String(body.markdownBody || "").trim();
      const changelogNote = String(body.changelogNote || "").trim();
      const confidence = ["A", "B", "C"].includes(body.confidence) ? body.confidence : "A";
      const publishNow = Boolean(body.publishNow) && (hasPermission(authUser, "cms.courses.approve_publish") || hasRole(authUser, "usuario_mayor", "admin_global"));

      if (!/^f\d{2}$/.test(articleCode) || !/^[A-Za-z0-9._-]{1,32}$/.test(versionLabel) || !title || title.length > 200 || summary.length > 500 || !markdownBody || markdownBody.length > 200_000 || !changelogNote || changelogNote.length > 500) {
        return sendJson(res, 400, { ok: false, error: "missing_or_invalid_fields" });
      }
      const citations = Array.from(new Set(markdownBody.match(/\[F\d+·[snp]\d+\]/g) || []));
      if (citations.length === 0) {
        return sendJson(res, 400, { ok: false, error: "citations_required_F_anchor" });
      }

      const article = await db.queryOne("SELECT id, published_version_id FROM wiki_articles WHERE article_code = ?", [articleCode]);
      if (!article) return sendJson(res, 404, { ok: false, error: "article_not_found" });

      const status = publishNow ? "published" : "in_review";
      const result = await db.withTransaction(async (tx) => {
        const ins = await tx.query(
          `INSERT INTO wiki_article_versions (wiki_article_id, version_label, editorial_status, lang_code, title, didactic_summary, markdown_body, citations_json, predominant_confidence, author_user_id, reviewer_user_id, changelog_note, published_at)
           VALUES (?, ?, ?, 'es', ?, ?, ?, ?, ?, ?, ?, ?, ${publishNow ? "UTC_TIMESTAMP(3)" : "NULL"})`,
          [article.id, versionLabel, status, title, summary || title, markdownBody, JSON.stringify(citations), confidence, authUser.userId, publishNow ? authUser.userId : null, changelogNote]
        );
        if (publishNow) {
          await tx.query(`UPDATE wiki_articles SET published_version_id = ? WHERE id = ?`, [ins.insertId, article.id]);
        }
        await tx.query(
          `INSERT INTO license_agreements_log (user_id, spdx_identifier, agreement_type, related_wiki_version_id, agreement_text_sha256, ip_address)
           VALUES (?, 'GPL-3.0-only AND LicenseRef-HEUL-1.0', 'contributor_public_domain_lfda_art109', ?, ?, ?)`,
          [authUser.userId, ins.insertId, sha256Hex(markdownBody), ip]
        );
        await writeAuditLog(tx, {
          actorUserId: authUser.userId,
          actorRoleCode: authUser.primaryRole,
          actionCode: publishNow ? "WIKI_VERSION_PUBLISHED" : "WIKI_VERSION_SUBMITTED",
          targetTable: "wiki_article_versions",
          targetRecordId: ins.insertId,
          beforeState: { previous_published_version_id: article.published_version_id },
          afterState: { articleCode, versionLabel, status, citationsCount: citations.length },
          req,
        });
        return ins.insertId;
      });

      return sendJson(res, 201, { ok: true, versionId: result, status, citations });
    }

    // -------------------------------------------------------------------------
    // 5. EVALUACIONES, INTEGRIDAD Y RÚBRICAS (Módulo 4 — 100 % Server-Side)
    // -------------------------------------------------------------------------
    if (method === "GET" && path === "/api/v1/eval/bootstrap") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });

      const useV2 = await isEvalV2Enabled(db, authUser);
      const exam = await db.queryOne(
        `SELECT id, exam_code, title, question_count, seconds_per_question, total_seconds, composition_json,
                composition_v2_json, exam_mode, progressive_order, seconds_per_question_v2, total_seconds_v2,
                max_infractions, release_at
         FROM eval_exams WHERE is_active = 1 ORDER BY id ASC LIMIT 1`
      );
      const deferredGate = await isDeferredReleaseGateEnabled(db);
      const isReleased = !deferredGate || isReleaseDateReached(exam?.release_at);
      const canSeeScores = isReleased || hasRole(authUser, "profesor_evaluador", "admin_global");

      // Revisar si existe un intento en progreso: si expiró, cerrarlo y calificarlo en servidor
      let activeAttempt = null;
      const inProgress = await db.queryOne(
        `SELECT ea.id, ea.attempt_code, ea.bank_version, ea.status, ea.current_question_index, ea.total_questions,
                ea.infractions_count, ea.started_at, ea.deadline_at, ex.max_infractions, ex.seconds_per_question,
                ex.seconds_per_question_v2, ex.exam_mode, ex.release_at
         FROM eval_attempts ea
         JOIN eval_exams ex ON ex.id = ea.exam_id
         WHERE ea.student_user_id = ? AND ea.status = 'in_progress'
         ORDER BY ea.started_at DESC LIMIT 1`,
        [authUser.userId]
      );
      if (inProgress) {
        const frozen = await loadFrozenAttemptQuestions(db, inProgress.id);
        const deadlineMs = parseUtcDateMs(inProgress.deadline_at);
        if (!frozen.length || (Number.isFinite(deadlineMs) && Date.now() >= deadlineMs)) {
          await finalizeAttemptServerSide(db, {
            attempt: inProgress,
            authUser,
            reason: "timeout",
          });
        } else {
          const isAttemptV2 = inProgress.bank_version === "2.0" || frozen.some((q) => Boolean(q.tipo));
          activeAttempt = {
            attemptCode: inProgress.attempt_code,
            bankVersion: isAttemptV2 ? "2.0" : "1.0",
            examMode: inProgress.exam_mode || "graded_exam",
            startedAt: toUtcIso(inProgress.started_at),
            deadlineAt: toUtcIso(inProgress.deadline_at),
            serverNow: new Date().toISOString(),
            currentIndex: Math.min(Number(inProgress.current_question_index || 0), frozen.length - 1),
            infractionsCount: Number(inProgress.infractions_count || 0),
            maxInfractions: Number(inProgress.max_infractions || 2),
            secondsPerQuestion: isAttemptV2 ? Number(inProgress.seconds_per_question_v2 || 30) : Number(inProgress.seconds_per_question || 16),
            totalQuestions: frozen.length,
            answers: frozen.map((q) => (isAttemptV2 ? q.selectedIndices : q.selectedIndex)),
            questions: isAttemptV2 ? sanitizeV2(frozen) : sanitizeQuestionsForClient(frozen),
          };
        }
      }

      const attempts = await db.query(
        `SELECT attempt_code, status, total_questions, correct_count, infractions_count,
                auto_score_pct, teacher_override_score_pct, started_at, finished_at
         FROM eval_attempts
         WHERE student_user_id = ? AND status <> 'in_progress'
         ORDER BY started_at DESC LIMIT 30`,
        [authUser.userId]
      );

      const safeAttempts = attempts.map((a) => {
        const startMs = parseUtcDateMs(a.started_at);
        const endMs = parseUtcDateMs(a.finished_at);
        return {
          attemptCode: a.attempt_code,
          status: a.status,
          invalidated: a.status === "voided_by_infractions",
          totalQuestions: Number(a.total_questions || 10),
          infractionsCount: Number(a.infractions_count || 0),
          startedAt: toUtcIso(a.started_at),
          finishedAt: toUtcIso(a.finished_at),
          durationMs: Number.isFinite(startMs) && Number.isFinite(endMs) ? Math.max(0, endMs - startMs) : 0,
          released: canSeeScores,
          correctCount: canSeeScores ? Number(a.correct_count || 0) : null,
          scorePct: canSeeScores ? Number(a.teacher_override_score_pct ?? a.auto_score_pct ?? 0) : null,
        };
      });

      const examPayload = exam
        ? {
            id: exam.id,
            examCode: exam.exam_code,
            title: exam.title,
            bankVersion: useV2 ? "2.0" : "1.0",
            examMode: exam.exam_mode || "graded_exam",
            questionCount: Number(exam.question_count || 10),
            secondsPerQuestion: useV2 ? Number(exam.seconds_per_question_v2 || 30) : Number(exam.seconds_per_question || 16),
            totalSeconds: useV2 ? Number(exam.total_seconds_v2 || 300) : Number(exam.total_seconds || 165),
            composition: useV2
              ? parseJsonSafe(exam.composition_v2_json, { multiple_choice: 5, negative_choice: 2, matching_columns: 1, image_hotspot: 1, scenario_branching: 1 })
              : parseJsonSafe(exam.composition_json, { mc: 6, case: 2, dynamic: 2 }),
            maxInfractions: Number(exam.max_infractions || 2),
            releaseAt: toUtcIso(exam.release_at),
          }
        : null;

      return sendJson(res, 200, {
        ok: true,
        serverNow: new Date().toISOString(),
        bankVersion: useV2 ? "2.0" : "1.0",
        exam: examPayload,
        isReleased: canSeeScores,
        bankStats: useV2
          ? { conceptsCount: getEvalBankStats().conceptsCount, totalBankCount: BANK_V2.total_reactivos }
          : getEvalBankStats(),
        concepts: getEvalConcepts(),
        activeAttempt,
        attempts: safeAttempts,
      });
    }

    if (method === "POST" && path === "/api/v1/eval/attempts") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      if (!evalAttemptLimiter.check(`eval_attempt:${authUser.userId}`)) {
        return sendJson(res, 429, { ok: false, error: "rate_limited" });
      }
      await readJsonBody(req);

      const useV2 = await isEvalV2Enabled(db, authUser);
      const exam = await db.queryOne(
        `SELECT id, question_count, seconds_per_question, total_seconds, composition_json,
                composition_v2_json, exam_mode, progressive_order, seconds_per_question_v2, total_seconds_v2,
                max_infractions, release_at
         FROM eval_exams WHERE is_active = 1 ORDER BY id ASC LIMIT 1`
      );
      if (!exam) return sendJson(res, 404, { ok: false, error: "exam_not_found" });

      // Si ya hay un intento vigente en progreso, reanudarlo (no permitir reiniciar para cambiar preguntas)
      const active = await db.queryOne(
        `SELECT id, attempt_code, bank_version, status, current_question_index, total_questions, infractions_count, started_at, deadline_at
         FROM eval_attempts
         WHERE student_user_id = ? AND status = 'in_progress'
         ORDER BY started_at DESC LIMIT 1`,
        [authUser.userId]
      );
      if (active) {
        const frozen = await loadFrozenAttemptQuestions(db, active.id);
        const deadlineMs = parseUtcDateMs(active.deadline_at);
        if (frozen.length > 0 && Number.isFinite(deadlineMs) && Date.now() < deadlineMs) {
          const isAttemptV2 = active.bank_version === "2.0" || frozen.some((q) => Boolean(q.tipo));
          return sendJson(res, 200, {
            ok: true,
            resumed: true,
            bankVersion: isAttemptV2 ? "2.0" : "1.0",
            examMode: exam.exam_mode || "graded_exam",
            attemptCode: active.attempt_code,
            startedAt: toUtcIso(active.started_at),
            deadlineAt: toUtcIso(active.deadline_at),
            serverNow: new Date().toISOString(),
            currentIndex: Math.min(Number(active.current_question_index || 0), frozen.length - 1),
            infractionsCount: Number(active.infractions_count || 0),
            maxInfractions: Number(exam.max_infractions || 2),
            secondsPerQuestion: isAttemptV2 ? Number(exam.seconds_per_question_v2 || 30) : Number(exam.seconds_per_question || 16),
            totalQuestions: frozen.length,
            answers: frozen.map((q) => (isAttemptV2 ? q.selectedIndices : q.selectedIndex)),
            questions: isAttemptV2 ? sanitizeV2(frozen) : sanitizeQuestionsForClient(frozen),
          });
        }
        await finalizeAttemptServerSide(db, {
          attempt: { ...active, max_infractions: exam.max_infractions, release_at: exam.release_at },
          authUser,
          reason: "timeout",
        });
      }

      const seed = crypto.randomBytes(4).readUInt32BE(0) >>> 0;
      const attemptCode = `EV-${randomTokenHex(4).toUpperCase()}`;
      const enrollment = await db.queryOne(
        "SELECT id FROM enrollments WHERE student_user_id = ? AND deleted_at IS NULL ORDER BY id ASC LIMIT 1",
        [authUser.userId]
      );

      if (useV2) {
        const compV2 = parseJsonSafe(exam.composition_v2_json, {
          multiple_choice: 5,
          negative_choice: 2,
          matching_columns: 1,
          image_hotspot: 1,
          scenario_branching: 1,
        });
        const frozenV2 = composeExamV2(BANK_V2, {
          seed,
          composition: compV2,
          progressiveOrder: exam.progressive_order !== 0,
        });
        const totalSecondsV2 = Number(exam.total_seconds_v2 || 300);

        let startedAtIso = null;
        let deadlineAtIso = null;
        await db.withTransaction(async (tx) => {
          const ins = await tx.query(
            `INSERT INTO eval_attempts (attempt_code, exam_id, bank_version, student_user_id, enrollment_id, prng_seed, status, current_question_index, total_questions, deadline_at, client_ip)
             VALUES (?, ?, '2.0', ?, ?, ?, 'in_progress', 0, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND), ?)`,
            [attemptCode, exam.id, authUser.userId, enrollment?.id || null, seed, frozenV2.length, totalSecondsV2, ip]
          );
          const attemptId = ins.insertId;
          for (const q of frozenV2) {
            const modulo = /^\d+$/.test(String(q.modulo || "")) ? Number(q.modulo) : 1;
            const itemKind = q.tipo === "scenario_branching" ? "case" : "mc";
            const mediaPath = normalizeMediaPathV2(q.imagen);
            const frozenOpts = Array.isArray(q.opciones) ? q.opciones.map((o) => ({ texto: o.texto })) : [];
            const payloadObj = {
              dificultad: q.dificultad || "intermedia",
              alt: q.alt || "",
              fuente: q.fuente || "",
              feedback: q.feedback || "",
              columna_izquierda: q.columna_izquierda || null,
              columna_derecha: q.columna_derecha || null,
              imagen_ancho: q.imagen_ancho || null,
              imagen_alto: q.imagen_alto || null,
              zona_correcta: q.zona_correcta || null,
              tolerancia: q.tolerancia || 0,
              contexto: q.contexto || null,
              decisiones: q.decisiones ? q.decisiones.map((d) => ({ id: d.id, texto: d.texto, optima: Boolean(d.optima) })) : null,
              consecuencias: q.consecuencias || null,
              optima: q.optima || null,
            };
            await tx.query(
              `INSERT INTO eval_attempt_answers
               (attempt_id, question_order, item_kind, question_type, module_number, question_code,
                frozen_prompt_es, media_path, frozen_options_json, payload_json,
                correct_option_index, correct_indices_json, selected_option_index, is_correct)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL, 0)`,
              [
                attemptId,
                q.order,
                itemKind,
                q.tipo,
                modulo,
                String(q.id).slice(0, 40),
                q.enunciado,
                mediaPath,
                JSON.stringify(frozenOpts),
                JSON.stringify(payloadObj),
                JSON.stringify(q.respuesta_correcta ?? null),
              ]
            );
          }
          const timestamps = await tx.queryOne("SELECT started_at, deadline_at FROM eval_attempts WHERE id = ?", [attemptId]);
          startedAtIso = toUtcIso(timestamps?.started_at);
          deadlineAtIso = toUtcIso(timestamps?.deadline_at);
        });

        return sendJson(res, 201, {
          ok: true,
          resumed: false,
          bankVersion: "2.0",
          examMode: exam.exam_mode || "graded_exam",
          attemptCode,
          startedAt: startedAtIso,
          deadlineAt: deadlineAtIso,
          serverNow: new Date().toISOString(),
          currentIndex: 0,
          infractionsCount: 0,
          maxInfractions: Number(exam.max_infractions || 2),
          secondsPerQuestion: Number(exam.seconds_per_question_v2 || 30),
          totalQuestions: frozenV2.length,
          answers: new Array(frozenV2.length).fill(null),
          questions: sanitizeV2(frozenV2),
        });
      }

      const composition = parseJsonSafe(exam.composition_json, { mc: 6, case: 2, dynamic: 2 });
      const frozenQuestions = generateExamQuestions(seed, composition);
      const totalSeconds = Number(exam.total_seconds || 165);

      let startedAtIso = null;
      let deadlineAtIso = null;
      await db.withTransaction(async (tx) => {
        const ins = await tx.query(
          `INSERT INTO eval_attempts (attempt_code, exam_id, student_user_id, enrollment_id, prng_seed, status, current_question_index, total_questions, deadline_at, client_ip)
           VALUES (?, ?, ?, ?, ?, 'in_progress', 0, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND), ?)`,
          [attemptCode, exam.id, authUser.userId, enrollment?.id || null, seed, frozenQuestions.length, totalSeconds, ip]
        );
        const attemptId = ins.insertId;
        for (const q of frozenQuestions) {
          await tx.query(
            `INSERT INTO eval_attempt_answers (attempt_id, question_order, item_kind, module_number, question_code, frozen_prompt_es, frozen_options_json, dynamic_params_json, correct_option_index, selected_option_index, is_correct)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0)`,
            [
              attemptId,
              q.order,
              q.kind,
              q.module,
              String(q.id).slice(0, 40),
              q.prompt,
              JSON.stringify(q.options),
              JSON.stringify({ explanation: q.explanation, source: q.source }),
              q.correctIndex,
            ]
          );
        }
        const timestamps = await tx.queryOne("SELECT started_at, deadline_at FROM eval_attempts WHERE id = ?", [attemptId]);
        startedAtIso = toUtcIso(timestamps?.started_at);
        deadlineAtIso = toUtcIso(timestamps?.deadline_at);
      });

      return sendJson(res, 201, {
        ok: true,
        resumed: false,
        attemptCode,
        startedAt: startedAtIso,
        deadlineAt: deadlineAtIso,
        serverNow: new Date().toISOString(),
        currentIndex: 0,
        infractionsCount: 0,
        maxInfractions: Number(exam.max_infractions || 2),
        secondsPerQuestion: Number(exam.seconds_per_question || 16),
        totalQuestions: frozenQuestions.length,
        answers: new Array(frozenQuestions.length).fill(null),
        questions: sanitizeQuestionsForClient(frozenQuestions),
      });
    }

    const ansMatch = path.match(/^\/api\/v1\/eval\/attempts\/([A-Za-z0-9\-_]+)\/answer$/);
    if (method === "POST" && ansMatch) {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      const attemptCode = ansMatch[1];
      const body = await readJsonBody(req);
      const attempt = await db.queryOne(
        `SELECT id, bank_version, student_user_id, status, current_question_index, total_questions, deadline_at
         FROM eval_attempts WHERE attempt_code = ?`,
        [attemptCode]
      );
      if (!attempt || attempt.student_user_id !== authUser.userId) {
        return sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      }
      if (attempt.status !== "in_progress") {
        return sendJson(res, 409, { ok: false, error: "attempt_already_closed" });
      }
      const order = Number(body.questionOrder);
      if (!Number.isInteger(order) || order < Number(attempt.current_question_index || 0) || order >= Number(attempt.total_questions || 10)) {
        return sendJson(res, 400, { ok: false, error: "invalid_question_order" });
      }
      const nextIndex = Math.min(Number(attempt.total_questions || 10), order + (body.advance ? 1 : 0));

      if (attempt.bank_version === "2.0") {
        const frozen = await loadFrozenAttemptQuestions(db, attempt.id);
        const qRow = frozen.find((q) => q.order === order);
        if (!qRow) return sendJson(res, 404, { ok: false, error: "question_not_found" });
        const ansVal = body.answer !== undefined ? body.answer : body.selectedIndex;
        const graded = gradeQuestionV2(qRow, ansVal);
        await db.withTransaction(async (tx) => {
          await tx.query(
            `UPDATE eval_attempt_answers
             SET selected_indices_json = ?, is_correct = ?, score_partial = ?, answered_at = UTC_TIMESTAMP(3)
             WHERE attempt_id = ? AND question_order = ?`,
            [JSON.stringify(ansVal ?? null), graded.score === 1 ? 1 : 0, Number(graded.score.toFixed(4)), attempt.id, order]
          );
          await tx.query(
            `UPDATE eval_attempts SET current_question_index = GREATEST(current_question_index, ?) WHERE id = ?`,
            [nextIndex, attempt.id]
          );
        });
        return sendJson(res, 200, { ok: true, questionOrder: order, currentIndex: nextIndex });
      }

      const selected = body.selectedIndex === null || body.selectedIndex === undefined ? null : Number(body.selectedIndex);
      const safeSelected = selected !== null && Number.isInteger(selected) && selected >= 0 && selected <= 3 ? selected : null;

      const qRow = await db.queryOne(
        `SELECT correct_option_index FROM eval_attempt_answers WHERE attempt_id = ? AND question_order = ?`,
        [attempt.id, order]
      );
      if (!qRow) return sendJson(res, 404, { ok: false, error: "question_not_found" });
      const isCorr = safeSelected !== null && safeSelected === Number(qRow.correct_option_index) ? 1 : 0;

      await db.withTransaction(async (tx) => {
        await tx.query(
          `UPDATE eval_attempt_answers
           SET selected_option_index = ?, is_correct = ?, answered_at = UTC_TIMESTAMP(3)
           WHERE attempt_id = ? AND question_order = ?`,
          [safeSelected, isCorr, attempt.id, order]
        );
        await tx.query(
          `UPDATE eval_attempts SET current_question_index = GREATEST(current_question_index, ?) WHERE id = ?`,
          [nextIndex, attempt.id]
        );
      });
      return sendJson(res, 200, { ok: true, questionOrder: order, currentIndex: nextIndex });
    }

    // Validación inmediata en servidor para modo práctica (`exam_mode = 'practice'`)
    const checkMatch = path.match(/^\/api\/v1\/eval\/attempts\/([A-Za-z0-9\-_]+)\/check-item$/);
    if (method === "POST" && checkMatch) {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      const attemptCode = checkMatch[1];
      const body = await readJsonBody(req);
      const attempt = await db.queryOne(
        `SELECT ea.id, ea.bank_version, ea.student_user_id, ea.status, ex.exam_mode
         FROM eval_attempts ea JOIN eval_exams ex ON ex.id = ea.exam_id
         WHERE ea.attempt_code = ?`,
        [attemptCode]
      );
      if (!attempt || attempt.student_user_id !== authUser.userId) {
        return sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      }
      if (attempt.exam_mode !== "practice") {
        return sendJson(res, 403, { ok: false, error: "practice_mode_required" });
      }
      if (attempt.status !== "in_progress") {
        return sendJson(res, 409, { ok: false, error: "attempt_already_closed" });
      }
      const order = Number(body.questionOrder);
      const frozen = await loadFrozenAttemptQuestions(db, attempt.id);
      const qRow = frozen.find((q) => q.order === order);
      if (!qRow) return sendJson(res, 404, { ok: false, error: "question_not_found" });

      const ansVal = body.answer !== undefined ? body.answer : body.selectedIndex;
      const graded = gradeQuestionV2(qRow, ansVal);
      const consequence = qRow.tipo === "scenario_branching" && qRow.consecuencias
        ? (qRow.consecuencias[String(ansVal || "")] || null)
        : null;

      await db.query(
        `UPDATE eval_attempt_answers
         SET selected_indices_json = ?, is_correct = ?, score_partial = ?, answered_at = UTC_TIMESTAMP(3)
         WHERE attempt_id = ? AND question_order = ?`,
        [JSON.stringify(ansVal ?? null), graded.score === 1 ? 1 : 0, Number(graded.score.toFixed(4)), attempt.id, order]
      );

      return sendJson(res, 200, {
        ok: true,
        questionOrder: order,
        score: Number(graded.score.toFixed(4)),
        isCorrect: graded.score === 1,
        feedback: qRow.feedback || qRow.explanation || "",
        consequence,
        source: qRow.fuente || qRow.source || "",
      });
    }

    const infMatch = path.match(/^\/api\/v1\/eval\/attempts\/([A-Za-z0-9\-_]+)\/infraction$/);
    if (method === "POST" && infMatch) {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      const attemptCode = infMatch[1];
      const body = await readJsonBody(req);
      const attempt = await db.queryOne(
        `SELECT ea.id, ea.student_user_id, ea.status, ea.infractions_count, ex.max_infractions
         FROM eval_attempts ea JOIN eval_exams ex ON ex.id = ea.exam_id
         WHERE ea.attempt_code = ?`,
        [attemptCode]
      );
      if (!attempt || attempt.student_user_id !== authUser.userId) {
        return sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      }
      if (attempt.status !== "in_progress") {
        return sendJson(res, 200, { ok: true, infractionsCount: Number(attempt.infractions_count || 0), voided: attempt.status === "voided_by_infractions" });
      }
      const nextCount = Number(attempt.infractions_count || 0) + 1;
      const validTypes = new Set(["visibility_hidden", "window_blur", "copy_cut_paste", "context_menu", "devtools_shortcut"]);
      const infType = validTypes.has(body.type) ? body.type : "visibility_hidden";
      const voided = nextCount >= Number(attempt.max_infractions || 2);

      await db.withTransaction(async (tx) => {
        await tx.query(
          `INSERT INTO eval_attempt_infractions (attempt_id, infraction_number, infraction_type, question_order, event_details)
           VALUES (?, ?, ?, ?, ?)`,
          [attempt.id, nextCount, infType, Number(body.questionOrder || 0), String(body.details || "").slice(0, 255)]
        );
        await tx.query(
          `UPDATE eval_attempts
           SET infractions_count = ?,
               auto_score_pct = IF(?, 0, auto_score_pct),
               status = IF(?, 'voided_by_infractions', status),
               finished_at = IF(?, UTC_TIMESTAMP(3), finished_at)
           WHERE id = ?`,
          [nextCount, voided ? 1 : 0, voided ? 1 : 0, voided ? 1 : 0, attempt.id]
        );
        if (voided) {
          await writeAuditLog(tx, {
            actorUserId: authUser.userId,
            actorRoleCode: authUser.primaryRole,
            actionCode: "EXAM_ATTEMPT_VOIDED",
            targetTable: "eval_attempts",
            targetRecordId: attempt.id,
            beforeState: { infractions_count: attempt.infractions_count },
            afterState: { status: "voided_by_infractions", infractions_count: nextCount },
            req,
          });
        }
      });
      return sendJson(res, 200, { ok: true, infractionsCount: nextCount, voided });
    }

    const submitMatch = path.match(/^\/api\/v1\/eval\/attempts\/([A-Za-z0-9\-_]+)\/submit$/);
    if (method === "POST" && submitMatch) {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      const attemptCode = submitMatch[1];
      const body = await readJsonBody(req);
      const attempt = await db.queryOne(
        `SELECT ea.id, ea.attempt_code, ea.bank_version, ea.student_user_id, ea.status, ea.total_questions,
                ea.correct_count, ea.infractions_count, ea.auto_score_pct, ea.started_at, ea.deadline_at, ea.finished_at,
                ex.max_infractions, ex.release_at
         FROM eval_attempts ea JOIN eval_exams ex ON ex.id = ea.exam_id
         WHERE ea.attempt_code = ?`,
        [attemptCode]
      );
      if (!attempt || attempt.student_user_id !== authUser.userId) {
        return sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      }
      const deferredGate = await isDeferredReleaseGateEnabled(db);
      const isReleased = !deferredGate || isReleaseDateReached(attempt.release_at) || hasRole(authUser, "profesor_evaluador", "admin_global");

      if (attempt.status === "voided_by_infractions" && body.reason === "violation") {
        const startMs = parseUtcDateMs(attempt.started_at);
        const endMs = parseUtcDateMs(attempt.finished_at) || Date.now();
        return sendJson(res, 200, {
          ok: true,
          attemptCode,
          status: "voided_by_infractions",
          invalidated: true,
          totalQuestions: Number(attempt.total_questions || 10),
          infractionsCount: Number(attempt.infractions_count || 0),
          startedAt: toUtcIso(attempt.started_at),
          finishedAt: toUtcIso(attempt.finished_at) || new Date().toISOString(),
          durationMs: Number.isFinite(startMs) ? Math.max(0, endMs - startMs) : 0,
          released: isReleased,
          correctCount: isReleased ? 0 : null,
          scorePct: isReleased ? 0 : null,
        });
      }
      if (attempt.status !== "in_progress") {
        return sendJson(res, 409, { ok: false, error: "attempt_already_closed" });
      }

      const answers = Array.isArray(body.answers) ? body.answers : null;
      const parsedInf = Number(body.infractions || 0);
      const extraInf = Number.isFinite(parsedInf) ? Math.max(0, Math.floor(parsedInf)) : 0;

      // Calificación 100 % en servidor usando únicamente las respuestas congeladas en MariaDB
      const result = await finalizeAttemptServerSide(db, {
        attempt,
        authUser,
        submittedAnswers: answers,
        extraInfractions: extraInf,
        clientInvalidated: Boolean(body.invalidated),
        reason: String(body.reason || "submitted"),
      });

      const updated = await db.queryOne("SELECT started_at, finished_at FROM eval_attempts WHERE id = ?", [attempt.id]);
      const startMs = parseUtcDateMs(updated?.started_at);
      const endMs = parseUtcDateMs(updated?.finished_at);

      return sendJson(res, 200, {
        ok: true,
        attemptCode,
        status: result.finalStatus,
        invalidated: result.invalidated,
        totalQuestions: result.totalQ,
        infractionsCount: result.infractions,
        startedAt: toUtcIso(updated?.started_at),
        finishedAt: toUtcIso(updated?.finished_at),
        durationMs: Number.isFinite(startMs) && Number.isFinite(endMs) ? Math.max(0, endMs - startMs) : 0,
        released: isReleased,
        correctCount: isReleased ? result.correctCount : null,
        scorePct: isReleased ? result.autoScorePct : null,
      });
    }

    const reviewMatch = path.match(/^\/api\/v1\/eval\/attempts\/([A-Za-z0-9\-_]+)\/review$/);
    if (method === "GET" && reviewMatch) {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      const attemptCode = reviewMatch[1];
      const attempt = await db.queryOne(
        `SELECT ea.id, ea.attempt_code, ea.bank_version, ea.student_user_id, ea.status, ea.total_questions,
                ea.correct_count, ea.score_partial, ea.infractions_count, ea.auto_score_pct, ea.teacher_override_score_pct,
                ea.started_at, ea.finished_at, ex.release_at
         FROM eval_attempts ea JOIN eval_exams ex ON ex.id = ea.exam_id
         WHERE ea.attempt_code = ?`,
        [attemptCode]
      );
      if (!attempt) return sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      const isStaff = hasRole(authUser, "profesor_evaluador", "admin_global");
      if (attempt.student_user_id !== authUser.userId && !isStaff) {
        return sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      }
      if (attempt.status === "in_progress") {
        return sendJson(res, 409, { ok: false, error: "attempt_still_in_progress" });
      }
      const deferredGate = await isDeferredReleaseGateEnabled(db);
      const isReleased = !deferredGate || isReleaseDateReached(attempt.release_at) || isStaff;
      if (!isReleased) {
        return sendJson(res, 403, { ok: false, error: "results_not_released_yet", releaseAt: toUtcIso(attempt.release_at) });
      }

      const frozen = await loadFrozenAttemptQuestions(db, attempt.id);
      const isV2 = attempt.bank_version === "2.0" || frozen.some((q) => Boolean(q.tipo));
      return sendJson(res, 200, {
        ok: true,
        attempt: {
          attemptCode: attempt.attempt_code,
          bankVersion: isV2 ? "2.0" : "1.0",
          status: attempt.status,
          invalidated: attempt.status === "voided_by_infractions",
          totalQuestions: Number(attempt.total_questions || frozen.length),
          correctCount: Number(attempt.correct_count || 0),
          scorePartial: attempt.score_partial != null ? Number(attempt.score_partial) : null,
          infractionsCount: Number(attempt.infractions_count || 0),
          scorePct: Number(attempt.teacher_override_score_pct ?? attempt.auto_score_pct ?? 0),
          startedAt: toUtcIso(attempt.started_at),
          finishedAt: toUtcIso(attempt.finished_at),
          questions: frozen.map((q) => ({
            order: q.order,
            id: q.id,
            kind: q.kind,
            tipo: q.tipo,
            dificultad: q.dificultad,
            module: q.module,
            prompt: q.prompt,
            imagen: q.imagen,
            imagen_alt: q.imagen_alt,
            options: q.options,
            correctIndex: q.correctIndex,
            correctIndices: q.correctIndices,
            selectedIndex: q.selectedIndex,
            selectedAnswer: isV2 ? q.selectedIndices : q.selectedIndex,
            isCorrect: q.isCorrect,
            scorePartial: q.scorePartial,
            explanation: q.explanation,
            source: q.source,
            consecuencias: q.consecuencias || null,
            optima: q.optima || null,
          })),
        },
      });
    }

    if (method === "POST" && path === "/api/v1/eval/rubrics/grade") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      if (!hasPermission(authUser, "eval.grades.rubric_score")) {
        return sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor_evaluador" });
      }
      const body = await readJsonBody(req);
      const submissionId = Number(body.submissionId);
      const scores = Array.isArray(body.criteriaScores) ? body.criteriaScores : [];
      const feedback = String(body.feedback || "").trim().slice(0, 2000);
      if (!Number.isInteger(submissionId) || submissionId <= 0 || scores.length === 0 || scores.length > 50) {
        return sendJson(res, 400, { ok: false, error: "invalid_rubric_payload" });
      }

      const sub = await db.queryOne("SELECT id, enrollment_id, rubric_id, total_rubric_score FROM lab_submissions WHERE id = ?", [submissionId]);
      if (!sub) return sendJson(res, 404, { ok: false, error: "submission_not_found" });

      const validCriteriaRows = await db.query("SELECT id, weight_points FROM rubric_criteria WHERE rubric_id = ?", [sub.rubric_id]);
      const criteriaMap = new Map(validCriteriaRows.map((c) => [Number(c.id), Number(c.weight_points)]));
      const validatedScores = [];
      for (const s of scores) {
        const cid = Number(s?.criterionId);
        const pts = Number(s?.points);
        const maxPts = criteriaMap.get(cid);
        if (maxPts === undefined || !Number.isFinite(pts) || pts < 0 || pts > maxPts) {
          return sendJson(res, 400, { ok: false, error: "invalid_criterion_or_points" });
        }
        validatedScores.push({ criterionId: cid, points: pts, comment: String(s?.comment || "").slice(0, 255) });
      }

      const totalScore = Number(validatedScores.reduce((acc, s) => acc + s.points, 0).toFixed(2));
      await db.withTransaction(async (tx) => {
        for (const item of validatedScores) {
          await tx.query(
            `INSERT INTO lab_rubric_scores (lab_submission_id, criterion_id, awarded_points, teacher_comment)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE awarded_points = VALUES(awarded_points), teacher_comment = VALUES(teacher_comment)`,
            [submissionId, item.criterionId, item.points, item.comment]
          );
        }
        await tx.query(
          `UPDATE lab_submissions
           SET submission_status = 'graded', total_rubric_score = ?, evaluator_teacher_id = ?,
               teacher_general_feedback = ?, graded_at = UTC_TIMESTAMP(3)
           WHERE id = ?`,
          [totalScore, authUser.userId, feedback, submissionId]
        );
        await writeAuditLog(tx, {
          actorUserId: authUser.userId,
          actorRoleCode: authUser.primaryRole,
          actionCode: "RUBRIC_GRADED_BY_TEACHER",
          targetTable: "lab_submissions",
          targetRecordId: submissionId,
          beforeState: { total_rubric_score: sub.total_rubric_score },
          afterState: { total_rubric_score: totalScore, feedback },
          req,
        });
      });

      return sendJson(res, 200, { ok: true, submissionId, totalScore });
    }

    // -------------------------------------------------------------------------
    // 6. SIMULADORES, TELEMETRÍA Y PARTIDAS GUARDADAS (Módulos 5 y 6)
    // -------------------------------------------------------------------------
    if (method === "GET" && path === "/api/v1/simulators/catalog") {
      const simulators = await db.query("SELECT * FROM sim_catalog WHERE is_active = 1 ORDER BY id");
      const validationCases = await db.query("SELECT case_code, title_es, verified_phenomenon_es, expected_summary_es FROM sim_validation_cases ORDER BY case_code");
      const eprixLeaderboard = await db.query("SELECT * FROM vw_eprix_global_leaderboard ORDER BY total_race_time_ms ASC LIMIT 15");
      return sendJson(res, 200, { ok: true, simulators, validationCases, eprixLeaderboard });
    }

    if (method === "POST" && path === "/api/v1/simulations/runs") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      if (!simRunLimiter.check(`sim_run:${authUser.userId}`)) {
        return sendJson(res, 429, { ok: false, error: "rate_limited" });
      }
      const body = await readJsonBody(req);
      const simCode = String(body.simCode || "");
      const sim = await db.queryOne("SELECT id FROM sim_catalog WHERE sim_code = ?", [simCode]);
      if (!sim) return sendJson(res, 400, { ok: false, error: "invalid_sim_code" });

      const runUuid = crypto.randomUUID();
      const rawScore = body.scorePct !== undefined && body.scorePct !== null ? Number(body.scorePct) : 100;
      const scorePct = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, rawScore)) : 100;
      const rawXp = Number(body.xpAwarded ?? 50);
      const xpAwarded = Number.isFinite(rawXp) ? Math.max(0, Math.min(200, Math.round(rawXp))) : 0;
      const rawDuration = Number(body.durationMs || 0);
      const durationMs = Number.isFinite(rawDuration) ? Math.max(0, Math.min(86_400_000, Math.round(rawDuration))) : 0;
      const status = ["completed", "dnf_thermal", "dnf_soc", "aborted", "failed_validation"].includes(body.completionStatus)
        ? body.completionStatus
        : "completed";
      const validModes = new Set(["practice", "validation_case", "exam_lab", "free_play", "competition"]);
      const runMode = validModes.has(body.runMode) ? body.runMode : "practice";
      const metricsJson = body.metrics && typeof body.metrics === "object"
        ? JSON.stringify(body.metrics).slice(0, 16384)
        : null;

      let startedAtDate = new Date(Date.now() - durationMs);
      if (body.startedAt) {
        const parsed = new Date(body.startedAt);
        if (!Number.isNaN(parsed.getTime()) && parsed.getTime() <= Date.now() + 60_000) {
          startedAtDate = parsed;
        }
      }

      const runId = await db.withTransaction(async (tx) => {
        const ins = await tx.query(
          `INSERT INTO simulation_runs (run_uuid, simulator_id, user_id, run_mode, completion_status, score_pct, xp_awarded, duration_ms, metrics_json, started_at, finished_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
          [runUuid, sim.id, authUser.userId, runMode, status, scorePct, xpAwarded, durationMs, metricsJson, startedAtDate]
        );
        if (Array.isArray(body.telemetrySamples)) {
          const safeNum = (v, fb = 0) => {
            const n = Number(v);
            return Number.isFinite(n) ? n : fb;
          };
          for (let i = 0; i < Math.min(body.telemetrySamples.length, 300); i++) {
            const s = body.telemetrySamples[i];
            if (!s || typeof s !== "object") continue;
            const flag = /^[A-Za-z0-9_-]{1,40}$/.test(String(s.eventFlag || "")) ? String(s.eventFlag) : "periodic_sample";
            const speed = s.speedKmh === null || s.speedKmh === undefined ? null : safeNum(s.speedKmh, null);
            await tx.query(
              `INSERT INTO simulation_telemetry_samples (simulation_run_id, sample_seq, elapsed_ms, voltage_v, current_a, soc_pct, temp_c, speed_kmh, power_kw, derating_factor, event_flag)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [ins.insertId, i, safeNum(s.elapsedMs, 0), safeNum(s.voltageV, 0), safeNum(s.currentA, 0), safeNum(s.socPct, 0), safeNum(s.tempC, 25), speed, safeNum(s.powerKw, 0), safeNum(s.deratingFactor, 1), flag]
            );
          }
        }
        if (xpAwarded > 0) {
          await tx.query(
            `INSERT INTO gamification_xp_ledger (user_id, source_type, reference_id, xp_delta, coins_delta, reason_es)
             VALUES (?, 'simulation_run', ?, ?, ?, ?)`,
            [authUser.userId, ins.insertId, xpAwarded, Math.round(xpAwarded / 5), `Simulación ${simCode} (${status})`]
          );
          await tx.query(
            `UPDATE user_gamification_state SET total_xp_points = total_xp_points + ?, spendable_coins = spendable_coins + ? WHERE user_id = ?`,
            [xpAwarded, Math.round(xpAwarded / 5), authUser.userId]
          );
        }
        return ins.insertId;
      });

      return sendJson(res, 201, { ok: true, runId, runUuid, xpAwarded });
    }

    if (method === "GET" && path === "/api/v1/progress/me") {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });

      const simRuns = await db.query(
        `SELECT sr.id, sr.run_uuid, sc.sim_code, sc.title_es AS sim_title, sr.run_mode,
                sr.completion_status, sr.score_pct, sr.xp_awarded, sr.duration_ms,
                sr.metrics_json, sr.started_at, sr.finished_at
         FROM simulation_runs sr
         JOIN sim_catalog sc ON sc.id = sr.simulator_id
         WHERE sr.user_id = ?
         ORDER BY sr.started_at DESC
         LIMIT 50`,
        [authUser.userId]
      );

      const simSummary = await db.query(
        `SELECT sc.sim_code, sc.title_es AS sim_title, COUNT(sr.id) AS runs_count,
                COALESCE(SUM(sr.duration_ms), 0) AS total_duration_ms,
                MAX(sr.score_pct) AS best_score_pct,
                MAX(sr.started_at) AS last_played_at
         FROM simulation_runs sr
         JOIN sim_catalog sc ON sc.id = sr.simulator_id
         WHERE sr.user_id = ?
         GROUP BY sc.id, sc.sim_code, sc.title_es
         ORDER BY last_played_at DESC`,
        [authUser.userId]
      );

      const evalAttempts = await db.query(
        `SELECT ea.id, ea.attempt_code, ex.exam_code, ex.title AS exam_title, ex.release_at,
                ea.status, ea.total_questions, ea.correct_count, ea.infractions_count,
                ea.auto_score_pct, ea.teacher_override_score_pct, ea.started_at, ea.finished_at
         FROM eval_attempts ea
         JOIN eval_exams ex ON ex.id = ea.exam_id
         WHERE ea.student_user_id = ?
         ORDER BY ea.started_at DESC
         LIMIT 30`,
        [authUser.userId]
      );

      const topicRows = await db.query(
        `SELECT ea.id AS attempt_id, eaa.module_number,
                COUNT(*) AS total_q,
                SUM(CASE WHEN eaa.is_correct = 1 THEN 1 ELSE 0 END) AS correct_q
         FROM eval_attempt_answers eaa
         JOIN eval_attempts ea ON ea.id = eaa.attempt_id
         WHERE ea.student_user_id = ? AND eaa.module_number IS NOT NULL
         GROUP BY ea.id, eaa.module_number
         ORDER BY ea.id DESC, eaa.module_number ASC`,
        [authUser.userId]
      );

      const isAdminOrProf = hasRole(authUser, "profesor_evaluador", "admin_global");
      const topicsByAttempt = new Map();
      const topicTotals = new Map();

      for (const row of topicRows) {
        const list = topicsByAttempt.get(row.attempt_id) || [];
        const totalQ = Number(row.total_q || 0);
        const correctQ = Number(row.correct_q || 0);
        list.push({
          moduleNumber: Number(row.module_number),
          totalQuestions: totalQ,
          correctCount: correctQ,
          accuracyPct: totalQ > 0 ? Number(((correctQ / totalQ) * 100).toFixed(1)) : 0,
        });
        topicsByAttempt.set(row.attempt_id, list);

        const prev = topicTotals.get(Number(row.module_number)) || { total: 0, correct: 0 };
        prev.total += totalQ;
        prev.correct += correctQ;
        topicTotals.set(Number(row.module_number), prev);
      }

      const deferredGate = await isDeferredReleaseGateEnabled(db);
      const evaluationHistory = evalAttempts.map((a) => {
        const released = !deferredGate || isAdminOrProf || new Date(a.release_at).getTime() <= Date.now();
        const score = a.teacher_override_score_pct ?? a.auto_score_pct;
        return {
          attemptCode: a.attempt_code,
          examCode: a.exam_code,
          examTitle: a.exam_title,
          status: a.status,
          totalQuestions: a.total_questions,
          infractionsCount: a.infractions_count,
          startedAt: a.started_at,
          finishedAt: a.finished_at,
          released,
          correctCount: released ? a.correct_count : null,
          scorePct: released && score != null ? Number(score) : null,
          topicBreakdown: released ? (topicsByAttempt.get(a.id) || []) : [],
        };
      });

      const scoredEvals = evaluationHistory.filter(
        (e) => e.released && e.scorePct !== null && e.status !== "voided_by_infractions"
      );
      const bestEvalScorePct = scoredEvals.length
        ? Math.max(...scoredEvals.map((e) => e.scorePct))
        : null;
      const avgEvalScorePct = scoredEvals.length
        ? Number((scoredEvals.reduce((acc, e) => acc + e.scorePct, 0) / scoredEvals.length).toFixed(1))
        : null;
      const latestEvalScorePct = scoredEvals.length ? scoredEvals[0].scorePct : null;
      const oldestEvalScorePct = scoredEvals.length > 1 ? scoredEvals[scoredEvals.length - 1].scorePct : null;
      const scoreDeltaPct = (latestEvalScorePct !== null && oldestEvalScorePct !== null)
        ? Number((latestEvalScorePct - oldestEvalScorePct).toFixed(1))
        : null;

      const simulatorHistory = simRuns.map((r) => {
        let metrics = null;
        if (r.metrics_json) {
          try {
            metrics = JSON.parse(r.metrics_json);
          } catch {}
        }
        return {
          runUuid: r.run_uuid,
          simCode: r.sim_code,
          simTitle: r.sim_title,
          runMode: r.run_mode,
          completionStatus: r.completion_status,
          scorePct: r.score_pct != null ? Number(r.score_pct) : null,
          xpAwarded: Number(r.xp_awarded || 0),
          durationMs: Number(r.duration_ms || 0),
          startedAt: r.started_at,
          finishedAt: r.finished_at,
          metrics,
        };
      });

      const topicMastery = Array.from(topicTotals.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([modNum, counts]) => ({
          moduleNumber: modNum,
          answeredCount: counts.total,
          correctCount: counts.correct,
          accuracyPct: counts.total > 0 ? Number(((counts.correct / counts.total) * 100).toFixed(1)) : 0,
        }));

      const totalSimDurationMs = simSummary.reduce((acc, s) => acc + Number(s.total_duration_ms || 0), 0);
      const totalSimRuns = simSummary.reduce((acc, s) => acc + Number(s.runs_count || 0), 0);

      return sendJson(res, 200, {
        ok: true,
        summary: {
          totalSimRuns,
          totalSimDurationMs,
          uniqueSimulatorsUsed: simSummary.length,
          totalEvalAttempts: evalAttempts.length,
          bestEvalScorePct,
          avgEvalScorePct,
          latestEvalScorePct,
          scoreDeltaPct,
        },
        simulatorSummary: simSummary.map((s) => ({
          simCode: s.sim_code,
          simTitle: s.sim_title,
          runsCount: Number(s.runs_count || 0),
          totalDurationMs: Number(s.total_duration_ms || 0),
          bestScorePct: s.best_score_pct != null ? Number(s.best_score_pct) : null,
          lastPlayedAt: s.last_played_at,
        })),
        simulatorHistory,
        evaluationHistory,
        topicMastery,
      });
    }

    // -------------------------------------------------------------------------
    // 7. OPERACIÓN Y FEATURE FLAGS (Módulo 8)
    // -------------------------------------------------------------------------
    const flagMatch = path.match(/^\/api\/v1\/ops\/feature-flags\/([A-Za-z0-9._-]+)$/);
    if (method === "PATCH" && flagMatch) {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
      if (!hasPermission(authUser, "ops.maintenance.manage")) {
        return sendJson(res, 403, { ok: false, error: "forbidden_requires_mantenimiento" });
      }
      const flagKey = flagMatch[1];
      const body = await readJsonBody(req);
      const isEnabled = body.isEnabled ? 1 : 0;
      const existing = await db.queryOne("SELECT is_enabled FROM feature_flags WHERE flag_key = ?", [flagKey]);
      if (!existing) return sendJson(res, 404, { ok: false, error: "flag_not_found" });

      await db.withTransaction(async (tx) => {
        await tx.query("UPDATE feature_flags SET is_enabled = ?, updated_by_user_id = ? WHERE flag_key = ?", [isEnabled, authUser.userId, flagKey]);
        await writeAuditLog(tx, {
          actorUserId: authUser.userId,
          actorRoleCode: authUser.primaryRole,
          actionCode: "FEATURE_FLAG_TOGGLED",
          targetTable: "feature_flags",
          targetRecordId: flagKey,
          beforeState: { is_enabled: existing.is_enabled },
          afterState: { is_enabled: isEnabled },
          req,
        });
      });
      return sendJson(res, 200, { ok: true, flagKey, isEnabled: Boolean(isEnabled) });
    }

    // -------------------------------------------------------------------------
    // 7B. PILOTO PSICOMÉTRICO (/api/v1/piloto/*)
    // -------------------------------------------------------------------------
    const handledPiloto = await handlePilotoRoutes({
      req, res, method, path, reqUrl, db,
      COOKIE_NAME,
      sendJson, readJsonBody, authenticateRequest,
      writeAuditLog, verifyCsrfAndOrigin, getClientIp, hasRole,
    });
    if (handledPiloto) return;

    // -------------------------------------------------------------------------
    // 7C. SISTEMA EXPERTO DE FALLAS AMEF (/api/v1/diag/*)
    // -------------------------------------------------------------------------
    const handledDiag = await handleDiagRoutes({
      req, res, method, path, reqUrl, db,
      COOKIE_NAME,
      sendJson, readJsonBody, authenticateRequest,
      writeAuditLog, verifyCsrfAndOrigin, getClientIp, hasRole,
    });
    if (handledDiag) return;

    // -------------------------------------------------------------------------
    // 7D. PORTAL MULTIÁREA Y REGISTRO DE INTERÉS (/api/v1/areas*)
    // -------------------------------------------------------------------------
    const handledAreas = await handleAreasRoutes({
      req, res, method, path, db,
      COOKIE_NAME, ALLOWED_ORIGINS,
      interestLimiter,
      sendJson, readJsonBody, authenticateRequest,
      verifyCsrfAndOrigin, getClientIp, sha256Hex,
    });
    if (handledAreas !== false) return;

    // -------------------------------------------------------------------------
    // 7E. LABORATORIO IOT (/api/v1/iot/compile-verify)
    // -------------------------------------------------------------------------
    const handledIoT = await handleIoTRoutes({
      req, res, method, path, db,
      COOKIE_NAME, ALLOWED_ORIGINS,
      iotCompileLimiter,
      sendJson, readJsonBody, authenticateRequest, verifyCsrfAndOrigin,
    });
    if (handledIoT) return;

    // -------------------------------------------------------------------------
    // 7F. GLOBO DE FEEDBACK M3 Y ANALÍTICA DE VISITAS (/api/v1/feedback*, /api/v1/stats/*)
    // -------------------------------------------------------------------------
    const handledFeedback = await handleFeedbackRoutes({
      req, res, method, path, reqUrl, db,
      COOKIE_NAME,
      feedbackLimiter,
      sendJson, readJsonBody, authenticateRequest, writeAuditLog,
    });
    if (handledFeedback) return;

    const handledStats = await handleStatsRoutes({
      req, res, method, path, reqUrl, db,
      COOKIE_NAME,
      statsLimiter,
      sendJson, readJsonBody, authenticateRequest, getClientIp, sha256Hex,
    });
    if (handledStats) return;

    // -------------------------------------------------------------------------
    // 8. MÓDULO PROFESOR MULTI-UNIVERSIDAD E INVITACIONES QR (B.2)
    // -------------------------------------------------------------------------
    const handledTeacher = await handleTeacherRoutes({
      req, res, method, path, reqUrl, db,
      COOKIE_NAME, SESSION_TTL,
      registerLimiter,
      sendJson, readJsonBody, authenticateRequest,
      isHttpsRequest, toUtcIso, parseUtcDateMs, parseJsonSafe,
      writeAuditLog, loadFrozenAttemptQuestions,
    });
    if (handledTeacher) return;

    return sendJson(res, 404, { ok: false, error: "endpoint_not_found" });
  } catch (err) {
    const status = err.statusCode || 500;
    console.error(`[API ERROR] ${method} ${path}:`, err.message);
    return sendJson(res, status, { ok: false, error: status === 500 ? "internal_server_error" : err.message });
  }
});

server.headersTimeout = 10_000;
server.requestTimeout = 20_000;
server.keepAliveTimeout = 5_000;

server.listen(PORT, HOST, () => {
  console.log(`[didaktikos-api] Listening on http://${HOST}:${PORT}`);
});
