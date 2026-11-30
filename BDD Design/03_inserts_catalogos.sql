-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- PROYECTO: Plataforma Educativa Unificada Didaktikos & Simulador Electromovilidad
-- ARCHIVO:  03_inserts_catalogos.sql
-- CONTENIDO: Poblado íntegro de catálogos reales del proyecto (RBAC, Rangos y
--            Logros Didaktikos, Fuentes F1..F50, Químicas, Celdas, Cargas HV/12V,
--            19 Fallas en 4 niveles, Casos V1..V7, E-Prix 4x4x4, Universidades
--            ITZ/ITP/UTS, Carreras §10, Cursos, 12 Artículos Wiki y Banco de
--            Evaluación real con 60 conceptos, 60 preguntas, 240 opciones y
--            10 plantillas dinámicas).
-- AUTOR:    Copyright (C) 2026 Tomás Emmanuel Higareda Pliego
-- =============================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET time_zone = '+00:00';
USE simulador;

START TRANSACTION;

-- =============================================================================
-- 1. ROLES Y PERMISOS RBAC (Módulo 1)
-- =============================================================================
INSERT INTO roles (id, code, name_es, name_en, name_zh, scope_type, priority_level, is_system_role, description) VALUES
  (1, 'admin_global', 'Administrador Global', 'Global Administrator', '全局管理员', 'global', 100, 1, 'Control total de la plataforma Didaktikos y Simulador, licencias, seguridad y configuración global.'),
  (2, 'admin_institucional', 'Administrador Institucional', 'Institutional Administrator', '高校机构管理员', 'institutional', 85, 1, 'Gestión de campus, cohortes, docentes y asientos de licencia dentro de su universidad (ej. ITZ, ITP).'),
  (3, 'mantenimiento', 'Operación y Mantenimiento Técnico', 'Technical Maintenance & Ops', '技术运维工程师', 'global', 80, 1, 'Salud del sistema, ventanas de mantenimiento, catálogos físicos de simuladores, feature flags y soporte.'),
  (4, 'usuario_mayor', 'Usuario Mayor / Aportador de Contenido', 'Senior Contributor / Content Editor', '高级内容贡献者', 'hybrid', 70, 1, 'Creación, corrección, ampliación y curaduría editorial de cursos, wiki, reactivos y escenarios con control de citas y licencias.'),
  (5, 'profesor_evaluador', 'Profesor Evaluador', 'Evaluator Professor', '评估教师', 'institutional', 60, 1, 'Docente validado con CURP/RFC; gestiona grupos, configura/libera exámenes, califica prácticas con rúbrica y cierra actas.'),
  (6, 'tutor', 'Tutor Académico / Familiar', 'Academic / Family Tutor', '学业导师 / 监护人', 'hybrid', 40, 1, 'Seguimiento académico, alertas de integridad y visualización de progreso de uno o varios alumnos vinculados.'),
  (7, 'alumno', 'Alumno / Estudiante', 'Student', '学生', 'institutional', 30, 1, 'Estudiante con matrícula, carrera, cohorte, HUD gamificado, corridas de simulador, evaluaciones y partidas guardadas.'),
  (8, 'invitado', 'Usuario Libre / Invitado', 'Free User / Guest', '自由访客', 'global', 10, 1, 'Acceso demostrativo o libre a landing, wiki pública y demos habilitadas en modo explorador.');

INSERT INTO permissions (id, code, module_group, name_es, description) VALUES
  (1, 'auth.users.manage', 'auth_rbac', 'Gestionar usuarios y cuentas', 'Alta, suspensión y verificación de cuentas de usuario'),
  (2, 'auth.roles.assign', 'auth_rbac', 'Asignar roles globales e institucionales', 'Otorgar o revocar roles RBAC'),
  (3, 'auth.sessions.revoke', 'auth_rbac', 'Revocar sesiones activas', 'Invalidar tokens y sesiones en servidor'),
  (4, 'auth.sensitive.verify', 'auth_rbac', 'Verificar CURP y RFC institucional', 'Validar identidad fiscal y escolar de profesores'),
  (5, 'univ.institutions.manage', 'universities', 'Administrar universidades y campus', 'Crear y editar instituciones, planteles y convenios'),
  (6, 'univ.programs.manage', 'universities', 'Gestionar carreras y retículas NEV', 'Administrar planes de estudio y asignaturas'),
  (7, 'univ.groups.manage', 'universities', 'Gestionar grupos e inscripciones', 'Abrir cohortes, asignar docentes e inscribir alumnos'),
  (8, 'univ.tutor.view_progress', 'universities', 'Consultar progreso de tutorados', 'Lectura de boletas y alertas de alumnos vinculados'),
  (9, 'cms.courses.create_version', 'cms_wiki', 'Crear y aumentar versiones de cursos', 'Autoría de nuevas versiones de cursos y lecciones por Usuarios Mayores'),
  (10, 'cms.courses.approve_publish', 'cms_wiki', 'Aprobar y publicar versiones editoriales', 'Transición de in_review a approved y published'),
  (11, 'cms.wiki.edit_version', 'cms_wiki', 'Editar artículos Wiki con citas [F#·s##]', 'Crear revisiones del wiki con trazabilidad de fuentes'),
  (12, 'cms.reviews.post', 'cms_wiki', 'Calificar y reseñar contenidos', 'Publicar reseñas de 1 a 5 estrellas'),
  (13, 'eval.bank.author', 'evaluations_grades', 'Autoría de conceptos y reactivos', 'Proponer o corregir preguntas mc, case y dynamic'),
  (14, 'eval.exams.configure', 'evaluations_grades', 'Configurar y liberar exámenes', 'Definir tiempos, composición, maxInfractions y releaseAt'),
  (15, 'eval.attempts.take', 'evaluations_grades', 'Presentar evaluaciones cronometradas', 'Iniciar y enviar intentos de examen'),
  (16, 'eval.grades.rubric_score', 'evaluations_grades', 'Calificar prácticas con rúbrica y emitir actas', 'Evaluar entregas de laboratorio y ajustar calificaciones'),
  (17, 'sim.catalog.manage', 'simulators_telemetry', 'Administrar catálogos físicos Anexo D', 'Actualizar químicas, celdas, cargas, pistas y fallas'),
  (18, 'sim.runs.execute', 'simulators_telemetry', 'Ejecutar simuladores y guardar telemetría', 'Correr BEV/HEV, Battery Lab, Autonomía y E-Prix'),
  (19, 'sim.telemetry.audit', 'simulators_telemetry', 'Auditar series de telemetría y casos V1-V7', 'Inspeccionar muestras temporales y ledger energético'),
  (20, 'gam.hud.participate', 'gamification', 'Acumular XP, logros y guardar partidas', 'Participar en HUD gamificado, retos y cuadro de honor'),
  (21, 'gam.challenges.manage', 'gamification', 'Crear y administrar retos temporales', 'Configurar retos cronometrados y recompensas'),
  (22, 'bill.plans.manage', 'billing_licenses', 'Administrar planes, precios y cupones', 'Configurar catálogo comercial e institucional'),
  (23, 'bill.seats.assign', 'billing_licenses', 'Asignar asientos de licencia universitaria', 'Otorgar o revocar asientos a alumnos y docentes'),
  (24, 'bill.store.purchase', 'billing_licenses', 'Realizar órdenes en sección COMPRAS', 'Adquirir pases, kits o artículos in-app'),
  (25, 'ops.maintenance.manage', 'maintenance_ops', 'Gestionar tickets, ventanas y feature flags', 'Operar mantenimiento técnico y salud de módulos'),
  (26, 'ops.audit.read', 'maintenance_ops', 'Consultar bitácora inmutable audit_logs', 'Auditar cambios históricos del sistema');

-- Asignación de permisos por rol
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

INSERT INTO role_permissions (role_id, permission_id) VALUES
  (2, 1), (2, 2), (2, 4), (2, 5), (2, 6), (2, 7), (2, 10), (2, 19), (2, 23), (2, 26),
  (3, 3), (3, 17), (3, 19), (3, 25), (3, 26),
  (4, 9), (4, 11), (4, 12), (4, 13), (4, 18), (4, 19), (4, 20),
  (5, 7), (5, 10), (5, 12), (5, 13), (5, 14), (5, 16), (5, 18), (5, 19), (5, 21),
  (6, 8), (6, 12),
  (7, 12), (7, 15), (7, 18), (7, 20), (7, 24),
  (8, 18);

-- =============================================================================
-- 2. USUARIOS BASE DE AUTORÍA Y CUENTA DEMO CANÓNICA (Módulo 1)
-- =============================================================================
INSERT INTO users (id, public_id, username, email, password_hash, password_algo, primary_role_hint, account_status, email_verified_at, last_login_at) VALUES
  (1, '00000000-0000-4000-8000-000000000001', 'thigareda', 'thigareda@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$RGlkYWt0aWtvczIwMjZJVFo$7f9b8c4e1a2d3f6a8b9c0d1e2f3a4b5c6d7e8f9a0b1', 'argon2id', 'admin_global', 'active', '2026-11-18 08:00:00.000', '2026-11-30 21:00:00.000'),
  (2, '00000000-0000-4000-8000-000000000002', 'didaktiko', 'didaktiko.demo@didaktikos.com.mx', '$argon2id$v=19$m=65536,t=3,p=4$RGVtb1NlbWluYXJpbzIwMjY$3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4', 'argon2id', 'alumno', 'active', '2026-11-19 09:00:00.000', '2026-11-30 20:30:00.000');

INSERT INTO user_profiles (user_id, display_name, first_name, last_name, second_last_name, avatar_url, student_enrollment_code, academic_title, bio) VALUES
  (1, 'M.C. Tomás Emmanuel Higareda Pliego', 'Tomás Emmanuel', 'Higareda', 'Pliego', 'web/vendor/didaktikos/assets/svg/simbolos/escudo-experto.svg', NULL, 'Docente Investigador / Autor Titular (ITZ)', 'Autor titular del ecosistema Didaktikos Electromovilidad, versiones didácticas y motor de simulación.'),
  (2, 'Didaktiko Demo', 'Didaktiko', 'Seminario', 'Electromovilidad', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '26090001', 'Estudiante Demostrativo del Seminario', 'Cuenta oficial de demostración definida en site/js/session.js.');

INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled, notifications_enabled) VALUES
  (1, 'es', 'purple', 1, 1, 1),
  (2, 'es', 'sky', 1, 1, 1);

