# 4 · Arquitectura y funcionamiento del vehículo completo

> **Resumen didáctico.** Un vehículo eléctrico no es un auto de combustión con otro motor: es otra arquitectura, con una cadena de energía que va de la red a las ruedas y regresa al frenar. Entender esa cadena, sus bloques y sus tres tipos de conexión permite leer cualquier diagrama antes de tocar un conector.

## Conceptos clave

- **Cadena de energía.** Recorrido único: red, OBC, batería, PDU, MCU, motor, reductor y ruedas, con retorno al frenar [F30·s17].
- **PDU.** Reparte la alta tensión, protege con fusibles y relés, detecta fugas y precarga el condensador del MCU [F30·s26].
- **MCU.** Tres capas —control, accionamiento y potencia— con puente trifásico de seis IGBT o SiC MOSFET [F30·s11].
- **BMS.** Mide celda por celda, calcula el SOC, equilibra, protege e informa [F30·s12].
- **OBC.** Convierte la CA de la red en CC; potencia típica de 7 a 11 kW [F30·s13].
- **DC/DC.** Baja los 400 V del paquete a 12 V para tablero, luces y relés; de 1 a 3 kW [F30·s13].
- **VCU.** Decide par, velocidad y reparto de freno; la MCU ejecuta [F30·s14].
- **Frenada regenerativa.** El motor pasa a generador; siempre convive con el freno hidráulico [F30·s31].

## Desarrollo

### Seis bloques y tres tipos de conexión

Cada bloque se conserva o se sustituye según su función ([F30·s07]). El chasis es la base; sobre ella se montan tracción, energía, control y auxiliares.

| # | Bloque | Componentes | Función | Fuente |
| --- | --- | --- | --- | --- |
| 0 | Chasis y carrocería | Base estructural | Se conserva del auto tradicional | [F30·s07] |
| 1 | Motor de tracción | Motor, MCU, reductor, ruedas | Convierte electricidad en movimiento y viceversa | [F30·s07] |
| 2 | Fuente de energía | Batería, BMS, OBC, DC/DC | Almacena y acondiciona la energía | [F30·s07] |
| 3 | Controlador | VCU | Decide y reparte | [F30·s07] |
| 4 | Auxiliares | Dirección, A/C, freno, tablero, luces | Hace usable el vehículo | [F30·s07] |

Entre bloques solo hay tres conexiones: **mecánica** (movimiento), **eléctrica** (corriente) y **de comunicación** (datos por CAN) [F30·s07]; si un elemento no encaja en ninguna, el diagrama está mal. Tampoco es el mismo coche con otro motor: desaparecen depósito, escape, embrague y motor de arranque; aparecen celdas, OBC, PDU y BMS [F30·s06]. Sin vacío, el freno necesita bomba propia; sin calor gratuito, la calefacción usa PTC de 3 a 6 kW o bomba de calor de COP 2 a 3 [F30·s15] [F30·s16].

### La cadena de energía

En carga, la red entrega 230 V de CA al OBC, que los vuelve CC; la PDU reparte; la MCU convierte a CA trifásica; el motor entrega par y el reductor lo lleva a las ruedas. Una rama de la PDU alimenta el DC/DC, que sostiene la red de 12 V [F30·s17]. Al acelerar se encadenan cinco pasos en 10 a 50 ms: pedal, VCU que consulta al BMS, MCU que conmuta, motor y reductor [F30·s18]. La marcha atrás invierte el orden de fases en la MCU [F30·s18]. El motor es reversible, con eficiencia de 90 a 95 % frente a 30 a 35 % del de combustión [F30·s10]; entrega par desde 0 rpm y gira hasta unos 15 000 rpm, así que basta una sola velocidad [F30·s20].

### Autonomía y frenada: dos cálculos del mismo sistema

La autonomía se declara por ciclo, no por velocidad constante. NEDC sobreestima; WLTC es el más realista y CLTC favorece al eléctrico [F30·s23]. Se oponen cuatro fuerzas: rodadura, aerodinámica, pendiente e inercia. La aerodinámica crece con el cuadrado de la velocidad: a 120 km/h cuesta unas cuatro veces más que a 60 km/h [F30·s24]. Con 1 700 kg, 4 m², CD de 0,35, rodadura de 0,015, rendimientos de 0,92 y 0,90, paquete de 50 kWh, descarga de 0,95 y 80 % utilizable, resultan 488,2 N, 31,5 kWh y 232 km [F30·s25]. Las eficiencias se multiplican en cascada; nunca se suman [F30·s25].

