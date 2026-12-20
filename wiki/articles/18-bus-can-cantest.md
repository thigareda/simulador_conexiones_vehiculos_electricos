# 18 · Bus CAN, matrices VCU-MCU y CANTest / SimuCANBus

> **Resumen didáctico.** El bus CAN es el sistema nervioso del vehículo: conecta VCU, MCU, BMS y cargador mediante señal diferencial (`CAN_H`/`CAN_L`), arbitraje no destructivo por prioridad de ID y tramas de hasta `8 bytes` descritas en archivos DBC.

## Conceptos clave

- **Bus CAN (*Controller Area Network*).** Bus serie diferencial multi-maestro creado por BOSCH, velocidad hasta `1 Mbps` y alcance hasta `10 km` (a bajas tasas) [F51·s11].
- **Niveles eléctricos.** Dominante (`0` lógico): `CAN_H = 3.5 V`, `CAN_L = 1.5 V` (`ΔV = 2.0 V`); recesivo (`1` lógico) y reposo: `2.5 V` en ambas líneas [F51·s12].
- **Terminación del bus.** Dos resistencias de `120 Ω` en extremos físicos; resistencia medida en reposo `≈ 60 Ω` [F51·s33].
- **7 campos de trama.** `SOF`, `Arbitraje` (11 o 29 bits), `Control` (`DLC` 4 bits, `0–8 bytes`), `Datos`, `CRC` (15 + 1), `ACK` (2), `EOF` (7) [F51·s21]–[F51·s31].
- **Matriz VCU-MCU.** ID `0xC07F0A7` (MCU0) / `0xC07F1A7` (MCU1), periodo `20 ms`, `8 bytes`, `12 señales`, protocolo `J1939-21` [F52·Sheet1].
- **SimuCANBus y CANTest.** Reconstrucción web de ZLG CANTest v2.33 con 5 codecs Web Serial, analizador DBC/J1939 y 21 códigos SJA1000 [F54·m.1] [F66·§21.8].

## Desarrollo

### Capa física, arbitraje y decodificación de señales

| Señal en matriz VCU-MCU | Rango físico | Factor / Offset | Fuente |
|---|---|---|---|
| Par solicitado | `−3 200 … 3 353.5 Nm` | `×0.1`, offset `−3 200`, `SNA = 0xFFFF` | [F52·f1] |
| Velocidad solicitada | `−32 000 … 33 535 rpm` | `×1`, offset `−32 000` | [F52·f3] |
| Modo de operación | `8 bits` | 6 funciones + 2 reservados | [F52·f5] |
| Vida de la VCU | `4 bits` | Conteo `0–15` | [F52·f25] |

:::anim bus-can-arbitraje "Animación interactiva · Niveles diferenciales CAN_H/CAN_L, arbitraje sin colisión y 7 campos de trama [F51·s12]"

![Esquema del vehículo y sus sistemas eléctricos conectados por bus.](../site/media/wiki/f18/s07_01_los_sistemas_de_control_electronico_en_l.png "Fig. 18.1 · Sistemas de control electrónico en el vehículo. [F51·s07] · Confianza A")

![Terminación del bus con dos resistencias de 120 ohmios.](../site/media/wiki/f18/s33_01_resistencia_terminal.png "Fig. 18.2 · Terminación del bus CAN (2 × 120 Ω ≈ 60 Ω). [F51·s33] · Confianza A")

![Inicio de trama SOF y formato estándar/extendido.](../site/media/wiki/f18/s22_01_1_inicio_de_trama_formato_estandar_y_ext.png "Fig. 18.3 · Inicio de trama SOF y formato estándar/extendido. [F51·s22] · Confianza A")

![Red CAN del vehículo con los nodos de control.](../site/media/wiki/f18/s11_01_can_controller_area_network_es_el_bus_de.png "Fig. 18.4 · Red CAN del vehículo con los nodos de control. [F51·s11] · Confianza A")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Velocidad máxima CAN | `1 Mbps` | [F51·s11] |
| Terminación del bus | `2 × 120 Ω ≈ 60 Ω` | [F51·s33] |
| Arnés de un sedán | `≈ 4 %` masa · `300` conectores · `> 1.6 km` | [F51·s08] |
| Temperatura del MCU (`−13 °C`) | código bruto `170` (`×0.1`, offset `−30`) | [F51·s36] |

## Errores frecuentes

- **Medir resistencia del bus con la batería de 12 V conectada.** Debe medirse sin alimentación; `120 Ω` indica una resistencia abierta o faltante, `60 Ω` indica terminación correcta [F51·s33].
- **Confundir ID mayor con mayor prioridad.** En CAN gana el bit dominante (`0`), por lo que el **ID numérico menor** tiene mayor prioridad [F51·s12].

## Demo relacionada

Abre **SimuCANBus** (`../SimuCANBus/dist/index.html`) para inspeccionar tramas J1939 en vivo, cargar un archivo `.dbc` e inyectar fallas en el bus virtual EV.
