// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Prueba E2E en producción de Piloto Psicométrico (/api/v1/piloto/*)
 * y Sistema Experto de Fallas AMEF (/api/v1/diag/*).
 */
const BASE = (process.argv[2] || "https://didaktikos.com.mx").replace(/\/+$/, "");

const results = [];
function check(name, cond, detail = "") {
  results.push({ name, ok: Boolean(cond), detail: String(detail) });
}

async function req(method, path, { body, rawBody, headers = {}, cookie = "" } = {}) {
  const h = { "X-Didaktikos-CSRF": "1", ...headers };
  if (cookie) h["Cookie"] = cookie;
  if (body !== undefined) h["Content-Type"] = "application/json";
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: h,
    body: rawBody !== undefined ? rawBody : (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const ct = res.headers.get("content-type") || "";
  let data = null;
  let text = "";
  if (ct.includes("application/json")) {
    try { data = await res.json(); } catch {}
  } else {
    try { text = await res.text(); } catch {}
  }
  return { status: res.status, data, text, headers: res.headers };
}

async function login(username, password) {
  const r = await req("POST", "/api/v1/auth/login", { body: { username, password } });
  const sc = r.headers.get("set-cookie") || "";
  return { ok: r.status === 200, cookie: sc.split(";")[0] };
}

// 1. Sin sesión -> 401
const noAuthPiloto = await req("GET", "/api/v1/piloto/formas");
const noAuthDiag = await req("GET", "/api/v1/diag/systems");
check("Sin sesión /piloto/formas -> 401", noAuthPiloto.status === 401);
check("Sin sesión /diag/systems -> 401", noAuthDiag.status === 401);

// 2. Sesión alumno
const alu = await login("alumno.valeria", "Didaktikos2026!");
check("Login alumno.valeria -> 200", alu.ok);

// 2a. Piloto flujo alumno
const formas = await req("GET", "/api/v1/piloto/formas", { cookie: alu.cookie });
check("GET /piloto/formas -> 200 (5 formas)", formas.status === 200 && formas.data?.formas?.length === 5);

const inicio = await req("POST", "/api/v1/piloto/intentos", {
  cookie: alu.cookie,
  body: { consentimiento: true, institucion: "ITZ", grupo: "E2E", forma: "A" },
});
const folio = inicio.data?.folio || inicio.data?.intento?.folio;
const items = inicio.data?.preguntas || [];
check("POST /piloto/intentos -> 201/200", (inicio.status === 201 || inicio.status === 200) && Boolean(folio) && items.length === 60, `folio=${folio} items=${items.length}`);

if (folio && items.length >= 3) {
  for (let i = 0; i < 3; i++) {
    const it = items[i];
    const rAns = await req("POST", `/api/v1/piloto/intentos/${encodeURIComponent(folio)}/respuestas`, {
      cookie: alu.cookie,
      body: { item: it.id, respuesta: [0, 1, 2], tiempo_s: 2 },
    });
    check(`POST respuestas ${i + 1} (${it.id})`, rAns.status === 200 && rAns.data?.ok === true);
  }
  const resume = await req("GET", `/api/v1/piloto/intentos/${encodeURIComponent(folio)}`, { cookie: alu.cookie });
  check("GET reanudar folio -> 200", resume.status === 200 && Boolean(resume.data?.respuestas || resume.data?.intento || resume.data?.preguntas));

  const close = await req("POST", `/api/v1/piloto/intentos/${encodeURIComponent(folio)}/cerrar`, {
    cookie: alu.cookie,
    body: {},
  });
  check("POST cerrar folio -> 200", close.status === 200 && close.data?.ok === true);
}

// 2b. Diag lectura alumno + bloqueo escritura 403
const diagSys = await req("GET", "/api/v1/diag/systems", { cookie: alu.cookie });
check("GET /diag/systems -> 200 (7 sistemas)", diagSys.status === 200 && diagSys.data?.systems?.length === 7);

const diagSearch = await req("GET", "/api/v1/diag/faults?q=aislamiento&ap=H", { cookie: alu.cookie });
check("GET /diag/faults?q=aislamiento&ap=H -> 200", diagSearch.status === 200 && diagSearch.data?.total >= 1);

const diagF003 = await req("GET", "/api/v1/diag/faults/F-003", { cookie: alu.cookie });
check("GET /diag/faults/F-003 -> 200", diagF003.status === 200 && diagF003.data?.fault?.code === "F-003");

const diagAmef = await req("GET", "/api/v1/diag/amef", { cookie: alu.cookie });
check("GET /diag/amef -> 200", diagAmef.status === 200 && diagAmef.data?.top10?.length === 10);

const diagTree = await req("GET", "/api/v1/diag/tree/SIS-TRACCION", { cookie: alu.cookie });
check("GET /diag/tree/SIS-TRACCION -> 200", diagTree.status === 200 && diagTree.data?.tree?.root_code && diagTree.data?.nodos?.length > 0, `nodos=${diagTree.data?.nodos?.length}`);

const diagDeny = await req("POST", "/api/v1/diag/faults", {
  cookie: alu.cookie,
  body: { componente: "CMP-CELDA", modo_falla: "Denegado", fuente: "manual", amef: { S: 5, O: 3, D: 3 }, causas: [{ texto: "x", porque: "y" }], pruebas: [{ prueba: "p" }] },
});
check("Alumno bloqueado en POST /diag/faults -> 403", diagDeny.status === 403);

// 3. Sesión profesor_evaluador
const adm = await login("prof.ramirez.eval", "Didaktikos2026!");
check("Login prof.ramirez.eval -> 200", adm.ok);

const pDet = await req("GET", "/api/v1/piloto/admin/detalle?forma=A", { cookie: adm.cookie });
check("GET /piloto/admin/detalle?forma=A -> 200", pDet.status === 200 && pDet.data?.ok === true);

const pCsv = await req("GET", "/api/v1/piloto/admin/export.csv", { cookie: adm.cookie });
check("GET /piloto/admin/export.csv -> 200", pCsv.status === 200 && pCsv.text.includes("folio"));

// 3b. CRUD + imagen en diag
const createF = await req("POST", "/api/v1/diag/faults", {
  cookie: adm.cookie,
  body: {
    componente: "CMP-CELDA",
    modo_falla: "Prueba E2E de alta",
    efecto: "ninguno",
    behavior_text: "comportamiento e2e",
    severidad_oper: "degrada",
    source: "[F84·s14]",
    confidence: "B",
    amef: { S: 5, O: 3, D: 3, porque_s: "x", porque_o: "y", porque_d: "z", accion_recomendada: "w" },
    causas: [{ texto: "c", porque: "p" }],
    pruebas: [{ prueba: "p", herramienta: "h", punto: "p", esperado: "e", umbral: "u" }],
    acciones: [{ paso: "a" }],
  },
});
const createdCode = createF.data?.code;
check("POST /diag/faults -> 201 (F-9xx)", createF.status === 201 && /^F-9\d{2}$/.test(createdCode || ""), `code=${createdCode}`);

if (createdCode) {
  const patchF = await req("PATCH", `/api/v1/diag/faults/${createdCode}`, {
    cookie: adm.cookie,
    body: { modo_falla: "Prueba E2E editada", amef: { S: 9, O: 4, D: 2, porque_s: "x2", porque_o: "y2", porque_d: "z2", accion_recomendada: "w2" } },
  });
  check("PATCH /diag/faults/:code recalcula AP=H", patchF.status === 200 && patchF.data?.ap === "H", `ap=${patchF.data?.ap}`);

  // Subida de imagen JPEG mínima válida (magic FF D8 FF E0 ...)
  const tinyJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
  const upImg = await req("POST", `/api/v1/diag/faults/${createdCode}/imagen`, {
    cookie: adm.cookie,
    headers: { "Content-Type": "image/jpeg" },
    rawBody: tinyJpg,
  });
  check("POST /diag/faults/:code/imagen -> 200", upImg.status === 200 && String(upImg.data?.image_path || "").startsWith("/media/fallas/"), upImg.data?.image_path);

  const delF = await req("DELETE", `/api/v1/diag/faults/${createdCode}`, { cookie: adm.cookie });
  check("Profesor bloqueado en DELETE /diag/faults/:code -> 403 (solo admin)", delF.status === 403);
}

const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`  ${r.ok ? "ok  " : "FAIL"}  ${r.name}${r.detail ? ` (${r.detail})` : ""}`);
}
console.log(`\n${results.length - failed.length}/${results.length} pruebas E2E Piloto+Diag | folio=${folio || "none"} | fault=${createdCode || "none"}`);
if (failed.length) process.exit(1);
