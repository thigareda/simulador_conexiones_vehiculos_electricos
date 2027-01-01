// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Sincronizador transaccional y generador SQL para los artículos del Wiki v3.
 * FS-052: el SQL emitido declara SET NAMES utf8mb4 para impedir doble codificación
 * UTF-8→latin1→UTF-8 cuando se importa con el cliente `mariadb`.
 *
 *   node wiki/tools/sync-wiki-db.mjs              # Simulación (no escribe)
 *   node wiki/tools/sync-wiki-db.mjs --emit-sql   # Genera BDD Design/12_migracion_wiki_v3.sql completo
 *   node wiki/tools/sync-wiki-db.mjs --apply      # Sincroniza en MariaDB vía MariaPool (variables DB_*)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MariaPool, escapeValue } from "../../api/lib/mariadb-client.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const simRoot = path.resolve(here, "../..");
const articlesDir = path.resolve(here, "../articles");
const sqlOut = path.resolve(simRoot, "BDD Design/12_migracion_wiki_v3.sql");

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const EMIT_SQL = args.includes("--emit-sql");
const EMIT_I18N_SQL = args.includes("--emit-i18n-sql");
const VERSION_LABEL = "3.3.0";
const I18N_SQL_OUT = path.resolve(simRoot, "BDD Design/17_migracion_wiki_i18n.sql");

