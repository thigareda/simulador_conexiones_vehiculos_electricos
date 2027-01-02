# PROMPT MAESTRO REFINADO · Didaktikos v3.7.0 · Rediseño Analítico de `visitas.html` con Tokens `--ddk-*`

> **Base verificada:** `7a9f54c` (`v3.6.0` en producción) · **Análisis técnico:** [`ANALISIS_Y_FACTIBILIDAD_V37.md`](ANALISIS_Y_FACTIBILIDAD_V37.md)
> **Estado:** Prompt listo para ejecutar en servidor (`P0`–`P6`). No modifica la lógica de privacidad verificada (`0` GeoIP externa, `0` IPs en claro, `0` PII).

---

## Prompt listo para copiar y ejecutar (v3.7.0)

````markdown
Actúa como **Arquitecto Principal Full-Stack, Especialista UI/UX en Sistemas de Diseño Didaktikos y Guardián de Seguridad** sobre `/var/www/simulador` (`$SRC`) y `/var/www/didaktikos-prod` (`$PUB`).

Rediseña **`visitas.html`**, **`site/css/visitas.css`**, **`site/js/visitas.js`** y extiende de forma retrocompatible **`api/lib/stats-routes.mjs`** para convertir la página pública de analítica de comunidad en un **dashboard analítico académico limpio**, **100 % adaptado a los tokens `--ddk-*` de Didaktikos** (`web/vendor/didaktikos/css/didaktikos-tokens.css`), **CSP-safe** y **trilingüe (`es`/`en`/`zh`)**.

---

## Reglas de Diseño, Paletas y Seguridad (NO negociables)

1. **Prohibido hardcodear colores ajenos o Tailwind CSS:**
   - **NO usar** Tailwind CSS ni hexadecimales fijos de la maqueta (`#163042`, `#F2F6F9`, `#FFFFFF` fijo, `#0B4F6C`, `#EBF3F7`) que rompen las 5 paletas de tema (`sky`, `coral`, `golden`, `aquamarine`, `purple`) y el modo oscuro (`[data-mode="dark"]`).
   - **SÍ usar** exclusivamente las variables oficiales de `web/vendor/didaktikos/css/didaktikos-tokens.css` adaptadas al contexto analítico:
     - Topbar: `var(--ddk-nav-bg)` (o `var(--ddk-hud-bg)`), texto heredado de `.site-topbar`.
     - Lienzo limpio sin ruido visual: `body.ddk-visitas-clean { background-color: var(--ddk-bg-canvas); background-image: none; }` (elimina la textura de robots conservando el color de tema activo claro u oscuro `#1A132B`).
     - Tarjetas KPI, gráficas y controles: `background: var(--ddk-bg-surface)`, borde `1px solid var(--ddk-border-subtle)`, sombra `var(--ddk-shadow-card)`, radio `var(--ddk-radius-md)` (`18px`) o `14px`.
     - Texto principal y secundario: `var(--ddk-text-primary)` y `var(--ddk-text-secondary)`.
     - Serie principal / mapa activo / barras de estado: `var(--ddk-accent-strong)` y `var(--ddk-sky)` (`color-mix` suave para pista vacía sobre `var(--ddk-bg-surface-soft)`).
     - Verificado / tendencia positiva: `var(--ddk-success)` / `var(--ddk-aquamarine)`.
     - Top Universidades (doble barra apilada): barra superior de **visitas** en `var(--ddk-purple)` y barra inferior de **usuarios** en `var(--ddk-aquamarine)` / `var(--ddk-success)`.
     - Avisos / públicos sin institución / acentos secundarios: `var(--ddk-golden)` y `var(--ddk-coral)`.
     - Banner de privacidad: `background: color-mix(in srgb, var(--ddk-sky) 12%, var(--ddk-bg-surface))`, borde `1px solid color-mix(in srgb, var(--ddk-accent-strong) 35%, transparent)`.

2. **Topbar canónica Didaktikos:**
   - Reemplazar los controles heredados de `visitas.html` (`.lang-switch` / `#theme_toggle`) por la barra estándar de `index.html`: selector de **5 temas** (`.ddk-theme-dots` `[data-ddk-theme]`), interruptor claro/oscuro **`#ddk_mode_toggle`**, selector de idioma **`.site-lang` (`.lang-btn` `ES | EN | 中文`)** y chip de sesión **`[data-session-member]`** (`hub.html` directo si autenticado, `login.html?next=hub.html` si invitado).
   - **Página pública:** no agregar `session-gate.js` (cualquier visitante puede ver los totales agregados sin login).

