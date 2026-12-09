-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- PROYECTO: Plataforma Educativa Unificada Didaktikos & Simulador Electromovilidad
-- ARCHIVO:  02_ddl_schema_didaktikos_mariadb.sql
-- MOTOR:    MariaDB 10.11 LTS / 11.x / 12.x (InnoDB, utf8mb4_unicode_ci)
-- BASE:     simulador
-- AUTOR:    Copyright (C) 2026 Tomás Emmanuel Higareda Pliego
-- AVISO:    Obra didáctica original sujeta a GNU GPL v3 y Aviso Contractual de
--           Uso Educativo Exclusivo (HEUL v1.0). Prohibido su uso comercial.
-- =============================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET time_zone = '+00:00';
SET sql_mode = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION';

CREATE DATABASE IF NOT EXISTS simulador
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE simulador;

-- -----------------------------------------------------------------------------
-- NOTA DE SEGURIDAD OPERATIVA (SEPARACIÓN DE PRIVILEGIOS):
-- El despliegue de esquema (DDL) lo ejecuta el usuario administrador de BD.
-- La capa de aplicación web/API debe conectarse con un usuario de mínimos
-- privilegios (ej. `simulador_app`) aprovisionado fuera del repositorio con
-- variables de entorno (.env):
--   CREATE USER IF NOT EXISTS 'simulador_app'@'127.0.0.1' IDENTIFIED BY '<APP_DB_PASSWORD_FROM_ENV>';
--   GRANT SELECT, INSERT, UPDATE, DELETE ON simulador.* TO 'simulador_app'@'127.0.0.1';
-- -----------------------------------------------------------------------------

SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- MÓDULO 1: IDENTIDAD, AUTENTICACIÓN, PERFILES Y RBAC GRANULAR (12 tablas base)
-- =============================================================================

