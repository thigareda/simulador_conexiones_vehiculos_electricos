import type { TransmitRequest } from './types';

export interface DecodedWireFrame {
  id: number;
  externFlag: boolean;
  remoteFlag: boolean;
  dataLen: number;
  data: Uint8Array;
}

/**
 * 1) ZLG CANET-TCP / CANETE 13-byte binary wire format (verified in CANET_TCP.dll & CANETE.dll §4.2):
 *    Byte 0      : [Bit7: ExternFlag] [Bit6: RemoteFlag] [Bits5..4: 0] [Bits3..0: DataLen]
 *    Bytes 1..4  : CAN ID in Big-Endian (htonl)
 *    Bytes 5..12 : 8 bytes CAN data (zero padded)
 */
export function encodeZlg13Byte(frame: TransmitRequest): Uint8Array {
  const buf = new Uint8Array(13);
  const dlc = Math.min(8, Math.max(0, frame.dataLen));
  buf[0] =
    (frame.externFlag ? 0x80 : 0) |
    (frame.remoteFlag ? 0x40 : 0) |
    (dlc & 0x0f);
  const id = (frame.externFlag ? frame.id & 0x1fffffff : frame.id & 0x7ff) >>> 0;
  buf[1] = (id >>> 24) & 0xff;
  buf[2] = (id >>> 16) & 0xff;
  buf[3] = (id >>> 8) & 0xff;
  buf[4] = id & 0xff;
  for (let i = 0; i < dlc; i++) {
    buf[5 + i] = frame.data[i] ?? 0;
  }
  return buf;
}

export function decodeZlg13Byte(bytes: Uint8Array, offset = 0): DecodedWireFrame | null {
  if (bytes.length - offset < 13) return null;
  const info = bytes[offset];
  const externFlag = (info & 0x80) !== 0;
  const remoteFlag = (info & 0x40) !== 0;
  const dataLen = Math.min(8, info & 0x0f);
  const rawId =
    ((bytes[offset + 1] << 24) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 8) |
      bytes[offset + 4]) >>>
    0;
  const id = externFlag ? rawId & 0x1fffffff : rawId & 0x7ff;
  const data = new Uint8Array(8);
  for (let i = 0; i < dataLen; i++) {
    data[i] = bytes[offset + 5 + i];
  }
  return { id, externFlag, remoteFlag, dataLen, data };
}

/**
 * 2) SLCAN / LAWICEL ASCII protocol (CANable, candleLight, USBtin, ESP32/Arduino SLCAN):
 *    t<III><L><DD...>\r  (11-bit Data)
 *    T<IIIIIIII><L><DD...>\r  (29-bit Data)
 *    r<III><L>\r  (11-bit RTR)
 *    R<IIIIIIII><L>\r  (29-bit RTR)
 */
export function encodeSlcan(frame: TransmitRequest): string {
  const dlc = Math.min(8, Math.max(0, frame.dataLen));
  const idMask = frame.externFlag ? 0x1fffffff : 0x7ff;
  const idWidth = frame.externFlag ? 8 : 3;
  const idHex = ((frame.id & idMask) >>> 0)
    .toString(16)
    .toUpperCase()
    .padStart(idWidth, '0');
  const cmd = frame.externFlag
    ? frame.remoteFlag
      ? 'R'
      : 'T'
    : frame.remoteFlag
      ? 'r'
      : 't';
  if (frame.remoteFlag) {
    return `${cmd}${idHex}${dlc}\r`;
  }
  let payload = '';
  for (let i = 0; i < dlc; i++) {
    payload += (frame.data[i] ?? 0).toString(16).toUpperCase().padStart(2, '0');
  }
  return `${cmd}${idHex}${dlc}${payload}\r`;
}

export function decodeSlcanLine(line: string): DecodedWireFrame | null {
  const trimmed = line.trim();
  if (trimmed.length < 5) return null;
  const cmd = trimmed[0];
  if (cmd !== 't' && cmd !== 'T' && cmd !== 'r' && cmd !== 'R') return null;

  const externFlag = cmd === 'T' || cmd === 'R';
  const remoteFlag = cmd === 'r' || cmd === 'R';
  const idLen = externFlag ? 8 : 3;
  if (trimmed.length < 1 + idLen + 1) return null;

  const idHex = trimmed.slice(1, 1 + idLen);
  if (!/^[0-9a-fA-F]+$/.test(idHex)) return null;
  const id = parseInt(idHex, 16) >>> 0;

  const dlcChar = trimmed[1 + idLen];
  const dataLen = parseInt(dlcChar, 10);
  if (Number.isNaN(dataLen) || dataLen < 0 || dataLen > 8) return null;

  const data = new Uint8Array(8);
  if (!remoteFlag) {
    const dataHex = trimmed.slice(2 + idLen, 2 + idLen + dataLen * 2);
    if (dataHex.length < dataLen * 2) return null;
    for (let i = 0; i < dataLen; i++) {
      const byteVal = parseInt(dataHex.slice(i * 2, i * 2 + 2), 16);
      if (Number.isNaN(byteVal)) return null;
      data[i] = byteVal;
    }
  }
  return { id, externFlag, remoteFlag, dataLen, data };
}

