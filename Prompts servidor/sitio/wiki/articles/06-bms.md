# 6 · BMS — Sistema de Gestión de Batería

> **Resumen didáctico.** El BMS convierte un conjunto de celdas en un componente gobernable: mide, estima, protege, balancea y comunica. Para un técnico en electromovilidad es el punto donde se decide si el pack entrega la autonomía prometida y si una celda débil se detecta a tiempo.

## Conceptos clave

- **BMS.** Monitorea tensión, corriente, temperatura y SOC; protege, ecualiza y controla la carga y la descarga del pack [F35·s03].
- **BCU.** Módulo de control que fija la estrategia, estima el SOC y habla CAN con el vehículo [F35·s05].
- **AFE.** Chip dedicado a la lectura de tensión por celda; es el estándar de la industria [F35·s13].
- **Shunt.** Resistencia de 0,1 mΩ que mide corriente por la caída I·R [F35·s18].
- **NTC.** Termistor en divisor de tensión, adherido al punto que se vigila [F35·s21].
- **Coulomb counting.** Integración de la corriente en el tiempo para contar amperios-hora [F36·s53].
- **OCV.** Tensión de circuito abierto; corrige la estimación con el pack en reposo [F35·s39].
- **Tres relojes.** Milisegundos para proteger, segundos para controlar, horas para estimar [F36·s03].

## Desarrollo

### Tres módulos y diez funciones

Un pack se gobierna con tres módulos: detección, que reporta por SPI desde el front-end por celda o por módulo; control, la BCU que fija la estrategia y habla CAN; y la fuente de ecualización [F35·s05]. Dentro del pack se habla SPI; hacia el vehículo, CAN. Esa frontera cambia el diagnóstico.

Sobre esa arquitectura se montan diez funciones: detección de parámetros, estimación de estado —SOC, SOH, SOF, SOE y SOS—, control de carga, gestión térmica, ecualización, diagnóstico en línea, seguridad y alarma, comunicación de red, memoria y compatibilidad electromagnética [F35·s06]. Cada una decide en su escala: proteger en milisegundos, controlar en segundos, estimar en minutos u horas.

### Cómo se mide: tensión, corriente y temperatura

La tensión por celda admite cuatro caminos: ADC por celda, preciso y caro; modo común, barato con error creciente; diferencial con relés, preciso pero de placa grande; y AFE, el estándar de la industria [F35·s13].

| Magnitud | Método | Dato que lo caracteriza | Fuente |
| --- | --- | --- | --- |
| Tensión | ADC por celda | Preciso, pero costoso | [F35·s13] |
| Tensión | Modo común | Barato, con error creciente | [F35·s13] |
| Tensión | Diferencial con relés | Preciso, exige placa grande | [F35·s13] |
| Tensión | AFE | Estándar de la industria | [F35·s17] |
| Corriente | Shunt | 0,1 mΩ; a 100 A da 10 mV y 1 W | [F35·s18] |
| Corriente | Sensor Hall | Aislado, sin pérdida, más caro | [F35·s20] |
| Temperatura | NTC en divisor | 5 V y 1 kΩ: 25 °C dan 2,5 V | [F35·s21] |

La corriente se mide por caída en un shunt o con sensor Hall [F35·s18]. El shunt de 0,1 mΩ a 100 A produce 10 mV y disipa 1 W: poca señal y calor que hay que evacuar [F35·s19]. El Hall aísla y no pierde potencia, pero cuesta más [F35·s20]. La temperatura se toma con NTC en divisor, con DS18B20 o con chip integrado [F35·s22].

### Estimar el SOC: no se mide, se calcula

El SOC no se mide: se estima por OCV, resistencia interna, amperios-hora, tensión de carga, Kalman o redes neuronales y difusas [F35·s39]. En la práctica se combinan: amperios-hora como base, OCV para corregir en reposo y Kalman para fusionar modelo y medición [F35·s44]. El coulomb counting es aritmética directa: un pack de 100 Ah que entrega 20 A durante 0,5 h pierde 10 Ah, es decir 10 % de SOC [F36·s53].

Su límite es la deriva: la corriente tiene desfase y el tiempo se integra sin pausa, por eso el OCV corrige [F35·s44].

### Balanceo, protección y las tres escalas

