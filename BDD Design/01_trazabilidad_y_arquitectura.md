# Matriz de Trazabilidad Sitio → Base de Datos y Arquitectura Relacional (MariaDB)

> **Proyecto:** Plataforma Educativa Unificada Didaktikos & Simulador de Electromovilidad  
> **Motor Objetivo:** MariaDB 12.3.4 (`InnoDB`, `utf8mb4_unicode_ci`) — Contenedor `simulador_vehiculos_nuevas_energias`  
> **Base de Datos:** `simulador`  
> **Licencia:** `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`  
> **Autoría y Titularidad:** Copyright © 2026 Tomás Emmanuel Higareda Pliego

---

## 1. Matriz de Trazabilidad Sitio y Corpus → Base de Datos (`simulador`)

La siguiente matriz vincula cada archivo, vista, módulo interactivo y sección documental del repositorio real con las tablas y vistas de MariaDB que persisten su estado, configuración, catálogos y telemetría.

| Origen / Módulo | Archivo o Sección Real | Elementos de Datos / Estado Actual en Cliente o Corpus | Tablas y Vistas de MariaDB (`simulador`) que lo Respaldan |
|---|---|---|---|
| **Landing Pública** | `index.html`, `site/css/site.css`, `site/js/site.js` | Hero del seminario, catálogo de 10 módulos, vista previa de Wiki, selector de idioma (`es`/`en`/`zh`), selector de 5 temas Didaktikos y modo oscuro | `subject_areas`, `courses`, `course_versions`, `course_modules`, `wiki_articles`, `feature_flags`, `maintenance_windows` |
| **Autenticación y Sesión** | `login.html`, `site/js/login.js`, `site/js/session.js`, `README_AUTH.md` | `localStorage['didaktikos.session']` (`{ user: { name, displayName, email, picture, provider, role }, ts }`), usuario demo `didaktiko`/`demo`, Google Identity Services (JWT `sub`), parámetro `next` (`safeNext`) | `users`, `user_profiles`, `user_sensitive_data`, `user_oauth_identities`, `user_sessions`, `auth_access_logs`, `roles`, `permissions`, `role_permissions`, `user_roles` |
| **Internacionalización y Preferencias UI** | `web/js/i18n.js`, `site/js/site-i18n.js`, `web/js/theme.js` | `SUPPORTED_LANGS = ['es', 'en', 'zh']`, `localStorage['simulador_lang']`, `data-theme` (`sky`, `golden`, `coral`, `aquamarine`, `purple`), `data-mode="dark"`, audio Web Audio API (`web/js/audio.js`) | `user_preferences`, `course_versions`, `lesson_versions`, `wiki_article_versions` |
| **Hub Protegido de Demos** | `hub.html`, `INTEGRATION.md` | Gate `DidakSession.requireSession()`, chip de sesión (`[data-session-user]`, `[data-session-initials]`), 5 grupos de tarjetas (Tracción BEV, Híbridos, Baterías y competición, Evaluación, Documentación) | `sim_catalog`, `plan_module_entitlements`, `subscriptions`, `institutional_license_seats`, `user_gamification_state` |
| **Sistema de Diseño y Gamificación Didaktikos** | `web/vendor/didaktikos/css/didaktikos-tokens.css`, `didaktikos-components.css`, `web/vendor/didaktikos/assets/*` | HUD superior (`.ddk-hud`, `.ddk-hud-points`, `.ddk-points-pill`), 5 rangos y escudos (`escudo-novato.svg`..`escudo-experto.svg`), medallas (`medalla-nivel.svg`), avatares (`avatar-alumno-novato-sky.png`), barra de progreso, ajustes OFF/ON, barra inferior con robot central, sección `COMPRAS`, chat y partidas (`nueva`/`continuar`) | `gamification_ranks`, `user_gamification_state`, `gamification_xp_ledger`, `achievements`, `user_achievements`, `timed_challenges`, `challenge_participations`, `saved_game_sessions`, `leaderboard_snapshots`, `notifications`, `direct_messages`, `store_items`, `purchase_orders`, `purchase_order_items` |
| **Simulador BEV/HEV (Cableado y Principios)** | `web/index.html`, `web/js/simulator.js`, `web/js/data.js`, `ANOTACIONES_APRENDIZAJE.md` | 5 módulos interactivos (`bevWiring`, `bevPrinciples`, `hybridSeries`, `hybridParallel`, `hybridCombined`), 16 dispositivos (`DCDCZHQ`, `DLDY`, `DJKZQ`, etc.), 5 tipos de cable (`hv_pos`, `hv_neg`, `lv_pos`, `lv_neg`, `mcu_harness`) y tipologías de flecha (`RSArrow`, `LRDArrow`, `DLine`) | `sim_catalog`, `simulation_runs`, `sim_run_wiring_details`, `lab_submissions`, `lab_rubric_scores` |
| **Battery Design Lab** | `web/js/battery_data.js`, `web/js/battery_physics.js`, `web/js/battery_ui.js`, `tests/battery_validation.test.mjs`, `Conocimiento_acumulado.md` (`Anexo D`) | 9 químicas (`PB_FLOODED`..`SUPERCAP`), 12 celdas (`C18650`..`GEN_LTO_40`), 3 modos de enfriamiento (`none`, `air`, `liquid`), 7 aplicaciones (`urbano`..`arranque`), 19 fallas en 4 niveles (`cell`, `module`, `pack`, `system`), 10 alarmas BMS (`soc`, `temp`, `isolation`, etc.) y 7 casos de validación (`V1–V7`) | `sim_chemistries`, `sim_cells`, `sim_cell_chemistry_map`, `sim_fault_definitions`, `sim_validation_cases`, `simulation_runs`, `sim_run_battery_details`, `simulation_telemetry_samples` |
| **Laboratorio de Autonomía** | `web/js/autonomy.js`, `Conocimiento_acumulado.md` (`§5.7`, `Anexo D.7`) | 3 perfiles de vehículo (`sedan`, `suv`, `van`), ciclos `NEDC`/`WLTC`/`CLTC`, 4 fuerzas resistentes (`Ff`, `Fw`, `Fi`, `Fj`), 6 cargas HV + 8 cargas de 12 V, temperatura ambiente y cálculo de consumo (`Wh/km`) y autonomía (`km`) | `sim_electrical_loads`, `simulation_runs`, `sim_run_autonomy_details`, `simulation_telemetry_samples` |
| **E-Prix Didaktikos (Competición)** | `web/eprix/eprix.html`, `web/eprix/eprix.js`, `web/eprix/data/cars.js`, `chemistry.js`, `circuits.js`, `engine/race-sim.js`, `battery.js`, `physics.js`, `random.js` | 4 plataformas (`urbano`, `sedan`, `camioneta`, `utilitario`) × 4 químicas (`LFP`, `NCM`, `NiMH`, `Plomo`) = 16 presets (`CARS_DATA`), 4 pistas (`monaco`, `dubai`, `mexico`, `paul-ricard`) con 800 waypoints, paso `dt = 1/120 s`, PRNG Mulberry32 (`seed`), DNF térmico (`T >= 60 °C`) y *ledger* energético (`±2 %`) | `eprix_platforms`, `eprix_circuits`, `eprix_car_presets`, `simulation_runs`, `sim_run_eprix_details`, `simulation_telemetry_samples`, `vw_eprix_global_leaderboard` |
| **Evaluaciones y Banco de Reactivos** | `eval/index.html`, `eval/config.js`, `eval/eval.js`, `eval/data/module-01.json`..`module-10.json`, `eval/data/dynamic.js`, `eval/BANCO_CONCEPTOS.md`, `eval/BANCO_PREGUNTAS.md` | 60 conceptos (`c1-1`..`c10-6`), 60 preguntas fijas (50 `mc` + 10 `case`) con 4 opciones justificadas (`why`), 10 plantillas dinámicas (`dyn-crate`..`dyn-cost`), examen de 10 preguntas en `165 s` (`16 s`/preg), `maxInfractions = 2`, bloqueo de copiar/pegar y cambio de pestaña, liberación diferida `releaseAt` (`2026-12-17T23:59:59-06:00`), `localStorage['didaktikos.eval.attempts']` | `eval_concepts`, `eval_questions`, `eval_question_options`, `eval_dynamic_templates`, `eval_exams`, `eval_attempts`, `eval_attempt_answers`, `eval_attempt_infractions`, `rubrics`, `rubric_criteria`, `lab_submissions`, `lab_rubric_scores`, `final_grade_records`, `vw_student_consolidated_report_card`, `vw_exam_integrity_alerts` |
| **Wiki y CMS Versionado** | `wiki/index.html`, `wiki/wiki.js`, `wiki/wiki-data.js`, `wiki/articles/01-conceptos-contexto.md`..`12-cifras-clave.md`, `Conocimiento_acumulado.md` (`§1.3`, `§17`) | 12 artículos Markdown con citas verificables `[F#·s##]`/`[F#·n##]`/`[F#·p##]`, confianza `A/B/C`, presentaciones didácticas versionadas (`4b`, `5-8b`, `8b`, `8c`, `9b`, `12-14b`, `15-16b`, `17-18b`) y fuentes `F1`..`F50` | `citation_sources`, `subject_areas`, `courses`, `course_versions`, `course_modules`, `lessons`, `lesson_versions`, `learning_resources`, `wiki_articles`, `wiki_article_versions`, `content_reviews`, `vw_cms_editorial_lineage` |
| **Currículo Universitario y Grupos** | `Conocimiento_acumulado.md` (`§2`, `§10`), `Conocimiento_acumulado_grafos.md` (`Clúster A`, `Clúster G`) | Cooperación `TecNM` (`ITZ`, `ITP`) y `UTS` (Oficio `M00.3/1166/2026`), 3 programas (`IIND-2010-227`, `ISIC-2010-224`, `IEME-2010-210`), módulo transversal NEV (26 créditos) y especialidad `ISIE-SEM-2026-02` | `institutions`, `campuses`, `academic_programs`, `curricula_subjects`, `academic_terms`, `course_groups`, `enrollments`, `student_tutor_links` |
| **Marco Legal, Licencias y Planes** | `LICENSE.md`, `Conocimiento_acumulado.md` (`§22`) | Licencia híbrida `GPL-3.0-only AND LicenseRef-HEUL-1.0`, titularidad de Tomás Emmanuel Higareda Pliego (Art. 83 LFDA), cesión de aportes al dominio público (Art. 109 LFDA), planes individuales e institucionales | `subscription_plans`, `plan_module_entitlements`, `discount_coupons`, `subscriptions`, `institutional_license_seats`, `payments`, `invoices`, `license_agreements_log`, `vw_university_license_utilization` |
| **Operación, Mantenimiento y Auditoría** | `Conocimiento_acumulado.md` (`§23`), `tools/verify-site.mjs`, `tools/smoke-check.mjs`, `tools/audit-citations.mjs` | Árbol FHS (`/var/www/simulador`), pruebas de humo, verificación de citas y salud de simuladores | `audit_logs`, `maintenance_tickets`, `maintenance_windows`, `system_health_checks`, `feature_flags`, `schema_migrations_log` |

