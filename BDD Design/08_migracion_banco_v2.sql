-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; -- FS-052: evita doble codificación UTF-8
-- ============================================================================
-- Migración 08 · Banco de evaluación v2 (10 opciones / 3 correctas / 5 tipos)
--
-- CARÁCTER: aditiva y compatible hacia atrás. No borra ni renombra columnas.
-- El banco v1 (4 opciones / 1 correcta) sigue funcionando sin cambios.
-- Se aplica con la bandera `eval_banco_v2` DESACTIVADA.
--
-- MariaDB 12.3.4 · `simulador_vehiculos_nuevas_energias`
-- ============================================================================

-- 1 · Preguntas -------------------------------------------------------------

ALTER TABLE eval_questions
  ADD COLUMN IF NOT EXISTS bank_version VARCHAR(10) NOT NULL DEFAULT '1.0'
    COMMENT '1.0 = 4 opciones / 1 correcta; 2.0 = 10 opciones / 3 correctas' AFTER question_kind,
  ADD COLUMN IF NOT EXISTS question_type VARCHAR(32) NULL
    COMMENT 'v2: multiple_choice, negative_choice, matching_columns, image_hotspot, scenario_branching' AFTER bank_version,
  ADD COLUMN IF NOT EXISTS correct_count TINYINT UNSIGNED NOT NULL DEFAULT 1
    COMMENT 'Número de opciones que el alumno debe marcar (3 en v2)' AFTER question_type,
  ADD COLUMN IF NOT EXISTS difficulty_level ENUM('basic','intermediate','advanced','basica','intermedia','avanzada') NOT NULL DEFAULT 'intermediate'
    COMMENT 'Nivel para ordenar examen progresivo (calentamiento -> complejidad creciente)' AFTER concept_codes_json,
  ADD COLUMN IF NOT EXISTS cognitive_level ENUM('comprender','aplicar','analizar') NULL
    COMMENT 'Nivel cognitivo pedagógico' AFTER difficulty_level,
  ADD COLUMN IF NOT EXISTS media_path VARCHAR(255) NULL
    COMMENT 'Ruta relativa de la imagen del reactivo (media/eval/...)' AFTER explanation_es,
  ADD COLUMN IF NOT EXISTS payload_json LONGTEXT NULL
    COMMENT 'Datos del tipo: columnas y mapa, zona caliente, decisiones y consecuencias' AFTER media_path;

ALTER TABLE eval_questions
  DROP INDEX IF EXISTS uq_eval_questions_code,
  ADD UNIQUE KEY uq_eval_questions_code (question_code, bank_version);

ALTER TABLE eval_questions
  DROP CONSTRAINT IF EXISTS chk_eval_questions_payload,
  DROP CONSTRAINT IF EXISTS chk_eval_questions_correct_count;

ALTER TABLE eval_questions
  ADD CONSTRAINT chk_eval_questions_payload CHECK (payload_json IS NULL OR JSON_VALID(payload_json)),
  ADD CONSTRAINT chk_eval_questions_correct_count CHECK (correct_count BETWEEN 1 AND 5);

-- 2 · Opciones --------------------------------------------------------------

ALTER TABLE eval_question_options
  DROP CONSTRAINT IF EXISTS chk_eval_options_order;

ALTER TABLE eval_question_options
  ADD CONSTRAINT chk_eval_options_order CHECK (option_order BETWEEN 1 AND 10);

-- 3 · Respuestas del intento ------------------------------------------------

ALTER TABLE eval_attempt_answers
  ADD COLUMN IF NOT EXISTS item_kind_v2 VARCHAR(32) NULL AFTER item_kind,
  ADD COLUMN IF NOT EXISTS question_type VARCHAR(32) NULL AFTER item_kind,
  ADD COLUMN IF NOT EXISTS media_path VARCHAR(255) NULL AFTER frozen_prompt_es,
  ADD COLUMN IF NOT EXISTS payload_json LONGTEXT NULL
    COMMENT 'Copia congelada de columnas, zona hotspot o decisiones de escenario' AFTER frozen_options_json,
  ADD COLUMN IF NOT EXISTS correct_indices_json TEXT NULL
    COMMENT 'v2: índices correctos congelados, p. ej. [1,4,9]' AFTER correct_option_index,
  ADD COLUMN IF NOT EXISTS selected_indices_json TEXT NULL
    COMMENT 'v2: arreglo JSON de índices marcados, p. ej. [2,5,8]' AFTER selected_option_index,
  ADD COLUMN IF NOT EXISTS score_partial DECIMAL(5,4) NULL
    COMMENT 'Puntaje del reactivo 0.0000–1.0000 (crédito parcial)' AFTER is_correct,
  ADD COLUMN IF NOT EXISTS max_score DECIMAL(4,2) NOT NULL DEFAULT 1.00
    COMMENT 'Peso máximo del reactivo' AFTER score_partial;

