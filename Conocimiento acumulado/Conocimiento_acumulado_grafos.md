---
id: G14
titulo: "Grafo de conocimiento acumulado · Seminario de Electromovilidad ITZ 2026"
version: "2.44"
tipo: grafo
cluster: integrador
fuentes: [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20, F21, F22, F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F34, F35, F36, F37, F38, F39, F40, F41, F42, F43, F44, F45, F46, F47, F48, F49, F50, F51, F52, F53, F54, F55, F56, F57, F58, F59, F60, F61, F62, F63, F64, F65, F66, F67, F68, F69, F70, F71, F72, F73, F74, F75, F76, F77, F78, F79, F80, F81, F82, F83, F84, F85, F86, F87, F88, F89, F90, F91, F92, F93, F94, F95, F96, F97, F98, F99, F100, F101, F102, F103, F104, F105, F106, F107, F108, F109, F110, F111, F112, F113, F114, F115, F116, F117, F118, F119, F120]
n_nodos: 596
n_aristas: 836
actualizado: 2027-01-02
documento_hermano: "Conocimiento_acumulado.md"
---

# G14 · Grafo de conocimiento acumulado

**Propósito.** Consolidar en una sola estructura el conocimiento producido en toda la carpeta: el marco del seminario, la arquitectura del vehículo, la batería de potencia, la electrónica de taller, el mercado, la política, la normativa, el currículo, el bus CAN y el método con que todo se construyó. Es el grafo que se consulta cuando se quiere **ver el sistema completo** y el que se actualiza cuando aparece evidencia nueva.

**Preguntas que responde**
- ¿Qué sabemos y con qué evidencia?
- ¿Cómo se conecta un componente con una decisión de compra o con una materia del currículo?
- ¿Dónde están las contradicciones y la frontera de conocimiento?
- ¿Qué activos permiten convertir el conocimiento en docencia, laboratorio o trámite?

**Relación con los grafos previos.** Este archivo no sustituye a G00–G13: los **integra** y añade el conocimiento de las versiones didácticas 4b y 9b (F30, F31), del simulador (F33) y de los desarrollos de banco (F34). Reutiliza los IDs ya definidos cuando existen; los nuevos se marcan con su fuente.

---

## 0 · Convenciones

