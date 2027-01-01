# 5 · Power Battery

> **Didactic summary.** A battery does not store electricity: it sustains a reversible chemical reaction [F31·s04]. That is why energy depends on chemistry, power on electrode area, and degradation occurs even when the battery is not used; confusing those levels produces poorly sized packs.

## Key Concepts

- **Cell.** Minimum electrochemical unit with electrodes, separator, electrolyte, and casing; in lithium-ion it is around 3.7 V nominal [F31·s29].
- **Capacity (Ah).** Available charge: current times time [F31·s15].
- **Energy (kWh).** Capacity multiplied by nominal voltage; it is a different quantity, not a synonym [F31·s15].
- **C-rate.** Current divided by nominal capacity; its unit is 1/hour and it corresponds to "full batteries per hour" [F31·s19].
- **Intensive C-rate.** Does not change when grouping cells: the pack's rate is that of its cell [F31·s22].
- **Thermal runaway.** A cell generating heat faster than it can dissipate it [F31·s27].
- **Thermal propagation.** Spread of that runaway to neighboring cells [F31·s27].
- **Cycle life.** Allowable cycles, a figure that only means something together with depth of discharge [F31·s26].

## Development

### Capacity is not energy, and C-rate orders the rest

One hundred ampere-hours at 355 V equals 35.5 kWh; the same 100 Ah at 12 V equals 1.2 kWh [F31·s15]. Capacity does not tell you how much energy is present: it tells you how much charge circulates. Specific energy translates that into weight: 60 kWh at 150 Wh/kg weighs about 400 kg, and at 40 Wh/kg, as in lead-acid, about 1,500 kg [F31·s16]. The Ragone trade-off adds that energy and power compete with each other; the practical way out is combining a high-energy battery with a high-power supercapacitor [F31·s17].

C-rate turns current into a comparable regime: `I = C-rate × Cn`, `t = 1 ÷ C-rate` [F31·s19].

| C-rate | Theoretical time | Source |
| --- | --- | --- |
| 0.5C | 2 h | [F31·s19] |
| 1C | 1 h | [F31·s19] |
| 2C | 30 min | [F31·s19] |
| 6C | 10 min | [F31·s19] |

Raising the rate exacts four penalties: heat per ampere-hour grows with C-rate, terminal voltage drops according to `Vt = Voc − I·Rint`, usable capacity falls due to the Peukert effect—strong in lead-acid, with an exponent of 1.2 to 1.4, and nearly negligible in lithium, 1.0 to 1.05—and ions that fail to intercalate in time form dendrites [F31·s20]. In the example run, doubling C-rate gives double current, double voltage drop, four times the instantaneous heat, and double heating; it is never "just half the time" [F31·s24].

### From cell to pack: the 95S2P of exercise 9b

Series increases voltage without touching capacity; parallel increases capacity and allowable current in the same proportion, so C-rate does not move [F31·s22]. That is why parallel is assembled first and series second: the BMS monitors each branch and an open cell does not cut off the entire pack [F31·s33].

| Level | What it adds | Source |
| --- | --- | --- |
| Cell | Chemistry | [F31·s29] |
| Module | Voltage and handling | [F31·s29] |
| Pack | Safety and cooling | [F31·s29] |
| System | Management and vehicle communication | [F31·s29] |

The exercise requests 350 V and 50 Ah using 3.7 V, 25 Ah cells. Series count always rounds up: 350 divided by 3.7 gives 94.6, i.e., 95 cells; parallel gives 2. The result is 95S2P, 190 cells, 351.5 V, and 50 Ah [F31·s34].

### Four chemistries, four personalities

The four lithium cathodes are distinguished by crystal structure, voltage, and real capacity: olivine LFP, 3.2 V and 165 mAh/g; spinel LMO, 3 to 4 V and 90 to 120 mAh/g; layered LCO, 3.7 V and 140 mAh/g; layered NCM/NCA, 3.7 V and over 250 mAh/g [F31·s43] [F31·s44]. Personality follows structure: LFP is very safe, inexpensive, and long-lived, though low in energy per kilogram; LMO degrades; LCO has excellent electrochemistry but is expensive and less safe; and NCM/NCA offers maximum energy and power in exchange for lower safety and cobalt dependence [F31·s43] [F31·s44]. The nickel race, from 3:3:3 to 8:1:1, gains energy and loses thermal stability, placing higher demands on the BMS [F31·s43].

