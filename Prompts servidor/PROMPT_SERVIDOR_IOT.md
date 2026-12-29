# PROMPT · Despliegue IoT v3.3.0, Wiki (51 artículos), Laboratorio y Compilador Sandbox · Didaktikos®

> **Versión:** 1.1 (adecuada en servidor tras análisis de factibilidad) · **Fecha:** 2026-12-29
> **Ejecutar en:** sesión SSH / Remote SSH dentro del servidor Linux de producción (`https://www.didaktikos.com.mx`).
> **Paquete autocontenido:** `Prompts servidor/` (`sitio/`, `ofuscacion/`, `servidor/`, `nginx/`, `MANIFIESTO_IOT.sha256`).
> **Alcance:** v3.2.0 → v3.3.0 · 10 artículos nuevos `f42`–`f51` (51 total) · `IoT/lab.html` (Arduino + Python + Tres Tanques + Multi-Sensor) · `api/lib/iot-routes.mjs` (`POST /api/v1/iot/compile-verify`) · `BDD Design/14_migracion_iot.sql` · `12_migracion_wiki_v3.sql` (51 artículos) · ofuscación Frente 8 (`$SRC` → `$WORK` → `$PUB`) · verificación productiva.

## Análisis de factibilidad (29-12-2026, servidor productivo)

| Paso v1.0 | Hallazgo en servidor | Adecuación v1.1 |
|---|---|---|
| P2 manifiesto | `sha256sum -c` estricto: `39 FAILED` | Solo CRLF/LF (`EXACT=214`, `CRLF_ONLY=39`, `REAL_DIFF=0`, `FS-036`) → continuar |
| P3 respaldo | `-p"$MARIADB_ROOT_PASSWORD"` deja el secreto en la línea de comandos del contenedor; `/root/backups` exige `sudo`; no respaldaba `$SRC`, Nginx ni `$WORK` | `MYSQL_PWD` interno (`FS-045`), `sudo tee`, más `src`, `nginx` y bundles Vite |
| P4 sandbox | `g++ 15.2` y `python3 3.14` ya presentes; `arduino-cli` se instala con `curl … master/install.sh \| sh` como `root` (cadena de suministro sin fijar), `iot-routes.mjs` solo lo **detecta** (etiqueta del motor, no compila con él) y el servicio corre como `www-data` con `ProtectHome=true` (el core `arduino:avr` de `/root/.arduino15` sería inaccesible) | Solo verificar `g++`/`python3`; `arduino-cli` **diferido** (opcional, sin impacto funcional) |
| P5 sincronización | `git pull` (`2eadac0`) ya dejó `sitio/` idéntico a `$SRC` (`0` diferencias); `chown root:` repetiría `FS-039` (archivos `root` rompen `git pull`) | `rsync` idempotente; `chown superUsuario:www-data` + `chmod 640` |
| Puertas | Se ejecutaban **después** de publicar | Puertas de fuente **antes** de BD y publicación |
| P6 migraciones | Mismo problema de secreto en CLI; el API activo (desde 28-12) no tiene la ruta IoT | `MYSQL_PWD`; reinicio obligatorio + sonda local `compile-verify` (`401/403`, no `404`) |
| P7 ofuscación | **Bloqueante:** `$WORK/obf-tools/ofuscacion.config.mjs` desactualizado (sin `IoT/iot-lab.js`, `IoT/iot-physics.js` ni 3 animaciones IoT → se publicarían en claro); `$WORK/staging` es un staging viejo (28-12 19:38) y el script solo escribe los JS ofuscados, no construye el espejo | Copiar config vigente; staging nuevo `staging_v33` con `rsync -a --delete --delete-excluded` (`FS-040`) + bundles Vite ofuscados de `vite-builds/` (`FS-012`) |
| P8 publicación | `--delete` sin `--delete-excluded`; `$PUB` conserva `64` `.md` heredados (p. ej. `eval/BANCO_PREGUNTAS.md`, `wiki/_backup_pre_v3/`) bloqueados solo por Nginx; `--exclude='*.md'` borraría `hexapodo/LICENSE.md` (servido por `location =`, `FS-037`) | `--delete-excluded` + `--include='LICENSE.md'` + auditoría de residuos y `smoke` sobre `$PUB` |
| Nginx | Config activa ya bloquea `api/`, `tools/`, `tests/`, `BDD Design/`, `Conocimiento acumulado/`, `Prompts servidor/`, `.agents/`, `*.md/*.mjs/*.sql/*.sh/*.py` y proxya `^~ /api/v1/` | Sin cambios (`nginx-iot-security.conf.example` queda como referencia) |
| P11 rollback | `tar -x` sobre `$PUB` no elimina archivos nuevos | Restaurar con `rsync --delete` desde snapshot extraído |

