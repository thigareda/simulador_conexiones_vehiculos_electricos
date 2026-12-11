# Integración del banco v2 en el sitio · preparación

**Estado:** preparado, **no activado**. Nada de esto se ejecuta en producción hasta que la bandera
`eval_banco_v2` se encienda.
**Fecha:** 08-12-2026 · **Banco:** 177 reactivos v2.0 · **Conocimiento:** v2.13

---

## 1 · Qué cambia y qué no

| Elemento | v1 (hoy) | v2 (preparado) |
|---|---|---|
| Opciones por reactivo | 4 | **10** |
| Correctas | 1 | **3** |
| Tipos | `mc`, `case`, `dynamic` | + `matching_columns`, `image_hotspot`, `scenario_branching` |
| Calificación | acierto/error binario | **parcial**: +1 acierto, −0.5 error, mínimo 0 |
| Persistencia de la respuesta | `selected_option_index` | + `selected_indices_json`, `score_partial` |
| Imagen del reactivo | no existe | `media_path` (columna nueva) |

**Lo que no cambia:** autenticación, puertas de sesión, temporizador, infracciones, `release_at`,
gamificación, esquema de intentos y el motor v1, que sigue disponible.

---

## 2 · Artefactos nuevos (ya escritos)

| Archivo | Qué es | Estado |
|---|---|---|
| `api/lib/eval-bank-v2.mjs` | Carga, valida, compone, sanea y califica el banco v2 | Probado |
| `tools/eval-v2-test.mjs` | 33 pruebas del motor v2 | **33/33 en verde** |
| `BDD Design/08_migracion_banco_v2.sql` | DDL aditiva + bandera + vista de control | Listo para revisar |
| `Conocimiento acumulado/tipos_pregunta.xml` | Contrato de los cinco tipos | Fuente de verdad |
| `Conocimiento acumulado/export/eval_compat.json` | Proyección 4/1 del banco v2 | Listo |

---

## 3 · Cambios pendientes en el servidor (`api/server.mjs`)

### 3.1 Importación (líneas 10–14)

```js
// añadir junto a los imports actuales de eval-bank.mjs
import {
  loadBankV2, composeExamV2, sanitizeV2, gradeAttemptV2,
} from "./lib/eval-bank-v2.mjs";
```

### 3.2 Selección de motor en `/api/v1/eval/attempts` (línea ~1012)

Hoy llama siempre a `generateExamQuestions(seed, composition)`. Debe resolverse por bandera:

```js
const flagV2 = await getFeatureFlag(db, "eval_banco_v2");     // ya existe feature_flags
const seed = Math.floor(Math.random() * 2 ** 31);
const preguntas = flagV2
  ? composeExamV2(BANK_V2, { seed, composition: exam.composition_v2 || COMP_V2 })
  : generateExamQuestions(seed, composition);
```

`BANK_V2` se carga una vez al arrancar con `loadBankV2(ruta)`; si falla la validación, **el servidor
arranca en modo v1** y registra el error (degradación segura).

### 3.3 Congelado del intento

`eval_attempt_answers` hoy guarda `frozen_options_json` (4) y `correct_option_index` (1). Para v2:

- `frozen_options_json` = las 10 opciones **barajadas** (`[{texto}]`).
- `correct_option_index` = **NULL** en v2; la clave va en `selected_indices_json` invertida o en una
  columna nueva `correct_indices_json` (recomendado: añadirla en la migración como TEXT NULL).
- `payload_json` de la pregunta se copia al intento congelado para no depender del banco si este cambia.

### 3.4 Calificación (`finalizeAttemptServerSide`, líneas 151–214)

El bucle actual compara un índice único (línea 176). Debe ramificarse:

```js
if (attempt.bank_version === "2.0") {
  const resultado = gradeAttemptV2(frozenV2, submittedAnswers);
  autoScorePct = resultado.pct;
  // guardar por reactivo: selected_indices_json, score_partial
} else { /* ruta v1 intacta */ }
```

**Regla de negocio:** el puntaje parcial se redondea a 2 decimales y `auto_score_pct` sigue siendo
`sum(score)/n*100`. El umbral de 70 % para XP se mantiene.

