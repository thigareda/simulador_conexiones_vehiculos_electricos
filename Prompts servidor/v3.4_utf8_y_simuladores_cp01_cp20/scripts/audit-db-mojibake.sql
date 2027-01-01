-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- audit-db-mojibake.sql · Auditoría de SOLO LECTURA (Didaktikos v3.4.0)
-- Ejecutar con:
--   docker exec -i "$DB_CONTAINER" sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb --default-character-set=utf8mb4 -uroot simulador' < audit-db-mojibake.sql
-- =============================================================================

SET NAMES utf8mb4;

-- 1. Verificar parámetros de juego de caracteres del servidor y conexión
SHOW VARIABLES WHERE Variable_name IN (
  'character_set_client',
  'character_set_connection',
  'character_set_database',
  'character_set_results',
  'character_set_server',
  'collation_database'
);

-- 2. Conteo de artículos publicados con posible mojibake en wiki_articles y wiki_article_versions
SELECT
  'wiki_articles.icon_emoji' AS check_name,
  SUM(CASE WHEN icon_emoji COLLATE utf8mb4_bin LIKE '%Ã%' OR icon_emoji COLLATE utf8mb4_bin LIKE '%Â%' OR icon_emoji COLLATE utf8mb4_bin LIKE '%â%' THEN 1 ELSE 0 END) AS bad_rows
FROM wiki_articles;

SELECT
  version_label,
  COUNT(*) AS total_rows,
  SUM(CASE WHEN title COLLATE utf8mb4_bin LIKE '%Ã%' OR title COLLATE utf8mb4_bin LIKE '%Â·%' OR title COLLATE utf8mb4_bin LIKE '%â€%' THEN 1 ELSE 0 END) AS bad_title,
  SUM(CASE WHEN didactic_summary COLLATE utf8mb4_bin LIKE '%Ã%' OR didactic_summary COLLATE utf8mb4_bin LIKE '%Â·%' OR didactic_summary COLLATE utf8mb4_bin LIKE '%â€%' THEN 1 ELSE 0 END) AS bad_summary,
  SUM(CASE WHEN citations_json COLLATE utf8mb4_bin LIKE '%Â·%' THEN 1 ELSE 0 END) AS bad_citations,
  SUM(CASE WHEN markdown_body COLLATE utf8mb4_bin LIKE '%Ã%' OR markdown_body COLLATE utf8mb4_bin LIKE '%Â·%' OR markdown_body COLLATE utf8mb4_bin LIKE '%â€%' THEN 1 ELSE 0 END) AS bad_body
FROM wiki_article_versions
GROUP BY version_label
ORDER BY version_label;

-- 3. Inspección focalizada de f42 (caso reportado por usuario)
SELECT
  wa.article_code,
  wav.version_label,
  wav.title,
  LEFT(wav.didactic_summary, 180) AS summary_head,
  LEFT(wav.markdown_body, 220) AS md_head,
  HEX(LEFT(wav.didactic_summary, 24)) AS hex_sample
FROM wiki_articles wa
JOIN wiki_article_versions wav ON wav.id = wa.published_version_id
WHERE wa.article_code IN ('f01', 'f42', 'f51')
ORDER BY wa.article_code;

-- 4. Revisión rápida de otras tablas editoriales/catálogos
SELECT 'subject_areas' AS tbl, COUNT(*) AS bad_rows FROM subject_areas
  WHERE name_es COLLATE utf8mb4_bin LIKE '%Ã%' OR name_es COLLATE utf8mb4_bin LIKE '%Â·%'
UNION ALL
SELECT 'sim_catalog', COUNT(*) FROM sim_catalog
  WHERE title_es COLLATE utf8mb4_bin LIKE '%Ã%' OR title_es COLLATE utf8mb4_bin LIKE '%Â·%'
UNION ALL
SELECT 'feature_flags', COUNT(*) FROM feature_flags
  WHERE description COLLATE utf8mb4_bin LIKE '%Ã%' OR description COLLATE utf8mb4_bin LIKE '%Â·%'
UNION ALL
SELECT 'achievements', COUNT(*) FROM achievements
  WHERE title_es COLLATE utf8mb4_bin LIKE '%Ã%' OR description_es COLLATE utf8mb4_bin LIKE '%Ã%';

-- 5. Revisión de comentarios DDL corruptos en information_schema
SELECT TABLE_NAME, TABLE_COMMENT
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'simulador'
  AND (TABLE_COMMENT COLLATE utf8mb3_bin LIKE '%Ã%' OR TABLE_COMMENT COLLATE utf8mb3_bin LIKE '%â€%')
ORDER BY TABLE_NAME;
