# Integración de Hexpod_wiki en Robótica Móvil

**Fecha:** 28-12-2026 · **Versión del sitio:** v3.2.0 · **Conocimiento:** 2.30 · **Paquete:** v3.2.0

## 1. Alcance

Se integró el paquete `Hexpod_wiki` en la ruta pública **Robótica Móvil** de Didaktikos:

- `robotica-movil.html#ruta`: 4 resultados de aprendizaje, 4 bloques, 12 módulos, mapa de la ruta, perfiles Sistemas/Electromecánica, laboratorio CNN y nota de honestidad.
- `wiki/articles/30-m01-…md` … `41-m12-…md`: 12 artículos nuevos `f30`–`f41`.
- Total de artículos del wiki: **41** (antes 29).
- Grupo nuevo `robotica`; HUD `5/12/41/257/3`.
- Conocimiento: §55, fuentes `F107`–`F116`, `FS-041`–`FS-044`, grafo actualizado.

## 2. Fuentes

| Hexpod_wiki | Didaktikos | Documento |
|---|---|---|
| F01 | F107 | IGA V6 (2012) |
| F02 | F108 | Artículo CIINDET V8 |
| F03 | F109 | Simulador CNN operativo |
| F04 | F110 | Firmware `Master.c` |
| F05 | F111 | Chua y Yang (1988) |
| F06 | F112 | Arena y Fortuna (2002) |
| F07 | F113 | Yang y Kim (1998) |
| F08 | F114 | Frasca, Arena y Fortuna (2004) |
| F09 | F115 | Isermann (2005) |
| F10 | F116 | Estado del arte 2026 |

Citas normalizadas presentes en §55.3: `[F107·s01]`, `[F107·s02]`, `[F107·s03]`, `[F107·s04]`, `[F107·s05]`, `[F108·s04]`, `[F109·s01]`, `[F110·s01]`, `[F111·s01]`, `[F113·s01]`, `[F115·s01]`, `[F116·s03]`.

## 3. Servicios y base de datos

- **Servicio:** se reutiliza `didaktikos-api.service`. No se crea un servicio nuevo ni un microservicio de contenido estático.
- **API:** `api/server.mjs` ya valida `/^\/api\/v1\/wiki\/articles\/(f\d{2})$/`; `GET /api/v1/wiki/articles` y `/api/v1/wiki/articles/fNN` sirven `f30`–`f41` tras la migración.
- **Base de datos:** solo se aplica `BDD Design/12_migracion_wiki_v3.sql` regenerada con versión 3.2.0 y 41 artículos. No hay migración 14, tablas nuevas, cambios de `courses` ni de `subject_areas`.
- **Página pública:** el wiki utiliza `wiki-data.js` embebido; la API/BD se mantiene para el contrato y el CMS.

## 4. Paquete de servidor

`Prompts servidor/` contiene:

- `PROMPT_EJECUCION_SERVIDOR.md`: **único prompt** de ejecución.
- `MANIFIESTO_ROBOTICA_WIKI_V32.sha256`: huellas del paquete; validación con tolerancia CRLF/LF (`FS-036`).
- `sitio/`: 41 artículos, `wiki-data.js`, `wiki.js`, migración 12, mapa y activos, conocimiento 2.30, documentación y `verify-site`.
- `ofuscacion/`, `nginx/`, `capturas/`.

Se retiraron los prompts, README y manifiesto anteriores (`v3.1` y `v3.2`).

## 5. Verificación local

- `node tools/verify-site.mjs`: **0 problemas**; 24 páginas; 563 claves i18n; HUD 41.
- `node wiki/tools/build-wiki-data.mjs`: **41 artículos**, 1024 citas, 116 imágenes, 26 animaciones.
- `node wiki/tools/sync-wiki-db.mjs --emit-sql`: migración 12 regenerada (324 KB, versión 3.2.0).
- Citas de `f30`–`f41`: **0 faltantes** en §55.3. El `audit-citations.mjs` global conserva fallas históricas de los 29 artículos previos y no se usa como puerta de esta integración.
- Sincronización de los 4 archivos de conocimiento en `Conocimiento acumulado/` y `Simulador/Conocimiento acumulado/`: **verificada byte a byte** (SHA-256 idénticas).

## 6. Despliegue

1. Subir/empujar el paquete a `Prompts servidor/`.
2. En el servidor, ejecutar `PROMPT_EJECUCION_SERVIDOR.md` con Antigravity.
3. El prompt hace `git pull --ff-only` si el paquete llega por Git, valida el manifiesto, respalda, sincroniza `sitio/`, ejecuta pruebas, aplica la migración 12, verifica API/servicio, publica con `--delete-excluded`, comprueba CSP/403 y deja rollback.

**Servicio esperado:** `NO_NEW_SERVICE` (se reutiliza `didaktikos-api.service`).
