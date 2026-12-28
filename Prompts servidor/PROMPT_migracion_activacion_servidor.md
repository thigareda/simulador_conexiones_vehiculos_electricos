# PROMPT · Despliegue, Migración 13, Ofuscación y Activación en Servidor · Didaktikos® v3.1.0

> **Nota de vigencia:** este prompt es histórico de **v3.1.0**. Para la entrega v3.2.0 (41 artículos de wiki, migración 12 regenerada) usa `PROMPT_despliegue_robotica_wiki_v32_servidor.md` y `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`.
>
> **Ejecutar directamente en:** sesión SSH o Remote SSH de Antigravity dentro del servidor Linux de producción (**`https://www.didaktikos.com.mx`**).
> **Paquete autocontenido:** esta misma carpeta (`Simulador/Prompts servidor/` → `/var/www/simulador/Prompts servidor/`). Contiene **el 100 % de los archivos necesarios** (`sitio/`, `ofuscacion/`, `nginx/`, `capturas/` y `MANIFIESTO_LANDING_V2.sha256`); **no requiere acceso a la máquina Windows local**.
> **Alcance de la entrega (`v2.9.0 → v3.1.0`):**
> 1. **Portal Multiárea v3.1.0 («Aprender …»):** nuevo `index.html` con barra sticky `#areas`, 5 secciones (`#aprender-diseno-3d`, `#aprender-iot`, `#aprender-robotica-movil`, `#aprender-electromovilidad`, `#emprender`), HUD verificable (`5 / 12 / 29 / 257 / 3`), sección de autor único (**Tomás Emmanuel Higareda Pliego**) y marca mixta registrada **DIDAKTIKOS®** (`Super Creativos`).
> 2. **Páginas públicas por área + SEO:** `electromovilidad.html` (landing anterior íntegra), `robotica-movil.html`, `iot.html` (estética electrónica con tokens `--ddk-*`), `diseno-3d.html`, `emprendimiento.html`, `sitemap.xml`, `robots.txt` y `site/media/og/didaktikos-og.png`.
> 3. **Remediación CSP en producción (`FS-028..FS-031`):** `12` fuentes `.woff2` autoalojadas (`didaktikos-fonts.css` + licencias `SIL OFL 1.1`), `0` enlaces a Google Fonts, `0` atributos `style=`/`onclick=` en las `24` páginas (`didaktikos-csp-overrides.css`), rutas `url()` de `site.css` corregidas y `503` claves `site-i18n` + `237` `tour-i18n` + `58` `hexapodo-i18n` en `es`/`en`/`zh`.
> 4. **Robótica Móvil — Simulador CNN de Hexápodo Tolerante a Fallas (`hexapodo/`, Licencia `DRL-1.0`):** bundle IIFE CSP-safe (`hexapodo/dist/index.html` + `hexapodo.bundle.js`), `14/14` pruebas `Master.c` (`PIC18F2550`, semilla `42`), Tour Spotlight de 6 pasos y tarjeta en `hub.html` (**12 simuladores**).
> 5. **MariaDB 12.3.4 + API Node 22 (`BDD Design/13_migracion_areas_landing.sql`, `api/lib/areas-routes.mjs`):** extensión aditiva de `subject_areas`, tabla `113` (`area_interest_signups`), `sim_catalog.hexapodo_cnn`, bandera `feature_flags.landing_multiarea`, `GET /api/v1/areas` y `POST /api/v1/areas/interest`.
> 6. **Gobernanza y reglas instaladas en `$SRC`:** `GEMINI.md`, `.agents/skills/*` y los **4 archivos núcleo** de `Conocimiento acumulado/`.

---

## Copia y pega el bloque siguiente en Antigravity (conectado al servidor)

