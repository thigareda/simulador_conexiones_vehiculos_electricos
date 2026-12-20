# PROMPT PARA EJECUCIÓN EN SERVIDOR · Nueva Interfaz Panorámica 16:9 del Simulador de Cableado y Conexiones Prácticas (`BEV v2`)

> **Paquete autocontenido:** Todos los medios, sprites PNG/WebP con transparencia limpia, respaldos, especificación JSON (`1920×1080`) y script de extracción ya están incluidos dentro de `Prompts servidor/`. No necesitas acceso a `share.gemini.google` ni correr segmentación de imágenes en el servidor.
> **Modo de uso:** Copia y pega este documento completo en la sesión de Antigravity conectada a `/var/www/didaktikos` (`https://didaktikos.com.mx`).

---

## 0 · CONTEXTO DEL SERVIDOR Y ARTEFACTOS INCLUIDOS EN ESTE PAQUETE

- **Raíz del sitio en producción:** `/var/www/didaktikos` (o directorio raíz equivalente donde vive `Simulador/`).
- **Carpeta de este paquete:** `./Prompts servidor/` (relativa a la raíz de `Simulador/`).
- **Insumos listos para usar (leer antes de editar código):**
  1. `Prompts servidor/README_BEV_V2_SERVIDOR.md` — inventario del paquete.
  2. `Prompts servidor/MANIFIESTO_BEV_V2.sha256` — verificación de integridad de medios y datos.
  3. `Prompts servidor/assets/bev_v2/interfaz-bev-v2-maqueta.webp` (y `.jpeg` original `2688×1512`) — referencia visual exacta de la nueva interfaz (léela con `read_file` antes de maquetar CSS/SVG).
  4. `Prompts servidor/assets/bev_v2/hoja_contacto_sprites.png` — auditoría visual de los **17 assets RGBA** ya recortados y sin fondo.
  5. `Prompts servidor/assets/bev_v2/sprites/` — **16 componentes isométricos 3D (`.png` RGBA)** + **`car_xray_glow.webp` / `.png`** + **`bg_grid.svg`**, listos para copiar a `web/img/bev_v2/`.
  6. `Prompts servidor/assets/bev_v2/fallbacks/*.png` — 13 iconos originales de respaldo.
  7. `Prompts servidor/datos/bev_wiring_v2_spec.json` — coordenadas exactas `1920×1080`, las 5 zonas, las 12 flechas didácticas, los 5 tipos de cable de alto contraste, los **16 dispositivos**, los **39 bornes con `pinColor`**, las **22 respuestas (`answers`) con `cableId`** y las **4 etapas del `▶ MODO GUIADO`** en `es`, `en` y `zh`.

### Reglas de arquitectura y seguridad del servidor (`didaktikos.com.mx`)
- **Stack obligatorio:** HTML5 + CSS3 + JavaScript ES6+ vanilla (`web/index.html`, `web/js/data.js`, `web/js/simulator.js`, `web/js/app.js`, `web/js/i18n.js`, `web/css/bev_wiring_v2.css`).
- **CSP estricta de Nginx (`script-src 'self'`):** **PROHIBIDO** usar `cdn.tailwindcss.com`, CDNs externos, bloques `<script>` inline o atributos `onclick="..."` / `onerror="..."`.
- **Compatibilidad offline (`file://`) y HTTPS:** cero `fetch()` obligatorio en tiempo de ejecución; la configuración de `bev_wiring_v2_spec.json` se incorpora directamente en `SIMULATOR_DATA.bevWiring` dentro de `web/js/data.js`.
- **Licencia:** cabecera `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0` en todo archivo nuevo, codificación UTF-8 sin BOM.

---

## 1 · 7 REGLAS DE INTEGRACIÓN (PARA NO ROMPER EL ECOSISTEMA)

1. **Activar la nueva UI solo en `bevWiring` (`layoutVariant: "bev_panoramic_v2"`):**
   `WiringSimulator` (`web/js/simulator.js`) también renderiza `bevPrinciples`, `hybridSeries`, `hybridParallel` y `hybridCombined`. Esos 4 módulos **no deben cambiar su comportamiento ni romperse**.
