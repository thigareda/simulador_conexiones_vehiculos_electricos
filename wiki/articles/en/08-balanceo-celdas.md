# 8 · Cell Balancing

> **Didactic summary.** Balancing corrects the charge difference between series groups so that the pack is not limited by the weakest group. For an electromobility technician, it is a twofold task: knowing how many balancing branches a pack must have and distinguishing a depleted cell from a fault in the balancing circuit itself.

## Key Concepts

- **Series group (S).** Set of cells connected one after another that sum voltage; it is the unit the BMS measures and equalizes. [F40·s01]
- **Parallel (P).** Cells joined to the same node that share current and self-equalize. [F40·s01]
- **S rule.** The number of balancing resistors equals the number of series groups, regardless of parallel count. [F40·s01]
- **Passive balancing.** Dissipates excess energy from the highest-charged group as heat; it can only discharge. [F40·s02]
- **Active balancing.** Transfers energy between groups via converters; more efficient and more expensive. [F40·s02]
- **Balancing resistor.** Element that limits the discharge current of a branch during the equalization window. [F40·s01]
- **AFE.** Analog front-end acquisition circuit that delivers each group's voltage to the BMS. [F40·s02]
- **ΔV.** Difference between the highest and lowest group; indicates whether balancing is acting. [F40·s02]

## Development

### The S rule versus the temptation to multiply

The resistor is installed per series group, not per cell. Cells in parallel share a node and self-equalize, so one resistor per parallel cell adds nothing to the result. Hence the rule that governs the count: number of resistors equals number of series groups S [F40·s01].

Two cases confirm this. The Wuling Hongguang MINI EV, with a 26S1P ternary pack at 96 V nominal, carries 26 passive balancing resistors [F40·s01]. The Audi e-tron module is 3S4P at 11.1 V, and the pack chains 36 modules in series: three resistors per module yield 108 in total [F40·s02]. The contrast shows why the rule is written in terms of S and not total cell count.

| Case | Configuration | Series groups | Resistors | Source |
| --- | --- | --- | --- | --- |
| Wuling Hongguang MINI EV | 26S1P · 96 V nominal | 26 | 26 | [F40·s01] |
| Audi e-tron module | 3S4P · 11.1 V | 3 | 3 | [F40·s02] |
| Full Audi e-tron pack | 36 modules in series | 108 | 108 | [F40·s02] |

### Two ways to equalize: passive and active

Passive balancing turns excess into heat: its efficiency is 0%, it works with 50–200 mA, and it takes hours to equalize 1 Ah (about 21 h at 47 mA) [F40·s02]. Active balancing moves energy between groups, reaches 80–90% efficiency, operates at 1–10 A, and resolves in minutes [F40·s02]; in exchange, it costs 3 to 10 times more [F40·s02].

Most production automobiles use passive balancing; the integrated capacity test and repair machine uses active [F40·n02]. With 108 groups, 108 active converters would be needed, whereas passive, by only discharging, cannot inject energy into a cell: it is fail-safe by design [F40·s02]. The corpus graph already separated both procedures [F35·s34] [F35·s35].

| Criterion | Passive | Active | Source |
| --- | --- | --- | --- |
| Efficiency | 0% | 80–90% | [F40·s02] |
| Typical current | 50–200 mA | 1–10 A | [F40·s02] |
| Time to equalize 1 Ah | hours | minutes | [F40·s02] |
| Cost | low | 3–10× higher | [F40·s02] |
| Typical use | production cars | test equipment, premium, large packs | [F40·s02] |

The heat math is P = I²·R. With 100 mA across 68 Ω, that is 0.68 W per branch; with 108 branches active at once, that is approximately 73 W heating the pack, which has no dedicated ventilation [F40·s02]. That heat explains why passive remains in production cars.

### Before balancing: signal acquisition

The BMS does not decide blindly. It follows a fixed chain: series groups, multiplexer, AFE, galvanic isolation, and MCU [F40·s02]. One AFE covers 12 to 16 groups and several are daisy-chained; required accuracy is ±1–2 mV, sampling runs at 1 to 10 Hz per channel, and isolation exceeds 2.5 kV between high and low voltage [F40·s02].

Accuracy matters because in LFP the plateau is flat: 10% SOC fits within 10–20 mV, so a 5 mV error can hide a real imbalance or invent a nonexistent one [F40·s02]. Balancing diagnostics rely on ΔV and four typical faults: open resistor, shorted MOS, dead measurement channel, and depleted cell [F40·s02]. The field protocol fits in 10 minutes: charge to 100%, leave plugged in for 12 h, and re-measure. If ΔV remains high, balancing is not acting; if one group dropped on its own, there is a shorted branch [F40·s02].

### Gallery and topic diagrams

:::anim balanceo-pasivo-activo "Interactive animation · Passive balancing (Joule dissipation) vs active (charge transfer) [F41·s11]"

![Diagram from slide "2. BMS signal acquisition and balancing".](../site/media/wiki/f08/s01_01_2_adquisicion_de_senales_y_balanceo_del.png "Fig. 08.1 · Diagram from slide \"2. BMS signal acquisition and balancing\". [F40·s01] · Confidence B")

![Photograph from slide "2. BMS signal acquisition and balancing".](../site/media/wiki/f08/s02_04_2_adquisicion_de_senales_y_balanceo_del.jpg "Fig. 08.2 · Photograph from slide \"2. BMS signal acquisition and balancing\". [F40·s02] · Confidence B")

## Cited Figures

| Item | Figure | Source |
| --- | --- | --- |
| Resistors in a 26S1P pack (Wuling) | 26 | [F40·s01] |
| Nominal voltage of Wuling pack | 96 V | [F40·s01] |
| Series modules in Audi e-tron pack | 36 | [F40·s02] |
| Total resistors in Audi pack (3 per module) | 108 | [F40·s02] |
| Passive balancing current | 50–200 mA | [F40·s02] |
| Active balancing current | 1–10 A | [F40·s02] |
| Active balancing efficiency | 80–90% | [F40·s02] |
| Heat in a 68 Ω branch at 100 mA | 0.68 W | [F40·s02] |
| Heat with 108 active branches | ≈ 73 W | [F40·s02] |
| Diagnostic window | 10 min inspection and 12 h plugged in | [F40·s02] |

## Common Mistakes

- **Counting resistors as cells.** The resistor goes per series group; parallel cells self-equalize. [F40·s01]
- **Expecting passive balancing to raise the low cell.** Passive only discharges: it lowers the high group toward the low one, never charges the low one. [F40·s02]
- **Declaring balancing good without a window or ΔV log.** Without before-and-after measurement there is no evidence it acted. [F40·s02]
- **Ignoring passive heat.** With 108 active branches the pack dissipates 73 W with no dedicated ventilation. [F40·s02]
- **Confusing a depleted cell with a dead channel.** A branch that heats up without correcting ΔV is not the same as a stuck value or 0 V in diagnostics. [F40·s02]

## Related Demo

In the Battery Design Lab, the student configures the pack with 26 series groups and one parallel (26S1P) [F40·s01] and observes how many balancing branches the model reports; then they repeat with 36 modules of 3S4P [F40·s02] and verify the total reaches 108 [F40·s02], without multiplying by parallel count. With the pack charged, they enable the passive balancing window, record ΔV before and after, and measure temperature to contrast the calculated heat with P = I²·R. Finally they switch to active balancing and compare equalization time with passive. The BMS response must show the acquisition chain and warn when a channel outputs a fixed value or 0 V: dead measurement, not depleted cell.
