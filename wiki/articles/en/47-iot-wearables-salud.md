# IoT · Wearables, Biometric Telemetry, and Mobility

> **Didactic summary.** Electronic design, ergonomics, battery autonomy, and alert reliability considerations in wearable and health devices (CP-03, CP-05, CP-13, and CP-14).

## 1. From Bench Sensors to Wearable Devices

Wearable design (reinforced in `Diseño de dispositivos wereables 2024`) requires simultaneously optimizing size, weight, power consumption, enclosure, and user comfort [F121·p01] [F122·p01].

## 2. Typical IoMT and Personal Mobility Architecture

1. **Biometric or kinematic sensor:** galvanic skin response (GSR), oxygenation (`CP-03`), vital signs (`CP-05`), or magnetic Hall effect for odometry (`CP-13`, `CP-14`) [F103·p01] [F105·p01] [F113·p01] [F114·p01].
2. **Low-power processing:** `deep sleep` on ESP32 between sampling windows.
3. **Local and remote alert:** immediate vibration/LED on the body plus BLE/WiFi notification only when a confirmed threshold is exceeded.

## 3. Reliability, False Positives, and Ethics

In health applications (`CP-03`, `CP-05`), a false negative can be critical and a false positive causes alarm fatigue. No academic prototype should be presented as a certified medical device without clinical and regulatory validation [F121·p01].

## 4. Progressive Path: From Embedded to Connected

`CP-13` (BiciPremium) and `CP-14` (CycloTime) currently operate as offline embedded systems (`EMBEBIDO_SIN_CONEXION`). The ideal Level 2 challenge consists of adding memory logging and BLE synchronization without draining the battery [F114·p01].

![Visual evidence of MI FAV (CP-03): cp03 img01 architecture](../site/media/wiki/iot/iot_cp03_cp03_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of MI FAV (CP-03): cp03 img01 architecture [F103·p01] · Confidence B")

![Visual evidence of Beat (CP-05): cp05 img01 architecture](../site/media/wiki/iot/iot_cp05_cp05_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Beat (CP-05): cp05 img01 architecture [F105·p01] · Confidence B")

## 5. Wearables and Health Anchor Cases

- **CP-03 · MI FAV** (CONCURSO, 2023, level `IOT_CONECTADO`, confidence `B/C`): Monitoring and alerting wristband for vulnerable people. It integrates galvanic skin response (stress), oxygenation, and heart rate sensors, RFID identification, vibration, sound, and light alerts, and a mobile app with real-time visualization. [F103·p01]
- **CP-05 · Beat** (CONCURSO, 2024, level `IOT_CONECTADO`, confidence `B/C`): Wearable medical device and IoMT software for early heart attack detection: monitors vital signs via sensors, analyzes data in a mobile app, and sends automatic alerts with geographic location to a family member and 911. [F105·p01]
- **CP-13 · BiciPremium** (CONCURSO, 2025, level `EMBEBIDO_SIN_CONEXION`, confidence `B`): Smart bicycle with integrated LED lights, pressure sensors, and speedometer: an ESP32 manages lights and blinking modes, a Hall-effect sensor and magnet measure speed, and the speedometer displays real-time performance data. [F113·p01]
- **CP-14 · CycloTime** (CONCURSO, 2025, level `EMBEBIDO_SIN_CONEXION`, confidence `B`): Compact bicycle gadget: an ESP32 with a magnetic odometer sensor and LCD screen calculates speed, kilometers ridden, and approximate calories without depending on a smartphone. [F114·p01]

- **Sources:** `F103`=CP-03, `F105`=CP-05, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Diseño de dispositivos wereables 2024`.
