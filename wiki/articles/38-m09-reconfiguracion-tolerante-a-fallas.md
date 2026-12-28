# 38 · M09 · Reconfiguración tolerante a fallas

> **Resumen didáctico.** Reconfigura la marcha tras una o dos fallas y explica cómo se selecciona una plantilla degradada compatible con el equilibrio.


## 1 · Pregunta de ingeniería

> Cuando una pata falla, ¿basta con apagarla? ¿Cómo se cambia la marcha completa sin que el robot caiga?

No basta con apagar: hay que **cambiar el patrón** de las patas sanas, mantener el centro de masa dentro del
apoyo y gestionar el transitorio. Eso es control tolerante a fallas `[F107·s02]`.

## 2 · Para qué te sirve

- **Sistemas:** diseñarás una máquina de estados con modos `NORMAL`, `DEGRADADO_1`, `DEGRADADO_2` y sus
  condiciones de transición; verás el costo de cambiar de configuración en caliente.
- **Electromecánica:** entenderás por qué una pata bloqueada no es solo «un motor menos»: cambia la
  geometría del apoyo, la corriente y el torque.
- **Ambas:** aprenderás a distinguir «seguir funcionando» de «seguir funcionando bien».

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Definir control tolerante a fallas y modo degradado.
2. Explicar por qué hay 16 plantillas.
3. Describir el cambio de sinapsis y su transitorio.
4. Explicar por qué se toleran una o dos fallas, una por plano sagital.
5. Comparar un robot con 6, 5 y 4 patas activas.
6. Reconocer el límite de la detección física en el prototipo.

## 4 · Ideas clave

### 4.1 Detectar no es tolerar

La secuencia completa es:

```text
detectar → aislar → reconfigurar → supervisar
```

- **Detectar:** saber que algo falla.
- **Aislar:** saber qué pata o actuador falla.
- **Reconfigurar:** cambiar la plantilla T y la secuencia.
- **Supervisar:** verificar que el nuevo patrón mantiene el equilibrio `[F107·s02]`.

Si el sistema detecta pero no tiene una plantilla alternativa, no tolera. Si tiene la plantilla pero no
detecta, tampoco. La tesis separa explícitamente ambos problemas.

### 4.2 La reconfiguración

En la CNN, la marcha está codificada en T. Cambiar de marcha es **cambiar T** `[F107·s02]`. El
algoritmo genético encuentra las T fuera de línea; el microcontrolador las guarda y las selecciona según la
falla `[F107·s03]`. Por eso el sistema necesita una **tabla de plantillas**:

| Plantilla | Fallas | Patas activas |
|---|---|---:|
| T_normal | Ninguna | 6 |
| T_L1 | L1 | 5 |
| T_L3 | L3 | 5 |
| T_R3 | R3 | 5 |
| T_L1_R2 | L1 y R2 | 4 |
| … | … | … |

La tesis habla de **15 fallas probables** y **16 plantillas** (la normal más 15) `[F107·s02] [F107·s03]`.

### 4.3 El transitorio

Cambiar T no es instantáneo: las seis neuronas deben volver a sincronizarse. En las simulaciones de la tesis,
ese transitorio dura aproximadamente **40–50 ciclos** `[F107·s03] [F108·s04]`. En un robot real, ese lapso
puede ser suficiente para perder el equilibrio. La tesis propone:

- inhibir los actuadores mientras se sincroniza;
- usar un *Motor Map Controller* (MMC) que cambie los parámetros gradualmente `[F107·s03]`.

La lección: **la transición es parte del control**. No basta con que el patrón final sea estable.

### 4.4 Modo degradado

El robot sigue caminando con menos patas, pero:

- el periodo aumenta;
- el apoyo se reduce;
- el consumo y el torque cambian;
- la velocidad máxima disminuye `[F107·s02]`.

En la tesis, el prototipo podía caminar con 6, 5 y 4 patas `[F107·s05]`. Esa es la definición de andar
degradado: no se recupera el rendimiento normal, se mantiene la función.

![Modo degradado y reconfiguración](../site/media/wiki/hexapodo/fdi_ftc_arquitectura.png)

