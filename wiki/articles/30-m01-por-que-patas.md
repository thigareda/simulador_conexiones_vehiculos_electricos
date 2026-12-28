# 30 · M01 · Por qué patas: locomoción bioinspirada y hexápodos

> **Resumen didáctico.** Compara ruedas, orugas y patas; reconoce las seis patas, los 12 servos y la base de sustentación que exige una marcha estable.


## 1 · Pregunta de ingeniería

> ¿Por qué construir un robot con seis patas si una rueda parece más simple, más rápida y más barata?

La respuesta está en el terreno, en la redundancia y en la estabilidad. Un robot con patas puede colocar
puntos de apoyo donde una rueda no tiene tracción, levantar una pata para superar un obstáculo y seguir en
pie aunque una extremidad falle. Esa libertad tiene un costo: seis patas, doce articulaciones y una
coordinación que no se puede improvisar `[F107·s01]`.

## 2 · Para qué te sirve

- Para **Sistemas:** entender un sistema distribuido de seis agentes que deben coordinar eventos en el
  tiempo; aparecerán estados, mensajes, ciclos y fallas.
- Para **Electromecánica:** entender la relación entre geometría, centro de masa, apoyos, servomotores,
  corriente y estabilidad.
- Para cualquier ingeniería: aprender a justificar una decisión de diseño con un*benchmark* físico, no con
  una intuición.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Explicar tres ventajas y dos desventajas de la locomoción con patas frente a ruedas.
2. Identificar las seis patas, su numeración y la noción de **plano sagital**.
3. Describir por qué un hexápodo necesita al menos **tres apoyos** para no caer.
4. Leer un diagrama de marcha de 6 filas por tiempo.
5. Calcular cuántas fallas de una y de dos patas son compatibles con la marcha.
6. Reconocer que la tolerancia a fallas no es solo redundancia mecánica: también es reconfiguración de
   control.

## 4 · Ideas clave

### 4.1 Ruedas, orugas y patas

Las ruedas y las orugas son eficientes en terreno regular. Las patas son más lentas y complejas, pero
pueden:

- **elegir puntos de apoyo** discretos;
- **levantar** el cuerpo para superar obstáculos;
- **reorganizar** la marcha si una extremidad falla;
- **mantener** una base de sustentación aunque cambie el terreno `[F107·s01]`.

La biología resolvió el problema antes que la ingeniería: los insectos coordinan seis patas con tres grados
de libertad por extremidad y siguen caminando después de perder una `[F107·s01]`. El robot de esta
investigación no copia cada neurona del insecto; copia el **principio**: un generador de ritmo, una
coordinación entre patas y una adaptación del patrón cuando aparece una falla.

### 4.2 Anatomía del hexápodo

![Anatomía del hexápodo](../site/media/wiki/hexapodo/hexapodo_anatomia.png)

El prototipo de la tesis tiene `[F107·s02]`:

- **6 patas**, numeradas **L1, L2, L3** (izquierda) y **R1, R2, R3** (derecha);
- **2 grados de libertad por pata**: proximal (sube/baja) y distal (avanza/retrae);
- **12 servomotores** en total;
- dos **planos sagitales** (izquierdo y derecho): una falla tolerada por lado como máximo;
- **3 kg** de masa y una estructura que, en la tesis, se probó con 6, 5 y 4 patas `[F107·s05]`.

Cada pata es un mecanismo de dos eslabones. El servo proximal mueve la pata en el plano vertical; el distal
la proyecta hacia adelante o atrás. La combinación de ambos produce el **swing**: un movimiento que se
asemeja al remo de una canoa `[F107·s02]`.

![Secuencia de movimiento de una pata](../site/media/wiki/hexapodo/F01_fig04_pata_swing.png)

*Figura original: F107·Fig. 4. La pata pasa por cuatro fases; el pie sube, avanza, baja y empuja.*

### 4.3 Estabilidad: el centro de masa y el polígono de apoyo

Un robot está estáticamente estable si la proyección vertical de su centro de masa cae dentro del
**polígono de apoyo** que forman las patas que tocan el piso. Si el centro de masa queda fuera, el robot
vuelca, aunque todas las articulaciones funcionen perfectamente `[F107·s03]`.

Regla práctica de este proyecto: **al menos tres patas en el piso, con dos en un plano sagital y una en el
otro** `[F107·s02]`. Esa regla es la que usó el algoritmo genético para calificar el equilibrio de cada
patrón.

![Regla de estabilidad](../site/media/wiki/hexapodo/estabilidad_tripode.png)

### 4.4 Por qué el hexápodo es interesante para tolerancia a fallas

Un hexápodo tiene redundancia: si una pata falla, quedan cinco; si fallan dos en planos distintos, quedan
cuatro. El reto no es solo que las patas restantes empujen, sino que el **patrón de apoyo** cambie para
mantener el centro de masa dentro del nuevo polígono `[F107·s01]`. La tesis demuestra que un patrón
“degradado” puede seguir caminando con una o dos fallas, pero se vuelve más lento y extenso
`[F107·s02]`.

