# 11 · Essential Glossary

> **Didactic summary.** The minimum vocabulary to read the corpus without ambiguity: architecture acronyms, battery quantities, cell chemistries, and high-voltage safety terms. If an acronym is not here, it is not used in the course.

## Course Terms

| Term | Meaning |
| --- | --- |
| **NEV** | New Energy Vehicle; uses non-conventional fuels and advanced control |
| **BEV / HEV / PHEV / EREV / FCEV** | Battery electric / hybrid / plug-in hybrid / extended-range / fuel cell electric vehicle |
| **三电 (sān diàn)** | The "three electrics": battery, motor, and control |
| **VCU / MCU / BMS / OBC / PDU / DC-DC** | Vehicle controller / motor controller / battery management / on-board charger / HV power distribution / converter |
| **SOC / DOD / SOH** | State of charge / depth of discharge / state of health |
| **C-rate** | Current ÷ capacity; normalizes the charge/discharge rate |
| **CC-CV** | Constant-current followed by constant-voltage charging |
| **LFP / NCM / NCA / LMO / LCO** | Lithium cathode chemistries |
| **Thermal runaway / propagation** | Uncontrolled exothermic reaction of a cell / spread to neighboring cells |
| **Dendrite** | Needle-like metallic lithium deposit that can pierce the separator |
| **Cell-to-pack / Blade** | Eliminating the module and making the cell structural / BYD's long LFP cell |
| **PEMFC / MEA / GDL / TPRD** | Proton-exchange membrane fuel cell / membrane electrode assembly / gas diffusion layer / tank pressure relief device |
| **MPPT** | Maximum power point tracker |
| **NEDC / WLTC / CLTC** | Homologation drive cycles |
| **DTE** | Distance to empty (estimated remaining range) |
| **VEMEPE** | Personal electric motor vehicle (*Vehículo motorizado eléctrico personal*, Mexico City) |
| **LGMSV / NOM-194** | General Law on Mobility and Road Safety / safety devices standard |
| **T-MEC / ENME** | USMCA trade agreement (*Tratado México-EE. UU.-Canadá*) / National Electric Mobility Strategy |
| **BMS / BCU / AFE** | Battery management system / battery control unit / analog front-end |
| **SOF / SOE / SOS** | State of function / state of energy / state of safety |
| **OCV** | Open-circuit voltage; used at rest to correct SOC |
| **Shunt / Hall** | Precision resistor for current measurement / magnetic-field current sensor |
| **Coulomb counting** | Integration of current over time to estimate SOC |
| **Kalman** | Filter that combines model prediction and measurement to estimate state |
| **Passive / active balancing** | Dissipating excess energy as heat / transferring energy between cells |
| **MSD** | Manual service disconnect: opens the pack series circuit and is kept in the technician's pocket |
| **HVIL** | High-voltage interlock loop: signal loop that cuts HV before contacts separate |
| **PPE** | Personal protective equipment (gloves, footwear, face shield, helmet, suit, insulating mat) |
| **LOTO** | *Lockout/Tagout*: locking and tagging energy sources before servicing |
| **CAT III / CAT IV** | Safety categories for measuring instruments according to the environment |
| **VDE** | Insulated tool certification (IEC/EN 60900) |
| **IP67** | Total protection against dust and temporary immersion |
| **LTO** | Lithium titanate: 2.4 V, very high power and cycle life, low specific energy (external to the corpus) |
| **Peukert** | Empirical law that corrects available capacity according to discharge rate |
| **AFE** | *Analog front-end*: circuit that measures and digitizes the voltage of each cell group |
| **CAN** | *Controller Area Network*: BOSCH multi-master differential serial bus (1980s), up to 1 Mbps |
| **Dominant / recessive** | Logic level 0 (3.5 V / 1.5 V) / logic level 1 (2.5 V / 2.5 V); 0 wins arbitration |
| **SOF / EOF** | Start of frame (1 dominant bit) / end of frame (7 recessive bits) |
| **DLC** | *Data Length Code*: 4 bits encoding 0–8 data bytes |
| **DBC** | File describing a bus's messages, signals, and scaling factors for decoding |
| **IDR0–IDR3** | CAN controller registers across which the 29-bit extended identifier is distributed |
| **SNA** | *Signal Not Available*: raw code marking invalid data |
| **Termination** | 120 Ω resistor at each physical end of the bus; ≈60 Ω between CAN_H and CAN_L |
| **SPDX** | Standard license identifier in the header of each file |
| **Integrated drive axle (e-axle)** | Assembly combining motor, reducer, differential, and drive axle in a single unit |
| **"Three-in-one" / "multi-in-one"** | Levels of axle integration: motor+inverter+reducer, and then additional components |
| **NVH** | *Noise, Vibration, Harshness*: acoustic and vibrational comfort |
| **GCU** | Charger control unit (*Ground/Charger Control Unit*, depending on manufacturer): governs charging |
| **PDU** | Power distribution unit: distributes high voltage among consumers |
| **HVIL** | High-voltage interlock loop: signal loop that cuts HV before a connector separates |
| **LIN** | Low-cost, single-wire serial bus for slow peripherals |
| **T-BOX** | Vehicle telematics module: connects the car to the cloud |
| **智驾 (zhì jià)** | "Intelligent driving": trim with advanced driver-assistance systems and automation domain |
| **ESC / EPB / EPS** | Electronic stability control / electric parking brake / electric power steering |
| **IBOOSTER** | Intelligent electric brake booster (Bosch) |
| **Item (Reactivo)** | Exam question with options, answer key, and per-option rationale |
| **Polarity (P / N)** | Positive ("which is") or negative ("which is NOT") stem |
| **P1V / N1F** | One true among three false / one false among three true |
| **Twin pair** | Two items on the same situation with the answer inverted |
| **Blueprint** | Planned distribution of items by cognitive level and difficulty |
| **Distractor** | False option embodying a documented misconception |
| **Dynamic bank** | Template that generates different numerical values on each attempt |
| **Coverage** | Items per deck; minimum required in this bank |

## How to Use It

- **Before an exam:** cover the right column and explain each acronym in one sentence.
- **Before a diagram:** identify whether the term belongs to the vehicle (BEV, HEV, PDU), the battery (SOC, C-rate, LFP), or safety (HVIL, MSD, LOTO).
- **Before a lab practice:** verify the protective equipment and standard vocabulary; confusing `MSD` with a fuse is an operational error, not a nomenclature one.

Source: `Conocimiento_acumulado.md` §Anexo B.