### 4.5 Límites

- Se toleran **una o dos fallas**, con una por plano sagital `[F107·s02]`.
- No se tolera una falla arbitraria ni tres patas fuera de servicio.
- El prototipo **no cerró la detección física** `[F107·s05]`.
- El simulador **no detecta**: el usuario marca la falla `[F109·s01]`.
- Las plantillas se calcularon para un modelo; la mecánica real puede introducir diferencias.

## 5 · Ejemplo trabajado

**Situación.** El robot camina con la plantilla normal. Se bloquea R3. ¿Qué debe pasar?

**Solución.**

1. La pata R3 reporta bloqueo (en el prototipo, esto quedó como trabajo abierto).
2. El cerebelo aísla R3.
3. El cerebelo pide la plantilla `T_R3`.
4. El CPG cambia T; R3 se inhibe.
5. Las patas L2 y R1 alargan su paso para compensar (según el preset del simulador).
6. El robot camina en modo degradado con cinco patas activas.

**Pregunta.** ¿Qué pasa si, antes de terminar la reconfiguración, falla R1? El sistema tendría dos fallas
en el mismo plano sagital (R3 y R1), lo que está fuera del alcance de la tesis. Ese es un caso de diseño
para trabajo futuro.

## 6 · Práctica guiada

**Objetivo:** comparar la marcha normal con las marchas degradadas.

1. Carga **Marcha Normal** y observa el patrón. Anota el número de patas activas.
2. Carga **Una Falla (R3)**. Observa qué patas compensan. ¿El periodo cambia?
3. Carga **Dos Fallas (L1 y R2)**. Observa el patrón. ¿Queda una marcha tipo cuadrúpedo?
4. Optimiza cada preset con GA. Anota el MSE final.
5. Compara los tres MSE. ¿Por qué el de dos fallas es más alto?
6. Escribe una tabla de estados `NORMAL`, `DEGRADADO_1`, `DEGRADADO_2` con eventos y acciones.
7. Diseña una regla de seguridad: ¿qué harías si la reconfiguración tarda más de lo esperado?

**Producto:** una tabla de estados y una conclusión sobre el costo de la tolerancia.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Creer que «tolerante a fallas» significa tolerar cualquier falla | La tesis demuestra una o dos, una por plano sagital. |
| Pensar que el cambio de T es instantáneo | Hay un transitorio de 40–50 ciclos. |
| Confundir «apagar la pata» con «reconfigurar» | Reconfigurar cambia el patrón de las patas sanas. |
| Decir que el simulador detecta fallas | El usuario las marca. |
| Ignorar el consumo | Menos patas no siempre significa menos corriente por pata; el torque cambia. |
| No registrar la transición | La transición es un riesgo de seguridad. |

## 8 · Autoevaluación

1. ¿Qué significa modo degradado?
2. ¿Cuántas plantillas hay y por qué?
3. ¿Cuánto dura el transitorio de cambio de patrón?
4. ¿Por qué se toleran una o dos fallas y no tres?
5. ¿Qué hace el cerebelo en la reconfiguración?
6. ¿Qué diferencia hay entre detectar y reconfigurar?
7. ¿Qué propones para gestionar el transitorio?

**Respuestas.** 1) Seguir caminando con menos patas y menor rendimiento. 2) 16: 1 normal + 15 fallas
probables. 3) Aproximadamente 40–50 ciclos en la simulación. 4) Porque con tres patas fuera de servicio
el apoyo y el equilibrio ya no se garantizan con el diseño actual; la tesis se limita a una o dos, una por
plano. 5. Aísla la pata, inhibe su movimiento y pide la nueva plantilla. 6. Detectar es saber que hay una
falla; reconfigurar es cambiar el patrón para seguir. 7. Inhibir los actuadores durante el transitorio o
usar un MMC que cambie los parámetros gradualmente.

## 9 · Para profundizar

- F107, secciones 2.3, 2.5.2, 3.1, 3.2 y 5.1.
- F108, sección 4.
- F113 y F116 para los antecedentes y el estado actual de la tolerancia a fallas.
- F109 para experimentar con los presets.
