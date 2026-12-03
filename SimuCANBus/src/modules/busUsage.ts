import type { CanFrame } from '../core/types';

export interface BusUsagePoint {
  timestampMs: number;
  loadPercent: number;
  fps: number;
  bitsPerSec: number;
}

export interface BusUsageStats {
  currentLoadPercent: number;
  peakLoadPercent: number;
  fps: number;
  rxFps: number;
  txFps: number;
  bitsPerSec: number;
  history: BusUsagePoint[];
}

/**
 * Estimates wire bits for a CAN 2.0A / 2.0B frame including average bit-stuffing (~1.12x
 * on stuffed fields: SOF..CRC).
 * Standard (11-bit) base overhead = 47 bits (SOF 1 + ID 11 + RTR 1 + IDE 1 + r0 1 + DLC 4 + CRC 16 + ACK 2 + EOF 7 + IFS 3).
 * Extended (29-bit) base overhead = 67 bits.
 */
export function estimateCanFrameBits(frame: Pick<CanFrame, 'externFlag' | 'remoteFlag' | 'dataLen'>): number {
  const payloadBits = frame.remoteFlag ? 0 : frame.dataLen * 8;
  const overhead = frame.externFlag ? 67 : 47;
  // Stuffed region excludes ACK(2)+EOF(7)+IFS(3)=12 bits
  const stuffedRegion = overhead - 12 + payloadBits;
  const estimatedStuffBits = Math.round(stuffedRegion * 0.12);
  return overhead + payloadBits + estimatedStuffBits;
}

/**
 * Sliding-window CAN Bus Load calculator replacing BusUsage.dll.
 */
export class BusUsageMonitor {
  private windowEntries: Array<{ ts: number; bits: number; dir: 'RX' | 'TX' }> = [];
  private history: BusUsagePoint[] = [];
  private peakLoad = 0;
  private maxHistory = 60;

  ingest(frames: CanFrame[]): void {
    const now = Date.now();
    for (const f of frames) {
      this.windowEntries.push({
        ts: now,
        bits: estimateCanFrameBits(f),
        dir: f.direction,
      });
    }
  }

  sample(baudrateBps: number): BusUsageStats {
    const now = Date.now();
    const cutoff = now - 1000;
    while (this.windowEntries.length > 0 && this.windowEntries[0].ts < cutoff) {
      this.windowEntries.shift();
    }

    let bits = 0;
    let rxCount = 0;
    let txCount = 0;
    for (const e of this.windowEntries) {
      bits += e.bits;
      if (e.dir === 'RX') rxCount++;
      else txCount++;
    }

    const safeBaud = Math.max(1000, baudrateBps);
    const loadPercent = Math.min(100, (bits / safeBaud) * 100);
    if (loadPercent > this.peakLoad) this.peakLoad = loadPercent;

    const fps = rxCount + txCount;
    const point: BusUsagePoint = {
      timestampMs: now,
      loadPercent: Math.round(loadPercent * 100) / 100,
      fps,
      bitsPerSec: bits,
    };
    this.history.push(point);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    return {
      currentLoadPercent: point.loadPercent,
      peakLoadPercent: Math.round(this.peakLoad * 100) / 100,
      fps,
      rxFps: rxCount,
      txFps: txCount,
      bitsPerSec: bits,
      history: [...this.history],
    };
  }

  reset(): void {
    this.windowEntries = [];
    this.history = [];
    this.peakLoad = 0;
  }
}
