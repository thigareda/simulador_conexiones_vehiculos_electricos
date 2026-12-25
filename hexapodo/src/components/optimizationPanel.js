/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Panel de optimización: tabs GA/GD, botón Optimizar, métricas y gráfica de convergencia.
import { computeMSE } from '../services/cnnEngine.js';
import { ctxFromState } from '../store.js';
import { ht } from '../i18n.js';

export function initOptimizationPanel(doc, state, actions){
  const tabGA = doc.getElementById('tabGA');
  const tabGD = doc.getElementById('tabGD');
  const btnOpt = doc.getElementById('btnOpt');
  tabGA.addEventListener('click', ()=>{ state.method='GA'; tabGA.classList.add('active'); tabGD.classList.remove('active'); });
  tabGD.addEventListener('click', ()=>{ state.method='GD'; tabGD.classList.add('active'); tabGA.classList.remove('active'); });
  btnOpt.addEventListener('click', ()=>actions.onOptimize());
}

export function updateMetrics(doc, state, Y1, bestHistory){
  const mse = computeMSE(Y1, ctxFromState(state));
  doc.getElementById('mMse').textContent = mse.toFixed(3)+' ('+(mse*100).toFixed(1)+'%)';
  doc.getElementById('mMatch').textContent = ((1-mse)*100).toFixed(1)+'%';
  drawConv(doc, bestHistory);
}

export function drawConv(doc, bestHistory){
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
