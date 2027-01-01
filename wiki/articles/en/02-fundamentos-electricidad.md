# 2 · Fundamentals of Electricity and Electronics

> **Didactic summary.** This topic explains what each semiconductor in the vehicle does, how current is converted between AC and DC, and what tools are used to protect and measure a high-voltage installation. Without these foundations, neither a schematic can be read nor an intervention justified.

## Key Concepts

- **Diode.** P-N junction that conducts in only one direction, from anode to cathode. Drops 0.7 V in silicon and 0.2 V in germanium. [F2·s04] [F2·n10]
- **LED.** Diode that emits light at about 5 mA; operates between 3 and 20 mA and always uses a current-limiting resistor. [F2·s11]
- **Bipolar transistor (BJT).** A small base current governs a larger one; amplifies and switches. [F2·s15]
- **MOSFET.** Voltage-controlled switch, with gate insulated by an SiO2 layer; switches thousands of times per second. [F2·s17] [F2·s18]
- **IGBT.** Combination of bipolar transistor and MOSFET. In a battery electric vehicle it is the most expensive component after the pack. [F2·s19]
- **Rectification and inversion.** The former converts AC to DC; the latter, DC to AC. [F2·s21]
- **Chopping.** DC→DC conversion; the circuit is called a chopper. [F2·s21]
- **Fuse.** Simplest and most effective short-circuit protection; its element melts under severe overload. [F2·s24]
- **Contactor (high-voltage relay).** Relay that opens or closes by electrical command; labeled K, KA, or KH—the H denotes HV—and its control wire comes from the BMS. [F2·s22] [F2·s23]
- **Megohmmeter.** Insulation tester with L, E, and G terminals; after measuring, the equipment is discharged for 2 to 3 min. [F2·s25] [F2·s29]

## Development

### From diode to IGBT: what switches and at what cost

Everything begins at the P-N junction. The diode conducts from anode to cathode and blocks in reverse; that asymmetry sustains rectification. To test it with a multimeter, use R×100 or R×1K, never R×10K, whose voltage damages the component [F2·s10]. The LED lights up from 5 mA and burns out above 20 mA, hence the limiting resistor: with 5 V and a 1.8 V red LED, the resistor absorbs 3.2 V and 300 Ω allows about 10 mA to pass, an appropriate value [F2·s13].

The BJT solves another function: a small base current controls a large collector current, and it is used to amplify or switch [F2·s15]. The MOSFET adds voltage control and speed; its gate is insulated from the channel by an SiO2 layer, with no electrical contact to source or drain [F2·s18]. The IGBT combines both technologies and gains voltage capability, at the expense of speed.

| Criterion | MOSFET | IGBT | Source |
| --- | --- | --- | --- |
| Switching frequency | above 100 kHz | below 25 kHz | [F2·s20] |
| Input voltage | below 250 V | above 400 V | [F2·s20] |
| Output power | in lower-power cases | in higher-power cases | [F2·s20] |

The table reads as a selection rule: below 250 V with fast switching, MOSFET; above 400 V with high current, IGBT [F2·s20]. Cost follows accordingly: modules are manufactured for 1200 V or 1700 V and from 300 A to 1200 A [F2·n19].

### The four energy conversions

Naming the conversion lets you read the diagram without guessing. If the block receives AC and delivers DC, it is a rectifier; if it receives DC and delivers AC, an inverter. Frequency conversion works AC-to-AC and chopping works DC-to-DC [F2·s21].

| Conversion | Name | Circuit | Source |
| --- | --- | --- | --- |
| AC → DC | Rectification | Rectifier | [F2·s21] |
| DC → AC | Inversion | Inverter | [F2·s21] |
| AC → AC | Frequency conversion | Frequency converter | [F2·s21] |
| DC → DC | Chopping (*chopper*) | Chopper | [F2·s21] |

The table establishes the vocabulary and organizes diagnostics: charging faults and traction faults are searched in different stages because the conversion is different too.

### Protect, measure, and do not touch

The fuse protects the harness first and foremost. Its blade is made of a low-melting-point, high-resistivity alloy such as lead-tin, or a conductor of very small cross-section such as copper or silver; it must not melt in normal service and must melt immediately upon a short circuit [F2·s24]. The relay changes circuit state when excitation reaches the set value [F2·s22]; the contactor is its high-voltage version and the trailing H gives it away [F2·s23].

