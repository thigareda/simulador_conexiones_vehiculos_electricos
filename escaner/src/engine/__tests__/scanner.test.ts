import { describe, expect, it } from "vitest";
import {
  DTC_CATALOG,
  PID_CATALOG,
  VEHICLES,
  getDtcByCode,
  getDtcsForVehicle,
  validateVinIso3779,
} from "../catalog";
import {
  activateFault,
  advanceDriveCycle,
  clearDtcs,
  computeLivePids,
  connectVci,
  createInitialState,
  deactivateFault,
  deriveCounters,
  evaluateExamRubric,
  readAutoVin,
  runActiveTest,
  scanAllModules,
  startExamSession,
} from "../simulator";

describe("Escáner OBD-II / UDS · Catálogo e invariantes", () => {
  it("contiene exactamente 38 DTC, 20 PIDs y 8 vehículos", () => {
    expect(DTC_CATALOG).toHaveLength(38);
    expect(PID_CATALOG).toHaveLength(20);
    expect(VEHICLES).toHaveLength(8);
  });

  it.each(VEHICLES.map((v) => [v.id, v.vin]))("VIN ISO 3779 válido para %s (%s)", (_id, vin) => {
    expect(validateVinIso3779(vin)).toBe(true);
  });

  it("rechaza VIN con dígito verificador inválido", () => {
    expect(validateVinIso3779("93HBK51C1JC012948")).toBe(false);
  });

  it("coherencia vehículo-código: P2002 solo en Jetta TDI", () => {
    const dtc = getDtcByCode("P2002");
    expect(dtc?.vehiculos).toEqual(["jetta-2017-tdi"]);
  });

  it("coherencia vehículo-código: DTC NEV (P0AA6) solo en BEV", () => {
    const dtc = getDtcByCode("P0AA6");
    expect(dtc?.vehiculos.every((v) => v.includes("byd-e5") || v.includes("bev"))).toBe(true);
  });

  it("cada vehículo tiene al menos 2 DTC disponibles", () => {
    for (const v of VEHICLES) {
      expect(getDtcsForVehicle(v.id).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("Invariante 1: activar P0115 altera al menos 2 PIDs coherentes y registra DTC", () => {
    const s0 = createInitialState("aveo-2018");
    const basePids = computeLivePids(s0);
    const s1 = activateFault(s0, "P0115");
    const nextPids = computeLivePids(s1);
    const changed = Object.keys(basePids).filter((k) => basePids[k] !== nextPids[k]);
    expect(changed.length).toBeGreaterThanOrEqual(2);
    expect(s1.storedDtcs.some((d) => d.code === "P0115")).toBe(true);
  });

  it.each(["P0300", "P0171", "P0420", "P0562", "P0301", "P0442"])(
    "Invariante 1: activar %s altera >= 2 PIDs de forma determinista",
    (code) => {
      const s0 = createInitialState("aveo-2018");
      const basePids = computeLivePids(s0);
      const s1 = activateFault(s0, code);
      const nextPids = computeLivePids(s1);
      const changed = Object.keys(basePids).filter((k) => basePids[k] !== nextPids[k]);
      expect(changed.length).toBeGreaterThanOrEqual(2);
    }
  );

  it("Invariante 2: desactivar (reparar) falla NO borra el DTC almacenado", () => {
    let s = activateFault(createInitialState("aveo-2018"), "P0115");
    s = deactivateFault(s, "P0115");
    expect(s.activeFaultCodes).toEqual([]);
    expect(s.storedDtcs.some((d) => d.code === "P0115")).toBe(true);
  });

  it("Invariante 3: borrar DTC sin reparar lo deja en estado permanente", () => {
    let s = connectVci(createInitialState("aveo-2018"));
    s = activateFault(s, "P0115");
    s = clearDtcs(s);
    const dtc = s.storedDtcs.find((d) => d.code === "P0115");
    expect(dtc?.status).toBe("permanent");
    expect(dtc?.clearedWithoutRepair).toBe(true);
  });

  it("Invariante 3b: borrar DTC después de reparar limpia la memoria", () => {
    let s = connectVci(createInitialState("aveo-2018"));
    s = activateFault(s, "P0115");
    s = deactivateFault(s, "P0115");
    s = clearDtcs(s);
    expect(s.storedDtcs).toHaveLength(0);
  });

  it("Invariante 3c: ciclo de conducción confirma DTC pendiente y re-detecta falla activa", () => {
    let s = activateFault(createInitialState("aveo-2018"), "P0300");
    expect(s.storedDtcs[0].status).toBe("pending");
    s = advanceDriveCycle(s);
    expect(s.storedDtcs[0].status).toBe("confirmed");
  });

  it("Invariante 4: contadores del panel derecho se derivan del estado", () => {
    let s = activateFault(createInitialState("aveo-2018"), "P0115");
    s = advanceDriveCycle(s);
    const c = deriveCounters(s);
    expect(c.activeFaultsCount).toBe(1);
    expect(c.storedDtcsCount).toBe(1);
    expect(c.faultyModulesCount).toBe(1);
    expect(c.milOn).toBe(true);
  });

  it("Invariante 5: computeLivePids es 100% determinista (sin Math.random)", () => {
    const s = activateFault(createInitialState("aveo-2018"), "P0171");
    expect(computeLivePids(s)).toEqual(computeLivePids(s));
  });

  it("Pruebas activas: responden de forma coherente ante falla activa", () => {
    let s = connectVci(activateFault(createInitialState("aveo-2018"), "P0115"));
    const res = runActiveTest(s, "cooling_fan");
    expect(res.resultText).toContain("emergencia");
    expect(res.state.testsExecuted).toContain("cooling_fan");
  });

  it("Modo examen: semilla determinista y rúbrica completa de 100 puntos", () => {
    let s = startExamSession("aveo-2018", "exam_4", 4242);
    const target = s.activeFaultCodes[0];
    s = connectVci(s);
    s = readAutoVin(s);
    s = scanAllModules(s);
    s = { ...s, liveDataViewed: true, freezeFrameViewed: true };
    s = runActiveTest(s, "cooling_fan").state;
    const rubric = evaluateExamRubric(s, target);
    expect(rubric.score).toBe(100);
    expect(rubric.passed).toBe(true);
    expect(rubric.receiptCode).toMatch(/^ESC-/);
  });

  it("Modo examen: penaliza borrar DTC sin reparar", () => {
    let s = startExamSession("aveo-2018", "exam_10", 777);
    const target = s.activeFaultCodes[0];
    s = connectVci(s);
    s = scanAllModules(s);
    s = clearDtcs(s);
    expect(s.examPenaltyPoints).toBe(15);
    const rubric = evaluateExamRubric(s, target);
    expect(rubric.score).toBeLessThan(100);
  });

  it("Invariante 1b: falla NEV P0AA6 en BYD e5 altera PIDs y activa testigo", () => {
    let s = activateFault(createInitialState("byd-e5"), "P0AA6");
    s = advanceDriveCycle(s);
    const c = deriveCounters(s);
    expect(c.milOn).toBe(true);
    expect(c.faultyModules).toContain("PDU");
  });

  it.each(
    DTC_CATALOG.map((d) => [d.codigo, d.vehiculos[0]])
  )("Coherencia total: cada DTC del catálogo (%s) se activa en su vehículo %s y altera >= 2 PIDs", (code, vehId) => {
    const s0 = createInitialState(vehId);
    const base = computeLivePids(s0);
    const s1 = activateFault(s0, code);
    const next = computeLivePids(s1);
    const changed = Object.keys(base).filter((k) => base[k] !== next[k]);
    expect(changed.length).toBeGreaterThanOrEqual(2);
    expect(s1.storedDtcs.some((d) => d.code === code)).toBe(true);
  });
});
