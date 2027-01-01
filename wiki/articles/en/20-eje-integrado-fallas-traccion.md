# 20 · Integrated drive axle (e-axle) and powertrain failure points

> **Didactic summary.** The integrated drive axle (*e-axle*) combines motor, inverter, and reducer/differential in a single housing ("3-in-1" up to "multi-in-one"), exceeding `95 %` mechanical efficiency while reducing weight, volume, and high-voltage cabling.

## Key concepts

- **Integrated drive axle (*e-axle*).** Compact unit integrating electric motor, reducer, and differential [F67·s06].
- **Assembly efficiency.** Exceeds `95 %` across the motor-reducer-differential train [F67·s06].
- **"3-in-1" → "multi-in-one" integration.** Starts with motor + inverter + reducer and evolves by adding PDU, OBC, DC-DC, and VCU [F67·s18].
- **NVH (*Noise, Vibration, Harshness*).** With combustion engine noise gone, gear whine and electromagnetic harmonics become prominent [F67].
- **Traction failure points.** Winding insulation, resolver/encoder faults, bearing wear from parasitic currents, and IGBT module failure [F71·s05].

## Development

### Integrated architecture and torque chain

:::anim reductor-diferencial-eaxle "Interactive animation · Gear reducer and differential in e-axle: straight vs cornering [F67·s06]"

![Energy chain: battery, motor, reducer, differential, and wheels.](../site/media/wiki/f20/s08_01_general_del_principio_de.jpg "Fig. 20.1 · Vehicle energy chain: battery, motor, reducer, differential, and wheels. [F67·s08] · Confidence A")

![Concept map of the integrated axle system.](../site/media/wiki/f20/s28_01_repaso_de_los_conocimientos_esenciales_d.jpg "Fig. 20.2 · Concept map of the integrated drive axle. [F67·s28] · Confidence A")

![Basic composition of a traction system.](../site/media/wiki/f20/s05_01_composicion_basica_de_un_sistema_de_trac.jpg "Fig. 20.3 · Basic composition of a traction system. [F71·s05] · Confidence A")

![Energy flow between battery, motor, and wheels.](../site/media/wiki/f20/s04_04_definicion_y_funcion_del_sistema_de_trac.jpg "Fig. 20.4 · Energy flow between battery, motor, and wheels. [F71·s04] · Confidence A")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Integrated axle efficiency | `> 95 %` | [F67·s06] |
| Base integration level | `3-in-1` (motor + inverter + reducer) | [F67·s18] |
| Platform trend | `multi-in-one` (7-in-1 / 8-in-1) | [F67·s18] |
| Typical EV transmission losses | `< 5 %` | [F67·s06] |

## Common mistakes

- **Assuming the e-axle requires no oil.** The integrated reducer and differential require specific lubrication (and sometimes dielectric oil cooling) [F67].
- **Ignoring the resolver during disassembly.** An angular offset after reassembly causes torque loss or a rotor position fault code [F71·s05].

## Related demo

In **E-Prix Didaktikos** (`eprix`), compare acceleration performance and consumption when varying vehicle mass and powertrain power delivery.
