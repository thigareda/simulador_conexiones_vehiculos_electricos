# Análisis de Cumplimiento, Factibilidad y Adecuación a Didaktikos · Rediseño de `visitas.html` (`v3.7.0`)

> **Base auditada:** `7a9f54c` (`v3.6.0` en producción) · **Fuente oficial de tokens:** `web/vendor/didaktikos/css/didaktikos-tokens.css` · **Fecha:** 2027-01-02

---

## 1. Qué NO cumple con el diseño, paletas y reglas de Didaktikos en el prompt original

| Punto del prompt original | Regla / diseño de Didaktikos que incumple | Corrección obligatoria |
|---|---|---|
| **Colores hexadecimales fijos (`#163042`, `#F2F6F9`, `#FFFFFF`, `#0B4F6C`, `#0F3D5E`, `#8B5CF6`, `#2DD4BF`, `#EBF3F7`)** | **`GEMINI.md §4` y `didaktikos-tokens.css`:** Didaktikos maneja **5 paletas de tema** (`sky`, `coral`, `golden`, `aquamarine`, `purple`) + **modo oscuro espacial (`#1A132B` / `#281D42` / `#F8FAFC`)**. Usar hexadecimales fijos rompe la identidad visual de marca, ignora el selector de 5 temas y destruye el contraste al activar `[data-mode="dark"]`. | Mapear el 100 % de superficies, bordes, barras, mapa, KPIs y banner a tokens `--ddk-*` (`--ddk-nav-bg`, `--ddk-bg-canvas`, `--ddk-bg-surface`, `--ddk-bg-surface-soft`, `--ddk-accent`, `--ddk-accent-strong`, `--ddk-sky`, `--ddk-aquamarine`, `--ddk-purple`, `--ddk-coral`, `--ddk-golden`, `--ddk-success`, `--ddk-text-primary`, `--ddk-text-secondary`, `--ddk-border-subtle`, `--ddk-shadow-card`). |
| **`CSS/Tailwind` o `tailwind.config.js`** | **`GEMINI.md §2`:** el frontend del portal es **HTML5 + CSS3 + JS ES6+ vanilla**. Prohibido Tailwind CDN/build en páginas públicas. | Usar exclusivamente CSS vanilla (`site/css/site.css`, `site/css/m3-chips.css`, `site/css/visitas.css`), respetando clases existentes. |
| **Navbar simplificada con `<button id="theme_toggle">` / `.lang-switch` / avatar manual** | **`web/js/theme.js` y `site/js/site.js`:** el encabezado actual de `visitas.html` ya presentaba desfase respecto a `index.html` (`#theme_toggle` no está conectado a `theme.js`, que espera `[data-ddk-theme]` + `#ddk_mode_toggle`; y `.lang-switch` no activa `.lang-btn` de `site.js`). | Reutilizar exactamente el `.site-topbar` estándar de `index.html` / `hub.html`: `.ddk-theme-dots` (5 temas), `#ddk_mode_toggle`, `.site-lang` (`.lang-btn` ES/EN/中文) y `.session-chip` (`[data-session-member]`, sin requerir login en página pública). |
| **Escudos/logos de universidades (`ITZ`, `ITP`, `UTS`)** | **`GEMINI.md §4` y privacidad:** *"Sin logotipos de terceros"*. Tampoco existen escudos universitarios en `web/vendor/didaktikos/assets/`. | Usar **avatares monograma tipográficos CSP-safe** (`ITZ`, `ITP`, `UTS` en SVG o círculo con iniciales) estilizados con `--ddk-purple` / `--ddk-aquamarine` / `--ddk-sky`. |
| **Fondo plano gris `#F2F6F9` permanente** | En modo claro `--ddk-bg-canvas` varía según el tema activo (`#DDFEF8`, `#FFE8EA`, `#FFF7D6`, `#D7FBF4`, `#F5E6F7`), y en oscuro es `#1A132B`. | Desactivar únicamente la textura repetitiva con `body.ddk-visitas-clean { background-image: none; }` conservando `background-color: var(--ddk-bg-canvas)` + `background-color: var(--ddk-bg-surface)` para tarjetas. |
| **Botón adicional `"Reportar o mejorar"` en footer** | En `v3.5.0+` **todas las 25 páginas HTML ya cargan** `site/js/feedback-widget.js` (`#ddk_feedback_fab`) y solo usuarios autenticados pueden comentar (`401` anónimo). Crear un segundo modal rompería unicidad/CSP. | El botón del footer debe únicamente disparar clic sobre `#ddk_feedback_fab` desde `visitas.js` (cero HTML inline, reutilizando el flujo autenticado existente). |
| **Cifras fijas de mockup (`1,420`, `942`, `66.3%`, `+12%`, `"Ene 2024 - Presente"`) y `367%`** | En MariaDB actual (`site_visit_events` recién creada en v3.5.0) existen **`0` visitas registradas** y `18` usuarios activos en `3` instituciones (`ITZ`, `ITP`, `UTS`). | Todos los KPIs, deltas y porcentajes deben ser `100 %` calculados en vivo sin división por cero (`0 %` o `—` cuando `totalVisits === 0`, nunca >100 % ni datos simulados). |
| **Mapa mundial SVG pesado o externo** | **`GEMINI.md §3` y decisión de ligereza (v3.5.0):** prohibido descargar GeoIP/TopoJSON de terceros y debe funcionar en `file://`. | Mapa SVG coroplético **ultraligero (`< 8 KB`)** generado vía `createElementNS` en `visitas.js`, **0 descargas externas**. |

