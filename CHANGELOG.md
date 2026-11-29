# CHANGELOG · Didaktikos Electromovilidad

## v2.0.0 — 29 de noviembre de 2026

Reestructuración de `Simulador/` como sitio completo: landing pública, wiki del curso con citas
verificables, login local y hub de demos protegido. El motor de simulación no se modificó.

### Rutas nuevas

| Ruta | Qué es |
|---|---|
| `index.html` | Landing (reemplaza el redireccionador `meta refresh`) |
| `login.html` | Login local `didaktiko` / `demo` + Google opcional |
| `hub.html` | Hub de demos (protegido) |
| `wiki/index.html` | Wiki: índice, lector, TOC, glosario y cifras clave (público) |
| `wiki/wiki.js` | Router por hash y render con `notes_renderer.js` |
| `wiki/wiki-data.js` | Payload offline generado (12 artículos) |
| `wiki/articles/*.md` | Fuente Markdown de los 12 artículos |
| `wiki/tools/extract-annexes.mjs` | Extrae Anexo A/B del conocimiento acumulado |
| `wiki/tools/build-wiki-data.mjs` | Empaqueta los `.md` en `wiki-data.js` |
| `site/css/site.css` | Piel Didaktikos del sitio público |
| `site/js/session.js` | Sesión local y puerta de acceso (`DidakSession`) |
| `site/js/site-i18n.js` | Diccionario ES/EN/ZH de landing, login, hub y wiki |
| `site/js/site.js` | Comportamiento compartido (idioma, tema, sesión, UI) |
| `site/js/login.js` | Formulario local y carga diferida de Google |
| `tools/verify-site.mjs` | Verificación estática (i18n, referencias, gate, wiki) |
| `tools/audit-citations.mjs` | Auditoría de citas contra el conocimiento y el corpus |
| `tools/browser-test.mjs` | Prueba real en Chrome headless (57 comprobaciones) |
| `tools/smoke-check.mjs` | Inspección de un DOM volcado |
| `tools/screenshots.mjs` | Capturas de las vistas principales |

### Rutas modificadas

| Ruta | Cambio |
|---|---|
| `index.html` | De redirección ciega a landing completa en tres idiomas |
| `web/index.html` | `data-site-root`, gate en el `<head>`, chip de sesión, enlaces a hub/wiki, `site-i18n.js`; se retiró el widget GIS sin protección |
| `web/js/app.js` | Enlaces profundos `?view=` y `?module=` respetando el gate |
| `web/js/i18n.js` | `I18N.register()`, `supportedLangs`, `storageKey` y título por página (`data-doc-title`) |
| `web/js/theme.js` | Etiqueta del modo claro/oscuro traducida y reactiva a `sim:langchange` |
| `web/eprix/eprix.html` | `data-site-root` y gate de sesión antes de cargar el bundle |
| `web/css/didaktikos-theme-bridge.css` | Estilos del chip de sesión y de los enlaces del navbar |
| `iniciar_simulador.bat` | Abre la landing (`index.html`) en lugar de la SPA |
| `robots.txt` | Excluye `login.html`, `hub.html` y `web/` de la indexación |
| `README_AUTH.md` | Reescrito: login local, contrato de sesión y limitación sin backend |
| `INTEGRATION.md` | Reescrito: nueva IA, gating y guías para añadir demos y artículos |

### Claves i18n nuevas (186, en `es` · `en` · `zh`)

| Grupo | Claves |
|---|---|
| Navegación y sitio | `site_brand_sub`, `nav_home`, `nav_course`, `nav_platform`, `nav_wiki`, `nav_demos`, `nav_login`, `nav_logout`, `nav_hub`, `nav_back_site`, `lang_label`, `theme_label`, `theme_novato`, `theme_principiante`, `theme_intermedio`, `theme_avanzado`, `theme_experto`, `mode_dark`, `mode_light`, `cite_confidence`, `cmd_copy` |
| Landing | `land_doc_title`, `land_hero_*` (6), `land_hud_*` (5), `land_learn_*` (4), `land_module_word`, `land_m01_*` … `land_m10_*` (20), `land_pf_*` (18), `land_wiki_*` (10), `land_cta_*` (3) |
| Login | `login_doc_title`, `login_badge`, `login_title`, `login_desc`, `login_user`, `login_user_ph`, `login_pass`, `login_pass_ph`, `login_submit`, `login_error_*` (3), `login_hint_*` (2), `login_security_*` (2), `login_or`, `login_google`, `login_google_unavailable`, `login_back`, `login_next_notice` |
| Hub | `hub_doc_title`, `hub_badge`, `hub_title`, `hub_desc`, `hub_welcome`, `hub_session_note`, `hub_group_*` (8), `hub_open`, `hub_open_doc`, `hub_locked_note`, `demo_*` (20) |
| Wiki | `wiki_doc_title`, `wiki_badge`, `wiki_title`, `wiki_desc`, `wiki_index`, `wiki_start`, `wiki_read`, `wiki_article`, `wiki_demo` (3), `wiki_lang_notice`, `wiki_toc`, `wiki_prev`, `wiki_next`, `wiki_all`, `wiki_a11_*`, `wiki_a12_*`, `wiki_cite_legend`, `wiki_not_found`, `wiki_back_index` |
| Pie | `foot_author`, `foot_author_name`, `foot_license`, `foot_license_name`, `foot_place`, `foot_rights` |

Las claves nuevas se registran con `I18N.register()` desde `site/js/site-i18n.js`; el paquete base
`web/js/i18n.js` conserva intactas sus claves y su comportamiento.

### Contenido del wiki

12 artículos (`f01`–`f12`) con **560 citas** `[F#·s##]` / `[F#·n##]` / `[F#·p##]`:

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
11. Glosario esencial (Anexo B)
12. Cifras clave (Anexo A)

### Comportamiento de sesión

- Credenciales: `didaktiko` / `demo`.
- Clave `didaktikos.session` con `{ user, ts }`; respaldo en `sessionStorage`; borrado al cerrar sesión.
- `web/index.html`, `web/eprix/eprix.html` y `hub.html` redirigen a `login.html?next=…` sin sesión.
- Google sigue disponible como alternativa en `login.html`, creando la misma sesión local.

### Verificación

```bash
node tools/verify-site.mjs                              # 186 claves × 3 idiomas, 0 referencias rotas
node tools/browser-test.mjs http://127.0.0.1:8123/      # 57/57
node tools/browser-test.mjs "file:///…/Simulador/"      # 57/57
```

### No modificado

`web/js/simulator.js`, `web/js/battery_data.js`, `web/js/battery_physics.js`, `web/js/battery_ui.js`,
`web/js/autonomy.js`, `web/js/data.js`, `web/js/notes_data.js`, `web/js/notes_renderer.js`,
`web/js/audio.js` y todo `web/eprix/` salvo el gate en `eprix.html`.
