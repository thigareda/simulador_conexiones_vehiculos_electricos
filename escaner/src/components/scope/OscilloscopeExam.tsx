import React, { useState } from "react";
import { SCOPE_FAULTS } from "../../engine/scopeFaults";
import { mulberry32 } from "../../engine/simulator";

interface Props {
  onStartScopeExam: (hiddenFaultId: string) => void;
  onFinishScopeExam: (correct: boolean, score: number) => void;
}

export const OscilloscopeExam: React.FC<Props> = ({ onStartScopeExam, onFinishScopeExam }) => {
  const [active, setActive] = useState(false);
  const [targetFaultId, setTargetFaultId] = useState<string>("");
  const [selectedGuess, setSelectedGuess] = useState<string>("");
  const [resultMsg, setResultMsg] = useState<string>("");

  function handleStart() {
    const seed = (Date.now() ^ 0x919) >>> 0;
    const rng = mulberry32(seed);
    const chosen = SCOPE_FAULTS[Math.floor(rng() * SCOPE_FAULTS.length)];
    setTargetFaultId(chosen.id);
    setSelectedGuess("");
    setResultMsg("");
    setActive(true);
    onStartScopeExam(chosen.id);
  }

  function handleGrade() {
    const ok = selectedGuess === targetFaultId;
    const score = ok ? 100 : 0;
    const targetName = SCOPE_FAULTS.find((f) => f.id === targetFaultId)?.name || targetFaultId;
    setResultMsg(ok
      ? `✓ Diagnóstico correcto (${score}/100): ${targetName}.`
      : `✗ Diagnóstico incorrecto (0/100). La falla real era: ${targetName}.`);
    setActive(false);
    onFinishScopeExam(ok, score);
  }

  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(249,190,2,0.08)", border: "1px solid rgba(249,190,2,0.3)", fontSize: "0.82rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <strong>Modo Examen de Osciloscopio (falla oculta)</strong>
        <button type="button" className="esc-btn esc-btn--primary" onClick={handleStart}>
          {active ? "Reiniciar caso" : "Iniciar caso de examen"}
        </button>
      </div>
      {active && (
        <div style={{ marginTop: "8px", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <select className="esc-select" style={{ width: "auto", minWidth: "260px" }} value={selectedGuess} onChange={(e) => setSelectedGuess(e.target.value)}>
            <option value="">-- Selecciona la falla interpretada en pantalla --</option>
            {SCOPE_FAULTS.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          <button type="button" className="esc-btn esc-btn--primary" disabled={!selectedGuess} onClick={handleGrade}>
            Entregar diagnóstico
          </button>
        </div>
      )}
      {resultMsg && <p style={{ margin: "8px 0 0", fontWeight: 700 }}>{resultMsg}</p>}
    </div>
  );
};