````markdown
Actúa como **Ingeniero Principal SRE / DevOps y Guardián de Seguridad** de **Didaktikos®** (`https://www.didaktikos.com.mx`).
Estás operando directamente dentro del servidor Linux de producción. Tu misión es desplegar, migrar, ofuscar, endurecer en Nginx y verificar de extremo a extremo la versión **Didaktikos v3.1.0** usando **exclusivamente** el paquete autocontenido ubicado en `Prompts servidor/`, con **cero tiempo fuera de servicio**, respaldos verificados antes de tocar cualquier byte y cumplimiento estricto de `GEMINI.md`.

---

## 0 · Reglas Inquebrantables de Ejecución (lecciones `FS-001..FS-033`)

1. **Separación Fuente Clara vs Publicación Ofuscada (`FS-014`, `FS-017`):**
   - `$SRC` (`/var/www/simulador`) conserva **siempre** el código claro para `didaktikos-api.service` (`127.0.0.1:4000`), `tools/verify-site.mjs` y las suites de pruebas. **Jamás** ofusques archivos in-place dentro de `$SRC`.
   - `$WORK` (`/opt/didaktikos-obf`) es el directorio aislado donde se construye el staging y vive `javascript-obfuscator`.
   - `$PUB` (`/var/www/didaktikos-prod`) es la raíz pública servida por Nginx con el JS de cliente ofuscado.
2. **Protección Legal `DRL-1.0` y Superficies Internas:**
   - El simulador `hexapodo/` está protegido por la **Licencia Didaktikos de Uso Restringido v1.0 (`DRL-1.0`)**. En `$PUB` **solo** pueden existir `hexapodo/dist/`, `hexapodo/media/` y `hexapodo/LICENSE.md`. Queda **estrictamente prohibido** publicar `hexapodo/src/`, `hexapodo/tests/`, `hexapodo/tools/`, `Prompts servidor/`, `Conocimiento acumulado/`, `BDD Design/`, `.agents/`, `tools/`, `tests/` o `api/` en `$PUB`, y además Nginx debe responder **`HTTP 403`** a todas esas rutas.
3. **Trampa de Herencia `add_header` en Nginx (`FS-017`):**
   - Si agregas bloques `location` en Nginx, **no** pongas `add_header` sueltos que borren la cabecera `Content-Security-Policy` del bloque `server {}`. Usa `return 403;` puro para bloqueos o incluye el mismo snippet de cabeceras de seguridad del servidor.
4. **Credenciales y Cero Secretos (`FS-001`, `GEMINI.md` §3):**
   - Toma las credenciales de MariaDB **en memoria** leyendo `/etc/didaktikos/api.env` (o variable de sesión) sin imprimir jamás valores de contraseñas (`DB_PASSWORD` / `DB_ROOT_PASSWORD`) en consola, logs ni archivos.
   - **No** modifiques `/etc/didaktikos/api.env` ni `api/.env`.
5. **Preservar Permisos de la API:**
   - Usa `rsync -rlt` (nunca `rsync -a` desde un paquete externo) al actualizar `$SRC`, y reafirma dueño/permisos `640` con grupo `www-data` (o el usuario real de `didaktikos-api.service`) sobre `api/server.mjs` y `api/lib/*.mjs`.
6. **Puertas de Calidad Reales (`FS-012`, `FS-033`):**
   - **No** uses `tools/browser-test.mjs` como puerta bloqueante (conserva aserciones heredadas de `eval` v1, `FS-033`).
   - En bundles Vite (`simucanbus.bundle.js`, `escaner.bundle.js`), `esbuild` renombra `_0x...` a identificadores cortos (`FS-012`): consérvalos desde `$PUB` y valida rotaciones `stringArray` + banner SPDX.
   - Las **5 puertas bloqueantes** son: `sha256sum`, `verify-site.mjs` (`0` problemas), suites físicas/CNN (`48/48`, `15/15`, `14/14`), `smoke-obfuscated.mjs` (`5/5 OK`) y auditoría HTTP/CSP/`403` en vivo.

---

## P1 · Descubrimiento del Entorno y Pre-vuelo (solo lectura)

Ejecuta y registra las variables reales del servidor:

