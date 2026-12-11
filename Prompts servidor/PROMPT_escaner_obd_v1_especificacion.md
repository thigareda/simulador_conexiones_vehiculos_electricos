# Prompt mejorado · Simulador de diagnóstico automotriz con escáner virtual (OBD-II · CAN · UDS)

> Versión fundamentada de `Prompt_Simulador_LAUNCH_CRP919_Expert.pdf` (12 páginas). Conserva la
> intención original —una tableta de diagnóstico simulada, con panel de fallas a la izquierda y estado
> del vehículo a la derecha— y la ancla en cuatro cosas que el PDF no tenía: la maqueta
> `assets/escaner/interfaz-escaner.webp`, el conocimiento acumulado del curso
> (`Conocimiento acumulado/fallas_y_soluciones.json`: 114 fallas AMEF; §39–§41; bus CAN §27), la
> arquitectura real del sitio (este repositorio, API `/api/v1/*`, MariaDB) y las reglas de verificación que
> el proyecto ya usa (`verify-site.mjs`, `browser-test.mjs`, Vitest).

---

> **Variante para el servidor de producción.** Este documento es la especificación canónica
> del módulo, copiada al paquete `Prompts servidor/`. En el servidor, el contenido de
> `Simulador/` **es** la raíz del sitio (`/var/www/didaktikos`): todas las rutas de este
> documento se leen desde esa raíz. Los datos ya están empaquetados y validados en
> `datos/` (destino `escaner/data/`), la migración en `BDD Design/11_escaner_obd.sql`
> y la maqueta en `assets/escaner/interfaz-escaner.webp`. El orden de ejecución y las
> puertas de despliegue están en `PROMPT_escaner_obd_servidor.md`.

## Qué cambia respecto del PDF y por qué

| # | El PDF pide | Este prompt pide | Motivo |
|---|---|---|---|
| 1 | «Aplicación web» sin destino | Un **módulo integrado** en `escaner/`, con tarjeta en el hub, puerta de sesión, i18n y tracker | Un simulador aislado no entra al curso; el sitio ya tiene contrato de integración (`INTEGRATION.md` §3) |
| 2 | React + Tailwind + Recharts, sin más | **Mismo stack y mismo patrón de build que `SimuCANBus/`** (React 19 · TS 5.8 · Vite 6 · bundle IIFE) con presupuesto de tamaño | El sitio debe abrir por `file://` (offline, `iniciar_simulador.bat`); los módulos ESM y los `fetch` de JSON rompen ahí |
| 3 | «Todos los textos en español» | **Interfaz en es/en/zh** (regla del sitio) y **contenido técnico canónico en español** con aviso | `site-i18n` y `i18n.js` exigen paridad de claves; el contenido largo se comporta como el wiki |
| 4 | 31 códigos DTC sin procedencia | **Tres niveles de procedencia** (genérico SAE J2012 · ejemplo de fabricante · base NEV con cita) y **regla de coherencia vehículo↔código** | El corpus no tiene tabla de DTC (§41.5); P2002/P2452 en un Aveo a gasolina es un error que el alumno aprendería |
| 5 | «OBD-II» como palabra | **Protocolo real**: modos 01–0A, PIDs con fórmula, ISO-TP, CAN 500 kbit/s, UDS para el universo NEV | Sin esto el escáner es un menú bonito: no enseña lo que un técnico hace |
| 6 | «Las fallas modifican Live Data» | **Tabla de acoplamiento obligatoria** falla → PIDs → testigo → módulo, en datos, no en código | El propio PDF prohíbe datos aleatorios; hay que definirlos de forma determinista |
| 7 | Freeze Frame con «voltaje» | **Modo 02 con PIDs reales**; el voltaje se marca como extensión del equipo | El voltaje no es PID de cuadro congelado en ISO 15031-5; se puede incluir, pero etiquetado |
| 8 | «Borrar no repara» | **Mecanismo**: pendiente → confirmado → permanente (modo 0A), ciclos de conducción y apagado del MIL | Es la única forma de que la regla didáctica sea verdad y no una frase |
| 9 | Modo examen con % de aciertos | **Caso por semilla**, rúbrica de 4 dimensiones, penalización por acciones irreversibles, recibo verificable y dos formatos (4 y 10 min) | Medir desempeño, no adivinar; y no canibalizar el examen de conceptos de `eval/` |
| 10 | Solo vehículos de combustión | **Universo NEV obligatorio** (BMS, VCU, MCU, OBC, PDU) con DTC de 3 bytes, además de los de práctica OBD-II | El curso es de electromovilidad; el escáner debe leer también el vehículo que se estudia |
| 11 | «VIN ficticios válidos en estructura» | **ISO 3779 con dígito verificador calculado**; el VIN de la maqueta no lo cumple (da 0 y la posición 9 es 1) | Se verificó: se corrige a `93HBK51C0JC012948` y se documenta |
| 12 | Marca LAUNCH en la carcasa | **Uso nominativo**: sin logo ni fotografía del equipo, tableta dibujada en SVG, aviso de no afiliación | Propiedad industrial; el proyecto ya tiene disciplina de licencias (`LICENSE.md`) |
| 13 | Nada sobre el sitio | Hub, puerta CSP-safe, `simulador_lang`, `DidakSimTracker`, API `/api/v1/diag/*` y migración `11_escaner_obd.sql` | El módulo debe sobrevivir al despliegue endurecido (§31) y al modo offline |
| 14 | El conocimiento del curso no aparece | 114 fallas, 55 reglas, 7 árboles y citas `[F#·s##]` como **fuente de datos** | Es el activo diferencial: el escáner puede diagnosticar fallas reales del temario, no inventadas |
| 15 | «Ejecutar pruebas funcionales» | **24 criterios de aceptación** con comando o paso manual verificable | Sin puerta objetiva, «funcional» es una opinión |

## Cómo usarlo

1. Pega el bloque siguiente completo en el agente (Antigravity) **junto con la maqueta**
   `assets/escaner/interfaz-escaner.webp`.
2. El agente debe devolver primero la **Fase 0** (lectura y matriz de trazabilidad) y esperar visto
   bueno; después implementa fase por fase sin saltarse puertas.
3. Al final, la verificación es la de §13: si un comando falla, la entrega no está terminada.

---

## PROMPT listo para usar

````text
# PROMPT · Simulador educativo de diagnóstico automotriz con escáner virtual
# (OBD-II · CAN · UDS) — integrado en Didaktikos

## 0 · Rol, misión y entregables

Actúa a la vez como:
- ingeniero de software senior (TypeScript, React, build estático sin backend obligatorio),
- instructor de diagnóstico automotriz (OBD-II, DTC, datos en vivo, pruebas activas),
- diseñador de producto (UI técnica, tokens Didaktikos) y
- documentalista del curso (trazabilidad con citas `[F#·s##]`).

MISIÓN. Construir un módulo funcional que enseñe **cómo se diagnostica electrónicamente un automóvil**
con un escáner de taller: activar fallas, conectar el VCI, escanear módulos, leer y borrar DTC,
interpretar datos en vivo y cuadros congelados, ejecutar pruebas activas, proponer la causa y cerrar con
un reporte. No es una maqueta: es un simulador con modelo interno, datos coherentes y evaluación.

DEFINICIÓN DE ÉXITO (invariantes; si una falla, no está terminado):
1. Activar una falla cambia **al menos dos PIDs** de forma físicamente coherente y produce su DTC en el
   siguiente escaneo.
