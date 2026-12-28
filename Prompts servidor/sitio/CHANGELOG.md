# CHANGELOG · Didaktikos Electromovilidad

## v3.2.0 — 28 de diciembre de 2026 · Robótica Móvil: 12 módulos y wiki de 41 artículos

### Robótica Móvil (`robotica-movil.html`, `site/css/home.css`, `site/js/site-i18n.js`, `index.html`)
- Se sustituye el marcador `[PENDIENTE-USUARIO]` por la sección `#ruta`: 4 resultados de aprendizaje, 4 bloques, 12 tarjetas de módulo, mapa de la ruta, perfiles Sistemas/Electromecánica, laboratorio CNN y nota de honestidad. El hero y `rob_curriculum_note` ya no declaran «en construcción».
- `index.html`: HUD `5/12/41/257/3`; la sección de Robótica Móvil suma `12 módulos · 60 h`; Electromovilidad conserva `29 artículos de electromovilidad`.
- `site-i18n.js`: 60 claves nuevas en `es`/`en`/`zh`; 563 claves totales; 592 claves distintas en 24 páginas.

### Wiki (`wiki/articles/30–41`, `wiki/wiki.js`, `wiki/wiki-data.js`, `wiki/index.html`)
- 12 artículos `f30`–`f41` (M01–M12) con citas normalizadas `F107`–`F116`; total de 41 artículos.
- Nuevo grupo `robotica`; `wiki-data.js` regenerado (41 artículos, 1024 citas, 116 imágenes, 26 animaciones).
- `wiki/index.html`: marca y navegación de Didaktikos; enlace a Robótica; `wiki_brand_sub`; `nav_robotics`.
- `wiki/wiki.js`: entradas `f30`–`f41`; `build-wiki-data.mjs` y `verify-site.mjs` actualizados a 41; `browser-test.mjs` a 41.

### Base de datos y despliegue
- `BDD Design/12_migracion_wiki_v3.sql` regenerada con versión 3.2.0 y 41 artículos; no hay migración 14 ni cambios de `courses`/`subject_areas`.
- `api/server.mjs` ya acepta `f\d{2}`; no se crea un servicio nuevo: se reutiliza `didaktikos-api.service` (`NO_NEW_SERVICE`).
- `Prompts servidor/` queda con un único prompt de ejecución (`PROMPT_EJECUCION_SERVIDOR.md`), `sitio/` con los 41 artículos, migración 12, imágenes, conocimiento 2.30 y `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`; se retiran los prompts/README/manifiesto v3.1 y v3.2 anteriores.
- `Conocimiento acumulado`: v2.30, §55, F107–F116, FS-041–FS-044; `logica.md` 1.7; `fallas_y_soluciones.md` 1.8; grafo 555/778.

## v3.1.0 — 25 de diciembre de 2026 · Landing multiárea por rutas «Aprender …»

### Landing (`index.html`, `site/css/home.css`, `site/js/site-i18n.js`)
- La rejilla de 5 tarjetas y el spotlight del hexápodo se sustituyen por **cinco secciones** (`#aprender-diseno-3d`, `#aprender-iot`, `#aprender-robotica-movil`, `#aprender-electromovilidad`, `#emprender`) más una barra sticky de rutas (`#areas`), conservando hero, HUD, metodología, docentes, nosotros, novedades, CTA y footer.
- La barra de rutas marca el chip de la sección visible con `is-active` y `aria-current` (scroll-spy con `IntersectionObserver` en `site/js/site.js`).
- Contenido verificado: Robótica Móvil usa el hexápodo real (`6` patas, `72` pesos, `PIC18F2550`, `14/14` pruebas, semilla `42`, GA `160×350`, MSE `0.0409/0.0327/0.0727`, GD `0.3636`, licencia `DRL-1.0`); Electromovilidad muestra `10` módulos, `29` artículos, `11` simuladores y `114` fallas AMEF; Diseño 3D, IoT y Emprender declaran «Temario en construcción» sin inventar contenido.
- El HUD lleva `data-stat` y una **guarda nueva en `tools/verify-site.mjs`** que compara los conteos `5/12/29/257/3` con `index.html`, `hub.html`, `wiki/articles`, `banco_preguntas.json` y los idiomas.
- i18n `es`/`en`/`zh`: `26` claves nuevas (`477 → 503`); `534` claves distintas en `24` páginas; `verify-site` en `0` problemas.
- `tools/browser-test.mjs`: comprobaciones de landing y hub actualizadas a la v2 (5 secciones, 5 chips, HUD con `data-stat`, títulos EN/ZH, tarjetas `.module-card`, primer grupo zh) y wiki a `29` artículos.
- `tools/screenshots.mjs`: pre-carga de imágenes lazy (recorre la página antes de la captura de página completa) para que la evidencia incluya el hexápodo.
- Capturas: `docs/capturas/landing-v2/` (escritorio, EN, ZH, claro, móvil).

