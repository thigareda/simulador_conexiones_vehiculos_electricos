# Integración del sitio: landing, wiki y hub de demos

> Documento actualizado en la reestructuración v2. Describe la arquitectura de información, el
> contrato de acceso a las demos y los pasos para añadir contenido sin romper el motor existente.

---

## 1 · Arquitectura de información

```text
Simulador/
├── index.html              LANDING pública (hero, módulos, wiki, CTA)
├── login.html              LOGIN local (didaktiko / demo) + Google opcional
├── hub.html                HUB de demos — PROTEGIDO
├── eval/                   EVALUACIÓN — PROTEGIDA
│   ├── index.html          interfaz del examen
│   ├── config.js           composición, tiempos y liberación de resultados
│   ├── data/               banco (module-*.json, bank.js, dynamic.js)
│   └── BANCO_*.md          conceptos y preguntas con justificaciones
├── wiki/
│   ├── index.html          LECTURA del wiki (público)
│   ├── wiki.js             índice, rutas por hash y render
│   ├── wiki-data.js        payload offline generado (no editar a mano)
│   ├── articles/*.md       fuente de los 12 artículos
│   └── tools/              extractores y empaquetador
├── site/
│   ├── css/site.css        piel Didaktikos del sitio público
│   └── js/                 session.js · site.js · site-i18n.js · login.js
├── web/
│   ├── index.html          SPA de simuladores — PROTEGIDA
│   ├── js/                 motor y módulos (i18n.js, simulator.js, …)
│   ├── css/                estilos del simulador
│   ├── eprix/              E-Prix (eprix.html es ruta protegida)
│   └── vendor/didaktikos/  tokens, componentes y activos vendored
├── tools/                  verificación estática, prueba de navegador, capturas
├── README_AUTH.md          login local, sesión y limitación de seguridad
└── CHANGELOG.md            rutas y claves i18n de esta versión
```

**Regla única.** Landing, login y wiki son públicos. **Toda** ruta que monte un simulador o una
evaluación exige sesión. No hay excepciones ni enlaces directos sin gate.

---

## 2 · Contrato de acceso

Cada página protegida declara su profundidad y llama a la sesión antes de cargar el motor:

```html
<html data-site-root="../">           <!-- "" raíz · "../" web/ · "../../" web/eprix/ -->
<head>
  <script src="../site/js/session.js"></script>
  <script>DidakSession.requireSession({ loginPath: "../login.html" });</script>
</head>
```

- `requireSession()` no devuelve nada si redirige; oculta el documento mientras navega para evitar
  el destello del contenido protegido.
- El destino se conserva en `next`, relativo a `Simulador/`, y se sanea con `safeNext()`.
- La sesión vive en `localStorage` (`didaktikos.session`) con respaldo en `sessionStorage`.
- `login.js` valida las credenciales y llama a `DidakSession.login()`.

Detalle completo en [`README_AUTH.md`](README_AUTH.md).

---

## 3 · Cómo añadir una demo nueva

1. **Crea la vista** dentro de la SPA (`web/index.html` + `web/js/app.js`) o como página autónoma
   bajo `web/`.
2. **Protege la ruta**:
   - Si es vista de la SPA, ya hereda el gate de `web/index.html`.
   - Si es página aparte, añade `data-site-root` y el bloque de `requireSession()` del punto 2.
3. **Añade la tarjeta** en `hub.html` dentro del grupo correcto:
   ```html
   <a class="demo-card" href="web/index.html?view=batteryLab">
     <span class="demo-icon" aria-hidden="true">🔋</span>
     <h3 data-i18n="demo_battery_lab">Battery Design Lab</h3>
     <p data-i18n="demo_battery_lab_desc">Descripción…</p>
     <span class="demo-open" data-i18n="hub_open">Abrir demo</span>
   </a>
   ```
4. **Traduce** las claves nuevas en `site/js/site-i18n.js` para `es`, `en` y `zh` (mismo conjunto de
   claves en los tres idiomas).
5. **Si la demo es una vista de la SPA**, habilita el enlace profundo en `app.js`
   (`allowedViews` o `SIMULATOR_DATA`).
6. Ejecuta `node tools/verify-site.mjs` y `node tools/browser-test.mjs <url>`.

> No modifiques `simulator.js`, `battery_*`, `autonomy.js` ni `eprix/` para integrar la navegación.
> El motor se conserva intacto; solo cambia dónde se enlaza.

---

## 4 · Cómo añadir un artículo al wiki

1. Crea `wiki/articles/NN-slug.md`. Estructura obligatoria:
   ```markdown
   # N · Título

   > **Resumen didáctico.** Dos o tres frases.

   ## Conceptos clave
   - **Término.** … [F31·s16]

   ## Desarrollo
   ### Subtítulo
   Texto con tabla GFM y columna de fuente.

   ## Cifras citadas
   | Dato | Cifra | Fuente |
   | --- | --- | --- |
   | … | … | [F31·s16] |

   ## Errores frecuentes
   - **Error.** Corrección. [cita]

   ## Demo relacionada
   Qué debe hacer el estudiante en la demo.
   ```
2. Regenera el payload: `node wiki/tools/build-wiki-data.mjs`.
3. Añade el artículo a `ARTICLES` en `wiki/wiki.js` (`id`, `num`, `icon`, claves de título y
   descripción, `demo` y `demoLabel`).
