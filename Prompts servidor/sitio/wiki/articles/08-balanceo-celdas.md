# 8 · Balanceo de celdas

> **Resumen didáctico.** El balanceo corrige la diferencia de carga entre grupos en serie para que el pack no quede limitado por el grupo más débil. Para un técnico en electromovilidad es una tarea doble: saber cuántas ramas debe tener un pack y distinguir una celda agotada de una falla del propio circuito de balanceo.

## Conceptos clave

- **Grupo en serie (S).** Conjunto de celdas conectadas una tras otra que suman tensión; es la unidad que el BMS mide y ecualiza. [F40·s01]
- **Paralelo (P).** Celdas unidas al mismo nodo que comparten corriente y se autoequilibran. [F40·s01]
- **Regla S.** El número de resistencias de balanceo es igual al número de grupos en serie, sin importar los paralelos. [F40·s01]
- **Balanceo pasivo.** Disipa el exceso de energía del grupo más cargado en forma de calor; solo puede descargar. [F40·s02]
- **Balanceo activo.** Transfiere energía entre grupos mediante convertidores; más eficiente y más costoso. [F40·s02]
- **Resistencia de balanceo.** Elemento que limita la corriente de descarga de una rama durante la ventana de ecualización. [F40·s01]
- **AFE.** Circuito analógico de adquisición que entrega la tensión de cada grupo al BMS. [F40·s02]
- **ΔV.** Diferencia entre el grupo más alto y el más bajo; indica si el balanceo está actuando. [F40·s02]

## Desarrollo

### La regla S frente a la tentación de multiplicar

La resistencia se instala por grupo en serie, no por celda. Las celdas en paralelo comparten nodo y se autoequilibran, así que una resistencia por celda paralela no aporta nada al resultado. De ahí la regla que ordena el conteo: número de resistencias igual a número de grupos en serie S [F40·s01].

Dos casos lo confirman. El Wuling Hongguang MINI EV, con pack ternario de 26S1P y 96 V nominales, lleva 26 resistencias de balanceo pasivo [F40·s01]. El módulo de Audi e-tron es 3S4P y 11,1 V, y el pack encadena 36 módulos en serie: tres resistencias por módulo dan 108 en total [F40·s02]. El contraste muestra por qué la regla se escribe en función de S y no del número de celdas.

| Caso | Configuración | Grupos en serie | Resistencias | Fuente |
| --- | --- | --- | --- | --- |
| Wuling Hongguang MINI EV | 26S1P · 96 V nominal | 26 | 26 | [F40·s01] |
| Módulo Audi e-tron | 3S4P · 11,1 V | 3 | 3 | [F40·s02] |
| Pack Audi e-tron completo | 36 módulos en serie | 108 | 108 | [F40·s02] |

### Dos maneras de igualar: pasivo y activo

El balanceo pasivo convierte el exceso en calor: su eficiencia es del 0 %, trabaja con 50-200 mA y tarda horas en igualar 1 Ah (unos 21 h con 47 mA) [F40·s02]. El activo mueve energía entre grupos, alcanza 80-90 % de eficiencia, opera con 1-10 A y resuelve en minutos [F40·s02]; a cambio, cuesta de 3 a 10 veces más [F40·s02].

La mayoría de los automóviles de serie usa pasivo; la máquina integrada de prueba y reparación de capacidad usa activo [F40·n02]. Con 108 grupos harían falta 108 convertidores activos, y el pasivo, al solo descargar, no puede inyectar energía a una celda: es fail-safe por diseño [F40·s02]. El grafo del corpus ya separaba ambos procedimientos [F35·s34] [F35·s35].

| Criterio | Pasivo | Activo | Fuente |
| --- | --- | --- | --- |
| Eficiencia | 0 % | 80-90 % | [F40·s02] |
| Corriente típica | 50-200 mA | 1-10 A | [F40·s02] |
| Tiempo para igualar 1 Ah | horas | minutos | [F40·s02] |
| Costo | bajo | 3-10× mayor | [F40·s02] |
| Uso típico | coches de serie | equipos de prueba, premium, packs grandes | [F40·s02] |

La cuenta del calor es P = I²·R. Con 100 mA sobre 68 Ω resultan 0,68 W por rama; con 108 ramas activas a la vez son aproximadamente 73 W calentando el pack, que no tiene ventilación propia [F40·s02]. Ese calor explica por qué el pasivo se queda en los coches de serie.

