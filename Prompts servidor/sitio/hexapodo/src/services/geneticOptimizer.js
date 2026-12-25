// Algoritmo genético para ajustar la matriz T (72 pesos, [-1,1]).
// Configuración exacta verificada (semilla 42 => líneas base de regresión):
// población 160, 350 generaciones, elitismo 5%, torneo k=3, cruza aritmética
// con ruido gaussiano σ=0.02, mutación gaussiana p=0.3 con σ=0.2.
// Devuelve la mejor matriz T (6x12). Empuja el mejor MSE a `history` en cada
// generación. Llama a onProgress(g, total, mse, bestT) cada 4 generaciones.
import { flatten, unflatten, evaluate, defaultTemplate } from './cnnEngine.js';
import { clamp, mulberry32, gauss } from '../utils/math.js';

const yieldUI = () => new Promise(r=>setTimeout(r,0));

function argmin(a){ let m=0; for(let i=1;i<a.length;i++) if(a[i]<a[m]) m=i; return m; }

function tournament(pop, fit, rng){
  let best=Math.floor(rng()*pop.length);
  for(let k=1;k<3;k++){ const c=Math.floor(rng()*pop.length); if(fit[c]<fit[best]) best=c; }
  return pop[best];
}

function crossover(a, b, rng){
  const c=new Array(a.length);
  rng(); // llamada conservada del monolito original: mantiene el flujo de bits
         // idéntico del PRNG (sin ella cambian los resultados deterministas del GA)
  for(let i=0;i<a.length;i++){ c[i] = clamp(0.5*(a[i]+b[i]) + gauss(rng)*0.02, -1, 1); }
  return c;
}

function mutate(ind, rng){
  const c=ind.slice();
  for(let i=0;i<c.length;i++){ if(rng()<0.3) c[i]=clamp(c[i]+gauss(rng)*0.2,-1,1); }
  return c;
}

export async function runGA(ctx, onProgress, history){
  const popSize=160, gens=350;
  const rng = mulberry32(ctx.seed);
  const base = flatten(defaultTemplate());
  let pop = [];
  for(let p=0;p<popSize;p++){
    let ind = base.map(w=>clamp(w+gauss(rng)*0.5,-1,1));
    if(p===0) ind = base.slice();
    pop.push(ind);
  }
  let fit = pop.map(ind=>evaluate(unflatten(ind),ctx).score);
  let best = pop[argmin(fit)].slice();
  let bestScore = Math.min(...fit);
  let bestMse = evaluate(unflatten(best),ctx).mse;
  history.length=0;
  history.push(bestMse);
  for(let g=0;g<gens;g++){
    if(ctx.cancelled) break;
    const sorted = pop.map((ind,i)=>({ind,f:fit[i]})).sort((a,b)=>a.f-b.f);
    const eliteN = Math.max(1, Math.round(popSize*0.05));
    const newPop = sorted.slice(0,eliteN).map(o=>o.ind.slice());
    while(newPop.length<popSize){
      const p1 = tournament(pop,fit,rng), p2 = tournament(pop,fit,rng);
      newPop.push(mutate(crossover(p1,p2,rng),rng));
    }
    pop = newPop;
    fit = pop.map(ind=>evaluate(unflatten(ind),ctx).score);
    const bi = argmin(fit);
    if(fit[bi] < bestScore){
      bestScore = fit[bi];
      best = pop[bi].slice();
      bestMse = evaluate(unflatten(best),ctx).mse;
    }
    history.push(bestMse);
    if(g%4===0 || g===gens-1){
      onProgress(g+1, gens, bestMse, unflatten(best));
    }
    await yieldUI();
  }
  return unflatten(best);
}