-- =============================================================================
-- 3. REGISTRO DE FUENTES DEL CORPUS F1..F50 (§1.3 Conocimiento_acumulado.md)
-- =============================================================================
INSERT INTO citation_sources (id, source_code, title, source_layer, author_or_origin, volume_info, usage_scope, default_confidence) VALUES
  (1, 'F1', 'Conceptos básicos y situación actual del desarrollo industrial de los NEV', 'fuente', 'Dr. Liu Xinlei (UTS)', '41 diapositivas', 'Mercado global, historia, política industrial China y México', 'A'),
  (2, 'F2', 'Fundamentos de electricidad y electrónica de NEV', 'fuente', 'Dr. Liu Xinlei (UTS)', '33 diapositivas', 'Dispositivos semiconductores (diodo, BJT, MOSFET, IGBT) e instrumentos de taller', 'A'),
  (3, 'F3', 'Introducción a modelos NEV (español)', 'fuente', 'Dr. Liu Xinlei (UTS)', '23 diapositivas', 'Modelos comerciales, escalera de precios y marcas (Tesla, BYD, Toyota, Wuling, Geely)', 'A'),
  (4, 'F4', 'Perfil profesional de Liu Xinlei', 'fuente', 'Dr. Liu Xinlei (UTS)', '11 diapositivas', 'Trayectoria y proyectos tecnológicos del ponente', 'A'),
  (5, 'F5', 'Oficio M00.3/1166/2026 TecNM', 'fuente', 'Secretaría de Extensión y Vinculación TecNM', '1 página', 'Convocatoria oficial al Seminario de Electromovilidad en ITP (18 nov - 17 dic 2026)', 'A'),
  (6, 'F6', 'Plantilla de participantes', 'fuente', 'MOFCOM / AIBO', '2 hojas', 'Catálogo de niveles institucionales (datos personales excluidos)', 'A'),
  (7, 'F7', 'Temario de especialidad Ingeniería Industrial (Manufactura Inteligente IINE-MA-2023-01)', 'fuente', 'TecNM / ITZ', '201 páginas', 'Análisis curricular IIND-2010-227', 'A'),
  (8, 'F8', 'Temario de especialidad Sistemas Computacionales (ISIE-DAM-2016-01)', 'fuente', 'TecNM / ITZ', '12 páginas', 'Análisis curricular ISIC-2010-224', 'A'),
  (9, 'F9', 'Temario de asignatura de especialidad Sistemas Computacionales II', 'fuente', 'TecNM / ITZ', '10 páginas', 'Análisis curricular ISIC-2010-224', 'A'),
  (10, 'F10', 'Temario de asignatura de especialidad Sistemas Computacionales III', 'fuente', 'TecNM / ITZ', '11 páginas', 'Análisis curricular ISIC-2010-224', 'A'),
  (11, 'F11', 'Temario de asignatura de especialidad Sistemas Computacionales IV', 'fuente', 'TecNM / ITZ', '10 páginas', 'Análisis curricular ISIC-2010-224', 'A'),
  (12, 'F12', 'Temario de asignatura de especialidad Sistemas Computacionales V', 'fuente', 'TecNM / ITZ', '12 páginas', 'Análisis curricular ISIC-2010-224', 'A'),
  (13, 'F13', 'Temario de especialidad Ingeniería Electromecánica (Automatización AUC/AUD-2022)', 'fuente', 'TecNM / ITZ', '12 páginas', 'Análisis curricular IEME-2010-210', 'A'),
  (14, 'F14', 'Temario de asignatura de especialidad Electromecánica II', 'fuente', 'TecNM / ITZ', '10 páginas', 'Análisis curricular IEME-2010-210', 'A'),
  (15, 'F15', 'Temario de asignatura de especialidad Electromecánica III', 'fuente', 'TecNM / ITZ', '11 páginas', 'Análisis curricular IEME-2010-210', 'A'),
  (16, 'F16', 'Temario de asignatura de especialidad Electromecánica IV', 'fuente', 'TecNM / ITZ', '10 páginas', 'Análisis curricular IEME-2010-210', 'A'),
  (17, 'F17', 'Temario de asignatura de especialidad Electromecánica V', 'fuente', 'TecNM / ITZ', '11 páginas', 'Análisis curricular IEME-2010-210', 'A'),
  (18, 'F18', 'Nota técnica sobre regulación de VEMEPE en CDMX', 'fuente', 'SEMOVI / CDMX', '1 página', 'Emplacado y umbrales >25 km/h y 35-350 kg', 'B'),
  (19, 'F19', 'Ley General de Movilidad y Seguridad Vial (LGMSV)', 'fuente', 'DOF México', '50 páginas', 'Jerarquía de movilidad y umbral de 25 km/h y 35 kg', 'A'),
  (20, 'F20', 'NOM-194-SE-2021 Dispositivos de seguridad en vehículos ligeros nuevos', 'fuente', 'Secretaría de Economía / DOF', '102 páginas', 'Seguridad vehicular 400 a 3,857 kg y remisión a UNECE R94', 'A'),
  (21, 'F21', 'Lineamiento para la integración de especialidades TecNM', 'fuente', 'TecNM', '24 páginas', 'Rango oficial de 25 a 35 créditos para especialidades', 'A'),
  (22, 'F22', 'Procedimiento académico PO-007 de especialidades', 'fuente', 'TecNM / ITZ', '15 páginas', 'Vigencia y trámite curricular de especialidad', 'A'),
  (23, 'F23', 'Temario de asignatura de nivelación ISIC 1 (Principios Eléctricos)', 'fuente', 'TecNM', '12 páginas', 'Base para nivelación de electrónica y potencia en propuesta ISIC', 'A'),
  (24, 'F24', 'Temario de asignatura de nivelación ISIC 2 (Arquitectura de Computadoras)', 'fuente', 'TecNM', '11 páginas', 'Base para sistemas embebidos automotrices', 'A'),
  (25, 'F25', 'Temario de asignatura de nivelación ISIC 3 (Sistemas Operativos)', 'fuente', 'TecNM', '10 páginas', 'Base para RTOS y control vehicular', 'A'),
  (26, 'F26', 'Temario de asignatura de nivelación ISIC 4 (Redes de Computadoras)', 'fuente', 'TecNM', '13 páginas', 'Base para redes vehiculares CAN/LIN y diagnóstico', 'A'),
  (27, 'F27', 'Temario de asignatura de nivelación ISIC 5 (Ingeniería de Software)', 'fuente', 'TecNM', '14 páginas', 'Base para calidad y ciclo de vida automotriz', 'A'),
  (28, 'F28', 'Temario de asignatura de nivelación ISIC 6 (Inteligencia Artificial)', 'fuente', 'TecNM', '15 páginas', 'Base para percepción, ADAS y estimación SOC', 'A'),
  (29, 'F29', 'Capítulo 19 + Anexos XXXVIII-XLI (Expediente de integración curricular)', 'fuente', 'TecNM / ITZ', '19 páginas', 'Formato oficial del expediente de integración de especialidad', 'A'),
  (30, 'F30', '4b. Estructura y funcionamiento de VNE — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '50 diapositivas + notas', 'Arquitectura BEV, cadena de energía, autonomía (232 km), frenado regenerativo y HEV/EREV/FCEV', 'A'),
  (31, 'F31', '9b. Batería de potencia — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '69 diapositivas + notas', 'Magnitudes, estructura celda-módulo-pack, químicas, C-rate, 95S2P (208 km), PEMFC y Blade', 'A'),
  (32, 'F32', '9-11 动力电池 (Batería de potencia — original chino)', 'fuente', 'Dr. Liu Xinlei (UTS)', '100 diapositivas', 'Fuente primaria de F31', 'A'),
  (33, 'F33', 'Simulador VB Sistema de simulación y aprendizaje de VE', 'fuente', 'Zhang Qi / UTS', '10 formularios + 2 proyectos', 'Activo didáctico legacy analizado por ingeniería inversa con REA', 'A'),
  (34, 'F34', 'Patentes y modelos de utilidad de bancos didácticos (CN201721646858)', 'fuente', 'Dr. Liu Xinlei (UTS)', '4 desarrollos + 42 piezas 3D', 'Bancos de tren motriz, ranura aislante y planos SolidWorks', 'A'),
  (35, 'F35', '12-14. Sistema de Gestión de Batería (BMS) de VNE — original', 'fuente', 'Dr. Liu Xinlei (UTS)', '45 diapositivas', 'Funciones del BMS, medición V/I/T, caso Prius, ecualización y estimación de SOC', 'A'),
  (36, 'F36', '12-14b. Sistema de gestión de batería (BMS) — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '59 diapositivas + PDF', 'Rediseño en 4 bloques: los 3 relojes del BMS, medición, ecualización (1 Wh) y taller de SOC', 'A'),
  (37, 'F37', '4. Estructura del vehículo completo y principio de funcionamiento — original', 'fuente', 'Dr. Liu Xinlei (UTS)', '76 diapositivas', 'Fuente primaria de F30: ciclos NEDC/CLTC/WLTC, recuperación de frenado y topologías P0-P4', 'A'),
  (38, 'F38', '5-8. Sistema de alta tensión y normas de operación de VNE — original', 'fuente', 'Dr. Liu Xinlei (UTS)', '33 diapositivas', 'Plataformas 400V/800V, HVIL, aislamiento 100 Ω/V, PPE 1.5x y protocolo de corte AT', 'A'),
  (39, 'F39', '1. Introducción a vehículos eléctricos de baja velocidad (LSEV)', 'fuente', 'Dr. Liu Xinlei (UTS)', '19 diapositivas', 'LSEV chinos (Xingyuan, Panda mini, Little Ant, Zhidou) y oportunidad en México', 'A'),
  (40, 'F40', 'Balanceo de celdas (ES)', 'fuente', 'Dr. Liu Xinlei (UTS)', '2 diapositivas', 'Regla de balanceo N=S; casos Wuling 26S1P (26 R) y Audi e-tron 36x3S4P (108 R)', 'A'),
  (41, 'F41', '5-8b. Balanceo de celdas y sistema de alta tensión — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '56 diapositivas + PDF', 'Rediseño unificado de F38 y F40 con checklist operativo e índice normativo', 'A'),
  (42, 'F42', 'Conocimiento acumulado y Grafo G14 consolidados', 'analisis', 'M.C. Tomás Emmanuel Higareda Pliego', '2 documentos maestros', 'Arquitectura Didaktikos, E-Prix, Battery Lab, REA, marco legal GPLv3+HEUL y mapas FHS (§21-§23)', 'A'),
  (43, 'F43', '8. Tecnología de motor de tracción y control de VNE (refrigeración y norma 2025)', 'fuente', 'Dr. Liu Xinlei (UTS)', '8 diapositivas', 'Circuito líquido MCU->motor, Geely Emgrand EV300 y norma térmica 1 mar 2025 (LFP<=65°C, NCM<=60°C, MCU<=95°C, Motor<=175°C)', 'A'),
  (44, 'F44', '15-16. Enfriamiento, inspección y mantenimiento de la batería de potencia', 'fuente', 'Dr. Liu Xinlei (UTS)', '25 diapositivas + 6 notas', '4 modos térmicos (natural, aire, líquido, directo), Volt/Tesla/Toyota y mantenimiento Diario/Nivel A/Nivel B', 'A'),
  (45, 'F45', '17-18. Proceso de desmontaje y montaje del paquete de batería y seguridad', 'fuente', 'Dr. Liu Xinlei (UTS)', '30 diapositivas + 30 notas', 'SOP de taller: 5 reglas de hierro, preparación <36 V, 6 pasos desmontaje, 6 montaje diagonal y 7 líneas rojas', 'A'),
  (46, 'F46', '8b. Tecnología de motor de tracción y control de VNE — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '46 diapositivas + PDF', 'Rediseño en 4 bloques: PMSM/IM/SRM, MCU/FOC/MTPA, refrigeración F43 y taller 120 kW', 'A'),
  (47, 'F47', '15-16b. Enfriamiento, inspección y mantenimiento de la batería — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '48 diapositivas + PDF', 'Rediseño en 4 bloques de F44 con aclaración de aislamiento >20 MΩ y taller térmico 2C', 'A'),
  (48, 'F48', '17-18b. Desmontaje y montaje del paquete de batería y seguridad — versión didáctica', 'didactica', 'Proyecto ITZ 2026', '48 diapositivas + PDF', 'Rediseño en 4 bloques de F45 con checklist de 16 puntos y patrón de apriete diagonal', 'A'),
  (49, 'F49', '1. Tecnología de motor de tracción y control de VNE — original complementario', 'fuente', 'Dr. Liu Xinlei (UTS)', '55 diapositivas', 'Historia (1821/1873/1888), IP67, 4 tipos de motor, integración 3/4/6/7 en 1 y matching', 'A'),
  (50, 'F50', '8c. Tecnología de motor de tracción y control de VNE — versión didáctica completa', 'didactica', 'Proyecto ITZ 2026', '35 diapositivas + PDF', 'Rediseño en 5 bloques construido desde F49 con ejercicio de matching de 70 km/h', 'A');

-- =============================================================================
-- 4. RANGOS OFICIALES, LOGROS EN 3 NIVELES Y TIENDA DIDAKTIKOS (Módulos 6 y 7)
-- =============================================================================
INSERT INTO gamification_ranks (id, rank_order, rank_code, name_es, name_en, name_zh, theme_code, accent_hex, min_xp, max_xp, shield_svg_path) VALUES
  (1, 1, 'novato', 'Novato', 'Novice', '新手 (Novato)', 'sky', '#7CDBD5', 0, 999, 'web/vendor/didaktikos/assets/svg/simbolos/escudo-novato.svg'),
  (2, 2, 'principiante', 'Principiante', 'Beginner', '初学者 (Principiante)', 'golden', '#F9BE02', 1000, 2999, 'web/vendor/didaktikos/assets/svg/simbolos/escudo-principiante.svg'),
  (3, 3, 'intermedio', 'Intermedio', 'Intermediate', '中级 (Intermedio)', 'coral', '#F53240', 3000, 5999, 'web/vendor/didaktikos/assets/svg/simbolos/escudo-intermedio.svg'),
  (4, 4, 'avanzado', 'Avanzado', 'Advanced', '高级 (Avanzado)', 'aquamarine', '#02C8A7', 6000, 9999, 'web/vendor/didaktikos/assets/svg/simbolos/escudo-avanzado.svg'),
  (5, 5, 'experto', 'Experto', 'Expert', '专家 (Experto)', 'purple', '#914499', 10000, NULL, 'web/vendor/didaktikos/assets/svg/simbolos/escudo-experto.svg');

INSERT INTO achievements (id, achievement_code, family_slug, tier_level, title_es, title_en, title_zh, description_es, xp_reward, rule_condition_json) VALUES
  (1, 'WIRING_TIER_1', 'wiring_mastery', 1, 'Técnico de Arnés Nivel 1 (Bronce)', 'Harness Tech Tier 1', '线束技师一级', 'Completa sin errores el cableado físico BEV (bevWiring).', 150, '{"simulator":"bevWiring","errors_max":0}'),
  (2, 'WIRING_TIER_2', 'wiring_mastery', 2, 'Arquitecto Híbrido Nivel 2 (Plata)', 'Hybrid Architect Tier 2', '混动架构师二级', 'Valida las 3 topologías híbridas (Serie, Paralelo y Combinado PSD).', 350, '{"simulators":["hybridSeries","hybridParallel","hybridCombined"],"all_passed":true}'),
  (3, 'WIRING_TIER_3', 'wiring_mastery', 3, 'Maestro de Tren Motriz Nivel 3 (Oro)', 'Powertrain Master Tier 3', '动力总成大师三级', 'Domina los 5 simuladores de cableado y principios sin usar pistas.', 700, '{"simulators_count":5,"hints_used_max":0}'),
  (4, 'BATTERY_TIER_1', 'battery_designer', 1, 'Diseñador de Pack Nivel 1 (Bronce)', 'Pack Designer Tier 1', '电池包设计师一级', 'Reproduce el caso de validación V1 (125S1P LFP 400V, 40 kWh, 133 Wh/kg).', 200, '{"validation_case":"V1","passed":true}'),
  (5, 'BATTERY_TIER_2', 'battery_designer', 2, 'Cazador de Puntos Calientes Nivel 2 (Plata)', 'Hotspot Hunter Tier 2', '热点猎人二级', 'Detecta la celda con resistencia R×10 (225 W vs 22.5 W) en el caso V6.', 400, '{"validation_case":"V6","fault":"F_CELL_RINT"}'),
  (6, 'BATTERY_TIER_3', 'battery_designer', 3, 'Ingeniero Electrotérmico Nivel 3 (Oro)', 'Electrothermal Engineer Tier 3', '电热工程师三级', 'Supera los 7 casos canónicos de validación V1 a V7 del Anexo D.', 900, '{"validation_cases_passed":7}'),
  (7, 'EPRIX_TIER_1', 'eprix_driver', 1, 'Piloto de Eficiencia Nivel 1 (Bronce)', 'Efficiency Driver Tier 1', '能效车手一级', 'Termina una carrera de 4 vueltas en E-Prix sin corte térmico y ledger dentro de ±2%.', 200, '{"simulator":"eprix","is_dnf":0,"ledger_max_pct":2.0}'),
  (8, 'EPRIX_TIER_2', 'eprix_driver', 2, 'Domador del Plomo Nivel 2 (Plata)', 'Lead-Acid Tamer Tier 2', '铅酸驯服者二级', 'Completa las 4 vueltas con química Plomo-Ácido sin agotar SOC ni sobrecalentar.', 450, '{"simulator":"eprix","chemistry":"PB_AGM","is_dnf":0}'),
  (9, 'EPRIX_TIER_3', 'eprix_driver', 3, 'Campeón Grand Slam E-Prix Nivel 3 (Oro)', 'E-Prix Grand Slam Tier 3', 'E-Prix大满贯冠军三级', 'Gana el 1er lugar en Mónaco, Dubái, México y Paul Ricard.', 1000, '{"simulator":"eprix","circuits_won":4}'),
  (10, 'EVAL_TIER_1', 'concept_scholar', 1, 'Acreditado en Conceptos Nivel 1 (Bronce)', 'Concept Scholar Tier 1', '概念学者一级', 'Aprueba la evaluación cronometrada (< 2:45) con 70% o más y 0 infracciones.', 200, '{"exam_score_min":70,"infractions":0}'),
  (11, 'EVAL_TIER_2', 'concept_scholar', 2, 'Especialista NEV Nivel 2 (Plata)', 'NEV Specialist Tier 2', '新能源专家二级', 'Obtén 90% o más en la evaluación respondiendo correctamente las preguntas dinámicas.', 450, '{"exam_score_min":90,"dynamic_correct":2}'),
  (12, 'EVAL_TIER_3', 'concept_scholar', 3, 'Excelencia Académica ITZ-UTS Nivel 3 (Oro)', 'Academic Excellence Tier 3', '学术卓越三级', 'Logra 100% en evaluación de conceptos y 95+ en rúbrica de laboratorio.', 1000, '{"exam_score":100,"lab_rubric_min":95}');

INSERT INTO store_items (id, item_code, item_category, name_es, name_en, name_zh, price_mxn, price_coins, stock_available) VALUES
  (1, 'PASS-NEV-SEM', 'course_pass', 'Pase Semestral Curso Electromovilidad NEV', 'NEV Semester Course Pass', '新能源汽车学期通行证', 1490.00, 5000, NULL),
  (2, 'SKIN-ROBOT-GOLDEN', 'avatar_skin', 'Mascota Robot Dorado Ed. Seminario ITP', 'Golden Robot Mascot Skin', '黄金机器人吉祥物皮肤', 99.00, 600, NULL),
  (3, 'SKIN-SHIELD-PURPLE', 'avatar_skin', 'Insignia Royal Purple Experto AT', 'Royal Purple HV Expert Badge', '皇家紫高压专家徽章', 149.00, 900, NULL),
  (4, 'KIT-ARDUINO-CAN', 'kit_hardware_didactico', 'Kit Didáctico Arduino + Transceptor CAN MCP2515', 'Arduino + MCP2515 CAN Didactic Kit', 'Arduino + CAN总线教学套件', 850.00, NULL, 45),
  (5, 'CERT-AT-BMS-2026', 'certification_exam', 'Derecho a Examen de Certificación en Alta Tensión y BMS (O1)', 'HV & BMS Certification Exam Voucher', '高压与BMS认证考试券', 1200.00, 4500, NULL);

-- =============================================================================
-- 5. CATÁLOGO DE SIMULADORES INTERACTIVOS (Módulo 5)
-- =============================================================================
INSERT INTO sim_catalog (id, sim_code, title_i18n_key, title_es, title_en, title_zh, category_group, route_url, icon_emoji, requires_auth_session, engine_step_hz) VALUES
  (1, 'bevWiring', 'demo_bev_wiring', 'Cableado físico BEV', 'BEV Physical Wiring', '纯电动车物理接线', 'traction_bev', 'web/index.html?view=simulator&module=bevWiring', '🔌', 1, 60),
  (2, 'bevPrinciples', 'demo_bev_principles', 'Principios de operación BEV', 'BEV Operating Principles', '纯电动车工作原理', 'traction_bev', 'web/index.html?view=simulator&module=bevPrinciples', '🧭', 1, 60),
  (3, 'hybridSeries', 'demo_hev_series', 'Híbrido en serie', 'Series Hybrid', '串联混合动力', 'hybrids_hev', 'web/index.html?view=simulator&module=hybridSeries', '🔁', 1, 60),
  (4, 'hybridParallel', 'demo_hev_parallel', 'Híbrido en paralelo', 'Parallel Hybrid', '并联混合动力', 'hybrids_hev', 'web/index.html?view=simulator&module=hybridParallel', '🔀', 1, 60),
  (5, 'hybridCombined', 'demo_hev_combined', 'Híbrido combinado (Divisor Planetario)', 'Combined Hybrid (PSD)', '混联混合动力（行星齿轮）', 'hybrids_hev', 'web/index.html?view=simulator&module=hybridCombined', '⚙️', 1, 60),
  (6, 'batteryLab', 'demo_battery_lab', 'Battery Design Lab', 'Battery Design Lab', '动力电池设计实验室', 'battery_design', 'web/index.html?view=batteryLab', '🔋', 1, 120),
  (7, 'autonomy', 'demo_autonomy', 'Laboratorio de Autonomía', 'Range & Autonomy Lab', '续航与能耗实验室', 'autonomy_lab', 'web/index.html?view=autonomy', '🛣️', 1, 60),
  (8, 'eprix', 'demo_eprix', 'E-Prix Didaktikos', 'Didaktikos E-Prix', 'Didaktikos 电动方程式', 'competition_eprix', 'web/index.html?view=eprix', '🏎️', 1, 120);

-- =============================================================================
-- 6. CATÁLOGOS FÍSICOS DEL ANEXO D Y BATTERY_DATA.JS (Módulo 5)
-- =============================================================================
INSERT INTO sim_chemistries (id, chem_code, name_es, name_en, name_zh, v_nominal, v_min_cut, v_max_cut, wh_kg_min, wh_kg_max, wh_l_min, wh_l_max, w_kg_min, w_kg_max, cycles_min, cycles_max, self_discharge_month_pct, coulombic_efficiency, charge_c_max, discharge_cont_c_max, discharge_peak_c_max, peukert_k, cost_per_kwh_usd, thermal_limit_2025_c, safety_level, citation_anchor, confidence_level, is_selectable) VALUES
  (1, 'PB_FLOODED', 'Plomo-ácido inundada', 'Flooded Lead-Acid', '富液式铅酸', 2.00, 1.75, 2.70, 30.00, 40.00, 60.00, 80.00, 150.00, 250.00, 300, 500, 5.00, 0.825, 0.20, 1.00, 10.00, 1.300, 120.00, NULL, 'Media (H₂, ácido)', '[F31·s36] [F31·s37] [Anexo D.5]', 'A', 1),
  (2, 'PB_AGM', 'Plomo-ácido AGM/VRLA', 'AGM/VRLA Lead-Acid', 'AGM/VRLA 铅酸', 2.00, 1.75, 2.70, 35.00, 45.00, 80.00, 110.00, 200.00, 300.00, 400, 600, 3.00, 0.875, 0.30, 3.00, 10.00, 1.250, 135.00, NULL, 'Media', '[F31·s36] [F31·s37] [Anexo D.5]', 'A', 1),
  (3, 'NICD', 'Ni-Cd', 'Ni-Cd', '镍镉电池', 1.20, 1.00, 1.50, 40.00, 60.00, 80.00, 120.00, 150.00, 300.00, 1000, 2000, 17.50, 0.800, 0.30, 5.00, 10.00, 1.100, 400.00, NULL, 'Media (Cd tóxico)', '[Anexo D.5]', 'A', 1),
  (4, 'NIMH', 'NiMH', 'NiMH', '镍氢电池', 1.20, 1.00, 1.50, 70.00, 95.00, 140.00, 200.00, 200.00, 400.00, 500, 1000, 25.00, 0.850, 1.00, 10.00, 10.00, 1.150, 400.00, NULL, 'Alta (térmica)', '[F31·s40] [Anexo D.5]', 'A', 1),
  (5, 'LFP', 'LFP (LiFePO₄)', 'LFP (LiFePO₄)', '磷酸铁锂 (LFP)', 3.20, 2.50, 3.65, 100.00, 180.00, 250.00, 350.00, 200.00, 500.00, 2000, 6000, 2.00, 0.965, 3.00, 3.00, 5.00, 1.020, 81.00, 65.00, 'Alta', '[F31·s43] [F31·s44] [Anexo D.5]', 'A', 1),
  (6, 'LMO', 'LMO (LiMn₂O₄)', 'LMO (LiMn₂O₄)', '锰酸锂 (LMO)', 3.70, 3.00, 4.20, 100.00, 150.00, 200.00, 280.00, 300.00, 600.00, 500, 1000, 3.00, 0.950, 1.00, 10.00, 20.00, 1.030, 120.00, NULL, 'Media', '[F31·s43] [F31·s44] [Anexo D.5]', 'A', 1),
  (7, 'NCM', 'NCM / NCA', 'NCM / NCA', '三元锂 (NCM/NCA)', 3.70, 3.00, 4.25, 150.00, 250.00, 300.00, 700.00, 300.00, 1000.00, 1000, 2500, 3.50, 0.950, 1.00, 5.00, 10.00, 1.030, 128.00, 60.00, 'Media', '[F31·s43] [F31·s44] [Anexo D.5]', 'A', 1),
  (8, 'LTO', 'LTO (Li₄Ti₅O₁₂)', 'LTO (Li₄Ti₅O₁₂)', '钛酸锂 (LTO)', 2.35, 1.50, 2.80, 60.00, 90.00, 120.00, 200.00, 1000.00, 4000.00, 10000, 20000, 2.50, 0.980, 10.00, 30.00, 50.00, 1.010, 325.00, NULL, 'Muy alta', '[Anexo D.5]', 'C', 1),
  (9, 'SUPERCAP', 'Supercondensador', 'Supercapacitor', '超级电容器', 2.70, 1.35, 2.70, 5.00, 10.00, 10.00, 20.00, 5000.00, 10000.00, 500000, 500000, 1.50, 0.965, 100.00, 100.00, 100.00, 1.000, 6500.00, NULL, 'Alta', '[Anexo D.5]', 'C', 0);

INSERT INTO sim_cells (id, cell_code, name_es, name_en, name_zh, form_factor, dimensions_label, capacity_ah, mass_kg, rint_ohm, volume_l, is_assumed_didactic, notes_es) VALUES
  (1, 'C18650', '18650 (⌀18×65 mm)', '18650 (⌀18×65 mm)', '18650 圆柱 (⌀18×65 mm)', 'cyl', '18650 (⌀18×65 mm)', 3.00, 0.0470, 0.03200, 0.0165, 0, '2,5–3,5 Ah · 45–48 g · 25–40 mΩ (valores medios)'),
  (2, 'C21700', '21700 (⌀21×70 mm)', '21700 (⌀21×70 mm)', '21700 圆柱 (⌀21×70 mm)', 'cyl', '21700 (⌀21×70 mm)', 4.50, 0.0680, 0.01200, 0.0242, 0, '4,0–5,0 Ah · 65–70 g · 4–25 mΩ (valores medios)'),
  (3, 'C26650', '26650 (⌀26×65 mm)', '26650 (⌀26×65 mm)', '26650 圆柱 (⌀26×65 mm)', 'cyl', '26650 (⌀26×65 mm)', 5.00, 0.0900, 0.02000, 0.0345, 0, '4,5–5,5 Ah · 85–95 g · 15–25 mΩ (valores medios)'),
  (4, 'C32650', '32650 (⌀32×65 mm)', '32650 (⌀32×65 mm)', '32650 圆柱 (⌀32×65 mm)', 'cyl', '32650 (⌀32×65 mm)', 6.20, 0.1400, 0.01500, 0.0523, 0, '6,0–6,5 Ah · 135–145 g · 10–20 mΩ (valores medios)'),
  (5, 'PRISM_LFP_100', 'Prismática LFP 100 Ah', 'Prismatic LFP 100 Ah', '方形 LFP 100 Ah', 'prism', 'Prismática LFP 100 Ah', 100.00, 2.0000, 0.00055, 1.1375, 0, '≈175×130×50 mm 📐 · 2,0 kg 📐 · 0,4–0,7 mΩ · 320 Wh'),
  (6, 'PRISM_LFP_280', 'Prismática LFP 280 Ah', 'Prismatic LFP 280 Ah', '方形 LFP 280 Ah', 'prism', 'Prismática LFP 280 Ah', 280.00, 5.2750, 0.00025, 2.5682, 0, '205×174×72 mm · 5,25–5,30 kg · ≤0,25 mΩ · 896 Wh'),
  (7, 'POUCH_NMC_40', 'Pouch NMC 40 Ah', 'Pouch NMC 40 Ah', '软包 NMC 40 Ah', 'pouch', 'Pouch NMC 40 Ah', 40.00, 0.6000, 0.00100, 0.2960, 1, '20–60 Ah 📐 · 230–260 Wh/kg 📐 · 0,5–1,5 mΩ (valores medios)'),
  (8, 'GEN_PB_AGM_60', 'Celda Pb AGM 2 V · 60 Ah (genérica)', 'Pb AGM 2 V · 60 Ah Cell (generic)', '铅酸 AGM 2 V · 60 Ah（通用）', 'prism', 'Celda Pb AGM 2 V · 60 Ah (genérica)', 60.00, 3.0000, 0.00083, 1.2600, 1, 'Rint 5 mΩ por batería de 12 V (V4) ÷ 6 celdas'),
  (9, 'GEN_PB_FLOODED_100', 'Celda Pb inundada 2 V · 100 Ah (genérica)', 'Flooded Pb 2 V · 100 Ah Cell (generic)', '富液铅酸 2 V · 100 Ah（通用）', 'prism', 'Celda Pb inundada 2 V · 100 Ah (genérica)', 100.00, 5.7000, 0.00060, 2.8600, 1, 'Genérica 📐 a partir de 30–40 Wh/kg'),
  (10, 'GEN_NIMH_10', 'Celda NiMH 1,2 V · 10 Ah (genérica)', 'NiMH 1.2 V · 10 Ah Cell (generic)', '镍氢 1.2 V · 10 Ah（通用）', 'cyl', 'Celda NiMH 1,2 V · 10 Ah (genérica)', 10.00, 0.1500, 0.00800, 0.0706, 1, 'Genérica 📐 a partir de 70–95 Wh/kg'),
  (11, 'GEN_NICD_5', 'Celda Ni-Cd 1,2 V · 5 Ah (genérica)', 'Ni-Cd 1.2 V · 5 Ah Cell (generic)', '镍镉 1.2 V · 5 Ah（通用）', 'cyl', 'Celda Ni-Cd 1,2 V · 5 Ah (genérica)', 5.00, 0.1200, 0.01000, 0.0600, 1, 'Genérica 📐 a partir de 40–60 Wh/kg'),
  (12, 'GEN_LTO_40', 'Prismática LTO 2,35 V · 40 Ah (genérica)', 'Prismatic LTO 2.35 V · 40 Ah (generic)', '方形 LTO 2.35 V · 40 Ah（通用）', 'prism', 'Prismática LTO 2,35 V · 40 Ah (genérica)', 40.00, 1.2500, 0.00060, 0.5750, 1, 'Genérica 📐 a partir de 60–90 Wh/kg');

INSERT INTO sim_cell_chemistry_map (cell_id, chemistry_id) VALUES
  (1, 7),
  (1, 5),
  (1, 6),
  (2, 7),
  (2, 5),
  (2, 6),
  (3, 7),
  (3, 5),
  (3, 6),
  (4, 7),
  (4, 5),
  (4, 6),
  (5, 5),
  (6, 5),
  (7, 7),
  (8, 2),
  (9, 1),
  (10, 4),
  (11, 3),
  (12, 8);

INSERT INTO sim_electrical_loads (id, load_code, voltage_domain, name_es, name_en, name_zh, power_min_w, power_max_w, power_nominal_w, current_typical_a, duty_cycle_min_pct, duty_cycle_max_pct, duty_cycle_default_pct, is_parasitic_24h, citation_anchor) VALUES
  (1, 'HV_AC_COMPRESSOR', 'hv_bus', 'Aire acondicionado eléctrico', 'Electric A/C Compressor', '电动空调压缩机', 3000.00, 6000.00, 3500.00, NULL, 40.00, 80.00, 50.00, 0, '[F30·s15] [Anexo D.7]'),
  (2, 'HV_PTC_HEATER', 'hv_bus', 'Calefacción PTC', 'PTC Cabin Heater', 'PTC 加热器', 3000.00, 6000.00, 4500.00, NULL, 30.00, 70.00, 50.00, 0, '[F30·s16] [Anexo D.7]'),
  (3, 'HV_HEAT_PUMP', 'hv_bus', 'Bomba de calor (COP 2.8-3.5)', 'Heat Pump System', '热泵系统', 1500.00, 3000.00, 2000.00, NULL, 30.00, 70.00, 45.00, 0, '[F30·s16] [Anexo D.7]'),
  (4, 'HV_DCDC_CONVERTER', 'hv_bus', 'Convertidor DC/DC (400 V -> 12 V)', 'DC/DC Converter', 'DC/DC 转换器', 1000.00, 3000.00, 1500.00, NULL, 20.00, 80.00, 40.00, 0, '[F30·s13] [Anexo D.7]'),
  (5, 'HV_COOLANT_PUMP', 'hv_bus', 'Bomba de refrigeración de batería', 'Battery Coolant Pump', '电池冷却水泵', 50.00, 200.00, 120.00, NULL, 20.00, 60.00, 40.00, 0, '[F44·s15] [Anexo D.7]'),
  (6, 'HV_EPS_STEERING', 'hv_bus', 'Dirección eléctrica (EPS)', 'Electric Power Steering', '电动助力转向 (EPS)', 50.00, 800.00, 120.00, NULL, 20.00, 40.00, 30.00, 0, '[F30·s16] [Anexo D.7]'),
  (7, 'LV_RADIO_AUDIO', 'lv_12v', 'Radio / sistema de sonido', 'Radio / Audio System', '车载音响系统', 15.00, 200.00, 25.00, 2.00, 30.00, 70.00, 50.00, 0, '[Anexo D.7]'),
  (8, 'LV_GPS_TELEMETRY', 'lv_12v', 'GPS / módulo de telemetría', 'GPS / Telemetry Unit', 'GPS与遥测模块', 2.00, 10.00, 6.00, 0.50, 100.00, 100.00, 100.00, 0, '[Anexo D.7]'),
  (9, 'LV_BLUETOOTH', 'lv_12v', 'Bluetooth / manos libres', 'Bluetooth Hands-Free', '蓝牙模块', 0.10, 1.00, 0.50, 0.04, 100.00, 100.00, 100.00, 0, '[Anexo D.7]'),
  (10, 'LV_HEAD_UNIT', 'lv_12v', 'Pantalla central / Head Unit', 'Infotainment Head Unit', '中控显示屏', 10.00, 30.00, 20.00, 1.60, 100.00, 100.00, 100.00, 0, '[Anexo D.7]'),
  (11, 'LV_HEADLIGHTS', 'lv_12v', 'Faros LED / halógenos', 'LED / Halogen Headlights', '前照灯 (LED/卤素)', 20.00, 110.00, 40.00, 3.30, 30.00, 60.00, 40.00, 0, '[Anexo D.7]'),
  (12, 'LV_WIPERS', 'lv_12v', 'Limpiaparabrisas', 'Windshield Wipers', '雨刮器', 100.00, 200.00, 140.00, 11.50, 5.00, 20.00, 10.00, 0, '[Anexo D.7]'),
  (13, 'LV_ADAS_CAMERAS', 'lv_12v', 'Cámaras y sensores ADAS', 'ADAS Cameras & Sensors', 'ADAS摄像头与传感器', 10.00, 30.00, 20.00, 1.60, 100.00, 100.00, 100.00, 0, '[Anexo D.7]'),
  (14, 'LV_ALARM_PARASITIC', 'lv_12v', 'Alarma e inmovilizador (carga parásita 24 h)', 'Alarm & Immobilizer (Parasitic)', '防盗报警器（寄生负载）', 0.30, 0.70, 0.60, 0.05, 100.00, 100.00, 100.00, 1, '[Anexo D.7] [V5]');

INSERT INTO sim_fault_definitions (id, fault_code, fault_level, name_es, name_en, name_zh, physical_effect_es, default_magnitude, bms_alarm_level, detection_delay_s, is_thermal_hazard, citation_anchor) VALUES
  (1, 'F_CELL_RINT', 'cell', 'Resistencia alta (R×10)', 'High Resistance (R×10)', '内阻偏高 (R×10)', 'R_celda × 5–20 → punto caliente y caída de tensión local', 10.0000, 2, 0, 0, '[Anexo D.8]'),
  (2, 'F_CELL_CAP', 'cell', 'Pérdida de capacidad (×0,8)', 'Capacity Fade (×0.8)', '容量衰减 (×0.8)', 'C_celda × 0,7–0,9 → desequilibrio progresivo', 0.8000, 2, 0, 0, '[Anexo D.8]'),
  (3, 'F_CELL_SELF', 'cell', 'Autodescarga alta (×20)', 'High Self-Discharge (×20)', '自放电偏高 (×20)', 'self_discharge × 20 → se vacía en días', 20.0000, 2, 0, 0, '[Anexo D.8]'),
  (4, 'F_CELL_SHORT', 'cell', 'Cortocircuito interno', 'Internal Short Circuit', '内部短路', 'Voc_celda = 0; vecinas sobrecargadas', NULL, 2, 0, 0, '[Anexo D.8]'),
  (5, 'F_CELL_OPEN', 'cell', 'Circuito abierto', 'Open Circuit', '断路', 'R_celda = ∞; el string pierde una celda', NULL, 2, 0, 0, '[Anexo D.8]'),
  (6, 'F_CELL_RUNAWAY', 'cell', 'Disparo térmico', 'Thermal Runaway Trigger', '热失控触发', 'Q_gen × 100 en esa celda + propagación con retardo', NULL, 3, 0, 1, '[Anexo D.8]'),
  (7, 'F_MOD_OPEN', 'module', 'Celda abierta en serie', 'Open Series Cell', '串联电芯断路', 'V_módulo − V_celda; el pack pierde ~3,2 V', NULL, 2, 1, 0, '[Anexo D.8]'),
  (8, 'F_MOD_SHORT', 'module', 'Celda en corto', 'Shorted Cell', '电芯短路', 'V_módulo − V_celda permanente; vecinas se sobrecargan', NULL, 2, 0, 0, '[Anexo D.8]'),
  (9, 'F_MOD_NTC', 'module', 'Sensor NTC ciego', 'Blind NTC Sensor', 'NTC 传感器失效', 'Lectura fija → se pierde la detección térmica', NULL, 2, 60, 1, '[Anexo D.8]'),
  (10, 'F_MOD_BUS', 'module', 'Conexión floja (+3 mΩ)', 'Loose Connection (+3 mΩ)', '连接松动 (+3 mΩ)', 'R_módulo + 1–5 mΩ → calor local y caída', 0.0030, 2, 0, 0, '[Anexo D.8]'),
  (11, 'F_PACK_CONTACTOR', 'pack', 'Contactor abierto', 'Open Contactor', '接触器断开', 'I = 0; el coche no arranca', NULL, 3, 0, 0, '[Anexo D.8]'),
  (12, 'F_PACK_FUSE', 'pack', 'Fusible abierto (tras un pico)', 'Blown Fuse (after peak)', '熔断器熔断（电流峰值后）', 'Igual, pero aparece tras un pico', NULL, 2, 0, 0, '[Anexo D.8]'),
  (13, 'F_PACK_COOLANT', 'pack', 'Fuga de refrigerante (UA×0,2)', 'Coolant Leak (UA×0.2)', '冷却液泄漏 (UA×0.2)', 'UA × 0,2 → subida de T', NULL, 2, 5, 1, '[Anexo D.8]'),
  (14, 'F_PACK_ISO', 'pack', 'Falla de aislamiento', 'Isolation Fault', '绝缘故障', 'Alarma de seguridad; corte por norma', NULL, 2, 0, 0, '[Anexo D.8]'),
  (15, 'F_PACK_MSD', 'pack', 'Interruptor de mantenimiento abierto', 'Open Service Disconnect', '维修开关断开', 'I = 0', NULL, 3, 0, 0, '[Anexo D.8]'),
  (16, 'F_SYS_CAN', 'system', 'Pérdida de CAN', 'CAN Bus Loss', 'CAN 通信中断', 'Sin datos al VCU → limp mode', NULL, 2, 0, 0, '[Anexo D.8]'),
  (17, 'F_SYS_DCDC', 'system', 'DC/DC caído', 'DC/DC Failure', 'DC/DC 失效', 'Se muere la red de 12 V → contactores se abren', NULL, 3, 0, 0, '[Anexo D.8]'),
  (18, 'F_SYS_SHUNT', 'system', 'Deriva del sensor de corriente', 'Current Sensor Drift', '电流传感器漂移', 'SOC mal calculado (error creciente)', NULL, 2, 0, 0, '[Anexo D.8]'),
  (19, 'F_SYS_DERATE', 'system', 'Firmware con límite (P×0,5)', 'Firmware Power Limit (P×0.5)', '固件限功率 (P×0.5)', 'P_max × 0,5', NULL, 1, 0, 0, '[Anexo D.8]');

INSERT INTO sim_validation_cases (id, case_code, title_es, verified_phenomenon_es, expected_summary_es, input_parameters_json, expected_kpis_json, tolerance_pct, citation_anchor) VALUES
  (1, 'V1', 'V1 · BEV urbano 40 kWh (Configuración base)', 'Dimensionamiento serie-paralelo, masa de pack y energía específica', '125S1P LFP 100 Ah -> 400 V, 100 Ah, 300 kg de pack, 133.3 Wh/kg y 80 kW a 2C', '{"chem":"LFP","cell":"PRISM_LFP_100","target_kwh":40,"target_v":400,"c_rate":2.0}', '{"ns":125,"np":1,"v_pack":400,"ah_pack":100,"mass_pack_kg":300,"wh_kg":133.33,"p_2c_kw":80}', 2.00, '[F42·§21.5] [Anexo D.9]'),
  (2, 'V2', 'V2 · Regímenes de descarga y calentamiento adiabático', 'Caída de tensión terminal y calentamiento Joule a 0.5C, 1C y 2C', '0.5C/1C/2C -> tensión terminal 394/388/376 V y salto térmico +9/+18/+36 K', '{"chem":"LFP","ns":125,"np":1,"c_rates":[0.5,1.0,2.0],"cooling":"none"}', '{"v_terminal":[394,388,376],"delta_t_k":[9,18,36]}', 2.00, '[F31·s22] [Anexo D.9]'),
  (3, 'V3', 'V3 · Impacto de cargas auxiliares en autonomía', 'Reducción de autonomía por compresor A/C y calefacción PTC', '400 km base -> 353 km con A/C (-12%) -> 305 km con calefacción PTC (-24%)', '{"usable_kwh":60,"base_wh_km":150,"v_mean_kmh":60,"ac_w":1200,"ptc_w":2850}', '{"range_base_km":400,"range_ac_km":353,"range_ptc_km":305}', 2.00, '[F30·s15] [Anexo D.9]'),
  (4, 'V4', 'V4 · Arranque en frío SLI 12 V (R_int vs Temperatura)', 'Incremento de resistencia interna a baja temperatura con descarga de 300 A', 'R_int sube 5 -> 7.5 -> 9.5 mΩ y tensión cae 10.5 -> 9.75 -> 9.15 V a -20 °C', '{"chem":"PB_AGM","v_nom":12,"current_a":300,"temps_c":[25,0,-20]}', '{"rint_mohm":[5.0,7.5,9.5],"v_term":[10.5,9.75,9.15]}', 2.00, '[F31·s24] [Anexo D.9]'),
  (5, 'V5', 'V5 · Autodescarga en reposo y corrección Arrhenius', 'Pérdida de SOC a 6 meses en LFP y vaciado de batería 12 V con carga parásita de 50 mA', 'LFP pierde 12% a 6 meses (25 °C) y 24% a 35 °C; plomo 60 Ah pierde 60% en 30 días con 50 mA', '{"lfp_months":6,"temps_c":[25,35],"pb_ah":60,"parasitic_ma":50,"days":30}', '{"lfp_loss_25c_pct":12,"lfp_loss_35c_pct":24,"pb_loss_30d_pct":60}', 2.00, '[F31·s26] [Anexo D.9]'),
  (6, 'V6', 'V6 · Celda defectuosa con resistencia interna R×10', 'Disipación térmica localizada invisible en el voltaje total del pack', '225 W en la celda con falla R×10 frente a 22.5 W en celdas sanas', '{"fault":"F_CELL_RINT","multiplier":10,"current_a":200}', '{"p_healthy_cell_w":22.5,"p_faulty_cell_w":225.0}', 2.00, '[F35·s29] [Anexo D.9]'),
  (7, 'V7', 'V7 · Frenada regenerativa urbana', 'Energía cinética recuperada en desaceleración de 3 segundos', '142 kJ (≈ 0.0394 kWh) recuperados en ≈ 3 s a régimen de 0.8C (48 kW)', '{"duration_s":3,"c_rate_regen":0.8,"power_kw":48}', '{"energy_kj":142,"energy_kwh":0.0394}', 2.00, '[F30·s31] [Anexo D.9]');

-- =============================================================================
-- 7. CATÁLOGOS E-PRIX: 4 PLATAFORMAS, 4 CIRCUITOS Y 16 PRESETS (Módulo 5)
-- =============================================================================
INSERT INTO eprix_platforms (id, platform_code, name_es, base_mass_kg, motor_peak_kw, motor_efficiency, max_rpm, wheel_radius_m, drag_cd, frontal_area_m2) VALUES
  (1, 'urbano', 'Urbano Compacto', 1250.00, 80.00, 0.920, 15000, 0.31, 0.300, 2.10),
  (2, 'sedan', 'Sedán Deportivo', 1650.00, 160.00, 0.930, 16000, 0.33, 0.240, 2.25),
  (3, 'camioneta', 'Camioneta SUV', 2150.00, 220.00, 0.910, 15000, 0.37, 0.330, 2.65),
  (4, 'utilitario', 'Utilitario de Reparto', 1850.00, 120.00, 0.900, 14000, 0.35, 0.360, 2.90);

INSERT INTO eprix_circuits (id, circuit_code, name_es, length_km, length_m, ambient_temp_c, svg_file_path, waypoints_count, default_laps) VALUES
  (1, 'monaco', 'E-Prix de Mónaco (Circuito Urbano)', 3.50, 3500.00, 24.00, 'web/eprix/assets/circuits/monaco.svg', 800, 4),
  (2, 'dubai', 'E-Prix de Dubái (Alta Temperatura)', 4.60, 4600.00, 38.00, 'web/eprix/assets/circuits/dubai.svg', 800, 4),
  (3, 'mexico', 'E-Prix Ciudad de México (Autódromo Hnos. Rodríguez)', 4.30, 4300.00, 22.00, 'web/eprix/assets/circuits/mexico.svg', 800, 4),
  (4, 'paul-ricard', 'E-Prix de Paul Ricard (Alta Velocidad)', 5.20, 5200.00, 26.00, 'web/eprix/assets/circuits/paul-ricard.svg', 800, 4);

INSERT INTO eprix_car_presets (id, preset_code, display_name, platform_id, chemistry_id, total_mass_kg, pack_mass_kg, v_nominal, series_ns, parallel_np, capacity_ah, energy_kwh, rint_mohm, c_continuous, c_pulse, cth_kj_k, h_w_k, pack_cost_usd, citation_anchors_json) VALUES
  (1, 'urbano-lfp', 'Urbano LFP', 1, 5, 1418.00, 93.30, 348.80, 109, 1, 32.11, 11.20, 60.00, 3.00, 6.00, 84.00, 15.73, 1064.00, '["[F31·s43]","[F31·s14]","[F31·s16]","[F31·s26]"]'),
  (2, 'urbano-ncm', 'Urbano NCM', 1, 7, 1381.00, 56.00, 351.50, 95, 1, 31.86, 11.20, 50.00, 4.00, 8.00, 50.40, 14.24, 1568.00, '["[F31·s43]","[F31·s44]","[F31·s16]","[F31·s24]"]'),
  (3, 'urbano-nimh', 'Urbano NiMH', 1, 4, 1494.00, 168.80, 350.40, 292, 1, 38.53, 13.50, 120.00, 5.00, 10.00, 151.88, 18.75, 1620.00, '["[F31·s40]","[F31·s20]"]'),
  (4, 'urbano-plomo', 'Urbano Plomo', 1, 2, 1645.00, 320.00, 350.00, 175, 1, 32.00, 11.20, 150.00, 2.00, 3.50, 288.00, 24.80, 672.00, '["[F31·s36]","[F31·s37]","[F31·s20]","[F31·s26]"]'),
  (5, 'sedan-lfp', 'Sedán LFP', 2, 5, 1855.00, 130.00, 348.80, 109, 1, 44.72, 15.60, 60.00, 3.00, 6.00, 117.00, 17.20, 1482.00, '["[F31·s43]","[F31·s14]","[F31·s16]","[F31·s26]"]'),
  (6, 'sedan-ncm', 'Sedán NCM', 2, 7, 1823.00, 97.50, 351.50, 95, 1, 55.48, 19.50, 50.00, 4.00, 8.00, 87.75, 15.90, 2730.00, '["[F31·s43]","[F31·s44]","[F31·s16]","[F31·s24]"]'),
  (7, 'sedan-nimh', 'Sedán NiMH', 2, 4, 1950.00, 225.00, 350.40, 292, 1, 51.37, 18.00, 120.00, 5.00, 10.00, 202.50, 21.00, 2160.00, '["[F31·s40]","[F31·s20]"]'),
  (8, 'sedan-plomo', 'Sedán Plomo', 2, 2, 2148.00, 422.90, 350.00, 175, 1, 42.29, 14.80, 150.00, 2.00, 3.50, 380.57, 28.91, 888.00, '["[F31·s36]","[F31·s37]","[F31·s20]","[F31·s26]"]'),
  (9, 'camioneta-lfp', 'Camioneta LFP', 3, 5, 2397.00, 171.70, 348.80, 109, 1, 59.06, 20.60, 60.00, 3.00, 6.00, 154.50, 18.87, 1957.00, '["[F31·s43]","[F31·s14]","[F31·s16]","[F31·s26]"]'),
  (10, 'camioneta-ncm', 'Camioneta NCM', 3, 7, 2343.00, 117.50, 351.50, 95, 1, 66.86, 23.50, 50.00, 4.00, 8.00, 105.75, 16.70, 3290.00, '["[F31·s43]","[F31·s44]","[F31·s16]","[F31·s24]"]'),
  (11, 'camioneta-nimh', 'Camioneta NiMH', 3, 4, 2550.00, 325.00, 350.40, 292, 1, 74.20, 26.00, 120.00, 5.00, 10.00, 292.50, 25.00, 3120.00, '["[F31·s40]","[F31·s20]"]'),
  (12, 'camioneta-plomo', 'Camioneta Plomo', 3, 2, 2768.00, 542.90, 350.00, 175, 1, 54.29, 19.00, 150.00, 2.00, 3.50, 488.57, 33.71, 1140.00, '["[F31·s36]","[F31·s37]","[F31·s20]","[F31·s26]"]'),
  (13, 'utilitario-lfp', 'Utilitario LFP', 4, 5, 2053.00, 128.30, 348.80, 109, 1, 44.15, 15.40, 60.00, 3.00, 6.00, 115.50, 17.13, 1463.00, '["[F31·s43]","[F31·s14]","[F31·s16]","[F31·s26]"]'),
  (14, 'utilitario-ncm', 'Utilitario NCM', 4, 7, 2000.00, 75.00, 351.50, 95, 1, 42.67, 15.00, 50.00, 4.00, 8.00, 67.50, 15.00, 2100.00, '["[F31·s43]","[F31·s44]","[F31·s16]","[F31·s24]"]'),
  (15, 'utilitario-nimh', 'Utilitario NiMH', 4, 4, 2153.00, 227.50, 350.40, 292, 1, 51.94, 18.20, 120.00, 5.00, 10.00, 204.75, 21.10, 2184.00, '["[F31·s40]","[F31·s20]"]'),
  (16, 'utilitario-plomo', 'Utilitario Plomo', 4, 2, 2368.00, 442.90, 350.00, 175, 1, 44.29, 15.50, 150.00, 2.00, 3.50, 398.57, 29.71, 930.00, '["[F31·s36]","[F31·s37]","[F31·s20]","[F31·s26]"]');

-- =============================================================================
-- 8. UNIVERSIDADES, CAMPUS, CARRERAS Y RETÍCULAS §10 (Módulo 2)
-- =============================================================================
INSERT INTO institutions (id, public_id, code, name, network_name, institution_type, country_code, tax_id_rfc, website_url, official_reference_doc) VALUES
  (1, '10000000-0000-4000-8000-000000000001', 'ITZ', 'Instituto Tecnológico de Zacatepec', 'Tecnológico Nacional de México (TecNM)', 'public_university', 'MX', 'TNM140723G7A', 'https://zacatepec.tecnm.mx', 'Oficio M00.3/1166/2026 [F5·p1]'),
  (2, '10000000-0000-4000-8000-000000000002', 'ITP', 'Instituto Tecnológico de Puebla', 'Tecnológico Nacional de México (TecNM)', 'public_university', 'MX', 'TNM140723P8B', 'https://puebla.tecnm.mx', 'Sede Oficial Seminario Electromovilidad [F5·p1]'),
  (3, '10000000-0000-4000-8000-000000000003', 'UTS', 'Universidad de Transporte de Shandong (Shandong Jiaotong University)', 'Ministerio de Transporte / Provincia de Shandong', 'public_university', 'CN', NULL, 'https://www.sdjtu.edu.cn', 'Institución Ponente Cooperación Técnica [F4·s01] [F5·p1]');

INSERT INTO campuses (id, institution_id, code, name, city, state_region, country_code, address_line) VALUES
  (1, 1, 'ITZ-ZAC', 'Campus Central Zacatepec', 'Zacatepec de Hidalgo', 'Morelos', 'MX', 'Calzada Tecnológico No. 27, Col. Centro, C.P. 62780'),
  (2, 2, 'ITP-PUE', 'Campus Maravillas Puebla (Sede Seminario)', 'Heroica Puebla de Zaragoza', 'Puebla', 'MX', 'Av. Tecnológico No. 420, Col. Maravillas, C.P. 72220'),
  (3, 3, 'UTS-JIN', 'Campus Changqing Jinan', 'Jinan', 'Shandong', 'CN', 'No. 5001 Haitang Road, Changqing District, Jinan');

INSERT INTO academic_programs (id, institution_id, plan_code, name, degree_level, specialty_code, specialty_name, total_subjects, specialty_credits, citation_anchor) VALUES
  (1, 1, 'IIND-2010-227', 'Ingeniería Industrial', 'bachelor_engineering', 'IINE-MA-2023-01', 'Manufactura Inteligente', 47, 31, '[F7·p118] [§10.1]'),
  (2, 1, 'ISIC-2010-224', 'Ingeniería en Sistemas Computacionales', 'bachelor_engineering', 'ISIE-DAM-2016-01', 'Desarrollo de Aplicaciones Móviles', 46, 25, '[F8·p01] [§10.1]'),
  (3, 1, 'IEME-2010-210', 'Ingeniería Electromecánica', 'bachelor_engineering', 'AUC/AUD-2022', 'Automatización Industrial', 46, 21, '[F13·p01] [§10.1]'),
  (4, 1, 'ISIC-2010-224', 'Ingeniería en Sistemas Computacionales (Propuesta NEV)', 'specialty_module', 'ISIE-SEM-2026-02', 'Sistemas Embebidos y Software para Electromovilidad', 46, 26, '[G13] [§10.5]'),
  (5, 2, 'IEME-2010-210', 'Ingeniería Electromecánica (Sede Puebla)', 'bachelor_engineering', 'NEV-TRANS-2026', 'Módulo Transversal de Electromovilidad NEV', 46, 26, '[F21·p14] [§10.4]');

INSERT INTO curricula_subjects (id, program_id, subject_code, name, semester_number, theory_hours, lab_hours, credits, is_nev_transversal, nev_capacity_covered, citation_anchor) VALUES
  (1, 5, 'NEV-801', 'Fundamentos del vehículo eléctrico', 8, 3, 2, 5, 1, 'Arquitectura BEV/HEV y cadena de energía', '[§10.4] [F30]'),
  (2, 5, 'NEV-802', 'Almacenamiento de energía y BMS', 8, 3, 2, 5, 1, 'Electroquímica, packs Ns/Np, BMS y gestión térmica', '[§10.4] [F31] [F36]'),
  (3, 5, 'NEV-903', 'Electrónica de potencia y tracción', 9, 3, 2, 5, 1, 'IGBT/SiC, inversores MCU, motores PMSM/IM y FOC', '[§10.4] [F2] [F46] [F50]'),
  (4, 5, 'NEV-904', 'Normativa, seguridad de alta tensión y calidad automotriz', 9, 2, 3, 5, 1, 'Seguridad AT, HVIL, PPE 1.5x, LOTO, NOM-194 e IATF 16949', '[§10.4] [F38] [F41] [F48]'),
  (5, 5, 'NEV-905', 'Laboratorio integrador NEV', 9, 0, 6, 6, 1, 'Prácticas integradoras en banco y simulador', '[§10.4] [F33] [F34]'),
  (6, 4, 'SEMF-2601', 'Fundamentos de sistemas embebidos automotrices', 8, 3, 2, 5, 1, 'Control embebido (BMS/VCU)', '[§10.5] [G13]'),
  (7, 4, 'SEMF-2602', 'Redes, diagnóstico y ciberseguridad vehicular', 8, 3, 2, 5, 1, 'CAN/LIN, OBD/UDS y ciberseguridad ISO 21434', '[§10.5] [G13]'),
  (8, 4, 'SEMF-2603', 'Control y gestión del vehículo eléctrico', 9, 3, 2, 5, 1, 'Algoritmos SOC/SOH, derating y reparto de freno VCU', '[§10.5] [G13]'),
  (9, 4, 'SEMF-2604', 'Percepción, interfaces y conducción autónoma', 9, 3, 2, 5, 1, 'HMI, telemetría y sensores ADAS', '[§10.5] [G13]'),
  (10, 4, 'SEMN-2605', 'Proyecto integrador de vehículo eléctrico conectado', 9, 0, 6, 6, 1, 'Prototipo a escala o banco con telemetría en vivo', '[§10.5] [G13]');

INSERT INTO academic_terms (id, institution_id, term_code, name, start_date, end_date, is_current) VALUES
  (1, 1, '2026-2', 'Semestre Agosto - Diciembre 2026 (ITZ)', '2026-08-17', '2026-12-18', 1),
  (2, 2, 'SEM-ITP-2026', 'Seminario Internacional de Electromovilidad TecNM-UTS (Puebla)', '2026-11-18', '2026-12-17', 1),
  (3, 1, '2027-1', 'Semestre Enero - Junio 2027 (ITZ)', '2027-01-25', '2027-06-18', 0);

-- =============================================================================
-- 9. ÁREAS TEMÁTICAS DIDAKTIKOS, CURSOS, VERSIONES Y 10 MÓDULOS (Módulo 3)
-- =============================================================================
INSERT INTO subject_areas (id, slug, name_es, name_en, name_zh, icon_emoji, accent_color_hex, display_order) VALUES
  (1, 'electromovilidad', 'Electromovilidad y Vehículos de Nueva Energía', 'Electromobility & New Energy Vehicles', '新能源汽车与电动交通', '⚡', '#02C8A7', 1),
  (2, 'robotica', 'Robótica Educativa y Móvil', 'Educational & Mobile Robotics', '教育与移动机器人', '🤖', '#F53240', 2),
  (3, 'arduino', 'Arduino y Sistemas Embebidos', 'Arduino & Embedded Systems', 'Arduino与嵌入式系统', '📟', '#7CDBD5', 3),
  (4, 'diseno', 'Diseño CAD y Modelado 3D', 'CAD Design & 3D Modeling', 'CAD设计与3D建模', '📐', '#F9BE02', 4),
  (5, 'electronica', 'Electrónica y Potencia', 'Electronics & Power Systems', '电子与电力电子技术', '🔌', '#914499', 5),
  (6, 'programacion', 'Programación y Algoritmos', 'Programming & Algorithms', '编程与算法', '💻', '#2563EB', 6);

INSERT INTO courses (id, public_id, subject_area_id, curricula_subject_id, code, slug, title_es, title_en, title_zh, difficulty_rank_code, estimated_hours, created_by_user_id, is_featured) VALUES
  (1, '20000000-0000-4000-8000-000000000001', 1, 1, 'NEV-2026-CORE', 'electromovilidad-vehiculos-nueva-energia', 'Seminario Integral de Electromovilidad y Vehículos de Nueva Energía (NEV)', 'Comprehensive Seminar on Electromobility & New Energy Vehicles', '新能源汽车综合培训课程', 'intermedio', 40, 1, 1),
  (2, '20000000-0000-4000-8000-000000000002', 2, NULL, 'DDK-ROB-101', 'robotica-movil-diferencial', 'Robótica Móvil y Tracción Diferencial Didaktikos', 'Mobile Robotics & Differential Drive', '移动机器人与差速驱动', 'principiante', 24, 1, 1),
  (3, '20000000-0000-4000-8000-000000000003', 3, 6, 'DDK-ARD-201', 'arduino-bus-can-automotriz', 'Arduino Aplicado a Instrumentación y Bus CAN Automotriz', 'Arduino for Automotive Instrumentation & CAN Bus', 'Arduino汽车仪表与CAN总线', 'intermedio', 30, 1, 0),
  (4, '20000000-0000-4000-8000-000000000004', 4, NULL, 'DDK-CAD-301', 'diseno-bancos-solidworks', 'Diseño 3D de Bancos de Tren Motriz y Chasis Tubular', '3D CAD Design of Powertrain Benches & Chassis', '动力总成实验台3D设计', 'avanzado', 32, 1, 0),
  (5, '20000000-0000-4000-8000-000000000005', 5, 3, 'DDK-ELE-202', 'electronica-potencia-igbt-sic', 'Electrónica de Potencia: Del Diodo al Inversor SiC de 800 V', 'Power Electronics: From Diode to 800V SiC Inverter', '电力电子：从二极管到800V碳化硅逆变器', 'avanzado', 35, 1, 1),
  (6, '20000000-0000-4000-8000-000000000006', 6, 8, 'DDK-PRG-205', 'simulacion-determinista-js', 'Programación de Simuladores Físicos Deterministas (Mulberry32 & RK/Euler)', 'Deterministic Physics Simulation Programming', '确定性物理仿真编程', 'experto', 36, 1, 0);

INSERT INTO course_versions (id, course_id, version_number, version_label, editorial_status, parent_version_id, author_user_id, reviewer_user_id, summary_es, summary_en, summary_zh, changelog_summary, citation_anchors_json, published_at) VALUES
  (1, 1, 1, '1.0.0', 'archived', NULL, 1, 1, 'Versión inicial del seminario con presentaciones originales F1-F3 y simulador BEV/HEV básico.', 'Initial seminar version with F1-F3 decks and basic BEV/HEV simulator.', '研讨会初始版本（F1-F3与基础仿真器）。', 'Lanzamiento inicial del 19 de noviembre de 2026 con materiales base.', '["[F1·s04]","[F2·s10]","[F3·s02]"]', '2026-11-19 12:00:00.000'),
  (2, 1, 2, '2.0.0', 'archived', 1, 1, 1, 'Segunda versión aumentada con versiones didácticas 4b (F30), 9b (F31), 12-14b (F36), 5-8b (F41), Battery Design Lab y E-Prix.', 'Expanded v2.0 with didactic decks 4b, 9b, 12-14b, 5-8b, Battery Lab and E-Prix.', '扩展版2.0：加入教学课件、电池实验室与E-Prix竞赛。', 'Se incorporan el modelo electrotérmico de 6 estados (Anexo D), los 7 casos V1-V7, la carrera E-Prix 4x4x4 y el wiki de 12 artículos.', '["[F30·s01]","[F31·s01]","[F36·s01]","[F41·s01]","[F42·§21]"]', '2026-11-26 18:00:00.000'),
  (3, 1, 3, '2.3.0', 'published', 2, 1, 1, 'Versión consolidada v2.3 corregida y aumentada: añade motores y refrigeración (8b/8c, F43/F49), enfriamiento y mantenimiento Diario/A/B (15-16b, F44), desmontaje seguro <36 V (17-18b, F45) y banco de evaluación de 60 conceptos.', 'Consolidated v2.3: adds traction motor cooling & matching (8b/8c), battery maintenance (15-16b), pack disassembly SOP (17-18b) and 60-concept evaluation bank.', '2.3完整修订版：新增驱动电机匹配与冷却、电池三级维护、拆装安全红线及60概念题库。', 'Aumentada con fuentes F43-F50, corrección de confianza en PMSM/FOC con F49, aclaración de aislamiento >20 MΩ y umbral estricto <36 V en taller.', '["[F43·s07]","[F44·s23]","[F45·s07]","[F46·s01]","[F47·s01]","[F48·s01]","[F49·s20]","[F50·s01]"]', '2026-11-30 18:05:00.000'),
  (4, 2, 1, '1.0.0', 'published', NULL, 1, 1, 'Curso base de cinemática diferencial, sensores ultrasónicos y control PWM para robots móviles Didaktikos.', 'Base course on differential kinematics and PWM control.', '差速移动机器人基础课程。', 'Versión inicial publicada.', '["[F30·s11]"]', '2026-11-20 10:00:00.000'),
  (5, 3, 1, '1.0.0', 'published', NULL, 1, 1, 'Implementación de tramas CAN 2.0B, lectura de sensores NTC/shunt y telemetría de tablero con microcontroladores.', 'CAN 2.0B framing, NTC/shunt reading and dashboard telemetry.', 'CAN总线与传感器采集课程。', 'Versión inicial publicada.', '["[F35·s19]","[F35·s22]"]', '2026-11-21 10:00:00.000'),
  (6, 4, 1, '1.0.0', 'published', NULL, 1, 1, 'Modelado paramétrico de las 42 piezas del banco didáctico de tren motriz y chasis FSAE.', 'Parametric modeling of the 42 powertrain bench parts.', '动力总成实验台42个零件建模。', 'Versión inicial basada en F34.', '["[F34]"]', '2026-11-22 10:00:00.000'),
  (7, 5, 1, '1.0.0', 'published', NULL, 1, 1, 'Curso especializado en conmutación IGBT vs SiC MOSFET, puente trifásico y plataformas de 400 V y 800 V.', 'Specialized course on IGBT vs SiC MOSFET and 400V/800V platforms.', 'IGBT与SiC逆变器专项课程。', 'Versión inicial basada en F2, F30 y F38.', '["[F2·s19]","[F30·s11]","[F38·s03]"]', '2026-11-23 10:00:00.000'),
  (8, 6, 1, '1.0.0', 'published', NULL, 1, 1, 'Arquitectura de motores de simulación con paso fijo dt=1/120s, PRNG Mulberry32 y auditoría de conservación de energía.', 'Simulation engine architecture with fixed dt=1/120s and energy ledger.', '确定性物理引擎与能量账本审计。', 'Versión inicial basada en §21.4 y Anexo D.', '["[F42·§21]"]', '2026-11-25 10:00:00.000');

UPDATE courses SET published_version_id = 3 WHERE id = 1;
UPDATE courses SET published_version_id = 4 WHERE id = 2;
UPDATE courses SET published_version_id = 5 WHERE id = 3;
UPDATE courses SET published_version_id = 6 WHERE id = 4;
UPDATE courses SET published_version_id = 7 WHERE id = 5;
UPDATE courses SET published_version_id = 8 WHERE id = 6;

INSERT INTO course_modules (id, course_version_id, module_number, module_code, title_es, title_en, title_zh, description_es, primary_citation_source_id, estimated_minutes) VALUES
  (1, 3, 1, 'NEV-M01', 'Módulo 01 · Conceptos, taxonomía e historia industrial del NEV', 'Module 01 · NEV Concepts, Taxonomy & Industrial History', '模块 01 · 新能源汽车概念与产业历史', 'Las cinco rutas tecnológicas (BEV, HEV, PHEV, EREV, FCEV), los tres eléctricos y los factores de adopción.', 1, 240),
  (2, 3, 2, 'NEV-M02', 'Módulo 02 · Fundamentos de electricidad, semiconductores y taller', 'Module 02 · Electricity, Semiconductors & Workshop Fundamentals', '模块 02 · 电工电子基础与车间仪表', 'Diodo, BJT, MOSFET, IGBT, SiC, conversiones de energía, megóhmetro y seguridad básica.', 2, 240),
  (3, 3, 3, 'NEV-M03', 'Módulo 03 · Modelos comerciales, marcas y escalera de precios', 'Module 03 · Commercial Models, Brands & Price Ladder', '模块 03 · 主流车型、品牌与价格阶梯', 'Portafolios de Tesla, BYD, Toyota, BMW, Wuling y Geely; conversión de unidades 万 (wàn) y precio de entrada.', 3, 180),
  (4, 3, 4, 'NEV-M04', 'Módulo 04 · Arquitectura del vehículo completo y cadena de energía (4b)', 'Module 04 · Full Vehicle Architecture & Energy Chain (4b)', '模块 04 · 整车结构与能量链 (4b)', 'Los seis bloques del BEV, VCU/MCU/BMS/PDU/OBC/DC-DC, cálculo de autonomía (232 km) y frenado regenerativo.', 30, 300),
  (5, 3, 5, 'NEV-M05', 'Módulo 05 · Batería de potencia: magnitudes, químicas y empaquetado (9b)', 'Module 05 · Traction Battery: Quantities, Chemistries & Packaging (9b)', '模块 05 · 动力电池：参数、化学体系与成组 (9b)', 'Reacción de intercalación, Ah vs kWh, C-rate intensivo, LFP vs NCM vs Plomo vs NiMH, serie/paralelo y tecnología Blade.', 31, 360),
  (6, 3, 6, 'NEV-M06', 'Módulo 06 · Sistema de Gestión de Batería (BMS) y los tres relojes (12-14b)', 'Module 06 · Battery Management System (BMS) & Three Clocks (12-14b)', '模块 06 · 电池管理系统 (BMS) 与三重时钟 (12-14b)', 'Medición de tensión, corriente (shunt/Hall) y temperatura (NTC), estimación de SOC (Ah+OCV+Kalman) y protección.', 36, 300),
  (7, 3, 7, 'NEV-M07', 'Módulo 07 · Sistema de alta tensión, protecciones y operación segura (5-8b)', 'Module 07 · High-Voltage System, Protections & Safe Operation (5-8b)', '模块 07 · 高压系统、安全防护与操作规范 (5-8b)', 'Plataformas 400 V y 800 V, HVIL, monitoreo de aislamiento (100 Ω/V), PPE con margen 1.5×, corte AT y SOP de desmontaje <36 V.', 41, 240),
  (8, 3, 8, 'NEV-M08', 'Módulo 08 · Balanceo de celdas, regla N=S y diagnóstico de inconsistencia', 'Module 08 · Cell Balancing, N=S Rule & Inconsistency Diagnosis', '模块 08 · 电芯均衡、N=S法则与一致性诊断', 'Regla N=S de resistencias de balanceo (Wuling 26S1P y Audi e-tron 108 R), ecualización pasiva vs activa y fallas AFE.', 40, 210),
  (9, 3, 9, 'NEV-M09', 'Módulo 09 · Vehículos eléctricos de baja velocidad (LSEV) y regulación VEMEPE', 'Module 09 · Low-Speed Electric Vehicles (LSEV) & Regulation', '模块 09 · 低速电动车 (LSEV) 与法规空白', 'Casos chinos de micromovilidad urbana, comparación con regulación CDMX/LGMSV/NOM-194 y hueco regulatorio 350-400 kg.', 39, 180),
  (10, 3, 10, 'NEV-M10', 'Módulo 10 · Mercado en México, política pública, motores y formación curricular', 'Module 10 · Mexican Market, Public Policy, Traction Motors & Curriculum', '模块 10 · 墨西哥市场、驱动电机匹配与课程体系', 'Puerta del híbrido en México, asimetría regulatoria, coincidencia (matching) y refrigeración del motor (norma 2025) y módulo NEV de 26 créditos.', 42, 240);

INSERT INTO lessons (id, module_id, lesson_order, lesson_code, slug) VALUES
  (1, 4, 1, 'NEV-M04-L01', 'arquitectura-vehiculo-cadena-energia-4b'),
  (2, 5, 1, 'NEV-M05-L01', 'bateria-potencia-magnitudes-quimicas-9b'),
  (3, 6, 1, 'NEV-M06-L01', 'sistema-gestion-bateria-bms-12-14b'),
  (4, 7, 1, 'NEV-M07-L01', 'alta-tension-operacion-segura-5-8b'),
  (5, 7, 2, 'NEV-M07-L02', 'desmontaje-montaje-pack-seguridad-17-18b'),
  (6, 5, 2, 'NEV-M05-L02', 'enfriamiento-inspeccion-mantenimiento-15-16b'),
  (7, 10, 1, 'NEV-M10-L01', 'motor-traccion-control-refrigeracion-8b-8c');

INSERT INTO lesson_versions (id, lesson_id, version_label, editorial_status, author_user_id, reviewer_user_id, title_es, content_markdown_es, deck_pattern_meta_json, citation_anchor, confidence_level, changelog_note, published_at) VALUES
  (1, 1, '2.1.0', 'published', 1, 1, '4b · Estructura y funcionamiento de VNE (50 láminas)', 'Rediseño didáctico en 4 bloques desde F37 (76 láminas): arquitectura BEV, cadena de energía, ejercicio resuelto de autonomía (232 km) y familia de híbridos.', '{"slides_original":76,"slides_final":50,"blocks":4,"notes":"50/50","images":31}', '[F30·s01] [F37·s01]', 'A', 'Reducción de repetición y adición de ejercicio de autonomía.', '2026-11-24 12:00:00.000'),
  (2, 2, '2.1.0', 'published', 1, 1, '9b · Batería de potencia: conceptos y principio (69 láminas)', 'Rediseño didáctico en 7 bloques desde F32 (100 láminas): reacción de intercalación, Ah vs kWh, C-rate, pack 95S2P (208 km), químicas LFP/NCM/NiMH/Plomo y Blade.', '{"slides_original":100,"slides_final":69,"blocks":7,"notes":"69/69","images":19}', '[F31·s01] [F32·s01]', 'A', 'Jerarquización en 7 bloques con 8 trampas de examen.', '2026-11-24 15:00:00.000'),
  (3, 3, '2.1.0', 'published', 1, 1, '12-14b · Sistema de gestión de batería BMS (59 láminas)', 'Rediseño didáctico expandido en 4 bloques desde F35 (45 láminas): la metáfora del médico, los tres relojes (ms/s/h), métodos de medición V/I/T, caso Prius y taller de SOC.', '{"slides_original":45,"slides_final":59,"blocks":4,"notes":"59/59","images":11}', '[F36·s01] [F35·s01]', 'A', 'Expansión didáctica con taller de ecualización (1 Wh) y Coulomb counting.', '2026-11-25 16:00:00.000'),
  (4, 4, '2.1.0', 'published', 1, 1, '5-8b · Balanceo de celdas y sistema de alta tensión (56 láminas)', 'Rediseño unificado de F38 (33 láminas) y F40 (2 láminas): regla N=S, plataformas 400V/800V, HVIL, aislamiento 100 Ω/V, PPE 1.5×, checklist tipo 19 y tabla normativa tipo 20.', '{"slides_original":35,"slides_final":56,"blocks":4,"notes":"56/56","images":24}', '[F41·s01] [F38·s01] [F40·s01]', 'A', 'Unificación de balanceo y alta tensión con checklist imprimible.', '2026-11-28 18:00:00.000'),
  (5, 5, '2.1.0', 'published', 1, 1, '17-18b · Desmontaje y montaje del paquete de batería y seguridad (48 láminas)', 'SOP de taller en 4 bloques desde F45: 5 reglas de hierro, preparación <36 V, 6 pasos de desmontaje, 6 de montaje en diagonal, 4 verificaciones ON y 7 líneas rojas.', '{"slides_original":30,"slides_final":48,"blocks":4,"notes":"48/48","min_font_pt":8.0,"qa_errors":0}', '[F48·s01] [F45·s01]', 'A', 'Generado bajo estándar v2.1 con 0 corridas <7.5 pt.', '2026-11-30 14:00:00.000'),
  (6, 6, '2.1.0', 'published', 1, 1, '15-16b · Enfriamiento, inspección y mantenimiento de la batería (48 láminas)', 'Rediseño en 4 bloques desde F44: 4 modos de enfriamiento (natural, aire, líquido, directo), casos Volt/Tesla/Toyota, 6 dispositivos térmicos y mantenimiento Diario/Nivel A (>20 MΩ)/Nivel B.', '{"slides_original":25,"slides_final":48,"blocks":4,"notes":"48/48","min_font_pt":7.8,"qa_errors":0}', '[F47·s01] [F44·s01]', 'A', 'Incluye aclaración de errata de amoníaco y escalado de voltaje 90-126 V.', '2026-11-30 15:00:00.000'),
  (7, 7, '2.3.0', 'published', 1, 1, '8b + 8c · Tecnología de motor de tracción, control y refrigeración (46 + 35 láminas)', 'Cobertura integral de F43 y F49: historia del motor, IP67, comparativa CC/IM/PMSM/SRM, integración 3/4/6/7 en 1, matching de potencia/par, circuito líquido MCU->motor y norma térmica 1 mar 2025.', '{"slides_8b":46,"slides_8c":35,"blocks":5,"min_font_pt":8.0,"qa_errors":0}', '[F46·s01] [F50·s01] [F43·s07] [F49·s20]', 'A', 'Fusión de refrigeración (F43) con teoría completa y matching (F49).', '2026-11-30 17:00:00.000');

UPDATE lessons SET published_lesson_version_id = id WHERE id BETWEEN 1 AND 7;

INSERT INTO learning_resources (id, lesson_version_id, simulator_id, resource_type, title_es, file_or_route_path, citation_anchor, slide_count, display_order) VALUES
  (1, 1, 2, 'didactic_deck_pptx', 'Presentación 4b · Estructura y funcionamiento de VNE', 'Diapositivas didácticas/4b. Estructura y funcionamiento de VNE - version didactica.pptx', '[F30]', 50, 1),
  (2, 1, 7, 'simulator_deep_link', 'Práctica en Laboratorio de Autonomía (Caso 232 km)', 'web/index.html?view=autonomy', '[F30·s25]', NULL, 2),
  (3, 2, 6, 'didactic_deck_pptx', 'Presentación 9b · Batería de potencia', 'Diapositivas didácticas/9b. Bateria de potencia - conceptos y principio (version didactica).pptx', '[F31]', 69, 1),
  (4, 2, 6, 'simulator_deep_link', 'Práctica en Battery Design Lab (Casos V1-V7)', 'web/index.html?view=batteryLab', '[Anexo D.9]', NULL, 2),
  (5, 3, 6, 'didactic_deck_pptx', 'Presentación 12-14b · Sistema de gestión de batería (BMS)', 'Diapositivas didácticas/12-14b. Sistema de gestion de bateria (BMS) - version didactica.pptx', '[F36]', 59, 1),
  (6, 4, 1, 'didactic_deck_pptx', 'Presentación 5-8b · Balanceo de celdas y sistema de alta tensión', 'Diapositivas didácticas/5-8b. Balanceo de celdas y sistema de alta tension (version didactica).pptx', '[F41]', 56, 1),
  (7, 5, 1, 'didactic_deck_pptx', 'Presentación 17-18b · Desmontaje y montaje del paquete de batería', 'Diapositivas didácticas/17-18b. Desmontaje y montaje del paquete de bateria y seguridad (version didactica).pptx', '[F48]', 48, 1),
  (8, 6, 6, 'didactic_deck_pptx', 'Presentación 15-16b · Enfriamiento, inspección y mantenimiento de la batería', 'Diapositivas didácticas/15-16b. Enfriamiento, inspeccion y mantenimiento de la bateria (version didactica).pptx', '[F47]', 48, 1),
  (9, 7, 8, 'didactic_deck_pptx', 'Presentación 8b + 8c · Tecnología de motor de tracción y control', 'Diapositivas didácticas/8c. Tecnologia de motor de traccion y control de VNE (version didactica).pptx', '[F46] [F50]', 81, 1);

-- =============================================================================
-- 10. LOS 12 ARTÍCULOS REALES DE LA WIKI CON CITAS VERIFICABLES [F#·s##] (Módulo 3)
-- =============================================================================
INSERT INTO wiki_articles (id, article_code, article_number, slug, icon_emoji, title_i18n_key, desc_i18n_key, related_simulator_id, demo_route_url, published_version_id, is_public) VALUES
  (1, 'f01', '01', '01-conceptos-contexto', '⚡', 'land_m01_title', 'land_m01_desc', NULL, '../hub.html', NULL, 1),
  (2, 'f02', '02', '02-fundamentos-electricidad', '🔌', 'land_m02_title', 'land_m02_desc', 1, '../web/index.html?view=simulator&module=bevWiring', NULL, 1),
  (3, 'f03', '03', '03-modelos-nev', '🚗', 'land_m03_title', 'land_m03_desc', 8, '../web/index.html?view=eprix', NULL, 1),
  (4, 'f04', '04', '04-vehiculo-completo', '🧩', 'land_m04_title', 'land_m04_desc', 2, '../web/index.html?view=simulator&module=bevPrinciples', NULL, 1),
  (5, 'f05', '05', '05-bateria-potencia', '🔋', 'land_m05_title', 'land_m05_desc', 6, '../web/index.html?view=batteryLab', NULL, 1),
  (6, 'f06', '06', '06-bms', '🧠', 'land_m06_title', 'land_m06_desc', 6, '../web/index.html?view=batteryLab', NULL, 1),
  (7, 'f07', '07', '07-alta-tension', '⚠️', 'land_m07_title', 'land_m07_desc', 1, '../web/index.html?view=simulator&module=bevWiring', NULL, 1),
  (8, 'f08', '08', '08-balanceo-celdas', '⚖️', 'land_m08_title', 'land_m08_desc', 6, '../web/index.html?view=batteryLab', NULL, 1),
  (9, 'f09', '09', '09-baja-velocidad', '🛺', 'land_m09_title', 'land_m09_desc', 7, '../web/index.html?view=autonomy', NULL, 1),
  (10, 'f10', '10', '10-mercado-politica-formacion', '🏛️', 'land_m10_title', 'land_m10_desc', 8, '../web/index.html?view=eprix', NULL, 1),
  (11, 'f11', '11', '11-glosario', '🔤', 'wiki_a11_title', 'wiki_a11_desc', NULL, NULL, NULL, 1),
  (12, 'f12', '12', '12-cifras-clave', '📊', 'wiki_a12_title', 'wiki_a12_desc', NULL, NULL, NULL, 1);

INSERT INTO wiki_article_versions (id, wiki_article_id, version_label, editorial_status, lang_code, title, didactic_summary, markdown_body, citations_json, predominant_confidence, author_user_id, reviewer_user_id, changelog_note, published_at) VALUES
  (1, 1, '1.0.0', 'published', 'es', '1 · Conceptos y contexto NEV', 'Un vehículo de nueva energía (NEV) no es un auto de combustión con otro motor: cambia la fuente de energía, la arquitectura de propulsión y la forma de dar servicio. Este artículo ordena las cinco rutas NEV por la infraestructura que exigen y las sitúa en el mercado chino y mexicano.', '# 1 · Conceptos y contexto NEV

> **Resumen didáctico.** Un vehículo de nueva energía (NEV) no es un auto de combustión con otro motor: cambia la fuente de energía, la arquitectura de propulsión y la forma de dar servicio. Este artículo ordena las cinco rutas NEV por la infraestructura que exigen y las sitúa en el mercado chino y mexicano.

## Conceptos clave

- **NEV.** Vehículo que emplea combustibles no convencionales como fuente de energía e integra control avanzado de potencia y tracción [F1·s04].
- **BEV.** Solo batería y motor eléctrico, sin motor de combustión; cero emisiones de escape [F1·s07].
- **HEV.** Combina motor de combustión y motor eléctrico; recupera energía, pero no admite carga externa [F1·s08].
- **PHEV.** Híbrido con carga externa que alterna modo eléctrico puro e híbrido [F1·s09].
- **EREV.** El motor de combustión solo genera electricidad; el motor eléctrico impulsa siempre las ruedas [F1·s10].
- **FCEV.** Usa hidrógeno y una pila de combustible; el residuo es agua [F1·s11].
- **Tres Eléctricos.** Batería, motor de tracción y control electrónico: definen autonomía, potencia y gestión [F1·s17].
- **Penetración.** Proporción de NEV en las ventas de vehículos nuevos; en China llegó a 35,7 % en 2023 [F1·s36].

## Desarrollo

### Un programa de cooperación, no un curso suelto

El oficio M00.3/1166/2026, firmado en Ciudad de México el 12 de noviembre de 2026 por la Secretaría de Extensión y Vinculación del TecNM, convoca al ITZ a designar docentes para el Seminario de Formación Profesional para México con enfoque en Electromovilidad [F5·p1]. Lo imparte la Universidad de Transporte de Shandong, con sede en el Instituto Tecnológico de Puebla, del 18 de noviembre al 17 de diciembre de 2026 [F5·p1]. El propósito declarado es la transferencia de conocimiento y el fortalecimiento de capacidades del TecNM [F5·p1].

Por eso es formación de formadores. La pregunta de estudio no es «qué aprendí», sino «qué puedo replicar y con quién»: quien replica necesita dominar el concepto, la ruta tecnológica y la fuente de cada cifra.

### Un NEV no es un coche con otro motor

La diferencia no está en el motor, sino en el recorrido de la energía. El vehículo de combustión quema gasolina o diésel, con motor de combustión interna y transmisión mecánica compleja; el NEV parte de propulsión eléctrica o de pila de hidrógeno, con motor de alta eficiencia y control electrónico inteligente [F1·s15]. Cambian los componentes —batería, motor y control electrónico frente a motor, transmisión y circuito de combustible— y cambia la recarga: carga rápida, intercambio de batería o estación de hidrógeno en lugar de gasolinera [F1·s15].

La batería determina autonomía, seguridad y costo de fabricación; el motor fija el límite superior de potencia; el control electrónico gestiona energía, par, estado de la batería, protección de alta tensión, recuperación de frenado y gestión térmica [F1·s17] [F1·s20]. La plataforma de 800 V aumenta considerablemente la velocidad de carga y es la base física de la carga rápida [F1·s21]. Un NEV se diagnostica por sistemas, no por pieza aislada.

### Cinco rutas ordenadas por dependencia de infraestructura

| Ruta | Fuente de energía | ¿Carga externa? | Quién impulsa las ruedas | Fuente |
| --- | --- | --- | --- | --- |
| BEV | Batería | Sí, red eléctrica | Motor eléctrico | [F1·s07] |
| HEV | Gasolina y electricidad | No | Ambos motores | [F1·s08] |
| PHEV | Red y gasolina | Sí | Ambos, según el modo | [F1·s09] |
| EREV | Red y gasolina | Sí | Motor eléctrico | [F1·s10] |
| FCEV | Hidrógeno | No; repostaje de H₂ | Motor eléctrico | [F1·s11] |

Las rutas no forman un ranking de calidad, sino una escala de dependencia de infraestructura. El HEV no requiere carga externa y conserva los hábitos de repostaje, sin ansiedad por la autonomía [F1·s08]. El PHEV usa combustible en trayectos largos, de modo que resuelve esa ansiedad [F1·s09]. El BEV depende de la distribución de infraestructura de carga y su tiempo de carga es relativamente largo [F1·s14]. El FCEV reposta en minutos, pero las instalaciones de hidrógeno y sus costos son grandes obstáculos [F1·s11] [F1·s14].

El mercado confirma ese orden. China superó 9,5 millones de unidades en 2023, con 35,7 % de penetración y más de 80 % de consumo privado [F1·s36]. México vendió cerca de 147 000 electrificados en 2025, el 9,4 % de los vehículos nuevos: 112 400 HEV, 13 700 PHEV y 21 000 BEV, así que el híbrido convencional sigue siendo la opción principal [F1·s39]. La política local evita subsidios grandes: la Estrategia Nacional de Movilidad Eléctrica (2023) fija electrificar los ligeros hacia 2050, y el T-MEC condiciona el arancel cero al valor agregado regional [F1·s40].

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Producción y ventas NEV en China (2023) | 9,5 millones+ | [F1·s36] |
| Penetración de mercado en China (2023) | 35,7 % | [F1·s36] |
| Consumo privado en China | 80 %+ | [F1·s36] |
| Ventas electrificadas en México (2025) | ≈147 000 unidades | [F1·s39] |
| Participación en ventas nuevas de México (2025) | 9,4 % | [F1·s39] |
| HEV, PHEV y BEV vendidos en México (2025) | 112 400 / 13 700 / 21 000 unidades | [F1·s39] |

## Errores frecuentes

- **Usar «NEV» como sinónimo de «eléctrico a batería».** El NEV abarca cinco rutas principales y el BEV es solo una de ellas [F1·s05].
- **Suponer que todo NEV se enchufa.** El HEV no admite carga externa [F1·s08]; el FCEV se reposta con hidrógeno [F1·s11].
- **Asignar la tracción al motor de combustión en un EREV.** Ese motor solo carga la batería; las ruedas las mueve el motor eléctrico [F1·s10].
- **Tomar los 9,5 millones como cifra mundial.** Corresponden a la producción y ventas de China en 2023 [F1·s36].

## Demo relacionada

En el Hub de demos, el estudiante abre el recorrido general del simulador y recorre las tarjetas de módulo: para cada una identifica qué ruta tecnológica aparece (BEV, HEV, PHEV, EREV o FCEV) y qué infraestructura de recarga exige. Después abre el E-Prix y compara cómo cambia la energía disponible entre dos químicas distintas. El cierre es una ficha de media página que clasifica cinco vehículos por ruta y por dependencia de infraestructura; el simulador no sustituye la lectura de las fuentes.
', '["[F1·s04]","[F1·s07]","[F1·s08]","[F1·s09]","[F1·s10]","[F1·s11]","[F1·s17]","[F1·s36]","[F5·p1]","[F1·s15]","[F1·s20]","[F1·s21]","[F1·s14]","[F1·s39]","[F1·s40]","[F1·s05]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (2, 2, '1.0.0', 'published', 'es', '2 · Fundamentos de electricidad y electrónica', 'Este tema explica qué hace cada semiconductor del vehículo, cómo se transforma la corriente entre CA y CC y con qué se protege y se mide una instalación de alta tensión. Sin estas bases no se lee un diagrama ni se justifica una intervención.', '# 2 · Fundamentos de electricidad y electrónica

> **Resumen didáctico.** Este tema explica qué hace cada semiconductor del vehículo, cómo se transforma la corriente entre CA y CC y con qué se protege y se mide una instalación de alta tensión. Sin estas bases no se lee un diagrama ni se justifica una intervención.

## Conceptos clave

- **Diodo.** Unión P-N que conduce en un solo sentido, del ánodo al cátodo. Cae 0,7 V en silicio y 0,2 V en germanio. [F2·s04] [F2·n10]
- **LED.** Diodo que emite luz con unos 5 mA; se opera entre 3 y 20 mA y siempre lleva resistencia limitadora. [F2·s11]
- **Transistor bipolar (BJT).** Una corriente pequeña de base gobierna una mayor; amplifica y conmuta. [F2·s15]
- **MOSFET.** Interruptor mandado por tensión, con puerta aislada por una capa de SiO2; conmuta miles de veces por segundo. [F2·s17] [F2·s18]
- **IGBT.** Unión de transistor de cristal y MOSFET. En un eléctrico a batería es el componente más caro después del pack. [F2·s19]
- **Rectificación e inversión.** La primera pasa CA a CC; la segunda, CC a CA. [F2·s21]
- **Troceado.** Conversión CC→CC; el circuito se denomina troceador. [F2·s21]
- **Fusible.** Protección contra cortocircuitos más simple y eficaz; su hilo se funde ante una sobrecarga grave. [F2·s24]
- **Contactor (relé de alta tensión).** Relé que abre o cierra por mando eléctrico; se rotula K, KA o KH —la H indica AT— y su cable de control llega del BMS. [F2·s22] [F2·s23]
- **Megóhmetro.** Medidor de aislamiento con terminales L, E y G; tras medir se descarga el equipo 2 a 3 min. [F2·s25] [F2·s29]

## Desarrollo

### Del diodo al IGBT: qué conmuta y a qué costo

Todo empieza en la unión P-N. El diodo conduce del ánodo al cátodo y bloquea al revés; esa asimetría sostiene la rectificación. Para probarlo con el multímetro se usan R×100 o R×1K, nunca R×10K, cuya tensión daña el componente [F2·s10]. El LED ilumina desde 5 mA y se quema por encima de 20 mA, de ahí la resistencia limitadora: con 5 V y un LED rojo de 1,8 V, la resistencia absorbe 3,2 V y 300 Ω dejan pasar unos 10 mA, valor adecuado [F2·s13].

El BJT resuelve otra función: una corriente pequeña de base controla una grande de colector, y sirve para amplificar o conmutar [F2·s15]. El MOSFET añade control por tensión y velocidad; su puerta queda aislada del canal por una capa de SiO2, sin contacto eléctrico con fuente ni drenador [F2·s18]. El IGBT combina ambas tecnologías y gana en tensión, a cambio de velocidad.

| Criterio | MOSFET | IGBT | Fuente |
| --- | --- | --- | --- |
| Frecuencia de conmutación | superior a 100 kHz | inferior a 25 kHz | [F2·s20] |
| Tensión de entrada | inferior a 250 V | superior a 400 V | [F2·s20] |
| Potencia de salida | en casos de menor potencia | en casos de mayor potencia | [F2·s20] |

La tabla se lee como regla de selección: por debajo de 250 V y con conmutación rápida, MOSFET; por encima de 400 V y con corriente grande, IGBT [F2·s20]. El costo acompaña: los módulos se fabrican para 1200 V o 1700 V y de 300 A a 1200 A [F2·n19].

### Las cuatro conversiones de la energía

Nombrar la conversión permite leer el diagrama sin adivinar. Si el bloque recibe CA y entrega CC es un rectificador; si recibe CC y entrega CA, un inversor. La conversión de frecuencia trabaja CA contra CA y el troceado, CC contra CC [F2·s21].

| Conversión | Nombre | Circuito | Fuente |
| --- | --- | --- | --- |
| CA → CC | Rectificación | Rectificador | [F2·s21] |
| CC → CA | Inversión | Inversor | [F2·s21] |
| CA → CA | Conversión de frecuencia | Convertidor de frecuencia | [F2·s21] |
| CC → CC | Troceado (*chopper*) | Troceador | [F2·s21] |

La tabla fija el vocabulario y ordena el diagnóstico: los fallos de carga y de tracción se buscan en etapas distintas porque la conversión también lo es.

### Proteger, medir y no tocar

El fusible protege el mazo antes que nada. Su lámina es de una aleación de bajo punto de fusión y alta resistividad, como plomo-estaño, o de un conductor de sección muy pequeña, como cobre o plata; no debe fundirse en servicio normal y debe fundirse de inmediato ante un cortocircuito [F2·s24]. El relé cambia el estado del circuito cuando la excitación alcanza el valor fijado [F2·s22]; el contactor es su versión de alta tensión y la H final lo delata [F2·s23].

El megóhmetro se calibra antes de usarlo: con la manivela a 120 r/min y los terminales al aire la aguja marca infinito, y al cortocircuitar L y E marca cero [F2·s26] [F2·s27]. Se usa con el equipo desconectado, con cable unifilar separado, y no se toca nada antes de que deje de girar o de completar la descarga [F2·s29].

La regla de oro cabe en una frase: **naranja = alta tensión**, y nada se toca energizado. El orden es cortar, esperar la descarga de los condensadores, verificar ausencia de tensión y solo entonces intervenir [F30·s08] [F30·s33]. Antes de abrir un mazo, el técnico deja el MSD fuera y el contactor abierto, y trata el naranja como vivo hasta que el multímetro demuestre lo contrario.

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Caída del diodo de silicio | 0,7 V | [F2·n10] |
| Caída del diodo de germanio | 0,2 V | [F2·n10] |
| Corriente de trabajo del LED | 3 a 20 mA | [F2·s11] |
| Caída del LED rojo o amarillo | alrededor de 2 V | [F2·s12] |
| Frecuencia de conmutación del MOSFET | superior a 100 kHz | [F2·s20] |
| Tensión de entrada del IGBT | superior a 400 V | [F2·s20] |
| Módulos IGBT de potencia | 1200 V o 1700 V; 300 A a 1200 A | [F2·n19] |
| Tensión nominal del megóhmetro | 500 V, 1000 V, 2500 V | [F2·s25] |
| Velocidad de la manivela en la calibración | 120 r/min | [F2·s26] |
| Descarga del equipo tras medir aislamiento | 2 a 3 min | [F2·s29] |
| Sección admitida por el conector rápido | 0,08 a 4 mm² | [F2·s32] |
| Tiempo de conexión del conector rápido | 2 s | [F2·s32] |

## Errores frecuentes

- **Medir un diodo en R×10K.** Esa escala daña el tubo; hay que quedarse en R×100 o R×1K. [F2·s10]
- **Encender un LED sin resistencia.** La corriente se dispara y el diodo se quema. [F2·s11]
- **Elegir MOSFET para 400 V.** Por encima de esa tensión corresponde el IGBT. [F2·s20]
- **Medir aislamiento con el equipo energizado.** Se mide con equipo y línea desconectados. [F2·s29]
- **Tocar los terminales al terminar.** El equipo conserva carga y hay que esperar la descarga. [F2·s29]
- **Confundir un relé común con uno de AT.** La H de la designación KH señala alta tensión. [F2·s23]

## Demo relacionada

En el simulador de cableado físico BEV, el estudiante sigue el mazo naranja del pack al inversor y localiza el fusible y el contactor que protegen la línea. Después identifica la designación impresa en cada relé y comprueba con el multímetro, en escala de diodo, el sentido de conducción de un diodo del mazo. La prueba final es de seguridad: abre el MSD, intenta energizar y confirma que el contactor no cierra. Solo entonces pasa a medir aislamiento con el megóhmetro.
', '["[F2·s04]","[F2·n10]","[F2·s11]","[F2·s15]","[F2·s17]","[F2·s18]","[F2·s19]","[F2·s21]","[F2·s24]","[F2·s22]","[F2·s23]","[F2·s25]","[F2·s29]","[F2·s10]","[F2·s13]","[F2·s20]","[F2·n19]","[F2·s26]","[F2·s27]","[F30·s08]","[F30·s33]","[F2·s12]","[F2·s32]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (3, 3, '1.0.0', 'published', 'es', '3 · Modelos NEV', 'Este tema ordena el mercado de vehículos de nueva energía por segmento, precio de entrada y química, con Tesla, BYD, Geely, el Seagull, el MINIEV y el Xingyuan como casos. Importa porque define qué vehículo llegará al taller, con qué batería y con qué expectativas de servicio. El mercado se explica por precio de entrada, escala y política, no por superioridad técnica aislada.', '# 3 · Modelos NEV

> **Resumen didáctico.** Este tema ordena el mercado de vehículos de nueva energía por segmento, precio de entrada y química, con Tesla, BYD, Geely, el Seagull, el MINIEV y el Xingyuan como casos. Importa porque define qué vehículo llegará al taller, con qué batería y con qué expectativas de servicio. El mercado se explica por precio de entrada, escala y política, no por superioridad técnica aislada.

## Conceptos clave

- **NEV.** Etiqueta comercial que agrupa eléctricos puros e híbridos enchufables [F3·s14] [F3·s15].
- **BEV.** Funciona solo con batería; Tesla fabrica exclusivamente este tipo [F3·s02].
- **PHEV.** Híbrido enchufable; el BMW 530e declara unos 110 km eléctricos [F3·s15].
- **EREV.** Eléctrico de autonomía extendida; el L8 y el M9 rondan los 200 km eléctricos y los 1,000 km totales [F30·s43].
- **Autonomía CLTC.** Ciclo con el que las fichas chinas declaran alcance; el bZ3X reporta 430, 520 y 610 km [F3·s11].
- **Precio de entrada.** Versión más barata de la gama; el Seagull parte de 69,800 CNY en su variante de 305 km [F3·s06].
- **Escala.** Volumen que sostiene el costo; BYD superó los 4.6 millones de NEV en 2025 [F3·s05].
- **Penetración NEV.** Proporción de NEV sobre el total vendido; Geely cerró 2025 en 56 % [F3·s20].
- **Ciclo de renovación.** Tiempo entre rediseños completos, ya de 3–5 años [F3·s23].

## Desarrollo

### La escalera del precio de entrada

El mercado chino se ordena como una escalera. El Wuling Hongguang MINIEV abrió el escalón urbano con tres versiones de 28,800, 32,800 y 38,800 CNY, y hoy ronda los 50,000 CNY [F3·s17]. El Geely Xingyuan 2026 arranca en 65,800 CNY [F3·s21]. El BYD Seagull 2025 se ofrece en 69,800, 75,800 y 85,800 CNY según su autonomía [F3·s06]. Cada peldaño sube el precio de entrada, y con él la autonomía y el equipamiento que el comprador exige [F3·s06] [F3·s17] [F3·s21].

| Modelo | Tipo de vehículo | Precio de entrada | Dato de escala | Fuente |
| --- | --- | --- | --- | --- |
| Wuling Hongguang MINIEV | Urbano eléctrico de cuatro plazas | 28,800 CNY | 554,000 unidades en 2022; 1.11 millones acumuladas | [F3·s17] |
| Geely Xingyuan 2026 | NEV de entrada | 65,800 CNY | Geely: 1,687,767 NEV en 2025 | [F3·s21] [F3·s20] |
| BYD Seagull 2025 | BEV urbano | 69,800 CNY | BYD: más de 4.6 millones de NEV en 2025 | [F3·s06] [F3·s05] |
| Tesla Model Y | BEV | 260,000 CNY (referencia 2025) | Tesla: cerca de 1.655 millones en 2025 | [F3·s03] [F3·s02] |

En el extremo alto, Tesla mantiene el Model 3 entre 230,000 y 340,000 CNY en 2026 y el Model X en torno a 880,000 CNY [F3·s03]. La lectura útil es que el rango de precio dentro de una marca es amplio: identificar la versión importa tanto como la marca.

### Química, uso y autonomía

Las tres químicas conviven en el mismo mercado. Tesla fabrica exclusivamente eléctricos puros [F3·s02]; BMW combina híbridos enchufables como el 530e con una familia BEV del i3 al i7 [F3·s15] [F3·s16]; Li Auto y AITO apuestan por el EREV [F30·s43]. Toyota muestra la transición híbrida con el Prius desde 1997, cuyas dos últimas generaciones ya son enchufables [F3·s07], y ordena su oferta eléctrica por segmento y precio [F3·s14].

El MINIEV demuestra que el segmento manda sobre la ficha técnica: su versión 2022 declara motor de 20 y 30 kW, carga de 6.5 h, autonomía de 120–170 km y 100 km/h de velocidad máxima [F3·s17]. No compite por prestaciones, sino por costo de entrada y un uso urbano delimitado.

### Escala y política: el precio como resultado

China produjo y vendió 9.5 millones de unidades en 2023, con 35.7 % de penetración, más de 80 % de compra privada y ocho años como primer productor [F1·s36]. El subsidio a la compra terminó a fines de 2022 y la exención del impuesto de compra sigue vigente hasta fines de 2027 [F1·s37]. Esa combinación de escala y política sostiene el precio: en el primer semestre de 2026 se lanzaron más de 600 modelos, con ciclos de desarrollo de 18–24 meses [F3·s23].

Geely ilustra la rampa: pasó de 82,200 NEV en 2021 a 1,687,767 en 2025, con 56 % de penetración [F3·s20]. La lectura del corpus es que el salto se apoya en modelos de entrada como el Xingyuan, no en una tecnología superior [F3·s20] [F3·s21]. En México el patrón cambia: 147,000 electrificados en 2025 y 9.4 % de penetración, con 76.5 % de HEV [F1·s39]. El país se electrifica por la puerta del híbrido.

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Tesla, ventas mundiales de BEV en 2025 | cerca de 1.655 millones de unidades | [F3·s02] |
| BYD, ventas de NEV en 2025 | más de 4.6 millones de unidades | [F3·s05] |
| Wuling Hongguang MINIEV, ventas acumuladas | 1.11 millones de unidades | [F3·s17] |
| Geely, ventas de NEV en 2021 | 82,200 unidades | [F3·s20] |
| China, penetración de NEV en 2023 | 35.7 % | [F1·s36] |
| México, ventas electrificadas en 2025 | 147,000 unidades (9.4 %) | [F1·s39] |
| China, modelos nuevos en el primer semestre de 2026 | más de 600 | [F3·s23] |

## Errores frecuentes

- **Confundir precio de lista con precio de entrada.** El MINIEV se lanzó desde 28,800 CNY y su precio subió a cerca de 50,000 CNY [F3·s17]; la versión de entrada no describe toda la gama.
- **Suponer que un modelo de entrada es un modelo básico.** El Xingyuan 2026 anuncia que su versión de entrada ya viene bien equipada [F3·s21].
- **Atribuir la adopción china a una superioridad técnica.** La penetración de 35.7 % convivió con un subsidio a la compra vigente hasta 2022 y con una exención fiscal hasta 2027 [F1·s36] [F1·s37].
- **Leer la electrificación mexicana como un fenómeno BEV.** El 76.5 % de las ventas electrificadas de 2025 fueron HEV [F1·s39].
- **Comparar autonomías sin revisar el ciclo declarado.** El bZ3X reporta 430, 520 y 610 km en ciclo CLTC [F3·s11].

## Demo relacionada

En E-Prix Didaktikos el estudiante debe recorrer las cuatro plataformas y las cuatro químicas, y en cada combinación registrar el segmento del modelo, su precio de entrada y su autonomía declarada. Después reconstruye la escalera MINIEV–Xingyuan–Seagull frente a la oferta de mayor precio y explica en una ficha qué dato sostiene cada decisión de compra. El objetivo es comprobar si puede defender una elección por uso y costo, y no por prestaciones aisladas.
', '["[F3·s14]","[F3·s15]","[F3·s02]","[F30·s43]","[F3·s11]","[F3·s06]","[F3·s05]","[F3·s20]","[F3·s23]","[F3·s17]","[F3·s21]","[F3·s03]","[F3·s16]","[F3·s07]","[F1·s36]","[F1·s37]","[F1·s39]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (4, 4, '1.0.0', 'published', 'es', '4 · Arquitectura y funcionamiento del vehículo completo', 'Un vehículo eléctrico no es un auto de combustión con otro motor: es otra arquitectura, con una cadena de energía que va de la red a las ruedas y regresa al frenar. Entender esa cadena, sus bloques y sus tres tipos de conexión permite leer cualquier diagrama antes de tocar un conector.', '# 4 · Arquitectura y funcionamiento del vehículo completo

> **Resumen didáctico.** Un vehículo eléctrico no es un auto de combustión con otro motor: es otra arquitectura, con una cadena de energía que va de la red a las ruedas y regresa al frenar. Entender esa cadena, sus bloques y sus tres tipos de conexión permite leer cualquier diagrama antes de tocar un conector.

## Conceptos clave

- **Cadena de energía.** Recorrido único: red, OBC, batería, PDU, MCU, motor, reductor y ruedas, con retorno al frenar [F30·s17].
- **PDU.** Reparte la alta tensión, protege con fusibles y relés, detecta fugas y precarga el condensador del MCU [F30·s26].
- **MCU.** Tres capas —control, accionamiento y potencia— con puente trifásico de seis IGBT o SiC MOSFET [F30·s11].
- **BMS.** Mide celda por celda, calcula el SOC, equilibra, protege e informa [F30·s12].
- **OBC.** Convierte la CA de la red en CC; potencia típica de 7 a 11 kW [F30·s13].
- **DC/DC.** Baja los 400 V del paquete a 12 V para tablero, luces y relés; de 1 a 3 kW [F30·s13].
- **VCU.** Decide par, velocidad y reparto de freno; la MCU ejecuta [F30·s14].
- **Frenada regenerativa.** El motor pasa a generador; siempre convive con el freno hidráulico [F30·s31].

## Desarrollo

### Seis bloques y tres tipos de conexión

Cada bloque se conserva o se sustituye según su función ([F30·s07]). El chasis es la base; sobre ella se montan tracción, energía, control y auxiliares.

| # | Bloque | Componentes | Función | Fuente |
| --- | --- | --- | --- | --- |
| 0 | Chasis y carrocería | Base estructural | Se conserva del auto tradicional | [F30·s07] |
| 1 | Motor de tracción | Motor, MCU, reductor, ruedas | Convierte electricidad en movimiento y viceversa | [F30·s07] |
| 2 | Fuente de energía | Batería, BMS, OBC, DC/DC | Almacena y acondiciona la energía | [F30·s07] |
| 3 | Controlador | VCU | Decide y reparte | [F30·s07] |
| 4 | Auxiliares | Dirección, A/C, freno, tablero, luces | Hace usable el vehículo | [F30·s07] |

Entre bloques solo hay tres conexiones: **mecánica** (movimiento), **eléctrica** (corriente) y **de comunicación** (datos por CAN) [F30·s07]; si un elemento no encaja en ninguna, el diagrama está mal. Tampoco es el mismo coche con otro motor: desaparecen depósito, escape, embrague y motor de arranque; aparecen celdas, OBC, PDU y BMS [F30·s06]. Sin vacío, el freno necesita bomba propia; sin calor gratuito, la calefacción usa PTC de 3 a 6 kW o bomba de calor de COP 2 a 3 [F30·s15] [F30·s16].

### La cadena de energía

En carga, la red entrega 230 V de CA al OBC, que los vuelve CC; la PDU reparte; la MCU convierte a CA trifásica; el motor entrega par y el reductor lo lleva a las ruedas. Una rama de la PDU alimenta el DC/DC, que sostiene la red de 12 V [F30·s17]. Al acelerar se encadenan cinco pasos en 10 a 50 ms: pedal, VCU que consulta al BMS, MCU que conmuta, motor y reductor [F30·s18]. La marcha atrás invierte el orden de fases en la MCU [F30·s18]. El motor es reversible, con eficiencia de 90 a 95 % frente a 30 a 35 % del de combustión [F30·s10]; entrega par desde 0 rpm y gira hasta unos 15 000 rpm, así que basta una sola velocidad [F30·s20].

### Autonomía y frenada: dos cálculos del mismo sistema

La autonomía se declara por ciclo, no por velocidad constante. NEDC sobreestima; WLTC es el más realista y CLTC favorece al eléctrico [F30·s23]. Se oponen cuatro fuerzas: rodadura, aerodinámica, pendiente e inercia. La aerodinámica crece con el cuadrado de la velocidad: a 120 km/h cuesta unas cuatro veces más que a 60 km/h [F30·s24]. Con 1 700 kg, 4 m², CD de 0,35, rodadura de 0,015, rendimientos de 0,92 y 0,90, paquete de 50 kWh, descarga de 0,95 y 80 % utilizable, resultan 488,2 N, 31,5 kWh y 232 km [F30·s25]. Las eficiencias se multiplican en cascada; nunca se suman [F30·s25].

Al frenar, el motor genera y devuelve energía por el mismo camino. La frenada es un **sistema doble**, regenerativo más hidráulico, coordinado por la VCU. Regenerar no basta: a muy baja velocidad no hay par, una batería llena o fría no acepta carga y una emergencia exige más par del que hay [F30·s31]. Sin vacío hacen falta además bomba de vacío, depósito y servofreno [F30·s31].

| SOC del paquete | Recuperación disponible |
| --- | --- |
| Mayor a 0,80 | Cancelada: la batería no absorbe más |
| 0,70 a 0,80 | Limitada por corriente de carga del BMS |
| Menor a 0,70 | Libre |
| Temperatura alta | Detenida por protección |

([F30·s32])

En un sedán urbano, de 2 947 kJ de frenada 1 287 kJ —el 44 %— se pierden en pastillas; rodadura 1 130 kJ y aerodinámica 530 kJ [F30·s29]. Recuperar aporta 10 a 30 % más autonomía en ciudad y 15 % menos consumo [F30·s19].

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Autonomía del ejercicio resuelto | 232 km | [F30·s25] |
| Energía útil del paquete | 31,5 kWh | [F30·s25] |
| Eficiencia del motor de tracción | 90 a 95 % | [F30·s10] |
| Potencia típica del OBC | 7 a 11 kW | [F30·s13] |
| Pérdida en pastillas al frenar | 1 287 kJ de 2 947 kJ (44 %) | [F30·s29] |

## Errores frecuentes

- **«El motor eléctrico necesita caja de cambios.»** No: par desde 0 rpm y una relación fija bastan [F30·s20] [F30·s48].
- **«La alta tensión va directo de la batería al motor.»** No: en medio está la PDU [F30·s26] [F30·s48].
- **«Con 400 V no hace falta batería de 12 V.»** No: sin 12 V nadie cierra los relés [F30·s48].
- **«El regenerativo detiene el coche solo.»** No: a baja velocidad no hay par [F30·s31] [F30·s48].
- **«El OBC es el cargador rápido.»** No: un cargador de 120 kW es una máquina externa que entrega CC y se salta el OBC [F30·s13].

## Demo relacionada

En el simulador de cableado BEV, el estudiante reconstruye la cadena de alta tensión —OBC, batería, PDU, MCU, motor y reductor— y añade la rama de 12 V con su DC/DC, etiquetando cada enlace como mecánico, eléctrico o de comunicación. Después, en el diagrama de principios, traza los tres caminos sobre el mismo esquema: carga desde la red, propulsión hacia las ruedas y recuperación de regreso al paquete. La prueba: ninguna conexión sin tipo y un retorno regenerativo que reutiliza los componentes de la propulsión.
', '["[F30·s17]","[F30·s26]","[F30·s11]","[F30·s12]","[F30·s13]","[F30·s14]","[F30·s31]","[F30·s07]","[F30·s06]","[F30·s15]","[F30·s16]","[F30·s18]","[F30·s10]","[F30·s20]","[F30·s23]","[F30·s24]","[F30·s25]","[F30·s32]","[F30·s29]","[F30·s19]","[F30·s48]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (5, 5, '1.0.0', 'published', 'es', '5 · Batería de potencia', 'Una batería no almacena electricidad: sostiene una reacción química reversible [F31·s04]. De ahí que la energía dependa de la química, la potencia del área de electrodo y el desgaste ocurra aunque la batería no se use; confundir esos planos produce packs mal dimensionados.', '# 5 · Batería de potencia

> **Resumen didáctico.** Una batería no almacena electricidad: sostiene una reacción química reversible [F31·s04]. De ahí que la energía dependa de la química, la potencia del área de electrodo y el desgaste ocurra aunque la batería no se use; confundir esos planos produce packs mal dimensionados.

## Conceptos clave

- **Celda.** Unidad mínima electroquímica con electrodos, separador, electrolito y carcasa; en litio ronda los 3,7 V nominales [F31·s29].
- **Capacidad (Ah).** Carga disponible: corriente por tiempo [F31·s15].
- **Energía (kWh).** Capacidad multiplicada por el voltaje nominal; es otra magnitud, no un sinónimo [F31·s15].
- **C-rate.** Corriente entre capacidad nominal; su unidad es 1/hora y equivale a «baterías completas por hora» [F31·s19].
- **C-rate intensivo.** No cambia al agrupar celdas: el régimen del pack es el de su celda [F31·s22].
- **Fuga térmica.** Celda que genera calor más rápido de lo que lo disipa [F31·s27].
- **Propagación térmica.** Contagio de esa fuga a las celdas vecinas [F31·s27].
- **Vida de ciclo.** Ciclos admisibles, cifra que solo significa algo junto con la profundidad de descarga [F31·s26].

## Desarrollo

### Capacidad no es energía, y el C-rate ordena el resto

Cien amperios-hora a 355 V son 35,5 kWh; los mismos 100 Ah a 12 V son 1,2 kWh [F31·s15]. La capacidad no dice cuánta energía hay: dice cuánta carga circula. La energía específica traduce eso a peso: 60 kWh a 150 Wh/kg pesan unos 400 kg, y a 40 Wh/kg, como en plomo, unos 1 500 kg [F31·s16]. El compromiso de Ragone añade que energía y potencia se pelean; la salida práctica es combinar batería de alta energía con supercondensador de alta potencia [F31·s17].

El C-rate convierte corriente en régimen comparable: `I = C-rate × Cn`, `t = 1 ÷ C-rate` [F31·s19].

| C-rate | Tiempo teórico | Fuente |
| --- | --- | --- |
| 0,5C | 2 h | [F31·s19] |
| 1C | 1 h | [F31·s19] |
| 2C | 30 min | [F31·s19] |
| 6C | 10 min | [F31·s19] |

Subir el régimen cobra cuatro facturas: el calor por amperio-hora crece con el C-rate, la tensión cae según `Vt = Voc − I·Rint`, la capacidad útil baja por efecto Peukert —fuerte en plomo, con exponente de 1,2 a 1,4, y casi nulo en litio, de 1,0 a 1,05— y el ion que no llega a su hueco a tiempo forma dendritas [F31·s20]. En la corrida de ejemplo, al doble de C-rate hay doble corriente, doble caída de tensión, cuatro veces más calor instantáneo y doble calentamiento; nunca es «solo la mitad de tiempo» [F31·s24].

### De la celda al pack: el 95S2P del ejercicio 9b

La serie sube tensión sin tocar la capacidad; el paralelo sube capacidad y corriente admisible en la misma proporción, así que el C-rate no se mueve [F31·s22]. Por eso se arma primero el paralelo y después la serie: el BMS vigila cada rama y una celda abierta no corta el pack completo [F31·s33].

| Nivel | Qué añade | Fuente |
| --- | --- | --- |
| Celda | La química | [F31·s29] |
| Módulo | Tensión y manipulación | [F31·s29] |
| Pack | Seguridad y enfriamiento | [F31·s29] |
| Sistema | Gestión y comunicación con el vehículo | [F31·s29] |

El ejercicio pide 350 V y 50 Ah con celdas de 3,7 V y 25 Ah. La serie se redondea siempre hacia arriba: 350 entre 3,7 da 94,6, es decir 95 celdas; el paralelo da 2. El resultado es 95S2P, 190 celdas, 351,5 V y 50 Ah [F31·s34].

### Cuatro químicas, cuatro personalidades

Los cuatro cátodos de litio se distinguen por estructura, tensión y capacidad real: LFP de olivino, 3,2 V y 165 mAh/g; LMO de espinela, de 3 a 4 V y 90 a 120 mAh/g; LCO en capas, 3,7 V y 140 mAh/g; NCM/NCA en capas, 3,7 V y más de 250 mAh/g [F31·s43] [F31·s44]. La personalidad va con la estructura: el LFP es muy seguro, barato y longevo, aunque con poca energía por kilo; el LMO se degrada; el LCO tiene electroquímica excelente pero es caro y poco seguro, y el NCM/NCA ofrece la máxima energía y potencia a cambio de menos seguridad y dependencia del cobalto [F31·s43] [F31·s44]. La carrera del níquel, de 3:3:3 a 8:1:1, gana energía y pierde estabilidad térmica, con más exigencia para el BMS [F31·s43].

La seguridad se juega en la propagación: se dispara por sobrecarga, cortocircuito interno, colisión o calor externo, y se contiene con BMS, separadores, barreras térmicas y química estable [F31·s27]. Doce ensayos en cuatro categorías —abuso eléctrico, entorno térmico, esfuerzo mecánico y adaptación ambiental— definen si el pack es aceptable [F31·s11]. El envejecimiento del litio depende más de la temperatura que del número de usos, de ahí la gestión térmica obligatoria [F31·s49].

Al final manda la tarea: turismo urbano pide LFP, berlina de largo alcance NCM/NCA, híbrido NiMH o litio pequeño, autobús LFP, camión de largo recorrido pila de combustible y arranque plomo-ácido [F31·s65]. La pregunta que ordena todo es si se necesita energía, potencia o vida [F31·s65].

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Energía de 100 Ah a 355 V | 35,5 kWh | [F31·s15] |
| Energía de 100 Ah a 12 V | 1,2 kWh | [F31·s15] |
| Peso de 60 kWh a 150 Wh/kg | unos 400 kg | [F31·s16] |
| Celdas del pack 95S2P | 190 | [F31·s34] |
| Tensión del pack 95S2P | 351,5 V | [F31·s34] |
| Celdas 18650 de un Model S de 85 kWh | 7 104 | [F31·s31] |
| Autodescarga del NiMH | 20 %/mes | [F31·s40] |

## Errores frecuentes

- **Confundir Ah con kWh.** La misma capacidad da 35,5 kWh a 355 V y 1,2 kWh a 12 V [F31·s15].
- **Creer que el paralelo baja el C-rate.** Es intensivo: capacidad y corriente admisible crecen juntas y el régimen no cambia [F31·s22].
- **Citar la vida de ciclo sin DOD.** 400 ciclos al 100 % puede ser la misma batería que 1 000 al 50 % [F31·s26].
- **Redondear la serie hacia abajo.** 94,6 se convierte en 95; con 94 no se alcanza la tensión pedida [F31·s34].
- **Elegir por ficha y no por tarea.** La tecnología se decide por el uso, no por el número más alto del catálogo [F31·s65].

## Demo relacionada

En el Battery Design Lab se recorre el camino completo. Primero se cargan capacidad, tensión nominal, resistencia interna y C-rate máximo, y se calculan Ns y Np para una consigna dada: deben salir 95 en serie y 2 en paralelo, con el pack en 351,5 V y 50 Ah [F31·s34]. Después se ejecuta el modelo electrotérmico, que actualiza SOC, temperatura y tensión terminal paso a paso con las pérdidas `I²·Rint` y el enfriamiento hacia el ambiente [F31·s24]. La verificación es doble: al duplicar el C-rate deben aparecer doble corriente, doble caída de tensión y cuatro veces más calor instantáneo [F31·s24], y el corte por tensión mínima debe llegar antes que el tiempo teórico cuando la resistencia interna es alta.
', '["[F31·s04]","[F31·s29]","[F31·s15]","[F31·s19]","[F31·s22]","[F31·s27]","[F31·s26]","[F31·s16]","[F31·s17]","[F31·s20]","[F31·s24]","[F31·s33]","[F31·s34]","[F31·s43]","[F31·s44]","[F31·s11]","[F31·s49]","[F31·s65]","[F31·s31]","[F31·s40]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (6, 6, '1.0.0', 'published', 'es', '6 · BMS — Sistema de Gestión de Batería', 'El BMS convierte un conjunto de celdas en un componente gobernable: mide, estima, protege, balancea y comunica. Para un técnico en electromovilidad es el punto donde se decide si el pack entrega la autonomía prometida y si una celda débil se detecta a tiempo.', '# 6 · BMS — Sistema de Gestión de Batería

> **Resumen didáctico.** El BMS convierte un conjunto de celdas en un componente gobernable: mide, estima, protege, balancea y comunica. Para un técnico en electromovilidad es el punto donde se decide si el pack entrega la autonomía prometida y si una celda débil se detecta a tiempo.

## Conceptos clave

- **BMS.** Monitorea tensión, corriente, temperatura y SOC; protege, ecualiza y controla la carga y la descarga del pack [F35·s03].
- **BCU.** Módulo de control que fija la estrategia, estima el SOC y habla CAN con el vehículo [F35·s05].
- **AFE.** Chip dedicado a la lectura de tensión por celda; es el estándar de la industria [F35·s13].
- **Shunt.** Resistencia de 0,1 mΩ que mide corriente por la caída I·R [F35·s18].
- **NTC.** Termistor en divisor de tensión, adherido al punto que se vigila [F35·s21].
- **Coulomb counting.** Integración de la corriente en el tiempo para contar amperios-hora [F36·s53].
- **OCV.** Tensión de circuito abierto; corrige la estimación con el pack en reposo [F35·s39].
- **Tres relojes.** Milisegundos para proteger, segundos para controlar, horas para estimar [F36·s03].

## Desarrollo

### Tres módulos y diez funciones

Un pack se gobierna con tres módulos: detección, que reporta por SPI desde el front-end por celda o por módulo; control, la BCU que fija la estrategia y habla CAN; y la fuente de ecualización [F35·s05]. Dentro del pack se habla SPI; hacia el vehículo, CAN. Esa frontera cambia el diagnóstico.

Sobre esa arquitectura se montan diez funciones: detección de parámetros, estimación de estado —SOC, SOH, SOF, SOE y SOS—, control de carga, gestión térmica, ecualización, diagnóstico en línea, seguridad y alarma, comunicación de red, memoria y compatibilidad electromagnética [F35·s06]. Cada una decide en su escala: proteger en milisegundos, controlar en segundos, estimar en minutos u horas.

### Cómo se mide: tensión, corriente y temperatura

La tensión por celda admite cuatro caminos: ADC por celda, preciso y caro; modo común, barato con error creciente; diferencial con relés, preciso pero de placa grande; y AFE, el estándar de la industria [F35·s13].

| Magnitud | Método | Dato que lo caracteriza | Fuente |
| --- | --- | --- | --- |
| Tensión | ADC por celda | Preciso, pero costoso | [F35·s13] |
| Tensión | Modo común | Barato, con error creciente | [F35·s13] |
| Tensión | Diferencial con relés | Preciso, exige placa grande | [F35·s13] |
| Tensión | AFE | Estándar de la industria | [F35·s17] |
| Corriente | Shunt | 0,1 mΩ; a 100 A da 10 mV y 1 W | [F35·s18] |
| Corriente | Sensor Hall | Aislado, sin pérdida, más caro | [F35·s20] |
| Temperatura | NTC en divisor | 5 V y 1 kΩ: 25 °C dan 2,5 V | [F35·s21] |

La corriente se mide por caída en un shunt o con sensor Hall [F35·s18]. El shunt de 0,1 mΩ a 100 A produce 10 mV y disipa 1 W: poca señal y calor que hay que evacuar [F35·s19]. El Hall aísla y no pierde potencia, pero cuesta más [F35·s20]. La temperatura se toma con NTC en divisor, con DS18B20 o con chip integrado [F35·s22].

### Estimar el SOC: no se mide, se calcula

El SOC no se mide: se estima por OCV, resistencia interna, amperios-hora, tensión de carga, Kalman o redes neuronales y difusas [F35·s39]. En la práctica se combinan: amperios-hora como base, OCV para corregir en reposo y Kalman para fusionar modelo y medición [F35·s44]. El coulomb counting es aritmética directa: un pack de 100 Ah que entrega 20 A durante 0,5 h pierde 10 Ah, es decir 10 % de SOC [F36·s53].

Su límite es la deriva: la corriente tiene desfase y el tiempo se integra sin pausa, por eso el OCV corrige [F35·s44].

### Balanceo, protección y las tres escalas

Las celdas difieren en capacidad, tensión, resistencia interna y SOC; la diferencia nace en la fábrica y se amplifica por temperatura y posición en el pack [F35·s29]. La celda más débil limita la carga y la descarga, así que el pack entrega menos que la suma [F35·s32]. La ecualización pasiva disipa el exceso en una resistencia y la activa transfiere energía con capacitores, inductores o DC-DC [F35·s34]; en producción domina la pasiva, y la activa se reserva a reparación y gama alta [F35·s41].

El Prius usa catorce puntos de tensión con dos módulos por punto, tres sensores de temperatura y uno de corriente en el cable positivo [F35·s25]. No hay un sensor por celda: se mide por módulo y se infiere [F35·s25].

Los tres relojes ordenan la operación:

| Reloj | Decisión | Si se falla | Fuente |
| --- | --- | --- | --- |
| Milisegundos | Protección | Se abre el contactor | [F36·s03] |
| Segundos | Control | Derating o corte | [F36·s03] |
| Horas | Estimación | Error de autonomía | [F36·s03] |

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Resistencia del shunt | 0,1 mΩ | [F35·s18] |
| Caída y disipación del shunt a 100 A | 10 mV y 1 W | [F35·s19] |
| Tensión del divisor NTC a 25 °C | 2,5 V (5 V, 1 kΩ) | [F35·s21] |
| Tensión del divisor NTC con 800 Ω | 2,22 V | [F35·s22] |
| Sensores de temperatura del Prius | 3 | [F35·s25] |
| Coulomb counting de ejemplo | 100 Ah, 20 A, 0,5 h → 10 Ah → 10 % | [F36·s53] |

## Errores frecuentes

- **Confundir el BMS con un fusible o el cargador.** Gobierna el pack completo: mide, estima, protege y ecualiza [F35·s03].
- **Suponer un sensor por celda.** El Prius mide por módulo con catorce puntos de tensión [F35·s25].
- **Decir que el SOC se mide.** Se estima; conviene combinar amperios-hora, OCV y Kalman [F35·s39].
- **Aplicar la escala equivocada.** Corregir el SOC en milisegundos o abrir el contactor por 10 mV es un error de reloj [F36·s03].
- **Creer que la ecualización activa es la norma.** En producción domina la pasiva [F35·s41].

## Demo relacionada

En el Battery Design Lab el estudiante configura el pack y sigue la telemetría del BMS para comprobar las diez funciones. Primero lee tensión por celda y corriente, e identifica qué método de medición representa cada lectura y por qué un shunt de 0,1 mΩ entrega tan poca señal. Después fuerza un desbalance, activa la ecualización y verifica si el pack recupera capacidad útil o solo disipa energía. Por último sigue el SOC durante una descarga y contrasta el coulomb counting con la corrección por OCV. La comprobación final es de escala: qué evento se resolvió en milisegundos, cuál en segundos y cuál en horas.
', '["[F35·s03]","[F35·s05]","[F35·s13]","[F35·s18]","[F35·s21]","[F36·s53]","[F35·s39]","[F36·s03]","[F35·s06]","[F35·s17]","[F35·s20]","[F35·s19]","[F35·s22]","[F35·s44]","[F35·s29]","[F35·s32]","[F35·s34]","[F35·s41]","[F35·s25]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (7, 7, '1.0.0', 'published', 'es', '7 · Alta tensión y operación segura', 'El sistema de alta tensión es la parte del vehículo eléctrico donde un error no se perdona: trabaja muy por encima del umbral que el cuerpo humano tolera [F38·s10]. Para un técnico en electromovilidad, la competencia central no es el circuito, sino el protocolo que lo deja sin energía y la medición que lo demuestra.', '# 7 · Alta tensión y operación segura

> **Resumen didáctico.** El sistema de alta tensión es la parte del vehículo eléctrico donde un error no se perdona: trabaja muy por encima del umbral que el cuerpo humano tolera [F38·s10]. Para un técnico en electromovilidad, la competencia central no es el circuito, sino el protocolo que lo deja sin energía y la medición que lo demuestra.

## Conceptos clave

- **Alta tensión (AT).** Circuito de tracción que trabaja entre 300 V y 800 V; algunos modelos pasan de 800 V [F38·s10].
- **Umbral de seguridad.** El límite del cuerpo humano es 50 V CA / 120 V CC; en ingeniería se adoptan 36 V CA / 60 V CC, y 30–50 mA ya provocan fibrilación ventricular [F38·s10].
- **Plataforma de 400 V.** Arquitectura tradicional dominante, con lectura real de 230–450 V [F38·s03].
- **Plataforma de 800 V.** El valor nominal engaña: el rango real es 550–930 V, hasta 950 V [F38·s03].
- **HVIL.** Interbloqueo de baja tensión que vigila la integridad del circuito AT y corta la alimentación si se desconecta un conector [F38·s14].
- **MSD (interruptor de mantenimiento).** Va en serie dentro del pack; se retira para hacer seguro el mantenimiento y se guarda en el bolsillo del operario [F38·s06].
- **Monitoreo de aislamiento.** Vigila la resistencia entre AT y masa y alarma cuando baja de 100 Ω/V [F38·s15].
- **Margen de 1,5×.** Resistencia de los guantes respecto del voltaje de trabajo: 400 V exige 1000 V y 800 V, 1500 V [F38·s18].

## Desarrollo

### Dos plataformas, dos rangos

El 400 V y el 800 V no son etiquetas: son rangos de operación. La de 400 V es la plataforma tradicional dominante, de 230 a 450 V [F38·s03]. La de 800 V es un promedio, no una constante: va de 550 a 930 V y alcanza 950 V [F38·s03]. Hay que leer el valor real en el vehículo.

| Plataforma | Rango real de trabajo | Lectura de trabajo | Fuente |
| --- | --- | --- | --- |
| 400 V | 230–450 V | plataforma tradicional dominante | [F38·s03] |
| 800 V | 550–930 V (hasta 950 V) | valor promedio, no constante | [F38·s03] |

Sobre esa base hay tres arquitecturas: la **800 V global** lleva motor, batería, control, A/C y DCDC a 800 V; la **medio 800 V** deja solo los componentes clave en ese nivel; la **solo batería a 800 V** permite carga rápida con el resto en 400 V [F38·s04].

### Del umbral de seguridad a la tensión de trabajo

Entre los 36 V CA / 60 V CC de referencia [F38·s10] y los 950 V que alcanza la plataforma de 800 V [F38·s03] no media la precaución, sino el procedimiento. Portan esa tensión la batería de potencia, el motor de tracción, la PDU, el compresor eléctrico, el DC/DC, el OBC, el PTC, el relé de alta tensión, el interruptor de mantenimiento y el mazo de AT [F38·s05].

El mazo se diseña por cinco criterios: alto voltaje, corrientes de cientos de amperios instantáneos, grado IP67, inmunidad electromagnética y costo [F38·s07]–[F38·s09]. Su integridad la vigila el HVIL, que corta la AT antes de que se separen los contactos; con la detección de tapa abierta y la protección contra fugas forma la primera barrera [F38·s14].

La segunda barrera es la medición. El monitoreo de aislamiento cuantifica la resistencia AT-masa y alarma por debajo de 100 Ω/V [F38·s15]: un fallo de aislamiento no se ve, se mide. Se suman la descarga activa, que baja el bus a menos de 60 V CC en segundos, y la pasiva por resistencias redundantes [F38·s15], además del corte por colisión y la conexión equipotencial [F38·s16].

### PPE, corte seguro y verificación

El PPE se elige por el margen de 1,5×: la norma GB/T 47439—2026 exige que la resistencia de los guantes supere 1,5× el voltaje de trabajo, 400 V → 1000 V y 800 V → 1500 V [F38·s18]. Se suman casco, gafas o careta antiarco —las de miopía no las sustituyen—, calzado de suela de 5 kV, traje ignífugo, alfombra de al menos 5 mm y herramientas IEC/EN 60900 con certificación VDE [F38·s19]–[F38·s27]. El orden es casco, traje, calzado, gafas y guantes; se trabaja en pareja y el retiro es inverso tras confirmar el corte [F38·s28].

Las cuatro reglas de hierro son: cortar, verificar y etiquetar; equipo aislante completo; dos o más personas; esperar más de 5 minutos [F38·s31]. El lado de alta tensión solo se toca por debajo de 60 V [F38·s31]. La secuencia de corte queda así:

- Apagar y guardar la llave, para que el vehículo no pueda arrancar.
- Desconectar el borne negativo de la batería de 12 V y aislar el terminal [F38·s32].
- Esperar la descarga inicial de BMS, relés y condensadores.
- Retirar el MSD y guardarlo en el bolsillo [F38·s06].
- Esperar entre 5 y 10 min, tiempo de descarga de MCU, OBC y PFC [F38·s32].
- Verificar ausencia de tensión y no continuar si la lectura supera los 60 V CC [F38·s31].
- Desconectar primero el mazo de baja tensión y después los de alta [F38·s32].

La verificación se hace con multímetro CAT III, comprobado contra una fuente conocida antes y después de medir; se mide entre positivo y negativo y de cada polo a chasis, con valor y hora. Un cero medido en el punto equivocado no significa nada.

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Límite de seguridad del cuerpo humano | 50 V CA / 120 V CC | [F38·s10] |
| Umbral adoptado en ingeniería | 36 V CA / 60 V CC | [F38·s10] |
| Corriente de fibrilación ventricular | 30–50 mA | [F38·s10] |
| Rango de la plataforma de 400 V | 230–450 V | [F38·s03] |
| Rango de la plataforma de 800 V | 550–930 V (hasta 950 V) | [F38·s03] |
| Alarma de monitoreo de aislamiento | 100 Ω/V | [F38·s15] |
| Margen de resistencia de los guantes | 1,5× el voltaje de trabajo | [F38·s18] |
| Espera tras retirar el MSD | 5–10 min | [F38·s32] |
| Tensión límite para tocar AT | menos de 60 V CC | [F38·s15] |

## Errores frecuentes

- **Tocar AT justo después del corte.** Los condensadores de MCU, OBC y PFC siguen cargados: hay que esperar 5–10 min y verificar [F38·s32].
- **Usar guantes de 1000 V en una plataforma de 800 V.** El margen de 1,5× obliga a 1500 V [F38·s18].
- **Invertir el orden de desconexión.** Primero la baja tensión, después la alta; al revés queda el BMS despierto [F38·s32].
- **Trabajar solo o sin etiquetar.** Cortar, verificar y etiquetar son los tres pasos indispensables, y se trabaja en pareja [F38·s31].

## Demo relacionada

En el simulador de cableado, el estudiante tiende dos mazos separados —alta y baja tensión— y justifica cada cruce, de modo que ningún conductor de AT comparta trayectoria con señal de baja tensión y que el recorrido respete el HVIL en cada conector. Antes de cerrar aplica su checklist: guantes por el margen de 1,5×, MSD retirado y en el bolsillo, espera de descarga cumplida y dos mediciones de ausencia de tensión con multímetro CAT III —entre polos y de cada polo a chasis—, con valor y hora. Una casilla sin marcar cierra la práctica.
', '["[F38·s10]","[F38·s03]","[F38·s14]","[F38·s06]","[F38·s15]","[F38·s18]","[F38·s04]","[F38·s05]","[F38·s07]","[F38·s09]","[F38·s16]","[F38·s19]","[F38·s27]","[F38·s28]","[F38·s31]","[F38·s32]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (8, 8, '1.0.0', 'published', 'es', '8 · Balanceo de celdas', 'El balanceo corrige la diferencia de carga entre grupos en serie para que el pack no quede limitado por el grupo más débil. Para un técnico en electromovilidad es una tarea doble: saber cuántas ramas debe tener un pack y distinguir una celda agotada de una falla del propio circuito de balanceo.', '# 8 · Balanceo de celdas

> **Resumen didáctico.** El balanceo corrige la diferencia de carga entre grupos en serie para que el pack no quede limitado por el grupo más débil. Para un técnico en electromovilidad es una tarea doble: saber cuántas ramas debe tener un pack y distinguir una celda agotada de una falla del propio circuito de balanceo.

## Conceptos clave

- **Grupo en serie (S).** Conjunto de celdas conectadas una tras otra que suman tensión; es la unidad que el BMS mide y ecualiza. [F40·s01]
- **Paralelo (P).** Celdas unidas al mismo nodo que comparten corriente y se autoequilibran. [F40·s01]
- **Regla S.** El número de resistencias de balanceo es igual al número de grupos en serie, sin importar los paralelos. [F40·s01]
- **Balanceo pasivo.** Disipa el exceso de energía del grupo más cargado en forma de calor; solo puede descargar. [F40·s02]
- **Balanceo activo.** Transfiere energía entre grupos mediante convertidores; más eficiente y más costoso. [F40·s02]
- **Resistencia de balanceo.** Elemento que limita la corriente de descarga de una rama durante la ventana de ecualización. [F40·s01]
- **AFE.** Circuito analógico de adquisición que entrega la tensión de cada grupo al BMS. [F40·s02]
- **ΔV.** Diferencia entre el grupo más alto y el más bajo; indica si el balanceo está actuando. [F40·s02]

## Desarrollo

### La regla S frente a la tentación de multiplicar

La resistencia se instala por grupo en serie, no por celda. Las celdas en paralelo comparten nodo y se autoequilibran, así que una resistencia por celda paralela no aporta nada al resultado. De ahí la regla que ordena el conteo: número de resistencias igual a número de grupos en serie S [F40·s01].

Dos casos lo confirman. El Wuling Hongguang MINI EV, con pack ternario de 26S1P y 96 V nominales, lleva 26 resistencias de balanceo pasivo [F40·s01]. El módulo de Audi e-tron es 3S4P y 11,1 V, y el pack encadena 36 módulos en serie: tres resistencias por módulo dan 108 en total [F40·s02]. El contraste muestra por qué la regla se escribe en función de S y no del número de celdas.

| Caso | Configuración | Grupos en serie | Resistencias | Fuente |
| --- | --- | --- | --- | --- |
| Wuling Hongguang MINI EV | 26S1P · 96 V nominal | 26 | 26 | [F40·s01] |
| Módulo Audi e-tron | 3S4P · 11,1 V | 3 | 3 | [F40·s02] |
| Pack Audi e-tron completo | 36 módulos en serie | 108 | 108 | [F40·s02] |

### Dos maneras de igualar: pasivo y activo

El balanceo pasivo convierte el exceso en calor: su eficiencia es del 0 %, trabaja con 50-200 mA y tarda horas en igualar 1 Ah (unos 21 h con 47 mA) [F40·s02]. El activo mueve energía entre grupos, alcanza 80-90 % de eficiencia, opera con 1-10 A y resuelve en minutos [F40·s02]; a cambio, cuesta de 3 a 10 veces más [F40·s02].

La mayoría de los automóviles de serie usa pasivo; la máquina integrada de prueba y reparación de capacidad usa activo [F40·n02]. Con 108 grupos harían falta 108 convertidores activos, y el pasivo, al solo descargar, no puede inyectar energía a una celda: es fail-safe por diseño [F40·s02]. El grafo del corpus ya separaba ambos procedimientos [F35·s34] [F35·s35].

| Criterio | Pasivo | Activo | Fuente |
| --- | --- | --- | --- |
| Eficiencia | 0 % | 80-90 % | [F40·s02] |
| Corriente típica | 50-200 mA | 1-10 A | [F40·s02] |
| Tiempo para igualar 1 Ah | horas | minutos | [F40·s02] |
| Costo | bajo | 3-10× mayor | [F40·s02] |
| Uso típico | coches de serie | equipos de prueba, premium, packs grandes | [F40·s02] |

La cuenta del calor es P = I²·R. Con 100 mA sobre 68 Ω resultan 0,68 W por rama; con 108 ramas activas a la vez son aproximadamente 73 W calentando el pack, que no tiene ventilación propia [F40·s02]. Ese calor explica por qué el pasivo se queda en los coches de serie.

### Antes del balanceo: adquisición de señales

El BMS no decide a ciegas. Recorre una cadena fija: grupos en serie, multiplexor, AFE, aislamiento galvánico y MCU [F40·s02]. Un AFE cubre entre 12 y 16 grupos y se encadenan varios; la precisión requerida es de ±1-2 mV, el muestreo va de 1 a 10 Hz por canal y el aislamiento supera 2,5 kV entre alta y baja tensión [F40·s02].

La precisión importa porque en LFP la meseta es plana: un 10 % de SOC cabe en 10-20 mV, de modo que un error de 5 mV puede ocultar un desequilibrio real o inventar uno inexistente [F40·s02]. El diagnóstico del balanceo se apoya en el ΔV y en cuatro fallas típicas: resistencia abierta, MOS en corto, canal de medición muerto y celda agotada [F40·s02]. El protocolo de campo cabe en 10 minutos: cargar al 100 %, dejar enchufado 12 h y volver a medir. Si el ΔV sigue alto, el balanceo no actúa; si un grupo bajó solo, hay una rama en corto [F40·s02].

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Resistencias en un pack 26S1P (Wuling) | 26 | [F40·s01] |
| Tensión nominal del pack Wuling | 96 V | [F40·s01] |
| Módulos en serie del pack Audi e-tron | 36 | [F40·s02] |
| Resistencias totales del pack Audi (3 por módulo) | 108 | [F40·s02] |
| Corriente de balanceo pasivo | 50-200 mA | [F40·s02] |
| Corriente de balanceo activo | 1-10 A | [F40·s02] |
| Eficiencia del balanceo activo | 80-90 % | [F40·s02] |
| Calor en una rama de 68 Ω con 100 mA | 0,68 W | [F40·s02] |
| Calor con 108 ramas activas | ≈ 73 W | [F40·s02] |
| Ventana de diagnóstico | 10 min de revisión y 12 h enchufado | [F40·s02] |

## Errores frecuentes

- **Contar resistencias como celdas.** La resistencia va por grupo en serie; los paralelos se autoequilibran. [F40·s01]
- **Esperar que el pasivo suba la celda baja.** El pasivo solo descarga: baja el grupo alto hacia el bajo, nunca carga al bajo. [F40·s02]
- **Dar por bueno el balanceo sin ventana ni registro de ΔV.** Sin medición antes y después no hay evidencia de que actuó. [F40·s02]
- **Ignorar el calor del pasivo.** Con 108 ramas activas el pack disipa 73 W sin ventilación propia. [F40·s02]
- **Confundir celda agotada con canal muerto.** Una rama que se calienta sin corregir el ΔV no es lo mismo que un valor fijo o 0 V en el diagnóstico. [F40·s02]

## Demo relacionada

En el Battery Design Lab, el estudiante configura el pack con 26 grupos en serie y un paralelo (26S1P) [F40·s01] y observa cuántas ramas de balanceo reporta el modelo; después repite con 36 módulos de 3S4P [F40·s02] y comprueba que el total asciende a 108 [F40·s02], sin multiplicar por los paralelos. Con el pack cargado, activa la ventana de balanceo pasivo, registra el ΔV antes y después y mide la temperatura para contrastar el calor calculado con P = I²·R. Finalmente cambia a balanceo activo y compara el tiempo de ecualización con el del pasivo. La respuesta del BMS debe mostrar la cadena de adquisición y avisar cuando un canal entrega valor fijo o 0 V: medición muerta, no celda agotada.
', '["[F40·s01]","[F40·s02]","[F40·n02]","[F35·s34]","[F35·s35]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (9, 9, '1.0.0', 'published', 'es', '9 · Vehículos eléctricos de baja velocidad', 'Los vehículos eléctricos de baja velocidad (LSEV) forman un segmento propio: triciclos, cuadriciclos, carritos de golf, unidades turísticas y vehículos de trabajo agrícola o minero. Para un técnico en electromovilidad son la puerta de entrada más accesible al diseño, la fabricación y el mantenimiento de vehículos eléctricos, y también el terreno donde la normativa mexicana se queda corta.', '# 9 · Vehículos eléctricos de baja velocidad

> **Resumen didáctico.** Los vehículos eléctricos de baja velocidad (LSEV) forman un segmento propio: triciclos, cuadriciclos, carritos de golf, unidades turísticas y vehículos de trabajo agrícola o minero. Para un técnico en electromovilidad son la puerta de entrada más accesible al diseño, la fabricación y el mantenimiento de vehículos eléctricos, y también el terreno donde la normativa mexicana se queda corta.

## Conceptos clave

- **LSEV.** Vehículo eléctrico de baja velocidad; agrupa triciclos, cuadriciclos de baja velocidad, vehículos turísticos, carritos de golf, pickups agrícolas, vehículos mineros, maquinaria agrícola eléctrica y barredoras. [F39·s16]
- **VEMEPE.** Categoría vehicular del reglamento de la CDMX; abarca los motorizados que superan 25 km/h y 35 kg, hasta 350 kg. [F18·p01]
- **Placa tipo B.** Distintivo del VEMEPE de 35 a 350 kg; la tipo A corresponde a menos de 35 kg. [F18·p01]
- **NOM-194-SE-2021.** Norma de seguridad para vehículos ligeros nuevos de 400 a 3 857 kg de peso bruto vehicular. [F20·p01]
- **LGMSV.** Ley de movilidad y seguridad vial publicada el 17-05-2022; la palabra «electromovilidad» no aparece en su texto. [F19·p01] [F19·p08]
- **Umbral de motorización.** La LGMSV fija en 25 km/h y 35 kg la frontera entre vehículo no motorizado y motorizado. [F19·p21]
- **CLTC.** Ciclo con el que el Chery Little Ant 2026 declara 271 km de autonomía. [F39·s04]
- **Cuota de mercado.** Porcentaje de ventas que concentra un fabricante en el segmento. [F39·s07]

## Desarrollo

### Un segmento definido por el uso, no por la carretera

El LSEV ocupa el reparto urbano, el traslado turístico, el campo y la mina: triciclos, cuadriciclos de baja velocidad, vehículos turísticos, carritos de golf, pickups agrícolas, vehículos mineros, maquinaria agrícola eléctrica y barredoras [F39·s16]. El denominador común es una velocidad baja y un ciclo de trabajo corto, que relaja la exigencia sobre batería e infraestructura de carga.

Para el técnico, el perímetro concentra las cuatro actividades del oficio: diseño, fabricación, venta y mantenimiento [F39·s16].

### El caso chino y la lección de Zhidou

El segmento chino se ordena por precio de entrada. El Geely Panda mini va de 39 900 a 53 900 CNY, con 120 o 200 km de autonomía, motor de 20 o 30 kW y batería LFP de 9,61 o 17,03 kWh [F39·s06]. El Chery Little Ant 2026 cuesta entre 54 900 y 60 900 CNY, declara 271 km CLTC, 36 kW y carga del 30 al 80 % en 40 min [F39·s04] [F39·s05]. El Geely Xingyuan 2026 arranca en 65 800 CNY, con 310 o 410 km, 58 u 85 kW, celdas CATL y unos 11 kWh/100 km urbanos [F39·s02]. El Shenghao A6 llega a 500 km con 63 km/h máximos [F39·s13].

| Modelo | Precio (CNY) | Autonomía | Potencia | Fuente |
| --- | --- | --- | --- | --- |
| Geely Panda mini | 39 900–53 900 | 120/200 km | 20/30 kW | [F39·s06] |
| Chery Little Ant 2026 | 54 900–60 900 | 271 km CLTC | 36 kW | [F39·s04] [F39·s05] |
| Geely Xingyuan 2026 | desde 65 800 | 310/410 km | 58/85 kW | [F39·s02] |
| Shenghao A6 | — | hasta 500 km | máx. 63 km/h | [F39·s13] |

Cada peldaño de precio compra autonomía y potencia. El Panda mini cubre el traslado mínimo; el Little Ant y el Xingyuan ya compiten con un auto urbano.

Zhidou dominó el segmento de vehículos eléctricos compactos: su cuota superó habitualmente el 60 % y tocó 87 % en 2015 [F39·s07]. En 2018 se retiraron los subsidios para los vehículos con autonomía inferior a 150 km y en 2019 la empresa quebró [F39·s07]. El éxito y el fracaso tuvieron el mismo origen: el descuido de la actualización tecnológica [F39·s07].

De ahí sale una regla de decisión: el precio bajo sostiene la venta mientras exista el apoyo externo, pero no financia la siguiente generación de batería, eficiencia o seguridad. Cuando la regla de subsidio cambia, el producto que no evolucionó desaparece con ella. La advertencia vale igual para un fabricante mexicano que aspire al segmento.

### El hueco normativo mexicano

México regula por peso y por velocidad, y ninguna de las dos variables cubre al LSEV de trabajo [F18·p01] [F19·p08]. La NOM-194-SE-2021 atiende a los vehículos ligeros nuevos de 400 a 3 857 kg de peso bruto vehicular [F20·p01]. El reglamento de la CDMX atiende al VEMEPE por encima de 25 km/h y 35 kg, con placas tipo B de 35 a 350 kg [F18·p01]. Entre 350 y 400 kg queda una franja sin norma técnica de seguridad vehicular: un instrumento termina donde el otro todavía no empieza [F18·p01] [F20·p01].

La LGMSV tampoco llena ese hueco. La ley es de seguridad vial, no de electromovilidad: el término no aparece en el texto y «eléctrico» solo califica definiciones [F19·p08]. Su eje regulatorio son 25 km/h y 35 kg [F19·p21], con velocidades seguras de 20 a 110 km/h según la vía e intersecciones a 50 km/h o menos [F19·p31].

Queda la pregunta que el ponente deja al auditorio: cuál es la normativa actual de México para los LSEV, si conviene comprar los vehículos completos o desarrollarlos, y si el país puede fabricarlos o proponer reglamentos y normas [F39·s16].

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| Cuota de Zhidou en 2015 | 87 % | [F39·s07] |
| Umbral de autonomía sin subsidio desde 2018 | <150 km | [F39·s07] |
| Peso máximo del VEMEPE | 350 kg | [F18·p01] |
| Peso mínimo de la NOM-194 | 400 kg | [F20·p01] |
| Peso máximo de la NOM-194 | 3 857 kg | [F20·p01] |
| Umbral de motorización de la LGMSV | 25 km/h y 35 kg | [F19·p21] |
| Precio de entrada del Geely Panda mini | 39 900 CNY | [F39·s06] |
| Autonomía del Chery Little Ant 2026 | 271 km CLTC | [F39·s04] |
| Tiempo de carga del 30 al 80 % del Little Ant | 40 min | [F39·s05] |
| Velocidad máxima del Shenghao A6 | 63 km/h | [F39·s13] |

## Errores frecuentes

- **Tratar al LSEV como un auto pequeño.** El segmento incluye triciclos, carritos de golf, pickups agrícolas y barredoras, y su cadena abarca diseño, fabricación, venta y mantenimiento. [F39·s16]
- **Creer que el VEMEPE cubre todo el segmento.** Su alcance termina en 350 kg, mientras la NOM-194 arranca en 400 kg. [F18·p01] [F20·p01]
- **Aplicar el reglamento de la CDMX en Puebla o Morelos.** Es una regla local y no rige fuera de la capital. [F18·p01]
- **Suponer que la LGMSV regula la electromovilidad.** No menciona el término y se ordena por el umbral de 25 km/h y 35 kg. [F19·p08] [F19·p21]
- **Competir solo por precio.** Zhidou pasó de 87 % de cuota en 2015 a la quiebra en 2019 por descuidar la actualización tecnológica. [F39·s07]

## Demo relacionada

En el módulo de autonomía, el estudiante parte de los datos de un LSEV del corpus —precio de entrada, autonomía declarada, potencia y ciclo de homologación— y calcula el consumo con las cuatro resistencias y las eficiencias en cascada. Después es normativo: clasificar el vehículo por peso, comprobar si cae en el límite de 350 kg del VEMEPE [F18·p01], en el umbral de 400 kg de la NOM-194 [F20·p01] o en la franja que ninguno cubre, y justificar qué instrumento le aplicaría en Puebla.
', '["[F39·s16]","[F18·p01]","[F20·p01]","[F19·p01]","[F19·p08]","[F19·p21]","[F39·s04]","[F39·s07]","[F39·s06]","[F39·s05]","[F39·s02]","[F39·s13]","[F19·p31]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (10, 10, '1.0.0', 'published', 'es', '10 · Mercado, política, normatividad y formación', 'Este artículo explica cómo se lee un mercado electrificado, por qué México avanza por la puerta del híbrido y qué regula —y qué no— la normatividad mexicana. Importa porque el técnico trabaja dentro de ese hueco: atiende vehículos que la norma vigila por seguridad y tránsito, pero no por batería, carga ni reciclaje.', '# 10 · Mercado, política, normatividad y formación

> **Resumen didáctico.** Este artículo explica cómo se lee un mercado electrificado, por qué México avanza por la puerta del híbrido y qué regula —y qué no— la normatividad mexicana. Importa porque el técnico trabaja dentro de ese hueco: atiende vehículos que la norma vigila por seguridad y tránsito, pero no por batería, carga ni reciclaje.

## Conceptos clave

- **Penetración.** Porcentaje de electrificados sobre el total vendido; el mercado global pasó de menos de 1 % a más de 15 % entre 2015 y 2023 [F1·s31].
- **HEV.** Híbrido no enchufable; en México sumó 112,400 unidades en 2025, el 76.5 % de las ventas electrificadas [F1·s39].
- **PHEV y BEV.** Híbrido enchufable y eléctrico puro: 13,700 y 21,000 unidades en 2025, el 9.3 % y el 14.3 % [F1·s39].
- **LGMSV.** Ley de seguridad vial publicada el 17-05-2022, de 50 páginas, en cuyo texto no aparece «electromovilidad» [F19·p01] [F19·p08].
- **NOM-194-SE-2021.** Norma de dispositivos de seguridad para vehículos ligeros nuevos de 400 a 3 857 kg de peso bruto vehicular [F20·p01].
- **VEMEPE.** Vehículo motorizado del reglamento capitalino, con placas tipo A y B y licencias A1 y A2 [F18·p01].
- **Módulo NEV transversal.** Especialidad de 26 créditos que cabe en el rango oficial de 25 a 35 [F21·p14] [F22·p01].

## Desarrollo

### Escala global y puerta híbrida mexicana

El mercado global creció a un ritmo anual compuesto superior al 50 % en la última década y saltó de menos de 1 % a más de 15 % de penetración [F1·s31]. Se concentra en tres mercados con más del 90 % de las ventas; China y Noruega superan el 30 % y Pekín y Shanghái el 50 % [F1·s31] [F1·s36].

China marca el patrón: 9.5 millones de unidades producidas y vendidas en 2023, 35.7 % de penetración, más de 80 % de compra privada y ocho años como primer productor [F1·s36]. El subsidio a la compra terminó a fines de 2022; la exención del impuesto sigue vigente hasta fines de 2027 [F1·s37]. En el primer semestre de 2026 se lanzaron más de 600 modelos [F3·s23].

La diferencia con México no está en la demanda, sino en los instrumentos:

| Instrumento | China | México | Fuente |
| --- | --- | --- | --- |
| Subsidio a la compra | Sí, hasta 2022 | No | [F1·s37] |
| Exención de impuesto | Sí, hasta 2027 | Sí, limitada | [F1·s37] |
| Placa verde y derecho de vía | Sí | No | [F1·s37] |
| Doble crédito de oferta | Sí | No | [F1·s37] |
| Meta de electrificación | — | ENME 2023, 2050 | [F1·s40] |
| Regla de origen comercial | — | T-MEC | [F1·s40] |

China actuó sobre oferta y demanda a la vez; México declara una meta y aplica un alivio fiscal limitado [F1·s37] [F1·s40].

Las cifras mexicanas de 2025 son claras: 147,000 vehículos electrificados, 9.4 % de penetración, con 112,400 HEV, 13,700 PHEV y 21,000 BEV [F1·s39]. El primer semestre de 2026 vendió 95,000 unidades y llegó a 12.6 %, con una mezcla de 69 % HEV, 18 % PHEV y 13–16 % BEV [F1·s39]. El país crece sin resolver la carga, no tiene marca nacional de pasajeros y compra celdas en el exterior, mientras el T-MEC presiona hacia la localización [F1·s39] [F1·s40].

Un dato exige cuidado: se reportan cerca de 80,000 NEV de BYD y 70 % de cuota BEV en 2025 [F1·s39], cifras que no cierran frente a las 21,000 unidades BEV del mercado [F1·s39]. Conviene registrarlo y marcarlo como no verificable.

### Una norma tecnológicamente neutra con vacío energético

La LGMSV se publicó el 17-05-2022, su última reforma es del 29-12-2023 y ocupa 50 páginas; «electromovilidad» no aparece y «eléctrico» solo califica definiciones [F19·p01] [F19·p08]. Su eje es de tránsito: 25 km/h y 35 kg separan el vehículo no motorizado del motorizado [F19·p21], con jerarquía de peatones a particulares [F19·p11] y velocidades seguras de 20, 30, 50, 80 y 110 km/h [F19·p31].

La NOM-194-SE-2021 tampoco regula la electromovilidad: regula dispositivos de seguridad de vehículos ligeros nuevos de 400 a 3 857 kg, remite a UNECE y FMVSS y no toca batería, carga, autonomía ni reciclaje [F20·p01]. En la CDMX, el reglamento de VEMEPE añade placa, licencia y prohibiciones, con $709 de emplacado [F18·p01].

| Régimen | Instrumento | Universo | Qué no exige | Fuente |
| --- | --- | --- | --- | --- |
| Vehículo ligero nuevo | NOM-194 | 400–3 857 kg | Batería, carga, autonomía | [F20·p01] |
| Vehículo motorizado | LGMSV | Más de 25 km/h | Seguridad del producto | [F19·p21] |
| VEMEPE | Reglamento CDMX | Más de 25 km/h y 35 kg, hasta 350 kg | Inspección, seguro, batería | [F18·p01] |

El reglamento capitalino llega hasta 350 kg y la NOM exige desde 400 kg: entre ambos no hay norma técnica de seguridad vehicular [F18·p01] [F20·p01]. Quedan sin regular la seguridad de baterías, la infraestructura de carga, el reciclaje, el seguro obligatorio y la inspección técnica [F19·p01] [F20·p01] [F18·p01].

### Cuatro brechas de formación y un módulo transversal

Las tres carreras del ITZ —Industrial, Sistemas Computacionales y Electromecánica— son habilitadoras, no especialidades NEV: ninguna estudia el vehículo eléctrico como objeto [F7·p118] [F8·p01] [F13·p01]. Electromecánica cubre control y dispositivo, Industrial planta y escala, Sistemas software y usuario [F7·p118] [F8·p01] [F13·p01].

Faltan cuatro cosas: electrónica de potencia (IGBT y SiC, inversores, cargadores), batería (celdas, packs, BMS), software automotriz (CAN y LIN, AUTOSAR, OTA, telemetría) y norma automotriz (IATF 16949, ISO 21434, UN38.3) [F7·p118] [F8·p01] [F13·p01].

La respuesta es un módulo NEV transversal de 26 créditos, entre octavo y noveno semestre: fundamentos del vehículo eléctrico, almacenamiento y BMS, electrónica de potencia y tracción, normativa y seguridad automotriz, y un laboratorio integrador [F21·p14] [F22·p01]. El total cumple el rango oficial de 25 a 35 créditos [F21·p14] [F22·p01]. El alcance debe declararse desde el inicio: el módulo forma especialistas, no homologa un vehículo; el producto es un prototipo a escala o un banco de pruebas.

## Cifras citadas

| Dato | Cifra | Fuente |
| --- | --- | --- |
| China, unidades producidas y vendidas en 2023 | 9.5 millones | [F1·s36] |
| China, penetración en 2023 | 35.7 % | [F1·s36] |
| México, ventas electrificadas en 2025 | 147,000 unidades | [F1·s39] |
| México, peso del HEV en 2025 | 76.5 % (112,400 unidades) | [F1·s39] |
| México, penetración del primer semestre de 2026 | 12.6 % (95,000 unidades) | [F1·s39] |
| NOM-194, rango de peso bruto vehicular | 400 a 3 857 kg | [F20·p01] |
| CDMX, emplacado de VEMEPE | $709 | [F18·p01] |
| Módulo NEV transversal | 26 créditos | [F21·p14] [F22·p01] |

## Errores frecuentes

- **Confundir electrificación con BEV.** En 2025, el 76.5 % de las ventas electrificadas mexicanas fueron HEV [F1·s39].
- **Suponer que la LGMSV regula la electromovilidad.** La palabra no aparece; la ley ordena tránsito con umbrales de 25 km/h y 35 kg [F19·p08] [F19·p21].
- **Creer que la NOM-194 cubre la batería.** No regula batería, carga, autonomía ni reciclaje [F20·p01].
- **Aplicar el reglamento capitalino en Puebla.** Es una regla de la CDMX; no rige fuera de ella [F18·p01].
- **Tomar la cuota de 70 % de BYD como dato firme.** Contradice las 21,000 unidades BEV reportadas [F1·s39].

## Demo relacionada

En el Hub de demos, el estudiante toma un vehículo del catálogo, revisa su peso y su velocidad y decide a qué régimen pertenece: NOM-194, LGMSV o reglamento capitalino. Después recorre E-Prix Didaktikos con la mezcla mexicana del primer semestre de 2026 y compara energía y costo entre un HEV y un BEV del mismo segmento. Cierra con una ficha: qué instrumento lo obliga, qué información falta y qué brecha de formación cubrió.
', '["[F1·s31]","[F1·s39]","[F19·p01]","[F19·p08]","[F20·p01]","[F18·p01]","[F21·p14]","[F22·p01]","[F1·s36]","[F1·s37]","[F3·s23]","[F1·s40]","[F19·p21]","[F19·p11]","[F19·p31]","[F7·p118]","[F8·p01]","[F13·p01]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (11, 11, '1.0.0', 'published', 'es', '11 · Glosario esencial', 'El vocabulario mínimo para leer el corpus sin ambigüedades: siglas de arquitectura, magnitudes de batería, química de celdas y términos de seguridad de alta tensión. Si una sigla no está aquí, no se usa en el curso.', '# 11 · Glosario esencial

> **Resumen didáctico.** El vocabulario mínimo para leer el corpus sin ambigüedades: siglas de arquitectura, magnitudes de batería, química de celdas y términos de seguridad de alta tensión. Si una sigla no está aquí, no se usa en el curso.

## Términos del curso

| Término | Significado |
| --- | --- |
| **NEV** | Vehículo de nueva energía; usa combustibles no convencionales y control avanzado |
| **BEV / HEV / PHEV / EREV / FCEV** | Eléctrico a batería / híbrido / híbrido enchufable / autonomía extendida / pila de combustible |
| **三电 (sān diàn)** | Los tres eléctricos: batería, motor y control |
| **VCU / MCU / BMS / OBC / PDU / DC-DC** | Controlador del vehículo / del motor / gestión de batería / cargador a bordo / distribución de AT / convertidor |
| **SOC / DOD / SOH** | Estado de carga / profundidad de descarga / estado de salud |
| **C-rate** | Corriente ÷ capacidad; normaliza el régimen |
| **CC-CV** | Carga a corriente constante y luego tensión constante |
| **LFP / NCM / NCA / LMO / LCO** | Químicas de cátodo de litio |
| **Fuga térmica / propagación** | Reacción exotérmica descontrolada de una celda / contagio a las vecinas |
| **Dendrita** | Depósito de litio metálico en aguja que puede perforar el separador |
| **Cell-to-pack / Blade** | Eliminar el módulo y hacer la celda estructural / celda larga LFP de BYD |
| **PEMFC / MEA / GDL / TPRD** | Pila de membrana / conjunto membrana-electrodo / difusor de gas / alivio de presión del tanque |
| **MPPT** | Seguidor del punto de máxima potencia |
| **NEDC / WLTC / CLTC** | Ciclos de homologación |
| **DTE** | Autonomía restante estimada |
| **VEMEPE** | Vehículo motorizado eléctrico personal (CDMX) |
| **LGMSV / NOM-194** | Ley General de Movilidad y Seguridad Vial / norma de dispositivos de seguridad |
| **T-MEC / ENME** | Tratado México-EE. UU.-Canadá / Estrategia Nacional de Movilidad Eléctrica |
| **BMS / BCU / AFE** | Sistema de gestión de batería / unidad de control / front-end analógico |
| **SOF / SOE / SOS** | Estado de función / de energía / de seguridad |
| **OCV** | Tensión de circuito abierto; se usa en reposo para corregir el SOC |
| **Shunt / Hall** | Resistencia de precisión para medir corriente / sensor de corriente por campo magnético |
| **Coulomb counting** | Integración de la corriente en el tiempo para estimar el SOC |
| **Kalman** | Filtro que combina predicción del modelo y medición para estimar el estado |
| **Ecualización pasiva / activa** | Disipar el exceso como calor / transferir energía entre celdas |
| **MSD** | Interruptor de mantenimiento: abre la serie del pack y se guarda en el bolsillo del técnico |
| **HVIL** | Interbloqueo de alta tensión: bucle de señal que corta la AT antes de separar los contactos |
| **PPE** | Equipo de protección personal (guantes, calzado, careta, casco, traje, alfombra) |
| **LOTO** | *Lockout/Tagout*: bloqueo y etiquetado de la energía antes de intervenir |
| **CAT III / CAT IV** | Categorías de seguridad de instrumentos de medida según el entorno |
| **VDE** | Certificación de herramienta aislada (IEC/EN 60900) |
| **IP67** | Protección total contra polvo e inmersión temporal |
| **LTO** | Titanato de litio: 2,4 V, altísima potencia y vida, baja energía específica (dato externo al corpus) |
| **Peukert** | Ley empírica que corrige la capacidad disponible según el régimen de descarga |
| **AFE** | *Analog front-end*: circuito que mide y digitaliza la tensión de cada grupo |
| **SPDX** | Identificador estándar de licencia en la cabecera de cada archivo |

## Cómo usarlo

- **Antes de un examen:** cubre la columna derecha y explica cada sigla en una frase.
- **Antes de un diagrama:** identifica si el término pertenece al vehículo (BEV, HEV, PDU), a la batería (SOC, C-rate, LFP) o a la seguridad (HVIL, MSD, LOTO).
- **Antes de una práctica:** verifica el equipo de protección y el vocabulario de la norma; confundir `MSD` con un fusible es un error de operación, no de nomenclatura.

Fuente: `Conocimiento_acumulado.md` §Anexo B.
', '[]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000'),
  (12, 12, '1.0.0', 'published', 'es', '12 · Cifras clave', 'La tabla de consulta rápida del curso: cada cifra con su fuente para poder auditarla. No sustituye al artículo del tema; sirve para verificar un dato antes de usarlo en una práctica, un examen o una diapositiva.', '# 12 · Cifras clave

> **Resumen didáctico.** La tabla de consulta rápida del curso: cada cifra con su fuente para poder auditarla. No sustituye al artículo del tema; sirve para verificar un dato antes de usarlo en una práctica, un examen o una diapositiva.

## Tabla de consulta rápida

| Tema | Cifra | Fuente |
| --- | --- | --- |
| Eficiencia motor eléctrico / combustión | 90–95 % / 30–35 % | [F30·s10] |
| Pérdida de energía al frenar en ciudad | 44 % (1 287 / 2 947 kJ) | [F30·s29] |
| Ganancia de autonomía por regeneración | +10 a 30 % en ciudad | [F30·s19] |
| Autonomía del ejercicio 4b | 232 km (50 kWh, 1 700 kg, 60 km/h) | [F30·s25] |
| Autonomía del ejercicio 9b | 208 km (30 kWh, 1 500 kg, 60 km/h) | [F31·s34] |
| Pack del ejercicio 9b | 95S2P, 190 celdas, 351,5 V, 50 Ah | [F31·s34] |
| Densidad litio / plomo | 150–250 / 30–40 Wh/kg | [F31·s16] |
| Tensión de celda litio / plomo / NiMH | 3,7 / 2,0 / 1,2 V | [F31·s14] |
| Ensayos de seguridad de batería | 12 en 4 categorías | [F31·s11] |
| Eficiencia de pila PEM | 40–60 % | [F31·s53] |
| Presión de tanque de H₂ | 35 MPa (China) / 70 MPa (fuera) | [F31·s58] |
| Ganancia de espacio de Blade | 40 → 60 % (+50 %) | [F31·s64] |
| Autonomía eléctrica EREV / total | ≈200 / ≈1 000 km | [F30·s43] |
| Ventas NEV China 2023 | 9,5 M; 35,7 % penetración | [F1·s36] |
| Ventas electrificadas México 2025 | 147 000; 9,4 %; HEV 76,5 % | [F1·s39] |
| Ventas electrificadas México 1S-2026 | 95 000; 12,6 % | [F1·s39] |
| BYD NEV 2025 | >4,6 M | [F3·s05] |
| Tesla 2025 | ≈1,655 M | [F3·s02] |
| Geely 2025 | 1 687 767 NEV; 56 % | [F3·s20] |
| Precio Seagull / MINIEV / Xingyuan | 69 800 / 28 800–50 000 / 65 800 CNY | [F3·s06] [F3·s17] [F3·s21] |
| Costo por km BEV China | 0,05–0,1 CNY (casa) | [F1·n07] |
| IGBT | 300–2 000 CNY; 1200–1700 V | [F2·n19] |
| NOM-194 | 400–3 857 kg | [F20·p01] |
| Umbral LGMSV | 25 km/h y 35 kg | [F19·p21] |
| Vigencia de especialidad | 25–35 créditos; 1–3 años (manual) / 2–3 (procedimiento) | [F21·p14] [F22·p03] |
| Funciones del BMS | 10 | [F35·s06] |
| Métodos de medición de tensión | 4 (ADC por celda, modo común, diferencial, AFE) | [F35·s13] |
| Shunt de ejemplo | 0,1 mΩ × 100 A = 10 mV; P = 1 W | [F35·s19] |
| Termistor NTC | 5 V, 1 kΩ; 25 °C → 2,50 V; 800 Ω → 2,22 V | [F35·s22] |
| BMS del Prius | 14 puntos de tensión; 3 sensores de T; 1 de corriente | [F35·s25] |
| Versión didáctica del BMS | 45 → 59 diapositivas; 4 bloques; 59 notas | [F36·s01] |
| Energía para igualar 20 mV | 50 Ah × 0,020 V = 1 Wh por celda | [F36·s42] |
| Coulomb counting | 100 Ah, 20 A, 0,5 h → 10 Ah → 10 % de SOC | [F36·s53] |
| Umbral de seguridad eléctrica | 36 V CA / 60 V CC (50 V CA · 120 V CC como límite de norma) | [F38·s10] [F41·s25] |
| Corriente letal | 30-50 mA (fibrilación) | [F38·s10] |
| Aislamiento mínimo del sistema de AT | 100 Ω/V | [F38·s15] |
| Margen de guantes aislantes | 1,5× → 400 V pide ≥1000 V; 800 V pide ≥1500 V | [F41·s36] |
| Espera tras el corte de AT | 5-10 min (descarga de condensadores) | [F41·s47] |
| Plataformas de voltaje | 400 V: 230-450 V · 800 V: 550-930 V | [F38·s03] |
| Regla de balanceo | nº de resistencias = nº de grupos en serie (S) | [F40·s01] |
| Casos de balanceo | Wuling 26S1P → 26 R · Audi e-tron 36×(3S4P) → 108 R | [F40·s01] [F40·s02] |
| Balanceo pasivo | 50-200 mA; 0 % de eficiencia; horas | [F41·s11] |
| Balanceo activo | 1-10 A; 80-90 % de eficiencia; minutos | [F41·s12] |
| C-rate | I ÷ Cn; propiedad intensiva de la celda | [F31·s18] [F31·s22] |
| Ventana útil de SOC | 10-90 % | [F31·s25] |

## Cómo leer la tabla

- **La columna Fuente no es decorativa.** Una cifra sin cita no se usa en el curso: `[F#·s##]` remite a una diapositiva, `[F#·n##]` a las notas del orador y `[F#·p##]` a una página del documento.
- **Distingue dato de inferencia.** Las cifras de mercado y de norma son datos; las autonomías calculadas (232 km, 208 km) son resultados de un ejercicio y dependen de sus supuestos.
- **No mezcles unidades.** Capacidad en Ah, energía en kWh, potencia en kW y régimen en C son magnitudes distintas: la tabla las separa para que no se confundan.
- **Tres métricas quedan fuera de esta tabla.** Las 16 combinaciones del E-Prix, el margen del ledger de energía y los siete casos de validación pertenecen a la capa de plataforma y se citan en el conocimiento acumulado con referencia interna a §21; se documentan en la sección **Plataforma** de la landing.

Fuente: `Conocimiento_acumulado.md` §Anexo A.
', '["[F30·s10]","[F30·s29]","[F30·s19]","[F30·s25]","[F31·s34]","[F31·s16]","[F31·s14]","[F31·s11]","[F31·s53]","[F31·s58]","[F31·s64]","[F30·s43]","[F1·s36]","[F1·s39]","[F3·s05]","[F3·s02]","[F3·s20]","[F3·s06]","[F3·s17]","[F3·s21]","[F1·n07]","[F2·n19]","[F20·p01]","[F19·p21]","[F21·p14]","[F22·p03]","[F35·s06]","[F35·s13]","[F35·s19]","[F35·s22]","[F35·s25]","[F36·s01]","[F36·s42]","[F36·s53]","[F38·s10]","[F41·s25]","[F38·s15]","[F41·s36]","[F41·s47]","[F38·s03]","[F40·s01]","[F40·s02]","[F41·s11]","[F41·s12]","[F31·s18]","[F31·s22]","[F31·s25]"]', 'A', 1, 1, 'Versión canónica auditada con node tools/audit-citations.mjs', '2026-11-29 23:06:00.000');

UPDATE wiki_articles SET published_version_id = id WHERE id BETWEEN 1 AND 12;

-- =============================================================================
-- 11. BANCO REAL DE EVALUACIÓN: 60 CONCEPTOS, 60 PREGUNTAS, 240 OPCIONES Y 10 DINÁMICAS (Módulo 4)
-- =============================================================================
INSERT INTO eval_concepts (id, concept_code, course_id, module_number, term_es, definition_es, citation_anchor, confidence_level, version_number, author_user_id) VALUES
  (1, 'c1-1', 1, 1, 'NEV', 'Vehículo que emplea combustibles no convencionales como fuente de energía e integra control avanzado de potencia y tracción.', '[F1·s04]', 'A', 1, 1),
  (2, 'c1-2', 1, 1, 'HEV', 'Híbrido que combina motor de combustión y motor eléctrico, recupera energía y no admite carga externa.', '[F1·s08]', 'A', 1, 1),
  (3, 'c1-3', 1, 1, 'EREV', 'Híbrido con carga externa en el que el motor de combustión solo genera electricidad y el motor eléctrico impulsa siempre las ruedas.', '[F1·s10]', 'A', 1, 1),
  (4, 'c1-4', 1, 1, 'Tres Eléctricos', 'Batería, motor de tracción y control electrónico: definen autonomía, potencia y gestión del vehículo.', '[F1·s17]', 'A', 1, 1),
  (5, 'c1-5', 1, 1, 'Plataforma de 800 V', 'Arquitectura que eleva considerablemente la velocidad de carga y constituye la base física de la carga rápida.', '[F1·s21]', 'A', 1, 1),
  (6, 'c1-6', 1, 1, 'Penetración', 'Proporción de NEV en las ventas de vehículos nuevos; en China llegó a 35,7 % en 2023.', '[F1·s36]', 'A', 1, 1),
  (7, 'c2-1', 1, 2, 'Diodo', 'Unión P-N que conduce en un solo sentido, del ánodo al cátodo, y bloquea la corriente en sentido inverso; en silicio cae 0,7 V.', '[F2·s04]', 'A', 1, 1),
  (8, 'c2-2', 1, 2, 'LED', 'Diodo que emite luz y se opera entre 3 y 20 mA, por lo que siempre lleva una resistencia limitadora en serie.', '[F2·s11]', 'A', 1, 1),
  (9, 'c2-3', 1, 2, 'MOSFET', 'Interruptor mandado por tensión cuya puerta queda aislada del canal por una capa de SiO2, sin contacto eléctrico con fuente ni drenador.', '[F2·s18]', 'A', 1, 1),
  (10, 'c2-4', 1, 2, 'Inversión', 'Conversión de corriente continua en corriente alterna; el circuito que la ejecuta se denomina inversor.', '[F2·s21]', 'A', 1, 1),
  (11, 'c2-5', 1, 2, 'Contactor', 'Relé de alta tensión que abre o cierra el circuito por mando eléctrico y se rotula con H final, como KH.', '[F2·s23]', 'A', 1, 1),
  (12, 'c2-6', 1, 2, 'Megóhmetro', 'Medidor de aislamiento con terminales L, E y G y tensiones nominales de 500 V, 1000 V o 2500 V.', '[F2·s25]', 'A', 1, 1),
  (13, 'c3-1', 1, 3, 'NEV', 'Etiqueta comercial que agrupa a los eléctricos puros y a los híbridos enchufables bajo un mismo rótulo de mercado, sin distinguir su arquitectura.', '[F3·s14] [F3·s15]', 'A', 1, 1),
  (14, 'c3-2', 1, 3, 'BEV', 'Vehículo que funciona únicamente con batería y no lleva motor de combustión; Tesla fabrica exclusivamente este tipo.', '[F3·s02]', 'A', 1, 1),
  (15, 'c3-3', 1, 3, 'PHEV', 'Híbrido enchufable que combina motor de combustión con batería recargable; el BMW 530e declara unos 110 km en modo eléctrico.', '[F3·s15]', 'A', 1, 1),
  (16, 'c3-4', 1, 3, 'EREV', 'Eléctrico de autonomía extendida que declara unos 200 km eléctricos y cerca de 1,000 km totales, como el L8 y el M9.', '[F30·s43]', 'A', 1, 1),
  (17, 'c3-5', 1, 3, 'Autonomía CLTC', 'Alcance que reportan las fichas chinas bajo el ciclo CLTC; el bZ3X declara 430, 520 y 610 km según su versión.', '[F3·s11]', 'A', 1, 1),
  (18, 'c3-6', 1, 3, 'Precio de entrada', 'Cifra de la versión más barata de una gama, no del modelo completo; el Seagull parte de 69,800 CNY en su variante de 305 km.', '[F3·s06]', 'A', 1, 1),
  (19, 'c4-1', 1, 4, 'Cadena de energía', 'Recorrido único que va de la red al OBC, batería, PDU, MCU, motor, reductor y ruedas, con retorno al frenar.', '[F30·s17]', 'A', 1, 1),
  (20, 'c4-2', 1, 4, 'PDU', 'Bloque que reparte la alta tensión, protege con fusibles y relés, detecta fugas y precarga el condensador del MCU.', '[F30·s26]', 'A', 1, 1),
  (21, 'c4-3', 1, 4, 'MCU', 'Convertidor del motor con tres capas, control, accionamiento y potencia, y puente trifásico de seis IGBT o SiC MOSFET.', '[F30·s11]', 'A', 1, 1),
  (22, 'c4-4', 1, 4, 'BMS', 'Sistema que mide celda por celda, calcula el estado de carga, equilibra, protege e informa al resto del vehículo.', '[F30·s12]', 'A', 1, 1),
  (23, 'c4-5', 1, 4, 'Frenada regenerativa', 'El motor pasa a generador y devuelve energía, pero siempre convive con el freno hidráulico en un sistema doble.', '[F30·s31]', 'A', 1, 1),
  (24, 'c4-6', 1, 4, 'Autonomía por ciclo', 'La autonomía se declara con un ciclo normalizado y no a velocidad constante; WLTC es el más realista de los tres.', '[F30·s23]', 'A', 1, 1),
  (25, 'c5-1', 1, 5, 'Capacidad y energía', 'La capacidad mide carga disponible en amperios-hora; la energía en kWh resulta de multiplicarla por el voltaje nominal, así que no son sinónimos.', '[F31·s15]', 'A', 1, 1),
  (26, 'c5-2', 1, 5, 'C-rate', 'Corriente referida a la capacidad nominal, con unidad de 1/hora; equivale a cuántas baterías completas se consumen por hora.', '[F31·s19]', 'A', 1, 1),
  (27, 'c5-3', 1, 5, 'Serie y paralelo', 'La serie sube tensión sin tocar la capacidad y el paralelo sube capacidad y corriente en la misma proporción, así que el C-rate no cambia.', '[F31·s22]', 'A', 1, 1),
  (28, 'c5-4', 1, 5, 'Fuga térmica', 'Una celda genera calor más rápido de lo que lo disipa; puede contagiar a las celdas vecinas y exige barreras térmicas.', '[F31·s27]', 'A', 1, 1),
  (29, 'c5-5', 1, 5, 'Vida de ciclo', 'Cantidad de ciclos admisibles de una batería; la cifra solo significa algo junto con la profundidad de descarga empleada.', '[F31·s26]', 'A', 1, 1),
  (30, 'c5-6', 1, 5, 'Selección por tarea', 'Elegir la química según el uso real, porque la tarea decide si se necesita energía, potencia o vida.', '[F31·s65]', 'A', 1, 1),
  (31, 'c6-1', 1, 6, 'BMS', 'Sistema que monitorea tensión, corriente, temperatura y SOC, y que protege, ecualiza y controla la carga y la descarga.', '[F35·s03]', 'A', 1, 1),
  (32, 'c6-2', 1, 6, 'AFE', 'Chip dedicado a leer la tensión de cada celda; se adoptó como estándar de la industria por su integración y precisión.', '[F35·s13]', 'A', 1, 1),
  (33, 'c6-3', 1, 6, 'Shunt', 'Resistencia de 0,1 mΩ que mide la corriente por la caída I·R y que entrega poca señal con disipación de calor.', '[F35·s18]', 'A', 1, 1),
  (34, 'c6-4', 1, 6, 'Coulomb counting', 'Integración de la corriente en el tiempo para contar amperios-hora; su deriva se corrige con OCV en reposo.', '[F36·s53]', 'A', 1, 1),
  (35, 'c6-5', 1, 6, 'Ecualización pasiva', 'Balanceo que disipa en una resistencia el exceso de las celdas más cargadas, sin transferir energía entre ellas.', '[F35·s34]', 'A', 1, 1),
  (36, 'c6-6', 1, 6, 'Tres relojes', 'Regla de escalas del BMS: proteger en milisegundos, controlar en segundos y estimar en minutos u horas.', '[F36·s03]', 'A', 1, 1),
  (37, 'c7-1', 1, 7, 'Alta tensión (AT)', 'Circuito de tracción que opera entre 300 V y 800 V, con modelos que superan los 800 V y exigen protocolo propio.', '[F38·s10]', 'A', 1, 1),
  (38, 'c7-2', 1, 7, 'Plataforma de 800 V', 'Arquitectura cuyo valor nominal engaña: el rango real de trabajo va de 550 a 930 V y alcanza 950 V.', '[F38·s03]', 'A', 1, 1),
  (39, 'c7-3', 1, 7, 'HVIL', 'Interbloqueo de baja tensión que vigila la integridad del circuito de AT y corta la alimentación si se desconecta un conector.', '[F38·s14]', 'A', 1, 1),
  (40, 'c7-4', 1, 7, 'Monitoreo de aislamiento', 'Vigila la resistencia entre la alta tensión y la masa del chasis y alarma cuando ese valor baja de 100 Ω/V.', '[F38·s15]', 'A', 1, 1),
  (41, 'c7-5', 1, 7, 'MSD', 'Interruptor de mantenimiento colocado en serie dentro del pack; se retira para dejar el sistema seguro y se guarda en el bolsillo.', '[F38·s06]', 'A', 1, 1),
  (42, 'c7-6', 1, 7, 'Margen de 1,5×', 'Criterio de selección del guante aislante: su resistencia debe superar 1,5 veces el voltaje de trabajo del vehículo.', '[F38·s18]', 'A', 1, 1),
  (43, 'c8-1', 1, 8, 'Grupo en serie (S)', 'Conjunto de celdas encadenadas que suman tensión; es la unidad que el BMS mide y ecualiza y la que fija el número de resistencias.', '[F40·s01]', 'A', 1, 1),
  (44, 'c8-2', 1, 8, 'Paralelo (P)', 'Celdas unidas al mismo nodo que comparten corriente y se autoequilibran, por lo que no necesitan resistencia de balanceo propia.', '[F40·s01]', 'A', 1, 1),
  (45, 'c8-3', 1, 8, 'Balanceo pasivo', 'Disipa en calor el exceso del grupo más cargado mediante resistencias; solo descarga y por eso es fail-safe, nunca inyecta energía.', '[F40·s02]', 'A', 1, 1),
  (46, 'c8-4', 1, 8, 'Balanceo activo', 'Transfiere energía entre grupos con convertidores, alcanza 80-90 % de eficiencia y cuesta de 3 a 10 veces más que el pasivo.', '[F40·s02]', 'A', 1, 1),
  (47, 'c8-5', 1, 8, 'ΔV entre grupos', 'Diferencia entre el grupo más alto y el más bajo del pack; si no baja tras la ventana, el balanceo no está actuando.', '[F40·s02]', 'A', 1, 1),
  (48, 'c8-6', 1, 8, 'AFE', 'Circuito analógico de adquisición que entrega al BMS la tensión de cada grupo; cada uno cubre entre 12 y 16 grupos.', '[F40·s02]', 'A', 1, 1),
  (49, 'c9-1', 1, 9, 'LSEV', 'Vehículo eléctrico de baja velocidad que agrupa triciclos, cuadriciclos, carritos de golf, pickups agrícolas, vehículos mineros, maquinaria agrícola y barredoras.', '[F39·s16]', 'A', 1, 1),
  (50, 'c9-2', 1, 9, 'VEMEPE', 'Categoría del reglamento de la CDMX para motorizados de más de 25 km/h y 35 kg, hasta 350 kg, con placa tipo B.', '[F18·p01]', 'A', 1, 1),
  (51, 'c9-3', 1, 9, 'NOM-194-SE-2021', 'Norma mexicana de seguridad para vehículos ligeros nuevos cuyo peso bruto vehicular va de 400 a 3 857 kg.', '[F20·p01]', 'A', 1, 1),
  (52, 'c9-4', 1, 9, 'Umbral de motorización', 'Frontera de 25 km/h y 35 kg con la que la LGMSV separa un vehículo no motorizado de uno motorizado.', '[F19·p21]', 'A', 1, 1),
  (53, 'c9-5', 1, 9, 'Franja sin norma', 'Intervalo de 350 a 400 kg de peso vehicular donde el VEMEPE ya no aplica y la NOM-194 todavía no empieza.', '[F18·p01] [F20·p01]', 'A', 1, 1),
  (54, 'c9-6', 1, 9, 'Cuota de mercado', 'Porcentaje de ventas que un fabricante concentra en el segmento; Zhidou superó el 60 % y tocó 87 % en 2015.', '[F39·s07]', 'A', 1, 1),
  (55, 'c10-1', 1, 10, 'Penetración', 'Porcentaje de electrificados sobre el total vendido; el mercado global pasó de menos de 1 % a más de 15 % entre 2015 y 2023.', '[F1·s31]', 'A', 1, 1),
  (56, 'c10-2', 1, 10, 'HEV', 'Híbrido no enchufable que en México sumó 112,400 unidades en 2025, el 76.5 % de las ventas electrificadas, y no se conecta a la red.', '[F1·s39]', 'A', 1, 1),
  (57, 'c10-3', 1, 10, 'LGMSV', 'Ley de seguridad vial cuyo eje es el tránsito: separa el vehículo no motorizado del motorizado con umbrales de 25 km/h y 35 kg, sin mencionar la electromovilidad.', '[F19·p08]', 'A', 1, 1),
  (58, 'c10-4', 1, 10, 'NOM-194-SE-2021', 'Norma de dispositivos de seguridad para vehículos ligeros nuevos de 400 a 3 857 kg; remite a UNECE y FMVSS y no toca batería, carga ni reciclaje.', '[F20·p01]', 'A', 1, 1),
  (59, 'c10-5', 1, 10, 'VEMEPE', 'Vehículo motorizado del reglamento de la CDMX: lleva placas tipo A y B, licencias A1 y A2 y paga 709 pesos de emplacado; no rige en Puebla.', '[F18·p01]', 'A', 1, 1),
  (60, 'c10-6', 1, 10, 'Módulo NEV transversal', 'Especialidad transversal de 26 créditos entre octavo y noveno semestre que forma especialistas NEV y cabe en el rango oficial de 25 a 35.', '[F21·p14]', 'A', 1, 1);

INSERT INTO eval_questions (id, question_code, course_id, module_number, question_kind, prompt_es, explanation_es, citation_anchor, concept_codes_json, difficulty_level, version_number, author_user_id) VALUES
  (1, 'q1-1', 1, 1, 'mc', 'En la ficha de recepción de un taller se escribe NEV como sinónimo de auto eléctrico a batería. ¿Qué corrección deja la clasificación correcta?', 'Evalúa el alcance del término NEV. La respuesta correcta lo identifica como categoría de cinco rutas y no como sinónimo de BEV.', '[F1·s04] [F1·s05]', '["c1-1"]', 'intermediate', 1, 1),
  (2, 'q1-2', 1, 1, 'mc', 'Un conductor quiere un vehículo de nueva energía que conserve el hábito de repostar gasolina y que nunca dependa de un enchufe. ¿Qué ruta cumple esa condición?', 'Evalúa distinguir las rutas por su necesidad de carga externa. El HEV es la única que combina combustión y electricidad sin enchufe.', '[F1·s08] [F1·s09]', '["c1-2"]', 'intermediate', 1, 1),
  (3, 'q1-3', 1, 1, 'mc', 'Un técnico sostiene que en un EREV el motor de combustión mueve las ruedas en autopista y el eléctrico solo lo apoya. ¿Cuál es el diagnóstico correcto?', 'Evalúa la arquitectura del EREV: la tracción es siempre eléctrica y el motor de combustión actúa como generador.', '[F1·s10]', '["c1-3"]', 'intermediate', 1, 1),
  (4, 'q1-4', 1, 1, 'mc', 'Dos vehículos comparten la misma batería de tracción, pero uno alcanza mayor velocidad punta. Según los Tres Eléctricos, ¿qué componente fija ese límite superior de potencia?', 'Evalúa la función de cada componente de los Tres Eléctricos. El motor es el que acota la potencia máxima.', '[F1·s17]', '["c1-4"]', 'intermediate', 1, 1),
  (5, 'q1-5', 1, 1, 'mc', 'Un fabricante anuncia que su nuevo modelo carga del 10 al 80 % en pocos minutos gracias a una plataforma de 800 V. ¿Qué explica esa mejora?', 'Evalúa la relación entre arquitectura de 800 V y velocidad de carga, frente a confundirla con capacidad o potencia.', '[F1·s21]', '["c1-5"]', 'intermediate', 1, 1),
  (6, 'q1-6', 1, 1, 'case', 'En México se vendieron cerca de 147 000 electrificados en 2025, el 9,4 % de los vehículos nuevos: 112 400 HEV, 13 700 PHEV y 21 000 BEV. Una armadora debe elegir en qué ruta concentrar su volumen para 2026, ¿qué decisión se sostiene con esos datos?', 'Evalúa leer un mix de ventas y decidir con él. El HEV concentra la mayor parte de los electrificados mexicanos, así que sostiene la apuesta por esa ruta.', '[F1·s39]', '["c1-6","c1-2"]', 'advanced', 1, 1),
  (7, 'q2-1', 1, 2, 'mc', 'Un técnico comprueba con el multímetro el sentido de conducción de un diodo del mazo. ¿Qué escala debe usar y por qué?', 'Evalúa la prueba correcta del diodo con el multímetro: escala R×100 o R×1K y nunca R×10K, cuya tensión daña el componente.', '[F2·s10]', '["c2-1"]', 'intermediate', 1, 1),
  (8, 'q2-2', 1, 2, 'mc', 'Para encender un LED rojo de 1,8 V desde una fuente de 5 V se propone una resistencia de 300 Ω. ¿Qué se concluye del cálculo?', 'Evalúa el cálculo de la resistencia limitadora de un LED con los datos del artículo: 3,2 V en la resistencia y unos 10 mA de corriente.', '[F2·s13]', '["c2-2"]', 'intermediate', 1, 1),
  (9, 'q2-3', 1, 2, 'mc', 'Un convertidor debe conmutar a 150 kHz con una tensión de entrada de 200 V. ¿Qué semiconductor conviene y por qué?', 'Evalúa la regla de selección entre MOSFET e IGBT por frecuencia y tensión de entrada, aplicada a un caso con 150 kHz y 200 V.', '[F2·s20]', '["c2-3"]', 'intermediate', 1, 1),
  (10, 'q2-4', 1, 2, 'mc', 'En el diagrama de un BEV, un bloque recibe corriente continua del pack y entrega corriente alterna al motor. ¿Qué etapa es y cómo se llama su circuito?', 'Evalúa el vocabulario de las cuatro conversiones: reconocer la inversión de CC a CA por lo que entra y sale del bloque.', '[F2·s21]', '["c2-4"]', 'intermediate', 1, 1),
  (11, 'q2-5', 1, 2, 'mc', 'En la caja de un BEV aparece un relé rotulado KH y su cable de control llega del BMS. ¿Qué indica esa designación y qué función cumple?', 'Evalúa la lectura de la designación de un relé de AT y la función del contactor, incluido el origen de su mando.', '[F2·s23]', '["c2-5"]', 'intermediate', 1, 1),
  (12, 'q2-6', 1, 2, 'case', 'Tras medir el aislamiento del inversor, un técnico deja de girar la manivela del megóhmetro y, al cabo de un minuto, toma los terminales L y E con la mano para desconectarlos. ¿Cuál es la decisión correcta?', 'Evalúa la secuencia de seguridad al terminar una medición de aislamiento: no tocar hasta completar la descarga de 2 a 3 minutos.', '[F2·s29]', '["c2-6"]', 'advanced', 1, 1),
  (13, 'q3-1', 1, 3, 'mc', 'Un asesor cita el MINIEV desde 28,800 CNY, pero la lista actual ronda 50,000 CNY. ¿Cuál lectura explica mejor la diferencia?', 'Evalúa distinguir precio de entrada de precio de lista y reconocer su evolución. La respuesta correcta usa las tres versiones del MINIEV y su precio actual.', '[F3·s17]', '["c3-6"]', 'intermediate', 1, 1),
  (14, 'q3-2', 1, 3, 'mc', 'Un cliente describe un L8 con unos 200 km eléctricos y cerca de 1,000 km totales. ¿En qué categoría del módulo se clasifica?', 'Evalúa clasificar una arquitectura por sus cifras declaradas. El par 200 y 1,000 km corresponde al EREV del artículo.', '[F30·s43] [F3·s15]', '["c3-4","c3-1"]', 'intermediate', 1, 1),
  (15, 'q3-3', 1, 3, 'mc', 'Una ficha china declara 610 km y otra marca anuncia 500 km. Antes de concluir cuál ofrece más alcance, ¿qué dato hay que revisar?', 'Evalúa comparar autonomías bajo el mismo ciclo. Las cifras del bZ3X son CLTC, así que exigir ese dato evita una comparación inválida.', '[F3·s11]', '["c3-5"]', 'intermediate', 1, 1),
  (16, 'q3-4', 1, 3, 'mc', 'Un taller recibe un BMW 530e para servicio. El jefe pregunta si debe programar mantenimiento de motor de combustión. ¿Qué procede?', 'Evalúa distinguir PHEV de BEV en la práctica del taller. El 530e conserva motor de combustión pese a declarar 110 km eléctricos.', '[F3·s15] [F3·s02]', '["c3-3","c3-2"]', 'intermediate', 1, 1),
  (17, 'q3-5', 1, 3, 'mc', 'En México, de 147,000 electrificados vendidos en 2025, el 76.5 % fueron HEV. ¿Qué conclusión se sostiene?', 'Evalúa interpretar una proporción de mezcla tecnológica. El 76.5 % de HEV desmiente la lectura del mercado mexicano como fenómeno BEV.', '[F1·s39]', '["c3-1"]', 'intermediate', 1, 1),
  (18, 'q3-6', 1, 3, 'case', 'Una mensajería de Puebla cubre rutas urbanas de 100 km diarios con recarga nocturna de 6.5 h y no requiere más de 100 km/h. Debe elegir la unidad de menor precio de entrada entre MINIEV, Seagull y Model Y.', 'Evalúa decidir por uso y costo de entrada, no por prestaciones aisladas. La ruta urbana queda cubierta por el escalón más barato de la escalera.', '[F3·s17] [F3·s06]', '["c3-6"]', 'advanced', 1, 1),
  (19, 'q4-1', 1, 4, 'mc', 'En una carga doméstica, la red entrega 230 V de CA y la batería solo admite CC. ¿Qué bloque de la cadena realiza esa conversión antes de que la PDU reparta?', 'Evalúa el orden de la cadena de carga: el OBC rectifica la CA de la red y la PDU solo reparte la CC resultante.', '[F30·s13] [F30·s17]', '["c4-1"]', 'intermediate', 1, 1),
  (20, 'q4-2', 1, 4, 'mc', 'Un diagrama muestra un bloque que reparte alta tensión, aloja fusibles y relés, vigila fugas a chasis y precarga el condensador del MCU. ¿Qué bloque es?', 'Evalúa la asignación de funciones por bloque: el reparto de alta tensión con protección, fugas y precarga es propio de la PDU.', '[F30·s26] [F30·s12]', '["c4-2","c4-4"]', 'intermediate', 1, 1),
  (21, 'q4-3', 1, 4, 'mc', 'El vehículo no tiene engranaje de reversa ni embrague. Para dar marcha atrás, ¿qué cambia la MCU en el puente trifásico?', 'Evalúa la reversibilidad del motor y el papel de la MCU: el sentido de giro se invierte electrónicamente, sin mecánica añadida.', '[F30·s18] [F30·s11]', '["c4-3"]', 'intermediate', 1, 1),
  (22, 'q4-4', 1, 4, 'mc', 'El paquete marca 400 V y el vehículo no enciende: tablero muerto y los relés principales no cierran. ¿Qué rama conviene revisar primero?', 'Evalúa el diagnóstico por síntomas y la rama de 12 V: la PDU alimenta el DC/DC y sin esos 12 V no hay encendido.', '[F30·s13] [F30·s48]', '["c4-1","c4-2"]', 'intermediate', 1, 1),
  (23, 'q4-5', 1, 4, 'mc', 'En un descenso largo el paquete está al 92 % de SOC y la recuperación aparece cancelada. ¿Cuál es la causa?', 'Evalúa la tabla de recuperación según SOC: con el paquete lleno la energía de frenado no tiene destino y se cancela.', '[F30·s32] [F30·s31]', '["c4-4","c4-5"]', 'intermediate', 1, 1),
  (24, 'q4-6', 1, 4, 'case', 'Un cliente reclama que su BEV, declarado con 232 km de autonomía, rinde mucho menos en autopista a 120 km/h que en recorridos a 60 km/h. ¿Qué factor explica mejor esa caída?', 'Evalúa el análisis de las fuerzas de resistencia: la cifra declarada sale de un ciclo y la aerodinámica castiga la autopista.', '[F30·s23] [F30·s24]', '["c4-6","c4-1"]', 'advanced', 1, 1),
  (25, 'q5-1', 1, 5, 'mc', 'Un banco de pruebas compara dos packs con la misma capacidad de 100 Ah: uno a 355 V y otro a 12 V. ¿Qué conclusión sobre su energía es correcta?', 'Evalúa la distinción entre capacidad y energía: la misma carga rinde 35,5 kWh a 355 V pero solo 1,2 kWh a 12 V.', '[F31·s15]', '["c5-1"]', 'intermediate', 1, 1),
  (26, 'q5-2', 1, 5, 'mc', 'Un pack de 50 Ah se descarga a 2C. ¿Qué corriente entrega y cuánto tarda teóricamente en vaciarse?', 'Evalúa el uso operativo del C-rate: corriente igual a régimen por capacidad y tiempo igual al inverso del régimen.', '[F31·s19]', '["c5-2"]', 'intermediate', 1, 1),
  (27, 'q5-3', 1, 5, 'mc', 'Se pide un pack de 350 V y 50 Ah con celdas de 3,7 V y 25 Ah. ¿Qué configuración cumple y por qué?', 'Evalúa el cálculo de Ns y Np: la serie se redondea hacia arriba para alcanzar la tensión y el paralelo fija la capacidad.', '[F31·s34]', '["c5-3","c5-2"]', 'intermediate', 1, 1),
  (28, 'q5-4', 1, 5, 'mc', 'Una celda del pack se calienta más rápido de lo que puede disipar y amenaza con contagiar a las vecinas. ¿Qué fenómeno es y cómo se contiene?', 'Evalúa el diagnóstico de seguridad: la fuga térmica se contiene con BMS, separadores y barreras, no con ajustes de capacidad.', '[F31·s27]', '["c5-4"]', 'intermediate', 1, 1),
  (29, 'q5-5', 1, 5, 'mc', 'Un proveedor ofrece 400 ciclos al 100 % de profundidad de descarga y otro 1 000 ciclos al 50 %. ¿Cómo se lee la comparación?', 'Evalúa que la vida de ciclo no se cite sin DOD: 400 ciclos al 100 % puede equivaler a 1 000 al 50 %.', '[F31·s26]', '["c5-5"]', 'intermediate', 1, 1),
  (30, 'q5-6', 1, 5, 'case', 'Una flota define dos vehículos: un turismo urbano que prioriza seguridad, costo y vida larga, y una berlina de largo alcance que necesita máxima energía por kilo. ¿Qué pareja de químicas conviene?', 'Evalúa la decisión por tarea: el uso manda sobre el catálogo, con LFP para seguridad y vida y NCM/NCA para energía.', '[F31·s65] [F31·s43]', '["c5-6","c5-5"]', 'advanced', 1, 1),
  (31, 'q6-1', 1, 6, 'mc', 'Un pack de tracción debe medir la tensión de cada celda con precisión, en una placa compacta y a costo razonable. ¿Qué método conviene adoptar?', 'Evalúa la selección del método de lectura de tensión: el AFE es el estándar por su precisión integrada y su placa compacta.', '[F35·s13] [F35·s17]', '["c6-2","c6-1"]', 'intermediate', 1, 1),
  (32, 'q6-2', 1, 6, 'mc', 'Con 100 A de descarga, el shunt de 0,1 mΩ del pack entrega 10 mV y se calienta. ¿Qué conclusión técnica es correcta?', 'Evalúa la interpretación de la medición por shunt: poca señal y disipación son consecuencias normales de su baja resistencia.', '[F35·s18] [F35·s19]', '["c6-3","c6-1"]', 'intermediate', 1, 1),
  (33, 'q6-3', 1, 6, 'mc', 'Tras varias horas de marcha, el SOC calculado por integración de corriente empieza a desviarse. El pack queda en reposo. ¿Qué corrección aplica el BMS?', 'Evalúa el límite del coulomb counting: la deriva se corrige con OCV en reposo, no repitiendo la integral.', '[F35·s44] [F35·s39]', '["c6-4","c6-1"]', 'intermediate', 1, 1),
  (34, 'q6-4', 1, 6, 'mc', 'La flota nueva usa packs de producción. El jefe de taller propone añadir ecualización activa con capacitores para que el balanceo no desperdicie energía. ¿Qué le respondes?', 'Evalúa el criterio de selección entre balanceo pasivo y activo: en producción la pasiva es la norma y la activa se justifica solo en casos concretos.', '[F35·s41] [F35·s34]', '["c6-5","c6-1"]', 'intermediate', 1, 1),
  (35, 'q6-5', 1, 6, 'mc', 'Un técnico propone corregir el SOC cada milisegundo y abrir el contactor cuando el shunt marca una variación de 10 mV con 100 A. ¿Qué error comete?', 'Evalúa el uso de los tres relojes: proteger, controlar y estimar tienen escalas distintas y mezclarlas produce decisiones erróneas.', '[F36·s03] [F35·s19]', '["c6-6"]', 'intermediate', 1, 1),
  (36, 'q6-6', 1, 6, 'case', 'En un Prius, un técnico cuenta 14 puntos de tensión, dos módulos por punto y 3 sensores de temperatura. Al no hallar un sensor por celda, concluye que el BMS no puede vigilar el pack. ¿Cómo se interpreta el arreglo?', 'Evalúa la inferencia del sensado por módulo: el BMS del Prius no tiene un sensor por celda y aun así vigila el pack.', '[F35·s25] [F35·s22]', '["c6-1","c6-2"]', 'advanced', 1, 1),
  (37, 'q7-1', 1, 7, 'mc', 'En un BEV de plataforma de 800 V el multímetro marca 880 V en el bus de tracción. El alumno esperaba 800 V exactos. ¿Cómo se interpreta esa lectura?', 'Evalúa la diferencia entre valor nominal y rango de operación: en la plataforma de 800 V la lectura de trabajo llega hasta 950 V.', '[F38·s03] [F38·s10]', '["c7-2"]', 'intermediate', 1, 1),
  (38, 'q7-2', 1, 7, 'mc', 'Un técnico va a intervenir una plataforma de 800 V y solo dispone de guantes dieléctricos de 1000 V. ¿Qué decisión es correcta?', 'Evalúa la selección de PPE por margen: 400 V exige guantes de 1000 V y 800 V exige 1500 V, no el nominal del vehículo.', '[F38·s18] [F38·s31]', '["c7-6"]', 'intermediate', 1, 1),
  (39, 'q7-3', 1, 7, 'mc', 'Tras sustituir un conector del mazo de AT, el vehículo no cierra los contactores y no aparece alarma de aislamiento. ¿Qué se revisa primero?', 'Evalúa la primera barrera del sistema: un conector mal encajado abre el lazo de HVIL y la AT no se energiza aunque no haya fuga.', '[F38·s14] [F38·s15]', '["c7-3"]', 'intermediate', 1, 1),
  (40, 'q7-4', 1, 7, 'mc', 'Un BEV alerta por aislamiento después de una reparación, pero el mazo no muestra daño a la vista. ¿Cuál es la acción correcta?', 'Evalúa el diagnóstico de aislamiento: la alarma por debajo de 100 Ω/V se confirma midiendo resistencia AT-masa, no observando el mazo.', '[F38·s15]', '["c7-4"]', 'intermediate', 1, 1),
  (41, 'q7-5', 1, 7, 'mc', 'Un técnico retira el MSD, espera dos minutos y mide 150 V de CC en el bus. ¿Qué hace antes de tocar cualquier punto de AT?', 'Evalúa la espera de descarga tras el corte: retirar el MSD no basta si el bus conserva carga por encima de 60 V CC.', '[F38·s32] [F38·s31]', '["c7-5"]', 'intermediate', 1, 1),
  (42, 'q7-6', 1, 7, 'case', 'Un BEV carga a 800 V y su batería trabaja en ese nivel, pero el motor de tracción, el compresor de A/C y el DC/DC siguen en 400 V. El jefe de taller pide clasificar la arquitectura. ¿Cuál es?', 'Evalúa la clasificación de arquitecturas: la variante se define por qué componentes suben a 800 V y cuáles permanecen en 400 V.', '[F38·s04] [F38·s03]', '["c7-2","c7-1"]', 'advanced', 1, 1),
  (43, 'q8-1', 1, 8, 'mc', 'Un módulo Audi e-tron es 3S4P y el pack encadena 36 módulos iguales. Al dimensionar el balanceo, ¿cuántas resistencias debe prever el técnico en total y por qué?', 'Evalúa la regla S: el número de resistencias iguala los grupos en serie, aquí 3 por módulo por 36 módulos, sin contar los paralelos.', '[F40·s01] [F40·s02]', '["c8-1","c8-2"]', 'intermediate', 1, 1),
  (44, 'q8-2', 1, 8, 'mc', 'Un taller debe igualar 1 Ah de desequilibrio en un pack de 108 grupos y dispone de minutos, no de una noche entera. ¿Qué solución encaja con los datos del módulo?', 'Evalúa la elección entre pasivo y activo por corriente y tiempo: el activo opera en amperios y resuelve en minutos.', '[F40·s02]', '["c8-3","c8-4"]', 'intermediate', 1, 1),
  (45, 'q8-3', 1, 8, 'mc', 'Con 100 mA por rama sobre 68 Ω cada resistencia disipa 0,68 W, y el pack tiene 108 ramas activas a la vez sin ventilación propia. ¿Qué consecuencia debe anticipar el técnico?', 'Evalúa el cálculo de potencia disipada y su efecto térmico: el pasivo convierte el exceso en calor acumulado.', '[F40·s02]', '["c8-3"]', 'intermediate', 1, 1),
  (46, 'q8-4', 1, 8, 'mc', 'En un pack LFP el BMS muestra diferencias de 8 mV entre grupos. ¿Por qué el módulo exige una precisión de ±1-2 mV en la adquisición?', 'Evalúa por qué importa la precisión del AFE: en LFP la curva es plana y pocos milivoltios cambian el diagnóstico.', '[F40·s02]', '["c8-6"]', 'intermediate', 1, 1),
  (47, 'q8-5', 1, 8, 'mc', 'Un grupo reporta siempre el mismo valor fijo, incluso al cargar, mientras el resto cambia con normalidad. ¿Qué falla describe el módulo para ese síntoma?', 'Evalúa el diagnóstico diferencial: una lectura fija identifica el canal de medición, no una celda deteriorada.', '[F40·s02]', '["c8-5","c8-6"]', 'intermediate', 1, 1),
  (48, 'q8-6', 1, 8, 'case', 'Un pack de 36 módulos 3S4P queda 12 h enchufado al 100 %. Al volver a medir, el ΔV sigue alto y un solo grupo aparece más bajo que los demás, con su rama caliente. ¿Qué conclusión y acción corresponden?', 'Evalúa el protocolo de 12 h y la lectura del ΔV: un grupo que baja solo delata una rama en corto, no una celda agotada.', '[F40·s02]', '["c8-5","c8-3"]', 'advanced', 1, 1),
  (49, 'q9-1', 1, 9, 'mc', 'Una empresa de la CDMX registra un cuadriciclo eléctrico de 200 kg que alcanza 45 km/h. ¿Qué instrumento y distintivo le corresponden según el reglamento capitalino?', 'Evalúa el reparto de instrumentos por peso y velocidad. El vehículo supera los umbrales del VEMEPE y cae en el rango de placa tipo B, de 35 a 350 kg.', '[F18·p01]', '["c9-2"]', 'intermediate', 1, 1),
  (50, 'q9-2', 1, 9, 'mc', 'Un funcionario presenta la LGMSV como la base legal de la electromovilidad en México. ¿Cómo se rebate esa afirmación con lo que dice el artículo?', 'Distingue el alcance real de la LGMSV frente a la electromovilidad. La ley regula seguridad vial, no menciona el término y se ordena por el umbral de 25 km/h y 35 kg.', '[F19·p08] [F19·p21]', '["c9-4"]', 'intermediate', 1, 1),
  (51, 'q9-3', 1, 9, 'mc', 'Un triciclo eléctrico de reparto alcanza 20 km/h y pesa 30 kg. Frente al umbral de la LGMSV, ¿cómo debe clasificarse?', 'Comprueba el umbral de motorización que fija la LGMSV. El triciclo no supera ni 25 km/h ni 35 kg, así que no cruza la frontera hacia lo motorizado.', '[F19·p21]', '["c9-4","c9-2"]', 'intermediate', 1, 1),
  (52, 'q9-4', 1, 9, 'mc', 'Zhidou alcanzó 87 % de cuota en 2015 y quebró en 2019, cuando el subsidio dejó de cubrir a los vehículos de menos de 150 km. ¿Qué lectura conviene a un fabricante de LSEV?', 'Evalúa la lección del caso Zhidou sobre cuota y subsidio. La respuesta correcta vincula la cuota alta con el descuido de la actualización tecnológica.', '[F39·s07]', '["c9-6"]', 'intermediate', 1, 1),
  (53, 'q9-5', 1, 9, 'mc', 'Un estudiante describe el LSEV como un auto urbano pequeño de dos plazas. ¿Qué conjunto de vehículos del artículo contradice mejor esa idea?', 'Verifica que el LSEV se define por el uso y no por el tamaño. La lista correcta reúne triciclos, carritos de golf, pickups agrícolas, vehículos mineros y barredoras.', '[F39·s16]', '["c9-1"]', 'intermediate', 1, 1),
  (54, 'q9-6', 1, 9, 'case', 'Una empresa de Puebla compra una pickup agrícola eléctrica de 380 kg de peso bruto vehicular y sin placas de la CDMX. Antes de matricularla, pregunta qué norma de seguridad vehicular le aplica.', 'Aplica la lectura conjunta de los dos instrumentos por peso. Con 380 kg el vehículo queda en la franja que ninguno cubre, entre 350 y 400 kg.', '[F18·p01] [F20·p01]', '["c9-2","c9-5"]', 'advanced', 1, 1),
  (55, 'q10-1', 1, 10, 'mc', 'En 2025 México vendió 147,000 vehículos electrificados con 9.4 % de penetración y 21,000 unidades BEV. Una agencia afirma que la electrificación mexicana es mayoritariamente eléctrica pura. ¿Qué muestra la mezcla?', 'Evalúa la lectura de la mezcla: en 2025 el mercado mexicano creció por el HEV y no por el BEV, aunque todo se contabilice como electrificado.', '[F1·s39]', '["c10-1","c10-2"]', 'intermediate', 1, 1),
  (56, 'q10-2', 1, 10, 'mc', 'Un reporte de 2025 afirma cerca de 80,000 NEV de BYD y 70 % de cuota BEV, mientras el mismo año el mercado registra 21,000 BEV. ¿Cómo procede el analista?', 'Evalúa el control de calidad del dato: una cifra que no cierra contra el total del mercado se registra y se advierte, no se usa como firme.', '[F1·s39]', '["c10-1"]', 'intermediate', 1, 1),
  (57, 'q10-3', 1, 10, 'mc', 'Un vehículo urbano de 30 km/h y 40 kg se ofrece como no motorizado para evitar el registro. Con los umbrales de la ley de seguridad vial, ¿cómo se clasifica y qué exige?', 'Evalúa el uso de los umbrales de 25 km/h y 35 kg y el límite material de la ley: ordena el tránsito, no la seguridad del producto.', '[F19·p21] [F19·p08]', '["c10-3"]', 'intermediate', 1, 1),
  (58, 'q10-4', 1, 10, 'mc', 'Un comprador exige el certificado de batería de la NOM-194-SE-2021 antes de importar un vehículo ligero nuevo de 2,000 kg. ¿Qué responde el técnico?', 'Evalúa el alcance real de la NOM-194: su universo va de 400 a 3 857 kg y su materia son dispositivos de seguridad, no el sistema de energía.', '[F20·p01]', '["c10-4"]', 'intermediate', 1, 1),
  (59, 'q10-5', 1, 10, 'mc', 'El comité del ITZ propone un módulo NEV de 26 créditos en octavo y noveno semestre y anuncia que sus egresados podrán homologar vehículos. ¿Qué debe corregir el diseñador curricular?', 'Evalúa la distinción entre formar especialistas y homologar un vehículo, y el encaje del módulo en el rango oficial de créditos.', '[F21·p14] [F22·p01]', '["c10-6"]', 'intermediate', 1, 1),
  (60, 'q10-6', 1, 10, 'case', 'Un distribuidor de Puebla quiere vender un vehículo ligero nuevo de 380 kg de peso bruto, pero duda entre la NOM y el reglamento capitalino para revisar su seguridad. ¿Qué instrumento lo cubre y qué responde el técnico?', 'Evalúa el hueco normativo entre 350 y 400 kg y el alcance territorial del reglamento capitalino, que no rige en Puebla.', '[F18·p01] [F20·p01]', '["c10-4","c10-5"]', 'advanced', 1, 1);

INSERT INTO eval_question_options (id, question_id, option_order, option_text_es, is_correct, justification_why_es) VALUES
  (1, 1, 1, 'El NEV integra cinco rutas principales y el BEV es solo una de ellas.', 1, 'Acierta: el NEV abarca BEV, HEV, PHEV, EREV y FCEV, y reducir NEV a batería es el error frecuente.'),
  (2, 1, 2, 'El NEV se limita a los híbridos con carga externa, como PHEV y EREV.', 0, 'Confunde el alcance: el NEV incluye también rutas sin carga externa, como HEV y FCEV.'),
  (3, 1, 3, 'El NEV designa solo a los vehículos que se repostan con hidrógeno.', 0, 'Toma una sola ruta, el FCEV, como si definiera a todo el conjunto NEV.'),
  (4, 1, 4, 'El NEV exige motor de combustión, por lo que el BEV queda fuera.', 0, 'Invierte la definición: el BEV carece de motor de combustión y sí es un NEV.'),
  (5, 2, 1, 'HEV, que combina combustión y electricidad y recupera energía sin carga externa.', 1, 'Acierta: el HEV combina ambos motores, recupera energía y no admite conexión a la red eléctrica.'),
  (6, 2, 2, 'PHEV, porque alterna modo eléctrico puro e híbrido según el trayecto.', 0, 'Omite que el PHEV exige carga externa, precisamente lo que el conductor quiere evitar.'),
  (7, 2, 3, 'BEV, porque su única fuente es la batería y no quema gasolina.', 0, 'Contradice la condición: el BEV depende de la infraestructura de carga y no conserva el repostaje.'),
  (8, 2, 4, 'EREV, porque su motor de combustión genera la electricidad que necesita.', 0, 'El EREV también se carga de la red, así que sí depende de un enchufe.'),
  (9, 3, 1, 'Confunde el EREV con un híbrido paralelo: en el EREV el motor de combustión solo genera electricidad.', 1, 'Acierta: en el EREV el motor eléctrico impulsa siempre las ruedas y el de combustión solo carga la batería.'),
  (10, 3, 2, 'Acierta, porque el EREV usa ambos motores para impulsar según la velocidad.', 0, 'Describe un PHEV o un HEV, donde ambos motores pueden impulsar; el EREV no funciona así.'),
  (11, 3, 3, 'Acierta, porque el motor de combustión entrega el par máximo en carretera.', 0, 'Atribuye la tracción al motor equivocado; el de combustión nunca mueve las ruedas en un EREV.'),
  (12, 3, 4, 'Confunde el EREV con un BEV, que tampoco tiene motor de combustión.', 0, 'El error no es ese: el EREV sí lleva motor de combustión, pero solo como generador.'),
  (13, 4, 1, 'El motor de tracción, que fija el límite superior de potencia del vehículo.', 1, 'Acierta: la batería determina autonomía y el motor de tracción fija el límite superior de potencia.'),
  (14, 4, 2, 'La capacidad de la batería, porque almacena toda la energía disponible.', 0, 'Confunde capacidad con potencia: la batería define autonomía, seguridad y costo, no el techo de potencia.'),
  (15, 4, 3, 'El control electrónico, porque gestiona par, energía y protección de alta tensión.', 0, 'Gestiona par, energía y protección, pero el límite superior de potencia lo fija el motor de tracción.'),
  (16, 4, 4, 'La plataforma de 800 V, porque acelera la carga y entrega más corriente.', 0, 'La plataforma de 800 V explica la velocidad de carga, no el límite superior de potencia.'),
  (17, 5, 1, 'La plataforma de 800 V eleva la velocidad de carga y es la base física de la carga rápida.', 1, 'Acierta: la arquitectura de 800 V es la base física que permite cargar mucho más rápido.'),
  (18, 5, 2, 'Una batería de mayor capacidad, que guarda más energía para el trayecto.', 0, 'Confunde capacidad con velocidad de carga: más energía almacenada no implica cargar más rápido.'),
  (19, 5, 3, 'Un motor eléctrico más potente, que admite corriente elevada durante la carga.', 0, 'El motor fija potencia de tracción; no interviene en la velocidad de carga de la batería.'),
  (20, 5, 4, 'Un control electrónico que sustituye la carga rápida por intercambio de batería.', 0, 'Mezcla dos soluciones distintas: el intercambio de batería no es lo que habilita la plataforma de 800 V.'),
  (21, 6, 1, 'Concentrarse en el HEV, que sigue siendo la opción principal del mercado mexicano.', 1, 'Acierta: el híbrido convencional reúne la mayor parte de los electrificados vendidos en México en 2025.'),
  (22, 6, 2, 'Priorizar el BEV, porque ya supera en ventas al híbrido convencional.', 0, 'Lee mal el mix: el BEV queda muy por debajo del HEV en las cifras de 2025.'),
  (23, 6, 3, 'Apostar por el PHEV, porque es la ruta electrificada más vendida del país.', 0, 'Invierte el orden: el PHEV es la menor de las tres rutas reportadas en México.'),
  (24, 6, 4, 'Descartar el HEV, porque el 9,4 % mide solo a los vehículos eléctricos a batería.', 0, 'Confunde el alcance: el 9,4 % es la participación de todos los electrificados, no solo del BEV.'),
  (25, 7, 1, 'R×100 o R×1K, porque la escala R×10K aplica una tensión que puede dañar el diodo', 1, 'Correcta: la escala R×10K entrega una tensión que puede dañar el componente, mientras R×100 y R×1K son seguras.'),
  (26, 7, 2, 'R×10K, porque su tensión más alta permite apreciar mejor la caída de 0,7 V', 0, 'Error: R×10K no aporta precisión útil; su tensión es justamente la que daña el diodo en la prueba.'),
  (27, 7, 3, 'La escala de diodo con la polaridad invertida, porque así se mide la caída directa real', 0, 'Error: con la polaridad invertida el diodo bloquea y la lectura no muestra la caída directa de 0,7 V.'),
  (28, 7, 4, 'La escala de volts de corriente continua con el mazo energizado, porque el diodo debe medirse trabajando', 0, 'Error: la regla del módulo es no tocar nada energizado; además la lectura en volts no informa el sentido de conducción.'),
  (29, 8, 1, 'La resistencia absorbe los 3,2 V restantes y deja pasar unos 10 mA, dentro del rango del LED', 1, 'Correcta: 300 Ω toman 3,2 V y limitan la corriente cerca de 10 mA, valor adecuado para el LED.'),
  (30, 8, 2, 'No hace falta resistencia, porque el LED ya limita su propia corriente a 5 mA', 0, 'Error: el LED no se autolimita; sin resistencia la corriente se dispara y el diodo se quema.'),
  (31, 8, 3, 'El LED se quemará, porque 10 mA superan el máximo de 20 mA que admite', 0, 'Error: 10 mA está dentro del rango de 3 a 20 mA; el daño aparece solo por encima de 20 mA.'),
  (32, 8, 4, 'Hay que bajar la resistencia a 3,2 Ω para que toda la tensión caiga en el LED', 0, 'Error: confunde la caída del LED con la de la resistencia; 3,2 V es lo que debe absorber la resistencia.'),
  (33, 9, 1, 'Un MOSFET, porque conmuta por encima de 100 kHz y su tensión de entrada queda bajo 250 V', 1, 'Correcta: el MOSFET es la regla para menos de 250 V con conmutación rápida, superior a 100 kHz.'),
  (34, 9, 2, 'Un IGBT, porque su tensión de entrada superior a 400 V lo hace más seguro en cualquier caso', 0, 'Error: el IGBT se reserva para más de 400 V; aquí solo hay 200 V y se desaprovecha su ventaja en tensión.'),
  (35, 9, 3, 'Un IGBT, porque conmuta más rápido que el MOSFET y alcanza los 150 kHz exigidos', 0, 'Error: el IGBT conmuta por debajo de 25 kHz; es más lento que el MOSFET, no más rápido.'),
  (36, 9, 4, 'Un MOSFET, porque su puerta aislada por SiO2 le permite bloquear tensiones de 400 V o más', 0, 'Error: el aislamiento de puerta no fija la tensión de trabajo; para más de 400 V corresponde el IGBT.'),
  (37, 10, 1, 'Inversión, y el circuito se denomina inversor', 1, 'Correcta: pasar de CC a CA es inversión, y el bloque que la ejecuta es el inversor.'),
  (38, 10, 2, 'Rectificación, y el circuito se denomina rectificador', 0, 'Error: el rectificador hace lo contrario, pasa CA a CC; aquí la entrada ya es continua.'),
  (39, 10, 3, 'Troceado, y el circuito se denomina troceador', 0, 'Error: el troceado es una conversión CC a CC; no cambia el tipo de corriente a la salida.'),
  (40, 10, 4, 'Conversión de frecuencia, y el circuito se denomina convertidor de frecuencia', 0, 'Error: la conversión de frecuencia trabaja CA contra CA, con alterna también en la entrada.'),
  (41, 11, 1, 'Es un contactor de alta tensión, porque la H final señala AT y su mando llega del BMS', 1, 'Correcta: la H de KH identifica alta tensión, y el contactor abre o cierra por mando eléctrico del BMS.'),
  (42, 11, 2, 'Es un relé común de baja tensión, porque todos los relés del vehículo se rotulan con H', 0, 'Error: la H no es genérica; justamente distingue el relé de alta tensión del relé común.'),
  (43, 11, 3, 'Es un fusible de alta tensión, porque la H indica que su hilo se funde en la línea naranja', 0, 'Error: el fusible se identifica por su hilo fusible, no por la letra H; KH designa un contactor.'),
  (44, 11, 4, 'Es un relé de alta frecuencia, porque la H indica el régimen de conmutación del inversor', 0, 'Error: la H se refiere a alta tensión, no a alta frecuencia ni al régimen de conmutación del inversor.'),
  (45, 12, 1, 'Esperar a completar la descarga de 2 a 3 minutos antes de tocar los terminales', 1, 'Correcta: el equipo conserva carga después de medir y la descarga tarda de 2 a 3 minutos.'),
  (46, 12, 2, 'Desconectar de inmediato, porque al detener la manivela el megóhmetro queda sin tensión', 0, 'Error: detener la manivela no descarga el equipo; la carga sigue presente en los terminales.'),
  (47, 12, 3, 'Tocar los terminales solo con una mano, porque así la corriente no atraviesa el cuerpo', 0, 'Error: el módulo prohíbe tocar antes de la descarga; la precaución de una sola mano no elimina el riesgo.'),
  (48, 12, 4, 'Medir de nuevo el aislamiento con el equipo energizado para confirmar la lectura anterior', 0, 'Error: el aislamiento se mide con equipo y línea desconectados; energizado no se toca ni se mide.'),
  (49, 13, 1, 'Los 28,800 corresponden al Seagull de 305 km, que es el piso real del escalón urbano.', 0, 'Confunde modelos: el Seagull parte de 69,800 CNY y los 28,800 son del MINIEV.'),
  (50, 13, 2, 'El precio de entrada describe la gama completa, así que la unidad nueva cuesta 28,800 CNY.', 0, 'Toma el precio de entrada por precio de lista y niega la subida documentada del MINIEV.'),
  (51, 13, 3, '28,800 fue el precio de lanzamiento y hoy ronda 50,000; la versión de entrada no describe toda la gama.', 1, 'Acierta: el artículo registra el lanzamiento en 28,800 CNY y la subida a cerca de 50,000 CNY.'),
  (52, 13, 4, 'La diferencia se debe a que el MINIEV pasó de híbrido enchufable a eléctrico puro.', 0, 'Atribuye la subida a un cambio de química que el artículo no registra para el MINIEV.'),
  (53, 14, 1, 'BEV puro, porque sus 200 km eléctricos son la única fuente de tracción.', 0, 'Confunde BEV con EREV: un BEV no declara 1,000 km totales con otro sistema de apoyo.'),
  (54, 14, 2, 'PHEV, porque todo vehículo con 1,000 km totales es un híbrido enchufable.', 0, 'Equipara PHEV con EREV e ignora que el 530e, PHEV de referencia, declara unos 110 km eléctricos.'),
  (55, 14, 3, 'NEV, porque la etiqueta NEV designa exclusivamente a los eléctricos de autonomía extendida.', 0, 'Reduce NEV a una sola química cuando la etiqueta agrupa BEV y PHEV.'),
  (56, 14, 4, 'EREV, el eléctrico de autonomía extendida que declara ese par de cifras.', 1, 'Acierta: el L8 y el M9 son EREV con unos 200 km eléctricos y 1,000 km totales.'),
  (57, 15, 1, 'El ciclo de homologación declarado, porque las fichas chinas reportan autonomía CLTC.', 1, 'Acierta: comparar cifras sin verificar el ciclo declarado es el error que el módulo advierte.'),
  (58, 15, 2, 'La potencia del motor, porque define por sí sola la autonomía real del vehículo.', 0, 'Confunde prestaciones con consumo: la potencia no sustituye el dato del ciclo de homologación.'),
  (59, 15, 3, 'El precio de entrada, porque a mayor precio corresponde siempre mayor autonomía.', 0, 'Supone una regla entre precio y autonomía que el artículo no sostiene en ningún escalón.'),
  (60, 15, 4, 'El tiempo de carga de 6.5 h, porque ese valor fija los kilómetros disponibles.', 0, 'Mezcla tiempo de carga con autonomía: son datos distintos de la ficha del MINIEV.'),
  (61, 16, 1, 'No, porque sus 110 km eléctricos lo convierten en un BEV y los BEV no llevan motor térmico.', 0, 'Confunde PHEV con BEV: la autonomía eléctrica parcial no elimina el motor de combustión.'),
  (62, 16, 2, 'Sí, porque es un híbrido enchufable con motor de combustión, a diferencia de un BEV puro.', 1, 'Acierta: el 530e es PHEV, así que conserva motor térmico además de sus 110 km eléctricos.'),
  (63, 16, 3, 'No, porque un EREV solo usa generador y nunca requiere mantenimiento de combustión.', 0, 'Mezcla EREV con BEV y añade una regla de servicio que el módulo no sostiene.'),
  (64, 16, 4, 'Sí, pero solo si el cliente confirma que el auto es NEV y no un eléctrico.', 0, 'Confunde la etiqueta NEV, que incluye al PHEV, con una condición de servicio inexistente.'),
  (65, 17, 1, 'El mercado mexicano ya es mayoritariamente BEV, porque 147,000 unidades son eléctricos puros.', 0, 'Lee la electrificación como fenómeno BEV e ignora que el 76.5 % fueron HEV.'),
  (66, 17, 2, 'La penetración de 9.4 % iguala a la china de 35.7 %, por el volumen de electrificados.', 0, 'Confunde penetración con volumen: 9.4 % y 35.7 % son proporciones de mercado distintas.'),
  (67, 17, 3, 'El país se electrifica por la puerta del híbrido, con el BEV en minoría dentro de ese total.', 1, 'Acierta: el 76.5 % de HEV muestra que la electrificación mexicana no es un fenómeno BEV.'),
  (68, 17, 4, 'Los 147,000 vehículos son NEV, porque la etiqueta NEV abarca todo vehículo electrificado.', 0, 'Amplía NEV a todo electrificado, cuando la etiqueta agrupa BEV y PHEV.'),
  (69, 18, 1, 'El Seagull, porque su precio de entrada de 69,800 CNY es menor que el del MINIEV.', 0, 'Invierte la escalera: el MINIEV ronda hoy 50,000 CNY, por debajo del Seagull.'),
  (70, 18, 2, 'El Model Y, porque sus 260,000 CNY garantizan que la ruta de 100 km se cubra sin recargar.', 0, 'Paga capacidad y presupuesto que la ruta diaria no exige, sin mejorar la decisión de entrada.'),
  (71, 18, 3, 'Un EREV como el L8, porque sus 1,000 km totales eliminan la necesidad de recargar cada noche.', 0, 'Resuelve un problema que la flota no tiene y paga autonomía extendida innecesaria.'),
  (72, 18, 4, 'El MINIEV, porque sus 120 a 170 km y su velocidad máxima de 100 km/h cubren la ruta y su entrada es la más barata.', 1, 'Acierta: el uso urbano delimitado coincide con la autonomía y la velocidad máxima declaradas del MINIEV.'),
  (73, 19, 1, 'El OBC, que convierte la CA de la red en CC para el paquete.', 1, 'Es su función dentro de la cadena: acondiciona la corriente alterna de la red antes de la PDU.'),
  (74, 19, 2, 'El DC/DC, que baja 400 V a 12 V para los auxiliares.', 0, 'El DC/DC solo sostiene la red de 12 V; no convierte la CA de la red de carga.'),
  (75, 19, 3, 'La MCU, que transforma la CC del paquete en CA trifásica.', 0, 'La MCU hace lo contrario: pasa CC a CA trifásica para mover el motor de tracción.'),
  (76, 19, 4, 'El BMS, que regula la corriente que entra a cada celda.', 0, 'El BMS mide y protege celdas, pero no rectifica la corriente alterna de la red.'),
  (77, 20, 1, 'La PDU.', 1, 'Reúne esas cuatro funciones: reparto, protección, detección de fugas y precarga del MCU.'),
  (78, 20, 2, 'El BMS.', 0, 'El BMS mide celdas, calcula SOC y equilibra; no reparte alta tensión ni precarga el MCU.'),
  (79, 20, 3, 'La VCU.', 0, 'La VCU decide par y reparto de freno; no aloja fusibles ni relés de alta tensión.'),
  (80, 20, 4, 'El OBC.', 0, 'El OBC rectifica la CA de carga; no distribuye la alta tensión entre los bloques.'),
  (81, 21, 1, 'Invierte el orden de las fases que alimentan el motor.', 1, 'Al invertir la secuencia de fases el motor gira en sentido contrario sin ningún engranaje.'),
  (82, 21, 2, 'Reduce la tensión del paquete a la mitad.', 0, 'Bajar la tensión solo reduce velocidad y par; no invierte el sentido de giro.'),
  (83, 21, 3, 'Abre el reductor y cambia la relación de engranes.', 0, 'El reductor es de relación fija y no se conmuta para retroceder.'),
  (84, 21, 4, 'Conecta el motor a la red de 12 V auxiliar.', 0, 'La red de 12 V alimenta tablero y relés; no puede mover el motor de tracción.'),
  (85, 22, 1, 'El DC/DC y su salida de 12 V.', 1, 'Sin 12 V nadie cierra los relés, aunque el paquete de alta tensión esté cargado.'),
  (86, 22, 2, 'El OBC y su etapa de rectificación.', 0, 'El OBC solo interviene durante la carga; el vehículo está detenido y sin red.'),
  (87, 22, 3, 'El motor de tracción y su bobinado.', 0, 'Un motor averiado no explica que falten 12 V en el tablero.'),
  (88, 22, 4, 'El reductor y su lubricación.', 0, 'El reductor es mecánico y no participa en el mando eléctrico de los relés.'),
  (89, 23, 1, 'Por encima de 0,80 la batería no absorbe más carga.', 1, 'El BMS cancela la recuperación porque el paquete ya está demasiado lleno para recibir corriente.'),
  (90, 23, 2, 'A esa velocidad el motor no puede generar.', 0, 'El motor genera mientras gire; el problema es la aceptación de carga, no la generación.'),
  (91, 23, 3, 'El freno hidráulico anula el regenerativo.', 0, 'Los dos frenos conviven coordinados; el hidráulico no cancela la recuperación por sí solo.'),
  (92, 23, 4, 'La PDU desconecta el motor para proteger los IGBT.', 0, 'La PDU no desconecta el motor por SOC alto; la limitación la fija el BMS.'),
  (93, 24, 1, 'La resistencia aerodinámica, que a 120 km/h cuesta unas cuatro veces más que a 60.', 1, 'La aerodinámica crece con el cuadrado de la velocidad y domina el consumo en autopista.'),
  (94, 24, 2, 'El OBC, que entrega menos potencia cuando el auto circula.', 0, 'El OBC solo carga desde la red; durante la marcha no alimenta el motor.'),
  (95, 24, 3, 'El BMS, que reduce el SOC disponible a velocidades altas.', 0, 'El BMS limita corriente por protección, pero no explica la diferencia entre 60 y 120 km/h.'),
  (96, 24, 4, 'El reductor, que pierde eficiencia proporcional a la velocidad.', 0, 'El reductor tiene rendimiento prácticamente estable; la caída la produce la aerodinámica.'),
  (97, 25, 1, 'El de 355 V guarda 35,5 kWh y el de 12 V solo 1,2 kWh, porque la energía depende también del voltaje.', 1, 'Acierta: 100 Ah por 355 V dan 35,5 kWh, y la misma carga a 12 V rinde apenas 1,2 kWh.'),
  (98, 25, 2, 'Ambos guardan la misma energía, porque los 100 Ah ya la definen por completo.', 0, 'Error: confunde capacidad con energía; los Ah miden carga y la energía exige multiplicar por el voltaje.'),
  (99, 25, 3, 'El de 12 V guarda más energía, porque su menor tensión permite entregar corriente durante más tiempo.', 0, 'Error: a igual carga, bajar la tensión reduce la energía; la duración no aumenta por sí sola.'),
  (100, 25, 4, 'No pueden compararse sin conocer el C-rate máximo de cada pack.', 0, 'Error: el C-rate describe el régimen de corriente, no el contenido energético del pack.'),
  (101, 26, 1, '100 A durante 30 minutos, porque 2C duplica la corriente nominal y reduce el tiempo a la mitad.', 1, 'Acierta: la corriente es C-rate por capacidad, 2 por 50 igual a 100 A, y el tiempo es media hora.'),
  (102, 26, 2, '50 A durante 2 horas, porque el C-rate indica las horas que dura la descarga.', 0, 'Error: invierte la relación; 2C no son dos horas, sino media hora con el doble de corriente.'),
  (103, 26, 3, '25 A durante 2 horas, porque 2C equivale a la mitad de la capacidad nominal.', 0, 'Error: divide la capacidad en vez de multiplicarla; 25 A corresponden a 0,5C, no a 2C.'),
  (104, 26, 4, '100 A durante 1 hora, porque la carga del pack se conserva aunque suba la corriente.', 0, 'Error: la carga se agota antes; a 100 A los 50 Ah duran media hora, no una hora.'),
  (105, 27, 1, '95S2P, con 190 celdas, porque la serie se redondea hacia arriba y el paralelo completa la capacidad.', 1, 'Acierta: 350 entre 3,7 da 94,6 y sube a 95; las dos ramas en paralelo llevan la capacidad a 50 Ah.'),
  (106, 27, 2, '94S2P, con 188 celdas, porque 94,6 se trunca al entero inferior en el cálculo de la serie.', 0, 'Error: truncar deja el pack por debajo de la tensión pedida; la serie siempre se redondea hacia arriba.'),
  (107, 27, 3, '95S1P, con 95 celdas, porque la capacidad faltante se compensa subiendo el C-rate del pack.', 0, 'Error: el C-rate no añade capacidad; sin la segunda rama el pack se queda en 25 Ah.'),
  (108, 27, 4, '48S2P, con 96 celdas, porque cada rama en paralelo reparte la mitad de la tensión total.', 0, 'Error: confunde los papeles; el paralelo no divide tensión, la serie es la que suma tensión.'),
  (109, 28, 1, 'Fuga térmica con propagación; se contiene con BMS, separadores y barreras térmicas entre celdas.', 1, 'Acierta: identifica la fuga y su propagación, y las limita con gestión, separadores y barreras térmicas.'),
  (110, 28, 2, 'Autodescarga acelerada; se corrige equilibrando la capacidad de las ramas en paralelo.', 0, 'Error: la autodescarga es una pérdida lenta de carga, no calor autosostenido que contagia celdas.'),
  (111, 28, 3, 'Efecto Peukert; se corrige bajando el C-rate hasta recuperar la capacidad útil.', 0, 'Error: Peukert reduce la capacidad útil a alto régimen y no describe un calentamiento que se propaga.'),
  (112, 28, 4, 'Caída de tensión por resistencia interna; se corrige aumentando la sección del cableado de potencia.', 0, 'Error: esa caída explica la tensión terminal, no un calor que se propaga entre celdas vecinas.'),
  (113, 29, 1, 'Ambas cifras pueden describir la misma batería, porque la vida de ciclo solo se interpreta con su profundidad de descarga.', 1, 'Acierta: el número de ciclos aislado no informa; debe leerse junto con la profundidad de descarga usada.'),
  (114, 29, 2, 'El de 1 000 ciclos es mejor sin discusión, porque más ciclos siempre equivalen a más duración.', 0, 'Error: compara cifras obtenidas con profundidades distintas, así que el número mayor no prueba más vida.'),
  (115, 29, 3, 'El de 400 ciclos es mejor, porque descargar por completo aprovecha toda la capacidad instalada.', 0, 'Error: aprovechar la capacidad no alarga la vida; la cifra debe juzgarse con su profundidad de descarga.'),
  (116, 29, 4, 'Son equivalentes solo si ambos packs declaran la misma capacidad nominal en Ah.', 0, 'Error: igualar los Ah no iguala el régimen de descarga; la comparación exige la misma profundidad.'),
  (117, 30, 1, 'LFP para el turismo urbano y NCM/NCA para la berlina de largo alcance.', 1, 'Acierta: el LFP es seguro, barato y longevo, y el NCM/NCA aporta la máxima energía a costa de seguridad.'),
  (118, 30, 2, 'LCO para el turismo urbano y LFP para la berlina, porque el LFP es el de mayor energía por kilo.', 0, 'Error: el LCO es caro y poco seguro, y el LFP es justamente el de menor energía por kilo.'),
  (119, 30, 3, 'NCM/NCA para el turismo urbano y LFP para la berlina, porque el níquel abarata el pack.', 0, 'Error: la carrera del níquel gana energía pero exige más BMS; no prioriza costo ni vida larga.'),
  (120, 30, 4, 'LMO para ambos, porque su tensión de 3 a 4 V cubre los dos usos sin degradarse.', 0, 'Error: el LMO se degrada y no es la referencia para ninguno de los dos usos descritos.'),
  (121, 31, 1, 'Un AFE por grupo de celdas, el estándar de la industria.', 1, 'Integra la lectura de tensión por celda con precisión y ocupa poco, por eso es el estándar.'),
  (122, 31, 2, 'Un ADC dedicado por celda, por ser la opción más económica.', 0, 'El ADC por celda es preciso pero caro; el artículo lo describe como la alternativa costosa.'),
  (123, 31, 3, 'Lectura en modo común, que mantiene el error constante.', 0, 'El modo común es barato, pero su error crece y no se mantiene constante.'),
  (124, 31, 4, 'Lectura diferencial con relés, que reduce el tamaño de placa.', 0, 'La lectura diferencial con relés es precisa, pero exige una placa grande, no pequeña.'),
  (125, 32, 1, 'La señal es pequeña y hay 1 W que evacuar; hace falta amplificar y refrigerar.', 1, 'Con 100 A el shunt da solo 10 mV y disipa 1 W, así que se amplifica y se enfría.'),
  (126, 32, 2, 'Con 100 A la caída debería ser 100 mV, así que el shunt está abierto.', 0, 'Confunde la corriente con la caída: 0,1 mΩ por 100 A son 10 mV, no 100 mV.'),
  (127, 32, 3, 'El shunt no disipa potencia porque solo mide tensión.', 0, 'El shunt disipa 1 W por efecto Joule; su función es medir, no evitar la pérdida.'),
  (128, 32, 4, 'Ese calor indica que el shunt está midiendo el SOC y no la corriente.', 0, 'El shunt mide corriente por la caída I·R; el SOC se estima, no se mide con él.'),
  (129, 33, 1, 'Recalcular con la tensión de circuito abierto, medida en reposo.', 1, 'El OCV corrige la deriva del conteo de amperios-hora cuando el pack está en reposo.'),
  (130, 33, 2, 'Repetir la integración de corriente con un intervalo más corto.', 0, 'Integrar más seguido no elimina el desfase de la corriente ni la deriva acumulada.'),
  (131, 33, 3, 'Leer la tensión de carga mientras el pack sigue entregando corriente.', 0, 'La tensión de carga incluye la caída interna y no sustituye al OCV en reposo.'),
  (132, 33, 4, 'Ajustar el SOC con la temperatura de los sensores NTC.', 0, 'La temperatura influye en la celda, pero no es el método que corrige el SOC.'),
  (133, 34, 1, 'En producción domina la pasiva; la activa se reserva a reparación y gama alta.', 1, 'La ecualización pasiva es la norma de producción y la activa queda para reparación o gama alta.'),
  (134, 34, 2, 'La activa es la norma actual y la pasiva solo se usa en prototipos.', 0, 'Invierte el dato: en producción domina la pasiva y la activa es la excepción.'),
  (135, 34, 3, 'La pasiva transfiere energía entre celdas con capacitores e inductores.', 0, 'La pasiva disipa el exceso en una resistencia; la que transfiere con capacitores es la activa.'),
  (136, 34, 4, 'El balanceo elimina las diferencias de fábrica y las que causa la temperatura.', 0, 'El balanceo compensa el desbalance, pero las diferencias nacen en fábrica y se amplifican con la temperatura.'),
  (137, 35, 1, 'Confunde las escalas: el SOC se estima en horas y 10 mV es la señal normal del shunt.', 1, 'Aplica la escala de protección a la estimación y toma como falla una caída normal del shunt.'),
  (138, 35, 2, 'Ninguno: la protección y la estimación del SOC deben resolverse en milisegundos.', 0, 'La estimación pertenece a la escala de horas; solo la protección trabaja en milisegundos.'),
  (139, 35, 3, 'Solo falla en el SOC; abrir el contactor por 10 mV es una protección correcta.', 0, 'Diez milivoltios es la lectura esperada del shunt a 100 A, no una falla que justifique abrir.'),
  (140, 35, 4, 'Debe mover ambas decisiones a la escala de segundos, que es la del control.', 0, 'La escala de segundos sirve para controlar; ni la protección ni la estimación viven ahí.'),
  (141, 36, 1, 'El BMS mide por módulo y deduce el estado de las celdas; no requiere un sensor por celda.', 1, 'El Prius mide por módulo con 14 puntos de tensión y el BMS infiere el resto de las celdas.'),
  (142, 36, 2, 'Los 14 puntos son de temperatura y la tensión se toma con un solo sensor de corriente.', 0, 'Confunde magnitudes: los 14 puntos son de tensión y la temperatura usa 3 sensores.'),
  (143, 36, 3, 'Cada punto de tensión cubre una sola celda y las demás quedan sin vigilancia.', 0, 'Cada punto cubre dos módulos, no una celda; por eso el conteo no coincide con las celdas.'),
  (144, 36, 4, 'El AFE mide temperatura por celda y sustituye a los sensores del pack.', 0, 'El AFE lee tensión por celda; la temperatura se toma con NTC u otros sensores dedicados.'),
  (145, 37, 1, 'Como normal: el rango real va de 550 a 930 V y llega a 950 V.', 1, 'La lectura cae dentro del rango real de trabajo; el valor nominal es un promedio, no una constante.'),
  (146, 37, 2, 'Como falla del paquete, porque supera el nominal de 800 V.', 0, 'Confunde el valor nominal con un límite: el rango real admite hasta 930 V y 950 V.'),
  (147, 37, 3, 'Como error del multímetro, porque la AT nunca pasa de 800 V.', 0, 'La alta tensión se define hasta 800 V, pero hay modelos que la superan con holgura.'),
  (148, 37, 4, 'Como efecto de la carga rápida, que eleva el bus por encima de su diseño.', 0, 'La carga rápida no eleva el bus fuera de rango; la lectura corresponde al nivel real de operación.'),
  (149, 38, 1, 'Conseguir guantes de 1500 V, porque el margen exigido es de 1,5× el voltaje de trabajo.', 1, 'El criterio de 1,5× aplicado a 800 V obliga a 1500 V, no a 1000 V.'),
  (150, 38, 2, 'Usar los de 1000 V, porque ya superan los 800 V nominales del vehículo.', 0, 'Superar el nominal no basta: el margen de 1,5× exige 1500 V para 800 V.'),
  (151, 38, 3, 'Usar los de 1000 V y añadir una alfombra aislante de al menos 5 mm.', 0, 'La alfombra complementa el PPE, pero no corrige un guante por debajo del margen.'),
  (152, 38, 4, 'Trabajar sin guantes si el MSD ya fue retirado del pack.', 0, 'El MSD no sustituye al PPE: pueden quedar condensadores cargados en MCU, OBC y PFC.'),
  (153, 39, 1, 'El lazo de HVIL del conector, que corta la AT si no está íntegro.', 1, 'El HVIL vigila la integridad del lazo y corta la alimentación cuando un conector queda desconectado.'),
  (154, 39, 2, 'El monitoreo de aislamiento, que alarma por debajo de 100 Ω/V.', 0, 'No hay alarma de aislamiento: ese sistema mide resistencia a masa, no la continuidad del lazo.'),
  (155, 39, 3, 'El MSD, que debe retirarse para que los contactores cierren.', 0, 'El MSD se retira para dejar el sistema seguro; con él fuera no hay cierre de AT.'),
  (156, 39, 4, 'La batería de 12 V, que alimenta el motor de tracción.', 0, 'La red de 12 V alimenta auxiliares y relés; no es la causa de un lazo HVIL abierto.'),
  (157, 40, 1, 'Medir la resistencia entre la alta tensión y la masa, porque el monitor alarma bajo 100 Ω/V.', 1, 'El fallo de aislamiento no se ve: se cuantifica midiendo la resistencia entre AT y chasis.'),
  (158, 40, 2, 'Sustituir el mazo completo, ya que la alarma descarta cualquier otra causa.', 0, 'Cambiar piezas sin medir es azar: la alarma señala resistencia baja, no un mazo dañado.'),
  (159, 40, 3, 'Ignorar la alerta si desaparece al reiniciar el vehículo.', 0, 'Reiniciar no borra una fuga real; el monitor volverá a alarmar al repetir la medición.'),
  (160, 40, 4, 'Revisar solo el HVIL, que es el sistema encargado de las fugas a masa.', 0, 'El HVIL vigila la continuidad del lazo; las fugas a masa las vigila el monitoreo de aislamiento.'),
  (161, 41, 1, 'Esperar entre 5 y 10 min y verificar de nuevo por debajo de 60 V.', 1, 'Los condensadores de MCU, OBC y PFC tardan ese tiempo en descargarse; 150 V sigue siendo peligroso.'),
  (162, 41, 2, 'Tocar el bus, porque sin MSD ya no queda tensión peligrosa.', 0, 'El MSD aísla el pack, pero los condensadores conservan carga y la medición lo demuestra.'),
  (163, 41, 3, 'Reconectar el MSD para que el bus se descargue solo.', 0, 'Reconectar el MSD devuelve energía al bus en lugar de descargarlo y agrava el riesgo.'),
  (164, 41, 4, 'Esperar otros 30 segundos y medir únicamente entre positivo y negativo.', 0, 'El tiempo es insuficiente y falta medir de cada polo a chasis antes de dar por seguro.'),
  (165, 42, 1, 'Solo batería a 800 V: la carga rápida va en AT y el resto de los componentes queda en 400 V.', 1, 'La arquitectura de solo batería reserva los 800 V al pack y mantiene motor y auxiliares en 400 V.'),
  (166, 42, 2, '800 V global, porque la batería y el motor comparten el nivel de tracción.', 0, 'La global lleva motor, A/C y DC/DC a 800 V; aquí esos tres siguen en 400 V.'),
  (167, 42, 3, 'Medio 800 V, porque solo los componentes clave subieron de nivel.', 0, 'En la medio 800 V el motor y el control también suben; aquí el motor sigue en 400 V.'),
  (168, 42, 4, 'Plataforma de 400 V, porque el motor y los auxiliares trabajan en 400 V.', 0, 'La batería de 800 V con carga rápida descarta clasificarla como plataforma de 400 V.'),
  (169, 43, 1, '108, porque hay 36 módulos de 3 grupos en serie y los paralelos no se cuentan.', 1, 'Tres grupos en serie por módulo por 36 módulos dan 108 ramas; el 4P solo comparte nodo.'),
  (170, 43, 2, '432, porque se multiplican los 36 módulos por 3 series y por 4 paralelos.', 0, 'Multiplicar por los paralelos infla la cuenta: los grupos 4P se autoequilibran y no llevan rama.'),
  (171, 43, 3, '144, tomando una rama por cada celda paralela de los 36 módulos.', 0, 'Una rama por celda paralela duplica trabajo inútil; el 4P se equilibra solo en su nodo.'),
  (172, 43, 4, '36, porque se instala una resistencia por módulo del pack.', 0, 'Una por módulo ignora que cada módulo tiene tres grupos en serie que se ecualizan por separado.'),
  (173, 44, 1, 'Balanceo activo, con 1-10 A y resolución en minutos entre los grupos.', 1, 'Con corrientes de 1 a 10 A el activo resuelve en minutos lo que el pasivo tarda horas.'),
  (174, 44, 2, 'Balanceo pasivo con 47 mA, que iguala 1 Ah en unas 21 h.', 0, 'Es justo lo contrario: 21 h de espera incumplen el requisito de minutos del taller.'),
  (175, 44, 3, 'Balanceo pasivo con 50-200 mA y más resistencias en paralelo.', 0, 'Más ramas descargan más rápido pero siguen solo descargando, sin transferir energía entre grupos.'),
  (176, 44, 4, 'Balanceo activo, que cuesta de 3 a 10 veces menos que el pasivo.', 0, 'El activo cuesta de 3 a 10 veces más, no menos; el dato está invertido en la opción.'),
  (177, 45, 1, 'Cerca de 73 W de calor dentro del pack, que no tiene ventilación propia.', 1, 'Sumar 0,68 W en 108 ramas da unos 73 W que calientan el pack sin disipación adicional.'),
  (178, 45, 2, '0,68 W en total, porque las ramas comparten la misma corriente.', 0, 'El cálculo por rama no se reparte: cada una disipa su propia potencia y el total se suma.'),
  (179, 45, 3, 'Ningún calor relevante, porque el pasivo tiene 80-90 % de eficiencia.', 0, 'Esa eficiencia es del activo; el pasivo convierte todo el exceso en calor, con eficiencia del 0 %.'),
  (180, 45, 4, 'Unos 73 W que el BMS disipa abriendo los MOS de cada rama.', 0, 'Abrir los MOS corta la descarga, pero no evacua el calor ya generado dentro del pack.'),
  (181, 46, 1, 'Porque en la meseta plana del LFP un 10 % de SOC cabe en 10-20 mV y 5 mV ya confunden.', 1, 'Con la meseta plana, un error de 5 mV puede ocultar un desequilibrio real o inventar uno.'),
  (182, 46, 2, 'Porque el AFE debe medir también la corriente de 1-10 A del balanceo activo.', 0, 'El AFE mide tensión de grupo, no corriente; la cifra de amperios pertenece al balanceo activo.'),
  (183, 46, 3, 'Porque el aislamiento galvánico de 2,5 kV introduce ese error de lectura.', 0, 'El aislamiento protege entre alta y baja tensión; la precisión depende del canal de medición.'),
  (184, 46, 4, 'Porque el muestreo de 1 a 10 Hz obliga a promediar y perder resolución.', 0, 'El muestreo fija la frecuencia de lectura; la precisión exigida es un requisito aparte del AFE.'),
  (185, 47, 1, 'Un canal de medición muerto, que entrega valor fijo o 0 V al BMS.', 1, 'El módulo describe esa firma como medición muerta: el canal no sigue la tensión real del grupo.'),
  (186, 47, 2, 'Una celda agotada del grupo, que ya no acepta carga.', 0, 'Una celda agotada baja su tensión y varía; un valor fijo apunta al canal, no a la celda.'),
  (187, 47, 3, 'Una resistencia de balanceo abierta en ese grupo.', 0, 'La resistencia abierta deja de descargar y el grupo queda alto, pero la lectura seguiría variando.'),
  (188, 47, 4, 'Un MOS en corto, que descarga el grupo de forma permanente.', 0, 'El MOS en corto descarga sin control y el grupo baja de verdad, no se congela en un valor.'),
  (189, 48, 1, 'Hay una rama en corto en ese grupo; se revisa esa rama antes de culpar a la celda.', 1, 'El módulo asocia un grupo que baja solo durante la ventana con una rama en corto.'),
  (190, 48, 2, 'El balanceo no está actuando, porque el ΔV no bajó tras la ventana.', 0, 'Un grupo que baja solo sí indica actuación; el ΔV alto se debe al desequilibrio que esa rama provoca.'),
  (191, 48, 3, 'La celda de ese grupo está agotada y hay que sustituir el módulo completo.', 0, 'Sin prueba de capacidad no se declara celda agotada; el dato de la rama caliente apunta al corto.'),
  (192, 48, 4, 'El pasivo inyectó energía de más en ese grupo y lo desequilibró.', 0, 'El pasivo solo descarga; no puede inyectar energía a un grupo ni desequilibrarlo por exceso.'),
  (193, 49, 1, 'VEMEPE con placa tipo B, porque supera 25 km/h y 35 kg sin pasar de 350 kg.', 1, 'El VEMEPE cubre motorizados de más de 25 km/h y 35 kg, y la placa tipo B va de 35 a 350 kg.'),
  (194, 49, 2, 'Placa tipo A, porque todo cuadriciclo ligero se registra con esa categoría.', 0, 'La placa tipo A corresponde a menos de 35 kg y este vehículo pesa 200 kg, así que no aplica.'),
  (195, 49, 3, 'NOM-194-SE-2021, porque la norma cubre vehículos ligeros nuevos desde 200 kg.', 0, 'La NOM-194 empieza en 400 kg de peso bruto vehicular, umbral que este cuadriciclo de 200 kg no alcanza.'),
  (196, 49, 4, 'Ningún registro, porque los LSEV no tienen categoría vehicular en la CDMX.', 0, 'El reglamento capitalino sí clasifica a estos motorizados como VEMEPE, con placas tipo A o tipo B.'),
  (197, 50, 1, 'La ley es de seguridad vial y el término electromovilidad no aparece en su texto.', 1, 'La LGMSV se ordena por seguridad vial y solo usa eléctrico como calificativo, sin regular la electromovilidad.'),
  (198, 50, 2, 'La ley menciona la electromovilidad solo en sus definiciones, sin obligaciones.', 0, 'El artículo precisa que el término no aparece en el texto; eléctrico solo califica definiciones, no es lo mismo.'),
  (199, 50, 3, 'La ley fija el umbral de 350 kg del VEMEPE y por eso regula al LSEV.', 0, 'El umbral de 350 kg pertenece al reglamento de la CDMX, no a la LGMSV, que usa 25 km/h y 35 kg.'),
  (200, 50, 4, 'La ley excluye a los vehículos de más de 25 km/h, que quedan sin regulación.', 0, 'La LGMSV usa 25 km/h y 35 kg como frontera de motorización, no como exclusión de vehículos rápidos.'),
  (201, 51, 1, 'Vehículo no motorizado, porque no supera los 25 km/h ni los 35 kg del umbral.', 1, 'La frontera exige superar ambos valores; con 20 km/h y 30 kg el triciclo queda del lado no motorizado.'),
  (202, 51, 2, 'Vehículo motorizado, porque cualquier triciclo con motor eléctrico lo es.', 0, 'El criterio es el umbral de velocidad y peso, no la presencia de un motor eléctrico ni el tipo de carrocería.'),
  (203, 51, 3, 'VEMEPE, porque todo vehículo eléctrico ligero entra en esa categoría.', 0, 'El VEMEPE exige superar 25 km/h y 35 kg, y además es una regla local de la CDMX, no de todo el país.'),
  (204, 51, 4, 'Vehículo motorizado, porque sus 30 kg ya superan el límite de 35 kg.', 0, 'Confunde la comparación: 30 kg está por debajo de 35 kg, así que no cruza el umbral de peso.'),
  (205, 52, 1, 'La cuota alta no protege si el producto no evoluciona y la regla de subsidio cambia.', 1, 'El caso muestra que el apoyo externo sostiene la venta solo mientras dura y no financia la siguiente generación.'),
  (206, 52, 2, 'Una cuota superior al 60 % basta para conservar el mercado tras retirar el subsidio.', 0, 'La cuota de Zhidou era alta y aun así quebró; el artículo atribuye el fracaso al descuido tecnológico.'),
  (207, 52, 3, 'La quiebra se explica porque el subsidio se retiró a los vehículos de más de 150 km.', 0, 'Invierte la regla: en 2018 se retiró el subsidio a los vehículos con autonomía inferior a 150 km.'),
  (208, 52, 4, 'El segmento se hundió por falta de infraestructura de carga, no por el producto.', 0, 'El artículo atribuye el desenlace al descuido de la actualización tecnológica y al cambio de la regla de subsidio.'),
  (209, 53, 1, 'Triciclos, carritos de golf, pickups agrícolas, vehículos mineros y barredoras.', 1, 'El segmento se define por el uso y abarca reparto urbano, turismo, campo y mina, no solo autos pequeños.'),
  (210, 53, 2, 'Solo cuadriciclos de baja velocidad de 400 a 3 857 kg de peso bruto.', 0, 'Ese rango es el alcance de la NOM-194 y deja fuera triciclos, carritos de golf y barredoras.'),
  (211, 53, 3, 'Únicamente vehículos turísticos y autos de dos plazas con placa tipo B.', 0, 'La placa tipo B es un distintivo de la CDMX; el segmento incluye además campo, mina y barredoras.'),
  (212, 53, 4, 'Vehículos no motorizados de menos de 25 km/h y 35 kg de peso.', 0, 'Ese es el umbral de la LGMSV para lo no motorizado, no la lista de vehículos que forman el LSEV.'),
  (213, 54, 1, 'Queda en la franja sin norma, porque el VEMEPE termina en 350 kg y la NOM-194 empieza en 400 kg.', 1, 'Los 380 kg caen en la franja de 350 a 400 kg que ningún instrumento cubre técnicamente.'),
  (214, 54, 2, 'El reglamento de la CDMX, porque el VEMEPE admite vehículos de hasta 350 kg.', 0, 'El VEMEPE es una regla local de la CDMX y además su tope de 350 kg queda por debajo de 380 kg.'),
  (215, 54, 3, 'La NOM-194-SE-2021, porque toda pickup agrícola nueva entra en su alcance desde 350 kg.', 0, 'La NOM-194 arranca en 400 kg de peso bruto vehicular, así que no alcanza a un vehículo de 380 kg.'),
  (216, 54, 4, 'La LGMSV, porque fija el umbral de 25 km/h y 35 kg para clasificar el vehículo.', 0, 'La LGMSV regula seguridad vial y su umbral de motorización no sustituye una norma de seguridad vehicular.'),
  (217, 55, 1, 'Que el 76.5 % fueron HEV: la penetración crece por la puerta híbrida, no por el BEV.', 1, 'El 76.5 % de las ventas electrificadas de 2025 fueron HEV frente a 14.3 % de BEV.'),
  (218, 55, 2, 'Que el BEV domina, con el 76.5 % de las ventas electrificadas del año.', 0, 'Invierte la mezcla: el 14.3 % corresponde al BEV y el 76.5 % al HEV.'),
  (219, 55, 3, 'Que la penetración de 9.4 % ya iguala el nivel global del mercado.', 0, 'Confunde escalas: 9.4 % local queda por debajo del más de 15 % global de 2023.'),
  (220, 55, 4, 'Que los 13,700 PHEV superan en volumen a los híbridos no enchufables.', 0, 'Compara mal: los PHEV son 13,700 unidades, muy por debajo de las 112,400 HEV.'),
  (221, 56, 1, 'Registrar el dato y marcarlo como no verificable, porque no cierra con las 21,000 unidades BEV.', 1, 'El artículo pide registrar y marcar como no verificable la cifra que contradice el total BEV reportado.'),
  (222, 56, 2, 'Publicarlo como cuota oficial, ya que el reporte lo atribuye al año 2025.', 0, 'Reportar no equivale a verificar: la cifra contradice las 21,000 unidades BEV del mercado.'),
  (223, 56, 3, 'Sumar las 80,000 a las 21,000 para estimar el parque BEV nacional.', 0, 'Sumar cifras incompatibles infla el parque; una es de marca y otra del mercado total.'),
  (224, 56, 4, 'Descartar las 21,000 unidades porque proceden del reporte de mercado.', 0, 'Descarta el dato consistente y conserva el inconsistente, justo lo contrario de lo indicado.'),
  (225, 57, 1, 'Motorizado: supera los 25 km/h y los 35 kg, aunque la ley no exija nada de batería.', 1, 'Rebasa ambos umbrales de la ley; su eje es de tránsito y no toca la batería.'),
  (226, 57, 2, 'No motorizado, porque sus 40 kg quedan por debajo del límite de peso.', 0, 'El límite es 35 kg: con 40 kg ya supera el umbral que separa ambos regímenes.'),
  (227, 57, 3, 'No motorizado, porque circular a 30 km/h es una velocidad baja.', 0, 'El umbral es 25 km/h; circular a 30 km/h lo coloca del lado motorizado.'),
  (228, 57, 4, 'Motorizado, y la ley lo obliga a certificar batería y reciclaje.', 0, 'Acierta la clasificación pero inventa obligaciones: la ley no regula batería ni reciclaje.'),
  (229, 58, 1, 'Que la NOM cubre dispositivos de seguridad de 400 a 3 857 kg y no regula batería, carga ni reciclaje.', 1, 'La norma remite a UNECE y FMVSS y deja fuera batería, carga, autonomía y reciclaje.'),
  (230, 58, 2, 'Que la NOM certifica la batería, porque el vehículo entra en su rango de peso.', 0, 'Confunde el rango de peso con el alcance: entrar en peso no añade batería a la norma.'),
  (231, 58, 3, 'Que la NOM mide la autonomía y el consumo del vehículo en ciclo oficial.', 0, 'La autonomía queda explícitamente fuera del alcance de la NOM-194.'),
  (232, 58, 4, 'Que la NOM solo aplica a vehículos de menos de 400 kg de peso bruto.', 0, 'Invierte el rango: la norma aplica desde 400 kg, no por debajo de ese peso.'),
  (233, 59, 1, 'El alcance: el módulo forma especialistas y entrega prototipo a escala o banco de pruebas, no homologa.', 1, 'Los 26 créditos caben en el rango de 25 a 35, pero el alcance no incluye homologar.'),
  (234, 59, 2, 'El número de créditos: 26 excede el rango oficial de 25 a 35 de la especialidad.', 0, '26 sí cae dentro del rango: el error está en el alcance, no en los créditos.'),
  (235, 59, 3, 'El semestre: el módulo debe ubicarse antes del octavo para ser transversal.', 0, 'El artículo lo sitúa entre octavo y noveno; el problema declarado es otro.'),
  (236, 59, 4, 'La idea de especialidad: las tres carreras del ITZ ya son especialidades NEV.', 0, 'Son habilitadoras, no especialidades: ninguna estudia el vehículo eléctrico como objeto.'),
  (237, 60, 1, 'Ninguno: queda entre los 350 kg del reglamento capitalino y los 400 kg de la NOM, sin norma técnica de seguridad.', 1, 'Entre 350 y 400 kg no hay norma técnica; además el reglamento es solo de la CDMX.'),
  (238, 60, 2, 'La NOM-194, porque aplica a todo vehículo ligero nuevo que se comercialice.', 0, 'La NOM arranca en 400 kg y este vehículo queda por debajo de ese umbral.'),
  (239, 60, 3, 'El reglamento VEMEPE, con placa tipo A y licencia A1 para circular.', 0, 'Ese reglamento rige en la CDMX y su universo llega a 350 kg, no a 380 kg.'),
  (240, 60, 4, 'La ley de seguridad vial, que exige revisión de batería antes de la venta.', 0, 'La ley ordena tránsito y no exige inspección ni certificación de batería.');

INSERT INTO eval_dynamic_templates (id, template_code, course_id, module_number, title_es, prompt_pattern_es, formula_description, parameter_space_json, explanation_es, citation_anchor, author_user_id) VALUES
  (1, 'dyn-crate', 1, 5, 'Cálculo de régimen de descarga C-rate', 'Un pack de {cn} Ah entrega {i} A. ¿Cuál es su régimen de descarga en C?', 'C = I / Cn', '{"cn":[40,50,60,75,100],"c":[0.5,1,1.5,2,3]}', 'El C-rate normaliza el esfuerzo: se obtiene dividiendo la corriente entre la capacidad nominal en Ah.', '[F31·s18] [F31·s22]', 1),
  (2, 'dyn-pack-voltage', 1, 5, 'Tensión nominal de pack en serie', 'Un pack conecta {ns} celdas en serie, cada una de {cell} V nominales. ¿Cuál es la tensión nominal del pack?', 'V_pack = Ns * V_celda', '{"ns_range":[90,110],"cell_v":[3.2,3.6,3.7]}', 'En una conexión en serie las tensiones se suman; el número de celdas en serie fija la tensión nominal del pack.', '[F31·s14] [F31·s34]', 1),
  (3, 'dyn-energy', 1, 5, 'Energía almacenada en kWh a partir de V y Ah', 'Una batería de {v} V y {ah} Ah. ¿Cuánta energía almacena, en kWh?', 'E_kWh = (V * Ah) / 1000', '{"v":[48,96,355,400],"ah":[50,100,150]}', 'Capacidad en Ah no es energía: sin multiplicar por la tensión no hay kWh.', '[F31·s15]', 1),
  (4, 'dyn-range', 1, 4, 'Cálculo de autonomía por energía útil y consumo', 'Un vehículo dispone de {e} kWh útiles y consume {c} kWh cada 100 km. ¿Cuál es su autonomía aproximada?', 'Autonomia_km = (E_util / Consumo_100km) * 100', '{"e_kwh":[30,40,50],"c_kwh_100km":[12,15,18,20]}', 'La autonomía es un cálculo: energía útil disponible dividida entre el consumo por distancia.', '[F30·s24] [F30·s25]', 1),
  (5, 'dyn-balance', 1, 8, 'Regla N=S de resistencias de balanceo', 'Un pack tiene {modules} módulos en serie; cada módulo es {sPerModule}S{pPerModule}P. ¿Cuántas resistencias de balanceo necesita?', 'N_resistencias = Módulos_serie * S_por_módulo', '{"modules":[24,26,36],"sPerModule":[2,3,4],"pPerModule":[2,4]}', 'El número de resistencias de balanceo es igual al número de grupos en serie S, no al de celdas ni al de paralelos.', '[F40·s01] [F40·s02]', 1),
  (6, 'dyn-shunt', 1, 6, 'Caída de tensión en resistor shunt del BMS', 'Por un shunt de {r_mohm} mΩ circulan {i_a} A. ¿Qué caída de tensión mide el BMS?', 'V_mV = R_mOhm * I_A', '{"r_mohm":[0.1,0.2,0.5],"i_a":[50,100,200,300]}', 'El shunt aplica la ley de Ohm directa: V = I · R, convirtiendo corriente en milivoltios medibles.', '[F35·s19]', 1),
  (7, 'dyn-gloves', 1, 7, 'Tensión mínima de guantes aislantes con margen 1.5x', 'Para intervenir un sistema cuya tensión máxima es de {v_sys} V, ¿qué tensión nominal mínima deben soportar los guantes aislantes aplicando el margen de 1,5×?', 'V_guante_min = 1.5 * V_sistema', '{"v_sys":[300,400,600,800]}', 'La regla de seguridad de EPP exige un margen mínimo de 1,5 veces la tensión máxima del sistema.', '[F38·s23] [F41·s36]', 1),
  (8, 'dyn-coulomb', 1, 6, 'Variación de SOC por integración de corriente (Coulomb counting)', 'Una batería de {cn} Ah descarga {i} A constantes durante {h} h. ¿Cuántos puntos porcentuales baja el SOC?', 'Delta_SOC_pct = ((I * h) / Cn) * 100', '{"cn":[50,80,100],"i":[10,20,25],"h":[0.5,1,2]}', 'El conteo de coulombs integra los amperios-hora extraídos y los divide entre la capacidad nominal.', '[F36·s53]', 1),
  (9, 'dyn-isolation', 1, 7, 'Resistencia mínima de aislamiento por norma (100 Ω/V)', 'En un bus de alta tensión de {v_bus} V CC, ¿por debajo de qué resistencia de aislamiento ( a masa) debe dispararse la alarma del BMS según el umbral de 100 Ω/V?', 'R_min_kOhm = (V_bus * 100) / 1000', '{"v_bus":[350,400,600,800]}', 'El monitoreo de aislamiento exige al menos 100 Ω por cada voltio del sistema de alta tensión.', '[F38·s15]', 1),
  (10, 'dyn-wan', 1, 3, 'Conversión de unidades chinas 万 (wàn) a unidades', 'Un informe chino reporta {wan} 万 (wàn) unidades vendidas. ¿A cuántos vehículos equivale esa cifra?', 'Unidades = wan * 10000', '{"wan":[12,25,35,48,60]}', 'La unidad china 万 (wàn) equivale a 10 000, no a un millón; confundirla multiplica la cifra por 100.', '[F3·s17] [§12.2]', 1);

-- =============================================================================
-- 12. PLANES DE SUSCRIPCIÓN, DERECHOS DE MÓDULOS Y CUPONES (Módulo 7)
-- =============================================================================
INSERT INTO subscription_plans (id, plan_code, name_es, name_en, plan_type, billing_cycle, price_amount, currency_code, max_student_seats, max_teacher_seats, includes_offline_bundle) VALUES
  (1, 'FREE_GUEST', 'Explorador Libre / Invitado Didaktikos', 'Free Guest Explorer', 'free', 'none', 0.00, 'MXN', 1, 0, 0),
  (2, 'STUDENT_PRO', 'Alumno Individual Didaktikos Pro', 'Individual Student Pro', 'individual_student', 'monthly', 199.00, 'MXN', 1, 0, 1),
  (3, 'COURSE_PASS', 'Pase Semestral por Curso Especializado NEV', 'NEV Course Semester Pass', 'per_course', 'semester', 1490.00, 'MXN', 1, 0, 1),
  (4, 'INST_TECNM', 'Licencia Institucional Universitaria TecNM / Campus', 'Institutional University Campus License', 'institutional_university', 'semester', 45000.00, 'MXN', 150, 15, 1);

-- Entitlements: FREE_GUEST tiene preview en BEV Wiring y E-Prix; planes de pago e institucional tienen los 8 simuladores completos
INSERT INTO plan_module_entitlements (plan_id, simulator_id, course_id, access_level) VALUES
  (1, 1, 1, 'preview_only'),
  (1, 8, 1, 'preview_only');

INSERT INTO plan_module_entitlements (plan_id, simulator_id, course_id, access_level)
SELECT 2, id, 1, 'full_interactive' FROM sim_catalog;

INSERT INTO plan_module_entitlements (plan_id, simulator_id, course_id, access_level)
SELECT 3, id, 1, 'exam_and_grading' FROM sim_catalog;

INSERT INTO plan_module_entitlements (plan_id, simulator_id, course_id, access_level)
SELECT 4, id, 1, 'exam_and_grading' FROM sim_catalog;

INSERT INTO discount_coupons (id, coupon_code, description, discount_type, discount_value, max_redemptions, times_redeemed, valid_from, valid_until, is_active) VALUES
  (1, 'TECNM-COOP-2026', 'Beca 100% Convenio de Cooperación Técnica TecNM-UTS (Oficio M00.3/1166/2026)', 'percentage', 100.00, 50, 2, '2026-11-12 00:00:00.000', '2027-12-31 23:59:59.000', 1),
  (2, 'SEMINARIO-PUEBLA-50', 'Descuento 50% para participantes del Seminario en ITP Puebla', 'percentage', 50.00, 200, 1, '2026-11-18 00:00:00.000', '2027-06-30 23:59:59.000', 1);

COMMIT;
