# PROMPT MAESTRO · Didaktikos v3.5.0 · Globo Universal de Feedback con M3 Chips, Auditoría Trilingüe Total, Guía Interactiva en Simuladores Nuevos y Contador de Usuarios/Visitas (Solo Landing)

> **Versión:** 1.1 (decisiones confirmadas 02-01-2027: solo autenticados, plan 51 artículos wiki, solo datos verificados sin descargas) · **Fecha:** 2027-01-02
> **Ejecutar en:** sesión SSH / Remote SSH sobre el servidor Linux productivo (`https://www.didaktikos.com.mx`).
> **Paquete de referencia:** `/var/www/simulador/Prompts servidor/v3.5_feedback_i18n_tour_y_visitas/`
> **Documentos complementarios obligatorios:**
> - [`DIAGNOSTICO_I18N_Y_TOURS_V35.md`](DIAGNOSTICO_I18N_Y_TOURS_V35.md) — Auditoría verificada de las 25 páginas, literales ES duros, `profesor.js` CSP y `tour-engine.js`.
> - [`ESQUEMA_Y_CONTRATOS_V35.md`](ESQUEMA_Y_CONTRATOS_V35.md) — Diseño M3 Chips, clasificador determinista, endpoints REST y modelo de privacidad (solo datos verificados, sin descargas GeoIP).
> - [`PLAN_TRADUCCION_WIKI_51_ARTICULOS.md`](PLAN_TRADUCCION_WIKI_51_ARTICULOS.md) — Plan completo de traducción `es` → `en`/`zh` de los 51 artículos del Wiki (`46 971` palabras, `1 171` citas bloqueadas, carga diferida ultra-ligera).
> - [`sql/16_migracion_feedback_y_visitas_template.sql`](sql/16_migracion_feedback_y_visitas_template.sql) — Migración aditiva e idempotente (`SET NAMES utf8mb4;`).

---

## Prompt listo para ejecutar en el servidor (copiar desde aquí)

````markdown
Actúa como **Arquitecto Principal Full-Stack, Especialista en Diseño Material 3 / Accesibilidad WCAG 2.2 AA, Ingeniero SRE/DevOps y Guardián de Seguridad** de **Didaktikos®** (`https://www.didaktikos.com.mx`).

Implementa y despliega **Didaktikos v3.5.0** sobre `/var/www/simulador` (`$SRC`) y publícalo atómicamente en `/var/www/didaktikos-prod` (`$PUB`) con cero tiempo fuera de servicio y cumplimiento estricto de `GEMINI.md`, `FS-001`–`FS-055` y el paquete `Prompts servidor/v3.5_feedback_i18n_tour_y_visitas/`.

## Los 4 objetivos obligatorios

1. **Globo universal de fallas y mejoras + Clasificación automática + Chips Material Design 3 (`https://m3.material.io/components/chips/overview`):**
   - Presente en **las 25 páginas HTML** del sitio y simuladores (`index.html` hasta `IoT/lab.html` y la nueva `visitas.html`) mediante un módulo vanilla único (`site/js/feedback-widget.js`, `site/css/feedback-widget.css`, `site/css/m3-chips.css`).
   - El formulario visible al usuario contiene **EXCLUSIVAMENTE**: (a) una *Input Chip* de solo lectura mostrando el **usuario activo** obtenido de la sesión (nombre/rol/institución; nunca editable ni falsificable), y (b) **solamente el campo de comentario (`<textarea>`)** + botón *Enviar*. **PROHIBIDO el acceso anónimo:** sin sesión activa NO se muestra el formulario ni se acepta `POST /api/v1/feedback` (`401 unauthorized`), mostrando únicamente un aviso limpio y un *Assist Chip* hacia `login.html?next=<ruta>`.
   - **Procesamiento y clasificación automática en servidor (`api/lib/feedback-classifier.mjs`):** clasificador determinista trilingüe (`es`/`en`/`zh`, cero APIs externas de pago) que asigna automáticamente **Chips M3** (`tipo`, `severidad`, `estado`, `módulo` y *Suggestion Chips* de posibles duplicados/enlaces Wiki).
   - **M3 Chips 100 % vanilla CSS** (cero `@material/web` CDN, cero Roboto CDN, cero `style=` inline), fiel a las 4 variantes oficiales (`assist`, `filter`, `input`, `suggestion`), adaptado a los tokens `--ddk-*`, 5 paletas y modo claro/oscuro, teclado + ARIA completo.
   - **Bandeja de triaje y corrección** dentro de `profesor/index.html` y/o `hub.html` (exclusiva de `admin_global`, `admin_institucional` aislado por universidad, `mantenimiento` y `profesor_evaluador`) con *Filter Chips* combinables, edición de *Input Chips*, cambio de estado y **promoción en 1 clic a la tabla existente `maintenance_tickets`**.
   - **Protección de exámenes:** no interferir con `eval.strict_anti_cheat` (`eval/index.html`, `eval/piloto.html`) ni filtrar fallas/DTCs en `escaner` Modo Examen (`exam_4`/`exam_10`).

