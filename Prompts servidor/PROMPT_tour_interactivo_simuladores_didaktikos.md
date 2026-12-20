# PROMPT MEJORADO · Sistema de Tour Interactivo Guiado (Spotlight) por Simulador con Persistencia en Perfil (`didaktikos.com.mx`)

> Adaptado a la arquitectura real de `/var/www/simulador` (`https://didaktikos.com.mx`), al conocimiento acumulado (`§0–§47`, Wiki v3, Escáner OBD-II/UDS + Osciloscopio 4CH, SimuCANBus, SimuCANConnect y AMEF), a la CSP estricta de Nginx (`script-src 'self'; style-src 'self'`) y a prácticas avanzadas de **desarrollo web, diseño de animaciones a 60 FPS, accesibilidad WCAG 2.2 AA y programación robusta**.

---

## 0 · Contexto real del repositorio (verificado, no asumir ni romper)

| Elemento | Valor real en `/var/www/simulador` |
| --- | --- |
| **Directorio y runtime** | `/var/www/simulador` · Nginx HTTP/2 + TLS · Node.js 22+ (`didaktikos-api.service` en `127.0.0.1:4000`, `EnvironmentFile=/etc/didaktikos/api.env`) · MariaDB 12.3.4 (`simulador_vehiculos_nuevas_energias`, BD `simulador`) |
| **CSP estricta (no negociable)** | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self';` — **cero `'unsafe-inline'`, cero CDNs, cero librerías externas (no Shepherd/Driver.js/Intro.js por CDN)** |
| **Modo híbrido Online + Offline** | Debe funcionar bajo `https://didaktikos.com.mx` (MariaDB vía `DidakApi`) **y** bajo `file://` (respaldo en `localStorage`) |
| **Tabla de preferencias en MariaDB** | `user_preferences` **ya incluye** `extra_ui_settings_json longtext DEFAULT NULL` (junto a `lang_code`, `theme_code`, `dark_mode`, `sound_enabled`, `notifications_enabled`, `high_contrast_mode`, `telemetry_hud_hz`) |
| **Rutas API existentes a extender** | `GET /api/v1/auth/me` y `GET /api/v1/dashboard` (`buildUserEnvelope` en `api/server.mjs`, consulta en `api/lib/security.mjs`) · `PATCH /api/v1/user/preferences` (`api/server.mjs` + `DidakApi.syncPreferences()` en `site/js/api.js`) |
| **Catálogo `sim_catalog` actual (9 filas)** | `1: bevWiring`, `2: bevPrinciples`, `3: hybridSeries`, `4: hybridParallel`, `5: hybridCombined`, `6: batteryLab`, `7: autonomy`, `8: eprix`, `9: escaner_obd`. *(Nota: `SimuCANBus` y `SimuCANConnect` aún no están en `sim_catalog`)* |
| **Perfil de usuario en UI** | No existe `perfil.html` independiente; el perfil/HUD y controles del usuario viven en `hub.html` (`#ddk_live_hud` y `#ddk_dynamic_dashboard`, renderizados por `site/js/hub-dashboard.js`) |
| **Temas y accesibilidad** | 5 paletas `--ddk-*` (`sky`, `golden`, `coral`, `aquamarine`, `purple`), modo claro/oscuro (`data-theme` / `data-mode`) y convención `@media (prefers-reduced-motion: reduce)` en `site/css/site.css` y `wiki/animaciones/wiki-anim.css` |
| **Trilingüe (`es` / `en` / `zh`)** | `localStorage.simulador_lang`, evento `sim:langchange`, `web/js/i18n.js`, `site/js/site-i18n.js` (`359` claves), `escaner/src/i18n.ts` (`40` claves), `SimuCANBus/src/i18n/translations.ts` (`40` claves) — verificado por `node tools/verify-site.mjs` |
| **Riesgo existente a respetar** | `web/index.html` ya posee el modal `#btn_battery_tutorial` en Battery Design Lab; el modo examen de `escaner/` (`exam_4` / `exam_10`) y `eval/` **no debe revelar respuestas ni fallas ocultas** |

---

## 1 · Objetivo funcional

Diseñar e implementar un **sistema unificado de Tour Interactivo Guiado (Spotlight)** para **todos los simuladores de Didaktikos**, con los siguientes requisitos:

