// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Rutas del piloto psicométrico (/api/v1/piloto/*)
 *
 * Se monta desde `api/server.mjs` antes del bloque de profesor:
 *
 *   const handledPiloto = await handlePilotoRoutes({
 *     req, res, method, path, reqUrl, db, COOKIE_NAME,
 *     sendJson, readJsonBody, authenticateRequest, writeAuditLog,
 *     verifyCsrfAndOrigin, getClientIp, hasRole,
 *   });
 *   if (handledPiloto) return;
 *
 * Requiere la migración `BDD Design/09_piloto_psicometrico.sql`.
 * La forma se congela en `piloto_aplicaciones.payload_json` al abrir el intento:
 * así el barajado queda auditable y la calificación es reproducible.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import {
  loadBankV2,
  composeFixedFormV2,
  sanitizeV2,
  gradeQuestionV2,
  gradeAttemptV2,
} from "./eval-bank-v2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BANK_PATH = path.resolve(HERE, "../../Conocimiento acumulado/banco_preguntas.json");

let BANK = null;
function bank() {
  if (!BANK) BANK = loadBankV2(BANK_PATH);
  return BANK;
}

const FOLIO_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function folioNuevo() {
  const bytes = crypto.randomBytes(6);
  let s = "PIL-";
  for (let i = 0; i < 6; i++) s += FOLIO_ALPHABET[bytes[i] % FOLIO_ALPHABET.length];
  return s;
}