2. Desactivarla **no borra** el código: cambia su estado y deja el DTC legible.
3. **Borrar DTC** sin reparar deja el código en *permanente* hasta completar el ciclo de conducción; si
   la falla sigue activa, reaparece al repetir el diagnóstico.
4. El panel derecho (fallas activas, DTC almacenados, módulos con falla) se **deriva** del mismo estado
   que usa el escáner: no hay contadores escritos a mano.
5. Cada valor de Live Data sale de una **tabla de acoplamiento**, no de `Math.random()`.
6. Toda cifra técnica (umbral, rango, código) tiene procedencia declarada: genérico, ejemplo o cita.
7. El modo examen **no revela** la falla en el DOM, en `localStorage` legible ni en la consola.
8. El módulo abre por `file://` y por `http://localhost` sin conexión y sin excepciones en consola.
9. Funciona con las **cinco paletas** y el modo oscuro/claro del sitio, sin romper el contraste.
10. La interfaz está en es/en/zh con paridad de claves; el contenido técnico, en español canónico.

ENTREGABLES.
- **E1** `escaner/` — aplicación funcional (fuente + `dist/` compilado).
- **E2** `escaner/ESPECIFICACION.md` — arquitectura, modelo de datos, matriz de trazabilidad,
  decisiones y límites.
- **E3** datos: catálogo DTC, vehículos, PIDs, fallas OBD de práctica y fallas NEV derivadas de
  `fallas_y_soluciones.json`.
- **E4** pruebas: Vitest del dominio (≥ 40 casos) + bloque nuevo en `tools/browser-test.mjs`.
- **E5** actualización del conocimiento acumulado (§12) y capturas en `docs/capturas/`.

Regla de oro: **si un dato no está en la base de fallas, en una norma citada o en la maqueta, no se
inventa**: se marca como `ejemplo` y se dice por qué.

---

## 1 · Fase 0 (obligatoria, antes de escribir código)

Lee y resume en una tabla `fuente → qué extraje → dónde lo uso`. No avances sin esta tabla.

| Fuente | Ruta | Qué debes extraer |
|---|---|---|
| Maqueta de interfaz | `assets/escaner/interfaz-escaner.webp` (2720×1530) | Tres columnas, cabecera, tableta, panel de estado, paleta, jerarquía |
| Base de fallas AMEF | `Conocimiento acumulado/fallas_y_soluciones.json` | 114 fallas en 7 sistemas, 59 componentes, 55 reglas, 7 árboles, 48 síntomas; esquema completo; solo 11 fallas traen `codigo_dtc` |
| Conocimiento acumulado | `Conocimiento acumulado/Conocimiento_acumulado.md` | §36.5–36.6 (mapa de fallas y proceso), §39.2 (método síntoma→DTC→medición→causa), §40 (fallas por sistema), §41 (AMEF y reglas), §27 (CAN), Anexo D.8 (inyección de fallas) |
| Método AMEF | `Conocimiento acumulado/AMEF_guia.md` | Escalas S/O/D, RPN, AP de AIAG-VDA, regla de acción |
| Banco de reactivos | `Conocimiento acumulado/banco_preguntas.json`, `tipos_pregunta.xml` | 217 reactivos, 42 módulos, tipos y niveles: de aquí salen los conceptos del modo examen |
| Temario | §Anexo E del conocimiento | 40 módulos 00–39; usa **códigos F** para citar, no números de deck |
| Contrato del sitio | `INTEGRATION.md`, `MAPA_DEL_SITIO.md` | Cómo se añade una demo, la puerta de sesión, i18n y verificación |
| Precedente de build | `SimuCANBus/vite.config.ts`, `package.json`, `dist\index.html` | Plugin de puerta, IIFE, `data-site-root`, script clásico |
| Tokens y componentes | `web/vendor/didaktikos/css/didaktikos-tokens.css` y `didaktikos-components.css` | Variables `--ddk-*`, temas, tipografías, radios, sombras |
| API y BD | `api/server.mjs`, `api/lib/diag-routes.mjs`, `BDD Design/10_diagnostico.sql` | Endpoints `/api/v1/diag/*`, `/api/v1/simulations/runs`; tablas `diag_*` |
| Evaluación existente | `eval/config.js`, `eval/README.md` | Qué mide el examen de conceptos (10 preguntas, 165 s) para **no duplicarlo** |
| Licencia | `LICENSE.md` | GPL v3 + HEUL v1.0; uso de marcas de terceros |

**Advertencias que debes tener presentes al leer la maqueta:**
- La maqueta es un **contrato visual**, no un contrato de datos. Tiene inconsistencias: muestra P0115
  sin marcar en el panel izquierdo pero lo cuenta entre las «2 fallas activas», y solo se ve un punto
  rojo donde la lógica pediría dos. La regla correcta es la invariante 4 de §0.
- La maqueta es oscura; el sitio tiene cinco temas y modo claro/oscuro. El **equipo simulado** conserva
  su paleta industrial (carcasa naranja, pantalla oscura) porque es un objeto; la **página** usa los
  tokens del tema activo.
- No copies la fotografía del equipo ni el logotipo de LAUNCH: la tableta se dibuja con CSS/SVG.

---

## 2 · Decisiones fijas (contrato de diseño y de datos)

### 2.1 Estructura de la pantalla (medidas de la maqueta)

| Zona | Ancho | Contenido | Estados que debe tener |
|---|---:|---|---|
| Cabecera | 100 % × 96 px | Isotipo + «DIDAKTIKOS», título del módulo, 3 chips (VCI conectado · batería · modo), 2 botones circulares (perfil, ayuda) | VCI desconectado/conectando/conectado/error; modo aprendizaje/examen; batería nominal/baja/crítica |
| Columna A | 22 % (mín. 300 px) | «Configuración del vehículo y fallas»: 8 grupos con interruptor y filas de código; 5 botones | Grupo activo/inactivo; fila inactiva/pendiente/presente/histórica; panel bloqueado en examen |
| Columna B | 52 % | Tableta con bisel naranja, pantalla central, barra superior, 12 mosaicos, barra inferior de 5 botones, 4 LED laterales | Escáner apagado/encendido/conectando/escaneando/listo/bloqueado |
| Columna C | 24 % (mín. 320 px) | «Estado del vehículo»: selector, ficha (VIN, combustible, kilometraje, comunicación), diagrama del auto con 6 llamadas, 4 tarjetas KPI | Cada sistema OK/falla/desconocido; MIL encendida/apagada; batería con dos decimales |

Reglas de composición:
- Rejilla de 12 columnas con `gap` de 16 px y `padding` de 16 px; la columna B nunca baja de 560 px.
- La pantalla de la tableta mantiene proporción de tableta de 7": el contenido **nunca** se reacomoda a
  una sola columna por encima de 1366 px.
- Debajo de 1280 px: la columna C pasa a una franja inferior; debajo de 1024 px: columna A colapsable y
  tableta a ancho completo. El modo examen y el reporte deben ser usables en proyector 1920×1080 y en
  laptop 1366×768.
- Todo el texto de la tableta debe leerse a 3 m de distancia: cuerpo ≥ 14 px, títulos ≥ 16 px, sin
  `<small>`.

### 2.2 Vehículo de práctica

Vehículo primario (el de la maqueta): **Chevrolet Aveo 2018 1.6L LT**, gasolina, 84 320 km,
transmisión automática, OBD-II sobre CAN.

