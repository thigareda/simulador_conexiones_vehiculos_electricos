// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Importador del banco v2 a MariaDB · preparado, con simulación por defecto.
 *
 *   node tools/import-eval-bank-v2.mjs                  # SIMULACIÓN (no escribe)
 *   node tools/import-eval-bank-v2.mjs --apply          # escribe en una transacción
 *   node tools/import-eval-bank-v2.mjs --apply --replace # borra el lote v2 anterior y recarga
 *
 * Requisitos:
 *   · BD migrada con `BDD Design/08_migracion_banco_v2.sql`.
 *   · Variables DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD (o DB_ADMIN_*).
 *   · `course_id` existente: se toma el primero activo si no se pasa --course.
 *
 * No toca el banco v1: filtra por bank_version = '2.0'.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MariaPool } from "../api/lib/mariadb-client.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BANK = path.resolve(here, "../Conocimiento acumulado/banco_preguntas.json");

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const REPLACE = args.includes("--replace");
const COURSE = (args.find((a) => a.startsWith("--course=")) || "").split("=")[1] || null;

const config = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "simulador",
  user: process.env.DB_ADMIN_USER || process.env.DB_USER,
  password: process.env.DB_ADMIN_PASSWORD || process.env.DB_PASSWORD,
  poolMax: 2,
};

const bank = JSON.parse(fs.readFileSync(BANK, "utf8"));

function payloadFor(q) {
  if (q.tipo === "matching_columns") {
    return { columna_izquierda: q.columna_izquierda, columna_derecha: q.columna_derecha, mapa: q.respuesta_correcta };
  }
  if (q.tipo === "image_hotspot") {
    return {
      imagen_ancho: q.imagen_ancho,
      imagen_alto: q.imagen_alto,
      zona: q.zona_correcta,
      tolerancia: q.tolerancia || 0,
      distractoras: q.zonas_distractoras || [],
    };
  }
  if (q.tipo === "scenario_branching") {
    return { contexto: q.contexto, decisiones: q.decisiones, consecuencias: q.consecuencias };
  }
  return null;
}

async function main() {
  console.log(`Banco: ${bank.total_reactivos} reactivos · v${bank.version}`);
  console.log(`Modo: ${APPLY ? "APLICAR" : "SIMULACIÓN"}${REPLACE ? " + reemplazar lote v2" : ""}`);

  if (!APPLY) {
    let q = 0;
    let o = 0;
    const muestras = [];
    for (const item of bank.preguntas) {
      q++;
      if (item.opciones) o += item.opciones.length;
      if (muestras.length < 3) {
        muestras.push({
          id: item.id, tipo: item.tipo, modulo: item.modulo,
          opciones: item.opciones ? item.opciones.length : 0,
          payload: payloadFor(item) ? "sí" : "no",
        });
      }
    }
    console.log(`se insertarían: ${q} reactivos, ${o} opciones`);
    console.log("muestra:", JSON.stringify(muestras, null, 2));
    console.log("\nNada escrito. Ejecuta con --apply cuando la BD esté migrada y haya credenciales.");
    return;
  }

  if (!config.user || !config.password) {
    console.error("Faltan credenciales: define DB_USER/DB_PASSWORD o DB_ADMIN_USER/DB_ADMIN_PASSWORD.");
    process.exit(2);
  }

  const pool = new MariaPool(config);
  try {
    const courses = await pool.query("SELECT id FROM courses WHERE deleted_at IS NULL ORDER BY id ASC LIMIT 1");
    const courseId = COURSE ? Number(COURSE) : courses[0]?.id;
    if (!courseId) throw new Error("No hay curso activo; pasa --course=<id>.");
    console.log(`curso: ${courseId}`);

    const ya = await pool.query(
      "SELECT COUNT(*) AS n FROM eval_questions WHERE bank_version = '2.0'"
    );
    console.log(`reactivos v2 existentes: ${ya[0].n}`);
    if (ya[0].n > 0 && !REPLACE) {
      console.error("Ya hay un lote v2 cargado. Usa --replace para recargarlo.");
      process.exit(3);
    }

    const insertQ = `INSERT INTO eval_questions
      (question_code, course_id, module_number, question_kind, bank_version, question_type,
       correct_count, prompt_es, explanation_es, media_path, payload_json, citation_anchor,
       concept_codes_json, difficulty_level, cognitive_level, is_active)
      VALUES (?, ?, ?, ?, '2.0', ?, 3, ?, ?, ?, ?, ?, ?, ?, ?, 1)`;

    const insertO = `INSERT INTO eval_question_options
      (question_id, option_order, option_text_es, is_correct, justification_why_es)
      VALUES (?, ?, ?, ?, ?)`;

    let q = 0;
    let o = 0;
    const muestras = [];

    if (APPLY) {
      await pool.withTransaction(async (tx) => {
        if (REPLACE) {
          await tx.query("DELETE FROM eval_questions WHERE bank_version = '2.0'");
        }
        for (const item of bank.preguntas) {
          const modulo = /^\d+$/.test(item.modulo) ? Number(item.modulo) : 1;
          const kind = item.tipo === "scenario_branching" ? "case" : "mc";
          const payload = payloadFor(item);
          const mediaPath = item.imagen
            ? String(item.imagen).replace(/^media\/preguntas\//, "media/eval/")
            : null;
          const diffLevel = item.dificultad === "basica"
            ? "basic"
            : (item.dificultad === "avanzada" ? "advanced" : "intermediate");
          const cogLevel = item.nivel_cognitivo || (item.dificultad === "basica"
            ? "comprender"
            : (item.dificultad === "avanzada" ? "analizar" : "aplicar"));
          const res = await tx.query(insertQ, [
            item.id, courseId, modulo, kind, item.tipo,
            item.enunciado, item.feedback, mediaPath,
            payload ? JSON.stringify(payload) : null,
            item.fuente,
            JSON.stringify([item.concepto]),
            diffLevel,
            cogLevel,
          ]);
          const qid = res.insertId;
          q++;
          if (item.opciones) {
            for (let i = 0; i < item.opciones.length; i++) {
              const opt = item.opciones[i];
              await tx.query(insertO, [qid, i + 1, opt.texto, opt.correcta ? 1 : 0, opt.why]);
              o++;
            }
          }
        }
      });
      console.log(`insertados: ${q} reactivos, ${o} opciones`);
    } else {
      for (const item of bank.preguntas) {
        q++;
        if (item.opciones) o += item.opciones.length;
        if (muestras.length < 3) {
          muestras.push({
            id: item.id, tipo: item.tipo, modulo: item.modulo,
            opciones: item.opciones ? item.opciones.length : 0,
            payload: payloadFor(item) ? "sí" : "no",
          });
        }
      }
      console.log(`se insertarían: ${q} reactivos, ${o} opciones`);
      console.log("muestra:", JSON.stringify(muestras, null, 2));
      console.log("\nNada escrito. Vuelve a ejecutar con --apply cuando la BD esté migrada.");
    }
  } finally {
    await pool.close?.();
  }
}

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