3. **Sin logotipos de terceros ni librerías pesadas (`GEMINI.md §2–§4`):**
   - **Cero** escudos universitarios externos: representar cada universidad con un **avatar monograma circular tipográfico** (`ITZ`, `ITP`, `UTS`) coloreado con tokens `--ddk-*`.
   - **Cero** librerías externas (`d3`, `topojson`, `chart.js`, `jspdf`, `tailwind`, Google Fonts).
   - **Cero** descargas GeoIP: el mapa mundial es un SVG vectorial ligero inline (`< 8 KB`) construido con `document.createElementNS`.

4. **CSP estricta y `file://`:**
   - `0` `<script>`/`<style>`/`style=`/`on*=` inline en HTML o en strings JS.
   - `0` `innerHTML` con datos de respuesta API (`createElement` + `createElementNS` + `textContent`).
   - Degradación limpia bajo `file://` y cuando `totalVisits === 0` (`0 %` o `—`, nunca `NaN %` ni `>100 %`).

---

## Arquitectura Funcional y Cambios Técnicos

### A · Extensión retrocompatible en `api/lib/stats-routes.mjs` (`0` cambios DDL)
Ampliar `GET /api/v1/stats/geo-breakdown`:
1. Parámetros opcionales validados:
   - `range=30d|90d|all|custom` (si `custom`, aceptar `from=YYYY-MM-DD` y `to=YYYY-MM-DD` validados por regex y rango ≤ `3660` días).
   - `institution=<code>` (`^[A-Z0-9_-]{2,30}$`, opcional; filtra `institution_id` por `institutions.code`).
   - Cachear en `geoCache` por clave compuesta `${range}:${from}:${to}:${institution}`.
2. Nuevos campos aditivos en el JSON (conservando intactos `summary`, `byCountry`, `byState`, `byUniversity`):
   - `generatedAt`: `new Date().toISOString()`.
   - `previousSummary`: delta porcentual de visitas frente a la ventana inmediata anterior (para `30d`/`90d`/`custom`; `null` en `all` o si el periodo previo tuvo `0` visitas) y usuarios nuevos comparados por `users.created_at`.
   - `dailySeries`: últimos 30 días de actividad (`SELECT DATE_FORMAT(visited_on, '%Y-%m-%d') AS date, COUNT(*) AS totalVisits, SUM(geo_source='institution') AS verifiedVisits FROM site_visit_events ... GROUP BY visited_on ORDER BY visited_on ASC`) para dibujar *sparklines* SVG reales.
   - `institutionsCatalog`: lista de `{ code, name }` de `institutions` activas para poblar el filtro desplegable.
   - Asegurar **cero PII, cero correos, cero IPs** en la respuesta.

### B · Layout y Controles en `visitas.html` + `site/css/visitas.css`
1. **Encabezado:** botón píldora/Assist Chip `← Volver al inicio` (`index.html`), título `<h1>` y subtítulo trilingües.
2. **Barra de controles (`max-width: 1280px`):**
   - **Izquierda:** chips/segmentado de periodo (`Últimos 30 días`, `Últimos 90 días`, `Todo el histórico`) + rango compacto de fechas (`<input type="date" id="visitas_from">` y `<input type="date" id="visitas_to">` con botón aplicar).
   - **Derecha:** `<select id="visitas_inst_filter">` (*Todas las instituciones* + catálogo) + botones **Exportar CSV** y **Imprimir / PDF**.
3. **Fila de 4 KPIs (`repeat(4, 1fr)`, `2` en tablet `≤ 960px`, `1` en móvil `≤ 600px`):**
   - **KPI 1:** Usuarios registrados + chip/texto de variación real vs periodo anterior + *sparkline* SVG + pie *Estudiantes y académicos*.
   - **KPI 2:** Visitas registradas + subtítulo *Verificadas + Públicas* + *sparkline* SVG.
   - **KPI 3:** Visitas verificadas + porcentaje real `(verifiedVisits / totalVisits) * 100` (`0 %` si no hay visitas) en `var(--ddk-success)`.
   - **KPI 4:** Visitantes públicos + porcentaje real sin institución verificada (`var(--ddk-golden)`).
