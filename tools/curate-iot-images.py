# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
"""
Curador, deduplicador, renombrador y optimizador del corpus visual IoT.

Fuentes:
  - Curso 02 - Aprender IoT/Casos prácticos/CP-*/imagenes/
  - Curso 02 - Aprender IoT/Cursos IoT/
  - Curso 02 - Aprender IoT/Sistemas programables/
  - Curso 02 - Aprender IoT/Programacion/

Salidas:
  - Curso 02 - Aprender IoT/Imagenes extraidas/iot_<grupo>_<tema>_<nn>.{jpg,png}
  - Curso 02 - Aprender IoT/Imagenes extraidas/indice_imagenes.csv (UTF-8 sin BOM)
  - Curso 02 - Aprender IoT/Imagenes extraidas/catalogo_imagenes.md
  - Simulador/site/media/wiki/iot/iot_<grupo>_<tema>_<nn>.{jpg,png} (optimizadas web, <=1280px)
  - Simulador/site/media/wiki/iot/manifest.json
"""
import csv
import hashlib
import json
import os
import re
import unicodedata
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
SIM_ROOT = HERE.parent
WORKSPACE_ROOT = SIM_ROOT.parent
IOT_SRC = WORKSPACE_ROOT / "Curso 02 - Aprender IoT"
OUT_EXTRACTED = IOT_SRC / "Imagenes extraidas"
OUT_WEB = SIM_ROOT / "site" / "media" / "wiki" / "iot"
CASOS_JSON = IOT_SRC / "Casos prácticos" / "casos_iot.json"

VALID_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
SKIP_EXTS = {".emf", ".wmf", ".gif", ".ico", ".svg"}
MIN_WIDTH = 280
MIN_HEIGHT = 180
MIN_BYTES = 6000
MAX_SIDE = 1280

SKIP_SUBSTRINGS = (
    "wa00", "avatar", "perfil", "logo", "favicon", "watermark",
    "chessboard", "icon_", "btn_", "banner_empty", "fondo_",
    "plantilla", "firma", "sello", "credencial", "ine_"
)

MODULE_ORDER = ("SENS", "MCU", "CONECT", "DATOS", "AGRO", "WEAR", "IND", "DOMOTICA", "ETICA", "NEGOCIO")


def long_path(p: Path) -> str:
    s = str(p.resolve())
    if os.name == "nt" and not s.startswith("\\\\?\\"):
        return "\\\\?\\" + s
    return s


def slugify(text: str, max_len: int = 32) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "_", text).strip("_").lower()
    if len(text) > max_len:
        text = text[:max_len].rstrip("_")
    return text or "img"


def load_casos_meta():
    if not CASOS_JSON.exists():
        return {}
    with open(long_path(CASOS_JSON), "r", encoding="utf-8") as fh:
        data = json.load(fh)
    out = {}
    for c in data.get("casos", []):
        out[c["slug"]] = c
    return out


