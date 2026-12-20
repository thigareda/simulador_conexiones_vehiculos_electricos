# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
"""
Curador automático de imágenes para el Wiki Didaktikos v3.
Lee `Imagenes diapositivas chinas/indice_imagenes.csv`, filtra formatos
incompatibles (.emf/.wmf) o de baja calidad, deduplica por sha1, optimiza
con PIL.Image a `Simulador/site/media/wiki/f##/` y genera `manifest.json`
e `imagenes_sugeridas.md`.

Uso:
  python wiki/tools/curate-wiki-images.py           # Simulación
  python wiki/tools/curate-wiki-images.py --apply   # Copia y optimiza
"""
import argparse
import csv
import json
import os
import re
import shutil
import unicodedata
from collections import defaultdict
from PIL import Image

ROOT = r"c:\Users\thigareda\Mi unidad\Mi trabajo escolar\ITZ\Cursos tomados\2026 Puebla - Electromovilidad"
IMG_ROOT = os.path.join(ROOT, "Imagenes diapositivas chinas")
CSV_PATH = os.path.join(IMG_ROOT, "indice_imagenes.csv")
SIM_ROOT = os.path.join(ROOT, "Simulador")
OUT_MEDIA = os.path.join(SIM_ROOT, "site", "media", "wiki")
SUGGESTED_MD = os.path.join(SIM_ROOT, "wiki", "tools", "imagenes_sugeridas.md")

NN_TO_ARTICLE = {
    "00": "f01", "01": "f01",
    "02": "f02",
    "03": "f03",
    "04": "f09",
    "05": "f04",
    "06": "f07",
    "07": "f08",
    "08": "f05",
    "09": "f06",
    "10": "f13", "11": "f13",
    "12": "f14", "13": "f14",
    "14": "f15", "15": "f15",
    "16": "f16", "17": "f16", "18": "f16",
    "19": "f17", "21": "f17",
    "20": "f18",
    "22": "f19", "23": "f19", "24": "f19", "25": "f19",
    "26": "f20", "27": "f20",
    "28": "f21", "29": "f21", "30": "f21", "31": "f21",
    "32": "f22",
    "33": "f23", "34": "f23", "35": "f23", "36": "f23", "37": "f23", "38": "f23", "39": "f23",
    "40": "f24", "41": "f24",
    "42": "f26", "43": "f26", "47": "f26",
    "44": "f25", "45": "f25", "46": "f25",
}

CONF_RANK = {"A": 0, "B": 1, "C": 2}
TIPO_RANK = {"diagrama": 0, "fotografia": 1, "grafica": 2, "tabla_imagen": 3, "vectorial": 4, "captura_pantalla": 5}
SKIP_EXTS = {".emf", ".wmf", ".gif"}
SKIP_TIPOS = {"plantilla_fondo", "logotipo", "icono"}


def ascii_slug(text, max_len=56):
    norm = unicodedata.normalize("NFKD", text or "imagen").encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "_", norm.lower()).strip("_")
    return (slug[:max_len].strip("_")) or "imagen"


