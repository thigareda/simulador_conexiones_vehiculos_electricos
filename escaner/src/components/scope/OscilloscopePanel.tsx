import React, { useEffect, useMemo, useRef, useState } from "react";
import { generateWaveform, type ScopeParams } from "../../engine/signalGenerator";
import { measureWaveform } from "../../engine/signalMeasurements";
import { CANAnalyzer } from "./CANAnalyzer";
import { FaultInjector } from "./FaultInjector";
import { OscilloscopeControls } from "./OscilloscopeControls";
import { OscilloscopeDisplay } from "./OscilloscopeDisplay";
import { OscilloscopeExam } from "./OscilloscopeExam";
import { OscilloscopePractice } from "./OscilloscopePractice";
import { SignalLibrary } from "./SignalLibrary";
import { SignalMeasurements } from "./SignalMeasurements";
import { DEFAULT_CHANNELS, type ChannelConfig, type SavedCapture, type TriggerConfig } from "./scopeTypes";

interface Props {
  params: ScopeParams;
  initialSubTab?: "scope" | "can" | "lab";
  isExam: boolean;
  onToggleScopeFault: (faultId: string) => void;
  onSetScopeFaults: (faults: string[]) => void;
  onChangeBitrate: (kbps: 125 | 250 | 500 | 1000) => void;
}

