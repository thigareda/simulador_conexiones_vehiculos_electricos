#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
"""
Auditoría de solo lectura de mojibake UTF-8-como-Latin-1 en MariaDB 'simulador'.
Nunca recibe ni imprime contraseñas: usa docker exec con MYSQL_PWD interno del contenedor.

Uso en servidor:
  DB_CONTAINER="$(docker ps --format '{{.Names}}' | grep -Ei 'mariadb|simulador' | head -n1)"
  python3 "Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/scripts/audit-db-mojibake.py" --container "$DB_CONTAINER"

También admite probar un texto plano JSON desde la API:
  curl -s http://127.0.0.1:4000/api/v1/wiki/articles | python3 ".../audit-db-mojibake.py" --check-json-stdin
"""
import argparse
import json
import re
import subprocess
import sys

MOJIBAKE_RE = re.compile(
    r"(?:Ã[\x80-\xbf¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿]"
    r"|Â[\x80-\xbf¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿]"
    r"|â[\x80-\x9f€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ])"
)


def run_db(container: str, sql: str) -> str:
    cmd = [
        "docker", "exec", "-i", container,
        "sh", "-c",
        'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb --default-character-set=utf8mb4 --batch --raw --skip-column-names -uroot simulador',
    ]
    proc = subprocess.run(cmd, input=sql, text=True, encoding="utf-8", capture_output=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"Error mariadb (rc={proc.returncode}): {proc.stderr.strip()[:400]}")
    return proc.stdout


def audit_json_stdin() -> int:
    raw = sys.stdin.read()
    data = json.loads(raw)
    hits = []

    def walk(obj, path=""):
        if isinstance(obj, dict):
            for k, v in obj.items():
                walk(v, f"{path}.{k}" if path else str(k))
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                walk(v, f"{path}[{i}]")
        elif isinstance(obj, str):
            found = MOJIBAKE_RE.findall(obj)
            if found:
                hits.append((path, len(found), obj[:100]))

    walk(data)
    print(f"Campos JSON con posible mojibake: {len(hits)}")
    for p, n, sample in hits[:30]:
        print(f"  [{n}] {p}: {sample!r}")
    return 1 if hits else 0


def audit_mariadb(container: str) -> int:
    # 1. Comentarios de tablas y columnas
    tbl_sql = (
        "SELECT TABLE_NAME, TABLE_COMMENT FROM information_schema.TABLES "
        "WHERE TABLE_SCHEMA='simulador' AND TABLE_COMMENT <> '';"
    )
    col_sql = (
        "SELECT c.TABLE_NAME, c.COLUMN_NAME, c.DATA_TYPE, c.CHARACTER_SET_NAME, c.COLUMN_COMMENT "
        "FROM information_schema.COLUMNS c "
        "JOIN information_schema.TABLES t ON t.TABLE_SCHEMA=c.TABLE_SCHEMA AND t.TABLE_NAME=c.TABLE_NAME "
        "WHERE c.TABLE_SCHEMA='simulador' AND t.TABLE_TYPE='BASE TABLE' "
        "ORDER BY c.TABLE_NAME, c.ORDINAL_POSITION;"
    )
    tbl_hits = 0
    for line in run_db(container, tbl_sql).splitlines():
        parts = line.split("\t", 1)
        if len(parts) == 2 and MOJIBAKE_RE.search(parts[1]):
            tbl_hits += 1
            print(f"[TABLE_COMMENT] {parts[0]}: {parts[1][:100]!r}")

    text_cols = []
    col_comment_hits = 0
    for line in run_db(container, col_sql).splitlines():
        parts = line.split("\t", 4)
        if len(parts) < 4:
            continue
        tname, cname, dtype, cset = parts[0], parts[1], parts[2].lower(), parts[3].lower()
        ccomment = parts[4] if len(parts) > 4 else ""
        if ccomment and MOJIBAKE_RE.search(ccomment):
            col_comment_hits += 1
            print(f"[COLUMN_COMMENT] {tname}.{cname}: {ccomment[:100]!r}")
        if dtype in ("char", "varchar", "tinytext", "text", "mediumtext", "longtext") and cset in ("utf8mb4", "utf8mb3", "utf8"):
            text_cols.append((tname, cname, cset))

    # 2. Datos en columnas textuales (solo conteo de filas afectadas por columna)
    data_hits = []
    for tname, cname, cset in text_cols:
        # Identificadores vienen estrictamente de information_schema.COLUMNS
        q = (
            f"SELECT COUNT(*) FROM `{tname}` "
            f"WHERE `{cname}` IS NOT NULL AND ("
            f"`{cname}` COLLATE {cset}_bin LIKE '%Ã%' "
            f"OR `{cname}` COLLATE {cset}_bin LIKE '%Â·%' "
            f"OR `{cname}` COLLATE {cset}_bin LIKE '%â€%' "
            f"OR `{cname}` COLLATE {cset}_bin LIKE '%âš%');"
        )
        cnt_str = run_db(container, q).strip()
        try:
            cnt = int(cnt_str or "0")
        except ValueError:
            cnt = 0
        if cnt > 0:
            data_hits.append((tname, cname, cnt))
            print(f"[DATA] {tname}.{cname}: {cnt} fila(s) con patrones mojibake")

    print(
        f"\nRESUMEN: table_comments={tbl_hits}, column_comments={col_comment_hits}, "
        f"columnas_datos_afectadas={len(data_hits)}"
    )
    return 1 if data_hits else 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Auditoría de solo lectura de mojibake UTF-8 en MariaDB.")
    ap.add_argument("--container", help="Nombre del contenedor Docker MariaDB")
    ap.add_argument("--check-json-stdin", action="store_true", help="Evalúa JSON leído desde stdin")
    args = ap.parse_args()
    if args.check_json_stdin:
        return audit_json_stdin()
    if not args.container:
        ap.error("Especifica --container <nombre> o --check-json-stdin")
    return audit_mariadb(args.container)


if __name__ == "__main__":
    raise SystemExit(main())
