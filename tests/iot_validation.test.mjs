// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Pruebas unitarias deterministas del módulo IoT Didaktikos.
 * Ejecutar: node --test tests/iot_validation.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { evaluateIoTSubmission } from "../api/lib/iot-routes.mjs";

const require = createRequire(import.meta.url);
const phys = require("../IoT/iot-physics.js");

test("mulberry32 es determinista para la misma semilla", () => {
  const r1 = phys.mulberry32(2026);
  const r2 = phys.mulberry32(2026);
  for (let i = 0; i < 10; i++) {
    assert.equal(r1(), r2());
  }
});

test("Tres Tanques: sin desbordamiento, sin trabajo en seco y fail-safe ante falla", () => {
  const simA = phys.simulateThreeTanks({ steps: 120, injectFault: true, seed: 2026 });
  const simB = phys.simulateThreeTanks({ steps: 120, injectFault: true, seed: 2026 });
  assert.equal(simA.trace.length, 120);
  assert.deepEqual(simA.trace, simB.trace);
  assert.equal(simA.metrics.overflowCount, 0);
  assert.equal(simA.metrics.dryRunCount, 0);
  assert.equal(simA.metrics.faultHandled, true);
});

test("Estación Multi-Sensor: responde a sobretemperatura, sequía y pico de gas", () => {
  const sim = phys.simulateMultiSensor({ steps: 120, disturbance: "mixed", seed: 1337 });
  assert.equal(sim.trace.length, 120);
  assert.equal(sim.metrics.thermalOk, true);
  assert.equal(sim.metrics.irrigationOk, true);
  assert.equal(sim.metrics.gasOk, true);
});

test("Sandbox bloquea directivas C++ peligrosas y módulos Python prohibidos", () => {
  const badCpp = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    arduinoCode: '#include <cstdlib>\nvoid f(){ system("id"); }',
    pythonCode: "",
  });
  assert.equal(badCpp.ok, false);
  assert.equal(badCpp.error, "forbidden_cpp_construct");

  const badPy = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    arduinoCode: "void controlTanques() {}",
    pythonCode: "import subprocess\nsubprocess.Popen(['id'])",
  });
  assert.equal(badPy.ok, false);
  assert.equal(badPy.error, "forbidden_python_construct");
});

test("Evaluador valida solución Python de Tres Tanques", () => {
  const res = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    arduinoCode: "void controlTanques(float h1,float h2,float h3,bool faultSensor,bool&b1,bool&v12,bool&v23,bool&b2,bool&alarm){ if(faultSensor){b1=v12=v23=b2=false;alarm=true;return;} alarm=(h1>95||h2>95||h3>95); if(h1<65)b1=true; else if(h1>=88)b1=false; v12=(h1>20&&h2<75); v23=(h2>20&&h3<70); b2=(h3>25); }",
    pythonCode: "def procesar_trama(linea):\n    p=dict(kv.split('=') for kv in linea.strip().split(',') if '=' in kv)\n    return {'alerta': int(p.get('alarm',0))==1 or float(p.get('h1',0))>95}\n",
  });
  assert.equal(res.ok, true);
  assert.equal(res.compiled, true);
  assert.ok(res.score >= 80, `score=${res.score}`);
});
