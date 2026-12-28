# 23 · Taller, diagnóstico, lectura de diagramas y AMEF

> **Resumen didáctico.** El diagnóstico profesional de NEV sigue un método estructurado: seguridad previa, lectura de diagramas eléctricos, escáner OBD-II/UDS, pruebas eléctricas y árboles de decisión AMEF (`114` fallas, `7` sistemas, `55` reglas).

## Conceptos clave

- **Equipos de taller.** Organizados en `4` categorías: comunes, combustión, electrificados y resumen [F80].
- **Método de diagnóstico.** Entrevista/síntoma → lectura de DTC y datos en vivo → diagrama eléctrico → medición física → reparación y borrado/prueba [F82·s07].
- **Lectura de diagramas.** Identificar masas, fusibles, pines de conector, alimentación `KL15`/`KL30`, bus CAN y bucle HVIL [F83].
- **Base de fallas y AMEF (`v2.17`).** `7` sistemas, `59` componentes, `48` síntomas, `114` fallas, `7` árboles de diagnóstico y `55` reglas expertas [F90] (§41).
- **Criterio de acción AMEF.** `RPN = S × O × D`; acción obligatoria si `S ≥ 9`, `RPN > 100` o (`S ≥ 7` y `O ≥ 6`) [F90] (§41).
- **Escáner OBD-II/UDS (`escaner/`).** Módulo Didaktikos con `38` DTC, `20` PIDs y `8` vehículos ISO 3779 (v2.7.0).

## Desarrollo

### Los 7 sistemas del árbol de fallas (`fallas_y_soluciones.json`)

| Sistema | Fallas registradas | Ejemplos críticos |
|---|---|---|
| Almacenamiento (`SIS-ALMACENAMIENTO`) | `17` | Desequilibrio de tensión, fuga térmica, falla de comunicación BMS |
| Tracción (`SIS-TRACCION`) | `25` | Aislamiento bajo en estator, falla IGBT/resolver |
| Distribución AT (`SIS-DISTRIBUCION-AT`) | `16` | Contactor soldado, precarga incompleta, HVIL abierto |
| Carga (`SIS-CARGA`) | `18` | Falla OBC, CC1/CC2 sin reconocimiento, corte térmico |
| Térmico (`SIS-TERMICO`) | `14` | Fuga de refrigerante, bomba de agua detenida, falla compresor |
| Comunicación (`SIS-COMUNICACION`) | `13` | Bus CAN off, pérdida de terminación `60 Ω`, timeout VCU |
| Carrocería y ADAS (`SIS-CARROCERIA-ADAS`) | `11` | Falla EPS, EPB, sensores de cámara/radar |

:::anim arbol-diagnostico-amef "Animación interactiva · Método diagnóstico en 5 etapas y calculadora de riesgo AMEF (RPN = S × O × D) [F82·s07] [F90]"

![Normas de seguridad y proceso básico del diagnóstico.](../site/media/wiki/f23/s07_01_el_proceso_basico_del_diagnostico_el_met.jpg "Fig. 23.1 · Proceso básico del diagnóstico y normas de seguridad. [F82·s07] · Confianza A")

![Esquema de la red de alta tensión: EAC, PDU, PTC y BMS.](../site/media/wiki/f23/s09_04_enclavamiento.jpg "Fig. 23.2 · Red de alta tensión y bucle de enclavamiento. [F87·s09] · Confianza A")

![Equipos de taller: alineación y medición.](../site/media/wiki/f23/s05_02_comun_ruedas_y_alineacion.jpg "Fig. 23.3 · Equipamiento de taller para alineación y chasis. [F80·s05] · Confianza A")

![Escáner de diagnóstico automotriz con cable de conexión.](../site/media/wiki/f23/s19_02_introduccion.jpg "Fig. 23.4 · Escáner de diagnóstico conectado al puerto del vehículo. [F82·s19] · Confianza A")

![Evidencia de falla: fuga térmica por sobrecarga o daño de celda.](../site/media/fallas/f003_fuga_termica_por_sobrecarga_o.jpg "Fig. 23.5 · Falla típica: fuga térmica por sobrecarga. [F84] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Equipos de taller | `4` categorías | [F80] |
| Base de fallas y reglas | `114` fallas · `7` árboles · `55` reglas | [F90] (§41) |
| Escáner Didaktikos (`escaner/`) | `38` DTC · `20` PIDs · `8` vehículos | (§21 / v2.7.0) |
| Umbral RPN de acción AMEF | `S ≥ 9` o `RPN > 100` | [F90] (§41) |

## Errores frecuentes

- **Cambiar piezas por intuición sin leer PIDs ni medir continuidad/aislamiento.** Genera reemplazos innecesarios de BMS o MCU cuando la falla está en un pin sulfatado o fusible [F82·s07].
- **Borrar códigos DTC antes de guardar cuadro congelado (*freeze frame*).** Se pierde la evidencia de tensión, corriente y temperatura en el instante de la falla [F82·s19].

## Demo relacionada

Abre el **Escáner OBD-II / UDS** (`../escaner/dist/index.html`) en modo práctica o examen opaco para leer DTC, graficar PIDs y diagnosticar fallas reales del banco AMEF.
