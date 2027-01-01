# IoT · Home Automation and Smart Spaces

> **Didactic summary.** Design of coordinated nodes for homes, libraries, and classrooms: 2.4 GHz RF remote control, people counting, automation, and local-to-network migration (CP-15, CP-17, and CP-20).

## 1. Multi-Node Architecture for Physical Spaces

Unlike an isolated node, home automation requires coordinating presence, lighting, door, and energy sensors across multiple rooms or zones [F121·p01].

## 2. Real Historical Case: Bambú Smart Home (`CP-15`)

It combines Arduino Mega, Uno, and Nano boards linked by **RF24 (2.4 GHz)** transceivers with a C# desktop interface and MySQL database [F115·p01]. It represents an excellent bridge between proprietary local networks and modern ESP32 + MQTT solutions.

## 3. Occupancy Counting and Perimeter Security

- **Library (`CP-17`):** people-counting hardware linked via USB/serial to a local database; a great opportunity for modernization toward a web dashboard without exposing personal data [F117·p01].
- **Glass protection (`CP-20` TechGuard):** impact sensor and local siren illustrating how to add encrypted IoT notification while preserving immediate local triggering [F120·p01].

## 4. Recommended Classroom Evolution

Converting any local prototype (`EMBEBIDO_SIN_CONEXION`) into a connected system requires: (1) defining the frame protocol, (2) adding node authentication, (3) storing historical records, and (4) ensuring autonomous mode upon link loss [F121·p01].

![Visual evidence of Bambú Smart Home (TecnoHouse) (CP-15): cp15 img01 architecture](../site/media/wiki/iot/iot_cp15_cp15_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of Bambú Smart Home (TecnoHouse) (CP-15): cp15 img01 architecture [F115·p01] · Confidence B")

![Visual evidence of Library people counter (CP-17): cp17 img01 architecture](../site/media/wiki/iot/iot_cp17_cp17_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Library people counter (CP-17): cp17 img01 architecture [F117·p01] · Confidence C")

## 5. Home Automation Anchor Cases

- **CP-15 · Bambú Smart Home (TecnoHouse)** (RESIDENCIA_TESIS, n.d. (code dated ≈2015–2020), level `IOT_CONECTADO`, confidence `B`): Smart home system (TecnoHouse / Bambú) documented in code and database: Arduino Mega/Uno/Nano with 2.4 GHz RF24 radios, ultrasonic sensors (people counter with Kalman filter), GPS, real-time clock, TFT display, microSD, I2C, H-bridge motor control, and a C# desktop interface connected to MySQL. [F115·p01]
- **CP-17 · Library people counter** (RESIDENCIA_TESIS, 2016–2017, level `EMBEBIDO_SIN_CONEXION`, confidence `C`): Statistical information system for the IT Zacatepec library people counter: integrates the counting hardware, a database, backend, and frontend to record and analyze library usage. [F117·p01]
- **CP-20 · TechGuard** (CONCURSO, 2024, level `POR_CONFIRMAR`, confidence `B/C`): Alarm to detect glass breakage in automobiles: an impact sensor detects alterations from the glass's baseline state and triggers an immediate alarm when the security system is active, aiming to deter theft and give the owner peace of mind. [F120·p01]

- **Sources:** `F115`=CP-15, `F117`=CP-17, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`.