Safety hinges on propagation: it is triggered by overcharge, internal short circuit, collision, or external heat, and contained with BMS, separators, thermal barriers, and stable chemistry [F31·s27]. Twelve tests across four categories—electrical abuse, thermal environment, mechanical stress, and environmental adaptation—define whether the pack is acceptable [F31·s11]. Lithium aging depends more on temperature than on cycle count, hence mandatory thermal management [F31·s49].

Ultimately the duty cycle governs: urban passenger cars call for LFP, long-range sedans for NCM/NCA, hybrids for NiMH or small lithium, buses for LFP, long-haul trucks for fuel cells, and starting batteries for lead-acid [F31·s65]. The question that orders everything is whether you need energy, power, or life [F31·s65].

### Gallery and topic diagrams

:::anim estructura-celda-pack-blade "Interactive animation · Li⁺ reaction in cell and CTM (40%) vs Blade CTP (60%) structure [F31·s04] [F31·s64]"

![Diagram from slide "I. Overview of the power battery".](../site/media/wiki/f05/s06_09_bateria_quimica.png "Fig. 05.1 · Diagram from slide \"I. Overview of the power battery\". [F32·s06] · Confidence B")

![Diagram from slide "II. Structure types and grouping technology".](../site/media/wiki/f05/s39_27_n_unidades.png "Fig. 05.2 · Diagram from slide \"II. Structure types and grouping technology\". [F32·s39] · Confidence B")

![Diagram from slide "II. Structure types and grouping technology".](../site/media/wiki/f05/s35_21_paquete_de_bateria.png "Fig. 05.3 · Diagram from slide \"II. Structure types and grouping technology\". [F32·s35] · Confidence B")

![Diagram from slide "V. Lithium-ion battery".](../site/media/wiki/f05/s57_37_esquema_del_proceso_de_carga.png "Fig. 05.4 · Diagram from slide \"V. Lithium-ion battery\". [F32·s57] · Confidence B")

## Cited Figures

| Item | Figure | Source |
| --- | --- | --- |
| Energy of 100 Ah at 355 V | 35.5 kWh | [F31·s15] |
| Energy of 100 Ah at 12 V | 1.2 kWh | [F31·s15] |
| Weight of 60 kWh at 150 Wh/kg | about 400 kg | [F31·s16] |
| Cells in the 95S2P pack | 190 | [F31·s34] |
| Voltage of the 95S2P pack | 351.5 V | [F31·s34] |
| 18650 cells in an 85 kWh Model S | 7,104 | [F31·s31] |
| NiMH self-discharge | 20%/month | [F31·s40] |

## Common Mistakes

- **Confusing Ah with kWh.** The same capacity yields 35.5 kWh at 355 V and 1.2 kWh at 12 V [F31·s15].
- **Believing parallel lowers the C-rate.** It is intensive: capacity and allowable current grow together and the rate does not change [F31·s22].
- **Quoting cycle life without DOD.** 400 cycles at 100% can be the same battery as 1,000 at 50% [F31·s26].
- **Rounding series count down.** 94.6 becomes 95; with 94 you do not reach the requested voltage [F31·s34].
- **Choosing by spec sheet rather than duty cycle.** Technology is decided by usage, not by the highest number in the catalog [F31·s65].

## Related Demo

In the Battery Design Lab, the complete path is traversed. First, capacity, nominal voltage, internal resistance, and maximum C-rate are loaded, and Ns and Np are calculated for a given setpoint: 95 in series and 2 in parallel must result, with the pack at 351.5 V and 50 Ah [F31·s34]. Then the electrothermal model runs, updating SOC, temperature, and terminal voltage step by step with `I²·Rint` losses and ambient cooling [F31·s24]. The verification is twofold: doubling the C-rate must show double current, double voltage drop, and four times the instantaneous heat [F31·s24], and minimum-voltage cutoff must arrive earlier than the theoretical time when internal resistance is high.
