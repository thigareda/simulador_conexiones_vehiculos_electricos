# PROMPT · Despliegue v3.2.0, Wiki Robótica (41 artículos), Servicios y Base de Datos · Didaktikos®

> **Versión:** 1.0 · **Fecha:** 2026-12-27
> **Ejecutar en:** sesión SSH o Remote SSH dentro del servidor Linux de producción (`https://www.didaktikos.com.mx`).
> **Paquete autocontenido:** `Prompts servidor/` (copia completa en `/var/www/simulador/Prompts servidor/` o donde corresponda). Debe incluir `sitio/`, `ofuscacion/`, `nginx/`, `capturas/` y el nuevo `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`.
> **Alcance:** v3.1.0 → v3.2.0 · 12 artículos nuevos `f30`–`f41` (41 en total) · ruta `robotica-movil.html` · `wiki/index.html` · `wiki/wiki-data.js` · migración `12_migracion_wiki_v3.sql` regenerada · auditoría de servicios/API · publicación ofuscada · verificación productiva.
> **No es alcance:** crear tablas o columnas nuevas, modificar `courses`/`course_modules`, cambiar `subject_areas.landing_status`, crear un microservicio para contenido estático, desplegar `Conocimiento acumulado/` o `BDD Design/`.

## Copia y pega el bloque siguiente en Antigravity (conectado al servidor)

````markdown
Actúa como **Ingeniero Principal SRE / DevOps y Guardián de Seguridad** de **Didaktikos®** (`https://www.didaktikos.com.mx`).
Estás operando directamente dentro del servidor Linux de producción. Tu misión es desplegar la versión **Didaktikos v3.2.0** desde el paquete autocontenido `Prompts servidor/`, con **cero tiempo fuera de servicio**, respaldos verificados antes de tocar cualquier byte y cumplimiento estricto de `GEMINI.md`.

Esta entrega integra:
1. la ruta pública **Robótica Móvil** con 12 módulos y 60 h;
2. **12 artículos nuevos** de wiki, `f30`–`f41`, para un total de **41**;
3. `wiki/wiki-data.js`, `wiki/wiki.js`, `wiki/index.html`, `site/js/site-i18n.js`, `site/css/home.css`, `robotica-movil.html` e `index.html` actualizados;
4. la migración **`BDD Design/12_migracion_wiki_v3.sql`** regenerada con 41 artículos;
5. la verificación de que el **servicio API existente** y la **base de datos MariaDB** soportan la ampliación.

## 0 · Reglas inquebrantables

1. **Separación de planos (`FS-014`, `FS-017`):**
   - `$SRC` (`/var/www/simulador`) conserva el código claro para `didaktikos-api.service` (`127.0.0.1:4000`), `tools/verify-site.mjs` y las pruebas.
   - `$WORK` (`/opt/didaktikos-obf`) es el directorio aislado de staging y `javascript-obfuscator`.
   - `$PUB` (`/var/www/didaktikos-prod`) es la raíz pública servida por Nginx con el JS de cliente ofuscado.
   - **Nunca** ofusques in-place dentro de `$SRC`.
2. **Protección legal `DRL-1.0`:**
   - En `$PUB` solo pueden existir `hexapodo/dist/`, `hexapodo/media/` y `hexapodo/LICENSE.md` del simulador. Prohibido publicar `hexapodo/src/`, `hexapodo/tests/`, `hexapodo/tools/`, `Prompts servidor/`, `Conocimiento acumulado/`, `BDD Design/`, `.agents/`, `tools/`, `tests/`, `wiki/tools/`, `api/` o `GEMINI.md`.
   - Nginx debe responder `403` a esas rutas internas.
3. **Trampa de herencia `add_header` (`FS-017`):**
   - Si editas Nginx, no pongas `add_header` sueltos que borren la `Content-Security-Policy` del bloque `server {}`. Usa `return 403;` puro o replica el snippet completo de cabeceras.
4. **Credenciales y cero secretos (`FS-001`, `GEMINI.md` §3):**
   - Toma las credenciales de MariaDB en memoria desde `/etc/didaktikos/api.env` o variables de sesión. No imprimas `DB_PASSWORD` ni `DB_ROOT_PASSWORD` en consola, logs o archivos.
   - No modifiques `/etc/didaktikos/api.env` ni `api/.env`.
5. **Permisos del API:**
   - Captura dueño/modo de `api/server.mjs` antes de sincronizar y reafírmalos después sobre `api/server.mjs` y `api/lib/*.mjs` (`640`, grupo `www-data` o el usuario real de la unidad).
   - Usa `rsync -rlt` (nunca `rsync -a` desde el paquete) al actualizar `$SRC`.
6. **Servicios: principio de necesidad demostrada:**
   - **No crees un servicio nuevo por reflejo.**
   - El servicio `didaktikos-api.service` ya existe y el paquete no debe requerir un proceso adicional para servir el wiki público: la página del wiki usa `wiki-data.js` embebido y las rutas `GET /api/v1/wiki/articles` y `GET /api/v1/wiki/articles/fNN` ya aceptan dos dígitos.
   - Solo modifica `api/server.mjs` o crea una unidad systemd si la auditoría de P1/P5 demuestra que la ruta nueva no queda cubierta. En ese caso, hazlo de forma aditiva y documenta el motivo, el unit file, el puerto, el health check y el rollback.
