# 13 · Cooling, Maintenance, and Battery Pack Disassembly

> **Didactic summary.** The service life and safety of the battery pack depend on keeping the cells within their thermal window via air, liquid, or direct refrigerant cooling, and performing disassembly and reassembly with controlled insulation, discharge, and tightening sequence.

## Key Concepts

- **Pack thermal management.** Prevents accelerated degradation (calendar loss doubles every `+10 °C`) and prevents thermal propagation [F44·s08] [Anexo D.2].
- **Cold plate (serpentine).** Aluminum heat exchanger beneath the modules through which a water-glycol mixture circulates to extract Joule heat (`Q = I² · R_int`) [F44·s09] [Anexo D.1].
- **Chiller and 3-way valve.** Couples the battery loop to the A/C loop during fast charging or to the PTC heater in winter [F44·s14].
- **Thermal conductance (`UA`).** Air cooling `20–60 W/K`; liquid cooling `80–300 W/K` [Anexo D.4].
- **Leak-tightness inspection.** Every reassembled pack must pass a sealing test (`IP67`) before returning to the vehicle [F45] [F48].
- **Disassembly order.** High-voltage shutdown (MSD + `5–10 min` wait), disconnection of low-voltage/CAN harnesses, and cross-pattern bolt removal [F45] [F41·s47].

## Development

### Cooling architectures

| Method | Fluid | Typical conductance (`UA`) | Main application | Source |
|---|---|---|---|---|
| Forced air | Cabin/ambient air | `20–60 W/K` | Light vehicles and LSEVs | [F44·s09] |
| Indirect liquid | Water-glycol in cold plate | `80–300 W/K` | Passenger BEVs and fast charging | [F44·s14] |
| Direct refrigerant | A/C refrigerant gas | High transfer | Compact high-density packs | [F47] |

:::anim circuitos-enfriamiento-pack "Interactive animation · Pack cooling circuits: cold plate, chiller, and preheating [F44·s09]"

### Maintenance, inspection, and safe disassembly

1. **Pre-check:** verify absence of insulation DTCs and record cell voltages in the BMS [F47].
2. **De-energization:** remove the MSD, lock out/tag out (`LOTO`), wait `5–10 min`, and verify `< 60 V CC` at the pack terminals [F41·s47].
3. **Draining and disconnection:** bleed the coolant circuit (if applicable), disconnect high-voltage connectors, HVIL, and CAN bus [F45].
4. **Mechanical disassembly and reassembly:** loosen cover and module bolts in a cross pattern; upon reassembly, follow torque specs, renew cover seals, and validate insulation (`≥ 100 Ω/V`) and leak tightness [F48] [F38·s15].

![Battery pack cooling diagram.](../site/media/wiki/f13/s09_09_enfriamiento.png "Fig. 13.1 · Battery pack cooling diagram. [F44·s09] · Confidence B")

![Cooling and thermal management circuit.](../site/media/wiki/f13/s14_15_enfriamiento.png "Fig. 13.2 · Cooling and thermal management circuit. [F44·s14] · Confidence B")

![High-voltage power supply and thermal distribution.](../site/media/wiki/f13/s16_18_fuente_de_alimentacion_de_alta_tension.png "Fig. 13.3 · High-voltage power supply. [F44·s16] · Confidence B")

![Power battery thermal management system.](../site/media/wiki/f13/s08_08_i_sistema_de_gestion_termica_de_la_bater.png "Fig. 13.4 · Power battery thermal management system. [F44·s08] · Confidence B")

## Cited Figures

| Item | Figure | Source |
|---|---|---|
| Air / liquid thermal conductance | `20–60 W/K` / `80–300 W/K` | [Anexo D.4] |
| Wait after high-voltage shutdown | `5–10 min` | [F41·s47] |
| Minimum system insulation | `100 Ω/V` | [F38·s15] |
| Dust and immersion protection | `IP67` | [F38] |

## Common Mistakes

- **Opening the pack cover without draining coolant or removing the MSD.** Risk of short circuit from conductive fluid and electric arc [F45].
- **Reusing deformed cover gaskets.** Causes moisture ingress and insulation failure in rain or car washes [F48].
- **Ignoring a coolant leak.** Drops `UA` to 20% and triggers over-temperature during charging or climbing [Anexo D.8].

## Related Demo

In the **Battery Lab** (`batteryLab`), compare the thermal evolution of a 40 kWh pack at `2C` selecting air cooling versus liquid cooling, and observe *derating* above `45 °C`.