2. **Auditoría y remediación trilingüe completa (`es`/`en`/`zh`):**
   - Corregir las brechas reales confirmadas en `DIAGNOSTICO_I18N_Y_TOURS_V35.md`:
     - **`IoT/`** (`iot-lab.js`, `cases/cp-catalog.js`, `sims/cp01..cp20*.js`, `iot-data.js`): UI, botones, consolas, sliders, criterios, avisos éticos, secciones «Cómo funciona» y textos SVG en `es`/`en`/`zh` con reacción en caliente a `sim:langchange`.
     - **`site/diag/diag.js`** (`0` `t()`, `20+` literales ES duros).
     - **`site/js/hub-dashboard.js`** (`26+` literales ES duros).
     - **`profesor/profesor.js`** (`0` `t()`, `5+` literales ES + **eliminar el `<strong style="...">` inline generado en JS por riesgo CSP**).
     - **`site/js/unirse.js`** (`0` `t()`, `6+` literales ES), **`site/js/login.js`** (`5+` validaciones ES), **`eval/piloto.js`** (`0` `t()`, `2+` literales ES).
     - Verificar sincronización de idioma (`localStorage.simulador_lang` + `sim:langchange`) en `web/eprix/`, `SimuCANBus/`, `escaner/` y `hexapodo/`.
   - **Traducción completa de los 51 artículos del Wiki (`es` → `en`/`zh`):** ejecutar `PLAN_TRADUCCION_WIKI_51_ARTICULOS.md` (`46 971` palabras, `1 171` citas `[F#·s/n/p#]` y `29` `:::anim` bloqueadas). Corregir `GET /api/v1/wiki/articles?lang=` y `GET /api/v1/wiki/articles/:code?lang=` en `api/server.mjs` (actualmente ignoran `?lang=` en SQL; `wiki_article_versions` ya soporta `lang_code ENUM('es','en','zh')`!), emitir payloads lazy `wiki/wiki-data-en.js` y `wiki/wiki-data-zh.js` (`0 KB` extra al cargar en español) y validar `100 %` paridad de citas/imágenes/animaciones con `tools/verify-wiki-i18n.mjs`.
   - Crear puerta automatizada `tools/audit-i18n-gaps.mjs` que falle si reaparecen claves faltantes o literales ES duros en archivos críticos.

3. **«Guía interactiva del simulador» (`DidakTour`) en TODOS los simuladores nuevos:**
   - Corregir **`site/js/tour-engine.js`** (`KNOWN_KEYS` omite `"hexapodo_cnn"` — `FS-055` — y debe añadir `"iot_lab"`).
   - Registrar en **`site/js/tour-defs.js`** + **`site/js/tour-i18n.js`** (`es`/`en`/`zh`) el tour interactivo **`iot_lab`** y cablearlo en **`IoT/lab.html`** (cubre `tres_tanques`, `multi_sensor` y los **20 simuladores `CP-01`–`CP-20`**: selector de placa AVR, editor Arduino/Python, restaurar plantilla, falla inyectada, compilar/verificar, reproducción/paso/reinicio, escenario SVG dinámico, sliders, criterios, sección «Cómo funciona el caso de estudio» con diagramas y buscador/filtros).
   - Verificar funcionamiento real del tour en **`hexapodo/dist/index.html`** (`hexapodo_cnn`) y añadir botón accesible de guía en **`site/diag/falla.html`** y **`site/diag/editor.html`** si aplica.
   - Respetar persistencia por cuenta (`user_preferences.extra_ui_settings_json.tours`), `prefers-reduced-motion`, bottom-sheet móvil y **jamás** auto-lanzar en Modo Examen.

