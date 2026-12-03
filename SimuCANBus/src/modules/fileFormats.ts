import type { CanFrame, CanSendType } from '../core/types';
import type { TransmitRequest } from '../transports/types';

/**
 * Legacy ZLG CANTest binary .can file header verified in FileSender.dll::FUN_10001510:
 *   20 bytes (0x14): "Zhiyuan CAN Data\0\0\0\0"
 *   Followed by N * 24-byte VCI_CAN_OBJ packed structs (little-endian).
 */
export const ZLG_CAN_MAGIC = 'Zhiyuan CAN Data';
export const ZLG_CAN_HEADER_SIZE = 20;
export const VCI_CAN_OBJ_SIZE = 24;

export function encodeZlgCanFile(frames: CanFrame[]): Uint8Array {
  const buf = new Uint8Array(ZLG_CAN_HEADER_SIZE + frames.length * VCI_CAN_OBJ_SIZE);
  const encoder = new TextEncoder();
  buf.set(encoder.encode(ZLG_CAN_MAGIC), 0);

  const dv = new DataView(buf.buffer);
  frames.forEach((f, idx) => {
    const off = ZLG_CAN_HEADER_SIZE + idx * VCI_CAN_OBJ_SIZE;
    dv.setUint32(off + 0x00, f.id >>> 0, true);
    dv.setUint32(off + 0x04, f.timeStampTicks >>> 0, true);
    buf[off + 0x08] = f.timeFlag ? 1 : 0;
    buf[off + 0x09] = f.sendType & 0xff;
    buf[off + 0x0a] = f.remoteFlag ? 1 : 0;
    buf[off + 0x0b] = f.externFlag ? 1 : 0;
    const dlc = Math.min(8, f.dataLen);
    buf[off + 0x0c] = dlc;
    for (let i = 0; i < 8; i++) {
      buf[off + 0x0d + i] = i < dlc ? (f.data[i] ?? 0) : 0;
    }
    buf[off + 0x15] = 0;
    buf[off + 0x16] = f.reservedError ?? 0;
    buf[off + 0x17] = 0;
  });

  return buf;
}

export function decodeZlgCanFile(bytes: Uint8Array): {
  validMagic: boolean;
  frames: TransmitRequest[];
} {
  if (bytes.length < ZLG_CAN_HEADER_SIZE) {
    return { validMagic: false, frames: [] };
  }
  const decoder = new TextDecoder();
  const magic = decoder.decode(bytes.subarray(0, ZLG_CAN_MAGIC.length));
  if (magic !== ZLG_CAN_MAGIC) {
    return { validMagic: false, frames: [] };
  }

  const count = Math.floor((bytes.length - ZLG_CAN_HEADER_SIZE) / VCI_CAN_OBJ_SIZE);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const frames: TransmitRequest[] = [];

  for (let i = 0; i < count; i++) {
    const off = ZLG_CAN_HEADER_SIZE + i * VCI_CAN_OBJ_SIZE;
    const id = dv.getUint32(off + 0x00, true);
    const sendType = (bytes[off + 0x09] & 0x03) as CanSendType;
    const remoteFlag = bytes[off + 0x0a] !== 0;
    const externFlag = bytes[off + 0x0b] !== 0;
    const dataLen = Math.min(8, bytes[off + 0x0c]);
    const data = new Uint8Array(8);
    for (let k = 0; k < dataLen; k++) {
      data[k] = bytes[off + 0x0d + k];
    }
    frames.push({ id, externFlag, remoteFlag, sendType, dataLen, data });
  }

  return { validMagic: true, frames };
}

/**
 * FileSender.dll Mode 0 ("All file(*.*)"): fragments any raw binary file into 8-byte CAN frames.
 */
export function fragmentRawFileToFrames(
  bytes: Uint8Array,
  targetId: number,
  externFlag: boolean,
  sendType: CanSendType = 0
): TransmitRequest[] {
  const frames: TransmitRequest[] = [];
  for (let off = 0; off < bytes.length; off += 8) {
    const slice = bytes.subarray(off, Math.min(bytes.length, off + 8));
    const data = new Uint8Array(8);
    data.set(slice, 0);
    frames.push({
      id: targetId,
      externFlag,
      remoteFlag: false,
      sendType,
      dataLen: slice.length,
      data,
    });
  }
  return frames;
}

export function formatFrameHexData(data: Uint8Array, dataLen: number): string {
  const parts: string[] = [];
  for (let i = 0; i < dataLen; i++) {
    parts.push((data[i] ?? 0).toString(16).toUpperCase().padStart(2, '0'));
  }
  return parts.join(' ');
}

/**
 * Formats frames to CSV matching FrameSaveAs.dll (TimeStamp * 0.1 / 1000.0 -> %.4f s, UTF-8 without BOM).
 */
export function formatFramesToCsv(frames: CanFrame[]): string {
  const header = 'Seq,Direction,TimeStamp_s,ID_Hex,Format,Type,DLC,Data_Hex';
  const rows = frames.map((f) => {
    const tsSec = ((f.timeStampTicks * 0.1) / 1000.0).toFixed(4);
    const idHex = `0x${f.id.toString(16).toUpperCase().padStart(f.externFlag ? 8 : 3, '0')}`;
    const fmt = f.externFlag ? 'Extended' : 'Standard';
    const type = f.remoteFlag ? 'Remote' : 'Data';
    const dataHex = formatFrameHexData(f.data, f.dataLen);
    return `${f.seq},${f.direction},${tsSec},${idHex},${fmt},${type},${f.dataLen},"${dataHex}"`;
  });
  return [header, ...rows].join('\n') + '\n';
}

/**
 * Formats frames to tabular TXT matching cantest.exe::FUN_00404c60 / FrameSaveAs.dll.
 */
export function formatFramesToTxt(frames: CanFrame[]): string {
  const header = 'Seq\t\tDir   Time(s)          ID          Format    Type   DLC  Data(HEX)';
  const rows = frames.map((f) => {
    const tsSec = ((f.timeStampTicks * 0.1) / 1000.0).toFixed(4).padStart(10, ' ');
    const idHex = `0x${f.id.toString(16).toUpperCase().padStart(f.externFlag ? 8 : 3, '0')}`.padStart(10, ' ');
    const fmt = (f.externFlag ? 'Extended' : 'Standard').padEnd(8, ' ');
    const type = (f.remoteFlag ? 'Remote' : 'Data').padEnd(6, ' ');
    const dataHex = formatFrameHexData(f.data, f.dataLen);
    return `${f.seq}\t\t${f.direction}   ${tsSec}   ${idHex}  ${fmt}  ${type}  ${f.dataLen}    ${dataHex}`;
  });
  return [header, ...rows].join('\n') + '\n';
}

export function triggerBlobDownload(content: BlobPart, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
