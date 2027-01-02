# Reglas Generales · Plataforma Didaktikos (`Simulador/`)

Reglas vinculantes para todo desarrollo, mantenimiento, migración o despliegue en **Didaktikos** (`https://didaktikos.com.mx`).

## 1 · Regla Obligatoria de Gobernanza (4 Archivos de Conocimiento Acumulado)

**Cada vez que se ejecute un prompt o se realice un cambio técnico/funcional en Didaktikos, es OBLIGATORIO actualizar y mantener sincronizados byte a byte en ambas carpetas (`Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`) los 4 archivos núcleo antes de cerrar la tarea:**

1. **`Conocimiento_acumulado.md`** — Narrativa técnica, decisiones, cifras citadas y trazabilidad.
2. **`Conocimiento_acumulado_grafos.md`** — Nodos, aristas, vistas Mermaid y conteos recalculados (`n_nodos`, `n_aristas`).
3. **`fallas_y_soluciones.md`** — Nuevas fallas técnicas/operativas detectadas, restricciones y soluciones verificadas (`FS-###`). *(No confundir con `fallas_y_soluciones.json`, catálogo AMEF automotriz).*
4. **`logica.md`** — Cualquier cambio en lógica de negocio, roles RBAC, flujos, API `/api/v1/*`, simuladores, evaluaciones, wiki o despliegue.

> Ningún prompt se considera terminado si los 4 archivos no reflejan lo ejecutado o si existe divergencia entre la carpeta raíz `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`.
>
> **Espejo total (02-01-2027):** además de los 4 archivos núcleo, el árbol completo de `Simulador/Conocimiento acumulado/` debe coincidir byte a byte con `Conocimiento acumulado/`; la verificación es `4/4` y paridad total.

## 2 · Arquitectura y Stack Obligatorio

- **Frontend principal (`index.html`, `hub.html`, `web/`, `wiki/`, `eval/`, `profesor/`, `site/diag/`, `SimuCANConnect/`):** HTML5 + CSS3 + JavaScript ES6+ vanilla. **Prohibido** introducir Next.js, React, Tailwind CDN, Framer Motion, Lottie, GSAP o CDNs externos.
- **Módulos compilados (`SimuCANBus/`, `escaner/`):** React 19 + TypeScript 5.8 + Vite 6 en bundle **IIFE único** (`inlineDynamicImports: true`) compatible con `file://` y CSP.
- **Backend (`api/`):** Node.js 22+ con `node:http` puro y pool propio `api/lib/mariadb-client.mjs` (consultas parametrizadas `?`, cero Express/Fastify/ORM).
- **Base de datos:** MariaDB `12.3.4` (`simulador`, `InnoDB`, `utf8mb4_unicode_ci`). Toda migración en `BDD Design/` debe ser **aditiva e idempotente** (`CREATE TABLE IF NOT EXISTS`, `ON DUPLICATE KEY UPDATE`), precedida por respaldo `mariadb-dump --single-transaction`.

## 3 · Seguridad, CSP y Dualidad Online / Offline

- **CSP estricta (`script-src 'self'; img-src 'self' data:;`):** mantener **0 `<script>` inline** y **0 handlers inline** (`onclick=`, `onerror=`, `style=`) en los HTML. Prohibido `eval()` y `new Function()` en cliente.
- **Modo offline `file://`:** prohibido exigir `fetch()` de JSON en runtime para renderizar simuladores o wiki (`wiki-data.js`, `notes_data.js`, `localStorage`).
- **Evaluación 100 % en servidor:** jamás enviar claves de respuesta al navegador; nunca exponer `perQuestion`/`scorePct` con `released === false`. En `escaner/`, el Modo Examen (`exam_4`/`exam_10`) debe ser completamente opaco (sin pistas en DOM, `localStorage` ni consola) y no auto-lanzar el Tour.
- **RBAC y CSRF:** toda ruta de escritura exige sesión, rol autorizado (`profesor_evaluador` / `admin_global`) y `verifyCsrfAndOrigin` (`X-Didaktikos-CSRF: 1`). Aislamiento estricto por universidad y grupos asignados.
- **Cero secretos:** jamás escribir contraseñas, tokens, IPs privadas ni credenciales en código, SQL, docs o logs.

## 4 · Física, Evidencia, i18n, Identidad Visual y Licencia

- **Determinismo:** prohibido `Math.random()` en física o Live Data. Usar `mulberry32` sembrado, `dt = 1/120 s` fijo en E-Prix y tabla de acoplamiento determinista en Escáner OBD-II.
- **Evidencia:** citar con `[F#·s/n/p#]` y confianza `A`/`B`/`C`; no inventar datos ni citas.
- **i18n trilingüe (`es` / `en` / `zh`):** usar `localStorage.simulador_lang` y `sim:langchange`. Toda clave nueva debe existir en los 3 idiomas (`web/js/i18n.js`, `site/js/site-i18n.js`, `site/js/tour-i18n.js`, `escaner/src/i18n.ts`, `SimuCANBus/src/i18n/translations.ts`).
- **Paleta oficial:** usar tokens `--ddk-*` de `Estilos-globales/tokens/design-tokens.json` (5 paletas + claro/oscuro).
- **Licencia:** cabecera `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0` en todo archivo nuevo (JS/TS/CSS/SQL/Python). Sin logotipos de terceros.
- **Codificación en Windows:** UTF-8 estricto sin BOM (usar Python `encoding="utf-8"` o Node `fs`; nunca `Get-Content | Set-Content` ni `cv2.imread` en rutas con acentos).

## 5 · Verificación Obligatoria Antes de Entregar

1. `node tools/verify-site.mjs` → **0 problemas**.
2. Si se tocó física/batería/E-Prix: `node tests/battery_validation.test.mjs` (`48/48`) y `node --test web/eprix/tests/*.test.mjs` (`15/15`).
3. Si se ofusca cliente: mantener fuente clara en `/var/www/simulador`, publicar en `/var/www/didaktikos-prod` y validar `tools/ofuscacion/smoke-obfuscated.mjs` (`5/5 OK`). Todo JS de cliente nuevo o modificado debe registrarse en `tools/ofuscacion/ofuscacion.config.mjs` (`OBFUSCATE_ALLOWLIST`) y pasar la puerta de cobertura de la skill `ddktks-ofuscate` (`0 SIN COBERTURA`); una página HTML nueva exige `0` `<script>`/`on*`/`style=` inline y alta en `HTML_PAGES` de `verify-site.mjs`.
4. Confirmar que los **4 archivos de `Conocimiento acumulado`** están actualizados y sincronizados en raíz y en `Simulador/Conocimiento acumulado/`.