### 3.5 Saneado hacia el cliente (líneas 902 y 999)

Sustituir `sanitizeQuestionsForClient(...)` por `sanitizeV2(...)` cuando el intento sea v2. La prueba
`tools/eval-v2-test.mjs` verifica que **no se filtren** `correcta`, `respuesta_correcta`, `why`,
`consecuencias`, `zona_correcta` ni `optima`.

---

## 4 · Cambios pendientes en el cliente (`eval/eval.js`, `eval/eval.css`)

`renderExam()` (línea 306) hoy pinta un `radiogroup` (líneas 338–344). Para v2:

| Tipo | Render | Interacción | Envío |
|---|---|---|---|
| `multiple_choice` / `negative_choice` | 10 tarjetas con **checkbox**, contador «3 de 3» | máximo 3; bloquea la cuarta | arreglo de índices |
| `matching_columns` | dos columnas; izquierda fija, derecha barajada | arrastrar o seleccionar-par | objeto `{termino: índice}` |
| `image_hotspot` | `<img>` con proporción fija y capa de clic | clic único; guarda `x,y` normalizados | `{x, y}` en 0–1 |
| `scenario_branching` | contexto + 3–4 botones de decisión | un clic; muestra la consecuencia y luego «continuar» | `id` de la decisión |

**Detalles que importan**

- El contador y el botón «siguiente» deben deshabilitarse hasta tener **exactamente 3** en los tipos de
  opción múltiple.
- Para hotspot, calcular la coordenada con `getBoundingClientRect()` y dividir entre ancho/alto, para que
  no dependa del zoom ni del dispositivo.
- Para relacionar, no mostrar nunca el orden canónico: el servidor ya baraja y remapea.
- El temporizador de 2:45 sigue igual; si un tipo nuevo necesita más tiempo, se ajusta por examen en
  `eval_exams.seconds_per_question`, no en el cliente.

---

## 5 · Migración de datos

1. **Esquema:** aplicar `BDD Design/08_migracion_banco_v2.sql` (aditivo; no borra nada).
2. **Carga del banco:** `tools/import-eval-bank-v2.mjs` (incluido) inserta los 177 reactivos:
   - `eval_questions` con `bank_version='2.0'`, `question_type`, `correct_count=3`, `media_path`,
     `payload_json` (columnas, zona o decisiones).
   - `eval_question_options` con las 10 opciones y `is_correct` en las 3 correctas.
3. **Medios:** copiar `Conocimiento acumulado/media/preguntas/` a la raíz servida
   (`Simulador/Conocimiento acumulado/media/` ya está dentro del árbol y Nginx bloquea `Conocimiento
   acumulado/`: **hay que publicar una ruta nueva**, p. ej. `/media/eval/`, y ajustar `media_path`).
4. **Compatibilidad:** el banco v1 se conserva; `export/eval_compat.json` permite seguir evaluando con
   el motor viejo si algo falla.

---

## 6 · Despliegue por fases

| Fase | Acción | Criterio de salida |
|---|---|---|
| 0 | Aplicar SQL y cargar el banco con la bandera apagada | `vw_eval_bank_v2_status` muestra 177 y 3 marcas |
| 1 | Probar en local con `node tools/eval-v2-test.mjs` y una sesión de prueba | 33/33 y un intento completo en 100 % |
| 2 | Encender la bandera **solo** para tu cuenta (`rollout_rules_json`) | 3 intentos correctos sin fugas |
| 3 | 10 % de estudiantes de un grupo | sin incidencias en 48 h |
| 4 | 100 % del grupo piloto | acta de cierre |

**Rollback:** `UPDATE feature_flags SET is_enabled = 0 WHERE flag_key='eval_banco_v2';` y el sitio vuelve
al motor v1 en el siguiente intento. Los intentos v2 ya creados se califican con su propio motor porque
el `payload_json` quedó congelado.

---

## 7 · Pruebas de aceptación

