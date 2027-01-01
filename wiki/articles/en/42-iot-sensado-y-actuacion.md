# IoT · Sensing, Conditioning, and Actuation

> **Didactic summary.** Measurement principles in Programmable Systems and IoT: sensor selection, A/D conversion, hysteresis, and safe actuator control based on cases CP-06, CP-13, and CP-14.

## 1. From Physical Phenomenon to Digital Signal

Every IoT system begins at the physical layer: converting quantities such as temperature, humidity, light, distance, gas, or angular velocity into electrical signals measurable by a microcontroller [F121·p01]. In the **Programmable Systems** (Systems Engineering) course and in the foundational `Curso IoT 2021–2024` courses, the pedagogical rule is to start with one sensor, one verifiable reading, and one visible action before scaling to the cloud [F122·p01].

## 2. Sensor Taxonomy in the Didaktikos Repository

The practical case catalog (`CP-01` to `CP-20`) and `Variables grove.xlsx` organize sensors into four main families:

| Family | Course examples | Output / interface | Reference cases |
|---|---|---|---|
| Environmental | DHT11/DHT22, SHT31, LDR, BH1750 | Digital 1-Wire / I2C / ADC | CP-01, CP-02, CP-06, CP-07 [F107·p01] |
| Liquids and soil | pH, dissolved oxygen, capacitive moisture, float/level | ADC / RS-485 / 4–20 mA | CP-04, CP-09, CP-10, CP-18 [F109·p01] |
| Safety and gas | MQ-2, MQ-135, piezo impact, PIR/IR | ADC / Digital | CP-08, CP-11, CP-12, CP-20 [F108·p01] |
| Motion and health | Hall effect, HC-SR04 ultrasonic, oxygenation, GSR | Pulses / PWM / I2C | CP-03, CP-05, CP-13, CP-14 [F113·p01] |

## 3. Conditioning, Calibration, and Drift

Low-cost sensors (such as DHT11 or MQ-2/MQ-135) exhibit thermal noise, stabilization times, and humidity-induced drift [F121·p01]. To prevent false alarms, it is recommended to:

1. **Average or apply a moving median** over $N$ deterministic samples.
2. **Apply hysteresis** (a deadband between turn-on and turn-off) when switching relays or pumps [F123·p01].
3. **Document calibration date** and valid operating range before issuing regulatory alerts (as in NOMSense `[F106·p01]`).

## 4. Real Course Base Code: DHT11 + OLED Display

Sanitized snippet from `Programacion/Arduino_IDE/Groove_platform/DTH11/DTH11.ino` [F124·p01]:

```cpp
//Temperature and Humidity Sensor
#include "DHT.h"
#include <Arduino.h>
#include <U8x8lib.h>
 
#define DHTPIN 3     // what pin we're connected to
#define DHTTYPE DHT11   // DHT 11 
DHT dht(DHTPIN, DHTTYPE);
 
U8X8_SSD1306_128X64_NONAME_HW_I2C u8x8(/* reset=*/ U8X8_PIN_NONE);
 
void setup(void) {
  Serial.begin(9600); 
  Serial.println("DHTxx test!");
  dht.begin();
  u8x8.begin();
  u8x8.setPowerSave(0);  
  u8x8.setFlipMode(1);
}
 
void loop(void) {
 
  float temp, humi;
  temp = dht.readTemperature();
  humi = dht.readHumidity();
 
  u8x8.setFont(u8x8_font_chroma48medium8_r);
  u8x8.setCursor(0, 33);
  u8x8.print("Temp:");
  Serial.print(temp);
  u8x8.print(temp);
  u8x8.print("C");
  u8x8.setCursor(0,50);
  u8x8.print("Humidity:");
  Serial.print(",");
  Serial.println(humi);
  u8x8.print(humi);
  u8x8.print("%");
  u8x8.refreshDisplay();
  delay(1);
}
```

![Visual evidence of NOMSense (CP-06): cp06 img01 architecture](../site/media/wiki/iot/iot_cp06_cp06_img01_arquitectura_01.png "Fig. IoT.1 · Visual evidence of NOMSense (CP-06): cp06 img01 architecture [F106·p01] · Confidence B")

![Visual evidence of BiciPremium (CP-13): cp13 img01 architecture](../site/media/wiki/iot/iot_cp13_cp13_img01_arquitectura_01.png "Fig. IoT.2 · Visual evidence of BiciPremium (CP-13): cp13 img01 architecture [F113·p01] · Confidence B")

## 5. Interactive Animation: Multi-Sensor Station

Adjust the thresholds and observe how ventilation, irrigation, and alerts respond to deterministic environmental disturbances:

:::anim iot-multi-sensor "Multi-sensor station with threshold response and coupled actuators [F121·p01]"

## 6. Anchor Cases and Suggested Challenges

- **CP-06 · NOMSense** (CONCURSO, 2025, level `IOT_CONECTADO`, confidence `B`): Workplace environmental monitoring system using Arduino sensors and a Python interface. It measures lighting, noise, vibration, humidity, and temperature, compares readings against NOM thresholds, and generates visual and audible alerts on a computer. [F106·p01]
- **CP-13 · BiciPremium** (CONCURSO, 2025, level `EMBEBIDO_SIN_CONEXION`, confidence `B`): Smart bicycle with integrated LED lights, pressure sensors, and speedometer: an ESP32 manages lights and blinking modes, a Hall-effect sensor and magnet measure speed, and the speedometer displays real-time performance data. [F113·p01]
- **CP-14 · CycloTime** (CONCURSO, 2025, level `EMBEBIDO_SIN_CONEXION`, confidence `B`): Compact bicycle gadget: an ESP32 with a magnetic odometer sensor and LCD screen calculates speed, kilometers ridden, and approximate calories without depending on a smartphone. [F114·p01]

- **Suggested practice in the IoT Lab:** *Smart Multi-Sensor Station* (`multi-sensor`) in `IoT/lab.html`.
- **Sources:** `F106`=CP-06, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`, `F124`=`DTH11.ino`.
