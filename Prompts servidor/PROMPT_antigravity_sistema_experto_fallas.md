# PROMPT · Antigravity · Sistema experto de fallas (AMEF) en producción

Implementa en el servidor de didaktikos el **módulo de diagnóstico** completo: base de datos, importación
de las 114 fallas, API, sección del sitio con alta y borrado, y visitante guiado del árbol de decisión.

Trabaja sobre el repo desplegado en `/var/www/didaktikos` (ajusta si difiere) y MariaDB `simulador`.
Ejecuta **en orden** y detente al primer error. No tomes atajos: al final hay criterios numéricos de
aceptación.

---

## 0 · Contexto y reglas

- Stack real: **Node 22+ con `node:http`**, pool propio `api/lib/mariadb-client.mjs`. **Cero dependencias
  nuevas**: nada de Express, multer, ORM ni frameworks de UI.
- El router de `api/server.mjs` es una cadena de `if`; **hay que editarlo a mano** (ver §4).
- Todo es **aditivo e idempotente**. No toques `eval_*`, `users`, `audit_logs` ni el piloto.
- Todo endpoint exige **sesión**. Escrituras: rol `profesor_evaluador` o `admin_global`. Borrado: solo
  `admin_global`. Todas las escrituras pasan por `verifyCsrfAndOrigin` (`X-Didaktikos-CSRF: 1`).
- SQL siempre parametrizado (`?`). Nada de concatenar cadenas.
- Español de México en la UI, unidades del SI, sin caracteres chinos.

## 1 · Datos de origen (ya están en el servidor)

```
Simulador/Conocimiento acumulado/
├── fallas_y_soluciones.json    ← 114 fallas, 7 sistemas, 59 componentes, 48 síntomas,
│                                  55 reglas, 7 árboles con 90 nodos, 36 imágenes
├── AMEF_guia.md                ← método y escalas (referencia)
├── banco_preguntas.json        ← banco v2 (no se toca)
└── media/fallas/*.jpg          ← las 36 imágenes de fallas
```

`_work/` **no se despliega**: no lo uses como fuente. Si falta un archivo, detente y repórtalo.

## 2 · Migración `BDD Design/10_diagnostico.sql`

Crea el archivo con **exactamente** este contenido y aplícalo:

