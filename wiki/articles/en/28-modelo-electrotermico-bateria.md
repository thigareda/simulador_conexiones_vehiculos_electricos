# 28 · Battery electrothermal engine, parameters, and cases V1–V7

> **Didactic summary.** This article documents the 6-state electrothermal model of the Battery Lab (`batteryLab`): degradation laws, *derating* limits, 9-chemistry database, cell catalog, auxiliary loads, and the 7 validation cases `V1–V7`.

## Key concepts

- **6-state model.** Current `I(t) = P_bat / max(V_t, 1.0)`, voltage `V_t = V_oc(SOC) − I·R_int`, `SOC(t+dt)`, Joule heat `Q = I²·R_int·dt`, temperature `dT/dt`, and Peukert's law [Anexo D.1].
- **Quadruple heat when doubling C-rate.** Since `Q = I²·R_int·dt`, doubling current quadruples heat generation [Anexo D.1].
- **Thermal limits (*derating*).** `≤ 45 °C`: 100 % power; `45–55 °C`: drops to 30 %; `55–60 °C`: drops to 0 %; `≥ 60 °C`: protection cutoff [Anexo D.3].
- **Cold charging.** `T ≤ 0 °C` limits charging to `≤ 0.3C` to prevent *lithium plating* [Anexo D.3].
- **Regeneration by SOC and speed.** `SOC > 80 %` canceled; `70–80 %` modulated; `v < 5 km/h` zero [Anexo D.3].

## Development

### Live simulation of the electrothermal model

:::anim soc-fuga-termica-bms "Interactive simulation · BMS electrothermal model, C-rate, and R×10 thermal fault (case V6) [Anexo D.1] [Anexo D.9]"

### The 7 validation cases (`V1–V7`)

| Case | What it verifies | Expected result | Source |
|---|---|---|---|
| **V1 · Urban BEV 40 kWh** | Configuration | `125S1P → 400 V, 100 Ah, 300 kg, 133 Wh/kg, 80 kW at 2C` | [Anexo D.9] |
| **V2 · C-rates** | Heat and voltage | `0.5C/1C/2C → 394/388/376 V` and `+9/+18/+36 K` | [Anexo D.9] |
| **V3 · Auxiliaries** | Range | `400 → 353 km` with A/C (`−12 %`) → `305 km` with PTC (`−24 %`) | [Anexo D.9] |
| **V4 · Cold cranking** | `R_int(T)` | `5 → 7.5 → 9.5 mΩ` and `10.5 → 9.75 → 9.15 V` at `300 A` | [Anexo D.9] |
| **V5 · Self-discharge** | Rest | LFP `12 %` at 6 months (`25 °C`) and `24 %` (`35 °C`) | [Anexo D.9] |
| **V6 · `R × 10` cell** | Thermal fault | `225 W` in faulted cell vs `22.5 W`; invisible in pack voltage | [Anexo D.9] |
| **V7 · Braking** | Regeneration | `142 kJ ≈ 0.039 kWh` in `≈ 3 s` at `0.8C (48 kW)` | [Anexo D.9] |

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Protection thermal cutoff | `T ≥ 60 °C` | [Anexo D.3] |
| Useful SOC window | `10–90 %` | [F31·s25] |
| LFP / NCM energy density | `100–180` / `150–250 Wh/kg` | [Anexo D.5] |
| Parasitic load of `50 mA` | `1.2 Ah/day` (`36 Ah/month`) | [Anexo D.7] |

## Common mistakes

- **Comparing supercapacitors in kWh/kg.** Their actual specific energy is `5–10 Wh/kg` (not kWh/kg), although their power density reaches `5 000–10 000 W/kg` [Anexo D.5].

## Related demo

Open the **Battery Lab** (`batteryLab`) to reproduce any of the 7 cases `V1–V7` and inject faults across 4 levels.
