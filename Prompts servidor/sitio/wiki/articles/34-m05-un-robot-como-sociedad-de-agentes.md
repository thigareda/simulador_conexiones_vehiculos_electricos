# 34 · M05 · Un robot como sociedad de agentes

> **Resumen didáctico.** Modela el robot como una sociedad de agentes que detecta, aísla y reconfigura la marcha, y reconoce los límites de esa arquitectura.


## 1 · Pregunta de ingeniería

> ¿Cómo se organiza el software de un robot con 12 actuadores para que una falla local no se convierta en
> una falla de todo el sistema?

La respuesta de la tesis es **dividir el control en agentes**: córtex, cerebelo, CPG y pata. Cada agente
tiene una responsabilidad, una interfaz y una forma de reportar lo que ocurre `[F107·s02]`. El agente no es
un personaje antropomórfico ni un modelo de lenguaje: es un módulo de software con un contrato.

## 2 · Para qué te sirve

- **Sistemas:** es una introducción a arquitectura de software distribuida: responsabilidades, mensajes,
  acoplamiento, fallas de comunicación y pruebas.
- **Electromecánica:** es una forma de separar potencia, control y monitoreo. El agente pata convive con el
  servo y el sensor; el agente CPG calcula el patrón; el cerebelo decide.
- **Ambas:** aprenderás a diseñar un sistema que detecte un problema y cambie de estrategia sin apagarse.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Definir agente en el contexto de esta tesis.
2. Nombrar los cuatro agentes y su responsabilidad.
3. Explicar el flujo de una falla desde la pata hasta el cambio de patrón.
4. Comparar una arquitectura centralizada con una distribuida.
5. Identificar el agente que debe inhibir una pata fallida.
6. Diseñar un mensaje con campos mínimos para reportar una falla.

## 4 · Ideas clave

### 4.1 Los cuatro agentes

| Agente | Responsabilidad | Analogía |
|---|---|---|
| Córtex motor | Decide la acción; percibe el entorno. | El «qué quiero hacer». |
| Cerebelo | Marca la secuencia; detecta y aísla fallas; inhibe la pata fallida. | El «cómo lo coordino y qué hago si algo se rompe». |
| CPG | Configura las sinapsis y genera el patrón. | El «ritmo». |
| Pata | Activa los servos, monitorea y reporta. | El «músculo que siente». |

La tesis los describe como un sistema multiagente con tres áreas: monitoreo, control tolerante a fallas e
interfaz con el entorno `[F107·s02]`.

![Arquitectura de agentes y tolerancia a fallas](../site/media/wiki/hexapodo/fdi_ftc_arquitectura.png)

### 4.2 El flujo de una falla

```text
1. La pata detecta un bloqueo o una señal anómala.
2. El agente pata reporta al agente cerebelo.
3. El cerebelo identifica la pata (FDI) y decide si puede seguir.
4. Si puede, pide al CPG una plantilla sin esa pata.
5. El CPG cambia la sinapsis; la pata fallida se inhibe.
6. El robot continúa en modo degradado.
```

Ese flujo es el corazón de la tolerancia a fallas `[F107·s02]`. La **FDI** responde «¿hay falla y dónde?»;
el **FTC** responde «¿cómo sigo?». No son sinónimos.

### 4.3 Centralizado vs. distribuido

| | Centralizado | Distribuido en agentes |
|---|---|---|
| Decisión | Un solo controlador | Responsabilidades separadas |
| Fallas | Una falla puede afectar todo | Una falla local se puede aislar |
| Complejidad | Un bloque grande | Varios contratos pequeños |
| Pruebas | Difíciles de aislar | Cada agente se puede probar por separado |
| Comunicación | Interna | Mensajes con formato y latencia |

La tesis usa agentes porque el robot tiene 12 actuadores y varias tareas simultáneas: mover, monitorear,
detectar, reconfigurar. Dividir permite analizar cada parte y aislar fallas `[F107·s02]`.

### 4.4 La pata como agente

El agente pata hace tres cosas `[F107·s02]`:

1. **Actúa:** convierte la salida de la CNN en PWM para dos servos.
2. **Monitorea:** mide corriente o señal de activación.
3. **Reporta:** informa al cerebelo si algo no coincide.

El prototipo implementó el agente pata en microcontroladores esclavos. En la versión final de la CNN
digital, el PIC maestro calcula la dinámica y el PWM, y los esclavos se encargan de sensar y de aplicar el
PWM, sincronizados por una orden de paso `[F107·s04]`.

