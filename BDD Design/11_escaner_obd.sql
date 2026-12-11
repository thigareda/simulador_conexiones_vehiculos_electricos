-- =============================================================================
-- 11_escaner_obd.sql · Módulo «Escáner de diagnóstico OBD-II / UDS»
-- Paquete: Prompts servidor/ · destino: /var/www/didaktikos/BDD Design/
-- -----------------------------------------------------------------------------
-- Migración ADITIVA e IDEMPOTENTE. No borra ni renombra nada existente.
-- Requisitos: 02_ddl_schema_didaktikos_mariadb.sql y 10_diagnostico.sql aplicados.
-- Orden: respaldo → aplicar este script → importar datos (tools/import-escaner-datos.mjs)
--        → desplegar el módulo → verificar → activar el flag `escaner_obd`.
--
-- Convocatoria del módulo:
--   sim_code   escaner_obd
--   ruta       escaner/dist/index.html  (protegida por sesión)
--   categoría  diagnostics_scan
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1 · Catálogo de simuladores: nueva categoría y alta del módulo
-- -----------------------------------------------------------------------------
ALTER TABLE sim_catalog
  MODIFY COLUMN category_group
    ENUM('traction_bev','hybrids_hev','battery_design','autonomy_lab','competition_eprix','diagnostics_scan')
    NOT NULL;

INSERT INTO sim_catalog
  (sim_code, title_i18n_key, title_es, title_en, title_zh, category_group, route_url,
   icon_emoji, requires_auth_session, engine_step_hz, is_active)
VALUES
  ('escaner_obd', 'demo_escaner',
   'Escáner de diagnóstico OBD-II', 'OBD-II diagnostic scanner', 'OBD-II 诊断扫描仪',
   'diagnostics_scan', 'escaner/dist/index.html', '🧰', 1, 10, 1)
ON DUPLICATE KEY UPDATE
  title_i18n_key      = VALUES(title_i18n_key),
  title_es            = VALUES(title_es),
  title_en            = VALUES(title_en),
  title_zh            = VALUES(title_zh),
  category_group      = VALUES(category_group),
  route_url           = VALUES(route_url),
  icon_emoji          = VALUES(icon_emoji),
  requires_auth_session = VALUES(requires_auth_session),
  engine_step_hz      = VALUES(engine_step_hz);

