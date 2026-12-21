#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
"""
Extractor determinista de los 17 assets visuales (16 componentes isométricos 3D +
vehículo central X-Ray + maqueta WebP + hoja de contacto) para el paquete de
servidor del Simulador de Cableado BEV v2.

Uso:
  python "Prompts servidor/tools/extract-bev-v2-sprites.py"           # Simulación
  python "Prompts servidor/tools/extract-bev-v2-sprites.py" --apply   # Genera assets
"""
import argparse
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
PKG_DIR = HERE.parent
SRC_JPEG = PKG_DIR / "Nueva interfaz Simulador de Cableado y Conexiones Prácticas (BEV).jpeg"
OUT_DIR = PKG_DIR / "assets" / "bev_v2"
SPRITES_DIR = OUT_DIR / "sprites"

# Cajas (left, top, right, bottom) sobre 2688 x 1512 px, calibradas al píxel sin textos ni bornes
SPRITE_BOXES = {
    "DLDY":     (124, 412, 412, 545),
    "JJKG":     (515, 410, 725, 545),
    "ZLJCQ":    (896, 404, 1084, 545),
    "RDQ3":     (1225, 412, 1472, 545),
    "DXLJQ1":   (1548, 412, 1810, 545),
    "DXLJQ2":   (1922, 412, 2212, 540),
    "RDQ2":     (2315, 412, 2565, 545),
    "DCDCZHQ":  (132, 738, 405, 882),
    "RDQ1":     (525, 736, 768, 864),
    "DDJKZQ":   (1885, 792, 2175, 954),
    "DDJ":      (2305, 782, 2548, 956),
    "DY12V":    (168, 1205, 382, 1336),
    "JDQKG":    (542, 1205, 790, 1335),
    "JSTB":     (1575, 1204, 1785, 1344),
    "DWKG":     (1955, 1204, 2130, 1344),
    "YB":       (2268, 1210, 2565, 1342),
}

# Máscaras locales (x1, y1, x2, y2 en coordenadas globales 2688x1512) para borrar rótulos internos antes del recorte
GLOBAL_TEXT_MASKS = {
    "ZLJCQ":  [(896, 448, 926, 502), (1030, 448, 1084, 502)],
    "DXLJQ1": [(1752, 466, 1810, 506)],
    "DXLJQ2": [(2018, 514, 2126, 540)],
}

CAR_BOX = (896, 652, 1764, 1188)


def remove_card_background(crop_img: Image.Image, tol_low: float = 24.0, tol_high: float = 44.0) -> Image.Image:
    """Elimina el fondo sólido uniforme conectado a los bordes con transición alfa suave."""
    rgb = np.asarray(crop_img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape

    # Muestrear píxeles del perímetro para estimar el color de fondo de la tarjeta
    border = np.concatenate([
        rgb[0:3, :, :].reshape(-1, 3),
        rgb[h - 3:h, :, :].reshape(-1, 3),
        rgb[:, 0:3, :].reshape(-1, 3),
        rgb[:, w - 3:w, :].reshape(-1, 3),
    ], axis=0)
    bg_color = np.median(border, axis=0)
    dist = np.linalg.norm(rgb - bg_color, axis=2)

    # Flood-fill BFS desde todo el perímetro para no perforar interiores del mismo tono
    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        for y in (0, h - 1):
            if dist[y, x] < tol_high and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if dist[y, x] < tol_high and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))

    while q:
        cy, cx = q.popleft()
        bg_mask[cy, cx] = True
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if dist[ny, nx] < tol_high:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    alpha = np.ones((h, w), dtype=np.float32) * 255.0
    ramp = np.clip((dist - tol_low) / max(1.0, (tol_high - tol_low)), 0.0, 1.0) * 255.0
    alpha = np.where(bg_mask, ramp, 255.0)

    # Recortar márgenes vacíos dejando 6 px de aire
    ys, xs = np.where(alpha > 18.0)
    if len(xs) > 0 and len(ys) > 0:
        x0 = max(0, int(xs.min()) - 6)
        y0 = max(0, int(ys.min()) - 6)
        x1 = min(w, int(xs.max()) + 7)
        y1 = min(h, int(ys.max()) + 7)
    else:
        x0, y0, x1, y1 = 0, 0, w, h

    rgba = np.dstack([rgb.astype(np.uint8), alpha.astype(np.uint8)])[y0:y1, x0:x1]
    out = Image.fromarray(rgba, mode="RGBA")
    # Suavizar ligeramente el canal alfa en bordes
    r_ch, g_ch, b_ch, a_ch = out.split()
    a_smooth = a_ch.filter(ImageFilter.GaussianBlur(radius=0.6))
    return Image.merge("RGBA", (r_ch, g_ch, b_ch, a_smooth))