VIN: muestra `93HBK51C0JC012948` (válido). El VIN de la maqueta, `93HBK51C1JC012948`, **no cumple** el
dígito verificador de ISO 3779: con los pesos `8 7 6 5 4 3 2 10 0 9 8 7 6 5 4 3 2` la suma da 319,
`319 mod 11 = 0`, y la posición 9 es `1`. Cambiar esa posición a `0` conserva la suma y produce un VIN
válido; documenta la corrección en `ESPECIFICACION.md`. La flota completa, con VIN ya calculados, está
en **`datos/vehiculos_practica.json`**.

Flota de práctica (mínima):

| Vehículo | Motor | Combustible | Protocolo | Uso didáctico |
|---|---|---|---|---|
| Chevrolet Aveo 2018 1.6L LT | 1.6 L | Gasolina | CAN 500 k | Caso base de la maqueta |
| Chevrolet Spark 2019 | 1.4 L | Gasolina | CAN 500 k | Motor pequeño, mismos PIDs |
| Nissan Versa 2020 | 1.6 L | Gasolina | CAN 500 k | Comparación de umbrales |
| Volkswagen Jetta 2017 2.0 TDI | 2.0 L | **Diésel** | CAN 500 k | Único vehículo donde P2002 y P2452 son coherentes |
| Toyota Corolla 2019 | 1.8 L | Gasolina | CAN 500 k | Control de crucero y VSS |
| Ford Focus 2018 | 2.0 L | Gasolina | CAN 500 k | EVAP y purga |
| Honda Civic 2020 | 1.5 L Turbo | Gasolina | CAN 500 k | MAF y mezcla |
| **BYD e5 / BEV de práctica** | — | Eléctrico | CAN + UDS | BMS, VCU, MCU, OBC, PDU; DTC de 3 bytes |

Reglas:
- Cada vehículo declara su **conjunto de módulos soportados**; un módulo no soportado aparece como
  «no disponible», no como «OK». La cobertura varía por vehículo.
- El VIN se compone con el algoritmo ISO 3779 y se marca **«VIN de práctica»** en la ficha y en el
  reporte. Prohibido usar un VIN que corresponda a un vehículo real verificable.
- Sin placas, sin propietario, sin datos personales: este simulador no maneja información real.

### 2.3 Catálogo DTC en tres niveles de procedencia

Toda fila del catálogo debe declarar `procedencia`:

- **G** = genérico SAE J2012 / ISO 15031-5. Universal, se puede afirmar sin matices.
- **E** = ejemplo de fabricante o de simulación. Se muestra siempre como «ejemplo, no universal».
- **C** = del corpus del curso, con cita `[F#·s##]` copiada de `fallas_y_soluciones.json`.

Y debe declarar `vehiculos[]` (a cuáles aplica). **Regla de coherencia:** un código cuyo monitor no
existe en el vehículo no puede activarse (P2002/P2452 solo en diésel; C00xx solo con ABS; B00xx solo con
BCM/SRS).

Catálogo mínimo (38 códigos). «Altera» = PIDs y efectos que la falla debe producir.
La versión legible por máquina, ya validada, está en **`datos/catalogo_dtc.json`** (destino
`escaner/data/catalogo_dtc.json`): úsala como fuente; esta tabla es su explicación.

**Motor e inyección**

| DTC | Proc. | Altera | Testigo |
|---|---|---|---|
| P0300 | G | RPM oscilante ±80 rpm, contador de fallos de encendido, O2 y LTFT inestables | MIL |
| P0301 | G | Falta de encendido cilindro 1; par reducido; O2 con picos | MIL |
| P0171 | G | LTFT +20…+30 %, STFT +5…+10 %, MAF por debajo de lo esperado | MIL |
| P0172 | G | LTFT −15…−25 %, O2 alto, olor a combustible | MIL |
| P0101 | G | MAF 0,55–0,70 × el esperado para RPM y TPS | MIL |
| P0115 | G | ECT −40 °C (circuito abierto) o 135 °C (cortocircuito); ventilador y arranque alterados | MIL |
| P0120 | G | TPS fijo en 0 % o 100 %; estrategia de respaldo | MIL |
| P0130 | G | O2 banco 1 sensor 1 fijo en 0,45 V | MIL |
| P0201 | G | Inyector 1 sin pulso; desbalance de par por cilindro | MIL |
| P0335 | G | RPM = 0; no arranca; sin inyección ni chispa | MIL |
| P0505 | G | Ralentí 1 200–1 500 rpm | MIL |
| P0420 | G | O2 posterior sigue a la anterior; eficiencia bajo umbral | MIL |
| P0135 | G | Calentador de O2 B1S1: lazo abierto prolongado | MIL |
| P0500 | G | VSS = 0 con el auto en movimiento; velocímetro y crucero caen | MIL |

**Transmisión**

| DTC | Proc. | Altera | Testigo |
|---|---|---|---|
| P0700 | G | Solicitud de MIL desde el TCM; el motor no cambia | MIL |
| P0715 | G | Velocidad de turbina = 0; cambios bruscos | MIL |
| P0720 | G | Velocidad de salida = 0; velocímetro = 0 | MIL |
| P0730 | G | Relación incorrecta: RPM alta a 60 km/h | MIL |
| P0740 | G | Embrague del convertidor no cierra: +200 rpm a 80 km/h | MIL |

**ABS**

| DTC | Proc. | Altera | Testigo |
|---|---|---|---|
| C0035 | G | Rueda delantera izquierda = 0 km/h; ABS fuera de servicio | ABS |
| C0040 | G | Rueda delantera derecha = 0 km/h | ABS |
| C0045 | G | Rueda trasera izquierda = 0 km/h | ABS |
| C0050 | G | Rueda trasera derecha = 0 km/h | ABS |
| C0110 | G | Autoprueba de bomba ABS falla; pedal duro | ABS |

**SRS y carrocería**

| DTC | Proc. | Altera | Testigo |
|---|---|---|---|
| B0001 | E | Testigo de airbags; sin efecto en el motor | SRS |
| B1000 | E | Funciones de BCM (cierre, luces) sin respuesta | BCM |

**Eléctrico y emisiones**

| DTC | Proc. | Altera | Testigo |
|---|---|---|---|
| P0562 | G | Batería 11,2–11,8 V; reinicio de módulos; ralentí inestable | MIL + batería |
| P0563 | G | Batería 15,5–16,0 V; riesgo de lámparas | MIL + batería |
| P0442 | G | Fuga pequeña de EVAP; sin efecto en la conducción | MIL |
| P0455 | G | Fuga grande; olor a combustible | MIL |
| P0443 | G | Purga EVAP sin respuesta a la prueba activa | MIL |
| P2002 | G | Solo diésel: eficiencia del DPF bajo umbral | MIL |
| P2452 | G | Solo diésel: sensor de presión del DPF | MIL |

**Universo NEV (DTC de 3 bytes, UDS ISO 14229)**

| DTC | Proc. | Altera | Fuente |
|---|---|---|---|
| P0A3F | C | MCU: IGBT en cortocircuito; sin par; modo seguro | F-114 `[F38·s16]` · F-119 `[F21·s07]` |
| P0A1C | C | Sensor de corriente de fase con deriva; par limitado | F-117 `[F38·s16]` |
| P0AA6 | C | Aislamiento bajo; apertura de contactores por norma | F-209 y F-312 `[F87·s10]` |
| U0100 | C | Pérdida VCU↔MCU; sin par; latido ausente | F-118 `[F38·s18]` |
| P1C8E-04 | C | Lazo de enclavamiento abierto; los contactores no cierran | F-213 `[L4·p135]` |

