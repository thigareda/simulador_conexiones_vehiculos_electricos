/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Sliders de parámetros del firmware con soporte i18n dinámico.
import { ht } from '../i18n.js';

export const SLIDER_DEFS = [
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

export function initSliders(container, state, onChange){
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

export function syncSliders(container, state){
  container.querySelectorAll('.sl').forEach((row,i)=>{
    const [key, labelKey] = SLIDER_DEFS[i];
    row.querySelector('label').textContent = ht(labelKey);
    row.querySelector('input').value = state[key];
    row.querySelector('.val').textContent = fmtFor(key)(state[key]);
  });
}
