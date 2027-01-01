-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; -- FS-052: evita doble codificación UTF-8
-- Migración idempotente: soporte de métricas de simuladores y desglose por tema en evaluaciones.

USE simulador;

ALTER TABLE simulation_runs
  ADD COLUMN IF NOT EXISTS metrics_json LONGTEXT NULL
  COMMENT 'Métricas relevantes de la sesión de simulación en JSON'
  AFTER client_version;

ALTER TABLE eval_attempt_answers
  ADD COLUMN IF NOT EXISTS module_number TINYINT UNSIGNED NULL
  COMMENT 'Número de módulo/tema (1..10) al que pertenece el reactivo'
  AFTER item_kind;

ALTER TABLE eval_attempt_answers
  ADD COLUMN IF NOT EXISTS question_code VARCHAR(40) NULL
  COMMENT 'Identificador del reactivo en el banco (ej. q1-1, dyn-ohm)'
  AFTER module_number;

SET @idx_exists := (
  SELECT COUNT(*)
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'eval_attempt_answers'
    AND INDEX_NAME = 'idx_eval_answers_attempt_module'
);

SET @sql_idx := IF(
  @idx_exists = 0,
  'CREATE INDEX idx_eval_answers_attempt_module ON eval_attempt_answers (attempt_id, module_number)',
  'SELECT 1'
);

PREPARE stmt_idx FROM @sql_idx;
EXECUTE stmt_idx;
DEALLOCATE PREPARE stmt_idx;