### 4.5 Qué significa «inhibir» una pata

Inhibir no siempre es «apagar». En el firmware, una pata marcada con falla deja de actualizar su PWM y
conserva un valor de resguardo; la pata se excluye del ciclo activo `[F110·s01]`. En el simulador,
la fila de la pata fallida se marca y se excluye del error; la neurona sigue simulándose, pero el patrón
objetivo ya no le exige caminar `[F109·s01]`.

## 5 · Ejemplo trabajado

**Situación.** L2 reporta un bloqueo durante la marcha normal. Escribe la secuencia de mensajes y el
cambio de estado.

**Solución.**

1. **Pata L2 → cerebelo:** `{"agente":"pata","pata":"L2","evento":"bloqueo","t":128}`.
2. **Cerebelo:** valida que la falla sea persistente; no cualquier pico de corriente es una falla.
3. **Cerebelo → CPG:** `{"nueva_plantilla":"sin_L2","modo":"degradado"}`.
4. **CPG:** carga la plantilla T correspondiente y reinicia la sincronización.
5. **Pata L2:** recibe la orden de inhibirse.
6. **Córtex:** mantiene la meta de avance.

**¿Qué puede salir mal?** Que el mensaje no incluya la pata, que el cerebelo no distinga un pico de
corriente de un bloqueo real, que el CPG no tenga una plantilla para esa falla o que la transición dure
demasiado. Cada uno de esos riesgos es un requisito de diseño.

## 6 · Práctica guiada

**Objetivo:** trazar el flujo de información y diseñar un estado.

1. Dibuja en una hoja los cuatro agentes y las flechas de la figura de arquitectura.
2. Coloca un punto rojo en el lugar donde se detecta la falla.
3. Sigue la flecha hasta el CPG. Escribe en cada flecha el mensaje que lleva.
4. Define un estado nuevo: `DEGRADADO_1`. ¿Qué condiciones lo habilitan? ¿Qué condiciones lo sacan?
5. Escribe la tabla de transición:

| Estado | Evento | Siguiente estado | Acción |
|---|---|---|---|
| NORMAL | falla L2 | DEGRADADO_1 | inhibir L2; cargar T_sin_L2 |
| DEGRADADO_1 | falla R1 | DEGRADADO_2 | inhibir R1; cargar T_sin_L2_R1 |
| DEGRADADO_1 | recuperación | NORMAL | re-sincronizar; cargar T_normal |

6. ¿Qué pasa si el robot está en `DEGRADADO_2` y falla una tercera pata? La tesis no lo cubre; ese es un
   límite que debes registrar.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Creer que «agente» es un chatbot | Aquí es un módulo de software con responsabilidad e interfaz. |
| Hacer que el agente pata decida el patrón | La pata monitorea y actúa; el CPG genera el patrón. |
| Confundir FDI con FTC | FDI detecta y aísla; FTC reconfigura para operar. |
| No definir el formato del mensaje | Un mensaje sin pata, evento y tiempo no se puede procesar. |
| Suponer que el agente pata sabe si hay falla sin sensor | El prototipo no cerró la detección física `[F107·s05]`. |

## 8 · Autoevaluación

1. ¿Cuáles son los cuatro agentes y su responsabilidad?
2. ¿Qué agente decide la nueva secuencia?
3. ¿Qué agente genera el patrón?
4. ¿Qué diferencia hay entre FDI y FTC?
5. ¿Qué significa inhibir una pata?
6. ¿Cuál es el riesgo de una arquitectura centralizada?
7. ¿Qué campos mínimos debe tener un mensaje de falla?

**Respuestas.** 1) Córtex (meta), cerebelo (secuencia/FDI), CPG (sinapsis/patrón), pata (actuación y
monitoreo). 2) El cerebelo. 3) El CPG. 4) FDI detecta y aísla; FTC reconfigura y mantiene la operación.
5) Excluir la pata del ciclo activo y dejarla en un estado de resguardo. 6) Una falla local puede afectar
todo el control. 7) Agente, pata, evento, tiempo y, si aplica, severidad o causa probable.

## 9 · Para profundizar

- F107, secciones 2.7 y 4.2.4.
- F109, `src/services/cnnEngine.js` y `src/components/patternEditor.js`.
- F113 para el antecedente de marchas tolerantes a fallas.
- F115 para el marco de diagnóstico basado en modelos.