Se aplican las reglas de [`Analisis_NEV/grafos/00_ontologia.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/grafos/00_ontologia.md):

- **Tipos de nodo:** `CON-` concepto, `TEC-` tecnología, `CMP-` componente, `MAT-` material/química, `PRD-` producto, `EMP-` empresa, `ORG-` organización, `MKT-` mercado, `POL-` política/norma, `HIT-` hito, `DAT-` dato, `PER-` persona, `PRY-` proyecto, `PRG-` programa, `ESP-` especialidad, `ASG-` asignatura, `RIE-` reto, `EVT-` evento, `PROC-` procedimiento, `INS-` instrumento, `PREG-` pregunta, `INSG-` insight, `CLU-` clúster.
- **Relaciones:** vocabulario cerrado de 20 relaciones. No se inventan relaciones ad hoc.
- **Confianza:** `A` explícito en la fuente; `B` inferencia directa de dos o más pasajes; `C` interpretación, cálculo o propuesta.
- **Citas:** `[F1·s18]` diapositiva, `[F1·n18]` notas, `[F5·p1]` página; `[G10]` remite a un grafo previo. Las aristas de método y de propuesta pueden citar [G00], [G13] o el archivo interno cuando su evidencia es el propio sistema; son la única excepción al ancla [F#].
- **Regla de oro:** si una afirmación no está en el catálogo de aristas, no forma parte del grafo.

### 0.1 Fuentes nuevas

| ID | Documento | Anclas |
|---|---|---|
| **F30** | 4b. Estructura y funcionamiento de VNE — versión didáctica (50 diapositivas) | `[F30·s01]`…`[F30·s50]` |
| **F31** | 9b. Batería de potencia — versión didáctica (69 diapositivas) | `[F31·s01]`…`[F31·s69]` |
| **F32** | 9-11 动力电池 (original chino, 100 diapositivas) | fuente de F31 |
| **F33** | Simulador VB «Sistema de simulación y aprendizaje de VE» | `[F33]` |
| **F34** | Patentes y modelos de utilidad del banco (CN201721646858 / CN208507066U y familia; ver §63) | `[F34]` |
| **F35** | 12-14. Sistema de Gestión de Batería (BMS) — original (45 diapositivas) | `[F35·s01]`…`[F35·s45]` |
| **F36** | 12-14b. Sistema de gestión de batería (BMS) — versión didáctica (59 diapositivas) | `[F36·s01]`…`[F36·s59]` |
| **F37** | 4. Estructura del vehículo completo y principio de funcionamiento — original (76 diapositivas) | `[F37·s01]`…`[F37·s76]` |
| **F38** | 5-8. Sistema de alta tensión y normas de operación — original (33 diapositivas) | `[F38·s01]`…`[F38·s33]` |
| **F39** | 1. Introducción a vehículos eléctricos de baja velocidad (19 diapositivas) | `[F39·s01]`…`[F39·s19]` |
| **F40** | Balanceo de celdas (ES) (2 diapositivas) | `[F40·s01]`…`[F40·s02]` |
| **F41** | 5-8b. Balanceo de celdas y sistema de alta tensión — versión didáctica (56 diapositivas) | `[F41·s01]`…`[F41·s56]` |
| **F42** | Documento hermano `Conocimiento_acumulado.md`: proyecto de software, marco legal y mapas | `[F42·§21]`…`[F42·§23]` |
| **F43** | 8. Tecnología de motor de tracción y control de VNE — original (8 diapositivas; refrigeración motor/MCU y norma 2025) | `[F43·s01]`…`[F43·s08]` |
| **F44** | 15-16. Enfriamiento, inspección y mantenimiento de la batería de potencia — original (25 diapositivas + 6 notas) | `[F44·s01]`…`[F44·s25]` |
| **F45** | 17-18. Proceso de desmontaje y montaje del paquete de batería de potencia y puntos clave de seguridad — original (30 diapositivas + 30 notas) | `[F45·s01]`…`[F45·s30]` |
| **F46** | 8b. Tecnología de motor de tracción y control de VNE — versión didáctica (46 diapositivas + PDF) | `[F46·s01]`…`[F46·s46]` |
| **F47** | 15-16b. Enfriamiento, inspección y mantenimiento de la batería — versión didáctica (48 diapositivas + PDF) | `[F47·s01]`…`[F47·s48]` |
| **F48** | 17-18b. Desmontaje y montaje del paquete de batería y seguridad — versión didáctica (48 diapositivas + PDF) | `[F48·s01]`…`[F48·s48]` |
| **F49** | 1. Tecnología de motor de tracción y control de VNE — original complementario (55 diapositivas) | `[F49·s01]`…`[F49·s55]` |
| **F50** | 1b. Tecnología de motor de tracción y control de VNE — versión didáctica desde F49 (35 diapositivas + PDF) | `[F50·s01]`…`[F50·s35]` |
| **F51** | 12. Motor de tracción - cableado y bus CAN (37 diapositivas) | `[F51·s01]`…`[F51·s37]` |
| **F52** | Matriz de comunicación VCU-MCU (2 hojas: `Sheet1` + `Leyenda_ES`) | `[F52·Sheet1]`, `[F52·Leyenda_ES]`, `[F52·f1]`…`[F52·f25]` (fila de la señal) |
| **F53** | Ejercicio de registros de identificador (DOCX: 82 párrafos + 3 tablas) | `[F53·p1]`…`[F53·p67]`, `[F53·T1]`, `[F53·T2]` |
| **F54** | Software de laboratorio CANTest V2.33 + drivers USB-CAN (13 archivos, 11,05 MB) | `[F54·g1]`…`[F54·g16]` (guía), `[F54·m.1]`…`[F54·m.6.9]` (manual) |
| **F55** | 15. Motor de CC con escobillas (36 diapositivas) | `[F55·s01]`…`[F55·s36]` |
| **F56** | 16. Motor de CC sin escobillas / BLDC (24 diapositivas) | `[F56·s01]`…`[F56·s24]` |
| **F57** | 17. Motor asíncrono de CA (43 diapositivas) | `[F57·s01]`…`[F57·s43]` |
| **F58** | 18. Motor síncrono de imanes permanentes / PMSM (29 diapositivas) | `[F58·s01]`…`[F58·s29]` |
| **F59** | 19. Prueba del aislamiento de devanados (30 diapositivas) | `[F59·s01]`…`[F59·s30]` |
| **F60** | 20. Pruebas de circuitos del controlador (28 diapositivas) | `[F60·s01]`…`[F60·s28]` |
| **F61** | 21. Desmontaje y montaje de componentes mecánicos (30 diapositivas) | `[F61·s01]`…`[F61·s30]` |
| **F62** | 22. Reductor y diferencial (30 diapositivas) | `[F62·s01]`…`[F62·s30]` |
| **F63** | 15b–22b versiones didácticas (8 decks `.pptx` + 8 `.pdf`) | `[F63]` (lote generado 03-12-2026) |
| **F64** | Arquitectura e implementación de base de datos relacional MariaDB (`BDD Design/`, 7 archivos + BD `simulador` en vivo en MariaDB 12.3.4) | `[F64·§30]` |
| **F65** | Despliegue productivo, auditoría y endurecimiento de seguridad integral (`didaktikos.com.mx`: SO Ubuntu 26.04.1, Nginx, API Node.js 22, `SimuCANBus`, evaluación 100 % servidor y MariaDB sin `test`) | `[F65·§31]` |
| **F66** | Ingeniería inversa estática de CANTest v2.33 (REA 7.0 + Ghidra 12.2, 14 bundles) y reconstrucción web `SimuCANBus` | `[F66]` (`arquitectura-cantest.md`, `Simulador/SimuCANBus/`) |
| **F67** | `5.pptx` — Tecnología del conjunto de eje de tracción eléctrica integrado (30 diapositivas, Fu Wenjun) | `[F67·s01]`…`[F67·s30]` |
| **F68** | Diagrama eléctrico del Huawei AITO M7 · versión de conducción inteligente (2023) | `[F68]` (279 PDF en 5 secciones) |
| **F71** | 27 Estructuras y fallas del sistema de tracción (30 diapositivas + 30 notas, Fu Wenjun) | `[F71·s01]`…`[F71·s30]` |
| **F72** | 12 VCU - funciones y estrategias de control (31 diapositivas + 31 notas) | `[F72·s01]`…`[F72·s31]` |
| **F73** | 13 Gestión de la energía y modos de funcionamiento (29 diapositivas + 29 notas) | `[F73·s01]`…`[F73·s29]` |
| **F74** | 14 PDU - estructura y circuito de alta tensión (32 diapositivas + 32 notas) | `[F74·s01]`…`[F74·s32]` |
| **F75** | 15 Seguridad del sistema de alta tensión (35 diapositivas + 35 notas) | `[F75·s01]`…`[F75·s35]` |
| **F76** | 16 OBC y sistema de carga lenta (28 diapositivas + 28 notas) | `[F76·s01]`…`[F76·s28]` |
| **F77** | 17 Carga rápida de CC (25 diapositivas + 25 notas) | `[F77·s01]`…`[F77·s25]` |
| **F78** | 18 Convertidor CC-CC y red de 12 V (29 diapositivas + 29 notas) | `[F78·s01]`…`[F78·s29]` |
| **F79** | 12b–18b, 26b y 27b — didácticas del bloque nuevo (9 `.pptx` + 9 `.pdf`) | `[F79·s01]`…`[F79·s14]` |
| **F80** | Equipos e instrumentos para talleres de vehículos de combustión y electrificados (13 diapositivas) | `[F80]` |

> **Nomenclatura (v2.10, ampliada a 00–39 en v2.14).** En diciembre de 2026 las dos carpetas se renumeraron **00–31** para que el orden
> de archivo coincida con el temario (tabla completa en el `Anexo E` del documento hermano). Los **IDs F no
> cambian**: los rótulos de arriba conservan el número con que llegó cada deck y esta es su equivalencia
> actual — F43 y F46 → `21 Motor de tracción - refrigeración`; F49 → `19 Motor de tracción - tecnología y
> control`; F51 → `20 Motor de tracción - cableado y bus CAN`; F55–F58 → `22`–`25`; F59–F62 → `28`–`31`;
> F67 → `26`; F30 → `05`; F31 → `08`; F36 → `09`; F41 → `06-07`; F47 → `10`; F48 → `11`; F50 → `19`.

| **F106** | Uniformización y enriquecimiento de las 53 didácticas | `[F106]` |
| **F107** | IGA V6 (2012), fuente rectora de Robótica Móvil | `[F107·s01]`…`[F107·s05]` |
| **F108** | Artículo CIINDET V8, andar tolerante a fallas con algoritmo genético | `[F108·s04]` |
| **F109** | Simulador CNN operativo (2026) | `[F109·s01]` |
| **F110** | Firmware `Master.c` (PIC18F2550 / PIC16F887) | `[F110·s01]` |
| **F111** | Chua y Yang (1988), Cellular neural networks: Theory | `[F111·s01]` |
| **F112** | Arena y Fortuna (2002), Analog cellular locomotion control | `[F112·s01]` |
| **F113** | Yang y Kim (1998), Fault-tolerant locomotion | `[F113·s01]` |
| **F114** | Frasca, Arena y Fortuna (2004), Bio-inspired emergent control | `[F114·s01]` |
| **F115** | Isermann (2005), Model-based fault detection and diagnosis | `[F115·s01]` |
| **F116** | Estado del arte 2026 del proyecto | `[F116·s03]` |
| **F117** | Paquete local `Conocimiento acumulado CENDET` (13 documentos de nivel raíz; conciliación y retiro) | `[F117·s1]`…`[F117·s7]` |
| **F118** | `04_INVENTARIO.xlsx` de CENDET (568 fuentes, 7 079 pares, 67 actuales) | `[F118·s1]` |
| **F119** | `06_ESTADO_DEL_ARTE.md` de CENDET (2005–2026) | `[F119·s3]`…`[F119·s5]` |
| **F120** | Auditoría de la biblioteca de skills y sus capas (19 generadas, 16 raíz, 5 plataforma) | `[F120·s1]` |

### 0.2 Los dieciséis clústeres

| Clúster | Nodos | Pregunta |
|---|---|---|
| **A · Contexto** | Actores, evento, oficio y activos | ¿Quién produjo el conocimiento y en qué marco? |
| **B · Arquitectura** | Taxonomía, cadena de energía, componentes | ¿Cómo funciona un NEV? |
| **C · Batería** | Estructura, magnitudes, químicas, seguridad | ¿De dónde sale la energía y por qué se degrada? |
| **D · Electrónica** | Dispositivos, conversión, medición | ¿Qué sostiene la práctica técnica? |
| **E · Mercado** | Regiones, empresas, productos, datos | ¿Quién compite y a qué precio? |
| **F · Política** | Incentivos, leyes, NOM, reglamentos | ¿Qué permite y qué prohíbe la norma? |
| **G · Formación** | Programas, especialidades, brechas | ¿Qué se enseña y qué falta? |
| **H · Frontera** | Insights, preguntas, contradicciones | ¿Qué no sabemos? |
| **I · Método** | Grafos, corpus, validación, activos | ¿Cómo se produce y se mantiene el conocimiento? |
| **J · BMS y patrón** | BMS, medición, ecualización, SOC y patrón didáctico | ¿Cómo se gobierna la batería y cómo se enseña? |
| **K · Plataforma y proyecto** | Didaktikos, E-Prix, Battery Lab, REA, ingeniería inversa, licenciamiento y mapas de despliegue | ¿Cómo se convierte el conocimiento en software que se usa? |
| **L · Tracción, térmica y desmontaje** | Motor/MCU/FOC, refrigeración (norma 2025), mantenimiento Diario/A/B y SOP desmontaje/montaje | ¿Cómo se controla y enfría el tren motriz y cómo se mantiene y desmonta el pack sin accidentes? |
| **M · Bus CAN** | Física del bus, trama, IDR, matriz VCU-MCU, experimento de banco y CANTest | ¿Cómo hablan los ECUs entre sí y cómo se documenta y verifica esa conversación? |
| **N · Documentación técnica y biblioteca** | Manual de diagramas del AITO M7, biblioteca china, prompts, imágenes caracterizadas y manuales propios | ¿Con qué documentos reales se verifica y se produce todo lo anterior? |
| **N2 · Traducción editorial** | Escaneos bitonales, OCR, restauración previa, figuras generadas, gate de calidad y skills | ¿Cómo se convierte un libro chino en material en español? |
| **O · Gestión del vehículo y electrónica de potencia** | VCU, EMS, PDU, seguridad de AT, OBC, carga rápida y CC/CC, más el mapa de fallas del sistema de tracción | ¿Quién decide, quién reparte, quién protege y quién carga? |
| **Q · Diagnóstico y fallas** | 114 fallas con AMEF, síntomas, pruebas y acciones; árboles y reglas | ¿Cómo se pasa del síntoma a la causa y a la reparación? |
| **P · Evaluación y banco de preguntas** | Reactivos, cobertura, polaridad, imágenes asociadas, plantillas dinámicas y validación | ¿Cómo se comprueba que el conocimiento se adquirió y no se memorizó? |

---

## 1 · Catálogo de nodos

### 1.1 Clúster A · Contexto y actores

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| EVT-SEMINARIO-2026 | Seminario de Formación Profesional en Electromovilidad | Evento | 18-11 a 17-12-2026; presencial; sede ITP | [F5·p1] |
| ORG-TECNM | Tecnológico Nacional de México | Organización | convoca y recibe la transferencia | [F5·p1] |
| ORG-UTS | Universidad de Transporte de Shandong | Organización | imparte el seminario; perfil del ponente | [F5·p1] [F4·s01] |
| ORG-ITP | Instituto Tecnológico de Puebla | Organización | sede del seminario | [F5·p1] |
| ORG-ITZ | Instituto Tecnológico de Zacatepec | Organización | destinatario del oficio; unidad de análisis | [F5·p1] |
| ORG-AMEXCID | Agencia Mexicana de Cooperación Internacional para el Desarrollo | Organización | coordina la cooperación | [F5·p1] |
| ORG-EMBAJADA-CN | Oficina Comercial de la Embajada de China en México | Organización | organiza con la UTS | [F5·p1] |
| ORG-MOFCOM-AIBO | Instituto de Capacitación para Funcionarios Internacionales (Colegio Vocacional de Comercio Exterior de Shandong) | Organización | formación de funcionarios; niveles jerárquicos | [F5·p1] [F6·h] |
| PER-LIU-XINLEI | Liu Xinlei | Persona | ponente; proyectos de tracción y bancos | [F4·s01] |
| POL-OFICIO-1166 | Oficio M00.3/1166/2026 | Política | 12-11-2026; designa docentes; objetivo de transferencia | [F5·p1] |
| PRY-BANCO-TREN-MOTRIZ | Banco de prácticas de tren motriz VE (modelo de utilidad) | Proyecto | motor, MCU, pedal, selector, batería y relés sobre base móvil; patente de tercero, uso sujeto a licencia | [F30·s33] [F34] |
| PRY-SIMULADOR-VE | Sistema de simulación y aprendizaje de VE (VB, Zhang Qi) | Proyecto | 10 formularios; 2 proyectos; documentación de código | [F33] |
| PRY-FSAE | Monoplaza eléctrico FSAE | Proyecto | chasis tubular, motor, batería de tracción y suspensión | [F30·s33] |

### 1.2 Clúster B · Taxonomía, arquitectura y cadena de energía

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| CON-NEV | Vehículo de nueva energía | Concepto | combustible no convencional; control avanzado; eficiente, limpio, inteligente, económico | [F1·s04] |
| CON-BEV | Vehículo eléctrico a batería | Concepto | única fuente: batería; cero emisiones locales | [F1·s06] [F30·s03] |
| CON-HEV | Vehículo eléctrico híbrido | Concepto | combustión + eléctrico; normalmente no enchufable | [F1·s06] [F30·s35] |
| CON-PHEV | Híbrido enchufable | Concepto | modo eléctrico puro y modo híbrido; batería mayor | [F1·s06] |
| CON-EREV | Eléctrico de autonomía extendida | Concepto | BEV con generador de gasolina que nunca mueve las ruedas | [F30·s42] |
| CON-FCEV | Eléctrico de pila de combustible | Concepto | H₂ + O₂ → electricidad + agua; no se recarga, se rellena | [F30·s45] [F31·s53] |
| CON-LSEV | Vehículo eléctrico de baja velocidad | Concepto | cuatriciclo urbano de bajo costo; caso chino | [F3·s18] |
| CON-VEMEPE | Vehículo motorizado eléctrico personal | Concepto | >25 km/h y >35 kg; hasta 350 kg; CDMX | [F18·p01] [F19·p08] |
| CON-ARQUITECTURA-BEV | Arquitectura del vehículo eléctrico | Concepto | seis bloques: chasis/carrocería + 4 sistemas | [F30·s07] |
| CON-ESCALA-ELECTRIFICACION | Escala de electrificación | Concepto | combustión → HEV → PHEV → EREV → BEV/FCEV | [F1·s06] |
| CON-TRES-CAPAS | Modelo de tres capas | Concepto | dispositivo → sistema → mercado | [G10] |
| CON-CADENA-ENERGIA | Cadena de energía de la red a la rueda | Concepto | cargar, propulsar, recuperar | [F30·s17] |
| CON-PRECIO-ENTRADA | Precio de entrada | Concepto | variable que separa mercado masivo de nicho | [F3·s06] [F3·s17] |
| CON-ADOPCION | Adopción de la tecnología | Concepto | velocidad de penetración en el mercado | [F1·s31] |
| CON-EFICIENCIA | Eficiencia energética | Concepto | energía útil / energía entregada | [F30·s10] |
| CON-ALTA-TENSION | Alta tensión vehicular | Concepto | ≥400 V; cables y conectores naranja | [F30·s08] [F30·s09] |
| CON-VOLTAJE | Voltaje | Concepto | seis acepciones: terminal, abierto, nominal, trabajo, corte de carga y descarga | [F31·s13] |
| CON-SEGURIDAD | Seguridad | Concepto | requisito mínimo para subir una batería a un coche | [F31·s10] [F20·p01] |
| CON-PLATAFORMA-800V | Plataforma de 800 V | Concepto | duplica la tensión de 400 V y acelera la carga | [F1·s21] |
| CON-CARGA-RAPIDA | Carga rápida | Concepto | requiere plataforma de 800 V e inversores | [F1·s21] [F2·s21] |
| CMP-CHASIS | Chasis | Componente | base estructural que se conserva | [F30·s07] |
| CMP-CARROCERIA | Carrocería | Componente | se conserva del auto tradicional | [F30·s07] |
| CMP-MOTOR-TRACCION | Motor de tracción | Componente | reversible; par desde 0 rpm; 90-95 % de eficiencia | [F30·s10] [F30·s18] |
| CMP-MCU | Controlador del motor (MCU) | Componente | 3 capas; puente trifásico de 6 IGBT/SiC | [F30·s11] |
| CMP-REDUCTOR | Reductor | Componente | relación fija; sustituye a la caja de cambios | [F30·s20] |
| CMP-BATERIA-POTENCIA | Batería de potencia | Componente | almacena energía; define autonomía, costo y seguridad | [F1·s17] [F31·s29] |
| CMP-BMS | Sistema de gestión de batería | Componente | mide, calcula SOC, equilibra, protege e informa | [F30·s12] [F31·s12] |
| CMP-OBC | Cargador a bordo | Componente | CA→CC; 7-11 kW; solo corriente alterna | [F30·s13] |
| CMP-DCDC | Convertidor DC/DC | Componente | baja 400 V a 12 V; 1-3 kW | [F30·s13] |
| CMP-PDU | Caja de distribución de alta tensión | Componente | distribuye, protege, detecta fugas y precarga | [F30·s26] |
| CMP-VCU | Controlador del vehículo | Componente | decide par, velocidad y reparto de freno | [F30·s14] |
| CMP-SISTEMA-AUX | Sistema auxiliar | Componente | dirección, A/C, freno, tablero, luces | [F30·s16] |
| CMP-BATERIA-12V | Batería auxiliar de 12 V | Componente | alimenta VCU y relés; sin ella no arranca | [F30·s28] |
| CMP-COMPRESOR-AC | Compresor de A/C eléctrico | Componente | motor propio; consume batería, no par del motor | [F30·s15] |
| CMP-SERVOFRENO | Servofreno con bomba de vacío | Componente | sustituye el vacío del motor de combustión | [F30·s31] |
| TEC-FRENO-REGENERATIVO | Frenado regenerativo | Tecnología | motor como generador; limitado por velocidad, SOC y temperatura | [F30·s31] [F30·s32] |
| CON-PRECARGA | Circuito de precarga | Concepto | resistencia + relé KP para cargar el condensador del MCU | [F30·s27] |
| PROC-DESENERGIZACION | Protocolo de desenergización | Procedimiento | cortar, esperar descarga, verificar ausencia de tensión | [F30·s33] [F2·s29] |
| CON-HVIL | Interbloqueo de alta tensión (HVIL) | Concepto | vigila la integridad del circuito AT; corta al desconectar un conector | [F38·s14] |
| CON-MONITOREO-AISLAMIENTO | Monitoreo de aislamiento | Concepto | resistencia AT-masa; alarma si baja de 100 Ω/V | [F38·s15] |
| CON-DESCARGA-AT | Descarga activa y pasiva | Concepto | activa: bus <60 V CC en segundos; pasiva: resistencias redundantes | [F38·s15] |
| CON-EQUIPOTENCIAL | Conexión equipotencial | Concepto | carcasas AT unidas a masa; evita descarga indirecta | [F38·s16] |
| CMP-INTERRUPTOR-MANTENIMIENTO | Interruptor de mantenimiento | Componente | corta la serie del pack; se retira en mantenimiento | [F38·s06] |
| CMP-MAZO-AT | Mazo de cables de alta tensión | Componente | transmite AT; factores: voltaje, corriente, IP67, EMI, costo | [F38·s07] |
| DAT-PLAT-400V | Rango de la plataforma 400 V | Dato | 230–450 V de trabajo | [F38·s03] |
| DAT-PLAT-800V | Rango de la plataforma 800 V | Dato | 550–930 V (hasta 950 V) | [F38·s03] |
| DAT-LIMITE-SEGURIDAD | Límite de seguridad corporal | Dato | 50 V CA / 120 V CC; ingeniería 36/60 V | [F38·s10] |
| DAT-CORRIENTE-LETAL | Umbral letal de corriente | Dato | 30–50 mA fibrilación ventricular | [F38·s10] |
| DAT-WLTC-CICLOS | Ciclo de homologación WLTC | Dato | 4 fases; máx 56,5/76,6/97,4/131,3 km/h; 1800 s | [F37·s24] |
| DAT-RECUP-15 | Recuperación de frenado | Dato | −15 % consumo; +10–30 % autonomía (hasta 15–50 % urbano) | [F37·s45] |

### 1.3 Clúster C · Batería y almacenamiento

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| CON-BATERIA-REACCION | La batería guarda una reacción | Concepto | dos vestidores y una membrana; iones dentro, electrones fuera | [F31·s04] |
| CON-INTERCALACION | Intercalación | Concepto | iones entran y salen sin destruir la estructura | [F31·s45] [F31·s46] |
| CMP-CELDA | Celda | Componente | electrodo, separador, electrolito, carcasa; ~3,7 V | [F31·s29] [F31·s30] |
| CMP-MODULO | Módulo | Componente | celdas + soporte, colectores y sensores | [F31·s29] |
| CMP-PACK | Pack | Componente | módulos + AT, protección, refrigeración, service switch | [F31·s29] [F31·s32] |
| CMP-SISTEMA-BATERIA | Sistema de batería | Componente | packs + circuitos + unidad de control | [F31·s29] |
| CMP-SEPARADOR | Separador | Componente | deja pasar iones y bloquea electrones; su integridad es seguridad | [F31·s30] |
| TEC-CELDA-CILINDRICA | Celda cilíndrica | Tecnología | 18650, 21700, 32650; robusta y barata | [F31·s30] [F31·s31] |
| TEC-CELDA-PRISMATICA | Celda prismática | Tecnología | dominante en China; 97-98 % de cuota en 2025 | [F31·s42] |
| TEC-CELDA-POUCH | Celda pouch | Tecnología | ligera y flexible; exige compresión | [F31·s30] |
| MAT-LFP | Fosfato de hierro y litio (LiFePO₄) | Material | olivino; 3,2 V; muy segura, barata, larga vida; poca energía/kg | [F31·s43] [F31·s44] |
| MAT-NCM | Litio ternario NCM | Material | en capas; 3,7 V; máxima energía; menos seguro | [F31·s43] |
| MAT-NCA | Litio ternario NCA | Material | en capas; alta energía; bajo en seguridad según tabla | [F31·s44] |
| MAT-LMO | Manganato de litio (LiMn₂O₄) | Material | espinela; 3-4 V; seguro y fácil; capacidad baja | [F31·s43] |
| MAT-LCO | Cobaltato de litio (LiCoO₂) | Material | en capas; 3,7 V; excelente electroquímica; caro y poco seguro | [F31·s43] |
| MAT-PLOMO | Plomo-ácido | Material | 2,0 V; 30-40 Wh/kg; barato, robusto, pesado | [F31·s36] [F31·s37] |
| MAT-NIMH | Níquel-hidruro metálico | Material | 1,2 V; 70-95 Wh/kg; seguro; 20 %/mes de autodescarga | [F31·s40] |
| MAT-SOLIDO | Electrolito sólido | Material | 300-400 Wh/kg esperados; más seguridad; interfaz difícil | [F31·s63] |
| TEC-BLADE | Batería Blade de BYD | Tecnología | LFP; celda 960 × 90 × 13,5 mm; celda estructural | [F31·s64] |
| TEC-CELL-TO-PACK | Cell-to-pack | Tecnología | elimina el módulo; uso del espacio 40 → 60 % | [F31·s64] |
| TEC-SUPERCONDENSADOR | Supercondensador | Tecnología | 1-10 Wh/kg; 1 000-2 000 W/kg; >500 000 ciclos | [F31·s60] |
| TEC-VOLANTE-INERCIA | Volante de inercia | Tecnología | 150 Wh/kg; 5 000-10 000 W/kg; 25 años | [F31·s61] |
| TEC-SOLAR-MPPT | Solar + MPPT | Tecnología | generador a bordo; +50 % de potencia con MPPT | [F31·s62] |
| TEC-PILA-PEM | Pila PEM | Tecnología | electrolito sólido; H⁺; 40-60 % de eficiencia | [F31·s52] [F31·s53] |
| CMP-STACK | Stack de pila | Componente | ~0,7 V/celda; 400 celdas ≈ 280 V; ~60 % del costo | [F31·s55] [F31·s57] |
| CMP-TANQUE-H2 | Tanque de hidrógeno | Componente | 35 MPa (China) / 70 MPa (fuera); TPRD | [F31·s58] |
| CON-SOC | Estado de carga (SOC) | Concepto | 0-100 %; % de batería; ventana útil 10-90 % | [F31·s25] |
| CON-DOD | Profundidad de descarga (DOD) | Concepto | 100 % − SOC; más profundidad, menos vida | [F31·s25] |
| CON-CAPACIDAD | Capacidad | Concepto | Ah; carga eléctrica; corriente × tiempo | [F31·s15] |
| CON-ENERGIA | Energía | Concepto | kWh; capacidad × voltaje; da autonomía | [F31·s15] |
| CON-POTENCIA | Potencia | Concepto | kW; energía por unidad de tiempo; da aceleración | [F31·s17] |
| CON-CRATE | C-rate | Concepto | I ÷ Cn; propiedad intensiva; normaliza el régimen | [F31·s18] [F31·s22] |
| CON-DENSIDAD-ENERGIA | Energía específica | Concepto | Wh/kg y Wh/L; el indicador rey del peso | [F31·s16] |
| CON-DENSIDAD-POTENCIA | Densidad de potencia | Concepto | W/kg y W/L; depende del área de electrodo | [F31·s17] |
| CON-RESISTENCIA-INTERNA | Resistencia interna | Concepto | causa caída de tensión y calor | [F31·s13] [F31·s20] |
| CON-VIDA-CICLO | Vida de ciclo | Concepto | ciclos hasta perder capacidad; siempre con DOD | [F31·s26] |
| CON-AUTODESCARGA | Autodescarga | Concepto | plomo ~30 %/mes; NiMH ~20 %/mes; litio <5 %/mes | [F31·s26] |
| CON-FUGA-TERMICA | Fuga térmica | Concepto | una celda genera calor más rápido de lo que lo disipa | [F31·s27] |
| CON-PROPAGACION-TERMICA | Propagación térmica | Concepto | contagio de la fuga a las celdas vecinas | [F31·s27] |
| CON-DENDRITA | Dendrita de litio | Concepto | depósito metálico en aguja que perfora el separador | [F31·s48] |
| CON-CC-CV | Protocolo CC-CV | Concepto | corriente constante y luego tensión constante | [F31·s21] |
| CON-DERATING | Derating térmico | Concepto | el BMS baja el C-rate permitido en frío o calor | [F31·s21] |
| CON-EFECTO-PEUKERT | Efecto Peukert | Concepto | a régimen alto baja la capacidad disponible | [F31·s20] |
| CON-VENTANA-SOC | Ventana útil de SOC | Concepto | 10-90 % típico; protege la vida útil | [F31·s25] |
| CON-BALANCEO | Balanceo de celdas | Concepto | iguala carga para que ninguna se degrade antes | [F30·s12] |
| CON-CALOR-I2R | Calor por efecto Joule | Concepto | Q = I²·R·t; proporcional al C-rate por Ah | [F31·s20] |
| CON-AGRUPACION-SERIE | Agrupación en serie | Concepto | suma voltaje; la capacidad no cambia | [F31·s33] |
| CON-AGRUPACION-PARALELO | Agrupación en paralelo | Concepto | suma capacidad; el voltaje no cambia | [F31·s33] |
| DAT-12-ENSAYOS | Doce ensayos de seguridad | Dato | 4 categorías × 3 ensayos | [F31·s11] |
| DAT-95S2P | Resultado 95S2P | Dato | 190 celdas; 351,5 V; 50 Ah; pack de 350 V y 50 Ah | [F31·s34] |
| PRY-MODELO-BATERIA | Modelo de batería del simulador | Proyecto | 6 variables de estado; 5 ecuaciones por paso | [F31·s24] |
| DAT-BALANCEO-REGLA | Regla de balanceo N = S | Dato | resistencias de balanceo = grupos en serie S; independiente de P | [F40·s01] |
| DAT-WULING-26S1P | Wuling MINI EV 26S1P | Dato | 96 V nominal; 26 resistencias; balanceo pasivo | [F40·s01] |
| DAT-AUDI-108 | Audi e-tron 108 resistencias | Dato | módulo 3S4P; 36 módulos → 108 series → 108 resistencias | [F40·s02] |
| INSG-BALANCEO-SERIE | El balanceo cuenta series, no paralelos | Insight | las P se autoequilibran sin resistencia individual | [F40·s01] |

### 1.4 Clúster D · Electrónica y taller

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| CMP-DIODO | Diodo | Componente | caída 0,7 V (Si) / 0,2 V (Ge); rectifica | [F2·s10] [F2·n10] |
| CMP-LED | LED | Componente | 3-20 mA; 2 V rojo/amarillo; 3 V azul/verde | [F2·s11] [F2·s12] |
| CMP-BJT | Transistor BJT | Componente | conmutación y amplificación; NPN en el corpus | [F2·s15] |
| CMP-MOSFET | MOSFET | Componente | >100 kHz y <250 V; rápido | [F2·s20] |
| CMP-IGBT | IGBT | Componente | <25 kHz y >400 V; 2.º componente más caro tras la batería | [F2·s19] [F2·n19] |
| MAT-SIC | Carburo de silicio (SiC) | Material | conmuta más rápido y aguanta más temperatura que el IGBT | [F30·s11] |
| CMP-INVERSOR | Inversor | Componente | CC→CA; puente trifásico; habilita la plataforma de 800 V | [F2·s21] [F1·s21] |
| CMP-RECTIFICADOR | Rectificador | Componente | CA→CC; base del OBC | [F2·s14] [F30·s13] |
| CMP-RELE | Relé | Componente | corta y conecta; bobina de 12 V | [F2·s22] [F30·s28] |
| CMP-FUSIBLE | Fusible | Componente | protección contra sobrecorriente | [F2·s22] [F30·s26] |
| INS-MULTIMETRO | Multímetro | Instrumento | tensión, corriente y continuidad | [F2·s25] |
| INS-MEGOHMETRO | Megóhmetro | Instrumento | 500/1000/2500 V; 120 r/min; L, E, G | [F2·s25] [F2·s26] |
| PROC-MEDICION-AISLAMIENTO | Medición de aislamiento | Procedimiento | medir MΩ entre AT y chasis; descargar 2-3 min | [F2·s28] [F2·s29] |
| CON-AISLAMIENTO | Aislamiento eléctrico | Concepto | resistencia entre conductores y chasis; seguridad de AT | [F2·s29] [F30·s26] |
| INS-GUANTE-AISLANTE | Guantes aislantes | Instrumento | margen 1,5×; prueba de inflado y tensión cada 6 meses | [F38·s18] [F38·s22] |
| INS-HERRAMIENTA-AISLADA | Herramienta aislada | Instrumento | IEC/EN 60900; VDE; 1000 V CA / 1500 V CC | [F38·s27] |
| INS-CALZADO-AISLANTE | Calzado/botas aislantes | Instrumento | suela 5 kV; corta el circuito a tierra | [F38·s25] |
| PROC-CORTE-ENERGIA | Operación estándar de corte de energía | Procedimiento | 4 pasos: apagar, 12 V, service switch 5–10 min, desconectar mazo | [F38·s32] |
| PROC-PPE | Colocación e inspección de PPE | Procedimiento | casco→traje→calzado→gafas→guantes; trabajo en pareja | [F38·s28] |

| DAT-EQUIPOS-TALLER | Equipos e instrumentos de taller | Dato | cuatro categorías: comunes, combustión, electrificados y resumen; 13 láminas | [F80] |
| CMP-MEDIDOR-AISLAMIENTO | Medidor de resistencia de aislamiento | Componente | mide el aislamiento entre el circuito de AT y la carrocería; prueba con el sistema desenergizado | [F80] |
| CMP-ESCANER-BATERIA | Escáner de diagnóstico de batería de tracción | Componente | lee el BMS: tensión, temperatura y diferencia entre celdas; detecta desequilibrios | [F80] |
| CMP-ECUALIZADOR-CELDAS | Cargador-descargador ecualizador | Componente | varios canales; iguala tensión y capacidad de celdas o módulos | [F80] |
| PROC-SELECCION-EQUIPOS | Selección de equipos de taller | Procedimiento | define modelo, cantidad y distribución por puestos según la estructura del vehículo | [F80] |
### 1.5 Clúster E · Mercado, producto y datos

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| MKT-GLOBAL | Mercado global | Mercado | >90 % en tres regiones; penetración 15 %+ en 2023 | [F1·s31] |
| MKT-CHINA | Mercado chino | Mercado | 9,5 M; 35,7 % de penetración; 80 %+ privado | [F1·s36] |
| MKT-MEXICO | Mercado mexicano | Mercado | 147 000 electrificados en 2025; 9,4 % | [F1·s39] |
| MKT-EUROPA | Mercado europeo | Mercado | uno de los tres polos | [F1·s31] |
| MKT-EEUU | Mercado estadounidense | Mercado | uno de los tres polos; subsidios no cuantificados | [F1·s32] |
| EMP-TESLA | Tesla | Empresa | 103 000 (2017) → 1,655 M (2025); marca + tecnología | [F3·s02] |
| EMP-BYD | BYD | Empresa | >4,6 M NEV (2025); litio propio; Seagull | [F3·s05] [F3·s06] |
| EMP-TOYOTA | Toyota | Empresa | Prius 1997; THS II; bZ4X, bZ3X, bZ7 | [F3·s07]–[F3·s14] |
| EMP-BMW | BMW | Empresa | PHEV e i3-i7; precios de 228 000 a 808 000 CNY | [F3·s15] [F3·s16] |
| EMP-WULING | Wuling | Empresa | MINIEV 2020; 554 000 uds. en 2022; 1,11 M acumulados | [F3·s17] |
| EMP-GEELY | Geely | Empresa | 1 687 767 NEV en 2025 (+90 %); 56 % de penetración | [F3·s20] |
| EMP-LI-AUTO | Li Auto | Empresa | EREV L6-L9; 250-460 mil CNY | [F30·s43] |
| EMP-AITO | AITO | Empresa | EREV M5-M9; M9 46,98-56,98 万 | [F30·s43] |
| PRD-MODEL-3 | Tesla Model 3 | Producto | 4 720 × 1 848 × 1 442 mm; 230 000-340 000 CNY | [F3·s03] |
| PRD-MODEL-Y | Tesla Model Y | Producto | 4 751 × 1 921 × 1 624 mm; desde 260 000 CNY | [F3·s03] |
| PRD-SEAGULL | BYD Seagull | Producto | desde 69 800 CNY; versiones 305/405 km | [F3·s06] |
| PRD-MINIEV | Wuling Hongguang MINIEV | Producto | 28 800-50 000 CNY; 120-170 km; 100 km/h | [F3·s17] |
| PRD-XINGYUAN | Geely Xingyuan | Producto | desde 65 800 CNY | [F3·s21] |
| PRD-BZ3X | Toyota bZ3X | Producto | 430-610 km CLTC; 109 800-159 800 CNY | [F3·s11] [F3·s14] |
| PRD-LI-L8 | Li Auto L8 | Producto | EREV 6 plazas; ≈200 km eléctricos; ≈1 000 km totales | [F30·s43] |
| PRD-AITO-M9 | AITO M9 | Producto | EREV de lujo; serie M5-M9 | [F30·s43] |
| DAT-CN-2023-95M | Producción y ventas China 2023 | Dato | 9,5 millones+ | [F1·s36] |
| DAT-CN-PEN-357 | Penetración China 2023 | Dato | 35,7 % | [F1·s36] |
| DAT-MX-2025-147K | Ventas electrificadas México 2025 | Dato | 147 000; 9,4 % | [F1·s39] |
| DAT-MX-2025-HEV | HEV México 2025 | Dato | 112 400 (76,5 %) | [F1·s39] |
| DAT-MX-2025-BEV | BEV México 2025 | Dato | 21 000 (14,3 %) | [F1·s39] |
| DAT-MX-1S-2026-95K | Ventas electrificadas 1S-2026 | Dato | 95 000; 12,6 % | [F1·s39] |
| DAT-BYD-MX-70 | Cuota BYD en BEV México | Dato | ~70 % | [F1·s39] |
| DAT-BYD-MX-80K | BYD NEV México 2025 | Dato | «cerca de 80 000»; en conflicto con 21 000 BEV | [F1·s39] |
| DAT-GEELY-2025 | Ventas NEV Geely 2025 | Dato | 1 687 767; +90,0 % | [F3·s20] |
| DAT-SEAGULL-69800 | Precio Seagull 305 Active | Dato | 69 800 CNY | [F3·s06] |
| PRD-PANDA-MINI | Geely Panda mini | Producto | 39 900–53 900 CNY; 20/30 kW; LFP 9,61/17,03 kWh; 120/200 km | [F39·s06] |
| PRD-LITTLE-ANT | Chery Little Ant | Producto | 54 900–60 900 CNY; 36 kW; 271 km CLTC; 30–80 % en 40 min | [F39·s04] [F39·s05] |
| EMP-ZHIDOU | Zhidou | Empresa | cuota LSEV hasta 87 % (2015); quiebra 2019 | [F39·s07] |
| EMP-CHERY | Chery | Empresa | fabricante del Little Ant | [F39·s04] |
| DAT-ZHIDOU-87 | Cuota pico de Zhidou (2015) | Dato | 87 %; >60 % habitual | [F39·s07] |
| DAT-XINGYUAN-DETALLE | Geely Xingyuan 2026 | Dato | 65 800 CNY; 310/410 km; 58/85 kW; CATL; 11 kWh/100 km | [F39·s02] |

### 1.6 Clúster F · Política y normatividad

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| POL-CN-SUBSIDIO | Subsidio chino a la compra | Política | vigente hasta fines de 2022 | [F1·s37] |
| POL-CN-EXENCION-2027 | Exención del impuesto de compra | Política | vigente hasta fines de 2027 | [F1·s37] |
| POL-CN-PLACA-VERDE | Placa verde | Política | derecho de vía y ventaja regulatoria | [F1·s37] |
| POL-CN-DOBLE-CREDITO | Doble crédito | Política | obliga a compensar consumo y producción NEV | [F1·s37] |
| POL-MX-ENME | Estrategia Nacional de Movilidad Eléctrica | Política | publicada en 2023; meta 2050 | [F1·s40] |
| POL-TMEC | T-MEC | Política | reglas de origen; presión hacia la localización | [F1·s40] |
| POL-LGMSV | Ley General de Movilidad y Seguridad Vial | Política | 2022; reforma 2023; 50 págs.; federal | [F19·p01] |
| POL-NOM-194 | NOM-194-SE-2021 | Política | vehículos ligeros nuevos de 400 a 3 857 kg | [F20·p01] |
| POL-RT-CDMX | Reglamento de Tránsito de la CDMX (2026) | Política | emplacado, licencias, prohibiciones y multas | [F18·p01] |
| POL-EMPLACADO-VEMEPE | Emplacado obligatorio de VEMEPE | Política | $709; tipos A/B; venta emplacada desde 01-07-2026 | [F18·p01] |
| POL-GBT-47439 | GB/T 47439—2026 | Política | margen 1,5× de guantes aislantes | [F38·s18] |
| POL-IEC-60900 | IEC/EN 60900 + VDE | Política | certificación de herramientas aisladas | [F38·s27] |
| PREG-MX-LSEV-NORMA | ¿Qué norma regula los LSEV en México? | Pregunta | abierta por el ponente | [F39·s16] |

### 1.7 Clúster G · Formación y brechas

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PRG-IIND-2010-227 | Ingeniería Industrial | Programa | 47 asignaturas; especialidad de 31 créditos | [F7·p121] |
| PRG-ISIC-2010-224 | Ingeniería en Sistemas Computacionales | Programa | 46 asignaturas; especialidad DAM de 25 créditos | [F8·p01] |
| PRG-IEME-2010-210 | Ingeniería Electromecánica | Programa | 46 asignaturas; especialidad AUT de 21 publicados | [F13·p01] |
| ESP-IIND-MI | Manufactura Inteligente | Especialidad | IINE-MA-2023-01; 31 créditos; Industria 4.0 | [F7·p121] |
| ESP-ISIC-DAM | Desarrollo de Aplicaciones Móviles | Especialidad | ISIE-DAM-2016-01; 5 asignaturas | [F8·p01] |
| ESP-IEME-AUT | Automatización Industrial | Especialidad | AUC/AUD-2022; 5 asignaturas | [F13·p01] |
| ESP-ISIC-EMB | Sistemas Embebidos y Software para Electromovilidad (propuesta) | Especialidad | 26 créditos; 5 materias; 2 semestres | [F21·p14] [G13] |
| ASG-MI-INTRO | Introducción a la Manufactura Inteligente | Asignatura | MAF-2301; 3-2-5 | [F7·p126] |
| ASG-MI-SIM | Sistemas Integrados de Manufactura | Asignatura | MAJ-2305; 4-2-6 | [F7·p121] |
| ASG-DAM-MOVIL | Programación Móvil | Asignatura | DAD-1601; 2-3-5 | [F8·p04] |
| ASG-DAM-NUBE | Computación en la Nube | Asignatura | DAF-1602; 3-2-5 | [F12·p04] |
| ASG-AUT-MICRO | Microcontroladores | Asignatura | AUC-2201; 2-2-4 | [F13·p05] |
| ASG-AUT-INSTVIRTUAL | Medición e Instrumentación Virtual | Asignatura | AUC-2203; 2-2-4 | [F14·p05] |
| ASG-AUT-REDES | Redes de Comunicación Industrial | Asignatura | AUC-2204; 2-2-4 | [F15·p06] |
| ASG-EMB-01 | Fundamentos de sistemas embebidos automotrices | Asignatura | 3-2-5; C, MCU, RTOS, MISRA | [F21·p14] |
| ASG-EMB-02 | Redes, diagnóstico y ciberseguridad vehicular | Asignatura | 3-2-5; CAN, UDS, ISO 21434 | [F21·p14] |
| ASG-EMB-03 | Control y gestión del vehículo eléctrico | Asignatura | 3-2-5; VCU, BMS, par, térmica | [F21·p14] |
| ASG-EMB-04 | Percepción, interfaces y conducción autónoma | Asignatura | 3-2-5; ADAS, HMI, cabina | [F21·p14] |
| ASG-EMB-05 | Proyecto integrador de vehículo eléctrico conectado | Asignatura | 0-6-6; prototipo a escala, banco, diagnóstico | [F21·p14] |
| RIE-FALTA-POTENCIA | Ausencia de electrónica de potencia | Reto | sin IGBT/SiC, inversores ni cargadores | [F2·s19] [F13·p01] |
| RIE-FALTA-BATERIA | Ausencia de tecnología de baterías | Reto | sin electroquímica, celdas, packs ni BMS | [F1·s18] [F14·p05] |
| RIE-FALTA-SW-AUTOMOTRIZ | Ausencia de software automotriz | Reto | sin CAN/LIN, AUTOSAR, OTA ni telemetría | [F8·p04] |
| RIE-FALTA-NORMA-AUTOMOTRIZ | Ausencia de normas automotrices | Reto | sin IATF 16949, core tools, ISO 21434 ni UN38.3 | [F7·p121] |
| RIE-VIGENCIA-DISCREPANTE | Vigencia discrepante de especialidades | Reto | 1-3 años (manual) vs 2-3 años (procedimiento) | [F21·p18] [F22·p03] |
| POL-TECNM-ESP | Lineamiento de especialidades del TecNM | Política | 25-35 créditos; 1-3 por programa; elección al 60 % | [F21·p13] [F21·p14] |
| PROC-TECNM-PO-007 | Procedimiento para diseño de especialidades | Procedimiento | diagnóstico regional; solicitud 3 meses antes | [F22·p01] [F22·p03] |
| CON-CREDITOS-ESPECIALIDAD | Rango de créditos de especialidad | Concepto | 25 a 35 SATCA; 10-15 % del plan | [F21·p14] |
| PRY-MODULO-NEV | Módulo NEV transversal | Proyecto | 5 asignaturas; 26 créditos; 8.º-9.º semestre | [06_curriculo] |
| PRY-CURSO-AT | Curso-taller de alta tensión y BMS | Proyecto | 32-40 h; 4-5 sábados; O1 | [05_agenda] |
| PRY-OBSERVATORIO | Observatorio NEV México | Proyecto | 12 indicadores; O2 | [05_agenda] |
| PRY-LAB-BATERIAS | Laboratorio de baterías a escala banco | Proyecto | celdas, BMS, ciclado, caracterización; O3 | [05_agenda] |
| RIE-INFRA-CARGA | Infraestructura de carga insuficiente | Reto | sin datos locales de puntos de carga | [F1·s39] |
| RIE-ALTA-TENSION | Operación segura de alta tensión | Reto | sin norma citada ni umbral de aislamiento | [F2·s29] |
| RIE-TRUNCAMIENTO | Corpus truncado | Reto | F1 anuncia 13 secciones y desarrolla 5 | [F1·n02] |

### 1.8 Clúster H · Insights y frontera de conocimiento

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| INSG-TRES-CAPAS | La cadena tiene tres capas | Insight | dispositivo → sistema → mercado | [G10] |
| INSG-SEMICONDUCTOR | La adopción depende de un semiconductor | Insight | IGBT → inversor → 800 V → carga rápida → adopción | [F2·s19] [F1·s21] |
| INSG-MX-HEV | México es un mercado HEV con vitrina BEV | Insight | 76,5 % del mix electrificado es HEV | [F1·s39] |
| INSG-TECNONEUTRA | La ley federal es tecnológicamente neutra | Insight | «electromovilidad» no aparece en la LGMSV | [F19·p08] |
| INSG-DOS-REGIMENES | Dos regímenes incomunicados | Insight | vehículo ligero 400-3 857 kg vs VEMEPE hasta 350 kg | [F18·p01] [F20·p01] |
| INSG-OPORTUNIDAD-INSPECCION | El emplacado crea un mercado de inspección | Insight | velocidad, peso, casco, luces y batería | [F18·p01] |
| INSG-POSVENTA | La posventa es la oportunidad inmediata | Insight | formar técnicos no requiere esperar planta nueva | [F1·s39] [F2·s02] |
| INSG-ANALOGIA-DEBIL | «México = China hace diez años» es una analogía débil | Insight | faltan subsidio, cadena y política de oferta | [F1·s40] [F1·s37] |
| INSG-TMEC-DUAL | El T-MEC protege y encarece | Insight | localización obligatoria con posible sobrecosto | [F1·s40] |
| INSG-FORMADORES | El seminario es formación de formadores | Insight | transferencia vía docentes del TecNM | [F5·p1] |
| INSG-DIDACTICA | El rediseño didáctico es conocimiento acumulado | Insight | 76→50 y 100→69 diapositivas con guion y señales | [F30·s02] [F31·s02] |
| INSG-COSTE-DATOS | La calidad de los datos es el principal riesgo | Insight | unidades, etiquetas y cifras incompatibles | [04_calidad] |
| INSG-FORMACION-COMPLEMENTARIA | Las tres carreras cubren capas distintas | Insight | planta (IIND), software (ISIC), control (IEME) | [F7·p121] [F8·p04] [F13·p05] |
| INSG-BRECHA-POTENCIA | La brecha crítica es potencia y baterías | Insight | donde el vehículo se diferencia y no hay materia | [F2·s19] [F1·s18] |
| INSG-RUTA-MODULO | Un módulo NEV de 26 créditos cerraría la mayor parte de la brecha | Insight | energía, baterías, potencia, seguridad y norma | [06_curriculo] |
| INSG-MODULO-CUMPLE | El módulo de 26 créditos cumple el rango oficial | Insight | 26 está entre 25 y 35 | [F21·p14] |
| PREG-MX-PRECIOS | ¿A qué precio llegan los BEV chinos a México? | Pregunta | sin precios locales | [F1·s39] |
| PREG-MX-INFRA-CARGA | ¿Cuántos puntos de carga hay en México? | Pregunta | sin dato | [F1·s39] |
| PREG-IGBT-SIC | ¿Qué porcentaje del inversor es el IGBT y cómo lo cambia el SiC? | Pregunta | falta desglose de costo | [F2·s20] |
| PREG-LFP-NCM-COSTO | ¿Dónde se cruzan LFP y NCM en costo? | Pregunta | falta costo por kWh | [F1·s18] |
| PREG-COSTO-TOTAL | ¿Cuál es el costo total de propiedad? | Pregunta | sin seguro ni mantenimiento | [F1·s15] |
| PREG-CONSOLIDACION | ¿Cuántas de las ~60 marcas sobrevivirán? | Pregunta | no se discute | [F3·s22] |
| PREG-TMEC-PORCENTAJE | ¿Qué porcentaje de valor regional se exige? | Pregunta | no se indica | [F1·s40] |
| PREG-LAB-ITZ | ¿Qué equipamiento tiene el ITZ? | Pregunta | no documentado | [F5·p1] |
| PREG-EMB-ALCANCE | ¿Vehículo completo o prototipo a escala? | Pregunta | define costo y seguridad | [G13] |
| PREG-MI-CONTENIDO | ¿Dónde están los programas de las otras asignaturas? | Pregunta | solo se publica la primera | [F7·p121] |
| PREG-NOM-BATERIA | ¿Existe NOM de seguridad de baterías de tracción? | Pregunta | ausente en la biblioteca | [F20·p01] |
| PREG-AUT-2202 | ¿Existe la asignatura AUC-2202? | Pregunta | la serie salta de 2201 a 2203 | [F13·p01] |
| INSG-LSEV-NEGOCIO | Los LSEV son la puerta de entrada empresarial | Insight | diseño, fabricación, venta y mantenimiento accesibles | [F39·s16] |
| INSG-AT-NORMA-RESUELTA | F38 aporta las normas y umbrales de AT que faltaban | Insight | GB/T 47439, IEC 60900, 100 Ω/V, 60 V | [F38·s18] [F38·s27] |

### 1.9 Clúster I · Método, validación y activos

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PROC-GRAFOS | Método de grafos de conocimiento | Procedimiento | nodos, aristas tipadas, confianza A/B/C, citas | [G00] |
| PROC-VALIDACION | Validación automática | Procedimiento | IDs, integridad, vocabulario, huérfanos, enlaces | [G00] |
| DAT-VALIDACION | Resultado de validación | Dato | 14 archivos; 392 nodos; 534 aristas; 0 errores | [validacion.md] |
| DAT-CORPUS | Corpus normalizado | Dato | ≈87 KB; 1 020 líneas; anclas por diapositiva | [corpus_NEV.md] |
| CON-CONFIANZA | Nivel de confianza | Concepto | A explícito, B inferencia, C interpretación | [G00] |
| PRY-DECK-4B | Versión didáctica 4b | Proyecto | 50 diapositivas; 4 bloques; guion y ejercicios | [F30·s01] |
| PRY-DECK-9B | Versión didáctica 9b | Proyecto | 69 diapositivas; 7 bloques; guion y ejercicios | [F31·s01] |
| ORG-JINAN-YINGCHUANG | Jinan Yingchuang Tianyuan Education Technology | Organización | solicitante/titular de CN208507066U; no es el ITZ | [F34] |
| DOC-PATENTE-CN208507066U | Patente CN208507066U | Instrumento | solicitud 201721646858.0; presentada 2017-12-01; concedida 2019-02-15 | [F34] |
| DOC-MEMORIA-TECNICA-BANCO | Memoria técnica del banco | Instrumento | atribuye titularidad a Liu Xinlei e inventores distintos a la patente | [F34] |
| RIE-TITULARIDAD-PATENTE | Titularidad del banco | Reto | patente de Jinan frente a memoria que atribuye a Liu; ITZ sin título acreditado | [F34] |
| INSG-BANCO-PATENTADO | El banco es de un tercero | Insight | su uso docente requiere licencia, cesión o convenio | [F34] |
| PREG-PATENTE-LICENCIA | ¿Qué licencia permite usar el banco? | Pregunta | licencia, cesión o convenio con el titular | [F34] |
| DAT-DUP-ACTIVOS-2027 | Duplicados de activos (02-01-2027) | Dato | 36 grupos exactos / 7,16 MB; 22 planos chinos, 9 PDFs comunes, 4 imágenes, 1 par VB | [F42·§63] |
| RIE-DUPLICADOS-ACTIVOS | Duplicados sin depurar | Reto | los recursos de formularios deben preservarse; la limpieza está pendiente | [F42·§63] |
| PREG-LIMPIEZA-ACTIVOS | ¿Se eliminan los duplicados? | Pregunta | eliminar o conservar por trazabilidad | [F42·§63] |

### 1.10 Clúster J · BMS y patrón didáctico

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| CON-BMS | Sistema de gestión de batería | Concepto | mide, estima, decide y comunica; 10 funciones | [F35·s03] |
| CON-MEDICO-BATERIA | El BMS como médico de la batería | Concepto | mide signos vitales, diagnostica y decide | [F36·s04] |
| CON-TRES-RELOJES | Los tres relojes del BMS | Concepto | milisegundos para proteger, segundos para controlar, horas para estimar | [F36·s03] |
| CMP-AFE | Front-end analógico (AFE) | Componente | chip dedicado por módulo; daisy chain; tensión, corriente y temperatura | [F35·s17] |
| INS-SHUNT | Shunt | Instrumento | 0,1 mΩ; 100 A → 10 mV; 1 W de disipación | [F35·s19] |
| INS-HALL | Sensor de efecto Hall | Instrumento | aislado; mide campo magnético; deriva de cero | [F35·s20] |
| PROC-ECUALIZACION-PASIVA | Ecualización pasiva | Procedimiento | resistencia + MOSFET; disipa el exceso como calor | [F35·s34] |
| PROC-ECUALIZACION-ACTIVA | Ecualización activa | Procedimiento | capacitor, inductor, transformador o DC-DC; transfiere energía | [F35·s35] |
| CON-INCONSISTENCIA | Inconsistencia de celdas | Concepto | diferencias de capacidad, tensión, Rint y SOC | [F35·s29] |
| PROC-COULOMB-COUNTING | Coulomb counting | Procedimiento | integra la corriente; el error se acumula | [F35·s41] |
| PROC-KALMAN | Filtro de Kalman | Procedimiento | predice con el modelo y corrige con la medición | [F35·s42] |
| PROC-PATRON-DIDACTICO | Patrón de presentaciones didácticas | Procedimiento | 7 fases; 18 tipos de lámina; checklist | [F36·s01] |
| PRY-DECK-BMS | Versión didáctica 12-14b | Proyecto | 59 diapositivas; 4 bloques; 59 notas; PDF | [F36·s01] |
| DAT-BMS-59 | Resultado de la versión 12-14b | Dato | 45 → 59 diapositivas; 4 bloques | [F36·s01] |
| INSG-BMS-TRES-RELOJES | El BMS se explica por tres relojes | Insight | protección, control y estimación en escalas distintas | [F36·s03] |
| INSG-PATRON-DIDACTICO | El patrón didáctico es reusable | Insight | misma secuencia en 4b, 9b y 12-14b | [F36·s01] |
| TEC-CAN | Bus CAN | Tecnología | 500 kbit/s; estado, límites, DTC y órdenes | [F35·s10] |
| PREG-BMS-SOC-REAL | ¿Cómo validar el SOC en un pack real? | Pregunta | faltan datos de validación y umbrales | [F35·s44] |
| PRY-DECK-AT-BAL | Versión didáctica 5-8b (AT y balanceo) | Proyecto | 56 diapositivas; 4 bloques A-D; 24 imágenes; checklist y normas | [F41·s01] |
| DAT-AUDITORIA-4DECKS | Auditoría empírica de 4 decks didácticos | Dato | 234 láminas (4b/5-8b/9b/12-14b); 100 % notas; 144–167 pal/lám; piso ≥7,5 pt para nuevos | [F42·§17] |
| INSG-SEPARACION-ESTILO-WEB-DECK | Separación visual Didaktikos web vs. decks VNE | Insight | decks usan deckkit sobrio (#0A1830/#F6F8FC, Segoe UI); web usa paleta gamificada | [F42·§17] |
| RIE-TRUNCAMIENTO-F43 | Truncamiento temático del archivo original 8.pptx | Reto | solo 8 láminas de refrigeración motor/MCU; faltan PMSM, FOC y curvas par-velocidad | [F43·s01] [F43·s07] |

---

### 1.11 Clúster K · Plataforma, proyecto y despliegue

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PRY-DIDAKTIKOS | Plataforma Didaktikos | Proyecto | aplicación web 100 % frontend (HTML5 + SVG/Canvas + JS ES6); funciona offline por `file://` y en `didaktikos.com.mx` | [F42·§21] |
| PRY-EPRIX | Módulo E-Prix Didaktikos | Proyecto | carrera didáctica: 4 plataformas × 4 químicas = 16 combinaciones; 4 pistas; motor determinista | [F42·§21] |
| PRY-MODULO-BATTERY-LAB | Laboratorio de diseño de baterías | Proyecto | banco de diseño y validación con los 7 casos analíticos del curso | [F42·§21] |
| PRY-REA | Herramienta REA (*Reverse Engineer Anything*) | Proyecto | clon de `morluto/rea`; CLI 6.10.1; retirada; wrapper `rea.cmd` huérfano | [F42·§21] [F42·§63] |
| PRY-LEGACY-CS | Simulador legacy C# (.NET Framework 4.8) | Proyecto | 8 páginas; 16 dispositivos; 22 conexiones físicas; 17 conexiones lógicas; fuente retirada, análisis histórico | [F42·§21] [F42·§63] |
| TEC-WEB-ESTATICA | Aplicación web estática sin backend | Tecnología | entrada `web/index.html`; lanzador `iniciar_simulador.bat`; sin frameworks pesados | [F42·§21] |
| TEC-SVG-CANVAS | Motor SVG/Canvas interactivo | Tecnología | ruteo ortogonal y validación de cableado; render a 60 Hz con interpolación | [F42·§21] |
| TEC-MULBERRY32 | PRNG Mulberry32 | Tecnología | semilla determinista (`?seed=1234`) para reproducir la carrera | [F42·§21] |
| TEC-LEDGER-ENERGIA | Libro contable de energía | Tecnología | audita conservación de energía con margen ±2 % | [F42·§21] |
| PROC-REA-PARCHE | Parche de compatibilidad de REA | Procedimiento | `engines.node` relajado a `^22.23.4 \|\| >=24.19.0`; `npm install --force`; `npm run compile` | [F42·§21] |
| PROC-INGENIERIA-INVERSA | Ingeniería inversa del legacy | Procedimiento | reconstruye el árbol de páginas y las conexiones oficiales del simulador original | [F42·§21] |
| PROC-PUBLICACION-GITHUB | Protocolo de publicación en GitHub | Procedimiento | licencia «None» en el selector; `LICENSE` propio; cabecera SPDX por archivo | [F42·§22] |
| PROC-DT-FIJO | Paso de simulación fijo | Procedimiento | `dt = 1/120 s`, independiente del refresco del monitor | [F42·§21] |
| PROC-LOTO | Bloqueo y etiquetado (LOTO) | Procedimiento | llave, MSD, etiqueta y barrera física antes de intervenir | [F41·s49] |
| PROC-VERIFICACION-TENSION | Verificación de ausencia de tensión | Procedimiento | multímetro CAT III verificado antes y después; medición polo a polo y a chasis | [F41·s48] |
| DAT-EPRIX-16-COMBOS | Las 16 combinaciones del E-Prix | Dato | Urbano 1 250 kg/80 kW · Sedán 1 650/160 · Camioneta 2 150/220 · Utilitario 1 850/120 × LFP, NCM, NiMH, Pb | [F42·§21] |
| DAT-EPRIX-4-PISTAS | Las 4 pistas del E-Prix | Dato | Mónaco 3,5 km · Dubái 4,6 · México 4,3 · Paul Ricard 5,2; 800 waypoints por pista | [F42·§21] |
| DAT-VALIDACION-7-CASOS | Los 7 casos de validación | Dato | V1 40 kWh/125S → V7 regeneración 142 kJ; verificados en la suite | [F42·§21] |
| DAT-FHS-SERVIDOR | Árbol FHS del servidor | Dato | `/var/www`, `/opt`, `/etc/nginx`, `/etc/ssh`, `/etc/systemd/system` | [F42·§23] |
| DAT-SITEMAP-SIMULADOR | Mapa de sitio del simulador | Dato | 5 secciones: acceso, centro de simulación, módulos, evaluación, ayuda | [F42·§23] |
| POL-LFDA | Ley Federal del Derecho de Autor (México) | Política | arts. 27, 83, 86, 109 y 231; sanciones de 1 000 a 40 000 UMAs | [F42·§22] |
| POL-GPL-HEUL | Licencia híbrida GPL v3 + HEUL v1.0 | Política | SPDX `GPL-3.0-only AND LicenseRef-HEUL-1.0`; uso educativo exclusivo | [F42·§22] |
| CMP-MSD | Interruptor de mantenimiento (MSD) | Componente | abre la serie del pack; se guarda en el bolsillo del técnico | [F41·s21] |
| DAT-AUDI-ETRON-108 | Módulo Audi e-tron 3S4P | Dato | 11,1 V por módulo; 36 módulos en serie; 108 resistencias de balanceo | [F40·s02] |
| PRY-BDD-MARIADB | Arquitectura de base de datos MariaDB (`simulador`) | Proyecto | 87 tablas `InnoDB`, 5 vistas analíticas, 304 índices, 146 FK, 39 `CHECK` y 1 058 registros en `simulador_vehiculos_nuevas_energias` | [F64·§30] |
| PRY-EVAL-CONCEPTOS | Módulo de evaluación cronometrada de conceptos (`eval/`) | Proyecto | 60 conceptos, 60 preguntas fijas (50 `mc` + 10 `case`), 240 opciones con `why`, 10 plantillas dinámicas, tope 165 s y `maxInfractions = 2` | [F64·§30] [F65·§31] |
| PRY-WIKI-NEV | Wiki verificable del curso (`wiki/`) | Proyecto | 12 artículos (`f01..f12`) con citas `[F#·s##]` auditadas y payload offline `wiki-data.js` | [F64·§30] |
| TEC-MARIADB-INNODB | Motor relacional MariaDB 12.3.4 con particionamiento temporal | Tecnología | contenedor `simulador_vehiculos_nuevas_energias` (`127.0.0.1:3306`), `utf8mb4_unicode_ci` y particiones trimestrales de telemetría | [F64·§30] |
| CON-RBAC-MULTIROL | Control de acceso multi-rol (RBAC) y segregación sensible | Concepto | 8 roles, 26 permisos, alcance global o por universidad y tabla segregada `user_sensitive_data` (`CURP`/`RFC`) | [F64·§30] |
| PROC-VERSIONADO-CMS | Flujo editorial versionado por Usuarios Mayores | Procedimiento | `draft → in_review → approved → published → archived` en cursos, lecciones y wiki con control de citas y licencias | [F64·§30] |
| PROC-SUBMUESTREO-TELEMETRIA | Submuestreo controlado de telemetría (`1–2 Hz` + eventos BMS) | Procedimiento | separa resumen (`simulation_runs`) de muestras temporales particionadas frente al paso físico `dt = 1/120 s` | [F64·§30] |
| PROC-TRANSICION-OFFLINE-API | Transición progresiva Frontend → API REST sin romper `file://` | Procedimiento | adaptador dual (`LocalStorageAdapter` offline vs. `/api/v1/*` con cookie `HttpOnly` y usuario `simulador_app`) | [F64·§30] |
| DAT-BDD-87-TABLAS | Métricas verificadas en vivo de la base `simulador` | Dato | 87 tablas base, 5 vistas, 304 índices, 146 FK, 39 `CHECK` (`JSON_VALID`) y 1 058 filas (100 % tablas pobladas) | [F64·§30] |
| DAT-BANCO-60-240 | Cobertura del banco de evaluación en base de datos | Dato | 60 conceptos, 50 `mc`, 10 `case`, 240 opciones justificadas con `why` y 10 plantillas dinámicas | [F64·§30] |
| DAT-DIDAKTIKOS-5RANGOS | Sistema gamificado Didaktikos de 5 rangos y 3 idiomas | Dato | *Novato (Sky), Principiante (Golden), Intermedio (Coral), Avanzado (Aquamarine), Experto (Purple)*; idiomas `es`/`en`/`zh` | [F64·§30] |
| INSG-PERSISTENCIA-HIBRIDA | La base de datos audita el aprendizaje sin sacrificar el modo offline | Insight | MariaDB es la fuente de verdad editorial y transaccional, mientras un *publish hook* regenera los paquetes estáticos `file://` | [F64·§30] |
| PRY-API-NODE | Servidor API REST Didaktikos (`didaktikos-api.service`) | Proyecto | Node.js 22 cero-dependencias en `127.0.0.1:4000`, sandboxing systemd, CSRF/Origin/Referer, timing-safe login y rate limiters por IP/cuenta | [F65·§31.3] |
| PROC-EVAL-SERVIDOR | Banco y calificación de evaluación 100 % en servidor (`eval-bank.mjs`) | Procedimiento | Carga aislada en `node:vm`, congelamiento en `eval_attempt_answers`, `/eval/data/` bloqueado (`403`), calificación servidor y `/review` bloqueado hasta `release_at` | [F65·§31.3] |
| PROC-HARDENING-SO | Endurecimiento del sistema operativo (Ubuntu 26.04.1 LTS) | Procedimiento | UFW (`22/80/443`), Fail2ban `nftables` (3 jails: `sshd` con `sshd-session` + Nginx), SSH solo llave con `AllowUsers`, `sysctl`, AppArmor y parches al día | [F65·§31.1] |
| PROC-HARDENING-WEB-API | Endurecimiento web, CSP estricta y MariaDB | Procedimiento | Nginx TLS 1.2/1.3 + CSP `script-src 'self'` + `session-gate.js` + ocultamiento de cuentas privilegiadas en `login.html` + eliminación de BD `test` y permisos `PUBLIC` | [F65·§31.2] [F65·§31.3] |
| DAT-PRUEBAS-SEGURIDAD-2026 | Verificación integral en producción (`didaktikos.com.mx`) | Dato | `verify-site.mjs` 0 problemas, `api-security-test.mjs` 16/16, `signup-progress-e2e.mjs` 18/18 (0 respuestas filtradas y `/review` `403`) | [F65·§31.3] |
| INSG-SEGURIDAD-CAPAS | La integridad académica exige defensa en profundidad de punta a punta | Insight | Separar red/SO, CSP estricta sin scripts inline, banco de exámenes en servidor y mínimos privilegios en BD elimina las brechas cliente-servidor | [F65·§31] |


### 1.12 Clúster L · Motor/control, gestión térmica y SOP de desmontaje

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PRY-DECK-MOTOR | Versión didáctica 8b (motor y control) | Proyecto | 46 diapositivas + PDF; 4 bloques; 100 % F43 + PMSM/FOC/MTPA | [F46·s01] |
| PRY-DECK-ENFRIAMIENTO | Versión didáctica 15-16b (enfriamiento y mant.) | Proyecto | 48 diapositivas + PDF; 4 bloques; Volt/Tesla/Toyota; Diario/A/B | [F47·s01] |
| PRY-DECK-DESMONTAJE | Versión didáctica 17-18b (desmontaje y seguridad) | Proyecto | 48 diapositivas + PDF; 4 bloques; 6+6+4 pasos; 5 reglas y 7 líneas rojas | [F48·s01] |
| TEC-PMSM | Motor síncrono de imanes permanentes (PMSM/IPMSM) | Tecnología | 92–96 % eficiencia; par magnético + reluctancia; riesgo desmagnetización | [F1·s19] [F46·s08] |
| TEC-FOC-MTPA | Control vectorial FOC + MTPA | Tecnología | Clarke/Park d-q + SVPWM + debilitamiento de campo a alta rpm | [F46·s21] [F46·s22] |
| DAT-NORMA-TERMICA-2025 | Norma térmica vigente 1 de marzo de 2025 | Dato | BEV/PHEV/EREV: LFP ≤65 °C, NCM ≤60 °C, motor ≤175 °C, MCU/DC-DC ≤95 °C | [F43·s07] |
| INSG-ORDEN-MCU-MOTOR | El refrigerante frío entra primero al MCU y luego al motor | Insight | brecha 95 °C (MCU) vs. 175 °C (motor) define la cascada en serie | [F43·s03] [F43·s07] |
| TEC-ENFRIAMIENTO-LIQUIDO | Enfriamiento líquido de batería (glicol) | Tecnología | dominante en pasajeros; Volt (paralelo pouch), Tesla (serpentín serie 18650) | [F44·s09] [F44·s11] [F44·s12] |
| TEC-ENFRIAMIENTO-DIRECTO | Enfriamiento directo por evaporación | Tecnología | calor latente en evaporador interno del pack; 3–4× eficiencia vs. líquido | [F44·s14] |
| CMP-BOMBA-ELECTRICA | Bomba de agua eléctrica BLDC | Componente | motor CC sin escobillas; estrictamente prohibido operar en vacío | [F44·s15] [F43·s02] |
| CMP-TANQUE-EXPANSION | Tanque de expansión de refrigerante | Componente | purga, dilatación y llenado; ubicación obligatoria en punto más alto | [F44·s20] [F43·s03] |
| PROC-MANT-3NIVELES | Mantenimiento de batería en tres niveles | Procedimiento | Diario (90–126 V compacto), Nivel A (>20 MΩ, <10 mV), Nivel B (<10 V, CAN, alcohol) | [F44·s21]–[F44·s24] |
| DAT-AISLAMIENTO-20M | Umbral de aislamiento Nivel A (> 20 MΩ) | Dato | polo + y polo − a tierra >20 MΩ; caída <10 mV; chasis Nivel B <10 V | [F44·s23] [F44·s24] |
| INSG-ERRATAS-F44 | Aclaraciones técnicas de F44 | Insight | «amoníaco» (errata industrial), 90–126 V (pack ~30S) y >20 MΩ (aislamiento) | [F44·s18] [F44·s22] [F47·s25] |
| PROC-DESMONTAJE-6PASOS | Proceso de desmontaje del pack en 6 pasos | Procedimiento | periféricos/MSD → tuberías → chasis → soporte previo → pernos diagonal → descenso | [F45·s08]–[F45·s15] |
| PROC-MONTAJE-6PASOS | Proceso de montaje del pack en 6 pasos | Procedimiento | insp. 10 min → alineación → apriete diagonal al par → clic AT → purga NEV → MSD/12 V | [F45·s16]–[F45·s23] |
| PROC-VERIF-ENCENDIDO-4 | Verificación tras encendido en 4 etapas | Procedimiento | ON (0 DTC BMS/VCU/MCU) → estado vs. registro → ruta Ready/cargas → archivo fotos | [F45·s24]–[F45·s28] |
| POL-CINCO-REGLAS-HIERRO | Cinco reglas de hierro de desmontaje | Política | EPP/vigía, corte/verificación/aislamiento, ≥2 pers., sin golpes/vuelco, sin fuego/estática | [F45·s04] |
| POL-SIETE-LINEAS-ROJAS | Siete líneas rojas (prohibiciones absolutas) | Política | violar cualquiera detiene el trabajo y exige responsabilidad conjunta operador-supervisor | [F45·s29] [F45·s30] |
| DAT-UMBRAL-36V-TALLER | Umbral de verificación de tensión < 36 V en taller | Dato | más estricto que 60 V CC de F38; llave ≥1 m; equipo ≥3–4 personas | [F45·s05] [F45·s07] |
| CON-PROPULSION-MOTOR | Sistema de propulsión del motor | Concepto | motor + convertidor + controlador + sensores + batería | [F49·s15] |
| CMP-CONVERTIDOR-POTENCIA | Convertidor de potencia | Componente | CC-CC o CC-CA según el motor; acondiciona tensión y corriente | [F49·s16] |
| CON-IP67-MOTOR | Grado de protección IP67 del motor | Concepto | polvo 6 + inmersión 7; común en motores de tracción | [F49·s12] |
| CON-PAR-POTENCIA | Zona de par constante y de potencia constante | Concepto | par alto a baja velocidad; potencia constante a alta | [F49·s13] |
| DAT-COMPARATIVA-MOTORES | Comparativa de motores de tracción | Dato | DC, asíncrono CA, imán permanente y reluctancia conmutada | [F49·s20] |
| DAT-NIVELES-POTENCIA-MOTOR | Niveles de potencia del motor | Dato | 1 kW a 200 kW y superiores | [F49·s41] |
| DAT-NIVELES-VOLTAJE-MOTOR | Niveles de voltaje del motor | Dato | 36 V a 600 V | [F49·s43] |
| HIT-MOTOR-ELECTRICO | Hitos del motor eléctrico | Hito | Faraday 1821; Gramme 1873 CC; Tesla 1888 CA | [F49·s03] |
| TEC-HUB-MOTOR | Motor en las ruedas (hub motor) | Tecnología | Porsche 1900; GE 1968; Eliica 2011; GAC/Chery 2011 | [F49·s23] |
| TEC-TODO-EN-UNO | Propulsión eléctrica todo en uno | Tecnología | 3/4/6/7 en uno: EM+G-BOX+IPU+DCDC+OBC+HV-BOX | [F49·s30] |
| PROC-MATCHING-MOTOR | Coincidencia (matching) del motor | Procedimiento | potencia por vmax, pendiente máxima y aceleración | [F49·s46] |
| CON-POTENCIA-NOMINAL-MOTOR | Potencia nominal y máxima del motor | Concepto | nominal en régimen continuo; máxima en tiempo limitado | [F49·s41] |
| INSG-MOTOR-VENTAJA | El motor eléctrico gana por ancho de par y respuesta | Insight | par desde 0 rpm y respuesta 2 órdenes mayor | [F49·s04] |
| INSG-F49-COMPLETA | F49 cierra el truncamiento de F43 | Insight | original completo de 55 diapositivas vs. 8 de F43 | [F49·s01] |
| TEC-ASINCRONO | Motor asíncrono de CA (inducción) | Tecnología | 12 000–20 000 rpm; eficiencia 94–95 %; robusto | [F49·s20] |
| TEC-SRM | Motor de reluctancia conmutada (SRM) | Tecnología | >15 000 rpm; robusto; factor de potencia 60–65 | [F49·s20] |
| PRY-DECK-MOTOR-1B | Versión didáctica 1b (motor completo desde F49) | Proyecto | 35 diapositivas + PDF; 5 bloques; 35 notas; ejercicio y checklist | [F50·s01] |
| CON-MOTOR-CC-ESCOBILLAS | Motor de CC con escobillas | Concepto | Capítulo 2 del temario; construcción, principio y ecuación voltaje-velocidad | [F55·s01] [F55·s02] |
| CON-MOTOR-BLDC | Motor de CC sin escobillas (BLDC) | Concepto | clasificación, estructura, principio y características | [F56·s02] |
| PROC-PRUEBA-AISLAMIENTO | Prueba del aislamiento de devanados | Procedimiento | aislamiento, devanados y desempeño del motor | [F59·s01] |
| PROC-PRUEBA-CONTROLADOR | Pruebas de circuitos del controlador (MCU) | Procedimiento | señales de falla y pruebas de circuitos | [F60·s01] |
| PROC-DESMONTAJE-MOTOR | Desmontaje y montaje de componentes mecánicos del motor | Procedimiento | inspección y montaje de componentes mecánicos de tracción | [F61·s01] |
| CON-REDUCTOR-DIFERENCIAL | Reductor y diferencial del VE | Concepto | estructura y principio; sistema de transmisión | [F62·s01] [F62·s02] |
| PRY-DECKS-MOTOR-TALLER | Didácticas 15b–22b (motores y taller) | Proyecto | 8 decks .pptx + .pdf generados 03-12-2026 desde F55–F62 | [F63] |

| CON-EJE-INTEGRADO | Eje de tracción eléctrica integrado (e-axle) | Concepto | motor + reductor + diferencial + eje en una sola unidad; sustituye la cadena distribuida del vehículo de combustión | [F67·s05] |
| TEC-INTEGRACION-3EN1 | Integración «tres en uno» | Tecnología | motor + inversor + reductor; escalón previo al «varios en uno» | [F67·s18] |
| CMP-DIFERENCIAL | Diferencial | Componente | reparte par entre ruedas y permite distinta velocidad en curva; evita deslizamiento | [F67·s11] |
| CMP-CARCASA-EJE | Carcasa del eje | Componente | soporta el peso y protege la transmisión; aluminio de alta resistencia o acero estampado | [F67·s16] |
| DAT-EJE-95 | Eficiencia de transmisión > 95 % | Dato | la ruta corta de potencia reduce las pérdidas mecánicas del conjunto | [F67·s06] |
| DAT-EJE-NVH | Comportamiento NVH del eje integrado | Dato | menos fuentes y rutas de vibración; mejora el confort acústico | [F67·s06] [F67·s20] |
| DAT-EJE-CASOS | Casos de aplicación: Tesla, BYD y Hande Axle | Dato | PMSM de alta velocidad con reductor de una relación; ejes de alto par para comerciales | [F67·s22] [F67·s23] |
| CON-EJE-800V | Eje para plataforma de 800 V con SiC | Concepto | más potencia de carga y menos pérdidas por corriente que la plataforma de 400 V | [F67·s25] |
### 1.13 Clúster M · Bus CAN (F51–F54, F66)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| DAT-CAN-ESPECIFICACION | Especificación del bus CAN | Dato | BOSCH, años 80; hasta 1 Mbps; alcance hasta 10 km; bajo costo y alta utilización | [F51·s11] |
| CON-BUS-TRONCAL | Topología de bus (troncal con derivaciones) | Concepto | frente a estrella, árbol, malla y anillo; línea troncal pública | [F51·s09] [F51·s10] |
| DAT-ARNES-SEDAN | Coste del cableado tradicional | Dato | ≈4 % de la masa; ≈300 conectores; ≈2 000 pines; >1,6 km de cable | [F51·s08] |
| DAT-CAN-NIVELES | Niveles eléctricos del bus | Dato | reposo 2,5 V; dominante 3,5/1,5 V; recesivo 2,5/2,5 V | [F51·s12] |
| CON-DOMINANTE-RECESIVO | Lógica dominante / recesivo | Concepto | 0 dominante gana; 1 recesivo cede el arbitraje | [F51·s12] [F51·s25] |
| CON-TERMINACION-120 | Terminación de 120 Ω en los extremos | Concepto | solo en los dos extremos físicos; ≈60 Ω en paralelo; falta o exceso = inestabilidad | [F51·s33] |
| TEC-TRAMA-CAN | Trama de datos de siete campos | Tecnología | SOF → arbitraje → control → datos → CRC → ACK → EOF | [F51·s21] |
| CON-DLC | Código de longitud de datos | Concepto | 4 bits; solo {0…8} bytes; «no se admiten otros valores» | [F51·s27] |
| CON-ARBITRAJE-ID | Arbitraje por identificador | Concepto | ID menor = mayor prioridad; ID base fija la prioridad base | [F51·s23] [F51·s24] |
| CON-TRAMA-ESTANDAR | Trama estándar de 11 bits | Concepto | 11 bits + RTR; ID28…ID18 | [F51·s23] |
| CON-TRAMA-EXTENDIDA | Trama extendida de 29 bits | Concepto | 11 base + SRR + IDE + 18 extendidos + RTR; SRR e IDE recesivos | [F51·s24] [F51·s25] |
| CON-CUATRO-TRAMAS | Cuatro tipos de trama | Concepto | datos, remota, error y sobrecarga | [F51·s20] |
| TEC-CRC-ACK-EOF | CRC, ACK y fin de trama | Tecnología | CRC 15 + delimitador; ACK de 2 bits; EOF de 7 recesivos | [F51·s29] [F51·s30] [F51·s31] |
| PROC-CONVERSION-NUMERICA | Conversión binario / hexadecimal / decimal | Procedimiento | pesos de bit; agrupación de 4 bits; 49→110001; 37→100101; 10110011B→179 | [F51·s13]–[F51·s19] |
| CON-J1939-21 | Protocolo J1939-21 sobre trama extendida | Concepto | capa de aplicación de 29 bits; baudios 500K/250K | [F51·s34] |
| PROC-IDR-EXTENDIDO | Reparto del ID de 29 bits en IDR0–IDR3 | Procedimiento | ID28…ID0 con SRR/IDE/RTR intercalados en IDR1 e IDR3 | [F53·T1] [F51·s35] |
| DAT-IDR-EAF96F5C | Ejercicio IDR resuelto | Dato | `0xEAF96F5C` → IDR0 `0x57`, IDR1 `0xDA`, IDR2 `0xDE`, IDR3 `0xB8` | [F53·T2] |
| DAT-MATRIZ-VCU-MCU | Matriz de comunicación VCU-MCU | Dato | `VCU_MCU`; 20 ms; 8 bytes; `0xC07F0A7`/`0xC07F1A7`; 12 señales; J1939-21 | [F52·Sheet1] [F52·Leyenda_ES] |
| DAT-SENAL-TRQREQ | Señal `VCU_TrqReq` | Dato | bit 0; 16 b; ×0,1; offset −3200; −3200…3353,5 Nm; SNA `0xFFFF` | [F52·f1] |
| DAT-SENAL-SPDREQ | Señal `VCU_SpdReq` | Dato | bit 16; 16 b; ×1; offset −32000; −32000…33535 rpm | [F52·f3] |
| DAT-SENAL-MODEREQ | Señal `VCU_ModeReq` | Dato | byte 4; 8 b; parada, marcha libre, tracción directa, frenado, inversa y control par/velocidad | [F52·f5] |
| DAT-SENAL-CANLIFE | Señal `VCU_Canlife` | Dato | bits 60–63; contador secuencial 0–15 (latido de la VCU) | [F52·f25] |
| PROC-FACTOR-OFFSET | Conversión factor / offset | Procedimiento | `real = bus × factor + offset`; `bus = (real − offset) / factor` | [F51·s34] [F51·s36] |
| DAT-EXPERIMENTO-VCU-MCU | Experimento de banco VCU/MCU | Dato | VCU `0x5EE`, MCU `0x6FF`; 50 ms; estándar; 500 kb/s; pedal, velocidad, motor y temperatura | [F51·s36] |
| DAT-CAN-MCU-DUAL | Doble canal CAN del MCU | Dato | CANA interno entre módulos; CANB externo con el vehículo (pines 9/16 y 10/11) | [F51·s05] |
| DAT-CONECTOR-MOTOR | Conectores del motor y del MCU | Dato | TE 368537-1; EXC±, COS±, SIN±, temperatura; BAT±, WAKE_IN | [F51·s05] |
| INS-ADAPTADOR-USB-CAN | Adaptador USB-CAN | Instrumento | USBCAN-1/2 y USBCAN-(2)-E-U; índice 0; canal 0; pin CAN1 | [F54·g1] [F54·m.2.1] |
| TEC-CANTEST | CANTest V2.33/V2.34 (ZLG) | Tecnología | RX/TX, filtro por ID, 100 tramas, replay `.CAN`, DBC, carga de bus, tramas de error | [F54·m.1] [F54·m.6.9] |
| PROC-INSTALACION-CANTEST | Instalación y diagnóstico de CANTest | Procedimiento | driver 32/64 + `ControlCAN.dll` + `CANTEST2`/dispositivo 0/canal 0/pin CAN1 | [F54·g9]–[F54·g16] |
| TEC-DBC-DECODE | Decodificación con DBC | Tecnología | Intel y Motorola; solo dispositivos `-E-U`/`-2E-U`; tres DBC de serie; J1939; rojo = cambio | [F54·m.5] |
| INSG-DOS-CULTURAS-TRAMA | Dos culturas de trama en el mismo curso | Insight | matriz extendida/8 B/20 ms frente a banco estándar/2 B/50 ms | [F52·Sheet1] [F51·s36] |
| INSG-SNA-MAX-CAN | El SNA es el código de todos-unos en las 12 señales | Insight | el inválido coincide con el máximo: el tope queda reservado y el rango útil baja un paso | [F52·f1]–[F52·f25] |
| RIE-SIN-DBC-MATRIZ | El corpus no trae el DBC de la matriz | Reto | hay matriz `.xls`, no `.dbc`; sin DBC, CANTest no decodifica `VCU_MCU` | [F52·Sheet1] [F54·m.5] |
| RIE-VERSION-CANTEST | Versión de CANTest ambigua | Reto | instalador 2.33 frente a «Acerca de» 2.34 | [F54·m.1] [F54·m.6.9] |
| PREG-TRAMAS-AUX | Faltan tramas reales de BMS, OBC, DC-DC, PDU y carrocería | Pregunta | solo se listan funciones; no hay IDs, ciclos ni señales | [F51·s07] |
| PRY-CANBUS-SIM | Simulador de red y tramas CAN (`SimuCANBus`, Didaktikos) | Proyecto | React+TS+Vite; Web Serial API (5 codecs) + Bus EV virtual + WS CANET 13 B; DBC/J1939, SJA1000 ECC/ALC, `.can`; integrado en `hub.html` (IIFE + `session-gate.js` CSP-safe), servido desde `/SimuCANBus/dist/` con `src/` bloqueado (`403`) por Nginx | [F51·s34] [F65·§31.2] [F66] |
| DAT-VERIFICACION-SEMILLA-CAN | Verificación de la semilla y de la matriz VCU-MCU | Dato | 2 nodos / 2 mensajes / 14 señales (12 de F52 + 2 de F51·s36); 12/12 idénticas a `Sheet1`; 0 solapamientos; 0 errores; 12 avisos T-01 (SNA = todos-unos) | [F52·Sheet1] |
| PROC-RE-CANTEST | Ingeniería inversa estática de CANTest v2.33 | Procedimiento | REA `7.0.0` + Ghidra `12.2`; solo lectura; 28 PE (Fase 1) + 14 binarios descompilados (1 194 registros REA, 26,97 MB) | [F66] |
| DAT-CANTEST-ARQ-5CAPAS | Arquitectura 5 capas y protocolos binarios de CANTest | Dato | Win32 x86 VC++2005 (`cantest.exe` → `FrmAnalysis` → `plugin/*` → `ControlCAN` 14 `__stdcall` → `kerneldlls/*`); `VCI_CAN_OBJ` 24 B; CANET 13 B; `.can` `"Zhiyuan CAN Data"` | [F66] |
| DAT-SJA1000-ECC-ALC | Catálogo de 21 errores ZLG y registros ECC/ALC SJA1000 | Dato | `ErrorCodeDisplay.dll`: `0x0001..0x30007`; ECC `[7:6]` tipo, `[5]` RX/TX, `[4:0]` segmento; ALC `& 0x1F` (`0x0B` SRTR, `0x0C` IDE, `0x1F` ERTR) | [F66] |
| TEC-WEB-SERIAL-CAN | Transporte CAN sobre Web Serial API (`navigator.serial`) | Tecnología | 5 codecs (SLCAN, Waveshare Variable/Fijo 20 B, ZLG 13 B, ASCII CSV) + terminal crudo; requiere `http://localhost` o `https://` | [F66] |
| PROC-IIFE-OFFLINE-GATE | Compilación IIFE clásica + gate de sesión build-time | Procedimiento | Plugin Vite `didaktikosHubGatePlugin`: bundle IIFE + CSS inyectado + puerta de sesión (`session-gate.js` CSP-safe en producción); dual `file://` y `http://` sin CORS | [F65·§31.2] [F66] |
| INSG-CANTEST-RE-A-WEB | La ingeniería inversa estática habilita reconstrucción web fiel sin hardware propietario | Insight | desacopla DBC/J1939, `.can` y diagnóstico SJA1000 del requisito Windows + adaptador `-E-U` | [F66] |

### 1.14 Clúster N · Documentación técnica y biblioteca

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| INS-MANUAL-M7 | Manual de diagramas eléctricos del AITO M7 (2023) | Instrumento | 278 PDF en 5 secciones; 129,9 MB; variantes 2WD/4WD y estándar/智驾 | [F68] |
| DAT-M7-SECCIONES | Las cinco secciones del manual | Dato | 7 de uso · 86 de conectores · 28 de cajas y fusibles · 129 circuitos · 28 masas | [F68] |
| DAT-M7-BUSES | Los seis buses del M7 | Dato | BD, CH, EV 1, EV 2, INFO, T-BOX/ADS y dos LIN | [F68] |
| DAT-M7-CADENA-AT | Cadena de alta tensión del M7 | Dato | BMS, PDU, GCU, control 2-en-1, motor 2WD/4WD, HVIL y gestión térmica del pack | [F68] |
| CMP-CAJA-FUSIBLES | Caja de fusibles y relés | Componente | 5 ubicaciones: vano delantero, maletero, cabina, caja de distribución y fusible de batería | [F68] |
| PROC-LECTURA-DIAGRAMAS | Lectura de diagramas eléctricos | Procedimiento | símbolos → códigos de circuito → conectores → circuito → diagnóstico | [F68] |
| INS-BIBLIOTECA-CHINO | Biblioteca china (CHINO 1–4) | Instrumento | 4 PDF; 136,9 MB; fuente de traducción del material | [F42·§34] |
| INS-PROMPTS | Biblioteca de prompts | Instrumento | 9 archivos: base de datos, SimuCANBus, didácticas, E-Prix, landing, renombrado v1/v2 y traducción | [F42·§34] |
| DAT-IMAGENES-CARACTERIZADAS | Imágenes caracterizadas | Dato | 908 JPG (130,6 MB) nombradas `sNN_slug`, listas para las láminas | [F42·§34] |
| DAT-FOTOS-CURSO | Fotografías del curso | Dato | 67 fotos de campo (14,1 MB) del taller y los equipos | [F42·§34] |
| DAT-ESTILOS-GLOBALES | Estilos globales del sitio | Dato | 62 activos (CSS, SVG, HTML) compartidos por el simulador y el sitio | [F42·§34] |
| PRY-MANUAL-NEV | Manual esencial de VNE · Tomo 1 | Proyecto | DOCX 24,9 MB + PDF 8,5 MB; `build_manual.py`, corpus de nuevos decks (225 KB) e inventario de figuras | [F42·§34] |
| PROC-TRADUCCION-LIBROS | Traducción con figuras restauradas | Procedimiento | extracción → traducción → restauración de figuras → hoja de contacto e informe | [F42·§34] |
| PREG-M7-DIGITALIZACION | ¿Se digitalizará el manual del M7 en la BD? | Pregunta | los 278 PDF no están indexados en MariaDB ni en el hub | [F42·§34] |

### 1.20 Clúster N2 · Traducción editorial y figuras generadas (F69–F70, v2.9)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| DAT-ESCANEO-BITONAL | Escaneo bitonal a doble página | Dato | 739 páginas; 1 bit; 3396×4395 px; página izquierda recortada 15 %; trama de 3–11 px | [F69·§35.1] |
| INS-PITCH-TRAMA | Medición del periodo de trama | Instrumento | autocorrelación + FFT; 8,8 px en `CHINO 3` p. 7 | [F69·§35.1] |
| PROC-OCR-VISION | OCR por visión página a página | Procedimiento | columna por columna y por mitades; dudas marcadas ⟨?⟩; sin `tesseract` | [F69·§35.5] |
| CON-ESTILO-X-TABLAS | Estilo X para tablas (VNE) | Concepto | solo tablas; `#F6F8FC`/`#0A1830`; celdas combinadas; español | [F70·§35.3] |
| PROC-FIGURA-GENERADA | Figura generada desde descripción | Procedimiento | si falla la restauración: describir → generar o dibujar → rotular → gate | [F69·§35.3] [F42·§67] |
| INS-GATE-FIGURAS | Gate de calidad de figuras | Instrumento | perfiles foto/línea; nitidez ≥25, contraste ≥45, puros ≤70 %, escala ≤3×; además trama residual, texto ilegible y rechazo visual | [F70·§35.3] [F42·§67] |
| INS-SKILLS-EM | Biblioteca de skills `SKILL/` | Instrumento | 7 skills `SKILL.md`; instalación dual `.dsh` y `.agents` | [F70·§35.6] |
| DAT-PROMPT-ANTIGRAVITY | Prompt de 11 fases para Antigravity | Dato | brief completo para correr los 4 libros fuera del entorno | [F70·§35.7] |
| PROC-RESTAURACION-FIGURAS | Restauración previa de figuras 1-bit | Procedimiento | descreen adaptativo σ=clip(P/2.5, 0,7; 2,2), NLM h=9, CLAHE 1,2, tono p2–p98→[12,248], enfoque modulado, Lanczos ≥2000 px; primera pasada, no figura final | [F42·§67] |
| DAT-RESTAURACION-MUESTRA | Muestra de restauración de 12 figuras | Dato | 12/12 a ≥2000 px; `L3_p005_r01` negro puro 50 %→1,8 %; medios tonos 18–77 % | [F42·§67] |
| DAT-ENTORNO-RESTAURACION | Entorno de restauración con OpenCV | Dato | `cv2` 5.0.0 solo en `C:\Program Files\Python313\python.exe`; runtime DSH sin `cv2`; sin Real-ESRGAN, OCR ni texto→imagen | [F42·§67] |
| DAT-LIMITE-VISION | Límite de verificación visual | Dato | el modelo de la sesión no acepta imágenes; el gate es cuantitativo y la revisión visual queda pendiente | [F42·§64] [F42·§67] |

### 1.21 Clúster O · Gestión del vehículo y electrónica de potencia (F71–F79, v2.10)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| CON-EMS | Sistema de gestión de la energía (EMS) | Concepto | decide el reparto entre batería, tracción y accesorios; coordina VCU, BMS y MCU | [F73·s06] |
| CON-MODO-EV | Modo eléctrico puro | Concepto | SOC > 20–25 %; cero emisiones; motor de combustión fuera de juego | [F73·s13] |
| CON-ARQUITECTURA-DOMINIO | Arquitectura de control por dominios | Concepto | agrupa VCU, MCU y BMS en el dominio del tren motriz; paso previo a la computadora central | [F72·s26] |
| CON-CONTACTOR-AT | Contactor de alta tensión | Componente | K1 positivo, K2 negativo y K3 de precarga; apertura con arco, mando del BMS | [F75·s13] |
| CON-FUSIBLE-AT | Fusible de alta tensión | Componente | 500–1 000 V; ruptura > 20 kA; arena de cuarzo para extinguir el arco | [F75·s17] |
| CON-ESTACION-CARGA | Estación de carga de CC | Concepto | el cargador de alta potencia está fuera del vehículo; el OBC queda fuera de servicio | [F77·s04] |
| CON-CCDC | Convertidor CC/CC | Componente | sustituye al generador; eficiencia > 95 %; salida 13,5–14,5 V; aislamiento galvánico | [F78·s06] |
| CON-RED-12V | Red de baja tensión de 12 V | Concepto | CC/CC, batería de 12 V, caja de fusibles y BCM; alimenta control, alumbrado y confort | [F78·s16] |
| TEC-SECUENCIA-PRECARGA | Secuencia de precarga | Tecnología | cierran K2 y K3; V3 sube al 90–95 %; cierra K1 y abre K3 | [F74·s15] |
| TEC-DIAGNOSTICO-V1V3 | Diagnóstico por curvas V1–V3 | Tecnología | V1 estable, V2 de precarga y V3 del capacitor delatan precarga fallida o contactor pegado | [F74·s22] |
| PROC-DIAGNOSTICO-TRACCION | Diagnóstico del sistema de tracción | Procedimiento | síntoma → DTC → medición de devanado y aislamiento → alimentación → causa | [F71·s18] |
| FAL-DEVANADO-MOTOR | Falla de devanado del motor | Falla | cortocircuito, circuito abierto o aislamiento bajo; pérdida de par y corriente desequilibrada | [F71·s13] |
| FAL-IGBT-MCU | Falla del IGBT del controlador | Falla | el vehículo no arranca y el tablero marca «falla del sistema de tracción» | [F71·s14] |
| FAL-RODAMIENTO-MOTOR | Falla de rodamiento del motor | Falla | ruido que crece con la velocidad y sobrecalentamiento | [F71·s13] |
| FAL-REDUCTOR | Falla del reductor | Falla | ruido periódico y pérdida de eficiencia por desgaste de engranajes | [F71·s15] |
| FAL-ENFRIAMIENTO | Falla del sistema de enfriamiento | Falla | fugas o bomba de agua dañada; alarma de temperatura y derivación de potencia | [F71·s16] |
| DAT-VCU-50MS | Tiempo de respuesta de la VCU: 50 ms | Dato | ciclo de cálculo en tiempo real de las estrategias de par y energía | [F72·s30] |
| DAT-OBC-94 | Eficiencia del OBC: 94–96 % | Dato | potencias 3,3 / 6,6 / 11 kW; factor de potencia > 0,95 | [F76·s12] |
| DAT-FUSIBLE-AT-20KA | Ruptura del fusible de AT: > 20 kA | Dato | frente a < 10 kA de los fusibles de 12 V | [F75·s17] |
| DAT-GBT-27930 | GB/T 27930 | Dato | protocolo digital cargador-vehículo; GB/T 20234.3 define la toma de 9 pines | [F77·s18] |
| DAT-CARGA-120KW | Carga rápida: 30 min al 80 % con 120 kW | Dato | batería de 60 kWh; la carga lenta de 7 kW tarda 8–10 h | [F77·s05] |
| PRY-DECK-BLOQUE-NUEVO | Versiones didácticas 12b–18b, 26b y 27b | Proyecto | 9 decks compactos, notas en el 100 % y PDF de revisión | [F79·s01] |

### 1.22 Clúster N3 · Corpus visual de las diapositivas (v2.11)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| INS-CORPUS-IMAGENES | Corpus visual de las diapositivas | Instrumento | 39 carpetas · 1 042 imágenes · 348,5 MB | [F42·§34.5] |
| DAT-CORPUS-IMAGENES | Cifras del corpus v2 | Dato | 224 imágenes con confianza A, 96 candidatas, 20 grupos repetidos entre decks | [F42·§34.5] |
| PROC-EXTRACCION-IMAGENES | Extracción por relación `r:embed` | Procedimiento | lee el paquete y la lámina, deduplica por `sha1` y nombra `s{slide}_{nn}_{slug}` | [F42·§34.5] |
| PROC-CARACTERIZACION-VISUAL | Caracterización con hojas de contacto | Procedimiento | 30 miniaturas rotuladas por hoja; tipo, descripción y banderas por imagen | [F42·§34.5] |
| DAT-CORPUS-ETIQUETAS | Corpus etiquetado | Dato | 1 098 imágenes con etiquetas temáticas; 90 etiquetas únicas, 24 temáticas | [F42·§34.6] |
| PROC-ETIQUETADO-CORPUS | Etiquetado temático del corpus | Procedimiento | vocabulario VOCAB extraído del glosario y las secciones; coincidencia sobre descripción, nombre y lámina | [F42·§34.6] |

### 1.15 Clúster P · Evaluación y banco de preguntas

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PRY-BANCO-PREGUNTAS | Banco de preguntas del seminario | Proyecto | 217 reactivos; 10 opciones con 3 correctas; 5 tipos; 42 módulos; validación automática | [F42·§38] |
| DAT-BANCO-COBERTURA | Cobertura del banco | Dato | 40 decks (00–39) × 4–5 reactivos + 4 de equipos + 13 transversales | [F42·§38] |
| DAT-BANCO-IMAGENES | Imágenes del banco | Dato | 123 ítems con imagen (57 %); 103 archivos; 13,6 MB | [F42·§38] |
| CON-POLARIDAD-REACTIVO | Polaridad del reactivo | Concepto | P, N, P1V y N1F; 31 pares gemelos | [F42·§38] |
| DAT-BLUEPRINT-BANCO | Blueprint cognitivo del banco | Dato | comprender 37 · aplicar 51 · analizar 57 · recordar 0 | [F42·§38] |
| INS-PLANTILLAS-DINAMICAS | Plantillas dinámicas | Instrumento | 12 plantillas con fórmula, parámetros y tres distractores por error | [F42·§38] |
| PROC-VALIDACION-BANCO | Validación del banco | Procedimiento | 0 errores y 0 avisos sobre 217 reactivos | [F42·§38] |
| INS-MEDIA-PREGUNTAS | Repositorio de medios del banco | Instrumento | `media/preguntas/`; deduplicado por sha1; ≤ 400 KB; alt ≤ 140 caracteres | [F42·§38] |
| PREG-PILOTO-PSI | ¿Existe un piloto psicométrico? | Pregunta | sin índice de dificultad ni discriminación medida en grupo | [F42·§38] |
### 1.23 Clúster Q · Diagnóstico, fallas y equipamiento de taller (v2.14)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| INS-EQUIPO-TALLER | Equipamiento del taller electrificado | Instrumento | elevador, alineador, analizador de gases, megóhmetro, escáner de batería y ecualizador | [F80·s06] |
| PROC-METODO-DIAGNOSTICO | Método de diagnóstico en cuatro pasos | Procedimiento | síntoma → DTC → medición → causa; la medición es el paso que decide | [F82·s07] |
| CON-DIAGRAMA-ELECTRICO | Lectura de diagramas eléctricos | Concepto | dos campos (AT y BT), símbolos, código de colores y tres formas de esquema | [F83·s08] |
| PROC-LECTURA-DIAGRAMA | Tres técnicas de lectura | Procedimiento | seguir el camino desde la fuente, dividir por sistemas, dominar el flujo de señal | [F83·s26] |
| TEC-TERMOGRAFIA | Termografía infrarroja de diagnóstico | Tecnología | localiza puntos calientes en conectores y módulos bajo carga | [F87·s22] |
| FAL-BATERIA-TENSION | Falla de desequilibrio de tensión | Falla | celdas divergentes; autonomía corta y aviso de batería | [F84·s14] |
| FAL-BMS-COMUNICACION | Falla de comunicación del BMS | Falla | el equipo no conecta o no hay datos; arnés, bus o parámetros | [F85·s07] |
| FAL-ALARMA-TERMICA | Alarma de batería sobrecalentada | Falla | sensores, caudal y ventiladores; obliga a derivar potencia | [F84·s18] |
| FAL-HVIL-ABIERTO | Enclavamiento de alta tensión abierto | Falla | el vehículo no energiza; se prueba la continuidad del lazo | [F84·s20] |
| FAL-PERDIDA-CAPACIDAD | Pérdida de capacidad de la batería | Falla | envejecimiento cíclico; se gestiona, no se repara | [F85·s16] |
| FAL-RESOLVER | Falla del resolver | Falla | el motor no arranca o lo hace a golpes; se ve en el osciloscopio | [F86·s19] |
| FAL-CONTACTOR-PEGADO | Contactor de alta tensión pegado | Falla | queda tensión después de apagar | [F87·s11] |
| FAL-CARGA-LENTA | Carga lenta o interrumpida | Falla | potencia limitada por temperatura o por protocolo | [F87·s17] |

### 1.16 Clúster Q2 · Base de fallas y AMEF (F90, v2.17)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PRY-BASE-FALLAS | Base de fallas y soluciones | Proyecto | 114 fallas, 59 componentes, 48 síntomas y 55 reglas para un sistema experto | [F90] |
| DAT-FALLAS-114 | Catálogo de fallas | Dato | 7 sistemas: almacenamiento 17, tracción 25, distribución 16, carga 18, térmico 14, comunicación 13, carrocería 11 | [F90] |
| DAT-AMEF-ESCALA | Escalas AMEF y umbral de acción | Dato | S/O/D 1–10; RPN = S×O×D; AP H/M/L; acción si S ≥ 9, RPN > 100 o S ≥ 7 y O ≥ 6 | [F90] |
| INS-ARBOL-DIAGNOSTICO | Árboles de diagnóstico por sistema | Insight | 7 árboles acíclicos que convierten el síntoma en una prueba discriminante | [F90] |
| DAT-FALLAS-VACIOS | Vacíos de la base de fallas | Dato | sin tabla de DTC, 68 ocurrencias estimadas, 8 fallas con confianza C | [F90] |

### 1.24 Clúster R · Arquitecturas híbridas, chasis, industria y manual M7 (v2.19)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| TEC-EXTENSOR-AUTONOMIA | Extensor de autonomía | Tecnología | motor de combustión dedicado + generador síncrono de imanes; arranque/parada y mantenimiento de SOC | [F92·s13] |
| CON-XBYWIRE | Chasis X-by-Wire | Concepto | actuadores por señal eléctrica sin enlace mecánico; freno, dirección, suspensión y propulsión | [F95·s03] |
| CON-FRENADO-EVOLUCION | Evolución del frenado | Concepto | de la fricción al electrónico; integración al control del vehículo | [F96·s13] |
| CON-CHASIS-SW | Chasis por software | Concepto | hardware fijo, experiencia iterativa por actualización | [F95·s13] |
| DAT-CHASIS-MERCADO | Mercado del chasis inteligente | Dato | de 46 600 a 117 100 M en cinco años | [F95·s11] |
| DAT-FSAE-2026 | Reglamento FSAE China 2026 | Dato | FSCC/FSEC/FSAC; estáticas y dinámicas puntuadas; sanción −20 puntos | [F97·s06] |
| DAT-CAMION-25T | Camión de volteo eléctrico de 25 t | Dato | LFP 380 kWh; consumo ≈1,78 kWh/km en mina; pendiente ≥ 30 % | [F94·s09] |
| CON-PLANTAS-MX | Plantas de VE en México | Concepto | Kia EV3, Jeep Recon y JAC PHEV en producción; BMW/VinFast/Olinia 2027 | [F98·s03] |
| DAT-NORMA-44510 | Norma GB/T 44510-2024 | Dato | certificado para ejercer la reparación de vehículos de nueva energía | [F93·s07] |
| INS-MANUAL-M7-TRADUCIDO | Manual AITO M7 traducido | Instrumento | 279 PDF en 5 secciones renombrados; árbol ES con un .md por PDF | [F103] |
| DAT-M7-BUSES-6 | Seis buses CAN y dos LIN del M7 | Dato | BD, CH, EV1, EV2, INFO, T-BOX/ADS + 2 LIN | [F103] |

### 1.25 Clúster R2 · Plataforma Didaktikos v2.6–v2.9 y Gobernanza de 4 Archivos

| ID | Etiqueta | Tipo | Definición breve | Evidencia |
|---|---|---|---|---|
| INS-BDD-MARIADB-112 | Esquema MariaDB Didaktikos (112 tablas) | Instrumento | Base `simulador` (`BDD Design/02..12`) en MariaDB 12.3.4 con RBAC, cursos, eval, piloto, AMEF, OBD y planes | [§49] |
| MOD-EVAL-V2-SERVIDOR | Motor de evaluación v2/v3 en servidor | Tecnología | Calificación 100 % server-side bajo bandera `eval_banco_v2` con 257 reactivos en 5 formatos y 30 s | [§49] |
| MOD-PROFESOR-QR | Panel Profesor multi-universidad e invitaciones QR | Tecnología | Auto-registro docente, grupos, alta/baja de alumnos y códigos QR locales (`qrcode-svg.js`) en `unirse.html` | [§49] |
| MOD-PILOTO-PSI | Piloto psicométrico (5 formas A–E) | Instrumento | Aplicación controlada (`eval/piloto.html`, `09_piloto_psicometrico.sql`) para medir dificultad y discriminación | [§49] |
| MOD-SISTEMA-DIAG-AMEF | Sistema experto de diagnóstico AMEF | Tecnología | 114 fallas en `10_diagnostico.sql`, API `/api/v1/diag/*`, fichas y árbol de decisión (`site/diag/`) | [§49] |
| MOD-ESCANER-OBD | Escáner virtual OBD-II / UDS | Tecnología | Módulo React 19 + Vite 6 IIFE (`escaner/dist/`) con acoplamiento determinista falla→PIDs→DTC y Modo Examen opaco | [§49] |
| MOD-OSCILOSCOPIO-4CH | Osciloscopio automotriz virtual 4CH | Tecnología | 10 prácticas e inyección de fallas en formas de onda (incluye reflexión 120 Ω) compartiendo `SimState` | [§49] |
| MOD-BEV-WIRING-V2 | Interfaz panorámica Cableado BEV v2 | Tecnología | Escena 16:9 (`1920×1080`) con 16 sprites isométricos RGBA, 39 bornes, 22 conexiones y silueta X-Ray | [§49] |
| MOD-WIKI-V3 | Wiki Didaktikos v3 (29 artículos + 22 animaciones) | Instrumento | Artículos `f01–f29`, 90 imágenes curadas, 22 módulos `:::anim` CSP-safe y migración `12_migracion_wiki_v3.sql` | [§47] |
| MOD-TOUR-SPOTLIGHT | Tour interactivo Spotlight trilingüe | Tecnología | Guía SVG 60 FPS (`[data-tour-launch]`, 220 claves `es`/`en`/`zh`) persistida en `extra_ui_settings_json` | [§49] |
| PROC-OFUSCACION-CLIENTE | Pipeline de ofuscación cliente CSP-safe | Proceso | Publicación en `/var/www/didaktikos-prod` preservando `/var/www/simulador` claro, SPDX y 0 `eval()`; cobertura auditada por `ddktks-ofuscate` | [§48] |
| DOC-LOGICA-NEGOCIO | Lógica de negocio canónica (`logica.md`) | Instrumento | Archivo núcleo 4/4 con RBAC, flujos docentes/QR, simuladores, evaluación, wiki y reglas operativas | [§49] |
| DOC-FALLAS-SOLUCIONES | Bitácora técnica `fallas_y_soluciones.md` | Instrumento | Archivo núcleo 3/4 con incidencias reales (`FS-001..FS-058`) de BD, CSP, Vite, ofuscación, i18n y Windows | [§49] |
| REG-GOBERNANZA-4ARCHIVOS | Regla obligatoria de 4 archivos tras cada prompt | Política | Norma en `Simulador/GEMINI.md`: cada prompt actualiza y sincroniza los 4 archivos de `Conocimiento acumulado` | [§49] |


### 1.26 Clúster S · Pipeline de imágenes Didaktikos y biblioteca de skills en 3 capas (v2.24)

| ID | Etiqueta | Tipo | Definición breve | Evidencia |
|---|---|---|---|---|
| PROC-FONDO-BLANCO-ISNET | Pipeline secuencial fondo `#FFFFFF` (`isnet-general-use`) | Proceso | Limpieza Fase 0 → segmentación Fase 1 (`188` fotos, `206` diagramas omitidos) → auditoría en 4 hojas de contacto + 9 rescates selectivos | [F42·§50] |
| INS-IMAGENES-CARACTERIZADAS | Biblioteca `Imagenes caracterizadas/` (`908` imágenes) | Instrumento | `188` fotos base a color sobre `#FFFFFF` en 10 decks + `720` estilizadas en `18` subcarpetas Didaktikos curadas en `F32_bateria/` | [F42·§50] |
| INS-CATALOGO-ESTILOS-DDK | Catálogo de estilos visuales Didaktikos (`design-tokens.json`) | Instrumento | `25` estilos generados → `18` conservados sobre `F32_bateria/` usando exclusivamente tokens `--ddk-*` y máscara externa en fondos oscuros | [F42·§50] |
| INS-SKILLS-3CAPAS | Biblioteca de skills en 3 capas (`24` entradas; 19 generadas con prefijo) | Instrumento | `16` skills raíz (`SKILL/` → `.agents`/`.dsh`: 15 `ddktks-` + `generate-image` externa), `5` plataforma (`Simulador/.agents/skills/`: 4 propias + espejo `ddktks-ofuscate`) y `3` globales Didaktikos (`~/.gemini/config/skills/`, no renombradas); 9 utilidades globales no Didaktikos; 19 skills generadas únicas con prefijo | [F42·§50] [F42·§68] [F120·s1] |
| INS-SKILL-OFUSCATE | Skill `ddktks-ofuscate`: ofuscación obligatoria del contenido nuevo de cliente | Instrumento | Registro en la lista blanca, puerta `cobertura.mjs` (`0 SIN COBERTURA`), staging aislado, SPDX, `0 eval()` y `smoke` antes de publicar; espejo raíz + plataforma | [F42·§53] |
| INS-DOMINIO-EM | Dominio `Curso 04 - Aprender Electromovilidad/`: contenido del dominio en la raíz | Instrumento | `12` carpetas · `6 077` archivos · `1 804.6 MB` movidos el 28-12-2026; `Simulador/` y `SKILL/` congelados (solo copia del conocimiento); taller `_work*` actualizado; renombrado a `Curso 04 - Aprender Electromovilidad/` y rutas recortadas (§57); convención `Curso NN - Aprender <Dominio>` | [F42·§56] |
| INS-BIBLIOTECA-IOT | Biblioteca de casos prácticos IoT (`Curso 02 - Aprender IoT/Casos prácticos/`) | Instrumento | 20 casos · 128 imágenes · 70 ideas; 12 IOT_CONECTADO, 4 EMBEBIDO, 4 POR_CONFIRMAR; fuentes Tutoría y Conferencias; 66 candidatos evaluados; gate 0 errores | [F42·§58] |
| PROC-RECORTE-RUTAS | Recorte de rutas largas por MAX_PATH | Proceso | 89 carpetas y 257 archivos renombrados (mapa `_work/_reorg_electromovilidad/mapa_nombres.csv`); 6 077 archivos y bytes idénticos; máximo 258; 0 rutas >260; 3 rutas 251–258 canónicas intactas | [F42·§57] |
| INS-SKILL-IMAGE-CLASSIFICATOR | Skill `ddktks-image-classificator`: clasificación y etiquetado rápido de imágenes | Instrumento | Taxonomía de `15` categorías, esquema `{id, categoria, n_personas, descripcion, etiquetas, texto_visible}`, metadatos con Pillow + SHA-256, dedupe y pipeline por lotes; instalada en `.dsh` y `.agents` | [F42·§54] |
| INS-SKILL-PROMPT-SERVIDOR | Skill `ddktks-prompt-servidor`: prompts ejecutables para el servidor | Instrumento | Estructura de paquete, baseline abort, manifiesto SHA-256, respaldo atómico, copia con permisos, migración/flag, staging ofuscado, publicación atómica, verificación HTTP/CSP y rollback; capa raíz | [F42·§68] |
| PROC-GOBERNANZA-SKILL | Skill `ddktks-conocimiento-acumulado` | Proceso | Runbook verificable de actualización de 4 archivos núcleo, recálculo de `G14`, paridad SHA-256, UTF-8 sin BOM y auditoría de skills | [F42·§50] |

### 1.27 Clúster T · Portal multiárea Didaktikos® v3.0 y Hexápodo CNN (v2.26, implementado)

| ID | Etiqueta | Tipo | Definición breve | Evidencia |
|---|---|---|---|---|
| MOD-PORTAL-MULTIAREA | Portal multiárea Didaktikos (`index.html`) | Módulo | `[IMPLEMENTADO]` Portal con 5 áreas (`index.html`, `electromovilidad.html`, `robotica-movil.html`, `iot.html`, `diseno-3d.html`, `emprendimiento.html`), marca registrada DIDAKTIKOS® y tokens `--ddk-*`; landing v2 con 5 secciones «Aprender …», chips sticky y HUD `data-stat` verificado | [F42·§52.5] |
| MOD-AREA-ROBOTICA-MOVIL | Área Robótica Móvil (nuevo módulo) | Módulo | `[IMPLEMENTADO]` Página `robotica-movil.html` con acento coral, simulador `hexapodo_cnn` activo y ruta de 12 módulos en `#ruta` (§55) | [F42·§52] [F42·§55] |
| CON-HEXPOD-BI | Bloque I · 13 h (M01–M03) | Concepto | Parte de la ruta de 12 módulos; `13 h` y módulos `M01–M03` | [F42·§55] |
| CON-HEXPOD-BII | Bloque II · 14 h (M04–M06) | Concepto | Parte de la ruta de 12 módulos; `14 h` y módulos `M04–M06` | [F42·§55] |
| CON-HEXPOD-BIII | Bloque III · 15 h (M07–M09) | Concepto | Parte de la ruta de 12 módulos; `15 h` y módulos `M07–M09` | [F42·§55] |
| CON-HEXPOD-BIV | Bloque IV · 18 h (M10–M12) | Concepto | Parte de la ruta de 12 módulos; `18 h` y módulos `M10–M12` | [F42·§55] |
| MOD-HEXPOD-M01 | M01 · Por qué patas: locomoción bioinspirada y hexápodos | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M02 | M02 · Ritmo que nace del cuerpo: CPG | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M03 | M03 · Redes neuronales celulares: neuronas que son circuitos | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M04 | M04 · La célula CNN en ecuaciones | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M05 | M05 · Un robot como sociedad de agentes | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M06 | M06 · Marcha, estabilidad y diagramas de pasos | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M07 | M07 · Detección de fallas en patas | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M08 | M08 · Algoritmo genético: buscar sin saber | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M09 | M09 · Reconfiguración tolerante a fallas | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M10 | M10 · Del modelo al microcontrolador | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M11 | M11 · Laboratorio con el simulador CNN | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| MOD-HEXPOD-M12 | M12 · Proyecto integrador: camina, detecta y reconfigura | Módulo | Módulo de la ruta Robótica Móvil (60 h en total) | [F42·§55] |
| INS-PROPUESTA-TECH-UI | Propuesta de estilo `Didaktikos Tech UI` (Gemini) | Instrumento | Sprite con retícula 12 col, tarjetas glow, 5 iconos de área; paleta navy/cian/naranja y logo de circuito **no adoptados** | [F42·§51] |
| RIE-CSP-FUENTES-ESTILOS | Defectos CSP de la landing en producción | Riesgo | Resuelto (`FS-028..FS-032`): 12 `.woff2` autoalojados, `0` `style=`/`on*=`, `url()` CSS válidas y guardas en `verify-site.mjs` | [F42·§52] |
| MIG-13-AREAS-LANDING | Migración `13_migracion_areas_landing.sql` + `/api/v1/areas*` | Instrumento | `[IMPLEMENTADO]` Extiende `subject_areas`, añade `iot`/`emprendimiento`, `area_interest_signups` (tabla 113), `sim_catalog.hexapodo_cnn` y `areas-routes.mjs` | [F42·§52] |
| MOD-HEXAPODO-CNN | Simulador CNN — Andares del Hexápodo (`Simulador/hexapodo/`) | Módulo | Simulador IIFE CSP-safe/`file://` de 6 patas (`PIC18F2550`, `Master.c`), 72 pesos `T`, GA/GD determinista (`seed=42`, `14/14` tests) bajo licencia `DRL-1.0` | [F42·§52] |
| MOD-AREA-IOT-ELEC | Página `iot.html` con diseño electrónico Didaktikos | Módulo | Interfaz electrónica de pistas/nodos sobre `--ddk-sky`/`--ddk-aquamarine` con paridad `es`/`en`/`zh` | [F42·§52] |
| PKG-DESPLIEGUE-V31 | Paquete autocontenido de servidor `Simulador/Prompts servidor/` (v3.1.0 → v3.3.0) | Instrumento | `[DESPLEGADO v3.3.0 · 29-12-2026]` `51` artículos (`f01–f51`), migraciones `12` + `14` (IoT), `60/60` ofuscados (`smoke 5/5`), staging `staging_v33` con `--delete-excluded`, `$PUB` sin `.md` heredados, `21/21` `200` + `14/14` `403`, `FS-036..FS-050` | [F42·§52] [F42·§55.7] [F42·§59.4] |
| INS-PROMPT-LANDING-V2 | Prompt v2.0 del rediseño de la landing por rutas «Aprender …» | Instrumento | `[IMPLEMENTADO]` 25-12-2026: 5 secciones (Diseño 3D, IoT, Robótica Móvil, Electromovilidad, Emprender), barra de rutas, HUD `data-stat` con guarda en `verify-site.mjs` y `26` claves i18n nuevas (`503` en total); absorbe el hexápodo y prohíbe la invención | [F42·§52.5] |

### 1.28 Clúster U · Manual esencial VNE y figuras integradas (v2.37)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| PROC-MANUAL-FIGURAS | Generación del manual VNE con figuras | Procedimiento | 10 mazos → corpus 225 KB → inventario → inserción con `Figura N.M`, pie y referencia → PDF | [F42·§34] [F42·§64] |
| PROC-EXTRACCION-MAZOS | Extracción de los 6 mazos nuevos | Procedimiento | `extraer_nuevos_decks.py`: python-pptx (texto + tablas + notas) de F32/F35/F37/F38/F39/F40 | [F42·§64] |
| INS-INVENTARIO-FIGURAS | Inventario de figuras | Instrumento | `inventario_figuras.json`: 188 registros (deck, slide, unidad, pie, ruta); 8 `.webp`→PNG con Pillow | [F42·§64] |
| DAT-MANUAL-188-FIGURAS | 188 figuras integradas | Dato | 12 bloques (U0–U10 + A); 188 pies; 188 referencias; 22 H1; PDF 131 p.; DOCX 24,9 MB | [F42·§64] |
| INS-ESTILO-DIDAKTIKOS-DOCX | Identidad Didaktikos en DOCX | Instrumento | 5 colores `--ddk-*`; Bruno Ace/Fredoka/Nunito; cajas de llamada; franja de unidad; TOC field; fallback Calibri/Segoe UI | [F42·§64] |
| PROC-VALIDACION-MANUAL | Validación del manual | Procedimiento | reabrir con python-docx: 188 `inline_shapes`, 188 pies, 189 referencias, 22 H1; PDF `%PDF-` | [F42·§64] |
| PREG-MANUAL-PIES | ¿Coinciden los pies con las imágenes? | Pregunta | 188 pies derivados del título de sección del archivo y del texto de diapositiva; falta verificación visual con modelo con visión | [F42·§64] |


### 1.29 Clúster V · Skill `ddktks-wiki-creator` y fusión CENDET (v2.38)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| INS-SKILL-WIKI-CREATOR | Skill `ddktks-wiki-creator`: generador reutilizable de conocimiento + decks | Instrumento | Skill agnóstica de proyecto: bootstrap de los 4 archivos núcleo + grafo G1, decks didácticos con imágenes por etiqueta y estilizado `--ddk-*`; instalación dual `.dsh`/`.agents` | [F42·§65] |
| PRY-CENDET-FUSION | Fusión del conocimiento CENDET (Doctorado) | Proyecto | `ddktks-wiki-creator` desplegada en Doctorado CENDET Mecatrónica; `Conocimiento acumulado CENDET/` fusionado en modo aditivo a los 4 archivos (narrativa inicial v1.0); grafo G1 actualizado a 23 nodos / 22 aristas; consolidación, retiro y política de skills en §69–§70 | [F42·§65] [F117·s1] |
| DAT-CENDET-CORPUS | Corpus CENDET (FTC de hexápodo) | Dato | 345 resúmenes + 1 índice con 530 entradas (con duplicados) · 568 fuentes · 7 079 pares de citas · 67 fuentes actuales · 7 lotes (detection_ft 83, tesis_cenidet 74, cnn 54, predoctoral 46, chua_walking_ga 34, agentes_cpg 31, clasicos_avances 23) | [F42·§65] [F117·s1] [F118·s1] |

### 1.30 Clúster CENDET · base doctoral conciliada (v2.42)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| CON-HEXAPODO-FTC | Control tolerante a fallas del hexápodo | Concepto | Dirección canónica: FTC del hexápodo con CPG y agentes inteligentes; FDI/FTC | [F117·s3] |
| CON-HEXAPODO-ROBOT | Robot hexápodo | Concepto | Seis patas; locomoción con patas; marchas tolerantes a fallas | [F117·s3] |
| TEC-CPG | Generador central de patrones | Tecnología | Ritmos de locomoción; implementación con CNN en el firmware | [F117·s3] |
| TEC-CNN | Redes neuronales celulares | Tecnología | Célula de segundo orden; seis neuronas; 72 pesos | [F117·s3] [F117·s5] |
| TEC-AGENTES | Agentes inteligentes / multiagente | Tecnología | Control distribuido; agentes para la tolerancia a fallas | [F117·s3] |
| PROC-FDI | Detección y aislamiento de fallas | Procedimiento | Redundancia analítica; observadores; fallas en patas | [F117·s3] |
| TEC-GA-MARCHAS | Algoritmo genético para marchas | Tecnología | GA determinista (`mulberry32(42)`); tres marchas; líneas base MSE | [F117·s5] |
| CON-LOCOMOCION-BIO | Locomoción bioinspirada | Concepto | Marchas tolerantes a fallas; convergencia CPG–CNN–agentes | [F117·s3] |
| DAT-CIRCUITO-CHUA | Circuito de Chua | Dato | Oscilador no lineal asociado al CPG | [F117·s3] |
| PRY-HEXPOD-WIKI | Paquete didáctico Hexpod_wiki | Proyecto | 12 módulos; 4 bloques; 60 h; 3 decks; 30 imágenes | [F117·s4] |
| PRY-LIC-DOCTORAL | Paquete de licenciamiento del software doctoral | Proyecto | GPL-3.0-or-later + CC BY 4.0; tesis fuera del repositorio; crédito CONAHCYT/CENIDET | [F117·s6] |
| EVT-CENDET-CONSOLIDACION | Conciliación y retiro de la base CENDET (02-01-2027) | Evento | 5 365 archivos locales; 10 documentos distintos; 1 exclusivo; ZIP delta de 13 documentos; cierre §69 | [F117·s1] [F118·s1] [F42·§69] |

### 1.31 Política de nombres de skills (v2.43)

| ID | Etiqueta | Tipo | Atributos clave | Fuente |
|---|---|---|---|---|
| POL-SKILLS-DDKTKS | Política de nombres de skills del proyecto | Política | Prefijo `ddktks-` para las 19 skills generadas (15 raíz + 4 plataforma); `generate-image`, globales, copias anidadas y respaldos fuera; catálogo ordenado por bloques; copias instaladas regeneradas | [F120·s1] [F42·§70] |

## 2 · Catálogo de aristas

**Convención:** `Conf.` = A/B/C; `Evidencia` = cita. Las aristas con confianza C son propuestas o interpretaciones y no deben citarse como hechos.

### 2.1 Contexto y actores

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-001 | POL-OFICIO-1166 | HABILITA | EVT-SEMINARIO-2026 | A | [F5·p1] | convoca y fija fechas |
| E14-002 | EVT-SEMINARIO-2026 | UBICA_EN | ORG-ITP | A | [F5·p1] | sede presencial |
| E14-003 | EVT-SEMINARIO-2026 | FORMACION_PARA | ORG-ITZ | A | [F5·p1] | destinatario del oficio |
| E14-004 | ORG-UTS | COLABORA_CON | ORG-TECNM | A | [F5·p1] | imparte el seminario |
| E14-005 | ORG-EMBAJADA-CN | COLABORA_CON | ORG-AMEXCID | A | [F5·p1] | organizan el programa |
| E14-006 | ORG-MOFCOM-AIBO | COLABORA_CON | ORG-UTS | A | [F5·p1] | capacitación de funcionarios |
| E14-007 | EVT-SEMINARIO-2026 | DEPENDE_DE | ORG-UTS | A | [F5·p1] | sin ponentes no hay seminario |
| E14-008 | PER-LIU-XINLEI | COLABORA_CON | ORG-UTS | A | [F4·s01] | ponente de la universidad |
| E14-009 | PRY-BANCO-TREN-MOTRIZ | UBICA_EN | ORG-ITZ | B | [F30·s33] | banco didáctico local |
| E14-010 | PRY-FSAE | HABILITA | CON-ARQUITECTURA-BEV | B | [F30·s33] | misma arquitectura sin carrocería |
| E14-011 | PRY-SIMULADOR-VE | HABILITA | PRY-MODELO-BATERIA | B | [F31·s24] [F33] | base para el modelo térmico |
| E14-012 | PRY-BANCO-TREN-MOTRIZ | HABILITA | PROC-DESENERGIZACION | B | [F30·s33] | práctica de protocolo |

### 2.2 Taxonomía y arquitectura

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-013 | CON-BEV | ES_UN | CON-NEV | A | [F1·s06] | ruta a batería |
| E14-014 | CON-HEV | ES_UN | CON-NEV | A | [F1·s06] | ruta híbrida |
| E14-015 | CON-PHEV | ES_UN | CON-HEV | B | [F1·s06] | híbrido enchufable |
| E14-016 | CON-EREV | ES_UN | CON-BEV | B | [F30·s42] | BEV con generador |
| E14-017 | CON-FCEV | ES_UN | CON-NEV | A | [F1·s06] | pila de combustible |
| E14-018 | CON-LSEV | ES_UN | CON-BEV | B | [F3·s18] | cuatriciclo de baja velocidad |
| E14-019 | CON-VEMEPE | ES_UN | CON-LSEV | B | [F18·p01] [F19·p08] | categoría local derivada |
| E14-020 | CON-ESCALA-ELECTRIFICACION | PARTE_DE | CON-NEV | A | [F1·s06] | ordena las rutas |
| E14-021 | CON-NEV | REQUIERE | CON-ARQUITECTURA-BEV | A | [F30·s06] | base común de propulsión |
| E14-022 | CON-BEV | REQUIERE | CON-ARQUITECTURA-BEV | A | [F30·s07] | seis bloques |
| E14-023 | CON-EREV | REQUIERE | CMP-MOTOR-TRACCION | A | [F30·s42] | tracción siempre eléctrica |
| E14-024 | CON-FCEV | REQUIERE | TEC-PILA-PEM | A | [F31·s53] | fuente de energía |
| E14-025 | CON-HEV | REQUIERE | CMP-MOTOR-TRACCION | B | [F30·s36] | al menos un motor eléctrico |
| E14-026 | CON-TRES-CAPAS | PARTE_DE | CON-NEV | C | [G10] | marco analítico |
| E14-027 | CON-CADENA-ENERGIA | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s17] | recorrido de la energía |
| E14-028 | CON-EFICIENCIA | HABILITA | CON-ADOPCION | B | [F1·s31] | menos energía por km |
| E14-029 | CON-PRECIO-ENTRADA | HABILITA | CON-ADOPCION | A | [F3·s06] | escalera de precio |
| E14-030 | CON-ALTA-TENSION | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s08] | naranja = AT |

