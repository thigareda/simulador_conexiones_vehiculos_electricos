import React, { useMemo, useState } from 'react';
import { Download, Layers, Pause, Play, Search, Trash2 } from 'lucide-react';
import type { CanFrame } from '../core/types';
import { decodeCanFrame, type DbcDatabase, type DbcProtocolMode } from '../modules/dbcParser';
import {
  encodeZlgCanFile,
  formatFrameHexData,
  formatFramesToCsv,
  formatFramesToTxt,
  triggerBlobDownload,
} from '../modules/fileFormats';

interface FrameMonitorProps {
  frames: CanFrame[];
  paused: boolean;
  onTogglePause: () => void;
  onClear: () => void;
  dbc: DbcDatabase;
  dbcMode: DbcProtocolMode;
  t: (key: string) => string;
}

interface MergedRow {
  key: string;
  frame: CanFrame;
  count: number;
  periodMs: number;
}

export const FrameMonitor: React.FC<FrameMonitorProps> = ({
  frames,
  paused,
  onTogglePause,
  onClear,
  dbc,
  dbcMode,
  t,
}) => {
  const [mergeById, setMergeById] = useState(false);
  const [idHexMode, setIdHexMode] = useState(true);
  const [relativeTime, setRelativeTime] = useState(true);
  const [dirFilter, setDirFilter] = useState<'ALL' | 'RX' | 'TX'>('ALL');
  const [idQuery, setIdQuery] = useState('');

  const filteredFrames = useMemo(() => {
    const q = idQuery.trim().toLowerCase().replace(/^0x/, '');
    return frames.filter((f) => {
      if (dirFilter !== 'ALL' && f.direction !== dirFilter) return false;
      if (q) {
        const hex = f.id.toString(16).toLowerCase();
        const dec = f.id.toString(10);
        if (!hex.includes(q) && !dec.includes(q)) return false;
      }
      return true;
    });
  }, [frames, dirFilter, idQuery]);

  const mergedRows = useMemo<MergedRow[]>(() => {
    if (!mergeById) return [];
    const map = new Map<string, MergedRow>();
    for (const f of filteredFrames) {
      const key = `${f.direction}:${f.externFlag ? 'E' : 'S'}:${f.id}`;
      const existing = map.get(key);
      if (existing) {
        const dt = Math.max(0, (f.timeStampTicks - existing.frame.timeStampTicks) * 0.1);
        existing.periodMs = dt > 0 ? Math.round(dt) : existing.periodMs;
        existing.frame = f;
        existing.count++;
      } else {
        map.set(key, { key, frame: f, count: 1, periodMs: 0 });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.frame.id - b.frame.id);
  }, [filteredFrames, mergeById]);

  // Display at most the latest 400 rows in scroll mode to keep 60 FPS effortless
  const visibleStream = useMemo(() => {
    if (mergeById) return [];
    return filteredFrames.slice(-400).reverse();
  }, [filteredFrames, mergeById]);

  const formatId = (f: CanFrame) =>
    idHexMode
      ? `0x${f.id.toString(16).toUpperCase().padStart(f.externFlag ? 8 : 3, '0')}`
      : `${f.id}`;

  const formatTime = (f: CanFrame) => {
    if (relativeTime) {
      return `${((f.timeStampTicks * 0.1) / 1000).toFixed(4)} s`;
    }
    const d = new Date(f.wallTimeMs);
    return `${d.toTimeString().slice(0, 8)}.${String(d.getMilliseconds()).padStart(3, '0')}`;
  };

  const formatDecodeSummary = (f: CanFrame) => {
    const decoded = decodeCanFrame(dbc, f, dbcMode);
    if (!decoded) return '';
    const sigPreview = decoded.signals
      .slice(0, 3)
      .map((s) => `${s.signal.name}=${s.formattedValue}`)
      .join(' | ');
    return `[${decoded.message.name}] ${sigPreview}`;
  };

  const handleExportCsv = () => {
    triggerBlobDownload(formatFramesToCsv(filteredFrames), `simucanbus_${Date.now()}.csv`, 'text/csv;charset=utf-8');
  };

  const handleExportTxt = () => {
    triggerBlobDownload(formatFramesToTxt(filteredFrames), `simucanbus_${Date.now()}.txt`, 'text/plain;charset=utf-8');
  };

  const handleExportCan = () => {
    const bytes = encodeZlgCanFile(filteredFrames);
    triggerBlobDownload(bytes as unknown as BlobPart, `simucanbus_${Date.now()}.can`, 'application/octet-stream');
  };

  return (
    <div className="main-panel">
      <div className="monitor-toolbar">
        <div className="ctrl-group" style={{ flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${paused ? 'btn-primary' : ''}`}
            onClick={onTogglePause}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
            {paused ? t('resume') : t('pause')}
          </button>

          <button
            className={`btn btn-sm ${mergeById ? 'btn-active' : ''}`}
            onClick={() => setMergeById((v) => !v)}
          >
            <Layers size={13} />
            {t('mergeById')}
          </button>

          <button className="btn btn-sm" onClick={() => setIdHexMode((v) => !v)}>
            {idHexMode ? t('hexId') : t('decId')}
          </button>

          <button className="btn btn-sm" onClick={() => setRelativeTime((v) => !v)}>
            {relativeTime ? t('relTime') : t('wallTime')}
          </button>

          <select
            value={dirFilter}
            onChange={(e) => setDirFilter(e.target.value as 'ALL' | 'RX' | 'TX')}
          >
            <option value="ALL">RX + TX</option>
            <option value="RX">Solo RX</option>
            <option value="TX">Solo TX</option>
          </select>

          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <Search size={13} style={{ position: 'absolute', left: 8, color: 'var(--text-2)' }} />
            <input
              type="text"
              value={idQuery}
              onChange={(e) => setIdQuery(e.target.value)}
              placeholder={t('filterPlaceholder')}
              style={{ paddingLeft: 26, width: 190 }}
            />
          </div>
        </div>

        <div className="ctrl-group">
          <button className="btn btn-sm" onClick={handleExportCsv} disabled={filteredFrames.length === 0}>
            <Download size={13} /> CSV
          </button>
          <button className="btn btn-sm" onClick={handleExportTxt} disabled={filteredFrames.length === 0}>
            <Download size={13} /> TXT
          </button>
          <button className="btn btn-sm" onClick={handleExportCan} disabled={filteredFrames.length === 0}>
            <Download size={13} /> .can
          </button>
          <button className="btn btn-sm btn-danger" onClick={onClear}>
            <Trash2 size={13} /> {t('clear')}
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>{mergeById ? 'Count' : 'Seq'}</th>
              <th>Dir</th>
              <th>{mergeById ? 'Period' : 'Timestamp'}</th>
              <th>CAN ID</th>
              <th>Format</th>
              <th>Type</th>
              <th>DLC</th>
              <th>Data (HEX)</th>
              <th>DBC Decode ({dbcMode})</th>
            </tr>
          </thead>
          <tbody>
            {mergeById
              ? mergedRows.map((row) => (
                  <tr key={row.key}>
                    <td className="mono">{row.count}</td>
                    <td className={row.frame.direction === 'RX' ? 'dir-rx' : 'dir-tx'}>
                      {row.frame.direction}
                    </td>
                    <td className="mono muted">{row.periodMs > 0 ? `${row.periodMs} ms` : '—'}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{formatId(row.frame)}</td>
                    <td>{row.frame.externFlag ? 'Ext 29b' : 'Std 11b'}</td>
                    <td>{row.frame.remoteFlag ? 'RTR' : 'Data'}</td>
                    <td className="mono">{row.frame.dataLen}</td>
                    <td className="mono">{formatFrameHexData(row.frame.data, row.frame.dataLen)}</td>
                    <td className="mono" style={{ color: '#86efac' }}>
                      {formatDecodeSummary(row.frame)}
                    </td>
                  </tr>
                ))
              : visibleStream.map((f) => (
                  <tr key={f.seq}>
                    <td className="mono muted">{f.seq}</td>
                    <td className={f.direction === 'RX' ? 'dir-rx' : 'dir-tx'}>{f.direction}</td>
                    <td className="mono muted">{formatTime(f)}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{formatId(f)}</td>
                    <td>{f.externFlag ? 'Ext 29b' : 'Std 11b'}</td>
                    <td>{f.remoteFlag ? 'RTR' : 'Data'}</td>
                    <td className="mono">{f.dataLen}</td>
                    <td className="mono">{formatFrameHexData(f.data, f.dataLen)}</td>
                    <td className="mono" style={{ color: '#86efac' }}>
                      {formatDecodeSummary(f)}
                    </td>
                  </tr>
                ))}
            {filteredFrames.length === 0 && (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 28, color: 'var(--text-2)' }}>
                  Sin tramas aún. Pulsa «Conectar e Iniciar» para recibir tráfico del Simulador EV o de tu adaptador Web Serial.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
