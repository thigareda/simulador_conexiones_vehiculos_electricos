# IoT · Connectivity, Serial Buses, and Telemetry Protocols

> **Didactic summary.** Technical comparison of UART, I2C, SPI, RF24, Bluetooth, WiFi, LoRaWAN, HTTP, and MQTT based on CP-07, CP-08, CP-09, and CP-15.

## 1. Local Buses (Board-to-Sensor) vs Network Links

Two clearly distinct communication layers coexist in an IoT device [F121·p01]:

- **Short-range local buses:** UART/USB Serial (debugging and Arduino↔PC/Python link), I2C (`SDA`/`SCL`, OLED displays and digital sensors with a unique address), and SPI (microSD cards, RF24 radios).
- **Wireless and transport links:** Bluetooth (point-to-point link without internet, `CP-08`), WiFi (local LAN/cloud network, `CP-09`), 2.4 GHz RF (low-cost home mesh, `CP-15`), and LoRa/LoRaWAN (low-power rural areas, `CP-04`, `CP-07`) [F108·p01] [F109·p01] [F115·p01].

## 2. Protocol Selection Matrix

| Protocol | Typical range | Power consumption | Use case in Didaktikos |
|---|---|---|---|
| USB Serial / UART | < 3 m | Very low | Local telemetry to Python GUI (`CP-06`, `CP-17`) [F106·p01] |
| I2C / SPI | < 1 m | Very low | Grove sensors, SSD1306 OLED, microSD (`DTH11.ino`) [F124·p01] |
| RF24 (2.4 GHz) | 10–100 m | Low | Network between Mega/Uno/Nano nodes (`CP-15`) [F115·p01] |
| Bluetooth / BLE | 10–30 m | Low | Mobile readings without cellular network (`CP-08`) [F108·p01] |
| WiFi + HTTP/MQTT | 30–100 m | Medium-High | ESP32 nodes + real-time dashboards (`CP-07`, `CP-09`) [F107·p01] |
| LoRa / LoRaWAN | 2–10 km | Very low | Agriculture, water, and rural risk without coverage (`CP-04`, `CP-07`) [F104·p01] |

## 3. Interactive Animation: Bus Architecture and Frames

:::anim iot-protocolos-bus "Visual comparator of UART, I2C, SPI, and MQTT flows between node and server [F121·p01]"

## 4. Designing Lightweight and Resilient Frames

To simplify parsing from **Python** and prevent corruption over serial/wireless links, use structured CSV or compact JSON frames terminated by `\n` with a relative timestamp (`ms`), node identifier, and status code [F122·p01]:

```text
T1=72.5,T2=54.0,T3=38.2,B1=1,B2=0,V12=1,ALARM=0
```

![Visual evidence of SensorVital (CP-07): cp07 img01 architecture](../site/media/wiki/iot/iot_cp07_cp07_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of SensorVital (CP-07): cp07 img01 architecture [F107·p01] · Confidence A")

![Visual evidence of Aqua-sense (CP-09): cp09 img01 architecture](../site/media/wiki/iot/iot_cp09_cp09_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of Aqua-sense (CP-09): cp09 img01 architecture [F109·p01] · Confidence B")

## 5. Connectivity Anchor Cases

- **CP-07 · SensorVital** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `A/B`): IoT system for underground mines: ESP32 nodes with environmental sensors (temperature/humidity, light, sound, and MQ-2114L gas) that send data via HTTP or LoRaWAN to a Raspberry Pi gateway and a NestJS/MySQL/Angular web platform, featuring alerts and AI-based maintenance prediction. [F107·p01]
- **CP-08 · VelDron** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `B`): Drone with gas sensors (MQ-2/MQ-135), microcontroller, and Bluetooth data transmission. It detects toxic or flammable gases in real time and sends readings to a safe point; includes a 3D-printed enclosure, training, and an ADD plan (before, during, and after). [F108·p01]
- **CP-09 · Aqua-sense** (MIXTO, 2026, level `IOT_CONECTADO`, confidence `B`): Floating device with water-quality sensors and artificial intelligence for aquaculture ponds: measures dissolved oxygen, pH, and temperature, adds environmental variables, integrates Arduino (acquisition) + ESP32 (HMI), and offers a local touchscreen interface and web platform over Wi-Fi/Bluetooth. [F109·p01]
- **CP-15 · Bambú Smart Home (TecnoHouse)** (RESIDENCIA_TESIS, n.d. (code dated ≈2015–2020), level `IOT_CONECTADO`, confidence `B`): Smart home system (TecnoHouse / Bambú) documented in code and database: Arduino Mega/Uno/Nano with 2.4 GHz RF24 radios, ultrasonic sensors (people counter with Kalman filter), GPS, real-time clock, TFT display, microSD, I2C, H-bridge motor control, and a C# desktop interface connected to MySQL. [F115·p01]

- **Sources:** `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F108`=CP-08, `F109`=CP-09, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F124`=`DTH11.ino`.