7. **Base de datos: aditiva e idempotente:**
   - La única migración de este alcance es `BDD Design/12_migracion_wiki_v3.sql` regenerada con 41 artículos.
   - **No** crees tablas/columnas nuevas, **no** modifiques `courses`, `course_modules`, `subject_areas.landing_status` ni `feature_flags`. Si el paquete incluye además una migración `14_...`, **no la apliques** salvo instrucción expresa y manifiesto que la declare; no la inventes.
   - Aplica con cuenta administrativa; no uses `--apply` del sincronizador de cliente.
8. **Puertas reales (`FS-012`, `FS-033`):**
   - No uses `tools/browser-test.mjs` como puerta bloqueante.
   - Las puertas son: (a) verificador de manifiesto conforme a `FS-036` (hashes exactos o solo LF/CRLF; `REAL_DIFF=0`), (b) `verify-site.mjs` en `$SRC` con 0 problemas, (c) pruebas físicas/CNN `48/48`, `15/15`, `14/14`, (d) migración/API con 41 artículos, (e) `smoke-obfuscated.mjs` `5/5`, (f) auditoría HTTP/CSP/403.
9. **Sin despliegue parcial:** si una puerta falla, restaura con el rollback de P11 y no dejes producción en un estado intermedio.

---

## P0 · Actualización del repositorio (si el paquete llega por Git)

El autor hará `git push` del paquete. En el servidor, actualiza como `superUsuario` y **nunca** con `sudo git` (`FS-039`):

```bash
set -euo pipefail
SRC=""
for d in /var/www/simulador /var/www/didaktikos; do
  if [ -d "$d/.git" ]; then SRC="$d"; break; fi
done
[ -n "$SRC" ] || { echo "ABORT: no se encontró el repositorio Git del sitio"; exit 1; }
cd "$SRC"
git status --short --branch
git pull --ff-only origin main
git log -1 --oneline
```

Si `git status` muestra cambios locales ajenos o commits locales no empujados, **detente y repórtalos**; no hagas `reset`, `checkout` ni `push`. Si el paquete se subió por `scp`/`rsync` en lugar de Git, omite solo el `git pull` y valida su presencia en P1. No uses `sudo git`.

---

## P1 · Descubrimiento y pre-vuelo (solo lectura)

