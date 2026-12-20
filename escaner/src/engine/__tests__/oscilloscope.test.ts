import { describe, expect, it } from "vitest";
import { EV_CAN_SIGNALS, buildLiveCanFrames, decodeCanBytes, encodeCanValue } from "../canAnalyzer";
import { SCOPE_FAULTS } from "../scopeFaults";
import { SCOPE_PRACTICES } from "../scopePractices";
import { SIGNAL_LIBRARY, generateWaveform, type ScopeParams } from "../signalGenerator";
import { measurePhaseDiffDeg, measureWaveform } from "../signalMeasurements";

const BASE_PARAMS: ScopeParams = {
  rpm: 1500,
  throttlePct: 40,
  coolantTempC: 88,
  batteryVoltV: 392,
  batteryCurrentA: 85,
  batterySocPct: 78,
  inverterTempC: 52,
  vehicleSpeedKmh: 45,
  canBitrateKbps: 500,
  activeScopeFaults: [],
};

describe("Osciloscopio 4CH · Biblioteca, Generador y Mediciones", () => {
  it("biblioteca contiene 27 señales (12 ICE, 12 EV, 3 CAN)", () => {
    expect(SIGNAL_LIBRARY.filter((s) => s.category === "ice")).toHaveLength(12);
    expect(SIGNAL_LIBRARY.filter((s) => s.category === "ev")).toHaveLength(12);
    expect(SIGNAL_LIBRARY.filter((s) => s.category === "can")).toHaveLength(3);
  });

  it.each(SIGNAL_LIBRARY.map((s) => [s.id, s.defaultTimeDivMs]))(
    "señal %s genera muestras deterministas finitas",
    (id, tDiv) => {
      const totalSec = (tDiv * 10) / 1000;
      const a = generateWaveform(id, totalSec, 400, BASE_PARAMS, "DC", 0);
      const b = generateWaveform(id, totalSec, 400, BASE_PARAMS, "DC", 0);
      expect(a).toEqual(b);
      expect(a.every((v) => Number.isFinite(v))).toBe(true);
    }
  );

  it("acoplamiento AC elimina componente DC (Vavg ≈ 0)", () => {
    const ac = generateWaveform("ev_pwm_inv", 0.0005, 400, BASE_PARAMS, "AC", 0);
    const m = measureWaveform(ac, 0.0005);
    expect(Math.abs(m.vAvg)).toBeLessThan(0.05);
  });

  it("señal TPS refleja el porcentaje de acelerador", () => {
    const low = measureWaveform(generateWaveform("tps", 0.1, 200, { ...BASE_PARAMS, throttlePct: 10 }), 0.1);
    const high = measureWaveform(generateWaveform("tps", 0.1, 200, { ...BASE_PARAMS, throttlePct: 90 }), 0.1);
    expect(high.vAvg).toBeGreaterThan(low.vAvg + 2.5);
  });

  it("señal CKP escala frecuencia con las RPM", () => {
    const low = measureWaveform(generateWaveform("ckp", 0.02, 500, { ...BASE_PARAMS, rpm: 800 }), 0.02);
    const high = measureWaveform(generateWaveform("ckp", 0.02, 500, { ...BASE_PARAMS, rpm: 2400 }), 0.02);
    expect(high.freqHz).toBeGreaterThan(low.freqHz * 2.2);
  });

  it("señal PWM del inversor EV calcula frecuencia (~10 kHz) y Duty Cycle", () => {
    const s = generateWaveform("ev_pwm_inv", 0.0005, 600, { ...BASE_PARAMS, throttlePct: 50 });
    const m = measureWaveform(s, 0.0005);
    expect(m.freqHz).toBeGreaterThan(9000);
    expect(m.freqHz).toBeLessThan(11000);
    expect(m.dutyCyclePct).toBeGreaterThan(45);
    expect(m.dutyCyclePct).toBeLessThan(60);
  });

  it("diferencia de fase entre señales idénticas es 0° y entre CKP/CMP es > 0°", () => {
    const w1 = generateWaveform("ev_phase_uvw", 0.02, 400, BASE_PARAMS);
    expect(measurePhaseDiffDeg(w1, w1, 0.02)).toBe(0);
    const w2 = generateWaveform("ev_phase_uvw", 0.02, 400, BASE_PARAMS, "DC", 0.003);
    expect(measurePhaseDiffDeg(w1, w2, 0.02)).toBeGreaterThan(10);
  });
});

