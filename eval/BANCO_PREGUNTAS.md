# Banco de preguntas · Evaluación de Electromovilidad

> 60 preguntas de opción múltiple y caso práctico, con respuesta correcta y justificación de cada distractor.
> El examen selecciona 6 de opción múltiple, 2 de caso y 2 dinámicas (estas últimas se generan en `eval/data/dynamic.js`).

## Reglas de selección

- Banco total: 60 preguntas fijas + 10 plantillas dinámicas.
- Cada intento: 10 preguntas (60 % opción múltiple, 20 % caso, 20 % dinámica).
- Orden de preguntas y de opciones aleatorio por intento.
- Una pregunta a la vez, sin retroceder, 16 s por pregunta y 2:45 de tope.

## Módulo 1 · Conceptos y contexto NEV

### q1-1 · Opción múltiple

**Pregunta.** En la ficha de recepción de un taller se escribe NEV como sinónimo de auto eléctrico a batería. ¿Qué corrección deja la clasificación correcta?

- ✅ **Correcta:** El NEV integra cinco rutas principales y el BEV es solo una de ellas. — Acierta: el NEV abarca BEV, HEV, PHEV, EREV y FCEV, y reducir NEV a batería es el error frecuente.
- ❌ El NEV se limita a los híbridos con carga externa, como PHEV y EREV. — Confunde el alcance: el NEV incluye también rutas sin carga externa, como HEV y FCEV.
- ❌ El NEV designa solo a los vehículos que se repostan con hidrógeno. — Toma una sola ruta, el FCEV, como si definiera a todo el conjunto NEV.
- ❌ El NEV exige motor de combustión, por lo que el BEV queda fuera. — Invierte la definición: el BEV carece de motor de combustión y sí es un NEV.

**Explicación.** Evalúa el alcance del término NEV. La respuesta correcta lo identifica como categoría de cinco rutas y no como sinónimo de BEV.

**Fuente.** [F1·s04] [F1·s05]

### q1-2 · Opción múltiple

**Pregunta.** Un conductor quiere un vehículo de nueva energía que conserve el hábito de repostar gasolina y que nunca dependa de un enchufe. ¿Qué ruta cumple esa condición?

- ✅ **Correcta:** HEV, que combina combustión y electricidad y recupera energía sin carga externa. — Acierta: el HEV combina ambos motores, recupera energía y no admite conexión a la red eléctrica.
- ❌ PHEV, porque alterna modo eléctrico puro e híbrido según el trayecto. — Omite que el PHEV exige carga externa, precisamente lo que el conductor quiere evitar.
- ❌ BEV, porque su única fuente es la batería y no quema gasolina. — Contradice la condición: el BEV depende de la infraestructura de carga y no conserva el repostaje.
- ❌ EREV, porque su motor de combustión genera la electricidad que necesita. — El EREV también se carga de la red, así que sí depende de un enchufe.

**Explicación.** Evalúa distinguir las rutas por su necesidad de carga externa. El HEV es la única que combina combustión y electricidad sin enchufe.

**Fuente.** [F1·s08] [F1·s09]

### q1-3 · Opción múltiple

**Pregunta.** Un técnico sostiene que en un EREV el motor de combustión mueve las ruedas en autopista y el eléctrico solo lo apoya. ¿Cuál es el diagnóstico correcto?

- ✅ **Correcta:** Confunde el EREV con un híbrido paralelo: en el EREV el motor de combustión solo genera electricidad. — Acierta: en el EREV el motor eléctrico impulsa siempre las ruedas y el de combustión solo carga la batería.
- ❌ Acierta, porque el EREV usa ambos motores para impulsar según la velocidad. — Describe un PHEV o un HEV, donde ambos motores pueden impulsar; el EREV no funciona así.
- ❌ Acierta, porque el motor de combustión entrega el par máximo en carretera. — Atribuye la tracción al motor equivocado; el de combustión nunca mueve las ruedas en un EREV.
- ❌ Confunde el EREV con un BEV, que tampoco tiene motor de combustión. — El error no es ese: el EREV sí lleva motor de combustión, pero solo como generador.

**Explicación.** Evalúa la arquitectura del EREV: la tracción es siempre eléctrica y el motor de combustión actúa como generador.

**Fuente.** [F1·s10]

### q1-4 · Opción múltiple

**Pregunta.** Dos vehículos comparten la misma batería de tracción, pero uno alcanza mayor velocidad punta. Según los Tres Eléctricos, ¿qué componente fija ese límite superior de potencia?

- ✅ **Correcta:** El motor de tracción, que fija el límite superior de potencia del vehículo. — Acierta: la batería determina autonomía y el motor de tracción fija el límite superior de potencia.
- ❌ La capacidad de la batería, porque almacena toda la energía disponible. — Confunde capacidad con potencia: la batería define autonomía, seguridad y costo, no el techo de potencia.
- ❌ El control electrónico, porque gestiona par, energía y protección de alta tensión. — Gestiona par, energía y protección, pero el límite superior de potencia lo fija el motor de tracción.
- ❌ La plataforma de 800 V, porque acelera la carga y entrega más corriente. — La plataforma de 800 V explica la velocidad de carga, no el límite superior de potencia.

**Explicación.** Evalúa la función de cada componente de los Tres Eléctricos. El motor es el que acota la potencia máxima.

**Fuente.** [F1·s17]

### q1-5 · Opción múltiple

**Pregunta.** Un fabricante anuncia que su nuevo modelo carga del 10 al 80 % en pocos minutos gracias a una plataforma de 800 V. ¿Qué explica esa mejora?

- ✅ **Correcta:** La plataforma de 800 V eleva la velocidad de carga y es la base física de la carga rápida. — Acierta: la arquitectura de 800 V es la base física que permite cargar mucho más rápido.
- ❌ Una batería de mayor capacidad, que guarda más energía para el trayecto. — Confunde capacidad con velocidad de carga: más energía almacenada no implica cargar más rápido.
- ❌ Un motor eléctrico más potente, que admite corriente elevada durante la carga. — El motor fija potencia de tracción; no interviene en la velocidad de carga de la batería.
- ❌ Un control electrónico que sustituye la carga rápida por intercambio de batería. — Mezcla dos soluciones distintas: el intercambio de batería no es lo que habilita la plataforma de 800 V.

**Explicación.** Evalúa la relación entre arquitectura de 800 V y velocidad de carga, frente a confundirla con capacidad o potencia.

**Fuente.** [F1·s21]

### q1-6 · Caso práctico

**Pregunta.** En México se vendieron cerca de 147 000 electrificados en 2025, el 9,4 % de los vehículos nuevos: 112 400 HEV, 13 700 PHEV y 21 000 BEV. Una armadora debe elegir en qué ruta concentrar su volumen para 2026, ¿qué decisión se sostiene con esos datos?

- ✅ **Correcta:** Concentrarse en el HEV, que sigue siendo la opción principal del mercado mexicano. — Acierta: el híbrido convencional reúne la mayor parte de los electrificados vendidos en México en 2025.
- ❌ Priorizar el BEV, porque ya supera en ventas al híbrido convencional. — Lee mal el mix: el BEV queda muy por debajo del HEV en las cifras de 2025.
- ❌ Apostar por el PHEV, porque es la ruta electrificada más vendida del país. — Invierte el orden: el PHEV es la menor de las tres rutas reportadas en México.
- ❌ Descartar el HEV, porque el 9,4 % mide solo a los vehículos eléctricos a batería. — Confunde el alcance: el 9,4 % es la participación de todos los electrificados, no solo del BEV.

**Explicación.** Evalúa leer un mix de ventas y decidir con él. El HEV concentra la mayor parte de los electrificados mexicanos, así que sostiene la apuesta por esa ruta.

**Fuente.** [F1·s39]

## Módulo 2 · Fundamentos de electricidad y electrónica

### q2-1 · Opción múltiple

**Pregunta.** Un técnico comprueba con el multímetro el sentido de conducción de un diodo del mazo. ¿Qué escala debe usar y por qué?

- ✅ **Correcta:** R×100 o R×1K, porque la escala R×10K aplica una tensión que puede dañar el diodo — Correcta: la escala R×10K entrega una tensión que puede dañar el componente, mientras R×100 y R×1K son seguras.
- ❌ R×10K, porque su tensión más alta permite apreciar mejor la caída de 0,7 V — Error: R×10K no aporta precisión útil; su tensión es justamente la que daña el diodo en la prueba.
- ❌ La escala de diodo con la polaridad invertida, porque así se mide la caída directa real — Error: con la polaridad invertida el diodo bloquea y la lectura no muestra la caída directa de 0,7 V.
- ❌ La escala de volts de corriente continua con el mazo energizado, porque el diodo debe medirse trabajando — Error: la regla del módulo es no tocar nada energizado; además la lectura en volts no informa el sentido de conducción.

**Explicación.** Evalúa la prueba correcta del diodo con el multímetro: escala R×100 o R×1K y nunca R×10K, cuya tensión daña el componente.

**Fuente.** [F2·s10]

### q2-2 · Opción múltiple

