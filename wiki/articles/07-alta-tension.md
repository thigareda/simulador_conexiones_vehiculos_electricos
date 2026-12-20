# 7 · Alta tensión y operación segura

> **Resumen didáctico.** El sistema de alta tensión es la parte del vehículo eléctrico donde un error no se perdona: trabaja muy por encima del umbral que el cuerpo humano tolera [F38·s10]. Para un técnico en electromovilidad, la competencia central no es el circuito, sino el protocolo que lo deja sin energía y la medición que lo demuestra.

## Conceptos clave

- **Alta tensión (AT).** Circuito de tracción que trabaja entre 300 V y 800 V; algunos modelos pasan de 800 V [F38·s10].
- **Umbral de seguridad.** El límite del cuerpo humano es 50 V CA / 120 V CC; en ingeniería se adoptan 36 V CA / 60 V CC, y 30–50 mA ya provocan fibrilación ventricular [F38·s10].
- **Plataforma de 400 V.** Arquitectura tradicional dominante, con lectura real de 230–450 V [F38·s03].
- **Plataforma de 800 V.** El valor nominal engaña: el rango real es 550–930 V, hasta 950 V [F38·s03].
- **HVIL.** Interbloqueo de baja tensión que vigila la integridad del circuito AT y corta la alimentación si se desconecta un conector [F38·s14].
- **MSD (interruptor de mantenimiento).** Va en serie dentro del pack; se retira para hacer seguro el mantenimiento y se guarda en el bolsillo del operario [F38·s06].
- **Monitoreo de aislamiento.** Vigila la resistencia entre AT y masa y alarma cuando baja de 100 Ω/V [F38·s15].
- **Margen de 1,5×.** Resistencia de los guantes respecto del voltaje de trabajo: 400 V exige 1000 V y 800 V, 1500 V [F38·s18].

## Desarrollo

### Dos plataformas, dos rangos

El 400 V y el 800 V no son etiquetas: son rangos de operación. La de 400 V es la plataforma tradicional dominante, de 230 a 450 V [F38·s03]. La de 800 V es un promedio, no una constante: va de 550 a 930 V y alcanza 950 V [F38·s03]. Hay que leer el valor real en el vehículo.

| Plataforma | Rango real de trabajo | Lectura de trabajo | Fuente |
| --- | --- | --- | --- |
| 400 V | 230–450 V | plataforma tradicional dominante | [F38·s03] |
| 800 V | 550–930 V (hasta 950 V) | valor promedio, no constante | [F38·s03] |

Sobre esa base hay tres arquitecturas: la **800 V global** lleva motor, batería, control, A/C y DCDC a 800 V; la **medio 800 V** deja solo los componentes clave en ese nivel; la **solo batería a 800 V** permite carga rápida con el resto en 400 V [F38·s04].

### Del umbral de seguridad a la tensión de trabajo

Entre los 36 V CA / 60 V CC de referencia [F38·s10] y los 950 V que alcanza la plataforma de 800 V [F38·s03] no media la precaución, sino el procedimiento. Portan esa tensión la batería de potencia, el motor de tracción, la PDU, el compresor eléctrico, el DC/DC, el OBC, el PTC, el relé de alta tensión, el interruptor de mantenimiento y el mazo de AT [F38·s05].

El mazo se diseña por cinco criterios: alto voltaje, corrientes de cientos de amperios instantáneos, grado IP67, inmunidad electromagnética y costo [F38·s07]–[F38·s09]. Su integridad la vigila el HVIL, que corta la AT antes de que se separen los contactos; con la detección de tapa abierta y la protección contra fugas forma la primera barrera [F38·s14].

La segunda barrera es la medición. El monitoreo de aislamiento cuantifica la resistencia AT-masa y alarma por debajo de 100 Ω/V [F38·s15]: un fallo de aislamiento no se ve, se mide. Se suman la descarga activa, que baja el bus a menos de 60 V CC en segundos, y la pasiva por resistencias redundantes [F38·s15], además del corte por colisión y la conexión equipotencial [F38·s16].

### PPE, corte seguro y verificación

El PPE se elige por el margen de 1,5×: la norma GB/T 47439—2026 exige que la resistencia de los guantes supere 1,5× el voltaje de trabajo, 400 V → 1000 V y 800 V → 1500 V [F38·s18]. Se suman casco, gafas o careta antiarco —las de miopía no las sustituyen—, calzado de suela de 5 kV, traje ignífugo, alfombra de al menos 5 mm y herramientas IEC/EN 60900 con certificación VDE [F38·s19]–[F38·s27]. El orden es casco, traje, calzado, gafas y guantes; se trabaja en pareja y el retiro es inverso tras confirmar el corte [F38·s28].