## v3.0.0 — 25 de diciembre de 2026 · Portal Multiárea Didaktikos®, Remediación CSP Integral e Integración del Simulador CNN de Hexápodo

### Portal Multiárea y Páginas de Área (`index.html`, `electromovilidad.html`, `robotica-movil.html`, `iot.html`, `diseno-3d.html`, `emprendimiento.html`, `site/css/home.css`)
- Transformado `index.html` en el **portal multiárea de Didaktikos®** con 5 rutas tecnológicas (`Diseño 3D`, `IoT · Internet de las Cosas`, `Robótica Móvil` destacada como nuevo módulo, `Electromovilidad` y `Emprendimiento`), preservando la marca mixta registrada (`logo-didaktikos-coral.svg`, `logo-didaktikos-golden.svg`, `isotipo-cohete-d.svg`, subtítulo `Super Creativos`), las 5 paletas `--ddk-*`, modo claro/oscuro, menú móvil accesible, sección de autoría única (**Tomás Emmanuel Higareda Pliego**) y paridad trilingüe `es`/`en`/`zh` (`477` claves en `site-i18n.js`).
- Trasladada íntegra la landing del seminario de Electromovilidad a `electromovilidad.html` con breadcrumb y navegación multiárea; diseñada `iot.html` con estética electrónica de nodos/pistas sobre tokens `--ddk-sky`/`--ddk-aquamarine`; añadido `sitemap.xml` e imagen Open Graph `site/media/og/didaktikos-og.png`.

### Robótica Móvil — Simulador CNN de Hexápodo Tolerante a Fallas (`hexapodo/`, `hub.html`, `site/js/tour-defs.js`)
- Trasladado y ordenado `fault_tolerant_hexpod` en `Simulador/hexapodo/` (`src/`, `tests/`, `tools/build-bundle.mjs`, `media/`, `dist/`), preservando intacta su `LICENSE.md` (`DRL-1.0`) y sus **14/14 pruebas de regresión** contra el firmware `Master.c` (`PIC18F2550`, semilla `42`, MSE GA `0.0409 / 0.0327 / 0.0727`, GD `0.3636`).
- Empaquetado como bundle IIFE CSP-safe y `file://` (`hexapodo/dist/index.html` + `hexapodo.bundle.js`), con puerta de sesión `session-gate.js`, telemetría `DidakSimTracker` (`hexapodo_cnn`), diccionario trilingüe (`58` claves `es`/`en`/`zh`), Tour Spotlight de 6 pasos (`237` claves totales en `tour-i18n.js`), tarjeta en `hub.html` (12 simuladores totales) e inclusión en `tools/ofuscacion/ofuscacion.config.mjs`.

### Remediación CSP en Producción (`FS-028..FS-031`) y Migración MariaDB 13 (`BDD Design/13_migracion_areas_landing.sql`, `api/lib/areas-routes.mjs`)
- Autoalojados `12` archivos `.woff2` (`Bruno Ace`, `Fredoka`, `Nunito`, latin + latin-ext + licencias SIL OFL 1.1) en `web/vendor/didaktikos/fonts/` + `didaktikos-fonts.css`; eliminados el 100 % de enlaces a Google Fonts (`FS-028`), el 100 % de atributos `style="..."` y handlers `onclick=` en las `24` páginas HTML (`didaktikos-csp-overrides.css`, `FS-029`), corregidas las rutas `url()` del patrón de robots en `site/css/site.css` (`FS-030`) y habilitado fallback de sesión demo ante HTTP `404/405/501` en servidores estáticos locales (`FS-031`), con nuevas guardas permanentes en `tools/verify-site.mjs`.
- Creada migración aditiva e idempotente `BDD Design/13_migracion_areas_landing.sql` (`subject_areas` + columnas `landing_*` + `iot` + `emprendimiento`, tabla `area_interest_signups`, `sim_catalog.hexapodo_cnn` y bandera `feature_flags.landing_multiarea`) junto con los endpoints `GET /api/v1/areas` y `POST /api/v1/areas/interest` (`api/lib/areas-routes.mjs`).

---

## v2.9.0 — 21 de diciembre de 2026 · Nueva Interfaz Panorámica 16:9 BEV v2 y Tour Interactivo Trilingüe

