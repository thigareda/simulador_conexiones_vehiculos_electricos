---
name: ddktks-ofuscate
description: >-
  Garantiza que todo contenido de cliente web nuevo o modificado de Didaktikos
  quede registrado en la lista blanca y se publique ofuscado: clasifica el archivo,
  exige su alta en ofuscacion.config.mjs, audita la cobertura (0 sin cobertura),
  construye un staging aislado con javascript-obfuscator sin tocar la fuente
  clara, conserva el banner SPDX y la CSP sin eval()/new Function(), y verifica
  con smoke-obfuscated, verify-site y auditoría HTTP antes de publicar.
whenToUse: >-
  Al crear o modificar JS, bundles o páginas HTML de cliente en Simulador/ (web/,
  site/, eval/, profesor/, wiki/, IoT/, SimuCanConnect/, SimuCANBus/src/, escaner/src/,
  hexapodo/) y antes de darlo por terminado o publicar; o al auditar si un archivo
  nuevo quedó ofuscado. No aplica a api/ (backend), datos, i18n, CSS ni medios.
---

# ddktks-ofuscate — ofuscación obligatoria del contenido nuevo

**Regla de oro:** ningún JS de cliente nuevo o modificado se da por terminado hasta que
(1) está registrado en `Simulador/tools/ofuscacion/ofuscacion.config.mjs`,
(2) la puerta de cobertura da **0 `SIN COBERTURA`**,
(3) se construyó el staging ofuscado y `smoke-obfuscated.mjs` pasó, y
(4) la publicación salió de ese staging **sin tocar la fuente clara**.

Si algo de esto no se cumple, **no se publica**: se detiene y se reporta.

Esta skill es la puerta de entrada del contenido nuevo. El runbook de despliegue
(fuente clara, staging, publicación atómica, Nginx, rollback) es la skill de plataforma
`ddktks-despliegue-y-ofuscacion`; aquí se cita, no se copia.

---

## 1 · Disparador y clasificación

Trabaja en la raíz de Simulador (`$SRC`): local `Simulador/`, servidor `/var/www/simulador`.

| Lo que generaste o tocaste | Qué hacer |
|---|---|
| JS de lógica de cliente (`web/js/`, `site/js/`, `site/diag/diag.js`, `eval/eval.js`, `profesor/`, `wiki/wiki.js`, `SimuCanConnect/js/`, bundles propios) | Alta en `OBFUSCATE_ALLOWLIST` de `tools/ofuscacion/ofuscacion.config.mjs` (ruta POSIX relativa a Simulador) |
| Animación wiki (`wiki/animaciones/defs/anim-*.js`) | Alta en `OBFUSCATE_OPTIONAL_WIKI_ANIMS`; se publica con `--include-wiki-anims` |
| Módulo en `SimuCANBus/src/` o `escaner/src/` | Ya se ofusca en el build Vite 6 (solo `/src/` con `didaktikosSrcObfuscatorPlugin`); **no** va a la lista blanca |
| Bundle IIFE propio (`eprix.bundle.js`, `hexapodo/dist/assets/hexapodo.bundle.js`) | Genera el bundle (build del proyecto) y registra **el bundle** en la lista blanca |
| Dato, i18n, Markdown, vendor (`i18n.js`, `site-i18n.js`, `tour-i18n.js`, `data.js`, `battery_data.js`, `notes_data.js`, `wiki-data.js`, `circuits.generated.js`, `chart.umd.js`, `qrcode-svg.js`) | `EXCLUDE_FROM_OBFUSCATION` con motivo; **jamás** a la lista blanca |
| Backend `api/`, `tools/`, `tests/`, SQL, `Prompts servidor/`, `Conocimiento acumulado/` | No es cliente: no se ofusca y no se publica en `$PUB` |
| Página HTML nueva | No se ofusca, pero exige `0` `<script>` inline, `0` `on*=`, `0` `style=`, alta en `HTML_PAGES` de `tools/verify-site.mjs` y claves i18n `es`/`en`/`zh` (`FS-018`) |
| CSS, JSON, imágenes | No se ofuscan; sus puertas son `verify-site.mjs`, CSP y licencia/atribución |

