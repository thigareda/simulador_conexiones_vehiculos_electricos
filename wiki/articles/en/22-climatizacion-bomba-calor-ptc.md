# 22 · Climate control with heat pump and PTC

> **Didactic summary.** Without waste heat from an internal combustion engine, heating the cabin in winter draws energy directly from the battery: a PTC heater (`3–6 kW`) cuts range by up to `24 %`, whereas a heat pump (`COP 2.8–3.5`) cuts that consumption in half.

## Key concepts

- **PTC heating.** Positive temperature coefficient ceramic resistor (`3–6 kW`), simple but with a maximum efficiency of `1:1` (`COP ≈ 1`) [Anexo D.7].
- **Automotive heat pump.** Reversible refrigeration cycle (`1.5–3 kW` electrical) with a coefficient of performance `COP 2.8–3.5` [Anexo D.7] [F81·s07].
- **Range impact (case V3).** From `400 km` baseline it drops to `353 km` with A/C (`−12 %`) and to `305 km` with PTC (`−24 %`) [Anexo D.9].
- **HV electric compressor.** Powered from the high-voltage bus (PDU) with its own inverter [F81·s09].
- **Thermal integration.** Recovers heat from motor, inverter, and battery to assist the heat pump in cold weather [F81·s33].

## Development

### PTC vs. Heat Pump comparison

| Technology | Electrical power | Typical COP | Range impact (V3) | Source |
|---|---|---|---|---|
| Air conditioning (summer) | `3–6 kW` | — | `−12 %` (`400 → 353 km`) | [Anexo D.7] [Anexo D.9] |
| PTC heating (winter) | `3–6 kW` | `≈ 1.0` | `−24 %` (`400 → 305 km`) | [Anexo D.7] [Anexo D.9] |
| Heat pump (winter) | `1.5–3 kW` | `2.8–3.5` | Lower winter loss | [Anexo D.7] [F81·s07] |

:::anim bomba-calor-hvac "Interactive animation · Reversible heat pump cycle, A/C, and PTC heating [F81·s07] [Anexo D.7]"

![Electrical diagram of the heat pump system with sensors and actuators.](../site/media/wiki/f22/s09_01_02_sistema_de_bomba_de_calor_componentes.jpg "Fig. 22.1 · Electrical diagram of the heat pump system with sensors and actuators. [F81·s09] · Confidence A")

![Climate control circuit diagram overlaid on the vehicle silhouette.](../site/media/wiki/f22/s33_05_conclusiones.jpg "Fig. 22.2 · Integrated climate control circuit in the vehicle. [F81·s33] · Confidence A")

![Heating system diagram with pump and diffusers.](../site/media/wiki/f22/s11_05_02_sistema_de.jpg "Fig. 22.3 · Heating system with pump and diffusers. [F81·s11] · Confidence A")

![Functional diagram of the heat pump cycle.](../site/media/wiki/f22/s07_03_02_sistema_de_bomba_de_calor_principio_d.jpg "Fig. 22.4 · Functional principle of the heat pump cycle. [F81·s07] · Confidence A")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| PTC heating | `3–6 kW` | [Anexo D.7] |
| Heat pump | `1.5–3 kW` (`COP 2.8–3.5`) | [Anexo D.7] |
| Range loss A/C / PTC (V3) | `−12 %` / `−24 %` | [Anexo D.9] |
| Typical duty cycle in summer/winter | `40–80 %` / `30–70 %` | [Anexo D.7] |

## Common mistakes

- **Using conductive PAG oil in the HV electric compressor.** Dielectric POE oil must be used; PAG lowers compressor stator insulation and triggers an HV fault [F81].
- **Assuming the heat pump completely eliminates the PTC.** At extreme sub-zero temperatures, it is usually briefly assisted by a PTC heater [F81·s07].

## Related demo

In the **Range** (`autonomy`) simulator, enable the climate control auxiliary loads and compare consumption in Wh/km against driving without climate control.
