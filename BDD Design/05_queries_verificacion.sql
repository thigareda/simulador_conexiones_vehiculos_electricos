-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- PROYECTO: Plataforma Educativa Unificada Didaktikos & Simulador Electromovilidad
-- ARCHIVO:  05_queries_verificacion.sql
-- CONTENIDO: 10 consultas SQL reales de validación de integridad y casos de
--            negocio críticos sobre la base de datos `simulador`.
-- AUTOR:    Copyright (C) 2026 Tomás Emmanuel Higareda Pliego
-- =============================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
USE simulador;

-- =============================================================================
-- CONSULTA 1: Boleta integral consolidada por alumno + desglose de rúbricas
--             evaluadas por Profesor Evaluador (con CURP/RFC verificado)
-- =============================================================================
SELECT
  rc.institution_code AS universidad,
  rc.group_code AS grupo,
  rc.matricula,
  rc.student_name AS alumno,
  rc.evaluator_teacher_name AS profesor_evaluador,
  usd.rfc AS rfc_profesor_verificado,
  rc.best_exam_score AS mejor_examen_pct,
  rc.avg_lab_rubric_score AS promedio_rubricas_lab,
  rc.final_weighted_grade AS calificacion_final_acta,
  CASE WHEN rc.passed = 1 THEN 'ACREDITADO' ELSE 'NO ACREDITADO' END AS dictamen,
  rc.acta_folio
FROM vw_student_consolidated_report_card rc
JOIN course_groups cg ON cg.group_code = rc.group_code
JOIN user_sensitive_data usd ON usd.user_id = cg.evaluator_teacher_id
ORDER BY rc.final_weighted_grade DESC;

-- =============================================================================
-- CONSULTA 2: Historial de versiones editoriales de un curso y artículos Wiki
--             (flujo draft -> in_review -> approved -> published -> archived)
-- =============================================================================
SELECT
  content_kind AS tipo_contenido,
  item_code AS codigo,
  version_label AS version,
  editorial_status AS estado_editorial,
  author_username AS usuario_mayor_autor,
  reviewer_username AS aprobador,
  LEFT(changelog, 110) AS resumen_cambios,
  published_at AS fecha_publicacion
FROM vw_cms_editorial_lineage
WHERE item_code IN ('NEV-2026-CORE', 'f05', 'f07')
ORDER BY content_kind, created_at;

