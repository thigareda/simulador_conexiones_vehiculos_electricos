# IoT · Conectividad, buses serie y protocolos de telemetría

> **Resumen didáctico.** Comparativa técnica de UART, I2C, SPI, RF24, Bluetooth, WiFi, LoRaWAN, HTTP y MQTT basada en CP-07, CP-08, CP-09 y CP-15.

## 1. Buses locales (placa a sensor) vs enlaces de red

En un dispositivo IoT coexisten dos capas de comunicación claramente diferenciadas [F121·p01]:

- **Buses locales de corto alcance:** UART/Serial USB (depuración y enlace Arduino↔PC/Python), I2C (`SDA`/`SCL`, pantallas OLED y sensores digitales con dirección única) y SPI (tarjetas microSD, radios RF24).
- **Enlaces inalámbricos y de transporte:** Bluetooth (enlace punto a punto sin internet, `CP-08`), WiFi (red local LAN/nube, `CP-09`), RF 2.4 GHz (malla doméstica económica, `CP-15`) y LoRa/LoRaWAN (zonas rurales de bajo consumo, `CP-04`, `CP-07`) [F108·p01] [F109·p01] [F115·p01].

## 2. Matriz de selección de protocolo

| Protocolo | Alcance típico | Consumo | Caso de uso en Didaktikos |
|---|---|---|---|
| Serial USB / UART | < 3 m | Muy bajo | Telemetría local hacia GUI Python (`CP-06`, `CP-17`) [F106·p01] |
| I2C / SPI | < 1 m | Muy bajo | Sensores Grove, OLED SSD1306, microSD (`DTH11.ino`) [F124·p01] |
| RF24 (2.4 GHz) | 10–100 m | Bajo | Red entre nodos Mega/Uno/Nano (`CP-15`) [F115·p01] |
| Bluetooth / BLE | 10–30 m | Bajo | Lecturas móviles sin red celular (`CP-08`) [F108·p01] |
| WiFi + HTTP/MQTT | 30–100 m | Medio-Alto | Nodos ESP32 + tableros en tiempo real (`CP-07`, `CP-09`) [F107·p01] |
| LoRa / LoRaWAN | 2–10 km | Muy bajo | Agro, agua y riesgo rural sin cobertura (`CP-04`, `CP-07`) [F104·p01] |

## 3. Animación interactiva: arquitectura de buses y tramas

:::anim iot-protocolos-bus "Comparador visual de flujos UART, I2C, SPI y MQTT entre nodo y servidor [F121·p01]"

## 4. Diseño de tramas ligeras y resilientes

Para facilitar el parseo desde **Python** y evitar corrupción en enlaces serie/inalámbricos, usa tramas estructuradas CSV o JSON compacto terminadas en `\n` con marca de tiempo relativa (`ms`), identificador de nodo y código de estado [F122·p01]:

```text
T1=72.5,T2=54.0,T3=38.2,B1=1,B2=0,V12=1,ALARM=0
```

![Evidencia visual de SensorVital (CP-07): cp07 img01 arquitectura](../site/media/wiki/iot/iot_cp07_cp07_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de SensorVital (CP-07): cp07 img01 arquitectura [F107·p01] · Confianza A")

![Evidencia visual de Aqua-sense (CP-09): cp09 img01 arquitectura](../site/media/wiki/iot/iot_cp09_cp09_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Aqua-sense (CP-09): cp09 img01 arquitectura [F109·p01] · Confianza B")

## 5. Casos ancla de conectividad

- **CP-07 · SensorVital** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `A/B`): Sistema IoT para minas subterráneas: nodos ESP32 con sensores ambientales (temperatura/humedad, luz, sonido y gas MQ-2114L) que envían datos por HTTP o LoRaWAN a un gateway Raspberry Pi y a una plataforma web NestJS/MySQL/Angular, con alertas y predicción de mantenimiento con IA. [F107·p01]
- **CP-08 · VelDron** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `B`): Dron con sensores de gas (MQ-2/MQ-135), microcontrolador y transmisión de datos por Bluetooth. Detecta gases tóxicos o inflamables en tiempo real y envía lecturas a un punto seguro; incluye carcasa impresa en 3D, capacitación y plan ADD (antes, durante y después). [F108·p01]
- **CP-09 · Aqua-sense** (MIXTO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Dispositivo flotante con sensores de calidad de agua e inteligencia artificial para estanques acuícolas: mide oxígeno disuelto, pH y temperatura, añade variables ambientales, integra Arduino (adquisición) + ESP32 (HMI) y ofrece interfaz táctil local y plataforma web por Wi-Fi/Bluetooth. [F109·p01]
- **CP-15 · Bambú Casa Inteligente (TecnoHouse)** (RESIDENCIA_TESIS, s.f. (código con fechas ≈2015–2020), nivel `IOT_CONECTADO`, confianza `B`): Sistema de casa inteligente (TecnoHouse / Bambú) documentado en código y base de datos: Arduino Mega/Uno/Nano con radios RF24 2.4 GHz, sensores ultrasónicos (contador de personas con filtro de Kalman), GPS, reloj en tiempo real, pantalla TFT, microSD, I2C, control de motores por puente H y una interfaz de escritorio en C# conectada a MySQL. [F115·p01]

- **Fuentes:** `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F108`=CP-08, `F109`=CP-09, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F124`=`DTH11.ino`.