1. **Oscurecer toda la pantalla excepto el componente explicado** (*spotlight cutout* con borde luminoso y popover contextual anclado), destacando **todos los controles modificables** de cada simulador (botones, deslizadores, selectores, entradas numéricas, interruptores de falla, terminales interactivas y pestañas).
2. **Desplazamiento inteligente automático (*auto-scroll*)** cuando el componente objetivo no esté completamente visible: localizar el contenedor desplazable real (no solo `window`), desplazar suavemente, esperar a que termine el scroll/transición y recalcular coordenadas para enmarcarlo con precisión.
3. **Cambio automático de pestañas/vistas internas** mediante hooks (`beforeEnter`) cuando un simulador agrupe controles modificables en múltiples pestañas (p. ej. las 5 pestañas de Battery Design Lab, las 3 vistas de `escaner/` y las 8 pestañas de `SimuCANBus`).
4. **Primera ejecución y desactivación persistente en el perfil del usuario:**
   - Al entrar **por primera vez** a un simulador, el tour se inicia automáticamente (salvo que el usuario haya desactivado los tours globales o ese tour ya figure como `completed` / `skipped`, o esté en Modo Examen).
   - El usuario puede desactivarlo: (a) **para ese simulador** (*"No volver a mostrar este tour"*), (b) **globalmente** (*"Desactivar tours automáticos"*), o (c) desde un panel **"Recorridos guiados (Tour)"** en su perfil dentro de `hub.html` (interruptor global + estado por simulador + botón para reiniciar uno o todos).
   - Siempre existe un botón discreto **`🎓 Tour` / `? Guía`** en la barra de cada simulador para relanzarlo manualmente en cualquier momento.
5. **Persistencia híbrida segura:** guardar la configuración y el progreso por simulador en MariaDB (`user_preferences.extra_ui_settings_json`) para usuarios autenticados (sincronizado entre dispositivos), con respaldo en `localStorage` segmentado por cuenta para modo `file://` y carga instantánea sin parpadeo.

---

## 2 · Skills integrados de ingeniería, desarrollo web y animaciones

Actúa aplicando de forma explícita y demostrable estas disciplinas:

### 2.1 Arquitectura de programación y desarrollo web
- **Motor agnóstico de framework (`site/js/tour-engine.js` + `site/css/tour.css`):** núcleo en JavaScript puro (`IIFE` sin ESM obligatorio, cero dependencias externas) reutilizable en páginas HTML vanilla **y** en los bundles React/Vite (`escaner/` y `SimuCANBus/`) mediante un adaptador fino (`useTourBridge`) compatible con `React.StrictMode` (idempotente en montaje/desmontaje).
- **Máquina de estados explícita** para eliminar condiciones de carrera ante clics rápidos, redimensionados o cambios de pestaña:
  `idle → awaiting_target → scrolling → spotlighting → transitioning → paused → completed | skipped`
  Cada transición invalida tokens de secuencia anteriores (`runId`) para cancelar callbacks obsoletos de `rAF`, `MutationObserver` o `setTimeout`.
- **Esquema declarativo desacoplado de estilos y textos:**
  - Los objetivos se anclan preferentemente mediante atributos semánticos estables `data-tour="<simCode>.<stepKey>"` (no clases de layout frágiles ni textos traducidos).
  - Contrato de cada paso:
    ```js
    {
      id: "energy_slider",
      target: '[data-tour="batteryLab.energy"]', // o fallback selector
      titleKey: "tour_bat_energy_title",
      bodyKey: "tour_bat_energy_body",
      tipKey: "tour_bat_energy_tip",           // opcional: rango típico / atajo / cita [F#·s##]
      groupKey: "tour_bat_tab_design",         // etiqueta de sección/pestaña
      placement: "auto",                       // auto | top | bottom | left | right
      interactive: false,                      // true = permite probar el control dentro del recorte
      padding: 8,
      radius: 10,
      beforeEnter: async (ctx) => { /* abrir pestaña / panel colapsable */ },
      waitFor: { timeoutMs: 2000 },            // MutationObserver si el DOM es dinámico
      when: (ctx) => true                      // omite pasos no visibles/aplicables (recalcula total)
    }
    ```
- **Omitido elegante (*graceful skip*):** si un selector no existe, tiene `width === 0 || height === 0`, o `when()` devuelve `false`, se omite sin romper el flujo y el contador `"Paso X de N"` refleja únicamente los pasos alcanzables.
- **Cero XSS:** construir DOM exclusivamente con `createElement` + `textContent` / `setAttribute` validados; nunca `innerHTML` con datos de usuario ni cadenas no confiables.

