# 4 · Full Vehicle Architecture and Operation

> **Didactic summary.** An electric vehicle is not a combustion car with another motor: it is a different architecture, with an energy chain that runs from the grid to the wheels and returns under braking. Understanding that chain, its blocks, and its three connection types allows you to read any diagram before touching a connector.

## Key Concepts

- **Energy chain.** Single path: grid, OBC, battery, PDU, MCU, motor, reducer, and wheels, with return under braking [F30·s17].
- **PDU.** Distributes high voltage, protects with fuses and relays, detects leakage, and precharges the MCU capacitor [F30·s26].
- **MCU.** Three layers—control, gate drive, and power—with a three-phase bridge of six IGBTs or SiC MOSFETs [F30·s11].
- **BMS.** Measures cell by cell, calculates SOC, balances, protects, and reports [F30·s12].
- **OBC.** Converts grid AC into DC; typical power 7 to 11 kW [F30·s13].
- **DC/DC.** Steps down the pack's 400 V to 12 V for dashboard, lights, and relays; 1 to 3 kW [F30·s13].
- **VCU.** Decides torque, speed, and brake split; the MCU executes [F30·s14].
- **Regenerative braking.** The motor switches to generator; it always coexists with hydraulic braking [F30·s31].

## Development

### Six blocks and three connection types

Each block is kept or replaced according to its function ([F30·s07]). The chassis is the base; traction, energy, control, and auxiliaries are mounted on it.

| # | Block | Components | Function | Source |
| --- | --- | --- | --- | --- |
| 0 | Chassis and body | Structural base | Retained from traditional car | [F30·s07] |
| 1 | Traction drive | Motor, MCU, reducer, wheels | Converts electricity into motion and vice versa | [F30·s07] |
| 2 | Energy source | Battery, BMS, OBC, DC/DC | Stores and conditions energy | [F30·s07] |
| 3 | Controller | VCU | Decides and allocates | [F30·s07] |
| 4 | Auxiliaries | Steering, A/C, brake, cluster, lights | Makes the vehicle usable | [F30·s07] |

Between blocks there are only three connections: **mechanical** (motion), **electrical** (current), and **communication** (CAN data) [F30·s07]; if an element does not fit any of them, the diagram is wrong. Nor is it the same car with another motor: fuel tank, exhaust, clutch, and starter motor disappear; cells, OBC, PDU, and BMS appear [F30·s06]. Without engine vacuum, braking needs its own pump; without free waste heat, cabin heating uses a 3 to 6 kW PTC or a heat pump with COP 2 to 3 [F30·s15] [F30·s16].

### The energy chain

During charging, the grid delivers 230 V AC to the OBC, which turns it into DC; the PDU distributes it; the MCU converts to three-phase AC; the motor delivers torque and the reducer carries it to the wheels. A branch from the PDU feeds the DC/DC, which sustains the 12 V network [F30·s17]. When accelerating, five steps chain together in 10 to 50 ms: pedal, VCU querying the BMS, MCU switching, motor, and reducer [F30·s18]. Reverse gear reverses the phase sequence in the MCU [F30·s18]. The motor is reversible, with 90 to 95% efficiency versus 30 to 35% for combustion [F30·s10]; it delivers torque from 0 rpm and spins up to about 15,000 rpm, so a single gear ratio suffices [F30·s20].

### Range and braking: two calculations of the same system

Range is declared by test cycle, not at constant speed. NEDC overestimates; WLTC is the most realistic, and CLTC favors the electric vehicle [F30·s23]. Four forces oppose motion: rolling resistance, aerodynamic drag, grade, and inertia. Aerodynamic drag grows with the square of speed: at 120 km/h it costs roughly four times as much as at 60 km/h [F30·s24]. With 1,700 kg, 4 m², CD of 0.35, rolling coefficient of 0.015, efficiencies of 0.92 and 0.90, a 50 kWh pack, 0.95 discharge factor, and 80% usable capacity, the result is 488.2 N, 31.5 kWh, and 232 km [F30·s25]. Efficiencies multiply in cascade; they are never added [F30·s25].

