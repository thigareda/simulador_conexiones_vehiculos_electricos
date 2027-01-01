-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; -- FS-052: evita doble codificación UTF-8
-- ============================================================================
-- Migración 09 · Módulo Profesor Multi-Universidad, Invitaciones QR y Grupos
--
-- CARÁCTER: 100 % aditiva y compatible hacia atrás sobre MariaDB 12.3.4.
-- Aprovecha institutions, campuses, academic_programs, academic_terms,
-- course_groups, enrollments, user_roles, user_sensitive_data y audit_logs.
-- ============================================================================

-- 1 · Ampliación de course_groups para auto-inscripción por QR/enlace ---------
ALTER TABLE course_groups
  ADD COLUMN IF NOT EXISTS allow_self_enroll TINYINT(1) NOT NULL DEFAULT 1
    COMMENT '1 = permite inscripción vía QR o enlace de invitación' AFTER group_status,
  ADD COLUMN IF NOT EXISTS default_invite_expires_days SMALLINT UNSIGNED NOT NULL DEFAULT 30
    COMMENT 'Vigencia por defecto en días para nuevos enlaces de invitación' AFTER allow_self_enroll;

-- 2 · Relación N:M de profesores por grupo (titular, cotitular, evaluador) -----
CREATE TABLE IF NOT EXISTS course_group_teachers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_id BIGINT UNSIGNED NOT NULL,
  teacher_user_id BIGINT UNSIGNED NOT NULL,
  assignment_role ENUM('titular', 'cotitular', 'evaluador_invitado') NOT NULL DEFAULT 'cotitular',
  assigned_by_user_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_cgt_group_teacher (group_id, teacher_user_id),
  KEY idx_cgt_teacher_active (teacher_user_id, is_active),
  CONSTRAINT fk_cgt_group FOREIGN KEY (group_id) REFERENCES course_groups (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cgt_teacher FOREIGN KEY (teacher_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cgt_assigned_by FOREIGN KEY (assigned_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Asignación multi-docente a grupos escolares';

-- Backfill idempotente del profesor titular existente en course_groups
INSERT IGNORE INTO course_group_teachers (group_id, teacher_user_id, assignment_role, assigned_by_user_id, is_active)
SELECT cg.id, cg.evaluator_teacher_id, 'titular', cg.evaluator_teacher_id, 1
FROM course_groups cg
WHERE cg.deleted_at IS NULL;

-- 3 · Enlaces compartibles y QR de invitación por clase -----------------------
CREATE TABLE IF NOT EXISTS group_invite_links (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_id BIGINT UNSIGNED NOT NULL,
  created_by_teacher_id BIGINT UNSIGNED NOT NULL,
  token CHAR(36) NOT NULL COMMENT 'Token criptográfico para /unirse.html?invite=<token> y QR',
  join_code VARCHAR(16) NOT NULL COMMENT 'Código corto legible para dictar en salón',
  label VARCHAR(120) NULL,
  expires_at DATETIME(3) NULL,
  max_uses SMALLINT UNSIGNED NULL,
  uses_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  revoked_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_gil_token (token),
  UNIQUE KEY uq_gil_join_code (join_code),
  KEY idx_gil_group_active (group_id, is_active),
  CONSTRAINT fk_gil_group FOREIGN KEY (group_id) REFERENCES course_groups (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_gil_teacher FOREIGN KEY (created_by_teacher_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Invitaciones por QR o enlace para auto-inscripción de alumnos';

-- 4 · Auditoría de canje de invitaciones QR/enlace ----------------------------
CREATE TABLE IF NOT EXISTS group_invite_redemptions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invite_id BIGINT UNSIGNED NOT NULL,
  student_user_id BIGINT UNSIGNED NOT NULL,
  enrollment_id BIGINT UNSIGNED NULL,
  was_new_account TINYINT(1) NOT NULL DEFAULT 1,
  redeemed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ip_hash CHAR(64) NULL,
  PRIMARY KEY (id),
  KEY idx_gir_invite (invite_id, redeemed_at),
  KEY idx_gir_student (student_user_id),
  CONSTRAINT fk_gir_invite FOREIGN KEY (invite_id) REFERENCES group_invite_links (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_gir_student FOREIGN KEY (student_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_gir_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Bitácora de registros e inscripciones vía QR o enlace';

-- 5 · Vistas operativas para el panel del profesor ----------------------------
CREATE OR REPLACE VIEW vw_teacher_group_roster AS
SELECT
  cg.id AS group_id,
  cg.group_code,
  cg.name AS group_name,
  cg.evaluator_teacher_id AS titular_teacher_id,
  inst.id AS institution_id,
  inst.name AS institution_name,
  camp.name AS campus_name,
  e.id AS enrollment_id,
  e.student_user_id,
  u.username,
  u.email,
  up.display_name AS full_name,
  up.student_enrollment_code AS matricula,
  e.academic_status,
  e.progress_pct,
  e.enrolled_at,
  CASE WHEN EXISTS (
    SELECT 1 FROM group_invite_redemptions gir WHERE gir.enrollment_id = e.id
  ) THEN 'qr_enlace' ELSE 'manual' END AS origen_alta,
  (SELECT COUNT(*) FROM eval_attempts ea WHERE ea.student_user_id = u.id) AS total_intentos,
  (SELECT MAX(ea.auto_score_pct) FROM eval_attempts ea WHERE ea.student_user_id = u.id AND ea.status IN ('submitted','timed_out')) AS mejor_puntaje_pct,
  (SELECT SUM(ea.infractions_count) FROM eval_attempts ea WHERE ea.student_user_id = u.id) AS infracciones_acumuladas,
  (SELECT COUNT(*) FROM simulation_runs sr WHERE sr.user_id = u.id AND sr.completion_status = 'completed') AS sims_completadas
FROM enrollments e
JOIN course_groups cg ON cg.id = e.group_id
JOIN campuses camp ON camp.id = cg.campus_id
JOIN institutions inst ON inst.id = camp.institution_id
JOIN users u ON u.id = e.student_user_id
LEFT JOIN user_profiles up ON up.user_id = u.id
WHERE e.deleted_at IS NULL AND cg.deleted_at IS NULL;

CREATE OR REPLACE VIEW vw_teacher_eval_summary AS
SELECT
  cg.id AS group_id,
  cg.group_code,
  ee.id AS exam_id,
  ee.exam_code,
  ee.title AS exam_title,
  ee.exam_mode,
  COALESCE(ea.bank_version, '1.0') AS bank_version,
  COALESCE(eaa.question_type, eaa.item_kind) AS tipo_reactivo,
  COUNT(DISTINCT ea.id) AS intentos_totales,
  COUNT(eaa.id) AS respuestas_totales,
  ROUND(AVG(COALESCE(eaa.score_partial, eaa.is_correct)) * 100, 2) AS promedio_acierto_pct
FROM course_groups cg
LEFT JOIN eval_exams ee ON ee.group_id = cg.id OR ee.group_id IS NULL
LEFT JOIN eval_attempts ea ON ea.exam_id = ee.id AND ea.enrollment_id IN (
  SELECT e.id FROM enrollments e WHERE e.group_id = cg.id AND e.deleted_at IS NULL
)
LEFT JOIN eval_attempt_answers eaa ON eaa.attempt_id = ea.id
WHERE cg.deleted_at IS NULL
GROUP BY cg.id, cg.group_code, ee.id, ee.exam_code, ee.title, ee.exam_mode, COALESCE(ea.bank_version, '1.0'), COALESCE(eaa.question_type, eaa.item_kind);

-- 6 · Registro de migración ---------------------------------------------------
INSERT INTO schema_migrations_log (migration_version, script_filename, checksum_sha256, executed_by, status)
VALUES ('09_modulo_profesor', '09_migracion_modulo_profesor.sql', REPEAT('0', 64), CURRENT_USER(), 'applied')
ON DUPLICATE KEY UPDATE status = VALUES(status), applied_at = UTC_TIMESTAMP(3);
