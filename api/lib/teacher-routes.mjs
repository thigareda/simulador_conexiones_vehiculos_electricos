// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Rutas REST del Módulo Profesor Multi-Universidad e Invitaciones QR
 * Endpoints B.2 alineados exactamente con el esquema MariaDB (02_ddl + 09_migracion).
 */
import crypto from "node:crypto";
import {
  hashPassword,
  sha256Hex,
  randomTokenHex,
  serializeSessionCookie,
  getClientIp,
  hasRole,
} from "./security.mjs";

function generateJoinCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let code = "DDK-";
  for (let i = 0; i < 6; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function splitFullName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const firstName = (parts[0] || "Usuario").slice(0, 120);
  const lastName = (parts[1] || firstName).slice(0, 120);
  const secondLastName = parts.length > 2 ? parts.slice(2).join(" ").slice(0, 120) : null;
  return { firstName, lastName, secondLastName };
}

async function assertTeacherOwnsGroup(db, authUser, groupId) {
  if (hasRole(authUser, "admin_global")) {
    const g = await db.queryOne("SELECT * FROM course_groups WHERE id = ? AND deleted_at IS NULL", [groupId]);
    return g || null;
  }
  return db.queryOne(
    `SELECT cg.*
     FROM course_groups cg
     WHERE cg.id = ? AND cg.deleted_at IS NULL
       AND (cg.evaluator_teacher_id = ? OR EXISTS (
         SELECT 1 FROM course_group_teachers cgt
         WHERE cgt.group_id = cg.id AND cgt.teacher_user_id = ? AND cgt.is_active = 1
       ))`,
    [groupId, authUser.userId, authUser.userId]
  );
}