```sql
-- 10_diagnostico.sql · Sistema experto de fallas (AMEF) · aditivo e idempotente
CREATE TABLE IF NOT EXISTS diag_systems (
  id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(40) NOT NULL, name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_system (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_components (
  id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  system_id SMALLINT UNSIGNED NOT NULL,
  code VARCHAR(40) NOT NULL, name VARCHAR(120) NOT NULL,
  function_text VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_comp (code), KEY idx_diag_comp_sys (system_id),
  CONSTRAINT fk_diag_comp_sys FOREIGN KEY (system_id) REFERENCES diag_systems (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_symptoms (
  id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(48) NOT NULL, name VARCHAR(160) NOT NULL, observable VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_sym (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_faults (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  component_id SMALLINT UNSIGNED NOT NULL,
  code VARCHAR(16) NOT NULL,
  mode_text VARCHAR(200) NOT NULL,
  effect_text VARCHAR(500) NULL,
  behavior_text VARCHAR(900) NULL COMMENT 'cómo se comporta el sistema con esta falla',
  severity_oper ENUM('inmoviliza','degrada','solo-aviso') NOT NULL DEFAULT 'degrada',
  prevention VARCHAR(400) NULL,
  time_min SMALLINT UNSIGNED NULL,
  cost ENUM('bajo','medio','alto') NULL,
  dtc_code VARCHAR(32) NULL,
  source VARCHAR(32) NOT NULL,
  confidence ENUM('A','B','C') NOT NULL DEFAULT 'B',
  amef_s TINYINT UNSIGNED NOT NULL,
  amef_o TINYINT UNSIGNED NOT NULL,
  amef_d TINYINT UNSIGNED NOT NULL,
  rpn INT AS (amef_s * amef_o * amef_d) STORED,
  ap ENUM('H','M','L') NOT NULL,
  porque_s VARCHAR(300) NOT NULL,
  porque_o VARCHAR(300) NOT NULL,
  porque_d VARCHAR(300) NOT NULL,
  recommended VARCHAR(300) NOT NULL,
  occurrence_assumed TINYINT(1) NOT NULL DEFAULT 1,
  image_path VARCHAR(255) NULL,
  image_alt VARCHAR(200) NULL,
  status ENUM('activa','inactiva') NOT NULL DEFAULT 'activa',
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL, deleted_by BIGINT UNSIGNED NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_fault_code (code),
  KEY idx_diag_fault_comp (component_id), KEY idx_diag_fault_rpn (rpn),
  KEY idx_diag_fault_ap (ap), KEY idx_diag_fault_status (status, deleted_at),
  CONSTRAINT fk_diag_fault_comp FOREIGN KEY (component_id) REFERENCES diag_components (id),
  CONSTRAINT chk_diag_s CHECK (amef_s BETWEEN 1 AND 10),
  CONSTRAINT chk_diag_o CHECK (amef_o BETWEEN 1 AND 10),
  CONSTRAINT chk_diag_d CHECK (amef_d BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_fault_symptoms (
  fault_id INT UNSIGNED NOT NULL, symptom_id SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (fault_id, symptom_id),
  CONSTRAINT fk_dfs_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE,
  CONSTRAINT fk_dfs_sym FOREIGN KEY (symptom_id) REFERENCES diag_symptoms (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_causes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, fault_id INT UNSIGNED NOT NULL,
  orden TINYINT UNSIGNED NOT NULL DEFAULT 1,
  text_text VARCHAR(255) NOT NULL, why_text VARCHAR(255) NOT NULL,
  frequency ENUM('alta','media','baja') NULL,
  PRIMARY KEY (id), KEY idx_diag_cause_fault (fault_id),
  CONSTRAINT fk_diag_cause_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_tests (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, fault_id INT UNSIGNED NOT NULL,
  test_text VARCHAR(255) NOT NULL, tool_text VARCHAR(160) NULL, point_text VARCHAR(160) NULL,
  expected_text VARCHAR(160) NULL, threshold VARCHAR(160) NULL,
  PRIMARY KEY (id), KEY idx_diag_test_fault (fault_id),
  CONSTRAINT fk_diag_test_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_actions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, fault_id INT UNSIGNED NOT NULL,
  step_no TINYINT UNSIGNED NOT NULL, step_text VARCHAR(255) NOT NULL,
  part_text VARCHAR(120) NULL, verify_text VARCHAR(200) NULL,
  PRIMARY KEY (id), KEY idx_diag_action_fault (fault_id),
  CONSTRAINT fk_diag_action_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_rules (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, code VARCHAR(16) NOT NULL,
  symptom_id SMALLINT UNSIGNED NULL, context_json JSON NULL, test_json JSON NULL,
  fault_id INT UNSIGNED NOT NULL, probability ENUM('alta','media','baja') NOT NULL,
  descarts_json JSON NULL, source VARCHAR(32) NULL, confidence ENUM('A','B','C') NOT NULL DEFAULT 'B',
  PRIMARY KEY (id), UNIQUE KEY uq_diag_rule (code), KEY idx_diag_rule_fault (fault_id),
  CONSTRAINT fk_diag_rule_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_trees (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  system_id SMALLINT UNSIGNED NOT NULL,
  code VARCHAR(24) NOT NULL, name VARCHAR(120) NOT NULL, root_code VARCHAR(24) NOT NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_tree (code), KEY idx_diag_tree_sys (system_id),
  CONSTRAINT fk_diag_tree_sys FOREIGN KEY (system_id) REFERENCES diag_systems (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_tree_nodes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tree_id INT UNSIGNED NOT NULL,
  code VARCHAR(24) NOT NULL,
  kind ENUM('pregunta','hallazgo') NOT NULL,
  text_text VARCHAR(255) NOT NULL,
  next_json JSON NULL,
  fault_id INT UNSIGNED NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_node (tree_id, code),
  KEY idx_diag_node_fault (fault_id),
  CONSTRAINT fk_diag_node_tree FOREIGN KEY (tree_id) REFERENCES diag_trees (id) ON DELETE CASCADE,
  CONSTRAINT fk_diag_node_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_media (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, fault_id INT UNSIGNED NOT NULL,
  path VARCHAR(255) NOT NULL, alt_text VARCHAR(200) NULL,
  kind ENUM('foto','diagrama','captura') NOT NULL DEFAULT 'foto',
  source_ref VARCHAR(32) NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_diag_media_fault (fault_id),
  CONSTRAINT fk_diag_media_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW vw_diag_faults AS
SELECT f.id, f.code, s.code AS sistema, c.code AS componente, c.name AS componente_nombre,
       f.mode_text, f.effect_text, f.behavior_text, f.severity_oper, f.dtc_code,
       f.amef_s, f.amef_o, f.amef_d, f.rpn, f.ap, f.image_path, f.image_alt,
       f.status, f.deleted_at, f.updated_at
FROM diag_faults f
JOIN diag_components c ON c.id = f.component_id
JOIN diag_systems s ON s.id = c.system_id
WHERE f.deleted_at IS NULL;

CREATE OR REPLACE VIEW vw_diag_amef AS
SELECT s.name AS sistema, f.ap, COUNT(*) AS fallas, ROUND(AVG(f.rpn),1) AS rpn_medio,
       MIN(f.rpn) AS rpn_min, MAX(f.rpn) AS rpn_max
FROM diag_faults f
JOIN diag_components c ON c.id = f.component_id
JOIN diag_systems s ON s.id = c.system_id
WHERE f.deleted_at IS NULL
GROUP BY s.name, f.ap ORDER BY s.name, f.ap;
```