2. **Conservar los 8 IDs DOM obligatorios de `DidakTour` (`site/js/tour-defs.js`), `app.js` y tests:**
   `#sim_canvas_container`, `#btn_run_check`, `#btn_undo`, `#btn_delete_mode`, `#btn_clear`, `#btn_solution`, `#sim_status_bar` (`#sim_status_text`, `#validation_report`) y `#cables_list`.
3. **Respetar las 5 correcciones eléctricas ya resueltas en `datos/bev_wiring_v2_spec.json` respecto a la maqueta JPEG:**
   - `DXLJQ1` (*Regleta Positiva*): corregida la errata `"Eatrada"` → **`Entrada (+)`** y habilitados sus **3 bornes** (`DXLJQ1_2`, `DXLJQ1_1`, `DXLJQ1_3`).
   - `DXLJQ2` (*Regleta Negativa*): habilitados sus **3 bornes** incluyendo el central `DXLJQ2_1` (`DC-DC (-)`).
   - `ZLJCQ` (*Contactor DC*): habilitados sus **4 bornes** (`Potencia In`, `Potencia Out`, `Bobina (+)`, `Bobina (-)`).
   - `DCDCZHQ` (*Convertidor DC-DC*): desglosados sus **4 bornes** (`HV (+)`, `HV (-)`, `LV (+)`, `LV (-)`).
   - `DDJKZQ` (*Inversor MCU*): incluido el **6º borne `DDJKZQ_6` (`Arnés`, verde `#10B981`)** para conectar `Pedal` (`JSTB`), `Selector` (`DWKG`) y `Tablero` (`YB`); y en `DY12V` mantenidos los **4 bornes (`DY12V_1..4`)** para preservar el 100 % de las **22 conexiones**.
4. **Un solo sistema de coordenadas SVG (`viewBox="0 0 1920 1080"`):**
   Dibuja dentro de `#sim_svg` en orden de capas:
   `#layer_grid` → `#layer_backdrop` (`car_xray_glow.webp`) → `#layer_zones` (contenedores coloreados con pestaña superior + flechas `→`) → `#layer_devices` (16 tarjetas oscuras translúcidas con título superior e imagen isométrica centrada) → `#layer_cables` (cables con *glow* y curvas limpias) → `#layer_pins` (39 bornes tipo jack siempre clicables arriba). Así jamás hay desfase al redimensionar o hacer zoom.
5. **Validación por `cableId` + `color`:**
   En `WiringSimulator.compareLineWithAnswer(uLine, expected)`, guarda `cableId: this.selectedCable.id` al crear cada línea y valida `uLine.cableId === expected.cableId` cuando exista (con *fallback* a `color` + `normalizeConnectionSpec` para los otros 4 módulos).
6. **Ancho panorámico completo y selector de cables en la leyenda superior:**
   Cuando `#view_simulator` tenga la clase `.is-bev-v2`, muestra el encabezado trapezoidal HUD (`SIMULADOR DE CONEXIONES - VEHÍCULO ELÉCTRICO`), coloca `#cables_list` como barra horizontal de *pills* con punto luminoso en el centro de la barra superior (`🟠 Alta Tensión (+)`, `🔵 Alta Tensión (-)`, `🔹 Baja Tensión (+12V)`, `⚪ Masa (-12V)`, `🟢 Señales de Control`), oculta/colapsa la columna lateral derecha de 290 px para dar 100 % de ancho al lienzo 16:9, y estiliza `#sim_status_bar` como la franja biselada inferior de instrucciones.
7. **Paridad trilingüe (`es` / `en` / `zh`):**
   Registra toda clave nueva en los tres idiomas dentro de `web/js/i18n.js` (y `site/js/site-i18n.js` si añades `data-i18n` en `web/index.html`) para que `node tools/verify-site.mjs` pase con `0` problemas.

---

## 2 · SECUENCIA EXACTA DE EJECUCIÓN (`P0` – `P6`)

