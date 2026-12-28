# 35 · M06 · Marcha, estabilidad y diagramas de pasos

> **Resumen didáctico.** Lee diagramas de marcha, comprueba el equilibrio y distingue una marcha normal de una degradada por una o dos fallas.


## 1 · Pregunta de ingeniería

> ¿Cómo sabemos que un patrón de seis filas y muchas columnas realmente hace caminar al robot sin que
> vuelque?

Porque el patrón cumple tres condiciones: se repite, mueve cada pata en la dirección correcta y mantiene el
centro de masa dentro del apoyo `[F107·s02]`. El diagrama de pasos es la forma de verlo; la estabilidad es
la forma de comprobarlo.

## 2 · Para qué te sirve

- **Sistemas:** verás un arreglo binario 6 × N y un autómata simple para detectar periodicidad; también un
  criterio de aceptación que se puede programar.
- **Electromecánica:** verás cómo la geometría de las patas y el centro de masa determinan si el robot se
  sostiene; podrás calcular el momento y el apoyo.
- **Ambas:** aprenderás a leer una gráfica de tiempos y a obtener conclusiones de ingeniería.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Interpretar un diagrama de pasos con negro = AIRE y blanco = PISO.
2. Definir ciclo, fase de balanceo y fase de apoyo.
3. Explicar la regla de los tres apoyos y su relación con el centro de masa.
4. Contar las fallas compatibles de una y dos patas.
5. Explicar qué es un andar degradado y por qué se vuelve más lento.
6. Leer el patrón del simulador y comprobar la condición de equilibrio en cada columna.

## 4 · Ideas clave

### 4.1 El diagrama de pasos

Un diagrama de pasos tiene una fila por pata y una columna por unidad de tiempo. Cada celda indica si la
pata está en el aire o en el piso `[F107·s02]`. En este proyecto:

- **negro** = pata en el **aire** (balanceo);
- **blanco** = pata en el **piso** (apoyo).

La convención se invierte con un interruptor en el simulador por comodidad, pero el valor por omisión es el
de la figura original `[F109·s01]`.

![Diagrama de pasos original](../site/media/wiki/hexapodo/F01_fig07_diagrama_pasos.png)

*Figura original: F107·Fig. 7. Diagrama de pasos para el andar trípode.*

### 4.2 El ciclo de una pata

Una pata pasa por cuatro fases `[F107·s02]`:

1. **subir** (la pata se despega);
2. **avanzar** (el pie se proyecta adelante);
3. **bajar** (el pie toca el piso);
4. **empujar** (el cuerpo avanza).

En el robot, `y1` gobierna la articulación proximal y `y2` la distal. La tesis reporta que `y2` está
desfasada aproximadamente 30° respecto de `y1`; ese desfase permite que el pie suba antes de avanzar
`[F107·s02]`.

### 4.3 Frecuencia, fase y traslape

Si las seis patas no oscilan a una frecuencia similar, el robot gira, se detiene o arrastra una pata
`[F107·s03]`. El GA revisa los cruces por cero de cada salida para detectar frecuencias individuales
parecidas. Si una pata oscila mucho más rápido que las otras, el patrón no se considera compatible
`[F107·s03]`.

### 4.4 Estabilidad

La condición de la tesis es: **al menos tres patas en el piso, con dos en un plano sagital y una en el
otro** `[F107·s02]`. Esa condición se chequea en cada columna del patrón. En la práctica:

- un trípode alterno (L1, R2, L3) mantiene el centro de masa dentro del triángulo;
- dos patas del mismo lado no lo mantienen;
- cuatro apoyos suelen ser más estables, pero consumen más energía y pueden arrastrar.

![Estabilidad y polígono de apoyo](../site/media/wiki/hexapodo/estabilidad_tripode.png)

### 4.5 Andar degradado

Con una falla, la pata afectada se inmoviliza y las demás deben compensar. Con dos fallas en planos
distintos, quedan cuatro patas útiles. El patrón se vuelve más lento o más extenso; algunos pasos duran más
tiempo `[F107·s02]`. Eso es esperable: hay menos patas para sostener y empujar.

![Tres patrones: normal, una falla y dos fallas](../site/media/wiki/hexapodo/diagramas_marcha.png)

### 4.6 Cómo leerlo en el simulador

El simulador muestra 6 filas y 110 columnas. Para cada columna `t`, se puede calcular:

```python
def estable(ground):
    # ground: lista de 6 booleanos, True = piso
    left = sum(ground[:3])   # L1, L2, L3
    right = sum(ground[3:])  # R1, R2, R3
    return (left >= 2 and right >= 1) or (left >= 1 and right >= 2)
```

La función es una **comprobación de la regla de conteo**; la comprobación geométrica completa requiere el
polígono de apoyo y la posición del centro de masa `[F107·s03]` **(B)**.

## 5 · Ejemplo trabajado

**Situación.** Un patrón tiene, en la columna `t = 10`, patas en el piso: L1, L2, R1 y R3. ¿Cumple la regla?

**Solución.** Izquierda: 2 patas (L1, L2). Derecha: 2 patas (R1, R3). Se cumple «2 y al menos 1», y hay
cuatro apoyos. El estado es compatible con la regla del GA. Ahora hay que verificar que el centro de masa
caiga dentro del polígono de apoyo que forman L1, L2, R1 y R3; para la geometría del prototipo, esos cuatro
puntos forman un cuadrilátero que rodea el centro `[F107·s03]` **(B)**.

**Contraejemplo.** Si en otra columna solo están L2 y R2, hay dos apoyos sobre la línea media; el centro
de masa puede quedar sobre la línea que los une, pero cualquier perturbación lateral lo saca. No es
estable.

## 6 · Práctica guiada

**Objetivo:** medir y comparar patrones.

1. Abre el simulador y carga **Marcha Normal**.
2. Localiza el periodo de una pata (distancia entre dos inicios de paso). Anótalo en unidades de tiempo.
3. Cuenta cuántas patas están en el aire en el peor instante. ¿Es a lo más una? ¿Dos?
4. Carga **Una Falla (R3)**. Mide el periodo de L2 y R1. ¿Son más largos que en la marcha normal?
5. Carga **Dos Fallas (L1 y R2)**. ¿Cuántas patas quedan activas? ¿El periodo aumenta?
6. Exporta la gráfica PNG de cada preset.
7. Llena una tabla como esta:

| Preset | Patas activas | Periodo aproximado | Apoyos mínimos | Observación |
|---|---:|---:|---:|---|
| Normal | 6 | ___ | ___ | ___ |
| Una falla (R3) | 5 | ___ | ___ | ___ |
| Dos fallas (L1, R2) | 4 | ___ | ___ | ___ |

**Pregunta de cierre.** ¿Por qué el patrón con dos fallas no puede ser idéntico al normal?

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Leer negro como piso | Negro = AIRE, blanco = PISO en la convención original. |
| Pensar que dos patas bastan | La regla exige al menos tres, con dos en un plano y una en el otro. |
| Confundir periodo con ancho de paso | El periodo es la distancia entre inicios de paso; el ancho del paso es cuánto dura el aire. |
| Contar 16 fallas | Son 15 fallas probables y 16 plantillas. |
| Ignorar la geometría | La regla de conteo es una aproximación; hay que comprobar el polígono de apoyo. |
| Suponer que un patrón rápido es mejor | Un paso demasiado rápido puede dañar la pata o desestabilizar el robot; la tesis lo advierte `[F107·s03]`. |

## 8 · Autoevaluación

1. ¿Qué significa negro en el diagrama de pasos?
2. ¿Cuáles son las cuatro fases de una pata?
3. ¿Por qué se requiere al menos tres apoyos?
4. ¿Cuántas fallas de dos patas son compatibles y por qué?
5. ¿Qué es un andar degradado?
6. ¿Por qué el patrón con dos fallas es más lento?
7. ¿Cómo comprobarías el equilibrio en cada columna del patrón?

**Respuestas.** 1) Pata en el aire (balanceo). 2) Subir, avanzar, bajar y empujar. 3) Para que el centro
de masa quede dentro del polígono de apoyo; la regla pide 2 patas en un plano y 1 en el otro. 4) 9, porque
se reparten una por plano sagital. 5) Es el andar que se mantiene con una o dos patas fuera de servicio.
6) Porque hay menos patas para sostener y empujar; el paso se extiende. 7) Convirtiendo cada columna en
patas en piso y aplicando la regla de conteo; para una comprobación completa, calculando el polígono de
apoyo.

## 9 · Para profundizar

- F107, secciones 2.4, 2.5 y 3.3.3.
- F108, secciones 2.1–2.2.
- F109, `src/services/gaitPatterns.js`.
- F113 para el antecedente de marchas tolerantes.
