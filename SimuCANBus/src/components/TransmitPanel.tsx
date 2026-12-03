import React, { useEffect, useRef, useState } from 'react';
import { Play, Plus, Send, Square, Trash2 } from 'lucide-react';
import type { AdvancedTxSlot, CanSendType } from '../core/types';
import type { TransmitRequest } from '../transports/types';
import { parseHexString } from '../transports/wireCodecs';

interface TransmitPanelProps {
  connected: boolean;
  onTransmit: (frames: TransmitRequest[]) => Promise<number>;
  t: (key: string) => string;
}

const STORAGE_KEY = 'simucanbus.advancedTxSlots.v1';

const DEFAULT_SLOTS: AdvancedTxSlot[] = [
  {
    id: 'slot-1',
    enabled: true,
    name: 'EV Throttle 65% (Simulador)',
    canId: 0x100,
    externFlag: false,
    remoteFlag: false,
    sendType: 0,
    dataLen: 8,
    dataHex: '41 00 00 00 00 00 00 00',
    intervalMs: 500,
  },
  {
    id: 'slot-2',
    enabled: true,
    name: 'CANopen NMT Start All',
    canId: 0x000,
    externFlag: false,
    remoteFlag: false,
    sendType: 2,
    dataLen: 2,
    dataHex: '01 00',
    intervalMs: 1000,
  },
  {
    id: 'slot-3',
    enabled: false,
    name: 'J1939 Request PGN 65265',
    canId: 0x18ea00f9,
    externFlag: true,
    remoteFlag: false,
    sendType: 0,
    dataLen: 3,
    dataHex: 'F1 FE 00',
    intervalMs: 1000,
  },
];

function buildTransmitRequest(
  canId: number,
  externFlag: boolean,
  remoteFlag: boolean,
  sendType: CanSendType,
  dataHex: string,
  overrideLen?: number
): TransmitRequest {
  const parsed = parseHexString(dataHex);
  const dlc = overrideLen !== undefined ? Math.min(8, Math.max(0, overrideLen)) : Math.min(8, parsed.length);
  const data = new Uint8Array(8);
  data.set(parsed.subarray(0, dlc));
  return { id: canId, externFlag, remoteFlag, sendType, dataLen: dlc, data };
}

