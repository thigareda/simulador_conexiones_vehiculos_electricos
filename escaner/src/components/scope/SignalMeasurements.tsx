import React from "react";
import { measurePhaseDiffDeg, measureWaveform } from "../../engine/signalMeasurements";
import type { ChannelConfig } from "./scopeTypes";

interface Props {
  channels: ChannelConfig[];
  waveforms: Record<number, number[]>;
  totalTimeSec: number;
}

export const SignalMeasurements: React.FC<Props> = ({ channels, waveforms, totalTimeSec }) => {
  const active = channels.filter((c) => c.enabled && waveforms[c.id]?.length);
  const phaseDeg = active.length >= 2
    ? measurePhaseDiffDeg(waveforms[active[0].id], waveforms[active[1].id], totalTimeSec)
    : 0;

  return (
    <div style={{ marginTop: "8px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
        <strong style={{ fontSize: "0.84rem" }}>Mediciones Automáticas (calculadas desde muestras)</strong>
        {active.length >= 2 && (
          <span style={{ fontSize: "0.78rem", color: "var(--ddk-accent)" }}>
            Fase {active[0].label}→{active[1].label}: <strong>{phaseDeg}°</strong>
          </span>
        )}
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="esc-table">
          <thead>
            <tr>
              <th>Canal</th><th>Señal</th><th>Vmax</th><th>Vmin</th><th>Vpp</th>
              <th>Vavg</th><th>RMS</th><th>Freq</th><th>Periodo</th><th>Duty</th><th>Rise/Fall (ms)</th>
            </tr>
          </thead>
          <tbody>
            {active.map((ch) => {
              const m = measureWaveform(waveforms[ch.id], totalTimeSec);
              return (
                <tr key={ch.id}>
                  <td style={{ color: ch.color, fontWeight: 800 }}>{ch.label}</td>
                  <td><code>{ch.signalId}</code></td>
                  <td>{m.vMax} V</td>
                  <td>{m.vMin} V</td>
                  <td><strong>{m.vpp} V</strong></td>
                  <td>{m.vAvg} V</td>
                  <td>{m.vRms} V</td>
                  <td>{m.freqHz} Hz</td>
                  <td>{m.periodMs} ms</td>
                  <td>{m.dutyCyclePct}%</td>
                  <td>{m.riseTimeMs} / {m.fallTimeMs}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
