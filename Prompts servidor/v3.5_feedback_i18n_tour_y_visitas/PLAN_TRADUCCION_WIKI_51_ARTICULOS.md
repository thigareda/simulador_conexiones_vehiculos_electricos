# Plan de Traducción Trilingüe del Wiki (`51` Artículos · `es` → `en` & `zh`) · Didaktikos v3.5.0

> **Fecha:** 2027-01-02 · **Decisión confirmada:** Traducir los **51 artículos** del Wiki preservando exactitud técnica, **100 % de citas `[F#·s/n/p#]`**, rutas de imágenes y bloques `:::anim`, manteniendo el sitio lo más ligero posible (**sin descargas ni librerías externas**).

## 1. Inventario exacto verificado (`wiki/articles/*.md`)

| Lote | Artículos | Cantidad | Palabras (ES) | Prioridad |
|---|---|---:|---:|---|
| **Lote 1 · IoT y Sistemas Programables** | `f42`–`f51` | 10 | 5 758 | **Alta** (acompaña `CP-01`–`CP-20` y `IoT/lab.html`) |
| **Lote 2 · Glosario y referencia EV** | `f11`, `f12`, `f27`, `f29` | 4 | *(incluido abajo)* | **Alta** (`f11` fija terminología oficial `en`/`zh` para todo el curso) |
| **Lote 3 · Robótica Móvil (Hexápodo CNN)** | `f30`–`f41` | 12 | 15 898 | **Media** (alineado a `hexapodo/src/i18n.js`) |
| **Lote 4 · Electromovilidad (NEV/BMS/CAN/OBD)** | `f01`–`f10`, `f13`–`f26`, `f28` | 29 | 25 315 | **Media** (alineado a `web/js/i18n.js`, `escaner/i18n.ts`, `SimuCANBus/translations.ts`) |
| **Total verificado en disco** | **`f01`–`f51`** | **51** | **46 971** | **`295 KB` MD · `1 171` citas · `29` `:::anim`** |

## 2. Arquitectura ultra-ligera (carga diferida, `0 KB` extra en español)

1. **Fuentes Markdown versionadas por idioma:**
   - `wiki/articles/*.md` → español canónico (**NO modificar** estructura de citas ni rutas).
   - `wiki/articles/en/*.md` → traducción inglesa (mismo nombre de archivo `01-conceptos-contexto.md` .. `51-iot-negocio-prototipado-casos.md`).
   - `wiki/articles/zh/*.md` → traducción chino simplificado (`普通话`, mismo nombre de archivo).
   - *Nota de enlaces relativos dentro de `en/` y `zh/`*: usar rutas **`../../site/media/wiki/...`** (o normalizar en `build-wiki-data.mjs` a `../site/media/wiki/...` para coincidir 1:1 con `wiki/index.html`). **Preferir normalizar a `../site/media/wiki/...` dentro del payload generado** y validar con script.
2. **Payloads offline (`file://`) separados por idioma (carga perezosa):**
   - `wiki/wiki-data.js` → `es` (sin cambios, ~`294 KB`).
   - `wiki/wiki-data-en.js` → `window.WIKI_ARTICLES_EN` (~`275 KB`, cargado **solo** cuando el usuario selecciona `EN`).
   - `wiki/wiki-data-zh.js` → `window.WIKI_ARTICLES_ZH` (~`240 KB`, cargado **solo** cuando el usuario selecciona `中文`).
   - Actualizar `wiki/tools/build-wiki-data.mjs` con bandera `--lang es|en|zh|all` (y excluir `wiki-data-en.js` / `wiki-data-zh.js` de `OBFUSCATE_ALLOWLIST` en `tools/ofuscacion/ofuscacion.config.mjs`, añadiéndolos a `EXCLUDE_FROM_OBFUSCATION` igual que `wiki/wiki-data.js`!).
   - *Cero impacto inicial:* los usuarios en español siguen descargando exactamente los mismos `294 KB`.
   - En `wiki/wiki.js`, al cambiar idioma (`sim:langchange`), cargar dinámicamente (`<script src="wiki-data-en.js">` bajo CSP `'self'`, sin `fetch()`) el payload faltante y re-renderizar el artículo activo; si falla o falta un artículo, degradar de forma transparente al español canónico con un aviso discreto (`wiki_lang_fallback`).
3. **Base de datos MariaDB (CERO cambios DDL necesarios):**
   - `wiki_article_versions` **ya tiene** `lang_code ENUM('es','en','zh')` y `UNIQUE KEY uq_wiki_ver_art_lang_label (wiki_article_id, lang_code, version_label)` (`153` filas totales para `51 × 3`).
   - Actualizar `wiki/tools/sync-wiki-db.mjs` para leer `es`/`en`/`zh` y emitir `BDD Design/17_migracion_wiki_i18n.sql` **con `SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; SET CHARACTER SET utf8mb4;`** (`FS-052`).
   - **Corregir bug actual en `api/server.mjs` (líneas 1200–1240):** `GET /api/v1/wiki/articles?lang=` hoy devuelve `requestedLang` pero ignora `lang` en SQL; y `GET /api/v1/wiki/articles/:code` ni siquiera lee `?lang=`. Actualizar ambas consultas para validar `lang ∈ {'es','en','zh'}` por lista blanca, buscar la última versión `published` para `lang_code = ?`, y usar `COALESCE` hacia `wa.published_version_id` (`es`) devolviendo `isFallback: boolean`.