function csvCell(v) {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * @param {object} ctx helpers del servidor
 * @returns {Promise<boolean>} true si la ruta fue atendida
 */
export async function handlePilotoRoutes(ctx) {
  const {
    req, res, method, path, reqUrl, db,
    COOKIE_NAME, sendJson, readJsonBody, authenticateRequest,
    writeAuditLog, verifyCsrfAndOrigin, getClientIp, hasRole,
  } = ctx;

  if (!path.startsWith("/api/v1/piloto/")) return false;

  // ---------------------------------------------------------------------------
  // 1. Autenticación: solo usuarios con sesión
  // ---------------------------------------------------------------------------
  const user = await authenticateRequest(req, db, COOKIE_NAME);
  if (!user) {
    sendJson(res, 401, { ok: false, error: "unauthorized" });
    return true;
  }
  const esProfesor = hasRole(user, "profesor_evaluador", "admin_global");
  const esAdmin = hasRole(user, "admin_global");

  const csrf = () => (typeof verifyCsrfAndOrigin === "function" ? verifyCsrfAndOrigin(req) : true);
  const ip = typeof getClientIp === "function" ? getClientIp(req) : null;

  async function auditar(actionCode, targetTable, targetId, before, after) {
    if (typeof writeAuditLog !== "function") return;
    try {
      await writeAuditLog(db, {
        actorUserId: user.userId,
        actorRoleCode: user.roles?.[0]?.code || null,
        actionCode,
        targetTable,
        targetRecordId: targetId,
        beforeState: before || null,
        afterState: after || null,
        req,
      });
    } catch (e) {
      console.error("[piloto] auditoría:", e.message);
    }
  }

  async function cargarAplicacion(folio) {
    const rows = await db.query(
      `SELECT id, folio, forma_id, alumno_ref, estado, iniciada_en, cerrada_en,
              tiempo_total_s, nota, seed, payload_json
       FROM piloto_aplicaciones WHERE folio = ? LIMIT 1`,
      [folio]
    );
    return rows[0] || null;
  }

  // ---------------------------------------------------------------------------
  // 2. GET /formas · catálogo de formas activas
  // ---------------------------------------------------------------------------
  if (method === "GET" && path === "/api/v1/piloto/formas") {
    const formas = await db.query(
      `SELECT f.id, f.nombre, f.descripcion, f.n_items,
              (SELECT COUNT(*) FROM piloto_aplicaciones a WHERE a.forma_id = f.id) AS aplicaciones
       FROM piloto_formas f WHERE f.activa = 1 ORDER BY f.id`
    );
    sendJson(res, 200, { ok: true, formas, banco: bank().total_reactivos });
    return true;
  }

  // ---------------------------------------------------------------------------
  // 3. POST /intentos · abre un intento y congela la forma
  // ---------------------------------------------------------------------------
  if (method === "POST" && path === "/api/v1/piloto/intentos") {
    if (!csrf()) {
      sendJson(res, 403, { ok: false, error: "csrf_or_origin_invalid" });
      return true;
    }
    const body = await readJsonBody(req);
    let formaId = String(body.forma || "").toUpperCase().slice(0, 4);

    // si no se pide forma, se toma la que menos aplicaciones tenga
    if (!formaId) {
      const f = await db.query(
        `SELECT f.id FROM piloto_formas f
         LEFT JOIN piloto_aplicaciones a ON a.forma_id = f.id
         WHERE f.activa = 1
         GROUP BY f.id ORDER BY COUNT(a.id) ASC, f.id ASC LIMIT 1`
      );
      formaId = f[0]?.id;
    }
    const forma = await db.query(
      `SELECT id, n_items FROM piloto_formas WHERE id = ? AND activa = 1 LIMIT 1`,
      [formaId]
    );
    if (!forma.length) {
      sendJson(res, 404, { ok: false, error: "forma_no_encontrada" });
      return true;
    }

    const items = await db.query(
      `SELECT item_id FROM piloto_forma_items WHERE forma_id = ? ORDER BY posicion`,
      [formaId]
    );
    if (items.length !== forma[0].n_items) {
      sendJson(res, 409, { ok: false, error: "forma_incompleta" });
      return true;
    }

    const abierta = await db.query(
      `SELECT folio FROM piloto_aplicaciones
       WHERE alumno_ref = ? AND estado = 'abierta' ORDER BY iniciada_en DESC LIMIT 1`,
      [String(user.userId)]
    );
    if (abierta.length) {
      sendJson(res, 409, { ok: false, error: "intento_abierto", folio: abierta[0].folio });
      return true;
    }

    const seed = crypto.randomBytes(4).readUInt32BE(0);
    const preparadas = composeFixedFormV2(bank(), { items: items.map((x) => x.item_id), seed });
    const congeladas = preparadas.map((q) => ({ ...q, clave: [...(q.clave || [])] }));
    const folio = folioNuevo();
    const consentimiento = body.consentimiento === true ? 1 : 0;

    await db.query(
      `INSERT INTO piloto_aplicaciones
         (folio, forma_id, alumno_ref, consentimiento, estado, iniciada_en, seed, payload_json,
          sexo, carrera, semestre, ip_hash, ua_hash)
       VALUES (?, ?, ?, ?, 'abierta', NOW(), ?, ?, ?, ?, ?, SHA2(?, 256), SHA2(?, 256))`,
      [
        folio, formaId, String(user.userId), consentimiento, seed,
        JSON.stringify(congeladas),
        ["M", "F", "X"].includes(body.sexo) ? body.sexo : "ND",
        body.carrera ? String(body.carrera).slice(0, 60) : null,
        Number.isInteger(body.semestre) ? body.semestre : null,
        ip || "", String(req.headers["user-agent"] || "").slice(0, 255),
      ]
    );
    await auditar("piloto_intento_abre", "piloto_aplicaciones", folio, null, { formaId, seed });

    sendJson(res, 201, {
      ok: true,
      folio,
      forma: formaId,
      n_items: congeladas.length,
      consentimiento: Boolean(consentimiento),
      preguntas: sanitizeV2(preparadas),
    });
    return true;
  }

  // ---------------------------------------------------------------------------
  // 4. GET /intentos/:folio · reanudar
  // ---------------------------------------------------------------------------
  const mIntento = path.match(/^\/api\/v1\/piloto\/intentos\/([A-Z0-9-]+)$/);
  if (mIntento && method === "GET") {
    const ap = await cargarAplicacion(mIntento[1]);
    if (!ap || ap.alumno_ref !== String(user.userId)) {
      sendJson(res, 404, { ok: false, error: "intento_no_encontrado" });
      return true;
    }
    const respuestas = await db.query(
      `SELECT item_id AS item, respuesta, puntaje, tiempo_s FROM piloto_respuestas
       WHERE aplicacion_id = ? ORDER BY posicion`,
      [ap.id]
    );
    sendJson(res, 200, {
      ok: true, folio: ap.folio, forma: ap.forma_id, estado: ap.estado,
      iniciada_en: ap.iniciada_en, cerrada_en: ap.cerrada_en, nota: ap.nota,
      preguntas: ap.estado === "abierta" ? sanitizeV2(JSON.parse(ap.payload_json)) : [],
      respuestas,
    });
    return true;
  }

  // ---------------------------------------------------------------------------
  // 5. POST /intentos/:folio/respuestas · califica en el servidor
  // ---------------------------------------------------------------------------
  const mResp = path.match(/^\/api\/v1\/piloto\/intentos\/([A-Z0-9-]+)\/respuestas$/);
  if (mResp && method === "POST") {
    if (!csrf()) {
      sendJson(res, 403, { ok: false, error: "csrf_or_origin_invalid" });
      return true;
    }
    const ap = await cargarAplicacion(mResp[1]);
    if (!ap || ap.alumno_ref !== String(user.userId)) {
      sendJson(res, 404, { ok: false, error: "intento_no_encontrado" });
      return true;
    }
    if (ap.estado !== "abierta") {
      sendJson(res, 409, { ok: false, error: "intento_cerrado" });
      return true;
    }
    const body = await readJsonBody(req);
    const itemId = String(body.item || "");
    const congeladas = JSON.parse(ap.payload_json);
    const idx = congeladas.findIndex((q) => q.id === itemId);
    if (idx < 0) {
      sendJson(res, 400, { ok: false, error: "reactivo_fuera_de_la_forma" });
      return true;
    }
    const q = congeladas[idx];
    q.clave = new Set(q.clave || []);
    const g = gradeQuestionV2(q, body.respuesta);
    const tiempo = Number.isFinite(body.tiempo_s) ? Math.max(0, Math.min(3600, Math.round(body.tiempo_s))) : null;

    await db.query(
      `INSERT INTO piloto_respuestas
         (aplicacion_id, item_id, posicion, tipo, respuesta, orden_opciones, puntaje,
          aciertos, errores, omitida, tiempo_s, respondida_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE
         respuesta = VALUES(respuesta), puntaje = VALUES(puntaje), aciertos = VALUES(aciertos),
         errores = VALUES(errores), omitida = VALUES(omitida), tiempo_s = VALUES(tiempo_s),
         respondida_en = NOW()`,
      [
        ap.id, itemId, idx + 1, q.tipo, JSON.stringify(body.respuesta ?? null),
        JSON.stringify(q.opciones ? q.opciones.map((o) => o.texto) : null),
        g.score, g.detalle?.aciertos ?? null, g.detalle?.errores ?? null,
        body.respuesta == null ? 1 : 0, tiempo,
      ]
    );
    sendJson(res, 200, { ok: true, item: itemId, puntaje: g.score });
    return true;
  }

  // ---------------------------------------------------------------------------
  // 6. POST /intentos/:folio/cerrar · califica el intento completo
  // ---------------------------------------------------------------------------
  const mCerrar = path.match(/^\/api\/v1\/piloto\/intentos\/([A-Z0-9-]+)\/cerrar$/);
  if (mCerrar && method === "POST") {
    if (!csrf()) {
      sendJson(res, 403, { ok: false, error: "csrf_or_origin_invalid" });
      return true;
    }
    const ap = await cargarAplicacion(mCerrar[1]);
    if (!ap || ap.alumno_ref !== String(user.userId)) {
      sendJson(res, 404, { ok: false, error: "intento_no_encontrado" });
      return true;
    }
    if (ap.estado !== "abierta") {
      sendJson(res, 200, { ok: true, folio: ap.folio, nota: ap.nota, ya_cerrado: true });
      return true;
    }
    const filas = await db.query(
      `SELECT item_id, respuesta, tiempo_s FROM piloto_respuestas WHERE aplicacion_id = ?`,
      [ap.id]
    );
    const porItem = new Map(filas.map((f) => [f.item_id, f]));
    const congeladas = JSON.parse(ap.payload_json);
    const respuestas = congeladas.map((q) => {
      const r = porItem.get(q.id);
      if (!r) return null;
      try {
        return JSON.parse(r.respuesta);
      } catch {
        return null;
      }
    });
    const nota = gradeAttemptV2(
      congeladas.map((q) => ({ ...q, clave: new Set(q.clave || []) })),
      respuestas
    );
    const segundos = filas.reduce((acc, f) => acc + (f.tiempo_s || 0), 0);
    const omitidas = Math.max(0, congeladas.length - filas.length);
    const correctasPlenas = nota.correctasPlenas;
    const errores = Math.max(0, filas.filter((f) => f.puntaje !== null && Number(f.puntaje) < 1).length);

    await db.query(
      `UPDATE piloto_aplicaciones
       SET estado = 'cerrada', cerrada_en = NOW(), nota = ?, correctas = ?, errores = ?,
           omitidas = ?, tiempo_total_s = ?
       WHERE id = ? AND estado = 'abierta'`,
      [nota.pct, correctasPlenas, errores, omitidas, segundos, ap.id]
    );
    await auditar("piloto_intento_cierra", "piloto_aplicaciones", ap.folio, null, { nota: nota.pct });

    sendJson(res, 200, {
      ok: true, folio: ap.folio, forma: ap.forma_id, nota: nota.pct,
      correctas_plenas: nota.correctasPlenas, total: congeladas.length, tiempo_total_s: segundos,
    });
    return true;
  }

  // ---------------------------------------------------------------------------
  // 7. Rutas del profesor
  // ---------------------------------------------------------------------------
  if (path.startsWith("/api/v1/piloto/admin/") && !esProfesor) {
    sendJson(res, 403, { ok: false, error: "forbidden_requires_profesor" });
    return true;
  }

  // GET /admin/avance
  if (method === "GET" && path === "/api/v1/piloto/admin/avance") {
    const avance = await db.query(
      `SELECT f.id AS forma, f.n_items,
              COUNT(DISTINCT a.id) AS aplicaciones,
              SUM(a.estado = 'cerrada') AS cerradas,
              ROUND(AVG(a.nota), 2) AS nota_media,
              ROUND(AVG(a.tiempo_total_s) / 60, 1) AS minutos_medios
       FROM piloto_formas f
       LEFT JOIN piloto_aplicaciones a ON a.forma_id = f.id
       GROUP BY f.id, f.n_items ORDER BY f.id`
    );
    const total = await db.query(
      `SELECT COUNT(*) AS aplicaciones, SUM(estado = 'cerrada') AS cerradas,
              ROUND(AVG(nota), 2) AS nota_media
       FROM piloto_aplicaciones`
    );
    sendJson(res, 200, { ok: true, avance, total: total[0] });
    return true;
  }

  // GET /admin/detalle?forma=A · el profesor ve el detalle por alumno
  if (method === "GET" && path === "/api/v1/piloto/admin/detalle") {
    const forma = String(reqUrl.searchParams.get("forma") || "").toUpperCase().slice(0, 4) || null;
    const apps = await db.query(
      `SELECT a.id, a.folio, a.forma_id, a.alumno_ref, a.estado, a.iniciada_en, a.cerrada_en,
              a.nota, a.correctas, a.errores, a.omitidas, a.tiempo_total_s, a.sexo, a.carrera, a.semestre
       FROM piloto_aplicaciones a
       ${forma ? "WHERE a.forma_id = ?" : ""}
       ORDER BY a.iniciada_en DESC LIMIT 500`,
      forma ? [forma] : []
    );
    if (!apps.length) {
      sendJson(res, 200, { ok: true, aplicaciones: [], respuestas: [] });
      return true;
    }
    const ids = apps.map((a) => a.id);
    const marcas = ids.map(() => "?").join(",");
    const respuestas = await db.query(
      `SELECT aplicacion_id, item_id AS item, tipo, posicion, puntaje, omitida, tiempo_s, respuesta
       FROM piloto_respuestas WHERE aplicacion_id IN (${marcas}) ORDER BY aplicacion_id, posicion`,
      ids
    );
    sendJson(res, 200, { ok: true, aplicaciones: apps, respuestas });
    return true;
  }

  // GET /admin/export.csv
  if (method === "GET" && path === "/api/v1/piloto/admin/export.csv") {
    const forma = String(reqUrl.searchParams.get("forma") || "").toUpperCase().slice(0, 4) || null;
    const filas = await db.query(
      `SELECT folio, forma, item, puntaje, marcadas, tiempo_s, sexo, carrera
       FROM vw_piloto_respuestas
       ${forma ? "WHERE forma = ?" : ""}
       ORDER BY folio, item`,
      forma ? [forma] : []
    );
    const cols = ["folio", "forma", "item", "puntaje", "marcadas", "tiempo_s", "sexo", "carrera"];
    const csv = [cols.join(","), ...filas.map((f) => cols.map((c) => csvCell(f[c])).join(","))].join("\n") + "\n";
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="piloto_${forma || "todas"}_${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    });
    res.end(csv);
    await auditar("piloto_exporta", "vw_piloto_respuestas", forma || "todas", null, { filas: filas.length });
    return true;
  }

  // GET /admin/banco?item=q00-1 · inspección de un reactivo (sin clave para el alumno)
  if (method === "GET" && path === "/api/v1/piloto/admin/banco") {
    const item = String(reqUrl.searchParams.get("item") || "");
    const q = bank().preguntas.find((x) => x.id === item);
    if (!q) {
      sendJson(res, 404, { ok: false, error: "reactivo_no_encontrado" });
      return true;
    }
    sendJson(res, 200, { ok: true, reactivo: esAdmin ? q : sanitizeV2([q])[0] });
    return true;
  }

  // GET /admin/export_formas.json · respaldo de la configuración
  if (method === "GET" && path === "/api/v1/piloto/admin/formas.json") {
    const items = await db.query(
      `SELECT forma_id AS forma, posicion, item_id AS item, es_ancla AS ancla
       FROM piloto_forma_items ORDER BY forma_id, posicion`
    );
    sendJson(res, 200, { ok: true, asignacion: items, anclas: items.filter((i) => i.ancla).map((i) => i.item) });
    return true;
  }

  return false;
}