### P0 · Auditoría previa y respaldo local
1. Inspecciona con `read_file` la maqueta `Prompts servidor/assets/bev_v2/interfaz-bev-v2-maqueta.webp` y `Prompts servidor/assets/bev_v2/hoja_contacto_sprites.png`.
2. Verifica integridad del paquete y estado actual del sitio:
   ```bash
   cd "/var/www/didaktikos/Prompts servidor" && sha256sum -c MANIFIESTO_BEV_V2.sha256
   cd /var/www/didaktikos
   mkdir -p _backups/bev_v2_pre
   cp -a web/index.html web/css/style.css web/js/data.js web/js/simulator.js web/js/app.js web/js/i18n.js _backups/bev_v2_pre/
   node tools/verify-site.mjs
   ```

### P1 · Publicar los medios en `web/img/bev_v2/` y `docs/capturas/`
```bash
cd /var/www/didaktikos
mkdir -p web/img/bev_v2 docs/capturas
cp -a "Prompts servidor/assets/bev_v2/sprites/"* web/img/bev_v2/
cp -a "Prompts servidor/assets/bev_v2/interfaz-bev-v2-maqueta.webp" docs/capturas/bev-v2-maqueta.webp
cp -a "Prompts servidor/tools/extract-bev-v2-sprites.py" tools/extract-bev-v2-sprites.py
# Copiar respaldos solo si alguno faltara en web/img/
cp -an "Prompts servidor/assets/bev_v2/fallbacks/"* web/img/ 2>/dev/null || true
ls -la web/img/bev_v2/
```

### P2 · Actualizar `SIMULATOR_DATA.bevWiring` en `web/js/data.js`
Usando los valores exactos de `Prompts servidor/datos/bev_wiring_v2_spec.json`:
- Actualiza `bevWiring` a `layoutVariant: "bev_panoramic_v2"`, `canvasWidth: 1920`, `canvasHeight: 1080`.
- Añade `background`, `backdrop`, `zones`, `flowArrows`, `guidedStages`, los `cableTypes` actualizados, los `16` `devices` con `image: "img/bev_v2/<ID>.png"`, `fallbackImage` y sus `39` `terminals` (con `pinColor`), y las `22` entradas de `answers` (con `step`, `stage`, `cableId` y `color`).
- **No modifiques** `bevPrinciples`, `hybridSeries`, `hybridParallel` ni `hybridCombined`.

### P3 · Actualizar `web/js/simulator.js` y `web/js/app.js`
1. **En `WiringSimulator` (`web/js/simulator.js`):**
   - Si `this.config.layoutVariant === "bev_panoramic_v2"`:
     - Dibuja patrón SVG de cuadrícula `#162238` sobre `#0B111E` en `#layer_grid`.
     - Dibuja `backdrop` (`car_xray_glow.webp`, con listener `error` CSP-safe hacia `car_xray_glow.png`) en `#layer_backdrop` (`pointer-events: none`).
     - Dibuja cada contenedor de `zones` (rectángulo redondeado con borde/relleno translúcido + pastilla de título superior traducida al idioma activo `window.I18N.currentLang || 'es'`) y las `flowArrows` con marcador triangular en `#layer_zones`.
     - En `renderDevices()`, renderiza tarjetas `.device-card--v2` con encabezado superior limpio (título del componente arriba, ilustración isométrica centrada en la mitad media, y área inferior despejada para los bornes).
     - En `#layer_pins`, dibuja cada borne estilo *jack* luminoso: área táctil invisible `r="18"`, anillo exterior `r="9.5"` con `stroke = pin.pinColor || "#38BDF8"`, relleno `#0B111E`, punto interior blanco/color `r="3.5"`, y etiqueta centrada debajo (`y = +22`, o arriba si `relY < 150`).
     - En `renderLines()`, traza curvas Bézier cúbicas suaves (o codos redondeados con `stroke-linecap="round"` y halo `drop-shadow`) y guarda `cableId` en cada línea creada.
   - **Implementa `▶ MODO GUIADO` (`toggleGuidedMode()`):**
     - Estado `this.isGuidedMode = false`. Cuando está activo, busca el primer elemento de `this.config.answers` (ordenado por `step` `1..22`) que aún no esté conectado correctamente.
     - Selecciona automáticamente el `cableId` requerido por ese paso, aplica clase `.pin-guided-target` (anillo pulsante dorado/cian) a los dos bornes (`ans.from` y `ans.to`), y emite en `onStatusChange` el progreso: `Paso X/22 · <Título de Etapa>: Conecta <Origen> con <Destino> — <Justificación didáctica>`.
     - Al conectar el par correcto, avanza automáticamente al siguiente paso; al completar `22/22`, ejecuta `this.validate()` para registrar el logro en `DidakSimTracker`.
