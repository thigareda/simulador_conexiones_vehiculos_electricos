// Validación del JSON importado: entradas malformadas NO deben mutar el estado
// ni lanzar excepciones no controladas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseConfig, applyConfig, buildConfig } from '../src/utils/io.js';
import { makeState } from './helpers/ctx.js';

test('JSON malformado lanza Error claro y no muta el estado', ()=>{
  const st = makeState();
  const before = JSON.stringify(st);
  assert.throws(()=>parseConfig('{esto no es json'), /JSON no válido/);
  assert.throws(()=>parseConfig('{"weights":[[0.8]]}'), /6x12/);
  assert.throws(()=>parseConfig('{"grid":[[1],[0]]}'), /6 filas/);
  assert.throws(()=>parseConfig('{"fault":[true]}'), /6 booleanos/);
  assert.throws(()=>parseConfig('{"params":{"mu":"alto"}}'), /numérico/);
  assert.equal(JSON.stringify(st), before, 'el estado no debe cambiar');
});

test('JSON válido se aplica y normaliza (pesos acotados a [-1,1])', ()=>{
  const st = makeState();
  const raw = {
    params:{ N:60, seed:7 },
    weights: Array.from({length:6},()=>new Array(12).fill(1.5)),
    grid: Array.from({length:6},()=>new Array(60).fill(1)),
    fault:[0,0,0,0,0,1]
  };
  const cfg = parseConfig(JSON.stringify(raw));
  applyConfig(st, cfg);
  assert.equal(st.N, 60);
  assert.equal(st.seed, 7);
  assert.ok(st.T.every(r=>r.every(w=>Math.abs(w-1)<=1e-9)), '1.5 debe acotarse a 1');
  assert.deepEqual(st.fault,[false,false,false,false,false,true]);
  assert.equal(st.tCur, 60);
});

test('buildConfig produce un JSON re-importable y equivalente', ()=>{
  const st = makeState();
  const cfg = parseConfig(JSON.stringify(buildConfig(st)));
  const st2 = makeState();
  applyConfig(st2, cfg);
  assert.equal(st2.N, st.N);
  assert.deepEqual(st2.T, st.T);
  assert.deepEqual(st2.grid, st.grid);
});
