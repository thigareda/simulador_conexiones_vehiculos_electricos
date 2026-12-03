import type { CanFrame } from '../core/types';

export type DbcProtocolMode = 'CAN' | 'J1939';

export interface DbcSignal {
  name: string;
  startBit: number;
  length: number;
  byteOrder: 'intel' | 'motorola'; // @1 = intel (LE), @0 = motorola (BE)
  isSigned: boolean; // - = signed, + = unsigned
  factor: number;
  offset: number;
  min: number;
  max: number;
  unit: string;
  receiver: string;
  isMultiplexer: boolean; // M
  multiplexValue: number | null; // m<N>
  valueType: 'int' | 'float' | 'double';
  valueTable: Record<number, string>;
  comment?: string;
}

export interface DbcMessage {
  /** Raw DBC ID (may have 0x80000000 bit set for extended IDs) */
  rawId: number;
  /** Masked CAN ID (11-bit or 29-bit) */
  id: number;
  isExtended: boolean;
  /** J1939 18-bit PGN if extended */
  pgn: number;
  name: string;
  dlc: number;
  sender: string;
  signals: DbcSignal[];
  comment?: string;
}

export interface DbcDatabase {
  name: string;
  messages: DbcMessage[];
  byExactId: Map<string, DbcMessage>;
  byPgn: Map<number, DbcMessage>;
  valTables: Map<string, Record<number, string>>;
}

export interface DecodedSignalValue {
  signal: DbcSignal;
  rawValue: number;
  physicalValue: number;
  formattedValue: string;
  enumLabel?: string;
}

export interface DecodedMessageResult {
  message: DbcMessage;
  signals: DecodedSignalValue[];
}

/**
 * Extracts 18-bit J1939 PGN from a 29-bit CAN ID.
 * PDU1 (PF < 240): PS is destination address -> PGN = (DP << 16) | (PF << 8)
 * PDU2 (PF >= 240): PS is group extension -> PGN = (DP << 16) | (PF << 8) | PS
 */
export function extractJ1939Pgn(canId29: number): number {
  const dp = (canId29 >>> 24) & 0x03; // EDP + DP
  const pf = (canId29 >>> 16) & 0xff;
  const ps = (canId29 >>> 8) & 0xff;
  if (pf < 240) {
    return (dp << 16) | (pf << 8);
  }
  return (dp << 16) | (pf << 8) | ps;
}

/**
 * Parses a Vector DBC file supporting:
 *  - BO_, SG_ (with M / m<N>, @1 Intel / @0 Motorola, +/- signedness), VAL_
 *    (full compatibility with CANTest FrameAnalyzerDLL.dll)
 *  - VAL_TABLE_, CM_, SIG_VALTYPE_ (extended modern features)
 */
