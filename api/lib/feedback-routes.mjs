// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Rutas API del Globo Universal de Feedback (/api/v1/feedback*).
 * - Requiere sesión autenticada obligatoria (CERO acceso anónimo: 401).
 * - Anti-spoofing: ignora cualquier campo de usuario del cliente y usa authenticateRequest.
 * - Aislamiento institucional estricto para admin_institucional / profesor_evaluador.
 */
import { classifyFeedback, jaccardSimilarity, tokenizeForJaccard } from "./feedback-classifier.mjs";

const STAFF_ROLES = new Set(["admin_global", "admin_institucional", "mantenimiento", "profesor_evaluador"]);
const VALID_STATUS = new Set(["new", "triaged", "in_progress", "resolved", "dismissed"]);
const VALID_SEVERITY = new Set(["low", "medium", "high", "critical"]);
const TYPE_TO_TICKET_CATEGORY = Object.freeze({
  fisica: "simulator_physics_bug",
  i18n: "ui_i18n_issue",
  ux: "ui_i18n_issue",
  contenido: "citation_discrepancy",
  seguridad: "auth_access",
  falla: "infrastructure_db",
  mejora: "ui_i18n_issue",
  otro: "ui_i18n_issue",
});

function isGlobalStaff(authUser) {
  return authUser.roles.some((r) => r.code === "admin_global" || r.code === "mantenimiento");
}

function isFeedbackStaff(authUser) {
  return authUser.roles.some((r) => STAFF_ROLES.has(r.code));
}

function getScopedInstitutionId(authUser) {
  if (isGlobalStaff(authUser)) return null;
  const roleRow = authUser.roles.find((r) => STAFF_ROLES.has(r.code) && r.institutionId);
  return roleRow ? Number(roleRow.institutionId) : -1;
}

async function fetchFeedbackChipsMap(db, feedbackIds) {
  if (!feedbackIds.length) return new Map();
  const placeholders = feedbackIds.map(() => "?").join(",");
  const rows = await db.query(
    `SELECT fcl.feedback_id, fcl.source, fc.id, fc.chip_code, fc.axis, fc.m3_variant,
            fc.label_es, fc.label_en, fc.label_zh, fc.tone_token
     FROM feedback_chip_links fcl
     JOIN feedback_chips fc ON fc.id = fcl.chip_id
     WHERE fcl.feedback_id IN (${placeholders})
     ORDER BY fc.axis, fc.sort_order`,
    feedbackIds
  );
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.feedback_id)) map.set(r.feedback_id, []);
    map.get(r.feedback_id).push({
      chipCode: r.chip_code,
      axis: r.axis,
      m3Variant: r.m3_variant,
      labelEs: r.label_es,
      labelEn: r.label_en,
      labelZh: r.label_zh,
      toneToken: r.tone_token,
      source: r.source,
    });
  }
  return map;
}

