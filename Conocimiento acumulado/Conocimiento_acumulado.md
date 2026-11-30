---
titulo: "Conocimiento acumulado · Seminario de Electromovilidad ITZ 2026"
version: "2.4"
fecha: "2026-11-30"
sede: "Instituto Tecnológico de Zacatepec (ITZ) · Seminario en Instituto Tecnológico de Puebla (ITP)"
alcance: "Carpeta completa consolidada: seminario, versiones didácticas, notas de curso, planes de estudio, normatividad, proyecto de software, arquitectura de base de datos MariaDB y sistema de grafos"
fuentes: [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20, F21, F22, F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F34, F35, F36, F37, F38, F39, F40, F41, F42, F43, F44, F45, F46, F47, F48, F49, F50, F51]
estado: "Síntesis de estudio e investigación; cifras fieles al corpus, no verificadas con fuente primaria"
documento_hermano: "Conocimiento_acumulado_grafos.md"
consolida: "conocimientos_acumulados.md + conocimiento_acumulado.md + conocimiento_acumulado + Conocimientos_generales_en_baterías.md + patron_presentaciones_didacticas.md + Mapas.md"
---

# Conocimiento acumulado

Este documento reúne **lo que la carpeta sabe**: qué contiene, qué se aprendió del seminario, qué se aprendió al reconstruirlo y qué queda abierto. No es un resumen de diapositivas: es el estado del conocimiento al 25 de noviembre de 2026, con trazabilidad a las fuentes y separación explícita entre **dato**, **inferencia** y **conjetura**.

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

**Composición por tipo:** 169 PDF, 97 JPG, 62 MD, 42 SLDPRT, 40 PNG, 42 PY, 19 DOCX, 12 PPTX, 18 PYC, 10 FRM, 5 FRX, 5 LOG, 4 TXT, 3 JSON, 2 VBW, 2 VBP, 2 SLDASM, 2 CSV, 2 EXE, 2 DWG, 1 XLSX, 1 HTML, 1 GIF, 1 SCC, 1 ZIP.

### 1.2 Cómo está organizado el conocimiento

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
| **F34** | Patentes y modelos de utilidad del banco (CN201721646858 y familia) | 4 desarrollos | Activos de laboratorio y transferencia |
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
| **F50** | **8c. Tecnología de motor de tracción y control de VNE — versión didáctica completa** | **35 diapositivas + PDF** | **Rediseño didáctico construido desde F49: 5 bloques (historia/ventajas, entorno/requisitos, estructura, tipos/tendencias, indicadores/matching), notas en las 35 láminas, ejercicio guiado y checklist** |
| **F51** | **Arquitectura e implementación de base de datos relacional MariaDB (`BDD Design/`)** | **7 archivos (478,9 KB) + BD `simulador` en vivo** | **Nuevo: matriz de trazabilidad Sitio→BD, 9 diagramas ER, DDL de 87 tablas y 5 vistas en MariaDB 12.3.4 (`simulador_vehiculos_nuevas_energias`), catálogos reales (50 fuentes, 12 artículos wiki, 60 conceptos, 60 preguntas, 240 opciones, 10 dinámicas, Anexo D), datos congruentes (1 058 filas), 10 consultas de validación y plan de transición API offline-compatible (§27)** |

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