### Simulador de Cableado BEV v2 (`web/js/data.js`, `web/js/simulator.js`, `web/css/bev_wiring_v2.css`, `web/img/bev_v2/`)
- Publicados **16 sprites isométricos 3D RGBA**, silueta **X-Ray** (`car_xray_glow.webp` + fallback `.png`) y cuadrícula técnica en `web/img/bev_v2/`, además de la maqueta de referencia en `docs/capturas/bev-v2-maqueta.webp`.
- Actualizado `SIMULATOR_DATA.bevWiring` a `layoutVariant: "bev_panoramic_v2"` (`1920×1080`) con **5 zonas**, **12 flechas de flujo**, **5 tipos de cable**, **16 dispositivos**, **42 bornes** con `pinColor` (0 ocurrencias de `"Eatrada"`, bornes completos en `DXLJQ1`, `DXLJQ2`, `ZLJCQ`, `DCDCZHQ`, `DDJKZQ` y `DY12V`) y **22 conexiones** en **4 etapas guiadas**.
- Implementado motor SVG unificado (`#layer_grid` → `#layer_backdrop` → `#layer_zones` → `#layer_devices` → `#layer_cables` → `#layer_pins`), validación por `cableId` + curvas Bézier suaves y **`▶ MODO GUIADO`** interactivo (`#btn_guided_mode`) con paridad trilingüe `es`/`en`/`zh` en `web/js/i18n.js`, preservando cero regresión en `bevPrinciples`, `hybridSeries`, `hybridParallel` y `hybridCombined`.

---

## v2.8.0 — 20 de diciembre de 2026 · Wiki v3 (29 artículos, 91 imágenes y 22 animaciones didácticas)

### Contenido, imágenes y animaciones (`wiki/`, `site/media/wiki/`, `web/js/notes_renderer.js`)
- Ampliado el wiki de 12 a **29 artículos** (`f01–f29`, `25 315` palabras, `869` citas `[F#·s/n/p#]`), cubriendo los **48 decks (`00–47`)**, las secciones `§0–§47`, los anexos `A–E`, el ecosistema de simuladores/escáner/evaluación v2 y la base AMEF.
- Curadas y optimizadas **88 imágenes** (+ **2 GIF** existentes, `91` inserciones totales en `23` artículos, `0` huérfanos) en `site/media/wiki/f##/` con `wiki/tools/curate-wiki-images.py` y `manifest.json` (cero `.emf`/`.wmf`, lightbox accesible y fondo claro en modo oscuro).
- Construido motor `wiki/animaciones/wiki-anim.js` + `wiki-anim.css` (100 % CSP `script-src 'self'` y `file://`) con **22 módulos de animación didáctica interactiva** (`26` bloques `:::anim` en `25` artículos, cubriendo el 100 % de los `24` módulos temáticos `f01–f10` y `f13–f26`, más `f28`).
- Ampliado `web/js/notes_renderer.js` para `![alt](url "pie")` y `:::anim id "titulo"`, `wiki/wiki.js` con 5 grupos + buscador local, `site/js/site-i18n.js` (`es`/`en`/`zh` sincronizados, `347` claves), `BDD Design/12_migracion_wiki_v3.sql` (`209 KB`, versión `3.1.0`), `wiki/tools/sync-wiki-db.mjs` (`--emit-sql` / `--apply`) y `docs/nginx-wiki-media.conf.example`.

---

## v2.7.0 — 11 de diciembre de 2026 · Escáner de diagnóstico OBD-II / UDS (`escaner/`) y Sistema Experto AMEF

### Base de datos y datos (`BDD Design/`, `escaner/data/`)
- Aplicada `BDD Design/11_escaner_obd.sql` con `diag_dtc_catalog` (38 DTC), `diag_pid_catalog` (20 PIDs), `diag_vehicles` (8 vehículos ISO 3779), `diag_sessions`, `vw_diag_escaner_resumen` y alta de `escaner_obd` en `sim_catalog` + `feature_flags.escaner_obd`.
- Importación transaccional verificada con `tools/import-escaner-datos.mjs --apply --verify` y puerta de datos `tools/validar_datos_escaner.mjs`.

### Frontend, Backend y Nginx (`escaner/`, `api/lib/diag-routes.mjs`, `hub.html`)
- Construido módulo `escaner/` en React 19 + TypeScript 5.8 + Vite 6 (bundle IIFE `escaner/dist/assets/escaner.bundle.js`, 83.54 kB gzip) con soporte `file://` y `https://`, 5 paletas `--ddk-*`, claro/oscuro, i18n `es`/`en`/`zh`, modo práctica y modo examen opaco (4 y 10 min) con rúbrica de 100 pts (68/68 pruebas Vitest).
- Integrado en `hub.html` (`group_diag`), `site/js/site-i18n.js`, `tools/verify-site.mjs` (9 páginas), `api/lib/diag-routes.mjs` (`/api/v1/diag/sessions*`) y Nginx (`/escaner/dist/` con bloqueo 403 de `src/` y `data/`).

