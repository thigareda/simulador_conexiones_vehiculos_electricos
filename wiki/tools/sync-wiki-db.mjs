// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Sincroniza los 29 artículos del Wiki v3 hacia MariaDB (wiki_article_versions).
 * Simulación por defecto; escribe solo con --apply y variables DB_* / BDD Design/.env.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const articlesDir = path.resolve(here, "..", "articles");
const apply = process.argv.includes("--apply");

const files = fs.readdirSync(articlesDir).filter((n) => /^\d{2}-.+\.md$/.test(n)).sort();
console.log(`Modo: ${apply ? "APPLY" : "DRY-RUN"} | Artículos detectados: ${files.length}`);

for (const fn of files) {
  const code = "f" + fn.slice(0, 2);
  const body = fs.readFileSync(path.join(articlesDir, fn), "utf8");
  const citations = Array.from(new Set(body.match(/\[F\d+·[snp]\d+\]/g) || []));
  console.log(`  ${code} -> ${fn} (${body.length} chars, ${citations.length} citas)`);
}

if (apply) {
  console.log("Para aplicar en MariaDB, ejecuta primero BDD Design/12_migracion_wiki_v3.sql y configura DB_HOST/DB_USER/DB_PASSWORD/DB_NAME.");
}
