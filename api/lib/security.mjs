// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Utilidades de seguridad: scrypt password hashing, cookies HttpOnly,
 * validación CSRF/Origin, rate limiter en memoria y RBAC granular.
 */
import crypto from "node:crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 32;
const DUMMY_PASSWORD_HASH = hashPassword("didaktikos-timing-pad-not-a-secret");

export function verifyPasswordDummy(plainPassword = "") {
  return verifyPassword(String(plainPassword || "dummy"), DUMMY_PASSWORD_HASH);
}

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString("base64");
  const derived = crypto.scryptSync(String(plainPassword), salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `$scrypt$N=${SCRYPT_N},r=${SCRYPT_R},p=${SCRYPT_P}$${salt}$${derived.toString("base64")}`;
}

export function verifyPassword(plainPassword, storedHash) {
  if (!plainPassword || !storedHash || typeof storedHash !== "string") return false;
  if (!storedHash.startsWith("$scrypt$")) return false;
  const parts = storedHash.split("$");
  // ["", "scrypt", "N=...,r=...,p=...", "<salt>", "<hash>"]
  if (parts.length !== 5) return false;
  const params = Object.fromEntries(
    parts[2].split(",").map((kv) => {
      const [k, v] = kv.split("=");
      return [k, Number(v)];
    })
  );
  const salt = parts[3];
  const expected = Buffer.from(parts[4], "base64");
  if (!salt || expected.length === 0) return false;
  try {
    const derived = crypto.scryptSync(String(plainPassword), salt, expected.length, {
      N: params.N || SCRYPT_N,
      r: params.r || SCRYPT_R,
      p: params.p || SCRYPT_P,
    });
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function sha256Hex(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

export function randomTokenHex(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

export function serializeSessionCookie(cookieName, token, ttlSeconds, isSecure) {
  const parts = [
    `${cookieName}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.max(0, Math.floor(ttlSeconds))}`,
  ];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(cookieName, isSecure) {
  const parts = [
    `${cookieName}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}

export function getClientIp(req) {
  // Priorizar X-Real-IP establecido por Nginx ($remote_addr), no falsificable por el cliente.
  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim().slice(0, 45);
  }
  const remoteAddr = req.socket?.remoteAddress || "127.0.0.1";
  const fwd = req.headers["x-forwarded-for"];
  if ((remoteAddr === "127.0.0.1" || remoteAddr === "::1") && typeof fwd === "string" && fwd.trim()) {
    const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1].slice(0, 45);
    }
  }
  return remoteAddr.slice(0, 45);
}

export function verifyCsrfAndOrigin(req, allowedOrigins = []) {
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;
  if (req.headers["x-didaktikos-csrf"] !== "1") return false;
  const origin = req.headers.origin;
  if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
    return false;
  }
  if (!origin && req.headers.referer && allowedOrigins.length > 0) {
    try {
      const refOrigin = new URL(req.headers.referer).origin;
      if (!allowedOrigins.includes(refOrigin)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export class RateLimiter {
  constructor(maxRequests = 15, windowMs = 60_000, maxEntries = 10_000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.maxEntries = maxEntries;
    this.hits = new Map();
    this.lastPruneAt = Date.now();
  }

  #prune(now) {
    if (now - this.lastPruneAt < this.windowMs && this.hits.size < this.maxEntries) {
      return;
    }
    this.lastPruneAt = now;
    for (const [k, entry] of this.hits) {
      if (now > entry.resetAt) {
        this.hits.delete(k);
      }
    }
    while (this.hits.size >= this.maxEntries) {
      const oldestKey = this.hits.keys().next().value;
      if (oldestKey === undefined) break;
      this.hits.delete(oldestKey);
    }
  }

  check(key) {
    const now = Date.now();
    this.#prune(now);
    let entry = this.hits.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + this.windowMs };
      this.hits.set(key, entry);
      return true;
    }
    entry.count++;
    return entry.count <= this.maxRequests;
  }
}

export async function authenticateRequest(req, db, cookieName = "ddk_sid") {
  const cookies = parseCookies(req);
  const rawToken = cookies[cookieName];
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = sha256Hex(rawToken);

  const session = await db.queryOne(
    `SELECT us.id AS session_id, us.session_token_id, us.user_id, us.auth_method,
            u.public_id, u.username, u.email, u.primary_role_hint, u.account_status,
            up.display_name, up.first_name, up.last_name, up.avatar_url, up.student_enrollment_code, up.academic_title,
            pref.lang_code, pref.theme_code, pref.dark_mode, pref.sound_enabled, pref.notifications_enabled
     FROM user_sessions us
     JOIN users u ON u.id = us.user_id
     JOIN user_profiles up ON up.user_id = u.id
     LEFT JOIN user_preferences pref ON pref.user_id = u.id
     WHERE us.token_sha256 = ?
       AND us.revoked_at IS NULL
       AND us.expires_at > UTC_TIMESTAMP(3)
       AND u.deleted_at IS NULL
       AND u.account_status = 'active'
     LIMIT 1`,
    [tokenHash]
  );
  if (!session) return null;

  await db.query(`UPDATE user_sessions SET last_seen_at = UTC_TIMESTAMP(3) WHERE id = ?`, [session.session_id]);

  const roleRows = await db.query(
    `SELECT r.id, r.code, r.name_es, r.scope_type, ur.institution_id, i.code AS institution_code, i.name AS institution_name
     FROM user_roles ur
     JOIN roles r ON r.id = ur.role_id
     LEFT JOIN institutions i ON i.id = ur.institution_id
     WHERE ur.user_id = ? AND ur.is_active = 1
       AND (ur.expires_at IS NULL OR ur.expires_at > UTC_TIMESTAMP(3))`,
    [session.user_id]
  );

  const permRows = await db.query(
    `SELECT DISTINCT p.code
     FROM user_roles ur
     JOIN role_permissions rp ON rp.role_id = ur.role_id
     JOIN permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = ? AND ur.is_active = 1
       AND (ur.expires_at IS NULL OR ur.expires_at > UTC_TIMESTAMP(3))`,
    [session.user_id]
  );

  return {
    sessionId: session.session_id,
    sessionTokenId: session.session_token_id,
    userId: session.user_id,
    publicId: session.public_id,
    username: session.username,
    email: session.email,
    primaryRole: session.primary_role_hint,
    displayName: session.display_name,
    firstName: session.first_name,
    lastName: session.last_name,
    avatarUrl: session.avatar_url,
    matricula: session.student_enrollment_code,
    academicTitle: session.academic_title,
    preferences: {
      lang: session.lang_code || "es",
      theme: session.theme_code || "sky",
      darkMode: Boolean(session.dark_mode),
      soundEnabled: Boolean(session.sound_enabled),
      notificationsEnabled: Boolean(session.notifications_enabled),
    },
    roles: roleRows.map((r) => ({
      code: r.code,
      name: r.name_es,
      scopeType: r.scope_type,
      institutionId: r.institution_id,
      institutionCode: r.institution_code,
      institutionName: r.institution_name,
    })),
    permissions: permRows.map((p) => p.code),
  };
}

export function hasPermission(user, permCode) {
  if (!user) return false;
  if (user.roles?.some((r) => r.code === "admin_global")) return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permCode);
}

export function hasRole(user, ...roleCodes) {
  if (!user || !Array.isArray(user.roles)) return false;
  return user.roles.some((r) => roleCodes.includes(r.code));
}

export function safeNextPath(next) {
  if (!next || typeof next !== "string") return null;
  const cleaned = next.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("://") || cleaned.includes("\0")) return null;
  const pathPart = cleaned.split(/[?#]/)[0];
  if (pathPart.split("/").some((seg) => seg === "..")) return null;
  if (!/^[A-Za-z0-9._~\-/%]+(\?[^#\s]*)?(#\S*)?$/.test(cleaned)) return null;
  return cleaned;
}
