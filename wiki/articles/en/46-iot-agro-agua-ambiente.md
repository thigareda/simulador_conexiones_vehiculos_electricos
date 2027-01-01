# IoT · Applications in Agriculture, Water, and Environment

> **Didactic summary.** Synthesis of real cases in protected agriculture, aquaculture, autonomous irrigation, and soil monitoring: CP-01, CP-04, CP-09, CP-10, CP-18, and CP-19.

## 1. The Agro-Water Sector as a Natural IoT Laboratory

Seven of the twenty cases in Course 02 address real field problems in Mexico: protected-crop moisture and temperature, rapid soil analysis, aquaculture water quality, and autonomous irrigation [F121·p01].

## 2. Critical Variables and Environmental Challenges

| Domain | Measured variables | Physical risk to control | Case |
|---|---|---|---|
| Protected agriculture | Air/soil temp., humidity, UV, light | Thermal stress and irrigation inefficiency | CP-01, CP-18 [F101·p01] [F118·p01] |
| Soil diagnostics | pH, moisture, temperature | Cost and delay of lab analysis | CP-04 [F104·p01] |
| Aquaculture | Dissolved oxygen, pH, temperature | Mass mortality due to hypoxia | CP-09, CP-10 [F109·p01] [F110·p01] |
| Mezcal agro-industry | Soil properties and erosion | Loss of process traceability | CP-19 [F119·p01] |

## 3. Energy Autonomy and Rural Connectivity

In the field there is rarely mains power or reliable WiFi. Therefore, solar panels (`CP-01`, `CP-18`), low-power nodes (`CP-10`), and LoRa links / local logging (`CP-04`) are combined [F121·p01].

## 4. Enclosure Design and Maintenance

Submersible probes (pH and dissolved oxygen) and soil moisture sensors suffer from corrosion and biofouling; designs must include sealed connectors, cleaning access, and periodic recalibration curves [F109·p01].

![Visual evidence of Grow Advisor (CP-01): cp01 img01 architecture](../site/media/wiki/iot/iot_cp01_cp01_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of Grow Advisor (CP-01): cp01 img01 architecture [F101·p01] · Confidence B")

![Visual evidence of Tlallinnova (CP-04): cp04 img01 architecture](../site/media/wiki/iot/iot_cp04_cp04_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Tlallinnova (CP-04): cp04 img01 architecture [F104·p01] · Confidence B")

## 5. Agriculture and Water Anchor Cases

- **CP-01 · Grow Advisor** (CONCURSO, 2022, level `POR_CONFIRMAR`, confidence `B/C`): Growth-sensing device for protected-agriculture crops (greenhouses, macro-tunnels, and shade nets). It integrates ambient temperature, soil temperature, air quality, luminosity, and ambient humidity measurement in a single node, plus UV radiation control; it stores data and makes it available for query and analysis, with solar panels as the primary power source. [F101·p01]
- **CP-04 · Tlallinnova** (CONCURSO, 2023, level `POR_CONFIRMAR`, confidence `B/C`): Soil analysis service for crop viability: sensors + cloud AI data analysis to evaluate nutrients and recommend management; a sensor line and subscription model are proposed. [F104·p01]
- **CP-09 · Aqua-sense** (MIXTO, 2026, level `IOT_CONECTADO`, confidence `B`): Floating device with water-quality sensors and artificial intelligence for aquaculture ponds: measures dissolved oxygen, pH, and temperature, adds environmental variables, integrates Arduino (acquisition) + ESP32 (HMI), and offers a local touchscreen interface and web platform over Wi-Fi/Bluetooth. [F109·p01]
- **CP-10 · IctioMind** (CONCURSO, 2026, level `IOT_CONECTADO`, confidence `B`): IoT ecosystem with a "Predictive Brain" that monitors physicochemical and meteorological variables to anticipate biological crises in aquaculture. It combines sensing nodes with submersible sensors (temperature, pH, dissolved oxygen), external weather via API, a rule engine, and a biological database to adjust ranges per species. [F110·p01]
- **CP-18 · Autonomous Greenhouse Irrigation Control** (RESIDENCIA_TESIS, 2016 (preliminary proposal), level `POR_CONFIRMAR`, confidence `C`): Proposal for autonomous irrigation control in a greenhouse: human-machine interface, historical logging of temperature, moisture, relative humidity, and light; wireless solar-powered smart sensors; power circuits for actuators; statistical control and self-testing. [F118·p01]

- **Sources:** `F101`=CP-01, `F104`=CP-04, `F109`=CP-09, `F110`=CP-10, `F118`=CP-18, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`.
