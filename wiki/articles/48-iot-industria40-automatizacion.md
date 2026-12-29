# IoT · Industria 4.0, IIoT y automatización de procesos

> **Resumen didáctico.** Instrumentación de procesos productivos y plataformas móviles de inspección con énfasis en la regla de proceso previo a la tecnología (CP-07, CP-08 y CP-19).

## 1. La regla de oro del IIoT: primero el proceso, luego el sensor

La conferencia de referencia **Tuletto / Sagrado Agave** aporta el principio rector de toda transformación digital industrial: *«proceso malo + tecnología = proceso malo más rápido»* [F121·p01]. Antes de desplegar nodos ESP32 o gateways, se debe mapear, estandarizar y medir la línea base del proceso real [F119·p01].

## 2. Patrones IIoT en el Curso 02

- **Monitoreo de planta y bienestar laboral (`CP-07` SensorVital):** red de nodos con ESP32 + Grove Shield transmitiendo cada 5 s hacia gateway Raspberry Pi y API protegida con JWT [F107·p01].
- **Inspección móvil de riesgo (`CP-08` VelDron):** dron portátil con sensores MQ-2/MQ-135 y enlace Bluetooth directo sin depender de internet ni red celular en zonas de difícil acceso [F108·p01].
- **Trazabilidad agroindustrial (`CP-19` Sagrado Agave):** integración de sensores de suelo in situ con software de gestión productiva en destilería de mezcal [F119·p01].

## 3. Disponibilidad y seguridad operativa

En entornos industriales, una caída de red jamás debe dejar actuadores energizados indefinidamente. Se implementan *watchdog timers*, estados seguros (*fail-safe*) y separación de red de sensores frente a red administrativa [F121·p01].

## 4. Relación con el bus CAN y electromovilidad

La experiencia en diagnóstico automotriz (`SimuCANBus` y `escaner/`) de Didaktikos comparte principios directos con IIoT: tramas deterministas, arbitración, aislamiento galvánico y trazabilidad de fallas por código [F121·p01].

![Evidencia visual de VelDron (CP-08): cp08 img01 arquitectura](../site/media/wiki/iot/iot_cp08_cp08_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de VelDron (CP-08): cp08 img01 arquitectura [F108·p01] · Confianza B")

![Evidencia visual de Sagrado Agave: Industria 4.0 en una destilería de mezcal (CP-19): cp19 img01 arquitectura](../site/media/wiki/iot/iot_cp19_cp19_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Sagrado Agave: Industria 4.0 en una destilería de mezcal (CP-19): cp19 img01 arquitectura [F119·p01] · Confianza B")

## 5. Casos ancla de Industria 4.0

- **CP-07 · SensorVital** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `A/B`): Sistema IoT para minas subterráneas: nodos ESP32 con sensores ambientales (temperatura/humedad, luz, sonido y gas MQ-2114L) que envían datos por HTTP o LoRaWAN a un gateway Raspberry Pi y a una plataforma web NestJS/MySQL/Angular, con alertas y predicción de mantenimiento con IA. [F107·p01]
- **CP-08 · VelDron** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `B`): Dron con sensores de gas (MQ-2/MQ-135), microcontrolador y transmisión de datos por Bluetooth. Detecta gases tóxicos o inflamables en tiempo real y envía lecturas a un punto seguro; incluye carcasa impresa en 3D, capacitación y plan ADD (antes, durante y después). [F108·p01]
- **CP-19 · Sagrado Agave: Industria 4.0 en una destilería de mezcal** (CONFERENCIA, 2023/2026, nivel `IOT_CONECTADO`, confianza `B/C`): Caso de adopción de Industria 4.0 en la destilería Sagrado Agave (Morelos): sensores IoT para diagnóstico de suelo in situ, medición de componentes y erosión para seleccionar agave autóctono; trazabilidad bajo ciclo PDCA/Deming, soluciones de planta, software de gestión y app para residuos. [F119·p01]

- **Fuentes:** `F107`=CP-07, `F108`=CP-08, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`.