4. **Contador de usuarios y visitas SOLO en la landing page (`index.html`) + vista de país, estado y universidad (`visitas.html`):**
   - **REGLA ESTRICTA:** el contador aparece **ÚNICAMENTE en `index.html`** (verificar por script que `0` de las demás páginas HTML lo renderizan o referencian).
   - Muestra: **Usuarios registrados** (real de `users`), **Visitas totales** (humanas deduplicadas diarias de `site_visit_events`) y enlace **«Ver de qué país, estado y universidad nos visitan →»** hacia **`visitas.html`**.
   - **`visitas.html`** (pública, trilingüe `es`/`en`/`zh`, CSP `0` inline, dada de alta en `HTML_PAGES` de `verify-site.mjs`): muestra **solo agregados** (tarjetas + barras SVG CSP-safe + *Filter Chips* M3 por periodo `30d`/`90d`/`Todo` y vista `País` / `Estado` / `Universidad`). **PROHIBIDO** exponer correos, nombres de alumnos o IPs.
   - **Estrategia de ubicación 100 % verificada y ultra-ligera (SIN descargas adicionales, SIN GeoIP `.mmdb`, SIN egresos externos):**
     - Usuarios con sesión: país/estado/universidad verificados desde `institutions` (`ITZ`, `ITP`, `UTS`) + `campuses.state_region` + `user_profiles.country_code` (`geo_source='institution'`).
     - Visitantes públicos sin sesión: solo conteo total/único diario deduplicado (`HMAC-SHA256(sal_diaria, ip + ua_family)`, nunca IP en claro) con `geo_source='unknown'`, mostrado con total honestidad como *Visitantes públicos sin institución verificada*. Prohibido descargar bases `.mmdb` o consultar APIs externas.

---

## Reglas Inquebrantables

1. **Recursos del servidor (verificados el 01-01-2027):** `1 vCPU`, `4 GB RAM` (`2.8 GB` disp.), `2 GB swap` (`swappiness=10`), `20 GB SSD` (`5.9 GB` libres). No instalar servicios pesados (Elastic/Redis/LLM local); todo corre con Node 22 (`node:http`) + MariaDB 12.3.4 existentes.
2. **Stack y CSP estricta (`GEMINI.md`):** HTML/CSS/JS vanilla (sin React/CDN/Google Fonts/Material Web CDN). **`0` `<script>` inline, `0` `<style>` inline, `0` `style=`, `0` `on*=`, `0` `eval()`/`new Function()`**, `0` `innerHTML` con datos de usuario o comentarios de feedback. Todo archivo nuevo lleva `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`.
3. **UTF-8 obligatorio (`FS-052`):** toda migración e invocación CLI usa `SET NAMES utf8mb4;` y `--default-character-set=utf8mb4` con `MYSQL_PWD` interno (`FS-045`, nunca `-p`).
4. **RBAC / CSRF / Anti-spoofing:** `POST /api/v1/feedback` ignora cualquier campo de usuario enviado desde el cliente y deriva `user_id`/`institution_id` exclusivamente de `authenticateRequest`. Todo endpoint de escritura exige `verifyCsrfAndOrigin` (`X-Didaktikos-CSRF: 1`). Las rutas de triaje aíslan estrictamente por institución para `admin_institucional` / `profesor_evaluador`.
5. **Ofuscación y permisos (`FS-039`, `FS-050`, `FS-053`):**
   - Registrar `site/js/feedback-widget.js`, `site/js/visitas.js` y `site/js/feedback-panel.js` en `OBFUSCATE_ALLOWLIST` (`tools/ofuscacion/ofuscacion.config.mjs`).
   - Copiar `ofuscacion.config.mjs`, `obfuscate-client.mjs` y `smoke-obfuscated.mjs` desde `$SRC/tools/ofuscacion/` a `/opt/didaktikos-obf/obf-tools/` antes de ofuscar en `staging_v35`.
   - `api/*.mjs` y `api/lib/*.mjs` en `superUsuario:www-data 640`; resto en `superUsuario:superUsuario` (`0` archivos `root` en `$SRC`).
