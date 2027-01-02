# Diagnóstico Verificado (v2.0) · Navegación Universal al Portal sin Logout y Eliminación Total del Piloto Psicométrico (`v3.6.0`)

> **Versión:** 2.0 (verificación forense completa de código, Nginx, Vite y MariaDB) · **Fecha:** 2027-01-02 · **Base auditada:** `e3a3cb5` (`v3.5.0`)

## 1. Hallazgos críticos descubiertos en la verificación v2.0

1. **`site/js/login.js` NO redirige cuando ya hay sesión activa:** al volver a `index.html`, a las 5 páginas de área (`electromovilidad.html`, `robotica-movil.html`, `iot.html`, `diseno-3d.html`, `emprendimiento.html`) o a `visitas.html`, los botones hacia simuladores apuntan a `login.html?next=hub.html`, `login.html?next=hexapodo/dist/index.html` o `login.html?next=eval/index.html`. Sin auto-redirección ni reescritura de enlaces en `session.js`, un usuario logueado cae de nuevo en el formulario de login (**percepción de logout**).
2. **`SimuCANBus/vite.config.ts` y `escaner/vite.config.ts` NO incluyen los assets v3.5.0 (`m3-chips.css`, `feedback-widget.css`, `feedback-widget.js`, `didaktikos-csp-overrides.css`):** si se ejecuta `npm run build` sin actualizar `transformIndexHtml`, se borraría el globo de feedback de `dist/index.html`. Además, `ofuscacion` toma los bundles de `/opt/didaktikos-obf/vite-builds/` (`Dec 25 19:18`, anteriores a v3.6.0), por lo que **es obligatorio refrescar `vite-builds/` tras recompilar**.
3. **`site/diag/*.html` usa `alias /diag/` en Nginx (`FS-029`):** en HTTPS, `href="../index.html"` y `href="../hub.html"` en las 4 páginas (`index.html`, `falla.html`, `editor.html`, `arbol.html`) **SÍ resuelven correctamente a `/index.html` y `/hub.html`**. *(Defecto real heredado de v3.5.0 a corregir: los `<link>`/`<script>` v3.5.0 en `site/diag/*.html` quedaron con `../../` en vez de `../`; funcionan online solo por recorte de raíz en el navegador, deben normalizarse a `../`).*
4. **Nombre real en `tools/verify-site.mjs`:** la constante de rutas protegidas se llama **`GATED`** (líneas `274–286`, **no** `PROTECTED_PAGES`). Al retirar `eval/piloto.html`: `HTML_PAGES` pasa de **`26 → 25`**, `GATED` de **`11 → 10`**, `OBFUSCATE_ALLOWLIST` de **`59 → 58`**, y el total ofuscado (con animaciones) de **`84 → 83`**.
5. **Estado real en MariaDB (datos reales existentes):** `piloto_formas` = `5`, `piloto_forma_items` = `297`, `piloto_aplicaciones` = `4`, `piloto_respuestas` = `7`, vistas `vw_piloto_avance` y `vw_piloto_respuestas`. **Prohibido `DROP TABLE`**; respaldar con `mariadb-dump --default-character-set=utf8mb4` en `P0` y conservar como archivo histórico.
6. **Permisos heredados en `$PUB/eval/`:** `eval.js`, `index.html`, `piloto.html`, `piloto.js` en `/var/www/didaktikos-prod/eval/` aparecen con dueño `root:root` (debe publicarse limpio sin `eval/piloto.*` y mantener `$SRC` con `0` archivos `root`).

## 2. Matriz verificada de enlaces de retorno (`index.html` y `hub.html`) — 25 páginas finales

