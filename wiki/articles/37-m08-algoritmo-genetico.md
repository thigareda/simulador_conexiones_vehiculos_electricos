# 37 · M08 · Algoritmo genético: buscar sin saber

> **Resumen didáctico.** Optimiza los 72 pesos sinápticos con un algoritmo genético y un descenso por gradiente, usando una semilla reproducible.


## 1 · Pregunta de ingeniería

> Si no existe una fórmula para deducir qué sinapsis producen una marcha estable, ¿cómo se encuentra una?

Se **explora** el espacio de configuraciones y se seleccionan las que mejor cumplen el objetivo. Esa es la
idea de un algoritmo genético: no se calcula la solución, se evoluciona `[F107·s03]`.

## 2 · Para qué te sirve

- **Sistemas:** es un algoritmo de búsqueda con población, evaluación, selección, cruza y mutación; se
  puede implementar, medir y reproducir con una semilla.
- **Electromecánica:** es una forma de ajustar parámetros de un controlador cuando el modelo es no lineal y
  hay varios objetivos en conflicto (equilibrio, frecuencia, suavidad).
- **Ambas:** aprenderás a distinguir «una solución» de «la mejor solución conocida» y a valorar los límites
  de una optimización.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Explicar por qué el espacio de búsqueda es enorme.
2. Identificar cromosoma, población, aptitud, selección, cruza y mutación.
3. Calcular una aptitud de 132 puntos con la fórmula de la tesis.
4. Explicar por qué el GA cae en mínimos locales.
5. Comparar el GA de la tesis con el del simulador actual.
6. Interpretar una curva de convergencia y un error MSE.

## 4 · Ideas clave

### 4.1 ¿Por qué no hay una fórmula?

Con 6 células, 2 axones y pesos en `[−1, 1]` en pasos de 0.2, hay millones de combinaciones. La red es no
lineal y el objetivo (que el robot no caiga) no se puede escribir como una ecuación que se despeje
`[F107·s02]`. El GA es una estrategia de búsqueda, no una demostración de optimalidad `[F107·s03]`.

### 4.2 El ciclo

![Ciclo genético](../site/media/wiki/hexapodo/ga_bucle.png)

1. **Población:** conjunto de cromosomas; cada cromosoma es una matriz T.
2. **Evaluación:** se simula cada cromosoma y se calcula su aptitud.
3. **Selección:** se eligen los mejores (torneo, elitismo).
4. **Cruza:** se combinan dos cromosomas.
5. **Mutación:** se alteran algunos pesos.
6. **Siguiente generación:** se repite.

La evaluación es el paso más costoso: cada cromosoma requiere simular 6 neuronas durante 110 pasos
`[F107·s03]`.

### 4.3 La aptitud de la tesis

| Componente | Puntos |
|---|---:|
| La señal es un patrón (se repite) | 10 |
| Cada salida con frecuencia individual adecuada | 12 (1 por cada `Yij`) |
| Cada muestra que mantiene el equilibrio | 110 (1 por muestra) |
| **Máximo** | **132** |

La detección de patrón se hace con un autómata finito sobre una cadena de posiciones; el equilibrio se
evalúa con la regla de los tres apoyos; la frecuencia se evalúa contando cruces por cero
`[F107·s03]`.

### 4.4 El GA del simulador

El simulador actual no usa la aptitud de 132. Usa un costo continuo `[F109·s01]`:

```text
costo = MSE(onda umbralizada, patrón objetivo) + 0.001·ΣT²
```

- **GA:** 160 individuos, 350 generaciones, elitismo 5 %, torneo k = 3, cruza aritmética con ruido
  gaussiano, mutación gaussiana, semilla 42.
- **GD:** 40 iteraciones, diferencias finitas ε = 0.05, lr = 0.03.
- **Convergencia (marcha normal, semilla 42):** 48.2 % → 4.1 % con GA; 36.4 % con GD.
- **Una falla:** 63.6 % → 3.3 % con GA; 45.6 % con GD.
- **Dos fallas:** 35.7 % → 7.3 % con GA; 23.9 % con GD.

![Convergencia y error por preset](../site/media/wiki/hexapodo/simulador_optimizacion.png)

### 4.5 Mínimos locales

