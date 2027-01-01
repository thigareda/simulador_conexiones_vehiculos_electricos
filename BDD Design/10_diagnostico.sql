-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; -- FS-052: evita doble codificación UTF-8
-- 10_diagnostico.sql · Sistema experto de fallas (AMEF)
CREATE TABLE IF NOT EXISTS diag_systems (
  id            SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(40) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_system (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_components (
  id            SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  system_id     SMALLINT UNSIGNED NOT NULL,
  code          VARCHAR(40) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  function_text VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_comp (code),
  KEY idx_diag_comp_sys (system_id),
  CONSTRAINT fk_diag_comp_sys FOREIGN KEY (system_id) REFERENCES diag_systems (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_symptoms (
  id            SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(48) NOT NULL,
  name          VARCHAR(160) NOT NULL,
  observable    VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_sym (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_faults (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  component_id    SMALLINT UNSIGNED NOT NULL,
  code            VARCHAR(16) NOT NULL,
  mode_text       VARCHAR(200) NOT NULL,
  effect_text     VARCHAR(500) NULL,
  behavior_text   VARCHAR(900) NULL COMMENT 'cómo se comporta el sistema con esta falla',
  severity_oper   ENUM('inmoviliza','degrada','solo-aviso') NOT NULL DEFAULT 'degrada',
  prevention      VARCHAR(400) NULL,
  time_min        SMALLINT UNSIGNED NULL,
  cost            ENUM('bajo','medio','alto') NULL,
  dtc_code        VARCHAR(32) NULL,
  source          VARCHAR(32) NOT NULL,
  confidence      ENUM('A','B','C') NOT NULL DEFAULT 'B',
  amef_s          TINYINT UNSIGNED NOT NULL,
  amef_o          TINYINT UNSIGNED NOT NULL,
  amef_d          TINYINT UNSIGNED NOT NULL,
  rpn             INT AS (amef_s * amef_o * amef_d) STORED,
  ap              ENUM('H','M','L') NOT NULL,
  porque_s        VARCHAR(300) NOT NULL,
  porque_o        VARCHAR(300) NOT NULL,
  porque_d        VARCHAR(300) NOT NULL,
  recommended     VARCHAR(300) NOT NULL,
  occurrence_assumed TINYINT(1) NOT NULL DEFAULT 1,
  image_path      VARCHAR(255) NULL,
  image_alt       VARCHAR(200) NULL,
  status          ENUM('activa','inactiva') NOT NULL DEFAULT 'activa',
  created_by      BIGINT UNSIGNED NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME NULL,
  deleted_by      BIGINT UNSIGNED NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_diag_fault_code (code),
  KEY idx_diag_fault_comp (component_id),
  KEY idx_diag_fault_rpn (rpn),
  KEY idx_diag_fault_ap (ap),
  KEY idx_diag_fault_status (status, deleted_at),
  CONSTRAINT fk_diag_fault_comp FOREIGN KEY (component_id) REFERENCES diag_components (id),
  CONSTRAINT chk_diag_s CHECK (amef_s BETWEEN 1 AND 10),
  CONSTRAINT chk_diag_o CHECK (amef_o BETWEEN 1 AND 10),
  CONSTRAINT chk_diag_d CHECK (amef_d BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_fault_symptoms (
  fault_id      INT UNSIGNED NOT NULL,
  symptom_id    SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (fault_id, symptom_id),
  CONSTRAINT fk_dfs_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE,
  CONSTRAINT fk_dfs_sym FOREIGN KEY (symptom_id) REFERENCES diag_symptoms (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_causes (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  orden         TINYINT UNSIGNED NOT NULL DEFAULT 1,
  text_text     VARCHAR(255) NOT NULL,
  why_text      VARCHAR(255) NOT NULL,
  frequency     ENUM('alta','media','baja') NULL,
  PRIMARY KEY (id), KEY idx_diag_cause_fault (fault_id),
  CONSTRAINT fk_diag_cause_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_tests (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  test_text     VARCHAR(255) NOT NULL,
  tool_text     VARCHAR(160) NULL,
  point_text    VARCHAR(160) NULL,
  expected_text VARCHAR(160) NULL,
  threshold     VARCHAR(160) NULL,
  PRIMARY KEY (id), KEY idx_diag_test_fault (fault_id),
  CONSTRAINT fk_diag_test_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_actions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  step_no       TINYINT UNSIGNED NOT NULL,
  step_text     VARCHAR(255) NOT NULL,
  part_text     VARCHAR(120) NULL,
  verify_text   VARCHAR(200) NULL,
  PRIMARY KEY (id), KEY idx_diag_action_fault (fault_id),
  CONSTRAINT fk_diag_action_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_rules (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(16) NOT NULL,
  symptom_id    SMALLINT UNSIGNED NULL,
  context_json  JSON NULL,
  test_json     JSON NULL,
  fault_id      INT UNSIGNED NOT NULL,
  probability   ENUM('alta','media','baja') NOT NULL,
  descarts_json JSON NULL,
  source        VARCHAR(32) NULL,
  confidence    ENUM('A','B','C') NOT NULL DEFAULT 'B',
  PRIMARY KEY (id), UNIQUE KEY uq_diag_rule (code),
  KEY idx_diag_rule_fault (fault_id),
  CONSTRAINT fk_diag_rule_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_trees (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  system_id SMALLINT UNSIGNED NOT NULL,
  code VARCHAR(24) NOT NULL,
  name VARCHAR(120) NOT NULL,
  root_code VARCHAR(24) NOT NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_tree (code), KEY idx_diag_tree_sys (system_id),
  CONSTRAINT fk_diag_tree_sys FOREIGN KEY (system_id) REFERENCES diag_systems (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_tree_nodes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tree_id INT UNSIGNED NOT NULL,
  code VARCHAR(24) NOT NULL,
  kind ENUM('pregunta','hallazgo') NOT NULL,
  text_text VARCHAR(255) NOT NULL,
  next_json JSON NULL,
  fault_id INT UNSIGNED NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_node (tree_id, code),
  KEY idx_diag_node_fault (fault_id),
  CONSTRAINT fk_diag_node_tree FOREIGN KEY (tree_id) REFERENCES diag_trees (id) ON DELETE CASCADE,
  CONSTRAINT fk_diag_node_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_media (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  path          VARCHAR(255) NOT NULL,
  alt_text      VARCHAR(200) NULL,
  kind          ENUM('foto','diagrama','captura') NOT NULL DEFAULT 'foto',
  source_ref    VARCHAR(32) NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_diag_media_fault (fault_id),
  CONSTRAINT fk_diag_media_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW vw_diag_faults AS
SELECT f.id, f.code, s.code AS sistema, c.code AS componente, c.name AS componente_nombre,
       f.mode_text, f.effect_text, f.behavior_text, f.severity_oper, f.dtc_code,
       f.amef_s, f.amef_o, f.amef_d, f.rpn, f.ap, f.image_path, f.image_alt,
       f.status, f.deleted_at, f.updated_at
FROM diag_faults f
JOIN diag_components c ON c.id = f.component_id
JOIN diag_systems s ON s.id = c.system_id
WHERE f.deleted_at IS NULL;

CREATE OR REPLACE VIEW vw_diag_amef AS
SELECT s.name AS sistema, ap, COUNT(*) AS fallas, ROUND(AVG(rpn),1) AS rpn_medio,
       MIN(rpn) AS rpn_min, MAX(rpn) AS rpn_max
FROM diag_faults f JOIN diag_components c ON c.id=f.component_id
JOIN diag_systems s ON s.id=c.system_id
WHERE f.deleted_at IS NULL
GROUP BY s.name, ap ORDER BY s.name, ap;