export async function handleTeacherRoutes(ctx) {
  const {
    req, res, method, path, reqUrl, db,
    COOKIE_NAME, SESSION_TTL,
    registerLimiter,
    sendJson, readJsonBody, authenticateRequest,
    isHttpsRequest, toUtcIso, parseUtcDateMs,
    writeAuditLog, loadFrozenAttemptQuestions,
  } = ctx;

  // ---------------------------------------------------------------------------
  // 1. Catálogo público de universidades y campus activos
  // ---------------------------------------------------------------------------
  if (method === "GET" && path === "/api/v1/institutions") {
    const institutions = await db.query(
      `SELECT id, code, name, institution_type, network_name
       FROM institutions WHERE is_active = 1 AND deleted_at IS NULL ORDER BY name ASC`
    );
    const campuses = await db.query(
      `SELECT id, institution_id, code, name, city, state_region
       FROM campuses WHERE is_active = 1 ORDER BY name ASC`
    );
    return sendJson(res, 200, { ok: true, institutions, campuses });
  }

  // ---------------------------------------------------------------------------
  // 2. Auto-registro inmediato de profesores de diversas universidades
  // ---------------------------------------------------------------------------
  if (method === "POST" && path === "/api/v1/teachers/register") {
    const ip = getClientIp(req);
    if (!registerLimiter.check(`teacher_reg:${ip}`)) {
      return sendJson(res, 429, { ok: false, error: "rate_limited" });
    }
    const body = await readJsonBody(req);
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const curp = String(body.curp || "").trim().toUpperCase();
    const rfc = String(body.rfc || "").trim().toUpperCase();
    const phone = String(body.phone || "").trim();
    const academicTitle = String(body.academicTitle || "Profesor Investigador").trim().slice(0, 120);

    if (fullName.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { ok: false, error: "invalid_teacher_identity" });
    }
    if (password.length < 8) {
      return sendJson(res, 400, { ok: false, error: "password_too_short" });
    }
    if (curp.length !== 18 || rfc.length < 12 || rfc.length > 13) {
      return sendJson(res, 400, { ok: false, error: "curp_and_rfc_invalid" });
    }

    const dup = await db.queryOne("SELECT id FROM users WHERE LOWER(email) = ? AND deleted_at IS NULL LIMIT 1", [email]);
    if (dup) {
      return sendJson(res, 409, { ok: false, error: "email_already_registered" });
    }

    const baseUser = email.split("@")[0].replace(/[^a-z0-9._-]/gi, "").slice(0, 28) || "profesor";
    const username = `${baseUser}.${randomTokenHex(2)}`;
    const publicId = crypto.randomUUID();
    const passHash = hashPassword(password);
    const rawToken = randomTokenHex(32);
    const tokenHash = sha256Hex(rawToken);
    const sessionUuid = crypto.randomUUID();
    const { firstName, lastName, secondLastName } = splitFullName(fullName);

    let createdUserId = null;
    let resolvedInstitutionId = null;
    let resolvedCampusId = null;

    await db.withTransaction(async (tx) => {
      if (body.institutionId) {
        const inst = await tx.queryOne("SELECT id FROM institutions WHERE id = ? AND is_active = 1 AND deleted_at IS NULL", [Number(body.institutionId)]);
        if (!inst) throw Object.assign(new Error("institution_not_found"), { statusCode: 404 });
        resolvedInstitutionId = inst.id;
        if (body.campusId) {
          const camp = await tx.queryOne("SELECT id FROM campuses WHERE id = ? AND institution_id = ?", [Number(body.campusId), inst.id]);
          if (camp) resolvedCampusId = camp.id;
        }
        if (!resolvedCampusId && body.newCampusName) {
          const cCode = `CAMP-${randomTokenHex(3).toUpperCase()}`;
          const insC = await tx.query(
            `INSERT INTO campuses (institution_id, code, name, city, state_region, is_active) VALUES (?, ?, ?, 'Por definir', 'México', 1)`,
            [resolvedInstitutionId, cCode, String(body.newCampusName).trim().slice(0, 160)]
          );
          resolvedCampusId = insC.insertId;
        }
        if (!resolvedCampusId) {
          const firstC = await tx.queryOne("SELECT id FROM campuses WHERE institution_id = ? LIMIT 1", [resolvedInstitutionId]);
          resolvedCampusId = firstC?.id || null;
        }
      } else {
        const newInstName = String(body.newInstitutionName || "").trim();
        if (newInstName.length < 3) {
          throw Object.assign(new Error("institution_required"), { statusCode: 400 });
        }
        const instCode = String(body.newInstitutionCode || `UNI-${randomTokenHex(3).toUpperCase()}`).trim().toUpperCase().slice(0, 30);
        const networkName = String(body.networkName || "Red Universitaria").trim().slice(0, 100);
        const insI = await tx.query(
          `INSERT INTO institutions (code, name, network_name, institution_type, is_active)
           VALUES (?, ?, ?, 'public_university', 1)`,
          [instCode, newInstName.slice(0, 190), networkName]
        );
        resolvedInstitutionId = insI.insertId;
        const campusName = String(body.newCampusName || "Campus Principal").trim().slice(0, 160);
        const insC = await tx.query(
          `INSERT INTO campuses (institution_id, code, name, city, state_region, is_active) VALUES (?, ?, ?, 'Por definir', 'México', 1)`,
          [resolvedInstitutionId, `${instCode}-01`.slice(0, 40), campusName]
        );
        resolvedCampusId = insC.insertId;
      }

      const insU = await tx.query(
        `INSERT INTO users (public_id, username, email, password_hash, password_algo, primary_role_hint, account_status, last_login_at)
         VALUES (?, ?, ?, ?, 'scrypt', 'profesor_evaluador', 'active', UTC_TIMESTAMP(3))`,
        [publicId, username, email, passHash]
      );
      createdUserId = insU.insertId;

      await tx.query(
        `INSERT INTO user_profiles (user_id, display_name, first_name, last_name, second_last_name, academic_title)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [createdUserId, fullName.slice(0, 120), firstName, lastName, secondLastName, academicTitle]
      );

      await tx.query(
        `INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled)
         VALUES (?, 'es', 'sky', 1, 1)`,
        [createdUserId]
      );

      await tx.query(
        `INSERT INTO user_sensitive_data (user_id, curp, rfc, mobile_phone, institutional_verified)
         VALUES (?, ?, ?, ?, 0)`,
        [createdUserId, curp, rfc, phone || null]
      );

      const roleRow = await tx.queryOne("SELECT id FROM roles WHERE code = 'profesor_evaluador' LIMIT 1");
      if (roleRow) {
        await tx.query(
          `INSERT INTO user_roles (user_id, role_id, institution_id, assignment_note, is_active)
           VALUES (?, ?, ?, 'Auto-registro docente multi-universidad', 1)`,
          [createdUserId, roleRow.id, resolvedInstitutionId]
        );
      }

      const noviceRank = await tx.queryOne("SELECT id FROM gamification_ranks WHERE rank_code = 'novato' LIMIT 1");
      if (noviceRank) {
        await tx.query(
          `INSERT INTO user_gamification_state (user_id, current_rank_id, current_level, total_xp_points, spendable_coins, current_streak_days, best_streak_days, last_activity_date)
           VALUES (?, ?, 1, 0, 0, 1, 1, UTC_DATE())`,
          [createdUserId, noviceRank.id]
        );
      }

      await tx.query(
        `INSERT INTO user_sessions (session_token_id, user_id, token_sha256, auth_method, ip_address, user_agent, next_redirect_path, expires_at)
         VALUES (?, ?, ?, 'local_password', ?, ?, '/profesor/index.html', DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))`,
        [sessionUuid, createdUserId, tokenHash, ip, String(req.headers["user-agent"] || "").slice(0, 255), SESSION_TTL]
      );

      await writeAuditLog(tx, {
        actorUserId: createdUserId,
        actorRoleCode: "profesor_evaluador",
        actionCode: "TEACHER_SELF_REGISTERED",
        targetTable: "users",
        targetRecordId: createdUserId,
        afterState: { institutionId: resolvedInstitutionId, campusId: resolvedCampusId, email },
        req,
      });
    });

    return sendJson(res, 201, {
      ok: true,
      user: {
        publicId,
        username,
        displayName: fullName,
        email,
        primaryRole: "profesor_evaluador",
        institutionId: resolvedInstitutionId,
        campusId: resolvedCampusId,
      },
    }, {
      "Set-Cookie": serializeSessionCookie(COOKIE_NAME, rawToken, SESSION_TTL, isHttpsRequest(req)),
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Aceptación pública de invitación QR / Enlace (Alumno crea su contraseña)
  // ---------------------------------------------------------------------------
  const pubInviteMatch = path.match(/^\/api\/v1\/invites\/([A-Za-z0-9\-_]+)$/);
  if (method === "GET" && pubInviteMatch) {
    const tokenOrCode = pubInviteMatch[1];
    const row = await db.queryOne(
      `SELECT gil.id, gil.token, gil.join_code, gil.label, gil.expires_at, gil.max_uses, gil.uses_count, gil.is_active, gil.revoked_at,
              cg.id AS group_id, cg.group_code, cg.name AS group_name, cg.max_students, cg.allow_self_enroll,
              c.title_es AS course_title,
              inst.name AS institution_name,
              camp.name AS campus_name,
              COALESCE(up.display_name, u.username) AS teacher_name
       FROM group_invite_links gil
       JOIN course_groups cg ON cg.id = gil.group_id
       JOIN courses c ON c.id = cg.course_id
       JOIN campuses camp ON camp.id = cg.campus_id
       JOIN institutions inst ON inst.id = camp.institution_id
       JOIN users u ON u.id = cg.evaluator_teacher_id
       LEFT JOIN user_profiles up ON up.user_id = u.id
       WHERE (gil.token = ? OR gil.join_code = ?) AND cg.deleted_at IS NULL
       LIMIT 1`,
      [tokenOrCode, tokenOrCode]
    );
    if (!row) return sendJson(res, 404, { ok: false, error: "invite_not_found", status: "not_found" });

    const expMs = row.expires_at ? parseUtcDateMs(row.expires_at) : NaN;
    const isExpired = Number.isFinite(expMs) && expMs <= Date.now();
    const isRevoked = !row.is_active || Boolean(row.revoked_at) || !row.allow_self_enroll;
    const isFull = row.max_uses != null && Number(row.uses_count) >= Number(row.max_uses);
    const status = isRevoked ? "revoked" : (isExpired ? "expired" : (isFull ? "full" : "valid"));

    return sendJson(res, 200, {
      ok: true,
      status,
      invite: {
        groupCode: row.group_code,
        groupName: row.group_name,
        courseTitle: row.course_title,
        institutionName: row.institution_name,
        campusName: row.campus_name,
        teacherName: row.teacher_name,
        label: row.label,
        expiresAt: toUtcIso(row.expires_at),
      },
    });
  }

  const regJoinMatch = path.match(/^\/api\/v1\/invites\/([A-Za-z0-9\-_]+)\/register-and-join$/);
  if (method === "POST" && regJoinMatch) {
    const ip = getClientIp(req);
    if (!registerLimiter.check(`invite_reg:${ip}`)) {
      return sendJson(res, 429, { ok: false, error: "rate_limited" });
    }
    const tokenOrCode = regJoinMatch[1];
    const body = await readJsonBody(req);
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const matricula = String(body.matricula || "").trim().slice(0, 40);
    const password = String(body.password || "");

    if (fullName.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { ok: false, error: "invalid_student_data" });
    }
    if (password.length < 8) {
      return sendJson(res, 400, { ok: false, error: "password_too_short" });
    }

    const invite = await db.queryOne(
      `SELECT gil.*, cg.campus_id, cg.max_students, cg.allow_self_enroll, camp.institution_id
       FROM group_invite_links gil
       JOIN course_groups cg ON cg.id = gil.group_id
       JOIN campuses camp ON camp.id = cg.campus_id
       WHERE (gil.token = ? OR gil.join_code = ?) AND cg.deleted_at IS NULL
       LIMIT 1`,
      [tokenOrCode, tokenOrCode]
    );
    if (!invite) return sendJson(res, 404, { ok: false, error: "invite_not_found" });

    const expMs = invite.expires_at ? parseUtcDateMs(invite.expires_at) : NaN;
    if (!invite.is_active || invite.revoked_at || !invite.allow_self_enroll) {
      return sendJson(res, 410, { ok: false, error: "invite_revoked" });
    }
    if (Number.isFinite(expMs) && expMs <= Date.now()) {
      return sendJson(res, 410, { ok: false, error: "invite_expired" });
    }
    if (invite.max_uses != null && Number(invite.uses_count) >= Number(invite.max_uses)) {
      return sendJson(res, 409, { ok: false, error: "invite_full" });
    }

    const dup = await db.queryOne("SELECT id FROM users WHERE LOWER(email) = ? AND deleted_at IS NULL LIMIT 1", [email]);
    if (dup) {
      return sendJson(res, 409, { ok: false, error: "email_already_registered" });
    }

    const activeCountRow = await db.queryOne(
      `SELECT COUNT(*) AS n FROM enrollments WHERE group_id = ? AND academic_status = 'active' AND deleted_at IS NULL`,
      [invite.group_id]
    );
    if (Number(activeCountRow?.n || 0) >= Number(invite.max_students || 40)) {
      return sendJson(res, 409, { ok: false, error: "group_full" });
    }

    const baseUser = email.split("@")[0].replace(/[^a-z0-9._-]/gi, "").slice(0, 28) || "alumno";
    const username = `${baseUser}.${randomTokenHex(2)}`;
    const publicId = crypto.randomUUID();
    const passHash = hashPassword(password);
    const rawToken = randomTokenHex(32);
    const tokenHash = sha256Hex(rawToken);
    const sessionUuid = crypto.randomUUID();
    const { firstName, lastName, secondLastName } = splitFullName(fullName);
    let createdUserId = null;

    await db.withTransaction(async (tx) => {
      const insU = await tx.query(
        `INSERT INTO users (public_id, username, email, password_hash, password_algo, primary_role_hint, account_status, last_login_at)
         VALUES (?, ?, ?, ?, 'scrypt', 'alumno', 'active', UTC_TIMESTAMP(3))`,
        [publicId, username, email, passHash]
      );
      createdUserId = insU.insertId;

      await tx.query(
        `INSERT INTO user_profiles (user_id, display_name, first_name, last_name, second_last_name, student_enrollment_code)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [createdUserId, fullName.slice(0, 120), firstName, lastName, secondLastName, matricula || null]
      );

      await tx.query(
        `INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled)
         VALUES (?, 'es', 'sky', 1, 1)`,
        [createdUserId]
      );

      const roleRow = await tx.queryOne("SELECT id FROM roles WHERE code = 'alumno' LIMIT 1");
      if (roleRow) {
        await tx.query(
          `INSERT INTO user_roles (user_id, role_id, institution_id, assignment_note, is_active)
           VALUES (?, ?, ?, 'Auto-registro vía invitación QR/enlace', 1)`,
          [createdUserId, roleRow.id, invite.institution_id]
        );
      }

      const noviceRank = await tx.queryOne("SELECT id FROM gamification_ranks WHERE rank_code = 'novato' LIMIT 1");
      if (noviceRank) {
        await tx.query(
          `INSERT INTO user_gamification_state (user_id, current_rank_id, current_level, total_xp_points, spendable_coins, current_streak_days, best_streak_days, last_activity_date)
           VALUES (?, ?, 1, 0, 0, 1, 1, UTC_DATE())`,
          [createdUserId, noviceRank.id]
        );
      }

      const insE = await tx.query(
        `INSERT INTO enrollments (group_id, student_user_id, academic_status, attempt_number, progress_pct)
         VALUES (?, ?, 'active', 1, 0.00)`,
        [invite.group_id, createdUserId]
      );

      await tx.query(`UPDATE group_invite_links SET uses_count = uses_count + 1 WHERE id = ?`, [invite.id]);
      await tx.query(
        `INSERT INTO group_invite_redemptions (invite_id, student_user_id, enrollment_id, was_new_account, ip_hash)
         VALUES (?, ?, ?, 1, ?)`,
        [invite.id, createdUserId, insE.insertId, sha256Hex(ip)]
      );

      await tx.query(
        `INSERT INTO user_sessions (session_token_id, user_id, token_sha256, auth_method, ip_address, user_agent, next_redirect_path, expires_at)
         VALUES (?, ?, ?, 'local_password', ?, ?, '/hub.html', DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))`,
        [sessionUuid, createdUserId, tokenHash, ip, String(req.headers["user-agent"] || "").slice(0, 255), SESSION_TTL]
      );
    });

    return sendJson(res, 201, {
      ok: true,
      joinedGroupId: invite.group_id,
      user: { publicId, username, displayName: fullName, email, primaryRole: "alumno" },
    }, {
      "Set-Cookie": serializeSessionCookie(COOKIE_NAME, rawToken, SESSION_TTL, isHttpsRequest(req)),
    });
  }

  const authJoinMatch = path.match(/^\/api\/v1\/invites\/([A-Za-z0-9\-_]+)\/join$/);
  if (method === "POST" && authJoinMatch) {
    const authUser = await authenticateRequest(req, db, COOKIE_NAME);
    if (!authUser) return sendJson(res, 401, { ok: false, error: "unauthorized" });
    const tokenOrCode = authJoinMatch[1];

    const invite = await db.queryOne(
      `SELECT gil.*, cg.max_students, cg.allow_self_enroll
       FROM group_invite_links gil
       JOIN course_groups cg ON cg.id = gil.group_id
       WHERE (gil.token = ? OR gil.join_code = ?) AND cg.deleted_at IS NULL
       LIMIT 1`,
      [tokenOrCode, tokenOrCode]
    );
    if (!invite) return sendJson(res, 404, { ok: false, error: "invite_not_found" });
    const expMs = invite.expires_at ? parseUtcDateMs(invite.expires_at) : NaN;
    if (!invite.is_active || invite.revoked_at || !invite.allow_self_enroll) {
      return sendJson(res, 410, { ok: false, error: "invite_revoked" });
    }
    if (Number.isFinite(expMs) && expMs <= Date.now()) {
      return sendJson(res, 410, { ok: false, error: "invite_expired" });
    }

    const existing = await db.queryOne(
      `SELECT id, academic_status, deleted_at FROM enrollments WHERE group_id = ? AND student_user_id = ? LIMIT 1`,
      [invite.group_id, authUser.userId]
    );
    if (existing && !existing.deleted_at && existing.academic_status === "active") {
      return sendJson(res, 200, { ok: true, alreadyEnrolled: true, groupId: invite.group_id });
    }

    await db.withTransaction(async (tx) => {
      let enrollmentId = existing?.id || null;
      if (existing) {
        await tx.query(
          `UPDATE enrollments SET academic_status = 'active', deleted_at = NULL WHERE id = ?`,
          [existing.id]
        );
      } else {
        const insE = await tx.query(
          `INSERT INTO enrollments (group_id, student_user_id, academic_status, attempt_number, progress_pct)
           VALUES (?, ?, 'active', 1, 0.00)`,
          [invite.group_id, authUser.userId]
        );
        enrollmentId = insE.insertId;
      }
      await tx.query(`UPDATE group_invite_links SET uses_count = uses_count + 1 WHERE id = ?`, [invite.id]);
      await tx.query(
        `INSERT INTO group_invite_redemptions (invite_id, student_user_id, enrollment_id, was_new_account, ip_hash)
         VALUES (?, ?, ?, 0, ?)`,
        [invite.id, authUser.userId, enrollmentId, sha256Hex(getClientIp(req))]
      );
    });

    return sendJson(res, 200, { ok: true, alreadyEnrolled: false, groupId: invite.group_id });
  }

  // ---------------------------------------------------------------------------
  // 4. Endpoints protegidos para Profesor Evaluador (/api/v1/teacher/*)
  // ---------------------------------------------------------------------------
  if (!path.startsWith("/api/v1/teacher/")) {
    return false;
  }

  const authUser = await authenticateRequest(req, db, COOKIE_NAME);
  if (!authUser) {
    sendJson(res, 401, { ok: false, error: "unauthorized" });
    return true;
  }
  if (!hasRole(authUser, "profesor_evaluador", "admin_global")) {
    sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor_evaluador" });
    return true;
  }

  // GET /api/v1/teacher/groups
  if (method === "GET" && path === "/api/v1/teacher/groups") {
    const isAdmin = hasRole(authUser, "admin_global");
    const groups = await db.query(
      `SELECT cg.id, cg.group_code, cg.name, cg.schedule_summary, cg.max_students, cg.group_status, cg.allow_self_enroll,
              c.title_es AS course_title, camp.name AS campus_name, inst.name AS institution_name,
              (SELECT COUNT(*) FROM enrollments e WHERE e.group_id = cg.id AND e.academic_status = 'active' AND e.deleted_at IS NULL) AS active_students
       FROM course_groups cg
       JOIN courses c ON c.id = cg.course_id
       JOIN campuses camp ON camp.id = cg.campus_id
       JOIN institutions inst ON inst.id = camp.institution_id
       WHERE cg.deleted_at IS NULL
         ${isAdmin ? "" : "AND (cg.evaluator_teacher_id = ? OR EXISTS (SELECT 1 FROM course_group_teachers cgt WHERE cgt.group_id = cg.id AND cgt.teacher_user_id = ? AND cgt.is_active = 1))"}
       ORDER BY cg.created_at DESC`,
      isAdmin ? [] : [authUser.userId, authUser.userId]
    );
    sendJson(res, 200, { ok: true, groups });
    return true;
  }

  // POST /api/v1/teacher/groups
  if (method === "POST" && path === "/api/v1/teacher/groups") {
    const body = await readJsonBody(req);
    const name = String(body.name || "").trim();
    const groupCode = String(body.groupCode || `GRP-${randomTokenHex(3).toUpperCase()}`).trim().toUpperCase().slice(0, 40);
    const maxStudents = Math.max(1, Math.min(500, Number(body.maxStudents || 40)));
    const scheduleSummary = String(body.scheduleSummary || "").trim().slice(0, 160) || null;
    if (name.length < 2) {
      sendJson(res, 400, { ok: false, error: "invalid_group_name" });
      return true;
    }

    const teacherRole = await db.queryOne(
      `SELECT institution_id FROM user_roles WHERE user_id = ? AND is_active = 1 AND institution_id IS NOT NULL ORDER BY id ASC LIMIT 1`,
      [authUser.userId]
    );
    let campusId = body.campusId ? Number(body.campusId) : null;
    if (!campusId && teacherRole?.institution_id) {
      const c = await db.queryOne("SELECT id FROM campuses WHERE institution_id = ? AND is_active = 1 ORDER BY id ASC LIMIT 1", [teacherRole.institution_id]);
      campusId = c?.id || null;
    }
    if (!campusId) {
      const c = await db.queryOne("SELECT id FROM campuses WHERE is_active = 1 ORDER BY id ASC LIMIT 1");
      campusId = c?.id || null;
    }
    const course = await db.queryOne("SELECT id FROM courses WHERE is_active = 1 ORDER BY id ASC LIMIT 1");
    const term = await db.queryOne("SELECT id FROM academic_terms ORDER BY is_current DESC, id DESC LIMIT 1");
    if (!campusId || !course || !term) {
      sendJson(res, 400, { ok: false, error: "missing_academic_catalog" });
      return true;
    }

    let createdId = null;
    await db.withTransaction(async (tx) => {
      const ins = await tx.query(
        `INSERT INTO course_groups (term_id, campus_id, course_id, evaluator_teacher_id, group_code, name, schedule_summary, max_students, group_status, allow_self_enroll)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'in_progress', 1)`,
        [term.id, campusId, course.id, authUser.userId, groupCode, name.slice(0, 150), scheduleSummary, maxStudents]
      );
      createdId = ins.insertId;
      await tx.query(
        `INSERT IGNORE INTO course_group_teachers (group_id, teacher_user_id, assignment_role, assigned_by_user_id, is_active)
         VALUES (?, ?, 'titular', ?, 1)`,
        [createdId, authUser.userId, authUser.userId]
      );
      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "GROUP_CREATED",
        targetTable: "course_groups",
        targetRecordId: createdId,
        afterState: { groupCode, name },
        req,
      });
    });

    sendJson(res, 201, { ok: true, groupId: createdId, groupCode, name });
    return true;
  }

  // PATCH /api/v1/teacher/groups/:id
  const patchGroupMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)$/);
  if (method === "PATCH" && patchGroupMatch) {
    const groupId = Number(patchGroupMatch[1]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    const body = await readJsonBody(req);
    const name = body.name ? String(body.name).trim().slice(0, 150) : group.name;
    const schedule = body.scheduleSummary !== undefined ? String(body.scheduleSummary || "").slice(0, 160) : group.schedule_summary;
    const maxStudents = body.maxStudents ? Math.max(1, Math.min(500, Number(body.maxStudents))) : group.max_students;
    const allowSelf = body.allowSelfEnroll !== undefined ? (body.allowSelfEnroll ? 1 : 0) : group.allow_self_enroll;
    await db.query(
      `UPDATE course_groups SET name = ?, schedule_summary = ?, max_students = ?, allow_self_enroll = ? WHERE id = ?`,
      [name, schedule, maxStudents, allowSelf, groupId]
    );
    sendJson(res, 200, { ok: true, groupId, name, maxStudents, allowSelfEnroll: Boolean(allowSelf) });
    return true;
  }

  // GET / POST /api/v1/teacher/groups/:id/invites
  const invitesMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/invites$/);
  if (invitesMatch && (method === "GET" || method === "POST")) {
    const groupId = Number(invitesMatch[1]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    if (method === "GET") {
      const invites = await db.query(
        `SELECT id, token, join_code, label, expires_at, max_uses, uses_count, is_active, revoked_at, created_at
         FROM group_invite_links WHERE group_id = ? ORDER BY created_at DESC`,
        [groupId]
      );
      sendJson(res, 200, { ok: true, invites });
      return true;
    }
    const body = await readJsonBody(req);
    const token = crypto.randomUUID();
    const joinCode = generateJoinCode();
    const label = String(body.label || `Invitación ${group.group_code}`).trim().slice(0, 120);
    const expiresDays = body.expiresDays != null ? Math.max(1, Math.min(365, Number(body.expiresDays))) : Number(group.default_invite_expires_days || 30);
    const maxUses = body.maxUses ? Math.max(1, Math.min(1000, Number(body.maxUses))) : null;

    const ins = await db.query(
      `INSERT INTO group_invite_links (group_id, created_by_teacher_id, token, join_code, label, expires_at, max_uses, is_active)
       VALUES (?, ?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? DAY), ?, 1)`,
      [groupId, authUser.userId, token, joinCode, label, expiresDays, maxUses]
    );
    sendJson(res, 201, {
      ok: true,
      invite: {
        id: ins.insertId,
        token,
        joinCode,
        label,
        maxUses,
        invitePath: `/unirse.html?invite=${token}`,
      },
    });
    return true;
  }

  // DELETE /api/v1/teacher/groups/:id/invites/:inviteId
  const delInviteMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/invites\/(\d+)$/);
  if (method === "DELETE" && delInviteMatch) {
    const groupId = Number(delInviteMatch[1]);
    const inviteId = Number(delInviteMatch[2]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    await db.query(
      `UPDATE group_invite_links SET is_active = 0, revoked_at = UTC_TIMESTAMP(3) WHERE id = ? AND group_id = ?`,
      [inviteId, groupId]
    );
    sendJson(res, 200, { ok: true, revoked: true, inviteId });
    return true;
  }

  // GET /api/v1/teacher/students
  if (method === "GET" && path === "/api/v1/teacher/students") {
    const qGroupId = reqUrl.searchParams.get("groupId");
    const qSearch = String(reqUrl.searchParams.get("q") || "").trim();
    const isAdmin = hasRole(authUser, "admin_global");
    const params = [];
    let where = "WHERE 1=1";
    if (!isAdmin) {
      where += " AND (r.titular_teacher_id = ? OR EXISTS (SELECT 1 FROM course_group_teachers cgt WHERE cgt.group_id = r.group_id AND cgt.teacher_user_id = ? AND cgt.is_active = 1))";
      params.push(authUser.userId, authUser.userId);
    }
    if (qGroupId) {
      where += " AND r.group_id = ?";
      params.push(Number(qGroupId));
    }
    if (qSearch) {
      const like = `%${qSearch}%`;
      where += " AND (r.full_name LIKE ? OR r.email LIKE ? OR r.matricula LIKE ?)";
      params.push(like, like, like);
    }
    const students = await db.query(
      `SELECT r.* FROM vw_teacher_group_roster r ${where} ORDER BY r.full_name ASC, r.group_code ASC LIMIT 500`,
      params
    );
    sendJson(res, 200, { ok: true, students });
    return true;
  }

  // POST /api/v1/teacher/groups/:id/enroll
  const enrollMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/enroll$/);
  if (method === "POST" && enrollMatch) {
    const groupId = Number(enrollMatch[1]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    const body = await readJsonBody(req);
    const studentId = Number(body.studentUserId);
    if (!studentId) {
      sendJson(res, 400, { ok: false, error: "student_required" });
      return true;
    }
    await db.query(
      `INSERT INTO enrollments (group_id, student_user_id, academic_status, attempt_number, progress_pct)
       VALUES (?, ?, 'active', 1, 0.00)
       ON DUPLICATE KEY UPDATE academic_status = 'active', deleted_at = NULL`,
      [groupId, studentId]
    );
    sendJson(res, 200, { ok: true, groupId, studentUserId: studentId });
    return true;
  }

  // POST /api/v1/teacher/students/:studentId/assign-groups
  const assignMatch = path.match(/^\/api\/v1\/teacher\/students\/(\d+)\/assign-groups$/);
  if (method === "POST" && assignMatch) {
    const studentId = Number(assignMatch[1]);
    const body = await readJsonBody(req);
    const groupIds = Array.isArray(body.groupIds) ? body.groupIds.map(Number).filter(Boolean) : [];
    if (!groupIds.length) {
      sendJson(res, 400, { ok: false, error: "group_ids_required" });
      return true;
    }
    for (const gid of groupIds) {
      const owns = await assertTeacherOwnsGroup(db, authUser, gid);
      if (!owns) {
        sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
        return true;
      }
    }
    await db.withTransaction(async (tx) => {
      if (body.replaceExisting) {
        await tx.query(
          `UPDATE enrollments e
           JOIN course_groups cg ON cg.id = e.group_id
           SET e.academic_status = 'dropped', e.deleted_at = UTC_TIMESTAMP(3)
           WHERE e.student_user_id = ? AND cg.evaluator_teacher_id = ?`,
          [studentId, authUser.userId]
        );
      }
      for (const gid of groupIds) {
        await tx.query(
          `INSERT INTO enrollments (group_id, student_user_id, academic_status, attempt_number, progress_pct)
           VALUES (?, ?, 'active', 1, 0.00)
           ON DUPLICATE KEY UPDATE academic_status = 'active', deleted_at = NULL`,
          [gid, studentId]
        );
      }
    });
    sendJson(res, 200, { ok: true, studentUserId: studentId, groupIds });
    return true;
  }

  // DELETE /api/v1/teacher/groups/:id/students/:studentId (baja lógica)
  const dropMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/students\/(\d+)$/);
  if (method === "DELETE" && dropMatch) {
    const groupId = Number(dropMatch[1]);
    const studentId = Number(dropMatch[2]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    await db.withTransaction(async (tx) => {
      await tx.query(
        `UPDATE enrollments SET academic_status = 'dropped', deleted_at = UTC_TIMESTAMP(3)
         WHERE group_id = ? AND student_user_id = ?`,
        [groupId, studentId]
      );
      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "STUDENT_DROPPED_FROM_GROUP",
        targetTable: "enrollments",
        targetRecordId: `${groupId}:${studentId}`,
        afterState: { academic_status: "dropped" },
        req,
      });
    });
    sendJson(res, 200, { ok: true, dropped: true, groupId, studentUserId: studentId });
    return true;
  }

  // GET /api/v1/teacher/groups/:id/evaluations
  const groupEvalMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/evaluations$/);
  if (method === "GET" && groupEvalMatch) {
    const groupId = Number(groupEvalMatch[1]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    const attempts = await db.query(
      `SELECT ea.attempt_code, ea.student_user_id, ea.bank_version, ea.status, ea.total_questions,
              ea.correct_count, ea.score_partial, ea.auto_score_pct, ea.teacher_override_score_pct,
              ea.infractions_count, ea.started_at, ea.finished_at,
              COALESCE(up.display_name, u.username) AS student_name, up.student_enrollment_code AS matricula
       FROM eval_attempts ea
       JOIN enrollments e ON e.student_user_id = ea.student_user_id AND e.group_id = ? AND e.deleted_at IS NULL
       JOIN users u ON u.id = ea.student_user_id
       LEFT JOIN user_profiles up ON up.user_id = u.id
       ORDER BY ea.started_at DESC LIMIT 300`,
      [groupId]
    );
    const exams = await db.query(
      `SELECT id, exam_code, title, exam_mode, progressive_order, seconds_per_question_v2, total_seconds_v2, release_at, is_active
       FROM eval_exams WHERE group_id = ? OR group_id IS NULL ORDER BY id ASC`,
      [groupId]
    );
    sendJson(res, 200, { ok: true, groupId, attempts, exams });
    return true;
  }

  // GET /api/v1/teacher/attempts/:code
  const tAttemptMatch = path.match(/^\/api\/v1\/teacher\/attempts\/([A-Za-z0-9\-_]+)$/);
  if (method === "GET" && tAttemptMatch) {
    const code = tAttemptMatch[1];
    const attempt = await db.queryOne(
      `SELECT ea.*, cg.id AS group_id
       FROM eval_attempts ea
       LEFT JOIN enrollments e ON e.id = ea.enrollment_id
       LEFT JOIN course_groups cg ON cg.id = e.group_id
       WHERE ea.attempt_code = ?`,
      [code]
    );
    if (!attempt) {
      sendJson(res, 404, { ok: false, error: "attempt_not_found" });
      return true;
    }
    if (!hasRole(authUser, "admin_global")) {
      const gid = attempt.group_id;
      const owns = gid ? await assertTeacherOwnsGroup(db, authUser, gid) : null;
      if (!owns) {
        sendJson(res, 403, { ok: false, error: "forbidden_attempt_access" });
        return true;
      }
    }
    const questions = await loadFrozenAttemptQuestions(db, attempt.id);
    sendJson(res, 200, { ok: true, attemptCode: code, bankVersion: attempt.bank_version, questions });
    return true;
  }

  // POST /api/v1/teacher/groups/:id/exams & PATCH /api/v1/teacher/exams/:id
  const createExamMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/exams$/);
  if (method === "POST" && createExamMatch) {
    const groupId = Number(createExamMatch[1]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    const body = await readJsonBody(req);
    const examCode = `EX-${randomTokenHex(3).toUpperCase()}`;
    const title = String(body.title || `Evaluación ${group.group_code}`).trim().slice(0, 160);
    const examMode = body.examMode === "practice" ? "practice" : "graded_exam";
    const progressiveOrder = body.progressiveOrder === false ? 0 : 1;
    const secPerQ = Math.max(10, Math.min(180, Number(body.secondsPerQuestionV2 || 30)));
    const totalSec = Math.max(60, Math.min(3600, Number(body.totalSecondsV2 || 300)));
    const releaseAt = body.releaseAt ? new Date(body.releaseAt).toISOString().slice(0, 23).replace("T", " ") : new Date().toISOString().slice(0, 23).replace("T", " ");

    const ins = await db.query(
      `INSERT INTO eval_exams (exam_code, course_id, group_id, configured_by_teacher_id, title, question_count,
         seconds_per_question, total_seconds, composition_json, composition_v2_json, exam_mode, progressive_order,
         seconds_per_question_v2, total_seconds_v2, max_infractions, release_at, is_active)
       VALUES (?, ?, ?, ?, ?, 10, 16, 165, ?, ?, ?, ?, ?, ?, 2, ?, 1)`,
      [
        examCode,
        group.course_id,
        groupId,
        authUser.userId,
        title,
        JSON.stringify({ mc: 6, case: 2, dynamic: 2 }),
        JSON.stringify(body.compositionV2 || { multiple_choice: 5, negative_choice: 2, matching_columns: 1, image_hotspot: 1, scenario_branching: 1 }),
        examMode,
        progressiveOrder,
        secPerQ,
        totalSec,
        releaseAt,
      ]
    );
    sendJson(res, 201, { ok: true, examId: ins.insertId, examCode, examMode });
    return true;
  }

  const patchExamMatch = path.match(/^\/api\/v1\/teacher\/exams\/(\d+)$/);
  if (method === "PATCH" && patchExamMatch) {
    const examId = Number(patchExamMatch[1]);
    const exam = await db.queryOne("SELECT * FROM eval_exams WHERE id = ?", [examId]);
    if (!exam) {
      sendJson(res, 404, { ok: false, error: "exam_not_found" });
      return true;
    }
    if (exam.group_id && !(await assertTeacherOwnsGroup(db, authUser, exam.group_id))) {
      sendJson(res, 403, { ok: false, error: "forbidden_exam_access" });
      return true;
    }
    const body = await readJsonBody(req);
    const examMode = body.examMode === "practice" ? "practice" : (body.examMode === "graded_exam" ? "graded_exam" : exam.exam_mode);
    const progressiveOrder = body.progressiveOrder !== undefined ? (body.progressiveOrder ? 1 : 0) : exam.progressive_order;
    const secPerQ = body.secondsPerQuestionV2 ? Number(body.secondsPerQuestionV2) : exam.seconds_per_question_v2;
    const totalSec = body.totalSecondsV2 ? Number(body.totalSecondsV2) : exam.total_seconds_v2;
    const releaseAt = body.releaseNow
      ? new Date().toISOString().slice(0, 23).replace("T", " ")
      : (body.releaseAt ? new Date(body.releaseAt).toISOString().slice(0, 23).replace("T", " ") : exam.release_at);

    await db.query(
      `UPDATE eval_exams SET exam_mode = ?, progressive_order = ?, seconds_per_question_v2 = ?, total_seconds_v2 = ?, release_at = ? WHERE id = ?`,
      [examMode, progressiveOrder, secPerQ, totalSec, releaseAt, examId]
    );
    sendJson(res, 200, { ok: true, examId, examMode, progressiveOrder: Boolean(progressiveOrder) });
    return true;
  }

  // GET /api/v1/teacher/groups/:id/grades.csv
  const csvMatch = path.match(/^\/api\/v1\/teacher\/groups\/(\d+)\/grades\.csv$/);
  if (method === "GET" && csvMatch) {
    const groupId = Number(csvMatch[1]);
    const group = await assertTeacherOwnsGroup(db, authUser, groupId);
    if (!group) {
      sendJson(res, 403, { ok: false, error: "forbidden_group_access" });
      return true;
    }
    const rows = await db.query(
      `SELECT full_name, matricula, email, academic_status, origen_alta, total_intentos, mejor_puntaje_pct, infracciones_acumuladas, sims_completadas
       FROM vw_teacher_group_roster WHERE group_id = ? ORDER BY full_name ASC`,
      [groupId]
    );
    const header = "Nombre,Matricula,Correo,Estatus,Origen,Intentos,Mejor_Puntaje_Pct,Infracciones,Sims_Completadas";
    const lines = [header, ...rows.map(r => [
      csvCell(r.full_name), csvCell(r.matricula), csvCell(r.email), csvCell(r.academic_status),
      csvCell(r.origen_alta), csvCell(r.total_intentos || 0), csvCell(r.mejor_puntaje_pct ?? ""),
      csvCell(r.infracciones_acumuladas || 0), csvCell(r.sims_completadas || 0)
    ].join(","))];
    const csvBody = "\uFEFF" + lines.join("\n");
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="boleta_${group.group_code}.csv"`,
      "Cache-Control": "no-store",
    });
    res.end(csvBody);
    return true;
  }

  return false;
}
