# PROMPT MAESTRO · Didaktikos v3.4.0 · Corrección UTF-8/Mojibake en MariaDB + 20 Simuladores de Casos Reales (`CP-01`–`CP-20`)

> **Versión:** 2.0 (mejorado con Conocimiento Acumulado `G14` v2.35, `FS-001`–`FS-053` y auditoría del paquete v3.3.0) · **Fecha:** 2027-01-01
> **Ejecutar en:** sesión SSH / Remote SSH dentro del servidor Linux de producción (`https://www.didaktikos.com.mx`).
> **Ubicación de este paquete:** `/var/www/simulador/Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/`
> **Base del repositorio verificada:** commit `022df27` (`v3.3.0 + arduino-cli v1.6.1 AVR real`).
> **Documentos complementarios obligatorios (en esta misma carpeta):**
> - [`ANALISIS_RECURSOS_PROMPT_ANTERIOR.md`](ANALISIS_RECURSOS_PROMPT_ANTERIOR.md) — Auditoría completa de `Prompts servidor/` v3.3.0 (qué reutilizar, qué actualizar y qué evitar).
> - [`DIAGNOSTICO_UTF8_MOJIBAKE.md`](DIAGNOSTICO_UTF8_MOJIBAKE.md) — Evidencia forense de `FS-052` (`didÃ¡ctico` en los 51 artículos vía MariaDB).
> - [`ESPECIFICACION_SIMULADORES_CP01_CP20.md`](ESPECIFICACION_SIMULADORES_CP01_CP20.md) — Ficha técnica legible de los 20 simuladores.
> - [`CATALOGO_TECNICO_CP01_CP20.json`](CATALOGO_TECNICO_CP01_CP20.json) — Catálogo estructurado con rutas de imágenes verificadas (`missing=0`).
> - `scripts/audit-db-mojibake.py`, `scripts/audit-db-mojibake.sql`, `scripts/verify-cp-coverage.mjs`
> - `sql/15_migracion_iot_cp20_template.sql`
> - `nginx/CHECKLIST_NGINX_V34.md`

---

## Prompt listo para ejecutar en el servidor (copiar desde aquí)

````markdown
Actúa como **Arquitecto Principal Full-Stack, Ingeniero SRE/DevOps y Guardián de Seguridad** de **Didaktikos®** (`https://www.didaktikos.com.mx`).

Tu objetivo es ejecutar **Didaktikos v3.4.0** sobre `/var/www/simulador` (`$SRC`) y publicarlo atómicamente en `/var/www/didaktikos-prod` (`$PUB`) con **cero tiempo fuera de servicio**, cumplimiento estricto de `GEMINI.md` y aprovechando únicamente los recursos vigentes analizados en `Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/`.

### Alcance obligatorio (2 entregables mayores)

1. **Corrección integral de codificación UTF-8 / mojibake (`FS-052`):**
   - Eliminar el defecto visible `"Resumen didÃ¡ctico. Principios de mediciÃ³n en Sistemas Programables e IoT: selecciÃ³n de sensores, conversiÃ³n A/D, histÃ©resis y mando seguro de actuadores a partir de los casos CP-06, CP-13 y CP-14."` que afecta actualmente a **`51/51` artículos** (`154` campos JSON: `icon_emoji`, `title`, `didactic_summary`, `citations_json`; además de `markdown_body`) servidos desde MariaDB por `GET /api/v1/wiki/articles*`.
   - **Causa raíz confirmada:** los archivos fuente (`wiki/articles/*.md`, `wiki/wiki-data.js`, `$PUB`) y `api/lib/mariadb-client.mjs` (`UTF8MB4_UNICODE_CI = 224`) están **limpios**; la corrupción ocurrió porque `BDD Design/12_migracion_wiki_v3.sql` **no incluye `SET NAMES utf8mb4;`** y `dbq()` en el despliegue v3.3.0 ejecutó `mariadb -uroot simulador` **sin `--default-character-set=utf8mb4`**.
   - Corregir la causa raíz en `wiki/tools/sync-wiki-db.mjs` (y regenerar `12_migracion_wiki_v3.sql`), agregar `SET NAMES utf8mb4;` a las migraciones `07`, `08`, `09_migracion_modulo_profesor.sql`, `09_piloto_psicometrico.sql` y `10_diagnostico.sql`, auditar **todas** las tablas de datos y comentarios DDL de `simulador`, remediar sin pérdida de datos/emojis, y comprobar `0/51` artículos con mojibake en la API viva.

