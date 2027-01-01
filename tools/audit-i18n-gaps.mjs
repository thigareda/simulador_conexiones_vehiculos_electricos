#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Puerta automatizada de paridad i18n (es/en/zh) y detección de inline style= en JS.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const problems = [];

function checkLangPack(relPath, globalAccessor) {
  const code = fs.readFileSync(path.join(root, relPath), "utf8");
  const registered = { es: {}, en: {}, zh: {} };
  const sandbox = {
    window: {
      I18N: {
        register(pack) {
          for (const l of ["es", "en", "zh"]) {
            if (pack && pack[l]) Object.assign(registered[l], pack[l]);
          }
        },
      },
    },
    localStorage: { getItem: () => "es", setItem() {} },
    document: { documentElement: { lang: "es" }, addEventListener() {} },
  };
  sandbox.global = sandbox;
  vm.runInNewContext(code, sandbox);
  const pack = globalAccessor ? globalAccessor(sandbox) : registered;
  const esKeys = Object.keys(pack.es || {});
  for (const lang of ["en", "zh"]) {
    const keys = new Set(Object.keys(pack[lang] || {}));
    for (const k of esKeys) {
      if (!keys.has(k)) problems.push(`${relPath}: falta clave '${k}' en '${lang}'`);
    }
  }
  console.log(`OK ${relPath}: es=${esKeys.length}, en=${Object.keys(pack.en || {}).length}, zh=${Object.keys(pack.zh || {}).length}`);
}

checkLangPack("site/js/site-i18n.js");
checkLangPack("site/js/tour-i18n.js", (s) => s.window.DidakTourI18N);

// Verificar cero style="..." inline en profesor/profesor.js y nuevos JS v3.5
for (const jsRel of [
  "profesor/profesor.js",
  "site/js/feedback-widget.js",
  "site/js/feedback-panel.js",
  "site/js/visitas.js",
]) {
  const text = fs.readFileSync(path.join(root, jsRel), "utf8");
  if (/\sstyle\s*=\s*["']/.test(text)) {
    problems.push(`${jsRel}: contiene atributo style= inline (riesgo CSP)`);
  }
}

// Verificar que el contador de landing SOLO exista en index.html
const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
for (const f of htmlFiles) {
  if (f === "index.html") continue;
  const html = fs.readFileSync(path.join(root, f), "utf8");
  if (html.includes("ddk_landing_stats")) {
    problems.push(`${f}: contiene ddk_landing_stats fuera de index.html`);
  }
}

if (problems.length) {
  console.error("BRECHAS I18N/CSP DETECTADAS:");
  for (const p of problems) console.error(" -", p);
  process.exit(1);
}
console.log("OK audit-i18n-gaps: 0 brechas críticas.");
