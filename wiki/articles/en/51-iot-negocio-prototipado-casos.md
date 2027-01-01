# IoT · From Prototype to Business Model and Project Tracks

> **Didactic summary.** 8-step ideation method observed in InnovaTecNM and ITZ residencies, graduated tracks Level 1–3, indicative costs (BOM), and idea bank for new projects.

## 1. 8-Step Method Observed in Course 02

Cross-sectional analysis of the 20 real cases reveals a consistent sequence for turning an idea into a defensible prototype [F121·p01]:

1. Identify a local or regulatory pain point (`NOMs`, aquaculture mortality, theft, energy).
2. Perform technology watch (patents, market, and prior solutions).
3. Reduce the problem to a measurable physical variable.
4. Design the **data → decision → action** flow before buying hardware.
5. Prototype with a minimum viable setup (Arduino/ESP32 + sensor + visible output).
6. Validate with real data (calibration, drift, and noise).
7. Build the business model (user, value, channel, costs, and partners).
8. Present reproducible evidence: report, demo, and *pitch*.

## 2. Three Project Tracks for the Student

According to `91_RUTAS_PROYECTO.md` [F125·p01]:

- **Level 1 · Measure and Alert (4–8 h):** one sensor, one microcontroller, and one visible action (`CP-06`, `CP-13`, `CP-14`) [F106·p01].
- **Level 2 · Log and Communicate (8–10 h):** 2–3 sensors, local/SD logging, WiFi/BLE, and dashboard (`CP-02`, `CP-07`, `CP-09`, `CP-12`, `CP-18`) [F102·p01] [F109·p01].
- **Level 3 · Network, Cloud, and Business (10–12 h):** nodes + gateway (LoRa/MQTT/HTTP), database, dashboard, security, calibration, and business plan (`CP-05`, `CP-10`, `CP-11`, `CP-15`, `CP-16`, `CP-19`) [F110·p01] [F119·p01].

## 3. Recurring Business Models

- **Monthly subscription:** lowers the initial investment barrier (`CP-07`, `CP-09`) [F107·p01] [F109·p01].
- **Hardware + calibration/support:** upfront revenue plus technical recurrence (`CP-02`, `CP-06`, `CP-08`) [F106·p01].
- **Rental/sale hybrid + freemium/premium tiers** (`CP-11`) [F111·p01].
- **Dual savings + advertising model** (`CP-12`) [F112·p01].

![Visual evidence of Grow Advisor (CP-01): cp01 img01 architecture](../site/media/wiki/iot/iot_cp01_cp01_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of Grow Advisor (CP-01): cp01 img01 architecture [F101·p01] · Confidence B")

![Visual evidence of Sagrado Agave: Industry 4.0 in a mezcal distillery (CP-19): cp19 img01 architecture](../site/media/wiki/iot/iot_cp19_cp19_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Sagrado Agave: Industry 4.0 in a mezcal distillery (CP-19): cp19 img01 architecture [F119·p01] · Confidence B")

## 4. Business and Integration Anchor Cases

- **CP-01 · Grow Advisor** (CONCURSO, 2022, level `POR_CONFIRMAR`, confidence `B/C`): Growth-sensing device for protected-agriculture crops (greenhouses, macro-tunnels, and shade nets). It integrates ambient temperature, soil temperature, air quality, luminosity, and ambient humidity measurement in a single node, plus UV radiation control; it stores data and makes it available for query and analysis, with solar panels as the primary power source. [F101·p01]
- **CP-04 · Tlallinnova** (CONCURSO, 2023, level `POR_CONFIRMAR`, confidence `B/C`): Soil analysis service for crop viability: sensors + cloud AI data analysis to evaluate nutrients and recommend management; a sensor line and subscription model are proposed. [F104·p01]
- **CP-10 · IctioMind** (CONCURSO, 2026, level `IOT_CONECTADO`, confidence `B`): IoT ecosystem with a "Predictive Brain" that monitors physicochemical and meteorological variables to anticipate biological crises in aquaculture. It combines sensing nodes with submersible sensors (temperature, pH, dissolved oxygen), external weather via API, a rule engine, and a biological database to adjust ranges per species. [F110·p01]
- **CP-12 · Access** (CONCURSO, 2026, level `IOT_CONECTADO`, confidence `B`): Smart kiosk that automates user registration using infrared sensors; an Arduino Mega or ESP32 manages entry logic and a Python backend administers the database, flow analytics, and synchronization with cloud servers. [F112·p01]
- **CP-19 · Sagrado Agave: Industry 4.0 in a mezcal distillery** (CONFERENCIA, 2023/2026, level `IOT_CONECTADO`, confidence `B/C`): Industry 4.0 adoption case at the Sagrado Agave distillery (Morelos): IoT sensors for in-situ soil diagnostics, measuring components and erosion to select native agave; traceability under the PDCA/Deming cycle, plant solutions, management software, and waste app. [F119·p01]

- **Sources:** `F101`=CP-01, `F102`=CP-02, `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F111`=CP-11, `F112`=CP-12, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`, `F125`=`91_RUTAS_PROYECTO.md`.
