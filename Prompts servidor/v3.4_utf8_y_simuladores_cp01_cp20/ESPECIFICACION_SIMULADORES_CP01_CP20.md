# Especificación Técnica de los 20 Simuladores IoT (`CP-01`–`CP-20`) · Didaktikos v3.4.0

> Fuente base verificada: `IoT/iot-data.js`, `site/media/wiki/iot/manifest.json` y `wiki/articles/42..51`.
> Todos los simuladores deben ser **100 % deterministas (`mulberry32`)**, **CSP-safe (`0` inline / `0` `eval()`)**, **compatibles `file://`**, y con núcleo Arduino compilable en `arduino-cli` (`arduino:avr@1.8.8`: `uno`, `mega`, `nano`).
> Las imágenes extraídas marcadas como `foto_caso` requieren revisión humana antes de destacarlas públicamente (`Conocimiento_acumulado.md` §58.4); los 3 diagramas generados (`arquitectura`, `flujo`, `ruta`) están verificados en disco para los 20 casos.

## Matriz resumen (`CP-01`–`CP-20`)

| ID | Caso | Nivel IoT | Placa AVR sim. | Módulo JS | Wiki | Función Arduino | Función Python | Imágenes |
|---|---|---|---|---|---|---|---|---|
| `CP-01` | **Grow Advisor** | `POR_CONFIRMAR` | `uno` | `IoT/sims/cp01-grow-advisor.js` | `#f46` | `controlGrowAdvisor` | `analizar_grow_advisor` | 7 |
| `CP-02` | **IncubEggs** | `IOT_CONECTADO` | `uno` | `IoT/sims/cp02-incubeggs.js` | `#f43` | `controlIncubEggs` | `evaluar_incubeggs` | 7 |
| `CP-03` | **MI FAV** | `IOT_CONECTADO` | `nano` | `IoT/sims/cp03-mi-fav.js` | `#f47` | `evaluarPulseraMiFav` | `procesar_mifav` | 6 |
| `CP-04` | **Tlallinnova** | `POR_CONFIRMAR` | `uno` | `IoT/sims/cp04-tlallinnova.js` | `#f46` | `evaluarSueloTlallinnova` | `recomendar_cultivo` | 5 |
| `CP-05` | **Beat** | `IOT_CONECTADO` | `nano` | `IoT/sims/cp05-beat.js` | `#f47` | `evaluarAlertaBeat` | `analizar_beat_iomt` | 5 |
| `CP-06` | **NOMSense** | `IOT_CONECTADO` | `uno` | `IoT/sims/cp06-nomsense.js` | `#f42` | `evaluarNomSense` | `evaluar_cumplimiento_nom` | 5 |
| `CP-07` | **SensorVital** | `IOT_CONECTADO` | `mega` | `IoT/sims/cp07-sensorvital.js` | `#f44` | `controlNodoMina` | `gateway_sensorvital` | 6 |
| `CP-08` | **VelDron** | `IOT_CONECTADO` | `nano` | `IoT/sims/cp08-veldron.js` | `#f48` | `controlVelDron` | `procesar_veldron` | 7 |
| `CP-09` | **Aqua-sense** | `IOT_CONECTADO` | `uno` | `IoT/sims/cp09-aqua-sense.js` | `#f46` | `controlAquaSense` | `analizar_aquasense` | 7 |
| `CP-10` | **IctioMind** | `IOT_CONECTADO` | `mega` | `IoT/sims/cp10-ictiomind.js` | `#f45` | `evaluarIctioMind` | `predecir_crisis_ictio` | 6 |
| `CP-11` | **SIGRI** | `IOT_CONECTADO` | `mega` | `IoT/sims/cp11-sigri.js` | `#f50` | `evaluarSigri` | `procesar_sigri` | 3 |
| `CP-12` | **Access** | `IOT_CONECTADO` | `mega` | `IoT/sims/cp12-access.js` | `#f45` | `controlKioskoAccess` | `registrar_flujo_access` | 6 |
| `CP-13` | **BiciPremium** | `EMBEBIDO_SIN_CONEXION` | `nano` | `IoT/sims/cp13-bicipremium.js` | `#f47` | `controlBiciPremium` | `resumen_bicipremium` | 3 |
| `CP-14` | **CycloTime** | `EMBEBIDO_SIN_CONEXION` | `nano` | `IoT/sims/cp14-cyclotime.js` | `#f47` | `actualizarCycloTime` | `exportar_cyclotime` | 3 |
| `CP-15` | **Bambú Casa Inteligente (TecnoHouse)** | `IOT_CONECTADO` | `mega` | `IoT/sims/cp15-bambu-tecnohouse.js` | `#f49` | `controlNodoBambu` | `procesar_bambu_mysql` | 6 |
| `CP-16` | **Incubadora IoTec (bandeja automatizada)** | `EMBEBIDO_SIN_CONEXION` | `uno` | `IoT/sims/cp16-incubadora-iotec.js` | `#f43` | `controlBandejaIoTec` | `auditar_iotec` | 7 |
| `CP-17` | **Contador de personas de biblioteca** | `EMBEBIDO_SIN_CONEXION` | `uno` | `IoT/sims/cp17-contador-biblioteca.js` | `#f49` | `procesarBarreraBiblioteca` | `estadistica_biblioteca` | 3 |
| `CP-18` | **Control autónomo de riego para invernadero** | `POR_CONFIRMAR` | `uno` | `IoT/sims/cp18-riego-invernadero.js` | `#f46` | `controlRiegoInvernadero` | `historico_invernadero` | 7 |
| `CP-19` | **Sagrado Agave: Industria 4.0 en una destilería de mezcal** | `IOT_CONECTADO` | `mega` | `IoT/sims/cp19-sagrado-agave.js` | `#f48` | `controlProcesoAgave` | `trazabilidad_agave_pdca` | 7 |
| `CP-20` | **TechGuard** | `POR_CONFIRMAR` | `nano` | `IoT/sims/cp20-techguard.js` | `#f49` | `evaluarTechGuard` | `analizar_techguard` | 7 |

## Ficha detallada por caso de estudio

### CP-01 · Grow Advisor (`cp01`)

- **Origen / Año / Confianza:** CONCURSO · 2022 · `B/C` · Cita `[F101·p01]` · Wiki `#f46`
- **Nivel IoT / Dificultad / Horas:** `POR_CONFIRMAR` · Nivel 2 · 6–8 h (5 sesiones) · Módulos: `AGRO, SENS, DATOS, NEGOCIO`
- **Resumen:** Dispositivo sensor de crecimiento para cultivos de agricultura protegida (invernaderos, macrotúneles y malla sombra). Integra en un solo nodo la medición de temperatura ambiental, temperatura del suelo, calidad del aire, luminosidad y humedad ambiental, además del control de radiación ultravioleta; almacena los datos y los pone a disposición para consulta y análisis, con paneles solares como fuente principal de energía.
- **Hardware real vs simulación AVR (`uno`):** Nivel POR_CONFIRMAR en fuente (2022): controlador no detallado; núcleo modelado en AVR Uno (compatible ESP32) con alimentación solar.
- **Archivo del simulador:** `IoT/sims/cp01-grow-advisor.js`
- **Sensores:** Temperatura ambiental (°C), Temperatura de suelo (°C), Calidad del aire (ppm), Luminosidad (lx), Humedad ambiental (%), Índice UV (0–12)
- **Actuadores / Salidas:** Riego PWM (0–255), Malla sombra UV (ON/OFF), Ventilación cenital (ON/OFF), Alarma visual/registro
- **Escena SVG interactiva:** Invernadero/macrotúnel con panel solar, barra de radiación UV, sensores de aire y suelo, ventilador y aspersor.
- **Controles (sliders):** `solarLoad` (Carga solar / UV: 0.4–1.6 ×); `ventDemand` (Estrés térmico: 0.5–1.5 ×)
- **Modelo físico determinista:** Euler discreto dt=0.25 s (120 pasos, mulberry32): insolación sinusoidal + pulso de calor; tempAmb responde a carga solar y ventilación; uvIndex sube con insolación y se atenúa 55 % si mallaUv=true; humAmb cae por calor y sube con riegoPwm.
- **Inyección de falla (`fail-safe`):** Desconexión / lectura NaN o fuera de rango en sensor ambiental (pasos 80–98): apagar riegoPwm=0, activar ventilacion=false, desplegar mallaUv=true (protección pasiva) y alarma=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlGrowAdvisor(float tempAmb, float tempSuelo, float airQ, float luzLux, float humAmb, float uvIndex, bool faultSensor, int &riegoPwm, bool &mallaUv, bool &ventilacion, bool &alarma);
  ```
- **Contrato Python (`python3 -I`):** `analizar_grow_advisor(linea)` · Muestra: `tempAmb=31.5,tempSuelo=24.0,airQ=820,luzLux=900,humAmb=42.0,uvIndex=8.5,alarm=0` · Verificación: `malla_uv==True and ventilacion==True and estado=='ALERTA'`
- **Criterios de evaluación:** `compiles, uv_protection, thermal_vent, soil_irrigation, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp01_cp01_img01_arquitectura_01.png`, `iot_cp01_cp01_img02_flujo_01.png`, `iot_cp01_cp01_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Indicar explícitamente que el controlador y protocolo exactos de 2022 están POR_CONFIRMAR; evitar atribuir marca de placa no documentada.

