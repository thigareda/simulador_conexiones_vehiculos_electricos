# 12 · Key Figures

> **Didactic summary.** The quick-reference table for the course: every figure with its source so it can be audited. It does not replace the topic article; it serves to verify a datum before using it in a lab, an exam, or a slide.

## Quick-reference table (primary sources)

| Topic | Figure | Source |
| --- | --- | --- |
| Electric motor / combustion efficiency | 90–95% / 30–35% | [F30·s10] |
| Braking energy loss in city driving | 44% (1,287 / 2,947 kJ) | [F30·s29] |
| Range gain from regeneration | +10 to 30% in city | [F30·s19] |
| Range from exercise 4b | 232 km (50 kWh, 1,700 kg, 60 km/h) | [F30·s25] |
| Range from exercise 9b | 208 km (30 kWh, 1,500 kg, 60 km/h) | [F31·s34] |
| Pack from exercise 9b | 95S2P, 190 cells, 351.5 V, 50 Ah | [F31·s34] |
| Lithium / lead-acid density | 150–250 / 30–40 Wh/kg | [F31·s16] |
| Lithium / lead-acid / NiMH cell voltage | 3.7 / 2.0 / 1.2 V | [F31·s14] |
| Battery safety tests | 12 in 4 categories | [F31·s11] |
| PEM fuel cell efficiency | 40–60% | [F31·s53] |
| H₂ tank pressure | 35 MPa (China) / 70 MPa (abroad) | [F31·s58] |
| Blade space utilization gain | 40 → 60% (+50%) | [F31·s64] |
| EREV electric / total range | ≈200 / ≈1,000 km | [F30·s43] |
| China NEV sales 2023 | 9.5 M; 35.7% penetration | [F1·s36] |
| Mexico electrified sales 2025 | 147,000; 9.4%; HEV 76.5% | [F1·s39] |
| Mexico electrified sales 1H-2026 | 95,000; 12.6% | [F1·s39] |
| BYD NEV 2025 | >4.6 M | [F3·s05] |
| Tesla 2025 | ≈1.655 M | [F3·s02] |
| Geely 2025 | 1,687,767 NEVs; 56% | [F3·s20] |
| Seagull / MINIEV / Xingyuan price | 69,800 / 28,800–50,000 / 65,800 CNY | [F3·s06] [F3·s17] [F3·s21] |
| Cost per km BEV China | 0.05–0.1 CNY (home) | [F1·n07] |
| IGBT | 300–2,000 CNY; 1200–1700 V | [F2·n19] |
| NOM-194 | 400–3,857 kg | [F20·p01] |
| LGMSV threshold | 25 km/h and 35 kg | [F19·p21] |
| Specialty validity | 25–35 credits; 1–3 years (manual) / 2–3 (procedure) | [F21·p14] [F22·p03] |
| BMS functions | 10 | [F35·s06] |
| Voltage measurement methods | 4 (per-cell ADC, common mode, differential, AFE) | [F35·s13] |
| Example shunt | 0.1 mΩ × 100 A = 10 mV; P = 1 W | [F35·s19] |
| NTC thermistor | 5 V, 1 kΩ; 25 °C → 2.50 V; 800 Ω → 2.22 V | [F35·s22] |
| Prius BMS | 14 voltage points; 3 T sensors; 1 current sensor | [F35·s25] |
| Didactic BMS version | 45 → 59 slides; 4 blocks; 59 notes | [F36·s01] |
| Energy to equalize 20 mV | 50 Ah × 0.020 V = 1 Wh per cell | [F36·s42] |
| Coulomb counting | 100 Ah, 20 A, 0.5 h → 10 Ah → 10% SOC | [F36·s53] |
| Electrical safety threshold | 36 V AC / 60 V DC (50 V AC · 120 V DC as standard limit) | [F38·s10] [F41·s25] |
| Lethal current | 30–50 mA (fibrillation) | [F38·s10] |
| Minimum HV system insulation | 100 Ω/V | [F38·s15] |
| Insulating glove margin | 1.5× → 400 V requires ≥1000 V; 800 V requires ≥1500 V | [F41·s36] |
| Wait after HV shutdown | 5–10 min (capacitor discharge) | [F41·s47] |
| Voltage platforms | 400 V: 230–450 V · 800 V: 550–930 V | [F38·s03] |
| Balancing rule | no. of resistors = no. of series groups (S) | [F40·s01] |
| Balancing cases | Wuling 26S1P → 26 R · Audi e-tron 36×(3S4P) → 108 R | [F40·s01] [F40·s02] |
| Passive balancing | 50–200 mA; 0% efficiency; hours | [F41·s11] |
| Active balancing | 1–10 A; 80–90% efficiency; minutes | [F41·s12] |
| C-rate | I ÷ Cn; intensive property of the cell | [F31·s18] [F31·s22] |
| Usable SOC window | 10–90% | [F31·s25] |
| Max CAN speed / reach | 1 Mbps / up to 10 km | [F51·s11] |
| CAN levels | dominant 3.5 V–1.5 V; recessive 2.5 V–2.5 V; idle 2.5 V | [F51·s12] |
| Bus termination | 2 × 120 Ω ≈ 60 Ω measured | [F51·s33] |
| CAN frame fields | 7 (SOF, arbitration, control, data, CRC, ACK, EOF); CRC 15 + delimiter; ACK 2; EOF 7 | [F51·s21]–[F51·s31] |
| DLC | 4 bits; only 0–8 bytes | [F51·s27] |
| VCU/MCU experiment | 0x5EE / 0x6FF; 50 ms; 500 kb/s; 1000 frames; standard | [F51·s36] |
| MCU temperature | −13 °C → code 170 (×0.1; offset −30) | [F51·s36] |
| Sedan harness | ≈4% of mass; 300 connectors; 2000 pins; >1.6 km | [F51·s08] |
| Integrated e-axle efficiency | > 95% (motor-reducer-differential assembly) | [F67·s06] |
| Axle integration | "3-in-1" (motor + inverter + reducer) → "multi-in-one" | [F67·s18] |
| High-voltage threshold | DC > 60 V · AC > 38 V | [F75·s06] |
| The two vehicle systems | HV 300–800 V+ · LV 12 V (48 V in some models) | [F78·s03] |
| Braking energy recovery | up to 30% | [F72·s30] |
| Combined range improvement | 15–20% | [F72·s30] |
| VCU response time | 50 ms | [F72·s30] |
| Emergency mode (*limp home*) speed | 20–50 km/h | [F72·s30] |
| Control code per vehicle | over 200 million lines | [F72·s30] |
| VCU functional safety | ISO 26262 · ASIL-D | [F72·s29] |
| Inrush without precharge | several thousand amperes | [F74·s14] |
| End of precharge | V3 at 90–95% of battery voltage | [F74·s15] |
| High-voltage fuses | 500–1,000 V · breaking > 20 kA | [F75·s17] |
| EV mode: SOC threshold | > 20–25% | [F73·s13] |
| OBC: power, efficiency, and PF | 3.3 / 6.6 / 11 kW · 94–96% · PF > 0.95 | [F76·s12] |
| Battery voltage seen by OBC | 280 V (low SOC) → 420 V (full) | [F76·s16] |
| Slow vs fast charge (60 kWh battery) | 7 kW: 8–10 h · 120 kW: 30 min → 80% | [F77·s05] |
| Chinese DC charging standards | GB/T 20234.3 · GB/T 27930 · GB/T 18487 | [F77·s18] |
| GB/T DC inlet | 9 pins: DC+, DC−, PE and CC1/CC2 signals | [F77·s19] |
| DC/DC converter | efficiency > 95% · output 13.5–14.5 V | [F78·s06] |
| 25 t dump truck | LFP 380 kWh · consumption ≈1.78 kWh/km in mine · grade ≥ 30% | [F94·s09]–[F94·s11] |
| X-by-Wire chassis: market | 46,600 → 117,100 M in five years | [F95·s11] |
| FSAE China 2026 | FSCC/FSEC/FSAC · displacement ≤ 710 cc · penalty −20 points | [F97·s03] [F97·s12] [F97·s13] |
| Chinese repair standard | GB/T 44510-2024 | [F93·s07] |