### Antes del balanceo: adquisición de señales

El BMS no decide a ciegas. Recorre una cadena fija: grupos en serie, multiplexor, AFE, aislamiento galvánico y MCU [F40·s02]. Un AFE cubre entre 12 y 16 grupos y se encadenan varios; la precisión requerida es de ±1-2 mV, el muestreo va de 1 a 10 Hz por canal y el aislamiento supera 2,5 kV entre alta y baja tensión [F40·s02].

La precisión importa porque en LFP la meseta es plana: un 10 % de SOC cabe en 10-20 mV, de modo que un error de 5 mV puede ocultar un desequilibrio real o inventar uno inexistente [F40·s02]. El diagnóstico del balanceo se apoya en el ΔV y en cuatro fallas típicas: resistencia abierta, MOS en corto, canal de medición muerto y celda agotada [F40·s02]. El protocolo de campo cabe en 10 minutos: cargar al 100 %, dejar enchufado 12 h y volver a medir. Si el ΔV sigue alto, el balanceo no actúa; si un grupo bajó solo, hay una rama en corto [F40·s02].

### Galería y esquemas del tema

:::anim balanceo-pasivo-activo "Animación interactiva · Balanceo pasivo (disipación Joule) vs activo (transferencia de carga) [F41·s11]"

![Esquema de la lámina «2. Adquisición de señales y balanceo del BMS».](../site/media/wiki/f08/s01_01_2_adquisicion_de_senales_y_balanceo_del.png "Fig. 08.1 · Esquema de la lámina «2. Adquisición de señales y balanceo del BMS». [F40·s01] · Confianza B")

![Fotografía de la lámina «2. Adquisición de señales y balanceo del BMS».](../site/media/wiki/f08/s02_04_2_adquisicion_de_senales_y_balanceo_del.jpg "Fig. 08.2 · Fotografía de la lámina «2. Adquisición de señales y balanceo del BMS». [F40·s02] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Resistencias en un pack 26S1P (Wuling) | 26 | [F40·s01] |
| Tensión nominal del pack Wuling | 96 V | [F40·s01] |
| Módulos en serie del pack Audi e-tron | 36 | [F40·s02] |
| Resistencias totales del pack Audi (3 por módulo) | 108 | [F40·s02] |
| Corriente de balanceo pasivo | 50-200 mA | [F40·s02] |
| Corriente de balanceo activo | 1-10 A | [F40·s02] |
| Eficiencia del balanceo activo | 80-90 % | [F40·s02] |
| Calor en una rama de 68 Ω con 100 mA | 0,68 W | [F40·s02] |
| Calor con 108 ramas activas | ≈ 73 W | [F40·s02] |
| Ventana de diagnóstico | 10 min de revisión y 12 h enchufado | [F40·s02] |

## Errores frecuentes

- **Contar resistencias como celdas.** La resistencia va por grupo en serie; los paralelos se autoequilibran. [F40·s01]
- **Esperar que el pasivo suba la celda baja.** El pasivo solo descarga: baja el grupo alto hacia el bajo, nunca carga al bajo. [F40·s02]
- **Dar por bueno el balanceo sin ventana ni registro de ΔV.** Sin medición antes y después no hay evidencia de que actuó. [F40·s02]
- **Ignorar el calor del pasivo.** Con 108 ramas activas el pack disipa 73 W sin ventilación propia. [F40·s02]
- **Confundir celda agotada con canal muerto.** Una rama que se calienta sin corregir el ΔV no es lo mismo que un valor fijo o 0 V en el diagnóstico. [F40·s02]

## Demo relacionada

En el Battery Design Lab, el estudiante configura el pack con 26 grupos en serie y un paralelo (26S1P) [F40·s01] y observa cuántas ramas de balanceo reporta el modelo; después repite con 36 módulos de 3S4P [F40·s02] y comprueba que el total asciende a 108 [F40·s02], sin multiplicar por los paralelos. Con el pack cargado, activa la ventana de balanceo pasivo, registra el ΔV antes y después y mide la temperatura para contrastar el calor calculado con P = I²·R. Finalmente cambia a balanceo activo y compara el tiempo de ecualización con el del pasivo. La respuesta del BMS debe mostrar la cadena de adquisición y avisar cuando un canal entrega valor fijo o 0 V: medición muerta, no celda agotada.
