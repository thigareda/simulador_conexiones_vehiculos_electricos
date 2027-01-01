# 6 · BMS — Battery Management System

> **Didactic summary.** The BMS turns a set of cells into a governable component: it measures, estimates, protects, balances, and communicates. For an electromobility technician, it is the point where it is decided whether the pack delivers the promised range and whether a weak cell is detected in time.

## Key Concepts

- **BMS.** Monitors voltage, current, temperature, and SOC; protects, equalizes, and controls pack charging and discharging [F35·s03].
- **BCU.** Control module that sets the strategy, estimates SOC, and speaks CAN with the vehicle [F35·s05].
- **AFE.** Chip dedicated to per-cell voltage reading; it is the industry standard [F35·s13].
- **Shunt.** 0.1 mΩ resistor that measures current via the I·R voltage drop [F35·s18].
- **NTC.** Thermistor in a voltage divider, bonded to the point being monitored [F35·s21].
- **Coulomb counting.** Integration of current over time to count ampere-hours [F36·s53].
- **OCV.** Open-circuit voltage; corrects the estimate when the pack is at rest [F35·s39].
- **Three clocks.** Milliseconds to protect, seconds to control, hours to estimate [F36·s03].

## Development

### Three modules and ten functions

A pack is governed by three modules: sensing, which reports over SPI from the cell or module front-end; control, the BCU that sets the strategy and speaks CAN; and the equalization source [F35·s05]. Inside the pack, SPI is spoken; toward the vehicle, CAN. That boundary changes diagnostics.

Ten functions sit on top of that architecture: parameter detection, state estimation—SOC, SOH, SOF, SOE, and SOS—charge control, thermal management, equalization, online diagnostics, safety and alarm, network communication, memory, and electromagnetic compatibility [F35·s06]. Each decides at its own timescale: protect in milliseconds, control in seconds, estimate in minutes or hours.

### How it measures: voltage, current, and temperature

Per-cell voltage supports four approaches: per-cell ADC, accurate and expensive; common mode, cheap with growing error; differential with relays, accurate but requires a large board; and AFE, the industry standard [F35·s13].

| Quantity | Method | Characterizing data | Source |
| --- | --- | --- | --- |
| Voltage | Per-cell ADC | Accurate, but costly | [F35·s13] |
| Voltage | Common mode | Cheap, with growing error | [F35·s13] |
| Voltage | Differential with relays | Accurate, requires large board | [F35·s13] |
| Voltage | AFE | Industry standard | [F35·s17] |
| Current | Shunt | 0.1 mΩ; at 100 A yields 10 mV and 1 W | [F35·s18] |
| Current | Hall sensor | Isolated, lossless, more expensive | [F35·s20] |
| Temperature | NTC in divider | 5 V and 1 kΩ: 25 °C yields 2.5 V | [F35·s21] |

Current is measured by voltage drop across a shunt or with a Hall sensor [F35·s18]. A 0.1 mΩ shunt at 100 A produces 10 mV and dissipates 1 W: small signal and heat that must be evacuated [F35·s19]. The Hall sensor isolates and wastes no power, but costs more [F35·s20]. Temperature is taken with an NTC in a divider, with a DS18B20, or with an integrated chip [F35·s22].

### Estimating SOC: not measured, calculated

SOC is not measured: it is estimated by OCV, internal resistance, ampere-hours, charging voltage, Kalman filtering, or neural and fuzzy networks [F35·s39]. In practice they are combined: ampere-hours as the base, OCV to correct at rest, and Kalman to fuse model and measurement [F35·s44]. Coulomb counting is straightforward arithmetic: a 100 Ah pack delivering 20 A for 0.5 h loses 10 Ah, i.e., 10% SOC [F36·s53].

Its limit is drift: current has offset and time integrates continuously, which is why OCV corrects it [F35·s44].

### Balancing, protection, and the three timescales

