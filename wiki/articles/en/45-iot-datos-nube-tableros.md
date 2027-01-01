# IoT · Data, Python Interfaces, Cloud, and Dashboards

> **Didactic summary.** From serial readings to web dashboards: designing Python telemetry interfaces, relational storage, secure APIs, and evidence-based decision making.

## 1. Key Principle: From Data to Decision

Collecting readings without a threshold or useful action creates no value. The Course 02 knowledge base states this rule clearly: every dashboard must answer a concrete operational decision (trigger irrigation, dispatch an alert, calibrate a sensor, or stop a pump) [F121·p01].

## 2. Software Architecture Observed in the Cases

The `Curso 02 - Aprender IoT` repertoire shows three levels of technological maturity [F121·p01]:

1. **Local Python station:** USB serial reading, frame validation, CSV/SQLite logging, and real-time visualization (`CP-06`, `CP-12`) [F106·p01] [F112·p01].
2. **LAN backend / microservices:** REST API (Node/NestJS/Python) + relational database (MySQL/MariaDB) protected with session/JWT (`CP-07`, `CP-15`) [F107·p01] [F115·p01].
3. **Analytics and prediction:** containers and time-series models (e.g., LSTM in aquaculture water quality `CP-10`) [F110·p01].

## 3. Python Interface Contract in the IoT Lab

In `IoT/lab.html`, the student's Python script receives frames produced by the Arduino firmware and must:

- Parse each numeric field while validating physical ranges.
- Detect anomalies (e.g., critical tank level or thermal excess).
- Return control commands or structured alerts to the animated twin.

## 4. Data Quality and Traceability

Every stored series must preserve: device identifier, UTC timestamp, physical unit, calibration status, and validity flag (`OK` / `OUT_OF_RANGE` / `SENSOR_FAULT`) [F121·p01].

![Visual evidence of IctioMind (CP-10): cp10 img01 architecture](../site/media/wiki/iot/iot_cp10_cp10_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of IctioMind (CP-10): cp10 img01 architecture [F110·p01] · Confidence B")

![Visual evidence of Access (CP-12): cp12 img01 architecture](../site/media/wiki/iot/iot_cp12_cp12_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Access (CP-12): cp12 img01 architecture [F112·p01] · Confidence B")

## 5. Data and Dashboard Anchor Cases

- **CP-07 · SensorVital** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `A/B`): IoT system for underground mines: ESP32 nodes with environmental sensors (temperature/humidity, light, sound, and MQ-2114L gas) that send data via HTTP or LoRaWAN to a Raspberry Pi gateway and a NestJS/MySQL/Angular web platform, featuring alerts and AI-based maintenance prediction. [F107·p01]
- **CP-09 · Aqua-sense** (MIXTO, 2026, level `IOT_CONECTADO`, confidence `B`): Floating device with water-quality sensors and artificial intelligence for aquaculture ponds: measures dissolved oxygen, pH, and temperature, adds environmental variables, integrates Arduino (acquisition) + ESP32 (HMI), and offers a local touchscreen interface and web platform over Wi-Fi/Bluetooth. [F109·p01]
- **CP-10 · IctioMind** (CONCURSO, 2026, level `IOT_CONECTADO`, confidence `B`): IoT ecosystem with a "Predictive Brain" that monitors physicochemical and meteorological variables to anticipate biological crises in aquaculture. It combines sensing nodes with submersible sensors (temperature, pH, dissolved oxygen), external weather via API, a rule engine, and a biological database to adjust ranges per species. [F110·p01]
- **CP-12 · Access** (CONCURSO, 2026, level `IOT_CONECTADO`, confidence `B`): Smart kiosk that automates user registration using infrared sensors; an Arduino Mega or ESP32 manages entry logic and a Python backend administers the database, flow analytics, and synchronization with cloud servers. [F112·p01]

- **Sources:** `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F112`=CP-12, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`.