### 2.2 Diseño de animaciones y microinteracciones (60 FPS, CSP-safe)
- **Recorte SVG con máscara animada (cero repaints masivos):** evitar el antipatrón `box-shadow: 0 0 0 9999px` en cada frame. Usar un overlay `position: fixed; inset: 0;` con un `<svg>` a pantalla completa y `<mask>` con `<rect>` de esquinas redondeadas que recorta exactamente el control objetivo (usando opacidad ~72–78 % + `backdrop-filter: blur(2px)` cuando no afecte contraste o rendimiento).
- **Morphing fluido entre pasos:** interpolar `x`, `y`, `width`, `height`, `rx` del recorte mediante `requestAnimationFrame` con easing desacelerado tipo resorte (`cubic-bezier(0.22, 1, 0.36, 1)`, duración `280–360 ms`). Permitir un único `rect` de halo perimetral sutil con pulso de baja amplitud que use `--ddk-accent`.
- **Seguimiento reactivo en vivo:** mantener sincronizados el recorte y el popover ante `scroll` (en fase de captura), `resize`, `orientationchange`, `ResizeObserver` sobre el objetivo y transiciones CSS de paneles internos, todo **agrupado/throttled con `rAF`** para evitar *layout thrashing*.
- **Motor de *auto-scroll* multi-contenedor:**
  1. Detectar todos los ancestros con `overflow-y` / `overflow-x` igual a `auto | scroll | overlay` (p. ej. `.esc-tablet-screen`, panes de `SimuCANBus`, contenedores con scroll interno).
  2. Definir la zona segura visible descontando barras fijas (`topOffset = stickyHeaderHeight + 16`, `bottomOffset = safeInsetBottom + 16`).
  3. Si el objetivo está fuera de la zona segura o es más alto que ella, alinear su borde superior (`block: 'start'` con margen) o centrarlo (`block: 'center'`).
  4. Esperar el fin real del desplazamiento (`scrollend` con respaldo por estabilidad de `getBoundingClientRect()` durante 2 frames consecutivos y timeout máximo de `700 ms`) antes de lanzar el recorte.
- **Posicionamiento anticolisión del popover:** calcular espacio libre en `bottom → top → right → left`; elegir el lado con mejor área, ajustar la flecha al centro real del recorte y fijar límites de viewport (`12 px`). En pantallas `< 640px`, convertir el popover en un **bottom-sheet** responsivo con `100dvh` y *safe-area-inset-bottom*.
- **Aislamiento de estilos bajo CSP estricta:** vivir toda la estética en `site/css/tour.css` con tokens `--ddk-*` (respetando los 5 temas y modo claro/oscuro). **Cero etiquetas `<style>` inyectadas y cero atributos HTML `style="..."`**. Si se requieren coordenadas dinámicas en SVG/popover, usar atributos SVG (`x`, `y`, `width`, `height`) y `style.setProperty('--tour-...', val)` verificando **cero violaciones CSP** en Chromium/Playwright.
- **Respeto estricto a `prefers-reduced-motion: reduce`:** usar scroll instantáneo (`behavior: 'auto'`), desactivar pulso/morphing interpolado y limitar transiciones a un fade de opacidad breve (`≤ 120 ms`) o instantáneo, replicando el patrón de `site/css/site.css` y `wiki/animaciones/wiki-anim.css`.

### 2.3 Accesibilidad (WCAG 2.2 AA) y ergonomía
- Popover con `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby` y región `aria-live="polite"` para anunciar `"Paso X de N: <título>"`.
- Gestión de foco: atrapar `Tab`/`Shift+Tab` dentro del diálogo (o permitir foco al control objetivo si `interactive: true`), y restaurar el foco al elemento disparador al finalizar o cancelar.
- Atajos de teclado: `ArrowRight` / `Enter` (Siguiente), `ArrowLeft` (Anterior), `Escape` (Salir con opción de recordar *"no volver a mostrar"*).
- Botones táctiles ≥ `44 × 44 px` en móvil, indicador de progreso visual (barra o puntos) y botón *"Saltar tour"*.

---

## 3 · Persistencia en perfil de usuario (MariaDB + API + Offline)

### 3.1 Reutilizar `user_preferences.extra_ui_settings_json` (cero DDL destructivo)
No crear tablas innecesarias para la v1: la columna `user_preferences.extra_ui_settings_json` **ya existe**. Almacenar dentro una rama versionada `tours`:

