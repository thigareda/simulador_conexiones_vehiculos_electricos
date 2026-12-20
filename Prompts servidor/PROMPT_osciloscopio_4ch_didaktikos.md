# PROMPT MEJORADO · Integración de Osciloscopio Automotriz Virtual de 4 Canales en Didaktikos (`escaner/`)

> Adaptado a la arquitectura real de `/var/www/simulador` (`https://didaktikos.com.mx`), al módulo existente `escaner/` (React 19 + TS 5.8 + Vite 6, bundle IIFE) y al conocimiento acumulado (§27, §39–§42, 114 fallas AMEF, 38 DTC, 20 PIDs y 8 vehículos ISO 3779).

---

## 0 · Contexto fijo de Didaktikos (no modificar)

| Elemento | Valor real en producción |
|---|---|
| Raíz del sitio | `/var/www/simulador` (`escaner/` es el módulo de diagnóstico) |
| Stack de `escaner/` | React 19 + TypeScript 5.8 + Vite 6 (**IIFE** `escaner/dist/assets/escaner.bundle.js`, ≤ 900 KB gzip) |
| Seguridad y CSP | Nginx CSP estricta (`script-src 'self'`, `img-src 'self' data:;`), puerta `site/js/session-gate.js` |
| Modo offline | Debe funcionar en `file://` (sin `fetch` de JSON en runtime ni URLs externas) y en `https://` |
| Estado compartido | `escaner/src/engine/simulator.ts` (`SimState`, `computeLivePids`, `VEHICLES`, `DTC_CATALOG`, `PID_CATALOG`) |
| Base de datos / API | MariaDB `simulador` (`10_diagnostico.sql`, `11_escaner_obd.sql`), `/api/v1/diag/*` y `DidakSimTracker` |
| Temas e idioma | 5 paletas `--ddk-*`, modo claro/oscuro e i18n completo en `es` / `en` / `zh` (`escaner/src/i18n.ts`) |
| Licencia | GPL-3.0 + HEUL-1.0: **sin marcas ni logos de terceros** (uso nominativo opcional con aviso de no afiliación) |

---

## 1 · Objetivo

Integrar dentro de `escaner/` una nueva vista/herramienta denominada **Osciloscopio Automotriz Virtual (4 Canales)** y **Analizador CAN + Osciloscopio**, compartiendo el mismo `SimState` del vehículo activo (`aveo-2018`, `jetta-2017-tdi`, `byd-e5`, etc.), sin romper el escáner OBD-II/UDS, el modo examen opaco, `SimuCANBus/`, `SimuCANConnect/` ni las 68 pruebas Vitest existentes.

---

## 2 · Invariantes técnicos y de conocimiento acumulado

1. **Cero `Math.random()` en señales:** todas las muestras $v(t)$ nacen de funciones matemáticas deterministas parametrizadas por `SimState` (RPM, carga, posición de acelerador, temperatura, SOC, corriente, velocidad CAN y fallas activas). Si se simula ruido eléctrico, usar un PRNG determinista (`mulberry32`) controlado por la falla activa.
2. **Acoplamiento bidireccional con `SimState`:**
   - Activar una falla en el panel izquierdo (`P0300`, `P0115`, `P0A3F`, `P0AA6`, `U0100`, etc.) modifica simultáneamente: **1)** los PIDs en Modo 01, **2)** los DTC en Modos 03/07/0A, **3)** la forma de onda en el osciloscopio, y **4)** las tramas CAN decodificadas.
   - En **Modo Examen** (`exam_4` / `exam_10`), el osciloscopio puede usarse como instrumento de diagnóstico, pero **la falla/DTC oculta nunca se revela** en el DOM, `localStorage` ni consola hasta entregar el dictamen.