Cada fila del catálogo lleva además: descripción en español, gravedad (leve/media/alta/segura),
`monitor` (continuo o de ciclo), `freeze_frame` (sí/no), `pids[]`, `modulo`, `testigo`,
`ciclos_para_confirmar` (1 pendiente, 2 confirmado) y `procedencia`.

**Prohibido:** añadir un DTC «porque suena bien» sin procedencia y sin monitor que lo justifique.

### 2.4 Protocolo: lo que el escáner debe hablar de verdad

**OBD-II (ISO 15031-5 / SAE J1979).** La pantalla del escáner debe mostrar el modo y el PID que usa.

| Modo | Servicio | Uso en el simulador |
|---|---|---|
| 01 | Datos actuales | Live Data |
| 02 | Cuadro congelado | Freeze Frame |
| 03 | DTC confirmados | Read DTC |
| 04 | Borrar DTC y datos | Clear DTC |
| 05 | Resultados de sensores de O2 | Pantalla de monitores (solo vehículos no CAN) |
| 06 | Resultados de monitores a bordo | Pantalla de monitores |
| 07 | DTC pendientes | Fila «pendiente» del panel |
| 09 | Información del vehículo | VIN, CALID, CVN (requiere ISO-TP) |
| 0A | DTC permanentes | Explica por qué «borrar» no repara |

**PIDs obligatorios** (fórmula y unidad para que el modelo sea comprobable). La versión legible por
máquina está en **`datos/pids_obd.json`**:

| PID | Parámetro | Fórmula (A = byte 1, B = byte 2) | Unidad |
|---|---|---|---|
| 04 | Carga calculada | `A·100/255` | % |
| 05 | Temp. refrigerante | `A−40` | °C |
| 06 / 07 | STFT / LTFT banco 1 | `(A−128)·100/128` | % |
| 0A | Presión de combustible | `A·3` | kPa |
| 0B | Presión de múltiple | `A` | kPa |
| 0C | RPM del motor | `(A·256+B)/4` | rpm |
| 0D | Velocidad | `A` | km/h |
| 0E | Avance de encendido | `A/2−64` | ° |
| 0F | Temp. de admisión | `A−40` | °C |
| 10 | Flujo MAF | `(A·256+B)/100` | g/s |
| 11 | Posición del acelerador | `A·100/255` | % |
| 14 / 15 | O2 B1S1 / B1S2 | `A/200` | V |
| 1C | Norma OBD | `A` (1 = OBD-II, …) | — |
| 1F | Tiempo desde arranque | `A·256+B` | s |
| 21 | Distancia con MIL | `A·256+B` | km |
| 31 | Distancia desde borrado | `A·256+B` | km |
| 33 | Presión barométrica | `A` | kPa |
| 42 | Voltaje del módulo | `(A·256+B)/1000` | V |

**Cuadro congelado (modo 02):** captura 02 (DTC causante), 04, 05, 06, 07, 0B, 0C, 0D, 0F, 11, 14 en el
instante de la **confirmación**, no de la inyección. Si el equipo muestra voltaje de batería (PID 42),
va marcado como «extensión del equipo».

**CAN (ISO 15765-4):** 500 kbit/s, trama de 11 bits; petición funcional `0x7DF`, peticiones físicas
`0x7E0–0x7E7`, respuestas `0x7E8–0x7EF`; el VIN del modo 09 exige **ISO-TP** (trama de inicio, trama de
continuación y control de flujo) y esa es la excusa perfecta para mostrar el bus en la pantalla de
escaneo.

**NEV (UDS, ISO 14229-1):** sesión de diagnóstico `0x10`, reinicio `0x11`, borrado `0x14`, lectura de DTC
`0x19` (subfunción `0x02` por máscara de estado), lectura por identificador `0x22` (DID `F190` VIN,
`F187` número de pieza, `F18C` número de serie), acceso de seguridad `0x27`, escritura `0x2E`, control de
rutina `0x31`, `TesterPresent` `0x3E`. Los DTC UDS son de 3 bytes y se muestran como `DTC-FTB`
(p. ej. `P1C8E-04`).

La pantalla de escaneo muestra la traza real: `t`, ID, dirección, servicio, respuesta y tiempo. Sin
traza, el escaneo es una animación decorativa y no enseña nada.

### 2.5 Modelo de falla (extiende el esquema del curso)

Reutiliza el esquema de `fallas_y_soluciones.json` (`id`, `componente`, `modo_falla`, `sintomas`,
`causas[]`, `efecto`, `deteccion`, `accion`, `amef`, `fuente`, `confianza`, `sistema`) y añade:

```json
{
  "dtc": "P0115",
  "tipo_dtc": "G",
  "monitor": "continuo",
  "vehiculos": ["aveo-2018", "spark-2019"],
  "pids_afectados": [{"pid": "05", "delta": -40, "modo": "abierto"}],
  "testigo": "MIL",
  "freeze_frame": true,
  "ciclos_para_confirmar": 2,
  "permanente_al_borrar": true,
  "prueba_activa": {"componente": "ventilador", "respuesta_esperada": "enciende", "respuesta_con_falla": "no responde"},
  "procedencia": "G",
  "cita": null
}
```

- Las fallas NEV **sí** llevan `cita` (campo `fuente` del JSON original, p. ej. `[F84·s14]`).
- Las fallas OBD de práctica llevan `procedencia: "G"` y `cita: null`; se presentan como genéricas.
- Un `componente` debe existir en `diag_components`; el panel y la base hablan el mismo idioma.

### 2.6 Inyección de fallas en cuatro niveles

Adopta la escalera del Anexo D.8 y tradúcela a OBD:

| Nivel | Ejemplo | Efecto observable |
|---|---|---|
| Componente | Sensor ECT abierto | ECT −40 °C; ventilador a tope; arranque difícil |
| Circuito | Inyector 1 sin continuidad | Misfire del cilindro 1; P0201 |
| Módulo | TCM sin alimentación | Sin comunicación; P0700 no aparece porque el módulo está mudo |
| Red | CAN_H abierto | U-codes; varios módulos «no disponibles» |
| Sistema (NEV) | Aislamiento bajo | Apertura de contactores; P0AA6; el vehículo no arranca |

La jerarquía importa didácticamente: **el alumno debe aprender que un módulo mudo no reporta sus
propios códigos**. Modélalo.

### 2.7 Determinismo

- PRNG **Mulberry32** con semilla; `?seed=1234` reproducible; el mismo escenario produce los mismos
  valores en el mismo instante.
- Paso del modelo: `dt = 100 ms`; refresco de valores en pantalla a 10 Hz; gráficas a 60 fps con búfer
  circular.
- El generador de escenarios respeta restricciones: 1–3 fallas, al menos una con DTC, como máximo una
  «muda» (sin código, solo síntoma), y nunca dos fallas que se cancelen entre sí (p. ej. P0171 + P0172).
- Toda sesión guarda su semilla y la muestra en el reporte.

---

## 3 · Motor del simulador

### 3.1 Estado central y máquina de estados

Un único store tipado, sin lógica en los componentes:

```
Vehículo: encendido | apagado
VCI:      desconectado | conectando | conectado | error
Escáner:  apagado | inicio | menu | escaneando | leyendo | probando | reporte | bloqueado
Sesión:   aprendizaje | examen | reporte
```

Reglas:
- Sin VCI conectado no hay lectura: los botones del escáner se ven, pero responden «sin comunicación».
- Apagar el vehículo durante un escaneo cancela la operación y deja traza.
- Cambiar de vehículo reinicia el estado y exige reconectar.
- Toda transición emite un evento al bus interno (`scan:start`, `dtc:update`, `pid:tick`,
  `test:result`, `session:end`); el UI solo escucha.

