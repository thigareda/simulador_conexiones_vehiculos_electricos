# 17 · Traction motor: technology, control, and cooling

> **Didactic summary.** The traction motor sets the upper limit of NEV power and efficiency (`90–95 %`); its performance depends on the inverter (MCU), vector control strategy (FOC/PWM), and thermal evacuation of the stator and rotor.

## Key concepts

- **Electric motor efficiency.** Reaches `90–95 %` compared to `30–35 %` in internal combustion [F30·s10].
- **MCU (*Motor Control Unit*).** Converts battery DC into controlled three-phase AC using an IGBT/SiC bridge [F49·s15].
- **FOC (*Field-Oriented Control*).** Decouples magnetic flux (`I_d`) and torque (`I_q`) for instantaneous response [F46].
- **Motor cooling.** Via water/glycol in the stator jacket or direct oil cooling on windings and rotor [F43·s05].
- **Matching.** Relates peak torque, base speed, maximum speed, and gearbox reduction ratio [F50].

## Development

### Propulsion and control system structure

The motor-controller assembly operates in four quadrants: forward traction, reverse traction, forward regenerative braking, and reverse regenerative braking [F49·s18]. PWM modulation regulates the amplitude and frequency of the three-phase voltage [F46].

:::anim igbt-inversor-pwm "Interactive animation · Three-phase IGBT bridge and PWM waveform synthesis [F49·s15]"

![Electric propulsion system for new energy vehicles.](../site/media/wiki/f17/s36_43_2_4_sistema_de_propulsion_electrica_de_b.png "Fig. 17.1 · Electric propulsion system. [F49·s36] · Confidence B")

![Motor propulsion system structure.](../site/media/wiki/f17/s15_17_iv_estructura_del_sistema_de_propulsion.png "Fig. 17.2 · Motor propulsion system structure. [F49·s15] · Confidence B")

![Internal components of the propulsion system.](../site/media/wiki/f17/s18_18_iv_estructura_del_sistema_de_propulsion.png "Fig. 17.3 · Internal components of the propulsion system. [F49·s18] · Confidence B")

### Traction motor cooling

Overheating demagnetizes neodymium magnets in PMSM motors and degrades the insulating varnish on the windings [F43·s05].

![Drive motor cooling system.](../site/media/wiki/f17/s05_04_i_sistema_de_refrigeracion_del_motor_de.png "Fig. 17.4 · Drive motor cooling system. [F43·s05] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Electric motor / combustion efficiency | `90–95 %` / `30–35 %` | [F30·s10] |
| Typical IGBT switching frequency | `> 10 kHz` (up to 20 kHz+) | [F2·s20] |
| Torque and regeneration operation | 4 quadrants | [F49·s18] |
| Range improvement from regeneration | `+10–30 %` in city driving | [F30·s19] |

## Common mistakes

- **Assuming the motor receives direct DC current.** Every modern AC traction motor (PMSM/asynchronous) receives modulated three-phase AC from the MCU [F49·s15].
- **Underestimating stator temperature.** MCU derating cuts torque before damaging Class H insulation [F43·s05].

## Related demo

In **BEV Principles** (`bevPrinciples`), observe how power flow switches between acceleration and regenerative braking in the powertrain.
