import type { VciFilterRecord, VciInitConfig } from './types';

export interface BaudratePreset {
  label: string;
  bps: number;
  btr0: number;
  btr1: number;
  slcanCode: string; // S0..S8
}

/**
 * Standard ZLG CANTest SJA1000 16 MHz BTR0/BTR1 table.
 * Default in cantest.exe::FUN_00401b50 is BTR0=0x00, BTR1=0x14 (1000 kbps).
 */
export const SJA1000_BAUDRATES: BaudratePreset[] = [
  { label: '5 kbps', bps: 5000, btr0: 0xbf, btr1: 0xff, slcanCode: 'S0' },
  { label: '10 kbps', bps: 10000, btr0: 0x31, btr1: 0x1c, slcanCode: 'S0' },
  { label: '20 kbps', bps: 20000, btr0: 0x18, btr1: 0x1c, slcanCode: 'S1' },
  { label: '40 kbps', bps: 40000, btr0: 0x87, btr1: 0xff, slcanCode: 'S2' },
  { label: '50 kbps', bps: 50000, btr0: 0x09, btr1: 0x1c, slcanCode: 'S2' },
  { label: '80 kbps', bps: 80000, btr0: 0x83, btr1: 0xff, slcanCode: 'S3' },
  { label: '100 kbps', bps: 100000, btr0: 0x04, btr1: 0x1c, slcanCode: 'S3' },
  { label: '125 kbps', bps: 125000, btr0: 0x03, btr1: 0x1c, slcanCode: 'S4' },
  { label: '200 kbps', bps: 200000, btr0: 0x81, btr1: 0xfa, slcanCode: 'S5' },
  { label: '250 kbps (J1939 / EV)', bps: 250000, btr0: 0x01, btr1: 0x1c, slcanCode: 'S5' },
  { label: '400 kbps', bps: 400000, btr0: 0x80, btr1: 0xfa, slcanCode: 'S6' },
  { label: '500 kbps (OBD-II / EV)', bps: 500000, btr0: 0x00, btr1: 0x1c, slcanCode: 'S6' },
  { label: '666 kbps', bps: 666000, btr0: 0x80, btr1: 0xb6, slcanCode: 'S7' },
  { label: '800 kbps', bps: 800000, btr0: 0x00, btr1: 0x16, slcanCode: 'S7' },
  { label: '1000 kbps (CANopen)', bps: 1000000, btr0: 0x00, btr1: 0x14, slcanCode: 'S8' },
];

export function findBaudratePreset(bps: number): BaudratePreset {
  return (
    SJA1000_BAUDRATES.find((b) => b.bps === bps) ??
    SJA1000_BAUDRATES.find((b) => b.bps === 250000)!
  );
}

export function createDefaultInitConfig(bps = 250000): VciInitConfig {
  const preset = findBaudratePreset(bps);
  return {
    accCode: 0x00000000,
    accMask: 0xffffffff,
    filter: 1,
    timing0: preset.btr0,
    timing1: preset.btr1,
    mode: 0,
    baudrateBps: preset.bps,
  };
}

/**
 * Evaluates SJA1000 PeliCAN Single/Dual acceptance filter against a CAN frame ID.
 * In SJA1000, a '1' bit in AccMask means "don't care", and '0' means "must match AccCode".
 */
export function passesSja1000Filter(
  canId: number,
  externFlag: boolean,
  remoteFlag: boolean,
  config: VciInitConfig
): boolean {
  const mask = config.accMask >>> 0;
  if (mask === 0xffffffff) return true;
  const code = config.accCode >>> 0;

  if (!externFlag) {
    // Standard 11-bit ID occupies bits [31:21] in SJA1000 ACR0..ACR1, RTR at bit 20
    const shifted = (((canId & 0x7ff) << 21) | (remoteFlag ? 1 << 20 : 0)) >>> 0;
    if (config.filter === 1) {
      // Single filter checks upper 12 bits (ID + RTR)
      const upperMask = (mask | 0x000fffff) >>> 0;
      return ((shifted ^ code) & (~upperMask >>> 0)) === 0;
    } else {
      // Dual filter: filter 1 in upper 16 bits, filter 2 in lower 16 bits
      const f1Code = (code >>> 16) & 0xffff;
      const f1Mask = (mask >>> 16) & 0xffff;
      const f2Code = code & 0xffff;
      const f2Mask = mask & 0xffff;
      const idWord = (shifted >>> 16) & 0xffff;
      const pass1 = ((idWord ^ f1Code) & (~f1Mask & 0xffff)) === 0;
      const pass2 = ((idWord ^ f2Code) & (~f2Mask & 0xffff)) === 0;
      return pass1 || pass2;
    }
  } else {
    // Extended 29-bit ID occupies bits [31:3], RTR at bit 2
    const shifted = (((canId & 0x1fffffff) << 3) | (remoteFlag ? 1 << 2 : 0)) >>> 0;
    if (config.filter === 1) {
      const extMask = (mask | 0x00000003) >>> 0;
      return ((shifted ^ code) & (~extMask >>> 0)) === 0;
    } else {
      // Dual filter checks upper 16 bits of 29-bit ID (bits 28..13)
      const idTop16 = (shifted >>> 16) & 0xffff;
      const f1Code = (code >>> 16) & 0xffff;
      const f1Mask = (mask >>> 16) & 0xffff;
      const f2Code = code & 0xffff;
      const f2Mask = mask & 0xffff;
      const pass1 = ((idTop16 ^ f1Code) & (~f1Mask & 0xffff)) === 0;
      const pass2 = ((idTop16 ^ f2Code) & (~f2Mask & 0xffff)) === 0;
      return pass1 || pass2;
    }
  }
}

/**
 * Evaluates USBCAN-E-U range filters (VCI_FILTER_RECORD from plugin_usbcane.dll).
 * If rangeFiltersEnabled is false or no enabled records exist, all frames pass.
 */
export function passesRangeFilters(
  canId: number,
  externFlag: boolean,
  records: VciFilterRecord[],
  enabled: boolean
): boolean {
  if (!enabled) return true;
  const active = records.filter((r) => r.enabled);
  if (active.length === 0) return true;
  return active.some((r) => r.extFrame === externFlag && canId >= r.start && canId <= r.end);
}
