# 7 · High Voltage and Safe Operation

> **Didactic summary.** The high-voltage system is the part of the electric vehicle where a mistake is unforgiving: it operates well above the threshold the human body can tolerate [F38·s10]. For an electromobility technician, the core competency is not the circuit itself, but the protocol that de-energizes it and the measurement that proves it.

## Key Concepts

- **High voltage (HV / AT).** Traction circuit operating between 300 V and 800 V; some models exceed 800 V [F38·s10].
- **Safety threshold.** The human body limit is 50 V AC / 120 V DC; in engineering, 36 V AC / 60 V DC are adopted, and 30–50 mA already causes ventricular fibrillation [F38·s10].
- **400 V platform.** Dominant traditional architecture, with real operating readings of 230–450 V [F38·s03].
- **800 V platform.** The nominal value is misleading: the real range is 550–930 V, up to 950 V [F38·s03].
- **HVIL.** Low-voltage interlock loop that monitors HV circuit integrity and cuts power if a connector is disconnected [F38·s14].
- **MSD (manual service disconnect).** Wired in series inside the pack; removed to make maintenance safe and kept in the operator's pocket [F38·s06].
- **Insulation monitoring.** Watches resistance between HV and chassis ground and triggers an alarm below 100 Ω/V [F38·s15].
- **1.5× margin.** Glove dielectric rating relative to working voltage: 400 V requires 1000 V and 800 V requires 1500 V [F38·s18].

## Development

### Two platforms, two ranges

400 V and 800 V are not labels: they are operating ranges. The 400 V platform is the dominant traditional architecture, from 230 to 450 V [F38·s03]. The 800 V label is an average, not a constant: it spans 550 to 930 V and reaches 950 V [F38·s03]. Always read the actual value on the vehicle.

| Platform | Real operating range | Operating reading | Source |
| --- | --- | --- | --- |
| 400 V | 230–450 V | dominant traditional platform | [F38·s03] |
| 800 V | 550–930 V (up to 950 V) | average value, not constant | [F38·s03] |

On that basis there are three architectures: **full 800 V** brings motor, battery, control, A/C, and DCDC to 800 V; **half 800 V** leaves only key components at that level; **battery-only 800 V** enables fast charging with the rest at 400 V [F38·s04].

### From the safety threshold to working voltage

Between the 36 V AC / 60 V DC reference [F38·s10] and the 950 V reached by the 800 V platform [F38·s03], what stands in the gap is not caution, but procedure. That voltage is carried by the power battery, traction motor, PDU, electric compressor, DC/DC, OBC, PTC, high-voltage relay, service disconnect, and HV harness [F38·s05].

The harness is designed around five criteria: high voltage, instantaneous currents of hundreds of amperes, IP67 rating, electromagnetic immunity, and cost [F38·s07]–[F38·s09]. Its integrity is guarded by the HVIL, which cuts HV before contacts separate; together with open-cover detection and leakage protection it forms the first barrier [F38·s14].

The second barrier is measurement. Insulation monitoring quantifies HV-to-chassis resistance and alarms below 100 Ω/V [F38·s15]: an insulation fault cannot be seen, it must be measured. Active discharge—which drops the bus below 60 V DC in seconds—and passive discharge via redundant resistors [F38·s15] are added, along with collision cutoff and equipotential bonding [F38·s16].

### PPE, safe isolation, and verification

PPE is selected by the 1.5× margin: standard GB/T 47439—2026 requires glove rating to exceed 1.5× the working voltage, 400 V → 1000 V and 800 V → 1500 V [F38·s18]. Add helmet, arc-rated goggles or face shield—prescription glasses do not substitute—5 kV sole boots, flame-retardant suit, a mat of at least 5 mm, and VDE-certified IEC/EN 60900 tools [F38·s19]–[F38·s27]. Donning order is helmet, suit, boots, goggles, and gloves; work is done in pairs, and doffing is reversed after confirming isolation [F38·s28].