### 2.3 Cadena de energía y componentes

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-031 | CMP-CHASIS | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s07] | base conservada |
| E14-032 | CMP-CARROCERIA | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s07] | base conservada |
| E14-033 | CMP-MOTOR-TRACCION | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s07] | bloque 1 |
| E14-034 | CMP-MCU | PARTE_DE | CMP-MOTOR-TRACCION | A | [F30·s11] | control del motor |
| E14-035 | CMP-REDUCTOR | PARTE_DE | CMP-MOTOR-TRACCION | A | [F30·s07] | una sola relación |
| E14-036 | CMP-BATERIA-POTENCIA | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s07] | bloque 2 |
| E14-037 | CMP-BMS | PARTE_DE | CMP-BATERIA-POTENCIA | A | [F30·s12] | gestión del pack |
| E14-038 | CMP-OBC | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s13] | carga en CA |
| E14-039 | CMP-DCDC | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s13] | red de 12 V |
| E14-040 | CMP-PDU | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s26] | reparto de AT |
| E14-041 | CMP-VCU | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s14] | bloque 3 |
| E14-042 | CMP-SISTEMA-AUX | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F30·s16] | bloque 4 |
| E14-043 | CMP-BATERIA-12V | PARTE_DE | CMP-SISTEMA-AUX | A | [F30·s28] | alimenta la electrónica |
| E14-044 | CMP-COMPRESOR-AC | PARTE_DE | CMP-SISTEMA-AUX | A | [F30·s15] | A/C eléctrico |
| E14-045 | CMP-SERVOFRENO | PARTE_DE | CMP-SISTEMA-AUX | A | [F30·s31] | freno asistido |
| E14-046 | CMP-BATERIA-POTENCIA | HABILITA | CMP-PDU | A | [F30·s17] | entrega la energía |
| E14-047 | CMP-PDU | HABILITA | CMP-MCU | A | [F30·s26] | distribuye y protege |
| E14-048 | CMP-PDU | HABILITA | CMP-MOTOR-TRACCION | A | [F30·s17] | camino de tracción |
| E14-049 | CMP-MCU | HABILITA | CMP-MOTOR-TRACCION | A | [F30·s18] | conmuta CC→CA |
| E14-050 | CMP-MOTOR-TRACCION | HABILITA | CMP-REDUCTOR | A | [F30·s18] | entrega par |
| E14-051 | CMP-REDUCTOR | HABILITA | CMP-CHASIS | B | [F30·s18] | mueve las ruedas |
| E14-052 | CMP-OBC | HABILITA | CMP-BATERIA-POTENCIA | A | [F30·s13] | carga en CA |
| E14-053 | CMP-BATERIA-POTENCIA | HABILITA | CMP-DCDC | A | [F30·s13] | alimenta la rama de 12 V |
| E14-054 | CMP-DCDC | HABILITA | CMP-BATERIA-12V | A | [F30·s13] | mantiene la red auxiliar |
| E14-055 | CMP-BATERIA-12V | HABILITA | CMP-VCU | A | [F30·s28] | despierta al controlador |
| E14-056 | CMP-VCU | HABILITA | CMP-BMS | A | [F30·s14] | ordena cerrar relés |
| E14-057 | CMP-VCU | HABILITA | CMP-MCU | A | [F30·s14] | decide el par |
| E14-058 | CMP-BMS | HABILITA | CMP-BATERIA-POTENCIA | A | [F30·s12] | protege y equilibra |
| E14-059 | CMP-BMS | USA | CON-SOC | A | [F30·s12] | estima el estado de carga |
| E14-060 | CMP-BMS | USA | CON-BALANCEO | A | [F30·s12] | iguala celdas |
| E14-061 | CON-PRECARGA | PARTE_DE | CMP-PDU | A | [F30·s27] | evita el pico de corriente |
| E14-062 | CON-PRECARGA | REQUIERE | CON-ALTA-TENSION | A | [F30·s27] | solo existe en AT |
| E14-063 | TEC-FRENO-REGENERATIVO | PARTE_DE | CMP-MOTOR-TRACCION | A | [F30·s17] | motor como generador |
| E14-064 | TEC-FRENO-REGENERATIVO | HABILITA | CON-EFICIENCIA | A | [F30·s19] | recupera energía |
| E14-065 | CMP-SERVOFRENO | REQUIERE | CMP-BATERIA-12V | A | [F30·s28] | bomba de vacío eléctrica |
| E14-066 | CMP-COMPRESOR-AC | REQUIERE | CMP-BATERIA-POTENCIA | A | [F30·s15] | consume batería de tracción |
| E14-067 | PROC-DESENERGIZACION | REQUIERE | CON-ALTA-TENSION | A | [F30·s33] | solo aplica a AT |
| E14-068 | CMP-BATERIA-POTENCIA | USA | CON-ALTA-TENSION | A | [F30·s09] | 400 V o más |
| E14-069 | CON-CADENA-ENERGIA | REQUIERE | CMP-PDU | A | [F30·s17] | nodo de reparto |

