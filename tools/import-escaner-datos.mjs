// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Importador de datos del módulo «Escáner OBD-II» a MariaDB.
 *
 *   node tools/import-escaner-datos.mjs              # SIMULACIÓN (no escribe)
 *   node tools/import-escaner-datos.mjs --apply      # escribe en una transacción
 *   node tools/import-escaner-datos.mjs --verify     # solo consulta lo que hay en la BD
 *
 * Requisitos:
 *   · Migración aplicada: `BDD Design/11_escaner_obd.sql`.
 *   · Datos validados:    `node tools/validar_datos_escaner.mjs`.
 *   · Variables DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
 *     (o DB_ADMIN_USER / DB_ADMIN_PASSWORD).
 *
 * Es idempotente: usa ON DUPLICATE KEY UPDATE y no borra filas.
 * No toca `diag_faults`, `diag_systems` ni `diag_components` del sistema experto AMEF.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cargarDatos, carpetaDatos, validarDatos } from "./lib/escaner-datos.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * El script se ejecuta en dos disposiciones distintas:
 *   · servidor:  /var/www/didaktikos/tools/          → ../api/lib/mariadb-client.mjs
 *   · paquete:   Simulador/Prompts servidor/tools/   → ../../api/lib/mariadb-client.mjs
 * Se resuelve en tiempo de ejecución para que el mismo archivo sirva en ambas.
 */
async function cargarMariaPool() {
  const candidatos = [
    path.resolve(here, "../api/lib/mariadb-client.mjs"),
    path.resolve(here, "../../api/lib/mariadb-client.mjs"),
  ];
  const encontrado = candidatos.find((c) => fs.existsSync(c));
  if (!encontrado) {
    throw new Error(
      `No se encontró api/lib/mariadb-client.mjs. Buscado en: ${candidatos.join(", ")}`
    );
  }
  const mod = await import(pathToFileURL(encontrado).href);
  return mod.MariaPool;
}
const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const VERIFY = args.includes("--verify");
const idx = args.indexOf("--datos");
const carpeta = idx >= 0 ? args[idx + 1] : null;

const config = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "simulador",
  user: process.env.DB_ADMIN_USER || process.env.DB_USER,
  password: process.env.DB_ADMIN_PASSWORD || process.env.DB_PASSWORD,
  poolMax: 2,
};

const j = (valor) => (valor === null || valor === undefined ? null : JSON.stringify(valor));

async function verificar(pool) {
  const filas = await pool.query(
    `SELECT 'sim_catalog' AS objeto, COUNT(*) AS filas FROM sim_catalog WHERE sim_code = 'escaner_obd'
     UNION ALL SELECT 'diag_dtc_catalog', COUNT(*) FROM diag_dtc_catalog
     UNION ALL SELECT 'diag_vehicles',    COUNT(*) FROM diag_vehicles
     UNION ALL SELECT 'diag_pid_catalog', COUNT(*) FROM diag_pid_catalog
     UNION ALL SELECT 'diag_sessions',    COUNT(*) FROM diag_sessions`
  );
  for (const f of filas) console.log(`  ${String(f.objeto).padEnd(20)} ${f.filas}`);
  return filas;
}

