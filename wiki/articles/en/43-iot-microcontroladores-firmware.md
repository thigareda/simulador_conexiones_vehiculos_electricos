# IoT · Microcontrollers, ESP32, and Arduino Firmware

> **Didactic summary.** Deterministic firmware design on Arduino Uno/Mega and ESP32/ESP32-S3, state machines, safe local control loops, and the three-tank base case (3Tanques.ino).

## 1. Controller Selection: Uno, Mega, ESP32, and Raspberry Pi

Across the 20 cases of Course 02, four embedded computing platforms predominate [F121·p01]:

- **Arduino Uno / Nano (ATmega328P):** ideal for basic sensing, Programmable Systems U3/U4 labs, and robust local logic (`CP-02`, `CP-06`, `CP-15`) [F102·p01] [F115·p01].
- **Arduino Mega (ATmega2560):** useful when multiple serial ports, relays, and analog inputs are required (`CP-12`, `CP-15`) [F112·p01].
- **ESP32 / ESP32-S3 (Freenove lab kit):** integrates WiFi/BLE, 12-bit ADC, hardware PWM, and dual core (`CP-07`, `CP-09`, `CP-13`, `CP-14`) [F107·p01].
- **Raspberry Pi as gateway:** concentrates HTTP/LoRaWAN/MQTT traffic and local storage (`CP-07`) [F107·p01].

## 2. Non-Blocking Architecture and State Machines

A common mistake in introductory labs is overusing `delay()`, which freezes safety-sensor readings [F122·p01]. Every production IoT firmware must be structured with:

1. `millis()`-based timing with a fixed sampling period (`dt`).
2. Explicit state enumeration (`VACIO`, `MEDIO`, `LLENO`, `FALLA`).
3. **Separation between local loop and remote monitoring:** if WiFi or the server drops, critical control (incubator temperature or pump cutoff) must continue operating [F121·p01].

## 3. Evolution of the Real Case `3Tanques.ino`

Base code found in `Programacion/Arduino_IDE/UNO_platform/3Tanques/3Tanques.ino` [F123·p01]:

```cpp
enum EstadosTanque {VACIO, MEDIO, LLENO, FALLA};

class sensorAgua {
  private:
    int pSenial, pSensorVacio, pSensorLleno;
  public:
    sensorAgua(int _pSe, int _pSV, int _pSL) {
      pSenial = _pSe;
      pSensorVacio = _pSV;
      pSensorLleno = _pSL;
      pinMode(pSenial, OUTPUT);
      digitalWrite(pSenial, LOW);
    }
    EstadosTanque leerEstado() {
      digitalWrite(pSenial, HIGH);
      int vacio = analogRead(pSensorVacio);
      int lleno = analogRead(pSensorLleno);
      digitalWrite(pSenial, LOW);

      if (vacio <= 255 && lleno <= 255) {
        return VACIO;
      }
      if (vacio <= 255 && lleno >= 512) {
        return FALLA;
      }

      //      if () {}
    }
};

class Tanque {

};

void setup() {
  // put your setup code here, to run once:
  Serial.begin(9600);
}

void loop() {
  // put your main code here, to run repeatedly:
  Serial.println(analogRead(A6));
}
```

Notice how the original sketch defines `enum EstadosTanque {VACIO, MEDIO, LLENO, FALLA}` and the `sensorAgua` class, leaving the `MEDIO`, `LLENO` branches and the `Tanque` class unfinished. That didactic gap is the exact starting point for the **Coupled Three-Tank System** lab in the IoT Lab (`IoT/lab.html`).

![Visual evidence of IncubEggs (CP-02): cp02 img01 architecture](../site/media/wiki/iot/iot_cp02_cp02_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of IncubEggs (CP-02): cp02 img01 architecture [F102·p01] · Confidence B")

![Visual evidence of IoTec Incubator (automated tray) (CP-16): cp16 img01 architecture](../site/media/wiki/iot/iot_cp16_cp16_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of IoTec Incubator (automated tray) (CP-16): cp16 img01 architecture [F116·p01] · Confidence A")

## 4. Interactive Simulation: Three-Tank System

:::anim iot-tres-tanques "Hydraulic dynamics of three tanks with level sensors, valves, and pumps [F123·p01]"

## 5. Local Control Anchor Cases

- **CP-02 · IncubEggs** (MIXTO, 2021–2023, level `IOT_CONECTADO`, confidence `B`): Automated incubator, monitorable and controllable via a mobile app. It measures temperature, humidity, and ventilation, automates egg turning, and alerts when any parameter goes out of range; it aims to be accessible for small and medium poultry farmers and entrepreneurs. [F102·p01]
- **CP-15 · Bambú Smart Home (TecnoHouse)** (RESIDENCIA_TESIS, n.d. (code dated ≈2015–2020), level `IOT_CONECTADO`, confidence `B`): Smart home system (TecnoHouse / Bambú) documented in code and database: Arduino Mega/Uno/Nano with 2.4 GHz RF24 radios, ultrasonic sensors (people counter with Kalman filter), GPS, real-time clock, TFT display, microSD, I2C, H-bridge motor control, and a C# desktop interface connected to MySQL. [F115·p01]
- **CP-16 · IoTec Incubator (automated tray)** (RESIDENCIA_TESIS, 2026 (protocol with 2019 background), level `EMBEBIDO_SIN_CONEXION`, confidence `A`): 3D design and implementation of an automated turning and hatching tray for the IoTec incubator: SolidWorks modeling, fabrication, and functional verification; the current configuration uses an STC-3028 controller, turning drive, and standalone commercial instrumentation. The earlier architecture with DHT22, MQ135, MPU6050, LDR, and ESP32 is not established in the reported prototype. [F116·p01]

- **Sources:** `F102`=CP-02, `F107`=CP-07, `F112`=CP-12, `F115`=CP-15, `F116`=CP-16, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`.