When braking, the motor generates and returns energy along the same path. Braking is a **dual system**, regenerative plus hydraulic, coordinated by the VCU. Regeneration alone is not enough: at very low speed there is no torque, a full or cold battery does not accept charge, and an emergency stop requires more torque than available [F30·s31]. Without engine vacuum, a vacuum pump, reservoir, and brake booster are also required [F30·s31].

| Pack SOC | Available recovery |
| --- | --- |
| Greater than 0.80 | Canceled: battery absorbs no more |
| 0.70 to 0.80 | Limited by BMS charge current |
| Less than 0.70 | Unrestricted |
| High temperature | Halted for protection |

([F30·s32])

In an urban sedan, out of 2,947 kJ of braking energy, 1,287 kJ—44%—are lost in brake pads; rolling resistance takes 1,130 kJ and aerodynamics 530 kJ [F30·s29]. Energy recovery adds 10 to 30% more range in city driving and 15% lower consumption [F30·s19].

### Gallery and topic diagrams

:::anim flujo-energia-bev "Interactive animation · Bidirectional energy flow in BEV: traction vs regenerative braking [F30·s17]"

![Diagram from slide "II. Hybrid electric vehicle".](../site/media/wiki/f04/s62_52_4_cuarto_metodo_de_clasificacion.png "Fig. 04.1 · Diagram from slide \"II. Hybrid electric vehicle\". [F37·s62] · Confidence B")

![Diagram from slide "I. Battery electric vehicle".](../site/media/wiki/f04/s36_35_fusible.png "Fig. 04.2 · Diagram from slide \"I. Battery electric vehicle\". [F37·s36] · Confidence B")

![Diagram from slide "I. Battery electric vehicle".](../site/media/wiki/f04/s04_07_sistema_de_visualizacion_de_informacion.png "Fig. 04.3 · Diagram from slide \"I. Battery electric vehicle\". [F37·s04] · Confidence B")

![Diagram from slide "I. Battery electric vehicle".](../site/media/wiki/f04/s13_17_carga_desde_la_red_electrica.png "Fig. 04.4 · Diagram from slide \"I. Battery electric vehicle\". [F37·s13] · Confidence B")

![Animation of the vacuum brake booster in a vehicle](../site/media/wiki/f04/servofreno_vacio.gif "Fig. 04.G1 · Operating principle of the brake booster [F37·s49] · Confidence B")

## Cited Figures

| Item | Figure | Source |
| --- | --- | --- |
| Range from solved exercise | 232 km | [F30·s25] |
| Usable pack energy | 31.5 kWh | [F30·s25] |
| Traction motor efficiency | 90 to 95% | [F30·s10] |
| Typical OBC power | 7 to 11 kW | [F30·s13] |
| Pad loss during braking | 1,287 kJ out of 2,947 kJ (44%) | [F30·s29] |

## Common Mistakes

- **"The electric motor needs a multi-speed gearbox."** No: torque from 0 rpm and a fixed ratio are enough [F30·s20] [F30·s48].
- **"High voltage goes straight from battery to motor."** No: the PDU sits in between [F30·s26] [F30·s48].
- **"With 400 V you don't need a 12 V battery."** No: without 12 V nothing closes the relays [F30·s48].
- **"Regenerative braking stops the car by itself."** No: at low speed there is no torque [F30·s31] [F30·s48].
- **"The OBC is the fast charger."** No: a 120 kW charger is an external machine that delivers DC and bypasses the OBC [F30·s13].

## Related Demo

In the BEV wiring simulator, the student reconstructs the high-voltage chain—OBC, battery, PDU, MCU, motor, and reducer—and adds the 12 V branch with its DC/DC, labeling each link as mechanical, electrical, or communication. Then, in the principles diagram, they trace the three paths on the same schematic: charging from the grid, propulsion to the wheels, and recovery back to the pack. The check: no unlabeled connections and a regenerative return that reuses the propulsion components.