3. **Física real del bus CAN (§27, F51–F54):**
   - Niveles eléctricos reales: **Recesivo** (`CAN-H = 2.5 V`, `CAN-L = 2.5 V`, diferencial `0 V`); **Dominante** (`CAN-H = 3.5 V`, `CAN-L = 1.5 V`, diferencial `2.0 V`).
   - Terminación de bus: **60 Ω** nominales (dos resistencias de **120 Ω** en paralelo); falla de terminación abierta (`120 Ω`) produce sobreimpulso/reflexión (*ringing*) determinista en los flancos.
   - Velocidades seleccionables: `125 kbps`, `250 kbps`, `500 kbps` (estándar NEV/OBD-II, 2 µs/bit) y `1 Mbps`.
   - Separar estrictamente la **capa física** (voltajes `CAN-H`, `CAN-L`, `CAN-H − CAN-L`) de la **capa de enlace/aplicación** (tramas `ID hex`, `DLC`, `Data hex`, timestamp, bit timing y señales decodificadas con endianness, escala, offset y periodo explícitos).
4. **Seguridad en señales NEV (§39):** toda medición de alto voltaje (`400 V / 800 V`), corriente de pack y fases `U/V/W` debe mostrarse mediante **atenuación virtual 100:1 o pinza Hall aislada** con aviso de protocolo EPP/HVIL.
5. **Procedencia de cifras:** cada umbral y mensaje CAN didáctico debe declarar si es genérico, ejemplo didáctico o cita del corpus (`[F#·s##]`), nunca presentarse como estándar universal de todos los OEM.

---

## 3 · Especificación funcional del módulo

### 3.1 Tres vistas integradas sobre el mismo vehículo (`SimState`)
1. **Tableta OBD-II / UDS** (existente: VCI, Auto-VIN, Topología, DTCs, Live Data, Freeze Frame, Pruebas Activas, Dictamen).
2. **Osciloscopio 4 Canales (`CH1`–`CH4`)**:
   - Lienzo `<canvas>` de alta precisión con retícula de 10×8 divisiones, ejes tiempo/div y volt/div, y colores diferenciados por canal.
   - Controles reales: activar/desactivar `CH1`–`CH4`, `Volt/Div` (`50 mV` a `20 V`), `Time/Div` (`10 µs` a `500 ms`), acoplamiento `AC/DC`, `Auto Set`, `Trigger` (canal fuente, flanco subida/bajada, `Nivel Trigger`), `Run/Stop`, `Single`, `Measure`, `Cursor` (ΔV, Δt, 1/Δt), zoom/pan, limpiar pantalla, `Save` (captura PNG/JSON en `localStorage`) y `Export CSV` (muestras reales).
3. **Analizador CAN + Osciloscopio**:
   - Selector de tasa (`125k`, `250k`, `500k`, `1M`), traza simultánea de `CAN-H` (`CH1`), `CAN-L` (`CH2`) y diferencial `CH1 − CH2` (`CH3`).
   - Tabla en vivo de tramas CAN simuladas con decodificador didáctico (ID, DLC, bytes hex, endianness Motorola/Intel, escala, offset, periodo ms) para las 10 señales NEV (`0x100` V_pack, `0x101` I_pack, `0x102` SOC, `0x103` T_max, `0x104` T_min, `0x200` RPM_motor, `0x201` Torque, `0x202` T_inv, `0x300` APP%, `0x301` Velocidad) y generador de tramas didácticas.

### 3.2 Biblioteca de señales (generación matemática)
- **Motor ICE (vehículos gasolina/diésel):** `CKP` (rueda fónica 60-2 inductiva/Hall), `CMP`, `TPS` (potenciómetro doble), `MAP`, `MAF`, `ECT`, `IAT`, `O2` (circonio 0.1–0.9 V), `Inyector` (pico inductivo + tiempo de inyección), `Bobina primaria` (dwell + pico inductivo), `VSS`, `APP`.
- **Vehículo Eléctrico NEV (`byd-e5`):** `APP` redundante, `Pedal freno`, `NTC batería`, `Corriente pack` (pinza Hall virtual), `Tensión pack` (atenuador 100:1), `Resolver/Posición rotor` (sin/cos), `PWM inversor`, `Fases U/V/W` (trifásica desfasada 120°), `NTC inversor`, `Control contactores AT / HVIL`, `Red 12 V`, `Referencia 5 V`.
- **Bus CAN:** `CAN-H`, `CAN-L`, `CAN Diferencial`.