2. **Construcción e integración de 20 simuladores interactivos programables (`CP-01` a `CP-20`), homólogos al «Sistema de Tres Tanques Acoplados»:**
   - **Conservar intactos** `tres_tanques` y `multi_sensor` en `IoT/lab.html` y `api/lib/iot-routes.mjs` (retrocompatibilidad `8/8` con `tests/iot_validation.test.mjs`).
   - Implementar un **simulador propio, determinista y programable** para **cada uno** de los **20 casos reales (`CP-01`–`CP-20`)** siguiendo exactamente las firmas, físicas, fallas `fail-safe`, controles e imágenes verificadas en `Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/CATALOGO_TECNICO_CP01_CP20.json` y `ESPECIFICACION_SIMULADORES_CP01_CP20.md`.
   - Cada caso **debe** incluir su propia sección didáctica **«Cómo funciona el caso de estudio»** (problema real, arquitectura por bloques + los 3 diagramas verificados de `site/media/wiki/iot/`, sensores/actuadores, flujo dato→decisión→acción, hardware real vs núcleo AVR simulado, nota honesta para `POR_CONFIRMAR`/`EMBEBIDO_SIN_CONEXION`, límites/ética/privacidad, citas `[F###·p01]`, enlace al artículo wiki `#f42`–`#f50` y retos guiados para el alumno).
   - Cada caso debe permitir al alumno **editar y verificar código Arduino (`.ino` en C++ AVR) e interfaz Python (`.py`)** en el sandbox real del servidor (`arduino-cli` v1.6.1 `uno`/`mega`/`nano` + `g++` harness + `python3 -I`) **y** ejecutar una simulación determinista offline (`file://`, cero `eval()`, cero `new Function()`).

---

## Reglas Inquebrantables (Seguridad, Recursos, Stack y Gobernanza)

1. **Separación de rutas:** `$SRC` (`/var/www/simulador`) conserva fuente clara. `$WORK` (`/opt/didaktikos-obf`) compila/ofusca en staging nuevo (`staging_v34`). `$PUB` (`/var/www/didaktikos-prod`) publica solo cliente ofuscado. Jamás ofuscar in-place en `$SRC`.
2. **Restricciones reales del servidor (`Conocimiento_acumulado.md` §59.5):** `1` vCPU, `1962 MiB` RAM (swap `128 MiB` al 100 %), disco `15 GB` con **`3.4 GB` libres (`76 %`)**. Por ello:
   - **Prohibido** crear 20 proyectos Vite/React o duplicar las 138 imágenes de `site/media/wiki/iot/`.
   - Implementar los 20 simuladores como **módulos JS vanilla ligeros** (`IoT/sims/cp01-*.js`..`cp20-*.js`, `< 500 KB` totales) montados sobre `IoT/lab.html?case=CP-XX` (una sola página enriquecida o un único `IoT/caso.html` opcional).
   - Mantener `MAX_CONCURRENT_COMPILES = 1` y `iotCompileLimiter = new RateLimiter(8, 60_000)` en el backend.
   - Comprobar `df -h` antes de crear respaldos/staging; si el espacio libre baja de `2.0 GB`, rotar solo el staging viejo ya publicado (previa confirmación), nunca borrar el respaldo pre-v3.4.
3. **Stack obligatorio (`GEMINI.md`):** HTML5/CSS3/JS ES6+ vanilla en `IoT/` (cero React/CDNs/Google Fonts). Backend `node:http` puro en `api/` (cero Express/ORM).
4. **CSP y seguridad:**
   - `0` `<script>` inline, `0` `<style>` inline, `0` `style="..."`, `0` handlers `on*=`, `0` `eval()`/`new Function()` en cliente.
   - `0` `innerHTML` con datos de usuario o código del alumno (usar `createElement` + `textContent`).
   - Todo HTML/JS/CSS/SQL/Python nuevo lleva `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`.
   - Prohibido `Math.random()` en física o Live Data: usar siempre `mulberry32` sembrado y `dt` fijo (`0.25 s`).
   - Sandbox servidor: mantener `SAFE_ENV`, `FORBIDDEN_CPP_RE` (bloqueo `system`/`asm`/`#include` absoluto o `..`), `FORBIDDEN_PY_RE`, `python3 -I`, `MAX_CODE_BYTES = 32 KB`, `AVR_BOARDS` en lista blanca (`uno`, `mega`, `nano`), limpieza de `tmpDir` en `finally` y **lista blanca estricta** de `practiceId` (`Object.prototype.hasOwnProperty.call(...)` — jamás construir rutas con input del usuario).
   - **No usar `#include <WiFi.h>` / `<LoRa.h>` / `<RF24.h>`** en los sketches `.ino` base porque el servidor solo tiene `arduino:avr@1.8.8` (`uno`/`mega`/`nano`). Documentar con transparencia la equivalencia hacia ESP32 / LoRaWAN / RF24 / Raspberry Pi / STC-3028 en la sección «Cómo funciona».
5. **Credenciales y permisos:**
   - Jamás pasar contraseñas con `-p`; usar `MYSQL_PWD` interno dentro de `docker exec` (`FS-045`) y **SIEMPRE** `--default-character-set=utf8mb4`.
   - Git solo como `superUsuario` (nunca `sudo git`, `FS-039`).
   - Archivos `api/server.mjs` y `api/lib/*.mjs` (incluyendo el nuevo `api/lib/iot-cp-harnesses.mjs`) en `superUsuario:www-data` modo `640`.