The four iron rules are: disconnect, verify, and tag; full insulating gear; two or more people; wait more than 5 minutes [F38·s31]. The high-voltage side is only touched below 60 V [F38·s31]. The isolation sequence is:

- Turn off and store the key so the vehicle cannot start.
- Disconnect the negative terminal of the 12 V battery and insulate the terminal [F38·s32].
- Wait for initial discharge of BMS, relays, and capacitors.
- Remove the MSD and keep it in your pocket [F38·s06].
- Wait 5 to 10 min for MCU, OBC, and PFC discharge [F38·s32].
- Verify absence of voltage and do not proceed if the reading exceeds 60 V DC [F38·s31].
- Disconnect the low-voltage harness first and the high-voltage harnesses afterward [F38·s32].

Verification is performed with a CAT III multimeter, tested against a known source before and after measuring; measure positive to negative and each pole to chassis, recording value and timestamp. A zero measured at the wrong point means nothing.

### Gallery and topic diagrams

:::anim precarga-pdu-at "Interactive animation · Precharge sequence, HVIL loop, and safe high-voltage discharge [F74·s14]"

![Diagram from slide "1.2 High-voltage system".](../site/media/wiki/f07/s05_04_puerto_de_carga_lenta_ca.png "Fig. 07.1 · Diagram from slide \"1.2 High-voltage system\". [F38·s05] · Confidence B")

![Diagram from slide "High-voltage system and operating standards of New Energy Vehicles".](../site/media/wiki/f07/s01_03_sistema_de_alta_tension_y_normas_de_oper.png "Fig. 07.2 · Diagram from slide \"High-voltage system and operating standards of New Energy Vehicles\". [F38·s01] · Confidence B")

![Diagram from slide "High-voltage system and operating standards of New Energy Vehicles".](../site/media/wiki/f07/s01_02_sistema_de_alta_tension_y_normas_de_oper.png "Fig. 07.3 · Diagram from slide \"High-voltage system and operating standards of New Energy Vehicles\". [F38·s01] · Confidence B")

![Diagram from slide "II. High-voltage safety protection and use of protective equipment".](../site/media/wiki/f07/s25_14_calzado_botas_aislantes_principios_de_pr.png "Fig. 07.4 · Diagram from slide \"II. High-voltage safety protection and use of protective equipment\". [F38·s25] · Confidence B")

## Cited Figures

| Item | Figure | Source |
| --- | --- | --- |
| Human body safety limit | 50 V AC / 120 V DC | [F38·s10] |
| Threshold adopted in engineering | 36 V AC / 60 V DC | [F38·s10] |
| Ventricular fibrillation current | 30–50 mA | [F38·s10] |
| 400 V platform range | 230–450 V | [F38·s03] |
| 800 V platform range | 550–930 V (up to 950 V) | [F38·s03] |
| Insulation monitoring alarm | 100 Ω/V | [F38·s15] |
| Glove dielectric margin | 1.5× working voltage | [F38·s18] |
| Wait after removing MSD | 5–10 min | [F38·s32] |
| Voltage limit to touch HV | below 60 V DC | [F38·s15] |

## Common Mistakes

- **Touching HV right after shutdown.** MCU, OBC, and PFC capacitors remain charged: you must wait 5–10 min and verify [F38·s32].
- **Using 1000 V gloves on an 800 V platform.** The 1.5× margin mandates 1500 V [F38·s18].
- **Reversing the disconnection order.** Low voltage first, then high voltage; the reverse leaves the BMS awake [F38·s32].
- **Working alone or without tagging.** Disconnect, verify, and tag are the three indispensable steps, and work is done in pairs [F38·s31].

## Related Demo

In the wiring simulator, the student routes two separate harnesses—high and low voltage—and justifies each crossing, so that no HV conductor shares a path with low-voltage signal and the routing respects the HVIL at every connector. Before closing, they apply their checklist: gloves rated by the 1.5× margin, MSD removed and pocketed, discharge wait completed, and two zero-voltage measurements with a CAT III multimeter—pole-to-pole and each pole to chassis—with value and timestamp. An unchecked box ends the lab.
