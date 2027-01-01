-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- 16_migracion_feedback_y_visitas_template.sql · PLANTILLA Didaktikos v3.5.0
-- Migración 100 % ADITIVA e IDEMPOTENTE (MariaDB 12.3.4, InnoDB, utf8mb4_unicode_ci).
-- Importar SIEMPRE con: mariadb --default-character-set=utf8mb4 (FS-052).
-- Respaldo previo obligatorio con mariadb-dump --default-character-set=utf8mb4 --single-transaction.
-- Privacidad: NO almacena IPs en claro en tablas de visitas ni expone PII públicamente.
-- =============================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET CHARACTER SET utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

START TRANSACTION;

-- 1. Catálogo de Chips Material Design 3 para clasificación de fallas y mejoras
CREATE TABLE IF NOT EXISTS feedback_chips (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  chip_code varchar(60) NOT NULL,
  axis enum('tipo','area','severidad','estado','modulo','sistema') NOT NULL,
  m3_variant enum('assist','filter','input','suggestion') NOT NULL DEFAULT 'input',
  label_es varchar(80) NOT NULL,
  label_en varchar(80) NOT NULL,
  label_zh varchar(80) NOT NULL,
  tone_token varchar(32) NOT NULL DEFAULT 'neutral' COMMENT 'sky|golden|coral|aquamarine|purple|danger|ok|neutral',
  icon_name varchar(32) DEFAULT NULL,
  sort_order smallint(5) unsigned NOT NULL DEFAULT 100,
  is_active tinyint(1) NOT NULL DEFAULT 1,
  created_at datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_feedback_chips_code (chip_code),
  KEY idx_feedback_chips_axis (axis, is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Taxonomía M3 Chips (es/en/zh) para clasificación de feedback';

-- 2. Reportes enviados desde el globo universal (usuario activo + solo comentario)
CREATE TABLE IF NOT EXISTS site_feedback (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  public_code varchar(24) NOT NULL COMMENT 'Ej. FB-2027-0001',
  user_id bigint(20) unsigned NOT NULL COMMENT 'Usuario autenticado tomado SOLO de la sesión servidor',
  institution_id bigint(20) unsigned DEFAULT NULL,
  comment_text text NOT NULL COMMENT 'Único campo capturado al usuario (sanitizado, máx 2000 chars)',
  page_path varchar(255) NOT NULL COMMENT 'Ruta relativa automática (sin query/hash con secretos)',
  module_code varchar(60) DEFAULT NULL COMMENT 'Ej. iot_cp09, hexapodo_cnn, escaner_obd, wiki',
  ui_lang enum('es','en','zh') NOT NULL DEFAULT 'es',
  classified_type enum('falla','mejora','ux','contenido','i18n','fisica','seguridad','otro') NOT NULL DEFAULT 'otro',
  severity enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
  status enum('new','triaged','in_progress','resolved','dismissed') NOT NULL DEFAULT 'new',
  classifier_version varchar(20) NOT NULL DEFAULT 'rules-v1',
  classifier_confidence decimal(4,3) NOT NULL DEFAULT 0.500,
  duplicate_of_id bigint(20) unsigned DEFAULT NULL,
  promoted_ticket_id bigint(20) unsigned DEFAULT NULL COMMENT 'Enlace opcional a maintenance_tickets',
  reviewed_by_user_id bigint(20) unsigned DEFAULT NULL,
  resolution_note text DEFAULT NULL,
  created_at datetime(3) NOT NULL DEFAULT current_timestamp(3),
  updated_at datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_site_feedback_code (public_code),
  KEY idx_site_feedback_status (status, severity, created_at),
  KEY idx_site_feedback_user (user_id, created_at),
  KEY idx_site_feedback_inst (institution_id, status),
  KEY idx_site_feedback_module (module_code, classified_type),
  CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users (id) ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_inst FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_reviewer FOREIGN KEY (reviewed_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_ticket FOREIGN KEY (promoted_ticket_id) REFERENCES maintenance_tickets (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_dup FOREIGN KEY (duplicate_of_id) REFERENCES site_feedback (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Feedback global de fallas y mejoras reportado desde el globo universal';

-- 3. Relación N:M feedback <-> M3 chips (automáticos y editables por staff)
CREATE TABLE IF NOT EXISTS feedback_chip_links (
  feedback_id bigint(20) unsigned NOT NULL,
  chip_id bigint(20) unsigned NOT NULL,
  source enum('auto','manual') NOT NULL DEFAULT 'auto',
  score decimal(4,3) DEFAULT NULL,
  assigned_by_user_id bigint(20) unsigned DEFAULT NULL,
  created_at datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (feedback_id, chip_id),
  KEY idx_fcl_chip (chip_id),
  CONSTRAINT fk_fcl_feedback FOREIGN KEY (feedback_id) REFERENCES site_feedback (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_fcl_chip FOREIGN KEY (chip_id) REFERENCES feedback_chips (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_fcl_user FOREIGN KEY (assigned_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Chips M3 asignados a cada reporte de feedback';

-- 4. Visitas agregables/deduplicadas (CERO IPs en claro; solo hash diario salado)
CREATE TABLE IF NOT EXISTS site_visit_events (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  visited_on date NOT NULL,
  visitor_hash char(64) NOT NULL COMMENT 'HMAC-SHA256(sal_diaria, ip + ua_family) — irreversible',
  is_authenticated tinyint(1) NOT NULL DEFAULT 0,
  institution_id bigint(20) unsigned DEFAULT NULL,
  country_code char(2) DEFAULT NULL COMMENT 'ISO-3166-1 alpha-2 o NULL si desconocido',
  state_region varchar(100) DEFAULT NULL COMMENT 'Estado/región o NULL si desconocido',
  geo_source enum('institution','unknown') NOT NULL DEFAULT 'unknown',
  ui_lang enum('es','en','zh') NOT NULL DEFAULT 'es',
  created_at datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_visit_day_hash (visited_on, visitor_hash),
  KEY idx_visit_geo (country_code, state_region, institution_id),
  KEY idx_visit_date (visited_on),
  CONSTRAINT fk_visit_inst FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Registro diario deduplicado de visitas sin IPs en claro';

-- 5. Semilla inicial de chips M3 (trilingüe)
INSERT INTO feedback_chips (chip_code, axis, m3_variant, label_es, label_en, label_zh, tone_token, sort_order) VALUES
  ('tipo_falla',      'tipo',      'filter', 'Falla',             'Bug',              '故障',       'coral',      10),
  ('tipo_mejora',     'tipo',      'filter', 'Mejora',            'Improvement',      '改进建议',   'aquamarine', 20),
  ('tipo_ux',         'tipo',      'filter', 'Usabilidad / UX',   'Usability / UX',   '交互体验',   'sky',        30),
  ('tipo_i18n',       'tipo',      'filter', 'Traducción / i18n', 'Translation/i18n', '多语言',     'golden',     40),
  ('tipo_contenido',  'tipo',      'filter', 'Contenido / Wiki',  'Content / Wiki',   '内容/Wiki',  'purple',     50),
  ('tipo_fisica',     'tipo',      'filter', 'Física / Datos',    'Physics / Data',   '物理/数据',  'coral',      60),
  ('tipo_seguridad',  'tipo',      'filter', 'Seguridad',         'Security',         '安全',       'danger',     70),
  ('sev_critical',    'severidad', 'input',  'Crítica',           'Critical',         '严重',       'danger',     10),
  ('sev_high',        'severidad', 'input',  'Alta',              'High',             '高',         'coral',      20),
  ('sev_medium',      'severidad', 'input',  'Media',             'Medium',           '中',         'golden',     30),
  ('sev_low',         'severidad', 'input',  'Baja',              'Low',              '低',         'neutral',    40),
  ('st_new',          'estado',    'filter', 'Nuevo',             'New',              '新建',       'sky',        10),
  ('st_triaged',      'estado',    'filter', 'En revisión',       'Triaged',          '审核中',     'golden',     20),
  ('st_in_progress',  'estado',    'filter', 'En progreso',       'In progress',      '处理中',     'aquamarine', 30),
  ('st_resolved',     'estado',    'filter', 'Resuelto',          'Resolved',         '已解决',     'ok',         40),
  ('st_dismissed',    'estado',    'filter', 'Descartado',        'Dismissed',        '已忽略',     'neutral',    50),
  ('mod_iot',         'modulo',    'filter', 'IoT / CP-01..20',   'IoT / CP-01..20',  '物联网',     'aquamarine', 10),
  ('mod_bev',         'modulo',    'filter', 'Electromovilidad',  'Electromobility',  '电动交通',   'sky',        20),
  ('mod_can',         'modulo',    'filter', 'CAN / OBD-II',      'CAN / OBD-II',     'CAN/OBD-II', 'golden',     30),
  ('mod_hexapodo',    'modulo',    'filter', 'Hexápodo CNN',      'Hexapod CNN',      '六足机器人', 'purple',     40),
  ('mod_wiki',        'modulo',    'filter', 'Wiki',              'Wiki',             'Wiki',       'sky',        50),
  ('mod_eval',        'modulo',    'filter', 'Evaluación',        'Evaluation',       '测评',       'coral',      60),
  ('mod_portal',      'modulo',    'filter', 'Portal / Acceso',   'Portal / Access',  '门户/登录',  'neutral',    70)
ON DUPLICATE KEY UPDATE
  label_es = VALUES(label_es),
  label_en = VALUES(label_en),
  label_zh = VALUES(label_zh),
  tone_token = VALUES(tone_token),
  sort_order = VALUES(sort_order);

-- 6. Banderas de despliegue gradual (feature_flags)
INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json) VALUES
  ('global_feedback_widget', 'Habilita el globo universal de fallas/mejoras con clasificación y chips M3 (solo usuarios autenticados)', 1, '{"require_auth":true,"hide_in_exam":true,"max_chars":2000}'),
  ('landing_visit_counter',  'Habilita el contador de usuarios y visitas exclusivamente en index.html (solo datos verificados, sin descargas GeoIP)', 1, '{"geo_mode":"verified_institution_only","public_breakdown_page":"visitas.html"}')
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  rollout_rules_json = VALUES(rollout_rules_json);

COMMIT;

-- Verificación post-migración
SELECT COUNT(*) AS feedback_chips_total FROM feedback_chips;
SELECT flag_key, is_enabled FROM feature_flags WHERE flag_key IN ('global_feedback_widget','landing_visit_counter');