### 3.2 Modelo físico mínimo (nada de azar)

El motor de datos debe ser un sistema de ecuaciones simple y estable, con estas reglas:

| Señal | Comportamiento |
|---|---|
| RPM | Ralentí 780 ± 20 hasta 1 200 rpm objetivo; sube con TPS y carga; corte a 6 500 |
| ECT | Curva de calentamiento de 20 °C a 90 °C en ~6 min con constante de tiempo; el ventilador enciende a 97 °C |
| IAT | Sigue la ambiente con retardo; sube con carga |
| MAP | 30–38 kPa en ralentí; tiende a 100 kPa con TPS alto |
| MAF | `MAF ≈ RPM · MAP · Vd · η / (120 · R · T)` con `η` calibrada; coherencia con carga |
| O2 | Conmutación 0,1–0,9 V a ~1 Hz en lazo cerrado; se pega si hay falla |
| STFT/LTFT | El lazo corrige el error de mezcla; LTFT se mueve lento hacia el sesgo |
| VSS | Integra la velocidad del vehículo según TPS y pendiente |
| Batería (PID 42) | 12,4–12,6 V apagado; 13,8–14,4 V con motor y alternador sano; cae con falla de carga |
| Temp. transmisión | Sigue a ECT con retardo y sube con par |

Las fallas **suman términos** a este modelo (offset, ganancia, ruido acotado o señal congelada), nunca lo
sobrescriben al azar. Documenta cada acoplamiento en `src/data/coupling.ts` con su justificación.

### 3.3 Ciclo de vida del DTC y MIL

```
inyectar falla
  └─ (1 ciclo)  DTC pendiente   (modo 07)  · MIL todavía apagada
      └─ (2 ciclos) DTC confirmado (modo 03) · MIL encendida
          ├─ reparar + 3 ciclos buenos  → DTC se borra solo, MIL apaga
          └─ borrar con falla activa    → DTC permanente (modo 0A) + MIL tras 1 ciclo
```

- `Clear DTC` borra modos 03/07 y los datos congelados; **no** borra el modo 0A.
- El DTC permanente solo desaparece tras completar el ciclo de conducción con el monitor en verde.
- El panel izquierdo refleja el estado: gris (inactiva), ámbar (pendiente), rojo (presente),
  azul (histórica).
- El panel derecho cuenta **derivando**: activas = confirmadas; almacenadas = confirmadas + históricas;
  módulos con falla = módulos con al menos una confirmada.

### 3.4 Escaneo de módulos

- 12 módulos como máximo por vehículo; cada uno con dirección de diagnóstico y tiempo de respuesta
  simulado (20–180 ms, con una cola que se pueda ver).
- Resultado por módulo: `OK`, `FAULT` (con número de DTC), `SIN COMUNICACIÓN`, `NO SOPORTADO`.
- La animación debe ser **información**: nombre del módulo, dirección, tiempo, resultado.
- Respetar `prefers-reduced-motion`: con movimiento reducido, la barra avanza sin transiciones.
- Un escaneo completo no debe tardar más de 6 s reales, pero debe poder acelerarse ×4 desde «Ajustes».

### 3.5 Datos en vivo y cuadro congelado

- Tres vistas: **LISTA** (valor, unidad, mínimo/máximo, PID), **GRÁFICA** (una señal, 60 s de historia,
  búfer circular), **COMBINADA** (hasta 4 señales normalizadas).
- Selección de PIDs por el alumno (mínimo 4, máximo 12) y botón «congelar» para inspeccionar.
- Comparador de cuadro congelado: tabla `valor al fallar | valor actual | delta` con semáforo.
- La gráfica debe dibujarse en Canvas (sin librería) o con una librería dentro del presupuesto de §6.2.

### 3.6 Pruebas activas bidireccionales

Componentes mínimos: inyectores (uno por cilindro), bomba de combustible, ventilador, compresor A/C,
válvula de purga EVAP, solenoide, cuerpo de aceleración, bomba ABS, luces, relevadores.

Cada prueba muestra: estado inicial → comando → respuesta medida → veredicto, con tiempo de respuesta.
Con falla: sin respuesta, respuesta retardada o respuesta fuera de rango, según el modo de falla.
Registra la prueba en el historial y en el reporte.

### 3.7 Funciones especiales y codificación (alcance y límites de seguridad)

14 funciones de mantenimiento (aceite, EPB, SAS, purga de ABS, TPMS, BMS, DPF, codificación de
inyectores, cuerpo de aceleración, aprendizaje de caja, inmovilizador, IAC, encendido, inyección). Cada
una con: propósito, condiciones previas, procedimiento paso a paso, resultado esperado, error frecuente y
**por qué no se hace en un vehículo real sin el equipo del fabricante**.

Codificación de ECU: seleccionar módulo → identificación → configuración actual → configuración de
práctica → validación → resultado. Las configuraciones son ficticias y se marcan como tales; **no hay
programación real, ni llaves, ni datos de seguridad**.

Regla transversal: en el universo NEV, toda operación de alta tensión exige el procedimiento de
desenergización y verificación de ausencia de tensión antes de habilitar el botón; si el alumno no lo
hace, la operación se bloquea con explicación (no con un error críptico).

---

## 4 · Interfaz

### 4.1 Cabecera

- Isotipo Didaktikos + «DIDAKTIKOS» a la izquierda (enlace al hub).
- Título: «Simulador educativo de diagnóstico automotriz» y subtítulo con el equipo simulado.
- Tres chips de estado: VCI (verde/ámbar/rojo), batería con dos decimales, modo
  (`APRENDIZAJE` / `EXAMEN`).
- Dos botones circulares: perfil de sesión y ayuda contextual (abre la guía del módulo).
- Franja de aviso de uso responsable visible pero discreta: «Equipo simulado con fines didácticos. No
  afiliado a LAUNCH; las marcas pertenecen a sus titulares.»

### 4.2 Columna A — configuración del vehículo y fallas

Ocho grupos (los de la maqueta) más un grupo **NEV** que aparece cuando el vehículo es eléctrico:

1. Motor e inyección
2. Transmisión automática
3. Sistema ABS
4. Airbags y SRS
5. Carrocería y BCM
6. Sistema eléctrico
7. Sensores y emisiones
8. Aire acondicionado / HVAC
9. *(NEV)* Almacenamiento, distribución AT, carga, térmico y comunicación

Cada grupo: icono, nombre, interruptor maestro y filas. Cada fila: código, nombre corto, estado y punto
de color. El interruptor del grupo activa/desactiva el conjunto; el de la fila, la falla individual.

Botones: **Activar todas** · **Desactivar todas** · **Falla aleatoria** (con semilla visible) ·
**Reiniciar vehículo** · **Modo examen**.

En modo examen el panel se sustituye por una tarjeta de caso: queja del cliente, kilometraje,
condiciones, tiempo restante y botón «iniciar diagnóstico». El panel de fallas no debe existir en el DOM
mientras el examen esté activo.

### 4.3 Columna B — tableta

- Carcasa dibujada en CSS/SVG: bisel naranja, asa, tornillos, 4 LED laterales (encendido, VCI, bus,
  alerta), etiqueta de modelo en texto.