1. **Motor:** `node tools/eval-v2-test.mjs` → 33/33.
2. **Fugas:** inspeccionar la respuesta de `/api/v1/eval/attempts` y comprobar que no aparece ninguna
   clave; el test ya lo cubre sobre el módulo.
3. **Parcial:** 3 correctas = 100 % del reactivo; 2 + 1 error = 50 %; 3 errores = 0.
4. **Tipos:** un intento con los cinco tipos se completa y califica.
5. **Regresión v1:** con la bandera apagada, un intento nuevo sigue funcionando igual que antes.
6. **CSP:** las imágenes del banco deben cargar con `img-src 'self'`; verificar en la consola del
   navegador.
7. **Accesibilidad:** los 10 checkboxes se navegan con teclado y el contador se anuncia con `aria-live`.

---

## 8 · Riesgos

| Riesgo | Mitigación |
|---|---|
| El motor v1 y el v2 divergen | el v1 no se toca; el v2 va por bandera y por `bank_version` |
| Fuga de la clave en el cliente | saneado probado; nunca se envían `correcta`, `why` ni `consecuencias` |
| `payload_json` crece y ralentiza | solo se copia al intento, no se consulta en listados |
| Imágenes bloqueadas por Nginx | ruta pública nueva y `img-src` explícito |
| Puntuación parcial confusa para el alumno | mostrar «2 de 3 correctas» y el puntaje del reactivo en la revisión |
| Check de 4 opciones en la BD | la migración lo reemplaza por 1–10 |

---

## 9 · Lo que falta decidir contigo

1. **Peso por tipo** en el examen (propuesta: 5 múltiple + 2 negativa + 1 relacionar + 1 hotspot +
   1 escenario = 10 reactivos).
2. **Tiempo:** 16 s por reactivo sigue sirviendo para opción múltiple, pero un hotspot o un escenario
   necesitan 25–30 s; propuesta: 20 s de media y `total_seconds` 200.
3. **Ruta pública de medios** (`/media/eval/` frente a otra).
4. **Crédito parcial:** si se queda en 0.5 por acierto y −0.25 por error (más indulgente) o se mantiene
   +1 / −0.5.


---

## 10 · Formas fijas del piloto psicométrico

El piloto no usa composición aleatoria: sirve **cinco formas fijas** (A–E) definidas en
`_work/piloto/formas.json`, con 59–60 reactivos cada una y 20 anclas comunes.

### Motor

```js
import { loadBankV2, composeFixedFormV2, gradeAttemptV2 } from "../api/lib/eval-bank-v2.mjs";

const bank = loadBankV2("Conocimiento acumulado/banco_preguntas.json");
const items = formaA.map((a) => a.item);              // orden exacto de la forma
const preguntas = composeFixedFormV2(bank, { items, seed: intentoId });

// … el alumno contesta …
const nota = gradeAttemptV2(preguntas, respuestas);   // { pct, total, detalle }
```

`composeFixedFormV2` valida que los reactivos existan y no se repitan, respeta el orden de la forma y
baraja opciones con la semilla del intento (la clave se remapea sola). Las anclas no reciben trato
especial: ya vienen en la forma.

### Base de datos

`BDD Design/09_piloto_psicometrico.sql` crea:

| Tabla | Para qué |
|---|---|
| `piloto_formas` | las cinco formas |
| `piloto_forma_items` | reactivo, posición y marca de ancla |
| `piloto_aplicaciones` | folio, forma, tiempos, nota y demografía agregada |
| `piloto_respuestas` | respuesta, puntaje y tiempo por reactivo |
| `vw_piloto_respuestas` | vista plana para el CSV |
| `vw_piloto_avance` | aplicaciones y nota media por forma |

### Herramientas

```bash
node tools/import-piloto-formas.mjs             # simulación
node tools/import-piloto-formas.mjs --apply     # carga las formas
node tools/export-piloto.mjs --out=respuestas.csv
python _work/piloto/analizar_piloto.py respuestas.csv
```

### Pruebas

`tools/piloto-formas-test.mjs` (12 pruebas) comprueba cobertura de los 217 reactivos, anclas, reparto por
tipo, orden, barajado y calificación de un intento perfecto. Se ejecuta sin base de datos.