## Figures referenced by section or appendix

| Topic | Figure | Reference |
| --- | --- | --- |
| Book scan halftone screen | 8.8 px (measured in `CHINO 3` p. 7; range 3.4–11.3) | [F69·§35.1] |
| Figure gate threshold (photo profile) | sharpness ≥ 25 · contrast ≥ 45 · pure ≤ 70% · scale ≤ 3× | [F70·§35.3] |
| `CHINO 3` sample | 12 images: 8 approved · 1 exception · 2 pending · 1 VNE table | [F69·§35.4] |
| Self-discharge Li-ion / lead-acid / NiMH | 1–3% / 3% (up to 20) / 20–30% per month | §Anexo D.10 |
| E-Prix case | 4 platforms × 4 chemistries = 16 combinations | [F42·§21] |
| E-Prix energy ledger | audit margin ±2% | [F42·§21] |
| Battery Lab validation suite | 7 cases (V1-V7) | [F42·§21] |
| VCU-MCU matrix ID | 0xC07F0A7 (MCU0) / 0xC07F1A7 (MCU1) | [F52·Sheet1] |
| VCU_MCU frame | 20 ms; 8 bytes; 12 signals; J1939-21 | [F52·Sheet1] |
| Requested torque | −3200…3353.5 Nm; ×0.1; offset −3200; SNA 0xFFFF | [F52·f1] |
| Requested speed | −32000…33535 rpm; ×1; offset −32000 | [F52·f3] |
| Operating mode | 8 bits; 6 functions + 2 reserved | [F52·f5] |
| VCU life | 4 bits; count 0–15 | [F52·f25] |
| IDR of 0xEAF96F5C | 0x57 / 0xDA / 0xDE / 0xB8 | [F53·T2] |
| CANTest | V2.33 (installer) / 2.34 (About); 2004–2016 | [F54·m.1] [F54·m.6.9] |
| Concept evaluation bank (`eval/`) | 60 concepts · 50 `mc` + 10 `case` (240 `why` options) · 10 dynamics · 100% server | [F64·§30] [F65·§31] |
| MariaDB database (`simulador`) | MariaDB 12.3.4 (`InnoDB`) · 87 tables · 5 views · 304 indexes · 146 FK · 39 `CHECK` · no `test` DB | [F64·§30] [F65·§31] |
| Production security (`didaktikos.com.mx`) | UFW (22/80/443) · Fail2ban (3 jails) · CSP `script-src 'self'` · 16/16 API + 18/18 E2E | [F65·§31] |
| Reverse engineering CANTest / `SimuCANBus` | 28 PE + 14 decompiled (1,194 REA reg., 26.97 MB) · 5 Web Serial codecs · 21 SJA1000 codes · Vitest 11/11 | [F66·§21.8] [F66·§27.8.1] |
| AITO M7 manual | 278 PDF · 5 sections · 129.9 MB | [F68] |
| M7 system circuits | 129 (BMS, PDU, GCU, motor, HVIL, HV, CAN) | [F68] |
| M7 CAN buses | 6 + 2 LIN (BD, CH, EV1, EV2, INFO, T-BOX/ADS) | [F68] |
| M7 fuse boxes | 5 (engine bay, trunk, cabin, distribution, and battery) | [F68] |
| Characterized images | 908 JPG (130.6 MB) | [F42·§34] |
| Chinese library | 4 volumes · 136.9 MB | [F42·§34] |
| Slide image corpus | 1,042 files · 974 unique · 3,312 occurrences · 365.5 MB | §34.5 |
| Vision-characterized images | 224 of 824 (confidence A) | §34.5 |
| Candidate images for didactics | 96 | §34.5 |
| Duplicates across decks | 20 groups with best copy | §34.5 |
| Visual corpus after diagnostic batch | 1,042 files · 974 unique · 3,312 occurrences · 365.5 MB | §34.5 |
| Syllabus decks | **40** (00–39) | Anexo E |
| Published didactics | **34** (26 + 8 with image slides) | §40.5 |
| Evaluation bank v2 | **257 items** · 50 modules · 50 concepts | §38 |
| EV plants in Mexico | Kia EV3 (2026) · Jeep Recon (Toluca) · BMW/VinFast/Olinia 2027 | [F98] |
| AITO M7 manual | 279 PDF · 5 sections · 6 CAN buses + 2 LIN · 5 fuse boxes | [F103] |
| M7 repair manual | 6,200 pages | [F102] |
| Labeled corpus | 1,098 images · 90 tags · 24 topics | §34.6 |
| Question bank | **217 items** · 123 with image (57%) · 42 modules · 42 concepts · 12 dynamics | §38 |
| Bank coverage | 4 or more items per deck across all 40 decks (00–39) | §38.2 |
| Options per item | 10 options · 3 correct · random 1/120 | §38.3 |
| Item types | 5: multiple, negative, matching, hotspot, and branching | §38.5 |
| Didactic portfolio | 40 of 40 decks with `.pptx` + `.pdf` (F89) | Anexo E |
| Psychometric pilot | 5 forms (A–E) · 20 anchors · 217 items covered | Piloto_psicometrico.md |
| Bank images | 95 files · 12.2 MB · deduplicated by sha1 | §38.4 |
| Twin pairs | 31 (same situation, inverted answer) | §38.3 |
| Workshop equipment | 4 categories: common, combustion, electrified, and summary (F80) | [F80] |

## How to read the table

- **The Source column is not decorative.** An uncited figure is not used in the course: `[F#·s##]` refers to a slide, `[F#·n##]` to speaker notes, and `[F#·p##]` to a document page.
- **Distinguish data from inference.** Market and standard figures are data; calculated ranges (232 km, 208 km) are exercise results and depend on their assumptions.
- **Do not mix units.** Capacity in Ah, energy in kWh, power in kW, and C-rate in C are distinct quantities: the table separates them so they are not confused.
- **Note on evaluation bank v2:** The current bank in `banco_preguntas.json` has **257 items** (131 with image, 50 concepts, and 5 types), expanding the previous mark of 217 items.

Source: `Conocimiento_acumulado.md` §Anexo A.
