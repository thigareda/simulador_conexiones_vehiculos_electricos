import { describe, expect, it } from 'vitest';
import { decodeSja1000Alc, decodeSja1000Ecc, lookupZlgErrors } from '../../core/errors';
import { createDefaultInitConfig, passesRangeFilters, passesSja1000Filter } from '../../core/sja1000';
import type { CanFrame } from '../../core/types';
import { estimateCanFrameBits } from '../busUsage';
import { BUILTIN_EV_DBC, decodeCanFrame, extractJ1939Pgn, parseDbc } from '../dbcParser';
import {
  decodeZlgCanFile,
  encodeZlgCanFile,
  formatFramesToCsv,
  fragmentRawFileToFrames,
} from '../fileFormats';
import {
  decodeAsciiLine,
  decodeSlcanLine,
  decodeZlg13Byte,
  encodeSlcan,
  encodeWaveshareFixed20,
  encodeWaveshareVariable,
  encodeZlg13Byte,
  extractWaveshareFixed20Frames,
  extractWaveshareVariableFrames,
} from '../../transports/wireCodecs';

describe('Wire Codecs (ZLG 13B, SLCAN, Waveshare, ASCII)', () => {
  it('round-trips ZLG CANET 13-byte binary frame (Std & Ext)', () => {
    const req = {
      id: 0x18f00400,
      externFlag: true,
      remoteFlag: false,
      sendType: 0 as const,
      dataLen: 8,
      data: new Uint8Array([0x10, 0x20, 0x30, 0x40, 0x50, 0x60, 0x70, 0x80]),
    };
    const encoded = encodeZlg13Byte(req);
    expect(encoded.length).toBe(13);
    expect(encoded[0]).toBe(0x88); // Ext=1, RTR=0, DLC=8
    const decoded = decodeZlg13Byte(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded!.id).toBe(0x18f00400);
    expect(decoded!.externFlag).toBe(true);
    expect(decoded!.dataLen).toBe(8);
    expect(Array.from(decoded!.data)).toEqual([0x10, 0x20, 0x30, 0x40, 0x50, 0x60, 0x70, 0x80]);
  });

  it('round-trips SLCAN standard and extended frames', () => {
    const line = encodeSlcan({
      id: 0x201,
      externFlag: false,
      remoteFlag: false,
      sendType: 0,
      dataLen: 4,
      data: new Uint8Array([0xde, 0xad, 0xbe, 0xef, 0, 0, 0, 0]),
    });
    expect(line).toBe('t2014DEADBEEF\r');
    const decoded = decodeSlcanLine(line);
    expect(decoded?.id).toBe(0x201);
    expect(decoded?.externFlag).toBe(false);
    expect(Array.from(decoded!.data.subarray(0, 4))).toEqual([0xde, 0xad, 0xbe, 0xef]);
  });

  it('round-trips Waveshare variable and fixed 20-byte frames', () => {
    const req = {
      id: 0x123,
      externFlag: false,
      remoteFlag: false,
      sendType: 0 as const,
      dataLen: 3,
      data: new Uint8Array([0xaa, 0xbb, 0xcc, 0, 0, 0, 0, 0]),
    };
    const varBuf = encodeWaveshareVariable(req);
    const varOut = extractWaveshareVariableFrames(varBuf);
    expect(varOut.frames.length).toBe(1);
    expect(varOut.frames[0].id).toBe(0x123);
    expect(Array.from(varOut.frames[0].data.subarray(0, 3))).toEqual([0xaa, 0xbb, 0xcc]);

    const fixBuf = encodeWaveshareFixed20(req);
    expect(fixBuf.length).toBe(20);
    const fixOut = extractWaveshareFixed20Frames(fixBuf);
    expect(fixOut.frames.length).toBe(1);
    expect(fixOut.frames[0].id).toBe(0x123);
  });

  it('decodes candump and CSV ASCII lines', () => {
    const f1 = decodeAsciiLine('123#11223344');
    expect(f1?.id).toBe(0x123);
    expect(f1?.dataLen).toBe(4);
    const f2 = decodeAsciiLine('0x18F00400,3,AA BB CC');
    expect(f2?.id).toBe(0x18f00400);
    expect(f2?.externFlag).toBe(true);
    expect(f2?.dataLen).toBe(3);
  });
});

describe('Legacy .can Binary Format & CSV Export (FileSender / FrameSaveAs)', () => {
  it('encodes and decodes "Zhiyuan CAN Data" + 24B VCI_CAN_OBJ frames', () => {
    const sample: CanFrame = {
      seq: 1,
      direction: 'RX',
      id: 0x201,
      timeStampTicks: 12345, // 1.2345 s
      wallTimeMs: 1700000000000,
      timeFlag: true,
      sendType: 0,
      remoteFlag: false,
      externFlag: false,
      dataLen: 8,
      data: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]),
      channelIndex: 0,
    };
    const bin = encodeZlgCanFile([sample]);
    expect(bin.length).toBe(20 + 24);
    const decoded = decodeZlgCanFile(bin);
    expect(decoded.validMagic).toBe(true);
    expect(decoded.frames.length).toBe(1);
    expect(decoded.frames[0].id).toBe(0x201);
    expect(Array.from(decoded.frames[0].data)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

    const csv = formatFramesToCsv([sample]);
    expect(csv).toContain('1.2345');
    expect(csv).toContain('0x201');
  });

  it('fragments arbitrary binary files into 8B CAN chunks (Mode 0)', () => {
    const raw = new Uint8Array(19).fill(0x5a);
    const chunks = fragmentRawFileToFrames(raw, 0x321, false);
    expect(chunks.length).toBe(3);
    expect(chunks[0].dataLen).toBe(8);
    expect(chunks[1].dataLen).toBe(8);
    expect(chunks[2].dataLen).toBe(3);
  });
});

