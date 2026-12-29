# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
"""
Generador reproducible de:
  1. Artículos Wiki f42..f51 (Simulador/wiki/articles/42..51-iot-*.md)
  2. Documentación maestra del curso en Simulador/IoT/*.md
  3. Payload offline Simulador/IoT/iot-data.js (casos CP-01..CP-20, prácticas Arduino/Python,
     repertorio sanitizado y trazas de referencia para modo file://)

Uso:
  python tools/build-iot-content.py
"""
import json
import os
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
SIM_ROOT = HERE.parent
WORKSPACE_ROOT = SIM_ROOT.parent
IOT_SRC = WORKSPACE_ROOT / "Curso 02 - Aprender IoT"
CASOS_JSON = IOT_SRC / "Casos prácticos" / "casos_iot.json"
MANIFEST_JSON = SIM_ROOT / "site" / "media" / "wiki" / "iot" / "manifest.json"
WIKI_ARTICLES = SIM_ROOT / "wiki" / "articles"
IOT_OUT = SIM_ROOT / "IoT"


def lp(p: Path) -> str:
    s = str(p.resolve())
    if os.name == "nt" and not s.startswith("\\\\?\\"):
        return "\\\\?\\" + s
    return s


def sanitize_code(code: str) -> str:
    """Elimina posibles credenciales WiFi, tokens o IPs privadas."""
    code = re.sub(r'(?i)(ssid\s*=\s*")[^"]*(")', r'\1YOUR_WIFI_SSID\2', code)
    code = re.sub(r'(?i)(pass(?:word)?\s*=\s*")[^"]*(")', r'\1YOUR_WIFI_PASSWORD\2', code)
    code = re.sub(r'(?i)(token|api_?key|secret)\s*=\s*"[^"]*"', r'\1 = "REDACTED_TOKEN"', code)
    code = re.sub(r'\b(?:192\.168|10\.\d+|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+\b', '192.0.2.10', code)
    return code


def pick_images_by_cp(manifest_items, cp_ids, limit=2):
    chosen = []
    for cp in cp_ids:
        matches = [it for it in manifest_items if it.get("caso_cp") == cp]
        # Preferir diagramas o prototipos
        matches.sort(key=lambda x: (0 if x.get("tipo") == "diagrama" else (1 if x.get("tipo") == "prototipo" else 2)))
        for m in matches[:1]:
            if m not in chosen:
                chosen.append(m)
            if len(chosen) >= limit:
                return chosen
    if len(chosen) < limit:
        for it in manifest_items:
            if it not in chosen and it.get("tipo") in ("diagrama", "prototipo"):
                chosen.append(it)
                if len(chosen) >= limit:
                    break
    return chosen


def cite_cp(cp_id: str) -> str:
    num = int(cp_id.split("-")[1])
    return f"[F{100 + num}·p01]"


def load_program_inventory():
    base = IOT_SRC.resolve()
    rows = []
    for root, _, files in os.walk(lp(base)):
        rl = root.lower()
        if "_inventario" in rl or "__pycache__" in rl or "esptool" in rl:
            continue
        if "\\build\\" in rl or "/build/" in rl:
            continue
        for fname in sorted(files):
            ext = Path(fname).suffix.lower()
            if ext not in (".ino", ".py"):
                continue
            full = str(Path(root) / fname).replace("\\\\?\\", "")
            rel = os.path.relpath(full, str(base)).replace("\\", "/")
            # Detectar tema por ruta
            low = rel.lower()
            if "3tanque" in low or "tanque" in low:
                cat = "Control de nivel / Tres Tanques"
            elif "dth" in low or "dht" in low or "temp" in low or "invernadero" in low:
                cat = "Clima / Multi-sensor"
            elif "ultra" in low or "dist" in low:
                cat = "Proximidad / Ultrasónico"
            elif "cam" in low or "ov2640" in low or "oled" in low or "display" in low:
                cat = "Visión / Pantalla OLED"
            elif "i2c" in low or "uart" in low or "spi" in low or "mqtt" in low or "wifi" in low:
                cat = "Conectividad / Buses"
            elif "ag" in low or "hormig" in low or "genet" in low:
                cat = "Optimización / Bioinspirado"
            elif ext == ".py":
                cat = "Interfaz / Automatización Python"
            else:
                cat = "Firmware Arduino / Embebido"
            rows.append({
                "archivo": fname,
                "ruta": rel,
                "lenguaje": "Arduino (C++)" if ext == ".ino" else "Python",
                "categoria": cat,
            })
    return rows


