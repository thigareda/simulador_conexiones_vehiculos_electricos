# 14 · VCU, Energy Management, and Operating Modes

> **Didactic summary.** The Vehicle Control Unit (VCU) is the top-level brain of the NEV: it interprets driver inputs, arbitrates torque to the MCU, governs operating modes, and coordinates energy recovery with ASIL-D functional safety.

## Key Concepts

- **VCU (*Vehicle Control Unit*).** Master controller coordinating BMS, MCU, OBC, PDU, and climate control over the CAN bus [F72·s06].
- **Functional safety.** Designed under **ISO 26262 · ASIL-D** [F72·s29].
- **Response time.** Typical reaction cycle of `50 ms` to commands and faults [F72·s30].
- ***Limp home* (emergency) mode.** Limits speed to `20–50 km/h` upon non-critical faults so the vehicle can reach a workshop [F72·s30].
- **Braking energy recovery.** Contributes up to `30%` recovery and `15–20%` improvement in combined range [F72·s30].
- **EV mode threshold.** Requires `SOC > 20–25%` to operate in full electric traction [F73·s13].

## Development

### VCU architecture and functions

The VCU receives signals from the accelerator pedal (dual redundant tracks), brake pedal, gear selector (`P/R/N/D`), BMS state, and wheel speeds. From these it computes requested torque (`VCU_MCU`, every `20 ms`) and enables the high-voltage contactors [F72·s06] [F52·Sheet1]. Control software in a modern vehicle exceeds `200 million` lines of code [F72·s30].

:::anim arbitraje-vcu-modos "Interactive animation · Torque arbitration in VCU (ASIL-D, 50 ms) and operating modes [F72·s29] [F72·s30]"

![Diagram of VCU architecture and the subsystems it coordinates.](../site/media/wiki/f14/s06_01_arquitectura.jpg "Fig. 14.1 · Diagram of VCU architecture and the subsystems it coordinates. [F72·s06] · Confidence A")

![Diagram of the battery system with modules, BMS, OBC, and PTC.](../site/media/wiki/f14/s08_04_sistema_de_bateria.jpg "Fig. 14.2 · Diagram of the battery system with modules, BMS, OBC, and PTC. [F73·s08] · Confidence A")

### Operating modes and energy management

| Mode / State | Main condition | VCU action | Source |
|---|---|---|---|
| **Start / Ready** | HVIL closed, insulation OK, brake pressed | Commands precharge sequence to BMS/PDU | [F73·s09] |
| **Normal traction** | `SOC > 20–25%`, `T_bat ≤ 45 °C` | Delivers 100% of mapped torque | [F73·s13] |
| **Regenerative braking** | `SOC < 80%`, `v ≥ 5 km/h` | Reverses MCU torque to recharge battery | [F72·s30] |
| **Limp home** | Moderate sensor fault or derating | Limits power and speed to `20–50 km/h` | [F72·s30] |

![Diagram of interaction between the battery pack, HV control, and loads.](../site/media/wiki/f14/s09_01_controladores.jpg "Fig. 14.3 · Interaction between battery pack, high-voltage control, and loads. [F73·s09] · Confidence A")

![Diagram of the vehicle CAN network with control nodes.](../site/media/wiki/f14/s22_01_red_del_vehiculo_bus_can.jpg "Fig. 14.4 · Vehicle CAN network with control nodes and data bus. [F72·s22] · Confidence A")

## Cited Figures

| Item | Figure | Source |
|---|---|---|
| VCU functional safety | `ISO 26262 · ASIL-D` | [F72·s29] |
| VCU response time | `50 ms` | [F72·s30] |
| Speed in *limp home* mode | `20–50 km/h` | [F72·s30] |
| Braking energy recovery | up to `30%` | [F72·s30] |
| Combined range improvement | `15–20%` | [F72·s30] |
| SOC threshold for EV mode | `> 20–25%` | [F73·s13] |

## Common Mistakes

- **Confusing VCU with BMS.** The BMS protects and estimates cell state; the VCU decides torque, gear, and overall energy strategy [F72·s06].
- **Attributing lack of regeneration to a motor fault.** When `SOC > 80%` or `v < 5 km/h`, the VCU intentionally cancels regeneration [Anexo D.3].

## Related Demo

In the **Range** (`autonomy`) simulator, test the NEDC, WLTC, and CLTC cycles while observing how net consumption changes when you enable or disable regenerative braking.
