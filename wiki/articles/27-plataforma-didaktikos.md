# 27 · Plataforma Didaktikos: simuladores, evaluación v2 y escáner OBD

> **Resumen didáctico.** Didaktikos integra en un solo portal el conocimiento del seminario con simuladores interactivos de cableado, batería, autonomía, bus CAN, escáner OBD-II/UDS, evaluación v2 gamificada y gestión docente multi-universidad.

## Conceptos clave

- **Simuladores BEV/HEV (`web/`).** Cableado BEV (`bevWiring`), principios BEV (`bevPrinciples`), híbridos serie/paralelo/combinado, Laboratorio de Baterías (`batteryLab`), Autonomía (`autonomy`) y E-Prix (`eprix`) [F42·§21].
- **Telemetría CAN (`SimuCANConnect/` y `SimuCANBus/`).** Cabina de conductor con 23 ECUs y analizador CAN web con Web Serial API (5 codecs, DBC/J1939, SJA1000) [F66·§21.8].
- **Escáner OBD-II / UDS (`escaner/`).** Diagnóstico interactivo con `38` DTC, `20` PIDs en vivo y `8` vehículos ISO 3779 (v2.7.0).
- **Evaluación v2 (`eval/`).** **257 reactivos** (`131` con imagen, `50` conceptos, `5` tipos: múltiple, negativa, relacionar, hotspot y ramificación), `30 s` por pregunta (`300 s` total), calificación `+1 / −0.5` [§38].
- **Sección Profesor (`profesor/` y `unirse.html`).** Auto-registro docente multi-universidad, grupos, invitaciones con código QR local SVG y boletas CSV (v2.6.0).

## Desarrollo

### Mapa de módulos del ecosistema Didaktikos

| Módulo | Ruta | Función educativa |
|---|---|---|
| Simuladores BEV/HEV | `../web/index.html` | Cableado, física electroquímica, ciclos NEDC/WLTC/CLTC y E-Prix |
| SimuCANConnect | `../SimuCANConnect/index.html` | Cabina de conducción con 23 ECUs y tráfico CAN en vivo |
| SimuCANBus | `../SimuCANBus/dist/index.html` | Analizador CANTest web, decodificador DBC e inyección de fallas |
| Escáner OBD-II/UDS | `../escaner/dist/index.html` | Lectura de DTC, PIDs y evaluación diagnóstica |
| Evaluación v2 | `../eval/index.html` | Examen aleatorio con 5 formatos y retroalimentación inmediata |
| Sección Profesor | `../profesor/index.html` | Gestión de grupos, QR de invitación y seguimiento de alumnos |

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Combinaciones E-Prix | `4` plataformas × `4` químicas = `16` | [F42·§21] |
| Casos de validación Battery Lab | `7` casos (`V1–V7`) | [F42·§21] |
| Banco de evaluación v2 | `257` reactivos · `50` conceptos · `5` tipos | [F65·§31] (§38) |
| Escáner OBD-II/UDS | `38` DTC · `20` PIDs · `8` vehículos | (v2.7.0) |

## Errores frecuentes

- **Intentar abrir rutas protegidas sin iniciar sesión.** El Hub, los simuladores, la evaluación y el escáner requieren sesión activa; la landing y este wiki son públicos [F65·§31].

## Demo relacionada

Abre el **Hub de demos** (`../hub.html`) para acceder a todos los simuladores, el escáner OBD-II y el módulo de evaluación.
