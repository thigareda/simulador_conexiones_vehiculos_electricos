// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Prueba End-to-End de Registro (Sign Up), Inicio de Sesión (Sign In),
 * Persistencia de Simuladores, Evaluaciones y Progreso Individual (/api/v1/progress/me).
 */
const BASE = (process.argv[2] || "https://didaktikos.com.mx").replace(/\/+$/, "");

const results = [];
function check(name, cond, detail = "") {
  results.push({ name, ok: Boolean(cond), detail: String(detail) });
}

async function req(method, path, { body, headers = {}, cookie = "" } = {}) {
  const h = { "X-Didaktikos-CSRF": "1", ...headers };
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

const suffix = Date.now().toString(36);
const testUser = {
  fullName: "Estudiante Prueba E2E",
  username: `e2e_${suffix}`,
  email: `e2e_${suffix}@didaktikos.test`,
  password: "Password2026!",
  passwordConfirm: "Password2026!",
};

// 1. Validación Sign Up (contraseña débil y mismatch)
const weakRes = await req("POST", "/api/v1/auth/register", {
  body: { ...testUser, password: "123", passwordConfirm: "123" },
});
check("Sign Up rechaza contraseña débil (400)", weakRes.status === 400 && weakRes.data?.code === "weak_password");

const mismatchRes = await req("POST", "/api/v1/auth/register", {
  body: { ...testUser, passwordConfirm: "OtraClave99" },
});
check("Sign Up rechaza confirmación distinta (400)", mismatchRes.status === 400 && mismatchRes.data?.code === "password_mismatch");

// 2. Registro exitoso
const regRes = await req("POST", "/api/v1/auth/register", { body: testUser });
const regCookie = (regRes.headers.get("set-cookie") || "").split(";")[0];
check("Sign Up exitoso (201) + rol alumno", regRes.status === 201 && regRes.data?.ok === true && regRes.data?.user?.primaryRole === "alumno", `HTTP ${regRes.status}`);
check("Sign Up emite cookie HttpOnly", Boolean(regCookie));

// 3. Duplicados rechazados
const dupUser = await req("POST", "/api/v1/auth/register", {
  body: { ...testUser, email: `otro_${suffix}@didaktikos.test` },
});
check("Sign Up rechaza usuario duplicado (409)", dupUser.status === 409 && dupUser.data?.code === "username_taken");

const dupEmail = await req("POST", "/api/v1/auth/register", {
  body: { ...testUser, username: `otro_${suffix}` },
});
check("Sign Up rechaza correo duplicado (409)", dupEmail.status === 409 && dupEmail.data?.code === "email_taken");

// 4. Logout + Sign In con usuario recién creado
await req("POST", "/api/v1/auth/logout", { cookie: regCookie, body: {} });
const loginRes = await req("POST", "/api/v1/auth/login", {
  body: { username: testUser.username, password: testUser.password },
});
const loginCookie = (loginRes.headers.get("set-cookie") || "").split(";")[0];
check("Sign In con usuario nuevo (200)", loginRes.status === 200 && loginRes.data?.ok === true && loginRes.data?.user?.username === testUser.username);

// 5. Registro de uso de simuladores (bevWiring y autonomy)
const sim1 = await req("POST", "/api/v1/simulations/runs", {
  cookie: loginCookie,
  body: {
    simCode: "bevWiring",
    runMode: "practice",
    completionStatus: "completed",
    scorePct: 100,
    xpAwarded: 80,
    durationMs: 42500,
    startedAt: new Date(Date.now() - 42500).toISOString(),
    metrics: { correctCount: 12, totalAnswers: 12, missingCount: 0 },
  },
});
check("Simulador bevWiring guardado (201)", sim1.status === 201 && sim1.data?.ok === true);

const sim2 = await req("POST", "/api/v1/simulations/runs", {
  cookie: loginCookie,
  body: {
    simCode: "autonomy",
    runMode: "practice",
    completionStatus: "completed",
    scorePct: 100,
    xpAwarded: 90,
    durationMs: 61000,
    startedAt: new Date(Date.now() - 61000).toISOString(),
    metrics: { vehicle: "compactEV", cycle: "WLTP", distanceKm: 45.2, remainingKwh: 38.4 },
  },
});
check("Simulador autonomy guardado (201)", sim2.status === 201 && sim2.data?.ok === true);

// 6. Evaluación 100 % en servidor (sin filtrar respuestas al cliente)
const startEval = await req("POST", "/api/v1/eval/attempts", {
  cookie: loginCookie,
  body: {},
});
const attemptCode = startEval.data?.attemptCode;
const serverQuestions = startEval.data?.questions || [];
const leakedAnswerKey = serverQuestions.some(
  (q) => q.correctIndex !== undefined || q.explanation !== undefined || (q.options || []).some((o) => o && o.why !== undefined)
);
check("Intento de evaluación iniciado en servidor (201) con 10 preguntas", startEval.status === 201 && startEval.data?.ok === true && serverQuestions.length === 10, `code=${attemptCode} q=${serverQuestions.length}`);
check("Preguntas enviadas al cliente NO contienen correctIndex ni explicaciones", !leakedAnswerKey);

const submitEval = await req("POST", `/api/v1/eval/attempts/${encodeURIComponent(attemptCode)}/submit`, {
  cookie: loginCookie,
  body: {
    answers: serverQuestions.map((_, i) => i % 4),
    infractions: 0,
    invalidated: false,
    reason: "finished",
  },
});
check("Evaluación calificada en servidor (200)", submitEval.status === 200 && submitEval.data?.ok === true);

const earlyReview = await req("GET", `/api/v1/eval/attempts/${encodeURIComponent(attemptCode)}/review`, {
  cookie: loginCookie,
});
check("Revisión bloqueada antes de release_at (403)", earlyReview.status === 403, `HTTP ${earlyReview.status}`);

// 7. Consulta de progreso individual (/api/v1/progress/me)
const prog = await req("GET", "/api/v1/progress/me", { cookie: loginCookie });
check("GET /api/v1/progress/me (200)", prog.status === 200 && prog.data?.ok === true);
check("Progreso refleja 2 simulaciones", prog.data?.summary?.totalSimRuns === 2, `totalSimRuns=${prog.data?.summary?.totalSimRuns}`);
check("Progreso refleja métricas de simulador", Boolean(prog.data?.simulatorHistory?.[0]?.metrics));
check("Progreso refleja 1 intento de evaluación", prog.data?.summary?.totalEvalAttempts === 1, `totalEvalAttempts=${prog.data?.summary?.totalEvalAttempts}`);
check("Progreso refleja dominio por módulo (M1 y M2)", (prog.data?.topicMastery || []).length >= 2, `topics=${(prog.data?.topicMastery || []).length}`);

const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`  ${r.ok ? "ok  " : "FAIL"}  ${r.name}${r.detail ? ` (${r.detail})` : ""}`);
}
console.log(`\n${results.length - failed.length}/${results.length} pruebas E2E SignUp/Progreso | usuario=${testUser.username}`);
if (failed.length) process.exit(1);
