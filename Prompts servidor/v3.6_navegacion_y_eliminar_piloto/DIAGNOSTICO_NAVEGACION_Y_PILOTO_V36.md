# Diagnóstico Verificado · Navegación Universal al Portal/Menú y Eliminación del Piloto Psicométrico (`v3.6.0`)

> **Base auditada:** `/var/www/simulador` (`e3a3cb5`, `v3.5.0`) · **Fecha:** 2027-01-02

## 1. Auditoría de enlaces de retorno a `index.html` (Portal / Áreas) y `hub.html` (Menú de simuladores)

| Página / Módulo | `index.html` | `hub.html` | Diagnóstico exacto |
|---|---:|---:|---|
| `web/index.html` (`?view=simulator&module=bevWiring`) | **0** | 1 | `#nav_brand` es `<div>`, `#nav_home` solo abre la vista interna `view_home` del módulo EV. Falta enlace explícito `../index.html` para volver a elegir otra área de aprendizaje sin cerrar sesión. |
| `web/eprix/eprix.html` | **0** | **0** | Sin enlace de retorno ni a `../../index.html` ni a `../../hub.html`. |
| `SimuCANBus/dist/index.html` *(y `src/`)* | **0** | **0** | Sin enlace de retorno a `../../index.html` ni a `../../hub.html` en la barra superior. |
| `SimuCANConnect/index.html` | **0** | **0** | Sin enlace de retorno a `../index.html` ni a `../hub.html`. |
| `escaner/dist/index.html` *(y `src/`)* | **0** | **0** | Sin enlace de retorno a `../../index.html` ni a `../../hub.html` (respetando aviso/bloqueo si está en Modo Examen). |
| `hexapodo/dist/index.html` *(y `src/`)* | 1 | 1 | Ya enlaza a ambos; validar preservación de sesión y que no requiera re-login. |
| `IoT/lab.html` | 2 | 1 | Ya enlaza a ambos; validar preservación de sesión. |
| `eval/index.html` | 2 | 2 | Ya enlaza a ambos; eliminar el enlace interno a `piloto.html` (línea 38). |
| `profesor/index.html` | 3 | 1 | Ya enlaza a ambos. |
| `site/diag/index.html` | 2 | 1 | Ya enlaza a ambos; eliminar el enlace a `../eval/piloto.html` (línea 33). |
| `wiki/index.html` | 4 | 1 | Ya enlaza a ambos. |
| `visitas.html` | 3 | **0** | Enlaza a `index.html` y `login.html?next=hub.html`; conviene mostrar `hub.html` si hay sesión activa. |

## 2. Inventario completo del Piloto Psicométrico a eliminar

### Archivos a eliminar del repositorio (`$SRC`) y de producción (`$PUB`)
- `eval/piloto.html`
- `eval/piloto.js`
- `eval/piloto.css`
- `api/lib/piloto-routes.mjs`
- Scripts obsoletos en `tools/`: `tools/export-piloto.mjs`, `tools/import-piloto-formas.mjs`, `tools/piloto-formas-test.mjs`, `tools/piloto-diag-e2e.mjs`

### Referencias a limpiar en código activo
- `hub.html`: línea `38` (`<a href="eval/piloto.html" ...>`) y bloque completo de tarjeta `#` líneas `280–289` (`demo_piloto`).
- `eval/index.html`: línea `38` (`<a href="piloto.html" ...>`).
- `site/diag/index.html`: línea `33` (`<a href="../eval/piloto.html" ...>`).
- `site/js/site-i18n.js`: claves `nav_piloto`, `tag_piloto`, `demo_piloto`, `demo_piloto_desc`, `hub_open_piloto`, `piloto_doc_title`, `piloto_open_attempt`, `piloto_notice_info` en `es`, `en` y `zh`.
- `api/server.mjs`: eliminar `import { handlePilotoRoutes }` y su invocación en el enrutador (las rutas `/api/v1/piloto/*` responderán `404`/`410`).
- `tools/verify-site.mjs`: quitar `"eval/piloto.html"` de `HTML_PAGES` (línea `176`) y `["eval/piloto.html", "session-gate.js"]` de `PROTECTED_PAGES` (línea `278`).
- `tools/ofuscacion/ofuscacion.config.mjs`: quitar `"eval/piloto.js"` de `OBFUSCATE_ALLOWLIST` (línea `82`).

### Referencias que NO deben tocarse
- `web/eprix/engine/driver.js`, `web/eprix/eprix.js`, `web/eprix/tools/calibrate.mjs`, `web/eprix/tests/race.test.mjs`, `docs/eprix/03_calibracion.md`: usan `"piloto"` en el sentido de **conductor de carreras E-Prix**, no del piloto psicométrico.
- `BDD Design/09_piloto_psicometrico.sql` y tablas `piloto_*` en MariaDB: conservar como archivo histórico no destructivo (regla aditiva de `GEMINI.md`, sin `DROP TABLE` en producción).
