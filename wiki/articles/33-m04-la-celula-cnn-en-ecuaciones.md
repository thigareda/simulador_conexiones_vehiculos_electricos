# 33 · M04 · La célula CNN en ecuaciones

> **Resumen didáctico.** Escribe la dinámica de dos estados de la célula CNN, la matriz sináptica y el criterio de fase AIRE/PISO que produce la marcha.


## 1 · Pregunta de ingeniería

> ¿Cómo se convierte una ecuación diferencial en una señal que mueve un servo, y cómo se verifica que la
> implementación es correcta?

La célula CNN tiene una ecuación de estado y una función de saturación. El paso de la ecuación al
microcontrolador es una **discretización**: se reemplaza la derivada por una diferencia y se avanza en
pasos `h`. Si la discretización y la sinapsis están bien, la señal reproduce el patrón; si no, la red satura
o se queda quieta `[F107·s02] [F107·s04]`.

## 2 · Para qué te sirve

- **Sistemas:** implementarás un sistema dinámico con estados, una matriz de acoplamiento y un bucle de
  integración. Es un caso concreto de simulación numérica y de verificación por pruebas.
- **Electromecánica:** entenderás por qué la ecuación describe un circuito RC y por qué los parámetros
  físicos (resistencias, condensadores, amplificadores) fijan la frecuencia.
- **Ambas:** aprenderás a comprobar un modelo contra una implementación de referencia, una habilidad
  central de la ingeniería.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Escribir las ecuaciones de estado de una célula CNN de dos capas.
2. Calcular un paso de integración de Euler a mano.
3. Explicar la función de saturación y su efecto en la salida.
4. Implementar el bucle de simulación en Python o JavaScript.
5. Calcular la sinapsis de una neurona destino a partir de T.
6. Detectar los errores de transposición y de criterio de fase.

## 4 · Ideas clave

### 4.1 Las ecuaciones

```text
dx1_i/dt = syn_i − x1_i + y1_i·(1+μ) + i1 − y2_i·s
dx2_i/dt =        − x2_i + y2_i·(1+μ) + i2 + y1_i·s

y1_i = ½(|x1_i + 1| − |x1_i − 1|)
y2_i = ½(|x2_i + 1| − |x2_i − 1|)
```

Cada término tiene un significado `[F107·s02]`:

- `syn_i`: suma de las sinapsis que llegan a la célula `i`.
- `−x1_i`, `−x2_i`: término de relajación; sin entrada, el estado tiende a un valor de reposo.
- `y1_i·(1+μ)`, `y2_i·(1+μ)`: realimentación propia que ayuda a sostener la oscilación.
- `i1`, `i2`: sesgos que fijan el punto de operación.
- `−y2_i·s`, `+y1_i·s`: acoplamiento cruzado entre los dos estados.

### 4.2 La sinapsis

La señal que recibe la célula `k` se calcula con las salidas de las seis células fuente:

```text
syn_k = Σ_i ( T[i][2k]·y1_i + T[i][2k+1]·y2_i )
```

- `T` es una matriz de **6 filas × 12 columnas**.
- La fila `i` es la neurona **fuente**.
- Las columnas `2k` y `2k+1` son las dos salidas de la neurona **destino** `k`.
- Cada entrada de T es un peso; el signo y la magnitud importan `[F107·s02]`.

![Matriz T y fórmula de sinapsis](../site/media/wiki/hexapodo/matriz_sinaptica.png)

**Trampa habitual.** La versión transpuesta `T[k][2i]` hace que la red reciba una combinación equivocada: la
red satura y no oscila. El simulador tiene una prueba de regresión para esta falla `[F109·s01]`.

### 4.3 Discretización

El firmware y el simulador usan Euler con paso `h = 1`:

```text
x1_i ← x1_i + h·(syn_i − x1_i + y1_i·(1+μ) + i1 − y2_i·s)
x2_i ← x2_i + h·(      − x2_i + y2_i·(1+μ) + i2 + y1_i·s)
y1_i ← ½(|x1_i + 1| − |x1_i − 1|)
y2_i ← ½(|x2_i + 1| − |x2_i − 1|)
```

En una implementación de escritorio se recorre el tiempo en un bucle; en el microcontrolador, cada paso
ocurre cada aproximadamente **10 ms** `[F107·s04] [F110·s01]`.

### 4.4 Implementación mínima en Python

```python
import numpy as np

def simulate(T, N=110, mu=0.5, s=1.0, i1=-0.3, i2=0.3, h=1.0):
    T = np.asarray(T, dtype=float)
    x1 = np.zeros(6); x2 = np.zeros(6)
    y1 = np.zeros(6); y2 = np.zeros(6)
    Y1 = np.zeros((N, 6))
    for t in range(N):
        syn = np.zeros(6)
        for k in range(6):
            for i in range(6):
                syn[k] += T[i, 2*k] * y1[i] + T[i, 2*k+1] * y2[i]
        for i in range(6):
            dx1 = syn[i] - x1[i] + y1[i]*(1+mu) + i1 - y2[i]*s
            dx2 = -x2[i] + y2[i]*(1+mu) + i2 + y1[i]*s
            x1[i] += h*dx1
            x2[i] += h*dx2
            y1[i] = 0.5*(abs(x1[i]+1) - abs(x1[i]-1))
            y2[i] = 0.5*(abs(x2[i]+1) - abs(x2[i]-1))
        Y1[t] = y1
    return Y1
```