```bash
set -euo pipefail

# 1. Localizar fuente clara ($SRC), paquete ($PKG) y publicación ($PUB)
if   [ -d "/var/www/simulador/Prompts servidor/sitio" ]; then SRC="/var/www/simulador"
elif [ -d "/var/www/didaktikos/Prompts servidor/sitio" ]; then SRC="/var/www/didaktikos"
elif [ -d "$(pwd)/Prompts servidor/sitio" ]; then SRC="$(pwd)"
elif [ -d "$(pwd)/sitio" ] && [ -f "$(pwd)/MANIFIESTO_ROBOTICA_WIKI_V32.sha256" ]; then SRC="$(cd .. && pwd)"
else echo "ABORT: No se encontró 'Prompts servidor/sitio'."; exit 1; fi

PKG="$SRC/Prompts servidor"

NGX_CONF=$(grep -rlE 'didaktikos\.com\.mx' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null | head -n1 || true)
[ -n "$NGX_CONF" ] || NGX_CONF=$(ls /etc/nginx/sites-enabled/* 2>/dev/null | head -n1 || true)
NGX_ROOT=$(grep -E '^[[:space:]]*root[[:space:]]+' "$NGX_CONF" 2>/dev/null | head -n1 | awk '{print $2}' | tr -d ';' || true)
PUB="${NGX_ROOT:-/var/www/didaktikos-prod}"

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

# 2. Validar que el paquete es el v3.2 y no una copia incompleta
[ -d "$PKG/sitio" ] || { echo "ABORT: Falta $PKG/sitio"; exit 1; }
[ -f "$PKG/MANIFIESTO_ROBOTICA_WIKI_V32.sha256" ] || { echo "ABORT: Falta el manifiesto v3.2"; exit 1; }
[ -d "$PUB" ] || { echo "ABORT: No existe PUB=$PUB"; exit 1; }
[ -n "$DB_CONTAINER" ] || { echo "ABORT: Contenedor MariaDB no activo"; exit 1; }
[ -n "$API_UNIT" ] || { echo "ABORT: Servicio API systemd no detectado"; exit 1; }

# 3. Contar artículos en el paquete (deben ser 41)
PKG_WIKI=$(find "$PKG/sitio/wiki/articles" -maxdepth 1 -name '*.md' 2>/dev/null | wc -l)
[ "$PKG_WIKI" -eq 41 ] || { echo "ABORT: El paquete contiene $PKG_WIKI artículos de wiki; se esperaban 41"; exit 1; }
grep -q 'f30:' "$PKG/sitio/wiki/wiki-data.js" || { echo "ABORT: wiki-data.js del paquete no contiene f30"; exit 1; }
grep -q 'f41:' "$PKG/sitio/wiki/wiki-data.js" || { echo "ABORT: wiki-data.js del paquete no contiene f41"; exit 1; }
[ -f "$PKG/sitio/BDD Design/12_migracion_wiki_v3.sql" ] || { echo "ABORT: Falta la migración 12 regenerada"; exit 1; }
grep -q "f30" "$PKG/sitio/BDD Design/12_migracion_wiki_v3.sql" || { echo "ABORT: La migración 12 no incluye f30"; exit 1; }
grep -q 'data-stat="wiki"[^>]*>41' "$PKG/sitio/index.html" || { echo "ABORT: index.html del paquete no declara 41 artículos"; exit 1; }
grep -q 'PENDIENTE-USUARIO' "$PKG/sitio/robotica-movil.html" && { echo "ABORT: robotica-movil.html todavía contiene el marcador"; exit 1; } || true
grep -q 'wiki/index.html#f30' "$PKG/sitio/robotica-movil.html" || { echo "ABORT: robotica-movil.html no enlaza la ruta pública f30"; exit 1; }
[ -f "$PKG/sitio/site/media/wiki/hexapodo/mapa_curricular.png" ] || { echo "ABORT: Falta site/media/wiki/hexapodo/mapa_curricular.png en el paquete"; exit 1; }
grep -q 'version: "2.30"' "$PKG/sitio/Conocimiento acumulado/Conocimiento_acumulado.md" || { echo "ABORT: conocimiento del paquete no es v2.30"; exit 1; }
grep -q '## 55 · Integración de Hexpod_wiki' "$PKG/sitio/Conocimiento acumulado/Conocimiento_acumulado.md" || { echo "ABORT: paquete sin §55"; exit 1; }
grep -q 'FS-041' "$PKG/sitio/Conocimiento acumulado/fallas_y_soluciones.md" || { echo "ABORT: paquete sin FS-041"; exit 1; }
grep -q 'FS-044' "$PKG/sitio/Conocimiento acumulado/fallas_y_soluciones.md" || { echo "ABORT: paquete sin FS-044"; exit 1; }
grep -q 'articleFiles.length !== 41' "$PKG/sitio/tools/verify-site.mjs" || { echo "ABORT: verify-site del paquete no espera 41 artículos"; exit 1; }

# 4. Línea base del servidor: v3.1.0 y 29 o 41 artículos (idempotencia)
WIKI_SRC=$(find "$SRC/wiki/articles" -maxdepth 1 -name '*.md' 2>/dev/null | wc -l)
echo "Artículos en SRC antes de sincronizar: $WIKI_SRC"
[ "$WIKI_SRC" -eq 29 ] || [ "$WIKI_SRC" -eq 41 ] || { echo "ABORT: La línea base de wiki no es 29 ni 41"; exit 1; }
grep -q '^## v3\.1\.0' "$SRC/CHANGELOG.md" || grep -q '^## v3\.2\.0' "$SRC/CHANGELOG.md" \
  || { echo "ABORT: CHANGELOG no corresponde a v3.1.0/v3.2.0"; exit 1; }

# 5. Migración 13 y estado de áreas (debe estar aplicada)
docker exec -e MYSQL_PWD="${DB_ADMIN_PASS:-}" "$DB_CONTAINER" mariadb -u "${DB_ADMIN_USER:-root}" -N -e "
  SELECT COUNT(*) FROM simulador.subject_areas WHERE landing_order IS NOT NULL;
  SELECT COUNT(*) FROM simulador.sim_catalog WHERE sim_code='hexapodo_cnn';
  SELECT is_enabled FROM simulador.feature_flags WHERE flag_key='landing_multiarea';" 2>/dev/null \
  || echo "AVISO: no se pudo consultar la BD sin credenciales de administrador; se verificará en P6."

# 6. Contrato de API que ya debe existir
grep -Fq 'f\d{2}' "$SRC/api/server.mjs" \
  && echo "  OK  API: ruta fNN soporta f30–f41" \
  || { echo "AVISO: revisar la ruta de wiki en api/server.mjs; puede requerir parche de servicio en P7"; }
```

**Puerta 1 (bloqueante):** `$PKG` contiene 41 artículos, migración 12 con `f30`–`f41`, `wiki-data.js` con ambos extremos e `index.html` con HUD 41. Si no, aborta antes de tocar producción.

---

## P2 · Verificación criptográfica del paquete (FS-036)

```bash
cd "$PKG"
node - <<'NODE'
const fs = require("fs"), crypto = require("crypto"), path = require("path");
const root = process.cwd();
const lines = fs.readFileSync("MANIFIESTO_ROBOTICA_WIKI_V32.sha256", "utf8").split(/\r?\n/).filter(Boolean);
let exact = 0, lfOnly = 0, crlfOnly = 0, real = 0;
const hash = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
for (const line of lines) {
  const m = line.match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
  if (!m) { console.log("BAD_LINE", line); real++; continue; }
  const expected = m[1].toLowerCase(), rel = m[2].trim(), file = path.join(root, rel);
  if (!fs.existsSync(file)) { console.log("MISSING", rel); real++; continue; }
  const buf = fs.readFileSync(file);
  if (hash(buf) === expected) { exact++; continue; }
  const s = buf.toString("latin1");
  if (hash(Buffer.from(s.replace(/\r\n/g, "\n"), "latin1")) === expected) { lfOnly++; continue; }
  if (hash(Buffer.from(s.replace(/\r?\n/g, "\r\n"), "latin1")) === expected) { crlfOnly++; continue; }
  console.log("REAL_DIFF", rel); real++;
}
console.log(`EXACT=${exact} LF_ONLY=${lfOnly} CRLF_ONLY=${crlfOnly} REAL_DIFF=${real}`);
if (real) process.exit(1);
NODE
```