### CP-02 · IncubEggs (`cp02`)

- **Origen / Año / Confianza:** MIXTO · 2021–2023 · `B` · Cita `[F102·p01]` · Wiki `#f43`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 2 · 8–10 h (5–6 sesiones) · Módulos: `SENS, MCU, DATOS, NEGOCIO`
- **Resumen:** Incubadora automatizada, monitoreable y controlable a través de una aplicación móvil. Mide temperatura, humedad y ventilación, automatiza el volteo y avisa cuando algún parámetro sale de rango; busca ser accesible para pequeños y medianos avicultores y emprendedores.
- **Hardware real vs simulación AVR (`uno`):** Caso MIXTO (2021–2023) IOT_CONECTADO con app móvil; lógica de lazo térmico local compilable en Arduino Uno/Mega y escalable a ESP32.
- **Archivo del simulador:** `IoT/sims/cp02-incubeggs.js`
- **Sensores:** Temperatura cámara (°C, rango huevo 37.5–37.8 °C), Humedad relativa (%), Reloj de ciclo de volteo (s)
- **Actuadores / Salidas:** Calefactor PWM (0–255), Humidificador (ON/OFF), Ventilador de circulación (ON/OFF), Servomotor de volteo periódico, Alarma fuera de rango
- **Escena SVG interactiva:** Cámara incubadora con bandeja inclinable animada (volteo), resistencia calefactora, neblina de humedad, ventilador y gráfica térmica.
- **Controles (sliders):** `ambientC` (Temperatura exterior: 15–34 °C); `turnPeriodS` (Periodo de volteo: 4–12 s)
- **Modelo físico determinista:** Balance térmico de cámara dt=0.25 s con pérdidas proporcionales a (tempC - ambientC), calefactor proporcional/PI clamped [0..255], humedad con pérdida por ventilador y aporte del humidificador, volteo periódico determinista.
- **Inyección de falla (`fail-safe`):** Falla de sonda térmica (pasos 85–102): corte obligatorio de heaterPwm=0 (evita sobrecalentar embriones), ventilación de seguridad o apagado seguro según regla y alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlIncubEggs(float tempC, float humPct, float elapsedSec, bool faultSensor, int &heaterPwm, bool &humidifierOn, bool &fanOn, bool &turnServo, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `evaluar_incubeggs(linea)` · Muestra: `temp=39.2,hum=44.0,heater=0,fan=1,turn=1,alarm=1` · Verificación: `alerta==True and causa_temp=='ALTA'`
- **Criterios de evaluación:** `compiles, temp_band, humidity_band, turning_cycle, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp02_cp02_img01_arquitectura_01.png`, `iot_cp02_cp02_img02_flujo_01.png`, `iot_cp02_cp02_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Bienestar animal: nunca energizar calefactor sin lectura válida; incluir alarma acústica/app ante deriva > ±1.0 °C.

### CP-03 · MI FAV (`cp03`)

- **Origen / Año / Confianza:** CONCURSO · 2023 · `B/C` · Cita `[F103·p01]` · Wiki `#f47`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 8–10 h (5–6 sesiones) · Módulos: `SENS, MCU, WEAR, DATOS, ETICA`
- **Resumen:** Pulsera de monitoreo y alertamiento para personas vulnerables. Integra sensores de respuesta galvánica (estrés), oxigenación y ritmo cardíaco, identificación por RFID, alertas por vibración, sonido y luz, y una aplicación móvil con visualización en tiempo real.
- **Hardware real vs simulación AVR (`nano`):** Pulsera wearable IOT_CONECTADO (2023) con app móvil; algoritmo de detección y alerta modelado en Nano (compacto) y escalable a ESP32+BLE.
- **Archivo del simulador:** `IoT/sims/cp03-mi-fav.js`
- **Sensores:** Ritmo cardíaco (bpm), Oxigenación SpO2 (%), Respuesta galvánica GSR (estrés, 0–1023), Identificador RFID (validado/seudonimizado)
- **Actuadores / Salidas:** Vibrador háptico, Zumbador local, LED de alerta, Trama SOS (solo sin datos PII en claro)
- **Escena SVG interactiva:** Pulsera biométrica con curva PPG/BPM, barra SpO2, indicador GSR, lector RFID y LEDs háptico/sonoro/SOS.
- **Controles (sliders):** `stressEvent` (Intensidad de evento estrés: 0–1 ); `spo2Drop` (Caída SpO2 simulada: 0–15 %)
- **Modelo físico determinista:** Generador determinista de pulso cardíaco + episodio de estrés/desaturación (mulberry32), con histéresis para evitar parpadeo de falsas alarmas.
- **Inyección de falla (`fail-safe`):** Desprendimiento de pulsera / lectura inválida SpO2=0 (pasos 88–104): no disparar falso SOS médico definitivo, activar alerta técnica local (LED/vibración) para recolocar sensor.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarPulseraMiFav(float bpm, float spo2Pct, float gsrStress, bool rfidValid, bool faultSensor, bool &vibAlert, bool &buzzerAlert, bool &ledAlert, bool &sosTx);
  ```
- **Contrato Python (`python3 -I`):** `procesar_mifav(linea)` · Muestra: `bpm=134,spo2=89.0,gsr=840,rfid=1,sos=1` · Verificación: `nivel_riesgo=='CRITICO' and anonimizado==True`
- **Criterios de evaluación:** `compiles, spo2_alert, stress_hysteresis, rfid_gate, fault_no_false_sos, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp03_cp03_img01_arquitectura_01.png`, `iot_cp03_cp03_img02_flujo_01.png`, `iot_cp03_cp03_img03_ruta_01.png` (+3 foto(s) fuente)
- **Ética, privacidad y límites:** Privacidad y ética obligatoria: NO sustituye diagnóstico médico; seudonimizar RFID en tramas y no almacenar nombres reales (LFPDPPP).

### CP-04 · Tlallinnova (`cp04`)

- **Origen / Año / Confianza:** CONCURSO · 2023 · `B/C` · Cita `[F104·p01]` · Wiki `#f46`
- **Nivel IoT / Dificultad / Horas:** `POR_CONFIRMAR` · Nivel 2 · 6–8 h (5 sesiones) · Módulos: `AGRO, SENS, DATOS, NEGOCIO`
- **Resumen:** Servicio de análisis de suelo para viabilidad de cultivos: sensores + análisis de datos con inteligencia artificial en la nube para evaluar nutrientes y recomendar manejo; se plantea una línea de sensores y suscripciones.
- **Hardware real vs simulación AVR (`uno`):** Nivel POR_CONFIRMAR (2023): arquitectura física de sensores no detallada; simula diagnóstico NPK/pH/humedad en nodo Uno con salida CSV hacia analítica en la nube.
- **Archivo del simulador:** `IoT/sims/cp04-tlallinnova.js`
- **Sensores:** Nitrógeno N (mg/kg), Fósforo P (mg/kg), Potasio K (mg/kg), pH del suelo (3.5–9.0), Humedad de suelo (%)
- **Actuadores / Salidas:** Índice de viabilidad calculado (0–100 %), Bandera riego, Bandera enmienda pH/cal, Bandera fertilización NPK, Alerta de deriva/falla
- **Escena SVG interactiva:** Perfil estratigráfico de suelo con sondas NPK/pH/humedad, barras comparativas contra óptimo agronómico y panel de recomendación.
- **Controles (sliders):** `acidification` (Acidificación del suelo: 0–2.0 pH); `leaching` (Lavado de nutrientes: 0.5–1.8 ×)
- **Modelo físico determinista:** Modelo determinista de agotamiento de N/P/K y deriva de pH/humedad ante riego o lluvia simulada; cálculo de índice de viabilidad ponderado por distancia a banda óptima.
- **Inyección de falla (`fail-safe`):** Sonda pH en circuito abierto (pH <= 0 o >= 14, pasos 75–92): invalidar recomendación automática, congelar dosis de químicos y activar alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarSueloTlallinnova(float nMgKg, float pMgKg, float kMgKg, float phSuelo, float humPct, bool faultSensor, int &viabilidadPct, bool &reqRiego, bool &reqCal, bool &reqNpk, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `recomendar_cultivo(linea)` · Muestra: `n=28,p=18,k=110,ph=5.1,hum=29.0,viab=54` · Verificación: `len(recomendaciones)>=2 and alerta_suelo==True`
- **Criterios de evaluación:** `compiles, viability_calc, ph_amendment, npk_flag, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp04_cp04_img01_arquitectura_01.png`, `iot_cp04_cp04_img02_flujo_01.png`, `iot_cp04_cp04_img03_ruta_01.png` (+2 foto(s) fuente)
- **Ética, privacidad y límites:** Controlador exacto y modelo de IA en la nube están POR_CONFIRMAR; las recomendaciones son didácticas y requieren análisis de laboratorio real.

### CP-05 · Beat (`cp05`)

- **Origen / Año / Confianza:** CONCURSO · 2024 · `B/C` · Cita `[F105·p01]` · Wiki `#f47`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 8–10 h (5–6 sesiones) · Módulos: `WEAR, DATOS, ETICA, NEGOCIO`
- **Resumen:** Dispositivo médico corporal y software IoMT para detección temprana de infarto: monitorea signos vitales mediante sensores, analiza los datos en una aplicación móvil y envía alertas automáticas a un familiar y al 911 con la ubicación geográfica.
- **Hardware real vs simulación AVR (`nano`):** Dispositivo corporal IoMT (2024) IOT_CONECTADO con alerta a familiar y 911; modelado lógico en Nano (AVR) con coordenadas anonimizadas de prueba.
- **Archivo del simulador:** `IoT/sims/cp05-beat.js`
- **Sensores:** Frecuencia cardíaca HR (bpm), Saturación SpO2 (%), Variabilidad HRV (ms), Acelerómetro / caída (g)
- **Actuadores / Salidas:** Nivel de riesgo (0–3), Pre-alerta local (confirmación/cancelación), Aviso a contacto, Escalación simulada 911 (sin GPS real)
- **Escena SVG interactiva:** Monitor IoMT con trazo ECG esquemático sintético, semáforo de riesgo 0–3, temporizador de cancelación anti-falsa alarma y mapa abstracto de ubicación.
- **Controles (sliders):** `cardiacSpike` (Severidad evento simulado: 0.2–1.0 ); `artifactNoise` (Artefacto de movimiento: 0–1.0 )
- **Modelo físico determinista:** Simulación determinista de signos vitales sintéticos (no clínicos): periodo basal, episodio de taquicardia/baja HRV/baja SpO2, más artefacto de movimiento para enseñar filtrado anti-falsa alarma.
- **Inyección de falla (`fail-safe`):** Electrodo/sensor desconectado o saturado (pasos 82–100): degradar a riskLevel=0/aviso técnico, PROHIBIDO escalar al 911 por ruido o falla de sensor.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarAlertaBeat(float hrBpm, float spo2Pct, float hrvMs, float motionG, bool faultSensor, int &riskLevel, bool &preAlertUser, bool &notifyContact, bool &escalate911);
  ```
- **Contrato Python (`python3 -I`):** `analizar_beat_iomt(linea)` · Muestra: `hr=158,spo2=86.5,hrv=14.0,motion=0.1,risk=3,esc911=1` · Verificación: `escalar_911==True and pii_enmascarada==True`
- **Criterios de evaluación:** `compiles, motion_artifact_filter, risk_escalation, contact_before_911, fault_no_911, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp05_cp05_img01_arquitectura_01.png`, `iot_cp05_cp05_img02_flujo_01.png`, `iot_cp05_cp05_img03_ruta_01.png` (+2 foto(s) fuente)
- **Ética, privacidad y límites:** CRÍTICO: Simulador estrictamente educativo, NO apto para diagnóstico médico real ni llamadas reales a 911. Coordenadas siempre ficticias.

### CP-06 · NOMSense (`cp06`)

- **Origen / Año / Confianza:** CONCURSO · 2025 · `B` · Cita `[F106·p01]` · Wiki `#f42`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 2 · 6–8 h (5 sesiones) · Módulos: `SENS, MCU, DATOS, ETICA`
- **Resumen:** Sistema de monitoreo ambiental laboral con sensores Arduino y una interfaz en Python. Mide iluminación, ruido, vibración, humedad y temperatura, compara las lecturas contra umbrales de las NOMs y genera alertas visuales y sonoras en una computadora.
- **Hardware real vs simulación AVR (`uno`):** Arduino + interfaz Python (2025) IOT_CONECTADO: mapeo directo 1:1 con el servidor sandbox (arduino-cli uno + python3 -I).
- **Archivo del simulador:** `IoT/sims/cp06-nomsense.js`
- **Sensores:** Iluminación (lx), Ruido laboral (dB), Vibración (m/s²), Humedad (%), Temperatura (°C)
- **Actuadores / Salidas:** Alertas individuales por magnitud (luz/ruido/vib/térmico), Alarma visual y sonora (buzzer), Registro CSV Python
- **Escena SVG interactiva:** Estación de puesto laboral con 5 medidores tipo semáforo (luz, decibeles, vibración, humedad, temperatura) y baliza sonora.
- **Controles (sliders):** `noiseGain` (Carga de ruido taller: 0.6–1.4 ×); `luxLevel` (Atenuación luminaria: 0.3–1.4 ×)
- **Modelo físico determinista:** Perfil de turno laboral determinista dt=0.25 s con picos de maquinaria (ruido y vibración), caída de iluminación y deriva térmica (mulberry32). Umbrales pedagógicos configurables de referencia laboral.
- **Inyección de falla (`fail-safe`):** Micrófono/sensor fuera de escala (pasos 85–102): activar alarmBuzzer=true y marcar diagnóstico de calibración (evitar falso 'cumplimiento NOM').
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarNomSense(float luzLux, float ruidoDb, float vibMs2, float humPct, float tempC, bool faultSensor, bool &warnLuz, bool &warnRuido, bool &warnVib, bool &warnTermico, bool &alarmBuzzer);
  ```
- **Contrato Python (`python3 -I`):** `evaluar_cumplimiento_nom(linea)` · Muestra: `luz=180,ruido=92.5,vib=5.4,hum=72.0,temp=33.2,alarm=1` · Verificación: `cumple_nom==False and len(incumplimientos)>=2`
- **Criterios de evaluación:** `compiles, light_threshold, noise_threshold, vibration_threshold, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp06_cp06_img01_arquitectura_01.png`, `iot_cp06_cp06_img02_flujo_01.png`, `iot_cp06_cp06_img03_ruta_01.png` (+2 foto(s) fuente)
- **Ética, privacidad y límites:** Nota normativa: los umbrales del simulador son didácticos; verificar siempre la NOM vigente y certificados de calibración del instrumento antes de dictaminar cumplimiento real.

### CP-07 · SensorVital (`cp07`)

- **Origen / Año / Confianza:** CONCURSO · 2025 · `A/B` · Cita `[F107·p01]` · Wiki `#f44`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `SENS, MCU, CONECT, DATOS, IND`
- **Resumen:** Sistema IoT para minas subterráneas: nodos ESP32 con sensores ambientales (temperatura/humedad, luz, sonido y gas MQ-2114L) que envían datos por HTTP o LoRaWAN a un gateway Raspberry Pi y a una plataforma web NestJS/MySQL/Angular, con alertas y predicción de mantenimiento con IA.
- **Hardware real vs simulación AVR (`mega`):** Real: nodos ESP32 + gateway Raspberry Pi + HTTP/LoRaWAN + NestJS/MySQL/Angular (2025, confianza A/B). El núcleo lógico de seguridad y buffer offline se compila en AVR Mega sin depender de WiFi.h/LoRa.h.
- **Archivo del simulador:** `IoT/sims/cp07-sensorvital.js`
- **Sensores:** Temperatura (°C), Humedad (%), Luz galería (lx), Sonido (dB), Gas MQ-2114L (ppm), Estado enlace primario (HTTP up/down)
- **Actuadores / Salidas:** Nivel de alerta (0–3), Sirena de evacuación local, Buffer local en memoria ante pérdida de red, Conmutación a LoRaWAN
- **Escena SVG interactiva:** Túnel minero subterráneo con 2 nodos sensores, enlace primario HTTP (con corte simulado), respaldo LoRaWAN hacia gateway Raspberry Pi y sirena.
- **Controles (sliders):** `gasSurge` (Fuga de gas en galería: 0.5–2.0 ×); `blackout` (Fuerza corte HTTP: 0–1 )
- **Modelo físico determinista:** Evolución subterránea determinista: aumento súbito de gas MQ, caída de enlace HTTP (pasos 50–80) que exige buffer + conmutación LoRaWAN y evacuación local autónoma sin depender de la nube.
- **Inyección de falla (`fail-safe`):** Falla de sensor de gas (pasos 92–110): estado fail-safe máximo (alertLevel=3, sirenEvac=true, fallbackLora=true).
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlNodoMina(float tempC, float humPct, float luzLux, float ruidoDb, float gasMqPpm, bool linkUp, bool faultSensor, int &alertLevel, bool &sirenEvac, bool &bufferFrame, bool &fallbackLora);
  ```
- **Contrato Python (`python3 -I`):** `gateway_sensorvital(linea)` · Muestra: `temp=34.0,hum=82.0,luz=15,ruido=88,gas=460,link=0,lora=1,evac=1` · Verificación: `evacuar==True and protocolo_activo=='LORAWAN'`
- **Criterios de evaluación:** `compiles, gas_evac, http_to_lora_failover, local_buffer_on_drop, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp07_cp07_img01_arquitectura_01.png`, `iot_cp07_cp07_img02_flujo_01.png`, `iot_cp07_cp07_img03_ruta_01.png` (+3 foto(s) fuente)
- **Ética, privacidad y límites:** Seguridad industrial: en minería subterránea la alarma local JAMÁS debe depender de conectividad externa ni sustituir detectores certificados intrínsecamente seguros.

### CP-08 · VelDron (`cp08`)

- **Origen / Año / Confianza:** CONCURSO · 2025 · `B` · Cita `[F108·p01]` · Wiki `#f48`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `SENS, MCU, CONECT, ETICA, IND`
- **Resumen:** Dron con sensores de gas (MQ-2/MQ-135), microcontrolador y transmisión de datos por Bluetooth. Detecta gases tóxicos o inflamables en tiempo real y envía lecturas a un punto seguro; incluye carcasa impresa en 3D, capacitación y plan ADD (antes, durante y después).
- **Hardware real vs simulación AVR (`nano`):** Dron con MQ-2/MQ-135 + Bluetooth (2025) IOT_CONECTADO. Lógica de vuelo seguro/telemetría modelada en Nano (ligero) y portable a ESP32/BLE.
- **Archivo del simulador:** `IoT/sims/cp08-veldron.js`
- **Sensores:** Gas inflamable MQ-2 (ppm), Calidad aire / tóxicos MQ-135 (ppm), Batería dron (%), Enlace Bluetooth a estación segura
- **Actuadores / Salidas:** Modo vuelo (0=STANDBY, 1=PATRULLA, 2=HOVER_MUESTREO, 3=RTH_SEGURO), Alarma en estación base, Buzzer local, Comando RTH (Return to Home)
- **Escena SVG interactiva:** Vista aérea de dron sobre zona industrial con pluma de gas creciente, barra de batería, enlace Bluetooth punteado y base segura.
- **Controles (sliders):** `plumeIntensity` (Concentración de pluma de gas: 0.4–1.8 ×); `windDrift` (Descarga de batería extra: 0.8–1.6 ×)
- **Modelo físico determinista:** Trayectoria de inspección 2D determinista que atraviesa pluma gaussiana de MQ-2/MQ-135 con descarga realista de batería y breve pérdida de enlace BLE.
- **Inyección de falla (`fail-safe`):** Falla sensor gas o pérdida BLE + batería baja (<25 %): ejecutar RTH obligatorio (flightMode=3, rthCommand=true) y alarma base.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlVelDron(float mq2Ppm, float mq135Ppm, float batPct, bool btLink, bool faultSensor, int &flightMode, bool &alarmBase, bool &buzzerDron, bool &rthCommand);
  ```
- **Contrato Python (`python3 -I`):** `procesar_veldron(linea)` · Muestra: `mq2=480,mq135=520,bat=22.0,bt=1,rth=1,alarm=1` · Verificación: `accion=='RTH_EMERGENCIA' and gas_peligroso==True`
- **Criterios de evaluación:** `compiles, toxic_gas_detect, low_bat_rth, link_loss_safe, fault_rth, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp08_cp08_img01_arquitectura_01.png`, `iot_cp08_cp08_img02_flujo_01.png`, `iot_cp08_cp08_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Plan ADD (antes, durante y después): prohibido sobrevolar personas; un dron con motores no certificados no debe entrar a atmósferas explosivas reales (ATEX).

### CP-09 · Aqua-sense (`cp09`)

- **Origen / Año / Confianza:** MIXTO · 2026 · `B` · Cita `[F109·p01]` · Wiki `#f46`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `AGRO, SENS, MCU, CONECT, DATOS`
- **Resumen:** Dispositivo flotante con sensores de calidad de agua e inteligencia artificial para estanques acuícolas: mide oxígeno disuelto, pH y temperatura, añade variables ambientales, integra Arduino (adquisición) + ESP32 (HMI) y ofrece interfaz táctil local y plataforma web por Wi-Fi/Bluetooth.
- **Hardware real vs simulación AVR (`uno`):** Real: Arduino (adquisición) + ESP32 (HMI táctil y Wi-Fi/BLE), MIXTO 2026. Mapea directamente al nodo de adquisición AVR Uno/Mega + parseo Python.
- **Archivo del simulador:** `IoT/sims/cp09-aqua-sense.js`
- **Sensores:** Oxígeno disuelto DO (mg/L), pH del agua, Temperatura agua (°C), Niveles T1/T2/T3 (conexión con 3Tanques.ino)
- **Actuadores / Salidas:** Aireador superficial, Válvula de recirculación, Bomba B1 (reposición), Alarma de calidad/nivel
- **Escena SVG interactiva:** Estanque acuícola con boya flotante Aqua-sense, medidores DO/pH/T° y sistema acoplado de aireación y reposición hídrica.
- **Controles (sliders):** `bioLoad` (Demanda biológica (caída DO): 0.5–1.8 ×); `heatWave` (Calentamiento solar: 0.6–1.5 ×)
- **Modelo físico determinista:** Acoplamiento simplificado solubilidad O2-temperatura (a mayor temp menor DO de saturación), consumo biológico determinista, histéresis de aireador (DO<5.0 ON / >=7.0 OFF) y resguardo de nivel.
- **Inyección de falla (`fail-safe`):** Deriva/falla de sonda DO o pH (pasos 86–104): activar aireador en modo seguro de supervivencia (aireadorOn=true), bloquear bombaB1 si nivel desconocido y alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlAquaSense(float doMgL, float phAgua, float tempAguaC, float h1, float h2, float h3, bool faultSensor, bool &aireadorOn, bool &valvRecirc, bool &bombaB1, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `analizar_aquasense(linea)` · Muestra: `do=3.4,ph=8.9,temp=29.8,h1=62,h2=50,h3=48,aireador=1,alarm=1` · Verificación: `aireacion_urgente==True and alerta_calidad==True`
- **Criterios de evaluación:** `compiles, do_aeration, ph_alarm, temp_compensation, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp09_cp09_img01_arquitectura_01.png`, `iot_cp09_cp09_img02_flujo_01.png`, `iot_cp09_cp09_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Calibración periódica de sondas DO/pH indispensable; no mezclar con agua salina sin compensación de salinidad.

### CP-10 · IctioMind (`cp10`)

- **Origen / Año / Confianza:** CONCURSO · 2026 · `B` · Cita `[F110·p01]` · Wiki `#f45`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `AGRO, SENS, CONECT, DATOS, NEGOCIO`
- **Resumen:** Ecosistema IoT con «Cerebro Predictivo» que monitorea variables fisicoquímicas y meteorológicas para anticipar crisis biológicas en acuicultura. Combina nodos de captación con sensores sumergibles (temperatura, pH, oxígeno disuelto), clima externo vía API, un motor de reglas y una base de datos biológica para ajustar rangos por especie.
- **Hardware real vs simulación AVR (`mega`):** Ecosistema IoT con «Cerebro Predictivo» y base biológica por especie (2026, IOT_CONECTADO). El motor de reglas determinista por especie corre en AVR Mega y se complementa con pronóstico Python.
- **Archivo del simulador:** `IoT/sims/cp10-ictiomind.js`
- **Sensores:** Especie (0=Tilapia, 1=Trucha, 2=Camarón), DO (mg/L), pH, Temperatura (°C), Lluvia API externa (mm/h), Pendiente dDO/dt
- **Actuadores / Salidas:** Índice de riesgo predictivo (0–100), Aireación intensiva, Suspender alimentación, Alerta preventiva
- **Escena SVG interactiva:** Estanque + nube meteorológica (lluvia externa) + tabla de rangos biológicos por especie + medidor predictivo de tendencia dDO/dt.
- **Controles (sliders):** `speciesId` (Especie (0=Til, 1=Tru, 2=Cam): 0–2 ); `stormFactor` (Intensidad tormenta API: 0–1.8 ×)
- **Modelo físico determinista:** Modelo determinista por especie (trucha exige T más baja y DO más alto que tilapia) + frente meteorológico con caída de presión/DO y derivada suavizada dDO/dt.
- **Inyección de falla (`fail-safe`):** Pérdida de sonda sumergible o API clima caída (pasos 80–96): operar con rangos conservadores por especie, aeratorBoost=true y alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarIctioMind(int speciesId, float doMgL, float phAgua, float tempC, float rainMmH, float dDoDt, bool faultSensor, int &riskScore, bool &aeratorBoost, bool &holdFeeding, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `predecir_crisis_ictio(linea)` · Muestra: `especie=1,do=4.3,ph=6.3,temp=31.0,rain=18.0,dDoDt=-0.35,risk=82` · Verificación: `crisis_probable==True and suspender_alimento==True`
- **Criterios de evaluación:** `compiles, species_bounds, trend_prediction, feed_hold_safety, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp10_cp10_img01_arquitectura_01.png`, `iot_cp10_cp10_img02_flujo_01.png`, `iot_cp10_cp10_img03_ruta_01.png` (+3 foto(s) fuente)
- **Ética, privacidad y límites:** Un motor de reglas determinista y auditable debe respaldar cualquier predicción de IA antes de accionar bombas o suspender alimentación masiva.

### CP-11 · SIGRI (`cp11`)

- **Origen / Año / Confianza:** CONCURSO · 2026 · `B` · Cita `[F111·p01]` · Wiki `#f50`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `SENS, MCU, CONECT, DATOS, ETICA`
- **Resumen:** Sistema de Gestión de Riesgos de Incendios (SIGRI): red de nodos inteligentes con sensores de temperatura, humedad y humo/gases, módulo de comunicación y plataforma digital (app móvil y web) que genera alertas tempranas tipo semáforo y guarda historial.
- **Hardware real vs simulación AVR (`mega`):** Red de nodos SIGRI (2026, IOT_CONECTADO) con alertas tipo semáforo y plataforma digital. Simula 3 nodos zonales con consenso anti-falsa alarma en Mega + Python.
- **Archivo del simulador:** `IoT/sims/cp11-sigri.js`
- **Sensores:** Temperatura zona 1 y 2 (°C), Humedad relativa (%), Humo/gases (ppm), Estado salud nodo 2
- **Actuadores / Salidas:** Semáforo (0=VERDE, 1=ÁMBAR, 2=ROJO), Sirena de alerta, Armado de supresión, Registro de historial
- **Escena SVG interactiva:** Mapa de 3 zonas forestales/edificio con nodos inalámbricos, humo propagándose, semáforo VERDE/ÁMBAR/ROJO y sirena.
- **Controles (sliders):** `fireSpread` (Tasa de ignición / humo: 0.4–1.8 ×); `dryness` (Sequedad ambiental: 0.5–1.6 ×)
- **Modelo físico determinista:** Difusión determinista de temperatura y humo entre zonas bajo baja humedad; transición con histéresis VERDE→ÁMBAR→ROJO (evita oscilación del semáforo).
- **Inyección de falla (`fail-safe`):** Caída de nodo 2 (node2Fault=true, pasos 84–100): nunca mostrar VERDE silencioso; elevar al menos a ÁMBAR (tráfico=1) + logEvent=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarSigri(float tempZ1, float tempZ2, float humZ1, float smokePpm, bool node2Fault, int &trafficLight, bool &sirenOn, bool &sprinklerArm, bool &logEvent);
  ```
- **Contrato Python (`python3 -I`):** `procesar_sigri(linea)` · Muestra: `temp1=62.0,temp2=48.0,hum=18.0,smoke=540,semaforo=2,sirena=1` · Verificación: `semaforo=='ROJO' and activar_evacuacion==True`
- **Criterios de evaluación:** `compiles, amber_prealarm, red_alarm_fire, no_flicker_hysteresis, fault_amber_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp11_cp11_img01_arquitectura_01.png`, `iot_cp11_cp11_img02_flujo_01.png`, `iot_cp11_cp11_img03_ruta_01.png` (+0 foto(s) fuente)
- **Ética, privacidad y límites:** No reemplaza alarmas contra incendio certificadas (NOM-002-STPS / NFPA); todo nodo caído debe alertar pérdida de cobertura.

### CP-12 · Access (`cp12`)

- **Origen / Año / Confianza:** CONCURSO · 2026 · `B` · Cita `[F112·p01]` · Wiki `#f45`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 2 · 8–10 h (5 sesiones) · Módulos: `SENS, MCU, DATOS, NEGOCIO, ETICA`
- **Resumen:** Kiosko inteligente que automatiza el registro de usuarios mediante sensores infrarrojos; un Arduino Mega o ESP32 gestiona la lógica de entrada y un backend en Python administra la base de datos, analíticas de flujo y sincronización con servidores en la nube.
- **Hardware real vs simulación AVR (`mega`):** Real: Arduino Mega o ESP32 + sensores IR + backend Python (2026, IOT_CONECTADO). Coincide de forma nativa con arduino-cli mega + python3 -I.
- **Archivo del simulador:** `IoT/sims/cp12-access.js`
- **Sensores:** Sensor IR entrada (flanco), Sensor IR salida (flanco), Capacidad máxima del recinto
- **Actuadores / Salidas:** Contador de ocupación (≥0, ≤capacidad), Cerradura/torniquete (gateLock), Indicador lleno, Registro de flujo anonimizado
- **Escena SVG interactiva:** Kiosko inteligente con doble haz IR animado (detección de flanco/anti-rebote), torniquete, contador de aforo y cola de usuarios.
- **Controles (sliders):** `arrivalRate` (Flujo de llegada: 0.4–1.8 ×); `capMax` (Aforo máximo: 10–60 pax)
- **Modelo físico determinista:** Secuencia determinista de pulsos IR de entrada/salida (incluyendo rebotes y ráfaga de saturación); requiere detección por flanco ascendente y saturación >= 0.
- **Inyección de falla (`fail-safe`):** Haz IR bloqueado/saboteado (pasos 88–104): congelar conteo (no desbordar ni contar fantasmas), bloquear puerta en modo seguro y alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlKioskoAccess(bool irEntry, bool irExit, int capacityMax, bool faultSensor, int &occupancy, bool &gateLock, bool &capacityFull, bool &alarm, bool &logEntry);
  ```
- **Contrato Python (`python3 -I`):** `registrar_flujo_access(linea)` · Muestra: `evento=ENTRADA,occupancy=40,max=40,full=1,fault=0` · Verificación: `permitir_acceso==False and pii_enmascarada==True`
- **Criterios de evaluación:** `compiles, edge_debounce, no_negative_count, capacity_lock, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp12_cp12_img01_arquitectura_01.png`, `iot_cp12_cp12_img02_flujo_01.png`, `iot_cp12_cp12_img03_ruta_01.png` (+3 foto(s) fuente)
- **Ética, privacidad y límites:** Privacidad: registrar conteos y tokens opacos en backend Python; evitar guardar biometría o nombres en claro. Definir salida de emergencia fail-safe (liberación sin energía).

### CP-13 · BiciPremium (`cp13`)

- **Origen / Año / Confianza:** CONCURSO · 2025 · `B` · Cita `[F113·p01]` · Wiki `#f47`
- **Nivel IoT / Dificultad / Horas:** `EMBEBIDO_SIN_CONEXION` · Nivel 2 · 6–8 h (5 sesiones) · Módulos: `SENS, MCU, WEAR, ETICA`
- **Resumen:** Bicicleta inteligente con luces LED, sensores de presión y velocímetro integrados: un ESP32 gestiona luces y modos de parpadeo, un sensor de efecto Hall y un imán miden la velocidad, y el velocímetro muestra datos de rendimiento en tiempo real.
- **Hardware real vs simulación AVR (`nano`):** EMBEBIDO_SIN_CONEXION (2025): ESP32 con luces LED, sensor de presión y efecto Hall. Lógica compilable en Nano AVR; reto didáctico opcional: añadir telemetría BLE/WiFi.
- **Archivo del simulador:** `IoT/sims/cp13-bicipremium.js`
- **Sensores:** Pulsos de sensor efecto Hall, Circunferencia de rueda (m), Presión de neumático (psi), Luz ambiental (lx)
- **Actuadores / Salidas:** Velocímetro (km/h), Modo LED (0=OFF, 1=DIURNO_PARPADEO, 2=NOCTURNO_FIJO), Luz de freno (desaceleración), Alerta baja presión
- **Escena SVG interactiva:** Bicicleta inteligente con rueda giratoria e imán Hall, faro LED dinámico, luz trasera de freno y manómetro digital de neumático.
- **Controles (sliders):** `cadence` (Velocidad de pedaleo: 0.4–1.6 ×); `tireLeak` (Fuga de presión simulada: 0–1 )
- **Modelo físico determinista:** Cinética de rueda determinista (pulsos Hall por paso dt=0.25 s), desaceleración súbita para activar luz de freno y caída gradual de presión de neumático.
- **Inyección de falla (`fail-safe`):** Falla de sensor Hall (sin pulsos válidos con flag faultHall=true, pasos 85–100): speedKmh=0 sin NaN/Inf, mantener luz de seguridad activa (ledMode>=1).
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlBiciPremium(int hallPulses, float dtSec, float wheelCircM, float pressurePsi, float ambientLux, bool faultHall, float &speedKmh, int &ledMode, bool &brakeLight, bool &lowPressureWarn);
  ```
- **Contrato Python (`python3 -I`):** `resumen_bicipremium(linea)` · Muestra: `speed=24.5,psi=32.0,lux=120,mode=2,warn_psi=1` · Verificación: `alerta_presion==True and modo_luz=='ALTA'`
- **Criterios de evaluación:** `compiles, hall_speed_calc, night_led_mode, brake_detection, low_pressure_warn, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp13_cp13_img01_arquitectura_01.png`, `iot_cp13_cp13_img02_flujo_01.png`, `iot_cp13_cp13_img03_ruta_01.png` (+0 foto(s) fuente)
- **Ética, privacidad y límites:** Seguridad vial: el sistema de luces debe permanecer encendido si falla el sensor Hall. Caso EMBEBIDO_SIN_CONEXION: el reto avanzado agrega BLE.

### CP-14 · CycloTime (`cp14`)

- **Origen / Año / Confianza:** CONCURSO · 2025 · `B` · Cita `[F114·p01]` · Wiki `#f47`
- **Nivel IoT / Dificultad / Horas:** `EMBEBIDO_SIN_CONEXION` · Nivel 1 · 4–6 h (4 sesiones) · Módulos: `SENS, MCU, WEAR`
- **Resumen:** Gadget compacto para bicicleta: un ESP32 con sensor magnético de odómetro y pantalla LCD calcula velocidad, kilómetros recorridos y calorías aproximadas, sin depender de un smartphone.
- **Hardware real vs simulación AVR (`nano`):** EMBEBIDO_SIN_CONEXION (2025): ESP32 con sensor magnético de odómetro y LCD, sin smartphone. Lógica de odómetro/calorías compilable en Nano AVR.
- **Archivo del simulador:** `IoT/sims/cp14-cyclotime.js`
- **Sensores:** Pulsos magnéticos de odómetro, Circunferencia rueda (m), Masa ciclista (kg), Botón reset
- **Actuadores / Salidas:** Pantalla LCD simulada: velocidad (km/h), Distancia acumulada (km), Calorías estimadas (kcal), Indicador error de sensor
- **Escena SVG interactiva:** Ciclocomputador compacto con pantalla LCD 16x2 monocroma/retroiluminada, rueda con imán y gráfica de distancia/kcal.
- **Controles (sliders):** `riderKg` (Masa del ciclista: 45–120 kg); `wheelM` (Perímetro rueda: 1.8–2.3 m)
- **Modelo físico determinista:** Integración discreta de distancia ds = pulsos * wheelCircM / 1000, velocidad v = (ds / dt) * 3600, estimación metabólica MET determinista proporcional a velocidad y masa.
- **Inyección de falla (`fail-safe`):** Rebote/ruido extremo magnético o faultSensor=true (pasos 80–96): ignorar pulsos espurios, conservar distKm previo (sin salto irreal) y activar sensorError=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void actualizarCycloTime(int magPulses, float wheelCircM, float dtSec, float riderKg, bool resetTrip, bool faultSensor, float &speedKmh, float &distKm, float &kcalTotal, bool &sensorError);
  ```
- **Contrato Python (`python3 -I`):** `exportar_cyclotime(linea)` · Muestra: `speed=21.2,dist=14.6,kcal=382.0,err=0` · Verificación: `distancia_valida==True and kcal_estimada>0`
- **Criterios de evaluación:** `compiles, distance_integration, speed_accuracy, kcal_monotonic, fault_freeze_trip, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp14_cp14_img01_arquitectura_01.png`, `iot_cp14_cp14_img02_flujo_01.png`, `iot_cp14_cp14_img03_ruta_01.png` (+0 foto(s) fuente)
- **Ética, privacidad y límites:** Calorías son aproximación educativa (no clínica). Caso EMBEBIDO_SIN_CONEXION: el reto Nivel 3 añade exportación BLE/CSV.

### CP-15 · Bambú Casa Inteligente (TecnoHouse) (`cp15`)

- **Origen / Año / Confianza:** RESIDENCIA_TESIS · s.f. (código con fechas ≈2015–2020) · `B` · Cita `[F115·p01]` · Wiki `#f49`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `SENS, MCU, CONECT, DATOS, DOMOTICA`
- **Resumen:** Sistema de casa inteligente (TecnoHouse / Bambú) documentado en código y base de datos: Arduino Mega/Uno/Nano con radios RF24 2.4 GHz, sensores ultrasónicos (contador de personas con filtro de Kalman), GPS, reloj en tiempo real, pantalla TFT, microSD, I2C, control de motores por puente H y una interfaz de escritorio en C# conectada a MySQL.
- **Hardware real vs simulación AVR (`mega`):** RESIDENCIA_TESIS (≈2015–2020) IOT_CONECTADO: Arduino Mega/Uno/Nano + RF24 2.4 GHz + ultrasónicos (Kalman) + GPS/RTC/TFT/SD/I2C + puente H + C#/MySQL. AVR Mega nativo (RF24 abstraído en struct).
- **Archivo del simulador:** `IoT/sims/cp15-bambu-tecnohouse.js`
- **Sensores:** Distancia ultrasónica cruda con ruido (cm), Luz ambiente (lx), Estado radio RF24, Horario nocturno RTC
- **Actuadores / Salidas:** Filtro de Kalman 1D (dist estimada), Contador de personas, Puente H (persiana/puerta: -1/0/+1), Iluminación domótica, Bandera reintento RF24
- **Escena SVG interactiva:** Planta arquitectónica de casa inteligente con 2 habitaciones, nodo maestro Mega, enlace RF24 a nodo esclavo, puente H persiana y filtro Kalman en vivo.
- **Controles (sliders):** `sensorNoise` (Ruido ultrasónico: 0–25 cm); `rfDropPct` (Pérdida de paquetes RF24: 0–50 %)
- **Modelo físico determinista:** Filtro Kalman 1D escalar determinista sobre distancia ultrasónica ruidosa (mulberry32), cruce por umbral para conteo, control de iluminación por lux/horario y pérdida RF24 programada.
- **Inyección de falla (`fail-safe`):** Pérdida sostenida de radio RF24 (pasos 70–95): activar rfRetry=true y mantener operación local segura de luz y puente H detenido (hBridgeDir=0).
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlNodoBambu(float rawDistCm, float prevEstCm, float ambientLux, bool rfOk, bool nightSchedule, float &kalmanDistCm, int &peopleCount, int &hBridgeDir, bool &lightOn, bool &rfRetry);
  ```
- **Contrato Python (`python3 -I`):** `procesar_bambu_mysql(linea)` · Muestra: `dist=64.2,people=4,light=1,hbridge=0,rf=0,retry=1` · Verificación: `reintento_rf==True and aforo_valido==True`
- **Criterios de evaluación:** `compiles, kalman_smoothing, people_count, rf_retry_local_mode, hbridge_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp15_cp15_img01_arquitectura_01.png`, `iot_cp15_cp15_img02_flujo_01.png`, `iot_cp15_cp15_img03_ruta_01.png` (+3 foto(s) fuente)
- **Ética, privacidad y límites:** Reconstrucción histórica desde código y SQL (sin memoria completa, confianza B). Nunca incrustar credenciales MySQL en firmware ni clientes de escritorio.

### CP-16 · Incubadora IoTec (bandeja automatizada) (`cp16`)

- **Origen / Año / Confianza:** RESIDENCIA_TESIS · 2026 (protocolo con antecedentes 2019) · `A` · Cita `[F116·p01]` · Wiki `#f43`
- **Nivel IoT / Dificultad / Horas:** `EMBEBIDO_SIN_CONEXION` · Nivel 3 · 10–12 h (6 sesiones) · Módulos: `SENS, MCU, AGRO, NEGOCIO`
- **Resumen:** Diseño 3D e implementación de una bandeja automatizada de volteo y nacimiento para la incubadora IoTec: modelado en SolidWorks, fabricación y verificación funcional; la configuración actual usa un controlador STC-3028, accionamiento de volteo e instrumentación comercial independiente. La arquitectura previa con DHT22, MQ135, MPU6050, LDR y ESP32 no está establecida en el prototipo reportado.
- **Hardware real vs simulación AVR (`uno`):** RESIDENCIA_TESIS 2026 EMBEBIDO_SIN_CONEXION (confianza A): bandeja automatizada real usa STC-3028 comercial e instrumentación independiente. Arquitectura previa (ESP32/DHT22/MQ135/MPU6050) NO está establecida en el prototipo reportado.
- **Archivo del simulador:** `IoT/sims/cp16-incubadora-iotec.js`
- **Sensores:** Ángulo bandeja (°), Ángulo objetivo (±45°), Temperatura controlador STC-3028 (°C), Finales de carrera izq/der, Atasco motor (stall)
- **Actuadores / Salidas:** Dirección motor volteo (-1/0/+1), Relé térmico (interlock STC), Paro de falla mecánica, Bandera ciclo completado
- **Escena SVG interactiva:** Corte lateral CAD de bandeja de volteo IoTec con oscilación ±45°, finales de carrera izq/der, motorreductor y controlador STC-3028.
- **Controles (sliders):** `targetDeg` (Ángulo objetivo: 25–45 °); `loadFactor` (Inercia de carga huevos: 0.6–1.4 ×)
- **Modelo físico determinista:** Cinemática rotacional de 1 GDL con histéresis de posición (±1.5°), finales de carrera físicos y ciclo periódico de volteo + control térmico tipo STC-3028.
- **Inyección de falla (`fail-safe`):** Atasco mecánico (motorStall=true, pasos 75–92) o ambos finales de carrera activos simultáneamente: detener motorDir=0 inmediatamente, apagar heaterRelay si sobretemperatura y faultStop=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlBandejaIoTec(float angleDeg, float targetDeg, float stcTempC, bool limitLeft, bool limitRight, bool motorStall, int &motorDir, bool &heaterRelay, bool &faultStop, bool &cycleDone);
  ```
- **Contrato Python (`python3 -I`):** `auditar_iotec(linea)` · Muestra: `angle=44.8,target=45.0,temp=37.6,stall=0,fault=0` · Verificación: `en_tolerancia==True and fallo_mecanico==False`
- **Criterios de evaluación:** `compiles, tilt_reaches_target, limit_switch_protection, stc_thermal_band, stall_fault_stop, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp16_cp16_img01_arquitectura_01.png`, `iot_cp16_cp16_img02_flujo_01.png`, `iot_cp16_cp16_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Transparencia de evidencia (confianza A): separar claramente la bandeja actual con STC-3028 de la arquitectura previa propuesta con ESP32/MPU6050.

### CP-17 · Contador de personas de biblioteca (`cp17`)

- **Origen / Año / Confianza:** RESIDENCIA_TESIS · 2016–2017 · `C` · Cita `[F117·p01]` · Wiki `#f49`
- **Nivel IoT / Dificultad / Horas:** `EMBEBIDO_SIN_CONEXION` · Nivel 2 · 6–8 h (5 sesiones) · Módulos: `SENS, MCU, DATOS, DOMOTICA`
- **Resumen:** Sistema de información estadística para el contador de personas de la biblioteca del IT Zacatepec: integra el hardware contador, una base de datos, backend y frontend para registrar y analizar el uso de la biblioteca.
- **Hardware real vs simulación AVR (`uno`):** RESIDENCIA_TESIS 2016–2017 EMBEBIDO_SIN_CONEXION (confianza C): reconstruido desde propósito estadístico de biblioteca ITZ; modelado con barrera doble IR A/B en Uno + agregación horaria Python.
- **Archivo del simulador:** `IoT/sims/cp17-contador-biblioteca.js`
- **Sensores:** Haz óptico exterior A (bool), Haz óptico interior B (bool), Estados previos prevA/prevB
- **Actuadores / Salidas:** Conteo acumulado de entradas, Conteo de salidas, Ocupación actual (≥0), Alarma obstrucción
- **Escena SVG interactiva:** Acceso de biblioteca con dos barreras fotoeléctricas A/B, siluetas bidireccionales y gráfica de barras de ocupación horaria.
- **Controles (sliders):** `rushHour` (Intensidad hora pico: 0.5–1.8 ×); `backToBack` (Cruces simultáneos: 0–1 )
- **Modelo físico determinista:** Máquina de estados en cuadratura de 2 haces (A→B = entrada, B→A = salida) con eventos deterministas de jornada escolar, rebotes y cálculo de ocupación horaria.
- **Inyección de falla (`fail-safe`):** Haz obstruido > umbral o faultBeam=true (pasos 82–98): congelar contadores y emitir alarm=true para revisión física.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void procesarBarreraBiblioteca(bool beamA, bool beamB, bool prevA, bool prevB, bool faultBeam, int &inCount, int &outCount, int &currentInside, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `estadistica_biblioteca(linea)` · Muestra: `hora=11,in=84,out=41,actual=43,fault=0` · Verificación: `ocupacion_consistente==True and hora_pico==True`
- **Criterios de evaluación:** `compiles, direction_in_detect, direction_out_detect, non_negative_occupancy, fault_freeze, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp17_cp17_img01_arquitectura_01.png`, `iot_cp17_cp17_img02_flujo_01.png`, `iot_cp17_cp17_img03_ruta_01.png` (+0 foto(s) fuente)
- **Ética, privacidad y límites:** Confianza C (sin memoria completa de hardware en fuente). Privacidad por diseño: solo estadísticas anónimas de aforo, cero cámaras ni datos personales.

### CP-18 · Control autónomo de riego para invernadero (`cp18`)

- **Origen / Año / Confianza:** RESIDENCIA_TESIS · 2016 (anteproyecto) · `C` · Cita `[F118·p01]` · Wiki `#f46`
- **Nivel IoT / Dificultad / Horas:** `POR_CONFIRMAR` · Nivel 3 · 8–10 h (5 sesiones) · Módulos: `AGRO, SENS, MCU, CONECT, DATOS`
- **Resumen:** Propuesta de control autónomo de riego para un invernadero: interfaz hombre-máquina, registro histórico de temperatura, humedad, humedad relativa y luz; sensores inteligentes inalámbricos y solares; circuitos de potencia para actuadores; control estadístico y autocomprobación.
- **Hardware real vs simulación AVR (`uno`):** RESIDENCIA_TESIS 2016 (anteproyecto) POR_CONFIRMAR (confianza C): sensores inalámbricos solares y HMI; lógica autónoma de riego + autocomprobación compilable en Uno.
- **Archivo del simulador:** `IoT/sims/cp18-riego-invernadero.js`
- **Sensores:** Temperatura (°C), Humedad de suelo (%), Humedad relativa (%), Luz (lx), Batería solar (%)
- **Actuadores / Salidas:** Electroválvula de riego, Ventana cenital, Malla sombra, Autocomprobación selfTestOk, Alarma
- **Escena SVG interactiva:** Invernadero solar con panel FV, batería, sensor de suelo/aire, ventana abatible, malla sombra y línea de goteo animada.
- **Controles (sliders):** `drought` (Tasa de evaporación: 0.5–1.8 ×); `clouds` (Nubosidad (solar): 0.2–1.0 )
- **Modelo físico determinista:** Balance hídrico + térmico + carga solar en batería (dt=0.25 s): riego repone humedad de suelo consumiendo energía; con batería <20 % se prioriza cierre seguro y pulsos cortos.
- **Inyección de falla (`fail-safe`):** Falla en sensor de humedad de suelo (pasos 85–102): selfTestOk=false, cerrar valvRiego=false (evita encharcamiento/desperdicio de agua) y alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlRiegoInvernadero(float tempC, float humSuelo, float humRel, float luzLux, float batSolarPct, bool faultSensor, bool &valvRiego, bool &ventanaOn, bool &mallaSombra, bool &selfTestOk, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `historico_invernadero(linea)` · Muestra: `temp=33.0,humSuelo=28.0,hr=40.0,luz=920,bat=18.0,valv=1,selfTest=1` · Verificación: `ahorro_energia==True and riego_activo==True`
- **Criterios de evaluación:** `compiles, irrigation_hysteresis, shade_vent_logic, solar_low_bat_guard, fault_selftest_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp18_cp18_img01_arquitectura_01.png`, `iot_cp18_cp18_img02_flujo_01.png`, `iot_cp18_cp18_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Anteproyecto 2016 (POR_CONFIRMAR, confianza C): hardware exacto no cerrado. Buen ejercicio para completar arquitectura, presupuesto solar y BOM.

### CP-19 · Sagrado Agave: Industria 4.0 en una destilería de mezcal (`cp19`)

- **Origen / Año / Confianza:** CONFERENCIA · 2023/2026 · `B/C` · Cita `[F119·p01]` · Wiki `#f48`
- **Nivel IoT / Dificultad / Horas:** `IOT_CONECTADO` · Nivel 3 · 8–10 h (5 sesiones) · Módulos: `AGRO, SENS, CONECT, DATOS, IND, NEGOCIO`
- **Resumen:** Caso de adopción de Industria 4.0 en la destilería Sagrado Agave (Morelos): sensores IoT para diagnóstico de suelo in situ, medición de componentes y erosión para seleccionar agave autóctono; trazabilidad bajo ciclo PDCA/Deming, soluciones de planta, software de gestión y app para residuos.
- **Hardware real vs simulación AVR (`mega`):** CONFERENCIA 2023/2026 IOT_CONECTADO (confianza B/C): adopción Industria 4.0 en destilería de mezcal (Morelos). Diagnóstico de suelo + control de proceso bajo ciclo PDCA/Deming.
- **Archivo del simulador:** `IoT/sims/cp19-sagrado-agave.js`
- **Sensores:** Humedad suelo parcela (%), Índice de erosión (0–1), Temperatura fermentación (°C), pH fermentación, Nivel tolva residuos/bagazo (%)
- **Actuadores / Salidas:** Fase PDCA (0=Plan, 1=Do, 2=Check, 3=Act), Camisa enfriamiento tina, Orden recolección residuos, Indicador calidad de lote, Alarma
- **Escena SVG interactiva:** Flujo IIoT de 3 etapas: parcela de agave (suelo/erosión) → tina de fermentación (T°/pH + enfriamiento) → gestión de residuos, con anillo PDCA.
- **Controles (sliders):** `fermHeat` (Exotermia de fermentación: 0.6–1.6 ×); `wasteRate` (Tasa generación bagazo: 0.5–1.8 ×)
- **Modelo físico determinista:** Tres subsistemas acoplados deterministas: erosión/humedad en parcela, cinética térmica/pH de fermentación con enfriamiento y llenado de contenedor de residuos.
- **Inyección de falla (`fail-safe`):** Falla sonda tina fermentación (pasos 84–100): suspender evaluación qualityOk=false, activar enfriamiento conservador o paro según regla y alarm=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void controlProcesoAgave(float soilMoistPct, float erosionIdx, float fermTempC, float fermPh, float wasteFillPct, bool faultSensor, int &pdcaPhase, bool &coolJacket, bool &wasteDispatch, bool &qualityOk, bool &alarm);
  ```
- **Contrato Python (`python3 -I`):** `trazabilidad_agave_pdca(linea)` · Muestra: `fermTemp=36.5,fermPh=3.7,waste=88.0,erosion=0.72,pdca=2,alarm=1` · Verificación: `despachar_residuo==True and alerta_fermentacion==True`
- **Criterios de evaluación:** `compiles, ferm_thermal_control, ph_quality_window, waste_dispatch, fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp19_cp19_img01_arquitectura_01.png`, `iot_cp19_cp19_img02_flujo_01.png`, `iot_cp19_cp19_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Regla de oro de la ponencia IIoT: «proceso malo + tecnología = proceso malo más rápido». Normalizar primero el proceso PDCA antes de sensorizar.

### CP-20 · TechGuard (`cp20`)

- **Origen / Año / Confianza:** CONCURSO · 2024 · `B/C` · Cita `[F120·p01]` · Wiki `#f49`
- **Nivel IoT / Dificultad / Horas:** `POR_CONFIRMAR` · Nivel 2 · 6–8 h (5 sesiones) · Módulos: `SENS, MCU, ETICA, NEGOCIO`
- **Resumen:** Alarma para detectar roturas de vidrio en automóviles: un sensor de impacto detecta alteraciones del estado base del cristal y activa una alarma inmediata cuando el sistema de seguridad está operativo, con el objetivo de disuadir robos y dar tranquilidad al propietario.
- **Hardware real vs simulación AVR (`nano`):** CONCURSO 2024 POR_CONFIRMAR (confianza B/C): alarma automotriz por rotura de vidrio con sensor de impacto; controlador no especificado, modelado en Nano con procesamiento de umbral/baseline.
- **Archivo del simulador:** `IoT/sims/cp20-techguard.js`
- **Sensores:** Señal sensor de impacto piezo/acelerómetro (g), Estado base adaptativo (g), Duración del pulso (ms), Estado armado del vehículo (bool)
- **Actuadores / Salidas:** Detección de rotura de cristal, Sirena inmediata, Indicador de golpe normal filtrado, Alerta de sabotaje/falla
- **Escena SVG interactiva:** Cristal lateral automotriz con sensor piezo adherido, trazo osciloscópico de impacto vs estado base adaptativo, icono de armado y sirena.
- **Controles (sliders):** `bumpNoise` (Golpe accidental / tráfico: 0.2–2.0 g); `armMode` (Sistema armado (0/1): 0–1 )
- **Modelo físico determinista:** Serie temporal de impacto de alta resolución relativa: golpes breves de baja energía (tráfico/lluvia) vs pico agudo de rotura (alta energía + firma temporal) comparados contra baseline móvil.
- **Inyección de falla (`fail-safe`):** Desconexión/sabotaje de sensor de impacto mientras systemArmed=true (pasos 88–104): activar tamperAlert=true y alarmSiren=true.
- **Firma Arduino (C++ AVR):**
  ```cpp
  void evaluarTechGuard(float impactG, float baselineG, float vibDurationMs, bool systemArmed, bool faultSensor, bool &glassBreakDetected, bool &alarmSiren, bool &falseAlarmFiltered, bool &tamperAlert);
  ```
- **Contrato Python (`python3 -I`):** `analizar_techguard(linea)` · Muestra: `impact=8.4,base=0.6,dur=12.0,armed=1,break=1,siren=1` · Verificación: `rotura_confirmada==True and falsa_alarma==False`
- **Criterios de evaluación:** `compiles, filters_minor_bump, detects_glass_break, respects_armed_state, tamper_fault_safe, py_parse`
- **Diagramas verificados (`site/media/wiki/iot/`):** `iot_cp20_cp20_img01_arquitectura_01.png`, `iot_cp20_cp20_img02_flujo_01.png`, `iot_cp20_cp20_img03_ruta_01.png` (+4 foto(s) fuente)
- **Ética, privacidad y límites:** Controlador y conectividad exactos están POR_CONFIRMAR. Pruebas físicas deben evitar ruido molesto y definir temporización automática de paro de sirena.
