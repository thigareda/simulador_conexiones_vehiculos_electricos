# 36 · M07 · Detección de fallas en patas: del sensor al residual

> **Resumen didáctico.** Diseña la detección de fallas desde la señal del servo hasta el residual y reconoce la diferencia entre simulación y FDI física.


## 1 · Pregunta de ingeniería

> ¿Cómo se distingue un pico normal de corriente de un bloqueo real, con 12 motores funcionando y una
> batería que se descarga?

La tesis intentó responder esta pregunta con sensores de corriente, diodos, conteo de pulsos y, finalmente,
un residuo generado por un modelo. La respuesta honesta es: **se identificaron las dificultades, se
propuso un método y no se llegó a implementar con éxito en el prototipo** `[F107·s04] [F107·s05]`.

## 2 · Para qué te sirve

- **Sistemas:** diseñarás un detector con umbral, filtro y lógica de decisión; verás los compromisos entre
  falsos positivos, falsos negativos y tiempo de detección.
- **Electromecánica:** medirás corriente, aislarás potencia y control, y entenderás por qué un sensor
  resistivo de 0–400 mV es sensible al ruido.
- **Ambas:** aprenderás a separar **detección** (¿hay algo?), **aislamiento** (¿dónde?) e
  **identificación** (¿qué es?).

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Definir FDI y distinguir detección, aislamiento e identificación.
2. Describir cuatro tipos de falla en una pata.
3. Explicar cómo funcionan un sensor resistivo y un sensor con diodo.
4. Explicar por qué un umbral fijo no basta con 12 servos.
5. Describir el método de residuo con dos neuronas CNN.
6. Reconocer el límite del prototipo: detección física no concluida.

## 4 · Ideas clave

### 4.1 ¿Qué es una falla en este proyecto?

La tesis define como falla el **bloqueo de una pata**: el actuador no puede moverse o no responde como se
espera `[F107·s04]`. En el agente pata se consideran `[F107·s03]`:

- bloqueo de la pata;
- falla del actuador;
- falla del sensor;
- falta de recepción de la señal analógica.

Para el control, cualquiera de los dos servos de una pata puede inutilizarla; por eso el sistema puede
tratar la pata como una unidad `[F107·s04]`.

### 4.2 FDI: tres preguntas

| Pregunta | Nombre | Salida |
|---|---|---|
| ¿Hay una falla? | Detección | Alarma / residuo |
| ¿Dónde está? | Aislamiento | Pata o actuador |
| ¿Qué falla es? | Identificación | Tipo o causa probable |

La tesis se concentra en detección y aislamiento; para el control tolerante basta saber qué pata quedó
fuera de servicio `[F107·s04]`. El marco de Isermann (2005) describe el enfoque basado en modelos: se
compara la medición con la predicción del modelo y se genera un **residuo** `[F115·s01]`.

![Generación de residuos](../site/media/wiki/hexapodo/F01_fig45_generador_residuos.jpg)

*Figura original: F107·Fig. 45. Generación, evaluación y decisión a partir de residuos.*

### 4.3 Intento 1: sensor resistivo

Se colocó una resistencia de bajo valor en serie con el servo para convertir la corriente en voltaje. La
señal medida fue de **0 a 400 mV** `[F107·s03]`. El problema: la amplitud y la frecuencia cambian con la
carga, con el voltaje de la batería y con el número de motores encendidos. No se encontró un
comportamiento único que separara «movimiento normal» de «bloqueo» `[F107·s03] [F107·s04]`.

![Sensor resistivo y sensor con diodo](../site/media/wiki/hexapodo/F01_fig22_sensores_corriente.jpg)

*Figura original: F107·Fig. 22. A) sensor resistivo pasivo; B) sensor con diodo.*

### 4.4 Intento 2: diodo y conteo de pulsos

El diodo permite el paso cuando se supera su barrera de potencial; como el servo se activa con una señal
PWM, la señal del sensor se vuelve pulsante. La idea era contar pulsos y declarar bloqueo si la frecuencia
cambia `[F107·s04]`. Problemas:

- las frecuencias no eran reproducibles;
- el voltaje afectaba el conteo;
- al conectar 12 servos, el voltaje de la fuente variaba y aparecían falsas fallas `[F107·s04]`.

El acoplamiento óptico entre potencia y control también complicaba pasar una señal analógica de vuelta al
microcontrolador `[F107·s03]`.

### 4.5 Intento 3: residuo con dos neuronas CNN

