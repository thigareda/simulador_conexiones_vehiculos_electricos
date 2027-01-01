# Esquema, Contratos API y Diseño de M3 Chips · Didaktikos v3.5.0

## 1. Taxonomía y tokens Material Design 3 Chips (`site/css/m3-chips.css`)

Implementación **100 % CSS vanilla** (cero `@material/web` CDN, cero Roboto CDN, cero `style=` inline), basada en las 4 variantes oficiales de [Material 3 Chips](https://m3.material.io/components/chips/overview) mapeadas a `--ddk-*`:

| Variante M3 | Uso en Didaktikos v3.5.0 | Estado / ARIA | Geometría |
|---|---|---|---|
| **Assist Chip** | Acciones directas (`Ir al simulador`, `Abrir Wiki`, `Promover a ticket`, `Ver guía`) | `<button>` o `<a>`, foco visible | `height: 32px`, `border-radius: 8px`, `padding: 0 12px`, `gap: 8px`, borde `1px` |
| **Filter Chip** | Filtros combinables en la bandeja (`Falla`, `Mejora`, `i18n`, `Crítica`, `IoT`, `Nuevo`) y en `visitas.html` | `aria-pressed="true\|false"`, check SVG al seleccionarse | Superficie tonal (`--ddk-aqua`/`--ddk-sky` al 18 %) en seleccionado |
| **Input Chip** | Etiquetas aplicadas a un reporte (chip de usuario activo en solo lectura; chips generados por clasificador con `×` solo para staff) | `role="listitem"`, botón remover con `aria-label` | Móvil: área táctil ≥ `44–48px` mediante pseudo-padding o `min-height` |
| **Suggestion Chip** | Sugerencias automáticas tras clasificar el comentario (ej. `¿Relacionado con FS-052?`, `Ver CP-09`, `Posible duplicado de FB-2027-0004`) | `<button>` interactivo | Borde punteado o suave tonal |

## 2. Clasificador determinista de feedback (`api/lib/feedback-classifier.mjs`)

Sin APIs externas ni costos por token (zero-dependency, trilingüe `es`/`en`/`zh`):
1. **Normalización:** minúsculas, remoción de diacríticos (`NFD`), truncado seguro a `2000` chars.
2. **Contexto automático del origen:** `page_path` + `module_code` (inferido por whitelist: `IoT/lab.html?case=CP-09` → `mod_iot`, `escaner/` → `mod_can`, `hexapodo/` → `mod_hexapodo`, `wiki/` → `mod_wiki`, `eval/` → `mod_eval`, `web/` → `mod_bev`).
3. **Reglas ponderadas trilingües (`es`/`en`/`zh`):**
   - `tipo_seguridad` (peso alto): `xss|csrf|token|password|contraseña|secreto|leak|漏洞|安全|密码` → eleva severidad mínima a `high`.
   - `tipo_falla`: `error|bug|falla|no funciona|roto|crash|pantalla en blanco|404|500|freeze|broken|doesn't work|故障|报错|崩溃`
   - `tipo_i18n`: `idioma|traducc|ingles|inglés|chino|español|sin traducir|mojibake|accent|acento|translation|language|untranslated|翻译|中文|英文`
   - `tipo_fisica`: `formula|fórmula|ecuación|cálculo|simulación|voltaje|batería|soc|velocidad|sensor|physics|calculation|物理|计算`
   - `tipo_ux`: `botón|boton|menu|menú|móvil|movil|scroll|oscuro|claro|lento|confuso|diseño|mobile|slow|layout|按钮|界面|卡顿`
   - `tipo_contenido`: `wiki|artículo|articulo|cita|explicación|guía|tour|typo|ortografía|spelling|documentation|文章|说明`
   - `tipo_mejora`: `sugerencia|agregar|añadir|mejorar|sería bueno|podría|falta|feature|suggest|improve|add|建议|增加|优化`
4. **Severidad automática:** `critical` (crash/bloqueo/seguridad crítica/pérdida de datos), `high` (falla funcional/examen/compilador), `medium` (default para fallas leves o i18n), `low` (mejoras/sugerencias).
5. **Detección de posibles duplicados:** similitud Jaccard sobre tokens normalizados en los últimos `30` días para el mismo `module_code` (umbral `≥ 0.65` → chip *Suggestion* `Posible duplicado`).
6. **Extensibilidad:** interfaz limpia para conectar opcionalmente un LLM privado/local en el futuro detrás de un `feature_flag`, siempre deshabilitado por defecto.

## 3. Contratos REST (`/api/v1/feedback/*` y `/api/v1/stats/*`)

### Feedback (exige sesión + `X-Didaktikos-CSRF: 1` en escrituras)
- `POST /api/v1/feedback` — **Exige sesión activa obligatoria (`401 unauthorized` si no está autenticado; CERO acceso anónimo)** + `X-Didaktikos-CSRF: 1`. Body aceptado **ESTRICTAMENTE**: `{ comment, pagePath?, moduleCode?, uiLang? }`. **Ignora** cualquier `userId`, `username`, `role`, `email` enviado por el cliente (los obtiene de `authenticateRequest`!). Rate limit: `5 / 5 min` por usuario. Devuelve `201 { ok: true, feedback: { publicCode, status, classifiedType, severity, chips: [...], suggestions: [...] } }`.
- `GET /api/v1/feedback/mine` — Lista los reportes del propio usuario activo con sus chips M3 (sin exponer reportes ajenos).
- `GET /api/v1/feedback?chips=&status=&type=&severity=&module=&q=&page=` — Exclusivo `admin_global`, `admin_institucional` (filtrado por su `institution_id`), `mantenimiento`, `profesor_evaluador`. Devuelve conteo por chip para *Filter Chips* + paginación.
- `PATCH /api/v1/feedback/:publicCode` — Staff autorizado: actualizar `status`, `severity`, `resolution_note`, agregar/quitar *Input Chips* manuales (`source='manual'`), con registro en `audit_logs`.
- `POST /api/v1/feedback/:publicCode/promote-ticket` — Staff (`admin_global`, `mantenimiento`): crea fila en `maintenance_tickets` vinculada (`promoted_ticket_id`) y devuelve `ticket_code`.

### Estadísticas de landing y desglose geográfico/universitario
- `POST /api/v1/stats/visit` — Público (rate limit `10 / min` por `ip_hash`, `verifyCsrfAndOrigin`, filtro de bots `User-Agent`, respeta `DNT: 1` / `Sec-GPC: 1`). Calcula `visitor_hash = HMAC-SHA256(dailySalt, ip + uaFamily)`. **SOLO datos verificados (cero descargas GeoIP, cero librerías externas):** si hay sesión, usa `institutions.country_code`, `campuses.state_region` y `institution_id` (`geo_source='institution'`); si no hay sesión, registra la visita deduplicada con `country_code=NULL`, `state_region=NULL`, `institution_id=NULL` (`geo_source='unknown'`, mostrado honestamente como *Visitante público sin institución verificada*). **Cero IPs en claro.**
- `GET /api/v1/stats/landing` — Público, cacheado `60 s` en memoria: `{ ok: true, registeredUsers, totalVisits, uniqueVisitors30d, breakdownUrl: "visitas.html", geoCoverage: "verified_institution_only" }`.
- `GET /api/v1/stats/geo-breakdown?range=30d|90d|all` — Público, cacheado `120 s`, **solo agregados** (`byCountry`, `byState`, `byUniversity`, `unknownCount`). **Cero IPs, cero correos, cero nombres de alumnos.**

## 4. Seguridad del Globo en `eval/` y `escaner/` (Modo Examen)

- En `eval/index.html` y `eval/piloto.html` durante un intento activo con `eval.strict_anti_cheat`: mostrar aviso discreto o deshabilitar el modal para **no disparar** la regla de `blur`/`visibilitychange`/`copy`/`paste` que anula el examen.
- En `escaner/dist/index.html` cuando `isExam()` es `true` (`exam_4`/`exam_10`): **ocultar o bloquear** el contexto del simulador (`moduleCode: "escaner_obd_exam"`, jamás incluir falla activa, DTC ni PIDs en el payload!).
