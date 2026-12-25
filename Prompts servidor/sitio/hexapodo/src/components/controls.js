/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Controles de simulación CSP-safe (sin manipulación de style inline).
import { ht } from '../i18n.js';

let rafId = null;

export function initControls(doc, state, actions){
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