### 2.4 Batería: estructura, magnitudes y seguridad

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-070 | CMP-CELDA | PARTE_DE | CMP-MODULO | A | [F31·s29] | agrupación mínima |
| E14-071 | CMP-MODULO | PARTE_DE | CMP-PACK | A | [F31·s29] | bloque manipulable |
| E14-072 | CMP-PACK | PARTE_DE | CMP-SISTEMA-BATERIA | A | [F31·s29] | nivel vehicular |
| E14-073 | CMP-SISTEMA-BATERIA | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F31·s29] | se monta en el vehículo |
| E14-074 | CMP-SEPARADOR | PARTE_DE | CMP-CELDA | A | [F31·s30] | pieza de seguridad |
| E14-075 | TEC-CELDA-CILINDRICA | ES_UN | CMP-CELDA | A | [F31·s30] | formato |
| E14-076 | TEC-CELDA-PRISMATICA | ES_UN | CMP-CELDA | A | [F31·s30] | formato |
| E14-077 | TEC-CELDA-POUCH | ES_UN | CMP-CELDA | A | [F31·s30] | formato |
| E14-078 | CON-BATERIA-REACCION | PARTE_DE | CMP-CELDA | A | [F31·s04] | principio físico-químico |
| E14-079 | CON-INTERCALACION | PARTE_DE | CON-BATERIA-REACCION | A | [F31·s45] | mecanismo reversible |
| E14-080 | CON-INTERCALACION | HABILITA | CON-VIDA-CICLO | A | [F31·s46] | permite miles de ciclos |
| E14-081 | CON-DENDRITA | LIMITA | CON-INTERCALACION | A | [F31·s48] | litio fuera de su hueco |
| E14-082 | CON-DENDRITA | GENERA | CON-FUGA-TERMICA | A | [F31·s48] | perfora el separador |
| E14-083 | CON-FUGA-TERMICA | GENERA | CON-PROPAGACION-TERMICA | A | [F31·s27] | contagio a vecinas |
| E14-084 | CON-CALOR-I2R | GENERA | CON-FUGA-TERMICA | A | [F31·s27] | calor no disipado |
| E14-085 | CON-RESISTENCIA-INTERNA | GENERA | CON-CALOR-I2R | A | [F31·s20] | Q = I²R |
| E14-086 | CON-CRATE | GENERA | CON-RESISTENCIA-INTERNA | B | [F31·s20] | más corriente, más caída |
| E14-087 | CON-CRATE | DEPENDE_DE | CON-CAPACIDAD | A | [F31·s19] | I = C-rate × Cn |
| E14-088 | CON-CAPACIDAD | HABILITA | CON-ENERGIA | B | [F31·s15] | sin voltaje no hay kWh |
| E14-089 | CON-VOLTAJE | HABILITA | CON-ENERGIA | A | [F31·s15] | E = capacidad × V |
| E14-090 | CON-ENERGIA | DEPENDE_DE | CON-CAPACIDAD | A | [F31·s15] | fórmula |
| E14-091 | CON-ENERGIA | DEPENDE_DE | CON-VOLTAJE | A | [F31·s15] | fórmula |
| E14-092 | CON-POTENCIA | DEPENDE_DE | CON-DENSIDAD-POTENCIA | A | [F31·s17] | área de electrodo |
| E14-093 | CON-DENSIDAD-ENERGIA | HABILITA | CON-ENERGIA | A | [F31·s16] | menos masa por kWh |
| E14-094 | CON-DENSIDAD-POTENCIA | HABILITA | CON-POTENCIA | A | [F31·s17] | entrega rápida |
| E14-095 | CON-VIDA-CICLO | DEPENDE_DE | CON-VENTANA-SOC | A | [F31·s25] | 10-90 % alarga vida |
| E14-096 | CON-VENTANA-SOC | LIMITA | CON-DOD | A | [F31·s25] | reduce descarga profunda |
| E14-097 | CON-DOD | DEPENDE_DE | CON-SOC | A | [F31·s25] | DOD = 100 − SOC |
| E14-098 | CON-SOC | PARTE_DE | CMP-BMS | A | [F31·s12] | indicador de uso |
| E14-099 | CON-BALANCEO | LIMITA | CON-PROPAGACION-TERMICA | B | [F31·s27] | evita la celda más débil |
| E14-100 | CON-CC-CV | LIMITA | CON-CRATE | A | [F31·s21] | la corriente cae en CV |
| E14-101 | CON-DERATING | LIMITA | CON-CRATE | A | [F31·s21] | límite térmico |
| E14-102 | CON-EFECTO-PEUKERT | LIMITA | CON-CAPACIDAD | A | [F31·s20] | menos capacidad a alto régimen |
| E14-103 | CON-AGRUPACION-SERIE | HABILITA | CON-VOLTAJE | A | [F31·s33] | suma tensiones |
| E14-104 | CON-AGRUPACION-PARALELO | HABILITA | CON-CAPACIDAD | A | [F31·s33] | suma capacidades |
| E14-105 | DAT-95S2P | EVIDENCIA | CON-AGRUPACION-SERIE | A | [F31·s34] | 95 en serie |
| E14-106 | DAT-95S2P | EVIDENCIA | CON-AGRUPACION-PARALELO | A | [F31·s34] | 2 en paralelo |
| E14-107 | DAT-12-ENSAYOS | EVIDENCIA | CON-SEGURIDAD | A | [F31·s11] | 4 categorías |
| E14-108 | DAT-12-ENSAYOS | EVIDENCIA | CON-FUGA-TERMICA | A | [F31·s11] | entorno térmico |
| E14-109 | PRY-MODELO-BATERIA | REQUIERE | CON-CRATE | A | [F31·s24] | variable de entrada |
| E14-110 | PRY-MODELO-BATERIA | REQUIERE | CON-CALOR-I2R | A | [F31·s24] | ecuación térmica |
| E14-111 | PRY-MODELO-BATERIA | HABILITA | CON-DERATING | B | [F31·s24] | límite T > 45 °C |
| E14-112 | CON-AUTODESCARGA | LIMITA | CON-VIDA-CICLO | A | [F31·s26] | pérdida sin carga |
| E14-113 | CON-AUTODESCARGA | DEPENDE_DE | MAT-PLOMO | A | [F31·s26] | ~30 %/mes |
| E14-114 | CON-SEGURIDAD | REQUIERE | CON-FUGA-TERMICA | A | [F31·s27] | riesgo principal |
| E14-115 | CON-FUGA-TERMICA | LIMITA | CON-SEGURIDAD | A | [F31·s27] | requisito mínimo |
| E14-116 | CON-CC-CV | PARTE_DE | CMP-BMS | B | [F31·s21] | el BMS aplica límites |
| E14-117 | CON-CRATE | HABILITA | CON-POTENCIA | A | [F31·s19] | P = C-rate × Cn × V |

### 2.5 Químicas, evolución y otras tecnologías

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-118 | MAT-LFP | PARTE_DE | CMP-CELDA | A | [F31·s43] | cátodo |
| E14-119 | MAT-NCM | PARTE_DE | CMP-CELDA | A | [F31·s43] | cátodo |
| E14-120 | MAT-NCA | PARTE_DE | CMP-CELDA | A | [F31·s43] | cátodo |
| E14-121 | MAT-LMO | PARTE_DE | CMP-CELDA | A | [F31·s43] | cátodo |
| E14-122 | MAT-LCO | PARTE_DE | CMP-CELDA | A | [F31·s43] | cátodo |
| E14-123 | MAT-LFP | HABILITA | CON-SEGURIDAD | A | [F31·s44] | cátodo estable |
| E14-124 | MAT-LFP | LIMITA | CON-DENSIDAD-ENERGIA | A | [F31·s44] | menos energía por kilo |
| E14-125 | MAT-NCM | HABILITA | CON-DENSIDAD-ENERGIA | A | [F31·s43] | máxima energía |
| E14-126 | MAT-NCM | LIMITA | CON-SEGURIDAD | A | [F31·s44] | menos estable |
| E14-127 | MAT-NCA | HABILITA | CON-DENSIDAD-ENERGIA | A | [F31·s44] | alto |
| E14-128 | MAT-LCO | LIMITA | CON-SEGURIDAD | A | [F31·s43] | caro y poco seguro |
| E14-129 | MAT-LMO | HABILITA | CON-SEGURIDAD | B | [F31·s43] | espinela estable |
| E14-130 | MAT-SOLIDO | HABILITA | CON-DENSIDAD-ENERGIA | A | [F31·s63] | 300-400 Wh/kg |
| E14-131 | MAT-SOLIDO | HABILITA | CON-SEGURIDAD | A | [F31·s63] | sin líquido inflamable |
| E14-132 | MAT-SOLIDO | LIMITA | CON-CC-CV | B | [F31·s63] | carga rápida difícil |
| E14-133 | MAT-PLOMO | HABILITA | CMP-BATERIA-12V | A | [F31·s36] | 6 celdas = 12 V |
| E14-134 | MAT-PLOMO | LIMITA | CON-DENSIDAD-ENERGIA | A | [F31·s16] | 30-40 Wh/kg |
| E14-135 | MAT-NIMH | HABILITA | CON-VIDA-CICLO | B | [F31·s40] | tolera carga parcial |
| E14-136 | MAT-NIMH | LIMITA | CON-DENSIDAD-ENERGIA | A | [F31·s40] | 70-95 Wh/kg |
| E14-137 | TEC-BLADE | ES_UN | MAT-LFP | A | [F31·s64] | no es química nueva |
| E14-138 | TEC-BLADE | PARTE_DE | TEC-CELL-TO-PACK | A | [F31·s64] | celda estructural |
| E14-139 | TEC-CELL-TO-PACK | HABILITA | CON-DENSIDAD-ENERGIA | B | [F31·s64] | 40 → 60 % de espacio |
| E14-140 | TEC-BLADE | HABILITA | CON-SEGURIDAD | A | [F31·s64] | penetración con clavo |
| E14-141 | TEC-SUPERCONDENSADOR | HABILITA | CON-POTENCIA | A | [F31·s60] | 1 000-2 000 W/kg |
| E14-142 | TEC-SUPERCONDENSADOR | LIMITA | CON-ENERGIA | A | [F31·s60] | 1-10 Wh/kg |
| E14-143 | TEC-VOLANTE-INERCIA | HABILITA | CON-POTENCIA | A | [F31·s61] | 5 000-10 000 W/kg |
| E14-144 | TEC-SOLAR-MPPT | HABILITA | CON-ENERGIA | B | [F31·s62] | extiende autonomía |
| E14-145 | TEC-PILA-PEM | HABILITA | CMP-STACK | A | [F31·s55] | celdas apiladas |
| E14-146 | CMP-STACK | PARTE_DE | CON-FCEV | A | [F31·s56] | núcleo del sistema |
| E14-147 | CMP-TANQUE-H2 | PARTE_DE | CON-FCEV | A | [F31·s58] | almacenamiento |
| E14-148 | CON-FCEV | REQUIERE | CMP-TANQUE-H2 | A | [F31·s58] | sin tanque no hay H₂ |
| E14-149 | TEC-PILA-PEM | HABILITA | CON-EFICIENCIA | A | [F31·s53] | 40-60 %, sin Carnot |
| E14-150 | CMP-STACK | LIMITA | CON-FCEV | A | [F31·s57] | ~60 % del costo |
| E14-151 | MAT-PLOMO | HABILITA | CON-AUTODESCARGA | B | [F31·s26] | ~30 %/mes |

### 2.6 Electrónica y taller

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-152 | CMP-DIODO | PARTE_DE | CMP-RECTIFICADOR | A | [F2·s10] | rectificación |
| E14-153 | CMP-RECTIFICADOR | HABILITA | CMP-OBC | A | [F2·s14] [F30·s13] | CA→CC |
| E14-154 | CMP-IGBT | PARTE_DE | CMP-INVERSOR | A | [F2·s19] | interruptor de potencia |
| E14-155 | CMP-IGBT | HABILITA | CMP-INVERSOR | A | [F2·s19] | conmutación |
| E14-156 | CMP-IGBT | ENCARECE_A | CMP-INVERSOR | A | [F2·s19] | 2.º costo tras la batería |
| E14-157 | MAT-SIC | HABILITA | CMP-INVERSOR | B | [F30·s11] | conmuta más rápido |
| E14-158 | CMP-INVERSOR | PARTE_DE | CMP-MCU | A | [F30·s11] | módulo de potencia |
| E14-159 | CMP-INVERSOR | HABILITA | CMP-MOTOR-TRACCION | A | [F30·s11] | CC→CA trifásica |
| E14-160 | CMP-MOSFET | COMPITE_CON | CMP-IGBT | A | [F2·s20] | frecuencias y tensiones distintas |
| E14-161 | CMP-MOSFET | PARTE_DE | CMP-INVERSOR | B | [F30·s11] | alternativa SiC |
| E14-162 | CMP-BJT | HABILITA | CMP-RELE | B | [F2·s15] | conmutación de bobina |
| E14-163 | CMP-LED | HABILITA | CMP-SISTEMA-AUX | B | [F2·s12] | iluminación |
| E14-164 | CMP-RELE | PARTE_DE | CMP-PDU | A | [F30·s26] | corte principal |
| E14-165 | CMP-FUSIBLE | PARTE_DE | CMP-PDU | A | [F30·s26] | protección |
| E14-166 | INS-MULTIMETRO | HABILITA | PROC-MEDICION-AISLAMIENTO | A | [F2·s25] | medición básica |
| E14-167 | INS-MEGOHMETRO | HABILITA | PROC-MEDICION-AISLAMIENTO | A | [F2·s25] | medición de MΩ |
| E14-168 | PROC-MEDICION-AISLAMIENTO | HABILITA | CON-AISLAMIENTO | A | [F2·s29] | verifica la resistencia |
| E14-169 | CON-AISLAMIENTO | PARTE_DE | CON-ALTA-TENSION | A | [F2·s29] | seguridad de AT |
| E14-170 | PROC-MEDICION-AISLAMIENTO | REQUIERE | PROC-DESENERGIZACION | A | [F2·s29] | descarga antes de medir |
| E14-171 | CMP-IGBT | EVIDENCIA | INSG-SEMICONDUCTOR | A | [F2·s19] | eslabón de la cadena |
| E14-172 | CMP-INVERSOR | HABILITA | CON-PLATAFORMA-800V | A | [F1·s21] | requiere semiconductores |
| E14-173 | CON-PLATAFORMA-800V | HABILITA | CON-CARGA-RAPIDA | A | [F1·s21] | duplica tensión |
| E14-174 | CON-CARGA-RAPIDA | HABILITA | CON-ADOPCION | A | [F1·s21] | reduce la barrera percibida |
| E14-175 | CMP-INVERSOR | EVIDENCIA | INSG-SEMICONDUCTOR | A | [F1·s21] | eslabón intermedio |

### 2.7 Mercado, producto y datos

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-176 | EMP-TESLA | PRODUCE | PRD-MODEL-3 | A | [F3·s03] | portafolio |
| E14-177 | EMP-TESLA | PRODUCE | PRD-MODEL-Y | A | [F3·s03] | portafolio |
| E14-178 | EMP-BYD | PRODUCE | PRD-SEAGULL | A | [F3·s06] | entrada |
| E14-179 | EMP-WULING | PRODUCE | PRD-MINIEV | A | [F3·s17] | micro urbano |
| E14-180 | EMP-GEELY | PRODUCE | PRD-XINGYUAN | A | [F3·s21] | entrada |
| E14-181 | EMP-TOYOTA | PRODUCE | PRD-BZ3X | A | [F3·s14] | SUV compacto |
| E14-182 | EMP-LI-AUTO | PRODUCE | PRD-LI-L8 | A | [F30·s43] | EREV |
| E14-183 | EMP-AITO | PRODUCE | PRD-AITO-M9 | A | [F30·s43] | EREV de lujo |
| E14-184 | EMP-BYD | COMPITE_CON | EMP-TESLA | A | [F3·s05] | rivalidad global |
| E14-185 | PRD-SEAGULL | HABILITA | CON-PRECIO-ENTRADA | A | [F3·s06] | 69 800 CNY |
| E14-186 | PRD-MINIEV | HABILITA | CON-PRECIO-ENTRADA | A | [F3·s17] | 28 800-50 000 CNY |
| E14-187 | PRD-XINGYUAN | HABILITA | CON-PRECIO-ENTRADA | A | [F3·s21] | 65 800 CNY |
| E14-188 | PRD-MODEL-3 | HABILITA | CON-ADOPCION | B | [F3·s03] | referente de mercado |
| E14-189 | DAT-MX-2025-147K | EVIDENCIA | MKT-MEXICO | A | [F1·s39] | tamaño del mercado |
| E14-190 | DAT-MX-2025-HEV | EVIDENCIA | INSG-MX-HEV | A | [F1·s39] | 76,5 % del mix |
| E14-191 | DAT-MX-2025-BEV | EVIDENCIA | MKT-MEXICO | A | [F1·s39] | 21 000 |
| E14-192 | DAT-MX-1S-2026-95K | EVIDENCIA | MKT-MEXICO | A | [F1·s39] | 12,6 % |
| E14-193 | DAT-BYD-MX-70 | EVIDENCIA | MKT-MEXICO | A | [F1·s39] | cuota BEV |
| E14-194 | DAT-BYD-MX-80K | CONTRADICE | DAT-BYD-MX-70 | A | [F1·s39] | 70 % de 80 000 ≠ 21 000 |
| E14-195 | DAT-CN-2023-95M | EVIDENCIA | MKT-CHINA | A | [F1·s36] | escala |
| E14-196 | DAT-CN-PEN-357 | EVIDENCIA | MKT-CHINA | A | [F1·s36] | penetración |
| E14-197 | DAT-GEELY-2025 | EVIDENCIA | EMP-GEELY | A | [F3·s20] | 1 687 767 |
| E14-198 | DAT-SEAGULL-69800 | EVIDENCIA | PRD-SEAGULL | A | [F3·s06] | precio |
| E14-199 | MKT-CHINA | PARTE_DE | MKT-GLOBAL | A | [F1·s31] | tres polos |
| E14-200 | MKT-EUROPA | PARTE_DE | MKT-GLOBAL | A | [F1·s31] | tres polos |
| E14-201 | MKT-EEUU | PARTE_DE | MKT-GLOBAL | A | [F1·s31] | tres polos |
| E14-202 | MKT-MEXICO | PARTE_DE | MKT-GLOBAL | A | [F1·s31] | mercado receptor |
| E14-203 | MKT-CHINA | DEPENDE_DE | POL-CN-SUBSIDIO | A | [F1·s37] | demanda estimulada |
| E14-204 | MKT-CHINA | DEPENDE_DE | POL-CN-DOBLE-CREDITO | A | [F1·s37] | oferta obligada |
| E14-205 | MKT-MEXICO | DEPENDE_DE | POL-TMEC | A | [F1·s40] | reglas de origen |
| E14-206 | RIE-INFRA-CARGA | LIMITA | CON-ADOPCION | A | [F1·s39] | barrera del BEV |
| E14-207 | PRD-BZ3X | EVIDENCIA | EMP-TOYOTA | A | [F3·s14] | portafolio |
| E14-208 | PRD-LI-L8 | EVIDENCIA | CON-EREV | A | [F30·s43] | caso real |
| E14-209 | PRD-AITO-M9 | EVIDENCIA | CON-EREV | A | [F30·s43] | caso real |
| E14-210 | CON-PRECIO-ENTRADA | LIMITA | CON-ADOPCION | B | [F3·s06] | barrera de acceso |