Aplicación y verificación:

```bash
mysql simulador < "Simulador/BDD Design/10_diagnostico.sql"
mysql simulador -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='simulador' AND table_name LIKE 'diag%' AND table_type='BASE TABLE';"
# debe dar 12 tablas (más 2 vistas, que no se cuentan aquí)
```

## 3 · Importador `tools/import-diag-faults.mjs`

Crea el script. **Simulación por defecto**; escribe con `--apply`; `--replace` borra solo lo importado
(filtra por `source <> 'manual'`) y recarga.

### 3.1 Mapeo del JSON

| JSON | Destino |
|---|---|
| `sistemas[].id/nombre` | `diag_systems.code/name` |
| `componentes[].id/nombre/sistema/funcion` | `diag_components` |
| `sintomas[].id/nombre/observable` | `diag_symptoms` |
| `fallas[].id` | `diag_faults.code` |
| `fallas[].componente` | `component_id` (por código) |
| `fallas[].modo_falla` | `mode_text` |
| `fallas[].efecto` | `effect_text` |
| `fallas[].severidad_operativa` | `severity_oper` |
| `fallas[].prevencion`, `tiempo_min`, `costo`, `codigo_dtc` | columnas homólogas |
| `fallas[].fuente`, `confianza` | `source`, `confidence` |
| `fallas[].amef.S/O/D` | `amef_s/o/d` |
| `fallas[].amef.porque_s/o/d`, `accion_recomendada`, `ocurrencia_supuesta` | columnas homólogas |
| `fallas[].sintomas[]` | `diag_fault_symptoms` |
| `fallas[].causas[]` | `diag_causes` (orden = posición) |
| `fallas[].deteccion{prueba,herramienta,punto,esperado,umbral}` | `diag_tests` (una fila por falla) |
| `fallas[].accion.pasos[]` | `diag_actions` (step_no 1..n, `part_text` = `accion.repuesto`, `verify_text` en la última) |
| `fallas[].imagen` + `imagen_alt` | `diag_media` + `image_path`/`image_alt` |
| `reglas[]` | `diag_rules` (`code`=id, `probability`=entonces.probabilidad, `fault_id`=entonces.falla, `context_json`=si.contexto, `test_json`=si.prueba, `descarts_json`=pruebas_descartes) |
| `arboles[]` | `diag_trees` (code = sistema, root_code = raiz); nodos → `diag_tree_nodes` |

### 3.2 Reglas de importación

