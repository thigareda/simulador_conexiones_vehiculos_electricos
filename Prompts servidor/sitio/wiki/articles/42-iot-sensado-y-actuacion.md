# IoT · Sensado, acondicionamiento y actuación

> **Resumen didáctico.** Principios de medición en Sistemas Programables e IoT: selección de sensores, conversión A/D, histéresis y mando seguro de actuadores a partir de los casos CP-06, CP-13 y CP-14.

## 1. Del fenómeno físico a la señal digital

Todo sistema IoT inicia en la capa física: convertir magnitudes como temperatura, humedad, luz, distancia, gas o velocidad angular en señales eléctricas medibles por un microcontrolador [F121·p01]. En la materia de **Sistemas Programables** (Ing. en Sistemas) y en los cursos base `Curso IoT 2021–2024`, la regla pedagógica es iniciar con un sensor, una lectura verificable y una acción visible antes de escalar a la nube [F122·p01].

## 2. Taxonomía de sensores en el acervo Didaktikos

El catálogo de casos prácticos (`CP-01` a `CP-20`) y `Variables grove.xlsx` concentra cuatro familias principales:

| Familia | Ejemplos en el curso | Salida / interfaz | Casos de referencia |
|---|---|---|---|
| Ambientales | DHT11/DHT22, SHT31, LDR, BH1750 | Digital 1-Wire / I2C / ADC | CP-01, CP-02, CP-06, CP-07 [F107·p01] |
| Líquidos y suelo | pH, oxígeno disuelto, humedad capacitiva, boya/nivel | ADC / RS-485 / 4–20 mA | CP-04, CP-09, CP-10, CP-18 [F109·p01] |
| Seguridad y gas | MQ-2, MQ-135, impacto piezo, PIR/IR | ADC / Digital | CP-08, CP-11, CP-12, CP-20 [F108·p01] |
| Movimiento y salud | Efecto Hall, ultrasónico HC-SR04, oxigenación, GSR | Pulsos / PWM / I2C | CP-03, CP-05, CP-13, CP-14 [F113·p01] |

## 3. Acondicionamiento, calibración y deriva

Los sensores económicos (como DHT11 o MQ-2/MQ-135) presentan ruido térmico, tiempos de estabilización y deriva ante humedad [F121·p01]. Para evitar falsas alarmas se recomienda:

1. **Promediar o aplicar mediana móvil** sobre $N$ muestras deterministas.
2. **Aplicar histéresis** (banda muerta entre encendido y apagado) al accionar relés o bombas [F123·p01].
3. **Documentar fecha de calibración** y rango válido antes de emitir alertas normativas (como en NOMSense `[F106·p01]`).

## 4. Código base real del curso: DHT11 + pantalla OLED

Fragmento sanitizado de `Programacion/Arduino_IDE/Groove_platform/DTH11/DTH11.ino` [F124·p01]:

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

![Evidencia visual de NOMSense (CP-06): cp06 img01 arquitectura](../site/media/wiki/iot/iot_cp06_cp06_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de NOMSense (CP-06): cp06 img01 arquitectura [F106·p01] · Confianza B")

![Evidencia visual de BiciPremium (CP-13): cp13 img01 arquitectura](../site/media/wiki/iot/iot_cp13_cp13_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de BiciPremium (CP-13): cp13 img01 arquitectura [F113·p01] · Confianza B")

## 5. Animación interactiva: estación multi-sensor

Ajusta los umbrales y observa cómo responden ventilación, riego y alerta ante perturbaciones ambientales deterministas:

:::anim iot-multi-sensor "Estación multi-sensor con respuesta a umbrales y actuadores acoplados [F121·p01]"

## 6. Casos ancla y retos sugeridos

- **CP-06 · NOMSense** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `B`): Sistema de monitoreo ambiental laboral con sensores Arduino y una interfaz en Python. Mide iluminación, ruido, vibración, humedad y temperatura, compara las lecturas contra umbrales de las NOMs y genera alertas visuales y sonoras en una computadora. [F106·p01]
- **CP-13 · BiciPremium** (CONCURSO, 2025, nivel `EMBEBIDO_SIN_CONEXION`, confianza `B`): Bicicleta inteligente con luces LED, sensores de presión y velocímetro integrados: un ESP32 gestiona luces y modos de parpadeo, un sensor de efecto Hall y un imán miden la velocidad, y el velocímetro muestra datos de rendimiento en tiempo real. [F113·p01]
- **CP-14 · CycloTime** (CONCURSO, 2025, nivel `EMBEBIDO_SIN_CONEXION`, confianza `B`): Gadget compacto para bicicleta: un ESP32 con sensor magnético de odómetro y pantalla LCD calcula velocidad, kilómetros recorridos y calorías aproximadas, sin depender de un smartphone. [F114·p01]

- **Práctica sugerida en el Laboratorio IoT:** *Estación Multi-Sensor Inteligente* (`multi-sensor`) en `IoT/lab.html`.
- **Fuentes:** `F106`=CP-06, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`, `F124`=`DTH11.ino`.