-- =============================================================================
-- CONSULTA 3: Trazabilidad de aportes de Usuarios Mayores, citas [F#·s##]
--             y cumplimiento contractual GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
SELECT
  u.username AS aportador,
  up.display_name AS nombre_completo,
  r.name_es AS rol_rbac,
  lal.spdx_identifier AS licencia_spdx,
  lal.agreement_type AS clausula_legal,
  cv.version_label AS version_curso_aportada,
  cv.citation_anchors_json AS citas_curso,
  wav.version_label AS version_wiki_aportada,
  wav.citations_json AS citas_wiki,
  lal.accepted_at AS fecha_firma_digital
FROM license_agreements_log lal
JOIN users u ON u.id = lal.user_id
JOIN user_profiles up ON up.user_id = u.id
JOIN user_roles ur ON ur.user_id = u.id AND ur.role_id = 4
JOIN roles r ON r.id = ur.role_id
LEFT JOIN course_versions cv ON cv.id = lal.related_course_version_id
LEFT JOIN wiki_article_versions wav ON wav.id = lal.related_wiki_version_id
ORDER BY lal.accepted_at;

-- =============================================================================
-- CONSULTA 4: Control de asientos universitarios contratados vs. ocupados vs.
--             disponibles por institución y plan
-- =============================================================================
SELECT
  institution_code AS institucion,
  plan_code AS plan,
  subscription_status AS estatus,
  contracted_student_seats AS asientos_alumnos_contratados,
  active_student_seats AS asientos_alumnos_ocupados,
  remaining_student_seats AS asientos_alumnos_libres,
  ROUND((active_student_seats / contracted_student_seats) * 100, 2) AS pct_uso_alumnos,
  contracted_teacher_seats AS asientos_docentes_contratados,
  active_teacher_seats AS asientos_docentes_ocupados,
  remaining_teacher_seats AS asientos_docentes_libres
FROM vw_university_license_utilization
ORDER BY institution_code;

-- =============================================================================
-- CONSULTA 5: Detección de infracciones de integridad en exámenes (< 165 s)
--             y auditoría de intentos anulados (maxInfractions = 2)
-- =============================================================================
SELECT
  attempt_code AS folio_intento,
  exam_code AS codigo_examen,
  student_username AS usuario_alumno,
  student_name AS nombre_alumno,
  attempt_status AS estado_intento,
  infractions_count AS infracciones_detectadas,
  max_infractions AS limite_infracciones,
  infractions_trail AS bitacora_eventos_anticopia
FROM vw_exam_integrity_alerts
ORDER BY infractions_count DESC;

-- =============================================================================
-- CONSULTA 6: Verificación de preguntas dinámicas congeladas (Mulberry32)
--             y cobertura del banco real (60 conceptos, 60 fijas, 240 opciones)
-- =============================================================================
SELECT
  (SELECT COUNT(*) FROM eval_concepts) AS total_conceptos_banco,
  (SELECT COUNT(*) FROM eval_questions WHERE question_kind = 'mc') AS total_preguntas_mc,
  (SELECT COUNT(*) FROM eval_questions WHERE question_kind = 'case') AS total_preguntas_case,
  (SELECT COUNT(*) FROM eval_question_options) AS total_opciones_con_why,
  (SELECT COUNT(*) FROM eval_dynamic_templates) AS total_plantillas_dinamicas,
  (SELECT COUNT(*) FROM wiki_articles) AS total_articulos_wiki,
  (SELECT COUNT(*) FROM citation_sources) AS total_fuentes_registradas;

-- =============================================================================
-- CONSULTA 7: Telemetría del Battery Design Lab, verificación de casos V1-V7
--             e inyección de falla térmica en celda (F_CELL_RINT R×10)
-- =============================================================================
SELECT
  sr.run_uuid,
  u.username AS operador,
  vc.case_code AS caso_validacion,
  ch.chem_code AS quimica,
  ce.cell_code AS celda,
  CONCAT(bd.series_ns, 'S', bd.parallel_np, 'P') AS topologia_pack,
  bd.v_pack_nominal AS v_nom_v,
  bd.energy_pack_kwh AS energia_kwh,
  bd.specific_energy_wh_kg AS wh_kg,
  COALESCE(fd.fault_code, 'SIN_FALLA') AS falla_inyectada,
  bd.t_max_reached_c AS t_max_c,
  bd.derating_triggered AS derating_activo,
  bd.bms_highest_alarm_level AS nivel_alarma_bms,
  COUNT(sts.id) AS muestras_telemetria_guardadas
FROM sim_run_battery_details bd
JOIN simulation_runs sr ON sr.id = bd.simulation_run_id
JOIN users u ON u.id = sr.user_id
JOIN sim_chemistries ch ON ch.id = bd.chemistry_id
JOIN sim_cells ce ON ce.id = bd.cell_id
LEFT JOIN sim_validation_cases vc ON vc.id = bd.validation_case_id
LEFT JOIN sim_fault_definitions fd ON fd.id = bd.injected_fault_id
LEFT JOIN simulation_telemetry_samples sts ON sts.simulation_run_id = sr.id
GROUP BY
  sr.id, sr.run_uuid, u.username, vc.case_code, ch.chem_code, ce.cell_code,
  bd.series_ns, bd.parallel_np, bd.v_pack_nominal, bd.energy_pack_kwh,
  bd.specific_energy_wh_kg, fd.fault_code, bd.t_max_reached_c,
  bd.derating_triggered, bd.bms_highest_alarm_level;

-- =============================================================================
-- CONSULTA 8: Ranking E-Prix (Leaderboard) y auditoría del ledger energético
--             (±2%) frente a DNF térmico (>= 60 °C)
-- =============================================================================
SELECT
  cir.circuit_code AS pista,
  pre.preset_code AS auto_combinacion,
  u.username AS piloto,
  ed.prng_seed AS semilla_mulberry32,
  ed.laps_completed AS vueltas,
  ROUND(ed.total_race_time_ms / 1000.0, 2) AS tiempo_total_s,
  ed.finish_position AS posicion,
  ed.is_dnf AS es_dnf,
  ed.dnf_reason AS motivo_dnf,
  ed.max_temp_c AS temp_pico_c,
  ed.energy_ledger_error_pct AS error_ledger_pct,
  CASE
    WHEN ed.is_dnf = 0 AND ABS(ed.energy_ledger_error_pct) <= 2.000 THEN 'HOMOLOGADA_RANKING'
    ELSE 'DESCALIFICADA_DNF'
  END AS dictamen_carrera
FROM sim_run_eprix_details ed
JOIN simulation_runs sr ON sr.id = ed.simulation_run_id
JOIN eprix_circuits cir ON cir.id = ed.circuit_id
JOIN eprix_car_presets pre ON pre.id = ed.car_preset_id
JOIN users u ON u.id = sr.user_id
ORDER BY ed.is_dnf ASC, ed.total_race_time_ms ASC;

-- =============================================================================
-- CONSULTA 9: HUD de Gamificación Didaktikos (5 Rangos Oficiales, XP, Logros
--             de 3 niveles y Partidas Guardadas nueva/continuar)
-- =============================================================================
SELECT
  u.username,
  up.display_name AS nombre,
  gr.rank_order AS orden_rango,
  gr.name_es AS rango_didaktikos,
  gr.theme_code AS tema_visual,
  ugs.current_level AS level_hud,
  ugs.total_xp_points AS puntos_hud,
  ugs.spendable_coins AS monedas_compras,
  COUNT(DISTINCT ua.achievement_id) AS medallas_desbloqueadas,
  MAX(a.tier_level) AS maximo_nivel_logro,
  COUNT(DISTINCT sgs.id) AS partidas_guardadas
FROM user_gamification_state ugs
JOIN users u ON u.id = ugs.user_id
JOIN user_profiles up ON up.user_id = u.id
JOIN gamification_ranks gr ON gr.id = ugs.current_rank_id
LEFT JOIN user_achievements ua ON ua.user_id = u.id
LEFT JOIN achievements a ON a.id = ua.achievement_id
LEFT JOIN saved_game_sessions sgs ON sgs.user_id = u.id
GROUP BY
  u.id, u.username, up.display_name, gr.rank_order, gr.name_es,
  gr.theme_code, ugs.current_level, ugs.total_xp_points, ugs.spendable_coins
ORDER BY ugs.total_xp_points DESC;

-- =============================================================================
-- CONSULTA 10: Conciliación Financiera (Órdenes, Pagos Tokenizados y CFDI)
--              + Salud Operativa y Tickets de Mantenimiento
-- =============================================================================
SELECT
  po.order_folio AS folio_orden,
  COALESCE(i.code, 'INDIVIDUAL') AS institucion_o_tipo,
  u.username AS comprador,
  po.total_amount AS monto_total_mxn,
  p.payment_gateway AS pasarela,
  p.gateway_transaction_ref AS referencia_tokenizada,
  p.payment_status AS estado_pago,
  inv.invoice_folio AS folio_factura,
  inv.cfdi_uuid AS uuid_sat_cfdi,
  inv.receiver_rfc AS rfc_receptor
FROM purchase_orders po
JOIN users u ON u.id = po.buyer_user_id
LEFT JOIN institutions i ON i.id = po.institution_id
JOIN payments p ON p.order_id = po.id
LEFT JOIN invoices inv ON inv.payment_id = p.id
ORDER BY po.id;

-- =============================================================================
-- CONSULTA 11: Verificación Banco v2 (217 reactivos) + Piloto Psicométrico
-- =============================================================================
SELECT * FROM vw_eval_bank_v2_status;

SELECT forma, n_items, aplicaciones, cerradas, nota_media
FROM vw_piloto_avance
ORDER BY forma;

SELECT COUNT(DISTINCT item_id) AS reactivos_distintos_piloto
FROM piloto_forma_items;

-- =============================================================================
-- CONSULTA 12: Verificación Sistema Experto de Fallas AMEF (diag_*)
-- =============================================================================
SELECT
  (SELECT COUNT(*) FROM diag_systems) AS sistemas,
  (SELECT COUNT(*) FROM diag_components) AS componentes,
  (SELECT COUNT(*) FROM diag_symptoms) AS sintomas,
  (SELECT COUNT(*) FROM diag_faults WHERE deleted_at IS NULL) AS fallas_activas,
  (SELECT COUNT(*) FROM diag_rules) AS reglas,
  (SELECT COUNT(*) FROM diag_media) AS medios;

SELECT * FROM vw_diag_amef;

