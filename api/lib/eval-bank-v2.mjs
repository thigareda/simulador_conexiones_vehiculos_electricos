// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Motor de banco v2 (10 opciones / 3 correctas / 5 tipos).
 *
 * MÓDULO NUEVO, AÚN NO CONECTADO AL SERVIDOR. No sustituye a `eval-bank.mjs`:
 * convive con él detrás de la bandera `eval_banco_v2`.
 *
 * Diseño:
 *  - Carga y valida el JSON v2 (banco_preguntas.json) sin dependencias.
 *  - Compone exámenes mezclando tipos.
 *  - Sanea las preguntas para el cliente: nunca viajan `correcta`, `respuesta_correcta`,
 *    `why`, `consecuencias` ni `zona_correcta`.
 *  - Califica con puntuación parcial y la regla +1 / −0.5 / mínimo 0.
 */
import fs from "node:fs";

export const TIPOS = new Set([
  "multiple_choice",
  "negative_choice",
  "matching_columns",
  "image_hotspot",
  "scenario_branching",
]);

export const PUNTUACION = { acierto: 1, error: -0.5, minimo: 0 };

/* ------------------------------------------------------------------ utilidades */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rng) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/* ------------------------------------------------------------------ carga */

export function loadBankV2(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const bank = JSON.parse(raw);
  const issues = validateBankV2(bank);
  if (issues.length) {
    throw new Error("Banco v2 inválido:\n  " + issues.slice(0, 20).join("\n  "));
  }
  return bank;
}

export function validateBankV2(bank) {
  const issues = [];
  if (!bank || !Array.isArray(bank.preguntas)) return ["falta el arreglo preguntas"];
  if (bank.total_reactivos !== bank.preguntas.length) {
    issues.push(`total_reactivos ${bank.total_reactivos} != ${bank.preguntas.length}`);
  }
  const ids = new Set();
  for (const q of bank.preguntas) {
    const id = q.id || "?";
    if (ids.has(id)) issues.push(`${id}: id duplicado`);
    ids.add(id);
    if (!TIPOS.has(q.tipo)) issues.push(`${id}: tipo inválido ${q.tipo}`);
    if (!/^\[F\d{1,2}·s\d{1,3}\]$/.test(String(q.fuente || ""))) issues.push(`${id}: fuente inválida`);
    if (String(q.feedback || "").split(/\s+/).length < 25) issues.push(`${id}: feedback corto`);
    if ((q.enunciado || "").length < 60 || (q.enunciado || "").length > 280) {
      issues.push(`${id}: enunciado fuera de 60–280`);
    }
    if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") {
      const opts = q.opciones || [];
      if (opts.length !== 10) issues.push(`${id}: ${opts.length} opciones`);
      const correctas = opts.filter((o) => o.correcta === true).length;
      if (correctas !== 3) issues.push(`${id}: ${correctas} correctas`);
      const idx = opts.map((o, i) => (o.correcta ? i : -1)).filter((i) => i >= 0);
      if (JSON.stringify(idx) !== JSON.stringify(q.respuesta_correcta)) {
        issues.push(`${id}: respuesta_correcta incoherente`);
      }
      const textos = new Set(opts.map((o) => norm(o.texto)));
      if (textos.size !== opts.length) issues.push(`${id}: opciones repetidas`);
      if (q.tipo === "negative_choice" && !/\bNO\b|\bEXCEPTO\b/.test(String(q.enunciado))) {
        issues.push(`${id}: negativo sin NO/EXCEPTO`);
      }
    }
    if (q.tipo === "matching_columns") {
      const izq = q.columna_izquierda || [];
      const der = q.columna_derecha || [];
      if (izq.length !== der.length || izq.length < 4 || izq.length > 6) {
        issues.push(`${id}: columnas desbalanceadas`);
      }
      const map = q.respuesta_correcta || {};
      if (Object.keys(map).length !== izq.length) issues.push(`${id}: mapa incompleto`);
    }
    if (q.tipo === "image_hotspot") {
      const z = q.zona_correcta || {};
      if (![z.x, z.y, z.w, z.h].every((v) => typeof v === "number" && v >= 0 && v <= 1)) {
        issues.push(`${id}: zona inválida`);
      }
      if (z.x + z.w > 1.0001 || z.y + z.h > 1.0001) issues.push(`${id}: zona fuera de la imagen`);
    }
    if (q.tipo === "scenario_branching") {
      const dec = q.decisiones || [];
      if (dec.filter((d) => d.optima === true).length !== 1) {
        issues.push(`${id}: debe haber una sola decisión óptima`);
      }
      const cons = q.consecuencias || {};
      if (dec.some((d) => !cons[d.id])) issues.push(`${id}: consecuencias incompletas`);
    }
  }
  return issues;
}

