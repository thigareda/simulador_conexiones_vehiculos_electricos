import type { VciErrInfo } from './types';

export interface ZlgErrorDef {
  code: number;
  hex: string;
  en: string;
  es: string;
  origin: string;
  severity: 'warn' | 'error' | 'critical';
}

/**
 * Complete 21-code ZLG CANTest error table verified in ErrorCodeDisplay.dll::FUN_10002cc0
 * (Evidence ID: ev_3279d8ad3981).
 */
export const ZLG_ERROR_CATALOG: ZlgErrorDef[] = [
  { code: 0x0001, hex: '0x0001', en: 'CAN FIFO overflow', es: 'Desbordamiento FIFO CAN', origin: 'Bus CAN / usbcan.dll (0xE1/0xEF)', severity: 'error' },
  { code: 0x0002, hex: '0x0002', en: 'CAN Send Err Alarm', es: 'Alarma de error de envío CAN', origin: 'Bus CAN / usbcan.dll (0xE2)', severity: 'warn' },
  { code: 0x0004, hex: '0x0004', en: 'CAN Err Passive', es: 'Controlador CAN en Error Pasivo', origin: 'SJA1000 / usbcan.dll (0xE3 + ECC)', severity: 'error' },
  { code: 0x0008, hex: '0x0008', en: 'CAN Lose (Arbitration Lost)', es: 'Pérdida de arbitraje CAN', origin: 'SJA1000 / usbcan.dll (0xE4 + ALC)', severity: 'warn' },
  { code: 0x0010, hex: '0x0010', en: 'CANBus Err', es: 'Error físico en Bus CAN', origin: 'Bus CAN / usbcan.dll (0xE5)', severity: 'error' },
  { code: 0x0020, hex: '0x0020', en: 'CANBus Off', es: 'Controlador en estado Bus-Off', origin: 'SJA1000 (TEC >= 256)', severity: 'critical' },
  { code: 0x0100, hex: '0x0100', en: 'The Device Has Opened', es: 'El dispositivo ya está abierto', origin: 'Driver / HAL', severity: 'warn' },
  { code: 0x0200, hex: '0x0200', en: 'Open Err', es: 'Error al abrir el dispositivo', origin: 'Driver / Web Serial', severity: 'error' },
  { code: 0x0400, hex: '0x0400', en: 'The Device Has not Opened', es: 'El dispositivo no está abierto', origin: 'Driver / HAL', severity: 'warn' },
  { code: 0x0800, hex: '0x0800', en: 'Buffer has overflowed', es: 'Desbordamiento del buffer RX', origin: 'Cola RX del driver', severity: 'error' },
  { code: 0x1000, hex: '0x1000', en: 'The Device Is Not Existed', es: 'Tipo de dispositivo inexistente', origin: 'ControlCAN.dll', severity: 'error' },
  { code: 0x2000, hex: '0x2000', en: 'Load Dll Failed', es: 'Fallo al cargar driver/transporte', origin: 'ControlCAN.dll', severity: 'critical' },
  { code: 0x4000, hex: '0x4000', en: 'CMD Failed', es: 'Fallo o timeout en comando', origin: 'USB / Serial CMD', severity: 'error' },
  { code: 0x8000, hex: '0x8000', en: 'Out of Memory', es: 'Memoria insuficiente', origin: 'Driver', severity: 'critical' },
  { code: 0x10000, hex: '0x10000', en: 'The Port Had Opened', es: 'El puerto serial/red ya está abierto', origin: 'Serial / Red', severity: 'warn' },
  { code: 0x20000, hex: '0x20000', en: 'The Device Index Had Been Used', es: 'Índice de dispositivo ocupado', origin: 'HAL', severity: 'warn' },
  { code: 0x30001, hex: '0x30001', en: 'RefType Param Not Existed', es: 'Parámetro RefType inexistente', origin: 'CANET_TCP.dll', severity: 'warn' },
  { code: 0x30002, hex: '0x30002', en: 'Create Socket Failed', es: 'Fallo al crear socket / WebSocket', origin: 'CANET_TCP / CANETE', severity: 'error' },
  { code: 0x30003, hex: '0x30003', en: 'Connect Failed', es: 'Fallo de conexión remota', origin: 'CANET_TCP', severity: 'error' },
  { code: 0x30004, hex: '0x30004', en: 'The Device Is Not Start Up', es: 'El canal CAN no está iniciado', origin: 'CANET_TCP', severity: 'warn' },
  { code: 0x30005, hex: '0x30005', en: 'The Device Is Not Connected', es: 'El dispositivo no está conectado', origin: 'CANET_TCP / Serial', severity: 'error' },
  { code: 0x30006, hex: '0x30006', en: 'Just Send Part Frm', es: 'Envío parcial de tramas', origin: 'CANET_TCP', severity: 'warn' },
  { code: 0x30007, hex: '0x30007', en: 'Send Too Fast', es: 'Frecuencia de envío excesiva', origin: 'CANET_TCP', severity: 'warn' },
];

export interface DecodedSja1000Ecc {
  raw: number;
  errorTypeBits: number;
  errorTypeLabel: string;
  directionBit: number;
  directionLabel: 'RX' | 'TX';
  segmentCode: number;
  segmentLabel: string;
}

