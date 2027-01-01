# 16 · OBC, AC slow charging, DC fast charging, and DC-DC converter

> **Didactic summary.** An electric vehicle charges in two ways: AC via the on-board charger (OBC, `3.3–11 kW`) and direct DC from a fast-charging station (`120 kW+`), while the DC-DC converter replaces the alternator by maintaining the `12 V` auxiliary network.

## Key concepts

- **OBC (*On-Board Charger*).** Converts grid AC into regulated DC for the battery: typical ratings `3.3 / 6.6 / 11 kW`, efficiency `94–96 %`, power factor `PF > 0.95` [F76·s12].
- **Voltage window seen by the OBC.** From `280 V` (low SOC) up to `420 V` (full battery on a 400 V platform) [F76·s16].
- **Slow vs. fast charging (60 kWh pack).** AC `7 kW` takes `8–10 h`; DC `120 kW` reaches `80 %` in `30 min` [F77·s05].
- **Chinese DC charging standards.** `GB/T 20234.3` (connector), `GB/T 27930` (CAN protocol), `GB/T 18487` (system) [F77·s18].
- **GB/T DC inlet.** `9 pins`: `DC+`, `DC−`, `PE`, `CC1`, `CC2`, `S+`, `S−`, `A+`, `A−` [F77·s19].
- **DC-DC converter.** Steps down high voltage (`300–800 V+`) to `13.5–14.5 V` with efficiency `> 95 %` [F78·s06] [F78·s03].

## Development

### OBC (AC) vs. fast charging (DC) comparison

| Parameter | AC slow charging (OBC) | DC fast charging | Source |
|---|---|---|---|
| Who rectifies | OBC inside the vehicle | External charger (station) | [F76·s07] [F77·s05] |
| Typical power | `3.3 / 6.6 / 11 kW` | `60–350 kW` | [F76·s12] [F77·s05] |
| Time (60 kWh) | `8–10 h` (at 7 kW) | `30 min` → `80 %` (at 120 kW) | [F77·s05] |
| Power factor / efficiency | `PF > 0.95` · `94–96 %` | Direct control by BMS via CAN | [F76·s12] [F77·s18] |

:::anim carga-cccv-obc-dc "Interactive animation · CC-CV charging curve and AC 7 kW vs DC 120 kW comparison [F76·s12] [F77·s05]"

![Full-bridge converter with transistors Q1 through Q4.](../site/media/wiki/f16/s15_04_interna_del_obc.jpg "Fig. 16.1 · Full-bridge OBC converter with transistors Q1 through Q4. [F76·s15] · Confidence A")

![Comparison of charger topologies: DC-DC, resonant LLC, and soft switching.](../site/media/wiki/f16/s16_04_interna_del_obc.jpg "Fig. 16.2 · Internal OBC topologies: DC-DC, LLC, and soft switching. [F76·s16] · Confidence A")

![OBC power circuit diagram: input, PFC, transformer, and output.](../site/media/wiki/f16/s07_01_02_composicion_y_flujo_de_trabajo_del_si.jpg "Fig. 16.3 · OBC power circuit: input, PFC, transformer, and output. [F76·s07] · Confidence A")

### DC-DC converter and 12 V network

The DC-DC converter replaces the alternator of an internal combustion vehicle. If it fails, the `12 V` battery discharges, VCU/BMS drop out, and the high-voltage contactors open [F78·s06] [Anexo D.8].

![Power conversion diagram in the auxiliary network.](../site/media/wiki/f16/s05_04_alimentacion.jpg "Fig. 16.4 · Power supply and conversion diagram. [F78·s05] · Confidence A")

## Cited figures

| Item | Figure | Source |
|---|---|---|
| OBC: power, efficiency, and PF | `3.3 / 6.6 / 11 kW` · `94–96 %` · `PF > 0.95` | [F76·s12] |
| Battery voltage seen by OBC | `280 V → 420 V` | [F76·s16] |
| Slow vs. fast charging (60 kWh) | `7 kW: 8–10 h` · `120 kW: 30 min → 80 %` | [F77·s05] |
| DC-DC converter | efficiency `> 95 %` · output `13.5–14.5 V` | [F78·s06] |

## Common mistakes

- **Believing fast charging passes through the OBC.** DC fast charging bypasses the OBC and feeds directly into the pack via fast-charge contactors [F77·s05].
- **Blaming the 12 V battery when the car shuts down while driving.** If the DC-DC output does not read `13.5–14.5 V`, the fault is in the converter or its HV fuse [F78·s06].

## Related demo

In the **Battery Lab** (`batteryLab`), simulate a `2C` fast charge and observe the transition from constant current (CC) to constant voltage (CV) as it approaches `80–90 %` SOC.
