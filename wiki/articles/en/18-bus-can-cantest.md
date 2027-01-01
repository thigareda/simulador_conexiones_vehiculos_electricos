# 18 · CAN bus, VCU-MCU matrices, and CANTest / SimuCANBus

> **Didactic summary.** The CAN bus is the vehicle's nervous system: it connects VCU, MCU, BMS, and charger using a differential signal (`CAN_H`/`CAN_L`), non-destructive arbitration by ID priority, and frames of up to `8 bytes` described in DBC files.

## Key concepts

- **CAN bus (*Controller Area Network*).** Multi-master differential serial bus created by BOSCH, speed up to `1 Mbps` and reach up to `10 km` (at low rates) [F51·s11].
- **Electrical levels.** Dominant (logic `0`): `CAN_H = 3.5 V`, `CAN_L = 1.5 V` (`ΔV = 2.0 V`); recessive (logic `1`) and idle: `2.5 V` on both lines [F51·s12].
- **Bus termination.** Two `120 Ω` resistors at physical ends; measured idle resistance `≈ 60 Ω` [F51·s33].
- **7 frame fields.** `SOF`, `Arbitration` (11 or 29 bits), `Control` (`DLC` 4 bits, `0–8 bytes`), `Data`, `CRC` (15 + 1), `ACK` (2), `EOF` (7) [F51·s21]–[F51·s31].
- **VCU-MCU matrix.** ID `0xC07F0A7` (MCU0) / `0xC07F1A7` (MCU1), period `20 ms`, `8 bytes`, `12 signals`, `J1939-21` protocol [F52·Sheet1].
- **SimuCANBus and CANTest.** Web reconstruction of ZLG CANTest v2.33 with 5 Web Serial codecs, DBC/J1939 analyzer, and 21 SJA1000 codes [F54·m.1] [F66·§21.8].

## Development

### Physical layer, arbitration, and signal decoding

| Signal in VCU-MCU matrix | Physical range | Factor / Offset | Source |
|---|---|---|---|
| Requested torque | `−3 200 … 3 353.5 Nm` | `×0.1`, offset `−3 200`, `SNA = 0xFFFF` | [F52·f1] |
| Requested speed | `−32 000 … 33 535 rpm` | `×1`, offset `−32 000` | [F52·f3] |
| Operating mode | `8 bits` | 6 functions + 2 reserved | [F52·f5] |
| VCU life counter | `4 bits` | Count `0–15` | [F52·f25] |

:::anim bus-can-arbitraje "Interactive animation · CAN_H/CAN_L differential levels, collision-free arbitration, and 7 frame fields [F51·s12]"

![Vehicle diagram and its electronic systems connected by bus.](../site/media/wiki/f18/s07_01_los_sistemas_de_control_electronico_en_l.png "Fig. 18.1 · Electronic control systems in the vehicle. [F51·s07] · Confidence A")

![Bus termination with two 120-ohm resistors.](../site/media/wiki/f18/s33_01_resistencia_terminal.png "Fig. 18.2 · CAN bus termination (2 × 120 Ω ≈ 60 Ω). [F51·s33] · Confidence A")

![Start of frame SOF and standard/extended format.](../site/media/wiki/f18/s22_01_1_inicio_de_trama_formato_estandar_y_ext.png "Fig. 18.3 · Start of frame SOF and standard/extended format. [F51·s22] · Confidence A")

![Vehicle CAN network with control nodes.](../site/media/wiki/f18/s11_01_can_controller_area_network_es_el_bus_de.png "Fig. 18.4 · Vehicle CAN network with control nodes. [F51·s11] · Confidence A")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Maximum CAN speed | `1 Mbps` | [F51·s11] |
| Bus termination | `2 × 120 Ω ≈ 60 Ω` | [F51·s33] |
| Sedan wiring harness | `≈ 4 %` mass · `300` connectors · `> 1.6 km` | [F51·s08] |
| MCU temperature (`−13 °C`) | raw code `170` (`×0.1`, offset `−30`) | [F51·s36] |

## Common mistakes

- **Measuring bus resistance with the 12 V battery connected.** It must be measured unpowered; `120 Ω` indicates an open or missing resistor, `60 Ω` indicates proper termination [F51·s33].
- **Confusing higher ID with higher priority.** In CAN the dominant bit (`0`) wins, so the **lower numerical ID** has higher priority [F51·s12].

## Related demo

Open **SimuCANBus** (`../SimuCANBus/dist/index.html`) to inspect live J1939 frames, load a `.dbc` file, and inject faults on the virtual EV bus.