- Barra superior de pantalla: herramienta, estado de VCI, voltaje, hora, y el modo de sesión.
- 12 mosaicos en rejilla 3×4, en este orden y con estos nombres bilingües:
  Diagnóstico inteligente (AutoVIN) · Diagnóstico local · Escaneo de sistemas (con contador de fallas) ·
  Reporte de salud · Leer DTC (con insignia de cantidad) · Borrar DTC · Datos en tiempo real ·
  Prueba activa · Información de ECU · Funciones especiales · Codificación de ECU · Historial y reportes.
- Barra inferior: Inicio · Atrás · Actualizar · Captura · Imprimir.
- Cada mosaico abre una pantalla propia; ninguna es un `alert()`. «Atrás» respeta la pila de navegación.
- La pantalla nunca hace scroll horizontal; las listas largas (DTC, PIDs, funciones) tienen su propio
  scroll con encabezado fijo.

### 4.4 Columna C — estado del vehículo

- Selector de vehículo con bandera de combustible y protocolo.
- Ficha: VIN (con etiqueta «de práctica»), combustible, kilometraje, comunicación OBD-II (activa /
  inactiva / estableciendo).
- Diagrama vectorial del auto visto en tres cuartos, con seis llamadas: motor, transmisión, ABS, BCM,
  SRS y batería. Cada llamada: nombre + estado (OK / FALLA / SIN DATOS) con icono además de color.
- Cuatro tarjetas: fallas activas (con códigos), MIL, módulos con falla, batería/CAN.
- Los valores se actualizan a 10 Hz sin reflow: usa `textContent` en nodos reservados, no re-render.

### 4.5 Tokens, temas y movimiento

- Usa **solo** `--ddk-*`: `--ddk-font-display` (Bruno Ace) para títulos, `--ddk-font-sticker`
  (Fredoka) para etiquetas, `--ddk-font-body` (Nunito) para texto; radios `--ddk-radius-md` y `pill`;
  sombras `--ddk-shadow-card`.
