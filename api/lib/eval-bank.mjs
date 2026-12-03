// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Motor de banco de evaluación 100% en servidor.
 * Carga eval/data/bank.js y eval/data/dynamic.js en un contexto aislado (node:vm)
 * para que las preguntas, soluciones, explicaciones y `correctIndex` nunca viajen
 * al navegador durante un examen.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const evalDataDir = path.resolve(here, "../../eval/data");

function loadEvalBank() {
  const bankCode = fs.readFileSync(path.join(evalDataDir, "bank.js"), "utf8");
  const dynamicCode = fs.readFileSync(path.join(evalDataDir, "dynamic.js"), "utf8");

  const sandbox = {
    window: {},
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    JSON,
    Date,
    RegExp,
    Error,
  };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(bankCode, ctx, { filename: "eval/data/bank.js", timeout: 2000 });
  vm.runInContext(dynamicCode, ctx, { filename: "eval/data/dynamic.js", timeout: 2000 });

  const concepts = Array.isArray(sandbox.EVAL_CONCEPTS) ? sandbox.EVAL_CONCEPTS : [];
  const questions = Array.isArray(sandbox.EVAL_QUESTIONS) ? sandbox.EVAL_QUESTIONS : [];
  const dynamic = Array.isArray(sandbox.EVAL_DYNAMIC) ? sandbox.EVAL_DYNAMIC : [];

  if (!concepts.length || !questions.length || !dynamic.length) {
    throw new Error("Eval bank failed to load on server");
  }

  return { concepts, questions, dynamic };
}

const { concepts: CONCEPTS, questions: BANK, dynamic: DYNAMIC } = loadEvalBank();

function mulberry32(seed) {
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
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function buildDynamic(template, rng) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const data = template.build(rng);
    const texts = data.options.map((o) => o.text);
    const correct = data.options.filter((o) => o.correct).length;
    if (texts.length === 4 && new Set(texts).size === 4 && correct === 1) {
      return {
        id: template.id,
        kind: "dynamic",
        module: template.module,
        prompt: data.prompt,
        options: data.options,
        explanation: data.explanation,
        source: data.source || template.source,
      };
    }
  }
  throw new Error(`Unable to generate unique dynamic question: ${template.id}`);
}

function freezeQuestion(raw, rng) {
  const options = shuffle(raw.options, rng).map((option) => ({
    text: String(option.text || ""),
    why: String(option.why || ""),
  }));
  let correctIndex = -1;
  for (let i = 0; i < raw.options.length; i++) {
    if (raw.options[i].correct) {
      const target = String(raw.options[i].text || "");
      correctIndex = options.findIndex((o) => o.text === target);
      break;
    }
  }
  if (correctIndex < 0) {
    throw new Error(`Question without correct answer: ${raw.id}`);
  }
  return {
    id: String(raw.id),
    kind: ["mc", "case", "dynamic"].includes(raw.kind) ? raw.kind : "mc",
    module: Number(raw.module) || null,
    prompt: String(raw.prompt || ""),
    options,
    correctIndex,
    explanation: String(raw.explanation || ""),
    source: String(raw.source || ""),
  };
}

export function getConcepts() {
  return CONCEPTS;
}

export function getBankStats() {
  return {
    conceptsCount: CONCEPTS.length,
    staticQuestionsCount: BANK.length,
    dynamicTemplatesCount: DYNAMIC.length,
    totalBankCount: BANK.length + DYNAMIC.length,
  };
}

export function generateExamQuestions(seed, compositionInput) {
  const comp = compositionInput && typeof compositionInput === "object"
    ? compositionInput
    : { mc: 6, case: 2, dynamic: 2 };
  const mcCount = Math.max(0, Number(comp.mc ?? 6));
  const caseCount = Math.max(0, Number(comp.case ?? 2));
  const dynCount = Math.max(0, Number(comp.dynamic ?? 2));

  const rng = mulberry32(seed >>> 0);
  const mc = shuffle(BANK.filter((q) => q.kind === "mc"), rng).slice(0, mcCount);
  const cases = shuffle(BANK.filter((q) => q.kind === "case"), rng).slice(0, caseCount);
  const templates = shuffle(DYNAMIC, rng).slice(0, dynCount);
  const dynamic = templates.map((tpl) => buildDynamic(tpl, rng));

  if (mc.length !== mcCount || cases.length !== caseCount || dynamic.length !== dynCount) {
    throw new Error("Insufficient questions in server bank for configured composition");
  }

  const picked = shuffle(mc.concat(cases, dynamic), rng);
  return picked.map((raw, order) => ({
    order,
    ...freezeQuestion(raw, rng),
  }));
}

export function sanitizeQuestionsForClient(questions) {
  return questions.map((q, idx) => ({
    order: q.order ?? idx,
    id: q.id,
    kind: q.kind,
    module: q.module,
    prompt: q.prompt,
    options: (q.options || []).map((o) => ({ text: typeof o === "string" ? o : String(o?.text || "") })),
  }));
}