```bash
set -euo pipefail

# 1. Localizar fuente clara ($SRC) y paquete ($PKG)
if   [ -d "/var/www/simulador/Prompts servidor/sitio" ]; then SRC="/var/www/simulador"
elif [ -d "/var/www/didaktikos/Prompts servidor/sitio" ]; then SRC="/var/www/didaktikos"
elif [ -d "$(pwd)/Prompts servidor/sitio" ]; then SRC="$(pwd)"
elif [ -d "$(pwd)/sitio" ] && [ -f "$(pwd)/MANIFIESTO_LANDING_V2.sha256" ]; then SRC="$(cd .. && pwd)"
else echo "ABORT: No se encontró 'Prompts servidor/sitio'. Ubícate en /var/www/simulador."; exit 1; fi
PKG="$SRC/Prompts servidor"

# 2. Localizar raíz publicada por Nginx ($PUB) y archivo vhost activo
NGX_CONF=$(grep -rlE 'didaktikos\.com\.mx' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null | head -n1 || true)
[ -n "$NGX_CONF" ] || NGX_CONF=$(ls /etc/nginx/sites-enabled/* 2>/dev/null | head -n1 || true)
NGX_ROOT=$(grep -E '^[[:space:]]*root[[:space:]]+' "$NGX_CONF" 2>/dev/null | head -n1 | awk '{print $2}' | tr -d ';' || true)
PUB="${NGX_ROOT:-/var/www/didaktikos-prod}"

# 3. Contenedor MariaDB y unidad systemd de la API
DB_CONTAINER=$(docker ps --format '{{.Names}}' | grep -Ei 'simulador_vehiculos_nuevas_energias|mariadb|simulador' | head -n1 || true)
API_UNIT=$(systemctl list-units --type=service --no-legend 2>/dev/null | awk '{print $1}' | grep -Ei '^didaktikos-api\.service|^simulador-api\.service' | head -n1 || true)
API_ENV_FILE=$(systemctl cat "${API_UNIT:-didaktikos-api.service}" 2>/dev/null | grep -oE '/etc/[^ "]+\.env' | head -n1 || true)
[ -n "$API_ENV_FILE" ] || API_ENV_FILE="/etc/didaktikos/api.env"

echo "SRC=$SRC"
echo "PKG=$PKG"
echo "PUB=$PUB"
echo "NGX_CONF=$NGX_CONF"
echo "DB_CONTAINER=$DB_CONTAINER"
echo "API_UNIT=$API_UNIT"
echo "API_ENV_FILE=$API_ENV_FILE"
node -v
df -h "$SRC" /opt /root

[ -d "$PKG/sitio" ]      || { echo "ABORT: Falta $PKG/sitio"; exit 1; }
[ -d "$PUB" ]            || { echo "ABORT: No existe PUB=$PUB"; exit 1; }
[ -n "$DB_CONTAINER" ]   || { echo "ABORT: Contenedor MariaDB no activo"; exit 1; }
[ -n "$API_UNIT" ]       || { echo "ABORT: Servicio API systemd no detectado"; exit 1; }

# 4. Validar línea base mínima en $SRC (v2.9.0 BEV v2 + Wiki v3 29 artículos)
grep -q 'bev_panoramic_v2' "$SRC/web/js/data.js" || { echo "ABORT: $SRC no tiene BEV v2 (v2.9.0)"; exit 1; }
[ "$(find "$SRC/wiki/articles" -maxdepth 1 -name '*.md' | wc -l)" -eq 29 ] || { echo "ABORT: Wiki no tiene los 29 artículos v3"; exit 1; }
```

---

## P2 · Verificación Criptográfica del Paquete (`SHA-256`)

```bash
cd "$PKG"
sha256sum -c MANIFIESTO_LANDING_V2.sha256
```

**Puerta 0 (bloqueante):** el 100 % de las entradas del manifiesto debe imprimir `OK` (`0` fallos). Si un solo archivo difiere, **aborta** antes de respaldar o copiar.

---

## P3 · Respaldo Completo Atómico (BD + Fuente + Publicación + Nginx)

