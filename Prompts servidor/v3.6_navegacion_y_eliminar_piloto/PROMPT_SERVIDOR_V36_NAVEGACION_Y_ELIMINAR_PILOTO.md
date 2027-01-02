# PROMPT MAESTRO · Didaktikos v3.6.0 · Navegación Universal al Portal/Menú sin Logout y Eliminación Total del Piloto Psicométrico

> **Fecha:** 2027-01-02 · **Base verificada:** `e3a3cb5` (`v3.5.0` en `/var/www/simulador`)
> **Diagnóstico adjunto:** [`DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md`](DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md)

---

## Prompt listo para ejecutar en el servidor (copiar desde aquí)

````markdown
Actúa como **Arquitecto Principal Full-Stack, Ingeniero SRE/DevOps y Guardián de Seguridad** de **Didaktikos®** (`https://www.didaktikos.com.mx`).

Implementa y despliega **Didaktikos v3.6.0** sobre `/var/www/simulador` (`$SRC`) y publícalo atómicamente en `/var/www/didaktikos-prod` (`$PUB`) cumpliendo `GEMINI.md`, `FS-001`–`FS-055` y `DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md`.

## Objetivos obligatorios

1. **Navegación universal al portal de inicio (`index.html`) y al menú de simuladores (`hub.html`) sin cerrar sesión:**
   - Corregir la falla reportada en `web/index.html` (`?view=simulator&module=bevWiring`) y en **todas** las vistas/simuladores del sitio que actualmente carecen de enlace de retorno:
     - `web/index.html`: convertir o acompañar el encabezado con enlace explícito a **`../index.html`** (*Portal / Áreas*) además de **`../hub.html`** (*Hub de demos*), diferenciándolo del botón interno `#nav_home` (que vuelve al menú interno de EV/HEV).
     - `web/eprix/eprix.html`: añadir enlaces visibles a `../../index.html` y `../../hub.html`.
     - `SimuCANConnect/index.html`: añadir enlaces visibles a `../index.html` y `../hub.html`.
     - `SimuCANBus/dist/index.html` *(y su fuente React en `SimuCANBus/src/` si aplica recompilación)*: añadir enlaces visibles a `../../index.html` y `../../hub.html`.
     - `escaner/dist/index.html` *(y su fuente React en `escaner/src/` si aplica recompilación)*: añadir enlaces visibles a `../../index.html` y `../../hub.html` (ocultando o confirmando salida si está en Modo Examen).
     - Confirmar que `hexapodo/dist/index.html`, `IoT/lab.html`, `wiki/index.html`, `eval/index.html`, `profesor/index.html`, `site/diag/*.html` y `visitas.html` permiten regresar a `index.html` y `hub.html`.
   - **Preservación de sesión sin re-login:** verificar que al navegar desde cualquier simulador hacia `index.html` o páginas de área (`electromovilidad.html`, `iot.html`, `robotica-movil.html`, `diseno-3d.html`, `emprendimiento.html`), la sesión activa (`ddk_sid`) **permanece intacta** y el usuario puede elegir otro curso o volver a `hub.html` sin volver a autenticarse ni hacer logout.
   - Añadir en `tools/verify-site.mjs` una regla automática que falle si alguna página HTML autenticada/simulador carece de enlace a `index.html` o `hub.html`.

2. **Eliminación total del Piloto Psicométrico (`eval/piloto.html`) en todo Didaktikos:**
   - Eliminar archivos de frontend y backend del piloto:
     - `eval/piloto.html`, `eval/piloto.js`, `eval/piloto.css`
     - `api/lib/piloto-routes.mjs`
     - `tools/export-piloto.mjs`, `tools/import-piloto-formas.mjs`, `tools/piloto-formas-test.mjs`, `tools/piloto-diag-e2e.mjs`
   - Limpiar todas las referencias UI, rutas, configuración y diccionarios:
     - `hub.html` (enlace de barra superior y tarjeta completa `demo_piloto`)
     - `eval/index.html` (enlace `piloto.html`)
     - `site/diag/index.html` (enlace `../eval/piloto.html`)
     - `site/js/site-i18n.js` (claves `*_piloto*` en `es`, `en`, `zh`)
     - `api/server.mjs` (quitar `handlePilotoRoutes`)
     - `tools/verify-site.mjs` (quitar `"eval/piloto.html"` de `HTML_PAGES` y `PROTECTED_PAGES`)
     - `tools/ofuscacion/ofuscacion.config.mjs` (quitar `"eval/piloto.js"` de `OBFUSCATE_ALLOWLIST`)
   - **NO tocar** las referencias de `web/eprix/` donde `piloto` significa conductor de carreras E-Prix, ni ejecutar `DROP TABLE` destructivos sobre tablas históricas de MariaDB (`GEMINI.md`).