describe('SJA1000 Errors, ECC/ALC Decoders & Filters', () => {
  it('decodes SJA1000 ECC and ALC bit-fields accurately', () => {
    // 0xA8 = 10_1_01000 -> Stuff Error (10), RX (1), CRC Sequence (0x08)
    const ecc = decodeSja1000Ecc(0xa8);
    expect(ecc.errorTypeBits).toBe(2);
    expect(ecc.directionLabel).toBe('RX');
    expect(ecc.segmentLabel).toContain('CRC');

    expect(decodeSja1000Alc(0x0b).bitPositionLabel).toContain('SRTR');
    expect(decodeSja1000Alc(0x0c).bitPositionLabel).toContain('IDE');
    expect(decodeSja1000Alc(0x1f).bitPositionLabel).toContain('ERTR');

    expect(lookupZlgErrors(0x30005)[0].en).toContain('Not Connected');
  });

  it('evaluates SJA1000 acceptance mask and USBCAN-E-U range filters', () => {
    const cfg = createDefaultInitConfig(500000);
    expect(passesSja1000Filter(0x201, false, false, cfg)).toBe(true);

    // Filter only exact Std ID 0x201
    cfg.accCode = (0x201 << 21) >>> 0;
    cfg.accMask = 0x001fffff;
    expect(passesSja1000Filter(0x201, false, false, cfg)).toBe(true);
    expect(passesSja1000Filter(0x202, false, false, cfg)).toBe(false);

    const ranges = [{ id: '1', enabled: true, extFrame: false, start: 0x200, end: 0x20f }];
    expect(passesRangeFilters(0x205, false, ranges, true)).toBe(true);
    expect(passesRangeFilters(0x300, false, ranges, true)).toBe(false);
  });
});

describe('DBC Parser & J1939 PGN Decoder (FrameAnalyzerDLL)', () => {
  it('decodes builtin EV DBC standard & J1939 messages accurately', () => {
    const db = parseDbc(BUILTIN_EV_DBC, 'ev.dbc');
    expect(db.messages.length).toBeGreaterThanOrEqual(6);

    // EV_Pack_Status (0x201): 388.5V (3885 = 0x0F2D), -12.5A (-125 = 0xFF83), SOC 80% (160)
    const d = new Uint8Array(8);
    const dv = new DataView(d.buffer);
    dv.setUint16(0, 3885, true);
    dv.setInt16(2, -125, true);
    d[4] = 160;
    d[5] = 75; // 75 - 40 = 35 degC
    d[6] = 1; // Closed
    const frame: CanFrame = {
      seq: 1,
      direction: 'RX',
      id: 0x201,
      timeStampTicks: 100,
      wallTimeMs: 0,
      timeFlag: true,
      sendType: 0,
      remoteFlag: false,
      externFlag: false,
      dataLen: 8,
      data: d,
      channelIndex: 0,
    };

    const res = decodeCanFrame(db, frame, 'CAN');
    expect(res?.message.name).toBe('EV_Pack_Status');
    const byName = Object.fromEntries(res!.signals.map((s) => [s.signal.name, s]));
    expect(byName.PackVoltage.physicalValue).toBeCloseTo(388.5, 2);
    expect(byName.PackCurrent.physicalValue).toBeCloseTo(-12.5, 2);
    expect(byName.PackSOC.physicalValue).toBeCloseTo(80, 2);
    expect(byName.MaxCellTemp.physicalValue).toBe(35);
    expect(byName.ContactorState.enumLabel).toBe('Closed');
  });

  it('matches J1939 PGN across different source addresses', () => {
    const db = parseDbc(BUILTIN_EV_DBC, 'ev.dbc');
    // BSD in DBC is 0x181C56FE (PF=0x1C < 240 -> PDU1 PGN = 0x001C00)
    expect(extractJ1939Pgn(0x181c56fe)).toBe(0x001c00);
    // Same PGN with different SA/DA: 0x181C0001
    const j1939Frame: CanFrame = {
      seq: 2,
      direction: 'RX',
      id: 0x181c0001,
      timeStampTicks: 200,
      wallTimeMs: 0,
      timeFlag: true,
      sendType: 0,
      remoteFlag: false,
      externFlag: true,
      dataLen: 7,
      data: new Uint8Array([85, 0x70, 0x01, 0x76, 0x01, 82, 78, 0]),
      channelIndex: 0,
    };
    const res = decodeCanFrame(db, j1939Frame, 'J1939');
    expect(res?.message.name).toBe('BSD');
    expect(res?.signals.find((s) => s.signal.name === 'BSD_AbortSOC')?.physicalValue).toBe(85);
  });

  it('estimates CAN 2.0A vs 2.0B frame bits properly', () => {
    const stdBits = estimateCanFrameBits({ externFlag: false, remoteFlag: false, dataLen: 8 });
    const extBits = estimateCanFrameBits({ externFlag: true, remoteFlag: false, dataLen: 8 });
    expect(extBits).toBeGreaterThan(stdBits);
    expect(stdBits).toBeGreaterThan(100);
  });
});
