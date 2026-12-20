import React from "react";
import { SIGNAL_LIBRARY, type SignalCategory } from "../../engine/signalGenerator";
import type { ChannelConfig } from "./scopeTypes";

interface Props {
  channels: ChannelConfig[];
  selectedChannel: 1 | 2 | 3 | 4;
  onSelectTargetChannel: (id: 1 | 2 | 3 | 4) => void;
  onAssignSignal: (channelId: 1 | 2 | 3 | 4, signalId: string) => void;
}

const CAT_LABELS: Record<SignalCategory, string> = {
  ice: "A. Sensores Motor ICE",
  ev: "B. Vehículo Eléctrico NEV (Virtual 100:1 / Hall)",
  can: "C. Comunicaciones Bus CAN",
};

export const SignalLibrary: React.FC<Props> = ({
  channels,
  selectedChannel,
  onSelectTargetChannel,
  onAssignSignal,
}) => {
  const categories: SignalCategory[] = ["ice", "ev", "can"];
  const targetCh = channels.find((c) => c.id === selectedChannel);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", fontSize: "0.8rem" }}>
        <strong>Asignar señal a:</strong>
        {channels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`esc-btn ${selectedChannel === ch.id ? "is-active" : ""}`}
            style={{ borderColor: ch.color, color: ch.color, padding: "3px 9px" }}
            onClick={() => onSelectTargetChannel(ch.id)}
          >
            {ch.label} ({ch.signalId})
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "8px" }}>
        {categories.map((cat) => (
          <div key={cat} style={{ padding: "8px", borderRadius: "8px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(148,163,184,0.15)" }}>
            <div style={{ fontSize: "0.78rem", fontWeight: 800, marginBottom: "6px", color: "var(--ddk-accent)" }}>
              {CAT_LABELS[cat]}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxHeight: "180px", overflowY: "auto" }}>
              {SIGNAL_LIBRARY.filter((s) => s.category === cat).map((sig) => {
                const isAssigned = targetCh?.signalId === sig.id;
                return (
                  <button
                    key={sig.id}
                    type="button"
                    className={`esc-btn ${isAssigned ? "esc-btn--primary" : ""}`}
                    style={{ textAlign: "left", fontSize: "0.75rem", padding: "5px 8px" }}
                    title={sig.safetyNote || sig.name}
                    onClick={() => onAssignSignal(selectedChannel, sig.id)}
                  >
                    {sig.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