The megohmmeter is calibrated before use: with the crank at 120 r/min and terminals open in air, the needle reads infinity, and when shorting L and E it reads zero [F2·s26] [F2·s27]. It is used with the equipment disconnected, using separate single-core leads, and nothing is touched before it stops spinning or finishes discharging [F2·s29].

The golden rule fits in one phrase: **orange = high voltage**, and nothing is touched energized. The order is disconnect, wait for capacitor discharge, verify absence of voltage, and only then intervene [F30·s08] [F30·s33]. Before opening a harness, the technician leaves the MSD out and the contactor open, and treats orange as live until the multimeter proves otherwise.

### Gallery and topic diagrams

:::anim igbt-inversor-pwm "Interactive animation · Three-phase IGBT bridge and sinusoidal PWM synthesis [F2·n19]"

![Diagram from slide "I. Diode, light-emitting diode, transistor, MOS transistor, IGBT".](../site/media/wiki/f02/s04_05_anodo.png "Fig. 02.1 · Diagram from slide \"I. Diode, light-emitting diode, transistor, MOS transistor, IGBT\". [F02·s04] · Confidence B")

![Diagram from slide "I. Diode, light-emitting diode, transistor, MOS transistor, IGBT".](../site/media/wiki/f02/s09_14_region_p.png "Fig. 02.2 · Diagram from slide \"I. Diode, light-emitting diode, transistor, MOS transistor, IGBT\". [F02·s09] · Confidence B")

![Diagram from slide "Structural diagram of the N-channel enhancement-mode MOS transistor".](../site/media/wiki/f02/s18_26_aluminio.png "Fig. 02.3 · Diagram from slide \"Structural diagram of the N-channel enhancement-mode MOS transistor\". [F02·s18] · Confidence B")

![Diagram from slide "I. Diode, light-emitting diode, transistor, MOS transistor, IGBT".](../site/media/wiki/f02/s20_28_frecuencia_de_conmutacion_superior_a_100.png "Fig. 02.4 · Diagram from slide \"I. Diode, light-emitting diode, transistor, MOS transistor, IGBT\". [F02·s20] · Confidence B")

## Cited Figures

| Item | Figure | Source |
| --- | --- | --- |
| Silicon diode voltage drop | 0.7 V | [F2·n10] |
| Germanium diode voltage drop | 0.2 V | [F2·n10] |
| LED operating current | 3 to 20 mA | [F2·s11] |
| Red or yellow LED voltage drop | around 2 V | [F2·s12] |
| MOSFET switching frequency | above 100 kHz | [F2·s20] |
| IGBT input voltage | above 400 V | [F2·s20] |
| Power IGBT modules | 1200 V or 1700 V; 300 A to 1200 A | [F2·n19] |
| Megohmmeter rated voltage | 500 V, 1000 V, 2500 V | [F2·s25] |
| Crank speed during calibration | 120 r/min | [F2·s26] |
| Equipment discharge after insulation test | 2 to 3 min | [F2·s29] |
| Cross-section accepted by quick connector | 0.08 to 4 mm² | [F2·s32] |
| Connection time of quick connector | 2 s | [F2·s32] |

## Common Mistakes

- **Measuring a diode on R×10K.** That range damages the component; stay on R×100 or R×1K. [F2·s10]
- **Powering an LED without a resistor.** Current spikes and the diode burns out. [F2·s11]
- **Choosing a MOSFET for 400 V.** Above that voltage, an IGBT is appropriate. [F2·s20]
- **Measuring insulation with equipment energized.** Measure with both equipment and line disconnected. [F2·s29]
- **Touching the terminals right after finishing.** The equipment retains charge and you must wait for discharge. [F2·s29]
- **Confusing a regular relay with an HV relay.** The H in the KH designation indicates high voltage. [F2·s23]

## Related Demo

In the BEV physical wiring simulator, the student traces the orange harness from the pack to the inverter and locates the fuse and contactor protecting the line. Then they identify the designation printed on each relay and check with the multimeter, in diode mode, the conduction direction of a diode in the harness. The final test is safety: open the MSD, attempt to energize, and confirm the contactor does not close. Only then do they proceed to measure insulation with the megohmmeter.