---

## Plan de ejecución (`P0` – `P7`)

### P0 · Respaldo previo
```bash
set -euo pipefail
SRC="/var/www/simulador"
PUB="/var/www/didaktikos-prod"
WORK="/opt/didaktikos-obf"
STAGE="$WORK/staging_v36"
TS="$(date +%Y%m%d_%H%M%S)"
BACKUP="/root/backups/didaktikos_v36_${TS}"
install -d -m 700 "$BACKUP"
tar -czf "$BACKUP/pub_pre_v36.tgz" -C "$PUB" .
tar -czf "$BACKUP/src_pre_v36.tgz" --exclude='./.git' --exclude='./_backups' --exclude='node_modules' -C "$SRC" .
```

### P1 · Enlaces universales a `index.html` y `hub.html`
- Actualizar `web/index.html`, `web/eprix/eprix.html`, `SimuCANConnect/index.html`, `SimuCANBus/` (`src/` + `dist/`), `escaner/` (`src/` + `dist/`) y `visitas.html` usando exclusivamente clases CSS externas (cero `style=` inline, cero `on*=` inline) y claves i18n trilingües (`es`/`en`/`zh`) en `site/js/site-i18n.js`.
- Verificar que en `index.html` y páginas de área, cuando `DidakSession` detecta sesión activa, los enlaces de entrada a simuladores/cursos permiten entrar directo sin exigir nuevo login.

### P2 · Eliminación limpia del Piloto Psicométrico
- Eliminar `eval/piloto.{html,js,css}`, `api/lib/piloto-routes.mjs` y `tools/*piloto*.mjs`.
- Limpiar `hub.html`, `eval/index.html`, `site/diag/index.html`, `site/js/site-i18n.js`, `api/server.mjs`, `tools/verify-site.mjs`, `tools/ofuscacion/ofuscacion.config.mjs`.
- Ejecutar `grep -rn "piloto\.html\|piloto-routes\|demo_piloto" /var/www/simulador` y confirmar **0 coincidencias** en código activo.

### P3 · Puertas QA bloqueantes en fuente clara
```bash
cd "$SRC"
node tools/verify-site.mjs
node .agents/skills/ofuscate/scripts/cobertura.mjs --src .
node tools/audit-i18n-gaps.mjs
node tools/verify-wiki-i18n.mjs
node --test tests/v35_feedback_stats.test.mjs
node tests/battery_validation.test.mjs
node --test web/eprix/tests/*.test.mjs
sudo -u www-data env HOME=/nonexistent node --test tests/iot_validation.test.mjs
```

### P4 · Ofuscación en `staging_v36` y publicación atómica en `$PUB`
- Reiniciar `didaktikos-api.service` y verificar `active`.
- Copiar `tools/ofuscacion/*` a `$WORK/obf-tools/`, sincronizar a `$STAGE`, copiar bundles Vite si se recompilaron, ejecutar `obfuscate-client.mjs --include-wiki-anims --apply`, validar `smoke-obfuscated.mjs` en `$STAGE`, publicar con `rsync --delete --delete-excluded` a `$PUB` (esto eliminará automáticamente `eval/piloto.html` de producción), validar `smoke-obfuscated.mjs` en `$PUB` y recargar `nginx`.

### P5 · Verificación HTTPS en producción
- Confirmar `200` en `web/index.html`, `web/eprix/eprix.html`, `SimuCANBus/dist/index.html`, `SimuCANConnect/index.html`, `escaner/dist/index.html` y presencia de enlace a `index.html` + `hub.html`.
- Confirmar **`404`** en `https://www.didaktikos.com.mx/eval/piloto.html` y `https://www.didaktikos.com.mx/api/v1/piloto/forms`.
- Confirmar `0` archivos propiedad de `root` en `$SRC` y permisos `superUsuario:www-data 640` en `api/*.mjs`.

### P6 · Gobernanza y Git (`superUsuario`)
- Actualizar los 4 archivos en `Conocimiento acumulado/` (`Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md`, `logica.md`).
- `git add -A`, `git commit`, `git pull --rebase origin main` y `git push origin main` como `superUsuario`.
````
