export interface WaveformMeasurements {
  vMax: number;
  vMin: number;
  vpp: number;
  vAvg: number;
  vRms: number;
  amplitude: number;
  freqHz: number;
  periodMs: number;
  dutyCyclePct: number;
  riseTimeMs: number;
  fallTimeMs: number;
}

export function measureWaveform(samples: number[], totalTimeSec: number): WaveformMeasurements {
  if (!samples || samples.length < 2 || totalTimeSec <= 0) {
    return {
      vMax: 0, vMin: 0, vpp: 0, vAvg: 0, vRms: 0, amplitude: 0,
      freqHz: 0, periodMs: 0, dutyCyclePct: 0, riseTimeMs: 0, fallTimeMs: 0,
    };
  }

  let vMax = -Infinity;
  let vMin = Infinity;
  let sum = 0;
  let sumSq = 0;
  for (const v of samples) {
    if (v > vMax) vMax = v;
    if (v < vMin) vMin = v;
    sum += v;
    sumSq += v * v;
  }

  const n = samples.length;
  const vAvg = sum / n;
  const vRms = Math.sqrt(sumSq / n);
  const vpp = vMax - vMin;
  const amplitude = vpp / 2;
  const dt = totalTimeSec / (n - 1);

  if (vpp < 0.05) {
    return {
      vMax: +vMax.toFixed(3),
      vMin: +vMin.toFixed(3),
      vpp: +vpp.toFixed(3),
      vAvg: +vAvg.toFixed(3),
      vRms: +vRms.toFixed(3),
      amplitude: +amplitude.toFixed(3),
      freqHz: 0,
      periodMs: 0,
      dutyCyclePct: 0,
      riseTimeMs: 0,
      fallTimeMs: 0,
    };
  }

  const mid = vMin + vpp * 0.5;
  const low10 = vMin + vpp * 0.1;
  const high90 = vMin + vpp * 0.9;

  const risingEdges: number[] = [];
  let aboveCount = 0;
  for (let i = 0; i < n; i++) {
    if (samples[i] >= mid) aboveCount++;
    if (i > 0 && samples[i - 1] < mid && samples[i] >= mid) {
      risingEdges.push(i * dt);
    }
  }

  let freqHz = 0;
  let periodMs = 0;
  if (risingEdges.length >= 2) {
    const avgPeriodSec = (risingEdges[risingEdges.length - 1] - risingEdges[0]) / (risingEdges.length - 1);
    if (avgPeriodSec > 0) {
      freqHz = 1 / avgPeriodSec;
      periodMs = avgPeriodSec * 1000;
    }
  }

  const dutyCyclePct = (aboveCount / n) * 100;

  // Rise time (10% -> 90%) y fall time (90% -> 10%) en primer flanco
  let riseTimeMs = 0;
  let fallTimeMs = 0;
  let t10 = -1;
  let t90 = -1;
  for (let i = 1; i < n; i++) {
    if (t10 < 0 && samples[i - 1] < low10 && samples[i] >= low10) t10 = i * dt;
    if (t10 >= 0 && t90 < 0 && samples[i] >= high90) {
      t90 = i * dt;
      riseTimeMs = (t90 - t10) * 1000;
      break;
    }
  }
  let f90 = -1;
  let f10 = -1;
  for (let i = 1; i < n; i++) {
    if (f90 < 0 && samples[i - 1] > high90 && samples[i] <= high90) f90 = i * dt;
    if (f90 >= 0 && f10 < 0 && samples[i] <= low10) {
      f10 = i * dt;
      fallTimeMs = (f10 - f90) * 1000;
      break;
    }
  }

  return {
    vMax: +vMax.toFixed(3),
    vMin: +vMin.toFixed(3),
    vpp: +vpp.toFixed(3),
    vAvg: +vAvg.toFixed(3),
    vRms: +vRms.toFixed(3),
    amplitude: +amplitude.toFixed(3),
    freqHz: +freqHz.toFixed(2),
    periodMs: +periodMs.toFixed(4),
    dutyCyclePct: +dutyCyclePct.toFixed(1),
    riseTimeMs: +riseTimeMs.toFixed(4),
    fallTimeMs: +fallTimeMs.toFixed(4),
  };
}

export function measurePhaseDiffDeg(
  samplesA: number[],
  samplesB: number[],
  totalTimeSec: number
): number {
  const mA = measureWaveform(samplesA, totalTimeSec);
  if (mA.periodMs <= 0 || samplesA.length !== samplesB.length) return 0;

  const midA = (mA.vMax + mA.vMin) / 2;
  const mB = measureWaveform(samplesB, totalTimeSec);
  const midB = (mB.vMax + mB.vMin) / 2;
  const dt = totalTimeSec / Math.max(1, samplesA.length - 1);

  let tA = -1;
  let tB = -1;
  for (let i = 1; i < samplesA.length; i++) {
    if (tA < 0 && samplesA[i - 1] < midA && samplesA[i] >= midA) tA = i * dt;
    if (tB < 0 && samplesB[i - 1] < midB && samplesB[i] >= midB) tB = i * dt;
  }
  if (tA < 0 || tB < 0) return 0;
  const periodSec = mA.periodMs / 1000;
  let deg = (((tB - tA) / periodSec) * 360) % 360;
  if (deg < 0) deg += 360;
  return +deg.toFixed(1);
}
