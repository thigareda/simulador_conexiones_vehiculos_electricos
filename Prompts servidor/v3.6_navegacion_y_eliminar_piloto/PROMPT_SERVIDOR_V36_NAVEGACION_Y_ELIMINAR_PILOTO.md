# PROMPT MAESTRO (v2.0) · Didaktikos v3.6.0 · Navegación Universal al Portal sin Logout y Eliminación Total del Piloto Psicométrico

> **Versión:** 2.0 (verificado contra código, Nginx, Vite y MariaDB en vivo) · **Fecha:** 2027-01-02 · **Base:** `e3a3cb5` (`v3.5.0`)
> **Diagnóstico adjunto:** [`DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md`](DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md)

---

## Prompt listo para ejecutar en el servidor (copiar desde aquí)

````markdown
Actúa como **Arquitecto Principal Full-Stack, Ingeniero SRE/DevOps y Guardián de Seguridad** de **Didaktikos®** (`https://www.didaktikos.com.mx`).

Implementa y despliega **Didaktikos v3.6.0** sobre `/var/www/simulador` (`$SRC`) y publícalo atómicamente en `/var/www/didaktikos-prod` (`$PUB`) cumpliendo `GEMINI.md`, `FS-001`–`FS-056` y `DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md` (v2.0).

## Objetivos obligatorios

1. **Navegación universal al portal inicial (`index.html`) y al menú de cursos/simuladores (`hub.html`) SIN hacer logout:**
   - **Corregir enlaces faltantes en todos los simuladores:**
     - `web/index.html` (`?view=simulator&module=bevWiring`, etc.): añadir enlace visible `<a class="nav-btn nav-btn--link" href="../index.html" data-i18n="nav_back_site">Sitio principal</a>` junto a `../hub.html` (ya existente); diferenciar claramente `#nav_home` (vista interna EV/HEV) sin romper `web/js/app.js`.
     - `SimuCANConnect/index.html` (ya carga `../site/js/site-i18n.js`): añadir `../index.html` (`nav_back_site`) y `../hub.html` (`nav_hub`) conservando `../web/index.html` (`sc_back`).
     - `web/eprix/eprix.js` → recompilar `web/eprix/eprix.bundle.js` (`node web/eprix/tools/build-bundle.mjs`): añadir enlaces de retorno en el `<header>` generado en `#eprix_app_root` detectando profundidad (`window.location.pathname.includes("/eprix/") ? "../../" : "../"`) para no duplicar barras cuando corre embebido en `web/index.html?view=eprix`.
     - `SimuCANBus/src/App.tsx` + `src/i18n/translations.ts`: añadir enlace `← Inicio` (`../../index.html`) junto a `backToHub` (`../../hub.html`), **siempre visibles** (retirar o fallback del condicional `hasHubSession &&`), sin atributos `style=` inline nuevos. **Actualizar `SimuCANBus/vite.config.ts`** para que `transformIndexHtml` preserve `didaktikos-csp-overrides.css`, `m3-chips.css`, `feedback-widget.css` y `feedback-widget.js` al ejecutar `npm run build`!
     - `escaner/src/App.tsx` + `src/i18n.ts`: añadir enlace `← Inicio` (`../../index.html`) junto a `t.back_hub` (`../../hub.html`). Si `isExam === true` (`exam_4`/`exam_10`), pedir confirmación nativa (`window.confirm`) antes de salir, **sin filtrar respuestas ni DTCs**. **Actualizar `escaner/vite.config.ts`** para que `transformIndexHtml` preserve los assets v3.5.0!
     - `visitas.html`: añadir `data-site-root=""` en `<html>` y enlace directo `hub.html` visible cuando haya sesión (`[data-session-member]`).
     - `site/diag/{index,falla,editor,arbol}.html`: conservar `../index.html` y `../hub.html` (válidos bajo Nginx `alias /diag/`), quitar `../eval/piloto.html` de `index.html:33` y **normalizar `../../` → `../`** en los 4 tags añadidos en v3.5.0 (`didaktikos-csp-overrides.css`, `m3-chips.css`, `feedback-widget.css`, `feedback-widget.js`) para consistencia con `/diag/`.
     - `electromovilidad.html`: añadir `data-site-root=""` si falta (por consistencia con las demás áreas).
   - **Cero logout y cero re-login al cambiar de curso:**
     - En **`site/js/session.js`** (`applySessionUI()`): cuando exista sesión activa (`user`), reescribir dinámicamente todo `<a href="login.html?next=...">` cuyo destino pase `safeNext()` para apuntar directamente al destino (ej. `hub.html`, `hexapodo/dist/index.html`, `eval/index.html`), preservando `data-session-member` y el chip de usuario en `index.html` y todas las páginas de área.
     - En **`site/js/login.js`**: al cargar `login.html`, si `DidakSession.currentUser()` ya existe (respetando la cookie `ddk_sid` tras validación online o sesión local en `file://`), redirigir automáticamente con `window.location.replace(safeNext || HUB)` sin mostrar el formulario de credenciales.
   - **Puerta automática en `tools/verify-site.mjs`:** comprobar enlace real a `index.html` y `hub.html` en cada módulo (verificando `src/App.tsx` / `web/eprix/eprix.js` para los 3 simuladores SPA/bundle y respetando el alias `/diag/` de `site/diag/`).