Se propuso un detector basado en modelo: dos neuronas CNN filtran la señal del sensor y producen pulsos
binarios cuando el servo funciona; cuando los pulsos desaparecen, se declara bloqueo `[F107·s04]`. En
Simulink se compararon una señal normal y una bloqueada; el detector respondió al cambio `[F107·s04]`.
La propuesta quedó simulada, **no implementada** en el robot `[F107·s05]`.

![Detección de bloqueo en simulación](../site/media/wiki/hexapodo/F01_fig48_deteccion_bloqueo.png)

*Figura original: F107·Fig. 48. Señal del sensor y salida del detector al pasar de funcionamiento normal a
bloqueo.*

### 4.6 Por qué es difícil

Con 12 servos, la corriente total puede llegar a **4.8 A** y el voltaje de la batería varía con la carga
`[F107·s04]`. Un umbral fijo que funciona con dos motores no funciona con doce. La lección de ingeniería
es que un detector no es solo un número: es un sistema que incluye sensor, acondicionamiento, aislamiento,
alimentación, filtro y decisión.

## 5 · Ejemplo trabajado

**Situación.** Un sensor entrega una señal que en movimiento normal tiene pulsos de 0 a 3.3 V, y en bloqueo
se queda en un nivel casi constante. Propón un detector simple.

**Propuesta didáctica.** Ventana deslizante de 50 ms; se cuenta el número de flancos. Si en 100 ms no hay
al menos `k` flancos, se marca sospecha. Luego se exige que la sospecha persista 3 ventanas para declarar
falla. Ese «contar y persistir» reduce falsos positivos.

**Pero** el umbral `k` debe calibrarse por servo, y el voltaje de la batería cambia la altura de los pulsos.
La tesis muestra que ese camino no fue suficiente `[F107·s04]`. La propuesta de residuo es más robusta
porque compara la señal con una predicción, no con un valor absoluto.

**Pseudocódigo didáctico:**

```python
def detector(signal, window=50, k=5, persist=3):
    flancos = count_edges(signal[-window:])
    sospecha = flancos < k
    historial.append(sospecha)
    return sum(historial[-persist:]) == persist
```

## 6 · Práctica guiada

**Objetivo:** analizar por qué un umbral fijo falla.

1. Observa la figura del sensor resistivo. Identifica la amplitud y la variación de frecuencia.
2. Contesta: ¿qué pasa con el umbral si la batería baja de 7.2 V a 6.5 V?
3. Observa la figura del detector con dos neuronas. ¿Qué cambia cuando el motor se bloquea?
4. Propón dos mejoras: una de hardware (filtro, aislamiento, referencia) y una de software (ventana,
   persistencia, modelo).
5. Escribe un párrafo que explique por qué la detección física no se logró.
6. Compara tu párrafo con `[F107·s05]`.

**Producto:** una tabla de dos columnas: «umbral fijo» vs «residuo»; ventajas y riesgos.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Fijar un umbral único para 12 servos | Cada servo y cada nivel de carga cambian la señal `[F107·s04]`. |
| Confundir detección con aislamiento | Detectar es saber que hay falla; aislar es saber dónde. |
| Ignorar el ruido de potencia | La etapa de potencia contamina la señal; hay que aislar `[F107·s03]`. |
| Creer que el detector ya está implementado | En el prototipo no se cerró; el simulador no detecta solo. |
| Usar solo el valor medio | Un bloqueo puede cambiar la forma de la señal, no solo el promedio. |

## 8 · Autoevaluación

1. ¿Qué significa FDI?
2. ¿Cuáles son los cuatro tipos de falla que considera el agente pata?
3. ¿Por qué el sensor resistivo da una señal de 0 a 400 mV?
4. ¿Qué problema tiene el conteo de pulsos?
5. ¿Cómo se genera un residuo?
6. ¿Qué se propuso con dos neuronas CNN?
7. ¿Se implementó la detección física en el prototipo?

**Respuestas.** 1) Detección y aislamiento de fallas. 2) Bloqueo, falla del actuador, falla del sensor y
pérdida de señal. 3) Porque una resistencia en serie convierte la corriente del servo en una caída de
voltaje pequeña. 4) La frecuencia varía con la carga y el voltaje; no es reproducible. 5) Comparando la
medición con la predicción de un modelo. 6) Un filtro que produce pulsos binarios; cuando desaparecen, se
declara bloqueo. 7) No; quedó como propuesta simulada.

## 9 · Para profundizar

- F107, secciones 3.2, 4.1 y 5.1.
- F115 para el enfoque basado en modelos.
- F109, `src/components/patternEditor.js`, para ver cómo el simulador marca una falla.