/* ------------------------------------------------------------------ composición */

const PESO_DEFECTO = {
  multiple_choice: 5,
  negative_choice: 2,
  matching_columns: 1,
  image_hotspot: 1,
  scenario_branching: 1,
};

const DIFFICULTY_RANK = {
  basica: 0,
  basic: 0,
  intermedia: 1,
  intermediate: 1,
  avanzada: 2,
  advanced: 2,
};

export function composeExamV2(bank, { seed = Date.now(), composition = PESO_DEFECTO, progressiveOrder = true } = {}) {
  const rng = mulberry32(seed >>> 0);
  const porTipo = new Map();
  for (const q of bank.preguntas) {
    if (!porTipo.has(q.tipo)) porTipo.set(q.tipo, []);
    porTipo.get(q.tipo).push(q);
  }
  const elegidas = [];
  for (const [tipo, n] of Object.entries(composition)) {
    const pool = shuffle(porTipo.get(tipo) || [], rng);
    if (pool.length < n) throw new Error(`No hay suficientes reactivos de tipo ${tipo} (${pool.length} < ${n})`);
    elegidas.push(...pool.slice(0, n));
  }
  const mezcladas = shuffle(elegidas, rng);
  const ordenadas = progressiveOrder
    ? mezcladas
        .map((q, idx) => ({ q, idx }))
        .sort((a, b) => {
          const da = DIFFICULTY_RANK[a.q.dificultad] ?? 1;
          const db = DIFFICULTY_RANK[b.q.dificultad] ?? 1;
          if (da !== db) return da - db;
          const sa = a.q.tipo === "scenario_branching" ? 1 : 0;
          const sb = b.q.tipo === "scenario_branching" ? 1 : 0;
          if (sa !== sb) return sa - sb;
          return a.idx - b.idx;
        })
        .map((item) => item.q)
    : mezcladas;
  return ordenadas.map((q, order) => preparar(q, order, rng));
}

/**
 * Compone una **forma fija** del piloto psicométrico: respeta el orden y los reactivos
 * definidos en `_work/piloto/formas.json`, baraja opciones con la semilla y remapea la clave.
 *
 *   composeFixedFormV2(bank, { items: ["q00-1", "q00-2", ...], seed: 42 })
 *
 * A diferencia de `composeExamV2`, no elige por tipo: la forma ya está decidida y aquí
 * solo se prepara. Lanza error si un reactivo no existe o si se repite.
 */
export function composeFixedFormV2(bank, { items, seed = Date.now() } = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("composeFixedFormV2: la forma necesita al menos un reactivo");
  }
  const porId = new Map(bank.preguntas.map((q) => [q.id, q]));
  const vistos = new Set();
  const faltan = [];
  for (const id of items) {
    if (vistos.has(id)) throw new Error(`composeFixedFormV2: reactivo repetido en la forma: ${id}`);
    vistos.add(id);
    if (!porId.has(id)) faltan.push(id);
  }
  if (faltan.length) throw new Error(`composeFixedFormV2: reactivos inexistentes: ${faltan.join(", ")}`);
  const rng = mulberry32(seed >>> 0);
  return items.map((id, order) => preparar(porId.get(id), order, rng));
}

/**
 * Prepara un reactivo para un intento: baraja columnas y opciones, remapea la clave
 * y deja la pregunta lista para congelar en la base.
 */
function preparar(q, order, rng) {
  const base = { ...q, order };
  if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") {
    const perm = shuffle(q.opciones.map((_, i) => i), rng);
    base.opciones = perm.map((i) => q.opciones[i]);
    base.respuesta_correcta = base.opciones
      .map((o, i) => (o.correcta ? i : -1))
      .filter((i) => i >= 0);
    base.clave = new Set(base.respuesta_correcta);
  }
  if (q.tipo === "matching_columns") {
    const perm = shuffle(q.columna_derecha.map((_, i) => i), rng);
    base.columna_derecha = perm.map((i) => q.columna_derecha[i]);
    // remapea: término -> índice en la columna barajada
    const mapa = {};
    for (const [termino, idxCanonico] of Object.entries(q.respuesta_correcta)) {
      mapa[termino] = perm.indexOf(Number(idxCanonico));
    }
    base.respuesta_correcta = mapa;
  }
  if (q.tipo === "scenario_branching") {
    base.decisiones = shuffle(q.decisiones, rng);
    base.optima = q.decisiones.find((d) => d.optima)?.id;
  }
  return base;
}