-- 1.1 Usuarios base del ecosistema (reemplaza validación cliente de session.js)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id CHAR(36) NOT NULL DEFAULT (UUID()),
  username VARCHAR(64) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NULL COMMENT 'Hash Argon2id o bcrypt; NULL si solo usa OAuth externo o invitado efímero',
  password_algo ENUM('argon2id', 'bcrypt', 'external_only', 'guest_none') NOT NULL DEFAULT 'argon2id',
  primary_role_hint ENUM('admin_global', 'admin_institucional', 'mantenimiento', 'usuario_mayor', 'profesor_evaluador', 'alumno', 'tutor', 'invitado') NOT NULL DEFAULT 'alumno',
  account_status ENUM('active', 'pending_verification', 'suspended', 'archived') NOT NULL DEFAULT 'active',
  email_verified_at DATETIME(3) NULL,
  last_login_at DATETIME(3) NULL,
  failed_login_attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL COMMENT 'Borrado lógico para preservar trazabilidad académica y contable',
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_public_id (public_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_status_role (account_status, primary_role_hint, deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Cuentas maestras de usuarios multi-rol del ecosistema Didaktikos + Simulador';

-- 1.2 Perfil extendido público/académico
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id BIGINT UNSIGNED NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  first_name VARCHAR(120) NOT NULL,
  last_name VARCHAR(120) NOT NULL,
  second_last_name VARCHAR(120) NULL,
  avatar_url VARCHAR(255) NOT NULL DEFAULT 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png',
  student_enrollment_code VARCHAR(40) NULL COMMENT 'Matrícula o número de control escolar (ej. TecNM 22090001)',
  academic_title VARCHAR(120) NULL COMMENT 'Grado académico o título para profesores y usuarios mayores',
  bio TEXT NULL,
  country_code CHAR(2) NOT NULL DEFAULT 'MX',
  timezone_name VARCHAR(64) NOT NULL DEFAULT 'America/Mexico_City',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_user_profiles_enrollment (student_enrollment_code),
  CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Perfil público y académico extendido de alumnos, docentes, tutores y aportadores';

-- 1.3 Datos sensibles segregados (CURP, RFC, celular verificado para profesores/facturación)
CREATE TABLE IF NOT EXISTS user_sensitive_data (
  user_id BIGINT UNSIGNED NOT NULL,
  curp VARCHAR(18) NULL COMMENT 'CURP oficial de 18 caracteres para validación docente/escolar en México',
  rfc VARCHAR(13) NULL COMMENT 'RFC de 12 o 13 caracteres para profesores evaluadores y facturación CFDI',
  mobile_phone VARCHAR(25) NULL,
  emergency_contact_phone VARCHAR(25) NULL,
  tax_regime_code VARCHAR(10) NULL COMMENT 'Clave de régimen fiscal SAT (ej. 605, 612, 626)',
  postal_code VARCHAR(10) NULL,
  institutional_verified TINYINT(1) NOT NULL DEFAULT 0,
  verified_by_user_id BIGINT UNSIGNED NULL,
  verified_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_user_sensitive_curp (curp),
  UNIQUE KEY uq_user_sensitive_rfc (rfc),
  KEY idx_user_sensitive_verified (institutional_verified),
  CONSTRAINT fk_user_sensitive_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_user_sensitive_verifier FOREIGN KEY (verified_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_user_sensitive_curp_len CHECK (curp IS NULL OR CHAR_LENGTH(curp) = 18),
  CONSTRAINT chk_user_sensitive_rfc_len CHECK (rfc IS NULL OR CHAR_LENGTH(rfc) BETWEEN 12 AND 13)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Datos personales sensibles segregados por seguridad y privacidad (CURP, RFC, teléfono)';

-- 1.4 Preferencias de UI y experiencia Didaktikos (temas, modo oscuro, idioma es/en/zh, sonido)
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id BIGINT UNSIGNED NOT NULL,
  lang_code ENUM('es', 'en', 'zh') NOT NULL DEFAULT 'es' COMMENT 'Sincronizado con SUPPORTED_LANGS y simulador_lang',
  theme_code ENUM('sky', 'golden', 'coral', 'aquamarine', 'purple') NOT NULL DEFAULT 'sky' COMMENT '5 temas oficiales de didaktikos-tokens.css',
  dark_mode TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = data-mode=dark espacial (#1A132B), 0 = claro',
  sound_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Sintetizador Web Audio API (web/js/audio.js)',
  notifications_enabled TINYINT(1) NOT NULL DEFAULT 1,
  high_contrast_mode TINYINT(1) NOT NULL DEFAULT 0,
  telemetry_hud_hz TINYINT UNSIGNED NOT NULL DEFAULT 10,
  extra_ui_settings_json LONGTEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  CONSTRAINT fk_user_preferences_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_user_preferences_json CHECK (extra_ui_settings_json IS NULL OR JSON_VALID(extra_ui_settings_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Preferencias visuales, de audio e idioma del usuario en Didaktikos y Simulador';

-- 1.5 Catálogo de roles RBAC
CREATE TABLE IF NOT EXISTS roles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL,
  name_es VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  name_zh VARCHAR(100) NOT NULL,
  scope_type ENUM('global', 'institutional', 'hybrid') NOT NULL DEFAULT 'hybrid',
  priority_level SMALLINT UNSIGNED NOT NULL DEFAULT 10,
  is_system_role TINYINT(1) NOT NULL DEFAULT 1,
  description TEXT NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo oficial de roles del modelo multi-rol RBAC';

-- 1.6 Catálogo granular de permisos
CREATE TABLE IF NOT EXISTS permissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(80) NOT NULL,
  module_group ENUM('auth_rbac', 'universities', 'cms_wiki', 'evaluations_grades', 'simulators_telemetry', 'gamification', 'billing_licenses', 'maintenance_ops') NOT NULL,
  name_es VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_permissions_code (code),
  KEY idx_permissions_module (module_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Permisos atómicos por módulo funcional';

-- 1.7 Asignación de permisos a roles
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id BIGINT UNSIGNED NOT NULL,
  permission_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (role_id, permission_id),
  KEY idx_role_permissions_perm (permission_id),
  CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_role_permissions_perm FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Matriz N:M de permisos por rol';

-- 1.8 Identidades OAuth externas (Google Identity Services sub de login.html)
CREATE TABLE IF NOT EXISTS user_oauth_identities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  provider ENUM('google', 'microsoft', 'github', 'tecnm_sso') NOT NULL DEFAULT 'google',
  provider_subject_id VARCHAR(190) NOT NULL COMMENT 'Claim sub verificada en servidor del JWT de Google',
  provider_email VARCHAR(190) NULL,
  avatar_picture_url VARCHAR(255) NULL,
  raw_profile_json LONGTEXT NULL,
  last_authenticated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_oauth_provider_sub (provider, provider_subject_id),
  KEY idx_oauth_user (user_id),
  CONSTRAINT fk_oauth_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_oauth_raw_profile_json CHECK (raw_profile_json IS NULL OR JSON_VALID(raw_profile_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Vínculo de cuentas locales con proveedores externos OAuth2/OIDC';

-- 1.9 Sesiones activas y revocables en servidor (sustituye localStorage didaktikos.session)
CREATE TABLE IF NOT EXISTS user_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_token_id CHAR(36) NOT NULL DEFAULT (UUID()),
  user_id BIGINT UNSIGNED NOT NULL,
  token_sha256 CHAR(64) NOT NULL COMMENT 'SHA-256 del token de cookie HttpOnly',
  auth_method ENUM('local_password', 'google_oauth', 'demo_token', 'sso') NOT NULL DEFAULT 'local_password',
  ip_address VARCHAR(45) NOT NULL,
  user_agent VARCHAR(255) NULL,
  next_redirect_path VARCHAR(255) NULL COMMENT 'Ruta interna saneada por safeNext()',
  issued_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expires_at DATETIME(3) NOT NULL,
  last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  revoked_at DATETIME(3) NULL,
  revoked_reason VARCHAR(100) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_sessions_uuid (session_token_id),
  UNIQUE KEY uq_user_sessions_hash (token_sha256),
  KEY idx_user_sessions_active (user_id, revoked_at, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Sesiones autenticadas en servidor con soporte de revocación inmediata';

ALTER TABLE user_sessions
  ADD CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE;

-- 1.10 Bitácora de accesos e intentos de login
CREATE TABLE IF NOT EXISTS auth_access_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NULL,
  attempted_username VARCHAR(190) NOT NULL,
  event_type ENUM('login_success', 'login_failed', 'logout', 'oauth_login', 'session_expired', 'gate_redirect', 'account_locked') NOT NULL,
  auth_provider VARCHAR(40) NOT NULL DEFAULT 'local',
  requested_path VARCHAR(255) NULL COMMENT 'Ruta protegida solicitada (hub.html, web/index.html, eval/index.html, etc.)',
  ip_address VARCHAR(45) NOT NULL,
  user_agent VARCHAR(255) NULL,
  failure_code VARCHAR(60) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_auth_logs_user_time (user_id, created_at),
  KEY idx_auth_logs_event_time (event_type, created_at),
  CONSTRAINT fk_auth_logs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Bitácora de auditoría de autenticación y puertas de acceso';

-- 1.11 Notificaciones del sistema y gamificación
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  notification_type ENUM('system', 'exam_release', 'grade_posted', 'achievement_unlocked', 'challenge_invite', 'maintenance_alert', 'license_seat') NOT NULL,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  action_url VARCHAR(255) NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  read_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_notifications_user_unread (user_id, is_read, created_at),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Bandeja de notificaciones para alumnos, profesores, tutores y administradores';

-- 1.12 Mensajería directa / Chat educativo Didaktikos (Alumno <-> Profesor <-> Tutor)
CREATE TABLE IF NOT EXISTS direct_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sender_user_id BIGINT UNSIGNED NOT NULL,
  recipient_user_id BIGINT UNSIGNED NOT NULL,
  subject VARCHAR(160) NULL,
  body TEXT NOT NULL,
  attachment_meta_json LONGTEXT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  read_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY idx_direct_messages_inbox (recipient_user_id, is_read, created_at),
  KEY idx_direct_messages_sent (sender_user_id, created_at),
  CONSTRAINT fk_dm_sender FOREIGN KEY (sender_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_dm_recipient FOREIGN KEY (recipient_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_dm_attachment_json CHECK (attachment_meta_json IS NULL OR JSON_VALID(attachment_meta_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Mensajería interna y seguimiento académico entre docentes, alumnos y tutores';


-- =============================================================================
-- MÓDULO 2: UNIVERSIDADES, ORGANIZACIÓN ACADÉMICA Y GRUPOS (8 tablas + user_roles)
-- =============================================================================

-- 2.1 Instituciones / Universidades (ej. TecNM - ITZ, ITP, UTS)
CREATE TABLE IF NOT EXISTS institutions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id CHAR(36) NOT NULL DEFAULT (UUID()),
  code VARCHAR(30) NOT NULL COMMENT 'Sigla oficial (ej. ITZ, ITP, UTS)',
  name VARCHAR(190) NOT NULL,
  network_name VARCHAR(100) NULL COMMENT 'Sistema o red (ej. Tecnológico Nacional de México - TecNM)',
  institution_type ENUM('public_university', 'private_university', 'research_center', 'vocational_college', 'platform_owner') NOT NULL DEFAULT 'public_university',
  country_code CHAR(2) NOT NULL DEFAULT 'MX',
  tax_id_rfc VARCHAR(20) NULL,
  website_url VARCHAR(255) NULL,
  official_reference_doc VARCHAR(120) NULL COMMENT 'Ej. Oficio M00.3/1166/2026 [F5·p1]',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_institutions_public_id (public_id),
  UNIQUE KEY uq_institutions_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Universidades e instituciones educativas participantes';

-- 1.13 Asignación multi-rol a usuarios con alcance global o por universidad
CREATE TABLE IF NOT EXISTS user_roles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  role_id BIGINT UNSIGNED NOT NULL,
  institution_id BIGINT UNSIGNED NULL COMMENT 'NULL = alcance global; ID = alcance acotado a esa universidad',
  granted_by_user_id BIGINT UNSIGNED NULL,
  assignment_note VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  granted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expires_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_role_scope (user_id, role_id, institution_id),
  KEY idx_user_roles_institution (institution_id, role_id, is_active),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_user_roles_inst FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_user_roles_granter FOREIGN KEY (granted_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Asignación de múltiples roles por usuario (global o institucional)';

-- 2.2 Campus o planteles por institución
CREATE TABLE IF NOT EXISTS campuses (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  institution_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(40) NOT NULL,
  name VARCHAR(160) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state_region VARCHAR(100) NOT NULL,
  country_code CHAR(2) NOT NULL DEFAULT 'MX',
  address_line VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_campuses_code (code),
  KEY idx_campuses_institution (institution_id),
  CONSTRAINT fk_campuses_institution FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Planteles o sedes físicas de cada institución universitaria';

-- 2.3 Carreras y programas educativos (§10.1 Conocimiento_acumulado.md)
CREATE TABLE IF NOT EXISTS academic_programs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  institution_id BIGINT UNSIGNED NOT NULL,
  plan_code VARCHAR(40) NOT NULL COMMENT 'Ej. IIND-2010-227, ISIC-2010-224, IEME-2010-210',
  name VARCHAR(180) NOT NULL,
  degree_level ENUM('bachelor_engineering', 'specialty_module', 'continuing_education', 'master') NOT NULL DEFAULT 'bachelor_engineering',
  specialty_code VARCHAR(60) NULL COMMENT 'Ej. IINE-MA-2023-01, ISIE-DAM-2016-01, AUC/AUD-2022, ISIE-SEM-2026-02',
  specialty_name VARCHAR(180) NULL,
  total_subjects SMALLINT UNSIGNED NOT NULL DEFAULT 46,
  specialty_credits SMALLINT UNSIGNED NOT NULL DEFAULT 26,
  citation_anchor VARCHAR(80) NULL COMMENT 'Ej. [F7·p118], [G11], [G13]',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_programs_inst_plan_spec (institution_id, plan_code, specialty_code),
  KEY idx_programs_plan_code (plan_code),
  CONSTRAINT fk_programs_institution FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carreras, planes de estudio y especialidades (§10 Conocimiento acumulado)';

-- 2.4 Retículas y asignaturas (incluyendo módulo NEV transversal §10.4 y propuesta ISIC §10.5)
CREATE TABLE IF NOT EXISTS curricula_subjects (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  program_id BIGINT UNSIGNED NOT NULL,
  subject_code VARCHAR(30) NOT NULL COMMENT 'Ej. SEMF-2601..SEMN-2605, NEV-801..NEV-905',
  name VARCHAR(180) NOT NULL,
  semester_number TINYINT UNSIGNED NOT NULL,
  theory_hours TINYINT UNSIGNED NOT NULL DEFAULT 3,
  lab_hours TINYINT UNSIGNED NOT NULL DEFAULT 2,
  credits TINYINT UNSIGNED NOT NULL DEFAULT 5,
  is_nev_transversal TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = pertenece al módulo transversal de Electromovilidad (26 créditos)',
  nev_capacity_covered VARCHAR(120) NULL COMMENT 'Capacidad de la matriz §10.2 cubierta por la asignatura',
  citation_anchor VARCHAR(80) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_curricula_prog_subj (program_id, subject_code),
  KEY idx_curricula_nev (is_nev_transversal, semester_number),
  CONSTRAINT fk_curricula_program FOREIGN KEY (program_id) REFERENCES academic_programs (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Asignaturas de retícula y módulos de especialidad NEV';

-- 2.5 Periodos escolares / Ciclos académicos
CREATE TABLE IF NOT EXISTS academic_terms (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  institution_id BIGINT UNSIGNED NOT NULL,
  term_code VARCHAR(30) NOT NULL COMMENT 'Ej. 2026-2, SEM-ITP-2026',
  name VARCHAR(120) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_terms_inst_code (institution_id, term_code),
  CONSTRAINT fk_terms_institution FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_terms_dates CHECK (end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Periodos escolares semestrales o de seminario intensivo';


-- =============================================================================
-- MÓDULO 3: CURSOS VERSIONABLES (CMS EDUCATIVO CORREGIDO Y AUMENTADO) Y WIKI
-- =============================================================================

-- 3.1 Registro maestro de fuentes del corpus (F1..F50 de §1.3 Conocimiento_acumulado.md)
CREATE TABLE IF NOT EXISTS citation_sources (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  source_code VARCHAR(15) NOT NULL COMMENT 'F1 a F50',
  title VARCHAR(255) NOT NULL,
  source_layer ENUM('fuente', 'analisis', 'didactica') NOT NULL DEFAULT 'fuente' COMMENT 'Tres capas de §1.2',
  author_or_origin VARCHAR(160) NOT NULL DEFAULT 'Dr. Liu Xinlei / UTS / Proyecto ITZ',
  volume_info VARCHAR(80) NOT NULL COMMENT 'Ej. 41 diapositivas, 69 diapositivas + PDF',
  usage_scope VARCHAR(255) NOT NULL,
  default_confidence ENUM('A', 'B', 'C') NOT NULL DEFAULT 'A',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_citation_sources_code (source_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de fuentes verificables F1..F50 para trazabilidad de citas [F#·s##]';

-- 3.2 Áreas temáticas curriculares de Didaktikos
CREATE TABLE IF NOT EXISTS subject_areas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(50) NOT NULL COMMENT 'electromovilidad, robotica, arduino, diseno, electronica, programacion',
  name_es VARCHAR(120) NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  name_zh VARCHAR(120) NOT NULL,
  icon_emoji VARCHAR(16) NOT NULL DEFAULT '⚡',
  accent_color_hex CHAR(7) NOT NULL DEFAULT '#02C8A7',
  display_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_subject_areas_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Áreas temáticas de la estructura curricular Didaktikos';

-- 3.3 Catálogo maestro de cursos
CREATE TABLE IF NOT EXISTS courses (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id CHAR(36) NOT NULL DEFAULT (UUID()),
  subject_area_id BIGINT UNSIGNED NOT NULL,
  curricula_subject_id BIGINT UNSIGNED NULL,
  code VARCHAR(60) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  title_es VARCHAR(190) NOT NULL,
  title_en VARCHAR(190) NOT NULL,
  title_zh VARCHAR(190) NOT NULL,
  difficulty_rank_code ENUM('novato', 'principiante', 'intermedio', 'avanzado', 'experto') NOT NULL DEFAULT 'intermedio',
  estimated_hours SMALLINT UNSIGNED NOT NULL DEFAULT 40,
  spdx_license VARCHAR(80) NOT NULL DEFAULT 'GPL-3.0-only AND LicenseRef-HEUL-1.0',
  published_version_id BIGINT UNSIGNED NULL COMMENT 'FK diferida hacia course_versions(id) actualmente publicada',
  created_by_user_id BIGINT UNSIGNED NOT NULL COMMENT 'Autor original o Usuario Mayor creador',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_courses_public_id (public_id),
  UNIQUE KEY uq_courses_code (code),
  UNIQUE KEY uq_courses_slug (slug),
  KEY idx_courses_area (subject_area_id, deleted_at),
  CONSTRAINT fk_courses_area FOREIGN KEY (subject_area_id) REFERENCES subject_areas (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_courses_curricula FOREIGN KEY (curricula_subject_id) REFERENCES curricula_subjects (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_courses_creator FOREIGN KEY (created_by_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Cursos maestros del ecosistema Didaktikos y Electromovilidad';

-- 3.4 Versionado editorial de cursos (corregidos y aumentados por Usuarios Mayores)
CREATE TABLE IF NOT EXISTS course_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id BIGINT UNSIGNED NOT NULL,
  version_number INT UNSIGNED NOT NULL COMMENT 'Secuencia entera 1, 2, 3...',
  version_label VARCHAR(20) NOT NULL COMMENT 'SemVer ej. 1.0.0, 1.1.0, 2.0.0',
  editorial_status ENUM('draft', 'in_review', 'approved', 'published', 'archived') NOT NULL DEFAULT 'draft',
  parent_version_id BIGINT UNSIGNED NULL COMMENT 'Versión base sobre la que se corrigió o aumentó el curso',
  author_user_id BIGINT UNSIGNED NOT NULL COMMENT 'Usuario Mayor / Aportador que elaboró esta revisión',
  reviewer_user_id BIGINT UNSIGNED NULL COMMENT 'Profesor evaluador o administrador que aprobó la publicación',
  summary_es TEXT NOT NULL,
  summary_en TEXT NULL,
  summary_zh TEXT NULL,
  changelog_summary TEXT NOT NULL COMMENT 'Detalle de qué se corrigió, amplió o actualizó en esta versión',
  citation_anchors_json LONGTEXT NULL COMMENT 'Lista JSON de fuentes [F#·s##] incorporadas en la versión',
  i18n_payload_json LONGTEXT NULL,
  submitted_for_review_at DATETIME(3) NULL,
  approved_at DATETIME(3) NULL,
  published_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_course_versions_label (course_id, version_label),
  UNIQUE KEY uq_course_versions_num (course_id, version_number),
  KEY idx_course_versions_status (course_id, editorial_status),
  KEY idx_course_versions_author (author_user_id, editorial_status),
  CONSTRAINT fk_course_versions_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_course_versions_parent FOREIGN KEY (parent_version_id) REFERENCES course_versions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_course_versions_author FOREIGN KEY (author_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_course_versions_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_course_versions_citations_json CHECK (citation_anchors_json IS NULL OR JSON_VALID(citation_anchors_json)),
  CONSTRAINT chk_course_versions_i18n_json CHECK (i18n_payload_json IS NULL OR JSON_VALID(i18n_payload_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Historial de versiones editoriales de cursos (flujo draft -> in_review -> approved -> published)';

ALTER TABLE courses
  ADD CONSTRAINT fk_courses_published_version FOREIGN KEY (published_version_id) REFERENCES course_versions (id) ON DELETE SET NULL ON UPDATE CASCADE;

-- 2.6 Grupos / Cohortes académicas (vincula periodo, campus, curso y profesor evaluador)
CREATE TABLE IF NOT EXISTS course_groups (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  term_id BIGINT UNSIGNED NOT NULL,
  campus_id BIGINT UNSIGNED NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  pinned_course_version_id BIGINT UNSIGNED NULL COMMENT 'Versión del curso congelada para la cohorte',
  evaluator_teacher_id BIGINT UNSIGNED NOT NULL COMMENT 'Profesor evaluador titular del grupo',
  group_code VARCHAR(40) NOT NULL COMMENT 'Ej. ITZ-NEV-2026-A, ITP-SEM-2026-01',
  name VARCHAR(150) NOT NULL,
  schedule_summary VARCHAR(160) NULL,
  max_students SMALLINT UNSIGNED NOT NULL DEFAULT 40,
  group_status ENUM('planned', 'open', 'in_progress', 'grading', 'closed') NOT NULL DEFAULT 'in_progress',
  allow_self_enroll TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = permite inscripción vía QR o enlace de invitación',
  default_invite_expires_days SMALLINT UNSIGNED NOT NULL DEFAULT 30 COMMENT 'Vigencia por defecto en días para nuevos enlaces',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_course_groups_code (term_id, group_code),
  KEY idx_course_groups_teacher (evaluator_teacher_id, group_status),
  KEY idx_course_groups_course (course_id, campus_id),
  CONSTRAINT fk_groups_term FOREIGN KEY (term_id) REFERENCES academic_terms (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_groups_campus FOREIGN KEY (campus_id) REFERENCES campuses (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_groups_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_groups_version FOREIGN KEY (pinned_course_version_id) REFERENCES course_versions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_groups_teacher FOREIGN KEY (evaluator_teacher_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Grupos o cohortes escolares gestionados por un Profesor Evaluador';

-- 2.7 Inscripciones de alumnos a grupos (enrollments)
CREATE TABLE IF NOT EXISTS enrollments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_id BIGINT UNSIGNED NOT NULL,
  student_user_id BIGINT UNSIGNED NOT NULL,
  program_id BIGINT UNSIGNED NULL,
  academic_status ENUM('active', 'completed', 'dropped', 'failed', 'auditing') NOT NULL DEFAULT 'active',
  attempt_number TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1 = curso ordinario, 2 = repetición, 3 = especial',
  progress_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  enrolled_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  completed_at DATETIME(3) NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_enrollments_group_student (group_id, student_user_id),
  KEY idx_enrollments_student_status (student_user_id, academic_status),
  CONSTRAINT fk_enrollments_group FOREIGN KEY (group_id) REFERENCES course_groups (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_enrollments_student FOREIGN KEY (student_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_enrollments_program FOREIGN KEY (program_id) REFERENCES academic_programs (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_enrollments_progress CHECK (progress_pct BETWEEN 0.00 AND 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Inscripciones académicas de alumnos en grupos/cohortes';

-- 2.8 Vínculo Alumno <-> Tutor (modelo Didaktikos de seguimiento)
CREATE TABLE IF NOT EXISTS student_tutor_links (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_user_id BIGINT UNSIGNED NOT NULL,
  tutor_user_id BIGINT UNSIGNED NOT NULL,
  relationship_type ENUM('academic_advisor', 'parent_guardian', 'thesis_director', 'peer_mentor') NOT NULL DEFAULT 'academic_advisor',
  can_view_grades TINYINT(1) NOT NULL DEFAULT 1,
  can_receive_alerts TINYINT(1) NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  linked_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_student_tutor (student_user_id, tutor_user_id),
  KEY idx_tutor_links_tutor (tutor_user_id, is_active),
  CONSTRAINT fk_tutor_links_student FOREIGN KEY (student_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_tutor_links_tutor FOREIGN KEY (tutor_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Relación de seguimiento entre Tutores y uno o varios Alumnos';

-- 3.5 Módulos del curso (los 10 módulos M01..M10 de Electromovilidad y de otros cursos)
CREATE TABLE IF NOT EXISTS course_modules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_version_id BIGINT UNSIGNED NOT NULL,
  module_number TINYINT UNSIGNED NOT NULL COMMENT '1..10 en Electromovilidad',
  module_code VARCHAR(30) NOT NULL COMMENT 'Ej. NEV-M01..NEV-M10',
  title_es VARCHAR(190) NOT NULL,
  title_en VARCHAR(190) NULL,
  title_zh VARCHAR(190) NULL,
  description_es TEXT NOT NULL,
  primary_citation_source_id BIGINT UNSIGNED NULL,
  estimated_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 180,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_course_modules_ver_num (course_version_id, module_number),
  UNIQUE KEY uq_course_modules_ver_code (course_version_id, module_code),
  CONSTRAINT fk_course_modules_version FOREIGN KEY (course_version_id) REFERENCES course_versions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_course_modules_source FOREIGN KEY (primary_citation_source_id) REFERENCES citation_sources (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Módulos temáticos dentro de una versión de curso';

-- 3.6 Lecciones / Temas dentro de un módulo
CREATE TABLE IF NOT EXISTS lessons (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id BIGINT UNSIGNED NOT NULL,
  lesson_order TINYINT UNSIGNED NOT NULL,
  lesson_code VARCHAR(40) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  published_lesson_version_id BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_lessons_mod_order (module_id, lesson_order),
  UNIQUE KEY uq_lessons_code (lesson_code),
  CONSTRAINT fk_lessons_module FOREIGN KEY (module_id) REFERENCES course_modules (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Lecciones o unidades didácticas de un módulo';

-- 3.7 Versiones editoriales de cada lección
CREATE TABLE IF NOT EXISTS lesson_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  lesson_id BIGINT UNSIGNED NOT NULL,
  version_label VARCHAR(20) NOT NULL DEFAULT '1.0.0',
  editorial_status ENUM('draft', 'in_review', 'approved', 'published', 'archived') NOT NULL DEFAULT 'published',
  author_user_id BIGINT UNSIGNED NOT NULL,
  reviewer_user_id BIGINT UNSIGNED NULL,
  title_es VARCHAR(190) NOT NULL,
  title_en VARCHAR(190) NULL,
  title_zh VARCHAR(190) NULL,
  content_markdown_es LONGTEXT NOT NULL,
  content_markdown_en LONGTEXT NULL,
  content_markdown_zh LONGTEXT NULL,
  deck_pattern_meta_json LONGTEXT NULL COMMENT 'Metadatos del patrón didáctico §17 (láminas, bloques, piso tipográfico)',
  citation_anchor VARCHAR(120) NOT NULL COMMENT 'Ej. [F30·s01]..[F30·s50]',
  confidence_level ENUM('A', 'B', 'C') NOT NULL DEFAULT 'A',
  changelog_note TEXT NULL,
  published_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_lesson_versions_label (lesson_id, version_label),
  KEY idx_lesson_versions_author (author_user_id, editorial_status),
  CONSTRAINT fk_lesson_versions_lesson FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_lesson_versions_author FOREIGN KEY (author_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_lesson_versions_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_lesson_versions_deck_json CHECK (deck_pattern_meta_json IS NULL OR JSON_VALID(deck_pattern_meta_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Versiones auditables de lecciones y presentaciones didácticas (§17)';

ALTER TABLE lessons
  ADD CONSTRAINT fk_lessons_published_ver FOREIGN KEY (published_lesson_version_id) REFERENCES lesson_versions (id) ON DELETE SET NULL ON UPDATE CASCADE;


-- =============================================================================
-- MÓDULO 5 (PARTE A · CATÁLOGOS BASE): SIMULADORES Y FÍSICA ANEXO D
-- (Se crea sim_catalog aquí para integridad referencial con Wiki y Recursos)
-- =============================================================================

-- 5.1 Catálogo de simuladores y vistas interactivas de hub.html y web/index.html
CREATE TABLE IF NOT EXISTS sim_catalog (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sim_code VARCHAR(40) NOT NULL COMMENT 'bevWiring, bevPrinciples, hybridSeries, hybridParallel, hybridCombined, batteryLab, autonomy, eprix',
  title_i18n_key VARCHAR(60) NOT NULL,
  title_es VARCHAR(140) NOT NULL,
  title_en VARCHAR(140) NOT NULL,
  title_zh VARCHAR(140) NOT NULL,
  category_group ENUM('traction_bev', 'hybrids_hev', 'battery_design', 'autonomy_lab', 'competition_eprix') NOT NULL,
  route_url VARCHAR(180) NOT NULL COMMENT 'Ej. web/index.html?view=simulator&module=bevWiring',
  icon_emoji VARCHAR(16) NOT NULL DEFAULT '🔌',
  requires_auth_session TINYINT(1) NOT NULL DEFAULT 1,
  engine_step_hz SMALLINT UNSIGNED NOT NULL DEFAULT 60 COMMENT '120 Hz en E-Prix/Battery, 60 Hz en Canvas/SVG',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sim_catalog_code (sim_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de los 8 módulos de simulación interactivos de Simulador/';

-- 3.8 Recursos didácticos asociados a versiones de lección (decks PPTX/PDF, videos, simuladores)
CREATE TABLE IF NOT EXISTS learning_resources (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  lesson_version_id BIGINT UNSIGNED NOT NULL,
  simulator_id BIGINT UNSIGNED NULL,
  resource_type ENUM('didactic_deck_pptx', 'didactic_pdf', 'simulator_deep_link', 'wiki_article', 'lab_guide', 'video', 'cad_3d_model') NOT NULL,
  title_es VARCHAR(190) NOT NULL,
  file_or_route_path VARCHAR(255) NOT NULL,
  citation_anchor VARCHAR(100) NULL,
  slide_count SMALLINT UNSIGNED NULL,
  metadata_json LONGTEXT NULL,
  display_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_learning_resources_lesson (lesson_version_id, display_order),
  CONSTRAINT fk_resources_lesson_ver FOREIGN KEY (lesson_version_id) REFERENCES lesson_versions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_resources_simulator FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_resources_meta_json CHECK (metadata_json IS NULL OR JSON_VALID(metadata_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Recursos pedagógicos (diapositivas 4b/5-8b/8b/8c/9b/12-14b/15-16b/17-18b, planos 3D y simuladores)';

-- 3.9 Artículos maestros de la Wiki (los 12 artículos f01..f12 de wiki/wiki.js)
CREATE TABLE IF NOT EXISTS wiki_articles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  article_code VARCHAR(20) NOT NULL COMMENT 'f01..f12 en wiki/wiki.js',
  article_number CHAR(2) NOT NULL COMMENT '01..12',
  slug VARCHAR(80) NOT NULL COMMENT '01-conceptos-contexto..12-cifras-clave',
  icon_emoji VARCHAR(16) NOT NULL,
  title_i18n_key VARCHAR(60) NOT NULL,
  desc_i18n_key VARCHAR(60) NOT NULL,
  related_simulator_id BIGINT UNSIGNED NULL,
  demo_route_url VARCHAR(180) NULL,
  published_version_id BIGINT UNSIGNED NULL,
  is_public TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_wiki_articles_code (article_code),
  UNIQUE KEY uq_wiki_articles_slug (slug),
  CONSTRAINT fk_wiki_articles_sim FOREIGN KEY (related_simulator_id) REFERENCES sim_catalog (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Índice maestro de artículos del Wiki de conocimientos';

-- 3.10 Versiones editoriales de artículos Wiki (con citas [F#·s##] y confianza A/B/C)
CREATE TABLE IF NOT EXISTS wiki_article_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  wiki_article_id BIGINT UNSIGNED NOT NULL,
  version_label VARCHAR(20) NOT NULL DEFAULT '1.0.0',
  editorial_status ENUM('draft', 'in_review', 'approved', 'published', 'archived') NOT NULL DEFAULT 'published',
  lang_code ENUM('es', 'en', 'zh') NOT NULL DEFAULT 'es',
  title VARCHAR(190) NOT NULL,
  didactic_summary TEXT NOT NULL,
  markdown_body LONGTEXT NOT NULL,
  citations_json LONGTEXT NOT NULL COMMENT 'Arreglo JSON de anclas [F#·s##] verificadas por audit-citations.mjs',
  predominant_confidence ENUM('A', 'B', 'C') NOT NULL DEFAULT 'A',
  author_user_id BIGINT UNSIGNED NOT NULL COMMENT 'Usuario Mayor que redactó o amplió el artículo',
  reviewer_user_id BIGINT UNSIGNED NULL,
  changelog_note TEXT NOT NULL,
  published_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_wiki_ver_art_lang_label (wiki_article_id, lang_code, version_label),
  KEY idx_wiki_ver_status (wiki_article_id, editorial_status),
  KEY idx_wiki_ver_author (author_user_id),
  CONSTRAINT fk_wiki_ver_article FOREIGN KEY (wiki_article_id) REFERENCES wiki_articles (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_wiki_ver_author FOREIGN KEY (author_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_wiki_ver_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_wiki_ver_citations_json CHECK (JSON_VALID(citations_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Contenido Markdown versionado de la Wiki con trazabilidad de fuentes y confianza A/B/C';

ALTER TABLE wiki_articles
  ADD CONSTRAINT fk_wiki_articles_pub_ver FOREIGN KEY (published_version_id) REFERENCES wiki_article_versions (id) ON DELETE SET NULL ON UPDATE CASCADE;

-- 3.11 Reseñas y calificación por estrellas de cursos y artículos
CREATE TABLE IF NOT EXISTS content_reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  target_type ENUM('course', 'wiki_article', 'simulator') NOT NULL,
  course_id BIGINT UNSIGNED NULL,
  wiki_article_id BIGINT UNSIGNED NULL,
  simulator_id BIGINT UNSIGNED NULL,
  rating_stars TINYINT UNSIGNED NOT NULL COMMENT '1 a 5 estrellas',
  review_comment TEXT NULL,
  is_verified_student TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_content_reviews_course (course_id, rating_stars),
  KEY idx_content_reviews_wiki (wiki_article_id, rating_stars),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_wiki FOREIGN KEY (wiki_article_id) REFERENCES wiki_articles (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_sim FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_reviews_stars CHECK (rating_stars BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Valoraciones por estrellas y retroalimentación de alumnos y docentes';


-- =============================================================================
-- MÓDULO 4: EVALUACIONES, BANCO DE REACTIVOS Y CALIFICACIONES DE ALUMNOS (13 tablas)
-- =============================================================================

-- 4.1 Banco de 60 conceptos verificables (eval/data/module-01..10.json y BANCO_CONCEPTOS.md)
CREATE TABLE IF NOT EXISTS eval_concepts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  concept_code VARCHAR(20) NOT NULL COMMENT 'c1-1 a c10-6',
  course_id BIGINT UNSIGNED NOT NULL,
  module_number TINYINT UNSIGNED NOT NULL COMMENT '1..10',
  term_es VARCHAR(140) NOT NULL,
  term_en VARCHAR(140) NULL,
  term_zh VARCHAR(140) NULL,
  definition_es TEXT NOT NULL,
  citation_anchor VARCHAR(80) NOT NULL COMMENT 'Ancla verificable [F#·s##]',
  confidence_level ENUM('A', 'B', 'C') NOT NULL DEFAULT 'A',
  version_number SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  author_user_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_concepts_code (concept_code),
  KEY idx_eval_concepts_course_mod (course_id, module_number),
  CONSTRAINT fk_eval_concepts_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_concepts_author FOREIGN KEY (author_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Banco oficial de 60 conceptos clave con definición y cita [F#·s##]';

-- 4.2 Banco de preguntas fijas (50 mc + 10 case en eval/data/module-01..10.json)
CREATE TABLE IF NOT EXISTS eval_questions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  question_code VARCHAR(20) NOT NULL COMMENT 'q1-1 a q10-6',
  course_id BIGINT UNSIGNED NOT NULL,
  module_number TINYINT UNSIGNED NOT NULL COMMENT '1..10',
  question_kind ENUM('mc', 'case') NOT NULL DEFAULT 'mc',
  bank_version VARCHAR(10) NOT NULL DEFAULT '1.0' COMMENT '1.0 = 4 opciones / 1 correcta; 2.0 = 10 opciones / 3 correctas',
  question_type VARCHAR(32) NULL COMMENT 'v2: multiple_choice, negative_choice, matching_columns, image_hotspot, scenario_branching',
  correct_count TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Número de opciones que el alumno debe marcar (3 en v2)',
  prompt_es TEXT NOT NULL,
  explanation_es TEXT NOT NULL,
  media_path VARCHAR(255) NULL COMMENT 'Ruta relativa de la imagen del reactivo (media/eval/...)',
  payload_json LONGTEXT NULL COMMENT 'Datos del tipo v2: columnas, zona hotspot, decisiones y consecuencias',
  citation_anchor VARCHAR(120) NOT NULL,
  concept_codes_json LONGTEXT NOT NULL COMMENT 'Arreglo JSON de concept_code evaluados, ej. ["c1-1"]',
  difficulty_level ENUM('basic', 'intermediate', 'advanced', 'basica', 'intermedia', 'avanzada') NOT NULL DEFAULT 'intermediate',
  cognitive_level ENUM('comprender', 'aplicar', 'analizar') NULL,
  version_number SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  author_user_id BIGINT UNSIGNED NULL COMMENT 'Usuario Mayor autor o revisor del reactivo',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_questions_code (question_code),
  KEY idx_eval_questions_mod_kind (course_id, module_number, question_kind, is_active),
  CONSTRAINT fk_eval_questions_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_questions_author FOREIGN KEY (author_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_eval_questions_concepts_json CHECK (JSON_VALID(concept_codes_json)),
  CONSTRAINT chk_eval_questions_payload CHECK (payload_json IS NULL OR JSON_VALID(payload_json)),
  CONSTRAINT chk_eval_questions_correct_count CHECK (correct_count BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Banco de 60 reactivos fijos (opción múltiple y estudio de caso) con trazabilidad';

-- 4.3 Opciones de respuesta justificadas (4 opciones por pregunta con campo why obligatorio)
CREATE TABLE IF NOT EXISTS eval_question_options (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  question_id BIGINT UNSIGNED NOT NULL,
  option_order TINYINT UNSIGNED NOT NULL COMMENT '1..4 orden canónico antes de barajar con Mulberry32',
  option_text_es TEXT NOT NULL,
  is_correct TINYINT(1) NOT NULL DEFAULT 0,
  justification_why_es TEXT NOT NULL COMMENT 'Justificación pedagógica del acierto o del distractor (why)',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_options_q_order (question_id, option_order),
  KEY idx_eval_options_correct (question_id, is_correct),
  CONSTRAINT fk_eval_options_question FOREIGN KEY (question_id) REFERENCES eval_questions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_eval_options_order CHECK (option_order BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='240 opciones de respuesta con justificación explícita de cada distractor';

-- 4.4 Plantillas de preguntas dinámicas parametrizadas (eval/data/dynamic.js)
CREATE TABLE IF NOT EXISTS eval_dynamic_templates (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  template_code VARCHAR(40) NOT NULL COMMENT 'dyn-crate, dyn-pack-voltage, dyn-energy, dyn-range, dyn-balance, dyn-shunt, dyn-gloves, dyn-peukert, dyn-regen, dyn-cost',
  course_id BIGINT UNSIGNED NOT NULL,
  module_number TINYINT UNSIGNED NOT NULL,
  title_es VARCHAR(160) NOT NULL,
  prompt_pattern_es TEXT NOT NULL,
  formula_description TEXT NOT NULL,
  parameter_space_json LONGTEXT NOT NULL COMMENT 'Rangos y listas discretas usadas por build(rng)',
  explanation_es TEXT NOT NULL,
  citation_anchor VARCHAR(120) NOT NULL,
  author_user_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_dyn_templates_code (template_code),
  CONSTRAINT fk_eval_dyn_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_dyn_author FOREIGN KEY (author_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_eval_dyn_params_json CHECK (JSON_VALID(parameter_space_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Plantillas algorítmicas que generan reactivos numéricos únicos por semilla PRNG';

-- 4.5 Configuración de exámenes por curso/grupo (eval/config.js)
CREATE TABLE IF NOT EXISTS eval_exams (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  exam_code VARCHAR(40) NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  group_id BIGINT UNSIGNED NULL COMMENT 'NULL = examen general del curso; ID = examen configurado para una cohorte',
  configured_by_teacher_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  question_count SMALLINT UNSIGNED NOT NULL DEFAULT 10,
  seconds_per_question SMALLINT UNSIGNED NOT NULL DEFAULT 16,
  total_seconds SMALLINT UNSIGNED NOT NULL DEFAULT 165 COMMENT '2:45 tope duro (< 3 min)',
  composition_json LONGTEXT NOT NULL COMMENT '{"mc": 6, "case": 2, "dynamic": 2}',
  composition_v2_json LONGTEXT NULL COMMENT '{"multiple_choice":5,"negative_choice":2,"matching_columns":1,"image_hotspot":1,"scenario_branching":1}',
  exam_mode ENUM('graded_exam', 'practice') NOT NULL DEFAULT 'graded_exam',
  progressive_order TINYINT(1) NOT NULL DEFAULT 1,
  seconds_per_question_v2 SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  total_seconds_v2 SMALLINT UNSIGNED NOT NULL DEFAULT 300,
  max_infractions TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT 'A la 2da infracción se anula el intento',
  release_at DATETIME(3) NOT NULL COMMENT 'Fecha diferida de liberación de calificación y respuestas (releaseAt)',
  grade_weight_pct DECIMAL(5,2) NOT NULL DEFAULT 40.00,
  max_attempts_allowed TINYINT UNSIGNED NOT NULL DEFAULT 3,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_exams_code (exam_code),
  KEY idx_eval_exams_group_release (group_id, release_at),
  CONSTRAINT fk_eval_exams_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_exams_group FOREIGN KEY (group_id) REFERENCES course_groups (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_eval_exams_teacher FOREIGN KEY (configured_by_teacher_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_eval_exams_comp_json CHECK (JSON_VALID(composition_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Exámenes configurables con límite de 165 s, maxInfractions y liberación diferida release_at';

-- 4.6 Intentos de evaluación (sustituye didaktikos.eval.current y didaktikos.eval.attempts)
CREATE TABLE IF NOT EXISTS eval_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_code VARCHAR(30) NOT NULL COMMENT 'Ej. EV-1Z8X9A generado desde la semilla',
  exam_id BIGINT UNSIGNED NOT NULL,
  bank_version VARCHAR(10) NOT NULL DEFAULT '1.0' COMMENT 'Versión del banco con la que se generó el intento',
  student_user_id BIGINT UNSIGNED NOT NULL,
  enrollment_id BIGINT UNSIGNED NULL,
  prng_seed INT UNSIGNED NOT NULL COMMENT 'Semilla de 32 bits para Mulberry32 reproducible',
  status ENUM('in_progress', 'submitted', 'timed_out', 'voided_by_infractions') NOT NULL DEFAULT 'in_progress',
  current_question_index TINYINT UNSIGNED NOT NULL DEFAULT 0,
  total_questions TINYINT UNSIGNED NOT NULL DEFAULT 10,
  correct_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  score_partial DECIMAL(6,3) NULL COMMENT 'Suma de puntajes parciales (0..total_questions)',
  infractions_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  auto_score_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  teacher_override_score_pct DECIMAL(5,2) NULL COMMENT 'Calificación ajustada manualmente por Profesor Evaluador',
  teacher_feedback TEXT NULL,
  reviewed_by_teacher_id BIGINT UNSIGNED NULL,
  reviewed_at DATETIME(3) NULL,
  started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  deadline_at DATETIME(3) NOT NULL,
  finished_at DATETIME(3) NULL,
  client_ip VARCHAR(45) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_attempts_code (attempt_code),
  KEY idx_eval_attempts_student_exam (student_user_id, exam_id, started_at),
  KEY idx_eval_attempts_status (exam_id, status),
  CONSTRAINT fk_eval_attempts_exam FOREIGN KEY (exam_id) REFERENCES eval_exams (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_eval_attempts_student FOREIGN KEY (student_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_eval_attempts_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_eval_attempts_reviewer FOREIGN KEY (reviewed_by_teacher_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Intentos de examen con semilla Mulberry32, conteo de infracciones y revisión docente';

-- 4.7 Respuestas individuales por pregunta de cada intento (incluye parámetros dinámicos congelados)
CREATE TABLE IF NOT EXISTS eval_attempt_answers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_id BIGINT UNSIGNED NOT NULL,
  question_order TINYINT UNSIGNED NOT NULL COMMENT '0..9 orden presentado al alumno',
  item_kind ENUM('mc', 'case', 'dynamic') NOT NULL,
  question_type VARCHAR(32) NULL,
  item_kind_v2 VARCHAR(32) NULL,
  question_id BIGINT UNSIGNED NULL COMMENT 'FK cuando item_kind es mc o case',
  dynamic_template_id BIGINT UNSIGNED NULL COMMENT 'FK cuando item_kind es dynamic',
  frozen_prompt_es TEXT NOT NULL,
  media_path VARCHAR(255) NULL,
  frozen_options_json LONGTEXT NOT NULL COMMENT 'Las opciones barajadas con sus textos',
  payload_json LONGTEXT NULL COMMENT 'Copia congelada de columnas, zona hotspot o decisiones de escenario',
  dynamic_params_json LONGTEXT NULL COMMENT 'Parámetros numéricos exactos generados por Mulberry32 en preguntas dinámicas',
  correct_option_index TINYINT UNSIGNED NOT NULL COMMENT '0..3 índice correcto tras barajar',
  correct_indices_json TEXT NULL COMMENT 'v2: índices correctos congelados, p. ej. [1,4,9]',
  selected_option_index TINYINT NULL COMMENT '0..3 opción elegida por el alumno; NULL si expiró el tiempo de la pregunta',
  selected_indices_json TEXT NULL COMMENT 'v2: arreglo JSON o mapa de respuestas seleccionadas',
  is_correct TINYINT(1) NOT NULL DEFAULT 0,
  score_partial DECIMAL(5,4) NULL COMMENT 'Puntaje del reactivo 0.0000–1.0000',
  max_score DECIMAL(4,2) NOT NULL DEFAULT 1.00,
  time_spent_ms INT UNSIGNED NOT NULL DEFAULT 0,
  answered_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_eval_attempt_answers_ord (attempt_id, question_order),
  CONSTRAINT fk_attempt_answers_attempt FOREIGN KEY (attempt_id) REFERENCES eval_attempts (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attempt_answers_question FOREIGN KEY (question_id) REFERENCES eval_questions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_attempt_answers_dyntPL FOREIGN KEY (dynamic_template_id) REFERENCES eval_dynamic_templates (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_attempt_answers_opts_json CHECK (JSON_VALID(frozen_options_json)),
  CONSTRAINT chk_attempt_answers_dyn_json CHECK (dynamic_params_json IS NULL OR JSON_VALID(dynamic_params_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Detalle pregunta por pregunta de cada intento con opciones y parámetros dinámicos congelados';

-- 4.8 Bitácora de infracciones de integridad académica durante exámenes
CREATE TABLE IF NOT EXISTS eval_attempt_infractions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_id BIGINT UNSIGNED NOT NULL,
  infraction_number TINYINT UNSIGNED NOT NULL COMMENT '1 = advertencia, 2 = anulación automática del intento',
  infraction_type ENUM('visibility_hidden', 'window_blur', 'copy_cut_paste', 'context_menu', 'devtools_shortcut', 'manual_teacher_flag') NOT NULL,
  question_order TINYINT UNSIGNED NOT NULL,
  event_details VARCHAR(255) NULL,
  detected_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_eval_infractions_attempt (attempt_id, infraction_number),
  CONSTRAINT fk_eval_infractions_attempt FOREIGN KEY (attempt_id) REFERENCES eval_attempts (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Registro auditable de infracciones de seguridad durante evaluaciones';

-- 4.9 Rúbricas de evaluación para prácticas de simulación y taller
CREATE TABLE IF NOT EXISTS rubrics (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rubric_code VARCHAR(40) NOT NULL,
  course_id BIGINT UNSIGNED NOT NULL,
  simulator_id BIGINT UNSIGNED NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  max_points DECIMAL(6,2) NOT NULL DEFAULT 100.00,
  created_by_teacher_id BIGINT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_rubrics_code (rubric_code),
  CONSTRAINT fk_rubrics_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_rubrics_simulator FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_rubrics_teacher FOREIGN KEY (created_by_teacher_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Rúbricas académicas para evaluar prácticas de simulación y laboratorio';

-- 4.10 Criterios desglosados por rúbrica
CREATE TABLE IF NOT EXISTS rubric_criteria (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rubric_id BIGINT UNSIGNED NOT NULL,
  criterion_order TINYINT UNSIGNED NOT NULL,
  criterion_code VARCHAR(40) NOT NULL,
  title VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  weight_points DECIMAL(5,2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rubric_criteria_order (rubric_id, criterion_order),
  CONSTRAINT fk_rubric_criteria_rubric FOREIGN KEY (rubric_id) REFERENCES rubrics (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Criterios ponderados de cada rúbrica de evaluación práctica';


-- =============================================================================
-- MÓDULO 5 (PARTE B): CATÁLOGOS FÍSICOS ANEXO D, CORRIDAS Y TELEMETRÍA
-- =============================================================================

-- 5.2 Catálogo de químicas y materiales de batería (Anexo D.5 y web/js/battery_data.js)
CREATE TABLE IF NOT EXISTS sim_chemistries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  chem_code VARCHAR(30) NOT NULL COMMENT 'PB_FLOODED, PB_AGM, NICD, NIMH, LFP, LMO, NCM, LTO, SUPERCAP',
  name_es VARCHAR(120) NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  name_zh VARCHAR(120) NOT NULL,
  v_nominal DECIMAL(5,2) NOT NULL,
  v_min_cut DECIMAL(5,2) NOT NULL,
  v_max_cut DECIMAL(5,2) NOT NULL,
  wh_kg_min DECIMAL(6,2) NOT NULL,
  wh_kg_max DECIMAL(6,2) NOT NULL,
  wh_l_min DECIMAL(6,2) NOT NULL,
  wh_l_max DECIMAL(6,2) NOT NULL,
  w_kg_min DECIMAL(8,2) NOT NULL,
  w_kg_max DECIMAL(8,2) NOT NULL,
  cycles_min INT UNSIGNED NOT NULL,
  cycles_max INT UNSIGNED NOT NULL,
  self_discharge_month_pct DECIMAL(5,2) NOT NULL,
  coulombic_efficiency DECIMAL(5,3) NOT NULL,
  charge_c_max DECIMAL(6,2) NOT NULL,
  discharge_cont_c_max DECIMAL(6,2) NOT NULL,
  discharge_peak_c_max DECIMAL(6,2) NOT NULL,
  peukert_k DECIMAL(5,3) NOT NULL,
  cost_per_kwh_usd DECIMAL(8,2) NOT NULL,
  thermal_limit_2025_c DECIMAL(5,2) NULL COMMENT 'Norma 1 mar 2025 [F43·s07]: LFP <= 65 °C, NCM <= 60 °C',
  safety_level VARCHAR(60) NOT NULL,
  citation_anchor VARCHAR(120) NOT NULL,
  confidence_level ENUM('A', 'B', 'C') NOT NULL DEFAULT 'A',
  is_selectable TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sim_chemistries_code (chem_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Base de materiales y químicas de baterías sincronizada con Anexo D.5 y battery_data.js';

-- 5.3 Catálogo de formatos y celdas comerciales/genéricas (Anexo D.6 y CELLS en battery_data.js)
CREATE TABLE IF NOT EXISTS sim_cells (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  cell_code VARCHAR(40) NOT NULL COMMENT 'C18650, C21700, C26650, C32650, PRISM_LFP_100, PRISM_LFP_280, POUCH_NMC_40, GEN_*',
  name_es VARCHAR(140) NOT NULL,
  name_en VARCHAR(140) NOT NULL,
  name_zh VARCHAR(140) NOT NULL,
  form_factor ENUM('cyl', 'prism', 'pouch') NOT NULL,
  dimensions_label VARCHAR(80) NOT NULL,
  capacity_ah DECIMAL(8,2) NOT NULL,
  mass_kg DECIMAL(8,4) NOT NULL,
  rint_ohm DECIMAL(8,5) NOT NULL,
  volume_l DECIMAL(8,4) NOT NULL,
  is_assumed_didactic TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = marcado assumed: true (📐) en battery_data.js',
  notes_es VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sim_cells_code (cell_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de celdas cilíndricas, prismáticas y pouch del Battery Design Lab';

-- 5.4 Relación N:M de compatibilidad Celda <-> Química
CREATE TABLE IF NOT EXISTS sim_cell_chemistry_map (
  cell_id BIGINT UNSIGNED NOT NULL,
  chemistry_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (cell_id, chemistry_id),
  CONSTRAINT fk_cell_chem_cell FOREIGN KEY (cell_id) REFERENCES sim_cells (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cell_chem_chem FOREIGN KEY (chemistry_id) REFERENCES sim_chemistries (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Químicas compatibles por formato de celda';

-- 5.5 Catálogo de cargas eléctricas de Alta Tensión (HV) y 12 V (Anexo D.7)
CREATE TABLE IF NOT EXISTS sim_electrical_loads (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  load_code VARCHAR(40) NOT NULL,
  voltage_domain ENUM('hv_bus', 'lv_12v') NOT NULL,
  name_es VARCHAR(140) NOT NULL,
  name_en VARCHAR(140) NOT NULL,
  name_zh VARCHAR(140) NOT NULL,
  power_min_w DECIMAL(8,2) NOT NULL,
  power_max_w DECIMAL(8,2) NOT NULL,
  power_nominal_w DECIMAL(8,2) NOT NULL,
  current_typical_a DECIMAL(6,2) NULL,
  duty_cycle_min_pct DECIMAL(5,2) NOT NULL,
  duty_cycle_max_pct DECIMAL(5,2) NOT NULL,
  duty_cycle_default_pct DECIMAL(5,2) NOT NULL,
  is_parasitic_24h TINYINT(1) NOT NULL DEFAULT 0,
  citation_anchor VARCHAR(80) NOT NULL DEFAULT '[F30·s15] [Anexo D.7]',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sim_loads_code (load_code),
  KEY idx_sim_loads_domain (voltage_domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de cargas auxiliares de alta tensión y red de 12 V para cálculo de autonomía';

-- 5.6 Catálogo de inyección de fallas en 4 niveles (Anexo D.8 y FAULTS en battery_data.js)
CREATE TABLE IF NOT EXISTS sim_fault_definitions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_code VARCHAR(40) NOT NULL COMMENT 'F_CELL_RINT..F_SYS_DERATE',
  fault_level ENUM('cell', 'module', 'pack', 'system') NOT NULL,
  name_es VARCHAR(140) NOT NULL,
  name_en VARCHAR(140) NOT NULL,
  name_zh VARCHAR(140) NOT NULL,
  physical_effect_es VARCHAR(255) NOT NULL,
  default_magnitude DECIMAL(8,4) NULL,
  bms_alarm_level TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT '1=Precaución, 2=Alarma, 3=Crítico',
  detection_delay_s SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_thermal_hazard TINYINT(1) NOT NULL DEFAULT 0,
  citation_anchor VARCHAR(80) NOT NULL DEFAULT '[Anexo D.8]',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sim_faults_code (fault_code),
  KEY idx_sim_faults_level (fault_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de 19 fallas inyectables en 4 niveles (Celda, Módulo, Pack, Sistema)';

-- 5.7 Los 7 casos analíticos de validación (V1..V7 de Anexo D.9 y tests/battery_validation.test.mjs)
CREATE TABLE IF NOT EXISTS sim_validation_cases (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  case_code VARCHAR(10) NOT NULL COMMENT 'V1 a V7',
  title_es VARCHAR(160) NOT NULL,
  verified_phenomenon_es VARCHAR(190) NOT NULL,
  expected_summary_es VARCHAR(255) NOT NULL,
  input_parameters_json LONGTEXT NOT NULL,
  expected_kpis_json LONGTEXT NOT NULL,
  tolerance_pct DECIMAL(5,2) NOT NULL DEFAULT 2.00,
  citation_anchor VARCHAR(80) NOT NULL DEFAULT '[F42·§21.5] [Anexo D.9]',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sim_val_cases_code (case_code),
  CONSTRAINT chk_sim_val_inputs_json CHECK (JSON_VALID(input_parameters_json)),
  CONSTRAINT chk_sim_val_kpis_json CHECK (JSON_VALID(expected_kpis_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Suite canónica de 7 casos de validación empírica V1-V7 del Battery Design Lab';

-- 5.8 Plataformas vehiculares de E-Prix (§21.4 y web/eprix/data/cars.js)
CREATE TABLE IF NOT EXISTS eprix_platforms (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  platform_code VARCHAR(30) NOT NULL COMMENT 'urbano, sedan, camioneta, utilitario',
  name_es VARCHAR(100) NOT NULL,
  base_mass_kg DECIMAL(8,2) NOT NULL,
  motor_peak_kw DECIMAL(7,2) NOT NULL,
  motor_efficiency DECIMAL(4,3) NOT NULL DEFAULT 0.920,
  max_rpm INT UNSIGNED NOT NULL DEFAULT 15000,
  wheel_radius_m DECIMAL(4,2) NOT NULL,
  drag_cd DECIMAL(4,3) NOT NULL,
  frontal_area_m2 DECIMAL(4,2) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eprix_platforms_code (platform_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Las 4 plataformas vehiculares base del simulador E-Prix';

-- 5.9 Circuitos / Pistas de E-Prix (§21.4 y web/eprix/data/circuits.js)
CREATE TABLE IF NOT EXISTS eprix_circuits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  circuit_code VARCHAR(30) NOT NULL COMMENT 'monaco, dubai, mexico, paul-ricard',
  name_es VARCHAR(120) NOT NULL,
  length_km DECIMAL(5,2) NOT NULL,
  length_m DECIMAL(8,2) NOT NULL,
  ambient_temp_c DECIMAL(5,2) NOT NULL,
  svg_file_path VARCHAR(180) NOT NULL,
  waypoints_count SMALLINT UNSIGNED NOT NULL DEFAULT 800,
  default_laps TINYINT UNSIGNED NOT NULL DEFAULT 4,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_eprix_circuits_code (circuit_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Los 4 circuitos internacionales de E-Prix con 800 waypoints por trazada';

-- 5.10 Presets de vehículos E-Prix (16 combinaciones: 4 plataformas x 4 químicas de cars.js)
CREATE TABLE IF NOT EXISTS eprix_car_presets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  preset_code VARCHAR(40) NOT NULL COMMENT 'urbano-lfp..utilitario-plomo',
  display_name VARCHAR(120) NOT NULL,
  platform_id BIGINT UNSIGNED NOT NULL,
  chemistry_id BIGINT UNSIGNED NOT NULL,
  total_mass_kg DECIMAL(8,2) NOT NULL,
  pack_mass_kg DECIMAL(8,2) NOT NULL,
  v_nominal DECIMAL(6,2) NOT NULL,
  series_ns SMALLINT UNSIGNED NOT NULL,
  parallel_np SMALLINT UNSIGNED NOT NULL,
  capacity_ah DECIMAL(8,2) NOT NULL,
  energy_kwh DECIMAL(6,2) NOT NULL,
  rint_mohm DECIMAL(6,2) NOT NULL,
  c_continuous DECIMAL(5,2) NOT NULL,
  c_pulse DECIMAL(5,2) NOT NULL,
  cth_kj_k DECIMAL(7,2) NOT NULL,
  h_w_k DECIMAL(6,2) NOT NULL,
  pack_cost_usd DECIMAL(9,2) NOT NULL,
  citation_anchors_json LONGTEXT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_eprix_presets_code (preset_code),
  UNIQUE KEY uq_eprix_plat_chem (platform_id, chemistry_id),
  CONSTRAINT fk_eprix_preset_platform FOREIGN KEY (platform_id) REFERENCES eprix_platforms (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_eprix_preset_chem FOREIGN KEY (chemistry_id) REFERENCES sim_chemistries (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_eprix_preset_citations_json CHECK (JSON_VALID(citation_anchors_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Las 16 combinaciones canónicas calibradas (4 plataformas × 4 químicas) de E-Prix';

-- 5.11 Registro maestro de sesiones / corridas de simulación (simulation_runs)
CREATE TABLE IF NOT EXISTS simulation_runs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  run_uuid CHAR(36) NOT NULL DEFAULT (UUID()),
  simulator_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  group_id BIGINT UNSIGNED NULL,
  lesson_version_id BIGINT UNSIGNED NULL,
  run_mode ENUM('practice', 'validation_case', 'exam_lab', 'free_play', 'competition') NOT NULL DEFAULT 'practice',
  completion_status ENUM('completed', 'dnf_thermal', 'dnf_soc', 'aborted', 'failed_validation') NOT NULL DEFAULT 'completed',
  score_pct DECIMAL(5,2) NULL,
  xp_awarded INT UNSIGNED NOT NULL DEFAULT 0,
  duration_ms INT UNSIGNED NOT NULL DEFAULT 0,
  client_version VARCHAR(30) NOT NULL DEFAULT '2.3.0',
  started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  finished_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_simulation_runs_uuid (run_uuid),
  KEY idx_sim_runs_user_sim (user_id, simulator_id, started_at),
  KEY idx_sim_runs_group_status (group_id, simulator_id, completion_status),
  CONSTRAINT fk_sim_runs_simulator FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sim_runs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_sim_runs_group FOREIGN KEY (group_id) REFERENCES course_groups (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_sim_runs_lesson_ver FOREIGN KEY (lesson_version_id) REFERENCES lesson_versions (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Encabezado maestro de toda corrida ejecutada en cualquiera de los simuladores';

-- 4.11 Entregas de prácticas de laboratorio/simulación por alumno
CREATE TABLE IF NOT EXISTS lab_submissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enrollment_id BIGINT UNSIGNED NOT NULL,
  rubric_id BIGINT UNSIGNED NOT NULL,
  simulation_run_id BIGINT UNSIGNED NULL COMMENT 'Corrida de simulador adjunta como evidencia empírica',
  submission_status ENUM('submitted', 'under_review', 'graded', 'returned_for_revision') NOT NULL DEFAULT 'submitted',
  student_notes TEXT NULL,
  evidence_payload_json LONGTEXT NULL,
  total_rubric_score DECIMAL(6,2) NULL,
  evaluator_teacher_id BIGINT UNSIGNED NULL,
  teacher_general_feedback TEXT NULL,
  submitted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  graded_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY idx_lab_submissions_enrollment (enrollment_id, submission_status),
  KEY idx_lab_submissions_teacher (evaluator_teacher_id, submission_status),
  CONSTRAINT fk_lab_sub_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_lab_sub_rubric FOREIGN KEY (rubric_id) REFERENCES rubrics (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_lab_sub_sim_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_lab_sub_teacher FOREIGN KEY (evaluator_teacher_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_lab_sub_evidence_json CHECK (evidence_payload_json IS NULL OR JSON_VALID(evidence_payload_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Entregas de prácticas de simulación evaluadas con rúbrica por un Profesor Evaluador';

-- 4.12 Calificación desglosada por criterio de rúbrica
CREATE TABLE IF NOT EXISTS lab_rubric_scores (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  lab_submission_id BIGINT UNSIGNED NOT NULL,
  criterion_id BIGINT UNSIGNED NOT NULL,
  awarded_points DECIMAL(5,2) NOT NULL,
  teacher_comment VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_lab_rubric_sub_crit (lab_submission_id, criterion_id),
  CONSTRAINT fk_lab_scores_submission FOREIGN KEY (lab_submission_id) REFERENCES lab_submissions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_lab_scores_criterion FOREIGN KEY (criterion_id) REFERENCES rubric_criteria (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Puntaje otorgado por el Profesor Evaluador en cada criterio de la rúbrica';

-- 4.13 Actas y calificación final consolidada por inscripción/cohorte
CREATE TABLE IF NOT EXISTS final_grade_records (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enrollment_id BIGINT UNSIGNED NOT NULL,
  exams_average_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  labs_rubric_average_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  simulators_completion_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  final_weighted_grade DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  passed TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 si final_weighted_grade >= 70.00 (estándar TecNM)',
  acta_folio VARCHAR(50) NULL,
  approved_by_teacher_id BIGINT UNSIGNED NOT NULL,
  teacher_final_observations TEXT NULL,
  closed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_final_grades_enrollment (enrollment_id),
  UNIQUE KEY uq_final_grades_folio (acta_folio),
  CONSTRAINT fk_final_grades_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_final_grades_teacher FOREIGN KEY (approved_by_teacher_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_final_grades_range CHECK (final_weighted_grade BETWEEN 0.00 AND 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Acta oficial de calificación final ponderada por alumno y grupo';

-- 5.12 Detalle de corrida: Simulador de Cableado y Principios BEV/HEV (web/js/simulator.js)
CREATE TABLE IF NOT EXISTS sim_run_wiring_details (
  simulation_run_id BIGINT UNSIGNED NOT NULL,
  module_code ENUM('bevWiring', 'bevPrinciples', 'hybridSeries', 'hybridParallel', 'hybridCombined') NOT NULL,
  total_required_connections TINYINT UNSIGNED NOT NULL,
  correct_connections TINYINT UNSIGNED NOT NULL,
  wiring_errors_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  hints_used_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  validation_passed TINYINT(1) NOT NULL DEFAULT 0,
  connections_snapshot_json LONGTEXT NOT NULL COMMENT 'Lista JSON de enlaces terminal-a-terminal y tipo de cable/flecha',
  PRIMARY KEY (simulation_run_id),
  KEY idx_wiring_module_passed (module_code, validation_passed),
  CONSTRAINT fk_run_wiring_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_run_wiring_json CHECK (JSON_VALID(connections_snapshot_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Resultados y conexiones realizadas en los 5 módulos de cableado y principios BEV/HEV';

-- 5.13 Detalle de corrida: Battery Design Lab (web/js/battery_physics.js y Anexo D)
CREATE TABLE IF NOT EXISTS sim_run_battery_details (
  simulation_run_id BIGINT UNSIGNED NOT NULL,
  application_profile VARCHAR(30) NOT NULL DEFAULT 'urbano' COMMENT 'urbano, sedan, bus, camion, scooter, respaldo, arranque',
  chemistry_id BIGINT UNSIGNED NOT NULL,
  cell_id BIGINT UNSIGNED NOT NULL,
  validation_case_id BIGINT UNSIGNED NULL COMMENT 'FK a V1..V7 cuando la corrida verifica un caso canónico',
   injected_fault_id BIGINT UNSIGNED NULL COMMENT 'FK a sim_fault_definitions cuando se inyecta falla',
  fault_magnitude DECIMAL(8,4) NULL,
  series_ns SMALLINT UNSIGNED NOT NULL,
  parallel_np SMALLINT UNSIGNED NOT NULL,
  cooling_mode ENUM('none', 'air', 'liquid') NOT NULL DEFAULT 'liquid',
  ambient_temp_c DECIMAL(5,2) NOT NULL DEFAULT 25.00,
  c_rate_discharge DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  v_pack_nominal DECIMAL(8,2) NOT NULL,
  v_pack_terminal_min DECIMAL(8,2) NOT NULL,
  capacity_pack_ah DECIMAL(8,2) NOT NULL,
  energy_pack_kwh DECIMAL(8,2) NOT NULL,
  mass_pack_kg DECIMAL(8,2) NOT NULL,
  specific_energy_wh_kg DECIMAL(6,2) NOT NULL,
  rint_pack_mohm DECIMAL(8,3) NOT NULL,
  t_max_reached_c DECIMAL(6,2) NOT NULL,
  final_soc_pct DECIMAL(5,2) NOT NULL,
  final_soh_pct DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  derating_triggered TINYINT(1) NOT NULL DEFAULT 0,
  bms_highest_alarm_level TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '0=Normal, 1=Alerta, 2=Falla, 3=Crítico',
  validation_passed TINYINT(1) NULL,
  kpis_summary_json LONGTEXT NULL,
  PRIMARY KEY (simulation_run_id),
  KEY idx_battery_run_chem_case (chemistry_id, validation_case_id),
  KEY idx_battery_run_fault (injected_fault_id),
  CONSTRAINT fk_run_bat_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_run_bat_chem FOREIGN KEY (chemistry_id) REFERENCES sim_chemistries (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_run_bat_cell FOREIGN KEY (cell_id) REFERENCES sim_cells (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_run_bat_valcase FOREIGN KEY (validation_case_id) REFERENCES sim_validation_cases (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_run_bat_fault FOREIGN KEY (injected_fault_id) REFERENCES sim_fault_definitions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_run_bat_kpis_json CHECK (kpis_summary_json IS NULL OR JSON_VALID(kpis_summary_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Configuración del pack (Ns, Np, química, fallas) y KPIs electrotérmicos del Battery Design Lab';

-- 5.14 Detalle de corrida: Laboratorio de Autonomía (web/js/autonomy.js)
CREATE TABLE IF NOT EXISTS sim_run_autonomy_details (
  simulation_run_id BIGINT UNSIGNED NOT NULL,
  vehicle_profile ENUM('sedan', 'suv', 'van', 'custom') NOT NULL DEFAULT 'sedan',
  homologation_cycle ENUM('NEDC', 'WLTC', 'CLTC', 'constant_60kmh') NOT NULL DEFAULT 'WLTC',
  vehicle_mass_kg DECIMAL(8,2) NOT NULL,
  battery_capacity_kwh DECIMAL(6,2) NOT NULL,
  usable_soc_window_pct DECIMAL(5,2) NOT NULL DEFAULT 80.00,
  ambient_temp_c DECIMAL(5,2) NOT NULL DEFAULT 25.00,
  road_slope_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  active_hv_loads_json LONGTEXT NOT NULL COMMENT 'Cargas HV activas (A/C, PTC, bomba de calor) y potencia',
  active_lv_loads_json LONGTEXT NOT NULL COMMENT 'Cargas de 12 V activas',
  auxiliary_power_total_w DECIMAL(8,2) NOT NULL DEFAULT 400.00,
  consumption_wh_km DECIMAL(6,2) NOT NULL,
  estimated_range_km DECIMAL(7,2) NOT NULL,
  regen_recovered_kwh DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (simulation_run_id),
  KEY idx_autonomy_profile_cycle (vehicle_profile, homologation_cycle),
  CONSTRAINT fk_run_auto_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_run_auto_hv_json CHECK (JSON_VALID(active_hv_loads_json)),
  CONSTRAINT chk_run_auto_lv_json CHECK (JSON_VALID(active_lv_loads_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Parámetros vehiculares, cargas auxiliares, consumo Wh/km y autonomía estimada';

-- 5.15 Detalle de corrida: Competición E-Prix (web/eprix/engine/race-sim.js)
CREATE TABLE IF NOT EXISTS sim_run_eprix_details (
  simulation_run_id BIGINT UNSIGNED NOT NULL,
  car_preset_id BIGINT UNSIGNED NOT NULL,
  circuit_id BIGINT UNSIGNED NOT NULL,
  prng_seed INT UNSIGNED NOT NULL COMMENT 'Semilla determinista Mulberry32 (?seed=1234)',
  laps_target TINYINT UNSIGNED NOT NULL DEFAULT 4,
  laps_completed TINYINT UNSIGNED NOT NULL DEFAULT 4,
  total_race_time_ms INT UNSIGNED NOT NULL,
  best_lap_time_ms INT UNSIGNED NULL,
  finish_position TINYINT UNSIGNED NOT NULL COMMENT '1..4 posición final frente a rivales IA',
  is_dnf TINYINT(1) NOT NULL DEFAULT 0,
  dnf_reason ENUM('none', 'thermal_cutoff_60c', 'soc_depleted', 'user_abort') NOT NULL DEFAULT 'none',
  initial_soc_pct DECIMAL(5,2) NOT NULL DEFAULT 90.00,
  final_soc_pct DECIMAL(5,2) NOT NULL,
  max_temp_c DECIMAL(6,2) NOT NULL,
  energy_battery_out_kwh DECIMAL(7,4) NOT NULL,
  energy_wheels_traction_kwh DECIMAL(7,4) NOT NULL,
  energy_joule_loss_kwh DECIMAL(7,4) NOT NULL,
  energy_regen_in_kwh DECIMAL(7,4) NOT NULL,
  energy_ledger_error_pct DECIMAL(6,3) NOT NULL COMMENT 'Auditoría de conservación de energía (debe estar dentro de ±2.000 %)',
  opponents_results_json LONGTEXT NULL,
  PRIMARY KEY (simulation_run_id),
  KEY idx_eprix_leaderboard (circuit_id, car_preset_id, is_dnf, total_race_time_ms),
  CONSTRAINT fk_run_eprix_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_run_eprix_preset FOREIGN KEY (car_preset_id) REFERENCES eprix_car_presets (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_run_eprix_circuit FOREIGN KEY (circuit_id) REFERENCES eprix_circuits (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_run_eprix_ledger CHECK (ABS(energy_ledger_error_pct) <= 5.000),
  CONSTRAINT chk_run_eprix_opponents_json CHECK (opponents_results_json IS NULL OR JSON_VALID(opponents_results_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Resultados de carrera E-Prix con semilla Mulberry32, DNF térmico y ledger energético ±2%';

-- 5.16 Muestras temporales de telemetría (submuestreadas 1-2 Hz / eventos críticos y particionadas por fecha)
-- Nota técnica MariaDB InnoDB: las tablas particionadas por rango incluyen la columna de partición
-- (recorded_at) en la clave primaria y emplean índice compuesto (simulation_run_id, sample_seq)
-- para lecturas rápidas de series de tiempo sin sobrecarga frente al paso de integración dt = 1/120 s.
CREATE TABLE IF NOT EXISTS simulation_telemetry_samples (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  simulation_run_id BIGINT UNSIGNED NOT NULL,
  sample_seq INT UNSIGNED NOT NULL COMMENT 'Secuencia 0, 1, 2... de muestra submuestreada o evento BMS',
  elapsed_ms INT UNSIGNED NOT NULL,
  voltage_v DECIMAL(8,2) NOT NULL,
  current_a DECIMAL(8,2) NOT NULL,
  soc_pct DECIMAL(5,2) NOT NULL,
  temp_c DECIMAL(6,2) NOT NULL,
  speed_kmh DECIMAL(6,2) NULL,
  power_kw DECIMAL(8,3) NOT NULL,
  track_distance_m DECIMAL(8,2) NULL,
  derating_factor DECIMAL(4,3) NOT NULL DEFAULT 1.000,
  event_flag ENUM('periodic_sample', 'bms_warning', 'derating_active', 'lap_cross', 'fault_injected', 'thermal_cutoff') NOT NULL DEFAULT 'periodic_sample',
  recorded_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id, recorded_at),
  UNIQUE KEY uq_telemetry_run_seq_time (simulation_run_id, sample_seq, recorded_at),
  KEY idx_telemetry_run_elapsed (simulation_run_id, elapsed_ms)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Series temporales de telemetría con muestreo controlado y particionamiento por fecha'
  PARTITION BY RANGE (TO_DAYS(recorded_at)) (
    PARTITION p2026_q4 VALUES LESS THAN (TO_DAYS('2027-01-01')),
    PARTITION p2027_q1 VALUES LESS THAN (TO_DAYS('2027-04-01')),
    PARTITION p2027_q2 VALUES LESS THAN (TO_DAYS('2027-07-01')),
    PARTITION p_future VALUES LESS THAN MAXVALUE
  );


-- =============================================================================
-- MÓDULO 6: GAMIFICACIÓN DIDAKTIKOS (9 tablas)
-- =============================================================================

-- 6.1 Catálogo oficial de los 5 rangos Didaktikos (hub.html y didaktikos-tokens.css)
CREATE TABLE IF NOT EXISTS gamification_ranks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rank_order TINYINT UNSIGNED NOT NULL COMMENT '1..5',
  rank_code ENUM('novato', 'principiante', 'intermedio', 'avanzado', 'experto') NOT NULL,
  name_es VARCHAR(60) NOT NULL,
  name_en VARCHAR(60) NOT NULL,
  name_zh VARCHAR(60) NOT NULL,
  theme_code ENUM('sky', 'golden', 'coral', 'aquamarine', 'purple') NOT NULL,
  accent_hex CHAR(7) NOT NULL,
  min_xp INT UNSIGNED NOT NULL,
  max_xp INT UNSIGNED NULL,
  shield_svg_path VARCHAR(255) NOT NULL COMMENT 'web/vendor/didaktikos/assets/svg/simbolos/escudo-*.svg',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_gamification_ranks_order (rank_order),
  UNIQUE KEY uq_gamification_ranks_code (rank_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Los 5 rangos oficiales Didaktikos: Novato, Principiante, Intermedio, Avanzado y Experto';

-- 6.2 Estado gamificado del usuario (HUD: LEVEL, PUNTOS, Rango, Racha)
CREATE TABLE IF NOT EXISTS user_gamification_state (
  user_id BIGINT UNSIGNED NOT NULL,
  current_rank_id BIGINT UNSIGNED NOT NULL,
  current_level SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  total_xp_points INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'PUNTOS acumulados mostrados en .ddk-points-pill',
  spendable_coins INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Créditos canjeables en sección COMPRAS in-app',
  current_streak_days SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  best_streak_days SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  last_activity_date DATE NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  KEY idx_user_gamification_xp (total_xp_points DESC),
  CONSTRAINT fk_user_gam_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_user_gam_rank FOREIGN KEY (current_rank_id) REFERENCES gamification_ranks (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Estado en vivo del HUD gamificado Didaktikos por usuario';

-- 6.3 Libro mayor (ledger) de puntos XP ganados
CREATE TABLE IF NOT EXISTS gamification_xp_ledger (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  source_type ENUM('simulation_run', 'exam_completed', 'achievement_unlocked', 'timed_challenge', 'wiki_contribution', 'daily_streak') NOT NULL,
  reference_id BIGINT UNSIGNED NULL,
  xp_delta INT NOT NULL,
  coins_delta INT NOT NULL DEFAULT 0,
  reason_es VARCHAR(190) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_xp_ledger_user_time (user_id, created_at),
  CONSTRAINT fk_xp_ledger_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Bitácora auditable de otorgamiento de puntos XP y monedas Didaktikos';

-- 6.4 Catálogo de logros en 3 niveles (Bronce/Nivel 1, Plata/Nivel 2, Oro/Nivel 3)
CREATE TABLE IF NOT EXISTS achievements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  achievement_code VARCHAR(50) NOT NULL,
  family_slug VARCHAR(50) NOT NULL,
  tier_level TINYINT UNSIGNED NOT NULL COMMENT '1 = Nivel 1 (Bronce), 2 = Nivel 2 (Plata), 3 = Nivel 3 (Oro)',
  title_es VARCHAR(140) NOT NULL,
  title_en VARCHAR(140) NOT NULL,
  title_zh VARCHAR(140) NOT NULL,
  description_es VARCHAR(255) NOT NULL,
  xp_reward INT UNSIGNED NOT NULL DEFAULT 100,
  badge_svg_path VARCHAR(255) NOT NULL DEFAULT 'web/vendor/didaktikos/assets/svg/simbolos/medalla-nivel.svg',
  rule_condition_json LONGTEXT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_achievements_code (achievement_code),
  UNIQUE KEY uq_achievements_family_tier (family_slug, tier_level),
  CONSTRAINT chk_achievements_tier CHECK (tier_level BETWEEN 1 AND 3),
  CONSTRAINT chk_achievements_rule_json CHECK (JSON_VALID(rule_condition_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catálogo de logros gamificados Didaktikos estructurados en 3 niveles';

-- 6.5 Logros desbloqueados por usuario
CREATE TABLE IF NOT EXISTS user_achievements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  achievement_id BIGINT UNSIGNED NOT NULL,
  simulation_run_id BIGINT UNSIGNED NULL,
  unlocked_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_achievement (user_id, achievement_id),
  CONSTRAINT fk_user_ach_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_user_ach_achievement FOREIGN KEY (achievement_id) REFERENCES achievements (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_user_ach_sim_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Desbloqueos de medallas y logros de 3 niveles por alumno';

-- 6.6 Retos temporales / cronometrados
CREATE TABLE IF NOT EXISTS timed_challenges (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  challenge_code VARCHAR(40) NOT NULL,
  simulator_id BIGINT UNSIGNED NOT NULL,
  title_es VARCHAR(160) NOT NULL,
  description_es TEXT NOT NULL,
  target_rules_json LONGTEXT NOT NULL,
  xp_reward INT UNSIGNED NOT NULL DEFAULT 300,
  starts_at DATETIME(3) NOT NULL,
  ends_at DATETIME(3) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_timed_challenges_code (challenge_code),
  KEY idx_timed_challenges_window (starts_at, ends_at, is_active),
  CONSTRAINT fk_timed_challenges_sim FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_timed_challenges_json CHECK (JSON_VALID(target_rules_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Retos temporales semanales o mensuales del ecosistema Didaktikos';

-- 6.7 Participaciones de alumnos en retos temporales
CREATE TABLE IF NOT EXISTS challenge_participations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  challenge_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  simulation_run_id BIGINT UNSIGNED NULL,
  status ENUM('joined', 'completed', 'failed') NOT NULL DEFAULT 'joined',
  achieved_score DECIMAL(8,2) NULL,
  completed_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_challenge_user (challenge_id, user_id),
  CONSTRAINT fk_chal_part_challenge FOREIGN KEY (challenge_id) REFERENCES timed_challenges (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_chal_part_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_chal_part_run FOREIGN KEY (simulation_run_id) REFERENCES simulation_runs (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Participación y resultado de alumnos en retos temporales';

-- 6.8 Partidas guardadas (flujo "Nueva partida" / "Continuar partida" de Didaktikos)
CREATE TABLE IF NOT EXISTS saved_game_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  simulator_id BIGINT UNSIGNED NOT NULL,
  slot_number TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Ranura 1..5 de guardado',
  slot_title VARCHAR(120) NOT NULL,
  session_state ENUM('new_game', 'in_progress', 'completed') NOT NULL DEFAULT 'in_progress',
  progress_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  saved_state_json LONGTEXT NOT NULL COMMENT 'Estado serializado de cables, pack Ns/Np o campeonato E-Prix',
  last_played_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_saved_game_slot (user_id, simulator_id, slot_number),
  CONSTRAINT fk_saved_games_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_saved_games_sim FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_saved_games_json CHECK (JSON_VALID(saved_state_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Partidas guardadas para continuar prácticas o campeonatos en cualquier dispositivo';

-- 6.9 Cuadro de honor mensual e histórico (Leaderboard Didaktikos)
CREATE TABLE IF NOT EXISTS leaderboard_snapshots (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  period_type ENUM('monthly', 'semester', 'all_time') NOT NULL,
  period_key VARCHAR(20) NOT NULL COMMENT 'Ej. 2026-11, 2026-2, ALL',
  institution_id BIGINT UNSIGNED NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  rank_position INT UNSIGNED NOT NULL,
  xp_points INT UNSIGNED NOT NULL,
  medals_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  generated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_leaderboard_period_user (period_type, period_key, institution_id, user_id),
  KEY idx_leaderboard_rank (period_type, period_key, rank_position),
  CONSTRAINT fk_leaderboard_inst FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_leaderboard_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Cuadro de honor oficial mensual, semestral e histórico de Didaktikos';


-- =============================================================================
-- MÓDULO 7: PLANES DE PAGO, LICENCIAMIENTO Y FACTURACIÓN (11 tablas)
-- =============================================================================

-- 7.1 Catálogo de planes comerciales e institucionales
CREATE TABLE IF NOT EXISTS subscription_plans (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_code VARCHAR(40) NOT NULL COMMENT 'FREE_GUEST, STUDENT_PRO, COURSE_PASS, INST_TECNM',
  name_es VARCHAR(140) NOT NULL,
  name_en VARCHAR(140) NOT NULL,
  plan_type ENUM('free', 'individual_student', 'per_course', 'institutional_university') NOT NULL,
  billing_cycle ENUM('none', 'monthly', 'semester', 'annual', 'one_time') NOT NULL,
  price_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  currency_code CHAR(3) NOT NULL DEFAULT 'MXN',
  max_student_seats INT UNSIGNED NOT NULL DEFAULT 1,
  max_teacher_seats INT UNSIGNED NOT NULL DEFAULT 0,
  includes_offline_bundle TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_subscription_plans_code (plan_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Planes comerciales y licencias académicas por individuo, curso o universidad';

-- 7.2 Módulos y simuladores habilitados por plan (entitlements)
CREATE TABLE IF NOT EXISTS plan_module_entitlements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id BIGINT UNSIGNED NOT NULL,
  simulator_id BIGINT UNSIGNED NULL,
  course_id BIGINT UNSIGNED NULL,
  access_level ENUM('preview_only', 'full_interactive', 'exam_and_grading') NOT NULL DEFAULT 'full_interactive',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_plan_entitlements_plan (plan_id),
  CONSTRAINT fk_entitlements_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_entitlements_sim FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_entitlements_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Derechos de acceso a simuladores y cursos otorgados por cada plan';

-- 7.3 Cupones y becas de descuento
CREATE TABLE IF NOT EXISTS discount_coupons (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  coupon_code VARCHAR(40) NOT NULL,
  description VARCHAR(180) NOT NULL,
  discount_type ENUM('percentage', 'fixed_amount') NOT NULL DEFAULT 'percentage',
  discount_value DECIMAL(10,2) NOT NULL,
  max_redemptions INT UNSIGNED NULL,
  times_redeemed INT UNSIGNED NOT NULL DEFAULT 0,
  valid_from DATETIME(3) NOT NULL,
  valid_until DATETIME(3) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_discount_coupons_code (coupon_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Cupones promocionales y becas institucionales';

-- 7.4 Suscripciones activas e históricas (de un usuario o de una universidad completa)
CREATE TABLE IF NOT EXISTS subscriptions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  subscription_uuid CHAR(36) NOT NULL DEFAULT (UUID()),
  plan_id BIGINT UNSIGNED NOT NULL,
  subscriber_user_id BIGINT UNSIGNED NULL COMMENT 'Titular individual o administrador de cuenta',
  institution_id BIGINT UNSIGNED NULL COMMENT 'Universidad titular en planes institucionales',
  status ENUM('active', 'trialing', 'past_due', 'canceled', 'expired') NOT NULL DEFAULT 'active',
  contracted_student_seats INT UNSIGNED NOT NULL DEFAULT 1,
  contracted_teacher_seats INT UNSIGNED NOT NULL DEFAULT 0,
  starts_at DATETIME(3) NOT NULL,
  ends_at DATETIME(3) NOT NULL,
  auto_renew TINYINT(1) NOT NULL DEFAULT 1,
  canceled_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_subscriptions_uuid (subscription_uuid),
  KEY idx_subscriptions_inst_status (institution_id, status, ends_at),
  KEY idx_subscriptions_user_status (subscriber_user_id, status, ends_at),
  CONSTRAINT fk_subscriptions_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_subscriptions_user FOREIGN KEY (subscriber_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_subscriptions_inst FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Suscripciones individuales y convenios de licenciamiento universitario';

-- 7.5 Asignación y control de asientos de licencias institucionales (alumnos y docentes)
CREATE TABLE IF NOT EXISTS institutional_license_seats (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  subscription_id BIGINT UNSIGNED NOT NULL,
  assigned_user_id BIGINT UNSIGNED NOT NULL,
  seat_role ENUM('student', 'teacher') NOT NULL DEFAULT 'student',
  seat_status ENUM('active', 'revoked', 'expired') NOT NULL DEFAULT 'active',
  assigned_by_user_id BIGINT UNSIGNED NULL,
  assigned_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  revoked_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_license_seat_sub_user (subscription_id, assigned_user_id),
  KEY idx_license_seats_status (subscription_id, seat_role, seat_status),
  CONSTRAINT fk_seats_subscription FOREIGN KEY (subscription_id) REFERENCES subscriptions (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_seats_user FOREIGN KEY (assigned_user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_seats_assigner FOREIGN KEY (assigned_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Asignación individual de asientos dentro de una licencia universitaria';

-- 7.6 Catálogo de artículos de la sección COMPRAS in-app de Didaktikos
CREATE TABLE IF NOT EXISTS store_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_code VARCHAR(40) NOT NULL,
  item_category ENUM('course_pass', 'avatar_skin', 'kit_hardware_didactico', 'certification_exam', 'simulator_expansion') NOT NULL,
  name_es VARCHAR(140) NOT NULL,
  name_en VARCHAR(140) NOT NULL,
  name_zh VARCHAR(140) NOT NULL,
  price_mxn DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  price_coins INT UNSIGNED NULL COMMENT 'Precio alternativo en monedas ganadas por gamificación',
  stock_available INT UNSIGNED NULL COMMENT 'NULL = producto digital ilimitado',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_store_items_code (item_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Artículos físicos y digitales de la sección COMPRAS de Didaktikos';

-- 7.7 Órdenes de compra (suscripciones y compras in-app)
CREATE TABLE IF NOT EXISTS purchase_orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_folio VARCHAR(40) NOT NULL,
  buyer_user_id BIGINT UNSIGNED NOT NULL,
  institution_id BIGINT UNSIGNED NULL,
  subscription_id BIGINT UNSIGNED NULL,
  coupon_id BIGINT UNSIGNED NULL,
  order_status ENUM('pending', 'paid', 'canceled', 'refunded') NOT NULL DEFAULT 'pending',
  subtotal_amount DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  tax_iva_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'MXN',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_purchase_orders_folio (order_folio),
  KEY idx_purchase_orders_buyer (buyer_user_id, order_status),
  CONSTRAINT fk_orders_buyer FOREIGN KEY (buyer_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_orders_inst FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_orders_sub FOREIGN KEY (subscription_id) REFERENCES subscriptions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_orders_coupon FOREIGN KEY (coupon_id) REFERENCES discount_coupons (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Órdenes de compra comerciales, institucionales e in-app';

-- 7.8 Líneas de detalle de órdenes de compra
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  store_item_id BIGINT UNSIGNED NULL,
  plan_id BIGINT UNSIGNED NULL,
  description VARCHAR(190) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES purchase_orders (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_store FOREIGN KEY (store_item_id) REFERENCES store_items (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Partidas individuales dentro de una orden de compra';

-- 7.9 Transacciones y pagos (referencias tokenizadas a pasarela externa, sin datos de tarjeta)
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  payment_gateway ENUM('stripe', 'mercadopago', 'openpay', 'spei_transfer', 'manual_institutional', 'didaktikos_coins') NOT NULL,
  gateway_transaction_ref VARCHAR(120) NOT NULL COMMENT 'ID de referencia en pasarela externa; jamás almacena PAN ni CVV',
  payment_method_type ENUM('card_tokenized', 'spei', 'oxxo_cash', 'institutional_po', 'in_app_coins') NOT NULL,
  payment_status ENUM('pending', 'succeeded', 'failed', 'refunded') NOT NULL DEFAULT 'succeeded',
  amount_paid DECIMAL(10,2) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'MXN',
  card_last4 CHAR(4) NULL,
  paid_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_payments_gateway_ref (payment_gateway, gateway_transaction_ref),
  KEY idx_payments_order_status (order_id, payment_status),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES purchase_orders (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Pagos verificados con referencia externa tokenizada cumpliendo PCI-DSS';

-- 7.10 Facturación electrónica (CFDI 4.0 / comprobantes fiscales)
CREATE TABLE IF NOT EXISTS invoices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  payment_id BIGINT UNSIGNED NOT NULL,
  invoice_folio VARCHAR(40) NOT NULL,
  cfdi_uuid CHAR(36) NULL COMMENT 'Folio fiscal UUID del timbre SAT',
  receiver_rfc VARCHAR(13) NOT NULL,
  receiver_legal_name VARCHAR(190) NOT NULL,
  receiver_tax_regime VARCHAR(10) NOT NULL DEFAULT '601',
  cfdi_use_code VARCHAR(10) NOT NULL DEFAULT 'G03',
  xml_url VARCHAR(255) NULL,
  pdf_url VARCHAR(255) NULL,
  issued_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_invoices_payment (payment_id),
  UNIQUE KEY uq_invoices_folio (invoice_folio),
  UNIQUE KEY uq_invoices_cfdi_uuid (cfdi_uuid),
  CONSTRAINT fk_invoices_payment FOREIGN KEY (payment_id) REFERENCES payments (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Facturas fiscales asociadas a pagos de suscripciones o compras';

-- 7.11 Control de cumplimiento de licencia híbrida (§22: GPL-3.0-only AND LicenseRef-HEUL-1.0 y Art. 109 LFDA)
CREATE TABLE IF NOT EXISTS license_agreements_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  spdx_identifier VARCHAR(80) NOT NULL DEFAULT 'GPL-3.0-only AND LicenseRef-HEUL-1.0',
  agreement_type ENUM('end_user_adhesion_heul_v1', 'contributor_public_domain_lfda_art109', 'institutional_non_appropriation_art83') NOT NULL,
  related_course_version_id BIGINT UNSIGNED NULL,
  related_wiki_version_id BIGINT UNSIGNED NULL,
  agreement_text_sha256 CHAR(64) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  accepted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_license_log_user_type (user_id, agreement_type),
  CONSTRAINT fk_license_log_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_license_log_cver FOREIGN KEY (related_course_version_id) REFERENCES course_versions (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_license_log_wver FOREIGN KEY (related_wiki_version_id) REFERENCES wiki_article_versions (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Evidencia contractual de adhesión a GPL v3 + HEUL v1.0 y cesión de aportes (LFDA Arts. 83 y 109)';


-- =============================================================================
-- MÓDULO 8: OPERACIÓN, MANTENIMIENTO Y AUDITORÍA (6 tablas)
-- =============================================================================

-- 8.1 Bitácora de auditoría inmutable (quién cambió qué, antes/después, IP, timestamp)
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_user_id BIGINT UNSIGNED NULL,
  actor_role_code VARCHAR(50) NULL,
  action_code VARCHAR(80) NOT NULL COMMENT 'Ej. COURSE_VERSION_PUBLISHED, GRADE_OVERRIDE, SEAT_ASSIGNED, FEATURE_FLAG_TOGGLED',
  target_table VARCHAR(80) NOT NULL,
  target_record_id VARCHAR(64) NOT NULL,
  before_state_json LONGTEXT NULL,
  after_state_json LONGTEXT NULL,
  ip_address VARCHAR(45) NOT NULL,
  user_agent VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_audit_logs_target (target_table, target_record_id, created_at),
  KEY idx_audit_logs_actor (actor_user_id, created_at),
  CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_audit_before_json CHECK (before_state_json IS NULL OR JSON_VALID(before_state_json)),
  CONSTRAINT chk_audit_after_json CHECK (after_state_json IS NULL OR JSON_VALID(after_state_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Bitácora de auditoría de cambios críticos del sistema';

-- 8.2 Tickets y reportes de mantenimiento técnico / soporte
CREATE TABLE IF NOT EXISTS maintenance_tickets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_code VARCHAR(30) NOT NULL,
  reported_by_user_id BIGINT UNSIGNED NOT NULL,
  assigned_to_user_id BIGINT UNSIGNED NULL COMMENT 'Personal con rol Mantenimiento',
  simulator_id BIGINT UNSIGNED NULL,
  category ENUM('simulator_physics_bug', 'ui_i18n_issue', 'citation_discrepancy', 'auth_access', 'billing_seat', 'infrastructure_db') NOT NULL,
  priority ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
  status ENUM('open', 'in_progress', 'resolved', 'closed') NOT NULL DEFAULT 'open',
  subject VARCHAR(190) NOT NULL,
  description TEXT NOT NULL,
  resolution_notes TEXT NULL,
  resolved_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_maintenance_tickets_code (ticket_code),
  KEY idx_maintenance_tickets_status (status, priority, assigned_to_user_id),
  CONSTRAINT fk_tickets_reporter FOREIGN KEY (reported_by_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_tickets_assignee FOREIGN KEY (assigned_to_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_tickets_simulator FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tickets de soporte y mantenimiento correctivo/preventivo';

-- 8.3 Ventanas de mantenimiento programado
CREATE TABLE IF NOT EXISTS maintenance_windows (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  window_code VARCHAR(30) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  affected_modules_json LONGTEXT NOT NULL,
  status ENUM('scheduled', 'active', 'completed', 'canceled') NOT NULL DEFAULT 'scheduled',
  scheduled_start_at DATETIME(3) NOT NULL,
  scheduled_end_at DATETIME(3) NOT NULL,
  created_by_user_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_maintenance_windows_code (window_code),
  CONSTRAINT fk_maint_windows_creator FOREIGN KEY (created_by_user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_maint_windows_json CHECK (JSON_VALID(affected_modules_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Ventanas de mantenimiento programado del servidor y contenedores';

-- 8.4 Estado de salud de módulos y pruebas automáticas (verify-site.mjs / browser-test.mjs)
CREATE TABLE IF NOT EXISTS system_health_checks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  simulator_id BIGINT UNSIGNED NULL,
  check_suite ENUM('verify_site_static', 'browser_test_e2e', 'audit_citations', 'battery_validation_v1_v7', 'eprix_physics_tests', 'mariadb_replica_check') NOT NULL,
  health_status ENUM('healthy', 'degraded', 'outage') NOT NULL DEFAULT 'healthy',
  assertions_passed SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  assertions_failed SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  latency_ms INT UNSIGNED NOT NULL DEFAULT 0,
  report_details_json LONGTEXT NULL,
  checked_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_health_checks_suite_time (check_suite, checked_at),
  CONSTRAINT fk_health_checks_sim FOREIGN KEY (simulator_id) REFERENCES sim_catalog (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_health_checks_json CHECK (report_details_json IS NULL OR JSON_VALID(report_details_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Monitoreo de salud técnica de simuladores, pruebas E2E y base de datos';

-- 8.5 Feature Flags (control operativo sin redespliegue)
CREATE TABLE IF NOT EXISTS feature_flags (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  flag_key VARCHAR(80) NOT NULL,
  description VARCHAR(255) NOT NULL,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  rollout_rules_json LONGTEXT NULL COMMENT 'Reglas por institución, rol o porcentaje',
  updated_by_user_id BIGINT UNSIGNED NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_feature_flags_key (flag_key),
  CONSTRAINT fk_feature_flags_updater FOREIGN KEY (updated_by_user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_feature_flags_json CHECK (rollout_rules_json IS NULL OR JSON_VALID(rollout_rules_json))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Interruptores operativos (feature flags) gestionados por el rol Mantenimiento';

-- 8.6 Registro de respaldos y migraciones de esquema
CREATE TABLE IF NOT EXISTS schema_migrations_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  migration_version VARCHAR(40) NOT NULL,
  script_filename VARCHAR(160) NOT NULL,
  checksum_sha256 CHAR(64) NOT NULL,
  backup_file_reference VARCHAR(255) NULL,
  executed_by VARCHAR(100) NOT NULL,
  execution_time_ms INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('applied', 'rolled_back', 'failed') NOT NULL DEFAULT 'applied',
  applied_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_schema_migrations_ver (migration_version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Control de versiones de esquema SQL y respaldos mariadb-dump asociados';

SET FOREIGN_KEY_CHECKS = 1;


-- =============================================================================
-- VISTAS ANALÍTICAS ESENCIALES (5 Vistas de Negocio y Académicas)
-- =============================================================================

-- Vista 1: Boleta consolidada del alumno (exámenes + prácticas con rúbrica + simulaciones + acta)
CREATE OR REPLACE VIEW vw_student_consolidated_report_card AS
SELECT
  e.id AS enrollment_id,
  i.code AS institution_code,
  c.name AS campus_name,
  at.term_code,
  cg.group_code,
  cr.code AS course_code,
  cr.title_es AS course_title,
  u.username AS student_username,
  up.display_name AS student_name,
  up.student_enrollment_code AS matricula,
  t_up.display_name AS evaluator_teacher_name,
  e.academic_status,
  e.progress_pct,
  COUNT(DISTINCT ea.id) AS exam_attempts_count,
  COALESCE(MAX(COALESCE(ea.teacher_override_score_pct, ea.auto_score_pct)), 0.00) AS best_exam_score,
  COUNT(DISTINCT ls.id) AS lab_submissions_count,
  COALESCE(AVG(ls.total_rubric_score), 0.00) AS avg_lab_rubric_score,
  fgr.final_weighted_grade,
  fgr.passed,
  fgr.acta_folio
FROM enrollments e
JOIN course_groups cg ON cg.id = e.group_id
JOIN academic_terms at ON at.id = cg.term_id
JOIN campuses c ON c.id = cg.campus_id
JOIN institutions i ON i.id = c.institution_id
JOIN courses cr ON cr.id = cg.course_id
JOIN users u ON u.id = e.student_user_id
JOIN user_profiles up ON up.user_id = u.id
JOIN user_profiles t_up ON t_up.user_id = cg.evaluator_teacher_id
LEFT JOIN eval_attempts ea ON ea.enrollment_id = e.id AND ea.status = 'submitted'
LEFT JOIN lab_submissions ls ON ls.enrollment_id = e.id AND ls.submission_status = 'graded'
LEFT JOIN final_grade_records fgr ON fgr.enrollment_id = e.id
WHERE e.deleted_at IS NULL
GROUP BY
  e.id, i.code, c.name, at.term_code, cg.group_code, cr.code, cr.title_es,
  u.username, up.display_name, up.student_enrollment_code, t_up.display_name,
  e.academic_status, e.progress_pct, fgr.final_weighted_grade, fgr.passed, fgr.acta_folio;

-- Vista 2: Ranking oficial E-Prix (solo corridas válidas sin DNF y con ledger energético dentro de ±2%)
CREATE OR REPLACE VIEW vw_eprix_global_leaderboard AS
SELECT
  cir.circuit_code,
  cir.name_es AS circuit_name,
  pre.preset_code,
  pre.display_name AS car_name,
  plat.platform_code,
  chem.chem_code,
  u.username,
  up.display_name AS driver_name,
  ed.prng_seed,
  ed.laps_completed,
  ed.total_race_time_ms,
  ROUND(ed.total_race_time_ms / 1000.0, 3) AS total_race_time_s,
  ed.finish_position,
  ed.final_soc_pct,
  ed.max_temp_c,
  ed.energy_ledger_error_pct,
  sr.started_at AS raced_at
FROM sim_run_eprix_details ed
JOIN simulation_runs sr ON sr.id = ed.simulation_run_id
JOIN eprix_circuits cir ON cir.id = ed.circuit_id
JOIN eprix_car_presets pre ON pre.id = ed.car_preset_id
JOIN eprix_platforms plat ON plat.id = pre.platform_id
JOIN sim_chemistries chem ON chem.id = pre.chemistry_id
JOIN users u ON u.id = sr.user_id
JOIN user_profiles up ON up.user_id = u.id
WHERE ed.is_dnf = 0
  AND ABS(ed.energy_ledger_error_pct) <= 2.000;

-- Vista 3: Utilización de licencias y asientos por universidad
CREATE OR REPLACE VIEW vw_university_license_utilization AS
SELECT
  i.code AS institution_code,
  i.name AS institution_name,
  sp.plan_code,
  sp.name_es AS plan_name,
  s.id AS subscription_id,
  s.status AS subscription_status,
  s.starts_at,
  s.ends_at,
  s.contracted_student_seats,
  SUM(CASE WHEN ils.seat_role = 'student' AND ils.seat_status = 'active' THEN 1 ELSE 0 END) AS active_student_seats,
  s.contracted_student_seats - SUM(CASE WHEN ils.seat_role = 'student' AND ils.seat_status = 'active' THEN 1 ELSE 0 END) AS remaining_student_seats,
  s.contracted_teacher_seats,
  SUM(CASE WHEN ils.seat_role = 'teacher' AND ils.seat_status = 'active' THEN 1 ELSE 0 END) AS active_teacher_seats,
  s.contracted_teacher_seats - SUM(CASE WHEN ils.seat_role = 'teacher' AND ils.seat_status = 'active' THEN 1 ELSE 0 END) AS remaining_teacher_seats
FROM subscriptions s
JOIN institutions i ON i.id = s.institution_id
JOIN subscription_plans sp ON sp.id = s.plan_id
LEFT JOIN institutional_license_seats ils ON ils.subscription_id = s.id
GROUP BY
  i.code, i.name, sp.plan_code, sp.name_es, s.id, s.status,
  s.starts_at, s.ends_at, s.contracted_student_seats, s.contracted_teacher_seats;

-- Vista 4: Linaje editorial del CMS (versiones de cursos y wiki creadas por Usuarios Mayores)
CREATE OR REPLACE VIEW vw_cms_editorial_lineage AS
SELECT
  'course_version' AS content_kind,
  c.code AS item_code,
  c.title_es AS item_title,
  cv.version_label,
  cv.editorial_status,
  au.username AS author_username,
  aup.display_name AS author_name,
  ru.username AS reviewer_username,
  cv.changelog_summary AS changelog,
  cv.published_at,
  cv.created_at
FROM course_versions cv
JOIN courses c ON c.id = cv.course_id
JOIN users au ON au.id = cv.author_user_id
JOIN user_profiles aup ON aup.user_id = au.id
LEFT JOIN users ru ON ru.id = cv.reviewer_user_id
UNION ALL
SELECT
  'wiki_article_version' AS content_kind,
  wa.article_code AS item_code,
  wav.title AS item_title,
  wav.version_label,
  wav.editorial_status,
  au.username AS author_username,
  aup.display_name AS author_name,
  ru.username AS reviewer_username,
  wav.changelog_note AS changelog,
  wav.published_at,
  wav.created_at
FROM wiki_article_versions wav
JOIN wiki_articles wa ON wa.id = wav.wiki_article_id
JOIN users au ON au.id = wav.author_user_id
JOIN user_profiles aup ON aup.user_id = au.id
LEFT JOIN users ru ON ru.id = wav.reviewer_user_id;

-- Vista 5: Alertas de integridad en evaluaciones (detección de infracciones y exámenes anulados)
CREATE OR REPLACE VIEW vw_exam_integrity_alerts AS
SELECT
  ea.attempt_code,
  ex.exam_code,
  ex.title AS exam_title,
  u.username AS student_username,
  up.display_name AS student_name,
  ea.status AS attempt_status,
  ea.infractions_count,
  ex.max_infractions,
  GROUP_CONCAT(CONCAT('#', eai.infraction_number, ':', eai.infraction_type, '@Q', eai.question_order) ORDER BY eai.infraction_number SEPARATOR ' | ') AS infractions_trail,
  ea.started_at,
  ea.finished_at
FROM eval_attempts ea
JOIN eval_exams ex ON ex.id = ea.exam_id
JOIN users u ON u.id = ea.student_user_id
JOIN user_profiles up ON up.user_id = u.id
LEFT JOIN eval_attempt_infractions eai ON eai.attempt_id = ea.id
WHERE ea.infractions_count > 0 OR ea.status = 'voided_by_infractions'
GROUP BY
  ea.id, ea.attempt_code, ex.exam_code, ex.title, u.username,
  up.display_name, ea.status, ea.infractions_count, ex.max_infractions,
  ea.started_at, ea.finished_at;

-- ============================================================================
-- AMPLIACIÓN v2.6.0 · MÓDULO PROFESOR MULTI-UNIVERSIDAD E INVITACIONES QR
-- ============================================================================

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

CREATE TABLE IF NOT EXISTS group_invite_links (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_id BIGINT UNSIGNED NOT NULL,
  created_by_teacher_id BIGINT UNSIGNED NOT NULL,
  token CHAR(36) NOT NULL,
  join_code VARCHAR(16) NOT NULL,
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

CREATE OR REPLACE VIEW vw_eval_bank_v2_status AS
SELECT
  q.bank_version,
  COALESCE(q.question_type, q.question_kind) AS tipo,
  COUNT(*) AS reactivos,
  SUM(q.correct_count) AS marcas_esperadas,
  SUM(CASE WHEN q.media_path IS NOT NULL THEN 1 ELSE 0 END) AS con_imagen,
  SUM(CASE WHEN q.is_active = 1 THEN 1 ELSE 0 END) AS activos
FROM eval_questions q
GROUP BY q.bank_version, COALESCE(q.question_type, q.question_kind);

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
