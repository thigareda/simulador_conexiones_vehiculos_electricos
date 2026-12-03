import { findBaudratePreset, passesRangeFilters, passesSja1000Filter } from '../core/sja1000';
import type {
  CanFrame,
  SerialLogEntry,
  SerialTransportSettings,
  VciBoardInfo,
  VciCanStatus,
  VciErrInfo,
  VciFilterRecord,
  VciInitConfig,
} from '../core/types';
import type {
  ErrorListener,
  FrameListener,
  ICanTransport,
  SerialLogListener,
  StatusListener,
  TransmitRequest,
} from './types';
import {
  bytesToHex,
  bytesToSafeAscii,
  decodeAsciiLine,
  decodeSlcanLine,
  decodeZlg13Byte,
  encodeAsciiLine,
  encodeSlcan,
  encodeWaveshareFixed20,
  encodeWaveshareVariable,
  encodeZlg13Byte,
  extractWaveshareFixed20Frames,
  extractWaveshareVariableFrames,
  parseHexString,
} from './wireCodecs';

export function isWebSerialSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.serial !== 'undefined';
}

/**
 * Web Serial API Transport implementing ControlCAN.dll lifecycle over browser serial ports.
 * Supports SLCAN/Lawicel, Waveshare USB-CAN-A (Variable & Fixed 20B), ZLG 13B Binary, and ASCII CSV.
 */
export class WebSerialTransport implements ICanTransport {
  readonly kind = 'web-serial' as const;
  readonly name = 'Web Serial API (USB-CAN / SLCAN / Waveshare / ZLG)';

  private port: SerialPort | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private readLoopActive = false;

  private opened = false;
  private started = false;
  private startPerfMs = 0;
  private seqCounter = 0;
  private logCounter = 0;

  private initConfig: VciInitConfig | null = null;
  private rangeFilters: VciFilterRecord[] = [];
  private rangeFiltersEnabled = false;
  private settings: SerialTransportSettings;

  private textCarry = '';
  private binCarry: Uint8Array = new Uint8Array(0);
  private encoder = new TextEncoder();
  private decoder = new TextDecoder();

  private frameListeners = new Set<FrameListener>();
  private errorListeners = new Set<ErrorListener>();
  private statusListeners = new Set<StatusListener>();
  private serialLogListeners = new Set<SerialLogListener>();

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

  constructor(settings: SerialTransportSettings) {
    this.settings = { ...settings };
  }

  updateSettings(settings: SerialTransportSettings): void {
    this.settings = { ...settings };
  }

  isOpened(): boolean {
    return this.opened;
  }

  isStarted(): boolean {
    return this.started;
  }

  async openDevice(): Promise<void> {
    if (!isWebSerialSupported()) {
      this.emitError(0x2000);
      throw new Error('Web Serial API no disponible en este navegador. Usa Chrome, Edge u Opera (HTTPS o localhost).');
    }
    if (this.opened) {
      this.emitError(0x0100);
      return;
    }

    try {
      this.port = await navigator.serial!.requestPort();
      await this.port.open({
        baudRate: this.settings.serialBaudRate,
        dataBits: this.settings.dataBits,
        stopBits: this.settings.stopBits,
        parity: this.settings.parity,
        flowControl: this.settings.flowControl,
      });

      this.port.addEventListener('disconnect', this.handleDisconnect);
      this.opened = true;
      this.startPerfMs = performance.now();
      this.textCarry = '';
      this.binCarry = new Uint8Array(0);

      const info = this.port.getInfo();
      this.emitSerialLog(
        'SYS',
        new Uint8Array(0),
        `Port opened @ ${this.settings.serialBaudRate} bps (${this.settings.protocol}) VID=${info.usbVendorId?.toString(16) ?? 'n/a'} PID=${info.usbProductId?.toString(16) ?? 'n/a'}`
      );
    } catch (err) {
      this.emitError(0x0200);
      throw err;
    }
  }

  async initCAN(config: VciInitConfig): Promise<void> {
    if (!this.opened || !this.port) {
      this.emitError(0x0400);
      throw new Error('Puerto serial no abierto.');
    }
    this.initConfig = { ...config };
    this.status.regMode = config.mode === 1 ? 0x02 : 0x00;

    if (this.settings.protocol === 'slcan' && this.settings.autoInitSlcan) {
      const preset = findBaudratePreset(config.baudrateBps);
      await this.writeBytes(this.encoder.encode('C\r'));
      await new Promise((r) => setTimeout(r, 30));
      await this.writeBytes(this.encoder.encode(`${preset.slcanCode}\r`));
      await new Promise((r) => setTimeout(r, 30));
    }
  }

