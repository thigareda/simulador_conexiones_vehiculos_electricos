# PROMPT · Migración, actualización y activación en servidor · Didaktikos v3.1.0

> **Ejecutar en:** sesión SSH / Antigravity del servidor de producción **https://www.didaktikos.com.mx**.
> **Alcance:** actualizar el sitio desde la línea base v2.9.0 hasta **v3.1.0** (portal multiárea v3.0.0 + landing v2 «Aprender …»), aplicar la migración `13`, activar la bandera `landing_multiarea`, reiniciar la API y publicar el cliente ofuscado.
> **Paquete autocontenido:** `Prompts servidor/` (junto a este documento). No depende de la carpeta local.
> **Conocimiento base:** `Conocimiento_acumulado.md` §31 (producción), §52 (portal v3.0 y hexápodo), §52.5 (landing v2); `GEMINI.md`; skills `didaktikos-despliegue-y-ofuscacion`, `didaktikos-bdd-y-migraciones`, `didaktikos-i18n-y-qa`.

---

````markdown
Actúa como **DevOps/SRE senior** de Didaktikos. Vas a actualizar el sitio de producción de
`https://www.didaktikos.com.mx` a la versión **v3.1.0**, sin perder datos ni servicio, con respaldo
previo, verificación en cada puerta y rollback documentado.

## 0 · Reglas y alcance

1. **No inventes rutas ni rutas de servidor**: detecta `SRC` (fuente clara), `PUB` (raíz servida por
   Nginx), contenedor MariaDB y unidad systemd de la API en el paso 1 y úsalos.
2. El paquete `Prompts servidor/` contiene:
   - `sitio/`: **todos los archivos a copiar a `$SRC/`** (112 archivos de v3.0.0 + landing v2, más
     `CHANGELOG.md`, `MAPA_DEL_SITIO.md`, los 4 archivos de `Conocimiento acumulado/` y los scripts
     de ofuscación). Conserva la estructura relativa.
   - `ofuscacion/`: `ofuscacion.config.mjs`, `obfuscate-client.mjs`, `smoke-obfuscated.mjs`.
   - `capturas/landing-v2/`: evidencia visual (no se copia al servidor).
   - `MANIFIESTO_LANDING_V2.sha256`: huellas de integridad.
3. **No hay migración de base de datos nueva** más allá de `BDD Design/13_migracion_areas_landing.sql`
   (aditiva e idempotente). No ejecutes otras migraciones, ni `DROP`, ni `DELETE` masivos.
4. **No toques** `api/.env`, `/etc/didaktikos/api.env`, credenciales, `node_modules` de apps ni la
   carpeta `Prompts servidor` del servidor (no debe publicarse en `$PUB`).
5. **Cero secretos** en logs, archivos o commits. La contraseña de MariaDB se pasa por variable de
   entorno de la sesión (`DB_ROOT_PASSWORD`), nunca se escribe.
6. **No** ejecutes `browser-test.mjs` como puerta bloqueante: tiene comprobaciones heredadas de
   eval v1/wiki v1 (`FS-033`). Las puertas son: `verify-site.mjs`, tests de fuente, `smoke-obfuscated`,
   API `/api/v1/areas`, HTTP/CSP y revisión manual de la landing.

## 1 · Detectar el entorno (no asumas nada)

```bash
set -euo pipefail

# Fuente clara
if   [ -d /var/www/simulador ]; then SRC=/var/www/simulador
elif [ -d /var/www/didaktikos ]; then SRC=/var/www/didaktikos
else echo "No se encontró la fuente clara"; exit 1; fi

# Raíz que sirve Nginx
NGX_ROOT=$(grep -rhoE '^[[:space:]]*root[[:space:]]+[^;]+' \
  /etc/nginx/sites-enabled/ /etc/nginx/sites-available/ 2>/dev/null \
  | awk '{print $2}' | tr -d ';' | sort -u | head -n1)
PUB="${NGX_ROOT:-/var/www/didaktikos-prod}"

# Paquete, contenedor de base de datos y servicio de API
PKG="$SRC/Prompts servidor"
DB_CONTAINER=$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador|didaktikos' | head -n1)
API_UNIT=$(systemctl list-units --type=service --no-legend 2>/dev/null \
  | awk '{print $1}' | grep -Ei 'didaktikos-api|simulador-api' | head -n1)

echo "SRC=$SRC"; echo "PUB=$PUB"; echo "PKG=$PKG"
echo "DB_CONTAINER=$DB_CONTAINER"; echo "API_UNIT=$API_UNIT"
[ -n "$DB_CONTAINER" ] || { echo "ABORT: no se detectó el contenedor de MariaDB"; exit 1; }
[ -d "$PKG/sitio" ] || { echo "ABORT: falta $PKG/sitio"; exit 1; }
[ -d "$PUB" ] || { echo "ABORT: no existe PUB=$PUB"; exit 1; }
[ -n "${DB_ROOT_PASSWORD:-}" ] || { echo "ABORT: exporta DB_ROOT_PASSWORD en esta sesión"; exit 1; }
```

