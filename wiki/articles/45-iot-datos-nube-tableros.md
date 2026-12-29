# IoT · Datos, interfaces Python, nube y tableros

> **Resumen didáctico.** De la lectura serial al tablero web: diseño de interfaces Python para telemetría, almacenamiento relacional, APIs seguras y toma de decisiones basada en evidencia.

## 1. Principio clave: del dato a la decisión

Recopilar lecturas sin umbral ni acción útil no genera valor. La base de conocimiento del Curso 02 resume esta regla con claridad: cada tablero debe responder a una decisión operativa concreta (activar riego, despachar alerta, calibrar sensor o detener una bomba) [F121·p01].

## 2. Arquitectura de software observada en los casos

El repertorio de `Curso 02 - Aprender IoT` muestra tres niveles de madurez tecnológica [F121·p01]:

1. **Estación local Python:** lectura por serial USB, validación de trama, registro CSV/SQLite y visualización en tiempo real (`CP-06`, `CP-12`) [F106·p01] [F112·p01].
2. **Backend LAN / microservicios:** API REST (Node/NestJS/Python) + base relacional (MySQL/MariaDB) protegida con sesión/JWT (`CP-07`, `CP-15`) [F107·p01] [F115·p01].
3. **Analítica y predicción:** contenedores y modelos de series de tiempo (p.ej., LSTM en calidad acuícola `CP-10`) [F110·p01].

## 3. Contrato de interfaz Python en el Laboratorio IoT

En `IoT/lab.html`, el script Python del alumno recibe tramas producidas por el firmware Arduino y debe:

- Parsear cada campo numérico validando rangos físicos.
- Detectar anomalías (p.ej., nivel de tanque crítico o exceso térmico).
- Retornar comandos de control o alertas estructuradas hacia el gemelo animado.

## 4. Calidad de datos y trazabilidad

Toda serie almacenada debe conservar: identificador de dispositivo, timestamp UTC, unidad física, estado de calibración y bandera de validez (`OK` / `OUT_OF_RANGE` / `SENSOR_FAULT`) [F121·p01].

![Evidencia visual de IctioMind (CP-10): cp10 img01 arquitectura](../site/media/wiki/iot/iot_cp10_cp10_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de IctioMind (CP-10): cp10 img01 arquitectura [F110·p01] · Confianza B")

![Evidencia visual de Access (CP-12): cp12 img01 arquitectura](../site/media/wiki/iot/iot_cp12_cp12_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Access (CP-12): cp12 img01 arquitectura [F112·p01] · Confianza B")

## 5. Casos ancla de datos y tableros

- **CP-07 · SensorVital** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `A/B`): Sistema IoT para minas subterráneas: nodos ESP32 con sensores ambientales (temperatura/humedad, luz, sonido y gas MQ-2114L) que envían datos por HTTP o LoRaWAN a un gateway Raspberry Pi y a una plataforma web NestJS/MySQL/Angular, con alertas y predicción de mantenimiento con IA. [F107·p01]
- **CP-09 · Aqua-sense** (MIXTO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Dispositivo flotante con sensores de calidad de agua e inteligencia artificial para estanques acuícolas: mide oxígeno disuelto, pH y temperatura, añade variables ambientales, integra Arduino (adquisición) + ESP32 (HMI) y ofrece interfaz táctil local y plataforma web por Wi-Fi/Bluetooth. [F109·p01]
- **CP-10 · IctioMind** (CONCURSO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Ecosistema IoT con «Cerebro Predictivo» que monitorea variables fisicoquímicas y meteorológicas para anticipar crisis biológicas en acuicultura. Combina nodos de captación con sensores sumergibles (temperatura, pH, oxígeno disuelto), clima externo vía API, un motor de reglas y una base de datos biológica para ajustar rangos por especie. [F110·p01]
- **CP-12 · Access** (CONCURSO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Kiosko inteligente que automatiza el registro de usuarios mediante sensores infrarrojos; un Arduino Mega o ESP32 gestiona la lógica de entrada y un backend en Python administra la base de datos, analíticas de flujo y sincronización con servidores en la nube. [F112·p01]

- **Fuentes:** `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F112`=CP-12, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`.
