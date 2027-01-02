---
titulo: "Conocimiento acumulado · Seminario de Electromovilidad ITZ 2026"
version: "2.44"
fecha: "2027-01-02"
sede: "Instituto Tecnológico de Zacatepec (ITZ) · Seminario en Instituto Tecnológico de Puebla (ITP)"
alcance: "Carpeta completa consolidada: seminario, versiones didácticas, notas de curso, planes de estudio, normatividad, bus CAN, ingeniería inversa de CANTest, simulador web SimuCANBus, proyecto de software, arquitectura MariaDB, despliegue productivo endurecido (SO, Nginx, API, evaluación 100 % servidor), eje de tracción integrado, gestión del vehículo y electrónica de potencia (VCU, energía, PDU, alta tensión, carga y CC/CC), manual de diagramas del AITO M7, traducción editorial de los cuatro libros chinos con figuras generadas, biblioteca de skills, biblioteca documental, sistema de grafos, corpus visual de las diapositivas (1 042 imágenes) y bloque de diagnóstico y fallas (F80–F88), arquitecturas híbridas, chasis X-by-Wire, industria mexicana, normativa y manual AITO M7 traducido y banco de preguntas con imágenes asociadas y skill `ddktks-image-classificator` para clasificación y etiquetado rápido de imágenes, skill reutilizable `ddktks-wiki-creator` (generador de conocimiento + decks) y su despliegue en el Doctorado CENDET Mecatrónica; auditoría de activos, patente CN208507066U y duplicados pendientes; conocimiento CENDET conciliado (F117–F119) y biblioteca de skills `ddktks-` (F120)"
fuentes: [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20, F21, F22, F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F34, F35, F36, F37, F38, F39, F40, F41, F42, F43, F44, F45, F46, F47, F48, F49, F50, F51, F52, F53, F54, F55, F56, F57, F58, F59, F60, F61, F62, F63, F64, F65, F66, F67, F68, F69, F70, F71, F72, F73, F74, F75, F76, F77, F78, F79, F80, F81, F82, F83, F84, F85, F86, F87, F88, F89, F90, F91, F92, F93, F94, F95, F96, F97, F98, F99, F100, F101, F102, F103, F104, F105, F106, F107, F108, F109, F110, F111, F112, F113, F114, F115, F116, F117, F118, F119, F120]
estado: "Síntesis de estudio e investigación; cifras fieles al corpus, no verificadas con fuente primaria"
documento_hermano: "Conocimiento_acumulado_grafos.md"
documento_simulador: "../canbus-sim.md"
consolida: "conocimientos_acumulados.md + conocimiento_acumulado.md + conocimiento_acumulado + Conocimientos_generales_en_baterías.md + patron_presentaciones_didacticas.md + Mapas.md"
---

# Conocimiento acumulado

Este documento reúne **lo que la carpeta sabe**: qué contiene, qué se aprendió del seminario, qué se aprendió al reconstruirlo y qué queda abierto. No es un resumen de diapositivas: es el estado base del conocimiento al 25 de noviembre de 2026, actualizado en §72 (02-01-2027), con trazabilidad a las fuentes y separación explícita entre **dato**, **inferencia** y **conjetura**.

La versión en grafo de este mismo conocimiento está en [`Conocimiento_acumulado_grafos.md`](Conocimiento_acumulado_grafos.md).

**Consolidación del 29 de noviembre de 2026.** Esta carpeta tenía siete archivos con solapamientos y cifras desactualizadas. Se fusionaron en **dos**: este documento (conocimiento narrado) y su grafo hermano (conocimiento estructurado). El detalle de qué se absorbió y qué se corrigió está en §3.6 y §16. Las reglas de citación y confianza son las del sistema original: `[F#·s##]` diapositiva, `[F#·n##]` notas del orador, `[F#·p##]` página. Confianza **A** = explícito en la fuente, **B** = inferencia directa, **C** = interpretación o cálculo.

---

## 0 · Las trece ideas que ordenan todo

1. **Un vehículo de nueva energía (NEV) no es «un coche con otro motor».** Cambia la arquitectura de propulsión, la distribución de energía, el freno, la climatización y hasta la norma de seguridad ([F30·s06]).
2. **La cadena de energía es única y se puede dibujar de memoria:** red → OBC → batería → PDU → MCU → motor → reductor → ruedas; y de vuelta al frenar ([F30·s17]).
3. **La batería no guarda electrones: guarda una reacción.** Guarda iones de litio en una estructura; los electrones circulan por fuera ([F31·s04]).
4. **Capacidad no es energía.** Sin voltaje no hay kWh; comparar autonomías en Ah es comparar depósitos sin mirar la altura ([F31·s15]).
5. **El C-rate normaliza el esfuerzo**: no es una corriente fija, es una propiedad intensiva de la celda ([F31·s18] [F31·s22]).
6. **La carga rápida la impone la celda, no el cargador.** El protocolo CC-CV y el *derating* térmico explican por qué el último 20 % tarda tanto ([F31·s21]).
7. **La autonomía es un cálculo, no un folleto.** Cuatro resistencias, eficiencias en cascada y una ventana útil de batería ([F30·s24] [F30·s25]).
8. **El freno regenerativo es limitado por física, por SOC y por temperatura**; el freno hidráulico sigue siendo la garantía de seguridad ([F30·s31] [F30·s32]).
9. **La alta tensión no se enciende sola.** La red de 12 V despierta al VCU, el VCU cierra los relés y la PDU precarga el condensador ([F30·s26] [F30·s28]).
10. **El mercado se explica por precio de entrada, escala y política**, no por la superioridad técnica aislada ([F1·s36] [F1·s37] [F3·s06]).
11. **México se electrifica por la puerta del híbrido**, y eso convierte la posventa técnica en la oportunidad inmediata ([F1·s39]).
13. **El conocimiento tiene dos mitades:** el corpus que se estudia y la plataforma que lo sirve. Ninguna se sostiene sola: las cifras sin software no se usan, y el software sin cifras citadas no se puede auditar ([F42·§21]).
12. **La norma mexicana es tecnológicamente neutra y tiene un vacío energético**: no regula baterías, carga ni reciclaje ([F19·p08] [F20·p01]).

---

## 1 · La carpeta como sistema

### 1.1 Inventario

| Carpeta / bloque | Archivos | Tamaño | Qué es | Papel en el conocimiento |
|---|---:|---:|---|---|
| Raíz | 24 (16 originales + 6 generados + 2 externos) | 700,8 MB | 7 presentaciones del seminario, 3 versiones didácticas en PPTX y PDF, oficio, plantilla, contactos, `Simulador.zip` y dos prompts añadidos durante la sesión | Fuente primaria y entregables |
| `Analisis_NEV/` | 60 | 6,1 MB | 10 documentos de análisis, 14 grafos, corpus, figuras, validador y DOCX de integración | **Memoria estructurada del proyecto** |
| `Carreras/` | 166 | 37,4 MB | 3 carreras, 139 temarios, retículas y perfiles, manifiesto | Base curricular verificable |
| `Normatividad/` | 7 | 3,2 MB | LGMSV, NOM-194, lineamiento de especialidades, procedimiento TecNM, nota CDMX | Marco legal y académico |
| `Notas del curso/` | 148 | 34,7 MB | 4 desarrollos tecnológicos (bancos, base móvil, simulador), patente, planos 3D, fotos FSAE | Activos de taller y transferencia |
| `_work/` | 54 | 2,2 MB | Scripts `deckkit`, partes de 4b, extractores y utilidades | **Cómo se construyó** la versión didáctica 4b |
| `_work_bateria/` | 58 | 4,7 MB | Misma arquitectura para 9b + 36 imágenes | **Cómo se construyó** la versión didáctica 9b |
| `_work_bms/` | 28 | 2,6 MB | Arquitectura para 12-14b, `bkit`, 4 partes y assets | **Cómo se construyó** la versión didáctica del BMS |
| **Total** | **545 archivos (486 originales + 59 de trabajo)** | **791,8 MB** | | |

> **Nota de consolidación.** La carpeta `Conocimiento acumulado/` ya no forma parte del inventario anterior: quedó reducida a estos dos documentos. Su contenido previo está absorbido aquí y en el grafo.
>
> **Estado vigente (02-01-2027).** El inventario de esta tabla es histórico (25-11-2026). El contenido de Electromovilidad vive en `Curso 04 - Aprender Electromovilidad/`; `Notas del curso` tiene **148 archivos / 34,73 MB** y `Simulador` **8 258 archivos / 275,49 MB** (sin `.git`). No existen ya `Simulador/rea/` ni el proyecto C#; el balance completo está en §63.

**Composición por tipo:** 169 PDF, 97 JPG, 62 MD, 42 SLDPRT, 40 PNG, 42 PY, 19 DOCX, 12 PPTX, 18 PYC, 10 FRM, 5 FRX, 5 LOG, 4 TXT, 3 JSON, 2 VBW, 2 VBP, 2 SLDASM, 2 CSV, 2 EXE, 2 DWG, 1 XLSX, 1 HTML, 1 GIF, 1 SCC, 1 ZIP.

> **Material CAN BUS incorporado en v2.4** (no computado en el inventario anterior, que no incluía `Diapositivas chinas/`): **15 archivos, 11,1 MB** en `Diapositivas chinas/CAN BUS/` (matriz `.xls`, ejercicio IDR `.docx`, guía de instalación y el paquete CANTest con sus drivers) y la presentación **`12 Motor de tracción - cableado y bus CAN.pptx`** (13,0 MB, 37 láminas). Se registran como **F51–F54** y se desarrollan en §27.

> **Material de motor y taller incorporado en v2.5** (03-12-2026): ocho decks nuevos en
> `Diapositivas chinas/` — **15–18** tipos de motor (Liu Xinlei) y **19–22** pruebas y mantenimiento
> (Fu Wenjun) — con sus versiones didácticas `15–22 … - versión didáctica` (`.pptx` + `.pdf`) en
> `Diapositivas didácticas/`. Se registran como **F55–F63** y se desarrollan en §28 y §29. Además,
> el módulo de software **SimuCANBus** (`Simulador/SimuCANBus/`, React+TS+Vite) materializa el
> simulador de red CAN especificado en `canbus-sim.md` (§21.8).
>
> **Arquitectura MariaDB, despliegue productivo endurecido e ingeniería inversa de CANTest en v2.6–v2.7** (03-12-2026):
> (1) esquema relacional **MariaDB 12.3.4** (`BDD Design/`, 87 tablas, 5 vistas, 1 058 filas verificadas en vivo) registrado como **F64** (§30);
> (2) auditoría y endurecimiento integral en producción (`https://didaktikos.com.mx`: Ubuntu 26.04.1, UFW, Fail2ban, SSH solo llave, Nginx con CSP `script-src 'self'` y `session-gate.js`, API Node.js 22, banco de evaluación 100 % en servidor y MariaDB sin `test`) registrado como **F65** (§31);
> (3) análisis estático de solo lectura sobre `C:\Program Files (x86)\CANTest` con REA `7.0.0` + Ghidra `12.2` (28 PE + 14 binarios descompilados, 1 194 registros REA, 26,97 MB), reconstrucción completa de **SimuCANBus** con Web Serial API (5 protocolos), bus EV virtual y compilación IIFE clásica integrada como tarjeta protegida en `Simulador/hub.html`, registrado como **F66** (§21.8 y §27.8.1).

**Material incorporado en v2.8** (04-12-2026). Dos fuentes nuevas y una capa documental que ya existía
en disco pero no estaba registrada:

| Fuente | Qué es | Registro |
|---|---|---|
| `Diapositivas chinas/5.pptx` | **30 láminas**, 8,1 MB, docente Fu Wenjun: tecnología del conjunto de **eje de tracción eléctrica integrado** (motor + reductor + diferencial + eje) | **F67** (§32) |
| `Diapositivas chinas/Diagrama eléctrico del Huawei AITO M7 (Versión de Conducción Inteligente).zip` | **278 PDF en 5 secciones**, 129,9 MB: manual oficial de diagramas eléctricos del AITO M7 2023 (versiones 2WD/4WD, estándar y 智驾) | **F68** (§33) |

Además se documenta la **biblioteca de trabajo** que hasta ahora no aparecía en el inventario (§34):
cuatro libros en chino, la primera muestra de traducción con figuras restauradas (hoy superada por la
política de figuras generadas, §35), nueve prompts, 908 imágenes caracterizadas, 67 fotografías de campo,
el manual propio Tomo 1 y el paquete de estilos globales.

**Traducción editorial y biblioteca de skills en v2.9** (04-12-2026). El trabajo sobre los cuatro libros
dejó de ser una muestra de estilo y se convirtió en un método con reglas propias (§35):

| Qué | Resultado | Registro |
|---|---|---|
| Naturaleza real de los escaneos | 4 PDF bitonales, doble página, izquierda recortada 15 %, trama de 3–11 px | **F69** (§35.1) |
| Política de imágenes | tablas → estilo X · figuras → **generadas nuevas en español** · lo ilegible → incidencia | §35.3 |
| Muestra de `CHINO 3` | 5 páginas, 12 imágenes: 8 aprobadas, 1 excepción, 2 pendientes, 1 tabla VNE | §35.4 |
| Biblioteca de skills | **9 skills** en formato `SKILL.md`, instaladas en DeepSeek y Antigravity | **F70** (§35.6) |
| Prompt para Antigravity | brief de 11 fases para correr los 4 libros fuera de este entorno | §35.7 |

**Bloque de gestión del vehículo y electrónica de potencia, y renumeración 00–31 en v2.10** (ampliada a 00–39 en v2.14)
(07-12-2026). Llegaron nueve decks del curso de Fu Wenjun y con ellos se cerró el hueco que había
entre la batería y el motor:

| Qué | Resultado | Registro |
|---|---|---|
| Decks nuevos | **9**: VCU, gestión de energía, PDU, seguridad de alta tensión, OBC, carga rápida, CC/CC y 12 V, eje integrado y fallas del sistema de tracción | **F71–F78** (§36, §37) |
| Didácticas del bloque | **9 nuevas** `12b`–`18b`, `26b`, `27b` (`.pptx` + `.pdf`), notas en el 100 % de las láminas | **F79** |
| Renumeración | ambas carpetas pasan a **00–31 sin huecos** (y a **00–39** desde v2.14), ordenadas por tema; los 23 originales y las 17 didácticas se renumeraron con `_work/renombrado_v3.py` | §1.3 · Anexo E |
| Limpieza | 7 duplicados chinos de `7`–`13` y la copia cortada del manual del M7, a `_work/_papelera_20261207/`; la carpeta del manual pasa a `Manual AITO M7 2023 - diagrama eléctrico (ES)` | §33 |
| Cartera didáctica | **26 didácticas** (17 renumeradas y revisadas + 9 nuevas), todas con `.pptx` y `.pdf` y notas en el 100 % | Anexo E · §37.8 |

**Corpus visual puesto al día en v2.11** (08-12-2026). La biblioteca de imágenes dejó de ser parcial y de
estar descrita a ciegas:

| Qué | Resultado | Registro |
|---|---|---|
| Cobertura | **39 carpetas** `F##_slug` · **1 042 imágenes** · 348,5 MB | §34.5 |
| Archivos | **1 042** indexados (974 únicas vigentes + 68 heredadas) y **3 312 ocurrencias** | §34.5 |
| Caracterización | **224** imágenes descritas con visión (confianza A) y **96** marcadas `candidata_didactica` | §34.5 |
| Depuración | 28 archivos renombrados a la convención `s{slide}_{nn}_{slug}`; 20 grupos de repetidas entre decks registrados | §34.5 |
| Verificación | siete puertas automáticas en `_work/verificar_imagenes.py`, todas en verde | §34.5 |

**Material incorporado en v2.12** (08-12-2026): el deck **«Equipos e instrumentos para talleres»**
(13 láminas, 13 notas), que no estaba registrado y que cierra el inventario de taller con los equipos
comunes, los de combustión y los específicos de electrificados (**F80**); y el **banco de preguntas**
(§38) con su JSON, sus imágenes asociadas y su manifiesto de medios.

**Bloque de diagnóstico y fallas en v2.14** (10-12-2026). Llegaron siete decks más del curso de Fu Wenjun y
con ellos se cierra el temario: del equipo de taller al método de diagnóstico y de ahí a las fallas por
sistema.

| Qué | Resultado | Registro |
|---|---|---|
| Decks nuevos | **7** (32, 34–39): climatización, diagnóstico, lectura de diagramas, fallas de batería, de BMS, de motor/controlador y de distribución y carga | **F81–F87** (§39, §40) |
| Renumeración | `Diapositivas chinas/` pasa a **40 decks (00–39)**; el duplicado chino del deck 32 se retiró a la papelera | Anexo E |
| Didácticas | **8 nuevas** (32b–39b) con **3–4 láminas de imagen real** cada una | **F88** (§40.5) |
| Corpus | **40 carpetas · 1 042 archivos · 3 312 ocurrencias · 365,5 MB · 263 candidatas** | §34.5 |
| Banco | **209 reactivos** (177 + 32 de los temas 32–39; 8 hotspots retirados sin imagen) | §38 |

**Material incorporado en v2.16** (10-12-2026): las **seis didácticas que faltaban** —temas **00, 01, 02,
03, 04 y 07**— generadas con el motor `_work_didacticas` (16–21 láminas, notas en todas, figuras del
corpus y PDF pareja). Con ellas la cartera didáctica queda **completa: 40 de 40**. Se registran como **F89**.

**Material incorporado en v2.18** (11-12-2026): el **paquete del piloto psicométrico**. Quedan en
`Conocimiento acumulado/` los tres artefactos que consume el sitio y que se copian idénticos a
`Simulador/Conocimiento acumulado/`:

| Archivo | Contenido |
|---|---|
| `banco_preguntas.json` | banco v2 con 217 reactivos, 10 opciones y 3 correctas |
| `fallas_y_soluciones.json` | 114 fallas con AMEF, causas, pruebas, acciones y 36 imágenes |
| `Piloto_psicometrico.md` | diseño del piloto, criterios y calendario |
| `AMEF_guia.md` | método AMEF, escalas y errores frecuentes |
| `tipos_pregunta.xml` | contrato de los cinco tipos de reactivo |

Las **cinco formas** del piloto (A–E, 20 anclas, 217 reactivos cubiertos) viven en
`_work/piloto/formas.json`; el analizador, en `_work/piloto/analizar_piloto.py`. El servidor publica el
piloto con `Simulador/api/lib/piloto-routes.mjs` y la página `Simulador/eval/piloto.html`.

**Material incorporado en v2.19** (17-12-2026). Tres naturalezas nuevas, integradas según su tipo:

| Qué | Resultado | Registro |
|---|---|---|
| Decks nuevos | **8** (40–47): PHEV, EREV, normas de reparación, camión de volteo 25 t, chasis X-by-Wire, frenado, reglamento FSAE y plantas de VE en México; renumerados con dos fases; 3 duplicados a la papelera | **F91–F98** (§42–§45) |
| Documentos Word | marco normativo (docx+pdf), paquetes formativos por carrera y 15 fotos de laboratorio; renombrados y reubicados | **F100–F101, F104** |
| Manual AITO M7 | carpetas y 279 PDF renombrados al español; **texto traducido a un árbol ES**; manual de reparación de 6 200 p. (solo índice traducido); didácticas de guía y contenido | **F102–F103, F105** (§46) |
| Didácticas | **13 nuevas**: 40b–47b (con imágenes), D01–D03 (documentos) y M01–M02 (manual) | **F99, F105** |
| Banco | 217 → **257 reactivos** (módulos 40–47) | §38 |


**Uniformización y enriquecimiento de las didácticas en v2.22** (20-12-2026). Las **53 didácticas** quedaron
bajo un único patrón (el del motor `_work_didacticas/engine.py`, §17):

| Qué | Resultado | Registro |
|---|---|---|
| Legadas reescritas | **9** (05, 06-07, 08, 09, 10, 11, 19, 20, 21) pasaron de 13–69 láminas heterogéneas al patrón compacto de 13–15 | **F106** |
| Imágenes por etiqueta | **17** decks del motor sin figuras (12–18 y 22–31) y las 9 reescritas recibieron 3–4 láminas `figura` con imágenes del corpus seleccionadas por `etiquetas` | F106 · §34.6 |
| Verificación | 53 `.pptx` + 53 `.pdf`, notas en el 100 %, auditoría 0 avisos | §17 |

### 1.2 Cómo está organizado el conocimiento### 1.2 Cómo está organizado el conocimiento

```
Carpeta raíz
├─ Fuente original (PPTX chino/español) ──► corpus_NEV.md ──► 13 grafos ──► documentos 00-09
├─ Versiones didácticas (4b, 9b, 12-14b) ► _work / _work_bateria / _work_bms ──► PPTX + PDF + notas
├─ Carreras (temarios) ───────────────────► G11 ──► 06_curriculo.md ──► propuesta de módulo NEV
├─ Normatividad ──────────────────────────► G12 ──► 07_normativa.md ──► cumplimiento y vacíos
└─ Notas del curso (patentes, simulador) ─► activos de laboratorio y transferencia
```

La carpeta tiene **tres capas de conocimiento** y conviene no confundirlas:

| Capa | Qué contiene | Quién la produjo | Cómo se verifica |
|---|---|---|---|
| **Fuente** | Material del Dr. Liu Xinlei, oficio, normas, temarios | Terceros | Cita directa |
| **Análisis** | Corpus, grafos, documentos 00-09, DOCX | Este proyecto | Validador + aritmética |
| **Didáctica** | Versiones 4b, 9b y 12-14b; guiones, diagramas, ejercicios | Este proyecto | Coherencia con la fuente + revisión de diapositivas + render de control |

### 1.3 Registro de fuentes (ampliado)

| ID | Documento | Volumen | Uso |
|---|---|---|---|
| F1 | Conceptos básicos y situación actual del desarrollo industrial de los NEV | 41 diapositivas | Fuente principal de mercado, historia y política |
| F2 | Fundamentos de electricidad y electrónica de NEV | 33 diapositivas | Curso técnico de dispositivos y taller |
| F3 | Introducción a modelos NEV (español) | 23 diapositivas | Modelos, precios y marcas |
| F4 | Perfil profesional de Liu Xinlei | 11 diapositivas | Trayectoria y proyectos del ponente |
| F5 | Oficio M00.3/1166/2026 | 1 página | Contexto institucional |
| F6 | Plantilla de participantes | 2 hojas | Catálogo de niveles; datos personales excluidos |
| F7–F17 | 11 temarios de especialidades | 201 + 9…12 páginas | Análisis curricular |
| F18–F22 | Nota CDMX, LGMSV, NOM-194, cap. 19 y PO-007 | 1–102 páginas | Normatividad y marco académico |
| F23–F28 | 6 temarios de asignaturas | 9–15 páginas | Nivelaciones de la propuesta ISIC |
| F29 | Capítulo 19 + anexos XXXVIII-XLI | 19 páginas | Expediente de integración |
| **F30** | **4b. Estructura y funcionamiento de VNE — versión didáctica** | **50 diapositivas** | **Nuevo: arquitectura, cadena de energía, HEV/EREV/FCEV** |
| **F31** | **9b. Batería de potencia — versión didáctica** | **69 diapositivas** | **Nuevo: magnitudes, estructura, químicas, C-rate, pila, estado sólido** |
| **F32** | **9-11 动力电池 (original chino)** | **100 diapositivas** | Fuente de F31 |
| **F33** | Simulador VB «Sistema de simulación y aprendizaje de VE» (Zhang Qi) | 10 formularios + 2 proyectos | Activo didáctico y modelo de simulación |
| **F34** | Patentes y modelos de utilidad del banco (CN201721646858 / CN208507066U y familia; ver §63) | 4 desarrollos | Activos de laboratorio y transferencia |
| **F35** | **12-14. Sistema de Gestión de Batería (BMS) de Vehículos de Nueva Energía** | **45 diapositivas** | **Fuente original del tema BMS** |
| **F36** | **12-14b. Sistema de gestión de batería (BMS) — versión didáctica** | **59 diapositivas + PDF** | **Rediseño didáctico: 4 bloques, diagramas, casos y taller** |
| **F37** | **4. Estructura del vehículo completo y principio de funcionamiento de VNE** | **76 diapositivas** | **Original de F30 (4b): composición del BEV, tres eléctricos, modos de tracción, ciclos NEDC/CLTC/WLTC, recuperación de frenado, HEV/EREV/FCEV** |
| **F38** | **5-8. Sistema de alta tensión y normas de operación de VNE** | **33 diapositivas** | **Nuevo: plataformas 400 V/800 V, componentes AT, protecciones (HVIL, aislamiento, descarga), PPE con margen 1,5×, protocolo de corte de energía** |
| **F39** | **1. Introducción a vehículos eléctricos de baja velocidad** | **19 diapositivas** | **Nuevo: LSEV chinos (Xingyuan, Panda mini, Little Ant, Zhidou), precios y autonomías; oportunidad de negocio en México** |
| **F40** | **Balanceo de celdas (ES)** | **2 diapositivas** | **Nuevo: regla de balanceo N=S; casos Wuling 26S1P y Audi e-tron 108 resistencias** |
| **F41** | **5-8b. Balanceo de celdas y sistema de alta tensión — versión didáctica** | **56 diapositivas + PDF** | **Rediseño unificado de F38 y F40: cuatro bloques (balanceo, alta tensión, PPE, operación), 24 imágenes y notas en todas las láminas** |
| **F42** | **Este par de documentos consolidados** | **2 documentos** | **Proyecto de software (Didaktikos, E-Prix, Battery Lab, REA), marco legal y mapas de despliegue (§21–§23)** |
| **F43** | **8. Tecnología de motor de tracción y control de VNE (original)** | **8 diapositivas** | **Sistema de refrigeración del motor/MCU, Geely Emgrand EV300 y norma térmica vigente 1 mar 2025 (archivo truncado respecto al título)** |
| **F44** | **15-16. Enfriamiento, inspección y mantenimiento de la batería de potencia (original)** | **25 diapositivas + 6 notas** | **4 modos de enfriamiento (natural, aire, líquido, directo), Volt/Tesla/Toyota, 6 componentes térmicos y mantenimiento Diario / Nivel A / Nivel B** |
| **F45** | **17-18. Proceso de desmontaje y montaje del paquete de batería de potencia y puntos clave de seguridad (original)** | **30 diapositivas + 30 notas** | **SOP de taller: 5 reglas de hierro, 6 pasos de desmontaje, 6 de montaje, 4 de verificación de encendido, 7 líneas rojas y responsabilidad conjunta** |
| **F46** | **8b. Tecnología de motor de tracción y control de VNE — versión didáctica** | **46 diapositivas + PDF** | **Rediseño en 4 bloques: PMSM/IM/SRM, MCU/FOC/MTPA (corpus + ampliación C), 100 % de F43 (refrigeración, Geely EV300, norma 1 mar 2025) y taller 120 kW** |
| **F47** | **15-16b. Enfriamiento, inspección y mantenimiento de la batería — versión didáctica** | **48 diapositivas + PDF** | **Rediseño en 4 bloques de F44: 4 modos de enfriamiento, casos Volt/Tesla/Toyota, 6 dispositivos, mantenimiento Diario/Nivel A/Nivel B, taller 2C y checklist** |
| **F48** | **17-18b. Desmontaje y montaje del paquete de batería y seguridad — versión didáctica** | **48 diapositivas + PDF** | **Rediseño en 4 bloques de F45: 5 reglas de hierro, preparación <36 V, 6 pasos desmontaje, 6 montaje con patrón diagonal, 4 verificaciones, 7 líneas rojas y checklist 16 pts** |
| **F49** | **1. Tecnología de motor de tracción y control de VNE (original complementario)** | **55 diapositivas** | **Original completo del temario del título: historia del motor, ventajas frente a combustión, entorno y requisitos, estructura del sistema de propulsión, tipos de motor (DC, asíncrono, PMSM, SRM), tendencias (multimotor/hub motor, 3/4/6/7 en uno), indicadores de desempeño y coincidencia (matching) del motor. Complementa a F43 (refrigeración y norma 2025)** |
| **F50** | **1b. Tecnología de motor de tracción y control de VNE — versión didáctica** | **35 diapositivas + PDF** | **Rediseño didáctico construido desde F49: 5 bloques (historia/ventajas, entorno/requisitos, estructura, tipos/tendencias, indicadores/matching), notas en las 35 láminas, ejercicio guiado y checklist** |
| **F51** | **12. Motor de tracción - cableado y bus CAN** | **37 diapositivas** | **Nuevo: cableado del motor y del MCU (resolutor TE 368537-1, CANA interno / CANB externo), origen del bus, fundamentos CAN (niveles, tramas, DLC, CRC, ACK, EOF, terminación 120 Ω), sistemas numéricos bin/hex, registros IDR y caso VCU/MCU (0x5EE/0x6FF, 50 ms, 500 kb/s)** |
| **F52** | **Matriz de comunicación VCU-MCU** | **1 hoja de datos + 1 hoja de leyenda** | **Nuevo: la trama semilla `VCU_MCU`, 20 ms, 8 bytes, extendida `0xC07F0A7`/`0xC07F1A7`, con 12 señales y sus columnas de byte, bit absoluto, longitud, factor, offset, mínimo, máximo, valor inválido (SNA) y unidad** |
| **F53** | **Ejercicio de registros de identificador** | **1 DOCX (82 párrafos, 65 con texto, + 3 tablas)** | **Nuevo: mapeo ID28–ID0 más SRR/IDE/RTR en IDR0–IDR3 y ejercicio resuelto `0xEAF96F5C → 0x57 / 0xDA / 0xDE / 0xB8`** |
| **F54** | **Software de laboratorio CANTest V2.33 + drivers USB-CAN** | **13 archivos, 11,05 MB** | **Nuevo: CANTest (ZLG, 2004–2016), drivers USBCAN (WDM/W64, INF, CAT), `ControlCAN.dll`, `ECanUsb.dll`, `CHUSBDLL.DLL`, guía de instalación en español y manual de uso traducido: filtro RX, envío avanzado (100 tramas), replay `.CAN`, DBC Intel/Motorola con J1939, carga de bus, tramas de error** |

| **F55** | **15. Motor de CC con escobillas** | **36 diapositivas** | **Nuevo: Capítulo 2 del temario de motor de Liu Xinlei — construcción y principio de funcionamiento del motor de CC con escobillas** |
| **F56** | **16. Motor de CC sin escobillas (BLDC)** | **24 diapositivas** | **Nuevo: clasificación, estructura, principio de funcionamiento y características del BLDC** |
| **F57** | **17. Motor asíncrono de CA** | **43 diapositivas** | **Nuevo: construcción, principio y operación del motor asíncrono de corriente alterna (jaula/bobinado)** |
| **F58** | **18. Motor síncrono de imanes permanentes (PMSM)** | **29 diapositivas** | **Nuevo: visión general, estructura, principio de funcionamiento y tecnología de control del PMSM** |
| **F59** | **19. Prueba del aislamiento de devanados** | **30 diapositivas** | **Nuevo (Fu Wenjun): técnicas de prueba del aislamiento, los devanados y el desempeño del motor** |
| **F60** | **20. Pruebas de circuitos del controlador** | **28 diapositivas** | **Nuevo (Fu Wenjun): señales de falla y pruebas de circuitos del controlador (MCU) del motor** |
| **F61** | **21. Desmontaje y montaje de componentes mecánicos** | **30 diapositivas** | **Nuevo (Fu Wenjun): desmontaje, montaje e inspección de componentes mecánicos del motor de tracción** |
| **F62** | **22. Reductor y diferencial** | **30 diapositivas** | **Nuevo (Fu Wenjun): estructura y principio de funcionamiento del reductor y el diferencial del VE** |
| **F63** | **15b–22b — versiones didácticas de motores y taller** | **8 decks `.pptx` + 8 `.pdf`** | **Rediseños didácticos de F55–F62 generados el 03-12-2026 en `Diapositivas didácticas/`: CC con escobillas, BLDC, asíncrono, PMSM, aislamiento, controlador, mecánica y reductor** |
| **F64** | **Arquitectura e implementación de base de datos relacional MariaDB (`BDD Design/`)** | **7 archivos + BD `simulador` en vivo** | **Matriz de trazabilidad Sitio→BD, 9 diagramas ER, DDL de 87 tablas y 5 vistas en MariaDB 12.3.4 (`simulador_vehiculos_nuevas_energias`), catálogos reales (fuentes, 12 artículos wiki, 60 conceptos, 60 preguntas, 240 opciones, 10 dinámicas, Anexo D), datos congruentes (1 058 filas), 10 consultas de validación y plan de transición API (§30)** |
| **F65** | **Despliegue productivo, auditoría y endurecimiento de seguridad integral (`didaktikos.com.mx`)** | **SO Ubuntu 26.04.1 + Nginx + `api/` + `SimuCANBus/` + `eval/` servidor + MariaDB** | **Nuevo (v2.6, 03-12-2026): firewall UFW, Fail2ban (`sshd`/`sshd-session` + Nginx), parches de seguridad, hardening SSH/sysctl/systemd, CSP estricta `script-src 'self'` con `session-gate.js` y `eprix-boot.js`, ocultamiento de cuentas privilegiadas en `login.html`, bloqueo Nginx de `SimuCANBus/src` y `/eval/data/`, migración del banco y calificación de exámenes 100 % al servidor (`api/lib/eval-bank.mjs`) y eliminación de la BD `test` y permisos `PUBLIC` en MariaDB (§31)** |
| **F66** | **Ingeniería inversa estática de CANTest v2.33 y reconstrucción web `SimuCANBus`** | **14 Evidence Bundles REA (1 194 reg., 26,97 MB) + app React/TS/Vite** | **Arquitectura 5 capas, APIs `__stdcall` (`VCI_*`/`CI_*`/`PLUGIN_*`), protocolos USB/CANET-13B/`.can`/DBC/SJA1000, reconstrucción `SimuCANBus` con Web Serial API e integración protegida en `Simulador/hub.html` (§21.8 y §27.8.1)** |
| **F67** | **5. Tecnología del conjunto de eje de tracción eléctrica integrado** | **30 diapositivas** | **Nuevo (Fu Wenjun): definición y ventajas del e-axle, cadena batería-inversor-motor-reductor-diferencial, componentes, integración «3 en 1» a «varios en uno», NVH, casos Tesla/BYD/Hande Axle, tendencias 800 V/SiC y salidas profesionales** |
| **F68** | **Diagrama eléctrico del Huawei AITO M7 (versión de conducción inteligente, 2023)** | **278 PDF en 5 secciones · 129,9 MB** | **Nuevo: manual de producción con símbolos y códigos, 86 documentos de conectores, 28 de cajas y fusibles, 129 circuitos de sistema (BMS, PDU, GCU, motor, HVIL, AT, 6 buses CAN) y 28 puntos de masa** |
| **F69** | **Los cuatro libros de texto chinos (`libros de chino/`)** | **4 PDF · 739 páginas · 136,9 MB** | **Nuevo (v2.9, 04-12-2026): CHINO 1 (204), chino 2 (286), CHINO 3 (99) y CHINO4 (150); escaneos bitonales a doble página; CHINO 3 = 新能源汽车动力蓄电池. Base de la traducción editorial y de la generación de figuras (§35)** |
| **F70** | **Biblioteca de skills del proyecto (`SKILL/`)** | **9 skills · instalador dual** | **Nuevo (v2.9): traducción, escaneos, tablas VNE, figuras, glosario, diapositivas y generación de imágenes; formato `SKILL.md` compatible con DeepSeek (`.dsh/skills/`) y Antigravity (`.agents/skills/`) (§35.6)** |
| **F71** | **27 Estructuras y fallas del sistema de tracción** | **30 diapositivas + 30 notas** | **Nuevo (v2.10, Fu Wenjun): composición del sistema de tracción (motor, MCU, reductor, enfriamiento), mapa de fallas por componente, proceso de diagnóstico, multímetro y cuatro casos resueltos (§36)** |
| **F72** | **12 VCU - funciones y estrategias de control** | **31 diapositivas + 31 notas** | **Nuevo (v2.10, Fu Wenjun): la VCU como centro de decisión, hardware (AURIX/S32K), cinco funciones (intención del conductor, energía, tracción y frenado, energización, diagnóstico), estrategias EMS y de par en lazo cerrado, red CAN y tendencias (§37.1)** |
| **F73** | **13 Gestión de la energía y modos de funcionamiento** | **29 diapositivas + 29 notas** | **Nuevo (v2.10, Fu Wenjun): EMS, los tres sistemas eléctricos, modo EV, frenado regenerativo, casos Tesla (pedal único) y BYD DM-i, estimación de SOC, balanceo y diagnóstico (§37.2)** |
| **F74** | **14 PDU - estructura y circuito de alta tensión** | **32 diapositivas + 32 notas** | **Nuevo (v2.10, Fu Wenjun): la PDU como «corazón eléctrico», barras colectoras, relés, fusibles, HVIL y shunt; secuencia de precarga, curvas V1–V3 y diagnóstico de fallas (§37.3)** |
| **F75** | **15 Seguridad del sistema de alta tensión** | **35 diapositivas + 35 notas** | **Nuevo (v2.10, Fu Wenjun): umbral de alta tensión (CC > 60 V / CA > 38 V), relés K1/K2/K3, fusibles de 500–1 000 V y > 20 kA, red de protección, caso de desenergización tras colisión y EPP (§37.4)** |
| **F76** | **16 OBC y sistema de carga lenta** | **28 diapositivas + 28 notas** | **Nuevo (v2.10, Fu Wenjun): diferencia CA/CC, seis pasos de la carga lenta, OBC de 3,3/6,6/11 kW con 94–96 % de eficiencia, PFC, LLC, PWM y protocolo CAN/CP (§37.5)** |
| **F77** | **17 Carga rápida de CC** | **25 diapositivas + 25 notas** | **Nuevo (v2.10, Fu Wenjun): el cargador fuera del vehículo, módulo de potencia, «diálogo de energía» BMS↔cargador, GB/T 20234.3, GB/T 27930, CCS y CHAdeMO (§37.6)** |
| **F78** | **18 Convertidor CC-CC y red de 12 V** | **29 diapositivas + 29 notas** | **Nuevo (v2.10, Fu Wenjun): los dos equipos (AT de 300–800 V y BT de 12 V), buck aislado de cuatro pasos, > 95 % de eficiencia, 13,5–14,5 V, BCM y las cuatro condiciones de operación (§37.7)** |
| **F79** | **12b–18b, 26b, 27b — didácticas del bloque nuevo** | **9 decks `.pptx` + 9 `.pdf`** | **Nuevo (v2.10): versión didáctica compacta de F72–F78 y de F71, con portada, mapa, 7–8 láminas de contenido, errores, autoevaluación y cierre; notas en el 100 % (§37.8)** |

| **F80** | **Equipos e instrumentos para talleres de vehículos de combustión y electrificados** | **13 diapositivas + 13 notas** | **Nuevo: cuatro categorías (comunes, combustión, electrificados y resumen) con elevador, escáner OBD, alineador 3D, recuperadora de refrigerante, manómetros, analizador de gases, medidor de aislamiento, escáner de batería y ecualizador de celdas** |
| **F81** | **32 Aire acondicionado con bomba de calor y PTC** | **34 diapositivas + 34 notas** | **Nuevo (v2.14): ciclo de bomba de calor, PTC de alta tensión, compresor eléctrico, válvula de expansión y carga de refrigerante (§39.1)** |
| **F82** | **34 Enfoque de diagnóstico y equipos de diagnóstico** | **30 diapositivas + 30 notas** | **Nuevo (v2.14): método síntoma → DTC → medición → causa, escáner, multímetro, megóhmetro y casos BYD Tang DM-i / BAIC EV160 (§39.2)** |
| **F83** | **35 Lectura de diagramas eléctricos y circuitos** | **30 diapositivas + 30 notas** | **Nuevo (v2.14): los dos campos del circuito, símbolos, código de colores, tres formas de esquema y tres técnicas de lectura (§39.3)** |
| **F84** | **36 Fallas típicas del sistema de baterías** | **32 diapositivas + 32 notas** | **Nuevo (v2.14): desequilibrio de tensión, falla de comunicación del BMS, alarma térmica y HVIL, con herramientas y seguridad (§40.1)** |
| **F85** | **37 Fallas de comunicación del BMS y fallas de batería** | **27 diapositivas + 27 notas** | **Nuevo (v2.14): diagnóstico del bus CAN del BMS, pérdida de capacidad y reparación; siete pasos de desenergización (§40.2)** |
| **F86** | **38 Fallas del motor de tracción y su controlador** | **29 diapositivas + 29 notas** | **Nuevo (v2.14): rodamiento, rotor, devanado, IGBT, tarjeta de control y resolver; osciloscopio, megóhmetro y termografía (§40.3)** |
| **F87** | **39 Fallas del sistema de distribución y carga de alta tensión** | **27 diapositivas + 27 notas** | **Nuevo (v2.14): HVIL, aislamiento y contactor; fallas de carga (no carga, carga lenta, corte) y herramientas (§40.4)** |
| **F88** | **32b–39b — didácticas del bloque de diagnóstico y fallas** | **8 decks `.pptx` + 8 `.pdf`** | **Nuevo (v2.14): didácticas de 13–15 láminas con 3–4 láminas de imagen real cada una (§40.5)** |
| **F89** | **00b–04b y 07b — didácticas de perfil, fundamentos, modelos, LSV y balanceo** | **6 decks `.pptx` + 6 `.pdf`** | **Nuevo (v2.16): versiones didácticas compactas de F04, F01, F02, F03, F39 y F40; 16–21 láminas cada una, notas en el 100 % y figuras del corpus** |
| **F90** | **Base de fallas y soluciones (`fallas_y_soluciones.json`)** | **114 fallas · 7 sistemas · 59 componentes · 55 reglas** | **Nuevo (v2.17): destilado de F27, F36–F39, F71, F74–F75, F81–F87, L1–L4; AMEF con S/O/D/RPN/AP y árboles de diagnóstico** |
| **F91** | **40 Sistema híbrido enchufable - estructura y modos de funcionamiento** | **28 diapositivas + 28 notas** | **Nuevo (v2.19, Fu Wenjun): topologías serie/paralelo/mixta, seis modos (EV, serie, paralelo, directo, recuperación, carga), casos BYD DM-i y Geely Leishen Hi·X, fallas y seguridad (§42)** |
| **F92** | **41 Vehículo eléctrico de autonomía extendida y extensor de autonomía** | **27 diapositivas + 27 notas** | **Nuevo (v2.19): EREV vs BEV/PHEV, componentes del extensor (motor de combustión dedicado + generador), estrategia de arranque/parada y mantenimiento de SOC, tres fallas típicas (§42)** |
| **F93** | **42 Normas de reparación, mantenimiento y gestión de seguridad** | **27 diapositivas + 27 notas** | **Nuevo (v2.19): sistema chino de normas (GB/T 44510-2024), inspección de guantes, desenergización, flujo de mantenimiento, taller y cualificación profesional (§45)** |
| **F94** | **43 Camión de volteo eléctrico de 25 t - diseño** | **18 diapositivas + 18 notas** | **Nuevo (v2.19): caso de diseño 6×4; LFP 380 kWh, doble motor, pendiente ≥ 30 %, consumo ≈1,78 kWh/km en mina, GB/T 18386.2 (§44)** |
| **F95** | **44 Chasis X-by-Wire - estado del arte y tendencias** | **15 diapositivas + 15 notas** | **Nuevo (v2.19): EHB/EMB, dirección sin respaldo mecánico, suspensión y propulsión; mercado 46 600 → 117 100 M en 5 años; chasis por software (§43)** |
| **F96** | **45 Evolución del sistema de frenado del chasis** | **19 diapositivas + 19 notas** | **Nuevo (v2.19): materiales, rutas tecnológicas (fricción vs electrónico), demanda de mercado y cinco desafíos (§43)** |
| **F97** | **46 Reglamento FSAE China 2026** | **14 diapositivas + 14 notas** | **Nuevo (v2.19): FSCC/FSEC/FSAC, pruebas estáticas y dinámicas con puntuación, requisitos de autónomos y sanciones (§43)** |
| **F98** | **47 Plantas de vehículos eléctricos en México** | **9 diapositivas + 9 notas** | **Nuevo (v2.19): Kia Pesquería (EV3), Stellantis Toluca (Jeep Recon), JAC/Giant Motors (PHEV), BMW/VinFast/Olinia 2027, Tesla en pausa (§44)** |
| **F99** | **40b–47b — didácticas de los ocho decks nuevos** | **8 decks `.pptx` + 8 `.pdf`** | **Nuevo (v2.19): didácticas de 13–15 láminas con 3–4 láminas de imagen real cada una (§42–§44)** |
| **F100** | **Marco normativo de la electromovilidad en México (corte 2026-12-14)** | **DOCX 70 párrafos + PDF** | **Nuevo (v2.19): NOM, NMX, ISO y reglamentos aplicables a diseño, fabricación, pruebas y mantenimiento (§45)** |
| **F101** | **Paquetes formativos de normatividad por carrera** | **DOCX 94 párrafos** | **Nuevo (v2.19): ISC, Electromecánica e Industrial con su marco normativo (§45)** |
| **F102** | **Manual de reparación AITO M7 2023 (ADAS y estándar)** | **PDF · 6 200 páginas** | **Nuevo (v2.19): manual de taller completo; complementa a F68 (manual de diagramas) (§46)** |
| **F103** | **Texto traducido del manual AITO M7 (árbol ES)** | **279 `.md` en 5 secciones** | **Nuevo (v2.19): texto extraído con pypdf y traducido al español; sin URL ni token; el manual de 6 200 p. solo con índice (§46)** |
| **F104** | **Fotos del laboratorio de Federico** | **15 imágenes** | **Nuevo (v2.19): extraídas del DOCX y guardadas en `Fotografías del curso/`** |
| **F105** | **D01–D03 y M01–M02 — didácticas documentales y del manual** | **5 decks `.pptx` + 5 `.pdf`** | **Nuevo (v2.19): marco normativo, paquetes formativos, laboratorio, guía de lectura y contenido del manual (§45–§46)** |
| **F106** | **Uniformización y enriquecimiento de las 53 didácticas** | **9 reescritas + 17 con imágenes** | **Nuevo (v2.22): las 9 didácticas legadas se reescribieron con el motor compacto y se insertaron 3–4 láminas `figura` por etiqueta del corpus en los 17 decks del motor que no tenían imagen (§17)** |
| **F107** | **IGA V6 (2012) — Control tolerante a fallas de un robot hexápodo bajo el esquema de un generador central de patrones mediante el uso de agentes inteligentes** | **Tesis / examen predoctoral** | **Nuevo (v2.30): fuente rectora de Robótica Móvil (§55)** |
| **F108** | **Artículo CIINDET V8 — Uso de un algoritmo genético para producir un andar tolerante a fallas** | **Artículo** | **Nuevo (v2.30): base del módulo de optimización (§55)** |
| **F109** | **Simulador CNN operativo (2026) — código, README, prompts y pruebas** | **Paquete de software** | **Nuevo (v2.30): laboratorio de los 12 módulos (§55)** |
| **F110** | **Firmware `Master.c` (PIC18F2550 maestro; PIC16F887 esclavos)** | **Código mikroC** | **Nuevo (v2.30): implementación embebida (§55)** |
| **F111** | **Chua y Yang (1988), Cellular neural networks: Theory** | **Artículo clásico** | **Nuevo (v2.30): fundamento CNN (§55)** |
| **F112** | **Arena y Fortuna (2002), Analog cellular locomotion control of hexapod robots** | **Artículo clásico** | **Nuevo (v2.30): control de locomoción (§55)** |
| **F113** | **Yang y Kim (1998), Fault-tolerant locomotion of the hexapod robot** | **Artículo** | **Nuevo (v2.30): tolerancia a fallas (§55)** |
| **F114** | **Frasca, Arena y Fortuna (2004), Bio-Inspired Emergent Control of Locomotion Systems** | **Libro** | **Nuevo (v2.30): referencia de sistemas emergentes (§55)** |
| **F115** | **Isermann (2005), Model-based fault-detection and diagnosis: Status and applications** | **Artículo** | **Nuevo (v2.30): marco FDI (§55)** |
| **F116** | **Estado del arte 2026 del proyecto** | **Documento** | **Nuevo (v2.30): frontera de CPG y tolerancia a fallas (§55)** |
| **F117** | **Paquete local `Conocimiento acumulado CENDET`: 13 documentos de nivel raíz (4 archivos núcleo + guía, plan, estado e inventario)** | **Paquete documental** | **Nuevo (v2.42): conciliación, archivo delta y retiro; §69** |
| **F118** | **`04_INVENTARIO.xlsx` de CENDET: 568 fuentes, 7 079 pares de cadena de citas y 67 fuentes actuales** | **Control bibliográfico** | **Nuevo (v2.42): cifras verificadas de CENDET; §69** |
| **F119** | **`06_ESTADO_DEL_ARTE.md` de CENDET: control de hexápodos con CPG y tolerancia a fallas (2005–2026)** | **Documento** | **Nuevo (v2.42): estado del arte y problemas abiertos; §69** |
| **F120** | **Auditoría de la biblioteca de skills (02-01-2027): 19 generadas, 16 raíz, 5 plataforma, copias instaladas y espejo de `ddktks-ofuscate`** | **Auditoría** | **Nuevo (v2.43): normalización `ddktks-`; §70** |
> **Nota de nomenclatura.** Los materiales originales no traían los IDs F30–F40; se asignaron en este documento para conservar la trazabilidad. Quedan integrados al sistema sin renumerar los F1–F29.

---

## 2 · Contexto: un programa de cooperación, no un curso suelto

El oficio **M00.3/1166/2026**, firmado en Ciudad de México el **12 de noviembre de 2026** por la Secretaría de Extensión y Vinculación del TecNM, convoca al ITZ a designar docentes para el **Seminario de Formación Profesional para México con enfoque en Electromovilidad** ([F5·p1]):

| Elemento | Dato |
|---|---|
| Imparte | Universidad de Transporte de Shandong (UTS) |
| Sede | Instituto Tecnológico de Puebla (ITP) |
| Fechas | 18 de noviembre – 17 de diciembre de 2026 |
| Modalidad | Presencial |
| Organizan | Oficina Comercial de la Embajada de China, instituto de capacitación de funcionarios internacionales del Colegio Vocacional de Comercio Exterior de Shandong, AMEXCID |
| Designación | A más tardar el 13 de noviembre de 2026 |
| Propósito declarado | Transferencia de conocimiento y fortalecimiento de capacidades del TecNM |

**Lectura correcta:** no es un curso genérico, es **formación de formadores** dentro de un programa de cooperación técnica en ejecución ([F5·p1]). Esa lectura cambia la pregunta: no «¿qué aprendí?», sino **«¿qué puedo replicar y con quién?»**.

La carpeta fecha sus materiales principales el 19 de noviembre de 2026 (primer día del seminario) y las versiones didácticas el 23–25 de noviembre. El análisis, por tanto, se hizo **mientras el seminario ocurría**, no después.

---

## 3 · Método: cómo se produjo este conocimiento

### 3.1 Extracción y corpus

1. **Presentaciones** con `python-pptx`: formas, grupos, tablas y notas del orador; anclas `[F#·s##]` y `[F#·n##]`.
2. **Hojas de cálculo** con `openpyxl`; datos personales excluidos.
3. **PDF sin capa de texto** (oficio): render a PNG e inspección visual.
4. **Diapositivas visuales** (SmartArt): exportación e inspección para no perder el orden de lectura.
5. **Corpus normalizado**: `_trabajo/corpus_NEV.md` (≈ 87 KB, 1 020 líneas), fuente de todas las citas.

### 3.2 Sistema de grafos

- **14 archivos** (ontología + 13 grafos), **392 nodos** y **534 aristas**, **0 errores** de validación.
- Cada arista tiene relación tipada, confianza A/B/C y al menos una cita.
- Vocabulario cerrado de 20 relaciones: `ES_UN`, `PARTE_DE`, `USA`, `REQUIERE`, `HABILITA`, `LIMITA`, `COMPITE_CON`, `PRODUCE`, `REGULA`, `DEPENDE_DE`, `ANTECEDE_A`, `EVIDENCIA`, `CONTRADICE`, `BENEFICIA_A`, `ENCARECE_A`, `UBICA_EN`, `FORMACION_PARA`, `COLABORA_CON`, `ABORDA`, `GENERA`.
- **Regla de oro:** lo que no está en el catálogo de aristas, con cita, no forma parte del grafo.

El grafo consolidado de esta carpeta es [Conocimiento_acumulado_grafos.md](Conocimiento_acumulado_grafos.md) (G14 v2.17): **496 nodos y 704 aristas**, validado con 0 errores.

### 3.3 Validación

`validar_grafos.py` comprueba IDs únicos, integridad referencial, vocabulario, confianza, citas dentro de rango, Mermaid, nodos huérfanos y enlaces relativos. El informe está en `_trabajo/validacion.md`.

### 3.4 Producción didáctica

Las versiones 4b, 9b y 12-14b no son traducciones lineales: son **rediseños**.

| Métrica | 4b (F30) | 5-8b (F41) | 9b (F31) | 12-14b (F36) |
|---|---:|---:|---:|---:|
| Diapositivas originales | 76 | 33 + 2 | 100 | 45 |
| Diapositivas finales | 50 | 56 | 69 | 59 |
| Láminas oscuras (`#0A1830`) | 7 | 6 | 9 | 6 |
| Bloques | 4 | 4 (A–D) | 7 | 4 |
| Notas del expositor | 50 / 50 | 56 / 56 | 69 / 69 | 59 / 59 |
| Imágenes incrustadas | 31 | 24 | 19 | 11 |
| Palabras/lámina (prom. / máx.) | 143,7 / 229 | 166,8 / 253 | 150,6 / 230 | 154,6 / 208 |
| Ejercicios resueltos | Autonomía (232 km) | Regla N=S y PPE 1,5× | C-rate y 95S2P (208 km) | Ecualización (1 Wh) y Ah |
| Autoevaluación | 8 preguntas | 8 preguntas | 8 preguntas | 8 preguntas |

**Segunda generación producida bajo el estándar v2.1 (30 de noviembre de 2026):**

| Métrica | 8b (F46) | 15-16b (F47) | 17-18b (F48) |
|---|---:|---:|---:|
| Diapositivas originales | 8 (F43, truncado) | 25 + 6 notas (F44) | 30 + 30 notas (F45) |
| Diapositivas finales | 46 | 48 | 48 |
| Bloques | 4 | 4 | 4 |
| Notas del expositor | 46 / 46 | 48 / 48 | 48 / 48 |
| Imágenes / PDF exportado | 10 + PDF | 16 + PDF | 13 + PDF |
| Piso tipográfico / errores QA | 8,0 pt / 0 errores | 7,8 pt / 0 errores | 8,0 pt / 0 errores |
| Carpeta de construcción | `_work_motor/` | `_work_enfriamiento/` | `_work_desmontaje/` |

El código vive en `_work/deckkit.py` (paleta, tipografía, primitivas, cajas, tablas) y en `_work/part1.py`…`part4.py`; `build_deck.py` ensambla y guarda. La misma arquitectura se replicó en `_work_bateria/` y en `_work_bms/`. **Esto es conocimiento reutilizable:** cualquier tema nuevo del seminario puede producirse con el mismo kit y con el patrón §17 de este documento.

### 3.5 Reglas de confianza aplicadas

1. Ningún dato sin ancla.
2. Cifras en conflicto se conservan ambas, marcadas.
3. Conversiones de unidad explícitas y marcadas como cálculo.
4. Inferencias con confianza B o C, nunca A.
5. Notas del orador solo si no contradicen la diapositiva.
6. Datos personales fuera de todos los entregables.

---

### 3.6 Consolidación de noviembre de 2026

El 29 de noviembre de 2026 la carpeta se redujo de **siete archivos a dos**. La operación no fue un
resumen: fue una fusión con verificación.

| Archivo original | Destino | Qué aportaba |
|---|---|---|
| `conocimientos_acumulados.md` | Base de este documento (§0–§20 + anexos) | El corpus del curso, el método, el mercado, la norma y el currículo |
| `conocimiento_acumulado.md` | §21 y §22 | Arquitectura del software, REA, ingeniería inversa del legacy, E-Prix, Battery Lab, licenciamiento |
| `conocimiento_acumulado` (sin extensión) | Descartado | Subconjunto del anterior; no contenía párrafos únicos |
| `Conocimientos_generales_en_baterías.md` | Anexo D y cifras del Anexo A | Parámetros de simulación, materiales, celdas, fallas y umbrales |
| `patron_presentaciones_didacticas.md` | §17.6–§17.9 | Catálogo de 18 láminas, sistema visual, plantilla de notas, checklist y antipatrones |
| `Mapas.md` | §23 | Árbol FHS del servidor y mapa de sitio del simulador |
| `conocimientos_acumulados_grafos.md` | `Conocimiento_acumulado_grafos.md` | G14, ampliado con el clúster K |

**Correcciones aplicadas**

1. **Conteo de grafos.** El documento decía **244 / 355**; el grafo real tiene **300 / 431**. Se
   recalculó desde las tablas y se propagó a los cuatro lugares donde se citaba.
2. **Fuente F41.** Faltaba la versión didáctica unificada de alta tensión y balanceo (56 diapositivas).
3. **Unidades.** Se conserva la corrección del material original: la energía específica del supercondensador
   se expresa en **Wh/kg**, no en kWh/kg (Anexo D).
4. **Enlaces.** Todos los enlaces internos apuntan ahora a los dos documentos vigentes; ya no hay
   referencias a archivos eliminados.

## 4 · Marco conceptual: qué es un NEV y cómo se ordena

**Definición del corpus:** vehículo que usa combustibles no convencionales como fuente de energía e integra control avanzado de potencia y tracción ([F1·s04]). Es deliberadamente amplia: caben electricidad, hidrógeno e híbridos.

**Los cuatro rasgos declarados:** alta eficiencia, limpieza, inteligencia y —el que ordena todo— **económico**: el NEV es también una política industrial.

### 4.1 Cinco rutas y una escala

| Ruta | Fuente principal | ¿Se enchufa? | Quién mueve las ruedas | Compromiso |
|---|---|---|---|---|
| **BEV** | Red eléctrica | Sí | Motor eléctrico | Depende de batería y carga |
| **HEV** | Gasolina | Normalmente no | Ambos | No necesita infraestructura nueva |
| **PHEV** | Red + gasolina | Sí | Ambos | Doble sistema, doble costo |
| **EREV** | Red + gasolina | Sí | Motor eléctrico siempre | BEV con generador de emergencia |
| **FCEV** | Hidrógeno | No (relleno de H₂) | Motor eléctrico | Infraestructura de H₂ |

La escala no es «mejor a peor», es **dependencia de infraestructura**: HEV no requiere nada; PHEV un enchufe doméstico; BEV una red de carga; FCEV una red de hidrógeno. Eso explica por qué México es un mercado HEV ([F1·s39]).

### 4.2 Las tres capas

| Capa | Unidad | Pregunta | Dónde se ve |
|---|---|---|---|
| Dispositivo | IGBT, diodo, celda, sensor | ¿Conmuta? ¿Mide? ¿Resiste? | F2 / G03 |
| Sistema | Inversor, batería, motor, BMS, plataforma 800 V | ¿Autonomía, potencia, seguridad? | F1 / F30 / F31 |
| Mercado | Modelo, precio, cuota, política | ¿Se compra? ¿A qué ritmo? | F1 / F3 |

La cadena vertebral: **IGBT → inversor → plataforma 800 V → carga rápida → adopción → cuota de mercado** ([F2·s19] [F1·s21]). Ninguna capa se explica sola.

---

## 5 · El vehículo completo: arquitectura y funcionamiento (F37 original · F30 didáctica)

> **Nota de fuente (v1.2).** Esta sección citaba solo la versión didáctica F30 (4b). El original chino es **F37** (76 diapositivas) y aporta detalle que 4b condensó: ciclos de homologación NEDC/CLTC/WLTC ([F37·s23] [F37·s24]), cifras de recuperación de frenado ([F37·s45]) y la familia de híbridos por grado de hibridación y posición del motor ([F37·s54]–[F37·s70]). Se mantienen las citas F30 como referencia didáctica y se añade F37 donde el dato es del original.

### 5.1 La idea de fondo

Un auto de combustión es **una cocina**: quema combustible dentro del motor y el calor sobrante se va por el escape. Un NEV es **una casa con batería**: la energía llega por un cable o un tanque, se guarda y se usa con un interruptor. No hay un motor girando siempre; cada servicio tiene su propio motor eléctrico pequeño ([F30·s04]).

De ahí se deducen tres consecuencias que explican casi todo el temario:

1. **No hay vacío** → hace falta una bomba de vacío eléctrica para el freno.
2. **No hay calor gratis** → calefacción por resistencia PTC o bomba de calor.
3. **No hay correa** → A/C, dirección y bomba de agua tienen motor propio.

### 5.2 Qué desaparece y qué aparece en un BEV

| Desaparece | Aparece |
|---|---|
| Depósito y bomba de gasolina | Batería de potencia (cientos de celdas) |
| Escape y catalizador | Motor eléctrico + MCU |
| Embrague y caja de cambios multitramo | OBC y convertidor DC/DC |
| Motor de arranque y alternador | PDU (distribución de alta tensión) |
| Árbol de transmisión largo (en la mayoría) | VCU y BMS |

No es «el mismo coche con otro motor»: cambia toda la arquitectura ([F30·s06]).

### 5.3 Los seis bloques

| # | Bloque | Componentes | Función |
|---|---|---|---|
| 0 | Chasis + carrocería | Base estructural | Se conserva del auto tradicional |
| 1 | Sistema de motor de tracción | Motor, MCU, reductor, ruedas | Convierte electricidad en movimiento y viceversa |
| 2 | Sistema de fuente de energía | Batería, BMS, OBC, DC/DC | Almacena y acondiciona la energía |
| 3 | Controlador del vehículo | VCU | Decide y reparte |
| 4 | Sistema auxiliar | Dirección, A/C, freno, tablero, luces | Hace usable el vehículo |

Tres tipos de conexión entre bloques: **mecánica** (movimiento), **eléctrica** (corriente) y **de comunicación** (datos por CAN) ([F30·s07]). Es la regla para leer todos los diagramas.

### 5.4 Los tres grandes y los tres auxiliares

Los **三电 (sān diàn)**, «tres eléctricos»: batería, motor y sistema de control (VCU + MCU + BMS). Los auxiliares electrificados: dirección eléctrica, A/C eléctrico y frenado eléctrico ([F30·s08]). Siglas del cofre: **OBC** (cargador), **DC/DC** (baja a 12 V), **PDU** (reparte alta tensión).

### 5.5 Componente por componente

**Motor de tracción.** Es reversible por naturaleza: la misma máquina que empuja frena. Eficiencia ≈ 90–95 % frente a 30–35 % del motor de combustión ([F30·s10]). Entrega par desde 0 rpm y gira hasta ~15 000 rpm, por eso basta **una caja de una sola velocidad** ([F30·s20]).

**MCU (controlador del motor).** Tres capas: placa de control (cerebro, calcula PWM), placa de accionamiento (nervio, dispara interruptores) y módulo de potencia (músculo, puente trifásico de 6 IGBT o SiC MOSFET). Incluye condensador de bus, barra colectora de cobre, radiador líquido y carcasa de aluminio que apantalla la CEM ([F30·s11]).

**BMS.** Cinco funciones: mide (voltaje por celda, corriente, temperatura, resistencia interna), calcula SOC, equilibra, protege y informa ([F30·s12]). La ventana útil real suele ser 10–90 % para alargar la vida.

**OBC y DC/DC.** El OBC convierte CA de la red en CC y controla la carga; potencia típica 7–11 kW. El DC/DC baja 400 V a 12 V para tablero, luces, limpiaparabrisas y relés; 1–3 kW (5 kW en comerciales) ([F30·s13]). **El OBC no es un cargador rápido:** un cargador de 120 kW es una máquina externa que entrega CC y se salta el OBC.

**VCU.** Recibe pedal, freno, selector, sensores y SOC; decide par, velocidad y reparto de freno; manda a MCU, BMS, freno y tablero. **El VCU decide, la MCU ejecuta.** Nunca da una orden imposible: antes de pedir par consulta al BMS cuánta corriente puede entregar ([F30·s14]).

**PDU.** Cuatro funciones: distribuir (MCU, A/C, PTC, OBC), proteger (fusibles y relés), detectar (fugas a chasis y corriente/voltaje por rama) y **precargar** (cargar el condensador del MCU poco a poco antes de cerrar el relé principal) ([F30·s26]).

**Auxiliares.** A/C con compresor eléctrico propio (enfría con el coche detenido y consume batería, no potencia del motor); dirección eléctrica; calefacción PTC de 3–6 kW —más que el A/C— o bomba de calor con COP 2–3 ([F30·s15] [F30·s16]).

### 5.6 La cadena de energía

```
Red 230 V CA → OBC (CA→CC) → Batería → PDU → MCU (CC→CA) → Motor → Reductor → Ruedas
                                     └→ DC/DC → Red de 12 V → electrónica y relés
Ruedas → Motor-generador → MCU → Batería            (frenada regenerativa)
```

Tres caminos: **cargar**, **propulsar** y **recuperar** ([F30·s17]). Al pisar el acelerador ocurren cinco pasos en 10–50 ms: pedal (potenciómetro) → VCU interpreta y consulta al BMS → MCU conmuta → motor entrega par → reductor y rueda ([F30·s18]). La marcha atrás no es mecánica: se invierte el orden de fases en el MCU.

### 5.7 Autonomía: dos métodos y un cálculo

| Método | Cómo se mide | Qué representa |
|---|---|---|
| Velocidad constante | 60 ± 2 km/h (M1/N1) o 40 ± 2 km/h | Máximo teórico, optimista |
| Ciclo de conducción | Curva velocidad-tiempo en dinamómetro | Uso representativo; es la cifra publicada |

Ciclos: **NEDC** (años 80, suave, sobreestima), **WLTC** (UE desde 2017, el más realista), **CLTC** (China, el más lento, favorece al eléctrico) ([F30·s23]). Además: autonomía máxima (laboratorio) vs **DTE** (estimación en vivo) ([F30·s22]).

**Las cuatro fuerzas:** rodadura `Ff = G·f`, aerodinámica `Fw = CD·A·Ua²/21,15`, pendiente `Fi = G·sen θ`, inercia `Fj = m·a`. A velocidad constante en llano, `Fi = Fj = 0`. La aerodinámica crece con el cuadrado: 120 km/h gasta ~4 veces más que 60 km/h ([F30·s24]).

**Ejercicio resuelto (F30·s25):** 1 700 kg, A = 4 m², CD = 0,35, f = 0,015, η transmisión 0,92, η motor+MCU 0,90, batería 50 kWh, descarga 0,95, usar 80 %.

```
Ff = 1700 × 9,8 × 0,015 = 249,9 N
Fw = 0,35 × 4 × 60² / 21,15 = 238,3 N
F  = 488,2 N
E  = 50 × 0,80 × 0,95 × 0,92 × 0,90 = 31,5 kWh = 113 MJ
s  = 113 000 000 / 488,2 ≈ 232 000 m → 232 km
```

Dos detalles que valen puntos: **las eficiencias se multiplican en cascada**, no se suman; y se usa el 80 % de la energía porque la batería no se descarga al 0 % ([F30·s25]).

### 5.8 Frenada regenerativa

Medición real sobre un sedán urbano: de 2 947 kJ, **1 287 kJ (44 %) se pierden en las pastillas**; rodadura 1 130 kJ y aerodinámica 530 kJ ([F30·s29]). En ciudad se recupera; en carretera el freno casi no se usa.

Tres formas de recuperar: mecánica (volante de inercia), hidráulica/neumática (acumulador de presión) y **eléctrica** (motor como generador). Gana la eléctrica porque **no añade piezas nuevas** ([F30·s30]).

El freno es un **sistema doble** regenerativo + hidráulico, coordinado por el VCU. No alcanza solo con regenerar por tres razones: a muy baja velocidad no hay par; si la batería está llena o fría no acepta carga; una frenada de emergencia exige más par del que el motor da ([F30·s31]). Además, sin vacío de motor hace falta **bomba de vacío + depósito + servofreno** para que el pedal no se sienta durísimo.

**Semáforo de la recuperación** (umbrales típicos, no norma universal):

| SOC | Recuperación |
|---|---|
| > 0,80 | Cancelada: la batería no absorbe más |
| 0,70–0,80 | Limitada por corriente de carga del BMS |
| < 0,70 | Libre |
| Temperatura alta | Detenida por protección |

([F30·s32])

Beneficios típicos: **+10 a 30 % de autonomía en ciudad**, **−15 % de consumo**, menos desgaste de frenos ([F30·s19]).

### 5.9 Las cinco trampas del bloque BEV

1. «El motor eléctrico necesita caja de cambios» → no: par desde 0 rpm y una relación fija basta.
2. «La alta tensión va directo de la batería al motor» → no: en medio está la PDU.
3. «Si tengo 400 V no necesito batería de 12 V» → no: sin 12 V no hay quien cierre los relés.
4. «El freno regenerativo puede detener el coche solo» → no: a baja velocidad no hay par.
5. «Todos los híbridos son iguales» → no: cambian conexión, grado, enchufe y posición.

([F30·s48])

### 5.10 Las otras tres familias

**HEV.** Se clasifica con **cuatro preguntas**: conexión (serie/paralelo/mixto), grado de hibridación (micro <5 %, ligero 5–20 %, medio 20–50 %, completo >50 %), capacidad de carga (enchufable o no) y posición del motor eléctrico (**P0–P4**) ([F30·s35] [F30·s37]).

| Posición | Dónde va | Qué puede hacer |
|---|---|---|
| P0 | Antes del motor, por correa | Arranca y genera; no propulsa (BSG) |
| P1 | Pegado al cigüeñal, antes del embrague | Arranca y genera; no se desacopla |
| P2 | Entre motor y caja, tras el embrague | Propulsa, asiste, regenera y arranca |
| P3 | A la salida de la caja | Como P2, pero no arranca el motor |
| P4 | En el eje opuesto | Propulsa el otro eje: tracción total |

([F30·s38])

En **serie** solo el motor eléctrico mueve las ruedas; el de combustión solo genera. En **paralelo** ambos pueden mover. En **mixto** se combinan y es la arquitectura dominante en turismos ([F30·s36]). Los sistemas de entrada: Start-Stop (P1), BSG (P0) e ISG (P1), con ahorros de 10–15 % ([F30·s39]).

**EREV.** Es un **BEV con generador de emergencia**: cadena de tracción siempre eléctrica, extensor de autonomía (motor de combustión + generador) sin conexión mecánica con las ruedas. Se diferencia del híbrido en serie en que lleva **batería grande y se enchufa**; puede hacer cientos de km sin encender el motor ([F30·s42]). Casos: Li Auto L8 y AITO M9, ≈200 km eléctricos, ≈1 000 km totales, 250–460 mil CNY ([F30·s43]).

**FCEV.** Pila de combustible: reacción electroquímica `2H₂ + O₂ → 2H₂O + electricidad + calor`; no hay combustión y no está limitada por Carnot (40–60 %). Tanque a 700 bar, repostaje ≈5 min, escape agua ([F30·s45]). Clasificación por combustible (H₂ puro o reformado) y por fuentes (FC sola, FC+B, FC+C, FC+B+C). Obstáculos: producir/comprimir/transportar H₂, pocas hidrogeneras y almacenamiento difícil.

### 5.11 Síntesis de las cuatro familias

| | BEV | HEV | EREV | FCEV |
|---|---|---|---|---|
| Fuente | Red | Gasolina | Red + gasolina | Hidrógeno |
| ¿Enchufe? | Sí | Normalmente no | Sí | No (H₂) |
| Mueve ruedas | Motor eléctrico | Ambos | Motor eléctrico | Motor eléctrico |
| Caja | 1 velocidad | Automática | 1 velocidad | 1 velocidad |
| Autonomía típica | 300–600 km | 700+ km | 1 000+ km | 500–700 km |
| Emisiones locales | Cero | Bajas | Bajas | Cero (agua) |

Lo común: motor eléctrico de tracción, frenada regenerativa y control electrónico. Eso es lo que las hace «nueva energía» ([F30·s46]).

---

## 6 · La batería de potencia (F31)

### 6.1 La idea de fondo

**Una batería no guarda electricidad: guarda una reacción.** Dos vestidores separados por una membrana; los iones de litio cruzan, los electrones dan la vuelta por el cable ([F31·s04]). Tres consecuencias:

1. **La energía depende de la química**, no del tamaño: plomo y litio guardan ~6 veces distinto por kilo.
2. **La potencia depende del área**: mucha superficie = mucha corriente, poca energía por kilo.
3. **Se desgasta aunque no se use**: cada ciclo deja daño; de ahí la vida de ciclo y la autodescarga.

### 6.2 Clasificación

| Criterio | Tipos |
|---|---|
| Fenómeno | Química (VE), física (apoyo), biológica (sin uso comercial) |
| Forma de trabajo | Primaria (un uso), acumulador (recargable), pila de combustible (reactivo continuo), reserva (se activa al usarse) |
| Electrolito | Ácida, alcalina, neutra, orgánica, inorgánica no acuosa, sólida |
| Electrodo | Zinc-manganeso, Ni-Cd/NiMH, plomo-ácido, iones de litio |

([F31·s06]–[F31·s08])

**Qué tecnología usa cada vehículo:** BEV → iones de litio (única fuente); HEV → litio y NiMH (trabaja en carga parcial 40–80 %, prioriza potencia y vida); FCEV → pila + batería; vehículos de baja velocidad y especiales → plomo-ácido o litio ([F31·s09]).

### 6.3 Las tres dimensiones y los doce indicadores

**Función** (¿se puede usar?), **confiabilidad** (¿cuánto dura?) y **seguridad** (¿me atrevo?). La frase del original: «la función determina si se puede usar; la confiabilidad, cuánto tiempo; la seguridad, si te atreves» ([F31·s10]).

Los **12 indicadores** se agrupan en cuatro bloques ([F31·s12]):

| Bloque | Indicadores |
|---|---|
| Eléctricos | Voltaje (nominal, de corte), capacidad (Ah), energía (kWh), potencia (kW) |
| De uso | Corriente y C-rate, SOC, DOD, eficiencia de salida |
| De vida | Vida de ciclo, autodescarga, energía específica, densidad de potencia |
| De seguridad | Fuga térmica, propagación térmica, resistencia interna, temperatura de operación |

### 6.4 Seis voltajes

Terminal, de circuito abierto, nominal, de trabajo, de corte de carga y de corte de descarga. Son el mismo voltaje medido en seis situaciones; el nominal es el que se usa en las cuentas y en el nombre del pack ([F31·s13]).

| Química | Nominal | Corte carga | Corte descarga | Pack |
|---|---:|---:|---:|---|
| Plomo-ácido (VRLA) | 2,0 V | 2,7 V | 1,6 V | 6 celdas = 12 V |
| Ni-Cd | 1,2 V | 1,75–1,8 V | 1,0 V | 10 celdas = 12 V |
| NiMH | 1,2 V | 1,5 V | 1,0 V | 10 celdas = 12 V |
| NCM/NCA | 3,7 V | 4,25 V | 3,0 V | 96 celdas ≈ 355 V |
| LFP | 3,2 V | 3,65 V | 2,5–3,0 V | 112 celdas ≈ 358 V |
| LMO | 3,7 V | 4,2 V | 3,0 V | — |

([F31·s14])

**De aquí nace el estándar de 12 V:** 6 celdas de plomo × 2,0 V. Todo automóvil, incluido un Tesla, lleva una batería de plomo de 12 V ([F31·s14] [F31·s36]).

### 6.5 Capacidad, energía y densidad

- **Capacidad (Ah)** = corriente × tiempo. **Energía (kWh)** = capacidad × voltaje nominal. Ejemplo: 100 Ah × 355 V = 35,5 kWh; los mismos 100 Ah a 12 V serían 1,2 kWh ([F31·s15]).
- **Energía específica (Wh/kg)** es el indicador rey: 60 kWh a 150 Wh/kg pesan ~400 kg; a 40 Wh/kg (plomo), ~1 500 kg ([F31·s16]).

| Tecnología | Wh/kg | Wh/L |
|---|---:|---:|
| Plomo-ácido | 30–40 | 70–90 |
| NiMH | 70–95 | 140–200 |
| Iones de litio (celda) | 150–250 | 250–700 |
| Estado sólido (esperado) | 300–400 | — |
| Supercondensador | 1–10 | 5–20 |

- **Potencia (kW)** = energía por unidad de tiempo. El **compromiso de Ragone** dice que energía y potencia se pelean; la solución práctica es combinar batería de alta energía con supercondensador de alta potencia ([F31·s17]).

### 6.6 C-rate: el concepto que ordena todo

**C-rate = I (A) ÷ Cn (Ah)**; su unidad es 1/hora. Significa «cuántas baterías completas por hora». Con dos datos sale el tercero: `I = C-rate × Cn`, `Cn = I ÷ C-rate`, `t = 1 ÷ C-rate` ([F31·s19]).

| C-rate | Tiempo teórico |
|---|---|
| 0,2C | 5 h |
| 0,5C | 2 h |
| 1C | 1 h |
| 2C | 30 min |
| 3C | 20 min |
| 6C | 10 min |

**Cuatro efectos de subir el régimen** ([F31·s20]):
1. **Calor:** `Q = I²·R·t`; como `t = Cn/I`, el calor por Ah queda `Q = I·R·Cn`, proporcional al C-rate.
2. **Caída de tensión:** `Vt = Voc − I·Rint`.
3. **Menos capacidad:** efecto Peukert `Cdisp ≈ Cn·(Inom/I)^(k−1)`; fuerte en plomo (k 1,2–1,4), casi nulo en litio (1,0–1,05).
4. **Dendritas:** si el ion no llega a su hueco a tiempo, el litio se deposita como metal.

**El C-rate es intensivo:** no cambia al agrupar celdas. En serie sube el voltaje y la capacidad no cambia; en paralelo sube la capacidad y la corriente admisible en la misma proporción; el C-rate del pack es el de la celda ([F31·s22]).

### 6.7 Carga real: CC-CV y derating

En **CC** el cargador impone corriente constante y la tensión sube hasta el límite por celda; en **CV** la tensión se mantiene y la corriente cae sola. Por eso el último 20 % tarda tanto ([F31·s21]).

En frío, el BMS aplica **derating**: a 0 °C una celda no admite 1C y el límite baja (por ejemplo a 0,3C) para evitar el depósito de litio. **No es lentitud del cargador, es química.**

### 6.8 Estructura: celda → módulo → pack → sistema

| Nivel | Qué es | Qué añade |
|---|---|---|
| Celda | Electrodo, separador, electrolito y carcasa; ~3,7 V | La química |
| Módulo | Celdas en serie/paralelo con soporte, colectores y sensores | Tensión y manipulación |
| Pack | Módulos + electrónica, circuito de AT, protección, refrigeración, interfaces, interruptor de mantenimiento | Seguridad y enfriamiento |
| Sistema | Uno o más packs + circuitos + unidad de control | Gestión y comunicación con el vehículo |

([F31·s29])

**Formatos:** cilíndrica (18650, 21700, 32650; robusta y barata, peor llenado), prismática (dominante en China; buen llenado y disipación) y pouch (ligera, exige compresión) ([F31·s30]).

**Nomenclatura:** 18650 = 18 mm de diámetro × 65 mm de longitud, 0 = cilíndrica. No dice la química. 21700 = 21 × 70 mm. Un Model S de 85 kWh llevaba 16 módulos y 7 104 celdas 18650 ([F31·s31]).

**Serie/paralelo:** serie sube voltaje, paralelo sube capacidad, mixto las dos. Se hace **primero paralelo y luego serie** para que el BMS vigile cada rama y una celda abierta no corte todo el pack ([F31·s33]).

**Ejercicio (F31·s34):** pack de 350 V y 50 Ah con celdas de 3,7 V y 25 Ah → 350/3,7 = 94,6 → **95 en serie** (siempre hacia arriba); 50/25 = **2 en paralelo**; resultado **95S2P, 190 celdas, 351,5 V, 50 Ah**.

### 6.9 Químicas de litio: cuatro cátodos, cuatro personalidades

| Cátodo | Estructura | Nominal | Capacidad teórica/real | Perfil |
|---|---|---:|---|---|
| **LFP** (LiFePO₄) | Olivino | 3,2 V | 170 / 165 mAh/g | Muy segura, barata, larga vida; poca energía por kilo |
| **LMO** (LiMn₂O₄) | Espinela | 3–4 V | 148 / 90–120 mAh/g | Segura y fácil; capacidad baja, se degrada |
| **LCO** (LiCoO₂) | En capas | 3,7 V | 274 / 140 mAh/g | Excelente electroquímica; cara y poco segura (móviles) |
| **NCM/NCA** | En capas | 3,7 V | 278 / 250+ mAh/g | Máxima energía y potencia; menos segura, depende del cobalto |

([F31·s43] [F31·s44])

La **carrera del níquel** (3:3:3 → 6:2:2 → 8:1:1) da más energía pero menos estabilidad térmica y más exigencia al BMS ([F31·s43]).

**Intercalación:** los iones entran y salen de la estructura sin destruirla; los electrones van por el circuito externo. Todo es reversible… **casi**: cada ciclo deja una deformación acumulada, y eso es el envejecimiento ([F31·s45] [F31·s46]).

### 6.10 Seguridad: fuga térmica y propagación

**Fuga térmica** es una celda que genera calor más rápido de lo que lo disipa. **Propagación** es el contagio a las vecinas ([F31·s27]). Se dispara por sobrecarga, cortocircuito interno (dendritas, defectos, impacto), colisión o calor externo. Se corta con BMS, separadores resistentes, barreras térmicas, química estable (LFP) y diseño del pack (Blade).

**Doce ensayos en cuatro categorías** ([F31·s11]):

| Categoría | Ensayos | Criterio |
|---|---|---|
| Abuso eléctrico | Cortocircuito externo, sobrecarga, sobredescarga | Sin incendio ni explosión |
| Entorno térmico | Calentamiento, ciclos de temperatura, choque térmico | Sin fuga térmica |
| Esfuerzo mecánico | Extrusión, vibración, impacto | Estructura intacta |
| Adaptación ambiental | Inmersión, niebla salina, gran altitud | Segura y confiable |

### 6.11 Envejecimiento y vida

- **Vida de ciclo** siempre se cita con su DOD: 400 ciclos al 100 % puede ser la misma batería que 1 000 al 50 % ([F31·s26]).
- **Autodescarga:** plomo ~30 %/mes, NiMH ~20 %/mes, litio <5 %/mes.
- **Eficiencia de salida:** siempre menor en energía que en capacidad, por la caída de tensión.
- **El envejecimiento del litio depende más de la temperatura que del número de usos** ([F31·s49]). De ahí la gestión térmica obligatoria.

### 6.12 Plomo-ácido y NiMH: por qué siguen

**Plomo-ácido:** PbO₂ positivo, Pb esponjoso negativo, ácido sulfúrico; 2,0 V por celda → 6 celdas = 12 V. Ventajas: barato, robusto de −40 a 60 °C, buen arranque, se fabrica de 1 Ah a miles. Desventajas: baja energía específica, vida corta, carga lenta, contamina ([F31·s36] [F31·s37]). **Sobrevive donde manda el costo y no la autonomía**, y en el arranque de todos los coches, incluidos los eléctricos.

**NiMH:** Ni(OH)₂ positivo, aleación que absorbe hidrógeno, KOH; 1,2 V, 70–95 Wh/kg, muy seguro, 20 %/mes de autodescarga. Su nicho son los híbridos: ventana 40–80 %, mucha potencia y vida de ciclo. Es la prueba de que una batería no tiene que ser la mejor en todo, solo la adecuada ([F31·s40]).

### 6.13 Pila de combustible

Celda PEM: ánodo H₂, cátodo aire, membrana de electrolito **sólido** que solo deja pasar protones. Reacciones: `H₂ → 2H⁺ + 2e⁻` y `O₂ + 4H⁺ + 4e⁻ → 2H₂O`. Rendimiento 40–60 % porque no hay combustión ni límite de Carnot ([F31·s52] [F31·s53]).

| Parte | Función |
|---|---|
| Stack | Núcleo; ~0,7 V por celda; 400 celdas ≈ 280 V; ~60 % del costo |
| Convertidor CC/CC | Eleva la tensión baja del stack y reparte con la batería |
| Compresor de aire | Más presión = más eficiencia y corriente (1–3 MPa) |
| Humidificador | Mantiene húmeda la membrana |
| Bomba y radiador | Refrigeración |
| Recirculación de H₂ | Aprovecha el hidrógeno no consumido |
| Tanque | 35 MPa en China, 70 MPa fuera; TPRD de seguridad |

([F31·s55]–[F31·s58])

### 6.14 Otras formas de almacenar y la evolución del litio

- **Supercondensador:** 1–10 Wh/kg pero 1 000–2 000 W/kg, >500 000 ciclos, carga en segundos. Es el «sprint» de la energía ([F31·s60]).
- **Fuente compuesta:** batería (autonomía) + supercondensador (picos y vida) ([F31·s61]).
- **Volante de inercia:** 150 Wh/kg, 5 000–10 000 W/kg, 25 años; nicho estacionario por volumen, ruido y contención ([F31·s61]).
- **Solar + MPPT:** no es batería, es generador a bordo; un techo de turismo da 500–800 W, sirve para climatizar y sumar km, no para sustituir la batería ([F31·s62]).
- **Estado sólido:** 300–400 Wh/kg, más seguridad y hasta 300 °C; falta madurar la interfaz sólido-sólido y la carga rápida. En 2026, verificación de ingeniería; pequeña serie 2027–2028 ([F31·s63]).
- **Blade (BYD):** **no es una química nueva**, es LFP con celda larga de 960 × 90 × 13,5 mm que sustituye al módulo y se vuelve estructural (cell-to-pack). Pasa el uso del espacio de 40 % a 60 % (+50 %) y mejora la disipación ([F31·s64]).

### 6.15 Matriz de selección

| Uso | Tecnología adecuada | Por qué |
|---|---|---|
| Turismo urbano | LFP prismática | Costo, seguridad y ciclos |
| Berlina/SUV largo alcance | NCM/NCA | Energía por kilo y carga rápida |
| Híbrido | NiMH o litio pequeño | Potencia y vida, no energía |
| Autobús urbano | LFP | Ciclos, seguridad y costo/kWh |
| Camión de largo recorrido | Pila de combustible | Energía a bordo sin penalizar peso |
| Arranque y respaldo | Plomo-ácido | Costo y baja temperatura |

**La pregunta que ordena todo:** ¿necesito energía, potencia o vida? Elige la que no puedas compensar de otra forma ([F31·s65]).

### 6.16 Del cálculo al simulador

El bloque de C-rate termina en un **modelo de seis variables de estado y cinco ecuaciones por paso** ([F31·s24]):

```
Entradas: Cn, Vnom, Ns, Np, Rint, C-rate máx, SOC0, Tamb
Estado:   SOC(t), T(t), Vt(t)
Salidas:  I(t), P(t), energía restante, tiempo hasta el corte

I   = C-rate × Cn
Vt  = Voc(SOC) ∓ I·Rint
SOC ← SOC − I·dt / (3600·Cn)
T   ← T + (I²·Rint − h·(T−Tamb))·dt / Cth
límites: Vt < Vmín → cortar · SOC > 0,8 → taper · T > 45 °C → derate
```

La corrida de ejemplo (pack 60 kWh, 150 Ah, 400 V, Rint 0,08 Ω, 400 kg) muestra que al doble de C-rate hay **el doble de corriente, el doble de caída de tensión, cuatro veces más calor instantáneo y el doble de calentamiento**. Nunca es «solo la mitad de tiempo» ([F31·s24]). Este modelo es directamente implementable en hoja de cálculo, en Python o en el simulador VB de la carpeta ([F33]).

---

### 6.17 El BMS: el gobierno de la batería (F35/F36)

**Definición.** El *Battery Management System* monitorea tensión, corriente, temperatura y SOC; comunica, protege, ecualiza y controla la carga y la descarga para mejorar el rendimiento integral del pack ([F35·s03]). No es un fusible, ni un tablero, ni un cargador: es el sistema que **convierte una batería en un componente gobernable**.

**Tres módulos.** Detección (front-end por celda o módulo, reporta por SPI), control (BCU: estrategia, SOC, diagnóstico, CAN) y fuente de ecualización (balanceo) ([F35·s05]). Dentro del pack se habla SPI; hacia el vehículo, CAN.

**Las diez funciones.** (1) detección de parámetros; (2) estimación de estado (SOC/DOD, SOH, SOF, SOE, SOS); (3) control de carga; (4) gestión térmica; (5) ecualización; (6) diagnóstico en línea; (7) seguridad y alarma; (8) comunicación de red; (9) almacenamiento de información; (10) compatibilidad electromagnética ([F35·s06]–[F35·s11]).

| Función | Qué decide | Escala |
|---|---|---|
| Detección | Qué se mide y con qué calidad | ms |
| Estimación | SOC, SOH, SOF, SOE, SOS | s-min |
| Control de carga | Corriente y tensión máximas | s |
| Gestión térmica | Calentar, enfriar o limitar | s-min |
| Ecualización | Qué celda se descarga o recibe energía | min-h |
| Diagnóstico y seguridad | Avisar, limitar, abrir contactores | ms-s |
| Comunicación, memoria y EMC | Reportar, recordar, no interferir | s |

**Cómo mide.** La tensión tiene cuatro métodos: ADC por celda (preciso pero caro), modo común (barato, error creciente), diferencial con relés (preciso, placa grande) y chip dedicado o AFE (el estándar de la industria) ([F35·s13]–[F35·s17]). La corriente se mide con **shunt** (caída I·R; 0,1 mΩ a 100 A son 10 mV y 1 W) o con **sensor Hall** (aislado, sin pérdida, más caro) ([F35·s18]–[F35·s20]). La temperatura se mide con **NTC** en divisor (5 V, 1 kΩ, 25 °C → 2,5 V; 800 Ω → 2,22 V), con DS18B20 o con chip integrado ([F35·s21]–[F35·s24]).

**Caso Prius.** 14 puntos de tensión (dos módulos por punto), 3 sensores de temperatura y 1 sensor de corriente en el cable positivo. No hay un sensor por celda: se mide por módulo y se infiere ([F35·s25]–[F35·s28]).

**Inconsistencia y ecualización.** Las celdas difieren en capacidad, tensión, resistencia interna y SOC; la diferencia nace en la fábrica y se amplifica por la temperatura y la posición en el pack ([F35·s29]–[F35·s32]). La celda más débil limita la carga y la descarga: el pack entrega menos que la suma. La **ecualización pasiva** disipa el exceso en una resistencia; la **activa** transfiere energía con capacitores, inductores, transformadores o DC-DC ([F35·s33]–[F35·s38]). En producción domina la pasiva; la activa se usa en equipos de reparación y en gama alta ([F35·s41]).

**SOC.** No se mide: se estima con OCV, resistencia interna, amperios-hora, tensión de carga, Kalman o redes neuronales/difusas ([F35·s39]–[F35·s44]). En la práctica se combinan: **Ah como base, OCV para corregir en reposo y Kalman para fusionar modelo y medición**. El cálculo de coulomb counting es directo: 100 Ah, 20 A durante 0,5 h → 10 Ah → 10 % de SOC ([F36·s53]).

**La idea que ordena.** El BMS trabaja con **tres relojes**: milisegundos para proteger, segundos para controlar y horas para estimar ([F36·s03]). Si se confunden las escalas, se toman decisiones equivocadas: no se corrige el SOC en milisegundos ni se abre un contactor por una diferencia de 10 mV.

---

## 7 · Electrónica y taller (F2)

### 7.1 Dispositivos

| Dispositivo | Idea clave |
|---|---|
| Diodo | Caída ≈ 0,7 V (silicio) / ≈ 0,2 V (germanio); rectifica |
| LED | 3–20 mA; rojo/amarillo ≈ 2 V, azul/verde ≈ 3 V; necesita resistencia limitadora |
| BJT | Conmutación y amplificación; el corpus usa NPN como ejemplo |
| MOSFET | >100 kHz y <250 V; rápido, para baja tensión |
| IGBT | <25 kHz y >400 V; **segundo componente más caro tras la batería**; módulos 1200–1700 V, 300–1200 A, 300–2000 CNY |

([F2·s10]–[F2·s20] [F2·n19])

**MOSFET vs IGBT:** el MOSFET conmuta más rápido y trabaja a menor tensión; el IGBT maneja más tensión y corriente pero conmuta más lento. El **SiC MOSFET** es el que está desplazando al IGBT en vehículos nuevos: conmuta más rápido y aguanta más temperatura ([F30·s11]).

### 7.2 Conversiones

- **Rectificación** CA→CC (diodos).
- **Inversión** CC→CA (puente trifásico del MCU).
- **Conversión de frecuencia** CA→CA.
- **Troceado** CC→CC (DC/DC).

### 7.3 Protecciones e instrumentos

Relé y fusible protegen; el **megóhmetro** mide aislamiento con 500/1000/2500 V, 120 r/min y terminales L, E, G; tras medir hay que **descargar 2–3 minutos** ([F2·s25] [F2·s26] [F2·s29]). El multímetro mide tensión, corriente y continuidad; el conector rápido cubre 0,08–4 mm² y conecta en 2 s ([F2·s32]).

### 7.4 Regla de oro del taller

**Naranja = alta tensión.** Nada se toca con el sistema energizado. Protocolo: cortar, esperar la descarga de condensadores, verificar ausencia de tensión y solo entonces intervenir ([F30·s08] [F30·s33]).

---

## 8 · Mercado, productos y competencia

### 8.1 El mercado global

| Dato | Valor | Año | Fuente |
|---|---|---|---|
| Crecimiento anual compuesto | >50 % en la última década | 2013–2023 | [F1·s31] |
| Penetración global | <1 % → 15 %+ | 2015 → 2023 | [F1·s31] |
| Concentración | >90 % en tres mercados | 2023 | [F1·s31] |
| Penetración China y Noruega | >30 % | 2023 | [F1·s31] |
| Penetración Pekín y Shanghái | >50 % | 2023 | [F1·s36] |

### 8.2 China

9,5 millones de unidades producidas y vendidas en 2023; **35,7 % de penetración**; **80 %+ de compra privada**; ocho años como primer productor ([F1·s36]). El subsidio a la compra terminó a fines de 2022; la exención del impuesto de compra sigue vigente hasta fines de 2027 ([F1·s37]). En 2026 se lanzaron **>600 modelos en el primer semestre** y >60 en marzo: más de 3 por día, con ciclo de desarrollo de 18–24 meses y renovación de 3–5 años ([F3·s23]).

**La lección china:** no es solo el mayor mercado, es el único con la cadena completa. La ventaja no es un modelo, es un ecosistema: escala → costo → precio → adopción → más escala.

### 8.3 México

| Dato | Valor | Año | Fuente |
|---|---|---|---|
| Ventas electrificadas | 147 000 | 2025 | [F1·s39] |
| Penetración | 9,4 % | 2025 | [F1·s39] |
| HEV | 112 400 (76,5 %) | 2025 | [F1·s39] |
| PHEV | 13 700 (9,3 %) | 2025 | [F1·s39] |
| BEV | 21 000 (14,3 %) | 2025 | [F1·s39] |
| Ventas 1S-2026 | 95 000 | 2026 | [F1·s39] |
| Penetración 1S-2026 | 12,6 % | 2026 | [F1·s39] |
| Mezcla 1S-2026 | HEV 69 %, PHEV 18 %, BEV 13–16 % | 2026 | [F1·s39] |
| Cuota BYD en BEV | ~70 % | 2025 | [F1·s39] |
| BYD NEV en México | «cerca de 80 000» | 2025 | [F1·s39] (en conflicto) |

**El conflicto C01:** 70 % de 80 000 = 56 000, incompatible con 21 000 BEV. Se conservan ambos datos marcados; el 70 % no es verificable con la base reportada ([F1·s39] [04_calidad]).

**Lectura:** México se electrifica por la puerta del híbrido. Crece en electrificación sin resolver la carga, y no tiene marca nacional de pasajeros; solo autobuses eléctricos. El **T-MEC** presiona hacia la localización y las celdas son importadas ([F1·s39] [F1·s40]).

### 8.4 Empresas y modelos

| Empresa | Dato clave | Fuente |
|---|---|---|
| **Tesla** | 103 000 (2017) → >930 000 (2021) → ≈1,655 M (2025); portafolio Roadster, S, X, 3, Y | [F3·s02] |
| **BYD** | >4,6 M NEV (2025); producción propia de litio; Seagull desde 69 800 CNY | [F3·s05] [F3·s06] |
| **Toyota** | Prius 1997; THS II; bZ4X, bZ3X, bZ7; Highlander EV | [F3·s07]–[F3·s14] |
| **BMW** | PHEV 530e/750e/X1/X5/XM; i3, i4, i5, i7, iX1, iX, iX3 | [F3·s15] [F3·s16] |
| **Wuling** | MINIEV: 28 800–50 000 CNY; 554 000 uds. en 2022; 1,11 M acumulados | [F3·s17] |
| **Geely** | 1 687 767 NEV en 2025 (+90 %), penetración 56 %; Xingyuan desde 65 800 CNY | [F3·s20] [F3·s21] |
| **Li Auto / AITO** | EREV: L8 y M9; ≈200 km eléctricos, ≈1 000 km totales | [F30·s43] |

**Escalera de precio:** MINIEV 28 800–50 000 CNY → Xingyuan 65 800 → Seagull 69 800. El precio de entrada es el verdadero habilitador de la adopción ([F3·s06] [F3·s17] [F3·s21]).

**Costo por kilómetro (BEV, China):** 0,05–0,1 CNY ≈ 0,12–0,25 MXN en casa; 0,12–0,3 CNY ≈ 0,3–0,75 MXN en público ([F1·n07]).

---

## 9 · Política y normatividad

### 9.1 Cuatro instrumentos chinos, dos mexicanos

| Instrumento | China | México |
|---|---|---|
| Subsidio a la compra | Sí, hasta 2022 | No |
| Exención de impuesto | Sí, hasta 2027 | Sí, limitada |
| Placa verde / derecho de vía | Sí | No |
| Doble crédito (oferta) | Sí | No |
| Meta de electrificación | — | ENME 2023, 2050 |
| Regla de origen comercial | — | T-MEC |

**La asimetría es el hallazgo:** China actuó sobre oferta y demanda; México solo declara una meta y aplica un alivio fiscal limitado ([F1·s37] [F1·s40]).

### 9.2 LGMSV: una ley de seguridad vial, no de electromovilidad

- Publicada el 17-05-2022; última reforma 29-12-2023; 50 páginas ([F19·p01]).
- **«Electromovilidad» no aparece** en el texto; «eléctrico» solo califica definiciones ([F19·p08]).
- **Eje regulatorio: 25 km/h y 35 kg.** Debajo, vehículo no motorizado y sin registro obligatorio; arriba, motorizado ([F19·p21]).
- Jerarquía de la movilidad: peatones → ciclistas → transporte público → carga → particulares ([F19·p11]).
- Velocidades seguras: 20/30/50/80/110 km/h según vía; intersecciones ≤50 km/h ([F19·p31]).
- No hay artículo de cargadores, baterías, reciclaje ni incentivos fiscales.

### 9.3 NOM-194-SE-2021

Regula **dispositivos de seguridad de vehículos ligeros nuevos** de **400 a 3 857 kg** de peso bruto vehicular ([F20·p01]). Exige ABS, recordatorio de cinturón, protección en impacto frontal y lateral, vidrios, etc.; remite a UNECE/FMVSS y contempla vehículos autónomos nivel 3+. **No regula batería, carga, autonomía ni reciclaje**; el único guiño eléctrico es la remisión a UNECE R94 versión 02 para vehículos con sistema de almacenamiento eléctrico.

### 9.4 CDMX y VEMEPE

| Materia | Regla | Costo |
|---|---|---|
| Sujeto | VEMEPE >25 km/h y >35 kg | — |
| Emplacado | Obligatorio; venta emplacada desde 01-07-2026; anteriores antes del 20-11-2026 | $709 |
| Placas | A: <35 kg; B: 35–350 kg | $709 |
| Licencia | A1 / A2 | $572 / $1 142 |
| Sanciones | 10–20 UMA desde 01-09-2026 | variable |
| Prohibiciones | Banquetas, carriles confinados, ciclovías, vías >50 km/h | — |
| Requisitos | Casco, sin alcohol, mayores de edad | — |

([F18·p01])

**Análisis crítico:** contradicción en el umbral (>35 kg pero tipo A <35 kg), error de unidad («35 km» por kg), fechas ambiguas y fuente secundaria. La regla es de la CDMX, no aplica automáticamente en Morelos o Puebla ([F18·p01]).

### 9.5 Los tres regímenes y el hueco

| Régimen | Instrumento | Universo | Qué exige | Qué no exige |
|---|---|---|---|---|
| Vehículo ligero nuevo | NOM-194 | 400–3 857 kg | Seguridad, información, conformidad | Batería, carga, autonomía |
| Vehículo motorizado | LGMSV | >25 km/h | Registro, licencia, tránsito | Seguridad del producto |
| VEMEPE | Reglamento CDMX | >25 km/h y >35 kg, hasta 350 kg | Placa, licencia, casco, prohibiciones | Inspección, seguro, batería |

**Entre 350 y 400 kg no hay norma técnica de seguridad vehicular**; por debajo de 400 kg solo hay reglas de tránsito, no de fabricación ([G12] [07_normativa]).

### 9.6 Vacíos regulatorios

Baterías (seguridad, abuso térmico, UN38.3, segunda vida), carga (EVSE, OCPP, ISO 15118, instalación), reciclaje (responsabilidad extendida, trazabilidad), seguro obligatorio, inspección técnica y armonización de los 32 reglamentos estatales ([07_normativa] §7).

---

## 10 · Formación: lo que hay y lo que falta

### 10.1 Las tres carreras y sus especialidades

| | Ingeniería Industrial | Sistemas Computacionales | Electromecánica |
|---|---|---|---|
| Plan | IIND-2010-227 | ISIC-2010-224 | IEME-2010-210 |
| Asignaturas | 47 | 46 | 46 |
| Especialidad | Manufactura Inteligente (IINE-MA-2023-01) | Desarrollo de Aplicaciones Móviles (ISIE-DAM-2016-01) | Automatización Industrial (AUC/AUD-2022) |
| Créditos | 31 | 25 | 21 publicados |
| Enfoque | Industria 4.0, PLM, gemelos digitales, calidad | Apps, sensores, nube, proyectos | Microcontroladores, instrumentación, redes, CIM |

**Las tres son habilitadoras, no especialidades NEV.** Ninguna estudia el vehículo eléctrico como objeto ([F7·p118] [F8·p01] [F13·p01]).

### 10.2 Matriz de cobertura NEV

**Leyenda:** ● profundo · ◐ parcial · ○ ausente.

| Capacidad | IIND-MI | ISIC-DAM | IEME-AUT |
|---|:---:|:---:|:---:|
| Manufactura de packs y celdas | ◐ | ○ | ◐ |
| Automatización de líneas y bancos | ◐ | ○ | ● |
| Instrumentación y metrología eléctrica | ○ | ○ | ● |
| Control embebido (BMS/VCU) | ○ | ◐ | ◐ |
| **Electrónica de potencia** | ○ | ○ | ○ |
| Software y servicios conectados | ○ | ● | ○ |
| Ciberseguridad | ◐ | ◐ | ○ |
| Calidad automotriz (IATF, core tools) | ◐ | ○ | ○ |
| Seguridad de alta tensión y EHS | ◐ | ○ | ○ |
| Cadena de suministro y logística | ● | ○ | ○ |
| **Infraestructura de carga** | ○ | ○ | ○ |
| **Economía circular y reciclaje** | ○ | ○ | ○ |

([06_curriculo] §4)

**Lectura:** de 12 capacidades, ninguna carrera cubre con profundidad más de 1–2. Las tres coinciden en las ausencias: **potencia, baterías, carga y reciclaje**.

### 10.3 Las cuatro brechas críticas

1. **`RIE-FALTA-POTENCIA`:** sin IGBT/SiC, inversores ni cargadores.
2. **`RIE-FALTA-BATERIA`:** sin electroquímica, celdas, packs ni BMS.
3. **`RIE-FALTA-SW-AUTOMOTRIZ`:** sin CAN/LIN, AUTOSAR, OTA ni telemetría.
4. **`RIE-FALTA-NORMA-AUTOMOTRIZ`:** sin IATF 16949, core tools, ISO 21434 ni UN38.3.

([G11] [06_curriculo] §6)

### 10.4 El módulo NEV transversal (26 créditos)

| Semestre | Asignatura | Horas | Créditos |
|---|---|---|---|
| 8.º | Fundamentos del vehículo eléctrico | 3-2 | 5 |
| 8.º | Almacenamiento de energía y BMS | 3-2 | 5 |
| 9.º | Electrónica de potencia y tracción | 3-2 | 5 |
| 9.º | Normativa, seguridad y calidad automotriz | 2-3 | 5 |
| 9.º | Laboratorio integrador NEV | 0-6 | 6 |

Cumple el rango oficial de **25–35 créditos** ([F21·p14] [F22·p01]) y es compatible con los planes 2010 y 2025. La especialidad de Electromecánica, con 21 créditos publicados, quedaría **por debajo del mínimo** si no existe AUC-2202 ([G11] [06_curriculo] §3).

### 10.5 La propuesta ISIC: Sistemas Embebidos y Software para Electromovilidad

| # | Materia | Horas | Créditos |
|---|---|---|---|
| 1 | Fundamentos de sistemas embebidos automotrices | 3-2 | 5 |
| 2 | Redes, diagnóstico y ciberseguridad vehicular | 3-2 | 5 |
| 3 | Control y gestión del vehículo eléctrico | 3-2 | 5 |
| 4 | Percepción, interfaces y conducción autónoma | 3-2 | 5 |
| 5 | Proyecto integrador de vehículo eléctrico conectado | 0-6 | 6 |
| | **Total** | | **26** |

Clave propuesta `ISIE-SEM-2026-02`; asignaturas `SEMF-2601` a `SEMF-2604` y `SEMN-2605`; dos semestres; requiere tres nivelaciones (electrónica y potencia, control y máquinas, calidad y seguridad de AT) y un laboratorio mínimo ([08_embebidos] [09_integracion] [G13]).

**Límite honesto:** 26 créditos no alcanzan para un vehículo homologable. El proyecto integrador debe ser **prototipo a escala o banco de pruebas con telemetría y diagnóstico**, no un coche completo ([G13] [PREG-EMB-ALCANCE]).

### 10.6 La lectura curricular de fondo

Las tres carreras se reparten exactamente las tres capas: **IEME control y dispositivo, IIND planta y escala, ISIC software y usuario**. Juntas forman un equipo completo; separadas, ninguna alcanza. La integración no exige rehacerlas: exige añadir **una capa de energía y vehículo** y **una capa de norma automotriz** ([06_curriculo] §12).

---

## 11 · Aprendizajes metodológicos (lo que se aprendió al construir, no al leer)

Estos aprendizajes no están en las diapositivas: son el resultado de extraer, graficar, validar y enseñar el contenido.

1. **Un corpus no es una verdad: es un conjunto de afirmaciones con distinto respaldo.** Separar `DAT-`, `PREG-` e `INSG-` evita que una interpretación se confunda con un dato ([G00]).
2. **La trazabilidad es una funcionalidad, no un adorno.** Sin ancla `[F#·s##]`, una cifra no se puede auditar ni corregir.
3. **Las contradicciones son hipótesis de investigación, no errores a borrar.** C01 (BYD 80 000 vs 21 000 BEV) se conserva marcada y se convierte en pregunta ([04_calidad]).
4. **La unidad es el error más caro.** Confundir 万 con millones multiplica por 10; confundir Ah con kWh hace inviable una compra ([04_calidad] [F31·s15]).
5. **La aritmética de comprobación detecta lo que la lectura no ve.** Sumas del mix, crecimientos de Geely, CAGR de Tesla, ritmo de lanzamientos ([03_datos] §7).
6. **Un grafo se vuelve útil cuando tiene vocabulario cerrado.** Veinte relaciones bastan para describir el dominio; la relación inventada destruye la consulta ([G00]).
7. **La confianza A/B/C es un contrato con el lector.** Una inferencia marcada como B no se puede citar como si fuera A.
8. **El validador automático es parte del método.** 392 nodos y 534 aristas con 0 errores no se logran a mano; el script encuentra huérfanos, citas fuera de rango y enlaces rotos.
9. **La didáctica también es conocimiento acumulado.** Reducir 100 → 69 o 76 → 50 diapositivas no es recortar: es **jerarquizar**, añadir señales visuales, guion y trampas. Un buen material deja de ser un catálogo y se convierte en una secuencia de decisiones ([F30·s02] [F31·s02]).
10. **El ejercicio resuelto es el test de comprensión del profesor.** Si no se puede resolver la autonomía en el pizarrón con los datos del vehículo, no se entendió la cadena de energía ([F30·s25]).
11. **Los errores frecuentes son el mejor índice del tema.** Las cinco trampas de 4b y las ocho de 9b son, en la práctica, el temario mínimo ([F30·s48] [F31·s67]).
12. **La escala local cambia la conclusión.** El mismo dato (147 000 electrificados) significa oportunidad de posventa en Morelos y no de fabricación de celdas ([G10]).
13. **La transferencia tecnológica depende de decisiones locales**, no solo de la calidad del material: designar docentes, abrir laboratorio, firmar convenio, replicar contenidos ([F5·p1] [05_agenda] §4).
14. **Los activos físicos son conocimiento tácito.** El banco de tren motriz, el monoplaza FSAE, el simulador VB y los planos 3D convierten un diagrama en una práctica ([F30·s33] [F33] [F34]).
15. **El conocimiento se mantiene si se puede volver a ejecutar.** Los scripts de extracción, validación y generación de decks son la diferencia entre un informe y un sistema ([01_fuentes] §7).
16. **Un patrón didáctico se puede codificar y transferir.** Las tres versiones (4b, 9b, 12-14b) comparten la misma secuencia de decisiones: idea de fondo, bloques, tipos de lámina, señales, notas y validación. El patrón se recoge en §17 de este documento y se aplicó al BMS en 45 → 59 diapositivas ([F36]).

---

## 12 · Errores, trampas y correcciones

### 12.1 Trampas técnicas (para clase y examen)

**Vehículo (4b):**

| Trampa | Corrección | Fuente |
|---|---|---|
| «El motor eléctrico necesita caja de cambios» | Par desde 0 rpm; una relación fija basta | [F30·s20] [F30·s48] |
| «La alta tensión va directa de la batería al motor» | En medio está la PDU | [F30·s26] |
| «Con 400 V no hace falta batería de 12 V» | Sin 12 V no se cierran los relés | [F30·s28] |
| «El freno regenerativo detiene solo el coche» | A baja velocidad no hay par; el hidráulico es seguridad | [F30·s31] |
| «Todos los híbridos son iguales» | Cambian conexión, grado, enchufe y P0–P4 | [F30·s35] |

**Batería (9b):**

| Trampa | Corrección | Fuente |
|---|---|---|
| «100 Ah dura más que 80 Ah» | Sin voltaje no hay energía; comparar en kWh | [F31·s15] |
| «1C es una corriente fija» | Depende de la capacidad | [F31·s18] |
| «En serie también sube la capacidad» | En serie sube el voltaje; la capacidad no cambia | [F31·s33] |
| «18650 es una química» | Es un formato: 18 × 65 mm | [F31·s31] |
| «La batería guarda electrones» | Guarda iones; los electrones van por el cable | [F31·s04] |
| «SOC 0 % = batería vacía» | El BMS reserva margen | [F31·s25] |
| «El litio se gasta por usarlo mucho» | Envejece sobre todo por temperatura y carga al 100 % | [F31·s49] |
| «La Blade es una química nueva» | Es LFP con otra geometría y sin módulos | [F31·s64] |

### 12.2 Traducción y datos

| Problema | Corrección |
|---|---|
| 万 (wàn) traducido como «millones» | 47,53 万 = 475 300; multiplicar por 10 000 |
| «Berlimas», «Másculino» | Erratas; corregidas solo en el análisis |
| Etiquetas de segmento erróneas (Qin como SUV) | Se conserva la etiqueta original entre comillas y se corrige en la descripción |
| bZ3X «desde 104 800» vs tabla 109 800 | Diferencia de 5 000 CNY; se citan ambos valores |
| F1 anuncia 13 secciones y desarrolla 5 | Truncamiento documentado; el vacío se vuelve pregunta |
| Notas de F3 con «Haga clic aquí» | 22 de 23 notas vacías; se usan solo las diapositivas |
| Notas mexicanas repiten el texto chino | Se ignoran; prevalece la diapositiva |
| Autodescarga del plomo «1 % al día» y «30 % al mes» | Ambas son consistentes; se reportan por periodo |

([04_calidad] §1, §4 [F31·s26])

### 12.3 Las cinco correcciones que más cambian una conclusión

1. **Unidades de F3:** sin la conversión de 万, el top-10 global parecería 25,7 millones en vez de 2,57 millones.
2. **C01 de BYD:** sin resolver la base, cualquier lectura de cuota es falsa.
3. **Capacidad vs energía:** sin voltaje, la comparación de baterías es inválida.
4. **C-rate intensivo:** sin entenderlo, no se puede dimensionar ni cargar un pack.
5. **Fuga vs propagación:** sin distinguirlas, no se entiende qué prometen los fabricantes.

---

### 12.4 Erratas del corpus y del catálogo (v2.12)

| Errata | Lo que dice una fuente | Lo que se verificó | Decisión |
|---|---|---|---|
| Conteo de láminas del deck 11 | El catálogo visual le asigna **0 láminas** | `python-pptx` abre el archivo: **30 láminas y 30 notas** | Prevalece el conteo verificado; se corrigen las citas a `[F45·s01]`–`[F45·s30]` |
| Deck sin registro | No aparecía en §1.3 ni en el catálogo visual | 13 láminas, 13 notas, 2,5 MB, cuatro categorías de equipos | Se registra como **F80** |
| Deck sin imágenes | El corpus visual no tiene carpeta para «Equipos e instrumentos» | El deck es texto y tablas; no aporta figuras | Los ítems de F80 van sin imagen, con motivo declarado |
## 13 · Vacíos y preguntas abiertas

### 13.1 Vacíos del corpus original

| Vacío | Pregunta | Qué lo resolvería |
|---|---|---|
| Infraestructura de carga en México | `PREG-MX-INFRA-CARGA` | Registro CRE/operadores |
| Precios locales de BEV chinos | `PREG-MX-PRECIOS` | Listas de precios, aranceles, tipo de cambio |
| Norma de alta tensión | `PREG-NORMA-AT` | IEC/NOM, manuales de fabricante |
| Costo total de propiedad | `PREG-COSTO-TOTAL` | Seguro, mantenimiento, energía, depreciación |
| Cuota global 2025 | `PREG-CUOTA-2025` | JATO, S&P, CAAM |
| Consolidación de marcas | `PREG-CONSOLIDACION` | Ventas por marca, financiamiento |
| Valor regional del T-MEC | `PREG-TMEC-PORCENTAJE` | Texto del tratado |
| Instrumentos de la ENME | `PREG-ENME-INSTRUMENTOS` | Documento oficial |
| Texto oficial de CDMX | `PREG-TEXTO-CDMX` | Gaceta Oficial |
| NOM de baterías | `PREG-NOM-BATERIA` | DOF / anteproyecto |

### 13.2 Vacíos nuevos detectados al construir 4b, 9b y 12-14b

- **Umbrales de recuperación:** 0,70/0,80 son típicos, no norma; falta la tabla por fabricante ([F30·s32]).
- **Resistencia interna y Cth:** el modelo del simulador usa valores de ejemplo; falta caracterización real ([F31·s24]).
- **Degradación calendárica:** el corpus dice que la temperatura pesa más que los ciclos, pero no da curva ([F31·s49]).
- **Estado sólido:** fechas de industrialización son del material (2026); pueden retrasarse ([F31·s63]).
- **Norma de baterías y de carga:** sigue ausente en la biblioteca ([F20·p01]).
- **Precios mexicanos y costo de propiedad:** no hay datos locales.
- **Empleabilidad:** no se sabe qué porcentaje de egresados trabaja en el sector automotor ([G11]).
- **Contenido de asignaturas:** de la especialidad de Industrial solo se publica el temario completo de la primera ([PREG-MI-CONTENIDO]); faltan AUC-2202 y DAD-1603 ([G11]).
- **BMS:** el original describe funciones y métodos, pero no da umbrales de aislamiento, curvas de degradación ni datos de validación del SOC en un pack real ([F35·s25]–[F35·s44]).
- **Patrón didáctico:** no se midió el aprendizaje de los estudiantes con el deck 12-14b; la mejora es de estructura y claridad, no de resultados de evaluación.

### 13.3 Las preguntas que ordenan la agenda

1. ¿Cuánta infraestructura de carga requiere un mercado mayoritariamente HEV? (`PREG-MX-INFRA-CARGA`)
2. ¿A qué precio llegan realmente los BEV chinos a México? (`PREG-MX-PRECIOS`)
3. ¿Cuál es el costo total de propiedad HEV vs BEV? (`PREG-COSTO-TOTAL`)
4. ¿Qué norma rige la alta tensión en taller? (`PREG-NORMA-AT`)
5. ¿Qué porcentaje del costo del inversor es el IGBT y cómo lo cambia el SiC? (`PREG-IGBT-SIC`)
6. ¿Cuántas de las ~60 marcas nuevas sobrevivirán a 2030? (`PREG-CONSOLIDACION`)
7. ¿Vehículo completo o prototipo a escala en la especialidad ISIC? (`PREG-EMB-ALCANCE`)

---

### 13.4 Deudas de producción (v2.15)

| Deuda | Alcance | Cómo se cierra |
|---|---|---|
| Banco sin piloto | no hay dificultad ni discriminación medidas | aplicar el banco a un grupo y ajustar |

## 14 · Activos y oportunidades

### 14.1 Activos físicos y digitales

| Activo | Qué es | Uso |
|---|---|---|
| **Banco de tren motriz** | Motor, MCU, pedal, selector, batería y relés sobre base móvil | Reproducir la cadena de energía completa ([F30·s33]) |
| **Monoplaza FSAE** | Chasis tubular, motor, batería de tracción, suspensión | Arquitectura real sin carrocería |
| **Banco de ranura aislante** | Modelo de utilidad | Prácticas de seguridad eléctrica ([F34]) |
| **Base modular móvil** | Modelo de utilidad | Practicas de tren motriz ([F34]) |
| **Simulador VB** | 10 formularios, 2 proyectos, documentación de código | Enseñar lógica de control y simulación ([F33]) |
| **Planos 3D** | 42 piezas SolidWorks + ensamblajes | Fabricación y réplica del banco ([F34]) |
| **Versiones didácticas 4b, 9b y 12-14b** | 50, 69 y 59 diapositivas con guion | Docencia inmediata ([F30] [F31] [F36]) |
| **Patrón didáctico** | 7 fases, 18 tipos de lámina, checklist y plantilla de notas | Producir nuevas versiones sin empezar de cero |
| **Sistema de grafos** | 392 nodos y 534 aristas en G00–G13; 496 y 704 en G14 | Investigación y actualización ([G00]–[G14]) |
| **DOCX de integración** | 28 páginas, formato institucional | Trámite de la especialidad ([09_integracion]) |

### 14.2 Oportunidades para el ITZ

| # | Oportunidad | Impacto | Esfuerzo | Primer paso |
|---|---|---|---|---|
| **O1** | Curso-taller de alta tensión y BMS | Alto (empleabilidad) | Medio | Adaptar F2 y F31; buscar banco o vehículo |
| **O2** | Observatorio NEV México (12 indicadores) | Alto (diferenciación) | Medio | Definir indicadores y automatizar captura |
| **O3** | Laboratorio de baterías a escala banco | Alto (I+D y servicio) | Alto | Convenio con UTS; equipo mínimo |
| **O4** | Certificación de técnicos | Medio-alto (ingresos) | Alto | Mapear competencias; buscar aval |
| **O5** | Vinculación con Tier 2 de Puebla-Tlaxcala | Medio (empleo) | Bajo-medio | Mapear proveedores; ofrecer proyectos |

([05_agenda] §3)

**O1 en detalle:** 32–40 h (4–5 sábados); contenido mínimo: seguridad de AT, EPI, bloqueo y etiquetado, medición de aislamiento con megóhmetro, diagnóstico de BMS, lectura de códigos, frenado regenerativo, gestión térmica; evidencia: práctica de aislamiento documentada + diagnóstico de falla simulada. Riesgo principal: no tener vehículo o banco de AT; mitigación con simulador y componentes didácticos.

### 14.3 Temas de tesis y proyectos integradores

1. Diagnóstico de aislamiento en vehículos electrificados: protocolo y valores de referencia para talleres de Morelos.
2. Costo total de propiedad HEV vs BEV en México.
3. Reacondicionamiento de packs de baterías para flotas.
4. Curva de adopción del BEV por entidad e ingreso, 2019–2026.
5. Red de carga y planeación urbana en Zacatepec y Cuernavaca.
6. Formación por competencias en electromovilidad: diseño y evaluación de un curso de AT.
7. **Nuevo:** modelo térmico y de C-rate de un pack didáctico validado contra el simulador ([F31·s24]).
8. **Nuevo:** comparación de ciclos NEDC/WLTC/CLTC aplicada al mismo vehículo ([F30·s23]).

---

## 15 · Agenda de 12 semanas (actualizada)

| Semana | Foco | Producto |
|---|---|---|
| 1–2 | Captura durante el seminario: notas, contactos, material adicional | Bitácora y acuerdos |
| 3–4 | Diagnóstico interno: laboratorios, personal, demanda local | Inventario y mapa de capacidades |
| 5–6 | Diseño de O1 y adaptación de 4b/9b | Temario, prácticas, evaluación |
| 7–8 | Validación con industria y con la UTS | Carta de interés; ajustes |
| 9–10 | Piloto con un grupo; pre/post de H3 | Resultados |
| 11 | Observatorio: primeros 12 indicadores | Tablero inicial |
| 12 | Informe y plan 2027 | Documento de continuidad |

---

## 16 · Índice y mantenimiento

### 16.1 Dónde está cada cosa

| Quiero… | Ir a |
|---|---|
| Entender el dominio desde cero | §4 y §5 de este documento |
| Citar una cifra | Anexo A (cifras clave) y la cita `[F#·s##]` correspondiente |
| Revisar contradicciones | §12 y análisis de calidad en `Analisis_NEV/04_calidad.md` |
| Ver el currículo | §10 |
| Ver la norma | §9 y `Analisis_NEV/07_normativa.md` |
| Diseñar la especialidad ISIC | §10.5 y `Analisis_NEV/08_embebidos.md` |
| Dar clase del vehículo | `4b. Estructura y funcionamiento de VNE - version didactica.pptx` (F30) |
| Dar clase de batería | `9b. Bateria de potencia - conceptos y principio (version didactica).pptx` (F31) |
| Dar clase de BMS | `12-14b. Sistema de gestion de bateria (BMS) - version didactica.pptx` (F36) |
| Dar clase de alta tensión y balanceo | `5-8b. Balanceo de celdas y sistema de alta tension (version didactica).pptx` (F41) |
| Dar clase de bus CAN | `12 Motor de tracción - cableado y bus CAN.pptx` (F51) y `Diapositivas didácticas/CAN BUS - comunicacion del tren motriz - version didactica.pptx` |
| Diseñar o revisar una red CAN | §27 y [`canbus-sim.md`](../canbus-sim.md) |
| Dar clase de los cuatro motores | `15–18 …` (F55–F58) y sus didácticas en `Diapositivas didácticas/` |
| Dar clase de pruebas y mantenimiento del motor | `19–22 …` (F59–F62) y sus didácticas |
| Operar el simulador de red CAN | `Simulador/SimuCANBus/` y §21.8 |
| Replicar el estilo didáctico | §17 (patrón completo, checklist y antipatrones) |
| Ver la estructura formal del conocimiento | [`Conocimiento_acumulado_grafos.md`](Conocimiento_acumulado_grafos.md) |
| Entender el software del proyecto | §21 (Didaktikos, E-Prix, Battery Lab, REA) |
| Revisar el licenciamiento | §22 |
| Ubicar el despliegue del servidor | §23 |
| Configurar el simulador de baterías | Anexo D |
| Entender el eje de tracción integrado (e-axle) | §32 |
| Consultar un diagrama eléctrico real | §33 (manual del AITO M7) |
| Ubicar la biblioteca, los prompts y las imágenes | §34 |
| Revisar los grafos originales | `Analisis_NEV/grafos/00_ontologia.md` |
| Reextraer el corpus | `python Analisis_NEV/_trabajo/extraer_corpus.py` |
| Validar los grafos | `python Analisis_NEV/_trabajo/validar_grafos.py --fix` |
| Inventariar los archivos del directorio | [`INDICE_ARCHIVOS.md`](INDICE_ARCHIVOS.md) y [`INDICE_ARCHIVOS.xlsx`](INDICE_ARCHIVOS.xlsx) (164 archivos, v1.0) |

### 16.2 Cómo añadir conocimiento

1. Añadir el dato como nodo `DAT-` con cita en el grafo hermano.
2. Añadir la arista `EVIDENCIA` hacia el nodo que respalda.
3. Si contradice al corpus, registrarlo en `Analisis_NEV/04_calidad.md` y en §12 de este documento.
4. Si resuelve una pregunta `PREG-`, moverla a `INSG-`.
5. **Actualizar los dos documentos a la vez**: si cambia un nodo o una arista, cambian el capítulo
   narrativo y el conteo (`n_nodos`, `n_aristas`) del grafo. Una actualización parcial deja la pareja
   inconsistente.
6. Si es material didáctico, actualizar el deck con `deckkit` y volver a generar el PDF.

### 16.3 Advertencia de uso

Las cifras son **fieles al corpus**, no necesariamente a la realidad. Antes de usarlas en una publicación,
propuesta o decisión, contrastarlas con fuente primaria: INEGI, ANPACT, CRE, CAAM, aduanas, DOF o Gaceta
Oficial. El nivel de confianza de cada dato está en `Analisis_NEV/03_datos.md`; las inconsistencias
conocidas, en `Analisis_NEV/04_calidad.md`.

---

## 17 · El patrón didáctico y la versión BMS

### 17.1 Qué se produjo

Se consolidó en §17 de este documento un patrón reusable para convertir un deck técnico en una versión didáctica, y se aplicó al tema 12-14:

| Producto | Qué es | Métrica |
|---|---|---|
| **12-14b. Sistema de gestión de batería (BMS) — versión didáctica** *(entregable del tema 12-14; no está en esta carpeta)* | Deck en español con 4 bloques, diagramas, casos, taller y notas, con PDF asociado | **45 → 59 diapositivas** |
| **Patrón de presentaciones didácticas** | Método de 7 fases y catálogo de 18 tipos de lámina | **3 decks validados** |
| **Kit de construcción** | `_work_bms/deckkit.py`, `bkit.py`, 4 partes y assets | **59 láminas, 59 notas** |

La versión didáctica **expande** el original porque el material de origen es telegráfico: 45 diapositivas con listas y diagramas rotulados. Se añadieron la metáfora del médico, los tres relojes, los cuatro métodos de tensión, los dos de corriente, los tres de temperatura, el caso Prius, la ecualización y el taller de SOC. No se eliminó contenido técnico.

### 17.2 El patrón en siete fases

1. **Auditar** el original: texto, notas, imágenes y límites.
2. **Elegir la idea de fondo**: una metáfora con tres consecuencias.
3. **Diseñar 3-5 bloques**: cada uno responde una pregunta distinta.
4. **Elegir tipos de lámina**: 18 tipos probados (definición, arquitectura, tabla, método, caso, taller, etc.).
5. **Escribir notas**: tiempo, analogía, pregunta y transición.
6. **Construir con código**: `deckkit` + `bkit` + funciones por lámina.
7. **Validar y renderizar**: conteo, notas, solapamientos, PDF.

### 17.3 Los tres relojes como patrón de cierre

| Reloj | Decisión | Si falla |
|---|---|---|
| Milisegundos | Protección | Se abre el contactor |
| Segundos | Control | Derating o corte |
| Horas | Estimación | Error de autonomía |

Este cierre no es exclusivo del BMS: se puede reutilizar en gestión térmica, carga o diagnóstico. Es la forma de sintetizar un tema de control sin repetir la lista de funciones.

### 17.4 Métricas y decisiones de diseño

| Decisión | 4b | 5-8b | 9b | 12-14b |
|---|---|---|---|---|
| Relación original → didáctica | 76 → 50 | **33+2 → 56** | 100 → 69 | **45 → 59** |
| Criterio | Reducir repetición | **Unificar y expandir SOP** | Reducir y reorganizar | **Expandir y ejemplificar** |
| Bloques | 4 | 4 (A–D) | 7 | 4 |
| Notas | 50/50 | 56/56 | 69/69 | 59/59 |
| Cierre | Errores + autoevaluación | Checklist + normas + autoeval. | Errores + autoevaluación | Errores + autoevaluación |

**Lectura:** el patrón no impone un número de diapositivas; impone **densidad de decisión**. 4b y 9b reducen porque el original repite; 12-14b expande porque el original no explica.

### 17.5 Cómo reutilizarlo

1. Copiar `_work_bms/` como `_work_<tema>/`.
2. Cambiar `TOTAL`, la etiqueta del footer y los assets.
3. Elegir la idea de fondo y los bloques.
4. Rellenar los tipos de lámina del catálogo.
5. Construir, renderizar, corregir solapamientos y exportar el PDF.
6. Registrar el deck en este documento y en el grafo.

El patrón completo, con medidas, paleta, plantilla de notas, checklist y antipatrones, está en §17.6–§17.9 de este documento.

---

### 17.6 Catálogo de tipos de lámina

Dieciocho tipos probados en tres decks. No son obligatorios: son un repertorio del que se elige según
la pregunta de cada bloque.

| # | Tipo | Cuándo usarlo | Elementos |
|---|---|---|---|
| 1 | Portada | Inicio | Título, tema, versión, chips, foto |
| 2 | Cómo leer | Después de la portada | 4 señales, objetivos, duración |
| 3 | Mapa | Antes del bloque I | 3-5 tarjetas de bloque, hilo conductor |
| 4 | Idea de fondo | Antes del bloque I | «Lo que parece / lo que es» + 3 consecuencias |
| 5 | Divisor | Inicio de bloque | Número romano, título, subtemas, foto |
| 6 | Definición | Bloque I | Frase, «lo que no es», tres escalas |
| 7 | Arquitectura | Bloque I | Diagrama de bloques con flechas y etiquetas |
| 8 | Tres módulos / tres capas | Bloque I | 3 tarjetas + flujo |
| 9 | Lista de funciones | Bloque I | 2 columnas × 5 filas, numeradas |
| 10 | Tabla comparativa | Bloques II-IV | 4-7 filas, 3-5 columnas, sin bordes pesados |
| 11 | Método / circuito | Bloques II-III | Diagrama + fórmula + pros y límites |
| 12 | Caso real | Cierre de bloque | 3 KPI + foto + lección de diseño |
| 13 | Taller | Cierre de bloque | Datos, cálculo, comprobación, error típico |
| 14 | Síntesis | Cierre | Tabla de 3-4 filas + «lo que no cambia» |
| 15 | Glosario | Cierre | 12-16 términos en dos columnas |
| 16 | Errores | Cierre | 8 trampas con remisión a lámina |
| 17 | Autoevaluación | Cierre | 8 preguntas + actividad |
| 18 | Respuestas | Cierre | 8 respuestas + «para continuar» |

**Medidas base (13,333 × 7,5 in).** Márgenes 0,62 in · cabecera con kicker 10,5 pt, título 27 pt y
subtítulo 12,5 pt · pie 8,5 pt con «NN / TT» · tarjetas de radio 0,07-0,10 con acento lateral de
0,055 in · banda de idea clave de 12,1 × 0,60 in a 6,34 in del borde superior · nunca menos de 7,2 pt
en pantalla.

### 17.7 Sistema visual

| Rol | Hex | Uso |
|---|---|---|
| Tinta | `#14213B` | Texto principal |
| Tinta suave | `#5F6E88` | Texto secundario |
| Fondo | `#F6F8FC` | Fondo claro |
| Azul | `#2563EB` | Estructura y conceptos |
| Verde | `#0E9F6E` | Energía, aciertos, síntesis |
| Ámbar | `#C2760B` | Advertencias y preguntas |
| Rojo | `#D92D20` | Errores, seguridad, límites |
| Violeta | `#6D28D9` | Balanceo, estados, propuestas |
| Teal | `#0D9488` | Medición e instrumentación |

**Tipografía:** Segoe UI para texto y Segoe UI Semibold para títulos; título de lámina 27 pt con
interlineado 0,95; cuerpo 8-10 pt con 1,2-1,3.

**Señales:** `IDEA CLAVE` en el color del bloque · `PARA PENSAR` en ámbar con borde discontinuo ·
`OJO, TRAMPA` en rojo · `NOTA DEL EXPOSITOR` en verde. Un solo acento dominante por lámina; nunca dos.

### 17.8 Plantilla de notas

```
GUION (n min)
· Idea que debe quedar: ...
· Analogía: ...
· Pregunta: "..." (respuesta esperada: ...).
· Transición: "ya sabemos X; ahora, Y".
```

Buenas prácticas: no leer la diapositiva; bullets cortos, no párrafos; la suma de tiempos debe dar la
duración declarada; las respuestas de la autoevaluación se escriben en las notas de la lámina de
respuestas.

### 17.9 Checklist de calidad y antipatrones

**Contenido.** La idea de fondo aparece en portada, mapa y cierre · cada bloque tiene una pregunta y
una respuesta · hay al menos un caso real y un taller · las trampas remiten a una lámina concreta · el
glosario cubre las siglas de pantalla.

**Diseño.** Ninguna lámina con más de 7 elementos · títulos que no se parten en tres líneas · tarjetas
que no se solapan · textos que caben en su caja (revisión visual) · fotos sin texto en otro idioma.

**Producción.** `TOTAL` coincide con el número real · todas las láminas tienen notas · el archivo abre
sin reparaciones · existe PDF si el flujo lo requiere.

**Los ocho antipatrones:** traducir diapositiva por diapositiva · meter tres ideas en una lámina ·
notas que repiten la pantalla · diagramas con texto en otro idioma · tablas nativas gigantes · cerrar
con «¿preguntas?» · inventar datos para llenar una lámina · olvidar el pie o el total.

**Caso F41 (el más reciente).** 33 + 2 diapositivas de origen → **56** unificadas, 4 bloques, 24
imágenes, 2 gráficas y nota en las 56. Confirma la regla del patrón: 4b y 9b **reducen** porque el
original repite; 12-14b y 5-8b **expanden o unifican** porque el original es telegráfico o está
partido en dos temas.

### 17.10 Especificación reproducible auditada sobre los cuatro decks (v2.1 · 2026-11-30)

La auditoría programática (`_work/audit_didacticas.py`) sobre las 234 diapositivas acumuladas de `4b`, `5-8b`, `9b` y `12-14b` confirma un estándar único y añade precisiones operativas obligatorias para toda presentación nueva (confianza **A** en datos medidos; **B** en reglas normativas derivadas):

1. **Separación de sistemas visuales (`deckkit.py` vs. `Estilos-globales/`).** Las presentaciones académicas de `Diapositivas didácticas/` emplean el **sistema editorial técnico VNE** (`deckkit.py`, paleta sobria `#0A1830` / `#F6F8FC` y tipografía `Segoe UI` / `Segoe UI Semibold`), **no** la identidad gamificada web de `Estilos-globales/` (Didaktikos: `#7CDBD5`, `#F53240`, `#F9BE02`, `#02C8A7`, `#914499`, Fredoka/Nunito/Bruno Ace). Ambas paletas conviven con propósitos distintos: aula/taller técnico vs. plataforma web gamificada.
2. **Tokens exactos del kit vigente (`_work_hv/deckkit.py`).** Se adopta `_work_hv/deckkit.py` como versión canónica porque añade soporte de negrita en línea `**texto**` dentro de `para()`. Paleta completa (16 constantes hex):
   - Superficies y tintas: `BG=#F6F8FC`, `WHITE=#FFFFFF`, `NAVY=#0A1830`, `NAVY2=#132444`, `LINE=#DCE3EE`, `INK=#14213B`, `INK2=#24344F`, `MUTED=#5F6E88`.
   - Acentos y tintes: `BLUE=#2563EB` (`BLUE_T=#E7EEFD`), `GREEN=#0E9F6E` (`GREEN_T=#E3F6EE`), `TEAL=#0D9488`, `CYAN=#0E7490`, `AMBER=#C2760B` (`AMBER_T=#FDF1DC`), `RED=#D92D20` (`RED_T=#FDE8E6`), `VIOLET=#6D28D9` (`VIOLET_T=#F0E9FD`).
3. **Nuevos tipos de lámina consolidados en `5-8b` (tipos 19 y 20 del catálogo):**
   - **Tipo 19 · Checklist operativo imprimible** (`[F41·s52]`): rejilla de verificación de taller en una sola lámina para temas con protocolos críticos de seguridad.
   - **Tipo 20 · Tabla de referencias normativas** (`[F41·s53]`): compendio de normas (GB/T, IEC, ISO, NOM) y umbrales citados en el deck.
4. **Piso tipográfico y densidad verificada.** Aunque §17.6 establecía 7,2 pt como mínimo, la auditoría detectó micro-etiquetas de **6,0–7,0 pt** en diagramas densos (`5-8b`: 101 corridas < 7,5 pt; `12-14b`: 70; `9b`: 42; `4b`: 9), 1 caja fuera de lienzo en `5-8b` (`s22`) y pies duplicados en `12-14b`. **Regla vigente para decks nuevos (`8b`, `15-16b`, `17-18b` y posteriores):**
   - **0** corridas `< 7,5 pt` (etiquetas de diagrama ≥ 7,5–8,0 pt; cuerpo y tablas ≥ 8,5–10,5 pt; títulos 27 pt; divisores 31 pt / numeral 74 pt).
   - **Densidad objetivo:** 120–170 palabras/lámina (nunca superar ~220); dividir láminas densas en lugar de reducir la tipografía.
   - **0** desbordamientos fuera de `13,333 × 7,5 in`, **0** pies duplicados o desfasados, **0** caracteres mojibake (UTF-8 estricto sin BOM) y **0** imágenes con distorsión de relación de aspecto `> 8 %`.
5. **Tratamiento gráfico y multimedia:**
   - Portada y divisores oscuros usan `pic_fit()` (recorte centrado sin deformación en franja derecha `x ≈ 8,30–8,55 in`).
   - Fotografías técnicas y recortes usan `pic_contain()` (encuadre completo sin recortar detalle) dentro de tarjeta blanca con borde `LINE` y pie de figura con fuente `[F#·s##]`.
   - Diagramas con rótulos en chino se **redibujan como gráficos vectoriales nativos en español** con primitivas de `deckkit.py` (`rect`, `rrect`, `arrow`, `flow`, `pill`, `num_badge`); jamás se insertan capturas con texto chino ilegible sin traducir.
6. **Convención de entregables y QA reproducible:**
   - Nomenclatura: `Diapositivas didácticas/<#b>. <Tema sin acentos en filename> (version didactica).pptx` + exportación `.pdf` homóloga vía PowerPoint COM (`_work/render_pptx.py`).
   - Carpeta de código: `_work_<tema>/` con `deckkit.py`, `bkit.py`, `part1.py`…`part4.py`, `build_deck.py`, `assets/` y `render/` (PNG 1920×1080 para inspección visual).
   - Notas obligatorias en 100 % de las láminas con plantilla `GUION (n min)` + referencia explícita a fuente `[F#·s##]` / `[F#·n##]`.
   - Verificación dual obligatoria antes de cierre: `audit_didacticas.py` (programática) + inspección visual de PNGs renderizados.

## 18 · Alta tensión y operación segura (F38)

**La idea de fondo.** El sistema de alta tensión es la parte del NEV donde un error no se perdona: trabaja entre 300 V y 800 V (algunos modelos pasan de 800 V), cuando el límite de seguridad del cuerpo humano es 50 V CA / 120 V CC (en ingeniería se adoptan 36 V CA / 60 V CC) y el umbral letal por fibrilación ventricular es de 30–50 mA ([F38·s10]). Por eso esta fuente dedica 33 diapositivas a la **norma de operación**, no solo al circuito.

### 18.1 Plataformas de voltaje

| Plataforma | Rango real de trabajo | Lectura |
|---|---|---|
| 400 V | 230–450 V | Plataforma tradicional dominante ([F38·s03]) |
| 800 V | 550–930 V (hasta 950 V) | Valor promedio; no es 800 V constante ([F38·s03]) |

La plataforma de 800 V admite tres arquitecturas según cuántos componentes la soportan: **800 V global** (motor, batería, control, A/C y DCDC a 800 V; máxima eficiencia y costo), **medio 800 V** (solo componentes clave a 800 V; compromiso costo-beneficio) y **solo batería a 800 V** (carga rápida de alta tensión con el resto en 400 V) ([F38·s04]).

### 18.2 Los componentes que portan alta tensión

Batería de potencia, motor de tracción, caja de distribución (PDU), compresor eléctrico, DC/DC, OBC, PTC, relé de alta tensión, **interruptor de mantenimiento** y mazo de cables de alta tensión ([F38·s05]).

- **Interruptor de mantenimiento (service switch).** Va en serie dentro del pack; se retira para hacer seguro el mantenimiento y se guarda en el bolsillo del operario ([F38·s06]).
- **Mazo de alta tensión.** Conecta los componentes AT; su diseño obedece a cinco factores: alto voltaje, gran corriente (hasta cientos de amperios instantáneos), grado de protección (IP67: hermético al polvo y a inmersión temporal), inmunidad a interferencias electromagnéticas y costo ([F38·s07]–[F38·s09]).

### 18.3 Protecciones de seguridad de alta tensión

| Protección | Qué hace | Fuente |
|---|---|---|
| Interbloqueo HVIL | Vigila la integridad del circuito AT; si se desconecta un conector corta la alimentación | [F38·s14] |
| Detección con tapa abierta | Interruptores que cortan la energía al abrir tapas de componentes AT | [F38·s14] |
| Protección contra fugas | Corta si la corriente de fuga supera el umbral (mA) | [F38·s14] |
| Monitoreo de aislamiento | Vigila la resistencia AT-masa; alarma si baja de 100 Ω/V | [F38·s15] |
| Descarga activa / pasiva | Activa: baja el bus a <60 V CC en segundos; pasiva: resistencias redundantes | [F38·s15] |
| Protección contra colisiones | El sensor de airbag corta la energía en choque | [F38·s16] |
| Conexión equipotencial | Une las carcasas AT a masa para evitar descargas indirectas | [F38·s16] |

### 18.4 Equipo de protección personal (PPE)

El principio central de selección es el **margen de 1,5 veces**: la norma GB/T 47439—2026 exige que el nivel de resistencia de los guantes sea >1,5× el voltaje de trabajo (400 V → guantes ≥1000 V; 800 V → ≥1500 V) ([F38·s18]). El resto del PPE: casco (GB 2811), gafas/careta antiarco (GB 14866; las gafas de miopía no sustituyen), calzado/botas aislantes (suela 5 kV; corta el circuito a tierra), traje antiarco/ignífugo, alfombra aislante (≥5 mm) y **herramientas aisladas IEC/EN 60900 con certificación VDE** (probadas a 1000 V CA / 1500 V CC) ([F38·s19]–[F38·s27]).

Orden de colocación: **casco → traje → calzado → gafas → guantes**; se trabaja en pareja (uno opera, otro supervisa) y el PPE se retira en orden inverso solo tras confirmar el corte de energía ([F38·s28]).

### 18.5 Operación estándar de corte de energía

Cuatro reglas de hierro: (1) corte de energía + verificación de ausencia de tensión + etiquetado, los tres indispensables; (2) guantes, calzado y herramientas aisladas; (3) dos o más personas; (4) esperar >5 min tras el corte. Solo se puede tocar el lado de alta tensión cuando está **por debajo de 60 V** ([F38·s31]). El protocolo de cuatro pasos: apagar y guardar la llave → desconectar el negativo de la batería de 12 V (aislando el terminal) → retirar el interruptor de mantenimiento y esperar 5–10 min → desconectar primero el mazo de baja y luego los de alta ([F38·s32]).

**Lectura:** F38 cierra el vacío que este documento registraba como `RIE-ALTA-TENSION` («sin norma citada ni umbral de aislamiento», antes [F2·s29]). Ahora hay normas (GB/T 47439, GB 2811, GB 14866, IEC 60900) y umbrales (100 Ω/V, 60 V, margen 1,5×) con fuente explícita.

---

### 18.6 Los siete pasos y la verificación de ausencia de tensión

El original fija cuatro pasos; la versión didáctica (F41) los desglosa en siete para que no falte
ninguno:

| # | Paso | Por qué |
|---|---|---|
| 1 | Apagar y guardar la llave | el vehículo debe quedar sin energía y sin capacidad de arranque |
| 2 | Desconectar la batería de 12 V (borne negativo, aislado) | sin 12 V los relés de AT no pueden cerrar |
| 3 | Esperar la descarga inicial | el BMS y los relés caen; los condensadores empiezan a descargarse |
| 4 | Retirar el MSD y guardarlo en el bolsillo | abre la serie del pack y evita que alguien lo reponga |
| 5 | Esperar 5-10 minutos | descarga de los condensadores de MCU, OBC y PFC |
| 6 | Verificar ausencia de tensión | solo por debajo de **60 V CC** se puede continuar |
| 7 | Desconectar los mazos: primero baja tensión, después alta | el orden inverso deja el BMS despierto |

**Verificación correcta:** multímetro de categoría **CAT III** verificado contra una fuente conocida
*antes* y *después* de medir; medición entre positivo y negativo **y** de cada polo a chasis; registro
del valor y la hora. Un 0 V medido en el punto equivocado no significa nada.

### 18.7 Las cinco fuentes de peligro y las cuatro barreras

| Fuente de peligro | Qué la caracteriza |
|---|---|
| Voltaje y corriente | 300-950 V frente a un límite de 36 V; 30-50 mA bastan para fibrilar |
| Arco y energía acumulada | el aire se rompe a 400 V; un pack de 60 kWh no tiene diferencial que lo corte |
| Colisión con el sistema energizado | el relé puede quedar pegado y el mazo seguir vivo |
| Fallo de aislamiento | la carrocería se energiza; se detecta en **Ω/V**, no a simple vista |
| EMI y riesgo químico | interferencia sobre el bus CAN y electrolito con riesgo de **HF** |

| Barrera | Qué hace |
|---|---|
| HVIL | bucle de baja tensión en todos los conectores: corta la AT **antes** de que los contactos se separen |
| Detección de tapa abierta | corta al abrir la tapa de un componente de AT |
| Fuga y monitoreo de aislamiento | mide corriente a chasis y resistencia AT-masa; alarma por debajo de **100 Ω/V** |
| Descarga activa y pasiva | baja el bus a menos de 60 V en segundos; la pasiva es la redundancia |

**Las cuatro reglas de hierro:** cortar, verificar y etiquetar · equipo aislante completo · trabajo en
pareja · esperar más de 5 minutos.

## 19 · Vehículos eléctricos de baja velocidad (F39)

**La idea de fondo.** Además de la docencia y el mantenimiento de VE de alta velocidad, existe un sector práctico y accesible: los **vehículos eléctricos de baja velocidad (LSEV)** — triciclos, cuadriciclos de baja velocidad, vehículos turísticos, carritos de golf, pickups agrícolas, vehículos mineros, maquinaria agrícola eléctrica, barredoras — que abarca diseño, fabricación, venta y mantenimiento ([F39·s16]).

### 19.1 El caso chino en cifras

| Modelo | Precio (CNY) | Autonomía / potencia | Fuente |
|---|---|---|---|
| Geely Xingyuan 2026 | desde 65 800 | 310/410 km; 58/85 kW; celdas CATL; ~11 kWh/100 km urbano | [F39·s02] |
| Geely Panda mini | 39 900–53 900 | 120/200 km; 20/30 kW; LFP 9,61/17,03 kWh | [F39·s06] |
| Chery Little Ant 2026 | 54 900–60 900 | 271 km CLTC; 36 kW; carga 30–80 % en 40 min | [F39·s04] [F39·s05] |
| Shenghao A6 | — | hasta 500 km; máx. 63 km/h | [F39·s13] |

### 19.2 La lección de Zhidou

Zhidou dominó el segmento de VE compactos: su cuota superó habitualmente el 60 % y tocó **87 % en 2015**, pero en 2018 se retiraron los subsidios para autonomías <150 km y en 2019 quebró. El éxito y el fracaso vinieron del mismo factor: **descuido de la actualización tecnológica** ([F39·s07]). Es la advertencia más citada del deck: no se compite en LSEV solo por precio.

### 19.3 La pregunta que abre para México

El ponente cierra preguntando: ¿cuál es la normativa actual de México para los LSEV? ¿conviene comprar completos o desarrollarlos? ¿podemos fabricarlos o proponer reglamentos y normas? ([F39·s16]). Esa pregunta conecta con el vacío ya registrado en el sistema: la LGMSV y el reglamento de CDMX regulan el **VEMEPE** (hasta 350 kg, [F18·p01] [F19·p08]), pero no existe un régimen claro para los LSEV de trabajo y turismo. La oportunidad de negocio y el hueco normativo son las dos caras del mismo tema.

---

## 20 · Balanceo de celdas (F40)

**La regla que ordena todo.** El número de resistencias de balanceo es igual a los **grupos en serie S**, independiente de los paralelos P: las celdas en paralelo se autoequilibran entre sí y no necesitan resistencia individual ([F40·s01]).

| Caso | Configuración | Resistencias de balanceo | Fuente |
|---|---|---|---|
| Wuling Hongguang MINI EV (ternario, antigua) | 26S1P · 96 V nominal | 26 (balanceo pasivo) | [F40·s01] |
| Módulo Audi e-tron (pouch ternario) | 3S4P · 11,1 V; 36 módulos en serie | 3 por módulo × 36 = **108** | [F40·s02] |

**Nota de método.** La máquina integrada de prueba y reparación de capacidad usa **balanceo activo**; la mayoría de los automóviles de serie emplean **balanceo pasivo** (disipar el exceso como calor) ([F40·n02]). F40 aterriza con ejemplos concretos lo que el grafo ya modelaba como `PROC-ECUALIZACION-PASIVA` y `PROC-ECUALIZACION-ACTIVA` ([F35·s34] [F35·s35]).

---

### 20.6 Pasivo y activo, con cifras

| | Pasivo | Activo |
|---|---|---|
| Eficiencia | 0 % (la energía se disipa en calor) | 80-90 % |
| Corriente típica | 50-200 mA | 1-10 A |
| Tiempo para igualar 1 Ah | horas (≈ 21 h con 47 mA) | minutos |
| Costo | bajo | 3-10× mayor |
| Complejidad | baja | alta |
| Dónde se usa | coches de serie | equipos de prueba, premium, packs grandes |

**Por qué el pasivo domina en serie:** con 108 grupos harían falta 108 convertidores activos. El pasivo
solo puede **descargar**, así que un fallo del MOS nunca puede inyectar energía a una celda: es
*fail-safe* por diseño.

**La cuenta del calor:** `P = I²·R`. Con 100 mA sobre 68 Ω son 0,68 W por rama; con 108 ramas activas
a la vez, ≈ 73 W calentando el pack sin ventilación propia.

### 20.7 Adquisición de señales: lo que hay antes del balanceo

`grupos en serie → multiplexor → AFE → aislamiento galvánico → MCU del BMS`

| Requisito | Valor típico |
|---|---|
| Canales por AFE | 12-16 grupos, encadenando varios AFE |
| Precisión | ±1-2 mV (crítico en LFP) |
| Frecuencia de muestreo | 1-10 Hz por canal |
| Aislamiento | > 2,5 kV entre AT y baja tensión |

En LFP, un 10 % de SOC en la meseta son apenas 10-20 mV: un error de 5 mV puede ocultar un
desequilibrio real o inventar uno inexistente.

### 20.8 Fallas del balanceo y diagnóstico

| Falla | Síntoma | Cómo se detecta |
|---|---|---|
| Resistencia abierta | el grupo nunca baja y arrastra el corte de carga | ΔV antes y después de la ventana de balanceo |
| MOS en corto | la celda se descarga sin control, incluso apagado | amanece más baja cada día |
| Canal de medición muerto | el BMS no ve ese grupo y puede sobrecargarlo | valor fijo o 0 V en el diagnóstico |
| Celda agotada | se balancea sin parar y no sube | la rama se calienta y el ΔV no se corrige |

**Diagnóstico en 10 minutos:** cargar al 100 % y dejar enchufado 12 h. Si el ΔV sigue alto, el balanceo
no actúa; si un grupo bajó solo, hay una rama en corto.

## 21 · Plataforma Didaktikos: del corpus al software

### 21.1 Arquitectura general

Aplicación web **100 % frontend estática** (HTML5 + SVG/Canvas + CSS3 + JavaScript ES6+), sin backend
ni frameworks pesados. Funciona por `file://` (offline), en `http://localhost` y en producción
(`didaktikos.com.mx`).

| Punto de entrada | Función |
|---|---|
| `index.html` (raíz) | redirección inmediata a `web/index.html` |
| `iniciar_simulador.bat` | lanza el navegador predeterminado en Windows |
| `web/index.html` | SPA con vistas: Inicio, Menú BEV, Menú HEV, lienzo interactivo, documentación y anotaciones |
| `ANOTACIONES_APRENDIZAJE.md` | documento técnico maestro (≈ 69,6 KB) de funcionamiento y topología |

```
Simulador/
├── ANOTACIONES_APRENDIZAJE.md   # funcionamiento y topología
├── index.html                   # redireccionador
├── iniciar_simulador.bat        # lanzador Windows
├── rea/                         # herramienta REA compilada
├── rea.cmd                      # wrapper de terminal
├── conocimiento_acumulado.md    # registro de decisiones (absorbido aquí)
└── web/
    ├── css/style.css            # estilos EV, modo oscuro/claro y visor
    ├── img/                     # activos gráficos
    ├── js/app.js                # navegación y eventos
    ├── js/audio.js              # sintetizador Web Audio API
    ├── js/data.js               # dispositivos, terminales y respuestas
    ├── js/notes_data.js         # payload de anotaciones offline
    ├── js/notes_renderer.js     # renderizador Markdown sin dependencias
    ├── js/simulator.js          # motor SVG de cableado y validación
    └── index.html               # aplicación interactiva
```

> **Estado 02-01-2027.** El directorio `Simulador/rea/`, el proyecto C# y los artefactos `bin/`/`obj/` ya no están en disco; `rea.cmd` quedó como wrapper huérfano. El análisis de §21.2–§21.3 se conserva como registro histórico. El simulador operativo es `Simulador/web/` (F33) y el portal de `Simulador/`. Ver §63.

### 21.2 REA: instalación, parche y compilación

REA (*Reverse Engineer Anything*) es un clon de `morluto/rea` (CLI 6.10.1) que se usa para leer el
binario heredado. Su instalación exigió un parche de compatibilidad:

1. El `package.json` restringe `engines.node`; con Node 24.19 falla la instalación.
2. Se relaja a `^22.23.4 || >=24.19.0` y se instala con `npm install --force`.
3. Se compila con `npm run compile` y se expone con el wrapper `rea.cmd`.

### 21.3 Ingeniería inversa del simulador legacy (C# · .NET Framework 4.8)

El simulador original es una aplicación WinForms con **8 páginas**:

| Página | Contenido |
|---|---|
| 1-4 | Marco, menú BEV y vistas de sistema |
| 5 | Menú HEV con tres arquitecturas |
| 6 | Híbrido en serie: 7 componentes, 6 conexiones (combustible, mecánica, eléctrica) |
| 7 | Híbrido en paralelo: 6 componentes, 5 conexiones con acoplador común |
| 8 | Híbrido combinado: 7 componentes, 7 conexiones con divisor planetario (PSD) |

**Inventario reconstruido:** 16 dispositivos y 22 conexiones (17 lógicas + 5 de otro tipo). Las
tipologías de flecha del original codifican la naturaleza de cada enlace: señal unidireccional y
bidireccional (`RSArrow`, `LSArrow`, `LRSArrow`), potencia unidireccional y bidireccional (`RDArrow`,
`LDArrow`, `LRDArrow`) y acoplamiento mecánico en doble línea (`DLine`).

### 21.4 E-Prix: la carrera didáctica

Producto cartesiano de **4 plataformas × 4 químicas = 16 combinaciones**:

| Plataforma | Masa | Potencia |
|---|---:|---:|
| Urbano | 1 250 kg | 80 kW |
| Sedán | 1 650 kg | 160 kW |
| Camioneta | 2 150 kg | 220 kW |
| Utilitario | 1 850 kg | 120 kW |

Químicas: LFP, NCM, NiMH y plomo-ácido. Los packs se calibran entre **11,2 y 27,2 kWh** para que cuatro
vueltas produzcan un swing de SOC didáctico (45-80 %). El plomo se acota a `m_pack ≤ 0,35 · m_base`
para que complete la carrera sin superar los 700 kg de batería: pierde siempre, pero termina.

**Pistas:** Mónaco 3,5 km · Dubái 4,6 km · México 4,3 km · Paul Ricard 5,2 km.

**Cálculo de trazada:** `tools/build-circuits.mjs` extrae el `centerline` del SVG, estima la curvatura
con círculos de Menger (3 puntos consecutivos) y calcula

$$v_{\max} = \sqrt{\frac{a_{lat}}{\kappa}}, \quad a_{lat} = 12\ \text{m/s}^2,\ v \in [40, 320]\ \text{km/h}$$

Genera **800 waypoints** con pasadas hacia atrás para el *lookahead* de frenado.

**Motor determinista:** paso fijo `dt = 1/120 s` independiente del refresco; Canvas a 60 Hz con
interpolación lineal y HUD a 10 Hz; PRNG **Mulberry32** con semilla (`?seed=1234`); y un **ledger**
que audita la conservación de energía (batería = ruedas + Joule + fricción − regeneración) con margen
**±2 %**.

### 21.5 Battery Design Lab

Valida empíricamente los siete casos analíticos del curso (§Anexo D.9): V1 125S → 133 Wh/kg y 80 kW a
2C; V2 de +9 a +36 K; V3 de 400 a 353 y 305 km; V4 de 5 a 9,5 mΩ a −20 °C; V5 autodescarga a 6 meses;
V6 225 W frente a 22,5 W; V7 142 kJ en ≈ 3 s.

### 21.6 Soluciones de integración (errores reales y su arreglo)

| Problema | Solución aplicada |
|---|---|
| `import()` en script clásico resuelve contra `document.baseURI`, no contra la carpeta del JS | importador multiruta con `tryImports` (`./eprix/`, `eprix/`, `../eprix/`) |
| symlinks en `web/assets` rompen Apache/Nginx y Git en Windows | sustituidos por directorios reales de SVG |
| una sola vía de acceso al módulo | cuatro: `#view_eprix`, `#nav_eprix`, `#card_goto_eprix` y `web/eprix/eprix.html` en pestaña aparte |

### 21.7 Qué aporta esta capa al conocimiento

El corpus dice **qué es** un vehículo de nueva energía; la plataforma demuestra **que se puede enseñar
con él**: convierte las ecuaciones en algo que se toca, y obliga a que cada cifra esté citada para poder
auditarla. Es la prueba de consistencia del resto del documento.

### 21.8 SimuCANBus: reconstrucción web de CANTest e integración en el Hub (F66)

Tercer simulador de la plataforma y contraparte ejecutable tanto de [`canbus-sim.md`](../canbus-sim.md) como
de la especificación obtenida por ingeniería inversa estática de **CANTest v2.33** (§27.8.1, [F66]). Vive en
`Simulador/SimuCANBus/` y, a diferencia del SPA estático del resto del sitio, es un proyecto **React 19 +
TypeScript 5.8 + Vite 6** con pruebas unitarias (**Vitest: 11/11 pruebas OK**) e idiomas `es/en/zh`
sincronizados con `localStorage("simulador_lang")`:

| Capa | Piezas | Función |
|---|---|---|
| `src/components/` | `FrameMonitor`, `TransmitPanel`, `DbcAnalyzerPanel`, `BusUsagePanel`, `ErrorDiagPanel`, `ToolsPanels` | Monitor con agrupación por ID y periodo, envío básico/avanzado (JSON persistido), DBC/J1939 con sparklines, gráfica de carga de bus 60 s, diagnóstico SJA1000 ECC/ALC, reproductor `.can`, grabación real-time, filtros HW y terminal Web Serial |
| `src/core/` | `canHub.ts`, `sja1000.ts`, `errors.ts`, `types.ts` | Broker reactivo pub/sub (reemplaza `FrmAnalysis.dll`, ring buffer 3 000–100 000), tabla SJA1000 BTR0/BTR1 y filtros Single/Dual + rango, catálogo completo de 21 errores ZLG (`0x0001..0x30007`) y decodificador bit a bit ECC/ALC |
| `src/transports/` | `virtualBusTransport`, `webSerialTransport`, `wsBridgeTransport`, `wireCodecs` | HAL `ICanTransport` (paridad con `ControlCAN.dll`): **Web Serial API** (`navigator.serial` con 5 codecs: SLCAN/Lawicel, Waveshare USB-CAN-A Variable y Fijo 20 B, ZLG 13 B binario y ASCII Candump/CSV), **Simulador Bus EV virtual** (J1939 `BSD`/`CSD`, inversor, pack, `EMCY_118`, Heartbeat, respuesta interactiva en `0x100` e inyección de 6 fallas) y **WebSocket CANET-TCP 13 B** (batch hasta 110 tramas) |
| `src/modules/` | `dbcParser`, `fileFormats`, `busUsage` | Parser DBC (`BO_`, `SG_` Intel/Motorola con `M`/`m<N>`, `VAL_`, más `VAL_TABLE_`, `CM_`, `SIG_VALTYPE_` IEEE-754 y PGN J1939 18-bit), codec binario legacy `.can` (`"Zhiyuan CAN Data"` + 24 B `VCI_CAN_OBJ`), fragmentación cruda Modo 0, rotación CSV (65 536) / TXT (10 000) y cálculo de carga CAN 2.0A/B |

**Integración en `Simulador/hub.html` y patrón de compilación dual (`file://` + HTTP):**
1. **Tarjeta protegida:** nueva sección `group_can` (*Bus CAN y telemetría*) en `hub.html` apuntando a `SimuCANBus/dist/index.html`, con claves `hub_group_can`, `hub_group_can_desc`, `demo_simucanbus` y `demo_simucanbus_desc` sincronizadas en `site/js/site-i18n.js` (`240` claves en `es/en/zh`).
2. **Bundle IIFE clásico sin CORS y puerta CSP-safe:** un plugin en `vite.config.ts` (`didaktikosHubGatePlugin`, `apply: 'build'`) compila a formato **IIFE** (`dist/assets/simucanbus.bundle.js` con CSS inyectado en `<style>`), convierte el script a `<script defer>` e inyecta `data-site-root="../../"` + puerta de sesión solo en producción (sin afectar `npm run dev`). En el despliegue endurecido (§31.2, [F65]), la puerta inline de `SimuCANBus/dist/index.html` se migró al script externo CSP-safe `site/js/session-gate.js` y Nginx bloquea (`403`) `SimuCANBus/src/`. Así opera offline vía `file://` (`iniciar_simulador.bat`, Simulador EV) y vía `http://localhost` / `https://` (habilitando **Web Serial API**).
3. **Verificación y pendiente operativo:** `node tools/verify-site.mjs` valida las **8 páginas HTML** (incluyendo `SimuCANBus/dist/index.html`) con **0 problemas**. Como pendiente registrado en la sesión, `C:\Program Files (x86)\CANTest\Informacion - Web Serial API.txt` (2 760 B) resultó copia de `PROMPT.txt`; si existe un protocolo serial propietario de taller, se añade como codec adicional en `src/transports/wireCodecs.ts` sin tocar la UI ni los motores de análisis.

Cierra el círculo de §27: la física y la gramática del CAN (F51), el contrato de bits (F52), los
registros (F53), la ingeniería inversa del instrumento (F54, F66) y la conectividad Web Serial se vuelven
una herramienta manipulable y auditable en el navegador.

---

## 22 · Marco legal y licenciamiento

### 22.1 Titularidad

Obra didáctica original de **Tomás Emmanuel Higareda Pliego**: código, diagramas, esquemas de Figma,
base de datos, lógica, imágenes y marcas. Realizada **fuera de horario laboral** y con deslinde
institucional (LFDA art. 83): no es obra por encargo ni propiedad del ITZ.

### 22.2 Licencia híbrida GPL v3 + HEUL v1.0

| Elemento | Contenido |
|---|---|
| Licencia base | GNU GPL v3 (copyleft, atribución perpetua) |
| Aviso de adhesión | HEUL v1.0, *Aviso Contractual de Uso Educativo Exclusivo* |
| Identificador SPDX | `GPL-3.0-only AND LicenseRef-HEUL-1.0` |

**Permitido:** aprendizaje en clases impartidas directamente por el autor.
**Prohibido:** uso comercial (apps, SaaS, consultoría), proyectos externos e impartición por otros
docentes o instituciones.
**Contribuciones de alumnos** (LFDA art. 109): se ceden voluntariamente al dominio público.
**Terceros:** se reconocen las licencias originales en `THIRDPARTY.md`.

### 22.3 Consecuencias por infracción

Arts. 27, 83, 86 y 231 de la LFDA: multas de **1 000 a 40 000 UMAs**, cese de la obra, indemnización
civil y acción penal si hay lucro; protección internacional por el Convenio de Berna y DMCA.

### 22.4 Protocolo de publicación en GitHub

1. Elegir **«None»** en el selector de licencias (las plantillas de GitHub no admiten modelos híbridos).
2. Subir a la raíz un `LICENSE` propio con el texto íntegro de GPL v3 **concatenado** con las cláusulas
   de HEUL v1.0.
3. Poner la cabecera **SPDX** en cada archivo de código (`.py`, `.js`, `.sql`) y el aviso fijado en los
   lienzos de diseño.

---

## 23 · Mapas de referencia

### 23.1 Árbol FHS del servidor

```text
/ (raíz del sistema)
│
├── var/
│   ├── www/                    <-- [CÓDIGO WEB / APIs] sitios y apps servidos por Nginx/Apache
│   └── log/                    <-- logs del sistema y servicios (nginx/, auth.log, syslog)
│
├── opt/                        <-- [SOFTWARE / DOCKER] apps autónomas, docker-compose
│
├── home/                       <-- carpetas de usuarios
│   └── <usuario>/.ssh/authorized_keys
│
├── root/                       <-- carpeta del superusuario
│   └── .ssh/authorized_keys
│
├── etc/                        <-- configuraciones
│   ├── nginx/                  <-- virtual hosts y proxy inverso
│   ├── ssh/                    <-- sshd_config
│   └── systemd/system/         <-- servicios propios (.service)
│
├── usr/
│   ├── bin/                    <-- comandos de usuario (python3, node, git)
│   └── local/                  <-- software compilado o manual
│
├── tmp/                        <-- temporales (se borran al reiniciar)
├── bin -> usr/bin
└── sbin -> usr/sbin
```

### 23.2 Mapa de sitio del simulador

```text
1. PORTADA / ACCESO (/ o /home)
│   ├── Presentación del simulador y objetivos pedagógicos
│   ├── Selección de perfil (Estudiante / Instructor / Modo Libre)
│   └── Acceso rápido / Login (opcional)
│
2. CENTRO DE SIMULACIÓN (/simulador)
│   ├── Panel de instrumentación / dashboard principal
│   │   ├── Variables en tiempo real (voltaje, corriente, SoC, temperatura, velocidad)
│   │   └── Controles de mando (aceleración, frenado, marcha, carga)
│   ├── Vistas del sistema
│   │   ├── Vista 3D / interactiva del vehículo o componente
│   │   ├── Diagrama de bloques / flujo de energía
│   │   └── Esquema eléctrico unifilar interactivo
│   └── Inyección de fallas y escenarios (/simulador/escenarios)
│       ├── Falla de aislamiento / alta tensión
│       ├── Sobrecalentamiento de celda / thermal runaway
│       └── Degradación de inversor / motor
│
3. MÓDULOS DIDÁCTICOS / GUÍAS (/modulos)
│   ├── Módulo 1: Fundamentos y arquitectura del sistema
│   ├── Módulo 2: Tren motriz y banco de baterías (HV)
│   ├── Módulo 3: Protocolos de seguridad y desenergización
│   └── Prácticas de laboratorio guiadas (/modulos/practicas)
│
4. EVALUACIÓN Y REPORTES (/evaluacion)
│   ├── Test diagnóstico / cuestionarios interactivos
│   ├── Registro de telemetría de la sesión
│   └── Exportar reporte de práctica (PDF / CSV)
│
5. DOCUMENTACIÓN Y AYUDA (/ayuda)
│   ├── Manual de usuario del simulador
│   ├── Glosario técnico y simbología eléctrica
│   └── Acerca de Didaktikos / créditos
```

**Lectura.** El árbol FHS dice **dónde vive** el software; el mapa de sitio dice **qué ve** el usuario.
Juntos convierten la arquitectura de §21 en algo desplegable y navegable.

---

---

## 24 · Tecnología de motor de tracción, control y refrigeración (F43 + F49 originales · F46 didáctica)

> **Nota de trazabilidad (v2.3).** El tema se reparte en **dos originales complementarios** que juntos cubren el título completo. **F43** (`8.…`, 8 diapositivas) aporta el sistema de refrigeración motor/MCU y la norma térmica vigente desde el 1 de marzo de 2025. **F49** (`1.…`, 55 diapositivas) aporta el temario teórico del motor y su control —historia, ventajas frente a la combustión, entorno y requisitos, estructura del sistema de propulsión, tipos de motor, tendencias y coincidencia—, que era justamente lo que faltaba cuando se registró `RIE-TRUNCAMIENTO-F43`. La versión didáctica **8b (F46, 46 diapositivas + PDF)** conserva el 100 % de F43 y teje PMSM/IM/SRM, MCU/FOC/MTPA y curvas par-velocidad cruzando el corpus; con F49 esas piezas dejan de ser solo ampliación **C** y pasan a tener fuente primaria. La **versión didáctica 1b (F50, 35 diapositivas + PDF)** se construyó desde F49 con 5 bloques y notas en todas las láminas; se entrega en `Diapositivas didácticas/`.

### 24.1 Refrigeración del motor y MCU (F43, confianza A)

- **Generación de calor:** el núcleo del estátor y el bobinado del estátor sufren pérdidas tanto durante el **accionamiento** como durante la **recuperación de energía** ([F43·s02]).
- **Cinco fuentes de calor del VNE:** batería de tracción, motor de accionamiento, controlador de motor (MCU), convertidor DC-DC y cargador a bordo (OBC) ([F43·s02]).
- **Cinco componentes del circuito líquido:** bomba eléctrica de refrigerante, radiador, ventilador eléctrico (ubicado detrás del radiador), depósito de expansión de refrigerante y refrigerante ([F43·s02]).
- **Disposición hidráulica y cascada térmica:** salida inferior del radiador → entrada de la bomba eléctrica → impulsión hacia el **MCU primero** (y OBC si comparte lazo, como en la Figura 11 del **Geely Emgrand EV300**) → **motor de tracción después** → retorno superior al radiador, con el tanque de expansión en el punto más alto ([F43·s03]–[F43·s06]).

### 24.2 Norma térmica vigente desde el 1 de marzo de 2025 (F43·s07, confianza A)

Aplicable a **BEV** y **PHEV (incluyendo EREV)**; fija cuatro límites de temperatura en inspección de seguridad:

| Subsistema | Límite máximo | Fuente |
|---|---|---|
| Batería LFP (`LiFePO₄`) en carga-descarga | **≤ 65 °C** | `[F43·s07]` |
| Batería ternaria NCM en carga-descarga | **≤ 60 °C** | `[F43·s07]` |
| Motor de accionamiento | **≤ 175 °C** | `[F43·s07]` |
| Controlador de motor (MCU) y convertidor DC-DC | **≤ 95 °C** | `[F43·s07]` |

**Inferencia de diseño (confianza B):** la brecha de 80 °C entre el límite de la electrónica (`≤ 95 °C`) y el motor (`≤ 175 °C`) justifica termodinámicamente por qué el refrigerante frío entra siempre primero al MCU y luego al motor ([F43·s03] [F43·s07] [F46·s31]).

### 24.3 Historia y ventajas del motor eléctrico (F49·s03–s09, confianza A)

- **Tres hitos que ordenan la historia:** Faraday fabrica en **1821** el primer modelo experimental de motor eléctrico; Gramme inventa en **1870** el generador de CC y en **1873** el motor de CC; Tesla patenta en **1888** el motor de CA por inducción ([F49·s03]).
- **Ventaja 1 — ancho de par:** el motor de combustión solo da par eficiente en una banda estrecha de revoluciones y exige una transmisión grande y compleja; el motor eléctrico da par eficiente en un rango de velocidad mucho más amplio ([F49·s04]).
- **Ventaja 2 — respuesta:** el par del motor responde **dos órdenes de magnitud** más rápido que el del motor de combustión; por eso el control eléctrico sustituye mecanismos mecánicos e hidráulicos pesados y lentos ([F49·s07]).
- **Ventaja 3 — propulsión distribuida:** pasar de la conexión rígida a la flexible permite motores en ruedas, vehículos voladores y separar carrocería de chasis ([F49·s09]).
- **Datos de aceleración citados:** Model S Plaid **2,1 s** (0–100 km/h), Model X Plaid **2,9 s**, Model 3 Performance **3,3 s**, Model Y Performance **3,7 s** ([F49·s08]).

### 24.4 Entorno, requisitos y estructura del sistema de propulsión (F49·s10–s17, confianza A)

- **Cinco rasgos del entorno de uso:** cambios frecuentes de carga (ciclos NEDC/WLTC), impactos y vibración, energía limitada a bordo, el propio motor como carga y exposición a lluvia y polvo ([F49·s10] [F49·s11]).
- **IP67 en el motor de tracción:** frente al rango industrial IP23–IP65, el VNE usa IP67 (6 = protección total contra polvo, 7 = inmersión temporal) ([F49·s12]).
- **Nueve requisitos automotrices:** par alto a baja velocidad y potencia constante a alta; gran potencia instantánea y capacidad de sobrecarga; alta eficiencia en todo el rango; bajo ruido; frenado regenerativo; confiabilidad en ambiente adverso; tamaño y peso de **1/2 a 1/3** del motor industrial; estructura simple y robusta para producción; bajo costo ([F49·s13] [F49·s14]).
- **Estructura del sistema:** motor + convertidor de potencia (CC-CC o CC-CA según el motor) + controlador + sensores (V, I, velocidad, par, posición y temperatura) + batería; el controlador traduce pedal/acelerador/freno y realimenta el lazo ([F49·s15]–[F49·s17]).
- **Clasificación por alimentación:** motores de CC (derivación, serie, compuesta e imán permanente), de CA (asíncrono de jaula o bobinado; síncrono de imán permanente o de rotor bobinado) y de onda cuadrada (BLDC y reluctancia conmutada) ([F49·s18]).

### 24.5 Tipos de motor y tendencias (F49·s19–s39, confianza A)

**Comparativa de los cuatro tipos** ([F49·s20]):

| Métrica | CC | CA asíncrono | Imán permanente | Reluctancia conmutada |
|---|---|---|---|---|
| Velocidad (rpm) | 4 000–6 000 | 12 000–20 000 | 4 000–10 000 | >15 000 |
| Factor de potencia | — | 82–85 | 90–93 | 60–65 |
| Eficiencia máxima | 85–89 % | 94–95 % | 95–97 % | 85–90 % |
| Eficiencia a carga | 80–87 % | 90–92 % | 85–97 % | 78–86 % |
| Sobrecarga | 200 % | 300–500 % | 300 % | 300–500 % |
| Zona de potencia constante | — | 1:5 | 1:2,25 | 1:3 |
| Masa / tamaño | Pesado / grande | Medio | Ligero / pequeño | Ligero / pequeño |
| Costo del controlador | Bajo | Alto | Alto | Regular |

- **Tendencia 1 — multiplicación de motores (propulsión distribuida):** del motor central a los motores en el borde de la rueda o en la rueda (hub motor). Hitos: Porsche **1900/1902**, Robert en los **1950**, General Electric **1968** (rueda eléctrica en minería), Luciole **1996**, KAZ **2001** (311 km/h), Eliica **2011** (370 km/h), Michelin Volage **2008** y los chinos GAC y Chery Riich X1-EV en **2011** ([F49·s21]–[F49·s29]).
- **Tendencia 2 — integración todo en uno:** **3 en 1** = EM + G-BOX + IPU; **4 en 1** = IPU + DCDC + OBC + HV-BOX; **6 en 1** = EM + G-BOX + IPU + DCDC + OBC + HV-BOX; Huawei ofrece **7 en 1**. Proveedores citados: Bosch (50–300 kW, 1 000–6 000 N·m), GKN, ZF y BYD (plataformas de 40/70/120/180 kW) ([F49·s30]–[F49·s36]).
- **Tres vectores de la integración:** alta velocidad (los motores de gama media-alta superan los **16 000 rpm**, frente a ~12 000 de mercado), transmisión **multietapa** y **diseño de plataforma** ([F49·s37]–[F49·s39]).

### 24.6 Indicadores de desempeño y coincidencia del motor (F49·s40–s54, confianza A)

- **Diez indicadores:** potencia nominal y máxima, velocidad nominal y máxima, par nominal y máximo, par de rotor bloqueado, voltaje nominal, corriente nominal y frecuencia nominal ([F49·s41]–[F49·s44]).
- **Escalas normalizadas:** niveles de potencia de **1 kW a 200 kW** y superiores; niveles de voltaje de **36 V a 600 V** ([F49·s41] [F49·s43]).
- **Tres regímenes:** plena carga (nominal, estado óptimo), sobrecarga (sobrecalentamiento y vida corta) y carga ligera (eficiencia y factor de potencia deficientes) ([F49·s44] [F49·s45]).
- **Coincidencia (matching):** la potencia nominal se dimensiona por la velocidad máxima; la máxima debe cubrir además la pendiente máxima y la aceleración; se cierran las relaciones de par máximo y voltaje nominal con el pack ([F49·s46]–[F49·s52]).
- **Ejercicio del curso:** masa 1 000 kg, f = 0,015, A = 2,5 m², C_D = 0,35, η_T = 0,9 y v_max = 70 km/h para acotar la potencia nominal; dos preguntas de reflexión con pack LFP de 40 kWh y C-rate de 1C/2C y 0,5C/1C ([F49·s53] [F49·s54]).

> **Corrección de confianza (v2.3).** F46 atribuía a ampliación **C** el detalle de PMSM/FOC y la tabla de motores; F49 confirma con fuente primaria la existencia de los cuatro tipos, sus rangos y la metodología de matching. Donde F49 y F46 discrepan en cifras puntuales (p. ej. eficiencia PMSM 95–97 % en F49 frente a 92–96 % en F46), prevalece la fuente original F49 y la diferencia se documenta.

---

## 25 · Enfriamiento, inspección y mantenimiento de la batería de potencia (F44 original · F47 didáctica)

### 25.1 Los cuatro modos de gestión térmica (F44·s03–s14, confianza A)

| Modo | Tipo | Medio / principio | Casos reales citados | Fuente |
|---|---|---|---|---|
| **1. Natural** | Pasivo | Carcasa cerrada; intercambio solo con ambiente | BYD y Nissan tempranos | `[F44·s04]` `[F44·n04]` |
| **2. Aire** | Activo | Pasivo (aire externo) o activo (preenfriado/A/C) | Modelos JP/KR tempranos; **Toyota** (A/C cabina → soplador → pack → maletero; variante con evaporador interno) | `[F44·s05]`–`[F44·s08]` `[F44·n05]` |
| **3. Líquido** | Activo | Anticongelante (glicol); solución preferida en pasajeros | **BMW i3, Tesla Model S, Chevrolet Volt, BMW Brilliance Zinoro, Geely Emgrand EV** | `[F44·s09]`–`[F44·s13]` |
| **4. Directo** | Activo | Calor latente de evaporación en evaporador interno del pack | Eficiencia **3–4×** mayor que líquido | `[F44·s14]` |

- **Conmutación multicircuito:** el Chevrolet Volt combina 3 circuitos (radiador, A/C y PTC) gobernados por el BMS; el Tesla Model S conecta motor y batería **en serie** en frío (para calentar la batería con el motor) y **en paralelo** en calor para disipar independientemente ([F44·s10]).
- **Geometría de contacto:** el Chevrolet Volt usa **canales paralelos** con glicol entre pares de celdas pouch (cara grande, compacto, bajo costo) ([F44·s11]); el Tesla Model S emplea **serpentines en serie** entre celdas 18650 (16 módulos), con mayor dificultad estructural y elevada **pérdida de presión** ([F44·s12] [F44·s13]).

### 25.2 Seis dispositivos clave y reglas de taller (F44·s15–s20, confianza A)

1. **Bomba de agua eléctrica:** motor CC sin escobillas de imán permanente (BLDC); **estrictamente prohibido operar en vacío sin refrigerante** (desgaste rotor-estátor → daño total) ([F44·s15]).
2. **Compresor eléctrico:** motor + reductor + compresor; integra 4 autoprotecciones (subtensión, sobretensión, sobrecorriente, sobretemperatura). Tensiones según nota original: control BT `9–15 V`, plataforma 400 V `220–420 V`, alta tensión/autobuses `580–600 V` ([F44·s16] [F44·n16]).
3. **Condensador y evaporador:** ciclo de compresión de vapor (alta presión condensador cede calor → estrangulamiento → baja presión evaporador absorbe calor) ([F44·s17] [F44·n17]).
4. **Receptor de líquido:** almacena refrigerante líquido tras el condensador ([F44·s18]). *Errata de fuente documentada:* la lámina original menciona «amoníaco líquido» (calco industrial); en VNE automotrices se emplean R134a, R1234yf o CO₂ (R744) ([F47·s25]).
5. **Refrigerante:** agua limpia + anticongelante + anticorrosivo + aditivos; colores (verde, rojo, azul, morado, naranja, rosa) son colorantes; **no mezclar marcas ni modelos distintos**; usar el especificado en manual ([F44·s19]).
6. **Tanque de expansión:** volumen presurizado para purga, dilatación y llenado; no sobrellenar; si se vacía por completo, verificar y rellenar abriendo también la tapa del radiador; **debe ubicarse más alto que todos los componentes del circuito** ([F44·s20]).

### 25.3 Mantenimiento en tres niveles y erratas aclaradas (F44·s21–s24, confianza A)

| Nivel | Puntos clave y criterios numéricos | Aclaración de ingeniería | Fuente |
|---|---|---|---|
| **Diario** | Guantes aislantes en terminales (sin fuerza excesiva); revisar alarmas; voltaje total **90–126 V**; registrar V, T, I y SOC en pantalla. Prohibido operar con fallas. | `90–126 V` equivale a pack compacto/didáctico ~30S NCM (`3,0–4,2 V/celda`); escalar a `230–450 V` (400 V) o `550–930 V` (800 V) según `[F38·s03]` (`[F47·s32]`). | `[F44·s22]` |
| **Nivel A** | Carcasa/sujetadores; mazos AT; aislamiento polo + y − a tierra **> 20 MΩ**; prueba con interruptor AT desconectado (**> 20 MΩ**, caída **< 10 mV**); conectores y datos BMS. | `> 20 MΩ` es resistencia de aislamiento respecto a tierra (no óhmica interna en serie de celdas); `< 10 mV` verifica caída de contacto (`[F47·s34]`). | `[F44·s23]` |
| **Nivel B** | Grado IP (sin agua ni electrolito); voltímetro digital polos totales a carrocería **< 10 V**; escáner + **tarjeta CAN** (SOC, T, consistencia); **llave dinamométrica** evitando contacto con carrocería; limpiar corrosión con **alcohol**; no usar ante daño grave. | Complementa el piso normativo de alarma `100 Ω/V` de `[F38·s15]`. | `[F44·s24]` |

---

## 26 · Desmontaje y montaje del paquete de batería y puntos clave de seguridad (F45 original · F48 didáctica)

- **Ámbito (4 escenarios):** mantenimiento de batería (módulos/BMS), tratamiento por inmersión en agua, reparación tras colisión y trabajos de chasis que requieren desmontar el pack integral ([F45·s03]).
- **Cinco reglas de hierro:** (1) prohibido sin EPP ni supervisor; (2) prohibido sin corte, verificación de ausencia de tensión ni medición de aislamiento; (3) prohibido una sola persona (≥ 2 operando + vigía); (4) prohibido golpear, comprimir, arrastrar o volcar el pack; (5) prohibido fuego abierto, fumar y electricidad estática ([F45·s04]).
- **Personal y preparación:** ≥ 2 técnicos certificados en VNE + 1 vigía de seguridad dedicado (no opera, solo vigila y detiene) + supervisor de mecánica en sitio (≥ 3–4 personas) ([F45·s05] [F45·n05]); elevador/pórtico, dispositivo de izaje dedicado, almohadilla, manta ignífuga, extintor, señalización AT, multímetro aislado 1000 V, guantes y vasos aislados, llave dinamométrica calibrada ([F45·s06]).
- **Cinco condiciones previas:** vehículo en P con freno de mano y calzos; llave alejada **≥ 1 metro**; corte AT en 3 pasos (apagar, negativo 12 V, extraer MSD); verificación de ausencia de tensión **`< 36 V`**; área limpia sin inflamables ([F45·s07]).
  - **Discrepancia documentada (`< 36 V` vs. `< 60 V CC`):** `[F38·s31]` fija `< 60 V CC` como límite general de seguridad en corriente continua, mientras `[F45·s07]` impone `< 36 V` como estándar interno más estricto del taller. En operación prevalece siempre el umbral más estricto (`< 36 V`) ([F48·s12]).
- **Desmontaje (6 pasos):** (1) periféricos/MSD + aislar conectores AT y marcar BT; (2) despresurizar lento tanque expansión + recoger refrigerante + sellar bocas + marcar recorrido; (3) elevar + **bloquear seguro elevador** + placa inferior y clips; (4) **sujetar el pack con ligera presión ANTES de quitar pernos**; (5) pernos **primero centro, luego alrededores, en diagonal** + clasificar; (6) descenso lento vigilado + **almohadilla suave** + **prohibido personal debajo** ([F45·s08]–[F45·s15]).
- **Montaje (6 pasos):** (1) inspección previa de 10 min (sellos, conectores, **re-medir aislamiento**, tuberías); (2) izaje y alineación lenta en pasadores sin forzar ni invertir frente; (3) **apriete en diagonal de en medio hacia los lados** (primero a mano, luego gradual por etapas al par estándar del fabricante); (4) mangueras + conector AT con **«clic» audible** + conector BT sin pines retraídos + placas; (5) **refrigerante específico NEV** + purga de aire + cero fugas + prueba bomba eléctrica; (6) MSD con guantes aislantes + 12 V + limpieza sin herramientas olvidadas ([F45·s16]–[F45·s23]).
- **Verificación tras encendido (4 etapas):** (1) ON con **0 DTC en BMS, VCU y MCU**; (2) V/SOC/T coincidentes con registro previo + aislamiento + carga/descarga + lógica enfriamiento; (3) prueba de carretera (**Ready**, conducción, regeneración, sin ruidos/T anormal, **carga rápida y lenta**); (4) inspección final de chasis + **archivo fotográfico y registros completos** ([F45·s24]–[F45·s28]).
- **Siete líneas rojas (prohibiciones absolutas):** (1) sin corte ni verificación de tensión; (2) golpes/caídas/compresión/perforación; (3) apretar sin orden diagonal; (4) entregar sin purgar ni detectar fugas; (5) forzar encendido con aislamiento no conforme; (6) desmontaje/montaje brusco sin supervisión ni dispositivo de izaje; (7) instalar pack inundado o accidentado sin inspección exhaustiva ([F45·s29]).
- **Responsabilidad institucional:** proyecto de mayor nivel de riesgo controlado en sitio por supervisor; **responsabilidad conjunta** de operador y supervisor; archivo obligatorio de fotografías y registros ([F45·s30]).

## 27 · Bus CAN y comunicación VCU-MCU (F51–F54)

**Qué añade este bloque.** Hasta la v2.3 el bus CAN aparecía como una tecnología mencionada de pasada (`TEC-CAN`, «500 kbit/s» en [F35·s10]) y como herramienta de taller («tarjeta CAN» en la revisión Nivel B, §25). Con F51–F54 el bus pasa a ser **un sistema con su propia física, su propia gramática y su propio instrumento**: cómo se cablea el motor, cómo se codifica un nivel eléctrico, cómo se arma una trama, cómo se reparte un identificador de 29 bits en registros, cómo se documenta una red real (la matriz VCU-MCU) y con qué software se verifica en el banco (CANTest). La especificación del simulador que operacionaliza todo esto está en [`canbus-sim.md`](../canbus-sim.md) (documento hermano de software).

### 27.1 Origen, problema y topología

- **El problema que resuelve el bus.** En la época del control por microcontroladores, un vehículo con un solo ECU tenía un arnés manejable; al multiplicarse los sistemas electrónicos, el cableado uno-a-uno se vuelve un cuello de botella: en un sedán mediano el arnés llega a **≈4 % de la masa**, **≈300 conectores**, **≈2 000 pines** y **más de 1,6 km de cable**, y cada conector añadido reduce la fiabilidad ([F51·s06]–[F51·s08], confianza A).
- **La solución.** Un **bus** es una línea troncal de comunicación pública que transporta información entre componentes funcionales; frente a las topologías en estrella, árbol, malla o anillo, el bus CAN usa **troncal con derivaciones cortas** ([F51·s09] [F51·s10], A).
- **El estándar.** **CAN** (*Controller Area Network*) es el bus de red de área de controlador desarrollado por **BOSCH** a principios de los años 80 para monitoreo y control automotriz; bajo costo, alta utilización del bus, alcance de hasta **10 km** y velocidad máxima de **1 Mbps** ([F51·s11], A).
- **Los ECUs de la red.** La **VCU** (*Vehicle Control Unit*) decide par, velocidad y modo; el **MCU** (*Motor Control Unit*) ejecuta el par; el **BMS** gobierna la batería; el **OBC** carga; el **DC-DC** mantiene los 12 V; la **PDU** distribuye la alta tensión ([F30·s11] [F30·s14] [F30·s26], A). El bus es el sistema nervioso que los une: sin él, la decisión de la VCU no llega al MCU.

### 27.2 Niveles eléctricos y terminación

| Concepto | Valor | Lectura de ingeniería | Fuente |
|---|---|---|---|
| Bus inactivo | CAN_H 2,5 V · CAN_L 2,5 V | Diferencial 0 V; nadie transmite | [F51·s12] |
| Nivel **dominante** (lógico 0) | CAN_H **3,5 V** · CAN_L **1,5 V** | Diferencial 2 V; **el 0 gana** el arbitraje | [F51·s12] |
| Nivel **recesivo** (lógico 1) | CAN_H 2,5 V · CAN_L 2,5 V | Diferencial 0 V; cede el paso | [F51·s12] |
| Terminación | **120 Ω solo en los dos extremos físicos**; en paralelo ≈ **60 Ω** medidos entre CAN_H y CAN_L | Coincidencia de impedancia; reduce la reflexión | [F51·s33] |
| Error de terminación | Falta, exceso o posición incorrecta | Inestabilidad de comunicación | [F51·s33] |

> **Regla de oro del bus:** la resistencia no se pone «en cada nodo»; se pone **en los dos extremos**. El multímetro entre CAN_H y CAN_L debe leer ≈60 Ω; si lee 120 Ω falta una, si lee 40 Ω sobra una ([F51·s33], A). Es un criterio de inspección de tres segundos que ningún manual de ECU explica.

### 27.3 Estructura de la trama

La trama de datos tiene **siete campos** ([F51·s21], A):

| Campo | Bits | Contenido | Fuente |
|---|---|---|---|
| **SOF** | 1 | Bit dominante; solo cuando el bus está inactivo; sincroniza | [F51·s22] |
| **Arbitraje** | 12 (estándar) / 32 (extendida) | 11 bits de ID + RTR; en la extendida, 11 base + SRR + IDE + 18 extendidos + RTR | [F51·s23] [F51·s24] |
| **Control** | 6 | DLC (4) + IDE + r0 en la estándar; DLC (4) + r1 + r0 en la extendida | [F51·s26] |
| **Datos** | 8 × DLC | 0–8 bytes, **MSB primero** por byte | [F51·s29] |
| **CRC** | 15 + 1 | Secuencia CRC de 15 bits + delimitador recesivo | [F51·s24] [F51·s29] |
| **ACK** | 2 | Intervalo de respuesta + delimitador; el receptor convierte el recesivo en dominante | [F51·s30] |
| **EOF** | 7 | Siete bits recesivos consecutivos | [F51·s31] |

**Los cuatro tipos de trama** ([F51·s20], A): **datos** (transporta), **remota** (pide datos con el mismo ID), **error** (cualquier nodo al detectar un error) y **sobrecarga** (retardo adicional). **Dos formatos** por longitud del identificador: **estándar de 11 bits** (ID28…ID18) y **extendida de 29 bits** (11 base + 18 extendidos) ([F51·s20] [F51·s23] [F51·s24]).

**Bits de control que se confunden siempre** ([F51·s25], A): **RTR** es dominante en trama de datos y recesivo en remota; **SRR** es siempre recesivo y ocupa el lugar del RTR en la extendida; **IDE** es dominante en estándar y recesivo en extendida. El **DLC** es de 4 bits y admite **solo {0…8}**: «no se admiten otros valores» ([F51·s27], A).

### 27.4 Numeración: binario, hexadecimal y la regla de los 4 bits

El tema dedica siete láminas a la conversión porque **un ID, un DLC y un byte se leen en tres bases distintas** ([F51·s13]–[F51·s19], A):

| Operación | Regla | Ejemplo resuelto |
|---|---|---|
| Binario → decimal | Expansión por pesos de bit | `10110011B` = **179** ([F51·s14]) |
| Decimal → binario | División entre 2 con restos, o comparación con pesos | **49 → 110001** ([F51·s17]); **37 → 100101** ([F51·s18]) |
| Binario ↔ hexadecimal | Agrupar de **4 bits** desde el punto decimal, rellenando con ceros | 1 nibble = 1 dígito hex ([F51·s19]) |
| Notación | Sufijos `B` (binario), `H` (hex), `D` o sin sufijo (decimal) | `3A5H`, `00111010B`, `39D` ([F51·s15]) |

La consecuencia práctica: **el ID `0xC07F0A7` no es una cadena, son 29 bits**; y un byte `0xA7` son dos nibbles (`A` y `7`) que se leen de un vistazo. Sin esta regla, el ejercicio IDR es imposible.

### 27.5 Los registros IDR: dónde vive el identificador

En un controlador tipo SJA1000, el identificador extendido se reparte en cuatro registros de 8 bits, **intercalando los bits de control** ([F53·T1] [F51·s35], A):

| Registro | Bit7 | Bit6 | Bit5 | Bit4 | Bit3 | Bit2 | Bit1 | Bit0 |
|---|---|---|---|---|---|---|---|---|
| IDR0 | ID28 | ID27 | ID26 | ID25 | ID24 | ID23 | ID22 | ID21 |
| IDR1 | ID20 | ID19 | ID18 | **SRR** | **IDE** | ID17 | ID16 | ID15 |
| IDR2 | ID14 | ID13 | ID12 | ID11 | ID10 | ID9 | ID8 | ID7 |
| IDR3 | ID6 | ID5 | ID4 | ID3 | ID2 | ID1 | ID0 | **RTR** |

**Ejercicio resuelto** ([F53·p1] [F53·T2], A): para el identificador extendido **`0xEAF96F5C`** se descartan los **tres bits más significativos** (`111`), quedan 29 bits (`0x0AF96F5C`) y, con **SRR = 1**, **IDE = 1** (trama extendida) y **RTR = 0** (trama de datos), resulta:

| IDR0 | IDR1 | IDR2 | IDR3 |
|---|---|---|---|
| `0101 0111` = **0x57** | `1101 1010` = **0xDA** | `1101 1110` = **0xDE** | `1011 1000` = **0xB8** |

Verificación independiente (de este documento): `0xEAF96F5C & 0x1FFFFFFF = 0x0AF96F5C`, y el reparto bit a bit reproduce los cuatro valores. **La trampa es doble**: (1) el valor de 32 bits tiene 3 bits de más que se descartan, no se enmascaran al final; (2) SRR/IDE/RTR **no son bits del ID** y se intercalan en medio del registro IDR1 ([F53·p29]–[F53·p31], A).

### 27.6 La matriz VCU-MCU (F52): la red real del curso

**Cabecera de la trama** ([F52·Sheet1], A): mensaje **`VCU_MCU`**, ciclo **20 ms**, longitud **8 bytes**, trama **extendida**, ID **`0xC07F0A7` (MCU0)** y **`0xC07F1A7` (MCU1)** —un bit de diferencia por cada MCU adicional ([F51·s34])—, protocolo **J1939-21**, **500K/250K**, formato **Intel LSB** ([F51·s34], A).

| # | Señal | Byte·bit | Long. | Factor | Offset | Rango físico | SNA | Unidad |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | `VCU_TrqReq` | 0·0 | 16 | 0,1 | −3200 | −3200 … 3353,5 | `0xFFFF` | Nm |
| 2 | `VCU_SpdReq` | 2·16 | 16 | 1 | −32000 | −32000 … 33535 | `0xFFFF` | rpm |
| 3 | `VCU_ModeReq` | 4·32 | 8 | 1 | 0 | 0 … 255 | `0xFF` | — |
| 4 | `VCU_Enable` | 5·40 | 1 | 1 | 0 | 0 … 1 | `0x01` | — |
| 5 | `VCU_Discharge` | 5·41 | 1 | 1 | 0 | 0 … 1 | `0x01` | — |
| 6 | `VCU_MainContactorStatus` | 5·42 | 1 | 1 | 0 | 0 … 1 | `0x01` | — |
| 7 | `VCU_PreChargedStatus` | 5·43 | 1 | 1 | 0 | 0 … 1 | `0x01` | — |
| 8 | `VCU_BrakePedalSignal` | 5·44 | 1 | 1 | 0 | 0 … 1 | `0x01` | — |
| 9 | `VCU_HandbrakeSignal` | 5·45 | 1 | 1 | 0 | 0 … 1 | `0x01` | — |
| 10 | `VCU_GearSignal` | 5·46 | 2 | 1 | 0 | 0 … 3 | `0x03` | — |
| 11 | `Reserve` | 6·48 | 12 | 1 | 0 | 0 … 4095 | `0xFFF` | — |
| 12 | `VCU_Canlife` | 7·60 | 4 | 1 | 0 | 0 … 15 | `0x0F` | — |

**Semántica de control** ([F52·f5] [F51·s34], A):
- `VCU_ModeReq`: Bit0 **Parada** · Bit1 **Marcha libre** · Bit2 **Tracción directa** · Bit3 **Frenado** · Bit4 **Tracción inversa** · Bit5 **Modo de control (0 par / 1 velocidad)** · Bit6–7 reservados.
- `VCU_Enable` (habilitación), `VCU_Discharge` (descarga activa), `VCU_MainContactorStatus` (contactor principal), `VCU_PreChargedStatus` (precarga), `VCU_BrakePedalSignal` (pedal de freno), `VCU_HandbrakeSignal` (freno de mano): todos **1 bit**, 0 = inactivo / abierto, 1 = activo / cerrado ([F52·Sheet1], A).
- `VCU_GearSignal`: **2 bits** — 0 Neutral (N), 1 Avance (D), 2 Reversa (R), 3 Reservado ([F52·f23], A).
- `VCU_Canlife`: **conteo secuencial de 0 a 15** (4 bits); es un latido, no una medida ([F52·f25], A).

**Las dos fórmulas del contrato** ([F51·s34] [F51·s36], A): `valor real = valor de bus × precisión (factor) + desplazamiento (offset)` y, al revés, `dato de bus = (valor real − desplazamiento) / factor`. El offset de `VCU_TrqReq` es **−3200**, no 0: con factor 0,1, el código bruto 0 da −3200 Nm y el 65 534 da 3353,4 Nm. Por eso el rango declarado (−3200…3353,5) solo se explica con ese offset.

**Cinco trampas que la matriz enseña** (B/C, documentadas en el simulador):

1. **El SNA es el código de todos-unos en las 12 señales** (`0xFFFF`, `0xFF`, `0xFFF`, `0xF`, `0x03`, `0x01`). Como coincide con el máximo físico, el tope de cada rango queda **reservado**: el valor válido máximo es un paso menor (3353,4 Nm; 33 534 rpm; 254 en modo; 4094 en reserva; 14 en `Canlife`) ([F52·f1]–[F52·f25], A/B). En las **seis señales de 1 bit** el SNA (`0x01`) coincide con el único estado activo, de modo que una lectura literal impediría habilitar el MCU: la columna O es un código genérico de todos-unos, no un SNA por señal (B).
2. **El «bit inicial» de la matriz es absoluto** (0…63), no dentro del byte: `VCU_SpdReq` vale 16 con byte 2 ([F52·f3], A).
3. **La trama usa los 64 bits: no hay ningún hueco.** `Reserve` cubre el byte 6 completo más el nibble bajo del byte 7 (bits 48–59) y `VCU_Canlife` el nibble alto (bits 60–63); cualquier señal nueva obliga a recortar `Reserve` o a subir el DLC ([F52·f24] [F52·f25], B).
4. **No hay columna de emisor ni de receptor**: la dirección se deduce del nombre (`VCU_MCU`) y de la práctica, no del archivo ([F52·Leyenda_ES], A).
5. **El offset coincide con el mínimo** en las dos señales de 16 bits, lo que facilita la lectura pero oculta que no es cero ([F52·f1] [F52·f3], B).

### 27.7 El experimento del banco (F51·s36)

| Emisor | ID | Nombre | Factor | Offset | Valor real | Código de bus | Byte |
|---|---|---|---:|---:|---:|---:|---|
| VCU | `0x5EE` | Apertura del pedal de aceleración | 0,01 | 0 | 0,5 | **50** | 1 |
| VCU | `0x5EE` | Velocidad del vehículo | 0,1 | 0 | 20 | **200** | 2 |
| MCU | `0x6FF` | Velocidad del motor | 1 | 0 | 250 | **250** | 1 |
| MCU | `0x6FF` | Temperatura | 0,1 | −30 | −13 | **170** | 2 |

Condiciones del experimento: **intervalo de 50 ms**, **1 000 transmisiones**, una trama por envío, **trama estándar**, **500 kb/s**; los datos van de izquierda a derecha del byte 1 al byte 8 ([F51·s36], A). Los cuatro códigos se calcularon con la fórmula de la propia lámina.

> **Dos culturas de trama en el mismo curso.** La matriz del fabricante es **extendida, de 8 bytes, a 20 ms**; el experimento del banco es **estándar, de 2 bytes, a 50 ms**. No son versiones una de otra: son dos contratos distintos. Enseñar la diferencia es más valioso que enseñar cualquiera de los dos ([F52·Sheet1] [F51·s36], B).

> **Trampa de la temperatura (T-06).** Con 8 bits y `factor 0,1 / offset −30`, el campo solo alcanza **−30,0…−4,5 °C**: sirve para el ejemplo de la lámina (−13 °C) pero no para un motor caliente. La lámina no da la longitud del campo; el simulador reproduce el dato, muestra el rango real y deja el ejercicio de corregirlo (16 bits, factor 0,5 u offset −40) ([F51·s36], C).

### 27.8 CANTest (F54): el instrumento del banco

**Qué es.** Software de **Guangzhou Zhiyuan Electronics (ZLG)** para adaptadores **USB-CAN** de la serie `somebus`, versión **V2.33** en el instalador y **2.34** en el «Acerca de», con copyright **2004–2016** y soporte en `www.zlg.cn/canbus` ([F54·m.1] [F54·m.6.9], A).

| Bloque | Contenido verificado | Fuente |
|---|---|---|
| Instalación | Instalar CANTest → copiar `ControlCAN.dll` a la raíz (sobrescribir, con el programa cerrado) → instalar driver (32/64 bits distintos: `USBCANWDM.sys`/`USBCANW64.sys`) → conectar tarjeta | [F54·g9]–[F54·g13] |
| Diagnóstico | `CANTEST2`, dispositivo **0**, canal **0**, **pin CAN1**; sin `ControlCAN.dll`: «Fallo al abrir el dispositivo» | [F54·g16] [F54·m.1] |
| Recepción | Filtro por ID único sin detener el sistema; localizar, vaciar, guardar en `.txt`/`.CSV` (no reenviable) | [F54·m.3.1] [F54·m.3.2] |
| Envío | Básico y avanzado: hasta **100 tramas**, cuatro modos (normal, único, auto-recepción, auto-recepción única), número e intervalo de envíos; replay de archivos `.CAN` de CAN Pro | [F54·m.4.1]–[F54·m.4.3] |
| DBC | Carga de DBC Intel o Motorola; **solo** en `USBCAN-E-U`/`-2E-U` (si no: «Dispositivo no compatible»); tres DBC de serie; ejemplo J1939 `0x0CF0041A`, byte 3 `0x6C` → `EngSpeed` 6 861,50 rpm; **rojo = dato que cambia** | [F54·m.5] |
| Utilidades | Información del dispositivo, registro de errores, marca de tiempo, **carga de bus**, **tramas de error**, ID en hex/dec/bin, idioma en/zh, pausa | [F54·m.6.1]–[F54·m.6.9] |

**Lo que CANTest no hace** (y abre el hueco del simulador): no diseña la red ni el mensaje (consume un DBC ajeno), no simula nodos ni arbitraje, no tiene español, exige Windows y un adaptador concreto, y **la función DBC está atada al modelo `-E-U`** ([F54·m.5], A). El simulador nace para **producir** lo que CANTest consume: la matriz, el `.dbc` y la traza.

#### 27.8.1 Ingeniería inversa estática de CANTest v2.33 (REA 7.0 + Ghidra 12.2, F66)

El 02–03 de diciembre de 2026 se realizó ingeniería inversa estática de solo lectura sobre la instalación real `C:\Program Files (x86)\CANTest` usando **REA `rea-agents@7.0.0`** + **Ghidra 12.2** (OpenJDK 25.0.5.1 x64): **28 binarios PE** en Fase 1 (84 registros REA) y **14 binarios críticos descompilados** en Fase 2 (**1 194 registros REA** exportados en 14 Evidence Bundles, 26,97 MB; [F66], A).

| Capa / subsistema | Hallazgo verificado en binario (Hecho, Conf. A) | Relevancia para reconstrucción |
|---|---|---|
| **Host MDI** (`cantest.exe`, FileVersion `2.0.5.3`) | Win32 x86, VC++ 2005 (`MFC80`) + Codejock ToolkitPro `15.3.1`; ref-counting multicanal `DAT_0043394c[devType*8+devIdx]`; hilo RX (`FUN_004066e0`) batch 100 tramas / 100 ms; persistencia `cantest.ini` (`ShowBuffer=3000`, 100 slots hex) | Sustituido por `CanFrameHub` reactivo + `localStorage` JSON en `SimuCANBus` |
| **Broker de herramientas** (`FrmAnalysis.dll`) | Carga y despacha por `toolId` a 5 DLLs `__stdcall`: `0` `FrameAnalyzerDLL` (DBC), `1` `FrameSaveAs`, `2` `BusUsage`, `3` `ErrorCodeDisplay`, `4` `FileSender` | Sustituido por pestañas desacopladas suscritas al hub pub/sub |
| **Plugins UI** (`plugin/*.dll`) | Contrato `__stdcall` de 8 exports `PLUGIN_*` (`plugin_gendev` solo 2); recursos XML ToolkitPro por idioma (`<stem>_<lang>.xml`); `plugin_usbcane` persiste `VCI_FILTER_RECORD` (12 B) | Sustituido por panel de filtros SJA1000 + rangos y catálogo i18n UTF-8 |
| **HAL Router** (`ControlCAN.dll`) | 14 exports `__stdcall` `VCI_*` (`KERNEL32`-only), carga lazy desde `kerneldlls/kerneldll.ini`; errores locales `0x1000` (dispositivo inexistente) y `0x2000` (fallo DLL) | Modelado como interfaz `ICanTransport` |
| **Drivers** (`usbcan.dll`, `CANET_TCP.dll`, `CANETE.dll`) | `usbcan.dll`: mutex `"ZLGUSBCAN%d"`, 4 bulk pipes `PIPE00..03`, comandos `0x12`, tramas TX 19 B (máx. 3/write), errores `0xE1..0xEF`. `CANET_TCP`/`CANETE`: **trama wire ZLG de 13 bytes (`0x0D`)** (`[Ext<<7\|RTR<<6\|DLC]` + `htonl(ID)` + `Data[8]`), batch 110 TCP / 40 UDP + TLV remoto puerto UDP `8800` | Implementado 1:1 en `wireCodecs.ts` y `wsBridgeTransport.ts` |
| **Estructuras y formatos** | `VCI_CAN_OBJ` = 24 B (`TimeStamp * 0.1 / 1000.0` s), `VCI_INIT_CONFIG` = 16 B (`0x00`/`0x14` = 1 Mbps), `VCI_BOARD_INFO` = 80 B, `VCI_ERR_INFO` = 8 B; `.can` = cabecera 20 B `"Zhiyuan CAN Data"` + `N × 24 B`; `FrameSaveAs` rota cada **65 536** filas CSV / **10 000** TXT | Implementado 1:1 en `types.ts` y `fileFormats.ts` |
| **Errores SJA1000** (`ErrorCodeDisplay.dll`) | 21 códigos ZLG (`0x0001..0x30007`) + decodificación bit a bit de **ECC** (`[7:6]` Bit/Form/Stuff/Other, `[5]` RX/TX, `[4:0]` segmento) y **ALC** (`& 0x1F`: ID, `0x0B` SRTR, `0x0C` IDE, `0x1F` ERTR) | Implementado 1:1 en `src/core/errors.ts` y `ErrorDiagPanel.tsx` |
| **Motor DBC** (`FrameAnalyzerDLL.dll`) | Boost.Xpressive (línea máx. 12 700 B) que **solo** procesa `BO_`, `SG_` (`M`/`m<N>`, `@1`/`@0`, `+`/`-`) y `VAL_`; ignora `CM_`, `BA_`, `VAL_TABLE_`, `SIG_VALTYPE_`; selector `CAN`/`J1939` | Superado en `dbcParser.ts` añadiendo `VAL_TABLE_`, `CM_`, `SIG_VALTYPE_` y PGN 18-bit |

**Separación metodológica (F66):** las inferencias (`PCI5121`/`isa5420` → `gpcidll`/`gisadll`; `libcurl`/`zlib` pertenecientes a `update/update.EXE`) y las incógnitas residuales (extracción interna exacta de bits dentro de `CFrameAnalyzerDlg`, fórmula exacta de stuff bits en `BusUsage.dll::FUN_10002c10`, drivers legacy `CAN232`/`PC104*` y comportamiento con hardware real) quedaron delimitadas explícitamente sin alterar el directorio de instalación original.

### 27.9 Qué cambia en el conocimiento

| Idea nueva | Formulación | Conf. |
|---|---|---|
| **El bus es la arquitectura invisible** | La cadena de energía se ve; la red de mensajes no. Sin CAN, la VCU no gobierna nada: el bus es el sistema nervioso del NEV ([F51·s10] [F30·s26]) | B |
| **El ID es dirección y prioridad a la vez** | El ID menor gana el arbitraje; el ID base de la trama extendida fija la prioridad base ([F51·s24]) | A |
| **La trama es un contrato de bits** | Factor, offset, longitud y SNA definen el contrato entre dos ECUs; un contrato mal escrito decodifica mal y nadie lo nota sin DBC ([F52·Sheet1] [F51·s34]) | B |
| **El SNA reserva el tope** | Si el código inválido es el de todos-unos, el máximo físico declarado es inalcanzable: hay que diseñar el rango con un paso de margen ([F52·f1]–[F52·f25]) | B |
| **Dos culturas de trama** | Matriz extendida/8 B/20 ms frente a banco estándar/2 B/50 ms: el alumno debe distinguirlas ([F52·Sheet1] [F51·s36]) | B |
| **El instrumento condiciona lo que se enseña** | Si el DBC exige un adaptador `-E-U`, la decodificación se enseña tarde o nunca; un simulador la desbloquea ([F54·m.5]) | B |
| **El ejercicio IDR enseña el registro, no el número** | Convertir el ID a 29 bits y colocarlo en IDR0–IDR3 obliga a entender SRR/IDE/RTR ([F53·T1] [F53·T2]) | A |

**Vacíos que quedan** (se registran como preguntas, no como datos):

| Vacío | Qué falta | Nodo del grafo |
|---|---|---|
| DBC de la matriz | El corpus trae la matriz `.xls`, no el `.dbc`; sin él CANTest no decodifica `VCU_MCU` | `RIE-SIN-DBC-MATRIZ` |
| Tramas de BMS, OBC, DC-DC, PDU y carrocería | Solo se listan funciones ([F51·s07]); no hay IDs ni señales | `PREG-TRAMAS-AUX` |
| Tiempos de bit | Sin *bit time*, *sample point* ni SJW; el simulador adopta constantes de norma | — |
| Versión de CANTest | Instalador 2.33 / binario 2.34 | `RIE-VERSION-CANTEST` |
| Tramas remotas, de error y de sobrecarga | Se definen ([F51·s20]) pero no hay ejemplo capturado | — |

### 27.10 Confianza y contradicciones

| Afirmación | Conf. | Fuente |
|---|---|---|
| Niveles eléctricos, terminación, DLC, campos y bits de control | A | [F51·s12] [F51·s27] [F51·s33] |
| Estructura de la matriz, sus 12 señales y sus parámetros | A | [F52·Sheet1] [F52·Leyenda_ES] |
| Resultado IDR `57 DA DE B8` | A | [F53·T2] |
| Funciones, límites e instalación de CANTest | A | [F54·g1]–[F54·g16] [F54·m.1]–[F54·m.6.9] |
| Offset = mínimo en `VCU_TrqReq`/`VCU_SpdReq` | A | [F52·f1] [F52·f3] |
| SNA = máximo físico en las 12 señales | A (dato) / B (consecuencia) | [F52·f1]–[F52·f25] |
| Lectura J1939 del ID (`prioridad = 3`, `SA = 0xA7`, `PS = 0xF0`/`0xF1`) | B | [F52·Sheet1] + formato J1939 |
| Que el byte que cambia entre MCU0 y MCU1 sea la dirección destino | B | [F51·s34] «incrementa según la cantidad de MCU» |
| Rango útil de la temperatura del experimento (−30…−4,5 °C) | C (cálculo) | [F51·s36] |

**Contradicciones y decisiones** (el detalle completo está en `canbus-sim.md` §6.3): el enunciado del encargo decía «offset 0» y la matriz fija el mínimo (prevalece la matriz); el «bit inicial» de la matriz es absoluto, no dentro del byte; el `.docx` del ejercicio tiene la cadena binaria truncada y un bloque repetido, pero el resultado se verificó; la guía manda copiar `ControlCAN.dll` también a CANPro y el manual solo a CAN Test; el A/C y el estéreo no figuran en [F51·s07] y por eso el simulador los trata como plantilla sintética.

### 27.11 Verificación reproducible de la matriz y de la semilla (cierre 02-01-2027)

El documento de especificación [`canbus-sim.md`](../canbus-sim.md) (v1.0, 02-12-2026) no se queda en la
promesa: su red semilla se contrastó contra la fuente con scripts independientes el 02-01-2027. Los guiones
viven en `_work_canbus_sim/` y **no modifican ninguna fuente** (F51–F54 se abren en solo lectura).

| Script | Qué comprueba | Resultado |
|---|---|---|
| `validar_doc.py` | Bloques JSON de la especificación, esquema de red, señales, solapamientos, DLC, capacidad de cada rango y SNA | 3/3 JSON válidos; 2 nodos, 2 mensajes, **14 señales** (12 de F52 + 2 de F51·s36); **12/12 señales de `VCU_MCU` idénticas a `Sheet1`**; 0 solapamientos; 0 errores; 12 avisos esperados (T-01) |
| `check_md.py` | Tablas, bloques de código y enlaces relativos | 48 tablas coherentes en la especificación; 0 enlaces rotos; 0 marcadores pendientes |
| `verificar.py` | Aritmética del corpus: IDR, campos J1939, códigos brutos, carga y tiempo de bit | `0xEAF96F5C` → `57 DA DE B8`; códigos del banco `50/200/250/170`; carga ≈1,6 % a 500 kb/s |
| `count_graph.py` | Recuento de nodos y aristas del G14 | **582 nodos / 816 aristas**; 0 duplicados; 0 extremos inexistentes |
| `_work/validate_acumulados.py` | Paridad SHA-256 de los 4 archivos y validez de aristas | 4/4 idénticos, UTF-8 sin BOM, 0 errores |

Reproducción: `python _work_canbus_sim/validar_doc.py`, `python _work_canbus_sim/check_md.py`,
`python _work_canbus_sim/count_graph.py` y `python _work/validate_acumulados.py`. La misma verificación
está empaquetada en la skill `ddktks-canbus` (`SKILL/ddktks-canbus/scripts/verificar_canbus.py`).

La semilla no es una maqueta: `VCU_MCU` reproduce **las 12 señales de `[F52·Sheet1]`** con su byte/bit
absoluto, longitud, factor, offset, rango, SNA y unidad, y `MCU_VCU` usa **velocidad (×1, +0) y
temperatura (×0,1, −30) de `[F51·s36]`**. Las trampas T-01/T-01b/T-06 y las decisiones D-1…D-11 están en
`canbus-sim.md` §1.3 y §6.3; la implementación ejecutable es `SimuCANBus` (§21.8, `[F66]`).

---

## 28 · Los cuatro motores: CC con escobillas, BLDC, asíncrono y síncrono de imanes permanentes (F55–F58)

> **Nota de trazabilidad (v2.5).** La clasificación de motores de §24.5 ([F49·s18]–[F49·s39]) ahora
> tiene fuente primaria propia: el ponente **Liu Xinlei** entregó cuatro decks dedicados (Capítulos 2–5
> del temario de motor), registrados como **F55–F58**. Son los originales de los que derivan las
> versiones didácticas `15–18 … - versión didáctica` (generadas el 03-12-2026, en
> `Diapositivas didácticas/`, con su PDF).

### 28.1 Motor de CC con escobillas (F55, 36 diapositivas)
- Capítulo 2 del temario: construcción básica y principio de funcionamiento del motor de CC, y la
  ecuación de relación entre voltaje y velocidad (objetivos de la portada) ([F55·s01]–[F55·s02], A).
- Cierra el puente con §24.5: el motor de CC es la base histórica; sus variantes (derivación, serie,
  compuesta, imán permanente) ya estaban clasificadas en [F49·s18].

### 28.2 Motor de CC sin escobillas / BLDC (F56, 24 diapositivas)
- Cuatro bloques según la portada: I. clasificación; II. estructura y características; III. principio
  de funcionamiento; IV. características ([F56·s02], A).
- Es el mismo BLDC que §25.2 usa como bomba de agua eléctrica y que §24.5 cataloga como «onda cuadrada».

### 28.3 Motor asíncrono de CA (F57, 43 diapositivas)
- Construcción, principio y operación del motor asíncrono de corriente alterna (jaula o bobinado)
  ([F57·s02], A). Es el motor de inducción de la comparativa de cuatro tipos de §24.5.

### 28.4 Motor síncrono de imanes permanentes / PMSM (F58, 29 diapositivas)
- Tres bloques según la portada: I. visión general; II. estructura y principio de funcionamiento;
  III. tecnología de control ([F58·s02], A).
- Es el motor dominante en los NEV actuales; su control (FOC/MTPA) ya se anticipaba en §24.5 y en la
  didáctica 8b (F46).

**Qué aporta.** Con F55–F58 el curso deja de enseñar los tipos de motor como tabla resumida ([F49·s20])
y los enseña como **cuatro unidades independientes con su propia física**, una por tipo.

---

## 29 · Pruebas y mantenimiento del tren motriz: aislamiento, controlador, mecánica y reductor (F59–F62)

> **Nota de trazabilidad (v2.5).** Cuatro decks del docente **Fu Wenjun** completan el ciclo de taller
> del motor: cómo probarlo, cómo diagnosticar su controlador, cómo desmontarlo y cómo funciona su
> transmisión. Registrados como **F59–F62**; sus didácticas `19–22 … - versión didáctica` están en
> `Diapositivas didácticas/`.

### 29.1 Prueba del aislamiento de devanados (F59, 30 diapositivas)
- Técnicas de prueba del aislamiento, los devanados y el desempeño del motor ([F59·s01], A).
- Complementa el protocolo de aislamiento de alta tensión de §18.7 y la prueba de aislamiento del pack
  (Nivel A, §25.3): aquí el objeto de prueba es el **motor**.

### 29.2 Pruebas de circuitos del controlador (F60, 28 diapositivas)
- Señales de falla y pruebas de circuitos del controlador del motor: cómo revisar el MCU ([F60·s01], A).

### 29.3 Desmontaje y montaje de componentes mecánicos (F61, 30 diapositivas)
- Desmontaje, montaje e inspección de componentes mecánicos del motor de tracción ([F61·s01], A).
- Es el espejo mecánico del SOP de §26 (que trata el pack de batería): aquí el objeto es el motor.

### 29.4 Reductor y diferencial (F62, 30 diapositivas)
- Estructura y principio de funcionamiento del reductor y el diferencial del VE; descripción general del
  sistema de transmisión ([F62·s01]–[F62·s02], A).
- Cierra la cadena de energía de §5.6: motor → reductor → ruedas.

**Qué aporta.** El bloque convierte el motor de «objeto de estudio» en «objeto de taller»: se puede
probar, diagnosticar, desmontar y explicar hasta su transmisión.

---

## 30 · Arquitectura de base de datos relacional en MariaDB (`BDD Design/` · F64)

> **Propósito.** Unificar en un esquema relacional normalizado (**3FN**, con columnas `JSON` validadas mediante `CHECK (JSON_VALID(...))` únicamente para estructuras variables controladas) el ecosistema educativo gamificado **Didaktikos** y el **Simulador de Electromovilidad**, desplegado y verificado en vivo sobre el contenedor activo **`simulador_vehiculos_nuevas_energias`** (**`12.3.4-MariaDB`**, base `simulador`, motor `InnoDB`, `utf8mb4_unicode_ci`) ([F64]).

### 30.1 Entregables y dominios funcionales (`BDD Design/`)

- **Entregables en [`BDD Design/`](../Simulador/BDD%20Design):** `01_trazabilidad_y_arquitectura.md` (matriz Sitio→BD + 9 diagramas Mermaid), `02_ddl_schema_didaktikos_mariadb.sql` (**87 tablas base**, **5 vistas analíticas**, **304 índices**, **146 FK**, **39 `CHECK`** y particionamiento trimestral), `03_inserts_catalogos.sql` (catálogos RBAC, 5 rangos Didaktikos, fuentes, 12 artículos wiki, banco de 60 conceptos / 60 preguntas / 240 opciones con `why` / 10 dinámicas y Anexo D), `04_inserts_datos_congruentes.sql` (1 058 filas cubriendo el 100 % de las tablas), `05_queries_verificacion.sql`, `06_plan_transicion_api.md`, `07_migracion_signup_y_progreso.sql` y `.env.example`.
- **Ocho dominios:** (1) Identidad, sesiones `HttpOnly` y RBAC (8 roles, 26 permisos, `CURP`/`RFC` segregados en `user_sensitive_data`), (2) Universidades (`ITZ`, `ITP`, `UTS`) y grupos, (3) CMS versionado y Wiki verificable (`f01..f12`), (4) Evaluaciones, integridad anti-copia y rúbricas, (5) Catálogo de simuladores, Anexo D y telemetría submuestreada `1–2 Hz` particionada frente al paso físico `dt = 1/120 s`, (6) Gamificación (5 rangos, XP, monedas, medallas), (7) Planes, asientos universitarios y CFDI 4.0 + `license_agreements_log` (`GPL-3.0-only AND LicenseRef-HEUL-1.0`), (8) Operación, auditoría inmutable y *feature flags*.
- **Cinco vistas analíticas en producción:** `vw_student_consolidated_report_card`, `vw_eprix_global_leaderboard` (sin DNF y *ledger* ≤ ±2 %), `vw_university_license_utilization`, `vw_cms_editorial_lineage` y `vw_exam_integrity_alerts`.

---

## 31 · Despliegue productivo, endurecimiento de seguridad y evaluación en servidor (F65)

> **Propósito.** Documentar la postura real de seguridad en producción sobre `https://didaktikos.com.mx` (auditoría y remediación ejecutadas el 3 de diciembre de 2026) en cuatro capas: sistema operativo, servidor web Nginx, API REST + motor de evaluación en servidor y base de datos MariaDB ([F65]).

### 31.1 Endurecimiento del sistema operativo (Ubuntu 26.04.1 LTS)

| Capa / Control | Estado verificado en producción | Archivo / Servicio |
|---|---|---|
| **Firewall de host (`ufw`)** | Activo (`deny incoming`, `allow outgoing`); solo permite `22/tcp`, `80/tcp` y `443/tcp` (IPv4/IPv6). MariaDB (`3306`) y API (`4000`) solo escuchan en `127.0.0.1` | `ufw` |
| **Prevención de intrusiones (`fail2ban`)** | Backend `nftables` con **3 jails activas**: `sshd` (`mode = aggressive`, `journalmatch` para `_COMM=sshd` y `_COMM=sshd-session` en OpenSSH 9.8+, baneo incremental 1 h → 24 h), `nginx-limit-req` y `nginx-botsearch` | `/etc/fail2ban/jail.d/zz-hardening.local` |
| **SSH endurecido** | Autenticación solo por llave pública (`PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitEmptyPasswords no`), `AllowUsers root superUsuario`, `AllowAgentForwarding no`, `PermitTunnel no`, `X11Forwarding no`, `MaxAuthTries 3`, `MaxStartups 10:30:60`, `LogLevel VERBOSE`; conflicto en `50-cloud-init.conf` corregido | `/etc/ssh/sshd_config.d/10-hardening.conf` |
| **Kernel (`sysctl`) y AppArmor** | `net.core.bpf_jit_harden=2`, `log_martians=1`, `accept_redirects=0`, `secure_redirects=0`, `send_redirects=0`, `tcp_rfc1337=1`, `tcp_syncookies=1`, `kptr_restrict=2`, `dmesg_restrict=1`, `fs.suid_dumpable=0`; AppArmor activo (109 perfiles en *enforce*) | `/etc/sysctl.d/99-hardening.conf` |
| **Parches y superficie mínima** | Actualizaciones automáticas activas (`unattended-upgrades`), 25 paquetes parcheados (`openssl`, `libssl3t64`, `libnghttp2-14`, `util-linux`, `login`, `rsyslog`, `libgpgme45`); servicios innecesarios deshabilitados (`ModemManager`, `atd`) | `apt` / `systemd` |

### 31.2 Endurecimiento de Nginx, CSP estricta y limpieza de interfaz

1. **TLS y cabeceras HTTP (`/etc/nginx/sites-available/simulador`):** TLS 1.2/1.3 (Let's Encrypt ECDSA), HTTP/2, `server_tokens off`, `ssl_reject_handshake on` en `default_server`, HSTS, CSP estricta (`default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups` y `Cross-Origin-Resource-Policy: same-origin`.
2. **Control de tasas y conexiones (`/etc/nginx/nginx.conf`):** `sim_req_limit` (`25 r/s`), `auth_req_limit` (`20 r/m`, `client_max_body_size 16k` en `/api/v1/auth/`) y `sim_conn_limit` (`40` conexiones por IP).
3. **Bloqueo de superficies internas (`HTTP 403`):** código fuente y manifiestos de `SimuCANBus` (`^/SimuCANBus/(?!dist/)`, sirviendo únicamente `/SimuCANBus/dist/`), todo el banco de evaluación (`^/eval/data(/|$)`), directorios internos (`api/`, `tools/`, `tests/`, `docs/`, `BDD Design/`, `Conocimiento acumulado/`), archivos ocultos (`/.git`, `/.env`) y extensiones no web (`.ts`, `.tsx`, `.map`, `.lock`, `.sql`, `.md`, `.mjs`, `.sh`, `.env`, `.php`, `.py`, `.rb`, etc.).
4. **Puertas de sesión CSP-safe y ocultamiento de cuentas privilegiadas:** se retiraron los `<script>` inline bloqueados por `script-src 'self'` migrando las 5 rutas protegidas (`hub.html`, `web/index.html`, `web/eprix/eprix.html`, `eval/index.html`, `SimuCANBus/dist/index.html`) al script externo `site/js/session-gate.js` (y `web/eprix/eprix-boot.js` en E-Prix); `site/js/session.js` valida obligatoriamente `/api/v1/auth/me` en HTTP/HTTPS y bloquea `..` en `safeNext()`; y se eliminaron los botones de roles y nombres reales de cuentas privilegiadas en `login.html` y `site/js/login.js`.

### 31.3 API REST, banco de evaluación 100 % en servidor y MariaDB endurecida

1. **`didaktikos-api.service` (`/var/www/simulador/api/`):** Node.js 22 cero-dependencias bajo `www-data` en `127.0.0.1:4000`, permisos `750/640 superUsuario:www-data` en `/var/www/simulador/api` y `640 root:www-data` en `/etc/didaktikos/api.env` (`ALLOWED_ORIGINS` limitado a `didaktikos.com.mx` y `www.didaktikos.com.mx`), sandboxing `systemd` (`NoNewPrivileges`, `PrivateTmp`, `ProtectSystem=strict`, `ProtectHome`, `ProtectKernelTunables`, `ProtectKernelModules`, `ProtectControlGroups`, `RestrictSUIDSGID`, `LockPersonality`, `ReadOnlyPaths=/var/www/simulador`), CSRF + `Origin` + `Referer`, `verifyPasswordDummy()` anti-timing en login, rate limiters por IP/cuenta/usuario, validación estricta de rúbricas/telemetría y timeouts en HTTP y pool MariaDB.
2. **Evaluación 100 % en servidor (`api/lib/eval-bank.mjs` + `eval/eval.js`):** carga `eval/data/bank.js` y `eval/data/dynamic.js` en un `vm.createContext` aislado, congela las 10 preguntas con `correct_option_index` en `eval_attempt_answers` y envía al cliente únicamente enunciados y opciones (sin `correctIndex`, `why` ni `explanation`); persistencia paso a paso sin retroceso (`/answer`), calificación estricta en servidor (`/submit`) respetando `status === 'in_progress'` y `deadline_at`, y revisión bloqueada (`403`) hasta `release_at` (`/review`).
3. **MariaDB 12.3.4 endurecida:** eliminada la base `test`, revocados permisos `PUBLIC` en `test.*`/`test\_%.*` y eliminados usuarios anónimos; `simulador_app@localhost` únicamente posee `SELECT, INSERT, UPDATE, DELETE ON simulador.*`.
4. **Verificación en producción (`https://didaktikos.com.mx`):** `verify-site.mjs` (**0 problemas**), `api-security-test.mjs` (**16/16 pruebas**) y `signup-progress-e2e.mjs` (**18/18 pruebas**).

---

## 32 · Eje de tracción eléctrico integrado (F67)

### 32.1 Qué es y por qué importa

El **eje de tracción eléctrica integrado** (e-axle) reúne en una sola unidad el **motor, el reductor, el
diferencial y el eje motriz**. Donde el vehículo de combustión lleva componentes distribuidos —motor,
caja de velocidades, árbol de transmisión y eje—, el eléctrico empaqueta todo junto a las ruedas.

Consecuencia directa: **se acorta la ruta de transmisión de potencia**. Menos piezas intermedias, menos
pérdidas, menos peso y menos volumen ocupado en el chasis, que queda libre para la batería.

### 32.2 La cadena, en seis eslabones

`batería de tracción → inversor → motor → reductor → diferencial → ruedas`

| Eslabón | Qué hace | Qué puede fallar |
|---|---|---|
| Batería de tracción | entrega CC de alta tensión | aislamiento, desequilibrio, temperatura |
| Inversor | convierte CC en CA trifásica | IGBT/SiC, sensores de corriente, refrigeración |
| Motor (PMSM) | convierte electricidad en par | devanados, imanes, rodamientos |
| Reductor | baja velocidad y multiplica par | engranajes, rodamientos, lubricante |
| Diferencial | reparte par entre ruedas | satélites, Coronas, ruido en curva |
| Ruedas | transmiten la fuerza al suelo | adherencia, presión, desgaste |

### 32.3 Las cuatro ventajas que el material destaca

| Ventaja | Cómo se logra | Cifra o efecto |
|---|---|---|
| Estructura compacta | integración mecánica del conjunto | menos volumen; libera espacio para el pack |
| Mayor eficiencia de transmisión | ruta de potencia corta | **más del 95 %** en el conjunto |
| Menores pérdidas de energía | menos conversiones y rozamientos | más autonomía con la misma batería |
| Mejor comportamiento NVH | menos fuentes y rutas de vibración | marcha más silenciosa y suave |

### 32.4 De «tres en uno» a «varios en uno»

La integración tiene escalones: primero se unen **motor + inversor + reductor** («tres en uno», la
solución predominante) y después se suman el diferencial, la bomba de aceite, el DC/DC o el cargador
(«varios en uno»). Cada escalón gana volumen y eficiencia, y pierde reparabilidad: un fallo del inversor
puede obligar a sustituir el eje completo.

### 32.5 Casos, tendencias y salidas profesionales

- **Tesla:** PMSM de alta velocidad con reductor de una sola relación; referencia de eficiencia.
- **BYD:** ejes integrados propios en toda su gama.
- **Hande Axle:** ejes de alto par para camiones y autobuses de nueva energía.

**Tendencias:** plataforma de **800 V** (más potencia de carga, menos pérdidas por corriente), dispositivos
de potencia de **SiC** en lugar de IGBT, e integración con el control del vehículo y con los ADAS.

**Salidas profesionales:** ingeniero de diseño de ejes, ingeniero de pruebas en banco y en vehículo
completo, y técnico de reparación de vehículos de nueva energía.

### 32.6 Lo que aporta al curso

§29 cerró con el **reductor y el diferencial** (F62) como piezas separadas; este deck las coloca dentro de
un mismo conjunto y explica **por qué** se integran. Es el puente entre «cómo funciona cada componente» y
«cómo se empaqueta el tren motriz que se vende». Desde v2.10 **ya tiene versión didáctica**: es el
**tema 26** de `Diapositivas didácticas/` (F79), y el tema 27 (F71) añade el mapa de fallas del sistema
completo.

---

## 33 · Manual de diagramas eléctricos del AITO M7 (F68)

### 33.1 Qué es

Manual oficial de **diagramas eléctricos del Huawei AITO M7 (2023)**, versión de conducción inteligente
(智驾版). En disco (v2.10) ocupa **279 PDF y 250,2 MB** en cinco secciones y con variantes por
configuración: **2WD y 4WD**, y acabado **estándar o 智驾**. La cifra anterior (278 PDF · 129,9 MB) era la
del ZIP comprimido del que se extrajo; el conteo real de páginas no cambia. Los nombres de los 279 PDF
siguen en chino: solo se tradujo el nombre de la carpeta contenedora, hoy
`Manual AITO M7 2023 - diagrama eléctrico (ES)`.

No es material didáctico: es documentación de producción. Precisamente por eso vale: permite contrastar
lo que el curso explica en abstracto contra un vehículo que se vende.

### 33.2 Las cinco secciones

| Sección | Documentos | Qué contiene |
|---|---:|---|
| 1 · Uso e instrucciones | 7 | símbolos eléctricos, códigos de circuito, cómo leer el manual, flujo de diagnóstico, detección y reparación de fallas |
| 2 · Distribución eléctrica y conectores | 86 | vistas de mazos por zona (vano delantero, puertas, asientos, tablero, maletero) y la definición de **cada conector** |
| 3 · Cajas eléctricas y distribución de energía | 28 | cajas de fusibles y relés del vano, maletero, cabina y caja de distribución; detalle de cada fusible |
| 4 · Circuitos de sistema | 129 | BMS, PDU, GCU, control 2-en-1, motor 2WD/4WD, HVIL, alta tensión, gestión térmica del pack, EPS, EPB, ESC, ADAS, BCM, climatización, iluminación y los **buses CAN** |
| 5 · Puntos de masa | 28 | ubicación física de las masas de la carrocería |

### 33.3 Lo que se puede verificar con él

- **Los seis buses del vehículo:** `BD CAN`, `CH CAN`, `EV CAN 1`, `EV CAN 2`, `INFO CAN`, `T-BOX/ADS CAN`
  y dos canales `LIN`. Es el mapa de red real que el material chino solo menciona de pasada.
- **La cadena de alta tensión completa:** BMS, PDU, GCU, control 2-en-1, motor de tracción, interbloqueo
  (HVIL) y sistema de alta tensión, con variantes 2WD y 4WD.
- **Las cinco cajas de fusibles y relés** con el detalle de cada fusible: la información que falta cuando
  hay que cortar la energía en un vehículo concreto.
- **Los puntos de masa**, que explican por qué un fallo de aislamiento o una lectura errática puede venir
  de un tornillo flojo.

### 33.4 Cómo leerlo, en cuatro pasos

1. **Símbolos y códigos** (sección 1): sin entender la nomenclatura, el resto es ilegible.
2. **Conector** (sección 2): localizar el mazo, el conector y el pin.
3. **Circuito** (sección 4): seguir el hilo desde la alimentación hasta la masa.
4. **Diagnóstico** (sección 1): aplicar el flujo de falla y comprobar con multímetro.

### 33.5 Límites y valor

Está **en chino** y no está indexado: no hay base de datos, ni búsqueda, ni integración con el hub. Hoy se
consulta abriendo carpetas. Digitalizarlo es una línea de trabajo concreta (§34 y `PREG-M7-DIGITALIZACION`
en el grafo), y sería la primera vez que el simulador se alimenta de un vehículo de producción real.

---

## 34 · Biblioteca, manuales e insumos de producción

### 34.1 Qué hay

| Carpeta | Archivos | Tamaño | Qué es |
|---|---:|---:|---|
| `libros de chino/` | 4 PDF | 136,9 MB | CHINO 1, 2, 3 y 4: los libros de texto que alimentan la traducción |
| `libros de electromovilidad/` | 194 | 49,1 MB | carpeta editorial: muestra de `CHINO 3` (texto, recortes, **figuras generadas en español**, tabla VNE, inventarios e informes) y el **prompt de Antigravity** |
| `SKILL/` | 26 | 0,07 MB | **biblioteca de 9 skills** (`SKILL.md` + scripts + ejemplos) e instalador dual DeepSeek/Antigravity (§35.6) |
| `Prompts/` | 9 | 1,3 MB | prompts de trabajo: base de datos, SimuCANBus, diapositivas didácticas, E-Prix, landing, renombrado v1/v2, traducción de libros y pistas de carreras |
| `Imagenes caracterizadas/` | 908 imgs | 10 carpetas + 18 estilos | `188` fotos base en color original sobre `#FFFFFF` (`isnet-general-use`, `206` diagramas omitidos) + `720` estilizadas en `18` subcarpetas Didaktikos curadas en `F32_bateria/` (§50) |
| `Imagenes diapositivas chinas/` | 1 042 | 365,5 MB | **corpus v3** de imágenes de los 40 decks 00–39, una carpeta por deck, con catálogo, índice y caracterización visual (§34.5) |
| `Fotografías del curso/` | 67 | 14,1 MB | fotos de campo del taller y los equipos |
| `Manual_NEV/` | 16 | 35,2 MB | **Manual esencial de VNE · Tomo 1** (DOCX + PDF), su `build_manual.py`, el corpus de nuevos decks y el inventario de figuras |
| `Estilos-globales/` | 62 | 0,4 MB | CSS, SVG y HTML compartidos por el sitio y el simulador |
| `Manuales electromovilidad/` | 0 | — | carpeta vacía, reservada |
| `Credentials/` | 1 | — | **excluida de este documento**: contiene un secreto de cliente OAuth; su contenido no se registra ni se cita |

### 34.2 El pipeline de traducción

```
CHINO 1–4 ─► páginas ─► OCR por visión ─► clasificación (tabla | figura)
          ─► traducción LATAM con marcadores ─► tablas VNE + figuras generadas
          ─► reinserción ─► imagenes.csv + informe + checklist
```

La versión vigente de este pipeline, con sus reglas, su gate de calidad y sus límites medidos, está en
**§35**. La muestra de `libros de electromovilidad/` fue la prueba de concepto; el método que salió de
ella es el que se aplica ahora: **las tablas se reconstruyen con estilo X y las figuras se generan de
nuevo**, nunca se entrega el recorte re-estilizado.

### 34.3 El manual propio

`Manual_NEV/` contiene el **Tomo 1 · Principios básicos** ya maquetado (24,9 MB en DOCX y 8,5 MB en PDF),
construido con `build_manual.py` a partir del corpus de los decks nuevos (225 KB) y de un inventario de
figuras con 9 imágenes verificadas. Es el primer entregable del curso que **no es una presentación**:
sirve como texto de consulta y como base del Tomo 2.

> **Ampliación (02-01-2027).** La versión vigente del manual ya no se limita al Tomo 1: cubre los diez mazos, con 12 bloques (U0–U10 y Apéndice A) y **188 figuras** integradas. El detalle está en §64; la cifra de «9 imágenes verificadas» correspondía a la primera maqueta.

### 34.4 Los prompts como memoria del métodoLos nueve prompts no son apuntes sueltos: son la **memoria operativa** del proyecto. Cada uno fija reglas
que después se aplicaron —el renombrado de diapositivas, el estilo de las didácticas, la arquitectura del
simulador CAN o la generación de la base de datos—. Leídos en orden, cuentan cómo se produjo el corpus
mejor que cualquier resumen.

---
### 34.5 El corpus de imágenes de las diapositivas (v2, 08-12-2026)

`Imagenes diapositivas chinas/` es la biblioteca visual del seminario: una imagen por archivo, una carpeta
por deck, con dos ficheros de consulta (`catalogo_imagenes.md` e `indice_imagenes.csv`). La versión de
diciembre de 2026 sustituye al corpus anterior, que cubría 10 decks y describía las imágenes **sin verlas**.

| Cifra | Valor |
|---|---|
| Decks cubiertos | **39 carpetas** para los 40 decks (00–39); `F80` cubre el deck de equipos |
| Archivos indexados | **1 042** (974 únicas vigentes + 68 heredadas del corpus v1) |
| Ocurrencias contadas en los decks | **3 312** |
| Peso en disco | **348,5 MB** |
| Caracterizadas con visión (confianza A) | **224** |
| Candidatas para didácticas | **96** |
| Grupos de imágenes repetidas entre decks | **20** |

**Cómo se construyó.** Extracción del paquete por **relación `r:embed`** (no por volcado de `ppt/media`), de
modo que se sabe en qué lámina y en qué forma aparece cada imagen; deduplicación por `sha1` **dentro** de cada
deck; nombre `s{slide}_{nn}_{slug}.{ext}` con el slug tomado del título de la lámina; filtro de ruido
(< 120 px o < 6 KB) y caracterización en dos niveles: **hojas de contacto rotuladas** para los decks
conceptuales (12–20, 26 y 27) y descripción por contexto de lámina para el resto.

**Qué cambia respecto al corpus v1.**

1. Deja de ser parcial: antes faltaban 18 decks (todo el bloque de electrónica de potencia, los tipos de motor
   y el taller).
2. La descripción deja de ser una suposición: 224 imágenes tienen descripción **observada**, con tipo y
   banderas (`con_texto_cjk`, `repetida_cross`, `candidata_didactica`, `baja_resolucion`).
3. Las repetidas entre decks se **registran**, no se borran: 20 grupos con su mejor copia.
4. Los 68 archivos heredados que la re-extracción ya no produce se conservan marcados `legado`, para no perder
   material sin inventariarlo.

**Para qué sirve.** Es la fuente natural de las láminas didácticas (§28–§29, §36–§37): permite buscar por
tema (`NN`), por concepto (`descripcion`) o por utilidad (`candidata_didactica`) sin abrir los `.pptx`. Las
imágenes con texto en chino quedan marcadas para el pipeline de traducción (§35).

**Verificación.** Siete puertas automáticas con `_work/verificar_imagenes.py`: cobertura de 39 carpetas,
integridad disco↔índice, nombres conformes sin CJK, trazabilidad `sha1`+lámina, descripciones y confianza,
totales del catálogo y **idempotencia** (una segunda extracción escribe 0 archivos).

### 34.6 Etiquetado temático del corpus (v2.20, 20-12-2026)

Cada imagen del corpus lleva, además de `tipo`, `descripcion`, `flags` y `confianza`, un campo **`etiquetas`**
con las etiquetas temáticas que la describen. Las etiquetas se **extraen del conocimiento acumulado** —glosario
(Anexo B), secciones (§0–§46) y etiquetas de nodos del grafo— y se asocian por coincidencia sobre la
descripción, el nombre del archivo y el título de la lámina de origen.

| Métrica | Valor |
|---|---|
| Imágenes etiquetadas | **1 098 de 1 098** |
| Etiquetas únicas | **90** |
| Categorías de etiqueta | `F##` (fuente), `NN` (bloque temático), `tipo` (fotografía/diagrama/…), y etiqueta temática |

Las 24 etiquetas temáticas canónicas (además de tipo y bloque): batería de potencia, BMS, motor de tracción,
controlador/inversor, PDU y distribución, alta tensión, protección y seguridad, carga y conversión, control del
vehículo (VCU/EMS), comunicación y bus, frenado, dirección, suspensión, chasis y plataforma, térmico y
climatización, transmisión y reductor, eje integrado (e-axle), diagnóstico y mantenimiento, equipos de taller,
híbrido, autonomía extendida, competición (FSAE), industria y mercado, normativa y reglamento, camión/vehículo
comercial.

**Archivos que la caracterizan** (la fuente de verdad es el índice):

| Archivo | Qué contiene |
|---|---|
| `Imagenes diapositivas chinas/indice_imagenes.csv` | 1 098 filas con `tipo`, `descripcion`, `flags`, `confianza` y **`etiquetas`** (separadas por `;`) |
| `Imagenes diapositivas chinas/catalogo_imagenes.md` | inventario legible: tabla por deck con etiquetas por imagen y **Índice de etiquetas** con el conteo |
| `_work/catalogo_v2.py` | generador del catálogo; contiene el vocabulario `VOCAB` (etiqueta → palabras clave) |

Para re-etiquetar o ampliar el vocabulario se edita `VOCAB` en `_work/catalogo_v2.py` y se reejecuta.

Verificación visual (hotspots y fotos de D03) completada el 2026-12-20 con Gemini/Antigravity (6 hotspots ajustados y 2 reportados sin cambios por desajuste de imagen: `q41-5` muestra calzado aislante y `q45-5` muestra un chasis de combustión sin diagrama EMB/EBB; 5 leyendas de `D03` actualizadas y recompiladas).

## 35 · Traducción editorial de los cuatro libros: del escaneo a la figura generada (F69 · F70)
Esta sección sustituye a la «muestra de estilo» de v2.8. Lo que empezó como una prueba de restauración
terminó fijando un método editorial completo, con tres intentos de imagen de los que solo uno sobrevivió.

### 35.1 Qué son realmente los cuatro PDF

No son documentos digitales: son **fotografías de páginas** hechas con un Canon iR‑ADV C5051.

| Archivo | Páginas | Tamaño | Texto embebido | Contenido identificado |
|---|---:|---:|---|---|
| `CHINO 1.pdf` | 204 | 41,7 MB | parcial | proyecto 1 y ss. (por identificar en detalle) |
| `chino 2.pdf` | 286 | 45,4 MB | parcial | continuidad del temario |
| `CHINO 3.pdf` | 99 | 17,4 MB | parcial | **新能源汽车动力蓄电池** (batería de potencia del NEV) |
| `CHINO4.pdf` | 150 | 32,4 MB | **ninguno** | escaneo puro; OCR obligatorio |
| **Total** | **739** | **136,9 MB** | — | — |

Hechos medidos, que condicionan todo lo demás:

1. **Bitonal (1 bit)**: solo hay negro y blanco. El gris de las fotos está codificado en una **trama de puntos**; no existe información tonal continua que «recuperar».
2. **Doble página por PDF**: cada archivo contiene dos páginas del libro abierto. Resolución embebida 3396 × 4395 px (≈300 dpi).
3. **La página izquierda está recortada ~15 %** por el borde de la platina. Hay texto y figuras cortados de origen; no se pueden completar sin inventar.
4. **Periodo de trama medido**: 8,8 px en la página 7 de `CHINO 3`, con variación de 3,4 a 11,3 px entre figuras. Una trama de 8–9 px sobre un recorte de 611 px no deja detalle: la foto no se puede restaurar.
5. **Anotaciones manuscritas** del dueño sobre el impreso (química de electrodos, subrayados): son marcas de uso, no fuente.

### 35.2 Los tres intentos de imagen y por qué solo uno quedó

| Intento | Qué se hizo | Resultado | Veredicto |
|---|---|---|---|
| 1 · Estilo «cómic» | planos + tinta, paleta VNE | cartel de alto contraste; rótulos deformados y fotos irreconocibles | **rechazado** |
| 2 · Restauración realista | descreening adaptativo, NLM, CLAHE, tono p2–p98, enfoque modulado | aceptable en 7–8 de 10 fotos; blando y con moteado en las de trama gruesa | **primera pasada válida**; si el gate falla, se genera (§67) |
| 3 · Generación | describir → dibujar o generar → rotular en español | figuras limpias, texto correcto y consistente | **vigente** |

La lección no es de herramientas sino de encuadre: *un recorte de escaneo es una prueba de procedencia, no una figura*. Y el texto generado por modelos de imagen se deforma, así que la regla práctica es **generar sin texto y rotular aparte**.

### 35.3 La política vigente

| Tipo de imagen | Tratamiento | Destino |
|---|---|---|
| **Tabla** (contenido tabular llegado como imagen) | reconstruir con **estilo X VNE** y traducir todas las celdas | `tablas_estilo_X/` |
| **Figura** (diagrama, esquema, corte, ilustración, foto de producto) | **restaurar** con la cadena adaptativa → **gate**; si no pasa, describir en `<id>.desc.md` y **generar nueva** en español | `figuras_restauradas_es/` (si pasa) · `figuras_generadas/` |
| **Ilegible o cortado por el escaneo** | no inventar; registrar incidencia y conservar el original | `imagenes_extraidas/` + informe |

Gate de calidad (dos perfiles, porque una figura de línea no se mide como una foto):

| Perfil | Exige |
|---|---|
| `foto` | nitidez (var. Laplaciano) ≥ 25 · contraste (sd) ≥ 45 · píxeles puros ≤ 70 % |
| `linea` | nitidez ≥ 25 · cobertura de tinta entre 0,5 % y 45 % |
| ambos | escala ≤ 3× respecto del original y ≥ 2000 px de lado; **trama residual, texto ilegible o rechazo en revisión visual = FALLA** |

**Regla v2.40 (02-01-2027, §67).** La restauración es **primera pasada**, no figura final: primero se restaura, luego se mide con el gate y solo si falla se describe y se genera. El gate no detecta si cambió un borne, una flecha o un rótulo: **siempre hay revisión visual**.

### 35.4 La muestra de `CHINO 3` (12 imágenes)

Alcance: páginas 5–9 del PDF = páginas impresas 2–11. Resultado del lote:

| Estado | Figuras | Detalle |
|---|---|---|
| Tabla con estilo X | 1 | `L3_p007_r05`: cuatro formatos de celda, celdas combinadas, todo en español |
| Esquema generado | 1 | `L3_p005_r02`: corte del supercapacitor con llamadas numeradas y circuito C₁‑C₂ |
| Figuras generadas | 10 | celdas cilíndricas, prismática, cuchilla, pouch, baterías plomo‑ácido y Fe‑Ni, autobús, supercapacitor, vehículo de 1908, celdas NiMH |
| Excepción de gate | 1 | `L3_p005_r01`: nitidez 24,9 (umbral 25), aprobada por revisión visual |
| Pendientes | 2 | `L3_p007_r01` (nitidez 10,8 · escala 3,31×) y `L3_p007_r02` (nitidez 14,6), con `.desc.md` |

Ese lote dejó además el inventario `imagenes.csv` (tipo, estado, caption original y traducido, ruta) y el
`informe_imagenes.md` con las métricas por figura.

### 35.5 Reglas de traducción que ya no se negocian

1. **Español latinoamericano**; siglas sin traducir (VCU, MCU, BMS, OBC, DC‑DC, PDU, SOC, C‑rate).
2. **Marcador por imagen** en el texto (`[[IMG:L3_p007_r05_tabla]]`) y pie con procedencia: libro, página del PDF, página impresa, región.
3. **Texto cortado** → `…[recorte]…`; **texto dudoso** → `⟨?⟩`; **nunca** reconstruir por inferencia.
4. **Manuscrito** → `[nota manuscrita del ejemplar]`, sin traducir.
5. **Cifras, unidades y símbolos idénticos**: `1.2 V`, `60 A·h/kg`, `3100 mA·h`, `85 kW·h`, `12 km/h`, `C₁/C₂`.
6. Jerarquía de la batería fijada: **celda → módulo → paquete → sistema** (no «pila», no «pack»).

### 35.6 La biblioteca de skills (`SKILL/`, F70)

Nueve skills en formato `SKILL.md` (frontmatter `name`, `description`, `whenToUse`), instalables en dos destinos: `.dsh/skills/` (DeepSeek) y `.agents/skills/` (Antigravity).

| Skill | Qué encapsula |
|---|---|
| `ddktks-traduccion-libros-electromovilidad` | pipeline completo, fases 0–6, reglas y trampas |
| `ddktks-escaneos-bitonal-doble-pagina` | forense del Canon, extracción, medición de trama, recorte |
| `ddktks-tablas-estilo-vne` | tokens VNE, celdas combinadas, renderizador desde JSON |
| `ddktks-figuras-tecnicas-es` | describir → generar/dibujar → rotular → gate |
| `ddktks-glosario-electromovilidad` | terminología LATAM y equivalencias chino→español |
| `ddktks-diapositivas-didacticas` | orden, nombres y versiones didácticas del seminario |
| `generate-image` | generación con OpenAI o Gemini (requiere clave) |
| `ddktks-imagenes-diapositivas` | corpus visual de las diapositivas: extracción, catálogo, índice y siete puertas |
| `ddktks-verificacion-visual-corpus` | confirmación píxel a píxel de zonas calientes y leyendas reales de fotografías (requiere visión) |

Instalación: `powershell -ExecutionPolicy Bypass -File SKILL\install.ps1` (o `-Target dsh` / `-Target antigravity`, y `-Link` para enlaces).

### 35.7 El prompt de Antigravity

`libros de electromovilidad/PROMPT_antigravity.md` es el brief de 11 fases para ejecutar los cuatro libros
fuera de este entorno: hechos del material ya verificados, reglas de fidelidad, glosario, fases de OCR,
traducción, tablas VNE, generación de figuras con gate, reinserción, informe y orden de trabajo
(`CHINO 3` primero). Incluye la trampa del texto en imagen y la exigencia de autorizar el coste antes de
generar en volumen.

### 35.8 Lecciones (las caras de pagar dos veces)

1. **La herramienta no arregla la fuente.** 8,8 px de trama sobre 611 px no se convierten en foto: se generan.
2. **Encuadrar bien el problema ahorra iteraciones.** «Mejorar la imagen» era el problema equivocado; el correcto era «producir una figura editorial».
3. **El texto es el punto frágil.** Cualquier cadena que lo deforme arruina la figura, aunque el dibujo sea perfecto.
4. **Medir antes de opinar.** El periodo de trama y las métricas del gate dan criterio objetivo; sin ellas, todo es «se ve bien / se ve mal».
5. **Un límite declarado vale más que una promesa.** Las dos figuras pendientes con su `.desc.md` son más útiles que dos figuras inventadas.
6. **La trazabilidad es el producto.** Sin libro/página/región, una figura no sirve para un manual ni para una tesis.
7. **El formato de skill es el activo reutilizable.** El conocimiento quedó en siete carpetas que cualquier agente puede cargar, no en una conversación.

### 35.9 Cómo verificar

```powershell
# cobertura texto ↔ imágenes de un libro
python .agents\skills\ddktks-traduccion-libros-electromovilidad\scripts\verificar_cobertura.py "libros de electromovilidad\CHINO 3"

# gate de una figura (perfil línea)
python .agents\skills\ddktks-figuras-tecnicas-es\scripts\gate.py "libros de electromovilidad\CHINO 3\figuras_generadas\L3_p005_r02_generada_es.png" --tipo linea

# trama de una página escaneada
python .agents\skills\ddktks-escaneos-bitonal-doble-pagina\scripts\medir_trama.py "_work\paginas\p007.png"
```

---
## 36 · Estructuras y puntos de falla del sistema de tracción (F71)

### 36.1 Qué es y de qué se compone

El **sistema de tracción eléctrica** es el tren motriz que convierte la energía eléctrica de la batería en
movimiento: es la cadena que ya se dibujó en §5 y §32, pero vista desde el taller. Se compone de **motor
de tracción (DM)**, **controlador del motor (MCU)**, **reductor y transmisión** y **sistema de
enfriamiento** ([F71·s05]).

Lo importante de este deck no es la arquitectura —ya conocida— sino el **mapa de fallas**: qué se rompe,
cómo se manifiesta y en qué orden se diagnostica. Es el eslabón que faltaba entre «cómo funciona» (§19–§32)
y «cómo se repara» (§28–§31).

### 36.2 El motor: dos tecnologías en contraste

| Criterio | PMSM | Asíncrono (ASM) |
|---|---|---|
| Imán en el rotor | sí (tierras raras) | no (jaula o devanado) |
| Eficiencia y densidad | alta | buena |
| Costo y cadena de suministro | depende del imán | independiente de tierras raras |
| Uso actual | predominante en turismos | presente en modelos de costo |

El contraste importa en diagnóstico: en el PMSM el imán no se «excita» y su desmagnetización no se mide con
multímetro; en el ASM el rotor se puede inspeccionar sin el riesgo del imán ([F71·s07] [F71·s08]).

### 36.3 El MCU: qué hace y de qué está hecho

El controlador **convierte energía y controla con precisión**: inversor de potencia, etapa de
accionamiento, sensores de corriente y de posición, y lógica de control. Es el componente que más falla por
calor y por sobretensión, y el que más códigos de falla genera ([F71·s09]).

### 36.4 Reductor y enfriamiento

El **reductor** cambia alta velocidad y bajo par por baja velocidad y par alto; el **sistema de
enfriamiento** mantiene la temperatura del motor y del MCU en su ventana. Son los dos subsistemas cuya
falla se anuncia primero por **ruido** (reductor) o por **alarma de temperatura** (enfriamiento)
([F71·s10] [F71·s11]).

### 36.5 El mapa de fallas, componente por componente

| Componente | Falla típica | Síntoma que la delata |
|---|---|---|
| Motor | devanado: cortocircuito, circuito abierto, aislamiento | pérdida de par, olor, corriente desequilibrada |
| Motor | rodamiento: desgaste | ruido que crece con la velocidad, sobrecalentamiento |
| MCU | módulo de potencia (IGBT) | el vehículo no arranca; «falla del sistema de tracción» |
| MCU | sensores y alimentación de 12 V | códigos incoherentes, modo degradado |
| Reductor | engranajes y rodamientos | ruido periódico, pérdida de eficiencia |
| Enfriamiento | fugas y bomba de agua | alarma de alta temperatura, derivación de potencia |

La lectura correcta es por **síntoma → componente → prueba**, no al revés ([F71·s13]–[F71·s16]).

### 36.6 El proceso de diagnóstico

1. **Confirmar el síntoma** (pérdida de potencia, ruido, testigo, olor).
2. **Leer códigos de falla (DTC)** y datos en vivo con el equipo de diagnóstico ([F71·s19]).
3. **Medir**: resistencia de devanados, aislamiento, continuidad de sensores ([F71·s20]).
4. **Comprobar alimentación** de 12 V y de alta tensión del MCU antes de culpar al módulo ([F71·s21]).

El error más caro es sustituir el MCU sin haber medido la alimentación y el aislamiento del motor.

### 36.7 Los cuatro casos resueltos

Falla de IGBT del controlador ([F71·s23]), rodamientos del motor ([F71·s24]), desgaste del engranaje
reductor ([F71·s25]) y bomba de agua del enfriamiento ([F71·s26]). Los cuatro siguen el mismo guion:
síntoma → prueba → causa → intervención → verificación.

### 36.8 Qué aporta al curso

Es el deck que convierte al alumno en **diagnosticador**: cada componente de §19–§31 aparecía explicado por
separado y aquí aparece con su modo de falla. Su didáctica es el **tema 27** (F79).

---

## 37 · Gestión del vehículo, distribución de energía y carga (F72–F78)

Siete decks de Fu Wenjun que cubren lo que ocurre **entre la batería y el motor**: quién decide, cómo se
reparte la energía, cómo se protege y cómo se carga. Es el hueco que quedaba entre §6 (batería) y §24–§32
(motor y eje).

### 37.1 La VCU: el centro de decisión (F72)

La **unidad de control del vehículo** es el órgano de decisión del sistema electrónico: recoge las acciones
del conductor, el estado del vehículo y el entorno, calcula en tiempo real y ordena al tren motriz, al
chasis y a la carrocería ([F72·s05]). Se conecta por CAN/LIN con BMS, MCU, BCM, OBC, TMCU y ADCU
([F72·s06]) y su hardware típico usa procesadores como **Infineon AURIX** o **NXP S32K**, con conversión de
12 V a 5 V y 3,3 V ([F72·s07]).

| Función | Qué resuelve | Evidencia |
|---|---|---|
| 1 · Intención del conductor | pedal, freno, marcha (P/R/N/D) y modo ECO/SPORT/NORMAL | [F72·s09] |
| 2 · Gestión de energía | reparto entre tracción, accesorios de AT y carga; frenado regenerativo | [F72·s10] [F72·s11] |
| 3 · Tracción y frenado | cálculo, limitación y suavizado del par; coordinación con ESP/ABS | [F72·s12] [F72·s13] |
| 4 · Energización | llave ON, READY, precarga, cierre de contactores y corte ordenado | [F72·s14] [F72·s15] |
| 5 · Diagnóstico | monitoreo, DTC, MIL, modo degradado, *limp home* y corte de emergencia | [F72·s16] [F72·s17] |

**Estrategias.** La gestión de energía se resuelve con reglas «si… entonces» (la más usada en ingeniería),
con optimización (programación dinámica, MPC) o con IA ([F72·s19]). El par se controla **en lazo cerrado**
en cuatro pasos: demanda del pedal → corrección por modo → límites por SOC, temperatura y seguridad →
orden final al MCU ([F72·s20]).

**Cifras del deck** ([F72·s30]): hasta **30 %** de recuperación de energía, **15–20 %** de mejora de
autonomía combinada, **50 ms** de tiempo de respuesta, **500 kbps / 1 Mbps** de CAN, **20–50 km/h** en modo
de emergencia, más de **200 millones de líneas de código** por vehículo y **ASIL-D** de seguridad funcional.

### 37.2 El sistema de gestión de energía: modos y flujos (F73)

El **EMS** es el «cerebro del ahorro»: decide de dónde sale la energía en cada instante ([F73·s06]). Se
apoya en los **tres sistemas eléctricos** (batería, inversor-motor y red de 12 V) y en el trabajo
colaborativo de VCU, BMS y MCU ([F73·s08]–[F73·s10]).

- **Modo EV**: SOC > 20–25 %, ciudad y tráfico; cero emisiones y respuesta inmediata ([F73·s13]).
- **Frenado regenerativo**: el motor pasa a generador y devuelve energía a la batería ([F73·s14]).
- **Caso Tesla**: el «pedal único» convierte el acelerador en acelerador y freno, con freno mecánico solo
  en emergencia ([F73·s15]).
- **Caso BYD DM-i**: alterna EV, serie, paralelo y tracción directa según velocidad y SOC ([F73·s16]
  [F73·s17]).

**Estimación de SOC** como piedra angular: integración de amperios-hora (simple, con error acumulativo),
voltaje de circuito abierto y fusión de ambos ([F73·s20]). **Balanceo** de celdas por la dispersión natural
de cientos de celdas ([F73·s21]). Fallas típicas: sensores de tensión, corriente y temperatura
([F73·s23]).

### 37.3 La PDU: el «corazón eléctrico» (F74)

La **unidad de distribución de alta tensión** reparte la corriente continua de la batería entre MCU, OBC,
compresor y PTC, y concentra las protecciones ([F74·s04] [F74·s05]). Se monta en el centro del chasis,
bajo el túnel ([F74·s06]).

| Elemento | Función | Dato del deck |
|---|---|---|
| Barras colectoras | conducción de alta corriente | cobre, con aislamiento y sujeción |
| Contactores | abren y cierran el circuito de AT | K1 positivo, K2 negativo, K3 de precarga |
| Fusible | última línea de defensa | Ue ≥ tensión máxima; IR > Icc del sistema |
| HVIL | verifica que todo está conectado | lazo de baja tensión en serie con las tapas |
| Shunt | mide la corriente del paquete | señal al BMS |

**Precarga** ([F74·s14] [F74·s15]): el capacitor del MCU se comporta como cortocircuito al energizar y
provocaría miles de amperios; la resistencia de precarga limita la irrupción y el BMS cierra el contactor
principal cuando el voltaje llega al **90–95 %** del de la batería. **Diagnóstico por curva de voltaje**
(V1 batería, V2 precarga, V3 capacitor): si V3 no sube, falla la precarga; si el contactor queda pegado, hay
AT después de apagar ([F74·s22]–[F74·s24]).

### 37.4 Seguridad del sistema de alta tensión (F75)

Se considera **alta tensión** por encima de **60 V CC o 38 V CA**; la plataforma dominante es **400 V** y la
gama alta migra a **800 V** ([F75·s06]). Componentes: paquete de tracción, PDU, MCU, OBC, compresor y PTC
([F75·s07] [F75·s08]).

- **Relés**: contactor principal positivo (K1), negativo (K2) y de precarga (K3); secuencia de cierre
  K2+K3 → subida de tensión → K1 → apertura de K3 ([F75·s13]).
- **Fusibles de AT**: 500–1 000 V y capacidad de ruptura **> 20 kA**, frente a los < 100 V y < 10 kA de los
  de 12 V; extinción de arco con arena de cuarzo ([F75·s17] [F75·s18]).
- **Red de protección**: relé, fusible y BMS colaboran; la sobrecorriente la detecta el BMS y ordena abrir
  ([F75·s21]–[F75·s23]).
- **Caso de colisión**: la ECU de airbags avisa, la VCU corta la AT y se abre el circuito de forma
  controlada ([F75·s27]).
- **Trabajo seguro**: cinco pasos de desenergización, EPP con guantes de clase adecuada y prohibiciones
  explícitas ([F75·s30]–[F75·s33]).

### 37.5 El OBC y la carga lenta (F76)

La batería **solo almacena CC**; la red entrega CA. Por eso la carga lenta necesita un cargador **a bordo**
que convierta CA en CC, y la rápida no, porque la conversión ya ocurrió en la estación ([F76·s04]
[F76·s05]).

| Dato | Carga lenta (CA) | Carga rápida (CC) |
|---|---|---|
| Potencia | 3,3 / 7 / 22 kW | 50–360 kW |
| Tiempo | 6–8 h (toda la noche) | 30 min → 80 % (120 kW) |
| Conversión | a bordo (OBC) | en la estación |

**Indicadores del OBC** ([F76·s12]): potencia **3,3 / 6,6 / 11 kW**, eficiencia **94–96 %**, factor de
potencia **> 0,95** y THD bajo. **Cadena de potencia**: filtro EMI → rectificador → **PFC** (eleva y
corrige) → **convertidor resonante LLC** (aisla y regula) → rectificación de salida ([F76·s13]–[F76·s16]);
la tensión de la batería va de **280 V con SOC bajo a 420 V cargada** ([F76·s16]). El control usa **PWM** y
conmutación suave ([F76·s18] [F76·s19]). La comunicación con el BMS es por **CAN** más las señales
**CC/CP** ([F76·s20]–[F76·s22]). Fallas típicas: no carga, carga lenta y protecciones por temperatura
([F76·s25] [F76·s26]).

### 37.6 La carga rápida de CC (F77)

El cargador de alta potencia está **fuera** del vehículo; dentro solo hay adaptación de tensión y el
**BMS manda** ([F77·s04] [F77·s11]). Comparación con batería de 60 kWh: **7 kW → 8–10 h**; **120 kW →
30 min al 80 %** ([F77·s05]). La promesa comercial es «15 minutos, 300 km» y la tendencia sube de 60 kW a
180/360/480 kW ([F77·s06]).

**El «diálogo de energía»** tiene fases: conexión física → verificación de aislamiento y de CC/CP →
intercambio de parámetros (SOC, tensión, temperatura) → carga con corriente y tensión impuestas por el BMS →
cierre y facturación ([F77·s08]–[F77·s10]).

**Protocolos**: **GB/T 20234** (interfaz física, 9 pines en la toma de CC), **GB/T 27930** (comunicación
digital) y **GB/T 18487** (requisitos generales y seguridad) ([F77·s18] [F77·s19]); enfrente, **CCS**
(combinado) y **CHAdeMO** ([F77·s20] [F77·s21]). El circuito **CC/CP** es el primer intercambio antes de
cerrar los contactores ([F77·s22]).

### 37.7 El convertidor CC/CC y la red de 12 V (F78)

El vehículo tiene **dos equipos**: alta tensión (**300–800 V**) que mueve, y baja tensión (**12 V**, 48 V en
algunos modelos) que controla ([F78·s03]). El **CC/CC** sustituye al generador: pasa de AT a 12 V con
eficiencia **> 95 %** y salida estabilizada en **13,5–14,5 V** ([F78·s06]).

Funcionamiento en cuatro pasos: **CC → CA** (puente completo) → **CA → CA** (transformador de alta
frecuencia, que aísla) → **CA → CC** (rectificador) → filtrado ([F78·s11]); se compara con el *buck* simple,
que no aísla ([F78·s12]). Componentes: IGBT/MOSFET, transformador, capacitores, inductores y disipador
([F78·s13]–[F78·s15]).

La red de 12 V la forman el CC/CC como fuente principal, la **batería de 12 V** (AGM/EFB o litio) como
amortiguador y apoyo de arranque, la caja de fusibles y el **BCM** como gestor ([F78·s16] [F78·s17]).
Cargas: control, alumbrado, infoentretenimiento y confort ([F78·s19] [F78·s20]). Cuatro condiciones de
operación: arranque, conducción, carga lenta y estacionamiento con riesgo de descarga ([F78·s21]–[F78·s24]).
Fallas: el vehículo no enciende, 12 V bajo, ruido o sobrecalentamiento ([F78·s25]–[F78·s27]).

### 37.8 La versión didáctica del bloque (F79)

Nueve decks compactos (11–14 láminas) con portada, mapa, 7–8 láminas de contenido, errores frecuentes,
autoevaluación y cierre, **notas en el 100 %** y PDF de revisión: **12b** (VCU), **13b** (energía), **14b**
(PDU), **15b** (seguridad AT), **16b** (OBC), **17b** (carga rápida), **18b** (CC/CC), **26b** (eje) y
**27b** (fallas).

### 37.9 Qué cambia en el conocimiento

1. **La cadena de energía ya tiene dueño.** §5 la dibujaba; ahora se sabe **quién decide** (VCU), **quién
   reparte** (PDU), **quién protege** (relés, fusibles, HVIL) y **quién convierte** (OBC y CC/CC).
2. **Encaja con §27.** El bus CAN y la matriz VCU-MCU de F51–F54 se explican aquí desde el lado del
   controlador: qué mensaje manda la VCU y qué espera de vuelta ([F72·s23] [F72·s24]).
3. **Encaja con §18 y §20.** La seguridad de alta tensión de F38 y el balanceo de F40 aparecen ahora con el
   detalle de componentes y de diagnóstico de F74 y F75.
4. **Lo que falta.** Este bloque no cubre la batería (F31, §6) ni el motor (F49, §24); los cruza, no los
   repite. Las cifras de potencia de carga son del material chino y dependen del estándar del país.

---

## 38 · Banco de preguntas y evaluación del conocimiento (v2.0)

### 38.1 Qué es

El banco es la traducción del corpus a **reactivos verificables**. Desde la versión 2.0 cada pregunta
lleva **10 opciones con exactamente 3 correctas**, admite **cinco tipos** de reactivo y declara su
cobertura, su imagen, su fuente y su validación automática. Vive en `banco_preguntas.json`, con sus
figuras en `media/preguntas/` y su contrato en `tipos_pregunta.xml`.

**Contrato del ítem:** `id`, `num`, `módulo`, `tipo`, `enunciado` (60–280 caracteres), `imagen` o
`sin_imagen`, `fuente` con ancla `[F##·s##]`, `concepto`, `dificultad`, `nivel`, `feedback` (≥ 25
palabras), `puntuación` y, según el tipo, `opciones` (10 objetos con `texto`, `correcta`, `why`),
`respuesta_correcta` (3 índices), columnas, zona caliente o decisiones.

### 38.2 Cobertura y composición

| Métrica | Valor |
|---|---:|
| Reactivos totales | **257** |
| Decks cubiertos | **48 de 48** (00–47) + `EQ` + `TR` |
| Opción múltiple positiva | 156 |
| Opción múltiple negativa | 53 |
| Relacionar columnas | 10 |
| Zona caliente en imagen | 28 |
| Micro-escenario con ramificación | 10 |
| Reactivos con imagen | **131 (51,0 %)** |
| Imágenes en `media/preguntas/` | **111 archivos** |
| Conceptos | **50** (uno por módulo) |
| Plantillas dinámicas | 12 |
| Proyección de compatibilidad (4 opciones / 1 correcta) | **177** |

**Dificultad:** básica 28 % · intermedia 59 % · avanzada 13 %.
**Nivel:** comprender 32 % · aplicar 31 % · analizar 37 %.

### 38.3 La clave triple

- El alumno marca **exactamente 3** de 10; `correcta: true` significa «debe marcarse».
- En los reactivos negativos, las 3 correctas son las que **cumplen** la condición (`NO` / `EXCEPTO`),
  con una sola negación por enunciado.
- **Puntuación:** +1 por acierto, −0.5 por error, mínimo 0. Acertar las tres al azar tiene probabilidad
  **1 / C(10,3) = 1/120 (0,83 %)** y el valor esperado de marcar sin saber es negativo.
- **Anti-copia:** el orden de las 10 opciones se **permuta de forma determinista** por reactivo (semilla
  derivada del `id`) y `respuesta_correcta` se recalcula; la clave no depende de la posición. Las tres
  correctas quedaron repartidas entre las 10 posiciones (36–53 usos por posición).

### 38.4 Imágenes

- Una imagen por ítem como máximo, con `rol` implícito: evidencia o contexto.
- Selección desde `indice_imagenes.csv` y de las ya usadas en v1; se descartan `requiere_traduccion`,
  `legado` y formatos `emf/wmf/gif`; ancho mínimo 640 px.
- Normalizadas a PNG/JPG, ≤ 400 KB, deduplicadas por `sha1`, nombradas `q{ID}_{slug}`.
- **94 reactivos sin imagen** con `sin_imagen` motivado: los 20 de matching/ramificación (no la
  necesitan), 4 de F80 (deck sin corpus visual) y el resto por falta de figura pertinente o por riesgo
  de revelar la respuesta.

### 38.5 Tipos nuevos

| Tipo | Cómo funciona | Validación |
|---|---|---|
| `matching_columns` | 4–5 pares; la columna derecha se baraja en ejecución y nunca se guarda barajada | biyección completa y sin definiciones repetidas |
| `image_hotspot` | zona normalizada 0–1 sobre una imagen del banco; tolerancia 0,02 | `x+w ≤ 1`, `y+h ≤ 1`, dimensiones iguales al archivo |
| `scenario_branching` | 3–4 decisiones con consecuencia narrativa; se valida después de la consecuencia | exactamente una decisión óptima y una consecuencia por decisión |

### 38.6 Contrato y validación

`tipos_pregunta.xml` es la **fuente de verdad**: declara campos comunes, campos por tipo y restricciones
(`min`, `max`, `enum`, `patron`). `_work/validate_banco_v2.py` comprueba: JSON válido, IDs y `num`
únicos, 10 opciones y 3 correctas coherentes, `why` ≥ 8 palabras en las diez, `feedback` ≥ 25, sin
comodines ni duplicados, sin CJK, coordenadas dentro de imagen, biyecciones, una sola decisión óptima,
`fuente` y `concepto` válidos y cobertura ≥ 4 por deck. **Resultado: 0 errores y 0 avisos con 177
reactivos.**

### 38.7 Compatibilidad con el motor del sitio

El motor (`eval/api/lib/eval-bank.mjs`) exige 4 opciones y **una sola** correcta; el formato v2 usa 10 y
tres. Por eso se genera `export/eval_compat.json` con **145 reactivos válidos** en el formato antiguo
(proyección 1 correcta + 3 incorrectas, barajadas). El banco v2 **no se puede cargar** en el sitio hasta
que el motor soporte selección múltiple de tres; además, `build-bank.mjs` sigue cableado a 10 módulos y
`eval_questions` no tiene columna de imagen (`media_path` o tabla `eval_question_media`).

**Cambio preparado (08-12-2026).** El motor v2 ya esta escrito y probado sin conectarse al sitio:
`api/lib/eval-bank-v2.mjs` (carga, valida, compone, sanea y califica con credito parcial),
`tools/eval-v2-test.mjs` (33 pruebas en verde), `BDD Design/08_migracion_banco_v2.sql` (DDL aditiva y
bandera `eval_banco_v2`), `tools/import-eval-bank-v2.mjs` (simulacion por defecto) y
`docs/banco-v2-integracion.md` (puntos de parche, fases y rollback). El motor v1 sigue intacto y
cargando sus 60 reactivos.

### 38.8 Erratas detectadas durante la migración

| Tema | Fuente A | Fuente B | Decisión |
|---|---|---|---|
| Clave de q21-4 | [F43·s07] (NCM ≤ 60 °C) | reactivo v1 | la lectura de 62 °C incumple: hay dos no conformidades, no una |
| Unidades de aislamiento | [F60·s20] | cálculo | 500 Ω/V × 400 V = **200 kΩ**, no 200 MΩ |
| Umbral de AT | [F75·s06] (38 V CA) | ISO 6469-3 (30 V CA) | se cita el valor del deck y se advierte la diferencia |
| Fin de precarga | [F74·s15] (90–95 %) | [F75·s13] (90–98 %) | se conservan ambos rangos con su fuente |

### 38.9 Límites

- Sin piloto psicométrico: no hay índice de dificultad ni discriminación medida en grupo.
- 65 % de reactivos con imagen; los tipos de relacionar y ramificación van sin figura por diseño.
- Varias figuras conservan rótulos en chino no marcados por el índice; se usaron como contexto cuando el
  rótulo no revela la respuesta.
- El banco no se integra al sitio hasta que el motor admita 3 correctas de 10.

---

## 39 · Equipamiento, método de diagnóstico y lectura de diagramas (F80 · F82 · F83)

Tres decks que no enseñan un sistema del vehículo, sino **cómo se trabaja en él**: con qué equipo, con qué
método y con qué documento.

### 39.1 El taller electrificado (F80)

El deck de equipos ordena el taller en **cuatro categorías**: equipos comunes (elevador, alineador, prensa de
muelles, herramientas), de combustión (analizador de gases, maletín de compresión), de electrificados
(medidor de aislamiento, escáner de batería, ecualizador de celdas, recuperadora de refrigerante) y un
resumen. La idea que ordena el deck es que **el equipo define el alcance del diagnóstico**: sin medidor de
aislamiento no se puede afirmar nada sobre el sistema de alta tensión ([F80·s06] [F80·s10] [F80·s11]).

### 39.2 El método de diagnóstico (F82)

El enfoque que propone el deck es una cadena de cuatro pasos: **síntoma → código de falla (DTC) → medición →
causa**. Los casos BYD Tang DM-i y BAIC EV160 sirven de hilo conductor ([F82·s07] [F82·s19]).

| Herramienta | Para qué sirve | Límite |
|---|---|---|
| Escáner de diagnóstico | leer y borrar DTC, datos en vivo, pruebas activas | no dice si el cable está roto |
| Multímetro / pinza | tensión, continuidad, corriente | no ve picos rápidos |
| Megóhmetro | aislamiento de devanados y del sistema | hay que desenergizar y descargar |
| Termografía | puntos calientes en conectores y módulos | requiere carga para ser útil |

La seguridad no es un apéndice: el deck entra al taller con EPP y con el vehículo desenergizado ([F82·s05]).

### 39.3 Leer un diagrama eléctrico (F83)

El deck parte de una división que conviene memorizar: los **dos campos** del circuito (alta tensión, la
«arteria»; baja tensión, el «sistema nervioso») y los **tres sistemas** (batería de tracción, OBC y VCU)
([F83·s04]–[F83·s07]).

Para leer un esquema hacen falta cuatro cosas ([F83·s08]–[F83·s11]):

1. **Símbolos**: batería, relé, fusible, motor, resistencia, condensador, conector.
2. **Código de colores del cable**: R rojo, B negro, y las combinaciones de dos colores.
3. **Forma del esquema**: esquema eléctrico, diagrama de conexiones y diagrama de bloques.
4. **Ruta**: de la fuente de energía al consumidor, y del sensor a la masa.

Las tres técnicas de lectura cierran el método: **seguir el camino desde la fuente**, **dividir por sistemas**
y **dominarlo por el flujo de señal** ([F83·s26]–[F83·s28]). El caso BYD e5 aplica las tres al sistema de
alta tensión completo ([F83·s21] [F83·s22]).

### 39.4 Qué aporta al curso

§19–§37 explicaban **cómo funciona** el vehículo; este bloque explica **cómo se trabaja en él**. Y da la
herramienta que faltaba para leer el resto del temario: un diagrama eléctrico real.

---

## 40 · Fallas por sistema: del síntoma a la causa (F81 · F84–F87)

Los cinco decks de fallas comparten un mismo patrón: **síntoma que el cliente describe → prueba que lo
acota → componente que se confirma → reparación y verificación**. Cambia el sistema, no el método.

### 40.1 Batería de tracción (F84)

Composición (celda, módulo, BMS, gestión térmica y alta tensión) y cuatro fallas típicas:

| Falla | Síntoma | Prueba que la confirma |
|---|---|---|
| Desequilibrio de tensión | autonomía corta, aviso de batería | medición celda a celda y balanceo |
| Falla de comunicación del BMS | el vehículo no arranca, sin datos de batería | DTC + continuidad del bus CAN |
| Sobrecalentamiento | alarma térmica y derivación de potencia | sensores, caudal y ventiladores |
| HVIL abierto | no energiza | continuidad del lazo de enclavamiento |

El deck insiste en la seguridad: EPP, desenergización verificada y respuesta ante emergencias
([F84·s12]–[F84·s21] [F84·s28]–[F84·s31]).

### 40.2 Comunicación del BMS y fallas anormales (F85)

Dos familias. La primera es la **falla de comunicación**: el equipo de diagnóstico no conecta o los datos no
llegan; se diagnostica midiendo continuidad y tensión del bus, revisando el arnés y los parámetros del BMS
([F85·s07]–[F85·s11]). La segunda es la **falla anormal de batería**: diferencia de tensión excesiva
(balanceo activo, módulos de 8 celdas) y **pérdida de capacidad**, que se reconoce como irreversible y se
gestiona, no se «repara» ([F85·s13]–[F85·s18]).

### 40.3 Motor de tracción y controlador (F86)

Seis fallas, ordenadas por coste de diagnóstico:

1. **Rodamiento**: ruido que crece con la velocidad ([F86·s11]).
2. **Rotor**: desmagnetización de los imanes, pérdida de par ([F86·s12]).
3. **Devanado del estator**: espiras en corto o falla a tierra ([F86·s13] [F86·s14]).
4. **IGBT del MCU**: el vehículo no arranca y el tablero acusa el sistema de tracción ([F86·s16] [F86·s17]).
5. **Tarjeta de control**: sin comunicación con el MCU ([F86·s18]).
6. **Resolver**: el motor no arranca o lo hace a golpes; se comprueba con osciloscopio ([F86·s19] [F86·s20]).

### 40.4 Distribución y carga de alta tensión (F87)

En la distribución: **HVIL**, **aislamiento** y **contactor** (no cierra, no abre o se pega). En la carga:
**no carga**, **carga lenta** e **interrupción automática** ([F87·s09]–[F87·s18]). El diagnóstico se apoya en
megóhmetro y cámara termográfica, y se cierra con la desenergización y las prohibiciones de trabajo
([F87·s20]–[F87·s26]).

### 40.5 La versión didáctica del bloque (F88)

Ocho didácticas (32b–39b) de 13–15 láminas cada una, con **3–4 láminas de imagen real** tomadas del corpus
visual (§34.5) y su crédito en el pie, notas en el 100 % de las láminas y PDF de revisión.

### 40.6 Qué cambia en el conocimiento

1. **El temario se cierra por el final lógico**: del equipo (F80) al método (F82) y del diagrama (F83) a la
   falla concreta en cada sistema (F84–F87).
2. **Aparece el patrón común de diagnóstico**, que no estaba explícito en §24–§37: síntoma, DTC, medición,
   causa, reparación, verificación.
3. **Se cruzan los bloques anteriores**: §18 (seguridad de AT), §27 (bus CAN), §28–§31 (pruebas) y §37 (PDU,
   carga, CC/CC) son ahora las herramientas con las que se diagnostica.
4. **Lo que falta**: el bloque no cubre caja de cambios, frenos ni dirección; su alcance es el sistema de
   alta tensión y el tren motriz.

---

## 41 · Base de fallas, AMEF y árbol de diagnóstico (v2.17)

### 41.1 Qué es

`fallas_y_soluciones.json` es la **base de conocimiento de diagnóstico** del proyecto: **114 fallas** en
**7 sistemas** y **59 componentes**, cada una con causas justificadas, método de detección con umbral,
reparación paso a paso, valoración **AMEF** y fuente. Se complementa con **7 árboles de decisión**
(uno por sistema) y **55 reglas** de inferencia para un sistema experto.

El método y el formato del AMEF están en [`AMEF_guia.md`](AMEF_guia.md): definición, variantes DFMEA y
PFMEA, columnas, escalas con anclas, RPN, AP de AIAG-VDA y errores frecuentes.

### 41.2 Cobertura

| Sistema | Fallas |
|---|---:|
| `SIS-ALMACENAMIENTO` | 17 |
| `SIS-CARGA` | 18 |
| `SIS-CARROCERIA-ADAS` | 11 |
| `SIS-COMUNICACION` | 13 |
| `SIS-DISTRIBUCION-AT` | 16 |
| `SIS-TERMICO` | 14 |
| `SIS-TRACCION` | 25 |
| **Total** | **114** |

**Componentes con fallas:** 59 · **síntomas** catalogados: 48 ·
**confianza:** A 62, B 44,
C 8 · **con código DTC:** 11.

### 41.3 Las diez de mayor riesgo

| ID | Modo de falla | Componente | S | O | D | RPN | AP | Fuente |
|---|---|---|---:|---:|---:|---:|---|---|
| F-003 | Fuga térmica por sobrecarga o sobretemperatura | `CMP-CELDA` | 10 | 3 | 6 | **180** | H | [L1·p119] |
| F-209 | Aislamiento del mazo de AT dañado por roce o fricción | `CMP-MAZO-AT` | 9 | 4 | 5 | **180** | H | [F87·s10] |
| F-608 | Calibración del ADAS no ejecutada o incorrecta tras una colisión | `CMP-ADAS` | 8 | 4 | 5 | **160** | M | [F82·s08] |
| F-009 | Contactor principal pegado | `CMP-CONTACTOR` | 10 | 3 | 5 | **150** | H | [F87·s11] |
| F-007 | Aislamiento bajo del sistema de alta tensión | `CMP-MAZO-AT` | 9 | 4 | 4 | **144** | H | [L1·p105] |
| F-002 | Pérdida de capacidad (SOH bajo) | `CMP-CELDA` | 5 | 7 | 4 | **140** | M | [F85·s16] |
| F-101 | Cortocircuito entre espiras del devanado del estator | `CMP-MOTOR` | 7 | 4 | 5 | **140** | M | [F38·s13] |
| F-510 | Interferencia electromagnética del arnés de alta tensión acoplada al bus por apantallamiento deficiente | `CMP-CAN` | 7 | 5 | 4 | **140** | M | [F37·s08] |
| F-611 | Consumo parásito en reposo por módulo que no entra en sueño | `CMP-BCU` | 7 | 4 | 5 | **140** | M | [F83·s19] |
| F-004 | Sobrecalentamiento en carga y derating | `CMP-PACK` | 7 | 6 | 3 | **126** | H | [F84·s18] |

**Lectura:** el riesgo alto se concentra en la **energía almacenada** (fuga térmica, contactor pegado,
aislamiento) y no en la mecánica. Es exactamente lo que el material chino repite: la seguridad se juega
en la alta tensión.

### 41.4 Reglas y árboles

- **7 árboles**, uno por sistema, con 8–15 nodos cada uno; el de batería empieza por «¿el tablero
  enciende?» y termina en la falla concreta.
- **55 reglas** `SI … ENTONCES …` con `pruebas_descartes`; las probabilidades son cualitativas
  (`alta`/`media`/`baja`) porque el corpus no da frecuencias.
- **68 de 114** fallas llevan `ocurrencia_supuesta: true`: la O es juicio experto, no dato.

### 41.5 Límites

1. **No hay tabla de DTC** en el corpus: solo 11 fallas tienen código, y varios son de la serie U0xxx.
2. **Sin frecuencias**: el AMEF es correcto en método, pero la ocurrencia no está medida en campo.
3. **8 fallas con confianza C** (cámara, radar, ADAS, LIN, gateway): el material describe el sistema,
   no el modo de falla.
4. **Los árboles no cubren todas las fallas**: priorizan los flujos de no-arranque, ruido, temperatura y
   aislamiento; las fallas de carrocería y algunas mecánicas quedan fuera del árbol y solo viven en el
   catálogo.

---

**Plan del piloto psicométrico:** [Piloto_psicometrico.md](Piloto_psicometrico.md) (diseño, muestra, criterios y calendario).

## 42 · Arquitecturas híbridas: PHEV y EREV (F91 · F92)

Dos decks que cierran la familia de arquitecturas que §5 dejó abierta: el **híbrido enchufable** y el
**vehículo de autonomía extendida**. Son el puente entre el BEV (batería como única fuente) y el híbrido
convencional.

### 42.1 PHEV: estructura y modos (F91)

La clave del PHEV es que **combina un motor de combustión y un motor eléctrico** y que su batería se carga
también por la red ([F91·s02]). Tres topologías básicas: **serie** (el motor de combustión solo genera),
**paralelo** (ambos empujan las ruedas) y **serie-paralelo** ([F91·s07]–[F91·s09]).

| Modo | Cuándo entra |
|---|---|
| Tracción eléctrica | batería con carga suficiente ([F91·s11]) |
| Serie | SOC bajo o demanda estable ([F91·s12]) |
| Paralelo | carga alta, aceleración intensa ([F91·s13]) |
| Tracción directa | crucero a velocidad alta ([F91·s14]) |
| Recuperación | frenada o inercia ([F91·s15]) |
| Carga externa | conectado a la red ([F91·s16]) |

Casos: **BYD DM-i** (serie-paralelo con motor dedicado de alta eficiencia) y **Geely Leishen Hi·X**
([F91·s18]–[F91·s20]). Fallas típicas: no carga y síntomas en el puerto ([F91·s22]).

### 42.2 EREV y extensor de autonomía (F92)

El EREV **siempre** es eléctrico en las ruedas: el motor de combustión no mueve el vehículo, mueve un
**generador** que recarga la batería ([F92·s02] [F92·s07]). Frente al BEV, elimina la ansiedad de autonomía;
frente al PHEV, la mecánica es más simple porque no hay caja que acople dos tracciones ([F92·s03]).

- **Componentes:** batería de tracción + motor eléctrico + **extensor de autonomía** (motor de combustión
  dedicado + generador síncrono de imanes permanentes) ([F92·s13]–[F92·s15]).
- **Cuatro modos:** EV, extensión de autonomía, recuperación y carga en reposo ([F92·s08]–[F92·s11]).
- **Control:** arranque/parada del extensor por umbrales y **mantenimiento del SOC** en una banda
  ([F92·s16] [F92·s17]).
- **Fallas:** no arranca, generación insuficiente, vibración/ruido ([F92·s20]–[F92·s22]).

### 42.3 Qué aporta

§5 describía HEV/EREV/FCEV desde la arquitectura; estos dos decks dan el **detalle operativo** (modos y
fallas) que faltaba para diagnosticar en taller.

---

## 43 · Chasis inteligente: X-by-Wire, frenado y FSAE (F95 · F96 · F97)

### 43.1 Chasis X-by-Wire (F95)

El chasis pasa **de la mecánica a la señal eléctrica**: se eliminan los enlaces hidráulicos/mecánicos entre
el actuador y el mando ([F95·s03]). Cinco subsistemas: freno, dirección, suspensión, propulsión y chasis
([F95·s04]).

- **Freno:** el EHB (electrohidráulico) ya escala; el **EMB** (electromecánico puro) cruza a producción con
  paridad de costo hacia 2028 ([F95·s05] [F95·s06]).
- **Dirección:** la norma **GB 17675** se abre y arranca la producción sin columna mecánica; la redundancia y
  el tacto deciden ([F95·s07] [F95·s08]).
- **Mercado:** de **46 600 a 117 100 millones** en cinco años ([F95·s11]).
- **Tendencia:** control de **dominio de chasis** (XYZ), chasis **por software** y chasis «patineta»
  ([F95·s12]–[F95·s14]).

### 43.2 Evolución del frenado (F96)

Transformación multidimensional: mercado electrificado, normativas más estrictas, materiales ligeros y
resistentes al calor, y dos rutas —**mejora del frenado por fricción** y **expansión del electrónico**
([F96·s03]–[F96·s13]). El frenado se integra al control del vehículo y la demanda pasa de seguridad a
confort ([F96·s14] [F96·s15]). Cinco desafíos y cuatro hitos cierran el deck ([F96·s17] [F96·s18]).

### 43.3 Reglamento FSAE China 2026 (F97)

Tres categorías —**FSCC** (combustión), **FSEC** (eléctrico) y **FSAC** (autónomo)— con pruebas estáticas y
dinámicas puntuadas: aceleración 75/100, skidpad, eslalon 150/125, resistencia y eficiencia
([F97·s03] [F97·s06]–[F97·s10]). Cilindrada ≤ 710 cc para combustión y sanciones de −20 puntos por infracción
([F97·s12] [F97·s13]). Es el vínculo directo del seminario con la competición estudiantil.

---

## 44 · La industria: camión de volteo eléctrico y plantas en México (F94 · F98)

### 44.1 El caso de diseño del camión de 25 t (F94)

Un ejercicio completo de **ingeniería de vehículo**: camión de volteo 6×4 para minas y escombros, que
equilibra peso, dimensiones, autonomía y costo ([F94·s03] [F94·s04]).

| Parámetro | Valor | Fuente |
|---|---|---|
| Dimensiones (L×A×H) | 9 600 × 2 550 × 3 450 mm | [F94·s06] |
| PBT / vacío | 25 t / 17,5 t | [F94·s18] |
| Carga por eje delantero | 7 000 kg (doble dirección) | [F94·s08] |
| Consumo en mina / carretera | ≈1,78 / ≈1,7 kWh/km | [F94·s09] |
| Batería | LFP **380 kWh** | [F94·s10] |
| Prestaciones | vel. máx. ≥ 85 km/h · pendiente ≥ 30 % | [F94·s11] |
| Norma | GB/T 18386.2-2022 | [F94·s16] |

### 44.2 Plantas de vehículos eléctricos en México (F98)

México ya tiene **producción nacional** de eléctricos, aunque incipiente: **Kia Pesquería** (EV3, 2026) y
**Stellantis Toluca** (Jeep Recon) ya salen de línea; **JAC / Giant Motors** ensambla PHEV con capacidad de
ingeniería ([F98·s03]–[F98·s05]). Hacia 2027 se programan **BMW, VinFast y Olinia**; **Tesla** (Gigafactory
Monterrey) está en pausa y BYD sigue importando ([F98·s06] [F98·s07]). La proveeduría de baterías está aún
en desarrollo ([F98·s08] [F98·s09]).

---

## 45 · Normativa, seguridad y cualificación (F93 · F100 · F101)

El deck 42 y los dos documentos de `Normatividad/` forman un mismo bloque: **las reglas del oficio**.

- **F93 (normas de reparación):** el sistema chino de normas con **GB/T 44510-2024** como certificado para
  ejercer, la inspección de guantes aislantes, el procedimiento de desenergización, las especificaciones de
  componentes de alta tensión, el flujo de mantenimiento (preinspección → diagnóstico → reparación →
  inspección final) y la cualificación profesional ([F93·s06]–[F93·s25]).
- **F100 (marco normativo de México):** NOM, NMX, ISO y reglamentos aplicables al diseño, fabricación,
  pruebas y mantenimiento, con fecha de corte 14-12-2026.
- **F101 (paquetes formativos):** cómo se reparte esa normativa por carrera —Sistemas Computacionales,
  Electromecánica e Industrial— como material de aula.

---

## 46 · Manual AITO M7: traducido, con guía de lectura y didácticas (F102–F105)

§33 describía el manual de diagramas (F68) como material **en chino y sin indexar**. En v2.19 esa deuda se
cierra en tres pasos:

1. **Renombrado**: las cinco secciones y los 279 PDF pasan a nombres en español (conservando el orden y las
   variantes 2WD/4WD/estándar/ADAS).
2. **Traducción (F103):** el texto de cada PDF se extrae con `pypdf` y se traduce a un **árbol paralelo
   `Texto traducido (ES)/`** con un `.md` por PDF —sin las URLs con token que traían los encabezados—; del
   **manual de reparación de 6 200 páginas** (F102) se traduce el índice general y los títulos de capítulo.
3. **Didácticas (F105):** `M01` (guía de lectura: símbolos → conector → circuito → diagnóstico) y `M02`
   (contenido y casos: los seis buses CAN y dos LIN, la cadena de alta tensión BMS/PDU/GCU/motor/HVIL, las
   cinco cajas de fusibles y los puntos de masa).

Con esto el manual pasa de ser una carpeta opaca a una **fuente consultable en español**, y es la primera vez
que el simulador tiene a mano los diagramas reales de un vehículo de producción.

---

## Anexo A · Cifras clave para consulta rápida

| Tema | Cifra | Fuente |
|---|---|---|
| Eficiencia motor eléctrico / combustión | 90–95 % / 30–35 % | [F30·s10] |
| Pérdida de energía al frenar en ciudad | 44 % (1 287 / 2 947 kJ) | [F30·s29] |
| Ganancia de autonomía por regeneración | +10 a 30 % en ciudad | [F30·s19] |
| Autonomía del ejercicio 4b | 232 km (50 kWh, 1 700 kg, 60 km/h) | [F30·s25] |
| Autonomía del ejercicio 9b | 208 km (30 kWh, 1 500 kg, 60 km/h) | [F31·s34] |
| Pack del ejercicio 9b | 95S2P, 190 celdas, 351,5 V, 50 Ah | [F31·s34] |
| Densidad litio / plomo | 150–250 / 30–40 Wh/kg | [F31·s16] |
| Tensión de celda litio / plomo / NiMH | 3,7 / 2,0 / 1,2 V | [F31·s14] |
| Ensayos de seguridad de batería | 12 en 4 categorías | [F31·s11] |
| Trama de los escaneos de los libros | 8,8 px (medido en `CHINO 3` p. 7; rango 3,4–11,3) | [F69·§35.1] |
| Umbral del gate de figuras (perfil foto) | nitidez ≥ 25 · contraste ≥ 45 · puros ≤ 70 % · escala ≤ 3× | [F70·§35.3] |
| Muestra de `CHINO 3` | 12 imágenes: 8 aprobadas · 1 excepción · 2 pendientes · 1 tabla VNE | [F69·§35.4] |
| Eficiencia de pila PEM | 40–60 % | [F31·s53] |
| Presión de tanque de H₂ | 35 MPa (China) / 70 MPa (fuera) | [F31·s58] |
| Ganancia de espacio de Blade | 40 → 60 % (+50 %) | [F31·s64] |
| Autonomía eléctrica EREV / total | ≈200 / ≈1 000 km | [F30·s43] |
| Ventas NEV China 2023 | 9,5 M; 35,7 % penetración | [F1·s36] |
| Ventas electrificadas México 2025 | 147 000; 9,4 %; HEV 76,5 % | [F1·s39] |
| Ventas electrificadas México 1S-2026 | 95 000; 12,6 % | [F1·s39] |
| BYD NEV 2025 | >4,6 M | [F3·s05] |
| Tesla 2025 | ≈1,655 M | [F3·s02] |
| Geely 2025 | 1 687 767 NEV; 56 % | [F3·s20] |
| Precio Seagull / MINIEV / Xingyuan | 69 800 / 28 800–50 000 / 65 800 CNY | [F3·s06] [F3·s17] [F3·s21] |
| Costo por km BEV China | 0,05–0,1 CNY (casa) | [F1·n07] |
| IGBT | 300–2 000 CNY; 1200–1700 V | [F2·n19] |
| NOM-194 | 400–3 857 kg | [F20·p01] |
| Umbral LGMSV | 25 km/h y 35 kg | [F19·p21] |
| Vigencia de especialidad | 25–35 créditos; 1–3 años (manual) / 2–3 (procedimiento) | [F21·p14] [F22·p03] |
| Funciones del BMS | 10 | [F35·s06] |
| Métodos de medición de tensión | 4 (ADC por celda, modo común, diferencial, AFE) | [F35·s13] |
| Shunt de ejemplo | 0,1 mΩ × 100 A = 10 mV; P = 1 W | [F35·s19] |
| Termistor NTC | 5 V, 1 kΩ; 25 °C → 2,50 V; 800 Ω → 2,22 V | [F35·s22] |
| BMS del Prius | 14 puntos de tensión; 3 sensores de T; 1 de corriente | [F35·s25] |
| Versión didáctica del BMS | 45 → 59 diapositivas; 4 bloques; 59 notas | [F36·s01] |
| Energía para igualar 20 mV | 50 Ah × 0,020 V = 1 Wh por celda | [F36·s42] |
| Coulomb counting | 100 Ah, 20 A, 0,5 h → 10 Ah → 10 % de SOC | [F36·s53] |

| Umbral de seguridad eléctrica | 36 V CA / 60 V CC (50 V CA · 120 V CC como límite de norma) | [F38·s10] [F41·s25] |
| Corriente letal | 30-50 mA (fibrilación) | [F38·s10] |
| Aislamiento mínimo del sistema de AT | 100 Ω/V | [F38·s15] |
| Margen de guantes aislantes | 1,5× → 400 V pide ≥1000 V; 800 V pide ≥1500 V | [F41·s36] |
| Espera tras el corte de AT | 5-10 min (descarga de condensadores) | [F41·s47] |
| Plataformas de voltaje | 400 V: 230-450 V · 800 V: 550-930 V | [F38·s03] |
| Regla de balanceo | nº de resistencias = nº de grupos en serie (S) | [F40·s01] |
| Casos de balanceo | Wuling 26S1P → 26 R · Audi e-tron 36×(3S4P) → 108 R | [F40·s01] [F40·s02] |
| Balanceo pasivo | 50-200 mA; 0 % de eficiencia; horas | [F41·s11] |
| Balanceo activo | 1-10 A; 80-90 % de eficiencia; minutos | [F41·s12] |
| C-rate | I ÷ Cn; propiedad intensiva de la celda | [F31·s18] [F31·s22] |
| Ventana útil de SOC | 10-90 % | [F31·s25] |
| Autodescarga Li-ion / plomo / NiMH | 1-3 % / 3 % (hasta 20) / 20-30 % al mes | §Anexo D.10 |
| Caso E-Prix | 4 plataformas × 4 químicas = 16 combinaciones | [F42·§21] |
| Ledger de energía del E-Prix | margen de auditoría ±2 % | [F42·§21] |
| Suite de validación del Battery Lab | 7 casos (V1-V7) | [F42·§21] |
| Velocidad máxima CAN / alcance | 1 Mbps / hasta 10 km | [F51·s11] |
| Niveles CAN | dominante 3,5 V–1,5 V; recesivo 2,5 V–2,5 V; reposo 2,5 V | [F51·s12] |
| Terminación del bus | 2 × 120 Ω ≈ 60 Ω medidos | [F51·s33] |
| Campos de la trama CAN | 7 (SOF, arbitraje, control, datos, CRC, ACK, EOF); CRC 15 + delimitador; ACK 2; EOF 7 | [F51·s21]–[F51·s31] |
| DLC | 4 bits; solo 0–8 bytes | [F51·s27] |
| ID de la matriz VCU-MCU | 0xC07F0A7 (MCU0) / 0xC07F1A7 (MCU1) | [F52·Sheet1] |
| Trama VCU_MCU | 20 ms; 8 bytes; 12 señales; J1939-21 | [F52·Sheet1] |
| Par solicitado | −3200…3353,5 Nm; ×0,1; offset −3200; SNA 0xFFFF | [F52·f1] |
| Velocidad solicitada | −32000…33535 rpm; ×1; offset −32000 | [F52·f3] |
| Modo de operación | 8 bits; 6 funciones + 2 reservados | [F52·f5] |
| Vida de la VCU | 4 bits; conteo 0–15 | [F52·f25] |
| IDR de 0xEAF96F5C | 0x57 / 0xDA / 0xDE / 0xB8 | [F53·T2] |
| Experimento VCU/MCU | 0x5EE / 0x6FF; 50 ms; 500 kb/s; 1000 envíos; estándar | [F51·s36] |
| Temperatura del MCU | −13 °C → código 170 (×0,1; offset −30) | [F51·s36] |
| Arnés de un sedán | ≈4 % de la masa; 300 conectores; 2000 pines; >1,6 km | [F51·s08] |
| CANTest | V2.33 (instalador) / 2.34 (Acerca de); 2004–2016 | [F54·m.1] [F54·m.6.9] |
| Banco de evaluación de conceptos (`eval/`) | 60 conceptos · 50 `mc` + 10 `case` (240 opciones `why`) · 10 dinámicas · 100 % servidor | [F64·§30] [F65·§31] |
| Base de datos MariaDB (`simulador`) | MariaDB 12.3.4 (`InnoDB`) · 87 tablas · 5 vistas · 304 índices · 146 FK · 39 `CHECK` · sin BD `test` | [F64·§30] [F65·§31] |
| Seguridad en producción (`didaktikos.com.mx`) | UFW (22/80/443) · Fail2ban (3 jails) · CSP `script-src 'self'` · 16/16 API + 18/18 E2E | [F65·§31] |
| Ingeniería inversa CANTest / `SimuCANBus` | 28 PE + 14 descompilados (1 194 reg. REA, 26,97 MB) · 5 codecs Web Serial · 21 códigos SJA1000 · Vitest 11/11 | [F66·§21.8] [F66·§27.8.1] |

| Eficiencia del eje de tracción integrado | > 95 % (conjunto motor-reductor-diferencial) | [F67·s06] |
| Integración del eje | «3 en 1» (motor + inversor + reductor) → «varios en uno» | [F67·s18] |
| Manual del AITO M7 | 278 PDF · 5 secciones · 129,9 MB | [F68] |
| Circuitos de sistema del M7 | 129 (BMS, PDU, GCU, motor, HVIL, AT, CAN) | [F68] |
| Buses CAN del M7 | 6 + 2 LIN (BD, CH, EV1, EV2, INFO, T-BOX/ADS) | [F68] |
| Cajas de fusibles del M7 | 5 (vano, maletero, cabina, distribución y batería) | [F68] |
| Imágenes caracterizadas | 908 JPG (130,6 MB) | [F42·§34] |
| Biblioteca en chino | 4 tomos · 136,9 MB | [F42·§34] |
| Umbral de alta tensión | CC > 60 V · CA > 38 V | [F75·s06] |
| Los dos equipos del vehículo | AT 300–800 V+ · BT 12 V (48 V en algunos modelos) | [F78·s03] |
| Recuperación de energía en frenado | hasta 30 % | [F72·s30] |
| Mejora de autonomía combinada | 15–20 % | [F72·s30] |
| Tiempo de respuesta de la VCU | 50 ms | [F72·s30] |
| Velocidad en modo de emergencia (*limp home*) | 20–50 km/h | [F72·s30] |
| Código de control por vehículo | más de 200 millones de líneas | [F72·s30] |
| Seguridad funcional de la VCU | ISO 26262 · ASIL-D | [F72·s29] |
| Irrupción sin precarga | varios miles de amperios | [F74·s14] |
| Fin de la precarga | V3 al 90–95 % del voltaje de batería | [F74·s15] |
| Fusibles de alta tensión | 500–1 000 V · ruptura > 20 kA | [F75·s17] |
| Modo EV: umbral de SOC | > 20–25 % | [F73·s13] |
| OBC: potencia, eficiencia y PF | 3,3 / 6,6 / 11 kW · 94–96 % · PF > 0,95 | [F76·s12] |
| Tensión de batería vista por el OBC | 280 V (SOC bajo) → 420 V (llena) | [F76·s16] |
| Carga lenta vs rápida (batería de 60 kWh) | 7 kW: 8–10 h · 120 kW: 30 min → 80 % | [F77·s05] |
| Normas chinas de carga de CC | GB/T 20234.3 · GB/T 27930 · GB/T 18487 | [F77·s18] |
| Toma de CC GB/T | 9 pines: DC+, DC−, PE y señales CC1/CC2 | [F77·s19] |
| Convertidor CC/CC | eficiencia > 95 % · salida 13,5–14,5 V | [F78·s06] |
| Corpus de imágenes de las diapositivas | 1 042 archivos · 974 únicas · 3 312 ocurrencias · 365,5 MB | §34.5 |
| Imágenes caracterizadas con visión | 224 de 824 (confianza A) | §34.5 |
| Imágenes candidatas para didácticas | 96 | §34.5 |
| Repetidas entre decks | 20 grupos con su mejor copia | §34.5 |
| Corpus visual tras la tanda de diagnóstico | 1 042 archivos · 974 únicas · 3 312 ocurrencias · 365,5 MB | §34.5 |
| Decks del temario | **40** (00–39) | Anexo E |
| Didácticas publicadas | **34** (26 + 8 con láminas de imagen) | §40.5 |
| Banco de evaluación v2 | **257 reactivos** · 50 módulos · 50 conceptos | §38 |
| Camión de volteo 25 t | LFP 380 kWh · consumo ≈1,78 kWh/km en mina · pendiente ≥ 30 % | [F94·s09]–[F94·s11] |
| Chasis X-by-Wire: mercado | 46 600 → 117 100 M en cinco años | [F95·s11] |
| FSAE China 2026 | FSCC/FSEC/FSAC · cilindrada ≤ 710 cc · sanción −20 puntos | [F97·s03] [F97·s12] [F97·s13] |
| Norma china de reparación | GB/T 44510-2024 | [F93·s07] |
| Plantas VE en México | Kia EV3 (2026) · Jeep Recon (Toluca) · BMW/VinFast/Olinia 2027 | [F98] |
| Manual AITO M7 | 279 PDF · 5 secciones · 6 buses CAN + 2 LIN · 5 cajas de fusibles | [F103] |
| Manual de reparación M7 | 6 200 páginas | [F102] |
| Corpus etiquetado | 1 098 imágenes · 90 etiquetas · 24 temáticas | §34.6 |
| Banco de preguntas | **217 reactivos** · 123 con imagen (57 %) · 42 módulos · 42 conceptos · 12 dinámicas | §38 |
| Cobertura del banco | 4 o más reactivos por deck en los 40 decks (00–39) | §38.2 |
| Opciones por reactivo | 10 opciones · 3 correctas · azar 1/120 | §38.3 |
| Tipos de reactivo | 5: múltiple, negativa, relacionar, hotspot y ramificación | §38.5 |
| Cartera didáctica | 40 de 40 decks con `.pptx` + `.pdf` (F89) | Anexo E |
| Piloto psicométrico | 5 formas (A–E) · 20 anclas · 217 reactivos cubiertos | Piloto_psicometrico.md |
| Imágenes del banco | 95 archivos · 12,2 MB · deduplicadas por sha1 | §38.4 |
| Pares gemelos | 31 (misma situación, respuesta invertida) | §38.3 |
| Equipos de taller | 4 categorías: comunes, combustión, electrificados y resumen (F80) | [F80] |
## Anexo B · Glosario esencial

| Término | Significado |
|---|---|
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
## Anexo C · Correspondencia con el sistema de grafos

| Este documento | Grafo | Tema |
|---|---|---|
| §4 | G01 | Taxonomía |
| §5 | G02, G03 | Tres eléctricos y electrónica |
| §6 | G02, G14 | Batería |
| §6.17 | G14 (J) | BMS: funciones, medición, ecualización y SOC |
| §17 | G14 (J) | Patrón didáctico y versiones 12-14b / 5-8b |
| §18 | G14 (K) | Alta tensión: plataformas, protecciones, PPE y corte (F38, F41) |
| §19 | G05, G14 | Baja velocidad: LSEV y oportunidad normativa (F39) |
| §20 | G14 (K) | Balanceo: regla N=S, pasivo/activo, AFE y fallas (F40, F41) |
| §21 | G14 (**K**) | Plataforma Didaktikos, E-Prix, Battery Lab, SimuCANBus, REA e ingeniería inversa (F42, F66) |
| §22 | G14 (**K**) | LFDA y licencia híbrida GPL v3 + HEUL v1.0 (F42) |
| §23 | G14 (**K**) | Árbol FHS y mapa de sitio (F42) |
| §24 | G14 (L) | Motor de tracción: historia, tipos, tendencias, refrigeración y matching (F43, F49, F46) |
| §25 | G14 (L) | Enfriamiento, inspección y mantenimiento de la batería (F44, F47) |
| §26 | G14 (L) | Desmontaje y montaje del pack y seguridad (F45, F48) |
| §27 | G14 (**M**) | Bus CAN: origen, trama, IDR, matriz VCU-MCU, CANTest e ingeniería inversa (F51–F54, F66) |
| §28 | G14 (L) | Los cuatro motores: CC escobillas, BLDC, asíncrono y PMSM (F55–F58) |
| §29 | G14 (L) | Pruebas y mantenimiento del tren motriz: aislamiento, controlador, mecánica y reductor (F59–F62) |
| §30 | G14 (K) | Arquitectura de base de datos relacional MariaDB (`simulador`), Wiki y Evaluación (F64) |
| §31 | G14 (K) | Despliegue productivo, endurecimiento de seguridad (SO/Nginx/API/MariaDB), `SimuCANBus` y evaluación 100 % en servidor (F65) |
| §32 | G14 (L) | Eje de tracción eléctrico integrado: e-axle, integración 3 en 1, NVH y tendencias (F67) |
| §33 | G14 (N) | Manual de diagramas eléctricos del AITO M7: conectores, fusibles, circuitos y masas (F68) |
| §34 | G14 (N, N3) | Biblioteca, prompts, imágenes caracterizadas, corpus visual v2 y manual propio (F42·§34) |
| §36 | G14 (O) | Estructuras y puntos de falla del sistema de tracción (F71) |
| §37 | G14 (O) | VCU, gestión de energía, PDU, seguridad de AT, OBC, carga rápida y CC/CC (F72–F79) |
| §39 | G14 (Q) | Equipamiento de taller, método de diagnóstico y lectura de diagramas (F80, F82, F83) |
| §40 | G14 (Q) | Fallas por sistema: batería, BMS, motor/controlador y distribución y carga (F81, F84–F88) |
| §38 | G14 (O) | Banco de preguntas: cobertura, polaridad, imágenes, dinámicas y validación |
| §41 | G14 (Q) | Base de fallas, AMEF y árboles de diagnóstico (F90) |
| §42 | G14 (R) | Arquitecturas híbridas: PHEV y EREV (F91–F92) |
| §43 | G14 (R) | Chasis inteligente: X-by-Wire, frenado y FSAE (F95–F97) |
| §44 | G14 (R) | Industria: camión de volteo 25 t y plantas en México (F94, F98) |
| §45 | G14 (R) | Normativa, seguridad y cualificación (F93, F100–F101) |
| §46 | G14 (R) | Manual AITO M7 traducido: guía y didácticas (F102–F105) |
| §8 | G05, G06 | Mercado y producto |
| §9 | G07, G12 | Política y normatividad |
| §10 | G11, G13 | Formación y propuesta ISIC |
| §11-§13 | G10, G14 | Integración y frontera |
| §14 | G08, G09 | México, capacidades y activos |
| Anexo D | G14 (C, K) | Motor de simulación, parámetros y casos de validación |

**Estado del grafo hermano:** G14 v2.44, **596 nodos / 836 aristas**, 28 clústeres y 15 vistas
Mermaid. Cualquier cambio en las tablas de este documento debe reflejarse allí y viceversa; los conteos
se recalculan, no se copian.

> **Cómo citar este documento:** «Conocimiento acumulado del Seminario de Electromovilidad ITZ 2026,
> v2.44, 02-01-2027», con la cita de la fuente original que corresponda. No sustituye a la fuente ni a
> la verificación primaria.

---

## Anexo D · Motor de simulación y parámetros de batería

Este anexo reúne lo necesario para construir y auditar el simulador de diseño de batería: el modelo, las
leyes de degradación, la base de materiales, los catálogos de celdas y cargas, la inyección de fallas y
los siete casos de validación.

### D.1 Modelo electrotérmico de seis estados

1. **Corriente impuesta:** $I(t) = P_{bat} / \max(V_t, 1{,}0)$
2. **Tensión terminal:** $V_t = V_{oc}(SOC) - I \cdot R_{int}$
3. **Estado de carga:** $SOC(t+dt) = SOC(t) - \dfrac{I \cdot dt}{3600 \cdot C_n}$
4. **Calor Joule:** $Q = I^2 \cdot R_{int} \cdot dt$ — al duplicar el C-rate, el calor se cuadruplica
5. **Temperatura:** $\dfrac{dT}{dt} = \dfrac{I^2 R_{int} - h(v)(T - T_{amb})}{C_{th}}$ con $h(v) = h_0 + h_1 v$
6. **Peukert:** $C_{disp} \approx C_n \left(\dfrac{I_{nom}}{I}\right)^{k-1}$ con $k \approx 1{,}25$ (plomo), $1{,}15$ (NiMH) y $1{,}00$ (litio)

### D.2 Leyes de degradación

| Ley | Expresión | Lectura |
|---|---|---|
| Ciclos vs profundidad | $N(DOD) = N_{100} \cdot (1/DOD)^{1{,}322}$ | 400 ciclos al 100 % ≈ 1 000 al 50 % |
| Calendario (Arrhenius) | $\Delta SOH = k_T \cdot 2^{(T-25)/10} \cdot dt$ | la pérdida se duplica cada +10 °C |
| Resistencia por envejecimiento | $R_{int}(SOH) = R_{int,0}[1 + 0{,}8(1-SOH)]$ | más resistencia, más calor |
| Autodescarga térmica | $k_T = 2^{(T-25)/10}$ sobre la tasa mensual | corrige el reposo |

### D.3 Límites operativos y derating

| Condición | Efecto |
|---|---|
| $T \le 45\,^{\circ}\text{C}$ | 100 % de potencia nominal |
| $45 < T \le 55\,^{\circ}\text{C}$ | caída lineal hasta el 30 % |
| $55 < T < 60\,^{\circ}\text{C}$ | caída lineal al 0 % |
| $T \ge 60\,^{\circ}\text{C}$ | corte por protección (DNF) |
| $T \le 0\,^{\circ}\text{C}$ | carga limitada a $\le 0{,}3C$ (*lithium plating*) |
| $SOC > 0{,}80$ | regeneración cancelada |
| $SOC \in [0{,}70; 0{,}80]$ | regeneración modulada |
| $SOC < 0{,}70$ | regeneración libre |
| $v < 5\ \text{km/h}$ | regeneración nula; frena el hidráulico |

### D.4 Diccionario de parámetros

| Parámetro | Unidad | Rango típico | Default |
|---|---|---|---|
| Energía objetivo | kWh | 1-600 | 40 |
| Voltaje de bus | V | 48 / 96 / 144 / 300-400 / 800 | 400 |
| Potencia pico / continua | kW | 5-400 / 3-250 | 100 / 50 |
| C-rate descarga continua / pico | 1/h | 0,2-5 / 0,5-20 | 1 / 3 |
| C-rate de carga máxima | 1/h | 0,05-3 | 0,5 |
| SOC inicial / mínimo / máximo | % | 5-100 / 0-20 / 80-100 | 90 / 10 / 90 |
| Temperatura ambiente | °C | −30 a 50 | 25 |
| Refrigeración | — | ninguna / aire / líquido | líquido |
| Resistencia interna de celda | mΩ | 0,25-150 según química y formato | según tabla |
| Capacidad térmica $C_{th}$ | J/K | $m_{pack} \cdot 900$ | 360 kJ/K (400 kg) |
| Conductancia $UA$ | W/K | 20-60 aire · 80-300 líquido | 120 |
| Precio de pack | $/kWh | 81 (LFP) · 108 (medio) · 128 (NCM) | 108 |

**Derivados:** $N_s = \lceil V_{pack}/V_{celda} \rceil$ · $N_p = \lceil C_{objetivo}/C_{celda} \rceil$ ·
$E = N_s N_p V_{celda} C_{celda}$ · $R_{int} = N_s R_{celda}/N_p$ · $m_{pack} \approx 1{,}20\, m_{celdas}$.

### D.5 Base de materiales

| Química | $V_{nom}$ | Wh/kg | Wh/L | W/kg | Ciclos | Autodescarga | $\eta$ | Carga máx | Descarga cont./pico | $k$ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| Plomo-ácido | 2,0 | 30-40 | 60-80 | 150-250 | 300-500 | 4-6 %/mes | 80-85 % | 0,1-0,2C | 1C / 5-10C | 1,30 |
| Plomo AGM/VRLA | 2,0 | 35-45 | 80-110 | 200-300 | 400-600 | 3-5 %/mes | 85-90 % | 0,1-0,3C | 1-3C / 5-10C | 1,25 |
| Ni-Cd | 1,2 | 40-60 | 80-120 | 150-300 | 1 000-2 000 | 15-20 %/mes | 80 % | 0,1-0,3C | 1-5C / 10C | 1,10 |
| NiMH | 1,2 | 70-95 | 140-200 | 200-400 | 500-1 000 | 20-30 %/mes | 85 % | 0,3-1C | 3-10C | 1,15 |
| LFP | 3,2 | 100-180 | 250-350 | 200-500 | 2 000-6 000 | 1-3 %/mes | 95-98 % | 0,5-1C | 1-3C / 5C | 1,02 |
| LMO | 3,7 | 100-150 | 200-280 | 300-600 | 500-1 000 | 3 %/mes | 95 % | 0,5-1C | 2-10C | 1,03 |
| NCM / NCA | 3,6-3,7 | 150-250 | 300-700 | 300-1 000 | 1 000-2 500 | 2-5 %/mes | 95 % | 0,5-1C | 2-5C / 10C | 1,03 |
| LTO | 2,3-2,4 | 60-90 | 120-200 | 1 000-4 000 | 10 000-20 000 | 2-3 %/mes | 98 % | 5-10C | 10-30C | 1,01 |
| Supercondensador | 2,7 | 5-10 | 10-20 | 5 000-10 000 | 500 000+ | 1-2 %/mes | 95-98 % | 100C+ | 100C+ | 1,00 |

> **Corrección de unidades.** El material original chino daba la energía específica del supercondensador
> en «kWh/kg»; es físicamente imposible. Aquí se expresa en **Wh/kg** (1-10).

### D.6 Catálogo de celdas

| Formato | Medidas | $V_{nom}$ | Capacidad | Masa | $R_{int}$ | Energía |
|---|---|---|---:|---:|---:|---:|
| 18650 | ⌀18 × 65 mm | 3,6-3,7 V | 2,5-3,5 Ah | 45-48 g | 25-40 mΩ | 9-13 Wh |
| 21700 | ⌀21 × 70 mm | 3,6-3,7 V | 4,0-5,0 Ah | 65-70 g | 4-25 mΩ | 14-18,5 Wh |
| 26650 | ⌀26 × 65 mm | 3,6-3,7 V | 4,5-5,5 Ah | 85-95 g | 15-25 mΩ | 17-20 Wh |
| 32650 | ⌀32 × 65 mm | 3,6-3,7 V | 6,0-6,5 Ah | 135-145 g | 10-20 mΩ | 22-24 Wh |
| Prismática LFP 100 Ah | ≈175 × 130 × 50 mm | 3,2 V | 100 Ah | ≈2,0 kg | 0,4-0,7 mΩ | 320 Wh |
| Prismática LFP 280 Ah | 205 × 174 × 72 mm | 3,2 V | 280 Ah | 5,25-5,30 kg | ≤0,25 mΩ | 896 Wh |
| Pouch NMC | variable | 3,6-3,7 V | 20-60 Ah | según diseño | 0,5-1,5 mΩ | — |

**Lectura del código:** `18650` = 18 mm de diámetro × 65 mm de largo y `0` = cilíndrica. **No indica la
química**: un 21700 puede ser LFP o NCM.

### D.7 Catálogo de cargas

| Carga de alta tensión | Potencia | Ciclo de servicio |
|---|---|---|
| Aire acondicionado eléctrico | 3-6 kW | 40-80 % en verano |
| Calefacción PTC | 3-6 kW | 30-70 % en invierno |
| Bomba de calor | 1,5-3 kW eléctricos (COP 2,8-3,5) | 30-70 % |
| DC/DC (400 V → 12 V) | 1-3 kW (5 kW comercial) | según carga de 12 V |
| Bomba de refrigeración de batería | 50-200 W | 20-60 % |
| Dirección eléctrica (EPS) | 300-800 W pico · 50-150 W medio | 20-40 % |

| Carga de 12 V | Potencia | Corriente | Ciclo |
|---|---|---|---|
| Radio / sonido | 15-30 W medio · 100-200 W pico | 1-2,5 A | 50 % |
| GPS / telemetría | 2-10 W | 0,2-0,8 A | continuo con contacto |
| Bluetooth / manos libres | 0,1-1 W | 10-80 mA | continuo |
| Pantalla / head unit | 10-30 W | 1-2,5 A | continuo |
| Faros LED / halógenos | 10-25 W / 55 W por lado | 0,8-2 A / 4,5 A | 30-60 % |
| Limpiaparabrisas | 100-200 W | 8-16 A | 10 % |
| Cámaras / ADAS | 10-30 W | 1-2,5 A | continuo |
| Alarma e inmovilizador (parásita) | 0,3-0,7 W | 20-50 mA | 24 h |

**Autonomía con cargas:** `consumo (Wh/km) = consumo_base + Σ(P_carga · ciclo) / v_media`. Una carga
parásita de 50 mA consume **1,2 Ah al día**: 36 Ah en un mes, más de la mitad de una batería de 60 Ah.

### D.8 Inyección de fallas en cuatro niveles

| Nivel | Falla | Efecto en el modelo |
|---|---|---|
| Celda | $R_{celda} \times 5$-$20$ | punto caliente: 225 W frente a 22,5 W en celdas sanas (V6) |
| Celda | capacidad $\times 0{,}7$-$0{,}9$ | desequilibrio progresivo |
| Celda | autodescarga $\times 20$ | se vacía en días |
| Celda | cortocircuito / circuito abierto | $V_{celda} = 0$ o $R_{celda} = \infty$ |
| Celda | disparo térmico | $Q \times 100$ y propagación con retardo |
| Módulo | celda abierta o en corto | el pack pierde ≈ 3,2 V por módulo |
| Módulo | sensor NTC ciego | se pierde la detección térmica |
| Pack | contactor o MSD abierto / fusible | $I = 0$; no arranca |
| Pack | fuga de refrigerante | $UA \times 0{,}2$; sube la temperatura |
| Pack | falla de aislamiento | alarma y corte por norma |
| Sistema | pérdida de CAN | modo seguro, sin datos al VCU |
| Sistema | DC/DC caído | muere la red de 12 V y se abren los contactores |
| Sistema | deriva del shunt | SOC mal calculado, error creciente |
| Sistema | límite de firmware | $P_{max} \times 0{,}5$ (derate) |

### D.9 Los siete casos de validación

| Caso | Qué verifica | Resultado esperado |
|---|---|---|
| V1 · BEV urbano 40 kWh | configuración | 125S1P → 400 V, 100 Ah, 300 kg de pack, 133 Wh/kg, 80 kW a 2C |
| V2 · Regímenes | calor y tensión | 0,5C/1C/2C → 394/388/376 V y +9/+18/+36 K |
| V3 · Auxiliares | autonomía | 400 → 353 km con A/C (−12 %) → 305 km con PTC (−24 %) |
| V4 · Arranque en frío | $R_{int}(T)$ | 5 → 7,5 → 9,5 mΩ y 10,5 → 9,75 → 9,15 V con 300 A |
| V5 · Autodescarga | reposo | LFP 12 % a 6 meses (25 °C) y 24 % a 35 °C; plomo 60 % en 30 días con 50 mA |
| V6 · Celda con $R \times 10$ | falla térmica | 225 W en la celda fallada frente a 22,5 W; invisible en el voltaje del pack |
| V7 · Frenada | regeneración | 142 kJ ≈ 0,039 kWh en ≈ 3 s a 0,8C (48 kW) |

### D.10 Autodescarga y corrección térmica

| Química | Tasa base a 25 °C | Corrección |
|---|---|---|
| Li-ion (LFP, NMC, LTO) | 1-5 %/mes | $\times 2$ cada +10 °C |
| Plomo-ácido | 3-5 %/mes (hasta 10-20 en servicio) | $\times 2$ cada +10 °C |
| NiMH | 20-30 %/mes | $\times 2$ cada +10 °C |
| Ni-Cd | 15-20 %/mes | $\times 2$ cada +10 °C |

`self_discharge_diario = (tasa_mensual / 30) · 2^{(T-25)/10}`

**Ejemplo:** LFP al 2 %/mes a 45 °C → $2 \times 2^2 = 8$ %/mes.

---

## Anexo E · Renumeración 00–47 (diciembre 2026)

Las dos carpetas del seminario se renumeraron para que el orden de los archivos sea el orden del temario.
Las citas de este documento usan los **IDs F** (estables); esta tabla traduce de número viejo a número nuevo
y dice qué didáctica corresponde a cada tema. Ejecutado con `_work/renombrado_v3.py` (28 movimientos de
originales y 27 de didácticas, en dos fases).

| NN | Título del original | Antes | Didáctica |
|---|---|---|---|
| 00 | Perfil profesional - Liu Xinlei | 00 | sí |
| 01 | Conceptos básicos y desarrollo industrial | 01 | sí |
| 02 | Fundamentos de electricidad y electrónica | 02 | sí |
| 03 | Modelos de NEV | 03 | sí |
| 04 | Vehículos eléctricos de baja velocidad | **14** | sí |
| 05 | Estructura y funcionamiento del vehículo completo | 04 | 05 |
| 06 | Sistema de alta tensión y operación segura | 05 | 06-07 (fusión) |
| 07 | Balanceo de celdas | 06 | 07 (y 06-07, fusión) |
| 08 | Batería de potencia | 07 | 08 |
| 09 | Sistema de gestión de batería (BMS) | 08 | 09 |
| 10 | Enfriamiento y mantenimiento de la batería | 09 | 10 |
| 11 | Desmontaje y montaje del paquete de batería | 10 | 11 |
| 12 | VCU - funciones y estrategias de control | **nuevo** | 12 |
| 13 | Gestión de la energía y modos de funcionamiento | **nuevo** | 13 |
| 14 | PDU - estructura y circuito de alta tensión | **nuevo** | 14 |
| 15 | Seguridad del sistema de alta tensión | **nuevo** | 15 |
| 16 | OBC y sistema de carga lenta | **nuevo** | 16 |
| 17 | Carga rápida de CC | **nuevo** | 17 |
| 18 | Convertidor CC-CC y red de 12 V | **nuevo** | 18 |
| 19 | Motor de tracción - tecnología y control | 11 | 19 |
| 20 | Motor de tracción - cableado y bus CAN | 12 | 20 (CAN BUS) |
| 21 | Motor de tracción - refrigeración | 13 | 21 |
| 22 | Motor de CC con escobillas | 15 | 22 |
| 23 | Motor de CC sin escobillas | 16 | 23 |
| 24 | Motor asíncrono de CA | 17 | 24 |
| 25 | Motor síncrono de imanes permanentes | 18 | 25 |
| 26 | Eje de tracción eléctrico integrado | **nuevo** | 26 |
| 27 | Estructuras y fallas del sistema de tracción | **nuevo** | 27 |
| 28 | Prueba del aislamiento de devanados | 19 | 28 |
| 29 | Pruebas de circuitos del controlador | 20 | 29 |
| 30 | Desmontaje y montaje de componentes mecánicos | 21 | 30 |
| 31 | Reductor y diferencial | 22 | 31 |
| 32 | Aire acondicionado con bomba de calor y PTC | **nuevo (v2.14)** | 32 |
| 33 | Equipos e instrumentos para talleres | **nuevo (v2.12)** | 33 |
| 34 | Enfoque de diagnóstico y equipos de diagnóstico | **nuevo (v2.14)** | 34 |
| 35 | Lectura de diagramas eléctricos y circuitos | **nuevo (v2.14)** | 35 |
| 36 | Fallas típicas del sistema de baterías | **nuevo (v2.14)** | 36 |
| 37 | Fallas de comunicación del BMS y fallas de batería | **nuevo (v2.14)** | 37 |
| 38 | Fallas del motor de tracción y su controlador | **nuevo (v2.14)** | 38 |
| 39 | Fallas del sistema de distribución y carga de alta tensión | **nuevo (v2.14)** | 39 |
| 40 | Sistema híbrido enchufable - estructura y modos de funcionamiento | **nuevo (v2.19)** | 40 |
| 41 | Vehículo eléctrico de autonomía extendida y extensor de autonomía | **nuevo (v2.19)** | 41 |
| 42 | Normas de reparación, mantenimiento y gestión de seguridad | **nuevo (v2.19)** | 42 |
| 43 | Camión de volteo eléctrico de 25 t - diseño | **nuevo (v2.19)** | 43 |
| 44 | Chasis X-by-Wire - estado del arte y tendencias | **nuevo (v2.19)** | 44 |
| 45 | Evolución del sistema de frenado del chasis | **nuevo (v2.19)** | 45 |
| 46 | Reglamento FSAE China 2026 | **nuevo (v2.19)** | 46 |
| 47 | Plantas de vehículos eléctricos en México | **nuevo (v2.19)** | 47 |

**Bloques del temario:** 00–03 contexto y fundamentos · 04–11 vehículo y batería · 12–18 gestión,
distribución y carga · 19–27 cadena de tracción · 28–31 pruebas y mantenimiento · 32–39 climatización,
diagnóstico, lectura de diagramas y fallas por sistema · **40–41 arquitecturas híbridas · 42–47 chasis,
industria, normativa y competición**.

**Cartera didáctica:** **53 decks** en `Diapositivas didácticas/` —cobertura **00–47** más las series
documental (**D01–D03**) y del manual (**M01–M02**)—, cada uno con `.pptx` y `.pdf`, notas en el 100 % de las
láminas y auditoría con `_work/audit_didacticas.py`.
La carpeta `Diapositivas chinas/` quedó con **48 originales** (00–47) y dos carpetas ajenas al temario:
`CAN BUS/` y `Manual AITO M7 2023 - diagrama eléctrico (ES)` (ya renombrada y traducida, §46).

**Histórico.** Los 7 decks `7电动汽车…`–`13电动汽车…` eran copias idénticas de los decks `7.`–`13.` (mismo
texto, mismas notas, mismas imágenes) y se movieron a `_work/_papelera_20261207/`.

---

## 47 · Actualización integral del Wiki Didaktikos v3 (20-12-2026)

- **Cobertura ampliada:** El wiki del portal (`Simulador/wiki/`) pasó de 12 artículos (`f01–f12`) a **29 artículos (`f01–f29`)**, `25 315` palabras y `869` citas verificables `[F#·s/n/p#]`, cubriendo los **48 decks (`00–47`)**, `§0–§46`, `Anexos A–E`, el escáner OBD-II/UDS (`escaner/`), la evaluación v2 (`257` reactivos) y la base AMEF (`114` fallas).
- **Imágenes curadas:** `wiki/tools/curate-wiki-images.py` filtró `.emf`/`.wmf`/iconos/plantillas/duplicados desde `indice_imagenes.csv` (`1 098` filas) y publicó **88 imágenes optimizadas** + **2 GIF existentes** (`90` archivos, `91` inserciones en `23` artículos, `0` huérfanos) en `Simulador/site/media/wiki/f##/` con `manifest.json` y lightbox accesible.
- **Animaciones didácticas (22 módulos · 100 % de cobertura temática):** Motor `wiki/animaciones/wiki-anim.js` + `wiki-anim.css` (100 % CSP `script-src 'self'` y `file://`, `IntersectionObserver`, `prefers-reduced-motion`, tokens `--ddk-*`) con **22 módulos interactivos** (`26` bloques `:::anim` en `25` artículos: los `24` módulos temáticos `f01–f10` y `f13–f26`, más `f28`): `flujo-energia-bev`, `precarga-pdu-at`, `balanceo-pasivo-activo`, `igbt-inversor-pwm`, `circuitos-enfriamiento-pack`, `bomba-calor-hvac`, `motor-pmsm-vs-asincrono`, `motor-bldc-conmutacion`, `reductor-diferencial-eaxle`, `bus-can-arbitraje`, `soc-fuga-termica-bms`, `carga-cccv-obc-dc`, `modos-phev-erev`, `chasis-xbywire-frenado`, `comparador-rutas-nev`, `estructura-celda-pack-blade`, `umbral-lsev-lgmsv`, `mercado-china-mexico`, `arbitraje-vcu-modos`, `prueba-aislamiento-devanados`, `arbol-diagnostico-amef` y `red-can-aito-m7`.
- **Infraestructura, migración 12 y verificación:** `notes_renderer.js` ampliado para `![alt](url "pie")` y `:::anim`; `site-i18n.js` sincronizado en `es`/`en`/`zh` (`347` claves); `BDD Design/12_migracion_wiki_v3.sql` (`209 KB`, versión editorial `3.1.0` transaccional e idempotente), `wiki/tools/sync-wiki-db.mjs` (`--emit-sql` / `--apply`) y `docs/nginx-wiki-media.conf.example` creados y empaquetados en `Prompts servidor/`; `node tools/verify-site.mjs` en verde sin problemas.

---

## 48 · Evaluación y arquitectura de ofuscación de cliente (25-12-2026)

- **Auditoría de `OFUSCACION_PLAN.md`:** La ofuscación del JS de cliente en Didaktikos es **realizable**, pero el plan original contenía errores críticos que habrían roto la evaluación en servidor (`eval/data/*` leído en `node:vm`), `tools/verify-site.mjs` (regex sobre `eval/eval.js` y `wiki-data.js`), los bundles IIFE de Vite 6 (`SimuCANBus` y `escaner` embeben React 19 + `lucide-react`), `smoke.eprix.test.mjs` (`assemblePack` no es público fuera de la IIFE de `eprix.bundle.js`) y las cabeceras SPDX (§22.4).
- **Bitácora técnica:** Ver [`LOG_ofuscacion_que_funciona_y_que_no.md`](LOG_ofuscacion_que_funciona_y_que_no.md) con matriz completa de prácticas seguras vs incompatibles (CSP `script-src 'self'`, `controlFlowFlattening: false`, `selfDefending: false`, `renameGlobals: false`, exclusión de datos/i18n/vendor/`api/`/`eval/data/`).
- **Paquete autocontenido para servidor:** Empaquetado en `Simulador/Prompts servidor/` (`PROMPT_ofuscacion_servidor.md`, `ofuscacion/ofuscacion.config.mjs`, `obfuscate-client.mjs`, `smoke-obfuscated.mjs`, `refs/` y `MANIFIESTO_OFUSCACION.sha256`) con lista blanca explícita (`32` archivos núcleo + `22` animaciones wiki opcionales). El borrador local `Simulador/OFUSCACION_PLAN.md` fue retirado tras consolidar su información.
---

## 49 · Consolidación integral de prompts, plataforma Didaktikos v2.6–v2.9 y gobernanza de 4 archivos (25-12-2026)

Se auditaron y consolidaron los **30 archivos** de `Prompts/` (`28` `.md` + `2` `.pdf`) y los **19 archivos raíz + 8 subcarpetas (`170` anexos)** de `Simulador/Prompts servidor/`. Todo el conocimiento operativo, arquitectónico, pedagógico y de negocio quedó cristalizado en los **4 archivos núcleo sincronizados** (`Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md`), en las reglas del repositorio (`Simulador/GEMINI.md` y `GEMINI.md`) y en las skills de desarrollo de Didaktikos.

### 49.1 Módulos y capacidades consolidadas en Didaktikos (`v2.6–v2.9`)

- **Base de datos relacional (`BDD Design/02..12`):** MariaDB `12.3.4` (`simulador`, `InnoDB`, `utf8mb4_unicode_ci`), **112 tablas únicas** cubriendo identidad/RBAC multi-universidad, cursos/wiki versionada, evaluaciones v1/v2, piloto psicométrico (`09_piloto_psicometrico.sql`), diagnóstico AMEF (`10_diagnostico.sql`, 12 tablas + 2 vistas), escáner OBD-II (`11_escaner_obd.sql`, 6 tablas), simulaciones, gamificación y planes/asientos institucionales.
- **Evaluación v2/v3 y Panel Profesor (`eval/`, `profesor/`, `unirse.html`):** Calificación **100 % en servidor** (`api/lib/eval-bank-v2.mjs`, bandera `eval_banco_v2`), `257` reactivos en 5 tipos (`multiple_choice`, `negative_choice` ~30 %, `matching_columns`, `image_hotspot`, `scenario_branching`), temporizador `30 s`, auto-registro docente multi-universidad, grupos con enlaces y **códigos QR locales** (`qrcode-svg.js`) donde cada alumno fija su propia contraseña inicial.
- **Piloto psicométrico y Sistema Experto AMEF (`eval/piloto.html`, `site/diag/`):** `5` formas balanceadas (`A–E`, `api/lib/piloto-routes.mjs`) y catálogo de `114` fallas AMEF (`fallas_y_soluciones.json`, `api/lib/diag-routes.mjs`) con árbol de decisión interactivo (`arbol.html`), fichas y editor con RBAC (`profesor_evaluador` / `admin_global`).
- **Escáner OBD-II/UDS + Osciloscopio 4CH + Analizador CAN (`escaner/dist/`):** Stack React 19 + TS 5.8 + Vite 6 IIFE sobre un estado único `SimState` determinista (sin `Math.random()`), tabla de acoplamiento falla→PIDs→DTC→MIL, ciclo de vida DTC real (Clear DTC sin reparar deja código permanente modo `0A`), Modo Examen opaco (`exam_4`/`exam_10`) y 10 prácticas de osciloscopio 4CH (incluyendo reflexión/*ringing* en terminación abierta de `120 Ω`).
- **Interfaz panorámica BEV v2 (`web/img/bev_v2/`, `web/css/bev_wiring_v2.css`):** Escena `16:9` (`1920×1080`) con `16` componentes isométricos RGBA sin fondo, `39` bornes, `22` conexiones eléctricas, coche translúcido X-Ray y modo guiado CSP-safe.
- **Tour interactivo Spotlight y auditoría trilingüe (`site/js/tour-engine.js`, `verify-site.mjs`):** Botón visible `[data-tour-launch]` por simulador con delegación única, recorte SVG 60 FPS, `220` claves `es`/`en`/`zh` en `tour-i18n.js`, persistencia en `user_preferences.extra_ui_settings_json` (y `localStorage` offline), y paridad `es === en === zh` verificada en `18` rutas HTML (`359` claves `site-i18n.js`, `0` problemas).
- **Ofuscación en producción Linux (`25-12-2026`):** Fuente clara intacta en `/var/www/simulador`, build aislado en `/opt/didaktikos-obf/`, publicación ofuscada activa en `/var/www/didaktikos-prod` (`32/32` scripts núcleo + bundles Vite `SimuCANBus`/`escaner` filtrados solo a `/src/` vía `didaktikosSrcObfuscatorPlugin` con banner SPDX y `0` `eval()`/`new Function()`). Scripts preservados en `Simulador/tools/ofuscacion/`.
- **Gobernanza de 4 archivos núcleo:** Queda establecida como regla obligatoria (`Simulador/GEMINI.md`) que **toda ejecución de prompt** actualice y sincronice los 4 archivos de `Conocimiento acumulado/`: `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md`.

### 49.2 Matriz de trazabilidad de prompts absorbidos (`49` fuentes → `100 %` cubiertas)

| Origen | Archivo | Destino principal | Estado |
|---|---|---|---|
| `Prompts/` | `Generador de base de datos.md` | `logica.md` §1–§3,§8 · `BDD Design/02..05` · `G14` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_actualizacion_diapositivas_imagenes_banco_v1.md` | `Conocimiento_acumulado.md` §40–§45 · `fallas_y_soluciones.md` `FS-023` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_actualizacion_imagenes_diapositivas_v1.md` | `Conocimiento_acumulado.md` §34 · `didaktikos-wiki-curacion` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_actualizacion_wiki_y_animaciones_v3.md` | `Conocimiento_acumulado.md` §47 · `logica.md` §7 · `didaktikos-wiki-*` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_actualizar_conocimiento_nuevas_diapositivas.md` | `Conocimiento_acumulado.md` §38–§40 · `fallas_y_soluciones.md` `FS-024` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_actualizar_conocimiento_nuevas_diapositivas_v2.md` | `Conocimiento_acumulado.md` §41–§45 · `fallas_y_soluciones.md` `FS-024` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_actualizar_conocimiento_nuevas_diapositivas_v3.md` | `Conocimiento_acumulado.md` §46 · `Anexo E` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_antigravity_banco_v2.md` | `logica.md` §4 · `fallas_y_soluciones.md` `FS-007,FS-008` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_antigravity_eval_v2_y_profesor.md` | `logica.md` §2–§4 · `BDD Design/08,09` · `G14` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_banco_preguntas_v3.md` | `logica.md` §4 · `banco_preguntas.json` (`257` ítems) | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_canbus_sim_mejorado.md` | `logica.md` §5 · `SimuCANBus/` · `G14` Clúster M | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_despliegue_migracion_12_wiki_v3.md` | `logica.md` §7 · `fallas_y_soluciones.md` `FS-002` · `ddktks-bdd-y-migraciones` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_diapositivas_didacticas_mejorado.md` | `Conocimiento_acumulado.md` §15–§20 · `.agents/skills/` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_EPrix_mejorado.md` | `logica.md` §5 · `fallas_y_soluciones.md` `FS-019,FS-020` · `web/eprix/` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_fallas_y_soluciones_AMEF.md` | `logica.md` §6 · `fallas_y_soluciones.json` (`114` fallas) | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_landing_simulador_mejorado.md` | `logica.md` §1,§8 · `index.html`, `hub.html`, `site-i18n.js` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_nueva_interfaz_cableado_bev_v2.md` | `logica.md` §5 · `web/img/bev_v2/`, `web/css/bev_wiring_v2.css` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_renombrado_diapositivas_mejorado.md` | `Conocimiento_acumulado.md` Anexo E | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_renombrado_diapositivas_v2.md` | `Conocimiento_acumulado.md` Anexo E | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_renombrado_diapositivas_v3.md` | `Conocimiento_acumulado.md` Anexo E | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_restauracion_imagenes_v3.md` | `fallas_y_soluciones.md` `FS-023` · `.agents/skills/` | `[CONSOLIDADO]` |
| `Prompts/` | `PROMPT_revision_vision_hotspots_fotos.md` | `fallas_y_soluciones.md` `FS-025` · `banco_preguntas.json` | `[CONSOLIDADO]` |
| `Prompts/` | `Prompt_Simulador_LAUNCH_CRP919_Expert.pdf` | `logica.md` §5 · `escaner/` (superado por spec v1) | `[SUPERADO]` |
| `Prompts/` | `PROMPT_Simulador_LAUNCH_CRP919_Expert_mejorado.md` | `logica.md` §5 · `fallas_y_soluciones.md` `FS-008,FS-019` · `escaner/` | `[IMPLEMENTADO]` |
| `Prompts/` | `prompt_simulador_pista_carreras.pdf` | `logica.md` §5 · `web/eprix/` (equivalente PDF de E-Prix v2) | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_traduccion_libros_mejorado.md` | `.agents/skills/traduccion*` · `Conocimiento_acumulado.md` §33 | `[SUPERADO]` |
| `Prompts/` | `PROMPT_traduccion_libros_v4.md` | `.agents/skills/traduccion*` · `Conocimiento_acumulado.md` §33 | `[CONSOLIDADO]` |
| `Prompts/` | `PROMPT_uniformizar_didacticas_imagenes.md` | `.agents/skills/diapositivas*` · `Conocimiento_acumulado.md` §45 | `[CONSOLIDADO]` |
| `Prompts/` | `PROMPT_verificar_wiki_y_animaciones_v3.md` | `Conocimiento_acumulado.md` §47 · `didaktikos-wiki-animaciones` | `[IMPLEMENTADO]` |
| `Prompts/` | `PROMPT_vision_gemini_antigravity.md` | `fallas_y_soluciones.md` `FS-025` | `[CONSOLIDADO]` |
| `Prompts servidor/` | `PROMPT_actualizacion_banco_preguntas_v3.md` | `logica.md` §4 · `ddktks-bdd-y-migraciones` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_antigravity_piloto_y_sistema_experto.md` | `logica.md` §4,§6 · `BDD Design/09,10` · `api/lib/piloto-routes.mjs` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_antigravity_sistema_experto_fallas.md` | `logica.md` §6 · `BDD Design/10` · `api/lib/diag-routes.mjs` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_auditoria_global_i18n_3_idiomas.md` | `logica.md` §8 · `fallas_y_soluciones.md` `FS-018` · `ddktks-i18n-y-qa` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_boton_tour_simuladores_didaktikos.md` | `logica.md` §8 · `fallas_y_soluciones.md` `FS-009` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_despliegue_migracion_12_wiki_v3.md` | `logica.md` §7 · `fallas_y_soluciones.md` `FS-002` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_despliegue_migracion_eval_v2_profesor.md` | `logica.md` §3,§4 · `ddktks-bdd-y-migraciones` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_escaner_obd_servidor.md` | `logica.md` §5 · `escaner/` · `11_escaner_obd.sql` | `[SUPERADO]` |
| `Prompts servidor/` | `PROMPT_escaner_obd_servidor_mejorado.md` | `logica.md` §5 · `escaner/` · `11_escaner_obd.sql` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_escaner_obd_v1_especificacion.md` | `logica.md` §5 · `escaner/` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_nueva_interfaz_cableado_bev_v2.md` | `logica.md` §5 · `web/img/bev_v2/` · `docs/bev_v2/bev_wiring_v2_spec.json` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_ofuscacion_servidor.md` | `Conocimiento_acumulado.md` §48 · `fallas_y_soluciones.md` `FS-010..FS-017` · `tools/ofuscacion/` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_osciloscopio_4ch_didaktikos.md` | `logica.md` §5 · `escaner/src/` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `PROMPT_tour_interactivo_simuladores_didaktikos.md` | `logica.md` §8 · `site/js/tour-engine.js`, `tour-i18n.js` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `README_BEV_V2_SERVIDOR.md` + `MANIFIESTO_BEV_V2.sha256` + maqueta `.jpeg` | `docs/bev_v2/` + `web/img/bev_v2/` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `README_ESCANER_SERVIDOR.md` + `MANIFIESTO_ESCANER.sha256` | `escaner/` + `BDD Design/11_escaner_obd.sql` | `[IMPLEMENTADO]` |
| `Prompts servidor/` | `README_DESPLIEGUE.md` + `MANIFIESTO_OFUSCACION.sha256` + `ofuscacion/*` | `tools/ofuscacion/` + `ddktks-despliegue-y-ofuscacion` | `[IMPLEMENTADO]` |
---

## 50 · Procesamiento de imágenes Didaktikos, traducción de `Notas del curso/` y biblioteca de skills en 3 capas (25-12-2026)

Se consolidó la evidencia operativa de las sesiones de procesamiento visual, traducción de documentación de taller y estandarización de skills, alineando la versión del documento narrativo (`v2.24`) con el grafo hermano `G14` (`v2.24`).

### 50.1 Pipeline de imágenes caracterizadas y catálogo visual Didaktikos (`Imagenes caracterizadas/`, `908` archivos vigentes)

- **Orden estricto validado (Fase 0 → Fase 1 → Auditoría → Fase 2):** Tras comprobar que estilizar antes de remover el fondo deteriora contornos (`FS-027`), se estableció el flujo secuencial obligatorio: limpieza completa de destino (`Fase 0`), remoción de fondo a blanco sólido `#FFFFFF` preservando colores y detalles originales (`Fase 1`), inspección visual mediante 4 hojas de contacto y aplicación opcional de estilos (`Fase 2`).
- **Resultados verificados de Fase 1 (`188` fotografías base):** De `394` archivos candidatos (`.jpg`, `.png`, `.webp`) en 10 carpetas temáticas (`F01_conceptos_basicos`–`F40_balanceo`), se excluyeron `206` diagramas/esquemas/texto y se procesaron las `188` fotografías reales (`176` segmentadas con `rembg` modelo `isnet-general-use`, `3` recortes PNG con canal alfa directo, `2` re-segmentadas con `u2netp` en `F37_estructura/s16_19` y `s32_31`, `1` rescatada con el subagente `image-generator` en `F37_estructura/s05_12`, y `6` fotografías de encuadre completo/estudio blanco restauradas sin erosión; `0` corruptas y `0` errores, `FS-026`).
- **Catálogo de estilos con tokens de `Estilos-globales/tokens/design-tokens.json` (`F32_bateria/`):** Sobre las `40` fotografías base de `F32_bateria/` se generaron inicialmente `25` subcarpetas de estilos (`1 000` salidas con matrices comparativas `5×5`, aplicando la paleta oficial `--ddk-*` y corrigiendo la máscara externa conectada al borde en `07_Moody_Dark` y `18_Claroscuro` para eliminar micro-puntos en reflejos blancos, `FS-027`). Tras curaduría del usuario permanecen en disco **`18` estilos seleccionados** (`01_Blanco_y_negro`, `02_Sepia_Vintage`, `03_Alto_contraste`, `04_Baja_saturacion`, `05_HDR`, `06_Cinematic`, `07_Moody_Dark`, `08_Light_and_Airy`, `14_Comic_Cartoon`, `16_Pop_Art`, `18_Claroscuro`, `19_Soft_focus_Glow`, `20_Editorial_Fashion`, `21_Duotono`, `22_Golden_hour_Sunset`, `23_Blue_hour`, `24_Infrarrojo`, `25_Minimalista`; `18 × 40 = 720` imágenes), sumando **`908` imágenes vigentes** en `Imagenes caracterizadas/` (`188` base + `720` estilizadas).
- **Traducción editable en `Notas del curso/`:** Los `4` documentos `.docx` y `1` presentación `.pptx` de las carpetas `1`–`3` (banco de trabajo con ranura aislante, base modular móvil, memoria técnica de patente, diagrama de principios y conexión motor-controlador) quedaron renombrados y traducidos al español técnico conservando planos y PDF de patente originales.

### 50.2 Inventario consolidado de Skills en 3 capas (`20` skills del ecosistema + `8` utilidades globales; `ddktks-ofuscate` en capa 1 y espejo en capa 2)

| Capa | Ubicación | Skills activas | Propósito |
|---|---|---|---|
| **1 · Proyecto raíz (corpus y gobernanza)** | `SKILL/` → `.agents/skills/` y `.dsh/skills/` (vía `SKILL\install.ps1`) | `13`: `ddktks-conocimiento-acumulado`, `ddktks-diapositivas-didacticas`, `ddktks-escaneos-bitonal-doble-pagina`, `ddktks-figuras-tecnicas-es`, `generate-image`, `ddktks-glosario-electromovilidad`, `ddktks-imagenes-diapositivas`, `ddktks-tablas-estilo-vne`, `ddktks-traduccion-libros-electromovilidad`, `ddktks-verificacion-visual-corpus`, `ddktks-wiki-creator`, `ddktks-ofuscate` *(nueva)*, `ddktks-image-classificator` | Traducción editorial de libros chinos, curaduría de diapositivas/imágenes, glosario LATAM, mantenimiento obligatorio de los 4 archivos núcleo de `Conocimiento acumulado` y **puerta de ofuscación de todo contenido nuevo de cliente** |
| **2 · Plataforma web (`Simulador/`)** | `Simulador/.agents/skills/` | `5`: `ddktks-arquitectura-y-desarrollo`, `ddktks-bdd-y-migraciones`, `ddktks-despliegue-y-ofuscacion`, `ddktks-i18n-y-qa`, `ddktks-ofuscate` *(espejo de la puerta de ofuscación para el agente del servidor)* | Desarrollo CSP-safe/offline, migraciones MariaDB aditivas, despliegue/ofuscación en Linux y paridad trilingüe `es`/`en`/`zh` |
| **3 · Globales Didaktikos (máquina)** | `~/.gemini/config/skills/` | `3` de Didaktikos: `didaktikos-wiki-animaciones`, `didaktikos-wiki-curacion`, `procesamiento-imagenes-didaktikos` *(actualizada con `FS-026`/`FS-027`)* | Animaciones `:::anim`, curación de artículos `f01–f29` y procesamiento por lotes con paleta Didaktikos |

> **Nota viva (02-01-2027, §68):** la capa raíz tiene `16` skills (incluye `ddktks-prompt-servidor`), la plataforma `5` y las globales Didaktikos `3`, además de `9` utilidades globales no Didaktikos. El conteo histórico de esta sección queda superado; el inventario vigente se verifica contra `SKILL/`, `Simulador/.agents/skills/` y `~/.gemini/config/skills/`.

> **Estado de `Prompts/`:** Carpeta en `0` archivos tras la absorción completa de los `30` prompts en §49 y la cristalización de sus procedimientos recurrentes en las 3 capas de skills.

## 51 · Portal multiárea Didaktikos: análisis de propuesta y prompt de implementación (25-12-2026)

Didaktikos deja de ser un sitio solo de electromovilidad: se planea un **portal multiárea** con 5 rutas (Diseño 3D, IoT, **Robótica Móvil** como nuevo módulo, Electromovilidad y Emprendimiento). Esta sección registra el análisis previo y el prompt resultante; **aún no hay código implementado** (estado `[PLANEADO]`).

### 51.1 Propuesta analizada (`Didaktikos Tech UI`, Gemini Style Library)

- **Adoptable (estructura):** estética dark-tech, retícula de 12 columnas `max-width 1200px`, nav `Inicio · Áreas · Simuladores · Wiki · Nosotros`, 5 iconos de área con aro luminoso, "Tarjeta de Área" con badge (`¡Nuevo módulo!` en Robótica Móvil, `Pionero · EV & HEV` en Electromovilidad), botones píldora/outline y mini panel de vista previa.
- **No adoptable (identidad):** paleta `#0B192C/#0F223F/#00D2FF/#FF6B00/#10B981`, fuentes Inter/Outfit, logo "D de circuito" y subtítulo "EDUCACIÓN TECNOLÓGICA". Se traducen a `--ddk-*`: canvas `#1A132B`, superficies `#281D42/#362759`, acento aquamarine/sky, **CTA coral `#F53240`**, éxito `#22C55E`, Bruno Ace/Fredoka/Nunito y logos oficiales coral/golden con `SUPER CREATIVOS`.
- **Asignación de acentos por área:** Diseño 3D golden · IoT sky · Robótica Móvil coral · Electromovilidad aquamarine · Emprendimiento purple (coherente con `subject_areas.accent_color_hex` de `03_inserts_catalogos.sql` para robótica y electromovilidad).

### 51.2 Auditoría de la landing en producción (`https://www.didaktikos.com.mx/`, 25-12-2026)

| Hallazgo | Evidencia | Registro |
|---|---|---|
| Fuentes de marca bloqueadas; se renderiza con fuentes del sistema | `fonts.googleapis.com` en `index`, `hub`, `login`, `unirse`, `wiki/index`, `eval/index` vs CSP `style-src 'self'`/`font-src 'self'` | `FS-028` |
| Los 5 puntos de tema se ven blancos | `23` atributos `style="…"` en `index/hub/login` bloqueados por CSP | `FS-029` |
| Patrón de robots no aparece (`404`) | `url("../web/…")` en `site/css/site.css` resuelve a `/site/web/…` | `FS-030` |

### 51.3 Base de datos reutilizable

`subject_areas` (`02_ddl_schema_didaktikos_mariadb.sql`) ya contiene `electromovilidad`, `robotica`, `arduino`, `diseno`, `electronica` y `programacion`. Faltan `iot` y `emprendimiento`. La migración propuesta `13_migracion_areas_landing.sql` es **opcional**, aditiva e idempotente: columnas `landing_status/landing_page/landing_order`, filas nuevas, tabla `area_interest_signups` y bandera `landing_multiarea`.

### 51.4 Prompt generado

`Prompts/landing_multiarea/PROMPT_landing_multiarea_didaktikos.md` + `referencias/` (`7` capturas: sprite de la propuesta, guidelines y landing actual). Fases: 1 corrección CSP/fuentes/rutas → 2 arquitectura (`index.html` portal, `electromovilidad.html` = landing actual, 4 páginas de área) → 3 diseño del portal → 4 plantilla de área → 5 registro de interés (opcional) → 6 verificación → 7 despliegue → cierre de 4 archivos. Temarios de áreas sin corpus quedan `[PENDIENTE-USUARIO]` (regla de no invención).

## 52 · Portal multiárea Didaktikos® v3.0 implementado, remediación CSP e integración del Simulador CNN de Hexápodo (25-12-2026)

Se ejecutó de extremo a extremo `Prompts/landing_multiarea/PROMPT_landing_multiarea_didaktikos.md` tras confirmar decisiones con el autor único (**Tomás Emmanuel Higareda Pliego**): preservación estricta de la marca mixta registrada **DIDAKTIKOS®** (`Super Creativos`) y sus 5 paletas `--ddk-*`, aplicación de la estética electrónica al área de **IoT**, traslado e integración del simulador doctoral `fault_tolerant_hexpod` en `Simulador/hexapodo/`, temarios en construcción para Diseño 3D/IoT/Emprendimiento, migración `13` + API `/api/v1/areas*` y sección de autoría única.

### 52.1 Remediación CSP verificada (`FS-028..FS-032` resueltas)

- **Autoalojamiento tipográfico (`FS-028`):** descargados `12` archivos `.woff2` (`Bruno Ace` 400, `Fredoka` 600/700, `Nunito` 500/700/800 en subconjuntos `latin` y `latin-ext`) junto con sus `3` licencias `SIL OFL 1.1` en `web/vendor/didaktikos/fonts/`, servidos mediante `web/vendor/didaktikos/css/didaktikos-fonts.css` (`font-display: swap`) y pila CJK del sistema para chino (`Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`). Eliminados el 100 % de enlaces a `fonts.googleapis.com` y `fonts.gstatic.com`.
- **Cero estilos ni handlers inline (`FS-029`):** extraídas `116` reglas utilitarias y los `5` selectores `.ddk-dot-btn--sky/--golden/--coral/--aquamarine/--purple` hacia `web/vendor/didaktikos/css/didaktikos-csp-overrides.css`, y reemplazado el `onclick="event.stopPropagation();"` de `web/index.html` por delegación `[data-stop-prop]` en `web/js/app.js`. Resultado: `0` `style="…"` y `0` `on*=` en las `24` páginas auditadas.
- **Rutas CSS y guardas permanentes (`FS-030`):** corregidas las 2 rutas `url("../../web/vendor/didaktikos/assets/svg/patrones/patron-robots-espacial.svg")` en `site/css/site.css` y añadidas guardas automáticas en `tools/verify-site.mjs` que verifican `0` Google Fonts, `0` `style=`, `0` `<script>` inline, `0` `on*=` y `100 %` de `url()` CSS resolubles en disco.

### 52.2 Arquitectura de páginas públicas e internacionalización (`es` / `en` / `zh`)

| Ruta pública | Estado | Contenido verificable |
|---|---|---|
| `index.html` | `disponible` | Portal multiárea (`site/css/home.css`): órbita con mascota robot + 5 iconos SVG (`web/vendor/didaktikos/assets/svg/areas/area-*.svg`), HUD (`5` áreas · `12` simuladores · `29` artículos · `257` reactivos · `3` idiomas), rejilla de 5 áreas, spotlight del Hexápodo CNN, flujo de 4 pasos, bloque docente QR, sección **Acerca de Didaktikos®** (autor único **Tomás Emmanuel Higareda Pliego**), formulario de interés y footer de 4 columnas |
| `electromovilidad.html` | `disponible` | Landing completa del seminario de Electromovilidad trasladada íntegra con breadcrumb `Inicio › Electromovilidad` y enlaces `#curso` actualizados (`wiki/index.html`) |
| `robotica-movil.html` | `en_desarrollo` | Área destacada con acento coral, acceso directo a `hexapodo/dist/index.html`, ilustraciones de red CNN y nota de temario guiado en construcción; actualizado a ruta de 12 módulos en §55 |
| `iot.html` | `proximamente` | Estética electrónica de pistas/nodos sobre tokens `--ddk-sky`/`--ddk-aquamarine` (`NODOS & SENSORES`, `CONECTIVIDAD & BUSES`, `PANELES & ACTUACIÓN`) y temario en construcción |
| `diseno-3d.html`, `emprendimiento.html` | `proximamente` | Plantilla multiárea con acentos `--ddk-golden` y `--ddk-purple`, chips cruzados a las demás áreas y registro de interés |
| `sitemap.xml`, `robots.txt`, `site/media/og/didaktikos-og.png` | `disponible` | Mapa XML de 7 URLs públicas e imagen Open Graph `1200×630` generada con logos oficiales |

- **Conteos i18n verificados (`node tools/verify-site.mjs` → `0` problemas):** `site-i18n.js` subió de `359` a **`477` claves** en `es`/`en`/`zh`; `tour-i18n.js` subió de `220` a **`237` claves** (`214` referencias de `tour-defs.js` verificadas); `hexapodo/src/i18n.js` añade **`58` claves** `es`/`en`/`zh`; `514` claves distintas auditadas en **`24` páginas HTML**.

### 52.3 Integración del Simulador CNN — Andares del Hexápodo (`Simulador/hexapodo/`, Licencia `DRL-1.0`)

- **Traslado y ordenamiento:** copiado desde `fault_tolerant_hexpod` hacia `Simulador/hexapodo/` con estructura limpia (`LICENSE.md` `DRL-1.0` íntegra, `package.json`, `src/`, `tests/`, `tools/build-bundle.mjs`, `media/` con 3 imágenes optimizadas a `120–261 KB` vía `PIL.Image`, y `dist/`).
- **Adaptación CSP + `file://` + Didaktikos:** eliminado `style=` inline en matriz `T` (`6×12 = 72` celdas coloreadas por clases `.mx-pos-1..4` / `.mx-neg-1..4` / `.mx-zero`) y estado (`#hdrStatus.is-paused`), resuelta colisión de identificador `yieldUI_GD` al concatenar módulos en bundle IIFE (`FS-032`), integrada puerta de sesión `session-gate.js`, tracker `DidakSimTracker` (`hexapodo_cnn`), Tour Spotlight de 6 pasos (`tour-defs.js`), tarjeta en `hub.html` (**12 simuladores** totales) y entrada en `tools/ofuscacion/ofuscacion.config.mjs` (`33` scripts de núcleo).
- **Invariantes físicas y numéricas verificadas (`14/14` pruebas `node:test`):** ecuaciones diferenciales de 2 estados por pata verificadas contra `Master.c` (`PIC18F2550`), acoplamiento fuente→destino `syn_k = Σ_i (T[i][2k]·y1_i + T[i][2k+1]·y2_i)`, criterio signado `y1_i > 0.2`, semilla determinista `mulberry32(42)` y líneas base exactas: GA marcha normal `MSE = 0.0409`, una falla (`R3`) `0.0327`, dos fallas (`L1,R2`) `0.0727` y GD `0.3636`.

### 52.4 Base de datos y API (`BDD Design/13_migracion_areas_landing.sql`, `api/lib/areas-routes.mjs`)

- **Migración `13` (`113` tablas únicas en MariaDB):** añade columnas `landing_status`, `landing_page` y `landing_order` a `subject_areas`, inserta `iot` y `emprendimiento`, crea `area_interest_signups` (`UNIQUE (subject_area_id, email)`, `ip_hash CHAR(64)`, `consent_at`), amplía `sim_catalog.category_group` con `mobile_robotics` para `hexapodo_cnn` y registra `feature_flags.landing_multiarea`.
- **Rutas API (`42` grupos de rutas totales):** `GET /api/v1/areas` (con degradación segura al catálogo estático si la migración `13` aún no se aplica en el servidor) y `POST /api/v1/areas/interest` (protegida con `verifyCsrfAndOrigin`, consentimiento obligatorio, `RateLimiter` por `ip_hash` y respuesta genérica anti-enumeración).

### 52.5 Prompt v2.0 de la landing por rutas «Aprender …» (25-12-2026)

Tras el v3.0.0, el autor pidió que la portada deje de ser un catálogo de tarjetas y se ordene en **cinco secciones**:
**Aprender Diseño 3D**, **Aprender IoT**, **Aprender Robótica Móvil**, **Aprender Electromovilidad** y **Emprender**
(esta última sin el prefijo «Aprender»). Se generó `Prompts/landing_multiarea/PROMPT_landing_multiarea_didaktikos_v2.md`
(2.0, 25-12-2026), que **sustituye como guía de ejecución** a la v1.0 (`PROMPT_landing_multiarea_didaktikos.md`), ya ejecutada.

Qué aporta frente a v1.0:
- parte del estado implementado (v3.0.0) y prohíbe rehacer la migración `13`, las fuentes, el hexápodo y las páginas de área;
- absorbe el *spotlight* del hexápodo en la sección de Robótica Móvil y la tarjeta de Electromovilidad en la suya;
- usa los datos verificados del hexápodo (`14/14` pruebas, `PIC18F2550`, `72` pesos, GA `160×350`, semilla `42`, MSE `0.0409/0.0327/0.0727`, GD `0.3636`, licencia `DRL-1.0`);
- hace verificables los conteos del HUD (`5/12/29/257/3`) con una guarda nueva en `verify-site.mjs`;
- fija los estados de área según la migración `13` (`robotica` en desarrollo con simulador activo);
- añade presupuesto de rendimiento, accesibilidad y cierre de los 4 archivos.

La propuesta de Gemini sigue registrada en §51.1; su URL compartida no es legible por HTTP y la evidencia son las
capturas `Prompts/landing_multiarea/referencias/01..03`. **Estado:** `[IMPLEMENTADO]` (25-12-2026).

Implementación verificada:
- `index.html` sustituyó la rejilla `.area-card` y el *spotlight* por la barra sticky de rutas (`#areas`) y cinco secciones (`#aprender-diseno-3d`, `#aprender-iot`, `#aprender-robotica-movil`, `#aprender-electromovilidad`, `#emprender`); el HUD lleva `data-stat` y las tarjetas de docentes/EV se absorbieron en sus secciones.
- `site/css/home.css` añadió `.route-chip` y `.home-area*` (alternancia `.home-area--flip`, acentos por área, responsive y `prefers-reduced-motion`); `site/js/site.js` incorporó el scroll-spy de rutas (`is-active`/`aria-current` sobre `.route-chip`).
- `site/js/site-i18n.js`: `26` claves nuevas (`home_route_*`, `home_learn_*`); `477 → 503` claves y `534` claves usadas en `24` páginas.
- `tools/verify-site.mjs`: guarda nueva que exige 5 anclas/títulos, ausencia de la rejilla/spotlight v1, `id` únicos y los conteos del HUD (`5/12/29/257/3`) contra `hub.html`, `wiki/articles` y `banco_preguntas.json`; salida `0` problemas.
- `tools/browser-test.mjs`: checks de landing y hub actualizados (5 secciones, 5 chips, `data-stat`, títulos EN/ZH, `.module-card`, primer grupo zh) y wiki a `29` artículos; quedan pendientes los checks de eval v1 (`FS-033`).
- Capturas en `docs/capturas/landing-v2/` (escritorio, EN, ZH, claro y móvil).

Verificación final: `node tools/verify-site.mjs` → `0` problemas; la landing renderiza las 24 páginas sin errores y la imagen del hexápodo carga al hacer *scroll*.

El paquete de servidor para esta entrega quedó en `Simulador/Prompts servidor/`: `sitio/` (112 archivos de v3.0.0 + landing v2), `ofuscacion/`, `capturas/landing-v2/`, `MANIFIESTO_LANDING_V2.sha256` y `PROMPT_migracion_activacion_servidor.md` (migración 13, bandera `landing_multiarea`, reinicio de API, publicación ofuscada y rollback).

### 52.6 Paquete autocontenido de despliegue en servidor Linux v3.1.0 (`Simulador/Prompts servidor/`, 26-12-2026)

Se consolidó y endureció el paquete autocontenido `Simulador/Prompts servidor/` para ejecutar la actualización `v2.9.0 → v3.1.0` directamente dentro del servidor Linux (`https://www.didaktikos.com.mx`) sin depender del equipo Windows local:

- **Prompt ejecutable `P1–P11` (`PROMPT_migracion_activacion_servidor.md` + `README_DESPLIEGUE_LANDING_V2.md`):** incorpora detección automática de `$SRC` (`/var/www/simulador`), `$PUB` (`/var/www/didaktikos-prod`), `$DB_CONTAINER` y `$API_UNIT`; verificación criptográfica `sha256sum -c MANIFIESTO_LANDING_V2.sha256`; respaldo atómico de MariaDB + `$SRC` + `$PUB` + Nginx; `rsync -rlt` preservando permisos `640` de `api/`; aplicación de `13_migracion_areas_landing.sql` con `MYSQL_PWD` en memoria (cero contraseñas en consola/logs) y `GRANT` explícito sobre `area_interest_signups` para `simulador_app` (`FS-034`); staging público limpio excluyendo fuentes internas y código `hexapodo/src/` (`DRL-1.0`, `FS-035`); ofuscación de `33` scripts núcleo + `22` animaciones wiki (`55` archivos) preservando bundles Vite previos (`FS-012`); y verificación HTTP `200` / `403` + CSP.
- **Ampliación de `smoke-obfuscated.mjs` (`5/5 OK`):** añadida prueba de ejecución en `node:vm` para `hexapodo/dist/assets/hexapodo.bundle.js` verificando exposición de `window.initHexapodApp`, cabecera SPDX y ausencia de `eval()`/`new Function()`.
- **Plantilla Nginx (`docs/nginx-hexapodo-y-portal-v31.conf.example` y `Prompts servidor/nginx/`):** reglas `location ... { return 403; }` para blindar `/hexapodo/src/`, `/hexapodo/tests/`, `/hexapodo/tools/`, `/Prompts servidor/`, `/Conocimiento acumulado/`, `/BDD Design/`, `/.agents/`, `/tools/` y `/GEMINI.md` sin usar `add_header` sueltos que anulen la herencia de `Content-Security-Policy` (`FS-017`).
- **Inventario sincronizado en `Prompts servidor/sitio/`:** incluye además `GEMINI.md`, las `4` skills de `Simulador/.agents/skills/*/SKILL.md`, `Conocimiento acumulado/LOG_ofuscacion_que_funciona_y_que_no.md`, `tools/ofuscacion/README_OFUSCACION_SERVIDOR.md`, `docs/nginx-hexapodo-y-portal-v31.conf.example` y los `4` archivos núcleo sincronizados.
- **Ejecución productiva verificada (26-12-2026, `https://www.didaktikos.com.mx`):** respaldo atómico en `/root/backups/didaktikos_v31_20261226_165009` (`simulador_pre_v31.sql` 2.3M, `src_pre_v31.tar.gz` 109M, `pub_pre_v31.tar.gz` 97M, Nginx); integridad `121` exactos + `14` solo `CRLF→LF` (`0` diffs reales, `FS-036`); `verify-site.mjs` `0` problemas, `48/48` batería, `15/15` E-Prix y `14/14` hexápodo; migración `13` aplicada (`5` áreas, `hexapodo_cnn`, `landing_multiarea = 1`, `113` tablas) y `didaktikos-api.service` reiniciado (`/api/v1/areas` `200`, POST sin CSRF `403`); ofuscación de `55/55` archivos (`1050.6K → 1107.4K`, gzip `260.8K → 329.5K`) y `smoke-obfuscated.mjs` `5/5 OK` en staging y `/var/www/didaktikos-prod`; Nginx endurecido con `location = /hexapodo/LICENSE.md` (`FS-037`) y `403` en `13/13` rutas internas/`DRL-1.0`; auditoría HTTPS `25/25` `HTTP 200` + CSP intacta.


## 53 · Skill `ddktks-ofuscate`: puerta de ofuscación obligatoria para todo contenido nuevo de cliente (26-12-2026)

Se creó la skill `ddktks-ofuscate` (fuente `SKILL/ddktks-ofuscate/`, instalada en `.agents/skills/` y `.dsh/skills/`, y espejo en `Simulador/.agents/skills/ddktks-ofuscate/` para el agente del servidor). Su regla es: **ningún JS de cliente nuevo o modificado se da por terminado ni se publica sin estar registrado en la lista blanca y ofuscado**. Cierra el hueco detectado tras la auditoría de §48: el pipeline solo ofusca lo que está en `ofuscacion.config.mjs`, así que un archivo nuevo no listado se servía en claro sin que ninguna puerta lo avisara (`FS-038`).

- **Prompt generador:** Prompts/PROMPT_crear_skill_ofuscate.md (especificación de la skill; no ejecuta).
- **Disparador y alcance:** creación o edición de JS/bundles/HTML de cliente en `Simulador/` (`web/`, `site/`, `eval/`, `profesor/`, `wiki/`, `SimuCanConnect/`, `SimuCANBus/`, `escaner/`, `hexapodo/`). Excluye `api/` (backend), datos, i18n, CSS y medios, que no se ofuscan.
- **Registro obligatorio:** el JS de lógica se da de alta en `Simulador/tools/ofuscacion/ofuscacion.config.mjs` (`OBFUSCATE_ALLOWLIST`, 33 archivos) o en `OBFUSCATE_OPTIONAL_WIKI_ANIMS` (22, se publica con `--include-wiki-anims`); los módulos de `SimuCANBus/src/` y `escaner/src/` se ofuscan en su build Vite 6 (solo `/src/`) y los bundles propios se registran como bundle. Datos, i18n, Markdown y vendor van a `EXCLUDE_FROM_OBFUSCATION` con razón; jamás a la lista blanca (el script aborta si hay conflicto).
- **Puerta de cobertura (`SKILL/ddktks-ofuscate/scripts/cobertura.mjs`):** clasifica todos los JS de cliente y devuelve **exit 1** si hay alguno `SIN COBERTURA`. Estado verificado de la primera ejecución (26-12-2026): **100** JS → 33 allowlist · 22 opcionales · 15 excluidos · 25 build bundle (hexápodo/E-Prix) · 5 build tool · **0 sin cobertura**; con un archivo sin registrar devuelve fallo y lo nombra.
- **Pipeline y verificación:** `obfuscate-client.mjs --src <origen> --out <staging> --apply [--include-wiki-anims] --report <json>` (nunca dentro de `--src`), `smoke-obfuscated.mjs` (`5/5 OK`), banner SPDX, `0` `eval()`/`new Function()`, `verify-site.mjs` en la fuente clara y publicación atómica en `/var/www/didaktikos-prod` con rollback por respaldo. Las opciones conservadoras y prohibidas de `FS-013` se mantienen.
- **Contenido que no es JS:** CSS, JSON, Markdown, medios e i18n no se ofuscan; una página HTML nueva exige `0` `<script>`/`on*`/`style=` inline, alta en `HTML_PAGES` de `verify-site.mjs` y claves i18n `es`/`en`/`zh` (`FS-018`).
- **Aplicación:** `Simulador/GEMINI.md` §4/§5 incorporan la regla; `GEMINI.md` raíz la remite; la skill `ddktks-despliegue-y-ofuscacion` cita a `ddktks-ofuscate` y actualiza la lista blanca (`33` núcleo + `site/diag/diag.js` + `SimuCANConnect` + `hexapodo.bundle.js`); `SKILL/README.md` añade la fila.

## 54 · Skill `ddktks-image-classificator`: clasificación y etiquetado rápido de imágenes (27-12-2026)

Se incorporó a `SKILL/` la skill `ddktks-image-classificator` (origen: biblioteca de fotos `Mis fotos/SKILL/image_classificator/SKILL.md`), instalada en `.dsh/skills/ddktks-image-classificator/` y `.agents/skills/ddktks-image-classificator/`. Encapsula el método de análisis rápido de imágenes de la biblioteca fotográfica: metadatos con Pillow + SHA-256, deduplicación por hash, taxonomía de `15` categorías, etiquetado visual por lotes (`read_image`, `20` imágenes por lote y hasta `8` en paralelo) y salida JSON `{id, categoria, n_personas, descripcion, etiquetas, texto_visible}`.

- **Nombre canónico:** `ddktks-image-classificator` (DSH no admite `_`; el nombre de origen era `image_classificator`).
- **Uso:** etiquetar, clasificar o analizar imágenes; modos estándar, incremental (solo imágenes nuevas por `id`/SHA-256) y rápido (triage con hojas de contacto); reutiliza las etiquetas de `directorio.xlsx` y `_etiquetas/etiquetas_todas.json`.
- **Relación con otras skills:** comparte taxonomía y esquema con `organizar-fotos` y `organizar-videos`; la actualización de este documento la rige `ddktks-conocimiento-acumulado`.
- **Inventario:** `13` skills raíz en `SKILL/` (antes `12`) y `20` del ecosistema (antes `19`); ver §50.2.
- **Instalación:** `powershell -ExecutionPolicy Bypass -File SKILL\install.ps1`.

**Verificación:** `SKILL/README.md` con la fila de la skill; `.dsh/skills/ddktks-image-classificator/SKILL.md` y `.agents/skills/ddktks-image-classificator/SKILL.md` presentes; `Conocimiento_acumulado.md` y `Conocimiento_acumulado_grafos.md` en `v2.29`; espejo `Simulador/Conocimiento acumulado/` con SHA-256 idéntico y UTF-8 sin BOM.

- **Sincronización Git en servidor `/var/www/simulador` (28-12-2026, `FS-039`):** corregida propiedad `root:root` heredada de `sudo git commit` previo (`9e5ad4e`) en `.git/` y `Prompts servidor/sitio/`, verificada paridad `SHA-256` de los `12` archivos parcialmente escritos por el intento fallido anterior, completado `git pull --ff-only origin main` (`9e5ad4e..c831f5a`) preservando `_backups/`, resincronizado byte a byte `Prompts servidor/sitio/Conocimiento acumulado/` y verificado `node tools/verify-site.mjs` (`0` problemas) y `node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src .` (`100` JS, `0 SIN COBERTURA`).
- **Auditoría de prompts de servidor, saneamiento de `$PUB` y aplicación de skill `ddktks-ofuscate` (28-12-2026, `FS-040`):** se auditaron los dos prompts en `Prompts servidor/`: `PROMPT_migracion_activacion_servidor.md` (`v3.1.0`) confirmado ya desplegado (`113` tablas, migración `13`, `0` diffs reales contra `$SRC`) y `PROMPT_despliegue_robotica_wiki_v32_servidor.md` (`v3.2.0`) confirmado compatible con el servidor (`api/server.mjs` con `f\d{2}`, `NO_NEW_SERVICE`, MariaDB `12.3.4`, `Node v22.22.1`, `5.1 GB` libres) pero bloqueado en P1/P2 en espera de subir el paquete `v3.2.0` desde local (`41` artículos + `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`). En Fase A se creó respaldo en `/root/backups/didaktikos_obf_clean_20261228_200018` (`98M` + bundles Vite), se normalizaron permisos `root:root` en `/opt/didaktikos-obf` y `/var/www/didaktikos-prod`, se reconstruyó `$STAGE` con `rsync -a --delete --delete-excluded` eliminando físicamente `10` carpetas internas heredadas (`FS-040`), se ofuscaron `55/55` scripts (`1050.6K → 1107.2K`, gzip `260.8K → 328.9K`, reporte `obfuscation-20261228_200018.json`) preservando bundles Vite (`FS-012`), se publicó atómicamente en `$PUB` (`0` residuos físicos) y se validó `smoke 5/5 OK`, `verify-site.mjs` (`0` problemas), `cobertura.mjs` (`0 SIN COBERTURA`), `48/48` batería, `15/15` E-Prix, `14/14` hexápodo, `nginx -t`, `31/31` `HTTP 200`, `15/15` rutas internas/`DRL-1.0` bloqueadas y CSP intacta.

## 55 · Integración de Hexpod_wiki en Robótica Móvil: ruta de 12 módulos y 41 artículos de wiki (28-12-2026)

Se integró el paquete `Hexpod_wiki` en la ruta pública **Robótica Móvil** de Didaktikos. La ruta conserva el simulador CNN existente, añade 12 módulos en cuatro bloques (60 h) y los publica como 12 artículos nuevos del wiki (`f30`–`f41`), con lo que el total pasa de 29 a **41 artículos**. La fuente de contenido es `Hexpod_wiki/modulos/M01…M12`; el detalle canónico sigue en español y la navegación se mantiene en `es`/`en`/`zh`.

### 55.1 Fuentes incorporadas (F107–F116)

| Hexpod_wiki | Didaktikos | Documento |
|---|---|---|
| F01 | F107 | IGA V6 (2012), documento rector de la tesis |
| F02 | F108 | Artículo CIINDET, versión V8 |
| F03 | F109 | Simulador CNN operativo y documentación del proyecto |
| F04 | F110 | Firmware `Master.c` |
| F05 | F111 | Chua y Yang (1988) |
| F06 | F112 | Arena y Fortuna (2002) |
| F07 | F113 | Yang y Kim (1998) |
| F08 | F114 | Frasca, Arena y Fortuna (2004) |
| F09 | F115 | Isermann (2005) |
| F10 | F116 | Estado del arte 2026 del proyecto |

Las citas de los artículos nuevos se normalizaron del formato de `Hexpod_wiki` (`F01·s2.2`, `F03·s-README`, etc.) al formato del sitio y se mapearon a `[F107·s##]` … `[F116·s##]`. No se reutilizaron los IDs `F01`–`F10` en el contenido del sitio.

### 55.2 Ruta pública y wiki

- `robotica-movil.html`: se sustituyó el marcador `[PENDIENTE-USUARIO]` por la sección `#ruta` con 4 resultados de aprendizaje, 4 bloques, 12 tarjetas de módulo, mapa de la ruta, perfil dual Sistemas/Electromecánica, laboratorio CNN y nota de honestidad. El hero y el `rob_curriculum_note` ya no declaran «en construcción».
- `wiki/articles/30-m01-…md` … `41-m12-…md`: 12 artículos con resumen didáctico, secciones, práctica, errores, autoevaluación y fuentes normalizadas.
- `wiki/wiki.js`: 12 entradas `f30`–`f41` y grupo `robotica`; `wiki/wiki-data.js` regenerado con 41 artículos.
- `wiki/index.html` y `site/js/site-i18n.js`: grupo Robótica, navegación, marca y títulos trilingües; `index.html` con HUD `wiki = 41`.
- Imágenes: 30 activos de `Hexpod_wiki/imagenes/` copiados a `site/media/wiki/hexapodo/`, incluida `mapa_curricular.png`.

### 55.3 Citas normalizadas usadas por los artículos nuevos

`[F107·s01]` · `[F107·s02]` · `[F107·s03]` · `[F107·s04]` · `[F107·s05]` · `[F108·s04]` · `[F109·s01]` · `[F110·s01]` · `[F111·s01]` · `[F113·s01]` · `[F115·s01]` · `[F116·s03]`.

### 55.4 Servicios, API y base de datos

- **Servicio:** se reutiliza `didaktikos-api.service`. `api/server.mjs` ya acepta rutas `f\d{2}`, por lo que `f30`–`f41` no requieren un servicio nuevo ni un microservicio de contenido estático. El prompt de servidor registra `NO_NEW_SERVICE`.
- **API:** `GET /api/v1/wiki/articles` y `GET /api/v1/wiki/articles/fNN` sirven los 41 artículos; el wiki público sigue usando `wiki-data.js` embebido.
- **Base de datos:** solo se aplica `BDD Design/12_migracion_wiki_v3.sql` regenerada con 41 artículos. No se crean tablas, columnas, cursos ni migración 14.
- **Nginx:** no requiere un `location` nuevo para `site/media/wiki/hexapodo/`; se mantiene el bloqueo de rutas internas y la CSP.

### 55.5 Paquete de servidor

- El paquete `Prompts servidor/` contiene `sitio/` con los 41 artículos, `wiki-data.js`, la migración 12 regenerada, imágenes, documentación y el conocimiento 2.30; más `ofuscacion/`, `nginx/`, `capturas/`, un único prompt de ejecución y `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`.
- El prompt único es `PROMPT_EJECUCION_SERVIDOR.md`; los prompts v3.1/v3.2 anteriores se retiraron del paquete.
- El manifiesto se valida con tolerancia `FS-036` (hashes exactos o solo CRLF/LF; `REAL_DIFF = 0`). El staging usa `rsync -a --delete --delete-excluded` y auditoría de residuos internos (`FS-040`).
- No se despliega `Conocimiento acumulado/`, `BDD Design/`, `api/`, `Prompts servidor/`, `tools/`, `tests/`, `wiki/tools/` ni `docs/`.

### 55.6 Verificación de la integración local

- `node wiki/tools/build-wiki-data.mjs` → 41 artículos, 1024 citas, 116 imágenes y 26 animaciones.
- `node wiki/tools/sync-wiki-db.mjs --emit-sql` → migración 12 regenerada con 41 artículos y versión 3.2.0.
- Auditoría focalizada de `f30–f41`: `0` citas faltantes en este documento (§55.3). El `audit-citations.mjs` global conserva fallas históricas de los 29 artículos anteriores y no se usa como puerta de esta integración.
- `node tools/verify-site.mjs` → 0 problemas; `site-i18n` 563 claves; 592 claves distintas en 24 páginas; HUD 5/12/41/257/3.
- Pares de conocimiento `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` sincronizados byte a byte entre esta carpeta y la copia padre.

**Estado:** `[DESPLEGADO EN PRODUCCIÓN · v3.2.0]` (28-12-2026, `https://www.didaktikos.com.mx`).

### 55.7 Ejecución productiva v3.2.0 en servidor Linux (28-12-2026, `FS-045`)

- **Pre-vuelo y manifiesto (`P1–P2`):** `MANIFIESTO_ROBOTICA_WIKI_V32.sha256` validado con `EXACT=188 LF_ONLY=0 CRLF_ONLY=25 REAL_DIFF=0` (`FS-036`).
- **Respaldo atómico (`P3`):** `/root/backups/didaktikos_v32_20261228_203641` (`254M`: `simulador_pre_v32.sql` `2.3M`, `src_pre_v32.tar.gz` `113M`, `pub_pre_v32.tar.gz` `70M`, `obf_pre_v32.tar.gz` `70M`, Nginx).
- **Sincronización y puertas (`P4–P5`):** `rsync -rlt` hacia `$SRC` (`41` artículos), `verify-site.mjs` (`0` problemas, `563` `site-i18n`, `592` claves HTML en `24` páginas, HUD `5/12/41/257/3`), `cobertura.mjs` (`100` JS, `0 SIN COBERTURA`), batería `48/48`, E-Prix `15/15`, hexápodo `14/14`.
- **Base de datos y API (`P6–P7`):** migración `12_migracion_wiki_v3.sql` aplicada con `root` vía `$MARIADB_ROOT_PASSWORD` interno del contenedor (`FS-045`); `wiki_articles_total = 41`, `f30–f41 = 12` publicados en `es`, `hexapodo_cnn` activo, `landing_multiarea = 1`. `didaktikos-api.service` `active` sin reinicio (`NO_NEW_SERVICE`); `/api/v1/wiki/articles` devuelve `41` (`f30` y `f41` `200`).
- **Ofuscación y publicación (`P8`):** staging limpio `/opt/didaktikos-obf/staging_v32` con `rsync -a --delete --delete-excluded` (`FS-040`), bundles Vite preservados (`FS-012`), `55/55` scripts ofuscados (`1053.0K → 1111.7K`, gzip `261.1K → 329.5K`, reporte `obfuscation-v32-20261228_203641.json`), `smoke 5/5 OK` en staging y `$PUB`, publicación con `rsync -rlt --no-o --no-g --delete --delay-updates` (`FS-045`), `0` residuos internos/`DRL-1.0` en `$PUB`.
- **Auditoría HTTPS/Nginx (`P9–P10`):** `nginx -t` OK, `16/16` rutas públicas/wiki/API `HTTP 200` (`wiki-data.js` = `41`, API = `41`, HUD `41`, `12` enlaces en `robotica-movil.html`, `0` Google Fonts, `0` `<style>` inline, `/wiki/wiki.js` ofuscado + `SPDX`), `10/10` rutas internas/`DRL-1.0` en `HTTP 403`, CSP intacta.


## 56 · Organización por dominios · Fase 1: carpeta `Electromovilidad/` (28-12-2026)

Se ejecutó la reorganización multi-dominio: se creó **`Electromovilidad/`** en la raíz y se movieron allí las
**12 carpetas de contenido** del dominio; **`Simulador/` y `SKILL/` no se tocaron** (salvo la copia de
conocimiento que exige la regla de negocio). El enunciado original («Crea una carpeta que se llame Electromovilidad
y coloca ahí toda la información concerniente a electromovilidad… `Simulador`, el conocimiento acumulado, las
skills, los prompts y toda la lógica del sitio permanecen en la raíz») se especificó en
`Prompts/PROMPT_reorganizacion_dominios_fase1_electromovilidad.md` (v2.1).

### 56.1 Carpetas movidas a `Electromovilidad/` (12 carpetas · 6 077 archivos · 1 804.6 MB)

| Carpeta | Archivos | Tamaño |
|---|---:|---:|
| `Diapositivas chinas/` | 623 | 766.1 MB |
| `Diapositivas didácticas/` | 53 | 99.1 MB |
| `Imagenes diapositivas chinas/` | 1 102 | 375.6 MB |
| `Imagenes caracterizadas/` | 908 | 130.6 MB |
| `libros de chino/` | 4 | 136.9 MB |
| `libros de electromovilidad/` | 3 070 | 197.3 MB |
| `Manual_NEV/` | 16 | 35.2 MB |
| `Manuales electromovilidad/` | 0 (vacía) | 0.0 MB |
| `Normatividad/` | 10 | 3.7 MB |
| `Notas del curso/` | 148 | 34.7 MB |
| `Fotografías del curso/` | 83 | 19.2 MB |
| `Analisis_NEV/` | 60 | 6.1 MB |

Se movieron con `os.rename` (mismo volumen) y manifiesto SHA-256 antes/después: **0 diferencias, 0 pérdidas**.
`Diapositivas chinas/` reporta 623 archivos (no 616): 7 archivos del `Manual AITO M7 2023 - diagrama eléctrico (ES)`
tienen rutas de más de 260 caracteres y solo se enumeran/leen con el prefijo `\\?\` (Windows local con
`LongPathsEnabled = 0`).

### 56.2 Lo que permanece en la raíz (plataforma Didaktikos y taller)

`Simulador/` (sitio, API, BDD, tools, tests, copia del conocimiento; **no se modificó**), `Conocimiento acumulado/`,
`SKILL/` (13 skills), `.agents/`, `.dsh/`, `Prompts/`, `GEMINI.md`, `Estilos-globales/`, `Credentials/`,
`Imagenes para diseñar interfaces/`, `canbus-sim.md`, `Carreras/`, `_work/` (737 archivos) y `_work_*/` (10 carpetas),
y los tres documentos administrativos (`Contacts.docx`, `Oficio_1166…pdf`, `Plantilla_Participantes_ES.xlsx`).

### 56.3 Convención para los siguientes dominios (fase 2+)

`Robotica/`, `IoT/`, `Emprendimiento/` replicarán la estructura de `Electromovilidad/` (mismas subcarpetas de
contenido, empezando por `Diapositivas chinas/`, `Diapositivas didácticas/`, `Imagenes diapositivas chinas/`,
`libros…/`, `Notas del curso/`, `Fotografías del curso/` y `Analisis_<Dominio>/`). La plataforma
(`Simulador/`, `Conocimiento acumulado/`, `SKILL/`, `Prompts/`, `Estilos-globales/`, herramientas) es compartida
y vive en la raíz.

### 56.4 Referencias actualizadas en el taller (`_work` y `_work_*`)

Se actualizaron **233 sustituciones en 129 archivos** de código del taller (7 reglas: `os.path.join(ROOT|R|BASE, "<carpeta>")`,
rutas absolutas, `_ROOT + r"\…"`, `../../<carpeta>`, `libros de chino` relativo, `Join-Path $Root` y bloques
multilínea de `build_deck.py`): doble pasada en `0` cambios, `py_compile` 127/127 archivos `.py` sin errores y
`.ps1` con `Join-Path` anidado. Los scripts del taller calculan `ROOT` como la raíz del proyecto y ahora resuelven
`<ROOT>/Electromovilidad/<carpeta>`.

### 56.5 Deuda declarada (por instrucción del autor, no se tocó `Simulador/` ni `SKILL/`)

- `Simulador/wiki/tools/curate-wiki-images.py` (L24) conserva `os.path.join(ROOT, "Imagenes diapositivas chinas")`.
- `Simulador/tools/audit-citations.mjs` (L24) y su copia en `Simulador/Prompts servidor/sitio/tools/` conservan
  `Analisis_NEV/_trabajo/corpus_NEV.md` (si faltan las fuentes, el script informa y termina con 0).
- `Simulador/wiki/articles/29-mapa-temario-00-47.md` y `wiki/wiki-data.js` mantienen el texto «53 decks en
  `Diapositivas didácticas/`».
- `SKILL/**` (Anexo A del prompt: `AGENTS.snippet.md`, `ddktks-imagenes-diapositivas`, `ddktks-diapositivas-didacticas`,
  `ddktks-escaneos-bitonal-doble-pagina`, `ddktks-traduccion-libros-electromovilidad`, `ddktks-glosario-electromovilidad`,
  `ddktks-verificacion-visual-corpus`, `ddktks-conocimiento-acumulado`, `ddktks-wiki-creator`) conserva sus rutas de ejemplo
  viejas; no se reeditó ni se ejecutó `install.ps1`.
- `Simulador/Prompts servidor/sitio/` conserva la copia de conocimiento y el manifiesto anteriores al 28-12-2026;
  se sincronizará en el próximo despliegue.

Estas menciones no afectan al sitio en ejecución (`verify-site.mjs` no las lee) ni a la API; se resolverán en
una fase posterior cuando el autor autorice editar `Simulador/` y `SKILL/`.

### 56.6 Regla de negocio · copia del conocimiento

`Simulador/Conocimiento acumulado/` **debe ser idéntica byte a byte** a `Conocimiento acumulado/` de la raíz: es la
copia que el servidor usa para mejorar prompts y decisiones. Cualquier disparidad se reconcilia siempre (modo
aditivo, sin perder líneas) y se cierra con SHA-256 par. En esta fase se reconciliaron las copias (la de `Simulador/`
era la más reciente, con §55.7, `FS-045` y `logica.md` 1.8) y, tras este cierre, ambas quedan en
`Conocimiento_acumulado.md` v2.31, grafo v2.31 (556 nodos / 779 aristas), `logica.md` v1.9 y `fallas_y_soluciones.md`
v1.10; única escritura permitida dentro de `Simulador/`.


## 57 · Renombrado a `Curso 04 - Aprender Electromovilidad` y recorte de rutas largas (28-12-2026, `FS-047`)

### 57.1 Convención de dominios vigente

Tras §56, el autor reorganizó la raíz en cinco carpetas de curso: `Curso 01 - Aprender Diseño 3D`,
`Curso 02 - Aprender IoT`, `Curso 03 - Aprender Robótica Móvil`, `Curso 04 - Aprender Electromovilidad` y
`Curso 05 - Emprender`. `Electromovilidad/` (§56) pasó primero a `Curso 04 - Electromovilidad/` y luego a
`Curso 04 - Aprender Electromovilidad/`; las menciones de §56 y del prompt de reorganización a
`Electromovilidad/` se leen como esta última. La plataforma sigue en la raíz (`Simulador/`,
`Conocimiento acumulado/`, `SKILL/`, `.agents/`, `.dsh/`, `Prompts/`, `GEMINI.md`, `Estilos-globales/`,
`Credentials/`, `_work*`).

### 57.2 Referencias del taller reparadas

**233** referencias de `_work*` al segmento de dominio y **23** nombres del manual AITO, en **132 archivos**:
`Electromovilidad` → `Curso 04 - Aprender Electromovilidad` (90 `os.path.join`, 126 rutas absolutas,
7 `_ROOT + r"\…"`, 4 `../../…`, 2 `libros de chino` relativas, 2 `Join-Path`); manual AITO →
`Manual AITO M7 (ES)`, `Texto ES` y secciones `01 Uso` … `05 Masas`. Se corrigieron además dos rutas
terminales que se habían escapado (`_work/extract_40_47.py`, `_work/renombrar_diapositivas_v2.ps1`) y los
contenedores `CAN BUS\Software` y `CAN BUS\Software\CANTest` en `_work/renombrar_canbus.ps1` y
`_work_canbus/traducir_canbus.py`. Segunda pasada de referencia: **0** cambios; `py_compile`: **132/132** OK.
No se tocaron `Simulador/` ni `SKILL/` (solo la copia del conocimiento que exige la regla de negocio).

### 57.3 Recorte de nombres (límite Windows 260; objetivo 250)

- **89 carpetas** renombradas: 4 de `libros de electromovilidad` (`CHINO 1 - Seguridad AT`,
  `CHINO 2 - Tecnología VNE`, `CHINO 3 - Pruebas bat`, `CHINO 4 - Seguridad AT`); 11 de `Notas del curso`
  (`1 Banco con ranura aislante`, `2 Base modular movil`, `3 Banco de practicas`, `4 Simulador VE`,
  `Fotos de referencia`, `Figuras de patente`, `Planos de patente`, `Planos 3D`, `Software VE`,
  `Residencia Zhang Qi`, `Fotos componentes`); 72 del manual AITO (`Manual AITO M7 (ES)`, `Texto ES`,
  secciones `01 Uso` … `05 Masas`, `30 Aire acondicionado`, etc.); y 2 de `Diapositivas chinas\CAN BUS`
  (`Software`, `CANTest`).
- **257 archivos** renombrados: 253 del manual AITO y 4 de `Notas del curso`, con sufijo `~<hash4>` cuando
  se recortó el nombre. La lista completa `antes → después` está en
  `_work/_reorg_electromovilidad/mapa_nombres.csv` (**346 filas**: 89 carpetas + 257 archivos).
- **Resultado:** 6 077 archivos y el mismo total de bytes; longitud máxima **258**; **0 rutas >260**;
  3 rutas entre 251 y 258 sin tocar por ser nombres canónicos:
  `Diapositivas didácticas/40 Sistema híbrido enchufable - estructura y modos de funcionamiento - versión didáctica.pptx`,
  `Diapositivas didácticas/41 Vehículo eléctrico de autonomía extendida y extensor de autonomía - versión didáctica.pptx` y
  `Manual_NEV/Tomo_01_Principios_Basicos/_trabajo/img_png/F38_alta_tension/s06_06_fusible_principal_del_paquete_de_bateria.png`.
- **No se tocaron** los archivos de `libros de electromovilidad` (0 rutas >250 tras renombrar sus 4 libros)
  ni los otros dominios: `Curso 02 - Aprender IoT` (115 rutas >260) y `Curso 03 - Aprender Robótica Móvil`
  (1 536 rutas >260) conservan sus longitudes y quedan para cuando el autor lo pida.
- **Históricos con nombres viejos** (no se reescriben): `_work/mapa_m7.csv`, `_work/mapa_ver.txt`,
  `_work/m7_resumen.md`, `_work/renumeracion_v3_manifiesto.json`,
  `Notas del curso/registro_renombrado.json`, el `README.md` de `libros de electromovilidad` y los titulares
  dentro de los `.md` traducidos.

### 57.4 Regla operativa

Toda ruta del repositorio debe quedar **≤250 caracteres** (nunca >260): al renombrar una carpeta de dominio o
crear archivos anidados, medir con el barrido de `_work/_reorg_electromovilidad/` y recortar primero los
nombres de carpetas/contenedores y después los de archivo, guardando el mapa. En Python, para leer/escribir
rutas largas con `LongPathsEnabled=0`, usar el prefijo `\\?\`. Antes de cerrar: verificar **0 rutas >260** y que
`_work*` no conserve rutas hacia el nombre de dominio anterior.


## 58 · Biblioteca de casos prácticos IoT del Curso 02 - Aprender IoT (29-12-2026, `FS-048`)

Se creó la biblioteca `Curso 02 - Aprender IoT/Casos prácticos/` a partir de los acervos **Tutoría**
(concursos, residencias y tesis) y **Conferencias** (ponencias, talleres y kits), ambos de solo lectura.
El detalle por caso está en la biblioteca; esta sección resume el estado.

### 58.1 Composición

- **20 casos completos**, cada uno con 7 documentos (`01_ficha_caso.md` … `07_fuentes.md`) e imágenes con
  procedencia: **12 IOT_CONECTADO**, **4 EMBEBIDO_SIN_CONEXION**, **4 POR_CONFIRMAR**.
- **Origen:** 13 de concurso, 2 mixtos (concurso + SS&R/conferencia), 4 de residencia/tesis y 1 de conferencia.
- **128 imágenes** (60 diagramas didácticos generados y 68 imágenes extraídas de fuentes), todas con
  `imagenes/_procedencia.csv`. **70 ideas** de proyecto (60 derivadas de casos + 10 transversales) en
  `90_BANCO_IDEAS.md`.
- **Inventario:** 47 documentos en `_inventario/inventario_fuentes.csv` y **66 candidatos evaluados** en
  `_inventario/candidatos_iot.csv` (incluye `NO_IOT`, `RECURSO` y `POR_CONFIRMAR`); 7 duplicados documentados.
- **Rutas y apoyos:** `00_BASE_CONOCIMIENTO.md`, `00_MAPA_DIDACTICO.md`, `91_RUTAS_PROYECTO.md`,
  `92_BOM_Y_COSTOS.md`, `_inventario/recursos_conferencias.md`, `_inventario/metodologia.md`.
- **Puerta de calidad:** `_inventario/verificar_casos.py` → **0 errores**; verificación en
  `_inventario/verificacion_2026-12-29.txt`.

### 58.2 Casos

| ID | Caso | Origen | Nivel IoT |
|---|---|---|---|
| CP-01 | Grow Advisor | CONCURSO | POR_CONFIRMAR |
| CP-02 | IncubEggs | MIXTO | IOT_CONECTADO |
| CP-03 | MI FAV | CONCURSO | IOT_CONECTADO |
| CP-04 | Tlallinnova | CONCURSO | POR_CONFIRMAR |
| CP-05 | Beat | CONCURSO | IOT_CONECTADO |
| CP-06 | NOMSense | CONCURSO | IOT_CONECTADO |
| CP-07 | SensorVital | CONCURSO | IOT_CONECTADO |
| CP-08 | VelDron | CONCURSO | IOT_CONECTADO |
| CP-09 | Aqua-sense | MIXTO | IOT_CONECTADO |
| CP-10 | IctioMind | CONCURSO | IOT_CONECTADO |
| CP-11 | SIGRI | CONCURSO | IOT_CONECTADO |
| CP-12 | Access | CONCURSO | IOT_CONECTADO |
| CP-13 | BiciPremium | CONCURSO | EMBEBIDO_SIN_CONEXION |
| CP-14 | CycloTime | CONCURSO | EMBEBIDO_SIN_CONEXION |
| CP-15 | Bambú Casa Inteligente (TecnoHouse) | RESIDENCIA_TESIS | IOT_CONECTADO |
| CP-16 | Incubadora IoTec | RESIDENCIA_TESIS | EMBEBIDO_SIN_CONEXION |
| CP-17 | Contador de personas de biblioteca | RESIDENCIA_TESIS | EMBEBIDO_SIN_CONEXION |
| CP-18 | Control autónomo de riego para invernadero | RESIDENCIA_TESIS | POR_CONFIRMAR |
| CP-19 | Sagrado Agave (Industria 4.0) | CONFERENCIA | IOT_CONECTADO |
| CP-20 | TechGuard | CONCURSO | POR_CONFIRMAR |

### 58.3 Hallazgos

- Los patrones de arquitectura recurrentes son: nodo+sensor+app/panel; red de nodos+gateway+nube;
  control local con actuadores; wearable con alertas; domótica por RF; dron con sensores; IIoT de proceso.
- Sensores dominantes: temperatura/humedad, gas, luz, sonido, vibración, pH/oxígeno disuelto, presencia,
  efecto Hall, GPS. Controladores: Arduino, ESP32/ESP8266, Raspberry Pi (gateway), STC-3028/STC-1000.
- El método de ideación observado: dolor local o normativo → vigilancia tecnológica → variable medible →
  flujo dato-decisión-acción → prototipo mínimo → pruebas → modelo de negocio → pitch.
- La conferencia de Tuletto aporta la regla de proceso: «proceso malo + tecnología = proceso malo más rápido»;
  primero se normaliza el proceso, después se instrumenta (IIoT).
- Los casos de salud (MI FAV, Beat) y los de agro/agua (Aqua-sense, IctioMind, Tlallinnova) muestran la
  importancia de la calibración, la autonomía y la privacidad de datos personales.
- La biblioteca debe leerse con sus fuentes; los casos `POR_CONFIRMAR` requieren entrevista o revisión de
  anexos/código para cerrar la arquitectura.

### 58.4 Límites y pendientes

- 4 casos `POR_CONFIRMAR`: Grow Advisor, Tlallinnova, Invernadero y TechGuard (controlador o prototipo no detallados).
- 4 casos `EMBEBIDO_SIN_CONEXION`: BiciPremium, CycloTime, IoTec y Contador; el reto didáctico es añadir
  conectividad (WiFi/BLE/RF) y datos.
- La fuente no siempre tiene memoria (Bambú, Contador) o solo hay ponencia (Sagrado Agave); se
  reconstruyó desde código, SQL o diapositivas y se marcó la confianza.
- No se revisaron a fondo todos los anteproyectos históricos ni videos; el inventario documenta lo revisado.
- Las imágenes extraídas requieren revisión humana antes de publicación; las generadas están marcadas.
- No se tocaron `Simulador/` ni `SKILL/` (solo la copia del conocimiento que exige la regla de negocio).

## 59 · Módulo IoT, Laboratorio Interactivo y Paquete Servidor v3.3.0 (29-12-2026, `FS-049`)

Se integró de extremo a extremo el ecosistema educativo de **IoT y Sistemas Programables** en `Simulador/IoT/`, `Simulador/wiki/` (`f42`–`f51`), `Simulador/api/lib/iot-routes.mjs`, `BDD Design/14_migracion_iot.sql` y el paquete autocontenido `Simulador/Prompts servidor/`.

### 59.1 Corpus visual y documental

- **Curación visual (`tools/curate-iot-images.py`):** **138 imágenes** deduplicadas por SHA-1 y optimizadas (`<= 1280 px`: `AGRO`: 39, `SENS`: 69, `WEAR`: 5, `MCU`: 25; descartadas: 3 ext, 31 baja res, 14 dup, 9 filtro, 0 corruptas) en `Curso 02 - Aprender IoT/Imagenes extraidas/` (`indice_imagenes.csv` UTF-8 sin BOM + `catalogo_imagenes.md`) y copias web en `Simulador/site/media/wiki/iot/` (`manifest.json`).
- **Contenidos en `Simulador/IoT/`:** `README.md`, `GUIA_WIKI_IOT.md`, `CASOS_DE_ESTUDIO.md` (`CP-01`–`CP-20`), `RETOS_ESTUDIANTE.md` (Niveles 1–3), `REPERTORIO_CODIGO.md` (**361 programas** `.ino`/`.py` sanitizados) e `iot-data.js` offline (`file://`).
- **Wiki global (`f01`–`f51`):** **51 artículos** (`46 971` palabras, `1 171` citas, `136` imágenes, `29` animaciones), `wiki/wiki-data.js` (`294 KB`) y `BDD Design/12_migracion_wiki_v3.sql` (`384 KB`, versión `3.3.0`). Se agregaron 3 animaciones CSP-safe: `iot-tres-tanques`, `iot-multi-sensor` e `iot-protocolos-bus`.

### 59.2 Laboratorio IoT, compilador sandbox y animaciones reactivas

- **Frontend (`Simulador/IoT/lab.html`, `iot-lab.css`, `iot-physics.js`, `iot-lab.js`):** 100 % CSP-safe (`0` inline scripts/styles/handlers, `0` `eval()`/`new Function()`), determinista (`mulberry32`), soporte `file://` y servidor, y 2 simulaciones acopladas: **Sistema de Tres Tanques** (evolución de `3Tanques.ino`) y **Estación Multi-Sensor** (`DTH11.ino` + suelo + MQ + LDR).
- **Backend (`Simulador/api/lib/iot-routes.mjs` + `api/server.mjs`):** `POST /api/v1/iot/compile-verify` con sesión, `verifyCsrfAndOrigin`, límites `32 KB`, bloqueo de directivas/módulos peligrosos, soporte `arduino-cli` / `g++` harness / `python3 -I` aislado y fallback determinista transparente cuando no hay compilador nativo.
- **Migración SQL (`BDD Design/14_migracion_iot.sql`):** aditiva e idempotente (`subject_areas.landing_status = 'en_desarrollo'` para `'iot'`, categoría `iot_lab` y alta `iot_lab` en `sim_catalog`, bandera `iot_lab_compiler`).

### 59.3 Verificación local

- `node tools/verify-site.mjs` → **0 problemas** (`25` páginas, `51` artículos wiki, `13` simuladores, `607` claves `site-i18n` en `es`/`en`/`zh`).
- `node --test tests/iot_validation.test.mjs` → **5/5 OK**.
- `node tests/battery_validation.test.mjs` → **48/48 OK**.
- `node --test web/eprix/tests/*.test.mjs` → **15/15 OK**.
- `node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src .` → **0 SIN COBERTURA**.

### 59.4 Ejecución productiva v3.3.0 en servidor Linux (29-12-2026, `FS-050`)

- **Análisis de factibilidad y adecuación del prompt (`PROMPT_SERVIDOR_IOT.md` v1.0 → v1.1):** el prompt original era **no ejecutable tal cual** por dos bloqueantes: (a) `/opt/didaktikos-obf/obf-tools/ofuscacion.config.mjs` estaba desactualizado (sin `IoT/iot-lab.js`, `IoT/iot-physics.js` ni las 3 animaciones `anim-iot-*`), por lo que el JS IoT se habría publicado **en claro**; (b) P7/P8 ofuscaban y publicaban desde `$WORK/staging`, un staging viejo (28-12 19:38, previo a v3.2.0) que `obfuscate-client.mjs` no reconstruye (solo escribe los JS ofuscados), con riesgo de regresión de `$PUB`. Adecuaciones adicionales: `MYSQL_PWD` en lugar de `-p` (`FS-045`); `sudo tee` a `/root/backups`; puertas de fuente **antes** de BD/publicación; `chown superUsuario:www-data` + `640` en lugar de `root:www-data` (evita repetir `FS-039`); `arduino-cli` **diferido** (instalación `curl … master/install.sh | sh` como `root`, `iot-routes.mjs` solo lo detecta como etiqueta, servicio `www-data` con `ProtectHome=true`); `--delete-excluded` con `--include='LICENSE.md'` (`FS-037`); rollback con `rsync --delete`. Manifiesto regenerado solo para las líneas modificadas.
- **Pre-vuelo (`P0–P3`):** `MANIFIESTO_IOT.sha256` → `EXACT=214`, `CRLF_ONLY=39`, `REAL_DIFF=0` (`FS-036`); `sitio/` idéntico a `$SRC` tras `git pull` `2eadac0` (`0` diferencias de contenido); `verify-site.mjs` `0` problemas (`25` páginas, `51` artículos, `13` simuladores, `607` claves `site-i18n`), `iot_validation` `5/5`, batería `48/48`, E-Prix `15/15`, `cobertura.mjs` `0 SIN COBERTURA`, inventario de ofuscación `60/60` presentes.
- **Respaldo (`P4`):** `/root/backups/didaktikos_iot_v33_20261229_085207` (`277M`: `simulador_pre_v33.sql` `2.7M` con «Dump completed», `pub_pre_v33.tgz` `77M`, `src_pre_v33.tgz` `209M`, `nginx_pre_v33.tgz`, `obf_tools_pre_v33.tgz` con bundles Vite).
- **Sandbox (`P5`):** `g++ 15.2.0` y `Python 3.14.4` presentes; `arduino-cli` no instalado (diferido, sin impacto: el motor usa `g++` harness y `python3 -I`).
- **Base de datos y API (`P6–P7`):** migraciones `12` (v3.3.0) y `14` aplicadas como `root` con `MYSQL_PWD` interno del contenedor; `wiki_articles = 51`, `51` versiones `3.3.0` publicadas, `f42–f51 = 10` con versión publicada; `subject_areas.iot` → `en_desarrollo`/`iot.html`; `sim_catalog.iot_lab` activo (`category_group` ampliado con `iot_lab`); bandera `iot_lab_compiler = 1`. `didaktikos-api.service` reiniciado (`active`); `POST /api/v1/iot/compile-verify` → `401 unauthorized` con CSRF y sin sesión (frente a `404` de una ruta inexistente), `/api/v1/wiki/articles` → `51`.
- **Ofuscación y publicación (`P8–P9`):** staging nuevo `/opt/didaktikos-obf/staging_v33` (`rsync -a --delete --delete-excluded`, `FS-040`; `103M`), bundles Vite ofuscados de `vite-builds/` (`FS-012`), **`60/60`** scripts ofuscados (`1086.8K → 1160.7K`, gzip `272.0K → 345.6K`, reporte `obfuscation-v33-20261229_085207.json`), `smoke 5/5 OK` en staging y en `$PUB`; publicación `rsync -rlt --no-o --no-g --delete --delete-excluded --delay-updates` (`0` borrados no `.md`, `155` nuevos, `65` actualizados) que eliminó físicamente `64` `.md` heredados de `$PUB` (`eval/BANCO_PREGUNTAS.md`, `wiki/_backup_pre_v3/`, etc.) conservando `LICENSE.md` y `hexapodo/LICENSE.md`; `$PUB` idéntico al staging; `0` residuos internos; `nginx -t` OK y recarga sin cambios de configuración.
- **Auditoría HTTPS (`P10`):** `21/21` rutas `HTTP 200` (`iot.html`, `IoT/lab.html`, `IoT/*.js`, 3 animaciones IoT, `wiki-data.js` con `f51`, `site/media/wiki/iot/manifest.json`, API wiki `f42`/`f51`, `hexapodo/LICENSE.md`), `14/14` rutas internas `HTTP 403` (`Prompts servidor/`, `api/`, `BDD Design/`, `Conocimiento acumulado/`, `tools/`, `tests/`, `.agents/`, `IoT/*.md`, `eval/data/`, `GEMINI.md`, `wiki/tools/`), CSP `script-src 'self'` intacta, `IoT/iot-lab.js` servido con banner SPDX y ofuscado, `0` inline en `IoT/lab.html`, `0` Google Fonts.

**Estado:** `[DESPLEGADO EN PRODUCCIÓN · v3.3.0]` (29-12-2026, `https://www.didaktikos.com.mx`). Pendiente opcional: `arduino-cli` versionado con checksum para `www-data` si se decide compilar realmente para AVR.

### 59.5 Cierre de pendientes: `arduino-cli` v1.6.1 AVR real (Uno/Mega/Nano), symlinks y dimensionamiento (29-12-2026, `FS-051`)

- **Symlinks `root` en `$SRC`:** corregidos con `chown -h superUsuario:superUsuario` los `32` symlinks (`0` archivos regulares) en `escaner/node_modules/.bin/` (`16`) y `SimuCANBus/node_modules/.bin/` (`16`). Auditoría final: `0` rutas propiedad de `root` en `/var/www/simulador`.
- **Instalación aislada y verificada (`arduino-cli` v1.6.1):** descargado desde GitHub Releases sin `curl | sh`, validado SHA-256 (`dfc19ec8da960ac5ab8b527a8964ce1ba9252b29bf025971c496efc3294f24c4`), binario en `/usr/local/bin/arduino-cli` (`41M`, `0755 root:root`). Directorios `data`/`user`/`downloads` y `arduino-cli.yaml` aislados en `/opt/arduino-cli` (`root:www-data`, `0750`/`0640`, `388M` con `arduino:avr@1.8.8` y caché de descargas purgada) para operar bajo `ProtectHome=true` y `ProtectSystem=strict`. `provision-iot-sandbox.sh` actualizado a este método reproducible.
- **Compilación AVR real y hardening (`api/lib/iot-routes.mjs`, `api/server.mjs`):** `AVR_BOARDS` permite `uno` (`arduino:avr:uno`), `mega` (`arduino:avr:mega`) y `nano` (`arduino:avr:nano`), rechazando cualquier otro valor con `invalid_board`. Se envuelve la función del alumno en un sketch `sketch/sketch.ino` (`buildTanksAvrSketch` / `buildMultiAvrSketch`), se compila con `--jobs 1 --no-color` y entorno mínimo (`SAFE_ENV` sin variables de `api.env`), se parsea uso real de Flash/RAM (`avrMetrics` + diagnóstico legible) y se mantiene el harness `g++` + `python3 -I`. Se endureció `FORBIDDEN_CPP_RE` (`asm`/`__asm__`, `#include` con ruta absoluta o `..`), se añadió `iotCompileLimiter = new RateLimiter(8, 60_000)` por usuario (`429 rate_limited`) y guarda `MAX_CONCURRENT_COMPILES = 1` (`429 compiler_busy`). Permisos preservados: `superUsuario:www-data 640`.
- **Respaldo:** `/root/backups/didaktikos_arduino_cli_20261229_090318` (`api/server.mjs`, `api/lib/iot-routes.mjs`, `tests/iot_validation.test.mjs`).
- **Benchmark empírico como `www-data` (`HOME=/nonexistent`):** `uno` `1.09s` / `42.7 MB` RSS (`1524/32256 B` Flash, `188/2048 B` RAM); `mega` `1.08s` / `42.8 MB` RSS (`1864/253952 B` Flash, `188/8192 B` RAM); `nano` `1.15s` / `40.3 MB` RSS (`1524/30720 B` Flash, `188/2048 B` RAM).
- **Verificación:** `sudo -u www-data env HOME=/nonexistent node --test tests/iot_validation.test.mjs` → **`8/8 OK`**; `verify-site.mjs` → **`0` problemas**; `battery_validation.test.mjs` → **`48/48 OK`**; `eprix` → **`15/15 OK`**. Servicio `didaktikos-api.service` reiniciado (`active`, `0` errores en `journalctl`); HTTPS: `403` sin CSRF, `401` con CSRF sin sesión, `404` ruta inexistente, `200` `iot.html`, `51` artículos wiki API.
- **Línea base del servidor observada:** `1` vCPU, `1962 MiB` RAM (`889 MiB` disponibles; swap `128 MiB` al 100 %), disco `15 GB` (`11 GB` usados, `3.4 GB` libres = `76 %`; `/root/backups` `966M`, `/opt/didaktikos-obf` `674M`, Docker `615M`, `$SRC` `550M`, `/opt/arduino-cli` `388M`, `$PUB` `103M`). Dimensionamiento recomendado: **2 vCPU / 4 GB RAM (+2 GB swap) / 40 GB SSD** para producción holgada con compilación concurrente futura (mínimo operativo sin picos: `2 vCPU / 4 GB RAM / 30 GB SSD`).

**Estado:** `[DESPLEGADO EN PRODUCCIÓN · v3.3.0 + arduino-cli AVR real]` (29-12-2026).

## 60 · Paquete de Prompt Servidor v3.4.0: Corrección UTF-8/Mojibake + 20 Simuladores `CP-01`–`CP-20` (01-01-2027, `FS-052`, `FS-053`)

Se preparó el paquete completo y ejecutable para servidor en `Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/` (preservando sin modificar el paquete histórico v3.3.0 en `Prompts servidor/` raíz). **No se ejecutaron cambios sobre el código de aplicación, MariaDB viva ni `/var/www/didaktikos-prod`.**

- **Diagnóstico forense `FS-052` (mojibake activo en MariaDB):** `GET http://127.0.0.1:4000/api/v1/wiki/articles` devuelve **`154` campos JSON doblemente codificados** (`icon_emoji`, `title`, `didactic_summary`, `citations_json`; `100/102` `title`/`didactic_summary`) y `markdown_body` corrupto en los **`51/51` artículos** (ej. `f42`: `didÃ¡ctico`, `mediciÃ³n`, `conversiÃ³n`, `histÃ©resis`). Prueba de control: `wiki/articles/*.md`, `wiki/wiki-data.js`, `/var/www/didaktikos-prod/`, `api/lib/mariadb-client.mjs` (`UTF8MB4_UNICODE_CI = 224`) y `/api/v1/areas` (`13_migracion_areas_landing.sql`, con `SET NAMES utf8mb4;`) están **limpios**. Causa raíz: `BDD Design/12_migracion_wiki_v3.sql` (y `wiki/tools/sync-wiki-db.mjs`) carece de `SET NAMES utf8mb4;` (igual que `07`, `08`, `09_migracion_modulo_profesor.sql`, `09_piloto_psicometrico.sql` y `10_diagnostico.sql`), y `dbq()` en el prompt v3.3.0 omitió `--default-character-set=utf8mb4`. Además, `simulador_schema_actual.sql` presenta `22` líneas / `36` coincidencias mojibake en comentarios DDL.
- **Punto ciego de auditoría `FS-053`:** `.agents/skills/ddktks-ofuscate/scripts/cobertura.mjs` omite `"IoT"` en `CLIENT_ROOTS`, dejando invisibles ante la puerta de cobertura los JS futuros en `IoT/`.
- **Artefactos generados en `Prompts servidor/v3.4_utf8_y_simuladores_cp01_cp20/` (`11` archivos UTF-8 sin BOM + manifiesto SHA-256):**
  - `PROMPT_SERVIDOR_V34_UTF8_Y_CP01_CP20.md` — Prompt maestro ejecutable (`P0`–`P12`) dimensionado para `1` vCPU / `1962 MiB` RAM (swap lleno) / `3.4 GB` libres: `20` módulos JS vanilla ligeros (`IoT/sims/cp01-*.js`..`cp20-*.js`), `IoT/cases/cp-catalog.js`, `IoT/cases/sim-registry.js`, `api/lib/iot-cp-harnesses.mjs` (compatible `arduino:avr@1.8.8` `uno`/`mega`/`nano`, `g++` harness, `python3 -I`, `SAFE_ENV`, `MAX_CONCURRENT_COMPILES = 1`), sección «Cómo funciona el caso de estudio» con los 3 diagramas verificados (`missing=0`) de `site/media/wiki/iot/` y remediación UTF-8.
  - `ANALISIS_RECURSOS_PROMPT_ANTERIOR.md` — Auditoría recurso por recurso de `Prompts servidor/` v3.3.0 (reutilizar, actualizar, referencia, no reutilizar).
  - `DIAGNOSTICO_UTF8_MOJIBAKE.md` — Evidencia forense, auditoría de `SET NAMES utf8mb4;` en todas las migraciones y plan de remediación sin pérdida de emojis.
  - `CATALOGO_TECNICO_CP01_CP20.json` (`102 KB`) y `ESPECIFICACION_SIMULADORES_CP01_CP20.md` (`59 KB`) — Fichas completas de los 20 casos extraídas de `IoT/iot-data.js` y `site/media/wiki/iot/manifest.json`.
  - `scripts/audit-db-mojibake.py`, `scripts/audit-db-mojibake.sql`, `scripts/verify-cp-coverage.mjs`, `sql/15_migracion_iot_cp20_template.sql`, `nginx/CHECKLIST_NGINX_V34.md` y `MANIFIESTO_V34_PROMPT.sha256`.

**Estado:** `[DESPLEGADO EN PRODUCCIÓN · v3.4.0]` (01-01-2027, `https://www.didaktikos.com.mx`).

### 60.1 Ejecución productiva v3.4.0, swap 2 GB y auditoría de ciberseguridad (01-01-2027, `FS-052`, `FS-053`, `FS-054`)

- **Resize y swap (`FS-054`):** servidor redimensionado a `1 vCPU / 3910 MiB RAM / 20 GB SSD`. Swap ampliada de `128 MiB` a **`2048 MiB`** (`/swapfile`, `600 root:root`, persistente en `/etc/fstab`) con `/etc/sysctl.d/99-didaktikos-swap.conf` (`vm.swappiness=10`, `vm.vfs_cache_pressure=50`). Post-despliegue: `2801 MiB` RAM disponible, `0 MiB` swap usado, `5.9 GB` SSD libres (`69 %`).
- **Respaldo previo (`P1`):** `/root/backups/didaktikos_v34_20270101_232451` (`260M`: `simulador_pre_v34.sql` con «Dump completed» usando `--default-character-set=utf8mb4`, `pub_pre_v34.tgz`, `src_pre_v34.tgz`, `obf_cfg_pre_v34.tgz`).
- **Remediación UTF-8 / mojibake (`FS-052`):** auditoría sobre `424` columnas textuales en tablas base detectó exactamente `7` columnas afectadas (`wiki_article_versions.title/didactic_summary/markdown_body/citations_json/changelog_note`, `wiki_articles.icon_emoji` y `feature_flags.description` fila `eval_banco_v2`). Se corrigió `wiki/tools/sync-wiki-db.mjs` (`SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; SET CHARACTER SET utf8mb4;` + conteo dinámico `51 artículos / 29 animaciones`), se agregó `SET NAMES utf8mb4` a `07`, `08`, `09_migracion_modulo_profesor.sql`, `09_piloto_psicometrico.sql` y `10_diagnostico.sql`, se regeneró y re-aplicó `12_migracion_wiki_v3.sql`, y se corrigieron `feature_flags.eval_banco_v2` y `changelog_note` `3.3.0`. Verificación en `GET https://www.didaktikos.com.mx/api/v1/wiki/articles`: **`0` campos con mojibake**; `f42` limpio (`Resumen didáctico.`, `medición`, `conversión`, `histéresis`). *(Pendiente cosmético no bloqueante: `22` comentarios DDL históricos en `information_schema`.)*
- **20 simuladores `CP-01`–`CP-20` + backend AVR:** implementados `IoT/cases/sim-registry.js`, `IoT/cases/cp-catalog.js` (`99.9 KB`, datos puros `file://`), `20` módulos distintos `IoT/sims/cp01-*.js`..`cp20-*.js` (física `mulberry32`, sliders, `fail-safe`, SVG CSP-safe sin `innerHTML`), `IoT/lab.html` / `iot-lab.css` / `iot-lab.js` enriquecidos (enrutado `?case=CP-XX`, selector AVR `uno`/`mega`/`nano`, sección «Cómo funciona el caso de estudio» con 3 diagramas verificados y lightbox CSP-safe, búsqueda/filtros), `api/lib/iot-cp-harnesses.mjs` + `api/lib/iot-routes.mjs` (whitelist `tres_tanques`, `multi_sensor`, `cp01`–`cp20`), `site/js/site-i18n.js` (`625` claves `es`/`en`/`zh`) y `BDD Design/15_migracion_iot_cp20.sql` (`iot_cp_simulators = 1`).
- **Cobertura y ofuscación (`FS-053`):** `cobertura.mjs` ahora incluye `"IoT"` en `CLIENT_ROOTS` (`0 SIN COBERTURA`, `ALLOWLIST 56`, `OPCIONAL 25`, `EXCLUIDO 17`). Staging limpio `/opt/didaktikos-obf/staging_v34`: **`81` scripts ofuscados** (`1244.5K → 1400.9K`, gz `330.6K → 426.0K`, reporte `obfuscation-v34-20270101_233351.json`), `smoke 5/5 OK` en staging y `$PUB`.
- **Puertas QA verificadas:** `verify-site.mjs` `0` problemas (`631` claves HTML, `25` páginas, `51` artículos wiki); `verify-cp-coverage.mjs` `20/20`; `battery_validation.test.mjs` `48/48`; `eprix` `15/15`; `iot_validation.test.mjs` (`www-data`) `8/8`; `iot_cp20.test.mjs` (`www-data`, compilación real `arduino-cli` AVR + `g++` + `python3 -I`) `23/23` (`CP-05` ajustado HRV para pasar `risk_escalation` de forma robusta; `20/20` starters `100/100`).
- **Auditoría de ciberseguridad (01-01-2027):**
  - *Fortalezas confirmadas:* UFW activo (`deny incoming`, solo `22`/`80`/`443`/`41641/udp Tailscale`); `fail2ban` y `unattended-upgrades` activos; SSH (`permitrootlogin prohibit-password`, `passwordauthentication no`, `maxauthtries 3`, `x11forwarding no`); MariaDB Docker en `127.0.0.1:3306` (`Privileged=false`, `User=65532`, `CapAdd=[]`); `didaktikos-api` como `www-data` con `PrivateTmp=yes`, `ProtectHome=yes`, `ProtectSystem=strict`, `NoNewPrivileges=yes`, `api.env` `640 root:www-data`, `api/*.mjs` `640 superUsuario:www-data`, `/opt/arduino-cli` `750/640 root:www-data`, `0` archivos `root` en `$SRC`; `0` secretos embebidos y `0` `eval()`/`innerHTML` en `IoT/`; `7/7` cabeceras HTTPS (`HSTS`, `CSP` estricta sin `'unsafe-inline'`, `nosniff`, `SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`); `14/14` rutas públicas `200`, `16/16` internas `403`, `compile-verify` `403` sin CSRF / `401` sin sesión, solo `LICENSE.md` y `hexapodo/LICENSE.md` en `$PUB`.
  - *Recomendaciones futuras de endurecimiento:* fijar `MemoryMax=1G`, `CPUQuota=80%` y `CapabilityBoundingSet=` mínimo en `didaktikos-api.service`; revisar `RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX` en la unidad (verificado `~` en salida systemd); considerar `2 vCPU` si crece la concurrencia de compilación AVR; limpiar opcionalmente los `22` comentarios DDL históricos.

> **Auditoría G14 (02-01-2027).** Los 21 nodos y 21 aristas anunciados en el grafo para esta ejecución no se materializaron en el catálogo; cifras reales y deuda en §63.5.

## 61 · Paquete de Prompt Servidor v3.5.0: Globo Feedback + M3 Chips, i18n Total, Tours y Contador Landing (02-01-2027, `FS-055`)

Se generó el paquete mejorado para ejecución en servidor en `Prompts servidor/v3.5_feedback_i18n_tour_y_visitas/` (preservando intactos v3.3.0 y v3.4.0). **Sin cambios sobre código de aplicación, MariaDB viva ni `/var/www/didaktikos-prod`.**

- **Hallazgos reales incorporados (`DIAGNOSTICO_I18N_Y_TOURS_V35.md`):**
  - **Tours (`FS-055`):** `site/js/tour-engine.js` (`KNOWN_KEYS`) solo lista `12` tours y omite `"hexapodo_cnn"` (registrado en `tour-defs.js`); además `IoT/lab.html` (`tres_tanques`, `multi_sensor` y los `20` `CP-01`–`CP-20`) no carga `tour-engine.js`/`tour-defs.js`/`tour-i18n.js` (`site/diag/falla.html` y `editor.html` tampoco).
  - **Brechas i18n reales (`es`/`en`/`zh`):** `hub-dashboard.js` (`26` literales ES), `site/diag/diag.js` (`0` `t()`, `20` literales ES), `IoT/` (`iot-lab.js`, `cp-catalog.js`, `sims/cp01..cp20*.js`), `unirse.js` (`0` `t()`, `6`), `profesor/profesor.js` (`0` `t()`, `5` + **1 `<strong style="...">` inline generado en JS**), `login.js` (`5`), `eval/piloto.js` (`0` `t()`, `2`). `wiki/wiki.js` está limpio (UI trilingüe; `.md` español canónico). `hexapodo`, `eprix`, `SimuCANBus` y `escaner` ya escuchan `sim:langchange`/`simulador_lang`.
  - **Activos reutilizables:** tabla `maintenance_tickets`, `roles` (`8` roles incl. `mantenimiento`), `institutions` (`ITZ MX`, `ITP MX`, `UTS CN`) + `campuses` (`state_region`, `country_code`), `18` usuarios, `57` sesiones. No existe base local GeoIP `.mmdb` ni `CF-IPCountry` en Nginx (se planifica estrategia honesta `institutions` + `.mmdb` offline opcional, cero IPs en claro).
- **Artefactos creados (`Prompts servidor/v3.5_feedback_i18n_tour_y_visitas/`):** `PROMPT_SERVIDOR_V35_FEEDBACK_I18N_TOUR_VISITAS.md` (v1.1, `P0`–`P13`), `DIAGNOSTICO_I18N_Y_TOURS_V35.md`, `ESQUEMA_Y_CONTRATOS_V35.md`, `PLAN_TRADUCCION_WIKI_51_ARTICULOS.md` (`46 971` palabras, `1 171` citas, `29` `:::anim`, payloads lazy `wiki-data-en.js`/`wiki-data-zh.js` + corrección `?lang=` en `api/server.mjs`), `sql/16_migracion_feedback_y_visitas_template.sql` y `MANIFIESTO_V35_PROMPT.sha256`.
- **Decisiones cerradas (02-01-2027):** (1) **Cero acceso anónimo** en feedback (solo usuarios autenticados, `401` sin sesión); (2) **Plan de traducción trilingüe de los 51 artículos del Wiki** incluido (`wiki_article_versions` ya tiene `lang_code ENUM('es','en','zh')` y unique key, sin cambios DDL); (3) **Solo datos verificados** en contador/`visitas.html` (**sin** GeoIP `.mmdb` ni descargas externas para mantener el sitio ligero).

**Estado:** `[LISTO PARA EJECUTAR EN SERVIDOR · v3.5.0 NO DESPLEGADO AÚN]` (02-01-2027).

### 61.1 Ejecución productiva v3.5.0 (02-01-2027, `FS-055` resuelta)

- **Respaldo previo y migración BD:** `/root/backups/didaktikos_v35_20270102_002823` (`261M`: `simulador_pre_v35.sql` con «Dump completed», `pub_pre_v35.tgz`, `src_pre_v35.tgz`). Aplicada `BDD Design/16_migracion_feedback_y_visitas.sql` (`23` chips M3 trilingües en `feedback_chips`, `site_feedback`, `feedback_chip_links`, `site_visit_events`, `global_feedback_widget=1`, `landing_visit_counter=1`).
- **Globo universal de feedback + M3 Chips (`site/css/m3-chips.css`, `feedback-widget.css/js`, `feedback-panel.js`, `api/lib/feedback-classifier.mjs`, `feedback-routes.mjs`):** inyectado en las **26 páginas HTML**. Exige sesión activa (`401` anónimo; sin sesión muestra solo *Assist Chip* de inicio de sesión), captura exclusivamente usuario de sesión + comentario, clasifica de forma determinista (`es`/`en`/`zh` + Jaccard duplicados), genera M3 Chips vanilla y permite triaje por institución y promoción en 1 clic a `maintenance_tickets`.
- **Contador exclusivo en `index.html` + `visitas.html` (`api/lib/stats-routes.mjs`, `site/js/visitas.js`, `site/css/visitas.css`):** contador de usuarios y visitas presente únicamente en `index.html`; `visitas.html` (registrada en `HTML_PAGES`) muestra agregados verificados por país, estado/región y universidad (`institutions`/`campuses`) + conteo público deduplicado por HMAC diario (`geo_source='unknown'`), sin descargas GeoIP ni IPs en claro.
- **Tours (`FS-055` resuelta) y remediación i18n/CSP:** `"hexapodo_cnn"` e `"iot_lab"` añadidos a `KNOWN_KEYS` en `tour-engine.js`; tour `iot_lab` registrado y cableado en `IoT/lab.html`; eliminados los `7` `style=` inline en `profesor/profesor.js`; paridad `es`/`en`/`zh` verificada (`656` claves `site-i18n`, `255` `tour-i18n`) con `audit-i18n-gaps.mjs` (`0` brechas).
- **Wiki trilingüe (`51 × 3 = 153` versiones):** traducidos los `51` artículos a `wiki/articles/en/*.md` y `wiki/articles/zh/*.md`, validados al `100 %` con `tools/verify-wiki-i18n.mjs` (`102` archivos), empaquetados como carga perezosa (`wiki-data-en.js` `282 KB`, `wiki-data-zh.js` `267 KB`, excluidos de ofuscación), importados vía `BDD Design/17_migracion_wiki_i18n.sql` (`es=51`, `en=51`, `zh=51` en MariaDB) y corregido `?lang=` en `api/server.mjs` (`GET /api/v1/wiki/articles?lang=` y `/:code?lang=` con fallback `COALESCE`).
- **Ofuscación, publicación y verificación HTTPS:** `84` archivos JS ofuscados en `/opt/didaktikos-obf/staging_v35` (`1277.7K → 1441.3K`, `smoke 5/5 OK` en staging y `$PUB`), `verify-site.mjs` `0` problemas (`26` páginas), `cobertura.mjs` `0 SIN COBERTURA`, `v35_feedback_stats.test.mjs` `4/4`, `battery_validation` `48/48`, `eprix` `15/15`, `iot_validation` `8/8`. En HTTPS productivo: `200` en `visitas.html`/`m3-chips.css`/`feedback-widget.js`/`visitas.js`/`wiki-data-en.js`/`wiki-data-zh.js`, `403` en rutas protegidas, `403/401` en `/api/v1/feedback` sin CSRF/sesión y `51/51` artículos con `fallback=0` en `es`, `en` y `zh`.

> **Auditoría G14 (02-01-2027).** Los 5 nodos y 6 aristas previstos para esta ejecución no están en el catálogo; deuda y conteo real en §63.5.

## 62 · Paquete de Prompt Servidor v3.6.0 (v2.0): Navegación Universal al Portal sin Logout y Eliminación del Piloto Psicométrico (02-01-2027, `FS-056`)

- Generado y verificado forensemente (v2.0) en `Prompts servidor/v3.6_navegacion_y_eliminar_piloto/` (**sin cambios en código vivo ni `$PUB` todavía**; producción permanece en `v3.5.0` / `e3a3cb5`).
- **Hallazgos verificados (`DIAGNOSTICO_NAVEGACION_Y_PILOTO_V36.md` v2.0):**
  - `web/index.html`, `web/eprix/eprix.html` (`eprix.js`), `SimuCANBus/dist/index.html` (`src/App.tsx`), `SimuCANConnect/index.html` y `escaner/dist/index.html` (`src/App.tsx`) carecen de enlace directo a `index.html` (y los 4 últimos también a `hub.html`); `visitas.html` carece de `hub.html` directo para sesiones activas.
  - **`site/js/login.js` no redirige si ya hay sesión activa:** al volver a `index.html` o a las 5 páginas de área, los enlaces `login.html?next=...` mandaban de regreso al formulario de login. Se incorporó en v2.0 la reescritura en `site/js/session.js` y el auto-redirect en `login.js`.
  - **`SimuCANBus/vite.config.ts` y `escaner/vite.config.ts` omiten los tags v3.5.0** (`m3-chips.css`, `feedback-widget.{css,js}`, `didaktikos-csp-overrides.css`); recompilar sin actualizarlos borraría el globo de feedback y exige refrescar `/opt/didaktikos-obf/vite-builds/`.
  - **`site/diag/*.html` usa `alias /diag/` (`FS-029`):** `../index.html` y `../hub.html` **son correctos** en HTTPS; v2.0 corrige el plan para normalizar los 4 tags v3.5.0 (`../../` → `../`).
  - **Piloto Psicométrico (`eval/piloto.html`):** existen datos reales en MariaDB (`piloto_formas=5`, `piloto_forma_items=297`, `piloto_aplicaciones=4`, `piloto_respuestas=7` + 2 vistas) — **no `DROP TABLE`**, respaldo obligatorio en `P0`. Corregido el nombre de `GATED` en `verify-site.mjs` (`HTML_PAGES 26→25`, `GATED 11→10`, `ALLOWLIST 59→58`, ofuscados `84→83`). Protegidos `web/eprix/*`, `hub-dashboard.js:153` y `eval-bank-v2.mjs:180`.

### 62.1 Ejecución productiva v3.6.0 (02-01-2027, `FS-056` resuelta)

- **Respaldo previo (`P0`):** `/root/backups/didaktikos_v36_20270102_015147` (`262M`: `simulador_pre_v36.sql` `3.5M` con «Dump completed», `pub_pre_v36.tgz`, `src_pre_v36.tgz`).
- **Navegación universal al portal/menú sin logout:**
  - Añadidos enlaces de retorno a `index.html` y `hub.html` en `web/index.html`, `SimuCANConnect/index.html`, `web/eprix/eprix.js` (recompilado `eprix.bundle.js`), `SimuCANBus/src/App.tsx` + `translations.ts`, `escaner/src/App.tsx` + `i18n.ts` (con confirmación en Modo Examen) y `visitas.html` (`hub.html` con `[data-session-member]`).
  - Actualizados `SimuCANBus/vite.config.ts` y `escaner/vite.config.ts` para preservar los tags v3.5 (`m3-chips.css`, `feedback-widget.{css,js}`, `didaktikos-csp-overrides.css`); recompilados `tsc --noEmit && vite build` y refrescados en `/opt/didaktikos-obf/vite-builds/`.
  - Normalizados los 4 tags v3.5 en `site/diag/{index,falla,editor,arbol}.html` (`../../` → `../`) bajo `alias /diag/`.
  - Preservación de sesión sin re-login: `site/js/session.js` (`applySessionUI`) reescribe `a[href*="login.html?next="]` al destino directo si hay sesión activa, y `site/js/login.js` auto-redirige si `currentUser()` es válido.
- **Eliminación total del Piloto Psicométrico:** retirados `eval/piloto.{html,js,css}`, `api/lib/piloto-routes.mjs`, `tools/{export-piloto,import-piloto-formas,piloto-formas-test,piloto-diag-e2e}.mjs`, enlaces en `hub.html` (`38` + tarjeta `demo_piloto`), `eval/index.html`, `site/diag/index.html`, 24 líneas `*_piloto*` en `site/js/site-i18n.js`, `handlePilotoRoutes` en `api/server.mjs`, `eval/piloto.html` en `tools/verify-site.mjs` (`HTML_PAGES` `26→25`, `GATED` `11→10`) y `eval/piloto.js` en `ofuscacion.config.mjs` (`ALLOWLIST` `59→58`). Conservadas las tablas históricas `piloto_*` en MariaDB.
- **Puertas QA, ofuscación y HTTPS:** `verify-site.mjs` `0` problemas (incluyendo regla de retorno universal en 12 módulos), `cobertura.mjs` `0 SIN COBERTURA`, `audit-i18n-gaps.mjs` `0` brechas (`648` `site-i18n`, `255` `tour-i18n`), `verify-wiki-i18n.mjs` `102/102`, `v35_feedback_stats` `4/4`, `battery` `48/48`, `eprix` `15/15`, `iot_validation` `8/8`. Ofuscados `83` scripts (`1267.6K → 1424.4K`, `smoke 5/5 OK`), `404` confirmado en `/eval/piloto.{html,js,css}` y `/api/v1/piloto/formas`, `0` archivos `root`.

> **Auditoría G14 (02-01-2027).** Los conteos declarados en el grafo (`584` nodos / `809` aristas) no coinciden con el catálogo real (`558` / `782`; `763` IDs únicos, `19` IDs duplicados). La deuda y la corrección están en §63.5 y en `Conocimiento_acumulado_grafos.md` §7.4.

---

## 63 · Cierre de activos, propiedad intelectual y duplicados (02-01-2027)

**Motivo.** Revisión de cierre de `Notas del curso/` y `Simulador/` tras detectar que las cuatro copias de `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/` no coincidían. No se eliminó ningún archivo de los acervos: se documenta su estado y la decisión pendiente.

### 63.1 Copias y estado del simulador

La copia de `Simulador/` era la más reciente (conocimiento 2.35, grafo 2.36, fallas 1.14, lógica 2.3); la raíz conservaba 2.33, 2.33, 1.12 y 2.1. El nodo raíz era un subconjunto estricto de Simulador salvo `version`/`fecha`: faltaban §60–§62 y el grafo actualizado. La base canónica para este cierre fue, por tanto, la copia de `Simulador/`, replicada luego a la raíz y a la inversa. Las cuatro parejas deben quedar con SHA-256 idéntico (ver §63.5).

En `Curso 04 - Aprender Electromovilidad/Notas del curso` hay **148 archivos / 34,73 MB**. En `Simulador` hay **8 258 archivos / 275,49 MB** sin `.git`. Ya no existen `Simulador/rea/`, el proyecto C# ni `bin/`/`obj/`; `rea.cmd` es un wrapper huérfano. El proyecto C# retirado usaba el nombre de ensamblado ajeno `SynapticsPointingDeviceDriver`: no se ejecutó y no se incorpora como activo vigente. El simulador que se conserva es la aplicación web de F33; el análisis histórico de §21.3 permanece.

### 63.2 Patente CN208507066U y titularidad

| Dato | Patente publicada | Memoria técnica en español |
|---|---|---|
| Número | `CN208507066U` | Sin número de publicación |
| Solicitud | `201721646858.0`, presentada 2017-12-01 | — |
| Concesión | 2019-02-15 | — |
| Título | «一种电动汽车动力系统实训台» | Banco de prácticas para sistema de propulsión de vehículos eléctricos |
| Titular | Jinan Yingchuang Tianyuan Education Technology | Liu Xinlei |
| Inventores | Liu Xinlei, Chen Jian, Yang Jinliang, Ma Ruike | Liu Xinlei, Ma Ruike, Qiu Tianyu |

Las dos piezas del expediente F34 **no coinciden** en titularidad ni en inventores. La patente publicada atribuye la titularidad a una empresa de Jinan; la memoria en español la atribuye a Liu Xinlei. Conclusión: no hay evidencia documental de que el ITZ sea titular; cualquier práctica, réplica o transferencia requiere licencia, cesión o convenio con el titular. El estado legal no se verificó ante IMPI/CNIPA.

### 63.3 Duplicados detectados (sin eliminar)

Auditoría SHA-256 del 02-01-2027 sobre `Notas del curso` y `Carreras`: **36 grupos exactos, 7,16 MB recuperables**.

| Categoría | Grupos | MB recuperables | Decisión |
|---|---:|---:|---|
| Planos SolidWorks contra la carpeta china `刘老师  实验台三维图纸` | 22 | 5,29 | Pendiente de decisión |
| Imágenes repetidas (`9.png`, vistas de base, foto de referencia) | 4 | 0,03 | Pendiente de decisión |
| PDFs comunes Industrial/Sistemas | 9 | 1,49 | Conservar hasta decidir consolidación |
| `Form6.frx` = `Form10.frx` | 1 | 0,35 | **No eliminar**: recursos de formularios |
| **Total** | **36** | **7,16** | **Ningún archivo eliminado en esta ejecución** |

`Page6.resx`, `Page7.resx` y `Page8.resx` son recursos del proyecto y tampoco se eliminan. La limpieza de duplicados y la eventual consolidación de los 9 PDFs comunes quedan como decisión documentada, no como acción ejecutada.

### 63.4 Pendientes

1. Definir licencia, cesión o convenio para el banco patentado y para los demás desarrollos de `Notas del curso`.
2. Decidir si se eliminan los duplicados y si los 9 PDFs comunes se consolidan; conservar los recursos de formularios.
3. Actualizar el DOCX `Integracion_Especialidad_ISIC.docx` con los activos disponibles; no se regeneró en este cierre.
4. Completar la deuda de G14 descrita en §63.5.

### 63.5 Integridad de G14

El catálogo real antes de este cierre era **558 nodos, 782 filas de arista y 763 IDs únicos**. El frontmatter declaraba **584 / 809**, que equivalen a sumar **26 nodos y 27 aristas** de §60–§61 que no fueron materializados en el catálogo. Además había **19 IDs de arista duplicados**: `E14-R01..R18` (dos series distintas) y `E14-LM12` (dos aristas). No había referencias a nodos inexistentes, relaciones inválidas ni huérfanos.

Corrección aplicada en el grafo: se renombraron los 19 IDs de la serie de plataforma a `E14-PLAT01..18` y `E14-PLAT19`; se añadieron **9 nodos y 8 aristas** de este cierre; y se fijaron los conteos reales en **567 nodos / 790 aristas**. La deuda de 26 nodos y 27 aristas de §60–§61 no se completa en esta pasada y queda declarada. El validador `_work/validate_acumulados.py` se endureció para comparar frontmatter contra catálogo y detectar IDs duplicados. El detalle técnico está en `Conocimiento_acumulado_grafos.md` §7.4 y en `fallas_y_soluciones.md` FS-057/FS-058.

**Estado final:** las cuatro copias quedan sincronizadas byte a byte; no se ejecutó ningún binario ni se modificó el sitio. Fuentes: F34 (patente y memoria) y F42·§63 (auditoría de archivos y revisión de G14).

---

## 64 · Manual completo de electromovilidad: 12 bloques y 188 figuras (02-01-2027)

**Motivo.** Cerrar el paso del manual de dos mazos (Tomo 1) al manual que cubre los diez mazos del seminario y que integra en el texto las 188 imágenes caracterizadas.

### 64.1 Estructura vigente

| Bloque | Tema | Figuras | Fuente |
|---|---|---:|---|
| U0 | Bienvenida y contexto institucional | 0 | F5 |
| U1 | Conceptos y taxonomía de los VNE | 11 | F1·s01–s15 |
| U2 | Los «Tres Eléctricos» y tecnologías clave | 4 | F1·s16–s21 |
| U3 | Estructura y funcionamiento del vehículo | 19 | F37 |
| U4 | Batería de potencia | 40 | F32 |
| U5 | BMS y balanceo de celdas | 10 | F35 + F40 |
| U6 | Fundamentos de electricidad y electrónica | 26 | F2 |
| U7 | Sistema de alta tensión y seguridad | 9 | F38 |
| U8 | Vehículos de baja velocidad | 21 | F39 |
| U9 | Historia, mercado y política | 10 | F1·s22–s40 |
| U10 | Modelos y marcas | 22 | F3 |
| A | Perfil profesional y proyectos del ponente | 16 | F4 |
| **Total** | | **188** | |

### 64.2 Convención de figuras

- Numeración por unidad `Figura {unidad}.{n}`; apéndice `Figura A.n`.
- Pie `Figura N.M — nombre`; referencia obligatoria en el texto `(véase la Figura N.M)`; índice de figuras al frente.
- Resultado verificado: **188 figuras = 188 pies = 188 referencias** (más 1 ejemplo en «Cómo usar»), **22 encabezados H1** y PDF de **131 páginas**.
- Las figuras provienen de las **188 fotografías base** de `Imagenes caracterizadas/` (no de las 720 estilizadas; §50).

### 64.3 Implementación y verificación

| Pieza | Detalle |
|---|---|
| `_trabajo/extraer_nuevos_decks.py` | python-pptx: texto, tablas y notas de F32, F35, F37, F38, F39 y F40 → `corpus_nuevos_decks.md` (225 296 bytes) |
| `_trabajo/preparar_figuras.py` | Solo hijos directos de cada deck (excluye subcarpetas de estilos); convierte 8 `.webp`→PNG con Pillow; `inventario_figuras.json` (188 registros) |
| `build_manual.py` | `FigMan`: numeración por unidad, `peek_num()` para la referencia previa y `place()` que inserta imagen (ancho ≤5,4" o alto ≤4,6"), pie y contador |
| Identidad | Tokens Didaktikos: 5 colores `--ddk-*`, Bruno Ace/Fredoka/Nunito, cajas de llamada y franja de unidad |
| Validación | `python-docx`: 188 `inline_shapes`, 188 pies, 189 referencias, 22 H1; PDF `%PDF-1.7` de 131 páginas |
| Título | «Manual esencial de vehículos de nuevas energías»; se conserva el nombre de archivo `Manual_esencial_de_VNE_Tomo_1_Principios_Basicos` |

### 64.4 Límites declarados

- El modelo de la sesión no tiene entrada de imagen: los pies se derivaron del título de sección codificado en el nombre del archivo y del texto de la diapositiva. Queda pendiente la verificación visual con un modelo con visión (`PREG-MANUAL-PIES`, skill `ddktks-verificacion-visual-corpus`).
- Bruno Ace, Fredoka y Nunito no están instaladas en el equipo: el PDF las sustituye; el DOCX conserva los nombres de fuente para equipos que sí las tengan (`FS-063`).
- Las 16 imágenes de pila de combustible comparten sección; se integraron todas con pies diferenciados por diapositiva.
- Tras la reorganización del dominio, `preparar_figuras.py` se corrigió para no recorrer las subcarpetas de estilos (908→188) y se regeneró el inventario con rutas actuales (`FS-064`, `FS-065`).

**Estado final:** DOCX de 24,9 MB y PDF de 8,5 MB en `Curso 04 - Aprender Electromovilidad/Manual_NEV/Tomo_01_Principios_Basicos/`; las cuatro copias de `Conocimiento acumulado` sincronizadas byte a byte; G14 con **574 nodos / 802 aristas**. La biblioteca `SKILL/` pasa a **14 skills** con `ddktks-manual-didactico-vne`, propagada a `.dsh/skills/` y `.agents/skills/`; `ddktks-conocimiento-acumulado` se refuerza con `FS-066`. Fuentes: [F42·§34], [F42·§50], F1–F4, F32, F35, F37, F38, F39, F40.


## 65 · Skill `ddktks-wiki-creator` y fusión del conocimiento CENDET (02-01-2027)

La skill **`ddktks-wiki-creator`** (reutilizable y agnóstica de proyecto, creada en esta sesión) se consolidó como el
puente entre el método validado en electromovilidad y cualquier otro dominio, y se desplegó además en el
proyecto **Doctorado CENDET Mecatrónica** (fuera del ecosistema Didaktikos).

### 65.1 Qué es `ddktks-wiki-creator`

Skill de la capa raíz (`SKILL/ddktks-wiki-creator/`, propagada a `.dsh/skills/` y `.agents/skills/`) que generaliza el
método del repositorio para, desde material crudo de cualquier tema, producir: (1) un `Conocimiento acumulado/`
con los 4 archivos núcleo + grafo, y (2) diapositivas didácticas con imágenes por etiqueta estilizadas con
tokens `--ddk-*`. Estructura: `SKILL.md` (7 habilidades) + `references/` (estructura-conocimiento,
tokens-didaktikos, plantilla-deck, ejemplo-electromovilidad) + `scripts/` (`bootstrap_conocimiento.py`,
`verificar_skill.py`).

### 65.2 Despliegue en Doctorado CENDET y fusión del conocimiento

| Hecho | Detalle |
|---|---|
| Ubicación | `Mi curriculum/Documentos probatorios/Investigación/3 años o más/Doctorado CENDET Mecatrónica/` |
| Instalación | dual: `SKILL/ddktks-wiki-creator/` + `.dsh/skills/` + `.agents/skills/` |
| Fusión | `Conocimiento acumulado CENDET/` (corpus preexistente) fusionado **en modo aditivo** con los 4 archivos: narrativa v1.0, grafo G1 (12 nodos / 10 aristas), fallas_y_soluciones y logica |
| Corpus fusionado | 530 documentos referenciados · **346 resúmenes** en 7 lotes: `detection_ft` 83, `tesis_cenidet` 74, `cnn` 54, `predoctoral` 46, `chua_walking_ga` 34, `agentes_cpg` 31, `clasicos_avances` 23 |
| Dirección canónica | Control tolerante a fallas de un robot hexápodo bajo CPG mediante agentes inteligentes |

La fusión no borró el material previo (`resumenes/`, `datos/`, `grafos/`, `anexos/ocr/`): añadió los 4 archivos
núcleo como índice unificador. Verificado con `verificar_skill.py`: grafos consistentes, UTF-8 sin BOM y SHA-256
par entre las 3 ubicaciones de la skill.


## 66 · Cierre v2.39: auditoría del bus CAN y skill `ddktks-canbus` (02-01-2027)

**Qué se auditó.** La especificación `canbus-sim.md` (v1.0, 02-12-2026) y su semilla se contrastaron contra la fuente con los guiones de `_work_canbus_sim/`: 3/3 bloques JSON válidos, 2 nodos / 2 mensajes / 14 señales, **12/12 señales de `VCU_MCU` idénticas a `[F52·Sheet1]`**, 0 solapamientos, 0 errores y 12 avisos T-01 esperados; IDR `0xEAF96F5C` → `57 DA DE B8`; 48 tablas de la especificación coherentes y 0 enlaces rotos. Nada de esto modificó F51–F54 (solo lectura). Detalle en §27.11.

**Qué se cambió.** G14 añade `DAT-VERIFICACION-SEMILLA-CAN` y 2 aristas (**578 nodos / 807 aristas**, 0 errores); `fallas_y_soluciones.md` registra `FS-067`–`FS-072` (XLS BIFF por Excel COM, bit absoluto y offset = mínimo, SNA de todos-unos y SNA de 1 bit, DOCX IDR truncado, CANTest/DBC, matriz sin emisor ni DBC); `logica.md` fija la regla de procedencia (semilla F52, plantillas clase C ‡); §27.11 documenta la verificación. Se corrigieron dos desfases: el «Estado del grafo hermano» seguía en v2.20 (509/718) y el cierre v2.38 decía 574/802 frente a 577/805 reales; los cierres fechados se conservaron como historial.

**Skills.** `SKILL/` pasa a **15 skills** con `ddktks-canbus` (verificador `scripts/verificar_canbus.py`: 0 errores / 0 avisos, propagado a `.dsh/skills/` y `.agents/skills/`); `ddktks-conocimiento-acumulado` se refuerza con el caso de estado vivo vs. cierres fechados y el cierre vigente 578/807. Verificación final: `_work/validate_acumulados.py` (4/4 SHA-256, UTF-8 sin BOM, 0 errores) y `node Simulador/tools/verify-site.mjs` (sin problemas).

## 67 · Regla v4 de figuras: restaurar, medir el gate y solo entonces generar (02-01-2027)

**Motivo.** Cerrar la contradicción entre dos políticas: el prompt de traducción v2 mandaba generar toda figura y
el prompt de restauración v3 mejoraba el recorte 1-bit. El usuario resolvió: **si la restauración no se ve bien,
se genera**. El prompt de traducción v4 (integra v2 + v3) fija el orden y las skills lo ejecutan.

### 67.1 La decisión en tres pasos

| Paso | Qué se hace | Criterio de salida |
|---|---|---|
| 1 · Restaurar | cadena adaptativa sobre el recorte 1-bit | `figuras_restauradas_es/<id>_restaurada_es.png` |
| 2 · Medir | gate objetivo + revisión visual | pasa → figura final; falla → paso 3 |
| 3 · Generar | describir el contenido y generar/dibujar en español | `figuras_generadas/<id>_generada_es.png` + `<id>.desc.md` |

Si no hay modelo texto→imagen, la figura que falla el gate queda **«pendiente de generación»** con su `.desc.md`;
no se declara terminada ni se entrega el recorte.

### 67.2 Cadena de restauración verificada (`_work/muestra_x2/restore_v2.py`)

| Etapa | Parámetro | Por qué |
|---|---|---|
| Medición de trama | autocorrelación/FFT; periodo `P` por figura | el `P` medido decide el descreen; no se usa un kernel fijo |
| Descreening | gaussiano `σ = clip(P/2.5, 0,7; 2,2)` | promedia la trama y preserva detalle (un `7×7` fijo sobre-suaviza la trama fina) |
| Denoise | `cv2.fastNlMeansDenoising(h=9, template 7, búsqueda 15)` | quita el moteado sin borrar bordes |
| Contraste local | CLAHE `clipLimit=1,2`, `tileGridSize=(8,8)` | recupera volumen y profundidad |
| Tono | percentiles `p2–p98` → `[12, 248]` con S-curva al 20 % | evita empastar negros y quemar blancos |
| Enfoque | unsharp modulado por máscara de bordes (`amount 0,40`, `σ 1`) | evita halos |
| Limpieza | papel a blanco, motas `< 14 px` | deja fondo editorial |
| Escala | Lanczos a lado mayor ≥ 2000 px y retoque suave | entrega en resolución de pliego |

### 67.3 Gate de calidad v2.40

Falla si cualquiera de estos se cumple: nitidez (varianza del Laplaciano) < 25; contraste (sd) < 45;
píxeles puros (`≤ 2` o `≥ 253`) > 70 %; ampliación > 3×; **trama residual**; **texto ilegible**; **rechazo en
revisión visual**. Los tres últimos son criterios humanos que `gate.py` no mide. El perfil `linea` usa
cobertura de tinta `0,5–45 %` en lugar de contraste.

### 67.4 Resultado de la muestra (12 figuras de `CHINO 3`)

- **12/12** restauradas a ≥ 2000 px de lado.
- `L3_p005_r01`: el negro puro bajó de **50 % a 1,8 %**; medios tonos recuperados entre **18 % y 77 %**.
- La muestra anterior (v1, kernel fijo `7×7`) quedó superada: sobre-suavizaba y empastaba los negros.

### 67.5 Entorno y límites

| Hecho | Dato |
|---|---|
| OpenCV | `cv2 5.0.0` **solo** en `C:\Program Files\Python313\python.exe`; el Python del runtime DSH no lo tiene |
| Herramientas ausentes | sin Real-ESRGAN, sin OCR local y sin modelo texto→imagen en este equipo; si falta el generador, la figura queda pendiente |
| Visión | el modelo de la sesión no acepta imágenes: el gate es cuantitativo y **la revisión visual queda pendiente** (`FS-025`) |
| Recortes | `imagenes_extraidas/` no se borra: es la prueba de procedencia |

### 67.6 Prompt absorbido y skills reforzadas

- Los prompts `PROMPT_traduccion_libros_v4.md` y `PROMPT_restauracion_imagenes_v3.md` no están en `Prompts/` en
  este estado: la regla vive en esta sección, en §35.3 y en las skills de figuras y traducción.
- `ddktks-figuras-tecnicas-es` pasa a **v1.1.0** con el paso 0 «restaurar y decidir», el script `restaurar_1bit.py`
  (porta la cadena de §67.2) y el gate ampliado.
- `ddktks-traduccion-libros-electromovilidad` y `ddktks-escaneos-bitonal-doble-pagina` actualizan la fase de figuras y el juicio
  sobre la trama; `SKILL/README.md` fija «restaurar si pasa el gate; si no, generar».

## 68 · Cierre de auditoría: contexto de landing v2 y paquete de servidor, y refuerzo de skills (02-01-2027)

**Alcance.** Se auditó el contexto completo de la ejecución de la landing multiárea v2 (25-12-2026) y del paquete de migración/activación v3.1.0 (26-12-2026), ya registrado en §52.5, §52.6 y `FS-033`–`FS-036`. No se duplicaron secciones históricas: se añadieron los datos verificados que faltaban en la narrativa y se actualizó la capa de skills. La auditoría no cambió código de aplicación ni `$PUB`.

### 68.1 Datos verificados que faltaban

| Hecho | Dato verificado (02-01-2027) |
|---|---|
| Prompt v2 de landing | `Prompts/landing_multiarea/PROMPT_landing_multiarea_didaktikos_v2.md`: **357 líneas**, **28 135 bytes**; cabecera con la nota «Ejecutado 25-12-2026 → v3.1.0»; la v1.0 queda como historial. |
| Evidencia visual | `Simulador/docs/capturas/landing-v2/`: **14 PNG** (5 de la landing: escritorio, EN, ZH, claro y móvil; más login, hub, wiki, SPAs, E-Prix y evaluación). El paquete de servidor llevó **5 JPG** de evidencia. |
| QA local de la iteración v3.1.0 | `verify-site` en **0 problemas**; batería **48/48**; E-Prix **15/15**; hexápodo **14/14**; `browser-test` en **72/98** con **26** comprobaciones obsoletas de eval v1 (`FS-033`), que no son regresión de la landing. |
| Paquete v3.1.0 | **123 archivos** en la carpeta (`112` en `sitio/`, `3` en `ofuscacion/`, `5` en `capturas/`, prompt, README y manifiesto), **5 834 060 bytes (5,56 MB)**; el manifiesto tiene **122 entradas** porque no se incluye a sí mismo. Prompt de **324 líneas**; README de **85 líneas**. |
| Base y seguridad del prompt | Exige producción ≥ **v2.9.0** y aborta si no se cumple; no usa `rsync -a` sobre la fuente (`umask 022; rsync -rlt`); conserva permisos `640` y grupo `www-data` en `api/server.mjs` y `api/lib/areas-routes.mjs`; los secretos se leen del entorno del contenedor, sin escribirlos ni imprimirlos. |
| Regla de seguridad de la portada | Instrucción expresa del autor: **la landing pública no debe exponer información del servidor que sirve el curso**. La auditoría de `Simulador/index.html` no encuentra Nginx, MariaDB, Node.js, systemd, puertos, `/var/www` ni rutas internas; la frase funcional «Banco calificado 100 % en servidor» describe el modelo de evaluación, no la infraestructura. Las rutas internas siguen en `403` y fuera de `$PUB` (`§52.6`, `FS-035`). |

### 68.2 Skills: cobertura y cambios

Se auditó el inventario real en las 3 capas (02-01-2027): **16 skills raíz** en `SKILL/` (con `ddktks-prompt-servidor` nueva), **5** de plataforma en `Simulador/.agents/skills/` y **3** globales Didaktikos en `~/.gemini/config/skills/`; hay además **9** utilidades globales no Didaktikos. El inventario histórico de §50.2 queda superado por esta nota viva.

| Acción del contexto | Skill(s) que la cubren | Acción tomada |
|---|---|---|
| Redactar y ejecutar la landing v2 (5 rutas, chips sticky, HUD, i18n, `verify-site`, capturas) | `ddktks-arquitectura-y-desarrollo` y `ddktks-i18n-y-qa` (capa 2) | Se reforzaron con el patrón de portal, la guarda del HUD, la regla de no invención, la evidencia y la regla de seguridad de la portada. |
| Crear/mejorar prompts ejecutables para el servidor y su paquete autocontenido | No existía; se crea `ddktks-prompt-servidor` (capa 1) | Skill nueva con estructura de paquete, compuertas P0–Pn, manifiesto SHA-256, respaldo, permisos, migraciones, ofuscación, publicación, verificación y rollback. |
| Migración `13` y API de áreas | `ddktks-bdd-y-migraciones` (capa 2) | Se actualizó al rango real de migraciones `02..17`, con `FS-034` (grants), `FS-045` (root del contenedor) y `FS-052` (UTF-8). |
| Ofuscación, staging y publicación | `ddktks-ofuscate` (capa 1, espejo en capa 2) y `ddktks-despliegue-y-ofuscacion` (capa 2) | Se actualizaron al estado verificado de v3.6 (`107` JS, `35` allowlist, `25` opcionales, `0 SIN COBERTURA`, `smoke 5/5`) y se retiró la referencia a `eval/piloto.js`. |
| Cierre y sincronización de los 4 archivos | `ddktks-conocimiento-acumulado` (capa 1) | Se añadió el caso de auditoría de contexto ya registrado y el cierre `v2.41` (`583` nodos / `817` aristas). |

**Estado verificado al cierre (02-01-2027):** `node Simulador/tools/verify-site.mjs` → **0 problemas**; `51` artículos de wiki; `25` páginas HTML; `site-i18n` con `648` claves y `tour-i18n` con `255`; `643` claves distintas en HTML; HUD `5/13/51/257/3`; `cobertura.mjs` → `107` JS, `ALLOWLIST 35`, `OPCIONAL 25`, `EXCLUIDO 17`, `BUILD-BUNDLE 25`, `BUILD-TOOL 5`, **0 SIN COBERTURA**. El detalle de la brecha de skills queda en `FS-075`.

### 68.3 G14

Se añadió el nodo `INS-SKILL-PROMPT-SERVIDOR` y la arista `E14-PS01` (`PARTE_DE` → `INS-SKILLS-3CAPAS`). El catálogo queda en **583 nodos / 817 aristas**; `_work/validate_acumulados.py` en 0 errores y paridad SHA-256 4/4. La skill nueva vive en `SKILL/ddktks-prompt-servidor/SKILL.md`, se registró en `SKILL/README.md` y se instaló en `.agents/skills/` y `.dsh/skills/` con `SKILL\install.ps1`.

**Fuentes.** [F42·§52.5] [F42·§52.6]; verificación directa de `Prompts/landing_multiarea/`, `Simulador/docs/capturas/landing-v2/`, del paquete v3.1.0 en el commit `1228fa8` y de `verify-site.mjs`/`cobertura.mjs` (02-01-2027), confianza A.

---

## 69 · Conciliación del Conocimiento CENDET y retiro de su carpeta (02-01-2027)

**Qué se concilió.** El paquete local `Curso 03 - Aprender Robótica Móvil\Conocimiento acumulado CENDET\` se contrastó con el conocimiento general de la raíz, con el espejo de `Simulador/Conocimiento acumulado/` y con la copia externa de `Mi curriculum\Documentos probatorios\Investigación\3 años o más\Doctorado CENDET Mecatrónica\Conocimiento acumulado CENDET\`. La información valiosa se integró en modo aditivo y la carpeta local se retiró el 02-01-2027. §55 y §65 conservan el registro histórico de la integración didáctica; §69 es el cierre de la conciliación y del retiro, no una reinterpretación de aquel historial.

### 69.1 Inventario y reconciliación de cifras

| Hecho verificado | Valor adoptado | Fuente |
|---|---:|---|
| Paquete local CENDET | 5 365 archivos · 388 316 314 bytes · 15 directorios · 13 documentos de nivel raíz (9 de guía/plan/estado/inventario + 4 núcleo) | [F117·s1] |
| Copia externa de referencia | 5 364 archivos · 388 275 953 bytes · 15 directorios | [F117·s1] |
| Comparación local ↔ externa | 5 354 idénticos · 10 distintos (todos documentos de nivel raíz) · 1 solo en la local (`07_TRANSFERENCIA_DIDACTICA.md`, 6 607 bytes) · 0 solo en la externa | [F117·s1] |
| Archivo de evidencia | 13 documentos en ZIP de 742 780 bytes; SHA-256 `79edcc194564ab03e4853532f021d866ab5222a588c5aa00b962b17cf6257dc8` | [F117·s1] |
| Resúmenes | 346 archivos `.md`: **345 resúmenes + 1 índice**; el índice enumera **530 entradas con duplicados** | [F117·s1] |
| Textos OCR | 2 816 archivos en `anexos/ocr/pdfs`: 1 417 `.txt` y 1 399 `.meta.json` | [F117·s1] |
| Imágenes extraídas | 2 015 archivos | [F117·s1] |
| Inventario bibliográfico | **568 fuentes** en la hoja «Fuentes APA»; **7 079 pares** en «Cadena de citas»; **67 fuentes actuales** (58 con DOI) | [F118·s1] |
| Grafo G1 de CENDET | **23 nodos / 22 aristas** (antes `03_GRAFOS.md` hablaba de 19/17) | [F117·s2] |
| Conocimiento general al iniciar | **583 nodos / 817 aristas**, v2.41, `FS-075` | [F42·§68] |
| Conocimiento general tras esta fase | **595 nodos / 834 aristas**, v2.42 | [F42·§69] |

**Cifras reconciliadas.** `01_BASE_CONOCIMIENTO.md` hablaba de 530 resúmenes y 370 fuentes; el artefacto verificable contiene 345 resúmenes (más el índice de 530 entradas) y el Excel tiene 568 fuentes. Los 1 399 `.meta.json` no contradicen los 1 417 textos: hay documentos con texto sin ficha meta. Los 9 986 archivos que el propio CENDET declara corresponden a la carpeta doctoral completa, no al paquete derivado de 5 365 archivos. CENDET habla de 41 artículos de wiki y del sitio v3.3.0 como estado; al corte la raíz registra **51 artículos** y el sitio vigente es posterior. Esos datos se conservan fechados como historia.

### 69.2 Fuentes, fallas y grafo

- El paquete se registra como **F117**; el Excel como **F118**; el estado del arte como **F119**. No se reutilizan `F1`–`F12` de CENDET: sus lotes `F1`–`F7` y sus productos `F8`–`F12` tienen otro espacio de nombres. Las equivalencias de mayor valor ya estaban en §55 (F8–F10 → F107–F116), §52.3 (F11) y el análisis de licenciamiento (F12).
- Las fallas `FS-001`–`FS-016` de CENDET se mapearon contra la bitácora general: `FS-001`→`FS-041`, `FS-002`→`FS-042`, `FS-003`→`FS-043`, `FS-004`→`FS-044`, `FS-005`→`FS-036`, `FS-006`→`FS-040`, `FS-007`→`FS-045`, `FS-008`/`FS-011`→`FS-013`, `FS-009`→`FS-011`, `FS-012`→`FS-022` y `FS-016`→`FS-024`/`FS-057`. Cuatro no tenían equivalente (`FS-010`, `FS-013`, `FS-014`, `FS-015` de CENDET) y se importaron como `FS-078`–`FS-081`. La divergencia de copias se registró como `FS-076`.
- El grafo incorpora **12 nodos y 17 aristas**: 11 nodos técnicos/proyecto de CENDET (los conceptos de CPG, CNN, agentes, FDI, GA, locomoción, circuito de Chua, `Hexpod_wiki` y el paquete de licenciamiento), el evento `EVT-CENDET-CONSOLIDACION`, 14 aristas adaptadas (se remapearon `DAT-CORPUS-530`, `MOD-DIDAKTIKOS-ROBOTICA` e `INS-SIMULADOR-HEXAPODO` a nodos existentes) y las 3 aristas del evento. Se descartaron 9 nodos históricos, periféricos o ya representados; el detalle está en `_work/_conciliacion_cendet_skills_20270102/matriz_nodos_aristas.csv`. El cierre v2.43 (§70) añadió el nodo `POL-SKILLS-DDKTKS` y sus dos aristas.

### 69.3 Hallazgos científicos, técnicos y de licenciamiento

- **Estado del arte 2005–2026.** La línea evolucionó de circuitos analógicos dedicados (Arena y Fortuna, 2002; chip CPG-CNN, 2006) a CPG con aprendizaje y control tolerante a fallas (CPG-RL de Bellegarda e Ijspeert, 2022; FT-CPG de Zhang et al., 2025; marchas tolerantes de Yang y Kim, 1998). Los problemas abiertos son la tolerancia general en tiempo real ante fallas no previstas y múltiples, la generalización entre cuerpos, la brecha simulación–realidad y la unificación de CPG, CNN y agentes inteligentes. [F119·s3] [F119·s4] [F119·s5]
- **Modelo CNN del firmware.** El firmware del hexápodo (`Master.c`, `Slave.c`, `Neurona.c`) implementa seis neuronas (una por pata, orden L3·L2·L1·R1·R2·R3), célula de segundo orden con dos estados y dos salidas, μ=0.5, s=1, i1=−0.3, i2=0.3, paso de Euler h=1, salida `y = ½(|x+1| − |x−1|)`, sinapsis fuente→destino y criterio signado `y1 > 0.2`; el PWM es `duty = 87 ± 20·y`. La plantilla base es `chrom_normal_127`. Las ecuaciones y el acoplamiento ya están en §52.3; esta sección añade los coeficientes y la convención que no estaban allí. [F117·s5]
- **GA determinista.** Población 160, 350 generaciones, elitismo 5 %, torneo k=3, cruza aritmética con ruido, mutación gaussiana (p=0.3, σ=0.2), PRNG `mulberry32(42)`, pesos en [−1,1], objetivo MSE más 0.001·ΣT². Líneas base: 0.4818→0.0409 (normal), 0.6364→0.0327 (una falla), 0.3568→0.0727 (dos fallas); GD 0.3636. Preservar la secuencia exacta del PRNG es una prueba de regresión (`FS-079`). [F117·s5]
- **Límites que no se convierten en resultados.** El simulador no detecta fallas automáticamente (el usuario las marca) y el prototipo no cerró la FDI física; la ruta didáctica lo declara desde §55. [F117·s4]
- **Licenciamiento.** El análisis de CENDET concluyó que la combinación original GPL v3 + HEUL es defectuosa: GPL §7 y §10 prohíben restricciones adicionales como «uso educativo exclusivo» o «no comercial»; la figura de «donación al dominio público» del art. 109 LFDA citada en el aviso no existe; el texto GPL estaba mutilado y la aceptación por clonado no es eficaz. El esquema adoptado para el software de investigación es **GPL-3.0-or-later + CC BY 4.0**, con la tesis fuera del repositorio; el simulador web CNN conserva **DRL-1.0** (no open source, sin cesión institucional). El hallazgo se registra como `FS-080` y `FS-081`; **la licencia del sitio y de `Simulador/` no se modifica en esta ejecución**. Queda como decisión abierta del titular y no como cambio silencioso. [F117·s6]
- **Transferencia didáctica.** La conversión de CENDET en Robótica Móvil (12 módulos, 4 bloques, 60 h) y el despliegue v3.2.0 están en §55.7; los `F01`–`F10` internos de `Hexpod_wiki` se mapearon a `F107`–`F116`. [F117·s4] [F117·s7]

### 69.4 Retiro y archivo

La carpeta local se comparó con hashes de ruta larga y se archivó su delta en `_work/_archivo/Conocimiento_CENDET_20270102/archivo_delta_cendet.zip` antes de borrarla. El ZIP contiene los 13 documentos de nivel raíz, verificados byte a byte; la copia externa de `Mi curriculum` no se modificó y conserva los 5 364 archivos. Las referencias históricas que aún citan la ruta original (por ejemplo, `Hexpod_wiki/04_EJECUCION_DEL_PROMPT.md`) se conservan como historia; las instrucciones vigentes remiten a esta sección o al archivo de evidencia. El borrado se ejecutó sobre la ruta exacta `…\Curso 03 - Aprender Robótica Móvil\Conocimiento acumulado CENDET`, sin comodines y sin tocar otras subcarpetas de `Curso 03`. [F117·s1]

---

## 70 · Biblioteca de skills `ddktks-` y cierre de la normalización (02-01-2027)

**Qué se hizo.** Se analizaron los catálogos activos, se reforzaron las skills existentes que cubrían los flujos de conciliación y gobierno, y se renombraron **19 skills generadas** con el prefijo `ddktks-`: 15 de la raíz y 4 propias de la plataforma. El espejo `ofuscate` se cuenta una sola vez. `generate-image` (externa, MIT), las 3 skills globales Didaktikos, las 9 utilidades globales, las 3 copias anidadas de `wiki_creator` en `Curso 03` y los respaldos históricos quedaron fuera. Las copias instaladas en `.dsh/skills/` y `.agents/skills/` se regeneraron, sin directorios con nombres anteriores. No hizo falta crear una skill nueva: `conocimiento-acumulado-didaktikos` y `wiki_creator` se reforzaron y la primera recibió `scripts/auditar_skills.py`. [F120·s1]

### 70.1 Inventario final

| Capa | Total | Generadas y prefijadas | Externas o fuera de alcance | Observación |
|---|---:|---:|---|---|
| Raíz (`SKILL/`) | 16 | 15 | 1 (`generate-image`) | 15 `ddktks-` + 1 externa MIT |
| DSH (`.dsh/skills/`) | 16 | 15 | 1 | Copias idénticas de la raíz |
| Antigravity (`.agents/skills/`) | 16 | 15 | 1 | Copias idénticas de la raíz |
| Plataforma (`Simulador/.agents/skills/`) | 5 | 5 | 0 | 4 propias + espejo `ddktks-ofuscate` |
| Globales Didaktikos (`~/.gemini/config/skills/`) | 3 | 0 | 3 | No renombradas; deuda declarada |
| Utilidades globales no Didaktikos | 9 | 0 | 9 | No se tocan |
| Copias anidadas en `Curso 03` | 3 | 0 | 3 | `wiki_creator` de otro proyecto; no renombrado |
| Respaldos, paquetes históricos y `Prompts/` | — | — | — | No se renombran ni se reescriben |

### 70.2 Mapa de equivalencias y orden del catálogo

| Bloque | Nombre anterior | Nombre nuevo |
|---|---|---|
| Gobernanza y conocimiento | `conocimiento-acumulado-didaktikos` | `ddktks-conocimiento-acumulado` |
| Gobernanza y conocimiento | `wiki_creator` | `ddktks-wiki-creator` |
| Editorial y corpus | `traduccion-libros-electromovilidad` | `ddktks-traduccion-libros-electromovilidad` |
| Editorial y corpus | `escaneos-bitonal-doble-pagina` | `ddktks-escaneos-bitonal-doble-pagina` |
| Editorial y corpus | `tablas-estilo-vne` | `ddktks-tablas-estilo-vne` |
| Editorial y corpus | `figuras-tecnicas-es` | `ddktks-figuras-tecnicas-es` |
| Editorial y corpus | `glosario-electromovilidad` | `ddktks-glosario-electromovilidad` |
| Editorial y corpus | `diapositivas-didacticas` | `ddktks-diapositivas-didacticas` |
| Editorial y corpus | `imagenes-diapositivas` | `ddktks-imagenes-diapositivas` |
| Editorial y corpus | `verificacion-visual-corpus` | `ddktks-verificacion-visual-corpus` |
| Editorial y corpus | `manual-didactico-vne` | `ddktks-manual-didactico-vne` |
| Editorial y corpus | `image-classificator` | `ddktks-image-classificator` |
| Dominio y ofuscación | `canbus-didaktikos` | `ddktks-canbus` |
| Dominio y ofuscación | `ofuscate` | `ddktks-ofuscate` |
| Publicación y plataforma | `prompt-servidor-didaktikos` | `ddktks-prompt-servidor` |
| Publicación y plataforma | `didaktikos-arquitectura-y-desarrollo` | `ddktks-arquitectura-y-desarrollo` |
| Publicación y plataforma | `didaktikos-bdd-y-migraciones` | `ddktks-bdd-y-migraciones` |
| Publicación y plataforma | `didaktikos-despliegue-y-ofuscacion` | `ddktks-despliegue-y-ofuscacion` |
| Publicación y plataforma | `didaktikos-i18n-y-qa` | `ddktks-i18n-y-qa` |

**Exclusiones explícitas.** `generate-image` conserva su nombre por ser externa con licencia MIT. Las globales Didaktikos `didaktikos-wiki-animaciones`, `didaktikos-wiki-curacion` y `procesamiento-imagenes-didaktikos` no se renombran en esta ejecución. Las 3 copias de `wiki_creator` dentro de `Curso 03 - Aprender Robótica Móvil` (en `SKILL`, `.dsh/skills` y `.agents/skills`) pertenecen a otro proyecto y se conservan como deuda. Las copias históricas de `Prompts/`, `Simulador/Prompts servidor/` y `_work*` tampoco se editan.

**Orden canónico.** El catálogo de `SKILL/README.md` quedó organizado en gobernanza y conocimiento, editorial y corpus, dominio y ofuscación, publicación y plataforma, y externas. Las skills de la capa de plataforma se listan aparte en la sección de nomenclatura. El detalle operativo del renombrado y de sus exclusiones está en `ddktks-conocimiento-acumulado/SKILL.md` §8.

### 70.3 Cambios, deriva y verificación

- **Refuerzo de skills:** `ddktks-conocimiento-acumulado` recibió las secciones de conciliación/retiro y de gobierno de nombres, la regla de paridad total, el nuevo caso CENDET y el script de solo lectura `scripts/auditar_skills.py`. `ddktks-wiki-creator` recibió la advertencia de no fusionar en paralelo en proyectos gobernados y actualizó su caso histórico CENDET; su `verificar_skill.py` se corrigió para contar catálogos con subsecciones y no confundir nodos `EVT-` con aristas.
- **Deriva de `ofuscate`:** el espejo de la plataforma incluía `IoT` en `CLIENT_ROOTS` y la raíz no. Se reconcilió la copia, se sincronizaron raíz y plataforma, ambas se renombraron a `ddktks-ofuscate` y se regeneraron las copias instaladas. Se registró como `FS-077`; la auditoría final no reporta diferencias entre los espejos.
- **Referencias:** se actualizaron las referencias activas dentro de las skills, `SKILL/README.md`, `SKILL/AGENTS.snippet.md`, `GEMINI.md`, `Simulador/GEMINI.md` y `Simulador/tools/sync-iot-knowledge.py`. No se editaron prompts ejecutados, paquetes de servidor, respaldos ni copias históricas. El catálogo DSH se recarga al iniciar la sesión; en esta ejecución ya se confirmó la nueva lista y el auditor de skills da 0 errores.
- **Acoplamiento con la reja de validación:** `ddktks-ofuscate/scripts/cobertura.mjs` mantiene `IoT` y la puerta `0 SIN COBERTURA`; la verificación final con la ruta nueva reporta **132 JS** → **58** allowlist · **25** opcionales · **19** excluidos · **25** build-bundle · **5** build-tool. La corrección del espejo elevó el recuento desde los 107 JS que veía la versión incompleta, sin añadir código cliente.
- **Estado final:** conocimiento v2.43; G14 con **596 nodos / 836 aristas** y 0 errores; paridad total **162/162 archivos**; base CENDET local ausente y copia externa intacta; `verify-site.mjs` en 0 problemas; `cobertura.mjs` en 0 SIN COBERTURA (132 JS); auditoría de skills en 0 errores. El detalle de fuentes queda en F120.

**Fuentes.** [F120·s1]; verificación directa de `SKILL/`, `.dsh/skills/`, `.agents/skills/`, `Simulador/.agents/skills/`, `_work/validate_acumulados.py` y de los comandos de cierre (02-01-2027).

---

## 71 · Paquete de Prompt Servidor v3.7.0: Análisis de Factibilidad y Rediseño de `visitas.html` con Tokens `--ddk-*` (02-01-2027, `FS-082`)

> **Nota de conciliación Git (`main` `20a9f07` + `origin/main` `5be01fb`):** En `origin/main` esta sección venía numerada como `§63` (`FS-057`); se renumera a `§71` (`FS-082`) para evitar colisión con `§63`–`§70` y `FS-057`–`FS-081`.

- Generado en `Prompts servidor/v3.7_rediseño_visitas/` (`ANALISIS_Y_FACTIBILIDAD_V37.md`, `PROMPT_SERVIDOR_V37_REDISENO_VISITAS.md`, `MANIFIESTO_V37_PROMPT.sha256` `2/2 OK`). **Sin cambios en código vivo ni `$PUB` todavía**; producción sigue en `v3.6.0` (`7a9f54c`).
- **Incumplimientos corregidos del prompt externo respecto a Didaktikos:**
  - Sustitución total de hexadecimales fijos (`#163042`, `#F2F6F9`, `#0B4F6C`, etc.) y Tailwind CSS por tokens oficiales de `web/vendor/didaktikos/css/didaktikos-tokens.css` (5 paletas + modo oscuro `#1A132B`) + CSS vanilla.
  - Sustitución de `#theme_toggle` / `.lang-switch` heredados en `visitas.html` por la topbar estándar de `index.html` (`.ddk-theme-dots`, `#ddk_mode_toggle`, `.site-lang .lang-btn`, `[data-session-member]`, `FS-082`).
  - Reemplazo de escudos universitarios externos por avatares monograma CSP-safe (`GEMINI.md §4`: cero logotipos de terceros) y enlace del botón footer al globo existente `#ddk_feedback_fab` (sin duplicar UI ni permitir acceso anónimo).
  - Extensión retrocompatible planificada en `api/lib/stats-routes.mjs` (`0` cambios DDL): `?institution=`, `?from=&to=`, `dailySeries[]`, `previousSummary`, `institutionsCatalog` y `generatedAt`, manteniendo cero PII/IPs, cero descargas GeoIP/PDF y exportación CSV UTF-8 BOM + `@media print`.

---

## 72 · Verificación del merge, publicación del índice y deriva de medios (02-01-2027, `FS-083`–`FS-084`)

La revisión posterior al merge `e0a2fb5` se hizo contra el commit y sus dos padres, no solo contra `git status`. El merge tiene padres `20a9f07` (`main`) y `5be01fb` (`origin/main`), con base común `7a9f54c`. Conservó el contenido de ambos, pero las versiones de los cuatro archivos núcleo seguían en narrativa/grafo v2.43, fallas 1.20 y lógica 2.9: el cierre de gobernanza no se había ejecutado. Se registra como `FS-083` y se cierra con narrativa/grafo **v2.44**, fallas **1.21** y lógica **2.10**.

### 72.1 Conciliación de los padres y del prompt v3.7

- **`main` (`20a9f07`)** aportó §0–§70, `FS-001`–`FS-081`, las reglas 1–19, `F1`–`F120`, el grafo con 596 nodos / 836 aristas y los respaldos `_banco_177_respaldo.json` y `_banco_217_respaldo.json`.
- **`origin/main` (`5be01fb`)** aportó el paquete de `Prompts servidor/v3.7_rediseño_visitas/` y su análisis. Su sección 63, su falla `FS-057` y su regla 13 pasaron a §71, `FS-082` y regla 20, respectivamente, con nota de renumeración.
- **Integridad comprobada:** la narrativa tiene secciones 0–71 continuas y sin duplicados; fallas tiene `FS-001`–`FS-082` consecutivos; la lógica conserva las reglas 1–20; no hay marcadores de conflicto; el diff de `HEAD^1` al merge solo añade contenido y el grafo no ganó nodos ni aristas (`596 / 836`).
- **Manifiesto v3.7:** los SHA-256 exactos de los dos archivos de trabajo no coinciden con `MANIFIESTO_V37_PROMPT.sha256` porque están en CRLF por `core.autocrlf=true`; al normalizar a LF coinciden **2/2**. No se editaron los prompts históricos para forzar el hash.

### 72.2 Índice de archivos

Se publicaron en la raíz del conocimiento dos archivos v1.0:

- [`INDICE_ARCHIVOS.md`](INDICE_ARCHIVOS.md): índice legible con los 164 archivos.
- [`INDICE_ARCHIVOS.xlsx`](INDICE_ARCHIVOS.xlsx): hoja **Archivos** con las columnas «Nombre del archivo», «Directorio», «Breve descripción» y «Versión»; hoja **Resumen** con conteos y criterios.

El inventario pasó de **162 a 164 archivos**: los 162 existentes más los dos índices, que se listan a sí mismos. No se movió ni renombró ningún archivo preexistente. Por directorio: raíz 14, `export/` 1, `piloto/` 2, `media/fallas/` 36 y `media/preguntas/` 111. Por extensión: 127 JPG, 20 PNG, 8 MD, 1 XLSX, 6 JSON, 1 PY y 1 XML. La columna «Directorio» es la ruta relativa a la raíz del proyecto. La «Versión» registra la versión propia declarada por el archivo; si no la declara, dice `No declarada`, y en las imágenes `No aplica`. Las descripciones de las imágenes de fallas provienen de `imagen_alt`. En preguntas, 95 archivos usan `alt` del banco actual, 8 actuales sin `alt` usan su enunciado y 8 archivos históricos usan el enunciado del respaldo 217; el detalle está en §72.4 y `FS-084`.

Los archivos auxiliares conservan su corte histórico: `piloto/formas.json` y `Piloto_psicometrico.md` se refieren al piloto de 217 reactivos, y `export/eval_compat.json` tiene 177 preguntas; no equivalen al banco actual de 257 reactivos. Esta diferencia queda explícita en las descripciones, no se corrige en el índice.

### 72.3 Cierre verificado

- **Versiones:** narrativa 2.44, grafo 2.44, fallas 1.21 y lógica 2.10. El grafo conserva **596 nodos / 836 aristas**, con 0 errores y 0 avisos.
- **Gobernanza:** `FS-083` registra el merge sin cierre; `FS-084` documenta la deriva de medios y queda pendiente de decisión. La regla 21 fija la verificación de merges y el mantenimiento del índice.
- **Espejo:** los cuatro archivos núcleo y los dos índices están en `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`; paridad total **164/164**. No se añadieron fuentes: siguen `F1`–`F120`.

### 72.4 Hallazgo adicional: deriva de medios del banco de preguntas

La revisión cruzada del inventario con los metadatos detectó una inconsistencia preexistente, ajena al merge:

- `banco_preguntas.json` v2.0 declara 111 medios. Ocho rutas de los reactivos `q32-5`–`q39-5` no existen en `media/preguntas/`: el manifiesto las llama `q32_5_calentador_ptc_aletas.jpg` … `q39_5_camara_termografica.jpg`. El banco y el árbol de medios eran idénticos en `20a9f07` y `5be01fb`, de modo que la deriva ya estaba en ambos padres y no la introdujo la conciliación.
- En su lugar, la carpeta contiene ocho archivos del corte 217. Esos ocho coinciden por nombre y SHA-1 con las entradas de `_banco_217_respaldo.json`, que los vincula a `q32-5`–`q39-5`; el respaldo tiene 103 medios. Las ocho imágenes actuales que faltan sí existen en `Simulador/site/media/eval/` y su SHA-1 coincide con el manifiesto actual del banco.
- Además, `q40-5`–`q47-5` no declaran `alt`; el índice usa su enunciado. De los 111 archivos reales de `media/preguntas/`, 95 usan `alt` actual, 8 actuales usan enunciado por falta de `alt` y 8 históricos usan el enunciado del respaldo 217 y se identifican como «Medio del corte 217».
- No se modificaron el banco, los medios ni el sitio. El hallazgo se registra como `FS-084`; queda pendiente decidir si se reponen los ocho medios actuales en la carpeta del conocimiento o si se actualiza el banco.

**Fuentes.** Verificación directa de Git (`HEAD`, padres, merge-base, diffs y manifiestos), de los 164 archivos, del cruce entre banco, respaldos y medios, y de `_work/validate_acumulados.py`; el detalle operativo está en `_work/_verificacion_conocimiento_20270102/`.

### 72.1 Ejecución productiva v3.7.0 · Rediseño Analítico de `visitas.html` (02-01-2027, `FS-082` resuelta)

- **Respaldo previo (`P0`):** `/root/backups/didaktikos_v37_20270102_061048` (`262M`: `simulador_pre_v37.sql` `3.5M` con «Dump completed», `pub_pre_v37.tgz`, `src_pre_v37.tgz`).
- **Extensión API (`api/lib/stats-routes.mjs`, `0` cambios DDL):** `GET /api/v1/stats/geo-breakdown` ampliado con `?institution=<code>`, `?range=custom&from=&to=`, caché por clave compuesta, `generatedAt`, `previousSummary` (variación vs ventana previa), `dailySeries[]` (para *sparklines* SVG) e `institutionsCatalog[]`, manteniendo `0` PII y `0` IPs.
- **Rediseño 100 % `--ddk-*` (`visitas.html`, `site/css/visitas.css`, `site/js/visitas.js`, `site/js/site-i18n.js`):**
  - Topbar canónica (`[data-ddk-theme]` 5 temas, `#ddk_mode_toggle` oscuro/claro, `.site-lang .lang-btn` `ES/EN/中文`, `.session-chip [data-session-member]`) y lienzo limpio `body.ddk-visitas-clean` (`background-image: none` preservando `--ddk-bg-canvas`).
  - Barra de controles (`30d`/`90d`/`all` + `<input type="date">` + `<select>` institución + **Exportar CSV** BOM UTF-8 + **Imprimir / PDF** vía `@media print`), `4` KPIs con *sparklines* SVG y porcentajes reales sin `NaN`, mapa mundial SVG coroplético ligero inline (`< 8 KB`), barras de estado/región y ranking universitario con avatares monograma (`0` logos externos) + doble barra apilada (`--ddk-purple` visitas / `--ddk-aquamarine` usuarios), y botón footer enlazado al globo existente `#ddk_feedback_fab`.
- **Puertas QA, ofuscación y HTTPS:** `verify-site.mjs` `0` problemas (`25` páginas, `664` claves `site-i18n`), `ddktks-ofuscate/scripts/cobertura.mjs` `0 SIN COBERTURA`, `audit-i18n-gaps.mjs` `0` brechas, `verify-wiki-i18n.mjs` `102/102`, `v35_feedback_stats` `5/5`, `battery` `48/48`, `eprix` `15/15`, `iot_validation` `8/8`. Ofuscados `83` scripts (`1279.5K → 1441.8K`, `smoke 5/5 OK`), HTTPS `200` verificado en `visitas.html`, `visitas.css`, `visitas.js` y todas las variantes de `/api/v1/stats/geo-breakdown`, `0` archivos `root`.
- **Ajuste visual v3.7.1 (02-01-2027):** en `index.html`, `#ddk_landing_stats` adopta `.cta-band cta-band--stats` y `.site-btn` idénticos al cuadro CTA de simuladores (números con `--ddk-font-sticker`); en `site/css/visitas.css`, `[data-mode="dark"]` eleva el contraste de tarjetas (fondo mixto `--ddk-bg-surface`/`--ddk-accent`, borde luminoso y sombra `0 10px 26px`); en `site/js/visitas.js`, el mapa coroplético usa `22` siluetas continentales/nacionales reconocibles (`viewBox="60 10 860 475"`) coloreadas dinámicamente con `--ddk-accent-strong` / `--ddk-accent` de la paleta activa.
- **Mapa mundial vectorizado v3.7.2 (02-01-2027):** extraída la silueta real de `Prompts servidor/Imagenes/Mapa_mundo.png` (`2688×1512`) mediante muestreo y simplificación Ramer-Douglas-Peucker (`37` contornos continuos, `8.5 KB` frente a `6.6 MB` del PNG original) en `site/js/visitas.js` (`viewBox="30 35 945 485"`), coloreando continentes con `color-mix(--ddk-text-secondary, --ddk-bg-surface)` y marcadores de países activos/instituciones con `--ddk-accent-strong` / `--ddk-accent` según la paleta elegida.
