# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
import hashlib
import shutil
from pathlib import Path

sim_root = Path(__file__).resolve().parent.parent
sim_ca = sim_root / "Conocimiento acumulado"
root_ca = sim_root.parent / "Conocimiento acumulado"

# 1. Conocimiento_acumulado.md
p1 = sim_ca / "Conocimiento_acumulado.md"
t1 = p1.read_text(encoding="utf-8")
sec59 = """

## 59 · Módulo IoT, Laboratorio Interactivo y Paquete Servidor v3.3.0 (29-12-2026, `FS-049`)

Se integró de extremo a extremo el ecosistema educativo de **IoT y Sistemas Programables** en `Simulador/IoT/`, `Simulador/wiki/` (`f42`–`f51`), `Simulador/api/lib/iot-routes.mjs`, `BDD Design/14_migracion_iot.sql` y el paquete autocontenido `Simulador/Prompts servidor/`.

### 59.1 Corpus visual y documental

- **Curación visual (`tools/curate-iot-images.py`):** **138 imágenes** deduplicadas por SHA-1 y optimizadas (`<= 1280 px`: `AGRO`: 39, `SENS`: 69, `WEAR`: 5, `MCU`: 25; descartadas: 3 ext, 31 baja res, 14 dup, 9 filtro, 0 corruptas) en `Curso 02 - Aprender IoT/Imagenes extraidas/` (`indice_imagenes.csv` UTF-8 sin BOM + `catalogo_imagenes.md`) y copias web en `Simulador/site/media/wiki/iot/` (`manifest.json`).
- **Contenidos en `Simulador/IoT/`:** `README.md`, `GUIA_WIKI_IOT.md`, `CASOS_DE_ESTUDIO.md` (`CP-01`–`CP-20`), `RETOS_ESTUDIANTE.md` (Niveles 1–3), `REPERTORIO_CODIGO.md` (**361 programas** `.ino`/`.py` sanitizados) e `iot-data.js` offline (`file://`).
- **Wiki global (`f01`–`f51`):** **51 artículos** (`46 971` palabras, `1 171` citas, `136` imágenes, `29` animaciones), `wiki/wiki-data.js` (`294 KB`) y `BDD Design/12_migracion_wiki_v3.sql` (`384 KB`, versión `3.3.0`). Se agregaron 3 animaciones CSP-safe: `iot-tres-tanques`, `iot-multi-sensor` e `iot-protocolos-bus`.

### 59.2 Laboratorio IoT, compilador sandbox y animaciones reactivas

- **Frontend (`Simulador/IoT/lab.html`, `iot-lab.css`, `iot-physics.js`, `iot-lab.js`):** 100 % CSP-safe (`0` inline scripts/styles/handlers, `0` `eval()`/`new Function()`), determinista (`mulberry32`), soporte `file://` y servidor, y 2 simulaciones acopladas: **Sistema de Tres Tanques** (evolución de `3Tanques.ino`) y **Estación Multi-Sensor** (`DTH11.ino` + suelo + MQ + LDR).
- **Backend (`Simulador/api/lib/iot-routes.mjs` + `api/server.mjs`):** `POST /api/v1/iot/compile-verify` con sesión, `verifyCsrfAndOrigin`, límites `32 KB`, bloqueo de directivas/módulos peligrosos, soporte `arduino-cli` / `g++` harness / `python3 -I` aislado y fallback determinista transparente cuando no hay compilador nativo.
- **Migración SQL (`BDD Design/14_migracion_iot.sql`):** aditiva e idempotente (`subject_areas.landing_status = 'en_desarrollo'` para `'iot'`, categoría `iot_lab` y alta `iot_lab` en `sim_catalog`, bandera `iot_lab_compiler`).

### 59.3 Verificación local

- `node tools/verify-site.mjs` → **0 problemas** (`25` páginas, `51` artículos wiki, `13` simuladores, `607` claves `site-i18n` en `es`/`en`/`zh`).
- `node --test tests/iot_validation.test.mjs` → **5/5 OK**.
- `node tests/battery_validation.test.mjs` → **48/48 OK**.
- `node --test web/eprix/tests/*.test.mjs` → **15/15 OK**.
- `node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src .` → **0 SIN COBERTURA**.
"""
if "## 59 ·" not in t1:
    p1.write_text(t1.rstrip() + sec59, encoding="utf-8")

