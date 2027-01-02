---
name: ddktks-despliegue-y-ofuscacion
description: >-
  Ejecuta despliegue controlado en Nginx/Linux y ofuscación CSP-safe del JS de
  cliente de Didaktikos preservando la fuente clara (/var/www/simulador),
  publicación atómica (/var/www/didaktikos-prod), cabeceras SPDX, exclusiones
  obligatorias, filtrado /src/ en Vite 6 y pruebas smoke-obfuscated.mjs. Usar al
  publicar versiones, configurar Nginx u ofuscar el cliente de Didaktikos.
---

# Despliegue Seguro y Ofuscación de Cliente en Didaktikos

## 1 · Topología Real de Producción
- **Fuente clara:** `/var/www/simulador` (consumida por `didaktikos-api.service` en `127.0.0.1:4000` y por `tools/verify-site.mjs`). La publicación ofuscada nunca la sobrescribe; una actualización de versión se sincroniza desde el paquete claro con respaldo y `rsync -rlt` (nunca `rsync -a`).
- **Build aislado:** `/opt/didaktikos-obf/` (fuera de la raíz pública).
- **Publicación cliente ofuscada:** `/var/www/didaktikos-prod` (servida por Nginx con CSP estricta).
- **Herramientas locales preservadas:** `tools/ofuscacion/` (`ofuscacion.config.mjs`, `obfuscate-client.mjs`, `smoke-obfuscated.mjs`).
- **Paquete de servidor:** se redacta con `ddktks-prompt-servidor` (raíz) y se ejecuta con este runbook; las versiones históricas quedan en `Prompts servidor/`.

## 2 · Qué Ofuscar y Qué EXCLUIR Siempre
- **Contenido nuevo:** antes de cerrar cualquier tarea que cree o modifique JS/bundles/HTML de cliente, seguir la skill `ddktks-ofuscate` (`SKILL/ddktks-ofuscate/` y espejo `Simulador/.agents/skills/ddktks-ofuscate/`): alta del JS en `OBFUSCATE_ALLOWLIST` y `scripts/cobertura.mjs` con `0 SIN COBERTURA`.
- **Ofuscar:** los scripts núcleo de `OBFUSCATE_ALLOWLIST` (`web/js/`, `web/eprix/eprix.bundle.js`, `site/js/`, `site/diag/diag.js`, `eval/eval.js`, `profesor/*.js`, `wiki/wiki.js`, `wiki/animaciones/wiki-anim.js`, `SimuCANConnect/js/*`, `hexapodo/dist/assets/hexapodo.bundle.js`, etc.; `25` animaciones wiki opcionales con `--include-wiki-anims`) y solo `/src/` en `SimuCANBus/` y `escaner/` mediante `didaktikosSrcObfuscatorPlugin` (`enforce: 'post'`, excluyendo `node_modules`).
- **EXCLUIR SIEMPRE:**
  - `api/` (backend Node).
  - `eval/data/bank.js`, `eval/data/dynamic.js`, `eval/config.js` (cargados en `node:vm` y bloqueados `403` por Nginx).
  - Datos/i18n/Markdown: `i18n.js`, `site-i18n.js`, `tour-i18n.js`, `wiki-data.js`, `notes_data.js`, `circuits.generated.js`, `data.js`, `battery_data.js`.
  - Terceros y utilidades: `web/js/vendor/chart.umd.js`, `site/js/vendor/qrcode-svg.js`.

## 3 · Configuración Segura (`ofuscacion.config.mjs`)
- **Activos:** `compact: true`, `simplify: true`, `stringArray: true`, `stringArrayThreshold: 0.75`, `stringArrayEncoding: ['none']`.
- **Prohibidos (`false`):** `controlFlowFlattening`, `deadCodeInjection`, `selfDefending`, `debugProtection`, `renameGlobals`, `renameProperties`, `transformObjectKeys`.
- **SPDX obligatorio:** re-agregar `/*! SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 | Didaktikos */` en cada archivo y en `generateBundle` de Vite.

## 4 · Verificación y Rollback
1. En fuente clara: `node tools/verify-site.mjs`, `node tests/battery_validation.test.mjs`, `node --test web/eprix/tests/*.test.mjs`.
2. En staging/producción ofuscada: `node tools/ofuscacion/smoke-obfuscated.mjs --dir /var/www/didaktikos-prod` (`5/5 OK`, `0` `eval()`/`new Function()`).
3. En bundles Vite (`simucanbus.bundle.js`, `escaner.bundle.js`): validar rotaciones de `stringArray` (`.push(...shift())`) y cabecera SPDX, no `grep "_0x"` (esbuild renombra identificadores cortos, `FS-012`).
4. En Nginx: validar `nginx -t`, repetir `Content-Security-Policy` en bloques `location` con `add_header`, verificar `HTTP 200` en bundles/medios y `HTTP 403` en `/api/`, `/eval/data/`, `/SimuCANBus/src/` y `/escaner/src/`.
5. **Rollback:** restaurar respaldo de Nginx o apuntar `root` de vuelta al snapshot previo y recargar Nginx.
6. **Cierre obligatorio (Regla de 4 archivos):** registrar incidencias/resultados en `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` y sincronizar ambas carpetas `Conocimiento acumulado/`.

## 5 · Actualización de versión desde paquete de servidor (v3.1–v3.6)

- **Baseline y manifiesto:** el prompt verifica la versión/commit mínimo y aborta si no se cumple; `sha256sum -c` con tolerancia CRLF/LF (`FS-036`). No se publica si el baseline falla.
- **Respaldo:** MariaDB con `root` dentro del contenedor (`FS-045`), `$SRC`, `$PUB` y Nginx; verificar tamaño > 0.
- **Copia de fuente:** `umask 022; rsync -rlt "$PKG/sitio/" "$SRC/"`; **nunca `rsync -a`** sobre `$SRC`; `chgrp www-data` y `chmod 640` en `api/` (p. ej. `api/server.mjs`, `api/lib/areas-routes.mjs`).
- **Staging:** `/opt/didaktikos-obf/staging_vNN` nuevo con `rsync -a --delete --delete-excluded`; bundles Vite preservados; `smoke 5/5`; `$PUB` sin rutas internas/`DRL-1.0`.
- **Publicación:** `rsync -rlt --no-o --no-g --delete --delete-excluded --delay-updates`; Nginx con `403` en rutas internas; si `$PUB == $SRC`, rama atómica explícita.
- **Vite 6:** al reconstruir `SimuCANBus`/`escaner`, conservar los tags `didaktikos-csp-overrides.css`, `m3-chips.css`, `feedback-widget.css/js` en `transformIndexHtml` y copiar los bundles a `/opt/didaktikos-obf/vite-builds/`.
- **No usar** `rsync -a` para la fuente ni publicar `hexapodo/src/`, `api/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/`, `.agents/`, `tools/`, `tests/`, `docs/` o `eval/data/`.
