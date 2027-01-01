# Diagnóstico Real · i18n Trilingüe (`es`/`en`/`zh`), Tours (`DidakTour`) y Geo/Roles · Base v3.4.0 (`99a80f3`)

> **Fecha:** 2027-01-02 · **Propósito:** Respaldar con evidencia directa del servidor y repositorio el prompt y plan de implementación **Didaktikos v3.5.0**.

## 1. Auditoría de las `25` páginas HTML (`HTML_PAGES` en `tools/verify-site.mjs`)

| Página HTML | `data-i18n*` attrs | `tour-engine.js` | `i18n.js` | `site-i18n.js` | Selector `data-lang` | Estado v3.5.0 |
|---|---|---|---|---|---|---|
| `index.html` | 146 | 0 | 1 | 1 | 1 | **ÚNICA** página con contador de usuarios/visitas + globo feedback |
| `electromovilidad.html` | 110 | 0 | 1 | 1 | 1 | Globo feedback + revisar cadenas dinámicas |
| `robotica-movil.html` | 133 | 0 | 1 | 1 | 1 | Globo feedback |
| `iot.html` | 68 | 0 | 1 | 1 | 1 | Globo feedback |
| `diseno-3d.html` | 59 | 0 | 1 | 1 | 1 | Globo feedback |
| `emprendimiento.html` | 59 | 0 | 1 | 1 | 1 | Globo feedback |
| `login.html` | 30 | 0 | 1 | 1 | 1 | Globo feedback + i18n de validaciones en `login.js` |
| `hub.html` | 109 | 1 | 1 | 1 | 1 | Globo feedback + i18n de `hub-dashboard.js` + bandeja triaje M3 Chips |
| `unirse.html` | 11 | 0 | 1 | 1 | 1 | Globo feedback + i18n de `unirse.js` |
| `wiki/index.html` | 38 | 0 | 1 | 1 | 1 | Globo feedback (UI trilingüe; corpus `.md` español canónico) |
| `eval/index.html` | 16 | 0 | 1 | 1 | 1 | Globo **protegido** (sin disparar anti-cheat `blur`/`copy`/`paste`) |
| `eval/piloto.html` | 4 | 0 | 1 | 1 | 1 | Globo protegido + i18n de `eval/piloto.js` |
| `web/index.html` | 156 | 1 | 1 | 1 | 1 | Globo feedback |
| `web/eprix/eprix.html` | 0 | 1 | 1 | 0 | 0 | Globo feedback + verificar sync `simulador_lang`/`sim:langchange` |
| `profesor/index.html` | 15 | 0 | 1 | 1 | 1 | Globo feedback + i18n `profesor.js` + **fix `style=` inline JS** + bandeja triaje |
| `profesor/registro.html` | 22 | 0 | 1 | 1 | 1 | Globo feedback |
| `site/diag/index.html` | 6 | 1 | 1 | 1 | 1 | Globo feedback + i18n `diag.js` |
| `site/diag/falla.html` | 3 | 0 | 1 | 1 | 1 | Globo feedback + i18n `diag.js` + **tour opcional / enlace a guía** |
| `site/diag/editor.html` | 3 | 0 | 1 | 1 | 1 | Globo feedback + i18n `diag.js` + **tour opcional** |
| `site/diag/arbol.html` | 5 | 1 | 1 | 1 | 1 | Globo feedback + i18n `diag.js` |
| `SimuCANBus/dist/index.html` | 0 | 1 | 1 | 0 | 0 | Globo feedback + verificar sync `sim:langchange` (ya escucha en `App.tsx`) |
| `SimuCANConnect/index.html` | 9 | 1 | 1 | 1 | 1 | Globo feedback |
| `escaner/dist/index.html` | 0 | 1 | 1 | 0 | 0 | Globo **opaco/bloqueado en Examen** (`exam_4`/`exam_10`) + verificar sync `sim:langchange` |
| `hexapodo/dist/index.html` | 50 | 1 | 1 | 1 | 1 | Globo feedback + **registrar `hexapodo_cnn` en `KNOWN_KEYS` (`FS-055`)** |
| `IoT/lab.html` | 43 | **0** | 1 | 1 | 1 | **OBLIGATORIO:** Tour `iot_lab` (Tres Tanques + Multi-Sensor + `CP-01`..`CP-20`) + i18n total + Globo feedback |

## 2. Brechas reales de traducción (`es`/`en`/`zh`) en JS de cliente

Escaneo empírico de llamadas `t()` / `I18N.t()` vs literales con acentos/ñ/¿/¡ en español:

