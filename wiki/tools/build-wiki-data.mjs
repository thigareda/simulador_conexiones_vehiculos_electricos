// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Empaqueta los artículos Markdown en payloads offline por idioma:
 *   - es -> wiki/wiki-data.js    (window.WIKI_ARTICLES)
 *   - en -> wiki/wiki-data-en.js (window.WIKI_ARTICLES_EN)
 *   - zh -> wiki/wiki-data-zh.js (window.WIKI_ARTICLES_ZH)
 *
 * Uso:
 *   node wiki/tools/build-wiki-data.mjs              # es (default)
 *   node wiki/tools/build-wiki-data.mjs --lang en
 *   node wiki/tools/build-wiki-data.mjs --lang zh
 *   node wiki/tools/build-wiki-data.mjs --lang all
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wikiDir = path.resolve(here, "..");
const EXPECTED_IDS = Array.from({ length: 51 }, (_, idx) => "f" + String(idx + 1).padStart(2, "0"));

const langArgIdx = process.argv.indexOf("--lang");
const rawLang = langArgIdx >= 0 ? String(process.argv[langArgIdx + 1] || "es").toLowerCase() : "es";
const TARGET_LANGS = rawLang === "all" ? ["es", "en", "zh"] : ([rawLang].filter((l) => ["es", "en", "zh"].includes(l)));
if (!TARGET_LANGS.length) {
  throw new Error(`Idioma no soportado: ${rawLang}. Usa es, en, zh o all.`);
}

function buildLang(lang) {
  const srcDir = lang === "es" ? path.join(wikiDir, "articles") : path.join(wikiDir, "articles", lang);
  if (!fs.existsSync(srcDir)) {
    console.log(`[skip] No existe directorio para '${lang}': ${srcDir}`);
    return;
  }
  const files = fs.readdirSync(srcDir).filter((name) => /^\d{2}-.+\.md$/.test(name)).sort();
  if (!files.length) {
    console.log(`[skip] Sin artículos en '${lang}': ${srcDir}`);
    return;
  }

  const payload = {};
  const stats = [];

  for (const name of files) {
    const id = "f" + name.slice(0, 2);
    let text = fs.readFileSync(path.join(srcDir, name), "utf8").replace(/\r\n?/g, "\n").trim();
    if (!text.startsWith("# ")) {
      throw new Error(`${lang}/${name}: debe empezar con un encabezado H1`);
    }
    if (lang !== "es") {
      // Normalizar rutas ../../site/media/wiki/... -> ../site/media/wiki/... para wiki/index.html
      text = text.replace(/\(\.\.\/\.\.\/site\/media\/wiki\//g, "(../site/media/wiki/");
    }
    payload[id] = text + "\n";
    const citations = (text.match(/\[F\d+·[snp]\d+\]/g) || []).length;
    const images = (text.match(/^!\[[^\]]*\]\([^)]+\)/gm) || []).length;
    const anims = (text.match(/^:::anim\s+[a-z0-9-]+/gm) || []).length;
    const words = text.split(/\s+/).filter(Boolean).length;
    stats.push({ id, name, citations, images, anims, words });
  }

  if (lang === "es") {
    const missing = EXPECTED_IDS.filter((id) => !payload[id]);
    if (missing.length) throw new Error(`Faltan artículos en 'es': ${missing.join(", ")}`);
  }

  const outFile = lang === "es"
    ? path.join(wikiDir, "wiki-data.js")
    : path.join(wikiDir, `wiki-data-${lang}.js`);
  const globalName = lang === "es"
    ? "WIKI_ARTICLES"
    : `WIKI_ARTICLES_${lang.toUpperCase()}`;

  const keys = Object.keys(payload).sort();
  const header = `/**
 * Wiki Didaktikos · payload offline (${lang})
 * NO EDITAR A MANO. Regenerar con: node wiki/tools/build-wiki-data.mjs --lang ${lang}
 * Contenido publicado: ${stats.length} artículos.
 */
`;
  const body = `window.${globalName} = {\n` +
    keys.map((id) => `  ${id}: ${JSON.stringify(payload[id])}`).join(",\n") +
    "\n};\n";

  fs.writeFileSync(outFile, header + body, "utf8");
  const totalCitations = stats.reduce((s, x) => s + x.citations, 0);
  const totalImages = stats.reduce((s, x) => s + x.images, 0);
  const totalAnims = stats.reduce((s, x) => s + x.anims, 0);
  console.log(`[${lang}] ${stats.length} artículos · ${totalCitations} citas · ${totalImages} img · ${totalAnims} anim -> ${path.basename(outFile)} (${Math.round(fs.statSync(outFile).size / 1024)} KB)`);
}

for (const lang of TARGET_LANGS) buildLang(lang);