**Puerta 2 (bloqueante):** `REAL_DIFF=0`. Se admiten hashes exactos o diferencias exclusivas de fin de línea (`LF_ONLY`/`CRLF_ONLY`, `FS-036`); cualquier otro `REAL_DIFF` aborta antes de respaldar o copiar. El manifiesto debe cubrir `sitio/` (41 artículos, `wiki-data.js`, migración 12, imágenes y conocimiento 2.30), `ofuscacion/`, `nginx/`, `capturas/` y el prompt único. No uses el antiguo manifiesto v3.1; fue retirado.

---

## P3 · Respaldo atómico

```bash
export TS="$(date +%Y%m%d_%H%M%S)"
export BACKUP_DIR="/root/backups/didaktikos_v32_${TS}"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

# Credenciales administrativas de MariaDB, en memoria
if [ -z "${DB_ADMIN_PASS:-}" ] && [ -f "$API_ENV_FILE" ]; then
  DB_ADMIN_USER=$(grep -E '^DB_USER=' "$API_ENV_FILE" | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
  DB_ADMIN_PASS=$(grep -E '^DB_PASSWORD=' "$API_ENV_FILE" | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
fi
: "${DB_ADMIN_USER:=superUsuario}"
[ -n "${DB_ADMIN_PASS:-}" ] || { echo "ABORT: Exporta DB_ADMIN_USER y DB_ADMIN_PASS en la sesión"; exit 1; }

# 1. Dump consistente de MariaDB
docker exec -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb-dump -u "$DB_ADMIN_USER" --single-transaction --routines --triggers --default-character-set=utf8mb4 simulador \
  > "$BACKUP_DIR/simulador_pre_v32.sql"
[ -s "$BACKUP_DIR/simulador_pre_v32.sql" ] || { echo "ABORT: Dump SQL vacío"; exit 1; }

# 2. Respaldo de SRC, PUB, Nginx y, si existe, staging
tar --exclude='node_modules' --exclude='.git' --exclude='Prompts servidor' \
  -czf "$BACKUP_DIR/src_pre_v32.tar.gz" -C "$(dirname "$SRC")" "$(basename "$SRC")"
if [ "$PUB" != "$SRC" ] && [ -d "$PUB" ]; then
  tar --exclude='node_modules' -czf "$BACKUP_DIR/pub_pre_v32.tar.gz" -C "$(dirname "$PUB")" "$(basename "$PUB")"
fi
cp -a /etc/nginx/sites-available "$BACKUP_DIR/nginx-sites-available" 2>/dev/null || true
cp -a /etc/nginx/sites-enabled   "$BACKUP_DIR/nginx-sites-enabled"   2>/dev/null || true
[ -d /opt/didaktikos-obf ] && tar -czf "$BACKUP_DIR/obf_pre_v32.tar.gz" -C /opt didaktikos-obf || true
ls -lh "$BACKUP_DIR"
```

**Puerta 3:** dump no vacío, respaldo de `$SRC` y `$PUB` (si difiere), y respaldo de Nginx. Si falta alguno, no continúes.

---

## P4 · Sincronización de fuente, contrato de servicios y auditoría del API

```bash
# Preservar permisos y dueño del API antes de la sincronización
API_OWNER=$(stat -c '%U:%G' "$SRC/api/server.mjs" 2>/dev/null || echo 'root:root')
API_MODE=$(stat -c '%a' "$SRC/api/server.mjs" 2>/dev/null || echo '640')

umask 022
rsync -rlt --itemize-changes "$PKG/sitio/" "$SRC/"

# Reafirmar permisos del backend si el paquete trajo api/
if [ -f "$SRC/api/server.mjs" ]; then
  chown "$API_OWNER" "$SRC/api/server.mjs" 2>/dev/null || true
  chmod "$API_MODE"  "$SRC/api/server.mjs" 2>/dev/null || true
  find "$SRC/api/lib" -maxdepth 1 -name '*.mjs' -exec chown "$API_OWNER" {} \; -exec chmod "$API_MODE" {} \; 2>/dev/null || true
fi

# Verificar el resultado de la sincronización
WIKI_SRC_AFTER=$(find "$SRC/wiki/articles" -maxdepth 1 -name '*.md' | wc -l)
[ "$WIKI_SRC_AFTER" -eq 41 ] || { echo "ABORT: Tras sincronizar hay $WIKI_SRC_AFTER artículos, se esperaban 41"; exit 1; }
grep -q 'f30:' "$SRC/wiki/wiki-data.js"
grep -q 'f41:' "$SRC/wiki/wiki-data.js"

# Chequeo sintáctico de lo que cambió en el backend
if [ -f "$SRC/api/server.mjs" ]; then node --check "$SRC/api/server.mjs"; fi
for f in "$SRC"/api/lib/*.mjs; do [ -f "$f" ] && node --check "$f"; done

# Decisión de servicio: el API existente debe cubrir f30-f41
API_CODE_CHANGE=0
if grep -Fq 'f\d{2}' "$SRC/api/server.mjs"; then
  echo "  OK  API existente soporta fNN; no se crea ni modifica servicio."
else
  echo "AVISO: el API no declara la ruta fNN. Revisa antes de continuar."
  API_CODE_CHANGE=1
fi

# Si el paquete trajo cambios reales en api/, el servicio deberá reiniciarse en P7.
if [ -f "$PKG/sitio/api/server.mjs" ] && ! diff -q "$PKG/sitio/api/server.mjs" "$SRC/api/server.mjs" >/dev/null 2>&1; then
  API_CODE_CHANGE=1
fi

# Nginx: no se requiere bloque nuevo por contenido estático; confirmar que las rutas internas siguen protegidas
grep -nE 'Prompts servidor|BDD Design|Conocimiento acumulado|hexapodo/src|wiki/tools|Content-Security-Policy' "$NGX_CONF" || true
```

