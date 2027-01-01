# 23 · Workshop, diagnostics, wiring diagram reading, and FMEA

> **Didactic summary.** Professional NEV diagnostics follow a structured method: prior safety, electrical diagram reading, OBD-II/UDS scan tool, electrical testing, and FMEA decision trees (`114` faults, `7` systems, `55` rules).

## Key concepts

- **Workshop equipment.** Organized into `4` categories: common, combustion, electrified, and summary [F80].
- **Diagnostic method.** Interview/symptom → DTC and live data reading → electrical diagram → physical measurement → repair and clearing/road test [F82·s07].
- **Diagram reading.** Identify grounds, fuses, connector pins, `KL15`/`KL30` power feeds, CAN bus, and HVIL loop [F83].
- **Fault and FMEA database (`v2.17`).** `7` systems, `59` components, `48` symptoms, `114` faults, `7` diagnostic trees, and `55` expert rules [F90] (§41).
- **FMEA action criterion.** `RPN = S × O × D`; mandatory action if `S ≥ 9`, `RPN > 100`, or (`S ≥ 7` and `O ≥ 6`) [F90] (§41).
- **OBD-II/UDS scan tool (`escaner/`).** Didaktikos module with `38` DTCs, `20` PIDs, and `8` ISO 3779 vehicles (v2.7.0).

## Development

### The 7 systems of the fault tree (`fallas_y_soluciones.json`)

| System | Recorded faults | Critical examples |
|---|---|---|
| Storage (`SIS-ALMACENAMIENTO`) | `17` | Voltage imbalance, thermal runaway, BMS communication fault |
| Traction (`SIS-TRACCION`) | `25` | Low stator insulation, IGBT/resolver fault |
| HV Distribution (`SIS-DISTRIBUCION-AT`) | `16` | Welded contactor, incomplete pre-charge, open HVIL |
| Charging (`SIS-CARGA`) | `18` | OBC fault, CC1/CC2 unrecognized, thermal cutoff |
| Thermal (`SIS-TERMICO`) | `14` | Coolant leak, stopped water pump, compressor fault |
| Communication (`SIS-COMUNICACION`) | `13` | CAN bus off, loss of `60 Ω` termination, VCU timeout |
| Body and ADAS (`SIS-CARROCERIA-ADAS`) | `11` | EPS, EPB, camera/radar sensor faults |

:::anim arbol-diagnostico-amef "Interactive animation · 5-stage diagnostic method and FMEA risk calculator (RPN = S × O × D) [F82·s07] [F90]"

![Safety standards and basic diagnostic process.](../site/media/wiki/f23/s07_01_el_proceso_basico_del_diagnostico_el_met.jpg "Fig. 23.1 · Basic diagnostic process and safety standards. [F82·s07] · Confidence A")

![High-voltage network diagram: EAC, PDU, PTC, and BMS.](../site/media/wiki/f23/s09_04_enclavamiento.jpg "Fig. 23.2 · High-voltage network and interlock loop. [F87·s09] · Confidence A")

![Workshop equipment: alignment and measurement.](../site/media/wiki/f23/s05_02_comun_ruedas_y_alineacion.jpg "Fig. 23.3 · Workshop equipment for alignment and chassis. [F80·s05] · Confidence A")

![Automotive diagnostic scan tool with connection cable.](../site/media/wiki/f23/s19_02_introduccion.jpg "Fig. 23.4 · Diagnostic scan tool connected to the vehicle port. [F82·s19] · Confidence A")

![Fault evidence: thermal runaway from overcharge or cell damage.](../site/media/fallas/f003_fuga_termica_por_sobrecarga_o.jpg "Fig. 23.5 · Typical fault: thermal runaway from overcharge. [F84] · Confidence B")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| Workshop equipment | `4` categories | [F80] |
| Fault and rule database | `114` faults · `7` trees · `55` rules | [F90] (§41) |
| Didaktikos Scan Tool (`escaner/`) | `38` DTCs · `20` PIDs · `8` vehicles | (§21 / v2.7.0) |
| FMEA action RPN threshold | `S ≥ 9` or `RPN > 100` | [F90] (§41) |

## Common mistakes

- **Replacing parts by guesswork without reading PIDs or testing continuity/insulation.** Leads to unnecessary BMS or MCU replacements when the fault is a corroded pin or blown fuse [F82·s07].
- **Clearing DTCs before saving freeze frame data.** Evidence of voltage, current, and temperature at the moment of the fault is lost [F82·s19].

## Related demo

Open the **OBD-II / UDS Scan Tool** (`../escaner/dist/index.html`) in practice or opaque exam mode to read DTCs, plot PIDs, and diagnose real faults from the FMEA bank.