**Pregunta.** Para encender un LED rojo de 1,8 V desde una fuente de 5 V se propone una resistencia de 300 Ω. ¿Qué se concluye del cálculo?

- ✅ **Correcta:** La resistencia absorbe los 3,2 V restantes y deja pasar unos 10 mA, dentro del rango del LED — Correcta: 300 Ω toman 3,2 V y limitan la corriente cerca de 10 mA, valor adecuado para el LED.
- ❌ No hace falta resistencia, porque el LED ya limita su propia corriente a 5 mA — Error: el LED no se autolimita; sin resistencia la corriente se dispara y el diodo se quema.
- ❌ El LED se quemará, porque 10 mA superan el máximo de 20 mA que admite — Error: 10 mA está dentro del rango de 3 a 20 mA; el daño aparece solo por encima de 20 mA.
- ❌ Hay que bajar la resistencia a 3,2 Ω para que toda la tensión caiga en el LED — Error: confunde la caída del LED con la de la resistencia; 3,2 V es lo que debe absorber la resistencia.

**Explicación.** Evalúa el cálculo de la resistencia limitadora de un LED con los datos del artículo: 3,2 V en la resistencia y unos 10 mA de corriente.

**Fuente.** [F2·s13]

### q2-3 · Opción múltiple

**Pregunta.** Un convertidor debe conmutar a 150 kHz con una tensión de entrada de 200 V. ¿Qué semiconductor conviene y por qué?

- ✅ **Correcta:** Un MOSFET, porque conmuta por encima de 100 kHz y su tensión de entrada queda bajo 250 V — Correcta: el MOSFET es la regla para menos de 250 V con conmutación rápida, superior a 100 kHz.
- ❌ Un IGBT, porque su tensión de entrada superior a 400 V lo hace más seguro en cualquier caso — Error: el IGBT se reserva para más de 400 V; aquí solo hay 200 V y se desaprovecha su ventaja en tensión.
- ❌ Un IGBT, porque conmuta más rápido que el MOSFET y alcanza los 150 kHz exigidos — Error: el IGBT conmuta por debajo de 25 kHz; es más lento que el MOSFET, no más rápido.
- ❌ Un MOSFET, porque su puerta aislada por SiO2 le permite bloquear tensiones de 400 V o más — Error: el aislamiento de puerta no fija la tensión de trabajo; para más de 400 V corresponde el IGBT.

**Explicación.** Evalúa la regla de selección entre MOSFET e IGBT por frecuencia y tensión de entrada, aplicada a un caso con 150 kHz y 200 V.

**Fuente.** [F2·s20]

### q2-4 · Opción múltiple

**Pregunta.** En el diagrama de un BEV, un bloque recibe corriente continua del pack y entrega corriente alterna al motor. ¿Qué etapa es y cómo se llama su circuito?

- ✅ **Correcta:** Inversión, y el circuito se denomina inversor — Correcta: pasar de CC a CA es inversión, y el bloque que la ejecuta es el inversor.
- ❌ Rectificación, y el circuito se denomina rectificador — Error: el rectificador hace lo contrario, pasa CA a CC; aquí la entrada ya es continua.
- ❌ Troceado, y el circuito se denomina troceador — Error: el troceado es una conversión CC a CC; no cambia el tipo de corriente a la salida.
- ❌ Conversión de frecuencia, y el circuito se denomina convertidor de frecuencia — Error: la conversión de frecuencia trabaja CA contra CA, con alterna también en la entrada.

**Explicación.** Evalúa el vocabulario de las cuatro conversiones: reconocer la inversión de CC a CA por lo que entra y sale del bloque.

**Fuente.** [F2·s21]

### q2-5 · Opción múltiple

**Pregunta.** En la caja de un BEV aparece un relé rotulado KH y su cable de control llega del BMS. ¿Qué indica esa designación y qué función cumple?

- ✅ **Correcta:** Es un contactor de alta tensión, porque la H final señala AT y su mando llega del BMS — Correcta: la H de KH identifica alta tensión, y el contactor abre o cierra por mando eléctrico del BMS.
- ❌ Es un relé común de baja tensión, porque todos los relés del vehículo se rotulan con H — Error: la H no es genérica; justamente distingue el relé de alta tensión del relé común.
- ❌ Es un fusible de alta tensión, porque la H indica que su hilo se funde en la línea naranja — Error: el fusible se identifica por su hilo fusible, no por la letra H; KH designa un contactor.
- ❌ Es un relé de alta frecuencia, porque la H indica el régimen de conmutación del inversor — Error: la H se refiere a alta tensión, no a alta frecuencia ni al régimen de conmutación del inversor.

**Explicación.** Evalúa la lectura de la designación de un relé de AT y la función del contactor, incluido el origen de su mando.

**Fuente.** [F2·s23]

### q2-6 · Caso práctico

**Pregunta.** Tras medir el aislamiento del inversor, un técnico deja de girar la manivela del megóhmetro y, al cabo de un minuto, toma los terminales L y E con la mano para desconectarlos. ¿Cuál es la decisión correcta?

- ✅ **Correcta:** Esperar a completar la descarga de 2 a 3 minutos antes de tocar los terminales — Correcta: el equipo conserva carga después de medir y la descarga tarda de 2 a 3 minutos.
- ❌ Desconectar de inmediato, porque al detener la manivela el megóhmetro queda sin tensión — Error: detener la manivela no descarga el equipo; la carga sigue presente en los terminales.
- ❌ Tocar los terminales solo con una mano, porque así la corriente no atraviesa el cuerpo — Error: el módulo prohíbe tocar antes de la descarga; la precaución de una sola mano no elimina el riesgo.
- ❌ Medir de nuevo el aislamiento con el equipo energizado para confirmar la lectura anterior — Error: el aislamiento se mide con equipo y línea desconectados; energizado no se toca ni se mide.

**Explicación.** Evalúa la secuencia de seguridad al terminar una medición de aislamiento: no tocar hasta completar la descarga de 2 a 3 minutos.

**Fuente.** [F2·s29]

## Módulo 3 · Modelos NEV

### q3-1 · Opción múltiple

**Pregunta.** Un asesor cita el MINIEV desde 28,800 CNY, pero la lista actual ronda 50,000 CNY. ¿Cuál lectura explica mejor la diferencia?

- ❌ Los 28,800 corresponden al Seagull de 305 km, que es el piso real del escalón urbano. — Confunde modelos: el Seagull parte de 69,800 CNY y los 28,800 son del MINIEV.
- ❌ El precio de entrada describe la gama completa, así que la unidad nueva cuesta 28,800 CNY. — Toma el precio de entrada por precio de lista y niega la subida documentada del MINIEV.
- ✅ **Correcta:** 28,800 fue el precio de lanzamiento y hoy ronda 50,000; la versión de entrada no describe toda la gama. — Acierta: el artículo registra el lanzamiento en 28,800 CNY y la subida a cerca de 50,000 CNY.
- ❌ La diferencia se debe a que el MINIEV pasó de híbrido enchufable a eléctrico puro. — Atribuye la subida a un cambio de química que el artículo no registra para el MINIEV.

**Explicación.** Evalúa distinguir precio de entrada de precio de lista y reconocer su evolución. La respuesta correcta usa las tres versiones del MINIEV y su precio actual.

**Fuente.** [F3·s17]

### q3-2 · Opción múltiple

**Pregunta.** Un cliente describe un L8 con unos 200 km eléctricos y cerca de 1,000 km totales. ¿En qué categoría del módulo se clasifica?

- ❌ BEV puro, porque sus 200 km eléctricos son la única fuente de tracción. — Confunde BEV con EREV: un BEV no declara 1,000 km totales con otro sistema de apoyo.
- ❌ PHEV, porque todo vehículo con 1,000 km totales es un híbrido enchufable. — Equipara PHEV con EREV e ignora que el 530e, PHEV de referencia, declara unos 110 km eléctricos.
- ❌ NEV, porque la etiqueta NEV designa exclusivamente a los eléctricos de autonomía extendida. — Reduce NEV a una sola química cuando la etiqueta agrupa BEV y PHEV.
- ✅ **Correcta:** EREV, el eléctrico de autonomía extendida que declara ese par de cifras. — Acierta: el L8 y el M9 son EREV con unos 200 km eléctricos y 1,000 km totales.

**Explicación.** Evalúa clasificar una arquitectura por sus cifras declaradas. El par 200 y 1,000 km corresponde al EREV del artículo.

**Fuente.** [F30·s43] [F3·s15]

### q3-3 · Opción múltiple

**Pregunta.** Una ficha china declara 610 km y otra marca anuncia 500 km. Antes de concluir cuál ofrece más alcance, ¿qué dato hay que revisar?

- ✅ **Correcta:** El ciclo de homologación declarado, porque las fichas chinas reportan autonomía CLTC. — Acierta: comparar cifras sin verificar el ciclo declarado es el error que el módulo advierte.
- ❌ La potencia del motor, porque define por sí sola la autonomía real del vehículo. — Confunde prestaciones con consumo: la potencia no sustituye el dato del ciclo de homologación.
- ❌ El precio de entrada, porque a mayor precio corresponde siempre mayor autonomía. — Supone una regla entre precio y autonomía que el artículo no sostiene en ningún escalón.
- ❌ El tiempo de carga de 6.5 h, porque ese valor fija los kilómetros disponibles. — Mezcla tiempo de carga con autonomía: son datos distintos de la ficha del MINIEV.