def score_row(row):
    conf = CONF_RANK.get((row.get("confianza") or "C").upper(), 3)
    tipo = TIPO_RANK.get((row.get("tipo") or "").lower(), 6)
    try:
        w = int(row.get("ancho") or 0)
    except ValueError:
        w = 0
    res_pen = 0 if w >= 800 else (1 if w >= 500 else 2)
    return (conf, tipo, res_pen, -w)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="Escribir imágenes y manifest")
    ap.add_argument("--limit", type=int, default=4, help="Máximo de imágenes por artículo")
    ap.add_argument("--include-gifs", action="store_true", help="Copiar los 2 GIF existentes")
    args = ap.parse_args()

    with open(CSV_PATH, "r", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    by_article = defaultdict(list)
    skipped = defaultdict(int)
    seen_sha = set()

    for r in rows:
        nn = (r.get("NN") or "").zfill(2)
        art = NN_TO_ARTICLE.get(nn)
        if not art:
            skipped["sin_articulo"] += 1
            continue
        ext = (r.get("ext") or "").lower()
        tipo = (r.get("tipo") or "").lower()
        if ext in SKIP_EXTS:
            skipped[f"ext_{ext}"] += 1
            continue
        if tipo in SKIP_TIPOS:
            skipped[f"tipo_{tipo}"] += 1
            continue
        try:
            w = int(r.get("ancho") or 0)
            b = int(r.get("bytes") or 0)
        except ValueError:
            w, b = 0, 0
        if w < 320 or b < 8000:
            skipped["baja_resolucion"] += 1
            continue
        sha = r.get("sha1") or ""
        if sha and sha in seen_sha:
            skipped["duplicado_sha1"] += 1
            continue
        src_path = os.path.join(IMG_ROOT, r.get("deck") or "", r.get("archivo") or "")
        if not os.path.isfile(src_path):
            skipped["no_encontrado"] += 1
            continue
        if sha:
            seen_sha.add(sha)
        r["_src_path"] = src_path
        r["_art"] = art
        by_article[art].append(r)

    manifest = []
    md_lines = ["# Imágenes curadas sugeridas para el Wiki v3\n"]
    used_names = defaultdict(set)
    total_saved = 0

    for art in sorted(by_article.keys()):
        candidates = sorted(by_article[art], key=score_row)[:args.limit]
        md_lines.append(f"\n## {art} ({len(candidates)} imágenes)\n")
        art_dir = os.path.join(OUT_MEDIA, art)
        if args.apply:
            os.makedirs(art_dir, exist_ok=True)

        for idx, r in enumerate(candidates, 1):
            base_slug = ascii_slug(os.path.splitext(r["archivo"])[0])
            ext = ".jpg" if r["ext"].lower() in (".jpg", ".jpeg", ".webp") else ".png"
            out_name = f"{base_slug}{ext}"
            while out_name in used_names[art]:
                out_name = f"{base_slug}_{idx}{ext}"
            used_names[art].add(out_name)
            out_path = os.path.join(art_dir, out_name)
            rel_url = f"../site/media/wiki/{art}/{out_name}"

            desc = (r.get("descripcion") or "").strip().replace('"', "'")
            if not desc:
                desc = f"{r.get('tipo', 'Figura').capitalize()} del tema {r.get('tema', art)}"
            alt = desc[:140]
            slide = r.get("diapositiva") or "01"
            f_id = r.get("F_id") or "F1"
            conf = (r.get("confianza") or "B").upper()
            caption = f"Fig. {art[1:]}.{idx} · {desc[:110]} [{f_id}·s{str(slide).zfill(2)}] · Confianza {conf}"

            if args.apply:
                with Image.open(r["_src_path"]) as im:
                    w0, h0 = im.size
                    if max(w0, h0) > 1280:
                        im.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
                    if ext == ".jpg":
                        if im.mode in ("RGBA", "P", "LA"):
                            bg = Image.new("RGB", im.size, (255, 255, 255))
                            im_rgba = im.convert("RGBA")
                            bg.paste(im_rgba, mask=im_rgba.split()[3])
                            im_out = bg
                        else:
                            im_out = im.convert("RGB")
                        im_out.save(out_path, "JPEG", quality=88, subsampling=0, optimize=True)
                    else:
                        im.save(out_path, "PNG", optimize=True)
                with Image.open(out_path) as check_im:
                    check_im.verify()
                    fw, fh = check_im.size
            else:
                fw, fh = int(r.get("ancho") or 0), int(r.get("alto") or 0)

            total_saved += 1
            manifest.append({
                "id_csv": r["id"],
                "article_id": art,
                "file": f"{art}/{out_name}",
                "url": rel_url,
                "alt": alt,
                "caption": caption,
                "citation": f"[{f_id}·s{str(slide).zfill(2)}]",
                "confidence": conf,
                "tipo": r.get("tipo"),
                "width": fw,
                "height": fh,
                "sha1": r.get("sha1"),
            })
            md_lines.append(f"![{alt}]({rel_url} \"{caption}\")\n")

    if args.include_gifs and args.apply:
        gifs = [
            ("f04", os.path.join(IMG_ROOT, "F37_estructura", "s49_46_servofreno_de_vacio.gif"), "servofreno_vacio.gif",
             "Animación del servofreno de vacío en vehículo", "Fig. 04.G1 · Principio de funcionamiento del servofreno [F37·s49] · Confianza B"),
            ("f19", os.path.join(IMG_ROOT, "F56_bldc", "s10_01_animacion_del_principio_de_funcionamient.gif"), "bldc_conmutacion.gif",
             "Animación del principio de funcionamiento del motor BLDC", "Fig. 19.G1 · Principio de conmutación del motor BLDC [F56·s10] · Confianza B"),
        ]
        for art, src, name, alt, cap in gifs:
            if os.path.isfile(src):
                os.makedirs(os.path.join(OUT_MEDIA, art), exist_ok=True)
                shutil.copy2(src, os.path.join(OUT_MEDIA, art, name))
                md_lines.append(f"\n### GIF existente para {art}\n![{alt}](../site/media/wiki/{art}/{name} \"{cap}\")\n")

    if args.apply:
        os.makedirs(OUT_MEDIA, exist_ok=True)
        with open(os.path.join(OUT_MEDIA, "manifest.json"), "w", encoding="utf-8") as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
        with open(SUGGESTED_MD, "w", encoding="utf-8") as f:
            f.write("\n".join(md_lines))

    print(f"Modo: {'APPLY' if args.apply else 'DRY-RUN'} | Seleccionadas: {total_saved} | Artículos: {len(by_article)}")
    print("Descartadas:", dict(skipped))


if __name__ == "__main__":
    main()
