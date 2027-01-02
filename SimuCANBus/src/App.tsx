import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  FileCode2,
  FileUp,
  Filter,
  Globe,
  Play,
  Radio,
  Square,
  Terminal,
  Table2,
  Usb,
} from 'lucide-react';
import { CanFrameHub } from './core/canHub';
import { createDefaultInitConfig, findBaudratePreset, SJA1000_BAUDRATES } from './core/sja1000';
import type {
  CanFrame,
  CanWorkMode,
  SerialLogEntry,
  SerialTransportSettings,
  TransportKind,
  VciBoardInfo,
  VciCanStatus,
  VciErrInfo,
  VciFilterRecord,
  VciInitConfig,
  WsCanetSettings,
} from './core/types';
import { TRANSLATIONS, type UiLang } from './i18n/translations';
import { BusUsageMonitor, type BusUsageStats } from './modules/busUsage';
import {
  BUILTIN_EV_DBC,
  parseDbc,
  type DbcDatabase,
  type DbcProtocolMode,
} from './modules/dbcParser';
import {
  encodeZlgCanFile,
  formatFramesToCsv,
  formatFramesToTxt,
  triggerBlobDownload,
} from './modules/fileFormats';
import type { ICanTransport, TransmitRequest } from './transports/types';
import { VirtualEvBusTransport } from './transports/virtualBusTransport';
import { isWebSerialSupported, WebSerialTransport } from './transports/webSerialTransport';
import { WsCanetTransport } from './transports/wsBridgeTransport';
import { FrameMonitor } from './components/FrameMonitor';
import { TransmitPanel } from './components/TransmitPanel';
import { DbcAnalyzerPanel } from './components/DbcAnalyzerPanel';
import { BusUsagePanel } from './components/BusUsagePanel';
import { ErrorDiagPanel } from './components/ErrorDiagPanel';
import {
  FileSenderPanel,
  FiltersBoardPanel,
  RecorderPanel,
  SerialTerminalPanel,
} from './components/ToolsPanels';

type MainTab =
  | 'monitor'
  | 'dbc'
  | 'busUsage'
  | 'errors'
  | 'fileSender'
  | 'recorder'
  | 'filters'
  | 'serial';

const RANGE_FILTER_KEY = 'simucanbus.rangeFilters.v1';