**Explicación.** Evalúa comparar autonomías bajo el mismo ciclo. Las cifras del bZ3X son CLTC, así que exigir ese dato evita una comparación inválida.

**Fuente.** [F3·s11]

### q3-4 · Opción múltiple

**Pregunta.** Un taller recibe un BMW 530e para servicio. El jefe pregunta si debe programar mantenimiento de motor de combustión. ¿Qué procede?

- ❌ No, porque sus 110 km eléctricos lo convierten en un BEV y los BEV no llevan motor térmico. — Confunde PHEV con BEV: la autonomía eléctrica parcial no elimina el motor de combustión.
- ✅ **Correcta:** Sí, porque es un híbrido enchufable con motor de combustión, a diferencia de un BEV puro. — Acierta: el 530e es PHEV, así que conserva motor térmico además de sus 110 km eléctricos.
- ❌ No, porque un EREV solo usa generador y nunca requiere mantenimiento de combustión. — Mezcla EREV con BEV y añade una regla de servicio que el módulo no sostiene.
- ❌ Sí, pero solo si el cliente confirma que el auto es NEV y no un eléctrico. — Confunde la etiqueta NEV, que incluye al PHEV, con una condición de servicio inexistente.

**Explicación.** Evalúa distinguir PHEV de BEV en la práctica del taller. El 530e conserva motor de combustión pese a declarar 110 km eléctricos.

**Fuente.** [F3·s15] [F3·s02]

### q3-5 · Opción múltiple

**Pregunta.** En México, de 147,000 electrificados vendidos en 2025, el 76.5 % fueron HEV. ¿Qué conclusión se sostiene?

- ❌ El mercado mexicano ya es mayoritariamente BEV, porque 147,000 unidades son eléctricos puros. — Lee la electrificación como fenómeno BEV e ignora que el 76.5 % fueron HEV.
- ❌ La penetración de 9.4 % iguala a la china de 35.7 %, por el volumen de electrificados. — Confunde penetración con volumen: 9.4 % y 35.7 % son proporciones de mercado distintas.
- ✅ **Correcta:** El país se electrifica por la puerta del híbrido, con el BEV en minoría dentro de ese total. — Acierta: el 76.5 % de HEV muestra que la electrificación mexicana no es un fenómeno BEV.
- ❌ Los 147,000 vehículos son NEV, porque la etiqueta NEV abarca todo vehículo electrificado. — Amplía NEV a todo electrificado, cuando la etiqueta agrupa BEV y PHEV.

**Explicación.** Evalúa interpretar una proporción de mezcla tecnológica. El 76.5 % de HEV desmiente la lectura del mercado mexicano como fenómeno BEV.

**Fuente.** [F1·s39]

### q3-6 · Caso práctico

**Pregunta.** Una mensajería de Puebla cubre rutas urbanas de 100 km diarios con recarga nocturna de 6.5 h y no requiere más de 100 km/h. Debe elegir la unidad de menor precio de entrada entre MINIEV, Seagull y Model Y.

- ❌ El Seagull, porque su precio de entrada de 69,800 CNY es menor que el del MINIEV. — Invierte la escalera: el MINIEV ronda hoy 50,000 CNY, por debajo del Seagull.
- ❌ El Model Y, porque sus 260,000 CNY garantizan que la ruta de 100 km se cubra sin recargar. — Paga capacidad y presupuesto que la ruta diaria no exige, sin mejorar la decisión de entrada.
- ❌ Un EREV como el L8, porque sus 1,000 km totales eliminan la necesidad de recargar cada noche. — Resuelve un problema que la flota no tiene y paga autonomía extendida innecesaria.
- ✅ **Correcta:** El MINIEV, porque sus 120 a 170 km y su velocidad máxima de 100 km/h cubren la ruta y su entrada es la más barata. — Acierta: el uso urbano delimitado coincide con la autonomía y la velocidad máxima declaradas del MINIEV.

**Explicación.** Evalúa decidir por uso y costo de entrada, no por prestaciones aisladas. La ruta urbana queda cubierta por el escalón más barato de la escalera.

**Fuente.** [F3·s17] [F3·s06]

## Módulo 4 · Arquitectura y funcionamiento del vehículo completo

### q4-1 · Opción múltiple

**Pregunta.** En una carga doméstica, la red entrega 230 V de CA y la batería solo admite CC. ¿Qué bloque de la cadena realiza esa conversión antes de que la PDU reparta?

- ✅ **Correcta:** El OBC, que convierte la CA de la red en CC para el paquete. — Es su función dentro de la cadena: acondiciona la corriente alterna de la red antes de la PDU.
- ❌ El DC/DC, que baja 400 V a 12 V para los auxiliares. — El DC/DC solo sostiene la red de 12 V; no convierte la CA de la red de carga.
- ❌ La MCU, que transforma la CC del paquete en CA trifásica. — La MCU hace lo contrario: pasa CC a CA trifásica para mover el motor de tracción.
- ❌ El BMS, que regula la corriente que entra a cada celda. — El BMS mide y protege celdas, pero no rectifica la corriente alterna de la red.

**Explicación.** Evalúa el orden de la cadena de carga: el OBC rectifica la CA de la red y la PDU solo reparte la CC resultante.

**Fuente.** [F30·s13] [F30·s17]

### q4-2 · Opción múltiple

**Pregunta.** Un diagrama muestra un bloque que reparte alta tensión, aloja fusibles y relés, vigila fugas a chasis y precarga el condensador del MCU. ¿Qué bloque es?

- ✅ **Correcta:** La PDU. — Reúne esas cuatro funciones: reparto, protección, detección de fugas y precarga del MCU.
- ❌ El BMS. — El BMS mide celdas, calcula SOC y equilibra; no reparte alta tensión ni precarga el MCU.
- ❌ La VCU. — La VCU decide par y reparto de freno; no aloja fusibles ni relés de alta tensión.
- ❌ El OBC. — El OBC rectifica la CA de carga; no distribuye la alta tensión entre los bloques.

**Explicación.** Evalúa la asignación de funciones por bloque: el reparto de alta tensión con protección, fugas y precarga es propio de la PDU.

**Fuente.** [F30·s26] [F30·s12]

### q4-3 · Opción múltiple

**Pregunta.** El vehículo no tiene engranaje de reversa ni embrague. Para dar marcha atrás, ¿qué cambia la MCU en el puente trifásico?

- ✅ **Correcta:** Invierte el orden de las fases que alimentan el motor. — Al invertir la secuencia de fases el motor gira en sentido contrario sin ningún engranaje.
- ❌ Reduce la tensión del paquete a la mitad. — Bajar la tensión solo reduce velocidad y par; no invierte el sentido de giro.
- ❌ Abre el reductor y cambia la relación de engranes. — El reductor es de relación fija y no se conmuta para retroceder.
- ❌ Conecta el motor a la red de 12 V auxiliar. — La red de 12 V alimenta tablero y relés; no puede mover el motor de tracción.

**Explicación.** Evalúa la reversibilidad del motor y el papel de la MCU: el sentido de giro se invierte electrónicamente, sin mecánica añadida.

**Fuente.** [F30·s18] [F30·s11]

### q4-4 · Opción múltiple

**Pregunta.** El paquete marca 400 V y el vehículo no enciende: tablero muerto y los relés principales no cierran. ¿Qué rama conviene revisar primero?

- ✅ **Correcta:** El DC/DC y su salida de 12 V. — Sin 12 V nadie cierra los relés, aunque el paquete de alta tensión esté cargado.
- ❌ El OBC y su etapa de rectificación. — El OBC solo interviene durante la carga; el vehículo está detenido y sin red.
- ❌ El motor de tracción y su bobinado. — Un motor averiado no explica que falten 12 V en el tablero.
- ❌ El reductor y su lubricación. — El reductor es mecánico y no participa en el mando eléctrico de los relés.

**Explicación.** Evalúa el diagnóstico por síntomas y la rama de 12 V: la PDU alimenta el DC/DC y sin esos 12 V no hay encendido.

**Fuente.** [F30·s13] [F30·s48]

### q4-5 · Opción múltiple

**Pregunta.** En un descenso largo el paquete está al 92 % de SOC y la recuperación aparece cancelada. ¿Cuál es la causa?

- ✅ **Correcta:** Por encima de 0,80 la batería no absorbe más carga. — El BMS cancela la recuperación porque el paquete ya está demasiado lleno para recibir corriente.
- ❌ A esa velocidad el motor no puede generar. — El motor genera mientras gire; el problema es la aceptación de carga, no la generación.
- ❌ El freno hidráulico anula el regenerativo. — Los dos frenos conviven coordinados; el hidráulico no cancela la recuperación por sí solo.
- ❌ La PDU desconecta el motor para proteger los IGBT. — La PDU no desconecta el motor por SOC alto; la limitación la fija el BMS.