6. **Recursos del prompt anterior (`Prompts servidor/` v3.3.0):**
   - **NO** reutilizar `sitio/api/lib/iot-routes.mjs` ni `sitio/api/server.mjs` (pre-`FS-051`). Parte **siempre** de `$SRC` actual (`022df27`).
   - **NO** reutilizar `ofuscacion/ofuscacion.config.mjs` del paquete v3.3.0; edita y copia desde `$SRC/tools/ofuscacion/`.
   - **NO** ejecutar `MANIFIESTO_IOT.sha256` (es de v3.3.0).
   - **Sí reutilizar:** `servidor/provision-iot-sandbox.sh` (solo si falta `arduino-cli`, ya instalado), `nginx/nginx-iot-security.conf.example` (ya activo), `obfuscate-client.mjs`, `smoke-obfuscated.mjs`, las 138 imágenes de `site/media/wiki/iot/` y los patrones de `14_migracion_iot.sql`.
7. **Evidencia y ética:**
   - No inventar datos ni citas; conservar niveles `POR_CONFIRMAR`/`EMBEBIDO_SIN_CONEXION` y confianza `A`/`B`/`C`.
   - En `CP-03` (MI FAV) y `CP-05` (Beat): advertencia explícita de uso exclusivamente educativo (NO médico / NO llama al 911 real) y datos/RFID anonimizados.
   - Antes de destacar fotos extraídas (`foto_caso`) fuera de la vista técnica del caso, revisar visualmente que no expongan rostros/marcas/PII (`Conocimiento_acumulado.md` §58.4). Los 3 diagramas generados (`img01_arquitectura`, `img02_flujo`, `img03_ruta`) ya están verificados (`missing=0`).
8. **i18n trilingüe (`es`/`en`/`zh`):** toda clave nueva en `site/js/site-i18n.js` debe existir con paridad exacta en los 3 idiomas (`localStorage.simulador_lang`, `sim:langchange`).
9. **Ofuscación y cobertura:** corregir el punto ciego de `.agents/skills/ofuscate/scripts/cobertura.mjs` (`FS-053`: añadir `"IoT"` a `CLIENT_ROOTS`), registrar los 20 `IoT/sims/cp*.js` + `IoT/cases/sim-registry.js` en `OBFUSCATE_ALLOWLIST`, y `IoT/cases/cp-catalog.js` en `EXCLUDE_FROM_OBFUSCATION`.
10. **Cierre obligatorio de gobernanza:** actualizar los 4 archivos de `Conocimiento acumulado/` (`Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md` con conteos recalculados, `fallas_y_soluciones.md` con `FS-052`/`FS-053`, y `logica.md`). Si existe la carpeta raíz paralela en Windows, sincronizar byte a byte.

---

## Plan de Implementación Detallado (P0 – P12)

### P0 · Pre-vuelo, espacio en disco y verificación del paquete v3.4.0
```bash
set -euo pipefail
SRC="/var/www/simulador"
PKG="$SRC/Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20"
WORK="/opt/didaktikos-obf"
PUB="/var/www/didaktikos-prod"
STAGE="$WORK/staging_v34"
DB_CONTAINER="$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador' | head -n1)"
dbq() {
  docker exec -i "$DB_CONTAINER" sh -c \
    'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb --default-character-set=utf8mb4 -uroot simulador'
}

df -h / /var /opt /root
free -m
systemctl is-active didaktikos-api.service nginx
command -v g++ python3 arduino-cli node
arduino-cli version  # esperado: 1.6.1
cd "$PKG" && sha256sum -c MANIFIESTO_V34_PROMPT.sha256
```
- **Puerta P0:** `sha256sum -c` en `OK` (o solo CRLF/LF con `REAL_DIFF=0`, `FS-036`), espacio libre ≥ `2.0 GB`, `arduino-cli` `1.6.1` y servicios activos.

### P1 · Respaldo atómico UTF-8 (`FS-045`, `FS-052`)
```bash
TS="$(date +%Y%m%d_%H%M%S)"
BACKUP="/root/backups/didaktikos_v34_${TS}"
sudo install -d -m 700 "$BACKUP"

docker exec "$DB_CONTAINER" sh -c \
  'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb-dump -uroot --default-character-set=utf8mb4 --single-transaction --routines --triggers simulador' \
  | sudo tee "$BACKUP/simulador_pre_v34.sql" >/dev/null
sudo tail -n 3 "$BACKUP/simulador_pre_v34.sql" | grep -q "Dump completed"

sudo tar -czf "$BACKUP/pub_pre_v34.tgz" -C "$PUB" .
sudo tar -czf "$BACKUP/src_pre_v34.tgz" --exclude='./.git' --exclude='./_backups' --exclude='./*/node_modules' -C "$SRC" .
sudo tar -czf "$BACKUP/obf_cfg_pre_v34.tgz" -C "$WORK" obf-tools/ofuscacion.config.mjs obf-tools/obfuscate-client.mjs obf-tools/smoke-obfuscated.mjs
du -sh "$BACKUP"
```
- **Puerta P1:** `simulador_pre_v34.sql` contiene `Dump completed` y existen todos los archivos en `$BACKUP`.

