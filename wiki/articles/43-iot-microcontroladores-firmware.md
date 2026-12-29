# IoT · Microcontroladores, ESP32 y firmware Arduino

> **Resumen didáctico.** Diseño de firmware determinista en Arduino Uno/Mega y ESP32/ESP32-S3, máquinas de estados, lazo local seguro y el caso base de tres tanques (3Tanques.ino).

## 1. Selección del controlador: Uno, Mega, ESP32 y Raspberry Pi

En los 20 casos del Curso 02 predominan cuatro plataformas de cómputo embebido [F121·p01]:

- **Arduino Uno / Nano (ATmega328P):** ideal para sensado básico, prácticas U3/U4 de Sistemas Programables y lógica local robusta (`CP-02`, `CP-06`, `CP-15`) [F102·p01] [F115·p01].
- **Arduino Mega (ATmega2560):** útil cuando se requieren múltiples puertos serie, relés y entradas analógicas (`CP-12`, `CP-15`) [F112·p01].
- **ESP32 / ESP32-S3 (kit Freenove de laboratorio):** integra WiFi/BLE, ADC de 12 bits, PWM por hardware y doble núcleo (`CP-07`, `CP-09`, `CP-13`, `CP-14`) [F107·p01].
- **Raspberry Pi como gateway:** concentra tráfico HTTP/LoRaWAN/MQTT y almacenamiento local (`CP-07`) [F107·p01].

## 2. Arquitectura no bloqueante y máquinas de estados

Un error frecuente en prácticas iniciales es abusar de `delay()`, congelando la lectura de sensores de seguridad [F122·p01]. Todo firmware de producción IoT debe estructurarse con:

1. Temporización basada en `millis()` con periodo fijo de muestreo (`dt`).
2. Enumeración explícita de estados (`VACIO`, `MEDIO`, `LLENO`, `FALLA`).
3. **Separación entre lazo local y monitoreo remoto:** si cae WiFi o el servidor, el control crítico (temperatura de incubadora o corte de bomba) debe seguir operando [F121·p01].

## 3. Evolución del caso real `3Tanques.ino`

Código base encontrado en `Programacion/Arduino_IDE/UNO_platform/3Tanques/3Tanques.ino` [F123·p01]:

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

Observa cómo el boceto original define `enum EstadosTanque {VACIO, MEDIO, LLENO, FALLA}` y la clase `sensorAgua`, dejando inconclusas las ramas `MEDIO`, `LLENO` y la clase `Tanque`. Ese vacío didáctico es el punto de partida exacto de la práctica **Sistema de Tres Tanques Acoplados** en el Laboratorio IoT (`IoT/lab.html`).

![Evidencia visual de IncubEggs (CP-02): cp02 img01 arquitectura](../site/media/wiki/iot/iot_cp02_cp02_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de IncubEggs (CP-02): cp02 img01 arquitectura [F102·p01] · Confianza B")

![Evidencia visual de Incubadora IoTec (bandeja automatizada) (CP-16): cp16 img01 arquitectura](../site/media/wiki/iot/iot_cp16_cp16_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Incubadora IoTec (bandeja automatizada) (CP-16): cp16 img01 arquitectura [F116·p01] · Confianza A")

## 4. Simulación interactiva: sistema de tres tanques

:::anim iot-tres-tanques "Dinámica hidráulica de tres tanques con sensores de nivel, válvulas y bombas [F123·p01]"

## 5. Casos ancla de control local

- **CP-02 · IncubEggs** (MIXTO, 2021–2023, nivel `IOT_CONECTADO`, confianza `B`): Incubadora automatizada, monitoreable y controlable a través de una aplicación móvil. Mide temperatura, humedad y ventilación, automatiza el volteo y avisa cuando algún parámetro sale de rango; busca ser accesible para pequeños y medianos avicultores y emprendedores. [F102·p01]
- **CP-15 · Bambú Casa Inteligente (TecnoHouse)** (RESIDENCIA_TESIS, s.f. (código con fechas ≈2015–2020), nivel `IOT_CONECTADO`, confianza `B`): Sistema de casa inteligente (TecnoHouse / Bambú) documentado en código y base de datos: Arduino Mega/Uno/Nano con radios RF24 2.4 GHz, sensores ultrasónicos (contador de personas con filtro de Kalman), GPS, reloj en tiempo real, pantalla TFT, microSD, I2C, control de motores por puente H y una interfaz de escritorio en C# conectada a MySQL. [F115·p01]
- **CP-16 · Incubadora IoTec (bandeja automatizada)** (RESIDENCIA_TESIS, 2026 (protocolo con antecedentes 2019), nivel `EMBEBIDO_SIN_CONEXION`, confianza `A`): Diseño 3D e implementación de una bandeja automatizada de volteo y nacimiento para la incubadora IoTec: modelado en SolidWorks, fabricación y verificación funcional; la configuración actual usa un controlador STC-3028, accionamiento de volteo e instrumentación comercial independiente. La arquitectura previa con DHT22, MQ135, MPU6050, LDR y ESP32 no está establecida en el prototipo reportado. [F116·p01]

- **Fuentes:** `F102`=CP-02, `F107`=CP-07, `F112`=CP-12, `F115`=CP-15, `F116`=CP-16, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`.
