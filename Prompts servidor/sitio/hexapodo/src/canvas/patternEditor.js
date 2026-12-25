/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
// Renderizado e interacción del editor de patrón de marcha (CSP-safe + i18n):
// 6 carriles (L1..R3), celdas negro=AIRE / blanco=PISO, onda y1(t) por pata
// en embers, línea de umbral (+Umbral), discrepancias en POSY y eje de tiempo.
import { LEGS } from '../services/cnnEngine.js';
import { ht } from '../i18n.js';

const LABEL_W = 190, LANE_H = 66, LANE_GAP = 6, AXIS_H = 30, TOP = 8;
let canvas = null, ctx = null;

export function initPatternEditor(canvasEl, actions){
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

export function sizeCanvas(){
  if (!canvas) return;
  canvas.width = canvas.clientWidth || 800;
  canvas.height = TOP + 6*(LANE_H+LANE_GAP) + AXIS_H;
}

export function laneY(i){ return TOP + i*(LANE_H+LANE_GAP); }

function colorOf(v, invert){
  const black = invert ? '#FFFFFF' : '#000000';
  const white = invert ? '#000000' : '#FFFFFF';
  return v ? black : white;
}

export function draw(state, Y1){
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
