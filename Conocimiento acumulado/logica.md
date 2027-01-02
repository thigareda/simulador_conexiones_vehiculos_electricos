# Lógica de Negocio Canónica · Plataforma Didaktikos

> **Archivo núcleo 4 de 4** del `Conocimiento acumulado` de Didaktikos (junto con [`Conocimiento_acumulado.md`](Conocimiento_acumulado.md), [`Conocimiento_acumulado_grafos.md`](Conocimiento_acumulado_grafos.md) y [`fallas_y_soluciones.md`](fallas_y_soluciones.md)).
> **Versión:** 2.9 · **Actualizado:** 02-01-2027 · **Licencia:** `GPL-3.0-only AND LicenseRef-HEUL-1.0`.
> **Regla de gobernanza:** Cada ejecución de prompt o cambio funcional en Didaktikos **debe** actualizar este archivo cuando cambien roles, flujos, API, reglas físicas/didácticas, evaluaciones, simuladores, wiki o despliegue, y sincronizarlo en `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`.

---

## 1 · Arquitectura General y Dualidad Online / Offline

1. **Producción (`https://didaktikos.com.mx`):**
   - **Servidor web:** Nginx con HTTP/2, TLS y CSP estricta: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none';`.
   - **Separación fuente clara vs publicación ofuscada:** código claro en `/var/www/simulador` (consumido por `didaktikos-api.service` y herramientas de verificación); publicación cliente ofuscada servida por Nginx desde `/var/www/didaktikos-prod` (build aislado en `/opt/didaktikos-obf/`).
   - **Backend:** Node.js 22+ (`api/server.mjs` + `api/lib/*.mjs`, `node:http` puro sin Express/Fastify/ORM), escuchando en `127.0.0.1:4000`, `42` grupos de rutas bajo `/api/v1/*`.
   - **Base de datos:** MariaDB 12.3.4 (`simulador`, contenedor `simulador_vehiculos_nuevas_energias`, `127.0.0.1:3306`, motor `InnoDB`, `utf8mb4_unicode_ci`, `113` tablas únicas en `BDD Design/02..13`).
2. **Modo Offline (`file://`):**
   - Todos los simuladores (`web/`, `web/eprix/`, `SimuCANBus/dist/`, `SimuCANConnect/`, `escaner/dist/`) y el Wiki (`wiki/index.html` vía `wiki-data.js`) funcionan sin servidor HTTP ni `fetch()` obligatorio, usando `localStorage` como respaldo de preferencias (`simulador_lang`, tema, modo oscuro, estado del Tour).
3. **Acceso público vs protegido:**
   - **Públicas:** `index.html` (portal multiárea), `electromovilidad.html`, `robotica-movil.html`, `iot.html`, `diseno-3d.html`, `emprendimiento.html`, `login.html`, `wiki/index.html`, `unirse.html`, `profesor/registro.html`.
   - **Protegidas por sesión (`site/js/session-gate.js` o plugin Vite equivalente):** `hub.html`, `web/`, `web/eprix/`, `eval/`, `profesor/index.html`, `SimuCANBus/dist/`, `SimuCANConnect/`, `escaner/dist/`, `hexapodo/dist/`, `site/diag/`.
   - **Bloqueadas por Nginx (`HTTP 403`) y excluidas de `/var/www/didaktikos-prod`:** `/api/`, `/eval/data/`, `/Conocimiento acumulado/`, `/BDD Design/`, `/Prompts servidor/`, `/.agents/`, `/tools/`, `/tests/`, `/docs/`, `/GEMINI.md`, `/SimuCANBus/src/`, `/escaner/src/`, `/hexapodo/src/`, `/hexapodo/tests/`, `/hexapodo/tools/` (protección estricta de licencia `DRL-1.0`; solo se sirven `/hexapodo/dist/*`, `/hexapodo/media/*` y `/hexapodo/LICENSE.md`).

---

## 2 · Identidad, Roles (RBAC) y Aislamiento Multi-Tenant

1. **Modelo de identidad (`users`, `user_profiles`, `user_sensitive_data`, `user_oauth_identities`, `user_sessions`):**
   - Autenticación propia con sesiones en MariaDB (`POST /api/v1/auth/login`, `/register`, `/logout`, `/me`) y acceso Google OAuth opcional (`/api/v1/auth/google`), sin dependencia exclusiva de OAuth.
   - Datos sensibles institucionales (`CURP`/`RFC` de docentes evaluadores) aislados en `user_sensitive_data`.
   - Todas las rutas de escritura validan sesión activa, rol autorizado y protección CSRF (`verifyCsrfAndOrigin` + cabecera `X-Didaktikos-CSRF: 1`).
