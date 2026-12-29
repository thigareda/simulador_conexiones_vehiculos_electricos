// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Pruebas unitarias deterministas del módulo IoT Didaktikos.
 * Ejecutar: node --test tests/iot_validation.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { evaluateIoTSubmission, AVR_BOARDS } from "../api/lib/iot-routes.mjs";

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

test("Sandbox bloquea asm e #include con ruta absoluta o traversal y placas inválidas", () => {
  const absInc = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    arduinoCode: '#include "/etc/passwd"\nvoid controlTanques(){}',
    pythonCode: "",
  });
  assert.equal(absInc.ok, false);
  assert.equal(absInc.error, "forbidden_cpp_construct");

  const relInc = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    arduinoCode: '#include "../secret.h"\nvoid controlTanques(){}',
    pythonCode: "",
  });
  assert.equal(relInc.ok, false);
  assert.equal(relInc.error, "forbidden_cpp_construct");

  const asmBlk = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    arduinoCode: 'void controlTanques(){ asm("nop"); }',
    pythonCode: "",
  });
  assert.equal(asmBlk.ok, false);
  assert.equal(asmBlk.error, "forbidden_cpp_construct");

  const badBoard = evaluateIoTSubmission({
    practiceId: "tres_tanques",
    board: "uno;rm -rf /",
    arduinoCode: "void controlTanques(){}",
    pythonCode: "",
  });
  assert.equal(badBoard.ok, false);
  assert.equal(badBoard.error, "invalid_board");
  assert.deepEqual(Object.keys(AVR_BOARDS), ["uno", "mega", "nano"]);
});

test("Compilación real AVR soporta Uno, Mega y Nano con métricas Flash/RAM", () => {
  const tanksCode = "void controlTanques(float h1,float h2,float h3,bool faultSensor,bool&b1,bool&v12,bool&v23,bool&b2,bool&alarm){ if(faultSensor){b1=v12=v23=b2=false;alarm=true;return;} alarm=(h1>95||h2>95||h3>95); if(h1<65)b1=true; else if(h1>=88)b1=false; v12=(h1>20&&h2<75); v23=(h2>20&&h3<70); b2=(h3>25); }";
  const pyCode = "def procesar_trama(linea):\n    p=dict(kv.split('=') for kv in linea.strip().split(',') if '=' in kv)\n    return {'alerta': int(p.get('alarm',0))==1 or float(p.get('h1',0))>95}\n";
  for (const board of ["uno", "mega", "nano"]) {
    const res = evaluateIoTSubmission({
      practiceId: "tres_tanques",
      board,
      arduinoCode: tanksCode,
      pythonCode: pyCode,
    });
    assert.equal(res.ok, true);
    assert.equal(res.engine, "arduino-cli+g++-sandbox");
    assert.equal(res.compiled, true);
    assert.equal(res.avrMetrics?.board, board);
    assert.equal(res.avrMetrics?.compiled, true);
    assert.ok(res.avrMetrics?.flashBytes > 0, `${board} flashBytes`);
    assert.ok(res.avrMetrics?.ramBytes > 0, `${board} ramBytes`);
  }
});

test("Compilación AVR detecta código incompatible con ATmega328P", () => {
  const res = evaluateIoTSubmission({
    practiceId: "multi_sensor",
    board: "uno",
    arduinoCode: "#include <iostream>\nvoid controlEstacion(float t,float h,float g,float l,int&f,bool&r,bool&a,bool&lz){ f=255;r=true;a=true;lz=true; }",
    pythonCode: "",
  });
  assert.equal(res.ok, true);
  assert.equal(res.avrMetrics?.compiled, false);
  assert.equal(res.compiled, false);
  const avrCrit = res.criteriaResults.find((c) => c.id === "avr_compile");
  assert.equal(avrCrit?.passed, false);
});
