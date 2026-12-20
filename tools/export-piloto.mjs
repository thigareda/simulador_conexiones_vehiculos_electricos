// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Exporta las respuestas del piloto al CSV que consume `analizar_piloto.py`.
 *
 *   node tools/export-piloto.mjs                       # SIMULACIÓN: muestra 5 filas
 *   node tools/export-piloto.mjs --out=respuestas.csv  # escribe el CSV
 *   node tools/export-piloto.mjs --forma=A --out=a.csv # solo una forma
 *
 * Columnas: folio,forma,item,puntaje,marcadas,tiempo_s,sexo,carrera
 * Requisitos: BD migrada con `09_piloto_psicometrico.sql` y aplicaciones cerradas.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MariaPool } from "../api/lib/mariadb-client.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const OUT = (args.find((a) => a.startsWith("--out=")) || "").split("=")[1] || null;
const FORMA = (args.find((a) => a.startsWith("--forma=")) || "").split("=")[1] || null;

const config = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "simulador",
  user: process.env.DB_ADMIN_USER || process.env.DB_USER,
  password: process.env.DB_ADMIN_PASSWORD || process.env.DB_PASSWORD,
  poolMax: 2,
};

const COLS = ["folio", "forma", "item", "puntaje", "marcadas", "tiempo_s", "sexo", "carrera"];

function csvCell(v) {
  if (v === null || v === undefined) return "";
  let s = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function main() {
  const pool = new MariaPool(config);
  try {
    const where = ["1 = 1"];
    const params = [];
    if (FORMA) {
      where.push("forma = ?");
      params.push(FORMA);
    }
    const filas = await pool.query(
      `SELECT ${COLS.join(", ")} FROM vw_piloto_respuestas WHERE ${where.join(" AND ")} ORDER BY folio, posicion`,
      params
    );
    if (!filas.length) {
      console.log("No hay respuestas cerradas para exportar.");
      return;
    }
    const contenido = [COLS.join(","), ...filas.map((f) => COLS.map((c) => csvCell(f[c])).join(","))].join("\n") + "\n";
    if (!OUT) {
      console.log(`filas: ${filas.length} · columnas: ${COLS.join(",")}`);
      console.log("muestra:", contenido.split("\n").slice(0, 6).join("\n"));
      console.log("\nSIMULACIÓN: no se escribió archivo. Usa --out=<ruta.csv>.");
      return;
    }
    const destino = path.resolve(OUT);
    fs.writeFileSync(destino, contenido, "utf8");
    console.log(`escritas ${filas.length} filas en ${destino}`);
  } finally {
    await pool.close?.();
  }
}

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