### 3.3 Mediciones automáticas (calculadas sobre el buffer de muestras)
Calcular desde el arreglo numérico real de muestras: `Vmax`, `Vmin`, `Vpp`, `Vavg`, `Vrms`, `Frecuencia`, `Periodo`, `Duty Cycle (%)`, `Rise Time (10%–90%)`, `Fall Time (90%–10%)`, `Amplitud` y `Diferencia de fase (°)` entre dos canales seleccionados. Para CAN: duración de bit (`t_bit`), niveles dominante/recesivo y detección de error de forma/terminación.

### 3.4 Inyección de fallas en formas de onda (vinculada a `fallas_y_soluciones.json` y DTCs)
Incluir activación/desactivación individual para las 14 fallas (CKP pulsos perdidos, CMP deformado, TPS con microcortes/ruido, MAP fuera de rango, ECT incoherente, inyector abierto/corto, bobina sin pico inductivo, sensor corriente errático, NTC fijo, pérdida CAN `U0100`/`F-005`, corto `CAN-H`, corto `CAN-L`, ruido eléctrico superpuesto, terminación `120 Ω` abierta con reflexión). Cada falla debe alterar las muestras del osciloscopio, mostrar explicación técnica + causas (referenciando `F-xxx` o DTC) y sincronizarse con `SimState`.

### 3.5 Laboratorio de Osciloscopio Automotriz (10 Prácticas + Modo Examen)
Implementar las 10 prácticas interactivas (CKP, CKP vs CMP, TPS defectuoso, pulsos de inyección, PWM, CAN-H/CAN-L, decodificación CAN, V/I batería NEV, pérdida CAN, ruido eléctrico) con objetivo, escenario, señal sugerida, pasos, preguntas de análisis, verificación automática sobre las mediciones/captura del estudiante y registro de avance vía `DidakSimTracker` / `diag_sessions`.

---

## 4 · Arquitectura de archivos en `escaner/src/`

```text
escaner/src/
├── engine/
│   ├── types.ts                # Tipos existentes + canales, trigger, mediciones, tramas CAN
│   ├── catalog.ts              # Catálogos existentes (38 DTC, 20 PID, 8 vehículos)
│   ├── simulator.ts            # Estado compartido SimState + acoplamiento determinista
│   ├── signalGenerator.ts      # Generador matemático de señales ICE, NEV y CAN
│   ├── signalMeasurements.ts   # Cálculo real de Vpp, RMS, freq, duty, rise/fall, fase
│   ├── canAnalyzer.ts          # Codificador/decodificador de tramas CAN 125k–1M
│   ├── scopeFaults.ts          # 14 fallas eléctricas/CAN + vínculo con DTC/AMEF
│   └── scopePractices.ts       # 10 prácticas guiadas + evaluación automática
└── components/scope/
    ├── OscilloscopePanel.tsx
    ├── OscilloscopeDisplay.tsx
    ├── OscilloscopeControls.tsx
    ├── SignalLibrary.tsx
    ├── SignalMeasurements.tsx
    ├── CANAnalyzer.tsx
    ├── CANFrameDecoder.tsx
    ├── FaultInjector.tsx
    ├── OscilloscopePractice.tsx
    └── OscilloscopeExam.tsx
```

---

## 5 · Criterios de aceptación (bloqueantes)

1. `cd /var/www/simulador/escaner && npx tsc --noEmit && npx vitest run && npm run build`:
   - `0` errores TypeScript.
   - `≥ 100` pruebas Vitest en verde (68 existentes + ≥ 35 nuevas del motor matemático, mediciones, CAN, fallas y prácticas).
   - Bundle IIFE `escaner/dist/assets/escaner.bundle.js` ≤ 900 KB gzip, sin errores de consola en `file://` ni `https://`.
2. `cd /var/www/simulador && node tools/verify-site.mjs && node tools/api-security-test.mjs`: sin fallos, paridad `es/en/zh` completa.
3. Nginx CSP intacta (`script-src 'self'`, `img-src 'self' data:;`), sin recursos externos ni logos de terceros.
4. Cualquier cambio de acelerador, RPM, temperatura o falla en `SimState` se refleja simultáneamente en: Escáner OBD-II, Osciloscopio 4CH y Analizador CAN.