### 2.8 Política y normatividad

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-211 | POL-CN-SUBSIDIO | BENEFICIA_A | MKT-CHINA | A | [F1·s37] | hasta 2022 |
| E14-212 | POL-CN-EXENCION-2027 | BENEFICIA_A | MKT-CHINA | A | [F1·s37] | hasta 2027 |
| E14-213 | POL-CN-PLACA-VERDE | BENEFICIA_A | CON-ADOPCION | A | [F1·s37] | derecho de vía |
| E14-214 | POL-CN-DOBLE-CREDITO | REGULA | MKT-CHINA | A | [F1·s37] | oferta |
| E14-215 | POL-MX-ENME | REGULA | MKT-MEXICO | A | [F1·s40] | meta 2050 |
| E14-216 | POL-TMEC | REGULA | MKT-MEXICO | A | [F1·s40] | localización |
| E14-217 | POL-TMEC | ENCARECE_A | MKT-MEXICO | B | [F1·s40] | posible sobrecosto |
| E14-218 | POL-LGMSV | REGULA | CON-VEMEPE | A | [F19·p08] | definiciones y registro |
| E14-219 | POL-LGMSV | REGULA | CON-LSEV | B | [F19·p21] | umbral 25 km/h |
| E14-220 | POL-NOM-194 | REGULA | CON-BEV | A | [F20·p01] | seguridad del producto |
| E14-221 | POL-NOM-194 | REQUIERE | CON-SEGURIDAD | A | [F20·p01] | dispositivos de seguridad |
| E14-222 | POL-RT-CDMX | REGULA | CON-VEMEPE | A | [F18·p01] | placa y licencia |
| E14-223 | POL-EMPLACADO-VEMEPE | ENCARECE_A | CON-VEMEPE | A | [F18·p01] | $709 |
| E14-224 | POL-EMPLACADO-VEMEPE | GENERA | INSG-OPORTUNIDAD-INSPECCION | A | [F18·p01] | verificación técnica |
| E14-225 | POL-LGMSV | EVIDENCIA | INSG-TECNONEUTRA | A | [F19·p08] | no menciona electromovilidad |
| E14-226 | POL-NOM-194 | EVIDENCIA | INSG-TECNONEUTRA | A | [F20·p01] | regula seguridad, no propulsión |
| E14-227 | POL-RT-CDMX | EVIDENCIA | INSG-DOS-REGIMENES | A | [F18·p01] | VEMEPE hasta 350 kg |
| E14-228 | POL-NOM-194 | EVIDENCIA | INSG-DOS-REGIMENES | A | [F20·p01] | desde 400 kg |
| E14-229 | POL-NOM-194 | LIMITA | CON-BEV | B | [F20·p01] | exige cumplimiento |
| E14-230 | POL-EMPLACADO-VEMEPE | LIMITA | CON-VEMEPE | A | [F18·p01] | prohibiciones y costo |

### 2.9 Formación y brechas

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-231 | ESP-IIND-MI | PARTE_DE | PRG-IIND-2010-227 | A | [F7·p121] | 31 créditos |
| E14-232 | ESP-ISIC-DAM | PARTE_DE | PRG-ISIC-2010-224 | A | [F8·p01] | 25 créditos |
| E14-233 | ESP-IEME-AUT | PARTE_DE | PRG-IEME-2010-210 | A | [F13·p01] | 21 publicados |
| E14-234 | ESP-ISIC-EMB | PARTE_DE | PRG-ISIC-2010-224 | C | [G13] | propuesta |
| E14-235 | ASG-MI-INTRO | PARTE_DE | ESP-IIND-MI | A | [F7·p126] | primera asignatura |
| E14-236 | ASG-MI-SIM | PARTE_DE | ESP-IIND-MI | A | [F7·p121] | 4-2-6 |
| E14-237 | ASG-DAM-MOVIL | PARTE_DE | ESP-ISIC-DAM | A | [F8·p04] | programación |
| E14-238 | ASG-DAM-NUBE | PARTE_DE | ESP-ISIC-DAM | A | [F12·p04] | nube |
| E14-239 | ASG-AUT-MICRO | PARTE_DE | ESP-IEME-AUT | A | [F13·p05] | control |
| E14-240 | ASG-AUT-INSTVIRTUAL | PARTE_DE | ESP-IEME-AUT | A | [F14·p05] | instrumentación |
| E14-241 | ASG-AUT-REDES | PARTE_DE | ESP-IEME-AUT | A | [F15·p06] | redes |
| E14-242 | ASG-EMB-01 | PARTE_DE | ESP-ISIC-EMB | C | [G13] | materia 1 |
| E14-243 | ASG-EMB-02 | PARTE_DE | ESP-ISIC-EMB | C | [G13] | materia 2 |
| E14-244 | ASG-EMB-03 | PARTE_DE | ESP-ISIC-EMB | C | [G13] | materia 3 |
| E14-245 | ASG-EMB-04 | PARTE_DE | ESP-ISIC-EMB | C | [G13] | materia 4 |
| E14-246 | ASG-EMB-05 | PARTE_DE | ESP-ISIC-EMB | C | [G13] | materia 5 |
| E14-247 | ASG-AUT-MICRO | HABILITA | CMP-MCU | A | [F13·p05] | arquitectura y periféricos |
| E14-248 | ASG-AUT-INSTVIRTUAL | HABILITA | PROC-MEDICION-AISLAMIENTO | B | [F14·p05] | adquisición y calibración |
| E14-249 | ASG-AUT-REDES | HABILITA | CMP-BMS | B | [F15·p06] | comunicación |
| E14-250 | ASG-MI-INTRO | HABILITA | CON-ESCALA-ELECTRIFICACION | B | [F7·p126] | manufactura digital |
| E14-251 | ASG-DAM-MOVIL | HABILITA | CON-ADOPCION | B | [F8·p04] | apps y servicios |
| E14-252 | ASG-EMB-01 | HABILITA | CMP-MCU | C | [G13] | firmware |
| E14-253 | ASG-EMB-03 | HABILITA | CMP-BMS | C | [G13] | gestión |
| E14-254 | ASG-EMB-05 | HABILITA | PRY-MODELO-BATERIA | C | [G13] | integración |
| E14-255 | RIE-FALTA-POTENCIA | LIMITA | ESP-IEME-AUT | A | [F2·s19] | sin IGBT/SiC |
| E14-256 | RIE-FALTA-BATERIA | LIMITA | ESP-IEME-AUT | A | [F1·s18] | sin batería como sistema |
| E14-257 | RIE-FALTA-SW-AUTOMOTRIZ | LIMITA | ESP-ISIC-DAM | A | [F8·p04] | apps sin CAN |
| E14-258 | RIE-FALTA-NORMA-AUTOMOTRIZ | LIMITA | ESP-IIND-MI | A | [F7·p121] | sin IATF |
| E14-259 | RIE-ALTA-TENSION | LIMITA | ESP-IEME-AUT | B | [F17·p05] | instrumentar no es operar AT |
| E14-260 | RIE-INFRA-CARGA | LIMITA | ESP-ISIC-DAM | C | [F12·p04] | sin red, apps pierden caso |
| E14-261 | ESP-ISIC-EMB | REQUIERE | CON-CREDITOS-ESPECIALIDAD | C | [G13] | 26 créditos |
| E14-262 | PRY-MODULO-NEV | REQUIERE | CON-CREDITOS-ESPECIALIDAD | A | [F21·p14] | 26 dentro del rango |
| E14-263 | PRY-MODULO-NEV | HABILITA | RIE-FALTA-POTENCIA | B | [F13·p01] | electrónica de potencia |
| E14-264 | PRY-MODULO-NEV | HABILITA | RIE-FALTA-BATERIA | B | [F14·p05] | baterías y BMS |
| E14-265 | POL-TECNM-ESP | REGULA | ESP-IIND-MI | A | [F21·p13] | capítulo 19 |
| E14-266 | POL-TECNM-ESP | REGULA | ESP-ISIC-DAM | A | [F21·p13] | capítulo 19 |
| E14-267 | POL-TECNM-ESP | REGULA | ESP-IEME-AUT | A | [F21·p13] | capítulo 19 |
| E14-268 | PROC-TECNM-PO-007 | PARTE_DE | POL-TECNM-ESP | A | [F22·p01] | operacionaliza |
| E14-269 | RIE-VIGENCIA-DISCREPANTE | CONTRADICE | POL-TECNM-ESP | A | [F21·p18] [F22·p03] | dos vigencias |
| E14-270 | INSG-FORMACION-COMPLEMENTARIA | EVIDENCIA | INSG-RUTA-MODULO | B | [F7·p121] [F13·p05] | tres capas |
| E14-271 | INSG-BRECHA-POTENCIA | EVIDENCIA | INSG-RUTA-MODULO | A | [F2·s19] [F1·s18] | justifica el módulo |
| E14-272 | CON-CREDITOS-ESPECIALIDAD | EVIDENCIA | INSG-MODULO-CUMPLE | A | [F21·p14] | 25-35 |
| E14-273 | INSG-MODULO-CUMPLE | EVIDENCIA | INSG-RUTA-MODULO | A | [F21·p14] | 26 cumple |

### 2.10 Insights, frontera y contradicciones

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-274 | CON-TRES-CAPAS | EVIDENCIA | INSG-TRES-CAPAS | A | [G10] | marco |
| E14-275 | INSG-TRES-CAPAS | ABORDA | PREG-COSTO-TOTAL | B | [F1·s15] | falta costo de propiedad |
| E14-276 | INSG-SEMICONDUCTOR | ABORDA | PREG-IGBT-SIC | B | [F2·s20] | SiC no tratado |
| E14-277 | INSG-SEMICONDUCTOR | EVIDENCIA | INSG-TRES-CAPAS | B | [F2·s19] | une dispositivo y mercado |
| E14-278 | INSG-MX-HEV | ABORDA | PREG-MX-INFRA-CARGA | A | [F1·s39] | el HEV no depende de carga |
| E14-279 | INSG-MX-HEV | ABORDA | PREG-MX-PRECIOS | A | [F1·s39] | barrera de precio |
| E14-280 | INSG-POSVENTA | ABORDA | PREG-LAB-ITZ | B | [F2·s02] | sin laboratorio no hay posventa |
| E14-281 | INSG-FORMADORES | ABORDA | PREG-LAB-ITZ | A | [F5·p1] | transferencia |
| E14-282 | INSG-OPORTUNIDAD-INSPECCION | ABORDA | PREG-LAB-ITZ | B | [F18·p01] | inspección técnica |
| E14-283 | INSG-TMEC-DUAL | ABORDA | PREG-TMEC-PORCENTAJE | A | [F1·s40] | falta el porcentaje |
| E14-284 | INSG-ANALOGIA-DEBIL | ABORDA | PREG-CONSOLIDACION | B | [F3·s22] | faltan datos de supervivencia |
| E14-285 | RIE-FALTA-POTENCIA | EVIDENCIA | INSG-BRECHA-POTENCIA | A | [F2·s19] | brecha |
| E14-286 | RIE-FALTA-BATERIA | EVIDENCIA | INSG-BRECHA-POTENCIA | A | [F1·s18] | brecha |
| E14-287 | INSG-BRECHA-POTENCIA | ABORDA | PREG-MI-CONTENIDO | B | [F7·p121] | faltan programas |
| E14-288 | INSG-RUTA-MODULO | ABORDA | PREG-MI-CONTENIDO | B | [F21·p14] | hay que publicar programas |
| E14-289 | INSG-DIDACTICA | EVIDENCIA | PRY-DECK-4B | A | [F30·s02] | rediseño |
| E14-290 | INSG-DIDACTICA | EVIDENCIA | PRY-DECK-9B | A | [F31·s02] | rediseño |
| E14-291 | DAT-BYD-MX-80K | EVIDENCIA | INSG-COSTE-DATOS | A | [F1·s39] | cifra en conflicto |
| E14-292 | INSG-COSTE-DATOS | ABORDA | PREG-COSTO-TOTAL | B | [F1·s15] | datos faltantes |
| E14-293 | INSG-TECNONEUTRA | ABORDA | PREG-NOM-BATERIA | A | [F19·p08] [F20·p01] | vacío de baterías |
| E14-294 | INSG-DOS-REGIMENES | ABORDA | PREG-NOM-BATERIA | B | [F18·p01] [F20·p01] | hueco 350-400 kg |
| E14-295 | INSG-POSVENTA | EVIDENCIA | INSG-MX-HEV | A | [F1·s39] | mercado HEV |
| E14-296 | PREG-EMB-ALCANCE | ABORDA | ESP-ISIC-EMB | C | [G13] | decisión pendiente |
| E14-297 | PREG-AUT-2202 | ABORDA | ESP-IEME-AUT | A | [F13·p01] | asignatura faltante |
| E14-298 | PREG-LFP-NCM-COSTO | ABORDA | MAT-LFP | A | [F1·s18] | cruce de costo |
| E14-299 | PREG-IGBT-SIC | ABORDA | MAT-SIC | A | [F2·s20] | tecnología ausente |
| E14-300 | PREG-MX-INFRA-CARGA | ABORDA | RIE-INFRA-CARGA | A | [F1·s39] | dato faltante |
| E14-301 | PREG-MX-PRECIOS | ABORDA | CON-PRECIO-ENTRADA | A | [F1·s39] | precio local |
| E14-302 | PREG-COSTO-TOTAL | ABORDA | CON-PRECIO-ENTRADA | B | [F1·s15] | costo total |
| E14-303 | PREG-CONSOLIDACION | ABORDA | MKT-GLOBAL | A | [F3·s22] | ~60 marcas |
| E14-304 | PREG-TMEC-PORCENTAJE | ABORDA | POL-TMEC | A | [F1·s40] | regla de origen |
| E14-305 | PREG-NOM-BATERIA | ABORDA | RIE-ALTA-TENSION | B | [F20·p01] | norma ausente |
| E14-306 | PREG-MI-CONTENIDO | ABORDA | ESP-IIND-MI | A | [F7·p121] | programas faltantes |
| E14-307 | PREG-LAB-ITZ | ABORDA | PRY-LAB-BATERIAS | B | [05_agenda] | equipamiento |
| E14-308 | CON-SEGURIDAD | EVIDENCIA | INSG-TRES-CAPAS | B | [F31·s10] | seguridad como requisito |

### 2.11 Método, activos y mantenimiento

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-309 | PROC-GRAFOS | HABILITA | CON-CONFIANZA | A | [G00] | separa dato e inferencia |
| E14-310 | PROC-VALIDACION | HABILITA | PROC-GRAFOS | A | [G00] | control de integridad |
| E14-311 | DAT-VALIDACION | EVIDENCIA | PROC-VALIDACION | A | [validacion.md] | 0 errores |
| E14-312 | DAT-CORPUS | EVIDENCIA | PROC-GRAFOS | A | [corpus_NEV.md] | base de citas |
| E14-313 | PRY-DECK-4B | DEPENDE_DE | DAT-CORPUS | A | [F30·s01] | reorganización |
| E14-314 | PRY-DECK-9B | DEPENDE_DE | DAT-CORPUS | A | [F31·s01] | reorganización |
| E14-315 | PRY-DECK-4B | HABILITA | PRY-CURSO-AT | B | [F30·s02] | material de taller |
| E14-316 | PRY-DECK-9B | HABILITA | PRY-CURSO-AT | B | [F31·s02] | material de taller |
| E14-317 | PRY-CURSO-AT | HABILITA | RIE-ALTA-TENSION | B | [05_agenda] | formación |
| E14-318 | PRY-LAB-BATERIAS | HABILITA | RIE-FALTA-BATERIA | B | [05_agenda] | laboratorio |
| E14-319 | PRY-OBSERVATORIO | ABORDA | PREG-MX-INFRA-CARGA | A | [05_agenda] | 12 indicadores |
| E14-320 | PRY-OBSERVATORIO | ABORDA | PREG-MX-PRECIOS | A | [05_agenda] | 12 indicadores |
| E14-321 | PRY-BANCO-TREN-MOTRIZ | HABILITA | PRY-CURSO-AT | A | [F30·s33] | práctica real |
| E14-322 | PRY-FSAE | COLABORA_CON | PRY-BANCO-TREN-MOTRIZ | B | [F30·s33] | misma arquitectura, uso conjunto en prácticas |
| E14-323 | PRY-SIMULADOR-VE | EVIDENCIA | INSG-DIDACTICA | B | [F33] [F31·s24] | simulación como recurso didáctico |
| E14-324 | RIE-TRUNCAMIENTO | LIMITA | DAT-CORPUS | A | [F1·n02] | faltan secciones |
| E14-325 | RIE-TRUNCAMIENTO | LIMITA | CON-CONFIANZA | B | [F1·n02] | cobertura parcial |
| E14-326 | PRY-BANCO-TREN-MOTRIZ | DEPENDE_DE | ORG-ITZ | A | [F30·s33] | activo local |
| E14-327 | CON-CONFIANZA | HABILITA | INSG-COSTE-DATOS | B | [F1·s39] | obliga a verificar |
| E14-328 | PROC-GRAFOS | HABILITA | INSG-DIDACTICA | C | [G00] | estructura para enseñar |
| E14-329 | EMP-BMW | COMPITE_CON | EMP-TESLA | B | [F3·s16] | rivalidad en el segmento premium eléctrico |
| E14-PAT01 | ORG-JINAN-YINGCHUANG | PRODUCE | DOC-PATENTE-CN208507066U | A | [F34] | solicitante/titular de la patente |
| E14-PAT02 | DOC-PATENTE-CN208507066U | CONTRADICE | DOC-MEMORIA-TECNICA-BANCO | A | [F34] | titular e inventores discordantes |
| E14-PAT03 | DOC-PATENTE-CN208507066U | EVIDENCIA | RIE-TITULARIDAD-PATENTE | A | [F34] | patente de un tercero |
| E14-PAT04 | RIE-TITULARIDAD-PATENTE | LIMITA | PRY-BANCO-TREN-MOTRIZ | B | [F34] | uso sujeto a licencia o convenio |
| E14-PAT05 | RIE-TITULARIDAD-PATENTE | EVIDENCIA | INSG-BANCO-PATENTADO | B | [F34] | conclusión de titularidad |
| E14-PAT06 | PREG-PATENTE-LICENCIA | ABORDA | RIE-TITULARIDAD-PATENTE | A | [F34] | pregunta abierta |
| E14-DUP01 | DAT-DUP-ACTIVOS-2027 | EVIDENCIA | RIE-DUPLICADOS-ACTIVOS | A | [F42·§63] | auditoría SHA-256 |
| E14-DUP02 | PREG-LIMPIEZA-ACTIVOS | ABORDA | RIE-DUPLICADOS-ACTIVOS | A | [F42·§63] | decisión pendiente |

### 2.12 BMS y patrón didáctico

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-330 | CMP-BMS | ES_UN | CON-BMS | A | [F35·s03] | el componente implementa el sistema |
| E14-331 | CON-BMS | REQUIERE | CMP-AFE | A | [F35·s17] | adquisición integrada |
| E14-332 | CON-BMS | USA | INS-SHUNT | A | [F35·s19] | medición de corriente |
| E14-333 | CON-BMS | USA | INS-HALL | A | [F35·s20] | alternativa aislada |
| E14-334 | CMP-BMS | HABILITA | CON-SEGURIDAD | A | [F35·s10] | protección y alarma |
| E14-335 | CMP-BMS | USA | TEC-CAN | A | [F35·s10] | comunicación con VCU y cargador |
| E14-336 | CON-BMS | DEPENDE_DE | CON-SOC | A | [F35·s07] | el SOC es una de sus estimaciones |
| E14-337 | PROC-ECUALIZACION-PASIVA | PARTE_DE | CON-BMS | A | [F35·s34] | función 5 |
| E14-338 | PROC-ECUALIZACION-ACTIVA | PARTE_DE | CON-BMS | A | [F35·s35] | función 5 |
| E14-339 | PROC-ECUALIZACION-PASIVA | LIMITA | CON-INCONSISTENCIA | A | [F35·s34] | solo baja la celda alta |
| E14-340 | PROC-ECUALIZACION-ACTIVA | LIMITA | CON-INCONSISTENCIA | A | [F35·s35] | transfiere energía |
| E14-341 | CON-INCONSISTENCIA | LIMITA | CMP-PACK | A | [F35·s29] | la celda débil manda |
| E14-342 | PROC-COULOMB-COUNTING | HABILITA | CON-SOC | A | [F35·s41] | integración de corriente |
| E14-343 | PROC-KALMAN | HABILITA | CON-SOC | A | [F35·s42] | fusión modelo-medición |
| E14-344 | PROC-COULOMB-COUNTING | REQUIERE | INS-SHUNT | A | [F35·s19] | necesita corriente confiable |
| E14-345 | CON-MEDICO-BATERIA | EVIDENCIA | INSG-BMS-TRES-RELOJES | B | [F36·s04] | la metáfora ordena el tema |
| E14-346 | CON-TRES-RELOJES | PARTE_DE | CON-BMS | A | [F36·s03] | marco de decisión |
| E14-347 | CON-TRES-RELOJES | EVIDENCIA | INSG-BMS-TRES-RELOJES | A | [F36·s03] | insight derivado |
| E14-348 | INSG-BMS-TRES-RELOJES | ABORDA | PREG-BMS-SOC-REAL | B | [F35·s44] | la estimación necesita validación |
| E14-349 | PROC-PATRON-DIDACTICO | HABILITA | PRY-DECK-BMS | A | [F36·s01] | método aplicado |
| E14-350 | PRY-DECK-BMS | EVIDENCIA | INSG-PATRON-DIDACTICO | A | [F36·s01] | caso de aplicación |
| E14-351 | PRY-DECK-BMS | DEPENDE_DE | DAT-CORPUS | A | [F36·s01] | reorganiza el corpus |
| E14-352 | PRY-DECK-BMS | HABILITA | PRY-CURSO-AT | B | [F36·s02] | material para el curso-taller |
| E14-353 | DAT-BMS-59 | EVIDENCIA | PRY-DECK-BMS | A | [F36·s01] | 45 → 59 |
| E14-354 | PROC-PATRON-DIDACTICO | EVIDENCIA | INSG-PATRON-DIDACTICO | A | [F36·s01] | patrón probado |
| E14-355 | PREG-BMS-SOC-REAL | ABORDA | CON-SOC | B | [F35·s44] | frontera de validación |

### 2.13 Alta tensión, balanceo y baja velocidad (F37–F40)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-356 | CON-HVIL | PARTE_DE | CON-ALTA-TENSION | A | [F38·s14] | protección del circuito AT |
| E14-357 | CON-MONITOREO-AISLAMIENTO | PARTE_DE | CON-ALTA-TENSION | A | [F38·s15] | protege el aislamiento |
| E14-358 | CON-DESCARGA-AT | PARTE_DE | CON-ALTA-TENSION | A | [F38·s15] | elimina energía residual |
| E14-359 | CON-EQUIPOTENCIAL | PARTE_DE | CON-ALTA-TENSION | A | [F38·s16] | evita descarga indirecta |
| E14-360 | CMP-INTERRUPTOR-MANTENIMIENTO | PARTE_DE | CMP-PACK | A | [F38·s06] | corta la serie del pack |
| E14-361 | CMP-INTERRUPTOR-MANTENIMIENTO | HABILITA | PROC-CORTE-ENERGIA | A | [F38·s32] | paso de desconexión |
| E14-362 | CMP-MAZO-AT | PARTE_DE | CON-ALTA-TENSION | A | [F38·s07] | cableado de potencia |
| E14-363 | CMP-MAZO-AT | REQUIERE | CON-AISLAMIENTO | A | [F38·s08] | IP67 y aislamiento |
| E14-364 | DAT-PLAT-400V | EVIDENCIA | CON-ALTA-TENSION | A | [F38·s03] | 230–450 V |
| E14-365 | DAT-PLAT-800V | EVIDENCIA | CON-PLATAFORMA-800V | A | [F38·s03] | 550–930 V |
| E14-366 | DAT-LIMITE-SEGURIDAD | EVIDENCIA | CON-ALTA-TENSION | A | [F38·s10] | AT ≫ límite corporal |
| E14-367 | DAT-CORRIENTE-LETAL | EVIDENCIA | CON-ALTA-TENSION | A | [F38·s10] | 30–50 mA |
| E14-368 | DAT-BALANCEO-REGLA | EVIDENCIA | CON-BALANCEO | A | [F40·s01] | N = S |
| E14-369 | DAT-WULING-26S1P | EVIDENCIA | PROC-ECUALIZACION-PASIVA | A | [F40·s01] | 26 resistencias |
| E14-370 | DAT-AUDI-108 | EVIDENCIA | PROC-ECUALIZACION-PASIVA | A | [F40·s02] | 108 resistencias |
| E14-371 | DAT-WULING-26S1P | EVIDENCIA | PRD-MINIEV | A | [F40·s01] | el MINIEV es 26S1P |
| E14-372 | DAT-BALANCEO-REGLA | EVIDENCIA | INSG-BALANCEO-SERIE | A | [F40·s01] | sustenta el insight |
| E14-373 | INSG-BALANCEO-SERIE | ABORDA | CON-BALANCEO | A | [F40·s01] | regla de conteo |
| E14-374 | DAT-AUDI-108 | EVIDENCIA | CON-AGRUPACION-SERIE | A | [F40·s02] | 108 celdas en serie |
| E14-375 | INS-GUANTE-AISLANTE | REQUIERE | POL-GBT-47439 | A | [F38·s18] | margen 1,5× |
| E14-376 | INS-HERRAMIENTA-AISLADA | REQUIERE | POL-IEC-60900 | A | [F38·s27] | certificación VDE |
| E14-377 | PROC-PPE | REQUIERE | INS-GUANTE-AISLANTE | A | [F38·s28] | orden de colocación |
| E14-378 | PROC-PPE | REQUIERE | INS-CALZADO-AISLANTE | A | [F38·s28] | orden de colocación |
| E14-379 | PROC-CORTE-ENERGIA | REQUIERE | PROC-PPE | A | [F38·s32] | protección antes de cortar |
| E14-380 | PROC-CORTE-ENERGIA | REQUIERE | CMP-INTERRUPTOR-MANTENIMIENTO | A | [F38·s32] | paso 3 |
| E14-381 | PROC-CORTE-ENERGIA | HABILITA | PROC-DESENERGIZACION | B | [F38·s32] | operación estándar |
| E14-382 | INS-GUANTE-AISLANTE | HABILITA | CON-SEGURIDAD | B | [F38·s18] | PPE como defensa |
| E14-383 | EMP-GEELY | PRODUCE | PRD-PANDA-MINI | A | [F39·s06] | micro urbano |
| E14-384 | EMP-CHERY | PRODUCE | PRD-LITTLE-ANT | A | [F39·s04] | micro urbano |
| E14-385 | EMP-ZHIDOU | EVIDENCIA | CON-LSEV | A | [F39·s07] | caso histórico |
| E14-386 | DAT-ZHIDOU-87 | EVIDENCIA | EMP-ZHIDOU | A | [F39·s07] | 87 % en 2015 |
| E14-387 | DAT-XINGYUAN-DETALLE | EVIDENCIA | PRD-XINGYUAN | A | [F39·s02] | datos 2026 |
| E14-388 | PRD-PANDA-MINI | HABILITA | CON-PRECIO-ENTRADA | A | [F39·s06] | desde 39 900 CNY |
| E14-389 | PRD-LITTLE-ANT | HABILITA | CON-PRECIO-ENTRADA | A | [F39·s05] | desde 54 900 CNY |
| E14-390 | PRD-PANDA-MINI | EVIDENCIA | CON-LSEV | A | [F39·s06] | cuatriciclo de baja velocidad |
| E14-391 | PRD-LITTLE-ANT | EVIDENCIA | CON-LSEV | A | [F39·s04] | baja velocidad |
| E14-392 | PREG-MX-LSEV-NORMA | ABORDA | CON-LSEV | A | [F39·s16] | vacío normativo mexicano |
| E14-393 | CON-LSEV | EVIDENCIA | INSG-LSEV-NEGOCIO | B | [F39·s16] | oportunidad empresarial |
| E14-394 | INSG-LSEV-NEGOCIO | ABORDA | PREG-MX-LSEV-NORMA | B | [F39·s16] | puerta de entrada |
| E14-395 | INSG-AT-NORMA-RESUELTA | ABORDA | RIE-ALTA-TENSION | A | [F38·s18] | aporta normas y umbrales |
| E14-396 | POL-GBT-47439 | EVIDENCIA | INSG-AT-NORMA-RESUELTA | A | [F38·s18] | norma de guantes |
| E14-397 | POL-IEC-60900 | EVIDENCIA | INSG-AT-NORMA-RESUELTA | A | [F38·s27] | norma de herramientas |
| E14-398 | DAT-WLTC-CICLOS | EVIDENCIA | CON-BEV | B | [F37·s24] | método de homologación |
| E14-399 | DAT-RECUP-15 | EVIDENCIA | TEC-FRENO-REGENERATIVO | A | [F37·s45] | −15 % consumo |

---

### 2.14 Clúster K · Plataforma y proyecto

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-K01 | TEC-WEB-ESTATICA | HABILITA | PRY-DIDAKTIKOS | A | [F42·§21] | sin backend ni frameworks pesados |
| E14-K02 | TEC-SVG-CANVAS | HABILITA | PRY-EPRIX | A | [F42·§21] | render de pista y HUD |
| E14-K03 | PROC-REA-PARCHE | HABILITA | PRY-REA | A | [F42·§21] | Node 24.19 admitido tras el parche |
| E14-K04 | PRY-REA | HABILITA | PROC-INGENIERIA-INVERSA | A | [F42·§21] | herramienta de análisis del binario |
| E14-K05 | PROC-INGENIERIA-INVERSA | ABORDA | PRY-LEGACY-CS | A | [F42·§21] | reconstruye las 8 páginas y sus conexiones |
| E14-K06 | PRY-LEGACY-CS | ANTECEDE_A | PRY-DIDAKTIKOS | B | [F42·§21] | el simulador antiguo define el alcance del nuevo |
| E14-K07 | PRY-EPRIX | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§21] | vista `#view_eprix` |
| E14-K08 | PRY-MODULO-BATTERY-LAB | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§21] | módulo de diseño de batería |
| E14-K09 | PRY-EPRIX | GENERA | DAT-EPRIX-16-COMBOS | A | [F42·§21] | producto cartesiano plataforma × química |
| E14-K10 | PRY-EPRIX | GENERA | DAT-EPRIX-4-PISTAS | A | [F42·§21] | centerline derivado del SVG |
| E14-K11 | PROC-DT-FIJO | REQUIERE | TEC-MULBERRY32 | A | [F42·§21] | reproducibilidad con semilla |
| E14-K12 | TEC-LEDGER-ENERGIA | EVIDENCIA | PRY-EPRIX | A | [F42·§21] | auditoría de conservación ±2 % |
| E14-K13 | PRY-MODULO-BATTERY-LAB | GENERA | DAT-VALIDACION-7-CASOS | A | [F42·§21] | 7 casos verificados |
| E14-K14 | DAT-VALIDACION-7-CASOS | EVIDENCIA | PRY-MODULO-BATTERY-LAB | A | [F42·§21] | evidencia de que el modelo converge |
| E14-K15 | PRY-MODULO-BATTERY-LAB | DEPENDE_DE | PRY-MODELO-BATERIA | A | [F42·§21] | reutiliza el modelo electrotérmico |
| E14-K16 | PRY-EPRIX | USA | CON-CRATE | A | [F42·§21] | el desgaste depende del régimen |
| E14-K17 | PRY-DIDAKTIKOS | USA | PROC-PATRON-DIDACTICO | A | [F42·§21] | los módulos siguen el patrón de 7 fases |
| E14-K18 | PROC-PATRON-DIDACTICO | HABILITA | PRY-DECK-4B | A | [F42·§21] | mismo método aplicado a los decks |
| E14-K19 | POL-LFDA | REGULA | PRY-DIDAKTIKOS | A | [F42·§22] | obra original fuera de horario laboral |
| E14-K20 | POL-GPL-HEUL | REGULA | PRY-DIDAKTIKOS | A | [F42·§22] | copyleft + uso educativo exclusivo |
| E14-K21 | POL-GPL-HEUL | LIMITA | PRY-DIDAKTIKOS | A | [F42·§22] | prohíbe uso comercial y docencia ajena |
| E14-K22 | PROC-PUBLICACION-GITHUB | REQUIERE | POL-GPL-HEUL | A | [F42·§22] | el texto híbrido va en `LICENSE` |
| E14-K23 | PROC-PUBLICACION-GITHUB | HABILITA | PRY-DIDAKTIKOS | A | [F42·§22] | cabecera SPDX en cada archivo |
| E14-K24 | DAT-FHS-SERVIDOR | EVIDENCIA | PROC-PUBLICACION-GITHUB | B | [F42·§23] | dónde se despliega el sitio |
| E14-K25 | DAT-SITEMAP-SIMULADOR | ABORDA | PRY-DIDAKTIKOS | A | [F42·§23] | cinco secciones del producto |
| E14-K26 | CMP-MSD | HABILITA | PROC-DESENERGIZACION | A | [F41·s21] | abre la serie del pack |
| E14-K27 | PROC-LOTO | REQUIERE | PROC-CORTE-ENERGIA | A | [F41·s49] | sin corte no hay bloqueo |
| E14-K28 | PROC-DESENERGIZACION | REQUIERE | PROC-VERIFICACION-TENSION | A | [F41·s47] | el paso 6 no se puede saltar |
| E14-K29 | PROC-VERIFICACION-TENSION | REQUIERE | INS-MULTIMETRO | A | [F41·s48] | categoría CAT III para 1 000 V |
| E14-K30 | DAT-AUDI-ETRON-108 | EVIDENCIA | DAT-BALANCEO-REGLA | A | [F40·s02] | 36 módulos × 3 = 108 resistencias |
| E14-K31 | PRY-DIDAKTIKOS | FORMACION_PARA | PRY-MODULO-NEV | C | [F42·§21] | el módulo de 26 créditos se apoya en la plataforma |
| E14-K32 | PRY-EPRIX | USA | TEC-LEDGER-ENERGIA | A | [F42·§21] | el balance se audita en cada paso |
| E14-K33 | PRY-DECK-AT-BAL | USA | PROC-PATRON-DIDACTICO | A | [F41·s01] | unifica balanceo y alta tensión en 4 bloques |
| E14-K34 | PRY-DECK-AT-BAL | ABORDA | CON-ALTA-TENSION | A | [F41·s17] | cubre plataformas 400/800 V, PPE y corte |
| E14-K35 | DAT-AUDITORIA-4DECKS | EVIDENCIA | PROC-PATRON-DIDACTICO | A | [F42·§17] | valida consistencia y fija piso ≥7,5 pt |
| E14-K36 | DAT-AUDITORIA-4DECKS | EVIDENCIA | INSG-SEPARACION-ESTILO-WEB-DECK | B | [F42·§17] | confirma uso exclusivo de deckkit en 234 láminas |
| E14-K37 | INSG-SEPARACION-ESTILO-WEB-DECK | ABORDA | PRY-DIDAKTIKOS | B | [F42·§17] | delimita identidad web frente a material de aula |
| E14-K38 | RIE-TRUNCAMIENTO-F43 | LIMITA | CMP-MOTOR-TRACCION | A | [F43·s01] [F43·s07] | el original chino solo cubre refrigeración y norma 2025 |
| E14-L01 | PRY-DECK-MOTOR | USA | PROC-PATRON-DIDACTICO | A | [F46·s01] | 46 diapositivas bajo estándar v2.1 |
| E14-L02 | PRY-DECK-ENFRIAMIENTO | USA | PROC-PATRON-DIDACTICO | A | [F47·s01] | 48 diapositivas bajo estándar v2.1 |
| E14-L03 | PRY-DECK-DESMONTAJE | USA | PROC-PATRON-DIDACTICO | A | [F48·s01] | 48 diapositivas bajo estándar v2.1 |
| E14-L04 | TEC-PMSM | ES_UN | CMP-MOTOR-TRACCION | A | [F1·s19] [F46·s08] | tecnología dominante en BEV |
| E14-L05 | TEC-FOC-MTPA | HABILITA | TEC-PMSM | C | [F46·s21] [F46·s22] | maximiza par por amperio y extiende velocidad |
| E14-L06 | CMP-MCU | USA | TEC-FOC-MTPA | C | [F46·s21] | control vectorial en lazo cerrado cada 50–100 µs |
| E14-L07 | DAT-NORMA-TERMICA-2025 | REGULA | CMP-MOTOR-TRACCION | A | [F43·s07] | límite motor ≤175 °C desde 1 mar 2025 |
| E14-L08 | DAT-NORMA-TERMICA-2025 | REGULA | CMP-MCU | A | [F43·s07] | límite MCU y DC-DC ≤95 °C |
| E14-L09 | DAT-NORMA-TERMICA-2025 | REGULA | MAT-LFP | A | [F43·s07] | carga-descarga LFP ≤65 °C |
| E14-L10 | DAT-NORMA-TERMICA-2025 | REGULA | MAT-NCM | A | [F43·s07] | carga-descarga NCM ≤60 °C |
| E14-L11 | DAT-NORMA-TERMICA-2025 | EVIDENCIA | INSG-ORDEN-MCU-MOTOR | B | [F43·s03] [F43·s07] | 95 °C vs. 175 °C impone enfriar MCU primero |
| E14-L12 | PRY-DECK-MOTOR | ABORDA | INSG-ORDEN-MCU-MOTOR | A | [F46·s31] | Bloque III cubre 100 % de F43 |
| E14-L13 | TEC-ENFRIAMIENTO-LIQUIDO | HABILITA | CMP-BATERIA-POTENCIA | A | [F44·s09] | solución preferida en autos de pasajeros |
| E14-L14 | TEC-ENFRIAMIENTO-DIRECTO | HABILITA | CON-CARGA-RAPIDA | B | [F44·s14] | 3–4× mayor eficacia térmica por calor latente |
| E14-L15 | TEC-ENFRIAMIENTO-LIQUIDO | REQUIERE | CMP-BOMBA-ELECTRICA | A | [F44·s15] | impulsa el refrigerante; nunca en vacío |
| E14-L16 | TEC-ENFRIAMIENTO-LIQUIDO | REQUIERE | CMP-TANQUE-EXPANSION | A | [F44·s20] | purga y dilatación en el punto más alto |
| E14-L17 | CMP-BOMBA-ELECTRICA | PARTE_DE | CMP-MOTOR-TRACCION | B | [F43·s02] | también impulsa el circuito del motor/MCU |
| E14-L18 | CMP-TANQUE-EXPANSION | HABILITA | INSG-ORDEN-MCU-MOTOR | B | [F43·s03] [F44·s20] | altura máxima elimina bolsas de aire |
| E14-L19 | PROC-MANT-3NIVELES | HABILITA | CON-SEGURIDAD | A | [F44·s21]–[F44·s24] | rutinas Diario, Nivel A y Nivel B |
| E14-L20 | DAT-AISLAMIENTO-20M | EVIDENCIA | PROC-MANT-3NIVELES | A | [F44·s23] [F44·s24] | >20 MΩ Nivel A y <10 V carrocería Nivel B |
| E14-L21 | PROC-MANT-3NIVELES | USA | TEC-CAN | A | [F44·s24] | tarjeta CAN para consistencia y SOC |
| E14-L22 | PRY-DECK-ENFRIAMIENTO | ABORDA | PROC-MANT-3NIVELES | A | [F47·s30] | integra gestión térmica y 3 niveles |
| E14-L23 | INSG-ERRATAS-F44 | ABORDA | PRY-DECK-ENFRIAMIENTO | B | [F47·s25] [F47·s32] | documenta amoníaco, 90–126 V y >20 MΩ sin alterar fuente |
| E14-L24 | PROC-DESMONTAJE-6PASOS | REQUIERE | POL-CINCO-REGLAS-HIERRO | A | [F45·s04] [F45·s08] | sin las 5 reglas se detiene el desmontaje |
| E14-L25 | PROC-DESMONTAJE-6PASOS | REQUIERE | DAT-UMBRAL-36V-TALLER | A | [F45·s07] | verificación <36 V y llave ≥1 m obligatorias |
| E14-L26 | PROC-DESMONTAJE-6PASOS | ANTECEDE_A | PROC-MONTAJE-6PASOS | A | [F45·s16] | el montaje sigue orden inverso estricto con par |
| E14-L27 | PROC-MONTAJE-6PASOS | ANTECEDE_A | PROC-VERIF-ENCENDIDO-4 | A | [F45·s23] [F45·s24] | el montaje no cierra el ciclo sin las 4 pruebas |
| E14-L28 | PROC-VERIF-ENCENDIDO-4 | HABILITA | CON-SEGURIDAD | A | [F45·s25]–[F45·s28] | 0 DTC BMS/VCU/MCU, prueba ruta y archivo fotos |
| E14-L29 | POL-SIETE-LINEAS-ROJAS | REGULA | PROC-DESMONTAJE-6PASOS | A | [F45·s29] | prohibiciones absolutas con paro inmediato |
| E14-L30 | POL-SIETE-LINEAS-ROJAS | REGULA | PROC-MONTAJE-6PASOS | A | [F45·s29] | prohíbe apretar fuera de diagonal o sin purga |
| E14-L31 | DAT-UMBRAL-36V-TALLER | CONTRADICE | DAT-LIMITE-SEGURIDAD | B | [F45·s07] [F38·s31] | taller exige <36 V frente a <60 V CC general (prevalece <36 V) |
| E14-L32 | PRY-DECK-DESMONTAJE | ABORDA | POL-SIETE-LINEAS-ROJAS | A | [F48·s38] [F48·s39] | cubre los 6+6+4 pasos y la responsabilidad conjunta |

