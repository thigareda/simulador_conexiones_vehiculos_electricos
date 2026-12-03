import type {
  CanFrame,
  SerialLogEntry,
  TransportKind,
  VciBoardInfo,
  VciCanStatus,
  VciErrInfo,
  VciFilterRecord,
  VciInitConfig,
} from '../core/types';

export type FrameListener = (frames: CanFrame[]) => void;
export type ErrorListener = (err: VciErrInfo) => void;
export type StatusListener = (status: VciCanStatus) => void;
export type SerialLogListener = (entry: SerialLogEntry) => void;

export interface TransmitRequest {
  id: number;
  externFlag: boolean;
  remoteFlag: boolean;
  sendType: 0 | 1 | 2 | 3;
  dataLen: number;
  data: Uint8Array;
}

/**
 * Unified HAL interface mirroring ControlCAN.dll's 14 VCI_* functions.
 */
export interface ICanTransport {
  readonly kind: TransportKind;
  readonly name: string;

  isOpened(): boolean;
  isStarted(): boolean;

  openDevice(): Promise<void>;
  initCAN(config: VciInitConfig): Promise<void>;
  startCAN(): Promise<void>;
  resetCAN(): Promise<void>;
  closeDevice(): Promise<void>;

  transmit(frames: TransmitRequest[]): Promise<number>;
  setFilterRanges(records: VciFilterRecord[], enabled: boolean): void;

  readBoardInfo(): VciBoardInfo;
  readCANStatus(): VciCanStatus;

  onFrames(listener: FrameListener): () => void;
  onError(listener: ErrorListener): () => void;
  onStatus(listener: StatusListener): () => void;
  onSerialLog?(listener: SerialLogListener): () => void;

  /** Optional raw command writer (Web Serial terminal) */
  sendRawSerial?(textOrHex: string, asHex: boolean): Promise<void>;

  /** Optional fault injection hook (Virtual EV Bus simulator) */
  injectFault?(fault: 'bit' | 'stuff' | 'arb_lost' | 'passive' | 'bus_off' | 'fifo_overflow'): void;
}