2. **Roles oficiales (`roles`, `permissions`, `role_permissions`, `user_roles`):**
   - **`alumno`:** acceso a simuladores, evaluaciones asignadas, piloto psicométrico, wiki, consulta de diagnóstico y propio historial/progreso (`/api/v1/progress/me`).
   - **`profesor` / `profesor_evaluador`:** gestión de grupos propios, alta/baja de alumnos en sus grupos, emisión de invitaciones QR/enlace, consulta de intentos y calificación de prácticas/rúbricas (`/api/v1/eval/rubrics/grade`), edición en sistema experto AMEF (`/api/v1/diag/*`) y seguimiento del piloto (`/api/v1/piloto/admin/*`).
   - **`usuario_mayor` (aportador de contenido):** propuesta y versionado de contenidos/artículos/reactivos con revisión editorial (`content_reviews`) y registro de atribución/licencia (`license_agreements_log`).
   - **`mantenimiento`:** tickets, ventanas de mantenimiento y chequeos de salud (`maintenance_tickets`, `maintenance_windows`, `system_health_checks`).
   - **`admin_institucional` / `admin_global`:** administración de universidades (`institutions`, `campuses`), planes/asientos (`institutional_license_seats`), banderas (`feature_flags`), borrado lógico/definitivo y auditoría (`audit_logs`).
3. **Regla estricta multi-tenant:**
   - Un profesor solo consulta y administra grupos, alumnos e intentos vinculados a sus `course_group_teachers` y a su `institution_id`. Jamás accede a registros de otras universidades ni de otros docentes.

---

## 3 · Flujo Docente, Universidades e Invitaciones QR

1. **Auto-registro docente (`profesor/registro.html` → `POST /api/v1/teachers/register`):**
   - El profesor se da de alta de forma autónoma seleccionando su universidad desde `GET /api/v1/institutions` (soporta múltiples universidades y campus).
2. **Gestión de grupos (`profesor/index.html` → `/api/v1/teacher/groups`):**
   - El docente crea/administra grupos (`course_groups`, `course_group_teachers`) y genera un **enlace de invitación** y **código QR** (`group_invite_links`, renderizado localmente con `site/js/vendor/qrcode-svg.js`, sin CDNs).
3. **Alta de alumno por invitación (`unirse.html` → `group_invite_redemptions`):**
   - El alumno escanea el QR o abre el enlace, completa su registro y **define su propia contraseña inicial** (el docente nunca conoce ni asigna la contraseña del alumno).
   - Al completar el registro queda automáticamente inscrito (`enrollments`) en el grupo correspondiente.
4. **Administración de alumnos (`/api/v1/teacher/students`):**
   - El profesor puede reasignar alumnos entre sus grupos o removerlos de un grupo desde su panel, así como consultar sus calificaciones de evaluaciones y simulaciones.

---

## 4 · Motor de Evaluaciones (`eval` v1/v2), Banco de Reactivos y Piloto

1. **Seguridad y calificación 100 % en servidor (`api/lib/eval-bank.mjs`, `api/lib/eval-bank-v2.mjs`):**
   - El navegador recibe únicamente enunciados, opciones sanitizadas, `imagen_alt` y metadatos públicos.
   - La clave de respuesta (`correcta`, `respuesta_correcta`, `why`, `consecuencias`, `zona_correcta`, `optima`) **nunca** viaja al cliente durante un intento activo.
   - Si `released === false`, la API jamás devuelve `perQuestion`, `correctCount` ni `scorePct`.
2. **Convivencia v1 / v2 por bandera (`feature_flags.eval_banco_v2`):**
   - **v1 (`bank_version='1.0'`):** `60` reactivos de opción múltiple + `10` plantillas dinámicas (`eval/data/bank.js`, `dynamic.js` ejecutados en `node:vm` en servidor, bloqueados con `403` en Nginx).
   - **v2/v3 (`Conocimiento acumulado/banco_preguntas.json`):** `257` reactivos actuales, importados transaccionalmente con `tools/import-eval-bank-v2.mjs` (`08_migracion_banco_v2.sql`). Desactivar la bandera hace rollback instantáneo a v1 sin pérdida de datos.
3. **Reglas pedagógicas y formatos de reactivo:**
   - **5 tipos soportados:** `multiple_choice`, `negative_choice` (~30 % con **NO** destacado, sin doble negación y con par gemelo sin opciones compartidas), `matching_columns` (arrastrar/soltar), `image_hotspot` (coordenadas normalizadas `0–1` verificadas visualmente) y `scenario_branching` (consecuencia narrativa antes de validar).
   - **Reglas de aplicación:** evaluación progresiva, temporizador de `30 s` configurable por pregunta, retroalimentación inmediata constructiva al liberar respuesta, racha/puntos ligeros, imágenes servidas desde `/media/eval/` (`site/media/eval/`) y bitácora de infracciones (`eval_attempt_infractions`).