Si `PUB` es igual a `SRC`, **no** publiques una copia ofuscada encima de la fuente clara: en ese caso
copia `sitio/` a `SRC`, verifica y salta la sección 7 (deja constancia en el reporte).

Línea base mínima (si falla, **detente** y reporta; no continúes):

```bash
cd "$SRC"
grep -q 'bev_panoramic_v2' web/js/data.js || { echo "ABORT: falta línea base v2.9.0 (BEV v2)"; exit 1; }
[ "$(find wiki/articles -maxdepth 1 -name '*.md' | wc -l)" -ge 29 ] || { echo "ABORT: wiki anterior a v3 (se esperan 29 artículos)"; exit 1; }
grep -qE '^## v(2\.9\.0|3\.0\.0)' CHANGELOG.md || { echo "ABORT: CHANGELOG no reconoce v2.9.0/v3.0.0"; exit 1; }
```

Si `$SRC` es un checkout de git y falta la línea base, la salida es `git -C "$SRC" fetch --all --tags
&& git -C "$SRC" pull --ff-only` **solo con autorización del operador**; después repite la comprobación.

## 2 · Integridad del paquete

```bash
cd "$PKG"
sha256sum -c MANIFIESTO_LANDING_V2.sha256
```

Todos los archivos deben salir `OK`. Si alguno falla, detente y reporta la transferencia.

## 3 · Respaldo obligatorio (antes de tocar nada)

```bash
export BACKUP_DIR="/root/backups/didaktikos_v31_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

# Base de datos
docker exec "$DB_CONTAINER" \
  mariadb-dump -u root -p"$DB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador \
  > "$BACKUP_DIR/simulador_pre_v31.sql"

# Fuente clara y publicación actual
tar --exclude='node_modules' --exclude='.git' -czf "$BACKUP_DIR/source_pre_v31.tar.gz" \
  -C "$(dirname "$SRC")" "$(basename "$SRC")"
tar --exclude='node_modules' -czf "$BACKUP_DIR/publish_pre_v31.tar.gz" \
  -C "$(dirname "$PUB")" "$(basename "$PUB")" 2>/dev/null || true

# Configuración de Nginx
cp -a /etc/nginx/sites-enabled "$BACKUP_DIR/nginx-sites-enabled" 2>/dev/null || true
ls -lh "$BACKUP_DIR"
```

No avances si el respaldo de MariaDB está vacío o el archivo de fuente no se creó.

## 4 · Copiar los archivos a la fuente clara

```bash
umask 022
rsync -rlt --itemize-changes "$PKG/sitio/" "$SRC/"

# La API conserva el endurecimiento 640 superUsuario:www-data
chgrp www-data "$SRC/api/server.mjs" "$SRC/api/lib/areas-routes.mjs" 2>/dev/null || true
chmod 640 "$SRC/api/server.mjs" "$SRC/api/lib/areas-routes.mjs" 2>/dev/null || true
```

> **No uses `rsync -a` sobre `$SRC`:** reescribiría permisos y dueño de los directorios existentes y
> podría relajar el endurecimiento de `api/` (`750` `superUsuario:www-data`) y `api/server.mjs` (`640`).
> `-rlt` conserva los permisos de lo que ya existe y crea lo nuevo con el umask del operador.

Verifica que existen y están actualizados:

```bash
cd "$SRC"
for f in index.html electromovilidad.html robotica-movil.html iot.html diseno-3d.html emprendimiento.html \
         hexapodo/dist/index.html site/css/home.css site/js/site-i18n.js \
         web/vendor/didaktikos/css/didaktikos-fonts.css \
         "BDD Design/13_migracion_areas_landing.sql" api/lib/areas-routes.mjs; do
  [ -f "$f" ] || { echo "FALTA $f"; exit 1; }
done
node tools/verify-site.mjs
```

**Puerta 1 (bloqueante):** `node tools/verify-site.mjs` debe terminar con
`Verificación estática: sin problemas.` y mostrar:
- `site-i18n: 503 claves en es/en/zh`
- `Landing v2: 5 rutas · 12 simuladores · 29 artículos · 257 reactivos; HUD coherente`

**Tests de fuente (bloqueantes):**

```bash
cd "$SRC"
node tests/battery_validation.test.mjs           # 48/48
node --test web/eprix/tests/*.test.mjs           # 15/15
( cd hexapodo && node --test ./tests/cnn.test.js ./tests/gait.test.js ./tests/io.test.js ./tests/optimizers.test.js )  # 14/14
```

