# 40 · M11 · Laboratorio con el simulador CNN

> **Resumen didáctico.** Practica con el simulador CNN: presets, edición del patrón, optimización, exportación JSON/PNG y comparación de marchas.


## 1 · Pregunta de ingeniería

> ¿Cómo se diseña un experimento reproducible para comparar dos marchas y dos optimizadores?

El simulador CNN es una herramienta de laboratorio: permite cargar un patrón, editarlo, simular las seis
neuronas, optimizar los 72 pesos y comparar el resultado con el objetivo `[F109·s01]`. El reto es
usarlo como se usa un osciloscopio: con un protocolo, una hipótesis y un registro.

## 2 · Para qué te sirve

- **Sistemas:** practicarás con una aplicación web sin servidor, exportarás JSON/PNG y verificarás que los
  resultados son deterministas con la misma semilla.
- **Electromecánica:** entenderás qué es lo que el simulador **no** modela: fricción, terreno, holguras,
  saturación del servo, caída de la batería.
- **Ambas:** aprenderás a documentar un experimento y a distinguir una coincidencia estadística de una
  conclusión de ingeniería.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Describir la interfaz del simulador y sus tres paneles.
2. Cargar y editar un patrón de marcha.
3. Optimizar T con GA y con GD.
4. Interpretar MSE, coincidencia y curva de convergencia.
5. Exportar e importar una configuración.
6. Reconocer los límites del simulador.

## 4 · Ideas clave

### 4.1 Qué hace y qué no hace

| Hace | No hace |
|---|---|
| Simula 6 neuronas CNN con 2 estados y 2 salidas | No simula la mecánica completa del robot |
| Edita el patrón de 6 × 110 celdas | No mide corriente real |
| Optimiza T con GA o GD | No detecta fallas automáticamente |
| Exporta/importa JSON y PNG | No garantiza que la marcha funcione en el robot físico |
| Reproduce resultados con semilla | No modela terreno, fricción ni holguras |

![Interfaz del simulador](../site/media/wiki/hexapodo/simulador_pantalla.png)

### 4.2 Los tres paneles

1. **Izquierdo:** ecuaciones, parámetros y controles de simulación.
2. **Central:** editor de patrón y ondas por pata.
3. **Derecho:** optimización, métricas y matriz T `[F109·s01]`.

El editor tiene 6 filas (L1–R3) y N columnas (110 por omisión). Cada celda es AIRE (negro) o PISO
(blanco). La onda `y1(t)` se dibuja dentro de la fila de su pata; las discrepancias se marcan en color
`[F109·s01]`.

### 4.3 Los presets

- **Normal:** marcha base.
- **Una falla (R3):** R3 con barra continua; L2 y R1 compensan con pasos más largos.
- **Dos fallas (L1 y R2):** L1 y R2 con barra continua; las cuatro patas sanas tienen pasos cortos
  `[F109·s01]`.

### 4.4 Los optimizadores

- **GA:** 160 individuos × 350 generaciones, semilla 42. Explora; converge a un error bajo.
- **GD:** 40 iteraciones, diferencias finitas. Es más rápido, pero parte de la T actual y puede quedar en
  un mínimo local `[F109·s01]`.

Con semilla 42, los resultados son `[F109·s01]`:

| Preset | Inicial | GA | GD |
|---|---:|---:|---:|
| Normal | 48.2 % | 4.1 % | 36.4 % |
| Una falla | 63.6 % | 3.3 % | 45.6 % |
| Dos fallas | 35.7 % | 7.3 % | 23.9 % |

![Optimización y error](../site/media/wiki/hexapodo/simulador_optimizacion.png)

### 4.5 Reproducibilidad

La semilla fija hace que el GA y el GD den el mismo resultado si se parte del mismo estado. Eso es una
propiedad valiosa para un laboratorio: permite comparar. Pero también puede ocultar la variabilidad: un
solo resultado no es una distribución. Un buen protocolo prueba varias semillas y reporta la media y la
dispersión `[F109·s01]`.

## 5 · Ejemplo trabajado