def classify_image(rel_path: str, width: int, height: int, casos_meta: dict):
    low = rel_path.lower()
    parts = rel_path.replace("\\", "/").split("/")
    top = parts[0]
    caso_cp = ""
    modulo = "GEN"
    conf = "B"
    tags = set()
    flags = []

    if top == "Casos prácticos" and len(parts) >= 2 and parts[1].startswith("CP-"):
        slug = parts[1]
        caso_cp = slug.split("_")[0]
        cm = casos_meta.get(slug, {})
        mods = cm.get("modulos", [])
        modulo = mods[0] if mods else "SENS"
        conf = cm.get("confianza", "B").split("/")[0]
        for m in mods:
            tags.add(m.lower())
        for t in cm.get("tags", [])[:4]:
            tags.add(slugify(t, 24).replace("_", " "))
        tags.add(caso_cp.lower())
        if "diagrama" in low or "arquitectura" in low or "bloques" in low:
            tipo = "diagrama"
            tags.add("diagrama")
        elif "prototipo" in low or "hardware" in low or "placa" in low or "sensor" in low:
            tipo = "prototipo"
            tags.add("hardware")
        elif "interfaz" in low or "app" in low or "dashboard" in low or "panel" in low:
            tipo = "interfaz"
            tags.add("ui")
        else:
            tipo = "foto_caso"
        desc = f"Evidencia visual de {cm.get('nombre', slug)} ({caso_cp}): {Path(rel_path).stem.replace('_', ' ')}"
        return modulo, caso_cp, tipo, desc, sorted(tags), flags, conf

    if top == "Sistemas programables":
        modulo = "MCU"
        tags.update(["sistemas programables", "iot", "sensor"])
        if "oled" in low or "frame" in low:
            tipo = "interfaz"
            tags.add("oled")
        else:
            tipo = "material_curso"
        desc = f"Material didáctico de Sistemas Programables: {Path(rel_path).stem.replace('_', ' ')}"
        return modulo, caso_cp, tipo, desc, sorted(tags), flags, "B"

    if top == "Cursos IoT":
        modulo = "SENS"
        tags.update(["curso iot", "didactico"])
        if "oled" in low or "menu" in low:
            tipo = "interfaz"
            tags.add("oled")
        elif "colmena" in low or "3d" in low:
            tipo = "prototipo"
            tags.add("3d")
        else:
            tipo = "material_curso"
        desc = f"Recurso visual de Cursos IoT: {Path(rel_path).stem.replace('_', ' ')}"
        return modulo, caso_cp, tipo, desc, sorted(tags), flags, "B"

    if top == "Programacion":
        modulo = "MCU"
        tags.update(["programacion", "hardware"])
        tipo = "esquema_hardware"
        desc = f"Referencia de hardware/programación: {Path(rel_path).stem.replace('_', ' ')}"
        return modulo, caso_cp, tipo, desc, sorted(tags), ["externo_kit"], "C"

    return modulo, caso_cp, "otro", Path(rel_path).stem, ["iot"], flags, "C"


def save_optimized(img: Image.Image, dest: Path, ext: str):
    w, h = img.size
    if max(w, h) > MAX_SIDE:
        scale = MAX_SIDE / float(max(w, h))
        img = img.resize((int(round(w * scale)), int(round(h * scale))), Image.Resampling.LANCZOS)
    if ext in (".jpg", ".jpeg"):
        if img.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", img.size, (255, 255, 255))
            alpha = img.convert("RGBA").split()[-1]
            bg.paste(img.convert("RGB"), mask=alpha)
            img = bg
        elif img.mode != "RGB":
            img = img.convert("RGB")
        img.save(long_path(dest), format="JPEG", quality=86, optimize=True, subsampling=0)
    else:
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA")
        img.save(long_path(dest), format="PNG", optimize=True)


