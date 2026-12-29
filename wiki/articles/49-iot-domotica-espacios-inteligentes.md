# IoT · Domótica y espacios inteligentes

> **Resumen didáctico.** Diseño de nodos coordinados para viviendas, bibliotecas y aulas: control remoto por RF 2.4 GHz, conteo de personas, automatización y migración de local a red (CP-15, CP-17 y CP-20).

## 1. Arquitectura multinodo para espacios físicos

A diferencia de un nodo aislado, la domótica requiere coordinar sensores de presencia, iluminación, puertas y energía a través de varias habitaciones o zonas [F121·p01].

## 2. Caso histórico real: Bambú Casa Inteligente (`CP-15`)

Combina placas Arduino Mega, Uno y Nano enlazadas por transceptores **RF24 (2.4 GHz)** con una interfaz de escritorio en C# y base de datos MySQL [F115·p01]. Representa un excelente puente entre redes locales propietarias y soluciones modernas ESP32 + MQTT.

## 3. Conteo de aforo y seguridad perimetral

- **Biblioteca (`CP-17`):** hardware contador de personas enlazado por USB/serial a una base de datos local; gran oportunidad de modernización hacia dashboard web sin exponer datos personales [F117·p01].
- **Protección de cristales (`CP-20` TechGuard):** sensor de impacto y sirena local que ilustra cómo añadir notificación cifrada IoT manteniendo disparo local inmediato [F120·p01].

## 4. Evolución recomendada en clase

Convertir cualquier prototipo local (`EMBEBIDO_SIN_CONEXION`) en un sistema conectado requiere: (1) definir el protocolo de tramas, (2) añadir autenticación de nodo, (3) almacenar históricos y (4) asegurar modo autónomo ante pérdida de enlace [F121·p01].

![Evidencia visual de Bambú Casa Inteligente (TecnoHouse) (CP-15): cp15 img01 arquitectura](../site/media/wiki/iot/iot_cp15_cp15_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de Bambú Casa Inteligente (TecnoHouse) (CP-15): cp15 img01 arquitectura [F115·p01] · Confianza B")

![Evidencia visual de Contador de personas de biblioteca (CP-17): cp17 img01 arquitectura](../site/media/wiki/iot/iot_cp17_cp17_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Contador de personas de biblioteca (CP-17): cp17 img01 arquitectura [F117·p01] · Confianza C")

## 5. Casos ancla de domótica

- **CP-15 · Bambú Casa Inteligente (TecnoHouse)** (RESIDENCIA_TESIS, s.f. (código con fechas ≈2015–2020), nivel `IOT_CONECTADO`, confianza `B`): Sistema de casa inteligente (TecnoHouse / Bambú) documentado en código y base de datos: Arduino Mega/Uno/Nano con radios RF24 2.4 GHz, sensores ultrasónicos (contador de personas con filtro de Kalman), GPS, reloj en tiempo real, pantalla TFT, microSD, I2C, control de motores por puente H y una interfaz de escritorio en C# conectada a MySQL. [F115·p01]
- **CP-17 · Contador de personas de biblioteca** (RESIDENCIA_TESIS, 2016–2017, nivel `EMBEBIDO_SIN_CONEXION`, confianza `C`): Sistema de información estadística para el contador de personas de la biblioteca del IT Zacatepec: integra el hardware contador, una base de datos, backend y frontend para registrar y analizar el uso de la biblioteca. [F117·p01]
- **CP-20 · TechGuard** (CONCURSO, 2024, nivel `POR_CONFIRMAR`, confianza `B/C`): Alarma para detectar roturas de vidrio en automóviles: un sensor de impacto detecta alteraciones del estado base del cristal y activa una alarma inmediata cuando el sistema de seguridad está operativo, con el objetivo de disuadir robos y dar tranquilidad al propietario. [F120·p01]

- **Fuentes:** `F115`=CP-15, `F117`=CP-17, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`.