Carga credenciales de BD sin imprimirlas jamás (intenta credenciales administrativas del contenedor o las de `$API_ENV_FILE` si tienen privilegios DDL; si usas cuenta `superUsuario` del contenedor `simulador_vehiculos_nuevas_energias`, pásala por variable de sesión `DB_ADMIN_USER` / `DB_ADMIN_PASS` sin eco):

```bash
export TS="$(date +%Y%m%d_%H%M%S)"
export BACKUP_DIR="/root/backups/didaktikos_v31_${TS}"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

# Configurar cliente MariaDB dentro del contenedor sin exponer password en history/logs
# (Si no están exportadas DB_ADMIN_USER/DB_ADMIN_PASS, intenta leer DB_USER/DB_PASSWORD de $API_ENV_FILE)
if [ -z "${DB_ADMIN_PASS:-}" ] && [ -f "$API_ENV_FILE" ]; then
  DB_ADMIN_USER=$(grep -E '^DB_USER=' "$API_ENV_FILE" | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
  DB_ADMIN_PASS=$(grep -E '^DB_PASSWORD=' "$API_ENV_FILE" | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
fi
: "${DB_ADMIN_USER:=superUsuario}"
[ -n "${DB_ADMIN_PASS:-}" ] || { echo "ABORT: Exporta DB_ADMIN_USER y DB_ADMIN_PASS en la sesión antes de continuar"; exit 1; }

# Verificar motor MariaDB 12.3.x y respaldo consistente
docker exec -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -u "$DB_ADMIN_USER" -e "SELECT VERSION(), DATABASE();" simulador

docker exec -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb-dump -u "$DB_ADMIN_USER" --single-transaction --routines --triggers --default-character-set=utf8mb4 simulador \
  > "$BACKUP_DIR/simulador_pre_v31.sql"

[ -s "$BACKUP_DIR/simulador_pre_v31.sql" ] || { echo "ABORT: Dump SQL vacío"; exit 1; }

# Respaldo de fuente clara ($SRC), publicación ofuscada ($PUB) y Nginx
tar --exclude='node_modules' --exclude='.git' --exclude='Prompts servidor' \
  -czf "$BACKUP_DIR/src_pre_v31.tar.gz" -C "$(dirname "$SRC")" "$(basename "$SRC")"

if [ "$PUB" != "$SRC" ] && [ -d "$PUB" ]; then
  tar --exclude='node_modules' -czf "$BACKUP_DIR/pub_pre_v31.tar.gz" -C "$(dirname "$PUB")" "$(basename "$PUB")"
fi

cp -a /etc/nginx/sites-available "$BACKUP_DIR/nginx-sites-available" 2>/dev/null || true
cp -a /etc/nginx/sites-enabled   "$BACKUP_DIR/nginx-sites-enabled"   2>/dev/null || true
ls -lh "$BACKUP_DIR"
```

---

## P4 · Sincronización de Fuente Clara (`$SRC`) y Pruebas de Regresión

```bash
# Capturar usuario/grupo propietario actual de api/server.mjs antes de sincronizar
API_OWNER=$(stat -c '%U:%G' "$SRC/api/server.mjs")
API_MODE=$(stat -c '%a' "$SRC/api/server.mjs")

umask 022
rsync -rlt --itemize-changes "$PKG/sitio/" "$SRC/"

# Reafirmar permisos endurecidos del backend Node 22
chown "$API_OWNER" "$SRC/api/server.mjs" "$SRC/api/lib/areas-routes.mjs"
chmod "$API_MODE"  "$SRC/api/server.mjs" "$SRC/api/lib/areas-routes.mjs"
```

Ejecuta la batería completa sobre `$SRC`:

```bash
cd "$SRC"
node --check api/server.mjs
node --check api/lib/areas-routes.mjs
node --check hexapodo/dist/assets/hexapodo.bundle.js

# Puerta 1A: Verificador estático integral (24 páginas, 503 site-i18n, 237 tour-i18n, 58 hexapodo-i18n, CSP, Wiki 29, Landing v2)
node tools/verify-site.mjs

# Puerta 1B: Física de baterías (48/48), E-Prix (15/15) y CNN Hexápodo PIC18F2550 (14/14)
node tests/battery_validation.test.mjs
node --test web/eprix/tests/*.test.mjs
( cd hexapodo && node --test ./tests/cnn.test.js ./tests/gait.test.js ./tests/io.test.js ./tests/optimizers.test.js )
```

**Puerta 1 (bloqueante):** `verify-site.mjs` en `0` problemas, `48/48` batería, `15/15` E-Prix y `14/14` hexápodo (MSE GA `0.0409 / 0.0327 / 0.0727`, GD `0.3636`).

---

## P5 · Migración MariaDB `13_migracion_areas_landing.sql` y Permisos de `simulador_app`

> **Nota importante de privilegios:** la migración `13` debe ejecutarse con el usuario administrador (`superUsuario` / `root`) que tenga privilegios `ALTER`/`CREATE`. Después, verifica que el usuario de aplicación (`DB_USER` en `$API_ENV_FILE`, típicamente `simulador_app`) tenga `SELECT` en `subject_areas`, `sim_catalog`, `feature_flags` e `INSERT, SELECT, UPDATE` en `area_interest_signups`.

```bash
cd "$SRC"
docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -u "$DB_ADMIN_USER" --default-character-set=utf8mb4 simulador \
  < "BDD Design/13_migracion_areas_landing.sql" | tee "$BACKUP_DIR/migracion_13.log"

# Garantizar permisos mínimos para el usuario de la API sobre la nueva tabla 113 (si existe usuario separado)
APP_DB_USER=$(grep -E '^DB_USER=' "$API_ENV_FILE" 2>/dev/null | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
if [ -n "$APP_DB_USER" ] && [ "$APP_DB_USER" != "$DB_ADMIN_USER" ]; then
  docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
    mariadb -u "$DB_ADMIN_USER" simulador -e "
      GRANT SELECT ON simulador.subject_areas TO '${APP_DB_USER}'@'%';
      GRANT SELECT, INSERT, UPDATE ON simulador.area_interest_signups TO '${APP_DB_USER}'@'%';
      FLUSH PRIVILEGES;" 2>/dev/null || true
fi

# Asegurar bandera activa y verificar estado
docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -t -u "$DB_ADMIN_USER" --default-character-set=utf8mb4 simulador -e "
    UPDATE feature_flags SET is_enabled = 1 WHERE flag_key = 'landing_multiarea';
    SELECT slug, landing_order, landing_status, landing_page, accent_color_hex
      FROM subject_areas WHERE landing_order IS NOT NULL ORDER BY landing_order;
    SELECT sim_code, category_group, route_url, is_active
      FROM sim_catalog WHERE sim_code = 'hexapodo_cnn';
    SELECT flag_key, is_enabled FROM feature_flags WHERE flag_key = 'landing_multiarea';
    SELECT COUNT(*) AS total_tablas FROM information_schema.tables WHERE table_schema = 'simulador' AND table_type = 'BASE TABLE';"
```

**Puerta 2 (bloqueante):** `5` filas ordenadas (`diseno`, `iot`, `robotica`, `electromovilidad`, `emprendimiento`), `hexapodo_cnn` activo en `mobile_robotics`, `landing_multiarea = 1` y tabla `area_interest_signups` creada.

---

## P6 · Reinicio de `didaktikos-api` y Prueba Funcional de `/api/v1/areas*`