4. **Grid Analítico Inferior (`repeat(3, 1fr)`, `1` columna `≤ 1024px`):**
   - **Columna 1 · Distribución por País:** badge *Interactivo* + mapa mundial SVG coroplético ligero (`viewBox="0 0 800 380"`, países/regiones agrupados por código ISO-3166 destacando `MX`, `CN` y cualquier país activo en `var(--ddk-accent-strong)` y resaltando al hacer clic/focus para filtrar/inspeccionar) + lista con nombre del país, visitas, barra SVG y **porcentaje real calculado dinámicamente** (`≤ 100 %`).
   - **Columna 2 · Distribución por Estado / Región:** filas con estado/país, cifra total y barra horizontal SVG redondeada (`var(--ddk-sky)` / `var(--ddk-accent-strong)`).
   - **Columna 3 · Universidades Participantes:** cada fila con avatar monograma circular (`36×36px`, iniciales de `institutions.code`), nombre completo + siglas y **doble barra horizontal apilada**: superior (`var(--ddk-purple)`) para visitas y barra inferior (`var(--ddk-aquamarine)`) para usuarios registrados.
5. **Banner de Privacidad y Footer mínimo:**
   - Banner ancho completo con icono de escudo (`🛡️`) explicando cero GeoIP de terceros y cero IPs en claro.
   - Barra inferior con fecha/hora de `generatedAt` (`Última actualización`) a la izquierda y botón accesible `Reportar o mejorar` a la derecha que activa el globo universal `#ddk_feedback_fab` sin duplicar UI.
6. **Hoja `@media print` en `site/css/visitas.css`:** limpia para exportar a PDF nativo del navegador sin depender de librerías JS externas.

### C · Internacionalización (`site/js/site-i18n.js`) y Reactividad (`site/js/visitas.js`)
- Registrar **todas** las nuevas claves (`es`/`en`/`zh`) en `site/js/site-i18n.js`.
- Reaccionar a `sim:langchange` en `visitas.js` retraduciendo etiquetas dinámicas, mapa, nombres de país/universidad, estado vacío y fecha relativa.

---

## Plan de Verificación Obligatoria (P0 – P6)

1. **P0:** Respaldo pre-v3.7 (`pub_pre_v37.tgz`, `src_pre_v37.tgz`, `simulador_pre_v37.sql`).
2. **P1–P3:** Implementar cambios en `api/lib/stats-routes.mjs` (`chown superUsuario:www-data 640`), `visitas.html`, `site/css/visitas.css`, `site/js/visitas.js` y `site/js/site-i18n.js`.
3. **P4 (QA bloqueante en `$SRC`):**
   - `node tools/verify-site.mjs` → **0 problemas** (`0` `style=`, `0` `<script>` inline, `100 %` claves `es`/`en`/`zh`).
   - `node .agents/skills/ddktks-ofuscate/scripts/cobertura.mjs --src .` → **0 SIN COBERTURA**.
   - `node tools/audit-i18n-gaps.mjs` → **0 brechas críticas** (incluyendo inspección CSP de `visitas.js`).
   - Añadir prueba en `tests/v35_feedback_stats.test.mjs` (o `tests/v37_visitas.test.mjs`) validando porcentajes `0 %`–`100 %` sin `NaN`, ausencia de PII en `geo-breakdown`, y filtrado `institution` / `custom` date range.
4. **P5:** Reiniciar `didaktikos-api.service`, ofuscar en `staging_v37`, ejecutar `smoke-obfuscated.mjs` (`5/5 OK`), publicar en `$PUB` con `rsync --delete --delete-excluded --include='LICENSE.md'`, validar `smoke-obfuscated.mjs` en `$PUB` y recargar `nginx`.
5. **P6:** Probar en HTTPS (`https://www.didaktikos.com.mx/visitas.html` y `/api/v1/stats/geo-breakdown`), confirmar los 5 temas + modo oscuro + 3 idiomas + exportación CSV + impresión PDF, `0` archivos `root` en `$SRC`, actualizar los 4 archivos de `Conocimiento acumulado/` y `git commit` + `git push origin main` como `superUsuario`.
````