````markdown
Actúa como **Ingeniero Principal SRE / DevOps y Guardián de Seguridad** de **Didaktikos®**.
Despliega **Didaktikos v3.3.0 (Módulo IoT y Sistemas Programables)** desde `Prompts servidor/` con cero tiempo fuera de servicio y cumplimiento estricto de `GEMINI.md`.

## Reglas Inquebrantables
1. `$SRC` (`/var/www/simulador`) conserva fuente clara. `$WORK` (`/opt/didaktikos-obf`) ejecuta `javascript-obfuscator`. `$PUB` (`/var/www/didaktikos-prod`) publica solo cliente ofuscado. Nunca ofuscar in-place en `$SRC`.
2. Nunca exponer `Prompts servidor/`, `Conocimiento acumulado/`, `BDD Design/`, `api/`, `tools/`, `tests/`, `wiki/tools/`, `.agents/`, `*.md`, `*.sql`, `*.py`, `*.mjs` en `$PUB` (`403` en Nginx sin `add_header` sueltos, `FS-017`).
3. Credenciales MariaDB solo en memoria (`MYSQL_PWD` dentro del contenedor, `FS-045`); jamás imprimir secretos ni pasarlos con `-p`.
4. Ejecutar Git como `superUsuario`, nunca `sudo git` (`FS-039`). Usar `rsync -rlt` hacia `$SRC`; `api/server.mjs` y `api/lib/*.mjs` en `superUsuario:www-data` modo `640` (nunca `root:`).

## P0–P2 · Pre-vuelo y Verificación SHA-256 (`FS-036`)
```bash
set -euo pipefail
SRC="/var/www/simulador"; PKG="$SRC/Prompts servidor"; WORK="/opt/didaktikos-obf"; PUB="/var/www/didaktikos-prod"
STAGE="$WORK/staging_v33"
DB_CONTAINER="$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador' | head -n1)"
dbq(){ docker exec -i "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb -uroot simulador'; }
cd "$PKG"
# Exacto o solo CRLF/LF; REAL_DIFF debe ser 0 (python3 compara sha256 de bytes, LF y CRLF)
```

## P3 · Puertas de fuente clara (bloqueantes, antes de tocar BD o `$PUB`)
```bash
cd "$SRC"
node tools/verify-site.mjs                                  # 0 problemas
node --test tests/iot_validation.test.mjs                   # 5/5
node tests/battery_validation.test.mjs                      # 48/48
node --test web/eprix/tests/*.test.mjs                      # 15/15
node .agents/skills/ofuscate/scripts/cobertura.mjs --src .  # 0 SIN COBERTURA
```

## P4 · Respaldo Atómico
```bash
TS="$(date +%Y%m%d_%H%M%S)"; BACKUP="/root/backups/didaktikos_iot_v33_${TS}"
sudo install -d -m 700 "$BACKUP"
docker exec "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb-dump -uroot --single-transaction --routines --triggers simulador' | sudo tee "$BACKUP/simulador_pre_v33.sql" >/dev/null
sudo tar -czf "$BACKUP/pub_pre_v33.tgz" -C "$PUB" .
sudo tar -czf "$BACKUP/src_pre_v33.tgz" --exclude='./.git' --exclude='./_backups' -C "$SRC" .
sudo tar -czf "$BACKUP/nginx_pre_v33.tgz" -C /etc nginx
sudo tar -czf "$BACKUP/obf_tools_pre_v33.tgz" -C "$WORK" obf-tools/ofuscacion.config.mjs vite-builds/SimuCANBus/dist vite-builds/escaner/dist
```

## P5 · Verificación del Compilador Sandbox (`g++`, `python3`; `arduino-cli` diferido)
```bash
command -v g++ && command -v python3     # requeridos por iot-routes.mjs
# arduino-cli: OPCIONAL y DIFERIDO. No ejecutar `curl | sh` como root. Si se aprueba en el futuro:
# binario versionado + checksum, instalado para www-data, y uso real en iot-routes.mjs.
```

## P6 · Sincronización hacia `$SRC` y Permisos
```bash
rsync -rlt "$PKG/sitio/" "$SRC/"            # idempotente (ya alineado por git pull)
sudo chown superUsuario:www-data "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
chmod 640 "$SRC/api/server.mjs" "$SRC/api/lib/"*.mjs
```

