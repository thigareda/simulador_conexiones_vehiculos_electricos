# Paquete Autocontenido de Despliegue en Servidor · Didaktikos® v3.1.0

> **Nota de vigencia:** este README y su manifiesto describen el paquete **v3.1.0**. Para la entrega v3.2.0 (wiki de Robótica, 41 artículos, migración 12 regenerada), cuando se haya completado la Fase 4 del prompt local, usa `PROMPT_despliegue_robotica_wiki_v32_servidor.md` y `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`. Este documento permanece como historial.
>
> **Destino en el servidor:** `/var/www/simulador/Prompts servidor/` (o `/var/www/didaktikos/Prompts servidor/`).
> **Fecha:** 26-12-2026 · **Versión:** `3.1.0` (Portal Multiárea «Aprender …» + Remediación CSP `FS-028..FS-033` + Simulador CNN de Hexápodo `DRL-1.0` + Migración MariaDB `13` + Ofuscación `33+22` scripts).

---

## 1 · Contenido completo del paquete

| Ruta dentro de `Prompts servidor/` | Contenido | Uso en el servidor |
|---|---|---|
| `PROMPT_migracion_activacion_servidor.md` | Prompt maestro `P1–P11` mejorado con el `Conocimiento acumulado` | Copiar y pegar en la sesión Antigravity / SSH conectada al servidor Linux |
| `sitio/` | **122 archivos** listos para sincronizar sobre `$SRC` (`/var/www/simulador`): páginas HTML (`index`, `electromovilidad`, `robotica-movil`, `iot`, `diseno-3d`, `emprendimiento`, `hub`, `login`, etc.), `site/css/home.css`, `site-i18n.js` (`503` claves), `tour-i18n.js` (`237` claves), `12` fuentes `.woff2` + licencias OFL, `hexapodo/` (`dist/` + `src/` + `tests/` + `LICENSE.md` `DRL-1.0`), `BDD Design/13_migracion_areas_landing.sql`, `api/server.mjs` + `api/lib/areas-routes.mjs`, `GEMINI.md`, `.agents/skills/*`, `tools/verify-site.mjs`, `tools/ofuscacion/*`, `docs/nginx-hexapodo-y-portal-v31.conf.example`, la skill `.agents/skills/ofuscate/` (puerta de cobertura `scripts/cobertura.mjs`) y los 4 archivos de `Conocimiento acumulado/` | `rsync -rlt "Prompts servidor/sitio/" "$SRC/"` |
| `ofuscacion/` | `ofuscacion.config.mjs` (`33` scripts núcleo + `22` animaciones), `obfuscate-client.mjs` y `smoke-obfuscated.mjs` (`5/5` checks incluyendo `hexapodo.bundle.js`) | Se copian a `/opt/didaktikos-obf/obf-tools/` para construir `/var/www/didaktikos-prod` |
| `nginx/` | `nginx-hexapodo-y-portal-v31.conf.example` | Reglas `return 403;` para blindar `hexapodo/src/` (`DRL-1.0`) y carpetas internas sin romper la herencia `Content-Security-Policy` (`FS-017`) |
| `capturas/` | Evidencia visual de referencia (`landing-v2/` y `hexapodo-v3/`) | Solo consulta visual; nunca se publica en `$PUB` |
| `MANIFIESTO_LANDING_V2.sha256` | Huellas criptográficas `SHA-256` (formato estándar Unix `sha256sum`) de todos los archivos del paquete | `sha256sum -c MANIFIESTO_LANDING_V2.sha256` |

---

## 2 · Cómo subir y ejecutar en el servidor

1. Sube la carpeta `Prompts servidor` completa a `/var/www/simulador/Prompts servidor` (por `scp -r`, `rsync -avz` o Remote SSH).
2. En la terminal del servidor verifica la transferencia:
   ```bash
   cd "/var/www/simulador/Prompts servidor"
   sha256sum -c MANIFIESTO_LANDING_V2.sha256
   ```
3. Abre `PROMPT_migracion_activacion_servidor.md`, copia el bloque del prompt (`P1` a `P11`) y ejecútalo en Antigravity conectado por SSH al servidor.

---

## 3 · Mejoras clave incorporadas desde el Conocimiento Acumulado

- **Protección legal `DRL-1.0` del Hexápodo:** excluye físicamente `hexapodo/src/`, `hexapodo/tests/` y `hexapodo/tools/` del staging `/var/www/didaktikos-prod` y añade bloqueo `HTTP 403` en Nginx conservando públicos únicamente `hexapodo/dist/*`, `hexapodo/media/*` y `hexapodo/LICENSE.md`.
- **Prevención de pérdida de CSP en Nginx (`FS-017`):** los bloques nuevos usan `return 403;` sin `add_header` sueltos para no anular `Content-Security-Policy` del bloque `server {}`.
- **Permisos de `simulador_app` en MariaDB 12.3.4:** asegura `GRANT SELECT` en `subject_areas` y `GRANT SELECT, INSERT, UPDATE` en la tabla `113` (`area_interest_signups`) tras correr la migración `13` con cuenta administrativa, sin imprimir contraseñas (`MYSQL_PWD` en memoria).
- **Smoke test `5/5` sobre código ofuscado:** `smoke-obfuscated.mjs` valida ahora `BatteryPhysics` (Joule `4×`), `eprix.bundle.js` (`window.initEPrix`), **`hexapodo.bundle.js` (`window.initHexapodApp`)**, banner SPDX y `0` `eval()`/`new Function()`.
- **Preservación de bundles Vite (`FS-012`) y exclusión de `browser-test.mjs` como puerta (`FS-033`):** conserva `simucanbus.bundle.js` y `escaner.bundle.js` ya ofuscados desde `$PUB` y usa las 5 puertas reales verificadas.
