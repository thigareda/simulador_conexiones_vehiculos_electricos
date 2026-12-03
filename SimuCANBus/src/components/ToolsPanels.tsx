import React, { useEffect, useRef, useState } from 'react';
import {
  Cpu,
  Download,
  FileUp,
  Filter,
  Play,
  Plus,
  Radio,
  Send,
  Square,
  Terminal,
  Trash2,
} from 'lucide-react';
import type {
  CanFrame,
  SerialLogEntry,
  SerialProtocolKind,
  SerialTransportSettings,
  VciBoardInfo,
  VciFilterRecord,
  VciInitConfig,
} from '../core/types';
import {
  decodeZlgCanFile,
  encodeZlgCanFile,
  formatFrameHexData,
  formatFramesToCsv,
  formatFramesToTxt,
  fragmentRawFileToFrames,
  triggerBlobDownload,
} from '../modules/fileFormats';
import type { TransmitRequest } from '../transports/types';
import { isWebSerialSupported } from '../transports/webSerialTransport';

/* ============================================================================
 * 1) FileSenderPanel (FileSender.dll: .can binary + Mode 0 Raw File 8B chunks)
 * ========================================================================== */
interface FileSenderPanelProps {
  connected: boolean;
  onTransmit: (frames: TransmitRequest[]) => Promise<number>;
}

