# 5 · Batería de potencia

> **Resumen didáctico.** Una batería no almacena electricidad: sostiene una reacción química reversible [F31·s04]. De ahí que la energía dependa de la química, la potencia del área de electrodo y el desgaste ocurra aunque la batería no se use; confundir esos planos produce packs mal dimensionados.

## Conceptos clave

- **Celda.** Unidad mínima electroquímica con electrodos, separador, electrolito y carcasa; en litio ronda los 3,7 V nominales [F31·s29].
- **Capacidad (Ah).** Carga disponible: corriente por tiempo [F31·s15].
- **Energía (kWh).** Capacidad multiplicada por el voltaje nominal; es otra magnitud, no un sinónimo [F31·s15].
- **C-rate.** Corriente entre capacidad nominal; su unidad es 1/hora y equivale a «baterías completas por hora» [F31·s19].
- **C-rate intensivo.** No cambia al agrupar celdas: el régimen del pack es el de su celda [F31·s22].
- **Fuga térmica.** Celda que genera calor más rápido de lo que lo disipa [F31·s27].
- **Propagación térmica.** Contagio de esa fuga a las celdas vecinas [F31·s27].
- **Vida de ciclo.** Ciclos admisibles, cifra que solo significa algo junto con la profundidad de descarga [F31·s26].

## Desarrollo

### Capacidad no es energía, y el C-rate ordena el resto

Cien amperios-hora a 355 V son 35,5 kWh; los mismos 100 Ah a 12 V son 1,2 kWh [F31·s15]. La capacidad no dice cuánta energía hay: dice cuánta carga circula. La energía específica traduce eso a peso: 60 kWh a 150 Wh/kg pesan unos 400 kg, y a 40 Wh/kg, como en plomo, unos 1 500 kg [F31·s16]. El compromiso de Ragone añade que energía y potencia se pelean; la salida práctica es combinar batería de alta energía con supercondensador de alta potencia [F31·s17].

El C-rate convierte corriente en régimen comparable: `I = C-rate × Cn`, `t = 1 ÷ C-rate` [F31·s19].

| C-rate | Tiempo teórico | Fuente |
| --- | --- | --- |
| 0,5C | 2 h | [F31·s19] |
| 1C | 1 h | [F31·s19] |
| 2C | 30 min | [F31·s19] |
| 6C | 10 min | [F31·s19] |

Subir el régimen cobra cuatro facturas: el calor por amperio-hora crece con el C-rate, la tensión cae según `Vt = Voc − I·Rint`, la capacidad útil baja por efecto Peukert —fuerte en plomo, con exponente de 1,2 a 1,4, y casi nulo en litio, de 1,0 a 1,05— y el ion que no llega a su hueco a tiempo forma dendritas [F31·s20]. En la corrida de ejemplo, al doble de C-rate hay doble corriente, doble caída de tensión, cuatro veces más calor instantáneo y doble calentamiento; nunca es «solo la mitad de tiempo» [F31·s24].

### De la celda al pack: el 95S2P del ejercicio 9b

La serie sube tensión sin tocar la capacidad; el paralelo sube capacidad y corriente admisible en la misma proporción, así que el C-rate no se mueve [F31·s22]. Por eso se arma primero el paralelo y después la serie: el BMS vigila cada rama y una celda abierta no corta el pack completo [F31·s33].

| Nivel | Qué añade | Fuente |
| --- | --- | --- |
| Celda | La química | [F31·s29] |
| Módulo | Tensión y manipulación | [F31·s29] |
| Pack | Seguridad y enfriamiento | [F31·s29] |
| Sistema | Gestión y comunicación con el vehículo | [F31·s29] |

El ejercicio pide 350 V y 50 Ah con celdas de 3,7 V y 25 Ah. La serie se redondea siempre hacia arriba: 350 entre 3,7 da 94,6, es decir 95 celdas; el paralelo da 2. El resultado es 95S2P, 190 celdas, 351,5 V y 50 Ah [F31·s34].

### Cuatro químicas, cuatro personalidades

Los cuatro cátodos de litio se distinguen por estructura, tensión y capacidad real: LFP de olivino, 3,2 V y 165 mAh/g; LMO de espinela, de 3 a 4 V y 90 a 120 mAh/g; LCO en capas, 3,7 V y 140 mAh/g; NCM/NCA en capas, 3,7 V y más de 250 mAh/g [F31·s43] [F31·s44]. La personalidad va con la estructura: el LFP es muy seguro, barato y longevo, aunque con poca energía por kilo; el LMO se degrada; el LCO tiene electroquímica excelente pero es caro y poco seguro, y el NCM/NCA ofrece la máxima energía y potencia a cambio de menos seguridad y dependencia del cobalto [F31·s43] [F31·s44]. La carrera del níquel, de 3:3:3 a 8:1:1, gana energía y pierde estabilidad térmica, con más exigencia para el BMS [F31·s43].