---

## v2.6.0 — 9 de diciembre de 2026 · Banco de evaluación v2 ("Efecto Antigravity") y Sección Profesor multi-universidad

### Base de datos y medios (`BDD Design/`, `site/media/eval/`)
- Ampliada `BDD Design/08_migracion_banco_v2.sql` con `cognitive_level`, copia congelada v2 en `eval_attempt_answers` (`correct_indices_json`, `question_type`, `payload_json`, `media_path`) y modos/tiempos en `eval_exams` (`exam_mode`, `progressive_order`, `seconds_per_question_v2 = 30`, `total_seconds_v2 = 300`).
- Creada `BDD Design/09_migracion_modulo_profesor.sql` con `course_group_teachers`, `group_invite_links`, `group_invite_redemptions`, `vw_teacher_group_roster` y `vw_teacher_eval_summary`.
- Publicadas 95 imágenes de reactivos en `site/media/eval/` y fragmento Nginx en `docs/nginx-eval-v2.conf.example`.

### Backend (`api/server.mjs`, `api/lib/eval-bank-v2.mjs`, `api/lib/teacher-routes.mjs`)
- Integrado motor v2 detrás de `feature_flags.eval_banco_v2` (orden progresivo, `imagen_alt`, rutas `/media/eval/`, calificación parcial en servidor, modo `practice` vía `POST /api/v1/eval/attempts/:code/check-item` y preservación intacta de v1).
- Añadidas rutas RBAC multi-tenant para auto-registro docente multi-universidad (`GET /api/v1/institutions`, `POST /api/v1/teachers/register`), gestión de grupos, QR/enlaces de invitación (`GET/POST/DELETE /api/v1/teacher/groups/:id/invites`, `GET/POST /api/v1/invites/:token/*`), administración de alumnos y boletas CSV.

### Frontend (`eval/`, `profesor/`, `unirse.html`, `site/js/vendor/qrcode-svg.js`)
- Actualizados `eval/eval.js` y `eval/eval.css` con tarjetas "Efecto Antigravity" y los 5 tipos de reactivo (`multiple_choice`, `negative_choice`, `matching_columns` Drag & Drop + clic, `image_hotspot`, `scenario_branching`).
- Creada Sección Profesor (`profesor/index.html`, `profesor/registro.html`) y página de invitación por QR (`unirse.html`, `site/js/unirse.js`) con generador SVG QR 100 % local y traducciones `es`/`en`/`zh`.

---

## v2.5.0-preview — 8 de diciembre de 2026 · Motor de evaluación v2 (preparado, no activado)

Sin cambios de comportamiento. Se añaden artefactos para evaluar con **10 opciones y 3 correctas** y
cinco tipos de reactivo, detrás de la bandera `eval_banco_v2` (apagada por defecto).

- `api/lib/eval-bank-v2.mjs`: carga y valida el banco v2, compone exámenes por tipo, sanea sin filtrar
  claves y califica con crédito parcial (+1 acierto, −0.5 error, mínimo 0).
- `tools/eval-v2-test.mjs`: 33 pruebas (composición determinista, saneado, parcial, tipos e intento
  completo). Ejecutar con `node tools/eval-v2-test.mjs`.
- `BDD Design/08_migracion_banco_v2.sql`: DDL aditiva (bank_version, question_type, correct_count,
  media_path, payload_json, selected_indices_json, score_partial) y vista de control.
- `tools/import-eval-bank-v2.mjs`: importador con simulación por defecto; escribe solo con `--apply`.
- `docs/banco-v2-integracion.md`: puntos de parche en `server.mjs` y `eval.js`, fases de despliegue,
  criterios de aceptación y rollback.

El motor v1 (`eval-bank.mjs`) no se modifica y sigue sirviendo 60 conceptos, 60 reactivos y 10 plantillas.

---

## v2.4.0 — 3 de diciembre de 2026 · Endurecimiento de seguridad y despliegue productivo

Postura de seguridad en producción sobre `https://didaktikos.com.mx` en cuatro capas (auditoría y
remediación del 03-12-2026, [F65 · §31]).

### Sistema operativo (Ubuntu 26.04.1 LTS)

