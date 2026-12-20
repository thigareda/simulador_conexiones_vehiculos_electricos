/**
 * Empaqueta los artículos Markdown en wiki-data.js (payload offline).
 *
 * Uso:
 *   node Simulador/wiki/tools/build-wiki-data.mjs
 *
 * Sigue el patrón de web/js/notes_data.js: el corpus viaja como cadenas JS
 * para que el wiki funcione por file:// sin fetch ni CORS.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wikiDir = path.resolve(here, "..");
const articlesDir = path.join(wikiDir, "articles");
const outFile = path.join(wikiDir, "wiki-data.js");

const EXPECTED_IDS = Array.from({ length: 29 }, (_, idx) => "f" + String(idx + 1).padStart(2, "0"));

const files = fs
  .readdirSync(articlesDir)
  .filter((name) => /^\d{2}-.+\.md$/.test(name))
  .sort();

const payload = {};
const stats = [];

for (const name of files) {
  const id = "f" + name.slice(0, 2);
  const text = fs.readFileSync(path.join(articlesDir, name), "utf8").replace(/\r\n?/g, "\n").trim();
  if (!text.startsWith("# ")) {
    throw new Error(`${name}: debe empezar con un encabezado H1`);
  }
  payload[id] = text + "\n";
  const citations = (text.match(/\[F\d+·[snp]\d+\]/g) || []).length;
  const images = (text.match(/^!\[[^\]]*\]\([^)]+\)/gm) || []).length;
  const anims = (text.match(/^:::anim\s+[a-z0-9-]+/gm) || []).length;
  const words = text.split(/\s+/).filter(Boolean).length;
  stats.push({ id, name, citations, images, anims, words });
}

const missing = EXPECTED_IDS.filter((id) => !payload[id]);
const extra = Object.keys(payload).filter((id) => !EXPECTED_IDS.includes(id));
if (missing.length) throw new Error(`Faltan artículos: ${missing.join(", ")}`);
if (extra.length) throw new Error(`Artículos inesperados: ${extra.join(", ")}`);

const header = `/**
 * Wiki de Electromovilidad · payload offline generado
 * ---------------------------------------------------------------------------
 * NO EDITAR A MANO. Fuente: wiki/articles/*.md
 * Regenerar con: node wiki/tools/build-wiki-data.mjs
 *
 * Cada entrada es Markdown canónico en español; las cifras llevan su cita
 * [F#·s##] / [F#·n##] / [F#·p##] verificable contra el corpus del seminario.
 * Contenido publicado: ${stats.length} artículos.
 */
`;

const body = "window.WIKI_ARTICLES = {\n" +
  EXPECTED_IDS.map((id) => `  ${id}: ${JSON.stringify(payload[id])}`).join(",\n") +
  "\n};\n";

fs.writeFileSync(outFile, header + body, "utf8");

const totalCitations = stats.reduce((sum, item) => sum + item.citations, 0);
const totalImages = stats.reduce((sum, item) => sum + item.images, 0);
const totalAnims = stats.reduce((sum, item) => sum + item.anims, 0);
const totalWords = stats.reduce((sum, item) => sum + item.words, 0);
for (const item of stats) {
  console.log(`${item.id}  ${String(item.words).padStart(5)} pal  ${String(item.citations).padStart(3)} citas  ${String(item.images).padStart(2)} img  ${String(item.anims).padStart(2)} anim  ${item.name}`);
}
console.log(`\nTotal: ${stats.length} artículos · ${totalWords} palabras · ${totalCitations} citas · ${totalImages} imágenes · ${totalAnims} animaciones`);
console.log(`Escrito: ${outFile} (${Math.round(fs.statSync(outFile).size / 1024)} KB)`);
