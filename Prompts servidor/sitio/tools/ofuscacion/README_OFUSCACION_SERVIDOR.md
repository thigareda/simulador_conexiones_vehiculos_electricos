# Paquete de Ofuscación de Cliente en Servidor (`Prompts servidor/ofuscacion/`)

> Reemplaza al borrador local `OFUSCACION_PLAN.md` (eliminado tras auditarlo contra el código real del repositorio).
> Versión: **1.0 · 2026-12-25**.

## Contenido

| Archivo | Propósito |
|---|---|
| `../PROMPT_ofuscacion_servidor.md` | Prompt maestro `P0–P8` listo para pegar en la sesión SSH/Antigravity del servidor |
| `ofuscacion.config.mjs` | Opciones seguras CSP-safe (`javascript-obfuscator`), banner SPDX, lista blanca exacta (`32` obligatorios + `22` animaciones opcionales) y exclusiones obligatorias |
| `obfuscate-client.mjs` | Script Node que valida, ofusca hacia `--out` (nunca sobrescribe `--src`), verifica sintaxis (`vm.Script`) y ausencia de `eval()` / `new Function()`, y genera reporte de tamaños raw/gzip |
| `smoke-obfuscated.mjs` | Prueba de humo sobre el artefacto ofuscado (`BatteryPhysics` V1/V2 Joule `4×`, `eprix.bundle.js` → `window.initEPrix`, checks SPDX/CSP) |
| `LOG_ofuscacion_que_funciona_y_que_no.md` | Bitácora empírica de qué funciona, qué falla y decisiones tomadas (copia sincronizada con `Conocimiento acumulado/`) |
| `refs/` | Snapshots de referencia del estado actual (`build-bundle.mjs`, `SimuCANBus/vite.config.ts`, `SimuCANBus/package.json`, `escaner/vite.config.ts`, `escaner/package.json`) |
| `../MANIFIESTO_OFUSCACION.sha256` | Huellas SHA-256 de todos los archivos del paquete |

## Verificación de transferencia

```bash
cd "/var/www/simulador/Prompts servidor"  # o /var/www/didaktikos/Prompts servidor
sha256sum -c MANIFIESTO_OFUSCACION.sha256
```

## Prueba rápida en seco (sin instalar nada ni modificar archivos)

```bash
node "Prompts servidor/ofuscacion/obfuscate-client.mjs" --src .
node "Prompts servidor/ofuscacion/smoke-obfuscated.mjs" --dir .
```