```bash
systemctl restart "$API_UNIT"
sleep 2
systemctl is-active "$API_UNIT"
journalctl -u "$API_UNIT" -n 20 --no-pager

# 1. Salud y catálogo de 5 áreas
curl -fsS http://127.0.0.1:4000/api/v1/health; echo
AREAS_JSON=$(curl -fsS http://127.0.0.1:4000/api/v1/areas)
echo "$AREAS_JSON"
echo "$AREAS_JSON" | node -e '
  const d = JSON.parse(require("fs").readFileSync(0,"utf8"));
  if (!d.ok || !Array.isArray(d.areas) || d.areas.length !== 5) process.exit(1);
  console.log("API /api/v1/areas OK:", d.areas.map(a => a.slug + ":" + a.status).join(", "));
'

# 2. Verificar protección CSRF en POST /api/v1/areas/interest (sin cabecera X-Didaktikos-CSRF debe devolver 403, sin ensuciar BD)
CSRF_CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST http://127.0.0.1:4000/api/v1/areas/interest \
  -H 'Content-Type: application/json' -d '{"areaSlug":"robotica-movil","email":"test@example.com","consent":true}')
echo "POST sin CSRF -> HTTP $CSRF_CODE (esperado: 403)"
[ "$CSRF_CODE" = "403" ] || { echo "ABORT: Falló guarda CSRF en /api/v1/areas/interest"; exit 1; }
```

---

## P7 · Staging Limpio, Ofuscación CSP-Safe (`33` núcleo + `22` animaciones) y Publicación en `$PUB`

> **Higiene crítica de `$PUB`:** el espejo de staging **excluye** `api/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/`, `.agents/`, `tools/`, `tests/`, `docs/`, `GEMINI.md`, `SimuCANBus/src/`, `escaner/src/`, `hexapodo/src/`, `hexapodo/tests/`, `hexapodo/tools/` y `eval/data/` para que ningún archivo interno ni fuente `DRL-1.0` exista físicamente en `$PUB`.

```bash
if [ "$PUB" = "$SRC" ]; then
  echo "AVISO: PUB == SRC ($PUB). No se ofusca in-place para no destruir la fuente clara. Continúa a P8."
else
  export WORK="/opt/didaktikos-obf"
  export STAGE="$WORK/staging"
  mkdir -p "$STAGE" "$WORK/obf-tools" "$WORK/reports"

  # 1. Espejo público limpio (solo activos de cliente que Nginx debe servir)
  rsync -a --delete \
    --exclude='.git/' \
    --exclude='.agents/' \
    --exclude='node_modules/' \
    --exclude='api/' \
    --exclude='BDD Design/' \
    --exclude='Conocimiento acumulado/' \
    --exclude='Prompts servidor/' \
    --exclude='tools/' \
    --exclude='tests/' \
    --exclude='docs/' \
    --exclude='eval/data/' \
    --exclude='SimuCANBus/src/' \
    --exclude='SimuCANBus/node_modules/' \
    --exclude='escaner/src/' \
    --exclude='escaner/data/' \
    --exclude='escaner/node_modules/' \
    --exclude='hexapodo/src/' \
    --exclude='hexapodo/tests/' \
    --exclude='hexapodo/tools/' \
    --exclude='hexapodo/package.json' \
    --exclude='hexapodo/vite.config.js' \
    --exclude='hexapodo/README.md' \
    --exclude='GEMINI.md' \
    --exclude='conocimiento_acumulado.md' \
    "$SRC/" "$STAGE/"

  # 2. Preservar bundles Vite ya ofuscados en producción (SimuCANBus y escaner no cambiaron su /src/)
  for vb in SimuCANBus/dist/assets/simucanbus.bundle.js escaner/dist/assets/escaner.bundle.js; do
    if [ -f "$PUB/$vb" ]; then
      cp -a "$PUB/$vb" "$STAGE/$vb"
      echo "Preservado bundle Vite ofuscado: $vb"
    fi
  done

  # 3. Preparar javascript-obfuscator en /opt/didaktikos-obf/obf-tools
  cd "$WORK/obf-tools"
  [ -f package.json ] || npm init -y >/dev/null
  node -e "import('javascript-obfuscator').then(()=>process.exit(0)).catch(()=>process.exit(1))" \
    || npm install --no-audit --no-fund javascript-obfuscator@^4.1.1

  cp -a "$PKG/ofuscacion/ofuscacion.config.mjs" \
        "$PKG/ofuscacion/obfuscate-client.mjs" \
        "$PKG/ofuscacion/smoke-obfuscated.mjs" .

  # 4. Ofuscar los 33 scripts núcleo (incluye hexapodo.bundle.js, site.js, session.js, app.js) + 22 animaciones wiki
  node obfuscate-client.mjs \
    --src "$SRC" \
    --out "$STAGE" \
    --include-wiki-anims \
    --report "$WORK/reports/obfuscation-v31-${TS}.json" \
    --apply

  # 5. Puerta 3: Smoke test 5/5 sobre staging (BatteryPhysics, E-Prix, Hexápodo, SPDX y 0 eval/new Function)
  node smoke-obfuscated.mjs --dir "$STAGE"

  # 6. Publicación atómica hacia $PUB y verificación post-copia
  rsync -a --delete --delay-updates "$STAGE/" "$PUB/"
  node smoke-obfuscated.mjs --dir "$PUB"
fi
```

