/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * hexapodo/dist/assets/hexapodo.bundle.js
 * Bundle IIFE autogenerado por hexapodo/tools/build-bundle.mjs (CSP-safe + file://).
 */
(function (global) {
  "use strict";

// === utils/math.js ===
// Utilidades matemáticas puras (sin DOM).
function clamp(v,a,b){ return v<a ? a : (v>b ? b : v); }

// PRNG determinista (semilla fija => resultados reproducibles del GA).
function mulberry32(seed){
  let a = seed>>>0;
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a>>>15, 1 | a);
    t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t;
    return ((t ^ t>>>14) >>> 0) / 4294967296;
  };
}

// Ruido gaussiano (Box-Muller).
function gauss(rng){
  let u=0,v=0;
  while(u===0)u=rng(); while(v===0)v=rng();
  return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
}

// === utils/io.js ===
// Entrada/salida: exportar/importar configuración JSON (con validación estricta)
// y descarga de la gráfica en PNG.

function buildConfig(state){
  return {
    version:1,
    preset:state.preset,
    params:{ mu:state.mu, s:state.s, i1:state.i1, i2:state.i2, h:state.h,
             umbral:state.umbral, N:state.N, seed:state.seed },
    weights:state.T,
    grid:state.grid,
    fault:state.fault
  };
}

// Valida y normaliza el JSON importado. Lanza Error con mensaje claro si es
// inválido (y por tanto NO muta el estado). Normaliza: pesos a [-1,1], grid a 0/1.
function parseConfig(text){
  let d;
  try{ d=JSON.parse(text); }catch(e){ throw new Error('JSON no válido'); }
  if(typeof d!=='object' || d===null) throw new Error('JSON inválido: formato desconocido');
  const err=(msg)=>{ throw new Error('JSON inválido: '+msg); };

  let params=null;
  if(d.params!==undefined){
    if(typeof d.params!=='object'||d.params===null) err('params debe ser un objeto');
    for(const k of ['mu','s','i1','i2','h','umbral','N','seed']){
      const v=d.params[k];
      if(v!==undefined && (typeof v!=='number' || !isFinite(v))) err('params.'+k+' debe ser numérico');
    }
    params={};
    for(const k of ['mu','s','i1','i2','h','umbral','N','seed']){
      if(d.params[k]!==undefined) params[k]=d.params[k];
    }
  }

  let weights=null;
  if(d.weights!==undefined){
    if(!Array.isArray(d.weights)||d.weights.length!==6) err('weights debe ser una matriz 6x12');
    weights=d.weights.map(r=>{
      if(!Array.isArray(r)||r.length!==12) err('weights debe ser una matriz 6x12');
      return r.map(v=>{ const n=Number(v); if(!isFinite(n)) err('peso no numérico'); return Math.max(-1,Math.min(1,n)); });
    });
  }

  let grid=null, gridN=null;
  if(d.grid!==undefined){
    if(!Array.isArray(d.grid)||d.grid.length!==6) err('grid debe tener 6 filas');
    const n=(d.grid[0]&&d.grid[0].length)||0;
    if(!n) err('grid vacío');
    grid=d.grid.map(r=>{ if(!Array.isArray(r)||r.length!==n) err('grid con filas de distinta longitud'); return r.map(v=>v?1:0); });
    gridN=n;
  }

  let fault=null;
  if(d.fault!==undefined){
    if(!Array.isArray(d.fault)||d.fault.length!==6) err('fault debe ser un arreglo de 6 booleanos');
    fault=d.fault.map(Boolean);
  }

  return { params, weights, grid, gridN, fault };
}

// Aplica una configuración validada (mismo orden de aplicación que el original).
function applyConfig(state, cfg){
  if(cfg.params) Object.assign(state, cfg.params);
  if(cfg.weights) state.T=cfg.weights;
  if(cfg.grid){ state.N=cfg.gridN; state.grid=cfg.grid; }
  if(cfg.fault) state.fault=cfg.fault;
  state.tCur=state.N;
}

function downloadBlob(blob, filename){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  URL.revokeObjectURL(a.href);
}

function downloadDataURL(dataURL, filename){
  const a=document.createElement('a');
  a.href=dataURL; a.download=filename; a.click();
}

// === services/cnnEngine.js ===
// Servicio puro: ecuaciones canónicas de la CNN del firmware Master.c (PIC18F2550).
// Sin dependencias del DOM. VERIFICADO contra el firmware:
//  - Sinapsis fuente i -> destino k:  syn_k = Σ_i ( T[i][2k]*y1_i + T[i][2k+1]*y2_i )
//    (la versión transpuesta satura la red sin oscilar).
//  - Criterio AIRE signado: y1_i > umbral (NO |y1_i| > umbral). La onda real de y1
//    es una oscilación de relajación: ~80% del ciclo en -1 (piso) con una ráfaga
//    positiva corta (~10-18%) que es el paso/aire.

const LEGS = ['L1','L2','L3','R1','R2','R3'];
const DIR  = [-1,-1,-1, 1, 1, 1];

// Plantilla de marcha normal del firmware (New_gait(0), "chrom_normal_127")
function defaultTemplate(){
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

function flatten(T){
  const a=[];
  for(let i=0;i<6;i++) for(let j=0;j<12;j++) a.push(T[i][j]);
  return a;
}
function unflatten(a){
  const T=[]; let p=0;
  for(let i=0;i<6;i++){ T.push(a.slice(p,p+12)); p+=12; }
  return T;
}

// Integra la CNN durante N pasos (Euler, h=p.h) y devuelve y1(t) por neurona.
function simulate(T,N,p){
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
function computeMSE(Y, ctx){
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
function evaluate(T2d, ctx){
  const Y = simulate(T2d, ctx.N, ctx);
  const mse = computeMSE(Y, ctx);
  const penalty = 0.001*flatten(T2d).reduce((s,w)=>s+w*w,0);
  return { mse, score: mse+penalty };
}

// === services/gaitPatterns.js ===
// Patrones de marcha (presets), fieles a las figuras "Gráfica de pasos":
//   Normal.jpg, Una_falla.jpg (R3), Dos_fallas.jpg (L1 y R2).
// grid: 6 filas (L1..R3) x N columnas; 1 = AIRE (negro), 0 = PISO (blanco).

function generateGrid(preset, N){
  const grid = Array.from({length:6},()=>new Array(N).fill(0));
  const fault = [false,false,false,false,false,false];
  const period = preset==='dos_fallas' ? 27 : 23;
  let off, w;
  if(preset==='normal'){
    off=[4,7,11,0,15,19]; w=[8,8,8,8,8,8];
  } else if(preset==='una_falla'){
    fault[5]=true; off=[4,2,10,0,15,0]; w=[9,17,9,15,9,23];
  } else { // dos_fallas: L1 y R2 con falla
    fault[0]=true; fault[4]=true; off=[0,0,11,6,0,13]; w=[27,6,6,6,27,6];
  }
  for(let i=0;i<6;i++){
    for(let t=0;t<N;t++){
      grid[i][t] = ((((t-off[i])%period)+period)%period) < w[i] ? 1 : 0;
    }
  }
  for(let i=0;i<6;i++) if(fault[i]) grid[i].fill(1);
  return { grid, fault };
}

// === services/geneticOptimizer.js ===
// Algoritmo genético para ajustar la matriz T (72 pesos, [-1,1]).
// Configuración exacta verificada (semilla 42 => líneas base de regresión):
// población 160, 350 generaciones, elitismo 5%, torneo k=3, cruza aritmética
// con ruido gaussiano σ=0.02, mutación gaussiana p=0.3 con σ=0.2.
// Devuelve la mejor matriz T (6x12). Empuja el mejor MSE a `history` en cada
// generación. Llama a onProgress(g, total, mse, bestT) cada 4 generaciones.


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

async function runGA(ctx, onProgress, history){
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

// === services/gradientOptimizer.js ===
// Descenso por gradiente (diferencias finitas) sobre los 72 pesos de T.
// Configuración exacta verificada: 40 iteraciones, eps=0.05, lr=0.03,
// parte de la T actual. Devuelve la mejor matriz T encontrada.


const yieldUI_GD = () => new Promise(r=>setTimeout(r,0));

async function runGD(ctx, onProgress, history){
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

// === store.js ===
// Estado centralizado de la aplicación (único módulo con estado mutable).


const state = {
  N:110, mu:0.5, s:1.0, i1:-0.3, i2:0.3, h:1.0, umbral:0.2, seed:42,
  T: defaultTemplate(),
  grid: [], fault:[false,false,false,false,false,false],
  invert:false, preset:'normal',
  playing:false, tCur:0, method:'GA', optimizing:false
};

// Contexto inmutable-en-referencias para los servicios puros.
function ctxFromState(s){
  return { N:s.N, mu:s.mu, s:s.s, i1:s.i1, i2:s.i2, h:s.h, umbral:s.umbral,
           seed:s.seed, grid:s.grid, fault:s.fault, T:s.T, cancelled:false };
}

function loadPreset(name){
  const {grid,fault}=generateGrid(name,state.N);
  state.grid=grid; state.fault=fault; state.preset=name;
  state.T=defaultTemplate();
  state.tCur=state.N;
}

function toggleFault(i){
  state.fault[i]=!state.fault[i];
  if(state.fault[i]) state.grid[i].fill(1); else state.grid[i].fill(0);
}

function changeN(nn){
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

// === i18n.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Diccionario i18n trilingüe (es / en / zh) del Simulador CNN — Andares del Hexápodo.
// Integrado con window.I18N de Didaktikos y evento sim:langchange.

const HEX_I18N = {
  es: {
    hex_doc_title: "Didaktikos · Simulador CNN — Andares del Hexápodo Tolerante a Fallas",
    hex_back_area: "⬅ Robótica Móvil",
    hex_back_hub: "Hub de demos",
    hex_title: "Simulador CNN — Andares del hexápodo",
    hex_subtitle: "Diseño y verificación de patrones de marcha tolerantes a fallas · Red Neuronal Celular (PIC18F2550)",
    hex_preset_normal: "Marcha Normal",
    hex_preset_one: "Una Falla (R3)",
    hex_preset_two: "Dos Fallas (L1 y R2)",
    hex_btn_load: "Cargar Preset",
    hex_btn_import: "Importar JSON",
    hex_btn_export: "Exportar JSON",
    hex_btn_png: "Guardar Gráfica PNG",
    hex_status_active: "Simulación Activa (10 ms/paso)",
    hex_status_paused: "Simulación Pausada",
    hex_eq_title: "Ecuaciones Canónicas CNN",
    hex_eq_criterion: "Criterio AIRE:",
    hex_eq_threshold_lbl: "Umbral (0.2)",
    hex_params_title: "Parámetros del Firmware",
    hex_sl_mu: "μ (Ganancia estado 1)",
    hex_sl_s: "s (Acoplamiento cruzado)",
    hex_sl_i1: "i1 (Bias 1)",
    hex_sl_i2: "i2 (Bias 2)",
    hex_sl_h: "h (Paso integración Euler)",
    hex_sl_umbral: "Umbral Aire/Piso",
    hex_sl_N: "Columnas (Tiempo N)",
    hex_sl_seed: "Semilla Aleatoria",
    hex_ctrl_title: "Controles de Simulación",
    hex_btn_play: "▶ Reproducir",
    hex_btn_pause: "❚❚ Pausa",
    hex_btn_step: "▶❘ Paso a paso",
    hex_btn_reset: "↺ Reiniciar",
    hex_chk_invert: "Invertir colores (negro = piso)",
    hex_editor_title: "Editor de Patrón de Marcha y Ondas de Activación CNN (y₁(t) por Pata)",
    hex_leg_pattern: "Patrón Editado (Negro: AIRE / Blanco: PISO)",
    hex_leg_wave: "Onda CNN y₁(t) (Embers)",
    hex_leg_thresh: "Umbral (+0.2)",
    hex_leg_err: "Discrepancia / Error (POSY)",
    hex_opt_title: "Optimización de Pesos",
    hex_opt_tag: "(Algoritmos CNN)",
    hex_tab_ga: "Algoritmo Genético",
    hex_tab_gd: "Descenso por Gradiente",
    hex_btn_opt: "⚡ Optimizar Pesos",
    hex_btn_opting: "⚡ Optimizando…",
    hex_m_iter: "Generación / Iteración",
    hex_m_mse: "Error MSE",
    hex_m_match: "Coincidencia (Match)",
    hex_conv_empty: "Sin optimización",
    hex_mx_title: "Matriz de Pesos Sinápticos T",
    hex_mx_tag: "(6×12 = 72 pesos)",
    hex_cv_fault_tag: " [FALLA]",
    hex_cv_ok_tag: " [OK]",
    hex_cv_joints: "(Proximal / Distal)",
    hex_cv_active: "Activa",
    hex_cv_fault_active: "Falla Activa",
    hex_cv_fault_btn: "Falla",
    hex_cv_immobilized: "PATA INMOVILIZADA / FALLA CONTINUA",
    hex_cv_time_axis: "Tiempo (Unidades del Ciclo, 0 a {N}) ~ {MS} ms total",
    hex_footer_license: "Autor: Tomás Emmanuel Higareda Pliego · Simulador CNN bajo Licencia DRL-1.0"
  },
  en: {
    hex_doc_title: "Didaktikos · CNN Simulator — Fault-Tolerant Hexapod Gaits",
    hex_back_area: "⬅ Mobile Robotics",
    hex_back_hub: "Demo Hub",
    hex_title: "CNN Simulator — Hexapod Gaits",
    hex_subtitle: "Fault-tolerant gait pattern design & verification · Cellular Neural Network (PIC18F2550)",
    hex_preset_normal: "Normal Gait",
    hex_preset_one: "Single Fault (R3)",
    hex_preset_two: "Dual Fault (L1 & R2)",
    hex_btn_load: "Load Preset",
    hex_btn_import: "Import JSON",
    hex_btn_export: "Export JSON",
    hex_btn_png: "Save Plot PNG",
    hex_status_active: "Simulation Active (10 ms/step)",
    hex_status_paused: "Simulation Paused",
    hex_eq_title: "Canonical CNN Equations",
    hex_eq_criterion: "SWING Criterion:",
    hex_eq_threshold_lbl: "Threshold (0.2)",
    hex_params_title: "Firmware Parameters",
    hex_sl_mu: "μ (State 1 gain)",
    hex_sl_s: "s (Cross coupling)",
    hex_sl_i1: "i1 (Bias 1)",
    hex_sl_i2: "i2 (Bias 2)",
    hex_sl_h: "h (Euler step size)",
    hex_sl_umbral: "Swing/Stance Threshold",
    hex_sl_N: "Columns (Time N)",
    hex_sl_seed: "Random Seed",
    hex_ctrl_title: "Simulation Controls",
    hex_btn_play: "▶ Play",
    hex_btn_pause: "❚❚ Pause",
    hex_btn_step: "▶❘ Step",
    hex_btn_reset: "↺ Reset",
    hex_chk_invert: "Invert colors (black = stance)",
    hex_editor_title: "Gait Pattern Editor & CNN Activation Waves (y₁(t) per Leg)",
    hex_leg_pattern: "Edited Pattern (Black: SWING / White: STANCE)",
    hex_leg_wave: "CNN Wave y₁(t) (Embers)",
    hex_leg_thresh: "Threshold (+0.2)",
    hex_leg_err: "Mismatch / Error (POSY)",
    hex_opt_title: "Weight Optimization",
    hex_opt_tag: "(CNN Algorithms)",
    hex_tab_ga: "Genetic Algorithm",
    hex_tab_gd: "Gradient Descent",
    hex_btn_opt: "⚡ Optimize Weights",
    hex_btn_opting: "⚡ Optimizing…",
    hex_m_iter: "Generation / Iteration",
    hex_m_mse: "MSE Error",
    hex_m_match: "Pattern Match",
    hex_conv_empty: "Not optimized yet",
    hex_mx_title: "Synaptic Weight Matrix T",
    hex_mx_tag: "(6×12 = 72 weights)",
    hex_cv_fault_tag: " [FAULT]",
    hex_cv_ok_tag: " [OK]",
    hex_cv_joints: "(Proximal / Distal)",
    hex_cv_active: "Active",
    hex_cv_fault_active: "Fault Active",
    hex_cv_fault_btn: "Fault",
    hex_cv_immobilized: "IMMOBILIZED LEG / CONTINUOUS FAULT",
    hex_cv_time_axis: "Time (Cycle Units, 0 to {N}) ~ {MS} ms total",
    hex_footer_license: "Author: Tomás Emmanuel Higareda Pliego · CNN Simulator under DRL-1.0 License"
  },
  zh: {
    hex_doc_title: "Didaktikos · CNN 仿真器 — 容错六足机器人步态",
    hex_back_area: "⬅ 移动机器人",
    hex_back_hub: "演示中心",
    hex_title: "CNN 仿真器 — 六足机器人步态",
    hex_subtitle: "容错步态模式设计与验证 · 细胞神经网络 (PIC18F2550)",
    hex_preset_normal: "正常步态",
    hex_preset_one: "单腿故障 (R3)",
    hex_preset_two: "双腿故障 (L1 与 R2)",
    hex_btn_load: "加载预设",
    hex_btn_import: "导入 JSON",
    hex_btn_export: "导出 JSON",
    hex_btn_png: "保存图像 PNG",
    hex_status_active: "仿真运行中 (10 ms/步)",
    hex_status_paused: "仿真已暂停",
    hex_eq_title: "CNN 标准动力学方程",
    hex_eq_criterion: "摆动相判据：",
    hex_eq_threshold_lbl: "阈值 (0.2)",
    hex_params_title: "固件参数",
    hex_sl_mu: "μ (状态 1 增益)",
    hex_sl_s: "s (交叉耦合)",
    hex_sl_i1: "i1 (偏置 1)",
    hex_sl_i2: "i2 (偏置 2)",
    hex_sl_h: "h (欧拉积分步长)",
    hex_sl_umbral: "摆动/支撑阈值",
    hex_sl_N: "时间列数 (N)",
    hex_sl_seed: "随机种子",
    hex_ctrl_title: "仿真控制",
    hex_btn_play: "▶ 播放",
    hex_btn_pause: "❚❚ 暂停",
    hex_btn_step: "▶❘ 单步",
    hex_btn_reset: "↺ 重置",
    hex_chk_invert: "反转颜色 (黑色 = 支撑相)",
    hex_editor_title: "步态模式编辑器与 CNN 激活波形 (每条腿 y₁(t))",
    hex_leg_pattern: "编辑模式 (黑：摆动相 / 白：支撑相)",
    hex_leg_wave: "CNN 波形 y₁(t) (Embers)",
    hex_leg_thresh: "阈值 (+0.2)",
    hex_leg_err: "偏差 / 误差 (POSY)",
    hex_opt_title: "权重优化",
    hex_opt_tag: "(CNN 算法)",
    hex_tab_ga: "遗传算法",
    hex_tab_gd: "梯度下降",
    hex_btn_opt: "⚡ 优化权重",
    hex_btn_opting: "⚡ 正在优化…",
    hex_m_iter: "代数 / 迭代",
    hex_m_mse: "均方误差 MSE",
    hex_m_match: "步态匹配率",
    hex_conv_empty: "尚未运行优化",
    hex_mx_title: "突触权重矩阵 T",
    hex_mx_tag: "(6×12 = 72 个权重)",
    hex_cv_fault_tag: " [故障]",
    hex_cv_ok_tag: " [正常]",
    hex_cv_joints: "(近端 / 远端)",
    hex_cv_active: "正常激活",
    hex_cv_fault_active: "故障激活",
    hex_cv_fault_btn: "故障",
    hex_cv_immobilized: "腿部锁定 / 持续故障",
    hex_cv_time_axis: "时间 (周期步数，0 至 {N}) ~ 共 {MS} ms",
    hex_footer_license: "作者：Tomás Emmanuel Higareda Pliego · CNN 仿真器遵循 DRL-1.0 许可"
  }
};

function hexLang() {
  if (typeof window !== "undefined" && window.I18N && typeof window.I18N.getLang === "function") {
    const l = window.I18N.getLang();
    if (HEX_I18N[l]) return l;
  }
  return "es";
}

function ht(key, vars) {
  const lang = hexLang();
  let str = (HEX_I18N[lang] && HEX_I18N[lang][key]) || HEX_I18N.es[key] || key;
  if (vars) {
    Object.keys(vars).forEach((k) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
    });
  }
  return str;
}

function registerHexI18n() {
  if (typeof window !== "undefined" && window.I18N && typeof window.I18N.register === "function") {
    window.I18N.register(HEX_I18N);
  }
}

// === canvas/patternEditor.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Renderizado e interacción del editor de patrón de marcha (CSP-safe + i18n):
// 6 carriles (L1..R3), celdas negro=AIRE / blanco=PISO, onda y1(t) por pata
// en embers, línea de umbral (+Umbral), discrepancias en POSY y eje de tiempo.


const LABEL_W = 190, LANE_H = 66, LANE_GAP = 6, AXIS_H = 30, TOP = 8;
let canvas = null, ctx = null;

function initPatternEditor(canvasEl, actions){
  canvas = canvasEl;
  ctx = canvas.getContext('2d');

  const posToCell = (e)=>{
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX-r.left, y: e.clientY-r.top };
  };
  const hit = (px, py, st)=>{
    if(px < LABEL_W){
      for(let i=0;i<6;i++){
        const y0 = laneY(i);
        if(px>=116 && px<=182 && py>=y0+6 && py<=y0+26) return {type:'fault', leg:i};
      }
      return {type:null};
    }
    const cw = (canvas.width - LABEL_W) / st.N;
    const col = Math.floor((px-LABEL_W)/cw);
    const leg = Math.floor((py-TOP)/(LANE_H+LANE_GAP));
    if(col>=0 && col<st.N && leg>=0 && leg<6) return {type:'cell', leg, col};
    return {type:null};
  };

  let painting = false, brush = 0;
  canvas.addEventListener('mousedown', e=>{
    const {x,y} = posToCell(e), h = hit(x,y,actions.getState());
    if(h.type==='fault'){ actions.toggleFault(h.leg); return; }
    if(h.type==='cell'){
      const st = actions.getState();
      if(st.fault[h.leg]) return;
      brush = st.grid[h.leg][h.col] ? 0 : 1;
      st.grid[h.leg][h.col] = brush;
      painting = true;
      actions.redraw();
    }
  });
  canvas.addEventListener('mousemove', e=>{
    if(!painting) return;
    const {x,y} = posToCell(e), h = hit(x,y,actions.getState());
    if(h.type==='cell' && !actions.getState().fault[h.leg]){
      actions.getState().grid[h.leg][h.col] = brush;
      actions.redraw();
    }
  });
  canvas.addEventListener('mouseup', ()=>{ painting=false; });
  canvas.addEventListener('mouseleave', ()=>{ painting=false; });
  canvas.addEventListener('dblclick', e=>{
    const {x,y} = posToCell(e), h = hit(x,y,actions.getState());
    if(h.type==='cell') actions.toggleFault(h.leg);
  });
}

function sizeCanvas(){
  if (!canvas) return;
  canvas.width = canvas.clientWidth || 800;
  canvas.height = TOP + 6*(LANE_H+LANE_GAP) + AXIS_H;
}

function laneY(i){ return TOP + i*(LANE_H+LANE_GAP); }

function colorOf(v, invert){
  const black = invert ? '#FFFFFF' : '#000000';
  const white = invert ? '#000000' : '#FFFFFF';
  return v ? black : white;
}

function draw(state, Y1){
  if (!canvas || !ctx) return;
  const W = canvas.width, H = canvas.height;
  const cw = (W - LABEL_W) / state.N;
  const amp = LANE_H*0.32;
  ctx.fillStyle = '#030F1A'; ctx.fillRect(0,0,W,H);

  for(let i=0;i<6;i++){
    const y0 = laneY(i);
    ctx.fillStyle = '#0A192F'; ctx.fillRect(0,y0,LABEL_W,LANE_H);
    ctx.strokeStyle = '#162E44'; ctx.strokeRect(0,y0,LABEL_W,LANE_H);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 13px Nunito,system-ui,sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(state.fault[i] ? LEGS[i]+ht('hex_cv_fault_tag') : LEGS[i]+ht('hex_cv_ok_tag'), 8, y0+7);
    ctx.fillStyle = '#8A99AD'; ctx.font = '10px Nunito,system-ui,sans-serif';
    ctx.fillText(ht('hex_cv_joints'), 8, y0+24);
    const ok = !state.fault[i];
    ctx.fillStyle = ok ? '#00E676' : '#E53935';
    ctx.beginPath(); ctx.arc(14, y0+43, 3.5, 0, 2*Math.PI); ctx.fill();
    ctx.fillStyle = ok ? '#00E676' : '#E53935'; ctx.font = '10px Nunito,system-ui,sans-serif';
    ctx.fillText(ok ? ht('hex_cv_active') : ht('hex_cv_fault_active'), 21, y0+39);

    const fb = { x:116, y:y0+6, w:66, h:20 };
    ctx.fillStyle = state.fault[i] ? '#813772' : '#0D233A';
    ctx.strokeStyle = '#162E44'; ctx.strokeRect(fb.x,fb.y,fb.w,fb.h);
    ctx.fillRect(fb.x,fb.y,fb.w,fb.h);
    ctx.fillStyle = '#fff'; ctx.font = '11px Nunito,system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ht('hex_cv_fault_btn'), fb.x+fb.w/2, fb.y+4);
    ctx.textAlign = 'left';

    for(let t=0;t<state.N;t++){
      const x = LABEL_W + t*cw;
      ctx.fillStyle = colorOf(state.grid[i][t], state.invert);
      ctx.fillRect(x+0.5, y0, cw-0.5, LANE_H);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    for(let t=0;t<=state.N;t++){
      const x = LABEL_W + t*cw;
      ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,y0+LANE_H); ctx.stroke();
    }
    ctx.strokeStyle = '#162E44'; ctx.strokeRect(LABEL_W, y0, W-LABEL_W, LANE_H);

    ctx.fillStyle = '#5f7188'; ctx.font = '9px Nunito,system-ui,sans-serif';
    const cx = LABEL_W - 16;
    ctx.fillText('+1', cx, y0+2);
    ctx.fillText('0', cx, y0+LANE_H/2-4);
    ctx.fillText('-1', cx, y0+LANE_H-12);

    const mid = y0 + LANE_H/2;

    if(state.fault[i]){
      ctx.fillStyle = '#813772'; ctx.font = 'bold 11px Nunito,system-ui,sans-serif';
      ctx.fillText(ht('hex_cv_immobilized'), LABEL_W+10, y0+LANE_H/2-5);
      ctx.strokeStyle = '#B82601'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(LABEL_W, mid); ctx.lineTo(W, mid); ctx.stroke();
    } else {
      ctx.setLineDash([4,4]); ctx.strokeStyle = '#9AC7E8'; ctx.lineWidth = 1;
      const thU = mid - state.umbral*amp;
      ctx.beginPath(); ctx.moveTo(LABEL_W, thU); ctx.lineTo(W, thU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(129,55,114,0.45)';
      for(let t=0;t<state.tCur;t++){
        const pred = Y1[i][t] > state.umbral ? 1 : 0;
        if(pred !== state.grid[i][t]){
          ctx.fillRect(LABEL_W + t*cw, y0, cw, LANE_H);
        }
      }
      ctx.strokeStyle = '#B82601'; ctx.lineWidth = 2; ctx.beginPath();
      let started = false;
      for(let t=0;t<state.tCur;t++){
        const x = LABEL_W + (t+0.5)*cw;
        const y = mid - Y1[i][t]*amp;
        if(!started){ ctx.moveTo(x,y); started=true; } else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  }

  const axy = laneY(6) - 2;
  ctx.fillStyle = '#8A99AD'; ctx.font = '10px Nunito,system-ui,sans-serif';
  ctx.textAlign = 'center';
  for(let v=0;v<=state.N;v+=10){
    const x = LABEL_W + v*cw;
    ctx.fillText(String(v), x, axy+6);
  }
  ctx.fillText(ht('hex_cv_time_axis', { N: state.N, MS: state.N*10 }), LABEL_W + (W-LABEL_W)/2, axy+20);
  ctx.textAlign = 'left';
}

// === components/sliders.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Sliders de parámetros del firmware con soporte i18n dinámico.

const SLIDER_DEFS = [
  ['mu','hex_sl_mu',0.1,1.5,0.05,0.50],
  ['s','hex_sl_s',0.1,2.0,0.05,1.00],
  ['i1','hex_sl_i1',-1.5,0.5,0.05,-0.30],
  ['i2','hex_sl_i2',-0.5,1.5,0.05,0.30],
  ['h','hex_sl_h',0.1,1.5,0.05,1.00],
  ['umbral','hex_sl_umbral',0.05,0.8,0.01,0.20],
  ['N','hex_sl_N',50,150,1,110],
  ['seed','hex_sl_seed',1,999,1,42],
];

const fmtFor = key => (key==='N'||key==='seed') ? v=>String(Math.round(v)) : v=>v.toFixed(2);

function initSliders(container, state, onChange){
  while (container.firstChild) container.removeChild(container.firstChild);
  SLIDER_DEFS.forEach(([key,labelKey,min,max,step])=>{
    const row = document.createElement('div'); row.className = 'sl';
    const lab = document.createElement('label');
    lab.setAttribute('data-i18n', labelKey);
    lab.textContent = ht(labelKey);
    const inp = document.createElement('input'); inp.type = 'range';
    inp.id = 'hex_sl_' + key;
    lab.setAttribute('for', inp.id);
    inp.min = min; inp.max = max; inp.step = step; inp.value = state[key];
    const val = document.createElement('span'); val.className = 'val';
    val.textContent = fmtFor(key)(state[key]);
    inp.addEventListener('input', ()=>{
      const v = parseFloat(inp.value);
      const final = onChange(key, v);
      val.textContent = fmtFor(key)(final);
    });
    row.append(lab, inp, val);
    container.appendChild(row);
  });
}

function syncSliders(container, state){
  container.querySelectorAll('.sl').forEach((row,i)=>{
    const [key, labelKey] = SLIDER_DEFS[i];
    row.querySelector('label').textContent = ht(labelKey);
    row.querySelector('input').value = state[key];
    row.querySelector('.val').textContent = fmtFor(key)(state[key]);
  });
}

// === components/controls.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Controles de simulación CSP-safe (sin manipulación de style inline).

let rafId = null;

function initControls(doc, state, actions){
  const btnPlay = doc.getElementById('btnPlay');
  const btnPause = doc.getElementById('btnPause');
  const btnStep = doc.getElementById('btnStep');
  const btnReset = doc.getElementById('btnReset');

  btnPlay.addEventListener('click', ()=>{
    if(state.tCur >= state.N) state.tCur = 0;
    state.playing = true;
    const step = ()=>{
      if(!state.playing){ rafId=null; return; }
      state.tCur = Math.min(state.tCur+1, state.N);
      actions.redraw();
      if(state.tCur >= state.N) state.playing = false;
      if(state.playing) rafId = requestAnimationFrame(step);
      else { rafId=null; actions.setStatus(ht('hex_status_active'), 'ok'); }
    };
    actions.setStatus(ht('hex_status_active'), 'ok');
    rafId = requestAnimationFrame(step);
  });
  btnPause.addEventListener('click', ()=>{
    state.playing = false;
    if(rafId){ cancelAnimationFrame(rafId); rafId=null; }
    actions.setStatus(ht('hex_status_paused'), 'paused');
  });
  btnStep.addEventListener('click', ()=>{
    state.playing = false;
    state.tCur = Math.min(state.tCur+1, state.N);
    actions.redraw();
  });
  btnReset.addEventListener('click', ()=>{
    state.playing = false;
    if(rafId){ cancelAnimationFrame(rafId); rafId=null; }
    state.tCur = 0;
    actions.resimulate();
    actions.redraw();
    actions.updateMetrics();
    actions.setStatus(ht('hex_status_active'), 'ok');
  });
  doc.getElementById('chkInvert').addEventListener('change', e=>{
    state.invert = e.target.checked;
    actions.redraw();
  });
}

// === components/toolbar.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Barra de herramientas CSP-safe: presets, cargar/importar/exportar JSON, PNG y badge de estado por clase CSS.
function initToolbar(doc, actions){
  doc.getElementById('btnCargar').addEventListener('click', ()=>actions.loadPreset());
  doc.getElementById('btnExport').addEventListener('click', ()=>actions.exportJSON());
  doc.getElementById('btnImport').addEventListener('click', ()=>doc.getElementById('fileInput').click());
  doc.getElementById('fileInput').addEventListener('change', e=>actions.importFile(e));
  doc.getElementById('btnPng').addEventListener('click', ()=>actions.exportPNG());
}

function markPreset(doc, name){
  doc.querySelectorAll('.preset-btn').forEach(x=>x.classList.toggle('preset-on', x.dataset.preset===name));
}

function setStatus(doc, txt, stateMode){
  const statusText = doc.getElementById('statusText');
  const statusWrap = doc.getElementById('hdrStatus');
  if (statusText) statusText.textContent = txt;
  if (statusWrap) {
    statusWrap.classList.toggle('is-paused', stateMode === 'paused');
  }
}

// === components/matrixEditor.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Editor de la matriz de pesos sinápticos T (6x12 = 72 pesos) — CSP-safe por clases CSS.

function fmtW(v){
  return Math.abs(v) < 0.005 ? '0.00' : (v>0?'+':'') + v.toFixed(2);
}

function styleCell(inp, v){
  inp.classList.remove('mx-zero','mx-pos-1','mx-pos-2','mx-pos-3','mx-pos-4','mx-neg-1','mx-neg-2','mx-neg-3','mx-neg-4');
  const mag = Math.abs(v);
  if (mag < 0.005) {
    inp.classList.add('mx-zero');
    return;
  }
  const tier = mag < 0.26 ? 1 : (mag < 0.51 ? 2 : (mag < 0.76 ? 3 : 4));
  inp.classList.add(v > 0 ? `mx-pos-${tier}` : `mx-neg-${tier}`);
}

function th(t){ const x=document.createElement('th'); x.textContent=t; return x; }

function buildMatrix(container, state, onChange){
  while (container.firstChild) container.removeChild(container.firstChild);
  const tbl = document.createElement('table'); tbl.className = 'mx';
  const head = document.createElement('tr');
  head.appendChild(th(''));
  for(let k=0;k<6;k++){
    head.appendChild(th('y1_'+LEGS[k]));
    head.appendChild(th('y2_'+LEGS[k]));
  }
  tbl.appendChild(head);
  for(let i=0;i<6;i++){
    const tr = document.createElement('tr');
    const rl = document.createElement('td'); rl.className = 'rl'; rl.textContent = LEGS[i];
    tr.appendChild(rl);
    for(let j=0;j<12;j++){
      const td = document.createElement('td');
      const inp = document.createElement('input'); inp.type = 'text';
      inp.setAttribute('aria-label', `${LEGS[i]} col ${j+1}`);
      inp.value = fmtW(state.T[i][j]);
      styleCell(inp, state.T[i][j]);
      inp.addEventListener('change', ()=>{
        let v = parseFloat(inp.value);
        if(isNaN(v)) v = 0;
        v = Math.max(-1, Math.min(1, v));
        state.T[i][j] = v;
        inp.value = fmtW(v);
        styleCell(inp, v);
        onChange(i, j, v);
      });
      td.appendChild(inp);
      tr.appendChild(td);
    }
    tbl.appendChild(tr);
  }
  container.appendChild(tbl);
}

// === components/optimizationPanel.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Panel de optimización: tabs GA/GD, botón Optimizar, métricas y gráfica de convergencia.



function initOptimizationPanel(doc, state, actions){
  const tabGA = doc.getElementById('tabGA');
  const tabGD = doc.getElementById('tabGD');
  const btnOpt = doc.getElementById('btnOpt');
  tabGA.addEventListener('click', ()=>{ state.method='GA'; tabGA.classList.add('active'); tabGD.classList.remove('active'); });
  tabGD.addEventListener('click', ()=>{ state.method='GD'; tabGD.classList.add('active'); tabGA.classList.remove('active'); });
  btnOpt.addEventListener('click', ()=>actions.onOptimize());
}

function updateMetrics(doc, state, Y1, bestHistory){
  const mse = computeMSE(Y1, ctxFromState(state));
  doc.getElementById('mMse').textContent = mse.toFixed(3)+' ('+(mse*100).toFixed(1)+'%)';
  doc.getElementById('mMatch').textContent = ((1-mse)*100).toFixed(1)+'%';
  drawConv(doc, bestHistory);
}

function drawConv(doc, bestHistory){
  const c = doc.getElementById('conv');
  if (!c) return;
  const g = c.getContext('2d');
  const W = c.clientWidth || 260, H = 130;
  c.width = W; c.height = H;
  g.fillStyle = '#030F1A'; g.fillRect(0,0,W,H);
  if(bestHistory.length < 2){
    g.fillStyle = '#8A99AD'; g.font = '11px Nunito,sans-serif';
    g.fillText(ht('hex_conv_empty'), 8, 22);
    return;
  }
  const maxY = 50;
  g.strokeStyle = '#162E44';
  for(let v=0;v<=50;v+=10){
    const y = H-(v/maxY)*H;
    g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke();
  }
  g.fillStyle = '#8A99AD'; g.font = '9px Nunito,sans-serif';
  [0,10,20,30,40,50].forEach(v=>g.fillText(v+'%', 2, H-(v/maxY)*H));
  const n = bestHistory.length;
  g.strokeStyle = '#B82601'; g.lineWidth = 2; g.beginPath();
  for(let i=0;i<n;i++){
    const x = (i/(n-1))*W, y = H-Math.min(bestHistory[i]*100,50)/maxY*H;
    if(i===0) g.moveTo(x,y); else g.lineTo(x,y);
  }
  g.stroke();
}

// === main.js ===
/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Punto de entrada del Simulador CNN — Andares del Hexápodo integrado en Didaktikos.












function initHexapodApp() {
  const doc = document;
  const mainCanvas = doc.getElementById('main');
  if (!mainCanvas) return;

  registerHexI18n();
  if (window.I18N && typeof window.I18N.applyTranslations === 'function') {
    window.I18N.applyTranslations();
  }
  if (window.DidakSimTracker && typeof window.DidakSimTracker.start === 'function') {
    window.DidakSimTracker.start('hexapodo_cnn', { runMode: 'practice' });
  }

  let Y1 = [];
  let bestHistory = [];
  let currentPreset = 'normal';

  function resimulate(){ Y1 = simulate(state.T, state.N, ctxFromState(state)); }
  function redraw(){ draw(state, Y1); }
  function refreshMetrics(){ updateMetrics(doc, state, Y1, bestHistory); }

  const slidersWrap = doc.getElementById('sliders');
  const matrixWrap = doc.getElementById('matrix');

  function onWeightChange(){ resimulate(); redraw(); refreshMetrics(); }
  function afterLoad(){
    resimulate(); redraw(); refreshMetrics();
    buildMatrix(matrixWrap, state, onWeightChange);
  }

  initPatternEditor(mainCanvas, {
    getState: ()=>state,
    toggleFault: (i)=>{ toggleFault(i); redraw(); refreshMetrics(); },
    redraw: ()=>{ redraw(); refreshMetrics(); }
  });

  initSliders(slidersWrap, state, (key, v)=>{
    if(key==='N'){ changeN(Math.round(v)); }
    else { state[key] = v; }
    resimulate(); redraw(); refreshMetrics();
    return key==='N' ? state.N : state[key];
  });

  initControls(doc, state, {
    redraw: ()=>redraw(),
    resimulate: ()=>resimulate(),
    updateMetrics: ()=>refreshMetrics(),
    setStatus: (t,m)=>setStatus(doc,t,m)
  });

  initToolbar(doc, {
    loadPreset: ()=>{ loadPreset(currentPreset); markPreset(doc,currentPreset); afterLoad(); },
    exportJSON: ()=>{
      downloadBlob(new Blob([JSON.stringify(buildConfig(state),null,2)],{type:'application/json'}), 'hexapodo_config.json');
    },
    importFile: (e)=>{
      const f = e.target.files[0];
      if(!f) return;
      const r = new FileReader();
      r.onload = ()=>{
        try{
          const cfg = parseConfig(r.result);
          applyConfig(state, cfg);
          state.tCur = state.N;
          syncSliders(slidersWrap, state);
          afterLoad();
        }catch(err){
          alert(err.message);
        }
      };
      r.readAsText(f);
      e.target.value = '';
    },
    exportPNG: ()=>{
      downloadDataURL(mainCanvas.toDataURL('image/png'), 'grafica_andar_hexapodo.png');
    }
  });

  doc.querySelectorAll('.preset-btn').forEach(b=>{
    b.addEventListener('click', ()=>{
      currentPreset = b.dataset.preset;
      markPreset(doc, currentPreset);
      loadPreset(currentPreset);
      afterLoad();
    });
  });

  initOptimizationPanel(doc, state, { onOptimize: async ()=>{
    if(state.optimizing) return;
    state.optimizing = true;
    const btnOpt = doc.getElementById('btnOpt');
    btnOpt.classList.add('flash');
    btnOpt.textContent = ht('hex_btn_opting');
    const ctx = ctxFromState(state);
    const onProgress = (g, total, mse, bestT)=>{
      doc.getElementById('mIter').textContent = g+' / '+total;
      state.T = bestT;
      state.tCur = state.N;
      resimulate(); redraw(); refreshMetrics();
    };
    const bestT = state.method==='GA'
      ? await runGA(ctx, onProgress, bestHistory)
      : await runGD(ctx, onProgress, bestHistory);
    state.T = bestT;
    state.optimizing = false;
    btnOpt.classList.remove('flash');
    btnOpt.textContent = ht('hex_btn_opt');
    resimulate(); redraw(); refreshMetrics();
    buildMatrix(matrixWrap, state, onWeightChange);
    setStatus(doc, ht('hex_status_active'), 'ok');

    if (window.DidakSimTracker && typeof window.DidakSimTracker.finish === 'function') {
      const finalMse = computeMSE(Y1, ctxFromState(state));
      const matchPct = Math.max(0, Math.min(100, Math.round((1 - finalMse) * 100)));
      window.DidakSimTracker.finish('hexapodo_cnn', {
        scorePct: matchPct,
        xpAwarded: state.method === 'GA' ? 80 : 50,
        metrics: { preset: currentPreset, method: state.method, mse: Number(finalMse.toFixed(4)), N: state.N }
      });
    }
  }});

  window.addEventListener('resize', ()=>{ sizeCanvas(); redraw(); });
  window.addEventListener('sim:langchange', ()=>{
    syncSliders(slidersWrap, state);
    const btnOpt = doc.getElementById('btnOpt');
    if (btnOpt) btnOpt.textContent = state.optimizing ? ht('hex_btn_opting') : ht('hex_btn_opt');
    const paused = doc.getElementById('hdrStatus') && doc.getElementById('hdrStatus').classList.contains('is-paused');
    setStatus(doc, paused ? ht('hex_status_paused') : ht('hex_status_active'), paused ? 'paused' : 'ok');
    redraw();
    refreshMetrics();
  });

  loadPreset('normal');
  sizeCanvas();
  buildMatrix(matrixWrap, state, onWeightChange);
  resimulate();
  redraw();
  refreshMetrics();
  markPreset(doc, 'normal');
  setStatus(doc, ht('hex_status_active'), 'ok');
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHexapodApp);
  } else {
    initHexapodApp();
  }
}

  global.initHexapodApp = initHexapodApp;
})(typeof window !== "undefined" ? window : globalThis);
