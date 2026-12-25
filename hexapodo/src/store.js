// Estado centralizado de la aplicación (único módulo con estado mutable).
import { defaultTemplate } from './services/cnnEngine.js';
import { generateGrid } from './services/gaitPatterns.js';

export const state = {
  N:110, mu:0.5, s:1.0, i1:-0.3, i2:0.3, h:1.0, umbral:0.2, seed:42,
  T: defaultTemplate(),
  grid: [], fault:[false,false,false,false,false,false],
  invert:false, preset:'normal',
  playing:false, tCur:0, method:'GA', optimizing:false
};

// Contexto inmutable-en-referencias para los servicios puros.
export function ctxFromState(s){
  return { N:s.N, mu:s.mu, s:s.s, i1:s.i1, i2:s.i2, h:s.h, umbral:s.umbral,
           seed:s.seed, grid:s.grid, fault:s.fault, T:s.T, cancelled:false };
}

export function loadPreset(name){
  const {grid,fault}=generateGrid(name,state.N);
  state.grid=grid; state.fault=fault; state.preset=name;
  state.T=defaultTemplate();
  state.tCur=state.N;
}

export function toggleFault(i){
  state.fault[i]=!state.fault[i];
  if(state.fault[i]) state.grid[i].fill(1); else state.grid[i].fill(0);
}

export function changeN(nn){
  const old=state.N;
  const newGrid=Array.from({length:6},(_,i)=>{
    const r=new Array(nn).fill(0);
    for(let t=0;t<Math.min(old,nn);t++) r[t]=state.grid[i][t];
    return r;
  });
  state.N=nn; state.grid=newGrid;
  for(let i=0;i<6;i++) if(state.fault[i]) state.grid[i].fill(1);
  state.tCur=Math.min(state.tCur,nn);
}
