-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- =============================================================================
-- PROYECTO: Plataforma Educativa Unificada Didaktikos & Simulador Electromovilidad
-- ARCHIVO:  04_inserts_datos_congruentes.sql
-- CONTENIDO: Datos transaccionales congruentes para los 8 módulos funcionales:
--            usuarios multi-rol, sesiones, grupos/inscripciones, versionado
--            editorial por Usuarios Mayores, intentos de examen (con respuestas
--            dinámicas e infracciones), rúbricas calificadas por Profesor
--            Evaluador, corridas y telemetría de los 4 motores de simulación,
--            gamificación Didaktikos, suscripciones/asientos universitarios,
--            pagos/CFDI, licencias GPLv3+HEUL y operación/mantenimiento.
-- AUTOR:    Copyright (C) 2026 Tomás Emmanuel Higareda Pliego
-- =============================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET time_zone = '+00:00';
USE simulador;

START TRANSACTION;

-- =============================================================================
-- 1. USUARIOS MULTI-ROL, PERFILES, DATOS SENSIBLES, PREFERENCIAS Y SESIONES
-- =============================================================================

INSERT INTO users (id, public_id, username, email, password_hash, password_algo, primary_role_hint, account_status, email_verified_at, last_login_at) VALUES
  (3,  '00000000-0000-4000-8000-000000000003', 'admin.itz', 'coord.electromovilidad@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$QWRtaW5JV FoyMDI2$8a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1', 'argon2id', 'admin_institucional', 'active', '2026-11-18 09:00:00.000', '2026-11-30 19:10:00.000'),
  (4,  '00000000-0000-4000-8000-000000000004', 'ops.mantenimiento', 'soporte.infra@didaktikos.com.mx', '$argon2id$v=19$m=65536,t=3,p=4$T3BzTWFudDIwMjY$9b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2', 'argon2id', 'mantenimiento', 'active', '2026-11-18 09:15:00.000', '2026-11-30 21:15:00.000'),
  (5,  '00000000-0000-4000-8000-000000000005', 'dr.liu.uts', 'liuxinlei@sdjtu.edu.cn', '$argon2id$v=19$m=65536,t=3,p=4$TGl1WGlubGVpVVRT$1c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3', 'argon2id', 'usuario_mayor', 'active', '2026-11-18 10:00:00.000', '2026-11-29 18:00:00.000'),
  (6,  '00000000-0000-4000-8000-000000000006', 'ing.mendez.aportador', 'elena.mendez@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$RWxlbmFNZW5kZXo$2d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4', 'argon2id', 'usuario_mayor', 'active', '2026-11-19 10:00:00.000', '2026-11-30 17:45:00.000'),
  (7,  '00000000-0000-4000-8000-000000000007', 'prof.ramirez.eval', 'carlos.ramirez@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$Q2FybG9zUmFtaXJleg$3e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5', 'argon2id', 'profesor_evaluador', 'active', '2026-11-19 11:00:00.000', '2026-11-30 20:00:00.000'),
  (8,  '00000000-0000-4000-8000-000000000008', 'prof.chen.itp', 'sofia.chen@puebla.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$U29maWFDaGVuSVRQ$4f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6', 'argon2id', 'profesor_evaluador', 'active', '2026-11-19 11:30:00.000', '2026-11-30 19:50:00.000'),
  (9,  '00000000-0000-4000-8000-000000000009', 'alumno.valeria', 'L22090145@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$VmFsZXJpYTIwMjY$5a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7', 'argon2id', 'alumno', 'active', '2026-11-20 08:30:00.000', '2026-11-30 20:40:00.000'),
  (10, '00000000-0000-4000-8000-000000000010', 'alumno.diego', 'L22090312@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$RGllZ29JU0lDMjAyNg$6b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8', 'argon2id', 'alumno', 'active', '2026-11-20 08:45:00.000', '2026-11-30 20:15:00.000'),
  (11, '00000000-0000-4000-8000-000000000011', 'alumno.ximena', 'L22220588@puebla.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$WGltZW5hSVRQMjAyNg$7c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9', 'argon2id', 'alumno', 'active', '2026-11-20 09:00:00.000', '2026-11-30 18:50:00.000'),
  (12, '00000000-0000-4000-8000-000000000012', 'alumno.marco', 'L22090774@zacatepec.tecnm.mx', '$argon2id$v=19$m=65536,t=3,p=4$TWFyY29JRU1FMjAyNg$8d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0', 'argon2id', 'alumno', 'active', '2026-11-20 09:15:00.000', '2026-11-30 16:20:00.000'),
  (13, '00000000-0000-4000-8000-000000000013', 'tutor.morales', 'roberto.morales.tutor@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$VHV0b3JNb3JhbGVz$9e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1', 'argon2id', 'tutor', 'active', '2026-11-21 12:00:00.000', '2026-11-30 14:10:00.000'),
  (14, '00000000-0000-4000-8000-000000000014', 'invitado.libre', 'visitante.libre@example.org', NULL, 'guest_none', 'invitado', 'active', NULL, '2026-11-30 12:00:00.000');

