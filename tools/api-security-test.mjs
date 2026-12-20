// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Suite de verificación en vivo de APIs, RBAC, CSRF, sesiones HttpOnly y bloqueo Nginx.
 * Uso: node tools/api-security-test.mjs https://didaktikos.com.mx
 */
const BASE = (process.argv[2] || "https://didaktikos.com.mx").replace(/\/+$/, "");
const TEST_USER = process.env.TEST_USER || "alumno.valeria";
const TEST_PASSWORD = process.env.TEST_PASSWORD || "";

const results = [];
function check(name, cond, detail = "") {
  results.push({ name, ok: Boolean(cond), detail: String(detail) });
}

async function req(method, path, { body, headers = {}, cookie = "" } = {}) {
  const h = { ...headers };
  if (cookie) h["Cookie"] = cookie;
  if (body !== undefined) h["Content-Type"] = "application/json";
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: h,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { status: res.status, headers: res.headers, data };
}

// 1. Health
const health = await req("GET", "/api/v1/health");
check("API health 200", health.status === 200 && health.data?.ok === true, JSON.stringify(health.data));
check("MariaDB 12.3.4 conectado", String(health.data?.mariadb || "").includes("12.3.4"), health.data?.mariadb);

// 2. Nginx directory/file blocks
for (const blockedPath of [
  "/api/server.mjs",
  "/BDD%20Design/02_ddl_schema_didaktikos_mariadb.sql",
  "/Conocimiento%20acumulado/Conocimiento_acumulado.md",
  "/.env",
]) {
  const r = await fetch(`${BASE}${blockedPath}`);
  check(`Nginx bloquea ${blockedPath}`, r.status === 403 || r.status === 404, `HTTP ${r.status}`);
}

// 3. CSRF protection
const noCsrf = await req("POST", "/api/v1/auth/login", {
  body: { username: "didaktiko", password: "demo" },
});
check("CSRF bloqueado sin cabecera X-Didaktikos-CSRF", noCsrf.status === 403, `HTTP ${noCsrf.status}`);

// 4. Invalid credentials
const badLogin = await req("POST", "/api/v1/auth/login", {
  headers: { "X-Didaktikos-CSRF": "1" },
  body: { username: TEST_USER, password: "wrong-password" },
});
check("Login inválido rechazado (401)", badLogin.status === 401, `HTTP ${badLogin.status}`);