export function parseDbc(text: string, name = 'loaded.dbc'): DbcDatabase {
  const messages: DbcMessage[] = [];
  const byExactId = new Map<string, DbcMessage>();
  const byPgn = new Map<number, DbcMessage>();
  const valTables = new Map<string, Record<number, string>>();
  const msgByRawId = new Map<number, DbcMessage>();

  const lines = text.split(/\r?\n/);
  let currentMsg: DbcMessage | null = null;

  const boRe = /^\s*BO_\s+(\d+)\s+([^\s:]+)\s*:\s*(\d+)\s+(\S+)/;
  const sgRe =
    /^\s*SG_\s+(\S+)\s+(?:(M)|m(\d+))?\s*:\s*(\d+)\|(\d+)@([01])([+-])\s*\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)\s*\[\s*([^|\s]+)\s*\|\s*([^\]\s]+)\s*\]\s*"([^"]*)"\s*(.*)$/;
  const valRe = /^\s*VAL_\s+(\d+)\s+(\S+)\s+(.*?)\s*;?\s*$/;
  const valTableRe = /^\s*VAL_TABLE_\s+(\S+)\s+(.*?)\s*;?\s*$/;
  const sigValTypeRe = /^\s*SIG_VALTYPE_\s+(\d+)\s+(\S+)\s*:\s*(\d+)\s*;?/;
  const cmSgRe = /^\s*CM_\s+SG_\s+(\d+)\s+(\S+)\s+"([^"]*)"\s*;?/;
  const cmBoRe = /^\s*CM_\s+BO_\s+(\d+)\s+"([^"]*)"\s*;?/;

  const parseValuePairs = (body: string): Record<number, string> => {
    const out: Record<number, string> = {};
    const pairRe = /(-?\d+)\s+"([^"]*)"/g;
    let m: RegExpExecArray | null;
    while ((m = pairRe.exec(body)) !== null) {
      out[parseInt(m[1], 10)] = m[2];
    }
    return out;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const boMatch = boRe.exec(line);
    if (boMatch) {
      const rawId = Number(boMatch[1]) >>> 0;
      const isExtended = (rawId & 0x80000000) !== 0 || rawId > 0x7ff;
      const id = isExtended ? rawId & 0x1fffffff : rawId & 0x7ff;
      const msg: DbcMessage = {
        rawId,
        id,
        isExtended,
        pgn: isExtended ? extractJ1939Pgn(id) : id,
        name: boMatch[2],
        dlc: parseInt(boMatch[3], 10),
        sender: boMatch[4],
        signals: [],
      };
      messages.push(msg);
      msgByRawId.set(rawId, msg);
      byExactId.set(`${isExtended ? 'E' : 'S'}:${id}`, msg);
      if (isExtended) {
        byPgn.set(msg.pgn, msg);
      }
      currentMsg = msg;
      continue;
    }

    const sgMatch = sgRe.exec(line);
    if (sgMatch && currentMsg) {
      const sig: DbcSignal = {
        name: sgMatch[1],
        isMultiplexer: sgMatch[2] === 'M',
        multiplexValue: sgMatch[3] !== undefined ? parseInt(sgMatch[3], 10) : null,
        startBit: parseInt(sgMatch[4], 10),
        length: parseInt(sgMatch[5], 10),
        byteOrder: sgMatch[6] === '1' ? 'intel' : 'motorola',
        isSigned: sgMatch[7] === '-',
        factor: parseFloat(sgMatch[8]),
        offset: parseFloat(sgMatch[9]),
        min: parseFloat(sgMatch[10]),
        max: parseFloat(sgMatch[11]),
        unit: sgMatch[12],
        receiver: sgMatch[13].trim() || 'Vector__XXX',
        valueType: 'int',
        valueTable: {},
      };
      currentMsg.signals.push(sig);
      continue;
    }

    if (!line.startsWith('SG_')) {
      currentMsg = null;
    }

    const valMatch = valRe.exec(line);
    if (valMatch) {
      const rawId = Number(valMatch[1]) >>> 0;
      const sigName = valMatch[2];
      const msg = msgByRawId.get(rawId);
      const sig = msg?.signals.find((s) => s.name === sigName);
      if (sig) {
        sig.valueTable = parseValuePairs(valMatch[3]);
      }
      continue;
    }

    const vtMatch = valTableRe.exec(line);
    if (vtMatch) {
      valTables.set(vtMatch[1], parseValuePairs(vtMatch[2]));
      continue;
    }

    const svtMatch = sigValTypeRe.exec(line);
    if (svtMatch) {
      const rawId = Number(svtMatch[1]) >>> 0;
      const sigName = svtMatch[2];
      const vt = parseInt(svtMatch[3], 10);
      const msg = msgByRawId.get(rawId);
      const sig = msg?.signals.find((s) => s.name === sigName);
      if (sig) {
        sig.valueType = vt === 1 ? 'float' : vt === 2 ? 'double' : 'int';
      }
      continue;
    }

    const cmSg = cmSgRe.exec(line);
    if (cmSg) {
      const rawId = Number(cmSg[1]) >>> 0;
      const msg = msgByRawId.get(rawId);
      const sig = msg?.signals.find((s) => s.name === cmSg[2]);
      if (sig) sig.comment = cmSg[3];
      continue;
    }

    const cmBo = cmBoRe.exec(line);
    if (cmBo) {
      const rawId = Number(cmBo[1]) >>> 0;
      const msg = msgByRawId.get(rawId);
      if (msg) msg.comment = cmBo[2];
      continue;
    }
  }

  return { name, messages, byExactId, byPgn, valTables };
}

