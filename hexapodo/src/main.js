/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Punto de entrada del Simulador CNN — Andares del Hexápodo integrado en Didaktikos.
import { state, ctxFromState, loadPreset, changeN, toggleFault } from './store.js';
import { simulate, computeMSE } from './services/cnnEngine.js';
import { runGA } from './services/geneticOptimizer.js';
import { runGD } from './services/gradientOptimizer.js';
import { initPatternEditor, draw, sizeCanvas } from './canvas/patternEditor.js';
import { initSliders, syncSliders } from './components/sliders.js';
import { initControls } from './components/controls.js';
import { initToolbar, markPreset, setStatus } from './components/toolbar.js';
import { buildMatrix } from './components/matrixEditor.js';
import { initOptimizationPanel, updateMetrics } from './components/optimizationPanel.js';
import { buildConfig, downloadBlob, downloadDataURL, parseConfig, applyConfig } from './utils/io.js';
import { registerHexI18n, ht } from './i18n.js';

export function initHexapodApp() {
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
