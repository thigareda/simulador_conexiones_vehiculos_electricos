# PROMPT MEJORADO · Auditoría Global del Sitio y Paridad Trilingüe (`es` / `en` / `zh`) en Didaktikos

Actúa como ingeniero QA / SRE y desarrollador frontend senior en `/var/www/simulador` (`https://didaktikos.com.mx`). Tu misión es realizar una **revisión global del sitio completo** (rutas públicas, protegidas, API, CSP, enlaces locales, modo `file://` y `https://`) y **verificar e implementar la paridad completa de los tres idiomas (`es`, `en`, `zh`) en TODOS los módulos**, sin romper ninguna funcionalidad existente.

---

## 0 · Reglas del repositorio (no negociables)
1. **CSP estricta de Nginx:** `script-src 'self'`, `img-src 'self' data:;`. Cero scripts inline nuevos, cero CDNs externos.
2. **Offline + Online:** toda página protegida debe usar `site/js/api.js` + `site/js/session.js` + `site/js/session-gate.js` (o equivalente IIFE en React/Vite) y funcionar tanto en `https://didaktikos.com.mx` como en `file://`.
3. **Persistencia de idioma:** usar la clave única `localStorage.simulador_lang` (`es` | `en` | `zh`), el evento `sim:langchange` y sincronizar con `PATCH /api/v1/user/preferences` vía `DidakApi.syncPreferences({ lang })`.
4. **Cero pérdida de funcionalidades:** respetar los 5 temas `--ddk-*`, modo claro/oscuro, `eval` v1/v2, `piloto`, `diag` AMEF, `SimuCANBus`, `SimuCANConnect` y `escaner/`.

---

## 1 · Inventario completo de módulos y páginas a auditar (18 rutas HTML)

1. **Sitio principal y acceso:** `index.html`, `login.html`, `hub.html`, `unirse.html`
2. **Simuladores base (`web/`):** `web/index.html` (BEV Wiring, BEV Principles, HEV Series/Parallel/Combined, Battery Lab, Autonomy Lab, Notas) y `web/eprix/eprix.html`
3. **Wiki y Evaluación:** `wiki/index.html`, `eval/index.html`, `eval/piloto.html`
4. **Sección Profesor:** `profesor/index.html`, `profesor/registro.html`
5. **Sistema Experto AMEF (`/diag/`):** `site/diag/index.html`, `site/diag/falla.html`, `site/diag/editor.html`, `site/diag/arbol.html`
6. **Bus CAN:** `SimuCANBus/dist/index.html`, `SimuCANConnect/index.html`
7. **Escáner OBD-II / UDS + Osciloscopio 4CH:** `escaner/dist/index.html`

---

## 2 · Fase 1 — Auditoría automatizada global (sin modificar aún)

Ejecuta y reporta el estado inicial de:
1. **Puerta de sesión y enlaces rotos:** comprobar que las 18 rutas HTML existen, cargan sin 404 sus CSS/JS/SVG/PNG y tienen puerta de sesión las rutas protegidas.
2. **Paridad de diccionarios i18n (`es` vs `en` vs `zh`):**
   - `web/js/i18n.js` + `site/js/site-i18n.js`
   - `SimuCANBus/src/i18n/translations.ts`
   - `escaner/src/i18n.ts`
   - Detectar módulos sin selector de idioma o con textos literales en español sin traducir (`SimuCANConnect/`, `site/diag/`, `eval/piloto.html`, `profesor/`, `unirse.html`, `components/scope/`).
3. **Salud de backend, BD y Nginx:**
   - `node tools/verify-site.mjs`
   - `node tools/api-security-test.mjs`
   - `curl -sI` sobre las 18 rutas HTML y verificación de cabeceras CSP.

---

## 3 · Fase 2 — Remediación de paridad trilingüe (`es` / `en` / `zh`) y hallazgos

Para cada módulo con faltantes:
1. **Páginas HTML vanilla (`eval/piloto.html`, `profesor/*.html`, `unirse.html`, `site/diag/*.html`, `SimuCANConnect/index.html`):**
   - Añadir selector de idioma (`ES | EN | 中文`) en la barra superior usando el mismo patrón `.site-lang` / `.lang-btn`.
   - Cargar `web/js/i18n.js` + `site/js/site-i18n.js` (o diccionario propio registrado con `I18N.register(...)`) y etiquetar etiquetas, botones, encabezados, placeholders y mensajes JS con `data-i18n` / `I18N.t(key)`.
   - Garantizar **100 % de paridad** entre `es`, `en` y `zh` (mismas claves en los tres idiomas).
2. **Módulos React/Vite (`escaner/src/` y `SimuCANBus/src/`):**
   - Mover cualquier texto fijo de interfaz en `escaner/src/App.tsx` y `escaner/src/components/scope/*.tsx` a `escaner/src/i18n.ts` con las mismas claves en `es`, `en` y `zh` (conservando el aviso técnico sobre datos canónicos/citas en español cuando aplique).
   - Recompilar `escaner/` (`tsc --noEmit && vitest run && npm run build`) verificando bundle IIFE ≤ 900 KB gzip.
3. **Ampliar `tools/verify-site.mjs`:**
   - Incluir las 18 páginas HTML en `HTML_PAGES`.
   - Verificar automáticamente paridad `es === en === zh` en `site-i18n.js`, `escaner/src/i18n.ts` y `SimuCANBus/src/i18n/translations.ts`.
   - Verificar que todas las rutas protegidas carguen `session-gate.js` / `requireSession` y que no haya enlaces locales rotos.

---

## 4 · Fase 3 — Criterios de aceptación (bloqueantes)

1. `node tools/verify-site.mjs`: **0 errores** cubriendo las **18 páginas HTML** y **100 % de paridad** `es / en / zh`.
2. `cd escaner && npx tsc --noEmit && npx vitest run && npm run build`: **120/120** pruebas en verde y bundle ≤ 900 KB gzip.
3. `node tools/api-security-test.mjs`: **16/16** en verde.
4. `node tools/eval-v2-test.mjs` (37/37) y `node tools/piloto-formas-test.mjs` (12/12) en verde.
5. Verificación HTTP `200` en `https://didaktikos.com.mx` para las 18 páginas y `403` en `escaner/src/`, `escaner/data/`, `api/` y `.env`.
6. Entregar tabla resumen `módulo → archivo i18n → claves es/en/zh → estado HTTP → pruebas`.
