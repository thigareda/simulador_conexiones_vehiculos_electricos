import dtcRaw from "../../data/catalogo_dtc.json";
import pidsRaw from "../../data/pids_obd.json";
import vehiclesRaw from "../../data/vehiculos_practica.json";
import type { DtcEntry, PidEntry, Vehicle } from "./types";

export const VEHICLES: Vehicle[] = (vehiclesRaw as { vehiculos: Vehicle[] }).vehiculos;
export const DTC_CATALOG: DtcEntry[] = (dtcRaw as { codigos: DtcEntry[] }).codigos;
export const PID_CATALOG: PidEntry[] = (pidsRaw as { pids: PidEntry[] }).pids;

export function getVehicleById(id: string): Vehicle {
  return VEHICLES.find((v) => v.id === id) || VEHICLES[0];
}

export function getDtcsForVehicle(vehicleId: string): DtcEntry[] {
  return DTC_CATALOG.filter((d) => d.vehiculos.includes(vehicleId));
}

export function getDtcByCode(code: string): DtcEntry | undefined {
  return DTC_CATALOG.find((d) => d.codigo === code);
}

export function getPidById(pid: string): PidEntry | undefined {
  return PID_CATALOG.find((p) => p.pid === pid);
}

const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const VIN_MAP: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
  "0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
};

export function validateVinIso3779(vin: string): boolean {
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return false;
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const val = VIN_MAP[vin[i]];
    if (val === undefined) return false;
    sum += val * VIN_WEIGHTS[i];
  }
  const rem = sum % 11;
  const expected = rem === 10 ? "X" : String(rem);
  return vin[8] === expected;
}
