# 32 · M03 · Redes neuronales celulares: neuronas que son circuitos

> **Resumen didáctico.** Distingue la CNN celular de una red convolucional y comprende cómo las células acopladas generan ondas y patrones de apoyo.


## 1 · Pregunta de ingeniería

> ¿Qué es una «neurona celular» y por qué su dinámica puede hacer caminar a un robot?

Una **CNN (Cellular Neural Network)** es una red de células iguales, distribuidas en una rejilla, que se
conectan con sus vecinas. Cada célula tiene un estado interno que evoluciona en el tiempo y una salida
acotada; el acoplamiento entre células produce patrones de actividad que se propagan `[F111·s01]`. En esta tesis,
cada célula controla una pata: la red completa produce el ritmo de la marcha `[F107·s02]`.

## 2 · Para qué te sirve

- **Sistemas:** una CNN es un sistema dinámico continuo con 12 variables de estado y 72 parámetros. Es un
  buen ejemplo de cómo un comportamiento complejo emerge de reglas locales.
- **Electromecánica:** cada célula puede implementarse como un circuito con amplificadores operacionales y
  condensadores; la red es, literalmente, un circuito de osciladores acoplados.
- **Ambas:** entenderás por qué un modelo matemático puede ser la especificación de un controlador.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Definir CNN celular y diferenciarla de una red convolucional.
2. Describir una célula de dos estados y dos salidas.
3. Explicar el papel de la función de saturación.
4. Identificar los parámetros μ, s, i₁, i₂, h y el umbral de fase.
5. Explicar por qué el acoplamiento entre células produce auto-ondas.
6. Leer el circuito equivalente de una célula y relacionarlo con la ecuación.

## 4 · Ideas clave

### 4.1 «Celular» no significa «convolucional»

| | CNN de este proyecto | Red convolucional |
|---|---|---|
| Nombre | *Cellular Neural Network* | *Convolutional Neural Network* |
| Unidad | Célula con estado continuo y salida | Filtro o neurona de una capa |
| Conexión | Vecindad local, normalmente rejilla | Convolución con pesos compartidos |
| Uso | Generar ritmo y propagar ondas | Clasificar imágenes, texto, etc. |
| Fuente | Chua y Yang (1988) `[F111·s01]` | Literatura de aprendizaje profundo |

Si un estudiante busca «CNN» en internet, encontrará convolucionales. En este curso, **CNN = celular**. La
primera vez que aparezca la sigla, escríbela completa.

### 4.2 La célula: dos estados, dos salidas

La célula de la tesis tiene dos variables de estado, `x1` y `x2`, y dos salidas, `y1` y `y2`
`[F107·s02]`. La salida no es lineal: es una **saturación** que limita el valor entre −1 y +1. En el
modelo del firmware y del simulador:

```text
y1 = ½(|x1 + 1| − |x1 − 1|)
y2 = ½(|x2 + 1| − |x2 − 1|)
```

La función es lineal entre −1 y 1 y constante fuera de ese intervalo. Esa saturación es la que hace que la
señal pueda compararse con un umbral y convertirse en una orden de «aire» o «piso» para la pata
`[F109·s01]`.

![Saturación y señales de una pata](../site/media/wiki/hexapodo/cnn_dinamica.png)

### 4.3 Los parámetros y su significado

| Parámetro | Valor base | Qué controla |
|---|---:|---|
| μ | 0.5 | Ganancia de la realimentación de cada estado. |
| s | 1 | Acoplamiento cruzado entre x1 y x2. |
| i₁ | −0.3 | Sesgo del primer estado. |
| i₂ | 0.3 | Sesgo del segundo estado. |
| h | 1 | Paso de integración; afecta la frecuencia. |
| umbral | 0.2 | Frontera AIRE/PISO. |

Los valores base producen auto-ondas; el paso `h` permite acelerar o frenar el ritmo. En la tesis se reporta
que, con los parámetros base, se obtienen aproximadamente 7 ciclos cada 100 unidades de tiempo, y que al
bajar `h` a 0.7 se llega a unos 10 ciclos `[F107·s04]`. Esa relación es útil para ajustar la velocidad
de la marcha sin cambiar la sinapsis.

### 4.4 Del circuito a la ecuación

La célula puede construirse con amplificadores operacionales, resistencias y condensadores. Cada estado es
un nodo con un condensador; las resistencias fijan las constantes de tiempo y las sinapsis se implementan
con resistencias entre axones y nodos `[F107·s02]`. La ecuación diferencial es la descripción matemática
de ese circuito.

![Circuito de la célula CNN](../site/media/wiki/hexapodo/F01_fig02_circuito_cnn.png)

*Figura original: F107·Fig. 2. Circuito de una célula CNN con sus sinapsis excitatorias e inhibitorias.*