| Archivo | Llamadas `t()` | Literales ES detectados | Ejemplos verificados |
|---|---|---|---|
| `site/js/hub-dashboard.js` | 15 | **26** | `'<h3>🎓 Boleta Académica Consolidada (MariaDB)</h3>'`, `'<h3>🏎️ Ranking Oficial E-Prix…</h3>'` |
| `site/diag/diag.js` | **0** | **20** | `'Error al cargar el catálogo.'`, `'Página '`, `'Falta parámetro ?code=.'` |
| `IoT/iot-lab.js` | 5 | **6+** (+ mensajes consola) | `'Ruta didáctica'`, `'Simulación determinista offline (referencia)'`, `'Abrir simulador →'`, `'Placa:'` |
| `IoT/cases/cp-catalog.js` & `IoT/sims/cp01..cp20*.js` | 0 | **Todo el contenido de casos/SVG/sliders/criterios** | Nombres/resúmenes, etiquetas SVG, sliders, estados, sección «Cómo funciona», retos, avisos éticos |
| `site/js/unirse.js` | **0** | **6** | `'Falta el token o código de invitación en la URL.'`, `'Invitación no encontrada o inválida.'` |
| `profesor/profesor.js` | **0** | **5** (+ **1 `style=` inline**) | `'Aún no tienes grupos creados.'`, `'<strong style="font-size:1.1rem;letter-spacing:1px;">'` (**viola política CSP si se activa `style-src 'self'` estricta**) |
| `site/js/login.js` | 15 | **5** | `'Ingresa tu nombre completo (mínimo 3 caracteres).'`, `'Ingresa un correo electrónico válido.'` |
| `eval/piloto.js` | **0** | **2** | `'). Se reanudará al comenzar.'`, `'. No es una calificación: es el piloto del banco.'` |

- **Distinción importante sobre el Wiki (`wiki/articles/01..51`):** `wiki/wiki.js` ya tiene `18` llamadas `t()` y `0` literales ES duros; los artículos Markdown (`f01`–`f51`) son **corpus canónico en español** con citas `[F#·s##]` auditadas. La v3.5.0 garantiza **100 % trilingüismo en toda la interfaz, mensajes dinámicos, controles, tours, chips y gráficos SVG**; la traducción del corpus de artículos Markdown queda documentada como decisión explícita (ver `PROMPT_SERVIDOR_V35_FEEDBACK_I18N_TOUR_VISITAS.md`).
- **Módulos React/Vite (`SimuCANBus`, `escaner`) y `hexapodo` / `eprix`:** ya escuchan `sim:langchange` / `simulador_lang`, pero sus HTML `dist/` no cargan `site-i18n.js` ni selector global; validar su paridad al cambiar idioma desde `hub.html` o `localStorage.simulador_lang`.

## 3. Hallazgo en `DidakTour` (`FS-055` candidato)

- `site/js/tour-defs.js` registra **13** tours (incluyendo `hexapodo_cnn` en la línea 158), pero **`site/js/tour-engine.js` (`KNOWN_KEYS`, líneas 25–38) solo lista 12 y omite `"hexapodo_cnn"`**.
- **`IoT/lab.html` no carga `tour-engine.js`, `tour-defs.js` ni `tour-i18n.js`**, por lo que **ninguno** de los simuladores IoT (`tres_tanques`, `multi_sensor` ni los 20 `CP-01`–`CP-20`) tiene «Guía interactiva del simulador».
- `site/diag/falla.html` y `site/diag/editor.html` tampoco cargan el motor de tour.

## 4. Activos existentes en MariaDB y servidor para reutilizar en v3.5.0

- **Roles oficiales en `roles` (8):** `admin_global` (1), `admin_institucional` (2), `mantenimiento` (3), `usuario_mayor` (4), `profesor_evaluador` (5), `tutor` (6), `alumno` (7), `invitado` (8).
- **Tabla existente `maintenance_tickets`:** reutilizable como destino de promoción en 1 clic desde la bandeja de feedback (categorías `simulator_physics_bug`, `ui_i18n_issue`, `citation_discrepancy`, `auth_access`, `billing_seat`, `infrastructure_db`).
- **Tablas institucionales existentes:** `institutions` (`1=ITZ MX`, `2=ITP MX`, `3=UTS CN`), `campuses` (incluye `city`, `state_region`, `country_code`), `user_profiles` (`country_code`).
- **Conteos actuales reales:** `18` usuarios, `57` sesiones, `19` ejecuciones de simulación.
- **Realidad Nginx y GeoIP:** `/etc/nginx/sites-available/simulador` envía `X-Real-IP` y `X-Forwarded-For` al API (`127.0.0.1:4000`). **No existe** base local GeoIP (`.mmdb`) ni cabecera `CF-IPCountry` configurada. **Decisión confirmada (02-01-2027):** NO descargar `.mmdb` ni servicios externos; reportar país/estado/universidad **únicamente con datos verificados** (`institutions` + `campuses.state_region` + `user_profiles.country_code` para usuarios con sesión) y contabilizar visitantes públicos sin sesión como total/único diario deduplicado (`unknown`).
- **Bug de `?lang=` en Wiki API (`api/server.mjs` líneas 1200–1240):** `GET /api/v1/wiki/articles?lang=` devuelve `requestedLang` pero ignora `lang` en SQL (siempre devuelve `wa.published_version_id` en `'es'`), y `GET /api/v1/wiki/articles/:code` no lee `?lang=`. Sin embargo, **`wiki_article_versions` ya soporta `lang_code ENUM('es','en','zh')`** con `UNIQUE KEY (wiki_article_id, lang_code, version_label)` (`0` cambios DDL).
- **Bloqueo Nginx:** `location ^~ "/Prompts servidor/" { return 403; }` ya protege recursivamente esta carpeta `v3.5_feedback_i18n_tour_y_visitas/`.