**Explicación.** Evalúa la tabla de recuperación según SOC: con el paquete lleno la energía de frenado no tiene destino y se cancela.

**Fuente.** [F30·s32] [F30·s31]

### q4-6 · Caso práctico

**Pregunta.** Un cliente reclama que su BEV, declarado con 232 km de autonomía, rinde mucho menos en autopista a 120 km/h que en recorridos a 60 km/h. ¿Qué factor explica mejor esa caída?

- ✅ **Correcta:** La resistencia aerodinámica, que a 120 km/h cuesta unas cuatro veces más que a 60. — La aerodinámica crece con el cuadrado de la velocidad y domina el consumo en autopista.
- ❌ El OBC, que entrega menos potencia cuando el auto circula. — El OBC solo carga desde la red; durante la marcha no alimenta el motor.
- ❌ El BMS, que reduce el SOC disponible a velocidades altas. — El BMS limita corriente por protección, pero no explica la diferencia entre 60 y 120 km/h.
- ❌ El reductor, que pierde eficiencia proporcional a la velocidad. — El reductor tiene rendimiento prácticamente estable; la caída la produce la aerodinámica.

**Explicación.** Evalúa el análisis de las fuerzas de resistencia: la cifra declarada sale de un ciclo y la aerodinámica castiga la autopista.

**Fuente.** [F30·s23] [F30·s24]

## Módulo 5 · Batería de potencia

### q5-1 · Opción múltiple

**Pregunta.** Un banco de pruebas compara dos packs con la misma capacidad de 100 Ah: uno a 355 V y otro a 12 V. ¿Qué conclusión sobre su energía es correcta?

- ✅ **Correcta:** El de 355 V guarda 35,5 kWh y el de 12 V solo 1,2 kWh, porque la energía depende también del voltaje. — Acierta: 100 Ah por 355 V dan 35,5 kWh, y la misma carga a 12 V rinde apenas 1,2 kWh.
- ❌ Ambos guardan la misma energía, porque los 100 Ah ya la definen por completo. — Error: confunde capacidad con energía; los Ah miden carga y la energía exige multiplicar por el voltaje.
- ❌ El de 12 V guarda más energía, porque su menor tensión permite entregar corriente durante más tiempo. — Error: a igual carga, bajar la tensión reduce la energía; la duración no aumenta por sí sola.
- ❌ No pueden compararse sin conocer el C-rate máximo de cada pack. — Error: el C-rate describe el régimen de corriente, no el contenido energético del pack.

**Explicación.** Evalúa la distinción entre capacidad y energía: la misma carga rinde 35,5 kWh a 355 V pero solo 1,2 kWh a 12 V.

**Fuente.** [F31·s15]

### q5-2 · Opción múltiple

**Pregunta.** Un pack de 50 Ah se descarga a 2C. ¿Qué corriente entrega y cuánto tarda teóricamente en vaciarse?

- ✅ **Correcta:** 100 A durante 30 minutos, porque 2C duplica la corriente nominal y reduce el tiempo a la mitad. — Acierta: la corriente es C-rate por capacidad, 2 por 50 igual a 100 A, y el tiempo es media hora.
- ❌ 50 A durante 2 horas, porque el C-rate indica las horas que dura la descarga. — Error: invierte la relación; 2C no son dos horas, sino media hora con el doble de corriente.
- ❌ 25 A durante 2 horas, porque 2C equivale a la mitad de la capacidad nominal. — Error: divide la capacidad en vez de multiplicarla; 25 A corresponden a 0,5C, no a 2C.
- ❌ 100 A durante 1 hora, porque la carga del pack se conserva aunque suba la corriente. — Error: la carga se agota antes; a 100 A los 50 Ah duran media hora, no una hora.

**Explicación.** Evalúa el uso operativo del C-rate: corriente igual a régimen por capacidad y tiempo igual al inverso del régimen.

**Fuente.** [F31·s19]

### q5-3 · Opción múltiple

**Pregunta.** Se pide un pack de 350 V y 50 Ah con celdas de 3,7 V y 25 Ah. ¿Qué configuración cumple y por qué?

- ✅ **Correcta:** 95S2P, con 190 celdas, porque la serie se redondea hacia arriba y el paralelo completa la capacidad. — Acierta: 350 entre 3,7 da 94,6 y sube a 95; las dos ramas en paralelo llevan la capacidad a 50 Ah.
- ❌ 94S2P, con 188 celdas, porque 94,6 se trunca al entero inferior en el cálculo de la serie. — Error: truncar deja el pack por debajo de la tensión pedida; la serie siempre se redondea hacia arriba.
- ❌ 95S1P, con 95 celdas, porque la capacidad faltante se compensa subiendo el C-rate del pack. — Error: el C-rate no añade capacidad; sin la segunda rama el pack se queda en 25 Ah.
- ❌ 48S2P, con 96 celdas, porque cada rama en paralelo reparte la mitad de la tensión total. — Error: confunde los papeles; el paralelo no divide tensión, la serie es la que suma tensión.

**Explicación.** Evalúa el cálculo de Ns y Np: la serie se redondea hacia arriba para alcanzar la tensión y el paralelo fija la capacidad.

**Fuente.** [F31·s34]

### q5-4 · Opción múltiple

**Pregunta.** Una celda del pack se calienta más rápido de lo que puede disipar y amenaza con contagiar a las vecinas. ¿Qué fenómeno es y cómo se contiene?

- ✅ **Correcta:** Fuga térmica con propagación; se contiene con BMS, separadores y barreras térmicas entre celdas. — Acierta: identifica la fuga y su propagación, y las limita con gestión, separadores y barreras térmicas.
- ❌ Autodescarga acelerada; se corrige equilibrando la capacidad de las ramas en paralelo. — Error: la autodescarga es una pérdida lenta de carga, no calor autosostenido que contagia celdas.
- ❌ Efecto Peukert; se corrige bajando el C-rate hasta recuperar la capacidad útil. — Error: Peukert reduce la capacidad útil a alto régimen y no describe un calentamiento que se propaga.
- ❌ Caída de tensión por resistencia interna; se corrige aumentando la sección del cableado de potencia. — Error: esa caída explica la tensión terminal, no un calor que se propaga entre celdas vecinas.

**Explicación.** Evalúa el diagnóstico de seguridad: la fuga térmica se contiene con BMS, separadores y barreras, no con ajustes de capacidad.

**Fuente.** [F31·s27]

### q5-5 · Opción múltiple

**Pregunta.** Un proveedor ofrece 400 ciclos al 100 % de profundidad de descarga y otro 1 000 ciclos al 50 %. ¿Cómo se lee la comparación?

- ✅ **Correcta:** Ambas cifras pueden describir la misma batería, porque la vida de ciclo solo se interpreta con su profundidad de descarga. — Acierta: el número de ciclos aislado no informa; debe leerse junto con la profundidad de descarga usada.
- ❌ El de 1 000 ciclos es mejor sin discusión, porque más ciclos siempre equivalen a más duración. — Error: compara cifras obtenidas con profundidades distintas, así que el número mayor no prueba más vida.
- ❌ El de 400 ciclos es mejor, porque descargar por completo aprovecha toda la capacidad instalada. — Error: aprovechar la capacidad no alarga la vida; la cifra debe juzgarse con su profundidad de descarga.
- ❌ Son equivalentes solo si ambos packs declaran la misma capacidad nominal en Ah. — Error: igualar los Ah no iguala el régimen de descarga; la comparación exige la misma profundidad.

**Explicación.** Evalúa que la vida de ciclo no se cite sin DOD: 400 ciclos al 100 % puede equivaler a 1 000 al 50 %.

**Fuente.** [F31·s26]

### q5-6 · Caso práctico

**Pregunta.** Una flota define dos vehículos: un turismo urbano que prioriza seguridad, costo y vida larga, y una berlina de largo alcance que necesita máxima energía por kilo. ¿Qué pareja de químicas conviene?

- ✅ **Correcta:** LFP para el turismo urbano y NCM/NCA para la berlina de largo alcance. — Acierta: el LFP es seguro, barato y longevo, y el NCM/NCA aporta la máxima energía a costa de seguridad.
- ❌ LCO para el turismo urbano y LFP para la berlina, porque el LFP es el de mayor energía por kilo. — Error: el LCO es caro y poco seguro, y el LFP es justamente el de menor energía por kilo.
- ❌ NCM/NCA para el turismo urbano y LFP para la berlina, porque el níquel abarata el pack. — Error: la carrera del níquel gana energía pero exige más BMS; no prioriza costo ni vida larga.
- ❌ LMO para ambos, porque su tensión de 3 a 4 V cubre los dos usos sin degradarse. — Error: el LMO se degrada y no es la referencia para ninguno de los dos usos descritos.

**Explicación.** Evalúa la decisión por tarea: el uso manda sobre el catálogo, con LFP para seguridad y vida y NCM/NCA para energía.

**Fuente.** [F31·s65] [F31·s43]

## Módulo 6 · BMS — Sistema de Gestión de Batería