6. **Gobernanza:** cerrar actualizando los 4 archivos de `Conocimiento acumulado/` (y `git commit` + `git push origin main` como `superUsuario` para mantener sincronizado el conocimiento con el entorno Windows).

---

## Plan de Implementación Detallado (P0 – P13)

### P0 · Pre-vuelo y verificación de base `99a80f3`
```bash
set -euo pipefail
SRC="/var/www/simulador"
PKG="$SRC/Prompts servidor/v3.5_feedback_i18n_tour_y_visitas"
WORK="/opt/didaktikos-obf"
PUB="/var/www/didaktikos-prod"
STAGE="$WORK/staging_v35"
DB_CONTAINER="$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador' | head -n1)"
dbq() { docker exec -i "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb --default-character-set=utf8mb4 -uroot simulador'; }
df -h /; free -m; swapon --show
systemctl is-active didaktikos-api.service nginx docker
cd "$PKG" && sha256sum -c MANIFIESTO_V35_PROMPT.sha256
```

### P1 · Respaldo atómico pre-v3.5.0
```bash
TS="$(date +%Y%m%d_%H%M%S)"; BACKUP="/root/backups/didaktikos_v35_${TS}"
sudo install -d -m 700 "$BACKUP"
docker exec "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb-dump -uroot --default-character-set=utf8mb4 --single-transaction --routines --triggers simulador' | sudo tee "$BACKUP/simulador_pre_v35.sql" >/dev/null
sudo tail -n 1 "$BACKUP/simulador_pre_v35.sql" | grep -q "Dump completed"
sudo tar -czf "$BACKUP/pub_pre_v35.tgz" -C "$PUB" .
sudo tar -czf "$BACKUP/src_pre_v35.tgz" --exclude='./.git' --exclude='./_backups' --exclude='node_modules' -C "$SRC" .
```

### P2 · Migración MariaDB aditiva (`16_migracion_feedback_y_visitas.sql`)
- Copiar `sql/16_migracion_feedback_y_visitas_template.sql` → `BDD Design/16_migracion_feedback_y_visitas.sql`.
- Ejecutar `dbq < "$SRC/BDD Design/16_migracion_feedback_y_visitas.sql"`.
- Validar: `feedback_chips` = `23` filas en `es`/`en`/`zh`, `site_feedback`, `feedback_chip_links`, `site_visit_events`, y las `2` `feature_flags` activas (`global_feedback_widget=1`, `landing_visit_counter=1`; **sin** bandera de acceso anónimo).

### P3 · Sistema de diseño Material Design 3 Chips (`site/css/m3-chips.css`)
- Crear `site/css/m3-chips.css` con las 4 variantes (`ddk-chip--assist`, `ddk-chip--filter`, `ddk-chip--input`, `ddk-chip--suggestion`), tonos (`sky`, `golden`, `coral`, `aquamarine`, `purple`, `danger`, `ok`, `neutral`) vinculados a `--ddk-*`, soporte claro/oscuro, `focus-visible`, `prefers-reduced-motion` y target táctil móvil.

### P4 · Backend de Feedback, Clasificador Determinista y Analítica de Visitas
- Crear `api/lib/feedback-classifier.mjs` (reglas trilingües ponderadas + detección de duplicados Jaccard + inferencia de `module_code` desde ruta/query).
- Crear `api/lib/feedback-routes.mjs` (`POST /api/v1/feedback`, `GET /api/v1/feedback/mine`, `GET /api/v1/feedback`, `PATCH /api/v1/feedback/:publicCode`, `POST /api/v1/feedback/:publicCode/promote-ticket`, `RateLimiter(5, 300_000)`).
- Crear `api/lib/stats-routes.mjs` (`POST /api/v1/stats/visit` con HMAC diario, filtro bots, `DNT`/`GPC`, lectura `institutions`/`campuses` + `.mmdb` offline opcional; `GET /api/v1/stats/landing` cache 60 s; `GET /api/v1/stats/geo-breakdown` cache 120 s, **cero PII**).
- Cablear en `api/server.mjs` y asegurar `chown superUsuario:www-data 640`.
- Configurar `FEEDBACK_HASH_SALT` (si se requiere persistente) en `/etc/didaktikos/api.env` (`640 root:www-data`), jamás en el repo.

