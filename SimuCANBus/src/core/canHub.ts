import type { CanFrame } from './types';

export type HubFrameSubscriber = (frames: CanFrame[]) => void;

/**
 * Reactive Pub/Sub Frame Broker replacing FrmAnalysis.dll (CI_Open / CI_AddFrame / CI_Close).
 * Maintains a bounded ring buffer (default 3,000 matching cantest.ini ShowBuffer) and fans out
 * incoming RX/TX frames to independent tool consumers (Monitor, DBC, BusUsage, Recorder).
 */
export class CanFrameHub {
  private buffer: CanFrame[] = [];
  private maxBufferSize = 3000;
  private subscribers = new Set<HubFrameSubscriber>();
  private totalRx = 0;
  private totalTx = 0;

  setMaxBufferSize(size: number): void {
    this.maxBufferSize = Math.max(100, Math.min(100000, size));
    if (this.buffer.length > this.maxBufferSize) {
      this.buffer = this.buffer.slice(this.buffer.length - this.maxBufferSize);
    }
  }

  getMaxBufferSize(): number {
    return this.maxBufferSize;
  }

  publish(frames: CanFrame[]): void {
    if (frames.length === 0) return;
    for (const f of frames) {
      if (f.direction === 'RX') this.totalRx++;
      else this.totalTx++;
      this.buffer.push(f);
    }
    if (this.buffer.length > this.maxBufferSize) {
      this.buffer = this.buffer.slice(this.buffer.length - this.maxBufferSize);
    }
    this.subscribers.forEach((sub) => sub(frames));
  }

  subscribe(sub: HubFrameSubscriber): () => void {
    this.subscribers.add(sub);
    return () => this.subscribers.delete(sub);
  }

  getSnapshot(): CanFrame[] {
    return this.buffer;
  }

  getCounters(): { rx: number; tx: number; buffered: number } {
    return {
      rx: this.totalRx,
      tx: this.totalTx,
      buffered: this.buffer.length,
    };
  }

  clear(): void {
    this.buffer = [];
    this.totalRx = 0;
    this.totalTx = 0;
  }
}
