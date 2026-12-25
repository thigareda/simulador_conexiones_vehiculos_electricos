# PROMPT PARA EJECUCIÓN EN SERVIDOR · Ofuscación Segura de Cliente Didaktikos (`https://didaktikos.com.mx`)

> **Objetivo:** Aplicar una capa de ofuscación de producción sobre el JavaScript de **cliente** de Didaktikos en el servidor, manteniendo **100 % la funcionalidad**, la política **CSP estricta (`script-src 'self'`)**, la compatibilidad **offline (`file://`)**, las licencias **SPDX (`GPL-3.0-only AND LicenseRef-HEUL-1.0`)**, los tests automatizados y un **rollback atómico en segundos**.
>
> **Paquete autocontenido:** Todos los scripts, configuración segura, pruebas de humo, snapshots de referencia y bitácora técnica ya están en `./Prompts servidor/ofuscacion/`. No necesitas `OFUSCACION_PLAN.md` (tenía 7 errores críticos frente al repo real, documentados en `LOG_ofuscacion_que_funciona_y_que_no.md`).
>
> **Modo de uso:** Copia y pega este documento completo en la sesión SSH / Antigravity del servidor de producción.

```markdown
Actúa como Ingeniero de Release / DevOps Senior especializado en Vite 6 / Rollup 4, ofuscación JavaScript (`javascript-obfuscator`), CSP estricta en Nginx y pruebas de regresión. Tu objetivo es ejecutar la ofuscación segura del JS de cliente de **Didaktikos** en producción **sin romper ninguna funcionalidad**, **sin sobrescribir el código fuente claro** y dejando respaldo + verificación completa.

---

## 0 · REGLAS INQUEBRANTABLES (VERIFICADAS EN EL REPO REAL)

1. **Expectativa realista de seguridad:** La ofuscación **disuade copia casual**, NO es cifrado ni seguridad real. La seguridad real permanece en el backend (`api/`, evaluación 100 % en servidor, `eval/data/` con `HTTP 403` en Nginx, MariaDB sin acceso externo).
2. **NO ofuscar NUNCA:**
   - `api/` (backend Node.js 22).
   - `eval/data/` (`bank.js`, `dynamic.js` son cargados por `api/lib/eval-bank.mjs` en `node:vm` y Nginx ya devuelve `403`).
   - `eval/config.js`.
   - `web/js/vendor/chart.umd.js` (terceros: Chart.js) ni `site/js/vendor/qrcode-svg.js` (generador QR matemático local).
   - **Archivos de datos/i18n/Markdown puro:** `web/js/i18n.js`, `site/js/site-i18n.js`, `site/js/tour-i18n.js`, `web/js/data.js`, `web/js/battery_data.js`, `web/js/notes_data.js`, `wiki/wiki-data.js`, `web/eprix/data/circuits.generated.js` (`323 KB` de coordenadas). Ofuscarlos infla 3–5× el payload, ralentiza la carga y **rompe `tools/verify-site.mjs`** (que lee claves con regex).
   - **`node_modules/` / React 19 / `lucide-react`:** dentro de `SimuCANBus` y `escaner`, **excluye `node_modules`** antes de ofuscar para no ofuscar ~190 KB de librerías MIT.
3. **Opciones seguras obligatorias de `javascript-obfuscator` (ya codificadas en `ofuscacion.config.mjs`):**
   - `compact: true`, `simplify: true`
   - `controlFlowFlattening: false` (MEDIDO: con `true` los bucles físicos/GA pasan de ~20 s a >300 s)
   - `deadCodeInjection: false`, `numbersToExpressions: false`, `splitStrings: false`
   - `stringArray: true`, `stringArrayThreshold: 0.75`, `stringArrayEncoding: ['none']`
   - `renameGlobals: false`, `renameProperties: false`, `transformObjectKeys: false` (obligatorio para scripts clásicos, `window.initEPrix`, `window.BatteryPhysics`, `window.DidakTour`, etc.)
   - `selfDefending: false`, `debugProtection: false`, `disableConsoleOutput: false` (evitan `eval()` / `new Function()`, preservan CSP `script-src 'self'`)
4. **Banner SPDX obligatorio (`§22.4`):** `javascript-obfuscator` elimina comentarios. `obfuscate-client.mjs` prepende automáticamente:
   `/*! SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 | Didaktikos */`
5. **NUNCA sobrescribas el código fuente claro ni instales `node_modules` dentro de la raíz pública servida por Nginx.** Construye todo en un directorio aislado `/opt/didaktikos-build/` (o `/tmp/didaktikos-obf-work/`) y publica una **copia espejo completa** con swap atómico.
6. **Cero secretos en logs/archivos:** no modifiques `/etc/didaktikos/api.env`, no expongas contraseñas ni IPs en salidas ni en commits.

---

## P0 · Detección de rutas reales, integridad del paquete y respaldo

1. Detecta la raíz web activa **real** desde Nginx (existen referencias a `/var/www/simulador` en `§31.3` y a `/var/www/didaktikos` en docs recientes — usa la que realmente esté configurada):
   ```bash
   grep -rnE "root |alias " /etc/nginx/sites-enabled/ /etc/nginx/sites-available/ 2>/dev/null
   systemctl cat didaktikos-api 2>/dev/null | grep -E "WorkingDirectory|ReadOnlyPaths|ExecStart"
   ```
   Define las variables para toda la sesión:
   ```bash
   export SITE_ROOT="/var/www/simulador"     # <-- AJUSTAR al valor real detectado arriba
   export PKG="$SITE_ROOT/Prompts servidor"
   export WORK="/opt/didaktikos-obf"
   export BACKUP_DIR="/root/backups/didaktikos_pre_obf_$(date +%Y%m%d_%H%M%S)"
   ```
2. Verifica integridad del paquete transferido y herramientas disponibles:
   ```bash
   cd "$PKG" && sha256sum -c MANIFIESTO_OFUSCACION.sha256
   node -v && npm -v && (pnpm -v || echo "pnpm no instalado; usar npm")
   ```
3. Respalda el sitio completo actual (sin `node_modules` ni logs pesados):
   ```bash
   mkdir -p "$BACKUP_DIR" "$WORK"
   tar --exclude='node_modules' --exclude='.git' -czf "$BACKUP_DIR/site_pre_obf.tar.gz" -C "$(dirname "$SITE_ROOT")" "$(basename "$SITE_ROOT")"
   ls -lh "$BACKUP_DIR/site_pre_obf.tar.gz"
   ```
4. Verifica línea base **sobre la fuente clara** (debe estar 100 % verde antes de empezar):
   ```bash
   cd "$SITE_ROOT"
   node tools/verify-site.mjs
   node tests/battery_validation.test.mjs
   node --test web/eprix/tests/*.test.mjs
   node "$PKG/ofuscacion/smoke-obfuscated.mjs" --dir "$SITE_ROOT"
   node "$PKG/ofuscacion/obfuscate-client.mjs" --src "$SITE_ROOT"
   ```
   *(No avances si alguna prueba base falla).*

---

## P1 · Preparar entorno aislado de build e instalar `javascript-obfuscator`

Instala `javascript-obfuscator@^4.1.1` **fuera de la raíz pública** (`$WORK/obf-tools`):
```bash
mkdir -p "$WORK/obf-tools" "$WORK/staging" "$WORK/reports"
cd "$WORK/obf-tools"
npm init -y >/dev/null
npm install --no-audit --no-fund javascript-obfuscator@^4.1.1
node -e "import('javascript-obfuscator').then(() => console.log('javascript-obfuscator OK'))"
```
*(Si `NODE_PATH` no resuelve ESM, ejecuta `obfuscate-client.mjs` copiándolo a `$WORK/obf-tools/` junto con `ofuscacion.config.mjs`).*
```bash
cp -a "$PKG/ofuscacion/ofuscacion.config.mjs" "$PKG/ofuscacion/obfuscate-client.mjs" "$PKG/ofuscacion/smoke-obfuscated.mjs" "$WORK/obf-tools/"
```

---

## P2 · Crear espejo completo de producción (`$WORK/staging`)

Copia la estructura completa del sitio al staging (conservando intactos HTML, CSS, SVG, imágenes, `eval/data/`, `i18n`, `wiki-data.js`, `vendor/`, `api/`, etc.):
```bash
rsync -a --delete \
  --exclude='.git' \
  --exclude='node_modules' \
  --exclude='Prompts servidor' \
  --exclude='_backups' \
  "$SITE_ROOT/" "$WORK/staging/"
```
*(Verificar que `eval/data/`, `api/`, `site/media/` y todos los HTML existan en `$WORK/staging/` — Nginx sigue bloqueando `api/` y `eval/data/` con `403`).*

---

## P3 · Regenerar `eprix.bundle.js` y ofuscar scripts planos + E-Prix

1. Si se requiere regenerar `eprix.bundle.js` desde la fuente clara primero:
   ```bash
   cd "$SITE_ROOT"
   node web/eprix/tools/build-bundle.mjs
   cp -a web/eprix/eprix.bundle.js "$WORK/staging/web/eprix/eprix.bundle.js"
   ```
2. Ejecutar el ofuscador **sobre `$SITE_ROOT` escribiendo únicamente en `$WORK/staging`** (32 archivos obligatorios; opcionalmente añadir `--include-wiki-anims` para las 22 animaciones del Wiki v3):
   ```bash
   cd "$WORK/obf-tools"
   node obfuscate-client.mjs \
     --src "$SITE_ROOT" \
     --out "$WORK/staging" \
     --report "$WORK/reports/obfuscation-report.json" \
     --apply
   ```
   Confirma que:
   - Todos los archivos pasan `vm.Script` (sintaxis válida).
   - Ninguno introduce `eval(` ni `new Function(`.
   - Todos llevan el banner `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`.
   - El tamaño gzip total es razonable (típico ~1.15×–1.65× sobre original).
   *(Nota: `tools/verify-site.mjs` se corre sobre `$SITE_ROOT` claro, NO sobre `eval/eval.js` ofuscado, porque usa regex `t("clave")` para validar i18n).*

---

## P4 · Construir y ofuscar `SimuCANBus` y `escaner` (Vite 6 + React 19, sin ofuscar `node_modules`)

⚠️ **Trampas verificadas:**
- **NO** uses `rollup-plugin-obfuscator` (incompatible con Rollup 4 de Vite 6).
- **NO** ofusques el bundle final `assets/*.bundle.js` entero si contiene React 19 / `lucide-react` (rompe licencias MIT, infla >500 KB y degrada arranque).
- Ambos `vite.config.ts` ya usan `format: 'iife'` y `inlineDynamicImports: true` con plugins de puerta CSP-safe (`didaktikosHubGatePlugin` / `didaktikosScannerGatePlugin`). **Mantenlos intactos.**

Procedimiento seguro en `$WORK/vite-builds/` (sin tocar `src/` ni `node_modules` de `$SITE_ROOT`):
```bash
for app in SimuCANBus escaner; do
  rm -rf "$WORK/vite-builds/$app"
  mkdir -p "$WORK/vite-builds/$app"
  rsync -a --exclude='node_modules' --exclude='dist' "$SITE_ROOT/$app/" "$WORK/vite-builds/$app/"
  cd "$WORK/vite-builds/$app"
  npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund
  npm test
  npm install -D --no-audit --no-fund javascript-obfuscator@^4.1.1 vite-plugin-javascript-obfuscator
done
```
En **cada** `$WORK/vite-builds/<app>/vite.config.ts`, añade el plugin **filtrando solo `src/`** (excluyendo `node_modules`):
```ts
import obfuscator from 'vite-plugin-javascript-obfuscator';
// Dentro de plugins: [...existingPlugins, obfuscator({ apply: 'build', include: [/\/src\/.*\.(ts|tsx|js|jsx)$/], exclude: [/node_modules/], options: {
//   compact: true, controlFlowFlattening: false, deadCodeInjection: false, debugProtection: false,
//   identifierNamesGenerator: 'hexadecimal', numbersToExpressions: false, renameGlobals: false,
//   renameProperties: false, selfDefending: false, simplify: true, splitStrings: false,
//   stringArray: true, stringArrayEncoding: ['none'], stringArrayThreshold: 0.75,
//   target: 'browser', transformObjectKeys: false
// } })]
```
*(Si `vite-plugin-javascript-obfuscator` no filtra `include`/`exclude` correctamente con la versión instalada, verifica con `grep -c "_0x" dist/assets/*.bundle.js` y confirma que `react-dom` no esté envuelto en `_0x`; alternativa limpia: usar `build.minify: 'terser'` o un mini-plugin Rollup `transform(code, id)` que solo llame `JavaScriptObfuscator.obfuscate(...)` cuando `id.includes('/src/') && !id.includes('node_modules')`).*

Ejecuta el build y copia **solo `dist/`** al staging (anteponiendo el banner SPDX al `.bundle.js`):
```bash
for app in SimuCANBus escaner; do
  cd "$WORK/vite-builds/$app"
  npm run build
  ls -lh dist/assets/*.bundle.js
  mkdir -p "$WORK/staging/$app/dist"
  rsync -a --delete dist/ "$WORK/staging/$app/dist/"
done
```

---

## P5 · Verificación funcional y de seguridad ANTES de publicar

1. **Smoke test sobre código ofuscado (obligatorio):**
   ```bash
   node "$WORK/obf-tools/smoke-obfuscated.mjs" --dir "$WORK/staging"
   ```
   Debe pasar **4/4** (`BatteryPhysics` V1 `125S1P / 300 kg / 80 kW` y V2 Joule `4×`, `eprix.bundle.js` expone `window.initEPrix`, cero `eval()`/`new Function()`, banner SPDX presente).
2. **Inspección de ofuscación y exclusiones:**
   ```bash
   # Deben existir identificadores _0x en lógica ofuscada
   grep -c "_0x" "$WORK/staging/web/eprix/eprix.bundle.js" "$WORK/staging/web/js/battery_physics.js" "$WORK/staging/SimuCANBus/dist/assets/simucanbus.bundle.js" "$WORK/staging/escaner/dist/assets/escaner.bundle.js"
   # NO deben estar ofuscados eval/data, vendor ni i18n
   grep -c "_0x" "$WORK/staging/eval/data/bank.js" "$WORK/staging/web/js/vendor/chart.umd.js" "$WORK/staging/site/js/site-i18n.js" || true
   # Cero eval() / new Function() en JS cliente ofuscado
   grep -rnE "\beval\s*\(|\bnew\s+Function\s*\(" "$WORK/staging/web/js/battery_physics.js" "$WORK/staging/web/eprix/eprix.bundle.js" "$WORK/staging/eval/eval.js" || echo "CSP check OK"
   ```
3. **Verificación de `api/` intacto:**
   Confirma que `diff -rq "$SITE_ROOT/api" "$WORK/staging/api"` no muestra cambios.
4. **Prueba HTTP aislada en puerto local temporal (si tienes Node o Python disponible):**
   Sirve `$WORK/staging/` en `127.0.0.1:4199` y abre / corre `node "$SITE_ROOT/tools/browser-test.mjs" http://127.0.0.1:4199/` para validar landing, login, hub, simulador BEV, Battery Lab, E-Prix, Wiki, SimuCANBus y Escáner con **0 errores de consola y 0 violaciones CSP**. *(Si `browser-test.mjs` requiere API real, realiza la prueba en P6 inmediatamente después del swap manteniendo `$BACKUP_DIR` listo).*

---

## P6 · Publicación controlada (solo archivos JS/dist ofuscados — cero caída)

Copia únicamente los artefactos cliente ofuscados desde `$WORK/staging` al `$SITE_ROOT` **preservando permisos** (`www-data` lectura) y **guardando aparte una copia de fuente clara en `$WORK/source_snapshot/`** (o usando la etiqueta Git/respaldo `$BACKUP_DIR`).

⚠️ **IMPORTANTE:** No borres el repositorio fuente claro. Guarda el despliegue ofuscado en un directorio de publicación separado si Nginx lo permite (ej. `/var/www/didaktikos-prod/` apuntando `root` allí), **o** aplica overlay únicamente de los `.js` ofuscados + `dist/` sobre `$SITE_ROOT` sabiendo que `$BACKUP_DIR/site_pre_obf.tar.gz` restaura en 1 comando.

**Opción recomendada (Nginx switch o directorio `prod` separado si tienes permisos):**
1. Ajusta permisos de lectura para `www-data`:
   `find "$WORK/staging" -type d -exec chmod 755 {} + ; find "$WORK/staging" -type f -exec chmod 644 {} +`
2. Mantén `api/` y `/etc/didaktikos/api.env` intactos (permisos `750/640`, sin tocar).
3. Copia/activa la versión publicada y verifica `nginx -t` si editaste el virtual host.

---

## P7 · Verificación en vivo (`https://didaktikos.com.mx`)

1. Ejecuta las suites de seguridad y E2E en producción:
   ```bash
   cd "$SITE_ROOT"
   node tools/api-security-test.mjs
   node tools/signup-progress-e2e.mjs
   ```
2. Comprueba cabeceras HTTP (`Content-Security-Policy`, `200 OK` en JS/bundles, `403 Forbidden` en `/eval/data/bank.js`, `/api/server.mjs`, `/SimuCANBus/src/`):
   ```bash
   curl -sI https://didaktikos.com.mx/web/js/battery_physics.js | head -n 10
   curl -sI https://didaktikos.com.mx/web/eprix/eprix.bundle.js | head -n 10
   curl -s -o /dev/null -w "eval/data/bank.js -> %{http_code}\n" https://didaktikos.com.mx/eval/data/bank.js
   curl -s -o /dev/null -w "SimuCANBus/src/ -> %{http_code}\n" https://didaktikos.com.mx/SimuCANBus/src/
   ```
3. Abre en navegador con DevTools (Consola + Red):
   - Landing (`/`) → idioma ES/EN/中文 + tema claro/oscuro.
   - Login → Hub (`/hub.html`).
   - Simulador BEV (`/web/index.html?view=simulator&module=bevWiring`) + Battery Lab + Autonomía.
   - E-Prix (`/web/eprix/eprix.html`) → carrera completa corta sin tirones ni congelamiento.
   - Wiki (`/wiki/index.html`) → búsqueda + imágenes + animaciones.
   - SimuCANBus (`/SimuCANBus/dist/index.html`) + Escáner (`/escaner/dist/index.html`) + Evaluación (`/eval/index.html`).
   Confirma **0 errores JS** y **0 violaciones CSP**.

---

## P8 · Rollback instantáneo (si algo falla)

```bash
# Restauración inmediata desde el respaldo completo tomado en P0
tar -xzf "$BACKUP_DIR/site_pre_obf.tar.gz" -C "$(dirname "$SITE_ROOT")"
systemctl reload nginx
systemctl restart didaktikos-api   # solo si se tocó algún archivo de api/ o nginx
```

---

## Entregable final esperado
Entrega un reporte breve con:
1. Raíz web real detectada en Nginx y ruta/tamaño del respaldo `$BACKUP_DIR/site_pre_obf.tar.gz`.
2. Tabla de tamaños (antes vs después, raw y gzip) de `$WORK/reports/obfuscation-report.json` + bundles `SimuCANBus` y `escaner`.
3. Resultado literal de `smoke-obfuscated.mjs`, tests de fuente, `api-security-test.mjs` y `signup-progress-e2e.mjs`.
4. Confirmación HTTP de `200 OK` en bundles ofuscados y `403` en `/eval/data/bank.js` y `/SimuCANBus/src/`.
5. Cualquier hallazgo nuevo para anexar a `Conocimiento acumulado/LOG_ofuscacion_que_funciona_y_que_no.md`.
```
