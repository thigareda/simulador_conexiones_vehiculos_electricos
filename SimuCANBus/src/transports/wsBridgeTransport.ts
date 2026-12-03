import { passesRangeFilters, passesSja1000Filter } from '../core/sja1000';
import type {
  CanFrame,
  VciBoardInfo,
  VciCanStatus,
  VciFilterRecord,
  VciInitConfig,
  WsCanetSettings,
} from '../core/types';
import type {
  ErrorListener,
  FrameListener,
  ICanTransport,
  StatusListener,
  TransmitRequest,
} from './types';
import { decodeZlg13Byte, encodeZlg13Byte } from './wireCodecs';

/**
 * WebSocket Bridge Transport implementing the exact ZLG CANET_TCP.dll 13-byte binary wire format
 * (max 110 frames = 1,430 bytes per packet, verified in CANET_TCP.dll §4.2).
 */
export class WsCanetTransport implements ICanTransport {
  readonly kind = 'ws-canet' as const;
  readonly name = 'CANET-TCP WebSocket Bridge (ZLG 13B)';

  private ws: WebSocket | null = null;
  private opened = false;
  private started = false;
  private startPerfMs = 0;
  private seqCounter = 0;
  private settings: WsCanetSettings;
  private initConfig: VciInitConfig | null = null;
  private rangeFilters: VciFilterRecord[] = [];
  private rangeFiltersEnabled = false;

  private frameListeners = new Set<FrameListener>();
  private errorListeners = new Set<ErrorListener>();
  private statusListeners = new Set<StatusListener>();

  private status: VciCanStatus = {
    errInterrupt: 0,
    regMode: 0,
    regStatus: 0x3c,
    regALCapture: 0,
    regECCapture: 0,
    regEWLimit: 96,
    regRECounter: 0,
    regTECounter: 0,
    busState: 'ACTIVE',
  };

  constructor(settings: WsCanetSettings) {
    this.settings = { ...settings };
  }

  updateSettings(settings: WsCanetSettings): void {
    this.settings = { ...settings };
  }

  isOpened(): boolean {
    return this.opened;
  }

  isStarted(): boolean {
    return this.started;
  }

  async openDevice(): Promise<void> {
    this.opened = true;
    this.startPerfMs = performance.now();
  }

  async initCAN(config: VciInitConfig): Promise<void> {
    this.initConfig = { ...config };
    this.status.regMode = config.mode === 1 ? 0x02 : 0x00;
  }

  async startCAN(): Promise<void> {
    if (!this.opened) {
      this.emitError(0x0400);
      throw new Error('Dispositivo no abierto');
    }
    return new Promise((resolve, reject) => {
      try {
        const ws = new WebSocket(this.settings.url);
        ws.binaryType = 'arraybuffer';
        ws.onopen = () => {
          this.ws = ws;
          this.started = true;
          this.startPerfMs = performance.now();
          this.emitStatus();
          resolve();
        };
        ws.onerror = () => {
          this.emitError(0x30003);
          reject(new Error(`Error conectando WebSocket a ${this.settings.url}`));
        };
        ws.onclose = () => {
          this.started = false;
          this.ws = null;
          this.emitStatus();
        };
        ws.onmessage = (evt) => {
          if (!(evt.data instanceof ArrayBuffer)) return;
          const bytes = new Uint8Array(evt.data);
          const frames: CanFrame[] = [];
          const nowMs = Date.now();
          const ticks = Math.round((performance.now() - this.startPerfMs) * 10);
          for (let off = 0; off + 13 <= bytes.length; off += 13) {
            const d = decodeZlg13Byte(bytes, off);
            if (!d) continue;
            if (this.initConfig && !passesSja1000Filter(d.id, d.externFlag, d.remoteFlag, this.initConfig)) {
              continue;
            }
            if (!passesRangeFilters(d.id, d.externFlag, this.rangeFilters, this.rangeFiltersEnabled)) {
              continue;
            }
            frames.push({
              seq: ++this.seqCounter,
              direction: 'RX',
              id: d.id,
              timeStampTicks: ticks,
              wallTimeMs: nowMs,
              timeFlag: true,
              sendType: 0,
              remoteFlag: d.remoteFlag,
              externFlag: d.externFlag,
              dataLen: d.dataLen,
              data: d.data,
              channelIndex: 0,
            });
          }
          if (frames.length > 0) {
            this.frameListeners.forEach((fn) => fn(frames));
          }
        };
      } catch (err) {
        this.emitError(0x30002);
        reject(err);
      }
    });
  }

  async resetCAN(): Promise<void> {
    this.started = false;
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.emitStatus();
  }

  async closeDevice(): Promise<void> {
    await this.resetCAN();
    this.opened = false;
  }

  async transmit(frames: TransmitRequest[]): Promise<number> {
    if (!this.started || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.emitError(0x30005);
      return 0;
    }
    // Batch up to 110 frames (1,430 bytes) exactly like CANET_TCP.dll
    const BATCH_MAX = 110;
    let sent = 0;
    const echoed: CanFrame[] = [];
    const nowMs = Date.now();
    const ticks = Math.round((performance.now() - this.startPerfMs) * 10);

    for (let i = 0; i < frames.length; i += BATCH_MAX) {
      const slice = frames.slice(i, i + BATCH_MAX);
      const payload = new Uint8Array(slice.length * 13);
      slice.forEach((req, idx) => {
        payload.set(encodeZlg13Byte(req), idx * 13);
        const copy = new Uint8Array(8);
        copy.set(req.data.subarray(0, Math.min(8, req.dataLen)));
        echoed.push({
          seq: ++this.seqCounter,
          direction: 'TX',
          id: req.externFlag ? req.id & 0x1fffffff : req.id & 0x7ff,
          timeStampTicks: ticks,
          wallTimeMs: nowMs,
          timeFlag: true,
          sendType: req.sendType,
          remoteFlag: req.remoteFlag,
          externFlag: req.externFlag,
          dataLen: Math.min(8, req.dataLen),
          data: copy,
          channelIndex: 0,
        });
      });
      this.ws.send(payload.buffer);
      sent += slice.length;
    }

    if (echoed.length > 0) {
      this.frameListeners.forEach((fn) => fn(echoed));
    }
    return sent;
  }

  setFilterRanges(records: VciFilterRecord[], enabled: boolean): void {
    this.rangeFilters = records.map((r) => ({ ...r }));
    this.rangeFiltersEnabled = enabled;
  }

  readBoardInfo(): VciBoardInfo {
    return {
      hwVersion: 'V1.00',
      fwVersion: 'CANET-WS',
      drVersion: 'V1.00',
      inVersion: 'V1.01',
      irqNum: 0,
      canNum: 1,
      serialNum: this.settings.remoteIp,
      hwType: `CANET-TCP WebSocket (${this.settings.url})`,
    };
  }

  readCANStatus(): VciCanStatus {
    return { ...this.status };
  }

  onFrames(listener: FrameListener): () => void {
    this.frameListeners.add(listener);
    return () => this.frameListeners.delete(listener);
  }

  onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  onStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  private emitError(errCode: number): void {
    this.errorListeners.forEach((fn) =>
      fn({
        errCode,
        passiveErrData: [0, 0, 0],
        arLostErrData: 0,
        timestampMs: Date.now(),
      })
    );
  }

  private emitStatus(): void {
    this.statusListeners.forEach((fn) => fn({ ...this.status }));
  }
}
