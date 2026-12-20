import React, { useMemo, useState } from "react";
import { EV_CAN_SIGNALS, buildLiveCanFrames, decodeCanBytes, encodeCanValue, type CanFrame } from "../../engine/canAnalyzer";
import type { ScopeParams } from "../../engine/signalGenerator";
import { CANFrameDecoder } from "./CANFrameDecoder";

interface Props {
  params: ScopeParams;
  onChangeBitrate: (kbps: 125 | 250 | 500 | 1000) => void;
  onInspectCanOnScope: () => void;
}

export const CANAnalyzer: React.FC<Props> = ({ params, onChangeBitrate, onInspectCanOnScope }) => {
  const [selectedId, setSelectedId] = useState<string>("0x100");
  const [customId, setCustomId] = useState<string>("0x102");
  const [customVal, setCustomVal] = useState<number>(78);
  const [customFrames, setCustomFrames] = useState<CanFrame[]>([]);

  const liveFrames = useMemo(() => buildLiveCanFrames(params, Date.now()), [params]);
  const allFrames = useMemo(() => [...customFrames, ...liveFrames], [customFrames, liveFrames]);
  const selectedFrame = allFrames.find((f) => f.idHex === selectedId) || allFrames[0] || null;
  const bitTimeUs = +(1000 / params.canBitrateKbps).toFixed(2);

  function handleGenerateFrame() {
    const def = EV_CAN_SIGNALS.find((s) => s.idHex === customId) || EV_CAN_SIGNALS[0];
    const bytes = encodeCanValue(def, customVal);
    const frame: CanFrame = {
      idHex: def.idHex,
      dlc: def.dlc,
      dataHex: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
      bytes,
      timestampMs: Date.now(),
      ecu: `${def.ecu} (Manual)`,
      variable: def.variable,
      decodedValue: decodeCanBytes(def, bytes),
      unit: def.unit,
      periodMs: def.periodMs,
    };
    setCustomFrames((prev) => [frame, ...prev.slice(0, 4)]);
    setSelectedId(def.idHex);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
        <div>
          <strong>ANALIZADOR CAN + OSCILOSCOPIO</strong>
          <div style={{ fontSize: "0.75rem", opacity: 0.8 }}>
            Capa física (CAN-H 3.5V / CAN-L 1.5V, t_bit = {bitTimeUs} µs) separada de tramas decodificadas (IDs didácticos).
          </div>
        </div>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <select
            className="esc-select"
            style={{ width: "auto" }}
            value={params.canBitrateKbps}
            onChange={(e) => onChangeBitrate(Number(e.target.value) as 125 | 250 | 500 | 1000)}
          >
            <option value={125}>125 kbps</option>
            <option value={250}>250 kbps</option>
            <option value={500}>500 kbps (NEV/OBD)</option>
            <option value={1000}>1 Mbps</option>
          </select>
          <button type="button" className="esc-btn esc-btn--primary" onClick={onInspectCanOnScope}>
            Ver CAN-H / CAN-L / Diff en Osciloscopio
          </button>
        </div>
      </div>

      {params.activeScopeFaults.includes("fault_can_loss") ? (
        <div style={{ padding: "12px", borderRadius: "8px", background: "rgba(245,50,64,0.15)", border: "1px solid rgba(245,50,64,0.45)" }}>
          ⚠ Pérdida de comunicación CAN activa: bus en silencio (0 tramas recibidas).
        </div>
      ) : (
        <div style={{ overflowX: "auto", maxHeight: "250px", overflowY: "auto" }}>
          <table className="esc-table">
            <thead>
              <tr><th>ID CAN</th><th>ECU</th><th>DLC</th><th>Datos (Hex)</th><th>Variable</th><th>Valor</th><th>Periodo</th></tr>
            </thead>
            <tbody>
              {allFrames.map((fr, idx) => (
                <tr
                  key={`${fr.idHex}-${idx}`}
                  onClick={() => setSelectedId(fr.idHex)}
                  style={{ cursor: "pointer", background: fr.idHex === selectedId ? "rgba(124,219,213,0.12)" : undefined }}
                >
                  <td><code><strong>{fr.idHex}</strong></code></td>
                  <td>{fr.ecu}</td>
                  <td>{fr.dlc}</td>
                  <td><code>{fr.dataHex}</code></td>
                  <td>{fr.variable}</td>
                  <td><strong>{fr.decodedValue} {fr.unit}</strong></td>
                  <td>{fr.periodMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CANFrameDecoder selectedFrame={selectedFrame} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", padding: "8px", borderRadius: "8px", background: "rgba(255,255,255,0.03)" }}>
        <strong style={{ fontSize: "0.78rem" }}>Generador didáctico CAN:</strong>
        <select className="esc-select" style={{ width: "auto" }} value={customId} onChange={(e) => setCustomId(e.target.value)}>
          {EV_CAN_SIGNALS.map((s) => (
            <option key={s.idHex} value={s.idHex}>{s.idHex} · {s.variable} ({s.unit})</option>
          ))}
        </select>
        <input
          type="number"
          className="esc-input"
          style={{ width: "110px" }}
          value={customVal}
          onChange={(e) => setCustomVal(Number(e.target.value))}
        />
        <button type="button" className="esc-btn" onClick={handleGenerateFrame}>Inyectar trama</button>
      </div>
    </div>
  );
};