def main():
    OUT_EXTRACTED.mkdir(parents=True, exist_ok=True)
    OUT_WEB.mkdir(parents=True, exist_ok=True)

    # Clear previously generated files in OUT_EXTRACTED / OUT_WEB only for iot_*
    for d in (OUT_EXTRACTED, OUT_WEB):
        for old in d.glob("iot_*"):
            try:
                old.unlink()
            except OSError:
                pass

    casos_meta = load_casos_meta()
    seen_sha1 = set()
    seq = {}
    records = []
    skipped = {"ext": 0, "small": 0, "dup": 0, "filter": 0, "corrupt": 0}

    scan_dirs = [
        IOT_SRC / "Casos prácticos",
        IOT_SRC / "Cursos IoT",
        IOT_SRC / "Sistemas programables",
        IOT_SRC / "Programacion",
    ]

    for sdir in scan_dirs:
        if not sdir.exists():
            continue
        for root, _, files in os.walk(long_path(sdir)):
            for fname in sorted(files):
                fpath = Path(root) / fname
                rel = str(fpath).replace("\\\\?\\", "")
                rel = os.path.relpath(rel, str(IOT_SRC.resolve()))
                ext = Path(fname).suffix.lower()
                if ext in SKIP_EXTS:
                    skipped["ext"] += 1
                    continue
                if ext not in VALID_EXTS:
                    continue
                low_rel = rel.lower()
                if any(tok in low_rel for tok in SKIP_SUBSTRINGS):
                    skipped["filter"] += 1
                    continue
                try:
                    raw = open(long_path(fpath), "rb").read()
                except OSError:
                    skipped["corrupt"] += 1
                    continue
                if len(raw) < MIN_BYTES:
                    skipped["small"] += 1
                    continue
                sha1 = hashlib.sha1(raw).hexdigest()
                if sha1 in seen_sha1:
                    skipped["dup"] += 1
                    continue
                try:
                    with Image.open(long_path(fpath)) as im:
                        im.verify()
                    with Image.open(long_path(fpath)) as im:
                        w, h = im.size
                        if w < MIN_WIDTH or h < MIN_HEIGHT:
                            skipped["small"] += 1
                            continue
                        modulo, caso_cp, tipo, desc, tags, flags, conf = classify_image(rel, w, h, casos_meta)
                        prefix = (caso_cp.lower().replace("-", "") if caso_cp else modulo.lower())
                        stem_slug = slugify(Path(fname).stem, 26)
                        key = f"{prefix}_{stem_slug}"
                        seq[key] = seq.get(key, 0) + 1
                        out_ext = ".png" if ext == ".png" else ".jpg"
                        new_name = f"iot_{prefix}_{stem_slug}_{seq[key]:02d}{out_ext}"
                        save_optimized(im, OUT_EXTRACTED / new_name, out_ext)
                        save_optimized(im, OUT_WEB / new_name, out_ext)
                except Exception:
                    skipped["corrupt"] += 1
                    continue

                seen_sha1.add(sha1)
                records.append({
                    "archivo_nuevo": new_name,
                    "archivo_origen": fname,
                    "ruta_origen": rel.replace("\\", "/"),
                    "tipo": tipo,
                    "descripcion": desc,
                    "etiquetas": ";".join(tags),
                    "modulo_iot": modulo,
                    "caso_cp": caso_cp,
                    "flags": ";".join(flags),
                    "confianza": conf,
                    "ancho": w,
                    "alto": h,
                    "sha1": sha1[:12],
                })

    csv_path = OUT_EXTRACTED / "indice_imagenes.csv"
    fields = [
        "archivo_nuevo", "archivo_origen", "ruta_origen", "tipo",
        "descripcion", "etiquetas", "modulo_iot", "caso_cp", "flags",
        "confianza", "ancho", "alto", "sha1"
    ]
    with open(csv_path, "w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields)
        writer.writeheader()
        writer.writerows(records)

    manifest_path = OUT_WEB / "manifest.json"
    with open(manifest_path, "w", encoding="utf-8") as fh:
        json.dump({
            "version": "1.0",
            "total": len(records),
            "skipped": skipped,
            "items": records,
        }, fh, ensure_ascii=False, indent=2)

    by_mod = {}
    for r in records:
        by_mod[r["modulo_iot"]] = by_mod.get(r["modulo_iot"], 0) + 1

    cat_lines = [
        "# Catálogo Visual Curado · Curso 02 - Aprender IoT",
        "",
        f"Total de imágenes curadas: **{len(records)}** (deduplicadas por SHA-1, optimizadas a <= {MAX_SIDE} px).",
        f"Descartadas: extensiones no web `{skipped['ext']}`, baja resolución/peso `{skipped['small']}`, duplicadas `{skipped['dup']}`, filtro ruido `{skipped['filter']}`, ilegibles `{skipped['corrupt']}`.",
        "",
        "## Conteo por módulo IoT",
        "",
        "| Módulo | Imágenes |",
        "|---|---:|",
    ]
    for k, v in sorted(by_mod.items()):
        cat_lines.append(f"| `{k}` | {v} |")
    cat_lines += [
        "",
        "## Muestra por caso y recurso",
        "",
        "| Archivo curado | Caso | Módulo | Tipo | Resolución | Descripción |",
        "|---|---|---|---|---|---|",
    ]
    for r in records[:80]:
        cat_lines.append(
            f"| `{r['archivo_nuevo']}` | {r['caso_cp'] or '—'} | `{r['modulo_iot']}` | `{r['tipo']}` | {r['ancho']}×{r['alto']} | {r['descripcion']} |"
        )
    if len(records) > 80:
        cat_lines.append(f"\n*Ver listado completo ({len(records)} filas) en `indice_imagenes.csv`.*")

    with open(OUT_EXTRACTED / "catalogo_imagenes.md", "w", encoding="utf-8") as fh:
        fh.write("\n".join(cat_lines) + "\n")

    print(f"CURADAS: {len(records)} | DESCARTADAS: {skipped} | POR_MODULO: {by_mod}")


if __name__ == "__main__":
    main()