2. **Eliminación total del Piloto Psicométrico (`eval/piloto.html`) en todo Didaktikos:**
   - Eliminar de `$SRC` (y automáticamente de `$PUB` con `rsync --delete`):
     - `eval/piloto.html`, `eval/piloto.js`, `eval/piloto.css`
     - `api/lib/piloto-routes.mjs`
     - `tools/export-piloto.mjs`, `tools/import-piloto-formas.mjs`, `tools/piloto-formas-test.mjs`, `tools/piloto-diag-e2e.mjs`
   - Limpiar referencias exactas:
     - `hub.html` (línea `38` nav + bloque de tarjeta líneas `280–288`)
     - `eval/index.html` (línea `38`)
     - `site/diag/index.html` (línea `33`)
     - `site/js/site-i18n.js` (`nav_piloto`, `tag_piloto`, `demo_piloto`, `demo_piloto_desc`, `hub_open_piloto`, `piloto_doc_title`, `piloto_open_attempt`, `piloto_notice_info` en `es`, `en`, `zh`)
     - `api/server.mjs` (línea `26` import y bloque `7B` líneas `2328–2338`)
     - `tools/verify-site.mjs` (`HTML_PAGES` línea `176` → `25` páginas; **`GATED`** línea `278` → `10` rutas)
     - `tools/ofuscacion/ofuscacion.config.mjs` (`OBFUSCATE_ALLOWLIST` línea `82` → `58` entradas, total ofuscado con animaciones `84 → 83`)
     - `docs/banco-v2-integracion.md` §10 y `.agents/skills/{didaktikos-despliegue-y-ofuscacion,ofuscate}/SKILL.md` (anotar retiro en v3.6.0)
   - **Prohibido tocar:** `"piloto"` como conductor E-Prix (`web/eprix/*`, `docs/eprix/*`, `site/js/hub-dashboard.js:153`), la función `composeFixedFormV2` en `api/lib/eval-bank-v2.mjs` (solo comentario JSDoc) y las tablas históricas de MariaDB (`piloto_formas` `5`, `piloto_forma_items` `297`, `piloto_aplicaciones` `4`, `piloto_respuestas` `7`, vistas `vw_piloto_*` — **NO ejecutar `DROP TABLE`**).

---

## Plan de Ejecución Verificado (`P0` – `P7`)

### P0 · Pre-vuelo y respaldo completo (incluyendo MariaDB)
```bash
set -euo pipefail
SRC="/var/www/simulador"
PUB="/var/www/didaktikos-prod"
WORK="/opt/didaktikos-obf"
STAGE="$WORK/staging_v36"
DB_CONTAINER="$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador' | head -n1)"
TS="$(date +%Y%m%d_%H%M%S)"
BACKUP="/root/backups/didaktikos_v36_${TS}"
install -d -m 700 "$BACKUP"
docker exec "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb-dump -uroot --default-character-set=utf8mb4 --single-transaction --routines --triggers simulador' > "$BACKUP/simulador_pre_v36.sql"
tail -n 1 "$BACKUP/simulador_pre_v36.sql" | grep -q "Dump completed"
tar -czf "$BACKUP/pub_pre_v36.tgz" -C "$PUB" .
tar -czf "$BACKUP/src_pre_v36.tgz" --exclude='./.git' --exclude='./_backups' --exclude='node_modules' -C "$SRC" .
df -h / && free -m
```

### P1 · Navegación universal + cero logout (`session.js` + `login.js`) + normalización `/diag/`
- Editar `web/index.html`, `SimuCANConnect/index.html`, `visitas.html`, `electromovilidad.html`, `site/diag/{index,falla,editor,arbol}.html`, `site/js/session.js`, `site/js/login.js` y `web/eprix/eprix.js` (recompilar `node web/eprix/tools/build-bundle.mjs`).
- Editar `SimuCANBus/src/App.tsx`, `SimuCANBus/src/i18n/translations.ts`, `SimuCANBus/vite.config.ts` y `escaner/src/App.tsx`, `escaner/src/i18n.ts`, `escaner/vite.config.ts`.
- **Recompilar Vite IIFE y refrescar `vite-builds/` (`FS-050`):**
  ```bash
  (cd "$SRC/SimuCANBus" && npx tsc --noEmit && npm run build)
  (cd "$SRC/escaner"    && npx tsc --noEmit && npm run build)
  cp "$SRC/SimuCANBus/dist/assets/simucanbus.bundle.js" "$WORK/vite-builds/SimuCANBus/dist/assets/"
  cp "$SRC/escaner/dist/assets/escaner.bundle.js"       "$WORK/vite-builds/escaner/dist/assets/"
  ```