## 3. Reglas invariantes de fidelidad técnica (NO negociables)

1. **Bloqueo de citas (`[F#·s##]`, `[F#·n##]`, `[F#·p##]`):** el multiconjunto de citas en `en` y `zh` debe ser **idéntico** al del archivo `es` original (`0` citas inventadas, `0` omitidas, `0` renumeradas).
2. **Bloqueo de cifras, fórmulas y unidades:** conservar exactos los valores numéricos (`95S2P`, `351,5 V`, `232 km`, `dt = 1/120 s`, `CP-01..CP-20`, `NOM-*`, `CLTC`/`WLTC`/`NEDC`).
3. **Bloqueo de sintaxis interactiva y bloques de código:**
   - Líneas `:::anim <id> "<título traducido>"`: el `<id>` **no cambia**; solo se traduce el título entre comillas.
   - Rutas `![](../site/media/wiki/...)`: **no cambian**; solo se traducen `alt` y texto de pie de figura (`title`).
   - Bloques ```` ```cpp ````, ```` ```python ````, ```` ```sql ````: preservar identificadores/sintaxis ejecutables (solo traducir comentarios si no alteran pruebas).
4. **Glosario canónico primero (`f11`):** traducir y aprobar `f11` primero para fijar equivalencias consistentes (`NEV`, `BEV`, `PHEV`, `EREV`, `FCEV`, `BMS`, `PDU`, `OBC`, `VCU`, `MCU`, `HVAC`, `CPG`, `CNN`, `AMEF/FMEA`, `DTC`, `histéresis`/`hysteresis`/`迟滞`, etc.).
5. **Revisión editorial antes de publicar:** marcar `editorial_status = 'in_review'` para borradores asistidos y promover a `'published'` (por `usuario_mayor` o `admin_global`) solo tras pasar `verify-wiki-i18n.mjs` y muestreo humano técnico.
6. **UTF-8 estricto sin BOM:** todos los `.md`, `.js` y `.sql` en UTF-8 sin BOM (sin PowerShell `Get-Content | Set-Content`, `FS-021`).

## 4. Puerta automatizada `tools/verify-wiki-i18n.mjs` (bloqueante por lote)

Debe comprobar para cada par `(fXX, lang ∈ {en, zh})`:
- Existe archivo y empieza por `# ` (`H1`) y `> **...**` (resumen didáctico).
- Exactamente el mismo conjunto ordenado de citas `[F#·[snp]#]` que `es`.
- Exactamente los mismos IDs `:::anim <id>` y las mismas URLs de imagen `../site/media/wiki/...` que `es`.
- `0` secuencias mojibake (`Ã`, `Â·`, `â€`) y `0` BOM.
- Paridad de `lang='en'` y `lang='zh'` en `GET /api/v1/wiki/articles?lang=...` (`51/51` publicados, `isFallback=false`).
- En `zh`: presencia verificada de caracteres CJK (`[\u4e00-\u9fff]`) en título, resumen y cuerpo (evita copias sin traducir).
- En `en`: ratio de stopwords inglesas / ausencia de acentos españoles huérfanos fuera de nombres propios/citas.

## 5. Ejecución gradual por lotes (sin bloquear el lanzamiento de v3.5.0)

| Fase | Entregable | Criterio de salida |
|---|---|---|
| **T0** | Infraestructura (`build-wiki-data.mjs --lang`, `sync-wiki-db.mjs`, `api/server.mjs ?lang=`, `wiki/wiki.js` lazy loader, `EXCLUDE_FROM_OBFUSCATION`, `tools/verify-wiki-i18n.mjs`) | Funciona `es` (`0` regresiones) y `en`/`zh` degradan limpiamente a `es` con aviso |
| **T1** | Lote `f11` + `f42`–`f51` (IoT, 11 artículos) | `verify-wiki-i18n.mjs` OK + `11/11` `en`/`zh` en MariaDB (`SET NAMES utf8mb4;`) |
| **T2** | Lote `f30`–`f41` (Robótica Móvil, 12 artículos) | `verify-wiki-i18n.mjs` OK + `23/51` publicados |
| **T3** | Lote `f01`–`f10`, `f12`–`f29` (Electromovilidad, 28 artículos) | `verify-wiki-i18n.mjs` OK + **`51/51` (`153` versiones `es`/`en`/`zh`)** publicados y auditados contra mojibake (`0` hallazgos) |
| **T4** | Publicación en `$PUB` (`wiki-data-en.js`, `wiki-data-zh.js`) + verificación HTTPS | `curl` `200` en `/api/v1/wiki/articles?lang=es|en|zh` con `0` mojibake y `verify-site.mjs` `0` problemas |