### q6-1 · Opción múltiple

**Pregunta.** Un pack de tracción debe medir la tensión de cada celda con precisión, en una placa compacta y a costo razonable. ¿Qué método conviene adoptar?

- ✅ **Correcta:** Un AFE por grupo de celdas, el estándar de la industria. — Integra la lectura de tensión por celda con precisión y ocupa poco, por eso es el estándar.
- ❌ Un ADC dedicado por celda, por ser la opción más económica. — El ADC por celda es preciso pero caro; el artículo lo describe como la alternativa costosa.
- ❌ Lectura en modo común, que mantiene el error constante. — El modo común es barato, pero su error crece y no se mantiene constante.
- ❌ Lectura diferencial con relés, que reduce el tamaño de placa. — La lectura diferencial con relés es precisa, pero exige una placa grande, no pequeña.

**Explicación.** Evalúa la selección del método de lectura de tensión: el AFE es el estándar por su precisión integrada y su placa compacta.

**Fuente.** [F35·s13] [F35·s17]

### q6-2 · Opción múltiple

**Pregunta.** Con 100 A de descarga, el shunt de 0,1 mΩ del pack entrega 10 mV y se calienta. ¿Qué conclusión técnica es correcta?

- ✅ **Correcta:** La señal es pequeña y hay 1 W que evacuar; hace falta amplificar y refrigerar. — Con 100 A el shunt da solo 10 mV y disipa 1 W, así que se amplifica y se enfría.
- ❌ Con 100 A la caída debería ser 100 mV, así que el shunt está abierto. — Confunde la corriente con la caída: 0,1 mΩ por 100 A son 10 mV, no 100 mV.
- ❌ El shunt no disipa potencia porque solo mide tensión. — El shunt disipa 1 W por efecto Joule; su función es medir, no evitar la pérdida.
- ❌ Ese calor indica que el shunt está midiendo el SOC y no la corriente. — El shunt mide corriente por la caída I·R; el SOC se estima, no se mide con él.

**Explicación.** Evalúa la interpretación de la medición por shunt: poca señal y disipación son consecuencias normales de su baja resistencia.

**Fuente.** [F35·s18] [F35·s19]

### q6-3 · Opción múltiple

**Pregunta.** Tras varias horas de marcha, el SOC calculado por integración de corriente empieza a desviarse. El pack queda en reposo. ¿Qué corrección aplica el BMS?

- ✅ **Correcta:** Recalcular con la tensión de circuito abierto, medida en reposo. — El OCV corrige la deriva del conteo de amperios-hora cuando el pack está en reposo.
- ❌ Repetir la integración de corriente con un intervalo más corto. — Integrar más seguido no elimina el desfase de la corriente ni la deriva acumulada.
- ❌ Leer la tensión de carga mientras el pack sigue entregando corriente. — La tensión de carga incluye la caída interna y no sustituye al OCV en reposo.
- ❌ Ajustar el SOC con la temperatura de los sensores NTC. — La temperatura influye en la celda, pero no es el método que corrige el SOC.

**Explicación.** Evalúa el límite del coulomb counting: la deriva se corrige con OCV en reposo, no repitiendo la integral.

**Fuente.** [F35·s44] [F35·s39]

### q6-4 · Opción múltiple

**Pregunta.** La flota nueva usa packs de producción. El jefe de taller propone añadir ecualización activa con capacitores para que el balanceo no desperdicie energía. ¿Qué le respondes?

- ✅ **Correcta:** En producción domina la pasiva; la activa se reserva a reparación y gama alta. — La ecualización pasiva es la norma de producción y la activa queda para reparación o gama alta.
- ❌ La activa es la norma actual y la pasiva solo se usa en prototipos. — Invierte el dato: en producción domina la pasiva y la activa es la excepción.
- ❌ La pasiva transfiere energía entre celdas con capacitores e inductores. — La pasiva disipa el exceso en una resistencia; la que transfiere con capacitores es la activa.
- ❌ El balanceo elimina las diferencias de fábrica y las que causa la temperatura. — El balanceo compensa el desbalance, pero las diferencias nacen en fábrica y se amplifican con la temperatura.

**Explicación.** Evalúa el criterio de selección entre balanceo pasivo y activo: en producción la pasiva es la norma y la activa se justifica solo en casos concretos.

**Fuente.** [F35·s41] [F35·s34]

### q6-5 · Opción múltiple

**Pregunta.** Un técnico propone corregir el SOC cada milisegundo y abrir el contactor cuando el shunt marca una variación de 10 mV con 100 A. ¿Qué error comete?

- ✅ **Correcta:** Confunde las escalas: el SOC se estima en horas y 10 mV es la señal normal del shunt. — Aplica la escala de protección a la estimación y toma como falla una caída normal del shunt.
- ❌ Ninguno: la protección y la estimación del SOC deben resolverse en milisegundos. — La estimación pertenece a la escala de horas; solo la protección trabaja en milisegundos.
- ❌ Solo falla en el SOC; abrir el contactor por 10 mV es una protección correcta. — Diez milivoltios es la lectura esperada del shunt a 100 A, no una falla que justifique abrir.
- ❌ Debe mover ambas decisiones a la escala de segundos, que es la del control. — La escala de segundos sirve para controlar; ni la protección ni la estimación viven ahí.

**Explicación.** Evalúa el uso de los tres relojes: proteger, controlar y estimar tienen escalas distintas y mezclarlas produce decisiones erróneas.

**Fuente.** [F36·s03] [F35·s19]

### q6-6 · Caso práctico

**Pregunta.** En un Prius, un técnico cuenta 14 puntos de tensión, dos módulos por punto y 3 sensores de temperatura. Al no hallar un sensor por celda, concluye que el BMS no puede vigilar el pack. ¿Cómo se interpreta el arreglo?

- ✅ **Correcta:** El BMS mide por módulo y deduce el estado de las celdas; no requiere un sensor por celda. — El Prius mide por módulo con 14 puntos de tensión y el BMS infiere el resto de las celdas.
- ❌ Los 14 puntos son de temperatura y la tensión se toma con un solo sensor de corriente. — Confunde magnitudes: los 14 puntos son de tensión y la temperatura usa 3 sensores.
- ❌ Cada punto de tensión cubre una sola celda y las demás quedan sin vigilancia. — Cada punto cubre dos módulos, no una celda; por eso el conteo no coincide con las celdas.
- ❌ El AFE mide temperatura por celda y sustituye a los sensores del pack. — El AFE lee tensión por celda; la temperatura se toma con NTC u otros sensores dedicados.

**Explicación.** Evalúa la inferencia del sensado por módulo: el BMS del Prius no tiene un sensor por celda y aun así vigila el pack.

**Fuente.** [F35·s25] [F35·s22]

## Módulo 7 · Alta tensión y operación segura

### q7-1 · Opción múltiple

**Pregunta.** En un BEV de plataforma de 800 V el multímetro marca 880 V en el bus de tracción. El alumno esperaba 800 V exactos. ¿Cómo se interpreta esa lectura?

- ✅ **Correcta:** Como normal: el rango real va de 550 a 930 V y llega a 950 V. — La lectura cae dentro del rango real de trabajo; el valor nominal es un promedio, no una constante.
- ❌ Como falla del paquete, porque supera el nominal de 800 V. — Confunde el valor nominal con un límite: el rango real admite hasta 930 V y 950 V.
- ❌ Como error del multímetro, porque la AT nunca pasa de 800 V. — La alta tensión se define hasta 800 V, pero hay modelos que la superan con holgura.
- ❌ Como efecto de la carga rápida, que eleva el bus por encima de su diseño. — La carga rápida no eleva el bus fuera de rango; la lectura corresponde al nivel real de operación.

**Explicación.** Evalúa la diferencia entre valor nominal y rango de operación: en la plataforma de 800 V la lectura de trabajo llega hasta 950 V.

**Fuente.** [F38·s03] [F38·s10]

### q7-2 · Opción múltiple

**Pregunta.** Un técnico va a intervenir una plataforma de 800 V y solo dispone de guantes dieléctricos de 1000 V. ¿Qué decisión es correcta?

- ✅ **Correcta:** Conseguir guantes de 1500 V, porque el margen exigido es de 1,5× el voltaje de trabajo. — El criterio de 1,5× aplicado a 800 V obliga a 1500 V, no a 1000 V.
- ❌ Usar los de 1000 V, porque ya superan los 800 V nominales del vehículo. — Superar el nominal no basta: el margen de 1,5× exige 1500 V para 800 V.
- ❌ Usar los de 1000 V y añadir una alfombra aislante de al menos 5 mm. — La alfombra complementa el PPE, pero no corrige un guante por debajo del margen.
- ❌ Trabajar sin guantes si el MSD ya fue retirado del pack. — El MSD no sustituye al PPE: pueden quedar condensadores cargados en MCU, OBC y PFC.

**Explicación.** Evalúa la selección de PPE por margen: 400 V exige guantes de 1000 V y 800 V exige 1500 V, no el nominal del vehículo.

**Fuente.** [F38·s18] [F38·s31]

### q7-3 · Opción múltiple