export const TransmitPanel: React.FC<TransmitPanelProps> = ({ connected, onTransmit, t }) => {
  const [subTab, setSubTab] = useState<'basic' | 'advanced'>('basic');

  // Basic TX state (mirroring cantest.exe basic send bar)
  const [idInput, setIdInput] = useState('100');
  const [externFlag, setExternFlag] = useState(false);
  const [remoteFlag, setRemoteFlag] = useState(false);
  const [sendType, setSendType] = useState<CanSendType>(0);
  const [dataHex, setDataHex] = useState('50 00 01 02 03 04 05 06');
  const [count, setCount] = useState(1);
  const [intervalMs, setIntervalMs] = useState(200);
  const [autoIncId, setAutoIncId] = useState(false);
  const [bursting, setBursting] = useState(false);
  const burstTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Advanced TX list (replacing cantest.ini 100 hex slots with JSON in localStorage)
  const [slots, setSlots] = useState<AdvancedTxSlot[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AdvancedTxSlot[];
    } catch {
      // ignore
    }
    return DEFAULT_SLOTS;
  });
  const [cyclingAdvanced, setCyclingAdvanced] = useState(false);
  const advTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
    } catch {
      // ignore
    }
  }, [slots]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) clearInterval(burstTimerRef.current);
      if (advTimerRef.current) clearInterval(advTimerRef.current);
    };
  }, []);

  const stopBurst = () => {
    if (burstTimerRef.current) {
      clearInterval(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    setBursting(false);
  };

  const handleBasicSend = async () => {
    const baseId = parseInt(idInput.replace(/^0x/i, ''), 16) || 0;
    if (count <= 1) {
      const req = buildTransmitRequest(baseId, externFlag, remoteFlag, sendType, dataHex);
      await onTransmit([req]);
      if (autoIncId) {
        const nextId = (baseId + 1) & (externFlag ? 0x1fffffff : 0x7ff);
        setIdInput(nextId.toString(16).toUpperCase());
      }
      return;
    }

    stopBurst();
    setBursting(true);
    let sentSoFar = 0;
    let curId = baseId;

    const sendTick = async () => {
      if (sentSoFar >= count) {
        stopBurst();
        return;
      }
      const req = buildTransmitRequest(curId, externFlag, remoteFlag, sendType, dataHex);
      await onTransmit([req]);
      sentSoFar++;
      if (autoIncId) {
        curId = (curId + 1) & (externFlag ? 0x1fffffff : 0x7ff);
        setIdInput(curId.toString(16).toUpperCase());
      }
      if (sentSoFar >= count) {
        stopBurst();
      }
    };

    await sendTick();
    if (sentSoFar < count) {
      burstTimerRef.current = setInterval(sendTick, Math.max(10, intervalMs));
    }
  };

  const toggleAdvancedCycle = () => {
    if (cyclingAdvanced) {
      if (advTimerRef.current) {
        clearInterval(advTimerRef.current);
        advTimerRef.current = null;
      }
      setCyclingAdvanced(false);
      return;
    }
    const enabledSlots = slots.filter((s) => s.enabled);
    if (enabledSlots.length === 0) return;

    setCyclingAdvanced(true);
    let idx = 0;
    const minInterval = Math.max(50, Math.min(...enabledSlots.map((s) => s.intervalMs)));

    const step = async () => {
      const cur = enabledSlots[idx % enabledSlots.length];
      idx++;
      const req = buildTransmitRequest(
        cur.canId,
        cur.externFlag,
        cur.remoteFlag,
        cur.sendType,
        cur.dataHex,
        cur.dataLen
      );
      await onTransmit([req]);
    };
    void step();
    advTimerRef.current = setInterval(step, minInterval);
  };

  const addSlot = () => {
    setSlots((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}`,
        enabled: true,
        name: `Frame #${prev.length + 1}`,
        canId: 0x123,
        externFlag: false,
        remoteFlag: false,
        sendType: 0,
        dataLen: 8,
        dataHex: '11 22 33 44 55 66 77 88',
        intervalMs: 500,
      },
    ]);
  };

  const updateSlot = (id: string, patch: Partial<AdvancedTxSlot>) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSlot = (id: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="tx-dock">
      <div className="tx-header">
        <div className="ctrl-group">
          <button
            className={`btn btn-sm ${subTab === 'basic' ? 'btn-active' : ''}`}
            onClick={() => setSubTab('basic')}
          >
            {t('txBasic')}
          </button>
          <button
            className={`btn btn-sm ${subTab === 'advanced' ? 'btn-active' : ''}`}
            onClick={() => setSubTab('advanced')}
          >
            {t('txAdvanced')} ({slots.length})
          </button>
        </div>

        {subTab === 'advanced' && (
          <div className="ctrl-group">
            <button className="btn btn-sm" onClick={addSlot}>
              <Plus size={13} /> Agregar Trama
            </button>
            <button
              className={`btn btn-sm ${cyclingAdvanced ? 'btn-danger' : 'btn-primary'}`}
              disabled={!connected}
              onClick={toggleAdvancedCycle}
            >
              {cyclingAdvanced ? <Square size={12} /> : <Play size={12} />}
              {cyclingAdvanced ? 'Detener Ciclo' : 'Enviar Activas'}
            </button>
          </div>
        )}
      </div>

      {subTab === 'basic' ? (
        <div className="tx-row">
          <div className="ctrl-group">
            <span className="ctrl-label">ID (Hex)</span>
            <input
              type="text"
              className="mono"
              value={idInput}
              onChange={(e) => setIdInput(e.target.value)}
              style={{ width: 92 }}
            />
          </div>

          <select
            value={externFlag ? 'ext' : 'std'}
            onChange={(e) => setExternFlag(e.target.value === 'ext')}
          >
            <option value="std">Std (11-bit)</option>
            <option value="ext">Ext (29-bit)</option>
          </select>

          <select
            value={remoteFlag ? 'rtr' : 'data'}
            onChange={(e) => setRemoteFlag(e.target.value === 'rtr')}
          >
            <option value="data">Data</option>
            <option value="rtr">Remote (RTR)</option>
          </select>

          <select
            value={sendType}
            onChange={(e) => setSendType(Number(e.target.value) as CanSendType)}
          >
            <option value={0}>0: Normal</option>
            <option value={1}>1: Single-Shot</option>
            <option value={2}>2: SelfTest (Loopback)</option>
            <option value={3}>3: Single SelfTest</option>
          </select>

          <div className="ctrl-group">
            <span className="ctrl-label">Data (HEX)</span>
            <input
              type="text"
              className="mono"
              value={dataHex}
              onChange={(e) => setDataHex(e.target.value)}
              disabled={remoteFlag}
              style={{ width: 215 }}
            />
          </div>

          <div className="ctrl-group">
            <span className="ctrl-label">Cnt</span>
            <input
              type="number"
              min={1}
              max={10000}
              value={count}
              onChange={(e) => setCount(Math.max(1, Number(e.target.value)))}
              style={{ width: 64 }}
            />
          </div>

          <div className="ctrl-group">
            <span className="ctrl-label">ms</span>
            <input
              type="number"
              min={10}
              max={60000}
              value={intervalMs}
              onChange={(e) => setIntervalMs(Math.max(10, Number(e.target.value)))}
              style={{ width: 68 }}
            />
          </div>

          <label className="ctrl-group" style={{ cursor: 'pointer', fontSize: 11 }}>
            <input
              type="checkbox"
              checked={autoIncId}
              onChange={(e) => setAutoIncId(e.target.checked)}
            />
            ID++
          </label>

          {bursting ? (
            <button className="btn btn-danger" onClick={stopBurst}>
              <Square size={13} /> {t('stopBurst')}
            </button>
          ) : (
            <button
              className="btn btn-primary"
              disabled={!connected}
              onClick={handleBasicSend}
            >
              <Send size={13} /> {count > 1 ? t('startBurst') : t('sendOnce')}
            </button>
          )}
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>On</th>
              <th>Nombre</th>
              <th>ID (Hex)</th>
              <th>Fmt</th>
              <th>Tipo</th>
              <th>Data (HEX)</th>
              <th>Interval (ms)</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {slots.map((slot) => (
              <tr key={slot.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={slot.enabled}
                    onChange={(e) => updateSlot(slot.id, { enabled: e.target.checked })}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={slot.name}
                    onChange={(e) => updateSlot(slot.id, { name: e.target.value })}
                    style={{ width: 150 }}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    className="mono"
                    value={slot.canId.toString(16).toUpperCase()}
                    onChange={(e) =>
                      updateSlot(slot.id, { canId: parseInt(e.target.value, 16) || 0 })
                    }
                    style={{ width: 85 }}
                  />
                </td>
                <td>
                  <select
                    value={slot.externFlag ? 'ext' : 'std'}
                    onChange={(e) => updateSlot(slot.id, { externFlag: e.target.value === 'ext' })}
                  >
                    <option value="std">Std</option>
                    <option value="ext">Ext</option>
                  </select>
                </td>
                <td>
                  <select
                    value={slot.sendType}
                    onChange={(e) =>
                      updateSlot(slot.id, { sendType: Number(e.target.value) as CanSendType })
                    }
                  >
                    <option value={0}>Normal</option>
                    <option value={2}>SelfTest</option>
                  </select>
                </td>
                <td>
                  <input
                    type="text"
                    className="mono"
                    value={slot.dataHex}
                    onChange={(e) => updateSlot(slot.id, { dataHex: e.target.value })}
                    style={{ width: 190 }}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min={50}
                    value={slot.intervalMs}
                    onChange={(e) => updateSlot(slot.id, { intervalMs: Number(e.target.value) || 100 })}
                    style={{ width: 65 }}
                  />
                </td>
                <td>
                  <div className="ctrl-group">
                    <button
                      className="btn btn-sm btn-primary"
                      disabled={!connected}
                      onClick={() =>
                        onTransmit([
                          buildTransmitRequest(
                            slot.canId,
                            slot.externFlag,
                            slot.remoteFlag,
                            slot.sendType,
                            slot.dataHex,
                            slot.dataLen
                          ),
                        ])
                      }
                    >
                      <Send size={11} />
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => removeSlot(slot.id)}>
                      <Trash2 size={11} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