## 5 · Migración 13 e interruptor de activación

```bash
cd "$SRC"
docker exec -i "$DB_CONTAINER" mariadb -u root -p"$DB_ROOT_PASSWORD" simulador \
  < "BDD Design/13_migracion_areas_landing.sql" | tee "$BACKUP_DIR/migration_13.log"
```

Verificación (debe devolver 5 áreas, `hexapodo_cnn`, la tabla de interés y la bandera):

```bash
docker exec -i "$DB_CONTAINER" mariadb -N -u root -p"$DB_ROOT_PASSWORD" simulador -e "
  SELECT slug, landing_status, landing_page, landing_order
    FROM subject_areas WHERE landing_order IS NOT NULL ORDER BY landing_order;
  SELECT sim_code, category_group, route_url FROM sim_catalog WHERE sim_code = 'hexapodo_cnn';
  SELECT flag_key, is_enabled FROM feature_flags WHERE flag_key = 'landing_multiarea';
  SHOW TABLES LIKE 'area_interest_signups';"
```

Activa la bandera si quedó en 0 (no la apagues después):

```bash
docker exec -i "$DB_CONTAINER" mariadb -u root -p"$DB_ROOT_PASSWORD" simulador -e \
  "UPDATE feature_flags SET is_enabled = 1 WHERE flag_key = 'landing_multiarea';"
```

Resultado esperado: `diseno`/`iot`/`emprendimiento` `proximamente`, `robotica` `en_desarrollo`,
`electromovilidad` `disponible`, `hexapodo_cnn` en `mobile_robotics` y bandera `1`.

## 6 · Reiniciar y activar la API

La API cambió (`api/server.mjs` y `api/lib/areas-routes.mjs`): reinicia el servicio.

```bash
[ -n "$API_UNIT" ] || API_UNIT=didaktikos-api
systemctl restart "$API_UNIT"
sleep 2
systemctl is-active "$API_UNIT"
curl -fsS http://127.0.0.1:4000/api/v1/health
curl -fsS http://127.0.0.1:4000/api/v1/areas | head -c 800; echo
```

Debe responder `200` y un JSON con **5 áreas** (`diseno-3d`, `iot`, `robotica-movil`,
`electromovilidad`, `emprendimiento`). No insertes registros de prueba en `area_interest_signups`.

## 7 · Reconstruir y publicar el cliente ofuscado (si `PUB` ≠ `SRC`)

```bash
export WORK=/opt/didaktikos-obf
export STAGE="$WORK/staging"
mkdir -p "$STAGE" "$WORK/obf-tools" "$WORK/reports"

# Espejo del sitio actualizado
rsync -a --delete \
  --exclude='.git' --exclude='node_modules' --exclude='Prompts servidor' --exclude='_backups' \
  "$SRC/" "$STAGE/"

# Conservar los bundles Vite ya ofuscados de producción (no cambiaron en esta entrega)
for b in SimuCANBus/dist/assets/simucanbus.bundle.js escaner/dist/assets/escaner.bundle.js; do
  if [ -f "$PUB/$b" ]; then cp -a "$PUB/$b" "$STAGE/$b";
  else echo "AVISO: no existe $PUB/$b; se publicará el bundle compilado de la fuente"; fi
done

# Herramienta de ofuscación en directorio aislado
cd "$WORK/obf-tools"
[ -f package.json ] || npm init -y >/dev/null
node -e "import('javascript-obfuscator').then(()=>process.exit(0)).catch(()=>process.exit(1))" \
  || npm install --no-audit --no-fund javascript-obfuscator@^4.1.1
cp -a "$PKG/ofuscacion/ofuscacion.config.mjs" "$PKG/ofuscacion/obfuscate-client.mjs" \
      "$PKG/ofuscacion/smoke-obfuscated.mjs" .

# Ofuscar scripts planos + bundle del hexápodo; animaciones wiki incluidas
node obfuscate-client.mjs --src "$SRC" --out "$STAGE" \
  --report "$WORK/reports/obfuscation-report.json" --include-wiki-anims --apply
node smoke-obfuscated.mjs --dir "$STAGE"
```

**Puerta 2 (bloqueante):** `smoke-obfuscated.mjs` → `4/4 OK`; sin `eval()` ni `new Function()` en el
JS cliente; `api/` de staging idéntico a `$SRC/api/` (`diff -rq "$SRC/api" "$STAGE/api"`).

```bash
# Publicación (con respaldo ya tomado en §3)
rsync -a --delete --delay-updates "$STAGE/" "$PUB/"
node "$PKG/ofuscacion/smoke-obfuscated.mjs" --dir "$PUB"
```

Si `PUB == SRC`, salta este bloque y continúa en §8; la copia de §4 ya está en producción.

## 8 · Verificación en producción

