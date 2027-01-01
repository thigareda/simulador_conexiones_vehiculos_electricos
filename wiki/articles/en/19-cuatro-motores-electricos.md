# 19 · The four electric motors: brushed DC, BLDC, asynchronous, and PMSM

> **Didactic summary.** Electromobility has evolved from the brushed DC motor to the permanent magnet synchronous motor (PMSM) and the asynchronous induction motor; choosing one over another balances power density, rare-earth cost, and maintenance.

## Key concepts

- **Brushed DC.** Mechanical commutation via commutator and brushes; simple to control but suffers from wear and sparking [F55].
- **BLDC (*Brushless DC*).** Permanent magnets on the rotor, 6-step trapezoidal electronic commutation guided by 3 Hall sensors [F56].
- **AC asynchronous (induction).** Squirrel-cage rotor without magnets; robust and economical, but exhibits slip (`s > 0`) and lower efficiency at light load [F57·s09] [F57·s14].
- **PMSM (*Permanent Magnet Synchronous Motor*).** Rotor with rare-earth magnets rotating in exact synchronism (`s = 0`) with the stator field; maximum power density [F58·s09].

## Development

### Comparison of the four technologies

| Type | Rotor | Commutation | Slip | Main advantage | Source |
|---|---|---|---|---|---|
| Brushed DC | Wound + commutator | Mechanical | N/A | Low driver cost | [F55] |
| BLDC | Permanent magnets | Electronic (6-step) | `0` | Brushless, compact | [F56] |
| AC asynchronous | Squirrel cage | Sinusoidal inverter | `> 0` | No magnets, very robust | [F57·s09] |
| PMSM | Permanent magnets | Sinusoidal FOC inverter | `0` | Maximum efficiency and density | [F58·s09] |

:::anim motor-pmsm-vs-asincrono "Interactive animation · Rotating field: synchronous PMSM vs asynchronous motor with slip [F57·s14] [F58·s09]"

:::anim motor-bldc-conmutacion "Interactive animation · 6-step commutation and Hall sensors in a BLDC motor [F56]"

![Motor-reducer assembly studied in the traction block.](../site/media/wiki/f19/s01_01_ponente_dr_liu_xinlei.png "Fig. 19.1 · Motor-reducer assembly of the traction block. [F57·s01] · Confidence A")

![Magnetization of permanent magnets in PMSM synchronous motors.](../site/media/wiki/f19/s09_01_de_magnetizacion_de_los_imanes_permanent.png "Fig. 19.2 · Magnetization of permanent magnets in PMSM. [F58·s09] · Confidence B")

![Construction of the AC asynchronous motor.](../site/media/wiki/f19/s09_01_i_construccion_del_motor_asincrono_de_co.png "Fig. 19.3 · Construction of the AC asynchronous motor. [F57·s09] · Confidence B")

![Rotation principle of the AC asynchronous motor.](../site/media/wiki/f19/s14_01_ii_principio_de_rotacion_del_motor_asinc.png "Fig. 19.4 · Rotation principle of the AC asynchronous motor. [F57·s14] · Confidence B")

![Operating principle of the BLDC motor.](../site/media/wiki/f19/bldc_conmutacion.gif "Fig. 19.G1 · Original animation of the BLDC commutation principle. [F56·s10] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Slip in PMSM | `0 %` (synchronous) | [F58] |
| Typical Hall sensors in BLDC | `3` (spaced 120° electrical) | [F56] |
| Peak efficiency in automotive PMSM | `> 95 %` | [F30·s10] [F58] |
| Stator phases in AC/BLDC/PMSM | `3` (`U, V, W`) | [F57·s09] |

## Common mistakes

- **Confusing BLDC with PMSM.** Although both use permanent magnets, BLDC uses trapezoidal excitation (6-step) while PMSM uses a continuous sine wave (FOC) [F56] [F58].
- **Thinking the asynchronous motor produces no starting torque.** It does produce torque through induced currents in the squirrel cage thanks to slip [F57·s14].

## Related demo

In **BEV Principles** (`bevPrinciples`), identify how the motor-inverter assembly responds to changes in requested pedal torque.