- Confirmar que `SimuCANBus/dist/index.html` y `escaner/dist/index.html` conservan `feedback-widget.js`, `feedback-widget.css`, `m3-chips.css` y `didaktikos-csp-overrides.css`.

### P2 · Eliminación limpia del Piloto Psicométrico
- Eliminar `eval/piloto.{html,js,css}`, `api/lib/piloto-routes.mjs` y `tools/{export-piloto,import-piloto-formas,piloto-formas-test,piloto-diag-e2e}.mjs`.
- Limpiar `hub.html`, `eval/index.html`, `site/diag/index.html`, `site/js/site-i18n.js`, `api/server.mjs`, `tools/verify-site.mjs`, `tools/ofuscacion/ofuscacion.config.mjs`, `docs/banco-v2-integracion.md` y los 2 `SKILL.md` afectados.
- Verificar `0` referencias activas (excluyendo `web/eprix/`, `docs/eprix/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/` y `hub-dashboard.js:153`).

### P3 · Puertas QA bloqueantes en fuente clara
```bash
cd "$SRC"
node tools/verify-site.mjs                                    # 0 problemas (25 páginas HTML, 10 GATED)
node .agents/skills/ofuscate/scripts/cobertura.mjs --src .    # 0 SIN COBERTURA (ALLOWLIST 58)
node tools/audit-i18n-gaps.mjs                                # 0 brechas críticas
node tools/verify-wiki-i18n.mjs                               # 102/102 OK
node --test tests/v35_feedback_stats.test.mjs                 # 4/4 OK
node tests/battery_validation.test.mjs                        # 48/48 OK
node --test web/eprix/tests/*.test.mjs                        # 15/15 OK
sudo -u www-data env HOME=/nonexistent node --test tests/iot_validation.test.mjs  # 8/8 OK
sudo -u www-data env HOME=/nonexistent node --test tests/iot_cp20.test.mjs        # 23/23 OK (verificar tras ajustes de entorno)
```

### P4 · Permisos, reinicio API, ofuscación en `staging_v36` y publicación atómica
```bash
chown superUsuario:www-data "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
chmod 640 "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
systemctl restart didaktikos-api.service && systemctl is-active didaktikos-api.service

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
node obfuscate-client.mjs --src "$SRC" --out "$STAGE" --include-wiki-anims --apply --report "$WORK/reports/obfuscation-v36-${TS}.json"
node smoke-obfuscated.mjs --dir "$STAGE"
rsync -rlt --no-o --no-g --delete --delete-excluded --delay-updates \
  --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' \
  --exclude='Prompts servidor/' --exclude='.agents/' --exclude='tools/' --exclude='tests/' \
  --exclude='docs/' --exclude='wiki/tools/' --exclude='hexapodo/src/' --exclude='hexapodo/tests/' \
  --exclude='hexapodo/tools/' --exclude='eval/data/' --include='LICENSE.md' \
  --exclude='*.md' --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' \
  "$STAGE/" "$PUB/"
node "$WORK/obf-tools/smoke-obfuscated.mjs" --dir "$PUB"
nginx -t && systemctl reload nginx
```

### P5 · Verificación HTTPS en producción (y humo funcional sin logout)
- `200` en `web/index.html?view=simulator&module=bevWiring`, `web/eprix/eprix.html`, `SimuCANBus/dist/index.html`, `SimuCANConnect/index.html`, `escaner/dist/index.html`, `diag/`, `visitas.html`, `site/js/feedback-widget.js`.
- **`404`** en `https://www.didaktikos.com.mx/eval/piloto.html`, `https://www.didaktikos.com.mx/eval/piloto.js`, `https://www.didaktikos.com.mx/eval/piloto.css` y `https://www.didaktikos.com.mx/api/v1/piloto/formas`.
- Prueba real de navegación con sesión activa: `web/index.html?view=simulator&module=bevWiring` → clic en *Sitio principal* (`index.html`) → clic en *IoT* → abrir `IoT/lab.html` **sin pasar por `login.html` ni perder `ddk_sid`**. Confirmar globo de feedback activo en `SimuCANBus` y `escaner`.
- `find /var/www/simulador -user root | wc -l` → **`0`**.

### P6 · Rollback
```bash
RB="$(mktemp -d)"
tar -xzf "$BACKUP/pub_pre_v36.tgz" -C "$RB"
rsync -rlt --no-o --no-g --delete "$RB/" "$PUB/"
tar -xzf "$BACKUP/src_pre_v36.tgz" -C "$SRC"
systemctl restart didaktikos-api.service && systemctl reload nginx
rm -rf "$RB"
```

### P7 · Gobernanza y Git (`superUsuario`)
- Actualizar los 4 archivos de `Conocimiento acumulado/` (`Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md` recalculando `n_nodos`/`n_aristas` al retirar `MOD-PILOTO`, `fallas_y_soluciones.md` con `FS-056` resuelta, `logica.md`).
- `git add -A`, `git commit`, `git pull --rebase origin main` y `git push origin main` como `superUsuario`.
````