export const FileSenderPanel: React.FC<FileSenderPanelProps> = ({ connected, onTransmit }) => {
  const [fileName, setFileName] = useState<string>('');
  const [fileMode, setFileMode] = useState<'can' | 'raw'>('can');
  const [rawTargetId, setRawTargetId] = useState('300');
  const [rawExt, setRawExt] = useState(false);
  const [intervalMs, setIntervalMs] = useState(50);
  const [loop, setLoop] = useState(false);
  const [loadedFrames, setLoadedFrames] = useState<TransmitRequest[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [playing, setPlaying] = useState(false);
  const [sentIndex, setSentIndex] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stopPlayback = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPlaying(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopPlayback();
    setFileName(file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());

    const decoded = decodeZlgCanFile(bytes);
    if (decoded.validMagic) {
      setFileMode('can');
      setLoadedFrames(decoded.frames);
      setSentIndex(0);
      setStatusMsg(`Cabecera "Zhiyuan CAN Data" válida · ${decoded.frames.length} tramas VCI_CAN_OBJ (24 B).`);
    } else {
      setFileMode('raw');
      const id = parseInt(rawTargetId.replace(/^0x/i, ''), 16) || 0x300;
      const chunks = fragmentRawFileToFrames(bytes, id, rawExt, 0);
      setLoadedFrames(chunks);
      setSentIndex(0);
      setStatusMsg(`Archivo binario crudo (Modo 0) · ${bytes.length} bytes fragmentados en ${chunks.length} tramas de 8 B.`);
    }
    e.target.value = '';
  };

  const startPlayback = () => {
    if (!connected || loadedFrames.length === 0) return;
    stopPlayback();
    setPlaying(true);
    let idx = 0;
    setSentIndex(0);

    timerRef.current = setInterval(async () => {
      if (idx >= loadedFrames.length) {
        if (loop) {
          idx = 0;
        } else {
          stopPlayback();
          return;
        }
      }
      await onTransmit([loadedFrames[idx]]);
      idx++;
      setSentIndex(idx);
    }, Math.max(10, intervalMs));
  };

  const pct = loadedFrames.length > 0 ? Math.round((sentIndex / loadedFrames.length) * 100) : 0;

  return (
    <div className="panel-scroll">
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-title">
          <span>Reproductor de Archivos CAN (FileSender.dll)</span>
          <span className="badge badge-muted">Soporta .can ("Zhiyuan CAN Data") y binario crudo</span>
        </div>

        <div className="tx-row" style={{ marginBottom: 12 }}>
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <FileUp size={14} /> Abrir archivo (.can / *.*)
            <input type="file" onChange={handleFileChange} style={{ display: 'none' }} />
          </label>

          <div className="ctrl-group">
            <span className="ctrl-label">ID Modo Crudo</span>
            <input
              type="text"
              className="mono"
              value={rawTargetId}
              onChange={(e) => setRawTargetId(e.target.value)}
              style={{ width: 85 }}
            />
          </div>

          <select value={rawExt ? 'ext' : 'std'} onChange={(e) => setRawExt(e.target.value === 'ext')}>
            <option value="std">Std 11b</option>
            <option value="ext">Ext 29b</option>
          </select>

          <div className="ctrl-group">
            <span className="ctrl-label">Intervalo (ms)</span>
            <input
              type="number"
              min={10}
              value={intervalMs}
              onChange={(e) => setIntervalMs(Math.max(10, Number(e.target.value)))}
              style={{ width: 70 }}
            />
          </div>

          <label className="ctrl-group" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} />
            Bucle
          </label>

          {playing ? (
            <button className="btn btn-danger" onClick={stopPlayback}>
              <Square size={13} /> Detener
            </button>
          ) : (
            <button
              className="btn btn-success"
              disabled={!connected || loadedFrames.length === 0}
              onClick={startPlayback}
            >
              <Play size={13} /> Reproducir ({loadedFrames.length})
            </button>
          )}
        </div>

        {statusMsg && (
          <div className="muted mono" style={{ marginBottom: 10 }}>
            <strong>{fileName}</strong> ({fileMode.toUpperCase()}) — {statusMsg}
          </div>
        )}

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="muted mono" style={{ marginTop: 4, fontSize: 11 }}>
          Progreso: {sentIndex} / {loadedFrames.length} ({pct}%)
        </div>
      </div>

      {loadedFrames.length > 0 && (
        <div className="card">
          <div className="card-title">Vista previa (primeras 50 tramas)</div>
          <div style={{ maxHeight: 280, overflow: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>ID</th>
                  <th>Fmt</th>
                  <th>DLC</th>
                  <th>Data (HEX)</th>
                </tr>
              </thead>
              <tbody>
                {loadedFrames.slice(0, 50).map((f, i) => (
                  <tr key={i}>
                    <td className="mono muted">{i + 1}</td>
                    <td className="mono">
                      0x{f.id.toString(16).toUpperCase().padStart(f.externFlag ? 8 : 3, '0')}
                    </td>
                    <td>{f.externFlag ? 'Ext' : 'Std'}</td>
                    <td className="mono">{f.dataLen}</td>
                    <td className="mono">{formatFrameHexData(f.data, f.dataLen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2) RecorderPanel (FrameSaveAs.dll: Real-Time CSV 65,536 / TXT 10,000 / .can)
 * ========================================================================== */
interface RecorderPanelProps {
  recording: boolean;
  recordedFrames: CanFrame[];
  recordFormat: 'csv' | 'txt' | 'can';
  partCount: number;
  onChangeFormat: (fmt: 'csv' | 'txt' | 'can') => void;
  onStartStop: () => void;
  onClearRecorded: () => void;
}

export const RecorderPanel: React.FC<RecorderPanelProps> = ({
  recording,
  recordedFrames,
  recordFormat,
  partCount,
  onChangeFormat,
  onStartStop,
  onClearRecorded,
}) => {
  const splitLimit = recordFormat === 'csv' ? 65536 : recordFormat === 'txt' ? 10000 : 100000;

  const handleDownload = () => {
    if (recordedFrames.length === 0) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    if (recordFormat === 'csv') {
      triggerBlobDownload(formatFramesToCsv(recordedFrames), `cantest_rt_${stamp}.csv`, 'text/csv;charset=utf-8');
    } else if (recordFormat === 'txt') {
      triggerBlobDownload(formatFramesToTxt(recordedFrames), `cantest_rt_${stamp}.txt`, 'text/plain;charset=utf-8');
    } else {
      const bin = encodeZlgCanFile(recordedFrames);
      triggerBlobDownload(bin as unknown as BlobPart, `cantest_rt_${stamp}.can`, 'application/octet-stream');
    }
  };

  return (
    <div className="panel-scroll">
      <div className="card">
        <div className="card-title">
          <span className="ctrl-group">
            <Radio size={15} color={recording ? 'var(--red)' : 'var(--text-2)'} />
            Grabación en Tiempo Real (FrameSaveAs.dll)
          </span>
          <span className={`badge ${recording ? 'badge-red' : 'badge-muted'}`}>
            {recording ? 'GRABANDO' : 'INACTIVO'}
          </span>
        </div>

        <p className="muted" style={{ marginTop: 0 }}>
          Replica la auto-rotación de <code>FrameSaveAs.dll</code>: descarga automática cada{' '}
          <strong>65,536 filas</strong> en CSV o <strong>10,000 filas</strong> en TXT con timestamp en segundos (
          <code>TimeStamp * 0.1 / 1000.0</code>, 4 decimales, UTF-8 sin BOM). También exporta formato binario
          legacy <code>.can</code>.
        </p>

        <div className="tx-row" style={{ marginBottom: 14 }}>
          <select
            value={recordFormat}
            disabled={recording}
            onChange={(e) => onChangeFormat(e.target.value as 'csv' | 'txt' | 'can')}
          >
            <option value="csv">CSV (auto-rotación 65,536 filas)</option>
            <option value="txt">TXT (auto-rotación 10,000 filas)</option>
            <option value="can">Binario .can (Zhiyuan CAN Data 24B)</option>
          </select>

          <button
            className={`btn ${recording ? 'btn-danger' : 'btn-success'}`}
            onClick={onStartStop}
          >
            {recording ? <Square size={13} /> : <Play size={13} />}
            {recording ? 'Detener Grabación' : 'Iniciar Grabación'}
          </button>

          <button
            className="btn btn-primary"
            disabled={recordedFrames.length === 0}
            onClick={handleDownload}
          >
            <Download size={13} /> Descargar Captura ({recordedFrames.length})
          </button>

          <button className="btn" onClick={onClearRecorded} disabled={recording}>
            <Trash2 size={13} /> Limpiar Buffer
          </button>
        </div>

        <div className="grid-3">
          <div className="card" style={{ background: 'var(--bg-0)' }}>
            <div className="kpi-value">{recordedFrames.length}</div>
            <div className="kpi-label">Tramas en parte actual / {splitLimit}</div>
          </div>
          <div className="card" style={{ background: 'var(--bg-0)' }}>
            <div className="kpi-value">{partCount}</div>
            <div className="kpi-label">Partes auto-exportadas</div>
          </div>
          <div className="card" style={{ background: 'var(--bg-0)' }}>
            <div className="kpi-value mono">.{recordFormat}</div>
            <div className="kpi-label">Formato activo</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3) FiltersBoardPanel (plugin_gendev SJA1000 + plugin_usbcane VCI_FILTER_RECORD)
 * ========================================================================== */
interface FiltersBoardPanelProps {
  initConfig: VciInitConfig;
  onUpdateInitConfig: (patch: Partial<VciInitConfig>) => void;
  rangeFilters: VciFilterRecord[];
  rangeFiltersEnabled: boolean;
  onChangeRangeFilters: (records: VciFilterRecord[], enabled: boolean) => void;
  boardInfo: VciBoardInfo;
}

export const FiltersBoardPanel: React.FC<FiltersBoardPanelProps> = ({
  initConfig,
  onUpdateInitConfig,
  rangeFilters,
  rangeFiltersEnabled,
  onChangeRangeFilters,
  boardInfo,
}) => {
  const [accCodeStr, setAccCodeStr] = useState(
    initConfig.accCode.toString(16).toUpperCase().padStart(8, '0')
  );
  const [accMaskStr, setAccMaskStr] = useState(
    initConfig.accMask.toString(16).toUpperCase().padStart(8, '0')
  );

  const applySjaFilter = () => {
    const accCode = parseInt(accCodeStr.replace(/^0x/i, ''), 16) >>> 0;
    const accMask = parseInt(accMaskStr.replace(/^0x/i, ''), 16) >>> 0;
    onUpdateInitConfig({ accCode, accMask });
  };

  const resetSjaFilter = () => {
    setAccCodeStr('00000000');
    setAccMaskStr('FFFFFFFF');
    onUpdateInitConfig({ accCode: 0x00000000, accMask: 0xffffffff, filter: 1 });
  };

  const addRange = () => {
    const next: VciFilterRecord[] = [
      ...rangeFilters,
      {
        id: `rf-${Date.now()}`,
        enabled: true,
        extFrame: false,
        start: 0x200,
        end: 0x2ff,
      },
    ];
    onChangeRangeFilters(next, rangeFiltersEnabled);
  };

  const updateRange = (id: string, patch: Partial<VciFilterRecord>) => {
    onChangeRangeFilters(
      rangeFilters.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      rangeFiltersEnabled
    );
  };

  const removeRange = (id: string) => {
    onChangeRangeFilters(
      rangeFilters.filter((r) => r.id !== id),
      rangeFiltersEnabled
    );
  };

  return (
    <div className="panel-scroll">
      <div className="grid-2" style={{ marginBottom: 14 }}>
        {/* SJA1000 Acceptance Code/Mask */}
        <div className="card">
          <div className="card-title">
            <span className="ctrl-group">
              <Filter size={15} color="var(--accent)" />
              Filtro de Aceptación SJA1000 (plugin_gendev)
            </span>
          </div>
          <p className="muted" style={{ marginTop: 0, fontSize: 11.5 }}>
            En SJA1000 un bit <code>1</code> en <code>AccMask</code> significa «no importa» y <code>0</code> exige
            coincidencia con <code>AccCode</code>. Default: <code>0x00000000 / 0xFFFFFFFF</code> (acepta todo).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="ctrl-group">
              <span className="ctrl-label" style={{ width: 95 }}>AccCode (Hex)</span>
              <input
                type="text"
                className="mono"
                value={accCodeStr}
                onChange={(e) => setAccCodeStr(e.target.value)}
                style={{ width: 130 }}
              />
            </div>
            <div className="ctrl-group">
              <span className="ctrl-label" style={{ width: 95 }}>AccMask (Hex)</span>
              <input
                type="text"
                className="mono"
                value={accMaskStr}
                onChange={(e) => setAccMaskStr(e.target.value)}
                style={{ width: 130 }}
              />
            </div>
            <div className="ctrl-group">
              <span className="ctrl-label" style={{ width: 95 }}>Tipo Filtro</span>
              <select
                value={initConfig.filter}
                onChange={(e) => onUpdateInitConfig({ filter: Number(e.target.value) as 1 | 2 })}
              >
                <option value={1}>1: Single Filter (32-bit)</option>
                <option value={2}>2: Dual Filter (2x 16-bit)</option>
              </select>
            </div>
            <div className="ctrl-group" style={{ marginTop: 4 }}>
              <button className="btn btn-sm btn-primary" onClick={applySjaFilter}>
                Aplicar SJA1000
              </button>
              <button className="btn btn-sm" onClick={resetSjaFilter}>
                Aceptar Todo (0xFFFFFFFF)
              </button>
            </div>
          </div>
        </div>

        {/* VCI_BOARD_INFO */}
        <div className="card">
          <div className="card-title">
            <span className="ctrl-group">
              <Cpu size={15} color="var(--green)" />
              Información de Hardware (VCI_BOARD_INFO — 80B)
            </span>
          </div>
          <table className="data-table">
            <tbody>
              <tr><td className="muted">Tipo de Hardware</td><td className="mono">{boardInfo.hwType}</td></tr>
              <tr><td className="muted">Número de Serie</td><td className="mono">{boardInfo.serialNum}</td></tr>
              <tr><td className="muted">Versión HW / FW</td><td className="mono">{boardInfo.hwVersion} / {boardInfo.fwVersion}</td></tr>
              <tr><td className="muted">Versión Driver / DLL</td><td className="mono">{boardInfo.drVersion} / {boardInfo.inVersion}</td></tr>
              <tr><td className="muted">Canales CAN / IRQ</td><td className="mono">{boardInfo.canNum} ch / IRQ {boardInfo.irqNum}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* USBCAN-E-U Range Filters (VCI_FILTER_RECORD) */}
      <div className="card">
        <div className="card-title">
          <span className="ctrl-group">
            <Filter size={15} color="var(--purple)" />
            Filtros de Rango por ID (plugin_usbcane · VCI_FILTER_RECORD)
          </span>
          <div className="ctrl-group">
            <label className="ctrl-group" style={{ cursor: 'pointer', fontSize: 12 }}>
              <input
                type="checkbox"
                checked={rangeFiltersEnabled}
                onChange={(e) => onChangeRangeFilters(rangeFilters, e.target.checked)}
              />
              Activar Filtros de Rango
            </label>
            <button className="btn btn-sm btn-primary" onClick={addRange}>
              <Plus size={12} /> Agregar Rango
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>On</th>
              <th>Formato</th>
              <th>Start ID (Hex)</th>
              <th>End ID (Hex)</th>
              <th>Eliminar</th>
            </tr>
          </thead>
          <tbody>
            {rangeFilters.map((r) => (
              <tr key={r.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={r.enabled}
                    onChange={(e) => updateRange(r.id, { enabled: e.target.checked })}
                  />
                </td>
                <td>
                  <select
                    value={r.extFrame ? 'ext' : 'std'}
                    onChange={(e) => updateRange(r.id, { extFrame: e.target.value === 'ext' })}
                  >
                    <option value="std">Std (11-bit)</option>
                    <option value="ext">Ext (29-bit)</option>
                  </select>
                </td>
                <td>
                  <input
                    type="text"
                    className="mono"
                    value={r.start.toString(16).toUpperCase()}
                    onChange={(e) => updateRange(r.id, { start: parseInt(e.target.value, 16) || 0 })}
                    style={{ width: 110 }}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    className="mono"
                    value={r.end.toString(16).toUpperCase()}
                    onChange={(e) => updateRange(r.id, { end: parseInt(e.target.value, 16) || 0 })}
                    style={{ width: 110 }}
                  />
                </td>
                <td>
                  <button className="btn btn-sm btn-danger" onClick={() => removeRange(r.id)}>
                    <Trash2 size={12} />
                  </button>
                </td>
              </tr>
            ))}
            {rangeFilters.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 16 }} className="muted">
                  Sin rangos configurados. Agrega uno (ej. 0x200..0x2FF) y activa la casilla para filtrar RX.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4) SerialTerminalPanel (Web Serial API Configuration + Raw Monitor)
 * ========================================================================== */
interface SerialTerminalPanelProps {
  settings: SerialTransportSettings;
  onChangeSettings: (next: SerialTransportSettings) => void;
  logs: SerialLogEntry[];
  onClearLogs: () => void;
  canSendRaw: boolean;
  onSendRaw: (textOrHex: string, asHex: boolean) => Promise<void>;
}

export const SerialTerminalPanel: React.FC<SerialTerminalPanelProps> = ({
  settings,
  onChangeSettings,
  logs,
  onClearLogs,
  canSendRaw,
  onSendRaw,
}) => {
  const [rawInput, setRawInput] = useState('V\\r');
  const [asHex, setAsHex] = useState(false);
  const supported = isWebSerialSupported();

  const sendManual = async () => {
    if (!rawInput.trim()) return;
    await onSendRaw(rawInput, asHex);
  };

  return (
    <div className="panel-scroll">
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-title">
          <span className="ctrl-group">
            <Terminal size={15} color="var(--accent)" />
            Configuración de Transporte Web Serial API (navigator.serial)
          </span>
          <span className={`badge ${supported ? 'badge-green' : 'badge-amber'}`}>
            {supported ? 'Navegador Compatible' : 'Requiere Chrome / Edge / Opera (HTTPS o localhost)'}
          </span>
        </div>

        <div className="tx-row" style={{ marginBottom: 10 }}>
          <div className="ctrl-group">
            <span className="ctrl-label">Protocolo Serial</span>
            <select
              value={settings.protocol}
              onChange={(e) =>
                onChangeSettings({ ...settings, protocol: e.target.value as SerialProtocolKind })
              }
            >
              <option value="slcan">SLCAN / LAWICEL (CANable, USBtin, ESP32)</option>
              <option value="waveshare-var">Waveshare USB-CAN-A (Variable 0xAA..0x55)</option>
              <option value="waveshare-fixed">Waveshare USB-CAN-A (Fijo 20B 0xAA 0x55)</option>
              <option value="zlg-13b">ZLG Binario 13B (CANET/CAN232)</option>
              <option value="ascii-csv">ASCII Candump / CSV (ID#DATA o ID,DLC,BYTES)</option>
            </select>
          </div>

          <div className="ctrl-group">
            <span className="ctrl-label">Serial Baud</span>
            <select
              value={settings.serialBaudRate}
              onChange={(e) =>
                onChangeSettings({ ...settings, serialBaudRate: Number(e.target.value) })
              }
            >
              {[9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600, 1000000, 2000000].map(
                (b) => (
                  <option key={b} value={b}>
                    {b} bps
                  </option>
                )
              )}
            </select>
          </div>

          <div className="ctrl-group">
            <span className="ctrl-label">Data/Stop/Parity</span>
            <select
              value={`${settings.dataBits}-${settings.stopBits}-${settings.parity}`}
              onChange={(e) => {
                const [db, sb, pa] = e.target.value.split('-');
                onChangeSettings({
                  ...settings,
                  dataBits: Number(db) as 7 | 8,
                  stopBits: Number(sb) as 1 | 2,
                  parity: pa as 'none' | 'even' | 'odd',
                });
              }}
            >
              <option value="8-1-none">8N1 (Estándar)</option>
              <option value="8-2-none">8N2</option>
              <option value="8-1-even">8E1</option>
              <option value="8-1-odd">8O1</option>
            </select>
          </div>

          <label className="ctrl-group" style={{ cursor: 'pointer', fontSize: 12 }}>
            <input
              type="checkbox"
              checked={settings.autoInitSlcan}
              onChange={(e) => onChangeSettings({ ...settings, autoInitSlcan: e.target.checked })}
            />
            Auto-Init SLCAN (C / Sx / O)
          </label>
        </div>

        <p className="muted" style={{ margin: 0, fontSize: 11.5 }}>
          Selecciona <strong>«Web Serial API»</strong> en la barra superior y pulsa <strong>Conectar e Iniciar</strong>{' '}
          para elegir tu puerto COM/USB-TTL en el diálogo nativo del navegador.
        </p>
      </div>

      <div className="card">
        <div className="card-title">
          <span>Monitor Crudo RX / TX ({logs.length} eventos)</span>
          <div className="ctrl-group">
            <button
              className="btn btn-sm"
              disabled={!canSendRaw}
              onClick={() => onSendRaw('V\\r', false)}
            >
              SLCAN Ver (V)
            </button>
            <button
              className="btn btn-sm"
              disabled={!canSendRaw}
              onClick={() => onSendRaw('O\\r', false)}
            >
              SLCAN Open (O)
            </button>
            <button
              className="btn btn-sm"
              disabled={!canSendRaw}
              onClick={() => onSendRaw('C\\r', false)}
            >
              SLCAN Close (C)
            </button>
            <button className="btn btn-sm" onClick={onClearLogs}>
              <Trash2 size={12} /> Limpiar
            </button>
          </div>
        </div>

        <div className="terminal-box" style={{ marginBottom: 10 }}>
          {logs.length === 0 ? (
            <div className="muted">
              Terminal serial en espera. Conecta un dispositivo por Web Serial API para inspeccionar bytes crudos.
            </div>
          ) : (
            logs.slice(-200).map((entry) => (
              <div key={entry.id} style={{ marginBottom: 3 }}>
                <span className="muted">
                  [{new Date(entry.timestampMs).toTimeString().slice(0, 8)}]
                </span>{' '}
                <span
                  style={{
                    color:
                      entry.direction === 'RX'
                        ? 'var(--accent)'
                        : entry.direction === 'TX'
                          ? 'var(--amber)'
                          : 'var(--green)',
                    fontWeight: 700,
                  }}
                >
                  {entry.direction}
                </span>{' '}
                {entry.rawHex && <span style={{ color: '#cbd5e1' }}>[{entry.rawHex}] </span>}
                <span style={{ color: '#94a3b8' }}>{entry.ascii}</span>
              </div>
            ))
          )}
        </div>

        <div className="tx-row">
          <input
            type="text"
            className="mono"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={asHex ? 'AA C8 01 02 ... 55' : 't12381122334455667788\\r'}
            style={{ flex: 1, minWidth: 240 }}
          />
          <label className="ctrl-group" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={asHex} onChange={(e) => setAsHex(e.target.checked)} />
            HEX
          </label>
          <button className="btn btn-primary" disabled={!canSendRaw} onClick={sendManual}>
            <Send size={13} /> Enviar Raw
          </button>
        </div>
      </div>
    </div>
  );
};
