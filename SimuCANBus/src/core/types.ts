/**
 * Core CANTest / ControlCAN.dll data models (24-byte VCI_CAN_OBJ, 16-byte VCI_INIT_CONFIG,
 * 80-byte VCI_BOARD_INFO, 8-byte VCI_ERR_INFO, 12-byte VCI_FILTER_RECORD).
 * Based on static reverse engineering of ZLG CANTest v2.33.
 */

export type CanDirection = 'RX' | 'TX';

export type CanSendType = 0 | 1 | 2 | 3;
// 0 = Normal, 1 = Single-shot, 2 = SelfTest (loopback), 3 = Single SelfTest

export type CanFilterMode = 1 | 2;
// 1 = Single filter (SJA1000), 2 = Dual filter

export type CanWorkMode = 0 | 1;
// 0 = Normal, 1 = Listen-only

/**
 * Mirrors VCI_CAN_OBJ (24 bytes packed) + UI metadata (matching cantest.exe 40-byte UI frame).
 */
export interface CanFrame {
  /** Monotonic sequence counter in the monitor */
  seq: number;
  /** Direction: RX (0 in FrmAnalysis) or TX (1 in FrmAnalysis) */
  direction: CanDirection;
  /** CAN Identifier: 11-bit (0..0x7FF) or 29-bit (0..0x1FFFFFFF) */
  id: number;
  /** Hardware/session ticks in 0.1 ms (100 us) units, matching VCI_CAN_OBJ.TimeStamp */
  timeStampTicks: number;
  /** Absolute wall-clock ms (Date.now()) for wall-time display */
  wallTimeMs: number;
  /** Whether TimeStamp is valid (VCI_CAN_OBJ.TimeFlag) */
  timeFlag: boolean;
  /** 0=Normal, 1=Single, 2=SelfTest, 3=SingleSelfTest */
  sendType: CanSendType;
  /** true = Remote Transmission Request (RTR), false = Data frame */
  remoteFlag: boolean;
  /** true = Extended 29-bit (CAN 2.0B), false = Standard 11-bit (CAN 2.0A) */
  externFlag: boolean;
  /** Data Length Code (0..8) */
  dataLen: number;
  /** Always 8 bytes allocated (0..dataLen-1 valid) */
  data: Uint8Array;
  /** Optional channel index (0..3) */
  channelIndex: number;
  /** Optional reserved error marker from usbcan.dll Reserved[1] (0xE1..0xEF) */
  reservedError?: number;
}

/**
 * Mirrors VCI_INIT_CONFIG (16 bytes)
 */
export interface VciInitConfig {
  accCode: number; // uint32 default 0x00000000
  accMask: number; // uint32 default 0xFFFFFFFF
  filter: CanFilterMode; // 1 = Single, 2 = Dual
  timing0: number; // BTR0 byte
  timing1: number; // BTR1 byte
  mode: CanWorkMode; // 0 = Normal, 1 = Listen-only
  baudrateBps: number; // Convenience bps (e.g. 500000, 250000, 1000000)
}

/**
 * Mirrors VCI_BOARD_INFO (80 bytes)
 */
export interface VciBoardInfo {
  hwVersion: string;
  fwVersion: string;
  drVersion: string;
  inVersion: string;
  irqNum: number;
  canNum: number;
  serialNum: string;
  hwType: string;
}

/**
 * Mirrors VCI_ERR_INFO (8 bytes)
 */
export interface VciErrInfo {
  errCode: number; // uint32
  passiveErrData: [number, number, number]; // [0]=ECC, [1]=RXERR, [2]=TXERR
  arLostErrData: number; // ALC
  timestampMs: number;
}

/**
 * Mirrors VCI_CAN_STATUS (SJA1000 status registers)
 */
export interface VciCanStatus {
  errInterrupt: number;
  regMode: number;
  regStatus: number;
  regALCapture: number;
  regECCapture: number;
  regEWLimit: number;
  regRECounter: number;
  regTECounter: number;
  busState: 'ACTIVE' | 'WARNING' | 'PASSIVE' | 'BUS_OFF';
}

/**
 * Mirrors VCI_FILTER_RECORD (12 bytes) from plugin_usbcane.dll
 */
export interface VciFilterRecord {
  id: string;
  enabled: boolean;
  extFrame: boolean; // false = Std, true = Ext
  start: number;
  end: number;
}

export type TransportKind = 'virtual-ev' | 'web-serial' | 'ws-canet';

export type SerialProtocolKind =
  | 'slcan'
  | 'waveshare-var'
  | 'waveshare-fixed'
  | 'zlg-13b'
  | 'ascii-csv';

export interface SerialTransportSettings {
  protocol: SerialProtocolKind;
  serialBaudRate: number;
  dataBits: 7 | 8;
  stopBits: 1 | 2;
  parity: 'none' | 'even' | 'odd';
  flowControl: 'none' | 'hardware';
  autoInitSlcan: boolean;
}

export interface WsCanetSettings {
  url: string; // e.g. ws://127.0.0.1:8080
  workMode: 'client' | 'server-relay';
  remoteIp: string;
  remotePort: number;
}

export interface AdvancedTxSlot {
  id: string;
  enabled: boolean;
  name: string;
  canId: number;
  externFlag: boolean;
  remoteFlag: boolean;
  sendType: CanSendType;
  dataLen: number;
  dataHex: string; // e.g. "01 02 03 04 05 06 07 08"
  intervalMs: number;
}

export interface SerialLogEntry {
  id: number;
  timestampMs: number;
  direction: 'RX' | 'TX' | 'SYS';
  rawHex: string;
  ascii: string;
}