### 2.15 Clúster M · Bus CAN (F51–F54)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-CB01 | DAT-CAN-ESPECIFICACION | EVIDENCIA | TEC-CAN | A | [F51·s11] | 1 Mbps y 10 km definen el alcance del bus |
| E14-CB02 | TEC-CAN | DEPENDE_DE | CON-TERMINACION-120 | A | [F51·s33] | sin las dos 120 Ω la comunicación es inestable |
| E14-CB03 | CON-TERMINACION-120 | HABILITA | CON-BUS-TRONCAL | A | [F51·s33] | la impedancia se cierra solo en los extremos físicos |
| E14-CB04 | DAT-CAN-NIVELES | EVIDENCIA | CON-DOMINANTE-RECESIVO | A | [F51·s12] | 3,5/1,5 V frente a 2,5/2,5 V |
| E14-CB05 | CON-DOMINANTE-RECESIVO | HABILITA | CON-ARBITRAJE-ID | A | [F51·s12] [F51·s25] | el 0 dominante gana el arbitraje |
| E14-CB06 | CON-ARBITRAJE-ID | PARTE_DE | TEC-TRAMA-CAN | A | [F51·s24] | campo de arbitraje de 12 o 32 bits |
| E14-CB07 | TEC-TRAMA-CAN | DEPENDE_DE | CON-DLC | A | [F51·s27] | sin DLC válido no hay campo de datos |
| E14-CB08 | TEC-TRAMA-CAN | USA | TEC-CRC-ACK-EOF | A | [F51·s29] [F51·s30] [F51·s31] | integridad y cierre de la trama |
| E14-CB09 | CON-TRAMA-ESTANDAR | ES_UN | TEC-TRAMA-CAN | A | [F51·s23] | 11 bits de ID más RTR |
| E14-CB10 | CON-TRAMA-EXTENDIDA | ES_UN | TEC-TRAMA-CAN | A | [F51·s24] | 29 bits con SRR e IDE |
| E14-CB11 | CON-TRAMA-EXTENDIDA | REQUIERE | CON-J1939-21 | B | [F51·s34] | la matriz usa 29 bits y J1939-21 |
| E14-CB12 | CON-CUATRO-TRAMAS | PARTE_DE | TEC-TRAMA-CAN | A | [F51·s20] | datos, remota, error y sobrecarga |
| E14-CB13 | CON-BUS-TRONCAL | HABILITA | TEC-CAN | A | [F51·s09] [F51·s11] | troncal con derivaciones frente a otras topologías |
| E14-CB14 | DAT-ARNES-SEDAN | EVIDENCIA | CON-BUS-TRONCAL | B | [F51·s08] | el cableado uno-a-uno es el problema que el bus resuelve |
| E14-CB15 | PROC-CONVERSION-NUMERICA | HABILITA | PROC-IDR-EXTENDIDO | B | [F51·s19] [F53·p13] | agrupar de 4 bits es el paso previo al hex |
| E14-CB16 | PROC-IDR-EXTENDIDO | PRODUCE | DAT-IDR-EAF96F5C | A | [F53·T2] | el procedimiento aplicado al ejemplo |
| E14-CB17 | DAT-IDR-EAF96F5C | EVIDENCIA | PROC-IDR-EXTENDIDO | A | [F53·T2] | caso resuelto y verificado bit a bit |
| E14-CB18 | DAT-MATRIZ-VCU-MCU | USA | PROC-FACTOR-OFFSET | A | [F52·Leyenda_ES] [F51·s34] | factor 0,1 / offset −3200 |
| E14-CB19 | DAT-MATRIZ-VCU-MCU | PARTE_DE | CON-TRAMA-EXTENDIDA | A | [F52·Sheet1] [F51·s34] | `0xC07F0A7` es un ID de 29 bits |
| E14-CB20 | DAT-MATRIZ-VCU-MCU | GENERA | DAT-SENAL-TRQREQ | A | [F52·f1] | primera señal de la trama |
| E14-CB21 | DAT-MATRIZ-VCU-MCU | GENERA | DAT-SENAL-SPDREQ | A | [F52·f3] | segunda señal |
| E14-CB22 | DAT-MATRIZ-VCU-MCU | GENERA | DAT-SENAL-MODEREQ | A | [F52·f5] | bitfield de modo |
| E14-CB23 | DAT-MATRIZ-VCU-MCU | GENERA | DAT-SENAL-CANLIFE | A | [F52·f25] | latido de la VCU |
| E14-CB24 | DAT-SENAL-TRQREQ | HABILITA | CMP-MCU | A | [F52·f1] | el par solicitado gobierna al MCU |
| E14-CB25 | DAT-SENAL-MODEREQ | HABILITA | CMP-MCU | A | [F52·f5] | parada, tracción, frenado o inversa |
| E14-CB26 | CMP-VCU | USA | DAT-MATRIZ-VCU-MCU | A | [F52·Sheet1] [F51·s34] | la VCU es la emisora de la trama |
| E14-CB27 | CMP-MCU | USA | DAT-EXPERIMENTO-VCU-MCU | A | [F51·s36] | el MCU responde velocidad y temperatura |
| E14-CB28 | DAT-EXPERIMENTO-VCU-MCU | EVIDENCIA | CON-ARBITRAJE-ID | B | [F51·s36] | dos nodos comparten bus con tramas estándar |
| E14-CB29 | DAT-CAN-MCU-DUAL | EVIDENCIA | CMP-MCU | A | [F51·s05] | CANA interno y CANB externo en el conector |
| E14-CB30 | DAT-CONECTOR-MOTOR | EVIDENCIA | CMP-MOTOR-TRACCION | A | [F51·s05] | resolutor, temperatura y potencia del motor |
| E14-CB31 | INS-ADAPTADOR-USB-CAN | HABILITA | TEC-CANTEST | A | [F54·g1] [F54·m.2.1] | sin adaptador no hay CANTest |
| E14-CB32 | PROC-INSTALACION-CANTEST | REQUIERE | INS-ADAPTADOR-USB-CAN | A | [F54·g9] [F54·g13] | driver y tarjeta antes de abrir el dispositivo |
| E14-CB33 | TEC-CANTEST | USA | TEC-DBC-DECODE | A | [F54·m.5] | la decodificación vive dentro de CANTest |
| E14-CB34 | TEC-DBC-DECODE | REQUIERE | INS-ADAPTADOR-USB-CAN | A | [F54·m.5] | solo `-E-U`/`-2E-U` admiten DBC |
| E14-CB35 | TEC-CANTEST | ABORDA | RIE-VERSION-CANTEST | A | [F54·m.1] [F54·m.6.9] | 2.33 en el instalador, 2.34 en el binario |
| E14-CB36 | RIE-SIN-DBC-MATRIZ | LIMITA | TEC-DBC-DECODE | A | [F52·Sheet1] [F54·m.5] | sin DBC de la matriz no se decodifica `VCU_MCU` |
| E14-CB37 | PRY-CANBUS-SIM | ABORDA | RIE-SIN-DBC-MATRIZ | A | [F51·s34] | el simulador genera el DBC que falta |
| E14-CB38 | PRY-CANBUS-SIM | USA | PROC-FACTOR-OFFSET | A | [F51·s34] | convierte código bruto a valor físico |
| E14-CB39 | PRY-CANBUS-SIM | USA | DAT-MATRIZ-VCU-MCU | A | [F52·Sheet1] | red semilla del simulador |
| E14-CB40 | PRY-CANBUS-SIM | ABORDA | PREG-TRAMAS-AUX | B | [F51·s07] | plantillas de carrocería marcadas como sintéticas |
| E14-CB41 | PRY-CANBUS-SIM | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§21] [F65·§31.2] [F66] | módulo `SimuCANBus` integrado en `hub.html` y servido desde `/SimuCANBus/dist/` |
| E14-CB42 | PRY-CANBUS-SIM | USA | TEC-TRAMA-CAN | A | [F51·s21] | dibuja la trama campo a campo |
| E14-CB43 | INSG-DOS-CULTURAS-TRAMA | ABORDA | DAT-MATRIZ-VCU-MCU | B | [F52·Sheet1] [F51·s36] | dos contratos de trama que no deben confundirse |
| E14-CB44 | INSG-SNA-MAX-CAN | EVIDENCIA | DAT-MATRIZ-VCU-MCU | A | [F52·f1]–[F52·f25] | el inválido es el código de todos-unos |
| E14-CB45 | INSG-SNA-MAX-CAN | ABORDA | PROC-FACTOR-OFFSET | B | [F52·f1] | trampa de conversión y de rango |
| E14-CB46 | CMP-MCU | USA | TEC-CAN | A | [F51·s34] | recibe las órdenes de la VCU |
| E14-CB47 | CMP-VCU | USA | TEC-CAN | A | [F51·s34] | gobierna el bus del tren motriz |
| E14-CB48 | CON-J1939-21 | PARTE_DE | CON-TRAMA-EXTENDIDA | A | [F51·s34] | protocolo de aplicación sobre 29 bits |
| E14-CB49 | CMP-BMS | DEPENDE_DE | TEC-CAN | A | [F35·s10] | sin bus no hay telemetría ni órdenes de carga |
| E14-CB50 | CMP-OBC | USA | TEC-CAN | A | [F35·s10] | el cargador negocia con el BMS por el bus |
| E14-CB51 | PRY-REA | HABILITA | PROC-RE-CANTEST | A | [F66] | REA 7.0 + Ghidra 12.2 ejecutan el análisis estático |
| E14-CB52 | PROC-RE-CANTEST | ABORDA | TEC-CANTEST | A | [F66] | 28 PE en Fase 1 y 14 binarios críticos en Fase 2 |
| E14-CB53 | PROC-RE-CANTEST | PRODUCE | DAT-CANTEST-ARQ-5CAPAS | A | [F66] | 1 194 registros REA confirman las 5 capas y wire formats |
| E14-CB54 | PROC-RE-CANTEST | PRODUCE | DAT-SJA1000-ECC-ALC | A | [F66] | descompilación de `ErrorCodeDisplay.dll` revela 21 códigos + ECC/ALC |
| E14-CB55 | DAT-CANTEST-ARQ-5CAPAS | HABILITA | PRY-CANBUS-SIM | A | [F66] | especificación exacta de `VCI_CAN_OBJ`, `.can`, CANET 13 B y DBC |
| E14-CB56 | PRY-CANBUS-SIM | USA | DAT-SJA1000-ECC-ALC | A | [F66] | decodificador interactivo de registros ECC/ALC y fallas virtuales |
| E14-CB57 | PRY-CANBUS-SIM | USA | TEC-WEB-SERIAL-CAN | A | [F66] | conexión directa a adaptadores USB-CAN/SLCAN desde Chrome/Edge |
| E14-CB58 | TEC-WEB-SERIAL-CAN | HABILITA | INS-ADAPTADOR-USB-CAN | B | [F66] | conecta adaptadores seriales físicos al navegador sin DLLs Win32 |
| E14-CB59 | PROC-IIFE-OFFLINE-GATE | HABILITA | PRY-CANBUS-SIM | A | [F66] | permite abrir `SimuCANBus/dist/index.html` desde `hub.html` en `file://` y `http://` |
| E14-CB60 | PROC-IIFE-OFFLINE-GATE | REQUIERE | PRY-DIDAKTIKOS | A | [F66] | inyecta puerta de sesión (`session-gate.js` / `DidakSession.requireSession`) y sincroniza `simulador_lang` |
| E14-CB61 | INSG-CANTEST-RE-A-WEB | EVIDENCIA | DAT-CANTEST-ARQ-5CAPAS | B | [F66] | los protocolos documentados se ejecutan en React+TS con 11/11 pruebas |
| E14-CB62 | PRY-CANBUS-SIM | ABORDA | TEC-DBC-DECODE | A | [F66] | supera el subconjunto legacy de `FrameAnalyzerDLL` sin exigir `-E-U` |
| E14-CB63 | DAT-VERIFICACION-SEMILLA-CAN | EVIDENCIA | DAT-MATRIZ-VCU-MCU | A | [F52·Sheet1] | 12 señales del modelo idénticas campo a campo al volcado de Sheet1 |
| E14-CB64 | PRY-CANBUS-SIM | USA | DAT-VERIFICACION-SEMILLA-CAN | A | [F52·Sheet1] | la semilla del simulador se audita contra la matriz |

### 2.16 Clúster L2 · Motores y taller (F55–F63)

| ID | Origen | Relación | Destino | Conf. | Fuente | Nota |
|---|---|---|---|---|---|---|
| E14-MT01 | CON-MOTOR-CC-ESCOBILLAS | ES_UN | CMP-MOTOR-TRACCION | A | [F55·s01] | capítulo 2: el CC con escobillas como tipo de tracción |
| E14-MT02 | CON-MOTOR-BLDC | ES_UN | CMP-MOTOR-TRACCION | A | [F56·s02] | el BLDC como tipo de tracción |
| E14-MT03 | PROC-PRUEBA-AISLAMIENTO | USA | CMP-MOTOR-TRACCION | A | [F59·s01] | prueba de aislamiento y devanados del motor |
| E14-MT04 | PROC-PRUEBA-CONTROLADOR | USA | CMP-MCU | A | [F60·s01] | diagnóstico de circuitos del controlador |
| E14-MT05 | PROC-DESMONTAJE-MOTOR | USA | CMP-MOTOR-TRACCION | A | [F61·s01] | desmontaje y montaje mecánico del motor |
| E14-MT06 | CON-REDUCTOR-DIFERENCIAL | PARTE_DE | CON-PROPULSION-MOTOR | A | [F62·s01] | cierra motor → reductor → ruedas |
| E14-MT07 | PRY-DECKS-MOTOR-TALLER | USA | PROC-PATRON-DIDACTICO | A | [F63] | 8 decks compactos con notas en todas las láminas |
| E14-MT08 | PRY-DECKS-MOTOR-TALLER | ABORDA | CMP-MOTOR-TRACCION | A | [F63] | cubre CC, BLDC, asíncrono, PMSM y su taller |
| E14-P01 | PRY-BDD-MARIADB | PARTE_DE | PRY-DIDAKTIKOS | A | [F64·§30] | capa de persistencia relacional unificada |
| E14-P02 | PRY-EVAL-CONCEPTOS | PARTE_DE | PRY-DIDAKTIKOS | A | [F64·§30] | ruta protegida `eval/index.html` |
| E14-P03 | PRY-WIKI-NEV | PARTE_DE | PRY-DIDAKTIKOS | A | [F64·§30] | ruta pública `wiki/index.html` con 12 artículos |
| E14-P04 | TEC-MARIADB-INNODB | HABILITA | PRY-BDD-MARIADB | A | [F64·§30] | motor 12.3.4 en contenedor `simulador_vehiculos_nuevas_energias` |
| E14-P05 | PRY-BDD-MARIADB | USA | CON-RBAC-MULTIROL | A | [F64·§30] | 8 roles, 26 permisos y segregación `CURP`/`RFC` |
| E14-P06 | PRY-BDD-MARIADB | HABILITA | PROC-VERSIONADO-CMS | A | [F64·§30] | versionado de cursos, lecciones y artículos wiki |
| E14-P07 | PROC-VERSIONADO-CMS | HABILITA | PRY-WIKI-NEV | A | [F64·§30] | revisiones con citas `[F#·s##]` y confianza A/B/C |
| E14-P08 | PRY-EVAL-CONCEPTOS | USA | TEC-MULBERRY32 | A | [F64·§30] | semilla de 32 bits para barajar y parametrizar reactivos dinámicos |
| E14-P09 | DAT-BANCO-60-240 | EVIDENCIA | PRY-EVAL-CONCEPTOS | A | [F64·§30] | 60 conceptos, 60 preguntas, 240 opciones con `why` y 10 dinámicas |
| E14-P10 | DAT-BDD-87-TABLAS | EVIDENCIA | PRY-BDD-MARIADB | A | [F64·§30] | 87 tablas, 5 vistas, 304 índices y 1 058 filas verificadas en vivo |
| E14-P11 | PROC-SUBMUESTREO-TELEMETRIA | HABILITA | PRY-BDD-MARIADB | A | [F64·§30] | particionamiento trimestral a 1–2 Hz frente a `dt = 1/120 s` |
| E14-P12 | PROC-SUBMUESTREO-TELEMETRIA | DEPENDE_DE | PROC-DT-FIJO | A | [F64·§30] | el motor físico corre a 120 Hz y la BD persiste muestras controladas |
| E14-P13 | DAT-DIDAKTIKOS-5RANGOS | EVIDENCIA | PRY-DIDAKTIKOS | A | [F64·§30] | 5 rangos oficiales (*Novato→Experto*) y 3 idiomas (`es`/`en`/`zh`) |
| E14-P14 | POL-GPL-HEUL | REGULA | PRY-BDD-MARIADB | A | [F64·§30] | cabecera SPDX en todo `.sql` y bitácora `license_agreements_log` |
| E14-P15 | PROC-TRANSICION-OFFLINE-API | HABILITA | INSG-PERSISTENCIA-HIBRIDA | A | [F64·§30] | une API MariaDB con regeneración de paquetes estáticos `file://` |
| E14-P16 | INSG-PERSISTENCIA-HIBRIDA | ABORDA | PRY-DIDAKTIKOS | B | [F64·§30] | resuelve la transición a servidor sin romper el modo offline |
| E14-P17 | PRY-BDD-MARIADB | BENEFICIA_A | ORG-ITZ | A | [F64·§30] | control de cohortes, boletas, rúbricas y 150 asientos institucionales |
| E14-P18 | PRY-BDD-MARIADB | BENEFICIA_A | ORG-ITP | A | [F64·§30] | gestión de cohorte y evaluación del seminario en sede Puebla |
| E14-Q01 | PRY-API-NODE | PARTE_DE | PRY-DIDAKTIKOS | A | [F65·§31.3] | backend productivo `/api/v1/*` en Node.js 22 cero-dependencias |
| E14-Q02 | PRY-API-NODE | USA | PRY-BDD-MARIADB | A | [F65·§31.3] | cliente nativo MariaDB con timeouts y pool acotado |
| E14-Q03 | PRY-API-NODE | USA | CON-RBAC-MULTIROL | A | [F65·§31.3] | aplica RBAC, cookies `HttpOnly` y CSRF/Origin/Referer |
| E14-Q04 | PROC-EVAL-SERVIDOR | HABILITA | PRY-EVAL-CONCEPTOS | A | [F65·§31.3] | genera, congela y califica exámenes sin filtrar `correctIndex` ni `why` |
| E14-Q05 | PROC-EVAL-SERVIDOR | DEPENDE_DE | PRY-API-NODE | A | [F65·§31.3] | ejecuta `api/lib/eval-bank.mjs` en `node:vm` aislado |
| E14-Q06 | PROC-EVAL-SERVIDOR | USA | PRY-BDD-MARIADB | A | [F65·§31.3] | persiste preguntas congeladas y respuestas en `eval_attempt_answers` |
| E14-Q07 | PROC-HARDENING-SO | HABILITA | PRY-DIDAKTIKOS | A | [F65·§31.1] | protege el host con UFW, Fail2ban, SSH solo llave y `sysctl` |
| E14-Q08 | PROC-HARDENING-WEB-API | HABILITA | PRY-DIDAKTIKOS | A | [F65·§31.2] | aplica CSP `script-src 'self'`, `session-gate.js`, rate limits y bloqueos `403` |
| E14-Q09 | PROC-HARDENING-WEB-API | HABILITA | PRY-CANBUS-SIM | A | [F65·§31.2] | bloquea `/SimuCANBus/src/` y manifiestos exponiendo solo `/dist/` con `session-gate.js` |
| E14-Q10 | PROC-HARDENING-WEB-API | HABILITA | TEC-MARIADB-INNODB | A | [F65·§31.3] | elimina BD `test`, usuarios anónimos y permisos `PUBLIC` |
| E14-Q11 | DAT-PRUEBAS-SEGURIDAD-2026 | EVIDENCIA | PROC-EVAL-SERVIDOR | A | [F65·§31.3] | 18/18 pruebas E2E confirman calificación en servidor y bloqueo previo a `release_at` |
| E14-Q12 | DAT-PRUEBAS-SEGURIDAD-2026 | EVIDENCIA | PROC-HARDENING-WEB-API | A | [F65·§31.3] | 16/16 pruebas API/seguridad + 0 problemas estáticos verificados en vivo |
| E14-Q13 | INSG-SEGURIDAD-CAPAS | ABORDA | PRY-DIDAKTIKOS | B | [F65·§31] | defensa en profundidad SO + Nginx/CSP + API + MariaDB para producción académica |

### 2.17 Motor de tracción: tipos, tendencias y coincidencia (F49)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-M01 | CON-PROPULSION-MOTOR | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F49·s15] | subsistema de tracción |
| E14-M02 | CMP-MOTOR-TRACCION | PARTE_DE | CON-PROPULSION-MOTOR | A | [F49·s15] | fuente de par |
| E14-M03 | CMP-MCU | PARTE_DE | CON-PROPULSION-MOTOR | A | [F49·s15] | controlador del sistema |
| E14-M04 | CMP-CONVERTIDOR-POTENCIA | PARTE_DE | CON-PROPULSION-MOTOR | A | [F49·s16] | acondiciona la energía |
| E14-M05 | CMP-MOTOR-TRACCION | REQUIERE | CON-IP67-MOTOR | A | [F49·s12] | protección polvo/agua |
| E14-M06 | CON-PAR-POTENCIA | PARTE_DE | CON-PROPULSION-MOTOR | A | [F49·s13] | curvas de operación |
| E14-M07 | DAT-COMPARATIVA-MOTORES | EVIDENCIA | TEC-PMSM | A | [F49·s20] | 95–97 % de eficiencia |
| E14-M08 | DAT-COMPARATIVA-MOTORES | EVIDENCIA | TEC-ASINCRONO | A | [F49·s20] | 94–95 % y relación 1:5 |
| E14-M09 | DAT-COMPARATIVA-MOTORES | EVIDENCIA | TEC-SRM | A | [F49·s20] | >15 000 rpm |
| E14-M10 | DAT-NIVELES-POTENCIA-MOTOR | EVIDENCIA | CON-POTENCIA-NOMINAL-MOTOR | A | [F49·s41] | catálogo 1–200 kW |
| E14-M11 | DAT-NIVELES-VOLTAJE-MOTOR | EVIDENCIA | CON-VOLTAJE | A | [F49·s43] | 36–600 V |
| E14-M12 | HIT-MOTOR-ELECTRICO | ANTECEDE_A | CMP-MOTOR-TRACCION | A | [F49·s03] | 1821→1888 precede al motor de tracción |
| E14-M13 | TEC-HUB-MOTOR | ES_UN | CMP-MOTOR-TRACCION | A | [F49·s23] | variante en rueda |
| E14-M14 | TEC-HUB-MOTOR | HABILITA | CON-PROPULSION-MOTOR | B | [F49·s23] | propulsión distribuida |
| E14-M15 | TEC-TODO-EN-UNO | PARTE_DE | CON-ARQUITECTURA-BEV | A | [F49·s30] | integración 3/4/6/7 en uno |
| E14-M16 | TEC-TODO-EN-UNO | USA | CMP-MOTOR-TRACCION | A | [F49·s32] | EM dentro del conjunto |
| E14-M17 | PROC-MATCHING-MOTOR | REQUIERE | CON-POTENCIA-NOMINAL-MOTOR | A | [F49·s48] | dimensiona la potencia |
| E14-M18 | CON-POTENCIA-NOMINAL-MOTOR | PARTE_DE | CON-POTENCIA | A | [F49·s41] | caso nominal |
| E14-M19 | INSG-MOTOR-VENTAJA | ABORDA | CON-PROPULSION-MOTOR | B | [F49·s04] [F49·s07] | ventaja frente a la combustión |
| E14-M20 | INSG-F49-COMPLETA | ABORDA | RIE-TRUNCAMIENTO-F43 | A | [F49·s01] | original completo |
| E14-N01 | PRY-DECK-MOTOR-1B | USA | PROC-PATRON-DIDACTICO | A | [F50·s01] | 35 láminas bajo estándar didáctico |
| E14-N02 | PRY-DECK-MOTOR-1B | ABORDA | CON-PROPULSION-MOTOR | A | [F50·s15] | cubre motor, convertidor, controlador, sensores y batería |
| E14-N03 | PRY-DECK-MOTOR-1B | ABORDA | RIE-TRUNCAMIENTO-F43 | A | [F50·s01] | el original completo F49 cierra el recorte |
| E14-N04 | PRY-DECK-MOTOR-1B | EVIDENCIA | INSG-MOTOR-VENTAJA | B | [F50·s06] | la historia y las ventajas se enseñan con datos |

### 2.18 Clúster L3 · Eje integrado (F67)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-EJ01 | CMP-MOTOR-TRACCION | PARTE_DE | CON-EJE-INTEGRADO | A | [F67·s05] | el motor deja de ser un bloque suelto |
| E14-EJ02 | CMP-REDUCTOR | PARTE_DE | CON-EJE-INTEGRADO | A | [F67·s05] | reductor planetario de una relación |
| E14-EJ03 | CMP-DIFERENCIAL | PARTE_DE | CON-EJE-INTEGRADO | A | [F67·s11] | reparto de par entre ruedas |
| E14-EJ04 | CMP-INVERSOR | PARTE_DE | CON-EJE-INTEGRADO | A | [F67·s13] | controlador integrado en la carcasa |
| E14-EJ05 | CMP-CARCASA-EJE | PARTE_DE | CON-EJE-INTEGRADO | A | [F67·s16] | soporte estructural y protección |
| E14-EJ06 | TEC-INTEGRACION-3EN1 | HABILITA | CON-EJE-INTEGRADO | A | [F67·s18] | primer nivel de integración |
| E14-EJ07 | TEC-INTEGRACION-3EN1 | PRODUCE | DAT-EJE-95 | B | [F67·s06] | ruta corta de potencia |
| E14-EJ08 | DAT-EJE-95 | EVIDENCIA | CON-EJE-INTEGRADO | A | [F67·s06] | eficiencia global superior al 95 % |
| E14-EJ09 | DAT-EJE-NVH | EVIDENCIA | CON-EJE-INTEGRADO | A | [F67·s20] | menos fuentes de vibración |
| E14-EJ10 | CON-EJE-800V | DEPENDE_DE | CON-EJE-INTEGRADO | A | [F67·s25] | el eje debe soportar la plataforma |
| E14-EJ11 | CON-EJE-800V | DEPENDE_DE | CON-ALTA-TENSION | A | [F67·s25] | 800 V exige aislamiento y SiC |
| E14-EJ12 | DAT-EJE-CASOS | EVIDENCIA | CON-EJE-INTEGRADO | A | [F67·s22] | Tesla, BYD y Hande Axle en producción |

### 2.19 Clúster N · Documentación técnica y biblioteca (F67–F68)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-DC01 | INS-MANUAL-M7 | EVIDENCIA | DAT-M7-SECCIONES | A | [F68] | 278 PDF organizados en 5 secciones |
| E14-DC02 | INS-MANUAL-M7 | ABORDA | CMP-CAJA-FUSIBLES | A | [F68] | 28 documentos de cajas y distribución |
| E14-DC03 | INS-MANUAL-M7 | ABORDA | PROC-DESENERGIZACION | A | [F68] | el circuito de AT y sus fusibles ubican el corte |
| E14-DC04 | DAT-M7-BUSES | EVIDENCIA | TEC-CAN | A | [F68] | seis buses reales en un vehículo de producción |
| E14-DC05 | DAT-M7-CADENA-AT | EVIDENCIA | CON-ALTA-TENSION | A | [F68] | BMS, PDU, GCU, control 2-en-1 y HVIL |
| E14-DC06 | CMP-CAJA-FUSIBLES | HABILITA | PROC-DESENERGIZACION | A | [F68] | sin ubicar el fusible no se corta con seguridad |
| E14-DC07 | PROC-LECTURA-DIAGRAMAS | HABILITA | INS-MANUAL-M7 | A | [F68] | sin método de lectura el manual es ilegible |
| E14-DC08 | INS-PROMPTS | HABILITA | PROC-PATRON-DIDACTICO | A | [F42·§34] | los prompts formalizan el método |
| E14-DC09 | INS-BIBLIOTECA-CHINO | HABILITA | PROC-TRADUCCION-LIBROS | A | [F42·§34] | los cuatro tomos son la materia prima |
| E14-DC10 | PROC-TRADUCCION-LIBROS | PRODUCE | DAT-IMAGENES-CARACTERIZADAS | B | [F42·§34] | figuras restauradas y caracterizadas |
| E14-DC11 | DAT-IMAGENES-CARACTERIZADAS | EVIDENCIA | PROC-PATRON-DIDACTICO | A | [F42·§34] | 908 imágenes listas por lámina |
| E14-DC12 | DAT-FOTOS-CURSO | EVIDENCIA | PRY-MANUAL-NEV | A | [F42·§34] | fotos de campo del manual |
| E14-DC13 | PRY-MANUAL-NEV | USA | PROC-TRADUCCION-LIBROS | A | [F42·§34] | el manual reutiliza el corpus traducido |
| E14-DC14 | PRY-MANUAL-NEV | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§34] | material de consulta de la plataforma |
| E14-DC15 | DAT-ESTILOS-GLOBALES | HABILITA | PRY-DIDAKTIKOS | A | [F42·§34] | un solo sistema visual para sitio y simulador |
| E14-DC16 | PREG-M7-DIGITALIZACION | ABORDA | INS-MANUAL-M7 | C | [F42·§34] | propuesta de indexar el manual en la BD |

### 2.20 Clúster N2 · Traducción editorial y figuras generadas (F69–F70)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-TR01 | DAT-ESCANEO-BITONAL | EVIDENCIA | PROC-OCR-VISION | A | [F69·§35.1] | sin capa de texto utilizable, el OCR es por visión |
| E14-TR02 | PROC-OCR-VISION | HABILITA | PROC-TRADUCCION-LIBROS | A | [F69·§35.5] | no hay traducción sin transcripción previa |
| E14-TR03 | CON-ESTILO-X-TABLAS | PARTE_DE | PROC-TRADUCCION-LIBROS | A | [F70·§35.3] | las tablas se reconstruyen con VNE |
| E14-TR04 | PROC-FIGURA-GENERADA | PARTE_DE | PROC-TRADUCCION-LIBROS | A | [F69·§35.3] [F42·§67] | la figura final se genera; la restauración es solo la primera pasada |
| E14-TR05 | PROC-FIGURA-GENERADA | REQUIERE | INS-GATE-FIGURAS | A | [F70·§35.3] | sin gate no se entrega una figura |
| E14-TR06 | INS-PITCH-TRAMA | EVIDENCIA | DAT-ESCANEO-BITONAL | A | [F69·§35.1] [F42·§67] | 8,8 px de trama explican por qué la restauración sola no basta |
| E14-TR07 | INS-SKILLS-EM | HABILITA | PROC-FIGURA-GENERADA | A | [F70·§35.6] | la skill fija el procedimiento y el gate |
| E14-TR08 | INS-SKILLS-EM | HABILITA | PROC-TRADUCCION-LIBROS | A | [F70·§35.6] | orquesta las fases 0–6 del pipeline |
| E14-TR09 | DAT-PROMPT-ANTIGRAVITY | HABILITA | PROC-TRADUCCION-LIBROS | A | [F70·§35.7] | permite ejecutar el pipeline fuera de este entorno |
| E14-TR10 | PROC-RESTAURACION-FIGURAS | PARTE_DE | PROC-TRADUCCION-LIBROS | A | [F42·§67] | primera pasada de la figura antes de generar |
| E14-TR11 | PROC-RESTAURACION-FIGURAS | REQUIERE | INS-GATE-FIGURAS | A | [F42·§67] | sin gate no se acepta como figura final |
| E14-TR12 | PROC-RESTAURACION-FIGURAS | USA | INS-PITCH-TRAMA | A | [F42·§67] | el sigma del descreen sale del periodo medido |
| E14-TR13 | PROC-RESTAURACION-FIGURAS | ANTECEDE_A | PROC-FIGURA-GENERADA | A | [F42·§67] | si falla el gate se describe y se genera |
| E14-TR14 | PROC-RESTAURACION-FIGURAS | PRODUCE | DAT-RESTAURACION-MUESTRA | A | [F42·§67] | la muestra se restauró con esta cadena |
| E14-TR15 | DAT-RESTAURACION-MUESTRA | EVIDENCIA | PROC-RESTAURACION-FIGURAS | A | [F42·§67] | 12/12 a ≥2000 px y medios tonos recuperados |
| E14-TR16 | PROC-RESTAURACION-FIGURAS | DEPENDE_DE | DAT-ENTORNO-RESTAURACION | A | [F42·§67] | OpenCV solo en Python 3.13 |
| E14-TR17 | DAT-LIMITE-VISION | LIMITA | PROC-RESTAURACION-FIGURAS | A | [F42·§67] | sin visión no hay verificación visual de la restauración |
| E14-TR18 | DAT-ENTORNO-RESTAURACION | LIMITA | PROC-FIGURA-GENERADA | A | [F42·§67] | sin texto→imagen, la figura que falla el gate queda pendiente |

### 2.21 Clúster O · Gestión del vehículo y electrónica de potencia (F71–F79)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-R01 | CON-EMS | PARTE_DE | CON-CADENA-ENERGIA | A | [F73·s08] | el EMS gobierna el reparto en la cadena |
| E14-R02 | CON-MODO-EV | PARTE_DE | CON-EMS | A | [F73·s13] | uno de los modos que decide el EMS |
| E14-R03 | CON-EMS | REQUIERE | CMP-VCU | A | [F73·s09] | la VCU ejecuta la estrategia |
| E14-R04 | CON-EMS | REQUIERE | CMP-BMS | A | [F73·s09] | el BMS informa SOC y límites |
| E14-R05 | CMP-VCU | USA | DAT-VCU-50MS | A | [F72·s30] | ciclo de cálculo de 50 ms |
| E14-R06 | CON-ARQUITECTURA-DOMINIO | REQUIERE | CMP-VCU | B | [F72·s26] | el dominio integra VCU, MCU y BMS |
| E14-R07 | CON-CONTACTOR-AT | PARTE_DE | CMP-PDU | A | [F75·s13] | K1, K2 y K3 viven en la PDU |
| E14-R08 | CON-FUSIBLE-AT | PARTE_DE | CMP-PDU | A | [F74·s19] | el fusible protege el circuito de la PDU |
| E14-R09 | TEC-SECUENCIA-PRECARGA | PARTE_DE | CMP-PDU | A | [F74·s15] | secuencia ejecutada por el BMS sobre la PDU |
| E14-R10 | TEC-DIAGNOSTICO-V1V3 | USA | CMP-PDU | B | [F74·s22] | las curvas se miden en el circuito de la PDU |
| E14-R11 | CON-FUSIBLE-AT | USA | DAT-FUSIBLE-AT-20KA | A | [F75·s17] | ruptura superior a 20 kA |
| E14-R12 | CMP-OBC | USA | DAT-OBC-94 | A | [F76·s12] | eficiencia de 94–96 % |
| E14-R13 | CON-ESTACION-CARGA | REQUIERE | DAT-GBT-27930 | A | [F77·s18] | el diálogo se hace con GB/T 27930 |
| E14-R14 | CON-ESTACION-CARGA | PRODUCE | DAT-CARGA-120KW | B | [F77·s05] | 30 min al 80 % con 120 kW |
| E14-R15 | CON-CARGA-RAPIDA | DEPENDE_DE | CON-ESTACION-CARGA | A | [F77·s04] | sin estación no hay carga rápida |
| E14-R16 | CON-RED-12V | REQUIERE | CON-CCDC | A | [F78·s16] | el CC/CC es la fuente principal en marcha |
| E14-R17 | CON-CCDC | PARTE_DE | CON-ENERGIA | B | [F78·s05] | eslabón de conversión de la energía |
| E14-R18 | PROC-DIAGNOSTICO-TRACCION | ABORDA | FAL-DEVANADO-MOTOR | A | [F71·s13] | devanado como primera sospecha |
| E14-R19 | PROC-DIAGNOSTICO-TRACCION | ABORDA | FAL-IGBT-MCU | A | [F71·s23] | caso resuelto de IGBT |
| E14-R20 | FAL-DEVANADO-MOTOR | LIMITA | CMP-MOTOR-TRACCION | A | [F71·s13] | pérdida de par y desequilibrio |
| E14-R21 | FAL-IGBT-MCU | LIMITA | CMP-MCU | A | [F71·s14] | el vehículo no arranca |
| E14-R22 | FAL-REDUCTOR | LIMITA | CMP-REDUCTOR | A | [F71·s15] | ruido periódico y pérdida de eficiencia |
| E14-R23 | FAL-ENFRIAMIENTO | LIMITA | CMP-MCU | B | [F71·s16] | la temperatura obliga a derivar potencia |
| E14-R24 | FAL-RODAMIENTO-MOTOR | LIMITA | CMP-MOTOR-TRACCION | A | [F71·s13] | ruido que crece con la velocidad |
| E14-R25 | PRY-DECK-BLOQUE-NUEVO | ABORDA | CON-EMS | A | [F79·s01] | didáctica 13b |
| E14-R26 | PRY-DECK-BLOQUE-NUEVO | ABORDA | CMP-PDU | A | [F79·s01] | didáctica 14b |
| E14-R27 | PRY-DECK-BLOQUE-NUEVO | ABORDA | CON-ESTACION-CARGA | A | [F79·s01] | didáctica 17b |
| E14-R28 | PRY-DECK-BLOQUE-NUEVO | ABORDA | PROC-DIAGNOSTICO-TRACCION | A | [F79·s01] | didáctica 27b |
| E14-R29 | CON-SEGURIDAD | REQUIERE | CON-CONTACTOR-AT | B | [F75·s21] | sin contactores no hay corte seguro |