```json
{
  "tours": {
    "autoEnabled": true,
    "schemaVersion": 1,
    "items": {
      "bevWiring":      { "status": "completed", "version": 1, "updatedAt": "2026-12-20T20:00:00.000Z" },
      "batteryLab":     { "status": "skipped",   "version": 1, "updatedAt": "2026-12-20T20:05:00.000Z", "dontShowAgain": true },
      "escaner_obd":    { "status": "pending",   "version": 1, "updatedAt": null }
    }
  }
}
```

*(Opcional solo si se requiere analítica SQL o rastrear `SimuCANBus`/`SimuCANConnect` en `sim_catalog`: añadir una migración aditiva e idempotente `BDD Design/13_migracion_tours_y_catalogo_can.sql` registrando `simucanbus` y `simucanconnect` en `sim_catalog`, sin modificar columnas destructivamente.)*

### 3.2 Cambios exactos en Backend (`api/`)
1. **`api/lib/security.mjs` (`authenticateRequest`):** añadir `pref.extra_ui_settings_json` al `SELECT` sobre `user_preferences`, parsearlo de forma segura (`try/catch`, fallback `{}`) y exponer `preferences.tours` (con defaults `{ autoEnabled: true, schemaVersion: 1, items: {} }`) en el objeto de sesión devuelto por `buildUserEnvelope`.
2. **`api/server.mjs` (`PATCH /api/v1/user/preferences`):**
   - Aceptar opcionalmente `body.tours` (con `autoEnabled?: boolean`, `items?: Record<TourKey, ...>`, `reset?: "all" | TourKey`).
   - Validar estrictamente en servidor:
     - Allowlist de `tourKey`: `bevWiring`, `bevPrinciples`, `hybridSeries`, `hybridParallel`, `hybridCombined`, `batteryLab`, `autonomy`, `eprix`, `simucanbus`, `simucanconnect`, `escaner_obd`, `diag_amef` (rechazar `__proto__`, `constructor`, `prototype` y claves desconocidas).
     - Estados válidos: `pending | completed | skipped`.
     - Límite máximo de tamaño de `extra_ui_settings_json` (`≤ 8 KB`).
   - Hacer **deep merge** preservando cualquier otra clave existente dentro de `extra_ui_settings_json` (y preservando `lang_code`, `theme_code`, `dark_mode`, `sound_enabled` cuando no se envíen).
   - Responder con el objeto `preferences` completo actualizado.
3. **Cliente híbrido (`site/js/tour-storage.js` o dentro de `tour-engine.js`):**
   - Clave local aislada por usuario: `didaktikos.tours.<publicId>` (o `didaktikos.tours.anon` en `file://`).
   - Al iniciar sesión / cerrar sesión / cambiar de usuario en equipos compartidos de laboratorio, limpiar o cambiar el ámbito local para evitar contaminación entre alumnos.
   - Reconciliación por `updatedAt`: al cargar en línea, consultar `preferences.tours` desde `GET /api/v1/auth/me` (sin bloquear el render); gana el registro más reciente por `tourKey` y se sincroniza vía `DidakApi.syncPreferences({ tours })`.

---

## 4 · Cobertura completa de simuladores y controles modificables

Todos los simuladores deben contar con su tour propio y su botón **`🎓 Tour`** en la barra superior. Cada paso debe explicar **qué modifica el control, rango/unidades típicas y efecto físico/diagnóstico observado**:

| # | Clave `tourKey` | Ruta / Stack | Controles modificables obligatorios a cubrir (con cambio de pestaña vía `beforeEnter` cuando aplique) |
| --- | --- | --- | --- |
| 1 | `bevWiring` | `web/index.html?view=simulator&module=bevWiring` (Vanilla) | `#btn_run_check`, `#btn_undo`, `#btn_delete_mode`, `#btn_clear`, `#btn_solution`, lienzo interactivo `#sim_canvas_container` (arrastre/selección de terminales AT/BT), barra de estado `#sim_status_bar` |
| 2 | `bevPrinciples` | `web/index.html?view=simulator&module=bevPrinciples` (Vanilla) | Controles de barra compartida + nodos/flujos interactivos del esquema de propulsión, carga y regeneración dentro de `#sim_canvas_container` |
| 3 | `hybridSeries` | `web/index.html?view=simulator&module=hybridSeries` (Vanilla) | Controles compartidos + conexiones específicas de la topología en serie (ICE → generador → batería/inversor → motor) |
| 4 | `hybridParallel` | `web/index.html?view=simulator&module=hybridParallel` (Vanilla) | Controles compartidos + rutas de acoplamiento mecánico/eléctrico en paralelo |
| 5 | `hybridCombined` | `web/index.html?view=simulator&module=hybridCombined` (Vanilla) | Controles compartidos + divisor de potencia planetario (PSD) y flujos bidireccionales |
| 6 | `batteryLab` | `web/index.html?view=batteryLab` (Vanilla, **5 pestañas**) | Recorrer **las 5 pestañas**: (1) `#tab_pane_design` (`#bat_app_select`, `#bat_chem_select`, `#bat_cell_select`, `#bat_cooling_select`, rangos/inputs `#bat_energy_range`/`num`, `#bat_vbus_range`/`num`, `#bat_pcont_range`/`num`, `#bat_ppeak_range`/`num`, resto de parámetros de pack); (2) `#tab_pane_loads` (cargas auxiliares); (3) `#tab_pane_simulation` (`#sim_btn_play`, `#sim_btn_step`, `#sim_btn_reset`, perfil/ambiente); (4) `#tab_pane_faults` (inyección de fallas, `#btn_clear_bms_logs`, alerta térmica); (5) `#tab_pane_results` (`#btn_save_design_comparison`, `#btn_export_csv`). *Integrar/coexistir con `#btn_battery_tutorial` sin duplicar modales.* |
| 7 | `autonomy` | `web/index.html?view=autonomy` (Vanilla) | `#btn_auto_play`, `#btn_auto_reset`, `#auto_vehicle_profiles`, `#auto_cycle_selector`, `#btn_add_segment`, `#auto_route_list`, y todos los deslizadores/inputs de masa, aerodinámica, rodadura, SOC, clima/HVAC y regeneración |
| 8 | `eprix` | `web/index.html?view=eprix` y `web/eprix/eprix.html` | Selectores de plataforma/química/estrategia, controles de carrera/velocidad/regeneración y HUD de energía/temperatura. **Verificar si corre embebido o en iframe** en `#eprix_integrated_root`: usar puente `postMessage` con verificación de `origin` o montaje directo para que el recorte nunca quede cortado |
| 9 | `simucanbus` | `SimuCANBus/dist/index.html` (React + TS + Vite) | Selector de transporte/baudios (Web Serial/SLCAN/virtual), `TransmitPanel`, filtros y las **8 pestañas**: `monitor`, `dbc`, `busUsage`, `errors`, `fileSender`, `recorder`, `filters`, `serial` |
| 10 | `simucanconnect` | `SimuCANConnect/index.html` (Vanilla) | Controles de cabina (`#sc_cab_gear_down`, `#sc_cab_gear_up`, `#sc_cab_lights`, `#sc_cab_turn_l`, limpiaparabrisas, pedales `W/S`, volante/flechas), columnas de dominios ECU (`#sc_domains_left` / derecha), ruteo CGW e inyección/aislamiento de nodos CAN |
| 11 | `escaner_obd` | `escaner/dist/index.html` (React 19 + TS 5.8 + Vite 6 IIFE, **3 vistas**) | Barra de modo (`practice` / `exam_4` / `exam_10`), selector de vehículo ISO 3779, deslizador de acelerador/RPM, panel de fallas; **Vista 1 `scanner`** (VCI, Auto-VIN, Topología, DTC, Live Data, Freeze Frame, Active Tests, Dictamen); **Vista 2 `scope`** (`CH1–CH4`, `Volt/Div`, `Time/Div`, `AC/DC`, `Auto Set`, `Trigger`, `Run/Stop`, `Single`, `Measure`, `Cursor`, `Save`, `Export CSV`, biblioteca de señales, inyección de fallas, 10 prácticas); **Vista 3 `can`** (tasa `125k–1M`, traza `CAN-H`/`CAN-L`/diferencial, decodificador y generador didáctico). **Regla de seguridad crítica:** en `state.mode !== "practice"` (`exam_4` / `exam_10`), el tour **nunca** se auto-inicia y el lanzamiento manual bloquea o explica solo controles neutros sin revelar DTC/fallas ocultas |
| 12 | `diag_amef` *(opcional Fase 2)* | `site/diag/index.html`, `arbol.html`, `falla.html` (Vanilla) | Buscador, filtros por sistema/severidad AMEF, navegación de árbol de decisión y guía de diagnóstico |

