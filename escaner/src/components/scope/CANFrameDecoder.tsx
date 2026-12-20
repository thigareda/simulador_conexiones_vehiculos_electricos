import React from "react";
import { EV_CAN_SIGNALS, type CanFrame } from "../../engine/canAnalyzer";

interface Props {
  selectedFrame: CanFrame | null;
}

export const CANFrameDecoder: React.FC<Props> = ({ selectedFrame }) => {
  if (!selectedFrame) {
    return (
      <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(255,255,255,0.03)", fontSize: "0.8rem" }}>
        Selecciona una trama CAN en la tabla para inspeccionar su estructura de bytes y decodificación.
      </div>
    );
  }
  const def = EV_CAN_SIGNALS.find((s) => s.idHex === selectedFrame.idHex);

  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(124,219,213,0.08)", border: "1px solid rgba(124,219,213,0.3)", fontSize: "0.8rem" }}>
      <strong>Decodificación de Trama {selectedFrame.idHex} ({selectedFrame.ecu})</strong>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "6px", marginTop: "6px" }}>
        <div><strong>Variable:</strong> {selectedFrame.variable}</div>
        <div><strong>Valor decodificado:</strong> {selectedFrame.decodedValue} {selectedFrame.unit}</div>
        <div><strong>DLC:</strong> {selectedFrame.dlc} bytes</div>
        <div><strong>Orden:</strong> {def?.byteOrder || "big-endian"}</div>
        <div><strong>Escala / Offset:</strong> ×{def?.scale ?? 1} / {def?.offset ?? 0}</div>
        <div><strong>Periodo:</strong> {selectedFrame.periodMs} ms</div>
      </div>
      <div style={{ marginTop: "6px" }}>
        <strong>Bytes:</strong> <code>{selectedFrame.dataHex}</code>
      </div>
    </div>
  );
};
