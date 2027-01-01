// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Rutas API de Analítica de Usuarios y Visitas (/api/v1/stats/*).
 * - Cero descargas GeoIP externas; solo datos verificados de instituciones/campuses + conteo público deduplicado.
 * - Cero IPs en claro, cero PII en endpoints públicos.
 */
import crypto from "node:crypto";

const BOT_UA_RE = /\b(bot|crawl|spider|slurp|curl|wget|python-requests|headless|lighthouse|uptime|monitor|pingdom|ahrefs|semrush)\b/i;
const SALT_SECRET = process.env.FEEDBACK_HASH_SALT || `${process.env.DB_PASSWORD || "ddk"}_visit_salt_v35`;

let landingCache = { ts: 0, payload: null };
const geoCache = new Map();

function getUaFamily(ua) {
  const s = String(ua || "").toLowerCase();
  if (s.includes("edg/")) return "edge";
  if (s.includes("chrome/")) return "chrome";
  if (s.includes("firefox/")) return "firefox";
  if (s.includes("safari/")) return "safari";
  return "other";
}

function buildDailyVisitorHash(ip, ua, visitedOn) {
  const hmac = crypto.createHmac("sha256", `${SALT_SECRET}:${visitedOn}`);
  hmac.update(`${ip || "0.0.0.0"}|${getUaFamily(ua)}`);
  return hmac.digest("hex");
}

async function resolveVerifiedGeo(db, authUser) {
  if (!authUser) {
    return { isAuthenticated: 0, institutionId: null, countryCode: null, stateRegion: null, geoSource: "unknown" };
  }
  const row = await db.queryOne(
    `SELECT ur.institution_id,
            COALESCE(i.country_code, up.country_code, 'MX') AS country_code,
            (SELECT c.state_region FROM campuses c WHERE c.institution_id = ur.institution_id AND c.is_active = 1 ORDER BY c.id ASC LIMIT 1) AS state_region
     FROM user_roles ur
     LEFT JOIN institutions i ON i.id = ur.institution_id AND i.deleted_at IS NULL
     LEFT JOIN user_profiles up ON up.user_id = ur.user_id
     WHERE ur.user_id = ? AND ur.is_active = 1
     ORDER BY ur.institution_id IS NULL ASC, ur.id ASC
     LIMIT 1`,
    [authUser.userId]
  );
  if (row && row.institution_id) {
    return {
      isAuthenticated: 1,
      institutionId: Number(row.institution_id),
      countryCode: row.country_code || null,
      stateRegion: row.state_region || null,
      geoSource: "institution",
    };
  }
  return { isAuthenticated: 1, institutionId: null, countryCode: null, stateRegion: null, geoSource: "unknown" };
}

