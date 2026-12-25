// Patrones de marcha (presets), fieles a las figuras "Gráfica de pasos":
//   Normal.jpg, Una_falla.jpg (R3), Dos_fallas.jpg (L1 y R2).
// grid: 6 filas (L1..R3) x N columnas; 1 = AIRE (negro), 0 = PISO (blanco).

export function generateGrid(preset, N){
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
