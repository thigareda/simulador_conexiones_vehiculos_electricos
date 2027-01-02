#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Puerta de cobertura de la ofuscación de cliente de Didaktikos.
 *
 * Uso:
 *   node SKILL/ddktks-ofuscate/scripts/cobertura.mjs --src Simulador
 *   node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src .
 *
 * Recorre SOLO los JS de cliente de web/, site/, eval/, profesor/, wiki/,
 * SimuCanConnect/, SimuCANBus/, escaner/ y hexapodo/, y los clasifica contra
 * `tools/ofuscacion/ofuscacion.config.mjs`. Devuelve exit 1 si algún JS de
 * cliente queda SIN COBERTURA (no está en la lista blanca, en las exclusiones
 * ni en una fuente de build Vite/bundle).
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

function getArg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const SRC = path.resolve(getArg("--src", "."));
const cfgPath = path.join(SRC, "tools", "ofuscacion", "ofuscacion.config.mjs");
if (!fs.existsSync(cfgPath)) {
  console.error(`ERROR: no existe ${cfgPath}. Pasa --src <ruta a Simulador>.`);
  process.exit(2);
}

const cfg = await import(pathToFileURL(cfgPath).href);
const allow = new Set(cfg.OBFUSCATE_ALLOWLIST);
const optional = new Set(cfg.OBFUSCATE_OPTIONAL_WIKI_ANIMS);
const exclusions = cfg.EXCLUDE_FROM_OBFUSCATION;

const CLIENT_ROOTS = ["web", "site", "eval", "profesor", "wiki", "SimuCANConnect", "SimuCANBus", "escaner", "hexapodo", "IoT"];
const SKIP_DIRS = new Set(["node_modules", ".git", "_backup_pre_v3"]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith(".js")) out.push(full);
  }
  return out;
}

function excluded(rel) {
  return exclusions.some((x) => rel === x || (x.endsWith("/") && rel.startsWith(x)));
}

function classify(rel) {
  if (allow.has(rel)) return "ALLOWLIST";
  if (optional.has(rel)) return "OPCIONAL";
  if (excluded(rel)) return "EXCLUIDO";
  if (/(^|\/)[^/]+\.config\.[cm]?js$/.test(rel) || /\.test\.[cm]?js$/.test(rel)) return "BUILD-TOOL";
  if (rel.startsWith("SimuCANBus/src/") || rel.startsWith("escaner/src/")) return "BUILD-VITE";
  if (rel.startsWith("SimuCANBus/") || rel.startsWith("escaner/")) return "BUILD-TOOL";
  if (rel.startsWith("web/eprix/")) return "BUILD-BUNDLE";
  if (rel.startsWith("hexapodo/")) return "BUILD-BUNDLE";
  return "SIN COBERTURA";
}

const files = [];
for (const root of CLIENT_ROOTS) {
  const dir = path.join(SRC, root);
  if (fs.existsSync(dir)) walk(dir, files);
}

const counts = {};
const uncovered = [];
for (const abs of files) {
  const rel = path.relative(SRC, abs).split(path.sep).join("/");
  const c = classify(rel);
  counts[c] = (counts[c] || 0) + 1;
  if (c === "SIN COBERTURA") uncovered.push(rel);
}

console.log(`Origen: ${SRC}`);
console.log(`JS de cliente: ${files.length}`);
for (const k of ["ALLOWLIST", "OPCIONAL", "EXCLUIDO", "BUILD-VITE", "BUILD-BUNDLE", "BUILD-TOOL", "SIN COBERTURA"]) {
  if (counts[k]) console.log(`  ${k.padEnd(13)} ${counts[k]}`);
}
if (counts.OPCIONAL) console.log("  (OPCIONAL se publica solo con --include-wiki-anims)");
if (uncovered.length) {
  console.error("\nSIN COBERTURA (registra en ofuscacion.config.mjs o justifica la exclusión):");
  for (const u of uncovered) console.error(`  - ${u}`);
  console.error("\nRESULTADO: FALLA");
  process.exit(1);
}
console.log("\nRESULTADO: 0 SIN COBERTURA");