export async function handleStatsRoutes(ctx) {
  const {
    req, res, method, path, reqUrl, db,
    COOKIE_NAME,
    statsLimiter,
    sendJson, readJsonBody, authenticateRequest, getClientIp, sha256Hex,
  } = ctx;

  if (!path.startsWith("/api/v1/stats/")) return false;

  // 1. POST /api/v1/stats/visit — Registro diario deduplicado
  if (method === "POST" && path === "/api/v1/stats/visit") {
    const ip = getClientIp(req);
    if (statsLimiter && !statsLimiter.allow(`visit:${sha256Hex(ip).slice(0, 16)}`)) {
      sendJson(res, 429, { ok: false, error: "rate_limited" }); return true;
    }
    const ua = String(req.headers["user-agent"] || "");
    if (!ua || BOT_UA_RE.test(ua)) {
      sendJson(res, 200, { ok: true, skipped: "bot" }); return true;
    }
    if (req.headers.dnt === "1" || req.headers["sec-gpc"] === "1") {
      sendJson(res, 200, { ok: true, skipped: "privacy_signal" }); return true;
    }

    let uiLang = "es";
    try {
      const body = await readJsonBody(req, 4096);
      if (["es", "en", "zh"].includes(body.uiLang)) uiLang = body.uiLang;
    } catch {
      uiLang = "es";
    }

    const visitedOn = new Date().toISOString().slice(0, 10);
    const visitorHash = buildDailyVisitorHash(ip, ua, visitedOn);
    const authUser = await authenticateRequest(req, db, COOKIE_NAME).catch(() => null);
    const geo = await resolveVerifiedGeo(db, authUser);

    await db.query(
      `INSERT IGNORE INTO site_visit_events
         (visited_on, visitor_hash, is_authenticated, institution_id, country_code, state_region, geo_source, ui_lang)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [visitedOn, visitorHash, geo.isAuthenticated, geo.institutionId, geo.countryCode, geo.stateRegion, geo.geoSource, uiLang]
    );

    // Si el mismo hash visitó antes anónimo hoy y luego inició sesión, enriquecemos su fila verificada
    if (geo.isAuthenticated && geo.institutionId) {
      await db.query(
        `UPDATE site_visit_events
         SET is_authenticated = 1, institution_id = ?, country_code = ?, state_region = ?, geo_source = 'institution'
         WHERE visited_on = ? AND visitor_hash = ? AND geo_source = 'unknown'`,
        [geo.institutionId, geo.countryCode, geo.stateRegion, visitedOn, visitorHash]
      );
    }

    sendJson(res, 200, { ok: true, recorded: true }); return true;
  }

  // 2. GET /api/v1/stats/landing — Contador exclusivo para index.html (cacheado 60 s)
  if (method === "GET" && path === "/api/v1/stats/landing") {
    const now = Date.now();
    if (landingCache.payload && now - landingCache.ts < 60_000) {
      sendJson(res, 200, landingCache.payload); return true;
    }

    const flagRow = await db.queryOne("SELECT is_enabled FROM feature_flags WHERE flag_key = 'landing_visit_counter' LIMIT 1");
    const enabled = flagRow ? Boolean(Number(flagRow.is_enabled)) : true;
    const userRow = await db.queryOne("SELECT COUNT(*) AS cnt FROM users WHERE deleted_at IS NULL AND account_status = 'active'");
    const visitRow = await db.queryOne(
      `SELECT COUNT(*) AS total_visits,
              SUM(CASE WHEN visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS visits_30d
       FROM site_visit_events`
    );

    const payload = {
      ok: true,
      enabled,
      registeredUsers: Number(userRow?.cnt || 0),
      totalVisits: Number(visitRow?.total_visits || 0),
      uniqueVisitors30d: Number(visitRow?.visits_30d || 0),
      breakdownUrl: "visitas.html",
      geoCoverage: "verified_institution_only",
    };
    landingCache = { ts: now, payload };
    sendJson(res, 200, payload); return true;
  }

  // 3. GET /api/v1/stats/geo-breakdown — Agregados verificados para visitas.html (cacheado 120 s)
  if (method === "GET" && path === "/api/v1/stats/geo-breakdown") {
    const rangeParam = reqUrl.searchParams.get("range") || "all";
    const range = ["30d", "90d", "all"].includes(rangeParam) ? rangeParam : "all";
    const now = Date.now();
    const cached = geoCache.get(range);
    if (cached && now - cached.ts < 120_000) {
      sendJson(res, 200, cached.payload); return true;
    }

    let dateClause = "";
    if (range === "30d") dateClause = "WHERE sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 30 DAY)";
    else if (range === "90d") dateClause = "WHERE sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 90 DAY)";

    const summary = await db.queryOne(
      `SELECT COUNT(*) AS total_visits,
              SUM(CASE WHEN geo_source = 'institution' THEN 1 ELSE 0 END) AS verified_visits,
              SUM(CASE WHEN geo_source = 'unknown' THEN 1 ELSE 0 END) AS unknown_visits
       FROM site_visit_events sve ${dateClause}`
    );
    const userRow = await db.queryOne("SELECT COUNT(*) AS cnt FROM users WHERE deleted_at IS NULL AND account_status = 'active'");

    const byCountry = await db.query(
      `SELECT sve.country_code AS code, COUNT(*) AS visits
       FROM site_visit_events sve
       ${dateClause ? `${dateClause} AND` : "WHERE"} sve.geo_source = 'institution' AND sve.country_code IS NOT NULL
       GROUP BY sve.country_code
       ORDER BY visits DESC, code ASC
       LIMIT 20`
    );

    const byState = await db.query(
      `SELECT sve.country_code AS countryCode, sve.state_region AS stateRegion, COUNT(*) AS visits
       FROM site_visit_events sve
       ${dateClause ? `${dateClause} AND` : "WHERE"} sve.geo_source = 'institution' AND sve.state_region IS NOT NULL
       GROUP BY sve.country_code, sve.state_region
       ORDER BY visits DESC, stateRegion ASC
       LIMIT 25`
    );

    const byUniversity = await db.query(
      `SELECT i.code, i.name, i.country_code AS countryCode,
              (SELECT c.state_region FROM campuses c WHERE c.institution_id = i.id AND c.is_active = 1 ORDER BY c.id ASC LIMIT 1) AS stateRegion,
              COUNT(DISTINCT sve.id) AS visits,
              (SELECT COUNT(DISTINCT ur.user_id) FROM user_roles ur WHERE ur.institution_id = i.id AND ur.is_active = 1) AS registeredUsers
       FROM institutions i
       LEFT JOIN site_visit_events sve ON sve.institution_id = i.id ${dateClause ? dateClause.replace(/^WHERE\s+/i, "AND ") : ""}
       WHERE i.deleted_at IS NULL AND i.is_active = 1
       GROUP BY i.id, i.code, i.name, i.country_code
       ORDER BY visits DESC, registeredUsers DESC, i.name ASC
       LIMIT 30`
    );

    const payload = {
      ok: true,
      range,
      geoCoverage: "verified_institution_only",
      summary: {
        registeredUsers: Number(userRow?.cnt || 0),
        totalVisits: Number(summary?.total_visits || 0),
        verifiedVisits: Number(summary?.verified_visits || 0),
        unknownVisits: Number(summary?.unknown_visits || 0),
      },
      byCountry: byCountry.map((r) => ({ code: r.code, visits: Number(r.visits) })),
      byState: byState.map((r) => ({ countryCode: r.countryCode, stateRegion: r.stateRegion, visits: Number(r.visits) })),
      byUniversity: byUniversity.map((r) => ({
        code: r.code,
        name: r.name,
        countryCode: r.countryCode,
        stateRegion: r.stateRegion || "—",
        visits: Number(r.visits || 0),
        registeredUsers: Number(r.registeredUsers || 0),
      })),
    };

    geoCache.set(range, { ts: now, payload });
    sendJson(res, 200, payload); return true;
  }

  sendJson(res, 404, { ok: false, error: "stats_endpoint_not_found" }); return true;
}
