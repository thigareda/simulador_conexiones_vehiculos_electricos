---
name: didaktikos-bdd-y-migraciones
description: >-
  Estandariza el diseño, creación y despliegue de migraciones MariaDB en
  Simulador/BDD Design/ (02..12+), importadores transaccionales (MariaPool),
  banderas feature_flags, respaldos mariadb-dump y rollback seguro sin exponer
  credenciales. Usar cuando el usuario pida modificar tablas, crear migraciones
  SQL o sincronizar datos en la base simulador de Didaktikos.
---

# Base de Datos MariaDB y Migraciones Seguras de Didaktikos

## 1 · Entorno y Reglas Base
- **Motor:** MariaDB `12.3.4` (`simulador`, `InnoDB`, `DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`) en contenedor `simulador_vehiculos_nuevas_energias` (`127.0.0.1:3306` en el servidor).
- **Precaución Windows local (`FS-001`):** el puerto `3306` local puede correr MySQL `8.0.43` (`0xfe auth packet`). Verificar servidor con `SELECT VERSION();` o túnel SSH antes de aplicar DDL.
- **Cero credenciales en repo:** tomar `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` del entorno (`/etc/didaktikos/api.env`), nunca escribirlas en `.sql` ni `.mjs`.
- **SPDX obligatorio:** `-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`.

## 2 · Diseño de Migraciones (`BDD Design/NN_nombre.sql`)
1. Numeración consecutiva tras la última migración existente (`02..12` actuales).
2. **100 % aditivas e idempotentes:**
   - Usar `CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE VIEW`, `ADD COLUMN IF NOT EXISTS` y `ON DUPLICATE KEY UPDATE`.
   - Envolver cambios de datos en `START TRANSACTION; ... COMMIT;`.
   - **Nunca** eliminar tablas/columnas productivas ni tocar el banco v1 (`bank_version='1.0'`) o el historial de `wiki_article_versions`.
3. **Banderas de despliegue:** proteger funciones nuevas (ej. `eval_banco_v2`) mediante la tabla `feature_flags` para rollback instantáneo sin tocar el esquema.
4. **Importadores Node (`tools/import-*.mjs`):** modo simulación (`dry-run`) por defecto, escritura solo con `--apply`, uso exclusivo de `MariaPool` y consultas parametrizadas `?`.

## 3 · Secuencia de Aplicación y Rollback
1. **Respaldo obligatorio previo:**
   `mariadb-dump --single-transaction --routines --triggers simulador > /root/backups/simulador_pre_NN.sql`
2. Verificar tamaño > 0 del respaldo.
3. Aplicar migración con `--default-character-set=utf8mb4`.
4. Correr consultas de verificación de conteos e integridad referencial.
5. **Rollback:** apagar `feature_flags` o restaurar el dump del paso 1.
6. **Cierre obligatorio (Regla de 4 archivos):** actualizar `Conocimiento_acumulado.md`, `Conocimiento_acumulado_grafos.md`, `fallas_y_soluciones.md` y `logica.md` (conteo de tablas, nuevas rutas/reglas) y sincronizar ambas carpetas `Conocimiento acumulado/`.