const META = {
  f01: { icon: "⚡", titleKey: "land_m01_title", descKey: "land_m01_desc", simId: null, demo: "../hub.html" },
  f02: { icon: "🔌", titleKey: "land_m02_title", descKey: "land_m02_desc", simId: 1, demo: "../web/index.html?view=simulator&module=bevWiring" },
  f03: { icon: "🚗", titleKey: "land_m03_title", descKey: "land_m03_desc", simId: 8, demo: "../web/index.html?view=eprix" },
  f04: { icon: "🧩", titleKey: "land_m04_title", descKey: "land_m04_desc", simId: 2, demo: "../web/index.html?view=simulator&module=bevPrinciples" },
  f05: { icon: "🔋", titleKey: "land_m05_title", descKey: "land_m05_desc", simId: 6, demo: "../web/index.html?view=batteryLab" },
  f06: { icon: "🧠", titleKey: "land_m06_title", descKey: "land_m06_desc", simId: 6, demo: "../web/index.html?view=batteryLab" },
  f07: { icon: "⚠️", titleKey: "land_m07_title", descKey: "land_m07_desc", simId: 1, demo: "../web/index.html?view=simulator&module=bevWiring" },
  f08: { icon: "⚖️", titleKey: "land_m08_title", descKey: "land_m08_desc", simId: 6, demo: "../web/index.html?view=batteryLab" },
  f09: { icon: "🛺", titleKey: "land_m09_title", descKey: "land_m09_desc", simId: 7, demo: "../web/index.html?view=autonomy" },
  f10: { icon: "🏛️", titleKey: "land_m10_title", descKey: "land_m10_desc", simId: 8, demo: "../web/index.html?view=eprix" },
  f11: { icon: "🔤", titleKey: "wiki_a11_title", descKey: "wiki_a11_desc", simId: null, demo: null },
  f12: { icon: "📊", titleKey: "wiki_a12_title", descKey: "wiki_a12_desc", simId: null, demo: null },
  f13: { icon: "❄️", titleKey: "land_m13_title", descKey: "land_m13_desc", simId: 6, demo: "../web/index.html?view=batteryLab" },
  f14: { icon: "🎛️", titleKey: "land_m14_title", descKey: "land_m14_desc", simId: 7, demo: "../web/index.html?view=autonomy" },
  f15: { icon: "🛡️", titleKey: "land_m15_title", descKey: "land_m15_desc", simId: 1, demo: "../web/index.html?view=simulator&module=bevWiring" },
  f16: { icon: "🔌", titleKey: "land_m16_title", descKey: "land_m16_desc", simId: 6, demo: "../web/index.html?view=batteryLab" },
  f17: { icon: "⚙️", titleKey: "land_m17_title", descKey: "land_m17_desc", simId: 2, demo: "../web/index.html?view=simulator&module=bevPrinciples" },
  f18: { icon: "📡", titleKey: "land_m18_title", descKey: "land_m18_desc", simId: null, demo: "../SimuCANBus/dist/index.html" },
  f19: { icon: "🧲", titleKey: "land_m19_title", descKey: "land_m19_desc", simId: 2, demo: "../web/index.html?view=simulator&module=bevPrinciples" },
  f20: { icon: "🔩", titleKey: "land_m20_title", descKey: "land_m20_desc", simId: 8, demo: "../web/index.html?view=eprix" },
  f21: { icon: "🧰", titleKey: "land_m21_title", descKey: "land_m21_desc", simId: 1, demo: "../web/index.html?view=simulator&module=bevWiring" },
  f22: { icon: "🌡️", titleKey: "land_m22_title", descKey: "land_m22_desc", simId: 7, demo: "../web/index.html?view=autonomy" },
  f23: { icon: "🩺", titleKey: "land_m23_title", descKey: "land_m23_desc", simId: null, demo: "../escaner/dist/index.html" },
  f24: { icon: "🔀", titleKey: "land_m24_title", descKey: "land_m24_desc", simId: 5, demo: "../web/index.html?view=simulator&module=hybridCombined" },
  f25: { icon: "🛞", titleKey: "land_m25_title", descKey: "land_m25_desc", simId: 8, demo: "../web/index.html?view=eprix" },
  f26: { icon: "🏭", titleKey: "land_m26_title", descKey: "land_m26_desc", simId: null, demo: "../hub.html" },
  f27: { icon: "🚀", titleKey: "land_m27_title", descKey: "land_m27_desc", simId: null, demo: "../hub.html" },
  f28: { icon: "🧪", titleKey: "land_m28_title", descKey: "land_m28_desc", simId: 6, demo: "../web/index.html?view=batteryLab" },
  f29: { icon: "🗺️", titleKey: "land_m29_title", descKey: "land_m29_desc", simId: null, demo: null },
  f30: { icon: "🦿", titleKey: "rob_m01_title", descKey: "rob_m01_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f31: { icon: "🦿", titleKey: "rob_m02_title", descKey: "rob_m02_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f32: { icon: "🦿", titleKey: "rob_m03_title", descKey: "rob_m03_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f33: { icon: "🦿", titleKey: "rob_m04_title", descKey: "rob_m04_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f34: { icon: "🦿", titleKey: "rob_m05_title", descKey: "rob_m05_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f35: { icon: "🦿", titleKey: "rob_m06_title", descKey: "rob_m06_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f36: { icon: "🦿", titleKey: "rob_m07_title", descKey: "rob_m07_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f37: { icon: "🦿", titleKey: "rob_m08_title", descKey: "rob_m08_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f38: { icon: "🦿", titleKey: "rob_m09_title", descKey: "rob_m09_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f39: { icon: "🦿", titleKey: "rob_m10_title", descKey: "rob_m10_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f40: { icon: "🦿", titleKey: "rob_m11_title", descKey: "rob_m11_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f41: { icon: "🦿", titleKey: "rob_m12_title", descKey: "rob_m12_desc", simId: null, demo: "../hexapodo/dist/index.html" },
  f42: { icon: "📡", titleKey: "iot_m01_title", descKey: "iot_m01_desc", simId: null, demo: "../IoT/lab.html" },
  f43: { icon: "🧠", titleKey: "iot_m02_title", descKey: "iot_m02_desc", simId: null, demo: "../IoT/lab.html" },
  f44: { icon: "🔗", titleKey: "iot_m03_title", descKey: "iot_m03_desc", simId: null, demo: "../IoT/lab.html" },
  f45: { icon: "📊", titleKey: "iot_m04_title", descKey: "iot_m04_desc", simId: null, demo: "../IoT/lab.html" },
  f46: { icon: "🌱", titleKey: "iot_m05_title", descKey: "iot_m05_desc", simId: null, demo: "../IoT/lab.html" },
  f47: { icon: "⌚", titleKey: "iot_m06_title", descKey: "iot_m06_desc", simId: null, demo: "../IoT/lab.html" },
  f48: { icon: "🏭", titleKey: "iot_m07_title", descKey: "iot_m07_desc", simId: null, demo: "../IoT/lab.html" },
  f49: { icon: "🏠", titleKey: "iot_m08_title", descKey: "iot_m08_desc", simId: null, demo: "../IoT/lab.html" },
  f50: { icon: "🔒", titleKey: "iot_m09_title", descKey: "iot_m09_desc", simId: null, demo: "../IoT/lab.html" },
  f51: { icon: "🚀", titleKey: "iot_m10_title", descKey: "iot_m10_desc", simId: null, demo: "../IoT/lab.html" }
};

const files = fs.readdirSync(articlesDir).filter((n) => /^\d{2}-.+\.md$/.test(n)).sort();
const items = files.map((fn) => {
  const num = fn.slice(0, 2);
  const code = "f" + num;
  const slug = fn.replace(/\.md$/, "");
  const body = fs.readFileSync(path.join(articlesDir, fn), "utf8").replace(/\r\n?/g, "\n").trim() + "\n";
  const h1Match = body.match(/^#\s+(.+)$/m);
  const title = (h1Match ? h1Match[1].trim() : slug).slice(0, 200);
  const sumMatch = body.match(/^>\s*\*\*Resumen didáctico\.\*\*\s*(.+)$/m);
  const summary = (sumMatch ? sumMatch[1].trim() : title).slice(0, 500);
  const citations = Array.from(new Set(body.match(/\[F\d+·[snp]\d+\]/g) || []));
  const meta = META[code];
  if (!meta) throw new Error(`Falta META para ${code}`);
  return { code, num, slug, body, title, summary, citations, ...meta };
});

console.log(`Modo: ${APPLY ? "APPLY (MariaDB)" : EMIT_SQL ? "EMIT-SQL" : "DRY-RUN"} | Artículos: ${items.length} | Versión: ${VERSION_LABEL}`);
for (const it of items) {
  const anims = (it.body.match(/^:::anim\s+[a-z0-9-]+/gm) || []).length;
  const imgs = (it.body.match(/^!\[[^\]]*\]\([^)]+\)/gm) || []).length;
  console.log(`  ${it.code}  ${it.slug.padEnd(42)}  ${String(it.citations.length).padStart(2)} citas  ${imgs} img  ${anims} anim`);
}

if (EMIT_SQL) {
  const totalAnims = items.reduce((n, it) => n + (it.body.match(/^:::anim\s+[a-z0-9-]+/gm) || []).length, 0);
  const lines = [
    "-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0",
    `-- Migración aditiva e idempotente Wiki v3 (${VERSION_LABEL}): ${items.length} artículos, imágenes curadas y ${totalAnims} animaciones.`,
    "-- Generado automáticamente por: node wiki/tools/sync-wiki-db.mjs --emit-sql",
    "-- No destructiva: preserva f01..f12, historial de wiki_article_versions y sin credenciales.",
    "-- Importar SIEMPRE con: mariadb --default-character-set=utf8mb4 (FS-052).",
    "",
    "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;",
    "SET CHARACTER SET utf8mb4;",
    "",
    "START TRANSACTION;",
    ""
  ];
  for (const it of items) {
    lines.push(
      `INSERT INTO wiki_articles (article_code, article_number, slug, icon_emoji, title_i18n_key, desc_i18n_key, related_simulator_id, demo_route_url, is_public)`,
      `VALUES (${escapeValue(it.code)}, ${escapeValue(it.num)}, ${escapeValue(it.slug)}, ${escapeValue(it.icon)}, ${escapeValue(it.titleKey)}, ${escapeValue(it.descKey)}, ${escapeValue(it.simId)}, ${escapeValue(it.demo)}, 1)`,
      `ON DUPLICATE KEY UPDATE slug = VALUES(slug), icon_emoji = VALUES(icon_emoji), title_i18n_key = VALUES(title_i18n_key), desc_i18n_key = VALUES(desc_i18n_key), demo_route_url = VALUES(demo_route_url), is_public = 1;`,
      ""
    );
    lines.push(
      `INSERT INTO wiki_article_versions (wiki_article_id, version_label, editorial_status, lang_code, title, didactic_summary, markdown_body, citations_json, predominant_confidence, author_user_id, reviewer_user_id, changelog_note, published_at)`,
      `SELECT wa.id, ${escapeValue(VERSION_LABEL)}, 'published', 'es', ${escapeValue(it.title)}, ${escapeValue(it.summary)}, ${escapeValue(it.body)}, ${escapeValue(JSON.stringify(it.citations))}, 'A', 1, 1, 'Actualización Wiki v3 con imágenes curadas y animaciones didácticas', UTC_TIMESTAMP(3)`,
      `FROM wiki_articles wa WHERE wa.article_code = ${escapeValue(it.code)}`,
      `ON DUPLICATE KEY UPDATE title = VALUES(title), didactic_summary = VALUES(didactic_summary), markdown_body = VALUES(markdown_body), citations_json = VALUES(citations_json), editorial_status = 'published', published_at = UTC_TIMESTAMP(3);`,
      ""
    );
    lines.push(
      `UPDATE wiki_articles wa`,
      `JOIN wiki_article_versions wav ON wav.wiki_article_id = wa.id AND wav.lang_code = 'es' AND wav.version_label = ${escapeValue(VERSION_LABEL)}`,
      `SET wa.published_version_id = wav.id`,
      `WHERE wa.article_code = ${escapeValue(it.code)};`,
      ""
    );
  }
  lines.push("COMMIT;", "");
  fs.writeFileSync(sqlOut, lines.join("\n"), "utf8");
  console.log(`\nSQL escrito en: ${sqlOut} (${Math.round(fs.statSync(sqlOut).size / 1024)} KB)`);
}

if (APPLY) {
  const pool = new MariaPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || "simulador",
    user: process.env.DB_ADMIN_USER || process.env.DB_USER,
    password: process.env.DB_ADMIN_PASSWORD || process.env.DB_PASSWORD,
    poolMax: 2
  });
  await pool.withTransaction(async (tx) => {
    await tx.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    for (const it of items) {
      await tx.query(
        `INSERT INTO wiki_articles (article_code, article_number, slug, icon_emoji, title_i18n_key, desc_i18n_key, related_simulator_id, demo_route_url, is_public)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE slug = VALUES(slug), icon_emoji = VALUES(icon_emoji), title_i18n_key = VALUES(title_i18n_key), desc_i18n_key = VALUES(desc_i18n_key), demo_route_url = VALUES(demo_route_url), is_public = 1`,
        [it.code, it.num, it.slug, it.icon, it.titleKey, it.descKey, it.simId, it.demo]
      );
      const art = await tx.queryOne("SELECT id FROM wiki_articles WHERE article_code = ?", [it.code]);
      await tx.query(
        `INSERT INTO wiki_article_versions (wiki_article_id, version_label, editorial_status, lang_code, title, didactic_summary, markdown_body, citations_json, predominant_confidence, author_user_id, reviewer_user_id, changelog_note, published_at)
         VALUES (?, ?, 'published', 'es', ?, ?, ?, ?, 'A', 1, 1, 'Actualización Wiki v3 con imágenes curadas y animaciones didácticas', UTC_TIMESTAMP(3))
         ON DUPLICATE KEY UPDATE title = VALUES(title), didactic_summary = VALUES(didactic_summary), markdown_body = VALUES(markdown_body), citations_json = VALUES(citations_json), editorial_status = 'published', published_at = UTC_TIMESTAMP(3)`,
        [art.id, VERSION_LABEL, it.title, it.summary, it.body, JSON.stringify(it.citations)]
      );
      const ver = await tx.queryOne(
        "SELECT id FROM wiki_article_versions WHERE wiki_article_id = ? AND lang_code = 'es' AND version_label = ?",
        [art.id, VERSION_LABEL]
      );
      await tx.query("UPDATE wiki_articles SET published_version_id = ? WHERE id = ?", [ver.id, art.id]);
    }
  });
  await pool.close?.();
  console.log(`\nMariaDB sincronizada: ${items.length} artículos publicados en versión ${VERSION_LABEL}.`);
}

if (EMIT_I18N_SQL) {
  const i18nLines = [
    "-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0",
    "-- Migración aditiva e idempotente Wiki i18n (en / zh) para los 51 artículos.",
    "-- Importar SIEMPRE con: mariadb --default-character-set=utf8mb4 (FS-052).",
    "",
    "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;",
    "SET CHARACTER SET utf8mb4;",
    "",
    "START TRANSACTION;",
    ""
  ];
  let i18nCount = 0;
  for (const lang of ["en", "zh"]) {
    const langDir = path.join(articlesDir, lang);
    if (!fs.existsSync(langDir)) continue;
    const langFiles = fs.readdirSync(langDir).filter((n) => /^\d{2}-.+\.md$/.test(n)).sort();
    for (const fn of langFiles) {
      const code = "f" + fn.slice(0, 2);
      const body = fs.readFileSync(path.join(langDir, fn), "utf8")
        .replace(/\r\n?/g, "\n")
        .replace(/\(\.\.\/\.\.\/site\/media\/wiki\//g, "(../site/media/wiki/")
        .trim() + "\n";
      const h1 = body.match(/^#\s+(.+)$/m);
      const title = (h1 ? h1[1].trim() : code).slice(0, 200);
      const sumM = body.match(/^>\s*\*\*[^*]+\*\*\s*(.+)$/m);
      const summary = (sumM ? sumM[1].trim() : title).slice(0, 500);
      const citations = Array.from(new Set(body.match(/\[F\d+·[snp]\d+\]/g) || []));
      i18nLines.push(
        `INSERT INTO wiki_article_versions (wiki_article_id, version_label, editorial_status, lang_code, title, didactic_summary, markdown_body, citations_json, predominant_confidence, author_user_id, reviewer_user_id, changelog_note, published_at)`,
        `SELECT wa.id, ${escapeValue(VERSION_LABEL)}, 'published', ${escapeValue(lang)}, ${escapeValue(title)}, ${escapeValue(summary)}, ${escapeValue(body)}, ${escapeValue(JSON.stringify(citations))}, 'A', 1, 1, 'Traducción oficial Wiki v3.5.0', UTC_TIMESTAMP(3)`,
        `FROM wiki_articles wa WHERE wa.article_code = ${escapeValue(code)}`,
        `ON DUPLICATE KEY UPDATE title = VALUES(title), didactic_summary = VALUES(didactic_summary), markdown_body = VALUES(markdown_body), citations_json = VALUES(citations_json), editorial_status = 'published', published_at = UTC_TIMESTAMP(3);`,
        ""
      );
      i18nCount += 1;
    }
  }
  i18nLines.push("COMMIT;", "");
  fs.writeFileSync(I18N_SQL_OUT, i18nLines.join("\n"), "utf8");
  console.log(`\nSQL i18n escrito en: ${I18N_SQL_OUT} (${i18nCount} versiones en/zh)`);
}