  async startCAN(): Promise<void> {
    if (!this.opened || !this.port) {
      this.emitError(0x0400);
      throw new Error('Puerto serial no abierto.');
    }
    if (this.started) return;

    if (this.settings.protocol === 'slcan' && this.settings.autoInitSlcan) {
      const openCmd = this.initConfig?.mode === 1 ? 'L\r' : 'O\r';
      await this.writeBytes(this.encoder.encode(openCmd));
    }

    this.started = true;
    this.startPerfMs = performance.now();
    this.startReadLoop();
    this.emitStatus();
  }

  async resetCAN(): Promise<void> {
    this.started = false;
    if (this.opened && this.settings.protocol === 'slcan' && this.settings.autoInitSlcan) {
      try {
        await this.writeBytes(this.encoder.encode('C\r'));
      } catch {
        // ignore write errors during reset
      }
    }
    await this.stopReadLoop();
    this.emitStatus();
  }

  async closeDevice(): Promise<void> {
    await this.resetCAN();
    if (this.writer) {
      try {
        this.writer.releaseLock();
      } catch {
        // ignore
      }
      this.writer = null;
    }
    if (this.port) {
      this.port.removeEventListener('disconnect', this.handleDisconnect);
      try {
        await this.port.close();
      } catch {
        // ignore
      }
      this.port = null;
    }
    this.opened = false;
    this.emitSerialLog('SYS', new Uint8Array(0), 'Port closed');
  }

  async transmit(frames: TransmitRequest[]): Promise<number> {
    if (!this.opened || !this.port) {
      this.emitError(0x30005);
      return 0;
    }
    if (!this.started) {
      this.emitError(0x30004);
      return 0;
    }
    if (this.initConfig?.mode === 1) {
      // Listen-only mode blocks TX
      this.emitError(0x4000);
      return 0;
    }

    let sent = 0;
    const echoedFrames: CanFrame[] = [];
    for (const req of frames) {
      let bytes: Uint8Array;
      switch (this.settings.protocol) {
        case 'slcan':
          bytes = this.encoder.encode(encodeSlcan(req));
          break;
        case 'waveshare-var':
          bytes = encodeWaveshareVariable(req);
          break;
        case 'waveshare-fixed':
          bytes = encodeWaveshareFixed20(req);
          break;
        case 'zlg-13b':
          bytes = encodeZlg13Byte(req);
          break;
        case 'ascii-csv':
          bytes = this.encoder.encode(encodeAsciiLine(req));
          break;
      }
      await this.writeBytes(bytes);
      sent++;

      const nowMs = Date.now();
      const ticks = Math.round((performance.now() - this.startPerfMs) * 10);
      const txCopy = new Uint8Array(8);
      txCopy.set(req.data.subarray(0, Math.min(8, req.dataLen)));
      echoedFrames.push({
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
        data: txCopy,
        channelIndex: 0,
      });

      // SelfTest loopback (SendType 2 or 3)
      if (req.sendType === 2 || req.sendType === 3) {
        echoedFrames.push({
          ...echoedFrames[echoedFrames.length - 1],
          seq: ++this.seqCounter,
          direction: 'RX',
          data: new Uint8Array(txCopy),
        });
      }
    }

    if (echoedFrames.length > 0) {
      this.frameListeners.forEach((fn) => fn(echoedFrames));
    }
    return sent;
  }

  async sendRawSerial(textOrHex: string, asHex: boolean): Promise<void> {
    if (!this.opened || !this.port) throw new Error('Puerto serial no abierto.');
    const bytes = asHex
      ? parseHexString(textOrHex)
      : this.encoder.encode(textOrHex.replace(/\\r/g, '\r').replace(/\\n/g, '\n'));
    await this.writeBytes(bytes);
  }

  setFilterRanges(records: VciFilterRecord[], enabled: boolean): void {
    this.rangeFilters = records.map((r) => ({ ...r }));
    this.rangeFiltersEnabled = enabled;
  }

