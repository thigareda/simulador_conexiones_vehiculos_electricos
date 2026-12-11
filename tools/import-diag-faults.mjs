// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Importador de fallas AMEF y reglas de diagnóstico desde
 * `Conocimiento acumulado/fallas_y_soluciones.json` a MariaDB (`diag_*`).
 *
 * Uso:
 *   node tools/import-diag-faults.mjs            # simulación (dry-run)
 *   node tools/import-diag-faults.mjs --apply    # inserta/actualiza en MariaDB + copia imágenes
 *   node tools/import-diag-faults.mjs --apply --replace  # recarga fallas importadas (source <> 'manual')
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MariaPool } from "../api/lib/mariadb-client.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..");
const JSON_PATH = path.join(ROOT, "Conocimiento acumulado", "fallas_y_soluciones.json");
const SRC_MEDIA_DIR = path.join(ROOT, "Conocimiento acumulado", "media", "fallas");
const DST_MEDIA_DIR = path.join(ROOT, "site", "media", "fallas");

const APPLY = process.argv.includes("--apply");
const REPLACE = process.argv.includes("--replace");

function computeAp(s, o, d) {
  const rpn = s * o * d;
  if (s >= 9 || (s >= 7 && o >= 6) || rpn > 200) return "H";
  if (rpn > 100 || s >= 7) return "M";
  return "L";
}

function trunc(val, max) {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > max ? s.slice(0, max) : s;
}

