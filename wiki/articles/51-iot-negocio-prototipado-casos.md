# IoT · Del prototipo al modelo de negocio y rutas de proyecto

> **Resumen didáctico.** Método de 8 pasos de ideación observado en InnovaTecNM y residencias ITZ, rutas graduadas Nivel 1–3, costos orientativos (BOM) y banco de ideas para nuevos proyectos.

## 1. Método de 8 pasos observado en el Curso 02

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

- **Nivel 1 · Medir y avisar (4–8 h):** un sensor, un microcontrolador y una acción visible (`CP-06`, `CP-13`, `CP-14`) [F106·p01].
- **Nivel 2 · Registrar y comunicar (8–10 h):** 2–3 sensores, registro local/SD, WiFi/BLE y tablero (`CP-02`, `CP-07`, `CP-09`, `CP-12`, `CP-18`) [F102·p01] [F109·p01].
- **Nivel 3 · Red, nube y negocio (10–12 h):** nodos + gateway (LoRa/MQTT/HTTP), base de datos, dashboard, seguridad, calibración y plan de negocio (`CP-05`, `CP-10`, `CP-11`, `CP-15`, `CP-16`, `CP-19`) [F110·p01] [F119·p01].

## 3. Modelos de negocio recurrentes

- **Suscripción mensual:** reduce la barrera de inversión inicial (`CP-07`, `CP-09`) [F107·p01] [F109·p01].
- **Hardware + calibración/soporte:** ingreso inicial más recurrencia técnica (`CP-02`, `CP-06`, `CP-08`) [F106·p01].
- **Híbrido renta/venta + niveles freemium/premium** (`CP-11`) [F111·p01].
- **Modelo dual ahorro + publicidad** (`CP-12`) [F112·p01].

![Evidencia visual de Grow Advisor (CP-01): cp01 img01 arquitectura](../site/media/wiki/iot/iot_cp01_cp01_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de Grow Advisor (CP-01): cp01 img01 arquitectura [F101·p01] · Confianza B")

![Evidencia visual de Sagrado Agave: Industria 4.0 en una destilería de mezcal (CP-19): cp19 img01 arquitectura](../site/media/wiki/iot/iot_cp19_cp19_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Sagrado Agave: Industria 4.0 en una destilería de mezcal (CP-19): cp19 img01 arquitectura [F119·p01] · Confianza B")

## 4. Casos ancla de negocio e integración

- **CP-01 · Grow Advisor** (CONCURSO, 2022, nivel `POR_CONFIRMAR`, confianza `B/C`): Dispositivo sensor de crecimiento para cultivos de agricultura protegida (invernaderos, macrotúneles y malla sombra). Integra en un solo nodo la medición de temperatura ambiental, temperatura del suelo, calidad del aire, luminosidad y humedad ambiental, además del control de radiación ultravioleta; almacena los datos y los pone a disposición para consulta y análisis, con paneles solares como fuente principal de energía. [F101·p01]
- **CP-04 · Tlallinnova** (CONCURSO, 2023, nivel `POR_CONFIRMAR`, confianza `B/C`): Servicio de análisis de suelo para viabilidad de cultivos: sensores + análisis de datos con inteligencia artificial en la nube para evaluar nutrientes y recomendar manejo; se plantea una línea de sensores y suscripciones. [F104·p01]
- **CP-10 · IctioMind** (CONCURSO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Ecosistema IoT con «Cerebro Predictivo» que monitorea variables fisicoquímicas y meteorológicas para anticipar crisis biológicas en acuicultura. Combina nodos de captación con sensores sumergibles (temperatura, pH, oxígeno disuelto), clima externo vía API, un motor de reglas y una base de datos biológica para ajustar rangos por especie. [F110·p01]
- **CP-12 · Access** (CONCURSO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Kiosko inteligente que automatiza el registro de usuarios mediante sensores infrarrojos; un Arduino Mega o ESP32 gestiona la lógica de entrada y un backend en Python administra la base de datos, analíticas de flujo y sincronización con servidores en la nube. [F112·p01]
- **CP-19 · Sagrado Agave: Industria 4.0 en una destilería de mezcal** (CONFERENCIA, 2023/2026, nivel `IOT_CONECTADO`, confianza `B/C`): Caso de adopción de Industria 4.0 en la destilería Sagrado Agave (Morelos): sensores IoT para diagnóstico de suelo in situ, medición de componentes y erosión para seleccionar agave autóctono; trazabilidad bajo ciclo PDCA/Deming, soluciones de planta, software de gestión y app para residuos. [F119·p01]

- **Fuentes:** `F101`=CP-01, `F102`=CP-02, `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F111`=CP-11, `F112`=CP-12, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`, `F125`=`91_RUTAS_PROYECTO.md`.
