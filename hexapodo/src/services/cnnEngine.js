// Servicio puro: ecuaciones canónicas de la CNN del firmware Master.c (PIC18F2550).
// Sin dependencias del DOM. VERIFICADO contra el firmware:
//  - Sinapsis fuente i -> destino k:  syn_k = Σ_i ( T[i][2k]*y1_i + T[i][2k+1]*y2_i )
//    (la versión transpuesta satura la red sin oscilar).
//  - Criterio AIRE signado: y1_i > umbral (NO |y1_i| > umbral). La onda real de y1
//    es una oscilación de relajación: ~80% del ciclo en -1 (piso) con una ráfaga
//    positiva corta (~10-18%) que es el paso/aire.

export const LEGS = ['L1','L2','L3','R1','R2','R3'];
export const DIR  = [-1,-1,-1, 1, 1, 1];

// Plantilla de marcha normal del firmware (New_gait(0), "chrom_normal_127")
export function defaultTemplate(){
  const T = Array.from({length:6},()=>new Array(12).fill(0));
  const set=(i,j,v)=>T[i][j]=v;
  set(0,5,0.8); set(0,7,0.8);
  set(1,1,0.8); set(1,5,-0.4); set(1,7,-0.2); set(1,9,0.6);
  set(2,9,0.8); set(2,11,0.8);
  set(3,1,0.8); set(3,3,0.6); set(3,10,0.2);
  set(4,7,0.8);
  set(5,1,0.6); set(5,3,-0.4);
  return T;
}

export function flatten(T){
  const a=[];
  for(let i=0;i<6;i++) for(let j=0;j<12;j++) a.push(T[i][j]);
  return a;
}
export function unflatten(a){
  const T=[]; let p=0;
  for(let i=0;i<6;i++){ T.push(a.slice(p,p+12)); p+=12; }
  return T;
}

// Integra la CNN durante N pasos (Euler, h=p.h) y devuelve y1(t) por neurona.
export function simulate(T,N,p){
  const x1=[0,0,0,0,0,0], x2=[0,0,0,0,0,0], y1=[0,0,0,0,0,0], y2=[0,0,0,0,0,0];
  const Y1 = Array.from({length:6},()=>new Array(N).fill(0));
  for(let t=0;t<N;t++){
    const syn=[0,0,0,0,0,0];
    for(let k=0;k<6;k++){
      let acc=0;
      for(let i=0;i<6;i++) acc += T[i][2*k]*y1[i] + T[i][2*k+1]*y2[i];
      syn[k]=acc;
    }
    for(let i=0;i<6;i++){
      const dx1 = syn[i] - x1[i] + y1[i]*(1+p.mu) + p.i1 - y2[i]*p.s;
      const dx2 = -x2[i] + y2[i]*(1+p.mu) + p.i2 + y1[i]*p.s;
      x1[i] += p.h*dx1;
      x2[i] += p.h*dx2;
      y1[i] = 0.5*(Math.abs(x1[i]+1)-Math.abs(x1[i]-1));
      y2[i] = 0.5*(Math.abs(x2[i]+1)-Math.abs(x2[i]-1));
      Y1[i][t]=y1[i];
    }
  }
  return Y1;
}

// MSE entre la onda umbralizada (criterio signado) y el patrón objetivo.
// Las patas con falla se excluyen del error.
export function computeMSE(Y, ctx){
  let sum=0, count=0;
  for(let i=0;i<6;i++){
    if(ctx.fault[i]) continue;
    for(let t=0;t<ctx.N;t++){
      const pred = Y[i][t] > ctx.umbral ? 1 : 0;
      const tg = ctx.grid[i][t];
      sum += (pred-tg)*(pred-tg); count++;
    }
  }
  return count ? sum/count : 0;
}

// Función objetivo: MSE + penalización de magnitud de pesos (0.001·ΣT²).
export function evaluate(T2d, ctx){
  const Y = simulate(T2d, ctx.N, ctx);
  const mse = computeMSE(Y, ctx);
  const penalty = 0.001*flatten(T2d).reduce((s,w)=>s+w*w,0);
  return { mse, score: mse+penalty };
}