export const App: React.FC = () => {
  const [lang, setLang] = useState<UiLang>(() => {
    try {
      const saved = localStorage.getItem('simulador_lang');
      if (saved === 'es' || saved === 'en' || saved === 'zh') return saved;
    } catch {
      // ignore
    }
    return 'es';
  });
  const handleLangChange = (next: UiLang) => {
    setLang(next);
    try {
      localStorage.setItem('simulador_lang', next);
    } catch {
      // ignore
    }
  };
  const t = useCallback((key: string) => TRANSLATIONS[lang][key] ?? key, [lang]);

  useEffect(() => {
    const dt = (window as unknown as {
      DidakTour?: {
        maybeAutoStart: (k: string, o?: { delayMs?: number }) => void;
        refreshLanguage: () => void;
      };
    }).DidakTour;
    dt?.maybeAutoStart('simucanbus', { delayMs: 750 });
  }, []);

  useEffect(() => {
    const dt = (window as unknown as { DidakTour?: { refreshLanguage: () => void } }).DidakTour;
    dt?.refreshLanguage();
  }, [lang]);

  const [activeTab, setActiveTab] = useState<MainTab>('monitor');
  const [transportKind, setTransportKind] = useState<TransportKind>('virtual-ev');
  const [initConfig, setInitConfig] = useState<VciInitConfig>(() => createDefaultInitConfig(250000));
  const [serialSettings, setSerialSettings] = useState<SerialTransportSettings>({
    protocol: 'slcan',
    serialBaudRate: 115200,
    dataBits: 8,
    stopBits: 1,
    parity: 'none',
    flowControl: 'none',
    autoInitSlcan: true,
  });
  const [wsSettings, setWsSettings] = useState<WsCanetSettings>({
    url: 'ws://127.0.0.1:8080',
    workMode: 'client',
    remoteIp: '192.168.1.10',
    remotePort: 4001,
  });

  const [connected, setConnected] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  // Frame Hub + reactive state
  const hubRef = useRef<CanFrameHub>(new CanFrameHub());
  const busUsageRef = useRef<BusUsageMonitor>(new BusUsageMonitor());
  const transportRef = useRef<ICanTransport | null>(null);
  const unsubTransportRef = useRef<Array<() => void>>([]);

  const [frames, setFrames] = useState<CanFrame[]>([]);
  const [counters, setCounters] = useState({ rx: 0, tx: 0, buffered: 0 });
  const [busStats, setBusStats] = useState<BusUsageStats>({
    currentLoadPercent: 0,
    peakLoadPercent: 0,
    fps: 0,
    rxFps: 0,
    txFps: 0,
    bitsPerSec: 0,
    history: [],
  });
  const [canStatus, setCanStatus] = useState<VciCanStatus>({
    errInterrupt: 0,
    regMode: 0,
    regStatus: 0x3c,
    regALCapture: 0,
    regECCapture: 0,
    regEWLimit: 96,
    regRECounter: 0,
    regTECounter: 0,
    busState: 'ACTIVE',
  });
  const [boardInfo, setBoardInfo] = useState<VciBoardInfo>({
    hwVersion: 'V2.33',
    fwVersion: 'V3.10-EV',
    drVersion: 'V1.00',
    inVersion: 'V1.01',
    irqNum: 0,
    canNum: 2,
    serialNum: 'SIMU-EV-2026-001',
    hwType: 'Virtual EV CANTest Bus (J1939 + CANopen)',
  });
  const [errorLog, setErrorLog] = useState<VciErrInfo[]>([]);
  const [serialLogs, setSerialLogs] = useState<SerialLogEntry[]>([]);

  // DBC Engine state
  const [dbc, setDbc] = useState<DbcDatabase>(() =>
    parseDbc(BUILTIN_EV_DBC, 'ev_electromovilidad_j1939.dbc')
  );
  const [dbcMode, setDbcMode] = useState<DbcProtocolMode>('J1939');

  // Range Filters (plugin_usbcane.dll)
  const [rangeFilters, setRangeFilters] = useState<VciFilterRecord[]>(() => {
    try {
      const saved = localStorage.getItem(RANGE_FILTER_KEY);
      if (saved) return JSON.parse(saved) as VciFilterRecord[];
    } catch {
      // ignore
    }
    return [];
  });
  const [rangeFiltersEnabled, setRangeFiltersEnabled] = useState(false);

  // Real-time Recorder (FrameSaveAs.dll)
  const [recording, setRecording] = useState(false);
  const recordingRef = useRef(false);
  recordingRef.current = recording;
  const [recordFormat, setRecordFormat] = useState<'csv' | 'txt' | 'can'>('csv');
  const recordFormatRef = useRef<'csv' | 'txt' | 'can'>('csv');
  recordFormatRef.current = recordFormat;
  const recordedBufferRef = useRef<CanFrame[]>([]);
  const [recordedCount, setRecordedCount] = useState(0);
  const [recordedParts, setRecordedParts] = useState(0);

  // Persist range filters
  useEffect(() => {
    try {
      localStorage.setItem(RANGE_FILTER_KEY, JSON.stringify(rangeFilters));
    } catch {
      // ignore
    }
    transportRef.current?.setFilterRanges(rangeFilters, rangeFiltersEnabled);
  }, [rangeFilters, rangeFiltersEnabled]);

  // Periodic UI flush (100 ms cadence matching cantest.exe SetTimer(0xb, 100ms)) + 1s BusUsage tick
  useEffect(() => {
    const uiTimer = setInterval(() => {
      if (!pausedRef.current) {
        setFrames([...hubRef.current.getSnapshot()]);
      }
      setCounters(hubRef.current.getCounters());
      setRecordedCount(recordedBufferRef.current.length);
    }, 100);

    const busTimer = setInterval(() => {
      setBusStats(busUsageRef.current.sample(initConfig.baudrateBps));
    }, 1000);

    return () => {
      clearInterval(uiTimer);
      clearInterval(busTimer);
    };
  }, [initConfig.baudrateBps]);

  // Clean shutdown on unmount
  useEffect(() => {
    return () => {
      unsubTransportRef.current.forEach((u) => u());
      void transportRef.current?.closeDevice();
    };
  }, []);

  const handleIncomingFrames = useCallback((batch: CanFrame[]) => {
    hubRef.current.publish(batch);
    busUsageRef.current.ingest(batch);

    if (recordingRef.current) {
      recordedBufferRef.current.push(...batch);
      const fmt = recordFormatRef.current;
      const limit = fmt === 'csv' ? 65536 : fmt === 'txt' ? 10000 : 100000;
      if (recordedBufferRef.current.length >= limit) {
        const chunk = recordedBufferRef.current.splice(0, limit);
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        if (fmt === 'csv') {
          triggerBlobDownload(formatFramesToCsv(chunk), `cantest_part_${stamp}.csv`, 'text/csv;charset=utf-8');
        } else if (fmt === 'txt') {
          triggerBlobDownload(formatFramesToTxt(chunk), `cantest_part_${stamp}.txt`, 'text/plain;charset=utf-8');
        } else {
          const bin = encodeZlgCanFile(chunk);
          triggerBlobDownload(bin as unknown as BlobPart, `cantest_part_${stamp}.can`, 'application/octet-stream');
        }
        setRecordedParts((p) => p + 1);
      }
    }
  }, []);

  const disconnect = useCallback(async () => {
    unsubTransportRef.current.forEach((u) => u());
    unsubTransportRef.current = [];
    if (transportRef.current) {
      await transportRef.current.closeDevice();
      transportRef.current = null;
    }
    setConnected(false);
  }, []);

  const connectAndStart = async () => {
    setBannerError(null);
    await disconnect();

    let transport: ICanTransport;
    if (transportKind === 'web-serial') {
      transport = new WebSerialTransport(serialSettings);
    } else if (transportKind === 'ws-canet') {
      transport = new WsCanetTransport(wsSettings);
    } else {
      transport = new VirtualEvBusTransport();
    }

    transport.setFilterRanges(rangeFilters, rangeFiltersEnabled);
    const unsubs: Array<() => void> = [
      transport.onFrames(handleIncomingFrames),
      transport.onError((err) => setErrorLog((prev) => [...prev.slice(-199), err])),
      transport.onStatus((st) => setCanStatus(st)),
    ];
    if (transport.onSerialLog) {
      unsubs.push(
        transport.onSerialLog((entry) => setSerialLogs((prev) => [...prev.slice(-299), entry]))
      );
    }
    unsubTransportRef.current = unsubs;
    transportRef.current = transport;

    try {
      await transport.openDevice();
      await transport.initCAN(initConfig);
      await transport.startCAN();
      setBoardInfo(transport.readBoardInfo());
      setCanStatus(transport.readCANStatus());
      setConnected(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setBannerError(msg);
      await disconnect();
    }
  };

  const handleTransmit = useCallback(async (reqs: TransmitRequest[]) => {
    if (!transportRef.current) return 0;
    try {
      return await transportRef.current.transmit(reqs);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : String(err));
      return 0;
    }
  }, []);

  const handleClearAll = () => {
    hubRef.current.clear();
    setFrames([]);
    setCounters({ rx: 0, tx: 0, buffered: 0 });
  };

  const handleBaudChange = (bps: number) => {
    const preset = findBaudratePreset(bps);
    const next: VciInitConfig = {
      ...initConfig,
      baudrateBps: preset.bps,
      timing0: preset.btr0,
      timing1: preset.btr1,
    };
    setInitConfig(next);
    if (connected && transportRef.current) {
      void transportRef.current.initCAN(next);
    }
  };

  const handleUpdateInitConfig = (patch: Partial<VciInitConfig>) => {
    const next = { ...initConfig, ...patch };
    setInitConfig(next);
    if (connected && transportRef.current) {
      void transportRef.current.initCAN(next);
    }
  };

  const webSerialOk = useMemo(() => isWebSerialSupported(), []);

  return (
    <div className="app-shell">
      {/* Top Branding Bar */}
      <header className="topbar">
        <div className="brand">
          <a
            href="../../index.html"
            className="btn btn-sm"
            style={{ textDecoration: 'none' }}
          >
            {t('backToHome')}
          </a>
          <a
            href="../../hub.html"
            className="btn btn-sm"
            style={{ textDecoration: 'none' }}
          >
            {t('backToHub')}
          </a>
          <div className="brand-logo">CAN</div>
          <div>
            <div className="brand-title">{t('appTitle')}</div>
            <div className="brand-sub">{t('appSubtitle')}</div>
          </div>
        </div>

        <div className="ctrl-group" style={{ flexWrap: 'wrap' }}>
          <span className={`badge ${webSerialOk ? 'badge-cyan' : 'badge-amber'}`}>
            <Usb size={12} />
            {webSerialOk ? t('webSerialReady') : t('webSerialUnsupported')}
          </span>

          <span className={`badge ${connected ? 'badge-green' : 'badge-muted'}`}>
            <span className={`dot ${connected ? 'dot-green' : 'dot-red'}`} />
            {connected ? t('statusConnected') : t('statusStopped')}
          </span>

          <div className="ctrl-group">
            <Globe size={13} color="var(--text-2)" />
            <select value={lang} onChange={(e) => handleLangChange(e.target.value as UiLang)}>
              <option value="es">ES</option>
              <option value="en">EN</option>
              <option value="zh">中文</option>
            </select>
          </div>

          <button
            type="button"
            className="ddk-tour-launch-btn ddk-tour-launch-btn--accent"
            aria-label={t('tourBtn')}
            title={t('tourBtn')}
            onClick={() => {
              const dt = (window as unknown as { DidakTour?: { start: (k: string, o?: object) => void } }).DidakTour;
              dt?.start('simucanbus', { manual: true });
            }}
          >
            🎓 {t('tourBtn')}
          </button>
        </div>
      </header>

      {/* Hardware / Connection Controls Bar */}
      <div className="controls-bar" data-tour="simucanbus.bar">
        <div className="ctrl-group">
          <span className="ctrl-label">{t('transport')}</span>
          <select
            value={transportKind}
            disabled={connected}
            onChange={(e) => setTransportKind(e.target.value as TransportKind)}
          >
            <option value="virtual-ev">Simulador Bus EV (J1939 + CANopen)</option>
            <option value="web-serial">Web Serial API (SLCAN / Waveshare / ZLG)</option>
            <option value="ws-canet">CANET-TCP WebSocket Bridge (13B)</option>
          </select>
        </div>

        {transportKind === 'web-serial' && (
          <div className="ctrl-group">
            <span className="ctrl-label">Proto</span>
            <select
              value={serialSettings.protocol}
              disabled={connected}
              onChange={(e) =>
                setSerialSettings((s) => ({
                  ...s,
                  protocol: e.target.value as SerialTransportSettings['protocol'],
                }))
              }
            >
              <option value="slcan">SLCAN</option>
              <option value="waveshare-var">Waveshare Var</option>
              <option value="waveshare-fixed">Waveshare 20B</option>
              <option value="zlg-13b">ZLG 13B</option>
              <option value="ascii-csv">ASCII CSV</option>
            </select>
          </div>
        )}

        {transportKind === 'ws-canet' && (
          <div className="ctrl-group">
            <span className="ctrl-label">WS URL</span>
            <input
              type="text"
              className="mono"
              disabled={connected}
              value={wsSettings.url}
              onChange={(e) => setWsSettings((s) => ({ ...s, url: e.target.value }))}
              style={{ width: 175 }}
            />
          </div>
        )}

        <div className="ctrl-group">
          <span className="ctrl-label">{t('baudrate')}</span>
          <select
            value={initConfig.baudrateBps}
            onChange={(e) => handleBaudChange(Number(e.target.value))}
          >
            {SJA1000_BAUDRATES.map((b) => (
              <option key={b.bps} value={b.bps}>
                {b.label} (0x{b.btr0.toString(16).toUpperCase().padStart(2, '0')}/0x
                {b.btr1.toString(16).toUpperCase().padStart(2, '0')})
              </option>
            ))}
          </select>
        </div>

        <div className="ctrl-group">
          <span className="ctrl-label">{t('mode')}</span>
          <select
            value={initConfig.mode}
            onChange={(e) => handleUpdateInitConfig({ mode: Number(e.target.value) as CanWorkMode })}
          >
            <option value={0}>{t('modeNormal')}</option>
            <option value={1}>{t('modeListenOnly')}</option>
          </select>
        </div>

        <div className="sep" />

        {connected ? (
          <button className="btn btn-danger" onClick={disconnect}>
            <Square size={13} /> {t('stopReset')}
          </button>
        ) : (
          <button className="btn btn-success" onClick={connectAndStart}>
            <Play size={13} /> {t('connectStart')}
          </button>
        )}
      </div>

      {bannerError && (
        <div className="alert-banner">
          <span>{bannerError}</span>
          <button className="btn btn-sm" onClick={() => setBannerError(null)}>
            Cerrar
          </button>
        </div>
      )}

      {/* Module Tabs (FrmAnalysis.dll 5 tools + Monitor + Filters + Serial Terminal) */}
      <nav className="tabs-bar">
        <button
          data-tour="simucanbus.tab.monitor"
          className={`tab-btn ${activeTab === 'monitor' ? 'active' : ''}`}
          onClick={() => setActiveTab('monitor')}
        >
          <Table2 size={14} /> {t('tabMonitor')}
        </button>
        <button
          data-tour="simucanbus.tab.dbc"
          className={`tab-btn ${activeTab === 'dbc' ? 'active' : ''}`}
          onClick={() => setActiveTab('dbc')}
        >
          <FileCode2 size={14} /> {t('tabDbc')}
        </button>
        <button
          data-tour="simucanbus.tab.busUsage"
          className={`tab-btn ${activeTab === 'busUsage' ? 'active' : ''}`}
          onClick={() => setActiveTab('busUsage')}
        >
          <Activity size={14} /> {t('tabBusUsage')} ({busStats.currentLoadPercent.toFixed(1)}%)
        </button>
        <button
          data-tour="simucanbus.tab.errors"
          className={`tab-btn ${activeTab === 'errors' ? 'active' : ''}`}
          onClick={() => setActiveTab('errors')}
        >
          <AlertTriangle size={14} /> {t('tabErrors')}
          {errorLog.length > 0 && <span className="badge badge-red">{errorLog.length}</span>}
        </button>
        <button
          data-tour="simucanbus.tab.fileSender"
          className={`tab-btn ${activeTab === 'fileSender' ? 'active' : ''}`}
          onClick={() => setActiveTab('fileSender')}
        >
          <FileUp size={14} /> {t('tabFileSender')}
        </button>
        <button
          data-tour="simucanbus.tab.recorder"
          className={`tab-btn ${activeTab === 'recorder' ? 'active' : ''}`}
          onClick={() => setActiveTab('recorder')}
        >
          <Radio size={14} color={recording ? 'var(--red)' : undefined} /> {t('tabRecorder')}
        </button>
        <button
          data-tour="simucanbus.tab.filters"
          className={`tab-btn ${activeTab === 'filters' ? 'active' : ''}`}
          onClick={() => setActiveTab('filters')}
        >
          <Filter size={14} /> {t('tabFilters')}
        </button>
        <button
          data-tour="simucanbus.tab.serial"
          className={`tab-btn ${activeTab === 'serial' ? 'active' : ''}`}
          onClick={() => setActiveTab('serial')}
        >
          <Terminal size={14} /> {t('tabSerial')}
        </button>
      </nav>

      {/* Active Workspace View */}
      <div className="workspace-body">
        {activeTab === 'monitor' && (
          <>
            <FrameMonitor
              frames={frames}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              onClear={handleClearAll}
              dbc={dbc}
              dbcMode={dbcMode}
              t={t}
            />
            <TransmitPanel connected={connected} onTransmit={handleTransmit} t={t} />
          </>
        )}

        {activeTab === 'dbc' && (
          <DbcAnalyzerPanel
            frames={frames}
            dbc={dbc}
            dbcMode={dbcMode}
            onChangeDbc={setDbc}
            onChangeMode={setDbcMode}
          />
        )}

        {activeTab === 'busUsage' && (
          <BusUsagePanel
            stats={busStats}
            initConfig={initConfig}
            onReset={() => {
              busUsageRef.current.reset();
              setBusStats(busUsageRef.current.sample(initConfig.baudrateBps));
            }}
          />
        )}

        {activeTab === 'errors' && (
          <ErrorDiagPanel
            status={canStatus}
            errors={errorLog}
            transportKind={transportKind}
            onClearErrors={() => setErrorLog([])}
            onInjectFault={(fault) => transportRef.current?.injectFault?.(fault)}
          />
        )}

        {activeTab === 'fileSender' && (
          <FileSenderPanel connected={connected} onTransmit={handleTransmit} />
        )}

        {activeTab === 'recorder' && (
          <RecorderPanel
            recording={recording}
            recordedFrames={recordedBufferRef.current.slice(0, recordedCount)}
            recordFormat={recordFormat}
            partCount={recordedParts}
            onChangeFormat={setRecordFormat}
            onStartStop={() => setRecording((r) => !r)}
            onClearRecorded={() => {
              recordedBufferRef.current = [];
              setRecordedCount(0);
              setRecordedParts(0);
            }}
          />
        )}

        {activeTab === 'filters' && (
          <FiltersBoardPanel
            initConfig={initConfig}
            onUpdateInitConfig={handleUpdateInitConfig}
            rangeFilters={rangeFilters}
            rangeFiltersEnabled={rangeFiltersEnabled}
            onChangeRangeFilters={(recs, en) => {
              setRangeFilters(recs);
              setRangeFiltersEnabled(en);
            }}
            boardInfo={boardInfo}
          />
        )}

        {activeTab === 'serial' && (
          <SerialTerminalPanel
            settings={serialSettings}
            onChangeSettings={setSerialSettings}
            logs={serialLogs}
            onClearLogs={() => setSerialLogs([])}
            canSendRaw={connected && transportKind === 'web-serial'}
            onSendRaw={async (txt, hex) => {
              await transportRef.current?.sendRawSerial?.(txt, hex);
            }}
          />
        )}
      </div>

      {/* Footer Statusbar */}
      <footer className="statusbar mono">
        <div className="ctrl-group">
          <span>{t('rxTotal')}: <strong style={{ color: 'var(--accent)' }}>{counters.rx}</strong></span>
          <span>{t('txTotal')}: <strong style={{ color: 'var(--amber)' }}>{counters.tx}</strong></span>
          <span>Buffer: {counters.buffered} / {hubRef.current.getMaxBufferSize()}</span>
          <span>Bus: <strong>{busStats.currentLoadPercent.toFixed(1)}%</strong> ({busStats.fps} fps)</span>
        </div>
        <div className="ctrl-group">
          <span>SJA1000: {canStatus.busState} (REC={canStatus.regRECounter} TEC={canStatus.regTECounter})</span>
          <span>DBC: {dbc.name} [{dbcMode}]</span>
        </div>
      </footer>
    </div>
  );
};
