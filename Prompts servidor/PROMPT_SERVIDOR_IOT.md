# PROMPT · Despliegue IoT v3.3.0, Wiki (51 artículos), Laboratorio y Compilador Sandbox · Didaktikos®

> **Versión:** 1.0 · **Fecha:** 2026-12-29
> **Ejecutar en:** sesión SSH / Remote SSH dentro del servidor Linux de producción (`https://www.didaktikos.com.mx`).
> **Paquete autocontenido:** `Prompts servidor/` (`sitio/`, `ofuscacion/`, `servidor/`, `nginx/`, `MANIFIESTO_IOT.sha256`).
> **Alcance:** v3.2.0 → v3.3.0 · 10 artículos nuevos `f42`–`f51` (51 total) · `IoT/lab.html` (Arduino + Python + Tres Tanques + Multi-Sensor) · `api/lib/iot-routes.mjs` (`POST /api/v1/iot/compile-verify`) · `BDD Design/14_migracion_iot.sql` · `12_migracion_wiki_v3.sql` (51 artículos) · ofuscación Frente 8 (`$SRC` → `$WORK` → `$PUB`) · verificación productiva.

````markdown
Actúa como **Ingeniero Principal SRE / DevOps y Guardián de Seguridad** de **Didaktikos®**.
Despliega **Didaktikos v3.3.0 (Módulo IoT y Sistemas Programables)** desde `Prompts servidor/` con cero tiempo fuera de servicio y cumplimiento estricto de `GEMINI.md`.

## Reglas Inquebrantables
1. `$SRC` (`/var/www/simulador`) conserva fuente clara. `$WORK` (`/opt/didaktikos-obf`) ejecuta `javascript-obfuscator`. `$PUB` (`/var/www/didaktikos-prod`) publica solo cliente ofuscado. Nunca ofuscar in-place en `$SRC`.
2. Nunca exponer `Prompts servidor/`, `Conocimiento acumulado/`, `BDD Design/`, `api/`, `tools/`, `tests/`, `wiki/tools/`, `.agents/`, `*.md`, `*.sql`, `*.py`, `*.mjs` en `$PUB` (`403` en Nginx sin `add_header` sueltos, `FS-017`).
3. Credenciales MariaDB solo en memoria desde `/etc/didaktikos/api.env`; jamás imprimir secretos.
4. Ejecutar Git como `superUsuario`, nunca `sudo git` (`FS-039`). Usar `rsync -rlt` hacia `$SRC` y reafirmar modo `640` en `api/server.mjs` y `api/lib/*.mjs`.

## P0–P2 · Pre-vuelo y Verificación SHA-256 (`FS-036`)
```bash
set -euo pipefail
SRC="/var/www/simulador"
PKG="$SRC/Prompts servidor"
WORK="/opt/didaktikos-obf"
PUB="/var/www/didaktikos-prod"
cd "$PKG"
sha256sum -c MANIFIESTO_IOT.sha256
```
(Si difiere únicamente por CRLF/LF, normaliza antes de abortar; `REAL_DIFF` debe ser `0`.)

## P3 · Respaldo Atómico
```bash
TS="$(date +%Y%m%d_%H%M%S)"
BACKUP="/root/backups/didaktikos_iot_v33_${TS}"
mkdir -p "$BACKUP" && chmod 700 "$BACKUP"
DB_CONTAINER="$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador' | head -n1)"
docker exec "$DB_CONTAINER" sh -c 'mariadb-dump -uroot -p"$MARIADB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador' > "$BACKUP/simulador_pre_v33.sql"
tar -czf "$BACKUP/pub_pre_v33.tgz" -C "$PUB" .
```

## P4 · Provisión del Compilador y Sandbox (`g++`, `python3`, `arduino-cli`)
```bash
bash "$PKG/servidor/provision-iot-sandbox.sh"
```

## P5 · Sincronización hacia `$SRC` y Permisos
```bash
rsync -rlt "$PKG/sitio/" "$SRC/"
chown root:www-data "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
chmod 640 "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
```

## P6 · Migraciones Idempotentes MariaDB y Reinicio API
```bash
docker exec -i "$DB_CONTAINER" sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" simulador' < "$SRC/BDD Design/12_migracion_wiki_v3.sql"
docker exec -i "$DB_CONTAINER" sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" simulador' < "$SRC/BDD Design/14_migracion_iot.sql"
systemctl restart didaktikos-api.service
systemctl is-active didaktikos-api.service
```

## P7 · Ofuscación Aislada (Frente 8 · IoT + Animaciones Wiki)
```bash
cd "$WORK/obf-tools"
node obfuscate-client.mjs   --src "$SRC"   --out "$WORK/staging"   --include-wiki-anims   --apply   --report "$WORK/reports/obf_v33.json"
node "$SRC/tools/ofuscacion/smoke-obfuscated.mjs" --dir "$WORK/staging"
```

## P8 · Publicación Atómica hacia `$PUB`
```bash
rsync -rlt --no-o --no-g --delete --delay-updates   --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/'   --exclude='Prompts servidor/' --exclude='.agents/' --exclude='tools/' --exclude='tests/'   --exclude='wiki/tools/' --exclude='hexapodo/src/' --exclude='hexapodo/tests/'   --exclude='hexapodo/tools/' --exclude='eval/data/' --exclude='*.md'   --exclude='*.sql' --exclude='*.py' --exclude='*.mjs'   "$WORK/staging/" "$PUB/"
nginx -t && systemctl reload nginx
```

## P9–P10 · Puertas Bloqueantes
```bash
cd "$SRC"
node tools/verify-site.mjs
node --test tests/iot_validation.test.mjs
node tests/battery_validation.test.mjs
node --test web/eprix/tests/*.test.mjs
curl -fsSI https://www.didaktikos.com.mx/iot.html | grep -iE 'HTTP/|content-security-policy'
curl -fsSI https://www.didaktikos.com.mx/IoT/lab.html | head -n1
curl -s -o /dev/null -w "%{http_code}
" https://www.didaktikos.com.mx/Prompts%20servidor/PROMPT_SERVIDOR_IOT.md
```
Criterios: `verify-site` = `0` problemas, `iot_validation` = `5/5`, `battery` = `48/48`, `eprix` = `15/15`, `smoke` = `5/5`, `iot.html` = `200` con CSP intacta, ruta interna = `403`.

## P11 · Rollback Inmediato
Si falla cualquier puerta:
```bash
tar -xzf "$BACKUP/pub_pre_v33.tgz" -C "$PUB"
docker exec -i "$DB_CONTAINER" sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" simulador' < "$BACKUP/simulador_pre_v33.sql"
systemctl restart didaktikos-api.service
systemctl reload nginx
```
````
