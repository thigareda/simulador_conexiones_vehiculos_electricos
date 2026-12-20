# Paquete de Despliegue Servidor (`Prompts servidor/`)

Copia autocontenida de los artefactos de migración y despliegue `v2.6.0` para ejecución en `https://didaktikos.com.mx`:

- `PROMPT_despliegue_migracion_eval_v2_profesor.md`: prompt paso a paso para el agente/SSH del servidor.
- `BDD Design/08_migracion_banco_v2.sql`: migración aditiva del banco v2.
- `BDD Design/09_migracion_modulo_profesor.sql`: migración aditiva del módulo Profesor e invitaciones QR.
- `Conocimiento acumulado/banco_preguntas.json`: 177 reactivos v2.0.
- `site/media/eval/`: 95 imágenes de apoyo para `/media/eval/`.
- `tools/import-eval-bank-v2.mjs`: importador transaccional a MariaDB.
- `docs/nginx-eval-v2.conf.example`: bloque `location /media/eval/` para Nginx.

---

## Módulo Escáner de diagnóstico OBD-II / UDS (`v1.0 · 2026-12-11`)

Paquete autocontenido para construir y publicar el módulo `escaner/` en `https://didaktikos.com.mx`.
Empieza por [`README_ESCANER_SERVIDOR.md`](README_ESCANER_SERVIDOR.md); el prompt de ejecución es
[`PROMPT_escaner_obd_servidor.md`](PROMPT_escaner_obd_servidor.md).

Artefactos:

- `PROMPT_escaner_obd_v1_especificacion.md`: especificación funcional completa.
- `datos/`: catálogo de 38 DTC, 20 PIDs, 8 vehículos con VIN válido y dos fallas de ejemplo.
- `BDD Design/11_escaner_obd.sql`: migración aditiva (`diag_dtc_catalog`, `diag_vehicles`,
  `diag_pid_catalog`, `diag_sessions`, `diag_session_actions`, `diag_dtc_events`, vista y flag).
- `tools/validar_datos_escaner.mjs`, `tools/import-escaner-datos.mjs`, `tools/lib/escaner-datos.mjs`.
- `docs/nginx-escaner.conf.example`: caché del build y bloqueo de `escaner/src/`.
- `assets/escaner/interfaz-escaner.webp`: maqueta de la interfaz.
- `Conocimiento acumulado/fallas_y_soluciones.json`: base AMEF de la que sale el universo NEV.


---

## Actualización Wiki v3 (`v2.8.0` · versión editorial `3.1.0` · `2026-12-20`)

Paquete para desplegar los **29 artículos del Wiki v3**, **90 archivos multimedia (`site/media/wiki/`)** y **22 animaciones interactivas** en `https://didaktikos.com.mx`:

- `PROMPT_despliegue_migracion_12_wiki_v3.md`: prompt paso a paso para ejecutar en el servidor (respaldo `mariadb-dump`, verificación estática, migración `12` con `--default-character-set=utf8mb4`, consultas de auditoría, Nginx y rollback).
- `BDD Design/12_migracion_wiki_v3.sql`: migración aditiva e idempotente (`209 KB`) que registra `f01..f29` y publica la versión `'3.1.0'` en `wiki_article_versions` evitando que MariaDB sobrescriba `wiki-data.js` con textos antiguos.
- `docs/nginx-wiki-media.conf.example`: bloque opcional para `/media/wiki/`.
