# 21 · Powertrain testing, diagnostics, and maintenance

> **Didactic summary.** Electric powertrain maintenance combines winding insulation testing with a megohmmeter, verification of power stages and sensors in the controller (MCU), orderly mechanical disassembly, and reducer-differential inspection.

## Key concepts

- **Winding insulation test.** Measured between each phase (`U/V/W`) and chassis using a megohmmeter at rated voltage (`500 V` or `1 000 V` depending on platform) [F59·s01].
- **Three-phase balance.** Resistances between pairs `U-V`, `V-W`, and `W-U` must be virtually identical in milliohms [F59·s08].
- **Controller (MCU) tests.** Verify body/IGBT diodes, DC-link capacitors, auxiliary supply, and resolver reading [F60].
- **Mechanical disassembly.** Requires an appropriate bearing puller, clean sealing surfaces, and calibrated tightening torque [F61].
- **Reducer and differential.** Step down high motor RPM (`10 000–16 000 rpm`) while multiplying torque to the half-shafts [F62].

## Development

### Motor and controller testing procedure

1. De-energize the system (`MSD` + `5–10 min` discharge wait) and disconnect `U/V/W` cables from the inverter [F41·s47] [F59·s05].
2. Measure phase-to-chassis insulation: must meet the standard (`≥ 100 Ω/V`, and typically tens of MΩ on a healthy winding) [F38·s15] [F59·s08].
3. Measure ohmic resistance between phases with a milliohmmeter to rule out shorted turns [F59·s08].
4. In the MCU, check in diode mode the forward drop of the 6 IGBT transistors and absence of a DC-bus short [F60].

:::anim prueba-aislamiento-devanados "Interactive animation · Winding insulation test with megohmmeter and MCU disconnection [F38·s15] [F59·s01]"

![Insulation and winding testing techniques.](../site/media/wiki/f21/s01_01_tecnicas_de_prueba_del_aislamiento_los_d.jpg "Fig. 21.1 · Winding insulation testing techniques. [F59·s01] · Confidence B")

![Insulation testing course contents.](../site/media/wiki/f21/s02_01_contenido_del_curso.jpg "Fig. 21.2 · General outline of insulation testing. [F59·s02] · Confidence B")

![Motor winding structure and principle.](../site/media/wiki/f21/s05_01_estructura_y_principio_de.jpg "Fig. 21.3 · Winding structure and principle. [F59·s05] · Confidence B")

![Electric motor insulation system.](../site/media/wiki/f21/s08_01_sistema_de_aislamiento_del_motor.jpg "Fig. 21.4 · Electric motor insulation system. [F59·s08] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Minimum HV system insulation | `100 Ω/V` | [F38·s15] |
| Phases measured in winding | `3` (`U, V, W`) | [F59·s08] |
| Discharge wait before measuring | `5–10 min` | [F41·s47] |
| Bridge power semiconductors | `6` IGBTs + diodes | [F60] |

## Common mistakes

- **Applying 1 000 V from the megohmmeter with the motor still connected to the MCU.** Irreversibly damages the controller's IGBTs and sensors [F59·s05] [F60].
- **Measuring insulation with a standard multimeter.** A multimeter uses only a few volts and cannot detect leakage that only breaks down under high voltage [F59·s01].

## Related demo

In **BEV Wiring** (`bevWiring`), review the three-phase connections between inverter and motor and check the protection circuit.