### 2.22 Clúster N3 · Corpus visual de las diapositivas

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-S01 | PROC-EXTRACCION-IMAGENES | PRODUCE | INS-CORPUS-IMAGENES | A | [F42·§34.5] | 1 042 imágenes indexadas desde los 40 decks |
| E14-S02 | PROC-CARACTERIZACION-VISUAL | REQUIERE | INS-CORPUS-IMAGENES | A | [F42·§34.5] | las hojas de contacto se arman con el corpus |
| E14-S03 | INS-CORPUS-IMAGENES | HABILITA | PRY-DECK-BLOQUE-NUEVO | A | [F42·§34.5] | las didácticas nuevas usan estas imágenes |
| E14-S04 | INS-CORPUS-IMAGENES | HABILITA | PRY-DECKS-MOTOR-TALLER | A | [F42·§34.5] | los decks de motor y taller ya tienen figuras |
| E14-S05 | DAT-CORPUS-IMAGENES | PARTE_DE | INS-CORPUS-IMAGENES | A | [F42·§34.5] | cifras de cobertura y caracterización |
| E14-S06 | PRY-DECK-BLOQUE-NUEVO | USA | INS-CORPUS-IMAGENES | B | [F42·§34.5] | búsqueda por tema, concepto y candidatas |

### 2.23 Clúster P · Evaluación y banco de preguntas

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-EV01 | PRY-BANCO-PREGUNTAS | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§38] | material de evaluación de la plataforma |
| E14-EV02 | PRY-BANCO-PREGUNTAS | GENERA | DAT-BANCO-COBERTURA | A | [F42·§38] | cobertura declarada por deck |
| E14-EV03 | PRY-BANCO-PREGUNTAS | GENERA | DAT-BANCO-IMAGENES | A | [F42·§38] | 123 ítems con figura |
| E14-EV04 | PRY-BANCO-PREGUNTAS | USA | INS-PLANTILLAS-DINAMICAS | A | [F42·§38] | 12 plantillas por semilla |
| E14-EV05 | CON-POLARIDAD-REACTIVO | HABILITA | PRY-BANCO-PREGUNTAS | A | [F42·§38] | evita responder por reconocimiento |
| E14-EV06 | DAT-BLUEPRINT-BANCO | EVIDENCIA | PRY-BANCO-PREGUNTAS | A | [F42·§38] | distribución cognitiva documentada |
| E14-EV07 | PROC-VALIDACION-BANCO | EVIDENCIA | PRY-BANCO-PREGUNTAS | A | [F42·§38] | 0 errores comprobados |
| E14-EV08 | INS-MEDIA-PREGUNTAS | PARTE_DE | PRY-BANCO-PREGUNTAS | A | [F42·§38] | figuras normalizadas y deduplicadas |
| E14-EV09 | DAT-IMAGENES-CARACTERIZADAS | EVIDENCIA | DAT-BANCO-IMAGENES | A | [F42·§38] | el corpus visual alimenta el banco |
| E14-EV10 | PREG-PILOTO-PSI | ABORDA | PRY-BANCO-PREGUNTAS | C | [F42·§38] | falta medición con estudiantes |
| E14-EV11 | PRY-BANCO-PREGUNTAS | DEPENDE_DE | PROC-PATRON-DIDACTICO | B | [F42·§38] | comparte el criterio de densidad por lámina |

### 2.24 Equipos e instrumentos de taller (F80)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-EQ01 | DAT-EQUIPOS-TALLER | EVIDENCIA | PRY-CURSO-AT | A | [F80] | cierra el inventario de taller del curso |
| E14-EQ02 | CMP-MEDIDOR-AISLAMIENTO | HABILITA | PROC-MEDICION-AISLAMIENTO | A | [F80] | sin el equipo no se comprueba el aislamiento |
| E14-EQ03 | CMP-ESCANER-BATERIA | HABILITA | PROC-MANT-3NIVELES | B | [F80] | lectura del BMS en taller |
| E14-EQ04 | CMP-ECUALIZADOR-CELDAS | HABILITA | PROC-ECUALIZACION-ACTIVA | A | [F80] | iguala celdas con varios canales |
| E14-EQ05 | PROC-SELECCION-EQUIPOS | REQUIERE | DAT-EQUIPOS-TALLER | A | [F80] | la decisión de compra parte del inventario |
| E14-EQ06 | CMP-ESCANER-BATERIA | REQUIERE | TEC-CAN | A | [F80] | el escáner dialoga por el bus del vehículo |
### 2.23 Clúster Q · Diagnóstico, fallas y equipamiento de taller

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-T01 | PROC-METODO-DIAGNOSTICO | REQUIERE | INS-EQUIPO-TALLER | A | [F82·s07] | sin equipo no hay medición |
| E14-T02 | PROC-METODO-DIAGNOSTICO | REQUIERE | CON-DIAGRAMA-ELECTRICO | A | [F83·s08] | el diagrama acota el circuito antes de medir |
| E14-T03 | PROC-LECTURA-DIAGRAMA | PARTE_DE | CON-DIAGRAMA-ELECTRICO | A | [F83·s26] | las tres técnicas aplican el concepto |
| E14-T04 | PROC-METODO-DIAGNOSTICO | ABORDA | FAL-BATERIA-TENSION | A | [F84·s14] | caso de desequilibrio |
| E14-T05 | PROC-METODO-DIAGNOSTICO | ABORDA | FAL-BMS-COMUNICACION | A | [F85·s07] | caso de bus |
| E14-T06 | PROC-METODO-DIAGNOSTICO | ABORDA | FAL-RESOLVER | A | [F86·s19] | caso de señal |
| E14-T07 | FAL-ALARMA-TERMICA | LIMITA | CMP-BMS | A | [F84·s18] | la alarma obliga a derivar potencia |
| E14-T08 | FAL-HVIL-ABIERTO | LIMITA | CON-SEGURIDAD | A | [F84·s20] | impide la energización |
| E14-T09 | FAL-PERDIDA-CAPACIDAD | LIMITA | CMP-BATERIA-POTENCIA | B | [F85·s16] | menos energía disponible |
| E14-T10 | FAL-CONTACTOR-PEGADO | LIMITA | CMP-PDU | A | [F87·s11] | deja AT después de apagar |
| E14-T11 | FAL-CARGA-LENTA | LIMITA | CON-CARGA-RAPIDA | A | [F87·s17] | la carga se limita por temperatura o protocolo |
| E14-T12 | TEC-TERMOGRAFIA | HABILITA | PROC-METODO-DIAGNOSTICO | B | [F87·s22] | localiza el punto caliente sin desmontar |
| E14-T13 | INS-EQUIPO-TALLER | PARTE_DE | INS-CORPUS-IMAGENES | B | [F80·s10] | las figuras de equipos salen del corpus |
| E14-T14 | PRY-BANCO-PREGUNTAS | PARTE_DE | PRY-DIDAKTIKOS | B | [F42·§38] | banco servido por el simulador |

### 2.25 Clúster Q · Diagnóstico y fallas (F90)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-DG01 | PRY-BASE-FALLAS | PARTE_DE | PRY-DIDAKTIKOS | A | [F90] | módulo de diagnóstico del simulador |
| E14-DG02 | PRY-BASE-FALLAS | GENERA | DAT-FALLAS-114 | A | [F90] | catálogo por sistema |
| E14-DG03 | DAT-AMEF-ESCALA | HABILITA | PRY-BASE-FALLAS | A | [F90] | prioriza por S, O, D y AP |
| E14-DG04 | PRY-BASE-FALLAS | GENERA | INS-ARBOL-DIAGNOSTICO | A | [F90] | 7 árboles de decisión |
| E14-DG05 | INS-ARBOL-DIAGNOSTICO | HABILITA | PRY-DIDAKTIKOS | A | [F90] | flujo de preguntas del sistema experto |
| E14-DG06 | DAT-FALLAS-VACIOS | ABORDA | PRY-BASE-FALLAS | C | [F90] | deuda declarada: DTC y frecuencias |
| E14-DG07 | DAT-FALLAS-114 | EVIDENCIA | PROC-DESENERGIZACION | A | [F90] | las fallas de AT exigen corte y verificación |

### 2.24 Clúster R · Arquitecturas híbridas, chasis, industria y manual M7

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-U01 | TEC-EXTENSOR-AUTONOMIA | PARTE_DE | CON-EREV | A | [F92·s13] | el extensor es el corazón del EREV |
| E14-U02 | CON-PHEV | USA | CMP-MOTOR-TRACCION | B | [F91·s06] | combina combustión y eléctrico |
| E14-U03 | CON-XBYWIRE | REQUIERE | CON-FRENADO-EVOLUCION | A | [F95·s05] | el freno es el primer actuador by-wire |
| E14-U04 | CON-CHASIS-SW | PARTE_DE | CON-XBYWIRE | A | [F95·s13] | chasis por software |
| E14-U05 | DAT-CHASIS-MERCADO | EVIDENCIA | CON-XBYWIRE | A | [F95·s11] | 46 600 → 117 100 M |
| E14-U06 | DAT-FSAE-2026 | REGULA | CON-XBYWIRE | B | [F97·s11] | requisitos de autónomos |
| E14-U07 | DAT-CAMION-25T | EVIDENCIA | CMP-BATERIA-POTENCIA | B | [F94·s10] | LFP 380 kWh |
| E14-U08 | CON-PLANTAS-MX | PRODUCE | CMP-MOTOR-TRACCION | B | [F98·s03] | ensamblan vehículos con motor de tracción |
| E14-U09 | DAT-NORMA-44510 | REGULA | CON-SEGURIDAD | A | [F93·s06] | seguridad de reparación |
| E14-U10 | INS-MANUAL-M7-TRADUCIDO | EVIDENCIA | CMP-PDU | A | [F103] | documenta la PDU del M7 |
| E14-U11 | DAT-M7-BUSES-6 | EVIDENCIA | INS-MANUAL-M7-TRADUCIDO | A | [F103] | los buses están en el manual |

### 2.25 Clúster N3 · Etiquetado del corpus

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-V01 | PROC-ETIQUETADO-CORPUS | PRODUCE | DAT-CORPUS-ETIQUETAS | A | [F42·§34.6] | 1 098 imágenes etiquetadas |
| E14-V02 | PROC-ETIQUETADO-CORPUS | REQUIERE | INS-CORPUS-IMAGENES | A | [F42·§34.6] | etiqueta sobre el corpus |
| E14-V03 | DAT-CORPUS-ETIQUETAS | PARTE_DE | INS-CORPUS-IMAGENES | A | [F42·§34.6] | etiquetas por imagen |

### 2.26 Clúster R · Plataforma Didaktikos v2.6–v2.9 y Gobernanza

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-PLAT01 | INS-BDD-MARIADB-112 | HABILITA | PRY-DIDAKTIKOS | A | [§49] | Persistencia unificada de 112 tablas |
| E14-PLAT02 | MOD-EVAL-V2-SERVIDOR | USA | INS-BDD-MARIADB-112 | A | [§49] | Banco v2/v3 y calificación server-side |
| E14-PLAT03 | MOD-PROFESOR-QR | USA | INS-BDD-MARIADB-112 | A | [§49] | Grupos, universidades e invitaciones QR |
| E14-PLAT04 | MOD-PROFESOR-QR | USA | MOD-EVAL-V2-SERVIDOR | A | [§49] | Consulta de intentos y calificación docente |
| E14-PLAT05 | MOD-PILOTO-PSI | EVIDENCIA | MOD-EVAL-V2-SERVIDOR | A | [§49] | 5 formas balanceadas A–E |
| E14-PLAT06 | MOD-SISTEMA-DIAG-AMEF | USA | INS-BDD-MARIADB-112 | A | [§49] | 12 tablas + 2 vistas AMEF (114 fallas) |
| E14-PLAT07 | MOD-ESCANER-OBD | USA | MOD-SISTEMA-DIAG-AMEF | A | [§49] | Acoplamiento determinista falla→PIDs→DTC |
| E14-PLAT08 | MOD-OSCILOSCOPIO-4CH | DEPENDE_DE | MOD-ESCANER-OBD | A | [§49] | Comparte `SimState` y Modo Examen opaco |
| E14-PLAT09 | MOD-OSCILOSCOPIO-4CH | ABORDA | TEC-CAN | A | [§49] | Terminación 60 Ω y reflexión abierta 120 Ω |
| E14-PLAT10 | MOD-BEV-WIRING-V2 | PARTE_DE | PRY-DIDAKTIKOS | A | [§49] | Escena panorámica 16:9 con 16 sprites RGBA |
| E14-PLAT11 | MOD-WIKI-V3 | PARTE_DE | PRY-DIDAKTIKOS | A | [§47] | 29 artículos, 90 imágenes y 22 animaciones |
| E14-PLAT12 | MOD-WIKI-V3 | USA | INS-BDD-MARIADB-112 | A | [§47] | Migración `12_migracion_wiki_v3.sql` (v3.1.0) |
| E14-PLAT13 | MOD-TOUR-SPOTLIGHT | HABILITA | PRY-DIDAKTIKOS | A | [§49] | Delegación `[data-tour-launch]` y `tour-i18n.js` |
| E14-PLAT14 | PROC-OFUSCACION-CLIENTE | BENEFICIA_A | PRY-DIDAKTIKOS | A | [§48] | Publica `/var/www/didaktikos-prod` CSP-safe |
| E14-PLAT15 | DOC-LOGICA-NEGOCIO | EVIDENCIA | PRY-DIDAKTIKOS | A | [§49] | Reglas de negocio, RBAC, API y simuladores |
| E14-PLAT16 | DOC-FALLAS-SOLUCIONES | EVIDENCIA | PROC-OFUSCACION-CLIENTE | A | [§48] | Incidencias `FS-001..FS-058` y soluciones |
| E14-PLAT17 | REG-GOBERNANZA-4ARCHIVOS | REGULA | DOC-LOGICA-NEGOCIO | A | [§49] | Actualización obligatoria tras cada prompt |
| E14-PLAT18 | REG-GOBERNANZA-4ARCHIVOS | REGULA | DOC-FALLAS-SOLUCIONES | A | [§49] | Sincronización doble de los 4 archivos núcleo |


### 2.27 Clúster S · Pipeline de imágenes Didaktikos y biblioteca de skills en 3 capas

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-SK01 | PROC-FONDO-BLANCO-ISNET | PRODUCE | INS-IMAGENES-CARACTERIZADAS | A | [F42·§50] | 188 fotos base sobre `#FFFFFF` sin errores (`FS-026`) |
| E14-SK02 | PROC-FONDO-BLANCO-ISNET | REQUIERE | INS-CORPUS-IMAGENES | A | [F42·§50] | Filtra 188 fotografías y omite 206 diagramas |
| E14-SK03 | INS-CATALOGO-ESTILOS-DDK | PARTE_DE | INS-IMAGENES-CARACTERIZADAS | A | [F42·§50] | 18 subcarpetas curadas × 40 fotos = 720 salidas en `F32_bateria/` |
| E14-SK04 | INS-CATALOGO-ESTILOS-DDK | DEPENDE_DE | PROC-FONDO-BLANCO-ISNET | A | [F42·§50] | Regla `FS-027`: nunca estilizar antes de remover fondo |
| E14-SK05 | INS-SKILLS-3CAPAS | HABILITA | PRY-DIDAKTIKOS | A | [F42·§50] | 16 raíz + 5 Simulador + 3 globales Didaktikos |
| E14-SK06 | PROC-GOBERNANZA-SKILL | PARTE_DE | INS-SKILLS-3CAPAS | A | [F42·§50] | Skill `SKILL/ddktks-conocimiento-acumulado/` |
| E14-SK07 | PROC-GOBERNANZA-SKILL | REGULA | REG-GOBERNANZA-4ARCHIVOS | A | [F42·§50] | Automatiza paridad SHA-256, recálculo `G14` y auditoría |
| E14-SK08 | PROC-GOBERNANZA-SKILL | USA | DOC-FALLAS-SOLUCIONES | A | [F42·§50] | Registra incidencias `FS-001..FS-058` sin mezclar con AMEF JSON |
| E14-OF01 | INS-SKILL-OFUSCATE | PARTE_DE | INS-SKILLS-3CAPAS | A | [F42·§53] | Skill de capa 1 con espejo en capa 2 |
| E14-OF02 | INS-SKILL-OFUSCATE | HABILITA | PROC-OFUSCACION-CLIENTE | A | [F42·§53] | Puerta de registro y cobertura antes de ofuscar/publicar |
| E14-IC01 | INS-SKILL-IMAGE-CLASSIFICATOR | PARTE_DE | INS-SKILLS-3CAPAS | A | [F42·§54] | Skill de capa 1 (raíz) para clasificación y etiquetado rápido de imágenes |
| E14-PS01 | INS-SKILL-PROMPT-SERVIDOR | PARTE_DE | INS-SKILLS-3CAPAS | A | [F42·§68] | Skill de capa 1 (raíz) para redactar y auditar prompts de servidor Didaktikos |
| E14-EM01 | INS-DOMINIO-EM | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§56] | 12 carpetas de contenido movidas a `Electromovilidad/`; plataforma Didaktikos en la raíz |
| E14-EM02 | INS-DOMINIO-EM | REQUIERE | PROC-RECORTE-RUTAS | A | [F42·§57] | Mantener 0 rutas >260 tras el renombrado del dominio |
| E14-IOT01 | INS-BIBLIOTECA-IOT | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§58] | Biblioteca de casos IoT del Curso 02 |

### 2.28 Clúster T · Portal multiárea Didaktikos

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-LM01 | MOD-PORTAL-MULTIAREA | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§51] | Sustituye la landing de un solo tema |
| E14-LM02 | MOD-AREA-ROBOTICA-MOVIL | PARTE_DE | MOD-PORTAL-MULTIAREA | A | [F42·§51] | Área destacada con badge `¡Nuevo módulo!` |
| E14-LM03 | INS-PROPUESTA-TECH-UI | EVIDENCIA | MOD-PORTAL-MULTIAREA | B | [F42·§51] | Aporta estructura; colores y logo traducidos a `--ddk-*` |
| E14-LM04 | RIE-CSP-FUENTES-ESTILOS | LIMITA | MOD-PORTAL-MULTIAREA | A | [F42·§51] | Fase 1 obligatoria antes del rediseño |
| E14-LM05 | DOC-FALLAS-SOLUCIONES | EVIDENCIA | RIE-CSP-FUENTES-ESTILOS | A | [F42·§51] | Registrado como `FS-028..FS-030` |
| E14-LM06 | MIG-13-AREAS-LANDING | HABILITA | MOD-PORTAL-MULTIAREA | A | [F42·§52] | Catálogo `/api/v1/areas` y registro `/api/v1/areas/interest` |
| E14-LM07 | MIG-13-AREAS-LANDING | DEPENDE_DE | INS-BDD-MARIADB-112 | A | [F42·§51] | Aditiva sobre `subject_areas` existente |
| E14-LM08 | DOC-LOGICA-NEGOCIO | REGULA | MOD-PORTAL-MULTIAREA | A | [F42·§52] | `logica.md` §8.5: portal multiárea, autor único y marca registrada |
| E14-LM09 | MOD-HEXAPODO-CNN | PARTE_DE | MOD-AREA-ROBOTICA-MOVIL | A | [F42·§52] | Bundle IIFE `hexapodo/dist/index.html` + 14/14 tests regresión |
| E14-LM10 | MOD-HEXAPODO-CNN | PARTE_DE | PRY-DIDAKTIKOS | A | [F42·§52] | Integrado en `hub.html` (12 simuladores) y Tour Spotlight |
| E14-LM11 | MOD-AREA-IOT-ELEC | PARTE_DE | MOD-PORTAL-MULTIAREA | A | [F42·§52] | Diseño electrónico adaptado a tokens `--ddk-*` |
| E14-LM12 | PKG-DESPLIEGUE-V31 | HABILITA | MOD-PORTAL-MULTIAREA | A | [F42·§52] | Despliegue atómico `v2.9.0 → v3.1.0` en `/var/www/simulador` y `/var/www/didaktikos-prod` |
| E14-LM13 | PKG-DESPLIEGUE-V31 | REGULA | MOD-HEXAPODO-CNN | A | [F42·§52] | Excluye `hexapodo/src/` de `$PUB`, bloquea `13/13` rutas `403` en Nginx, permite `/hexapodo/LICENSE.md` (`FS-037`) y valida `smoke 5/5` (`FS-035`) |
| E14-LM14 | PKG-DESPLIEGUE-V31 | USA | PROC-OFUSCACION-CLIENTE | A | [F42·§52] | Ofusca `33` scripts núcleo + `22` animaciones wiki preservando bundles Vite (`FS-012`) |
| E14-LM15 | PKG-DESPLIEGUE-V31 | HABILITA | MOD-AREA-IOT-ELEC | A | [F42·§59.4] | Despliegue `v3.3.0`: `IoT/lab.html`, `POST /api/v1/iot/compile-verify`, migración `14` y `f42–f51` publicados con `60/60` JS ofuscados (`FS-050`) |
| E14-PLAT19 | INS-PROMPT-LANDING-V2 | HABILITA | MOD-PORTAL-MULTIAREA | A | [F42·§52.5] | Rediseño de la portada por rutas; no cambia BD ni simuladores |
| E14-HX01 | CON-HEXPOD-BI | PARTE_DE | MOD-AREA-ROBOTICA-MOVIL | A | [F42·§55] | Bloque I de la ruta de 12 módulos |
| E14-HX02 | CON-HEXPOD-BII | PARTE_DE | MOD-AREA-ROBOTICA-MOVIL | A | [F42·§55] | Bloque II de la ruta de 12 módulos |
| E14-HX03 | CON-HEXPOD-BIII | PARTE_DE | MOD-AREA-ROBOTICA-MOVIL | A | [F42·§55] | Bloque III de la ruta de 12 módulos |
| E14-HX04 | CON-HEXPOD-BIV | PARTE_DE | MOD-AREA-ROBOTICA-MOVIL | A | [F42·§55] | Bloque IV de la ruta de 12 módulos |
| E14-HX05 | MOD-HEXPOD-M01 | PARTE_DE | CON-HEXPOD-BI | A | [F42·§55] | M01 dentro del bloque I |
| E14-HX06 | MOD-HEXPOD-M02 | PARTE_DE | CON-HEXPOD-BI | A | [F42·§55] | M02 dentro del bloque I |
| E14-HX07 | MOD-HEXPOD-M03 | PARTE_DE | CON-HEXPOD-BI | A | [F42·§55] | M03 dentro del bloque I |
| E14-HX08 | MOD-HEXPOD-M04 | PARTE_DE | CON-HEXPOD-BII | A | [F42·§55] | M04 dentro del bloque II |
| E14-HX09 | MOD-HEXPOD-M05 | PARTE_DE | CON-HEXPOD-BII | A | [F42·§55] | M05 dentro del bloque II |
| E14-HX10 | MOD-HEXPOD-M06 | PARTE_DE | CON-HEXPOD-BII | A | [F42·§55] | M06 dentro del bloque II |
| E14-HX11 | MOD-HEXPOD-M07 | PARTE_DE | CON-HEXPOD-BIII | A | [F42·§55] | M07 dentro del bloque III |
| E14-HX12 | MOD-HEXPOD-M08 | PARTE_DE | CON-HEXPOD-BIII | A | [F42·§55] | M08 dentro del bloque III |
| E14-HX13 | MOD-HEXPOD-M09 | PARTE_DE | CON-HEXPOD-BIII | A | [F42·§55] | M09 dentro del bloque III |
| E14-HX14 | MOD-HEXPOD-M10 | PARTE_DE | CON-HEXPOD-BIV | A | [F42·§55] | M10 dentro del bloque IV |
| E14-HX15 | MOD-HEXPOD-M11 | PARTE_DE | CON-HEXPOD-BIV | A | [F42·§55] | M11 dentro del bloque IV |
| E14-HX16 | MOD-HEXPOD-M12 | PARTE_DE | CON-HEXPOD-BIV | A | [F42·§55] | M12 dentro del bloque IV |

### 2.29 Clúster U · Manual esencial VNE y figuras integradas

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-MAN01 | PROC-MANUAL-FIGURAS | PRODUCE | PRY-MANUAL-NEV | A | [F42·§64] | el pipeline genera el manual completo |
| E14-MAN02 | PROC-MANUAL-FIGURAS | USA | INS-INVENTARIO-FIGURAS | A | [F42·§64] | consume los 188 registros |
| E14-MAN03 | PROC-MANUAL-FIGURAS | USA | INS-IMAGENES-CARACTERIZADAS | A | [F42·§64] | inserta las 188 imágenes base (no las 720 estilizadas) |
| E14-MAN04 | INS-INVENTARIO-FIGURAS | PARTE_DE | PROC-MANUAL-FIGURAS | A | [F42·§64] | insumo del pipeline |
| E14-MAN05 | PROC-MANUAL-FIGURAS | DEPENDE_DE | PROC-EXTRACCION-MAZOS | A | [F42·§64] | el corpus de 225 KB alimenta el contenido |
| E14-MAN06 | PROC-EXTRACCION-MAZOS | HABILITA | PROC-MANUAL-FIGURAS | B | [F42·§64] | sin la extracción no hay texto para redactar |
| E14-MAN07 | PROC-MANUAL-FIGURAS | USA | INS-ESTILO-DIDAKTIKOS-DOCX | A | [F42·§64] | identidad visual del manual |
| E14-MAN08 | PROC-MANUAL-FIGURAS | PRODUCE | DAT-MANUAL-188-FIGURAS | A | [F42·§64] | resultado verificado |
| E14-MAN09 | DAT-MANUAL-188-FIGURAS | EVIDENCIA | PRY-MANUAL-NEV | A | [F42·§64] | 188 figuras y 131 páginas |
| E14-MAN10 | PROC-VALIDACION-MANUAL | PARTE_DE | PROC-MANUAL-FIGURAS | A | [F42·§64] | control de cierre |
| E14-MAN11 | PROC-VALIDACION-MANUAL | ABORDA | PREG-MANUAL-PIES | B | [F42·§64] | pendiente de verificación visual |
| E14-MAN12 | PRY-MANUAL-NEV | USA | INS-ESTILO-DIDAKTIKOS-DOCX | A | [F42·§64] | el manual usa la identidad Didaktikos |


### 2.30 Clúster V · Skill `ddktks-wiki-creator` y fusión CENDET

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-WIK1 | INS-SKILL-WIKI-CREATOR | GENERA | PRY-CENDET-FUSION | A | [F42·§65] | la skill produjo la fusión CENDET |
| E14-WIK2 | PRY-CENDET-FUSION | ABORDA | DAT-CENDET-CORPUS | A | [F42·§65] | fusiona 346 resúmenes en 4 archivos |
| E14-WIK3 | INS-SKILL-WIKI-CREATOR | PARTE_DE | INS-SKILLS-3CAPAS | A | [F42·§50] | skill de la capa raíz |

### 2.31 Clúster CENDET, consolidación y política (v2.42–v2.43)

| ID | Origen | Relación | Destino | Conf. | Evidencia | Nota |
|---|---|---|---|---|---|---|
| E14-CEN01 | CON-HEXAPODO-FTC | ABORDA | CON-HEXAPODO-ROBOT | A | [F117·s3] | la tesis trata del hexápodo |
| E14-CEN02 | CON-HEXAPODO-FTC | USA | TEC-CPG | A | [F117·s3] | el CPG genera la locomoción |
| E14-CEN03 | CON-HEXAPODO-FTC | USA | TEC-AGENTES | A | [F117·s3] | agentes para el control tolerante |
| E14-CEN04 | TEC-CPG | USA | TEC-CNN | B | [F117·s3] | CNN como sustrato del CPG |
| E14-CEN05 | CON-HEXAPODO-FTC | REQUIERE | PROC-FDI | A | [F117·s3] | detectar la falla antes de tolerarla |
| E14-CEN06 | PROC-FDI | EVIDENCIA | DAT-CENDET-CORPUS | A | [F117·s3] | corpus de diagnóstico y tolerancia |
| E14-CEN07 | TEC-GA-MARCHAS | HABILITA | CON-LOCOMOCION-BIO | B | [F117·s5] | GA de marchas tolerantes |
| E14-CEN08 | CON-LOCOMOCION-BIO | PARTE_DE | CON-HEXAPODO-ROBOT | A | [F117·s3] | locomoción bioinspirada del hexápodo |
| E14-CEN09 | TEC-CPG | USA | DAT-CIRCUITO-CHUA | C | [F117·s3] | oscilador no lineal asociado |
| E14-CEN10 | DAT-CENDET-CORPUS | EVIDENCIA | CON-HEXAPODO-FTC | A | [F117·s3] | respaldo documental del corpus |
| E14-CEN11 | PRY-HEXPOD-WIKI | HABILITA | MOD-AREA-ROBOTICA-MOVIL | A | [F117·s4] | el paquete derivó en el curso |
| E14-CEN12 | MOD-AREA-ROBOTICA-MOVIL | ABORDA | CON-HEXAPODO-FTC | A | [F117·s7] | la ruta didáctica conserva la dirección |
| E14-CEN13 | PRY-CENDET-FUSION | ANTECEDE_A | EVT-CENDET-CONSOLIDACION | A | [F42·§69] | la fusión de 2026 antecede la consolidación de 2027 |
| E14-CEN14 | EVT-CENDET-CONSOLIDACION | ABORDA | DAT-CENDET-CORPUS | A | [F42·§69] | la consolidación verifica y corrige el corpus |
| E14-CEN15 | EVT-CENDET-CONSOLIDACION | USA | INS-SKILLS-3CAPAS | A | [F42·§69] | usa la biblioteca de skills para el cierre |
| E14-CEN16 | POL-LFDA | REGULA | PRY-LIC-DOCTORAL | B | [F117·s6] | marco legal del paquete de licenciamiento |
| E14-CEN17 | PRY-LIC-DOCTORAL | CONTRADICE | POL-GPL-HEUL | A | [F117·s6] | el esquema adoptado corrige la híbrida defectuosa |
| E14-CEN18 | EVT-CENDET-CONSOLIDACION | PRODUCE | POL-SKILLS-DDKTKS | A | [F42·§70] | la consolidación produjo la política ddktks- |
| E14-CEN19 | POL-SKILLS-DDKTKS | REGULA | INS-SKILLS-3CAPAS | A | [F42·§70] | la política regula la biblioteca activa de skills |

## 3 · Vistas Mermaid

### 3.1 Mapa de clústeres

```mermaid
flowchart TB
  subgraph A["A · Contexto"]
    EVT["Seminario 2026"]
    ORG["TecNM / UTS / ITP / ITZ"]
    ACT["Banco, simulador, FSAE"]
  end
  subgraph B["B · Arquitectura"]
    TAX["Taxonomía NEV"]
    ARQ["Seis bloques"]
    CAD["Cadena de energía"]
  end
  subgraph C["C · Batería"]
    EST["Celda → pack → sistema"]
    MAG["Magnitudes"]
    QUI["Químicas y seguridad"]
  end
  subgraph D["D · Electrónica"]
    DIS["Dispositivos"]
    MED["Medición y AT"]
  end
  subgraph E["E · Mercado"]
    MKT["Regiones y empresas"]
    PRD["Productos y precios"]
  end
  subgraph F["F · Política"]
    POL["Incentivos y norma"]
  end
  subgraph G["G · Formación"]
    FOR["Carreras y especialidades"]
    BRE["Brechas"]
  end
  subgraph H["H · Frontera"]
    INS["Insights"]
    PRE["Preguntas"]
  end
  subgraph I["I · Método"]
    GRA["Grafos y corpus"]
  end
  ACT --> ARQ
  EVT --> ACT
  ORG --> EVT
  TAX --> ARQ
  ARQ --> CAD
  CAD --> EST
  EST --> MAG
  MAG --> QUI
  DIS --> ARQ
  MED --> DIS
  QUI --> PRD
  MKT --> PRD
  POL --> MKT
  FOR --> BRE
  BRE --> INS
  INS --> PRE
  GRA --> INS
```

### 3.2 Cadena de energía del BEV

```mermaid
flowchart LR
  RED["Red 230 V CA"] --> OBC["OBC CA→CC"]
  OBC --> BAT["Batería de potencia"]
  BAT --> PDU["PDU"]
  PDU --> MCU["MCU / inversor"]
  MCU --> MOT["Motor de tracción"]
  MOT --> REDU["Reductor"]
  REDU --> RUE["Ruedas"]
  BAT --> DCDC["DC/DC"]
  DCDC --> V12["Red de 12 V"]
  V12 --> VCU["VCU y relés"]
  VCU --> PDU
  RUE -.->|"regeneración"| MOT
  MOT -.->|"generador"| MCU
  MCU -.->|"carga"| BAT
  PDU --> AC["A/C y PTC"]
  PDU --> OBC
```

### 3.3 Batería: de la magnitud a la seguridad

```mermaid
flowchart TB
  CEL["Celda"] --> MOD["Módulo"]
  MOD --> PACK["Pack"]
  PACK --> SIS["Sistema"]
  CEL --> CAP["Capacidad (Ah)"]
  CEL --> VOL["Voltaje (V)"]
  CAP --> ENE["Energía (kWh)"]
  VOL --> ENE
  ENE --> AUT["Autonomía"]
  CEL --> CR["C-rate"]
  CR --> CAL["Calor I²R"]
  CAL --> TERM["Fuga térmica"]
  TERM --> PROP["Propagación"]
  CEL --> DEN["Densidad energética"]
  DEN --> MASA["Masa del pack"]
  CEL --> VIDA["Vida de ciclo"]
  VIDA --> SOC["Ventana SOC"]
  SOC --> DOD["DOD"]
  QUI["Química"] --> CEL
  QUI --> SEG["Seguridad"]
  QUI --> DEN
  BMS["BMS"] --> SOC
  BMS --> BAL["Balanceo"]
  BMS --> SEG
  CC["CC-CV"] --> CR
  DER["Derating"] --> CR
```

### 3.4 De la formación a las capacidades del vehículo

```mermaid
flowchart LR
  subgraph CARR["Carreras"]
    IIND["IIND"]
    ISIC["ISIC"]
    IEME["IEME"]
  end
  subgraph ESP["Especialidades"]
    MI["Manufactura Inteligente"]
    DAM["Apps Móviles"]
    AUT["Automatización Industrial"]
    EMB["Embebidos (propuesta)"]
  end
  subgraph CAP["Capacidades NEV"]
    PLA["Planta y calidad"]
    SW["Software y nube"]
    CTRL["Control y MCU"]
    BMS["BMS y energía"]
    POT["Electrónica de potencia"]
  end
  IIND --> MI --> PLA
  ISIC --> DAM --> SW
  IEME --> AUT --> CTRL
  ISIC --> EMB --> BMS
  EMB --> SW
  MI -.->|"brecha"| POT
  AUT -.->|"brecha"| POT
  DAM -.->|"brecha"| BMS
```

### 3.5 Frontera de conocimiento

```mermaid
flowchart TB
  subgraph DATOS["Datos que faltan"]
    D1["Puntos de carga MX"]
    D2["Precios locales"]
    D3["Costo total de propiedad"]
    D4["Cuota global 2025"]
    D5["NOM de baterías"]
  end
  subgraph PREG["Preguntas"]
    P1["PREG-MX-INFRA-CARGA"]
    P2["PREG-MX-PRECIOS"]
    P3["PREG-COSTO-TOTAL"]
    P4["PREG-CONSOLIDACION"]
    P5["PREG-NOM-BATERIA"]
  end
  subgraph RIES["Retos"]
    R1["RIE-INFRA-CARGA"]
    R2["RIE-ALTA-TENSION"]
    R3["RIE-TRUNCAMIENTO"]
  end
  subgraph ACC["Acciones"]
    O1["Curso-taller AT + BMS"]
    O2["Observatorio NEV"]
    O3["Laboratorio de baterías"]
  end
  D1 --> P1
  D2 --> P2
  D3 --> P3
  D4 --> P4
  D5 --> P5
  R1 --> P1
  R2 --> P5
  R3 --> P4
  P1 --> O2
  P2 --> O2
  P3 --> O1
  P5 --> O3
```

### 3.6 BMS: tres relojes y lazo de estimación

```mermaid
flowchart TB
  subgraph SENTIDOS["Medición"]
    V["Tensión: 4 métodos"]
    I["Corriente: shunt / Hall"]
    T["Temperatura: NTC / digital"]
  end
  subgraph CEREBRO["BMS"]
    MED["Médico de la batería"]
    R1["Reloj ms: proteger"]
    R2["Reloj s: controlar"]
    R3["Reloj h: estimar"]
    BAL["Ecualización"]
  end
  subgraph SALIDAS["Decisión"]
    PROT["Contactores y alarma"]
    CHG["Carga y térmica"]
    SOC["SOC / SOH"]
  end
  V --> MED
  I --> MED
  T --> MED
  MED --> R1 --> PROT
  MED --> R2 --> CHG
  MED --> R3 --> SOC
  MED --> BAL --> MED
  SOC --> PREG["¿Cómo validar el SOC real?"]
```

---

### 3.7 Plataforma y proyecto

