# AMEF · Análisis de Modo y Efecto de Falla

**Qué es.** El AMEF (en inglés **FMEA**, *Failure Mode and Effects Analysis*) es un método sistemático
para **anticipar** cómo puede fallar un producto, un componente o un proceso, valorar la gravedad del
efecto, la probabilidad de la causa y la facilidad de detección, y **priorizar acciones**. No es un
registro de fallas ocurridas: es un ejercicio de prevención.

**Normas de referencia.** IEC 60812 (análisis de modos de falla y sus efectos) y el manual
**AIAG-VDA FMEA (2019)**, que es el que usa la industria automotriz. Hay dos variantes:

| Variante | Objeto | Pregunta |
|---|---|---|
| **DFMEA** | diseño del producto | ¿cómo puede fallar este componente tal como está diseñado? |
| **PFMEA** | proceso de fabricación o de servicio | ¿cómo puede fallar este proceso y dejar pasar un defecto? |

En este proyecto se usa como **DFMEA de diagnóstico**: describe el componente, su modo de falla y cómo
se detecta y repara en el taller.

---

## El formato, columna por columna

| Columna | Qué se escribe | Ejemplo del banco |
|---|---|---|
| Ítem / función | componente y para qué sirve | `CMP-CONTACTOR` · abrir y cerrar el bus |
| Modo de falla | cómo deja de cumplir su función | contactor pegado |
| Efecto | consecuencia para el vehículo o el usuario | queda tensión en el bus después de apagar |
| **S** (severidad) | 1–10, gravedad del efecto | 10 |
| Causa | por qué ocurre | arco de cierre con carga |
| **O** (ocurrencia) | 1–10, probabilidad de la causa | 3 |
| Controles de prevención | qué evita la causa | no cerrar con carga; probar la precarga |
| Controles de detección | qué la detecta | medición de ausencia de tensión |
| **D** (detección) | 1–10, facilidad de detección | 5 |
| **RPN** | `S × O × D` | 150 |
| **AP** | prioridad de acción: H / M / L | H |
| Acción recomendada | qué se hace y quién | medir siempre antes de intervenir |
| Resultado | S/O/D/RPN después de la acción | — |

### Escalas (anclas que usa este banco)

**Severidad (S)**

| Valor | Criterio |
|---|---|
| 9–10 | compromete la seguridad: incendio, descarga, pérdida de frenado, tensión residual |
| 7–8 | inmoviliza el vehículo o bloquea la alta tensión |
| 5–6 | degrada: menos autonomía, menos potencia, aviso en el tablero |
| 1–4 | solo genera un aviso o una molestia menor |

**Ocurrencia (O)**

| Valor | Criterio |
|---|---|
| 7–10 | la fuente la describe como frecuente o es el modo normal de envejecimiento |
| 4–6 | aparece en condiciones habituales (humedad, clima, uso intensivo) |
| 1–3 | requiere un abuso o una combinación poco probable |

**Detección (D)**

| Valor | Criterio |
|---|---|
| 1–3 | lo detecta el propio sistema (BMS, DTC) o se ve a simple vista |
| 4–6 | requiere escáner o una prueba con instrumento |
| 7–9 | exige un procedimiento específico y experiencia |
| 10 | no se detecta hasta que ocurre el fallo |

---

## RPN y AP: dos formas de priorizar

**RPN** = `S × O × D`, de 1 a 1 000. Es la fórmula clásica, pero tiene un defecto conocido: un ítem con
S=10, O=1 y D=1 da RPN 10 y parece inocuo, cuando en realidad una severidad de 10 **nunca** debe
quedar sin acción.

**AP (Action Priority)** es la propuesta de AIAG-VDA: con las tablas de S, O y D se obtiene **H, M o L**.
No es un número, es una decisión.

**Regla de este proyecto** (más conservadora que el RPN puro):

```
S ≥ 9  →  AP H (acción obligatoria)
S ≥ 7 y O ≥ 6  →  AP H
RPN > 200  →  AP H
RPN > 100 o S ≥ 7  →  AP M (acción recomendada)
resto  →  AP L
```

---

## Los siete pasos (AIAG-VDA, resumidos)

1. **Planificar**: qué sistema se analiza y con qué alcance.
2. **Analizar la estructura**: sistema → subsistema → componente.
3. **Analizar la función**: qué debe hacer cada componente.
4. **Analizar la falla**: modo, efecto y causa.
5. **Analizar el riesgo**: S, O, D, RPN y AP.
6. **Optimizar**: acción, responsable y fecha; recalcular el riesgo.
7. **Documentar**: el resultado se comunica y se conserva.

---

## Errores frecuentes al hacer un AMEF

1. **Confundir el modo con el síntoma.** «El coche no arranca» es un síntoma; «contactor pegado» es el
   modo de falla.
2. **Poner siempre S=5.** Si todo es medio, nada se prioriza.
3. **Inventar la ocurrencia.** Sin frecuencias documentadas, O es juicio experto y debe declararse
   (`ocurrencia_supuesta: true`).
4. **Confundir detección con prevención.** La detección no evita la falla: solo la encuentra antes.
5. **Cerrar el AMEF sin acciones.** Un AMEF sin acciones es una lista, no un análisis.
6. **Usar solo el RPN.** Un RPN bajo con S=10 sigue siendo crítico.

---

## Cómo se aplica en este banco

Cada registro de `fallas_y_soluciones.json` lleva un bloque `amef` con `S`, `O`, `D`, `rpn`, `ap` y las
tres justificaciones (`porque_s`, `porque_o`, `porque_d`). El campo `codigo_dtc` queda en `null` cuando
la fuente no da un código, y `confianza` distingue el dato explícito (`A`) de la inferencia (`B`) y de
la interpretación (`C`).

**Estadística del banco actual:** 114 fallas · RPN medio **84** · **16 con AP H**, **56 con AP M** y **42 con AP L** · severidad media 6,8 · ocurrencia media 3,9 · detección media 3,3 · 62 fallas con confianza A, 44 con B y 8 con C · 11 con código DTC y 68 con ocurrencia estimada por el experto.