### P2 · Auditoría completa de mojibake en MariaDB (antes de tocar datos)
```bash
cd "$SRC"
python3 "$PKG/scripts/audit-db-mojibake.py" --container "$DB_CONTAINER" | tee "$BACKUP/mojibake_pre.txt" || true
dbq < "$PKG/scripts/audit-db-mojibake.sql" | tee "$BACKUP/mojibake_sql_pre.txt"
curl -sS http://127.0.0.1:4000/api/v1/wiki/articles | python3 "$PKG/scripts/audit-db-mojibake.py" --check-json-stdin || true
```
- Documenta exactamente qué tablas/columnas además de `wiki_article_versions` resultan afectadas (incluyendo comentarios `TABLE_COMMENT`/`COLUMN_COMMENT`).

### P3 · Corrección definitiva de UTF-8 / mojibake (`FS-052`)
1. **Generador Wiki (`wiki/tools/sync-wiki-db.mjs`):**
   - Agregar `"SET NAMES utf8mb4;"` y `"SET CHARACTER SET utf8mb4;"` al encabezado del SQL emitido en `--emit-sql`.
   - Actualizar comentario obsoleto (`41 artículos ... 22 animaciones` → calcular dinámicamente `${items.length}` artículos y total real de animaciones).
   - En `--apply`, ejecutar `await tx.query("SET NAMES utf8mb4");` al abrir la transacción.
   - Regenerar: `node wiki/tools/sync-wiki-db.mjs --emit-sql` y confirmar que `head -n 10 "BDD Design/12_migracion_wiki_v3.sql"` incluye `SET NAMES utf8mb4;` y `0` mojibake en el archivo.
2. **Resto de migraciones SQL sin `SET NAMES utf8mb4;`:**
   - Añadir `SET NAMES utf8mb4;` (tras la cabecera SPDX) en:
     - `BDD Design/07_migracion_signup_y_progreso.sql`
     - `BDD Design/08_migracion_banco_v2.sql`
     - `BDD Design/09_migracion_modulo_profesor.sql`
     - `BDD Design/09_piloto_psicometrico.sql`
     - `BDD Design/10_diagnostico.sql`
   - Verificar que las 13 migraciones `02..14` (y la nueva `15`) declaran `SET NAMES utf8mb4`.
3. **Remediación de datos en MariaDB viva:**
   - Re-aplicar `12_migracion_wiki_v3.sql` con `dbq < "$SRC/BDD Design/12_migracion_wiki_v3.sql"` (idempotente vía `ON DUPLICATE KEY UPDATE`; reescribe los `51` artículos versión `3.3.0` desde los `.md` UTF-8 canónicos sin tocar emojis de 4 bytes).
   - Si P2 detectó mojibake en **otras** tablas de datos: re-importar primero desde su fuente canónica UTF-8 (`03`, `04`, `11`, `13`, `14`). Solo si no existe fuente canónica, reparar en transacción previa inspección `SELECT` y **excluyendo filas con caracteres de 4 bytes (`CHAR_LENGTH(col) != ...`)** para no destruir emojis.
   - **Opcional recomendado:** si `information_schema` mostró comentarios DDL corruptos (`36` coincidencias en `simulador_schema_actual.sql`), generar script de `ALTER TABLE ... COMMENT='...'` seguro o solo documentar su limpieza sin recrear tablas; luego actualizar el volcado solo-esquema con `mariadb-dump --default-character-set=utf8mb4 --no-data`.
4. **Puerta P3 (bloqueante):**
   ```bash
   curl -sS http://127.0.0.1:4000/api/v1/wiki/articles | python3 "$PKG/scripts/audit-db-mojibake.py" --check-json-stdin
   curl -sS http://127.0.0.1:4000/api/v1/wiki/articles/f42 | python3 -c '
   import sys,json
   a=json.load(sys.stdin)["article"]
   assert "Resumen didáctico." in a["markdown_body"], "falta didáctico limpio"
   assert "medición" in a["didactic_summary"], "falta medición limpia"
   assert "histéresis" in a["didactic_summary"], "falta histéresis limpia"
   assert "Ã" not in a["markdown_body"] and "Â·" not in a["markdown_body"], "aún hay mojibake"
   print("OK f42 UTF-8 limpio")
   '
   python3 "$PKG/scripts/audit-db-mojibake.py" --container "$DB_CONTAINER"  # 0 columnas de datos afectadas
   ```

