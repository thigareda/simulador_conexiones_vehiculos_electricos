-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- 14_migracion_iot.sql · Módulo IoT y Sistemas Programables + Laboratorio IoT
-- Destino: Simulador/BDD Design/14_migracion_iot.sql
-- Migración 100 % ADITIVA e IDEMPOTENTE (MariaDB 12.3.4, InnoDB, utf8mb4_unicode_ci).
-- Respaldo previo obligatorio:
--   mariadb-dump --single-transaction --routines --triggers simulador > /root/backups/simulador_pre_14.sql
-- Cero credenciales embebidas.
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

START TRANSACTION;

-- 1. Activar estado público del área IoT en subject_areas
UPDATE subject_areas
SET landing_status = 'en_desarrollo',
    landing_page   = 'iot.html',
    is_active      = 1
WHERE slug = 'iot';

COMMIT;

-- 2. Ampliar categoría de sim_catalog si no incluye 'iot_lab'
ALTER TABLE sim_catalog
  MODIFY COLUMN category_group
    ENUM('traction_bev','hybrids_hev','battery_design','autonomy_lab','competition_eprix','diagnostics_scan','mobile_robotics','iot_lab')
    NOT NULL;

START TRANSACTION;

-- 3. Alta del Laboratorio Interactivo IoT en sim_catalog
INSERT INTO sim_catalog
  (sim_code, title_i18n_key, title_es, title_en, title_zh, category_group, route_url,
   icon_emoji, requires_auth_session, engine_step_hz, is_active)
VALUES
  ('iot_lab', 'demo_iot_lab',
   'Laboratorio IoT — Arduino, Python y Sensores',
   'IoT Lab — Arduino, Python & Sensors',
   '物联网实验室 — Arduino、Python 与传感器',
   'iot_lab', 'IoT/lab.html', '📡', 1, 20, 1)
ON DUPLICATE KEY UPDATE
  title_i18n_key        = VALUES(title_i18n_key),
  title_es              = VALUES(title_es),
  title_en              = VALUES(title_en),
  title_zh              = VALUES(title_zh),
  category_group        = VALUES(category_group),
  route_url             = VALUES(route_url),
  icon_emoji            = VALUES(icon_emoji),
  requires_auth_session = VALUES(requires_auth_session),
  engine_step_hz        = VALUES(engine_step_hz),
  is_active             = 1;

-- 4. Bandera de control para el compilador sandbox del Laboratorio IoT
INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json)
VALUES (
  'iot_lab_compiler',
  'Habilita endpoint /api/v1/iot/compile-verify y animaciones reactivas del módulo IoT',
  1,
  '{"practices":["tres_tanques","multi_sensor"],"targets":["arduino","python","fullstack"]}'
)
ON DUPLICATE KEY UPDATE
  description        = VALUES(description),
  rollout_rules_json = VALUES(rollout_rules_json);

COMMIT;

-- Verificación post-migración
SELECT slug, landing_status, landing_page FROM subject_areas WHERE slug = 'iot';
SELECT sim_code, category_group, route_url, is_active FROM sim_catalog WHERE sim_code = 'iot_lab';
SELECT flag_key, is_enabled FROM feature_flags WHERE flag_key = 'iot_lab_compiler';
