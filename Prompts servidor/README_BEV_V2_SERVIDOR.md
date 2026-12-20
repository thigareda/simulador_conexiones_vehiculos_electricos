# Módulo «Nueva interfaz Simulador de Cableado y Conexiones Prácticas (BEV v2)» · Paquete para el servidor

> Paquete **100 % autocontenido** para actualizar la interfaz de `bevWiring` en `https://didaktikos.com.mx` (`/var/www/didaktikos`), sin depender de la máquina local ni de herramientas externas de segmentación.
> Versión del paquete: **2.0 · 2026-12-20**.

---

## 1 · Contenido del paquete (`Prompts servidor/`)

| Ruta dentro de `Prompts servidor/` | Qué contiene | Destino en el servidor (`/var/www/didaktikos/`) |
|---|---|---|
| `PROMPT_nueva_interfaz_cableado_bev_v2.md` | **Prompt maestro de ejecución** (pasos `P0–P6`, CSP, compatibilidad `DidakTour`, Modo Guiado y rollback) | Pegar en la sesión de Antigravity del servidor |
| `datos/bev_wiring_v2_spec.json` | Especificación geométrica y eléctrica exacta (`1920×1080`): 5 zonas, 12 flechas, 5 cables, **16 componentes**, **39 bornes** y **22 conexiones en 4 etapas guiadas** (`es`/`en`/`zh`) | Fuente declarativa para `web/js/data.js` e `i18n.js` |
| `assets/bev_v2/sprites/*.png` (`16` componentes + `car_xray_glow.png`) | Sprites isométricos 3D ya recortados y con fondo transparente RGBA limpio | `web/img/bev_v2/` |
| `assets/bev_v2/sprites/car_xray_glow.webp` | Silueta central translúcida tipo rayos X del vehículo eléctrico (`868×536 px`) | `web/img/bev_v2/car_xray_glow.webp` |
| `assets/bev_v2/sprites/bg_grid.svg` | Cuadrícula milimétrica técnica (`#0B111E` / `#162238`) | `web/img/bev_v2/bg_grid.svg` |
| `assets/bev_v2/fallbacks/*.png` (`13` archivos) | Respaldo de iconos originales por si faltara alguno en `web/img/` | `web/img/` (solo si faltan) |
| `assets/bev_v2/interfaz-bev-v2-maqueta.webp` | Maqueta de referencia visual en WebP (`2688×1512 px`) | `docs/capturas/bev-v2-maqueta.webp` |
| `assets/bev_v2/hoja_contacto_sprites.png` | Hoja de contacto de auditoría de los 17 recortes RGBA | Referencia visual del agente |
| `Nueva interfaz Simulador de Cableado y Conexiones Prácticas (BEV).jpeg` | Maqueta original maestra (`2688×1512 px`) | Fuente primaria del paquete |
| `tools/extract-bev-v2-sprites.py` | Extractor reproducible en Python (`PIL` + `numpy`) | `tools/extract-bev-v2-sprites.py` |
| `MANIFIESTO_BEV_V2.sha256` | Huellas SHA-256 de todos los artefactos del paquete | Verificación de transferencia |

Verificación de integridad al subir al servidor:

```bash
cd "/var/www/didaktikos/Prompts servidor" && sha256sum -c MANIFIESTO_BEV_V2.sha256
```

## 2 · Orden de ejecución resumido

```text
P0  Respaldo rápido de web/ y línea base (node tools/verify-site.mjs en verde)
P1  Copiar assets/bev_v2/sprites/* → web/img/bev_v2/ y verificar sha256sum
P2  Integrar datos/bev_wiring_v2_spec.json en web/js/data.js (layoutVariant: "bev_panoramic_v2")
P3  Ampliar web/js/simulator.js y web/js/app.js (SVG 1920x1080 unificado + ▶ MODO GUIADO en 4 etapas)
P4  Crear web/css/bev_wiring_v2.css y sincronizar claves es/en/zh en web/js/i18n.js
P5  Verificar: verify-site.mjs, smoke-check.mjs, browser-test.mjs, Tour y los otros 4 módulos (bevPrinciples + hybrid*)
P6  Capturas finales + entrada en CHANGELOG.md
```
