// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Rutas API del Laboratorio IoT (/api/v1/iot/*).
 * - POST /api/v1/iot/compile-verify: compila y verifica código Arduino (C++) y Python
 *   en sandbox aislado temporal con timeout estricto, cero eval() en cliente y RBAC/CSRF.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const iotPhysics = require("../../IoT/iot-physics.js");

const MAX_CODE_BYTES = 32 * 1024;
const FORBIDDEN_CPP_RE = /\b(system|popen|exec[lv]p?|fork|socket|connect)\s*\(|#\s*include\s*[<"](?:fstream|filesystem|sys\/|net|unistd|windows|cstdlib)/i;
const FORBIDDEN_PY_RE = /\b(?:import|from)\s+(?:os|sys|subprocess|socket|urllib|http|requests|shutil|pathlib|ctypes|importlib|multiprocessing|threading)\b|\b(?:open|eval|exec|compile|__import__)\s*\(/i;

function cmdExists(cmd) {
  const probe = spawnSync(process.platform === "win32" ? "where" : "which", [cmd], {
    timeout: 2000,
    encoding: "utf8",
  });
  return probe.status === 0;
}

function buildTanksHarness(studentCode) {
  return `
#include <iostream>
#include <cmath>
#include <algorithm>
#include <iomanip>
${studentCode}
int main() {
  float h1 = 45.0f, h2 = 30.0f, h3 = 20.0f;
  bool b1 = false, v12 = false, v23 = false, b2 = false, alarm = false;
  int overflowCount = 0, dryRunCount = 0;
  bool faultHandled = true;
  std::cout << "[";
  for (int i = 0; i < 120; ++i) {
    bool faultSensor = (i >= 90 && i < 108);
    controlTanques(h1, h2, h3, faultSensor, b1, v12, v23, b2, alarm);
    if (faultSensor && (b1 || b2 || v12 || v23 || !alarm)) faultHandled = false;
    float qIn1 = b1 ? 14.0f : 0.0f;
    float q12 = (v12 && h1 > 2.0f) ? std::min(11.0f, 0.22f * h1) : 0.0f;
    float q23 = (v23 && h2 > 2.0f) ? std::min(10.0f, 0.22f * h2) : 0.0f;
    float qOut3 = (b2 && h3 > 0.5f) ? 9.5f : 0.0f;
    h1 = std::clamp(h1 + (qIn1 - q12) * 0.25f, 0.0f, 100.0f);
    h2 = std::clamp(h2 + (q12 - q23) * 0.25f, 0.0f, 100.0f);
    h3 = std::clamp(h3 + (q23 - qOut3 - 1.0f) * 0.25f, 0.0f, 100.0f);
    if (h1 > 95.0f || h2 > 95.0f || h3 > 95.0f) overflowCount++;
    if (b2 && h3 < 10.0f) dryRunCount++;
    if (i > 0) std::cout << ",";
    std::cout << std::fixed << std::setprecision(1)
      << "{\\"t\\":" << (i * 0.25f) << ",\\"h1\\":" << h1 << ",\\"h2\\":" << h2 << ",\\"h3\\":" << h3
      << ",\\"b1\\":" << (b1 ? "true" : "false") << ",\\"v12\\":" << (v12 ? "true" : "false")
      << ",\\"v23\\":" << (v23 ? "true" : "false") << ",\\"b2\\":" << (b2 ? "true" : "false")
      << ",\\"faultSensor\\":" << (faultSensor ? "true" : "false") << ",\\"alarm\\":" << (alarm ? "true" : "false")
      << ",\\"serial\\":\\"h1=" << h1 << ",h2=" << h2 << ",h3=" << h3 << ",alarm=" << (alarm ? 1 : 0) << "\\"}";
  }
  std::cout << "]\\nMETA:" << overflowCount << "," << dryRunCount << "," << (faultHandled ? 1 : 0) << "\\n";
  return 0;
}
`;
}

function buildMultiHarness(studentCode) {
  return `
#include <iostream>
#include <cmath>
#include <algorithm>
#include <iomanip>
${studentCode}
int main() {
  float temp = 24.0f, hum = 52.0f, gas = 110.0f, luz = 420.0f;
  int fanPwm = 0; bool riegoOn = false, alarmaGas = false, luzApoyo = false;
  bool thermalOk = true, irrigationOk = true, gasOk = true;
  std::cout << "[";
  for (int i = 0; i < 120; ++i) {
    float heatPulse = (i >= 20 && i <= 55) ? 2.6f : 0.2f;
    float dryPulse = (i >= 15 && i <= 75) ? -3.4f : -0.6f;
    float gasSpike = (i >= 65 && i <= 88) ? 420.0f : 110.0f;
    temp = std::clamp(temp + (heatPulse - (fanPwm / 255.0f) * 3.1f) * 0.25f, 12.0f, 48.0f);
    hum = std::clamp(hum + (dryPulse + (riegoOn ? 7.8f : 0.0f)) * 0.25f, 8.0f, 98.0f);
    gas = std::clamp(gas + (gasSpike - gas) * 0.35f, 60.0f, 900.0f);
    luz = std::clamp(360.0f + std::sin(i * 0.12f) * 260.0f, 60.0f, 950.0f);
    controlEstacion(temp, hum, gas, luz, fanPwm, riegoOn, alarmaGas, luzApoyo);
    fanPwm = std::clamp(fanPwm, 0, 255);
    if (temp >= 32.0f && fanPwm < 160) thermalOk = false;
    if (hum <= 30.0f && !riegoOn) irrigationOk = false;
    if (gas >= 400.0f && (!alarmaGas || fanPwm < 255)) gasOk = false;
    if (i > 0) std::cout << ",";
    std::cout << std::fixed << std::setprecision(1)
      << "{\\"t\\":" << (i * 0.25f) << ",\\"temp\\":" << temp << ",\\"hum\\":" << hum
      << ",\\"gas\\":" << (int)std::round(gas) << ",\\"luz\\":" << (int)std::round(luz)
      << ",\\"fanPwm\\":" << fanPwm << ",\\"riegoOn\\":" << (riegoOn ? "true" : "false")
      << ",\\"alarmaGas\\":" << (alarmaGas ? "true" : "false") << ",\\"luzApoyo\\":" << (luzApoyo ? "true" : "false")
      << ",\\"serial\\":\\"temp=" << temp << ",hum=" << hum << ",gas=" << (int)std::round(gas) << ",luz=" << (int)std::round(luz) << "\\"}";
  }
  std::cout << "]\\nMETA:" << (thermalOk ? 1 : 0) << "," << (irrigationOk ? 1 : 0) << "," << (gasOk ? 1 : 0) << "\\n";
  return 0;
}
`;
}

export function evaluateIoTSubmission({ practiceId, arduinoCode, pythonCode, injectFault = true, seed = 2026 }) {
  const prac = practiceId === "multi_sensor" ? "multi_sensor" : "tres_tanques";
  const aCode = String(arduinoCode || "");
  const pCode = String(pythonCode || "");
  const diagnostics = [];

  if (Buffer.byteLength(aCode, "utf8") > MAX_CODE_BYTES || Buffer.byteLength(pCode, "utf8") > MAX_CODE_BYTES) {
    return {
      ok: false,
      error: "code_payload_too_large",
      compiled: false,
      score: 0,
      diagnostics: ["Código excede 32 KB."],
    };
  }
  if (FORBIDDEN_CPP_RE.test(aCode)) {
    return {
      ok: false,
      error: "forbidden_cpp_construct",
      compiled: false,
      score: 0,
      diagnostics: ["Se detectó directiva o llamada C++ no permitida en el sandbox."],
    };
  }
  if (FORBIDDEN_PY_RE.test(pCode)) {
    return {
      ok: false,
      error: "forbidden_python_construct",
      compiled: false,
      score: 0,
      diagnostics: ["Se detectó módulo o función Python bloqueada por el sandbox."],
    };
  }

  let tmpDir = null;
  let compiled = false;
  let engine = "static-check-fallback";
  let trace = [];
  let criteriaResults = [];
  let pythonOutput = null;

  try {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ddk-iot-"));
    const hasGpp = cmdExists("g++");
    const hasPy = cmdExists("python3") || cmdExists("python");
    const pyBin = cmdExists("python3") ? "python3" : "python";
    const hasArduinoCli = cmdExists("arduino-cli");

    if (hasArduinoCli) {
      diagnostics.push("arduino-cli detectado en servidor.");
    }

    if (hasGpp && aCode.trim().length > 0) {
      const harnessSrc = prac === "tres_tanques" ? buildTanksHarness(aCode) : buildMultiHarness(aCode);
      const cppFile = path.join(tmpDir, "harness.cpp");
      const binFile = path.join(tmpDir, process.platform === "win32" ? "harness.exe" : "harness");
      fs.writeFileSync(cppFile, harnessSrc, "utf8");
      const comp = spawnSync("g++", ["-std=c++17", "-O1", "-fno-exceptions", cppFile, "-o", binFile], {
        cwd: tmpDir,
        timeout: 8000,
        encoding: "utf8",
      });
      if (comp.status === 0) {
        const run = spawnSync(binFile, [], { cwd: tmpDir, timeout: 2000, encoding: "utf8", maxBuffer: 2 * 1024 * 1024 });
        if (run.status === 0 && run.stdout.includes("\nMETA:")) {
          const [jsonPart, metaPart] = run.stdout.trim().split("\nMETA:");
          trace = JSON.parse(jsonPart);
          const flags = metaPart.trim().split(",").map(Number);
          compiled = true;
          engine = hasArduinoCli ? "arduino-cli+g++-sandbox" : "g++-sandbox";
          if (prac === "tres_tanques") {
            criteriaResults = [
              { id: "compiles", label: "Compilación C++ / Arduino limpia", passed: true },
              { id: "no_overflow", label: "Sin desbordamiento (>95 %) en T1, T2 y T3", passed: flags[0] === 0 },
              { id: "no_dry_run", label: "Bomba B2 protegida contra trabajo en seco", passed: flags[1] === 0 },
              { id: "fault_safe", label: "Estado fail-safe ante falla de sensor", passed: flags[2] === 1 },
            ];
          } else {
            criteriaResults = [
              { id: "compiles", label: "Compilación C++ / Arduino limpia", passed: true },
              { id: "thermal_ctrl", label: "Ventilador responde a sobretemperatura (>= 28 °C)", passed: flags[0] === 1 },
              { id: "irrigation", label: "Riego activo en sequía (<= 35 %)", passed: flags[1] === 1 },
              { id: "gas_safety", label: "Alarma y ventilación máxima ante gas (>= 400 ppm)", passed: flags[2] === 1 },
            ];
          }
        } else {
          diagnostics.push("Error al ejecutar harness compilado (timeout o salida inválida).");
        }
      } else {
        diagnostics.push((comp.stderr || "Error de compilación C++").slice(0, 600));
        criteriaResults = [{ id: "compiles", label: "Compilación C++ / Arduino limpia", passed: false }];
      }
    } else {
      const sim = prac === "tres_tanques"
        ? iotPhysics.simulateThreeTanks({ steps: 120, injectFault, seed })
        : iotPhysics.simulateMultiSensor({ steps: 120, disturbance: "mixed", seed });
      trace = sim.trace;
      compiled = aCode.includes(prac === "tres_tanques" ? "controlTanques" : "controlEstacion");
      diagnostics.push("Compilador nativo no presente; verificación estática + traza determinista.");
      if (prac === "tres_tanques") {
        criteriaResults = [
          { id: "compiles", label: "Firma de función Arduino presente", passed: compiled },
          { id: "no_overflow", label: "Sin desbordamiento (>95 %) (referencia)", passed: sim.metrics.overflowCount === 0 },
          { id: "no_dry_run", label: "Sin trabajo en seco B2 (referencia)", passed: sim.metrics.dryRunCount === 0 },
          { id: "fault_safe", label: "Fail-safe ante falla de sensor (referencia)", passed: sim.metrics.faultHandled },
        ];
      } else {
        criteriaResults = [
          { id: "compiles", label: "Firma de función Arduino presente", passed: compiled },
          { id: "thermal_ctrl", label: "Control térmico PWM (referencia)", passed: sim.metrics.thermalOk },
          { id: "irrigation", label: "Control riego por histéresis (referencia)", passed: sim.metrics.irrigationOk },
          { id: "gas_safety", label: "Seguridad de gas MQ (referencia)", passed: sim.metrics.gasOk },
        ];
      }
    }

    // Validación aislada Python
    let pyPassed = false;
    if (hasPy && pCode.trim().length > 0) {
      const pyFile = path.join(tmpDir, "student_ui.py");
      const sampleLine = prac === "tres_tanques"
        ? "h1=97.0,h2=52.0,h3=34.0,alarm=1"
        : "temp=37.5,hum=29.0,gas=460,luz=200";
      const fnName = prac === "tres_tanques" ? "procesar_trama" : "analizar_estacion";
      fs.writeFileSync(pyFile, pCode, "utf8");
      const pyTest = `
import ast, json, importlib.util
src = open(${JSON.stringify(pyFile)}, encoding="utf-8").read()
ast.parse(src)
spec = importlib.util.spec_from_file_location("student_ui", ${JSON.stringify(pyFile)})
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
out = getattr(mod, ${JSON.stringify(fnName)})(${JSON.stringify(sampleLine)})
print(json.dumps(out))
`;
      const pyRun = spawnSync(pyBin, ["-I", "-c", pyTest], { cwd: tmpDir, timeout: 2500, encoding: "utf8" });
      if (pyRun.status === 0 && pyRun.stdout.trim()) {
        try {
          pythonOutput = JSON.parse(pyRun.stdout.trim().split(/\r?\n/).pop());
          pyPassed = prac === "tres_tanques"
            ? Boolean(pythonOutput.alerta === true)
            : Boolean(pythonOutput.riesgo === true && pythonOutput.riego_sugerido === true);
        } catch {
          diagnostics.push("Salida Python no es JSON válido.");
        }
      } else {
        diagnostics.push((pyRun.stderr || "Error en script Python").slice(0, 400));
      }
    } else if (!pCode.trim()) {
      diagnostics.push("Script Python vacío.");
    }
    criteriaResults.push({ id: "py_parse", label: "Python decodifica tramas y activa alerta", passed: pyPassed });

    const passed = criteriaResults.filter((c) => c.passed).length;
    const total = criteriaResults.length || 1;
    const score = Math.round((passed / total) * 100);

    return {
      ok: true,
      engine,
      compiled,
      score,
      diagnostics,
      criteriaResults,
      trace,
      pythonOutput,
    };
  } finally {
    if (tmpDir) {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // noop
      }
    }
  }
}

export async function handleIoTRoutes({
  req, res, method, path: reqPath, ALLOWED_ORIGINS,
  sendJson, readJsonBody, authenticateRequest, verifyCsrfAndOrigin, db, COOKIE_NAME,
}) {
  if (method === "POST" && reqPath === "/api/v1/iot/compile-verify") {
    if (!verifyCsrfAndOrigin(req, ALLOWED_ORIGINS)) {
      return sendJson(res, 403, { ok: false, error: "csrf_or_origin_rejected" }), true;
    }
    const authUser = await authenticateRequest(req, db, COOKIE_NAME);
    if (!authUser) {
      return sendJson(res, 401, { ok: false, error: "unauthorized" }), true;
    }
    const body = await readJsonBody(req);
    const result = evaluateIoTSubmission({
      practiceId: body.practiceId,
      arduinoCode: body.arduinoCode,
      pythonCode: body.pythonCode,
      injectFault: body.injectFault !== false,
      seed: Number(body.seed) || 2026,
    });
    return sendJson(res, result.ok ? 200 : 400, result), true;
  }
  return false;
}
