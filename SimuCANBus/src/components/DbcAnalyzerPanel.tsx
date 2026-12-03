import React, { useMemo } from 'react';
import { FileCode2, RotateCcw, Upload } from 'lucide-react';
import type { CanFrame } from '../core/types';
import {
  BUILTIN_EV_DBC,
  decodeCanFrame,
  parseDbc,
  type DbcDatabase,
  type DbcProtocolMode,
  type DecodedMessageResult,
} from '../modules/dbcParser';

interface DbcAnalyzerPanelProps {
  frames: CanFrame[];
  dbc: DbcDatabase;
  dbcMode: DbcProtocolMode;
  onChangeDbc: (db: DbcDatabase) => void;
  onChangeMode: (mode: DbcProtocolMode) => void;
}

const Sparkline: React.FC<{ values: number[]; color?: string }> = ({
  values,
  color = '#38bdf8',
}) => {
  if (values.length < 2) return <span className="muted">—</span>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 110;
  const h = 24;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <polyline fill="none" stroke={color} strokeWidth={1.6} points={pts} />
    </svg>
  );
};

export const DbcAnalyzerPanel: React.FC<DbcAnalyzerPanelProps> = ({
  frames,
  dbc,
  dbcMode,
  onChangeDbc,
  onChangeMode,
}) => {
  // Decode latest snapshot + keep 30-point sparkline history per message/signal
  const decodedState = useMemo(() => {
    const latestByMsg = new Map<
      string,
      { result: DecodedMessageResult; lastFrame: CanFrame; count: number }
    >();
    const signalHistory = new Map<string, number[]>();

    for (const f of frames.slice(-600)) {
      const res = decodeCanFrame(dbc, f, dbcMode);
      if (!res) continue;
      const mKey = `${res.message.name}:${res.message.id}`;
      const existing = latestByMsg.get(mKey);
      latestByMsg.set(mKey, {
        result: res,
        lastFrame: f,
        count: (existing?.count ?? 0) + 1,
      });

      for (const s of res.signals) {
        const sKey = `${mKey}:${s.signal.name}`;
        let arr = signalHistory.get(sKey);
        if (!arr) {
          arr = [];
          signalHistory.set(sKey, arr);
        }
        arr.push(s.physicalValue);
        if (arr.length > 30) arr.shift();
      }
    }

    return { entries: Array.from(latestByMsg.values()), signalHistory };
  }, [frames, dbc, dbcMode]);

  const handleUploadDbc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseDbc(text, file.name);
    onChangeDbc(parsed);
    e.target.value = '';
  };

  const handleResetBuiltin = () => {
    onChangeDbc(parseDbc(BUILTIN_EV_DBC, 'ev_electromovilidad_j1939.dbc'));
  };

  return (
    <div className="panel-scroll">
      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div className="ctrl-group">
            <FileCode2 size={16} color="var(--accent)" />
            <strong>DBC activo:</strong>
            <span className="badge badge-cyan mono">{dbc.name}</span>
            <span className="badge badge-muted">{dbc.messages.length} mensajes (BO_)</span>
          </div>

          <div className="ctrl-group">
            <span className="ctrl-label">Protocolo:</span>
            <button
              className={`btn btn-sm ${dbcMode === 'CAN' ? 'btn-active' : ''}`}
              onClick={() => onChangeMode('CAN')}
            >
              CAN (ID Exacto)
            </button>
            <button
              className={`btn btn-sm ${dbcMode === 'J1939' ? 'btn-active' : ''}`}
              onClick={() => onChangeMode('J1939')}
            >
              J1939 (PGN 18-bit)
            </button>
            <label className="btn btn-sm btn-primary" style={{ cursor: 'pointer' }}>
              <Upload size={13} /> Cargar .dbc
              <input
                type="file"
                accept=".dbc,.txt"
                onChange={handleUploadDbc}
                style={{ display: 'none' }}
              />
            </label>
            <button className="btn btn-sm" onClick={handleResetBuiltin}>
              <RotateCcw size={13} /> DBC EV Default
            </button>
          </div>
        </div>
      </div>

      {decodedState.entries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 32, color: 'var(--text-2)' }}>
          Ninguna trama recibida coincide aún con <strong>{dbc.name}</strong> en modo <strong>{dbcMode}</strong>.
          Inicia el bus virtual o carga el archivo DBC de tu vehículo/ECU.
        </div>
      ) : (
        <div className="grid-2">
          {decodedState.entries.map(({ result, lastFrame, count }) => {
            const mKey = `${result.message.name}:${result.message.id}`;
            return (
              <div className="card" key={mKey}>
                <div className="card-title">
                  <span>
                    {result.message.name}{' '}
                    <span className="mono muted" style={{ fontSize: 11 }}>
                      0x{lastFrame.id.toString(16).toUpperCase()}
                      {result.message.isExtended ? ` (PGN 0x${result.message.pgn.toString(16).toUpperCase()})` : ''}
                    </span>
                  </span>
                  <span className="badge badge-muted mono">
                    {result.message.sender} · #{count}
                  </span>
                </div>

                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Señal</th>
                      <th>Valor Físico</th>
                      <th>Raw</th>
                      <th>Tendencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.signals.map((sv) => {
                      const hist = decodedState.signalHistory.get(`${mKey}:${sv.signal.name}`) ?? [];
                      const hasRange = sv.signal.max > sv.signal.min;
                      const pct = hasRange
                        ? Math.max(
                            0,
                            Math.min(100, ((sv.physicalValue - sv.signal.min) / (sv.signal.max - sv.signal.min)) * 100)
                          )
                        : null;
                      return (
                        <tr key={sv.signal.name}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{sv.signal.name}</div>
                            <div className="muted mono" style={{ fontSize: 10 }}>
                              {sv.signal.startBit}|{sv.signal.length}@{sv.signal.byteOrder === 'intel' ? '1' : '0'}
                              {sv.signal.isSigned ? '-' : '+'}
                            </div>
                          </td>
                          <td>
                            <div className="mono" style={{ fontWeight: 700, color: '#86efac' }}>
                              {sv.formattedValue}
                            </div>
                            {pct !== null && (
                              <div className="progress-track" style={{ marginTop: 3, width: 110 }}>
                                <div className="progress-fill" style={{ width: `${pct}%` }} />
                              </div>
                            )}
                          </td>
                          <td className="mono muted">{sv.rawValue}</td>
                          <td>
                            <Sparkline values={hist} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