4. Traduce las claves nuevas en `site-i18n.js` (los tres idiomas) y, si aplica, añade la tarjeta en
   la landing.
5. Verifica: `node tools/verify-site.mjs`.

**Citas.** Toda cifra lleva `[F#·s##]` (diapositiva), `[F#·n##]` (notas) o `[F#·p##]` (página).
No se publica una cifra sin fuente. La confianza se interpreta como A (explícito), B (inferencia
directa) o C (interpretación o cálculo).

---

## 5 · Idiomas

`web/js/i18n.js` conserva el motor original:

- `SUPPORTED_LANGS = ["es", "en", "zh"]`, clave `simulador_lang`.
- Atributos `data-i18n`, `data-i18n-html`, `data-i18n-title` y `data-doc-title`.
- `I18N.register(packs)` permite que `site-i18n.js` añada claves sin reescribir el paquete.

Reglas:

1. Ningún texto de interfaz se escribe solo en HTML: siempre `data-i18n` con clave en los tres
   idiomas.
2. El contenido largo del wiki queda en español canónico con aviso `wiki_lang_notice`.
3. El selector ES / EN / 中文 está presente en landing, login, hub y wiki; la SPA conserva el suyo.
4. Al cambiar idioma se emite `sim:langchange`; las vistas que generan HTML escuchan el evento y se
   vuelven a pintar (hub, wiki, login y SPA ya lo hacen).

---

## 6 · Enlaces profundos de la SPA

`web/index.html` acepta:

| Parámetro | Valores |
|---|---|
| `view` | `home`, `bevMenu`, `hevMenu`, `batteryLab`, `autonomy`, `notes`, `eprix`, `simulator` |
| `module` | `bevWiring`, `bevPrinciples`, `hybridSeries`, `hybridParallel`, `hybridCombined` |

Ejemplos:

```text
web/index.html?view=simulator&module=bevWiring
web/index.html?view=batteryLab
web/index.html?view=eprix
```

Sin parámetros válidos se conserva la portada. El enlace profundo no salta el gate: `web/index.html`
ya está protegida.

---

## 7 · Criterios de aceptación y cómo comprobarlos

| Criterio | Comprobación |
|---|---|
| `index.html` abre la landing | `browser-test`: «landing: no redirige» |
| Sin sesión, toda demo va al login | `browser-test`: bloque «gate:» (SPA, E-Prix, hub) |
| `didaktiko` / `demo` abre el hub | `browser-test`: «login: redirige al hub» |
| ES / EN / 中文 en todas las vistas | `verify-site` (cobertura de claves) + `browser-test` (persistencia) |
| Wiki con citas verificables | `verify-site`: 12 artículos, citas mínimas; `browser-test`: render y TOC |
| Estilo Didaktikos | tokens vendored, HUD, botones, modo oscuro, 5 temas |
| Motor intacto | `simulator.js`, `battery_*`, `autonomy.js` y `eprix/` sin cambios funcionales |
| Evaluación con banco y <3 min | `browser-test`: bloque «eval:» (banco, composición, tiempo, gate, infracciones y revisión) |

Comandos:

```bash
node tools/verify-site.mjs
node tools/browser-test.mjs <url-del-sitio>
```

---

## 8 · Evaluación de conceptos

El hub enlaza `eval/index.html`, una ruta protegida como cualquier simulador.

- **Banco:** 60 conceptos (6 por módulo), 60 preguntas fijas (50 `mc` + 10 `case`) y 10 plantillas
  dinámicas. Los documentos `eval/BANCO_CONCEPTOS.md` y `eval/BANCO_PREGUNTAS.md` incluyen
  definiciones, respuestas correctas y justificación de cada distractor.
- **Intento:** 10 preguntas (6 opción múltiple, 2 caso, 2 dinámica), orden y opciones barajados con
  una semilla nueva. Recargar a mitad reanuda el intento; no lo reinicia.
- **Tiempo:** 16 s por pregunta y tope de 2:45 (`eval/config.js`), siempre por debajo de 3 minutos.
- **Seguridad:** copiar/pegar y menú contextual bloqueados; cambio de pestaña detectado; dos
  infracciones anulan el intento; calificación y respuestas solo desde `releaseAt`.
- **Persistencia:** `didaktikos.eval.current` y `didaktikos.eval.attempts` en `localStorage`.

Para editar preguntas: modifica `eval/data/module-XX.json`, ejecuta
`node eval/tools/build-bank.mjs` y vuelve a pasar las pruebas. El validador exige 6 conceptos y 6
preguntas por módulo, 4 opciones, una correcta y justificación en cada opción.

Detalle completo en [`eval/README.md`](eval/README.md).

---

## 9 · Notas de mantenimiento

- `wiki/wiki-data.js` es **generado**. Edita los `.md` y vuelve a ejecutar el empaquetador.
- `site/css/site.css` y `web/css/didaktikos-theme-bridge.css` comparten el chip de sesión: si cambias
  uno, replica el cambio en el otro.
- Los archivos `.md` de la raíz (`README_AUTH.md`, `INTEGRATION.md`, `LICENSE.md`) se enlazan desde
  la landing; si se mueven, actualiza los `href`.
