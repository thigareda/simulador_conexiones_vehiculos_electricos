# 31 · M02 · Ritmo que nace del cuerpo: generadores centrales de patrones

> **Resumen didáctico.** Entiende el CPG como un conjunto de osciladores acoplados que produce el ritmo de la marcha y lo sincroniza entre las seis patas.


## 1 · Pregunta de ingeniería

> ¿Cómo logra un insecto mover seis patas en una secuencia coordinada sin que un «cerebro central» calcule
> cada articulación en cada instante?

La respuesta es un **generador central de patrones (CPG)**: un circuito que produce un ritmo por sí mismo y
que puede ser modulado por la información sensorial `[F107·s02]`. En el robot, ese circuito será una red
neuronal celular.

## 2 · Para qué te sirve

- **Sistemas:** un CPG es un sistema dinámico con estados, acoplamientos y una salida periódica. Es un buen
  modelo para entender osciladores acoplados, redes y control descentralizado.
- **Electromecánica:** un CPG puede implementarse con circuitos analógicos (amplificadores operacionales,
  condensadores, resistencias) o con software embebido. Entenderás por qué una red de osciladores puede
  sustituir a un generador de señales.
- **Ambas:** el CPG es el puente entre «querer caminar» (decisión de alto nivel) y «mover los servos»
  (señal de bajo nivel).

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Definir CPG y distinguir sus tres funciones: generar el ritmo, formar el patrón y modularlo con
   sensores.
2. Explicar por qué un CPG no es un simple generador de onda fija.
3. Describir el acoplamiento excitatorio e inhibitorio entre neuronas.
4. Identificar en el robot los cuatro agentes que rodean al CPG: córtex, cerebelo, CPG y pata.
5. Observar en el simulador la diferencia entre el arranque y el régimen periódico.
6. Explicar por qué el cambio de patrón requiere un transitorio.

## 4 · Ideas clave

### 4.1 El CPG en el insecto

El esquema biológico es una jerarquía `[F107·s02]`:

1. el **sistema nervioso central** produce programas motores básicos;
2. un **estímulo sensorial** modifica la salida del generador;
3. las **neuronas generadoras de movimiento local** producen las señales de tiempo que activan los
   músculos;
4. los **músculos** ejecutan la contracción.

El CPG no «decide» hacia dónde caminar. Genera el ritmo base; el contexto sensorial y las órdenes de
nivel superior ajustan frecuencia, amplitud y fase. Por eso se dice que el ritmo **emerge** del circuito y
se **modula** desde arriba `[F107·s02]`.

![El bucle del CPG y su traducción al robot](../site/media/wiki/hexapodo/cpg_bucle.png)

### 4.2 Tres funciones que no hay que confundir

| Función | Pregunta | En el robot |
|---|---|---|
| Generación del ritmo | ¿Cuándo toca el siguiente paso? | Oscilación autónoma de las células CNN. |
| Formación del patrón | ¿Qué pata se mueve y en qué orden? | Matriz de sinapsis T; seis células acopladas. |
| Modulación | ¿Qué cambia con el terreno, la carga o una falla? | Agentes de nivel superior; FDI; cambio de plantilla. |

Un error común es pedirle al CPG que haga las tres cosas «a la vez» sin separar responsabilidades. En la
tesis, el CPG genera el patrón; el cerebelo detecta y decide la nueva secuencia; el córtex fija la meta
`[F107·s02]`.

### 4.3 Acoplamiento: la sinapsis como relación

Cada neurona del CPG puede influir en sus vecinas. La fuerza y el signo de esa influencia determinan la
fase y la forma de la oscilación. En el modelo de la tesis, el acoplamiento se escribe como un término
lineal `ε·y` en la ecuación de la neurona receptora `[F107·s02]`.

- Un acoplamiento **positivo** empuja el estado de la neurona receptora hacia arriba (excitación, según la
  ecuación).
- Un acoplamiento **negativo** lo empuja hacia abajo (inhibición).
- La **posición** de la conexión (qué axón de qué célula) determina a qué estado llega la influencia.

No hace falta que todas las neuronas se conecten con todas. En la tesis, la matriz de 6 × 12 contiene las
conexiones que el algoritmo genético encontró; la diagonal se mantiene en cero para evitar auto-conexión
`[F107·s02] [F107·s03]`.

### 4.4 ¿Por qué una CNN y no un generador de señales?

Un generador de funciones puede producir seis senoides desfasadas, pero no cambia de patrón solo porque
una pata falla. La CNN ofrece `[F107·s02]`:

- dinámica no lineal que puede producir **auto-ondas**;
- acoplamiento local que se puede reorganizar;
- una plantilla de sinapsis que se puede **cambiar**;
- un modelo matemático que se puede implementar en un microcontrolador.