---

## 2. Diagrama General de Módulos (Visión Macro)

```mermaid
flowchart LR
    subgraph M1["Módulo 1 · Identidad y RBAC"]
        USERS[("users & perfiles\n(13 tablas)")]
    end
    subgraph M2["Módulo 2 · Universidades"]
        UNIV[("institutions & grupos\n(8 tablas)")]
    end
    subgraph M3["Módulo 3 · CMS & Wiki"]
        CMS[("cursos & wiki versionada\n(11 tablas)")]
    end
    subgraph M4["Módulo 4 · Evaluaciones"]
        EVAL[("reactivos, intentos & actas\n(13 tablas)")]
    end
    subgraph M5["Módulo 5 · Simuladores"]
        SIM[("catálogos Anexo D & telemetría\n(16 tablas)")]
    end
    subgraph M6["Módulo 6 · Gamificación"]
        GAM[("rangos, logros & partidas\n(9 tablas)")]
    end
    subgraph M7["Módulo 7 · Pagos y Licencias"]
        BILL[("planes, asientos & HEUL\n(11 tablas)")]
    end
    subgraph M8["Módulo 8 · Mantenimiento"]
        OPS[("auditoría, tickets & salud\n(6 tablas)")]
    end

    USERS --> UNIV
    USERS --> CMS
    UNIV --> EVAL
    CMS --> EVAL
    CMS --> SIM
    USERS --> SIM
    USERS --> GAM
    SIM --> GAM
    EVAL --> GAM
    USERS --> BILL
    UNIV --> BILL
    USERS --> OPS
    SIM --> OPS
```