INSERT INTO user_profiles (user_id, display_name, first_name, last_name, second_last_name, avatar_url, student_enrollment_code, academic_title, bio, country_code) VALUES
  (3,  'M.A. Ricardo Salazar (Admin ITZ)', 'Ricardo', 'Salazar', 'Domínguez', 'web/vendor/didaktikos/assets/svg/simbolos/escudo-avanzado.svg', NULL, 'Coordinador Institucional TecNM-ITZ', 'Responsable de convenios y asignación de asientos institucionales en ITZ.', 'MX'),
  (4,  'Ing. Fernando Ortiz (Mantenimiento)', 'Fernando', 'Ortiz', 'Castillo', 'web/vendor/didaktikos/assets/svg/simbolos/mascota-robot-coral.svg', NULL, 'Ingeniero DevOps y Salud de Simuladores', 'Operación técnica de contenedores MariaDB, telemetría y pruebas automatizadas.', 'MX'),
  (5,  'Dr. Liu Xinlei (Ponente UTS)', 'Xinlei', 'Liu', NULL, 'web/vendor/didaktikos/assets/svg/simbolos/escudo-experto.svg', NULL, 'Catedrático de Vehículos de Nueva Energía (UTS)', 'Ponente principal del Seminario de Electromovilidad y autor de fuentes F1-F4 y F32-F49.', 'CN'),
  (6,  'M.I. Elena Méndez (Usuario Mayor)', 'Elena', 'Méndez', 'Villanueva', 'web/vendor/didaktikos/assets/svg/simbolos/escudo-experto.svg', NULL, 'Maestra en Ingeniería Automotriz / Editora Mayor', 'Aportadora de contenido, curaduría de citas [F#·s##] y ampliación de versiones didácticas.', 'MX'),
  (7,  'Dr. Carlos Ramírez (Profesor Evaluador ITZ)', 'Carlos', 'Ramírez', 'Juárez', 'web/vendor/didaktikos/assets/svg/simbolos/escudo-avanzado.svg', NULL, 'Doctor en Ingeniería Electromecánica', 'Profesor evaluador titular de grupos NEV en el Instituto Tecnológico de Zacatepec.', 'MX'),
  (8,  'Dra. Sofía Chen (Profesora Evaluadora ITP)', 'Sofía', 'Chen', 'Linares', 'web/vendor/didaktikos/assets/svg/simbolos/escudo-avanzado.svg', NULL, 'Doctora en Electrónica de Potencia', 'Profesora evaluadora sede Instituto Tecnológico de Puebla.', 'MX'),
  (9,  'Valeria Morales (Alumna IEME)', 'Valeria', 'Morales', 'Pineda', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '22090145', 'Estudiante 9º Semestre Ing. Electromecánica', 'Líder estudiantil del banco de pruebas de tren motriz y piloto E-Prix.', 'MX'),
  (10, 'Diego Hernández (Alumno ISIC)', 'Diego', 'Hernández', 'Soto', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '22090312', 'Estudiante 8º Semestre Ing. Sistemas Computacionales', 'Desarrollador de telemetría CAN y algoritmos Kalman de SOC.', 'MX'),
  (11, 'Ximena Rojas (Alumna IIND-ITP)', 'Ximena', 'Rojas', 'Aguilar', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '22220588', 'Estudiante 8º Semestre Ing. Industrial', 'Especialista en calidad automotriz IATF 16949 y cadena de suministro de celdas.', 'MX'),
  (12, 'Marco Antonio Vega (Alumno IEME)', 'Marco Antonio', 'Vega', 'Ríos', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '22090774', 'Estudiante 8º Semestre Ing. Electromecánica', 'Estudiante de módulo transversal NEV en ITZ.', 'MX'),
  (13, 'Ing. Roberto Morales (Tutor)', 'Roberto', 'Morales', 'Guzmán', 'web/vendor/didaktikos/assets/svg/simbolos/mascota-robot-golden.svg', NULL, 'Ingeniero Electricista / Tutor', 'Tutor registrado con seguimiento académico de alumnos en ITZ.', 'MX'),
  (14, 'Visitante Libre Didaktikos', 'Visitante', 'Explorador', NULL, 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', NULL, 'Invitado Público', 'Usuario libre en modo demostración.', 'MX');

INSERT INTO user_sensitive_data (user_id, curp, rfc, mobile_phone, emergency_contact_phone, tax_regime_code, postal_code, institutional_verified, verified_by_user_id, verified_at) VALUES
  (1,  'HIPT850412HMORRL09', 'HIPT850412AB1', '+527341122334', '+527341122335', '605', '62780', 1, 1, '2026-11-18 08:30:00.000'),
  (3,  'SADR790821HMORLR04', 'SADR790821CD2', '+527342233445', '+527342233446', '605', '62780', 1, 1, '2026-11-18 09:30:00.000'),
  (6,  'MEVE881103MMORNL02', 'MEVE881103EF3', '+527343344556', '+527343344557', '612', '62780', 1, 3, '2026-11-19 12:00:00.000'),
  (7,  'RAJC820315HMORMR08', 'RAJC820315GH4', '+527344455667', '+527344455668', '605', '62780', 1, 3, '2026-11-19 12:15:00.000'),
  (8,  'CELS840729MPUEHR01', 'CELS840729JK5', '+522225566778', '+522225566779', '605', '72220', 1, 1, '2026-11-19 12:30:00.000'),
  (9,  'MOPV030514MMORRR05', 'MOPV030514LM6', '+527346677889', '+527349988776', '616', '62780', 1, 7, '2026-11-20 10:00:00.000'),
  (10, 'HESD030922HMORTR03', 'HESD030922NP7', '+527347788990', '+527347788991', '616', '62780', 1, 7, '2026-11-20 10:05:00.000'),
  (11, 'ROAX031201MPUEGR07', 'ROAX031201QR8', '+522228899001', '+522228899002', '616', '72220', 1, 8, '2026-11-20 10:10:00.000'),
  (12, 'VERM030218HMORVR02', 'VERM030218ST9', '+527348899112', '+527349988776', '616', '62780', 1, 7, '2026-11-20 10:15:00.000'),
  (13, 'MOGR740610HMORBR06', 'MOGR740610UV0', '+527349988776', NULL, '612', '62780', 1, 3, '2026-11-21 13:00:00.000');

INSERT INTO user_preferences (user_id, lang_code, theme_code, dark_mode, sound_enabled, notifications_enabled, telemetry_hud_hz) VALUES
  (3,  'es', 'aquamarine', 1, 1, 1, 10),
  (4,  'es', 'coral',      1, 0, 1, 20),
  (5,  'zh', 'purple',     1, 1, 1, 10),
  (6,  'es', 'purple',     1, 1, 1, 10),
  (7,  'es', 'aquamarine', 1, 1, 1, 10),
  (8,  'en', 'aquamarine', 0, 1, 1, 10),
  (9,  'es', 'purple',     1, 1, 1, 10),
  (10, 'es', 'aquamarine', 1, 1, 1, 20),
  (11, 'es', 'coral',      0, 1, 1, 10),
  (12, 'es', 'golden',     1, 1, 1, 10),
  (13, 'es', 'sky',        0, 1, 1, 10),
  (14, 'es', 'sky',        1, 1, 0, 10);

-- Asignación multi-rol (ej. thigareda es admin_global + usuario_mayor + profesor_evaluador)
INSERT INTO user_roles (user_id, role_id, institution_id, granted_by_user_id, assignment_note) VALUES
  (1,  1, NULL, 1, 'Administrador Global y Titular del Proyecto'),
  (1,  4, 1,    1, 'Usuario Mayor autor de versiones didácticas 4b-17-18b'),
  (1,  5, 1,    1, 'Profesor Evaluador Titular en ITZ'),
  (2,  7, 1,    1, 'Cuenta demo de alumno para el seminario'),
  (3,  2, 1,    1, 'Administrador Institucional del Campus ITZ'),
  (4,  3, NULL, 1, 'Ingeniero de Mantenimiento y Operación Global'),
  (5,  4, 3,    1, 'Usuario Mayor / Ponente Principal Universidad de Transporte de Shandong'),
  (6,  4, 1,    1, 'Usuario Mayor / Curadora Editorial ITZ'),
  (6,  5, 1,    3, 'Profesora Evaluadora Adjunta en ITZ'),
  (7,  5, 1,    3, 'Profesor Evaluador Titular de Electromecánica ITZ'),
  (8,  5, 2,    1, 'Profesora Evaluadora Titular en Sede ITP Puebla'),
  (9,  7, 1,    3, 'Alumna inscrita en cohorte ITZ'),
  (10, 7, 1,    3, 'Alumno inscrito en cohorte ITZ'),
  (11, 7, 2,    8, 'Alumna inscrita en cohorte ITP Puebla'),
  (12, 7, 1,    3, 'Alumno inscrito en cohorte ITZ'),
  (13, 6, 1,    3, 'Tutor vinculado a alumnos de ITZ'),
  (14, 8, NULL, 1, 'Usuario libre / invitado');

INSERT INTO user_oauth_identities (user_id, provider, provider_subject_id, provider_email, avatar_picture_url, raw_profile_json) VALUES
  (9,  'google', '109876543210123456789', 'valeria.morales.nev@gmail.com', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '{"iss":"https://accounts.google.com","email_verified":true,"locale":"es-MX"}'),
  (10, 'google', '109876543210987654321', 'diego.hernandez.isic@gmail.com', 'web/vendor/didaktikos/assets/png/avatares/avatar-alumno-novato-sky.png', '{"iss":"https://accounts.google.com","email_verified":true,"locale":"es-MX"}');

INSERT INTO user_sessions (session_token_id, user_id, token_sha256, auth_method, ip_address, user_agent, next_redirect_path, issued_at, expires_at, last_seen_at, revoked_at, revoked_reason) VALUES
  ('30000000-0000-4000-8000-000000000001', 1,  'a1b2c3d4e5f60123456789abcdef0123456789abcdef0123456789abcdef0001', 'local_password', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0', 'hub.html', '2026-11-30 18:00:00.000', '2026-12-01 18:00:00.000', '2026-11-30 21:30:00.000', NULL, NULL),
  ('30000000-0000-4000-8000-000000000002', 2,  'a1b2c3d4e5f60123456789abcdef0123456789abcdef0123456789abcdef0002', 'demo_token',     '189.203.44.12', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0', 'web/index.html?view=batteryLab', '2026-11-30 20:30:00.000', '2026-12-01 20:30:00.000', '2026-11-30 21:10:00.000', NULL, NULL),
  ('30000000-0000-4000-8000-000000000003', 9,  'a1b2c3d4e5f60123456789abcdef0123456789abcdef0123456789abcdef0003', 'google_oauth',   '187.190.112.85', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Safari/605.1', 'web/eprix/eprix.html', '2026-11-30 20:40:00.000', '2026-12-01 20:40:00.000', '2026-11-30 21:25:00.000', NULL, NULL),
  ('30000000-0000-4000-8000-000000000004', 12, 'a1b2c3d4e5f60123456789abcdef0123456789abcdef0123456789abcdef0004', 'local_password', '187.190.112.99', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/131.0', 'eval/index.html', '2026-11-30 16:00:00.000', '2026-12-01 16:00:00.000', '2026-11-30 16:25:00.000', '2026-11-30 16:26:00.000', 'user_logout');

INSERT INTO auth_access_logs (user_id, attempted_username, event_type, auth_provider, requested_path, ip_address, user_agent, failure_code, created_at) VALUES
  (NULL, 'visitante',      'gate_redirect', 'local',  'web/index.html?view=batteryLab', '189.203.44.12', 'Mozilla/5.0 Chrome/131.0', 'no_active_session', '2026-11-30 20:29:40.000'),
  (2,    'didaktiko',      'login_success', 'local',  'web/index.html?view=batteryLab', '189.203.44.12', 'Mozilla/5.0 Chrome/131.0', NULL, '2026-11-30 20:30:00.000'),
  (9,    'alumno.valeria', 'oauth_login',   'google', 'web/eprix/eprix.html',           '187.190.112.85', 'Mozilla/5.0 Safari/605.1', NULL, '2026-11-30 20:40:00.000'),
  (12,   'alumno.marco',   'login_failed',  'local',  'eval/index.html',                '187.190.112.99', 'Mozilla/5.0 Edge/131.0',   'invalid_credentials', '2026-11-30 15:59:10.000'),
  (12,   'alumno.marco',   'login_success', 'local',  'eval/index.html',                '187.190.112.99', 'Mozilla/5.0 Edge/131.0',   NULL, '2026-11-30 16:00:00.000');

INSERT INTO notifications (user_id, notification_type, title, message, action_url, is_read, read_at) VALUES
  (9,  'achievement_unlocked', '¡Logro Oro Desbloqueado: Ingeniero Electrotérmico Nivel 3!', 'Superaste los 7 casos de validación V1-V7 en Battery Design Lab (+900 XP).', 'hub.html', 1, '2026-11-30 21:00:00.000'),
  (9,  'grade_posted',         'Práctica calificada con rúbrica (98/100)', 'El Dr. Carlos Ramírez calificó tu práctica de Battery Lab y Cableado BEV.', 'eval/index.html', 0, NULL),
  (13, 'system',               'Alerta de Tutoría: Intento anulado por infracciones', 'Tu tutorado Marco Antonio Vega acumuló 2 infracciones de integridad en la Evaluación de Conceptos.', 'eval/index.html', 0, NULL);

INSERT INTO direct_messages (sender_user_id, recipient_user_id, subject, body, is_read, read_at) VALUES
  (7, 9,  'Felicitación por validación V6 (Celda R×10)', 'Excelente análisis de la disipación de 225 W frente a 22.5 W en el Battery Design Lab, Valeria. Tu reporte quedó integrado al expediente del grupo.', 1, '2026-11-30 20:50:00.000'),
  (7, 13, 'Notificación de intento anulado de Marco Antonio Vega', 'Estimado Ing. Roberto: le informo que el intento EV-7F4K2M de Marco se anuló automáticamente al detectar cambio de pestaña y combinación de copiado. Se le habilitó una segunda oportunidad supervisada.', 0, NULL);


-- =============================================================================
-- 2. GRUPOS ACADÉMICOS, INSCRIPCIONES Y VÍNCULOS DE TUTORÍA (Módulo 2)
-- =============================================================================

INSERT INTO course_groups (id, term_id, campus_id, course_id, pinned_course_version_id, evaluator_teacher_id, group_code, name, schedule_summary, max_students, group_status) VALUES
  (1, 1, 1, 1, 3, 7, 'ITZ-NEV-2026-A', 'Grupo A · Módulo Transversal Electromovilidad ITZ', 'Lunes, Miércoles y Viernes 10:00-12:00 (Lab AT)', 35, 'in_progress'),
  (2, 2, 2, 1, 3, 8, 'ITP-SEM-2026-01', 'Cohorte Seminario Internacional TecNM-UTS (Sede Puebla)', 'Lunes a Viernes 09:00-17:00 (Intensivo Presencial)', 50, 'in_progress'),
  (3, 1, 1, 3, 5, 7, 'ITZ-CAN-2026-B', 'Grupo B · Instrumentación y Bus CAN Automotriz ITZ', 'Martes y Jueves 12:00-14:00', 30, 'in_progress');

INSERT INTO enrollments (id, group_id, student_user_id, program_id, academic_status, attempt_number, progress_pct, enrolled_at) VALUES
  (1, 1, 9,  3, 'active', 1, 96.50, '2026-11-18 12:00:00.000'),
  (2, 1, 10, 4, 'active', 1, 88.00, '2026-11-18 12:05:00.000'),
  (3, 2, 11, 5, 'active', 1, 82.00, '2026-11-18 12:10:00.000'),
  (4, 1, 12, 3, 'active', 1, 64.00, '2026-11-18 12:15:00.000'),
  (5, 1, 2,  3, 'active', 1, 75.00, '2026-11-19 09:00:00.000'),
  (6, 3, 10, 4, 'active', 1, 91.00, '2026-11-19 10:00:00.000');

INSERT INTO student_tutor_links (student_user_id, tutor_user_id, relationship_type, can_view_grades, can_receive_alerts, is_active) VALUES
  (9,  13, 'parent_guardian',  1, 1, 1),
  (12, 13, 'academic_advisor', 1, 1, 1),
  (10, 7,  'thesis_director',  1, 1, 1);


-- =============================================================================
-- 3. VERSIONADO EDITORIAL POR USUARIOS MAYORES (CURSOS Y WIKI CORREGIDOS Y AUMENTADOS)
-- =============================================================================

-- Nuevas versiones de curso elaboradas por Usuarios Mayores (Dr. Liu ID=5 e Ing. Méndez ID=6)
INSERT INTO course_versions (id, course_id, version_number, version_label, editorial_status, parent_version_id, author_user_id, reviewer_user_id, summary_es, summary_en, summary_zh, changelog_summary, citation_anchors_json, submitted_for_review_at, approved_at, published_at) VALUES
  (9,  1, 4, '2.4.0-rc1', 'approved',  3, 6, 1, 'Versión 2.4 corregida y aumentada por Usuario Mayor: incorpora banco de pruebas de aislamiento >20 MΩ (Nivel A) y protocolo de diagnóstico de balanceo en 10 min (12 h al 100%).', 'v2.4 augmented by Senior Contributor: adds >20 MOhm Level A isolation bench and 10-min balancing diagnosis.', '2.4修订版：新增A级维护>20MΩ绝缘测试与均衡故障10分钟诊断流程。', 'Ampliación del Módulo 06 y Módulo 07 con matrices de diagnóstico de resistencias abiertas y MOS en corto (§20.8).', '["[F41·s18]","[F44·s23]","[F47·s34]"]', '2026-11-30 18:30:00.000', '2026-11-30 20:00:00.000', NULL),
  (10, 1, 5, '2.5.0-draft', 'in_review', 9, 5, 1, 'Propuesta v2.5 del Dr. Liu Xinlei: añade curvas experimentales de degradación calendárica Arrhenius y protocolo de carga CC-CV en celdas prismáticas LFP de 280 Ah.', 'v2.5 proposal by Dr. Liu Xinlei: experimental Arrhenius calendar aging curves and CC-CV charging on 280Ah LFP cells.', '刘新磊博士提交的2.5版：新增280Ah磷酸铁锂日历老化实验曲线与CC-CV快充协议。', 'En revisión editorial para resolver el vacío de curva calendárica detectado en §13.2.', '["[F31·s21]","[F31·s49]","[Anexo D.2]"]', '2026-11-30 21:00:00.000', NULL, NULL);

-- Versiones aumentadas de artículos Wiki por Usuarios Mayores (f05 y f07 v1.1.0 + traducciones)
INSERT INTO wiki_article_versions (id, wiki_article_id, version_label, editorial_status, lang_code, title, didactic_summary, markdown_body, citations_json, predominant_confidence, author_user_id, reviewer_user_id, changelog_note, published_at) VALUES
  (13, 5, '1.1.0', 'published', 'es', '5 · Batería de potencia: magnitudes, químicas y mantenimiento (Edición Aumentada)', 'Reacción de intercalación, Ah frente a kWh, C-rate intensivo, comparativa de químicas y mantenimiento en tres niveles Diario/A/B.', '# 5 · Batería de potencia (Edición Aumentada v1.1)\n\n> **Resumen didáctico.** La batería guarda una reacción de intercalación ([F31·s04]). Esta versión 1.1 incorpora la norma térmica del 1 de marzo de 2025 ([F43·s07]) y el mantenimiento Nivel A con aislamiento > 20 MΩ ([F44·s23]).\n\n## Límites térmicos obligatorios 2025\n- **LFP (`LiFePO₄`):** ≤ 65 °C en carga-descarga ([F43·s07]).\n- **Ternaria (`NCM`):** ≤ 60 °C en carga-descarga ([F43·s07]).', '["[F31·s04]","[F31·s15]","[F43·s07]","[F44·s23]"]', 'A', 6, 1, 'Aumentado por M.I. Elena Méndez con límites térmicos 2025 [F43·s07] y mantenimiento Nivel A [F44·s23].', '2026-11-30 19:00:00.000'),
  (14, 7, '1.1.0', 'approved',  'es', '7 · Sistema de alta tensión, protecciones y desmontaje seguro < 36 V', 'Plataformas 400 V y 800 V, HVIL, aislamiento 100 Ω/V, PPE 1,5× y las 5 reglas de hierro y 7 líneas rojas de desmontaje del pack.', '# 7 · Sistema de alta tensión y desmontaje seguro (v1.1)\n\n> **Resumen didáctico.** Integra las normas de alta tensión ([F38·s10]) con el SOP de desmontaje y montaje del paquete ([F45·s04] [F48·s12]), adoptando el umbral estricto de taller `< 36 V`.\n\n## Cinco reglas de hierro\n1. Prohibido sin EPP ni supervisor ([F45·s04]).\n2. Prohibido sin corte, espera de 5-10 min y verificación `< 36 V` ([F45·s07]).', '["[F38·s10]","[F41·s36]","[F45·s04]","[F45·s07]","[F48·s12]"]', 'A', 5, 1, 'Aumentado por Dr. Liu Xinlei integrando el SOP de desmontaje F45/F48 y la discrepancia documentada <36V vs <60V CC.', NULL);

UPDATE wiki_articles SET published_version_id = 13 WHERE id = 5;

INSERT INTO content_reviews (user_id, target_type, course_id, wiki_article_id, simulator_id, rating_stars, review_comment, is_verified_student) VALUES
  (9,  'course',       1, NULL, NULL, 5, 'El seminario y las presentaciones didácticas 4b a 17-18b hacen súper claro cómo dimensionar y diagnosticar un VNE.', 1),
  (10, 'simulator',    NULL, NULL, 6, 5, 'El Battery Design Lab permite comprobar el punto caliente de 225 W de la celda con falla R×10 en segundos.', 1),
  (11, 'wiki_article', NULL, 5, NULL, 5, 'La actualización v1.1 con los límites térmicos de marzo 2025 (65 °C LFP vs 60 °C NCM) está impecablemente citada.', 1);


-- =============================================================================
-- 4. EXÁMENES, INTENTOS, RESPUESTAS DINÁMICAS, INFRACCIONES, RÚBRICAS Y ACTAS (Módulo 4)
-- =============================================================================

INSERT INTO eval_exams (id, exam_code, course_id, group_id, configured_by_teacher_id, title, question_count, seconds_per_question, total_seconds, composition_json, max_infractions, release_at, grade_weight_pct, max_attempts_allowed) VALUES
  (1, 'EXAM-NEV-2026-FINAL', 1, 1, 7, 'Evaluación Oficial de Conceptos de Electromovilidad (ITZ 2026-2)', 10, 16, 165, '{"mc":6,"case":2,"dynamic":2}', 2, '2026-12-17 23:59:59.000', 40.00, 3),
  (2, 'EXAM-NEV-ITP-SEM',    1, 2, 8, 'Evaluación Certificación Seminario TecNM-UTS (Sede ITP Puebla)', 10, 16, 165, '{"mc":6,"case":2,"dynamic":2}', 2, '2026-12-17 23:59:59.000', 40.00, 2),
  (3, 'EXAM-NEV-DIAG-01',    1, 1, 7, 'Evaluación Diagnóstica Liberada (Módulos 1 a 5)', 10, 16, 165, '{"mc":6,"case":2,"dynamic":2}', 2, '2026-11-25 20:00:00.000', 10.00, 3);

-- 5 intentos: 4 enviados válidamente y 1 anulado automáticamente al llegar a 2 infracciones (alumno.marco ID=12)
INSERT INTO eval_attempts (id, attempt_code, exam_id, student_user_id, enrollment_id, prng_seed, status, current_question_index, total_questions, correct_count, infractions_count, auto_score_pct, teacher_override_score_pct, teacher_feedback, reviewed_by_teacher_id, reviewed_at, started_at, deadline_at, finished_at, client_ip) VALUES
  (1, 'EV-9A4F1C', 1, 9,  1, 2489173412, 'submitted',             10, 10, 10, 0, 100.00, 100.00, 'Dominio sobresaliente de las 10 preguntas, incluyendo cálculos dinámicos de C-rate y balanceo N=S.', 7, '2026-11-30 19:00:00.000', '2026-11-30 17:10:00.000', '2026-11-30 17:12:45.000', '2026-11-30 17:12:18.000', '187.190.112.85'),
  (2, 'EV-3B8D2E', 1, 10, 2, 1845629103, 'submitted',             10, 10, 9,  0, 90.00,  92.00,  'Se otorgan +2 pts adicionales por planteamiento exacto en la revisión de la pregunta dinámica de shunt.', 7, '2026-11-30 19:15:00.000', '2026-11-30 17:20:00.000', '2026-11-30 17:22:45.000', '2026-11-30 17:22:31.000', '187.190.112.90'),
  (3, 'EV-5C1E9B', 2, 11, 3, 3190482751, 'submitted',             10, 10, 8,  1, 80.00,  80.00,  'Aprobada con 80%. Se registró 1 advertencia de pérdida de foco en la pregunta 4 (dentro del límite permitido < 2).', 8, '2026-11-30 19:30:00.000', '2026-11-30 18:00:00.000', '2026-11-30 18:02:45.000', '2026-11-30 18:02:29.000', '189.140.22.18'),
  (4, 'EV-7F4K2M', 1, 12, 4, 4019283746, 'voided_by_infractions', 5,  10, 2,  2, 0.00,   0.00,   'Intento anulado automáticamente al alcanzar maxInfractions = 2 (cambio de pestaña + intento de copiado).', 7, '2026-11-30 16:30:00.000', '2026-11-30 16:05:00.000', '2026-11-30 16:07:45.000', '2026-11-30 16:06:12.000', '187.190.112.99'),
  (5, 'EV-2D6H8P', 1, 2,  5, 1122334455, 'submitted',             10, 10, 8,  0, 80.00,  NULL,   NULL, NULL, NULL, '2026-11-30 20:35:00.000', '2026-11-30 20:37:45.000', '2026-11-30 20:37:20.000', '189.203.44.12');

-- Respuestas detalladas (muestra representativa de preguntas fijas mc, case y dinámicas parametrizadas)
INSERT INTO eval_attempt_answers (attempt_id, question_order, item_kind, question_id, dynamic_template_id, frozen_prompt_es, frozen_options_json, dynamic_params_json, correct_option_index, selected_option_index, is_correct, time_spent_ms, answered_at) VALUES
  (1, 0, 'mc', 1, NULL,
   'En la ficha de recepción de un taller se escribe NEV como sinónimo de auto eléctrico a batería. ¿Qué corrección deja la clasificación correcta?',
   '[{"text":"El NEV integra cinco rutas principales y el BEV es solo una de ellas.","why":"Acierta: el NEV abarca BEV, HEV, PHEV, EREV y FCEV."},{"text":"El NEV se limita a los híbridos con carga externa.","why":"Confunde el alcance."},{"text":"El NEV designa solo a los vehículos con hidrógeno.","why":"Toma una sola ruta."},{"text":"El NEV exige motor de combustión.","why":"Invierte la definición."}]',
   NULL, 0, 0, 1, 11400, '2026-11-30 17:10:11.400'),
  (1, 1, 'case', 6, NULL,
   'Caso de taller: un cliente en México busca electrificarse de inmediato sin instalar cargador doméstico. ¿Qué ruta y justificación corresponden?',
   '[{"text":"HEV, porque recupera energía al frenar y no requiere infraestructura de recarga externa.","why":"Acierta con la lectura del mercado mexicano [F1·s39]."},{"text":"BEV de 800 V","why":"Requiere red de carga."},{"text":"FCEV","why":"Requiere hidrogeneras."},{"text":"PHEV sin usar gasolina","why":"Requiere enchufe."}]',
   NULL, 0, 0, 1, 14200, '2026-11-30 17:10:25.600'),
  (1, 2, 'dynamic', NULL, 1,
   'Un pack de 75 Ah entrega 150 A. ¿Cuál es su régimen de descarga en C?',
   '[{"text":"1C","why":"Incorrecto: reduce el régimen a la mitad."},{"text":"2C","why":"Correcto: C-rate = corriente ÷ capacidad nominal = 150 ÷ 75."},{"text":"0,5C","why":"Incorrecto: invierte la relación."},{"text":"4C","why":"Incorrecto: duplica el régimen."}]',
   '{"cn":75,"c":2,"i":150,"seed":2489173412}', 1, 1, 1, 12800, '2026-11-30 17:10:38.400'),
  (1, 3, 'dynamic', NULL, 5,
   'Un pack tiene 36 módulos en serie; cada módulo es 3S4P. ¿Cuántas resistencias de balanceo necesita?',
   '[{"text":"108","why":"Correcto: una resistencia por grupo en serie (36 × 3 = 108); los paralelos se autoequilibran."},{"text":"36","why":"Incorrecto: cuenta módulos."},{"text":"432","why":"Incorrecto: multiplica también por los 4 paralelos."},{"text":"39","why":"Incorrecto: suma módulos y grupos."}]',
   '{"modules":36,"sPerModule":3,"pPerModule":4,"resistors":108,"seed":2489173412}', 0, 0, 1, 13100, '2026-11-30 17:10:51.500'),
  (4, 0, 'mc', 2, NULL,
   'Un conductor quiere un vehículo de nueva energía que conserve el hábito de repostar gasolina y que nunca dependa de un enchufe. ¿Qué ruta cumple esa condición?',
   '[{"text":"HEV, que combina combustión y electricidad sin carga externa.","why":"Acierta."},{"text":"PHEV","why":"Exige enchufe."},{"text":"BEV","why":"Depende de carga."},{"text":"EREV","why":"También se enchufa."}]',
   NULL, 0, 0, 1, 15000, '2026-11-30 16:05:15.000'),
  (4, 1, 'dynamic', NULL, 2,
   'Un pack conecta 100 celdas en serie, cada una de 3,2 V nominales. ¿Cuál es la tensión nominal del pack?',
   '[{"text":"320 V","why":"Correcto: 100 × 3,2 V = 320 V."},{"text":"6,4 V","why":"Usa solo 2 celdas."},{"text":"160 V","why":"Divide a la mitad."},{"text":"200 V","why":"Multiplica por 2 V."}]',
   '{"ns":100,"cell":3.2,"v":320,"seed":4019283746}', 0, 2, 0, 15900, '2026-11-30 16:05:30.900');

-- Bitácora de infracciones de integridad en exámenes
INSERT INTO eval_attempt_infractions (attempt_id, infraction_number, infraction_type, question_order, event_details, detected_at) VALUES
  (3, 1, 'window_blur',       3, 'Evento blur detectado durante 2.1 s (notificación del sistema operativo); advertencia 1/2 mostrada.', '2026-11-30 18:01:04.000'),
  (4, 1, 'visibility_hidden', 3, 'document.hidden === true (cambio de pestaña del navegador en pregunta 4); advertencia 1/2 mostrada.', '2026-11-30 16:05:48.000'),
  (4, 2, 'copy_cut_paste',    4, 'Intento de Ctrl+C / evento copy interceptado en pregunta 5; infracción 2/2 -> intento anulado automáticamente.', '2026-11-30 16:06:12.000');

-- Rúbricas y criterios de calificación para prácticas de simulación
INSERT INTO rubrics (id, rubric_code, course_id, simulator_id, title, description, max_points, created_by_teacher_id) VALUES
  (1, 'RUB-NEV-BAT-LAB', 1, 6, 'Rúbrica de Diseño Electrotérmico y Diagnóstico de Fallas (Battery Design Lab)', 'Evalúa el dimensionamiento Ns/Np (V1), el análisis térmico a distintos C-rates (V2) y la detección de punto caliente por resistencia interna R×10 (V6).', 100.00, 7),
  (2, 'RUB-NEV-WIRING',  1, 1, 'Rúbrica de Cableado de Alta/Baja Tensión y Protocolo de Seguridad BEV', 'Evalúa la conexión correcta de batería HV, contactor, fusibles, DC-DC, batería 12 V y MCU sin violar las reglas de seguridad.', 100.00, 7);

INSERT INTO rubric_criteria (id, rubric_id, criterion_order, criterion_code, title, description, weight_points) VALUES
  (1, 1, 1, 'CRIT-BAT-NSNP',   'Dimensionamiento Serie-Paralelo (V1)', 'Configura 125S1P con celdas LFP de 100 Ah logrando 400 V, 40 kWh y ~133 Wh/kg.', 35.00),
  (2, 1, 2, 'CRIT-BAT-THERM',  'Gestión Térmica y Derating (V2)',      'Justifica la diferencia de calentamiento Joule I²R entre 0.5C, 1C y 2C y elige enfriamiento líquido.', 30.00),
  (3, 1, 3, 'CRIT-BAT-FAULT',  'Diagnóstico de Celda R×10 (V6)',       'Identifica que una celda con R×10 disipa 225 W vs 22.5 W sin apenas alterar el voltaje total del pack.', 35.00),
  (4, 2, 1, 'CRIT-WIR-HV',     'Circuito de Potencia de Alta Tensión', 'Conecta correctamente polaridades HV (+ rojo / - negro) pasando por fusibles RDQ1/RDQ2 y contactor.', 40.00),
  (5, 2, 2, 'CRIT-WIR-LV12',   'Red Auxiliar de 12 V y Bobina Relé',   'Verifica que sin la batería de 12 V (DY12V) y llave (JDQKG) no se cierra el contactor de alta tensión.', 35.00),
  (6, 2, 3, 'CRIT-WIR-HARNESS','Arnés de Control y Cero Errores',      'Enlaza el arnés del MCU a pedales, palanca y tablero en el primer intento.', 25.00);


-- =============================================================================
-- 5. CORRIDAS DE SIMULADORES (BEV/HEV, BATTERY LAB, AUTONOMÍA, E-PRIX) Y TELEMETRÍA
-- =============================================================================

INSERT INTO simulation_runs (id, run_uuid, simulator_id, user_id, group_id, lesson_version_id, run_mode, completion_status, score_pct, xp_awarded, duration_ms, started_at, finished_at) VALUES
  (1, '40000000-0000-4000-8000-000000000001', 1, 9,  1, 4, 'exam_lab',        'completed',  100.00, 250, 94200,  '2026-11-30 15:00:00.000', '2026-11-30 15:01:34.200'),
  (2, '40000000-0000-4000-8000-000000000002', 5, 9,  1, 1, 'practice',        'completed',  100.00, 200, 68500,  '2026-11-30 15:10:00.000', '2026-11-30 15:11:08.500'),
  (3, '40000000-0000-4000-8000-000000000003', 6, 9,  1, 2, 'validation_case', 'completed',  100.00, 300, 125000, '2026-11-30 15:20:00.000', '2026-11-30 15:22:05.000'),
  (4, '40000000-0000-4000-8000-000000000004', 6, 10, 1, 3, 'validation_case', 'completed',  96.00,  300, 142000, '2026-11-30 15:30:00.000', '2026-11-30 15:32:22.000'),
  (5, '40000000-0000-4000-8000-000000000005', 7, 11, 2, 1, 'validation_case', 'completed',  95.00,  220, 110000, '2026-11-30 16:00:00.000', '2026-11-30 16:01:50.000'),
  (6, '40000000-0000-4000-8000-000000000006', 8, 9,  1, 7, 'competition',     'completed',  100.00, 400, 248650, '2026-11-30 18:10:00.000', '2026-11-30 18:14:08.650'),
  (7, '40000000-0000-4000-8000-000000000007', 8, 10, 1, 7, 'competition',     'completed',  94.00,  320, 253420, '2026-11-30 18:20:00.000', '2026-11-30 18:24:13.420'),
  (8, '40000000-0000-4000-8000-000000000008', 8, 12, 1, 7, 'competition',     'dnf_thermal',20.00,  50,  164200, '2026-11-30 18:30:00.000', '2026-11-30 18:32:44.200');

-- Detalles de Cableado BEV y Principios HEV Combinado
INSERT INTO sim_run_wiring_details (simulation_run_id, module_code, total_required_connections, correct_connections, wiring_errors_count, hints_used_count, validation_passed, connections_snapshot_json) VALUES
  (1, 'bevWiring',      18, 18, 0, 0, 1, '[{"from":"DLDY_1","to":"Zydcjcq_1","cable":"hv_pos"},{"from":"Zydcjcq_2","to":"DXLJQ1_2","cable":"hv_pos"},{"from":"DXLJQ1_1","to":"RDQ1_2","cable":"hv_pos"},{"from":"RDQ1_1","to":"DCDCZHQ_1","cable":"hv_pos"},{"from":"DY12V_2","to":"JDQKG_1","cable":"lv_pos"}]'),
  (2, 'hybridCombined', 7,  7,  0, 0, 1, '[{"from":" FuelTank","to":"ICE","arrow":"RSArrow"},{"from":"ICE","to":"PSD","arrow":"DLine"},{"from":"Generator","to":"HV_Bus","arrow":"LRDArrow"},{"from":"TractionMotor","to":"Wheels","arrow":"DLine"}]');

-- Detalles de Battery Design Lab (Caso V1 125S1P LFP y Caso V6 Celda R×10)
INSERT INTO sim_run_battery_details (simulation_run_id, application_profile, chemistry_id, cell_id, validation_case_id, injected_fault_id, fault_magnitude, series_ns, parallel_np, cooling_mode, ambient_temp_c, c_rate_discharge, v_pack_nominal, v_pack_terminal_min, capacity_pack_ah, energy_pack_kwh, mass_pack_kg, specific_energy_wh_kg, rint_pack_mohm, t_max_reached_c, final_soc_pct, final_soh_pct, derating_triggered, bms_highest_alarm_level, validation_passed, kpis_summary_json) VALUES
  (3, 'urbano', 5, 5, 1, NULL, NULL,    125, 1, 'liquid', 25.00, 2.00, 400.00, 386.25, 100.00, 40.00, 300.00, 133.33, 68.750, 34.20, 15.00, 99.98, 0, 0, 1, '{"case":"V1","p_2c_kw":80.0,"c_th_kj_k":270,"ua_w_k":150}'),
  (4, 'urbano', 5, 5, 6, 1,    10.0000, 125, 1, 'liquid', 25.00, 2.00, 400.00, 385.15, 100.00, 40.00, 300.00, 133.33, 73.700, 56.80, 20.00, 99.85, 1, 2, 1, '{"case":"V6","fault":"F_CELL_RINT","p_healthy_w":22.5,"p_faulty_w":225.0,"delta_t_cell_k":7.4}');

-- Detalle de Laboratorio de Autonomía (Caso V3: 400 -> 353 -> 305 km)
INSERT INTO sim_run_autonomy_details (simulation_run_id, vehicle_profile, homologation_cycle, vehicle_mass_kg, battery_capacity_kwh, usable_soc_window_pct, ambient_temp_c, road_slope_pct, active_hv_loads_json, active_lv_loads_json, auxiliary_power_total_w, consumption_wh_km, estimated_range_km, regen_recovered_kwh) VALUES
  (5, 'sedan', 'WLTC', 1650.00, 75.00, 80.00, 5.00, 0.00, '[{"code":"HV_PTC_HEATER","power_w":2850,"duty":1.0}]', '[{"code":"LV_HEAD_UNIT","power_w":20},{"code":"LV_HEADLIGHTS","power_w":40}]', 2910.00, 196.72, 305.00, 4.15);

-- Detalles de carreras E-Prix (2 carreras válidas en México y Mónaco con ledger < ±2%, y 1 DNF térmico en Dubái a 60.2 °C)
INSERT INTO sim_run_eprix_details (simulation_run_id, car_preset_id, circuit_id, prng_seed, laps_target, laps_completed, total_race_time_ms, best_lap_time_ms, finish_position, is_dnf, dnf_reason, initial_soc_pct, final_soc_pct, max_temp_c, energy_battery_out_kwh, energy_wheels_traction_kwh, energy_joule_loss_kwh, energy_regen_in_kwh, energy_ledger_error_pct, opponents_results_json) VALUES
  (6, 5, 3, 1234, 4, 4, 248650, 61200, 1, 0, 'none',               90.00, 28.40, 44.80, 11.4200, 12.1800, 1.0900, 1.8980,  0.420, '[{"preset":"sedan-ncm","pos":2,"time_ms":250110},{"preset":"sedan-nimh","pos":3,"time_ms":264800},{"preset":"sedan-plomo","pos":4,"time_ms":289400}]'),
  (7, 6, 1, 7788, 4, 4, 253420, 62450, 1, 0, 'none',               90.00, 31.10, 48.90, 10.8900, 11.5400, 1.1200, 1.8100, -0.367, '[{"preset":"sedan-lfp","pos":2,"time_ms":254900},{"preset":"sedan-nimh","pos":3,"time_ms":268100},{"preset":"sedan-plomo","pos":4,"time_ms":295000}]'),
  (8, 2, 2, 9999, 4, 2, 164200, 79800, 4, 1, 'thermal_cutoff_60c', 90.00, 49.20, 60.25,  4.5700,  4.6100, 0.7200, 0.7850,  0.547, '[{"preset":"urbano-lfp","pos":1,"time_ms":318000,"dnf":false}]');

-- Muestras temporales de telemetría (partición p2026_q4)
INSERT INTO simulation_telemetry_samples (simulation_run_id, sample_seq, elapsed_ms, voltage_v, current_a, soc_pct, temp_c, speed_kmh, power_kw, track_distance_m, derating_factor, event_flag, recorded_at) VALUES
  (4, 0, 0,      400.00, 200.00, 90.00, 25.00, NULL,  80.000, NULL,    1.000, 'fault_injected',  '2026-11-30 15:30:00.000'),
  (4, 1, 60000,  388.40, 200.00, 55.00, 46.20, NULL,  77.680, NULL,    0.916, 'derating_active', '2026-11-30 15:31:00.000'),
  (4, 2, 120000, 385.15, 140.00, 20.00, 56.80, NULL,  53.921, NULL,    0.192, 'bms_warning',     '2026-11-30 15:32:00.000'),
  (6, 0, 0,      348.80, 0.00,   90.00, 28.00, 0.00,  0.000,  0.00,    1.000, 'periodic_sample', '2026-11-30 18:10:00.000'),
  (6, 1, 61200,  336.50, 380.00, 74.20, 33.40, 218.50,127.870,4300.00, 1.000, 'lap_cross',       '2026-11-30 18:11:01.200'),
  (6, 2, 123000, 334.10, 410.00, 58.60, 38.10, 224.00,136.981,8600.00, 1.000, 'lap_cross',       '2026-11-30 18:12:03.000'),
  (6, 3, 185400, 331.80, -185.00,43.10, 41.90, 112.00,-61.383,12900.00,1.000, 'periodic_sample', '2026-11-30 18:13:05.400'),
  (6, 4, 248650, 328.90, 350.00, 28.40, 44.80, 215.00,115.115,17200.00,1.000, 'lap_cross',       '2026-11-30 18:14:08.650'),
  (8, 0, 0,      351.50, 0.00,   90.00, 38.00, 0.00,  0.000,  0.00,    1.000, 'periodic_sample', '2026-11-30 18:30:00.000'),
  (8, 1, 95000,  332.10, 240.00, 66.40, 52.40, 168.00,79.704, 5800.00, 0.482, 'derating_active', '2026-11-30 18:31:35.000'),
  (8, 2, 164200, 325.00, 0.00,   49.20, 60.25, 0.00,  0.000,  8920.00, 0.000, 'thermal_cutoff',  '2026-11-30 18:32:44.200');

-- Entregas de prácticas de laboratorio calificadas con rúbrica y actas finales
INSERT INTO lab_submissions (id, enrollment_id, rubric_id, simulation_run_id, submission_status, student_notes, evidence_payload_json, total_rubric_score, evaluator_teacher_id, teacher_general_feedback, submitted_at, graded_at) VALUES
  (1, 1, 1, 3, 'graded', 'Adjunto corrida del caso V1 (125S1P LFP, 400 V, 133.3 Wh/kg) y análisis de punto caliente V6.', '{"cases_verified":["V1","V2","V6"],"delta_t_v2_2c":36}', 98.00, 7, 'Cálculos electrotérmicos impecables y correcta interpretación del derating entre 45 °C y 60 °C.', '2026-11-30 16:00:00.000', '2026-11-30 19:20:00.000'),
  (2, 1, 2, 1, 'graded', 'Práctica de cableado físico BEV completada en 94.2 s con 0 errores y 0 pistas.', '{"connections":18,"errors":0}', 100.00, 7, 'Excelente aplicación de la secuencia 12 V -> relé -> contactor HV -> fusibles.', '2026-11-30 15:05:00.000', '2026-11-30 19:25:00.000'),
  (3, 2, 1, 4, 'graded', 'Verificación empírica del caso V6 con inyección de falla F_CELL_RINT (R×10).', '{"fault_power_w":225.0,"healthy_power_w":22.5}', 95.00, 7, 'Muy buen diagnóstico del riesgo térmico localizado en una sola celda.', '2026-11-30 16:10:00.000', '2026-11-30 19:40:00.000'),
  (4, 3, 1, 5, 'graded', 'Reporte de impacto de calefacción PTC (-24% autonomía) y A/C (-12%) en ciclo WLTC.', '{"range_base":400,"range_ac":353,"range_ptc":305}', 92.00, 8, 'Correcta multiplicación de eficiencias en cascada y análisis de ventana útil 80%.', '2026-11-30 16:30:00.000', '2026-11-30 19:45:00.000');

INSERT INTO lab_rubric_scores (lab_submission_id, criterion_id, awarded_points, teacher_comment) VALUES
  (1, 1, 35.00, 'Configuración 125S1P exacta (400 V, 100 Ah, 300 kg).'),
  (1, 2, 28.00, 'Análisis completo de salto térmico adiabático +9/+18/+36 K.'),
  (1, 3, 35.00, 'Demuestra numéricamente los 225 W en la celda con R×10.'),
  (2, 4, 40.00, 'Polaridad HV sin errores.'),
  (2, 5, 35.00, 'Secuencia de enclavamiento de 12 V perfecta.'),
  (2, 6, 25.00, 'Arnés de MCU completo al primer intento.'),
  (3, 1, 35.00, 'Parámetros nominales correctos.'),
  (3, 2, 27.00, 'Buena gráfica de derating.'),
  (3, 3, 33.00, 'Diagnóstico de alarma BMS nivel 2 documentado.'),
  (4, 1, 33.00, 'Cálculo energético correcto.'),
  (4, 2, 29.00, 'Comparación PTC vs Bomba de calor clara.'),
  (4, 3, 30.00, 'Buenas conclusiones de taller.');

INSERT INTO final_grade_records (enrollment_id, exams_average_score, labs_rubric_average_score, simulators_completion_score, final_weighted_grade, passed, acta_folio, approved_by_teacher_id, teacher_final_observations) VALUES
  (1, 100.00, 99.00, 100.00, 99.50, 1, 'ACTA-ITZ-NEV-2026-001', 7, 'Acreditada con excelencia académica. Candidata a instructora adjunta del banco de tren motriz.'),
  (2, 92.00,  95.00, 96.00,  94.20, 1, 'ACTA-ITZ-NEV-2026-002', 7, 'Acreditado con desempeño destacado en simulación y BMS.'),
  (3, 80.00,  92.00, 90.00,  86.80, 1, 'ACTA-ITP-SEM-2026-001', 8, 'Acreditada satisfactoriamente en la sede Puebla.'),
  (4, 0.00,   70.00, 60.00,  40.00, 0, 'ACTA-ITZ-NEV-2026-003', 7, 'No acreditado en primera vuelta por anulación de examen (2 infracciones); pendiente examen de segunda oportunidad.');


-- =============================================================================
-- 6. ESTADO DE GAMIFICACIÓN DIDAKTIKOS, PARTIDAS GUARDADAS Y CUADRO DE HONOR (Módulo 6)
-- =============================================================================

INSERT INTO user_gamification_state (user_id, current_rank_id, current_level, total_xp_points, spendable_coins, current_streak_days, best_streak_days, last_activity_date) VALUES
  (1,  5, 25, 18500, 4200, 14, 14, '2026-11-30'),
  (2,  1, 3,  850,   300,  3,  5,  '2026-11-30'),
  (6,  5, 19, 12400, 2900, 10, 12, '2026-11-30'),
  (9,  5, 16, 10850, 2450, 12, 12, '2026-11-30'),
  (10, 4, 12, 7420,  1680, 9,  9,  '2026-11-30'),
  (11, 3, 8,  4350,  980,  6,  7,  '2026-11-30'),
  (12, 2, 4,  1450,  210,  2,  4,  '2026-11-30');

INSERT INTO gamification_xp_ledger (user_id, source_type, reference_id, xp_delta, coins_delta, reason_es) VALUES
  (9,  'simulation_run',       1, 250, 50,  'Cableado físico BEV completado sin errores'),
  (9,  'simulation_run',       3, 300, 60,  'Caso de validación V1 superado en Battery Design Lab'),
  (9,  'simulation_run',       6, 400, 100, '1er lugar en E-Prix Ciudad de México (Sedán LFP)'),
  (9,  'exam_completed',       1, 500, 120, '100% en Evaluación Oficial de Conceptos NEV'),
  (9,  'achievement_unlocked', 6, 900, 250, 'Logro Nivel 3 (Oro): Ingeniero Electrotérmico'),
  (10, 'simulation_run',       4, 300, 60,  'Diagnóstico de celda R×10 (Caso V6)'),
  (10, 'simulation_run',       7, 320, 80,  '1er lugar en E-Prix de Mónaco (Sedán NCM)'),
  (11, 'simulation_run',       5, 220, 45,  'Validación de autonomía V3 con cargas auxiliares');

INSERT INTO user_achievements (user_id, achievement_id, simulation_run_id, unlocked_at) VALUES
  (9,  1,  1,    '2026-11-28 14:00:00.000'),
  (9,  2,  2,    '2026-11-29 16:00:00.000'),
  (9,  3,  2,    '2026-11-29 16:05:00.000'),
  (9,  4,  3,    '2026-11-30 15:22:05.000'),
  (9,  5,  3,    '2026-11-30 15:25:00.000'),
  (9,  6,  3,    '2026-11-30 15:30:00.000'),
  (9,  7,  6,    '2026-11-30 18:14:08.650'),
  (9,  10, NULL, '2026-11-30 17:12:18.000'),
  (9,  11, NULL, '2026-11-30 17:12:18.000'),
  (9,  12, NULL, '2026-11-30 19:25:00.000'),
  (10, 4,  4,    '2026-11-30 15:32:22.000'),
  (10, 5,  4,    '2026-11-30 15:32:22.000'),
  (10, 7,  7,    '2026-11-30 18:24:13.420'),
  (10, 10, NULL, '2026-11-30 17:22:31.000'),
  (10, 11, NULL, '2026-11-30 17:22:31.000'),
  (11, 7,  NULL, '2026-11-29 19:00:00.000'),
  (11, 10, NULL, '2026-11-30 18:02:29.000');

INSERT INTO timed_challenges (id, challenge_code, simulator_id, title_es, description_es, target_rules_json, xp_reward, starts_at, ends_at, is_active) VALUES
  (1, 'CHAL-DUBAI-NO-DERATE', 8, 'Reto Térmico de Dubái (38 °C ambiente)', 'Completa las 4 vueltas en el circuito de Dubái con plataforma Camioneta o Sedán manteniendo T_max < 52 °C y ledger dentro de ±1.5%.', '{"circuit":"dubai","max_temp_c":52.0,"is_dnf":0,"max_ledger_error":1.5}', 500, '2026-11-25 00:00:00.000', '2026-12-17 23:59:59.000', 1),
  (2, 'CHAL-V6-HOTSPOT-60S',  6, 'Diagnóstico Rápido de Celda R×10 en < 60 s', 'Configura el pack 125S1P, inyecta la falla F_CELL_RINT y localiza la potencia disipada de 225 W en menos de 60 segundos.', '{"case":"V6","max_duration_ms":60000}', 350, '2026-11-25 00:00:00.000', '2026-12-17 23:59:59.000', 1);

INSERT INTO challenge_participations (challenge_id, user_id, simulation_run_id, status, achieved_score, completed_at) VALUES
  (1, 9,  6, 'completed', 98.50, '2026-11-30 18:15:00.000'),
  (2, 10, 4, 'completed', 96.00, '2026-11-30 15:32:22.000'),
  (1, 12, 8, 'failed',    20.00, '2026-11-30 18:32:44.200');

INSERT INTO saved_game_sessions (user_id, simulator_id, slot_number, slot_title, session_state, progress_pct, saved_state_json) VALUES
  (9,  8, 1, 'Campeonato E-Prix · Ronda 3/4 (Paul Ricard pendiente)', 'in_progress', 75.00, '{"preset":"sedan-lfp","completed_circuits":["monaco","dubai","mexico"],"next_circuit":"paul-ricard","points":75,"seed":1234}'),
  (10, 6, 1, 'Diseño Pack Autobús Urbano 325 kWh / 600 V LFP 280 Ah', 'in_progress', 60.00, '{"app":"bus","chem":"LFP","cell":"PRISM_LFP_280","ns":188,"np":2,"cooling":"liquid","t_amb":30}'),
  (2,  1, 1, 'Nueva partida de Cableado Físico BEV',                  'new_game',    0.00,  '{"module":"bevWiring","placed_cables":[],"hints_used":0}');

INSERT INTO leaderboard_snapshots (period_type, period_key, institution_id, user_id, rank_position, xp_points, medals_count) VALUES
  ('monthly', '2026-11', 1, 9,  1, 10850, 10),
  ('monthly', '2026-11', 1, 10, 2, 7420,  5),
  ('monthly', '2026-11', 2, 11, 1, 4350,  2),
  ('monthly', '2026-11', 1, 12, 3, 1450,  0),
  ('monthly', '2026-11', 1, 2,  4, 850,   0);


-- =============================================================================
-- 7. SUSCRIPCIONES, ASIENTOS UNIVERSITARIOS, COMPRAS, PAGOS, CFDI Y LICENCIAS (Módulo 7)
-- =============================================================================

INSERT INTO subscriptions (id, subscription_uuid, plan_id, subscriber_user_id, institution_id, status, contracted_student_seats, contracted_teacher_seats, starts_at, ends_at, auto_renew) VALUES
  (1, '50000000-0000-4000-8000-000000000001', 4, 3, 1, 'active', 150, 15, '2026-08-15 00:00:00.000', '2027-02-15 23:59:59.000', 1),
  (2, '50000000-0000-4000-8000-000000000002', 4, 8, 2, 'active', 150, 15, '2026-11-15 00:00:00.000', '2027-05-15 23:59:59.000', 1),
  (3, '50000000-0000-4000-8000-000000000003', 2, 9, NULL, 'active', 1, 0, '2026-11-01 00:00:00.000', '2026-12-01 23:59:59.000', 1);

INSERT INTO institutional_license_seats (subscription_id, assigned_user_id, seat_role, seat_status, assigned_by_user_id) VALUES
  (1, 1,  'teacher', 'active', 3),
  (1, 6,  'teacher', 'active', 3),
  (1, 7,  'teacher', 'active', 3),
  (1, 9,  'student', 'active', 3),
  (1, 10, 'student', 'active', 3),
  (1, 12, 'student', 'active', 3),
  (1, 2,  'student', 'active', 3),
  (2, 8,  'teacher', 'active', 1),
  (2, 11, 'student', 'active', 8);

INSERT INTO purchase_orders (id, order_folio, buyer_user_id, institution_id, subscription_id, coupon_id, order_status, subtotal_amount, discount_amount, tax_iva_amount, total_amount, currency_code) VALUES
  (1, 'ORD-2026-ITZ-0001', 3,  1,    1,    NULL, 'paid', 38793.10, 0.00,   6206.90, 45000.00, 'MXN'),
  (2, 'ORD-2026-ITP-0002', 8,  2,    2,    2,    'paid', 38793.10, 19396.55, 3103.45, 22500.00, 'MXN'),
  (3, 'ORD-2026-STD-0003', 9,  NULL, NULL, NULL, 'paid', 818.10,   0.00,   130.90,  949.00,   'MXN');

INSERT INTO purchase_order_items (order_id, store_item_id, plan_id, description, quantity, unit_price, line_total) VALUES
  (1, NULL, 4, 'Licencia Institucional Universitaria TecNM / Campus ITZ (150 alumnos / 15 docentes)', 1, 38793.10, 38793.10),
  (2, NULL, 4, 'Licencia Institucional Universitaria TecNM / Campus ITP Puebla (Beca 50% Seminario)', 1, 38793.10, 38793.10),
  (3, 2, NULL, 'Mascota Robot Dorado Ed. Seminario ITP', 1, 85.34, 85.34),
  (3, 4, NULL, 'Kit Didáctico Arduino + Transceptor CAN MCP2515', 1, 732.76, 732.76);

INSERT INTO payments (id, order_id, payment_gateway, gateway_transaction_ref, payment_method_type, payment_status, amount_paid, currency_code, card_last4, paid_at) VALUES
  (1, 1, 'spei_transfer', 'SPEI-BANXICO-20261118-8849201', 'spei',           'succeeded', 45000.00, 'MXN', NULL,   '2026-11-18 14:22:00.000'),
  (2, 2, 'spei_transfer', 'SPEI-BANXICO-20261119-9930144', 'spei',           'succeeded', 22500.00, 'MXN', NULL,   '2026-11-19 11:10:00.000'),
  (3, 3, 'stripe',        'pi_3QRed8Didaktikos2026Nev991', 'card_tokenized', 'succeeded', 949.00,   'MXN', '4242', '2026-11-28 19:05:00.000');

INSERT INTO invoices (id, payment_id, invoice_folio, cfdi_uuid, receiver_rfc, receiver_legal_name, receiver_tax_regime, cfdi_use_code, xml_url, pdf_url, issued_at) VALUES
  (1, 1, 'FAC-DDK-2026-0101', '60000000-0000-4000-8000-000000000101', 'TNM140723G7A', 'TECNOLOGICO NACIONAL DE MEXICO (ITZ)', '603', 'G03', '/facturas/2026/FAC-DDK-2026-0101.xml', '/facturas/2026/FAC-DDK-2026-0101.pdf', '2026-11-18 14:30:00.000'),
  (2, 2, 'FAC-DDK-2026-0102', '60000000-0000-4000-8000-000000000102', 'TNM140723P8B', 'TECNOLOGICO NACIONAL DE MEXICO (ITP)', '603', 'G03', '/facturas/2026/FAC-DDK-2026-0102.xml', '/facturas/2026/FAC-DDK-2026-0102.pdf', '2026-11-19 11:20:00.000'),
  (3, 3, 'FAC-DDK-2026-0103', '60000000-0000-4000-8000-000000000103', 'MOPV030514LM6', 'VALERIA MORALES PINEDA',               '616', 'S01', '/facturas/2026/FAC-DDK-2026-0103.xml', '/facturas/2026/FAC-DDK-2026-0103.pdf', '2026-11-28 19:10:00.000');

-- Registro contractual de adhesión a licencia híbrida GPLv3 + HEUL v1.0 y cesión Art. 109 LFDA
INSERT INTO license_agreements_log (user_id, spdx_identifier, agreement_type, related_course_version_id, related_wiki_version_id, agreement_text_sha256, ip_address, accepted_at) VALUES
  (1,  'GPL-3.0-only AND LicenseRef-HEUL-1.0', 'institutional_non_appropriation_art83', 3,  NULL, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '127.0.0.1',      '2026-11-18 08:00:00.000'),
  (5,  'GPL-3.0-only AND LicenseRef-HEUL-1.0', 'contributor_public_domain_lfda_art109', 10, 14,   'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '202.194.15.88',  '2026-11-19 10:00:00.000'),
  (6,  'GPL-3.0-only AND LicenseRef-HEUL-1.0', 'contributor_public_domain_lfda_art109', 9,  13,   'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '187.190.112.10', '2026-11-19 10:05:00.000'),
  (9,  'GPL-3.0-only AND LicenseRef-HEUL-1.0', 'end_user_adhesion_heul_v1',             3,  NULL, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '187.190.112.85', '2026-11-20 08:30:00.000'),
  (10, 'GPL-3.0-only AND LicenseRef-HEUL-1.0', 'end_user_adhesion_heul_v1',             3,  NULL, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '187.190.112.90', '2026-11-20 08:45:00.000');


-- =============================================================================
-- 8. OPERACIÓN, MANTENIMIENTO, SALUD DE MÓDULOS, FEATURE FLAGS Y AUDITORÍA (Módulo 8)
-- =============================================================================

INSERT INTO maintenance_tickets (id, ticket_code, reported_by_user_id, assigned_to_user_id, simulator_id, category, priority, status, subject, description, resolution_notes, resolved_at) VALUES
  (1, 'MNT-2026-0001', 6,  4, 6, 'citation_discrepancy',  'high',   'resolved', 'Corrección de unidades en supercondensador (Wh/kg vs kWh/kg)', 'El material original chino indicaba kWh/kg para la densidad del supercondensador en Anexo D.5.', 'Corregido en battery_data.js y Conocimiento_acumulado.md (§3.6 y Anexo D.5) a 5-10 Wh/kg.', '2026-11-29 18:00:00.000'),
  (2, 'MNT-2026-0002', 7,  4, 8, 'simulator_physics_bug', 'medium', 'resolved', 'Importador multiruta para E-Prix desde web/index.html y web/eprix/eprix.html', 'import() relativo fallaba al invocarse desde rutas con distinta profundidad.', 'Implementado tryImports(./eprix/, eprix/, ../eprix/) documentado en §21.6.', '2026-11-29 22:00:00.000'),
  (3, 'MNT-2026-0003', 10, 4, 6, 'infrastructure_db',     'medium', 'in_progress', 'Automatización de purga/archivado de particiones de telemetría > 90 días', 'Configurar evento programado para rotar particiones trimestrales de simulation_telemetry_samples.', 'Particiones p2026_q4, p2027_q1 y p2027_q2 creadas; script de rotación en validación.', NULL);

INSERT INTO maintenance_windows (id, window_code, title, description, affected_modules_json, status, scheduled_start_at, scheduled_end_at, created_by_user_id) VALUES
  (1, 'WIN-2026-11-30', 'Despliegue inicial de arquitectura MariaDB 12.3.4 (simulador)', 'Creación de las 64 tablas, 5 vistas analíticas y carga de catálogos Anexo D y banco de evaluación.', '["database_simulador","api_auth","api_eval"]', 'completed', '2026-11-30 21:30:00.000', '2026-11-30 22:30:00.000', 4),
  (2, 'WIN-2026-12-18', 'Cierre de actas y liberación global de resultados de evaluación (releaseAt)', 'Ventana posterior a la fecha de liberación 2026-12-17T23:59:59-06:00 para respaldo de cierre del seminario.', '["eval_module","report_cards"]', 'scheduled', '2026-12-18 06:00:00.000', '2026-12-18 07:00:00.000', 4);

INSERT INTO system_health_checks (simulator_id, check_suite, health_status, assertions_passed, assertions_failed, latency_ms, report_details_json, checked_at) VALUES
  (NULL, 'verify_site_static',        'healthy', 48, 0, 310,  '{"script":"tools/verify-site.mjs","i18n_langs":["es","en","zh"],"wiki_articles":12}', '2026-11-30 18:05:00.000'),
  (NULL, 'audit_citations',           'healthy', 60, 0, 185,  '{"script":"tools/audit-citations.mjs","sources_checked":"F1..F50","broken_anchors":0}', '2026-11-30 18:05:10.000'),
  (6,    'battery_validation_v1_v7',  'healthy', 7,  0, 420,  '{"script":"tests/battery_validation.test.mjs","cases":["V1","V2","V3","V4","V5","V6","V7"]}', '2026-11-30 18:05:20.000'),
  (8,    'eprix_physics_tests',       'healthy', 16, 0, 540,  '{"suite":"web/eprix/tests/*.test.mjs","presets_calibrated":16,"max_ledger_error_pct":0.65}', '2026-11-30 18:05:30.000'),
  (NULL, 'browser_test_e2e',          'healthy', 32, 0, 4850, '{"script":"tools/browser-test.mjs","js_exceptions":0,"gate_verified":true}', '2026-11-30 18:06:00.000');

INSERT INTO feature_flags (flag_key, description, is_enabled, rollout_rules_json, updated_by_user_id) VALUES
  ('auth.server_side_sessions',    'Habilita validación de sesión contra MariaDB (user_sessions) manteniendo fallback local offline.', 1, '{"mode":"hybrid_offline_compatible"}', 4),
  ('auth.google_oauth_gis',        'Habilita botón Continuar con Google con carga diferida bajo demanda.', 1, '{"require_verified_jwt_in_api":true}', 4),
  ('eval.strict_anti_cheat',       'Anula el intento a la 2da infracción (visibilitychange, blur, copy/paste, contextmenu).', 1, '{"max_infractions":2}', 7),
  ('eval.deferred_release_gate',   'Oculta calificación y justificaciones why hasta que UTC >= release_at.', 1, '{"release_at":"2026-12-17T23:59:59-06:00"}', 7),
  ('sim.telemetry_batch_sync',     'Envía muestras submuestreadas (1-2 Hz y alarmas BMS) a simulation_telemetry_samples.', 1, '{"max_hz":2,"include_bms_events":true}', 4),
  ('eprix.experimental_lto_chem',  'Habilita química experimental LTO en laboratorio avanzado E-Prix.', 0, '{"allowed_roles":["admin_global","usuario_mayor","profesor_evaluador"]}', 4);

INSERT INTO schema_migrations_log (migration_version, script_filename, checksum_sha256, backup_file_reference, executed_by, execution_time_ms, status) VALUES
  ('2026.11.30.001_ddl_base',      '02_ddl_schema_didaktikos_mariadb.sql', '7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b', 'pre_deploy_empty_schema_check.sql', 'superUsuario@localhost', 850, 'applied'),
  ('2026.11.30.002_seed_catalogs', '03_inserts_catalogos.sql',             '8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c', 'pre_deploy_empty_schema_check.sql', 'superUsuario@localhost', 620, 'applied'),
  ('2026.11.30.003_seed_data',     '04_inserts_datos_congruentes.sql',     '9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d', 'pre_deploy_empty_schema_check.sql', 'superUsuario@localhost', 410, 'applied');

INSERT INTO audit_logs (actor_user_id, actor_role_code, action_code, target_table, target_record_id, before_state_json, after_state_json, ip_address, user_agent) VALUES
  (1, 'admin_global',       'COURSE_VERSION_PUBLISHED', 'course_versions',       '3',  '{"version_label":"2.0.0","editorial_status":"published"}', '{"version_label":"2.3.0","editorial_status":"published","sources_added":["F43","F44","F45","F46","F47","F48","F49","F50"]}', '127.0.0.1', 'Mozilla/5.0 Chrome/131.0'),
  (6, 'usuario_mayor',      'WIKI_VERSION_PUBLISHED',   'wiki_article_versions', '13', '{"version_label":"1.0.0"}', '{"version_label":"1.1.0","added_citations":["[F43·s07]","[F44·s23]"]}', '187.190.112.10', 'Mozilla/5.0 Chrome/131.0'),
  (7, 'profesor_evaluador', 'EXAM_ATTEMPT_VOIDED',      'eval_attempts',         '4',  '{"status":"in_progress","infractions_count":1}', '{"status":"voided_by_infractions","infractions_count":2,"auto_score_pct":0}', '187.190.112.99', 'System Anti-Cheat Guard'),
  (7, 'profesor_evaluador', 'GRADE_OVERRIDE_APPLIED',   'eval_attempts',         '2',  '{"auto_score_pct":90.00,"teacher_override_score_pct":null}', '{"auto_score_pct":90.00,"teacher_override_score_pct":92.00}', '187.190.112.25', 'Mozilla/5.0 Chrome/131.0'),
  (3, 'admin_institucional','INSTITUTIONAL_SEATS_SYNC', 'subscriptions',         '1',  '{"active_student_seats":0,"active_teacher_seats":0}', '{"active_student_seats":4,"active_teacher_seats":3,"institution":"ITZ"}', '187.190.112.15', 'Mozilla/5.0 Chrome/131.0');

COMMIT;
