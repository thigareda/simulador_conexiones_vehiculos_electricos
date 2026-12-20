# 21 · Pruebas, diagnóstico y mantenimiento del tren motriz

> **Resumen didáctico.** El mantenimiento del tren motriz eléctrico combina pruebas de aislamiento de devanados con megóhmetro, verificación de etapas de potencia y sensores del controlador (MCU), desmontaje mecánico ordenado y revisión del reductor-diferencial.

## Conceptos clave

- **Prueba de aislamiento de devanados.** Se mide entre cada fase (`U/V/W`) y chasis usando megóhmetro a tensión nominal (`500 V` o `1 000 V` según plataforma) [F59·s01].
- **Equilibrio trifásico.** Las resistencias entre pares `U-V`, `V-W` y `W-U` deben ser prácticamente idénticas en miliohmios [F59·s08].
- **Pruebas del controlador (MCU).** Verifican diodos de cuerpo/IGBT, condensadores de enlace CC, fuente auxiliar y lectura del resolver [F60].
- **Desmontaje mecánico.** Requiere extractor adecuado para rodamientos, limpieza de superficies de sellado y par de apriete calibrado [F61].
- **Reductor y diferencial.** Reducen las altas RPM del motor (`10 000–16 000 rpm`) multiplicando el par hacia los semiejes [F62].

## Desarrollo

### Procedimiento de prueba en motor y controlador

1. Desenergizar el sistema (`MSD` + `5–10 min` de descarga) y desconectar cables `U/V/W` del inversor [F41·s47] [F59·s05].
2. Medir aislamiento fase-chasis: debe cumplir la norma (`≥ 100 Ω/V`, y típicamente decenas de MΩ en devanado sano) [F38·s15] [F59·s08].
3. Medir resistencia óhmica entre fases con miliohmetro para descartar espiras en corto [F59·s08].
4. En el MCU, comprobar en modo diodo la caída directa de los 6 transistores IGBT y ausencia de corto en bus CC [F60].

:::anim prueba-aislamiento-devanados "Animación interactiva · Prueba de aislamiento de devanados con megóhmetro y desconexión del MCU [F38·s15] [F59·s01]"

![Técnicas de prueba del aislamiento y los devanados.](../site/media/wiki/f21/s01_01_tecnicas_de_prueba_del_aislamiento_los_d.jpg "Fig. 21.1 · Técnicas de prueba del aislamiento de devanados. [F59·s01] · Confianza B")

![Contenido del curso de pruebas de aislamiento.](../site/media/wiki/f21/s02_01_contenido_del_curso.jpg "Fig. 21.2 · Esquema general de pruebas de aislamiento. [F59·s02] · Confianza B")

![Estructura y principio del devanado del motor.](../site/media/wiki/f21/s05_01_estructura_y_principio_de.jpg "Fig. 21.3 · Estructura y principio del devanado. [F59·s05] · Confianza B")

![Sistema de aislamiento del motor eléctrico.](../site/media/wiki/f21/s08_01_sistema_de_aislamiento_del_motor.jpg "Fig. 21.4 · Sistema de aislamiento del motor eléctrico. [F59·s08] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Aislamiento mínimo del sistema AT | `100 Ω/V` | [F38·s15] |
| Fases medidas en devanado | `3` (`U, V, W`) | [F59·s08] |
| Espera de descarga antes de medir | `5–10 min` | [F41·s47] |
| Semiconductores de potencia del puente | `6` IGBT + diodos | [F60] |

## Errores frecuentes

- **Aplicar 1 000 V del megóhmetro con el motor aún conectado al MCU.** Daña irreversiblemente los IGBT y sensores del controlador [F59·s05] [F60].
- **Medir aislamiento con multímetro común.** Un multímetro usa pocos voltios y no detecta fugas que solo rompen bajo alta tensión [F59·s01].

## Demo relacionada

En **Cableado BEV** (`bevWiring`), revisa las conexiones trifásicas entre inversor y motor y verifica el circuito de protección.