/**
 * 3) Waveshare USB-CAN-A Variable-Length Binary Frame:
 *    [0xAA] [0xC0 | Ext<<5 | RTR<<4 | DLC] [ID LE (2B std / 4B ext)] [Data (0..8B)] [0x55]
 */
export function encodeWaveshareVariable(frame: TransmitRequest): Uint8Array {
  const dlc = Math.min(8, Math.max(0, frame.dataLen));
  const idBytes = frame.externFlag ? 4 : 2;
  const payloadLen = frame.remoteFlag ? 0 : dlc;
  const out = new Uint8Array(2 + idBytes + payloadLen + 1);
  out[0] = 0xaa;
  out[1] =
    0xc0 |
    (frame.externFlag ? 0x20 : 0) |
    (frame.remoteFlag ? 0x10 : 0) |
    (dlc & 0x0f);
  const id = (frame.externFlag ? frame.id & 0x1fffffff : frame.id & 0x7ff) >>> 0;
  out[2] = id & 0xff;
  out[3] = (id >>> 8) & 0xff;
  if (frame.externFlag) {
    out[4] = (id >>> 16) & 0xff;
    out[5] = (id >>> 24) & 0xff;
  }
  for (let i = 0; i < payloadLen; i++) {
    out[2 + idBytes + i] = frame.data[i] ?? 0;
  }
  out[out.length - 1] = 0x55;
  return out;
}

export function extractWaveshareVariableFrames(buffer: Uint8Array): {
  frames: DecodedWireFrame[];
  remaining: Uint8Array;
} {
  const frames: DecodedWireFrame[] = [];
  let i = 0;
  while (i < buffer.length) {
    if (buffer[i] !== 0xaa) {
      i++;
      continue;
    }
    if (i + 2 > buffer.length) break;
    const typeByte = buffer[i + 1];
    if ((typeByte & 0xc0) !== 0xc0) {
      i++;
      continue;
    }
    const externFlag = (typeByte & 0x20) !== 0;
    const remoteFlag = (typeByte & 0x10) !== 0;
    const dataLen = Math.min(8, typeByte & 0x0f);
    const idBytes = externFlag ? 4 : 2;
    const payloadLen = remoteFlag ? 0 : dataLen;
    const totalLen = 2 + idBytes + payloadLen + 1;
    if (i + totalLen > buffer.length) break;
    if (buffer[i + totalLen - 1] !== 0x55) {
      i++;
      continue;
    }
    let id = buffer[i + 2] | (buffer[i + 3] << 8);
    if (externFlag) {
      id = (id | (buffer[i + 4] << 16) | (buffer[i + 5] << 24)) >>> 0;
    }
    const data = new Uint8Array(8);
    for (let k = 0; k < payloadLen; k++) {
      data[k] = buffer[i + 2 + idBytes + k];
    }
    frames.push({ id, externFlag, remoteFlag, dataLen, data });
    i += totalLen;
  }
  return { frames, remaining: buffer.slice(i) };
}

/**
 * 4) Waveshare USB-CAN-A Fixed 20-byte Binary Frame:
 *    [0xAA, 0x55, 0x01, frameType(1=std,2=ext), frameFormat(1=data,2=rtr), ID_LE(4B), DLC(1B), Data(8B), 0x00, Checksum]
 */
export function encodeWaveshareFixed20(frame: TransmitRequest): Uint8Array {
  const out = new Uint8Array(20);
  const dlc = Math.min(8, Math.max(0, frame.dataLen));
  const id = (frame.externFlag ? frame.id & 0x1fffffff : frame.id & 0x7ff) >>> 0;
  out[0] = 0xaa;
  out[1] = 0x55;
  out[2] = 0x01;
  out[3] = frame.externFlag ? 0x02 : 0x01;
  out[4] = frame.remoteFlag ? 0x02 : 0x01;
  out[5] = id & 0xff;
  out[6] = (id >>> 8) & 0xff;
  out[7] = (id >>> 16) & 0xff;
  out[8] = (id >>> 24) & 0xff;
  out[9] = dlc;
  for (let i = 0; i < dlc; i++) {
    out[10 + i] = frame.data[i] ?? 0;
  }
  out[18] = 0x00;
  let sum = 0;
  for (let i = 2; i <= 18; i++) sum += out[i];
  out[19] = sum & 0xff;
  return out;
}

