// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Carga las cinco formas del piloto en la base · simulación por defecto.
 *
 *   node tools/import-piloto-formas.mjs                  # SIMULACIÓN
 *   node tools/import-piloto-formas.mjs --apply          # inserta en transacción
 *   node tools/import-piloto-formas.mjs --apply --replace # borra las formas y recarga
 *
 * Requisitos:
 *   · BD migrada con `BDD Design/09_piloto_psicometrico.sql`.
 *   · Variables DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD (o DB_ADMIN_*).
 *   · El banco v2 cargado en `eval_questions` (bank_version '2.0').
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MariaPool } from "../api/lib/mariadb-client.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
// En el servidor el repo es `Simulador/` y `_work/` no se despliega: la fuente canónica es
// `Conocimiento acumulado/piloto/formas.json`. En desarrollo se conserva el respaldo de `_work/`.
const CANDIDATOS = [
  path.resolve(here, "../Conocimiento acumulado/piloto/formas.json"),
  path.resolve(here, "../../_work/piloto/formas.json"),
];
const FORMAS = CANDIDATOS.find((p) => fs.existsSync(p));
if (!FORMAS) {
  console.error("ERROR: no se encuentra formas.json en:\n  " + CANDIDATOS.join("\n  "));
  process.exit(1);
}
const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const REPLACE = args.includes("--replace");

const config = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "simulador",
  user: process.env.DB_ADMIN_USER || process.env.DB_USER,
  password: process.env.DB_ADMIN_PASSWORD || process.env.DB_PASSWORD,
  poolMax: 2,
};

const formas = JSON.parse(fs.readFileSync(FORMAS, "utf8"));
const porForma = new Map();
for (const a of formas.asignacion) {
  if (!porForma.has(a.forma)) porForma.set(a.forma, []);
  porForma.get(a.forma).push(a);
}
for (const lista of porForma.values()) lista.sort((x, y) => x.posicion - y.posicion);

async function main() {
  console.log(`formas: ${porForma.size} · reactivos asignados: ${formas.asignacion.length} · anclas: ${formas.anclas.length}`);
  for (const [f, lista] of porForma) {
    console.log(`  ${f}: ${lista.length} reactivos (${lista.filter((x) => x.ancla).length} anclas)`);
  }

  if (!APPLY) {
    console.log("\nSIMULACIÓN: no se escribió nada.");
    console.log("Vuelve a ejecutar con --apply cuando la BD esté migrada.");
    return;
  }

  const pool = new MariaPool(config);
  try {
    await pool.query("START TRANSACTION");
    if (REPLACE) {
      await pool.query("DELETE FROM piloto_forma_items");
      await pool.query("DELETE FROM piloto_formas");
      console.log("formas anteriores borradas");
    }
    for (const f of formas.meta.forms) {
      const lista = porForma.get(f);
      await pool.query(
        `INSERT INTO piloto_formas (id, nombre, descripcion, n_items, activa)
         VALUES (?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE n_items = VALUES(n_items), descripcion = VALUES(descripcion)`,
        [f, `Forma ${f}`, `Piloto psicométrico · ${lista.length} reactivos`, lista.length]
      );
      for (const item of lista) {
        await pool.query(
          `INSERT INTO piloto_forma_items (forma_id, posicion, item_id, es_ancla)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE item_id = VALUES(item_id), es_ancla = VALUES(es_ancla)`,
          [f, item.posicion, item.item, item.ancla ? 1 : 0]
        );
      }
      console.log(`  ${f}: ${lista.length} reactivos insertados`);
    }
    // comprobación: cada item existe en el banco v2
    const faltan = await pool.query(
      `SELECT i.item_id FROM piloto_forma_items i
       LEFT JOIN eval_questions q ON q.question_code = i.item_id AND q.bank_version = '2.0'
       WHERE q.id IS NULL`
    );
    if (faltan.length) {
      throw new Error(`reactivos sin cargar en eval_questions: ${faltan.map((x) => x.item_id).join(", ")}`);
    }
    await pool.query("COMMIT");
    console.log("formas cargadas y verificadas");
  } catch (e) {
    await pool.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    await pool.close?.();
  }
}

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
