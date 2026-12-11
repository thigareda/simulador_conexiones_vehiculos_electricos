// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Rutas del Sistema Experto de Fallas AMEF (/api/v1/diag/*)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const MEDIA_FALLAS_DIR = path.resolve(here, "../../site/media/fallas");
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
const createFaultHits = new Map();

function checkCreateRateLimit(ip) {
  const now = Date.now();
  const windowMs = 3600_000;
  let entry = createFaultHits.get(ip);
  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + windowMs };
    createFaultHits.set(ip, entry);
    return true;
  }
  entry.count++;
  return entry.count <= 20;
}

function computeAp(s, o, d) {
  const rpn = s * o * d;
  if (s >= 9 || (s >= 7 && o >= 6) || rpn > 200) return "H";
  if (rpn > 100 || s >= 7) return "M";
  return "L";
}

function trunc(val, max) {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > max ? s.slice(0, max) : s;
}

function readRawBinary(req, maxBytes = MAX_IMAGE_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error("Imagen excede el máximo de 4 MB"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", (err) => reject(err));
  });
}

function detectImageType(buf, contentType) {
  if (!buf || buf.length < 8) return null;
  const ct = String(contentType || "").toLowerCase().split(";")[0].trim();
  const isJpegMagic = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPngMagic =
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a;
  if (isJpegMagic && (!ct || ct === "image/jpeg" || ct === "image/jpg")) return "jpg";
  if (isPngMagic && (!ct || ct === "image/png")) return "png";
  return null;
}

function validateFaultPayload(body, isCreate = true) {
  const errors = [];
  const amef = body.amef || {};
  const s = body.amef_s ?? amef.S;
  const o = body.amef_o ?? amef.O;
  const d = body.amef_d ?? amef.D;

  if (isCreate || s !== undefined) {
    if (!Number.isInteger(Number(s)) || Number(s) < 1 || Number(s) > 10) {
      errors.push("amef.S debe ser entero entre 1 y 10");
    }
  }
  if (isCreate || o !== undefined) {
    if (!Number.isInteger(Number(o)) || Number(o) < 1 || Number(o) > 10) {
      errors.push("amef.O debe ser entero entre 1 y 10");
    }
  }
  if (isCreate || d !== undefined) {
    if (!Number.isInteger(Number(d)) || Number(d) < 1 || Number(d) > 10) {
      errors.push("amef.D debe ser entero entre 1 y 10");
    }
  }

  const modeText = body.mode_text ?? body.modo_falla;
  if (isCreate && (!modeText || !String(modeText).trim())) {
    errors.push("mode_text (modo_falla) es obligatorio");
  }
  const sourceText = body.source ?? body.fuente;
  if (isCreate && (!sourceText || !String(sourceText).trim())) {
    errors.push("source (fuente) es obligatorio");
  }
  if (isCreate && (!body.componente && !body.component_code)) {
    errors.push("componente es obligatorio");
  }

  const sev = body.severity_oper ?? body.severidad_oper;
  if (sev !== undefined && !["inmoviliza", "degrada", "solo-aviso"].includes(sev)) {
    errors.push("severidad_oper inválida (inmoviliza|degrada|solo-aviso)");
  }
  const cost = body.cost ?? body.costo;
  if (cost !== undefined && cost !== null && cost !== "" && !["bajo", "medio", "alto"].includes(cost)) {
    errors.push("costo inválido (bajo|medio|alto)");
  }
  const conf = body.confidence ?? body.confianza;
  if (conf !== undefined && !["A", "B", "C"].includes(conf)) {
    errors.push("confianza inválida (A|B|C)");
  }

  if (isCreate) {
    if (!Array.isArray(body.causas) || body.causas.length < 1) {
      errors.push("Se requiere al menos 1 causa");
    }
    const hasTests = (Array.isArray(body.pruebas) && body.pruebas.length >= 1) || (body.deteccion && body.deteccion.prueba);
    if (!hasTests) {
      errors.push("Se requiere al menos 1 prueba de detección");
    }
  }

  return errors;
}

