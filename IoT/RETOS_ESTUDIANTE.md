# Retos para el Estudiante · Laboratorio IoT

## Reto 1 (Nivel 1 · Básico) · Estación Multi-Sensor con Histéresis
- **Inspiración:** `CP-06` NOMSense, `CP-13` BiciPremium, `CP-14` CycloTime y `DTH11.ino`.
- **Objetivo:** Leer temperatura, humedad de suelo, gas MQ y luz; activar ventilación si `temp >= 30 °C` (apagar si `temp <= 27 °C`), riego si `humSuelo <= 35 %` (apagar si `>= 55 %`) y alarma inmediata si `gasPpm >= 400`.
- **Entregable:** Firmware Arduino (`.ino`) compilable + script Python (`.py`) que parsee la trama CSV y emita alertas.

## Reto 2 (Nivel 2 · Intermedio) · Sistema de Tres Tanques Acoplados
- **Inspiración:** `3Tanques.ino` (Sistemas Programables) y `CP-09` Aqua-sense.
- **Objetivo:** Completar la máquina de estados `VACIO`, `MEDIO`, `LLENO`, `FALLA` del boceto real `3Tanques.ino` y controlar `B1` (alimentación), `V12`, `V23` y `B2` (recirculación) evitando rebose (`> 95 %`), trabajo en seco (`< 10 %`) y atendiendo fallas de sensor (`vacio <= 255 && lleno >= 512`).
- **Entregable:** Firmware Arduino (`.ino`) + interfaz Python (`.py`) verificada en el Laboratorio IoT (`IoT/lab.html`).

## Reto 3 (Nivel 3 · Avanzado) · Migración de Prototipo Local a Nodo Conectado
- **Inspiración:** `CP-15` Bambú, `CP-16` Incubadora IoTec, `CP-17` Contador de biblioteca, `CP-19` Sagrado Agave.
- **Objetivo:** Diseñar la arquitectura de un caso `EMBEBIDO_SIN_CONEXION` o `POR_CONFIRMAR` agregando protocolo de tramas, autenticación segura sin secretos embebidos, lazo local *fail-safe*, BOM y modelo de negocio.
