// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Prueba de humo (equivalencia funcional + cumplimiento CSP) sobre artefactos OFUSCADOS.
 *
 * Uso:
 *   node smoke-obfuscated.mjs --dir /var/builds/didaktikos_obf
 *   node smoke-obfuscated.mjs --dir /var/www/simulador          # también válida sobre la fuente
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const idx = process.argv.indexOf("--dir");
const BASE = path.resolve(idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : process.cwd());

const results = [];
function check(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log(`  ok    ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err: err.message });
    console.error(`  FAIL  ${name}: ${err.message}`);
  }
}

console.log(`Smoke check sobre: ${BASE}\n`);

// 1. Verificar BatteryData (plano) + BatteryPhysics (ofuscado o plano) vía UMD CommonJS
check("BatteryPhysics V1 (BEV urbano 40 kWh -> 125S1P, 300 kg, 80 kW a 2C)", () => {
  const req = createRequire(import.meta.url);
  const physPath = path.join(BASE, "web/js/battery_physics.js");
  const dataPath = path.join(BASE, "web/js/battery_data.js");
  // Inyectar BatteryData en el contexto si BASE es solo overlay parcial
  const resolvedData = fs.existsSync(dataPath) ? dataPath : path.resolve(process.cwd(), "web/js/battery_data.js");
  const sandbox = {
    module: { exports: {} },
    exports: {},
    require: (id) => (id.includes("battery_data") ? req(resolvedData) : req(id)),
    console,
    Math
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(fs.readFileSync(physPath, "utf8"), sandbox, { filename: "battery_physics.js" });
  const BP = sandbox.module.exports;
  assert.equal(typeof BP.dimensionPack, "function", "dimensionPack debe existir");
  assert.equal(typeof BP.calcDischargeRegime, "function", "calcDischargeRegime debe existir");

  const v1 = BP.dimensionPack({
    chemId: "LFP",
    cellId: "PRISM_LFP_100",
    coolingId: "liquid",
    eTargetKWh: 40,
    vBusV: 400,
    pPeakKW: 100,
    pContKW: 50
  });
  assert.equal(v1.ns, 125);
  assert.equal(v1.np, 1);
  assert.ok(Math.abs(v1.eRealKWh - 40) < 0.5);
  assert.ok(Math.abs(v1.massPackKg - 300) < 2);
  assert.ok(Math.abs(v1.pAt2C_KW - 80) < 1);

  const r1 = BP.calcDischargeRegime({ packVoltageV: 400, capAh: 150, rintOhm: 0.08, massKg: 400, cThJK: 360000, ua: 0, cRate: 1 });
  const r2 = BP.calcDischargeRegime({ packVoltageV: 400, capAh: 150, rintOhm: 0.08, massKg: 400, cThJK: 360000, ua: 0, cRate: 2 });
  assert.equal(r1.vTerminal, 388);
  assert.equal(r2.vTerminal, 376);
  assert.ok(Math.abs(r2.qGenKW / r1.qGenKW - 4) < 1e-6, "Calor Joule debe cuadruplicarse al duplicar C-rate");
});

// 2. Verificar que eprix.bundle.js carga en stub de navegador y expone window.initEPrix
check("eprix.bundle.js carga sin errores y expone global.initEPrix", () => {
  const bundlePath = path.join(BASE, "web/eprix/eprix.bundle.js");
  const code = fs.readFileSync(bundlePath, "utf8");
  assert.ok(!/\beval\s*\(/.test(code), "No debe contener eval()");
  assert.ok(!/\bnew\s+Function\s*\(/.test(code), "No debe contener new Function()");

  const sandbox = {
    console,
    Math,
    Date,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    performance: { now: () => 0 },
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    navigator: { userAgent: "node-smoke" },
    location: { search: "", href: "https://didaktikos.com.mx/" },
    document: {
      readyState: "complete",
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {} }),
      addEventListener: () => {}
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: "eprix.bundle.js" });
  assert.equal(typeof sandbox.initEPrix, "function", "window.initEPrix debe ser función pública");
});

// 3. Verificar que hexapodo.bundle.js carga en stub de navegador, expone global.initHexapodApp y conserva banner/DRL-1.0
check("hexapodo.bundle.js carga sin errores y expone global.initHexapodApp", () => {
  const hexPath = path.join(BASE, "hexapodo/dist/assets/hexapodo.bundle.js");
  assert.ok(fs.existsSync(hexPath), "Falta hexapodo/dist/assets/hexapodo.bundle.js");
  const code = fs.readFileSync(hexPath, "utf8");
  assert.ok(!/\beval\s*\(/.test(code), "hexapodo.bundle.js no debe contener eval()");
  assert.ok(!/\bnew\s+Function\s*\(/.test(code), "hexapodo.bundle.js no debe contener new Function()");
  assert.ok(code.includes("SPDX-License-Identifier"), "hexapodo.bundle.js debe conservar cabecera SPDX");

  const sandbox = {
    console,
    Math,
    Date,
    Blob: typeof Blob !== "undefined" ? Blob : class {},
    URL: { createObjectURL: () => "", revokeObjectURL: () => {} },
    FileReader: class {},
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: {
      readyState: "complete",
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, appendChild() {}, addEventListener() {} }),
      addEventListener: () => {}
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: "hexapodo.bundle.js" });
  assert.equal(typeof sandbox.initHexapodApp, "function", "window.initHexapodApp debe ser función pública");
});

// 4. Verificar que los archivos ofuscados de BASE tienen SPDX y cero eval/new Function
check("Cumplimiento SPDX y CSP en archivos JS de BASE", () => {
  const checkFiles = [
    "web/js/battery_physics.js",
    "web/eprix/eprix.bundle.js",
    "hexapodo/dist/assets/hexapodo.bundle.js",
    "site/js/site.js",
    "site/js/session.js"
  ];
  for (const rel of checkFiles) {
    const p = path.join(BASE, rel);
    if (!fs.existsSync(p)) continue;
    const code = fs.readFileSync(p, "utf8");
    assert.ok(!/\beval\s*\(/.test(code), `${rel}: contiene eval()`);
    assert.ok(!/\bnew\s+Function\s*\(/.test(code), `${rel}: contiene new Function()`);
    if (/_0x[0-9a-f]+/i.test(code)) {
      assert.ok(code.includes("SPDX-License-Identifier"), `${rel}: falta banner SPDX`);
    }
  }
});

// 5. Verificar que NO quedaron nombres internos legibles en battery_physics.js si está ofuscado
check("Preservación de API externa y ocultamiento interno (cuando hay _0x)", () => {
  const bp = fs.readFileSync(path.join(BASE, "web/js/battery_physics.js"), "utf8");
  const isObf = /_0x[0-9a-f]+/i.test(bp);
  if (!isObf) {
    console.log("        (nota: artifact sin ofuscar aún; omitido check de ocultamiento)");
    return;
  }
  assert.ok(!bp.includes("Fuente de verdad: Conocimientos_generales"), "No deben sobrevivir comentarios fuente");
});

const failed = results.filter((r) => !r.ok);
if (failed.length) {
  console.error(`\nSMOKE FALLIDO: ${failed.length} de ${results.length}`);
  process.exit(1);
}
console.log(`\nSMOKE OK (${results.length}/${results.length})`);
