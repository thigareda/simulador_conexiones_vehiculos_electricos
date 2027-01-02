---
name: ddktks-bdd-y-migraciones
description: >-
  Estandariza el diseño, creación y despliegue de migraciones MariaDB en
  Simulador/BDD Design/ (02..17), importadores transaccionales (MariaPool),
  banderas feature_flags, respaldos mariadb-dump y rollback seguro sin exponer
  credenciales. Usar cuando el usuario pida modificar tablas, crear migraciones
  SQL o sincronizar datos en la base simulador de Didaktikos.
---

# Base de Datos MariaDB y Migraciones Seguras de Didaktikos

## 1 · Entorno y Reglas Base
- **Motor:** MariaDB `12.3.4` (`simulador`, `InnoDB`, `DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`) en contenedor `simulador_vehiculos_nuevas_energias` (`127.0.0.1:3306` en el servidor).
- **Precaución Windows local (`FS-001`):** el puerto `3306` local puede correr MySQL `8.0.43` (`0xfe auth packet`). Verificar servidor con `SELECT VERSION();` o túnel SSH antes de aplicar DDL.
- **Producción (`FS-045`):** `mariadb-dump` y las migraciones se ejecutan con `root` dentro del contenedor usando `$MARIADB_ROOT_PASSWORD` del entorno; `simulador_app` no tiene privilegios DDL ni `SHOW VIEW`.
- **Cero credenciales en repo:** tomar `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` del entorno (`/etc/didaktikos/api.env`), nunca escribirlas en `.sql` ni `.mjs`.
- **SPDX obligatorio:** `-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`.

## 2 · Diseño de Migraciones (`BDD Design/NN_nombre.sql`)
1. Numeración consecutiva tras la última migración existente (`02..17` al 02-01-2027: 13 landing, 14 IoT, 15 CP-20, 16 feedback/visitas, 17 wiki i18n).
2. **100 % aditivas e idempotentes:**
   - Usar `CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE VIEW`, `ADD COLUMN IF NOT EXISTS` y `ON DUPLICATE KEY UPDATE`.
   - Envolver cambios de datos en `START TRANSACTION; ... COMMIT;`.
   - Incluir `SET NAMES utf8mb4;` y aplicar con `--default-character-set=utf8mb4` (`FS-052`).
   - **Nunca** eliminar tablas/columnas productivas ni tocar el banco v1 (`bank_version='1.0'`) o el historial de `wiki_article_versions`.
3. **Banderas de despliegue:** proteger funciones nuevas (ej. `eval_banco_v2`) mediante la tabla `feature_flags` para rollback instantáneo sin tocar el esquema.
4. **Importadores Node (`tools/import-*.mjs`):** modo simulación (`dry-run`) por defecto, escritura solo con `--apply`, uso exclusivo de `MariaPool` y consultas parametrizadas `?`.
5. **Permisos de la API (`FS-034`):** si la migración crea tablas/columnas para la API, otorgar `GRANT` explícito al `DB_USER` real de `/etc/didaktikos/api.env`; no conectar la API con `root`.

## 3 · Secuencia de Aplicación y Rollback
1. **Respaldo obligatorio previo:**
   `mariadb-dump --single-transaction --routines --triggers simulador > /root/backups/simulador_pre_NN.sql`
   En producción, ejecutarlo con `root` dentro del contenedor y su `$MARIADB_ROOT_PASSWORD` (`FS-045`); `simulador_app` no puede `SHOW VIEW`.
2. Verificar tamaño > 0 del respaldo.
3. Aplicar migración con `--default-character-set=utf8mb4`.
4. Correr consultas de verificación de conteos e integridad referencial.
5. **No tocar tablas históricas:** el retiro del piloto psicométrico (v3.6) elimina código, pero conserva `piloto_*` y sus vistas; no ejecutar `DROP` sin orden expresa.
6. **Rollback:** apagar `feature_flags` o restaurar el dump del paso 1.
7. **Cierre obligatorio (Regla de 4 archivos):** actualizar `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` (conteo de tablas, nuevas rutas/reglas) y sincronizar ambas carpetas `Conocimiento acumulado/`.
