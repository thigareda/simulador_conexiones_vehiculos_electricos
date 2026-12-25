---
name: didaktikos-arquitectura-y-desarrollo
description: >-
  Guía el desarrollo de simuladores, vistas, API REST y componentes en
  Didaktikos (HTML/CSS/JS vanilla, Vite 6 IIFE para SimuCANBus/escaner y Node
  22 node:http), respetando CSP script-src 'self', file://, determinismo físico,
  tokens --ddk-*, pruebas automatizadas y cierre en los 4 archivos de
  Conocimiento acumulado. Usar al crear o modificar simuladores, vistas o
  endpoints del sitio Didaktikos.
---

# Desarrollo y Arquitectura General de Didaktikos

## 1 · Antes de Editar Código
1. Consultar `Conocimiento acumulado/logica.md` (reglas de negocio) y `Conocimiento acumulado/fallas_y_soluciones.md` (errores previos `FS-001..FS-025`).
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
4. **Cierre obligatorio (Regla de 4 archivos):** actualizar y sincronizar `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` en `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`.
