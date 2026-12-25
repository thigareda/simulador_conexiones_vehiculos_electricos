// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Rutas públicas del Portal Multiárea (/api/v1/areas*)
 * - GET  /api/v1/areas          : catálogo público de las 5 áreas de aprendizaje
 * - POST /api/v1/areas/interest : registro público de interés con CSRF/Origin,
 *                                 consentimiento explícito, rate limit por ip_hash
 *                                 y respuesta genérica anti-enumeración.
 */

const SLUG_ALIAS = {
  "diseno-3d": "diseno",
  "diseno": "diseno",
  "iot": "iot",
  "robotica-movil": "robotica",
  "robotica": "robotica",
  "electromovilidad": "electromovilidad",
  "emprendimiento": "emprendimiento",
};

const FALLBACK_AREAS = [
  { slug: "diseno-3d", dbSlug: "diseno", nameEs: "Diseño 3D", nameEn: "3D Design", nameZh: "3D 设计", accentHex: "#F9BE02", status: "proximamente", page: "diseno-3d.html", order: 1 },
  { slug: "iot", dbSlug: "iot", nameEs: "IoT · Internet de las Cosas", nameEn: "IoT · Internet of Things", nameZh: "IoT · 物联网", accentHex: "#7CDBD5", status: "proximamente", page: "iot.html", order: 2 },
  { slug: "robotica-movil", dbSlug: "robotica", nameEs: "Robótica Móvil", nameEn: "Mobile Robotics", nameZh: "移动机器人", accentHex: "#F53240", status: "en_desarrollo", page: "robotica-movil.html", order: 3 },
  { slug: "electromovilidad", dbSlug: "electromovilidad", nameEs: "Electromovilidad", nameEn: "Electromobility", nameZh: "电动交通", accentHex: "#02C8A7", status: "disponible", page: "electromovilidad.html", order: 4 },
  { slug: "emprendimiento", dbSlug: "emprendimiento", nameEs: "Emprendimiento", nameEn: "Entrepreneurship", nameZh: "创新创业", accentHex: "#914499", status: "proximamente", page: "emprendimiento.html", order: 5 },
];

export async function handleAreasRoutes(ctx) {
  const {
    req, res, method, path, db,
    COOKIE_NAME, ALLOWED_ORIGINS,
    interestLimiter,
    sendJson, readJsonBody, authenticateRequest,
    verifyCsrfAndOrigin, getClientIp, sha256Hex,
  } = ctx;

  if (method === "GET" && path === "/api/v1/areas") {
    try {
      const rows = await db.query(
        `SELECT slug, name_es, name_en, name_zh, icon_emoji, accent_color_hex,
                landing_status, landing_page, landing_order
         FROM subject_areas
         WHERE is_active = 1 AND landing_order IS NOT NULL
         ORDER BY landing_order ASC`
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const publicSlugOf = (s) => (s === "diseno" ? "diseno-3d" : s === "robotica" ? "robotica-movil" : s);
        return sendJson(res, 200, {
          ok: true,
          areas: rows.map((r) => ({
            slug: publicSlugOf(r.slug),
            nameEs: r.name_es,
            nameEn: r.name_en,
            nameZh: r.name_zh,
            iconEmoji: r.icon_emoji,
            accentHex: r.accent_color_hex,
            status: r.landing_status,
            page: r.landing_page,
            order: Number(r.landing_order),
          })),
        });
      }
    } catch {
      // Si la migración 13 aún no se aplica en el servidor, degrada al catálogo canónico estático.
    }
    return sendJson(res, 200, { ok: true, areas: FALLBACK_AREAS });
  }

  if (method === "POST" && path === "/api/v1/areas/interest") {
    if (!verifyCsrfAndOrigin(req, ALLOWED_ORIGINS)) {
      return sendJson(res, 403, { ok: false, error: "csrf_or_origin_denied" });
    }

    const ipHash = sha256Hex("ddk-interest:" + getClientIp(req));
    if (interestLimiter && !interestLimiter.check(ipHash)) {
      return sendJson(res, 429, { ok: false, error: "rate_limit_exceeded" });
    }

    const body = await readJsonBody(req, 16384);
    const rawEmail = String(body.email || "").trim().toLowerCase();
    const rawSlug = String(body.areaSlug || "").trim().toLowerCase();
    const dbSlug = SLUG_ALIAS[rawSlug];
    const consent = body.consent === true;
    const locale = ["es", "en", "zh"].includes(String(body.locale || "")) ? String(body.locale) : "es";
    const source = String(body.source || "index.html").replace(/[^A-Za-z0-9._/-]/g, "").slice(0, 80) || "index.html";

    if (!dbSlug) {
      return sendJson(res, 400, { ok: false, error: "invalid_area_slug" });
    }
    if (!rawEmail || rawEmail.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return sendJson(res, 400, { ok: false, error: "invalid_email" });
    }
    if (!consent) {
      return sendJson(res, 400, { ok: false, error: "consent_required" });
    }

    let flagEnabled = true;
    try {
      const flag = await db.queryOne("SELECT is_enabled FROM feature_flags WHERE flag_key = 'landing_multiarea' LIMIT 1");
      if (flag && !Number(flag.is_enabled)) flagEnabled = false;
    } catch {
      // Tabla feature_flags disponible en esquema base
    }
    if (!flagEnabled) {
      return sendJson(res, 503, { ok: false, error: "feature_disabled" });
    }

    let userId = null;
    try {
      const authUser = await authenticateRequest(req, db, COOKIE_NAME);
      if (authUser && authUser.userId) userId = authUser.userId;
    } catch {
      userId = null;
    }

    const areaRow = await db.queryOne("SELECT id FROM subject_areas WHERE slug = ? LIMIT 1", [dbSlug]);
    if (!areaRow) {
      return sendJson(res, 503, { ok: false, error: "area_catalog_pending_migration" });
    }

    await db.query(
      `INSERT INTO area_interest_signups
         (subject_area_id, email, user_id, locale, consent_at, source, ip_hash)
       VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3), ?, ?)
       ON DUPLICATE KEY UPDATE
         locale = VALUES(locale),
         user_id = COALESCE(VALUES(user_id), user_id),
         updated_at = UTC_TIMESTAMP(3)`,
      [areaRow.id, rawEmail, userId, locale, source, ipHash]
    );

    // Respuesta genérica idéntica (no revela si el correo ya estaba registrado)
    return sendJson(res, 200, { ok: true, registered: true });
  }

  return false;
}