La lista blanca y las exclusiones vigentes están **solo** en `ofuscacion.config.mjs`; no las copies a mano aquí: si cambian, el config manda. Cierre verificado (02-01-2027, v3.6; espejo reconciliado): **132** JS → **58** allowlist · **25** opcionales · **19** excluidos · **25** build-bundle · **5** build-tool; **0 SIN COBERTURA**.

---

## 2 · Puerta de cobertura (antes y después)

```bash
# desde la raíz del proyecto
node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src Simulador
# en el servidor (cwd = $SRC)
node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src .
```

- Recorre **solo** los JS de cliente de `web/`, `site/`, `eval/`, `profesor/`, `wiki/`, `IoT/`,
  `SimuCanConnect/`, `SimuCANBus/`, `escaner/`, `hexapodo/`, y las clasifica como `ALLOWLIST`,
  `OPCIONAL`, `EXCLUIDO`, `BUILD-VITE`, `BUILD-BUNDLE` o `BUILD-TOOL`.
- **Exit 0** solo si no hay `SIN COBERTURA`. **Exit 1** si aparece un JS nuevo sin registrar:
  añádelo a la lista blanca (o justifica su exclusión) y repite.
- La línea de `OPCIONAL` recuerda usar `--include-wiki-anims` al construir.

Estado verificado (02-01-2027, v3.6; espejo reconciliado): **132** JS → 58 allowlist · 25 opcionales · 19 excluidos ·
25 build-bundle · 5 build-tool; **0 SIN COBERTURA**. `eval/piloto.*` se retiró en v3.6 y ya no está en la lista.

---

## 3 · Construcción del staging ofuscado

Nunca ofusques dentro de `--src` (el script lo bloquea). Usa un directorio aislado con
`javascript-obfuscator@^4.1.1` instalado; en el servidor es `/opt/didaktikos-obf/obf-tools`
y el staging `/opt/didaktikos-obf/staging_vNN` (ver el paquete vigente en `Prompts servidor/` y la skill `ddktks-prompt-servidor`).

```bash
# 1 · inventario en seco (no escribe)
cd "$SRC" && node tools/ofuscacion/obfuscate-client.mjs --src .
#    → "Presentes: N | Faltantes: 0"; si falta un archivo de la lista, corrígelo

# 2 · staging aislado (con 25 animaciones wiki)
cd /opt/didaktikos-obf/obf-tools
node obfuscate-client.mjs \
  --src "$SRC" --out "/opt/didaktikos-obf/staging" \
  --include-wiki-anims --apply --report "/opt/didaktikos-obf/reports/obf.json"
```

- Opciones **conservadoras** de `ofuscacion.config.mjs`: `compact`, `simplify`, `stringArray`,
  `stringArrayEncoding: ['none']`; prohibidas: `controlFlowFlattening`, `deadCodeInjection`,
  `selfDefending`, `debugProtection`, `renameGlobals`, `renameProperties`, `transformObjectKeys`
  (`FS-013`). No las cambies sin volver a pasar smoke y medir rendimiento.
- El script antepone **siempre** el banner `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`
  (`FS-016`), valida sintaxis (`vm.Script`) y rechaza `eval()`/`new Function()`.
- **Vite 6** (`SimuCANBus`, `escaner`): ofuscar solo `/src/` con el plugin del proyecto, nunca el bundle
  entero (arrastra React y `lucide-react`, `FS-011`); no busques `_0x` en esos bundles (`FS-012`).
- Un bundle IIFE se valida por su **global expuesto** (`window.initEPrix`, `window.initHexapodApp`),
  no llamando funciones internas (`FS-015`).

---

## 4 · Verificación antes de publicar