-- -----------------------------------------------------------------------------
-- 2 · Catálogo DTC (tres niveles de procedencia)
--     G = genérico SAE J2012 / ISO 15031-5 · E = ejemplo de fabricante · C = corpus
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diag_dtc_catalog (
  id                  SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code                VARCHAR(16) NOT NULL,
  origin              ENUM('G','E','C') NOT NULL DEFAULT 'G'
                      COMMENT 'G genérico J2012 · E ejemplo de fabricante · C corpus del curso',
  system_name         VARCHAR(80) NOT NULL,
  module_code         VARCHAR(16) NOT NULL,
  description_es      VARCHAR(255) NOT NULL,
  severity            ENUM('leve','media','alta','segura') NOT NULL DEFAULT 'media',
  monitor             ENUM('continuo','ciclo') NOT NULL DEFAULT 'continuo',
  freeze_frame        TINYINT(1) NOT NULL DEFAULT 0,
  confirm_cycles      TINYINT UNSIGNED NOT NULL DEFAULT 2,
  permanent_on_clear  TINYINT(1) NOT NULL DEFAULT 1,
  telltale            VARCHAR(40) NOT NULL DEFAULT 'MIL',
  pids_json           JSON NULL,
  effect_es           VARCHAR(400) NULL,
  vehicles_json       JSON NULL,
  citation            VARCHAR(64) NULL COMMENT 'cita [F#·s##] cuando origin = C',
  fault_code          VARCHAR(16) NULL COMMENT 'código F-xxx de diag_faults cuando origin = C',
  is_active           TINYINT(1) NOT NULL DEFAULT 1,
  created_at          DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_diag_dtc_code (code),
  KEY idx_diag_dtc_module (module_code),
  KEY idx_diag_dtc_origin (origin),
  CONSTRAINT chk_diag_dtc_cycles CHECK (confirm_cycles BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo DTC del escáner con procedencia declarada';

-- -----------------------------------------------------------------------------
-- 3 · Vehículos de práctica (VIN con dígito verificador ISO 3779)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diag_vehicles (
  id              VARCHAR(40) NOT NULL,
  brand           VARCHAR(60) NOT NULL,
  model           VARCHAR(80) NOT NULL,
  model_year      SMALLINT UNSIGNED NOT NULL,
  engine          VARCHAR(60) NOT NULL,
  fuel            ENUM('gasolina','diesel','electrico') NOT NULL DEFAULT 'gasolina',
  transmission    VARCHAR(40) NULL,
  odometer_km     INT UNSIGNED NULL,
  protocol        VARCHAR(60) NOT NULL DEFAULT 'CAN 500k · OBD-II',
  vin             CHAR(17) NOT NULL,
  vin_is_practice TINYINT(1) NOT NULL DEFAULT 1,
  modules_json    JSON NULL,
  didactic_use    VARCHAR(160) NULL,
  is_active       TINYINT(1) NOT NULL DEFAULT 1,
  created_at      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_diag_vehicle_vin (vin),
  CONSTRAINT chk_diag_vehicle_year CHECK (model_year BETWEEN 1980 AND 2100),
  CONSTRAINT chk_diag_vehicle_vin CHECK (CHAR_LENGTH(vin) = 17)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Flota de práctica del módulo de diagnóstico';

-- -----------------------------------------------------------------------------
-- 4 · Catálogo de PIDs (modo 01 / modo 02)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diag_pid_catalog (
  pid         CHAR(2) NOT NULL,
  name_es     VARCHAR(80) NOT NULL,
  bytes       TINYINT UNSIGNED NOT NULL DEFAULT 1,
  formula     VARCHAR(60) NOT NULL,
  unit        VARCHAR(12) NOT NULL DEFAULT '-',
  min_value   DECIMAL(10,3) NULL,
  max_value   DECIMAL(10,3) NULL,
  `usage`     ENUM('vivo','vivo+congelado') NOT NULL DEFAULT 'vivo',
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (pid),
  CONSTRAINT chk_diag_pid_bytes CHECK (bytes BETWEEN 1 AND 8)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='PIDs OBD-II soportados, con fórmula y unidad';

-- -----------------------------------------------------------------------------
-- 5 · Sesiones del escáner (aprendizaje o examen) y su traza
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diag_sessions (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_uuid  CHAR(36) NOT NULL COMMENT 'lo genera la aplicación (crypto.randomUUID)',
  user_id       BIGINT UNSIGNED NULL,
  vehicle_id    VARCHAR(40) NOT NULL,
  mode          ENUM('aprendizaje','examen_corto','examen_completo') NOT NULL DEFAULT 'aprendizaje',
  seed          INT UNSIGNED NOT NULL,
  receipt_code  VARCHAR(40) NULL COMMENT 'ESC-<semilla base36>-<checksum>',
  scenario_json JSON NOT NULL COMMENT 'fallas del caso; nunca se envía al cliente en examen',
  started_at    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  finished_at   DATETIME(3) NULL,
  duration_ms   INT UNSIGNED NULL,
  score_pct     DECIMAL(5,2) NULL,
  score_json    JSON NULL COMMENT 'puntaje por dimensión de la rúbrica',
  status        ENUM('abierta','enviada','anulada') NOT NULL DEFAULT 'abierta',
  PRIMARY KEY (id),
  UNIQUE KEY uq_diag_session_uuid (session_uuid),
  UNIQUE KEY uq_diag_session_receipt (receipt_code),
  KEY idx_diag_session_user (user_id, started_at),
  KEY idx_diag_session_vehicle (vehicle_id, started_at),
  KEY idx_diag_session_status (status, started_at),
  CONSTRAINT fk_diag_session_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_diag_session_vehicle FOREIGN KEY (vehicle_id) REFERENCES diag_vehicles (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_diag_session_score CHECK (score_pct IS NULL OR (score_pct >= 0 AND score_pct <= 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Sesión de práctica o examen del escáner';

CREATE TABLE IF NOT EXISTS diag_session_actions (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id  BIGINT UNSIGNED NOT NULL,
  t_ms        INT UNSIGNED NOT NULL DEFAULT 0,
  action      VARCHAR(40) NOT NULL COMMENT 'connect, scan, readDtc, clearDtc, pidSelect, activeTest, answer, focusLost',
  payload     JSON NULL,
  is_valid    TINYINT(1) NOT NULL DEFAULT 1 COMMENT '0 = acción penalizada (p. ej. borrar sin leer)',
  created_at  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_diag_action_session (session_id, t_ms),
  CONSTRAINT fk_diag_action_session FOREIGN KEY (session_id) REFERENCES diag_sessions (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Línea de tiempo de acciones del alumno';

CREATE TABLE IF NOT EXISTS diag_dtc_events (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id  BIGINT UNSIGNED NOT NULL,
  dtc_code    VARCHAR(16) NOT NULL,
  from_state  ENUM('inactivo','pendiente','confirmado','permanente','historico') NULL,
  to_state    ENUM('inactivo','pendiente','confirmado','permanente','historico') NOT NULL,
  t_ms        INT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_diag_event_session (session_id, t_ms),
  KEY idx_diag_event_code (dtc_code),
  CONSTRAINT fk_diag_event_session FOREIGN KEY (session_id) REFERENCES diag_sessions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_diag_event_dtc FOREIGN KEY (dtc_code) REFERENCES diag_dtc_catalog (code)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Transiciones de estado de cada DTC durante la sesión';

-- -----------------------------------------------------------------------------
-- 6 · Vista de resumen para el panel del profesor
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_diag_escaner_resumen AS
SELECT
  s.id,
  s.session_uuid,
  u.username,
  v.id            AS vehicle_id,
  CONCAT(v.brand, ' ', v.model, ' ', v.model_year) AS vehiculo,
  s.mode,
  s.seed,
  s.receipt_code,
  s.score_pct,
  s.duration_ms,
  s.status,
  s.started_at,
  s.finished_at,
  (SELECT COUNT(*) FROM diag_dtc_events e
     WHERE e.session_id = s.id AND e.to_state IN ('confirmado','permanente')) AS dtc_confirmados,
  (SELECT COUNT(*) FROM diag_session_actions a WHERE a.session_id = s.id)     AS acciones,
  (SELECT COUNT(*) FROM diag_session_actions a
     WHERE a.session_id = s.id AND a.is_valid = 0)                            AS acciones_invalidas
FROM diag_sessions s
LEFT JOIN users u        ON u.id = s.user_id
JOIN      diag_vehicles v ON v.id = s.vehicle_id;

-- -----------------------------------------------------------------------------
-- 7 · Interruptor operativo (arranca apagado; se enciende tras verificar)
-- -----------------------------------------------------------------------------
INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json)
VALUES ('escaner_obd', 'Módulo Escáner de diagnóstico OBD-II/UDS', 0,
        '{"alcance":"todos","activacion":"manual-tras-verificacion"}')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- -----------------------------------------------------------------------------
-- 8 · Registro de la migración
--     El checksum real lo calcula el operador: sha256sum "BDD Design/11_escaner_obd.sql"
-- -----------------------------------------------------------------------------
INSERT INTO schema_migrations_log
  (migration_version, script_filename, checksum_sha256, backup_file_reference, executed_by, status)
VALUES
  ('11.0.0', '11_escaner_obd.sql', 'PENDIENTE_DE_CALCULAR',
   'mariadb-dump previo obligatorio (ver README_ESCANER_SERVIDOR.md)', 'antigravity', 'applied')
ON DUPLICATE KEY UPDATE script_filename = VALUES(script_filename);

-- -----------------------------------------------------------------------------
-- 9 · Verificación rápida (debe devolver 1 fila y los conteos esperados)
-- -----------------------------------------------------------------------------
SELECT 'sim_catalog'   AS objeto, COUNT(*) AS filas FROM sim_catalog WHERE sim_code = 'escaner_obd'
UNION ALL SELECT 'diag_dtc_catalog', COUNT(*) FROM diag_dtc_catalog
UNION ALL SELECT 'diag_vehicles',    COUNT(*) FROM diag_vehicles
UNION ALL SELECT 'diag_pid_catalog', COUNT(*) FROM diag_pid_catalog
UNION ALL SELECT 'diag_sessions',    COUNT(*) FROM diag_sessions
UNION ALL SELECT 'vw_diag_escaner_resumen', COUNT(*) FROM vw_diag_escaner_resumen;