### P5 · Globo Universal (`site/js/feedback-widget.js` + `feedback-widget.css`) y Bandeja de Triaje (`site/js/feedback-panel.js`)
- Inyectar `<link rel="stylesheet" href="...site/css/m3-chips.css">`, `feedback-widget.css` y `<script src="...site/js/feedback-widget.js">` en las **25 páginas HTML** (+ `visitas.html`). (En `SimuCANBus/dist/index.html`, `escaner/dist/index.html` y `hexapodo/dist/index.html`, cuidar rutas relativas `../../site/...` y verificar en `verify-site.mjs`.)
- Al abrir el globo:
  - Si hay sesión activa: *Input Chip* de solo lectura (`👤 <displayName> · <role> · <institución>`) + **SOLO** `<textarea>` (máx. 2000 chars, contador) + *Enviar*. Al enviar: mostrar confirmación con el código `FB-YYYY-NNNN` y los **M3 Chips generados automáticamente** + *Suggestion Chips* clicables.
  - Si NO hay sesión: aviso limpio + *Assist Chip* hacia `login.html?next=<ruta_actual>`.
  - Si está en `eval/` con intento estricto activo o `escaner` en Modo Examen: no disparar anti-cheat ni adjuntar estado del examen.
- Bandeja de triaje (`site/js/feedback-panel.js` montada en `profesor/index.html` o pestaña dedicada en `hub.html` para roles `admin_global`/`admin_institucional`/`mantenimiento`/`profesor_evaluador`): *Filter Chips* combinables (`tipo`, `severidad`, `estado`, `módulo`), buscador, chips editables (`source='manual'`), enlace directo a la URL reportada y botón *Assist Chip* **«Promover a ticket de mantenimiento»**.

### P6 · Contador de Usuarios y Visitas (SOLO Landing) + `visitas.html`
- **Solo en `index.html`**: bloque compacto bajo el hero (o banda discreta pre-footer) con `users`, `totalVisits` y enlace `<a href="visitas.html">` (*«Ver de qué país, estado y universidad nos visitan →»*). Disparar `POST /api/v1/stats/visit` una sola vez por día/sesión desde `site/js/site.js` (solo si el origen es HTTP/HTTPS).
- Crear **`visitas.html`**, **`site/js/visitas.js`** y **`site/css/visitas.css`**: tarjetas KPI + barras SVG CSP-safe por País, Estado y Universidad + *Filter Chips* M3 (`30d` / `90d` / `Todo`, `Todas` / `Instituciones verificadas` / `Públicos sin institución`), aviso de privacidad (sin IPs, sin correos, sin datos individuales, sin GeoIP externo) y enlace de regreso a `index.html`.
- Registrar `visitas.html` en `HTML_PAGES` de `tools/verify-site.mjs` y **NO** añadir el contador a ninguna otra página HTML.

### P7 · «Guía interactiva del simulador» (`DidakTour`) en simuladores nuevos (`FS-055`)
1. `site/js/tour-engine.js`: añadir `"hexapodo_cnn"` y `"iot_lab"` a `KNOWN_KEYS`.
2. `site/js/tour-defs.js` + `site/js/tour-i18n.js` (`es`/`en`/`zh`): registrar **`iot_lab`** con pasos adaptativos (`#iot_prac_tanks`/`#iot_prac_multi`, `#iot_board_select`, `#iot_code_editor`, `#iot_btn_restore`, `#iot_chk_fault`, `#iot_btn_verify`, controles `#iot_btn_play`/`#iot_btn_step`/`#iot_btn_reset`, escena SVG `#iot_stage_tanks`/`#iot_stage_multi`/`#iot_stage_case`, `#iot_sliders_bar`, `#iot_criteria_list`, `#iot_how_section` y `#iot_cases_section`).
3. Cablear en `IoT/lab.html` (`site/css/tour.css`, `tour-i18n.js`, `tour-engine.js`, `tour-defs.js` + botón «Guía interactiva» en toolbar y `DidakTour.boot("iot_lab")` desde `iot-lab.js`).
4. Verificar `hexapodo/dist/index.html` (`hexapodo_cnn`) y, opcionalmente, cablear `diag_amef` en `site/diag/falla.html` y `editor.html`.

