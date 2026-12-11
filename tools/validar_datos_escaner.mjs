// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Puerta de calidad de los datos del módulo Escáner OBD-II.
 *
 *   node tools/validar_datos_escaner.mjs                    # busca escaner/data o ./datos
 *   node tools/validar_datos_escaner.mjs --datos <carpeta>  # carpeta explícita
 *   node tools/validar_datos_escaner.mjs --json             # salida legible por máquina
 *
 * Sale con código 1 si hay errores. Los avisos no bloquean.
 */
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { cargarDatos, carpetaDatos, validarDatos } from "./lib/escaner-datos.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const quieroJson = args.includes("--json");
const idx = args.indexOf("--datos");
const explicita = idx >= 0 ? args[idx + 1] : null;

let datos;
try {
  const dir = explicita ? path.resolve(explicita) : carpetaDatos(path.resolve(here, ".."));
  datos = cargarDatos(dir);
  if (!quieroJson) console.log(`Datos: ${dir}`);
} catch (err) {
  console.error(`✗ ${err.message}`);
  process.exit(1);
}

const { errores, avisos, resumen } = validarDatos(datos);

if (quieroJson) {
  console.log(JSON.stringify({ resumen, errores, avisos }, null, 2));
} else {
  console.log(
    `Resumen: ${resumen.dtc} DTC (G ${resumen.porProcedencia.G} · E ${resumen.porProcedencia.E} · C ${resumen.porProcedencia.C}) · ` +
      `${resumen.pids} PIDs · ${resumen.vehiculos} vehículos`
  );
  for (const a of avisos) console.log(`  · aviso: ${a}`);
  for (const e of errores) console.log(`  ✗ ${e}`);
  console.log(
    errores.length === 0
      ? `✓ Datos válidos (${avisos.length} avisos)`
      : `✗ ${errores.length} errores, ${avisos.length} avisos`
  );
}

process.exit(errores.length === 0 ? 0 : 1);