---

## 2. Evaluación de Factibilidad Técnica (`stats-routes.mjs` y `visitas.*`)

- **Base de datos MariaDB (`0` cambios de DDL necesarios):** `site_visit_events` ya indexa `visited_on` (`idx_visit_date`) y `(country_code, state_region, institution_id)` (`idx_visit_geo`). `users.created_at` permite calcular el delta de usuarios registrados por periodo sin migrar tablas.
- **Extensión compatible de `GET /api/v1/stats/geo-breakdown`:**
  - Añadir soporte seguro (whitelist + cache por clave) para parámetros opcionales:
    - `range=30d|90d|all|custom` + `from=YYYY-MM-DD` & `to=YYYY-MM-DD`
    - `institution=<code>` (`^[A-Z0-9_-]{2,30}$`, ej. `ITZ`, `ITP`, `UTS`)
  - Devolver campos aditivos (retrocompatibles):
    - `generatedAt`: timestamp ISO UTC (para *"Última actualización"*)
    - `previousSummary`: `{ registeredUsersDeltaPct, totalVisitsDeltaPct }` calculado comparando ventana actual vs ventana equivalente inmediata anterior (o `null` en `all`)
    - `dailySeries`: últimos 30 puntos `[{ date, totalVisits, verifiedVisits, unknownVisits }]` agregados (para *sparklines* SVG, **0 PII**)
    - `institutionsCatalog`: `[{ code, name }]` para poblar el `<select>` de filtro por institución
- **Exportación CSV y PDF ligera (`0` librerías externas):**
  - **CSV:** generado en navegador con BOM UTF-8 (`\uFEFF`) usando únicamente los agregados visibles (resumen, países, estados y universidades — jamás correos ni IPs). Nota CSP: usar descarga segura con `Blob` y `URL.createObjectURL` + limpieza (`revokeObjectURL`), sin `javascript:`.
  - **PDF:** botón *Imprimir / PDF* mediante `window.print()` y hoja de estilos `@media print` en `site/css/visitas.css` que oculta topbar, globo y controles, dejando tarjetas limpias A4/Carta (`0 KB` de dependencias externas).
- **Trilingüismo y CSP (`verify-site.mjs` + `audit-i18n-gaps.mjs`):**
  - Toda cadena nueva de `visitas.html` y `visitas.js` debe existir en `es`, `en` y `zh` dentro de `site/js/site-i18n.js` y reaccionar a `sim:langchange`.
  - **Cero** `style="..."` en HTML o cadenas JS, **cero** `on*=` y **cero** `innerHTML` con datos de usuario (`createElement` + `createElementNS` + `textContent`). Mantener `visitas.js` en `OBFUSCATE_ALLOWLIST`.
