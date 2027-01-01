# 25 · Intelligent chassis: X-by-Wire, braking, and FSAE China 2026

> **Didactic summary.** Modern chassis replace mechanical and hydraulic linkages with redundant electronic control (*X-by-Wire*): steering without a physical column, electromechanical braking coordinated with regeneration, and safety standards like FSAE China 2026.

## Key concepts

- **X-by-Wire chassis.** Replaces mechanical/hydraulic steering (*steer-by-wire*), braking (*brake-by-wire*), and suspension connections with redundant electrical signals [F95·s01].
- **X-by-Wire market growth.** Projected from `46 600` to `117 100` million over five years [F95·s11].
- **Braking evolution.** From classic vacuum → electric pump → intelligent booster (`IBOOSTER`) → decoupled electrohydraulic/electromechanical brake [F95·s05] [F96].
- **Regenerative + friction blending.** Regeneration is modulated by `SOC` (`> 80 %` canceled) and speed (`< 5 km/h` hydraulic/friction only) [Anexo D.3].
- **FSAE China 2026.** Categories `FSCC / FSEC / FSAC`; displacement `≤ 710 cc` (combustion) and strict safety penalties (`−20 puntos`) [F97·s03] [F97·s12].

## Development

### From conventional braking to *brake-by-wire*

:::anim chasis-xbywire-frenado "Interactive animation · Regenerative and hydraulic/by-wire brake blending by SOC and speed [Anexo D.3] [F95·s05]"

![Technological observation of the X-by-Wire intelligent chassis.](../site/media/wiki/f25/s01_01_observacion_tecnologica_del_sector_chasi.png "Fig. 25.1 · Technological overview of the X-by-Wire intelligent chassis. [F95·s01] · Confidence B")

![Intelligent chassis trends.](../site/media/wiki/f25/s14_01_04_tendencias.png "Fig. 25.2 · Integration trends in X-by-Wire chassis. [F95·s14] · Confidence B")

![State of the art in braking systems.](../site/media/wiki/f25/s05_01_01_estado_del_arte_freno.png "Fig. 25.3 · State of the art of the braking system. [F95·s05] · Confidence B")

![State of the art in steering systems.](../site/media/wiki/f25/s07_01_01_estado_del_arte_direccion.png "Fig. 25.4 · State of the art of the steering system. [F95·s07] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| X-by-Wire market (5-year projection) | `46 600 → 117 100 M` | [F95·s11] |
| FSAE China 2026: categories | `FSCC / FSEC / FSAC` | [F97·s03] |
| FSAE China 2026: max displacement / penalty | `≤ 710 cc` / `−20 points` | [F97·s12] [F97·s13] |
| Minimum speed for regenerative braking | `≥ 5 km/h` | [Anexo D.3] |

## Common mistakes

- **Believing a *by-wire* system has no backup.** Every *steer/brake-by-wire* system requires dual power supply, dual communication bus, and redundant actuators [F95·s07].

## Related demo

In **E-Prix Didaktikos** (`eprix`), observe how braking before a corner recovers energy back to the battery when SOC allows.