### P8 · Remediación trilingüe completa (`es`/`en`/`zh`) + fix CSP `profesor.js`
1. Añadir diccionario trilingüe para `IoT/cases/cp-catalog.js` y `IoT/sims/cp01..cp20*.js` (separado o por clave `en`/`zh` en `cp-catalog.js`, reaccionando a `sim:langchange` para re-renderizar título, resumen, SVG, sliders, criterios, «Cómo funciona», tarjetas y mensajes de consola).
2. Migrar a `I18N.t()` con paridad `es`/`en`/`zh` en `site/js/site-i18n.js` (o `web/js/i18n.js`) todos los literales ES duros en:
   - `site/diag/diag.js` (`20+` cadenas)
   - `site/js/hub-dashboard.js` (`26+` cadenas)
   - `profesor/profesor.js` (`5+` cadenas + **reemplazar `<strong style="...">` por clase CSS `.prof-join-code`**)
   - `site/js/unirse.js` (`6+` cadenas)
   - `site/js/login.js` (`5+` validaciones)
   - `eval/piloto.js` (`2+` cadenas)
   - `IoT/iot-lab.js` (`6+` cadenas + opciones de `<select>` AVR + mensajes de consola)
3. Verificar paridad y reacción a `sim:langchange` en `web/eprix/`, `SimuCANBus/`, `escaner/` y `hexapodo/`.
4. Crear `tools/audit-i18n-gaps.mjs` y exigir `0` brechas críticas.

### P8b · Traducción de los 51 artículos del Wiki (`es` → `en`/`zh`, ver `PLAN_TRADUCCION_WIKI_51_ARTICULOS.md`)
1. Corregir `GET /api/v1/wiki/articles?lang=` y `GET /api/v1/wiki/articles/:code?lang=` en `api/server.mjs` para filtrar por `lang_code` validado (`es`/`en`/`zh`) con fallback `COALESCE` hacia `es` (`isFallback`).
2. Extender `wiki/tools/build-wiki-data.mjs --lang es|en|zh|all` (emitir `wiki-data-en.js` y `wiki-data-zh.js` lazy, **excluidos** de ofuscación en `ofuscacion.config.mjs`) y `wiki/tools/sync-wiki-db.mjs` (`17_migracion_wiki_i18n.sql` con `SET NAMES utf8mb4;`).
3. Traducir por lotes (`T1`: `f11` + `f42`–`f51`; `T2`: `f30`–`f41`; `T3`: `f01`–`f10`, `f12`–`f29`) pasando en cada lote `node tools/verify-wiki-i18n.mjs` (`0` citas/imágenes/`:::anim` perdidos, `0` mojibake, CJK presente en `zh`).
4. Cargar `wiki-data-en.js`/`wiki-data-zh.js` solo bajo demanda desde `wiki/wiki.js` (`<script src=...>` `'self'`, sin `fetch()`), manteniendo `0 KB` extra en español.

### P9 · Registro de ofuscación y puertas QA en fuente clara (bloqueantes)
- Registrar en `OBFUSCATE_ALLOWLIST` (`tools/ofuscacion/ofuscacion.config.mjs`):
  - `site/js/feedback-widget.js`
  - `site/js/feedback-panel.js`
  - `site/js/visitas.js`
