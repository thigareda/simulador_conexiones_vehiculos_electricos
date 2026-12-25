// Pruebas de los presets de marcha (fieles a las figuras analizadas).
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateGrid } from '../src/services/gaitPatterns.js';

test('preset normal: sin fallas, 6 patas con pasos periódicos', ()=>{
  const {grid,fault} = generateGrid('normal',110);
  assert.deepEqual(fault,[false,false,false,false,false,false]);
  grid.forEach(r=>{
    const n = r.reduce((a,b)=>a+b,0);
    assert.ok(n>25 && n<50, `duty normal fuera de rango (${n}/110)`);
  });
});

test('preset una_falla: R3 con falla continua; L2 y R1 con pasos extendidos', ()=>{
  const {grid,fault} = generateGrid('una_falla',110);
  assert.deepEqual(fault,[false,false,false,false,false,true]);
  assert.ok(grid[5].every(v=>v===1), 'R3 debe quedar como barra continua');
  // conteos exactos con N=110 (periodo 23): L2=84, R1=75
  assert.equal(grid[1].reduce((a,b)=>a+b,0), 84, 'duty L2');
  assert.equal(grid[3].reduce((a,b)=>a+b,0), 75, 'duty R1');
});

test('preset dos_fallas: L1 y R2 con falla continua; 4 patas sanas con pasos cortos', ()=>{
  const {grid,fault} = generateGrid('dos_fallas',110);
  assert.deepEqual(fault,[true,false,false,false,true,false]);
  assert.ok(grid[0].every(v=>v===1), 'L1 continua');
  assert.ok(grid[4].every(v=>v===1), 'R2 continua');
  // conteos exactos con N=110 (periodo 27, ancho 6): L2=26, L3=24, R1=24, R3=24
  assert.equal(grid[1].reduce((a,b)=>a+b,0), 26, 'duty L2');
  assert.equal(grid[2].reduce((a,b)=>a+b,0), 24, 'duty L3');
  assert.equal(grid[3].reduce((a,b)=>a+b,0), 24, 'duty R1');
  assert.equal(grid[5].reduce((a,b)=>a+b,0), 24, 'duty R3');
});