```mermaid
flowchart TD
  DID[PRY-DIDAKTIKOS] --> EPX[PRY-EPRIX]
  DID --> LAB[PRY-MODULO-BATTERY-LAB]
  DID --> EVL[PRY-EVAL-CONCEPTOS]
  DID --> WIK[PRY-WIKI-NEV]
  DID --> BDD[PRY-BDD-MARIADB]
  DID --> API2[PRY-API-NODE]
  DID --> CAN[PRY-CANBUS-SIM]
  DID --> PAT[PROC-PATRON-DIDACTICO]
  REA[PRY-REA] --> INV[PROC-INGENIERIA-INVERSA]
  INV --> LEG[PRY-LEGACY-CS]
  LEG -.antecede.-> DID
  PATCH[PROC-REA-PARCHE] --> REA
  WEB[TEC-WEB-ESTATICA] --> DID
  MDB[TEC-MARIADB-INNODB] --> BDD
  API2 --> BDD
  API2 --> EVLS[PROC-EVAL-SERVIDOR]
  EVLS --> EVL
  HSO[PROC-HARDENING-SO] --> DID
  HWEB[PROC-HARDENING-WEB-API] --> DID
  HWEB --> CAN
  HWEB --> MDB
  DSEC[DAT-PRUEBAS-SEGURIDAD-2026] -.evidencia.-> EVLS
  DSEC -.evidencia.-> HWEB
  EPX --> C16[DAT-EPRIX-16-COMBOS]
  EPX --> P4[DAT-EPRIX-4-PISTAS]
  LAB --> V7[DAT-VALIDACION-7-CASOS]
  LAB --> MOD[PRY-MODELO-BATERIA]
  LED[TEC-LEDGER-ENERGIA] -.evidencia.-> EPX
  LFDA[POL-LFDA] --> DID
  GH[PROC-PUBLICACION-GITHUB] --> DID
  HEUL[POL-GPL-HEUL] --> DID
  FHS[DAT-FHS-SERVIDOR] -.evidencia.-> GH
  SITEMAP[DAT-SITEMAP-SIMULADOR] --> DID
```

**Lectura.** La plataforma es la traducción operativa del corpus: el simulador antiguo define el
alcance, REA permite leerlo, el patrón didáctico ordena los módulos y el licenciamiento fija sus
límites de uso.

### 3.8 Tracción, gestión térmica y desmontaje seguro (Clúster L)

```mermaid
flowchart TD
  MOT[TEC-PMSM / CMP-MOTOR-TRACCION] --> MCU[CMP-MCU + TEC-FOC-MTPA]
  N25[DAT-NORMA-TERMICA-2025] --> MOT
  N25 --> MCU
  N25 --> ORD[INSG-ORDEN-MCU-MOTOR]
  LIQ[TEC-ENFRIAMIENTO-LIQUIDO] --> BOM[CMP-BOMBA-ELECTRICA]
  LIQ --> TNQ[CMP-TANQUE-EXPANSION]
  DIR[TEC-ENFRIAMIENTO-DIRECTO] --> BAT[CMP-BATERIA-POTENCIA]
  MNT[PROC-MANT-3NIVELES] --> A20[DAT-AISLAMIENTO-20M]
  R5[POL-CINCO-REGLAS-HIERRO] --> DES[PROC-DESMONTAJE-6PASOS]
  U36[DAT-UMBRAL-36V-TALLER] --> DES
  DES --> MON[PROC-MONTAJE-6PASOS]
  MON --> VER[PROC-VERIF-ENCENDIDO-4]
  R7[POL-SIETE-LINEAS-ROJAS] --> DES
  R7 --> MON
```

### 3.9 Bus CAN: del cable a la trama y al banco (Clúster M)

```mermaid
flowchart TD
  subgraph BUS["Física y trama (F51)"]
    ESP[DAT-CAN-ESPECIFICACION] --> CAN[TEC-CAN]
    TRN[CON-BUS-TRONCAL] --> CAN
    TER[CON-TERMINACION-120] --> TRN
    NIV[DAT-CAN-NIVELES] --> DOM[CON-DOMINANTE-RECESIVO]
    DOM --> ARB[CON-ARBITRAJE-ID]
    ARB --> TRA[TEC-TRAMA-CAN]
    TRA --> DLC[CON-DLC]
    TRA --> CRC[TEC-CRC-ACK-EOF]
    EXT[CON-TRAMA-EXTENDIDA] --> TRA
    J19[CON-J1939-21] --> EXT
  end
  subgraph IDR["Identificador (F53)"]
    NUM[PROC-CONVERSION-NUMERICA] --> IDRP[PROC-IDR-EXTENDIDO] --> EAF[DAT-IDR-EAF96F5C]
  end
  subgraph MAT["Matriz VCU-MCU (F52)"]
    VCU[CMP-VCU] --> MATRIZ[DAT-MATRIZ-VCU-MCU]
    MATRIZ --> TRQ[DAT-SENAL-TRQREQ] --> MCU[CMP-MCU]
    MATRIZ --> MOD[DAT-SENAL-MODEREQ] --> MCU
    MATRIZ --> FO[PROC-FACTOR-OFFSET]
    MATRIZ --> EXT
  end
  subgraph BANCO["Instrumento de banco y reconstrucción web (F54, F66)"]
    USB[INS-ADAPTADOR-USB-CAN] --> CT[TEC-CANTEST] --> DBC[TEC-DBC-DECODE]
    REA2[PRY-REA] --> RECT[PROC-RE-CANTEST] --> CT
    RECT --> ARQ[DAT-CANTEST-ARQ-5CAPAS]
    RECT --> ECC[DAT-SJA1000-ECC-ALC]
  end
  RIE[RIE-SIN-DBC-MATRIZ] --> DBC
  SIM[PRY-CANBUS-SIM] --> MATRIZ
  SIM --> RIE
  SIM --> FO
  ARQ --> SIM
  SIM --> ECC
  SIM --> WSER[TEC-WEB-SERIAL-CAN] --> USB
```

### 3.10 Eje integrado y documentación técnica (Clústeres L3 y N)

```mermaid
flowchart TD
  MOT[CMP-MOTOR-TRACCION] --> EJE[CON-EJE-INTEGRADO]
  RED[CMP-REDUCTOR] --> EJE
  DIF[CMP-DIFERENCIAL] --> EJE
  INV[CMP-INVERSOR] --> EJE
  CAR[CMP-CARCASA-EJE] --> EJE
  T31[TEC-INTEGRACION-3EN1] --> EJE
  EJE --> E95[DAT-EJE-95]
  EJE --> NVH[DAT-EJE-NVH]
  EJE --> V8[CON-EJE-800V]
  V8 --> AT[CON-ALTA-TENSION]
  M7[INS-MANUAL-M7] --> SEC[DAT-M7-SECCIONES]
  M7 --> CAJ[CMP-CAJA-FUSIBLES]
  M7 --> LEC[PROC-LECTURA-DIAGRAMAS]
  M7 --> BUS[DAT-M7-BUSES]
  BUS --> CAN[TEC-CAN]
  CAJ --> DES[PROC-DESENERGIZACION]
  CH[INS-BIBLIOTECA-CHINO] --> TR[PROC-TRADUCCION-LIBROS]
  TR --> IMG[DAT-IMAGENES-CARACTERIZADAS]
  PR[INS-PROMPTS] --> PPD[PROC-PATRON-DIDACTICO]
  MAN[PRY-MANUAL-NEV] --> TR
  EST[DAT-ESTILOS-GLOBALES] --> DID[PRY-DIDAKTIKOS]
```

**Lectura.** Arriba, el eje integrado explica cómo se empaqueta la tracción; abajo, el manual del M7 y
la biblioteca explican **con qué documentos** se verifica. Sin la segunda mitad, la primera sería
literatura: el manual da conectores, fusibles y masas reales; la biblioteca da la materia prima traducida.
### 3.11 Banco de preguntas y equipos de taller (Clúster P y F80)

```mermaid
flowchart TD
  BAN[PRY-BANCO-PREGUNTAS] --> COB[DAT-BANCO-COBERTURA]
  BAN --> IMG[DAT-BANCO-IMAGENES]
  BAN --> DYN[INS-PLANTILLAS-DINAMICAS]
  POL[CON-POLARIDAD-REACTIVO] --> BAN
  BLU[DAT-BLUEPRINT-BANCO] -.evidencia.-> BAN
  VAL[PROC-VALIDACION-BANCO] -.evidencia.-> BAN
  MED[INS-MEDIA-PREGUNTAS] --> BAN
  CORP[DAT-IMAGENES-CARACTERIZADAS] -.evidencia.-> IMG
  BAN --> DID[PRY-DIDAKTIKOS]
  PIL[PREG-PILOTO-PSI] -.aborda.-> BAN
  EQP[DAT-EQUIPOS-TALLER] -.evidencia.-> CUR[PRY-CURSO-AT]
  AIS[CMP-MEDIDOR-AISLAMIENTO] --> PMA[PROC-MEDICION-AISLAMIENTO]
  ESC[CMP-ESCANER-BATERIA] --> CAN[TEC-CAN]
  ECU[CMP-ECUALIZADOR-CELDAS] --> PEA[PROC-ECUALIZACION-ACTIVA]
```

**Lectura.** El banco no es un apéndice del curso: es su instrumento de verificación. Cada reactivo se
apoya en una figura del corpus y en una cita, y el conjunto se valida por script. Los equipos de taller
cierran el inventario material: sin medidor de aislamiento, escáner de batería y ecualizador, la mitad de
los procedimientos del curso no se pueden ejecutar.
### 3.10 Arquitectura Didaktikos v2.9 y Gobernanza de 4 Archivos (Clúster R)

```mermaid
flowchart LR
  BDD["INS-BDD-MARIADB-112 (112 tablas)"] --> DID["PRY-DIDAKTIKOS"]
  EVAL["MOD-EVAL-V2-SERVIDOR (257 ítems)"] --> BDD
  PROF["MOD-PROFESOR-QR (Multi-universidad)"] --> EVAL
  PIL["MOD-PILOTO-PSI (Formas A–E)"] --> EVAL
  AMEF["MOD-SISTEMA-DIAG-AMEF (114 fallas)"] --> BDD
  OBD["MOD-ESCANER-OBD (OBD-II / UDS)"] --> AMEF
  OSC["MOD-OSCILOSCOPIO-4CH (10 prácticas)"] --> OBD
  BEV2["MOD-BEV-WIRING-V2 (16:9 RGBA)"] --> DID
  WIKI["MOD-WIKI-V3 (29 art. · 22 anim.)"] --> BDD
  TOUR["MOD-TOUR-SPOTLIGHT (es/en/zh)"] --> DID
  OBF["PROC-OFUSCACION-CLIENTE (/didaktikos-prod)"] --> DID
  GOB["REG-GOBERNANZA-4ARCHIVOS"] --> LOG["DOC-LOGICA-NEGOCIO (logica.md)"]
  GOB --> FS["DOC-FALLAS-SOLUCIONES (fallas_y_soluciones.md)"]
  LOG --> DID
  FS --> OBF
```

### 3.11 Portal multiárea Didaktikos (Clúster T)

```mermaid
flowchart LR
  PROP["INS-PROPUESTA-TECH-UI"] --> PORT["MOD-PORTAL-MULTIAREA"]
  HEX["MOD-HEXAPODO-CNN (14/14 tests · DRL-1.0)"] --> ROB["MOD-AREA-ROBOTICA-MOVIL"]
  ROB --> PORT
  IOT["MOD-AREA-IOT-ELEC"] --> PORT
  RIE["RIE-CSP-FUENTES-ESTILOS (FS-028..030)"] -.-> PORT
  MIG["MIG-13-AREAS-LANDING (opcional)"] -.-> PORT
  MIG --> BDD["INS-BDD-MARIADB-112"]
  LOG["DOC-LOGICA-NEGOCIO"] --> PORT
  PORT --> DID["PRY-DIDAKTIKOS"]
```

### 3.12 Activos, patentes y duplicados (v2.37)

```mermaid
flowchart LR
  subgraph PI["Propiedad intelectual"]
    JIN["ORG-JINAN-YINGCHUANG"] -->|PRODUCE| PAT["DOC-PATENTE-CN208507066U"]
    PAT -->|CONTRADICE| MEM["DOC-MEMORIA-TECNICA-BANCO"]
    PAT -->|EVIDENCIA| RIE["RIE-TITULARIDAD-PATENTE"]
    RIE -->|LIMITA| BAN["PRY-BANCO-TREN-MOTRIZ"]
    RIE -->|EVIDENCIA| INS["INSG-BANCO-PATENTADO"]
    PREG["PREG-PATENTE-LICENCIA"] -->|ABORDA| RIE
  end
  subgraph DUP["Duplicados"]
    DAT["DAT-DUP-ACTIVOS-2027"] -->|EVIDENCIA| RD["RIE-DUPLICADOS-ACTIVOS"]
    PD["PREG-LIMPIEZA-ACTIVOS"] -->|ABORDA| RD
  end
```

### 3.13 Conciliación CENDET y política de skills (v2.42–v2.43)

```mermaid
flowchart LR
  FTC[CON-HEXAPODO-FTC] -->|ABORDA| HEX[CON-HEXAPODO-ROBOT]
  FTC -->|USA| CPG[TEC-CPG]
  FTC -->|USA| AG[TEC-AGENTES]
  CPG -->|USA| CNN[TEC-CNN]
  FTC -->|REQUIERE| FDI[PROC-FDI]
  FDI -->|EVIDENCIA| CORP[DAT-CENDET-CORPUS]
  GA[TEC-GA-MARCHAS] -->|HABILITA| BIO[CON-LOCOMOCION-BIO]
  BIO -->|PARTE_DE| HEX
  CPG -->|USA| CHUA[DAT-CIRCUITO-CHUA]
  CORP -->|EVIDENCIA| FTC
  WIKI[PRY-HEXPOD-WIKI] -->|HABILITA| AREA[MOD-AREA-ROBOTICA-MOVIL]
  AREA -->|ABORDA| FTC
  FUSION[PRY-CENDET-FUSION] -->|ANTECEDE_A| EVT[EVT-CENDET-CONSOLIDACION]
  EVT -->|ABORDA| CORP
  EVT -->|USA| SKILLS[INS-SKILLS-3CAPAS]
  LFDA[POL-LFDA] -->|REGULA| LICENSE[PRY-LIC-DOCTORAL]
  LICENSE -->|CONTRADICE| GPL[POL-GPL-HEUL]
  EVT -->|PRODUCE| POL[POL-SKILLS-DDKTKS]
  POL -->|REGULA| SKILLS
```

## 4 · Cadenas de inferencia

Estas rutas no las muestra ningún nodo aislado; son el valor del grafo.

### 4.1 Del semiconductor a la adopción

```
CMP-IGBT → CMP-INVERSOR → CON-PLATAFORMA-800V → CON-CARGA-RAPIDA → CON-ADOPCION
```

**Lectura:** la barrera percibida del BEV (tiempo de carga) se resuelve con un semiconductor de potencia. Una política industrial que ignore ese eslabón compite solo con precios ([F2·s19] [F1·s21]).

### 4.2 De la química al segmento

```
MAT-LFP → TEC-BLADE → TEC-CELL-TO-PACK → CON-DENSIDAD-ENERGIA → CON-PRECIO-ENTRADA → CON-ADOPCION
```

**Lectura:** la LFP no es solo una elección técnica; es la condición de posibilidad del auto eléctrico barato. La Blade no cambia la química, cambia el empaquetado y con ello el costo por kWh ([F31·s64] [F3·s06]).

### 4.3 De la magnitud a la seguridad

```
CON-CRATE → CON-CALOR-I2R → CON-FUGA-TERMICA → CON-PROPAGACION-TERMICA → CON-SEGURIDAD
```

**Lectura:** cargar rápido no solo tarda menos; concentra calor. El diseño del pack, el BMS y la química son la misma conversación ([F31·s20] [F31·s27]).

### 4.4 Del aula al taller

```
PRG-IEME-2010-210 → ESP-IEME-AUT → ASG-AUT-INSTVIRTUAL → PROC-MEDICION-AISLAMIENTO → PRY-CURSO-AT
```

**Lectura:** la instrumentación que ya se enseña es la vía más rápida para un laboratorio NEV; no hay que crear una carrera, hay que reutilizar una competencia ([F14·p05] [05_agenda]).

### 4.5 Del oficio a la capacidad instalada

```
POL-OFICIO-1166 → EVT-SEMINARIO-2026 → INSG-FORMADORES → PRY-CURSO-AT → RIE-ALTA-TENSION
```

**Lectura:** la transferencia depende de una decisión local (designar docentes, replicar contenidos, abrir laboratorio). Es la única cadena que no está determinada por actores globales ([F5·p1]).

### 4.6 De la norma al mercado

```
POL-NOM-194 → CON-SEGURIDAD → CON-BEV → MKT-MEXICO
```

**Lectura:** la NOM-194 obliga al vehículo como producto, pero no regula batería ni carga. El mercado mexicano cumple la seguridad pasiva y queda sin estándar energético ([F20·p01] [F19·p08]).

### 4.7 Del electrodo al tablero

```
CMP-CELDA → CON-INCONSISTENCIA → PROC-ECUALIZACION-PASIVA → CON-SOC → PROC-KALMAN → PRY-DECK-BMS
```

**Lectura:** la diferencia entre celdas se corrige, el SOC se estima y el resultado se convierte en un material didáctico. Es la cadena que une la electroquímica con el aula ([F35·s29] [F35·s34] [F35·s42] [F36·s01]).

---

### 4.8 Del corpus al simulador

```
corpus [F30/F31] ─► modelo electrotérmico ─► Battery Lab ─► 7 casos validados ─► confianza del modelo
        └─► patrón didáctico ─► decks 4b/9b ─► módulos del simulador ─► uso en aula
```

La cadena importa porque el simulador **no inventa física**: hereda del corpus y se valida contra los
mismos ejercicios que se resolvieron en clase. Si un caso deja de reproducirse (V1 = 40 kWh/125S,
V7 = 142 kJ), el modelo se corrige antes de publicar.

### 4.9 Del diagrama de producción al simulador

```
manual M7 [F68] ─► conectores y pines ─► cajas de fusibles ─► masas ─► circuito de AT
        └─► bus CAN real (6 canales) ─► SimuCANBus ─► práctica de lectura de tramas
        └─► eje integrado [F67] ─► cadena motor-reductor-diferencial ─► maqueta del banco
```

La cadena cierra el circuito del conocimiento: lo que el corpus enseña en abstracto se puede contrastar
contra un vehículo de producción documento en mano, y esa comparación es la que detecta las erratas y los
vacíos que el material chino no explicita.
## 5 · Correspondencia con G01–G13

| G14 | Grafos previos | Qué añade G14 |
|---|---|---|
| Clúster A | G08, G09 | Activos concretos (banco, FSAE, simulador, patentes) |
| Clúster B | G01, G02, G03 | Arquitectura de seis bloques y cadena de energía explícita |
| Clúster C | G02 | **Batería completa**: magnitudes, estructura, químicas, C-rate, seguridad, estado sólido, pila |
| Clúster D | G03 | Dispositivos y medición, con la conexión SiC → 800 V |
| Clúster E | G05, G06 | Datos y productos actualizados; EREV y casos chinos |
| Clúster F | G07, G12 | Norma federal y CDMX; vacío 350-400 kg |
| Clúster G | G11, G13 | Brechas y módulo de 26 créditos; propuesta ISIC |
| Clúster H | G10 | Frontera de conocimiento y contradicciones |
| Clúster I | G00 | Método, corpus, validación y didáctica como conocimiento |
| Clúster J | G14 (nuevo) | **BMS**: funciones, medición, ecualización, SOC y patrón didáctico |
| Clúster K | G14 (nuevo) | **Plataforma y proyecto**: Didaktikos, E-Prix, Battery Lab, REA, licenciamiento y mapas |
| Clúster L | G14 (nuevo) | **Tracción, térmica y desmontaje**: motor/MCU/FOC, refrigeración, mantenimiento y SOP |
| Clúster M | G14 (nuevo) | **Bus CAN**: física del bus, trama, IDR, matriz VCU-MCU, experimento de banco y CANTest |
| Clúster N | G14 (nuevo) | **Documentación técnica**: manual del M7, biblioteca china, prompts, imágenes y manual propio |
| Clúster N2 | G14 (nuevo) | **Traducción editorial**: escaneos bitonales, OCR, restauración → gate → generación, tablas VNE y skills (§35, §67) |
| Clúster O | G14 (nuevo) | **Gestión del vehículo y electrónica de potencia**: VCU, energía, PDU, AT, OBC, carga rápida y CC/CC (F72–F78) |
| Clúster P | G14 (nuevo) | **Evaluación**: banco de reactivos, polaridad, imágenes y validación |
| Clúster Q | G14 (nuevo) | **Diagnóstico**: base de fallas, AMEF, árboles y reglas del sistema experto |
| Clúster R | G14 (nuevo) | **Plataforma v2.6–v2.9 y Gobernanza**: MariaDB 112 tablas, Eval v2, Profesor QR, Escáner/Osciloscopio, BEV v2, Wiki v3, Tour, Ofuscación y 4 archivos núcleo |
| Clúster S | G14 (nuevo) | **Imágenes Didaktikos y Skills en 3 capas**: pipeline `isnet-general-use`, `908` imágenes (`188` base + `18` estilos en `F32_bateria/`), `20` skills y `ddktks-conocimiento-acumulado` |
| Clúster T | G14 (nuevo) | **Portal multiárea v3.0 y Hexápodo CNN**: 5 áreas públicas, `hexapodo/` (`14/14` tests, `DRL-1.0`), `iot.html` electrónico, remediación CSP `FS-028..FS-032` y migración `13` (§51–§52) |
| Clúster U | G14 (nuevo) | **Manual VNE completo**: 12 bloques, 188 figuras, numeración `Figura N.M`, pie y referencia, DOCX/PDF (§64) |
| CENDET | G14 (nuevo) | **Base doctoral conciliada**: CPG, CNN, agentes, FDI, GA, locomoción, corpus y licenciamiento; cierre y retiro en §69 |

**Nodos que G14 redefine con más detalle:** `CMP-BMS`, `CMP-PDU`, `CMP-OBC`, `CMP-DCDC`, `CMP-VCU`, `CON-SOC`, `CON-CRATE`, `MAT-LFP`, `MAT-NCM`, `TEC-BLADE`, `CON-FUGA-TERMICA`. En caso de conflicto, **prevalece la fuente citada más específica** (F30/F31 para el vehículo y la batería; F35/F36 para el BMS y su versión didáctica).

---

## 6 · Vacíos, supuestos y límites

### 6.1 Supuestos

1. **Los datos de mercado son fieles al corpus, no a la realidad.** No hay fuente primaria ([01_fuentes] §4).
2. **Las cifras de F30/F31 son didácticas**, no mediciones de laboratorio; los ejercicios están calculados con datos declarados ([F30·s25] [F31·s34]).
3. **Los umbrales de SOC 0,70/0,80 y el derating son típicos**, no norma universal ([F30·s32] [F31·s21]).
4. **La propuesta ISIC es de diseño**, no autorizada; las aristas de diseño tienen confianza C ([G13]).
5. **La norma de CDMX se analiza por nota periodística**, no por decreto ([F18·p01]).

### 6.2 Vacíos que este grafo no resuelve

| Vacío | Nodo que lo representa | Qué falta |
|---|---|---|
| Infraestructura de carga MX | `PREG-MX-INFRA-CARGA` | Registro CRE/operadores |
| Precios locales | `PREG-MX-PRECIOS` | Listas de precios y aranceles |
| Costo total de propiedad | `PREG-COSTO-TOTAL` | Seguro, mantenimiento, energía |
| Cuota global 2025 | `PREG-CONSOLIDACION` | JATO, S&P, CAAM |
| NOM de baterías | `PREG-NOM-BATERIA` | DOF / anteproyecto |
| Equipamiento del ITZ | `PREG-LAB-ITZ` | Inventario interno |
| Alcance del prototipo | `PREG-EMB-ALCANCE` | Decisión académica |
| Programas de asignaturas | `PREG-MI-CONTENIDO` | Documentos completos |
| Validación de campo del simulador | `PREG-SIM-VALIDACION` | Pruebas con estudiantes reales; el clúster K documenta la arquitectura, no la eficacia didáctica |
| Tramas reales de BMS, OBC, DC-DC, PDU y carrocería | `PREG-TRAMAS-AUX` | Solo se listan funciones ([F51·s07]); no hay IDs, ciclos ni señales de esos ECUs |
| DBC de la matriz VCU-MCU | `RIE-SIN-DBC-MATRIZ` | El corpus trae la matriz `.xls`; el `.dbc` que CANTest necesita no existe y hay que generarlo |

| Manual del M7 sin indexar | `PREG-M7-DIGITALIZACION` | Cargar los 278 PDF a la BD y al hub |
| Eficacia del banco | `PREG-PILOTO-PSI` | Aplicarlo a un grupo y medir dificultad y discriminación |
### 6.3 Contradicciones registradas

| Par | Tipo | Tratamiento |
|---|---|---|
| `DAT-BYD-MX-70` vs `DAT-BYD-MX-80K` | `CONTRADICE` | Se conservan ambos; 70 % no verificable |
| `RIE-VIGENCIA-DISCREPANTE` vs `POL-TECNM-ESP` | `CONTRADICE` | Documentar y consultar a Dirección de Docencia |
| Unidades 万 de F3 | Error de unidad | Convertir a unidades y marcar cálculo |
| bZ3X 104 800 vs 109 800 | Discrepancia menor | Citar ambos valores |
| F1 truncado | Vacío estructural | Registrar como `RIE-TRUNCAMIENTO` |

---

## 7 · Validación y mantenimiento

### 7.1 Qué debe cumplir este archivo

- IDs únicos y con formato.
- Toda arista referencia nodos definidos en este catálogo.
- Toda arista tiene una relación del vocabulario, una confianza A/B/C y al menos una cita.
- Los conteos del frontmatter coinciden con las tablas.
- Cada nodo tiene al menos una arista (salvo `PREG-` y `CLU-`).
- Cada bloque Mermaid es sintácticamente válido.

### 7.2 Cómo actualizarlo

1. Añadir el dato como nodo `DAT-` con cita.
2. Añadir la arista `EVIDENCIA` hacia el nodo que respalda.
3. Si contradice una cifra, añadir `CONTRADICE` y registrar en `04_calidad.md`.
4. Si resuelve una `PREG-`, moverla a `INSG-` con la conclusión.
5. Ejecutar `python Analisis_NEV/_trabajo/validar_grafos.py --fix`; para este archivo, `python _work/validate_acumulados.py`.
6. Actualizar `n_nodos`, `n_aristas` y `actualizado`.

### 7.3 Cómo citarlo

> «Grafo de conocimiento acumulado del Seminario de Electromovilidad ITZ 2026 (G14), v2.44, 02-01-2027», con la cita de la fuente original que corresponda.

### 7.4 Auditoría de integridad (02-01-2027)

Antes de este cierre el frontmatter declaraba **584 nodos / 809 aristas**, pero el catálogo contenía **558 nodos, 782 filas de arista y 763 IDs únicos**. La diferencia corresponde a **26 nodos y 27 aristas** anunciados en §60–§61 que no se materializaron en el catálogo. Había además **19 IDs de arista duplicados**: `E14-R01..R18` (dos series distintas) y `E14-LM12` (dos aristas). No se encontraron referencias a nodos inexistentes, relaciones inválidas ni huérfanos.

Se corrigió el catálogo: los 19 IDs de la serie de plataforma se renombraron a `E14-PLAT01..18` y `E14-PLAT19`; se añadieron **9 nodos y 8 aristas** de §63; el conteo real queda en **567 nodos / 790 aristas**. La deuda de 26 nodos y 27 aristas de §60–§61 no se completa en esta pasada. El validador `_work/validate_acumulados.py` debe comparar frontmatter contra catálogo y detectar IDs duplicados. Detalle narrativo en [`Conocimiento_acumulado.md`](Conocimiento_acumulado.md) §63.5 y en `fallas_y_soluciones.md` FS-058. [F42·§63]

> **Cierre v2.38 (02-01-2027).** Verificación posterior al manual VNE: catálogo real **574 nodos / 802 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos; `_work/validate_acumulados.py` en 0 errores. [F42·§64]

> **Cierre v2.39 (02-01-2027).** Auditoría del bus CAN: se añadió `DAT-VERIFICACION-SEMILLA-CAN` y 2 aristas; catálogo real **578 nodos / 807 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos. El cierre v2.38 citaba 574/802 y el «Estado del grafo hermano» de §Anexo C seguía en v2.20 (509/718): corregidos. Procedencia: [`canbus-sim.md`](../canbus-sim.md) §4.3 y §27.11. [F52·Sheet1]

> **Cierre v2.40 (02-01-2027).** Regla v4 de figuras: se añadieron 4 nodos (`PROC-RESTAURACION-FIGURAS`, `DAT-RESTAURACION-MUESTRA`, `DAT-ENTORNO-RESTAURACION`, `DAT-LIMITE-VISION`) y 9 aristas (`E14-TR10..TR18`); catálogo real **582 nodos / 816 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos. `_work/validate_acumulados.py` en 0 errores. Detalle en [`Conocimiento_acumulado.md`](Conocimiento_acumulado.md) §67 y `fallas_y_soluciones.md` FS-073/FS-074. [F42·§67]

> **Cierre v2.41 (02-01-2027).** Auditoría de skills del contexto landing v2/paquete v3.1.0: nuevo nodo `INS-SKILL-PROMPT-SERVIDOR` y arista `E14-PS01`; catálogo real **583 nodos / 817 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos. Detalle en [`Conocimiento_acumulado.md`](Conocimiento_acumulado.md) §68 y `FS-075`. [F42·§68]

---

## Enlaces

- Ontología y reglas: [`Analisis_NEV/grafos/00_ontologia.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/grafos/00_ontologia.md)
- Grafo integrador previo: [`Analisis_NEV/grafos/10_integrador.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/grafos/10_integrador.md)
- Especialidades: [`Analisis_NEV/grafos/11_especialidades.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/grafos/11_especialidades.md)
- Normatividad: [`Analisis_NEV/grafos/12_normatividad.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/grafos/12_normatividad.md)
- Propuesta ISIC: [`Analisis_NEV/grafos/13_embebidos.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/grafos/13_embebidos.md)
- Documento narrativo hermano: [`Conocimiento_acumulado.md`](Conocimiento_acumulado.md) — §21 plataforma, §22 licenciamiento, §23 mapas, §47–§52
- Lógica de negocio canónica: [`logica.md`](logica.md)
- Bitácora técnica de fallas y soluciones: [`fallas_y_soluciones.md`](fallas_y_soluciones.md)
- Índice de archivos del conocimiento: [`INDICE_ARCHIVOS.md`](INDICE_ARCHIVOS.md) y [`INDICE_ARCHIVOS.xlsx`](INDICE_ARCHIVOS.xlsx) (164 archivos, v1.0)
- Datos y verificación: [`Analisis_NEV/03_datos.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/03_datos.md)
- Calidad del corpus: [`Analisis_NEV/04_calidad.md`](../Curso 04 - Aprender Electromovilidad/Analisis_NEV/04_calidad.md)

### Actualización IoT v3.3.0 (29-12-2026, §59)

- Nuevos nodos conceptuales lógicos: `MOD-IOT-LAB` (`IoT/lab.html`), `API-IOT-COMPILE` (`POST /api/v1/iot/compile-verify`), `DB-MIG-14` (`14_migracion_iot.sql`), `WIKI-IOT-F42-F51` (10 artículos `f42`–`f51`, 3 animaciones `iot-tres-tanques`, `iot-multi-sensor`, `iot-protocolos-bus`).
- Aristas: `WIKI-IOT-F42-F51 → MOD-IOT-LAB`, `MOD-IOT-LAB → API-IOT-COMPILE`, `MOD-IOT-LAB → CP-01..CP-20`, `API-IOT-COMPILE → DB-MIG-14`.
- **Despliegue productivo (29-12-2026, §59.4, `FS-050`):** `PKG-DESPLIEGUE-V31` actualizado a `v3.3.0` y nueva arista de catálogo `E14-LM15` (`PKG-DESPLIEGUE-V31 → HABILITA → MOD-AREA-IOT-ELEC`). Conteos recalculados: `n_nodos = 558` (sin nodos nuevos de catálogo), `n_aristas = 782`.
- **Compilador AVR real (29-12-2026, §59.5, `FS-051`):** `API-IOT-COMPILE` ahora ejecuta `arduino-cli` v1.6.1 aislado en `/opt/arduino-cli` (`arduino:avr@1.8.8`: `uno`, `mega`, `nano`), con `iotCompileLimiter` (`8/min`), `MAX_CONCURRENT_COMPILES = 1` y `SAFE_ENV`; `n_nodos = 558`, `n_aristas = 782`.
- **Despliegue v3.4.0 (01-01-2027, §60.1, `FS-052`, `FS-053`, `FS-054`):** corregido mojibake en MariaDB (`0` campos afectados en API HTTPS) y punto ciego `"IoT"` en `cobertura.mjs`; swap ampliada a `2 GB`. Añadidos `21` nodos (`SIM-IOT-CP01`..`CP20` + `API-IOT-CP-HARNESSES`) y `21` aristas (`MOD-IOT-LAB → INTEGRA → SIM-IOT-CP01..CP20`, `API-IOT-COMPILE → DELEGA → API-IOT-CP-HARNESSES`). Conteos recalculados: `n_nodos = 579`, `n_aristas = 803`.
- **Paquete Prompt Servidor v3.5.0 (02-01-2027, §61, `FS-055`):** preparado en `Prompts servidor/v3.5_feedback_i18n_tour_y_visitas/` (sin cambios productivos aún). Planifica nodos futuros `MOD-FEEDBACK-FAB`, `API-FEEDBACK-M3`, `MOD-STATS-LANDING`, `PAGE-VISITAS`, `TOUR-IOT-LAB`. Sin nodos desplegados todavía: `n_nodos = 579`, `n_aristas = 803`.
- **Despliegue productivo v3.5.0 (02-01-2027, §61.1, `FS-055` resuelta):** activados `5` nodos (`MOD-FEEDBACK-FAB`, `API-FEEDBACK-M3`, `MOD-STATS-LANDING`, `PAGE-VISITAS`, `TOUR-IOT-LAB`) y `6` aristas (`MOD-FEEDBACK-FAB → ENVÍA → API-FEEDBACK-M3`, `API-FEEDBACK-M3 → PROMUEVE → maintenance_tickets`, `MOD-STATS-LANDING → ENLAZA → PAGE-VISITAS`, `MOD-IOT-LAB → INCLUYE → TOUR-IOT-LAB`, `PAGE-VISITAS → CONSULTA → site_visit_events`, `WIKI → CARGA_LAZY → wiki-data-en/zh`). Conteos recalculados: `n_nodos = 584`, `n_aristas = 809`.
- **Paquete Prompt Servidor v3.6.0 v2.0 (02-01-2027, §62, `FS-056`, sin despliegue aún):** auditado y mejorado en `Prompts servidor/v3.6_navegacion_y_eliminar_piloto/` (enlaces `index.html`/`hub.html`, auto-redirect sin logout en `session.js`/`login.js`, preservación de tags v3.5 en `vite.config.ts`, normalización `../` en `/diag/` y retiro de `eval/piloto.html` con respaldo MariaDB). Sin cambios en nodos desplegados: `n_nodos = 584`, `n_aristas = 809`.
- **Despliegue productivo v3.6.0 (02-01-2027, §62.1, `FS-056` resuelta):** navegación universal al portal/menú sin logout desplegada en todos los módulos y retiro completo del piloto psicométrico (`404` en `/eval/piloto.html` y `/api/v1/piloto/*`). Conteos: `n_nodos = 584`, `n_aristas = 809`.
- **Auditoría de integridad (02-01-2027, §7.4, `FS-058`):** las cifras `579/803` y `584/809` de §60–§61 no se materializaron en el catálogo; el conteo real era **558 nodos / 782 aristas** (`763` IDs únicos; `19` IDs duplicados). Se renombraron los IDs, se añadieron **9 nodos y 8 aristas** y el conteo vigente es **567 nodos / 790 aristas**. La deuda de `26` nodos y `27` aristas de §60–§61 queda declarada. *No se creó ningún nodo para cuadrar cifras.*
- **Manual VNE completo (02-01-2027, §64):** 12 bloques (U0–U10 + Apéndice A), 188 figuras integradas, 188 pies y 189 referencias; DOCX 24,9 MB y PDF 131 páginas. Nuevo clúster U: 7 nodos (`PROC-MANUAL-FIGURAS`, `PROC-EXTRACCION-MAZOS`, `INS-INVENTARIO-FIGURAS`, `DAT-MANUAL-188-FIGURAS`, `INS-ESTILO-DIDAKTIKOS-DOCX`, `PROC-VALIDACION-MANUAL`, `PREG-MANUAL-PIES`) y 12 aristas (`E14-MAN01..12`). Conteos recalculados: `n_nodos = 574`, `n_aristas = 802`.
- **Regla v4 de figuras (02-01-2027, §67):** restauración previa con descreen adaptativo → gate → generar solo si falla. Nuevos nodos `PROC-RESTAURACION-FIGURAS`, `DAT-RESTAURACION-MUESTRA`, `DAT-ENTORNO-RESTAURACION`, `DAT-LIMITE-VISION` y 9 aristas (`E14-TR10..TR18`). Conteos recalculados: `n_nodos = 582`, `n_aristas = 816`.
- **Cierre v2.41 (02-01-2027, §68):** auditoría de skills y prompt de servidor; biblioteca `16` raíz + `5` plataforma + `3` globales Didaktikos; nodo `INS-SKILL-PROMPT-SERVIDOR` y arista `E14-PS01`; `n_nodos = 583`, `n_aristas = 817`.

> **Cierre v2.42 (02-01-2027).** Conciliación del Conocimiento CENDET: se añadieron 12 nodos y 17 aristas (10 conceptos técnicos, 2 proyectos, `EVT-CENDET-CONSOLIDACION`, 14 aristas adaptadas y 3 del evento); catálogo real **595 nodos / 834 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos. Detalle en §69, `FS-076` y `FS-078`–`FS-081`. [F42·§69]

> **Cierre v2.43 (02-01-2027).** Normalización `ddktks-`: se añadió `POL-SKILLS-DDKTKS` y 2 aristas (`E14-CEN18`, `E14-CEN19`); catálogo real **596 nodos / 836 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos. 19 skills generadas renombradas (15 raíz + 4 plataforma), `generate-image` externa sin cambio, espejo de `ddktks-ofuscate` reconciliado (`FS-077`), paridad total 162/162. Detalle en §70 y F120. [F42·§70]
- **Despliegue productivo v3.7.0 / v3.7.2 (02-01-2027, §72.1, `FS-082` resuelta):** rediseño analítico de `PAGE-VISITAS` (`visitas.html`) 100 % con tokens `--ddk-*`, topbar canónica, contraste reforzado en `[data-mode="dark"]`, mapa SVG coroplético vectorizado desde `Mapa_mundo.png` (`37` contornos, `8.5 KB`) con paleta activa, sparklines, filtro `?institution=` / `?from=&to=` en `stats-routes.mjs`, exportación CSV BOM + `@media print` y tarjeta `#ddk_landing_stats` con estilo `.cta-band` en `index.html`. Sin cambios en conteo de nodos: `n_nodos = 596`, `n_aristas = 836`. *(Renumerado desde `§63`/`FS-057` de `origin/main` `5be01fb` al conciliar con `20a9f07`.)*

> **Cierre v2.44 (02-01-2027).** Verificación del merge `e0a2fb5` (padres `20a9f07` y `5be01fb`) y publicación del índice: §63→§71, FS-057→FS-082 y regla 13→20 preservados; sin nodos ni aristas nuevos, catálogo real **596 nodos / 836 aristas**; 0 duplicados, 0 referencias rotas, 0 huérfanos. Índices `INDICE_ARCHIVOS.md`/`.xlsx` con 164 archivos; paridad total 164/164. Detalle en §72, `FS-083` y regla 21. Se registró además `FS-084` por la deriva de 8 medios del banco de preguntas frente a la carpeta del conocimiento; sin nodos ni aristas nuevos.
