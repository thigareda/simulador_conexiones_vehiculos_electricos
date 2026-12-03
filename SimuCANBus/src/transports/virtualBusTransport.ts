import { passesRangeFilters, passesSja1000Filter } from '../core/sja1000';
import type {
  CanFrame,
  VciBoardInfo,
  VciCanStatus,
  VciErrInfo,
  VciFilterRecord,
  VciInitConfig,
} from '../core/types';
import type {
  ErrorListener,
  FrameListener,
  ICanTransport,
  StatusListener,
  TransmitRequest,
} from './types';

/**
 * Built-in Electromobility Virtual CAN Bus Simulator.
 * Emits realistic EV powertrain traffic matching the bundled EV DBC & CANTest's J1939_bms.dbc:
 *  - 0x181C56FE (J1939 BSD: Battery SOC, Min/Max Cell Voltage, Min/Max Temp)
 *  - 0x181D56FE (J1939 CSD: Total Charge Time, Output Energy, Charger No)
 *  - 0x18F00400 (EV Traction Motor / Inverter: RPM, Torque, Bus Voltage, IGBT Temp)
 *  - 0x201      (EV Pack Telemetry: Pack Voltage, Pack Current, Power, Contactor State)
 *  - 0x0F6      (CANTest test.dbc EMCY_118: PreOperational / Operational status)
 *  - 0x701      (CANopen Heartbeat)
 */
export class VirtualEvBusTransport implements ICanTransport {
  readonly kind = 'virtual-ev' as const;
  readonly name = 'Simulador Bus CAN Electromovilidad (Virtual)';

  private opened = false;
  private started = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private startPerfMs = 0;
  private seqCounter = 0;
  private tickStep = 0;

  private initConfig: VciInitConfig | null = null;
  private rangeFilters: VciFilterRecord[] = [];
  private rangeFiltersEnabled = false;

  private frameListeners = new Set<FrameListener>();
  private errorListeners = new Set<ErrorListener>();
  private statusListeners = new Set<StatusListener>();

  // Simulated EV physical state
  private soc = 82.4; // %
  private packVoltage = 388.5; // V
  private packCurrent = 42.0; // A
  private motorRpm = 2400; // RPM
  private motorTorque = 95; // Nm
  private igbtTemp = 54; // C
  private cellTempMax = 34; // C
  private cellTempMin = 29; // C
  private chargeMinutes = 18;

  private status: VciCanStatus = {
    errInterrupt: 0,
    regMode: 0,
    regStatus: 0x3c,
    regALCapture: 0,
    regECCapture: 0,
    regEWLimit: 96,
    regRECounter: 0,
    regTECounter: 0,
    busState: 'ACTIVE',
  };

  isOpened(): boolean {
    return this.opened;
  }

  isStarted(): boolean {
    return this.started;
  }

  async openDevice(): Promise<void> {
    this.opened = true;
    this.startPerfMs = performance.now();
  }

  async initCAN(config: VciInitConfig): Promise<void> {
    this.initConfig = { ...config };
    this.status.regMode = config.mode === 1 ? 0x02 : 0x00;
    this.status.regRECounter = 0;
    this.status.regTECounter = 0;
    this.status.busState = 'ACTIVE';
    this.emitStatus();
  }

  async startCAN(): Promise<void> {
    if (!this.opened) {
      this.emitError(0x0400);
      return;
    }
    if (this.started) return;
    this.started = true;
    this.startPerfMs = performance.now();
    this.timer = setInterval(() => this.stepSimulation(), 100);
    this.emitStatus();
  }

  async resetCAN(): Promise<void> {
    this.started = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.status.regRECounter = 0;
    this.status.regTECounter = 0;
    this.status.regECCapture = 0;
    this.status.regALCapture = 0;
    this.status.busState = 'ACTIVE';
    this.emitStatus();
  }

  async closeDevice(): Promise<void> {
    await this.resetCAN();
    this.opened = false;
  }

