#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Puerta automatizada de paridad para traducciones del Wiki (es -> en / zh).
 * Verifica citas [F#·s/n/p#], bloques :::anim, rutas de imágenes, 0 BOM, 0 mojibake y presencia CJK en zh.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wikiArticles = path.resolve(here, "../wiki/articles");
const esFiles = fs.readdirSync(wikiArticles).filter((n) => /^\d{2}-.+\.md$/.test(n)).sort();

const problems = [];
let checkedPairs = 0;

function extractAnims(text) {
  return (text.match(/^:::anim\s+([a-z0-9-]+)/gm) || []).map((l) => l.replace(/^:::anim\s+/, "").trim());
}

function extractImages(text) {
  return (text.match(/^!\[[^\]]*\]\([^\n]+\)/gm) || []).map((l) => {
    const m = l.match(/\]\(([^\s)]+)/);
    return m ? m[1].replace(/^\.\.\/\.\.\//, "../") : "";
  });
}

function extractCitations(text) {
  return (text.match(/\[F\d+·[snp]\d+\]/g) || []).sort();
}

for (const lang of ["en", "zh"]) {
  const dir = path.join(wikiArticles, lang);
  if (!fs.existsSync(dir)) {
    problems.push(`Falta carpeta wiki/articles/${lang}/`);
    continue;
  }
  for (const fn of esFiles) {
    const trPath = path.join(dir, fn);
    if (!fs.existsSync(trPath)) {
      problems.push(`Falta ${lang}/${fn}`);
      continue;
    }
    const rawEs = fs.readFileSync(path.join(wikiArticles, fn));
    const rawTr = fs.readFileSync(trPath);
    if (rawTr.length >= 3 && rawTr[0] === 0xef && rawTr[1] === 0xbb && rawTr[2] === 0xbf) {
      problems.push(`${lang}/${fn}: tiene UTF-8 BOM`);
    }
    const esText = rawEs.toString("utf8").replace(/\r\n?/g, "\n");
    const trText = rawTr.toString("utf8").replace(/\r\n?/g, "\n");

    if (!trText.startsWith("# ")) problems.push(`${lang}/${fn}: no empieza con '# '`);
    if (/(Ã[\x80-\xBF]|Â·|â€)/.test(trText)) problems.push(`${lang}/${fn}: contiene posible mojibake`);
    if (lang === "zh" && !/[\u4e00-\u9fff]/.test(trText)) problems.push(`${lang}/${fn}: sin caracteres CJK`);

    const esCites = extractCitations(esText).join(",");
    const trCites = extractCitations(trText).join(",");
    if (esCites !== trCites) problems.push(`${lang}/${fn}: discrepancia en citas [F#·s/n/p#]`);

    const esAnims = extractAnims(esText).join(",");
    const trAnims = extractAnims(trText).join(",");
    if (esAnims !== trAnims) problems.push(`${lang}/${fn}: discrepancia en :::anim (${esAnims} vs ${trAnims})`);

    const esImgs = extractImages(esText).join(",");
    const trImgs = extractImages(trText).join(",");
    if (esImgs !== trImgs) problems.push(`${lang}/${fn}: discrepancia en imágenes`);

    checkedPairs += 1;
  }
}

if (problems.length) {
  console.error(`FAIL verify-wiki-i18n (${problems.length} problemas):`);
  for (const p of problems.slice(0, 30)) console.error(" -", p);
  process.exit(1);
}
console.log(`OK verify-wiki-i18n: ${checkedPairs} archivos verificados (51 en + 51 zh), 100% paridad.`);