**Pregunta.** Tras sustituir un conector del mazo de AT, el vehículo no cierra los contactores y no aparece alarma de aislamiento. ¿Qué se revisa primero?

- ✅ **Correcta:** El lazo de HVIL del conector, que corta la AT si no está íntegro. — El HVIL vigila la integridad del lazo y corta la alimentación cuando un conector queda desconectado.
- ❌ El monitoreo de aislamiento, que alarma por debajo de 100 Ω/V. — No hay alarma de aislamiento: ese sistema mide resistencia a masa, no la continuidad del lazo.
- ❌ El MSD, que debe retirarse para que los contactores cierren. — El MSD se retira para dejar el sistema seguro; con él fuera no hay cierre de AT.
- ❌ La batería de 12 V, que alimenta el motor de tracción. — La red de 12 V alimenta auxiliares y relés; no es la causa de un lazo HVIL abierto.

**Explicación.** Evalúa la primera barrera del sistema: un conector mal encajado abre el lazo de HVIL y la AT no se energiza aunque no haya fuga.

**Fuente.** [F38·s14] [F38·s15]

### q7-4 · Opción múltiple

**Pregunta.** Un BEV alerta por aislamiento después de una reparación, pero el mazo no muestra daño a la vista. ¿Cuál es la acción correcta?

- ✅ **Correcta:** Medir la resistencia entre la alta tensión y la masa, porque el monitor alarma bajo 100 Ω/V. — El fallo de aislamiento no se ve: se cuantifica midiendo la resistencia entre AT y chasis.
- ❌ Sustituir el mazo completo, ya que la alarma descarta cualquier otra causa. — Cambiar piezas sin medir es azar: la alarma señala resistencia baja, no un mazo dañado.
- ❌ Ignorar la alerta si desaparece al reiniciar el vehículo. — Reiniciar no borra una fuga real; el monitor volverá a alarmar al repetir la medición.
- ❌ Revisar solo el HVIL, que es el sistema encargado de las fugas a masa. — El HVIL vigila la continuidad del lazo; las fugas a masa las vigila el monitoreo de aislamiento.

**Explicación.** Evalúa el diagnóstico de aislamiento: la alarma por debajo de 100 Ω/V se confirma midiendo resistencia AT-masa, no observando el mazo.

**Fuente.** [F38·s15]

### q7-5 · Opción múltiple

**Pregunta.** Un técnico retira el MSD, espera dos minutos y mide 150 V de CC en el bus. ¿Qué hace antes de tocar cualquier punto de AT?

- ✅ **Correcta:** Esperar entre 5 y 10 min y verificar de nuevo por debajo de 60 V. — Los condensadores de MCU, OBC y PFC tardan ese tiempo en descargarse; 150 V sigue siendo peligroso.
- ❌ Tocar el bus, porque sin MSD ya no queda tensión peligrosa. — El MSD aísla el pack, pero los condensadores conservan carga y la medición lo demuestra.
- ❌ Reconectar el MSD para que el bus se descargue solo. — Reconectar el MSD devuelve energía al bus en lugar de descargarlo y agrava el riesgo.
- ❌ Esperar otros 30 segundos y medir únicamente entre positivo y negativo. — El tiempo es insuficiente y falta medir de cada polo a chasis antes de dar por seguro.

**Explicación.** Evalúa la espera de descarga tras el corte: retirar el MSD no basta si el bus conserva carga por encima de 60 V CC.

**Fuente.** [F38·s32] [F38·s31]

### q7-6 · Caso práctico

**Pregunta.** Un BEV carga a 800 V y su batería trabaja en ese nivel, pero el motor de tracción, el compresor de A/C y el DC/DC siguen en 400 V. El jefe de taller pide clasificar la arquitectura. ¿Cuál es?

- ✅ **Correcta:** Solo batería a 800 V: la carga rápida va en AT y el resto de los componentes queda en 400 V. — La arquitectura de solo batería reserva los 800 V al pack y mantiene motor y auxiliares en 400 V.
- ❌ 800 V global, porque la batería y el motor comparten el nivel de tracción. — La global lleva motor, A/C y DC/DC a 800 V; aquí esos tres siguen en 400 V.
- ❌ Medio 800 V, porque solo los componentes clave subieron de nivel. — En la medio 800 V el motor y el control también suben; aquí el motor sigue en 400 V.
- ❌ Plataforma de 400 V, porque el motor y los auxiliares trabajan en 400 V. — La batería de 800 V con carga rápida descarta clasificarla como plataforma de 400 V.

**Explicación.** Evalúa la clasificación de arquitecturas: la variante se define por qué componentes suben a 800 V y cuáles permanecen en 400 V.

**Fuente.** [F38·s04] [F38·s03]

## Módulo 8 · Balanceo de celdas

### q8-1 · Opción múltiple

**Pregunta.** Un módulo Audi e-tron es 3S4P y el pack encadena 36 módulos iguales. Al dimensionar el balanceo, ¿cuántas resistencias debe prever el técnico en total y por qué?

- ✅ **Correcta:** 108, porque hay 36 módulos de 3 grupos en serie y los paralelos no se cuentan. — Tres grupos en serie por módulo por 36 módulos dan 108 ramas; el 4P solo comparte nodo.
- ❌ 432, porque se multiplican los 36 módulos por 3 series y por 4 paralelos. — Multiplicar por los paralelos infla la cuenta: los grupos 4P se autoequilibran y no llevan rama.
- ❌ 144, tomando una rama por cada celda paralela de los 36 módulos. — Una rama por celda paralela duplica trabajo inútil; el 4P se equilibra solo en su nodo.
- ❌ 36, porque se instala una resistencia por módulo del pack. — Una por módulo ignora que cada módulo tiene tres grupos en serie que se ecualizan por separado.

**Explicación.** Evalúa la regla S: el número de resistencias iguala los grupos en serie, aquí 3 por módulo por 36 módulos, sin contar los paralelos.

**Fuente.** [F40·s01] [F40·s02]

### q8-2 · Opción múltiple

**Pregunta.** Un taller debe igualar 1 Ah de desequilibrio en un pack de 108 grupos y dispone de minutos, no de una noche entera. ¿Qué solución encaja con los datos del módulo?

- ✅ **Correcta:** Balanceo activo, con 1-10 A y resolución en minutos entre los grupos. — Con corrientes de 1 a 10 A el activo resuelve en minutos lo que el pasivo tarda horas.
- ❌ Balanceo pasivo con 47 mA, que iguala 1 Ah en unas 21 h. — Es justo lo contrario: 21 h de espera incumplen el requisito de minutos del taller.
- ❌ Balanceo pasivo con 50-200 mA y más resistencias en paralelo. — Más ramas descargan más rápido pero siguen solo descargando, sin transferir energía entre grupos.
- ❌ Balanceo activo, que cuesta de 3 a 10 veces menos que el pasivo. — El activo cuesta de 3 a 10 veces más, no menos; el dato está invertido en la opción.

**Explicación.** Evalúa la elección entre pasivo y activo por corriente y tiempo: el activo opera en amperios y resuelve en minutos.

**Fuente.** [F40·s02]

### q8-3 · Opción múltiple

**Pregunta.** Con 100 mA por rama sobre 68 Ω cada resistencia disipa 0,68 W, y el pack tiene 108 ramas activas a la vez sin ventilación propia. ¿Qué consecuencia debe anticipar el técnico?

- ✅ **Correcta:** Cerca de 73 W de calor dentro del pack, que no tiene ventilación propia. — Sumar 0,68 W en 108 ramas da unos 73 W que calientan el pack sin disipación adicional.
- ❌ 0,68 W en total, porque las ramas comparten la misma corriente. — El cálculo por rama no se reparte: cada una disipa su propia potencia y el total se suma.
- ❌ Ningún calor relevante, porque el pasivo tiene 80-90 % de eficiencia. — Esa eficiencia es del activo; el pasivo convierte todo el exceso en calor, con eficiencia del 0 %.
- ❌ Unos 73 W que el BMS disipa abriendo los MOS de cada rama. — Abrir los MOS corta la descarga, pero no evacua el calor ya generado dentro del pack.

**Explicación.** Evalúa el cálculo de potencia disipada y su efecto térmico: el pasivo convierte el exceso en calor acumulado.

**Fuente.** [F40·s02]

### q8-4 · Opción múltiple

**Pregunta.** En un pack LFP el BMS muestra diferencias de 8 mV entre grupos. ¿Por qué el módulo exige una precisión de ±1-2 mV en la adquisición?

- ✅ **Correcta:** Porque en la meseta plana del LFP un 10 % de SOC cabe en 10-20 mV y 5 mV ya confunden. — Con la meseta plana, un error de 5 mV puede ocultar un desequilibrio real o inventar uno.
- ❌ Porque el AFE debe medir también la corriente de 1-10 A del balanceo activo. — El AFE mide tensión de grupo, no corriente; la cifra de amperios pertenece al balanceo activo.
- ❌ Porque el aislamiento galvánico de 2,5 kV introduce ese error de lectura. — El aislamiento protege entre alta y baja tensión; la precisión depende del canal de medición.
- ❌ Porque el muestreo de 1 a 10 Hz obliga a promediar y perder resolución. — El muestreo fija la frecuencia de lectura; la precisión exigida es un requisito aparte del AFE.

