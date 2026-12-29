-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- Esquema actual (sin datos) de la base 'simulador' · Didaktikos v3.3.0
/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.20-12.3.4-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: simulador
-- ------------------------------------------------------
-- Server version	12.3.4-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `academic_programs`
--

DROP TABLE IF EXISTS `academic_programs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `academic_programs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `institution_id` bigint(20) unsigned NOT NULL,
  `plan_code` varchar(40) NOT NULL COMMENT 'Ej. IIND-2010-227, ISIC-2010-224, IEME-2010-210',
  `name` varchar(180) NOT NULL,
  `degree_level` enum('bachelor_engineering','specialty_module','continuing_education','master') NOT NULL DEFAULT 'bachelor_engineering',
  `specialty_code` varchar(60) DEFAULT NULL COMMENT 'Ej. IINE-MA-2023-01, ISIE-DAM-2016-01, AUC/AUD-2022, ISIE-SEM-2026-02',
  `specialty_name` varchar(180) DEFAULT NULL,
  `total_subjects` smallint(5) unsigned NOT NULL DEFAULT 46,
  `specialty_credits` smallint(5) unsigned NOT NULL DEFAULT 26,
  `citation_anchor` varchar(80) DEFAULT NULL COMMENT 'Ej. [F7·p118], [G11], [G13]',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_programs_inst_plan_spec` (`institution_id`,`plan_code`,`specialty_code`),
  KEY `idx_programs_plan_code` (`plan_code`),
  CONSTRAINT `fk_programs_institution` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Carreras, planes de estudio y especialidades (§10 Conocimiento acumulado)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `academic_terms`
--

DROP TABLE IF EXISTS `academic_terms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `academic_terms` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `institution_id` bigint(20) unsigned NOT NULL,
  `term_code` varchar(30) NOT NULL COMMENT 'Ej. 2026-2, SEM-ITP-2026',
  `name` varchar(120) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `is_current` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_terms_inst_code` (`institution_id`,`term_code`),
  CONSTRAINT `fk_terms_institution` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_terms_dates` CHECK (`end_date` >= `start_date`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Periodos escolares semestrales o de seminario intensivo';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `achievements`
--

DROP TABLE IF EXISTS `achievements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `achievements` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `achievement_code` varchar(50) NOT NULL,
  `family_slug` varchar(50) NOT NULL,
  `tier_level` tinyint(3) unsigned NOT NULL COMMENT '1 = Nivel 1 (Bronce), 2 = Nivel 2 (Plata), 3 = Nivel 3 (Oro)',
  `title_es` varchar(140) NOT NULL,
  `title_en` varchar(140) NOT NULL,
  `title_zh` varchar(140) NOT NULL,
  `description_es` varchar(255) NOT NULL,
  `xp_reward` int(10) unsigned NOT NULL DEFAULT 100,
  `badge_svg_path` varchar(255) NOT NULL DEFAULT 'web/vendor/didaktikos/assets/svg/simbolos/medalla-nivel.svg',
  `rule_condition_json` longtext NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_achievements_code` (`achievement_code`),
  UNIQUE KEY `uq_achievements_family_tier` (`family_slug`,`tier_level`),
  CONSTRAINT `chk_achievements_tier` CHECK (`tier_level` between 1 and 3),
  CONSTRAINT `chk_achievements_rule_json` CHECK (json_valid(`rule_condition_json`))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo de logros gamificados Didaktikos estructurados en 3 niveles';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `area_interest_signups`
--

DROP TABLE IF EXISTS `area_interest_signups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `area_interest_signups` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `subject_area_id` bigint(20) unsigned NOT NULL,
  `email` varchar(190) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `locale` varchar(8) NOT NULL DEFAULT 'es',
  `consent_at` datetime(3) NOT NULL,
  `source` varchar(80) NOT NULL DEFAULT 'index.html',
  `ip_hash` char(64) NOT NULL COMMENT 'SHA-256 del IP cliente para control anti-abuso sin guardar IP en claro',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_area_interest_area_email` (`subject_area_id`,`email`),
  KEY `idx_area_interest_ip_created` (`ip_hash`,`created_at`),
  KEY `idx_area_interest_user` (`user_id`),
  CONSTRAINT `fk_area_interest_area` FOREIGN KEY (`subject_area_id`) REFERENCES `subject_areas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_area_interest_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Registros públicos de interés por área tecnológica con consentimiento explícito';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `actor_user_id` bigint(20) unsigned DEFAULT NULL,
  `actor_role_code` varchar(50) DEFAULT NULL,
  `action_code` varchar(80) NOT NULL COMMENT 'Ej. COURSE_VERSION_PUBLISHED, GRADE_OVERRIDE, SEAT_ASSIGNED, FEATURE_FLAG_TOGGLED',
  `target_table` varchar(80) NOT NULL,
  `target_record_id` varchar(64) NOT NULL,
  `before_state_json` longtext DEFAULT NULL,
  `after_state_json` longtext DEFAULT NULL,
  `ip_address` varchar(45) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_audit_logs_target` (`target_table`,`target_record_id`,`created_at`),
  KEY `idx_audit_logs_actor` (`actor_user_id`,`created_at`),
  CONSTRAINT `fk_audit_logs_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_audit_before_json` CHECK (`before_state_json` is null or json_valid(`before_state_json`)),
  CONSTRAINT `chk_audit_after_json` CHECK (`after_state_json` is null or json_valid(`after_state_json`))
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bitácora de auditoría de cambios críticos del sistema';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `auth_access_logs`
--

DROP TABLE IF EXISTS `auth_access_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_access_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `attempted_username` varchar(190) NOT NULL,
  `event_type` enum('login_success','login_failed','logout','oauth_login','session_expired','gate_redirect','account_locked') NOT NULL,
  `auth_provider` varchar(40) NOT NULL DEFAULT 'local',
  `requested_path` varchar(255) DEFAULT NULL COMMENT 'Ruta protegida solicitada (hub.html, web/index.html, eval/index.html, etc.)',
  `ip_address` varchar(45) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `failure_code` varchar(60) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_auth_logs_user_time` (`user_id`,`created_at`),
  KEY `idx_auth_logs_event_time` (`event_type`,`created_at`),
  CONSTRAINT `fk_auth_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bitácora de auditoría de autenticación y puertas de acceso';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `campuses`
--

DROP TABLE IF EXISTS `campuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `campuses` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `institution_id` bigint(20) unsigned NOT NULL,
  `code` varchar(40) NOT NULL,
  `name` varchar(160) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state_region` varchar(100) NOT NULL,
  `country_code` char(2) NOT NULL DEFAULT 'MX',
  `address_line` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_campuses_code` (`code`),
  KEY `idx_campuses_institution` (`institution_id`),
  CONSTRAINT `fk_campuses_institution` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Planteles o sedes físicas de cada institución universitaria';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `challenge_participations`
--

DROP TABLE IF EXISTS `challenge_participations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `challenge_participations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `challenge_id` bigint(20) unsigned NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `simulation_run_id` bigint(20) unsigned DEFAULT NULL,
  `status` enum('joined','completed','failed') NOT NULL DEFAULT 'joined',
  `achieved_score` decimal(8,2) DEFAULT NULL,
  `completed_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_challenge_user` (`challenge_id`,`user_id`),
  KEY `fk_chal_part_user` (`user_id`),
  KEY `fk_chal_part_run` (`simulation_run_id`),
  CONSTRAINT `fk_chal_part_challenge` FOREIGN KEY (`challenge_id`) REFERENCES `timed_challenges` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_chal_part_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_chal_part_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Participación y resultado de alumnos en retos temporales';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `citation_sources`
--

DROP TABLE IF EXISTS `citation_sources`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `citation_sources` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `source_code` varchar(15) NOT NULL COMMENT 'F1 a F50',
  `title` varchar(255) NOT NULL,
  `source_layer` enum('fuente','analisis','didactica') NOT NULL DEFAULT 'fuente' COMMENT 'Tres capas de §1.2',
  `author_or_origin` varchar(160) NOT NULL DEFAULT 'Dr. Liu Xinlei / UTS / Proyecto ITZ',
  `volume_info` varchar(80) NOT NULL COMMENT 'Ej. 41 diapositivas, 69 diapositivas + PDF',
  `usage_scope` varchar(255) NOT NULL,
  `default_confidence` enum('A','B','C') NOT NULL DEFAULT 'A',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_citation_sources_code` (`source_code`)
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo de fuentes verificables F1..F50 para trazabilidad de citas [F#·s##]';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `content_reviews`
--

DROP TABLE IF EXISTS `content_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `content_reviews` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `target_type` enum('course','wiki_article','simulator') NOT NULL,
  `course_id` bigint(20) unsigned DEFAULT NULL,
  `wiki_article_id` bigint(20) unsigned DEFAULT NULL,
  `simulator_id` bigint(20) unsigned DEFAULT NULL,
  `rating_stars` tinyint(3) unsigned NOT NULL COMMENT '1 a 5 estrellas',
  `review_comment` text DEFAULT NULL,
  `is_verified_student` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_content_reviews_course` (`course_id`,`rating_stars`),
  KEY `idx_content_reviews_wiki` (`wiki_article_id`,`rating_stars`),
  KEY `fk_reviews_user` (`user_id`),
  KEY `fk_reviews_sim` (`simulator_id`),
  CONSTRAINT `fk_reviews_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_sim` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_wiki` FOREIGN KEY (`wiki_article_id`) REFERENCES `wiki_articles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_reviews_stars` CHECK (`rating_stars` between 1 and 5)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Valoraciones por estrellas y retroalimentación de alumnos y docentes';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_group_teachers`
--

DROP TABLE IF EXISTS `course_group_teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_group_teachers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `group_id` bigint(20) unsigned NOT NULL,
  `teacher_user_id` bigint(20) unsigned NOT NULL,
  `assignment_role` enum('titular','cotitular','evaluador_invitado') NOT NULL DEFAULT 'cotitular',
  `assigned_by_user_id` bigint(20) unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cgt_group_teacher` (`group_id`,`teacher_user_id`),
  KEY `idx_cgt_teacher_active` (`teacher_user_id`,`is_active`),
  KEY `fk_cgt_assigned_by` (`assigned_by_user_id`),
  CONSTRAINT `fk_cgt_assigned_by` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_cgt_group` FOREIGN KEY (`group_id`) REFERENCES `course_groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cgt_teacher` FOREIGN KEY (`teacher_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AsignaciÃ³n multi-docente a grupos escolares';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_groups`
--

DROP TABLE IF EXISTS `course_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_groups` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `term_id` bigint(20) unsigned NOT NULL,
  `campus_id` bigint(20) unsigned NOT NULL,
  `course_id` bigint(20) unsigned NOT NULL,
  `pinned_course_version_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Versión del curso congelada para la cohorte',
  `evaluator_teacher_id` bigint(20) unsigned NOT NULL COMMENT 'Profesor evaluador titular del grupo',
  `group_code` varchar(40) NOT NULL COMMENT 'Ej. ITZ-NEV-2026-A, ITP-SEM-2026-01',
  `name` varchar(150) NOT NULL,
  `schedule_summary` varchar(160) DEFAULT NULL,
  `max_students` smallint(5) unsigned NOT NULL DEFAULT 40,
  `group_status` enum('planned','open','in_progress','grading','closed') NOT NULL DEFAULT 'in_progress',
  `allow_self_enroll` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 = permite inscripciÃ³n vÃ­a QR o enlace de invitaciÃ³n',
  `default_invite_expires_days` smallint(5) unsigned NOT NULL DEFAULT 30 COMMENT 'Vigencia por defecto en dÃ­as para nuevos enlaces de invitaciÃ³n',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_course_groups_code` (`term_id`,`group_code`),
  KEY `idx_course_groups_teacher` (`evaluator_teacher_id`,`group_status`),
  KEY `idx_course_groups_course` (`course_id`,`campus_id`),
  KEY `fk_groups_campus` (`campus_id`),
  KEY `fk_groups_version` (`pinned_course_version_id`),
  CONSTRAINT `fk_groups_campus` FOREIGN KEY (`campus_id`) REFERENCES `campuses` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_groups_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_groups_teacher` FOREIGN KEY (`evaluator_teacher_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_groups_term` FOREIGN KEY (`term_id`) REFERENCES `academic_terms` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_groups_version` FOREIGN KEY (`pinned_course_version_id`) REFERENCES `course_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Grupos o cohortes escolares gestionados por un Profesor Evaluador';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_modules`
--

DROP TABLE IF EXISTS `course_modules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_modules` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `course_version_id` bigint(20) unsigned NOT NULL,
  `module_number` tinyint(3) unsigned NOT NULL COMMENT '1..10 en Electromovilidad',
  `module_code` varchar(30) NOT NULL COMMENT 'Ej. NEV-M01..NEV-M10',
  `title_es` varchar(190) NOT NULL,
  `title_en` varchar(190) DEFAULT NULL,
  `title_zh` varchar(190) DEFAULT NULL,
  `description_es` text NOT NULL,
  `primary_citation_source_id` bigint(20) unsigned DEFAULT NULL,
  `estimated_minutes` smallint(5) unsigned NOT NULL DEFAULT 180,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_course_modules_ver_num` (`course_version_id`,`module_number`),
  UNIQUE KEY `uq_course_modules_ver_code` (`course_version_id`,`module_code`),
  KEY `fk_course_modules_source` (`primary_citation_source_id`),
  CONSTRAINT `fk_course_modules_source` FOREIGN KEY (`primary_citation_source_id`) REFERENCES `citation_sources` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_course_modules_version` FOREIGN KEY (`course_version_id`) REFERENCES `course_versions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Módulos temáticos dentro de una versión de curso';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `course_versions`
--

DROP TABLE IF EXISTS `course_versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_versions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `course_id` bigint(20) unsigned NOT NULL,
  `version_number` int(10) unsigned NOT NULL COMMENT 'Secuencia entera 1, 2, 3...',
  `version_label` varchar(20) NOT NULL COMMENT 'SemVer ej. 1.0.0, 1.1.0, 2.0.0',
  `editorial_status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'draft',
  `parent_version_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Versión base sobre la que se corrigió o aumentó el curso',
  `author_user_id` bigint(20) unsigned NOT NULL COMMENT 'Usuario Mayor / Aportador que elaboró esta revisión',
  `reviewer_user_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Profesor evaluador o administrador que aprobó la publicación',
  `summary_es` text NOT NULL,
  `summary_en` text DEFAULT NULL,
  `summary_zh` text DEFAULT NULL,
  `changelog_summary` text NOT NULL COMMENT 'Detalle de qué se corrigió, amplió o actualizó en esta versión',
  `citation_anchors_json` longtext DEFAULT NULL COMMENT 'Lista JSON de fuentes [F#·s##] incorporadas en la versión',
  `i18n_payload_json` longtext DEFAULT NULL,
  `submitted_for_review_at` datetime(3) DEFAULT NULL,
  `approved_at` datetime(3) DEFAULT NULL,
  `published_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_course_versions_label` (`course_id`,`version_label`),
  UNIQUE KEY `uq_course_versions_num` (`course_id`,`version_number`),
  KEY `idx_course_versions_status` (`course_id`,`editorial_status`),
  KEY `idx_course_versions_author` (`author_user_id`,`editorial_status`),
  KEY `fk_course_versions_parent` (`parent_version_id`),
  KEY `fk_course_versions_reviewer` (`reviewer_user_id`),
  CONSTRAINT `fk_course_versions_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_course_versions_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_course_versions_parent` FOREIGN KEY (`parent_version_id`) REFERENCES `course_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_course_versions_reviewer` FOREIGN KEY (`reviewer_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_course_versions_citations_json` CHECK (`citation_anchors_json` is null or json_valid(`citation_anchors_json`)),
  CONSTRAINT `chk_course_versions_i18n_json` CHECK (`i18n_payload_json` is null or json_valid(`i18n_payload_json`))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historial de versiones editoriales de cursos (flujo draft -> in_review -> approved -> published)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `courses`
--

DROP TABLE IF EXISTS `courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `public_id` char(36) NOT NULL DEFAULT uuid(),
  `subject_area_id` bigint(20) unsigned NOT NULL,
  `curricula_subject_id` bigint(20) unsigned DEFAULT NULL,
  `code` varchar(60) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `title_es` varchar(190) NOT NULL,
  `title_en` varchar(190) NOT NULL,
  `title_zh` varchar(190) NOT NULL,
  `difficulty_rank_code` enum('novato','principiante','intermedio','avanzado','experto') NOT NULL DEFAULT 'intermedio',
  `estimated_hours` smallint(5) unsigned NOT NULL DEFAULT 40,
  `spdx_license` varchar(80) NOT NULL DEFAULT 'GPL-3.0-only AND LicenseRef-HEUL-1.0',
  `published_version_id` bigint(20) unsigned DEFAULT NULL COMMENT 'FK diferida hacia course_versions(id) actualmente publicada',
  `created_by_user_id` bigint(20) unsigned NOT NULL COMMENT 'Autor original o Usuario Mayor creador',
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_courses_public_id` (`public_id`),
  UNIQUE KEY `uq_courses_code` (`code`),
  UNIQUE KEY `uq_courses_slug` (`slug`),
  KEY `idx_courses_area` (`subject_area_id`,`deleted_at`),
  KEY `fk_courses_curricula` (`curricula_subject_id`),
  KEY `fk_courses_creator` (`created_by_user_id`),
  KEY `fk_courses_published_version` (`published_version_id`),
  CONSTRAINT `fk_courses_area` FOREIGN KEY (`subject_area_id`) REFERENCES `subject_areas` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_courses_creator` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_courses_curricula` FOREIGN KEY (`curricula_subject_id`) REFERENCES `curricula_subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_courses_published_version` FOREIGN KEY (`published_version_id`) REFERENCES `course_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Cursos maestros del ecosistema Didaktikos y Electromovilidad';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `curricula_subjects`
--

DROP TABLE IF EXISTS `curricula_subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `curricula_subjects` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `program_id` bigint(20) unsigned NOT NULL,
  `subject_code` varchar(30) NOT NULL COMMENT 'Ej. SEMF-2601..SEMN-2605, NEV-801..NEV-905',
  `name` varchar(180) NOT NULL,
  `semester_number` tinyint(3) unsigned NOT NULL,
  `theory_hours` tinyint(3) unsigned NOT NULL DEFAULT 3,
  `lab_hours` tinyint(3) unsigned NOT NULL DEFAULT 2,
  `credits` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `is_nev_transversal` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 = pertenece al módulo transversal de Electromovilidad (26 créditos)',
  `nev_capacity_covered` varchar(120) DEFAULT NULL COMMENT 'Capacidad de la matriz §10.2 cubierta por la asignatura',
  `citation_anchor` varchar(80) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_curricula_prog_subj` (`program_id`,`subject_code`),
  KEY `idx_curricula_nev` (`is_nev_transversal`,`semester_number`),
  CONSTRAINT `fk_curricula_program` FOREIGN KEY (`program_id`) REFERENCES `academic_programs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Asignaturas de retícula y módulos de especialidad NEV';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_actions`
--

DROP TABLE IF EXISTS `diag_actions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_actions` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `fault_id` int(10) unsigned NOT NULL,
  `step_no` tinyint(3) unsigned NOT NULL,
  `step_text` varchar(255) NOT NULL,
  `part_text` varchar(120) DEFAULT NULL,
  `verify_text` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_diag_action_fault` (`fault_id`),
  CONSTRAINT `fk_diag_action_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=963 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_causes`
--

DROP TABLE IF EXISTS `diag_causes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_causes` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `fault_id` int(10) unsigned NOT NULL,
  `orden` tinyint(3) unsigned NOT NULL DEFAULT 1,
  `text_text` varchar(255) NOT NULL,
  `why_text` varchar(255) NOT NULL,
  `frequency` enum('alta','media','baja') DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_diag_cause_fault` (`fault_id`),
  CONSTRAINT `fk_diag_cause_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=689 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_components`
--

DROP TABLE IF EXISTS `diag_components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_components` (
  `id` smallint(5) unsigned NOT NULL AUTO_INCREMENT,
  `system_id` smallint(5) unsigned NOT NULL,
  `code` varchar(40) NOT NULL,
  `name` varchar(120) NOT NULL,
  `function_text` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_comp` (`code`),
  KEY `idx_diag_comp_sys` (`system_id`),
  CONSTRAINT `fk_diag_comp_sys` FOREIGN KEY (`system_id`) REFERENCES `diag_systems` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=119 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_dtc_catalog`
--

DROP TABLE IF EXISTS `diag_dtc_catalog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_dtc_catalog` (
  `id` smallint(5) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(16) NOT NULL,
  `origin` enum('G','E','C') NOT NULL DEFAULT 'G' COMMENT 'G genérico J2012 · E ejemplo de fabricante · C corpus del curso',
  `system_name` varchar(80) NOT NULL,
  `module_code` varchar(16) NOT NULL,
  `description_es` varchar(255) NOT NULL,
  `severity` enum('leve','media','alta','segura') NOT NULL DEFAULT 'media',
  `monitor` enum('continuo','ciclo') NOT NULL DEFAULT 'continuo',
  `freeze_frame` tinyint(1) NOT NULL DEFAULT 0,
  `confirm_cycles` tinyint(3) unsigned NOT NULL DEFAULT 2,
  `permanent_on_clear` tinyint(1) NOT NULL DEFAULT 1,
  `telltale` varchar(40) NOT NULL DEFAULT 'MIL',
  `pids_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`pids_json`)),
  `effect_es` varchar(400) DEFAULT NULL,
  `vehicles_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`vehicles_json`)),
  `citation` varchar(64) DEFAULT NULL COMMENT 'cita [F#·s##] cuando origin = C',
  `fault_code` varchar(16) DEFAULT NULL COMMENT 'código F-xxx de diag_faults cuando origin = C',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_dtc_code` (`code`),
  KEY `idx_diag_dtc_module` (`module_code`),
  KEY `idx_diag_dtc_origin` (`origin`),
  CONSTRAINT `chk_diag_dtc_cycles` CHECK (`confirm_cycles` between 1 and 10)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo DTC del escáner con procedencia declarada';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_dtc_events`
--

DROP TABLE IF EXISTS `diag_dtc_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_dtc_events` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `session_id` bigint(20) unsigned NOT NULL,
  `dtc_code` varchar(16) NOT NULL,
  `from_state` enum('inactivo','pendiente','confirmado','permanente','historico') DEFAULT NULL,
  `to_state` enum('inactivo','pendiente','confirmado','permanente','historico') NOT NULL,
  `t_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_diag_event_session` (`session_id`,`t_ms`),
  KEY `idx_diag_event_code` (`dtc_code`),
  CONSTRAINT `fk_diag_event_dtc` FOREIGN KEY (`dtc_code`) REFERENCES `diag_dtc_catalog` (`code`) ON UPDATE CASCADE,
  CONSTRAINT `fk_diag_event_session` FOREIGN KEY (`session_id`) REFERENCES `diag_sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Transiciones de estado de cada DTC durante la sesión';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_fault_symptoms`
--

DROP TABLE IF EXISTS `diag_fault_symptoms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_fault_symptoms` (
  `fault_id` int(10) unsigned NOT NULL,
  `symptom_id` smallint(5) unsigned NOT NULL,
  PRIMARY KEY (`fault_id`,`symptom_id`),
  KEY `fk_dfs_sym` (`symptom_id`),
  CONSTRAINT `fk_dfs_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dfs_sym` FOREIGN KEY (`symptom_id`) REFERENCES `diag_symptoms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_faults`
--

DROP TABLE IF EXISTS `diag_faults`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_faults` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `component_id` smallint(5) unsigned NOT NULL,
  `code` varchar(16) NOT NULL,
  `mode_text` varchar(200) NOT NULL,
  `effect_text` varchar(500) DEFAULT NULL,
  `behavior_text` varchar(900) DEFAULT NULL COMMENT 'cÃ³mo se comporta el sistema con esta falla',
  `severity_oper` enum('inmoviliza','degrada','solo-aviso') NOT NULL DEFAULT 'degrada',
  `prevention` varchar(400) DEFAULT NULL,
  `time_min` smallint(5) unsigned DEFAULT NULL,
  `cost` enum('bajo','medio','alto') DEFAULT NULL,
  `dtc_code` varchar(32) DEFAULT NULL,
  `source` varchar(32) NOT NULL,
  `confidence` enum('A','B','C') NOT NULL DEFAULT 'B',
  `amef_s` tinyint(3) unsigned NOT NULL,
  `amef_o` tinyint(3) unsigned NOT NULL,
  `amef_d` tinyint(3) unsigned NOT NULL,
  `rpn` int(11) GENERATED ALWAYS AS (`amef_s` * `amef_o` * `amef_d`) STORED,
  `ap` enum('H','M','L') NOT NULL,
  `porque_s` varchar(300) NOT NULL,
  `porque_o` varchar(300) NOT NULL,
  `porque_d` varchar(300) NOT NULL,
  `recommended` varchar(300) NOT NULL,
  `occurrence_assumed` tinyint(1) NOT NULL DEFAULT 1,
  `image_path` varchar(255) DEFAULT NULL,
  `image_alt` varchar(200) DEFAULT NULL,
  `status` enum('activa','inactiva') NOT NULL DEFAULT 'activa',
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_fault_code` (`code`),
  KEY `idx_diag_fault_comp` (`component_id`),
  KEY `idx_diag_fault_rpn` (`rpn`),
  KEY `idx_diag_fault_ap` (`ap`),
  KEY `idx_diag_fault_status` (`status`,`deleted_at`),
  CONSTRAINT `fk_diag_fault_comp` FOREIGN KEY (`component_id`) REFERENCES `diag_components` (`id`),
  CONSTRAINT `chk_diag_s` CHECK (`amef_s` between 1 and 10),
  CONSTRAINT `chk_diag_o` CHECK (`amef_o` between 1 and 10),
  CONSTRAINT `chk_diag_d` CHECK (`amef_d` between 1 and 10)
) ENGINE=InnoDB AUTO_INCREMENT=233 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_media`
--

DROP TABLE IF EXISTS `diag_media`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_media` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `fault_id` int(10) unsigned NOT NULL,
  `path` varchar(255) NOT NULL,
  `alt_text` varchar(200) DEFAULT NULL,
  `kind` enum('foto','diagrama','captura') NOT NULL DEFAULT 'foto',
  `source_ref` varchar(32) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_diag_media_fault` (`fault_id`),
  CONSTRAINT `fk_diag_media_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_pid_catalog`
--

DROP TABLE IF EXISTS `diag_pid_catalog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_pid_catalog` (
  `pid` char(2) NOT NULL,
  `name_es` varchar(80) NOT NULL,
  `bytes` tinyint(3) unsigned NOT NULL DEFAULT 1,
  `formula` varchar(60) NOT NULL,
  `unit` varchar(12) NOT NULL DEFAULT '-',
  `min_value` decimal(10,3) DEFAULT NULL,
  `max_value` decimal(10,3) DEFAULT NULL,
  `usage` enum('vivo','vivo+congelado') NOT NULL DEFAULT 'vivo',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`pid`),
  CONSTRAINT `chk_diag_pid_bytes` CHECK (`bytes` between 1 and 8)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='PIDs OBD-II soportados, con fórmula y unidad';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_rules`
--

DROP TABLE IF EXISTS `diag_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_rules` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(16) NOT NULL,
  `symptom_id` smallint(5) unsigned DEFAULT NULL,
  `context_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`context_json`)),
  `test_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`test_json`)),
  `fault_id` int(10) unsigned NOT NULL,
  `probability` enum('alta','media','baja') NOT NULL,
  `descarts_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`descarts_json`)),
  `source` varchar(32) DEFAULT NULL,
  `confidence` enum('A','B','C') NOT NULL DEFAULT 'B',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_rule` (`code`),
  KEY `idx_diag_rule_fault` (`fault_id`),
  CONSTRAINT `fk_diag_rule_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=111 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_session_actions`
