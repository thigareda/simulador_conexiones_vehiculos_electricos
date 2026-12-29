# IoT · Wearables, telemetría biométrica y movilidad

> **Resumen didáctico.** Consideraciones de diseño electrónico, ergonomía, autonomía y confiabilidad de alertas en dispositivos vestibles y de salud (CP-03, CP-05, CP-13 y CP-14).

## 1. De los sensores de banco a los dispositivos vestibles

El diseño de wearables (reforzado en `Diseño de dispositivos wereables 2024`) exige optimizar simultáneamente tamaño, peso, consumo energético, encapsulado y comodidad para el usuario [F121·p01] [F122·p01].

## 2. Arquitectura típica IoMT y de movilidad personal

1. **Sensor biométrico o cinemático:** respuesta galvánica de piel (GSR), oxigenación (`CP-03`), signos vitales (`CP-05`) o efecto Hall magnético para odometría (`CP-13`, `CP-14`) [F103·p01] [F105·p01] [F113·p01] [F114·p01].
2. **Procesamiento de bajo consumo:** sueño profundo (`deep sleep`) en ESP32 entre ventanas de muestreo.
3. **Alerta local y remota:** vibración/LED inmediato en el cuerpo más notificación por BLE/WiFi solo cuando se rebasa un umbral confirmado.

## 3. Confiabilidad, falsos positivos y ética

En aplicaciones de salud (`CP-03`, `CP-05`), un falso negativo puede resultar crítico y un falso positivo genera fatiga de alarmas. Ningún prototipo académico debe presentarse como dispositivo médico certificado sin validación clínica y regulatoria [F121·p01].

## 4. Ruta progresiva: de embebido a conectado

`CP-13` (BiciPremium) y `CP-14` (CycloTime) funcionan hoy como sistemas embebidos sin conexión (`EMBEBIDO_SIN_CONEXION`). El reto ideal de Nivel 2 consiste en añadir registro en memoria y sincronización BLE sin agotar la batería [F114·p01].

![Evidencia visual de MI FAV (CP-03): cp03 img01 arquitectura](../site/media/wiki/iot/iot_cp03_cp03_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de MI FAV (CP-03): cp03 img01 arquitectura [F103·p01] · Confianza B")

![Evidencia visual de Beat (CP-05): cp05 img01 arquitectura](../site/media/wiki/iot/iot_cp05_cp05_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Beat (CP-05): cp05 img01 arquitectura [F105·p01] · Confianza B")

## 5. Casos ancla de wearables y salud

- **CP-03 · MI FAV** (CONCURSO, 2023, nivel `IOT_CONECTADO`, confianza `B/C`): Pulsera de monitoreo y alertamiento para personas vulnerables. Integra sensores de respuesta galvánica (estrés), oxigenación y ritmo cardíaco, identificación por RFID, alertas por vibración, sonido y luz, y una aplicación móvil con visualización en tiempo real. [F103·p01]
- **CP-05 · Beat** (CONCURSO, 2024, nivel `IOT_CONECTADO`, confianza `B/C`): Dispositivo médico corporal y software IoMT para detección temprana de infarto: monitorea signos vitales mediante sensores, analiza los datos en una aplicación móvil y envía alertas automáticas a un familiar y al 911 con la ubicación geográfica. [F105·p01]
- **CP-13 · BiciPremium** (CONCURSO, 2025, nivel `EMBEBIDO_SIN_CONEXION`, confianza `B`): Bicicleta inteligente con luces LED, sensores de presión y velocímetro integrados: un ESP32 gestiona luces y modos de parpadeo, un sensor de efecto Hall y un imán miden la velocidad, y el velocímetro muestra datos de rendimiento en tiempo real. [F113·p01]
- **CP-14 · CycloTime** (CONCURSO, 2025, nivel `EMBEBIDO_SIN_CONEXION`, confianza `B`): Gadget compacto para bicicleta: un ESP32 con sensor magnético de odómetro y pantalla LCD calcula velocidad, kilómetros recorridos y calorías aproximadas, sin depender de un smartphone. [F114·p01]

- **Fuentes:** `F103`=CP-03, `F105`=CP-05, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Diseño de dispositivos wereables 2024`.
