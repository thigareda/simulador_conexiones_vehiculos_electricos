-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci; -- FS-052: evita doble codificación UTF-8
-- ============================================================================
-- 09_piloto_psicometrico.sql · Esquema del piloto psicométrico del banco v2
-- ----------------------------------------------------------------------------
-- Aditivo e idempotente. No toca eval_* ni el banco v1.
-- Se aplica con:  mysql -u ... simulador < "09_piloto_psicometrico.sql"
--
-- Diseño:
--   piloto_formas        las cinco formas (A–E)
--   piloto_forma_items   qué reactivo va en qué posición, y si es ancla
--   piloto_aplicaciones  una fila por alumno y forma (folio, tiempos, nota)
--   piloto_respuestas    una fila por reactivo contestado (respuesta y puntaje)
--   vw_piloto_respuestas vista plana para exportar el CSV del análisis
--
-- Los reactivos se identifican por `question_code` del banco v2 (bank_version
-- '2.0'). No se pone FK a eval_questions porque la clave es compuesta
-- (question_code, bank_version); la integridad la valida el importador.
-- ============================================================================

-- 1 · Formas ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS piloto_formas (
  id            VARCHAR(4)  NOT NULL,
  nombre        VARCHAR(40) NOT NULL,
  descripcion   VARCHAR(255) NULL,
  n_items       SMALLINT UNSIGNED NOT NULL,
  activa        TINYINT(1)  NOT NULL DEFAULT 1,
  creada_en     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Formas fijas del piloto psicométrico (A–E)';

-- 2 · Reactivos por forma --------------------------------------------------
CREATE TABLE IF NOT EXISTS piloto_forma_items (
  forma_id      VARCHAR(4) NOT NULL,
  posicion      SMALLINT UNSIGNED NOT NULL,
  item_id       VARCHAR(16) NOT NULL,
  es_ancla      TINYINT(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (forma_id, posicion),
  UNIQUE KEY uq_piloto_forma_item (forma_id, item_id),
  KEY idx_piloto_item (item_id),
  KEY idx_piloto_ancla (es_ancla),
  CONSTRAINT fk_piloto_items_forma FOREIGN KEY (forma_id)
    REFERENCES piloto_formas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Asignación fija de reactivos por forma y posición';

-- 3 · Aplicaciones ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS piloto_aplicaciones (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  folio           VARCHAR(16) NOT NULL,
  forma_id        VARCHAR(4)  NOT NULL,
  alumno_ref      VARCHAR(64) NULL COMMENT 'seudónimo; nunca el nombre',
  consentimiento  TINYINT(1)  NOT NULL DEFAULT 0,
  estado          ENUM('abierta','cerrada','anulada') NOT NULL DEFAULT 'abierta',
  iniciada_en     DATETIME NOT NULL,
  cerrada_en      DATETIME NULL,
  tiempo_total_s  INT UNSIGNED NULL,
  nota            DECIMAL(6,2) NULL COMMENT 'porcentaje 0–100',
  correctas       SMALLINT UNSIGNED NULL,
  errores         SMALLINT UNSIGNED NULL,
  omitidas        SMALLINT UNSIGNED NULL,
  seed            BIGINT UNSIGNED NULL COMMENT 'semilla del barajado de opciones',
  payload_json    JSON NULL COMMENT 'forma congelada: reactivos preparados y clave',
  sexo            ENUM('M','F','X','ND') NOT NULL DEFAULT 'ND',
  carrera         VARCHAR(60) NULL,
  semestre        TINYINT UNSIGNED NULL,
  ip_hash         CHAR(64) NULL,
  ua_hash         CHAR(64) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_piloto_folio (folio),
  KEY idx_piloto_forma (forma_id),
  KEY idx_piloto_estado (estado),
  CONSTRAINT fk_piloto_apl_forma FOREIGN KEY (forma_id)
    REFERENCES piloto_formas (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Una aplicación del piloto por alumno';

-- 4 · Respuestas -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS piloto_respuestas (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  aplicacion_id   BIGINT UNSIGNED NOT NULL,
  item_id         VARCHAR(16) NOT NULL,
  posicion        SMALLINT UNSIGNED NOT NULL,
  tipo            VARCHAR(24) NOT NULL,
  respuesta       JSON NULL COMMENT 'índices marcados, pares, punto o decisión',
  orden_opciones  JSON NULL COMMENT 'orden presentado, para auditar el barajado',
  puntaje         DECIMAL(4,2) NULL COMMENT '0.00 a 1.00',
  aciertos        TINYINT UNSIGNED NULL,
  errores         TINYINT UNSIGNED NULL,
  omitida         TINYINT(1) NOT NULL DEFAULT 0,
  tiempo_s        SMALLINT UNSIGNED NULL,
  respondida_en   DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_piloto_resp (aplicacion_id, item_id),
  KEY idx_piloto_resp_item (item_id),
  KEY idx_piloto_resp_tipo (tipo),
  CONSTRAINT fk_piloto_resp_apl FOREIGN KEY (aplicacion_id)
    REFERENCES piloto_aplicaciones (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Respuesta y puntaje por reactivo';

-- 5 · Vista de exportación -------------------------------------------------
CREATE OR REPLACE VIEW vw_piloto_respuestas AS
SELECT
  a.folio,
  a.forma_id                                   AS forma,
  r.item_id                                    AS item,
  r.tipo,
  r.posicion,
  r.puntaje,
  CASE
    WHEN r.respuesta IS NULL THEN ''
    WHEN JSON_TYPE(r.respuesta) = 'ARRAY'
      THEN TRIM(BOTH '[]' FROM REPLACE(REPLACE(CAST(r.respuesta AS CHAR), ' ', ''), ',', ';'))
    ELSE CAST(r.respuesta AS CHAR)
  END                                          AS marcadas,
  COALESCE(r.tiempo_s, 0)                      AS tiempo_s,
  a.sexo,
  a.carrera,
  a.folio IS NOT NULL                          AS valida
FROM piloto_respuestas r
JOIN piloto_aplicaciones a ON a.id = r.aplicacion_id
WHERE a.estado = 'cerrada'
  AND a.consentimiento = 1;

-- 6 · Control de calidad ---------------------------------------------------
CREATE OR REPLACE VIEW vw_piloto_avance AS
SELECT
  f.id                                   AS forma,
  f.n_items,
  COUNT(DISTINCT a.id)                   AS aplicaciones,
  SUM(a.estado = 'cerrada')              AS cerradas,
  ROUND(AVG(a.nota), 2)                  AS nota_media,
  ROUND(AVG(a.tiempo_total_s) / 60, 1)   AS minutos_medios
FROM piloto_formas f
LEFT JOIN piloto_aplicaciones a ON a.forma_id = f.id
GROUP BY f.id, f.n_items
ORDER BY f.id;
