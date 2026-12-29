# IoT · Seguridad, ética y privacidad desde el diseño

> **Resumen didáctico.** Buenas prácticas obligatorias para firmware, APIs y datos sensibles: cero credenciales embebidas, JWT, sandbox de ejecución, anonimización y responsabilidad normativa.

## 1. Superficie de ataque en sistemas IoT

Todo nodo conectado expone interfaces físicas (UART/USB), radioeléctricas (WiFi/BLE/LoRa) y de red (APIs/bases de datos). En proyectos escolares el descuido más común es dejar contraseñas WiFi, tokens e IPs privadas directamente en archivos `.ino` o `.py` [F121·p01].

## 2. Reglas de seguridad obligatorias en Didaktikos

1. **Cero secretos en repositorios:** sustituir siempre SSID, passwords y tokens por placeholders (`YOUR_WIFI_SSID`, `REDACTED_TOKEN`) o variables de entorno.
2. **Autenticación y cifrado:** seguir el patrón de `CP-07` (API protegida con JWT) y TLS en tránsito en producción [F107·p01].
3. **Ejecución aislada (sandbox):** en el Laboratorio IoT de Didaktikos, el código Arduino y Python se compila y evalúa exclusivamente en servidor aislado con límites de CPU/memoria, timeout estricto y cero `eval()` en el navegador.

## 3. Privacidad de datos biométricos y de ubicación

Los proyectos de salud y asistencia (`CP-03` MI FAV, `CP-05` Beat) y acceso (`CP-12` Access) manejan datos sensibles [F103·p01] [F105·p01] [F112·p01]. Aplicar **minimización de datos**, consentimiento informado y retención acotada es parte de la rúbrica de evaluación.

## 4. Seguridad física y fail-safe

Ante fallo de sensor (p.ej., señal `FALLA` en `3Tanques.ino` [F123·p01] o lectura `NaN` en DHT11), el firmware debe apagar bombas/resistencias de potencia y emitir alerta verificable.

![Evidencia visual de SIGRI (CP-11): cp11 img01 arquitectura](../site/media/wiki/iot/iot_cp11_cp11_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de SIGRI (CP-11): cp11 img01 arquitectura [F111·p01] · Confianza B")

![Evidencia visual de TechGuard (CP-20): cp20 img01 arquitectura](../site/media/wiki/iot/iot_cp20_cp20_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de TechGuard (CP-20): cp20 img01 arquitectura [F120·p01] · Confianza B")

## 5. Casos ancla de ética y seguridad

- **CP-03 · MI FAV** (CONCURSO, 2023, nivel `IOT_CONECTADO`, confianza `B/C`): Pulsera de monitoreo y alertamiento para personas vulnerables. Integra sensores de respuesta galvánica (estrés), oxigenación y ritmo cardíaco, identificación por RFID, alertas por vibración, sonido y luz, y una aplicación móvil con visualización en tiempo real. [F103·p01]
- **CP-05 · Beat** (CONCURSO, 2024, nivel `IOT_CONECTADO`, confianza `B/C`): Dispositivo médico corporal y software IoMT para detección temprana de infarto: monitorea signos vitales mediante sensores, analiza los datos en una aplicación móvil y envía alertas automáticas a un familiar y al 911 con la ubicación geográfica. [F105·p01]
- **CP-06 · NOMSense** (CONCURSO, 2025, nivel `IOT_CONECTADO`, confianza `B`): Sistema de monitoreo ambiental laboral con sensores Arduino y una interfaz en Python. Mide iluminación, ruido, vibración, humedad y temperatura, compara las lecturas contra umbrales de las NOMs y genera alertas visuales y sonoras en una computadora. [F106·p01]
- **CP-11 · SIGRI** (CONCURSO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Sistema de Gestión de Riesgos de Incendios (SIGRI): red de nodos inteligentes con sensores de temperatura, humedad y humo/gases, módulo de comunicación y plataforma digital (app móvil y web) que genera alertas tempranas tipo semáforo y guarda historial. [F111·p01]
- **CP-20 · TechGuard** (CONCURSO, 2024, nivel `POR_CONFIRMAR`, confianza `B/C`): Alarma para detectar roturas de vidrio en automóviles: un sensor de impacto detecta alteraciones del estado base del cristal y activa una alarma inmediata cuando el sistema de seguridad está operativo, con el objetivo de disuadir robos y dar tranquilidad al propietario. [F120·p01]

- **Fuentes:** `F103`=CP-03, `F105`=CP-05, `F106`=CP-06, `F107`=CP-07, `F111`=CP-11, `F112`=CP-12, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`, `F123`=`3Tanques.ino`.