export function extractWaveshareFixed20Frames(buffer: Uint8Array): {
  frames: DecodedWireFrame[];
  remaining: Uint8Array;
} {
  const frames: DecodedWireFrame[] = [];
  let i = 0;
  while (i <= buffer.length - 20) {
    if (buffer[i] === 0xaa && buffer[i + 1] === 0x55 && buffer[i + 2] === 0x01) {
      let sum = 0;
      for (let k = 2; k <= 18; k++) sum += buffer[i + k];
      if ((sum & 0xff) === buffer[i + 19]) {
        const externFlag = buffer[i + 3] === 0x02;
        const remoteFlag = buffer[i + 4] === 0x02;
        const id =
          (buffer[i + 5] |
            (buffer[i + 6] << 8) |
            (buffer[i + 7] << 16) |
            (buffer[i + 8] << 24)) >>>
          0;
        const dataLen = Math.min(8, buffer[i + 9]);
        const data = new Uint8Array(8);
        for (let k = 0; k < dataLen; k++) data[k] = buffer[i + 10 + k];
        frames.push({ id, externFlag, remoteFlag, dataLen, data });
        i += 20;
        continue;
      }
    }
    i++;
  }
  return { frames, remaining: buffer.slice(i) };
}

/**
 * 5) Flexible ASCII / candump / Arduino CSV line parser:
 *    Supports:
 *      "123#1122334455667788" (candump style)
 *      "0x18F00400,8,01 02 03 04 05 06 07 08"
 *      "123,4,AA BB CC DD"
 */
export function decodeAsciiLine(line: string): DecodedWireFrame | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) return null;

  // Candump format: ID#DATA or can0 123#112233
  const hashMatch = trimmed.match(/(?:^|\s)(?:0x)?([0-9a-fA-F]{1,8})#([0-9a-fA-F]{0,16}|R\d?)$/);
  if (hashMatch) {
    const idHex = hashMatch[1];
    const id = parseInt(idHex, 16) >>> 0;
    const externFlag = id > 0x7ff || idHex.length > 3;
    const payload = hashMatch[2];
    if (payload.startsWith('R')) {
      const dlc = payload.length > 1 ? Math.min(8, parseInt(payload.slice(1), 10) || 0) : 0;
      return { id, externFlag, remoteFlag: true, dataLen: dlc, data: new Uint8Array(8) };
    }
    const dataLen = Math.min(8, Math.floor(payload.length / 2));
    const data = new Uint8Array(8);
    for (let i = 0; i < dataLen; i++) {
      data[i] = parseInt(payload.slice(i * 2, i * 2 + 2), 16);
    }
    return { id, externFlag, remoteFlag: false, dataLen, data };
  }

  // CSV format: ID,DLC,B0 B1 B2...
  const csvParts = trimmed.split(/[,;]+/).map((p) => p.trim());
  if (csvParts.length >= 2) {
    const idStr = csvParts[0].replace(/^0x/i, '');
    if (!/^[0-9a-fA-F]{1,8}$/.test(idStr)) return null;
    const id = parseInt(idStr, 16) >>> 0;
    const externFlag = id > 0x7ff || idStr.length > 3;
    const hexTokens = (csvParts.length >= 3 ? csvParts.slice(2).join(' ') : csvParts[1])
      .replace(/^0x/gi, '')
      .split(/[\s-]+/)
      .filter((t) => /^[0-9a-fA-F]{1,2}$/.test(t));
    const dataLen = Math.min(8, hexTokens.length);
    const data = new Uint8Array(8);
    for (let i = 0; i < dataLen; i++) {
      data[i] = parseInt(hexTokens[i], 16);
    }
    return { id, externFlag, remoteFlag: false, dataLen, data };
  }

  return null;
}

export function encodeAsciiLine(frame: TransmitRequest): string {
  const idWidth = frame.externFlag ? 8 : 3;
  const idHex = frame.id.toString(16).toUpperCase().padStart(idWidth, '0');
  if (frame.remoteFlag) return `${idHex}#R${frame.dataLen}\n`;
  let payload = '';
  for (let i = 0; i < frame.dataLen; i++) {
    payload += (frame.data[i] ?? 0).toString(16).toUpperCase().padStart(2, '0');
  }
  return `${idHex}#${payload}\n`;
}

export function bytesToHex(bytes: Uint8Array, limit = 64): string {
  const n = Math.min(bytes.length, limit);
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    parts.push(bytes[i].toString(16).toUpperCase().padStart(2, '0'));
  }
  return bytes.length > limit ? `${parts.join(' ')} …` : parts.join(' ');
}

export function bytesToSafeAscii(bytes: Uint8Array, limit = 80): string {
  const n = Math.min(bytes.length, limit);
  let out = '';
  for (let i = 0; i < n; i++) {
    const b = bytes[i];
    if (b >= 32 && b <= 126) out += String.fromCharCode(b);
    else if (b === 13) out += '\\r';
    else if (b === 10) out += '\\n';
    else out += '.';
  }
  return out;
}

export function parseHexString(hex: string): Uint8Array {
  const cleaned = hex.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
  const len = Math.floor(cleaned.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