**Situación.** El simulador reporta MSE = 0.041 (4.1 %) y coincidencia = 95.9 %. ¿Qué significa?

**Interpretación.** El MSE es el promedio del error cuadrático entre la onda umbralizada y el patrón
objetivo. Un MSE de 0.041 corresponde a una coincidencia de ~95.9 %. No significa que el robot camine
perfectamente: significa que, en el modelo, la onda reproduce el patrón con un 4.1 % de celdas
discrepantes. Faltan la mecánica, el terreno, la fricción y la saturación real del servo.

**Pregunta.** ¿Es mejor un MSE de 4.1 % con un patrón suave o un MSE de 3.0 % con un patrón que golpea las
patas? La respuesta exige mirar la forma de onda y las restricciones mecánicas, no solo el número.

## 6 · Práctica guiada

**Objetivo:** ejecutar seis experimentos reproducibles.

1. Carga **Marcha Normal**. Anota MSE inicial y coincidencia.
2. Optimiza con GA. Anota generación, MSE y coincidencia. Exporta la gráfica PNG.
3. Reinicia y optimiza con GD. Anota iteraciones, MSE y coincidencia.
4. Cambia la semilla a 7 y repite GA. Anota si el MSE mejora o empeora.
5. Carga **Una Falla (R3)**. Edita una celda de L2 y re-optimiza. ¿El optimizador recupera el patrón?
6. Carga **Dos Fallas (L1 y R2)**. Observa la fila de falla y el periodo. ¿Qué le pasa al error?
7. Exporta la configuración JSON y ábrela con un editor de texto. ¿Qué campos contiene?

**Tabla de registro:**

| Experimento | Preset | Método | Semilla | MSE | Coincidencia | Observación |
|---|---|---:|---:|---:|---:|---|
| 1 | Normal | — | 42 | ___ | ___ | ___ |
| 2 | Normal | GA | 42 | ___ | ___ | ___ |
| 3 | Normal | GD | 42 | ___ | ___ | ___ |
| 4 | Normal | GA | 7 | ___ | ___ | ___ |
| 5 | Una falla | GA | 42 | ___ | ___ | ___ |
| 6 | Dos fallas | GA | 42 | ___ | ___ | ___ |

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Creer que MSE = 0 significa robot perfecto | Es solo el modelo; falta la mecánica. |
| Comparar corridas con semillas distintas | Para comparar, usa la misma semilla o reporta la variabilidad. |
| Cambiar la T a mano y no re-simular | Cualquier cambio de pesos debe re-disparar la simulación. |
| No guardar la configuración | Exporta JSON y PNG; sin registro no hay evidencia. |
| Ignorar las filas con falla | El simulador las excluye del error; si las incluyes, el MSE cambia de significado. |
| Confundir el simulador con el robot | El simulador verifica patrones; el robot verifica realidad. |

## 8 · Autoevaluación

1. ¿Qué tres paneles tiene el simulador?
2. ¿Qué significa MSE y cómo se relaciona con la coincidencia?
3. ¿Cuál es la diferencia entre GA y GD?
4. ¿Por qué el simulador no detecta fallas?
5. ¿Qué debes exportar para documentar un experimento?
6. ¿Por qué la semilla es importante?
7. ¿Qué no modela el simulador?

**Respuestas.** 1) Ecuaciones/parámetros/controles, editor/ondas, optimización/matriz. 2) MSE es el error
cuadrático medio; la coincidencia es el porcentaje de celdas que coinciden. 3) El GA explora una población;
el GD sigue un gradiente local. 4. Porque no hay sensor ni residuo; el usuario marca la falla. 5. JSON de
configuración y PNG de la gráfica, además de métricas. 6. Permite reproducir el resultado. 7. Mecánica,
terreno, fricción, holguras y saturación real del servo.

## 9 · Para profundizar

- F109, `README.md`, `src/views/SimulatorView.html` y `tests/`.
- F107, sección 4.2.1, para la relación entre simulación y firmware.
- F108, sección 4, para los resultados del GA original.