Cells differ in capacity, voltage, internal resistance, and SOC; the difference begins at the factory and is amplified by temperature and position in the pack [F35·s29]. The weakest cell limits charging and discharging, so the pack delivers less than the sum [F35·s32]. Passive equalization dissipates excess energy in a resistor and active equalization transfers energy using capacitors, inductors, or DC-DC converters [F35·s34]; in production passive dominates, while active is reserved for repair and high-end vehicles [F35·s41].

The Prius uses fourteen voltage points with two modules per point, three temperature sensors, and one current sensor on the positive cable [F35·s25]. There is no sensor per cell: it measures per module and infers [F35·s25].

The three clocks order operation:

| Clock | Decision | If it fails | Source |
| --- | --- | --- | --- |
| Milliseconds | Protection | Contactor opens | [F36·s03] |
| Seconds | Control | Derating or cutoff | [F36·s03] |
| Hours | Estimation | Range error | [F36·s03] |

### Gallery and topic diagrams

:::anim soc-fuga-termica-bms "Interactive simulation · BMS electrothermal model, C-rate, and R×10 thermal fault [Anexo D.1]"

![Diagram from slide "I. Composition and operating logic of the battery management system".](../site/media/wiki/f06/s04_06_senal_de_control.png "Fig. 06.1 · Diagram from slide \"I. Composition and operating logic of the battery management system\". [F35·s04] · Confidence B")

![Diagram from slide "Active equalization circuit case 1 — Capacitor - adjacent type".](../site/media/wiki/f06/s36_27_condensador_c1_portador_de_energia.png "Fig. 06.2 · Diagram from slide \"Active equalization circuit case 1 — Capacitor - adjacent type\". [F35·s36] · Confidence B")

![Diagram from slide "I. Composition and operating logic of the battery management system".](../site/media/wiki/f06/s05_07_adaptador_de_alimentacion.png "Fig. 06.3 · Diagram from slide \"I. Composition and operating logic of the battery management system\". [F35·s05] · Confidence B")

![Diagram from slide "4.2 Active equalization".](../site/media/wiki/f06/s35_26_4_2_ecualizacion_activa.png "Fig. 06.4 · Diagram from slide \"4.2 Active equalization\". [F35·s35] · Confidence B")

## Cited Figures

| Item | Figure | Source |
| --- | --- | --- |
| Shunt resistance | 0.1 mΩ | [F35·s18] |
| Shunt drop and dissipation at 100 A | 10 mV and 1 W | [F35·s19] |
| NTC divider voltage at 25 °C | 2.5 V (5 V, 1 kΩ) | [F35·s21] |
| NTC divider voltage with 800 Ω | 2.22 V | [F35·s22] |
| Prius temperature sensors | 3 | [F35·s25] |
| Example coulomb counting | 100 Ah, 20 A, 0.5 h → 10 Ah → 10% | [F36·s53] |

## Common Mistakes

- **Confusing the BMS with a fuse or the charger.** It governs the entire pack: it measures, estimates, protects, and equalizes [F35·s03].
- **Assuming one sensor per cell.** The Prius measures per module with fourteen voltage points [F35·s25].
- **Saying SOC is measured.** It is estimated; it is best to combine ampere-hours, OCV, and Kalman [F35·s39].
- **Applying the wrong timescale.** Correcting SOC in milliseconds or opening the contactor for 10 mV is a clock error [F36·s03].
- **Believing active equalization is the norm.** In production, passive dominates [F35·s41].

## Related Demo

In the Battery Design Lab, the student configures the pack and follows BMS telemetry to verify the ten functions. First they read per-cell voltage and current, identifying which measurement method each reading represents and why a 0.1 mΩ shunt outputs such a small signal. Then they force an imbalance, activate equalization, and check whether the pack recovers usable capacity or only dissipates energy. Finally they track SOC during a discharge and contrast coulomb counting with OCV correction. The final check is timescale: which event was resolved in milliseconds, which in seconds, and which in hours.