### P4 · Arquitectura modular de los 20 Simuladores (`CP-01`–`CP-20`)

Estructura exacta de archivos nuevos y actualizados en `$SRC` (preservando `tres_tanques` y `multi_sensor`):

```text
IoT/
  lab.html                         # (Actualizar) Enrutado ?case=CP-01..CP-20 + ?practice=tres_tanques|multi_sensor,
                                   # selector de placa AVR (uno/mega/nano), sección «Cómo funciona el caso de estudio»,
                                   # sliders dinámicos, reset/step/speed, buscador/filtro por dominio y nivel IoT.
  iot-lab.css                      # (Actualizar) Tokens --ddk-*, responsive, accesible, tema claro/oscuro.
  iot-lab.js                       # (Actualizar) Orquestador CSP-safe (0 innerHTML con input, createElement/textContent).
  iot-physics.js                   # (Conservar) mulberry32 + Tres Tanques + Multi-Sensor (retrocompat).
  iot-data.js                      # (Conservar) Payload base existente.
  cases/
    cp-catalog.js                  # (Nuevo · DATOS PUROS · EXCLUDE_FROM_OBFUSCATION) Ficha completa de CP-01..CP-20
                                   # (metadatos, cómo funciona, diagramas, citas, retos, plantillas .ino/.py).
    sim-registry.js                # (Nuevo · ALLOWLIST) Registro window.IOT_CASE_REGISTRY (y CJS module.exports
                                   # para pruebas Node) con lista blanca estricta de los 20 simuladores.
  sims/
    cp01-grow-advisor.js           # (Nuevo · ALLOWLIST) Física determinista + SVG dinámico + eval offline + fault
    cp02-incubeggs.js              # ... uno distinto por cada caso según ESPECIFICACION_SIMULADORES_CP01_CP20.md
    cp03-mi-fav.js
    cp04-tlallinnova.js
    cp05-beat.js
    cp06-nomsense.js
    cp07-sensorvital.js
    cp08-veldron.js
    cp09-aqua-sense.js
    cp10-ictiomind.js
    cp11-sigri.js
    cp12-access.js
    cp13-bicipremium.js
    cp14-cyclotime.js
    cp15-bambu-tecnohouse.js
    cp16-incubadora-iotec.js
    cp17-contador-biblioteca.js
    cp18-riego-invernadero.js
    cp19-sagrado-agave.js
    cp20-techguard.js
api/lib/
  iot-cp-harnesses.mjs             # (Nuevo · superUsuario:www-data 640) Mapa estricto cp01..cp20 de:
                                   # buildAvrSketch, buildCppHarness, samplePythonLine, pythonFn,
                                   # checkPythonOutput, criteriaDefs y fallbackSim determinista.
  iot-routes.mjs                   # (Actualizar · superUsuario:www-data 640) Despachar tres_tanques,
                                   # multi_sensor y cp01..cp20 por whitelist; rechazar ID desconocido con 400.
```

**Contrato obligatorio de cada módulo `IoT/sims/cpXX-*.js`:**
- IIFE compatible navegador (`window.IOT_CASE_REGISTRY.register(...)`) **y** CommonJS (`module.exports`) para pruebas unitarias en Node.
- Exporta:
  1. `id` (`"CP-XX"`), `practiceId` (`"cpXX"`), `defaultBoard` (`"uno"|"mega"|"nano"`), `sliders` (mín. 2 controles interactivos).
  2. `simulate({ steps = 120, dt = 0.25, seed, injectFault, params, controlFn })` → `{ practice, trace, metrics }`, usando **solo `mulberry32`** (prohibido `Math.random()`).
  3. `defaultController(inp)` → solución de referencia determinista (siempre cumple todos los criterios y pasa `fault_safe`).
  4. `evaluateTrace(trace, metrics)` → arreglo `criteriaResults` con `{ id, label, passed }`.
  5. `mountSvg(container)` + `renderFrame(container, frame, refs)` usando `document.createElementNS("http://www.w3.org/2000/svg", ...)` (cero HTML crudo, 100 % CSP-safe) y paleta Didaktikos (`#1A132B`, `#281D42`, `#7CDBD5`, `#02C8A7`, `#F9BE02`, `#F53240`, `#22C55E`).
- **Secuencia recomendada de implementación por lotes (para validar en cada etapa):**
  - **Lote A (Infraestructura + `CP-01`..`CP-05`):** crear `cp-catalog.js`, `sim-registry.js`, `iot-cp-harnesses.mjs`, actualizar `lab.html`/`iot-lab.js`/`iot-lab.css` y `iot-routes.mjs`. Validar con `CP-01`–`CP-05` (Agro + Wearables/Ética).
  - **Lote B (`CP-06`..`CP-10`):** Ambiente NOM, IIoT Mina/Dron y Acuicultura (`Aqua-sense` reutiliza/extiende la dinámica hidráulica de `3Tanques.ino` acoplada a DO/pH/T°).
  - **Lote C (`CP-11`..`CP-15`):** Seguridad Incendios, Kiosko Access, Movilidad Bici (`Hall`/odómetro) y Domótica (`Bambú` con filtro Kalman 1D + puente H + RF24).
  - **Lote D (`CP-16`..`CP-20`):** Bandeja `IoTec` (STC-3028 + finales de carrera), Barrera cuadratura biblioteca, Riego solar autónomo, Proceso IIoT `Sagrado Agave` (PDCA) y `TechGuard` (baseline impacto cristal).

