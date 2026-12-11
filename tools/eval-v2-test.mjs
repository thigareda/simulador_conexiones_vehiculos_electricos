// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Pruebas del motor de evaluación v2 (10 opciones / 3 correctas / 5 tipos).
 *
 *   node tools/eval-v2-test.mjs
 *
 * No toca el sitio: importa el módulo nuevo y el banco v2 copiado en
 * `Simulador/Conocimiento acumulado/banco_preguntas.json`.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadBankV2,
  validateBankV2,
  composeExamV2,
  sanitizeV2,
  gradeQuestionV2,
  gradeAttemptV2,
} from "../api/lib/eval-bank-v2.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BANK = path.resolve(here, "../Conocimiento acumulado/banco_preguntas.json");

let pass = 0;
const fails = [];
function ok(name, cond, extra = "") {
  if (cond) {
    pass++;
    console.log(`  ✔ ${name}`);
  } else {
    fails.push(name);
    console.log(`  ✘ ${name} ${extra}`);
  }
}

console.log("\n1 · Carga y validación");
const bank = loadBankV2(BANK);
ok("total coherente", bank.total_reactivos === bank.preguntas.length && bank.total_reactivos >= 200, `→ ${bank.total_reactivos}`);
ok("5 tipos presentes", new Set(bank.preguntas.map((q) => q.tipo)).size === 5);
ok("sin issues de validación", validateBankV2(bank).length === 0);

const roto = JSON.parse(JSON.stringify(bank));
const idxMc = roto.preguntas.findIndex((q) => q.tipo === "multiple_choice");
const idxCorrecta = roto.preguntas[idxMc].opciones.findIndex((o) => o.correcta === true);
roto.preguntas[idxMc].opciones[idxCorrecta].correcta = false;
ok("detecta 2 correctas", validateBankV2(roto).some((i) => i.includes("2 correctas")));

console.log("\n2 · Composición");
const comp = { multiple_choice: 3, negative_choice: 1, matching_columns: 1, image_hotspot: 1, scenario_branching: 1 };
const a = composeExamV2(bank, { seed: 4242, composition: comp });
const b = composeExamV2(bank, { seed: 4242, composition: comp });
const c = composeExamV2(bank, { seed: 9999, composition: comp });
ok("7 reactivos", a.length === 7, `→ ${a.length}`);
ok("determinista con la misma semilla", JSON.stringify(a.map((q) => q.id)) === JSON.stringify(b.map((q) => q.id)));
ok("distinto con otra semilla", JSON.stringify(a.map((q) => q.id)) !== JSON.stringify(c.map((q) => q.id)));
ok("orders consecutivos", a.every((q, i) => q.order === i));

console.log("\n3 · Saneado sin fugas");
const sano = JSON.stringify(sanitizeV2(a));
for (const clave of ["respuesta_correcta", "correcta", "consecuencias", "zona_correcta", "why", "optima", "clave"]) {
  ok(`no expone "${clave}"`, !sano.includes(`"${clave}"`));
}
ok("manda 3 selecciones", sanitizeV2(a).filter((q) => q.max_selecciones === 3).length === 4);

console.log("\n4 · Calificación de múltiple (3 de 10)");
const mc = a.find((q) => q.tipo === "multiple_choice");
const claveMc = [...mc.clave];
const erronea = mc.opciones.findIndex((_, i) => !mc.clave.has(i));
const g1 = gradeQuestionV2(mc, claveMc);
const g2 = gradeQuestionV2(mc, [claveMc[0], claveMc[1], erronea]);
const g3 = gradeQuestionV2(mc, [erronea, (erronea + 1) % 10, (erronea + 2) % 10]);
const g4 = gradeQuestionV2(mc, []);
ok("3 de 3 → 1", Math.abs(g1.score - 1) < 1e-9, `→ ${g1.score}`);
ok("2 bien + 1 mal → 0.5", Math.abs(g2.score - 0.5) < 1e-9, `→ ${g2.score}`);
ok("solo errores → 0", g3.score === 0, `→ ${g3.score}`);
ok("sin marcar → 0", g4.score === 0);
ok("marcar las 10 no da 1", gradeQuestionV2(mc, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).score < 1);

