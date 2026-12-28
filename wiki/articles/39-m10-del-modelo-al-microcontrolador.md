# 39 · M10 · Del modelo al microcontrolador

> **Resumen didáctico.** Lleva el modelo de la célula CNN al microcontrolador PIC18F2550 y entiende las decisiones de implementación embebida.


## 1 · Pregunta de ingeniería

> ¿Cómo se pasa de una ecuación validada en simulación a un robot que se mueve, sin que el ruido, la
> memoria o la batería arruinen el control?

La tesis atravesó ese camino: de una CNN analógica con decenas de componentes a una CNN digital embebida en
un PIC maestro que calcula seis neuronas y envía PWM a seis esclavos `[F107·s04]`. No fue un cambio
trivial: implicó reducir el tráfico de datos, concentrar la dinámica y rediseñar la alimentación.

## 2 · Para qué te sirve

- **Sistemas:** verás un sistema embebido real: bucle principal, protocolo I²C, presupuesto de memoria,
  temporización y pruebas de regresión.
- **Electromecánica:** verás la interfaz entre control digital y potencia: PWM, servos, reguladores,
  baterías, sensores y aislamiento.
- **Ambas:** aprenderás que una decisión de arquitectura (dónde vive la CNN) afecta el costo, el consumo,
  la latencia y la confiabilidad.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Describir la arquitectura de 7 microcontroladores.
2. Explicar por qué la CNN se movió al maestro.
3. Identificar las funciones `process_syn`, `neuron_step` y `PWM_new_duty`.
4. Calcular un presupuesto de memoria y de corriente.
5. Explicar el problema del cuello de botella I²C.
6. Describir la alimentación LiPo y el regulador PWM.

## 4 · Ideas clave

### 4.1 Arquitectura final

![Arquitectura embebida y energía](../site/media/wiki/hexapodo/embebido_energia.png)

| Elemento | Función |
|---|---|
| PIC18F2550 maestro | 6 neuronas CNN, plantilla T, cálculo de PWM |
| 6 PIC esclavos | Agente pata: sensado y salida PWM |
| Bus I²C | Comunicación maestro-esclavo |
| 12 servos | 2 por pata; posición angular |
| 12 sensores | Corriente o señal de activación |
| LiPo 2S2P + regulador | 7.2 V → 6 V para servos; 5 V para lógica |

La primera versión usaba 7 microcontroladores 16F887; la versión final usa un 18F2550 como maestro
`[F107·s03] [F107·s04]`. En total: **7 MCU** `[F107·s04]`.

### 4.2 Analógica vs. digital

La CNN analógica tenía ventajas (movimiento suave, respuesta rápida) y desventajas (muchos componentes,
costo, dificultad para cambiar sinapsis). La digital tiene menos componentes, costo menor y permite cambiar
T por software, pero exige más cálculo y puede producir movimiento más brusco `[F107·s03]`.

| Criterio | Analógica | Digital |
|---|---|---|
| Componentes | ~50 módulos | ~9 módulos |
| Cambio de sinapsis | Físico | Por software |
| Movimiento | Suave | Más brusco |
| Alimentación | 12 V, 5 V, 6 V | 5 V, 6 V |
| Memoria de plantillas | No aplica | Restricción crítica |

### 4.3 El bucle principal

El firmware `Master.c` hace, en esencia `[F110·s01]`:

```c
while(1){
    delay_ms(5);
    process_syn();     // calcula las sinapsis
    sinapsis();        // integra una neurona
    PWM_new_duty();    // convierte y en PWM
    delay_ms(5);
    // envía los PWM a los esclavos
    new_step();        // orden de nuevo paso
}
```

El bucle tarda aproximadamente **10 ms por paso** `[F107·s04] [F110·s01]`. En ese tiempo deben caber el
cálculo de las seis neuronas, la conversión a PWM y la comunicación.

### 4.4 El cuello de botella I²C

La I²C puede funcionar a 400 kbit/s, pero el firmware la inicializa a 100 kHz `[F110·s01]`. La red
necesita transmitir del orden de **19.2 kbit/s** `[F107·s04]`. En la primera versión, el tráfico
bidireccional y la sincronización entre esclavos producían un cuello de botella y movimientos erráticos. La
solución fue:

- concentrar la dinámica en el maestro;
- reducir el intercambio a casi unidireccional;
- enviar solo el valor de PWM `[F107·s04]`.

### 4.5 Memoria

