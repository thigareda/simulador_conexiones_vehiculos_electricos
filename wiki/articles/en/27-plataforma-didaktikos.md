# 27 · Didaktikos Platform: simulators, evaluation v2, and OBD scan tool

> **Didactic summary.** Didaktikos brings together the seminar's knowledge in a single portal with interactive simulators for wiring, battery, range, CAN bus, OBD-II/UDS scan tool, gamified evaluation v2, and multi-university faculty management.

## Key concepts

- **BEV/HEV simulators (`web/`).** BEV Wiring (`bevWiring`), BEV Principles (`bevPrinciples`), series/parallel/combined hybrids, Battery Lab (`batteryLab`), Range (`autonomy`), and E-Prix (`eprix`) [F42·§21].
- **CAN telemetry (`SimuCANConnect/` and `SimuCANBus/`).** Driver cockpit with 23 ECUs and web CAN analyzer with Web Serial API (5 codecs, DBC/J1939, SJA1000) [F66·§21.8].
- **OBD-II / UDS Scan Tool (`escaner/`).** Interactive diagnostics with `38` DTCs, `20` live PIDs, and `8` ISO 3779 vehicles (v2.7.0).
- **Evaluation v2 (`eval/`).** **257 items** (`131` with image, `50` concepts, `5` types: multiple-choice, negative, matching, hotspot, and branching), `30 s` per question (`300 s` total), scoring `+1 / −0.5` [§38].
- **Faculty Section (`profesor/` and `unirse.html`).** Multi-university instructor self-registration, groups, local SVG QR code invitations, and CSV grade reports (v2.6.0).

## Development

### Map of Didaktikos ecosystem modules

| Module | Path | Educational function |
|---|---|---|
| BEV/HEV Simulators | `../web/index.html` | Wiring, electrochemical physics, NEDC/WLTC/CLTC cycles, and E-Prix |
| SimuCANConnect | `../SimuCANConnect/index.html` | Driving cockpit with 23 ECUs and live CAN traffic |
| SimuCANBus | `../SimuCANBus/dist/index.html` | Web CANTest analyzer, DBC decoder, and fault injection |
| OBD-II/UDS Scan Tool | `../escaner/dist/index.html` | DTC reading, PIDs, and diagnostic assessment |
| Evaluation v2 | `../eval/index.html` | Randomized exam with 5 formats and immediate feedback |
| Faculty Section | `../profesor/index.html` | Group management, invitation QR codes, and student tracking |

## Cited figures

| Item | Figure | Source |
|---|---|---|
| E-Prix combinations | `4` platforms × `4` chemistries = `16` | [F42·§21] |
| Battery Lab validation cases | `7` cases (`V1–V7`) | [F42·§21] |
| Evaluation v2 bank | `257` items · `50` concepts · `5` types | [F65·§31] (§38) |
| OBD-II/UDS Scan Tool | `38` DTCs · `20` PIDs · `8` vehicles | (v2.7.0) |

## Common mistakes

- **Trying to open protected routes without signing in.** The Hub, simulators, evaluation, and scan tool require an active session; the landing page and this wiki are public [F65·§31].

## Related demo

Open the **Demo Hub** (`../hub.html`) to access all simulators, the OBD-II scan tool, and the evaluation module.