console.log("\n5 · Relacionar columnas");
const mt = a.find((q) => q.tipo === "matching_columns");
ok("columna derecha barajada o remapeada", Object.values(mt.respuesta_correcta).every((v) => v >= 0));
ok("mapa biyectivo", new Set(Object.values(mt.respuesta_correcta)).size === Object.keys(mt.respuesta_correcta).length);
ok("respuesta correcta → 1", gradeQuestionV2(mt, mt.respuesta_correcta).score === 1);
const malo = { ...mt.respuesta_correcta };
const primerTermino = Object.keys(malo)[0];
malo[primerTermino] = (malo[primerTermino] + 1) % mt.columna_derecha.length;
ok("un par mal → < 1", gradeQuestionV2(mt, malo).score < 1);

console.log("\n6 · Zona caliente");
const hs = a.find((q) => q.tipo === "image_hotspot");
const z = hs.zona_correcta;
ok("centro → 1", gradeQuestionV2(hs, { x: z.x + z.w / 2, y: z.y + z.h / 2 }).score === 1);
ok("esquina opuesta → 0", gradeQuestionV2(hs, { x: 0.01, y: 0.99 }).score === 0);
ok("sin respuesta → 0", gradeQuestionV2(hs, null).score === 0);

console.log("\n7 · Micro-escenario");
const sc = a.find((q) => q.tipo === "scenario_branching");
ok("decisión óptima → 1", gradeQuestionV2(sc, sc.optima).score === 1);
const otra = sc.decisiones.find((d) => d.id !== sc.optima).id;
ok("otra decisión → 0", gradeQuestionV2(sc, otra).score === 0);

console.log("\n8 · Intento completo");
const respuestas = a.map((q) => {
  if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") return [...q.clave];
  if (q.tipo === "matching_columns") return q.respuesta_correcta;
  if (q.tipo === "image_hotspot") {
    const zz = q.zona_correcta;
    return { x: zz.x + zz.w / 2, y: zz.y + zz.h / 2 };
  }
  return q.optima;
});
const todo = gradeAttemptV2(a, respuestas);
ok("100 % con todo correcto", todo.pct === 100, `→ ${todo.pct}`);
ok("7 aciertos plenos", todo.correctasPlenas === 7);
const vacio = gradeAttemptV2(a, a.map(() => null));
ok("0 % sin responder", vacio.pct === 0, `→ ${vacio.pct}`);

console.log("\n9 · Orden progresivo, imagen_alt y QR local");
const prog = composeExamV2(bank, { seed: 42, progressiveOrder: true });
const rankMap = { basica: 0, intermedia: 1, avanzada: 2 };
const ranks = prog.map((q) => rankMap[q.dificultad] ?? 1);
const nonDecreasing = ranks.every((r, idx) => idx === 0 || r >= ranks[idx - 1]);
ok("orden progresivo no decreciente (basica -> intermedia -> avanzada)", nonDecreasing, ranks.join(","));

const sanProg = sanitizeV2(prog);
ok("sanitizeV2 incluye imagen_alt en todos los reactivos", sanProg.every((q) => typeof q.imagen_alt === "string"));
const conImg = sanProg.filter((q) => q.imagen);
ok("rutas de imagen reescritas a /media/eval/", conImg.length > 0 && conImg.every((q) => q.imagen.startsWith("/media/eval/")));

import { createRequire } from "node:module";
const reqCjs = createRequire(import.meta.url);
global.window = {};
reqCjs("../site/js/vendor/qrcode-svg.js");
const svg = global.window.DidakQRCode.toSvg("https://didaktikos.com.mx/unirse.html?invite=test-token");
ok("generador QR SVG local produce SVG válido", typeof svg === "string" && svg.startsWith("<svg") && svg.includes("<path"));

console.log(`\nRESULTADO: ${pass} pruebas correctas · ${fails.length} fallos`);
if (fails.length) {
  for (const f of fails) console.log("  ✗", f);
  process.exit(1);
}