- Crear `tests/v35_feedback_stats.test.mjs` (prueba unitaria: clasificador `es`/`en`/`zh`, duplicados Jaccard, anti-spoofing de usuario, HMAC diario sin IP en claro, bot filter, `eval` anti-cheat, aislamiento institucional RBAC, `0` contador fuera de `index.html`).
- Ejecutar:
  ```bash
  cd "$SRC"
  node tools/verify-site.mjs                                    # 0 problemas (26 páginas incl. visitas.html)
  node .agents/skills/ofuscate/scripts/cobertura.mjs --src .    # 0 SIN COBERTURA
  node tools/audit-i18n-gaps.mjs                                # 0 brechas críticas
  node --test tests/v35_feedback_stats.test.mjs                 # 100 % OK
  node --test tests/iot_validation.test.mjs                     # 8/8 OK
  node --test tests/iot_cp20.test.mjs                           # 23/23 OK
  node tests/battery_validation.test.mjs                        # 48/48 OK
  node --test web/eprix/tests/*.test.mjs                        # 15/15 OK
  ```

### P10 · Reinicio API, Ofuscación en `staging_v35` y Publicación Atómica
```bash
sudo systemctl restart didaktikos-api.service && systemctl is-active didaktikos-api.service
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
node obfuscate-client.mjs --src "$SRC" --out "$STAGE" --include-wiki-anims --apply --report "$WORK/reports/obfuscation-v35-${TS}.json"
node smoke-obfuscated.mjs --dir "$STAGE"
rsync -rlt --no-o --no-g --delete --delete-excluded --delay-updates \
  --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' \
  --exclude='Prompts servidor/' --exclude='.agents/' --exclude='tools/' --exclude='tests/' \
  --exclude='docs/' --exclude='wiki/tools/' --exclude='hexapodo/src/' --exclude='hexapodo/tests/' \
  --exclude='hexapodo/tools/' --exclude='eval/data/' --include='LICENSE.md' \
  --exclude='*.md' --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' \
  "$STAGE/" "$PUB/"
node "$WORK/obf-tools/smoke-obfuscated.mjs" --dir "$PUB"
sudo nginx -t && sudo systemctl reload nginx
```

### P11 · Auditoría productiva HTTPS y de privacidad/seguridad
- Verificar `200` en `visitas.html`, `site/css/m3-chips.css`, `site/js/feedback-widget.js`, `site/js/visitas.js`, `IoT/lab.html` (con CSP estricta intacta y banner SPDX ofuscado).
- Verificar `403` en `Prompts servidor/v3.5_feedback_i18n_tour_y_visitas/`, `api/lib/feedback-classifier.mjs`, `BDD Design/16_migracion_feedback_y_visitas.sql`.
- Verificar `POST /api/v1/feedback` → `403` sin CSRF, `401` sin sesión; `GET /api/v1/feedback` → `401`/`403` para alumnos; `GET /api/v1/stats/landing` y `/api/v1/stats/geo-breakdown` → `200` sin correos ni IPs en la respuesta JSON.
- Verificar visualmente: globo en `index.html`, `hub.html`, `wiki/index.html`, `IoT/lab.html?case=CP-09`, `hexapodo/dist/index.html`, `escaner/dist/index.html`; contador **SOLO** en `index.html`; tour `iot_lab` y `hexapodo_cnn` en `es`/`en`/`zh`; cero errores en consola y cero violaciones CSP.
- Re-ejecutar `audit-db-mojibake.py` (`0` columnas de datos afectadas).

### P12 · Rollback
```bash
RB="$(mktemp -d)"
sudo tar -xzf "$BACKUP/pub_pre_v35.tgz" -C "$RB"
sudo rsync -rlt --no-o --no-g --delete "$RB/" "$PUB/"
sudo cat "$BACKUP/simulador_pre_v35.sql" | dbq
sudo systemctl restart didaktikos-api.service && sudo systemctl reload nginx
rm -rf "$RB"
```

### P13 · Cierre de gobernanza y Git (`superUsuario`)
1. Actualizar los 4 archivos de `Conocimiento acumulado/` (`Conocimiento_acumulado.md` §61, `Conocimiento_acumulado_grafos.md` recalculando `n_nodos`/`n_aristas`, `fallas_y_soluciones.md` con `FS-055` resuelta, `logica.md`).
2. Confirmar `0` archivos propiedad de `root` en `/var/www/simulador`.
3. Ejecutar `git add -A`, `git commit`, `git pull --rebase origin main` y `git push origin main` como `superUsuario` (para mantener sincronizado `Conocimiento acumulado/` con Windows).
````
