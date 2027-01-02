import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PID_CATALOG,
  VEHICLES,
  getDtcByCode,
  getDtcsForVehicle,
  getVehicleById,
  validateVinIso3779,
} from "./engine/catalog";
import {
  activateFault,
  advanceDriveCycle,
  clearDtcs,
  computeLivePids,
  connectVci,
  createInitialState,
  deactivateFault,
  deriveCounters,
  evaluateExamRubric,
  readAutoVin,
  runActiveTest,
  scanAllModules,
  startExamSession,
} from "./engine/simulator";
import type { ScannerMode, SimState, TabletScreen } from "./engine/types";
import type { ScopeParams } from "./engine/signalGenerator";
import { OscilloscopePanel } from "./components/scope/OscilloscopePanel";
import { SCANNER_I18N, type Lang } from "./i18n";

declare global {
  interface Window {
    DidakSimTracker?: {
      start: (simCode: string, meta?: Record<string, unknown>) => void;
      finish: (simCode: string, opts?: Record<string, unknown>) => Promise<unknown>;
    };
    DidakTour?: {
      start: (tourKey: string, opts?: { manual?: boolean; ctx?: Record<string, unknown> }) => boolean;
      stop: (reason?: string) => void;
      maybeAutoStart: (tourKey: string, opts?: { delayMs?: number; ctx?: Record<string, unknown>; guard?: () => boolean }) => void;
      refreshLanguage: () => void;
      isActive: () => boolean;
      getActiveKey: () => string | null;
    };
  }
}

const THEMES = [
  { id: "sky", color: "#7CDBD5" },
  { id: "golden", color: "#F9BE02" },
  { id: "coral", color: "#F53240" },
  { id: "aquamarine", color: "#02C8A7" },
  { id: "purple", color: "#914499" },
];

