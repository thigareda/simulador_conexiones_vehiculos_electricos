# 2 · Fundamentos de electricidad y electrónica

> **Resumen didáctico.** Este tema explica qué hace cada semiconductor del vehículo, cómo se transforma la corriente entre CA y CC y con qué se protege y se mide una instalación de alta tensión. Sin estas bases no se lee un diagrama ni se justifica una intervención.

## Conceptos clave

- **Diodo.** Unión P-N que conduce en un solo sentido, del ánodo al cátodo. Cae 0,7 V en silicio y 0,2 V en germanio. [F2·s04] [F2·n10]
- **LED.** Diodo que emite luz con unos 5 mA; se opera entre 3 y 20 mA y siempre lleva resistencia limitadora. [F2·s11]
- **Transistor bipolar (BJT).** Una corriente pequeña de base gobierna una mayor; amplifica y conmuta. [F2·s15]
- **MOSFET.** Interruptor mandado por tensión, con puerta aislada por una capa de SiO2; conmuta miles de veces por segundo. [F2·s17] [F2·s18]
- **IGBT.** Unión de transistor de cristal y MOSFET. En un eléctrico a batería es el componente más caro después del pack. [F2·s19]
- **Rectificación e inversión.** La primera pasa CA a CC; la segunda, CC a CA. [F2·s21]
- **Troceado.** Conversión CC→CC; el circuito se denomina troceador. [F2·s21]
- **Fusible.** Protección contra cortocircuitos más simple y eficaz; su hilo se funde ante una sobrecarga grave. [F2·s24]
- **Contactor (relé de alta tensión).** Relé que abre o cierra por mando eléctrico; se rotula K, KA o KH —la H indica AT— y su cable de control llega del BMS. [F2·s22] [F2·s23]
- **Megóhmetro.** Medidor de aislamiento con terminales L, E y G; tras medir se descarga el equipo 2 a 3 min. [F2·s25] [F2·s29]

## Desarrollo

### Del diodo al IGBT: qué conmuta y a qué costo

Todo empieza en la unión P-N. El diodo conduce del ánodo al cátodo y bloquea al revés; esa asimetría sostiene la rectificación. Para probarlo con el multímetro se usan R×100 o R×1K, nunca R×10K, cuya tensión daña el componente [F2·s10]. El LED ilumina desde 5 mA y se quema por encima de 20 mA, de ahí la resistencia limitadora: con 5 V y un LED rojo de 1,8 V, la resistencia absorbe 3,2 V y 300 Ω dejan pasar unos 10 mA, valor adecuado [F2·s13].

El BJT resuelve otra función: una corriente pequeña de base controla una grande de colector, y sirve para amplificar o conmutar [F2·s15]. El MOSFET añade control por tensión y velocidad; su puerta queda aislada del canal por una capa de SiO2, sin contacto eléctrico con fuente ni drenador [F2·s18]. El IGBT combina ambas tecnologías y gana en tensión, a cambio de velocidad.

| Criterio | MOSFET | IGBT | Fuente |
| --- | --- | --- | --- |
| Frecuencia de conmutación | superior a 100 kHz | inferior a 25 kHz | [F2·s20] |
| Tensión de entrada | inferior a 250 V | superior a 400 V | [F2·s20] |
| Potencia de salida | en casos de menor potencia | en casos de mayor potencia | [F2·s20] |

La tabla se lee como regla de selección: por debajo de 250 V y con conmutación rápida, MOSFET; por encima de 400 V y con corriente grande, IGBT [F2·s20]. El costo acompaña: los módulos se fabrican para 1200 V o 1700 V y de 300 A a 1200 A [F2·n19].

### Las cuatro conversiones de la energía

Nombrar la conversión permite leer el diagrama sin adivinar. Si el bloque recibe CA y entrega CC es un rectificador; si recibe CC y entrega CA, un inversor. La conversión de frecuencia trabaja CA contra CA y el troceado, CC contra CC [F2·s21].

| Conversión | Nombre | Circuito | Fuente |
| --- | --- | --- | --- |
| CA → CC | Rectificación | Rectificador | [F2·s21] |
| CC → CA | Inversión | Inversor | [F2·s21] |
| CA → CA | Conversión de frecuencia | Convertidor de frecuencia | [F2·s21] |
| CC → CC | Troceado (*chopper*) | Troceador | [F2·s21] |

La tabla fija el vocabulario y ordena el diagnóstico: los fallos de carga y de tracción se buscan en etapas distintas porque la conversión también lo es.

### Proteger, medir y no tocar

