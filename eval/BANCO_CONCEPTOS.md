# Banco de conceptos clave · Evaluación de Electromovilidad

> 60 conceptos agrupados en 10 módulos. Cada definición está respaldada por una cita del corpus del seminario.
> Este documento es la enumeración previa que pide el diseño de la evaluación: primero los conceptos, después las preguntas.

## Módulo 1 · Conceptos y contexto NEV

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c1-1` | **NEV** | Vehículo que emplea combustibles no convencionales como fuente de energía e integra control avanzado de potencia y tracción. | [F1·s04] |
| `c1-2` | **HEV** | Híbrido que combina motor de combustión y motor eléctrico, recupera energía y no admite carga externa. | [F1·s08] |
| `c1-3` | **EREV** | Híbrido con carga externa en el que el motor de combustión solo genera electricidad y el motor eléctrico impulsa siempre las ruedas. | [F1·s10] |
| `c1-4` | **Tres Eléctricos** | Batería, motor de tracción y control electrónico: definen autonomía, potencia y gestión del vehículo. | [F1·s17] |
| `c1-5` | **Plataforma de 800 V** | Arquitectura que eleva considerablemente la velocidad de carga y constituye la base física de la carga rápida. | [F1·s21] |
| `c1-6` | **Penetración** | Proporción de NEV en las ventas de vehículos nuevos; en China llegó a 35,7 % en 2023. | [F1·s36] |

## Módulo 2 · Fundamentos de electricidad y electrónica

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c2-1` | **Diodo** | Unión P-N que conduce en un solo sentido, del ánodo al cátodo, y bloquea la corriente en sentido inverso; en silicio cae 0,7 V. | [F2·s04] |
| `c2-2` | **LED** | Diodo que emite luz y se opera entre 3 y 20 mA, por lo que siempre lleva una resistencia limitadora en serie. | [F2·s11] |
| `c2-3` | **MOSFET** | Interruptor mandado por tensión cuya puerta queda aislada del canal por una capa de SiO2, sin contacto eléctrico con fuente ni drenador. | [F2·s18] |
| `c2-4` | **Inversión** | Conversión de corriente continua en corriente alterna; el circuito que la ejecuta se denomina inversor. | [F2·s21] |
| `c2-5` | **Contactor** | Relé de alta tensión que abre o cierra el circuito por mando eléctrico y se rotula con H final, como KH. | [F2·s23] |
| `c2-6` | **Megóhmetro** | Medidor de aislamiento con terminales L, E y G y tensiones nominales de 500 V, 1000 V o 2500 V. | [F2·s25] |

## Módulo 3 · Modelos NEV

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c3-1` | **NEV** | Etiqueta comercial que agrupa a los eléctricos puros y a los híbridos enchufables bajo un mismo rótulo de mercado, sin distinguir su arquitectura. | [F3·s14] [F3·s15] |
| `c3-2` | **BEV** | Vehículo que funciona únicamente con batería y no lleva motor de combustión; Tesla fabrica exclusivamente este tipo. | [F3·s02] |
| `c3-3` | **PHEV** | Híbrido enchufable que combina motor de combustión con batería recargable; el BMW 530e declara unos 110 km en modo eléctrico. | [F3·s15] |
| `c3-4` | **EREV** | Eléctrico de autonomía extendida que declara unos 200 km eléctricos y cerca de 1,000 km totales, como el L8 y el M9. | [F30·s43] |
| `c3-5` | **Autonomía CLTC** | Alcance que reportan las fichas chinas bajo el ciclo CLTC; el bZ3X declara 430, 520 y 610 km según su versión. | [F3·s11] |
| `c3-6` | **Precio de entrada** | Cifra de la versión más barata de una gama, no del modelo completo; el Seagull parte de 69,800 CNY en su variante de 305 km. | [F3·s06] |

## Módulo 4 · Arquitectura y funcionamiento del vehículo completo

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c4-1` | **Cadena de energía** | Recorrido único que va de la red al OBC, batería, PDU, MCU, motor, reductor y ruedas, con retorno al frenar. | [F30·s17] |
| `c4-2` | **PDU** | Bloque que reparte la alta tensión, protege con fusibles y relés, detecta fugas y precarga el condensador del MCU. | [F30·s26] |
| `c4-3` | **MCU** | Convertidor del motor con tres capas, control, accionamiento y potencia, y puente trifásico de seis IGBT o SiC MOSFET. | [F30·s11] |
| `c4-4` | **BMS** | Sistema que mide celda por celda, calcula el estado de carga, equilibra, protege e informa al resto del vehículo. | [F30·s12] |
| `c4-5` | **Frenada regenerativa** | El motor pasa a generador y devuelve energía, pero siempre convive con el freno hidráulico en un sistema doble. | [F30·s31] |
| `c4-6` | **Autonomía por ciclo** | La autonomía se declara con un ciclo normalizado y no a velocidad constante; WLTC es el más realista de los tres. | [F30·s23] |