**Puerta 4:** 41 artículos en `$SRC`, `wiki-data.js` con f30/f41, sin errores de sintaxis y decisión de servicio registrada. Si `API_CODE_CHANGE=1`, el API debe pasar `node --check` y el reinicio se hará en P7. No crees un servicio nuevo si el existente ya cubre el contrato.

---

## P5 · Pruebas de regresión en fuente

```bash
cd "$SRC"

# Puerta 5A: verificador estático (debe esperar 41 artículos y HUD 41)
node tools/verify-site.mjs

# Puerta 5B: física de baterías, E-Prix y CNN del hexápodo
node tests/battery_validation.test.mjs
node --test web/eprix/tests/*.test.mjs
( cd hexapodo && node --test ./tests/cnn.test.js ./tests/gait.test.js ./tests/io.test.js ./tests/optimizers.test.js )

# Auditoría de citas: si falta el corpus junto a Simulador, el script lo informa y sale 0
node tools/audit-citations.mjs || true
```

**Puerta 5 (bloqueante):** `verify-site.mjs` con `0` problemas, `48/48` batería, `15/15` E-Prix y `14/14` hexápodo. `browser-test.mjs` no es puerta bloqueante (`FS-033`); si se ejecuta, su resultado se reporta, no detiene el despliegue.

---

## P6 · Migración MariaDB `12_migracion_wiki_v3.sql` (41 artículos)

```bash
cd "$SRC"

# 1. Aplicar la migración regenerada con 41 artículos, con cuenta administrativa
docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -u "$DB_ADMIN_USER" --default-character-set=utf8mb4 simulador \
  < "BDD Design/12_migracion_wiki_v3.sql" | tee "$BACKUP_DIR/migracion_12_v32.log"

# 2. Verificar el resultado en la base de datos
docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -t -u "$DB_ADMIN_USER" --default-character-set=utf8mb4 simulador -e "
    SELECT COUNT(*) AS wiki_articles_total FROM wiki_articles;
    SELECT COUNT(*) AS wiki_articles_f30_f41 FROM wiki_articles WHERE article_code BETWEEN 'f30' AND 'f41';
    SELECT article_code, article_number, slug, title_i18n_key, is_public, related_simulator_id
      FROM wiki_articles WHERE article_code BETWEEN 'f30' AND 'f41' ORDER BY article_code;
    SELECT COUNT(*) AS published_versions_f30_f41
      FROM wiki_articles wa
      JOIN wiki_article_versions wav ON wav.id = wa.published_version_id
      WHERE wa.article_code BETWEEN 'f30' AND 'f41' AND wav.editorial_status = 'published' AND wav.lang_code='es';
    SELECT sim_code, category_group, route_url, is_active FROM sim_catalog WHERE sim_code='hexapodo_cnn';
    SELECT slug, landing_status, landing_page FROM subject_areas WHERE slug='robotica';
    SELECT flag_key, is_enabled FROM feature_flags WHERE flag_key='landing_multiarea';"
```

**Puerta 6 (bloqueante):**
- `wiki_articles_total = 41`.
- `wiki_articles_f30_f41 = 12`.
- Las 12 versiones publicadas existen, en español y con `published_version_id` válido.
- `hexapodo_cnn` sigue activo; `subject_areas.robotica` y `landing_multiarea` no cambiaron por esta migración.
- No debe haber errores SQL ni duplicados. La migración es aditiva; no destruye f01–f29.
- **No apliques** una migración 14, 15 u otras que no estén declaradas en el manifiesto de v3.2. Si el paquete la incluye, detente y consulta; no la inventes.

### Permisos de la aplicación

```bash
APP_DB_USER=$(grep -E '^DB_USER=' "$API_ENV_FILE" 2>/dev/null | cut -d= -f2- | tr -d '"' | tr -d "'" || true)
if [ -n "$APP_DB_USER" ] && [ "$APP_DB_USER" != "$DB_ADMIN_USER" ]; then
  # El usuario de la API ya debe tener SELECT sobre wiki_articles y wiki_article_versions.
  # Si el grant falla, no lo amplíes a ciegas: revisa primero los privilegios actuales.
  docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
    mariadb -u "$DB_ADMIN_USER" simulador -e "SHOW GRANTS FOR '${APP_DB_USER}'@'%';" || true
fi
```