Las celdas difieren en capacidad, tensión, resistencia interna y SOC; la diferencia nace en la fábrica y se amplifica por temperatura y posición en el pack [F35·s29]. La celda más débil limita la carga y la descarga, así que el pack entrega menos que la suma [F35·s32]. La ecualización pasiva disipa el exceso en una resistencia y la activa transfiere energía con capacitores, inductores o DC-DC [F35·s34]; en producción domina la pasiva, y la activa se reserva a reparación y gama alta [F35·s41].

El Prius usa catorce puntos de tensión con dos módulos por punto, tres sensores de temperatura y uno de corriente en el cable positivo [F35·s25]. No hay un sensor por celda: se mide por módulo y se infiere [F35·s25].

Los tres relojes ordenan la operación:

| Reloj | Decisión | Si se falla | Fuente |
| --- | --- | --- | --- |
| Milisegundos | Protección | Se abre el contactor | [F36·s03] |
| Segundos | Control | Derating o corte | [F36·s03] |
| Horas | Estimación | Error de autonomía | [F36·s03] |

### Galería y esquemas del tema

:::anim soc-fuga-termica-bms "Simulación interactiva · Modelo electrotérmico BMS, C-rate y falla térmica R×10 [Anexo D.1]"

![Esquema de la lámina «I. Composición y lógica de funcionamiento del sistema de gestión de ba».](../site/media/wiki/f06/s04_06_senal_de_control.png "Fig. 06.1 · Esquema de la lámina «I. Composición y lógica de funcionamiento del sistema de gestión de ba». [F35·s04] · Confianza B")

![Esquema de la lámina «Caso 1 de circuito de ecualización activa — Condensador - tipo adyacen».](../site/media/wiki/f06/s36_27_condensador_c1_portador_de_energia.png "Fig. 06.2 · Esquema de la lámina «Caso 1 de circuito de ecualización activa — Condensador - tipo adyacen». [F35·s36] · Confianza B")

![Esquema de la lámina «I. Composición y lógica de funcionamiento del sistema de gestión de ba».](../site/media/wiki/f06/s05_07_adaptador_de_alimentacion.png "Fig. 06.3 · Esquema de la lámina «I. Composición y lógica de funcionamiento del sistema de gestión de ba». [F35·s05] · Confianza B")

![Esquema de la lámina «4.2 Ecualización activa».](../site/media/wiki/f06/s35_26_4_2_ecualizacion_activa.png "Fig. 06.4 · Esquema de la lámina «4.2 Ecualización activa». [F35·s35] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Resistencia del shunt | 0,1 mΩ | [F35·s18] |
| Caída y disipación del shunt a 100 A | 10 mV y 1 W | [F35·s19] |
| Tensión del divisor NTC a 25 °C | 2,5 V (5 V, 1 kΩ) | [F35·s21] |
| Tensión del divisor NTC con 800 Ω | 2,22 V | [F35·s22] |
| Sensores de temperatura del Prius | 3 | [F35·s25] |
| Coulomb counting de ejemplo | 100 Ah, 20 A, 0,5 h → 10 Ah → 10 % | [F36·s53] |

## Errores frecuentes

- **Confundir el BMS con un fusible o el cargador.** Gobierna el pack completo: mide, estima, protege y ecualiza [F35·s03].
- **Suponer un sensor por celda.** El Prius mide por módulo con catorce puntos de tensión [F35·s25].
- **Decir que el SOC se mide.** Se estima; conviene combinar amperios-hora, OCV y Kalman [F35·s39].
- **Aplicar la escala equivocada.** Corregir el SOC en milisegundos o abrir el contactor por 10 mV es un error de reloj [F36·s03].
- **Creer que la ecualización activa es la norma.** En producción domina la pasiva [F35·s41].

## Demo relacionada

En el Battery Design Lab el estudiante configura el pack y sigue la telemetría del BMS para comprobar las diez funciones. Primero lee tensión por celda y corriente, e identifica qué método de medición representa cada lectura y por qué un shunt de 0,1 mΩ entrega tan poca señal. Después fuerza un desbalance, activa la ecualización y verifica si el pack recupera capacidad útil o solo disipa energía. Por último sigue el SOC durante una descarga y contrasta el coulomb counting con la corrección por OCV. La comprobación final es de escala: qué evento se resolvió en milisegundos, cuál en segundos y cuál en horas.
