import React from "react";
import { SCOPE_FAULTS } from "../../engine/scopeFaults";

interface Props {
  activeFaults: string[];
  onToggleFault: (faultId: string) => void;
  isExam: boolean;
}

export const FaultInjector: React.FC<Props> = ({ activeFaults, onToggleFault, isExam }) => {
  if (isExam) {
    return (
      <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(249,190,2,0.12)", fontSize: "0.8rem" }}>
        Inyección manual deshabilitada en Modo Examen (las fallas están ocultas).
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "340px", overflowY: "auto" }}>
      {SCOPE_FAULTS.map((f) => {
        const isOn = activeFaults.includes(f.id);
        return (
          <div key={f.id} className={`esc-fault-item ${isOn ? "is-on" : ""}`}>
            <div>
              <strong>{f.name}</strong>{" "}
              {f.linkedDtc && <code>[{f.linkedDtc}]</code>}{" "}
              {f.linkedAmef && <code>[{f.linkedAmef}]</code>}
              <div style={{ fontSize: "0.74rem", opacity: 0.9 }}>{f.description}</div>
              {isOn && (
                <div style={{ fontSize: "0.72rem", marginTop: "4px", color: "#fca5a5" }}>
                  <strong>Posibles causas:</strong> {f.causes.join(" · ")}
                </div>
              )}
            </div>
            <button
              type="button"
              className={`esc-btn ${isOn ? "esc-btn--danger" : ""}`}
              onClick={() => onToggleFault(f.id)}
            >
              {isOn ? "Quitar" : "Inyectar"}
            </button>
          </div>
        );
      })}
    </div>
  );
};