# 2. fallas_y_soluciones.md
p2 = sim_ca / "fallas_y_soluciones.md"
t2 = p2.read_text(encoding="utf-8")
fs49 = (
    "\n| `FS-049` | IoT / Curación y compilador | `os.path.getsize` y `os.path.relpath` fallan en Windows sobre rutas largas "
    "de `Curso 02 - Aprender IoT`; además el sandbox IoT no debe permitir `eval()` ni librerías peligrosas | "
    "`LongPathsEnabled=0` (`MAX_PATH` > 260) en Windows y riesgo de ejecución arbitraria al compilar código de alumnos | "
    "**Verificada (29-12-2026):** usar prefijo `\\\\?\\` en Python y normalizar antes de `os.path.relpath`; en "
    "`api/lib/iot-routes.mjs` aplicar regex de bloqueo C++/Python, directorio `mktemp` aislado, `timeout` estricto, "
    "`python3 -I` y fallback determinista sin `eval()` en cliente | Ejecutar `os.path.relpath` mezclando rutas con y sin "
    "`\\\\?\\`, o evaluar código de alumnos con `eval()` / `new Function()` |\n"
)
if "FS-049" not in t2:
    p2.write_text(t2.rstrip() + fs49, encoding="utf-8")

# 3. logica.md
p3 = sim_ca / "logica.md"
t3 = p3.read_text(encoding="utf-8")
log9 = (
    "\n9. **Laboratorio IoT y compilación en servidor (29-12-2026, §59, `FS-049`):** el módulo IoT (`iot.html`, "
    "`IoT/lab.html`, wiki `f42`–`f51`) integra casos `CP-01`–`CP-20`, `3Tanques.ino` y `DTH11.ino` con evaluación "
    "en servidor vía `POST /api/v1/iot/compile-verify` (CSRF + sesión + sandbox aislado sin red ni `eval()` en cliente) "
    "y respaldo offline determinista (`window.IOT_PHYSICS`, `mulberry32`). Todo JS cliente IoT (`IoT/iot-physics.js`, "
    "`IoT/iot-lab.js`) se registra en `OBFUSCATE_ALLOWLIST` (Frente 8) y las 3 animaciones `anim-iot-*.js` en "
    "`OBFUSCATE_OPTIONAL_WIKI_ANIMS`.\n"
)
if "Laboratorio IoT y compilación en servidor" not in t3:
    p3.write_text(t3.rstrip() + log9, encoding="utf-8")

# 4. Conocimiento_acumulado_grafos.md
p4 = sim_ca / "Conocimiento_acumulado_grafos.md"
t4 = p4.read_text(encoding="utf-8")
g_add = (
    "\n\n### Actualización IoT v3.3.0 (29-12-2026, §59)\n\n"
    "- Nuevos nodos conceptuales lógicos: `MOD-IOT-LAB` (`IoT/lab.html`), `API-IOT-COMPILE` "
    "(`POST /api/v1/iot/compile-verify`), `DB-MIG-14` (`14_migracion_iot.sql`), `WIKI-IOT-F42-F51` "
    "(10 artículos `f42`–`f51`, 3 animaciones `iot-tres-tanques`, `iot-multi-sensor`, `iot-protocolos-bus`).\n"
    "- Aristas: `WIKI-IOT-F42-F51 → MOD-IOT-LAB`, `MOD-IOT-LAB → API-IOT-COMPILE`, "
    "`MOD-IOT-LAB → CP-01..CP-20`, `API-IOT-COMPILE → DB-MIG-14`.\n"
)
if "Actualización IoT v3.3.0" not in t4:
    p4.write_text(t4.rstrip() + g_add, encoding="utf-8")

files = [
    "Conocimiento_acumulado.md",
    "Conocimiento_acumulado_grafos.md",
    "fallas_y_soluciones.md",
    "logica.md",
]
for fn in files:
    shutil.copyfile(sim_ca / fn, root_ca / fn)
    h1 = hashlib.sha256((sim_ca / fn).read_bytes()).hexdigest()[:12]
    h2 = hashlib.sha256((root_ca / fn).read_bytes()).hexdigest()[:12]
    assert h1 == h2, f"HASH MISMATCH {fn}"
    print(f"SYNC OK {fn} sha256={h1}")