**Prueba de escritorio.** Ejecuta el código con la plantilla inicial del simulador y con `N = 110`. Debe
obtener una onda de relajación, no una senoide. Si obtienes una línea plana, revisa la orientación de T y el
criterio de fase.

### 4.5 Criterio AIRE/PISO

La pata está en **AIRE** cuando `y1 > umbral`; está en **PISO** cuando `y1 ≤ umbral`. El umbral por omisión
es 0.2 `[F109·s01]`.

```python
stance = y1 <= 0.2   # 1 = piso, 0 = aire
```

No uses `abs(y1) > umbral`: la onda pasa la mayor parte del tiempo cerca de −1, y el valor absoluto
produciría una proporción de AIRE invertida.

### 4.6 Parámetros y frecuencia

| Parámetro | Base | Efecto observado en la tesis |
|---|---:|---|
| μ | 0.5 | Afecta la ganancia de realimentación; valores extremos cambian el número de ciclos. |
| s | 1 | Acoplamiento cruzado; valores mayores aumentan la frecuencia. |
| i₁, i₂ | −0.3, 0.3 | Sesgos; fijan el punto de operación. |
| h | 1 | Paso de integración; bajarlo aumenta la frecuencia en la ventana. |
| umbral | 0.2 | Frontera AIRE/PISO. |

La tesis reporta que, con los valores base, se obtienen 7 ciclos cada 100 unidades de tiempo; con `h = 0.7`,
unos 10 ciclos `[F107·s04]`. No cambies varios parámetros a la vez si quieres entender la causa.

## 5 · Ejemplo trabajado

**Situación.** Calcula la sinapsis de la neurona L1 si T tiene los valores de la tabla y las salidas son
`y1 = [1, 0, 0, 0, 0, 0]`, `y2 = [0, 0, 0, 0, 0, 0]`.

**Solución.** Para `k = 0` (L1), las columnas relevantes son 0 y 1:

```text
syn_0 = T[0][0]·1 + T[1][0]·0 + … + T[5][0]·0
```

Con la plantilla inicial del simulador, `T[0][0] = 0`, `T[1][0] = 0`, `T[2][0] = 0`, `T[3][0] = 0`,
`T[4][0] = 0`, `T[5][0] = 0`; la sinapsis es 0. Si la fuente L2 tuviera un peso en `T[1][0]`, ese peso
multiplicaría a `y1_L2` y cambiaría el estado de L1. La lectura correcta es: **fila = fuente**, **columna
par = y1 destino**, **columna impar = y2 destino** `[F109·s01]`.

## 6 · Práctica guiada

**Objetivo:** verificar la implementación y el criterio de fase.

1. Copia el código de la sección 4.4 en un archivo `.py` y ejecútalo con la plantilla inicial.
2. Grafica `y1[L1]` contra el tiempo. ¿La forma es senoidal o de relajación?
3. Cuenta cuántos pasos tienen `y1 > 0.2`. Compara con la proporción que reporta el simulador.
4. Cambia el criterio a `abs(y1) > 0.2` y vuelve a contar. ¿Qué proporción obtienes?
5. Transpone T (`T.T`) y observa. ¿La red oscila?
6. Regresa a la versión correcta y ejecuta con `h = 1.2` y `h = 0.8`. ¿Qué ocurre con la frecuencia y con
   la estabilidad numérica?
7. Anota tres lecciones.

**Producto:** una tabla con `h`, número de ciclos y observación; y una frase que explique por qué la
transposición es un error fatal.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Transponer T | La fila es fuente; la columna es destino `[F109·s01]`. |
| Usar `|y1| > umbral` | Usar `y1 > umbral` `[F109·s01]`. |
| Creer que la salida puede crecer sin límite | La saturación la acota a ±1. |
| Cambiar `h` y `μ` a la vez | Aísla un parámetro por prueba. |
| Comparar el modelo con una senoide | La salida es una oscilación de relajación. |
| Ignorar el estado inicial | La red tarda en sincronizarse; hay un transitorio. |

## 8 · Autoevaluación

1. Escribe la ecuación de `x1_i`.
2. ¿Qué representa `syn_i` y cómo se calcula?
3. ¿Qué es la saturación y en qué intervalo es lineal?
4. ¿Qué pasa si `h` es demasiado grande?
5. ¿Cuál es el criterio correcto de AIRE?
6. ¿Por qué la orientación de T importa?
7. ¿Cuántos pesos tiene T para 6 células con 2 salidas?
8. ¿Qué significa que la salida sea una oscilación de relajación?

**Respuestas.** 1) `dx1_i/dt = syn_i − x1_i + y1_i(1+μ) + i1 − y2_i·s`. 2) Es la suma de las sinapsis que
llegan; se calcula con la fórmula de la sección 4.2. 3) Es una función que acota la salida; es lineal entre
−1 y 1. 4) La integración puede volverse inestable o producir una frecuencia incorrecta. 5) `y1 > umbral`.
6) Porque cada peso conecta una fuente con una salida destino; transponer cambia el significado. 7) 72.
8) Que la señal no es una senoide: tiene una parte larga cerca de un valor y una ráfaga corta.

## 9 · Para profundizar

- F107, secciones 2.2, 2.3 y 4.2.1.
- F109, `src/services/cnnEngine.js` y `tests/cnn.test.js`.
- F110, `neuron_step()` y `process_syn()`.
- F111 para la teoría original de las CNN.