---

## P8 · Endurecimiento Nginx (`403` en `hexapodo/src/` y rutas internas)

Revisa `$NGX_CONF` y compáralo con `$PKG/nginx/nginx-hexapodo-y-portal-v31.conf.example`. Si aún no bloquea `/hexapodo/src/`, `/hexapodo/tests/`, `/hexapodo/tools/` o `/Prompts servidor/` con `HTTP 403`, incorpora las reglas `location ... { return 403; }` dentro del bloque `server` HTTPS (`443`), **sin añadir `add_header` que rompan la herencia CSP**:

```bash
grep -nE 'hexapodo|eval/data|SimuCANBus/src|escaner/src|Content-Security-Policy' "$NGX_CONF" || true
# Si editas $NGX_CONF, valida SIEMPRE antes de recargar:
nginx -t && systemctl reload nginx
```

---

## P9 · Verificación Integral en Producción (`https://www.didaktikos.com.mx`)

Ejecuta todas las comprobaciones contra el dominio público HTTPS:

```bash
BASE_URL="https://www.didaktikos.com.mx"

# 1. Secciones de la nueva Landing v2 y páginas públicas (todas HTTP 200)
HTML_HOME=$(curl -fsSL "$BASE_URL/")
for anchor in 'id="areas"' 'id="aprender-diseno-3d"' 'id="aprender-iot"' \
              'id="aprender-robotica-movil"' 'id="aprender-electromovilidad"' \
              'id="emprender"' 'id="nosotros"'; do
  echo "$HTML_HOME" | grep -q "$anchor" && echo "  OK  $anchor" || { echo "FAIL: falta $anchor en /"; exit 1; }
done
echo "$HTML_HOME" | grep -qi 'fonts\.googleapis' && { echo "FAIL: Google Fonts aún presente"; exit 1; } || echo "  OK  0 Google Fonts en /"

for u in / /electromovilidad.html /robotica-movil.html /iot.html /diseno-3d.html /emprendimiento.html \
         /login.html /hub.html /wiki/index.html /sitemap.xml /robots.txt \
         /site/css/home.css /site/media/og/didaktikos-og.png \
         /web/vendor/didaktikos/css/didaktikos-fonts.css \
         /web/vendor/didaktikos/fonts/bruno-ace-400-latin.woff2 \
         /web/vendor/didaktikos/fonts/fredoka-700-latin.woff2 \
         /web/vendor/didaktikos/fonts/nunito-700-latin.woff2 \
         /web/vendor/didaktikos/assets/svg/patrones/patron-robots-espacial.svg \
         /web/vendor/didaktikos/assets/svg/areas/area-robotica-movil.svg \
         /hexapodo/dist/index.html /hexapodo/dist/assets/hexapodo.bundle.js \
         /hexapodo/media/hexapodo-isometrico.jpg /hexapodo/LICENSE.md \
         /api/v1/health /api/v1/areas; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL$u")
  printf '  %s  %s\n' "$code" "$u"
  [ "$code" = "200" ] || { echo "FAIL: se esperaba 200 en $u y respondió $code"; exit 1; }
done

# 2. Cabecera CSP intacta en raíz y en simulador del hexápodo
curl -sI "$BASE_URL/" | grep -i '^content-security-policy:'
curl -sI "$BASE_URL/hexapodo/dist/index.html" | grep -i '^content-security-policy:'

# 3. Rutas internas y código fuente DRL-1.0 bloqueados ( NINGUNA puede responder 200 )
for u in '/hexapodo/src/main.js' '/hexapodo/tests/cnn.test.js' '/hexapodo/tools/build-bundle.mjs' \
         '/hexapodo/package.json' '/api/server.mjs' '/eval/data/bank.js' \
         '/SimuCANBus/src/App.tsx' '/escaner/src/main.tsx' \
         '/BDD%20Design/13_migracion_areas_landing.sql' \
         '/Conocimiento%20acumulado/Conocimiento_acumulado.md' \
         '/Prompts%20servidor/PROMPT_migracion_activacion_servidor.md' \
         '/tools/verify-site.mjs' '/GEMINI.md'; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL$u")
  printf '  %s  %s\n' "$code" "$u"
  if [ "$code" = "200" ]; then
    echo "SECURITY FAIL: $u quedó expuesto con HTTP 200"; exit 1
  fi
done
```

