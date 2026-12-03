import React from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import type { BusUsageStats } from '../modules/busUsage';
import type { VciInitConfig } from '../core/types';

interface BusUsagePanelProps {
  stats: BusUsageStats;
  initConfig: VciInitConfig;
  onReset: () => void;
}

export const BusUsagePanel: React.FC<BusUsagePanelProps> = ({ stats, initConfig, onReset }) => {
  const width = 680;
  const height = 190;
  const padL = 42;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const pts = stats.history;
  const maxY = Math.max(20, Math.ceil(Math.max(stats.peakLoadPercent, 10) / 10) * 10);

  const linePoints = pts
    .map((p, idx) => {
      const x = padL + (pts.length > 1 ? (idx / (pts.length - 1)) * chartW : chartW);
      const y = padT + chartH - (Math.min(maxY, p.loadPercent) / maxY) * chartH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints =
    pts.length > 1
      ? `${padL},${padT + chartH} ${linePoints} ${padL + chartW},${padT + chartH}`
      : '';

  const loadColor =
    stats.currentLoadPercent >= 75
      ? 'var(--red)'
      : stats.currentLoadPercent >= 45
        ? 'var(--amber)'
        : 'var(--green)';

  return (
    <div className="panel-scroll">
      <div className="grid-3" style={{ marginBottom: 14 }}>
        <div className="card">
          <div className="kpi-value" style={{ color: loadColor }}>
            {stats.currentLoadPercent.toFixed(2)}%
          </div>
          <div className="kpi-label">Carga de Bus Actual (BusUsage)</div>
          <div className="progress-track" style={{ marginTop: 10 }}>
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, stats.currentLoadPercent)}%`, background: loadColor }}
            />
          </div>
        </div>

        <div className="card">
          <div className="kpi-value" style={{ color: 'var(--accent)' }}>
            {stats.fps} <span style={{ fontSize: 13 }}>fps</span>
          </div>
          <div className="kpi-label">
            Tramas/seg · RX: {stats.rxFps} · TX: {stats.txFps}
          </div>
          <div className="muted mono" style={{ marginTop: 8, fontSize: 11 }}>
            {(stats.bitsPerSec / 1000).toFixed(2)} kbps / {(initConfig.baudrateBps / 1000).toFixed(0)} kbps
          </div>
        </div>

        <div className="card">
          <div className="kpi-value" style={{ color: 'var(--purple)' }}>
            {stats.peakLoadPercent.toFixed(2)}%
          </div>
          <div className="kpi-label">Pico de Carga Registrado</div>
          <div className="muted mono" style={{ marginTop: 8, fontSize: 11 }}>
            SJA1000 BTR0=0x{initConfig.timing0.toString(16).toUpperCase().padStart(2, '0')} · BTR1=0x
            {initConfig.timing1.toString(16).toUpperCase().padStart(2, '0')}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span className="ctrl-group">
            <Activity size={15} color="var(--accent)" />
            Histórico de Ocupación del Bus (últimos 60 s)
          </span>
          <button className="btn btn-sm" onClick={onReset}>
            <RotateCcw size={12} /> Reiniciar Estadísticas
          </button>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', maxHeight: 240 }}>
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = padT + chartH * (1 - frac);
              const val = Math.round(maxY * frac);
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={padL + chartW}
                    y2={y}
                    stroke="#223047"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 6}
                    y={y + 4}
                    textAnchor="end"
                    fill="#7e90ad"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            {areaPoints && (
              <polygon points={areaPoints} fill="rgba(56, 189, 248, 0.16)" />
            )}
            {linePoints && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                points={linePoints}
              />
            )}

            <text
              x={padL}
              y={height - 6}
              fill="#7e90ad"
              fontSize="10"
              fontFamily="monospace"
            >
              -60s
            </text>
            <text
              x={padL + chartW}
              y={height - 6}
              textAnchor="end"
              fill="#7e90ad"
              fontSize="10"
              fontFamily="monospace"
            >
              Ahora
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
