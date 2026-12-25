// Contexto estándar para pruebas de regresión (semilla 42, N=110, umbral 0.2).
import { defaultTemplate } from '../../src/services/cnnEngine.js';
import { generateGrid } from '../../src/services/gaitPatterns.js';

export function makeCtx(preset){
  const g = generateGrid(preset, 110);
  return {
    N:110, mu:0.5, s:1.0, i1:-0.3, i2:0.3, h:1.0, umbral:0.2, seed:42,
    grid:g.grid, fault:g.fault, T: defaultTemplate(), cancelled:false
  };
}

export function makeState(){
  return {
    N:110, mu:0.5, s:1.0, i1:-0.3, i2:0.3, h:1.0, umbral:0.2, seed:42,
    T: defaultTemplate(),
    grid: generateGrid('normal',110).grid,
    fault:[false,false,false,false,false,false],
    preset:'normal', tCur:110
  };
}