async function main() {
  if (!config.user) {
    console.error("✗ Faltan credenciales: exporta DB_USER/DB_PASSWORD o DB_ADMIN_USER/DB_ADMIN_PASSWORD.");
    process.exit(2);
  }

  let datos = null;
  let validacion = null;

  if (!VERIFY) {
    const dir = carpeta ? path.resolve(carpeta) : carpetaDatos(path.resolve(here, ".."));
    datos = cargarDatos(dir);
    validacion = validarDatos(datos);
    console.log(`Datos: ${dir}`);
    console.log(
      `Resumen: ${validacion.resumen.dtc} DTC · ${validacion.resumen.pids} PIDs · ` +
        `${validacion.resumen.vehiculos} vehículos`
    );
    for (const a of validacion.avisos) console.log(`  · aviso: ${a}`);
    if (validacion.errores.length > 0) {
      for (const e of validacion.errores) console.error(`  ✗ ${e}`);
      console.error("✗ Validación fallida: no se importa nada.");
      process.exit(3);
    }
    console.log(`Modo: ${APPLY ? "APLICAR" : "SIMULACIÓN (usa --apply para escribir)"}`);
  }

  const MariaPool = await cargarMariaPool();
  const pool = new MariaPool(config);

  try {
    if (VERIFY) {
      console.log("Estado actual de la base:");
      await verificar(pool);
      return;
    }

    if (!APPLY) {
      const muestras = datos.dtc.codigos.slice(0, 3).map((d) => `${d.codigo} ${d.modulo}`);
      console.log(`Se insertarían/actualizarían:`);
      console.log(`  diag_pid_catalog  ${datos.pids.pids.length}`);
      console.log(`  diag_vehicles     ${datos.vehiculos.vehiculos.length}`);
      console.log(`  diag_dtc_catalog  ${datos.dtc.codigos.length}  (${muestras.join(", ")}, …)`);
      console.log("Nada escrito. Repite con --apply.");
      return;
    }

    await pool.withTransaction(async (tx) => {
      for (const p of datos.pids.pids) {
        await tx.query(
          `INSERT INTO diag_pid_catalog (pid, name_es, bytes, formula, unit, min_value, max_value, \`usage\`, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
           ON DUPLICATE KEY UPDATE
             name_es = VALUES(name_es), bytes = VALUES(bytes), formula = VALUES(formula),
             unit = VALUES(unit), min_value = VALUES(min_value), max_value = VALUES(max_value),
             \`usage\` = VALUES(\`usage\`), is_active = 1`,
          [p.pid, p.nombre, p.bytes, p.formula, p.unidad, p.min ?? null, p.max ?? null, p.uso]
        );
      }

      for (const v of datos.vehiculos.vehiculos) {
        await tx.query(
          `INSERT INTO diag_vehicles
             (id, brand, model, model_year, engine, fuel, transmission, odometer_km, protocol,
              vin, vin_is_practice, modules_json, didactic_use, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 1)
           ON DUPLICATE KEY UPDATE
             brand = VALUES(brand), model = VALUES(model), model_year = VALUES(model_year),
             engine = VALUES(engine), fuel = VALUES(fuel), transmission = VALUES(transmission),
             odometer_km = VALUES(odometer_km), protocol = VALUES(protocol), vin = VALUES(vin),
             modules_json = VALUES(modules_json), didactic_use = VALUES(didactic_use), is_active = 1`,
          [
            v.id, v.marca, v.modelo, v.anio, v.motor, v.combustible, v.transmision || null,
            Number(String(v.kilometraje).replace(/\s/g, "")) || null,
            v.protocolo, v.vin, j(v.modulos), v.uso_didactico || null,
          ]
        );
      }

      for (const d of datos.dtc.codigos) {
        await tx.query(
          `INSERT INTO diag_dtc_catalog
             (code, origin, system_name, module_code, description_es, severity, monitor,
              freeze_frame, confirm_cycles, permanent_on_clear, telltale, pids_json,
              effect_es, vehicles_json, citation, fault_code, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
           ON DUPLICATE KEY UPDATE
             origin = VALUES(origin), system_name = VALUES(system_name), module_code = VALUES(module_code),
             description_es = VALUES(description_es), severity = VALUES(severity), monitor = VALUES(monitor),
             freeze_frame = VALUES(freeze_frame), confirm_cycles = VALUES(confirm_cycles),
             permanent_on_clear = VALUES(permanent_on_clear), telltale = VALUES(telltale),
             pids_json = VALUES(pids_json), effect_es = VALUES(effect_es),
             vehicles_json = VALUES(vehicles_json), citation = VALUES(citation),
             fault_code = VALUES(fault_code), is_active = 1`,
          [
            d.codigo, d.procedencia, d.sistema, d.modulo, d.descripcion, d.gravedad,
            d.monitor, d.freeze_frame ? 1 : 0, d.ciclos_para_confirmar,
            d.permanente_al_borrar ? 1 : 0, d.testigo, j(d.altera?.pids || []),
            d.altera?.efecto || null, j(d.vehiculos), d.cita || null, d.fault_ref || null,
          ]
        );
      }
    });

    console.log("✓ Importación aplicada en una transacción.");
    console.log("Estado final:");
    await verificar(pool);
  } catch (err) {
    console.error(`✗ ${err.message}`);
    process.exit(1);
  } finally {
    await pool.close?.();
  }
}

main().catch((err) => {
  console.error(`✗ ${err.message}`);
  process.exit(1);
});