  async transmit(frames: TransmitRequest[]): Promise<number> {
    if (!this.opened) {
      this.emitError(0x0400);
      return 0;
    }
    if (!this.started) {
      this.emitError(0x30004);
      return 0;
    }
    if (this.status.busState === 'BUS_OFF') {
      this.emitError(0x0020);
      return 0;
    }
    if (this.initConfig?.mode === 1) {
      this.emitError(0x4000);
      return 0;
    }

    const nowMs = Date.now();
    const ticks = Math.round((performance.now() - this.startPerfMs) * 10);
    const out: CanFrame[] = [];

    for (const req of frames) {
      const id = req.externFlag ? req.id & 0x1fffffff : req.id & 0x7ff;
      const copy = new Uint8Array(8);
      copy.set(req.data.subarray(0, Math.min(8, req.dataLen)));
      out.push({
        seq: ++this.seqCounter,
        direction: 'TX',
        id,
        timeStampTicks: ticks,
        wallTimeMs: nowMs,
        timeFlag: true,
        sendType: req.sendType,
        remoteFlag: req.remoteFlag,
        externFlag: req.externFlag,
        dataLen: Math.min(8, req.dataLen),
        data: copy,
        channelIndex: 0,
      });

      // Interactive ECU response: sending 0x100 sets target torque/throttle!
      if (!req.externFlag && id === 0x100 && req.dataLen >= 2) {
        const targetThrottle = req.data[0]; // 0..100 %
        this.motorTorque = Math.round((targetThrottle / 100) * 280);
        this.motorRpm = Math.round(800 + (targetThrottle / 100) * 6200);
        this.packCurrent = Math.round((targetThrottle / 100) * 180 * 10) / 10;
      }

      // SelfTest loopback (SendType 2 or 3)
      if (req.sendType === 2 || req.sendType === 3) {
        if (this.acceptRx(id, req.externFlag, req.remoteFlag)) {
          out.push({
            seq: ++this.seqCounter,
            direction: 'RX',
            id,
            timeStampTicks: ticks,
            wallTimeMs: nowMs,
            timeFlag: true,
            sendType: 0,
            remoteFlag: req.remoteFlag,
            externFlag: req.externFlag,
            dataLen: Math.min(8, req.dataLen),
            data: new Uint8Array(copy),
            channelIndex: 0,
          });
        }
      }
    }

    if (out.length > 0) {
      this.frameListeners.forEach((fn) => fn(out));
    }
    return frames.length;
  }

  injectFault(fault: 'bit' | 'stuff' | 'arb_lost' | 'passive' | 'bus_off' | 'fifo_overflow'): void {
    let errCode = 0x0010;
    switch (fault) {
      case 'bit':
        // ECC: type=00 (Bit), dir=0 (TX), seg=0x0A (Data Field) -> 0x0A
        this.status.regECCapture = 0x0a;
        this.status.regTECounter = Math.min(255, this.status.regTECounter + 8);
        errCode = 0x0010;
        break;
      case 'stuff':
        // ECC: type=10 (Stuff), dir=1 (RX), seg=0x08 (CRC) -> 0xA8
        this.status.regECCapture = 0xa8;
        this.status.regRECounter = Math.min(255, this.status.regRECounter + 8);
        errCode = 0x0010;
        break;
      case 'arb_lost':
        // ALC: code 0x05 -> lost at ID bit 6
        this.status.regALCapture = 0x05;
        errCode = 0x0008;
        break;
      case 'passive':
        // ECC: type=01 (Form), dir=1 (RX), seg=0x19 (ACK slot) -> 0x79
        this.status.regECCapture = 0x79;
        this.status.regRECounter = 132;
        this.status.regTECounter = 128;
        this.status.busState = 'PASSIVE';
        errCode = 0x0004;
        break;
      case 'bus_off':
        this.status.regECCapture = 0x19;
        this.status.regTECounter = 255;
        this.status.busState = 'BUS_OFF';
        errCode = 0x0020;
        break;
      case 'fifo_overflow':
        errCode = 0x0001;
        break;
    }

    if (this.status.busState !== 'BUS_OFF') {
      if (this.status.regRECounter >= 128 || this.status.regTECounter >= 128) {
        this.status.busState = 'PASSIVE';
      } else if (this.status.regRECounter >= 96 || this.status.regTECounter >= 96) {
        this.status.busState = 'WARNING';
      } else {
        this.status.busState = 'ACTIVE';
      }
    }

    this.emitError(errCode);
    this.emitStatus();
  }