def extract_xray_car(crop_img: Image.Image) -> Image.Image:
    """Convierte el fondo azul oscuro #0B111E alrededor del vehículo X-Ray en canal alfa suave."""
    rgb = np.asarray(crop_img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    corners = np.concatenate([
        rgb[0:12, 0:12, :].reshape(-1, 3),
        rgb[0:12, w - 12:w, :].reshape(-1, 3),
        rgb[h - 12:h, 0:12, :].reshape(-1, 3),
        rgb[h - 12:h, w - 12:w, :].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    dist = np.linalg.norm(rgb - bg, axis=2)

    # Viñeta elíptica suave para eliminar líneas de cuadrícula lejanas en las esquinas
    yy, xx = np.mgrid[0:h, 0:w]
    nx = (xx - w / 2.0) / (w * 0.49)
    ny = (yy - h / 2.0) / (h * 0.49)
    radial = np.clip(1.25 - (nx * nx + ny * ny), 0.0, 1.0)

    alpha = np.clip((dist - 14.0) / 42.0, 0.0, 1.0) * radial * 255.0
    rgba = np.dstack([rgb.astype(np.uint8), alpha.astype(np.uint8)])
    return Image.fromarray(rgba, mode="RGBA")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="Escribir sprites, WebP y hoja de contacto")
    args = ap.parse_args()

    if not SRC_JPEG.is_file():
        raise SystemExit(f"No se encontró la maqueta fuente: {SRC_JPEG}")

    src = Image.open(SRC_JPEG).convert("RGB")
    w, h = src.size
    print(f"Maqueta fuente: {SRC_JPEG.name} ({w}x{h}) | Modo: {'APPLY' if args.apply else 'DRY-RUN'}")

    if not args.apply:
        for k, box in SPRITE_BOXES.items():
            print(f"  [SIM] {k}.png <- box={box}")
        print(f"  [SIM] car_xray_glow.webp <- box={CAR_BOX}")
        return

    SPRITES_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Guardar copia WebP optimizada de la maqueta completa
    mockup_webp = OUT_DIR / "interfaz-bev-v2-maqueta.webp"
    src.save(mockup_webp, "WEBP", quality=86, method=6)

    # 2. Extraer los 16 componentes isométricos
    thumbs = []
    for dev_id, box in SPRITE_BOXES.items():
        crop = src.crop(box).copy()
        if dev_id in GLOBAL_TEXT_MASKS:
            arr_c = np.array(crop)
            bg_sample = np.median(arr_c[0:4, 0:4, :].reshape(-1, 3), axis=0).astype(np.uint8)
            for mx1, my1, mx2, my2 in GLOBAL_TEXT_MASKS[dev_id]:
                lx1, ly1 = max(0, mx1 - box[0]), max(0, my1 - box[1])
                lx2, ly2 = min(arr_c.shape[1], mx2 - box[0]), min(arr_c.shape[0], my2 - box[1])
                arr_c[ly1:ly2, lx1:lx2] = bg_sample
            crop = Image.fromarray(arr_c, mode="RGB")
        cleaned = remove_card_background(crop)
        out_png = SPRITES_DIR / f"{dev_id}.png"
        cleaned.save(out_png, "PNG", optimize=True)
        with Image.open(out_png) as chk:
            chk.verify()
        thumbs.append((dev_id, cleaned))
        print(f"  OK {out_png.name:14s} ({cleaned.size[0]}x{cleaned.size[1]} px, {out_png.stat().st_size} B)")

    # 3. Extraer vehículo central X-Ray en WebP y PNG con alfa
    car_rgba = extract_xray_car(src.crop(CAR_BOX))
    car_webp = SPRITES_DIR / "car_xray_glow.webp"
    car_png = SPRITES_DIR / "car_xray_glow.png"
    car_rgba.save(car_webp, "WEBP", quality=88, method=6)
    car_rgba.save(car_png, "PNG", optimize=True)
    thumbs.append(("car_xray", car_rgba))
    print(f"  OK car_xray_glow.webp ({car_rgba.size[0]}x{car_rgba.size[1]} px, {car_webp.stat().st_size} B)")

    # 4. Escribir cuadrícula técnica SVG reutilizable
    grid_svg = SPRITES_DIR / "bg_grid.svg"
    grid_svg.write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">\n'
        '  <rect width="40" height="40" fill="#0b111e"/>\n'
        '  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#162238" stroke-width="1"/>\n'
        '</svg>\n',
        encoding="utf-8",
    )

    # 5. Generar hoja de contacto sobre tablero damero oscuro para auditoría visual
    cols = 4
    rows = (len(thumbs) + cols - 1) // cols
    cell_w, cell_h = 280, 190
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (15, 22, 36))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, img_rgba) in enumerate(thumbs):
        cx = (idx % cols) * cell_w
        cy = (idx // cols) * cell_h
        draw.rectangle([cx + 4, cy + 4, cx + cell_w - 5, cy + cell_h - 5], fill=(22, 32, 52), outline=(56, 189, 248))
        preview = img_rgba.copy()
        preview.thumbnail((cell_w - 24, cell_h - 42), Image.Resampling.LANCZOS)
        px = cx + (cell_w - preview.width) // 2
        py = cy + 28 + (cell_h - 36 - preview.height) // 2
        sheet.paste(preview, (px, py), mask=preview.split()[3])
        draw.text((cx + 12, cy + 8), f"{idx+1:02d}. {label} ({img_rgba.width}x{img_rgba.height})", fill=(248, 250, 252))

    sheet_path = OUT_DIR / "hoja_contacto_sprites.png"
    sheet.save(sheet_path, "PNG", optimize=True)
    print(f"Hoja de contacto escrita en: {sheet_path}")


if __name__ == "__main__":
    main()
