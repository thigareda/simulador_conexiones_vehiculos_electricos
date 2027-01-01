#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Puerta de aceptación automatizada para los 20 simuladores IoT (CP-01..CP-20).
 * Ejecutar después de implementar v3.4.0 en /var/www/simulador:
 *   node "Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/scripts/verify-cp-coverage.mjs" --src /var/www/simulador
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const idx = process.argv.indexOf("--src");
const SRC = path.resolve(idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : "/var/www/simulador");

const catalogSpecPath = path.join(SRC, "Prompts servidor", "v3.4_utf8_y_simuladores_cp01_cp20", "CATALOGO_TECNICO_CP01_CP20.json");
const spec = JSON.parse(fs.readFileSync(catalogSpecPath, "utf8"));
const cfg = await import(pathToFileURL(path.join(SRC, "tools", "ofuscacion", "ofuscacion.config.mjs")).href);

const allow = new Set(cfg.OBFUSCATE_ALLOWLIST || []);
const excl = cfg.EXCLUDE_FROM_OBFUSCATION || [];
const errors = [];

function checkFile(rel, { requireAllowlist = true, forbidMathRandom = true } = {}) {
  const abs = path.join(SRC, rel);
  if (!fs.existsSync(abs)) {
    errors.push(`Falta archivo: ${rel}`);
    return null;
  }
  const txt = fs.readFileSync(abs, "utf8");
  if (!txt.includes("SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0")) {
    errors.push(`Sin cabecera SPDX: ${rel}`);
  }
  if (/\beval\s*\(/.test(txt) || /\bnew\s+Function\s*\(/.test(txt)) {
    errors.push(`Violación CSP (eval/new Function): ${rel}`);
  }
  if (forbidMathRandom && /\bMath\.random\s*\(/.test(txt)) {
    errors.push(`No determinista (Math.random): ${rel}`);
  }
  if (requireAllowlist && !allow.has(rel)) {
    errors.push(`No registrado en OBFUSCATE_ALLOWLIST: ${rel}`);
  }
  return txt;
}

// 1. Verificar infraestructura común esperada en v3.4.0
checkFile("IoT/cases/cp-catalog.js", { requireAllowlist: false, forbidMathRandom: false });
if (!excl.some((x) => x === "IoT/cases/cp-catalog.js" || (x.endsWith("/") && "IoT/cases/cp-catalog.js".startsWith(x)))) {
  errors.push("IoT/cases/cp-catalog.js debe estar en EXCLUDE_FROM_OBFUSCATION (datos puros offline).");
}
checkFile("IoT/cases/sim-registry.js", { requireAllowlist: true, forbidMathRandom: true });
checkFile("api/lib/iot-cp-harnesses.mjs", { requireAllowlist: false, forbidMathRandom: true });

// 2. Verificar cada uno de los 20 casos CP-01..CP-20
for (const c of spec.cases) {
  checkFile(c.simFile, { requireAllowlist: true, forbidMathRandom: true });

  // Verificar que los 3 diagramas base existan en disco
  const diags = c.imagenes.filter((im) => /(arquitectura|flujo|ruta)/.test(im.archivo));
  if (diags.length < 3) {
    errors.push(`${c.id}: menos de 3 diagramas en especificación`);
  }
  for (const d of diags) {
    const imgAbs = path.join(SRC, "site", "media", "wiki", "iot", d.archivo);
    if (!fs.existsSync(imgAbs)) {
      errors.push(`${c.id}: imagen faltante ${d.archivo}`);
    }
  }

  // Verificar cobertura de hash en backend dispatcher si existe
  const harnessPath = path.join(SRC, "api", "lib", "iot-cp-harnesses.mjs");
  if (fs.existsSync(harnessPath)) {
    const hTxt = fs.readFileSync(harnessPath, "utf8");
    if (!hTxt.includes(c.practiceId)) {
      errors.push(`${c.id}: practiceId '${c.practiceId}' no aparece en api/lib/iot-cp-harnesses.mjs`);
    }
    if (!hTxt.includes(c.arduinoFn)) {
      errors.push(`${c.id}: función Arduino '${c.arduinoFn}' no aparece en api/lib/iot-cp-harnesses.mjs`);
    }
    if (!hTxt.includes(c.pythonFn)) {
      errors.push(`${c.id}: función Python '${c.pythonFn}' no aparece en api/lib/iot-cp-harnesses.mjs`);
    }
  }
}

// 3. Verificar que cobertura.mjs ya incluya "IoT" en CLIENT_ROOTS (FS-053)
const cobPath = path.join(SRC, ".agents", "skills", "ofuscate", "scripts", "cobertura.mjs");
if (fs.existsSync(cobPath)) {
  const cobTxt = fs.readFileSync(cobPath, "utf8");
  if (!/"IoT"/.test(cobTxt)) {
    errors.push('.agents/skills/ofuscate/scripts/cobertura.mjs aún no incluye "IoT" en CLIENT_ROOTS (FS-053).');
  }
}

// 4. Verificar determinismo del registro en Node (si existe y es CJS-compatible)
const regAbs = path.join(SRC, "IoT", "cases", "sim-registry.js");
if (fs.existsSync(regAbs)) {
  try {
    const reg = require(regAbs);
    for (const c of spec.cases) {
      const f = path.join(SRC, c.simFile);
      if (fs.existsSync(f)) require(f);
    }
    const listFn = reg && (reg.listCaseIds || (globalThis.IOT_CASE_REGISTRY && globalThis.IOT_CASE_REGISTRY.listCaseIds));
    if (typeof listFn === "function") {
      const ids = listFn();
      if (ids.length !== 20) errors.push(`sim-registry expone ${ids.length} casos en lugar de 20.`);
    }
  } catch (err) {
    errors.push(`Error cargando IoT/cases/sim-registry.js en Node: ${err.message}`);
  }
}

if (errors.length) {
  console.error(`FALLA verify-cp-coverage (${errors.length} problema(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`OK verify-cp-coverage: ${spec.cases.length}/20 simuladores CP verificados.`);