---

## 3. Subdiagramas Entidad-Relación (`erDiagram`) por Dominio Funcional

### 3.1 Módulo 1: Identidad, Autenticación, Perfiles y RBAC Granular

```mermaid
erDiagram
    users ||--o| user_profiles : "tiene perfil"
    users ||--o| user_sensitive_data : "resguarda CURP/RFC"
    users ||--o| user_preferences : "configura UI"
    users ||--o{ user_oauth_identities : "vincula OAuth"
    users ||--o{ user_sessions : "mantiene sesiones"
    users ||--o{ auth_access_logs : "registra accesos"
    users ||--o{ user_roles : "ejerce roles"
    roles ||--o{ user_roles : "asignado en"
    roles ||--o{ role_permissions : "incluye"
    permissions ||--o{ role_permissions : "otorgado a"
    users ||--o{ notifications : "recibe"
    users ||--o{ direct_messages : "envía/recibe"

    users {
        bigint_unsigned id PK
        char_36 public_id UK
        varchar_64 username UK
        varchar_190 email UK
        varchar_255 password_hash
        enum account_status
        datetime_3 last_login_at
        datetime_3 created_at
        datetime_3 deleted_at
    }
    user_profiles {
        bigint_unsigned user_id PK,FK
        varchar_120 display_name
        varchar_120 first_name
        varchar_120 last_name
        varchar_255 avatar_url
        varchar_40 student_enrollment_code
        text bio
    }
    user_sensitive_data {
        bigint_unsigned user_id PK,FK
        varchar_18 curp UK
        varchar_13 rfc UK
        varchar_25 mobile_phone
        tinyint_1 institutional_verified
        bigint_unsigned verified_by_user_id FK
    }
    user_preferences {
        bigint_unsigned user_id PK,FK
        enum lang_code "es, en, zh"
        enum theme_code "sky, golden, coral, aquamarine, purple"
        tinyint_1 dark_mode
        tinyint_1 sound_enabled
        tinyint_1 notifications_enabled
    }
    roles {
        bigint_unsigned id PK
        varchar_50 code UK
        varchar_100 name
        enum scope_type "global, institutional, hybrid"
    }
    permissions {
        bigint_unsigned id PK
        varchar_80 code UK
        varchar_60 module_group
    }
    user_roles {
        bigint_unsigned id PK
        bigint_unsigned user_id FK
        bigint_unsigned role_id FK
        bigint_unsigned institution_id FK
        bigint_unsigned granted_by_user_id FK
        datetime_3 expires_at
    }
    user_sessions {
        bigint_unsigned id PK
        char_36 session_token_id UK
        bigint_unsigned user_id FK
        char_64 token_sha256 UK
        varchar_45 ip_address
        datetime_3 expires_at
        datetime_3 revoked_at
    }
```

