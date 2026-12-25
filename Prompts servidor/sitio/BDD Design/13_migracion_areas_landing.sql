-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- 13_migracion_areas_landing.sql · Portal Multiárea Didaktikos® + Hexápodo CNN
-- Destino: Simulador/BDD Design/13_migracion_areas_landing.sql
-- -----------------------------------------------------------------------------
-- Migración 100 % ADITIVA e IDEMPOTENTE (MariaDB 12.3.4, InnoDB, utf8mb4_unicode_ci).
-- Requisitos previos:
--   1. Respaldo obligatorio antes de ejecutar:
--      mariadb-dump --single-transaction --routines --triggers simulador > /root/backups/simulador_pre_13.sql
--   2. Esquema base 02..12 aplicado.
-- Cero credenciales embebidas.
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1 · Extensión aditiva de subject_areas para el portal multiárea
-- -----------------------------------------------------------------------------
ALTER TABLE subject_areas
  ADD COLUMN IF NOT EXISTS landing_status
    ENUM('disponible','en_desarrollo','proximamente')
    NOT NULL DEFAULT 'proximamente'
    COMMENT 'Estado público en el portal multiárea index.html',
  ADD COLUMN IF NOT EXISTS landing_page
    VARCHAR(120) NULL
    COMMENT 'Archivo HTML público del área (ej. electromovilidad.html, robotica-movil.html)',
  ADD COLUMN IF NOT EXISTS landing_order
    TINYINT UNSIGNED NULL
    COMMENT 'Orden de aparición en la rejilla de 5 áreas del portal (1..5)';

START TRANSACTION;

-- Alta idempotente de las áreas IoT y Emprendimiento (reutilizando las 6 existentes)
INSERT INTO subject_areas
  (slug, name_es, name_en, name_zh, icon_emoji, accent_color_hex, display_order, is_active, landing_status, landing_page, landing_order)
VALUES
  ('iot', 'IoT · Internet de las Cosas', 'IoT · Internet of Things', 'IoT · 物联网与电子系统', '📡', '#7CDBD5', 7, 1, 'proximamente', 'iot.html', 2),
  ('emprendimiento', 'Emprendimiento e Innovación Tecnológica', 'Tech Entrepreneurship & Innovation', '创新创业与科技成果转化', '🚀', '#914499', 8, 1, 'proximamente', 'emprendimiento.html', 5)
ON DUPLICATE KEY UPDATE
  name_es          = VALUES(name_es),
  name_en          = VALUES(name_en),
  name_zh          = VALUES(name_zh),
  icon_emoji       = VALUES(icon_emoji),
  accent_color_hex = VALUES(accent_color_hex),
  is_active        = 1,
  landing_status   = VALUES(landing_status),
  landing_page     = VALUES(landing_page),
  landing_order    = VALUES(landing_order);

-- Configuración de metadatos de portal en las áreas existentes (Diseño 3D, Robótica Móvil, Electromovilidad)
UPDATE subject_areas
SET accent_color_hex = '#F9BE02',
    landing_status   = 'proximamente',
    landing_page     = 'diseno-3d.html',
    landing_order    = 1
WHERE slug = 'diseno';

UPDATE subject_areas
SET accent_color_hex = '#F53240',
    landing_status   = 'en_desarrollo',
    landing_page     = 'robotica-movil.html',
    landing_order    = 3
WHERE slug = 'robotica';

UPDATE subject_areas
SET accent_color_hex = '#02C8A7',
    landing_status   = 'disponible',
    landing_page     = 'electromovilidad.html',
    landing_order    = 4
WHERE slug = 'electromovilidad';

COMMIT;

-- -----------------------------------------------------------------------------
-- 2 · Nueva tabla area_interest_signups ("Quiero enterarme")
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS area_interest_signups (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  subject_area_id BIGINT UNSIGNED NOT NULL,
  email VARCHAR(190) NOT NULL,
  user_id BIGINT UNSIGNED NULL,
  locale VARCHAR(8) NOT NULL DEFAULT 'es',
  consent_at DATETIME(3) NOT NULL,
  source VARCHAR(80) NOT NULL DEFAULT 'index.html',
  ip_hash CHAR(64) NOT NULL COMMENT 'SHA-256 del IP cliente para control anti-abuso sin guardar IP en claro',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_area_interest_area_email (subject_area_id, email),
  KEY idx_area_interest_ip_created (ip_hash, created_at),
  KEY idx_area_interest_user (user_id),
  CONSTRAINT fk_area_interest_area FOREIGN KEY (subject_area_id) REFERENCES subject_areas (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_area_interest_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Registros públicos de interés por área tecnológica con consentimiento explícito';

-- -----------------------------------------------------------------------------
-- 3 · Alta del Simulador CNN — Andares del Hexápodo en sim_catalog
-- -----------------------------------------------------------------------------
ALTER TABLE sim_catalog
  MODIFY COLUMN category_group
    ENUM('traction_bev','hybrids_hev','battery_design','autonomy_lab','competition_eprix','diagnostics_scan','mobile_robotics')
    NOT NULL;

START TRANSACTION;

INSERT INTO sim_catalog
  (sim_code, title_i18n_key, title_es, title_en, title_zh, category_group, route_url,
   icon_emoji, requires_auth_session, engine_step_hz, is_active)
VALUES
  ('hexapodo_cnn', 'demo_hexapodo',
   'Simulador CNN — Andares del Hexápodo',
   'CNN Simulator — Hexapod Gaits',
   'CNN 仿真器 — 六足机器人步态',
   'mobile_robotics', 'hexapodo/dist/index.html', '🕷️', 1, 100, 1)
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

-- Bandera de despliegue para rollback instantáneo sin DDL destructivo
INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json)
VALUES (
  'landing_multiarea',
  'Habilita catálogo API y registro de interés del portal multiárea Didaktikos (5 áreas + Hexápodo CNN)',
  1,
  '{"areas":["diseno-3d","iot","robotica-movil","electromovilidad","emprendimiento"]}'
)
ON DUPLICATE KEY UPDATE
  description        = VALUES(description),
  rollout_rules_json = VALUES(rollout_rules_json);

COMMIT;

-- -----------------------------------------------------------------------------
-- 4 · Consultas rápidas de verificación post-migración
-- -----------------------------------------------------------------------------
SELECT slug, landing_order, landing_status, landing_page, accent_color_hex
FROM subject_areas
WHERE landing_order IS NOT NULL
ORDER BY landing_order ASC;

SELECT sim_code, category_group, route_url, is_active
FROM sim_catalog
WHERE sim_code = 'hexapodo_cnn';

SELECT flag_key, is_enabled
FROM feature_flags
WHERE flag_key = 'landing_multiarea';
