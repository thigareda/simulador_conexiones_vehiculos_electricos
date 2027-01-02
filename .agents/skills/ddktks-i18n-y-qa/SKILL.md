---
name: ddktks-i18n-y-qa
description: >-
  Audita y sincroniza la paridad trilingüe (es/en/zh) en todos los diccionarios
  de Didaktikos (i18n.js, site-i18n.js, tour-i18n.js, escaner/i18n.ts,
  SimuCANBus/translations.ts), verifica CSP, enlaces locales, rutas HTML y
  ejecuta tools/verify-site.mjs. Usar cuando se agreguen textos de interfaz,
  nuevas páginas o se pida auditoría QA/i18n del sitio.
---

# Paridad Trilingüe (`es`/`en`/`zh`) y QA de Didaktikos

## 1 · Contrato de Idioma
- **Idiomas soportados:** `es` (español de México), `en`, `zh`.
- **Estado único:** `localStorage.simulador_lang`, evento `sim:langchange` y sincronización en perfil vía `PATCH /api/v1/user/preferences`.
- **Prohibido:** hardcodear textos visibles de UI en HTML o JS/TS sin clave i18n (`data-i18n`, `data-i18n-html`, `data-i18n-title`, `I18N.t(key)`).

## 2 · Diccionarios que Deben Mantener Paridad Estricta (`es === en === zh`)
1. `web/js/i18n.js` (simuladores base en `web/`).
2. `site/js/site-i18n.js` (landing, hub, login, wiki, eval, profesor, unirse, diag).
3. `site/js/tour-i18n.js` (pasos y botones del Tour Spotlight).
4. `escaner/src/i18n.ts` (Escáner OBD-II, Osciloscopio 4CH y Analizador CAN).
5. `SimuCANBus/src/i18n/translations.ts` (simulador CAN Bus).

## 3 · Procedimiento de Auditoría y Remediación
1. Ejecutar `node tools/verify-site.mjs` desde `Simulador/` y revisar el reporte completo:
   - Paridad `es`/`en`/`zh` en cada diccionario.
   - Existencia de todas las claves `data-i18n*` usadas en las `25` páginas HTML.
   - Integridad de enlaces locales, gating de sesión, `51` artículos del wiki, imágenes y `:::anim`.
2. Verificar codificación **UTF-8 sin BOM** y cero mojibake (`Ã`, `â€`, `ðŸ`) especialmente en caracteres chinos (`zh`) y acentos (`es`).
3. Comprobar **0 `<script>` inline** en todos los `.html` y cabeceras CSP intactas en Nginx.
4. **Conteos vivos (02-01-2027):** `site-i18n.js` `648` claves; `tour-i18n.js` `255`; `hexapodo` `58`; `643` claves distintas en `25` páginas; HUD `5/13/51/257/3`. El verificador manda; no copies cifras de cierres viejos.
5. **Landing/portal:** 5 rutas, HUD `data-stat` derivado y `0` información del servidor en páginas públicas; la guarda está en `verify-site.mjs` y el patrón en `ddktks-arquitectura-y-desarrollo` §4.
6. `tools/browser-test.mjs` es e2e; sus comprobaciones históricas de eval v1 están obsoletas (`FS-033`) y no son la puerta del sitio.
7. **Cierre obligatorio (Regla de 4 archivos):** actualizar conteos/incidencias en `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` y sincronizar ambas carpetas `Conocimiento acumulado/`.