- Acentos de estado: verde `--ddk-success`, ámbar `--ddk-golden`, rojo `--ddk-coral`, azul informativo
  derivado del tema. El naranja de la carcasa (#F26A1B) es del **objeto**, no del tema: se declara una
  sola vez como `--esc-bezel` y no se usa en ningún otro sitio.
- Cinco paletas (`sky`, `golden`, `coral`, `aquamarine`, `purple`) y modo claro/oscuro: el módulo debe
  verse correcto en las diez combinaciones. Prohibido fijar colores hex en los componentes: siempre
  tokens (`--ddk-*` o `--esc-*`).
- Movimiento: entrada de pantallas 180 ms, escaneo con progreso real, sin `animation` infinita que
  distraiga. Respeta `prefers-reduced-motion`.
- Accesibilidad: contraste ≥ 4,5:1 en texto, ≥ 3:1 en iconos; foco visible; navegación completa por
  teclado (Tab/Shift+Tab/Enter/Escape); `aria-live="polite"` para el progreso de escaneo; etiquetas
  accesibles en las llamadas del diagrama; nada depende solo del color.

---

## 5 · Idiomas

- Interfaz: **es / en / zh** con paridad exacta de claves. Fuente de los textos:
  `src/i18n/{es,en,zh}.ts`; misma clave en los tres archivos; una prueba falla si falta o sobra.
- Idioma inicial: `localStorage["simulador_lang"]` (la clave del sitio); si no existe, `es`.
- Cambio en caliente: escucha `sim:langchange` (evento del sitio) y `storage` (otra pestaña); repinta sin
  recargar. El selector de la cabecera es el mismo componente visual del sitio.
- Contenido técnico (descripciones de DTC, procedimientos, causas, reportes): español canónico, con aviso
  `escaner_lang_notice` cuando el idioma activo no es español. Es la misma política del wiki.
- Nombres propios y siglas no se traducen (OBD-II, DTC, PID, CAN, UDS, VCI, MIL, MCU, BMS, PDU, OBC).
- Prohibido texto en español incrustado en el JSX: una prueba recorre los `.tsx` y falla ante cadenas
  literales fuera de la lista permitida (números, siglas y nombres de archivo).

---

## 6 · Arquitectura e integración con el sitio

### 6.1 Estructura

```
escaner/
├── index.html                  # entrada de desarrollo (Vite)
├── package.json                # React 19, TS 5.8, Vite 6, Vitest
├── tsconfig.json
├── vite.config.ts              # plugin de puerta + IIFE + base './'
├── ESPECIFICACION.md           # E2
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── core/                   # dominio puro, sin React
│   │   ├── state.ts  events.ts  rng.ts
│   │   ├── vehicle.ts  scanner.ts  modules.ts
│   │   ├── obd.ts  uds.ts  dtc.ts  mil.ts  freeze.ts
│   │   ├── activeTest.ts  specialFunctions.ts  coding.ts
│   │   └── scenario.ts  grade.ts  report.ts
│   ├── data/                   # datos puros
│   │   ├── dtc.catalog.ts  pids.ts  vehicles.ts
│   │   ├── faults.obd.json  faults.nev.json   # derivado del JSON del curso
│   │   └── coupling.ts  specialFunctions.ts  codings.ts
│   ├── ui/
│   │   ├── Header.tsx  PanelFaults.tsx  Scanner.tsx  VehiclePanel.tsx
│   │   ├── screens/ (12 pantallas)
│   │   ├── charts/LineChart.tsx  ScanTrace.tsx
│   │   └── a11y/ (foco, atajos, avisos)
│   ├── i18n/ es.ts en.ts zh.ts index.ts
│   └── styles/ tokens.css escaner.css print.css
├── tests/                      # Vitest
└── dist/                       # build
```

### 6.2 Build dual `file://` + HTTP

- `base: './'`; salida **IIFE** de un solo archivo `assets/escaner.bundle.js` con
  `inlineDynamicImports: true`; CSS compilado a un archivo propio (o inyectado en `<style>`).
- En `dist/index.html`: `data-site-root="../../"`, script clásico `defer` (no `type="module"`), y la
  puerta con `site/js/session-gate.js` (**externo**, compatible con CSP `script-src 'self'`), sin scripts
  inline.
- Cero `fetch` en tiempo de ejecución para los datos: se importan en build. La API es opcional y su
  ausencia no rompe nada.
- Presupuesto: bundle ≤ 900 KB gzip; datos ≤ 300 KB; primera pintura < 1,5 s en una laptop de aula; sin
  saltos de layout.
- Sin CDN, sin Google Fonts, sin telemetría de terceros.

### 6.3 Puerta y sesión

```html
<script src="../../site/js/session.js" defer></script>
<script src="../../site/js/session-gate.js" data-login-path="../../login.html" defer></script>
```

La página se oculta mientras redirige; sin sesión no se renderiza ni un mosaico. Reutiliza
`DidakSession` y el `next` saneado; no inventes otra sesión.

### 6.4 Hub

- Nuevo grupo antes de «Evaluación»: `group_diag` — «Diagnóstico y escaneo» / «Diagnostics and scanning»
  / «诊断与扫描».
- Tarjeta: icono, título «Escáner de diagnóstico OBD-II», descripción de una línea, enlace a
  `escaner/dist/index.html`.
- Claves nuevas en `site/js/site-i18n.js` en los tres idiomas: `hub_group_diag`, `hub_group_diag_desc`,
  `demo_escaner`, `demo_escaner_desc`.
- `verify-site` debe pasar de 8 a **9 páginas** con 0 problemas.

### 6.5 API opcional (modo HTTP)

- `GET /api/v1/diag/faults`, `/systems`, `/components`, `/symptoms` ya existen: úsalos si hay sesión y
  origen HTTP; si fallan, cae a los datos empaquetados sin mostrar error al alumno.
- Nuevos endpoints propuestos: `POST /api/v1/diag/sessions` (abre caso con semilla), `PATCH` para
  acciones, `POST /api/v1/diag/sessions/:uuid/submit` (resultado), `GET` para el docente.
- Reutiliza `POST /api/v1/simulations/runs` con `simCode: "escaner_obd"` y
  `runMode: "practice" | "exam"` mediante `DidakSimTracker`; sin sesión HTTP, el tracker devuelve
  `offline` y no se interrumpe la práctica.
- Validación en servidor: tipos, longitudes, listas permitidas, `scorePct` 0–100, `durationMs` acotado.
  Nada de `eval` ni de SQL concatenado.

### 6.6 Base de datos

`BDD Design/11_escaner_obd.sql`, coherente con `10_diagnostico.sql`:

- `sim_catalog`: alta de `escaner_obd`.
- `diag_dtc_catalog` (código, procedencia, sistema, monitor, gravedad, descripción, `vehiculos`).
- `diag_sessions` (uuid, usuario, semilla, vehículo, modo, inicio, fin, puntaje, estado).
- `diag_session_actions` (sesión, t, tipo, payload JSON, validez).
- `diag_dtc_events` (sesión, código, de-estado, a-estado, t).
- Claves foráneas a `diag_faults`, índices por sesión y por código, y vista de resumen para el docente.
- Migración idempotente (`IF NOT EXISTS`) y comentada; sin datos personales.

---

## 7 · Modo examen

### 7.1 Caso y formatos

- **Caso corto (4 min)**: 1–2 fallas, 6 módulos, sin prueba activa obligatoria. Es el formato de clase.
- **Caso completo (10 min)**: 2–3 fallas, 12 módulos, exige al menos una prueba activa y una medición.
- El caso se genera con semilla derivada de `usuario + intento`; el alumno ve su semilla, no su contenido.
- La queja del cliente es cualitativa («pierde potencia en subida y huele a gasolina»), como en el taller.
- Al menos un caso del banco debe ser **mudo**: falla mecánica sin DTC, para enseñar el límite del
  escáner (§39.2: «no dice si el cable está roto»).

### 7.2 Rúbrica (100 puntos)

| Dimensión | Puntos | Qué se mide |
|---|---:|---|
| Identificación de DTC y módulos | 30 | Códigos exactos y módulos correctos; reparto proporcional entre los códigos del caso, −5 por código inventado |
| Lectura de datos en vivo | 25 | Elige ≥ 2 PIDs pertinentes y explica la desviación con la referencia |
| Prueba o medición discriminante | 25 | Elige la prueba que separa hipótesis, no la más cara; justifica |
| Causa y reparación | 20 | Coincide con `causa` y `accion` del catálogo; verifica el resultado |

Penalizaciones: −5 por borrar códigos antes de leerlos; −10 por condenar un módulo sin medir su
alimentación (el error más caro, §36.6); −5 si intenta operar la alta tensión sin ejecutar el
procedimiento (el simulador lo bloquea y registra el intento). Sin puntaje negativo: el mínimo es 0 y el
tiempo no da puntos, solo derecho a terminar.

### 7.3 Anti-azar y anti-copia

- No hay respuesta en el DOM: el estado del caso vive en memoria y solo se serializa al enviar.
- Orden de módulos y de códigos barajado por semilla; dos alumnos con la misma falla ven listas distintas.
- El intento se reanuda al recargar (misma semilla), no se reinicia.
- Copiar/pegar y menú contextual bloqueados dentro del examen; cambio de pestaña se registra como
  infracción (dos infracciones cierran el intento, igual que en `eval/`).
- El cierre del intento produce un **recibo**: `ESC-<semilla base36>-<checksum>` que el docente puede
  recalcular con la semilla y las respuestas.

### 7.4 Relación con el resto de la evaluación

Este módulo mide **desempeño** (hacer el diagnóstico). El examen de conceptos de `eval/` mide
**conocimiento** (10 preguntas, 165 s, banco de 60 conceptos y 60 preguntas). No los mezcles ni dupliques
el banco: el modo examen del escáner puede citar el concepto del banco (`concepto: "cNN-N"`) para que el
docente vea qué idea falló, pero no lo convierte en trivia.

Los resultados se guardan en `localStorage` (`didaktikos.escaner.*`) y, si hay API, se envían al panel
del profesor. El docente ve: caso, semilla, línea de tiempo de acciones, PIDs consultados, pruebas
ejecutadas, respuesta final y puntaje por dimensión.

---

## 8 · Reportes

- Vista de reporte dentro del módulo y **versión imprimible** (`@media print`, A4, sin cromo).
- Contenido: datos del vehículo, VIN de práctica, fecha, kilometraje, semilla, módulos escaneados, tabla
  de DTC con estado y procedencia, cuadro congelado contra valores actuales, pruebas activas con
  veredicto, conclusión del alumno y resultado de la verificación.
- Si el alumno borró códigos sin reparar, el reporte lo dice con todas sus letras: «códigos borrados; la
  falla persiste».
- PDF por impresión del navegador (sin librerías externas); nombre de archivo
  `reporte-<vin>-<semilla>.pdf`.
- El reporte cita la fuente de cada dato no genérico (`[F#·s##]`) y declara los datos de práctica.

---

## 9 · Criterios de aceptación

Cada fila es una puerta. Si una falla, la entrega no está terminada.

| # | Criterio | Comprobación |
|---:|---|---|
| 1 | Compila sin errores de tipos | `npx tsc --noEmit` en `escaner/` |
| 2 | Pruebas de dominio en verde | `npx vitest run` (≥ 40 casos) |
| 3 | Cobertura del núcleo ≥ 80 % | `npx vitest run --coverage` sobre `src/core` |
| 4 | Build IIFE reproducible | `npm run build` y revisar un solo `assets/escaner.bundle.js` |
| 5 | Abre por `file://` sin red | abrir `dist/index.html` con el servidor apagado; consola limpia |
| 6 | Abre por HTTP y respeta la puerta | sin sesión redirige a `login.html`; con sesión entra |
| 7 | Hub con tarjeta nueva | `verify-site` reporta 9 páginas y 0 problemas |
| 8 | i18n con paridad | `verify-site` sin claves faltantes en es/en/zh |
| 9 | Navegador completo | `node tools/browser-test.mjs <url>` en verde, con bloque `escaner:` nuevo |
| 10 | Falla → PIDs coherentes | checklist manual: 12 fallas, dos PIDs cada una |
| 11 | DTC correcto por falla | tabla falla→DTC del catálogo verificada una por una |
| 12 | Escaneo identifica módulos | los módulos con falla aparecen `FAULT` y los sanos `OK` |
| 13 | Clear DTC no repara | con falla activa, el código pasa a permanente y reaparece |
| 14 | MIL con histéresis | apagada → pendiente → confirmada → apagada tras 3 ciclos |
| 15 | Freeze frame real | captura en la confirmación; comparador funciona |
| 16 | Prueba activa responde al estado | con falla: sin respuesta; sin falla: respuesta esperada |
| 17 | Gráficas dinámicas | 60 s de historia, sin caídas de fps perceptibles |
| 18 | 12 pantallas del escáner | todas abren, todas vuelven, ninguna es `alert()` |
| 19 | Modo examen opaco | buscar el código de la falla en DOM y `localStorage`: no aparece |
| 20 | Rúbrica determinista | misma semilla y mismas respuestas → mismo puntaje |
| 21 | Reporte imprimible | A4 sin recortes; incluye semilla y procedencia |
| 22 | Cinco temas y claro/oscuro | revisión visual de 10 combinaciones, contraste ≥ 4,5:1 |
| 23 | Accesibilidad | recorrido completo con teclado; `aria-live` en escaneo; sin dependencia del color |
| 24 | Sin marca ajena | no hay logotipo ni fotografía de LAUNCH; aviso de no afiliación visible |

Comandos de cierre:

```bash
cd /var/www/didaktikos/escaner && npx tsc --noEmit && npx vitest run && npm run build
cd .. && node tools/verify-site.mjs
node tools/browser-test.mjs http://127.0.0.1:8123/
node tools/browser-test.mjs file:///var/www/didaktikos/hub.html
```

---

## 10 · Fases y puertas

| Fase | Alcance | Puerta para avanzar |
|---|---|---|
| F0 | Lectura, matriz de trazabilidad, catálogo DTC, modelo de datos, esqueleto del build | Revisión del documento; datos validados con un script |
| F1 | Maqueta de las tres columnas, vehículo, panel de fallas, escaneo, leer/borrar DTC | Criterios 1–12 |
| F2 | Datos en vivo, gráficas, cuadro congelado, MIL | Criterios 13–17 |
| F3 | Pruebas activas, funciones especiales, codificación, universo NEV | Criterios 16 y 18 |
| F4 | Modo examen, rúbrica, recibo, reporte, API y BD | Criterios 19–21 |
| F5 | Temas, accesibilidad, impresión, capturas, documentación y conocimiento acumulado | Criterios 22–24 + §12 |

MVP obligatorio antes de ampliar: motor, transmisión y ABS. Después el resto, sin romper lo que ya pasa.

---

## 11 · Lo que NO debes hacer

1. No copies logotipos, fotografías ni *trade dress* de LAUNCH; no afirmes afiliación, patrocinio ni
   certificación. El nombre del equipo se usa solo para describir la simulación.
2. No uses VIN, placas ni datos de vehículos reales identificables; todo es de práctica y así se declara.
3. No inventes DTC, umbrales ni PIDs: si no hay norma o cita, va marcado como ejemplo y se justifica.
4. No uses `Math.random()` para los valores del vehículo: el modelo es determinista y con semilla.
5. No prometas que borrar códigos repara; el simulador debe demostrar lo contrario.
6. No añadas backend obligatorio, CDN, fuentes externas ni telemetría de terceros.
7. No publiques en la landing ni en el hub información de servidores, rutas del sistema, dominios,
   credenciales o configuración de despliegue.
8. No modifiques `web/js/simulator.js`, `battery_*`, `autonomy.js`, `eprix/`, `eval/` ni `api/` para
   integrar la navegación: el motor se conserva y el módulo se enlaza.
9. No uses `eval`, `new Function`, `innerHTML` con datos del usuario ni claves fuera de
   `didaktikos.escaner.*`.
10. No dejes texto de interfaz solo en español ni literales incrustados en el JSX.
11. No bloquees la interfaz con animaciones: el escaneo informa, no entretiene.
12. No entregues sin las capturas nuevas en `docs/capturas/escaner-*.png`.

---

## 12 · Actualización del conocimiento acumulado (obligatoria)

En `Conocimiento acumulado/Conocimiento_acumulado.md`:

1. **§1.3 · Registro de fuentes**: añade
   - **F89** = `assets/escaner/interfaz-escaner.webp` (maqueta de interfaz del módulo).
   - **F90** = normas de referencia del diagnóstico a bordo: ISO 15031-5/SAE J1979, SAE J2012,
     ISO 15765-4 e ISO 14229-1 (fuente normativa, no corpus).
   Actualiza la cabecera de la lista de fuentes.
2. **Nueva sección §42 · Escáner de diagnóstico OBD-II y UDS (F89 · F90)** con: arquitectura del módulo,
   modelo de datos, catálogo DTC por procedencia, acoplamiento falla→PID, ciclo de vida del DTC y MIL,
   rúbrica del modo examen, límites (lo que el simulador no puede afirmar) y verificación.
3. **§Anexo C** (correspondencia con grafos): añade la fila de §42.
4. **`Conocimiento_acumulado_grafos.md`**: nuevo clúster «diagnóstico a bordo» con nodos (escáner, VCI,
   OBD-II, UDS, DTC, MIL, freeze frame, prueba activa) y aristas hacia CAN (§27), fallas (§40–41) y
   plataforma (§21).
5. **§41**: nota de continuidad que explique que el catálogo OBD de práctica es **genérico** y que la
   base AMEF sigue siendo la fuente del universo NEV (no se duplica).
6. Documentos del sitio: `CHANGELOG.md`, `MAPA_DEL_SITIO.md` (árbol + rutas), `INTEGRATION.md` §3 (el
   módulo como ejemplo de demo autónoma), `docs/` con capturas y, si aplica, `README_AUTH.md` (sin
   revelar configuración de servidor).

Reglas de estilo del conocimiento: citas `[F#·s##]`, confianza A/B/C, tablas con columna de fuente, sin
adjetivos de marketing.

---

## 13 · Verificación final (checklist ejecutable)

```bash
# 1 · Tipos y pruebas del módulo
cd /var/www/didaktikos/escaner
npx tsc --noEmit
npx vitest run
npm run build

# 2 · Sitio
cd ..
node tools/verify-site.mjs          # 9 páginas, 0 problemas, i18n es/en/zh

# 3 · Navegador (HTTP y file://)
node tools/browser-test.mjs http://127.0.0.1:8123/
node tools/browser-test.mjs file:///var/www/didaktikos/hub.html
```

Después, a mano:
- [ ] Abrir el hub, entrar a la tarjeta y comprobar que sin sesión redirige al login.
- [ ] Activar P0115 y ver ECT anómalo, MIL y DTC tras dos ciclos.
- [ ] Desactivar la falla: el DTC sigue; borrar: pasa a permanente; repetir: reaparece.
- [ ] Escanear: módulos con falla en `FAULT`, sanos en `OK`, uno `SIN COMUNICACIÓN` cuando corresponda.
- [ ] Ejecutar una prueba activa con y sin falla.
- [ ] Cambiar idioma en caliente y recargar: se conserva.
- [ ] Recorrer las 5 paletas y el modo oscuro.
- [ ] Iniciar un caso de examen, buscar el DTC en el DOM: no debe aparecer.
- [ ] Imprimir el reporte y revisar que no se corta.
- [ ] Abrir con el servidor apagado (`file://`): funciona.

Entrega final: módulo integrado, documentación, datos trazables, pruebas verdes y conocimiento acumulado
actualizado. Sin eso, es un prototipo.
````

---

## Nota sobre el alcance

Este prompt es deliberadamente más exigente que el PDF en tres puntos que cuestan trabajo pero cambian el
resultado: **protocolo real** (modos, PIDs, UDS), **datos con procedencia** (genérico / ejemplo / cita) y
**puertas verificables** (24 criterios con comando). Lo que se recorta es lo que no enseña: las 14
funciones especiales se conservan como *explicación guiada* —no como simulación profunda de cada
fabricante— y el inmovilizador queda como demostración ficticia, tal como el PDF ya pedía.

La sección de plataforma del PDF (§15, tecnologías) se traduce aquí en un requisito de build estático y
offline; **no** se añade información de servidores, rutas del sistema, dominios, credenciales ni
configuración de despliegue en la landing, en el hub, en la documentación pública ni en el propio módulo,
conforme a la regla vigente del proyecto.