---

### 3.2 Módulo 2: Universidades, Organización Académica y Grupos

```mermaid
erDiagram
    institutions ||--o{ campuses : "opera"
    institutions ||--o{ academic_programs : "imparte"
    academic_programs ||--o{ curricula_subjects : "estructura retícula"
    institutions ||--o{ academic_terms : "define periodos"
    academic_terms ||--o{ course_groups : "abre grupos"
    campuses ||--o{ course_groups : "sede de"
    courses ||--o{ course_groups : "impartido en"
    users ||--o{ course_groups : "profesor evaluador"
    course_groups ||--o{ enrollments : "inscribe"
    users ||--o{ enrollments : "alumno inscrito"
    users ||--o{ student_tutor_links : "alumno / tutor"

    institutions {
        bigint_unsigned id PK
        varchar_30 code UK "ITZ, ITP, UTS"
        varchar_190 name
        varchar_80 network_name "TecNM"
        char_2 country_code
        tinyint_1 is_active
    }
    campuses {
        bigint_unsigned id PK
        bigint_unsigned institution_id FK
        varchar_40 code UK
        varchar_150 name
        varchar_100 city
        varchar_100 state_region
    }
    academic_programs {
        bigint_unsigned id PK
        bigint_unsigned institution_id FK
        varchar_40 plan_code UK "IIND-2010-227, ISIC-2010-224, IEME-2010-210"
        varchar_180 name
        varchar_60 specialty_code
        varchar_180 specialty_name
        smallint_unsigned total_credits
    }
    curricula_subjects {
        bigint_unsigned id PK
        bigint_unsigned program_id FK
        varchar_30 subject_code UK
        varchar_180 name
        tinyint_unsigned semester_number
        tinyint_unsigned theory_hours
        tinyint_unsigned lab_hours
        tinyint_unsigned credits
        tinyint_1 is_nev_transversal
    }
    course_groups {
        bigint_unsigned id PK
        bigint_unsigned term_id FK
        bigint_unsigned campus_id FK
        bigint_unsigned course_id FK
        bigint_unsigned evaluator_teacher_id FK
        varchar_40 group_code
        smallint_unsigned max_students
    }
    enrollments {
        bigint_unsigned id PK
        bigint_unsigned group_id FK
        bigint_unsigned student_user_id FK
        bigint_unsigned program_id FK
        enum academic_status "active, completed, dropped, failed"
        datetime_3 enrolled_at
    }
```