El grafo consolidado de esta carpeta es [Conocimiento_acumulado_grafos.md](Conocimiento_acumulado_grafos.md) (G14): **353 nodos y 511 aristas**, validado con 0 errores.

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
| **Sistema de grafos** | 392 nodos y 534 aristas en G00–G13; 353 y 511 en G14 | Investigación y actualización ([G00]–[G14]) |
| **Suite web v2 (Wiki + Evaluación + Hub)** | 12 artículos wiki citados, banco de 60 conceptos / 60 reactivos / 10 dinámicas, 3 idiomas (`es`/`en`/`zh`) y 5 temas Didaktikos | Evaluación cronometrada (<165 s) y consulta verificable ([F42·§21.8]) |
| **Base de datos MariaDB (`simulador`)** | 87 tablas `InnoDB`, 5 vistas analíticas, 304 índices, 146 FK, 39 `CHECK` y 1 058 registros en `simulador_vehiculos_nuevas_energias` (MariaDB 12.3.4) | Persistencia multi-rol, CMS versionado, telemetría particionada, licencias y actas ([F51]) |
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
| Replicar el estilo didáctico | §17 (patrón completo, checklist y antipatrones) |
| Ver la estructura formal del conocimiento | [`Conocimiento_acumulado_grafos.md`](Conocimiento_acumulado_grafos.md) |
| Entender el software del proyecto | §21 (Didaktikos, E-Prix, Battery Lab, REA, Wiki, Evaluación) |
| Revisar el licenciamiento | §22 |
| Ubicar el despliegue del servidor | §23 |
| Auditar o desplegar la base de datos MariaDB | §27 y carpeta `BDD Design/` (`01_trazabilidad_y_arquitectura.md` a `06_plan_transicion_api.md`) |
| Configurar el simulador de baterías | Anexo D |
| Revisar los grafos originales | `Analisis_NEV/grafos/00_ontologia.md` |
| Reextraer el corpus | `python Analisis_NEV/_trabajo/extraer_corpus.py` |
| Validar los grafos | `python Analisis_NEV/_trabajo/validar_grafos.py --fix` |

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

### 21.8 Reestructuración v2: Landing, puerta de sesión, Wiki de 12 artículos, Evaluación de 60 conceptos e identidad Didaktikos

La versión v2 del sitio ([`INTEGRATION.md`](../INTEGRATION.md) y [`README_AUTH.md`](../README_AUTH.md)) organiza la aplicación en rutas públicas y protegidas con soporte completo en **tres idiomas (`es`, `en`, `zh`)** y **cinco temas visuales asociados a los rangos oficiales Didaktikos**:

1. **Contrato de acceso y sesión (`site/js/session.js`):**
   - **Rutas públicas:** `index.html` (landing del seminario), `login.html` (acceso local `didaktiko`/`demo` + Google Identity Services bajo demanda) y `wiki/index.html` (lector del wiki).
   - **Rutas protegidas:** `hub.html` (hub de demos), `eval/index.html` (evaluación cronometrada), `web/index.html` (SPA de simuladores con enlaces profundos `?view=...&module=...`) y `web/eprix/eprix.html`. Toda ruta protegida invoca `DidakSession.requireSession()` en el `<head>` antes de cargar el motor y sanea redirecciones con `safeNext()`.
2. **Wiki de conocimientos verificable (`wiki/wiki.js` y `wiki/articles/01..12.md`):**
   - **12 artículos canónicos (`f01..f12`):** cubren los 10 módulos del seminario más el glosario (`11-glosario.md`) y las cifras clave (`12-cifras-clave.md`).
   - Cada artículo exige resumen didáctico, conceptos clave, desarrollo con tablas GFM, cifras citadas con anclas `[F#·s##]`/`[F#·n##]`/`[F#·p##]`, errores frecuentes y enlace directo a la demo interactiva relacionada. El empaquetador genera `wiki/wiki-data.js` para lectura offline por `file://` y se audita con `node tools/audit-citations.mjs`.
3. **Motor de evaluación de conceptos (`eval/config.js`, `eval/eval.js`, `eval/data/`):**
   - **Banco:** **60 conceptos** (`c1-1..c10-6`, 6 por módulo), **60 preguntas fijas** (50 de opción múltiple `mc` + 10 estudios de caso `case`) con **240 opciones justificadas** (cada opción incluye por qué acierta o por qué es un distractor en `why`), y **10 plantillas dinámicas** (`dyn-crate`, `dyn-pack-voltage`, `dyn-energy`, `dyn-range`, `dyn-balance`, `dyn-shunt`, `dyn-gloves`, `dyn-coulomb`, `dyn-isolation`, `dyn-wan`).
   - **Reglas del intento:** 10 preguntas por intento (`6 mc + 2 case + 2 dynamic`) barajadas con PRNG **Mulberry32** sembrado; límite de **16 s por pregunta** y tope duro de **165 s (2:45)**; sin retroceso; bloqueo de copiar/pegar y menú contextual; detección de cambio de pestaña (`visibilitychange`/`blur`) donde **2 infracciones (`maxInfractions = 2`) anulan automáticamente el intento**; y liberación diferida de calificación y respuestas a partir de `releaseAt` (`2026-12-17T23:59:59-06:00`).
