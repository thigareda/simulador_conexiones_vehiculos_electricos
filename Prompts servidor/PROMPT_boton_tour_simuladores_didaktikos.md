# PROMPT MEJORADO · Botón visible «Tour» en cada simulador de Didaktikos

> Adaptado a la arquitectura real de `/var/www/simulador` (`https://didaktikos.com.mx`), reutilizando el motor existente `site/js/tour-engine.js`, `site/css/tour.css`, `site/js/tour-i18n.js` y `site/js/tour-defs.js`, con CSP estricta (`script-src 'self'; style-src 'self'`), 5 paletas `--ddk-*`, claro/oscuro, paridad trilingüe (`es`/`en`/`zh`) y bloqueo estricto en Modo Examen (`escaner/`).

## 0 · Problema detectado en la auditoría previa
- En `web/index.html`, el botón `#btn_ddk_tour` vivía solo en la barra global `.top-navbar` (se oculta o envuelve al navegar); faltaba un botón **«Tour» dentro de la barra de herramientas propia de cada simulador**:
  - `.sim-actions-toolbar` (`bevWiring`, `bevPrinciples`, `hybridSeries`, `hybridParallel`, `hybridCombined`)
  - `.auto-controls-bar` (`autonomy`)
  - `.battery-header-actions` (`batteryLab`, coexistiendo con `#btn_battery_tutorial`)
  - `#view_eprix` (`eprix` integrado)
- `site/diag/arbol.html` no incluía botón «Tour» ni los scripts del motor.
- En `escaner/src/App.tsx`, el botón «Tour» solo aparecía en `.esc-topbar` y conviene mostrarlo también junto al selector de herramientas (`Escáner OBD-II` / `Osciloscopio 4CH` / `Analizador CAN + EV`).
- Conviene usar **delegación de eventos única** (`[data-tour-launch]`) en `tour-engine.js` para evitar listeners duplicados y reforzar el contraste visual de `.ddk-tour-launch-btn` en los 5 temas.

## 1 · Requisitos funcionales y de diseño
1. **Un botón «Tour» claro e inmediato dentro de cada simulador:** etiqueta traducida (`🎓 Tour` / `🎓 导览`), `title` y `aria-label` trilingües (`tour_launch_label`, `tour_launch_title`), contraste accesible WCAG AA (`--ddk-accent` + `--ddk-accent-contrast`), foco visible (`:focus-visible`), tamaño táctil `≥ 36px` (`≥ 44px` en `< 640px`) y **sin** `style=""` inline ni scripts inline.
2. **Delegación centralizada en `site/js/tour-engine.js`:** cualquier botón con `data-tour-launch="<tourKey>"` (o `data-tour-launch="active"` consultando el simulador activo registrado) abre ese tour en modo manual (`{ manual: true }`), incluso si el usuario desactivó los tours automáticos en su perfil.
3. **Cobertura completa (12 simuladores/vistas):**
   - `web/index.html`: `view_simulator` (`bevWiring`, `bevPrinciples`, `hybridSeries`, `hybridParallel`, `hybridCombined`), `view_autonomy`, `view_battery_lab`, `view_eprix` (y `web/eprix/eprix.html`).
   - `SimuCANConnect/index.html`: botón en cabecera + acceso directo en barra de red.
   - `SimuCANBus/dist/index.html`: botón `Tour` destacado en barra de controles y cabecera.
   - `escaner/dist/index.html`: botón `Tour` en `.esc-topbar` **y** junto a las 3 pestañas (`scanner` / `scope` / `can`), respetando el bloqueo automático/manual con toast en `exam_4` y `exam_10`.
   - `site/diag/index.html` y `site/diag/arbol.html` (`diag_amef` con pasos específicos según la página).
4. **Paridad trilingüe (`es` / `en` / `zh`) en `site/js/tour-i18n.js`:** todas las etiquetas y nuevos pasos del árbol (`arbol.html`) traducidos y verificados por `node tools/verify-site.mjs`.

## 2 · Criterios de aceptación (bloqueantes)
1. Cero errores de sintaxis, cero atributos `style="..."` inline nuevos, cero `innerHTML` inseguro.
2. `node tools/verify-site.mjs`: `0` problemas (`tour-i18n`, `site-i18n`, `HTML`, `escaner/i18n.ts`, `SimuCANBus/translations.ts`).
3. `escaner` (`tsc --noEmit && vitest run && npm run build`) y `SimuCANBus` (`tsc --noEmit && npm test && npm run build`) en verde.
4. `HTTP 200` con cabecera CSP intacta en todas las rutas afectadas de `https://didaktikos.com.mx`.