export function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem("simulador_lang");
      if (saved === "en" || saved === "zh") return saved;
    } catch {}
    return "es";
  });
  const [theme, setTheme] = useState<string>(() => {
    try {
      return localStorage.getItem("ddk_theme") || "sky";
    } catch {
      return "sky";
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("ddk_mode") !== "light";
    } catch {
      return true;
    }
  });

  const [state, setState] = useState<SimState>(() => createInitialState("aveo-2018", "practice"));
  const [toolView, setToolView] = useState<"scanner" | "scope" | "can">("scanner");
  const [screen, setScreen] = useState<TabletScreen>("home");
  const [activeTestResult, setActiveTestResult] = useState<string>("");
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<string>("");
  const [examRemainingSec, setExamRemainingSec] = useState<number>(0);
  const [throttlePct, setThrottlePct] = useState<number>(18);
  const [canBitrateKbps, setCanBitrateKbps] = useState<125 | 250 | 500 | 1000>(500);
  const [manualScopeFaults, setManualScopeFaults] = useState<string[]>([]);

  const t = SCANNER_I18N[lang];
  const vehicle = useMemo(() => getVehicleById(state.vehicleId), [state.vehicleId]);
  const vehicleDtcs = useMemo(() => getDtcsForVehicle(state.vehicleId), [state.vehicleId]);
  const counters = useMemo(() => deriveCounters(state), [state]);
  const livePids = useMemo(() => computeLivePids(state), [state]);
  const isExam = state.mode !== "practice";
  const modeRef = useRef<ScannerMode>(state.mode);
  modeRef.current = state.mode;

  const scopeParams: ScopeParams = useMemo(() => {
    const dtcToScope: Record<string, string> = {
      P0300: "fault_ckp",
      P0301: "fault_injector",
      P0115: "fault_ect",
      U0100: "fault_can_loss",
    };
    const coupled = state.activeFaultCodes.map((c) => dtcToScope[c]).filter(Boolean);
    const mergedFaults = Array.from(new Set([...manualScopeFaults, ...coupled]));
    return {
      rpm: Math.round((livePids["0C"] || 760) + throttlePct * 32),
      throttlePct,
      coolantTempC: livePids["05"] || 88,
      batteryVoltV: vehicle.combustible === "electrico" ? 392 : (livePids["42"] || 13.8) * 28,
      batteryCurrentA: +(15 + throttlePct * 2.4).toFixed(1),
      batterySocPct: 78,
      inverterTempC: +(38 + throttlePct * 0.35).toFixed(1),
      vehicleSpeedKmh: Math.round(throttlePct * 1.1),
      canBitrateKbps,
      activeScopeFaults: mergedFaults,
    };
  }, [livePids, throttlePct, vehicle.combustible, canBitrateKbps, manualScopeFaults, state.activeFaultCodes]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-mode", darkMode ? "dark" : "light");
    try {
      localStorage.setItem("ddk_theme", theme);
      localStorage.setItem("ddk_mode", darkMode ? "dark" : "light");
    } catch {}
  }, [theme, darkMode]);

  useEffect(() => {
    window.DidakSimTracker?.start("escaner_obd", {
      runMode: isExam ? "exam_lab" : "practice",
    });
    if (isExam && window.DidakTour?.isActive() && window.DidakTour.getActiveKey() === "escaner_obd") {
      window.DidakTour.stop("dismissed");
    }
  }, [isExam]);

  useEffect(() => {
    if (modeRef.current !== "practice") return;
    window.DidakTour?.maybeAutoStart("escaner_obd", {
      delayMs: 750,
      ctx: { isExam: () => modeRef.current !== "practice", setView: setToolView },
      guard: () => modeRef.current === "practice",
    });
  }, []);

  useEffect(() => {
    if (!isExam || state.examSubmitted) return;
    const totalSec = state.mode === "exam_4" ? 240 : 600;
    setExamRemainingSec(totalSec);
    const id = window.setInterval(() => {
      setExamRemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isExam, state.mode, state.examSeed, state.examSubmitted]);

  function changeLang(next: Lang) {
    setLang(next);
    try {
      localStorage.setItem("simulador_lang", next);
      window.dispatchEvent(new CustomEvent("sim:langchange", { detail: { lang: next } }));
    } catch {}
    window.DidakTour?.refreshLanguage();
  }

  function switchMode(mode: ScannerMode) {
    setActiveTestResult("");
    setSelectedDiagnosis("");
    setScreen("home");
    if (mode === "practice") {
      setState(createInitialState(state.vehicleId, "practice"));
    } else {
      const seed = (Date.now() ^ 0x5a5a) >>> 0;
      setState(startExamSession(state.vehicleId, mode, seed));
    }
  }

  function switchVehicle(vehId: string) {
    setActiveTestResult("");
    setSelectedDiagnosis("");
    setScreen("home");
    if (isExam) {
      const seed = (Date.now() ^ 0x3c3c) >>> 0;
      setState(startExamSession(vehId, state.mode as "exam_4" | "exam_10", seed));
    } else {
      setState(createInitialState(vehId, "practice"));
    }
  }

  function handleOpenScreen(next: TabletScreen) {
    setScreen(next);
    if (next === "live_data") {
      setState((prev) => ({ ...prev, liveDataViewed: true }));
    } else if (next === "freeze_frame") {
      setState((prev) => ({ ...prev, freezeFrameViewed: true }));
    }
  }

  function handleSubmitExam() {
    const result = evaluateExamRubric(state, selectedDiagnosis);
    setState((prev) => ({ ...prev, examSubmitted: true, examResult: result }));
    setScreen("report");
    window.DidakSimTracker?.finish("escaner_obd", {
      runMode: "exam_lab",
      completionStatus: "completed",
      scorePct: result.score,
      xpAwarded: result.passed ? 120 : 40,
      metrics: {
        vehicleId: state.vehicleId,
        mode: state.mode,
        score: result.score,
        receiptCode: result.receiptCode,
      },
    });
  }

  function handleSavePracticeRun() {
    window.DidakSimTracker?.finish("escaner_obd", {
      runMode: "practice",
      completionStatus: "completed",
      scorePct: 100,
      xpAwarded: 60,
      metrics: {
        vehicleId: state.vehicleId,
        storedDtcs: counters.storedDtcsCount,
        driveCycles: state.driveCycles,
      },
    });
  }

  const formatMmSs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div>
      <header className="esc-topbar">
        <div className="esc-brand">
          <a
            className="esc-btn"
            href="../../index.html"
            onClick={(ev) => {
              if (isExam && !state.examSubmitted && !window.confirm(t.exam_leave_confirm)) {
                ev.preventDefault();
              }
            }}
          >
            {t.back_home}
          </a>
          <a
            className="esc-btn"
            href="../../hub.html"
            onClick={(ev) => {
              if (isExam && !state.examSubmitted && !window.confirm(t.exam_leave_confirm)) {
                ev.preventDefault();
              }
            }}
          >
            {t.back_hub}
          </a>
          <div>
            <h1>{t.title}</h1>
            <small>{t.subtitle}</small>
          </div>
        </div>
        <div className="esc-controls" data-tour="escaner.modes">
          <button
            type="button"
            className={`esc-btn ${state.mode === "practice" ? "esc-btn--primary" : ""}`}
            onClick={() => switchMode("practice")}
          >
            {t.mode_practice}
          </button>
          <button
            type="button"
            className={`esc-btn ${state.mode === "exam_4" ? "esc-btn--primary" : ""}`}
            onClick={() => switchMode("exam_4")}
          >
            {t.mode_exam_4}
          </button>
          <button
            type="button"
            className={`esc-btn ${state.mode === "exam_10" ? "esc-btn--primary" : ""}`}
            onClick={() => switchMode("exam_10")}
          >
            {t.mode_exam_10}
          </button>

          <div className="esc-dots" role="group" aria-label="Temas">
            {THEMES.map((th) => (
              <button
                key={th.id}
                type="button"
                className="esc-dot"
                style={{ background: th.color }}
                aria-pressed={theme === th.id}
                onClick={() => setTheme(th.id)}
              />
            ))}
          </div>
          <button type="button" className="esc-btn" onClick={() => setDarkMode((d) => !d)}>
            {darkMode ? "🌙" : "☀️"}
          </button>
          {(["es", "en", "zh"] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              className={`esc-btn ${lang === l ? "is-active" : ""}`}
              onClick={() => changeLang(l)}
            >
              {l.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            className="ddk-tour-launch-btn ddk-tour-launch-btn--accent"
            aria-label={t.tour_btn}
            title={t.tour_btn}
            onClick={() =>
              window.DidakTour?.start("escaner_obd", {
                manual: true,
                ctx: { isExam: () => modeRef.current !== "practice", setView: setToolView },
              })
            }
          >
            🎓 {t.tour_btn}
          </button>
        </div>
      </header>

      <main className="esc-layout">
        {/* COLUMNA IZQUIERDA: VEHÍCULO Y FALLAS */}
        <section className="esc-panel esc-panel--left">
          <h2>{t.panel_faults}</h2>
          <label style={{ fontSize: "0.78rem", fontWeight: 700 }}>{t.vehicle_label}</label>
          <select
            className="esc-select"
            data-tour="escaner.vehicle"
            value={state.vehicleId}
            onChange={(e) => switchVehicle(e.target.value)}
          >
            {VEHICLES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.marca} {v.modelo} ({v.anio}) · {v.combustible_label}
              </option>
            ))}
          </select>

          <div style={{ fontSize: "0.75rem", color: "var(--ddk-text-secondary)" }}>
            <div><strong>Protocolo:</strong> {vehicle.protocolo}</div>
            <div>
              <strong>VIN:</strong> <code>{vehicle.vin}</code>{" "}
              {validateVinIso3779(vehicle.vin) ? "✓" : "✗"} ({t.vin_valid})
            </div>
            <div><strong>Módulos:</strong> {vehicle.modulos.join(", ")}</div>
          </div>

          <button
            type="button"
            className="esc-btn"
            onClick={() => setState((s) => advanceDriveCycle(s))}
          >
            🔄 {t.advance_cycle} (#{state.driveCycles})
          </button>

          <div data-tour="escaner.throttle" style={{ padding: "8px", borderRadius: "8px", background: "rgba(255,255,255,0.03)", fontSize: "0.78rem" }}>
            <label style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{t.throttle_load}</span>
              <strong>{throttlePct}% ({scopeParams.rpm} RPM)</strong>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={throttlePct}
              onChange={(e) => setThrottlePct(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          {isExam ? (
            <div
              style={{
                padding: "12px",
                borderRadius: "10px",
                background: "rgba(249, 190, 2, 0.14)",
                border: "1px solid rgba(249, 190, 2, 0.45)",
                fontSize: "0.82rem",
              }}
            >
              <strong>⏱ {formatMmSs(examRemainingSec)}</strong>
              <p style={{ margin: "6px 0 0" }}>{t.exam_opaque_note}</p>
            </div>
          ) : (
            <div className="esc-fault-list" data-tour="escaner.faults">
              {vehicleDtcs.map((d) => {
                const isOn = state.activeFaultCodes.includes(d.codigo);
                return (
                  <div key={d.codigo} className={`esc-fault-item ${isOn ? "is-on" : ""}`}>
                    <div>
                      <strong><code>{d.codigo}</code></strong> · <small>{d.modulo}</small>{" "}
                      <span className={`esc-badge esc-badge--${d.procedencia}`}>{d.procedencia}</span>
                      <div style={{ fontSize: "0.75rem", opacity: 0.9 }}>{d.descripcion}</div>
                      <small style={{ opacity: 0.7 }}>PIDs: {d.altera.pids.join(", ")}</small>
                    </div>
                    <button
                      type="button"
                      className={`esc-btn ${isOn ? "esc-btn--danger" : ""}`}
                      onClick={() =>
                        setState((s) => (isOn ? deactivateFault(s, d.codigo) : activateFault(s, d.codigo)))
                      }
                    >
                      {isOn ? "Reparar" : "Activar"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* COLUMNA CENTRAL: TABLETA DE DIAGNÓSTICO (NOMINATIVO, SIN LOGO DE TERCERO) */}
        <section className="esc-tablet-bezel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
            <strong style={{ fontSize: "0.85rem", letterSpacing: "0.06em" }}>
              DIDAKTIKOS DIAGNOSTIC TABLET · OBD-II / CAN / OSCILOSCOPIO 4CH
            </strong>
            <div data-tour="escaner.views" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={`esc-btn ${toolView === "scanner" ? "esc-btn--primary" : ""}`}
                onClick={() => setToolView("scanner")}
              >
                {t.tab_scanner}
              </button>
              <button
                type="button"
                className={`esc-btn ${toolView === "scope" ? "esc-btn--primary" : ""}`}
                onClick={() => setToolView("scope")}
              >
                {t.tab_scope}
              </button>
              <button
                type="button"
                className={`esc-btn ${toolView === "can" ? "esc-btn--primary" : ""}`}
                onClick={() => setToolView("can")}
              >
                {t.tab_can}
              </button>
              <button
                type="button"
                className="ddk-tour-launch-btn ddk-tour-launch-btn--accent"
                aria-label={t.tour_btn}
                title={t.tour_btn}
                onClick={() =>
                  window.DidakTour?.start("escaner_obd", {
                    manual: true,
                    ctx: { isExam: () => modeRef.current !== "practice", setView: setToolView },
                  })
                }
              >
                🎓 {t.tour_btn}
              </button>
            </div>
            <span style={{ fontSize: "0.76rem", color: state.vciConnected ? "#38e5c4" : "#94a3b8" }}>
              ● {state.vciConnected ? t.vci_connected : t.vci_disconnected}
            </span>
          </div>

          {toolView !== "scanner" ? (
            <div className="esc-tablet-screen" data-tour="escaner.screen">
              <OscilloscopePanel
                params={scopeParams}
                initialSubTab={toolView === "can" ? "can" : "scope"}
                isExam={isExam}
                onToggleScopeFault={(fid) =>
                  setManualScopeFaults((prev) => (prev.includes(fid) ? prev.filter((x) => x !== fid) : [...prev, fid]))
                }
                onSetScopeFaults={setManualScopeFaults}
                onChangeBitrate={setCanBitrateKbps}
              />
            </div>
          ) : (
            <>

          <div className="esc-tablet-nav" data-tour="escaner.nav">
            <button
              type="button"
              className={`esc-btn ${state.vciConnected ? "esc-btn--primary" : ""}`}
              onClick={() => {
                setState((s) => connectVci(s));
                handleOpenScreen("vci");
              }}
            >
              {state.vciConnected ? t.vci_connected : t.connect_vci}
            </button>
            <button
              type="button"
              className={`esc-btn ${screen === "topology" ? "is-active" : ""}`}
              disabled={!state.vciConnected}
              onClick={() => {
                setState((s) => scanAllModules(readAutoVin(s)));
                handleOpenScreen("topology");
              }}
            >
              {t.scan_modules}
            </button>
            <button
              type="button"
              className={`esc-btn ${screen === "dtcs" ? "is-active" : ""}`}
              disabled={!state.vciConnected}
              onClick={() => handleOpenScreen("dtcs")}
            >
              {t.read_dtcs}
            </button>
            <button
              type="button"
              className={`esc-btn ${screen === "live_data" ? "is-active" : ""}`}
              disabled={!state.vciConnected}
              onClick={() => handleOpenScreen("live_data")}
            >
              {t.live_data}
            </button>
            <button
              type="button"
              className={`esc-btn ${screen === "freeze_frame" ? "is-active" : ""}`}
              disabled={!state.vciConnected}
              onClick={() => handleOpenScreen("freeze_frame")}
            >
              {t.freeze_frame}
            </button>
            <button
              type="button"
              className={`esc-btn ${screen === "active_tests" ? "is-active" : ""}`}
              disabled={!state.vciConnected}
              onClick={() => handleOpenScreen("active_tests")}
            >
              {t.active_tests}
            </button>
            <button
              type="button"
              className={`esc-btn ${screen === "diagnosis" || screen === "report" ? "is-active" : ""}`}
              disabled={!state.vciConnected}
              onClick={() => handleOpenScreen("diagnosis")}
            >
              {t.diagnosis_tab}
            </button>
          </div>

          <div className="esc-tablet-screen">
            {screen === "home" && (
              <div>
                <h3>Bienvenido al Escáner Virtual Didaktikos</h3>
                <p>1. Conecta el VCI para enlazar el bus CAN 500 kbit/s (ISO 15765-4).</p>
                <p>2. Lee el Auto-VIN y escanea la topología de módulos del vehículo.</p>
                <p>3. Interpreta DTCs (03/07/0A), Datos en Vivo (01), Cuadro Congelado (02) y Pruebas Activas.</p>
              </div>
            )}

            {screen === "vci" && (
              <div>
                <h3>Enlace VCI · {vehicle.marca} {vehicle.modelo}</h3>
                <p>Protocolo activo: <strong>{vehicle.protocolo}</strong></p>
                <button
                  type="button"
                  className="esc-btn esc-btn--primary"
                  onClick={() => setState((s) => readAutoVin(s))}
                >
                  {t.auto_vin}
                </button>
                {state.vinRead && (
                  <p style={{ marginTop: "10px" }}>
                    VIN leído (Modo 09 PID 02): <code>{vehicle.vin}</code> · Año {vehicle.anio} · {vehicle.motor}
                  </p>
                )}
              </div>
            )}

            {screen === "topology" && (
              <div>
                <h3>Topología de Módulos ({vehicle.modulos.length})</h3>
                <table className="esc-table">
                  <thead>
                    <tr><th>Módulo</th><th>Estado</th><th>DTCs</th></tr>
                  </thead>
                  <tbody>
                    {vehicle.modulos.map((m) => {
                      const count = state.storedDtcs.filter((d) => d.module === m).length;
                      return (
                        <tr key={m}>
                          <td><strong>{m}</strong></td>
                          <td>{count > 0 ? "⚠ Falla detectada" : "✓ Sin fallas"}</td>
                          <td>{count}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {screen === "dtcs" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <h3 style={{ margin: 0 }}>Códigos DTC ({state.storedDtcs.length})</h3>
                  <button
                    type="button"
                    className="esc-btn esc-btn--danger"
                    onClick={() => setState((s) => clearDtcs(s))}
                  >
                    {t.clear_dtcs}
                  </button>
                </div>
                {state.storedDtcs.length === 0 ? (
                  <p>Sin códigos de falla almacenados en memoria.</p>
                ) : (
                  <table className="esc-table">
                    <thead>
                      <tr><th>Código</th><th>Módulo</th><th>Estado</th><th>Procedencia</th><th>Descripción</th></tr>
                    </thead>
                    <tbody>
                      {state.storedDtcs.map((d) => {
                        const meta = getDtcByCode(d.code);
                        return (
                          <tr key={d.code}>
                            <td><code><strong>{d.code}</strong></code></td>
                            <td>{d.module}</td>
                            <td><strong>{d.status.toUpperCase()}</strong></td>
                            <td>
                              {meta && (
                                <span className={`esc-badge esc-badge--${meta.procedencia}`}>
                                  {t[`origin_${meta.procedencia}`]} {meta.cita || ""}
                                </span>
                              )}
                            </td>
                            <td>{meta?.descripcion || "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {screen === "live_data" && (
              <div>
                <h3>Datos en Vivo · Modo 01 (20 PIDs deterministas)</h3>
                <table className="esc-table">
                  <thead>
                    <tr><th>PID</th><th>Parámetro</th><th>Valor</th><th>Rango</th></tr>
                  </thead>
                  <tbody>
                    {PID_CATALOG.map((p) => (
                      <tr key={p.pid}>
                        <td><code>01-{p.pid}</code></td>
                        <td>{p.nombre}</td>
                        <td><strong>{livePids[p.pid]} {p.unidad}</strong></td>
                        <td><small>{p.min} .. {p.max} {p.unidad}</small></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {screen === "freeze_frame" && (
              <div>
                <h3>Cuadro Congelado · Modo 02</h3>
                {(() => {
                  const firstWithFf = state.storedDtcs.find((d) => d.freezeFrame);
                  if (!firstWithFf || !firstWithFf.freezeFrame) {
                    return <p>Sin cuadro congelado registrado (requiere DTC con Freeze Frame activo).</p>;
                  }
                  const ff = firstWithFf.freezeFrame;
                  return (
                    <div>
                      <p>Captura asociada al DTC <code>{firstWithFf.code}</code>:</p>
                      <table className="esc-table">
                        <thead><tr><th>PID</th><th>Parámetro</th><th>Valor congelado</th></tr></thead>
                        <tbody>
                          {PID_CATALOG.filter((p) => p.uso === "vivo+congelado" || p.pid === "42").map((p) => (
                            <tr key={p.pid}>
                              <td><code>02-{p.pid}</code></td>
                              <td>{p.nombre}{p.pid === "42" ? " (extensión equipo)" : ""}</td>
                              <td><strong>{ff[p.pid]} {p.unidad}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>
            )}

            {screen === "active_tests" && (
              <div>
                <h3>Pruebas Activas (Modo 08 / UDS 0x2F)</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                  {[
                    { id: "cooling_fan", label: "Activar Electroventilador" },
                    { id: "fuel_pump", label: "Activar Bomba / Relé" },
                    { id: "hv_contactor", label: "Prueba Contactor AT (NEV)" },
                  ].map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      className="esc-btn esc-btn--primary"
                      onClick={() => {
                        const res = runActiveTest(state, act.id);
                        setState(res.state);
                        setActiveTestResult(res.resultText);
                      }}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
                {activeTestResult && (
                  <div style={{ padding: "10px", borderRadius: "8px", background: "rgba(124, 219, 213, 0.1)" }}>
                    <strong>Resultado:</strong> {activeTestResult}
                  </div>
                )}
              </div>
            )}

            {screen === "diagnosis" && (
              <div>
                <h3>Dictamen Técnico y Cierre</h3>
                <label style={{ display: "block", fontSize: "0.82rem", marginBottom: "6px" }}>
                  Selecciona el código raíz diagnosticado:
                </label>
                <select
                  className="esc-select"
                  value={selectedDiagnosis}
                  onChange={(e) => setSelectedDiagnosis(e.target.value)}
                >
                  <option value="">-- Seleccionar DTC --</option>
                  {vehicleDtcs.map((d) => (
                    <option key={d.codigo} value={d.codigo}>
                      {d.codigo} · {d.descripcion}
                    </option>
                  ))}
                </select>
                <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                  {isExam ? (
                    <button
                      type="button"
                      className="esc-btn esc-btn--primary"
                      disabled={!selectedDiagnosis || state.examSubmitted}
                      onClick={handleSubmitExam}
                    >
                      {t.submit_exam}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="esc-btn esc-btn--primary"
                      onClick={() => {
                        handleSavePracticeRun();
                        setScreen("report");
                      }}
                    >
                      Generar reporte de práctica
                    </button>
                  )}
                </div>
              </div>
            )}

            {screen === "report" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3>Reporte de Diagnóstico</h3>
                  <button type="button" className="esc-btn" onClick={() => window.print()}>
                    🖨 {t.print_report}
                  </button>
                </div>
                <p><strong>Vehículo:</strong> {vehicle.marca} {vehicle.modelo} ({vehicle.anio}) · VIN <code>{vehicle.vin}</code></p>
                <p><strong>DTCs en memoria:</strong> {state.storedDtcs.map((d) => `${d.code} (${d.status})`).join(", ") || "Ninguno"}</p>
                {state.examResult && (
                  <div style={{ padding: "12px", borderRadius: "10px", background: "rgba(2, 200, 167, 0.12)" }}>
                    <strong>Recibo:</strong> <code>{state.examResult.receiptCode}</code> ·{" "}
                    <strong>Puntaje:</strong> {state.examResult.score} / 100 ({state.examResult.passed ? "APROBADO" : "REPROBADO"})
                    <ul style={{ margin: "8px 0 0" }}>
                      <li>VCI y Escaneo: {state.examResult.dimensions.vciAndScan} / 25</li>
                      <li>Datos en Vivo y Freeze Frame: {state.examResult.dimensions.liveAndFreeze} / 25</li>
                      <li>Prueba Activa: {state.examResult.dimensions.activeTest} / 20</li>
                      <li>Dictamen Correcto: {state.examResult.dimensions.diagnosisAndOrder} / 30</li>
                      <li>Penalización borrado prematuro: -{state.examResult.penalty}</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
            </>
          )}
        </section>

        {/* COLUMNA DERECHA: CONTADORES DERIVADOS Y TRAZA CAN/UDS */}
        <aside className="esc-panel esc-panel--right">
          <h2>{t.panel_status}</h2>
          <div className="esc-kpi-grid">
            <div className="esc-kpi">
              <span>{t.active_faults}</span>
              <strong>{isExam && !state.examSubmitted ? "?" : counters.activeFaultsCount}</strong>
            </div>
            <div className="esc-kpi">
              <span>{t.stored_dtcs}</span>
              <strong>{counters.storedDtcsCount}</strong>
            </div>
            <div className="esc-kpi">
              <span>{t.faulty_modules}</span>
              <strong>{counters.faultyModulesCount}</strong>
            </div>
            <div className="esc-kpi">
              <span>{t.mil_status}</span>
              <strong className={counters.milOn ? "esc-mil-on" : "esc-mil-off"}>
                {counters.milOn ? t.mil_on : t.mil_off}
              </strong>
            </div>
          </div>

          <div style={{ fontSize: "0.78rem" }}>
            <strong>Módulos afectados:</strong>{" "}
            {counters.faultyModules.length > 0 ? counters.faultyModules.join(", ") : "Ninguno"}
          </div>

          <h2 style={{ marginTop: "6px" }}>Traza CAN / UDS</h2>
          <div className="esc-log">
            {state.protocolLog.slice(-18).map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </aside>
      </main>

      <footer className="esc-disclaimer">{t.disclaimer}</footer>
    </div>
  );
}