```bash
# Landing nueva y secciones
curl -fsSL https://www.didaktikos.com.mx/ | grep -q 'id="aprender-robotica-movil"' && echo "landing v2 OK"
curl -fsSL https://www.didaktikos.com.mx/ | grep -q 'id="emprender"' && echo "sección Emprender OK"

# API pública
curl -fsS https://www.didaktikos.com.mx/api/v1/areas | head -c 800; echo

# Activos nuevos
for u in /web/vendor/didaktikos/fonts/bruno-ace-400-latin.woff2 \
         /site/media/og/didaktikos-og.png \
         /escaner/dist/index.html /hexapodo/dist/index.html /robotica-movil.html; do
  printf '%s  ' "$(curl -s -o /dev/null -w '%{http_code}' "https://www.didaktikos.com.mx$u")"; echo "$u"
done

# CSP intacta
curl -sI https://www.didaktikos.com.mx/ | grep -i '^content-security-policy:'

# Superficies internas bloqueadas (esperado 403, o 404 si no existe)
for u in '/Conocimiento%20acumulado/Conocimiento_acumulado.md' \
         '/BDD%20Design/13_migracion_areas_landing.sql' \
         '/api/server.mjs' '/tools/verify-site.mjs' '/eval/data/bank.js' \
         '/SimuCANBus/src/App.tsx' '/escaner/src/main.tsx' '/Prompts%20servidor/' '/docs/'; do
  printf '%s  ' "$(curl -s -o /dev/null -w '%{http_code}' "https://www.didaktikos.com.mx$u")"; echo "$u"
done

sudo nginx -t
```

No debe aparecer ningún `200` en las rutas internas. Si aparece, **detente, corrige Nginx o retira la
carpeta del espejo** antes de continuar.

**Revisión manual (navegador, con DevTools abierto):**
- `/` muestra las cinco secciones «Aprender Diseño 3D», «Aprender IoT», «Aprender Robótica Móvil»,
  «Aprender Electromovilidad» y «Emprender», la barra de rutas y el HUD `5 / 12 / 29 / 257 / 3`.
- La imagen del hexápodo carga al hacer *scroll*; consola sin errores ni violaciones CSP.
- Los 5 chips de rutas llevan a su sección; cambiar a EN/中文 no deja textos en español.
- `/robotica-movil.html` enlaza al simulador con sesión; `/electromovilidad.html` conserva la landing
  anterior; `/hub.html` sigue mostrando los 12 simuladores.
- Tema claro y los 5 temas funcionan; la barra de rutas es `sticky` y no tapa la topbar.

## 9 · Rollback (si algo falla)

```bash
# 1) Apagar la bandera (oculta el registro de interés; la API cae al catálogo estático)
docker exec -i "$DB_CONTAINER" mariadb -u root -p"$DB_ROOT_PASSWORD" simulador -e \
  "UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'landing_multiarea';"

# 2) Restaurar fuente clara y publicación
tar -xzf "$BACKUP_DIR/source_pre_v31.tar.gz" -C "$(dirname "$SRC")"
tar -xzf "$BACKUP_DIR/publish_pre_v31.tar.gz" -C "$(dirname "$PUB")"

# 3) Si la migración 13 causó algún problema (no destructiva: se puede dejar aplicada)
#    restaurar MariaDB solo si el operador lo autoriza:
#    docker exec -i "$DB_CONTAINER" mariadb -u root -p"$DB_ROOT_PASSWORD" simulador < "$BACKUP_DIR/simulador_pre_v31.sql"

systemctl restart "$API_UNIT"
systemctl reload nginx
```

La migración `13` es aditiva: un rollback de código puede dejar sus tablas/columnas sin acción
destructiva. No borres tablas ni revoques permisos.

## 10 · Informe final que debes entregar

1. `SRC`, `PUB`, `DB_CONTAINER`, `API_UNIT` detectados y ruta/`ls -lh` del respaldo.
2. Salida literal de `verify-site.mjs` (503 claves, 534 usadas, 24 páginas, `Landing v2 OK`,
   `0` problemas) y de los 3 tests de fuente.
3. Salida de `sha256sum -c MANIFIESTO_LANDING_V2.sha256`.
4. Resultado de la migración 13 y de las 4 consultas de verificación; bandera encendida.
5. Resultado de `smoke-obfuscated.mjs` en staging y en producción.
6. Códigos HTTP de la landing, activos nuevos, API `/api/v1/areas` y de las 9 rutas internas
   (deben ser 403/404).
7. Cabecera CSP capturada.
8. Cualquier hallazgo nuevo para `fallas_y_soluciones.md` (ID `FS-###`) y qué se cambió en
   `Conocimiento_acumulado.md`/`logica.md` si hubo diferencias.

**No des la tarea por terminada si alguna puerta falla.**
````