---

## P10 · Plan de Rollback Inmediato (solo si alguna puerta falla)

```bash
# 1. Desactivar bandera en MariaDB (degrada /api/v1/areas al fallback estático y apaga signups)
docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -u "$DB_ADMIN_USER" simulador -e "UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'landing_multiarea';"

# 2. Restaurar fuente clara ($SRC) y publicación ofuscada ($PUB)
tar -xzf "$BACKUP_DIR/src_pre_v31.tar.gz" -C "$(dirname "$SRC")"
[ -f "$BACKUP_DIR/pub_pre_v31.tar.gz" ] && tar -xzf "$BACKUP_DIR/pub_pre_v31.tar.gz" -C "$(dirname "$PUB")"

# 3. Reiniciar API y recargar Nginx (la migración 13 es 100 % aditiva; no requiere DROP)
systemctl restart "$API_UNIT"
nginx -t && systemctl reload nginx
```

---

## P11 · Gobernanza de 4 Archivos y Reporte de Cierre

1. Si durante el despliegue en el servidor descubres cualquier particularidad del entorno Linux/Nginx/MariaDB, regístrala como `FS-034+` en `$SRC/Conocimiento acumulado/fallas_y_soluciones.md` y añade la nota de ejecución productiva en `$SRC/Conocimiento acumulado/Conocimiento_acumulado.md` (§52.6), manteniendo paridad con los otros archivos de `$SRC/Conocimiento acumulado/` (y sin publicar jamás esa carpeta en `$PUB`).
2. Entrega un informe final conciso con:
   - Variables detectadas (`SRC`, `PUB`, `NGX_CONF`, `DB_CONTAINER`, `API_UNIT`) y tamaños en `$BACKUP_DIR`.
   - Resultado de `sha256sum -c MANIFIESTO_LANDING_V2.sha256`.
   - Salida de `verify-site.mjs` (`0` problemas, `503` `site-i18n`, `237` `tour-i18n`, `58` `hexapodo-i18n`, `24` páginas) y conteos de tests (`48/48`, `15/15`, `14/14`).
   - Tablas de verificación de la migración `13` (`5` áreas, `hexapodo_cnn`, `landing_multiarea = 1`, `113` tablas) y respuesta de `/api/v1/areas` + `403` CSRF.
   - Resumen de `obfuscate-client.mjs` (`55` archivos con `--include-wiki-anims`) y `smoke-obfuscated.mjs` (`5/5 OK` en `$STAGE` y `$PUB`).
   - Tabla de códigos HTTP `200` (públicos/fuentes/hexápodo) + `403/404` (fuentes `DRL-1.0` y directorios internos) + cabecera `Content-Security-Policy` verificada.
````