---

## P7 · Servicio API y verificación de contrato

```bash
# 1. Si el código o el unit cambió, reinicia; si no, no provoques reinicios innecesarios.
systemctl is-active "$API_UNIT"
if [ "${API_CODE_CHANGE:-0}" = "1" ]; then
  systemctl restart "$API_UNIT"
  sleep 2
  systemctl is-active "$API_UNIT"
  journalctl -u "$API_UNIT" -n 30 --no-pager
fi

# 2. Salud y contrato de wiki
curl -fsS http://127.0.0.1:4000/api/v1/health; echo
WIKI_JSON=$(curl -fsS http://127.0.0.1:4000/api/v1/wiki/articles)
echo "$WIKI_JSON" | node -e '
  const d = JSON.parse(require("fs").readFileSync(0,"utf8"));
  if (!d.ok || !Array.isArray(d.articles) || d.articles.length !== 41) {
    console.error("API wiki: se esperaban 41 artículos, hay", d.articles && d.articles.length); process.exit(1);
  }
  const codes = new Set(d.articles.map(a => a.article_code));
  if (!codes.has("f30") || !codes.has("f41")) { console.error("Faltan f30/f41 en API"); process.exit(1); }
  console.log("API /api/v1/wiki/articles OK:", d.articles.length, "artículos; f30 y f41 presentes");
'
curl -fsS http://127.0.0.1:4000/api/v1/wiki/articles/f30 >/dev/null
curl -fsS http://127.0.0.1:4000/api/v1/wiki/articles/f41 >/dev/null
curl -fsS http://127.0.0.1:4000/api/v1/areas >/dev/null
```

**Puerta 7:** servicio activo, `/api/v1/health` sano, `GET /api/v1/wiki/articles` devuelve 41 y `f30`/`f41` responden 200. **No se creó un servicio nuevo**: si el contrato pasó, registra `NO_NEW_SERVICE`; si no, documenta el parche aplicado y su rollback.

### Si de verdad hace falta un servicio nuevo

Solo después de demostrar que el servicio existente no cubre el contrato:

1. respalda `/etc/systemd/system`, Nginx y la fuente;
2. crea la unidad `didaktikos-<nombre>.service` con `User=` de la API, `EnvironmentFile=$API_ENV_FILE`, `ExecStart=/usr/bin/node <ruta>`, `Restart=on-failure`, `NoNewPrivileges=true` y hardening mínimo;
3. `systemctl daemon-reload && systemctl enable --now didaktikos-<nombre>.service`;
4. añade el upstream/location en Nginx **sin** `add_header` que borre CSP;
5. valida health, logs, puerto y `403` de rutas internas;
6. documenta el motivo y el rollback. No crees un proceso adicional para servir Markdown estático.

---

## P8 · Staging limpio, ofuscación y publicación

> **Higiene de `$PUB`:** excluye `api/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/`, `.agents/`, `tools/`, `tests/`, `docs/`, `GEMINI.md`, `wiki/tools/`, `SimuCANBus/src/`, `escaner/src/`, `hexapodo/src/`, `hexapodo/tests/`, `hexapodo/tools/` y `eval/data/`.

```bash
if [ "$PUB" = "$SRC" ]; then
  echo "ABORT: PUB == SRC. No se ofusca in-place; configura una publicación separada."; exit 1
fi

export WORK="/opt/didaktikos-obf"
export STAGE="$WORK/staging_v32"
mkdir -p "$STAGE" "$WORK/obf-tools" "$WORK/reports"

# 1. Espejo público limpio
rsync -a --delete --delete-excluded \
  --exclude='.git/' --exclude='.agents/' --exclude='node_modules/' \
  --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' \
  --exclude='Prompts servidor/' --exclude='tools/' --exclude='tests/' --exclude='docs/' \
  --exclude='wiki/tools/' --exclude='eval/data/' \
  --exclude='SimuCANBus/src/' --exclude='SimuCANBus/node_modules/' \
  --exclude='escaner/src/' --exclude='escaner/data/' --exclude='escaner/node_modules/' \
  --exclude='hexapodo/src/' --exclude='hexapodo/tests/' --exclude='hexapodo/tools/' \
  --exclude='hexapodo/package.json' --exclude='hexapodo/vite.config.js' --exclude='hexapodo/README.md' \
  --exclude='GEMINI.md' --exclude='conocimiento_acumulado.md' \
  "$SRC/" "$STAGE/"

# 1b. Verificar que no queden residuos internos en STAGE (FS-040)
for d in api "BDD Design" "Conocimiento acumulado" tools tests docs wiki/tools eval/data SimuCANBus/src escaner/src hexapodo/src hexapodo/tests hexapodo/tools; do
  [ -e "$STAGE/$d" ] && { echo "ABORT: residuo interno en STAGE: $d"; exit 1; }
done

# 2. Preservar bundles Vite ya ofuscados
for vb in SimuCANBus/dist/assets/simucanbus.bundle.js escaner/dist/assets/escaner.bundle.js; do
  [ -f "$PUB/$vb" ] && cp -a "$PUB/$vb" "$STAGE/$vb" && echo "Preservado: $vb"
done

# 3. Herramientas de ofuscación
cd "$WORK/obf-tools"
[ -f package.json ] || npm init -y >/dev/null
node -e "import('javascript-obfuscator').then(()=>process.exit(0)).catch(()=>process.exit(1))" \
  || npm install --no-audit --no-fund javascript-obfuscator@^4.1.1
cp -a "$PKG/ofuscacion/ofuscacion.config.mjs" "$PKG/ofuscacion/obfuscate-client.mjs" "$PKG/ofuscacion/smoke-obfuscated.mjs" .

# 4. Ofuscar scripts núcleo (wiki/wiki.js ya está en la lista) + animaciones
node obfuscate-client.mjs \
  --src "$SRC" --out "$STAGE" --include-wiki-anims \
  --report "$WORK/reports/obfuscation-v32-${TS}.json" --apply

# 5. Verificar que el payload del wiki sigue en 41 y no se ofuscó
grep -q 'f30:' "$STAGE/wiki/wiki-data.js"
grep -q 'f41:' "$STAGE/wiki/wiki-data.js"
# 6. Smoke 5/5
node smoke-obfuscated.mjs --dir "$STAGE"

# 7. Publicación atómica y smoke sobre PUB
rsync -a --delete --delay-updates "$STAGE/" "$PUB/"
node smoke-obfuscated.mjs --dir "$PUB"
```