**Requisito de la sección «Cómo funciona el caso de estudio» (en `IoT/lab.html` para los 20 casos):**
- Pestañas o acordeón accesible (`aria-expanded`, sin handlers inline):
  1. **Resumen y problema real:** origen, año, nivel IoT (`IOT_CONECTADO` / `EMBEBIDO_SIN_CONEXION` / `POR_CONFIRMAR`), confianza (`A`/`B`/`C`) y cita `[F###·p01]`.
  2. **Arquitectura y diagramas:** galería con los 3 diagramas verificados (`img01_arquitectura`, `img02_flujo`, `img03_ruta`) desde `../site/media/wiki/iot/` (con `alt` descriptivo, `loading="lazy"`, y lightbox CSP-safe reutilizando patrón de `wiki/wiki.js`). Fotos fuente (`foto_caso`) marcadas claramente y ocultas hasta revisión humana si `flags` no está vacío.
  3. **Sensores, actuadores y flujo dato→decisión→acción:** tabla generada dinámicamente con `createElement`/`textContent`.
  4. **Hardware real vs simulación AVR:** explica explícitamente qué corre en `uno`/`mega`/`nano` con `arduino-cli` y qué componentes externos (ESP32, LoRaWAN, RF24, Raspberry Pi, STC-3028) se abstraen.
  5. **Ética, seguridad `fail-safe` y límites:** incluye advertencias médicas/MINA/ATEX/privacidad LFPDPPP según el caso.
  6. **Retos para el estudiante + enlace al Wiki:** botón directo a `../wiki/index.html#<wikiAnchor>` y botones *Cargar plantilla inicial*, *Restaurar* y *Ver solución de referencia* (opcionalmente con confirmación para no arruinar el reto).

**Integración de navegación (sin romper enlaces):**
- En `IoT/lab.html`, hacer clickeables las 20 tarjetas de `iot_cases_grid` (con filtros por módulo `AGRO`, `SENS`, `MCU`, `CONECT`, `WEAR`, `IND`, `DOMOTICA`, `ETICA` y por nivel `IOT_CONECTADO` / `EMBEBIDO_SIN_CONEXION` / `POR_CONFIRMAR`) para cargar `?case=CP-XX` via `history.replaceState` y hacer scroll suave al laboratorio.
- En `hub.html` y `iot.html`, actualizar descripción/enlace (`iot_live_notice`, `demo_iot_lab_desc`) en `site/js/site-i18n.js` (`es`/`en`/`zh`) para anunciar los 20 simuladores `CP-01`–`CP-20`.
- En `wiki/articles/42..51` (opcional no destructivo): añadir enlaces directos `../IoT/lab.html?case=CP-XX` junto a cada caso ancla, regenerando `wiki-data.js` y `12_migracion_wiki_v3.sql` (ya con `SET NAMES utf8mb4;`).

### P5 · Backend sandbox para los 20 casos (`api/lib/iot-cp-harnesses.mjs` + `iot-routes.mjs`)
- Whitelist estricta: `tres_tanques`, `multi_sensor`, `cp01`..`cp20`. Cualquier otro `practiceId` responde `400 { ok: false, error: "invalid_practice_id" }`.
- Cada harness implementa un `main()` en C++17 (`-O1 -fno-exceptions`, `timeout 8 s` compilación, `2 s` ejecución) que simula `120` pasos deterministas con las mismas ecuaciones que su par JS, verifica los `criteria` (incluyendo **inyección de falla obligatoria**) y emite JSON estricto + línea `META:...`.
- Cada harness incluye `buildAvrSketch(studentCode)` para compilar realmente en `arduino-cli` (`uno`/`mega`/`nano`, `--jobs 1 --no-color`, `SAFE_ENV`, `ARDUINO_CLI_CONFIG=/opt/arduino-cli/arduino-cli.yaml`) y devolver métricas reales `avrMetrics` (Flash/RAM).
- **Cuidar memoria y CPU:** no correr más de 1 compilación simultánea (`MAX_CONCURRENT_COMPILES = 1`). Probar un smoke real de compilación AVR con los 20 starters de referencia **antes** de publicar (ejecutando como `www-data` con `HOME=/nonexistent` para validar `ProtectHome=true`).
- Ajustar permisos:
  ```bash
  sudo chown superUsuario:www-data "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
  chmod 640 "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
  ```

