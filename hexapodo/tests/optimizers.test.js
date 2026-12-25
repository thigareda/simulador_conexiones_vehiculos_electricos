// Líneas base de regresión de los optimizadores (medidas del monolito verificado,
// semilla 42, N=110, umbral 0.2). Tolerancia ±1e-4.
import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, computeMSE } from '../src/services/cnnEngine.js';
import { runGA } from '../src/services/geneticOptimizer.js';
import { runGD } from '../src/services/gradientOptimizer.js';
import { makeCtx } from './helpers/ctx.js';

const TOL = 1e-4;

async function gaBaseline(preset, expected){
  const ctx = makeCtx(preset);
  const history = [];
  const bestT = await runGA(ctx, ()=>{}, history);
  const mse = computeMSE(simulate(bestT, ctx.N, ctx), ctx);
  assert.ok(Math.abs(mse-expected)<=TOL, `${preset}: MSE final ${mse} vs esperado ${expected} (±${TOL})`);
}

test('GA marcha normal reproduce la línea base (MSE 0.0409)', {timeout:90000}, async ()=>{
  await gaBaseline('normal', 0.0409);
});

test('GA una falla (R3) reproduce la línea base (MSE 0.0327)', {timeout:90000}, async ()=>{
  await gaBaseline('una_falla', 0.0327);
});

test('GA dos fallas (L1,R2) reproduce la línea base (MSE 0.0727)', {timeout:90000}, async ()=>{
  await gaBaseline('dos_fallas', 0.0727);
});

test('GD sobre normal reproduce la línea base (MSE 0.3636)', {timeout:60000}, async ()=>{
  const ctx = makeCtx('normal');
  const history = [];
  const bestT = await runGD(ctx, ()=>{}, history);
  const mse = computeMSE(simulate(bestT, ctx.N, ctx), ctx);
  assert.ok(Math.abs(mse-0.3636)<=TOL, `GD: MSE final ${mse} vs esperado 0.3636`);
});