---

### 3.3 Módulo 3: Cursos Versionables (CMS Educativo Corregido y Aumentado) y Wiki

```mermaid
erDiagram
    subject_areas ||--o{ courses : "clasifica"
    courses ||--o{ course_versions : "versiona"
    course_versions ||--o{ course_modules : "organiza"
    course_modules ||--o{ lessons : "contiene"
    lessons ||--o{ lesson_versions : "versiona contenido"
    lesson_versions ||--o{ learning_resources : "adjunta recursos"
    citation_sources ||--o{ wiki_article_versions : "respalda"
    wiki_articles ||--o{ wiki_article_versions : "versiona artículo"
    courses ||--o{ content_reviews : "calificado en"
    wiki_articles ||--o{ content_reviews : "reseñado en"

    subject_areas {
        bigint_unsigned id PK
        varchar_50 slug UK "electromovilidad, robotica, arduino..."
        varchar_120 name_es
        varchar_120 name_en
        varchar_120 name_zh
    }
    courses {
        bigint_unsigned id PK
        bigint_unsigned subject_area_id FK
        varchar_60 code UK
        varchar_190 title_es
        bigint_unsigned published_version_id
        bigint_unsigned created_by_user_id FK
    }
    course_versions {
        bigint_unsigned id PK
        bigint_unsigned course_id FK
        varchar_20 version_label "1.0.0, 1.1.0, 2.0.0"
        enum editorial_status "draft, in_review, approved, published, archived"
        bigint_unsigned author_user_id FK "Usuario Mayor"
        bigint_unsigned reviewer_user_id FK
        text changelog_summary
        json i18n_payload_json
        datetime_3 published_at
    }
    wiki_articles {
        bigint_unsigned id PK
        varchar_20 article_code UK "f01..f12"
        varchar_80 slug UK
        varchar_20 article_number "01..12"
        bigint_unsigned related_simulator_id FK
        bigint_unsigned published_version_id
    }
    wiki_article_versions {
        bigint_unsigned id PK
        bigint_unsigned wiki_article_id FK
        varchar_20 version_label
        enum editorial_status "draft, in_review, approved, published, archived"
        enum lang_code "es, en, zh"
        enum max_confidence_level "A, B, C"
        bigint_unsigned author_user_id FK
        bigint_unsigned reviewer_user_id FK
        longtext markdown_body
        json citations_json
        text changelog_note
    }
    citation_sources {
        bigint_unsigned id PK
        varchar_15 source_code UK "F1..F50"
        varchar_255 title
        enum source_layer "fuente, analisis, didactica"
        varchar_80 volume_info
    }
```

---

### 3.4 Módulo 4: Evaluaciones, Banco de Reactivos y Calificaciones Integrales