async function main() {
  if (!fs.existsSync(JSON_PATH)) {
    throw new Error(`No se encontró ${JSON_PATH}`);
  }
  const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
  const systems = data.sistemas || [];
  const components = data.componentes || [];
  const symptoms = data.sintomas || [];
  const faults = data.fallas || [];
  const rules = data.reglas || [];
  const trees = data.arboles || [];

  let totalCauses = 0;
  let totalTests = 0;
  let totalActions = 0;
  let totalMedia = 0;
  let totalTreeNodes = 0;
  for (const f of faults) {
    totalCauses += (f.causas || []).length;
    if (f.deteccion) totalTests += 1;
    totalActions += (f.accion?.pasos || []).length;
    if (f.imagen) totalMedia += 1;
  }
  for (const t of trees) {
    totalTreeNodes += (t.nodos || []).length;
  }

  console.log(`Fuente: ${JSON_PATH}`);
  console.log(`Conteos JSON: sistemas=${systems.length} componentes=${components.length} sintomas=${symptoms.length} fallas=${faults.length} causas=${totalCauses} pruebas=${totalTests} acciones=${totalActions} reglas=${rules.length} arboles=${trees.length} nodos=${totalTreeNodes} medios=${totalMedia}`);

  if (!APPLY) {
    console.log("SIMULACIÓN (dry-run): no se escribió nada en MariaDB ni en disco. Usa --apply para ejecutar.");
    return;
  }

  // Copiar imágenes a site/media/fallas/ sin recomprimir
  fs.mkdirSync(DST_MEDIA_DIR, { recursive: true });
  const jpgFiles = fs.existsSync(SRC_MEDIA_DIR)
    ? fs.readdirSync(SRC_MEDIA_DIR).filter((n) => /\.(jpe?g|png|webp)$/i.test(n))
    : [];
  for (const file of jpgFiles) {
    fs.copyFileSync(path.join(SRC_MEDIA_DIR, file), path.join(DST_MEDIA_DIR, file));
  }

  const db = new MariaPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_ADMIN_USER || process.env.DB_USER || "superUsuario",
    password: process.env.DB_ADMIN_PASSWORD || process.env.DB_PASSWORD || "simulador",
    database: process.env.DB_NAME || "simulador",
    poolMax: 4,
  });

  try {
    const counts = await db.withTransaction(async (tx) => {
      if (REPLACE) {
        await tx.query("DELETE FROM diag_tree_nodes");
        await tx.query("DELETE FROM diag_trees");
        await tx.query("DELETE FROM diag_rules");
        await tx.query("DELETE FROM diag_faults WHERE source <> 'manual' AND created_by IS NULL");
      }

      const sysMap = new Map();
      for (const s of systems) {
        await tx.query(
          `INSERT INTO diag_systems (code, name) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name)`,
          [trunc(s.id, 40), trunc(s.nombre, 120)]
        );
        const row = await tx.queryOne("SELECT id FROM diag_systems WHERE code = ?", [s.id]);
        sysMap.set(s.id, row.id);
      }

      const compMap = new Map();
      for (const c of components) {
        const sysId = sysMap.get(c.sistema);
        if (!sysId) throw new Error(`Sistema desconocido ${c.sistema} para componente ${c.id}`);
        await tx.query(
          `INSERT INTO diag_components (system_id, code, name, function_text)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE system_id = VALUES(system_id), name = VALUES(name), function_text = VALUES(function_text)`,
          [sysId, trunc(c.id, 40), trunc(c.nombre, 120), trunc(c.funcion || null, 255)]
        );
        const row = await tx.queryOne("SELECT id FROM diag_components WHERE code = ?", [c.id]);
        compMap.set(c.id, row.id);
      }

      const symMap = new Map();
      for (const sym of symptoms) {
        await tx.query(
          `INSERT INTO diag_symptoms (code, name, observable)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), observable = VALUES(observable)`,
          [trunc(sym.id, 48), trunc(sym.nombre, 160), trunc(sym.observable || null, 255)]
        );
        const row = await tx.queryOne("SELECT id FROM diag_symptoms WHERE code = ?", [sym.id]);
        symMap.set(sym.id, row.id);
      }

      const faultMap = new Map();
      let insertedCauses = 0;
      let insertedTests = 0;
      let insertedActions = 0;
      let insertedMedia = 0;

      for (const f of faults) {
        const compId = compMap.get(f.componente);
        if (!compId) throw new Error(`Componente desconocido ${f.componente} para falla ${f.id}`);

        const s = Number(f.amef?.S || 5);
        const o = Number(f.amef?.O || 3);
        const d = Number(f.amef?.D || 3);
        const ap = computeAp(s, o, d);

        const behaviorText = f.comportamiento
          ? trunc(f.comportamiento, 900)
          : trunc(`${f.efecto || ""} (${f.severidad_operativa || "degrada"})`.trim(), 900);

        const imgFilename = f.imagen ? path.basename(String(f.imagen)) : null;
        const imagePath = imgFilename ? `/media/fallas/${imgFilename}` : null;

        await tx.query(
          `INSERT INTO diag_faults (
             component_id, code, mode_text, effect_text, behavior_text, severity_oper,
             prevention, time_min, cost, dtc_code, source, confidence,
             amef_s, amef_o, amef_d, ap, porque_s, porque_o, porque_d,
             recommended, occurrence_assumed, image_path, image_alt, status
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activa')
           ON DUPLICATE KEY UPDATE
             component_id = VALUES(component_id), mode_text = VALUES(mode_text),
             effect_text = VALUES(effect_text), behavior_text = VALUES(behavior_text),
             severity_oper = VALUES(severity_oper), prevention = VALUES(prevention),
             time_min = VALUES(time_min), cost = VALUES(cost), dtc_code = VALUES(dtc_code),
             source = VALUES(source), confidence = VALUES(confidence),
             amef_s = VALUES(amef_s), amef_o = VALUES(amef_o), amef_d = VALUES(amef_d),
             ap = VALUES(ap), porque_s = VALUES(porque_s), porque_o = VALUES(porque_o),
             porque_d = VALUES(porque_d), recommended = VALUES(recommended),
             occurrence_assumed = VALUES(occurrence_assumed),
             image_path = VALUES(image_path), image_alt = VALUES(image_alt),
             deleted_at = NULL, deleted_by = NULL`,
          [
            compId,
            trunc(f.id, 16),
            trunc(f.modo_falla, 200),
            trunc(f.efecto || null, 500),
            behaviorText,
            ["inmoviliza", "degrada", "solo-aviso"].includes(f.severidad_operativa) ? f.severidad_operativa : "degrada",
            trunc(f.prevencion || null, 400),
            f.tiempo_min != null ? Number(f.tiempo_min) : null,
            ["bajo", "medio", "alto"].includes(f.costo) ? f.costo : null,
            trunc(f.codigo_dtc || null, 32),
            trunc(f.source || f.fuente || "[F84]", 32),
            ["A", "B", "C"].includes(f.confianza) ? f.confianza : "B",
            s, o, d, ap,
            trunc(f.amef?.porque_s || "—", 300),
            trunc(f.amef?.porque_o || "—", 300),
            trunc(f.amef?.porque_d || "—", 300),
            trunc(f.amef?.accion_recomendada || "—", 300),
            f.amef?.ocurrencia_supuesta ? 1 : 0,
            imagePath,
            trunc(f.imagen_alt || null, 200),
          ]
        );

        const fRow = await tx.queryOne("SELECT id FROM diag_faults WHERE code = ?", [f.id]);
        const faultId = fRow.id;
        faultMap.set(f.id, faultId);

        // Limpiar tablas hijas para re-insertar limpiamente
        await tx.query("DELETE FROM diag_fault_symptoms WHERE fault_id = ?", [faultId]);
        await tx.query("DELETE FROM diag_causes WHERE fault_id = ?", [faultId]);
        await tx.query("DELETE FROM diag_tests WHERE fault_id = ?", [faultId]);
        await tx.query("DELETE FROM diag_actions WHERE fault_id = ?", [faultId]);
        await tx.query("DELETE FROM diag_media WHERE fault_id = ?", [faultId]);

        for (const symCode of (f.sintomas || [])) {
          const symId = symMap.get(symCode);
          if (symId) {
            await tx.query("INSERT IGNORE INTO diag_fault_symptoms (fault_id, symptom_id) VALUES (?, ?)", [faultId, symId]);
          }
        }

        const causas = f.causas || [];
        for (let i = 0; i < causas.length; i++) {
          const c = causas[i];
          await tx.query(
            `INSERT INTO diag_causes (fault_id, orden, text_text, why_text, frequency) VALUES (?, ?, ?, ?, ?)`,
            [
              faultId,
              i + 1,
              trunc(c.texto, 255),
              trunc(c.porque || "—", 255),
              ["alta", "media", "baja"].includes(c.frecuencia) ? c.frecuencia : null,
            ]
          );
          insertedCauses++;
        }

        if (f.deteccion) {
          await tx.query(
            `INSERT INTO diag_tests (fault_id, test_text, tool_text, point_text, expected_text, threshold)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              faultId,
              trunc(f.deteccion.prueba || "—", 255),
              trunc(f.deteccion.herramienta || null, 160),
              trunc(f.deteccion.punto || null, 160),
              trunc(f.deteccion.esperado || null, 160),
              trunc(f.deteccion.umbral || null, 160),
            ]
          );
          insertedTests++;
        }

        const pasos = f.accion?.pasos || [];
        for (let i = 0; i < pasos.length; i++) {
          const isLast = i === pasos.length - 1;
          await tx.query(
            `INSERT INTO diag_actions (fault_id, step_no, step_text, part_text, verify_text) VALUES (?, ?, ?, ?, ?)`,
            [
              faultId,
              i + 1,
              trunc(pasos[i], 255),
              i === 0 ? trunc(f.accion?.repuesto || null, 120) : null,
              isLast ? trunc(f.accion?.verificacion || null, 200) : null,
            ]
          );
          insertedActions++;
        }

        if (imagePath) {
          const diskPath = path.join(DST_MEDIA_DIR, imgFilename);
          if (!fs.existsSync(diskPath)) {
            throw new Error(`Falta imagen en disco tras copiar: ${diskPath}`);
          }
          const srcRef = f.imagen_origen
            ? trunc(`${f.imagen_origen.F || ""}·s${f.imagen_origen.slide || ""}`, 32)
            : null;
          await tx.query(
            `INSERT INTO diag_media (fault_id, path, alt_text, kind, source_ref) VALUES (?, ?, ?, 'foto', ?)`,
            [faultId, imagePath, trunc(f.imagen_alt || null, 200), srcRef]
          );
          insertedMedia++;
        }
      }

      let insertedRules = 0;
      for (const r of rules) {
        const symCode = r.si?.sintoma || null;
        const symId = symCode ? (symMap.get(symCode) || null) : null;
        const faultCode = r.entonces?.falla;
        const faultId = faultMap.get(faultCode);
        if (!faultId) throw new Error(`Falla desconocida ${faultCode} en regla ${r.id}`);
        const prob = ["alta", "media", "baja"].includes(r.entonces?.probabilidad)
          ? r.entonces.probabilidad
          : "media";

        await tx.query(
          `INSERT INTO diag_rules (code, symptom_id, context_json, test_json, fault_id, probability, descarts_json, source, confidence)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             symptom_id = VALUES(symptom_id), context_json = VALUES(context_json),
             test_json = VALUES(test_json), fault_id = VALUES(fault_id),
             probability = VALUES(probability), descarts_json = VALUES(descarts_json),
             source = VALUES(source), confidence = VALUES(confidence)`,
          [
            trunc(r.id, 16),
            symId,
            r.si?.contexto ? JSON.stringify(r.si.contexto) : null,
            r.si?.prueba ? JSON.stringify(r.si.prueba) : null,
            faultId,
            prob,
            r.pruebas_descartes ? JSON.stringify(r.pruebas_descartes) : null,
            trunc(r.fuente || null, 32),
            ["A", "B", "C"].includes(r.confianza) ? r.confianza : "B",
          ]
        );
        insertedRules++;
      }

      let insertedTrees = 0;
      let insertedTreeNodes = 0;
      const sysNameByCode = new Map(systems.map((s) => [s.id, s.nombre]));
      for (const t of trees) {
        const sysId = sysMap.get(t.sistema);
        if (!sysId) throw new Error(`Sistema desconocido ${t.sistema} en árbol`);
        const treeCode = trunc(t.sistema, 24);
        const treeName = trunc(sysNameByCode.get(t.sistema) || t.sistema, 120);
        await tx.query(
          `INSERT INTO diag_trees (system_id, code, name, root_code)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE system_id = VALUES(system_id), name = VALUES(name), root_code = VALUES(root_code)`,
          [sysId, treeCode, treeName, trunc(t.raiz, 24)]
        );
        const treeRow = await tx.queryOne("SELECT id FROM diag_trees WHERE code = ?", [treeCode]);
        const treeId = treeRow.id;
        insertedTrees++;

        await tx.query("DELETE FROM diag_tree_nodes WHERE tree_id = ?", [treeId]);
        for (const n of (t.nodos || [])) {
          const kind = n.tipo === "hallazgo" ? "hallazgo" : "pregunta";
          const faultId = n.falla ? (faultMap.get(n.falla) || null) : null;
          await tx.query(
            `INSERT INTO diag_tree_nodes (tree_id, code, kind, text_text, next_json, fault_id)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              treeId,
              trunc(n.id, 24),
              kind,
              trunc(n.texto, 255),
              n.siguiente ? JSON.stringify(n.siguiente) : null,
              faultId,
            ]
          );
          insertedTreeNodes++;
        }
      }

      return {
        sistemas: systems.length,
        componentes: components.length,
        sintomas: symptoms.length,
        fallas: faults.length,
        causas: insertedCauses,
        pruebas: insertedTests,
        acciones: insertedActions,
        reglas: insertedRules,
        arboles: insertedTrees,
        nodos: insertedTreeNodes,
        medios: insertedMedia,
      };
    });

    console.log("Importación completada:", counts);
    if (
      counts.fallas !== 114 ||
      counts.reglas !== 55 ||
      counts.componentes !== 59 ||
      counts.sintomas !== 48 ||
      counts.sistemas !== 7 ||
      counts.arboles !== 7 ||
      counts.nodos !== 90 ||
      counts.medios !== 36
    ) {
      throw new Error(`Conteo inesperado: ${JSON.stringify(counts)}`);
    }
  } finally {
    await db.close?.();
  }
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