La seguridad se juega en la propagación: se dispara por sobrecarga, cortocircuito interno, colisión o calor externo, y se contiene con BMS, separadores, barreras térmicas y química estable [F31·s27]. Doce ensayos en cuatro categorías —abuso eléctrico, entorno térmico, esfuerzo mecánico y adaptación ambiental— definen si el pack es aceptable [F31·s11]. El envejecimiento del litio depende más de la temperatura que del número de usos, de ahí la gestión térmica obligatoria [F31·s49].

Al final manda la tarea: turismo urbano pide LFP, berlina de largo alcance NCM/NCA, híbrido NiMH o litio pequeño, autobús LFP, camión de largo recorrido pila de combustible y arranque plomo-ácido [F31·s65]. La pregunta que ordena todo es si se necesita energía, potencia o vida [F31·s65].

### Galería y esquemas del tema

:::anim estructura-celda-pack-blade "Animación interactiva · Reacción Li⁺ en celda y estructura CTM (40 %) vs Blade CTP (60 %) [F31·s04] [F31·s64]"

![Esquema de la lámina «I. Resumen de la batería de potencia».](../site/media/wiki/f05/s06_09_bateria_quimica.png "Fig. 05.1 · Esquema de la lámina «I. Resumen de la batería de potencia». [F32·s06] · Confianza B")

![Esquema de la lámina «II. Tipos de estructura y tecnología de agrupación».](../site/media/wiki/f05/s39_27_n_unidades.png "Fig. 05.2 · Esquema de la lámina «II. Tipos de estructura y tecnología de agrupación». [F32·s39] · Confianza B")

![Esquema de la lámina «II. Tipos de estructura y tecnología de agrupación».](../site/media/wiki/f05/s35_21_paquete_de_bateria.png "Fig. 05.3 · Esquema de la lámina «II. Tipos de estructura y tecnología de agrupación». [F32·s35] · Confianza B")

![Esquema de la lámina «V. Batería de iones de litio».](../site/media/wiki/f05/s57_37_esquema_del_proceso_de_carga.png "Fig. 05.4 · Esquema de la lámina «V. Batería de iones de litio». [F32·s57] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Energía de 100 Ah a 355 V | 35,5 kWh | [F31·s15] |
| Energía de 100 Ah a 12 V | 1,2 kWh | [F31·s15] |
| Peso de 60 kWh a 150 Wh/kg | unos 400 kg | [F31·s16] |
| Celdas del pack 95S2P | 190 | [F31·s34] |
| Tensión del pack 95S2P | 351,5 V | [F31·s34] |
| Celdas 18650 de un Model S de 85 kWh | 7 104 | [F31·s31] |
| Autodescarga del NiMH | 20 %/mes | [F31·s40] |

## Errores frecuentes

- **Confundir Ah con kWh.** La misma capacidad da 35,5 kWh a 355 V y 1,2 kWh a 12 V [F31·s15].
- **Creer que el paralelo baja el C-rate.** Es intensivo: capacidad y corriente admisible crecen juntas y el régimen no cambia [F31·s22].
- **Citar la vida de ciclo sin DOD.** 400 ciclos al 100 % puede ser la misma batería que 1 000 al 50 % [F31·s26].
- **Redondear la serie hacia abajo.** 94,6 se convierte en 95; con 94 no se alcanza la tensión pedida [F31·s34].
- **Elegir por ficha y no por tarea.** La tecnología se decide por el uso, no por el número más alto del catálogo [F31·s65].

## Demo relacionada

En el Battery Design Lab se recorre el camino completo. Primero se cargan capacidad, tensión nominal, resistencia interna y C-rate máximo, y se calculan Ns y Np para una consigna dada: deben salir 95 en serie y 2 en paralelo, con el pack en 351,5 V y 50 Ah [F31·s34]. Después se ejecuta el modelo electrotérmico, que actualiza SOC, temperatura y tensión terminal paso a paso con las pérdidas `I²·Rint` y el enfriamiento hacia el ambiente [F31·s24]. La verificación es doble: al duplicar el C-rate deben aparecer doble corriente, doble caída de tensión y cuatro veces más calor instantáneo [F31·s24], y el corte por tensión mínima debe llegar antes que el tiempo teórico cuando la resistencia interna es alta.
