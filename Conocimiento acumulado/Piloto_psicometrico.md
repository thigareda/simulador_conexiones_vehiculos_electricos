# Piloto psicométrico del banco de reactivos · propuesta

**Objeto:** medir el comportamiento real de los 217 reactivos del banco v2 antes de usarlo como
evaluación calificada o como banco público del simulador.

**Punto de partida:** 217 reactivos · 42 módulos · 5 tipos (132 de opción múltiple, 45 negativas,
20 de zona caliente, 10 de relación de columnas, 10 de ramificación) · 10 opciones con 3 correctas ·
puntuación +1 por acierto, −0.5 por error, mínimo 0 · 123 con imagen.

---

## 1 · Qué se quiere saber

| Pregunta | Indicador |
|---|---|
| ¿Cada reactivo mide lo que dice medir? | dificultad `p`, discriminación `r bis` |
| ¿El banco es consistente? | alfa de Cronbach y error estándar de medida |
| ¿Los distractores funcionan? | frecuencia de elección por opción |
| ¿Los tipos nuevos se comportan como se espera? | comparación de `p` y `r bis` por tipo |
| ¿Hay reactivos sesgados? | funcionamiento diferencial (DIF) por sexo y por carrera |
| ¿Cuánto tarda? | tiempo por reactivo y por bloque |
| ¿Se puede copiar? | tasa de acierto en reactivos negativos y en pares espejo |

---

## 2 · Diseño

**Población:** estudiantes del Seminario de Electromovilidad del ITZ (dos grupos, 2026) y, como muestra
de contraste, egresados o técnicos del diplomado. Se excluye a quien ya contestó el banco.

**Tamaño:** el banco completo no cabe en una sesión (217 × 1,5 min ≈ 5,5 h). Se usa **muestreo matricial
con cinco formas**, ya generadas en `_work/piloto/formas.json`:

| Forma | Reactivos | Anclas | Duración |
|---|---:|---:|---:|
| A | 60 | 20 | 75 min |
| B | 60 | 20 | 75 min |
| C | 59 | 20 | 75 min |
| D | 59 | 20 | 75 min |
| E | 59 | 20 | 75 min |

- **20 reactivos ancla** comunes a las cinco formas permiten poner las puntuaciones en la misma escala.
- El reparto por tipo quedó equilibrado: 42–43 de opción múltiple, 9 negativas, 4 de zona caliente,
  2 de columnas y 2 de ramificación por forma.
- Entre las cinco formas se cubren **los 217 reactivos**: cada uno se aplica una sola vez, salvo las anclas.
- Con **40 alumnos por forma** (200 aplicaciones) cada reactivo recibe ~40 respuestas.
- El orden de reactivos ya está aleatorizado en `formas.json` y las opciones vienen barajadas del banco.
- Si solo se consiguen tres grupos, se aplican A, B y C primero y D/E en una segunda ola; las anclas
  mantienen la comparabilidad.

**Condiciones:** aplicación en línea (el propio sitio), sin material de apoyo, 75 minutos, intento único.
Consentimiento informado y datos anonimizados con un folio.

**Criterio de exclusión de la muestra:** menos de 20 minutos de trabajo o más del 20 % de reactivos sin
responder.

---

## 3 · Variables que se registran

| Variable | Uso |
|---|---|
| folio, forma, orden de reactivos y opciones | control de posición y de copia |
| respuesta por opción | análisis de distractores |
| tiempo por reactivo | detectar reactivos demasiado largos o ambiguos |
| aciertos, errores y omitidas | puntuación |
| tipo de reactivo y módulo | comparación por tipo y por tema |
| autoevaluación de seguridad (1–3) | calibración del estudiante |
| sexo, carrera, semestre | DIF (solo agregado) |

---

## 4 · Análisis

1. **Dificultad:** `p = aciertos / aplicaciones` (para los 3 aciertos por reactivo: proporción de
   aciertos sobre el total de marcas correctas posibles).
2. **Discriminación:** correlación punto-biserial reactivo–total (`r bis`) y `D` de Kelley (27 % superior
   menos 27 % inferior).
3. **Consistencia:** alfa de Cronbach por forma y global; error estándar de medida.
4. **Distractores:** porcentaje de elección de cada una de las 7 opciones falsas. Un distractor que nadie
   elige es un distractor muerto.
5. **Por tipo:** medias de `p` y `r bis` para múltiple, negativa, zona caliente, columnas y ramificación.
6. **DIF:** método Mantel-Haenszel por sexo y por carrera; se revisan los reactivos con DIF moderado.
7. **Tiempo:** media y desviación por reactivo; los que superan 2,5 min se revisan.
8. **Copia:** comparación de aciertos en reactivos negativos frente a positivos del mismo módulo.

**Herramienta:** [`_work/piloto/analizar_piloto.py`](../_work/piloto/analizar_piloto.py) lee el CSV de respuestas
y produce `reactivos.csv` (p, rbis, D, tiempo y veredicto) e `informe_piloto.md` (alfa por forma, tipos y
reactivos a revisar). Ya se probó con 11 880 respuestas sintéticas: alfa ≈ 0.92 y 217 reactivos analizados.

---

## 5 · Criterios de decisión

| Resultado | Decisión |
|---|---|
| `p < 0.20` y `r bis < 0.15` | reactivo demasiado difícil o mal redactado: reescribir o retirar |
| `p > 0.95` | techo: convertir en ejemplo o retirar |
| `r bis < 0.20` | no discrimina: revisar enunciado, opciones y fuente |
| `r bis < 0` | clave probablemente errónea: revisión obligatoria |
| distractor con < 5 % de elección | sustituir la opción |
| DIF moderado o alto | revisar redacción y contexto cultural |
| tiempo > 2,5 min | acortar o dividir |

**Metas:** alfa ≥ 0.80 por forma · 80 % de reactivos con `p` entre 0.30 y 0.85 · 80 % con `r bis` ≥ 0.20 ·
0 reactivos con `r bis` negativo.

---

## 6 · Calendario

| Semana | Actividad |
|---|---|
| 1 | revisar formas (ya generadas), folios, consentimiento y plataforma; prueba con 5 personas |
| 2 | aplicación de A y B |
| 3 | aplicación de C, D y E (o D/E en segunda ola) |
| 4 | análisis con `analizar_piloto.py`, informe y versión 2.1 del banco |

---

## 7 · Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Muestra pequeña (n < 90) | usar las tres formas con anclas y reportar intervalos, no solo puntos |
| Exposición previa al material | excluir a quienes ya vieron el banco; registrar la exposición |
| Fatiga en 75 min | dos pausas de 5 min y reactivos cortos |
| Copia entre compañeros | orden aleatorio, formas distintas y reactivos negativos |
| Reactivos con imagen mal cargada | prueba de carga previa y registro de errores de red |
| Sesgo por carrera | DIF y reporte separado por grupo |

---

## 8 · Entregables

1. Matriz de respuestas anonimizada (CSV) y libro de códigos.
2. Tabla de reactivos con `p`, `r bis`, `D`, tiempo y veredicto.
3. Informe técnico con alfa, SEM y comparación por tipo.
4. Lista de reactivos reescritos o retirados y la **versión 2.1** del banco.
5. Memoria de aplicación (fechas, grupos, incidencias).

---

## 9 · Costo estimado

| Rubro | Horas |
|---|---:|
| Preparación y prueba piloto | 8 |
| Aplicación (5 sesiones) | 10 |
| Análisis con el script | 6 |
| Informe y ajuste del banco | 8 |
| **Total** | **32 h** |

No requiere software de pago: Python con `pandas` y el propio sitio del simulador.
