/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Editor de la matriz de pesos sinápticos T (6x12 = 72 pesos) — CSP-safe por clases CSS.
import { LEGS } from '../services/cnnEngine.js';

export function fmtW(v){
  return Math.abs(v) < 0.005 ? '0.00' : (v>0?'+':'') + v.toFixed(2);
}

export function styleCell(inp, v){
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

export function buildMatrix(container, state, onChange){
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