/**
 * Extracts raw unsigned BigInt bits for both Intel (@1 little-endian) and
 * Motorola (@0 big-endian Vector sawtooth bit numbering).
 */
export function extractSignalBits(
  data: Uint8Array,
  startBit: number,
  length: number,
  byteOrder: 'intel' | 'motorola'
): bigint {
  if (length <= 0 || length > 64) return 0n;
  let result = 0n;

  if (byteOrder === 'intel') {
    for (let i = 0; i < length; i++) {
      const bitPos = startBit + i;
      const byteIdx = Math.floor(bitPos / 8);
      const bitInByte = bitPos % 8;
      if (byteIdx >= 0 && byteIdx < data.length) {
        const bit = BigInt((data[byteIdx] >>> bitInByte) & 1);
        result |= bit << BigInt(i);
      }
    }
  } else {
    // Motorola (@0): startBit is the MSB in Vector DBC convention
    let byteIdx = Math.floor(startBit / 8);
    let bitInByte = startBit % 8;
    for (let i = 0; i < length; i++) {
      result <<= 1n;
      if (byteIdx >= 0 && byteIdx < data.length) {
        const bit = BigInt((data[byteIdx] >>> bitInByte) & 1);
        result |= bit;
      }
      if (bitInByte === 0) {
        bitInByte = 7;
        byteIdx++;
      } else {
        bitInByte--;
      }
    }
  }
  return result;
}

function rawBitsToNumber(raw: bigint, sig: DbcSignal): number {
  if (sig.valueType === 'float' && sig.length === 32) {
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    dv.setUint32(0, Number(raw & 0xffffffffn), true);
    return dv.getFloat32(0, true);
  }
  if (sig.valueType === 'double' && sig.length === 64) {
    const buf = new ArrayBuffer(8);
    const dv = new DataView(buf);
    dv.setBigUint64(0, raw, true);
    return dv.getFloat64(0, true);
  }
  if (sig.isSigned && sig.length > 0 && sig.length <= 64) {
    const signBit = 1n << BigInt(sig.length - 1);
    if ((raw & signBit) !== 0n) {
      const full = 1n << BigInt(sig.length);
      return Number(raw - full);
    }
  }
  return Number(raw);
}

export function matchDbcMessage(
  db: DbcDatabase,
  frame: Pick<CanFrame, 'id' | 'externFlag'>,
  mode: DbcProtocolMode
): DbcMessage | undefined {
  const key = `${frame.externFlag ? 'E' : 'S'}:${frame.id}`;
  const exact = db.byExactId.get(key);
  if (exact) return exact;
  if (mode === 'J1939' && frame.externFlag) {
    const pgn = extractJ1939Pgn(frame.id);
    return db.byPgn.get(pgn);
  }
  return undefined;
}

export function decodeCanFrame(
  db: DbcDatabase,
  frame: CanFrame,
  mode: DbcProtocolMode = 'CAN'
): DecodedMessageResult | null {
  const msg = matchDbcMessage(db, frame, mode);
  if (!msg) return null;

  // Check if message has a multiplexer selector (M)
  let activeMuxValue: number | null = null;
  const muxSig = msg.signals.find((s) => s.isMultiplexer);
  if (muxSig) {
    const rawMux = extractSignalBits(frame.data, muxSig.startBit, muxSig.length, muxSig.byteOrder);
    activeMuxValue = rawBitsToNumber(rawMux, muxSig);
  }

  const decodedSignals: DecodedSignalValue[] = [];
  for (const sig of msg.signals) {
    if (sig.multiplexValue !== null && activeMuxValue !== null && sig.multiplexValue !== activeMuxValue) {
      continue;
    }
    const rawBits = extractSignalBits(frame.data, sig.startBit, sig.length, sig.byteOrder);
    const rawValue = rawBitsToNumber(rawBits, sig);
    const physicalValue = rawValue * sig.factor + sig.offset;
    const enumLabel = sig.valueTable[rawValue];
    const formattedValue = enumLabel
      ? `${enumLabel} (${rawValue})`
      : `${Number.isInteger(physicalValue) ? physicalValue : physicalValue.toFixed(2)}${sig.unit ? ` ${sig.unit}` : ''}`;

    decodedSignals.push({
      signal: sig,
      rawValue,
      physicalValue,
      formattedValue,
      enumLabel,
    });
  }

  return { message: msg, signals: decodedSignals };
}