const ECC_TYPES: Record<number, string> = {
  0: 'Bit Error (00)',
  1: 'Form Error (01)',
  2: 'Stuff Error (10)',
  3: 'Other Error (11)',
};

const ECC_SEGMENTS: Record<number, string> = {
  0x03: 'Start of Frame (SOF)',
  0x02: 'ID.28 to ID.21',
  0x06: 'ID.20 to ID.18',
  0x04: 'SRTR bit',
  0x05: 'IDE bit',
  0x07: 'ID.17 to ID.13',
  0x0f: 'ID.12 to ID.5',
  0x0e: 'ID.4 to ID.0',
  0x0c: 'RTR bit',
  0x0d: 'Reserved bit 1',
  0x09: 'Reserved bit 0',
  0x0b: 'Data Length Code (DLC)',
  0x0a: 'Data Field',
  0x08: 'CRC Sequence',
  0x18: 'CRC Delimiter',
  0x19: 'Acknowledge Slot',
  0x1b: 'Acknowledge Delimiter',
  0x1a: 'End of Frame (EOF)',
  0x12: 'Intermission',
  0x11: 'Active Error Flag',
  0x16: 'Passive Error Flag',
  0x13: 'Tolerate Dominant Bits',
  0x17: 'Error Delimiter',
  0x1c: 'Overload Flag',
};

/**
 * Exact bit-level SJA1000 Error Code Capture (ECC) decoder verified in
 * ErrorCodeDisplay.dll::FUN_10003090 / FUN_10003180.
 */
export function decodeSja1000Ecc(eccByte: number): DecodedSja1000Ecc {
  const raw = eccByte & 0xff;
  const errorTypeBits = (raw >>> 6) & 0x03;
  const directionBit = (raw >>> 5) & 0x01;
  const segmentCode = raw & 0x1f;
  return {
    raw,
    errorTypeBits,
    errorTypeLabel: ECC_TYPES[errorTypeBits] ?? 'Unknown',
    directionBit,
    directionLabel: directionBit === 1 ? 'RX' : 'TX',
    segmentCode,
    segmentLabel: ECC_SEGMENTS[segmentCode] ?? `Unknown segment (0x${segmentCode.toString(16).toUpperCase()})`,
  };
}

export interface DecodedSja1000Alc {
  raw: number;
  code: number;
  bitPositionLabel: string;
}

/**
 * Exact bit-level SJA1000 Arbitration Lost Capture (ALC) decoder verified in
 * ErrorCodeDisplay.dll::FUN_10003540.
 */
export function decodeSja1000Alc(alcByte: number): DecodedSja1000Alc {
  const raw = alcByte & 0xff;
  const code = raw & 0x1f;
  let bitPositionLabel: string;
  if (code <= 10) {
    bitPositionLabel = `Arbitration lost at ID bit ${code + 1} (Base ID)`;
  } else if (code === 11) {
    bitPositionLabel = 'Arbitration lost at SRTR bit (0x0B)';
  } else if (code === 12) {
    bitPositionLabel = 'Arbitration lost at IDE bit (0x0C)';
  } else if (code <= 30) {
    bitPositionLabel = `Arbitration lost at Extended ID bit ${code - 1}`;
  } else {
    bitPositionLabel = 'Arbitration lost at ERTR bit (0x1F)';
  }
  return { raw, code, bitPositionLabel };
}

export function lookupZlgErrors(errCode: number): ZlgErrorDef[] {
  const exact = ZLG_ERROR_CATALOG.find((e) => e.code === errCode);
  if (exact) return [exact];
  // Check bitmask for low 16-bit bus errors (0x0001..0x0020)
  const matches = ZLG_ERROR_CATALOG.filter((e) => e.code <= 0x8000 && (errCode & e.code) !== 0);
  if (matches.length > 0) return matches;
  return [
    {
      code: errCode,
      hex: `0x${errCode.toString(16).toUpperCase().padStart(4, '0')}`,
      en: `Unknown Error (${errCode})`,
      es: `Error desconocido (0x${errCode.toString(16).toUpperCase()})`,
      origin: 'Unknown',
      severity: 'error',
    },
  ];
}

export function formatErrSummary(info: VciErrInfo, lang: 'es' | 'en' | 'zh' = 'es'): string {
  const defs = lookupZlgErrors(info.errCode);
  const names = defs.map((d) => (lang === 'en' ? d.en : d.es)).join(' + ');
  const parts = [`[0x${info.errCode.toString(16).toUpperCase().padStart(4, '0')}] ${names}`];
  if ((info.errCode & 0x0004) !== 0 || info.passiveErrData[0] !== 0) {
    const ecc = decodeSja1000Ecc(info.passiveErrData[0]);
    parts.push(`ECC=${ecc.errorTypeLabel} ${ecc.directionLabel} @ ${ecc.segmentLabel} (REC=${info.passiveErrData[1]}, TEC=${info.passiveErrData[2]})`);
  }
  if ((info.errCode & 0x0008) !== 0 || info.arLostErrData !== 0) {
    const alc = decodeSja1000Alc(info.arLostErrData);
    parts.push(`ALC=${alc.bitPositionLabel}`);
  }
  return parts.join(' | ');
}