1. **`behavior_text`**: si el JSON trae `comportamiento` o `behavior_text`, úsalo; si no, compón:
   `efecto + " " + frase según severidad_operativa` ("inmoviliza el vehículo", "degrada la función",
   "solo genera un aviso"). **No inventes datos técnicos**: es una frase de comportamiento, no un dato.
2. **`ap`**: calcúlala en el servidor (no confíes en el JSON):
   `H si S≥9 o (S≥7 y O≥6) o RPN>200; M si RPN>100 o S≥7; L en el resto`.
3. **`image_path`**: `/media/fallas/<archivo>`; copia los 36 JPG de
   `Conocimiento acumulado/media/fallas/` a `site/media/fallas/` sin recomprimir. Al final verifica que
   cada ruta exista en disco y **falla** si falta alguna.
4. **Idempotencia**: `INSERT ... ON DUPLICATE KEY UPDATE` por `code`; los hijos se reemplazan por falla
   (borra y vuelve a insertar causas/pruebas/acciones de esa falla dentro de la transacción).
5. **Integridad**: toda falla debe tener ≥1 causa, ≥1 prueba y ≥1 acción; si el JSON no la tiene, falla
   con el `code` en el mensaje.
6. Al final imprime y **compara** con el JSON:

```
sistemas 7 · componentes 59 · síntomas 48 · fallas 114
causas N · pruebas 114 · acciones M · reglas 55 · árboles 7 · nodos 90 · medios 36
```

Si un conteo no coincide, hace ROLLBACK y termina con código 1.

```bash
node tools/import-diag-faults.mjs             # simulación
node tools/import-diag-faults.mjs --apply     # carga
mysql simulador -e "SELECT COUNT(*) FROM diag_faults; SELECT COUNT(*) FROM diag_tree_nodes;"
```

## 4 · Rutas `api/lib/diag-routes.mjs` y montaje

Crea `export async function handleDiagRoutes(ctx)` que atienda `/api/v1/diag/*` y devuelva `true` si
respondió. Destructura del `ctx`: `req, res, method, path, reqUrl, db, COOKIE_NAME, sendJson,
readJsonBody, authenticateRequest, writeAuditLog, verifyCsrfAndOrigin, getClientIp, hasRole`.