```mermaid
erDiagram
    course_modules ||--o{ eval_concepts : "define conceptos"
    course_modules ||--o{ eval_questions : "agrupa reactivos"
    eval_questions ||--o{ eval_question_options : "4 opciones con why"
    course_modules ||--o{ eval_dynamic_templates : "parametriza"
    courses ||--o{ eval_exams : "configura examen"
    eval_exams ||--o{ eval_attempts : "genera intentos"
    eval_attempts ||--o{ eval_attempt_answers : "registra respuestas"
    eval_attempts ||--o{ eval_attempt_infractions : "audita integridad"
    courses ||--o{ rubrics : "evalúa prácticas"
    rubrics ||--o{ rubric_criteria : "desglosa criterios"
    enrollments ||--o{ lab_submissions : "entrega práctica"
    lab_submissions ||--o{ lab_rubric_scores : "calificada por profesor"
    enrollments ||--o| final_grade_records : "consolida acta"

    eval_concepts {
        bigint_unsigned id PK
        varchar_20 concept_code UK "c1-1..c10-6"
        tinyint_unsigned module_number "1..10"
        varchar_140 term_es
        text definition_es
        varchar_80 citation_anchor "[F#·s##]"
    }
    eval_questions {
        bigint_unsigned id PK
        varchar_20 question_code UK "q1-1..q10-6"
        tinyint_unsigned module_number
        enum question_kind "mc, case"
        text prompt_es
        text explanation_es
        varchar_120 citation_anchor
        json concept_codes_json
        bigint_unsigned author_user_id FK
    }
    eval_dynamic_templates {
        bigint_unsigned id PK
        varchar_40 template_code UK "dyn-crate..dyn-cost"
        tinyint_unsigned module_number
        varchar_160 title
        text formula_expression
        json parameter_ranges_json
        varchar_120 citation_anchor
    }
    eval_exams {
        bigint_unsigned id PK
        bigint_unsigned course_id FK
        bigint_unsigned group_id FK
        varchar_160 title
        smallint_unsigned question_count "10"
        smallint_unsigned seconds_per_question "16"
        smallint_unsigned total_seconds "165"
        tinyint_unsigned max_infractions "2"
        datetime_3 release_at
        json composition_json
    }
    eval_attempts {
        bigint_unsigned id PK
        varchar_30 attempt_code UK "EV-..."
        bigint_unsigned exam_id FK
        bigint_unsigned student_user_id FK
        int_unsigned prng_seed "Mulberry32"
        enum status "in_progress, submitted, timed_out, voided_by_infractions"
        tinyint_unsigned infractions_count
        decimal_5_2 auto_score_pct
        decimal_5_2 teacher_override_score_pct
        bigint_unsigned reviewed_by_teacher_id FK
    }
```

---

### 3.5 Módulo 5: Motor de Simulaciones, Catálogos Físicos (Anexo D) y Telemetría

```mermaid
erDiagram
    sim_chemistries ||--o{ sim_cell_chemistry_map : "admite"
    sim_cells ||--o{ sim_cell_chemistry_map : "compatible con"
    eprix_platforms ||--o{ eprix_car_presets : "combina"
    sim_chemistries ||--o{ eprix_car_presets : "equipa"
    sim_catalog ||--o{ simulation_runs : "ejecuta corrida"
    users ||--o{ simulation_runs : "usuario"
    simulation_runs ||--o| sim_run_wiring_details : "detalle BEV/HEV"
    simulation_runs ||--o| sim_run_battery_details : "detalle Battery Lab"
    simulation_runs ||--o| sim_run_autonomy_details : "detalle Autonomía"
    simulation_runs ||--o| sim_run_eprix_details : "detalle E-Prix"
    simulation_runs ||--o{ simulation_telemetry_samples : "muestras temporales"

    sim_chemistries {
        bigint_unsigned id PK
        varchar_30 chem_code UK "LFP, NCM, NIMH, PB_AGM..."
        varchar_120 name_es
        decimal_5_2 v_nominal
        decimal_6_2 wh_kg_min
        decimal_6_2 wh_kg_max
        decimal_5_3 peukert_k
        decimal_5_2 self_discharge_month_pct
        varchar_120 citation_anchor
    }
    sim_cells {
        bigint_unsigned id PK
        varchar_40 cell_code UK "C18650, PRISM_LFP_100..."
        enum form_factor "cyl, prism, pouch"
        decimal_8_2 capacity_ah
        decimal_8_4 mass_kg
        decimal_8_5 rint_ohm
        decimal_8_4 volume_l
    }
    sim_validation_cases {
        bigint_unsigned id PK
        varchar_10 case_code UK "V1..V7"
        varchar_160 title
        json input_parameters_json
        json expected_kpis_json
    }
    simulation_runs {
        bigint_unsigned id PK
        char_36 run_uuid UK
        bigint_unsigned simulator_id FK
        bigint_unsigned user_id FK
        bigint_unsigned group_id FK
        enum run_mode "practice, validation_case, exam_lab, free_play, competition"
        enum completion_status "completed, dnf_thermal, dnf_soc, aborted, failed_validation"
        int_unsigned duration_ms
        datetime_3 started_at
    }
    sim_run_battery_details {
        bigint_unsigned simulation_run_id PK,FK
        bigint_unsigned chemistry_id FK
        bigint_unsigned cell_id FK
        bigint_unsigned validation_case_id FK
        smallint_unsigned series_ns
        smallint_unsigned parallel_np
        enum cooling_mode "none, air, liquid"
        decimal_8_2 v_pack_nominal
        decimal_8_2 energy_kwh
        decimal_6_2 specific_energy_wh_kg
        decimal_6_2 t_max_c
        decimal_5_2 final_soh_pct
        tinyint_1 validation_passed
    }
    sim_run_eprix_details {
        bigint_unsigned simulation_run_id PK,FK
        bigint_unsigned car_preset_id FK
        bigint_unsigned circuit_id FK
        int_unsigned prng_seed
        tinyint_unsigned laps_completed
        int_unsigned total_race_time_ms
        tinyint_unsigned finish_position
        tinyint_1 is_dnf
        varchar_60 dnf_reason
        decimal_6_3 energy_ledger_error_pct
    }
```

