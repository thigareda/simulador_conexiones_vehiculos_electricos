# Plan de Transición Frontend → Backend (API REST + MariaDB `simulador` con Modo Offline Intacto)

> **Proyecto:** Plataforma Educativa Unificada Didaktikos & Simulador de Electromovilidad  
> **Base de Datos Activa:** `simulador` en contenedor `simulador_vehiculos_nuevas_energias` (**MariaDB 12.3.4**)  
> **Licencia:** `SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0`  
> **Autoría:** Copyright © 2026 Tomás Emmanuel Higareda Pliego

---

## 1. Principio Arquitectónico: *Progressive Enhancement* sin Romper el Modo Offline (`file://`)

El simulador actual ([`INTEGRATION.md`](file:///var/www/simulador/INTEGRATION.md), [`README_AUTH.md`](file:///var/www/simulador/README_AUTH.md)) opera 100 % en el navegador y soporta ejecución sin red (`file://` e `iniciar_simulador.bat`). Para migrar la persistencia a **MariaDB** sin perder esa capacidad offline ni tocar los motores físicos (`simulator.js`, `battery_physics.js`, `autonomy.js`, `eprix/`), se adopta una arquitectura **Híbrida Conectada / Offline-First**:

1. **Detección de entorno en cliente:**
   - Si `window.location.protocol === 'file:'` o el endpoint `/api/v1/health` no responde, el cliente activa un adaptador `LocalStorageAdapter` de solo demostración (`didaktiko` / `demo`).
   - En producción (`https://didaktikos.com.mx`), el cliente usa el adaptador `MariaDbApiAdapter` bajo `/api/v1/*` proxificado por Nginx hacia un servicio Node.js (Fastify/Express) conectado a `127.0.0.1:3306/simulador` mediante el usuario de mínimos privilegios `simulador_app`.

---

## 2. Migración Paso a Paso por Subsistema

### 2.1 Autenticación y Sesión (`didaktikos.session` → `users` + `user_sessions` + `auth_access_logs`)

| Estado Actual ([`site/js/session.js`](file:///var/www/simulador/site/js/session.js)) | Estado Respaldado por MariaDB (`simulador`) |
|---|---|
| `DEMO_USER = "didaktiko"`, `DEMO_PASSWORD = "demo"` embebidos en JS | Credenciales validadas en servidor contra `users.password_hash` (`Argon2id`) |
| `localStorage['didaktikos.session']` editable en DevTools | Cookie `HttpOnly; Secure; SameSite=Lax` (`ddk_sid`) cuyo SHA-256 se valida contra `user_sessions.token_sha256` |
| Google GIS decodifica JWT en navegador sin verificar firma | `POST /api/v1/auth/google` verifica firma criptográfica con Google JWKS y vincula `sub` en `user_oauth_identities` |
| Gate solo en `<head>` (`DidakSession.requireSession()`) | Middleware en Nginx (`auth_request /api/v1/auth/verify`) + hidratación de `window.DidakSession` desde `GET /api/v1/auth/me` |

**Contrato de endpoints de autenticación:**
- `POST /api/v1/auth/login`: recibe `{ username, password, next }`, verifica hash Argon2id en `users`, inserta sesión en `user_sessions`, registra evento `login_success` o `login_failed` en `auth_access_logs`, emite cookie `HttpOnly` y devuelve el perfil público + roles (`user_roles`) + preferencias (`user_preferences`) + HUD (`user_gamification_state`).
- `POST /api/v1/auth/google`: recibe `{ credential, next }`, valida el ID Token de Google en servidor, busca o enlaza en `user_oauth_identities`, crea registro en `user_sessions` y registra `oauth_login` en `auth_access_logs`.
- `POST /api/v1/auth/logout`: marca `user_sessions.revoked_at = CURRENT_TIMESTAMP(3)` y limpia la cookie `ddk_sid`, manteniendo el disparo del evento `didaktikos:session` en el cliente.

---

### 2.2 Evaluaciones y Seguridad Anti-Copia (`didaktikos.eval.current` / `attempts` → `eval_attempts` + `eval_attempt_answers` + `eval_attempt_infractions`)

En la versión estática ([`eval/eval.js`](file:///var/www/simulador/eval/eval.js)), el banco completo (`eval/data/bank.js`) viaja al navegador con `correct: true` y `why`, lo que permite que un usuario avanzado inspeccione el DOM o `localStorage`.

**Flujo seguro con MariaDB:**
1. **Inicio de intento (`POST /api/v1/eval/exams/:examCode/attempts`):**
   - El servidor genera `prng_seed` (32 bits), selecciona con `Mulberry32` las `6 mc + 2 case + 2 dynamic` desde `eval_questions` y `eval_dynamic_templates`, baraja las 4 opciones de cada reactivo y congela las filas en `eval_attempts` y `eval_attempt_answers`.
   - **Seguridad clave:** El JSON enviado al navegador durante el examen **omite** `correct_option_index`, `is_correct` y `justification_why_es`. Solo entrega `{ attemptCode, deadlineAt, questions: [{ order, kind, prompt, options: [{ text }] }] }`.
2. **Respuesta por pregunta (`POST /api/v1/eval/attempts/:attemptCode/answer`):**
   - El servidor verifica que `NOW(3) <= deadline_at` y que el tiempo por pregunta (`16 s` + margen de latencia) sea válido, actualiza `selected_option_index`, `is_correct` y `time_spent_ms` en `eval_attempt_answers`, y avanza `current_question_index`.
3. **Reporte inmediato de infracciones (`POST /api/v1/eval/attempts/:attemptCode/infractions`):**
   - Cuando `eval.js` detecta `visibilitychange`, `blur`, `copy`/`cut`/`paste` o `contextmenu`, invoca el endpoint.
   - El servidor inserta en `eval_attempt_infractions`, incrementa `eval_attempts.infractions_count` y, si alcanza `eval_exams.max_infractions` (`2`), cambia `status = 'voided_by_infractions'` e inserta registro en `audit_logs`.
4. **Liberación diferida (`GET /api/v1/eval/attempts/:attemptCode/review`):**
   - El servidor comprueba en SQL `UTC_TIMESTAMP(3) >= eval_exams.release_at` (`2026-12-17 23:59:59`). Antes de esa fecha solo confirma recepción del intento; a partir de `release_at` (o si el solicitante tiene rol `profesor_evaluador`), libera `auto_score_pct`, `teacher_override_score_pct`, las respuestas correctas y las justificaciones `why`.

---

### 2.3 Sincronización de Datos Estáticos (`wiki-data.js` y `bank.js`) con el CMS Versionado

Para que los **Usuarios Mayores / Aportadores** editen cursos, artículos Wiki y reactivos en MariaDB sin romper el paquete offline (`file://`):

1. **Fuente única de verdad editorial:** Las tablas `course_versions`, `lesson_versions`, `wiki_article_versions`, `eval_concepts`, `eval_questions`, `eval_question_options` y `eval_dynamic_templates`.
2. **Modo conectado (`https://`):**
   - `GET /api/v1/wiki/articles?lang=es` sirve la versión `published` (`wiki_articles.published_version_id`) directamente desde MariaDB.
3. **Generador de paquetes offline al publicar (*Publish Hook*):**
   - Cuando un aprobador transiciona una versión de `approved` a `published` en MariaDB, un script de publicación (`tools/sync-db-to-static.mjs`) exporta las versiones `published` hacia `wiki/articles/*.md` y `eval/data/module-*.json`, y ejecuta `node wiki/tools/build-wiki-data.mjs` y `node eval/tools/build-bank.mjs` más `node tools/verify-site.mjs`. Así el bundle offline siempre refleja la última versión aprobada en MariaDB.

---

### 2.4 Telemetría de Simuladores y Gamificación Didaktikos

1. **Inicio y cierre de corrida (`POST /api/v1/simulations/runs`):**
   - Al terminar o validar una práctica en `bevWiring`, `hybridCombined`, `batteryLab`, `autonomy` o `eprix`, el cliente envía el resumen de KPIs a `simulation_runs` y su tabla de detalle (`sim_run_wiring_details`, `sim_run_battery_details`, `sim_run_autonomy_details` o `sim_run_eprix_details`).
2. **Muestreo controlado de telemetría (`POST /api/v1/simulations/runs/:runUuid/telemetry`):**
   - Aunque el motor físico de E-Prix y Battery Lab integra a `dt = 1/120 s` (120 Hz), el cliente acumula en un *ring buffer* una muestra cada `500–1000 ms` (`1–2 Hz`) más cualquier transición de estado (`fault_injected`, `derating_active`, `bms_warning`, `lap_cross`, `thermal_cutoff`) y las envía en un solo lote al finalizar la corrida hacia la tabla particionada `simulation_telemetry_samples`.
3. **Actualización atómica del HUD Didaktikos:**
   - En la misma transacción de cierre de corrida o examen, el backend registra los puntos en `gamification_xp_ledger`, actualiza `user_gamification_state` (`total_xp_points`, `current_level`, `current_rank_id` según `gamification_ranks`) y evalúa `achievements.rule_condition_json` para insertar nuevos desbloqueos en `user_achievements`.

---

## 3. Ajuste de Nginx para Coexistencia Sitio Estático + API

En `/etc/nginx/sites-available/simulador` basta con habilitar un bloque `location /api/v1/` hacia el servicio local de backend, manteniendo intactas las reglas actuales de seguridad para archivos estáticos:

```nginx
location /api/v1/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```