| Página | `data-site-root` | Enlace real a `index.html` | Enlace real a `hub.html` | Acción v3.6.0 |
|---|---|---|---|---|
| `index.html` | `""` | ✅ (`1`) | ✅ (`1` + `5` vía `login.html?next=`) | Reescribir `login.html?next=` si hay sesión activa (`session.js`) |
| `electromovilidad.html`, `robotica-movil.html`, `iot.html`, `diseno-3d.html`, `emprendimiento.html` | `""` *(añadir en `electromovilidad.html` si falta)* | ✅ (`4–7`) | ✅ (`1` + `2–3` vía `login.html?next=`) | Reescribir `login.html?next=` si hay sesión activa (`session.js`) |
| `web/index.html` (`?view=simulator&module=bevWiring`) | `"../"` | **❌ (`0`)** | ✅ (`1`) | Añadir enlace visible `../index.html` (`nav_back_site`) y aclarar `#nav_home` (vista interna EV) |
| `web/eprix/eprix.html` | `"../../"` | **❌ (`0`)** | **❌ (`0`)** | Editar **`web/eprix/eprix.js`** (detectando ruta `/eprix/` → `../../` vs `../`) y recompilar `eprix.bundle.js` |
| `SimuCANConnect/index.html` | `"../"` | **❌ (`0`)** | **❌ (`0`)** | Ya carga `site-i18n.js`; añadir `../index.html` (`nav_back_site`) y `../hub.html` (`nav_hub`) conservando `../web/index.html` |
| `SimuCANBus/dist/index.html` | `"../../"` | **❌ (`0`)** | **❌ (`0`)** | Editar **`SimuCANBus/src/App.tsx`** + `translations.ts` (mostrar siempre `Inicio` y `Hub`), actualizar `vite.config.ts`, recompilar y copiar a `vite-builds/` |
| `escaner/dist/index.html` | `"../../"` | **❌ (`0`)** | **❌ (`0`)** | Editar **`escaner/src/App.tsx`** + `i18n.ts` (añadir `← Inicio` junto a `← Hub`, confirmación `window.confirm` si `isExam`), actualizar `vite.config.ts`, recompilar y copiar a `vite-builds/` |
| `hexapodo/dist/index.html` | `"../../"` | ✅ (`1`) | ✅ (`1`) | Sin cambios estructurales; validar sesión sin logout |
| `IoT/lab.html` | `"../"` | ✅ (`2`) | ✅ (`1`) | Sin cambios estructurales; validar sesión sin logout |
| `eval/index.html` | `"../"` | ✅ (`2`) | ✅ (`2`) | Quitar línea `38` (`piloto.html`) |
| `profesor/index.html` | `"../"` | ✅ (`2`) | ✅ (`1`) | Validar retorno sin logout |
| `site/diag/{index,falla,editor,arbol}.html` *(servido en `/diag/`)* | `"../"` | ✅ (`../index.html`) | ✅ (`../hub.html`) | Quitar `../eval/piloto.html` en `index.html:33` y normalizar `../../` → `../` en tags v3.5.0 |
| `wiki/index.html` | `"../"` | ✅ (`3`) | ✅ (`1`) | Validar retorno sin logout |
| `visitas.html` | `""` *(añadir)* | ✅ (`3`) | ⚠️ vía `login.html?next=hub.html` | Añadir `data-site-root=""` y enlace `hub.html` visible con `[data-session-member]` |
| `login.html`, `unirse.html`, `profesor/registro.html` | `""` / `"../"` | ✅ (`2–3`) | N/A (flujo acceso) | En `login.js`, auto-redirigir a `?next=` si `currentUser()` ya existe |

## 3. Inventario exacto del Piloto Psicométrico a retirar

### Archivos a eliminar (`$SRC` y automáticamente de `$PUB` vía `rsync --delete`)
- `eval/piloto.html`, `eval/piloto.js`, `eval/piloto.css`
- `api/lib/piloto-routes.mjs`
- `tools/export-piloto.mjs`, `tools/import-piloto-formas.mjs`, `tools/piloto-formas-test.mjs`, `tools/piloto-diag-e2e.mjs`

### Referencias exactas a limpiar en código y configuración
- `hub.html`: línea `38` (`<a href="eval/piloto.html" ...>`) y bloque de tarjeta líneas `280–288`.
- `eval/index.html`: línea `38` (`<a href="piloto.html" ...>`).
- `site/diag/index.html`: línea `33` (`<a href="../eval/piloto.html" ...>`).
- `site/js/site-i18n.js`: `8` claves × `3` idiomas (`24` líneas): `nav_piloto`, `tag_piloto`, `demo_piloto`, `demo_piloto_desc`, `hub_open_piloto`, `piloto_doc_title`, `piloto_open_attempt`, `piloto_notice_info`.
- `api/server.mjs`: línea `26` (`import { handlePilotoRoutes }`) y bloque `7B` líneas `2328–2338`. *(Las rutas `/api/v1/piloto/*` pasarán de `401` a `404 endpoint_not_found`, o `410` opcional si se desea explícito).*
- `tools/verify-site.mjs`: quitar `"eval/piloto.html"` de `HTML_PAGES` (`176`) y de **`GATED`** (`278`).
- `tools/ofuscacion/ofuscacion.config.mjs`: quitar `"eval/piloto.js"` de `OBFUSCATE_ALLOWLIST` (`82`).
- Documentación operativa/skills (para evitar regresiones en futuros agentes): `docs/banco-v2-integracion.md` §10 (marcar como retirado en v3.6.0), `.agents/skills/didaktikos-despliegue-y-ofuscacion/SKILL.md:21`, `.agents/skills/ofuscate/SKILL.md:39`.

### Elementos protegidos (NO tocar)
- `web/eprix/engine/driver.js`, `web/eprix/eprix.js`, `web/eprix/tools/calibrate.mjs`, `web/eprix/tests/race.test.mjs`, `docs/eprix/03_calibracion.md`, `site/js/hub-dashboard.js:153` (`<th>Piloto</th>` — **conductor E-Prix**).
- `api/lib/eval-bank-v2.mjs:180` (`composeFixedFormV2` — solo actualizar comentario JSDoc si se desea; **no borrar función** para no arriesgar imports).
- `BDD Design/09_piloto_psicometrico.sql` y las `4` tablas + `2` vistas `piloto_*` en MariaDB (archivo histórico no destructivo conforme a `GEMINI.md`).