El fusible protege el mazo antes que nada. Su lámina es de una aleación de bajo punto de fusión y alta resistividad, como plomo-estaño, o de un conductor de sección muy pequeña, como cobre o plata; no debe fundirse en servicio normal y debe fundirse de inmediato ante un cortocircuito [F2·s24]. El relé cambia el estado del circuito cuando la excitación alcanza el valor fijado [F2·s22]; el contactor es su versión de alta tensión y la H final lo delata [F2·s23].

El megóhmetro se calibra antes de usarlo: con la manivela a 120 r/min y los terminales al aire la aguja marca infinito, y al cortocircuitar L y E marca cero [F2·s26] [F2·s27]. Se usa con el equipo desconectado, con cable unifilar separado, y no se toca nada antes de que deje de girar o de completar la descarga [F2·s29].

La regla de oro cabe en una frase: **naranja = alta tensión**, y nada se toca energizado. El orden es cortar, esperar la descarga de los condensadores, verificar ausencia de tensión y solo entonces intervenir [F30·s08] [F30·s33]. Antes de abrir un mazo, el técnico deja el MSD fuera y el contactor abierto, y trata el naranja como vivo hasta que el multímetro demuestre lo contrario.

### Galería y esquemas del tema

:::anim igbt-inversor-pwm "Animación interactiva · Puente trifásico de IGBT y síntesis PWM senoidal [F2·n19]"

![Esquema de la lámina «I. Diodo, diodo emisor de luz, transistor, transistor MOS, IGBT».](../site/media/wiki/f02/s04_05_anodo.png "Fig. 02.1 · Esquema de la lámina «I. Diodo, diodo emisor de luz, transistor, transistor MOS, IGBT». [F02·s04] · Confianza B")

![Esquema de la lámina «I. Diodo, diodo emisor de luz, transistor, transistor MOS, IGBT».](../site/media/wiki/f02/s09_14_region_p.png "Fig. 02.2 · Esquema de la lámina «I. Diodo, diodo emisor de luz, transistor, transistor MOS, IGBT». [F02·s09] · Confianza B")

![Esquema de la lámina «El esquema estructural del transistor MOS de canal N tipo enriquecimie».](../site/media/wiki/f02/s18_26_aluminio.png "Fig. 02.3 · Esquema de la lámina «El esquema estructural del transistor MOS de canal N tipo enriquecimie». [F02·s18] · Confianza B")

![Esquema de la lámina «I. Diodo, diodo emisor de luz, transistor, transistor MOS, IGBT».](../site/media/wiki/f02/s20_28_frecuencia_de_conmutacion_superior_a_100.png "Fig. 02.4 · Esquema de la lámina «I. Diodo, diodo emisor de luz, transistor, transistor MOS, IGBT». [F02·s20] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Caída del diodo de silicio | 0,7 V | [F2·n10] |
| Caída del diodo de germanio | 0,2 V | [F2·n10] |
| Corriente de trabajo del LED | 3 a 20 mA | [F2·s11] |
| Caída del LED rojo o amarillo | alrededor de 2 V | [F2·s12] |
| Frecuencia de conmutación del MOSFET | superior a 100 kHz | [F2·s20] |
| Tensión de entrada del IGBT | superior a 400 V | [F2·s20] |
| Módulos IGBT de potencia | 1200 V o 1700 V; 300 A a 1200 A | [F2·n19] |
| Tensión nominal del megóhmetro | 500 V, 1000 V, 2500 V | [F2·s25] |
| Velocidad de la manivela en la calibración | 120 r/min | [F2·s26] |
| Descarga del equipo tras medir aislamiento | 2 a 3 min | [F2·s29] |
| Sección admitida por el conector rápido | 0,08 a 4 mm² | [F2·s32] |
| Tiempo de conexión del conector rápido | 2 s | [F2·s32] |

## Errores frecuentes

- **Medir un diodo en R×10K.** Esa escala daña el tubo; hay que quedarse en R×100 o R×1K. [F2·s10]
- **Encender un LED sin resistencia.** La corriente se dispara y el diodo se quema. [F2·s11]
- **Elegir MOSFET para 400 V.** Por encima de esa tensión corresponde el IGBT. [F2·s20]
- **Medir aislamiento con el equipo energizado.** Se mide con equipo y línea desconectados. [F2·s29]
- **Tocar los terminales al terminar.** El equipo conserva carga y hay que esperar la descarga. [F2·s29]
- **Confundir un relé común con uno de AT.** La H de la designación KH señala alta tensión. [F2·s23]

## Demo relacionada

En el simulador de cableado físico BEV, el estudiante sigue el mazo naranja del pack al inversor y localiza el fusible y el contactor que protegen la línea. Después identifica la designación impresa en cada relé y comprueba con el multímetro, en escala de diodo, el sentido de conducción de un diodo del mazo. La prueba final es de seguridad: abre el MSD, intenta energizar y confirma que el contactor no cierra. Solo entonces pasa a medir aislamiento con el megóhmetro.
