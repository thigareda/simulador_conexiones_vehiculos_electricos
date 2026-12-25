# fault_tolerant_hexpod
Es mi proyecto de tesis de doctorado en línea

## Simulador CNN — Andares del hexápodo (refactor modular Vite + ofuscación)

Refactorización modular del "Simulador CNN — Andares del hexápodo" (monolito `index.html` original)
a una arquitectura Vite con ofuscación de producción. La matemática y la interfaz son **idénticas**
al monolito original (verificado con líneas base de regresión numéricas).

## Estructura

```
index.html              # Cascarón (Vite exige el entry HTML en la raíz)
public/assets/          # Assets estáticos
src/
  main.js               # Punto de entrada (orquesta todo)
  store.js              # Estado centralizado
  services/             # cnnEngine.js, gaitPatterns.js, geneticOptimizer.js, gradientOptimizer.js
  canvas/patternEditor.js
  components/           # toolbar, sliders, controls, matrixEditor, optimizationPanel
  utils/                # math.js, io.js (JSON validado, PNG)
  views/SimulatorView.html
  styles.css
tests/                  # Regresión con node:test (líneas base del monolito)
```

## Comandos

```bash
pnpm install    # instala dependencias (pnpm-workspace.yaml ya aprueba el build de esbuild)
pnpm run dev    # servidor de desarrollo
pnpm test       # 14 pruebas de regresión (GA/GD reproducen las líneas base exactas)
pnpm run build  # genera dist/index.html (singlefile, ofuscado)
pnpm run preview
```

`dist/index.html` es **autocontenido** y se abre con doble clic.

## Nota: carpeta sincronizada con Google Drive

Este proyecto vive dentro de una carpeta de Google Drive ("Mi unidad"). Drive puede bloquear o
borrar archivos `.exe` recién creados en `node_modules` (p. ej. el binario nativo de esbuild),
provocando `ERR_PNPM_IGNORED_BUILDS` o `spawn ... esbuild.exe ENOENT` al compilar.

Workaround verificado: extraer el binario en una carpeta NO sincronizada y apuntar con:

```powershell
# PowerShell
$env:ESBUILD_BINARY_PATH = "C:\ruta_fuera_de_drive\esbuild.exe"
pnpm run build
```

O instalar/compilar con el proyecto temporalmente fuera de la carpeta de Drive.

## Rendimiento medido (Node 24, semilla 42, N=110)

| Configuración | GA 350 generaciones |
|---|---|
| Código fuente (sin ofuscar) | ~22 s |
| Bundle ofuscado (stringArray + ids hex, SIN controlFlowFlattening) | ~134 s |
| Bundle con `controlFlowFlattening: true` | > 300 s (descartado) |

La convergencia es **idéntica** en los tres casos (MSE final 0.041 / 0.033 / 0.073 según preset);
solo cambia la velocidad. Por eso `controlFlowFlattening` está desactivado en `vite.config.js`.

## Invariantes funcionales (verificadas contra el firmware Master.c)

- Sinapsis fuente→destino: `syn_k = Σ_i ( T[i][2k]·y1_i + T[i][2k+1]·y2_i )`
  (la versión transpuesta satura la red sin oscilar; hay una guarda de regresión en `tests/cnn.test.js`).
- Criterio AIRE signado: `y1_i > umbral` (no `|y1_i|`).
- Plantilla inicial chrom_normal_127; GA determinista (mulberry32, semilla 42).
- 6 ondas senoidales independientes, una por pata, confinadas a su fila.
