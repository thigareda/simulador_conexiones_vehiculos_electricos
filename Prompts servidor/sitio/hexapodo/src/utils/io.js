// Entrada/salida: exportar/importar configuración JSON (con validación estricta)
// y descarga de la gráfica en PNG.

export function buildConfig(state){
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
export function parseConfig(text){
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
export function applyConfig(state, cfg){
  if(cfg.params) Object.assign(state, cfg.params);
  if(cfg.weights) state.T=cfg.weights;
  if(cfg.grid){ state.N=cfg.gridN; state.grid=cfg.grid; }
  if(cfg.fault) state.fault=cfg.fault;
  state.tCur=state.N;
}

export function downloadBlob(blob, filename){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  URL.revokeObjectURL(a.href);
}

export function downloadDataURL(dataURL, filename){
  const a=document.createElement('a');
  a.href=dataURL; a.download=filename; a.click();
}
