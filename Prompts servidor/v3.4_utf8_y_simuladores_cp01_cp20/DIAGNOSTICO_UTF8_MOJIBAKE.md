# Diagnóstico Forense · Mojibake UTF-8 (`didÃ¡ctico`, `mediciÃ³n`, `histÃ©resis`)

> **ID de bitácora propuesto:** `FS-052` · **Severidad:** Alta (visible en Wiki y selector CMS del Hub para los 51 artículos) · **Fecha:** 2027-01-01.

## 1. Evidencia empírica confirmada (solo lectura)

| Capa verificada | Resultado observado | Veredicto |
|---|---|---|
| Fuente clara `/var/www/simulador/wiki/articles/42-iot-sensado-y-actuacion.md` | `> **Resumen didáctico.** Principios de medición en Sistemas Programables e IoT: selección de sensores, conversión A/D, histéresis y mando seguro de actuadores a partir de los casos CP-06, CP-13 y CP-14.` | **LIMPIO (UTF-8 válido)** |
| Payload offline `/var/www/simulador/wiki/wiki-data.js` | Cero secuencias mojibake en `f42` (ni en `wiki/index.html` offline) | **LIMPIO (UTF-8 válido)** |
| Producción `/var/www/didaktikos-prod/` (`.html`, `.js`, `.css`, `.json`, `.txt`, `.xml`) | `0` coincidencias de mojibake en todo el árbol estático | **LIMPIO (UTF-8 válido)** |
| Archivo SQL `/var/www/simulador/BDD Design/12_migracion_wiki_v3.sql` | `Principios de medición ... histéresis` en UTF-8 limpio, **PERO sin `SET NAMES utf8mb4;` al inicio** | **CAUSA RAÍZ #1** |
| Helper `dbq()` en `Prompts servidor/PROMPT_SERVIDOR_IOT.md` | `docker exec -i "$DB_CONTAINER" sh -c 'MYSQL_PWD=... exec mariadb -uroot simulador'` **sin `--default-character-set=utf8mb4`** | **CAUSA RAÍZ #2** |
| API viva `GET http://127.0.0.1:4000/api/v1/wiki/articles` | **`51` artículos totales · `154` campos JSON con doble codificación** (`icon_emoji` —ej. `'âš¡'`—, `title`, `didactic_summary` y `citations_json` —ej. `'[F1Â·s04]'`—; `100/102` campos `title`/`didactic_summary`, donde los 2 sin marca —`f31` y `f35` `didactic_summary`— solo carecen de tildes/ñ/·). | **CORRUPTO EN MARIADB** |
| API viva `GET http://127.0.0.1:4000/api/v1/wiki/articles/f42` | `markdown_body`: `# IoT Â· Sensado, acondicionamiento y actuaciÃ³n\n\n> **Resumen didÃ¡ctico.** Principios de mediciÃ³n ...` | **CORRUPTO EN MARIADB** |
| API viva `GET http://127.0.0.1:4000/api/v1/areas` (`13_migracion_areas_landing.sql`, sí tiene `SET NAMES utf8mb4;`) | `"Diseño CAD y Modelado 3D"`, `"Robótica Educativa y Móvil"`, `"IoT · Internet de las Cosas"` (`0` mojibake) | **LIMPIO (prueba de control)** |
| Cliente Node `api/lib/mariadb-client.mjs` | Handshake envía `UTF8MB4_UNICODE_CI = 224` y `server.mjs` envía `Content-Type: application/json; charset=utf-8` | **LIMPIO** |
| Comentarios DDL en `BDD Design/simulador_schema_actual.sql` | `22` líneas / `36` coincidencias mojibake en `COMMENT='...'` (ej. `AsignaciÃ³n`, `inscripciÃ³n`, `mÃ³dulo`, `0.0000â€“1.0000`) | **CORRUPCIÓN PREVIA EN COMENTARIOS DDL** |

## 2. Mecanismo exacto de la falla (doble codificación UTF-8 → Latin-1 → UTF-8)

Comprobación hexadecimal reproducida en Python:
- Texto correcto UTF-8 (`didáctico`): `64 69 64 c3 a1 63 74 69 63 6f`
- Interpretado erróneamente como `latin1` por el cliente `mariadb` (sin `SET NAMES utf8mb4;` ni `--default-character-set=utf8mb4`) y re-codificado a UTF-8 por el servidor MariaDB (`utf8mb4`): `64 69 64 c3 83 c2 a1 63 74 69 63 6f` → **`didÃ¡ctico`**.
- **Por qué el usuario lo vio en el navegador:** `wiki/wiki.js` (líneas 286–295) pinta primero `wiki-data.js` (limpio) y luego, bajo origen HTTP, hace `GET /api/v1/wiki/articles/:code` y **sobreescribe** `#wiki_content` con `res.data.article.markdown_body` proveniente de MariaDB. Por eso el usuario ve brevemente texto bien o directamente el texto corrupto de la base de datos. El mismo problema afecta el selector desplegable de artículos CMS en `site/js/hub-dashboard.js` (`rp.wikiArticlesMeta`).