## P7 · Migraciones Idempotentes MariaDB y Reinicio API
```bash
dbq < "$SRC/BDD Design/12_migracion_wiki_v3.sql"
dbq < "$SRC/BDD Design/14_migracion_iot.sql"
sudo systemctl restart didaktikos-api.service && systemctl is-active didaktikos-api.service
curl -s -o /dev/null -w '%{http_code}\n' -X POST http://127.0.0.1:4000/api/v1/iot/compile-verify   # 401/403 (≠404)
curl -s http://127.0.0.1:4000/api/v1/wiki/articles | grep -o '"article_code"' | wc -l               # 51
```

## P8 · Ofuscación Aislada (Frente 8 · IoT + Animaciones Wiki)
```bash
cp "$SRC/tools/ofuscacion/"{ofuscacion.config.mjs,obfuscate-client.mjs,smoke-obfuscated.mjs} "$WORK/obf-tools/"
rsync -a --delete --delete-excluded \
  --exclude='.git/' --exclude='_backups/' --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' \
  --exclude='Prompts servidor/' --exclude='.agents/' --exclude='tools/' --exclude='tests/' --exclude='docs/' \
  --exclude='wiki/tools/' --exclude='hexapodo/src/' --exclude='hexapodo/tests/' --exclude='hexapodo/tools/' \
  --exclude='eval/data/' --exclude='SimuCANBus/src/' --exclude='escaner/src/' --exclude='node_modules/' \
  --include='LICENSE.md' --exclude='*.md' --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' --exclude='*.sha256' \
  "$SRC/" "$STAGE/"
cp "$WORK/vite-builds/SimuCANBus/dist/assets/simucanbus.bundle.js" "$STAGE/SimuCANBus/dist/assets/"
cp "$WORK/vite-builds/escaner/dist/assets/escaner.bundle.js"       "$STAGE/escaner/dist/assets/"
cd "$WORK/obf-tools"
node obfuscate-client.mjs --src "$SRC" --out "$STAGE" --include-wiki-anims --apply --report "$WORK/reports/obfuscation-v33-${TS}.json"
node smoke-obfuscated.mjs --dir "$STAGE"                    # 5/5 OK
```

## P9 · Publicación Atómica hacia `$PUB`
```bash
rsync -rlt --no-o --no-g --delete --delete-excluded --delay-updates \
  --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' --exclude='Prompts servidor/' \
  --exclude='.agents/' --exclude='tools/' --exclude='tests/' --exclude='docs/' --exclude='wiki/tools/' \
  --exclude='hexapodo/src/' --exclude='hexapodo/tests/' --exclude='hexapodo/tools/' --exclude='eval/data/' \
  --include='LICENSE.md' --exclude='*.md' --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' \
  "$STAGE/" "$PUB/"
node "$WORK/obf-tools/smoke-obfuscated.mjs" --dir "$PUB"   # 5/5 OK
sudo nginx -t && sudo systemctl reload nginx
```

## P10 · Puertas Productivas (HTTP)
```bash
curl -fsSI https://www.didaktikos.com.mx/iot.html | grep -iE 'HTTP/|content-security-policy'
curl -fsSI https://www.didaktikos.com.mx/IoT/lab.html | head -n1
curl -s https://www.didaktikos.com.mx/IoT/iot-lab.js | head -c 120                 # banner SPDX + ofuscado
curl -s -o /dev/null -w "%{http_code}\n" "https://www.didaktikos.com.mx/Prompts%20servidor/PROMPT_SERVIDOR_IOT.md"   # 403
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://www.didaktikos.com.mx/api/v1/iot/compile-verify            # 401/403
```
Criterios: `verify-site` = `0` problemas, `iot_validation` = `5/5`, `battery` = `48/48`, `eprix` = `15/15`, `smoke` = `5/5` (staging y `$PUB`), `iot.html` = `200` con CSP intacta, rutas internas = `403`, `0` residuos internos en `$PUB`.

## P11 · Rollback Inmediato
Si falla cualquier puerta:
```bash
RB="$(mktemp -d)"; sudo tar -xzf "$BACKUP/pub_pre_v33.tgz" -C "$RB"
sudo rsync -rlt --no-o --no-g --delete "$RB/" "$PUB/"
sudo cat "$BACKUP/simulador_pre_v33.sql" | dbq
sudo systemctl restart didaktikos-api.service
sudo systemctl reload nginx
```
````