## Módulo 5 · Batería de potencia

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c5-1` | **Capacidad y energía** | La capacidad mide carga disponible en amperios-hora; la energía en kWh resulta de multiplicarla por el voltaje nominal, así que no son sinónimos. | [F31·s15] |
| `c5-2` | **C-rate** | Corriente referida a la capacidad nominal, con unidad de 1/hora; equivale a cuántas baterías completas se consumen por hora. | [F31·s19] |
| `c5-3` | **Serie y paralelo** | La serie sube tensión sin tocar la capacidad y el paralelo sube capacidad y corriente en la misma proporción, así que el C-rate no cambia. | [F31·s22] |
| `c5-4` | **Fuga térmica** | Una celda genera calor más rápido de lo que lo disipa; puede contagiar a las celdas vecinas y exige barreras térmicas. | [F31·s27] |
| `c5-5` | **Vida de ciclo** | Cantidad de ciclos admisibles de una batería; la cifra solo significa algo junto con la profundidad de descarga empleada. | [F31·s26] |
| `c5-6` | **Selección por tarea** | Elegir la química según el uso real, porque la tarea decide si se necesita energía, potencia o vida. | [F31·s65] |

## Módulo 6 · BMS — Sistema de Gestión de Batería

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c6-1` | **BMS** | Sistema que monitorea tensión, corriente, temperatura y SOC, y que protege, ecualiza y controla la carga y la descarga. | [F35·s03] |
| `c6-2` | **AFE** | Chip dedicado a leer la tensión de cada celda; se adoptó como estándar de la industria por su integración y precisión. | [F35·s13] |
| `c6-3` | **Shunt** | Resistencia de 0,1 mΩ que mide la corriente por la caída I·R y que entrega poca señal con disipación de calor. | [F35·s18] |
| `c6-4` | **Coulomb counting** | Integración de la corriente en el tiempo para contar amperios-hora; su deriva se corrige con OCV en reposo. | [F36·s53] |
| `c6-5` | **Ecualización pasiva** | Balanceo que disipa en una resistencia el exceso de las celdas más cargadas, sin transferir energía entre ellas. | [F35·s34] |
| `c6-6` | **Tres relojes** | Regla de escalas del BMS: proteger en milisegundos, controlar en segundos y estimar en minutos u horas. | [F36·s03] |