> **Nota para los 5 módulos de cableado/topología (`#1`–`#5`):** compartir un generador de pasos base para la barra superior (`#btn_run_check`…`#btn_solution`) y especializar los pasos de topología/flujo por módulo para no duplicar textos.

---

## 5 · Integración en el Perfil de Usuario (`hub.html`) e i18n (`es` / `en` / `zh`)

1. **Panel "Recorridos guiados (Tour)" en `hub.html` (`site/js/hub-dashboard.js`):**
   - Interruptor global **"Mostrar tour automáticamente la primera vez"** (sincronizado con `tours.autoEnabled`).
   - Lista compacta por simulador con badge traducido (`Pendiente` / `Completado` / `Omitido`), botón **"Reiniciar"** individual y botón **"Reiniciar todos los tours"**.
   - Diseño con tokens `--ddk-*` y respeto de `dark/light` + los 5 temas.
2. **Paridad trilingüe completa en TODAS las explicaciones (`es` / `en` / `zh`):**
   - **Obligatorio:** cada explicación del recorrido —no solo los botones de navegación— debe incluir traducciones reales y técnicamente precisas en **español (`es`), inglés (`en`) y chino simplificado (`zh`)** dentro del paquete de idiomas:
     - **UI del motor:** `Siguiente`, `Anterior`, `Saltar tour`, `Finalizar`, `No volver a mostrar este tour`, `Desactivar tours automáticos`, `Paso {current} de {total}`, `Tour`, `Abrir guía interactiva`, `Bloqueado en Modo Examen`, `Controles interactivos`, etc.
     - **Contenido de cada paso:** `titleKey`, `bodyKey`, `tipKey` (rangos, unidades, atajos o citas `[F#·s##]`) y `groupKey` (pestaña/sección).
     - **Panel de perfil en `hub.html`:** título, descripción, interruptor global `autoEnabled`, estados (`Pendiente` / `Completado` / `Omitido`), botones `Reiniciar` y `Reiniciar todos`, y nombres de los 12 tours.
   - **Arquitectura del paquete de idiomas:**
     - Crear **`site/js/tour-i18n.js`** (registrado mediante `window.I18N.register({ es, en, zh })` si existe `window.I18N`, y exponiendo también `window.DidakTourI18N` para bundles aislados como `escaner/` y `SimuCANBus/` sin duplicar ni inflar `site/js/site-i18n.js`).
     - En `escaner/src/i18n.ts` y `SimuCANBus/src/i18n/translations.ts`, incluir las claves del botón `Tour` y cualquier aviso propio en `es/en/zh` (consumiendo `window.DidakTourI18N` o su copia sincronizada cuando corran de forma autónoma en `file://`).
     - **Sin texto literal en un solo idioma:** prohibido escribir descripciones, títulos, tips o etiquetas del tour en español fijo dentro de `tour-defs.js` o componentes React.
     - **Cambio de idioma en caliente:** al dispararse `sim:langchange` (o cambiar el selector de idioma en `escaner/` / `SimuCANBus/`) con un tour abierto, actualizar instantáneamente el título, cuerpo, tip, contador y botones del popover sin perder el paso actual ni la posición del recorte.
     - **Verificación automática en `tools/verify-site.mjs`:** añadir una comprobación dedicada que cargue `site/js/tour-i18n.js`, exija `es === en === zh` (mismas claves, cero valores vacíos) y verifique que cada `titleKey`/`bodyKey`/`tipKey`/`groupKey` referenciado en `site/js/tour-defs.js` exista en los tres idiomas.

---

## 6 · Orden de implementación por fases

