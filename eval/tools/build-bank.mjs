/**
 * Empaqueta y valida el banco de evaluación.
 *
 *   node Simulador/eval/tools/build-bank.mjs
 *
 * Lee eval/data/module-01.json … module-10.json, valida la estructura y genera:
 *   · eval/data/bank.js        payload offline para el navegador
 *   · eval/BANCO_CONCEPTOS.md  conceptos clave con su fuente
 *   · eval/BANCO_PREGUNTAS.md  preguntas, respuesta correcta y justificación
 *
 * Falla con código 1 si algún módulo no cumple el contrato.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const evalDir = path.resolve(here, "..");
const dataDir = path.join(evalDir, "data");
const project = path.resolve(evalDir, "..");

const errors = [];
const warnings = [];
const concepts = [];
const questions = [];
const seenIds = new Set();
const seenPrompts = new Map();

const MODULE_TITLES = [
  "Conceptos y contexto NEV",
  "Fundamentos de electricidad y electrónica",
  "Modelos NEV",
  "Arquitectura y funcionamiento del vehículo completo",
  "Batería de potencia",
  "BMS — Sistema de Gestión de Batería",
  "Alta tensión y operación segura",
  "Balanceo de celdas",
  "Vehículos eléctricos de baja velocidad",
  "Mercado, política, normatividad y formación"
];

const SOURCE_RE = /\[F\d+·[snp]\d+\]/;
const ID_RE = /^[a-z]\d+-\d+$/;

function fail(message) { errors.push(message); }
function warn(message) { warnings.push(message); }

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function readModule(file) {
  const raw = fs.readFileSync(file, "utf8").trim();
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    fail(`${path.basename(file)}: JSON inválido (${error.message})`);
    return null;
  }
  return data;
}

for (let moduleNumber = 1; moduleNumber <= 10; moduleNumber++) {
  const name = `module-${String(moduleNumber).padStart(2, "0")}.json`;
  const file = path.join(dataDir, name);
  if (!fs.existsSync(file)) {
    fail(`Falta ${name}`);
    continue;
  }
  const data = readModule(file);
  if (!data) continue;
  const where = path.basename(file);

  if (data.module !== moduleNumber) {
    fail(`${where}: "module" debe ser ${moduleNumber}`);
  }

  const moduleConcepts = Array.isArray(data.concepts) ? data.concepts : [];
  const moduleQuestions = Array.isArray(data.questions) ? data.questions : [];

  if (moduleConcepts.length !== 6) fail(`${where}: se esperaban 6 conceptos y hay ${moduleConcepts.length}`);
  if (moduleQuestions.length !== 6) fail(`${where}: se esperaban 6 preguntas y hay ${moduleQuestions.length}`);

  const moduleConceptIds = new Set();
  for (const concept of moduleConcepts) {
    if (!ID_RE.test(String(concept.id || ""))) fail(`${where}: id de concepto inválido "${concept.id}"`);
    if (seenIds.has(concept.id)) fail(`${where}: id duplicado "${concept.id}"`);
    seenIds.add(concept.id);
    moduleConceptIds.add(concept.id);
    if (concept.module !== moduleNumber) fail(`${where}: el concepto ${concept.id} declara otro módulo`);
    if (!String(concept.term || "").trim()) fail(`${where}: concepto ${concept.id} sin término`);
    if (String(concept.definition || "").split(/\s+/).length < 8) {
      fail(`${where}: definición demasiado corta en ${concept.id}`);
    }
    if (!SOURCE_RE.test(String(concept.source || ""))) fail(`${where}: fuente inválida en ${concept.id}`);
    concepts.push(concept);
  }

  const kindCount = { mc: 0, case: 0 };
  for (const question of moduleQuestions) {
    if (!ID_RE.test(String(question.id || ""))) fail(`${where}: id de pregunta inválido "${question.id}"`);
    if (seenIds.has(question.id)) fail(`${where}: id duplicado "${question.id}"`);
    seenIds.add(question.id);
    if (question.module !== moduleNumber) fail(`${where}: la pregunta ${question.id} declara otro módulo`);
    if (question.kind !== "mc" && question.kind !== "case") {
      fail(`${where}: ${question.id} tiene kind inválido "${question.kind}"`);
    } else {
      kindCount[question.kind] += 1;
    }
    if (String(question.prompt || "").length < 40) fail(`${where}: enunciado demasiado corto en ${question.id}`);
    if ((question.conceptIds || []).some((id) => !moduleConceptIds.has(id))) {
      fail(`${where}: ${question.id} referencia un concepto inexistente`);
    }
    if (!SOURCE_RE.test(String(question.source || ""))) fail(`${where}: fuente inválida en ${question.id}`);
    if (!String(question.explanation || "").trim()) fail(`${where}: ${question.id} sin explicación`);

    const options = Array.isArray(question.options) ? question.options : [];
    if (options.length !== 4) fail(`${where}: ${question.id} debe tener 4 opciones y tiene ${options.length}`);
    const correctCount = options.filter((option) => option.correct === true).length;
    if (correctCount !== 1) fail(`${where}: ${question.id} debe tener exactamente una opción correcta`);
    const texts = options.map((option) => normalize(option.text));
    if (new Set(texts).size !== texts.length) fail(`${where}: ${question.id} tiene opciones duplicadas`);
    for (const option of options) {
      if (!String(option.text || "").trim()) fail(`${where}: ${question.id} tiene una opción vacía`);
      if (String(option.why || "").split(/\s+/).length < 5) {
        fail(`${where}: ${question.id} tiene una justificación demasiado corta`);
      }
      if (/todas las anteriores|ninguna de las anteriores|all of the above|none of the above/i.test(option.text)) {
        fail(`${where}: ${question.id} usa una opción comodín prohibida`);
      }
    }

    const key = normalize(question.prompt);
    if (seenPrompts.has(key)) {
      fail(`${where}: enunciado duplicado con ${seenPrompts.get(key)} (${question.id})`);
    } else {
      seenPrompts.set(key, question.id);
    }

    questions.push(question);
  }

  if (kindCount.mc !== 5 || kindCount.case !== 1) {
    fail(`${where}: composición esperada 5 mc + 1 case; hay ${kindCount.mc} mc y ${kindCount.case} case`);
  }
}

/* Deduplicación blanda de conceptos por término dentro del mismo módulo. */
const conceptsByModule = new Map();
for (const concept of concepts) {
  const key = `${concept.module}:${normalize(concept.term)}`;
  if (conceptsByModule.has(key)) {
    warn(`Concepto repetido en el módulo ${concept.module}: "${concept.term}"`);
  }
  conceptsByModule.set(key, true);
}