export async function handleFeedbackRoutes(ctx) {
  const {
    req, res, method, path, reqUrl, db,
    COOKIE_NAME,
    feedbackLimiter,
    sendJson, readJsonBody, authenticateRequest, writeAuditLog,
  } = ctx;

  if (!path.startsWith("/api/v1/feedback")) return false;

  const authUser = await authenticateRequest(req, db, COOKIE_NAME);
  if (!authUser) {
    sendJson(res, 401, { ok: false, error: "unauthorized" }); return true;
  }

  // 1. POST /api/v1/feedback — Enviar reporte (usuario activo + SOLO comentario)
  if (method === "POST" && path === "/api/v1/feedback") {
    if (feedbackLimiter && !feedbackLimiter.allow(`fb:${authUser.userId}`)) {
      sendJson(res, 429, { ok: false, error: "rate_limited" }); return true;
    }
    const body = await readJsonBody(req, 16 * 1024);
    const comment = String(body.comment || "").trim();
    if (comment.length < 4 || comment.length > 2000) {
      sendJson(res, 400, { ok: false, error: "invalid_comment_length" }); return true;
    }

    const classified = classifyFeedback({
      comment,
      pagePath: body.pagePath,
      moduleCode: body.moduleCode,
      uiLang: body.uiLang || authUser.preferences?.lang_code || "es",
    });

    const primaryInstRow = authUser.roles.find((r) => r.institutionId);
    const institutionId = primaryInstRow ? Number(primaryInstRow.institutionId) : null;

    // Detección determinista de duplicados en los últimos 30 días para el mismo módulo
    let duplicateOfId = null;
    let duplicatePublicCode = null;
    const recentRows = await db.query(
      `SELECT id, public_code, comment_text
       FROM site_feedback
       WHERE module_code = ?
         AND created_at >= DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 30 DAY)
       ORDER BY id DESC
       LIMIT 40`,
      [classified.moduleCode]
    );
    const newTokens = tokenizeForJaccard(classified.commentText);
    let bestSim = 0;
    for (const prev of recentRows) {
      const sim = jaccardSimilarity(newTokens, tokenizeForJaccard(prev.comment_text));
      if (sim >= 0.65 && sim > bestSim) {
        bestSim = sim;
        duplicateOfId = prev.id;
        duplicatePublicCode = prev.public_code;
      }
    }

    const result = await db.withTransaction(async (tx) => {
      const year = new Date().getUTCFullYear();
      const seqRow = await tx.queryOne("SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM site_feedback FOR UPDATE");
      const publicCode = `FB-${year}-${String(seqRow?.next_id || 1).padStart(4, "0")}`;

      const ins = await tx.query(
        `INSERT INTO site_feedback
           (public_code, user_id, institution_id, comment_text, page_path, module_code, ui_lang,
            classified_type, severity, status, classifier_version, classifier_confidence, duplicate_of_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?)`,
        [
          publicCode,
          authUser.userId,
          institutionId,
          classified.commentText,
          classified.pagePath,
          classified.moduleCode,
          classified.uiLang,
          classified.classifiedType,
          classified.severity,
          classified.classifierVersion,
          classified.confidence,
          duplicateOfId,
        ]
      );
      const feedbackId = ins.insertId;

      if (classified.chipCodes.length) {
        const ph = classified.chipCodes.map(() => "?").join(",");
        const chipRows = await tx.query(
          `SELECT id, chip_code FROM feedback_chips WHERE chip_code IN (${ph}) AND is_active = 1`,
          classified.chipCodes
        );
        for (const chip of chipRows) {
          await tx.query(
            `INSERT IGNORE INTO feedback_chip_links (feedback_id, chip_id, source, score)
             VALUES (?, ?, 'auto', ?)`,
            [feedbackId, chip.id, classified.confidence]
          );
        }
      }

      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "FEEDBACK_CREATED",
        targetTable: "site_feedback",
        targetRecordId: publicCode,
        afterState: { classifiedType: classified.classifiedType, severity: classified.severity, moduleCode: classified.moduleCode },
        req,
      });

      return { feedbackId, publicCode };
    });

    const chipMap = await fetchFeedbackChipsMap(db, [result.feedbackId]);
    const suggestions = [...classified.suggestions];
    if (duplicatePublicCode) {
      suggestions.unshift({
        type: "duplicate",
        label_es: `Posible duplicado de ${duplicatePublicCode}`,
        label_en: `Possible duplicate of ${duplicatePublicCode}`,
        label_zh: `可能与 ${duplicatePublicCode} 重复`,
        code: duplicatePublicCode,
      });
    }

    sendJson(res, 201, {
      ok: true,
      feedback: {
        publicCode: result.publicCode,
        status: "new",
        classifiedType: classified.classifiedType,
        severity: classified.severity,
        moduleCode: classified.moduleCode,
        chips: chipMap.get(result.feedbackId) || [],
        suggestions,
      },
    }); return true;
  }

  // 2. GET /api/v1/feedback/mine — Reportes del usuario activo
  if (method === "GET" && path === "/api/v1/feedback/mine") {
    const rows = await db.query(
      `SELECT id, public_code, comment_text, page_path, module_code, classified_type, severity, status, created_at
       FROM site_feedback
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 30`,
      [authUser.userId]
    );
    const chipMap = await fetchFeedbackChipsMap(db, rows.map((r) => r.id));
    sendJson(res, 200, {
      ok: true,
      items: rows.map((r) => ({
        publicCode: r.public_code,
        comment: r.comment_text,
        pagePath: r.page_path,
        moduleCode: r.module_code,
        classifiedType: r.classified_type,
        severity: r.severity,
        status: r.status,
        createdAt: r.created_at,
        chips: chipMap.get(r.id) || [],
      })),
    }); return true;
  }

  // 3. GET /api/v1/feedback — Bandeja de triaje staff (con Filter Chips y aislamiento institucional)
  if (method === "GET" && path === "/api/v1/feedback") {
    if (!isFeedbackStaff(authUser)) {
      sendJson(res, 403, { ok: false, error: "forbidden_staff_only" }); return true;
    }
    const scopedInstId = getScopedInstitutionId(authUser);
    const statusFilter = reqUrl.searchParams.get("status") || "";
    const severityFilter = reqUrl.searchParams.get("severity") || "";
    const chipFilter = reqUrl.searchParams.get("chip") || "";
    const qFilter = String(reqUrl.searchParams.get("q") || "").trim();
    const page = Math.max(1, Number(reqUrl.searchParams.get("page") || 1));
    const limit = 25;
    const offset = (page - 1) * limit;

    const where = ["1=1"];
    const params = [];
    if (scopedInstId !== null) {
      where.push("sf.institution_id = ?");
      params.push(scopedInstId);
    }
    if (VALID_STATUS.has(statusFilter)) {
      where.push("sf.status = ?");
      params.push(statusFilter);
    }
    if (VALID_SEVERITY.has(severityFilter)) {
      where.push("sf.severity = ?");
      params.push(severityFilter);
    }
    if (/^[a-z0-9_]{2,60}$/.test(chipFilter)) {
      where.push("EXISTS (SELECT 1 FROM feedback_chip_links fcl2 JOIN feedback_chips fc2 ON fc2.id = fcl2.chip_id WHERE fcl2.feedback_id = sf.id AND fc2.chip_code = ?)");
      params.push(chipFilter);
    }
    if (qFilter) {
      where.push("(sf.comment_text LIKE ? OR sf.public_code LIKE ? OR sf.page_path LIKE ?)");
      const like = `%${qFilter}%`;
      params.push(like, like, like);
    }

    const whereSql = where.join(" AND ");
    const countRow = await db.queryOne(`SELECT COUNT(*) AS total FROM site_feedback sf WHERE ${whereSql}`, params);
    const rows = await db.query(
      `SELECT sf.id, sf.public_code, sf.comment_text, sf.page_path, sf.module_code, sf.ui_lang,
              sf.classified_type, sf.severity, sf.status, sf.resolution_note, sf.promoted_ticket_id,
              sf.created_at, up.display_name AS author_name, u.primary_role_hint AS author_role,
              i.code AS institution_code, mt.ticket_code AS promoted_ticket_code
       FROM site_feedback sf
       JOIN users u ON u.id = sf.user_id
       JOIN user_profiles up ON up.user_id = u.id
       LEFT JOIN institutions i ON i.id = sf.institution_id
       LEFT JOIN maintenance_tickets mt ON mt.id = sf.promoted_ticket_id
       WHERE ${whereSql}
       ORDER BY FIELD(sf.status, 'new','triaged','in_progress','resolved','dismissed'),
                FIELD(sf.severity, 'critical','high','medium','low'),
                sf.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const chipMap = await fetchFeedbackChipsMap(db, rows.map((r) => r.id));
    const chipsCatalog = await db.query(
      `SELECT fc.chip_code, fc.axis, fc.m3_variant, fc.label_es, fc.label_en, fc.label_zh, fc.tone_token,
              COUNT(fcl.feedback_id) AS usage_count
       FROM feedback_chips fc
       LEFT JOIN feedback_chip_links fcl ON fcl.chip_id = fc.id
       LEFT JOIN site_feedback sf ON sf.id = fcl.feedback_id ${scopedInstId !== null ? "AND sf.institution_id = ?" : ""}
       WHERE fc.is_active = 1
       GROUP BY fc.id, fc.chip_code, fc.axis, fc.m3_variant, fc.label_es, fc.label_en, fc.label_zh, fc.tone_token, fc.sort_order
       ORDER BY fc.axis, fc.sort_order`,
      scopedInstId !== null ? [scopedInstId] : []
    );

    sendJson(res, 200, {
      ok: true,
      total: Number(countRow?.total || 0),
      page,
      limit,
      chipsCatalog,
      items: rows.map((r) => ({
        publicCode: r.public_code,
        comment: r.comment_text,
        pagePath: r.page_path,
        moduleCode: r.module_code,
        uiLang: r.ui_lang,
        classifiedType: r.classified_type,
        severity: r.severity,
        status: r.status,
        resolutionNote: r.resolution_note,
        promotedTicketCode: r.promoted_ticket_code || null,
        authorName: r.author_name,
        authorRole: r.author_role,
        institutionCode: r.institution_code || null,
        createdAt: r.created_at,
        chips: chipMap.get(r.id) || [],
      })),
    }); return true;
  }

  // 4. PATCH /api/v1/feedback/:publicCode — Actualizar estado/severidad/chips
  const patchMatch = path.match(/^\/api\/v1\/feedback\/(FB-\d{4}-\d{4,6})$/);
  if (method === "PATCH" && patchMatch) {
    if (!isFeedbackStaff(authUser)) {
      sendJson(res, 403, { ok: false, error: "forbidden_staff_only" }); return true;
    }
    const publicCode = patchMatch[1];
    const scopedInstId = getScopedInstitutionId(authUser);
    const existing = await db.queryOne("SELECT * FROM site_feedback WHERE public_code = ? LIMIT 1", [publicCode]);
    if (!existing) sendJson(res, 404, { ok: false, error: "feedback_not_found" }); return true;
    if (scopedInstId !== null && Number(existing.institution_id) !== scopedInstId) {
      sendJson(res, 403, { ok: false, error: "forbidden_cross_institution" }); return true;
    }

    const body = await readJsonBody(req, 16 * 1024);
    const nextStatus = VALID_STATUS.has(body.status) ? body.status : existing.status;
    const nextSeverity = VALID_SEVERITY.has(body.severity) ? body.severity : existing.severity;
    const nextNote = typeof body.resolutionNote === "string" ? body.resolutionNote.trim().slice(0, 1000) : existing.resolution_note;

    await db.withTransaction(async (tx) => {
      await tx.query(
        `UPDATE site_feedback
         SET status = ?, severity = ?, resolution_note = ?, reviewed_by_user_id = ?
         WHERE id = ?`,
        [nextStatus, nextSeverity, nextNote || null, authUser.userId, existing.id]
      );

      if (Array.isArray(body.addChips) && body.addChips.length) {
        const cleanCodes = body.addChips.filter((c) => /^[a-z0-9_]{2,60}$/.test(String(c))).slice(0, 8);
        if (cleanCodes.length) {
          const ph = cleanCodes.map(() => "?").join(",");
          const chipRows = await tx.query(`SELECT id FROM feedback_chips WHERE chip_code IN (${ph}) AND is_active = 1`, cleanCodes);
          for (const chip of chipRows) {
            await tx.query(
              `INSERT IGNORE INTO feedback_chip_links (feedback_id, chip_id, source, assigned_by_user_id)
               VALUES (?, ?, 'manual', ?)`,
              [existing.id, chip.id, authUser.userId]
            );
          }
        }
      }

      if (Array.isArray(body.removeChips) && body.removeChips.length) {
        const cleanCodes = body.removeChips.filter((c) => /^[a-z0-9_]{2,60}$/.test(String(c))).slice(0, 8);
        if (cleanCodes.length) {
          const ph = cleanCodes.map(() => "?").join(",");
          await tx.query(
            `DELETE fcl FROM feedback_chip_links fcl
             JOIN feedback_chips fc ON fc.id = fcl.chip_id
             WHERE fcl.feedback_id = ? AND fc.chip_code IN (${ph})`,
            [existing.id, ...cleanCodes]
          );
        }
      }

      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "FEEDBACK_UPDATED",
        targetTable: "site_feedback",
        targetRecordId: publicCode,
        beforeState: { status: existing.status, severity: existing.severity },
        afterState: { status: nextStatus, severity: nextSeverity },
        req,
      });
    });

    const chipMap = await fetchFeedbackChipsMap(db, [existing.id]);
    sendJson(res, 200, {
      ok: true,
      publicCode,
      status: nextStatus,
      severity: nextSeverity,
      resolutionNote: nextNote || null,
      chips: chipMap.get(existing.id) || [],
    }); return true;
  }

  // 5. POST /api/v1/feedback/:publicCode/promote-ticket — Promover a maintenance_tickets
  const promoteMatch = path.match(/^\/api\/v1\/feedback\/(FB-\d{4}-\d{4,6})\/promote-ticket$/);
  if (method === "POST" && promoteMatch) {
    if (!isGlobalStaff(authUser)) {
      sendJson(res, 403, { ok: false, error: "forbidden_requires_mantenimiento_or_admin" }); return true;
    }
    const publicCode = promoteMatch[1];
    const existing = await db.queryOne("SELECT * FROM site_feedback WHERE public_code = ? LIMIT 1", [publicCode]);
    if (!existing) sendJson(res, 404, { ok: false, error: "feedback_not_found" }); return true;
    if (existing.promoted_ticket_id) {
      const existingTicket = await db.queryOne("SELECT ticket_code FROM maintenance_tickets WHERE id = ?", [existing.promoted_ticket_id]);
      sendJson(res, 200, { ok: true, ticketCode: existingTicket?.ticket_code || null, alreadyPromoted: true }); return true;
    }

    const category = TYPE_TO_TICKET_CATEGORY[existing.classified_type] || "ui_i18n_issue";
    const subject = `[${existing.public_code}] ${existing.module_code || "portal"} (${existing.classified_type})`.slice(0, 190);
    const description = `Origen: ${existing.page_path}\nIdioma UI: ${existing.ui_lang}\nComentario:\n${existing.comment_text}`;

    const ticketCode = await db.withTransaction(async (tx) => {
      const seqRow = await tx.queryOne("SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM maintenance_tickets FOR UPDATE");
      const code = `MNT-${new Date().getUTCFullYear()}-${String(seqRow?.next_id || 1).padStart(4, "0")}`;
      const ins = await tx.query(
        `INSERT INTO maintenance_tickets
           (ticket_code, reported_by_user_id, category, priority, status, subject, description)
         VALUES (?, ?, ?, ?, 'open', ?, ?)`,
        [code, existing.user_id, category, existing.severity, subject, description]
      );
      await tx.query(
        `UPDATE site_feedback
         SET promoted_ticket_id = ?, status = IF(status = 'new', 'triaged', status), reviewed_by_user_id = ?
         WHERE id = ?`,
        [ins.insertId, authUser.userId, existing.id]
      );
      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "FEEDBACK_PROMOTED_TO_TICKET",
        targetTable: "site_feedback",
        targetRecordId: publicCode,
        afterState: { ticketCode: code, category },
        req,
      });
      return code;
    });

    sendJson(res, 201, { ok: true, ticketCode, publicCode }); return true;
  }

  sendJson(res, 404, { ok: false, error: "feedback_endpoint_not_found" }); return true;
}
