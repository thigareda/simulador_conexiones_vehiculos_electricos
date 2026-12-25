# LOG · Ofuscación de cliente en Didaktikos — Qué funciona y qué NO funciona

> **Propósito:** Bitácora técnica y operativa incorporada al `Conocimiento acumulado/` a partir de la auditoría real de `Simulador/OFUSCACION_PLAN.md` (25-12-2026) contra el repositorio, las reglas de seguridad CSP `script-src 'self'` (§31), el marco de licenciamiento `GPL-3.0-only AND LicenseRef-HEUL-1.0` (§22) y el motor de pruebas.
> **Veredicto global:** La ofuscación del JS de cliente en Didaktikos **SÍ es realizable**, pero ejecutar el borrador original `OFUSCACION_PLAN.md` sin correcciones habría roto módulos críticos, licencias e integridad de build.

---

## 1 · Lo que SÍ funciona (mantener y reutilizar)

| Práctica / Configuración | Por qué funciona | Evidencia |
|---|---|---|
| **Separar JS de cliente vs backend (`api/`)** | El servidor Node.js 22 no se entrega al navegador; ofuscarlo no aporta seguridad y dificulta depurar incidentes | §31.3 (`didaktikos-api.service`) |
| **Opciones conservadoras de `javascript-obfuscator`** (`compact: true`, `simplify: true`, `stringArray: true`, `stringArrayThreshold: 0.75`, `stringArrayEncoding: ['none']`, `identifierNamesGenerator: 'hexadecimal'`) | Dificulta lectura casual y conserva rendimiento y compatibilidad con `script-src 'self'` (sin `eval()` ni `new Function()`) | `ofuscacion.config.mjs` + `obfuscate-client.mjs` |
| **Desactivar transformaciones agresivas** (`controlFlowFlattening: false`, `deadCodeInjection: false`, `numbersToExpressions: false`, `splitStrings: false`) | Evita degradación extrema en bucles calientes de física/batería/E-Prix (medido en proyectos previos: ~20 s → >300 s con flattening activo) | `OFUSCACION_PLAN.md` + `ofuscacion.config.mjs` |
| **`renameGlobals: false`, `renameProperties: false`, `transformObjectKeys: false`** | Imprescindible para que scripts clásicos compartan globales (`window.initEPrix`, `window.BatteryPhysics`, `window.DidakTour`, `window.I18N`) y claves de objeto | `web/index.html`, `eprix-boot.js`, `battery_physics.js` |
| **`selfDefending: false`, `debugProtection: false`** | Evita que `javascript-obfuscator` inyecte `eval`/`Function` o bucles anti-debugger que rompen CSP estricta y bundles IIFE | §31.2 (`script-src 'self'`) |
| **Construir hacia un staging externo (`--out`)** sin sobrescribir la fuente | Permite ejecutar `verify-site.mjs` y tests unitarios sobre la fuente clara, comparar outputs y hacer rollback inmediato | `obfuscate-client.mjs` (bloquea `--out` dentro de `--src`) |
| **Preservar banner SPDX** (`/*! SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 \| Didaktikos */`) | `javascript-obfuscator` elimina comentarios por defecto; prepender el banner cumple §22.4 | `ofuscacion.config.mjs` |
| **Ejecutar `vm.Script` + detector de `eval()`/`new Function()` por archivo** | Garantiza sintaxis válida y cumplimiento CSP antes de publicar | `obfuscate-client.mjs` + `smoke-obfuscated.mjs` |
| **Nota de entorno Windows + Google Drive (`ESBUILD_BINARY_PATH`)** | En equipos Windows dentro de `"Mi unidad"`, Google Drive puede bloquear/borrar `.exe` recién extraídos en `node_modules` | Solo aplica en builds locales Windows; en el servidor Linux no aplica |
| **Excluir librerías de terceros** (`web/js/vendor/chart.umd.js`) | Ya vienen minificadas y protegen sus licencias MIT originales (`THIRDPARTY.md`) | §22.2 |

---

## 2 · Lo que NO funciona o rompe el sitio (errores detectados en `OFUSCACION_PLAN.md`)