La CNN es, en palabras simples, un **circuito de osciladores acoplados** que se puede reconfigurar. El CPG
es el uso que le damos: generar el ritmo de la marcha.

![Diagrama original del CPG](../site/media/wiki/hexapodo/F01_fig01_cpg_bloques.png)

*Figura original: F107·Fig. 1. Relación entre el estímulo sensorial, el control de neuronas y las neuronas
generadoras de movimiento local.*

### 4.5 Arranque, sincronización y cambio de patrón

Cuando la red se enciende, las seis neuronas no comienzan sincronizadas. Hay un **transitorio** de
arranque; en las simulaciones de la tesis se observa que el cambio de sinapsis también produce un
transitorio de aproximadamente **40–50 ciclos** `[F107·s03] [F108·s04]`. En el robot real, ese lapso puede
desestabilizar la marcha. La tesis propone dos estrategias:

1. inhibir los actuadores durante el transitorio;
2. usar un *Motor Map Controller* que cambie los parámetros gradualmente `[F107·s03]`.

Ese es un tema de ingeniería de control, no solo de redes neuronales: la transición importa tanto como el
régimen permanente.

## 5 · Ejemplo trabajado

**Situación.** Se tienen dos neuronas acopladas. La neurona A excita a B y B inhibe a A. ¿Qué se espera?

**Razonamiento.** Mientras A está activa, empuja a B; cuando B se activa, inhibe a A; como la inhibición
tarda un poco en actuar, el sistema no se queda en un estado fijo: alterna. Ese mecanismo de
excitación–inhibición con retardo es una de las formas más simples de generar un ritmo. Al cambiar la fuerza
de acoplamiento, cambia la frecuencia y la relación de fase `[F107·s02]`.

**Conclusión.** El ritmo no está «guardado» en una tabla; es una propiedad del circuito. Por eso, para
cambiar la marcha, se cambian las sinapsis y no solo la frecuencia de un reloj.

## 6 · Práctica guiada

**Objetivo:** distinguir generación, formación y modulación del patrón.

1. Abre el simulador y carga **Marcha Normal**.
2. Observa las seis ondas. ¿Todas tienen la misma frecuencia? ¿Están en fase?
3. Localiza el intervalo inicial en el que las ondas todavía no se estabilizan.
4. Cambia a **Una Falla (R3)**. ¿Qué le pasa a la fila R3? ¿Qué les pasa a L2 y R1?
5. Vuelve a **Marcha Normal** y compara el periodo de un ciclo con el de la marcha con dos fallas.
6. Escribe una hipótesis: ¿por qué el patrón con dos fallas es más lento?

**Producto:** un párrafo que responda: «el CPG no programa la marcha; la marcha es una propiedad del
circuito acoplado que se modula desde arriba».

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Creer que el CPG es un generador de seis senoides fijas | El CPG es un circuito dinámico; la forma de onda y la fase dependen del acoplamiento `[F107·s02]`. |
| Pensar que la CNN es una red convolucional | Es una red **celular**: células acopladas localmente `[F111·s01]`. |
| Ignorar el transitorio | El cambio de patrón tarda decenas de ciclos; hay que gestionarlo `[F107·s03]`. |
| Confundir «CPG» con «controlador central» | El CPG genera el ritmo; la decisión y la modulación vienen de otros agentes. |
| Suponer que más neuronas siempre mejor | En la tesis, seis neuronas son el mínimo para mover los actuadores; más neuronas podrían dar movimientos más suaves, pero aumentan el costo de búsqueda `[F107·s05]`. |

## 8 · Autoevaluación

1. ¿Qué tres funciones cumple un CPG?
2. ¿Por qué el CPG no es un generador de señales fijo?
3. ¿Qué significa que un acoplamiento sea excitatorio o inhibitorio?
4. ¿Cuál es el papel del estímulo sensorial?
5. ¿Cuánto dura aproximadamente el transitorio de cambio de patrón según la tesis?
6. ¿Por qué se eligió una CNN como sustrato del CPG?

**Respuestas.** 1) Generar el ritmo, formar el patrón y modularlo. 2) Porque su salida depende del
acoplamiento y de las entradas; no es una tabla de senoides. 3) Que empuja el estado de la neurona
receptora hacia arriba o hacia abajo (según la convención de la ecuación). 4) Ajusta la salida del
generador. 5) Alrededor de 40–50 ciclos en la simulación de la tesis. 6) Porque produce auto-ondas, se
puede reconfigurar y cabe en un modelo embebible.

## 9 · Para profundizar

- F107, secciones 2.1, 2.3, 2.7 y 3.1.
- F112 (Arena y Fortuna, 2002) para el antecedente de CNN y locomoción.
- F114 (Frasca, Arena y Fortuna, 2004) para el marco de control emergente.