## Módulo 7 · Alta tensión y operación segura

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c7-1` | **Alta tensión (AT)** | Circuito de tracción que opera entre 300 V y 800 V, con modelos que superan los 800 V y exigen protocolo propio. | [F38·s10] |
| `c7-2` | **Plataforma de 800 V** | Arquitectura cuyo valor nominal engaña: el rango real de trabajo va de 550 a 930 V y alcanza 950 V. | [F38·s03] |
| `c7-3` | **HVIL** | Interbloqueo de baja tensión que vigila la integridad del circuito de AT y corta la alimentación si se desconecta un conector. | [F38·s14] |
| `c7-4` | **Monitoreo de aislamiento** | Vigila la resistencia entre la alta tensión y la masa del chasis y alarma cuando ese valor baja de 100 Ω/V. | [F38·s15] |
| `c7-5` | **MSD** | Interruptor de mantenimiento colocado en serie dentro del pack; se retira para dejar el sistema seguro y se guarda en el bolsillo. | [F38·s06] |
| `c7-6` | **Margen de 1,5×** | Criterio de selección del guante aislante: su resistencia debe superar 1,5 veces el voltaje de trabajo del vehículo. | [F38·s18] |

## Módulo 8 · Balanceo de celdas

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c8-1` | **Grupo en serie (S)** | Conjunto de celdas encadenadas que suman tensión; es la unidad que el BMS mide y ecualiza y la que fija el número de resistencias. | [F40·s01] |
| `c8-2` | **Paralelo (P)** | Celdas unidas al mismo nodo que comparten corriente y se autoequilibran, por lo que no necesitan resistencia de balanceo propia. | [F40·s01] |
| `c8-3` | **Balanceo pasivo** | Disipa en calor el exceso del grupo más cargado mediante resistencias; solo descarga y por eso es fail-safe, nunca inyecta energía. | [F40·s02] |
| `c8-4` | **Balanceo activo** | Transfiere energía entre grupos con convertidores, alcanza 80-90 % de eficiencia y cuesta de 3 a 10 veces más que el pasivo. | [F40·s02] |
| `c8-5` | **ΔV entre grupos** | Diferencia entre el grupo más alto y el más bajo del pack; si no baja tras la ventana, el balanceo no está actuando. | [F40·s02] |
| `c8-6` | **AFE** | Circuito analógico de adquisición que entrega al BMS la tensión de cada grupo; cada uno cubre entre 12 y 16 grupos. | [F40·s02] |

## Módulo 9 · Vehículos eléctricos de baja velocidad

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c9-1` | **LSEV** | Vehículo eléctrico de baja velocidad que agrupa triciclos, cuadriciclos, carritos de golf, pickups agrícolas, vehículos mineros, maquinaria agrícola y barredoras. | [F39·s16] |
| `c9-2` | **VEMEPE** | Categoría del reglamento de la CDMX para motorizados de más de 25 km/h y 35 kg, hasta 350 kg, con placa tipo B. | [F18·p01] |
| `c9-3` | **NOM-194-SE-2021** | Norma mexicana de seguridad para vehículos ligeros nuevos cuyo peso bruto vehicular va de 400 a 3 857 kg. | [F20·p01] |
| `c9-4` | **Umbral de motorización** | Frontera de 25 km/h y 35 kg con la que la LGMSV separa un vehículo no motorizado de uno motorizado. | [F19·p21] |
| `c9-5` | **Franja sin norma** | Intervalo de 350 a 400 kg de peso vehicular donde el VEMEPE ya no aplica y la NOM-194 todavía no empieza. | [F18·p01] [F20·p01] |
| `c9-6` | **Cuota de mercado** | Porcentaje de ventas que un fabricante concentra en el segmento; Zhidou superó el 60 % y tocó 87 % en 2015. | [F39·s07] |

## Módulo 10 · Mercado, política, normatividad y formación

| ID | Concepto | Definición | Fuente |
|---|---|---|---|
| `c10-1` | **Penetración** | Porcentaje de electrificados sobre el total vendido; el mercado global pasó de menos de 1 % a más de 15 % entre 2015 y 2023. | [F1·s31] |
| `c10-2` | **HEV** | Híbrido no enchufable que en México sumó 112,400 unidades en 2025, el 76.5 % de las ventas electrificadas, y no se conecta a la red. | [F1·s39] |
| `c10-3` | **LGMSV** | Ley de seguridad vial cuyo eje es el tránsito: separa el vehículo no motorizado del motorizado con umbrales de 25 km/h y 35 kg, sin mencionar la electromovilidad. | [F19·p08] |
| `c10-4` | **NOM-194-SE-2021** | Norma de dispositivos de seguridad para vehículos ligeros nuevos de 400 a 3 857 kg; remite a UNECE y FMVSS y no toca batería, carga ni reciclaje. | [F20·p01] |
| `c10-5` | **VEMEPE** | Vehículo motorizado del reglamento de la CDMX: lleva placas tipo A y B, licencias A1 y A2 y paga 709 pesos de emplacado; no rige en Puebla. | [F18·p01] |
| `c10-6` | **Módulo NEV transversal** | Especialidad transversal de 26 créditos entre octavo y noveno semestre que forma especialistas NEV y cabe en el rango oficial de 25 a 35. | [F21·p14] |


---

_Generado desde `eval/data/module-*.json`. No editar a mano._
