# 11 · Glosario esencial

> **Resumen didáctico.** El vocabulario mínimo para leer el corpus sin ambigüedades: siglas de arquitectura, magnitudes de batería, química de celdas y términos de seguridad de alta tensión. Si una sigla no está aquí, no se usa en el curso.

## Términos del curso

| Término | Significado |
| --- | --- |
| **NEV** | Vehículo de nueva energía; usa combustibles no convencionales y control avanzado |
| **BEV / HEV / PHEV / EREV / FCEV** | Eléctrico a batería / híbrido / híbrido enchufable / autonomía extendida / pila de combustible |
| **三电 (sān diàn)** | Los tres eléctricos: batería, motor y control |
| **VCU / MCU / BMS / OBC / PDU / DC-DC** | Controlador del vehículo / del motor / gestión de batería / cargador a bordo / distribución de AT / convertidor |
| **SOC / DOD / SOH** | Estado de carga / profundidad de descarga / estado de salud |
| **C-rate** | Corriente ÷ capacidad; normaliza el régimen |
| **CC-CV** | Carga a corriente constante y luego tensión constante |
| **LFP / NCM / NCA / LMO / LCO** | Químicas de cátodo de litio |
| **Fuga térmica / propagación** | Reacción exotérmica descontrolada de una celda / contagio a las vecinas |
| **Dendrita** | Depósito de litio metálico en aguja que puede perforar el separador |
| **Cell-to-pack / Blade** | Eliminar el módulo y hacer la celda estructural / celda larga LFP de BYD |
| **PEMFC / MEA / GDL / TPRD** | Pila de membrana / conjunto membrana-electrodo / difusor de gas / alivio de presión del tanque |
| **MPPT** | Seguidor del punto de máxima potencia |
| **NEDC / WLTC / CLTC** | Ciclos de homologación |
| **DTE** | Autonomía restante estimada |
| **VEMEPE** | Vehículo motorizado eléctrico personal (CDMX) |
| **LGMSV / NOM-194** | Ley General de Movilidad y Seguridad Vial / norma de dispositivos de seguridad |
| **T-MEC / ENME** | Tratado México-EE. UU.-Canadá / Estrategia Nacional de Movilidad Eléctrica |
| **BMS / BCU / AFE** | Sistema de gestión de batería / unidad de control / front-end analógico |
| **SOF / SOE / SOS** | Estado de función / de energía / de seguridad |
| **OCV** | Tensión de circuito abierto; se usa en reposo para corregir el SOC |
| **Shunt / Hall** | Resistencia de precisión para medir corriente / sensor de corriente por campo magnético |
| **Coulomb counting** | Integración de la corriente en el tiempo para estimar el SOC |
| **Kalman** | Filtro que combina predicción del modelo y medición para estimar el estado |
| **Ecualización pasiva / activa** | Disipar el exceso como calor / transferir energía entre celdas |
| **MSD** | Interruptor de mantenimiento: abre la serie del pack y se guarda en el bolsillo del técnico |
| **HVIL** | Interbloqueo de alta tensión: bucle de señal que corta la AT antes de separar los contactos |
| **PPE** | Equipo de protección personal (guantes, calzado, careta, casco, traje, alfombra) |
| **LOTO** | *Lockout/Tagout*: bloqueo y etiquetado de la energía antes de intervenir |
| **CAT III / CAT IV** | Categorías de seguridad de instrumentos de medida según el entorno |
| **VDE** | Certificación de herramienta aislada (IEC/EN 60900) |
| **IP67** | Protección total contra polvo e inmersión temporal |
| **LTO** | Titanato de litio: 2,4 V, altísima potencia y vida, baja energía específica (dato externo al corpus) |
| **Peukert** | Ley empírica que corrige la capacidad disponible según el régimen de descarga |
| **AFE** | *Analog front-end*: circuito que mide y digitaliza la tensión de cada grupo |
| **CAN** | *Controller Area Network*: bus serie diferencial multi-maestro de BOSCH (años 80), hasta 1 Mbps |
| **Dominante / recesivo** | Nivel lógico 0 (3,5 V / 1,5 V) / nivel lógico 1 (2,5 V / 2,5 V); el 0 gana el arbitraje |
| **SOF / EOF** | Inicio de trama (1 bit dominante) / fin de trama (7 bits recesivos) |
| **DLC** | *Data Length Code*: 4 bits que codifican 0–8 bytes de datos |
| **DBC** | Archivo que describe mensajes, señales y factores de un bus para decodificarlo |
| **IDR0–IDR3** | Registros del controlador CAN donde se reparte el identificador extendido de 29 bits |
| **SNA** | *Signal Not Available*: código bruto que marca un dato inválido |
| **Terminación** | Resistencia de 120 Ω en cada extremo físico del bus; ≈60 Ω entre CAN_H y CAN_L |
| **SPDX** | Identificador estándar de licencia en la cabecera de cada archivo |
| **Eje de tracción integrado (e-axle)** | Conjunto que reúne motor, reductor, diferencial y eje motriz en una sola unidad |
| **«Tres en uno» / «varios en uno»** | Grados de integración del eje: motor+inversor+reductor, y luego más componentes |
| **NVH** | Ruido, vibración y aspereza (*Noise, Vibration, Harshness*): confort acústico y vibratorio |
| **GCU** | Unidad de control del cargador (*Ground/Charger Control Unit* según el fabricante): gobierna la carga |
| **PDU** | Unidad de distribución de potencia: reparte la alta tensión entre los consumidores |
| **HVIL** | Interbloqueo de alta tensión: bucle de señal que corta la AT antes de separar un conector |
| **LIN** | Bus serie de bajo costo y una sola línea, para periféricos lentos |
| **T-BOX** | Módulo de telemetría del vehículo: conecta el auto con la nube |
| **智驾 (zhì jià)** | «Conducción inteligente»: acabado con asistentes avanzados y dominio de automatización |
| **ESC / EPB / EPS** | Control de estabilidad / freno de estacionamiento eléctrico / dirección asistida eléctrica |
| **IBOOSTER** | Servofreno eléctrico inteligente (Bosch) |
| **Reactivo** | Pregunta de examen con opciones, clave y justificación por opción |
| **Polaridad (P / N)** | Enunciado positivo («cuál es») o negativo («cuál NO es») |
| **P1V / N1F** | Una sola verdadera entre tres falsas / una sola falsa entre tres verdaderas |
| **Par gemelo** | Dos reactivos de la misma situación con la respuesta invertida |
| **Blueprint** | Distribución planificada de reactivos por nivel cognitivo y dificultad |
| **Distractor** | Opción falsa que encarna un malentendido documentado |
| **Banco dinámico** | Plantilla que genera cifras distintas en cada intento |
| **Cobertura** | Reactivos por deck; mínimo exigido en este banco |

## Cómo usarlo

- **Antes de un examen:** cubre la columna derecha y explica cada sigla en una frase.
- **Antes de un diagrama:** identifica si el término pertenece al vehículo (BEV, HEV, PDU), a la batería (SOC, C-rate, LFP) o a la seguridad (HVIL, MSD, LOTO).
- **Antes de una práctica:** verifica el equipo de protección y el vocabulario de la norma; confundir `MSD` con un fusible es un error de operación, no de nomenclatura.

Fuente: `Conocimiento_acumulado.md` §Anexo B.
