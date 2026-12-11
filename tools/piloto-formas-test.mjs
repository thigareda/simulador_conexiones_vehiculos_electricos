// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Pruebas de las formas fijas del piloto psicométrico.
 *
 *   node tools/piloto-formas-test.mjs
 *
 * Comprueba:
 *   1. las cinco formas existen y cubren los 217 reactivos del banco;
 *   2. las 20 anclas están en las cinco formas y no hay otras repeticiones;
 *   3. el reparto por tipo es el esperado;
 *   4. `composeFixedFormV2` respeta orden y tamaño, y baraja sin romper la clave;
 *   5. un intento perfecto califica 100 % y uno vacío califica 0.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

import { loadBankV2, composeFixedFormV2, gradeAttemptV2 } from "../api/lib/eval-bank-v2.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BANK = path.resolve(here, "../Conocimiento acumulado/banco_preguntas.json");
const FORMAS_CONOCIMIENTO = path.resolve(here, "../Conocimiento acumulado/piloto/formas.json");
const FORMAS = fs.existsSync(FORMAS_CONOCIMIENTO)
  ? FORMAS_CONOCIMIENTO
  : path.resolve(here, "../../_work/piloto/formas.json");

const bank = loadBankV2(BANK);
const formas = JSON.parse(fs.readFileSync(FORMAS, "utf8"));
const ids = new Set(bank.preguntas.map((q) => q.id));
let pass = 0;
function test(name, fn) {
  try {
    fn();
    pass++;
    console.log(`  ok  ${name}`);
  } catch (e) {
    console.error(`  FALLA  ${name}\n        ${e.message}`);
    process.exitCode = 1;
  }
}

test("formas.json declara cinco formas", () => {
  assert.deepEqual(formas.meta.forms, ["A", "B", "C", "D", "E"]);
});

test("cada forma tiene entre 55 y 65 reactivos", () => {
  for (const f of formas.meta.forms) {
    const n = formas.asignacion.filter((a) => a.forma === f).length;
    assert.ok(n >= 55 && n <= 65, `${f}: ${n}`);
  }
});

test("cada forma usa solo reactivos del banco", () => {
  for (const a of formas.asignacion) assert.ok(ids.has(a.item), a.item);
});

test("las cinco formas juntas cubren los 217 reactivos", () => {
  const cubiertos = new Set(formas.asignacion.map((a) => a.item));
  assert.equal(cubiertos.size, bank.preguntas.length);
});

test("las 20 anclas están en las cinco formas", () => {
  const anclas = formas.anclas;
  assert.equal(anclas.length, 20);
  for (const f of formas.meta.forms) {
    const set = new Set(formas.asignacion.filter((a) => a.forma === f).map((a) => a.item));
    for (const ancla of anclas) assert.ok(set.has(ancla), `${f} sin ${ancla}`);
  }
});

test("ningún reactivo no ancla se repite entre formas", () => {
  const cuenta = new Map();
  for (const a of formas.asignacion) cuenta.set(a.item, (cuenta.get(a.item) || 0) + 1);
  const anclas = new Set(formas.anclas);
  for (const [id, n] of cuenta) {
    if (anclas.has(id)) assert.equal(n, 5, `${id} debería estar en 5 formas`);
    else assert.equal(n, 1, `${id} se repite ${n} veces`);
  }
});

test("el reparto por tipo es equilibrado entre formas", () => {
  for (const f of formas.meta.forms) {
    const items = formas.asignacion.filter((a) => a.forma === f).map((a) => a.item);
    const porTipo = {};
    for (const id of items) {
      const q = bank.preguntas.find((x) => x.id === id);
      porTipo[q.tipo] = (porTipo[q.tipo] || 0) + 1;
    }
    assert.ok(porTipo.multiple_choice >= 38 && porTipo.multiple_choice <= 46, `${f}: ${JSON.stringify(porTipo)}`);
    assert.ok(porTipo.negative_choice >= 7, `${f}: ${JSON.stringify(porTipo)}`);
    assert.ok(porTipo.image_hotspot >= 3, `${f}: ${JSON.stringify(porTipo)}`);
  }
});

test("composeFixedFormV2 respeta orden y tamaño", () => {
  const formaA = formas.asignacion.filter((a) => a.forma === "A").sort((a, b) => a.posicion - b.posicion);
  const items = formaA.map((a) => a.item);
  const compuesta = composeFixedFormV2(bank, { items, seed: 42 });
  assert.equal(compuesta.length, items.length);
  assert.deepEqual(compuesta.map((q) => q.id), items);
});

test("composeFixedFormV2 baraja opciones y remapea la clave", () => {
  const formaA = formas.asignacion.filter((a) => a.forma === "A").sort((a, b) => a.posicion - b.posicion);
  const compuesta1 = composeFixedFormV2(bank, { items: formaA.map((a) => a.item), seed: 1 });
  const compuesta2 = composeFixedFormV2(bank, { items: formaA.map((a) => a.item), seed: 999 });
  const a = compuesta1.find((q) => q.tipo === "multiple_choice");
  const b = compuesta2.find((q) => q.id === a.id);
  assert.ok(a.clave instanceof Set, "la clave debe ser un Set");
  assert.equal(a.clave.size, 3);
  const textos1 = a.opciones.map((o) => o.texto).join("|");
  const textos2 = b.opciones.map((o) => o.texto).join("|");
  assert.notEqual(textos1, textos2, "dos semillas deberían barajar distinto");
  for (const i of a.clave) assert.equal(a.opciones[i].correcta, true);
});

test("un intento perfecto califica 100 y uno vacío 0", () => {
  const formaA = formas.asignacion.filter((a) => a.forma === "A").sort((a, b) => a.posicion - b.posicion);
  const compuesta = composeFixedFormV2(bank, { items: formaA.map((a) => a.item), seed: 7 });
  const perfecto = compuesta.map((q) => {
    if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") return [...q.clave];
    if (q.tipo === "image_hotspot") return { x: q.zona_correcta.x + 0.01, y: q.zona_correcta.y + 0.01 };
    if (q.tipo === "matching_columns") return { ...q.respuesta_correcta };
    return q.optima;
  });
  const nota = gradeAttemptV2(compuesta, perfecto);
  assert.equal(nota.pct, 100, `perfecto dio ${nota.pct}`);
  const vacio = compuesta.map(() => ({}));
  const notaVacia = gradeAttemptV2(compuesta, vacio);
  assert.equal(notaVacia.pct, 0, `vacío dio ${notaVacia.pct}`);
});

test("una forma con reactivo inexistente falla con mensaje claro", () => {
  assert.throws(() => composeFixedFormV2(bank, { items: ["q00-1", "no-existe"] }), /inexistentes/);
});

test("una forma con reactivo repetido falla", () => {
  assert.throws(() => composeFixedFormV2(bank, { items: ["q00-1", "q00-1"] }), /repetido/);
});

console.log(`\nRESULTADO: ${pass} pruebas correctas${process.exitCode ? " · con fallos" : " · 0 fallos"}`);
