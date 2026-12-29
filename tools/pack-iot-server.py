# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
"""
Empaqueta el despliegue autocontenido IoT v3.3.0 en `Simulador/Prompts servidor/`.
1. Limpia los artefactos y prompts previos en `Prompts servidor/`.
2. Copia `sitio/`, `ofuscacion/`, `servidor/`, `nginx/`.
3. Genera `PROMPT_SERVIDOR_IOT.md`.
4. Genera `MANIFIESTO_IOT.sha256` y verifica `REAL_DIFF=0`.
"""
import hashlib
import os
import shutil
import stat
import subprocess
from pathlib import Path

SIM_ROOT = Path(__file__).resolve().parent.parent
PKG = SIM_ROOT / "Prompts servidor"


def copy_item(rel: str, dest_root: Path):
    src = SIM_ROOT / rel
    dst = dest_root / rel
    if not src.exists():
        raise FileNotFoundError(f"Falta origen requerido: {src}")
    if src.is_dir():
        shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)


def _on_rm_error(func, path, exc_info):
    try:
        os.chmod(path, stat.S_IWRITE | stat.S_IREAD)
        func(path)
    except OSError:
        pass


def main():
    # 1. Limpiar prompts y paquetes anteriores
    if PKG.exists():
        shutil.rmtree(PKG, onexc=_on_rm_error)
        if any(PKG.iterdir()) if PKG.exists() else False:
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", str(PKG)], check=False)
    PKG.mkdir(parents=True, exist_ok=True)

    sitio = PKG / "sitio"
    obf = PKG / "ofuscacion"
    srv = PKG / "servidor"
    ngx = PKG / "nginx"
    for d in (sitio, obf, srv, ngx):
        d.mkdir(parents=True, exist_ok=True)

    # 2. Copiar archivos requeridos del sitio
    sitio_items = [
        "IoT",
        "wiki/articles",
        "wiki/animaciones",
        "wiki/index.html",
        "wiki/wiki.js",
        "wiki/wiki-data.js",
        "wiki/tools/build-wiki-data.mjs",
        "wiki/tools/sync-wiki-db.mjs",
        "site/media/wiki/iot",
        "site/js/site-i18n.js",
        "iot.html",
        "hub.html",
        "index.html",
        "api/server.mjs",
        "api/lib/iot-routes.mjs",
        "BDD Design/12_migracion_wiki_v3.sql",
        "BDD Design/14_migracion_iot.sql",
        "tests/iot_validation.test.mjs",
        "tools/verify-site.mjs",
        "tools/ofuscacion/ofuscacion.config.mjs",
        "Conocimiento acumulado/Conocimiento_acumulado.md",
        "Conocimiento acumulado/Conocimiento_acumulado_grafos.md",
        "Conocimiento acumulado/fallas_y_soluciones.md",
        "Conocimiento acumulado/logica.md",
    ]
    for item in sitio_items:
        copy_item(item, sitio)

    # 3. Herramientas de ofuscación
    for fn in ("ofuscacion.config.mjs", "obfuscate-client.mjs", "smoke-obfuscated.mjs"):
        p = SIM_ROOT / "tools" / "ofuscacion" / fn
        if p.exists():
            shutil.copy2(p, obf / fn)

    # 4. Script de provisión de compilador/sandbox en servidor Linux
    (srv / "provision-iot-sandbox.sh").write_text(
        """#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
# Provisión idempotente de g++, python3 y arduino-cli para /api/v1/iot/compile-verify
set -euo pipefail

if ! command -v g++ >/dev/null 2>&1 || ! command -v python3 >/dev/null 2>&1; then
  apt-get update -y
  apt-get install -y --no-install-recommends g++ python3 curl ca-certificates
fi

if ! command -v arduino-cli >/dev/null 2>&1; then
  curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | BINDIR=/usr/local/bin sh
fi

if command -v arduino-cli >/dev/null 2>&1; then
  arduino-cli config init --overwrite >/dev/null 2>&1 || true
  arduino-cli core update-index || true
  arduino-cli core install arduino:avr || true
fi

echo "OK: g++=$(command -v g++) python3=$(command -v python3) arduino-cli=$(command -v arduino-cli || echo opcional)"
""",
        encoding="utf-8",
    )

    # 5. Regla Nginx de bloqueo sin romper CSP (FS-017)
    (ngx / "nginx-iot-security.conf.example").write_text(
        """# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
# Incluir dentro de server { ... } SIN add_header sueltos (FS-017).
location ~* ^/(Prompts\\ servidor|Conocimiento\\ acumulado|BDD\\ Design|api|tools|tests|wiki/tools|\\.agents)(/|$) {
    return 403;
}
location ~* \\.(md|sql|sha256|env|py|mjs)$ {
    return 403;
}
location = /hexapodo/LICENSE.md {
    allow all;
}
""",
        encoding="utf-8",
    )

    # 6. Prompt maestro para ejecución directa en servidor
    (PKG / "PROMPT_SERVIDOR_IOT.md").write_text(
        """# PROMPT · Despliegue IoT v3.3.0, Wiki (51 artículos), Laboratorio y Compilador Sandbox · Didaktikos®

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
node obfuscate-client.mjs \
  --src "$SRC" \
  --out "$WORK/staging" \
  --include-wiki-anims \
  --apply \
  --report "$WORK/reports/obf_v33.json"
node "$SRC/tools/ofuscacion/smoke-obfuscated.mjs" --dir "$WORK/staging"
```

## P8 · Publicación Atómica hacia `$PUB`
```bash
rsync -rlt --no-o --no-g --delete --delay-updates \
  --exclude='api/' --exclude='BDD Design/' --exclude='Conocimiento acumulado/' \
  --exclude='Prompts servidor/' --exclude='.agents/' --exclude='tools/' --exclude='tests/' \
  --exclude='wiki/tools/' --exclude='hexapodo/src/' --exclude='hexapodo/tests/' \
  --exclude='hexapodo/tools/' --exclude='eval/data/' --exclude='*.md' \
  --exclude='*.sql' --exclude='*.py' --exclude='*.mjs' \
  "$WORK/staging/" "$PUB/"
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
curl -s -o /dev/null -w "%{http_code}\n" https://www.didaktikos.com.mx/Prompts%20servidor/PROMPT_SERVIDOR_IOT.md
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
""",
        encoding="utf-8",
    )

    # 7. Generar MANIFIESTO_IOT.sha256
    manifest_lines = []
    for f in sorted(PKG.rglob("*")):
        if f.is_file() and f.name != "MANIFIESTO_IOT.sha256":
            rel = f.relative_to(PKG).as_posix()
            digest = hashlib.sha256(f.read_bytes()).hexdigest()
            manifest_lines.append(f"{digest}  {rel}")
    manifest_path = PKG / "MANIFIESTO_IOT.sha256"
    manifest_path.write_text("\n".join(manifest_lines) + "\n", encoding="utf-8")

    # Verificar manifiesto
    exact = 0
    real_diff = 0
    for line in manifest_path.read_text(encoding="utf-8").splitlines():
        h, rel = line.split("  ", 1)
        fp = PKG / rel
        if fp.exists() and hashlib.sha256(fp.read_bytes()).hexdigest() == h:
            exact += 1
        else:
            real_diff += 1
    print(f"PAQUETE OK: {exact} archivos verificados | REAL_DIFF={real_diff}")
    assert real_diff == 0


if __name__ == "__main__":
    main()
