# 24 · Arquitecturas híbridas: PHEV y EREV

> **Resumen didáctico.** Los híbridos enchufables (PHEV) y los eléctricos de autonomía extendida (EREV) combinan carga externa con motor de combustión para eliminar la ansiedad de autonomía, diferenciándose en si el motor térmico puede o no impulsar mecánicamente las ruedas.

## Conceptos clave

- **PHEV (*Plug-in Hybrid Electric Vehicle*).** Admite carga externa y alterna entre modo eléctrico puro, serie, paralelo y carga de batería [F1·s09] [F91·s18].
- **EREV (*Extended-Range Electric Vehicle*).** El motor de combustión funciona **exclusivamente** como generador eléctrico; las ruedas siempre las mueve el motor eléctrico [F1·s10] [F92].
- **Autonomía típica EREV.** Alrededor de `200 km` en modo eléctrico puro y `≈ 1 000 km` de autonomía total combinada [F30·s43].
- **Sistema súper híbrido (ej. BYD DM-i).** Prioriza la tracción eléctrica en ciudad y acopla el motor térmico en alta velocidad mediante embrague dedicado [F91·s18].

## Desarrollo

### Modos de operación PHEV frente a EREV

| Arquitectura | ¿Carga externa? | ¿Motor térmico mueve ruedas? | Ventaja operativa | Fuente |
|---|---|---|---|---|
| **PHEV** | Sí | Sí (en modo paralelo/directo) | Alta eficiencia en autopista a velocidad constante | [F1·s09] [F91·s18] |
| **EREV** | Sí | **No** (solo genera electricidad) | Sensación 100 % eléctrica y motor térmico en punto óptimo | [F1·s10] [F92] |

:::anim modos-phev-erev "Animación interactiva · Flujo mecánico y eléctrico en modos PHEV vs EREV [F91] [F92] [F1·s10]"

![Esquema del sistema súper híbrido BYD DM-i.](../site/media/wiki/f24/s18_01_4_1_caso_1_sistema_super_hibrido_byd_dm.png "Fig. 24.1 · Arquitectura del sistema híbrido enchufable BYD DM-i. [F91·s18] · Confianza B")

![Introducción a arquitecturas híbridas enchufables.](../site/media/wiki/f24/s02_01_introduccion.png "Fig. 24.2 · Clasificación y flujo de potencia híbrido. [F91·s02] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Autonomía eléctrica / total EREV | `≈ 200 km` / `≈ 1 000 km` | [F30·s43] |
| Ventas PHEV en México (2025) | `13 700` unidades | [F1·s39] |

## Errores frecuentes

- **Pensar que en un EREV el motor de gasolina empuja las ruedas en autopista.** En un EREV puro no hay transmisión mecánica hacia el eje; toda la tracción es eléctrica [F1·s10] [F92].
- **Operar un PHEV sin cargarlo nunca.** Aumenta el consumo de combustible respecto a un HEV convencional por el peso extra de la batería [F91].

## Demo relacionada

En el simulador **Híbrido Combinado** (`hybridCombined`), explora cómo cambian los flujos entre motor térmico, generador, batería y motor de tracción.