**Explicación.** Evalúa por qué importa la precisión del AFE: en LFP la curva es plana y pocos milivoltios cambian el diagnóstico.

**Fuente.** [F40·s02]

### q8-5 · Opción múltiple

**Pregunta.** Un grupo reporta siempre el mismo valor fijo, incluso al cargar, mientras el resto cambia con normalidad. ¿Qué falla describe el módulo para ese síntoma?

- ✅ **Correcta:** Un canal de medición muerto, que entrega valor fijo o 0 V al BMS. — El módulo describe esa firma como medición muerta: el canal no sigue la tensión real del grupo.
- ❌ Una celda agotada del grupo, que ya no acepta carga. — Una celda agotada baja su tensión y varía; un valor fijo apunta al canal, no a la celda.
- ❌ Una resistencia de balanceo abierta en ese grupo. — La resistencia abierta deja de descargar y el grupo queda alto, pero la lectura seguiría variando.
- ❌ Un MOS en corto, que descarga el grupo de forma permanente. — El MOS en corto descarga sin control y el grupo baja de verdad, no se congela en un valor.

**Explicación.** Evalúa el diagnóstico diferencial: una lectura fija identifica el canal de medición, no una celda deteriorada.

**Fuente.** [F40·s02]

### q8-6 · Caso práctico

**Pregunta.** Un pack de 36 módulos 3S4P queda 12 h enchufado al 100 %. Al volver a medir, el ΔV sigue alto y un solo grupo aparece más bajo que los demás, con su rama caliente. ¿Qué conclusión y acción corresponden?

- ✅ **Correcta:** Hay una rama en corto en ese grupo; se revisa esa rama antes de culpar a la celda. — El módulo asocia un grupo que baja solo durante la ventana con una rama en corto.
- ❌ El balanceo no está actuando, porque el ΔV no bajó tras la ventana. — Un grupo que baja solo sí indica actuación; el ΔV alto se debe al desequilibrio que esa rama provoca.
- ❌ La celda de ese grupo está agotada y hay que sustituir el módulo completo. — Sin prueba de capacidad no se declara celda agotada; el dato de la rama caliente apunta al corto.
- ❌ El pasivo inyectó energía de más en ese grupo y lo desequilibró. — El pasivo solo descarga; no puede inyectar energía a un grupo ni desequilibrarlo por exceso.

**Explicación.** Evalúa el protocolo de 12 h y la lectura del ΔV: un grupo que baja solo delata una rama en corto, no una celda agotada.

**Fuente.** [F40·s02]

## Módulo 9 · Vehículos eléctricos de baja velocidad

### q9-1 · Opción múltiple

**Pregunta.** Una empresa de la CDMX registra un cuadriciclo eléctrico de 200 kg que alcanza 45 km/h. ¿Qué instrumento y distintivo le corresponden según el reglamento capitalino?

- ✅ **Correcta:** VEMEPE con placa tipo B, porque supera 25 km/h y 35 kg sin pasar de 350 kg. — El VEMEPE cubre motorizados de más de 25 km/h y 35 kg, y la placa tipo B va de 35 a 350 kg.
- ❌ Placa tipo A, porque todo cuadriciclo ligero se registra con esa categoría. — La placa tipo A corresponde a menos de 35 kg y este vehículo pesa 200 kg, así que no aplica.
- ❌ NOM-194-SE-2021, porque la norma cubre vehículos ligeros nuevos desde 200 kg. — La NOM-194 empieza en 400 kg de peso bruto vehicular, umbral que este cuadriciclo de 200 kg no alcanza.
- ❌ Ningún registro, porque los LSEV no tienen categoría vehicular en la CDMX. — El reglamento capitalino sí clasifica a estos motorizados como VEMEPE, con placas tipo A o tipo B.

**Explicación.** Evalúa el reparto de instrumentos por peso y velocidad. El vehículo supera los umbrales del VEMEPE y cae en el rango de placa tipo B, de 35 a 350 kg.

**Fuente.** [F18·p01]

### q9-2 · Opción múltiple

**Pregunta.** Un funcionario presenta la LGMSV como la base legal de la electromovilidad en México. ¿Cómo se rebate esa afirmación con lo que dice el artículo?

- ✅ **Correcta:** La ley es de seguridad vial y el término electromovilidad no aparece en su texto. — La LGMSV se ordena por seguridad vial y solo usa eléctrico como calificativo, sin regular la electromovilidad.
- ❌ La ley menciona la electromovilidad solo en sus definiciones, sin obligaciones. — El artículo precisa que el término no aparece en el texto; eléctrico solo califica definiciones, no es lo mismo.
- ❌ La ley fija el umbral de 350 kg del VEMEPE y por eso regula al LSEV. — El umbral de 350 kg pertenece al reglamento de la CDMX, no a la LGMSV, que usa 25 km/h y 35 kg.
- ❌ La ley excluye a los vehículos de más de 25 km/h, que quedan sin regulación. — La LGMSV usa 25 km/h y 35 kg como frontera de motorización, no como exclusión de vehículos rápidos.

**Explicación.** Distingue el alcance real de la LGMSV frente a la electromovilidad. La ley regula seguridad vial, no menciona el término y se ordena por el umbral de 25 km/h y 35 kg.

**Fuente.** [F19·p08] [F19·p21]

### q9-3 · Opción múltiple

**Pregunta.** Un triciclo eléctrico de reparto alcanza 20 km/h y pesa 30 kg. Frente al umbral de la LGMSV, ¿cómo debe clasificarse?

- ✅ **Correcta:** Vehículo no motorizado, porque no supera los 25 km/h ni los 35 kg del umbral. — La frontera exige superar ambos valores; con 20 km/h y 30 kg el triciclo queda del lado no motorizado.
- ❌ Vehículo motorizado, porque cualquier triciclo con motor eléctrico lo es. — El criterio es el umbral de velocidad y peso, no la presencia de un motor eléctrico ni el tipo de carrocería.
- ❌ VEMEPE, porque todo vehículo eléctrico ligero entra en esa categoría. — El VEMEPE exige superar 25 km/h y 35 kg, y además es una regla local de la CDMX, no de todo el país.
- ❌ Vehículo motorizado, porque sus 30 kg ya superan el límite de 35 kg. — Confunde la comparación: 30 kg está por debajo de 35 kg, así que no cruza el umbral de peso.

**Explicación.** Comprueba el umbral de motorización que fija la LGMSV. El triciclo no supera ni 25 km/h ni 35 kg, así que no cruza la frontera hacia lo motorizado.

**Fuente.** [F19·p21]

### q9-4 · Opción múltiple

**Pregunta.** Zhidou alcanzó 87 % de cuota en 2015 y quebró en 2019, cuando el subsidio dejó de cubrir a los vehículos de menos de 150 km. ¿Qué lectura conviene a un fabricante de LSEV?

- ✅ **Correcta:** La cuota alta no protege si el producto no evoluciona y la regla de subsidio cambia. — El caso muestra que el apoyo externo sostiene la venta solo mientras dura y no financia la siguiente generación.
- ❌ Una cuota superior al 60 % basta para conservar el mercado tras retirar el subsidio. — La cuota de Zhidou era alta y aun así quebró; el artículo atribuye el fracaso al descuido tecnológico.
- ❌ La quiebra se explica porque el subsidio se retiró a los vehículos de más de 150 km. — Invierte la regla: en 2018 se retiró el subsidio a los vehículos con autonomía inferior a 150 km.
- ❌ El segmento se hundió por falta de infraestructura de carga, no por el producto. — El artículo atribuye el desenlace al descuido de la actualización tecnológica y al cambio de la regla de subsidio.

**Explicación.** Evalúa la lección del caso Zhidou sobre cuota y subsidio. La respuesta correcta vincula la cuota alta con el descuido de la actualización tecnológica.

**Fuente.** [F39·s07]

### q9-5 · Opción múltiple

**Pregunta.** Un estudiante describe el LSEV como un auto urbano pequeño de dos plazas. ¿Qué conjunto de vehículos del artículo contradice mejor esa idea?

- ✅ **Correcta:** Triciclos, carritos de golf, pickups agrícolas, vehículos mineros y barredoras. — El segmento se define por el uso y abarca reparto urbano, turismo, campo y mina, no solo autos pequeños.
- ❌ Solo cuadriciclos de baja velocidad de 400 a 3 857 kg de peso bruto. — Ese rango es el alcance de la NOM-194 y deja fuera triciclos, carritos de golf y barredoras.
- ❌ Únicamente vehículos turísticos y autos de dos plazas con placa tipo B. — La placa tipo B es un distintivo de la CDMX; el segmento incluye además campo, mina y barredoras.
- ❌ Vehículos no motorizados de menos de 25 km/h y 35 kg de peso. — Ese es el umbral de la LGMSV para lo no motorizado, no la lista de vehículos que forman el LSEV.

