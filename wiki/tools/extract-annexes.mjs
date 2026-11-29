/**
 * Extrae el Anexo A (cifras clave) y el Anexo B (glosario) del conocimiento
 * acumulado y los convierte en los artículos 11 y 12 del wiki.
 *
 * Uso:
 *   node Simulador/wiki/tools/extract-annexes.mjs "Conocimiento acumulado/Conocimiento_acumulado.md"
 *
 * Se ejecuta solo cuando cambie el documento fuente; los .md resultantes se
 * versionan para que el wiki siga siendo 100 % offline.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const articlesDir = path.resolve(here, "..", "articles");
const srcPath = process.argv[2] || path.resolve(here, "..", "..", "..", "Conocimiento acumulado", "Conocimiento_acumulado.md");

const raw = fs.readFileSync(srcPath, "utf8").replace(/\r\n?/g, "\n");
const lines = raw.split("\n");

function section(startHeading, endHeading) {
  const start = lines.findIndex((line) => line.trim() === startHeading);
  if (start === -1) throw new Error(`No se encontró: ${startHeading}`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].trim() === endHeading) { end = i; break; }
  }
  return lines.slice(start + 1, end);
}

function splitRow(line) {
  let value = line.trim();
  if (value.startsWith("|")) value = value.slice(1);
  if (value.endsWith("|")) value = value.slice(0, -1);
  return value.split("|").map((cell) => cell.trim());
}

function tableRows(block) {
  const rows = [];
  for (const line of block) {
    if (!line.trim().startsWith("|")) continue;
    const cells = splitRow(line);
    if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue;
    rows.push(cells);
  }
  return rows;
}

function dedupeHeader(rows, columns) {
  if (rows.length === 0) return rows;
  const first = rows[0].join("|").toLowerCase();
  if (columns.some((col) => first.includes(col.toLowerCase()))) return rows.slice(1);
  return rows;
}

function toTable(rows) {
  const body = rows.map((cells) => `| ${cells.join(" | ")} |`).join("\n");
  return body;
}

/* --------------------------------------------------------------- Anexo B */
const glossaryBlock = section("## Anexo B · Glosario esencial", "## Anexo C · Correspondencia con el sistema de grafos");
const glossaryRows = dedupeHeader(tableRows(glossaryBlock), ["término", "significado"]);
const glossary = `# 11 · Glosario esencial

> **Resumen didáctico.** El vocabulario mínimo para leer el corpus sin ambigüedades: siglas de arquitectura, magnitudes de batería, química de celdas y términos de seguridad de alta tensión. Si una sigla no está aquí, no se usa en el curso.

## Términos del curso

| Término | Significado |
| --- | --- |
${toTable(glossaryRows)}

## Cómo usarlo

- **Antes de un examen:** cubre la columna derecha y explica cada sigla en una frase.
- **Antes de un diagrama:** identifica si el término pertenece al vehículo (BEV, HEV, PDU), a la batería (SOC, C-rate, LFP) o a la seguridad (HVIL, MSD, LOTO).
- **Antes de una práctica:** verifica el equipo de protección y el vocabulario de la norma; confundir \`MSD\` con un fusible es un error de operación, no de nomenclatura.

Fuente: \`Conocimiento_acumulado.md\` §Anexo B.
`;

/* --------------------------------------------------------------- Anexo A */
const figuresBlock = section("## Anexo A · Cifras clave para consulta rápida", "## Anexo B · Glosario esencial");
const allFigureRows = dedupeHeader(tableRows(figuresBlock), ["tema", "cifra", "fuente"]);
// Solo se publican cifras con cita de diapositiva, notas o página. Las tres
// métricas de la capa de plataforma ([F42·§21]) se documentan en la landing.
const figureRows = allFigureRows.filter((row) => /\[F\d+·[snp]\d+\]/.test(row[2] || ""));
const omitted = allFigureRows.length - figureRows.length;
const figures = `# 12 · Cifras clave

> **Resumen didáctico.** La tabla de consulta rápida del curso: cada cifra con su fuente para poder auditarla. No sustituye al artículo del tema; sirve para verificar un dato antes de usarlo en una práctica, un examen o una diapositiva.

## Tabla de consulta rápida

| Tema | Cifra | Fuente |
| --- | --- | --- |
${toTable(figureRows)}

## Cómo leer la tabla

- **La columna Fuente no es decorativa.** Una cifra sin cita no se usa en el curso: \`[F#·s##]\` remite a una diapositiva, \`[F#·n##]\` a las notas del orador y \`[F#·p##]\` a una página del documento.
- **Distingue dato de inferencia.** Las cifras de mercado y de norma son datos; las autonomías calculadas (232 km, 208 km) son resultados de un ejercicio y dependen de sus supuestos.
- **No mezcles unidades.** Capacidad en Ah, energía en kWh, potencia en kW y régimen en C son magnitudes distintas: la tabla las separa para que no se confundan.
- **Tres métricas quedan fuera de esta tabla.** Las 16 combinaciones del E-Prix, el margen del ledger de energía y los siete casos de validación pertenecen a la capa de plataforma y se citan en el conocimiento acumulado con referencia interna a §21; se documentan en la sección **Plataforma** de la landing.

Fuente: \`Conocimiento_acumulado.md\` §Anexo A.
`;

fs.mkdirSync(articlesDir, { recursive: true });
fs.writeFileSync(path.join(articlesDir, "11-glosario.md"), glossary, "utf8");
fs.writeFileSync(path.join(articlesDir, "12-cifras-clave.md"), figures, "utf8");

console.log(`Glosario: ${glossaryRows.length} filas`);
console.log(`Cifras:   ${figureRows.length} filas (${omitted} sin cita de diapositiva omitidas)`);
console.log(`Escritos en ${articlesDir}`);
