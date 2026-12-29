/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Motor físico determinista (cliente y Node) para el Laboratorio IoT Didaktikos.
 * - Cero Math.random() (usa mulberry32 sembrado).
 * - Compatible con navegador clásico (window.IOT_PHYSICS) y pruebas Node (CommonJS/ESM).
 */
(function (root) {
  "use strict";

  function mulberry32(seed) {
    var a = (Number(seed) || 42) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  /**
   * Simulación hidráulica discreta de tres tanques acoplados (base: 3Tanques.ino).
   * Ecuación discreta: dh_i = (q_in - q_out) * dt
   */
  function simulateThreeTanks(opts) {
    opts = opts || {};
    var steps = Math.max(10, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var faultStep = Number.isFinite(opts.faultStep) ? opts.faultStep : 90;
    var enableFault = Boolean(opts.injectFault);
    var demandScale = Number.isFinite(opts.demandScale) ? opts.demandScale : 1.0;
    var rng = mulberry32(opts.seed || 2026);
    var controlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultTanksController;

    var h1 = Number.isFinite(opts.h1Init) ? opts.h1Init : 45.0;
    var h2 = Number.isFinite(opts.h2Init) ? opts.h2Init : 30.0;
    var h3 = Number.isFinite(opts.h3Init) ? opts.h3Init : 20.0;

    var state = { b1: false, v12: false, v23: false, b2: false, alarm: false };
    var trace = [];
    var overflowCount = 0;
    var dryRunCount = 0;
    var faultHandled = true;

    for (var i = 0; i < steps; i++) {
      var t = Number((i * dt).toFixed(2));
      var faultSensor = enableFault && i >= faultStep && i < faultStep + 18;
      var ctrl = controlFn({ h1: h1, h2: h2, h3: h3, faultSensor: faultSensor, prev: state, step: i });
      state = {
        b1: Boolean(ctrl.b1),
        v12: Boolean(ctrl.v12),
        v23: Boolean(ctrl.v23),
        b2: Boolean(ctrl.b2),
        alarm: Boolean(ctrl.alarm)
      };

      if (faultSensor && (state.b1 || state.b2 || state.v12 || state.v23 || !state.alarm)) {
        faultHandled = false;
      }

      // Caudales físicos (%/s)
      var qIn1 = state.b1 ? 14.0 : 0.0;
      var q12 = state.v12 && h1 > 2.0 ? Math.min(11.0, 0.22 * h1) : 0.0;
      var q23 = state.v23 && h2 > 2.0 ? Math.min(10.0, 0.22 * h2) : 0.0;
      var qDemand = (3.5 + rng() * 1.5) * demandScale;
      var qOut3 = state.b2 && h3 > 0.5 ? 9.5 : 0.0;

      h1 = clamp(h1 + (qIn1 - q12) * dt, 0, 100);
      h2 = clamp(h2 + (q12 - q23) * dt, 0, 100);
      h3 = clamp(h3 + (q23 - qOut3 - qDemand * 0.25) * dt, 0, 100);

      if (h1 > 95 || h2 > 95 || h3 > 95) overflowCount++;
      if (state.b2 && h3 < 10) dryRunCount++;

      var serial = "h1=" + h1.toFixed(1) + ",h2=" + h2.toFixed(1) + ",h3=" + h3.toFixed(1) +
        ",b1=" + (state.b1 ? 1 : 0) + ",v12=" + (state.v12 ? 1 : 0) +
        ",v23=" + (state.v23 ? 1 : 0) + ",b2=" + (state.b2 ? 1 : 0) +
        ",fault=" + (faultSensor ? 1 : 0) + ",alarm=" + (state.alarm ? 1 : 0);

      trace.push({
        t: t,
        h1: Number(h1.toFixed(1)),
        h2: Number(h2.toFixed(1)),
        h3: Number(h3.toFixed(1)),
        b1: state.b1,
        v12: state.v12,
        v23: state.v23,
        b2: state.b2,
        faultSensor: faultSensor,
        alarm: state.alarm,
        serial: serial
      });
    }

    return {
      practice: "tres_tanques",
      trace: trace,
      metrics: {
        overflowCount: overflowCount,
        dryRunCount: dryRunCount,
        faultHandled: faultHandled
      }
    };
  }

  function defaultTanksController(inp) {
    if (inp.faultSensor) {
      return { b1: false, v12: false, v23: false, b2: false, alarm: true };
    }
    var b1 = inp.prev.b1;
    if (inp.h1 < 65) b1 = true;
    else if (inp.h1 >= 88) b1 = false;
    var v12 = inp.h1 > 20 && inp.h2 < 75;
    var v23 = inp.h2 > 20 && inp.h3 < 70;
    var b2 = inp.h3 > 25;
    var alarm = inp.h1 > 95 || inp.h2 > 95 || inp.h3 > 95;
    return { b1: b1, v12: v12, v23: v23, b2: b2, alarm: alarm };
  }

  /**
   * Simulación determinista de estación multi-sensor (DHT22 + suelo + MQ + LDR).
   */
  function simulateMultiSensor(opts) {
    opts = opts || {};
    var steps = Math.max(10, Math.min(240, Number(opts.steps) || 120));
    var dt = Number(opts.dt) || 0.25;
    var rng = mulberry32(opts.seed || 1337);
    var controlFn = typeof opts.controlFn === "function" ? opts.controlFn : defaultMultiController;
    var disturbance = opts.disturbance || "mixed";

    var temp = 24.0;
    var hum = 52.0;
    var gas = 110.0;
    var luz = 420.0;
    var state = { fanPwm: 0, riegoOn: false, alarmaGas: false, luzApoyo: false };
    var trace = [];
    var thermalOk = true;
    var irrigationOk = true;
    var gasOk = true;

    for (var i = 0; i < steps; i++) {
      var t = Number((i * dt).toFixed(2));
      // Perturbaciones ambientales deterministas
      var heatPulse = (disturbance === "heat" || disturbance === "mixed") && i >= 20 && i <= 55 ? 2.6 : 0.2;
      var dryPulse = (disturbance === "drought" || disturbance === "mixed") && i >= 15 && i <= 75 ? -3.4 : -0.6;
      var gasSpike = (disturbance === "gas" || disturbance === "mixed") && i >= 65 && i <= 88 ? 420.0 : 110.0;

      temp = clamp(temp + (heatPulse - state.fanPwm / 255.0 * 3.1 + (rng() - 0.5) * 0.4) * dt, 12, 48);
      hum = clamp(hum + (dryPulse + (state.riegoOn ? 7.8 : 0.0) + (rng() - 0.5) * 0.6) * dt, 8, 98);
      gas = clamp(gas + (gasSpike - gas) * 0.35 + (rng() - 0.5) * 6, 60, 900);
      luz = clamp(360 + Math.sin(i * 0.12) * 260, 60, 950);

      var ctrl = controlFn({ tempC: temp, humSuelo: hum, gasPpm: gas, luzLux: luz, prev: state, step: i });
      state = {
        fanPwm: clamp(Math.round(Number(ctrl.fanPwm) || 0), 0, 255),
        riegoOn: Boolean(ctrl.riegoOn),
        alarmaGas: Boolean(ctrl.alarmaGas),
        luzApoyo: Boolean(ctrl.luzApoyo)
      };

      if (temp >= 32 && state.fanPwm < 160) thermalOk = false;
      if (hum <= 30 && !state.riegoOn) irrigationOk = false;
      if (gas >= 400 && (!state.alarmaGas || state.fanPwm < 255)) gasOk = false;

      var serial = "temp=" + temp.toFixed(1) + ",hum=" + hum.toFixed(1) +
        ",gas=" + Math.round(gas) + ",luz=" + Math.round(luz) +
        ",fan=" + state.fanPwm + ",riego=" + (state.riegoOn ? 1 : 0) +
        ",alarmGas=" + (state.alarmaGas ? 1 : 0);

      trace.push({
        t: t,
        temp: Number(temp.toFixed(1)),
        hum: Number(hum.toFixed(1)),
        gas: Math.round(gas),
        luz: Math.round(luz),
        fanPwm: state.fanPwm,
        riegoOn: state.riegoOn,
        alarmaGas: state.alarmaGas,
        luzApoyo: state.luzApoyo,
        serial: serial
      });
    }

    return {
      practice: "multi_sensor",
      trace: trace,
      metrics: {
        thermalOk: thermalOk,
        irrigationOk: irrigationOk,
        gasOk: gasOk
      }
    };
  }

  function defaultMultiController(inp) {
    var fanPwm = inp.prev.fanPwm;
    if (inp.tempC >= 32) fanPwm = 255;
    else if (inp.tempC >= 28) fanPwm = 160;
    else if (inp.tempC <= 26) fanPwm = 0;

    var riegoOn = inp.prev.riegoOn;
    if (inp.humSuelo <= 35) riegoOn = true;
    else if (inp.humSuelo >= 55) riegoOn = false;

    var alarmaGas = inp.gasPpm >= 400;
    if (alarmaGas) fanPwm = 255;

    var luzApoyo = inp.luzLux < 250;
    return { fanPwm: fanPwm, riegoOn: riegoOn, alarmaGas: alarmaGas, luzApoyo: luzApoyo };
  }

  var api = {
    mulberry32: mulberry32,
    simulateThreeTanks: simulateThreeTanks,
    simulateMultiSensor: simulateMultiSensor,
    defaultTanksController: defaultTanksController,
    defaultMultiController: defaultMultiController
  };

  if (root) root.IOT_PHYSICS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
