import React from "react";
import type { ChannelConfig, TriggerConfig } from "./scopeTypes";

interface Props {
  channels: ChannelConfig[];
  onToggleChannel: (id: 1 | 2 | 3 | 4) => void;
  onChangeVoltDiv: (id: 1 | 2 | 3 | 4, v: number) => void;
  onToggleCoupling: (id: 1 | 2 | 3 | 4) => void;
  timeDivMs: number;
  onChangeTimeDiv: (ms: number) => void;
  sampleRateKhz: number;
  onChangeSampleRate: (khz: number) => void;
  running: boolean;
  onToggleRun: () => void;
  onSingle: () => void;
  onAutoSet: () => void;
  onClear: () => void;
  onReset: () => void;
  onSaveCapture: () => void;
  onExportCsv: () => void;
  measureOpen: boolean;
  onToggleMeasure: () => void;
  cursorEnabled: boolean;
  onToggleCursor: () => void;
  trigger: TriggerConfig;
  onChangeTrigger: (t: TriggerConfig) => void;
  zoom: number;
  onChangeZoom: (z: number) => void;
  panOffset: number;
  onChangePan: (p: number) => void;
}

const VOLT_DIVS = [0.2, 0.5, 1, 2, 5, 10, 20];
const TIME_DIVS_MS = [0.01, 0.02, 0.05, 0.2, 1, 2, 5, 10, 20, 50, 200];

export const OscilloscopeControls: React.FC<Props> = ({
  channels,
  onToggleChannel,
  onChangeVoltDiv,
  onToggleCoupling,
  timeDivMs,
  onChangeTimeDiv,
  sampleRateKhz,
  onChangeSampleRate,
  running,
  onToggleRun,
  onSingle,
  onAutoSet,
  onClear,
  onReset,
  onSaveCapture,
  onExportCsv,
  measureOpen,
  onToggleMeasure,
  cursorEnabled,
  onToggleCursor,
  trigger,
  onChangeTrigger,
  zoom,
  onChangeZoom,
  panOffset,
  onChangePan,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        <button type="button" className={`esc-btn ${running ? "esc-btn--primary" : ""}`} onClick={onToggleRun}>
          {running ? "⏸ Run/Stop" : "▶ Run/Stop"}
        </button>
        <button type="button" className="esc-btn" onClick={onSingle}>Single</button>
        <button type="button" className="esc-btn" onClick={onAutoSet}>Auto Set</button>
        <button type="button" className={`esc-btn ${measureOpen ? "is-active" : ""}`} onClick={onToggleMeasure}>Measure</button>
        <button type="button" className={`esc-btn ${cursorEnabled ? "is-active" : ""}`} onClick={onToggleCursor}>Cursor</button>
        <button type="button" className="esc-btn" onClick={onClear}>Limpiar</button>
        <button type="button" className="esc-btn" onClick={onSaveCapture}>Save</button>
        <button type="button" className="esc-btn" onClick={onExportCsv}>Export CSV</button>
        <button type="button" className="esc-btn esc-btn--danger" onClick={onReset}>Reset</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: "8px" }}>
        {channels.map((ch) => (
          <div
            key={ch.id}
            style={{
              padding: "8px",
              borderRadius: "8px",
              border: `1px solid ${ch.enabled ? ch.color : "rgba(148,163,184,0.2)"}`,
              background: "rgba(255,255,255,0.03)",
              fontSize: "0.78rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
              <button
                type="button"
                className="esc-btn"
                style={{ padding: "2px 8px", borderColor: ch.color, color: ch.enabled ? ch.color : "#94a3b8" }}
                onClick={() => onToggleChannel(ch.id)}
              >
                {ch.label} {ch.enabled ? "ON" : "OFF"}
              </button>
              <button type="button" className="esc-btn" style={{ padding: "2px 6px" }} onClick={() => onToggleCoupling(ch.id)}>
                {ch.coupling}
              </button>
            </div>
            <label style={{ display: "block", opacity: 0.8 }}>Volt/Div</label>
            <select
              className="esc-select"
              value={ch.voltDiv}
              onChange={(e) => onChangeVoltDiv(ch.id, Number(e.target.value))}
            >
              {VOLT_DIVS.map((v) => (
                <option key={v} value={v}>{v} V/div</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px", fontSize: "0.78rem" }}>
        <div>
          <label>Time/Div</label>
          <select className="esc-select" value={timeDivMs} onChange={(e) => onChangeTimeDiv(Number(e.target.value))}>
            {TIME_DIVS_MS.map((ms) => (
              <option key={ms} value={ms}>{ms < 1 ? `${ms * 1000} µs/div` : `${ms} ms/div`}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Muestreo</label>
          <select className="esc-select" value={sampleRateKhz} onChange={(e) => onChangeSampleRate(Number(e.target.value))}>
            {[50, 100, 250, 500].map((k) => (
              <option key={k} value={k}>{k} kS/s</option>
            ))}
          </select>
        </div>
        <div>
          <label>Trigger ({trigger.edge === "rising" ? "↑" : "↓"})</label>
          <div style={{ display: "flex", gap: "4px" }}>
            <select
              className="esc-select"
              value={trigger.channel}
              onChange={(e) => onChangeTrigger({ ...trigger, channel: Number(e.target.value) as 1 | 2 | 3 | 4 })}
            >
              {[1, 2, 3, 4].map((c) => <option key={c} value={c}>CH{c}</option>)}
            </select>
            <button
              type="button"
              className="esc-btn"
              onClick={() => onChangeTrigger({ ...trigger, edge: trigger.edge === "rising" ? "falling" : "rising" })}
            >
              {trigger.edge === "rising" ? "↑" : "↓"}
            </button>
          </div>
        </div>
        <div>
          <label>Nivel Trigger: {trigger.levelV.toFixed(1)} V</label>
          <input
            type="range"
            min={-5}
            max={15}
            step={0.5}
            value={trigger.levelV}
            onChange={(e) => onChangeTrigger({ ...trigger, levelV: Number(e.target.value) })}
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label>Zoom ({zoom}×) / Pan ({panOffset}%)</label>
          <div style={{ display: "flex", gap: "4px" }}>
            <input type="range" min={1} max={8} step={1} value={zoom} onChange={(e) => onChangeZoom(Number(e.target.value))} style={{ width: "50%" }} />
            <input type="range" min={0} max={80} step={5} value={panOffset} onChange={(e) => onChangePan(Number(e.target.value))} style={{ width: "50%" }} />
          </div>
        </div>
      </div>
    </div>
  );
};