ALTER TABLE eval_attempt_answers
  DROP CONSTRAINT IF EXISTS chk_attempt_answers_partial;

ALTER TABLE eval_attempt_answers
  ADD CONSTRAINT chk_attempt_answers_partial CHECK (score_partial IS NULL OR score_partial BETWEEN 0 AND 1);

ALTER TABLE eval_attempts
  ADD COLUMN IF NOT EXISTS bank_version VARCHAR(10) NOT NULL DEFAULT '1.0'
    COMMENT 'Versión del banco con la que se generó el intento' AFTER exam_id,
  ADD COLUMN IF NOT EXISTS score_partial DECIMAL(6,3) NULL
    COMMENT 'Suma de puntajes parciales (0..total_questions)' AFTER correct_count;

-- 4 · Composición por tipo en eval_exams (opcional, informativo) -------------

ALTER TABLE eval_exams
  ADD COLUMN IF NOT EXISTS composition_v2_json LONGTEXT NULL
    COMMENT '{"multiple_choice":5,"negative_choice":2,"matching_columns":1,"image_hotspot":1,"scenario_branching":1}'
    AFTER composition_json,
  ADD COLUMN IF NOT EXISTS exam_mode ENUM('graded_exam','practice') NOT NULL DEFAULT 'graded_exam'
    COMMENT 'graded_exam respeta release_at; practice permite feedback inmediato validado en servidor' AFTER composition_v2_json,
  ADD COLUMN IF NOT EXISTS progressive_order TINYINT(1) NOT NULL DEFAULT 1
    COMMENT '1 = ordenar reactivos de basica -> intermedia -> avanzada' AFTER exam_mode,
  ADD COLUMN IF NOT EXISTS seconds_per_question_v2 SMALLINT UNSIGNED NOT NULL DEFAULT 30
    COMMENT 'Tiempo por reactivo en banco v2 (confirmado: 30 s)' AFTER progressive_order,
  ADD COLUMN IF NOT EXISTS total_seconds_v2 SMALLINT UNSIGNED NOT NULL DEFAULT 300
    COMMENT 'Tiempo total en banco v2 (confirmado: 300 s = 5 min)' AFTER seconds_per_question_v2;

-- 5 · Bandera de despliegue -------------------------------------------------

INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json)
VALUES ('eval_banco_v2',
        'Evaluación con banco v2: 10 opciones, 3 correctas y cinco tipos de reactivo',
        0,
        '{"activacion":"manual","porcentaje":0,"instituciones":[]}')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- 6 · Vista de control para operación ---------------------------------------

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

-- 7 · Verificación posterior ------------------------------------------------

SELECT 'opciones por pregunta fuera de rango' AS control, COUNT(*) AS n
FROM (SELECT question_id, COUNT(*) c FROM eval_question_options GROUP BY question_id HAVING c NOT IN (4, 10)) t
UNION ALL
SELECT 'preguntas v2 sin 3 correctas', COUNT(*)
FROM (SELECT q.id FROM eval_questions q
      JOIN eval_question_options o ON o.question_id = q.id
      WHERE q.bank_version = '2.0' AND o.is_correct = 1
      GROUP BY q.id HAVING COUNT(*) <> 3) t2
UNION ALL
SELECT 'bandera v2', is_enabled FROM feature_flags WHERE flag_key = 'eval_banco_v2';

-- ============================================================================
-- ROLLBACK (no destructivo: solo se desactiva la bandera y se ignora v2)
--   UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'eval_banco_v2';
-- Las columnas añadidas son NULLables o con default: no rompen el motor v1.
-- ============================================================================
