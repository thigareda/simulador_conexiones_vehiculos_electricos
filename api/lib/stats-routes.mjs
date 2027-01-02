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
    const rangeParam = String(reqUrl.searchParams.get("range") || "all").toLowerCase();
    const range = ["30d", "90d", "all", "custom"].includes(rangeParam) ? rangeParam : "all";
    const rawFrom = String(reqUrl.searchParams.get("from") || "").trim();
    const rawTo = String(reqUrl.searchParams.get("to") || "").trim();
    const isoRe = /^\d{4}-\d{2}-\d{2}$/;
    const fromDate = range === "custom" && isoRe.test(rawFrom) ? rawFrom : "";
    const toDate = range === "custom" && isoRe.test(rawTo) ? rawTo : "";
    const rawInst = String(reqUrl.searchParams.get("institution") || "").trim().toUpperCase();
    const instCode = /^[A-Z0-9_-]{2,30}$/.test(rawInst) ? rawInst : "";

    const cacheKey = `${range}:${fromDate}:${toDate}:${instCode}`;
    const now = Date.now();
    const cached = geoCache.get(cacheKey);
    if (cached && now - cached.ts < 120_000) {
      sendJson(res, 200, cached.payload); return true;
    }

    const whereParts = [];
    const params = [];
    let windowDays = null;
    if (range === "30d") {
      whereParts.push("sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 30 DAY)");
      windowDays = 30;
    } else if (range === "90d") {
      whereParts.push("sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 90 DAY)");
      windowDays = 90;
    } else if (range === "custom" && fromDate && toDate && fromDate <= toDate) {
      whereParts.push("sve.visited_on BETWEEN ? AND ?");
      params.push(fromDate, toDate);
    }

    let instId = null;
    if (instCode) {
      const instRow = await db.queryOne(
        "SELECT id FROM institutions WHERE code = ? AND deleted_at IS NULL AND is_active = 1 LIMIT 1",
        [instCode]
      );
      if (instRow) {
        instId = Number(instRow.id);
        whereParts.push("sve.institution_id = ?");
        params.push(instId);
      }
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : "";
    const summary = await db.queryOne(
      `SELECT COUNT(*) AS total_visits,
              SUM(CASE WHEN geo_source = 'institution' THEN 1 ELSE 0 END) AS verified_visits,
              SUM(CASE WHEN geo_source = 'unknown' THEN 1 ELSE 0 END) AS unknown_visits
       FROM site_visit_events sve ${whereSql}`,
      params
    );
    const userRow = instId
      ? await db.queryOne(
          `SELECT COUNT(DISTINCT u.id) AS cnt
           FROM users u
           JOIN user_roles ur ON ur.user_id = u.id AND ur.is_active = 1
           WHERE u.deleted_at IS NULL AND u.account_status = 'active' AND ur.institution_id = ?`,
          [instId]
        )
      : await db.queryOne("SELECT COUNT(*) AS cnt FROM users WHERE deleted_at IS NULL AND account_status = 'active'");

    const byCountry = await db.query(
      `SELECT sve.country_code AS code, COUNT(*) AS visits
       FROM site_visit_events sve
       ${whereSql ? `${whereSql} AND` : "WHERE"} sve.geo_source = 'institution' AND sve.country_code IS NOT NULL
       GROUP BY sve.country_code
       ORDER BY visits DESC, code ASC
       LIMIT 20`,
      params
    );

    const byState = await db.query(
      `SELECT sve.country_code AS countryCode, sve.state_region AS stateRegion, COUNT(*) AS visits
       FROM site_visit_events sve
       ${whereSql ? `${whereSql} AND` : "WHERE"} sve.geo_source = 'institution' AND sve.state_region IS NOT NULL
       GROUP BY sve.country_code, sve.state_region
       ORDER BY visits DESC, stateRegion ASC
       LIMIT 25`,
      params
    );

    const dateOnlyParts = [];
    const dateOnlyParams = [];
    if (range === "30d") dateOnlyParts.push("sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 30 DAY)");
    else if (range === "90d") dateOnlyParts.push("sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 90 DAY)");
    else if (range === "custom" && fromDate && toDate && fromDate <= toDate) {
      dateOnlyParts.push("sve.visited_on BETWEEN ? AND ?");
      dateOnlyParams.push(fromDate, toDate);
    }
    const univDateSql = dateOnlyParts.length ? `AND ${dateOnlyParts.join(" AND ")}` : "";
    const univWhereInst = instId ? "AND i.id = ?" : "";
    const univParams = instId ? [...dateOnlyParams, instId] : dateOnlyParams;

    const byUniversity = await db.query(
      `SELECT i.code, i.name, i.country_code AS countryCode,
              (SELECT c.state_region FROM campuses c WHERE c.institution_id = i.id AND c.is_active = 1 ORDER BY c.id ASC LIMIT 1) AS stateRegion,
              COUNT(DISTINCT sve.id) AS visits,
              (SELECT COUNT(DISTINCT ur.user_id) FROM user_roles ur WHERE ur.institution_id = i.id AND ur.is_active = 1) AS registeredUsers
       FROM institutions i
       LEFT JOIN site_visit_events sve ON sve.institution_id = i.id ${univDateSql}
       WHERE i.deleted_at IS NULL AND i.is_active = 1 ${univWhereInst}
       GROUP BY i.id, i.code, i.name, i.country_code
       ORDER BY visits DESC, registeredUsers DESC, i.name ASC
       LIMIT 30`,
      univParams
    );

    const institutionsCatalog = await db.query(
      `SELECT code, name FROM institutions WHERE deleted_at IS NULL AND is_active = 1 ORDER BY name ASC LIMIT 50`
    );

    const seriesWhere = whereParts.length ? whereParts.slice() : ["sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL 30 DAY)"];
    const dailyRows = await db.query(
      `SELECT DATE_FORMAT(sve.visited_on, '%Y-%m-%d') AS visit_date,
              COUNT(*) AS total_visits,
              SUM(CASE WHEN sve.geo_source = 'institution' THEN 1 ELSE 0 END) AS verified_visits
       FROM site_visit_events sve
       WHERE ${seriesWhere.join(" AND ")}
       GROUP BY sve.visited_on
       ORDER BY sve.visited_on ASC
       LIMIT 90`,
      params
    );

    let totalVisitsDeltaPct = null;
    let registeredUsersDeltaPct = null;
    if (windowDays) {
      const prevParams = instId ? [windowDays * 2, windowDays, instId] : [windowDays * 2, windowDays];
      const prevWhereInst = instId ? "AND sve.institution_id = ?" : "";
      const prevVisit = await db.queryOne(
        `SELECT COUNT(*) AS cnt
         FROM site_visit_events sve
         WHERE sve.visited_on >= DATE_SUB(UTC_DATE(), INTERVAL ? DAY)
           AND sve.visited_on < DATE_SUB(UTC_DATE(), INTERVAL ? DAY) ${prevWhereInst}`,
        prevParams
      );
      const prevV = Number(prevVisit?.cnt || 0);
      const currV = Number(summary?.total_visits || 0);
      if (prevV > 0) totalVisitsDeltaPct = Math.round(((currV - prevV) / prevV) * 1000) / 10;

      const currU = await db.queryOne(
        "SELECT COUNT(*) AS cnt FROM users WHERE deleted_at IS NULL AND account_status = 'active' AND created_at >= DATE_SUB(UTC_TIMESTAMP(3), INTERVAL ? DAY)",
        [windowDays]
      );
      const prevU = await db.queryOne(
        "SELECT COUNT(*) AS cnt FROM users WHERE deleted_at IS NULL AND account_status = 'active' AND created_at >= DATE_SUB(UTC_TIMESTAMP(3), INTERVAL ? DAY) AND created_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL ? DAY)",
        [windowDays * 2, windowDays]
      );
      const pU = Number(prevU?.cnt || 0);
      if (pU > 0) registeredUsersDeltaPct = Math.round(((Number(currU?.cnt || 0) - pU) / pU) * 1000) / 10;
    }

    const payload = {
      ok: true,
      range,
      institution: instCode || null,
      generatedAt: new Date().toISOString(),
      geoCoverage: "verified_institution_only",
      summary: {
        registeredUsers: Number(userRow?.cnt || 0),
        totalVisits: Number(summary?.total_visits || 0),
        verifiedVisits: Number(summary?.verified_visits || 0),
        unknownVisits: Number(summary?.unknown_visits || 0),
      },
      previousSummary: {
        totalVisitsDeltaPct,
        registeredUsersDeltaPct,
      },
      dailySeries: dailyRows.map((d) => ({
        date: d.visit_date,
        totalVisits: Number(d.total_visits || 0),
        verifiedVisits: Number(d.verified_visits || 0),
      })),
      institutionsCatalog: institutionsCatalog.map((i) => ({ code: i.code, name: i.name })),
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

    geoCache.set(cacheKey, { ts: now, payload });
    sendJson(res, 200, payload); return true;
  }

  sendJson(res, 404, { ok: false, error: "stats_endpoint_not_found" }); return true;
}