## 3. Auditoría de `SET NAMES utf8mb4;` en todas las migraciones SQL

| Archivo en `BDD Design/` | ¿Declara `SET NAMES utf8mb4`? | Acción en v3.4.0 |
|---|---|---|
| `02_ddl_schema_didaktikos_mariadb.sql` | Sí | Mantener |
| `03_inserts_catalogos.sql` | Sí | Mantener |
| `04_inserts_datos_congruentes.sql` | Sí | Mantener |
| `05_queries_verificacion.sql` | Sí | Mantener |
| `07_migracion_signup_y_progreso.sql` | **NO** | Agregar `SET NAMES utf8mb4;` |
| `08_migracion_banco_v2.sql` | **NO** | Agregar `SET NAMES utf8mb4;` |
| `09_migracion_modulo_profesor.sql` | **NO** | Agregar `SET NAMES utf8mb4;` |
| `09_piloto_psicometrico.sql` | **NO** | Agregar `SET NAMES utf8mb4;` |
| `10_diagnostico.sql` | **NO** (solo `DEFAULT CHARSET` en `CREATE TABLE`) | Agregar `SET NAMES utf8mb4;` |
| `11_escaner_obd.sql` | Sí | Mantener |
| `12_migracion_wiki_v3.sql` | **NO** | Corregir en `wiki/tools/sync-wiki-db.mjs` y regenerar con `--emit-sql` |
| `13_migracion_areas_landing.sql` | Sí | Mantener |
| `14_migracion_iot.sql` | Sí | Mantener |

## 4. Plan de remediación seguro (sin pérdida de datos)

1. **Respaldo previo obligatorio:** ejecutar `mariadb-dump --default-character-set=utf8mb4 --single-transaction --routines --triggers simulador` hacia `/root/backups/` (`MYSQL_PWD` interno, sin `-p`).
2. **Auditoría total en BD (solo lectura):** ejecutar `scripts/audit-db-mojibake.py` para detectar si **otras tablas además de `wiki_article_versions`** (ej. `sim_catalog`, `eval_questions`, `diag_faults`, `achievements`, `feature_flags`, `pilot_*`, `users`/`user_profiles`) tienen texto doblemente codificado o comentarios `COMMENT` corruptos.
3. **Corrección en origen (código):**
   - En `wiki/tools/sync-wiki-db.mjs`: emitir `SET NAMES utf8mb4;` al inicio del archivo SQL generado, actualizar comentario obsoleto (`51 artículos` / `29 animaciones`), y opcionalmente emitir `SET NAMES utf8mb4;` al inicio de `pool.withTransaction` en `--apply`.
   - Agregar `SET NAMES utf8mb4;` en los encabezados de `07`, `08`, `09_migracion_modulo_profesor.sql`, `09_piloto_psicometrico.sql` y `10_diagnostico.sql` (para futuras instalaciones limpias).
   - Estandarizar `dbq()` en todos los prompts/scripts de servidor con: `mariadb --default-character-set=utf8mb4 -uroot simulador`.
4. **Remediación en MariaDB viva:**
   - Para `wiki_article_versions` versión `3.3.0`: **re-aplicar `12_migracion_wiki_v3.sql` regenerado** (idempotente vía `ON DUPLICATE KEY UPDATE`, restaura exactamente desde los `.md` UTF-8 canónicos sin riesgo de corromper emojis de 4 bytes!).
   - Para cualquier **otra** tabla con mojibake detectada por `audit-db-mojibake.py`: preferir re-importar desde su fuente canónica UTF-8 (`03`, `04`, `11`, `14`, etc.). Solo si no existe fuente canónica, reparar fila por fila validando round-trip exacto (`CAST(CONVERT(BINARY CONVERT(col USING latin1) USING utf8mb4) AS CHAR)`) en transacción con backup y comparación previa `SELECT old, new`. **Cuidado con emojis (`⚡`, `📡`, `🔌`)**: nunca aplicar `CONVERT(... USING latin1)` a columnas con caracteres de 4 bytes (`mb4`) que no estén doblemente codificados, porque los reemplaza por `?`!
5. **Verificación post-corrección:**
   - Re-ejecutar `scripts/audit-db-mojibake.py` → `0` filas corruptas en tablas de contenido (`wiki_article_versions`, `wiki_articles`, `sim_catalog`, `subject_areas`, etc.).
   - Verificar `GET /api/v1/wiki/articles` → `0/51` artículos con `Ã`, `Â·`, `â€`.
   - Verificar `GET /api/v1/wiki/articles/f42` → contiene literalmente `Resumen didáctico.` y `medición` y `conversión` e `histéresis`.
   - Regenerar `BDD Design/simulador_schema_actual.sql` (sin datos) con `mariadb-dump --default-character-set=utf8mb4 --no-data` si se limpian comentarios DDL.
   - Nota adicional: las coincidencias de `â€` / `Ã¡` en `.agents/skills/didaktikos-i18n-y-qa/SKILL.md` (línea 30) y `Conocimiento acumulado/fallas_y_soluciones.md` (`FS-021`) son **citas documentales intencionales** de ejemplos de mojibake, no corrupción real.
