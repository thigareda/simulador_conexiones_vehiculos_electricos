// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Verificación criptográfica en servidor de ID Tokens (JWT) de Google Identity Services
 * usando Node.js 22 Zero-Dependency (`node:crypto` + `fetch` sobre JWKS oficial).
 */
import crypto from "node:crypto";

const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const VALID_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

let jwksCache = {
  keysByKid: new Map(),
  expiresAtMs: 0,
};

function decodeBase64UrlJson(segment) {
  if (typeof segment !== "string" || !segment) return null;
  const b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4;
  if (pad === 1) return null;
  const padded = pad === 0 ? b64 : b64 + "=".repeat(4 - pad);
  const json = Buffer.from(padded, "base64").toString("utf8");
  return JSON.parse(json);
}

function decodeBase64UrlBuffer(segment) {
  const b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4;
  if (pad === 1) throw new Error("invalid_base64url");
  const padded = pad === 0 ? b64 : b64 + "=".repeat(4 - pad);
  return Buffer.from(padded, "base64");
}

function parseMaxAgeSeconds(cacheControl) {
  const m = String(cacheControl || "").match(/max-age=(\d+)/i);
  const sec = m ? Number(m[1]) : 3600;
  return Number.isFinite(sec) && sec > 60 ? sec : 3600;
}

async function fetchGoogleJwks(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && jwksCache.keysByKid.size > 0 && now < jwksCache.expiresAtMs) {
    return jwksCache.keysByKid;
  }
  const resp = await fetch(GOOGLE_JWKS_URL, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    throw new Error(`jwks_http_${resp.status}`);
  }
  const data = await resp.json();
  if (!data || !Array.isArray(data.keys)) {
    throw new Error("jwks_malformed");
  }
  const nextMap = new Map();
  for (const jwk of data.keys) {
    if (jwk && jwk.kid && jwk.kty === "RSA") {
      nextMap.set(jwk.kid, jwk);
    }
  }
  if (nextMap.size === 0) {
    throw new Error("jwks_empty");
  }
  const maxAge = parseMaxAgeSeconds(resp.headers.get("cache-control"));
  jwksCache = {
    keysByKid: nextMap,
    expiresAtMs: now + maxAge * 1000,
  };
  return nextMap;
}

/**
 * Verifica firma RS256 y claims OIDC de un ID Token emitido por Google.
 * @param {string} idToken
 * @param {string} expectedClientId
 */
export async function verifyGoogleIdToken(idToken, expectedClientId) {
  if (!expectedClientId) {
    throw new Error("google_not_configured");
  }
  if (typeof idToken !== "string") {
    throw new Error("invalid_token_type");
  }
  const parts = idToken.trim().split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error("invalid_jwt_format");
  }
  const [headerB64, payloadB64, sigB64] = parts;
  let header;
  let payload;
  try {
    header = decodeBase64UrlJson(headerB64);
    payload = decodeBase64UrlJson(payloadB64);
  } catch {
    throw new Error("invalid_jwt_json");
  }
  if (!header || header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
    throw new Error("unsupported_jwt_header");
  }

  let keys = await fetchGoogleJwks(false);
  let jwk = keys.get(header.kid);
  if (!jwk) {
    keys = await fetchGoogleJwks(true);
    jwk = keys.get(header.kid);
  }
  if (!jwk) {
    throw new Error("unknown_jwk_kid");
  }

  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, "utf8");
  const signature = decodeBase64UrlBuffer(sigB64);
  const validSig = crypto.verify("RSA-SHA256", signingInput, publicKey, signature);
  if (!validSig) {
    throw new Error("invalid_signature");
  }

  if (!payload || typeof payload !== "object") {
    throw new Error("invalid_payload");
  }
  if (!VALID_ISSUERS.has(payload.iss)) {
    throw new Error("invalid_issuer");
  }
  const audMatches = Array.isArray(payload.aud)
    ? payload.aud.includes(expectedClientId)
    : payload.aud === expectedClientId;
  if (!audMatches) {
    throw new Error("invalid_audience");
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(Number(payload.exp)) || Number(payload.exp) <= nowSec - 30) {
    throw new Error("token_expired");
  }
  const sub = String(payload.sub || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const emailVerified = payload.email_verified === true || payload.email_verified === "true";
  if (!sub || !email || !emailVerified) {
    throw new Error("email_not_verified");
  }

  const fullName = String(payload.name || email.split("@")[0] || "Usuario Google")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 120);
  const givenName = String(payload.given_name || "").trim().slice(0, 120);
  const familyName = String(payload.family_name || "").trim().slice(0, 120);
  const nameParts = fullName.split(" ");
  const firstName = (givenName || nameParts[0] || "Usuario").slice(0, 120);
  const lastName = (familyName || nameParts[1] || firstName).slice(0, 120);
  const secondLastName = !familyName && nameParts.length > 2
    ? nameParts.slice(2).join(" ").slice(0, 120)
    : null;
  const picture = typeof payload.picture === "string" ? payload.picture.trim().slice(0, 255) : null;

  return {
    sub,
    email,
    emailVerified: true,
    fullName,
    firstName,
    lastName,
    secondLastName,
    picture,
    rawPayload: payload,
  };
}