Una plantilla ocupa **288 bytes**. Dieciséis plantillas ocupan **4 608 bytes**, más de lo que cabe en la
memoria de un PIC16F887. Esa fue una razón para concentrar la CNN y las plantillas en el maestro
`[F107·s04]`. Es una lección de arquitectura: el mapa de memoria es una restricción de diseño, no un
detalle de implementación.

### 4.6 Energía

- 12 servos, ~400 mA cada uno.
- Medición: **4.8 A** y **28.8 W** `[F107·s04]`.
- Batería: **LiPo 2S2P**, 7.2 V, 4 000 mAh; autonomía aproximada de **30 min** `[F107·s04] [F107·s05]`.
- Regulador PWM para no quemar los servos; separación de la etapa de potencia y la de control
  `[F107·s04]`.

![Placas de la CNN](../site/media/wiki/hexapodo/F01_fig53_placas_cnn.jpg)

*Figura original: F107·Fig. 53. Seis células CNN montadas en pares en un PCB maestro.*

![Placa maestra](../site/media/wiki/hexapodo/F01_fig54_placa_maestra.jpg)

*Figura original: F107·Fig. 54. PCB maestro con el PIC que controla la CNN.*

## 5 · Ejemplo trabajado

**Situación.** Se quieren transmitir 12 valores de PWM (un byte cada uno) cada 10 ms. ¿Cuánto ancho de
banda se necesita?

**Cálculo.** 12 bytes = 96 bits cada 10 ms → 9.6 kbit/s. Sumando direcciones, bits de inicio/parada y
reintentos, el orden de magnitud es el reportado: **19.2 kbit/s** `[F107·s04]`. A 100 kHz de I²C, el
margen es amplio; el problema no es el ancho de banda bruto, sino la sincronización y el tráfico
bidireccional.

## 6 · Práctica guiada

**Objetivo:** leer el firmware y presupuestar recursos.

1. Abre `Master.c` y localiza `process_syn`, `neuron_step`, `PWM_new_duty`, `New_gait` y `falla_patas`.
2. Explica en dos líneas qué hace cada una.
3. Calcula cuántos bytes ocupan 16 plantillas de 72 pesos si cada peso se guarda en 4 bytes.
4. ¿Cabe esa memoria en un PIC16F887? ¿Y en el maestro?
5. Calcula la corriente total con 12 servos de 400 mA.
6. Con 4 000 mAh nominales y un consumo de 4.8 A, ¿cuánto duraría idealmente? ¿Por qué la tesis reporta
   ~30 min? Discute eficiencia, profundidad de descarga y picos de corriente.
7. Dibuja la arquitectura de 7 MCU con los bloques de potencia y control.

**Producto:** un esquema de bloques y una tabla de presupuesto (memoria, corriente, tiempo).

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Alimentar los 12 servos desde una fuente de 1 A | El consumo medido es 4.8 A; se necesita una fuente adecuada `[F107·s04]`. |
| Ignorar el aislamiento de potencia | El ruido de los servos afecta la lógica y los sensores. |
| Creer que I²C es «solo dos cables» y no tiene límites | Hay límites de velocidad, dirección, capacitancia y tráfico. |
| Guardar las 16 plantillas en el esclavo | No caben; la arquitectura final las concentra en el maestro. |
| No verificar la orientación de T | El error de transposición satura la red `[F109·s01]`. |
| No separar 5 V de lógica y 6 V de servos | Los servos pueden dañar la lógica o viceversa. |

## 8 · Autoevaluación

1. ¿Cuántos microcontroladores hay y cuál es la función de cada uno?
2. ¿Por qué se movió la CNN al maestro?
3. ¿Qué hace `process_syn`?
4. ¿Qué hace `PWM_new_duty`?
5. ¿Cuánto tarda el bucle principal?
6. ¿Qué batería se usó y por qué?
7. ¿Qué fue el cuello de botella I²C?

**Respuestas.** 1) 7: un maestro que calcula la CNN y el PWM, y seis esclavos que sensan y aplican el PWM.
2. Por memoria, costo y tráfico; el maestro tiene más recursos y evita el intercambio de estados.
3. Calcula la suma de sinapsis para cada neurona. 4. Convierte las salidas `y1`, `y2` en valores de PWM.
5. Aproximadamente 10 ms. 6. LiPo 2S2P de 7.2 V y 4 000 mAh, con regulador PWM; da energía portátil y
estable. 7. El tráfico bidireccional y la sincronización entre esclavos.

## 9 · Para profundizar

- F107, secciones 3.4, 4.2, 4.3 y 4.4.
- F110, `Master.c` completo.
- F109, `README.md` y `src/services/cnnEngine.js`.
- F112 para el antecedente analógico.
