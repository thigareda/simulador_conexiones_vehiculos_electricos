/**
 * Auditoría de citas del wiki contra las fuentes del seminario.
 *
 *   node Simulador/tools/audit-citations.mjs
 *
 * Comprueba que cada referencia [F#·s##] / [F#·n##] / [F#·p##] usada en
 * wiki/articles/*.md exista literalmente en el conocimiento acumulado o en el
 * corpus normalizado. Las referencias con «#» son ejemplos de formato y se
 * ignoran.
 *
 * Si las fuentes no están disponibles (por ejemplo, al distribuir solo
 * Simulador/), el script lo informa y termina con código 0.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const project = path.resolve(root, "..");

const SOURCES = [
  path.join(project, "Conocimiento acumulado", "Conocimiento_acumulado.md"),
  path.join(project, "Analisis_NEV", "_trabajo", "corpus_NEV.md")
];

const available = SOURCES.filter((file) => fs.existsSync(file));
if (available.length !== SOURCES.length) {
  console.log("Fuentes no disponibles junto a Simulador/; auditoría omitida.");
  console.log("Ejecútala en la carpeta del proyecto completa.");
  process.exit(0);
}

const referenceText = available.map((file) => fs.readFileSync(file, "utf8")).join("\n");
const known = new Set(referenceText.match(/\[F\d+·[snp]\d+\]/g) || []);

const articlesDir = path.join(root, "wiki", "articles");
const files = fs.readdirSync(articlesDir).filter((name) => name.endsWith(".md")).sort();

let total = 0;
const unknown = [];

for (const file of files) {
  const text = fs.readFileSync(path.join(articlesDir, file), "utf8");
  for (const citation of text.match(/\[F[^\]]+\]/g) || []) {
    total++;
    if (citation.includes("#")) continue; // ejemplo de formato
    if (!known.has(citation)) unknown.push({ file, citation });
  }
}

console.log(`Referencias en el wiki: ${total}`);
console.log(`Referencias distintas en las fuentes: ${known.size}`);

if (unknown.length) {
  console.error(`\n${unknown.length} cita(s) sin respaldo en las fuentes:`);
  for (const item of unknown) console.error(`  ✗ ${item.file}: ${item.citation}`);
  process.exit(1);
}

console.log("\nTodas las citas del wiki existen en las fuentes. Auditoría superada.");