  setFilterRanges(records: VciFilterRecord[], enabled: boolean): void {
    this.rangeFilters = records.map((r) => ({ ...r }));
    this.rangeFiltersEnabled = enabled;
  }

  readBoardInfo(): VciBoardInfo {
    return {
      hwVersion: 'V2.33',
      fwVersion: 'V3.10-EV',
      drVersion: 'V1.00',
      inVersion: 'V1.01',
      irqNum: 0,
      canNum: 2,
      serialNum: 'SIMU-EV-2026-001',
      hwType: 'Virtual EV CANTest Bus (J1939 + CANopen)',
    };
  }

  readCANStatus(): VciCanStatus {
    return { ...this.status };
  }

  onFrames(listener: FrameListener): () => void {
    this.frameListeners.add(listener);
    return () => this.frameListeners.delete(listener);
  }

  onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  onStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  private acceptRx(id: number, externFlag: boolean, remoteFlag: boolean): boolean {
    if (this.initConfig && !passesSja1000Filter(id, externFlag, remoteFlag, this.initConfig)) {
      return false;
    }
    return passesRangeFilters(id, externFlag, this.rangeFilters, this.rangeFiltersEnabled);
  }

  private stepSimulation(): void {
    if (!this.started || this.status.busState === 'BUS_OFF') return;
    this.tickStep++;

    // Smooth sinusoidal driving cycle
    const t = this.tickStep * 0.1;
    const wave = Math.sin(t * 0.4);
    this.motorRpm = Math.max(0, Math.round(2800 + wave * 1800));
    this.motorTorque = Math.round(110 + wave * 85);
    this.packCurrent = Math.round((45 + wave * 38) * 10) / 10;
    this.packVoltage = Math.round((392 - this.packCurrent * 0.08) * 10) / 10;
    this.soc = Math.max(5, Math.min(100, this.soc - 0.002));
    this.igbtTemp = Math.round(52 + Math.abs(wave) * 14);
    this.cellTempMax = Math.round(33 + Math.abs(wave) * 5);
    this.cellTempMin = this.cellTempMax - 4;

    const nowMs = Date.now();
    const ticks = Math.round((performance.now() - this.startPerfMs) * 10);
    const batch: CanFrame[] = [];

    const pushIfAccepted = (id: number, externFlag: boolean, dataLen: number, data: Uint8Array) => {
      if (!this.acceptRx(id, externFlag, false)) return;
      batch.push({
        seq: ++this.seqCounter,
        direction: 'RX',
        id,
        timeStampTicks: ticks,
        wallTimeMs: nowMs,
        timeFlag: true,
        sendType: 0,
        remoteFlag: false,
        externFlag,
        dataLen,
        data,
        channelIndex: 0,
      });
    };

    // 1) 100 ms: EV_Pack_Status (0x201, Std 11-bit)
    {
      const d = new Uint8Array(8);
      const dv = new DataView(d.buffer);
      dv.setUint16(0, Math.round(this.packVoltage * 10), true); // 0.1 V
      dv.setInt16(2, Math.round(this.packCurrent * 10), true); // 0.1 A signed
      d[4] = Math.round(this.soc * 2); // 0.5 %
      d[5] = this.cellTempMax + 40; // offset -40
      d[6] = 1; // Contactor closed (1=Closed)
      d[7] = this.tickStep & 0x0f; // Alive counter
      pushIfAccepted(0x201, false, 8, d);
    }

    // 2) 100 ms: EV_Inverter_Telemetry (0x18F00400, Ext 29-bit J1939 EEC1-like)
    {
      const d = new Uint8Array(8);
      const dv = new DataView(d.buffer);
      dv.setUint16(0, this.motorRpm, true); // 1 RPM
      dv.setInt16(2, Math.round(this.motorTorque * 10), true); // 0.1 Nm
      dv.setUint16(4, Math.round(this.packVoltage * 10), true); // 0.1 V DC Bus
      d[6] = this.igbtTemp + 40; // offset -40 C
      d[7] = this.motorRpm > 500 ? 2 : 1; // 1=Ready, 2=Drive
      pushIfAccepted(0x18f00400, true, 8, d);
    }

    // 3) 200 ms: J1939 BSD (0x181C56FE -> matches CANTest's J1939_bms.dbc BO_ 2552037118!)
    if (this.tickStep % 2 === 0) {
      const d = new Uint8Array(8);
      const dv = new DataView(d.buffer);
      d[0] = Math.round(this.soc); // BSD_AbortSOC (0..100 %)
      dv.setUint16(1, 368, true); // BSD_BatteryVoltageMin: 3.68 V (0.01 V)
      dv.setUint16(3, 374, true); // BSD_BatteryVoltageMax: 3.74 V (0.01 V)
      d[5] = this.cellTempMax + 50; // offset -50 degC
      d[6] = this.cellTempMin + 50; // offset -50 degC
      pushIfAccepted(0x181c56fe, true, 7, d);
    }

    // 4) 500 ms: J1939 CSD (0x181D56FE -> matches CANTest's J1939_bms.dbc BO_ 2552102654!)
    if (this.tickStep % 5 === 0) {
      if (this.tickStep % 50 === 0) this.chargeMinutes++;
      const d = new Uint8Array(8);
      const dv = new DataView(d.buffer);
      dv.setUint16(0, this.chargeMinutes, true); // min
      dv.setUint16(2, Math.round(this.chargeMinutes * 4.2), true); // 0.1 kWh
      d[4] = 3; // ChargerNo (offset 1 -> 4)
      pushIfAccepted(0x181d56fe, true, 5, d);
    }

    // 5) 1000 ms: CANTest test.dbc EMCY_118 (0x0F6 = 246) + CANopen Heartbeat (0x701)
    if (this.tickStep % 10 === 0) {
      const emcy = new Uint8Array(8);
      emcy[0] = 102; // ManufacturerSpecific2 (kpa)
      emcy[1] = 5; // Operational
      emcy[2] = 5; // Operational
      pushIfAccepted(246, false, 8, emcy);

      const hb = new Uint8Array(8);
      hb[0] = 0x05; // Operational
      pushIfAccepted(0x701, false, 1, hb);
    }

    // Gradually recover error counters on healthy traffic (like real SJA1000)
    if (this.status.regRECounter > 0) this.status.regRECounter = Math.max(0, this.status.regRECounter - 1);
    if (this.status.regTECounter > 0) this.status.regTECounter = Math.max(0, this.status.regTECounter - 1);
    if (this.status.busState !== 'ACTIVE' && this.status.regRECounter < 96 && this.status.regTECounter < 96) {
      this.status.busState = 'ACTIVE';
      this.emitStatus();
    }

    if (batch.length > 0) {
      this.frameListeners.forEach((fn) => fn(batch));
    }
  }

  private emitError(errCode: number): void {
    const info: VciErrInfo = {
      errCode,
      passiveErrData: [this.status.regECCapture, this.status.regRECounter, this.status.regTECounter],
      arLostErrData: this.status.regALCapture,
      timestampMs: Date.now(),
    };
    this.errorListeners.forEach((fn) => fn(info));
  }

  private emitStatus(): void {
    this.statusListeners.forEach((fn) => fn({ ...this.status }));
  }
}
