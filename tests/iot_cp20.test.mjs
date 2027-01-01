// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Suite integral para los 20 simuladores IoT (CP-01..CP-20):
 * 1. Determinismo (mulberry32), 120 pasos y criterios PASS con controlador de referencia.
 * 2. Evaluación backend completa (arduino-cli AVR + g++ harness + python3 -I) = 100/100.
 * 3. Rechazo de practiceId fuera de lista blanca.
 * Ejecutar: node --test tests/iot_cp20.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { evaluateIoTSubmission } from "../api/lib/iot-routes.mjs";
import { listCpPracticeIds } from "../api/lib/iot-cp-harnesses.mjs";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

// Cargar catálogo offline window.IOT_CASE_CATALOG en sandbox VM
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "IoT/cases/cp-catalog.js"), "utf8"), ctx);
const CATALOG = ctx.window.IOT_CASE_CATALOG;

test("Catálogo y despachador cubren exactamente CP-01..CP-20", () => {
  assert.equal(CATALOG.length, 20);
  const ids = listCpPracticeIds().sort();
  assert.equal(ids.length, 20);
  for (let i = 1; i <= 20; i++) {
    const pid = `cp${String(i).padStart(2, "0")}`;
    assert.ok(ids.includes(pid), `Falta ${pid} en despachador`);
  }
});

test("Rechaza practiceId inválido (fuera de lista blanca)", () => {
  const res = evaluateIoTSubmission({
    practiceId: "../../etc/passwd",
    arduinoCode: "void f(){}",
    pythonCode: "",
  });
  assert.equal(res.ok, false);
  assert.equal(res.error, "invalid_practice_id");
});

for (const c of CATALOG) {
  test(`${c.id} (${c.nombre}): determinismo JS + todos los criterios PASS`, () => {
    const sim = require(path.join(ROOT, c.simFile));
    const a = sim.simulate({ steps: 120, injectFault: true, seed: 2026 });
    const b = sim.simulate({ steps: 120, injectFault: true, seed: 2026 });
    assert.equal(a.trace.length, 120);
    assert.deepEqual(a.trace, b.trace);
    const crit = sim.evaluateTrace(a.trace, a.metrics);
    assert.ok(crit.length >= 4, `${c.id} debe tener >=4 criterios`);
    for (const cr of crit) {
      assert.equal(cr.passed, true, `${c.id} criterio JS falló: ${cr.id} (${cr.label})`);
    }
  });
}

test("Backend AVR (arduino-cli) + g++ + python3 -I valida los 20 starters (100/100)", { timeout: 180_000 }, () => {
  for (const c of CATALOG) {
    const res = evaluateIoTSubmission({
      practiceId: c.practiceId,
      board: c.recommendedBoard,
      arduinoCode: c.arduinoStarter,
      pythonCode: c.pythonStarter,
      injectFault: true,
      seed: 2026,
    });
    assert.equal(res.ok, true, `${c.id} ok=false: ${JSON.stringify(res.diagnostics)}`);
    assert.equal(res.compiled, true, `${c.id} compiled=false: ${JSON.stringify(res.diagnostics)}`);
    assert.equal(res.score, 100, `${c.id} score=${res.score}: ${JSON.stringify(res.criteriaResults)} ${JSON.stringify(res.diagnostics)}`);
  }
});