**Explicación.** Verifica que el LSEV se define por el uso y no por el tamaño. La lista correcta reúne triciclos, carritos de golf, pickups agrícolas, vehículos mineros y barredoras.

**Fuente.** [F39·s16]

### q9-6 · Caso práctico

**Pregunta.** Una empresa de Puebla compra una pickup agrícola eléctrica de 380 kg de peso bruto vehicular y sin placas de la CDMX. Antes de matricularla, pregunta qué norma de seguridad vehicular le aplica.

- ✅ **Correcta:** Queda en la franja sin norma, porque el VEMEPE termina en 350 kg y la NOM-194 empieza en 400 kg. — Los 380 kg caen en la franja de 350 a 400 kg que ningún instrumento cubre técnicamente.
- ❌ El reglamento de la CDMX, porque el VEMEPE admite vehículos de hasta 350 kg. — El VEMEPE es una regla local de la CDMX y además su tope de 350 kg queda por debajo de 380 kg.
- ❌ La NOM-194-SE-2021, porque toda pickup agrícola nueva entra en su alcance desde 350 kg. — La NOM-194 arranca en 400 kg de peso bruto vehicular, así que no alcanza a un vehículo de 380 kg.
- ❌ La LGMSV, porque fija el umbral de 25 km/h y 35 kg para clasificar el vehículo. — La LGMSV regula seguridad vial y su umbral de motorización no sustituye una norma de seguridad vehicular.

**Explicación.** Aplica la lectura conjunta de los dos instrumentos por peso. Con 380 kg el vehículo queda en la franja que ninguno cubre, entre 350 y 400 kg.

**Fuente.** [F18·p01] [F20·p01]

## Módulo 10 · Mercado, política, normatividad y formación

### q10-1 · Opción múltiple

**Pregunta.** En 2025 México vendió 147,000 vehículos electrificados con 9.4 % de penetración y 21,000 unidades BEV. Una agencia afirma que la electrificación mexicana es mayoritariamente eléctrica pura. ¿Qué muestra la mezcla?

- ✅ **Correcta:** Que el 76.5 % fueron HEV: la penetración crece por la puerta híbrida, no por el BEV. — El 76.5 % de las ventas electrificadas de 2025 fueron HEV frente a 14.3 % de BEV.
- ❌ Que el BEV domina, con el 76.5 % de las ventas electrificadas del año. — Invierte la mezcla: el 14.3 % corresponde al BEV y el 76.5 % al HEV.
- ❌ Que la penetración de 9.4 % ya iguala el nivel global del mercado. — Confunde escalas: 9.4 % local queda por debajo del más de 15 % global de 2023.
- ❌ Que los 13,700 PHEV superan en volumen a los híbridos no enchufables. — Compara mal: los PHEV son 13,700 unidades, muy por debajo de las 112,400 HEV.

**Explicación.** Evalúa la lectura de la mezcla: en 2025 el mercado mexicano creció por el HEV y no por el BEV, aunque todo se contabilice como electrificado.

**Fuente.** [F1·s39]

### q10-2 · Opción múltiple

**Pregunta.** Un reporte de 2025 afirma cerca de 80,000 NEV de BYD y 70 % de cuota BEV, mientras el mismo año el mercado registra 21,000 BEV. ¿Cómo procede el analista?

- ✅ **Correcta:** Registrar el dato y marcarlo como no verificable, porque no cierra con las 21,000 unidades BEV. — El artículo pide registrar y marcar como no verificable la cifra que contradice el total BEV reportado.
- ❌ Publicarlo como cuota oficial, ya que el reporte lo atribuye al año 2025. — Reportar no equivale a verificar: la cifra contradice las 21,000 unidades BEV del mercado.
- ❌ Sumar las 80,000 a las 21,000 para estimar el parque BEV nacional. — Sumar cifras incompatibles infla el parque; una es de marca y otra del mercado total.
- ❌ Descartar las 21,000 unidades porque proceden del reporte de mercado. — Descarta el dato consistente y conserva el inconsistente, justo lo contrario de lo indicado.

**Explicación.** Evalúa el control de calidad del dato: una cifra que no cierra contra el total del mercado se registra y se advierte, no se usa como firme.

**Fuente.** [F1·s39]

### q10-3 · Opción múltiple

**Pregunta.** Un vehículo urbano de 30 km/h y 40 kg se ofrece como no motorizado para evitar el registro. Con los umbrales de la ley de seguridad vial, ¿cómo se clasifica y qué exige?

- ✅ **Correcta:** Motorizado: supera los 25 km/h y los 35 kg, aunque la ley no exija nada de batería. — Rebasa ambos umbrales de la ley; su eje es de tránsito y no toca la batería.
- ❌ No motorizado, porque sus 40 kg quedan por debajo del límite de peso. — El límite es 35 kg: con 40 kg ya supera el umbral que separa ambos regímenes.
- ❌ No motorizado, porque circular a 30 km/h es una velocidad baja. — El umbral es 25 km/h; circular a 30 km/h lo coloca del lado motorizado.
- ❌ Motorizado, y la ley lo obliga a certificar batería y reciclaje. — Acierta la clasificación pero inventa obligaciones: la ley no regula batería ni reciclaje.

**Explicación.** Evalúa el uso de los umbrales de 25 km/h y 35 kg y el límite material de la ley: ordena el tránsito, no la seguridad del producto.

**Fuente.** [F19·p21] [F19·p08]

### q10-4 · Opción múltiple

**Pregunta.** Un comprador exige el certificado de batería de la NOM-194-SE-2021 antes de importar un vehículo ligero nuevo de 2,000 kg. ¿Qué responde el técnico?

- ✅ **Correcta:** Que la NOM cubre dispositivos de seguridad de 400 a 3 857 kg y no regula batería, carga ni reciclaje. — La norma remite a UNECE y FMVSS y deja fuera batería, carga, autonomía y reciclaje.
- ❌ Que la NOM certifica la batería, porque el vehículo entra en su rango de peso. — Confunde el rango de peso con el alcance: entrar en peso no añade batería a la norma.
- ❌ Que la NOM mide la autonomía y el consumo del vehículo en ciclo oficial. — La autonomía queda explícitamente fuera del alcance de la NOM-194.
- ❌ Que la NOM solo aplica a vehículos de menos de 400 kg de peso bruto. — Invierte el rango: la norma aplica desde 400 kg, no por debajo de ese peso.

**Explicación.** Evalúa el alcance real de la NOM-194: su universo va de 400 a 3 857 kg y su materia son dispositivos de seguridad, no el sistema de energía.

**Fuente.** [F20·p01]

### q10-5 · Opción múltiple

**Pregunta.** El comité del ITZ propone un módulo NEV de 26 créditos en octavo y noveno semestre y anuncia que sus egresados podrán homologar vehículos. ¿Qué debe corregir el diseñador curricular?

- ✅ **Correcta:** El alcance: el módulo forma especialistas y entrega prototipo a escala o banco de pruebas, no homologa. — Los 26 créditos caben en el rango de 25 a 35, pero el alcance no incluye homologar.
- ❌ El número de créditos: 26 excede el rango oficial de 25 a 35 de la especialidad. — 26 sí cae dentro del rango: el error está en el alcance, no en los créditos.
- ❌ El semestre: el módulo debe ubicarse antes del octavo para ser transversal. — El artículo lo sitúa entre octavo y noveno; el problema declarado es otro.
- ❌ La idea de especialidad: las tres carreras del ITZ ya son especialidades NEV. — Son habilitadoras, no especialidades: ninguna estudia el vehículo eléctrico como objeto.

**Explicación.** Evalúa la distinción entre formar especialistas y homologar un vehículo, y el encaje del módulo en el rango oficial de créditos.

**Fuente.** [F21·p14] [F22·p01]

### q10-6 · Caso práctico

**Pregunta.** Un distribuidor de Puebla quiere vender un vehículo ligero nuevo de 380 kg de peso bruto, pero duda entre la NOM y el reglamento capitalino para revisar su seguridad. ¿Qué instrumento lo cubre y qué responde el técnico?

- ✅ **Correcta:** Ninguno: queda entre los 350 kg del reglamento capitalino y los 400 kg de la NOM, sin norma técnica de seguridad. — Entre 350 y 400 kg no hay norma técnica; además el reglamento es solo de la CDMX.
- ❌ La NOM-194, porque aplica a todo vehículo ligero nuevo que se comercialice. — La NOM arranca en 400 kg y este vehículo queda por debajo de ese umbral.
- ❌ El reglamento VEMEPE, con placa tipo A y licencia A1 para circular. — Ese reglamento rige en la CDMX y su universo llega a 350 kg, no a 380 kg.
- ❌ La ley de seguridad vial, que exige revisión de batería antes de la venta. — La ley ordena tránsito y no exige inspección ni certificación de batería.

**Explicación.** Evalúa el hueco normativo entre 350 y 400 kg y el alcance territorial del reglamento capitalino, que no rige en Puebla.

**Fuente.** [F18·p01] [F20·p01]


---

_Generado desde `eval/data/module-*.json`. No editar a mano._