### 4.1 Endpoints

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/v1/diag/systems` | `{sistemas:[{code,name,fallas}]}` |
| GET | `/api/v1/diag/components?system=` | `{componentes:[{code,name,fallas}]}` |
| GET | `/api/v1/diag/symptoms` | `{sintomas:[...]}` |
| GET | `/api/v1/diag/faults?q=&system=&component=&ap=&severity=&limit=20&offset=0` | `{total, fallas:[{code,sistema,componente,modo,ap,rpn,s,o,d,image_path}]}` |
| GET | `/api/v1/diag/faults/:code` | `{falla, causas, pruebas, acciones, sintomas, reglas, medios, amef}` |
| POST | `/api/v1/diag/faults` | crea; `201 {code}` |
| PATCH | `/api/v1/diag/faults/:code` | actualiza; `200 {ok}` |
| DELETE | `/api/v1/diag/faults/:code` | borrado lógico; `204` |
| POST | `/api/v1/diag/faults/:code/imagen` | sube imagen (≤4 MB, JPEG/PNG); `201 {path}` |
| GET | `/api/v1/diag/tree/:system` | árbol completo: `{tree, nodos:[{code,kind,text,next,fault_code}]}` |
| GET | `/api/v1/diag/amef` | `{porSistema, top:[...10]}` |
| GET | `/api/v1/diag/export.json` | respaldo completo (solo admin) |

### 4.2 Validación y seguridad

- `POST`/`PATCH`: `modo_text` 5–200; `source` con patrón `[F##·s##]` o `[L#·p###]`; `S/O/D` enteros 1–10;
  enums válidos; ≥1 causa con `porque`; ≥1 prueba con `umbral`; ≥1 paso. Errores `400` con el campo.
- `ap` y `rpn`: **los calcula el servidor**; si el cliente manda `ap`, se ignora.
- `code`: si no llega en `POST`, asigna el siguiente libre `F-9xx` (empieza en `F-900` y busca hueco).
- `DELETE`: exige `admin_global`; `UPDATE diag_faults SET deleted_at=NOW(), deleted_by=?`; responde 204.
- `PATCH {restaurar:true}` (admin) limpia `deleted_at`.
- Imagen: valida firma (`FFD8FF` JPEG / `89504E47` PNG), tamaño ≤ 4 MB, nombre `f<code>_<hash8>.<ext>`,
  guarda en `site/media/fallas/`, inserta en `diag_media` y actualiza `image_path`.
- `writeAuditLog` en crear, editar, borrar, restaurar y subir imagen
  (`diag_fault_create`, `diag_fault_update`, `diag_fault_delete`, `diag_fault_restore`, `diag_fault_image`).
- CSRF y origen con `verifyCsrfAndOrigin(req)` en todos los `POST`/`PATCH`/`DELETE`.
- Rate limit simple por IP en `POST /faults` (reutiliza `RateLimiter` si está en el `ctx`; si no, limita
  con una ventana en memoria de 20 altas por hora).

### 4.3 Montaje (no opcional)

> Copiar el módulo **no publica las rutas**. Sin este paso todo devuelve `404`.

En `api/server.mjs`:

```js
import { handleDiagRoutes } from "./lib/diag-routes.mjs";
// … antes del bloque handledTeacher:
const handledDiag = await handleDiagRoutes({
  req, res, method, path, reqUrl, db, COOKIE_NAME,
  sendJson, readJsonBody, authenticateRequest, writeAuditLog,
  verifyCsrfAndOrigin, getClientIp, hasRole,
});
if (handledDiag) return;
```

Verificación obligatoria:

```bash
grep -n "handleDiagRoutes" api/server.mjs            # dos líneas
grep -n "if (handledDiag) return;" api/server.mjs    # una línea
systemctl restart didaktikos-api
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:PORT/api/v1/diag/systems   # 401, nunca 404
```

## 5 · La sección del sitio: `site/diag/`

Crea la carpeta con cuatro páginas y dos archivos de apoyo:

```
site/diag/index.html     · catálogo y buscador
site/diag/falla.html     · ficha de una falla (?code=F-003)
site/diag/editor.html    · alta y edición (?code=… o vacío)
site/diag/arbol.html     · visitante del árbol de decisión (?system=SIS-TRACCION)
site/diag/diag.css
site/diag/diag.js
```

Todas usan `site/js/session-gate.js` con `data-login-path="../../login.html"`, la cabecera
`X-Didaktikos-CSRF: 1` en escrituras y rutas relativas con `data-site-root="../../"`.

**`index.html`**: buscador por texto; filtros por sistema, componente, AP y severidad; tabla con código,
componente, modo, S/O/D, RPN coloreado (H rojo, M ámbar, L verde), miniatura y botón «Abrir»; total y
paginación; botón «Nueva falla» visible solo para profesor/admin.

**`falla.html`**: la ficha completa:
1. Encabezado: código, componente, sistema, AP y RPN.
2. **«Cómo se comporta el sistema con esta falla»** en un bloque destacado (`behavior_text`), y debajo
   efecto y severidad operativa.
3. **AMEF**: tabla S/O/D/RPN/AP con las tres justificaciones y la acción recomendada.
4. **Causas**, **pruebas** (prueba, herramienta, punto, esperado, umbral), **acciones** numeradas con
   repuesto y verificación, **síntomas** y **reglas** asociadas.
5. **Imagen** grande desde `/media/fallas/...` con su `alt`; si no hay, marcador «sin imagen».
6. Botones «Editar», «Desactivar» (admin, con confirmación) y «Volver».

**`editor.html`**: formulario fiel al AMEF:
- modo, componente (select desde la API), efecto, **comportamiento**, severidad operativa, prevención,
  tiempo, costo, DTC, fuente y confianza.
- **S, O y D** con las anclas visibles (1–10) y justificación obligatoria; vista previa en vivo de
  RPN y AP; aviso cuando `S ≥ 9`.
- Repetidores de causas, pruebas y pasos (mínimo 1 de cada uno).
- Subida de imagen con vista previa y barra de progreso.
- Guardar con `POST` o `PATCH` y redirigir a la ficha; mostrar errores del servidor.

**`arbol.html`**: recorre el árbol del sistema: muestra la pregunta, botones por cada respuesta
(`next_json`), y al llegar a una hoja muestra la falla con enlace a su ficha. Botón «Reiniciar» y miga
de pan.

## 6 · Nginx

```nginx
location /diag/ {
  alias /var/www/didaktikos/Simulador/site/diag/;
  index index.html;
  try_files $uri $uri/ =404;
}

location /media/fallas/ {
  alias /var/www/didaktikos/Simulador/site/media/fallas/;
  access_log off;
  expires 30d;
  add_header Cache-Control "public, max-age=2592000, immutable";
  try_files $uri =404;
}
```

`client_max_body_size 8m;` si no está ya. Luego `nginx -t && systemctl reload nginx`.

## 7 · Pruebas y aceptación

```bash
cd /var/www/didaktikos/Simulador
node --check api/lib/diag-routes.mjs
node tools/import-diag-faults.mjs            # simulación
systemctl restart didaktikos-api && systemctl is-active didaktikos-api
```

Pruebas con sesión de profesor (`BASE=https://didaktikos.com.mx/api/v1`, `-b cookies.txt`):

```bash
curl -s "$BASE/diag/systems"
curl -s "$BASE/diag/faults?q=aislamiento&ap=H&limit=5"
curl -s "$BASE/diag/faults/F-003"
curl -s "$BASE/diag/tree/SIS-TRACCION"
curl -s "$BASE/diag/amef"
curl -s -X POST "$BASE/diag/faults" -H "Content-Type: application/json" -H "X-Didaktikos-CSRF: 1" -d @alta.json
curl -s -X DELETE "$BASE/diag/faults/F-900" -H "X-Didaktikos-CSRF: 1" -o /dev/null -w "%{http_code}\n"
```

**Criterios obligatorios**

- [ ] Router editado: `grep -c "handleDiagRoutes" api/server.mjs` = 2; `if (handledDiag) return;` = 1.
- [ ] Sin sesión, `/api/v1/diag/systems` devuelve **401** (no 404); con rol alumno, un `POST` devuelve **403**.
- [ ] `diag_systems` **7** · `diag_components` **59** · `diag_symptoms` **48** · `diag_faults` **114**.
- [ ] `diag_rules` **55** · `diag_trees` **7** · `diag_tree_nodes` **90** · `diag_media` **36**.
- [ ] Los 36 archivos existen en `site/media/fallas/` y las rutas de `image_path` responden 200.
- [ ] `vw_diag_amef` devuelve los 7 sistemas; el top por RPN coincide con: 180, 180, 160, 150, 144.
- [ ] `/diag/index.html` lista, filtra y pagina; `/diag/falla.html?code=F-003` muestra comportamiento,
      AMEF, causas, pruebas y acciones; `/diag/editor.html` da de alta y edita; `/diag/arbol.html` recorre
      los 7 árboles.
- [ ] El borrado es lógico (`deleted_at` no nulo), solo admin, y la falla desaparece del listado.
- [ ] El alta manual queda con `source='manual'` para que `--replace` no la borre.
- [ ] No se rompió el piloto: `node tools/piloto-formas-test.mjs` (12/12) y `/eval/piloto.html` sigue abriendo.

**Rollback**

```bash
mysql simulador -e "DROP VIEW IF EXISTS vw_diag_amef, vw_diag_faults;"
mysql simulador -e "DROP TABLE IF EXISTS diag_media, diag_tree_nodes, diag_trees, diag_rules,
  diag_actions, diag_tests, diag_causes, diag_fault_symptoms, diag_faults, diag_symptoms,
  diag_components, diag_systems;"
# revertir el import y el bloque de montaje en api/server.mjs
systemctl restart didaktikos-api
```

## 8 · Informe final

Entrega: versión de Node, fecha y resultado de la migración, conteos reales de cada tabla, los cinco
RPN más altos, código HTTP de cada endpoint probado, capturas o rutas verificadas de las cuatro páginas,
y cualquier desviación con su motivo. **Nada de «quedó listo» sin números.**