/**
 * Built-in Electromobility + CANTest sample DBC so users can decode traffic immediately.
 * Combines EV Pack/Inverter signals + CANTest's real J1939_bms.dbc (BSD, CSD) & test.dbc (EMCY_118).
 */
export const BUILTIN_EV_DBC = `VERSION "1.0"

BO_ 513 EV_Pack_Status: 8 BMS
 SG_ PackVoltage : 0|16@1+ (0.1,0) [0|800] "V" VCU
 SG_ PackCurrent : 16|16@1- (0.1,0) [-500|500] "A" VCU
 SG_ PackSOC : 32|8@1+ (0.5,0) [0|100] "%" VCU
 SG_ MaxCellTemp : 40|8@1+ (1,-40) [-40|125] "degC" VCU
 SG_ ContactorState : 48|8@1+ (1,0) [0|3] "" VCU
 SG_ AliveCounter : 56|4@1+ (1,0) [0|15] "" VCU

BO_ 2565866496 EV_Inverter_Telemetry: 8 Inverter
 SG_ MotorSpeed : 0|16@1+ (1,0) [0|12000] "RPM" VCU
 SG_ MotorTorque : 16|16@1- (0.1,0) [-400|400] "Nm" VCU
 SG_ DcBusVoltage : 32|16@1+ (0.1,0) [0|800] "V" VCU
 SG_ IgbtTemp : 48|8@1+ (1,-40) [-40|150] "degC" VCU
 SG_ InverterState : 56|8@1+ (1,0) [0|3] "" VCU

BO_ 2552037118 BSD: 7 BMS
 SG_ BSD_AbortSOC : 0|8@1+ (1,0) [0|100] "%" Charger
 SG_ BSD_BatteryVoltageMin : 8|16@1+ (0.01,0) [0|24] "V" Charger
 SG_ BSD_BatteryVoltageMax : 24|16@1+ (0.01,0) [0|24] "V" Charger
 SG_ BSD_BatteryTempMax : 40|8@1+ (1,-50) [-50|200] "degC" Charger
 SG_ BSD_BatteryTempMin : 48|8@1+ (1,-50) [-50|200] "degC" Charger

BO_ 2552102654 CSD: 5 Charger
 SG_ CSD_TotalChargeTime : 0|16@1+ (1,0) [0|600] "min" BMS
 SG_ CSD_OutputEnergy : 16|16@1+ (0.1,0) [0|1000] "kWh" BMS
 SG_ CSD_ChargerNo : 32|8@1+ (1,1) [1|100] "" BMS

BO_ 246 EMCY_118: 8 Node1
 SG_ ManufacturerSpecific2 : 0|8@1+ (1,0) [0|255] "kpa" Vector__XXX
 SG_ ManufacturerSpecific3 : 8|8@1+ (1,0) [0|255] "unit C" Vector__XXX
 SG_ ManufacturerSpecific4 : 16|8@1+ (1.1,0.44) [0|500] "unit" Vector__XXX

BO_ 1793 CANopen_Heartbeat: 1 Node1
 SG_ NMT_State : 0|8@1+ (1,0) [0|127] "" Master

VAL_ 513 ContactorState 0 "Open" 1 "Closed" 2 "Precharge" 3 "Fault" ;
VAL_ 2565866496 InverterState 0 "Off" 1 "Ready" 2 "Drive" 3 "Fault" ;
VAL_ 246 ManufacturerSpecific4 127 "PreOperational" 5 "Operational" 4 "Stopped" 0 "Bootup" ;
VAL_ 246 ManufacturerSpecific3 127 "PreOperational" 5 "Operational" 4 "Stopped" 0 "Bootup" ;
VAL_ 1793 NMT_State 0 "Bootup" 4 "Stopped" 5 "Operational" 127 "PreOperational" ;
`;