**Puerta 8:** `wiki-data.js` en `$STAGE` y `$PUB` conserva f30–f41, `smoke-obfuscated` 5/5, y no existen `api/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/` ni `wiki/tools/` en `$PUB`.

---

## P9 · Nginx y endurecimiento

```bash
# Revisar la configuración actual; si ya bloquea las rutas internas, no la toques.
grep -nE 'Prompts servidor|BDD Design|Conocimiento acumulado|hexapodo/src|hexapodo/tests|hexapodo/tools|wiki/tools|eval/data|Content-Security-Policy' "$NGX_CONF" || true

# Si editas el vhost:
nginx -t && systemctl reload nginx
```

**Puerta 9:** `nginx -t` OK. Si no hubo cambio de configuración, no recargues. La nueva carpeta pública `site/media/wiki/hexapodo/` no requiere un `location` nuevo; debe servirse bajo la raíz pública. No agregues `add_header` que rompan CSP. El nuevo prompt y su paquete nunca deben ser accesibles desde `$PUB`.

---

## P10 · Verificación integral en producción

```bash
BASE_URL="https://www.didaktikos.com.mx"

# 1. Páginas, datos y activos nuevos (HTTP 200)
for u in / /robotica-movil.html /wiki/index.html /electromovilidad.html /hub.html \
         /wiki/wiki-data.js /wiki/wiki.js \
         /site/media/wiki/hexapodo/mapa_curricular.png \
         /api/v1/health /api/v1/areas /api/v1/wiki/articles /api/v1/wiki/articles/f30 /api/v1/wiki/articles/f41; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL$u")
  printf '  %s  %s\n' "$code" "$u"
  [ "$code" = "200" ] || { echo "FAIL: se esperaba 200 en $u"; exit 1; }
done

# 2. Conteo de artículos en la página estática y en la API
curl -fsSL "$BASE_URL/wiki/wiki-data.js" | grep -c '^  f[0-9][0-9]:' | awk '$1==41{print "  OK  41 artículos en wiki-data.js"}'
API_COUNT=$(curl -fsSL "$BASE_URL/api/v1/wiki/articles" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).articles.length))')
[ "$API_COUNT" = "41" ] || { echo "FAIL: API devolvió $API_COUNT artículos"; exit 1; }

# 3. HUD 41 y ruta pública de 12 módulos
HTML_HOME=$(curl -fsSL "$BASE_URL/")
echo "$HTML_HOME" | grep -q 'data-stat="wiki"[^>]*>41' || { echo "FAIL: HUD wiki no es 41"; exit 1; }
HTML_ROB=$(curl -fsSL "$BASE_URL/robotica-movil.html")
echo "$HTML_ROB" | grep -q 'PENDIENTE-USUARIO' && { echo "FAIL: queda el marcador en robotica-movil"; exit 1; } || true
ROB_LINKS=$(echo "$HTML_ROB" | grep -o 'wiki/index.html#f[0-9][0-9]' | sort -u | wc -l)
[ "$ROB_LINKS" -eq 12 ] || { echo "FAIL: la ruta pública no enlaza los 12 módulos ($ROB_LINKS)"; exit 1; }

# 4. CSP y contenido peligroso
curl -sI "$BASE_URL/" | grep -i '^content-security-policy:'
curl -sI "$BASE_URL/wiki/index.html" | grep -i '^content-security-policy:'
curl -fsSL "$BASE_URL/" | grep -qi 'fonts.googleapis' && { echo "FAIL: Google Fonts"; exit 1; } || echo "  OK  0 Google Fonts"
curl -fsSL "$BASE_URL/robotica-movil.html" | grep -q '<style' && { echo "FAIL: <style> inline"; exit 1; } || echo "  OK  0 <style> inline en robotica-movil"

# 5. Rutas internas y fuente DRL-1.0 bloqueadas
for u in '/hexapodo/src/main.js' '/hexapodo/tests/cnn.test.js' '/hexapodo/tools/build-bundle.mjs' \
         '/api/server.mjs' '/BDD%20Design/12_migracion_wiki_v3.sql' \
         '/Conocimiento%20acumulado/Conocimiento_acumulado.md' \
         '/Prompts%20servidor/PROMPT_EJECUCION_SERVIDOR.md' \
         '/wiki/tools/build-wiki-data.mjs' '/tools/verify-site.mjs' '/GEMINI.md'; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL$u")
  printf '  %s  %s\n' "$code" "$u"
  [ "$code" = "200" ] && { echo "SECURITY FAIL: $u expuesto"; exit 1; }
done

# 6. Servicios y base de datos
systemctl is-active "$API_UNIT"
curl -fsS "$BASE_URL/api/v1/health"; echo
docker exec -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" mariadb -N -u "$DB_ADMIN_USER" simulador -e \
  "SELECT COUNT(*) FROM wiki_articles; SELECT COUNT(*) FROM wiki_articles WHERE article_code BETWEEN 'f30' AND 'f41';"
```