Al frenar, el motor genera y devuelve energía por el mismo camino. La frenada es un **sistema doble**, regenerativo más hidráulico, coordinado por la VCU. Regenerar no basta: a muy baja velocidad no hay par, una batería llena o fría no acepta carga y una emergencia exige más par del que hay [F30·s31]. Sin vacío hacen falta además bomba de vacío, depósito y servofreno [F30·s31].

| SOC del paquete | Recuperación disponible |
| --- | --- |
| Mayor a 0,80 | Cancelada: la batería no absorbe más |
| 0,70 a 0,80 | Limitada por corriente de carga del BMS |
| Menor a 0,70 | Libre |
| Temperatura alta | Detenida por protección |

([F30·s32])

En un sedán urbano, de 2 947 kJ de frenada 1 287 kJ —el 44 %— se pierden en pastillas; rodadura 1 130 kJ y aerodinámica 530 kJ [F30·s29]. Recuperar aporta 10 a 30 % más autonomía en ciudad y 15 % menos consumo [F30·s19].

### Galería y esquemas del tema

:::anim flujo-energia-bev "Animación interactiva · Flujo bidireccional de energía en BEV: tracción vs frenado regenerativo [F30·s17]"

![Esquema de la lámina «II. Vehículo eléctrico híbrido».](../site/media/wiki/f04/s62_52_4_cuarto_metodo_de_clasificacion.png "Fig. 04.1 · Esquema de la lámina «II. Vehículo eléctrico híbrido». [F37·s62] · Confianza B")

![Esquema de la lámina «I. Vehículo eléctrico a batería».](../site/media/wiki/f04/s36_35_fusible.png "Fig. 04.2 · Esquema de la lámina «I. Vehículo eléctrico a batería». [F37·s36] · Confianza B")

![Esquema de la lámina «I. Vehículo eléctrico a batería».](../site/media/wiki/f04/s04_07_sistema_de_visualizacion_de_informacion.png "Fig. 04.3 · Esquema de la lámina «I. Vehículo eléctrico a batería». [F37·s04] · Confianza B")

![Esquema de la lámina «I. Vehículo eléctrico a batería».](../site/media/wiki/f04/s13_17_carga_desde_la_red_electrica.png "Fig. 04.4 · Esquema de la lámina «I. Vehículo eléctrico a batería». [F37·s13] · Confianza B")

![Animación del servofreno de vacío en vehículo](../site/media/wiki/f04/servofreno_vacio.gif "Fig. 04.G1 · Principio de funcionamiento del servofreno [F37·s49] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Autonomía del ejercicio resuelto | 232 km | [F30·s25] |
| Energía útil del paquete | 31,5 kWh | [F30·s25] |
| Eficiencia del motor de tracción | 90 a 95 % | [F30·s10] |
| Potencia típica del OBC | 7 a 11 kW | [F30·s13] |
| Pérdida en pastillas al frenar | 1 287 kJ de 2 947 kJ (44 %) | [F30·s29] |

## Errores frecuentes

- **«El motor eléctrico necesita caja de cambios.»** No: par desde 0 rpm y una relación fija bastan [F30·s20] [F30·s48].
- **«La alta tensión va directo de la batería al motor.»** No: en medio está la PDU [F30·s26] [F30·s48].
- **«Con 400 V no hace falta batería de 12 V.»** No: sin 12 V nadie cierra los relés [F30·s48].
- **«El regenerativo detiene el coche solo.»** No: a baja velocidad no hay par [F30·s31] [F30·s48].
- **«El OBC es el cargador rápido.»** No: un cargador de 120 kW es una máquina externa que entrega CC y se salta el OBC [F30·s13].

## Demo relacionada

En el simulador de cableado BEV, el estudiante reconstruye la cadena de alta tensión —OBC, batería, PDU, MCU, motor y reductor— y añade la rama de 12 V con su DC/DC, etiquetando cada enlace como mecánico, eléctrico o de comunicación. Después, en el diagrama de principios, traza los tres caminos sobre el mismo esquema: carga desde la red, propulsión hacia las ruedas y recuperación de regreso al paquete. La prueba: ninguna conexión sin tipo y un retorno regenerativo que reutiliza los componentes de la propulsión.
