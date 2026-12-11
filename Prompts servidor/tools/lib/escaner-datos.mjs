// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Carga y validación de los datos del módulo Escáner OBD-II.
 *
 * Lo usan:
 *   · tools/validar_datos_escaner.mjs   (CLI de puerta de calidad)
 *   · tools/import-escaner-datos.mjs    (importador a MariaDB)
 *
 * Los datos viven en `escaner/data/` del sitio. Si se ejecuta dentro del paquete
 * `Prompts servidor/`, se cae a `datos/` para poder validar antes de copiar.
 */
import fs from "node:fs";
import path from "node:path";

export const MODULOS = [
  "ECM", "TCM", "ABS", "SRS", "BCM", "EPS", "HVAC", "TPMS", "DPF",
  "BMS", "VCU", "MCU", "OBC", "PDU",
];

const PESOS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const TRANS = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2,
  T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
};

/** Dígito verificador ISO 3779 (posición 9; 10 → «X»). */
export function digitoVerificador(vin) {
  let suma = 0;
  for (let i = 0; i < 17; i += 1) {
    if (i === 8) continue;
    const ch = vin[i];
    const valor = /[0-9]/.test(ch) ? Number(ch) : TRANS[ch];
    if (valor === undefined) return null;
    suma += valor * PESOS[i];
  }
  const resto = suma % 11;
  return resto === 10 ? "X" : String(resto);
}

export function vinValido(vin) {
  if (typeof vin !== "string" || vin.length !== 17) return false;
  if (/[IOQ]/.test(vin)) return false;
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return false;
  return digitoVerificador(vin) === vin[8];
}

const RUTA_DTC = /^[PCBU][0-9A-F]{4}(-[0-9A-F]{2})?$/;

export function carpetaDatos(baseDir) {
  const candidatos = [
    path.join(baseDir, "escaner", "data"),
    path.join(baseDir, "datos"),
  ];
  for (const dir of candidatos) {
    if (fs.existsSync(path.join(dir, "catalogo_dtc.json"))) return dir;
  }
  throw new Error(
    `No se encontraron los datos del escáner. Buscado en: ${candidatos.join(", ")}`
  );
}

export function cargarDatos(dir) {
  const leer = (nombre) => JSON.parse(fs.readFileSync(path.join(dir, nombre), "utf8"));
  return {
    dir,
    dtc: leer("catalogo_dtc.json"),
    pids: leer("pids_obd.json"),
    vehiculos: leer("vehiculos_practica.json"),
  };
}

/**
 * Valida los tres archivos y devuelve { errores, avisos, resumen }.
 * Un error bloquea la importación; un aviso se reporta pero no bloquea.
 */
