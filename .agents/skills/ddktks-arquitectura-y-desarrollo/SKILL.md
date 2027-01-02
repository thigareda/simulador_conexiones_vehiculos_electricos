---
name: ddktks-arquitectura-y-desarrollo
description: >-
  Guía el desarrollo de simuladores, vistas, landing/portal, API REST y
  componentes en Didaktikos (HTML/CSS/JS vanilla, Vite 6 IIFE para
  SimuCANBus/escaner y Node 22 node:http), respetando CSP script-src 'self',
  file://, determinismo físico, tokens --ddk-*, pruebas automatizadas y cierre en
  los 4 archivos de Conocimiento acumulado. Usar al crear o modificar
  simuladores, vistas, landing/portal o endpoints del sitio Didaktikos.
---

# Desarrollo y Arquitectura General de Didaktikos

## 1 · Antes de Editar Código
1. Consultar `Conocimiento acumulado/logica.md` (reglas de negocio) y `Conocimiento acumulado/fallas_y_soluciones.md` (catálogo vigente; no asumas que termina en `FS-025`).
2. Confirmar el stack del módulo objetivo:
   - **Vanilla (`web/`, `wiki/`, `eval/`, `profesor/`, `site/`, `SimuCANConnect/`):** HTML5 + CSS3 + ES6+ vanilla, sin frameworks ni CDNs.
   - **Vite 6 IIFE (`SimuCANBus/`, `escaner/`):** React 19 + TS 5.8 + Vite 6 con `format: 'iife'` e `inlineDynamicImports: true`.
   - **Backend (`api/server.mjs` + `api/lib/*.mjs`):** Node.js 22+ `node:http` puro + `api/lib/mariadb-client.mjs` (sin Express/ORM).

## 2 · Contratos Obligatorios
- **Cabecera SPDX** en todo archivo nuevo: `/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */`.
- **CSP `script-src 'self'`:** `0` `<script>` inline, `0` atributos `onclick=`/`onerror=`/`style=`, `0` `eval()`/`new Function()`. Construir DOM dinámico con `createElement` + `textContent`.
- **Dualidad Online + Offline (`file://`):** toda vista protegida carga `site/js/api.js`, `site/js/session.js` y `site/js/session-gate.js` (o plugin Vite equivalente) y conserva respaldo offline sin `fetch()` bloqueante.
- **Determinismo físico y diagnóstico:** usar `mulberry32` sembrado y `dt = 1/120 s` fijo en E-Prix; usar tabla de acoplamiento determinista falla→PIDs→DTC→MIL en `escaner/` (prohibido `Math.random()`).
- **Tour interactivo:** integrar botón visible `[data-tour-launch]` delegando al motor `site/js/tour-engine.js`; nunca auto-iniciar en Modo Examen.
- **Paleta y temas:** usar variables `--ddk-*` de `Estilos-globales/tokens/design-tokens.json` (5 paletas + claro/oscuro).
- **API y RBAC:** registrar rutas nuevas en `api/server.mjs` (cadena de `if`) delegando a `api/lib/*-routes.mjs`; validar sesión, rol (`profesor_evaluador` / `admin_global`) y `verifyCsrfAndOrigin` (`X-Didaktikos-CSRF: 1`) en escrituras; usar siempre consultas `?`.

## 3 · Pruebas y Cierre Obligatorio
1. `node --check <archivo.js|.mjs>` en cada script modificado.
2. `node tools/verify-site.mjs` → `0` problemas.
3. Si se tocó física/batería/E-Prix:
   - `node tests/battery_validation.test.mjs` (`48/48`)
   - `node --test web/eprix/tests/*.test.mjs` (`15/15`)
   - `cd hexapodo && node --test tests/cnn.test.js tests/gait.test.js tests/io.test.js tests/optimizers.test.js` (`14/14`).
4. `tools/browser-test.mjs` es e2e; sus comprobaciones históricas de eval v1 están obsoletas (`FS-033`) y no son la puerta de la landing. La puerta obligatoria es `verify-site.mjs`.
5. **Cierre obligatorio (Regla de 4 archivos):** actualizar y sincronizar `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` en `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`.

## 4 · Landing y portal multiárea (estado verificado 02-01-2027)

- **Cinco rutas:** `index.html` organiza la portada en `#aprender-diseno-3d`, `#aprender-iot`, `#aprender-robotica-movil`, `#aprender-electromovilidad` y `#emprender`; la barra sticky es `#areas` y los chips son anclas reales (`href="#…"`), no pestañas que dependan de JS.
- **HUD derivado:** los números `data-stat="areas|sims|wiki|items|langs"` se verifican contra `hub.html`, `wiki/articles/` y `banco_preguntas.json` desde `tools/verify-site.mjs`; no los escribas a mano. Estado vivo v3.6: `5/13/51/257/3`.
- **No inventar:** un área sin temario se muestra con «Temario en construcción» y su estado real (`disponible`, `en_desarrollo`, `proximamente`); el temario de Robótica Móvil usa solo los hechos verificados del `hexapodo` (`DRL-1.0`).
- **Regresión:** no reintroducir `.areas-grid` ni el *spotlight*; absorber tarjetas en sus secciones y mantener el scroll-spy con `aria-current` (degradación sin JS). Los estilos usan solo tokens `--ddk-*` y `prefers-reduced-motion`.
- **Seguridad de portada:** la landing y las páginas públicas no publican pila, topología, servicios, puertos, rutas internas ni herramientas de despliegue del servidor. La información operativa queda en `Prompts servidor/`, `BDD Design/`, `Conocimiento acumulado/`, `api/` y `docs/`, excluida de `$PUB` y con `403` en Nginx.
- **Evidencia:** `tools/screenshots.mjs` recorre la página antes de capturar (imágenes `lazy`); `docs/capturas/landing-v2/` tiene 14 PNG. Al cierre v3.6: `verify-site` 0 problemas, `51` artículos, `25` páginas, `site-i18n` `648` claves. `browser-test.mjs` no es la puerta (FS-033).