---

### 3.6 Módulo 6: Gamificación Didaktikos

```mermaid
erDiagram
    gamification_ranks ||--o{ user_gamification_state : "clasifica en rango"
    users ||--o| user_gamification_state : "HUD gamificado"
    users ||--o{ gamification_xp_ledger : "historial de puntos"
    achievements ||--o{ user_achievements : "desbloqueado por"
    users ||--o{ user_achievements : "obtiene"
    timed_challenges ||--o{ challenge_participations : "participa en"
    users ||--o{ saved_game_sessions : "guarda/continúa"
    users ||--o{ leaderboard_snapshots : "cuadro de honor"

    gamification_ranks {
        bigint_unsigned id PK
        tinyint_unsigned rank_order UK "1..5"
        varchar_30 rank_code UK "novato..experto"
        varchar_60 name_es
        enum theme_code "sky, golden, coral, aquamarine, purple"
        int_unsigned min_xp
        varchar_255 shield_svg_path
    }
    user_gamification_state {
        bigint_unsigned user_id PK,FK
        bigint_unsigned current_rank_id FK
        smallint_unsigned current_level
        int_unsigned total_xp_points
        int_unsigned spendable_coins
        smallint_unsigned streak_days
    }
    achievements {
        bigint_unsigned id PK
        varchar_50 achievement_code UK
        tinyint_unsigned tier_level "1, 2, 3"
        varchar_140 title_es
        int_unsigned xp_reward
    }
    saved_game_sessions {
        bigint_unsigned id PK
        bigint_unsigned user_id FK
        bigint_unsigned simulator_id FK
        varchar_120 slot_name
        enum session_state "new_game, in_progress, completed"
        json saved_state_json
    }
```

---

### 3.7 Módulo 7: Planes de Pago, Licenciamiento y Facturación

```mermaid
erDiagram
    subscription_plans ||--o{ plan_module_entitlements : "habilita módulos"
    subscription_plans ||--o{ subscriptions : "contratado en"
    institutions ||--o{ subscriptions : "suscripción institucional"
    users ||--o{ subscriptions : "suscripción individual"
    subscriptions ||--o{ institutional_license_seats : "asigna asientos"
    users ||--o{ purchase_orders : "compra"
    purchase_orders ||--o{ purchase_order_items : "detalla"
    store_items ||--o{ purchase_order_items : "artículo COMPRAS"
    purchase_orders ||--o{ payments : "pagado con"
    payments ||--o| invoices : "factura CFDI"
    users ||--o{ license_agreements_log : "acepta GPLv3+HEUL"

    subscription_plans {
        bigint_unsigned id PK
        varchar_40 plan_code UK
        enum plan_type "free, individual_student, per_course, institutional_university"
        decimal_10_2 price_amount
        char_3 currency_code "MXN, USD"
        enum billing_cycle "monthly, semester, annual, one_time"
        int_unsigned max_student_seats
        int_unsigned max_teacher_seats
    }
    subscriptions {
        bigint_unsigned id PK
        bigint_unsigned plan_id FK
        bigint_unsigned subscriber_user_id FK
        bigint_unsigned institution_id FK
        enum status "active, trialing, past_due, canceled, expired"
        datetime_3 starts_at
        datetime_3 ends_at
    }
    institutional_license_seats {
        bigint_unsigned id PK
        bigint_unsigned subscription_id FK
        bigint_unsigned assigned_user_id FK
        enum seat_role "student, teacher"
        enum seat_status "active, revoked, expired"
    }
    license_agreements_log {
        bigint_unsigned id PK
        bigint_unsigned user_id FK
        varchar_60 spdx_identifier "GPL-3.0-only AND LicenseRef-HEUL-1.0"
        enum agreement_type "end_user_adhesion, contributor_public_domain_art109"
        char_64 agreement_text_sha256
        datetime_3 accepted_at
    }
```