if (errors.length) {
  console.error(`Banco inválido: ${errors.length} problema(s)`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}

concepts.sort((a, b) => a.module - b.module || a.id.localeCompare(b.id));
questions.sort((a, b) => a.module - b.module || a.id.localeCompare(b.id));

const header = `/**
 * Evaluación de Electromovilidad · Banco generado
 * ---------------------------------------------------------------------------
 * NO EDITAR A MANO. Fuente: eval/data/module-*.json
 * Regenerar con: node eval/tools/build-bank.mjs
 *
 * ${concepts.length} conceptos · ${questions.length} preguntas de opción múltiple y caso.
 * Las preguntas dinámicas viven en eval/data/dynamic.js.
 */
`;

const bankJs = header +
  "window.EVAL_CONCEPTS = " + JSON.stringify(concepts, null, 2) + ";\n\n" +
  "window.EVAL_QUESTIONS = " + JSON.stringify(questions, null, 2) + ";\n";

fs.writeFileSync(path.join(dataDir, "bank.js"), bankJs, "utf8");

/* ------------------------------------------------------------ documentos */

function mdEscape(text) {
  return String(text || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

let conceptsMd = `# Banco de conceptos clave · Evaluación de Electromovilidad

> ${concepts.length} conceptos agrupados en 10 módulos. Cada definición está respaldada por una cita del corpus del seminario.
> Este documento es la enumeración previa que pide el diseño de la evaluación: primero los conceptos, después las preguntas.

`;

let questionsMd = `# Banco de preguntas · Evaluación de Electromovilidad

> ${questions.length} preguntas de opción múltiple y caso práctico, con respuesta correcta y justificación de cada distractor.
> El examen selecciona 6 de opción múltiple, 2 de caso y 2 dinámicas (estas últimas se generan en \`eval/data/dynamic.js\`).

## Reglas de selección

- Banco total: ${questions.length} preguntas fijas + 10 plantillas dinámicas.
- Cada intento: 10 preguntas (60 % opción múltiple, 20 % caso, 20 % dinámica).
- Orden de preguntas y de opciones aleatorio por intento.
- Una pregunta a la vez, sin retroceder, 16 s por pregunta y 2:45 de tope.

`;

for (let moduleNumber = 1; moduleNumber <= 10; moduleNumber++) {
  const moduleConcepts = concepts.filter((concept) => concept.module === moduleNumber);
  const moduleQuestions = questions.filter((question) => question.module === moduleNumber);
  if (!moduleConcepts.length && !moduleQuestions.length) continue;

  conceptsMd += `## Módulo ${moduleNumber} · ${MODULE_TITLES[moduleNumber - 1]}\n\n`;
  conceptsMd += "| ID | Concepto | Definición | Fuente |\n|---|---|---|---|\n";
  for (const concept of moduleConcepts) {
    conceptsMd += `| \`${concept.id}\` | **${mdEscape(concept.term)}** | ${mdEscape(concept.definition)} | ${mdEscape(concept.source)} |\n`;
  }
  conceptsMd += "\n";

  questionsMd += `## Módulo ${moduleNumber} · ${MODULE_TITLES[moduleNumber - 1]}\n\n`;
  for (const question of moduleQuestions) {
    questionsMd += `### ${question.id} · ${question.kind === "case" ? "Caso práctico" : "Opción múltiple"}\n\n`;
    questionsMd += `**Pregunta.** ${question.prompt}\n\n`;
    for (const option of question.options) {
      const mark = option.correct ? "✅ **Correcta:**" : "❌";
      questionsMd += `- ${mark} ${option.text} — ${option.why}\n`;
    }
    questionsMd += `\n**Explicación.** ${question.explanation}\n\n`;
    questionsMd += `**Fuente.** ${question.source}\n\n`;
  }
}

conceptsMd += `\n---\n\n_Generado desde \`eval/data/module-*.json\`. No editar a mano._\n`;
questionsMd += `\n---\n\n_Generado desde \`eval/data/module-*.json\`. No editar a mano._\n`;

fs.writeFileSync(path.join(evalDir, "BANCO_CONCEPTOS.md"), conceptsMd, "utf8");
fs.writeFileSync(path.join(evalDir, "BANCO_PREGUNTAS.md"), questionsMd, "utf8");

/* --------------------------------------------------------------- informe */

const mc = questions.filter((question) => question.kind === "mc").length;
const caseCount = questions.filter((question) => question.kind === "case").length;
const byModule = concepts.reduce((acc, concept) => {
  acc[concept.module] = (acc[concept.module] || 0) + 1;
  return acc;
}, {});

console.log(`Conceptos: ${concepts.length}`);
console.log(`Preguntas: ${questions.length} (${mc} mc · ${caseCount} caso) + plantillas dinámicas`);
console.log("Conceptos por módulo: " + Object.entries(byModule).map(([m, n]) => `${m}:${n}`).join(" · "));
if (warnings.length) {
  console.log(`\nAvisos (${warnings.length}):`);
  for (const warning of warnings) console.log("  ! " + warning);
}
console.log(`\nEscrito: ${path.join(dataDir, "bank.js")}`);
console.log(`Escrito: ${path.join(evalDir, "BANCO_CONCEPTOS.md")}`);
console.log(`Escrito: ${path.join(evalDir, "BANCO_PREGUNTAS.md")}`);
