# Evaluación de conceptos · Didaktikos Electromovilidad

Módulo de validación de conocimiento dentro del hub de demos. Cada intento genera un examen
distinto a partir de un banco grande, con límite duro menor a tres minutos.

## 1 · Qué evalúa

La batería cubre los diez módulos del seminario:

1. Conceptos y contexto NEV
2. Fundamentos de electricidad y electrónica
3. Modelos NEV
4. Arquitectura y funcionamiento del vehículo completo
5. Batería de potencia
6. BMS — Sistema de Gestión de Batería
7. Alta tensión y operación segura
8. Balanceo de celdas
9. Vehículos eléctricos de baja velocidad
10. Mercado, política, normatividad y formación

**60 conceptos** (6 por módulo) y **60 preguntas fijas** (50 de opción múltiple y 10 de caso) más
**10 plantillas dinámicas**. El detalle con definiciones, fuentes, respuestas correctas y
justificación de cada distractor está en:

- [`BANCO_CONCEPTOS.md`](BANCO_CONCEPTOS.md)
- [`BANCO_PREGUNTAS.md`](BANCO_PREGUNTAS.md)

Ambos documentos se generan desde `eval/data/module-*.json` con `eval/tools/build-bank.mjs`.

## 2 · Composición de cada intento

| Tipo | Cantidad | Peso |
|---|---:|---:|
| Opción múltiple | 6 | 60 % |
| Caso práctico | 2 | 20 % |
| Dinámica (datos variables) | 2 | 20 % |
| **Total** | **10** | **100 %** |

- El orden de las preguntas y el de las opciones se barajan con un PRNG sembrado por intento.
- Cada inicio de examen crea una selección nueva; si se recarga a mitad del intento, se reanuda
  con el tiempo restante (no se reinicia).
- Las preguntas dinámicas calculan datos nuevos con cada semilla: C-rate, tensión de pack,
  energía, autonomía, resistencias de balanceo, shunt, SOC, celdas, guantes y aislamiento.

## 3 · Reglas de ejecución

- Una pregunta a la vez, sin retroceder.
- **16 segundos por pregunta** y **tope duro de 2:45** (165 s), siempre por debajo de 3 minutos.
- Al agotarse el tiempo de una pregunta se avanza sin respuesta; al agotarse el total se envía.
- La calificación es 1 punto por acierto sobre 10.

> **Adaptación del diseño original.** El prompt de referencia pedía 15 preguntas de 90 s. Ese
> formato dura 22,5 min y choca con la condición de «menos de 3 minutos». Se conservó la lógica
> (banco grande, selección aleatoria, 60/20/20, una a la vez, sin retroceso) y se ajustó el tiempo:
> 10 preguntas × 16 s con tope de 2:45.

## 4 · Seguridad académica

- Copiar, cortar, pegar, arrastrar, menú contextual y selección de texto bloqueados durante el
  examen.
- Atajos `Ctrl/Cmd + C, V, X, A, P, S` interceptados.
- Cambio de pestaña detectado con `visibilitychange`: queda registrado y **dos infracciones anulan
  el intento**.
- Sin calificación ni respuestas correctas dentro del examen.
- La calificación y la revisión se habilitan **solo a partir de `releaseAt`** (cierre del grupo).

**Límite honesto:** el banco viaja al cliente para funcionar sin backend. Las medidas anteriores
disuaden la copia casual, pero no pueden impedir que alguien inspeccione el código, use otro
dispositivo o borre el almacenamiento local. Para una evaluación con garantías haría falta un
servidor que custodie el banco y firme los intentos.

## 5 · Liberación de resultados

En `eval/config.js`:

```js
releaseAt: "2026-12-17T23:59:59-06:00"
```

Antes de esa fecha el alumno recibe un recibo (folio, fecha, tiempo, infracciones) sin calificación
ni respuestas. Después puede abrir la revisión completa: su respuesta, la correcta, la explicación y
la justificación de cada opción.

Para revisar el módulo antes del cierre, en una copia local cambia `releaseAt` por una fecha pasada.
No publiques esa copia.

## 6 · Almacenamiento

| Clave | Contenido |
|---|---|
| `didaktikos.eval.current` | Intento en curso (preguntas congeladas, respuestas, tiempos, infracciones) |
| `didaktikos.eval.attempts` | Historial local de hasta 30 intentos |

Todo vive en `localStorage` del navegador. No hay envío a servidor ni recuperación entre
dispositivos.

## 7 · Cómo añadir o editar preguntas

1. Edita el JSON del módulo en `eval/data/module-XX.json`:
   ```json
   {
     "id": "q5-7",
     "kind": "mc",
     "module": 5,
     "conceptIds": ["c5-2"],
     "prompt": "…",
     "options": [
       {"text": "…", "correct": true, "why": "…"},
       {"text": "…", "correct": false, "why": "…"},
       {"text": "…", "correct": false, "why": "…"},
       {"text": "…", "correct": false, "why": "…"}
     ],
     "explanation": "…",
     "source": "[F31·s18]"
   }
   ```
2. Regenera el banco:
   ```bash
   node eval/tools/build-bank.mjs
   ```
3. Verifica:
   ```bash
   node tools/verify-site.mjs
   node tools/browser-test.mjs <url-del-sitio>
   ```

El validador exige 6 conceptos y 6 preguntas por módulo (5 `mc` + 1 `case`), 4 opciones, una sola
correcta, justificación en cada opción, cita `[F#·s##]` y ausencia de enunciados duplicados.

## 8 · Archivos

```text
eval/
├── index.html
├── eval.css
├── eval.js
├── config.js
├── BANCO_CONCEPTOS.md      generado
├── BANCO_PREGUNTAS.md      generado
├── data/
│   ├── module-01.json … module-10.json
│   ├── bank.js             generado
│   └── dynamic.js          plantillas dinámicas
└── tools/
    └── build-bank.mjs
```