Las cuatro reglas de hierro son: cortar, verificar y etiquetar; equipo aislante completo; dos o más personas; esperar más de 5 minutos [F38·s31]. El lado de alta tensión solo se toca por debajo de 60 V [F38·s31]. La secuencia de corte queda así:

- Apagar y guardar la llave, para que el vehículo no pueda arrancar.
- Desconectar el borne negativo de la batería de 12 V y aislar el terminal [F38·s32].
- Esperar la descarga inicial de BMS, relés y condensadores.
- Retirar el MSD y guardarlo en el bolsillo [F38·s06].
- Esperar entre 5 y 10 min, tiempo de descarga de MCU, OBC y PFC [F38·s32].
- Verificar ausencia de tensión y no continuar si la lectura supera los 60 V CC [F38·s31].
- Desconectar primero el mazo de baja tensión y después los de alta [F38·s32].

La verificación se hace con multímetro CAT III, comprobado contra una fuente conocida antes y después de medir; se mide entre positivo y negativo y de cada polo a chasis, con valor y hora. Un cero medido en el punto equivocado no significa nada.

### Galería y esquemas del tema

:::anim precarga-pdu-at "Animación interactiva · Secuencia de precarga, bucle HVIL y descarga segura de alta tensión [F74·s14]"

![Esquema de la lámina «1.2 Sistema de alta tensión».](../site/media/wiki/f07/s05_04_puerto_de_carga_lenta_ca.png "Fig. 07.1 · Esquema de la lámina «1.2 Sistema de alta tensión». [F38·s05] · Confianza B")

![Esquema de la lámina «Sistema de alta tensión y normas de operación de Vehículos de Nueva En».](../site/media/wiki/f07/s01_03_sistema_de_alta_tension_y_normas_de_oper.png "Fig. 07.2 · Esquema de la lámina «Sistema de alta tensión y normas de operación de Vehículos de Nueva En». [F38·s01] · Confianza B")

![Esquema de la lámina «Sistema de alta tensión y normas de operación de Vehículos de Nueva En».](../site/media/wiki/f07/s01_02_sistema_de_alta_tension_y_normas_de_oper.png "Fig. 07.3 · Esquema de la lámina «Sistema de alta tensión y normas de operación de Vehículos de Nueva En». [F38·s01] · Confianza B")

![Esquema de la lámina «II. Protección de seguridad de alta tensión y uso de equipos de protec».](../site/media/wiki/f07/s25_14_calzado_botas_aislantes_principios_de_pr.png "Fig. 07.4 · Esquema de la lámina «II. Protección de seguridad de alta tensión y uso de equipos de protec». [F38·s25] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Límite de seguridad del cuerpo humano | 50 V CA / 120 V CC | [F38·s10] |
| Umbral adoptado en ingeniería | 36 V CA / 60 V CC | [F38·s10] |
| Corriente de fibrilación ventricular | 30–50 mA | [F38·s10] |
| Rango de la plataforma de 400 V | 230–450 V | [F38·s03] |
| Rango de la plataforma de 800 V | 550–930 V (hasta 950 V) | [F38·s03] |
| Alarma de monitoreo de aislamiento | 100 Ω/V | [F38·s15] |
| Margen de resistencia de los guantes | 1,5× el voltaje de trabajo | [F38·s18] |
| Espera tras retirar el MSD | 5–10 min | [F38·s32] |
| Tensión límite para tocar AT | menos de 60 V CC | [F38·s15] |

## Errores frecuentes

- **Tocar AT justo después del corte.** Los condensadores de MCU, OBC y PFC siguen cargados: hay que esperar 5–10 min y verificar [F38·s32].
- **Usar guantes de 1000 V en una plataforma de 800 V.** El margen de 1,5× obliga a 1500 V [F38·s18].
- **Invertir el orden de desconexión.** Primero la baja tensión, después la alta; al revés queda el BMS despierto [F38·s32].
- **Trabajar solo o sin etiquetar.** Cortar, verificar y etiquetar son los tres pasos indispensables, y se trabaja en pareja [F38·s31].

## Demo relacionada

En el simulador de cableado, el estudiante tiende dos mazos separados —alta y baja tensión— y justifica cada cruce, de modo que ningún conductor de AT comparta trayectoria con señal de baja tensión y que el recorrido respete el HVIL en cada conector. Antes de cerrar aplica su checklist: guantes por el margen de 1,5×, MSD retirado y en el bolsillo, espera de descarga cumplida y dos mediciones de ausencia de tensión con multímetro CAT III —entre polos y de cada polo a chasis—, con valor y hora. Una casilla sin marcar cierra la práctica.