export function validarDatos(datos) {
  const errores = [];
  const avisos = [];
  const { dtc, pids, vehiculos } = datos;

  const codigos = new Set();
  const pidsValidos = new Set();
  const vehiculosValidos = new Set();
  const porVehiculo = new Map();

  /* ---------------------------------------------------------------- PIDs */
  if (!Array.isArray(pids.pids) || pids.pids.length === 0) {
    errores.push("pids_obd.json: no hay PIDs");
  } else {
    for (const p of pids.pids) {
      if (!/^[0-9A-F]{2}$/.test(String(p.pid || ""))) {
        errores.push(`PID inválido: ${JSON.stringify(p.pid)}`);
        continue;
      }
      if (pidsValidos.has(p.pid)) errores.push(`PID duplicado: ${p.pid}`);
      pidsValidos.add(p.pid);
      for (const campo of ["nombre", "formula", "unidad"]) {
        if (!p[campo]) errores.push(`PID ${p.pid}: falta ${campo}`);
      }
      if (![1, 2, 4, 8].includes(Number(p.bytes))) {
        avisos.push(`PID ${p.pid}: bytes = ${p.bytes} (se esperaba 1, 2, 4 u 8)`);
      }
      if (!["vivo", "vivo+congelado"].includes(p.uso)) {
        avisos.push(`PID ${p.pid}: uso inesperado "${p.uso}"`);
      }
    }
  }

  /* ----------------------------------------------------------- Vehículos */
  if (!Array.isArray(vehiculos.vehiculos) || vehiculos.vehiculos.length === 0) {
    errores.push("vehiculos_practica.json: no hay vehículos");
  } else {
    for (const v of vehiculos.vehiculos) {
      if (!v.id) {
        errores.push("Vehículo sin id");
        continue;
      }
      if (vehiculosValidos.has(v.id)) errores.push(`Vehículo duplicado: ${v.id}`);
      vehiculosValidos.add(v.id);

      if (!vinValido(v.vin)) {
        errores.push(
          `Vehículo ${v.id}: VIN inválido (${v.vin}); se esperaba dígito verificador ${digitoVerificador(v.vin)}`
        );
      }
      if (v.vin_practica !== true) {
        errores.push(`Vehículo ${v.id}: debe declarar vin_practica: true`);
      }
      if (!Array.isArray(v.modulos) || v.modulos.length === 0) {
        errores.push(`Vehículo ${v.id}: sin módulos declarados`);
      } else {
        for (const m of v.modulos) {
          if (!MODULOS.includes(m)) errores.push(`Vehículo ${v.id}: módulo desconocido "${m}"`);
        }
      }
      if (!["gasolina", "diesel", "electrico"].includes(v.combustible)) {
        errores.push(`Vehículo ${v.id}: combustible inválido "${v.combustible}"`);
      }
      porVehiculo.set(v.id, v);
    }
  }

  /* ---------------------------------------------------------------- DTC */
  if (!Array.isArray(dtc.codigos) || dtc.codigos.length === 0) {
    errores.push("catalogo_dtc.json: no hay códigos");
  } else {
    for (const d of dtc.codigos) {
      const etiqueta = d.codigo || "(sin código)";
      if (!RUTA_DTC.test(String(d.codigo || ""))) {
        errores.push(`DTC con formato inválido: ${etiqueta}`);
      }
      if (codigos.has(d.codigo)) errores.push(`DTC duplicado: ${etiqueta}`);
      codigos.add(d.codigo);

      if (!["G", "E", "C"].includes(d.procedencia)) {
        errores.push(`DTC ${etiqueta}: procedencia inválida "${d.procedencia}"`);
      }
      if (d.procedencia === "C" && !d.cita) {
        errores.push(`DTC ${etiqueta}: procedencia C sin cita`);
      }
      if (d.procedencia === "G" && d.cita) {
        avisos.push(`DTC ${etiqueta}: genérico con cita (${d.cita}); revisar`);
      }
      if (!MODULOS.includes(d.modulo)) {
        errores.push(`DTC ${etiqueta}: módulo desconocido "${d.modulo}"`);
      }
      if (!d.descripcion || d.descripcion.length < 8) {
        errores.push(`DTC ${etiqueta}: descripción vacía o demasiado corta`);
      }
      for (const pid of d.altera?.pids || []) {
        if (!pidsValidos.has(pid)) {
          errores.push(`DTC ${etiqueta}: PID "${pid}" no existe en pids_obd.json`);
        }
      }
      if (!d.altera?.efecto) errores.push(`DTC ${etiqueta}: falta el efecto observable`);

      if (!Array.isArray(d.vehiculos) || d.vehiculos.length === 0) {
        errores.push(`DTC ${etiqueta}: sin vehículos aplicables`);
        continue;
      }
      for (const vid of d.vehiculos) {
        if (!vehiculosValidos.has(vid)) {
          errores.push(`DTC ${etiqueta}: vehículo desconocido "${vid}"`);
        }
      }

      /* ---------------------------------------- coherencia vehículo↔código */
      const aplica = d.vehiculos.map((id) => porVehiculo.get(id)).filter(Boolean);
      const combustibles = new Set(aplica.map((v) => v.combustible));

      if (["P2002", "P2452"].includes(d.codigo) && ![...combustibles].every((c) => c === "diesel")) {
        errores.push(`DTC ${etiqueta}: es de diésel y aplica a vehículos a gasolina`);
      }
      if (["P0442", "P0455", "P0443"].includes(d.codigo) && combustibles.has("diesel")) {
        errores.push(`DTC ${etiqueta}: EVAP no aplica a diésel`);
      }
      if (/^C00/.test(d.codigo) && !aplica.every((v) => (v.modulos || []).includes("ABS"))) {
        errores.push(`DTC ${etiqueta}: algún vehículo no declara módulo ABS`);
      }
      if (/^P07/.test(d.codigo) && !aplica.every((v) => (v.modulos || []).includes("TCM"))) {
        errores.push(`DTC ${etiqueta}: código de transmisión en un vehículo sin TCM`);
      }
      if (!["P0562", "P0563"].includes(d.codigo) && /^P0[1-5]/.test(d.codigo) &&
          !aplica.every((v) => (v.modulos || []).includes("ECM"))) {
        errores.push(`DTC ${etiqueta}: código de motor en un vehículo sin ECM`);
      }
      if (["P2002", "P2452"].includes(d.codigo) && !aplica.every((v) => (v.modulos || []).includes("DPF"))) {
        errores.push(`DTC ${etiqueta}: código de DPF en un vehículo sin módulo DPF`);
      }
      if (d.codigo === "B0001" && !aplica.every((v) => (v.modulos || []).includes("SRS"))) {
        errores.push(`DTC ${etiqueta}: algún vehículo no declara módulo SRS`);
      }
      if (d.codigo === "B1000" && !aplica.every((v) => (v.modulos || []).includes("BCM"))) {
        errores.push(`DTC ${etiqueta}: algún vehículo no declara módulo BCM`);
      }
      if (/^(P0A|U01|P1C)/.test(d.codigo) && !combustibles.has("electrico")) {
        errores.push(`DTC ${etiqueta}: DTC NEV aplicado a un vehículo no eléctrico`);
      }
    }
  }

  /* --------------------------------------------------------------- Resumen */
  const resumen = {
    dtc: codigos.size,
    pids: pidsValidos.size,
    vehiculos: vehiculosValidos.size,
    porProcedencia: {
      G: (dtc.codigos || []).filter((d) => d.procedencia === "G").length,
      E: (dtc.codigos || []).filter((d) => d.procedencia === "E").length,
      C: (dtc.codigos || []).filter((d) => d.procedencia === "C").length,
    },
  };

  if (resumen.dtc !== 38) avisos.push(`Se esperaban 38 DTC y hay ${resumen.dtc}`);
  if (resumen.pids !== 20) avisos.push(`Se esperaban 20 PIDs y hay ${resumen.pids}`);
  if (resumen.vehiculos !== 8) avisos.push(`Se esperaban 8 vehículos y hay ${resumen.vehiculos}`);

  return { errores, avisos, resumen };
}