2. **En `web/js/app.js` y `web/index.html`:**
   - Añade el botón `#btn_guided_mode` (`▶ MODO GUIADO`) en la barra del simulador (visible cuando `moduleKey === "bevWiring"`), conectado por `addEventListener("click", ...)` (cero `onclick` inline).
   - En `openModule(moduleKey)`, activa `views.simulator.classList.toggle("is-bev-v2", moduleKey === "bevWiring")`.
   - Mantén `#btn_clear` (`↻ Reiniciar`), `#btn_run_check` (`✓ Verificar cableado`), `#btn_undo`, `#btn_delete_mode`, `#btn_solution`, `#cables_list`, `#sim_canvas_container` y `#sim_status_bar` operativos.

### P4 · Estilos Panorámicos (`web/css/bev_wiring_v2.css`) e `i18n` (`es` / `en` / `zh`)
1. Crea `web/css/bev_wiring_v2.css` y enlázalo en `<head>` de `web/index.html`:
   - Escopado bajo `#view_simulator.is-bev-v2` para no alterar otras vistas.
   - Estiliza el header trapezoidal futurista centrado (`SIMULADOR DE CONEXIONES - VEHÍCULO ELÉCTRICO`), la barra de acciones y leyenda horizontal de cables, el contenedor 16:9 a ancho completo sin barra lateral fija, las animaciones `.pin-active` / `.pin-guided-target` / `.cable-animated` (respetando `@media (prefers-reduced-motion: reduce)`) y la barra inferior biselada.
   - Asegura que incluso si el usuario activa modo claro (`data-mode="light"`) en el portal, el lienzo técnico `#sim_svg` conserve su fondo oscuro `#0B111E` de alto contraste para que el coche X-Ray y los halos neón nunca pierdan legibilidad.
2. En `web/js/i18n.js` (y `site/js/site-i18n.js` si usas `data-i18n` en `web/index.html`), añade las claves nuevas (`sim_btn_guided`, `sim_btn_guided_active`, `sim_guided_step_fmt`, etiquetas actualizadas de `bevWiring`) en **`es`, `en` y `zh`** con paridad exacta.

### P5 · Puertas de Verificación Obligatorias
Ejecuta y confirma que **todas** pasen en verde:
```bash
cd /var/www/didaktikos
node tools/verify-site.mjs
node tools/smoke-check.mjs
# Si hay servidor HTTP activo:
node tools/browser-test.mjs https://didaktikos.com.mx/
```
Comprobación funcional en navegador:
- `web/index.html?view=simulator&module=bevWiring`:
  - 16 tarjetas isométricas + coche X-Ray cargan sin `404` ni errores CSP en consola.
  - 39 bornes visibles y sin etiquetas encimadas (0 ocurrencias de `"Eatrada"`).
  - `▶ MODO GUIADO` resalta paso `1/22` y avanza al conectar.
  - `👁 Ver Solución` muestra las 22 líneas limpias; `✓ Verificar cableado` con las 22 conexiones reporta `100 %` éxito.
  - `🎓 Tour` (`DidakTour`) recorre sus 7 pasos sin fallar.
  - Cambio de idioma `ES` / `EN` / `中文` traduce controles, zonas, cables y bornes.
- Regresión cero en `module=bevPrinciples` y `module=hybridCombined`.

### P6 · Documentación y Rollback
1. Registra la actualización en `CHANGELOG.md` con conteos reales verificados (`16` componentes isométricos, `39` bornes, `22` conexiones, `4` etapas de Modo Guiado).
2. **Rollback instantáneo** (si fuera necesario):
   ```bash
   cp -a _backups/bev_v2_pre/* web/   # restaurando cada archivo a su subcarpeta original (index.html, css/, js/)
   ```