```bash
# 1 · fuente clara: puertas de siempre
cd "$SRC" && node tools/verify-site.mjs            # 0 problemas
node tests/battery_validation.test.mjs             # 48/48 si aplica
node --test web/eprix/tests/*.test.mjs             # 15/15 si aplica

# 2 · staging: smoke y CSP
node tools/ofuscacion/smoke-obfuscated.mjs --dir /opt/didaktikos-obf/staging
#    → 5/5 OK (BatteryPhysics, E-Prix, Hexápodo, SPDX, 0 eval/new Function)

# 3 · el archivo nuevo quedó realmente ofuscado
#    - abre el reporte JSON (--report): el archivo aparece, con hasHex y ratio > 1
#    - cabecera SPDX presente; sin eval( / new Function(
```

No publiques si: `verify-site.mjs` ≠ 0, `smoke` no está en verde, falta el banner SPDX, o la
cobertura quedó en > 0.

---

## 5 · Publicación y rollback

- Fuente clara `/var/www/simulador` **intacta**: la publicación nunca la sobrescribe con el staging ofuscado; una actualización de versión puede recibir el paquete claro con respaldo y `rsync -rlt` (nunca `rsync -a`).
- Staging limpio (`rsync -a --delete --delete-excluded`) con exclusiones de `FS-035` y `FS-040`: `hexapodo/src, tests, tools`, `api/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/`, `.agents/`, `tools/`, `tests/`, `docs/`, `eval/data/`, `SimuCANBus/src/`, `escaner/src/`, `wiki/tools/`; se publica el staging hacia `/var/www/didaktikos-prod`.
- Nginx: `nginx -t`; `403` en rutas internas y fuentes `DRL-1.0`; **nunca** `add_header` sueltos que borren la
  CSP (`FS-017`); coincidencia exacta para `location = /hexapodo/LICENSE.md` (`FS-037`).
- Comprueba en vivo: `200` en el contenido nuevo y en sus medios; `403` en las rutas internas; CSP intacta.
- **Rollback**: fuente clara intacta en `$SRC` y respaldo de `$PUB`/Nginx; restaura el snapshot y recarga.
  El manifiesto puede diferir solo por CRLF/LF (`FS-036`): normaliza antes de abortar.

---

## 6 · Cierre

1. Si hubo incidente o una regla nueva, añade `FS-###` en `Conocimiento acumulado/fallas_y_soluciones.md`.
2. Actualiza (modo aditivo) `Conocimiento_acumulado.md` y `Conocimiento_acumulado_grafos.md` si cambió el
   inventario de skills o el pipeline; `logica.md` si cambió una regla de despliegue.
3. Sincroniza los 4 archivos núcleo con la skill `ddktks-conocimiento-acumulado` (SHA-256 + UTF-8 sin BOM)
   y ejecuta `node tools/verify-site.mjs` → 0.

---

## 7 · Incidentes que no se repiten

`FS-010` `eval/data/` (vm/403) · `FS-011` Rollup 4 vs plugin · `FS-012` sin espere `_0x` en Vite ·
`FS-013` opciones agresivas rompen rendimiento/globals/CSP · `FS-014` datos/i18n no se ofuscan ·
`FS-015` bundles IIFE · `FS-016` banner SPDX · `FS-017` herencia de `Content-Security-Policy` en Nginx ·
`FS-035` `rsync` filtra fuentes internas · `FS-036` CRLF/LF en manifiestos · `FS-037` `LICENSE.md` bloqueado
por la regla de `.md` · `FS-038` JS nuevo sin registrar (la puerta de esta skill) · `FS-040` staging viejo sin
`--delete-excluded` · `FS-045` dump con `simulador_app` y `rsync -a` hacia `$PUB` · `FS-053` `IoT/` fuera de
`CLIENT_ROOTS`.

## Referencias

- `Simulador/tools/ofuscacion/ofuscacion.config.mjs` · `obfuscate-client.mjs` · `smoke-obfuscated.mjs`
- `Simulador/GEMINI.md` §5 (verificación obligatoria)
- `Simulador/.agents/skills/ddktks-despliegue-y-ofuscacion/SKILL.md`
- `Conocimiento acumulado/Conocimiento_acumulado.md` §48 y §53 · `LOG_ofuscacion_que_funciona_y_que_no.md`
