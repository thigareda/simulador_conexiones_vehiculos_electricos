import React, { useState } from "react";
import { SCOPE_PRACTICES } from "../../engine/scopePractices";
import type { WaveformMeasurements } from "../../engine/signalMeasurements";

interface Props {
  activeSignalId: string;
  activeMeasurement: WaveformMeasurements;
  onApplyPracticeSetup: (signalId: string, faultId?: string) => void;
}

export const OscilloscopePractice: React.FC<Props> = ({
  activeSignalId,
  activeMeasurement,
  onApplyPracticeSetup,
}) => {
  const [selectedId, setSelectedId] = useState<string>(SCOPE_PRACTICES[0].id);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>("");

  const pr = SCOPE_PRACTICES.find((p) => p.id === selectedId) || SCOPE_PRACTICES[0];

  function handleEvaluate() {
    const signalOk = pr.evaluateSignal(activeSignalId, activeMeasurement);
    const ansOk = chosenOpt === pr.correctOption;
    if (signalOk && ansOk) {
      setFeedback("✓ Práctica aprobada: señal capturada correctamente y análisis verificado.");
    } else if (!signalOk) {
      setFeedback(`⚠ Falta configurar/capturar la señal esperada (${pr.recommendedSignal}). ${pr.expectedHint}`);
    } else {
      setFeedback("⚠ Señal correcta en osciloscopio, pero revisa la respuesta a la pregunta de análisis.");
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.82rem" }}>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <strong>LABORATORIO DE OSCILOSCOPIO AUTOMOTRIZ:</strong>
        <select
          className="esc-select"
          style={{ width: "auto", minWidth: "280px" }}
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setChosenOpt(null);
            setFeedback("");
          }}
        >
          {SCOPE_PRACTICES.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>
        <button
          type="button"
          className="esc-btn esc-btn--primary"
          onClick={() => onApplyPracticeSetup(pr.recommendedSignal, pr.recommendedFault)}
        >
          Cargar escenario en osciloscopio
        </button>
      </div>

      <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(148,163,184,0.16)" }}>
        <p style={{ margin: "0 0 6px" }}><strong>Objetivo:</strong> {pr.objective}</p>
        <p style={{ margin: "0 0 6px" }}><strong>Escenario:</strong> {pr.scenario}</p>
        <ol style={{ margin: "0 0 8px", paddingLeft: "18px" }}>
          {pr.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        <div style={{ marginTop: "8px" }}>
          <strong>Pregunta de análisis:</strong> {pr.question}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "6px" }}>
            {pr.options.map((opt, idx) => (
              <label key={idx} style={{ display: "flex", gap: "6px", alignItems: "center", cursor: "pointer" }}>
                <input
                  type="radio"
                  name={`pr_${pr.id}`}
                  checked={chosenOpt === idx}
                  onChange={() => setChosenOpt(idx)}
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </div>
        <div style={{ marginTop: "10px", display: "flex", gap: "8px", alignItems: "center" }}>
          <button type="button" className="esc-btn esc-btn--primary" onClick={handleEvaluate}>
            Evaluar práctica
          </button>
          {feedback && <strong>{feedback}</strong>}
        </div>
      </div>
    </div>
  );
};
