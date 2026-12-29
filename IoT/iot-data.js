/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Payload offline del Módulo IoT Didaktikos (compatible con file://).
 * Generado por: python tools/build-iot-content.py
 */
window.IOT_DATA = {
  "version": "1.0",
  "casesCount": 20,
  "imagesCount": 138,
  "programsCount": 361,
  "cases": [
    {
      "id": "CP-01",
      "nombre": "Grow Advisor",
      "origen": "CONCURSO",
      "anio": "2022",
      "nivel": "POR_CONFIRMAR",
      "dificultad": 2,
      "horas": "6–8 h (5 sesiones)",
      "modulos": [
        "AGRO",
        "SENS",
        "DATOS",
        "NEGOCIO"
      ],
      "resumen": "Dispositivo sensor de crecimiento para cultivos de agricultura protegida (invernaderos, macrotúneles y malla sombra). Integra en un solo nodo la medición de temperatura ambiental, temperatura del suelo, calidad del aire, luminosidad y humedad ambiental, además del control de radiación ultravioleta; almacena los datos y los pone a disposición para consulta y análisis, con paneles solares como fuente principal de energía.",
      "confianza": "B/C"
    },
    {
      "id": "CP-02",
      "nombre": "IncubEggs",
      "origen": "MIXTO",
      "anio": "2021–2023",
      "nivel": "IOT_CONECTADO",
      "dificultad": 2,
      "horas": "8–10 h (5–6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "DATOS",
        "NEGOCIO"
      ],
      "resumen": "Incubadora automatizada, monitoreable y controlable a través de una aplicación móvil. Mide temperatura, humedad y ventilación, automatiza el volteo y avisa cuando algún parámetro sale de rango; busca ser accesible para pequeños y medianos avicultores y emprendedores.",
      "confianza": "B"
    },
    {
      "id": "CP-03",
      "nombre": "MI FAV",
      "origen": "CONCURSO",
      "anio": "2023",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "8–10 h (5–6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "WEAR",
        "DATOS",
        "ETICA"
      ],
      "resumen": "Pulsera de monitoreo y alertamiento para personas vulnerables. Integra sensores de respuesta galvánica (estrés), oxigenación y ritmo cardíaco, identificación por RFID, alertas por vibración, sonido y luz, y una aplicación móvil con visualización en tiempo real.",
      "confianza": "B/C"
    },
    {
      "id": "CP-04",
      "nombre": "Tlallinnova",
      "origen": "CONCURSO",
      "anio": "2023",
      "nivel": "POR_CONFIRMAR",
      "dificultad": 2,
      "horas": "6–8 h (5 sesiones)",
      "modulos": [
        "AGRO",
        "SENS",
        "DATOS",
        "NEGOCIO"
      ],
      "resumen": "Servicio de análisis de suelo para viabilidad de cultivos: sensores + análisis de datos con inteligencia artificial en la nube para evaluar nutrientes y recomendar manejo; se plantea una línea de sensores y suscripciones.",
      "confianza": "B/C"
    },
    {
      "id": "CP-05",
      "nombre": "Beat",
      "origen": "CONCURSO",
      "anio": "2024",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "8–10 h (5–6 sesiones)",
      "modulos": [
        "WEAR",
        "DATOS",
        "ETICA",
        "NEGOCIO"
      ],
      "resumen": "Dispositivo médico corporal y software IoMT para detección temprana de infarto: monitorea signos vitales mediante sensores, analiza los datos en una aplicación móvil y envía alertas automáticas a un familiar y al 911 con la ubicación geográfica.",
      "confianza": "B/C"
    },
    {
      "id": "CP-06",
      "nombre": "NOMSense",
      "origen": "CONCURSO",
      "anio": "2025",
      "nivel": "IOT_CONECTADO",
      "dificultad": 2,
      "horas": "6–8 h (5 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "DATOS",
        "ETICA"
      ],
      "resumen": "Sistema de monitoreo ambiental laboral con sensores Arduino y una interfaz en Python. Mide iluminación, ruido, vibración, humedad y temperatura, compara las lecturas contra umbrales de las NOMs y genera alertas visuales y sonoras en una computadora.",
      "confianza": "B"
    },
    {
      "id": "CP-07",
      "nombre": "SensorVital",
      "origen": "CONCURSO",
      "anio": "2025",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "CONECT",
        "DATOS",
        "IND"
      ],
      "resumen": "Sistema IoT para minas subterráneas: nodos ESP32 con sensores ambientales (temperatura/humedad, luz, sonido y gas MQ-2114L) que envían datos por HTTP o LoRaWAN a un gateway Raspberry Pi y a una plataforma web NestJS/MySQL/Angular, con alertas y predicción de mantenimiento con IA.",
      "confianza": "A/B"
    },
    {
      "id": "CP-08",
      "nombre": "VelDron",
      "origen": "CONCURSO",
      "anio": "2025",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "CONECT",
        "ETICA",
        "IND"
      ],
      "resumen": "Dron con sensores de gas (MQ-2/MQ-135), microcontrolador y transmisión de datos por Bluetooth. Detecta gases tóxicos o inflamables en tiempo real y envía lecturas a un punto seguro; incluye carcasa impresa en 3D, capacitación y plan ADD (antes, durante y después).",
      "confianza": "B"
    },
    {
      "id": "CP-09",
      "nombre": "Aqua-sense",
      "origen": "MIXTO",
      "anio": "2026",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "AGRO",
        "SENS",
        "MCU",
        "CONECT",
        "DATOS"
      ],
      "resumen": "Dispositivo flotante con sensores de calidad de agua e inteligencia artificial para estanques acuícolas: mide oxígeno disuelto, pH y temperatura, añade variables ambientales, integra Arduino (adquisición) + ESP32 (HMI) y ofrece interfaz táctil local y plataforma web por Wi-Fi/Bluetooth.",
      "confianza": "B"
    },
    {
      "id": "CP-10",
      "nombre": "IctioMind",
      "origen": "CONCURSO",
      "anio": "2026",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "AGRO",
        "SENS",
        "CONECT",
        "DATOS",
        "NEGOCIO"
      ],
      "resumen": "Ecosistema IoT con «Cerebro Predictivo» que monitorea variables fisicoquímicas y meteorológicas para anticipar crisis biológicas en acuicultura. Combina nodos de captación con sensores sumergibles (temperatura, pH, oxígeno disuelto), clima externo vía API, un motor de reglas y una base de datos biológica para ajustar rangos por especie.",
      "confianza": "B"
    },
    {
      "id": "CP-11",
      "nombre": "SIGRI",
      "origen": "CONCURSO",
      "anio": "2026",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "CONECT",
        "DATOS",
        "ETICA"
      ],
      "resumen": "Sistema de Gestión de Riesgos de Incendios (SIGRI): red de nodos inteligentes con sensores de temperatura, humedad y humo/gases, módulo de comunicación y plataforma digital (app móvil y web) que genera alertas tempranas tipo semáforo y guarda historial.",
      "confianza": "B"
    },
    {
      "id": "CP-12",
      "nombre": "Access",
      "origen": "CONCURSO",
      "anio": "2026",
      "nivel": "IOT_CONECTADO",
      "dificultad": 2,
      "horas": "8–10 h (5 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "DATOS",
        "NEGOCIO",
        "ETICA"
      ],
      "resumen": "Kiosko inteligente que automatiza el registro de usuarios mediante sensores infrarrojos; un Arduino Mega o ESP32 gestiona la lógica de entrada y un backend en Python administra la base de datos, analíticas de flujo y sincronización con servidores en la nube.",
      "confianza": "B"
    },
    {
      "id": "CP-13",
      "nombre": "BiciPremium",
      "origen": "CONCURSO",
      "anio": "2025",
      "nivel": "EMBEBIDO_SIN_CONEXION",
      "dificultad": 2,
      "horas": "6–8 h (5 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "WEAR",
        "ETICA"
      ],
      "resumen": "Bicicleta inteligente con luces LED, sensores de presión y velocímetro integrados: un ESP32 gestiona luces y modos de parpadeo, un sensor de efecto Hall y un imán miden la velocidad, y el velocímetro muestra datos de rendimiento en tiempo real.",
      "confianza": "B"
    },
    {
      "id": "CP-14",
      "nombre": "CycloTime",
      "origen": "CONCURSO",
      "anio": "2025",
      "nivel": "EMBEBIDO_SIN_CONEXION",
      "dificultad": 1,
      "horas": "4–6 h (4 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "WEAR"
      ],
      "resumen": "Gadget compacto para bicicleta: un ESP32 con sensor magnético de odómetro y pantalla LCD calcula velocidad, kilómetros recorridos y calorías aproximadas, sin depender de un smartphone.",
      "confianza": "B"
    },
    {
      "id": "CP-15",
      "nombre": "Bambú Casa Inteligente (TecnoHouse)",
      "origen": "RESIDENCIA_TESIS",
      "anio": "s.f. (código con fechas ≈2015–2020)",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "CONECT",
        "DATOS",
        "DOMOTICA"
      ],
      "resumen": "Sistema de casa inteligente (TecnoHouse / Bambú) documentado en código y base de datos: Arduino Mega/Uno/Nano con radios RF24 2.4 GHz, sensores ultrasónicos (contador de personas con filtro de Kalman), GPS, reloj en tiempo real, pantalla TFT, microSD, I2C, control de motores por puente H y una interfaz de escritorio en C# conectada a MySQL.",
      "confianza": "B"
    },
    {
      "id": "CP-16",
      "nombre": "Incubadora IoTec (bandeja automatizada)",
      "origen": "RESIDENCIA_TESIS",
      "anio": "2026 (protocolo con antecedentes 2019)",
      "nivel": "EMBEBIDO_SIN_CONEXION",
      "dificultad": 3,
      "horas": "10–12 h (6 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "AGRO",
        "NEGOCIO"
      ],
      "resumen": "Diseño 3D e implementación de una bandeja automatizada de volteo y nacimiento para la incubadora IoTec: modelado en SolidWorks, fabricación y verificación funcional; la configuración actual usa un controlador STC-3028, accionamiento de volteo e instrumentación comercial independiente. La arquitectura previa con DHT22, MQ135, MPU6050, LDR y ESP32 no está establecida en el prototipo reportado.",
      "confianza": "A"
    },
    {
      "id": "CP-17",
      "nombre": "Contador de personas de biblioteca",
      "origen": "RESIDENCIA_TESIS",
      "anio": "2016–2017",
      "nivel": "EMBEBIDO_SIN_CONEXION",
      "dificultad": 2,
      "horas": "6–8 h (5 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "DATOS",
        "DOMOTICA"
      ],
      "resumen": "Sistema de información estadística para el contador de personas de la biblioteca del IT Zacatepec: integra el hardware contador, una base de datos, backend y frontend para registrar y analizar el uso de la biblioteca.",
      "confianza": "C"
    },
    {
      "id": "CP-18",
      "nombre": "Control autónomo de riego para invernadero",
      "origen": "RESIDENCIA_TESIS",
      "anio": "2016 (anteproyecto)",
      "nivel": "POR_CONFIRMAR",
      "dificultad": 3,
      "horas": "8–10 h (5 sesiones)",
      "modulos": [
        "AGRO",
        "SENS",
        "MCU",
        "CONECT",
        "DATOS"
      ],
      "resumen": "Propuesta de control autónomo de riego para un invernadero: interfaz hombre-máquina, registro histórico de temperatura, humedad, humedad relativa y luz; sensores inteligentes inalámbricos y solares; circuitos de potencia para actuadores; control estadístico y autocomprobación.",
      "confianza": "C"
    },
    {
      "id": "CP-19",
      "nombre": "Sagrado Agave: Industria 4.0 en una destilería de mezcal",
      "origen": "CONFERENCIA",
      "anio": "2023/2026",
      "nivel": "IOT_CONECTADO",
      "dificultad": 3,
      "horas": "8–10 h (5 sesiones)",
      "modulos": [
        "AGRO",
        "SENS",
        "CONECT",
        "DATOS",
        "IND",
        "NEGOCIO"
      ],
      "resumen": "Caso de adopción de Industria 4.0 en la destilería Sagrado Agave (Morelos): sensores IoT para diagnóstico de suelo in situ, medición de componentes y erosión para seleccionar agave autóctono; trazabilidad bajo ciclo PDCA/Deming, soluciones de planta, software de gestión y app para residuos.",
      "confianza": "B/C"
    },
    {
      "id": "CP-20",
      "nombre": "TechGuard",
      "origen": "CONCURSO",
      "anio": "2024",
      "nivel": "POR_CONFIRMAR",
      "dificultad": 2,
      "horas": "6–8 h (5 sesiones)",
      "modulos": [
        "SENS",
        "MCU",
        "ETICA",
        "NEGOCIO"
      ],
      "resumen": "Alarma para detectar roturas de vidrio en automóviles: un sensor de impacto detecta alteraciones del estado base del cristal y activa una alarma inmediata cuando el sistema de seguridad está operativo, con el objetivo de disuadir robos y dar tranquilidad al propietario.",
      "confianza": "B/C"
    }
  ],
  "practices": [
    {
      "id": "tres_tanques",
      "titleKey": "iot_prac_tanks_title",
      "descKey": "iot_prac_tanks_desc",
      "level": 2,
      "sourceCase": "3Tanques.ino · CP-09 Aqua-sense",
      "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// Practica: Sistema de Tres Tanques Acoplados (base: 3Tanques.ino)\nenum EstadosTanque { VACIO, MEDIO, LLENO, FALLA };\n\n// Variables de proceso inyectadas por el verificador (0..100 %)\n// Entradas: h1, h2, h3 (nivel %), faultSensor (bool)\n// Salidas:  b1 (bomba llenado T1), v12, v23, b2 (bomba descarga), alarm\n\nvoid controlTanques(float h1, float h2, float h3, bool faultSensor,\n                    bool &b1, bool &v12, bool &v23, bool &b2, bool &alarm) {\n  if (faultSensor) {\n    b1 = false; v12 = false; v23 = false; b2 = false; alarm = true;\n    return;\n  }\n  alarm = (h1 > 95.0f || h2 > 95.0f || h3 > 95.0f);\n\n  // Histeresis de alimentacion en Tanque 1\n  if (h1 < 65.0f) b1 = true;\n  else if (h1 >= 88.0f) b1 = false;\n\n  // Transferencia T1 -> T2\n  v12 = (h1 > 20.0f && h2 < 75.0f);\n\n  // Transferencia T2 -> T3\n  v23 = (h2 > 20.0f && h3 < 70.0f);\n\n  // Bomba de descarga T3 protegida contra trabajo en seco\n  b2 = (h3 > 25.0f);\n}\n",
      "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n# Interfaz Python para telemetria del Sistema de Tres Tanques\ndef procesar_trama(linea: str) -> dict:\n    partes = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    h1 = float(partes.get(\"h1\", 0))\n    h2 = float(partes.get(\"h2\", 0))\n    h3 = float(partes.get(\"h3\", 0))\n    alarm = int(partes.get(\"alarm\", 0)) == 1\n    rebose = max(h1, h2, h3) > 95.0\n    return {\n        \"h1\": round(h1, 1),\n        \"h2\": round(h2, 1),\n        \"h3\": round(h3, 1),\n        \"promedio\": round((h1 + h2 + h3) / 3.0, 1),\n        \"alerta\": bool(alarm or rebose),\n        \"estado\": \"ALARMA\" if (alarm or rebose) else \"NORMAL\",\n    }\n",
      "criteria": [
        {
          "id": "compiles",
          "label": "Sintaxis válida (Arduino C++ / Python)"
        },
        {
          "id": "no_overflow",
          "label": "Sin desbordamiento (>95 %) en T1, T2 y T3"
        },
        {
          "id": "no_dry_run",
          "label": "Bomba B2 protegida contra trabajo en seco (T3 > 10 %)"
        },
        {
          "id": "fault_safe",
          "label": "Estado fail-safe ante falla de sensor"
        },
        {
          "id": "py_parse",
          "label": "Python decodifica tramas y activa alerta"
        }
      ]
    },
    {
      "id": "multi_sensor",
      "titleKey": "iot_prac_multi_title",
      "descKey": "iot_prac_multi_desc",
      "level": 1,
      "sourceCase": "DTH11.ino · CP-02 · CP-06 · CP-18",
      "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// Practica: Estacion Multi-Sensor Inteligente (base: DTH11.ino + CP-18)\n// Entradas: tempC, humSuelo (%), gasPpm, luzLux\n// Salidas:  fanPwm (0..255), riegoOn, alarmaGas, luzApoyo\n\nvoid controlEstacion(float tempC, float humSuelo, float gasPpm, float luzLux,\n                     int &fanPwm, bool &riegoOn, bool &alarmaGas, bool &luzApoyo) {\n  // Ventilador proporcional/histeresis ante alta temperatura\n  if (tempC >= 32.0f) fanPwm = 255;\n  else if (tempC >= 28.0f) fanPwm = 160;\n  else if (tempC <= 26.0f) fanPwm = 0;\n\n  // Riego automatico por humedad de suelo\n  if (humSuelo <= 35.0f) riegoOn = true;\n  else if (humSuelo >= 55.0f) riegoOn = false;\n\n  // Seguridad de gas (MQ-2 / MQ-135)\n  alarmaGas = (gasPpm >= 400.0f);\n  if (alarmaGas) fanPwm = 255;\n\n  // Iluminacion suplementaria\n  luzApoyo = (luzLux < 250.0f);\n}\n",
      "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n# Interfaz Python para Estacion Multi-Sensor\ndef analizar_estacion(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    temp = float(p.get(\"temp\", 22))\n    hum = float(p.get(\"hum\", 50))\n    gas = float(p.get(\"gas\", 120))\n    luz = float(p.get(\"luz\", 500))\n    riesgo = gas >= 400 or temp >= 36\n    return {\n        \"temp\": round(temp, 1),\n        \"hum\": round(hum, 1),\n        \"gas\": round(gas, 0),\n        \"luz\": round(luz, 0),\n        \"riego_sugerido\": hum <= 35,\n        \"riesgo\": riesgo,\n        \"estado\": \"CRITICO\" if riesgo else \"OK\",\n    }\n",
      "criteria": [
        {
          "id": "compiles",
          "label": "Sintaxis válida (Arduino C++ / Python)"
        },
        {
          "id": "thermal_ctrl",
          "label": "Ventilador responde a sobretemperatura (>= 28 °C)"
        },
        {
          "id": "irrigation",
          "label": "Riego activa en sequía (<= 35 %) y apaga >= 55 %"
        },
        {
          "id": "gas_safety",
          "label": "Alarma + ventilación máxima ante pico de gas (>= 400 ppm)"
        },
        {
          "id": "py_parse",
          "label": "Python detecta riesgo y riego sugerido"
        }
      ]
    }
  ],
  "featuredImages": [
    {
      "archivo_nuevo": "iot_cp01_cp01_img01_arquitectura_01.png",
      "archivo_origen": "cp01_img01_arquitectura.png",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img01_arquitectura.png",
      "tipo": "diagrama",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img01 arquitectura",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;diagrama;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "11d400511840"
    },
    {
      "archivo_nuevo": "iot_cp01_cp01_img02_flujo_01.png",
      "archivo_origen": "cp01_img02_flujo.png",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img02_flujo.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img02 flujo",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "b31bc06d8de1"
    },
    {
      "archivo_nuevo": "iot_cp01_cp01_img03_ruta_01.png",
      "archivo_origen": "cp01_img03_ruta.png",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img03_ruta.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img03 ruta",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "80c391be6249"
    },
    {
      "archivo_nuevo": "iot_cp01_cp01_img04_fuente_01.jpg",
      "archivo_origen": "cp01_img04_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img04_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img04 fuente",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 3456,
      "alto": 4608,
      "sha1": "5c7a6b8206fd"
    },
    {
      "archivo_nuevo": "iot_cp01_cp01_img05_fuente_01.jpg",
      "archivo_origen": "cp01_img05_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img05_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img05 fuente",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 3456,
      "alto": 4608,
      "sha1": "50d85fd121fd"
    },
    {
      "archivo_nuevo": "iot_cp01_cp01_img06_fuente_01.jpg",
      "archivo_origen": "cp01_img06_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img06_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img06 fuente",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 4608,
      "alto": 3456,
      "sha1": "c14753de8729"
    },
    {
      "archivo_nuevo": "iot_cp01_cp01_img07_fuente_01.jpg",
      "archivo_origen": "cp01_img07_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-01_GrowAdvisor/imagenes/cp01_img07_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de Grow Advisor (CP-01): cp01 img07 fuente",
      "etiquetas": "agricultura protegida;agro;base de datos;cp-01;datos;negocio;paneles solares;sens;sensores ambientales",
      "modulo_iot": "AGRO",
      "caso_cp": "CP-01",
      "flags": "",
      "confianza": "B",
      "ancho": 3456,
      "alto": 4608,
      "sha1": "422566dc5e91"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img01_arquitectura_01.png",
      "archivo_origen": "cp02_img01_arquitectura.png",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img01_arquitectura.png",
      "tipo": "diagrama",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img01 arquitectura",
      "etiquetas": "avisos;cp-02;datos;diagrama;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "6d9434484463"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img02_flujo_01.png",
      "archivo_origen": "cp02_img02_flujo.png",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img02_flujo.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img02 flujo",
      "etiquetas": "avisos;cp-02;datos;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "cb34d0c30c80"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img03_ruta_01.png",
      "archivo_origen": "cp02_img03_ruta.png",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img03_ruta.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img03 ruta",
      "etiquetas": "avisos;cp-02;datos;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "dd469ffd6f16"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img04_fuente_01.jpg",
      "archivo_origen": "cp02_img04_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img04_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img04 fuente",
      "etiquetas": "avisos;cp-02;datos;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 1195,
      "alto": 978,
      "sha1": "82403c1c2686"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img05_fuente_01.jpg",
      "archivo_origen": "cp02_img05_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img05_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img05 fuente",
      "etiquetas": "avisos;cp-02;datos;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 943,
      "alto": 1200,
      "sha1": "1b3df25d38a1"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img06_fuente_01.jpg",
      "archivo_origen": "cp02_img06_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img06_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img06 fuente",
      "etiquetas": "avisos;cp-02;datos;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 1012,
      "alto": 1200,
      "sha1": "c0e1d7f8b695"
    },
    {
      "archivo_nuevo": "iot_cp02_cp02_img07_fuente_01.png",
      "archivo_origen": "cp02_img07_fuente.png",
      "ruta_origen": "Casos prácticos/CP-02_IncubEggs/imagenes/cp02_img07_fuente.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de IncubEggs (CP-02): cp02 img07 fuente",
      "etiquetas": "avisos;cp-02;datos;flutter;incubadora;iot;mcu;negocio;sens",
      "modulo_iot": "SENS",
      "caso_cp": "CP-02",
      "flags": "",
      "confianza": "B",
      "ancho": 2199,
      "alto": 1329,
      "sha1": "a53976d100a8"
    },
    {
      "archivo_nuevo": "iot_cp03_cp03_img01_arquitectura_01.png",
      "archivo_origen": "cp03_img01_arquitectura.png",
      "ruta_origen": "Casos prácticos/CP-03_MIFAV/imagenes/cp03_img01_arquitectura.png",
      "tipo": "diagrama",
      "descripcion": "Evidencia visual de MI FAV (CP-03): cp03 img01 arquitectura",
      "etiquetas": "cp-03;datos;diagrama;etica;mcu;pulsera;sens;signos vitales;sos;wear;wearable",
      "modulo_iot": "SENS",
      "caso_cp": "CP-03",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "da5a221f11c4"
    },
    {
      "archivo_nuevo": "iot_cp03_cp03_img02_flujo_01.png",
      "archivo_origen": "cp03_img02_flujo.png",
      "ruta_origen": "Casos prácticos/CP-03_MIFAV/imagenes/cp03_img02_flujo.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de MI FAV (CP-03): cp03 img02 flujo",
      "etiquetas": "cp-03;datos;etica;mcu;pulsera;sens;signos vitales;sos;wear;wearable",
      "modulo_iot": "SENS",
      "caso_cp": "CP-03",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "70dc6ea4b48e"
    },
    {
      "archivo_nuevo": "iot_cp03_cp03_img03_ruta_01.png",
      "archivo_origen": "cp03_img03_ruta.png",
      "ruta_origen": "Casos prácticos/CP-03_MIFAV/imagenes/cp03_img03_ruta.png",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de MI FAV (CP-03): cp03 img03 ruta",
      "etiquetas": "cp-03;datos;etica;mcu;pulsera;sens;signos vitales;sos;wear;wearable",
      "modulo_iot": "SENS",
      "caso_cp": "CP-03",
      "flags": "",
      "confianza": "B",
      "ancho": 1700,
      "alto": 520,
      "sha1": "4a7bf6c4656d"
    },
    {
      "archivo_nuevo": "iot_cp03_cp03_img05_fuente_01.jpg",
      "archivo_origen": "cp03_img05_fuente.jpg",
      "ruta_origen": "Casos prácticos/CP-03_MIFAV/imagenes/cp03_img05_fuente.jpg",
      "tipo": "foto_caso",
      "descripcion": "Evidencia visual de MI FAV (CP-03): cp03 img05 fuente",
      "etiquetas": "cp-03;datos;etica;mcu;pulsera;sens;signos vitales;sos;wear;wearable",
      "modulo_iot": "SENS",
      "caso_cp": "CP-03",
      "flags": "",
      "confianza": "B",
      "ancho": 1200,
      "alto": 675,
      "sha1": "cee0ae23b8a4"
    }
  ]
};
