/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Barra de herramientas CSP-safe: presets, cargar/importar/exportar JSON, PNG y badge de estado por clase CSS.
export function initToolbar(doc, actions){
  doc.getElementById('btnCargar').addEventListener('click', ()=>actions.loadPreset());
  doc.getElementById('btnExport').addEventListener('click', ()=>actions.exportJSON());
  doc.getElementById('btnImport').addEventListener('click', ()=>doc.getElementById('fileInput').click());
  doc.getElementById('fileInput').addEventListener('change', e=>actions.importFile(e));
  doc.getElementById('btnPng').addEventListener('click', ()=>actions.exportPNG());
}

export function markPreset(doc, name){
  doc.querySelectorAll('.preset-btn').forEach(x=>x.classList.toggle('preset-on', x.dataset.preset===name));
}

export function setStatus(doc, txt, stateMode){
  const statusText = doc.getElementById('statusText');
  const statusWrap = doc.getElementById('hdrStatus');
  if (statusText) statusText.textContent = txt;
  if (statusWrap) {
    statusWrap.classList.toggle('is-paused', stateMode === 'paused');
  }
}