4. **Identidad gamificada Didaktikos vendored (`web/vendor/didaktikos/`):**
   - Cinco temas oficiales sincronizados con los 5 rangos y sus escudos SVG (`escudo-novato.svg` → `escudo-experto.svg`): **Novato (`sky`, `#7CDBD5`)**, **Principiante (`golden`, `#F9BE02`)**, **Intermedio (`coral`, `#F53240`)**, **Avanzado (`aquamarine`, `#02C8A7`)** y **Experto (`purple`, `#914499`)**, más el modo oscuro espacial (`data-mode="dark"`, `#1A132B`).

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

### 23.3 Infraestructura de base de datos y seguridad Nginx en el servidor activo

- **Servidor web (`/etc/nginx/sites-enabled/simulador`):** sirve `didaktikos.com.mx` desde `/var/www/simulador` con HTTP/2, TLS (Let's Encrypt), cabeceras HSTS/CSP estrictas y reglas que bloquean el acceso HTTP público a directorios internos (`tests`, `docs`, `web/eprix/tests`, `web/eprix/tools`), archivos ocultos (`.git`, `.env`) y extensiones de código o datos (`.sql`, `.md`, `.mjs`, `.sh`, `.bat`, `.cmd`, `.yml`).
- **Contenedor de base de datos:** contenedor Docker **`simulador_vehiculos_nuevas_energias`** (`dhi.io/mariadb:12`, versión en vivo **`12.3.4-MariaDB`**), expuesto únicamente en loopback (`127.0.0.1:3306->3306/tcp`) para impedir conexiones directas desde Internet y exigir acceso local o túnel SSH (`ssh -L 3306:127.0.0.1:3306`).

---

---

## 24 · Tecnología de motor de tracción, control y refrigeración (F43 + F49 originales · F46 didáctica)

> **Nota de trazabilidad (v2.3).** El tema se reparte en **dos originales complementarios** que juntos cubren el título completo. **F43** (`8.…`, 8 diapositivas) aporta el sistema de refrigeración motor/MCU y la norma térmica vigente desde el 1 de marzo de 2025. **F49** (`1.…`, 55 diapositivas) aporta el temario teórico del motor y su control —historia, ventajas frente a la combustión, entorno y requisitos, estructura del sistema de propulsión, tipos de motor, tendencias y coincidencia—, que era justamente lo que faltaba cuando se registró `RIE-TRUNCAMIENTO-F43`. La versión didáctica **8b (F46, 46 diapositivas + PDF)** conserva el 100 % de F43 y teje PMSM/IM/SRM, MCU/FOC/MTPA y curvas par-velocidad cruzando el corpus; con F49 esas piezas dejan de ser solo ampliación **C** y pasan a tener fuente primaria. La **versión didáctica 8c (F50, 35 diapositivas + PDF)** se construyó desde F49 con 5 bloques y notas en todas las láminas; se entrega en `Diapositivas didácticas/`.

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

---

## 27 · Arquitectura de base de datos relacional en MariaDB (`BDD Design/` · F51)

> **Propósito.** Unificar en un esquema relacional normalizado (**3FN**, con columnas `JSON` validadas mediante `CHECK (JSON_VALID(...))` únicamente para estructuras variables controladas) el ecosistema educativo gamificado **Didaktikos** y el **Simulador de Electromovilidad**, desplegado y verificado en vivo sobre el contenedor activo **`simulador_vehiculos_nuevas_energias`** (**`12.3.4-MariaDB`**, base `simulador`, motor `InnoDB`, `utf8mb4_unicode_ci`) ([F51]).

### 27.1 Entregables y cumplimiento técnico (`BDD Design/`)

Todos los artefactos se conservan en [`BDD Design/`](../BDD%20Design) en **UTF-8 estricto sin BOM**, con cabecera legal `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0` y sin credenciales ni IPs sensibles incrustadas:

| # | Archivo | Tamaño | Función en la arquitectura |
|---|---|---:|---|
| 1 | `01_trazabilidad_y_arquitectura.md` | 28,3 KB | Matriz Sitio/Corpus → Base de Datos y 9 diagramas Mermaid (`flowchart` macro + 8 subdiagramas `erDiagram`) |
| 2 | `02_ddl_schema_didaktikos_mariadb.sql` | 124,4 KB | Creación de `simulador`, **87 tablas base** en orden topológico, **5 vistas analíticas**, **304 índices**, **146 FK**, **39 `CHECK`** y particionamiento temporal |
| 3 | `03_inserts_catalogos.sql` | 245,5 KB | Poblado íntegro de catálogos reales: RBAC, rangos/logros Didaktikos, 50 fuentes `F1..F50`, químicas/celdas/cargas/fallas/casos `V1..V7`, 16 presets y 4 pistas E-Prix, universidades (`ITZ`/`ITP`/`UTS`), carreras, 12 artículos completos de `wiki/articles/` y banco real de `eval/data/` (60 conceptos, 60 preguntas, 240 opciones con `why` y 10 plantillas dinámicas) |
| 4 | `04_inserts_datos_congruentes.sql` | 59,2 KB | Datos transaccionales congruentes poblando el 100 % de las 87 tablas (1 058 registros en total) |
| 5 | `05_queries_verificacion.sql` | 10,7 KB | 10 consultas SQL reales que auditan boletas, linaje editorial, asientos universitarios, infracciones de examen, telemetría `V1–V7`, ranking E-Prix y CFDI |
| 6 | `06_plan_transicion_api.md` | 8,6 KB | Plan de transición progresiva Frontend → API REST (`/api/v1/*`) manteniendo intacto el modo offline (`file://`) |
| 7 | `.env.example` | 2,3 KB | Plantilla de variables de entorno separando `simulador_app` (mínimos privilegios) del usuario administrativo de migraciones |

### 27.2 Los ocho dominios funcionales y métricas en vivo (`12.3.4-MariaDB`)

| # | Dominio funcional | Tablas | Filas semilla | Entidades y capacidades clave |
|---|---|---:|---:|---|
| **1** | Identidad, autenticación y RBAC granular | 13 | 198 | `users` (Argon2id/bcrypt), `user_profiles`, `user_sensitive_data` (`CURP`/`RFC` segregados), `user_preferences` (`es`/`en`/`zh` + 5 temas), `roles` (8 roles), `permissions` (26), `role_permissions` (65), `user_roles` (alcance global o por universidad), `user_oauth_identities` (Google `sub`), `user_sessions`, `auth_access_logs`, `notifications`, `direct_messages` |
| **2** | Universidades, organización académica y grupos | 8 | 36 | `institutions` (`ITZ`, `ITP`, `UTS`), `campuses`, `academic_programs` (`IIND-2010-227`, `ISIC-2010-224`, `IEME-2010-210`, `ISIE-SEM-2026-02`), `curricula_subjects` (módulo NEV de 26 créditos), `academic_terms`, `course_groups`, `enrollments`, `student_tutor_links` |
| **3** | CMS educativo versionado y Wiki verificable | 11 | 134 | `citation_sources` (`F1..F50`), `subject_areas` (6 áreas Didaktikos), `courses`, `course_versions` (`draft` → `in_review` → `approved` → `published` → `archived`), `course_modules` (10), `lessons`, `lesson_versions`, `learning_resources`, `wiki_articles` (12), `wiki_article_versions` (con citas `[F#·s##]` y confianza `A/B/C`), `content_reviews` |
| **4** | Evaluaciones, banco de reactivos y actas | 13 | 415 | `eval_concepts` (60), `eval_questions` (50 `mc` + 10 `case`), `eval_question_options` (240 opciones con `why`), `eval_dynamic_templates` (10), `eval_exams` (`165 s`, `max_infractions = 2`, `release_at`), `eval_attempts` (`Mulberry32`), `eval_attempt_answers`, `eval_attempt_infractions`, `rubrics`, `rubric_criteria`, `lab_submissions`, `lab_rubric_scores`, `final_grade_records` |
| **5** | Motor de simulaciones, Anexo D y telemetría | 16 | 140 | `sim_catalog` (8 simuladores), `sim_chemistries` (9), `sim_cells` (12), `sim_cell_chemistry_map` (20), `sim_electrical_loads` (14: 6 HV + 8 de 12 V), `sim_fault_definitions` (19 en 4 niveles), `sim_validation_cases` (`V1..V7`), `eprix_platforms` (4), `eprix_circuits` (4), `eprix_car_presets` (16), `simulation_runs`, 4 tablas de detalle por motor y `simulation_telemetry_samples` (particionada) |
| **6** | Gamificación Didaktikos | 9 | 62 | `gamification_ranks` (5 rangos oficiales + escudos SVG), `user_gamification_state` (`LEVEL`, `PUNTOS`, monedas), `gamification_xp_ledger`, `achievements` (12 logros en 3 niveles), `user_achievements`, `timed_challenges`, `challenge_participations`, `saved_game_sessions` (`nueva`/`continuar`), `leaderboard_snapshots` |
| **7** | Planes de pago, licencias y facturación CFDI | 11 | 57 | `subscription_plans` (`FREE_GUEST`, `STUDENT_PRO`, `COURSE_PASS`, `INST_TECNM`), `plan_module_entitlements`, `discount_coupons`, `subscriptions`, `institutional_license_seats` (control de asientos por universidad), `store_items` (`COMPRAS`), `purchase_orders`, `purchase_order_items`, `payments` (tokenizados sin PAN/CVV), `invoices` (CFDI 4.0), `license_agreements_log` (`GPL-3.0-only AND LicenseRef-HEUL-1.0` y Art. 109 LFDA) |
| **8** | Operación, mantenimiento y auditoría | 6 | 24 | `audit_logs` (inmutable antes/después), `maintenance_tickets`, `maintenance_windows`, `system_health_checks`, `feature_flags`, `schema_migrations_log` |
| | **Total verificado en `simulador`** | **87** | **1 058** | **+ 5 vistas analíticas, 304 índices, 146 llaves foráneas y 39 restricciones `CHECK`** |

### 27.3 Cinco vistas analíticas y decisiones clave de ingeniería de datos

1. **Vistas analíticas en producción:**
   - `vw_student_consolidated_report_card`: boleta integral del alumno cruzando mejor examen, promedio de prácticas evaluadas con rúbrica por un **Profesor Evaluador** (`RFC` verificado) y acta final (`final_grade_records`).
   - `vw_eprix_global_leaderboard`: clasificación oficial E-Prix que filtra automáticamente corridas con DNF (`is_dnf = 0`) o desviación en el *ledger* energético superior a `±2 %`.
   - `vw_university_license_utilization`: monitoreo en tiempo real de asientos contratados, ocupados y disponibles para alumnos y docentes por universidad (`ITZ`, `ITP`).
   - `vw_cms_editorial_lineage`: historial unificado de revisiones de cursos y artículos del Wiki creadas por **Usuarios Mayores / Aportadores** y aprobadas para publicación.
   - `vw_exam_integrity_alerts`: detección y auditoría de intentos con infracciones anti-copia (`visibility_hidden`, `window_blur`, `copy_cut_paste`) o anulados automáticamente (`voided_by_infractions`).
2. **Estrategia de telemetría frente a pasos `dt = 1/120 s`:**
   - Mientras los motores físicos de E-Prix y Battery Lab integran a `120 Hz`, la persistencia separa el resumen de KPIs (`simulation_runs` + tablas `sim_run_*_details`) de las series temporales en `simulation_telemetry_samples`, almacenando muestras submuestreadas a `1–2 Hz` más eventos críticos del BMS (`fault_injected`, `derating_active`, `bms_warning`, `lap_cross`, `thermal_cutoff`) sobre particiones trimestrales `PARTITION BY RANGE (TO_DAYS(recorded_at))` (`p2026_q4`, `p2027_q1`, `p2027_q2`, `p_future`).
3. **Transición híbrida *Offline-First* (`06_plan_transicion_api.md`):**
   - El frontend conserva un `LocalStorageAdapter` cuando se abre por `file://` y conmuta a `/api/v1/*` en `https://didaktikos.com.mx` (con sesiones `HttpOnly` en `user_sessions` y ocultamiento en servidor de `correct_option_index`/`why` hasta `release_at`). Al publicar una versión en el CMS de MariaDB, un *publish hook* regenera `wiki/wiki-data.js` y `eval/data/bank.js` para mantener sincronizado el paquete offline.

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
| Banco de evaluación de conceptos (`eval/`) | 60 conceptos · 50 `mc` + 10 `case` (240 opciones con `why`) · 10 plantillas dinámicas | [F42·§21.8] [F51] |
| Reglas del intento de evaluación | 10 preguntas (6+2+2) · 16 s/preg · tope 165 s (2:45) · `maxInfractions = 2` | [F42·§21.8] [F51] |
| Wiki del curso (`wiki/`) | 12 artículos (`f01..f12`) con citas `[F#·s##]` y confianza A/B/C | [F42·§21.8] [F51] |
| Rangos y temas oficiales Didaktikos | 5 rangos (*Novato/Sky, Principiante/Golden, Intermedio/Coral, Avanzado/Aquamarine, Experto/Purple*) · 3 idiomas (`es`/`en`/`zh`) | [F42·§21.8] [F51] |
| Base de datos MariaDB (`simulador`) | MariaDB 12.3.4 (`InnoDB`) · 87 tablas base · 5 vistas · 304 índices · 146 FK · 39 `CHECK` · 1 058 registros iniciales | [F51·§27] |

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
| **SPDX** | Identificador estándar de licencia en la cabecera de cada archivo |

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
| §21 | G14 (**K**) | Plataforma Didaktikos, E-Prix, Battery Lab, REA e ingeniería inversa (F42) |
| §22 | G14 (**K**) | LFDA y licencia híbrida GPL v3 + HEUL v1.0 (F42) |
| §23 | G14 (**K**) | Árbol FHS y mapa de sitio (F42) |
| §24 | G14 (L) | Motor de tracción: historia, tipos, tendencias, refrigeración y matching (F43, F49, F46, F50) |
| §25 | G14 (L) | Enfriamiento, inspección y mantenimiento de la batería (F44, F47) |
| §26 | G14 (L) | Desmontaje y montaje del pack y seguridad (F45, F48) |
| §27 | G14 (K) | Arquitectura de base de datos relacional MariaDB (`simulador`), Wiki, Evaluación y transición API (F51) |
| §8 | G05, G06 | Mercado y producto |
| §9 | G07, G12 | Política y normatividad |
| §10 | G11, G13 | Formación y propuesta ISIC |
| §11-§13 | G10, G14 | Integración y frontera |
| §14 | G08, G09 | México, capacidades y activos |
| Anexo D | G14 (C, K) | Motor de simulación, parámetros y casos de validación |

**Estado del grafo hermano:** G14 v2.4, **353 nodos y 511 aristas**, 12 clústeres (A-L) y 8 vistas
Mermaid. Cualquier cambio en las tablas de este documento debe reflejarse allí y viceversa; los conteos
se recalculan, no se copian.

> **Cómo citar este documento:** «Conocimiento acumulado del Seminario de Electromovilidad ITZ 2026,
> v2.4, 30-11-2026», con la cita de la fuente original que corresponda. No sustituye a la fuente ni a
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