--

DROP TABLE IF EXISTS `diag_session_actions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_session_actions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `session_id` bigint(20) unsigned NOT NULL,
  `t_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `action` varchar(40) NOT NULL COMMENT 'connect, scan, readDtc, clearDtc, pidSelect, activeTest, answer, focusLost',
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payload`)),
  `is_valid` tinyint(1) NOT NULL DEFAULT 1 COMMENT '0 = acción penalizada (p. ej. borrar sin leer)',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_diag_action_session` (`session_id`,`t_ms`),
  CONSTRAINT `fk_diag_action_session` FOREIGN KEY (`session_id`) REFERENCES `diag_sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Línea de tiempo de acciones del alumno';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_sessions`
--

DROP TABLE IF EXISTS `diag_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `session_uuid` char(36) NOT NULL COMMENT 'lo genera la aplicación (crypto.randomUUID)',
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `vehicle_id` varchar(40) NOT NULL,
  `mode` enum('aprendizaje','examen_corto','examen_completo') NOT NULL DEFAULT 'aprendizaje',
  `seed` int(10) unsigned NOT NULL,
  `receipt_code` varchar(40) DEFAULT NULL COMMENT 'ESC-<semilla base36>-<checksum>',
  `scenario_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL COMMENT 'fallas del caso; nunca se envía al cliente en examen' CHECK (json_valid(`scenario_json`)),
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `finished_at` datetime(3) DEFAULT NULL,
  `duration_ms` int(10) unsigned DEFAULT NULL,
  `score_pct` decimal(5,2) DEFAULT NULL,
  `score_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'puntaje por dimensión de la rúbrica' CHECK (json_valid(`score_json`)),
  `status` enum('abierta','enviada','anulada') NOT NULL DEFAULT 'abierta',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_session_uuid` (`session_uuid`),
  UNIQUE KEY `uq_diag_session_receipt` (`receipt_code`),
  KEY `idx_diag_session_user` (`user_id`,`started_at`),
  KEY `idx_diag_session_vehicle` (`vehicle_id`,`started_at`),
  KEY `idx_diag_session_status` (`status`,`started_at`),
  CONSTRAINT `fk_diag_session_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_diag_session_vehicle` FOREIGN KEY (`vehicle_id`) REFERENCES `diag_vehicles` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_diag_session_score` CHECK (`score_pct` is null or `score_pct` >= 0 and `score_pct` <= 100)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Sesión de práctica o examen del escáner';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_symptoms`
--

DROP TABLE IF EXISTS `diag_symptoms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_symptoms` (
  `id` smallint(5) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(48) NOT NULL,
  `name` varchar(160) NOT NULL,
  `observable` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_sym` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=97 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_systems`
--

DROP TABLE IF EXISTS `diag_systems`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_systems` (
  `id` smallint(5) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(40) NOT NULL,
  `name` varchar(120) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_system` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_tests`
--

DROP TABLE IF EXISTS `diag_tests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_tests` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `fault_id` int(10) unsigned NOT NULL,
  `test_text` varchar(255) NOT NULL,
  `tool_text` varchar(160) DEFAULT NULL,
  `point_text` varchar(160) DEFAULT NULL,
  `expected_text` varchar(160) DEFAULT NULL,
  `threshold` varchar(160) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_diag_test_fault` (`fault_id`),
  CONSTRAINT `fk_diag_test_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=233 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_tree_nodes`
--

DROP TABLE IF EXISTS `diag_tree_nodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_tree_nodes` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tree_id` int(10) unsigned NOT NULL,
  `code` varchar(24) NOT NULL,
  `kind` enum('pregunta','hallazgo') NOT NULL,
  `text_text` varchar(255) NOT NULL,
  `next_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`next_json`)),
  `fault_id` int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_node` (`tree_id`,`code`),
  KEY `idx_diag_node_fault` (`fault_id`),
  CONSTRAINT `fk_diag_node_fault` FOREIGN KEY (`fault_id`) REFERENCES `diag_faults` (`id`),
  CONSTRAINT `fk_diag_node_tree` FOREIGN KEY (`tree_id`) REFERENCES `diag_trees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=91 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_trees`
--

DROP TABLE IF EXISTS `diag_trees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_trees` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `system_id` smallint(5) unsigned NOT NULL,
  `code` varchar(24) NOT NULL,
  `name` varchar(120) NOT NULL,
  `root_code` varchar(24) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_tree` (`code`),
  KEY `idx_diag_tree_sys` (`system_id`),
  CONSTRAINT `fk_diag_tree_sys` FOREIGN KEY (`system_id`) REFERENCES `diag_systems` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `diag_vehicles`
--