export const OscilloscopePanel: React.FC<Props> = ({
  params,
  initialSubTab = "scope",
  isExam,
  onToggleScopeFault,
  onSetScopeFaults,
  onChangeBitrate,
}) => {
  const [subTab, setSubTab] = useState<"scope" | "can" | "lab">(initialSubTab);
  const [channels, setChannels] = useState<ChannelConfig[]>(DEFAULT_CHANNELS);
  const [targetCh, setTargetCh] = useState<1 | 2 | 3 | 4>(1);
  const [timeDivMs, setTimeDivMs] = useState<number>(2);
  const [sampleRateKhz, setSampleRateKhz] = useState<number>(100);
  const [running, setRunning] = useState<boolean>(true);
  const [phaseTick, setPhaseTick] = useState<number>(0);
  const [measureOpen, setMeasureOpen] = useState<boolean>(true);
  const [cursorEnabled, setCursorEnabled] = useState<boolean>(false);
  const [cursorX1, setCursorX1] = useState<number>(25);
  const [cursorX2, setCursorX2] = useState<number>(65);
  const [cursorY1, setCursorY1] = useState<number>(30);
  const [cursorY2, setCursorY2] = useState<number>(70);
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<number>(0);
  const [trigger, setTrigger] = useState<TriggerConfig>({ channel: 1, edge: "rising", levelV: 1.5 });
  const [cleared, setCleared] = useState<boolean>(false);
  const [captures, setCaptures] = useState<SavedCapture[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setCleared(false);
      setPhaseTick((t) => (t + 1) % 1000);
    }, 180);
    return () => window.clearInterval(id);
  }, [running]);

  const totalTimeSec = (timeDivMs * 10) / 1000;
  const sampleCount = Math.min(1200, Math.max(240, Math.round(totalTimeSec * sampleRateKhz * 1000)));

  const waveforms = useMemo(() => {
    const out: Record<number, number[]> = {};
    if (cleared) return out;
    const tOffset = phaseTick * 0.0005;
    for (const ch of channels) {
      if (ch.enabled) {
        out[ch.id] = generateWaveform(ch.signalId, totalTimeSec, sampleCount, params, ch.coupling, tOffset);
      }
    }
    return out;
  }, [channels, totalTimeSec, sampleCount, params, phaseTick, cleared]);

  const ch1Samples = waveforms[1] || [];
  const ch1Measure = useMemo(() => measureWaveform(ch1Samples, totalTimeSec), [ch1Samples, totalTimeSec]);

  function handleExportCsv() {
    const enabled = channels.filter((c) => c.enabled && waveforms[c.id]?.length);
    if (enabled.length === 0) return;
    const header = ["sample_idx", "time_s", ...enabled.map((c) => `${c.label}_${c.signalId}_V`)].join(",");
    const n = waveforms[enabled[0].id].length;
    const rows: string[] = [header];
    for (let i = 0; i < n; i++) {
      const t = ((i / Math.max(1, n - 1)) * totalTimeSec).toFixed(6);
      const vals = enabled.map((c) => waveforms[c.id][i]);
      rows.push([i, t, ...vals].join(","));
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `osciloscopio_${params.rpm}rpm.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleSaveCapture() {
    const png = canvasRef.current ? canvasRef.current.toDataURL("image/png") : "";
    const cap: SavedCapture = {
      id: `CAP-${Date.now().toString(36).toUpperCase()}`,
      timestamp: new Date().toLocaleTimeString(),
      vehicleId: "sim",
      timeDivMs,
      channels: channels.filter((c) => c.enabled).map((c) => ({ label: c.label, signalId: c.signalId, voltDiv: c.voltDiv })),
      pngDataUrl: png,
    };
    setCaptures((prev) => [cap, ...prev.slice(0, 3)]);
  }

  function handleAutoSet() {
    const ch1 = channels.find((c) => c.id === 1);
    if (ch1?.signalId.startsWith("can_")) setTimeDivMs(0.02);
    else if (ch1?.signalId === "ev_pwm_inv") setTimeDivMs(0.05);
    else setTimeDivMs(2);
    setZoom(1);
    setPanOffset(0);
  }

  const dtCursorMs = (Math.abs(cursorX2 - cursorX1) / 100) * (timeDivMs * 10);
  const dvCursorV = (Math.abs(cursorY2 - cursorY1) / 100) * (channels[0].voltDiv * 8);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        <button type="button" className={`esc-btn ${subTab === "scope" ? "esc-btn--primary" : ""}`} onClick={() => setSubTab("scope")}>
          📈 Osciloscopio 4 Canales
        </button>
        <button type="button" className={`esc-btn ${subTab === "can" ? "esc-btn--primary" : ""}`} onClick={() => setSubTab("can")}>
          🔌 Analizador CAN + EV
        </button>
        <button type="button" className={`esc-btn ${subTab === "lab" ? "esc-btn--primary" : ""}`} onClick={() => setSubTab("lab")}>
          🧪 Prácticas y Examen
        </button>
      </div>

      {subTab === "scope" && (
        <>
          <OscilloscopeDisplay
            channels={channels}
            waveforms={waveforms}
            timeDivMs={timeDivMs}
            zoom={zoom}
            panOffset={panOffset}
            trigger={trigger}
            cursorEnabled={cursorEnabled}
            cursorX1={cursorX1}
            cursorX2={cursorX2}
            cursorY1={cursorY1}
            cursorY2={cursorY2}
            onCanvasReady={(el) => { canvasRef.current = el; }}
          />

          {cursorEnabled && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px", fontSize: "0.75rem", padding: "8px", borderRadius: "8px", background: "rgba(167,139,250,0.1)" }}>
              <div>Δt: <strong>{dtCursorMs.toFixed(3)} ms</strong> ({dtCursorMs > 0 ? (1000 / dtCursorMs).toFixed(1) : 0} Hz)</div>
              <div>ΔV (CH1): <strong>{dvCursorV.toFixed(2)} V</strong></div>
              <label>X1 <input type="range" min={0} max={100} value={cursorX1} onChange={(e) => setCursorX1(Number(e.target.value))} /></label>
              <label>X2 <input type="range" min={0} max={100} value={cursorX2} onChange={(e) => setCursorX2(Number(e.target.value))} /></label>
              <label>Y1 <input type="range" min={0} max={100} value={cursorY1} onChange={(e) => setCursorY1(Number(e.target.value))} /></label>
              <label>Y2 <input type="range" min={0} max={100} value={cursorY2} onChange={(e) => setCursorY2(Number(e.target.value))} /></label>
            </div>
          )}

          <OscilloscopeControls
            channels={channels}
            onToggleChannel={(id) => setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)))}
            onChangeVoltDiv={(id, v) => setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, voltDiv: v } : c)))}
            onToggleCoupling={(id) => setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, coupling: c.coupling === "DC" ? "AC" : "DC" } : c)))}
            timeDivMs={timeDivMs}
            onChangeTimeDiv={setTimeDivMs}
            sampleRateKhz={sampleRateKhz}
            onChangeSampleRate={setSampleRateKhz}
            running={running}
            onToggleRun={() => setRunning((r) => !r)}
            onSingle={() => { setRunning(false); setCleared(false); setPhaseTick((t) => t + 1); }}
            onAutoSet={handleAutoSet}
            onClear={() => setCleared(true)}
            onReset={() => { setChannels(DEFAULT_CHANNELS); setTimeDivMs(2); setZoom(1); setPanOffset(0); setCleared(false); }}
            onSaveCapture={handleSaveCapture}
            onExportCsv={handleExportCsv}
            measureOpen={measureOpen}
            onToggleMeasure={() => setMeasureOpen((m) => !m)}
            cursorEnabled={cursorEnabled}
            onToggleCursor={() => setCursorEnabled((c) => !c)}
            trigger={trigger}
            onChangeTrigger={setTrigger}
            zoom={zoom}
            onChangeZoom={setZoom}
            panOffset={panOffset}
            onChangePan={setPanOffset}
          />

          {measureOpen && <SignalMeasurements channels={channels} waveforms={waveforms} totalTimeSec={totalTimeSec} />}

          <SignalLibrary
            channels={channels}
            selectedChannel={targetCh}
            onSelectTargetChannel={setTargetCh}
            onAssignSignal={(chId, sigId) => {
              setChannels((prev) => prev.map((c) => (c.id === chId ? { ...c, enabled: true, signalId: sigId } : c)));
            }}
          />

          {!isExam && (
            <details>
              <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: "0.85rem" }}>
                ⚡ Inyección de Fallas Eléctricas y CAN ({params.activeScopeFaults.length} activas)
              </summary>
              <div style={{ marginTop: "8px" }}>
                <FaultInjector activeFaults={params.activeScopeFaults} onToggleFault={onToggleScopeFault} isExam={isExam} />
              </div>
            </details>
          )}

          {captures.length > 0 && (
            <div style={{ fontSize: "0.78rem" }}>
              <strong>Capturas guardadas ({captures.length}):</strong>{" "}
              {captures.map((c) => `${c.id} (${c.timestamp})`).join(" · ")}
            </div>
          )}
        </>
      )}

      {subTab === "can" && (
        <CANAnalyzer
          params={params}
          onChangeBitrate={onChangeBitrate}
          onInspectCanOnScope={() => {
            setChannels((prev) => prev.map((c) => {
              if (c.id === 1) return { ...c, enabled: true, signalId: "can_h", voltDiv: 1, offsetDiv: 1 };
              if (c.id === 2) return { ...c, enabled: true, signalId: "can_l", voltDiv: 1, offsetDiv: 0 };
              if (c.id === 3) return { ...c, enabled: true, signalId: "can_diff", voltDiv: 1, offsetDiv: -2 };
              return c;
            }));
            setTimeDivMs(0.02);
            setSubTab("scope");
          }}
        />
      )}

      {subTab === "lab" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <OscilloscopePractice
            activeSignalId={channels[0].signalId}
            activeMeasurement={ch1Measure}
            onApplyPracticeSetup={(sigId, faultId) => {
              setChannels((prev) => prev.map((c) => (c.id === 1 ? { ...c, enabled: true, signalId: sigId } : c)));
              if (faultId) onSetScopeFaults([faultId]);
              else onSetScopeFaults([]);
              if (sigId.startsWith("can_")) setTimeDivMs(0.02);
              else if (sigId === "ev_pwm_inv") setTimeDivMs(0.05);
              else setTimeDivMs(2);
              setSubTab("scope");
            }}
          />
          <OscilloscopeExam
            onStartScopeExam={(hiddenId) => {
              onSetScopeFaults([hiddenId]);
              setSubTab("scope");
            }}
            onFinishScopeExam={() => {
              onSetScopeFaults([]);
            }}
          />
        </div>
      )}
    </div>
  );
};