En una implementación digital, el circuito se sustituye por instrucciones en un microcontrolador. La
ventaja es que la sinapsis se cambia por software; la desventaja es que el movimiento puede ser más brusco
y hay que cuidar el tiempo de cómputo `[F107·s03]`.

### 4.5 Auto-ondas y sincronización

Una **auto-onda** es una onda que se sostiene y se propaga sin una entrada externa. En la red, las células
se acoplan y forman un patrón colectivo. Al encender la red, las ondas tardan en sincronizarse; por eso
las gráficas de la tesis siempre muestran un periodo inicial sin patrón `[F107·s03]`.

Ese transitorio no es un error: es una consecuencia de la dinámica. La pregunta de ingeniería es cómo
gestionarlo para que el robot no caiga mientras la red se reorganiza.

## 5 · Ejemplo trabajado

**Situación.** Se tiene una célula aislada con `x1 = 0`, `x2 = 0`, `y1 = 0`, `y2 = 0` y sin sinapsis. ¿Qué
pasa en el primer paso?

**Cálculo.** Con `μ = 0.5`, `s = 1`, `i1 = −0.3`, `i2 = 0.3`, `h = 1` y `syn = 0`:

```text
dx1/dt = 0 − 0 + 0 + (−0.3) − 0 = −0.3
dx2/dt = −0 + 0 + 0 + 0.3 + 0 = 0.3
x1 ← 0 + 1·(−0.3) = −0.3
x2 ← 0 + 1·(0.3)  = 0.3
y1 = ½(|−0.3+1| − |−0.3−1|) = −0.3
y2 = ½(|0.3+1| − |0.3−1|)    = 0.3
```

Los estados se desplazan hacia los sesgos y las salidas comienzan a moverse. Con el acoplamiento de la red
completa, esa dinámica se convierte en una oscilación `[F109·s01]`.

**Moraleja.** La célula no «sabe» que es una pata; solo obedece su ecuación. La marcha es una propiedad del
conjunto.

## 6 · Práctica guiada

**Objetivo:** observar cómo cambian las ondas al variar los parámetros.

1. Abre el simulador y carga **Marcha Normal**.
2. Observa la forma de `y1`: ¿es una senoide? ¿Qué proporción del ciclo pasa por encima de 0.2?
3. Sube `h` de 1.0 a 1.2. ¿Qué le pasa a la frecuencia? ¿Qué le pasa al error?
4. Baja `h` a 0.8. ¿Qué le pasa al periodo?
5. Cambia `μ` a 0.6 y observa. ¿La red sigue oscilando?
6. Regresa los parámetros base (`μ = 0.5`, `s = 1`, `i1 = −0.3`, `i2 = 0.3`, `h = 1`).
7. Anota en una tabla: parámetro, valor, cambio observado, hipótesis.

**Advertencia.** Cambiar muchos parámetros a la vez impide saber cuál causó el efecto. Cambia uno por vez.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Decir «red convolucional» | En este proyecto es **celular** `[F111·s01]`. |
| Creer que la salida puede tomar cualquier valor | La saturación la acota entre −1 y +1. |
| Confundir el paso `h` con el periodo | `h` es el paso de integración; afecta la frecuencia, pero no es el periodo. |
| Interpretar la onda como senoide perfecta | Es una oscilación de relajación. |
| Ignorar el transitorio de arranque | La red tarda en sincronizarse `[F107·s03]`. |

## 8 · Autoevaluación

1. ¿Qué significa CNN en este proyecto?
2. ¿Cuántos estados y salidas tiene una célula?
3. ¿Qué hace la función de saturación?
4. ¿Qué parámetro se usa para ajustar la frecuencia y por qué?
5. ¿Por qué la gráfica inicial no muestra un patrón estable?
6. ¿Qué diferencia hay entre una implementación analógica y una digital?
7. Escribe la ecuación de `y1` y explica qué pasa fuera del intervalo `[−1, 1]`.

**Respuestas.** 1) Cellular Neural Network. 2) Dos estados y dos salidas. 3) Limita la salida entre −1 y
+1 y la hace lineal en el centro. 4) El paso `h`; cambia la escala temporal de la integración. 5) Porque
las células tardan en sincronizarse. 6) La analógica usa amplificadores operacionales, resistencias y
condensadores; la digital evalúa la ecuación en un microcontrolador y permite cambiar sinapsis por
software. 7) `y1 = ½(|x1+1| − |x1−1|)`; fuera de `[−1, 1]` satura en −1 o +1.

## 9 · Para profundizar

- F111 (Chua y Yang, 1988) para la definición original.
- F107, secciones 2.2 y 2.8.
- F109, `src/services/cnnEngine.js`, para la implementación numérica.
- F112 para el antecedente de una CNN controlando un hexápodo.