export async function handleDiagRoutes({
  req, res, method, path: reqPath, reqUrl, db, COOKIE_NAME,
  sendJson, readJsonBody, authenticateRequest, writeAuditLog,
  getClientIp, hasRole,
}) {
  if (!reqPath.startsWith("/api/v1/diag/")) return false;

  const authUser = await authenticateRequest(req, db, COOKIE_NAME);
  if (!authUser) {
    sendJson(res, 401, { ok: false, error: "unauthorized" });
    return true;
  }

  const isEditor = hasRole(authUser, "profesor_evaluador", "admin_global");
  const isAdmin = hasRole(authUser, "admin_global");

  // GET /api/v1/diag/systems
  if (method === "GET" && reqPath === "/api/v1/diag/systems") {
    const systems = await db.query(
      `SELECT s.id, s.code, s.name, COUNT(f.id) AS fault_count
       FROM diag_systems s
       LEFT JOIN diag_components c ON c.system_id = s.id
       LEFT JOIN diag_faults f ON f.component_id = c.id AND f.deleted_at IS NULL
       GROUP BY s.id, s.code, s.name
       ORDER BY s.name ASC`
    );
    sendJson(res, 200, { ok: true, systems });
    return true;
  }

  // GET /api/v1/diag/components?system=
  if (method === "GET" && reqPath === "/api/v1/diag/components") {
    const sysCode = (reqUrl.searchParams.get("system") || "").trim();
    const params = [];
    let whereSql = "";
    if (sysCode) {
      whereSql = "WHERE s.code = ?";
      params.push(sysCode);
    }
    const components = await db.query(
      `SELECT c.id, c.code, c.name, c.function_text, s.code AS system_code, s.name AS system_name,
              COUNT(f.id) AS fault_count
       FROM diag_components c
       JOIN diag_systems s ON s.id = c.system_id
       LEFT JOIN diag_faults f ON f.component_id = c.id AND f.deleted_at IS NULL
       ${whereSql}
       GROUP BY c.id, c.code, c.name, c.function_text, s.code, s.name
       ORDER BY c.name ASC`,
      params
    );
    sendJson(res, 200, { ok: true, components });
    return true;
  }

  // GET /api/v1/diag/symptoms
  if (method === "GET" && reqPath === "/api/v1/diag/symptoms") {
    const symptoms = await db.query(
      `SELECT sym.id, sym.code, sym.name, sym.observable, COUNT(dfs.fault_id) AS fault_count
       FROM diag_symptoms sym
       LEFT JOIN diag_fault_symptoms dfs ON dfs.symptom_id = sym.id
       GROUP BY sym.id, sym.code, sym.name, sym.observable
       ORDER BY sym.name ASC`
    );
    sendJson(res, 200, { ok: true, symptoms });
    return true;
  }

  // GET /api/v1/diag/tree/:system
  const treeMatch = reqPath.match(/^\/api\/v1\/diag\/tree\/([A-Za-z0-9\-_]+)$/);
  if (method === "GET" && treeMatch) {
    const sysCode = treeMatch[1].toUpperCase();
    const tree = await db.queryOne(
      `SELECT t.id, t.code, t.name, t.root_code, s.code AS system_code, s.name AS system_name
       FROM diag_trees t
       JOIN diag_systems s ON s.id = t.system_id
       WHERE t.code = ? OR s.code = ?
       LIMIT 1`,
      [sysCode, sysCode]
    );
    if (!tree) {
      sendJson(res, 404, { ok: false, error: "tree_not_found" });
      return true;
    }
    const rawNodes = await db.query(
      `SELECT n.code, n.kind, n.text_text, n.next_json, f.code AS fault_code
       FROM diag_tree_nodes n
       LEFT JOIN diag_faults f ON f.id = n.fault_id
       WHERE n.tree_id = ?
       ORDER BY n.id ASC`,
      [tree.id]
    );
    const nodos = rawNodes.map((n) => {
      let next = null;
      if (n.next_json) {
        try {
          next = typeof n.next_json === "string" ? JSON.parse(n.next_json) : n.next_json;
        } catch {}
      }
      return {
        code: n.code,
        kind: n.kind,
        text: n.text_text,
        next,
        fault_code: n.fault_code || null,
      };
    });
    sendJson(res, 200, {
      ok: true,
      tree: {
        code: tree.code,
        name: tree.name,
        root_code: tree.root_code,
        system_code: tree.system_code,
      },
      nodos,
    });
    return true;
  }

  // GET /api/v1/diag/sessions (solo profesor_evaluador / admin_global)
  if (method === "GET" && reqPath === "/api/v1/diag/sessions") {
    if (!isEditor) {
      sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor_or_admin" });
      return true;
    }
    const sessions = await db.query(
      `SELECT ds.session_uuid, ds.user_id, u.username, ds.vehicle_id, ds.mode, ds.seed,
              ds.receipt_code, ds.started_at, ds.finished_at, ds.duration_ms, ds.score_pct, ds.status
       FROM diag_sessions ds
       LEFT JOIN users u ON u.id = ds.user_id
       ORDER BY ds.started_at DESC
       LIMIT 100`
    );
    sendJson(res, 200, { ok: true, sessions });
    return true;
  }

  // POST /api/v1/diag/sessions
  if (method === "POST" && reqPath === "/api/v1/diag/sessions") {
    const body = await readJsonBody(req);
    const vehicleId = trunc(body.vehicleId || body.vehicle_id || "aveo-2018", 40);
    const veh = await db.queryOne("SELECT id FROM diag_vehicles WHERE id = ?", [vehicleId]);
    if (!veh) {
      sendJson(res, 400, { ok: false, error: "invalid_vehicle_id" });
      return true;
    }
    const modeMap = {
      practice: "aprendizaje",
      aprendizaje: "aprendizaje",
      exam_4: "examen_corto",
      examen_corto: "examen_corto",
      exam_10: "examen_completo",
      examen_completo: "examen_completo",
    };
    const mode = modeMap[String(body.mode || "aprendizaje")] || "aprendizaje";
    const seed = Number(body.seed >>> 0) || (crypto.randomBytes(4).readUInt32BE(0) >>> 0);
    const sessionUuid = crypto.randomUUID();
    const scenarioJson = JSON.stringify(body.scenario && typeof body.scenario === "object" ? body.scenario : {});

    await db.withTransaction(async (tx) => {
      await tx.query(
        `INSERT INTO diag_sessions (session_uuid, user_id, vehicle_id, mode, seed, scenario_json, status)
         VALUES (?, ?, ?, ?, ?, ?, 'abierta')`,
        [sessionUuid, authUser.userId, vehicleId, mode, seed, scenarioJson]
      );
      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "diag_session_start",
        targetTable: "diag_sessions",
        targetRecordId: sessionUuid,
        beforeState: null,
        afterState: { vehicleId, mode, seed },
        req,
      });
    });
    sendJson(res, 201, { ok: true, sessionUuid, vehicleId, mode, seed });
    return true;
  }

  // POST /api/v1/diag/sessions/:uuid/submit
  const sessSubmitMatch = reqPath.match(/^\/api\/v1\/diag\/sessions\/([a-f0-9-]{36})\/submit$/i);
  if (method === "POST" && sessSubmitMatch) {
    const uuid = sessSubmitMatch[1];
    const existing = await db.queryOne("SELECT id, user_id, status FROM diag_sessions WHERE session_uuid = ?", [uuid]);
    if (!existing || (existing.user_id !== authUser.userId && !isEditor)) {
      sendJson(res, 404, { ok: false, error: "session_not_found" });
      return true;
    }
    const body = await readJsonBody(req);
    const scorePct = body.scorePct != null ? Math.max(0, Math.min(100, Number(body.scorePct))) : null;
    const durationMs = Math.max(0, Math.round(Number(body.durationMs || 0)));
    const receiptCode = body.receiptCode ? trunc(body.receiptCode, 40) : null;
    const scoreJson = body.scoreJson && typeof body.scoreJson === "object" ? JSON.stringify(body.scoreJson) : null;

    await db.withTransaction(async (tx) => {
      await tx.query(
        `UPDATE diag_sessions
         SET status = 'enviada', finished_at = UTC_TIMESTAMP(3), duration_ms = ?,
             score_pct = ?, score_json = ?, receipt_code = COALESCE(?, receipt_code)
         WHERE id = ?`,
        [durationMs, scorePct, scoreJson, receiptCode, existing.id]
      );
      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "diag_session_submit",
        targetTable: "diag_sessions",
        targetRecordId: uuid,
        beforeState: { status: existing.status },
        afterState: { status: "enviada", scorePct, receiptCode },
        req,
      });
    });
    sendJson(res, 200, { ok: true, sessionUuid: uuid, scorePct, receiptCode });
    return true;
  }

  // PATCH /api/v1/diag/sessions/:uuid
  const sessPatchMatch = reqPath.match(/^\/api\/v1\/diag\/sessions\/([a-f0-9-]{36})$/i);
  if (method === "PATCH" && sessPatchMatch) {
    const uuid = sessPatchMatch[1];
    const existing = await db.queryOne("SELECT id, user_id FROM diag_sessions WHERE session_uuid = ?", [uuid]);
    if (!existing || (existing.user_id !== authUser.userId && !isEditor)) {
      sendJson(res, 404, { ok: false, error: "session_not_found" });
      return true;
    }
    const body = await readJsonBody(req);
    const durationMs = body.durationMs != null ? Math.max(0, Math.round(Number(body.durationMs))) : null;
    const scenarioJson = body.scenario && typeof body.scenario === "object" ? JSON.stringify(body.scenario) : null;
    await db.query(
      `UPDATE diag_sessions
       SET duration_ms = COALESCE(?, duration_ms), scenario_json = COALESCE(?, scenario_json)
       WHERE id = ?`,
      [durationMs, scenarioJson, existing.id]
    );
    sendJson(res, 200, { ok: true, sessionUuid: uuid });
    return true;
  }

  // GET /api/v1/diag/amef
  if (method === "GET" && reqPath === "/api/v1/diag/amef") {
    const summary = await db.query(`SELECT * FROM vw_diag_amef`);
    const top10 = await db.query(
      `SELECT code, sistema, componente, componente_nombre, mode_text, severity_oper,
              amef_s, amef_o, amef_d, rpn, ap, image_path
       FROM vw_diag_faults
       ORDER BY rpn DESC, amef_s DESC
       LIMIT 10`
    );
    sendJson(res, 200, { ok: true, summary, top10 });
    return true;
  }

  // GET /api/v1/diag/export.json (admin only)
  if (method === "GET" && reqPath === "/api/v1/diag/export.json") {
    if (!isAdmin) {
      sendJson(res, 403, { ok: false, error: "forbidden_requires_admin" });
      return true;
    }
    const [systems, components, symptoms, faults, causes, tests, actions, rules, media] = await Promise.all([
      db.query("SELECT * FROM diag_systems ORDER BY id"),
      db.query("SELECT * FROM diag_components ORDER BY id"),
      db.query("SELECT * FROM diag_symptoms ORDER BY id"),
      db.query("SELECT * FROM diag_faults ORDER BY id"),
      db.query("SELECT * FROM diag_causes ORDER BY fault_id, orden"),
      db.query("SELECT * FROM diag_tests ORDER BY fault_id, id"),
      db.query("SELECT * FROM diag_actions ORDER BY fault_id, step_no"),
      db.query("SELECT * FROM diag_rules ORDER BY id"),
      db.query("SELECT * FROM diag_media ORDER BY fault_id, id"),
    ]);
    sendJson(res, 200, {
      ok: true,
      exportedAt: new Date().toISOString(),
      counts: { systems: systems.length, components: components.length, symptoms: symptoms.length, faults: faults.length, rules: rules.length },
      systems, components, symptoms, faults, causes, tests, actions, rules, media,
    });
    return true;
  }

  // GET /api/v1/diag/faults
  if (method === "GET" && reqPath === "/api/v1/diag/faults") {
    const q = (reqUrl.searchParams.get("q") || "").trim();
    const system = (reqUrl.searchParams.get("system") || "").trim();
    const component = (reqUrl.searchParams.get("component") || "").trim();
    const ap = (reqUrl.searchParams.get("ap") || "").trim().toUpperCase();
    const severity = (reqUrl.searchParams.get("severity") || "").trim();
    const limit = Math.min(100, Math.max(1, Number(reqUrl.searchParams.get("limit") || 20)));
    const offset = Math.max(0, Number(reqUrl.searchParams.get("offset") || 0));

    const where = ["1=1"];
    const params = [];
    if (q) {
      const like = `%${q}%`;
      where.push("(code LIKE ? OR mode_text LIKE ? OR effect_text LIKE ? OR behavior_text LIKE ? OR componente_nombre LIKE ? OR COALESCE(dtc_code,'') LIKE ?)");
      params.push(like, like, like, like, like, like);
    }
    if (system) {
      where.push("sistema = ?");
      params.push(system);
    }
    if (component) {
      where.push("componente = ?");
      params.push(component);
    }
    if (["H", "M", "L"].includes(ap)) {
      where.push("ap = ?");
      params.push(ap);
    }
    if (["inmoviliza", "degrada", "solo-aviso"].includes(severity)) {
      where.push("severity_oper = ?");
      params.push(severity);
    }

    const whereSql = where.join(" AND ");
    const countRow = await db.queryOne(`SELECT COUNT(*) AS total FROM vw_diag_faults WHERE ${whereSql}`, params);
    const rows = await db.query(
      `SELECT id, code, sistema, componente, componente_nombre, mode_text, effect_text,
              behavior_text, severity_oper, dtc_code, amef_s, amef_o, amef_d, rpn, ap,
              image_path, image_path AS imagen, image_alt, status, updated_at
       FROM vw_diag_faults
       WHERE ${whereSql}
       ORDER BY rpn DESC, code ASC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    sendJson(res, 200, { ok: true, total: Number(countRow?.total || 0), limit, offset, faults: rows });
    return true;
  }

  // POST /api/v1/diag/faults
  if (method === "POST" && reqPath === "/api/v1/diag/faults") {
    if (!isEditor) {
      sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor_or_admin" });
      return true;
    }
    const ip = typeof getClientIp === "function" ? getClientIp(req) : "127.0.0.1";
    if (!checkCreateRateLimit(ip)) {
      sendJson(res, 429, { ok: false, error: "rate_limited" });
      return true;
    }
    const body = await readJsonBody(req);
    const errors = validateFaultPayload(body, true);
    if (errors.length > 0) {
      sendJson(res, 400, { ok: false, error: "validation_error", details: errors });
      return true;
    }

    const compCode = String(body.componente || body.component_code).trim();
    const comp = await db.queryOne("SELECT id FROM diag_components WHERE code = ?", [compCode]);
    if (!comp) {
      sendJson(res, 400, { ok: false, error: "invalid_component" });
      return true;
    }

    const amef = body.amef || {};
    const s = Number(body.amef_s ?? amef.S);
    const o = Number(body.amef_o ?? amef.O);
    const d = Number(body.amef_d ?? amef.D);
    const ap = computeAp(s, o, d);

    const createdCode = await db.withTransaction(async (tx) => {
      let code = body.code ? trunc(body.code, 16).toUpperCase() : null;
      if (!code) {
        const usedRows = await tx.query("SELECT code FROM diag_faults WHERE code REGEXP '^F-9[0-9]{2}$'");
        const usedSet = new Set(usedRows.map((r) => r.code));
        for (let n = 900; n <= 999; n++) {
          const cand = `F-${n}`;
          if (!usedSet.has(cand)) {
            code = cand;
            break;
          }
        }
        if (!code) throw Object.assign(new Error("Sin códigos F-9xx disponibles"), { statusCode: 409 });
      } else {
        const dup = await tx.queryOne("SELECT id FROM diag_faults WHERE code = ?", [code]);
        if (dup) throw Object.assign(new Error(`El código ${code} ya existe`), { statusCode: 409 });
      }

      const ins = await tx.query(
        `INSERT INTO diag_faults (
           component_id, code, mode_text, effect_text, behavior_text, severity_oper,
           prevention, time_min, cost, dtc_code, source, confidence,
           amef_s, amef_o, amef_d, ap, porque_s, porque_o, porque_d,
           recommended, occurrence_assumed, status, created_by
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activa', ?)`,
        [
          comp.id,
          code,
          trunc(body.mode_text ?? body.modo_falla, 200),
          trunc(body.effect_text ?? body.efecto ?? null, 500),
          trunc(body.behavior_text ?? body.comportamiento ?? body.efecto ?? null, 900),
          body.severity_oper ?? body.severidad_oper ?? "degrada",
          trunc(body.prevention ?? body.prevencion ?? null, 400),
          body.time_min ?? body.tiempo_min ? Number(body.time_min ?? body.tiempo_min) : null,
          (body.cost ?? body.costo) || null,
          trunc(body.dtc_code ?? body.codigo_dtc ?? null, 32),
          trunc(body.source ?? body.fuente ?? "manual", 32),
          body.confidence ?? body.confianza ?? "B",
          s, o, d, ap,
          trunc(body.porque_s ?? amef.porque_s ?? "—", 300),
          trunc(body.porque_o ?? amef.porque_o ?? "—", 300),
          trunc(body.porque_d ?? amef.porque_d ?? "—", 300),
          trunc(body.recommended ?? amef.accion_recomendada ?? "—", 300),
          (body.occurrence_assumed ?? amef.ocurrencia_supuesta) ? 1 : 0,
          authUser.userId,
        ]
      );
      const faultId = ins.insertId;

      for (let i = 0; i < body.causas.length; i++) {
        const c = body.causas[i];
        await tx.query(
          `INSERT INTO diag_causes (fault_id, orden, text_text, why_text, frequency) VALUES (?, ?, ?, ?, ?)`,
          [faultId, i + 1, trunc(c.texto || c.text_text, 255), trunc(c.porque || c.why_text || "—", 255), ["alta", "media", "baja"].includes(c.frecuencia || c.frequency) ? (c.frecuencia || c.frequency) : null]
        );
      }

      const pruebas = Array.isArray(body.pruebas) ? body.pruebas : [body.deteccion];
      for (const p of pruebas) {
        await tx.query(
          `INSERT INTO diag_tests (fault_id, test_text, tool_text, point_text, expected_text, threshold) VALUES (?, ?, ?, ?, ?, ?)`,
          [faultId, trunc(p.prueba || p.test_text, 255), trunc(p.herramienta || p.tool_text || null, 160), trunc(p.punto || p.point_text || null, 160), trunc(p.esperado || p.expected_text || null, 160), trunc(p.umbral || p.threshold || null, 160)]
        );
      }

      const acciones = Array.isArray(body.acciones) ? body.acciones : [];
      for (let i = 0; i < acciones.length; i++) {
        const a = typeof acciones[i] === "string" ? { paso: acciones[i] } : acciones[i];
        await tx.query(
          `INSERT INTO diag_actions (fault_id, step_no, step_text, part_text, verify_text) VALUES (?, ?, ?, ?, ?)`,
          [faultId, i + 1, trunc(a.paso || a.step_text, 255), trunc(a.repuesto || a.part_text || null, 120), trunc(a.verificacion || a.verify_text || null, 200)]
        );
      }

      if (Array.isArray(body.sintomas)) {
        for (const symCode of body.sintomas) {
          const symRow = await tx.queryOne("SELECT id FROM diag_symptoms WHERE code = ?", [symCode]);
          if (symRow) {
            await tx.query("INSERT IGNORE INTO diag_fault_symptoms (fault_id, symptom_id) VALUES (?, ?)", [faultId, symRow.id]);
          }
        }
      }

      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "diag_fault_create",
        targetTable: "diag_faults",
        targetRecordId: faultId,
        beforeState: null,
        afterState: { code, mode_text: body.mode_text ?? body.modo_falla, s, o, d, ap },
        req,
      });

      return code;
    });

    sendJson(res, 201, { ok: true, code: createdCode, ap });
    return true;
  }

  // POST /api/v1/diag/faults/:code/imagen
  const imgMatch = reqPath.match(/^\/api\/v1\/diag\/faults\/([A-Za-z0-9\-_]+)\/imagen$/);
  if (method === "POST" && imgMatch) {
    if (!isEditor) {
      sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor_or_admin" });
      return true;
    }
    const code = imgMatch[1].toUpperCase();
    const fault = await db.queryOne("SELECT id, code, image_path FROM diag_faults WHERE code = ? AND deleted_at IS NULL", [code]);
    if (!fault) {
      sendJson(res, 404, { ok: false, error: "fault_not_found" });
      return true;
    }

    const buf = await readRawBinary(req, MAX_IMAGE_BYTES);
    const ext = detectImageType(buf, req.headers["content-type"]);
    if (!ext) {
      sendJson(res, 400, { ok: false, error: "invalid_image_format_requires_jpeg_or_png" });
      return true;
    }

    const hash8 = crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
    const safeCode = code.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const filename = `f${safeCode}_${hash8}.${ext}`;
    fs.mkdirSync(MEDIA_FALLAS_DIR, { recursive: true });
    fs.writeFileSync(path.join(MEDIA_FALLAS_DIR, filename), buf);
    const publicPath = `/media/fallas/${filename}`;

    await db.withTransaction(async (tx) => {
      await tx.query("UPDATE diag_faults SET image_path = ? WHERE id = ?", [publicPath, fault.id]);
      await tx.query(
        `INSERT INTO diag_media (fault_id, path, alt_text, kind) VALUES (?, ?, ?, 'foto')`,
        [fault.id, publicPath, `Imagen de falla ${code}`]
      );
      await writeAuditLog(tx, {
        actorUserId: authUser.userId,
        actorRoleCode: authUser.primaryRole,
        actionCode: "diag_fault_image",
        targetTable: "diag_faults",
        targetRecordId: fault.id,
        beforeState: { image_path: fault.image_path },
        afterState: { image_path: publicPath },
        req,
      });
    });

    sendJson(res, 200, { ok: true, code, image_path: publicPath });
    return true;
  }

  // GET / PATCH / DELETE /api/v1/diag/faults/:code
  const faultMatch = reqPath.match(/^\/api\/v1\/diag\/faults\/([A-Za-z0-9\-_]+)$/);
  if (faultMatch) {
    const code = faultMatch[1].toUpperCase();

    if (method === "GET") {
      const fault = await db.queryOne(
        `SELECT f.*, s.code AS sistema, s.name AS sistema_nombre, c.code AS componente, c.name AS componente_nombre
         FROM diag_faults f
         JOIN diag_components c ON c.id = f.component_id
         JOIN diag_systems s ON s.id = c.system_id
         WHERE f.code = ? AND f.deleted_at IS NULL`,
        [code]
      );
      if (!fault) {
        sendJson(res, 404, { ok: false, error: "fault_not_found" });
        return true;
      }
      const [causes, tests, actions, rules, media, symptoms] = await Promise.all([
        db.query("SELECT id, orden, text_text, why_text, frequency FROM diag_causes WHERE fault_id = ? ORDER BY orden ASC", [fault.id]),
        db.query("SELECT id, test_text, tool_text, point_text, expected_text, threshold FROM diag_tests WHERE fault_id = ? ORDER BY id ASC", [fault.id]),
        db.query("SELECT id, step_no, step_text, part_text, verify_text FROM diag_actions WHERE fault_id = ? ORDER BY step_no ASC", [fault.id]),
        db.query(
          `SELECT r.id, r.code, r.context_json, r.test_json, r.probability, r.descarts_json, r.source, r.confidence,
                  sym.code AS symptom_code, sym.name AS symptom_name
           FROM diag_rules r LEFT JOIN diag_symptoms sym ON sym.id = r.symptom_id
           WHERE r.fault_id = ? ORDER BY r.code ASC`,
          [fault.id]
        ),
        db.query("SELECT id, path, alt_text, kind, source_ref, created_at FROM diag_media WHERE fault_id = ? ORDER BY id ASC", [fault.id]),
        db.query(
          `SELECT sym.id, sym.code, sym.name, sym.observable
           FROM diag_fault_symptoms dfs JOIN diag_symptoms sym ON sym.id = dfs.symptom_id
           WHERE dfs.fault_id = ? ORDER BY sym.name ASC`,
          [fault.id]
        ),
      ]);
      sendJson(res, 200, { ok: true, fault, causes, tests, actions, rules, media, symptoms });
      return true;
    }

    if (method === "PATCH") {
      if (!isEditor) {
        sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor_or_admin" });
        return true;
      }
      const existing = await db.queryOne("SELECT * FROM diag_faults WHERE code = ?", [code]);
      if (!existing) {
        sendJson(res, 404, { ok: false, error: "fault_not_found" });
        return true;
      }
      const body = await readJsonBody(req);

      if (body.restaurar === true) {
        if (!isAdmin) {
          sendJson(res, 403, { ok: false, error: "forbidden_requires_admin" });
          return true;
        }
        await db.withTransaction(async (tx) => {
          await tx.query("UPDATE diag_faults SET deleted_at = NULL, deleted_by = NULL WHERE id = ?", [existing.id]);
          await writeAuditLog(tx, {
            actorUserId: authUser.userId,
            actorRoleCode: authUser.primaryRole,
            actionCode: "diag_fault_restore",
            targetTable: "diag_faults",
            targetRecordId: existing.id,
            beforeState: { deleted_at: existing.deleted_at },
            afterState: { deleted_at: null, restored: true },
            req,
          });
        });
        sendJson(res, 200, { ok: true, code, restored: true });
        return true;
      }

      const errors = validateFaultPayload(body, false);
      if (errors.length > 0) {
        sendJson(res, 400, { ok: false, error: "validation_error", details: errors });
        return true;
      }

      const amef = body.amef || {};
      const s = Number(body.amef_s ?? amef.S ?? existing.amef_s);
      const o = Number(body.amef_o ?? amef.O ?? existing.amef_o);
      const d = Number(body.amef_d ?? amef.D ?? existing.amef_d);
      const ap = computeAp(s, o, d);

      let componentId = existing.component_id;
      if (body.componente || body.component_code) {
        const comp = await db.queryOne("SELECT id FROM diag_components WHERE code = ?", [body.componente || body.component_code]);
        if (!comp) {
          sendJson(res, 400, { ok: false, error: "invalid_component" });
          return true;
        }
        componentId = comp.id;
      }

      await db.withTransaction(async (tx) => {
        await tx.query(
          `UPDATE diag_faults
           SET component_id = ?, mode_text = ?, effect_text = ?, behavior_text = ?,
               severity_oper = ?, prevention = ?, time_min = ?, cost = ?, dtc_code = ?,
               source = ?, confidence = ?, amef_s = ?, amef_o = ?, amef_d = ?, ap = ?,
               porque_s = ?, porque_o = ?, porque_d = ?, recommended = ?
           WHERE id = ?`,
          [
            componentId,
            trunc(body.mode_text ?? body.modo_falla ?? existing.mode_text, 200),
            trunc(body.effect_text ?? body.efecto ?? existing.effect_text, 500),
            trunc(body.behavior_text ?? body.comportamiento ?? existing.behavior_text, 900),
            body.severity_oper ?? body.severidad_oper ?? existing.severity_oper,
            trunc(body.prevention ?? body.prevencion ?? existing.prevention, 400),
            body.time_min ?? body.tiempo_min !== undefined ? Number(body.time_min ?? body.tiempo_min) : existing.time_min,
            body.cost ?? body.costo ?? existing.cost,
            trunc(body.dtc_code ?? body.codigo_dtc ?? existing.dtc_code, 32),
            trunc(body.source ?? body.fuente ?? existing.source, 32),
            body.confidence ?? body.confianza ?? existing.confidence,
            s, o, d, ap,
            trunc(body.porque_s ?? amef.porque_s ?? existing.porque_s, 300),
            trunc(body.porque_o ?? amef.porque_o ?? existing.porque_o, 300),
            trunc(body.porque_d ?? amef.porque_d ?? existing.porque_d, 300),
            trunc(body.recommended ?? amef.accion_recomendada ?? existing.recommended, 300),
            existing.id,
          ]
        );

        if (Array.isArray(body.causas)) {
          await tx.query("DELETE FROM diag_causes WHERE fault_id = ?", [existing.id]);
          for (let i = 0; i < body.causas.length; i++) {
            const c = body.causas[i];
            await tx.query(
              `INSERT INTO diag_causes (fault_id, orden, text_text, why_text, frequency) VALUES (?, ?, ?, ?, ?)`,
              [existing.id, i + 1, trunc(c.texto || c.text_text, 255), trunc(c.porque || c.why_text || "—", 255), ["alta", "media", "baja"].includes(c.frecuencia || c.frequency) ? (c.frecuencia || c.frequency) : null]
            );
          }
        }
        if (Array.isArray(body.pruebas)) {
          await tx.query("DELETE FROM diag_tests WHERE fault_id = ?", [existing.id]);
          for (const p of body.pruebas) {
            await tx.query(
              `INSERT INTO diag_tests (fault_id, test_text, tool_text, point_text, expected_text, threshold) VALUES (?, ?, ?, ?, ?, ?)`,
              [existing.id, trunc(p.prueba || p.test_text, 255), trunc(p.herramienta || p.tool_text || null, 160), trunc(p.punto || p.point_text || null, 160), trunc(p.esperado || p.expected_text || null, 160), trunc(p.umbral || p.threshold || null, 160)]
            );
          }
        }
        if (Array.isArray(body.acciones)) {
          await tx.query("DELETE FROM diag_actions WHERE fault_id = ?", [existing.id]);
          for (let i = 0; i < body.acciones.length; i++) {
            const a = typeof body.acciones[i] === "string" ? { paso: body.acciones[i] } : body.acciones[i];
            await tx.query(
              `INSERT INTO diag_actions (fault_id, step_no, step_text, part_text, verify_text) VALUES (?, ?, ?, ?, ?)`,
              [existing.id, i + 1, trunc(a.paso || a.step_text, 255), trunc(a.repuesto || a.part_text || null, 120), trunc(a.verificacion || a.verify_text || null, 200)]
            );
          }
        }

        await writeAuditLog(tx, {
          actorUserId: authUser.userId,
          actorRoleCode: authUser.primaryRole,
          actionCode: "diag_fault_update",
          targetTable: "diag_faults",
          targetRecordId: existing.id,
          beforeState: { mode_text: existing.mode_text, amef_s: existing.amef_s, amef_o: existing.amef_o, amef_d: existing.amef_d, ap: existing.ap },
          afterState: { mode_text: body.mode_text ?? body.modo_falla ?? existing.mode_text, amef_s: s, amef_o: o, amef_d: d, ap },
          req,
        });
      });

      sendJson(res, 200, { ok: true, code, ap });
      return true;
    }

    if (method === "DELETE") {
      if (!isAdmin) {
        sendJson(res, 403, { ok: false, error: "forbidden_requires_admin" });
        return true;
      }
      const existing = await db.queryOne("SELECT id, code, deleted_at FROM diag_faults WHERE code = ? AND deleted_at IS NULL", [code]);
      if (!existing) {
        sendJson(res, 404, { ok: false, error: "fault_not_found" });
        return true;
      }
      await db.withTransaction(async (tx) => {
        await tx.query("UPDATE diag_faults SET deleted_at = NOW(), deleted_by = ? WHERE id = ?", [authUser.userId, existing.id]);
        await writeAuditLog(tx, {
          actorUserId: authUser.userId,
          actorRoleCode: authUser.primaryRole,
          actionCode: "diag_fault_delete",
          targetTable: "diag_faults",
          targetRecordId: existing.id,
          beforeState: { deleted_at: null },
          afterState: { deleted_at: new Date().toISOString() },
          req,
        });
      });
      res.writeHead(204);
      res.end();
      return true;
    }
  }

  return false;
}
