// Pruebas de regresión de la dinámica CNN (líneas base medidas del monolito
// verificado contra el firmware Master.c).
import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultTemplate, simulate } from '../src/services/cnnEngine.js';

const p = { mu:0.5, s:1.0, i1:-0.3, i2:0.3, h:1.0 };
const EXPECTED_DUTY = [10.9, 18.2, 17.3, 10.9, 13.6, 18.2]; // % con N=110, umbral 0.2

test('plantilla por defecto: duty aire por pata (N=110, umbral 0.2)', ()=>{
  const Y = simulate(defaultTemplate(), 110, p);
  Y.forEach((r,i)=>{
    const d = r.filter(v=>v>0.2).length/110*100;
    assert.ok(Math.abs(d-EXPECTED_DUTY[i])<=0.5, `pata ${i}: duty ${d.toFixed(2)}% vs esperado ${EXPECTED_DUTY[i]}%`);
  });
});

test('plantilla por defecto: periodo de oscilación ~24 unidades', ()=>{
  const Y = simulate(defaultTemplate(), 400, p);
  for(let i=0;i<6;i++){
    const s = Y[i].slice(30);
    const crosses = [];
    for(let t=1;t<s.length;t++) if(s[t-1]<=0.2 && s[t]>0.2) crosses.push(t);
    assert.ok(crosses.length>=3, `pata ${i}: sin oscilación (cruces=${crosses.length})`);
    const per = (crosses[crosses.length-1]-crosses[0])/(crosses.length-1);
    assert.ok(per>20 && per<28, `pata ${i}: periodo ${per.toFixed(1)} fuera de [20,28]`);
  }
});

test('GUARD A: la sinapsis transpuesta satura sin oscilar (regresión del bug histórico)', ()=>{
  const T = defaultTemplate();
  const N = 400;
  const x1=[0,0,0,0,0,0], x2=[0,0,0,0,0,0], y1=[0,0,0,0,0,0], y2=[0,0,0,0,0,0];
  const hist = [];
  for(let t=0;t<N;t++){
    const syn=[0,0,0,0,0,0];
    // versión transpuesta (INCORRECTA): syn[i] = Σ_k T[i][2k]*y1[k] + ...
    for(let i=0;i<6;i++){
      let acc=0;
      for(let k=0;k<6;k++) acc += T[i][2*k]*y1[k] + T[i][2*k+1]*y2[k];
      syn[i]=acc;
    }
    for(let i=0;i<6;i++){
      const dx1 = syn[i] - x1[i] + y1[i]*(1+p.mu) + p.i1 - y2[i]*p.s;
      const dx2 = -x2[i] + y2[i]*(1+p.mu) + p.i2 + y1[i]*p.s;
      x1[i] += p.h*dx1;
      x2[i] += p.h*dx2;
      y1[i] = 0.5*(Math.abs(x1[i]+1)-Math.abs(x1[i]-1));
      y2[i] = 0.5*(Math.abs(x2[i]+1)-Math.abs(x2[i]-1));
    }
    hist.push(y1[0]);
  }
  const dutyAbs = hist.filter(v=>Math.abs(v)>0.2).length/N;
  assert.ok(dutyAbs>0.9, `transpuesta debería saturar (dutyAbs=${dutyAbs.toFixed(3)})`);
});

test('GUARD B: criterio |y1|>umbral daría duty >80% (el correcto es signado)', ()=>{
  const Y = simulate(defaultTemplate(), 400, p);
  const absDuty = Y[0].filter(v=>Math.abs(v)>0.2).length/400;
  const sgnDuty = Y[0].filter(v=>v>0.2).length/400;
  assert.ok(absDuty>0.8, `abs=${(absDuty*100).toFixed(1)}%`);
  assert.ok(sgnDuty<0.3, `signado=${(sgnDuty*100).toFixed(1)}%`);
});