describe("Analizador CAN · Física y Decodificación", () => {
  it("CAN-H (3.5V/2.5V), CAN-L (1.5V/2.5V) y CAN-Diff (2.0V/0V) cumplen niveles físicos", () => {
    const mH = measureWaveform(generateWaveform("can_h", 0.0002, 500, BASE_PARAMS), 0.0002);
    const mL = measureWaveform(generateWaveform("can_l", 0.0002, 500, BASE_PARAMS), 0.0002);
    const mD = measureWaveform(generateWaveform("can_diff", 0.0002, 500, BASE_PARAMS), 0.0002);
    expect(mH.vMax).toBeCloseTo(3.5, 1);
    expect(mH.vMin).toBeCloseTo(2.5, 1);
    expect(mL.vMax).toBeCloseTo(2.5, 1);
    expect(mL.vMin).toBeCloseTo(1.5, 1);
    expect(mD.vMax).toBeCloseTo(2.0, 1);
    expect(mD.vMin).toBeCloseTo(0.0, 1);
  });

  it("contiene 10 definiciones de tramas CAN EV (0x100..0x301) con roundtrip exacto", () => {
    expect(EV_CAN_SIGNALS).toHaveLength(10);
    for (const def of EV_CAN_SIGNALS) {
      const testVal = def.offset + def.scale * 123;
      const bytes = encodeCanValue(def, testVal);
      expect(decodeCanBytes(def, bytes)).toBeCloseTo(testVal, 1);
    }
  });

  it("pérdida de comunicación CAN vacía las tramas y deja CAN-Diff en 0 V", () => {
    const faulted = { ...BASE_PARAMS, activeScopeFaults: ["fault_can_loss"] };
    expect(buildLiveCanFrames(faulted, 1000)).toHaveLength(0);
    const mD = measureWaveform(generateWaveform("can_diff", 0.0002, 200, faulted), 0.0002);
    expect(mD.vpp).toBe(0);
  });
});

describe("Inyección de Fallas (14) y Prácticas (10)", () => {
  it("contiene las 14 fallas solicitadas", () => {
    expect(SCOPE_FAULTS).toHaveLength(14);
  });

  it.each(SCOPE_FAULTS.map((f) => [f.id, f.signalIds[0]]))(
    "falla %s modifica las muestras reales de %s",
    (faultId, sigId) => {
      const totalSec = sigId === "cmp" ? 0.08 : 0.02;
      const clean = generateWaveform(sigId, totalSec, 400, BASE_PARAMS);
      const dirty = generateWaveform(sigId, totalSec, 400, { ...BASE_PARAMS, activeScopeFaults: [faultId] });
      expect(dirty).not.toEqual(clean);
    }
  );

  it("contiene las 10 prácticas didácticas y todas evalúan correctamente", () => {
    expect(SCOPE_PRACTICES).toHaveLength(10);
    for (const pr of SCOPE_PRACTICES) {
      const sigDef = SIGNAL_LIBRARY.find((s) => s.id === pr.recommendedSignal)!;
      const totalSec = (sigDef.defaultTimeDivMs * 10) / 1000;
      const params: ScopeParams = {
        ...BASE_PARAMS,
        activeScopeFaults: pr.recommendedFault ? [pr.recommendedFault] : [],
      };
      const samples = generateWaveform(pr.recommendedSignal, totalSec, 500, params);
      const m = measureWaveform(samples, totalSec);
      expect(pr.evaluateSignal(pr.recommendedSignal, m)).toBe(true);
    }
  });
});
