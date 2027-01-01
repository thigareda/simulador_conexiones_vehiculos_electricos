# IoT · Security, Ethics, and Privacy by Design

> **Didactic summary.** Mandatory best practices for firmware, APIs, and sensitive data: zero embedded credentials, JWT, execution sandbox, anonymization, and regulatory responsibility.

## 1. Attack Surface in IoT Systems

Every connected node exposes physical (UART/USB), radio (WiFi/BLE/LoRa), and network (APIs/databases) interfaces. In student projects, the most common oversight is leaving WiFi passwords, tokens, and private IPs directly inside `.ino` or `.py` files [F121·p01].

## 2. Mandatory Security Rules in Didaktikos

1. **Zero secrets in repositories:** always replace SSIDs, passwords, and tokens with placeholders (`YOUR_WIFI_SSID`, `REDACTED_TOKEN`) or environment variables.
2. **Authentication and encryption:** follow the `CP-07` pattern (JWT-protected API) and TLS in transit in production [F107·p01].
3. **Isolated execution (sandbox):** in the Didaktikos IoT Lab, Arduino and Python code is compiled and evaluated exclusively on an isolated server with CPU/memory limits, strict timeout, and zero `eval()` in the browser.

## 3. Privacy of Biometric and Location Data

Health and assistance projects (`CP-03` MI FAV, `CP-05` Beat) and access control (`CP-12` Access) handle sensitive data [F103·p01] [F105·p01] [F112·p01]. Applying **data minimization**, informed consent, and bounded retention is part of the grading rubric.

## 4. Physical Safety and Fail-Safe

Upon sensor failure (e.g., `FALLA` signal in `3Tanques.ino` [F123·p01] or `NaN` reading in DHT11), the firmware must turn off power pumps/heaters and emit a verifiable alert.

![Visual evidence of SIGRI (CP-11): cp11 img01 architecture](../site/media/wiki/iot/iot_cp11_cp11_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of SIGRI (CP-11): cp11 img01 architecture [F111·p01] · Confidence B")

![Visual evidence of TechGuard (CP-20): cp20 img01 architecture](../site/media/wiki/iot/iot_cp20_cp20_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of TechGuard (CP-20): cp20 img01 architecture [F120·p01] · Confidence B")

## 5. Ethics and Security Anchor Cases

- **CP-03 · MI FAV** (CONCURSO, 2023, level `IOT_CONECTADO`, confidence `B/C`): Monitoring and alerting wristband for vulnerable people. It integrates galvanic skin response (stress), oxygenation, and heart rate sensors, RFID identification, vibration, sound, and light alerts, and a mobile app with real-time visualization. [F103·p01]
- **CP-05 · Beat** (CONCURSO, 2024, level `IOT_CONECTADO`, confidence `B/C`): Wearable medical device and IoMT software for early heart attack detection: monitors vital signs via sensors, analyzes data in a mobile app, and sends automatic alerts with geographic location to a family member and 911. [F105·p01]
- **CP-06 · NOMSense** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `B`): Workplace environmental monitoring system using Arduino sensors and a Python interface. It measures lighting, noise, vibration, humidity, and temperature, compares readings against NOM thresholds, and generates visual and audible alerts on a computer. [F106·p01]
- **CP-11 · SIGRI** (CONCURSO, 2026, level `IOT_CONECTADO`, confidence `B`): Fire Risk Management System (SIGRI): network of smart nodes with temperature, humidity, and smoke/gas sensors, communication module, and digital platform (mobile and web app) that generates traffic-light early warnings and stores history. [F111·p01]
- **CP-20 · TechGuard** (CONCURSO, 2024, level `POR_CONFIRMAR`, confidence `B/C`): Alarm to detect glass breakage in automobiles: an impact sensor detects alterations from the glass's baseline state and triggers an immediate alarm when the security system is active, aiming to deter theft and give the owner peace of mind. [F120·p01]

- **Sources:** `F103`=CP-03, `F105`=CP-05, `F106`=CP-06, `F107`=CP-07, `F111`=CP-11, `F112`=CP-12, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`, `F123`=`3Tanques.ino`.