def main():
    IOT_OUT.mkdir(parents=True, exist_ok=True)
    with open(lp(CASOS_JSON), "r", encoding="utf-8") as fh:
        casos_data = json.load(fh)
    casos = casos_data["casos"]

    with open(MANIFEST_JSON, "r", encoding="utf-8") as fh:
        manifest = json.load(fh)["items"]

    prog_inv = load_program_inventory()
    ino_sample = ""
    dht_sample = ""
    t3_path = IOT_SRC / "Programacion" / "Arduino_IDE" / "UNO_platform" / "3Tanques" / "3Tanques.ino"
    dht_path = IOT_SRC / "Programacion" / "Arduino_IDE" / "Groove_platform" / "DTH11" / "DTH11.ino"
    if t3_path.exists():
        ino_sample = sanitize_code(open(lp(t3_path), "r", encoding="utf-8", errors="replace").read().strip())
    if dht_path.exists():
        dht_sample = sanitize_code(open(lp(dht_path), "r", encoding="utf-8", errors="replace").read().strip())

    # Mapa de casos por ID
    cp_map = {c["id"]: c for c in casos}

    def render_cp_bullets(cp_ids):
        out = []
        for cid in cp_ids:
            c = cp_map.get(cid)
            if not c:
                continue
            out.append(
                f"- **{c['id']} · {c['nombre']}** ({c['origen']}, {c['anio']}, nivel `{c['nivel_iot']}`, "
                f"confianza `{c['confianza']}`): {c['resumen']} {cite_cp(cid)}"
            )
        return "\n".join(out)

    def render_images(cp_ids):
        imgs = pick_images_by_cp(manifest, cp_ids, limit=2)
        lines = []
        for i, im in enumerate(imgs, 1):
            cp_ref = cite_cp(im["caso_cp"]) if im.get("caso_cp") else "[F121·p01]"
            alt = im["descripcion"].replace('"', "'")
            lines.append(
                f'![{alt}](../site/media/wiki/iot/{im["archivo_nuevo"]} '
                f'"Fig. IoT.{i} · {alt} {cp_ref} · Confianza {im["confianza"]}")'
            )
        return "\n\n".join(lines)

    articles_spec = [
        {
            "num": "42",
            "slug": "iot-sensado-y-actuacion",
            "title": "IoT · Sensado, acondicionamiento y actuación",
            "summary": "Principios de medición en Sistemas Programables e IoT: selección de sensores, conversión A/D, histéresis y mando seguro de actuadores a partir de los casos CP-06, CP-13 y CP-14.",
            "anim": ':::anim iot-multi-sensor "Simulación interactiva de estación multi-sensor con actuadores acoplados [F121·p01]"',
            "cps": ["CP-06", "CP-13", "CP-14", "CP-02", "CP-09"],
            "body": f"""## 1. Del fenómeno físico a la señal digital

Todo sistema IoT inicia en la capa física: convertir magnitudes como temperatura, humedad, luz, distancia, gas o velocidad angular en señales eléctricas medibles por un microcontrolador [F121·p01]. En la materia de **Sistemas Programables** (Ing. en Sistemas) y en los cursos base `Curso IoT 2021–2024`, la regla pedagógica es iniciar con un sensor, una lectura verificable y una acción visible antes de escalar a la nube [F122·p01].

## 2. Taxonomía de sensores en el acervo Didaktikos

El catálogo de casos prácticos (`CP-01` a `CP-20`) y `Variables grove.xlsx` concentra cuatro familias principales:

| Familia | Ejemplos en el curso | Salida / interfaz | Casos de referencia |
|---|---|---|---|
| Ambientales | DHT11/DHT22, SHT31, LDR, BH1750 | Digital 1-Wire / I2C / ADC | CP-01, CP-02, CP-06, CP-07 {cite_cp("CP-07")} |
| Líquidos y suelo | pH, oxígeno disuelto, humedad capacitiva, boya/nivel | ADC / RS-485 / 4–20 mA | CP-04, CP-09, CP-10, CP-18 {cite_cp("CP-09")} |
| Seguridad y gas | MQ-2, MQ-135, impacto piezo, PIR/IR | ADC / Digital | CP-08, CP-11, CP-12, CP-20 {cite_cp("CP-08")} |
| Movimiento y salud | Efecto Hall, ultrasónico HC-SR04, oxigenación, GSR | Pulsos / PWM / I2C | CP-03, CP-05, CP-13, CP-14 {cite_cp("CP-13")} |

## 3. Acondicionamiento, calibración y deriva

Los sensores económicos (como DHT11 o MQ-2/MQ-135) presentan ruido térmico, tiempos de estabilización y deriva ante humedad [F121·p01]. Para evitar falsas alarmas se recomienda:

1. **Promediar o aplicar mediana móvil** sobre $N$ muestras deterministas.
2. **Aplicar histéresis** (banda muerta entre encendido y apagado) al accionar relés o bombas [F123·p01].
3. **Documentar fecha de calibración** y rango válido antes de emitir alertas normativas (como en NOMSense `{cite_cp("CP-06")}`).

## 4. Código base real del curso: DHT11 + pantalla OLED

Fragmento sanitizado de `Programacion/Arduino_IDE/Groove_platform/DTH11/DTH11.ino` [F124·p01]:

```cpp
{dht_sample}
```

{render_images(["CP-06", "CP-13"])}

## 5. Animación interactiva: estación multi-sensor

Ajusta los umbrales y observa cómo responden ventilación, riego y alerta ante perturbaciones ambientales deterministas:

:::anim iot-multi-sensor "Estación multi-sensor con respuesta a umbrales y actuadores acoplados [F121·p01]"

## 6. Casos ancla y retos sugeridos

{render_cp_bullets(["CP-06", "CP-13", "CP-14"])}

- **Práctica sugerida en el Laboratorio IoT:** *Estación Multi-Sensor Inteligente* (`multi-sensor`) en `IoT/lab.html`.
- **Fuentes:** `F106`=CP-06, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`, `F124`=`DTH11.ino`.
"""
        },
        {
            "num": "43",
            "slug": "iot-microcontroladores-firmware",
            "title": "IoT · Microcontroladores, ESP32 y firmware Arduino",
            "summary": "Diseño de firmware determinista en Arduino Uno/Mega y ESP32/ESP32-S3, máquinas de estados, lazo local seguro y el caso base de tres tanques (3Tanques.ino).",
            "cps": ["CP-02", "CP-15", "CP-16"],
            "body": f"""## 1. Selección del controlador: Uno, Mega, ESP32 y Raspberry Pi

En los 20 casos del Curso 02 predominan cuatro plataformas de cómputo embebido [F121·p01]:

- **Arduino Uno / Nano (ATmega328P):** ideal para sensado básico, prácticas U3/U4 de Sistemas Programables y lógica local robusta (`CP-02`, `CP-06`, `CP-15`) {cite_cp("CP-02")} {cite_cp("CP-15")}.
- **Arduino Mega (ATmega2560):** útil cuando se requieren múltiples puertos serie, relés y entradas analógicas (`CP-12`, `CP-15`) {cite_cp("CP-12")}.
- **ESP32 / ESP32-S3 (kit Freenove de laboratorio):** integra WiFi/BLE, ADC de 12 bits, PWM por hardware y doble núcleo (`CP-07`, `CP-09`, `CP-13`, `CP-14`) {cite_cp("CP-07")}.
- **Raspberry Pi como gateway:** concentra tráfico HTTP/LoRaWAN/MQTT y almacenamiento local (`CP-07`) {cite_cp("CP-07")}.

## 2. Arquitectura no bloqueante y máquinas de estados

Un error frecuente en prácticas iniciales es abusar de `delay()`, congelando la lectura de sensores de seguridad [F122·p01]. Todo firmware de producción IoT debe estructurarse con:

1. Temporización basada en `millis()` con periodo fijo de muestreo (`dt`).
2. Enumeración explícita de estados (`VACIO`, `MEDIO`, `LLENO`, `FALLA`).
3. **Separación entre lazo local y monitoreo remoto:** si cae WiFi o el servidor, el control crítico (temperatura de incubadora o corte de bomba) debe seguir operando [F121·p01].

## 3. Evolución del caso real `3Tanques.ino`

Código base encontrado en `Programacion/Arduino_IDE/UNO_platform/3Tanques/3Tanques.ino` [F123·p01]:

```cpp
{ino_sample}
```

Observa cómo el boceto original define `enum EstadosTanque {{VACIO, MEDIO, LLENO, FALLA}}` y la clase `sensorAgua`, dejando inconclusas las ramas `MEDIO`, `LLENO` y la clase `Tanque`. Ese vacío didáctico es el punto de partida exacto de la práctica **Sistema de Tres Tanques Acoplados** en el Laboratorio IoT (`IoT/lab.html`).

{render_images(["CP-02", "CP-16"])}

## 4. Simulación interactiva: sistema de tres tanques

:::anim iot-tres-tanques "Dinámica hidráulica de tres tanques con sensores de nivel, válvulas y bombas [F123·p01]"

## 5. Casos ancla de control local

{render_cp_bullets(["CP-02", "CP-15", "CP-16"])}

- **Fuentes:** `F102`=CP-02, `F107`=CP-07, `F112`=CP-12, `F115`=CP-15, `F116`=CP-16, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`.
"""
        },
        {
            "num": "44",
            "slug": "iot-conectividad-protocolos",
            "title": "IoT · Conectividad, buses serie y protocolos de telemetría",
            "summary": "Comparativa técnica de UART, I2C, SPI, RF24, Bluetooth, WiFi, LoRaWAN, HTTP y MQTT basada en CP-07, CP-08, CP-09 y CP-15.",
            "cps": ["CP-07", "CP-08", "CP-09", "CP-15"],
            "body": f"""## 1. Buses locales (placa a sensor) vs enlaces de red

En un dispositivo IoT coexisten dos capas de comunicación claramente diferenciadas [F121·p01]:

- **Buses locales de corto alcance:** UART/Serial USB (depuración y enlace Arduino↔PC/Python), I2C (`SDA`/`SCL`, pantallas OLED y sensores digitales con dirección única) y SPI (tarjetas microSD, radios RF24).
- **Enlaces inalámbricos y de transporte:** Bluetooth (enlace punto a punto sin internet, `CP-08`), WiFi (red local LAN/nube, `CP-09`), RF 2.4 GHz (malla doméstica económica, `CP-15`) y LoRa/LoRaWAN (zonas rurales de bajo consumo, `CP-04`, `CP-07`) {cite_cp("CP-08")} {cite_cp("CP-09")} {cite_cp("CP-15")}.

## 2. Matriz de selección de protocolo

| Protocolo | Alcance típico | Consumo | Caso de uso en Didaktikos |
|---|---|---|---|
| Serial USB / UART | < 3 m | Muy bajo | Telemetría local hacia GUI Python (`CP-06`, `CP-17`) {cite_cp("CP-06")} |
| I2C / SPI | < 1 m | Muy bajo | Sensores Grove, OLED SSD1306, microSD (`DTH11.ino`) [F124·p01] |
| RF24 (2.4 GHz) | 10–100 m | Bajo | Red entre nodos Mega/Uno/Nano (`CP-15`) {cite_cp("CP-15")} |
| Bluetooth / BLE | 10–30 m | Bajo | Lecturas móviles sin red celular (`CP-08`) {cite_cp("CP-08")} |
| WiFi + HTTP/MQTT | 30–100 m | Medio-Alto | Nodos ESP32 + tableros en tiempo real (`CP-07`, `CP-09`) {cite_cp("CP-07")} |
| LoRa / LoRaWAN | 2–10 km | Muy bajo | Agro, agua y riesgo rural sin cobertura (`CP-04`, `CP-07`) {cite_cp("CP-04")} |

## 3. Animación interactiva: arquitectura de buses y tramas

:::anim iot-protocolos-bus "Comparador visual de flujos UART, I2C, SPI y MQTT entre nodo y servidor [F121·p01]"

## 4. Diseño de tramas ligeras y resilientes

Para facilitar el parseo desde **Python** y evitar corrupción en enlaces serie/inalámbricos, usa tramas estructuradas CSV o JSON compacto terminadas en `\\n` con marca de tiempo relativa (`ms`), identificador de nodo y código de estado [F122·p01]:

```text
T1=72.5,T2=54.0,T3=38.2,B1=1,B2=0,V12=1,ALARM=0
```

{render_images(["CP-07", "CP-09"])}

## 5. Casos ancla de conectividad

{render_cp_bullets(["CP-07", "CP-08", "CP-09", "CP-15"])}

- **Fuentes:** `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F108`=CP-08, `F109`=CP-09, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F124`=`DTH11.ino`.
"""
        },
        {
            "num": "45",
            "slug": "iot-datos-nube-tableros",
            "title": "IoT · Datos, interfaces Python, nube y tableros",
            "summary": "De la lectura serial al tablero web: diseño de interfaces Python para telemetría, almacenamiento relacional, APIs seguras y toma de decisiones basada en evidencia.",
            "cps": ["CP-07", "CP-09", "CP-10", "CP-12"],
            "body": f"""## 1. Principio clave: del dato a la decisión

Recopilar lecturas sin umbral ni acción útil no genera valor. La base de conocimiento del Curso 02 resume esta regla con claridad: cada tablero debe responder a una decisión operativa concreta (activar riego, despachar alerta, calibrar sensor o detener una bomba) [F121·p01].

## 2. Arquitectura de software observada en los casos

El repertorio de `Curso 02 - Aprender IoT` muestra tres niveles de madurez tecnológica [F121·p01]:

1. **Estación local Python:** lectura por serial USB, validación de trama, registro CSV/SQLite y visualización en tiempo real (`CP-06`, `CP-12`) {cite_cp("CP-06")} {cite_cp("CP-12")}.
2. **Backend LAN / microservicios:** API REST (Node/NestJS/Python) + base relacional (MySQL/MariaDB) protegida con sesión/JWT (`CP-07`, `CP-15`) {cite_cp("CP-07")} {cite_cp("CP-15")}.
3. **Analítica y predicción:** contenedores y modelos de series de tiempo (p.ej., LSTM en calidad acuícola `CP-10`) {cite_cp("CP-10")}.

## 3. Contrato de interfaz Python en el Laboratorio IoT

En `IoT/lab.html`, el script Python del alumno recibe tramas producidas por el firmware Arduino y debe:

- Parsear cada campo numérico validando rangos físicos.
- Detectar anomalías (p.ej., nivel de tanque crítico o exceso térmico).
- Retornar comandos de control o alertas estructuradas hacia el gemelo animado.

## 4. Calidad de datos y trazabilidad

Toda serie almacenada debe conservar: identificador de dispositivo, timestamp UTC, unidad física, estado de calibración y bandera de validez (`OK` / `OUT_OF_RANGE` / `SENSOR_FAULT`) [F121·p01].

{render_images(["CP-10", "CP-12"])}

## 5. Casos ancla de datos y tableros

{render_cp_bullets(["CP-07", "CP-09", "CP-10", "CP-12"])}

- **Fuentes:** `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F112`=CP-12, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`.
"""
        },
        {
            "num": "46",
            "slug": "iot-agro-agua-ambiente",
            "title": "IoT · Aplicaciones en agro, agua y medio ambiente",
            "summary": "Síntesis de casos reales de agricultura protegida, acuicultura, riego autónomo y monitoreo de suelos: CP-01, CP-04, CP-09, CP-10, CP-18 y CP-19.",
            "cps": ["CP-01", "CP-04", "CP-09", "CP-10", "CP-18"],
            "body": f"""## 1. El sector agro-hídrico como laboratorio natural de IoT

Siete de los veinte casos del Curso 02 atacan problemas reales de campo en México: humedad y temperatura de cultivo protegido, análisis rápido de suelo, calidad de agua en acuicultura y riego autónomo [F121·p01].

## 2. Variables críticas y retos ambientales

| Dominio | Variables medidas | Riesgo físico a controlar | Caso |
|---|---|---|---|
| Agricultura protegida | Temp. aire/suelo, humedad, UV, luz | Estrés térmico e ineficiencia de riego | CP-01, CP-18 {cite_cp("CP-01")} {cite_cp("CP-18")} |
| Diagnóstico de suelo | pH, humedad, temperatura | Costo y demora de análisis de laboratorio | CP-04 {cite_cp("CP-04")} |
| Acuicultura | Oxígeno disuelto, pH, temperatura | Mortalidad masiva por hipoxia | CP-09, CP-10 {cite_cp("CP-09")} {cite_cp("CP-10")} |
| Agroindustria mezcal | Propiedades de suelo y erosión | Pérdida de trazabilidad en proceso | CP-19 {cite_cp("CP-19")} |

## 3. Autonomía energética y conectividad rural

En campo rara vez hay toma de red ni WiFi confiable. Por ello se combinan paneles solares (`CP-01`, `CP-18`), nodos de bajo consumo (`CP-10`) y enlaces LoRa/registro local (`CP-04`) [F121·p01].

## 4. Diseño de encapsulado y mantenimiento

Las sondas sumergibles (pH y oxígeno disuelto) y sensores de humedad de suelo sufren corrosión y biofouling; el diseño debe contemplar conectores sellados, acceso para limpieza y curvas periódicas de recalibración {cite_cp("CP-09")}.

{render_images(["CP-01", "CP-04"])}

## 5. Casos ancla de agro y agua

{render_cp_bullets(["CP-01", "CP-04", "CP-09", "CP-10", "CP-18"])}

- **Fuentes:** `F101`=CP-01, `F104`=CP-04, `F109`=CP-09, `F110`=CP-10, `F118`=CP-18, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`.
"""
        },
        {
            "num": "47",
            "slug": "iot-wearables-salud",
            "title": "IoT · Wearables, telemetría biométrica y movilidad",
            "summary": "Consideraciones de diseño electrónico, ergonomía, autonomía y confiabilidad de alertas en dispositivos vestibles y de salud (CP-03, CP-05, CP-13 y CP-14).",
            "cps": ["CP-03", "CP-05", "CP-13", "CP-14"],
            "body": f"""## 1. De los sensores de banco a los dispositivos vestibles

El diseño de wearables (reforzado en `Diseño de dispositivos wereables 2024`) exige optimizar simultáneamente tamaño, peso, consumo energético, encapsulado y comodidad para el usuario [F121·p01] [F122·p01].

## 2. Arquitectura típica IoMT y de movilidad personal

1. **Sensor biométrico o cinemático:** respuesta galvánica de piel (GSR), oxigenación (`CP-03`), signos vitales (`CP-05`) o efecto Hall magnético para odometría (`CP-13`, `CP-14`) {cite_cp("CP-03")} {cite_cp("CP-05")} {cite_cp("CP-13")} {cite_cp("CP-14")}.
2. **Procesamiento de bajo consumo:** sueño profundo (`deep sleep`) en ESP32 entre ventanas de muestreo.
3. **Alerta local y remota:** vibración/LED inmediato en el cuerpo más notificación por BLE/WiFi solo cuando se rebasa un umbral confirmado.

## 3. Confiabilidad, falsos positivos y ética

En aplicaciones de salud (`CP-03`, `CP-05`), un falso negativo puede resultar crítico y un falso positivo genera fatiga de alarmas. Ningún prototipo académico debe presentarse como dispositivo médico certificado sin validación clínica y regulatoria [F121·p01].

## 4. Ruta progresiva: de embebido a conectado

`CP-13` (BiciPremium) y `CP-14` (CycloTime) funcionan hoy como sistemas embebidos sin conexión (`EMBEBIDO_SIN_CONEXION`). El reto ideal de Nivel 2 consiste en añadir registro en memoria y sincronización BLE sin agotar la batería {cite_cp("CP-14")}.

{render_images(["CP-03", "CP-05"])}

## 5. Casos ancla de wearables y salud

{render_cp_bullets(["CP-03", "CP-05", "CP-13", "CP-14"])}

- **Fuentes:** `F103`=CP-03, `F105`=CP-05, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Diseño de dispositivos wereables 2024`.
"""
        },
        {
            "num": "48",
            "slug": "iot-industria40-automatizacion",
            "title": "IoT · Industria 4.0, IIoT y automatización de procesos",
            "summary": "Instrumentación de procesos productivos y plataformas móviles de inspección con énfasis en la regla de proceso previo a la tecnología (CP-07, CP-08 y CP-19).",
            "cps": ["CP-07", "CP-08", "CP-19"],
            "body": f"""## 1. La regla de oro del IIoT: primero el proceso, luego el sensor

La conferencia de referencia **Tuletto / Sagrado Agave** aporta el principio rector de toda transformación digital industrial: *«proceso malo + tecnología = proceso malo más rápido»* [F121·p01]. Antes de desplegar nodos ESP32 o gateways, se debe mapear, estandarizar y medir la línea base del proceso real {cite_cp("CP-19")}.

## 2. Patrones IIoT en el Curso 02

- **Monitoreo de planta y bienestar laboral (`CP-07` SensorVital):** red de nodos con ESP32 + Grove Shield transmitiendo cada 5 s hacia gateway Raspberry Pi y API protegida con JWT {cite_cp("CP-07")}.
- **Inspección móvil de riesgo (`CP-08` VelDron):** dron portátil con sensores MQ-2/MQ-135 y enlace Bluetooth directo sin depender de internet ni red celular en zonas de difícil acceso {cite_cp("CP-08")}.
- **Trazabilidad agroindustrial (`CP-19` Sagrado Agave):** integración de sensores de suelo in situ con software de gestión productiva en destilería de mezcal {cite_cp("CP-19")}.

## 3. Disponibilidad y seguridad operativa

En entornos industriales, una caída de red jamás debe dejar actuadores energizados indefinidamente. Se implementan *watchdog timers*, estados seguros (*fail-safe*) y separación de red de sensores frente a red administrativa [F121·p01].

## 4. Relación con el bus CAN y electromovilidad

La experiencia en diagnóstico automotriz (`SimuCANBus` y `escaner/`) de Didaktikos comparte principios directos con IIoT: tramas deterministas, arbitración, aislamiento galvánico y trazabilidad de fallas por código [F121·p01].

{render_images(["CP-08", "CP-19"])}

## 5. Casos ancla de Industria 4.0

{render_cp_bullets(["CP-07", "CP-08", "CP-19"])}

- **Fuentes:** `F107`=CP-07, `F108`=CP-08, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`.
"""
        },
        {
            "num": "49",
            "slug": "iot-domotica-espacios-inteligentes",
            "title": "IoT · Domótica y espacios inteligentes",
            "summary": "Diseño de nodos coordinados para viviendas, bibliotecas y aulas: control remoto por RF 2.4 GHz, conteo de personas, automatización y migración de local a red (CP-15, CP-17 y CP-20).",
            "cps": ["CP-15", "CP-17", "CP-20"],
            "body": f"""## 1. Arquitectura multinodo para espacios físicos

A diferencia de un nodo aislado, la domótica requiere coordinar sensores de presencia, iluminación, puertas y energía a través de varias habitaciones o zonas [F121·p01].

## 2. Caso histórico real: Bambú Casa Inteligente (`CP-15`)

Combina placas Arduino Mega, Uno y Nano enlazadas por transceptores **RF24 (2.4 GHz)** con una interfaz de escritorio en C# y base de datos MySQL {cite_cp("CP-15")}. Representa un excelente puente entre redes locales propietarias y soluciones modernas ESP32 + MQTT.

## 3. Conteo de aforo y seguridad perimetral

- **Biblioteca (`CP-17`):** hardware contador de personas enlazado por USB/serial a una base de datos local; gran oportunidad de modernización hacia dashboard web sin exponer datos personales {cite_cp("CP-17")}.
- **Protección de cristales (`CP-20` TechGuard):** sensor de impacto y sirena local que ilustra cómo añadir notificación cifrada IoT manteniendo disparo local inmediato {cite_cp("CP-20")}.

## 4. Evolución recomendada en clase

Convertir cualquier prototipo local (`EMBEBIDO_SIN_CONEXION`) en un sistema conectado requiere: (1) definir el protocolo de tramas, (2) añadir autenticación de nodo, (3) almacenar históricos y (4) asegurar modo autónomo ante pérdida de enlace [F121·p01].

{render_images(["CP-15", "CP-17"])}

## 5. Casos ancla de domótica

{render_cp_bullets(["CP-15", "CP-17", "CP-20"])}

- **Fuentes:** `F115`=CP-15, `F117`=CP-17, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`.
"""
        },
        {
            "num": "50",
            "slug": "iot-seguridad-etica-privacidad",
            "title": "IoT · Seguridad, ética y privacidad desde el diseño",
            "summary": "Buenas prácticas obligatorias para firmware, APIs y datos sensibles: cero credenciales embebidas, JWT, sandbox de ejecución, anonimización y responsabilidad normativa.",
            "cps": ["CP-03", "CP-05", "CP-06", "CP-11", "CP-20"],
            "body": f"""## 1. Superficie de ataque en sistemas IoT

Todo nodo conectado expone interfaces físicas (UART/USB), radioeléctricas (WiFi/BLE/LoRa) y de red (APIs/bases de datos). En proyectos escolares el descuido más común es dejar contraseñas WiFi, tokens e IPs privadas directamente en archivos `.ino` o `.py` [F121·p01].

## 2. Reglas de seguridad obligatorias en Didaktikos

1. **Cero secretos en repositorios:** sustituir siempre SSID, passwords y tokens por placeholders (`YOUR_WIFI_SSID`, `REDACTED_TOKEN`) o variables de entorno.
2. **Autenticación y cifrado:** seguir el patrón de `CP-07` (API protegida con JWT) y TLS en tránsito en producción {cite_cp("CP-07")}.
3. **Ejecución aislada (sandbox):** en el Laboratorio IoT de Didaktikos, el código Arduino y Python se compila y evalúa exclusivamente en servidor aislado con límites de CPU/memoria, timeout estricto y cero `eval()` en el navegador.

## 3. Privacidad de datos biométricos y de ubicación

Los proyectos de salud y asistencia (`CP-03` MI FAV, `CP-05` Beat) y acceso (`CP-12` Access) manejan datos sensibles {cite_cp("CP-03")} {cite_cp("CP-05")} {cite_cp("CP-12")}. Aplicar **minimización de datos**, consentimiento informado y retención acotada es parte de la rúbrica de evaluación.

## 4. Seguridad física y fail-safe

Ante fallo de sensor (p.ej., señal `FALLA` en `3Tanques.ino` [F123·p01] o lectura `NaN` en DHT11), el firmware debe apagar bombas/resistencias de potencia y emitir alerta verificable.

{render_images(["CP-11", "CP-20"])}

## 5. Casos ancla de ética y seguridad

{render_cp_bullets(["CP-03", "CP-05", "CP-06", "CP-11", "CP-20"])}

- **Fuentes:** `F103`=CP-03, `F105`=CP-05, `F106`=CP-06, `F107`=CP-07, `F111`=CP-11, `F112`=CP-12, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`, `F123`=`3Tanques.ino`.
"""
        },
        {
            "num": "51",
            "slug": "iot-negocio-prototipado-casos",
            "title": "IoT · Del prototipo al modelo de negocio y rutas de proyecto",
            "summary": "Método de 8 pasos de ideación observado en InnovaTecNM y residencias ITZ, rutas graduadas Nivel 1–3, costos orientativos (BOM) y banco de ideas para nuevos proyectos.",
            "cps": ["CP-01", "CP-02", "CP-04", "CP-10", "CP-12", "CP-19"],
            "body": f"""## 1. Método de 8 pasos observado en el Curso 02

El análisis transversal de los 20 casos reales revela una secuencia consistente para transformar una idea en prototipo defendible [F121·p01]:

1. Detectar un dolor local o regulatorio (`NOMs`, mortalidad acuícola, robos, energía).
2. Hacer vigilancia tecnológica (patentes, mercado y soluciones previas).
3. Reducir el problema a una variable física medible.
4. Diseñar el flujo **dato → decisión → acción** antes de comprar hardware.
5. Prototipar con el mínimo viable (Arduino/ESP32 + sensor + salida visible).
6. Validar con datos reales (calibración, deriva y ruido).
7. Construir el modelo de negocio (usuario, valor, canal, costos y aliados).
8. Presentar evidencia reproducible: memoria, demo y *pitch*.

## 2. Tres rutas de proyecto para el estudiante

Según `91_RUTAS_PROYECTO.md` [F125·p01]:

- **Nivel 1 · Medir y avisar (4–8 h):** un sensor, un microcontrolador y una acción visible (`CP-06`, `CP-13`, `CP-14`) {cite_cp("CP-06")}.
- **Nivel 2 · Registrar y comunicar (8–10 h):** 2–3 sensores, registro local/SD, WiFi/BLE y tablero (`CP-02`, `CP-07`, `CP-09`, `CP-12`, `CP-18`) {cite_cp("CP-02")} {cite_cp("CP-09")}.
- **Nivel 3 · Red, nube y negocio (10–12 h):** nodos + gateway (LoRa/MQTT/HTTP), base de datos, dashboard, seguridad, calibración y plan de negocio (`CP-05`, `CP-10`, `CP-11`, `CP-15`, `CP-16`, `CP-19`) {cite_cp("CP-10")} {cite_cp("CP-19")}.

## 3. Modelos de negocio recurrentes

- **Suscripción mensual:** reduce la barrera de inversión inicial (`CP-07`, `CP-09`) {cite_cp("CP-07")} {cite_cp("CP-09")}.
- **Hardware + calibración/soporte:** ingreso inicial más recurrencia técnica (`CP-02`, `CP-06`, `CP-08`) {cite_cp("CP-06")}.
- **Híbrido renta/venta + niveles freemium/premium** (`CP-11`) {cite_cp("CP-11")}.
- **Modelo dual ahorro + publicidad** (`CP-12`) {cite_cp("CP-12")}.

{render_images(["CP-01", "CP-19"])}

## 4. Casos ancla de negocio e integración

{render_cp_bullets(["CP-01", "CP-04", "CP-10", "CP-12", "CP-19"])}

- **Fuentes:** `F101`=CP-01, `F102`=CP-02, `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F111`=CP-11, `F112`=CP-12, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`, `F125`=`91_RUTAS_PROYECTO.md`.
"""
        },
    ]

    WIKI_ARTICLES.mkdir(parents=True, exist_ok=True)
    for spec in articles_spec:
        fname = f"{spec['num']}-{spec['slug']}.md"
        content = f"# {spec['title']}\n\n> **Resumen didáctico.** {spec['summary']}\n\n{spec['body'].strip()}\n"
        (WIKI_ARTICLES / fname).write_text(content, encoding="utf-8")

    # Documentación consolidada en Simulador/IoT/
    (IOT_OUT / "README.md").write_text(
        """# Módulo IoT y Sistemas Programables · Didaktikos®

Estructura oficial del curso **Aprender IoT** en Didaktikos:

- **`GUIA_WIKI_IOT.md`** — Síntesis curricular de los 10 ejes (`f42`–`f51`) integrados en `Simulador/wiki/`.
- **`CASOS_DE_ESTUDIO.md`** — Catálogo didáctico de los 20 casos reales (`CP-01`–`CP-20`) de concursos, residencias, conferencias y Sistemas Programables.
- **`RETOS_ESTUDIANTE.md`** — Retos guiados y abiertos por nivel (Nivel 1, Nivel 2 y Nivel 3).
- **`REPERTORIO_CODIGO.md`** — Inventario sanitizado de programas Arduino (`.ino`) y Python (`.py`) de `Curso 02 - Aprender IoT/`.
- **`lab.html`** — Laboratorio Interactivo IoT (editor Arduino + Python, compilador/verificador en servidor y animaciones deterministas de **Tres Tanques** y **Estación Multi-Sensor**).
- **`iot-data.js`** — Payload offline (`file://`) con casos, plantillas de código y trazas de referencia.
""",
        encoding="utf-8",
    )

    # GUIA_WIKI_IOT.md
    guia_lines = [
        "# Guía Maestra del Wiki IoT · Didaktikos® (f42–f51)",
        "",
        "Compendio alineado con `Curso 02 - Aprender IoT/Casos prácticos/00_MAPA_DIDACTICO.md` y la materia **Sistemas Programables** (Ing. en Sistemas).",
        "",
        "| Artículo | Archivo Wiki | Tema |",
        "|---|---|---|",
    ]
    for s in articles_spec:
        guia_lines.append(f"| `f{s['num']}` | `wiki/articles/{s['num']}-{s['slug']}.md` | {s['title']} |")
    guia_lines += [
        "",
        "## Corpus visual curado",
        f"- **138 imágenes** curadas y deduplicadas en `Curso 02 - Aprender IoT/Imagenes extraidas/` (`indice_imagenes.csv` + `catalogo_imagenes.md`).",
        f"- **Copias web optimizadas** en `Simulador/site/media/wiki/iot/` (`manifest.json`).",
    ]
    (IOT_OUT / "GUIA_WIKI_IOT.md").write_text("\n".join(guia_lines) + "\n", encoding="utf-8")

    # CASOS_DE_ESTUDIO.md
    casos_md = [
        "# Casos de Estudio y Proyectos Reales · IoT Didaktikos",
        "",
        f"Total: **{len(casos)} casos** (`CP-01`–`CP-20`) provenientes de concursos InnovaTecNM, residencias profesionales, conferencias y proyectos de **Sistemas Programables**.",
        "",
        "| ID | Proyecto | Origen | Año | Nivel IoT | Módulos | Confianza | Resumen |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for c in casos:
        mods = ", ".join(c.get("modulos", []))
        res = c.get("resumen", "").replace("\n", " ").replace("|", "/")
        casos_md.append(
            f"| `{c['id']}` | **{c['nombre']}** | {c['origen']} | {c['anio']} | `{c['nivel_iot']}` | {mods} | {c['confianza']} | {res[:180]}… |"
        )
    (IOT_OUT / "CASOS_DE_ESTUDIO.md").write_text("\n".join(casos_md) + "\n", encoding="utf-8")

    # RETOS_ESTUDIANTE.md
    (IOT_OUT / "RETOS_ESTUDIANTE.md").write_text(
        """# Retos para el Estudiante · Laboratorio IoT

## Reto 1 (Nivel 1 · Básico) · Estación Multi-Sensor con Histéresis
- **Inspiración:** `CP-06` NOMSense, `CP-13` BiciPremium, `CP-14` CycloTime y `DTH11.ino`.
- **Objetivo:** Leer temperatura, humedad de suelo, gas MQ y luz; activar ventilación si `temp >= 30 °C` (apagar si `temp <= 27 °C`), riego si `humSuelo <= 35 %` (apagar si `>= 55 %`) y alarma inmediata si `gasPpm >= 400`.
- **Entregable:** Firmware Arduino (`.ino`) compilable + script Python (`.py`) que parsee la trama CSV y emita alertas.

## Reto 2 (Nivel 2 · Intermedio) · Sistema de Tres Tanques Acoplados
- **Inspiración:** `3Tanques.ino` (Sistemas Programables) y `CP-09` Aqua-sense.
- **Objetivo:** Completar la máquina de estados `VACIO`, `MEDIO`, `LLENO`, `FALLA` del boceto real `3Tanques.ino` y controlar `B1` (alimentación), `V12`, `V23` y `B2` (recirculación) evitando rebose (`> 95 %`), trabajo en seco (`< 10 %`) y atendiendo fallas de sensor (`vacio <= 255 && lleno >= 512`).
- **Entregable:** Firmware Arduino (`.ino`) + interfaz Python (`.py`) verificada en el Laboratorio IoT (`IoT/lab.html`).

## Reto 3 (Nivel 3 · Avanzado) · Migración de Prototipo Local a Nodo Conectado
- **Inspiración:** `CP-15` Bambú, `CP-16` Incubadora IoTec, `CP-17` Contador de biblioteca, `CP-19` Sagrado Agave.
- **Objetivo:** Diseñar la arquitectura de un caso `EMBEBIDO_SIN_CONEXION` o `POR_CONFIRMAR` agregando protocolo de tramas, autenticación segura sin secretos embebidos, lazo local *fail-safe*, BOM y modelo de negocio.
""",
        encoding="utf-8",
    )

    # REPERTORIO_CODIGO.md
    rep_lines = [
        "# Repertorio de Programas IoT (Arduino y Python)",
        "",
        f"Total inventariado (sin `build/`, `_inventario/`, `esptool/`): **{len(prog_inv)} archivos** "
        f"({sum(1 for x in prog_inv if x['lenguaje'].startswith('Arduino'))} Arduino `.ino`, "
        f"{sum(1 for x in prog_inv if x['lenguaje']=='Python')} Python `.py`).",
        "",
        "> **Nota de seguridad:** Todo código extraído hacia el portal se sanitiza para eliminar SSIDs, contraseñas, tokens o IPs privadas.",
        "",
        "| Lenguaje | Categoría | Archivo | Ruta relativa en `Curso 02 - Aprender IoT/` |",
        "|---|---|---|---|",
    ]
    for r in prog_inv[:120]:
        rep_lines.append(f"| {r['lenguaje']} | {r['categoria']} | `{r['archivo']}` | `{r['ruta']}` |")
    if len(prog_inv) > 120:
        rep_lines.append(f"\n*Se muestran 120 de {len(prog_inv)} programas; la tabla prioriza sketches didácticos y firmware.*")
    (IOT_OUT / "REPERTORIO_CODIGO.md").write_text("\n".join(rep_lines) + "\n", encoding="utf-8")

    # Payload offline Simulador/IoT/iot-data.js
    casos_slim = [
        {
            "id": c["id"],
            "nombre": c["nombre"],
            "origen": c["origen"],
            "anio": str(c["anio"]),
            "nivel": c["nivel_iot"],
            "dificultad": c.get("dificultad", 2),
            "horas": c.get("horas", ""),
            "modulos": c.get("modulos", []),
            "resumen": c.get("resumen", ""),
            "confianza": c.get("confianza", "B"),
        }
        for c in casos
    ]

    practices = [
        {
            "id": "tres_tanques",
            "titleKey": "iot_prac_tanks_title",
            "descKey": "iot_prac_tanks_desc",
            "level": 2,
            "sourceCase": "3Tanques.ino · CP-09 Aqua-sense",
            "arduinoStarter": """// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
// Practica: Sistema de Tres Tanques Acoplados (base: 3Tanques.ino)
enum EstadosTanque { VACIO, MEDIO, LLENO, FALLA };

// Variables de proceso inyectadas por el verificador (0..100 %)
// Entradas: h1, h2, h3 (nivel %), faultSensor (bool)
// Salidas:  b1 (bomba llenado T1), v12, v23, b2 (bomba descarga), alarm

void controlTanques(float h1, float h2, float h3, bool faultSensor,
                    bool &b1, bool &v12, bool &v23, bool &b2, bool &alarm) {
  if (faultSensor) {
    b1 = false; v12 = false; v23 = false; b2 = false; alarm = true;
    return;
  }
  alarm = (h1 > 95.0f || h2 > 95.0f || h3 > 95.0f);

  // Histeresis de alimentacion en Tanque 1
  if (h1 < 65.0f) b1 = true;
  else if (h1 >= 88.0f) b1 = false;

  // Transferencia T1 -> T2
  v12 = (h1 > 20.0f && h2 < 75.0f);

  // Transferencia T2 -> T3
  v23 = (h2 > 20.0f && h3 < 70.0f);

  // Bomba de descarga T3 protegida contra trabajo en seco
  b2 = (h3 > 25.0f);
}
""",
            "pythonStarter": """# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
# Interfaz Python para telemetria del Sistema de Tres Tanques
def procesar_trama(linea: str) -> dict:
    partes = dict(kv.split("=") for kv in linea.strip().split(",") if "=" in kv)
    h1 = float(partes.get("h1", 0))
    h2 = float(partes.get("h2", 0))
    h3 = float(partes.get("h3", 0))
    alarm = int(partes.get("alarm", 0)) == 1
    rebose = max(h1, h2, h3) > 95.0
    return {
        "h1": round(h1, 1),
        "h2": round(h2, 1),
        "h3": round(h3, 1),
        "promedio": round((h1 + h2 + h3) / 3.0, 1),
        "alerta": bool(alarm or rebose),
        "estado": "ALARMA" if (alarm or rebose) else "NORMAL",
    }
""",
            "criteria": [
                {"id": "compiles", "label": "Sintaxis válida (Arduino C++ / Python)"},
                {"id": "no_overflow", "label": "Sin desbordamiento (>95 %) en T1, T2 y T3"},
                {"id": "no_dry_run", "label": "Bomba B2 protegida contra trabajo en seco (T3 > 10 %)"},
                {"id": "fault_safe", "label": "Estado fail-safe ante falla de sensor"},
                {"id": "py_parse", "label": "Python decodifica tramas y activa alerta"},
            ],
        },
        {
            "id": "multi_sensor",
            "titleKey": "iot_prac_multi_title",
            "descKey": "iot_prac_multi_desc",
            "level": 1,
            "sourceCase": "DTH11.ino · CP-02 · CP-06 · CP-18",
            "arduinoStarter": """// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
// Practica: Estacion Multi-Sensor Inteligente (base: DTH11.ino + CP-18)
// Entradas: tempC, humSuelo (%), gasPpm, luzLux
// Salidas:  fanPwm (0..255), riegoOn, alarmaGas, luzApoyo

void controlEstacion(float tempC, float humSuelo, float gasPpm, float luzLux,
                     int &fanPwm, bool &riegoOn, bool &alarmaGas, bool &luzApoyo) {
  // Ventilador proporcional/histeresis ante alta temperatura
  if (tempC >= 32.0f) fanPwm = 255;
  else if (tempC >= 28.0f) fanPwm = 160;
  else if (tempC <= 26.0f) fanPwm = 0;

  // Riego automatico por humedad de suelo
  if (humSuelo <= 35.0f) riegoOn = true;
  else if (humSuelo >= 55.0f) riegoOn = false;

  // Seguridad de gas (MQ-2 / MQ-135)
  alarmaGas = (gasPpm >= 400.0f);
  if (alarmaGas) fanPwm = 255;

  // Iluminacion suplementaria
  luzApoyo = (luzLux < 250.0f);
}
""",
            "pythonStarter": """# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
# Interfaz Python para Estacion Multi-Sensor
def analizar_estacion(linea: str) -> dict:
    p = dict(kv.split("=") for kv in linea.strip().split(",") if "=" in kv)
    temp = float(p.get("temp", 22))
    hum = float(p.get("hum", 50))
    gas = float(p.get("gas", 120))
    luz = float(p.get("luz", 500))
    riesgo = gas >= 400 or temp >= 36
    return {
        "temp": round(temp, 1),
        "hum": round(hum, 1),
        "gas": round(gas, 0),
        "luz": round(luz, 0),
        "riego_sugerido": hum <= 35,
        "riesgo": riesgo,
        "estado": "CRITICO" if riesgo else "OK",
    }
""",
            "criteria": [
                {"id": "compiles", "label": "Sintaxis válida (Arduino C++ / Python)"},
                {"id": "thermal_ctrl", "label": "Ventilador responde a sobretemperatura (>= 28 °C)"},
                {"id": "irrigation", "label": "Riego activa en sequía (<= 35 %) y apaga >= 55 %"},
                {"id": "gas_safety", "label": "Alarma + ventilación máxima ante pico de gas (>= 400 ppm)"},
                {"id": "py_parse", "label": "Python detecta riesgo y riego sugerido"},
            ],
        },
    ]

    data_js = (
        "/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */\n"
        "/**\n"
        " * Payload offline del Módulo IoT Didaktikos (compatible con file://).\n"
        " * Generado por: python tools/build-iot-content.py\n"
        " */\n"
        "window.IOT_DATA = "
        + json.dumps({
            "version": "1.0",
            "casesCount": len(casos),
            "imagesCount": len(manifest),
            "programsCount": len(prog_inv),
            "cases": casos_slim,
            "practices": practices,
            "featuredImages": manifest[:18],
        }, ensure_ascii=False, indent=2)
        + ";\n"
    )
    (IOT_OUT / "iot-data.js").write_text(data_js, encoding="utf-8")

    print(
        f"OK: 10 artículos wiki (f42-f51) + 5 docs en Simulador/IoT/ + iot-data.js "
        f"({len(casos)} casos, {len(manifest)} imgs, {len(prog_inv)} programas)"
    )


if __name__ == "__main__":
    main()