DROP TABLE IF EXISTS `diag_vehicles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `diag_vehicles` (
  `id` varchar(40) NOT NULL,
  `brand` varchar(60) NOT NULL,
  `model` varchar(80) NOT NULL,
  `model_year` smallint(5) unsigned NOT NULL,
  `engine` varchar(60) NOT NULL,
  `fuel` enum('gasolina','diesel','electrico') NOT NULL DEFAULT 'gasolina',
  `transmission` varchar(40) DEFAULT NULL,
  `odometer_km` int(10) unsigned DEFAULT NULL,
  `protocol` varchar(60) NOT NULL DEFAULT 'CAN 500k · OBD-II',
  `vin` char(17) NOT NULL,
  `vin_is_practice` tinyint(1) NOT NULL DEFAULT 1,
  `modules_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`modules_json`)),
  `didactic_use` varchar(160) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_diag_vehicle_vin` (`vin`),
  CONSTRAINT `chk_diag_vehicle_year` CHECK (`model_year` between 1980 and 2100),
  CONSTRAINT `chk_diag_vehicle_vin` CHECK (char_length(`vin`) = 17)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Flota de práctica del módulo de diagnóstico';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `direct_messages`
--

DROP TABLE IF EXISTS `direct_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `direct_messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sender_user_id` bigint(20) unsigned NOT NULL,
  `recipient_user_id` bigint(20) unsigned NOT NULL,
  `subject` varchar(160) DEFAULT NULL,
  `body` text NOT NULL,
  `attachment_meta_json` longtext DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `read_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_direct_messages_inbox` (`recipient_user_id`,`is_read`,`created_at`),
  KEY `idx_direct_messages_sent` (`sender_user_id`,`created_at`),
  CONSTRAINT `fk_dm_recipient` FOREIGN KEY (`recipient_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_dm_sender` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_dm_attachment_json` CHECK (`attachment_meta_json` is null or json_valid(`attachment_meta_json`))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Mensajería interna y seguimiento académico entre docentes, alumnos y tutores';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `discount_coupons`
--

DROP TABLE IF EXISTS `discount_coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `discount_coupons` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `coupon_code` varchar(40) NOT NULL,
  `description` varchar(180) NOT NULL,
  `discount_type` enum('percentage','fixed_amount') NOT NULL DEFAULT 'percentage',
  `discount_value` decimal(10,2) NOT NULL,
  `max_redemptions` int(10) unsigned DEFAULT NULL,
  `times_redeemed` int(10) unsigned NOT NULL DEFAULT 0,
  `valid_from` datetime(3) NOT NULL,
  `valid_until` datetime(3) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_discount_coupons_code` (`coupon_code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Cupones promocionales y becas institucionales';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `enrollments`
--

DROP TABLE IF EXISTS `enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `group_id` bigint(20) unsigned NOT NULL,
  `student_user_id` bigint(20) unsigned NOT NULL,
  `program_id` bigint(20) unsigned DEFAULT NULL,
  `academic_status` enum('active','completed','dropped','failed','auditing') NOT NULL DEFAULT 'active',
  `attempt_number` tinyint(3) unsigned NOT NULL DEFAULT 1 COMMENT '1 = curso ordinario, 2 = repetición, 3 = especial',
  `progress_pct` decimal(5,2) NOT NULL DEFAULT 0.00,
  `enrolled_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `completed_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_enrollments_group_student` (`group_id`,`student_user_id`),
  KEY `idx_enrollments_student_status` (`student_user_id`,`academic_status`),
  KEY `fk_enrollments_program` (`program_id`),
  CONSTRAINT `fk_enrollments_group` FOREIGN KEY (`group_id`) REFERENCES `course_groups` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_enrollments_program` FOREIGN KEY (`program_id`) REFERENCES `academic_programs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_enrollments_student` FOREIGN KEY (`student_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_enrollments_progress` CHECK (`progress_pct` between 0.00 and 100.00)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Inscripciones académicas de alumnos en grupos/cohortes';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eprix_car_presets`
--

DROP TABLE IF EXISTS `eprix_car_presets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eprix_car_presets` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `preset_code` varchar(40) NOT NULL COMMENT 'urbano-lfp..utilitario-plomo',
  `display_name` varchar(120) NOT NULL,
  `platform_id` bigint(20) unsigned NOT NULL,
  `chemistry_id` bigint(20) unsigned NOT NULL,
  `total_mass_kg` decimal(8,2) NOT NULL,
  `pack_mass_kg` decimal(8,2) NOT NULL,
  `v_nominal` decimal(6,2) NOT NULL,
  `series_ns` smallint(5) unsigned NOT NULL,
  `parallel_np` smallint(5) unsigned NOT NULL,
  `capacity_ah` decimal(8,2) NOT NULL,
  `energy_kwh` decimal(6,2) NOT NULL,
  `rint_mohm` decimal(6,2) NOT NULL,
  `c_continuous` decimal(5,2) NOT NULL,
  `c_pulse` decimal(5,2) NOT NULL,
  `cth_kj_k` decimal(7,2) NOT NULL,
  `h_w_k` decimal(6,2) NOT NULL,
  `pack_cost_usd` decimal(9,2) NOT NULL,
  `citation_anchors_json` longtext NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eprix_presets_code` (`preset_code`),
  UNIQUE KEY `uq_eprix_plat_chem` (`platform_id`,`chemistry_id`),
  KEY `fk_eprix_preset_chem` (`chemistry_id`),
  CONSTRAINT `fk_eprix_preset_chem` FOREIGN KEY (`chemistry_id`) REFERENCES `sim_chemistries` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_eprix_preset_platform` FOREIGN KEY (`platform_id`) REFERENCES `eprix_platforms` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_eprix_preset_citations_json` CHECK (json_valid(`citation_anchors_json`))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Las 16 combinaciones canónicas calibradas (4 plataformas × 4 químicas) de E-Prix';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eprix_circuits`
--

DROP TABLE IF EXISTS `eprix_circuits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eprix_circuits` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `circuit_code` varchar(30) NOT NULL COMMENT 'monaco, dubai, mexico, paul-ricard',
  `name_es` varchar(120) NOT NULL,
  `length_km` decimal(5,2) NOT NULL,
  `length_m` decimal(8,2) NOT NULL,
  `ambient_temp_c` decimal(5,2) NOT NULL,
  `svg_file_path` varchar(180) NOT NULL,
  `waypoints_count` smallint(5) unsigned NOT NULL DEFAULT 800,
  `default_laps` tinyint(3) unsigned NOT NULL DEFAULT 4,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eprix_circuits_code` (`circuit_code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Los 4 circuitos internacionales de E-Prix con 800 waypoints por trazada';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eprix_platforms`
--

DROP TABLE IF EXISTS `eprix_platforms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eprix_platforms` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `platform_code` varchar(30) NOT NULL COMMENT 'urbano, sedan, camioneta, utilitario',
  `name_es` varchar(100) NOT NULL,
  `base_mass_kg` decimal(8,2) NOT NULL,
  `motor_peak_kw` decimal(7,2) NOT NULL,
  `motor_efficiency` decimal(4,3) NOT NULL DEFAULT 0.920,
  `max_rpm` int(10) unsigned NOT NULL DEFAULT 15000,
  `wheel_radius_m` decimal(4,2) NOT NULL,
  `drag_cd` decimal(4,3) NOT NULL,
  `frontal_area_m2` decimal(4,2) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eprix_platforms_code` (`platform_code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Las 4 plataformas vehiculares base del simulador E-Prix';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_attempt_answers`
--

DROP TABLE IF EXISTS `eval_attempt_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_attempt_answers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `attempt_id` bigint(20) unsigned NOT NULL,
  `question_order` tinyint(3) unsigned NOT NULL COMMENT '0..9 orden presentado al alumno',
  `item_kind` enum('mc','case','dynamic') NOT NULL,
  `question_type` varchar(32) DEFAULT NULL,
  `item_kind_v2` varchar(32) DEFAULT NULL,
  `module_number` tinyint(3) unsigned DEFAULT NULL COMMENT 'NÃºmero de mÃ³dulo/tema (1..10) al que pertenece el reactivo',
  `question_code` varchar(40) DEFAULT NULL COMMENT 'Identificador del reactivo en el banco (ej. q1-1, dyn-ohm)',
  `question_id` bigint(20) unsigned DEFAULT NULL COMMENT 'FK cuando item_kind es mc o case',
  `dynamic_template_id` bigint(20) unsigned DEFAULT NULL COMMENT 'FK cuando item_kind es dynamic',
  `frozen_prompt_es` text NOT NULL,
  `media_path` varchar(255) DEFAULT NULL,
  `frozen_options_json` longtext NOT NULL COMMENT 'Las 4 opciones barajadas con sus textos y justificaciones why',
  `payload_json` longtext DEFAULT NULL COMMENT 'Copia congelada de columnas, zona hotspot o decisiones de escenario',
  `dynamic_params_json` longtext DEFAULT NULL COMMENT 'Parámetros numéricos exactos generados por Mulberry32 en preguntas dinámicas',
  `correct_option_index` tinyint(3) unsigned NOT NULL COMMENT '0..3 índice correcto tras barajar',
  `correct_indices_json` text DEFAULT NULL COMMENT 'v2: Ã­ndices correctos congelados, p. ej. [1,4,9]',
  `selected_option_index` tinyint(4) DEFAULT NULL COMMENT '0..3 opción elegida por el alumno; NULL si expiró el tiempo de la pregunta',
  `selected_indices_json` text DEFAULT NULL COMMENT 'v2: arreglo JSON de Ã­ndices marcados, p. ej. [2,5,8]',
  `is_correct` tinyint(1) NOT NULL DEFAULT 0,
  `score_partial` decimal(5,4) DEFAULT NULL COMMENT 'Puntaje del reactivo 0.0000â€“1.0000 (crÃ©dito parcial)',
  `max_score` decimal(4,2) NOT NULL DEFAULT 1.00 COMMENT 'Peso mÃ¡ximo del reactivo',
  `time_spent_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `answered_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_attempt_answers_ord` (`attempt_id`,`question_order`),
  KEY `fk_attempt_answers_question` (`question_id`),
  KEY `fk_attempt_answers_dyntPL` (`dynamic_template_id`),
  KEY `idx_eval_answers_attempt_module` (`attempt_id`,`module_number`),
  CONSTRAINT `fk_attempt_answers_attempt` FOREIGN KEY (`attempt_id`) REFERENCES `eval_attempts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_attempt_answers_dyntPL` FOREIGN KEY (`dynamic_template_id`) REFERENCES `eval_dynamic_templates` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_attempt_answers_question` FOREIGN KEY (`question_id`) REFERENCES `eval_questions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_attempt_answers_opts_json` CHECK (json_valid(`frozen_options_json`)),
  CONSTRAINT `chk_attempt_answers_dyn_json` CHECK (`dynamic_params_json` is null or json_valid(`dynamic_params_json`)),
  CONSTRAINT `chk_attempt_answers_partial` CHECK (`score_partial` is null or `score_partial` between 0 and 1)
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Detalle pregunta por pregunta de cada intento con opciones y parámetros dinámicos congelados';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_attempt_infractions`
--

DROP TABLE IF EXISTS `eval_attempt_infractions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_attempt_infractions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `attempt_id` bigint(20) unsigned NOT NULL,
  `infraction_number` tinyint(3) unsigned NOT NULL COMMENT '1 = advertencia, 2 = anulación automática del intento',
  `infraction_type` enum('visibility_hidden','window_blur','copy_cut_paste','context_menu','devtools_shortcut','manual_teacher_flag') NOT NULL,
  `question_order` tinyint(3) unsigned NOT NULL,
  `event_details` varchar(255) DEFAULT NULL,
  `detected_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_eval_infractions_attempt` (`attempt_id`,`infraction_number`),
  CONSTRAINT `fk_eval_infractions_attempt` FOREIGN KEY (`attempt_id`) REFERENCES `eval_attempts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Registro auditable de infracciones de seguridad durante evaluaciones';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_attempts`
--

DROP TABLE IF EXISTS `eval_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_attempts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `attempt_code` varchar(30) NOT NULL COMMENT 'Ej. EV-1Z8X9A generado desde la semilla',
  `exam_id` bigint(20) unsigned NOT NULL,
  `bank_version` varchar(10) NOT NULL DEFAULT '1.0' COMMENT 'VersiÃ³n del banco con la que se generÃ³ el intento',
  `student_user_id` bigint(20) unsigned NOT NULL,
  `enrollment_id` bigint(20) unsigned DEFAULT NULL,
  `prng_seed` int(10) unsigned NOT NULL COMMENT 'Semilla de 32 bits para Mulberry32 reproducible',
  `status` enum('in_progress','submitted','timed_out','voided_by_infractions') NOT NULL DEFAULT 'in_progress',
  `current_question_index` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `total_questions` tinyint(3) unsigned NOT NULL DEFAULT 10,
  `correct_count` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `score_partial` decimal(6,3) DEFAULT NULL COMMENT 'Suma de puntajes parciales (0..total_questions)',
  `infractions_count` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `auto_score_pct` decimal(5,2) NOT NULL DEFAULT 0.00,
  `teacher_override_score_pct` decimal(5,2) DEFAULT NULL COMMENT 'Calificación ajustada manualmente por Profesor Evaluador',
  `teacher_feedback` text DEFAULT NULL,
  `reviewed_by_teacher_id` bigint(20) unsigned DEFAULT NULL,
  `reviewed_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `deadline_at` datetime(3) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `client_ip` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_attempts_code` (`attempt_code`),
  KEY `idx_eval_attempts_student_exam` (`student_user_id`,`exam_id`,`started_at`),
  KEY `idx_eval_attempts_status` (`exam_id`,`status`),
  KEY `fk_eval_attempts_enrollment` (`enrollment_id`),
  KEY `fk_eval_attempts_reviewer` (`reviewed_by_teacher_id`),
  CONSTRAINT `fk_eval_attempts_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_attempts_exam` FOREIGN KEY (`exam_id`) REFERENCES `eval_exams` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_attempts_reviewer` FOREIGN KEY (`reviewed_by_teacher_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_attempts_student` FOREIGN KEY (`student_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Intentos de examen con semilla Mulberry32, conteo de infracciones y revisión docente';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_concepts`
--

DROP TABLE IF EXISTS `eval_concepts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_concepts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `concept_code` varchar(20) NOT NULL COMMENT 'c1-1 a c10-6',
  `course_id` bigint(20) unsigned NOT NULL,
  `module_number` tinyint(3) unsigned NOT NULL COMMENT '1..10',
  `term_es` varchar(140) NOT NULL,
  `term_en` varchar(140) DEFAULT NULL,
  `term_zh` varchar(140) DEFAULT NULL,
  `definition_es` text NOT NULL,
  `citation_anchor` varchar(80) NOT NULL COMMENT 'Ancla verificable [F#·s##]',
  `confidence_level` enum('A','B','C') NOT NULL DEFAULT 'A',
  `version_number` smallint(5) unsigned NOT NULL DEFAULT 1,
  `author_user_id` bigint(20) unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_concepts_code` (`concept_code`),
  KEY `idx_eval_concepts_course_mod` (`course_id`,`module_number`),
  KEY `fk_eval_concepts_author` (`author_user_id`),
  CONSTRAINT `fk_eval_concepts_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_concepts_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Banco oficial de 60 conceptos clave con definición y cita [F#·s##]';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_dynamic_templates`
--

DROP TABLE IF EXISTS `eval_dynamic_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_dynamic_templates` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `template_code` varchar(40) NOT NULL COMMENT 'dyn-crate, dyn-pack-voltage, dyn-energy, dyn-range, dyn-balance, dyn-shunt, dyn-gloves, dyn-peukert, dyn-regen, dyn-cost',
  `course_id` bigint(20) unsigned NOT NULL,
  `module_number` tinyint(3) unsigned NOT NULL,
  `title_es` varchar(160) NOT NULL,
  `prompt_pattern_es` text NOT NULL,
  `formula_description` text NOT NULL,
  `parameter_space_json` longtext NOT NULL COMMENT 'Rangos y listas discretas usadas por build(rng)',
  `explanation_es` text NOT NULL,
  `citation_anchor` varchar(120) NOT NULL,
  `author_user_id` bigint(20) unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_dyn_templates_code` (`template_code`),
  KEY `fk_eval_dyn_course` (`course_id`),
  KEY `fk_eval_dyn_author` (`author_user_id`),
  CONSTRAINT `fk_eval_dyn_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_dyn_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_eval_dyn_params_json` CHECK (json_valid(`parameter_space_json`))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Plantillas algorítmicas que generan reactivos numéricos únicos por semilla PRNG';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_exams`
--

DROP TABLE IF EXISTS `eval_exams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_exams` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `exam_code` varchar(40) NOT NULL,
  `course_id` bigint(20) unsigned NOT NULL,
  `group_id` bigint(20) unsigned DEFAULT NULL COMMENT 'NULL = examen general del curso; ID = examen configurado para una cohorte',
  `configured_by_teacher_id` bigint(20) unsigned NOT NULL,
  `title` varchar(160) NOT NULL,
  `question_count` smallint(5) unsigned NOT NULL DEFAULT 10,
  `seconds_per_question` smallint(5) unsigned NOT NULL DEFAULT 16,
  `total_seconds` smallint(5) unsigned NOT NULL DEFAULT 165 COMMENT '2:45 tope duro (< 3 min)',
  `composition_json` longtext NOT NULL COMMENT '{"mc": 6, "case": 2, "dynamic": 2}',
  `composition_v2_json` longtext DEFAULT NULL COMMENT '{"multiple_choice":5,"negative_choice":2,"matching_columns":1,"image_hotspot":1,"scenario_branching":1}',
  `exam_mode` enum('graded_exam','practice') NOT NULL DEFAULT 'graded_exam' COMMENT 'graded_exam respeta release_at; practice permite feedback inmediato validado en servidor',
  `progressive_order` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 = ordenar reactivos de basica -> intermedia -> avanzada',
  `seconds_per_question_v2` smallint(5) unsigned NOT NULL DEFAULT 30 COMMENT 'Tiempo por reactivo en banco v2 (confirmado: 30 s)',
  `total_seconds_v2` smallint(5) unsigned NOT NULL DEFAULT 300 COMMENT 'Tiempo total en banco v2 (confirmado: 300 s = 5 min)',
  `max_infractions` tinyint(3) unsigned NOT NULL DEFAULT 2 COMMENT 'A la 2da infracción se anula el intento',
  `release_at` datetime(3) NOT NULL COMMENT 'Fecha diferida de liberación de calificación y respuestas (releaseAt)',
  `grade_weight_pct` decimal(5,2) NOT NULL DEFAULT 40.00,
  `max_attempts_allowed` tinyint(3) unsigned NOT NULL DEFAULT 3,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_exams_code` (`exam_code`),
  KEY `idx_eval_exams_group_release` (`group_id`,`release_at`),
  KEY `fk_eval_exams_course` (`course_id`),
  KEY `fk_eval_exams_teacher` (`configured_by_teacher_id`),
  CONSTRAINT `fk_eval_exams_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_exams_group` FOREIGN KEY (`group_id`) REFERENCES `course_groups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_exams_teacher` FOREIGN KEY (`configured_by_teacher_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_eval_exams_comp_json` CHECK (json_valid(`composition_json`))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Exámenes configurables con límite de 165 s, maxInfractions y liberación diferida release_at';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_question_options`
--

DROP TABLE IF EXISTS `eval_question_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_question_options` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `question_id` bigint(20) unsigned NOT NULL,
  `option_order` tinyint(3) unsigned NOT NULL COMMENT '1..4 orden canónico antes de barajar con Mulberry32',
  `option_text_es` text NOT NULL,
  `is_correct` tinyint(1) NOT NULL DEFAULT 0,
  `justification_why_es` text NOT NULL COMMENT 'Justificación pedagógica del acierto o del distractor (why)',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_options_q_order` (`question_id`,`option_order`),
  KEY `idx_eval_options_correct` (`question_id`,`is_correct`),
  CONSTRAINT `fk_eval_options_question` FOREIGN KEY (`question_id`) REFERENCES `eval_questions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_eval_options_order` CHECK (`option_order` between 1 and 10)
) ENGINE=InnoDB AUTO_INCREMENT=3861 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='240 opciones de respuesta con justificación explícita de cada distractor';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `eval_questions`
--

DROP TABLE IF EXISTS `eval_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `eval_questions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `question_code` varchar(20) NOT NULL COMMENT 'q1-1 a q10-6',
  `course_id` bigint(20) unsigned NOT NULL,
  `module_number` tinyint(3) unsigned NOT NULL COMMENT '1..10',
  `question_kind` enum('mc','case') NOT NULL DEFAULT 'mc',
  `bank_version` varchar(10) NOT NULL DEFAULT '1.0' COMMENT '1.0 = 4 opciones / 1 correcta; 2.0 = 10 opciones / 3 correctas',
  `question_type` varchar(32) DEFAULT NULL COMMENT 'v2: multiple_choice, negative_choice, matching_columns, image_hotspot, scenario_branching',
  `correct_count` tinyint(3) unsigned NOT NULL DEFAULT 1 COMMENT 'NÃºmero de opciones que el alumno debe marcar (3 en v2)',
  `prompt_es` text NOT NULL,
  `explanation_es` text NOT NULL,
  `media_path` varchar(255) DEFAULT NULL COMMENT 'Ruta relativa de la imagen del reactivo (media/eval/...)',
  `payload_json` longtext DEFAULT NULL COMMENT 'Datos del tipo: columnas y mapa, zona caliente, decisiones y consecuencias',
  `citation_anchor` varchar(120) NOT NULL,
  `concept_codes_json` longtext NOT NULL COMMENT 'Arreglo JSON de concept_code evaluados, ej. ["c1-1"]',
  `difficulty_level` enum('basic','intermediate','advanced') NOT NULL DEFAULT 'intermediate',
  `cognitive_level` enum('comprender','aplicar','analizar') DEFAULT NULL COMMENT 'Nivel cognitivo pedagÃ³gico',
  `version_number` smallint(5) unsigned NOT NULL DEFAULT 1,
  `author_user_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Usuario Mayor autor o revisor del reactivo',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_eval_questions_code` (`question_code`,`bank_version`),
  KEY `idx_eval_questions_mod_kind` (`course_id`,`module_number`,`question_kind`,`is_active`),
  KEY `fk_eval_questions_author` (`author_user_id`),
  CONSTRAINT `fk_eval_questions_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_eval_questions_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_eval_questions_concepts_json` CHECK (json_valid(`concept_codes_json`)),
  CONSTRAINT `chk_eval_questions_payload` CHECK (`payload_json` is null or json_valid(`payload_json`)),
  CONSTRAINT `chk_eval_questions_correct_count` CHECK (`correct_count` between 1 and 5)
) ENGINE=InnoDB AUTO_INCREMENT=498 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Banco de 60 reactivos fijos (opción múltiple y estudio de caso) con trazabilidad';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `feature_flags`
--

DROP TABLE IF EXISTS `feature_flags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `feature_flags` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `flag_key` varchar(80) NOT NULL,
  `description` varchar(255) NOT NULL,
  `is_enabled` tinyint(1) NOT NULL DEFAULT 1,
  `rollout_rules_json` longtext DEFAULT NULL COMMENT 'Reglas por institución, rol o porcentaje',
  `updated_by_user_id` bigint(20) unsigned DEFAULT NULL,
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_feature_flags_key` (`flag_key`),
  KEY `fk_feature_flags_updater` (`updated_by_user_id`),
  CONSTRAINT `fk_feature_flags_updater` FOREIGN KEY (`updated_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_feature_flags_json` CHECK (`rollout_rules_json` is null or json_valid(`rollout_rules_json`))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Interruptores operativos (feature flags) gestionados por el rol Mantenimiento';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `final_grade_records`
--

DROP TABLE IF EXISTS `final_grade_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `final_grade_records` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint(20) unsigned NOT NULL,
  `exams_average_score` decimal(5,2) NOT NULL DEFAULT 0.00,
  `labs_rubric_average_score` decimal(5,2) NOT NULL DEFAULT 0.00,
  `simulators_completion_score` decimal(5,2) NOT NULL DEFAULT 0.00,
  `final_weighted_grade` decimal(5,2) NOT NULL DEFAULT 0.00,
  `passed` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 si final_weighted_grade >= 70.00 (estándar TecNM)',
  `acta_folio` varchar(50) DEFAULT NULL,
  `approved_by_teacher_id` bigint(20) unsigned NOT NULL,
  `teacher_final_observations` text DEFAULT NULL,
  `closed_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_final_grades_enrollment` (`enrollment_id`),
  UNIQUE KEY `uq_final_grades_folio` (`acta_folio`),
  KEY `fk_final_grades_teacher` (`approved_by_teacher_id`),
  CONSTRAINT `fk_final_grades_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_final_grades_teacher` FOREIGN KEY (`approved_by_teacher_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_final_grades_range` CHECK (`final_weighted_grade` between 0.00 and 100.00)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Acta oficial de calificación final ponderada por alumno y grupo';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `gamification_ranks`
--

DROP TABLE IF EXISTS `gamification_ranks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `gamification_ranks` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rank_order` tinyint(3) unsigned NOT NULL COMMENT '1..5',
  `rank_code` enum('novato','principiante','intermedio','avanzado','experto') NOT NULL,
  `name_es` varchar(60) NOT NULL,
  `name_en` varchar(60) NOT NULL,
  `name_zh` varchar(60) NOT NULL,
  `theme_code` enum('sky','golden','coral','aquamarine','purple') NOT NULL,
  `accent_hex` char(7) NOT NULL,
  `min_xp` int(10) unsigned NOT NULL,
  `max_xp` int(10) unsigned DEFAULT NULL,
  `shield_svg_path` varchar(255) NOT NULL COMMENT 'web/vendor/didaktikos/assets/svg/simbolos/escudo-*.svg',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_gamification_ranks_order` (`rank_order`),
  UNIQUE KEY `uq_gamification_ranks_code` (`rank_code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Los 5 rangos oficiales Didaktikos: Novato, Principiante, Intermedio, Avanzado y Experto';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `gamification_xp_ledger`
--

DROP TABLE IF EXISTS `gamification_xp_ledger`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `gamification_xp_ledger` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `source_type` enum('simulation_run','exam_completed','achievement_unlocked','timed_challenge','wiki_contribution','daily_streak') NOT NULL,
  `reference_id` bigint(20) unsigned DEFAULT NULL,
  `xp_delta` int(11) NOT NULL,
  `coins_delta` int(11) NOT NULL DEFAULT 0,
  `reason_es` varchar(190) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_xp_ledger_user_time` (`user_id`,`created_at`),
  CONSTRAINT `fk_xp_ledger_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bitácora auditable de otorgamiento de puntos XP y monedas Didaktikos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_invite_links`
--

DROP TABLE IF EXISTS `group_invite_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_invite_links` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `group_id` bigint(20) unsigned NOT NULL,
  `created_by_teacher_id` bigint(20) unsigned NOT NULL,
  `token` char(36) NOT NULL COMMENT 'Token criptogrÃ¡fico para /unirse.html?invite=<token> y QR',
  `join_code` varchar(16) NOT NULL COMMENT 'CÃ³digo corto legible para dictar en salÃ³n',
  `label` varchar(120) DEFAULT NULL,
  `expires_at` datetime(3) DEFAULT NULL,
  `max_uses` smallint(5) unsigned DEFAULT NULL,
  `uses_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `revoked_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_gil_token` (`token`),
  UNIQUE KEY `uq_gil_join_code` (`join_code`),
  KEY `idx_gil_group_active` (`group_id`,`is_active`),
  KEY `fk_gil_teacher` (`created_by_teacher_id`),
  CONSTRAINT `fk_gil_group` FOREIGN KEY (`group_id`) REFERENCES `course_groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_gil_teacher` FOREIGN KEY (`created_by_teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Invitaciones por QR o enlace para auto-inscripciÃ³n de alumnos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_invite_redemptions`
--

DROP TABLE IF EXISTS `group_invite_redemptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_invite_redemptions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `invite_id` bigint(20) unsigned NOT NULL,
  `student_user_id` bigint(20) unsigned NOT NULL,
  `enrollment_id` bigint(20) unsigned DEFAULT NULL,
  `was_new_account` tinyint(1) NOT NULL DEFAULT 1,
  `redeemed_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `ip_hash` char(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_gir_invite` (`invite_id`,`redeemed_at`),
  KEY `idx_gir_student` (`student_user_id`),
  KEY `fk_gir_enrollment` (`enrollment_id`),
  CONSTRAINT `fk_gir_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_gir_invite` FOREIGN KEY (`invite_id`) REFERENCES `group_invite_links` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_gir_student` FOREIGN KEY (`student_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BitÃ¡cora de registros e inscripciones vÃ­a QR o enlace';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `institutional_license_seats`
--

DROP TABLE IF EXISTS `institutional_license_seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `institutional_license_seats` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `subscription_id` bigint(20) unsigned NOT NULL,
  `assigned_user_id` bigint(20) unsigned NOT NULL,
  `seat_role` enum('student','teacher') NOT NULL DEFAULT 'student',
  `seat_status` enum('active','revoked','expired') NOT NULL DEFAULT 'active',
  `assigned_by_user_id` bigint(20) unsigned DEFAULT NULL,
  `assigned_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `revoked_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_license_seat_sub_user` (`subscription_id`,`assigned_user_id`),
  KEY `idx_license_seats_status` (`subscription_id`,`seat_role`,`seat_status`),
  KEY `fk_seats_user` (`assigned_user_id`),
  KEY `fk_seats_assigner` (`assigned_by_user_id`),
  CONSTRAINT `fk_seats_assigner` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_seats_subscription` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_seats_user` FOREIGN KEY (`assigned_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Asignación individual de asientos dentro de una licencia universitaria';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `institutions`
--

DROP TABLE IF EXISTS `institutions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `institutions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `public_id` char(36) NOT NULL DEFAULT uuid(),
  `code` varchar(30) NOT NULL COMMENT 'Sigla oficial (ej. ITZ, ITP, UTS)',
  `name` varchar(190) NOT NULL,
  `network_name` varchar(100) DEFAULT NULL COMMENT 'Sistema o red (ej. Tecnológico Nacional de México - TecNM)',
  `institution_type` enum('public_university','private_university','research_center','vocational_college','platform_owner') NOT NULL DEFAULT 'public_university',
  `country_code` char(2) NOT NULL DEFAULT 'MX',
  `tax_id_rfc` varchar(20) DEFAULT NULL,
  `website_url` varchar(255) DEFAULT NULL,
  `official_reference_doc` varchar(120) DEFAULT NULL COMMENT 'Ej. Oficio M00.3/1166/2026 [F5·p1]',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_institutions_public_id` (`public_id`),
  UNIQUE KEY `uq_institutions_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Universidades e instituciones educativas participantes';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoices` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `payment_id` bigint(20) unsigned NOT NULL,
  `invoice_folio` varchar(40) NOT NULL,
  `cfdi_uuid` char(36) DEFAULT NULL COMMENT 'Folio fiscal UUID del timbre SAT',
  `receiver_rfc` varchar(13) NOT NULL,
  `receiver_legal_name` varchar(190) NOT NULL,
  `receiver_tax_regime` varchar(10) NOT NULL DEFAULT '601',
  `cfdi_use_code` varchar(10) NOT NULL DEFAULT 'G03',
  `xml_url` varchar(255) DEFAULT NULL,
  `pdf_url` varchar(255) DEFAULT NULL,
  `issued_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_invoices_payment` (`payment_id`),
  UNIQUE KEY `uq_invoices_folio` (`invoice_folio`),
  UNIQUE KEY `uq_invoices_cfdi_uuid` (`cfdi_uuid`),
  CONSTRAINT `fk_invoices_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Facturas fiscales asociadas a pagos de suscripciones o compras';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lab_rubric_scores`
--

DROP TABLE IF EXISTS `lab_rubric_scores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_rubric_scores` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lab_submission_id` bigint(20) unsigned NOT NULL,
  `criterion_id` bigint(20) unsigned NOT NULL,
  `awarded_points` decimal(5,2) NOT NULL,
  `teacher_comment` varchar(255) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lab_rubric_sub_crit` (`lab_submission_id`,`criterion_id`),
  KEY `fk_lab_scores_criterion` (`criterion_id`),
  CONSTRAINT `fk_lab_scores_criterion` FOREIGN KEY (`criterion_id`) REFERENCES `rubric_criteria` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_lab_scores_submission` FOREIGN KEY (`lab_submission_id`) REFERENCES `lab_submissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Puntaje otorgado por el Profesor Evaluador en cada criterio de la rúbrica';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lab_submissions`
--

DROP TABLE IF EXISTS `lab_submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_submissions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint(20) unsigned NOT NULL,
  `rubric_id` bigint(20) unsigned NOT NULL,
  `simulation_run_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Corrida de simulador adjunta como evidencia empírica',
  `submission_status` enum('submitted','under_review','graded','returned_for_revision') NOT NULL DEFAULT 'submitted',
  `student_notes` text DEFAULT NULL,
  `evidence_payload_json` longtext DEFAULT NULL,
  `total_rubric_score` decimal(6,2) DEFAULT NULL,
  `evaluator_teacher_id` bigint(20) unsigned DEFAULT NULL,
  `teacher_general_feedback` text DEFAULT NULL,
  `submitted_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `graded_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_lab_submissions_enrollment` (`enrollment_id`,`submission_status`),
  KEY `idx_lab_submissions_teacher` (`evaluator_teacher_id`,`submission_status`),
  KEY `fk_lab_sub_rubric` (`rubric_id`),
  KEY `fk_lab_sub_sim_run` (`simulation_run_id`),
  CONSTRAINT `fk_lab_sub_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_lab_sub_rubric` FOREIGN KEY (`rubric_id`) REFERENCES `rubrics` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_lab_sub_sim_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_lab_sub_teacher` FOREIGN KEY (`evaluator_teacher_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_lab_sub_evidence_json` CHECK (`evidence_payload_json` is null or json_valid(`evidence_payload_json`))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Entregas de prácticas de simulación evaluadas con rúbrica por un Profesor Evaluador';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `leaderboard_snapshots`
--

DROP TABLE IF EXISTS `leaderboard_snapshots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `leaderboard_snapshots` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `period_type` enum('monthly','semester','all_time') NOT NULL,
  `period_key` varchar(20) NOT NULL COMMENT 'Ej. 2026-11, 2026-2, ALL',
  `institution_id` bigint(20) unsigned DEFAULT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `rank_position` int(10) unsigned NOT NULL,
  `xp_points` int(10) unsigned NOT NULL,
  `medals_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `generated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_leaderboard_period_user` (`period_type`,`period_key`,`institution_id`,`user_id`),
  KEY `idx_leaderboard_rank` (`period_type`,`period_key`,`rank_position`),
  KEY `fk_leaderboard_inst` (`institution_id`),
  KEY `fk_leaderboard_user` (`user_id`),
  CONSTRAINT `fk_leaderboard_inst` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_leaderboard_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Cuadro de honor oficial mensual, semestral e histórico de Didaktikos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `learning_resources`
--

DROP TABLE IF EXISTS `learning_resources`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `learning_resources` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lesson_version_id` bigint(20) unsigned NOT NULL,
  `simulator_id` bigint(20) unsigned DEFAULT NULL,
  `resource_type` enum('didactic_deck_pptx','didactic_pdf','simulator_deep_link','wiki_article','lab_guide','video','cad_3d_model') NOT NULL,
  `title_es` varchar(190) NOT NULL,
  `file_or_route_path` varchar(255) NOT NULL,
  `citation_anchor` varchar(100) DEFAULT NULL,
  `slide_count` smallint(5) unsigned DEFAULT NULL,
  `metadata_json` longtext DEFAULT NULL,
  `display_order` tinyint(3) unsigned NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_learning_resources_lesson` (`lesson_version_id`,`display_order`),
  KEY `fk_resources_simulator` (`simulator_id`),
  CONSTRAINT `fk_resources_lesson_ver` FOREIGN KEY (`lesson_version_id`) REFERENCES `lesson_versions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_resources_simulator` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_resources_meta_json` CHECK (`metadata_json` is null or json_valid(`metadata_json`))
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Recursos pedagógicos (diapositivas 4b/5-8b/8b/8c/9b/12-14b/15-16b/17-18b, planos 3D y simuladores)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lesson_versions`
--

DROP TABLE IF EXISTS `lesson_versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lesson_versions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `lesson_id` bigint(20) unsigned NOT NULL,
  `version_label` varchar(20) NOT NULL DEFAULT '1.0.0',
  `editorial_status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'published',
  `author_user_id` bigint(20) unsigned NOT NULL,
  `reviewer_user_id` bigint(20) unsigned DEFAULT NULL,
  `title_es` varchar(190) NOT NULL,
  `title_en` varchar(190) DEFAULT NULL,
  `title_zh` varchar(190) DEFAULT NULL,
  `content_markdown_es` longtext NOT NULL,
  `content_markdown_en` longtext DEFAULT NULL,
  `content_markdown_zh` longtext DEFAULT NULL,
  `deck_pattern_meta_json` longtext DEFAULT NULL COMMENT 'Metadatos del patrón didáctico §17 (láminas, bloques, piso tipográfico)',
  `citation_anchor` varchar(120) NOT NULL COMMENT 'Ej. [F30·s01]..[F30·s50]',
  `confidence_level` enum('A','B','C') NOT NULL DEFAULT 'A',
  `changelog_note` text DEFAULT NULL,
  `published_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lesson_versions_label` (`lesson_id`,`version_label`),
  KEY `idx_lesson_versions_author` (`author_user_id`,`editorial_status`),
  KEY `fk_lesson_versions_reviewer` (`reviewer_user_id`),
  CONSTRAINT `fk_lesson_versions_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_lesson_versions_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_lesson_versions_reviewer` FOREIGN KEY (`reviewer_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_lesson_versions_deck_json` CHECK (`deck_pattern_meta_json` is null or json_valid(`deck_pattern_meta_json`))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Versiones auditables de lecciones y presentaciones didácticas (§17)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `lessons`
--

DROP TABLE IF EXISTS `lessons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `lessons` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `module_id` bigint(20) unsigned NOT NULL,
  `lesson_order` tinyint(3) unsigned NOT NULL,
  `lesson_code` varchar(40) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `published_lesson_version_id` bigint(20) unsigned DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lessons_mod_order` (`module_id`,`lesson_order`),
  UNIQUE KEY `uq_lessons_code` (`lesson_code`),
  KEY `fk_lessons_published_ver` (`published_lesson_version_id`),
  CONSTRAINT `fk_lessons_module` FOREIGN KEY (`module_id`) REFERENCES `course_modules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_lessons_published_ver` FOREIGN KEY (`published_lesson_version_id`) REFERENCES `lesson_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Lecciones o unidades didácticas de un módulo';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `license_agreements_log`
--

DROP TABLE IF EXISTS `license_agreements_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `license_agreements_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `spdx_identifier` varchar(80) NOT NULL DEFAULT 'GPL-3.0-only AND LicenseRef-HEUL-1.0',
  `agreement_type` enum('end_user_adhesion_heul_v1','contributor_public_domain_lfda_art109','institutional_non_appropriation_art83') NOT NULL,
  `related_course_version_id` bigint(20) unsigned DEFAULT NULL,
  `related_wiki_version_id` bigint(20) unsigned DEFAULT NULL,
  `agreement_text_sha256` char(64) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `accepted_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_license_log_user_type` (`user_id`,`agreement_type`),
  KEY `fk_license_log_cver` (`related_course_version_id`),
  KEY `fk_license_log_wver` (`related_wiki_version_id`),
  CONSTRAINT `fk_license_log_cver` FOREIGN KEY (`related_course_version_id`) REFERENCES `course_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_license_log_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_license_log_wver` FOREIGN KEY (`related_wiki_version_id`) REFERENCES `wiki_article_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Evidencia contractual de adhesión a GPL v3 + HEUL v1.0 y cesión de aportes (LFDA Arts. 83 y 109)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `maintenance_tickets`
--

DROP TABLE IF EXISTS `maintenance_tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `maintenance_tickets` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `ticket_code` varchar(30) NOT NULL,
  `reported_by_user_id` bigint(20) unsigned NOT NULL,
  `assigned_to_user_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Personal con rol Mantenimiento',
  `simulator_id` bigint(20) unsigned DEFAULT NULL,
  `category` enum('simulator_physics_bug','ui_i18n_issue','citation_discrepancy','auth_access','billing_seat','infrastructure_db') NOT NULL,
  `priority` enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
  `status` enum('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
  `subject` varchar(190) NOT NULL,
  `description` text NOT NULL,
  `resolution_notes` text DEFAULT NULL,
  `resolved_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_maintenance_tickets_code` (`ticket_code`),
  KEY `idx_maintenance_tickets_status` (`status`,`priority`,`assigned_to_user_id`),
  KEY `fk_tickets_reporter` (`reported_by_user_id`),
  KEY `fk_tickets_assignee` (`assigned_to_user_id`),
  KEY `fk_tickets_simulator` (`simulator_id`),
  CONSTRAINT `fk_tickets_assignee` FOREIGN KEY (`assigned_to_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tickets_reporter` FOREIGN KEY (`reported_by_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_tickets_simulator` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tickets de soporte y mantenimiento correctivo/preventivo';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `maintenance_windows`
--

DROP TABLE IF EXISTS `maintenance_windows`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `maintenance_windows` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `window_code` varchar(30) NOT NULL,
  `title` varchar(160) NOT NULL,
  `description` text NOT NULL,
  `affected_modules_json` longtext NOT NULL,
  `status` enum('scheduled','active','completed','canceled') NOT NULL DEFAULT 'scheduled',
  `scheduled_start_at` datetime(3) NOT NULL,
  `scheduled_end_at` datetime(3) NOT NULL,
  `created_by_user_id` bigint(20) unsigned NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_maintenance_windows_code` (`window_code`),
  KEY `fk_maint_windows_creator` (`created_by_user_id`),
  CONSTRAINT `fk_maint_windows_creator` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_maint_windows_json` CHECK (json_valid(`affected_modules_json`))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Ventanas de mantenimiento programado del servidor y contenedores';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `notification_type` enum('system','exam_release','grade_posted','achievement_unlocked','challenge_invite','maintenance_alert','license_seat') NOT NULL,
  `title` varchar(160) NOT NULL,
  `message` text NOT NULL,
  `action_url` varchar(255) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `read_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user_unread` (`user_id`,`is_read`,`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bandeja de notificaciones para alumnos, profesores, tutores y administradores';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `payment_gateway` enum('stripe','mercadopago','openpay','spei_transfer','manual_institutional','didaktikos_coins') NOT NULL,
  `gateway_transaction_ref` varchar(120) NOT NULL COMMENT 'ID de referencia en pasarela externa; jamás almacena PAN ni CVV',
  `payment_method_type` enum('card_tokenized','spei','oxxo_cash','institutional_po','in_app_coins') NOT NULL,
  `payment_status` enum('pending','succeeded','failed','refunded') NOT NULL DEFAULT 'succeeded',
  `amount_paid` decimal(10,2) NOT NULL,
  `currency_code` char(3) NOT NULL DEFAULT 'MXN',
  `card_last4` char(4) DEFAULT NULL,
  `paid_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_gateway_ref` (`payment_gateway`,`gateway_transaction_ref`),
  KEY `idx_payments_order_status` (`order_id`,`payment_status`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `purchase_orders` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Pagos verificados con referencia externa tokenizada cumpliendo PCI-DSS';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(80) NOT NULL,
  `module_group` enum('auth_rbac','universities','cms_wiki','evaluations_grades','simulators_telemetry','gamification','billing_licenses','maintenance_ops') NOT NULL,
  `name_es` varchar(140) NOT NULL,
  `description` text NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_permissions_code` (`code`),
  KEY `idx_permissions_module` (`module_group`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Permisos atómicos por módulo funcional';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `piloto_aplicaciones`
--

DROP TABLE IF EXISTS `piloto_aplicaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `piloto_aplicaciones` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `folio` varchar(16) NOT NULL,
  `forma_id` varchar(4) NOT NULL,
  `alumno_ref` varchar(64) DEFAULT NULL COMMENT 'seudÃ³nimo; nunca el nombre',
  `consentimiento` tinyint(1) NOT NULL DEFAULT 0,
  `estado` enum('abierta','cerrada','anulada') NOT NULL DEFAULT 'abierta',
  `iniciada_en` datetime NOT NULL,
  `cerrada_en` datetime DEFAULT NULL,
  `tiempo_total_s` int(10) unsigned DEFAULT NULL,
  `nota` decimal(6,2) DEFAULT NULL COMMENT 'porcentaje 0â€“100',
  `correctas` smallint(5) unsigned DEFAULT NULL,
  `errores` smallint(5) unsigned DEFAULT NULL,
  `omitidas` smallint(5) unsigned DEFAULT NULL,
  `seed` bigint(20) unsigned DEFAULT NULL COMMENT 'semilla del barajado de opciones',
  `payload_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'forma congelada: reactivos preparados y clave' CHECK (json_valid(`payload_json`)),
  `sexo` enum('M','F','X','ND') NOT NULL DEFAULT 'ND',
  `carrera` varchar(60) DEFAULT NULL,
  `semestre` tinyint(3) unsigned DEFAULT NULL,
  `ip_hash` char(64) DEFAULT NULL,
  `ua_hash` char(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_piloto_folio` (`folio`),
  KEY `idx_piloto_forma` (`forma_id`),
  KEY `idx_piloto_estado` (`estado`),
  CONSTRAINT `fk_piloto_apl_forma` FOREIGN KEY (`forma_id`) REFERENCES `piloto_formas` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Una aplicaciÃ³n del piloto por alumno';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `piloto_forma_items`
--

DROP TABLE IF EXISTS `piloto_forma_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `piloto_forma_items` (
  `forma_id` varchar(4) NOT NULL,
  `posicion` smallint(5) unsigned NOT NULL,
  `item_id` varchar(16) NOT NULL,
  `es_ancla` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`forma_id`,`posicion`),
  UNIQUE KEY `uq_piloto_forma_item` (`forma_id`,`item_id`),
  KEY `idx_piloto_item` (`item_id`),
  KEY `idx_piloto_ancla` (`es_ancla`),
  CONSTRAINT `fk_piloto_items_forma` FOREIGN KEY (`forma_id`) REFERENCES `piloto_formas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AsignaciÃ³n fija de reactivos por forma y posiciÃ³n';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `piloto_formas`
--

DROP TABLE IF EXISTS `piloto_formas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `piloto_formas` (
  `id` varchar(4) NOT NULL,
  `nombre` varchar(40) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `n_items` smallint(5) unsigned NOT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT 1,
  `creada_en` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Formas fijas del piloto psicomÃ©trico (Aâ€“E)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `piloto_respuestas`
--

DROP TABLE IF EXISTS `piloto_respuestas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `piloto_respuestas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `aplicacion_id` bigint(20) unsigned NOT NULL,
  `item_id` varchar(16) NOT NULL,
  `posicion` smallint(5) unsigned NOT NULL,
  `tipo` varchar(24) NOT NULL,
  `respuesta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Ã­ndices marcados, pares, punto o decisiÃ³n' CHECK (json_valid(`respuesta`)),
  `orden_opciones` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'orden presentado, para auditar el barajado' CHECK (json_valid(`orden_opciones`)),
  `puntaje` decimal(4,2) DEFAULT NULL COMMENT '0.00 a 1.00',
  `aciertos` tinyint(3) unsigned DEFAULT NULL,
  `errores` tinyint(3) unsigned DEFAULT NULL,
  `omitida` tinyint(1) NOT NULL DEFAULT 0,
  `tiempo_s` smallint(5) unsigned DEFAULT NULL,
  `respondida_en` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_piloto_resp` (`aplicacion_id`,`item_id`),
  KEY `idx_piloto_resp_item` (`item_id`),
  KEY `idx_piloto_resp_tipo` (`tipo`),
  CONSTRAINT `fk_piloto_resp_apl` FOREIGN KEY (`aplicacion_id`) REFERENCES `piloto_aplicaciones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Respuesta y puntaje por reactivo';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `plan_module_entitlements`
--

DROP TABLE IF EXISTS `plan_module_entitlements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `plan_module_entitlements` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `plan_id` bigint(20) unsigned NOT NULL,
  `simulator_id` bigint(20) unsigned DEFAULT NULL,
  `course_id` bigint(20) unsigned DEFAULT NULL,
  `access_level` enum('preview_only','full_interactive','exam_and_grading') NOT NULL DEFAULT 'full_interactive',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_plan_entitlements_plan` (`plan_id`),
  KEY `fk_entitlements_sim` (`simulator_id`),
  KEY `fk_entitlements_course` (`course_id`),
  CONSTRAINT `fk_entitlements_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_entitlements_plan` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_entitlements_sim` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Derechos de acceso a simuladores y cursos otorgados por cada plan';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `purchase_order_items`
--

DROP TABLE IF EXISTS `purchase_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_order_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint(20) unsigned NOT NULL,
  `store_item_id` bigint(20) unsigned DEFAULT NULL,
  `plan_id` bigint(20) unsigned DEFAULT NULL,
  `description` varchar(190) NOT NULL,
  `quantity` smallint(5) unsigned NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  KEY `fk_order_items_store` (`store_item_id`),
  KEY `fk_order_items_plan` (`plan_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_plan` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_store` FOREIGN KEY (`store_item_id`) REFERENCES `store_items` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partidas individuales dentro de una orden de compra';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `purchase_orders`
--

DROP TABLE IF EXISTS `purchase_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_orders` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_folio` varchar(40) NOT NULL,
  `buyer_user_id` bigint(20) unsigned NOT NULL,
  `institution_id` bigint(20) unsigned DEFAULT NULL,
  `subscription_id` bigint(20) unsigned DEFAULT NULL,
  `coupon_id` bigint(20) unsigned DEFAULT NULL,
  `order_status` enum('pending','paid','canceled','refunded') NOT NULL DEFAULT 'pending',
  `subtotal_amount` decimal(10,2) NOT NULL,
  `discount_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `tax_iva_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL,
  `currency_code` char(3) NOT NULL DEFAULT 'MXN',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_purchase_orders_folio` (`order_folio`),
  KEY `idx_purchase_orders_buyer` (`buyer_user_id`,`order_status`),
  KEY `fk_orders_inst` (`institution_id`),
  KEY `fk_orders_sub` (`subscription_id`),
  KEY `fk_orders_coupon` (`coupon_id`),
  CONSTRAINT `fk_orders_buyer` FOREIGN KEY (`buyer_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `discount_coupons` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_inst` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_sub` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Órdenes de compra comerciales, institucionales e in-app';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `role_id` bigint(20) unsigned NOT NULL,
  `permission_id` bigint(20) unsigned NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `idx_role_permissions_perm` (`permission_id`),
  CONSTRAINT `fk_role_permissions_perm` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_role_permissions_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Matriz N:M de permisos por rol';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `name_es` varchar(100) NOT NULL,
  `name_en` varchar(100) NOT NULL,
  `name_zh` varchar(100) NOT NULL,
  `scope_type` enum('global','institutional','hybrid') NOT NULL DEFAULT 'hybrid',
  `priority_level` smallint(5) unsigned NOT NULL DEFAULT 10,
  `is_system_role` tinyint(1) NOT NULL DEFAULT 1,
  `description` text NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo oficial de roles del modelo multi-rol RBAC';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `rubric_criteria`
--

DROP TABLE IF EXISTS `rubric_criteria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rubric_criteria` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rubric_id` bigint(20) unsigned NOT NULL,
  `criterion_order` tinyint(3) unsigned NOT NULL,
  `criterion_code` varchar(40) NOT NULL,
  `title` varchar(140) NOT NULL,
  `description` text NOT NULL,
  `weight_points` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rubric_criteria_order` (`rubric_id`,`criterion_order`),
  CONSTRAINT `fk_rubric_criteria_rubric` FOREIGN KEY (`rubric_id`) REFERENCES `rubrics` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Criterios ponderados de cada rúbrica de evaluación práctica';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `rubrics`
--

DROP TABLE IF EXISTS `rubrics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rubrics` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rubric_code` varchar(40) NOT NULL,
  `course_id` bigint(20) unsigned NOT NULL,
  `simulator_id` bigint(20) unsigned DEFAULT NULL,
  `title` varchar(160) NOT NULL,
  `description` text NOT NULL,
  `max_points` decimal(6,2) NOT NULL DEFAULT 100.00,
  `created_by_teacher_id` bigint(20) unsigned NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rubrics_code` (`rubric_code`),
  KEY `fk_rubrics_course` (`course_id`),
  KEY `fk_rubrics_simulator` (`simulator_id`),
  KEY `fk_rubrics_teacher` (`created_by_teacher_id`),
  CONSTRAINT `fk_rubrics_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rubrics_simulator` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_rubrics_teacher` FOREIGN KEY (`created_by_teacher_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Rúbricas académicas para evaluar prácticas de simulación y laboratorio';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `saved_game_sessions`
--

DROP TABLE IF EXISTS `saved_game_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saved_game_sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `simulator_id` bigint(20) unsigned NOT NULL,
  `slot_number` tinyint(3) unsigned NOT NULL DEFAULT 1 COMMENT 'Ranura 1..5 de guardado',
  `slot_title` varchar(120) NOT NULL,
  `session_state` enum('new_game','in_progress','completed') NOT NULL DEFAULT 'in_progress',
  `progress_pct` decimal(5,2) NOT NULL DEFAULT 0.00,
  `saved_state_json` longtext NOT NULL COMMENT 'Estado serializado de cables, pack Ns/Np o campeonato E-Prix',
  `last_played_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_saved_game_slot` (`user_id`,`simulator_id`,`slot_number`),
  KEY `fk_saved_games_sim` (`simulator_id`),
  CONSTRAINT `fk_saved_games_sim` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_saved_games_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_saved_games_json` CHECK (json_valid(`saved_state_json`))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partidas guardadas para continuar prácticas o campeonatos en cualquier dispositivo';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `schema_migrations_log`
--

DROP TABLE IF EXISTS `schema_migrations_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `schema_migrations_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `migration_version` varchar(40) NOT NULL,
  `script_filename` varchar(160) NOT NULL,
  `checksum_sha256` char(64) NOT NULL,
  `backup_file_reference` varchar(255) DEFAULT NULL,
  `executed_by` varchar(100) NOT NULL,
  `execution_time_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `status` enum('applied','rolled_back','failed') NOT NULL DEFAULT 'applied',
  `applied_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_schema_migrations_ver` (`migration_version`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Control de versiones de esquema SQL y respaldos mariadb-dump asociados';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_catalog`
--

DROP TABLE IF EXISTS `sim_catalog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_catalog` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sim_code` varchar(40) NOT NULL COMMENT 'bevWiring, bevPrinciples, hybridSeries, hybridParallel, hybridCombined, batteryLab, autonomy, eprix',
  `title_i18n_key` varchar(60) NOT NULL,
  `title_es` varchar(140) NOT NULL,
  `title_en` varchar(140) NOT NULL,
  `title_zh` varchar(140) NOT NULL,
  `category_group` enum('traction_bev','hybrids_hev','battery_design','autonomy_lab','competition_eprix','diagnostics_scan','mobile_robotics','iot_lab') NOT NULL,
  `route_url` varchar(180) NOT NULL COMMENT 'Ej. web/index.html?view=simulator&module=bevWiring',
  `icon_emoji` varchar(16) NOT NULL DEFAULT '?',
  `requires_auth_session` tinyint(1) NOT NULL DEFAULT 1,
  `engine_step_hz` smallint(5) unsigned NOT NULL DEFAULT 60 COMMENT '120 Hz en E-Prix/Battery, 60 Hz en Canvas/SVG',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sim_catalog_code` (`sim_code`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo de los 8 módulos de simulación interactivos de Simulador/';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_cell_chemistry_map`
--

DROP TABLE IF EXISTS `sim_cell_chemistry_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_cell_chemistry_map` (
  `cell_id` bigint(20) unsigned NOT NULL,
  `chemistry_id` bigint(20) unsigned NOT NULL,
  PRIMARY KEY (`cell_id`,`chemistry_id`),
  KEY `fk_cell_chem_chem` (`chemistry_id`),
  CONSTRAINT `fk_cell_chem_cell` FOREIGN KEY (`cell_id`) REFERENCES `sim_cells` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cell_chem_chem` FOREIGN KEY (`chemistry_id`) REFERENCES `sim_chemistries` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Químicas compatibles por formato de celda';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_cells`
--

DROP TABLE IF EXISTS `sim_cells`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_cells` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cell_code` varchar(40) NOT NULL COMMENT 'C18650, C21700, C26650, C32650, PRISM_LFP_100, PRISM_LFP_280, POUCH_NMC_40, GEN_*',
  `name_es` varchar(140) NOT NULL,
  `name_en` varchar(140) NOT NULL,
  `name_zh` varchar(140) NOT NULL,
  `form_factor` enum('cyl','prism','pouch') NOT NULL,
  `dimensions_label` varchar(80) NOT NULL,
  `capacity_ah` decimal(8,2) NOT NULL,
  `mass_kg` decimal(8,4) NOT NULL,
  `rint_ohm` decimal(8,5) NOT NULL,
  `volume_l` decimal(8,4) NOT NULL,
  `is_assumed_didactic` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 = marcado assumed: true (?) en battery_data.js',
  `notes_es` varchar(255) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sim_cells_code` (`cell_code`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo de celdas cilíndricas, prismáticas y pouch del Battery Design Lab';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_chemistries`
--

DROP TABLE IF EXISTS `sim_chemistries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_chemistries` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `chem_code` varchar(30) NOT NULL COMMENT 'PB_FLOODED, PB_AGM, NICD, NIMH, LFP, LMO, NCM, LTO, SUPERCAP',
  `name_es` varchar(120) NOT NULL,
  `name_en` varchar(120) NOT NULL,
  `name_zh` varchar(120) NOT NULL,
  `v_nominal` decimal(5,2) NOT NULL,
  `v_min_cut` decimal(5,2) NOT NULL,
  `v_max_cut` decimal(5,2) NOT NULL,
  `wh_kg_min` decimal(6,2) NOT NULL,
  `wh_kg_max` decimal(6,2) NOT NULL,
  `wh_l_min` decimal(6,2) NOT NULL,
  `wh_l_max` decimal(6,2) NOT NULL,
  `w_kg_min` decimal(8,2) NOT NULL,
  `w_kg_max` decimal(8,2) NOT NULL,
  `cycles_min` int(10) unsigned NOT NULL,
  `cycles_max` int(10) unsigned NOT NULL,
  `self_discharge_month_pct` decimal(5,2) NOT NULL,
  `coulombic_efficiency` decimal(5,3) NOT NULL,
  `charge_c_max` decimal(6,2) NOT NULL,
  `discharge_cont_c_max` decimal(6,2) NOT NULL,
  `discharge_peak_c_max` decimal(6,2) NOT NULL,
  `peukert_k` decimal(5,3) NOT NULL,
  `cost_per_kwh_usd` decimal(8,2) NOT NULL,
  `thermal_limit_2025_c` decimal(5,2) DEFAULT NULL COMMENT 'Norma 1 mar 2025 [F43·s07]: LFP <= 65 °C, NCM <= 60 °C',
  `safety_level` varchar(60) NOT NULL,
  `citation_anchor` varchar(120) NOT NULL,
  `confidence_level` enum('A','B','C') NOT NULL DEFAULT 'A',
  `is_selectable` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sim_chemistries_code` (`chem_code`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Base de materiales y químicas de baterías sincronizada con Anexo D.5 y battery_data.js';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_electrical_loads`
--

DROP TABLE IF EXISTS `sim_electrical_loads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_electrical_loads` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `load_code` varchar(40) NOT NULL,
  `voltage_domain` enum('hv_bus','lv_12v') NOT NULL,
  `name_es` varchar(140) NOT NULL,
  `name_en` varchar(140) NOT NULL,
  `name_zh` varchar(140) NOT NULL,
  `power_min_w` decimal(8,2) NOT NULL,
  `power_max_w` decimal(8,2) NOT NULL,
  `power_nominal_w` decimal(8,2) NOT NULL,
  `current_typical_a` decimal(6,2) DEFAULT NULL,
  `duty_cycle_min_pct` decimal(5,2) NOT NULL,
  `duty_cycle_max_pct` decimal(5,2) NOT NULL,
  `duty_cycle_default_pct` decimal(5,2) NOT NULL,
  `is_parasitic_24h` tinyint(1) NOT NULL DEFAULT 0,
  `citation_anchor` varchar(80) NOT NULL DEFAULT '[F30·s15] [Anexo D.7]',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sim_loads_code` (`load_code`),
  KEY `idx_sim_loads_domain` (`voltage_domain`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo de cargas auxiliares de alta tensión y red de 12 V para cálculo de autonomía';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_fault_definitions`
--

DROP TABLE IF EXISTS `sim_fault_definitions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_fault_definitions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `fault_code` varchar(40) NOT NULL COMMENT 'F_CELL_RINT..F_SYS_DERATE',
  `fault_level` enum('cell','module','pack','system') NOT NULL,
  `name_es` varchar(140) NOT NULL,
  `name_en` varchar(140) NOT NULL,
  `name_zh` varchar(140) NOT NULL,
  `physical_effect_es` varchar(255) NOT NULL,
  `default_magnitude` decimal(8,4) DEFAULT NULL,
  `bms_alarm_level` tinyint(3) unsigned NOT NULL DEFAULT 2 COMMENT '1=Precaución, 2=Alarma, 3=Crítico',
  `detection_delay_s` smallint(5) unsigned NOT NULL DEFAULT 0,
  `is_thermal_hazard` tinyint(1) NOT NULL DEFAULT 0,
  `citation_anchor` varchar(80) NOT NULL DEFAULT '[Anexo D.8]',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sim_faults_code` (`fault_code`),
  KEY `idx_sim_faults_level` (`fault_level`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catálogo de 19 fallas inyectables en 4 niveles (Celda, Módulo, Pack, Sistema)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_run_autonomy_details`
--

DROP TABLE IF EXISTS `sim_run_autonomy_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_run_autonomy_details` (
  `simulation_run_id` bigint(20) unsigned NOT NULL,
  `vehicle_profile` enum('sedan','suv','van','custom') NOT NULL DEFAULT 'sedan',
  `homologation_cycle` enum('NEDC','WLTC','CLTC','constant_60kmh') NOT NULL DEFAULT 'WLTC',
  `vehicle_mass_kg` decimal(8,2) NOT NULL,
  `battery_capacity_kwh` decimal(6,2) NOT NULL,
  `usable_soc_window_pct` decimal(5,2) NOT NULL DEFAULT 80.00,
  `ambient_temp_c` decimal(5,2) NOT NULL DEFAULT 25.00,
  `road_slope_pct` decimal(5,2) NOT NULL DEFAULT 0.00,
  `active_hv_loads_json` longtext NOT NULL COMMENT 'Cargas HV activas (A/C, PTC, bomba de calor) y potencia',
  `active_lv_loads_json` longtext NOT NULL COMMENT 'Cargas de 12 V activas',
  `auxiliary_power_total_w` decimal(8,2) NOT NULL DEFAULT 400.00,
  `consumption_wh_km` decimal(6,2) NOT NULL,
  `estimated_range_km` decimal(7,2) NOT NULL,
  `regen_recovered_kwh` decimal(6,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`simulation_run_id`),
  KEY `idx_autonomy_profile_cycle` (`vehicle_profile`,`homologation_cycle`),
  CONSTRAINT `fk_run_auto_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_run_auto_hv_json` CHECK (json_valid(`active_hv_loads_json`)),
  CONSTRAINT `chk_run_auto_lv_json` CHECK (json_valid(`active_lv_loads_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Parámetros vehiculares, cargas auxiliares, consumo Wh/km y autonomía estimada';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_run_battery_details`
--

DROP TABLE IF EXISTS `sim_run_battery_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_run_battery_details` (
  `simulation_run_id` bigint(20) unsigned NOT NULL,
  `application_profile` varchar(30) NOT NULL DEFAULT 'urbano' COMMENT 'urbano, sedan, bus, camion, scooter, respaldo, arranque',
  `chemistry_id` bigint(20) unsigned NOT NULL,
  `cell_id` bigint(20) unsigned NOT NULL,
  `validation_case_id` bigint(20) unsigned DEFAULT NULL COMMENT 'FK a V1..V7 cuando la corrida verifica un caso canónico',
  `injected_fault_id` bigint(20) unsigned DEFAULT NULL COMMENT 'FK a sim_fault_definitions cuando se inyecta falla',
  `fault_magnitude` decimal(8,4) DEFAULT NULL,
  `series_ns` smallint(5) unsigned NOT NULL,
  `parallel_np` smallint(5) unsigned NOT NULL,
  `cooling_mode` enum('none','air','liquid') NOT NULL DEFAULT 'liquid',
  `ambient_temp_c` decimal(5,2) NOT NULL DEFAULT 25.00,
  `c_rate_discharge` decimal(5,2) NOT NULL DEFAULT 1.00,
  `v_pack_nominal` decimal(8,2) NOT NULL,
  `v_pack_terminal_min` decimal(8,2) NOT NULL,
  `capacity_pack_ah` decimal(8,2) NOT NULL,
  `energy_pack_kwh` decimal(8,2) NOT NULL,
  `mass_pack_kg` decimal(8,2) NOT NULL,
  `specific_energy_wh_kg` decimal(6,2) NOT NULL,
  `rint_pack_mohm` decimal(8,3) NOT NULL,
  `t_max_reached_c` decimal(6,2) NOT NULL,
  `final_soc_pct` decimal(5,2) NOT NULL,
  `final_soh_pct` decimal(5,2) NOT NULL DEFAULT 100.00,
  `derating_triggered` tinyint(1) NOT NULL DEFAULT 0,
  `bms_highest_alarm_level` tinyint(3) unsigned NOT NULL DEFAULT 0 COMMENT '0=Normal, 1=Alerta, 2=Falla, 3=Crítico',
  `validation_passed` tinyint(1) DEFAULT NULL,
  `kpis_summary_json` longtext DEFAULT NULL,
  PRIMARY KEY (`simulation_run_id`),
  KEY `idx_battery_run_chem_case` (`chemistry_id`,`validation_case_id`),
  KEY `idx_battery_run_fault` (`injected_fault_id`),
  KEY `fk_run_bat_cell` (`cell_id`),
  KEY `fk_run_bat_valcase` (`validation_case_id`),
  CONSTRAINT `fk_run_bat_cell` FOREIGN KEY (`cell_id`) REFERENCES `sim_cells` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_run_bat_chem` FOREIGN KEY (`chemistry_id`) REFERENCES `sim_chemistries` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_run_bat_fault` FOREIGN KEY (`injected_fault_id`) REFERENCES `sim_fault_definitions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_run_bat_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_run_bat_valcase` FOREIGN KEY (`validation_case_id`) REFERENCES `sim_validation_cases` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_run_bat_kpis_json` CHECK (`kpis_summary_json` is null or json_valid(`kpis_summary_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configuración del pack (Ns, Np, química, fallas) y KPIs electrotérmicos del Battery Design Lab';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_run_eprix_details`
--

DROP TABLE IF EXISTS `sim_run_eprix_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_run_eprix_details` (
  `simulation_run_id` bigint(20) unsigned NOT NULL,
  `car_preset_id` bigint(20) unsigned NOT NULL,
  `circuit_id` bigint(20) unsigned NOT NULL,
  `prng_seed` int(10) unsigned NOT NULL COMMENT 'Semilla determinista Mulberry32 (?seed=1234)',
  `laps_target` tinyint(3) unsigned NOT NULL DEFAULT 4,
  `laps_completed` tinyint(3) unsigned NOT NULL DEFAULT 4,
  `total_race_time_ms` int(10) unsigned NOT NULL,
  `best_lap_time_ms` int(10) unsigned DEFAULT NULL,
  `finish_position` tinyint(3) unsigned NOT NULL COMMENT '1..4 posición final frente a rivales IA',
  `is_dnf` tinyint(1) NOT NULL DEFAULT 0,
  `dnf_reason` enum('none','thermal_cutoff_60c','soc_depleted','user_abort') NOT NULL DEFAULT 'none',
  `initial_soc_pct` decimal(5,2) NOT NULL DEFAULT 90.00,
  `final_soc_pct` decimal(5,2) NOT NULL,
  `max_temp_c` decimal(6,2) NOT NULL,
  `energy_battery_out_kwh` decimal(7,4) NOT NULL,
  `energy_wheels_traction_kwh` decimal(7,4) NOT NULL,
  `energy_joule_loss_kwh` decimal(7,4) NOT NULL,
  `energy_regen_in_kwh` decimal(7,4) NOT NULL,
  `energy_ledger_error_pct` decimal(6,3) NOT NULL COMMENT 'Auditoría de conservación de energía (debe estar dentro de ±2.000 %)',
  `opponents_results_json` longtext DEFAULT NULL,
  PRIMARY KEY (`simulation_run_id`),
  KEY `idx_eprix_leaderboard` (`circuit_id`,`car_preset_id`,`is_dnf`,`total_race_time_ms`),
  KEY `fk_run_eprix_preset` (`car_preset_id`),
  CONSTRAINT `fk_run_eprix_circuit` FOREIGN KEY (`circuit_id`) REFERENCES `eprix_circuits` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_run_eprix_preset` FOREIGN KEY (`car_preset_id`) REFERENCES `eprix_car_presets` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_run_eprix_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_run_eprix_ledger` CHECK (abs(`energy_ledger_error_pct`) <= 5.000),
  CONSTRAINT `chk_run_eprix_opponents_json` CHECK (`opponents_results_json` is null or json_valid(`opponents_results_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Resultados de carrera E-Prix con semilla Mulberry32, DNF térmico y ledger energético ±2%';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_run_wiring_details`
--

DROP TABLE IF EXISTS `sim_run_wiring_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_run_wiring_details` (
  `simulation_run_id` bigint(20) unsigned NOT NULL,
  `module_code` enum('bevWiring','bevPrinciples','hybridSeries','hybridParallel','hybridCombined') NOT NULL,
  `total_required_connections` tinyint(3) unsigned NOT NULL,
  `correct_connections` tinyint(3) unsigned NOT NULL,
  `wiring_errors_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `hints_used_count` smallint(5) unsigned NOT NULL DEFAULT 0,
  `validation_passed` tinyint(1) NOT NULL DEFAULT 0,
  `connections_snapshot_json` longtext NOT NULL COMMENT 'Lista JSON de enlaces terminal-a-terminal y tipo de cable/flecha',
  PRIMARY KEY (`simulation_run_id`),
  KEY `idx_wiring_module_passed` (`module_code`,`validation_passed`),
  CONSTRAINT `fk_run_wiring_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_run_wiring_json` CHECK (json_valid(`connections_snapshot_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Resultados y conexiones realizadas en los 5 módulos de cableado y principios BEV/HEV';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sim_validation_cases`
--

DROP TABLE IF EXISTS `sim_validation_cases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sim_validation_cases` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `case_code` varchar(10) NOT NULL COMMENT 'V1 a V7',
  `title_es` varchar(160) NOT NULL,
  `verified_phenomenon_es` varchar(190) NOT NULL,
  `expected_summary_es` varchar(255) NOT NULL,
  `input_parameters_json` longtext NOT NULL,
  `expected_kpis_json` longtext NOT NULL,
  `tolerance_pct` decimal(5,2) NOT NULL DEFAULT 2.00,
  `citation_anchor` varchar(80) NOT NULL DEFAULT '[F42·§21.5] [Anexo D.9]',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sim_val_cases_code` (`case_code`),
  CONSTRAINT `chk_sim_val_inputs_json` CHECK (json_valid(`input_parameters_json`)),
  CONSTRAINT `chk_sim_val_kpis_json` CHECK (json_valid(`expected_kpis_json`))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Suite canónica de 7 casos de validación empírica V1-V7 del Battery Design Lab';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `simulation_runs`
--

DROP TABLE IF EXISTS `simulation_runs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `simulation_runs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `run_uuid` char(36) NOT NULL DEFAULT uuid(),
  `simulator_id` bigint(20) unsigned NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `group_id` bigint(20) unsigned DEFAULT NULL,
  `lesson_version_id` bigint(20) unsigned DEFAULT NULL,
  `run_mode` enum('practice','validation_case','exam_lab','free_play','competition') NOT NULL DEFAULT 'practice',
  `completion_status` enum('completed','dnf_thermal','dnf_soc','aborted','failed_validation') NOT NULL DEFAULT 'completed',
  `score_pct` decimal(5,2) DEFAULT NULL,
  `xp_awarded` int(10) unsigned NOT NULL DEFAULT 0,
  `duration_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `client_version` varchar(30) NOT NULL DEFAULT '2.3.0',
  `metrics_json` longtext DEFAULT NULL COMMENT 'MÃ©tricas relevantes de la sesiÃ³n de simulaciÃ³n en JSON',
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `finished_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_simulation_runs_uuid` (`run_uuid`),
  KEY `idx_sim_runs_user_sim` (`user_id`,`simulator_id`,`started_at`),
  KEY `idx_sim_runs_group_status` (`group_id`,`simulator_id`,`completion_status`),
  KEY `fk_sim_runs_simulator` (`simulator_id`),
  KEY `fk_sim_runs_lesson_ver` (`lesson_version_id`),
  CONSTRAINT `fk_sim_runs_group` FOREIGN KEY (`group_id`) REFERENCES `course_groups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_sim_runs_lesson_ver` FOREIGN KEY (`lesson_version_id`) REFERENCES `lesson_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_sim_runs_simulator` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_sim_runs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Encabezado maestro de toda corrida ejecutada en cualquiera de los simuladores';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `simulation_telemetry_samples`
--

DROP TABLE IF EXISTS `simulation_telemetry_samples`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `simulation_telemetry_samples` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `simulation_run_id` bigint(20) unsigned NOT NULL,
  `sample_seq` int(10) unsigned NOT NULL COMMENT 'Secuencia 0, 1, 2... de muestra submuestreada o evento BMS',
  `elapsed_ms` int(10) unsigned NOT NULL,
  `voltage_v` decimal(8,2) NOT NULL,
  `current_a` decimal(8,2) NOT NULL,
  `soc_pct` decimal(5,2) NOT NULL,
  `temp_c` decimal(6,2) NOT NULL,
  `speed_kmh` decimal(6,2) DEFAULT NULL,
  `power_kw` decimal(8,3) NOT NULL,
  `track_distance_m` decimal(8,2) DEFAULT NULL,
  `derating_factor` decimal(4,3) NOT NULL DEFAULT 1.000,
  `event_flag` enum('periodic_sample','bms_warning','derating_active','lap_cross','fault_injected','thermal_cutoff') NOT NULL DEFAULT 'periodic_sample',
  `recorded_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`,`recorded_at`),
  UNIQUE KEY `uq_telemetry_run_seq_time` (`simulation_run_id`,`sample_seq`,`recorded_at`),
  KEY `idx_telemetry_run_elapsed` (`simulation_run_id`,`elapsed_ms`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Series temporales de telemetría con muestreo controlado y particionamiento por fecha'
 PARTITION BY RANGE (to_days(`recorded_at`))
(PARTITION `p2026_q4` VALUES LESS THAN (740347) ENGINE = InnoDB,
 PARTITION `p2027_q1` VALUES LESS THAN (740437) ENGINE = InnoDB,
 PARTITION `p2027_q2` VALUES LESS THAN (740528) ENGINE = InnoDB,
 PARTITION `p_future` VALUES LESS THAN MAXVALUE ENGINE = InnoDB);
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `store_items`
--

DROP TABLE IF EXISTS `store_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `item_code` varchar(40) NOT NULL,
  `item_category` enum('course_pass','avatar_skin','kit_hardware_didactico','certification_exam','simulator_expansion') NOT NULL,
  `name_es` varchar(140) NOT NULL,
  `name_en` varchar(140) NOT NULL,
  `name_zh` varchar(140) NOT NULL,
  `price_mxn` decimal(10,2) NOT NULL DEFAULT 0.00,
  `price_coins` int(10) unsigned DEFAULT NULL COMMENT 'Precio alternativo en monedas ganadas por gamificación',
  `stock_available` int(10) unsigned DEFAULT NULL COMMENT 'NULL = producto digital ilimitado',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_store_items_code` (`item_code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Artículos físicos y digitales de la sección COMPRAS de Didaktikos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `student_tutor_links`
--

DROP TABLE IF EXISTS `student_tutor_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_tutor_links` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `student_user_id` bigint(20) unsigned NOT NULL,
  `tutor_user_id` bigint(20) unsigned NOT NULL,
  `relationship_type` enum('academic_advisor','parent_guardian','thesis_director','peer_mentor') NOT NULL DEFAULT 'academic_advisor',
  `can_view_grades` tinyint(1) NOT NULL DEFAULT 1,
  `can_receive_alerts` tinyint(1) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `linked_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_tutor` (`student_user_id`,`tutor_user_id`),
  KEY `idx_tutor_links_tutor` (`tutor_user_id`,`is_active`),
  CONSTRAINT `fk_tutor_links_student` FOREIGN KEY (`student_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_tutor_links_tutor` FOREIGN KEY (`tutor_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Relación de seguimiento entre Tutores y uno o varios Alumnos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `subject_areas`
--

DROP TABLE IF EXISTS `subject_areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `subject_areas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(50) NOT NULL COMMENT 'electromovilidad, robotica, arduino, diseno, electronica, programacion',
  `name_es` varchar(120) NOT NULL,
  `name_en` varchar(120) NOT NULL,
  `name_zh` varchar(120) NOT NULL,
  `icon_emoji` varchar(16) NOT NULL DEFAULT '⚡',
  `accent_color_hex` char(7) NOT NULL DEFAULT '#02C8A7',
  `display_order` tinyint(3) unsigned NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `landing_status` enum('disponible','en_desarrollo','proximamente') NOT NULL DEFAULT 'proximamente' COMMENT 'Estado público en el portal multiárea index.html',
  `landing_page` varchar(120) DEFAULT NULL COMMENT 'Archivo HTML público del área (ej. electromovilidad.html, robotica-movil.html)',
  `landing_order` tinyint(3) unsigned DEFAULT NULL COMMENT 'Orden de aparición en la rejilla de 5 áreas del portal (1..5)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subject_areas_slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Áreas temáticas de la estructura curricular Didaktikos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `subscription_plans`
--

DROP TABLE IF EXISTS `subscription_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `subscription_plans` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `plan_code` varchar(40) NOT NULL COMMENT 'FREE_GUEST, STUDENT_PRO, COURSE_PASS, INST_TECNM',
  `name_es` varchar(140) NOT NULL,
  `name_en` varchar(140) NOT NULL,
  `plan_type` enum('free','individual_student','per_course','institutional_university') NOT NULL,
  `billing_cycle` enum('none','monthly','semester','annual','one_time') NOT NULL,
  `price_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `currency_code` char(3) NOT NULL DEFAULT 'MXN',
  `max_student_seats` int(10) unsigned NOT NULL DEFAULT 1,
  `max_teacher_seats` int(10) unsigned NOT NULL DEFAULT 0,
  `includes_offline_bundle` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subscription_plans_code` (`plan_code`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Planes comerciales y licencias académicas por individuo, curso o universidad';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `subscriptions`
--

DROP TABLE IF EXISTS `subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `subscriptions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `subscription_uuid` char(36) NOT NULL DEFAULT uuid(),
  `plan_id` bigint(20) unsigned NOT NULL,
  `subscriber_user_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Titular individual o administrador de cuenta',
  `institution_id` bigint(20) unsigned DEFAULT NULL COMMENT 'Universidad titular en planes institucionales',
  `status` enum('active','trialing','past_due','canceled','expired') NOT NULL DEFAULT 'active',
  `contracted_student_seats` int(10) unsigned NOT NULL DEFAULT 1,
  `contracted_teacher_seats` int(10) unsigned NOT NULL DEFAULT 0,
  `starts_at` datetime(3) NOT NULL,
  `ends_at` datetime(3) NOT NULL,
  `auto_renew` tinyint(1) NOT NULL DEFAULT 1,
  `canceled_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subscriptions_uuid` (`subscription_uuid`),
  KEY `idx_subscriptions_inst_status` (`institution_id`,`status`,`ends_at`),
  KEY `idx_subscriptions_user_status` (`subscriber_user_id`,`status`,`ends_at`),
  KEY `fk_subscriptions_plan` (`plan_id`),
  CONSTRAINT `fk_subscriptions_inst` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_subscriptions_plan` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_subscriptions_user` FOREIGN KEY (`subscriber_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Suscripciones individuales y convenios de licenciamiento universitario';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `system_health_checks`
--

DROP TABLE IF EXISTS `system_health_checks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_health_checks` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `simulator_id` bigint(20) unsigned DEFAULT NULL,
  `check_suite` enum('verify_site_static','browser_test_e2e','audit_citations','battery_validation_v1_v7','eprix_physics_tests','mariadb_replica_check') NOT NULL,
  `health_status` enum('healthy','degraded','outage') NOT NULL DEFAULT 'healthy',
  `assertions_passed` smallint(5) unsigned NOT NULL DEFAULT 0,
  `assertions_failed` smallint(5) unsigned NOT NULL DEFAULT 0,
  `latency_ms` int(10) unsigned NOT NULL DEFAULT 0,
  `report_details_json` longtext DEFAULT NULL,
  `checked_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `idx_health_checks_suite_time` (`check_suite`,`checked_at`),
  KEY `fk_health_checks_sim` (`simulator_id`),
  CONSTRAINT `fk_health_checks_sim` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_health_checks_json` CHECK (`report_details_json` is null or json_valid(`report_details_json`))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Monitoreo de salud técnica de simuladores, pruebas E2E y base de datos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `timed_challenges`
--

DROP TABLE IF EXISTS `timed_challenges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `timed_challenges` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `challenge_code` varchar(40) NOT NULL,
  `simulator_id` bigint(20) unsigned NOT NULL,
  `title_es` varchar(160) NOT NULL,
  `description_es` text NOT NULL,
  `target_rules_json` longtext NOT NULL,
  `xp_reward` int(10) unsigned NOT NULL DEFAULT 300,
  `starts_at` datetime(3) NOT NULL,
  `ends_at` datetime(3) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_timed_challenges_code` (`challenge_code`),
  KEY `idx_timed_challenges_window` (`starts_at`,`ends_at`,`is_active`),
  KEY `fk_timed_challenges_sim` (`simulator_id`),
  CONSTRAINT `fk_timed_challenges_sim` FOREIGN KEY (`simulator_id`) REFERENCES `sim_catalog` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_timed_challenges_json` CHECK (json_valid(`target_rules_json`))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Retos temporales semanales o mensuales del ecosistema Didaktikos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_achievements`
--

DROP TABLE IF EXISTS `user_achievements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_achievements` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `achievement_id` bigint(20) unsigned NOT NULL,
  `simulation_run_id` bigint(20) unsigned DEFAULT NULL,
  `unlocked_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_achievement` (`user_id`,`achievement_id`),
  KEY `fk_user_ach_achievement` (`achievement_id`),
  KEY `fk_user_ach_sim_run` (`simulation_run_id`),
  CONSTRAINT `fk_user_ach_achievement` FOREIGN KEY (`achievement_id`) REFERENCES `achievements` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_user_ach_sim_run` FOREIGN KEY (`simulation_run_id`) REFERENCES `simulation_runs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_user_ach_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Desbloqueos de medallas y logros de 3 niveles por alumno';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_gamification_state`
--

DROP TABLE IF EXISTS `user_gamification_state`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_gamification_state` (
  `user_id` bigint(20) unsigned NOT NULL,
  `current_rank_id` bigint(20) unsigned NOT NULL,
  `current_level` smallint(5) unsigned NOT NULL DEFAULT 1,
  `total_xp_points` int(10) unsigned NOT NULL DEFAULT 0 COMMENT 'PUNTOS acumulados mostrados en .ddk-points-pill',
  `spendable_coins` int(10) unsigned NOT NULL DEFAULT 0 COMMENT 'Créditos canjeables en sección COMPRAS in-app',
  `current_streak_days` smallint(5) unsigned NOT NULL DEFAULT 1,
  `best_streak_days` smallint(5) unsigned NOT NULL DEFAULT 1,
  `last_activity_date` date DEFAULT NULL,
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`user_id`),
  KEY `idx_user_gamification_xp` (`total_xp_points` DESC),
  KEY `fk_user_gam_rank` (`current_rank_id`),
  CONSTRAINT `fk_user_gam_rank` FOREIGN KEY (`current_rank_id`) REFERENCES `gamification_ranks` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_user_gam_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Estado en vivo del HUD gamificado Didaktikos por usuario';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_oauth_identities`
--

DROP TABLE IF EXISTS `user_oauth_identities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_oauth_identities` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `provider` enum('google','microsoft','github','tecnm_sso') NOT NULL DEFAULT 'google',
  `provider_subject_id` varchar(190) NOT NULL COMMENT 'Claim sub verificada en servidor del JWT de Google',
  `provider_email` varchar(190) DEFAULT NULL,
  `avatar_picture_url` varchar(255) DEFAULT NULL,
  `raw_profile_json` longtext DEFAULT NULL,
  `last_authenticated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_oauth_provider_sub` (`provider`,`provider_subject_id`),
  KEY `idx_oauth_user` (`user_id`),
  CONSTRAINT `fk_oauth_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_oauth_raw_profile_json` CHECK (`raw_profile_json` is null or json_valid(`raw_profile_json`))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Vínculo de cuentas locales con proveedores externos OAuth2/OIDC';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_preferences`
--

DROP TABLE IF EXISTS `user_preferences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_preferences` (
  `user_id` bigint(20) unsigned NOT NULL,
  `lang_code` enum('es','en','zh') NOT NULL DEFAULT 'es' COMMENT 'Sincronizado con SUPPORTED_LANGS y simulador_lang',
  `theme_code` enum('sky','golden','coral','aquamarine','purple') NOT NULL DEFAULT 'sky' COMMENT '5 temas oficiales de didaktikos-tokens.css',
  `dark_mode` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 = data-mode=dark espacial (#1A132B), 0 = claro',
  `sound_enabled` tinyint(1) NOT NULL DEFAULT 1 COMMENT 'Sintetizador Web Audio API (web/js/audio.js)',
  `notifications_enabled` tinyint(1) NOT NULL DEFAULT 1,
  `high_contrast_mode` tinyint(1) NOT NULL DEFAULT 0,
  `telemetry_hud_hz` tinyint(3) unsigned NOT NULL DEFAULT 10,
  `extra_ui_settings_json` longtext DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_user_preferences_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_user_preferences_json` CHECK (`extra_ui_settings_json` is null or json_valid(`extra_ui_settings_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Preferencias visuales, de audio e idioma del usuario en Didaktikos y Simulador';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_profiles`
--

DROP TABLE IF EXISTS `user_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profiles` (
  `user_id` bigint(20) unsigned NOT NULL,
  `display_name` varchar(120) NOT NULL,
  `first_name` varchar(120) NOT NULL,
  `last_name` varchar(120) NOT NULL,
  `second_last_name` varchar(120) DEFAULT NULL,
  `avatar_url` varchar(255) NOT NULL DEFAULT 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png',
  `student_enrollment_code` varchar(40) DEFAULT NULL COMMENT 'Matrícula o número de control escolar (ej. TecNM 22090001)',
  `academic_title` varchar(120) DEFAULT NULL COMMENT 'Grado académico o título para profesores y usuarios mayores',
  `bio` text DEFAULT NULL,
  `country_code` char(2) NOT NULL DEFAULT 'MX',
  `timezone_name` varchar(64) NOT NULL DEFAULT 'America/Mexico_City',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_user_profiles_enrollment` (`student_enrollment_code`),
  CONSTRAINT `fk_user_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Perfil público y académico extendido de alumnos, docentes, tutores y aportadores';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_roles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `role_id` bigint(20) unsigned NOT NULL,
  `institution_id` bigint(20) unsigned DEFAULT NULL COMMENT 'NULL = alcance global; ID = alcance acotado a esa universidad',
  `granted_by_user_id` bigint(20) unsigned DEFAULT NULL,
  `assignment_note` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `granted_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `expires_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_role_scope` (`user_id`,`role_id`,`institution_id`),
  KEY `idx_user_roles_institution` (`institution_id`,`role_id`,`is_active`),
  KEY `fk_user_roles_role` (`role_id`),
  KEY `fk_user_roles_granter` (`granted_by_user_id`),
  CONSTRAINT `fk_user_roles_granter` FOREIGN KEY (`granted_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_user_roles_inst` FOREIGN KEY (`institution_id`) REFERENCES `institutions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Asignación de múltiples roles por usuario (global o institucional)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_sensitive_data`
--

DROP TABLE IF EXISTS `user_sensitive_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_sensitive_data` (
  `user_id` bigint(20) unsigned NOT NULL,
  `curp` varchar(18) DEFAULT NULL COMMENT 'CURP oficial de 18 caracteres para validación docente/escolar en México',
  `rfc` varchar(13) DEFAULT NULL COMMENT 'RFC de 12 o 13 caracteres para profesores evaluadores y facturación CFDI',
  `mobile_phone` varchar(25) DEFAULT NULL,
  `emergency_contact_phone` varchar(25) DEFAULT NULL,
  `tax_regime_code` varchar(10) DEFAULT NULL COMMENT 'Clave de régimen fiscal SAT (ej. 605, 612, 626)',
  `postal_code` varchar(10) DEFAULT NULL,
  `institutional_verified` tinyint(1) NOT NULL DEFAULT 0,
  `verified_by_user_id` bigint(20) unsigned DEFAULT NULL,
  `verified_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_user_sensitive_curp` (`curp`),
  UNIQUE KEY `uq_user_sensitive_rfc` (`rfc`),
  KEY `idx_user_sensitive_verified` (`institutional_verified`),
  KEY `fk_user_sensitive_verifier` (`verified_by_user_id`),
  CONSTRAINT `fk_user_sensitive_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_user_sensitive_verifier` FOREIGN KEY (`verified_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_user_sensitive_curp_len` CHECK (`curp` is null or char_length(`curp`) = 18),
  CONSTRAINT `chk_user_sensitive_rfc_len` CHECK (`rfc` is null or char_length(`rfc`) between 12 and 13)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Datos personales sensibles segregados por seguridad y privacidad (CURP, RFC, teléfono)';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_sessions`
--

DROP TABLE IF EXISTS `user_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `session_token_id` char(36) NOT NULL DEFAULT uuid(),
  `user_id` bigint(20) unsigned NOT NULL,
  `token_sha256` char(64) NOT NULL COMMENT 'SHA-256 del token de cookie HttpOnly',
  `auth_method` enum('local_password','google_oauth','demo_token','sso') NOT NULL DEFAULT 'local_password',
  `ip_address` varchar(45) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `next_redirect_path` varchar(255) DEFAULT NULL COMMENT 'Ruta interna saneada por safeNext()',
  `issued_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `expires_at` datetime(3) NOT NULL,
  `last_seen_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `revoked_at` datetime(3) DEFAULT NULL,
  `revoked_reason` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_sessions_uuid` (`session_token_id`),
  UNIQUE KEY `uq_user_sessions_hash` (`token_sha256`),
  KEY `idx_user_sessions_active` (`user_id`,`revoked_at`,`expires_at`),
  CONSTRAINT `fk_user_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Sesiones autenticadas en servidor con soporte de revocación inmediata';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `public_id` char(36) NOT NULL DEFAULT uuid(),
  `username` varchar(64) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL COMMENT 'Hash Argon2id o bcrypt; NULL si solo usa OAuth externo o invitado efímero',
  `password_algo` enum('argon2id','bcrypt','scrypt','external_only','guest_none') NOT NULL DEFAULT 'scrypt',
  `primary_role_hint` enum('admin_global','admin_institucional','mantenimiento','usuario_mayor','profesor_evaluador','alumno','tutor','invitado') NOT NULL DEFAULT 'alumno',
  `account_status` enum('active','pending_verification','suspended','archived') NOT NULL DEFAULT 'active',
  `email_verified_at` datetime(3) DEFAULT NULL,
  `last_login_at` datetime(3) DEFAULT NULL,
  `failed_login_attempts` smallint(5) unsigned NOT NULL DEFAULT 0,
  `locked_until` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  `deleted_at` datetime(3) DEFAULT NULL COMMENT 'Borrado lógico para preservar trazabilidad académica y contable',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_public_id` (`public_id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_status_role` (`account_status`,`primary_role_hint`,`deleted_at`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Cuentas maestras de usuarios multi-rol del ecosistema Didaktikos + Simulador';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `vw_cms_editorial_lineage`
--

DROP TABLE IF EXISTS `vw_cms_editorial_lineage`;
/*!50001 DROP VIEW IF EXISTS `vw_cms_editorial_lineage`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_cms_editorial_lineage` AS SELECT
 NULL AS `content_kind`,
 NULL AS `item_code`,
 NULL AS `item_title`,
 NULL AS `version_label`,
 NULL AS `editorial_status`,
 NULL AS `author_username`,
 NULL AS `author_name`,
 NULL AS `reviewer_username`,
 NULL AS `changelog`,
 NULL AS `published_at`,
 NULL AS `created_at` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_diag_amef`
--

DROP TABLE IF EXISTS `vw_diag_amef`;
/*!50001 DROP VIEW IF EXISTS `vw_diag_amef`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_diag_amef` AS SELECT
 NULL AS `sistema`,
 NULL AS `ap`,
 NULL AS `fallas`,
 NULL AS `rpn_medio`,
 NULL AS `rpn_min`,
 NULL AS `rpn_max` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_diag_escaner_resumen`
--

DROP TABLE IF EXISTS `vw_diag_escaner_resumen`;
/*!50001 DROP VIEW IF EXISTS `vw_diag_escaner_resumen`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_diag_escaner_resumen` AS SELECT
 NULL AS `id`,
 NULL AS `session_uuid`,
 NULL AS `username`,
 NULL AS `vehicle_id`,
 NULL AS `vehiculo`,
 NULL AS `mode`,
 NULL AS `seed`,
 NULL AS `receipt_code`,
 NULL AS `score_pct`,
 NULL AS `duration_ms`,
 NULL AS `status`,
 NULL AS `started_at`,
 NULL AS `finished_at`,
 NULL AS `dtc_confirmados`,
 NULL AS `acciones`,
 NULL AS `acciones_invalidas` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_diag_faults`
--

DROP TABLE IF EXISTS `vw_diag_faults`;
/*!50001 DROP VIEW IF EXISTS `vw_diag_faults`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_diag_faults` AS SELECT
 NULL AS `id`,
 NULL AS `code`,
 NULL AS `sistema`,
 NULL AS `componente`,
 NULL AS `componente_nombre`,
 NULL AS `mode_text`,
 NULL AS `effect_text`,
 NULL AS `behavior_text`,
 NULL AS `severity_oper`,
 NULL AS `dtc_code`,
 NULL AS `amef_s`,
 NULL AS `amef_o`,
 NULL AS `amef_d`,
 NULL AS `rpn`,
 NULL AS `ap`,
 NULL AS `image_path`,
 NULL AS `image_alt`,
 NULL AS `status`,
 NULL AS `deleted_at`,
 NULL AS `updated_at` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_eprix_global_leaderboard`
--

DROP TABLE IF EXISTS `vw_eprix_global_leaderboard`;
/*!50001 DROP VIEW IF EXISTS `vw_eprix_global_leaderboard`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_eprix_global_leaderboard` AS SELECT
 NULL AS `circuit_code`,
 NULL AS `circuit_name`,
 NULL AS `preset_code`,
 NULL AS `car_name`,
 NULL AS `platform_code`,
 NULL AS `chem_code`,
 NULL AS `username`,
 NULL AS `driver_name`,
 NULL AS `prng_seed`,
 NULL AS `laps_completed`,
 NULL AS `total_race_time_ms`,
 NULL AS `total_race_time_s`,
 NULL AS `finish_position`,
 NULL AS `final_soc_pct`,
 NULL AS `max_temp_c`,
 NULL AS `energy_ledger_error_pct`,
 NULL AS `raced_at` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_eval_bank_v2_status`
--

DROP TABLE IF EXISTS `vw_eval_bank_v2_status`;
/*!50001 DROP VIEW IF EXISTS `vw_eval_bank_v2_status`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_eval_bank_v2_status` AS SELECT
 NULL AS `bank_version`,
 NULL AS `tipo`,
 NULL AS `reactivos`,
 NULL AS `marcas_esperadas`,
 NULL AS `con_imagen`,
 NULL AS `activos` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_exam_integrity_alerts`
--

DROP TABLE IF EXISTS `vw_exam_integrity_alerts`;
/*!50001 DROP VIEW IF EXISTS `vw_exam_integrity_alerts`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_exam_integrity_alerts` AS SELECT
 NULL AS `attempt_code`,
 NULL AS `exam_code`,
 NULL AS `exam_title`,
 NULL AS `student_username`,
 NULL AS `student_name`,
 NULL AS `attempt_status`,
 NULL AS `infractions_count`,
 NULL AS `max_infractions`,
 NULL AS `infractions_trail`,
 NULL AS `started_at`,
 NULL AS `finished_at` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_piloto_avance`
--

DROP TABLE IF EXISTS `vw_piloto_avance`;
/*!50001 DROP VIEW IF EXISTS `vw_piloto_avance`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_piloto_avance` AS SELECT
 NULL AS `forma`,
 NULL AS `n_items`,
 NULL AS `aplicaciones`,
 NULL AS `cerradas`,
 NULL AS `nota_media`,
 NULL AS `minutos_medios` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_piloto_respuestas`
--

DROP TABLE IF EXISTS `vw_piloto_respuestas`;
/*!50001 DROP VIEW IF EXISTS `vw_piloto_respuestas`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_piloto_respuestas` AS SELECT
 NULL AS `folio`,
 NULL AS `forma`,
 NULL AS `item`,
 NULL AS `tipo`,
 NULL AS `posicion`,
 NULL AS `puntaje`,
 NULL AS `marcadas`,
 NULL AS `tiempo_s`,
 NULL AS `sexo`,
 NULL AS `carrera`,
 NULL AS `valida` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_student_consolidated_report_card`
--

DROP TABLE IF EXISTS `vw_student_consolidated_report_card`;
/*!50001 DROP VIEW IF EXISTS `vw_student_consolidated_report_card`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_student_consolidated_report_card` AS SELECT
 NULL AS `enrollment_id`,
 NULL AS `institution_code`,
 NULL AS `campus_name`,
 NULL AS `term_code`,
 NULL AS `group_code`,
 NULL AS `course_code`,
 NULL AS `course_title`,
 NULL AS `student_username`,
 NULL AS `student_name`,
 NULL AS `matricula`,
 NULL AS `evaluator_teacher_name`,
 NULL AS `academic_status`,
 NULL AS `progress_pct`,
 NULL AS `exam_attempts_count`,
 NULL AS `best_exam_score`,
 NULL AS `lab_submissions_count`,
 NULL AS `avg_lab_rubric_score`,
 NULL AS `final_weighted_grade`,
 NULL AS `passed`,
 NULL AS `acta_folio` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_teacher_eval_summary`
--

DROP TABLE IF EXISTS `vw_teacher_eval_summary`;
/*!50001 DROP VIEW IF EXISTS `vw_teacher_eval_summary`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_teacher_eval_summary` AS SELECT
 NULL AS `group_id`,
 NULL AS `group_code`,
 NULL AS `exam_id`,
 NULL AS `exam_code`,
 NULL AS `exam_title`,
 NULL AS `exam_mode`,
 NULL AS `bank_version`,
 NULL AS `tipo_reactivo`,
 NULL AS `intentos_totales`,
 NULL AS `respuestas_totales`,
 NULL AS `promedio_acierto_pct` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_teacher_group_roster`
--

DROP TABLE IF EXISTS `vw_teacher_group_roster`;
/*!50001 DROP VIEW IF EXISTS `vw_teacher_group_roster`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_teacher_group_roster` AS SELECT
 NULL AS `group_id`,
 NULL AS `group_code`,
 NULL AS `group_name`,
 NULL AS `titular_teacher_id`,
 NULL AS `institution_id`,
 NULL AS `institution_name`,
 NULL AS `campus_name`,
 NULL AS `enrollment_id`,
 NULL AS `student_user_id`,
 NULL AS `username`,
 NULL AS `email`,
 NULL AS `full_name`,
 NULL AS `matricula`,
 NULL AS `academic_status`,
 NULL AS `progress_pct`,
 NULL AS `enrolled_at`,
 NULL AS `origen_alta`,
 NULL AS `total_intentos`,
 NULL AS `mejor_puntaje_pct`,
 NULL AS `infracciones_acumuladas`,
 NULL AS `sims_completadas` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `vw_university_license_utilization`
--

DROP TABLE IF EXISTS `vw_university_license_utilization`;
/*!50001 DROP VIEW IF EXISTS `vw_university_license_utilization`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `vw_university_license_utilization` AS SELECT
 NULL AS `institution_code`,
 NULL AS `institution_name`,
 NULL AS `plan_code`,
 NULL AS `plan_name`,
 NULL AS `subscription_id`,
 NULL AS `subscription_status`,
 NULL AS `starts_at`,
 NULL AS `ends_at`,
 NULL AS `contracted_student_seats`,
 NULL AS `active_student_seats`,
 NULL AS `remaining_student_seats`,
 NULL AS `contracted_teacher_seats`,
 NULL AS `active_teacher_seats`,
 NULL AS `remaining_teacher_seats` */;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `wiki_article_versions`
--

DROP TABLE IF EXISTS `wiki_article_versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `wiki_article_versions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `wiki_article_id` bigint(20) unsigned NOT NULL,
  `version_label` varchar(20) NOT NULL DEFAULT '1.0.0',
  `editorial_status` enum('draft','in_review','approved','published','archived') NOT NULL DEFAULT 'published',
  `lang_code` enum('es','en','zh') NOT NULL DEFAULT 'es',
  `title` varchar(190) NOT NULL,
  `didactic_summary` text NOT NULL,
  `markdown_body` longtext NOT NULL,
  `citations_json` longtext NOT NULL COMMENT 'Arreglo JSON de anclas [F#·s##] verificadas por audit-citations.mjs',
  `predominant_confidence` enum('A','B','C') NOT NULL DEFAULT 'A',
  `author_user_id` bigint(20) unsigned NOT NULL COMMENT 'Usuario Mayor que redactó o amplió el artículo',
  `reviewer_user_id` bigint(20) unsigned DEFAULT NULL,
  `changelog_note` text NOT NULL,
  `published_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wiki_ver_art_lang_label` (`wiki_article_id`,`lang_code`,`version_label`),
  KEY `idx_wiki_ver_status` (`wiki_article_id`,`editorial_status`),
  KEY `idx_wiki_ver_author` (`author_user_id`),
  KEY `fk_wiki_ver_reviewer` (`reviewer_user_id`),
  CONSTRAINT `fk_wiki_ver_article` FOREIGN KEY (`wiki_article_id`) REFERENCES `wiki_articles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wiki_ver_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_wiki_ver_reviewer` FOREIGN KEY (`reviewer_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_wiki_ver_citations_json` CHECK (json_valid(`citations_json`))
) ENGINE=InnoDB AUTO_INCREMENT=136 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Contenido Markdown versionado de la Wiki con trazabilidad de fuentes y confianza A/B/C';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `wiki_articles`
--

DROP TABLE IF EXISTS `wiki_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `wiki_articles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `article_code` varchar(20) NOT NULL COMMENT 'f01..f12 en wiki/wiki.js',
  `article_number` char(2) NOT NULL COMMENT '01..12',
  `slug` varchar(80) NOT NULL COMMENT '01-conceptos-contexto..12-cifras-clave',
  `icon_emoji` varchar(16) NOT NULL,
  `title_i18n_key` varchar(60) NOT NULL,
  `desc_i18n_key` varchar(60) NOT NULL,
  `related_simulator_id` bigint(20) unsigned DEFAULT NULL,
  `demo_route_url` varchar(180) DEFAULT NULL,
  `published_version_id` bigint(20) unsigned DEFAULT NULL,
  `is_public` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wiki_articles_code` (`article_code`),
  UNIQUE KEY `uq_wiki_articles_slug` (`slug`),
  KEY `fk_wiki_articles_sim` (`related_simulator_id`),
  KEY `fk_wiki_articles_pub_ver` (`published_version_id`),
  CONSTRAINT `fk_wiki_articles_pub_ver` FOREIGN KEY (`published_version_id`) REFERENCES `wiki_article_versions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_wiki_articles_sim` FOREIGN KEY (`related_simulator_id`) REFERENCES `sim_catalog` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=134 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Índice maestro de artículos del Wiki de conocimientos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping routines for database 'simulador'
--

--
-- Final view structure for view `vw_cms_editorial_lineage`
--

/*!50001 DROP VIEW IF EXISTS `vw_cms_editorial_lineage`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_cms_editorial_lineage` AS select 'course_version' AS `content_kind`,`c`.`code` AS `item_code`,`c`.`title_es` AS `item_title`,`cv`.`version_label` AS `version_label`,`cv`.`editorial_status` AS `editorial_status`,`au`.`username` AS `author_username`,`aup`.`display_name` AS `author_name`,`ru`.`username` AS `reviewer_username`,`cv`.`changelog_summary` AS `changelog`,`cv`.`published_at` AS `published_at`,`cv`.`created_at` AS `created_at` from ((((`course_versions` `cv` join `courses` `c` on(`c`.`id` = `cv`.`course_id`)) join `users` `au` on(`au`.`id` = `cv`.`author_user_id`)) join `user_profiles` `aup` on(`aup`.`user_id` = `au`.`id`)) left join `users` `ru` on(`ru`.`id` = `cv`.`reviewer_user_id`)) union all select 'wiki_article_version' AS `content_kind`,`wa`.`article_code` AS `item_code`,`wav`.`title` AS `item_title`,`wav`.`version_label` AS `version_label`,`wav`.`editorial_status` AS `editorial_status`,`au`.`username` AS `author_username`,`aup`.`display_name` AS `author_name`,`ru`.`username` AS `reviewer_username`,`wav`.`changelog_note` AS `changelog`,`wav`.`published_at` AS `published_at`,`wav`.`created_at` AS `created_at` from ((((`wiki_article_versions` `wav` join `wiki_articles` `wa` on(`wa`.`id` = `wav`.`wiki_article_id`)) join `users` `au` on(`au`.`id` = `wav`.`author_user_id`)) join `user_profiles` `aup` on(`aup`.`user_id` = `au`.`id`)) left join `users` `ru` on(`ru`.`id` = `wav`.`reviewer_user_id`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_diag_amef`
--

/*!50001 DROP VIEW IF EXISTS `vw_diag_amef`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_diag_amef` AS select `s`.`name` AS `sistema`,`f`.`ap` AS `ap`,count(0) AS `fallas`,round(avg(`f`.`rpn`),1) AS `rpn_medio`,min(`f`.`rpn`) AS `rpn_min`,max(`f`.`rpn`) AS `rpn_max` from ((`diag_faults` `f` join `diag_components` `c` on(`c`.`id` = `f`.`component_id`)) join `diag_systems` `s` on(`s`.`id` = `c`.`system_id`)) where `f`.`deleted_at` is null group by `s`.`name`,`f`.`ap` order by `s`.`name`,`f`.`ap` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_diag_escaner_resumen`
--

/*!50001 DROP VIEW IF EXISTS `vw_diag_escaner_resumen`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_uca1400_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_diag_escaner_resumen` AS select `s`.`id` AS `id`,`s`.`session_uuid` AS `session_uuid`,`u`.`username` AS `username`,`v`.`id` AS `vehicle_id`,concat(`v`.`brand`,' ',`v`.`model`,' ',`v`.`model_year`) AS `vehiculo`,`s`.`mode` AS `mode`,`s`.`seed` AS `seed`,`s`.`receipt_code` AS `receipt_code`,`s`.`score_pct` AS `score_pct`,`s`.`duration_ms` AS `duration_ms`,`s`.`status` AS `status`,`s`.`started_at` AS `started_at`,`s`.`finished_at` AS `finished_at`,(select count(0) from `diag_dtc_events` `e` where `e`.`session_id` = `s`.`id` and `e`.`to_state` in ('confirmado','permanente')) AS `dtc_confirmados`,(select count(0) from `diag_session_actions` `a` where `a`.`session_id` = `s`.`id`) AS `acciones`,(select count(0) from `diag_session_actions` `a` where `a`.`session_id` = `s`.`id` and `a`.`is_valid` = 0) AS `acciones_invalidas` from ((`diag_sessions` `s` left join `users` `u` on(`u`.`id` = `s`.`user_id`)) join `diag_vehicles` `v` on(`v`.`id` = `s`.`vehicle_id`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_diag_faults`
--

/*!50001 DROP VIEW IF EXISTS `vw_diag_faults`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_diag_faults` AS select `f`.`id` AS `id`,`f`.`code` AS `code`,`s`.`code` AS `sistema`,`c`.`code` AS `componente`,`c`.`name` AS `componente_nombre`,`f`.`mode_text` AS `mode_text`,`f`.`effect_text` AS `effect_text`,`f`.`behavior_text` AS `behavior_text`,`f`.`severity_oper` AS `severity_oper`,`f`.`dtc_code` AS `dtc_code`,`f`.`amef_s` AS `amef_s`,`f`.`amef_o` AS `amef_o`,`f`.`amef_d` AS `amef_d`,`f`.`rpn` AS `rpn`,`f`.`ap` AS `ap`,`f`.`image_path` AS `image_path`,`f`.`image_alt` AS `image_alt`,`f`.`status` AS `status`,`f`.`deleted_at` AS `deleted_at`,`f`.`updated_at` AS `updated_at` from ((`diag_faults` `f` join `diag_components` `c` on(`c`.`id` = `f`.`component_id`)) join `diag_systems` `s` on(`s`.`id` = `c`.`system_id`)) where `f`.`deleted_at` is null */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_eprix_global_leaderboard`
--

/*!50001 DROP VIEW IF EXISTS `vw_eprix_global_leaderboard`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_eprix_global_leaderboard` AS select `cir`.`circuit_code` AS `circuit_code`,`cir`.`name_es` AS `circuit_name`,`pre`.`preset_code` AS `preset_code`,`pre`.`display_name` AS `car_name`,`plat`.`platform_code` AS `platform_code`,`chem`.`chem_code` AS `chem_code`,`u`.`username` AS `username`,`up`.`display_name` AS `driver_name`,`ed`.`prng_seed` AS `prng_seed`,`ed`.`laps_completed` AS `laps_completed`,`ed`.`total_race_time_ms` AS `total_race_time_ms`,round(`ed`.`total_race_time_ms` / 1000.0,3) AS `total_race_time_s`,`ed`.`finish_position` AS `finish_position`,`ed`.`final_soc_pct` AS `final_soc_pct`,`ed`.`max_temp_c` AS `max_temp_c`,`ed`.`energy_ledger_error_pct` AS `energy_ledger_error_pct`,`sr`.`started_at` AS `raced_at` from (((((((`sim_run_eprix_details` `ed` join `simulation_runs` `sr` on(`sr`.`id` = `ed`.`simulation_run_id`)) join `eprix_circuits` `cir` on(`cir`.`id` = `ed`.`circuit_id`)) join `eprix_car_presets` `pre` on(`pre`.`id` = `ed`.`car_preset_id`)) join `eprix_platforms` `plat` on(`plat`.`id` = `pre`.`platform_id`)) join `sim_chemistries` `chem` on(`chem`.`id` = `pre`.`chemistry_id`)) join `users` `u` on(`u`.`id` = `sr`.`user_id`)) join `user_profiles` `up` on(`up`.`user_id` = `u`.`id`)) where `ed`.`is_dnf` = 0 and abs(`ed`.`energy_ledger_error_pct`) <= 2.000 */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_eval_bank_v2_status`
--

/*!50001 DROP VIEW IF EXISTS `vw_eval_bank_v2_status`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_eval_bank_v2_status` AS select `q`.`bank_version` AS `bank_version`,coalesce(`q`.`question_type`,`q`.`question_kind`) AS `tipo`,count(0) AS `reactivos`,sum(`q`.`correct_count`) AS `marcas_esperadas`,sum(case when `q`.`media_path` is not null then 1 else 0 end) AS `con_imagen`,sum(case when `q`.`is_active` = 1 then 1 else 0 end) AS `activos` from `eval_questions` `q` group by `q`.`bank_version`,coalesce(`q`.`question_type`,`q`.`question_kind`) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_exam_integrity_alerts`
--

/*!50001 DROP VIEW IF EXISTS `vw_exam_integrity_alerts`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_exam_integrity_alerts` AS select `ea`.`attempt_code` AS `attempt_code`,`ex`.`exam_code` AS `exam_code`,`ex`.`title` AS `exam_title`,`u`.`username` AS `student_username`,`up`.`display_name` AS `student_name`,`ea`.`status` AS `attempt_status`,`ea`.`infractions_count` AS `infractions_count`,`ex`.`max_infractions` AS `max_infractions`,group_concat(concat('#',`eai`.`infraction_number`,':',`eai`.`infraction_type`,'@Q',`eai`.`question_order`) order by `eai`.`infraction_number` ASC separator ' | ') AS `infractions_trail`,`ea`.`started_at` AS `started_at`,`ea`.`finished_at` AS `finished_at` from ((((`eval_attempts` `ea` join `eval_exams` `ex` on(`ex`.`id` = `ea`.`exam_id`)) join `users` `u` on(`u`.`id` = `ea`.`student_user_id`)) join `user_profiles` `up` on(`up`.`user_id` = `u`.`id`)) left join `eval_attempt_infractions` `eai` on(`eai`.`attempt_id` = `ea`.`id`)) where `ea`.`infractions_count` > 0 or `ea`.`status` = 'voided_by_infractions' group by `ea`.`id`,`ea`.`attempt_code`,`ex`.`exam_code`,`ex`.`title`,`u`.`username`,`up`.`display_name`,`ea`.`status`,`ea`.`infractions_count`,`ex`.`max_infractions`,`ea`.`started_at`,`ea`.`finished_at` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_piloto_avance`
--

/*!50001 DROP VIEW IF EXISTS `vw_piloto_avance`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_piloto_avance` AS select `f`.`id` AS `forma`,`f`.`n_items` AS `n_items`,count(distinct `a`.`id`) AS `aplicaciones`,sum(`a`.`estado` = 'cerrada') AS `cerradas`,round(avg(`a`.`nota`),2) AS `nota_media`,round(avg(`a`.`tiempo_total_s`) / 60,1) AS `minutos_medios` from (`piloto_formas` `f` left join `piloto_aplicaciones` `a` on(`a`.`forma_id` = `f`.`id`)) group by `f`.`id`,`f`.`n_items` order by `f`.`id` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_piloto_respuestas`
--

/*!50001 DROP VIEW IF EXISTS `vw_piloto_respuestas`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_piloto_respuestas` AS select `a`.`folio` AS `folio`,`a`.`forma_id` AS `forma`,`r`.`item_id` AS `item`,`r`.`tipo` AS `tipo`,`r`.`posicion` AS `posicion`,`r`.`puntaje` AS `puntaje`,case when `r`.`respuesta` is null then '' when json_type(`r`.`respuesta`) = 'ARRAY' then trim(both '[]' from replace(replace(cast(`r`.`respuesta` as char charset latin1),' ',''),',',';')) else cast(`r`.`respuesta` as char charset latin1) end AS `marcadas`,coalesce(`r`.`tiempo_s`,0) AS `tiempo_s`,`a`.`sexo` AS `sexo`,`a`.`carrera` AS `carrera`,`a`.`folio` is not null AS `valida` from (`piloto_respuestas` `r` join `piloto_aplicaciones` `a` on(`a`.`id` = `r`.`aplicacion_id`)) where `a`.`estado` = 'cerrada' and `a`.`consentimiento` = 1 */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_student_consolidated_report_card`
--

/*!50001 DROP VIEW IF EXISTS `vw_student_consolidated_report_card`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_student_consolidated_report_card` AS select `e`.`id` AS `enrollment_id`,`i`.`code` AS `institution_code`,`c`.`name` AS `campus_name`,`at`.`term_code` AS `term_code`,`cg`.`group_code` AS `group_code`,`cr`.`code` AS `course_code`,`cr`.`title_es` AS `course_title`,`u`.`username` AS `student_username`,`up`.`display_name` AS `student_name`,`up`.`student_enrollment_code` AS `matricula`,`t_up`.`display_name` AS `evaluator_teacher_name`,`e`.`academic_status` AS `academic_status`,`e`.`progress_pct` AS `progress_pct`,count(distinct `ea`.`id`) AS `exam_attempts_count`,coalesce(max(coalesce(`ea`.`teacher_override_score_pct`,`ea`.`auto_score_pct`)),0.00) AS `best_exam_score`,count(distinct `ls`.`id`) AS `lab_submissions_count`,coalesce(avg(`ls`.`total_rubric_score`),0.00) AS `avg_lab_rubric_score`,`fgr`.`final_weighted_grade` AS `final_weighted_grade`,`fgr`.`passed` AS `passed`,`fgr`.`acta_folio` AS `acta_folio` from (((((((((((`enrollments` `e` join `course_groups` `cg` on(`cg`.`id` = `e`.`group_id`)) join `academic_terms` `at` on(`at`.`id` = `cg`.`term_id`)) join `campuses` `c` on(`c`.`id` = `cg`.`campus_id`)) join `institutions` `i` on(`i`.`id` = `c`.`institution_id`)) join `courses` `cr` on(`cr`.`id` = `cg`.`course_id`)) join `users` `u` on(`u`.`id` = `e`.`student_user_id`)) join `user_profiles` `up` on(`up`.`user_id` = `u`.`id`)) join `user_profiles` `t_up` on(`t_up`.`user_id` = `cg`.`evaluator_teacher_id`)) left join `eval_attempts` `ea` on(`ea`.`enrollment_id` = `e`.`id` and `ea`.`status` = 'submitted')) left join `lab_submissions` `ls` on(`ls`.`enrollment_id` = `e`.`id` and `ls`.`submission_status` = 'graded')) left join `final_grade_records` `fgr` on(`fgr`.`enrollment_id` = `e`.`id`)) where `e`.`deleted_at` is null group by `e`.`id`,`i`.`code`,`c`.`name`,`at`.`term_code`,`cg`.`group_code`,`cr`.`code`,`cr`.`title_es`,`u`.`username`,`up`.`display_name`,`up`.`student_enrollment_code`,`t_up`.`display_name`,`e`.`academic_status`,`e`.`progress_pct`,`fgr`.`final_weighted_grade`,`fgr`.`passed`,`fgr`.`acta_folio` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_teacher_eval_summary`
--

/*!50001 DROP VIEW IF EXISTS `vw_teacher_eval_summary`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_teacher_eval_summary` AS select `cg`.`id` AS `group_id`,`cg`.`group_code` AS `group_code`,`ee`.`id` AS `exam_id`,`ee`.`exam_code` AS `exam_code`,`ee`.`title` AS `exam_title`,`ee`.`exam_mode` AS `exam_mode`,coalesce(`ea`.`bank_version`,'1.0') AS `bank_version`,coalesce(`eaa`.`question_type`,`eaa`.`item_kind`) AS `tipo_reactivo`,count(distinct `ea`.`id`) AS `intentos_totales`,count(`eaa`.`id`) AS `respuestas_totales`,round(avg(coalesce(`eaa`.`score_partial`,`eaa`.`is_correct`)) * 100,2) AS `promedio_acierto_pct` from (((`course_groups` `cg` left join `eval_exams` `ee` on(`ee`.`group_id` = `cg`.`id` or `ee`.`group_id` is null)) left join `eval_attempts` `ea` on(`ea`.`exam_id` = `ee`.`id` and `ea`.`enrollment_id` in (select `e`.`id` from `enrollments` `e` where `e`.`group_id` = `cg`.`id` and `e`.`deleted_at` is null))) left join `eval_attempt_answers` `eaa` on(`eaa`.`attempt_id` = `ea`.`id`)) where `cg`.`deleted_at` is null group by `cg`.`id`,`cg`.`group_code`,`ee`.`id`,`ee`.`exam_code`,`ee`.`title`,`ee`.`exam_mode`,coalesce(`ea`.`bank_version`,'1.0'),coalesce(`eaa`.`question_type`,`eaa`.`item_kind`) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_teacher_group_roster`
--

/*!50001 DROP VIEW IF EXISTS `vw_teacher_group_roster`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = latin1 */;
/*!50001 SET character_set_results     = latin1 */;
/*!50001 SET collation_connection      = latin1_swedish_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_teacher_group_roster` AS select `cg`.`id` AS `group_id`,`cg`.`group_code` AS `group_code`,`cg`.`name` AS `group_name`,`cg`.`evaluator_teacher_id` AS `titular_teacher_id`,`inst`.`id` AS `institution_id`,`inst`.`name` AS `institution_name`,`camp`.`name` AS `campus_name`,`e`.`id` AS `enrollment_id`,`e`.`student_user_id` AS `student_user_id`,`u`.`username` AS `username`,`u`.`email` AS `email`,`up`.`display_name` AS `full_name`,`up`.`student_enrollment_code` AS `matricula`,`e`.`academic_status` AS `academic_status`,`e`.`progress_pct` AS `progress_pct`,`e`.`enrolled_at` AS `enrolled_at`,case when exists(select 1 from `group_invite_redemptions` `gir` where `gir`.`enrollment_id` = `e`.`id` limit 1) then 'qr_enlace' else 'manual' end AS `origen_alta`,(select count(0) from `eval_attempts` `ea` where `ea`.`student_user_id` = `u`.`id`) AS `total_intentos`,(select max(`ea`.`auto_score_pct`) from `eval_attempts` `ea` where `ea`.`student_user_id` = `u`.`id` and `ea`.`status` in ('submitted','timed_out')) AS `mejor_puntaje_pct`,(select sum(`ea`.`infractions_count`) from `eval_attempts` `ea` where `ea`.`student_user_id` = `u`.`id`) AS `infracciones_acumuladas`,(select count(0) from `simulation_runs` `sr` where `sr`.`user_id` = `u`.`id` and `sr`.`completion_status` = 'completed') AS `sims_completadas` from (((((`enrollments` `e` join `course_groups` `cg` on(`cg`.`id` = `e`.`group_id`)) join `campuses` `camp` on(`camp`.`id` = `cg`.`campus_id`)) join `institutions` `inst` on(`inst`.`id` = `camp`.`institution_id`)) join `users` `u` on(`u`.`id` = `e`.`student_user_id`)) left join `user_profiles` `up` on(`up`.`user_id` = `u`.`id`)) where `e`.`deleted_at` is null and `cg`.`deleted_at` is null */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_university_license_utilization`
--

/*!50001 DROP VIEW IF EXISTS `vw_university_license_utilization`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`superUsuario`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_university_license_utilization` AS select `i`.`code` AS `institution_code`,`i`.`name` AS `institution_name`,`sp`.`plan_code` AS `plan_code`,`sp`.`name_es` AS `plan_name`,`s`.`id` AS `subscription_id`,`s`.`status` AS `subscription_status`,`s`.`starts_at` AS `starts_at`,`s`.`ends_at` AS `ends_at`,`s`.`contracted_student_seats` AS `contracted_student_seats`,sum(case when `ils`.`seat_role` = 'student' and `ils`.`seat_status` = 'active' then 1 else 0 end) AS `active_student_seats`,`s`.`contracted_student_seats` - sum(case when `ils`.`seat_role` = 'student' and `ils`.`seat_status` = 'active' then 1 else 0 end) AS `remaining_student_seats`,`s`.`contracted_teacher_seats` AS `contracted_teacher_seats`,sum(case when `ils`.`seat_role` = 'teacher' and `ils`.`seat_status` = 'active' then 1 else 0 end) AS `active_teacher_seats`,`s`.`contracted_teacher_seats` - sum(case when `ils`.`seat_role` = 'teacher' and `ils`.`seat_status` = 'active' then 1 else 0 end) AS `remaining_teacher_seats` from (((`subscriptions` `s` join `institutions` `i` on(`i`.`id` = `s`.`institution_id`)) join `subscription_plans` `sp` on(`sp`.`id` = `s`.`plan_id`)) left join `institutional_license_seats` `ils` on(`ils`.`subscription_id` = `s`.`id`)) group by `i`.`code`,`i`.`name`,`sp`.`plan_code`,`sp`.`name_es`,`s`.`id`,`s`.`status`,`s`.`starts_at`,`s`.`ends_at`,`s`.`contracted_student_seats`,`s`.`contracted_teacher_seats` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-29  8:14:01