![Prototipo del hexápodo](../site/media/wiki/hexapodo/F01_fig44_robot_prototipo.png)

*Prototipo de la tesis con 12 servos y electrónica de control. Fuente: F107·Fig. 44.*

### 4.5 La aritmética de las fallas

- Fallas de **una** pata: 6 (L1, L2, L3, R1, R2, R3).
- Fallas de **dos** patas: de las 15 parejas posibles, solo **9** reparten una falla por plano sagital y
  permiten la marcha.
- Total de fallas probables: **6 + 9 = 15**.
- Plantillas: **15 degradadas + 1 normal = 16** `[F107·s02] [F107·s03]`.

Si esta aritmética no queda clara, el estudiante confundirá «15 fallas» con «16 plantillas» y arrastrará el
error a los módulos de control.

## 5 · Ejemplo trabajado

**Situación.** El robot está en una superficie plana. En el instante `t`, L1, R2 y L3 tocan el piso; L2, R1
y R3 están en el aire. ¿Es un estado estable?

**Solución.** Hay tres apoyos: dos en el plano izquierdo (L1 y L3) y uno en el derecho (R2). Se cumple «al
menos una pata en un plano y dos en el otro». El triángulo L1–R2–L3 rodea la proyección del centro de masa
del prototipo, por lo que el estado es **compatible** `[F107·s03]`. La regla de conteo del GA es una
aproximación; la comprobación geométrica completa exige construir el polígono de apoyo **(B)**.

**Contraejemplo.** Si solo tocan el piso L1 y L2 (dos patas del mismo lado), el polígono de apoyo es una
línea a la izquierda; el centro de masa del cuerpo queda fuera. El estado es **inestable**, aunque las dos
patas tengan servo y corriente.

## 6 · Práctica guiada

**Objetivo:** identificar patas, fases y apoyos en el simulador.

1. Abre el simulador CNN del área Robótica Móvil.
2. Carga el preset **Marcha Normal**.
3. Localiza las seis filas: L1, L2, L3, R1, R2, R3.
4. Observa la rejilla: ¿qué color representa AIRE? ¿Qué color representa PISO?
5. Elige tres instantes del eje de tiempo y cuenta cuántas patas están en el piso en cada uno.
6. Comprueba que en todos los instantes haya al menos tres apoyos y que se cumpla la regla de los dos
   planos.
7. Carga **Una Falla (R3)**. ¿Qué fila queda como barra continua? ¿Cómo cambia el ancho de los pasos de L2
   y R1?
8. Carga **Dos Fallas (L1 y R2)**. ¿Cuántas patas quedan útiles? ¿Qué le pasa al periodo del patrón?

**Producto:** una tabla de tres filas (instante, patas en piso, ¿cumple regla?) y una conclusión de cinco
líneas.

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Creer que negro = piso | En este proyecto **negro = AIRE** (balanceo) y blanco = PISO (apoyo) `[F107·s02]`. |
| Decir que el robot tiene 6 servos | Son **12**: dos por pata. |
| Pensar que la tolerancia a fallas es solo tener patas de repuesto | La tolerancia exige **detectar, aislar y reconfigurar** el patrón `[F107·s02]`. |
| Confundir «falla» con «plantilla» | 15 fallas probables; 16 plantillas (15 + normal). |
| Suponer que un hexápodo siempre es estable | La estabilidad depende del **apoyo** y del centro de masa en cada instante. |

## 8 · Autoevaluación

1. ¿Cuántos grados de libertad tiene cada pata y cuántos servos en total?
2. ¿Qué significa L3 y R1?
3. ¿Por qué el robot necesita al menos tres patas en el piso?
4. ¿Cuántas fallas de una pata y cuántas de dos patas son compatibles con la marcha?
5. ¿Cuántas plantillas hay en total y por qué?
6. ¿Qué representa un rectángulo negro en el diagrama de pasos?
7. Explica con tus palabras por qué la redundancia mecánica no basta para tolerar fallas.

**Respuestas.** 1) Dos grados de libertad por pata; 12 servos. 2) L3 es la pata izquierda 3; R1 es la pata
derecha 1. 3) Para que la proyección del centro de masa caiga dentro del polígono de apoyo; la regla de la
tesis pide 2 patas en un plano y 1 en el otro. 4) 6 de una pata y 9 de dos patas en planos distintos.
5) 16 = 1 marcha normal + 15 degradadas. 6) Pata en el aire (balanceo). 7) Porque el robot debe cambiar el
patrón de apoyo y la temporización; si solo tiene patas «de repuesto» pero no reconfigura, el centro de
masa puede quedar fuera.

## 9 · Para profundizar

- F107, secciones 1, 2.4, 2.6 y 5.1.
- F113 (Yang y Kim, 1998) para marchas tolerantes a fallas.
- F116, sección 3, para el estado del arte de locomoción con patas.