/* ------------------------------------------------------------------ saneado */

export function normalizeMediaPathV2(rawPath) {
  if (!rawPath) return null;
  const s = String(rawPath).trim().replace(/\\/g, "/");
  if (!s || s.includes("\0")) return null;
  let normalized = s;
  if (s.startsWith("media/eval/")) normalized = "/" + s;
  else if (s.startsWith("media/preguntas/")) normalized = "/media/eval/" + s.slice("media/preguntas/".length);
  if (normalized.split("/").some((seg) => seg === "..")) return null;
  if (normalized.startsWith("/media/eval/") || normalized.startsWith("https://")) {
    return normalized;
  }
  return null;
}

/** Devuelve solo lo que el navegador necesita para pintar. Sin claves ni feedback. */
export function sanitizeV2(questions) {
  return questions.map((q) => {
    const comun = {
      order: q.order,
      id: q.id,
      tipo: q.tipo,
      dificultad: q.dificultad || "intermedia",
      enunciado: q.enunciado,
      imagen: normalizeMediaPathV2(q.imagen),
      imagen_alt: q.alt || "",
    };
    if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") {
      return { ...comun, max_selecciones: 3, opciones: q.opciones.map((o) => ({ texto: o.texto })) };
    }
    if (q.tipo === "matching_columns") {
      return {
        ...comun,
        columna_izquierda: q.columna_izquierda,
        columna_derecha: q.columna_derecha,
      };
    }
    if (q.tipo === "image_hotspot") {
      return {
        ...comun,
        imagen_ancho: q.imagen_ancho,
        imagen_alto: q.imagen_alto,
      };
    }
    // scenario_branching
    return {
      ...comun,
      contexto: q.contexto,
      decisiones: q.decisiones.map((d) => ({ id: d.id, texto: d.texto })),
    };
  });
}

/* ------------------------------------------------------------------ calificación */

/** Puntúa un reactivo. Devuelve {score 0..1, detalle}. */
export function gradeQuestionV2(q, respuesta) {
  if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") {
    const marcadas = new Set(
      (Array.isArray(respuesta) ? respuesta : [])
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 0 && n < q.opciones.length)
    );
    let puntos = 0;
    for (const i of marcadas) puntos += q.clave.has(i) ? PUNTUACION.acierto : PUNTUACION.error;
    const maximo = q.clave.size * PUNTUACION.acierto;
    const score = Math.max(PUNTUACION.minimo, Math.min(maximo, puntos)) / maximo;
    return { score, detalle: { marcadas: [...marcadas], correctas: [...q.clave] } };
  }
  if (q.tipo === "matching_columns") {
    const pares = respuesta && typeof respuesta === "object" ? respuesta : {};
    const terminos = Object.keys(q.respuesta_correcta);
    let aciertos = 0;
    for (const t of terminos) {
      if (Number(pares[t]) === Number(q.respuesta_correcta[t])) aciertos++;
    }
    return { score: aciertos / terminos.length, detalle: { aciertos, total: terminos.length } };
  }
  if (q.tipo === "image_hotspot") {
    const p = respuesta && typeof respuesta === "object" ? respuesta : {};
    const z = q.zona_correcta;
    const tol = Number(q.tolerancia || 0);
    const dentro =
      typeof p.x === "number" &&
      typeof p.y === "number" &&
      p.x >= z.x - tol &&
      p.x <= z.x + z.w + tol &&
      p.y >= z.y - tol &&
      p.y <= z.y + z.h + tol;
    return { score: dentro ? 1 : 0, detalle: { dentro } };
  }
  // scenario_branching
  const elegida = String(respuesta || "");
  return { score: elegida === q.optima ? 1 : 0, detalle: { elegida, optima: q.optima } };
}

/** Califica un intento completo. `respuestas` es un arreglo alineado con `questions`. */
export function gradeAttemptV2(questions, respuestas) {
  const detalle = questions.map((q, i) => {
    const r = Array.isArray(respuestas) ? respuestas[i] : null;
    const g = gradeQuestionV2(q, r);
    return { order: q.order, id: q.id, tipo: q.tipo, ...g };
  });
  const total = detalle.reduce((acc, d) => acc + d.score, 0);
  const pct = questions.length ? Number(((total / questions.length) * 100).toFixed(2)) : 0;
  return { detalle, total, pct, correctasPlenas: detalle.filter((d) => d.score === 1).length };
}