// 5. Valid login (requiere TEST_PASSWORD en entorno) + HttpOnly cookie
let cookiePair = "";
if (!TEST_PASSWORD) {
  console.log("INFO: Define TEST_USER y TEST_PASSWORD en el entorno para ejecutar pruebas autenticadas (pasos 5-9).");
} else {
  const okLogin = await req("POST", "/api/v1/auth/login", {
    headers: { "X-Didaktikos-CSRF": "1" },
    body: { username: TEST_USER, password: TEST_PASSWORD },
  });
  const setCookie = okLogin.headers.get("set-cookie") || "";
  cookiePair = setCookie.split(";")[0];
  check(`Login válido ${TEST_USER} (200)`, okLogin.status === 200 && okLogin.data?.ok === true, `HTTP ${okLogin.status}`);
  check("Cookie HttpOnly + Secure + SameSite=Lax",
    /HttpOnly/i.test(setCookie) && /Secure/i.test(setCookie) && /SameSite=Lax/i.test(setCookie),
    setCookie);

  // 6. Dashboard dinámico
  const dash = await req("GET", "/api/v1/dashboard", { cookie: cookiePair });
  check("Dashboard dinámico cargado", dash.status === 200 && dash.data?.reportCards?.length >= 1, `reportCards=${dash.data?.reportCards?.length}`);

  // 7. RBAC: Alumno no puede editar Wiki ni calificar rúbricas
  const rbacWiki = await req("POST", "/api/v1/cms/wiki-versions", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: { articleCode: "f05", versionLabel: "9.9.9", title: "Test", markdownBody: "[F1·s01]", changelogNote: "Test" },
  });
  check("RBAC: alumno bloqueado en CMS Wiki (403)", rbacWiki.status === 403, `HTTP ${rbacWiki.status}`);

  const rbacGrade = await req("POST", "/api/v1/eval/rubrics/grade", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: { submissionId: 1, criteriaScores: [{ criterionId: 1, points: 10 }] },
  });
  check("RBAC: alumno bloqueado en calificación de rúbricas (403)", rbacGrade.status === 403, `HTTP ${rbacGrade.status}`);

  // 7b. Preferencias de tours en user_preferences.extra_ui_settings_json
  const meBefore = await req("GET", "/api/v1/auth/me", { cookie: cookiePair });
  const origPrefs = meBefore.data?.user?.preferences || {};
  const badTourKey = await req("PATCH", "/api/v1/user/preferences", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: { tours: { items: { no_existe: { status: "completed" } } } },
  });
  check("Tours: clave fuera de allowlist rechazada (400)", badTourKey.status === 400, `HTTP ${badTourKey.status}`);

  const protoPayload = JSON.parse('{"tours":{"__proto__":{"polluted":true}}}');
  const badProto = await req("PATCH", "/api/v1/user/preferences", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: protoPayload,
  });
  check("Tours: prototype pollution rechazada (400)", badProto.status === 400, `HTTP ${badProto.status}`);

  const bigTours = await req("PATCH", "/api/v1/user/preferences", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: { tours: { items: { bevWiring: { status: "completed", updatedAt: "x".repeat(9000) } } } },
  });
  check("Tours: carga > 8KB rechazada (400)", bigTours.status === 400, `HTTP ${bigTours.status}`);

  const saveTour = await req("PATCH", "/api/v1/user/preferences", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: { tours: { autoEnabled: false, items: { bevWiring: { status: "completed", version: 1 } } } },
  });
  check(
    "Tours: persistencia y merge sin borrar lang/theme",
    saveTour.status === 200 &&
      saveTour.data?.preferences?.tours?.autoEnabled === false &&
      saveTour.data?.preferences?.tours?.items?.bevWiring?.status === "completed" &&
      saveTour.data?.preferences?.lang === origPrefs.lang &&
      saveTour.data?.preferences?.theme === origPrefs.theme,
    `HTTP ${saveTour.status}`
  );

  const meAfter = await req("GET", "/api/v1/auth/me", { cookie: cookiePair });
  check(
    "Tours: /auth/me devuelve estado guardado",
    meAfter.data?.user?.preferences?.tours?.items?.bevWiring?.status === "completed"
  );

  // Restaurar preferencias originales
  await req("PATCH", "/api/v1/user/preferences", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: {
      tours: {
        autoEnabled: origPrefs.tours?.autoEnabled !== false,
        reset: "all",
        items: origPrefs.tours?.items || {},
      },
    },
  });
}

// 8. Wiki pública desde MariaDB
const wikiArt = await req("GET", "/api/v1/wiki/articles/f05");
check("Wiki f05 servido desde MariaDB (v3.1.0)", wikiArt.status === 200 && wikiArt.data?.article?.version_label === "3.1.0", wikiArt.data?.article?.version_label);

// 9. Logout revoca sesión en MariaDB
if (cookiePair) {
  const logout = await req("POST", "/api/v1/auth/logout", {
    cookie: cookiePair,
    headers: { "X-Didaktikos-CSRF": "1" },
    body: {},
  });
  check("Logout revoca sesión (200)", logout.status === 200 && logout.data?.ok === true);

  const afterLogout = await req("GET", "/api/v1/auth/me", { cookie: cookiePair });
  check("Sesión revocada rechazada en /auth/me (401)", afterLogout.status === 401, `HTTP ${afterLogout.status}`);
}

// 10. Google OAuth config y rechazo de credenciales inválidas
const authCfg = await req("GET", "/api/v1/auth/config");
check("Auth config expone Google OAuth", authCfg.status === 200 && authCfg.data?.google?.enabled === true && Boolean(authCfg.data?.google?.clientId));

const googleEmpty = await req("POST", "/api/v1/auth/google", {
  headers: { "X-Didaktikos-CSRF": "1" },
  body: {},
});
check("Google OAuth sin credencial rechazado (400)", googleEmpty.status === 400, `HTTP ${googleEmpty.status}`);

const googleInvalid = await req("POST", "/api/v1/auth/google", {
  headers: { "X-Didaktikos-CSRF": "1" },
  body: { credential: "not.a.valid.jwt" },
});
check("Google OAuth con JWT inválido rechazado (401)", googleInvalid.status === 401, `HTTP ${googleInvalid.status}`);

const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`  ${r.ok ? "ok  " : "FAIL"}  ${r.name}${r.detail ? ` (${r.detail})` : ""}`);
}
console.log(`\n${results.length - failed.length}/${results.length} pruebas API/Seguridad en ${BASE}`);
if (failed.length) process.exit(1);