El GA puede estancarse en una solución regular. La tesis lo observó y probó aumentar la probabilidad de
mutación y cruza; como trabajo futuro propuso usar 1 000 individuos en 4 comunidades `[F107·s03]`. En el
simulador, la semilla fija permite comparar corridas, pero no garantiza que una corrida sea la mejor
posible. Una buena práctica es probar varias semillas y comparar `[F109·s01]`.

### 4.6 El costo no lo es todo

Un patrón con buen MSE puede ser:

- demasiado rápido (riesgo de daño mecánico);
- poco suave (movimiento brusco);
- sensible a la fricción;
- inválido si las patas se traslapan `[F107·s03]`.

La evaluación debe incluir restricciones mecánicas que el simulador no modela. La tesis reconoce que el
traslape no se consideró en el GA `[F107·s03]`.

## 5 · Ejemplo trabajado

**Situación.** Un cromosoma produce un patrón que se repite, con 12 salidas a frecuencia adecuada y 90
muestras estables de 110. ¿Cuál es su aptitud?

**Cálculo.** `10 + 12 + 90 = 112`. Es un patrón aceptable, pero pierde 20 puntos de equilibrio respecto del
máximo. Si la regla de equilibrio exige 110/110, ese cromosoma pierde 20 de 132.

**Pregunta.** ¿Qué es más grave: fallar en 20 muestras de equilibrio o fallar en 2 salidas de frecuencia?
La respuesta depende del riesgo. El GA suma puntos, pero el diseñador debe decidir si un patrón con
inestabilidad breve puede aceptarse. La tesis reporta patrones con 112 y 106 puntos que pierden estabilidad
por instantes `[F107·s03] [F108·s04]`.

## 6 · Práctica guiada

**Objetivo:** comparar GA y GD, y comprobar la sensibilidad a la semilla.

1. Abre el simulador y carga **Marcha Normal**.
2. Anota el error inicial y la coincidencia.
3. Optimiza con GA. Anota generación, MSE y coincidencia.
4. Reinicia el preset. Optimiza con GD. Anota iteraciones, MSE y coincidencia.
5. Cambia la semilla a 7 y repite GA. ¿El resultado mejora o empeora?
6. Prueba con **Dos Fallas**. ¿El GA converge a un error más alto? ¿Tiene sentido?
7. Escribe una conclusión: ¿cuándo usarías GA y cuándo GD?

**Producto:** una tabla comparativa con GA/GD para los tres presets y dos semillas.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Decir que el GA encuentra «la» solución óptima | Encuentra una buena solución; no hay garantía de globalidad. |
| Evaluar solo el MSE | Hay que considerar equilibrio, suavidad, velocidad y daño mecánico. |
| Cambiar la semilla y comparar sin anotar | Para comparar, mantén constantes los demás parámetros. |
| Ignorar los mínimos locales | Prueba reinicios, más diversidad o más población. |
| Confundir aptitud con error | En la tesis, más puntos es mejor; en el simulador, menos costo es mejor. |
| Olvidar las restricciones mecánicas | Un patrón con buen MSE puede ser inviable o peligroso. |

## 8 · Autoevaluación

1. ¿Por qué no se puede calcular directamente la T óptima?
2. ¿Qué es un cromosoma en este problema?
3. ¿Cómo se calcula la aptitud máxima de la tesis?
4. ¿Por qué el GA cae en mínimos locales?
5. ¿Qué diferencia hay entre la aptitud de la tesis y el costo del simulador?
6. ¿Por qué un MSE bajo no es suficiente?
7. ¿Qué ventaja tiene fijar una semilla?

**Respuestas.** 1) Porque la red es no lineal y el objetivo no tiene una forma cerrada; hay millones de
combinaciones. 2) Una matriz T de 6 × 12. 3) 10 (patrón) + 12 (frecuencia) + 110 (equilibrio) = 132.
4) Porque la población pierde diversidad y puede quedar atrapada en una región buena pero no global.
5. La tesis suma puntos; el simulador minimiza un costo continuo. 6) Porque falta considerar equilibrio,
suavidad, velocidad y restricciones mecánicas. 7. Permite reproducir y comparar corridas.

## 9 · Para profundizar

- F107, sección 3.3.
- F108, secciones 3 y 4.
- F109, `src/services/geneticOptimizer.js` y `gradientOptimizer.js`.
- F116, sección 3.2, para el estado del arte de optimización y aprendizaje.
