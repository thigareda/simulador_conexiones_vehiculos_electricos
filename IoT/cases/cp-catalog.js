/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Catálogo offline (file://) de los 20 casos reales CP-01..CP-20 · Didaktikos v3.4.0.
 * DATOS PUROS (excluido de ofuscación en tools/ofuscacion/ofuscacion.config.mjs).
 */
window.IOT_CASE_CATALOG = [
  {
    "id": "CP-01",
    "practiceId": "cp01",
    "slug": "grow-advisor",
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
    "confianza": "B/C",
    "resumen": "Dispositivo sensor de crecimiento para cultivos de agricultura protegida (invernaderos, macrotúneles y malla sombra). Integra en un solo nodo la medición de temperatura ambiental, temperatura del suelo, calidad del aire, luminosidad y humedad ambiental, además del control de radiación ultravioleta; almacena los datos y los pone a disposición para consulta y análisis, con paneles solares como fuente principal de energía.",
    "wikiAnchor": "f46",
    "sourceCitation": "[F101·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "Nivel POR_CONFIRMAR en fuente (2022): controlador no detallado; núcleo modelado en AVR Uno (compatible ESP32) con alimentación solar.",
    "domain": "AGRO",
    "simFile": "IoT/sims/cp01-grow-advisor.js",
    "arduinoFn": "controlGrowAdvisor",
    "arduinoSignature": "void controlGrowAdvisor(float tempAmb, float tempSuelo, float airQ, float luzLux, float humAmb, float uvIndex, bool faultSensor, int &riegoPwm, bool &mallaUv, bool &ventilacion, bool &alarma)",
    "pythonFn": "analizar_grow_advisor",
    "pythonSampleLine": "tempAmb=31.5,tempSuelo=24.0,airQ=820,luzLux=900,humAmb=42.0,uvIndex=8.5,alarm=0",
    "sensors": [
      "Temperatura ambiental (°C)",
      "Temperatura de suelo (°C)",
      "Calidad del aire (ppm)",
      "Luminosidad (lx)",
      "Humedad ambiental (%)",
      "Índice UV (0–12)"
    ],
    "actuators": [
      "Riego PWM (0–255)",
      "Malla sombra UV (ON/OFF)",
      "Ventilación cenital (ON/OFF)",
      "Alarma visual/registro"
    ],
    "physicsModel": "Euler discreto dt=0.25 s (120 pasos, mulberry32): insolación sinusoidal + pulso de calor; tempAmb responde a carga solar y ventilación; uvIndex sube con insolación y se atenúa 55 % si mallaUv=true; humAmb cae por calor y sube con riegoPwm.",
    "faultScenario": "Desconexión / lectura NaN o fuera de rango en sensor ambiental (pasos 80–98): apagar riegoPwm=0, activar ventilacion=false, desplegar mallaUv=true (protección pasiva) y alarma=true.",
    "eticaYLimites": "Indicar explícitamente que el controlador y protocolo exactos de 2022 están POR_CONFIRMAR; evitar atribuir marca de placa no documentada.",
    "diagramas": [
      {
        "archivo": "iot_cp01_cp01_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp01_cp01_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp01_cp01_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp01_cp01_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp01_cp01_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp01_cp01_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Temperatura ambiental (°C), Temperatura de suelo (°C), Calidad del aire (ppm) → 2) Lógica determinista (controlGrowAdvisor en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Riego PWM (0–255), Malla sombra UV (ON/OFF), Ventilación cenital (ON/OFF) → 4) Telemetría Python (analizar_grow_advisor): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Grow Advisor.",
      "Provoca la falla de sensor y verifica que controlGrowAdvisor pase a estado fail-safe sin falsas alarmas.",
      "Extiende analizar_grow_advisor para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-01 Grow Advisor · Control UV, ventilacion y riego solar\nvoid controlGrowAdvisor(float tempAmb, float tempSuelo, float airQ, float luzLux,\n                        float humAmb, float uvIndex, bool faultSensor,\n                        int &riegoPwm, bool &mallaUv, bool &ventilacion, bool &alarma) {\n  (void)tempSuelo;\n  if (faultSensor) {\n    riegoPwm = 0; mallaUv = true; ventilacion = false; alarma = true;\n    return;\n  }\n  if (uvIndex >= 7.5f || luzLux >= 850.0f) mallaUv = true;\n  else if (uvIndex <= 5.5f && luzLux <= 650.0f) mallaUv = false;\n\n  if (tempAmb >= 30.0f) ventilacion = true;\n  else if (tempAmb <= 26.5f) ventilacion = false;\n\n  if (humAmb <= 42.0f) riegoPwm = 200;\n  else if (humAmb <= 50.0f) riegoPwm = 120;\n  else if (humAmb >= 62.0f) riegoPwm = 0;\n\n  alarma = (airQ >= 800.0f || tempAmb >= 35.0f || uvIndex >= 9.5f);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef analizar_grow_advisor(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    uv = float(p.get(\"uvIndex\", 0))\n    t = float(p.get(\"tempAmb\", 0))\n    return {\"malla_uv\": uv >= 7.5, \"ventilacion\": t >= 30.0, \"estado\": \"ALERTA\" if (uv >= 7.5 or t >= 30.0) else \"OK\"}\n"
  },
  {
    "id": "CP-02",
    "practiceId": "cp02",
    "slug": "incubeggs",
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
    "confianza": "B",
    "resumen": "Incubadora automatizada, monitoreable y controlable a través de una aplicación móvil. Mide temperatura, humedad y ventilación, automatiza el volteo y avisa cuando algún parámetro sale de rango; busca ser accesible para pequeños y medianos avicultores y emprendedores.",
    "wikiAnchor": "f43",
    "sourceCitation": "[F102·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "Caso MIXTO (2021–2023) IOT_CONECTADO con app móvil; lógica de lazo térmico local compilable en Arduino Uno/Mega y escalable a ESP32.",
    "domain": "AGRO_CTRL",
    "simFile": "IoT/sims/cp02-incubeggs.js",
    "arduinoFn": "controlIncubEggs",
    "arduinoSignature": "void controlIncubEggs(float tempC, float humPct, float elapsedSec, bool faultSensor, int &heaterPwm, bool &humidifierOn, bool &fanOn, bool &turnServo, bool &alarm)",
    "pythonFn": "evaluar_incubeggs",
    "pythonSampleLine": "temp=39.2,hum=44.0,heater=0,fan=1,turn=1,alarm=1",
    "sensors": [
      "Temperatura cámara (°C, rango huevo 37.5–37.8 °C)",
      "Humedad relativa (%)",
      "Reloj de ciclo de volteo (s)"
    ],
    "actuators": [
      "Calefactor PWM (0–255)",
      "Humidificador (ON/OFF)",
      "Ventilador de circulación (ON/OFF)",
      "Servomotor de volteo periódico",
      "Alarma fuera de rango"
    ],
    "physicsModel": "Balance térmico de cámara dt=0.25 s con pérdidas proporcionales a (tempC - ambientC), calefactor proporcional/PI clamped [0..255], humedad con pérdida por ventilador y aporte del humidificador, volteo periódico determinista.",
    "faultScenario": "Falla de sonda térmica (pasos 85–102): corte obligatorio de heaterPwm=0 (evita sobrecalentar embriones), ventilación de seguridad o apagado seguro según regla y alarm=true.",
    "eticaYLimites": "Bienestar animal: nunca energizar calefactor sin lectura válida; incluir alarma acústica/app ante deriva > ±1.0 °C.",
    "diagramas": [
      {
        "archivo": "iot_cp02_cp02_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp02_cp02_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp02_cp02_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp02_cp02_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp02_cp02_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp02_cp02_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Temperatura cámara (°C, rango huevo 37.5–37.8 °C), Humedad relativa (%), Reloj de ciclo de volteo (s) → 2) Lógica determinista (controlIncubEggs en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Calefactor PWM (0–255), Humidificador (ON/OFF), Ventilador de circulación (ON/OFF) → 4) Telemetría Python (evaluar_incubeggs): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde IncubEggs.",
      "Provoca la falla de sensor y verifica que controlIncubEggs pase a estado fail-safe sin falsas alarmas.",
      "Extiende evaluar_incubeggs para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-02 IncubEggs · Control termico, humedad y volteo periodico\nvoid controlIncubEggs(float tempC, float humPct, float elapsedSec, bool faultSensor,\n                      int &heaterPwm, bool &humidifierOn, bool &fanOn, bool &turnServo, bool &alarm) {\n  if (faultSensor) {\n    heaterPwm = 0; humidifierOn = false; fanOn = true; turnServo = false; alarm = true;\n    return;\n  }\n  if (tempC < 37.2f) heaterPwm = 230;\n  else if (tempC < 37.6f) heaterPwm = 135;\n  else if (tempC <= 37.9f) heaterPwm = 60;\n  else heaterPwm = 0;\n\n  if (humPct < 52.0f) humidifierOn = true;\n  else if (humPct >= 60.0f) humidifierOn = false;\n\n  fanOn = (tempC > 37.9f || humPct > 65.0f || heaterPwm > 100);\n  turnServo = (((int)(elapsedSec / 6.0f)) % 2) == 1;\n  alarm = (tempC > 39.0f || tempC < 35.5f || humPct < 42.0f || humPct > 72.0f);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef evaluar_incubeggs(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    t = float(p.get(\"temp\", 37.5))\n    alerta = t > 39.0 or t < 35.5\n    return {\"alerta\": alerta, \"causa_temp\": \"ALTA\" if t > 39.0 else (\"BAJA\" if t < 35.5 else \"OK\")}\n"
  },
  {
    "id": "CP-03",
    "practiceId": "cp03",
    "slug": "mi-fav",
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
    "confianza": "B/C",
    "resumen": "Pulsera de monitoreo y alertamiento para personas vulnerables. Integra sensores de respuesta galvánica (estrés), oxigenación y ritmo cardíaco, identificación por RFID, alertas por vibración, sonido y luz, y una aplicación móvil con visualización en tiempo real.",
    "wikiAnchor": "f47",
    "sourceCitation": "[F103·p01]",
    "recommendedBoard": "nano",
    "hardwareRealNote": "Pulsera wearable IOT_CONECTADO (2023) con app móvil; algoritmo de detección y alerta modelado en Nano (compacto) y escalable a ESP32+BLE.",
    "domain": "WEARABLE",
    "simFile": "IoT/sims/cp03-mi-fav.js",
    "arduinoFn": "evaluarPulseraMiFav",
    "arduinoSignature": "void evaluarPulseraMiFav(float bpm, float spo2Pct, float gsrStress, bool rfidValid, bool faultSensor, bool &vibAlert, bool &buzzerAlert, bool &ledAlert, bool &sosTx)",
    "pythonFn": "procesar_mifav",
    "pythonSampleLine": "bpm=134,spo2=89.0,gsr=840,rfid=1,sos=1",
    "sensors": [
      "Ritmo cardíaco (bpm)",
      "Oxigenación SpO2 (%)",
      "Respuesta galvánica GSR (estrés, 0–1023)",
      "Identificador RFID (validado/seudonimizado)"
    ],
    "actuators": [
      "Vibrador háptico",
      "Zumbador local",
      "LED de alerta",
      "Trama SOS (solo sin datos PII en claro)"
    ],
    "physicsModel": "Generador determinista de pulso cardíaco + episodio de estrés/desaturación (mulberry32), con histéresis para evitar parpadeo de falsas alarmas.",
    "faultScenario": "Desprendimiento de pulsera / lectura inválida SpO2=0 (pasos 88–104): no disparar falso SOS médico definitivo, activar alerta técnica local (LED/vibración) para recolocar sensor.",
    "eticaYLimites": "Privacidad y ética obligatoria: NO sustituye diagnóstico médico; seudonimizar RFID en tramas y no almacenar nombres reales (LFPDPPP).",
    "diagramas": [
      {
        "archivo": "iot_cp03_cp03_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp03_cp03_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp03_cp03_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp03_cp03_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp03_cp03_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp03_cp03_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Ritmo cardíaco (bpm), Oxigenación SpO2 (%), Respuesta galvánica GSR (estrés, 0–1023) → 2) Lógica determinista (evaluarPulseraMiFav en NANO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Vibrador háptico, Zumbador local, LED de alerta → 4) Telemetría Python (procesar_mifav): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde MI FAV.",
      "Provoca la falla de sensor y verifica que evaluarPulseraMiFav pase a estado fail-safe sin falsas alarmas.",
      "Extiende procesar_mifav para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-03 MI FAV · Alerta educativa (no medico) con compuerta RFID\nvoid evaluarPulseraMiFav(float bpm, float spo2Pct, float gsrStress, bool rfidValid, bool faultSensor,\n                         bool &vibAlert, bool &buzzerAlert, bool &ledAlert, bool &sosTx) {\n  if (faultSensor || spo2Pct <= 0.0f) {\n    vibAlert = false; buzzerAlert = false; ledAlert = true; sosTx = false;\n    return;\n  }\n  bool lowSpo2 = (spo2Pct < 92.0f);\n  bool highBpm = (bpm >= 120.0f);\n  bool highStress = (gsrStress >= 700.0f);\n  if (gsrStress >= 750.0f || lowSpo2 || highBpm) vibAlert = true;\n  else if (!highStress) vibAlert = false;\n\n  buzzerAlert = (lowSpo2 || (highBpm && highStress));\n  ledAlert = (vibAlert || buzzerAlert);\n  sosTx = (rfidValid && (lowSpo2 || (highBpm && gsrStress >= 780.0f)));\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef procesar_mifav(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    spo2 = float(p.get(\"spo2\", 98))\n    bpm = float(p.get(\"bpm\", 75))\n    crit = spo2 < 92.0 or bpm >= 130.0\n    return {\"nivel_riesgo\": \"CRITICO\" if crit else \"NORMAL\", \"anonimizado\": True}\n"
  },
  {
    "id": "CP-04",
    "practiceId": "cp04",
    "slug": "tlallinnova",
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
    "confianza": "B/C",
    "resumen": "Servicio de análisis de suelo para viabilidad de cultivos: sensores + análisis de datos con inteligencia artificial en la nube para evaluar nutrientes y recomendar manejo; se plantea una línea de sensores y suscripciones.",
    "wikiAnchor": "f46",
    "sourceCitation": "[F104·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "Nivel POR_CONFIRMAR (2023): arquitectura física de sensores no detallada; simula diagnóstico NPK/pH/humedad en nodo Uno con salida CSV hacia analítica en la nube.",
    "domain": "AGRO",
    "simFile": "IoT/sims/cp04-tlallinnova.js",
    "arduinoFn": "evaluarSueloTlallinnova",
    "arduinoSignature": "void evaluarSueloTlallinnova(float nMgKg, float pMgKg, float kMgKg, float phSuelo, float humPct, bool faultSensor, int &viabilidadPct, bool &reqRiego, bool &reqCal, bool &reqNpk, bool &alarm)",
    "pythonFn": "recomendar_cultivo",
    "pythonSampleLine": "n=28,p=18,k=110,ph=5.1,hum=29.0,viab=54",
    "sensors": [
      "Nitrógeno N (mg/kg)",
      "Fósforo P (mg/kg)",
      "Potasio K (mg/kg)",
      "pH del suelo (3.5–9.0)",
      "Humedad de suelo (%)"
    ],
    "actuators": [
      "Índice de viabilidad calculado (0–100 %)",
      "Bandera riego",
      "Bandera enmienda pH/cal",
      "Bandera fertilización NPK",
      "Alerta de deriva/falla"
    ],
    "physicsModel": "Modelo determinista de agotamiento de N/P/K y deriva de pH/humedad ante riego o lluvia simulada; cálculo de índice de viabilidad ponderado por distancia a banda óptima.",
    "faultScenario": "Sonda pH en circuito abierto (pH <= 0 o >= 14, pasos 75–92): invalidar recomendación automática, congelar dosis de químicos y activar alarm=true.",
    "eticaYLimites": "Controlador exacto y modelo de IA en la nube están POR_CONFIRMAR; las recomendaciones son didácticas y requieren análisis de laboratorio real.",
    "diagramas": [
      {
        "archivo": "iot_cp04_cp04_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp04_cp04_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp04_cp04_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp04_cp04_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp04_cp04_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp04_cp04_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Nitrógeno N (mg/kg), Fósforo P (mg/kg), Potasio K (mg/kg) → 2) Lógica determinista (evaluarSueloTlallinnova en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Índice de viabilidad calculado (0–100 %), Bandera riego, Bandera enmienda pH/cal → 4) Telemetría Python (recomendar_cultivo): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Tlallinnova.",
      "Provoca la falla de sensor y verifica que evaluarSueloTlallinnova pase a estado fail-safe sin falsas alarmas.",
      "Extiende recomendar_cultivo para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-04 Tlallinnova · Diagnostico NPK/pH y viabilidad de suelo\nvoid evaluarSueloTlallinnova(float nMgKg, float pMgKg, float kMgKg, float phSuelo, float humPct, bool faultSensor,\n                             int &viabilidadPct, bool &reqRiego, bool &reqCal, bool &reqNpk, bool &alarm) {\n  if (faultSensor || phSuelo <= 0.0f || phSuelo >= 14.0f) {\n    viabilidadPct = 0; reqRiego = false; reqCal = false; reqNpk = false; alarm = true;\n    return;\n  }\n  float sN = nMgKg / 45.0f * 100.0f; if (sN > 100.0f) sN = 100.0f;\n  float sP = pMgKg / 30.0f * 100.0f; if (sP > 100.0f) sP = 100.0f;\n  float sK = kMgKg / 140.0f * 100.0f; if (sK > 100.0f) sK = 100.0f;\n  float dPh = phSuelo - 6.5f; if (dPh < 0.0f) dPh = -dPh;\n  float sPh = 100.0f - dPh * 30.0f; if (sPh < 0.0f) sPh = 0.0f;\n  float dH = humPct - 50.0f; if (dH < 0.0f) dH = -dH;\n  float sH = 100.0f - dH * 2.5f; if (sH < 0.0f) sH = 0.0f;\n  int v = (int)(sN * 0.2f + sP * 0.15f + sK * 0.15f + sPh * 0.3f + sH * 0.2f);\n  if (v < 0) v = 0; if (v > 100) v = 100;\n  viabilidadPct = v;\n  reqRiego = (humPct < 35.0f);\n  reqCal = (phSuelo < 5.8f);\n  reqNpk = (nMgKg < 30.0f || pMgKg < 20.0f || kMgKg < 100.0f);\n  alarm = (v < 55 || phSuelo < 5.0f || phSuelo > 8.2f);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef recomendar_cultivo(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    recs = []\n    if float(p.get(\"ph\", 6.5)) < 5.8: recs.append(\"Aplicar cal agricola\")\n    if float(p.get(\"n\", 40)) < 30.0: recs.append(\"Fertilizar con nitrogeno\")\n    if float(p.get(\"hum\", 50)) < 35.0: recs.append(\"Activar riego\")\n    return {\"recomendaciones\": recs, \"alerta_suelo\": len(recs) > 0}\n"
  },
  {
    "id": "CP-05",
    "practiceId": "cp05",
    "slug": "beat",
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
    "confianza": "B/C",
    "resumen": "Dispositivo médico corporal y software IoMT para detección temprana de infarto: monitorea signos vitales mediante sensores, analiza los datos en una aplicación móvil y envía alertas automáticas a un familiar y al 911 con la ubicación geográfica.",
    "wikiAnchor": "f47",
    "sourceCitation": "[F105·p01]",
    "recommendedBoard": "nano",
    "hardwareRealNote": "Dispositivo corporal IoMT (2024) IOT_CONECTADO con alerta a familiar y 911; modelado lógico en Nano (AVR) con coordenadas anonimizadas de prueba.",
    "domain": "WEARABLE_IOMT",
    "simFile": "IoT/sims/cp05-beat.js",
    "arduinoFn": "evaluarAlertaBeat",
    "arduinoSignature": "void evaluarAlertaBeat(float hrBpm, float spo2Pct, float hrvMs, float motionG, bool faultSensor, int &riskLevel, bool &preAlertUser, bool &notifyContact, bool &escalate911)",
    "pythonFn": "analizar_beat_iomt",
    "pythonSampleLine": "hr=158,spo2=86.5,hrv=14.0,motion=0.1,risk=3,esc911=1",
    "sensors": [
      "Frecuencia cardíaca HR (bpm)",
      "Saturación SpO2 (%)",
      "Variabilidad HRV (ms)",
      "Acelerómetro / caída (g)"
    ],
    "actuators": [
      "Nivel de riesgo (0–3)",
      "Pre-alerta local (confirmación/cancelación)",
      "Aviso a contacto",
      "Escalación simulada 911 (sin GPS real)"
    ],
    "physicsModel": "Simulación determinista de signos vitales sintéticos (no clínicos): periodo basal, episodio de taquicardia/baja HRV/baja SpO2, más artefacto de movimiento para enseñar filtrado anti-falsa alarma.",
    "faultScenario": "Electrodo/sensor desconectado o saturado (pasos 82–100): degradar a riskLevel=0/aviso técnico, PROHIBIDO escalar al 911 por ruido o falla de sensor.",
    "eticaYLimites": "CRÍTICO: Simulador estrictamente educativo, NO apto para diagnóstico médico real ni llamadas reales a 911. Coordenadas siempre ficticias.",
    "diagramas": [
      {
        "archivo": "iot_cp05_cp05_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp05_cp05_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp05_cp05_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp05_cp05_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp05_cp05_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp05_cp05_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Frecuencia cardíaca HR (bpm), Saturación SpO2 (%), Variabilidad HRV (ms) → 2) Lógica determinista (evaluarAlertaBeat en NANO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Nivel de riesgo (0–3), Pre-alerta local (confirmación/cancelación), Aviso a contacto → 4) Telemetría Python (analizar_beat_iomt): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Beat.",
      "Provoca la falla de sensor y verifica que evaluarAlertaBeat pase a estado fail-safe sin falsas alarmas.",
      "Extiende analizar_beat_iomt para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-05 Beat · Logica IoMT educativa anti-falsa alarma (NO clinico)\nvoid evaluarAlertaBeat(float hrBpm, float spo2Pct, float hrvMs, float motionG, bool faultSensor,\n                       int &riskLevel, bool &preAlertUser, bool &notifyContact, bool &escalate911) {\n  if (faultSensor || spo2Pct <= 0.0f) {\n    riskLevel = 0; preAlertUser = true; notifyContact = false; escalate911 = false;\n    return;\n  }\n  if (motionG >= 2.2f && spo2Pct >= 93.0f) {\n    riskLevel = 1; preAlertUser = true; notifyContact = false; escalate911 = false;\n    return;\n  }\n  int sc = 0;\n  if (hrBpm >= 135.0f) sc++;\n  if (spo2Pct <= 90.0f) sc++;\n  if (hrvMs <= 20.0f) sc++;\n  riskLevel = sc;\n  preAlertUser = (sc >= 1);\n  notifyContact = (sc >= 2);\n  escalate911 = (sc >= 3);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef analizar_beat_iomt(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    esc = int(p.get(\"esc911\", 0)) == 1 and int(p.get(\"risk\", 0)) >= 3\n    return {\"escalar_911\": esc, \"pii_enmascarada\": True, \"solo_educativo\": True}\n"
  },
  {
    "id": "CP-06",
    "practiceId": "cp06",
    "slug": "nomsense",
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
    "confianza": "B",
    "resumen": "Sistema de monitoreo ambiental laboral con sensores Arduino y una interfaz en Python. Mide iluminación, ruido, vibración, humedad y temperatura, compara las lecturas contra umbrales de las NOMs y genera alertas visuales y sonoras en una computadora.",
    "wikiAnchor": "f42",
    "sourceCitation": "[F106·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "Arduino + interfaz Python (2025) IOT_CONECTADO: mapeo directo 1:1 con el servidor sandbox (arduino-cli uno + python3 -I).",
    "domain": "AMBIENTE_NOM",
    "simFile": "IoT/sims/cp06-nomsense.js",
    "arduinoFn": "evaluarNomSense",
    "arduinoSignature": "void evaluarNomSense(float luzLux, float ruidoDb, float vibMs2, float humPct, float tempC, bool faultSensor, bool &warnLuz, bool &warnRuido, bool &warnVib, bool &warnTermico, bool &alarmBuzzer)",
    "pythonFn": "evaluar_cumplimiento_nom",
    "pythonSampleLine": "luz=180,ruido=92.5,vib=5.4,hum=72.0,temp=33.2,alarm=1",
    "sensors": [
      "Iluminación (lx)",
      "Ruido laboral (dB)",
      "Vibración (m/s²)",
      "Humedad (%)",
      "Temperatura (°C)"
    ],
    "actuators": [
      "Alertas individuales por magnitud (luz/ruido/vib/térmico)",
      "Alarma visual y sonora (buzzer)",
      "Registro CSV Python"
    ],
    "physicsModel": "Perfil de turno laboral determinista dt=0.25 s con picos de maquinaria (ruido y vibración), caída de iluminación y deriva térmica (mulberry32). Umbrales pedagógicos configurables de referencia laboral.",
    "faultScenario": "Micrófono/sensor fuera de escala (pasos 85–102): activar alarmBuzzer=true y marcar diagnóstico de calibración (evitar falso 'cumplimiento NOM').",
    "eticaYLimites": "Nota normativa: los umbrales del simulador son didácticos; verificar siempre la NOM vigente y certificados de calibración del instrumento antes de dictaminar cumplimiento real.",
    "diagramas": [
      {
        "archivo": "iot_cp06_cp06_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp06_cp06_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp06_cp06_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp06_cp06_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp06_cp06_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp06_cp06_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Iluminación (lx), Ruido laboral (dB), Vibración (m/s²) → 2) Lógica determinista (evaluarNomSense en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Alertas individuales por magnitud (luz/ruido/vib/térmico), Alarma visual y sonora (buzzer), Registro CSV Python → 4) Telemetría Python (evaluar_cumplimiento_nom): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde NOMSense.",
      "Provoca la falla de sensor y verifica que evaluarNomSense pase a estado fail-safe sin falsas alarmas.",
      "Extiende evaluar_cumplimiento_nom para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-06 NOMSense · Monitoreo ambiental laboral (umbrales didacticos)\nvoid evaluarNomSense(float luzLux, float ruidoDb, float vibMs2, float humPct, float tempC, bool faultSensor,\n                     bool &warnLuz, bool &warnRuido, bool &warnVib, bool &warnTermico, bool &alarmBuzzer) {\n  if (faultSensor) {\n    warnLuz = true; warnRuido = true; warnVib = true; warnTermico = true; alarmBuzzer = true;\n    return;\n  }\n  warnLuz = (luzLux < 300.0f);\n  warnRuido = (ruidoDb >= 85.0f);\n  warnVib = (vibMs2 >= 5.0f);\n  warnTermico = (tempC >= 30.0f || humPct >= 75.0f);\n  alarmBuzzer = (warnRuido || warnVib || (warnLuz && warnTermico));\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef evaluar_cumplimiento_nom(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    inc = []\n    if float(p.get(\"luz\", 400)) < 300: inc.append(\"ILUMINACION\")\n    if float(p.get(\"ruido\", 60)) >= 85: inc.append(\"RUIDO\")\n    if float(p.get(\"vib\", 1)) >= 5.0: inc.append(\"VIBRACION\")\n    return {\"cumple_nom\": len(inc) == 0, \"incumplimientos\": inc}\n"
  },
  {
    "id": "CP-07",
    "practiceId": "cp07",
    "slug": "sensorvital",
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
    "confianza": "A/B",
    "resumen": "Sistema IoT para minas subterráneas: nodos ESP32 con sensores ambientales (temperatura/humedad, luz, sonido y gas MQ-2114L) que envían datos por HTTP o LoRaWAN a un gateway Raspberry Pi y a una plataforma web NestJS/MySQL/Angular, con alertas y predicción de mantenimiento con IA.",
    "wikiAnchor": "f44",
    "sourceCitation": "[F107·p01]",
    "recommendedBoard": "mega",
    "hardwareRealNote": "Real: nodos ESP32 + gateway Raspberry Pi + HTTP/LoRaWAN + NestJS/MySQL/Angular (2025, confianza A/B). El núcleo lógico de seguridad y buffer offline se compila en AVR Mega sin depender de WiFi.h/LoRa.h.",
    "domain": "IIOT_MINA",
    "simFile": "IoT/sims/cp07-sensorvital.js",
    "arduinoFn": "controlNodoMina",
    "arduinoSignature": "void controlNodoMina(float tempC, float humPct, float luzLux, float ruidoDb, float gasMqPpm, bool linkUp, bool faultSensor, int &alertLevel, bool &sirenEvac, bool &bufferFrame, bool &fallbackLora)",
    "pythonFn": "gateway_sensorvital",
    "pythonSampleLine": "temp=34.0,hum=82.0,luz=15,ruido=88,gas=460,link=0,lora=1,evac=1",
    "sensors": [
      "Temperatura (°C)",
      "Humedad (%)",
      "Luz galería (lx)",
      "Sonido (dB)",
      "Gas MQ-2114L (ppm)",
      "Estado enlace primario (HTTP up/down)"
    ],
    "actuators": [
      "Nivel de alerta (0–3)",
      "Sirena de evacuación local",
      "Buffer local en memoria ante pérdida de red",
      "Conmutación a LoRaWAN"
    ],
    "physicsModel": "Evolución subterránea determinista: aumento súbito de gas MQ, caída de enlace HTTP (pasos 50–80) que exige buffer + conmutación LoRaWAN y evacuación local autónoma sin depender de la nube.",
    "faultScenario": "Falla de sensor de gas (pasos 92–110): estado fail-safe máximo (alertLevel=3, sirenEvac=true, fallbackLora=true).",
    "eticaYLimites": "Seguridad industrial: en minería subterránea la alarma local JAMÁS debe depender de conectividad externa ni sustituir detectores certificados intrínsecamente seguros.",
    "diagramas": [
      {
        "archivo": "iot_cp07_cp07_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp07_cp07_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp07_cp07_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp07_cp07_img02_flujo_01.png",
        "tipo": "prototipo"
      },
      {
        "archivo": "iot_cp07_cp07_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp07_cp07_img03_ruta_01.png",
        "tipo": "prototipo"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Temperatura (°C), Humedad (%), Luz galería (lx) → 2) Lógica determinista (controlNodoMina en MEGA): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Nivel de alerta (0–3), Sirena de evacuación local, Buffer local en memoria ante pérdida de red → 4) Telemetría Python (gateway_sensorvital): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde SensorVital.",
      "Provoca la falla de sensor y verifica que controlNodoMina pase a estado fail-safe sin falsas alarmas.",
      "Extiende gateway_sensorvital para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-07 SensorVital · Nodo mina con failover HTTP -> LoRaWAN y evacuacion local\nvoid controlNodoMina(float tempC, float humPct, float luzLux, float ruidoDb, float gasMqPpm,\n                     bool linkUp, bool faultSensor,\n                     int &alertLevel, bool &sirenEvac, bool &bufferFrame, bool &fallbackLora) {\n  (void)humPct;\n  if (faultSensor) {\n    alertLevel = 3; sirenEvac = true; bufferFrame = true; fallbackLora = true;\n    return;\n  }\n  if (gasMqPpm >= 420.0f || tempC >= 38.0f) alertLevel = 3;\n  else if (gasMqPpm >= 260.0f || ruidoDb >= 92.0f) alertLevel = 2;\n  else if (gasMqPpm >= 160.0f || luzLux < 20.0f) alertLevel = 1;\n  else alertLevel = 0;\n\n  sirenEvac = (alertLevel >= 3);\n  bufferFrame = !linkUp;\n  fallbackLora = (!linkUp || alertLevel >= 2);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef gateway_sensorvital(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    gas = float(p.get(\"gas\", 0))\n    link = int(p.get(\"link\", 1)) == 1\n    return {\"evacuar\": gas >= 420.0, \"protocolo_activo\": \"HTTP\" if link else \"LORAWAN\"}\n"
  },
  {
    "id": "CP-08",
    "practiceId": "cp08",
    "slug": "veldron",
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
    "confianza": "B",
    "resumen": "Dron con sensores de gas (MQ-2/MQ-135), microcontrolador y transmisión de datos por Bluetooth. Detecta gases tóxicos o inflamables en tiempo real y envía lecturas a un punto seguro; incluye carcasa impresa en 3D, capacitación y plan ADD (antes, durante y después).",
    "wikiAnchor": "f48",
    "sourceCitation": "[F108·p01]",
    "recommendedBoard": "nano",
    "hardwareRealNote": "Dron con MQ-2/MQ-135 + Bluetooth (2025) IOT_CONECTADO. Lógica de vuelo seguro/telemetría modelada en Nano (ligero) y portable a ESP32/BLE.",
    "domain": "IIOT_DRON",
    "simFile": "IoT/sims/cp08-veldron.js",
    "arduinoFn": "controlVelDron",
    "arduinoSignature": "void controlVelDron(float mq2Ppm, float mq135Ppm, float batPct, bool btLink, bool faultSensor, int &flightMode, bool &alarmBase, bool &buzzerDron, bool &rthCommand)",
    "pythonFn": "procesar_veldron",
    "pythonSampleLine": "mq2=480,mq135=520,bat=22.0,bt=1,rth=1,alarm=1",
    "sensors": [
      "Gas inflamable MQ-2 (ppm)",
      "Calidad aire / tóxicos MQ-135 (ppm)",
      "Batería dron (%)",
      "Enlace Bluetooth a estación segura"
    ],
    "actuators": [
      "Modo vuelo (0=STANDBY, 1=PATRULLA, 2=HOVER_MUESTREO, 3=RTH_SEGURO)",
      "Alarma en estación base",
      "Buzzer local",
      "Comando RTH (Return to Home)"
    ],
    "physicsModel": "Trayectoria de inspección 2D determinista que atraviesa pluma gaussiana de MQ-2/MQ-135 con descarga realista de batería y breve pérdida de enlace BLE.",
    "faultScenario": "Falla sensor gas o pérdida BLE + batería baja (<25 %): ejecutar RTH obligatorio (flightMode=3, rthCommand=true) y alarma base.",
    "eticaYLimites": "Plan ADD (antes, durante y después): prohibido sobrevolar personas; un dron con motores no certificados no debe entrar a atmósferas explosivas reales (ATEX).",
    "diagramas": [
      {
        "archivo": "iot_cp08_cp08_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp08_cp08_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp08_cp08_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp08_cp08_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp08_cp08_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp08_cp08_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Gas inflamable MQ-2 (ppm), Calidad aire / tóxicos MQ-135 (ppm), Batería dron (%) → 2) Lógica determinista (controlVelDron en NANO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Modo vuelo (0=STANDBY, 1=PATRULLA, 2=HOVER_MUESTREO, 3=RTH_SEGURO), Alarma en estación base, Buzzer local → 4) Telemetría Python (procesar_veldron): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde VelDron.",
      "Provoca la falla de sensor y verifica que controlVelDron pase a estado fail-safe sin falsas alarmas.",
      "Extiende procesar_veldron para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-08 VelDron · Deteccion de gases toxicos y RTH de seguridad\nvoid controlVelDron(float mq2Ppm, float mq135Ppm, float batPct, bool btLink, bool faultSensor,\n                    int &flightMode, bool &alarmBase, bool &buzzerDron, bool &rthCommand) {\n  if (faultSensor || batPct < 25.0f || !btLink) {\n    flightMode = 3; alarmBase = true; buzzerDron = true; rthCommand = true;\n    return;\n  }\n  if (mq2Ppm >= 380.0f || mq135Ppm >= 420.0f) {\n    flightMode = 2; alarmBase = true; buzzerDron = true; rthCommand = false;\n  } else {\n    flightMode = 1; alarmBase = false; buzzerDron = false; rthCommand = false;\n  }\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef procesar_veldron(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    danger = float(p.get(\"mq2\", 0)) >= 380 or float(p.get(\"mq135\", 0)) >= 420\n    rth = int(p.get(\"rth\", 0)) == 1 or float(p.get(\"bat\", 100)) < 25\n    return {\"accion\": \"RTH_EMERGENCIA\" if rth else \"PATRULLA\", \"gas_peligroso\": danger}\n"
  },
  {
    "id": "CP-09",
    "practiceId": "cp09",
    "slug": "aqua-sense",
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
    "confianza": "B",
    "resumen": "Dispositivo flotante con sensores de calidad de agua e inteligencia artificial para estanques acuícolas: mide oxígeno disuelto, pH y temperatura, añade variables ambientales, integra Arduino (adquisición) + ESP32 (HMI) y ofrece interfaz táctil local y plataforma web por Wi-Fi/Bluetooth.",
    "wikiAnchor": "f46",
    "sourceCitation": "[F109·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "Real: Arduino (adquisición) + ESP32 (HMI táctil y Wi-Fi/BLE), MIXTO 2026. Mapea directamente al nodo de adquisición AVR Uno/Mega + parseo Python.",
    "domain": "AGRO_AGUA",
    "simFile": "IoT/sims/cp09-aqua-sense.js",
    "arduinoFn": "controlAquaSense",
    "arduinoSignature": "void controlAquaSense(float doMgL, float phAgua, float tempAguaC, float h1, float h2, float h3, bool faultSensor, bool &aireadorOn, bool &valvRecirc, bool &bombaB1, bool &alarm)",
    "pythonFn": "analizar_aquasense",
    "pythonSampleLine": "do=3.4,ph=8.9,temp=29.8,h1=62,h2=50,h3=48,aireador=1,alarm=1",
    "sensors": [
      "Oxígeno disuelto DO (mg/L)",
      "pH del agua",
      "Temperatura agua (°C)",
      "Niveles T1/T2/T3 (conexión con 3Tanques.ino)"
    ],
    "actuators": [
      "Aireador superficial",
      "Válvula de recirculación",
      "Bomba B1 (reposición)",
      "Alarma de calidad/nivel"
    ],
    "physicsModel": "Acoplamiento simplificado solubilidad O2-temperatura (a mayor temp menor DO de saturación), consumo biológico determinista, histéresis de aireador (DO<5.0 ON / >=7.0 OFF) y resguardo de nivel.",
    "faultScenario": "Deriva/falla de sonda DO o pH (pasos 86–104): activar aireador en modo seguro de supervivencia (aireadorOn=true), bloquear bombaB1 si nivel desconocido y alarm=true.",
    "eticaYLimites": "Calibración periódica de sondas DO/pH indispensable; no mezclar con agua salina sin compensación de salinidad.",
    "diagramas": [
      {
        "archivo": "iot_cp09_cp09_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp09_cp09_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp09_cp09_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp09_cp09_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp09_cp09_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp09_cp09_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Oxígeno disuelto DO (mg/L), pH del agua, Temperatura agua (°C) → 2) Lógica determinista (controlAquaSense en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Aireador superficial, Válvula de recirculación, Bomba B1 (reposición) → 4) Telemetría Python (analizar_aquasense): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Aqua-sense.",
      "Provoca la falla de sensor y verifica que controlAquaSense pase a estado fail-safe sin falsas alarmas.",
      "Extiende analizar_aquasense para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-09 Aqua-sense · Calidad de agua flotante acoplada a 3Tanques\nvoid controlAquaSense(float doMgL, float phAgua, float tempAguaC, float h1, float h2, float h3,\n                      bool faultSensor, bool &aireadorOn, bool &valvRecirc, bool &bombaB1, bool &alarm) {\n  (void)h2;\n  if (faultSensor) {\n    aireadorOn = true; valvRecirc = false; bombaB1 = false; alarm = true;\n    return;\n  }\n  if (doMgL < 5.0f || tempAguaC >= 30.0f) aireadorOn = true;\n  else if (doMgL >= 7.0f && tempAguaC <= 27.5f) aireadorOn = false;\n\n  if (h1 < 60.0f) bombaB1 = true;\n  else if (h1 >= 88.0f) bombaB1 = false;\n\n  valvRecirc = (h1 > 22.0f && h3 < 72.0f && phAgua >= 6.5f && phAgua <= 8.5f);\n  alarm = (doMgL < 4.0f || phAgua < 6.5f || phAgua > 8.6f || h1 > 95.0f || h3 > 95.0f);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef analizar_aquasense(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    do_v = float(p.get(\"do\", 6.5))\n    ph = float(p.get(\"ph\", 7.2))\n    return {\"aireacion_urgente\": do_v < 5.0, \"alerta_calidad\": do_v < 4.0 or ph < 6.5 or ph > 8.6}\n"
  },
  {
    "id": "CP-10",
    "practiceId": "cp10",
    "slug": "ictiomind",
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
    "confianza": "B",
    "resumen": "Ecosistema IoT con «Cerebro Predictivo» que monitorea variables fisicoquímicas y meteorológicas para anticipar crisis biológicas en acuicultura. Combina nodos de captación con sensores sumergibles (temperatura, pH, oxígeno disuelto), clima externo vía API, un motor de reglas y una base de datos biológica para ajustar rangos por especie.",
    "wikiAnchor": "f45",
    "sourceCitation": "[F110·p01]",
    "recommendedBoard": "mega",
    "hardwareRealNote": "Ecosistema IoT con «Cerebro Predictivo» y base biológica por especie (2026, IOT_CONECTADO). El motor de reglas determinista por especie corre en AVR Mega y se complementa con pronóstico Python.",
    "domain": "AGRO_AGUA",
    "simFile": "IoT/sims/cp10-ictiomind.js",
    "arduinoFn": "evaluarIctioMind",
    "arduinoSignature": "void evaluarIctioMind(int speciesId, float doMgL, float phAgua, float tempC, float rainMmH, float dDoDt, bool faultSensor, int &riskScore, bool &aeratorBoost, bool &holdFeeding, bool &alarm)",
    "pythonFn": "predecir_crisis_ictio",
    "pythonSampleLine": "especie=1,do=4.3,ph=6.3,temp=31.0,rain=18.0,dDoDt=-0.35,risk=82",
    "sensors": [
      "Especie (0=Tilapia, 1=Trucha, 2=Camarón)",
      "DO (mg/L)",
      "pH",
      "Temperatura (°C)",
      "Lluvia API externa (mm/h)",
      "Pendiente dDO/dt"
    ],
    "actuators": [
      "Índice de riesgo predictivo (0–100)",
      "Aireación intensiva",
      "Suspender alimentación",
      "Alerta preventiva"
    ],
    "physicsModel": "Modelo determinista por especie (trucha exige T más baja y DO más alto que tilapia) + frente meteorológico con caída de presión/DO y derivada suavizada dDO/dt.",
    "faultScenario": "Pérdida de sonda sumergible o API clima caída (pasos 80–96): operar con rangos conservadores por especie, aeratorBoost=true y alarm=true.",
    "eticaYLimites": "Un motor de reglas determinista y auditable debe respaldar cualquier predicción de IA antes de accionar bombas o suspender alimentación masiva.",
    "diagramas": [
      {
        "archivo": "iot_cp10_cp10_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp10_cp10_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp10_cp10_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp10_cp10_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp10_cp10_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp10_cp10_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Especie (0=Tilapia, 1=Trucha, 2=Camarón), DO (mg/L), pH → 2) Lógica determinista (evaluarIctioMind en MEGA): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Índice de riesgo predictivo (0–100), Aireación intensiva, Suspender alimentación → 4) Telemetría Python (predecir_crisis_ictio): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde IctioMind.",
      "Provoca la falla de sensor y verifica que evaluarIctioMind pase a estado fail-safe sin falsas alarmas.",
      "Extiende predecir_crisis_ictio para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-10 IctioMind · Motor de reglas predictivo por especie\nvoid evaluarIctioMind(int speciesId, float doMgL, float phAgua, float tempC, float rainMmH,\n                      float dDoDt, bool faultSensor,\n                      int &riskScore, bool &aeratorBoost, bool &holdFeeding, bool &alarm) {\n  if (faultSensor) {\n    riskScore = 95; aeratorBoost = true; holdFeeding = true; alarm = true;\n    return;\n  }\n  float doMin = 4.0f, tMax = 30.0f, phLo = 6.5f, phHi = 8.5f;\n  if (speciesId == 1) { doMin = 6.0f; tMax = 20.0f; phLo = 6.5f; phHi = 8.2f; }\n  else if (speciesId == 2) { doMin = 4.5f; tMax = 31.0f; phLo = 7.2f; phHi = 8.8f; }\n\n  int s = 0;\n  if (doMgL < doMin) s += 35;\n  if (tempC > tMax) s += 25;\n  if (phAgua < phLo || phAgua > phHi) s += 20;\n  if (rainMmH >= 15.0f) s += 15;\n  if (dDoDt <= -0.25f) s += 20;\n  if (s > 100) s = 100;\n\n  riskScore = s;\n  aeratorBoost = (s >= 45 || dDoDt <= -0.25f);\n  holdFeeding = (s >= 60);\n  alarm = (s >= 60);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef predecir_crisis_ictio(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    risk = int(p.get(\"risk\", 0))\n    return {\"crisis_probable\": risk >= 60, \"suspender_alimento\": risk >= 60}\n"
  },
  {
    "id": "CP-11",
    "practiceId": "cp11",
    "slug": "sigri",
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
    "confianza": "B",
    "resumen": "Sistema de Gestión de Riesgos de Incendios (SIGRI): red de nodos inteligentes con sensores de temperatura, humedad y humo/gases, módulo de comunicación y plataforma digital (app móvil y web) que genera alertas tempranas tipo semáforo y guarda historial.",
    "wikiAnchor": "f50",
    "sourceCitation": "[F111·p01]",
    "recommendedBoard": "mega",
    "hardwareRealNote": "Red de nodos SIGRI (2026, IOT_CONECTADO) con alertas tipo semáforo y plataforma digital. Simula 3 nodos zonales con consenso anti-falsa alarma en Mega + Python.",
    "domain": "SEGURIDAD",
    "simFile": "IoT/sims/cp11-sigri.js",
    "arduinoFn": "evaluarSigri",
    "arduinoSignature": "void evaluarSigri(float tempZ1, float tempZ2, float humZ1, float smokePpm, bool node2Fault, int &trafficLight, bool &sirenOn, bool &sprinklerArm, bool &logEvent)",
    "pythonFn": "procesar_sigri",
    "pythonSampleLine": "temp1=62.0,temp2=48.0,hum=18.0,smoke=540,semaforo=2,sirena=1",
    "sensors": [
      "Temperatura zona 1 y 2 (°C)",
      "Humedad relativa (%)",
      "Humo/gases (ppm)",
      "Estado salud nodo 2"
    ],
    "actuators": [
      "Semáforo (0=VERDE, 1=ÁMBAR, 2=ROJO)",
      "Sirena de alerta",
      "Armado de supresión",
      "Registro de historial"
    ],
    "physicsModel": "Difusión determinista de temperatura y humo entre zonas bajo baja humedad; transición con histéresis VERDE→ÁMBAR→ROJO (evita oscilación del semáforo).",
    "faultScenario": "Caída de nodo 2 (node2Fault=true, pasos 84–100): nunca mostrar VERDE silencioso; elevar al menos a ÁMBAR (tráfico=1) + logEvent=true.",
    "eticaYLimites": "No reemplaza alarmas contra incendio certificadas (NOM-002-STPS / NFPA); todo nodo caído debe alertar pérdida de cobertura.",
    "diagramas": [
      {
        "archivo": "iot_cp11_cp11_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp11_cp11_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp11_cp11_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp11_cp11_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp11_cp11_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp11_cp11_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Temperatura zona 1 y 2 (°C), Humedad relativa (%), Humo/gases (ppm) → 2) Lógica determinista (evaluarSigri en MEGA): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Semáforo (0=VERDE, 1=ÁMBAR, 2=ROJO), Sirena de alerta, Armado de supresión → 4) Telemetría Python (procesar_sigri): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde SIGRI.",
      "Provoca la falla de sensor y verifica que evaluarSigri pase a estado fail-safe sin falsas alarmas.",
      "Extiende procesar_sigri para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-11 SIGRI · Semaforo de riesgo de incendio multi-nodo\nvoid evaluarSigri(float tempZ1, float tempZ2, float humZ1, float smokePpm, bool node2Fault,\n                  int &trafficLight, bool &sirenOn, bool &sprinklerArm, bool &logEvent) {\n  if (node2Fault) {\n    if (smokePpm >= 400.0f || tempZ1 >= 55.0f) {\n      trafficLight = 2; sirenOn = true; sprinklerArm = true; logEvent = true;\n    } else {\n      if (trafficLight < 1) trafficLight = 1;\n      sirenOn = false; sprinklerArm = false; logEvent = true;\n    }\n    return;\n  }\n  bool red = (smokePpm >= 420.0f || tempZ1 >= 55.0f || (tempZ2 >= 50.0f && humZ1 <= 25.0f));\n  bool amber = (smokePpm >= 220.0f || tempZ1 >= 38.0f || tempZ2 >= 36.0f || humZ1 <= 28.0f);\n  if (red) trafficLight = 2;\n  else if (trafficLight == 2 && smokePpm <= 320.0f && tempZ1 <= 46.0f) trafficLight = 1;\n  else if (amber) { if (trafficLight < 1) trafficLight = 1; }\n  else if (smokePpm <= 150.0f && tempZ1 <= 33.0f) trafficLight = 0;\n\n  sirenOn = (trafficLight == 2);\n  sprinklerArm = (trafficLight == 2);\n  logEvent = (trafficLight >= 1);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef procesar_sigri(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    s = int(p.get(\"semaforo\", 0))\n    mapa = {0: \"VERDE\", 1: \"AMBAR\", 2: \"ROJO\"}\n    return {\"semaforo\": mapa.get(s, \"ROJO\"), \"activar_evacuacion\": s == 2}\n"
  },
  {
    "id": "CP-12",
    "practiceId": "cp12",
    "slug": "access",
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
    "confianza": "B",
    "resumen": "Kiosko inteligente que automatiza el registro de usuarios mediante sensores infrarrojos; un Arduino Mega o ESP32 gestiona la lógica de entrada y un backend en Python administra la base de datos, analíticas de flujo y sincronización con servidores en la nube.",
    "wikiAnchor": "f45",
    "sourceCitation": "[F112·p01]",
    "recommendedBoard": "mega",
    "hardwareRealNote": "Real: Arduino Mega o ESP32 + sensores IR + backend Python (2026, IOT_CONECTADO). Coincide de forma nativa con arduino-cli mega + python3 -I.",
    "domain": "DOMOTICA_ACCESO",
    "simFile": "IoT/sims/cp12-access.js",
    "arduinoFn": "controlKioskoAccess",
    "arduinoSignature": "void controlKioskoAccess(bool irEntry, bool irExit, int capacityMax, bool faultSensor, int &occupancy, bool &gateLock, bool &capacityFull, bool &alarm, bool &logEntry)",
    "pythonFn": "registrar_flujo_access",
    "pythonSampleLine": "evento=ENTRADA,occupancy=40,max=40,full=1,fault=0",
    "sensors": [
      "Sensor IR entrada (flanco)",
      "Sensor IR salida (flanco)",
      "Capacidad máxima del recinto"
    ],
    "actuators": [
      "Contador de ocupación (≥0, ≤capacidad)",
      "Cerradura/torniquete (gateLock)",
      "Indicador lleno",
      "Registro de flujo anonimizado"
    ],
    "physicsModel": "Secuencia determinista de pulsos IR de entrada/salida (incluyendo rebotes y ráfaga de saturación); requiere detección por flanco ascendente y saturación >= 0.",
    "faultScenario": "Haz IR bloqueado/saboteado (pasos 88–104): congelar conteo (no desbordar ni contar fantasmas), bloquear puerta en modo seguro y alarm=true.",
    "eticaYLimites": "Privacidad: registrar conteos y tokens opacos en backend Python; evitar guardar biometría o nombres en claro. Definir salida de emergencia fail-safe (liberación sin energía).",
    "diagramas": [
      {
        "archivo": "iot_cp12_cp12_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp12_cp12_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp12_cp12_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp12_cp12_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp12_cp12_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp12_cp12_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Sensor IR entrada (flanco), Sensor IR salida (flanco), Capacidad máxima del recinto → 2) Lógica determinista (controlKioskoAccess en MEGA): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Contador de ocupación (≥0, ≤capacidad), Cerradura/torniquete (gateLock), Indicador lleno → 4) Telemetría Python (registrar_flujo_access): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Access.",
      "Provoca la falla de sensor y verifica que controlKioskoAccess pase a estado fail-safe sin falsas alarmas.",
      "Extiende registrar_flujo_access para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-12 Access · Kiosko IR con deteccion por flanco y bloqueo por aforo\nvoid controlKioskoAccess(bool irEntry, bool irExit, int capacityMax, bool faultSensor,\n                         int &occupancy, bool &gateLock, bool &capacityFull, bool &alarm, bool &logEntry) {\n  static bool prevIn = false;\n  static bool prevOut = false;\n  if (faultSensor) {\n    gateLock = true; capacityFull = (occupancy >= capacityMax); alarm = true; logEntry = false;\n    prevIn = irEntry; prevOut = irExit;\n    return;\n  }\n  logEntry = false;\n  if (irEntry && !prevIn && occupancy < capacityMax) {\n    occupancy++; logEntry = true;\n  }\n  if (irExit && !prevOut && occupancy > 0) {\n    occupancy--;\n  }\n  prevIn = irEntry; prevOut = irExit;\n  capacityFull = (occupancy >= capacityMax);\n  gateLock = capacityFull;\n  alarm = false;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef registrar_flujo_access(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    full = int(p.get(\"occupancy\", 0)) >= int(p.get(\"max\", 25)) or int(p.get(\"full\", 0)) == 1\n    return {\"permitir_acceso\": not full, \"pii_enmascarada\": True}\n"
  },
  {
    "id": "CP-13",
    "practiceId": "cp13",
    "slug": "bicipremium",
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
    "confianza": "B",
    "resumen": "Bicicleta inteligente con luces LED, sensores de presión y velocímetro integrados: un ESP32 gestiona luces y modos de parpadeo, un sensor de efecto Hall y un imán miden la velocidad, y el velocímetro muestra datos de rendimiento en tiempo real.",
    "wikiAnchor": "f47",
    "sourceCitation": "[F113·p01]",
    "recommendedBoard": "nano",
    "hardwareRealNote": "EMBEBIDO_SIN_CONEXION (2025): ESP32 con luces LED, sensor de presión y efecto Hall. Lógica compilable en Nano AVR; reto didáctico opcional: añadir telemetría BLE/WiFi.",
    "domain": "WEARABLE_MOV",
    "simFile": "IoT/sims/cp13-bicipremium.js",
    "arduinoFn": "controlBiciPremium",
    "arduinoSignature": "void controlBiciPremium(int hallPulses, float dtSec, float wheelCircM, float pressurePsi, float ambientLux, bool faultHall, float &speedKmh, int &ledMode, bool &brakeLight, bool &lowPressureWarn)",
    "pythonFn": "resumen_bicipremium",
    "pythonSampleLine": "speed=24.5,psi=32.0,lux=120,mode=2,warn_psi=1",
    "sensors": [
      "Pulsos de sensor efecto Hall",
      "Circunferencia de rueda (m)",
      "Presión de neumático (psi)",
      "Luz ambiental (lx)"
    ],
    "actuators": [
      "Velocímetro (km/h)",
      "Modo LED (0=OFF, 1=DIURNO_PARPADEO, 2=NOCTURNO_FIJO)",
      "Luz de freno (desaceleración)",
      "Alerta baja presión"
    ],
    "physicsModel": "Cinética de rueda determinista (pulsos Hall por paso dt=0.25 s), desaceleración súbita para activar luz de freno y caída gradual de presión de neumático.",
    "faultScenario": "Falla de sensor Hall (sin pulsos válidos con flag faultHall=true, pasos 85–100): speedKmh=0 sin NaN/Inf, mantener luz de seguridad activa (ledMode>=1).",
    "eticaYLimites": "Seguridad vial: el sistema de luces debe permanecer encendido si falla el sensor Hall. Caso EMBEBIDO_SIN_CONEXION: el reto avanzado agrega BLE.",
    "diagramas": [
      {
        "archivo": "iot_cp13_cp13_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp13_cp13_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp13_cp13_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp13_cp13_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp13_cp13_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp13_cp13_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Pulsos de sensor efecto Hall, Circunferencia de rueda (m), Presión de neumático (psi) → 2) Lógica determinista (controlBiciPremium en NANO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Velocímetro (km/h), Modo LED (0=OFF, 1=DIURNO_PARPADEO, 2=NOCTURNO_FIJO), Luz de freno (desaceleración) → 4) Telemetría Python (resumen_bicipremium): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde BiciPremium.",
      "Provoca la falla de sensor y verifica que controlBiciPremium pase a estado fail-safe sin falsas alarmas.",
      "Extiende resumen_bicipremium para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-13 BiciPremium · Hall, luces LED adaptativas y baja presion\nvoid controlBiciPremium(int hallPulses, float dtSec, float wheelCircM, float pressurePsi, float ambientLux,\n                        bool faultHall, float &speedKmh, int &ledMode, bool &brakeLight, bool &lowPressureWarn) {\n  static float prevSpd = 0.0f;\n  lowPressureWarn = (pressurePsi < 35.0f);\n  if (faultHall) {\n    speedKmh = 0.0f; ledMode = 2; brakeLight = false; prevSpd = 0.0f;\n    return;\n  }\n  float dtSafe = dtSec < 0.05f ? 0.05f : dtSec;\n  speedKmh = ((hallPulses * wheelCircM) / dtSafe) * 3.6f;\n  ledMode = (ambientLux < 250.0f) ? 2 : 1;\n  brakeLight = ((prevSpd - speedKmh) >= 4.0f);\n  prevSpd = speedKmh;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef resumen_bicipremium(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    psi = float(p.get(\"psi\", 40))\n    lux = float(p.get(\"lux\", 500))\n    return {\"alerta_presion\": psi < 35.0, \"modo_luz\": \"ALTA\" if lux < 250 else \"DIURNA\"}\n"
  },
  {
    "id": "CP-14",
    "practiceId": "cp14",
    "slug": "cyclotime",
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
    "confianza": "B",
    "resumen": "Gadget compacto para bicicleta: un ESP32 con sensor magnético de odómetro y pantalla LCD calcula velocidad, kilómetros recorridos y calorías aproximadas, sin depender de un smartphone.",
    "wikiAnchor": "f47",
    "sourceCitation": "[F114·p01]",
    "recommendedBoard": "nano",
    "hardwareRealNote": "EMBEBIDO_SIN_CONEXION (2025): ESP32 con sensor magnético de odómetro y LCD, sin smartphone. Lógica de odómetro/calorías compilable en Nano AVR.",
    "domain": "WEARABLE_MOV",
    "simFile": "IoT/sims/cp14-cyclotime.js",
    "arduinoFn": "actualizarCycloTime",
    "arduinoSignature": "void actualizarCycloTime(int magPulses, float wheelCircM, float dtSec, float riderKg, bool resetTrip, bool faultSensor, float &speedKmh, float &distKm, float &kcalTotal, bool &sensorError)",
    "pythonFn": "exportar_cyclotime",
    "pythonSampleLine": "speed=21.2,dist=14.6,kcal=382.0,err=0",
    "sensors": [
      "Pulsos magnéticos de odómetro",
      "Circunferencia rueda (m)",
      "Masa ciclista (kg)",
      "Botón reset"
    ],
    "actuators": [
      "Pantalla LCD simulada: velocidad (km/h)",
      "Distancia acumulada (km)",
      "Calorías estimadas (kcal)",
      "Indicador error de sensor"
    ],
    "physicsModel": "Integración discreta de distancia ds = pulsos * wheelCircM / 1000, velocidad v = (ds / dt) * 3600, estimación metabólica MET determinista proporcional a velocidad y masa.",
    "faultScenario": "Rebote/ruido extremo magnético o faultSensor=true (pasos 80–96): ignorar pulsos espurios, conservar distKm previo (sin salto irreal) y activar sensorError=true.",
    "eticaYLimites": "Calorías son aproximación educativa (no clínica). Caso EMBEBIDO_SIN_CONEXION: el reto Nivel 3 añade exportación BLE/CSV.",
    "diagramas": [
      {
        "archivo": "iot_cp14_cp14_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp14_cp14_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp14_cp14_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp14_cp14_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp14_cp14_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp14_cp14_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Pulsos magnéticos de odómetro, Circunferencia rueda (m), Masa ciclista (kg) → 2) Lógica determinista (actualizarCycloTime en NANO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Pantalla LCD simulada: velocidad (km/h), Distancia acumulada (km), Calorías estimadas (kcal) → 4) Telemetría Python (exportar_cyclotime): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde CycloTime.",
      "Provoca la falla de sensor y verifica que actualizarCycloTime pase a estado fail-safe sin falsas alarmas.",
      "Extiende exportar_cyclotime para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-14 CycloTime · Odometro LCD autonomo y calorias estimadas\nvoid actualizarCycloTime(int magPulses, float wheelCircM, float dtSec, float riderKg, bool resetTrip,\n                         bool faultSensor, float &speedKmh, float &distKm, float &kcalTotal, bool &sensorError) {\n  if (resetTrip) {\n    speedKmh = 0.0f; distKm = 0.0f; kcalTotal = 0.0f; sensorError = faultSensor;\n    return;\n  }\n  if (faultSensor || magPulses < 0 || magPulses > 15) {\n    speedKmh = 0.0f; sensorError = true;\n    return;\n  }\n  float dtSafe = dtSec < 0.05f ? 0.05f : dtSec;\n  float dsKm = (magPulses * wheelCircM) / 1000.0f;\n  speedKmh = (dsKm / dtSafe) * 3600.0f;\n  float met = (speedKmh > 22.0f) ? 9.0f : ((speedKmh > 15.0f) ? 6.5f : ((speedKmh > 1.0f) ? 4.0f : 1.0f));\n  distKm += dsKm;\n  kcalTotal += met * riderKg * (dtSafe / 3600.0f) * 1.05f;\n  sensorError = false;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef exportar_cyclotime(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    d = float(p.get(\"dist\", 0)); kc = float(p.get(\"kcal\", 0))\n    return {\"distancia_valida\": d >= 0 and int(p.get(\"err\", 0)) == 0, \"kcal_estimada\": kc}\n"
  },
  {
    "id": "CP-15",
    "practiceId": "cp15",
    "slug": "bambu-tecnohouse",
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
    "confianza": "B",
    "resumen": "Sistema de casa inteligente (TecnoHouse / Bambú) documentado en código y base de datos: Arduino Mega/Uno/Nano con radios RF24 2.4 GHz, sensores ultrasónicos (contador de personas con filtro de Kalman), GPS, reloj en tiempo real, pantalla TFT, microSD, I2C, control de motores por puente H y una interfaz de escritorio en C# conectada a MySQL.",
    "wikiAnchor": "f49",
    "sourceCitation": "[F115·p01]",
    "recommendedBoard": "mega",
    "hardwareRealNote": "RESIDENCIA_TESIS (≈2015–2020) IOT_CONECTADO: Arduino Mega/Uno/Nano + RF24 2.4 GHz + ultrasónicos (Kalman) + GPS/RTC/TFT/SD/I2C + puente H + C#/MySQL. AVR Mega nativo (RF24 abstraído en struct).",
    "domain": "DOMOTICA",
    "simFile": "IoT/sims/cp15-bambu-tecnohouse.js",
    "arduinoFn": "controlNodoBambu",
    "arduinoSignature": "void controlNodoBambu(float rawDistCm, float prevEstCm, float ambientLux, bool rfOk, bool nightSchedule, float &kalmanDistCm, int &peopleCount, int &hBridgeDir, bool &lightOn, bool &rfRetry)",
    "pythonFn": "procesar_bambu_mysql",
    "pythonSampleLine": "dist=64.2,people=4,light=1,hbridge=0,rf=0,retry=1",
    "sensors": [
      "Distancia ultrasónica cruda con ruido (cm)",
      "Luz ambiente (lx)",
      "Estado radio RF24",
      "Horario nocturno RTC"
    ],
    "actuators": [
      "Filtro de Kalman 1D (dist estimada)",
      "Contador de personas",
      "Puente H (persiana/puerta: -1/0/+1)",
      "Iluminación domótica",
      "Bandera reintento RF24"
    ],
    "physicsModel": "Filtro Kalman 1D escalar determinista sobre distancia ultrasónica ruidosa (mulberry32), cruce por umbral para conteo, control de iluminación por lux/horario y pérdida RF24 programada.",
    "faultScenario": "Pérdida sostenida de radio RF24 (pasos 70–95): activar rfRetry=true y mantener operación local segura de luz y puente H detenido (hBridgeDir=0).",
    "eticaYLimites": "Reconstrucción histórica desde código y SQL (sin memoria completa, confianza B). Nunca incrustar credenciales MySQL en firmware ni clientes de escritorio.",
    "diagramas": [
      {
        "archivo": "iot_cp15_cp15_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp15_cp15_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp15_cp15_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp15_cp15_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp15_cp15_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp15_cp15_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Distancia ultrasónica cruda con ruido (cm), Luz ambiente (lx), Estado radio RF24 → 2) Lógica determinista (controlNodoBambu en MEGA): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Filtro de Kalman 1D (dist estimada), Contador de personas, Puente H (persiana/puerta: -1/0/+1) → 4) Telemetría Python (procesar_bambu_mysql): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Bambú Casa Inteligente (TecnoHouse).",
      "Provoca la falla de sensor y verifica que controlNodoBambu pase a estado fail-safe sin falsas alarmas.",
      "Extiende procesar_bambu_mysql para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-15 Bambu TecnoHouse · Kalman 1D, puente H y reintento RF24\nvoid controlNodoBambu(float rawDistCm, float prevEstCm, float ambientLux, bool rfOk, bool nightSchedule,\n                      float &kalmanDistCm, int &peopleCount, int &hBridgeDir, bool &lightOn, bool &rfRetry) {\n  kalmanDistCm = prevEstCm + 0.35f * (rawDistCm - prevEstCm);\n  if (kalmanDistCm < 85.0f && prevEstCm >= 85.0f && peopleCount < 20) peopleCount++;\n  lightOn = (ambientLux < 200.0f && (peopleCount > 0 || nightSchedule));\n  rfRetry = !rfOk;\n  if (rfRetry) hBridgeDir = 0;\n  else if (nightSchedule) hBridgeDir = -1;\n  else if (ambientLux > 650.0f) hBridgeDir = 1;\n  else hBridgeDir = 0;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef procesar_bambu_mysql(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    return {\"reintento_rf\": int(p.get(\"rf\", 1)) == 0 or int(p.get(\"retry\", 0)) == 1, \"aforo_valido\": int(p.get(\"people\", 0)) >= 0}\n"
  },
  {
    "id": "CP-16",
    "practiceId": "cp16",
    "slug": "incubadora-iotec",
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
    "confianza": "A",
    "resumen": "Diseño 3D e implementación de una bandeja automatizada de volteo y nacimiento para la incubadora IoTec: modelado en SolidWorks, fabricación y verificación funcional; la configuración actual usa un controlador STC-3028, accionamiento de volteo e instrumentación comercial independiente. La arquitectura previa con DHT22, MQ135, MPU6050, LDR y ESP32 no está establecida en el prototipo reportado.",
    "wikiAnchor": "f43",
    "sourceCitation": "[F116·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "RESIDENCIA_TESIS 2026 EMBEBIDO_SIN_CONEXION (confianza A): bandeja automatizada real usa STC-3028 comercial e instrumentación independiente. Arquitectura previa (ESP32/DHT22/MQ135/MPU6050) NO está establecida en el prototipo reportado.",
    "domain": "AGRO_MEC",
    "simFile": "IoT/sims/cp16-incubadora-iotec.js",
    "arduinoFn": "controlBandejaIoTec",
    "arduinoSignature": "void controlBandejaIoTec(float angleDeg, float targetDeg, float stcTempC, bool limitLeft, bool limitRight, bool motorStall, int &motorDir, bool &heaterRelay, bool &faultStop, bool &cycleDone)",
    "pythonFn": "auditar_iotec",
    "pythonSampleLine": "angle=44.8,target=45.0,temp=37.6,stall=0,fault=0",
    "sensors": [
      "Ángulo bandeja (°)",
      "Ángulo objetivo (±45°)",
      "Temperatura controlador STC-3028 (°C)",
      "Finales de carrera izq/der",
      "Atasco motor (stall)"
    ],
    "actuators": [
      "Dirección motor volteo (-1/0/+1)",
      "Relé térmico (interlock STC)",
      "Paro de falla mecánica",
      "Bandera ciclo completado"
    ],
    "physicsModel": "Cinemática rotacional de 1 GDL con histéresis de posición (±1.5°), finales de carrera físicos y ciclo periódico de volteo + control térmico tipo STC-3028.",
    "faultScenario": "Atasco mecánico (motorStall=true, pasos 75–92) o ambos finales de carrera activos simultáneamente: detener motorDir=0 inmediatamente, apagar heaterRelay si sobretemperatura y faultStop=true.",
    "eticaYLimites": "Transparencia de evidencia (confianza A): separar claramente la bandeja actual con STC-3028 de la arquitectura previa propuesta con ESP32/MPU6050.",
    "diagramas": [
      {
        "archivo": "iot_cp16_cp16_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp16_cp16_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp16_cp16_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp16_cp16_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp16_cp16_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp16_cp16_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Ángulo bandeja (°), Ángulo objetivo (±45°), Temperatura controlador STC-3028 (°C) → 2) Lógica determinista (controlBandejaIoTec en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Dirección motor volteo (-1/0/+1), Relé térmico (interlock STC), Paro de falla mecánica → 4) Telemetría Python (auditar_iotec): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Incubadora IoTec (bandeja automatizada).",
      "Provoca la falla de sensor y verifica que controlBandejaIoTec pase a estado fail-safe sin falsas alarmas.",
      "Extiende auditar_iotec para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-16 Incubadora IoTec · Bandeja ±45 deg, finales de carrera y STC-3028\nvoid controlBandejaIoTec(float angleDeg, float targetDeg, float stcTempC, bool limitLeft, bool limitRight,\n                         bool motorStall, int &motorDir, bool &heaterRelay, bool &faultStop, bool &cycleDone) {\n  if (motorStall || (limitLeft && limitRight)) {\n    motorDir = 0; heaterRelay = (stcTempC < 37.5f); faultStop = true; cycleDone = false;\n    return;\n  }\n  float diff = targetDeg - angleDeg;\n  motorDir = 0;\n  if (diff > 1.5f && !limitRight) motorDir = 1;\n  else if (diff < -1.5f && !limitLeft) motorDir = -1;\n\n  if (stcTempC <= 37.4f) heaterRelay = true;\n  else if (stcTempC >= 37.9f) heaterRelay = false;\n\n  faultStop = false;\n  cycleDone = (motorDir == 0 && diff >= -1.5f && diff <= 1.5f);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef auditar_iotec(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    diff = abs(float(p.get(\"angle\", 0)) - float(p.get(\"target\", 45)))\n    return {\"en_tolerancia\": diff <= 2.0, \"fallo_mecanico\": int(p.get(\"stall\", 0)) == 1 or int(p.get(\"fault\", 0)) == 1}\n"
  },
  {
    "id": "CP-17",
    "practiceId": "cp17",
    "slug": "contador-biblioteca",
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
    "confianza": "C",
    "resumen": "Sistema de información estadística para el contador de personas de la biblioteca del IT Zacatepec: integra el hardware contador, una base de datos, backend y frontend para registrar y analizar el uso de la biblioteca.",
    "wikiAnchor": "f49",
    "sourceCitation": "[F117·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "RESIDENCIA_TESIS 2016–2017 EMBEBIDO_SIN_CONEXION (confianza C): reconstruido desde propósito estadístico de biblioteca ITZ; modelado con barrera doble IR A/B en Uno + agregación horaria Python.",
    "domain": "DOMOTICA_DATOS",
    "simFile": "IoT/sims/cp17-contador-biblioteca.js",
    "arduinoFn": "procesarBarreraBiblioteca",
    "arduinoSignature": "void procesarBarreraBiblioteca(bool beamA, bool beamB, bool prevA, bool prevB, bool faultBeam, int &inCount, int &outCount, int &currentInside, bool &alarm)",
    "pythonFn": "estadistica_biblioteca",
    "pythonSampleLine": "hora=11,in=84,out=41,actual=43,fault=0",
    "sensors": [
      "Haz óptico exterior A (bool)",
      "Haz óptico interior B (bool)",
      "Estados previos prevA/prevB"
    ],
    "actuators": [
      "Conteo acumulado de entradas",
      "Conteo de salidas",
      "Ocupación actual (≥0)",
      "Alarma obstrucción"
    ],
    "physicsModel": "Máquina de estados en cuadratura de 2 haces (A→B = entrada, B→A = salida) con eventos deterministas de jornada escolar, rebotes y cálculo de ocupación horaria.",
    "faultScenario": "Haz obstruido > umbral o faultBeam=true (pasos 82–98): congelar contadores y emitir alarm=true para revisión física.",
    "eticaYLimites": "Confianza C (sin memoria completa de hardware en fuente). Privacidad por diseño: solo estadísticas anónimas de aforo, cero cámaras ni datos personales.",
    "diagramas": [
      {
        "archivo": "iot_cp17_cp17_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp17_cp17_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp17_cp17_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp17_cp17_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp17_cp17_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp17_cp17_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Haz óptico exterior A (bool), Haz óptico interior B (bool), Estados previos prevA/prevB → 2) Lógica determinista (procesarBarreraBiblioteca en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Conteo acumulado de entradas, Conteo de salidas, Ocupación actual (≥0) → 4) Telemetría Python (estadistica_biblioteca): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Contador de personas de biblioteca.",
      "Provoca la falla de sensor y verifica que procesarBarreraBiblioteca pase a estado fail-safe sin falsas alarmas.",
      "Extiende estadistica_biblioteca para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-17 Contador Biblioteca · Barrera optica en cuadratura A/B\nvoid procesarBarreraBiblioteca(bool beamA, bool beamB, bool prevA, bool prevB, bool faultBeam,\n                               int &inCount, int &outCount, int &currentInside, bool &alarm) {\n  if (faultBeam) {\n    currentInside = (inCount > outCount) ? (inCount - outCount) : 0;\n    alarm = true;\n    return;\n  }\n  if (beamB && !prevB && prevA) inCount++;\n  else if (beamA && !prevA && prevB) outCount++;\n  currentInside = (inCount > outCount) ? (inCount - outCount) : 0;\n  alarm = false;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef estadistica_biblioteca(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    ok = (int(p.get(\"in\", 0)) - int(p.get(\"out\", 0))) == int(p.get(\"actual\", 0)) and int(p.get(\"actual\", 0)) >= 0\n    return {\"ocupacion_consistente\": ok, \"hora_pico\": int(p.get(\"actual\", 0)) >= 30}\n"
  },
  {
    "id": "CP-18",
    "practiceId": "cp18",
    "slug": "riego-invernadero",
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
    "confianza": "C",
    "resumen": "Propuesta de control autónomo de riego para un invernadero: interfaz hombre-máquina, registro histórico de temperatura, humedad, humedad relativa y luz; sensores inteligentes inalámbricos y solares; circuitos de potencia para actuadores; control estadístico y autocomprobación.",
    "wikiAnchor": "f46",
    "sourceCitation": "[F118·p01]",
    "recommendedBoard": "uno",
    "hardwareRealNote": "RESIDENCIA_TESIS 2016 (anteproyecto) POR_CONFIRMAR (confianza C): sensores inalámbricos solares y HMI; lógica autónoma de riego + autocomprobación compilable en Uno.",
    "domain": "AGRO",
    "simFile": "IoT/sims/cp18-riego-invernadero.js",
    "arduinoFn": "controlRiegoInvernadero",
    "arduinoSignature": "void controlRiegoInvernadero(float tempC, float humSuelo, float humRel, float luzLux, float batSolarPct, bool faultSensor, bool &valvRiego, bool &ventanaOn, bool &mallaSombra, bool &selfTestOk, bool &alarm)",
    "pythonFn": "historico_invernadero",
    "pythonSampleLine": "temp=33.0,humSuelo=28.0,hr=40.0,luz=920,bat=18.0,valv=1,selfTest=1",
    "sensors": [
      "Temperatura (°C)",
      "Humedad de suelo (%)",
      "Humedad relativa (%)",
      "Luz (lx)",
      "Batería solar (%)"
    ],
    "actuators": [
      "Electroválvula de riego",
      "Ventana cenital",
      "Malla sombra",
      "Autocomprobación selfTestOk",
      "Alarma"
    ],
    "physicsModel": "Balance hídrico + térmico + carga solar en batería (dt=0.25 s): riego repone humedad de suelo consumiendo energía; con batería <20 % se prioriza cierre seguro y pulsos cortos.",
    "faultScenario": "Falla en sensor de humedad de suelo (pasos 85–102): selfTestOk=false, cerrar valvRiego=false (evita encharcamiento/desperdicio de agua) y alarm=true.",
    "eticaYLimites": "Anteproyecto 2016 (POR_CONFIRMAR, confianza C): hardware exacto no cerrado. Buen ejercicio para completar arquitectura, presupuesto solar y BOM.",
    "diagramas": [
      {
        "archivo": "iot_cp18_cp18_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp18_cp18_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp18_cp18_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp18_cp18_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp18_cp18_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp18_cp18_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Temperatura (°C), Humedad de suelo (%), Humedad relativa (%) → 2) Lógica determinista (controlRiegoInvernadero en UNO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Electroválvula de riego, Ventana cenital, Malla sombra → 4) Telemetría Python (historico_invernadero): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Control autónomo de riego para invernadero.",
      "Provoca la falla de sensor y verifica que controlRiegoInvernadero pase a estado fail-safe sin falsas alarmas.",
      "Extiende historico_invernadero para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-18 Invernadero Solar · Riego autonomo y guarda de bateria FV\nvoid controlRiegoInvernadero(float tempC, float humSuelo, float humRel, float luzLux, float batSolarPct,\n                             bool faultSensor, bool &valvRiego, bool &ventanaOn, bool &mallaSombra,\n                             bool &selfTestOk, bool &alarm) {\n  if (faultSensor) {\n    valvRiego = false; ventanaOn = true; mallaSombra = true; selfTestOk = false; alarm = true;\n    return;\n  }\n  bool lowBat = (batSolarPct < 20.0f);\n  if (lowBat) valvRiego = false;\n  else if (humSuelo <= 35.0f) valvRiego = true;\n  else if (humSuelo >= 58.0f) valvRiego = false;\n\n  ventanaOn = (tempC >= 29.5f || humRel >= 78.0f);\n  mallaSombra = (luzLux >= 850.0f || tempC >= 32.0f);\n  selfTestOk = true;\n  alarm = lowBat;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef historico_invernadero(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    return {\"ahorro_energia\": float(p.get(\"bat\", 100)) < 25.0, \"riego_activo\": int(p.get(\"valv\", 0)) == 1}\n"
  },
  {
    "id": "CP-19",
    "practiceId": "cp19",
    "slug": "sagrado-agave",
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
    "confianza": "B/C",
    "resumen": "Caso de adopción de Industria 4.0 en la destilería Sagrado Agave (Morelos): sensores IoT para diagnóstico de suelo in situ, medición de componentes y erosión para seleccionar agave autóctono; trazabilidad bajo ciclo PDCA/Deming, soluciones de planta, software de gestión y app para residuos.",
    "wikiAnchor": "f48",
    "sourceCitation": "[F119·p01]",
    "recommendedBoard": "mega",
    "hardwareRealNote": "CONFERENCIA 2023/2026 IOT_CONECTADO (confianza B/C): adopción Industria 4.0 en destilería de mezcal (Morelos). Diagnóstico de suelo + control de proceso bajo ciclo PDCA/Deming.",
    "domain": "IIOT_PROCESO",
    "simFile": "IoT/sims/cp19-sagrado-agave.js",
    "arduinoFn": "controlProcesoAgave",
    "arduinoSignature": "void controlProcesoAgave(float soilMoistPct, float erosionIdx, float fermTempC, float fermPh, float wasteFillPct, bool faultSensor, int &pdcaPhase, bool &coolJacket, bool &wasteDispatch, bool &qualityOk, bool &alarm)",
    "pythonFn": "trazabilidad_agave_pdca",
    "pythonSampleLine": "fermTemp=36.5,fermPh=3.7,waste=88.0,erosion=0.72,pdca=2,alarm=1",
    "sensors": [
      "Humedad suelo parcela (%)",
      "Índice de erosión (0–1)",
      "Temperatura fermentación (°C)",
      "pH fermentación",
      "Nivel tolva residuos/bagazo (%)"
    ],
    "actuators": [
      "Fase PDCA (0=Plan, 1=Do, 2=Check, 3=Act)",
      "Camisa enfriamiento tina",
      "Orden recolección residuos",
      "Indicador calidad de lote",
      "Alarma"
    ],
    "physicsModel": "Tres subsistemas acoplados deterministas: erosión/humedad en parcela, cinética térmica/pH de fermentación con enfriamiento y llenado de contenedor de residuos.",
    "faultScenario": "Falla sonda tina fermentación (pasos 84–100): suspender evaluación qualityOk=false, activar enfriamiento conservador o paro según regla y alarm=true.",
    "eticaYLimites": "Regla de oro de la ponencia IIoT: «proceso malo + tecnología = proceso malo más rápido». Normalizar primero el proceso PDCA antes de sensorizar.",
    "diagramas": [
      {
        "archivo": "iot_cp19_cp19_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp19_cp19_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp19_cp19_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp19_cp19_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp19_cp19_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp19_cp19_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Humedad suelo parcela (%), Índice de erosión (0–1), Temperatura fermentación (°C) → 2) Lógica determinista (controlProcesoAgave en MEGA): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Fase PDCA (0=Plan, 1=Do, 2=Check, 3=Act), Camisa enfriamiento tina, Orden recolección residuos → 4) Telemetría Python (trazabilidad_agave_pdca): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde Sagrado Agave: Industria 4.0 en una destilería de mezcal.",
      "Provoca la falla de sensor y verifica que controlProcesoAgave pase a estado fail-safe sin falsas alarmas.",
      "Extiende trazabilidad_agave_pdca para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-19 Sagrado Agave · Industria 4.0 con ciclo PDCA\nvoid controlProcesoAgave(float soilMoistPct, float erosionIdx, float fermTempC, float fermPh,\n                         float wasteFillPct, bool faultSensor,\n                         int &pdcaPhase, bool &coolJacket, bool &wasteDispatch, bool &qualityOk, bool &alarm) {\n  (void)soilMoistPct;\n  if (faultSensor) {\n    pdcaPhase = 3; coolJacket = true; wasteDispatch = (wasteFillPct >= 85.0f); qualityOk = false; alarm = true;\n    return;\n  }\n  if (fermTempC >= 34.0f) coolJacket = true;\n  else if (fermTempC <= 30.0f) coolJacket = false;\n\n  bool phOk = (fermPh >= 3.8f && fermPh <= 4.6f);\n  qualityOk = (phOk && fermTempC >= 26.0f && fermTempC <= 35.5f);\n  wasteDispatch = (wasteFillPct >= 85.0f);\n  alarm = (!qualityOk || wasteDispatch || erosionIdx >= 0.7f);\n  pdcaPhase = alarm ? 3 : (wasteDispatch ? 2 : 1);\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef trazabilidad_agave_pdca(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    return {\"despachar_residuo\": float(p.get(\"waste\", 0)) >= 85.0, \"alerta_fermentacion\": float(p.get(\"fermTemp\", 30)) >= 34.0 or float(p.get(\"fermPh\", 4.2)) < 3.8}\n"
  },
  {
    "id": "CP-20",
    "practiceId": "cp20",
    "slug": "techguard",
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
    "confianza": "B/C",
    "resumen": "Alarma para detectar roturas de vidrio en automóviles: un sensor de impacto detecta alteraciones del estado base del cristal y activa una alarma inmediata cuando el sistema de seguridad está operativo, con el objetivo de disuadir robos y dar tranquilidad al propietario.",
    "wikiAnchor": "f49",
    "sourceCitation": "[F120·p01]",
    "recommendedBoard": "nano",
    "hardwareRealNote": "CONCURSO 2024 POR_CONFIRMAR (confianza B/C): alarma automotriz por rotura de vidrio con sensor de impacto; controlador no especificado, modelado en Nano con procesamiento de umbral/baseline.",
    "domain": "SEGURIDAD_AUTO",
    "simFile": "IoT/sims/cp20-techguard.js",
    "arduinoFn": "evaluarTechGuard",
    "arduinoSignature": "void evaluarTechGuard(float impactG, float baselineG, float vibDurationMs, bool systemArmed, bool faultSensor, bool &glassBreakDetected, bool &alarmSiren, bool &falseAlarmFiltered, bool &tamperAlert)",
    "pythonFn": "analizar_techguard",
    "pythonSampleLine": "impact=8.4,base=0.6,dur=12.0,armed=1,break=1,siren=1",
    "sensors": [
      "Señal sensor de impacto piezo/acelerómetro (g)",
      "Estado base adaptativo (g)",
      "Duración del pulso (ms)",
      "Estado armado del vehículo (bool)"
    ],
    "actuators": [
      "Detección de rotura de cristal",
      "Sirena inmediata",
      "Indicador de golpe normal filtrado",
      "Alerta de sabotaje/falla"
    ],
    "physicsModel": "Serie temporal de impacto de alta resolución relativa: golpes breves de baja energía (tráfico/lluvia) vs pico agudo de rotura (alta energía + firma temporal) comparados contra baseline móvil.",
    "faultScenario": "Desconexión/sabotaje de sensor de impacto mientras systemArmed=true (pasos 88–104): activar tamperAlert=true y alarmSiren=true.",
    "eticaYLimites": "Controlador y conectividad exactos están POR_CONFIRMAR. Pruebas físicas deben evitar ruido molesto y definir temporización automática de paro de sirena.",
    "diagramas": [
      {
        "archivo": "iot_cp20_cp20_img01_arquitectura_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp20_cp20_img01_arquitectura_01.png",
        "tipo": "diagrama"
      },
      {
        "archivo": "iot_cp20_cp20_img02_flujo_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp20_cp20_img02_flujo_01.png",
        "tipo": "foto_caso"
      },
      {
        "archivo": "iot_cp20_cp20_img03_ruta_01.png",
        "rutaWeb": "../site/media/wiki/iot/iot_cp20_cp20_img03_ruta_01.png",
        "tipo": "foto_caso"
      }
    ],
    "flujoDatoDecisionAccion": "1) Adquisición: Señal sensor de impacto piezo/acelerómetro (g), Estado base adaptativo (g), Duración del pulso (ms) → 2) Lógica determinista (evaluarTechGuard en NANO): evalúa umbrales/histéresis y falla de sensor → 3) Actuación segura: Detección de rotura de cristal, Sirena inmediata, Indicador de golpe normal filtrado → 4) Telemetría Python (analizar_techguard): parseo CSV y alertas.",
    "retos": [
      "Reproduce la condición nominal y ajusta los controles deslizantes para observar cómo responde TechGuard.",
      "Provoca la falla de sensor y verifica que evaluarTechGuard pase a estado fail-safe sin falsas alarmas.",
      "Extiende analizar_techguard para registrar estadísticas o umbrales adicionales en la trama serial."
    ],
    "arduinoStarter": "// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\n// CP-20 TechGuard · Deteccion rotura de cristal vs ruido base\nvoid evaluarTechGuard(float impactG, float baselineG, float vibDurationMs, bool systemArmed,\n                      bool faultSensor, bool &glassBreakDetected, bool &alarmSiren,\n                      bool &falseAlarmFiltered, bool &tamperAlert) {\n  if (faultSensor && systemArmed) {\n    glassBreakDetected = false; alarmSiren = true; falseAlarmFiltered = false; tamperAlert = true;\n    return;\n  }\n  if (!systemArmed) {\n    glassBreakDetected = false; alarmSiren = false; falseAlarmFiltered = false; tamperAlert = false;\n    return;\n  }\n  float delta = impactG - baselineG;\n  bool isBreak = (delta >= 4.5f && vibDurationMs >= 8.0f);\n  glassBreakDetected = isBreak;\n  alarmSiren = isBreak;\n  falseAlarmFiltered = (delta >= 1.2f && !isBreak);\n  tamperAlert = false;\n}\n",
    "pythonStarter": "# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0\ndef analizar_techguard(linea: str) -> dict:\n    p = dict(kv.split(\"=\") for kv in linea.strip().split(\",\") if \"=\" in kv)\n    rot = int(p.get(\"break\", 0)) == 1 and int(p.get(\"armed\", 0)) == 1\n    return {\"rotura_confirmada\": rot, \"falsa_alarma\": False}\n"
  }
];