  readBoardInfo(): VciBoardInfo {
    const info = this.port?.getInfo();
    const vid = info?.usbVendorId ? `0x${info.usbVendorId.toString(16).toUpperCase().padStart(4, '0')}` : 'N/A';
    const pid = info?.usbProductId ? `0x${info.usbProductId.toString(16).toUpperCase().padStart(4, '0')}` : 'N/A';
    return {
      hwVersion: 'V2.00',
      fwVersion: 'WebSerial',
      drVersion: 'V1.00',
      inVersion: 'V1.01',
      irqNum: 0,
      canNum: 1,
      serialNum: `VID:${vid} PID:${pid}`,
      hwType: `Web Serial (${this.settings.protocol})`,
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

  onSerialLog(listener: SerialLogListener): () => void {
    this.serialLogListeners.add(listener);
    return () => this.serialLogListeners.delete(listener);
  }

  private handleDisconnect = (): void => {
    this.started = false;
    this.opened = false;
    this.emitError(0x30005);
    this.emitSerialLog('SYS', new Uint8Array(0), 'USB Serial device disconnected');
  };

  private async writeBytes(bytes: Uint8Array): Promise<void> {
    if (!this.port?.writable) {
      this.emitError(0x4000);
      throw new Error('Stream writable no disponible');
    }
    if (!this.writer) {
      this.writer = this.port.writable.getWriter();
    }
    await this.writer.write(bytes);
    this.emitSerialLog('TX', bytes);
  }

  private startReadLoop(): void {
    if (this.readLoopActive || !this.port?.readable) return;
    this.readLoopActive = true;
    this.reader = this.port.readable.getReader();

    (async () => {
      try {
        while (this.readLoopActive && this.reader) {
          const { value, done } = await this.reader.read();
          if (done) break;
          if (value && value.length > 0) {
            this.emitSerialLog('RX', value);
            this.ingestBytes(value);
          }
        }
      } catch {
        if (this.readLoopActive) {
          this.emitError(0x0010);
        }
      } finally {
        this.readLoopActive = false;
        if (this.reader) {
          try {
            this.reader.releaseLock();
          } catch {
            // ignore
          }
          this.reader = null;
        }
      }
    })();
  }

  private async stopReadLoop(): Promise<void> {
    this.readLoopActive = false;
    if (this.reader) {
      try {
        await this.reader.cancel();
      } catch {
        // ignore
      }
    }
  }

  private ingestBytes(chunk: Uint8Array): void {
    const decoded: Array<{
      id: number;
      externFlag: boolean;
      remoteFlag: boolean;
      dataLen: number;
      data: Uint8Array;
    }> = [];

    if (this.settings.protocol === 'slcan' || this.settings.protocol === 'ascii-csv') {
      this.textCarry += this.decoder.decode(chunk, { stream: true });
      const lines = this.textCarry.split(/[\r\n]+/);
      this.textCarry = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.trim()) continue;
        const parsed =
          this.settings.protocol === 'slcan' ? decodeSlcanLine(line) : decodeAsciiLine(line);
        if (parsed) decoded.push(parsed);
      }
    } else {
      const merged = new Uint8Array(this.binCarry.length + chunk.length);
      merged.set(this.binCarry, 0);
      merged.set(chunk, this.binCarry.length);

      if (this.settings.protocol === 'zlg-13b') {
        let offset = 0;
        while (merged.length - offset >= 13) {
          const f = decodeZlg13Byte(merged, offset);
          if (f) decoded.push(f);
          offset += 13;
        }
        this.binCarry = merged.slice(offset);
      } else if (this.settings.protocol === 'waveshare-var') {
        const res = extractWaveshareVariableFrames(merged);
        decoded.push(...res.frames);
        this.binCarry = res.remaining;
      } else if (this.settings.protocol === 'waveshare-fixed') {
        const res = extractWaveshareFixed20Frames(merged);
        decoded.push(...res.frames);
        this.binCarry = res.remaining;
      }
      if (this.binCarry.length > 4096) {
        this.binCarry = this.binCarry.slice(-256);
      }
    }

    if (decoded.length === 0) return;

    const nowMs = Date.now();
    const ticks = Math.round((performance.now() - this.startPerfMs) * 10);
    const outFrames: CanFrame[] = [];

    for (const d of decoded) {
      if (this.initConfig && !passesSja1000Filter(d.id, d.externFlag, d.remoteFlag, this.initConfig)) {
        continue;
      }
      if (!passesRangeFilters(d.id, d.externFlag, this.rangeFilters, this.rangeFiltersEnabled)) {
        continue;
      }
      outFrames.push({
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

    if (outFrames.length > 0) {
      this.frameListeners.forEach((fn) => fn(outFrames));
    }
  }

  private emitError(errCode: number): void {
    const info: VciErrInfo = {
      errCode,
      passiveErrData: [this.status.regECCapture, this.status.regRECounter, this.status.regTECounter],
      arLostErrData: this.status.regALCapture,
      timestampMs: Date.now(),
    };
    this.errorListeners.forEach((fn) => fn(info));
  }

  private emitStatus(): void {
    const snap = { ...this.status };
    this.statusListeners.forEach((fn) => fn(snap));
  }

  private emitSerialLog(direction: 'RX' | 'TX' | 'SYS', bytes: Uint8Array, customMsg?: string): void {
    if (this.serialLogListeners.size === 0) return;
    const entry: SerialLogEntry = {
      id: ++this.logCounter,
      timestampMs: Date.now(),
      direction,
      rawHex: customMsg ? '' : bytesToHex(bytes),
      ascii: customMsg ?? bytesToSafeAscii(bytes),
    };
    this.serialLogListeners.forEach((fn) => fn(entry));
  }
}