4. **Piloto psicométrico (`09_piloto_psicometrico.sql`, `api/lib/piloto-routes.mjs`, `eval/piloto.html`):**
   - `5` formas balanceadas (`A–E`) almacenadas en `piloto_formas` / `piloto_forma_items` para medir dificultad e índice de discriminación de ítems; administración docente en `/api/v1/piloto/admin/*` y análisis estadístico con `piloto/analizar_piloto.py`.

---

## 5 · Catálogo de Simuladores y Reglas Físicas/Didácticas

Todos los simuladores registran ejecuciones mediante `DidakSimTracker` (`POST /api/v1/simulations/runs` → `simulation_runs` + tablas de detalle).

| Módulo | Ruta / Stack | Reglas clave de negocio y física |
|---|---|---|
| **BEV Cableado (`bevWiring` v2)** | `web/index.html` (Vanilla) | Interfaz panorámica `16:9` (`1920×1080`), `16` componentes isométricos RGBA (`web/img/bev_v2/`), `39` bornes, `22` conexiones, silueta X-Ray y modo guiado. AT nunca va directo batería→motor (pasa por PDU y MCU). |
| **Principios BEV e Híbridos** | `web/index.html` (Vanilla) | `bevPrinciples`, `hybridSeries`, `hybridParallel`, `hybridCombined`. Flujos tracción, regeneración y carga (CA vía OBC, CC rápida); red auxiliar 12 V vía DC/DC obligatoria para cerrar relés. |
| **Battery Design Lab (`batteryLab`)** | `web/index.html` + `battery_physics.js` | Modelo electrotérmico V1/V2 (`48/48` tests `V1–V7`). Armado paralelo primero y luego serie (`Np`→`Ns`, test canónico `95S2P`, `351.5 V`, `50 Ah`). Duplicar C-rate duplica `I` y `ΔV` y **cuadruplica** `Q = I²·Rint·t`. Peukert en plomo/NiMH; derate térmico `>45 °C` y corte `55–60 °C`; en frío `<0 °C` carga `≤0.3C`. |
| **Autonomía (`autonomy`)** | `web/index.html` (Vanilla) | 4 fuerzas (rodadura, aerodinámica, pendiente, inercia) y eficiencias multiplicadas en cascada. Test canónico: `1 700 kg`, `50 kWh` → `232 ± 1 km`. |
| **E-Prix Didaktikos (`eprix`)** | `web/eprix/` (Vanilla IIFE `window.initEPrix`) | `4` plataformas × `4` químicas (`LFP`, `NCM`, `NiMH`, `Plomo`; LTO opcional marcado confianza C sin cita F31), `4` circuitos SVG (`circuits.generated.js`). Paso fijo `dt = 1/120 s`, PRNG `mulberry32` (`?seed=`), `15/15` tests (`AC-01..AC-15`), `spread ≤ 35 %`, plomo siempre el más lento, regen libre `<0.70` SOC / limitada `0.70–0.80` / cancelada `>0.80` y nunca detiene el coche sola. |
| **SimuCANBus** | `SimuCANBus/dist/` (React 19 + TS 5.8 + Vite 6 IIFE) | Red CAN automotriz centrada en `VCU` (matriz `VCU→MCU`), arbitraje determinista por ID, terminación nominal `60 Ω` (`2×120 Ω`), tramas de error y flujo de laboratorio tipo `CANTest`. |
| **SimuCANConnect** | `SimuCANConnect/` (Vanilla) | Práctica de interconexión física y lógica de nodos CAN con verificación de paridad i18n. |
| **Simulador CNN — Andares del Hexápodo (`hexapodo_cnn`)** | `hexapodo/dist/` (Vanilla ESM→IIFE) | Área **Robótica Móvil** (Licencia `DRL-1.0`). Dinámica CNN de 6 patas (`L1..R3`, 2 estados/pata) verificada contra firmware `Master.c` (`PIC18F2550`): acoplamiento fuente→destino `syn_k = Σ_i (T[i][2k]·y1_i + T[i][2k+1]·y2_i)` y criterio signado `y1_i > umbral` (`0.2`). `72` pesos `T` (`6×12`), presets `normal` / `una_falla` (`R3`) / `dos_fallas` (`L1,R2`), optimización determinista `mulberry32(42)` con GA (`160×350`, `14/14` tests) y GD (`40` iter.). |
| **Escáner OBD-II/UDS + Osciloscopio 4CH + Analizador CAN** | `escaner/dist/` (React 19 + TS 5.8 + Vite 6 IIFE) | Estado único `SimState` compartido entre las 3 vistas. Tabla de acoplamiento determinista falla→≥2 PIDs→DTC→MIL (prohibido `Math.random()`). **Regla crítica DTC:** desactivar falla física NO borra el DTC; `Clear DTC` sin reparar deja código permanente (modo `0A`) y reaparece. **Modo Examen opaco (`exam_4`/`exam_10`):** jamás expone falla/DTC en DOM, `localStorage` ni consola. Osciloscopio 4CH: `10` prácticas + inyección de fallas en ondas (terminación abierta `120 Ω` → sobreimpulso/*ringing*). Persistencia en `11_escaner_obd.sql` y `/api/v1/diag/*`. |

> **Regla de procedencia del bus CAN (`canbus-sim.md` §3.4 y §4.3):** la red semilla y la matriz son
> `F52` (12 señales `VCU_*` + 2 del lazo `F51·s36`; `0xC07F0A7`, 20 ms, 8 B, J1939-21), y las tramas de BMS,
> OBC, DC-DC, PDU y carrocería/confort son **plantilla clase C** (marcadas ‡ en el catálogo): nunca se
> presentan como dato del fabricante. Toda señal conserva `provenance {source, anchor, confidence}` y el
> `.dbc` o la matriz exportada la declaran. La especificación canónica es `canbus-sim.md` (v1.0) y su
> implementación es `SimuCANBus` (§21.8).

---

## 6 · Sistema Experto de Diagnóstico AMEF (`site/diag/`)

- **Base de conocimiento:** `10_diagnostico.sql` (`12` tablas + `2` vistas) poblada desde `Conocimiento acumulado/fallas_y_soluciones.json` (`114` fallas AMEF) mediante `tools/import-diag-faults.mjs`.
- **Rutas y permisos (`api/lib/diag-routes.mjs`):** lectura autenticada para todos los roles (`/api/v1/diag/systems`, `/components`, `/symptoms`, `/faults`, `/amef`, `/export.json`, `/sessions`); alta/edición exclusiva de `profesor_evaluador` y `admin_global`; borrado lógico restringido con auditoría.
- **Interfaz (`site/diag/`):** buscador (`index.html`), ficha detallada (`falla.html`), editor (`editor.html`) y recorrido guiado de árbol de decisión (`arbol.html`).

---

## 7 · Wiki Versionada (`wiki/`) y Motor de Animaciones

1. **Estructura editorial:** `41` artículos (`f01–f41`) generados desde `wiki/articles/*.md` hacia `wiki/wiki-data.js` (`node wiki/tools/build-wiki-data.mjs`) y sincronizados con MariaDB (`wiki_articles`, `wiki_article_versions` v`3.2.0`) vía `wiki/tools/sync-wiki-db.mjs` (`12_migracion_wiki_v3.sql`). Los artículos `f30–f41` son la ruta de Robótica Móvil y viven en el grupo `robotica`.
2. **Invariante de compatibilidad:** `f01–f12` no se renombran ni eliminan; `f30–f41` se añaden sin tocar `f01–f29`; `api/server.mjs` valida `/^\/api\/v1\/wiki\/articles\/(f\d{2})$/`. En HTTPS, `wiki.js` lee primero la API y cae a `wiki-data.js` solo en offline.
3. **Medios y animaciones:** `90` archivos curados (`91` inserciones en `site/media/wiki/f##/`) más `30` activos de `Hexpod_wiki` en `site/media/wiki/hexapodo/`, con lightbox accesible y `22` módulos interactivos (`26` bloques `:::anim` en `wiki/animaciones/defs/anim-*.js`) bajo `window.WikiAnim.register`, CSP-safe, `IntersectionObserver` y `prefers-reduced-motion`.
4. **Robótica Móvil v3.2.0 (28-12-2026):** la ruta pública `robotica-movil.html#ruta` muestra 12 módulos en 4 bloques (60 h), resultados, perfiles Sistemas/Electromecánica, laboratorio y nota de honestidad. El wiki añade `f30–f41` (12 artículos) con citas normalizadas `F107–F116`; el total es 41. `index.html` declara HUD `5/12/41/257/3`. La base de datos solo requiere `12_migracion_wiki_v3.sql` (versión 3.2.0); se reutiliza `didaktikos-api.service` (`NO_NEW_SERVICE`), sin migración 14 ni cambios de `courses`/`subject_areas`. El paquete de servidor se valida con manifiesto `FS-036` y staging `--delete-excluded` (`FS-040`).

---

## 8 · Tour Interactivo, Preferencias, Gamificación y Planes

1. **Tour Spotlight (`site/js/tour-engine.js`):** guiado paso a paso por simulador con botón visible `[data-tour-launch]` (delegación única de eventos), recorte SVG a 60 FPS sin `style="..."` inline y `237` claves `es`/`en`/`zh` en `site/js/tour-i18n.js` (`13` recorridos incluyendo `hexapodo_cnn`). Persistencia sin DDL destructivo en `user_preferences.extra_ui_settings_json` (`PATCH /api/v1/user/preferences`) y `localStorage` en offline. Nunca se auto-inicia en Modo Examen.
2. **Internacionalización (`es` / `en` / `zh`):** clave única `localStorage.simulador_lang`, evento `sim:langchange` y paridad estricta verificada por `node tools/verify-site.mjs` en `web/js/i18n.js`, `site/js/site-i18n.js`, `site/js/tour-i18n.js`, `escaner/src/i18n.ts` y `SimuCANBus/src/i18n/translations.ts`.
3. **Identidad visual y activos gráficos:** `5` paletas `--ddk-*` (Sky, Golden, Coral, Aquamarine, Purple) + modo claro/oscuro definidos en `Estilos-globales/tokens/design-tokens.json`; el procesamiento por lotes de fotografías (`Imagenes caracterizadas/`, `188` base `#FFFFFF` + `18` estilos curados en `F32_bateria/`) ejecuta siempre fondo blanco primero y utiliza exclusivamente estos tokens.
4. **Gamificación y planes comerciales/académicos:** rangos, XP, logros, retos cronometrados y *leaderboards* (`gamification_*`, `achievements`, `timed_challenges`); planes individuales, por curso e institucionales por universidad con asientos (`subscription_plans`, `plan_module_entitlements`, `subscriptions`, `institutional_license_seats`, `payments`, `invoices`).

5. **Portal multiárea (`[DESPLEGADO EN PRODUCCIÓN]`, v3.1.0, 26-12-2026, §52):** `index.html` opera como portal de 5 áreas con marca mixta registrada **DIDAKTIKOS®** (`Super Creativos`, autor único **Tomás Emmanuel Higareda Pliego**) y estados `disponible` (Electromovilidad → `electromovilidad.html`), `en_desarrollo` (Robótica Móvil → `robotica-movil.html`, destacada con `hexapodo/dist/index.html` activo) y `proximamente` (`diseno-3d.html`, `iot.html` con diseño electrónico de pistas/nodos, `emprendimiento.html`, con temarios en construcción sin invención). Respaldado en producción por `13_migracion_areas_landing.sql` (`subject_areas.landing_*`, `area_interest_signups`, `sim_catalog.hexapodo_cnn`, `feature_flags.landing_multiarea = 1`, `113` tablas) y `api/lib/areas-routes.mjs` (`GET /api/v1/areas`, `POST /api/v1/areas/interest` con CSRF/Origin, consentimiento, `RateLimiter` por `ip_hash` y respuesta genérica). Fuentes `.woff2` autoalojadas (`didaktikos-fonts.css`), `0` estilos/handlers inline (`FS-028..FS-032`), `55/55` scripts ofuscados (`smoke 5/5`) y Nginx endurecido con `location = /hexapodo/LICENSE.md` (`FS-037`) + `13/13` rutas internas/`DRL-1.0` en `403`. La portada se organiza en 5 secciones «Aprender …» con barra sticky de rutas (`#areas`), HUD `data-stat` (`5/12/29/257/3`) y guarda en `verify-site.mjs`; `site-i18n.js` tiene `503` claves en `es`/`en`/`zh`.

> **Regla de seguridad de la portada (02-01-2027, §68):** la landing pública y las páginas públicas de área no publican la pila, topología, servicios, puertos, rutas internas ni herramientas de despliegue del servidor. Solo se muestra la oferta académica y los datos del curso; el detalle operativo queda en `Prompts servidor/`, `BDD Design/`, `Conocimiento acumulado/`, `api/`, `tools/` y `docs/` (excluidos de `$PUB` y con `403` en Nginx). `verify-site` mantiene las guardas de CSP y de contenido; la auditoría de la landing no encuentra Nginx, MariaDB, Node.js, systemd, puertos ni `/var/www` en el HTML público. Estado vivo v3.6: HUD `5/13/51/257/3`.

---

## 9 · Reglas de Evidencia, Licenciamiento y Gobernanza

1. **Jerarquía de verdad y confianza:** cada dato técnico del curso declara confianza **A** (explícito en fuente `[F#·s/n/p#]`), **B** (cálculo/inferencia reproducible) o **C** (parámetro de diseño o dato externo declarado). Cero invención de citas o umbrales OEM universales.
2. **Licenciamiento y marca registrada:** la plataforma general usa `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`; el módulo `Simulador/hexapodo/` conserva además su licencia específica de uso restringido `DRL-1.0` (`hexapodo/LICENSE.md`). **DIDAKTIKOS®** es marca mixta registrada titularidad exclusiva de **Tomás Emmanuel Higareda Pliego**.
3. **Regla de cierre de prompt y skills:** ningún prompt ejecutado en Didaktikos se considera terminado hasta actualizar y sincronizar byte a byte los **4 archivos** de `Conocimiento acumulado` (`Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md`, `logica.md`), auditar las 3 capas de skills (`SKILL/`, `Simulador/.agents/skills/`, `~/.gemini/config/skills/`) aplicando la skill `ddktks-conocimiento-acumulado`, y pasar `node tools/verify-site.mjs` en `0` problemas. El cierre de G14 exige que `n_nodos`/`n_aristas` coincidan con el catálogo y que no existan IDs de arista duplicados; `_work/validate_acumulados.py` lo comprueba.

4. **Ofuscación obligatoria de contenido nuevo de cliente (26-12-2026 · reforzada 28-12-2026):** todo JS o bundle de cliente creado o modificado se registra en `Simulador/tools/ofuscacion/ofuscacion.config.mjs` (lista blanca) y se publica ofuscado desde un staging aislado construido con `rsync -a --delete --delete-excluded` (preservando bundles Vite `FS-012` y garantizando `0` rutas internas/`DRL-1.0` en disco en `$PUB`, `FS-040`); la skill `ddktks-ofuscate` y su `scripts/cobertura.mjs` exigen `0 SIN COBERTURA`. Las páginas HTML nuevas mantienen `0` `<script>`/`on*`/`style=` inline y se registran en `HTML_PAGES` de `verify-site.mjs` (`FS-018`, `FS-038`).
5. **Higiene Git y propiedad de archivos en servidor (28-12-2026):** todas las operaciones Git en `/var/www/simulador` se ejecutan como `superUsuario` (nunca con `sudo`), manteniendo la propiedad `superUsuario` en `.git/` y el árbol de trabajo para evitar abortos parciales de `git pull` y falsos conflictos de mezcla (`FS-039`). Para despliegue en `$PUB` usar `rsync -rlt --no-o --no-g --delete --delay-updates` y para `mariadb-dump`/migraciones DDL usar `$MARIADB_ROOT_PASSWORD` interno del contenedor sin exponer secretos (`FS-045`).

6. **Organización por dominios (28-12-2026, §56–§57):** la raíz conserva la plataforma completa (`Simulador/`, `Conocimiento acumulado/`, `SKILL/`, `.agents/`, `.dsh/`, `Prompts/`, `GEMINI.md`, `Estilos-globales/`, `Credentials/`, `_work*`); el contenido de cada área vive en su carpeta de dominio, nombrada `Curso NN - Aprender <Dominio>` (`Curso 01 - Aprender Diseño 3D`, `Curso 02 - Aprender IoT`, `Curso 03 - Aprender Robótica Móvil`, `Curso 04 - Aprender Electromovilidad`, `Curso 05 - Emprender`), con las mismas subcarpetas. La reorganización no mueve ni edita nada de `Simulador/` (salvo la copia del conocimiento) ni de `SKILL/`. Regla de negocio: `Simulador/Conocimiento acumulado/` debe ser idéntica a `Conocimiento acumulado/`; toda disparidad se reconcilia siempre y se verifica SHA-256.

7. **Rutas largas y MAX_PATH (28-12-2026, §57, `FS-047`):** toda ruta del repositorio debe quedar **≤250 caracteres** (nunca >260); al renombrar carpetas de dominio, mover contenido o crear archivos anidados se miden las longitudes con `_work/_reorg_electromovilidad/` y se recortan primero los nombres de carpetas/contenedores y después los de archivo, guardando el mapa `antes → después` en `mapa_nombres.csv`. En Python, para leer/escribir rutas largas con `LongPathsEnabled=0`, usar el prefijo `\\?\`. Antes de cerrar se verifica **0 rutas >260** y que no queden referencias al nombre de dominio anterior en `_work*`.

8. **Contenido didáctico y trazabilidad (29-12-2026, §58, `FS-048`):** todo caso o material didáctico debe citar sus fuentes y distinguir hecho documentado (A), dato derivado (B) y supuesto didáctico (C); las imágenes requieren procedencia y, si son generadas, deben marcarse; no se publican datos personales de estudiantes, asistentes, actores de empresas ni administración; los casos sin memoria se reconstruyen desde código/diapositivas y se señala su confianza; los proyectos `NO_IOT` se conservan en el inventario como banco de ideas, no como casos.
9. **Laboratorio IoT y compilación en servidor (29-12-2026, §59, `FS-049`):** el módulo IoT (`iot.html`, `IoT/lab.html`, wiki `f42`–`f51`) integra casos `CP-01`–`CP-20`, `3Tanques.ino` y `DTH11.ino` con evaluación en servidor vía `POST /api/v1/iot/compile-verify` (CSRF + sesión + sandbox aislado sin red ni `eval()` en cliente) y respaldo offline determinista (`window.IOT_PHYSICS`, `mulberry32`). Todo JS cliente IoT (`IoT/iot-physics.js`, `IoT/iot-lab.js`) se registra en `OBFUSCATE_ALLOWLIST` (Frente 8) y las 3 animaciones `anim-iot-*.js` en `OBFUSCATE_OPTIONAL_WIKI_ANIMS`. **Desplegado en producción v3.3.0 (29-12-2026, §59.4, `FS-050`):** `subject_areas.iot = en_desarrollo`, `sim_catalog.iot_lab` activo, bandera `iot_lab_compiler = 1`, `51` artículos wiki; el endpoint exige CSRF (`403` sin cabecera) y sesión (`401`). `arduino-cli` v1.6.1 (`arduino:avr@1.8.8`, aislado en `/opt/arduino-cli` para `www-data`, §59.5, `FS-051`) compila realmente sketches envueltos para `uno` (predeterminado), `mega` y `nano` (`board` en lista blanca, reporte `avrMetrics` Flash/RAM) junto con `g++` harness y `python3 -I`, protegido por `SAFE_ENV`, bloqueo de `asm`/`#include` absoluto o `..`, `iotCompileLimiter` (`8/min` por usuario) y `MAX_CONCURRENT_COMPILES = 1`. Regla de despliegue: antes de ofuscar en el servidor se copian `ofuscacion.config.mjs`, `obfuscate-client.mjs` y `smoke-obfuscated.mjs` de `$SRC/tools/ofuscacion/` a `/opt/didaktikos-obf/obf-tools/`, se construye un staging nuevo por versión (`staging_vNN`) y la publicación usa `--delete-excluded` preservando `LICENSE.md` y `hexapodo/LICENSE.md`.
10. **Regla UTF-8 de migraciones y 20 simuladores `CP-01`–`CP-20` desplegados en producción v3.4.0 (01-01-2027, §60.1, `FS-052`, `FS-053`, `FS-054`):** toda migración SQL e invocación de `mariadb`/`mariadb-dump` declara `SET NAMES utf8mb4;` y `--default-character-set=utf8mb4` (`0` mojibake en API HTTPS `/api/v1/wiki/articles*`). `IoT/lab.html` soporta `?case=CP-01`..`?case=CP-20` y `?practice=tres_tanques|multi_sensor` con `20` módulos deterministas (`IoT/sims/cp01-*.js`..`cp20-*.js`), catálogo puro `IoT/cases/cp-catalog.js`, registro `IoT/cases/sim-registry.js`, sección «Cómo funciona el caso de estudio» (diagramas `site/media/wiki/iot/` + lightbox CSP-safe), selector de placa AVR (`uno`/`mega`/`nano`) y despachador backend por lista blanca `api/lib/iot-cp-harnesses.mjs` (`400 invalid_practice_id` fuera de whitelist). `cobertura.mjs` incluye `"IoT"` (`0 SIN COBERTURA`), bandera `iot_cp_simulators = 1` (`15_migracion_iot_cp20.sql`), `81` scripts ofuscados en `staging_v34` → `$PUB`, y swap ampliada a `2 GB` (`swappiness=10`).
11. **Despliegue productivo v3.5.0 (02-01-2027, §61.1, `FS-055` resuelta):** globo universal de fallas/mejoras (**estrictamente solo usuarios autenticados**, `401` sin sesión; usuario de sesión + solo comentario) clasificado en servidor con **M3 Chips** vanilla CSS (`site/css/m3-chips.css`, promoción en 1 clic a `maintenance_tickets`), remediación trilingüe integral (`656` claves `site-i18n`, `0` inline `style=` en `profesor.js`), **51 artículos del Wiki traducidos a `en`/`zh` con carga lazy (`wiki-data-en.js`/`wiki-data-zh.js`) y `?lang=` operativo en `api/server.mjs`**, tour `iot_lab` + `hexapodo_cnn` en `KNOWN_KEYS`, y contador de usuarios/visitas **exclusivamente en `index.html`** con desglose público agregado `visitas.html` **solo con datos verificados** (cero descargas GeoIP, cero IPs ni PII).
12. **Despliegue productivo v3.6.0 (02-01-2027, §62.1, `FS-056` resuelta):** enlaces explícitos a `index.html` y `hub.html` en todos los simuladores (`web/`, `eprix/eprix.js`, `SimuCANBus/src/App.tsx`, `SimuCANConnect/`, `escaner/src/App.tsx`, `visitas.html`), preservación de sesión sin re-login (`session.js` + `login.js`), tags v3.5 protegidos en `vite.config.ts` + `vite-builds/`, normalización `../` en `/diag/`, y eliminación completa del Piloto Psicométrico (`eval/piloto.*`, `api/lib/piloto-routes.mjs`, `tools/*piloto*.mjs`, `hub.html`, `eval/index.html`, `site/diag/index.html`, `site-i18n.js`, `verify-site.mjs`, `ofuscacion.config.mjs`) conservando intactas las tablas históricas `piloto_*`.

13. **Activos de taller, patente y duplicados (02-01-2027, §63, F34):** la patente `CN208507066U` pertenece a Jinan Yingchuang Tianyuan Education Technology y la memoria en español atribuye la titularidad a Liu Xinlei; no se presume titularidad del ITZ ni se presenta el banco como activo propio sin licencia, cesión o convenio documentado. Los duplicados de `Notas del curso` y `Carreras` se conservan hasta decisión expresa; no se eliminan `Form6.frx`, `Form10.frx` ni `Page6–Page8.resx` porque son recursos de formularios.
14. **Manual didáctico en DOCX (02-01-2027, §64, `FS-059`–`FS-066`):** todo manual se genera con `build_manual.py` desde el corpus y el inventario de figuras del dominio, aplica los 5 colores y las tipografías de `Estilos-globales` y numera las figuras por unidad (`Figura N.M`), con pie y referencia en el texto. Antes de regenerar se ejecuta `preparar_figuras.py`, que debe tomar solo las 188 fotografías base (no las 720 estilizadas) y resolver las rutas desde `__file__`; el índice usa `Heading 1` real y el TOC se actualiza al abrir (`updateFields`).
15. **Traducción editorial y figuras (02-01-2027, §67, `FS-073`/`FS-074`):** toda figura de los libros chinos se **restaura primero** con la cadena adaptativa (descreen `σ=clip(P/2.5, 0,7; 2,2)`, NLM, CLAHE, tono `p2–p98 → [12,248]`, Lanczos ≥2000 px) y solo se acepta si pasa el gate objetivo (nitidez ≥25, contraste ≥45, píxeles puros ≤70 %, escala ≤3×, sin trama residual ni texto ilegible). Si falla, se describe en `<id>.desc.md` y se **genera** una figura nueva en español; sin generador disponible queda «pendiente de generación». `imagenes_extraidas/` no se borra, el estilo X aplica solo a tablas y `cv2` se ejecuta con `C:\Program Files\Python313\python.exe`.

16. **Prompts ejecutables de servidor y skills (02-01-2027, §68, `FS-075`):** todo prompt que se entregue para ejecutar en el servidor se redacta con la skill `ddktks-prompt-servidor`, declara baseline y compuertas, preserva secretos y permisos, incluye manifiesto y rollback, y no se marca como ejecutado hasta correrlo en producción. La auditoría de skills debe corregir las cifras con `verify-site.mjs` y `cobertura.mjs`, no copiarlas de una skill vieja. La landing y las páginas públicas no exponen información del servidor.

17. **Conciliación del conocimiento CENDET (02-01-2027, §69, `FS-076`/`FS-078`–`FS-081`):** el paquete CENDET se cita con la numeración general (F117–F119) y **no** se reutilizan sus identificadores internos `F1`–`F12`; la carpeta local se retiró solo después de inventariar, archivar el delta e integrar §69, y la copia externa de `Mi curriculum` permanece como referencia. El análisis de licenciamiento de CENDET no cambia por sí mismo la licencia del sitio ni la de `Simulador/`.

18. **Nombres de skills del proyecto (02-01-2027, §70, `FS-077`):** las 19 skills generadas en los catálogos activos (15 raíz + 4 plataforma) usan el prefijo `ddktks-`; `generate-image` (externa, MIT), las 3 globales Didaktikos, las copias anidadas de `Curso 03` y los respaldos históricos quedan fuera. El catálogo se ordena por bloques, los nombres anteriores solo viven en la tabla de equivalencias y, tras cualquier renombrado, se regeneran las copias instaladas y se reinicia la sesión DSH.

19. **Espejo total del conocimiento (02-01-2027, §70, `FS-077`):** `Simulador/Conocimiento acumulado/` debe ser idéntico byte a byte a `Conocimiento acumulado/` en todo su árbol, incluidos los respaldos del banco; la verificación es `4/4` y paridad total con `_work/validate_acumulados.py`.

20. **Alcance planificado v3.7.0 (02-01-2027, §71, `FS-082`, no desplegado):** rediseño analítico de `visitas.html` 100 % con tokens `--ddk-*` (`didaktikos-tokens.css`, 5 paletas + modo oscuro sin textura de robots), topbar canónica (`[data-ddk-theme]`, `#ddk_mode_toggle`, `.lang-btn`, `[data-session-member]`), avatares monograma (cero logos externos), mapa SVG ligero (`< 8 KB`), sparklines y filtro `?institution=` / `?from=&to=` en `stats-routes.mjs` sin cambios DDL, exportación CSV BOM + `@media print`, trilingüe y CSP-safe. *(En `origin/main` `5be01fb` figuraba como punto 13 / `§63` / `FS-057`; renumerado al conciliar.)*
