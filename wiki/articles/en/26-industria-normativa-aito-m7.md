# 26 · Industry, repair standards, and AITO M7 manual

> **Didactic summary.** This closing article connects the workshop with real industry: Chinese repair standard `GB/T 44510-2024`, `25 t` electric mining dump truck design, EV plants in Mexico, and the real electrical anatomy of the AITO M7 SUV.

## Key concepts

- **Standard `GB/T 44510-2024`.** Regulates electric vehicle repair, maintenance, and safety management [F93·s07].
- **`25 t` electric dump truck.** `380 kWh` LFP pack, consumption `≈ 1.78 kWh/km` in mine operation, and gradeability `≥ 30 %` [F94·s09]–[F94·s11].
- **EV plants in Mexico.** Projects and production of Kia EV3 (2026), Jeep Recon (Toluca), and BMW/VinFast/Olinia (2027) [F98].
- **AITO M7 manual.** `279 PDF` (`5` sections, `6 200` repair pages), `129` system circuits, `6` CAN buses + `2` LIN, and `5` fuse boxes [F68] [F102] [F103].

## Development

### From the workshop to heavy industry and the real AITO M7 case

| Real case | Key technical data | Source |
|---|---|---|
| `25 t` dump truck | LFP `380 kWh` · `1.78 kWh/km` · grade `≥ 30 %` | [F94·s09]–[F94·s11] |
| AITO M7 (architecture) | `6` CAN buses (`BD, CH, EV1, EV2, INFO, T-BOX/ADS`) + `2` LIN | [F68] [F103] |
| AITO M7 (protection) | `5` fuse boxes (engine bay, trunk, cabin, distribution, battery) | [F68] |
| Mexico (2026–2027) | Kia EV3, Jeep Recon Toluca, BMW, VinFast, Olinia | [F98] |

:::anim red-can-aito-m7 "Interactive animation · Topology of the 6 CAN + 2 LIN buses and 5 fuse boxes of the AITO M7 [F68] [F103]"

![25 t electric dump truck design course.](../site/media/wiki/f26/s01_01_curso_diseno_de_camion_de_volteo_electri.png "Fig. 26.1 · 25-ton electric dump truck design. [F94·s01] · Confidence B")

![Automotive monograph of EV plants in Mexico 2026.](../site/media/wiki/f26/s01_01_monografia_automotriz_mexico_2026.png "Fig. 26.2 · Overview of electric vehicle plants in Mexico. [F98·s01] · Confidence B")

![Transmission matching and wheel torque calculation.](../site/media/wiki/f26/s12_01_adaptacion_de_la_transmision_y_calculo_d.png "Fig. 26.3 · Transmission matching and wheel torque calculation. [F94·s12] · Confidence B")

![General layout and lightweighting measures in an electric truck.](../site/media/wiki/f26/s15_01_disposicion_general_y_medidas_de_aligera.png "Fig. 26.4 · General layout and lightweighting measures. [F94·s15] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Chinese repair standard | `GB/T 44510-2024` | [F93·s07] |
| `25 t` dump truck | `380 kWh` LFP · `1.78 kWh/km` | [F94·s09]–[F94·s11] |
| AITO M7 electrical manual | `279 PDF` · `6 CAN + 2 LIN` · `5` fuse boxes | [F103] |
| M7 repair manual | `6 200` pages | [F102] |

## Common mistakes

- **Extrapolating urban sedan consumption to heavy-duty vehicles.** In mining (`25 t`), mass and grade (`≥ 30 %`) multiply specific consumption to `≈ 1.78 kWh/km` [F94·s10].

## Related demo

Return to the **Demo Hub** (`../hub.html`) to tour the complete ecosystem of simulators, evaluation, and OBD-II scan tool.
