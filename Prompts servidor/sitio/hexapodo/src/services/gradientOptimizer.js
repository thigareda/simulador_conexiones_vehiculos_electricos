// Descenso por gradiente (diferencias finitas) sobre los 72 pesos de T.
// Configuración exacta verificada: 40 iteraciones, eps=0.05, lr=0.03,
// parte de la T actual. Devuelve la mejor matriz T encontrada.
import { flatten, unflatten, evaluate } from './cnnEngine.js';
import { clamp } from '../utils/math.js';

const yieldUI_GD = () => new Promise(r=>setTimeout(r,0));

export async function runGD(ctx, onProgress, history){
  const iterations=40, eps=0.05, lr=0.03;
  let w = flatten(ctx.T);
  let best = w.slice();
  let bestScore = evaluate(unflatten(w),ctx).score;
  let bestMse = evaluate(unflatten(w),ctx).mse;
  history.length=0;
  history.push(bestMse);
  for(let it=0;it<iterations;it++){
    if(ctx.cancelled) break;
    const grad=new Array(72).fill(0);
    for(let d=0;d<72;d++){
      const wp=w.slice(); wp[d]=clamp(wp[d]+eps,-1,1);
      const wm=w.slice(); wm[d]=clamp(wm[d]-eps,-1,1);
      grad[d]=(evaluate(unflatten(wp),ctx).score - evaluate(unflatten(wm),ctx).score)/(2*eps);
    }
    for(let d=0;d<72;d++) w[d]=clamp(w[d]-lr*grad[d],-1,1);
    const sc=evaluate(unflatten(w),ctx).score, ms=evaluate(unflatten(w),ctx).mse;
    if(sc<bestScore){ bestScore=sc; best=w.slice(); bestMse=ms; }
    history.push(bestMse);
    onProgress(it+1,iterations,bestMse,unflatten(best));
    await yieldUI_GD();
  }
  return unflatten(best);
}