1. **Fase 1 · Contrato de persistencia backend (`api/`):** extender `authenticateRequest` (`api/lib/security.mjs`) y `PATCH /api/v1/user/preferences` (`api/server.mjs`) para `extra_ui_settings_json.tours` con validación estricta, *deep merge* y pruebas en `tools/api-security-test.mjs`.
2. **Fase 2 · Motor core `site/js/tour-engine.js` + `site/css/tour.css`:** máquina de estados, recorte SVG con `<mask>`, morphing `rAF`, *auto-scroll* multi-contenedor, posicionamiento anticolisión + *bottom-sheet* móvil, teclado/ARIA, `prefers-reduced-motion` y reconciliación local/servidor.
3. **Fase 3 · Definiciones trilingües e integración en `web/` (`#1`–`#8`):** añadir `data-tour` semánticos, hooks `beforeEnter` para las 5 pestañas de `batteryLab`, manejo seguro de `eprix` y botón `🎓 Tour` en la topbar.
4. **Fase 4 · Integración en `SimuCANConnect/` (`#10`), `SimuCANBus/` (`#9`) y `escaner/` (`#11`):** adaptador `useTourBridge` para React 19/StrictMode, recorrido por las 8 pestañas de `SimuCANBus` y las 3 vistas de `escaner/` con **bloqueo estricto en Modo Examen**.
5. **Fase 5 · Panel de control en `hub.html` (`site/js/hub-dashboard.js`) + `diag_amef` (`#12` opcional):** gestión de tours desde el perfil del usuario.
6. **Fase 6 · Pruebas, seguridad y despliegue:** pruebas unitarias, E2E Playwright (desktop + móvil), CSP, i18n, build de bundles y verificación en vivo en `https://didaktikos.com.mx`.

---

## 7 · Criterios de aceptación (bloqueantes)

1. **Backend y seguridad:**
   - `PATCH /api/v1/user/preferences` persiste y hace *deep merge* de `extra_ui_settings_json.tours` sin borrar `lang`/`theme`/`darkMode`/`soundEnabled` ni otras claves JSON.
   - Rechaza o sanea `tourKey` fuera de allowlist, intentos de *prototype pollution* (`__proto__`) y payloads > `8 KB`.
   - `node tools/api-security-test.mjs` pasa al 100 % (incluyendo nuevos tests de `tours`, aislamiento entre usuarios y cierre de sesión).
2. **UI, animación y accesibilidad:**
   - Recorte SVG fluido a 60 FPS sin `box-shadow: 9999px`, sin atributos HTML `style="..."` ni etiquetas `<style>`, y **0 errores/reportes CSP** en Chromium.
   - Controles fuera de viewport (vertical, horizontal o dentro de pestañas/contenedores con scroll) ejecutan *auto-scroll* y quedan completamente encuadrados antes de resaltar.
   - Con `prefers-reduced-motion: reduce`, el scroll es instantáneo y no hay morphing ni pulso.
   - Navegación completa por teclado (`Tab`, `Enter`, `ArrowLeft`, `ArrowRight`, `Escape`), `role="dialog"`, `aria-live="polite"` y restauración de foco al cerrar.
   - Responsivo en `390×844` (*bottom-sheet*, controles ≥ 44×44 px) y `1440×900`.
   - Compatible con los 5 temas `--ddk-*` y modos claro/oscuro.
3. **Regla de primera ejecución y Examen:**
   - Un usuario nuevo ve el tour automáticamente al entrar a cada simulador; tras completarlo o marcar *"No volver a mostrar"*, **no vuelve a dispararse** ni siquiera al recargar o iniciar sesión desde otro navegador.
   - Desde `hub.html` puede desactivar globalmente los tours automáticos o reiniciar uno/todos, y siempre puede relanzarlo con `🎓 Tour`.
   - En `escaner/` (`exam_4` / `exam_10`), el tour **nunca** se auto-inicia ni expone DTC/fallas ocultas.
4. **Builds y paridad trilingüe:**
   - `node tools/verify-site.mjs`: `0` errores, 100 % paridad `es / en / zh` en `site-i18n.js`, `site/js/tour-i18n.js` (cero claves vacías y el 100 % de `titleKey`/`bodyKey`/`tipKey`/`groupKey` de `tour-defs.js` presentes en los tres idiomas), `escaner/src/i18n.ts` y `SimuCANBus/src/i18n/translations.ts`.
   - `cd escaner && npx tsc --noEmit && npx vitest run && npm run build`: `0` errores TS, pruebas en verde y bundle IIFE ≤ 900 KB gzip.
   - `cd SimuCANBus && npx tsc --noEmit && npm run build`: `0` errores TS y bundle generado correctamente.
   - Verificación HTTP/HTTPS en `https://didaktikos.com.mx` (`200 OK` en `site/js/tour-engine.js`, `site/css/tour.css` y vistas de simuladores) y sin errores en consola en modo `file://`.
   - Entregar tabla final: `tourKey → ruta → nº de pasos/pestañas → claves i18n es/en/zh → persistencia BD probada → estado Playwright (desktop/móvil/reduced-motion/CSP)`.