| # | Propuesta original (falla) | Qué pasa realmente en el repo | Solución aplicada en el paquete servidor |
|---|---|---|---|
| 1 | **Ofuscar `eval/**/*.js` en bloque** | `eval/data/bank.js` y `eval/data/dynamic.js` son leídos por `api/lib/eval-bank.mjs` en `node:vm` y Nginx los bloquea con `HTTP 403`. Además `tools/verify-site.mjs` escanea `eval/eval.js` con regex `/\bt\("([a-z0-9_]+)"/g` | Excluir `eval/data/*` y `eval/config.js`; ofuscar solo `eval/eval.js` y `eval/piloto.js` en el staging (correr `verify-site.mjs` sobre la fuente clara) |
| 2 | **Usar `rollup-plugin-obfuscator` en Vite 6** | Incompatible con **Rollup 4** que incluye Vite 6.3.5 en `SimuCANBus/` y `escaner/` | Usar `vite-plugin-javascript-obfuscator` (o hook Rollup propio en `transform`) |
| 3 | **Tratar `SimuCANBus/dist` y `escaner/dist` como "chunks separados" y ofuscar todo el `.bundle.js`** | Ambos `vite.config.ts` generan **un único IIFE** (`inlineDynamicImports: true`: `simucanbus.bundle.js` `341 KB`, `escaner.bundle.js` `331 KB`) que embebe React 19 + `lucide-react`. Ofuscar el bundle entero infla y ofusca ~190 KB+ de código MIT de terceros | Filtrar la ofuscación **antes del bundle** únicamente a `/src/` (`exclude: [/node_modules/]`) y verificar con `grep` |
| 4 | **Ofuscar `i18n.js`, `site-i18n.js`, `tour-i18n.js`, `wiki-data.js`, `notes_data.js`, `circuits.generated.js`, `battery_data.js`, `data.js`** | Son datos puros, Markdown o traducciones (sin lógica IP). `circuits.generated.js` representa `323 KB` de los `437 KB` de `eprix.bundle.js` (`74 %`). Ofuscarlos infla 3–5× el peso y rompe `verify-site.mjs` (`wikiData.includes("${id}:")`) | Excluir todos los archivos de datos/i18n/Markdown en `EXCLUDE_FROM_OBFUSCATION` |
| 5 | **Suponer que `login.html`, `hub.html`, `unirse.html` tienen `<script>` inline** | **Desactualizado:** los **20 HTML** del repositorio tienen **0 `<script>` inline** tras el endurecimiento CSP `v2.4.0` (`site/js/session-gate.js`) | Mantener 0 scripts inline; jamás reintroducirlos al desplegar |
| 6 | **Publicar solo `dist-web/` en lugar de `web/`** | El sitio es multipágina y comparte rutas relativas (`../site/`, `../wiki/`, `../eval/`, `../profesor/`, `../SimuCANConnect/`, `../SimuCANBus/dist/`, `../escaner/dist/`) | Generar un **staging espejo completo** con `rsync` antes de aplicar el overlay ofuscado |
| 7 | **Clasificar `web/vendor/didaktikos/` como "terceros"** | Contiene CSS tokens (`--ddk-*`) y SVGs propios de Didaktikos (0 JS). Además omitió `site/js/vendor/qrcode-svg.js` (generador QR matemático propio) | Documentar `chart.umd.js` como tercero real y excluir `qrcode-svg.js` para no inflarlo innecesariamente |
| 8 | **Llamar `assemblePack(...)` directamente desde `eprix.bundle.js` en `smoke.eprix.test.mjs`** | `eprix.bundle.js` encapsula todo en una IIFE y **solo expone `global.initEPrix`**. Intentar invocar `assemblePack` sobre el bundle ofuscado falla siempre | Validar `assemblePack` en la fuente (`node --test web/eprix/tests/*.test.mjs`) y validar `global.initEPrix` + ausencia de `eval()`/`new Function()` en el bundle ofuscado (`smoke-obfuscated.mjs`) |
| 9 | **Omitir archivos de la v2.6–v2.8** | El plan ignoraba `wiki/wiki.js`, `wiki/animaciones/wiki-anim.js` + `defs/anim-*.js` (22 módulos), `eval/piloto.js`, `profesor/*.js`, `site/diag/diag.js`, `site/js/unirse.js`, `web/eprix/eprix-boot.js` y `site/js/tour-*.js` | Lista blanca explícita en `ofuscacion.config.mjs` (**32 archivos núcleo + 22 animaciones opcionales**) |
| 10 | **Asumir ruta fija del servidor o disponibilidad de `pnpm`** | En documentación coexisten `/var/www/simulador` (§31.3) y `/var/www/didaktikos` (paquetes `Prompts servidor/`). En Windows local `pnpm` no está instalado y `npm.ps1` está bloqueado por ExecutionPolicy; `escaner/node_modules` tampoco está instalado en local | `P0` detecta la raíz real desde `/etc/nginx/sites-*` y usa `npm` (o `pnpm` si existe en servidor) |
| 11 | **Asumir que la ofuscación reemplaza controles de seguridad** | Un atacante determinado siempre puede desofuscar JS en el navegador | Mantener secretos, RBAC, calificación y banco de preguntas **exclusivamente en servidor** |

---

## 3 · Registro de pruebas locales ejecutadas (25-12-2026)

| Prueba | Resultado | Notas |
|---|---|---|
| Auditoría de `<script>` inline en 20 HTML de `Simulador/` | ✅ `0` scripts inline | Todos cumplen CSP `script-src 'self'` |
| `node --check` sobre los 3 scripts `.mjs` | ✅ `0` errores | `ofuscacion.config.mjs`, `obfuscate-client.mjs`, `smoke-obfuscated.mjs` |
| `obfuscate-client.mjs --src "."` (dry-run) | ✅ `32/32` presentes, `0` faltantes | `969.9 KB` fuente seleccionable (excluye `api/`, `eval/data/`, `i18n`, `wiki-data`, `vendor`) |
| `smoke-obfuscated.mjs --dir "."` (línea base) | ✅ `4/4 OK` | `BatteryPhysics` V1/V2 Joule `4×`, `eprix.bundle.js` → `window.initEPrix`, `0` `eval()`/`new Function()` |
| `node tools/verify-site.mjs` | ✅ `0` problemas | `18` páginas HTML, `359` claves `site-i18n`, `220` `tour-i18n`, `29` artículos Wiki |
| `node tests/battery_validation.test.mjs` | ✅ `48/48 PASS` | Todos los casos `V1–V7` coinciden con §12 |
| `node --test web/eprix/tests/*.test.mjs` | ✅ `15/15 PASS` | `AC-01`..`AC-09`, `AC-13`..`AC-15` en verde (spread `26.68 %`) |
| Ofuscación real en servidor Linux | ⏳ Pendiente de ejecución en servidor | Ejecutar con `Prompts servidor/PROMPT_ofuscacion_servidor.md` y anexar resultados aquí |