### P6 · i18n trilingüe (`es`/`en`/`zh`) y cobertura de ofuscación (`FS-053`)
1. Añadir en `site/js/site-i18n.js` las claves nuevas de interfaz del laboratorio (`iot_tab_how`, `iot_board_label`, `iot_filter_all`, `iot_btn_reset`, `iot_btn_step`, `iot_btn_ref`, `iot_hw_note_label`, `iot_fault_label`, `iot_ethics_label`, etc.) en **los 3 idiomas** (`es`, `en`, `zh`).
2. Corregir `.agents/skills/ofuscate/scripts/cobertura.mjs`: agregar `"IoT"` a `CLIENT_ROOTS`.
3. Actualizar `tools/ofuscacion/ofuscacion.config.mjs`:
   - En `OBFUSCATE_ALLOWLIST` (Frente 8): añadir `"IoT/cases/sim-registry.js"` y los **20** archivos `"IoT/sims/cp01-grow-advisor.js"` .. `"IoT/sims/cp20-techguard.js"`.
   - En `EXCLUDE_FROM_OBFUSCATION`: añadir `"IoT/cases/cp-catalog.js"` (datos puros offline).

### P7 · Puertas de calidad en fuente clara (bloqueantes, ANTES de BD/publicación)
```bash
cd "$SRC"
node tools/verify-site.mjs                                             # 0 problemas
node .agents/skills/ofuscate/scripts/cobertura.mjs --src .             # 0 SIN COBERTURA (ahora incluye IoT/)
node "$PKG/scripts/verify-cp-coverage.mjs" --src .                     # 20/20 OK
node --test tests/iot_validation.test.mjs                              # 8/8 + nuevos tests CP-01..CP-20
node tests/battery_validation.test.mjs                                 # 48/48 OK
node --test web/eprix/tests/*.test.mjs                                 # 15/15 OK
sudo -u www-data env HOME=/nonexistent node --test tests/iot_cp20_avr.test.mjs  # 20/20 starters compilan en AVR
```

### P8 · Migración aditiva MariaDB (v3.4.0) y reinicio API
```bash
cp "$PKG/sql/15_migracion_iot_cp20_template.sql" "$SRC/BDD Design/15_migracion_iot_cp20.sql"
dbq < "$SRC/BDD Design/15_migracion_iot_cp20.sql"
sudo systemctl restart didaktikos-api.service
systemctl is-active didaktikos-api.service
curl -sS -o /dev/null -w '%{http_code}\n' -X POST http://127.0.0.1:4000/api/v1/iot/compile-verify  # 403 sin CSRF
curl -sS -o /dev/null -w '%{http_code}\n' -H 'X-Didaktikos-CSRF: 1' -X POST http://127.0.0.1:4000/api/v1/iot/compile-verify  # 401 sin sesión
```
*(Si se actualizaron `wiki/articles/42..51` con enlaces `?case=CP-XX`, ejecutar primero `node wiki/tools/build-wiki-data.mjs && node wiki/tools/sync-wiki-db.mjs --emit-sql` y re-aplicar `12_migracion_wiki_v3.sql` con `dbq`.)*

### P9 · Ofuscación aislada en `$WORK/staging_v34`
```bash
cp "$SRC/tools/ofuscacion/"{ofuscacion.config.mjs,obfuscate-client.mjs,smoke-obfuscated.mjs} "$WORK/obf-tools/"
rsync -a --delete --delete-excluded \
  --exclude='.git/' --exclude='_backups/' --exclude='api/' --exclude='BDD Design/' \
  --exclude='Conocimiento acumulado/' --exclude='Prompts servidor/' --exclude='.agents/' \
  --exclude='tools/' --exclude='tests/' --exclude='docs/' --exclude='wiki/tools/' \
  --exclude='hexapodo/src/' --exclude='hexapodo/tests/' --exclude='hexapodo/tools/' \
  --exclude='eval/data/' --exclude='SimuCANBus/src/' --exclude='escaner/src/' \
  --exclude='node_modules/' --include='LICENSE.md' \
  --exclude='*.md' --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' --exclude='*.sha256' \
  "$SRC/" "$STAGE/"
cp "$WORK/vite-builds/SimuCANBus/dist/assets/simucanbus.bundle.js" "$STAGE/SimuCANBus/dist/assets/"
cp "$WORK/vite-builds/escaner/dist/assets/escaner.bundle.js"       "$STAGE/escaner/dist/assets/"

cd "$WORK/obf-tools"
node obfuscate-client.mjs --src "$SRC" --out "$STAGE" --include-wiki-anims --apply \
  --report "$WORK/reports/obfuscation-v34-${TS}.json"
node smoke-obfuscated.mjs --dir "$STAGE"                               # 5/5 OK
```

