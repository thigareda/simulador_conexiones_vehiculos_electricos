# 24 · Hybrid architectures: PHEV and EREV

> **Didactic summary.** Plug-in hybrids (PHEV) and extended-range electric vehicles (EREV) combine external charging with a combustion engine to eliminate range anxiety, differing in whether the thermal engine can mechanically drive the wheels.

## Key concepts

- **PHEV (*Plug-in Hybrid Electric Vehicle*).** Supports external charging and alternates among pure electric, series, parallel, and battery-charging modes [F1·s09] [F91·s18].
- **EREV (*Extended-Range Electric Vehicle*).** The combustion engine operates **exclusively** as an electric generator; the wheels are always driven by the electric motor [F1·s10] [F92].
- **Typical EREV range.** Around `200 km` in pure electric mode and `≈ 1 000 km` total combined range [F30·s43].
- **Super hybrid system (e.g., BYD DM-i).** Prioritizes electric traction in the city and couples the thermal engine at high speed via a dedicated clutch [F91·s18].

## Development

### PHEV vs. EREV operating modes

| Architecture | External charging? | Thermal engine drives wheels? | Operational advantage | Source |
|---|---|---|---|---|
| **PHEV** | Yes | Yes (in parallel/direct mode) | High efficiency on highways at steady speed | [F1·s09] [F91·s18] |
| **EREV** | Yes | **No** (only generates electricity) | 100 % electric feel and thermal engine at optimal point | [F1·s10] [F92] |

:::anim modos-phev-erev "Interactive animation · Mechanical and electrical flow in PHEV vs EREV modes [F91] [F92] [F1·s10]"

![Diagram of the BYD DM-i super hybrid system.](../site/media/wiki/f24/s18_01_4_1_caso_1_sistema_super_hibrido_byd_dm.png "Fig. 24.1 · Architecture of the BYD DM-i plug-in hybrid system. [F91·s18] · Confidence B")

![Introduction to plug-in hybrid architectures.](../site/media/wiki/f24/s02_01_introduccion.png "Fig. 24.2 · Classification and hybrid power flow. [F91·s02] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| EREV electric / total range | `≈ 200 km` / `≈ 1 000 km` | [F30·s43] |
| PHEV sales in Mexico (2025) | `13 700` units | [F1·s39] |

## Common mistakes

- **Thinking the gasoline engine pushes the wheels on the highway in an EREV.** In a pure EREV there is no mechanical transmission to the axle; all traction is electric [F1·s10] [F92].
- **Operating a PHEV without ever charging it.** Increases fuel consumption compared to a conventional HEV due to the extra battery weight [F91].

## Related demo

In the **Combined Hybrid** (`hybridCombined`) simulator, explore how flows shift among the thermal engine, generator, battery, and traction motor.
