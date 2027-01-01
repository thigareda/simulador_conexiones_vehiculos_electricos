-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- 15_migracion_iot_cp20_template.sql · PLANTILLA para Didaktikos v3.4.0
-- Copiar/adaptar a BDD Design/15_migracion_iot_cp20.sql durante la ejecución.
-- Migración 100 % ADITIVA e IDEMPOTENTE (MariaDB 12.3.4, InnoDB, utf8mb4_unicode_ci).
-- Respaldo previo obligatorio con --default-character-set=utf8mb4 y --single-transaction.
-- Cero credenciales embebidas.
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

START TRANSACTION;

-- 1. Actualizar metadatos trilingües del Laboratorio IoT para reflejar los 20 simuladores CP
UPDATE sim_catalog
SET title_es = 'Laboratorio IoT — Tres Tanques, Multi-Sensor y 20 Casos (CP-01 a CP-20)',
    title_en = 'IoT Lab — Three Tanks, Multi-Sensor & 20 Real Cases (CP-01 to CP-20)',
    title_zh = '物联网实验室 — 三水箱、多传感器与 20 个真实案例 (CP-01 至 CP-20)',
    is_active = 1
WHERE sim_code = 'iot_lab';

-- 2. Ampliar metadatos de feature flag del compilador y añadir bandera granular CP-01..CP-20
INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json)
VALUES (
  'iot_cp_simulators',
  'Habilita los 20 simuladores interactivos de casos reales (CP-01 a CP-20) y su sección didáctica',
  1,
  '{"cases":["cp01","cp02","cp03","cp04","cp05","cp06","cp07","cp08","cp09","cp10","cp11","cp12","cp13","cp14","cp15","cp16","cp17","cp18","cp19","cp20"],"boards":["uno","mega","nano"],"targets":["arduino","python","fullstack"]}'
)
ON DUPLICATE KEY UPDATE
  description        = VALUES(description),
  rollout_rules_json = VALUES(rollout_rules_json);

COMMIT;

-- Verificación post-migración
SELECT sim_code, title_es, route_url, is_active FROM sim_catalog WHERE sim_code = 'iot_lab';
SELECT flag_key, is_enabled, rollout_rules_json FROM feature_flags WHERE flag_key IN ('iot_lab_compiler', 'iot_cp_simulators');