- `ufw` activo (`deny incoming`): solo `22/tcp`, `80/tcp` y `443/tcp`; MariaDB (`3306`) y API (`4000`)
  solo en `127.0.0.1`.
- `fail2ban` (backend `nftables`, 3 jails): `sshd` (aggressive), `nginx-limit-req`, `nginx-botsearch`.
- SSH solo llave pública; `AllowUsers`, `MaxAuthTries 3`, forwarding deshabilitado.
- `sysctl`/AppArmor endurecidos (109 perfiles enforce); `unattended-upgrades` y 25 paquetes parcheados.

### Servidor web (Nginx)

- TLS 1.2/1.3 (Let's Encrypt ECDSA), HTTP/2, `server_tokens off`, HSTS y **CSP estricta** `script-src 'self'`.
- Límites de tasa y conexión: `sim_req_limit` 25 r/s, `auth_req_limit` 20 r/m, `sim_conn_limit` 40.
- Bloqueo `403` de superficies internas: `SimuCANBus/src`, `eval/data`, `api/`, `tools/`, `docs/`,
  `Conocimiento acumulado/`, archivos ocultos y extensiones no web.
- Puertas de sesión **CSP-safe**: las 5 rutas protegidas (`hub.html`, `web/index.html`,
  `web/eprix/eprix.html`, `eval/index.html`, `SimuCANBus/dist/index.html`) migradas a
  `site/js/session-gate.js`; `site/js/session.js` valida `/api/v1/auth/me` en HTTP/HTTPS.

### API, evaluación en servidor y MariaDB

- API REST Node.js 22 cero-dependencias en `127.0.0.1:4000` (sandboxing `systemd`, CSRF + `Origin`,
  `verifyPasswordDummy()` anti-timing, rate limiters por IP/cuenta/usuario).
- **Evaluación 100 % en servidor**: banco congelado en `vm` aislado, calificación en `/submit` y
  revisión bloqueada (`403`) hasta `release_at`; al cliente solo llegan enunciados y opciones.
- MariaDB 12.3.4 endurecida: sin BD `test`, sin permisos `PUBLIC`, `simulador_app` limitado a
  `SELECT, INSERT, UPDATE, DELETE ON simulador.*`.

### Verificación

```text
node tools/verify-site.mjs          → 0 problemas
node tools/api-security-test.mjs    → 16/16
node tools/signup-progress-e2e.mjs  → 18/18
```

---

## v2.3.0 — 2–3 de diciembre de 2026 · SimuCANBus (analizador y simulador CAN web)

Módulo nuevo **SimuCANBus**, reconstrucción web multiplataforma de **ZLG CANTest v2.33** a partir de
ingeniería inversa estática ([F66 · §21.8]), integrado como tarjeta protegida en el hub.

### Rutas nuevas

| Ruta | Qué es |
|---|---|
| `SimuCANBus/` | Proyecto React 19 + TypeScript 5.8 + Vite 6 (Vitest) |
| `SimuCANBus/dist/` | Bundle IIFE de producción (`simucanbus.bundle.js` + CSS inyectado) |
| `SimuCANBus/src/transports/` | HAL `ICanTransport` (paridad `ControlCAN.dll`) |
| `SimuCANBus/src/modules/` | `dbcParser`, `fileFormats`, `busUsage` |

### Funcionamiento

- **HAL CAN**: Web Serial API con 5 codecs (SLCAN/Lawicel, Waveshare USB-CAN-A variable y fijo,
  ZLG binario 13 B, ASCII Candump/CSV); **simulador de bus EV virtual** (J1939 `BSD`/`CSD`, inversor,
  pack, `EMCY_118`, heartbeat, respuesta en `0x100` e inyección de 6 fallas); **WebSocket CANET-TCP 13 B**.
- **Herramientas**: monitor con agrupación por ID y periodo, transmisión básica/avanzada, analizador
  DBC/J1939 (Intel/Motorola, `M`/`m<N>`, `VAL_`, IEEE-754, PGN 18-bit), carga de bus 60 s, diagnóstico
  SJA1000 (21 códigos ZLG + decodificador ECC/ALC), reproductor `.can` y grabación real-time con rotación.

### Integración

- `hub.html`: nuevo grupo **Bus CAN y telemetría** con tarjeta a `SimuCANBus/dist/index.html`
  (claves `hub_group_can`, `demo_simucanbus`…); i18n `es/en/zh` sincronizada (240 claves).
- Bundle **IIFE clásico sin CORS** (`didaktikosHubGatePlugin` en `vite.config.ts`), `data-site-root`
  y puerta de sesión; opera offline (`file://`) y vía HTTP/HTTPS (habilita Web Serial API).

### Verificación

```text
npm test                    → Vitest 11/11
node tools/verify-site.mjs  → 8 páginas HTML, 0 problemas
```

Pendiente operativo: `C:\Program Files (x86)\CANTest\Informacion - Web Serial API.txt` resultó copia de
`PROMPT.txt`; si existe un protocolo serial propietario, se añadirá como codec en `wireCodecs.ts`.

---

## v2.2.0 — 30 de noviembre de 2026 · Evaluación de conceptos

Nueva sección de validación de conocimiento dentro del hub de demos. Cada intento genera un examen
nuevo con banco grande, opciones y preguntas aleatorias, y un límite duro de 2:45 (menos de tres
minutos).

### Rutas nuevas

| Ruta | Qué es |
|---|---|
| `eval/index.html` | Evaluación de conceptos — **protegida** por sesión |
| `eval/eval.css` | Estilos del examen, recibo y revisión |
| `eval/eval.js` | Motor: selección, barajado, temporizadores, seguridad y calificación |
| `eval/config.js` | Composición 6/2/2, 16 s por pregunta, tope 165 s y fecha de liberación |
| `eval/data/module-01.json` … `module-10.json` | Banco fuente: 60 conceptos y 60 preguntas |
| `eval/data/bank.js` | Banco empaquetado (generado) |
| `eval/data/dynamic.js` | 10 plantillas de preguntas con datos variables |
| `eval/tools/build-bank.mjs` | Validación y empaquetado del banco |
| `eval/BANCO_CONCEPTOS.md` | 60 conceptos con definición y cita |
| `eval/BANCO_PREGUNTAS.md` | 60 preguntas con respuesta correcta y justificación de cada distractor |
| `eval/README.md` | Diseño, reglas, seguridad y mantenimiento |

### Funcionamiento

- **Banco:** 60 conceptos (6 por módulo), 50 preguntas de opción múltiple, 10 de caso y 10 plantillas
  dinámicas (C-rate, tensión de pack, energía, autonomía, balanceo, shunt, SOC, celdas, guantes y
  aislamiento).
- **Cada intento:** 10 preguntas — 6 de opción múltiple (60 %), 2 de caso (20 %) y 2 dinámicas
  (20 %) — con orden de preguntas y de opciones barajado por semilla. Un intento en curso se
  reanuda al recargar; no se reinicia.
- **Tiempo:** 16 s por pregunta y tope total de 165 s (2:45). Una pregunta a la vez, sin retroceder;
  al agotarse el tiempo se avanza o se envía.
- **Seguridad:** copiar, cortar, pegar, arrastrar, menú contextual y selección bloqueados; atajos
  interceptados; cambio de pestaña detectado; dos infracciones anulan el intento. Calificación y
  respuestas correctas solo desde `releaseAt` (17 dic 2026, 23:59).
- **Persistencia local:** `didaktikos.eval.current` y `didaktikos.eval.attempts`.

### Integración

- `hub.html`: nuevo grupo **Evaluación** con tarjeta a `eval/index.html`; descripción del hub
  actualizada a «ocho simuladores, una evaluación y dos documentos».
- `robots.txt`: `Disallow: /eval/`.
- `README_AUTH.md` e `INTEGRATION.md`: ruta, gate, composición y mantenimiento del banco.
- `tools/verify-site.mjs`: incluye `eval/index.html`, comprueba el gate y las 51 claves usadas por
  el motor.
- `tools/browser-test.mjs`: 36 comprobaciones nuevas del flujo de evaluación.
- `tools/screenshots.mjs`: capturas de portada y examen.

### Claves i18n nuevas (66, en `es` · `en` · `zh`)

Grupo `eval_*` (61) para portada, reglas, examen, recibos, revisión, resultados, seguridad y
avisos; más 5 claves del hub (`hub_group_eval`, `hub_group_eval_desc`, `hub_open_eval`,
`demo_eval`, `demo_eval_desc`). Total del sitio: 223 claves.

### Verificación

```text
node tools/verify-site.mjs   → 223 claves × 3 idiomas, 0 referencias rotas
node tools/browser-test.mjs  → 96/96 (HTTP y file://)
```

Las pruebas cubren: banco de 60/60/10, composición 6/2/2, tiempo menor a 180 s, cuatro opciones por
pregunta, bloqueo de copia, avance sin retroceso, infracciones de pestaña, intento anulado, recibo
sin calificación antes de la fecha, liberación simulada, revisión con justificaciones y gate de la
ruta.

---

## v2.1.0 — 30 de noviembre de 2026 · Retiro de la información de servidor

Por indicación de seguridad, la landing dejó de exponer cualquier dato del servidor que sirve el
curso. La información **no se publica en ninguna página ni en el paquete de idiomas**.

### Cambios

| Ruta | Cambio |
|---|---|
| `index.html` | Eliminada la sección completa **Plataforma / Servidor**: arquitectura, comandos de ejecución, árbol de despliegue, mapa de sitio, configuración del servidor web, rutas del sistema y dominio de producción. Eliminado el enlace de navegación «Plataforma» y los enlaces a `README_AUTH.md` e `INTEGRATION.md`. Pie de página neutralizado. |
| `wiki/index.html` | Eliminado el enlace de navegación a la sección retirada. |
| `site/js/site-i18n.js` | Eliminadas 30 claves × 3 idiomas del bloque de plataforma (`land_platform_*`, `land_pf_*`, `nav_platform`, `cmd_copy`) para que las cadenas no viajen al cliente. Añadida `foot_credits`: 157 claves finales. |
| `site/js/session.js` | Comentario de cabecera sin referencias a la arquitectura del sitio. |
| `login.html` · `site/js/site-i18n.js` | Aviso de seguridad redactado sin describir la arquitectura; conserva la advertencia de que no es seguridad real. |
| `hub.html` · `wiki/index.html` | Pie de página neutralizado. |
| `web/eprix/eprix.html` | Comentario técnico sin referencias a protocolos de ejecución. |
| `README_AUTH.md` · `INTEGRATION.md` | Retirados comandos y rutas de despliegue; quedan como documentación técnica del repositorio. |
| `docs/capturas/*.png` | Regeneradas sin la sección retirada. |
| `tools/browser-test.mjs` · `tools/smoke-check.mjs` | Nuevas comprobaciones de ausencia de información de servidor en la landing. |

### Verificación

```text
node tools/verify-site.mjs   → 157 claves × 3 idiomas, 0 referencias rotas
node tools/browser-test.mjs  → 60/60 (HTTP y file://)
```

---

## v2.0.0 — 29 de noviembre de 2026

Reestructuración de `Simulador/` como sitio completo: landing pública, wiki del curso con citas
verificables, login local y hub de demos protegido. El motor de simulación no se modificó.

### Rutas nuevas

| Ruta | Qué es |
|---|---|
| `index.html` | Landing (reemplaza el redireccionador `meta refresh`) |
| `login.html` | Login local `didaktiko` / `demo` + Google opcional |
| `hub.html` | Hub de demos (protegido) |
| `wiki/index.html` | Wiki: índice, lector, TOC, glosario y cifras clave (público) |
| `wiki/wiki.js` | Router por hash y render con `notes_renderer.js` |
| `wiki/wiki-data.js` | Payload offline generado (12 artículos) |
| `wiki/articles/*.md` | Fuente Markdown de los 12 artículos |
| `wiki/tools/extract-annexes.mjs` | Extrae Anexo A/B del conocimiento acumulado |
| `wiki/tools/build-wiki-data.mjs` | Empaqueta los `.md` en `wiki-data.js` |
| `site/css/site.css` | Piel Didaktikos del sitio público |
| `site/js/session.js` | Sesión local y puerta de acceso (`DidakSession`) |
| `site/js/site-i18n.js` | Diccionario ES/EN/ZH de landing, login, hub y wiki |
| `site/js/site.js` | Comportamiento compartido (idioma, tema, sesión, UI) |
| `site/js/login.js` | Formulario local y carga diferida de Google |
| `tools/verify-site.mjs` | Verificación estática (i18n, referencias, gate, wiki) |
| `tools/audit-citations.mjs` | Auditoría de citas contra el conocimiento y el corpus |
| `tools/browser-test.mjs` | Prueba real en Chrome headless (57 comprobaciones) |
| `tools/smoke-check.mjs` | Inspección de un DOM volcado |
| `tools/screenshots.mjs` | Capturas de las vistas principales |

### Rutas modificadas

| Ruta | Cambio |
|---|---|
| `index.html` | De redirección ciega a landing completa en tres idiomas |
| `web/index.html` | `data-site-root`, gate en el `<head>`, chip de sesión, enlaces a hub/wiki, `site-i18n.js`; se retiró el widget GIS sin protección |
| `web/js/app.js` | Enlaces profundos `?view=` y `?module=` respetando el gate |
| `web/js/i18n.js` | `I18N.register()`, `supportedLangs`, `storageKey` y título por página (`data-doc-title`) |
| `web/js/theme.js` | Etiqueta del modo claro/oscuro traducida y reactiva a `sim:langchange` |
| `web/eprix/eprix.html` | `data-site-root` y gate de sesión antes de cargar el bundle |
| `web/css/didaktikos-theme-bridge.css` | Estilos del chip de sesión y de los enlaces del navbar |
| `iniciar_simulador.bat` | Abre la landing (`index.html`) en lugar de la SPA |
| `robots.txt` | Excluye `login.html`, `hub.html` y `web/` de la indexación |
| `README_AUTH.md` | Reescrito: login local, contrato de sesión y limitación sin backend |
| `INTEGRATION.md` | Reescrito: nueva IA, gating y guías para añadir demos y artículos |

### Claves i18n nuevas (186, en `es` · `en` · `zh`)

| Grupo | Claves |
|---|---|
| Navegación y sitio | `site_brand_sub`, `nav_home`, `nav_course`, `nav_platform`, `nav_wiki`, `nav_demos`, `nav_login`, `nav_logout`, `nav_hub`, `nav_back_site`, `lang_label`, `theme_label`, `theme_novato`, `theme_principiante`, `theme_intermedio`, `theme_avanzado`, `theme_experto`, `mode_dark`, `mode_light`, `cite_confidence`, `cmd_copy` |
| Landing | `land_doc_title`, `land_hero_*` (6), `land_hud_*` (5), `land_learn_*` (4), `land_module_word`, `land_m01_*` … `land_m10_*` (20), `land_pf_*` (18), `land_wiki_*` (10), `land_cta_*` (3) |
| Login | `login_doc_title`, `login_badge`, `login_title`, `login_desc`, `login_user`, `login_user_ph`, `login_pass`, `login_pass_ph`, `login_submit`, `login_error_*` (3), `login_hint_*` (2), `login_security_*` (2), `login_or`, `login_google`, `login_google_unavailable`, `login_back`, `login_next_notice` |
| Hub | `hub_doc_title`, `hub_badge`, `hub_title`, `hub_desc`, `hub_welcome`, `hub_session_note`, `hub_group_*` (8), `hub_open`, `hub_open_doc`, `hub_locked_note`, `demo_*` (20) |
| Wiki | `wiki_doc_title`, `wiki_badge`, `wiki_title`, `wiki_desc`, `wiki_index`, `wiki_start`, `wiki_read`, `wiki_article`, `wiki_demo` (3), `wiki_lang_notice`, `wiki_toc`, `wiki_prev`, `wiki_next`, `wiki_all`, `wiki_a11_*`, `wiki_a12_*`, `wiki_cite_legend`, `wiki_not_found`, `wiki_back_index` |
| Pie | `foot_author`, `foot_author_name`, `foot_license`, `foot_license_name`, `foot_place`, `foot_rights` |

Las claves nuevas se registran con `I18N.register()` desde `site/js/site-i18n.js`; el paquete base
`web/js/i18n.js` conserva intactas sus claves y su comportamiento.

### Contenido del wiki

12 artículos (`f01`–`f12`) con **560 citas** `[F#·s##]` / `[F#·n##]` / `[F#·p##]`:

1. Conceptos y contexto NEV
2. Fundamentos de electricidad y electrónica
3. Modelos NEV
4. Arquitectura y funcionamiento del vehículo completo
5. Batería de potencia
6. BMS — Sistema de Gestión de Batería
7. Alta tensión y operación segura
8. Balanceo de celdas
9. Vehículos eléctricos de baja velocidad
10. Mercado, política, normatividad y formación
11. Glosario esencial (Anexo B)
12. Cifras clave (Anexo A)

### Comportamiento de sesión

- Credenciales: `didaktiko` / `demo`.
- Clave `didaktikos.session` con `{ user, ts }`; respaldo en `sessionStorage`; borrado al cerrar sesión.
- `web/index.html`, `web/eprix/eprix.html` y `hub.html` redirigen a `login.html?next=…` sin sesión.
- Google sigue disponible como alternativa en `login.html`, creando la misma sesión local.

### Verificación

```bash
node tools/verify-site.mjs                              # 186 claves × 3 idiomas, 0 referencias rotas
node tools/browser-test.mjs http://127.0.0.1:8123/      # 57/57
node tools/browser-test.mjs "file:///…/Simulador/"      # 57/57
```

### No modificado

`web/js/simulator.js`, `web/js/battery_data.js`, `web/js/battery_physics.js`, `web/js/battery_ui.js`,
`web/js/autonomy.js`, `web/js/data.js`, `web/js/notes_data.js`, `web/js/notes_renderer.js`,
`web/js/audio.js` y todo `web/eprix/` salvo el gate en `eprix.html`.
