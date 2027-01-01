# 15 · PDU, Circuits, and Advanced High-Voltage Safety

> **Didactic summary.** The Power Distribution Unit (PDU) distributes high voltage to the inverter, OBC, A/C compressor, PTC, and DC/DC; its precharge circuit and HVIL loop prevent destructive inrush currents and exposure to lethal voltages.

## Key Concepts

- **PDU (*Power Distribution Unit*).** Central high-voltage distribution box housing main contactors, fuses, sensors, and branches [F74·s06].
- **Inrush without precharge.** Connecting the battery directly to the inverter capacitor generates peaks of **several thousand amperes** that weld contactors [F74·s14].
- **End of precharge.** Occurs when bus voltage (`V3`) reaches `90–95%` of battery voltage [F74·s15].
- **High-voltage fuses.** Rated for `500–1,000 V` with breaking capacity `> 20 kA` [F75·s17].
- **High-voltage threshold.** `DC > 60 V` and `AC > 38 V` [F75·s06].
- **HVIL (*High Voltage Interlock Loop*).** Continuous low-voltage loop routed through all HV connectors; if opened, it cuts high voltage before pins separate [F75·s25].

## Development

### Precharge sequence and PDU topology

1. Main negative contactor (`K−`) closes.
2. Precharge contactor (`K_p`) closes in series with precharge resistor (`R_p`).
3. The DC-link capacitor charges smoothly up to `V3 = 90–95%` of `V_bat` [F74·s15].
4. Main positive contactor (`K+`) closes and `K_p` opens.

:::anim precarga-pdu-at "Interactive animation · PDU precharge sequence, HVIL loop, and safe discharge [F74·s14]"

![Block diagram of the power system and high-voltage fuse.](../site/media/wiki/f15/s19_05_fusible_de_alto_voltaje.jpg "Fig. 15.1 · Block diagram of the power system and high-voltage fuse. [F74·s19] · Confidence A")

![Power and control circuit: rectifier, PFC, bridge, and transformer.](../site/media/wiki/f15/s15_02_principio_de.jpg "Fig. 15.2 · Power and control circuit in high-voltage stage. [F74·s15] · Confidence A")

![Diagram of PDU location and connectivity in the vehicle.](../site/media/wiki/f15/s06_06_ubicacion_y_conectividad_de_la_pdu_en_el.jpg "Fig. 15.3 · PDU location and connectivity in the vehicle. [F74·s06] · Confidence A")

![Topological analysis of the high-voltage circuit.](../site/media/wiki/f15/s25_01_analisis_topologico_de_circuitos_tipicos.png "Fig. 15.4 · Topological analysis of the high-voltage circuit: battery, PDU, charger, VCU, and motor. [F75·s25] · Confidence A")

## Cited Figures

| Item | Figure | Source |
|---|---|---|
| Inrush without precharge | several thousand amperes | [F74·s14] |
| End of precharge | `V3` at `90–95%` of `V_bat` | [F74·s15] |
| High-voltage fuses | `500–1,000 V` · breaking `> 20 kA` | [F75·s17] |
| High-voltage threshold | `DC > 60 V` · `AC > 38 V` | [F75·s06] |

## Common Mistakes

- **Bypassing an HV fuse with a standard automotive fuse.** A 12 V/32 V fuse cannot extinguish a `400–800 V DC` electric arc and can explode [F75·s17].
- **Disconnecting an energized HV connector relying on the HVIL.** Even though the HVIL cuts the signal, a connector must never be opened under load without de-energizing first [F75·s25].

## Related Demo

In the **BEV Wiring** (`bevWiring`) simulator, verify the complete path between battery, PDU/distribution box, inverter, and auxiliary loads before energizing the system.
