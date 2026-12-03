import React, { useState } from 'react';
import { AlertTriangle, Bug, ShieldAlert, Trash2 } from 'lucide-react';
import {
  decodeSja1000Alc,
  decodeSja1000Ecc,
  formatErrSummary,
  ZLG_ERROR_CATALOG,
} from '../core/errors';
import type { TransportKind, VciCanStatus, VciErrInfo } from '../core/types';

interface ErrorDiagPanelProps {
  status: VciCanStatus;
  errors: VciErrInfo[];
  transportKind: TransportKind;
  onClearErrors: () => void;
  onInjectFault?: (fault: 'bit' | 'stuff' | 'arb_lost' | 'passive' | 'bus_off' | 'fifo_overflow') => void;
}

export const ErrorDiagPanel: React.FC<ErrorDiagPanelProps> = ({
  status,
  errors,
  transportKind,
  onClearErrors,
  onInjectFault,
}) => {
  const [manualEccHex, setManualEccHex] = useState('A8');
  const [manualAlcHex, setManualAlcHex] = useState('0B');

  const eccByte = parseInt(manualEccHex.replace(/^0x/i, ''), 16) || 0;
  const alcByte = parseInt(manualAlcHex.replace(/^0x/i, ''), 16) || 0;
  const decodedEcc = decodeSja1000Ecc(eccByte);
  const decodedAlc = decodeSja1000Alc(alcByte);

  const busBadge =
    status.busState === 'BUS_OFF'
      ? 'badge-red'
      : status.busState === 'PASSIVE'
        ? 'badge-amber'
        : status.busState === 'WARNING'
          ? 'badge-amber'
          : 'badge-green';

  return (
    <div className="panel-scroll">
      <div className="grid-3" style={{ marginBottom: 14 }}>
        <div className="card">
          <div className="card-title">
            Estado SJA1000
            <span className={`badge ${busBadge}`}>{status.busState}</span>
          </div>
          <div className="muted mono" style={{ fontSize: 11 }}>
            MOD=0x{status.regMode.toString(16).padStart(2, '0')} · SR=0x
            {status.regStatus.toString(16).padStart(2, '0')} · ECC=0x
            {status.regECCapture.toString(16).toUpperCase().padStart(2, '0')} · ALC=0x
            {status.regALCapture.toString(16).toUpperCase().padStart(2, '0')}
          </div>
        </div>

        <div className="card">
          <div className="kpi-value" style={{ color: status.regRECounter >= 96 ? 'var(--amber)' : 'var(--text-0)' }}>
            {status.regRECounter} <span style={{ fontSize: 12 }}>/ 255</span>
          </div>
          <div className="kpi-label">RX Error Counter (REC)</div>
          <div className="progress-track" style={{ marginTop: 8 }}>
            <div
              className="progress-fill"
              style={{
                width: `${(status.regRECounter / 255) * 100}%`,
                background: status.regRECounter >= 128 ? 'var(--red)' : 'var(--accent)',
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="kpi-value" style={{ color: status.regTECounter >= 128 ? 'var(--red)' : 'var(--text-0)' }}>
            {status.regTECounter} <span style={{ fontSize: 12 }}>/ 255</span>
          </div>
          <div className="kpi-label">TX Error Counter (TEC)</div>
          <div className="progress-track" style={{ marginTop: 8 }}>
            <div
              className="progress-fill"
              style={{
                width: `${(status.regTECounter / 255) * 100}%`,
                background: status.regTECounter >= 128 ? 'var(--red)' : 'var(--amber)',
              }}
            />
          </div>
        </div>
      </div>

      {transportKind === 'virtual-ev' && onInjectFault && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="card-title">
            <span className="ctrl-group">
              <Bug size={15} color="var(--amber)" />
              Inyección Didáctica de Fallas CAN (Simulador Virtual)
            </span>
          </div>
          <div className="ctrl-group" style={{ flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={() => onInjectFault('bit')}>
              Bit Error (ECC 0x0A)
            </button>
            <button className="btn btn-sm" onClick={() => onInjectFault('stuff')}>
              Stuff Error RX CRC (ECC 0xA8)
            </button>
            <button className="btn btn-sm" onClick={() => onInjectFault('arb_lost')}>
              Arbitration Lost (ALC 0x05)
            </button>
            <button className="btn btn-sm" onClick={() => onInjectFault('passive')}>
              Error Passive (0x0004)
            </button>
            <button className="btn btn-sm btn-danger" onClick={() => onInjectFault('bus_off')}>
              Bus-Off (0x0020)
            </button>
            <button className="btn btn-sm" onClick={() => onInjectFault('fifo_overflow')}>
              FIFO Overflow (0x0001)
            </button>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 14 }}>
        {/* Interactive SJA1000 ECC & ALC Decoder */}
        <div className="card">
          <div className="card-title">
            <span className="ctrl-group">
              <ShieldAlert size={15} color="var(--accent)" />
              Decodificador Bit a Bit SJA1000 (ErrorCodeDisplay.dll)
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div className="ctrl-group" style={{ marginBottom: 6 }}>
                <span className="ctrl-label">ECC Byte (Hex):</span>
                <input
                  type="text"
                  className="mono"
                  value={manualEccHex}
                  onChange={(e) => setManualEccHex(e.target.value)}
                  style={{ width: 70 }}
                />
                <span className="mono muted">
                  bin: {decodedEcc.raw.toString(2).padStart(8, '0')}
                </span>
              </div>
              <div className="mono" style={{ fontSize: 11.5, background: 'var(--bg-0)', padding: 8, borderRadius: 6 }}>
                <div>Bits [7:6] Tipo: <strong>{decodedEcc.errorTypeLabel}</strong></div>
                <div>Bit  [5]   Dir : <strong>{decodedEcc.directionLabel}</strong></div>
                <div>Bits [4:0] Seg : <strong>{decodedEcc.segmentLabel}</strong> (0x{decodedEcc.segmentCode.toString(16).toUpperCase()})</div>
              </div>
            </div>

            <div>
              <div className="ctrl-group" style={{ marginBottom: 6 }}>
                <span className="ctrl-label">ALC Byte (Hex):</span>
                <input
                  type="text"
                  className="mono"
                  value={manualAlcHex}
                  onChange={(e) => setManualAlcHex(e.target.value)}
                  style={{ width: 70 }}
                />
                <span className="mono muted">
                  mask & 0x1F = 0x{decodedAlc.code.toString(16).toUpperCase().padStart(2, '0')}
                </span>
              </div>
              <div className="mono" style={{ fontSize: 11.5, background: 'var(--bg-0)', padding: 8, borderRadius: 6 }}>
                <strong>{decodedAlc.bitPositionLabel}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Live Error Event Log */}
        <div className="card">
          <div className="card-title">
            <span className="ctrl-group">
              <AlertTriangle size={15} color="var(--red)" />
              Registro de Eventos VCI_ReadErrInfo ({errors.length})
            </span>
            <button className="btn btn-sm" onClick={onClearErrors}>
              <Trash2 size={12} /> Limpiar
            </button>
          </div>

          <div style={{ maxHeight: 220, overflow: 'auto' }}>
            {errors.length === 0 ? (
              <div className="muted" style={{ padding: 14, textAlign: 'center' }}>
                Sin errores reportados en el bus.
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Detalle Decodificado</th>
                  </tr>
                </thead>
                <tbody>
                  {errors.slice(-100).reverse().map((e, i) => (
                    <tr key={`${e.timestampMs}-${i}`}>
                      <td className="mono muted">
                        {new Date(e.timestampMs).toTimeString().slice(0, 8)}
                      </td>
                      <td className="mono" style={{ color: '#fca5a5', whiteSpace: 'normal' }}>
                        {formatErrSummary(e, 'es')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Reference Catalog of all 21 ZLG error codes */}
      <div className="card">
        <div className="card-title">Catálogo Completo de Códigos de Error ZLG (ErrorCodeDisplay.dll)</div>
        <div style={{ maxHeight: 240, overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descripción (EN binario)</th>
                <th>Descripción (ES)</th>
                <th>Origen</th>
              </tr>
            </thead>
            <tbody>
              {ZLG_ERROR_CATALOG.map((item) => (
                <tr key={item.code}>
                  <td className="mono" style={{ fontWeight: 700 }}>{item.hex}</td>
                  <td className="mono">{item.en}</td>
                  <td>{item.es}</td>
                  <td className="muted">{item.origin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