### P10 · Publicación atómica hacia `$PUB` y verificación Nginx
```bash
rsync -rlt --no-o --no-g --delete --delete-excluded --delay-updates \
  --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' \
  --exclude='Prompts servidor/' --exclude='.agents/' --exclude='tools/' --exclude='tests/' \
  --exclude='docs/' --exclude='wiki/tools/' --exclude='hexapodo/src/' --exclude='hexapodo/tests/' \
  --exclude='hexapodo/tools/' --exclude='eval/data/' --include='LICENSE.md' \
  --exclude='*.md' --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' \
  "$STAGE/" "$PUB/"
node "$WORK/obf-tools/smoke-obfuscated.mjs" --dir "$PUB"               # 5/5 OK
sudo nginx -t && sudo systemctl reload nginx
```

### P11 · Puertas productivas HTTPS (criterios de aceptación)
```bash
# 1. Mojibake eliminado en la API pública (0/51)
curl -sS https://www.didaktikos.com.mx/api/v1/wiki/articles | python3 "$PKG/scripts/audit-db-mojibake.py" --check-json-stdin
curl -sS https://www.didaktikos.com.mx/api/v1/wiki/articles/f42 | grep -q "Resumen didáctico." && echo "OK f42"

# 2. Laboratorio y los 20 módulos servidos ofuscados con SPDX + CSP intacta
curl -fsSI https://www.didaktikos.com.mx/IoT/lab.html | grep -iE 'HTTP/|content-security-policy'
curl -sS https://www.didaktikos.com.mx/IoT/sims/cp01-grow-advisor.js | head -c 120
curl -sS https://www.didaktikos.com.mx/IoT/sims/cp20-techguard.js | head -c 120
curl -sS -o /dev/null -w '%{http_code}\n' "https://www.didaktikos.com.mx/IoT/cases/cp-catalog.js"   # 200
curl -sS -o /dev/null -w '%{http_code}\n' "https://www.didaktikos.com.mx/hexapodo/LICENSE.md"      # 200

# 3. Rutas internas bloqueadas (403)
curl -sS -o /dev/null -w '%{http_code}\n' "https://www.didaktikos.com.mx/Prompts%20servidor/v3.4_utf8_y_simuladores_cp01_cp20/PROMPT_SERVIDOR_V34_UTF8_Y_CP01_CP20.md"  # 403
curl -sS -o /dev/null -w '%{http_code}\n' "https://www.didaktikos.com.mx/api/lib/iot-cp-harnesses.mjs"  # 403
curl -sS -o /dev/null -w '%{http_code}\n' "https://www.didaktikos.com.mx/BDD%20Design/15_migracion_iot_cp20.sql"  # 403
```
**Checklist visual en navegador (o Playwright headless):** abrir `https://www.didaktikos.com.mx/wiki/index.html#f42` (confirmar cero `Ã`/`Â·`), abrir `IoT/lab.html?case=CP-01`, `CP-05`, `CP-09`, `CP-15`, `CP-20`, confirmar: sección «Cómo funciona», 3 diagramas cargados (`200`), SVG animado, sliders operativos, cambio ES/EN/ZH y temas claro/oscuro, y `0` errores de consola/CSP.

### P12 · Rollback inmediato y cierre de gobernanza
- **Si falla cualquier puerta en P8–P11:**
  ```bash
  RB="$(mktemp -d)"
  sudo tar -xzf "$BACKUP/pub_pre_v34.tgz" -C "$RB"
  sudo rsync -rlt --no-o --no-g --delete "$RB/" "$PUB/"
  sudo cat "$BACKUP/simulador_pre_v34.sql" | dbq
  sudo systemctl restart didaktikos-api.service
  sudo systemctl reload nginx
  rm -rf "$RB"
  ```
- **Al aprobar todas las puertas:**
  1. Actualizar **los 4 archivos de `Conocimiento acumulado/`** (`Conocimiento_acumulado.md` §60, `Conocimiento_acumulado_grafos.md` con conteos recalculados de `n_nodos`/`n_aristas`, `fallas_y_soluciones.md` con `FS-052` y `FS-053` verificadas, y `logica.md`) y sincronizar byte a byte con la carpeta raíz `Conocimiento acumulado/` en el entorno Windows.
  2. Regenerar `BDD Design/simulador_schema_actual.sql` (solo esquema, `--default-character-set=utf8mb4 --no-data`) si se limpiaron comentarios DDL.
  3. Confirmar `0` archivos propiedad de `root` en `/var/www/simulador` (`find "$SRC" -user root | wc -l` → `0`).
  4. Reportar métricas finales: `verify-site`, `cobertura`, `verify-cp-coverage` (`20/20`), `iot_validation` + `iot_cp20_avr` (`20/20`), `battery` (`48/48`), `eprix` (`15/15`), `smoke` (`5/5` staging y `$PUB`), `audit-db-mojibake` (`0`), espacio en disco remanente y evidencia HTTPS.
````