**Puerta 10:** 41 artículos en estático y API, HUD 41, 12 enlaces nuevos, CSP intacta, 0 Google Fonts, 0 `<style>` inline en la ruta, 403 en rutas internas, API sana y servicio activo. Si falla, ejecuta el rollback de P11.

---

## P11 · Rollback (solo si una puerta falla)

```bash
# Restaurar base de datos desde el dump previo
docker exec -i -e MYSQL_PWD="$DB_ADMIN_PASS" "$DB_CONTAINER" \
  mariadb -u "$DB_ADMIN_USER" simulador < "$BACKUP_DIR/simulador_pre_v32.sql"

# Restaurar fuente, publicación y Nginx
tar -xzf "$BACKUP_DIR/src_pre_v32.tar.gz" -C "$(dirname "$SRC")"
[ -f "$BACKUP_DIR/pub_pre_v32.tar.gz" ] && tar -xzf "$BACKUP_DIR/pub_pre_v32.tar.gz" -C "$(dirname "$PUB")"
cp -a "$BACKUP_DIR/nginx-sites-available/." /etc/nginx/sites-available/ 2>/dev/null || true
cp -a "$BACKUP_DIR/nginx-sites-enabled/."   /etc/nginx/sites-enabled/   2>/dev/null || true

# Si se creó una unidad nueva, desactívala y retírala
# systemctl disable --now didaktikos-<nombre>.service
# rm -f /etc/systemd/system/didaktikos-<nombre>.service
# systemctl daemon-reload

systemctl restart "$API_UNIT"
nginx -t && systemctl reload nginx
```

**Puerta 11:** `$API_UNIT` activo, health OK, sitio raíz 200 y `wiki/index.html` 200. La migración 12 es aditiva; la restauración completa desde el dump es el rollback canónico. No borres artículos f01–f29 a mano.

---

## P12 · Gobernanza, servicios y reporte de cierre

1. Verifica que `$SRC/Conocimiento acumulado/` tiene los 4 archivos de la corrida local (versión 2.30, §55, FS-041…FS-044) y que `Prompts servidor/MANIFIESTO_ROBOTICA_WIKI_V32.sha256` cubre la copia.
2. Si el servidor descubre una particularidad Linux/Nginx/MariaDB/servicio no prevista, regístrala como `FS-045+` en `$SRC/Conocimiento acumulado/fallas_y_soluciones.md` y añade la nota de ejecución productiva en `$SRC/Conocimiento acumulado/Conocimiento_acumulado.md` (§55.x), manteniendo paridad entre los 4 archivos. **No publiques esa carpeta.**
3. Reporta:
   - resultado del verificador de manifiesto (EXACT/LF_ONLY/CRLF_ONLY/REAL_DIFF=0);
   - `verify-site.mjs`, física `48/48`, E-Prix `15/15`, hexápodo `14/14`;
   - 41 artículos en `$SRC`, `wiki-data.js` y API;
   - `f30`–`f41` en DB con sus versiones publicadas;
   - decisión de servicio: `NO_NEW_SERVICE` o detalle del parche/unidad creada;
   - migración 12 aplicada; ninguna otra migración;
   - ofuscación `33` núcleo + `22` animaciones y `smoke` `5/5`;
   - verificación HTTP, CSP y `403`;
   - rollback ejecutado, si aplica;
   - pendientes (por ejemplo, `Prompts servidor` fuera de `$PUB`, o `browser-test` no ejecutado).
4. **No** publiques `api/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/`, `wiki/tools/`, `.agents/`, `tools/`, `tests/`, `GEMINI.md` ni `docs/` en `$PUB`.
````

---

## Notas de coordinación con el prompt local

- El prompt local debe preparar el paquete con **41 artículos** en `sitio/wiki/articles/`, `wiki/wiki-data.js` con **41**, migración 12 regenerada con **41**, y `index.html` con HUD `41`.
- El prompt local debe generar `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`; este prompt de servidor lo consume.
- El prompt local **no** aplica la migración ni ejecuta este prompt. La ejecución de este prompt es el paso productivo posterior.
- El servicio `didaktikos-api.service` se reutiliza; solo se modifica si la auditoría demuestra que la ruta `f\d{2}` no cubre `f30`–`f41`. En el estado actual del código, sí la cubre.
