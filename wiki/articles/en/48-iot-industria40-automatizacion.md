# IoT · Industry 4.0, IIoT, and Process Automation

> **Didactic summary.** Instrumentation of production processes and mobile inspection platforms with emphasis on the process-before-technology rule (CP-07, CP-08, and CP-19).

## 1. The Golden Rule of IIoT: Process First, Sensor Second

The reference lecture **Tuletto / Sagrado Agave** provides the guiding principle of any industrial digital transformation: *"bad process + technology = faster bad process"* [F121·p01]. Before deploying ESP32 nodes or gateways, the baseline of the real process must be mapped, standardized, and measured [F119·p01].

## 2. IIoT Patterns in Course 02

- **Plant and workplace well-being monitoring (`CP-07` SensorVital):** network of nodes with ESP32 + Grove Shield transmitting every 5 s to a Raspberry Pi gateway and JWT-protected API [F107·p01].
- **Mobile risk inspection (`CP-08` VelDron):** portable drone with MQ-2/MQ-135 sensors and direct Bluetooth link without depending on internet or cellular network in hard-to-reach areas [F108·p01].
- **Agro-industrial traceability (`CP-19` Sagrado Agave):** integration of in-situ soil sensors with production management software in a mezcal distillery [F119·p01].

## 3. Availability and Operational Safety

In industrial environments, a network outage must never leave actuators energized indefinitely. *Watchdog timers*, safe states (*fail-safe*), and separation of the sensor network from the administrative network are implemented [F121·p01].

## 4. Relationship with the CAN Bus and Electromobility

Didaktikos's experience in automotive diagnostics (`SimuCANBus` and `escaner/`) shares direct principles with IIoT: deterministic frames, arbitration, galvanic isolation, and code-based fault traceability [F121·p01].

![Visual evidence of VelDron (CP-08): cp08 img01 architecture](../site/media/wiki/iot/iot_cp08_cp08_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of VelDron (CP-08): cp08 img01 architecture [F108·p01] · Confidence B")

![Visual evidence of Sagrado Agave: Industry 4.0 in a mezcal distillery (CP-19): cp19 img01 architecture](../site/media/wiki/iot/iot_cp19_cp19_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Sagrado Agave: Industry 4.0 in a mezcal distillery (CP-19): cp19 img01 architecture [F119·p01] · Confidence B")

## 5. Industry 4.0 Anchor Cases

- **CP-07 · SensorVital** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `A/B`): IoT system for underground mines: ESP32 nodes with environmental sensors (temperature/humidity, light, sound, and MQ-2114L gas) that send data via HTTP or LoRaWAN to a Raspberry Pi gateway and a NestJS/MySQL/Angular web platform, featuring alerts and AI-based maintenance prediction. [F107·p01]
- **CP-08 · VelDron** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `B`): Drone with gas sensors (MQ-2/MQ-135), microcontroller, and Bluetooth data transmission. It detects toxic or flammable gases in real time and sends readings to a safe point; includes a 3D-printed enclosure, training, and an ADD plan (before, during, and after). [F108·p01]
- **CP-19 · Sagrado Agave: Industry 4.0 in a mezcal distillery** (CONFERENCIA, 2023/2026, level `IOT_CONECTADO`, confidence `B/C`): Industry 4.0 adoption case at the Sagrado Agave distillery (Morelos): IoT sensors for in-situ soil diagnostics, measuring components and erosion to select native agave; traceability under the PDCA/Deming cycle, plant solutions, management software, and waste app. [F119·p01]

- **Sources:** `F107`=CP-07, `F108`=CP-08, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`.
