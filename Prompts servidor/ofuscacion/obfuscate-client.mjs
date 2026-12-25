// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Ofuscador determinista de cliente para Didaktikos (NO sobrescribe la fuente).
 *
 * Uso:
 *   node obfuscate-client.mjs --src /var/www/simulador --out /var/builds/didaktikos_obf
 *   node obfuscate-client.mjs --src /var/www/simulador --out /var/builds/didaktikos_obf --apply
 *   node obfuscate-client.mjs --src ... --out ... --include-wiki-anims --apply
 *
 * Requisitos (solo cuando se pasa --apply):
 *   npm install --no-save javascript-obfuscator@^4.1.1   (en directorio de build aislado)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import {
  SPDX_BANNER,
  OBFUSCATOR_OPTIONS,
  OBFUSCATE_ALLOWLIST,
  OBFUSCATE_OPTIONAL_WIKI_ANIMS,
  EXCLUDE_FROM_OBFUSCATION
} from "./ofuscacion.config.mjs";

function getArg(name, fallback = null) {
  const idx = process.argv.indexOf(name);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

const SRC = path.resolve(getArg("--src", process.cwd()));
const OUT = getArg("--out") ? path.resolve(getArg("--out")) : null;
const APPLY = process.argv.includes("--apply");
const INCLUDE_WIKI_ANIMS = process.argv.includes("--include-wiki-anims");
const REPORT_PATH = getArg("--report");

const targets = [
  ...OBFUSCATE_ALLOWLIST,
  ...(INCLUDE_WIKI_ANIMS ? OBFUSCATE_OPTIONAL_WIKI_ANIMS : [])
];

// Validar que ningún objetivo esté en la lista de exclusión
for (const rel of targets) {
  for (const ex of EXCLUDE_FROM_OBFUSCATION) {
    if (rel === ex || (ex.endsWith("/") && rel.startsWith(ex))) {
      throw new Error(`Conflicto de configuración: ${rel} está simultáneamente permitido y excluido (${ex})`);
    }
  }
}

function checkNoUnsafeConstructs(code, rel) {
  // Detecta si la ofuscación inyectó eval() o new Function() (violación potencial CSP script-src 'self')
  const unsafeEval = /\beval\s*\(/.test(code);
  const unsafeFn = /\bnew\s+Function\s*\(/.test(code);
  if (unsafeEval || unsafeFn) {
    throw new Error(`CSP WARNING en ${rel}: detectado eval=${unsafeEval} / new Function=${unsafeFn}`);
  }
}

function syntaxCheck(code, rel) {
  new vm.Script(code, { filename: rel });
}

function isInsideSrc(outDir, srcDir) {
  const rel = path.relative(srcDir, outDir);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

async function main() {
  console.log(`Modo: ${APPLY ? "APPLY (escribe en --out)" : "DRY-RUN (solo verifica inventario)"}`);
  console.log(`Origen (--src): ${SRC}`);
  console.log(`Destino (--out): ${OUT || "(no especificado)"}`);
  console.log(`Objetivos configurados: ${targets.length} archivos${INCLUDE_WIKI_ANIMS ? " (incluye 22 animaciones wiki)" : ""}`);

  if (APPLY) {
    if (!OUT) throw new Error("Debes pasar --out <ruta_fuera_de_src> cuando usas --apply");
    if (isInsideSrc(OUT, SRC)) {
      throw new Error(`SEGURIDAD: --out (${OUT}) no puede ser igual ni estar dentro de --src (${SRC}).`);
    }
  }

  const missing = [];
  const existing = [];
  for (const rel of targets) {
    const abs = path.join(SRC, rel);
    if (!fs.existsSync(abs)) missing.push(rel);
    else existing.push(rel);
  }

  console.log(`Presentes: ${existing.length} | Faltantes: ${missing.length}`);
  if (missing.length) {
    console.warn("Advertencia - archivos en lista blanca no encontrados en --src:");
    for (const m of missing) console.warn(`  - ${m}`);
  }

  if (!APPLY) {
    let totalBytes = 0;
    for (const rel of existing) {
      const sz = fs.statSync(path.join(SRC, rel)).size;
      totalBytes += sz;
      console.log(`  [DRY] ${rel.padEnd(58)} ${String(sz).padStart(7)} B`);
    }
    console.log(`\nTotal fuente seleccionable: ${(totalBytes / 1024).toFixed(1)} KB`);
    console.log("Ningún archivo modificado. Ejecuta con --out <dir> --apply tras instalar javascript-obfuscator.");
    return;
  }

  // Carga perezosa para permitir --dry-run sin dependencias instaladas
  const mod = await import("javascript-obfuscator");
  const JavaScriptObfuscator = mod.default || mod;

  const report = [];
  let sumOrig = 0;
  let sumObf = 0;
  let sumGzOrig = 0;
  let sumGzObf = 0;

  for (const rel of existing) {
    const srcPath = path.join(SRC, rel);
    const dstPath = path.join(OUT, rel);
    const raw = fs.readFileSync(srcPath, "utf8");

    // Pre-validación: no empeorar archivos ya con eval/Function si existieran
    const srcHadEval = /\beval\s*\(/.test(raw);
    const srcHadFn = /\bnew\s+Function\s*\(/.test(raw);

    const t0 = Date.now();
    const res = JavaScriptObfuscator.obfuscate(raw, {
      ...OBFUSCATOR_OPTIONS,
      // Prefijo estable por archivo para evitar colisión de globals `_0x...` entre scripts planos
      identifiersPrefix: `dk_${rel.replace(/[^a-zA-Z0-9]/g, "").slice(-6)}_`
    });
    const code = SPDX_BANNER + res.getObfuscatedCode() + "\n";
    const ms = Date.now() - t0;

    // Verificaciones obligatorias antes de escribir
    syntaxCheck(code, rel);
    if (!srcHadEval && !srcHadFn) checkNoUnsafeConstructs(code, rel);
    const hasHex = /_0x[0-9a-f]+/i.test(code);

    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    fs.writeFileSync(dstPath, code, "utf8");

    const bOrig = Buffer.byteLength(raw, "utf8");
    const bObf = Buffer.byteLength(code, "utf8");
    const gzOrig = zlib.gzipSync(raw).length;
    const gzObf = zlib.gzipSync(code).length;

    sumOrig += bOrig;
    sumObf += bObf;
    sumGzOrig += gzOrig;
    sumGzObf += gzObf;

    report.push({ file: rel, origBytes: bOrig, obfBytes: bObf, origGzip: gzOrig, obfGzip: gzObf, ratio: Number((bObf / Math.max(1, bOrig)).toFixed(2)), hasHex, ms });
    console.log(`  OK  ${rel.padEnd(52)} ${(bOrig / 1024).toFixed(1).padStart(6)}K -> ${(bObf / 1024).toFixed(1).padStart(6)}K  (gz ${(gzObf / 1024).toFixed(1).padStart(5)}K)  ${ms}ms`);
  }

  console.log(`\nResumen: ${report.length} archivos | Raw ${(sumOrig / 1024).toFixed(1)}K -> ${(sumObf / 1024).toFixed(1)}K (${(sumObf / Math.max(1, sumOrig)).toFixed(2)}x) | Gzip ${(sumGzOrig / 1024).toFixed(1)}K -> ${(sumGzObf / 1024).toFixed(1)}K (${(sumGzObf / Math.max(1, sumGzOrig)).toFixed(2)}x)`);

  if (REPORT_PATH) {
    fs.mkdirSync(path.dirname(path.resolve(REPORT_PATH)), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), src: SRC, out: OUT, count: report.length, totals: { sumOrig, sumObf, sumGzOrig, sumGzObf }, files: report }, null, 2), "utf8");
    console.log(`Reporte JSON escrito: ${REPORT_PATH}`);
  }
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