---

### 3.8 Módulo 8: Operación, Mantenimiento y Auditoría

```mermaid
erDiagram
    users ||--o{ audit_logs : "actor"
    users ||--o{ maintenance_tickets : "reporta / atiende"
    sim_catalog ||--o{ maintenance_tickets : "módulo afectado"
    users ||--o{ maintenance_windows : "programa"
    sim_catalog ||--o{ system_health_checks : "monitorea"
    users ||--o{ feature_flags : "actualiza"

    audit_logs {
        bigint_unsigned id PK
        bigint_unsigned actor_user_id FK
        varchar_80 action_code
        varchar_80 target_table
        varchar_64 target_record_id
        json before_state_json
        json after_state_json
        varchar_45 ip_address
        datetime_3 created_at
    }
    maintenance_tickets {
        bigint_unsigned id PK
        varchar_30 ticket_code UK
        bigint_unsigned reported_by_user_id FK
        bigint_unsigned assigned_to_user_id FK
        bigint_unsigned simulator_id FK
        enum priority "low, medium, high, critical"
        enum status "open, in_progress, resolved, closed"
        varchar_190 subject
    }
    system_health_checks {
        bigint_unsigned id PK
        bigint_unsigned simulator_id FK
        varchar_60 check_type
        enum health_status "healthy, degraded, outage"
        int_unsigned latency_ms
        datetime_3 checked_at
    }
    feature_flags {
        bigint_unsigned id PK
        varchar_80 flag_key UK
        tinyint_1 is_enabled
        json rollout_rules_json
    }
```

---

## 7. Extensiones Incrementales en Producción (Migraciones `07` a `10`)

Estado actual verificado en MariaDB `12.3.4` (`simulador`): **104 tablas base** y **12 vistas**.

| Migración | Propósito | Tablas / Vistas / Cambios clave |
|---|---|---|
| `07_migracion_signup_y_progreso.sql` | Sign Up, métricas de simuladores y desglose por tema | `simulation_runs.metrics_json`, `eval_attempt_answers.module_number`, `question_code` |
| `08_migracion_banco_v2.sql` | Banco de evaluación v2 (217 reactivos, 10 opciones / 3 correctas, 5 tipos) | `eval_questions` (`bank_version`, `question_type`, `payload_json`, `uq_eval_questions_code (question_code, bank_version)`), `eval_attempt_answers` (`score_partial`), `vw_eval_bank_v2_status`, flag `eval_banco_v2` |
| `09_migracion_modulo_profesor.sql` | Sección Profesor multi-universidad e invitaciones QR | `teacher_profiles`, `teacher_institutions`, `student_invitations`, `vw_teacher_groups_summary` |
| `09_piloto_psicometrico.sql` | Piloto psicométrico (formas A–E, 297 posiciones, 20 anclas) | `piloto_formas`, `piloto_forma_items`, `piloto_aplicaciones`, `piloto_respuestas`, `vw_piloto_respuestas`, `vw_piloto_avance` |
| `10_diagnostico.sql` | Sistema experto de fallas AMEF (114 fallas, 55 reglas, 36 imágenes) | `diag_systems` (7), `diag_components` (59), `diag_symptoms` (48), `diag_faults` (114), `diag_fault_symptoms`, `diag_causes` (342), `diag_tests` (114), `diag_actions` (479), `diag_rules` (55), `diag_media` (36), `vw_diag_faults`, `vw_diag_amef` |

