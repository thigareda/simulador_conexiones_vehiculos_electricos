# PROMPT · Antigravity · Piloto psicométrico + Sistema experto de fallas en producción

Vas a ejecutar esto **en el servidor de didaktikos** (no en la máquina de desarrollo). Trabajas sobre el
repo ya desplegado en `/var/www/didaktikos` (ajusta la ruta si difiere) y sobre MariaDB `simulador`.
Ejecuta **en orden**, verifica cada paso y **detente al primer error**. No borres datos ni tablas de v1.

## Reglas de la casa

1. **Cero dependencias nuevas.** Node 22+ con `node:http` y el pool propio `api/lib/mariadb-client.mjs`.
   No instales Express, Fastify, multer, ORM ni similares.
2. **No toques el banco v1** ni las tablas `eval_*` existentes salvo lo que dice este documento.
3. **Todo lo nuevo es aditivo e idempotente** (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE VIEW`).
4. **Todo endpoint nuevo exige sesión**; las escrituras exigen rol `profesor_evaluador` o `admin_global`
   y pasan por `verifyCsrfAndOrigin` (cabecera `X-Didaktikos-CSRF: 1`).
5. **Nada de concatenar SQL**: usa parámetros `?` del pool.
6. **Nada de secretos en el repo**. La configuración de BD va por variables de entorno (`DB_*`).
7. Antes de tocar nada: `git status --short` limpio o anotado, y respaldo de la BD (paso 1).

---

## Datos de origen · ya están en el servidor

Los insumos **no se generan en el servidor**: ya vienen en el repo, dentro de la carpeta de conocimiento
acumulado del sitio.

```
Simulador/Conocimiento acumulado/
├── banco_preguntas.json          ← banco v2 · 217 reactivos (el servidor lo carga al arrancar)
├── fallas_y_soluciones.json      ← 114 fallas + AMEF + reglas + 36 imágenes referenciadas
├── Piloto_psicometrico.md        ← diseño del piloto (referencia, no se importa)
├── AMEF_guia.md                  ← método AMEF (referencia)
├── tipos_pregunta.xml            ← contrato de los cinco tipos (referencia)
├── media/fallas/*.jpg            ← las 36 imágenes de fallas
└── piloto/
    ├── formas.json               ← las cinco formas A–E con sus 297 posiciones
    └── analizar_piloto.py        ← analizador de respuestas (opcional en el servidor)
```

Reglas:

- Los importadores leen **solo** de `Simulador/Conocimiento acumulado/` (o de su ruta relativa); `_work/`
  **no se despliega** y no debe usarse como fuente en el servidor.
- `tools/import-piloto-formas.mjs` ya busca primero `Conocimiento acumulado/piloto/formas.json` y deja
  `_work/` como respaldo de desarrollo.
- `tools/import-diag-faults.mjs` (que crearás) debe leer `Conocimiento acumulado/fallas_y_soluciones.json`
  y copiar `Conocimiento acumulado/media/fallas/*.jpg` a `site/media/fallas/`.
- Esta carpeta es una **copia idéntica** del conocimiento del proyecto; no la edites en el servidor: si
  falta un archivo, detente y repórtalo.

---

# PARTE A · Piloto psicométrico

## A1 · Respaldo y estado

```bash
cd /var/www/didaktikos
git status --short
node -v                      # debe ser >= 22
systemctl status didaktikos-api --no-pager
mysqldump --single-transaction simulador > /root/simulador_$(date +%F_%H%M).sql
```

## A2 · Migración del piloto

El archivo ya existe en el repo: `Simulador/BDD Design/09_piloto_psicometrico.sql`.
Contiene `piloto_formas`, `piloto_forma_items`, `piloto_aplicaciones` (con `payload_json` y `seed`),
`piloto_respuestas`, `vw_piloto_respuestas` y `vw_piloto_avance`.

```bash
mysql simulador < "Simulador/BDD Design/09_piloto_psicometrico.sql"
mysql simulador -e "SHOW TABLES LIKE 'piloto%'; SELECT * FROM vw_piloto_avance;"
```

Verifica que `piloto_aplicaciones` tenga las columnas `seed` y `payload_json`:

```bash
mysql simulador -e "SHOW COLUMNS FROM piloto_aplicaciones;"
```

## A3 · Cargar las cinco formas

```bash
cd /var/www/didaktikos/Simulador
node tools/import-piloto-formas.mjs            # simulación: debe listar A 60, B 60, C/D/E 59
node tools/import-piloto-formas.mjs --apply    # carga y verifica contra eval_questions
mysql simulador -e "SELECT forma_id, COUNT(*) FROM piloto_forma_items GROUP BY forma_id;"
```

Debe dar 20 anclas por forma y 217 reactivos distintos en total:

```bash
mysql simulador -e "SELECT COUNT(DISTINCT item_id) AS distintos FROM piloto_forma_items;"
```

## A4 · Montar las rutas del piloto

El módulo ya existe en el repo: `Simulador/api/lib/piloto-routes.mjs` (expone `handlePilotoRoutes`).

> **ATENCIÓN · esto no se hace solo.** Copiar el módulo no publica ninguna ruta: el router de
> `Simulador/api/server.mjs` es una cadena de `if` y hay que **editar el archivo a mano** en dos puntos.
> Si te saltas este paso, los endpoints devolverán `404 endpoint_not_found` aunque el módulo exista.
> No es opcional y no vale «queda pendiente»: verifica con los comandos del final.

Edita `Simulador/api/server.mjs` en dos puntos:

1. **Import**, junto a `handleTeacherRoutes`:

```js
import { handlePilotoRoutes } from "./lib/piloto-routes.mjs";
```

2. **Montaje**, justo **antes** del bloque `const handledTeacher = await handleTeacherRoutes({...})`:

```js
const handledPiloto = await handlePilotoRoutes({
  req, res, method, path, reqUrl, db,
  COOKIE_NAME,
  sendJson, readJsonBody, authenticateRequest,
  writeAuditLog, verifyCsrfAndOrigin, getClientIp, hasRole,
});
if (handledPiloto) return;
```

Comprueba que `getClientIp` está importado en `server.mjs`; si no, añádelo al import de `./lib/security.mjs`.
Si `verifyCsrfAndOrigin` no estaba importado, añádelo también.

**Verificación obligatoria del montaje** (las tres deben pasar):

```bash
grep -n "handlePilotoRoutes" api/server.mjs
# debe mostrar DOS líneas: el import y la llamada

grep -n "if (handledPiloto) return;" api/server.mjs
# debe mostrar UNA línea

systemctl restart didaktikos-api
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:PORT/api/v1/piloto/formas
# debe dar 401 (sin sesión). Si da 404, el montaje NO está hecho: vuelve a este paso.
```

Si el bloque de profesor no existe con ese nombre exacto, monta el piloto justo antes del
`return sendJson(res, 404, ...)` del router y deja constancia en el informe.

## A5 · Páginas del piloto

Ya existen en el repo y solo hay que publicarlas:

- `Simulador/eval/piloto.html`
- `Simulador/eval/piloto.js`
- `Simulador/eval/piloto.css`

El enlace **ya está puesto** en `Simulador/hub.html` (tarjeta «Piloto psicométrico» y menú) y en
`Simulador/eval/index.html` (menú). No lo dupliques ni lo muevas.

Nginx ya sirve `Simulador/eval/` como raíz estática; confirma que `https://didaktikos.com.mx/eval/piloto.html`
responde 200 y que la CSP no bloquea `piloto.js` (debe ser `script-src 'self'`).

## A6 · Prueba de humo del piloto

1. Entra con un usuario alumno.
2. Abre `/eval/piloto.html`, acepta el consentimiento y comienza.
3. Responde 3 reactivos y recarga la página: debe reanudar el mismo folio.
4. Termina y verifica:

```bash
mysql simulador -e "SELECT folio, forma_id, estado, nota, correctas, errores, omitidas FROM piloto_aplicaciones ORDER BY id DESC LIMIT 3;"
mysql simulador -e "SELECT COUNT(*) FROM piloto_respuestas;"
```

5. Con un usuario profesor: `GET /api/v1/piloto/admin/detalle?forma=A` y descarga de
   `/api/v1/piloto/admin/export.csv`. **El CSV debe abrir en el analizador**:

```bash
node tools/export-piloto.mjs --out=/tmp/piloto.csv
python3 _work/piloto/analizar_piloto.py /tmp/piloto.csv   # si hay python3 en el servidor
```

---

# PARTE B · Sistema experto de fallas

## B1 · Migración de diagnóstico

Crea el archivo `Simulador/BDD Design/10_diagnostico.sql` **con este contenido exacto** y aplícalo.
Es aditivo, idempotente y no toca nada existente.

```sql
-- 10_diagnostico.sql · Sistema experto de fallas (AMEF)
CREATE TABLE IF NOT EXISTS diag_systems (
  id            SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(40) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_system (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_components (
  id            SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  system_id     SMALLINT UNSIGNED NOT NULL,
  code          VARCHAR(40) NOT NULL,
  name          VARCHAR(120) NOT NULL,
  function_text VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_comp (code),
  KEY idx_diag_comp_sys (system_id),
  CONSTRAINT fk_diag_comp_sys FOREIGN KEY (system_id) REFERENCES diag_systems (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_symptoms (
  id            SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(48) NOT NULL,
  name          VARCHAR(160) NOT NULL,
  observable    VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_diag_sym (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_faults (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  component_id    SMALLINT UNSIGNED NOT NULL,
  code            VARCHAR(16) NOT NULL,
  mode_text       VARCHAR(200) NOT NULL,
  effect_text     VARCHAR(500) NULL,
  behavior_text   VARCHAR(900) NULL COMMENT 'cómo se comporta el sistema con esta falla',
  severity_oper   ENUM('inmoviliza','degrada','solo-aviso') NOT NULL DEFAULT 'degrada',
  prevention      VARCHAR(400) NULL,
  time_min        SMALLINT UNSIGNED NULL,
  cost            ENUM('bajo','medio','alto') NULL,
  dtc_code        VARCHAR(32) NULL,
  source          VARCHAR(32) NOT NULL,
  confidence      ENUM('A','B','C') NOT NULL DEFAULT 'B',
  amef_s          TINYINT UNSIGNED NOT NULL,
  amef_o          TINYINT UNSIGNED NOT NULL,
  amef_d          TINYINT UNSIGNED NOT NULL,
  rpn             INT AS (amef_s * amef_o * amef_d) STORED,
  ap              ENUM('H','M','L') NOT NULL,
  porque_s        VARCHAR(300) NOT NULL,
  porque_o        VARCHAR(300) NOT NULL,
  porque_d        VARCHAR(300) NOT NULL,
  recommended     VARCHAR(300) NOT NULL,
  occurrence_assumed TINYINT(1) NOT NULL DEFAULT 1,
  image_path      VARCHAR(255) NULL,
  image_alt       VARCHAR(200) NULL,
  status          ENUM('activa','inactiva') NOT NULL DEFAULT 'activa',
  created_by      BIGINT UNSIGNED NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME NULL,
  deleted_by      BIGINT UNSIGNED NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_diag_fault_code (code),
  KEY idx_diag_fault_comp (component_id),
  KEY idx_diag_fault_rpn (rpn),
  KEY idx_diag_fault_ap (ap),
  KEY idx_diag_fault_status (status, deleted_at),
  CONSTRAINT fk_diag_fault_comp FOREIGN KEY (component_id) REFERENCES diag_components (id),
  CONSTRAINT chk_diag_s CHECK (amef_s BETWEEN 1 AND 10),
  CONSTRAINT chk_diag_o CHECK (amef_o BETWEEN 1 AND 10),
  CONSTRAINT chk_diag_d CHECK (amef_d BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_fault_symptoms (
  fault_id      INT UNSIGNED NOT NULL,
  symptom_id    SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (fault_id, symptom_id),
  CONSTRAINT fk_dfs_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE,
  CONSTRAINT fk_dfs_sym FOREIGN KEY (symptom_id) REFERENCES diag_symptoms (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_causes (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  orden         TINYINT UNSIGNED NOT NULL DEFAULT 1,
  text_text     VARCHAR(255) NOT NULL,
  why_text      VARCHAR(255) NOT NULL,
  frequency     ENUM('alta','media','baja') NULL,
  PRIMARY KEY (id), KEY idx_diag_cause_fault (fault_id),
  CONSTRAINT fk_diag_cause_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_tests (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  test_text     VARCHAR(255) NOT NULL,
  tool_text     VARCHAR(160) NULL,
  point_text    VARCHAR(160) NULL,
  expected_text VARCHAR(160) NULL,
  threshold     VARCHAR(160) NULL,
  PRIMARY KEY (id), KEY idx_diag_test_fault (fault_id),
  CONSTRAINT fk_diag_test_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_actions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  step_no       TINYINT UNSIGNED NOT NULL,
  step_text     VARCHAR(255) NOT NULL,
  part_text     VARCHAR(120) NULL,
  verify_text   VARCHAR(200) NULL,
  PRIMARY KEY (id), KEY idx_diag_action_fault (fault_id),
  CONSTRAINT fk_diag_action_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_rules (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(16) NOT NULL,
  symptom_id    SMALLINT UNSIGNED NULL,
  context_json  JSON NULL,
  test_json     JSON NULL,
  fault_id      INT UNSIGNED NOT NULL,
  probability   ENUM('alta','media','baja') NOT NULL,
  descarts_json JSON NULL,
  source        VARCHAR(32) NULL,
  confidence    ENUM('A','B','C') NOT NULL DEFAULT 'B',
  PRIMARY KEY (id), UNIQUE KEY uq_diag_rule (code),
  KEY idx_diag_rule_fault (fault_id),
  CONSTRAINT fk_diag_rule_fault FOREIGN KEY (fault_id) REFERENCES diag_faults (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diag_media (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fault_id      INT UNSIGNED NOT NULL,
  path          VARCHAR(255) NOT NULL,
  alt_text      VARCHAR(200) NULL,
  kind          ENUM('foto','diagrama','captura') NOT NULL DEFAULT 'foto',
  source_ref    VARCHAR(32) NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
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
SELECT s.name AS sistema, ap, COUNT(*) AS fallas, ROUND(AVG(rpn),1) AS rpn_medio,
       MIN(rpn) AS rpn_min, MAX(rpn) AS rpn_max
FROM diag_faults f JOIN diag_components c ON c.id=f.component_id
JOIN diag_systems s ON s.id=c.system_id
WHERE f.deleted_at IS NULL
GROUP BY s.name, ap ORDER BY s.name, ap;
```

Aplícalo:

```bash
mysql simulador < "Simulador/BDD Design/10_diagnostico.sql"
mysql simulador -e "SHOW TABLES LIKE 'diag%';"
```

## B2 · Importar las fallas del JSON a la base

Crea `Simulador/tools/import-diag-faults.mjs` con este comportamiento:

- Lee `Simulador/Conocimiento acumulado/fallas_y_soluciones.json`.
- **Modo simulación por defecto**; escribe solo con `--apply`; `--replace` borra las fallas importadas
  antes de recargar (nunca toca las creadas a mano: filtra por `source` distinto de `manual`).
- Orden de carga:
  1. `diag_systems` (7) y `diag_components` (59) con sus códigos tal cual (`SIS-*`, `CMP-*`).
  2. `diag_symptoms` (48).
  3. `diag_faults` (114) con: `code` = `id` del JSON, `mode_text`, `effect_text`,
     `behavior_text` = `efecto` + " " + `severidad_operativa` (o el campo `comportamiento` si existe),
     `severity_oper`, `prevention`, `time_min`, `cost`, `dtc_code`, `source`, `confidence`,
     S/O/D del bloque `amef`, `porque_*`, `recommended`, `occurrence_assumed`.
  4. `diag_fault_symptoms`, `diag_causes`, `diag_tests` (una fila por falla, con los cinco campos de
     `deteccion`), `diag_actions` (un paso por elemento de `accion.pasos`, con `part_text` y
     `verify_text`).
  5. `diag_rules` (55) con `symptom_id` resuelto por código, `context_json`, `test_json`,
     `descarts_json`, `probability` y `source`.
  6. `diag_media`: una fila por falla con `imagen` no nula, `path` = `/media/fallas/<archivo>`,
     `alt_text` = `imagen_alt`, `source_ref` = `imagen_origen.F + slide`.
- **Imágenes:** copia `Conocimiento acumulado/media/fallas/*.jpg` a `site/media/fallas/`
  (`mkdir -p`), sin recomprimir; comprueba que cada `image_path` exista en disco al final.
- **Cálculo de `ap` en el servidor**, con la misma regla del proyecto:
  `H si S≥9 o (S≥7 y O≥6) o RPN>200; M si RPN>100 o S≥7; L en el resto`.
- Al final imprime: sistemas, componentes, síntomas, fallas, causas, pruebas, acciones, reglas y medios
  cargados, y **falla si algún conteo no coincide** con el JSON (114 / 55 / 59 / 48 / 7).

```bash
node tools/import-diag-faults.mjs            # simulación
node tools/import-diag-faults.mjs --apply    # carga
mysql simulador -e "SELECT COUNT(*) FROM diag_faults; SELECT COUNT(*) FROM diag_rules;"
mysql simulador -e "SELECT * FROM vw_diag_amef;"
```

## B3 · Rutas del sistema experto

Crea `Simulador/api/lib/diag-routes.mjs` con `export async function handleDiagRoutes(ctx)` y estas rutas
(todas con sesión; escrituras con rol `profesor_evaluador` o `admin_global`; borrado solo `admin_global`):

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/v1/diag/systems` | sistemas con número de fallas |
| GET | `/api/v1/diag/components?system=` | componentes con número de fallas |
| GET | `/api/v1/diag/symptoms` | catálogo de síntomas |
| GET | `/api/v1/diag/faults?q=&system=&component=&ap=&severity=&limit=20&offset=0` | listado paginado desde `vw_diag_faults`, con `total` y `imagen` |
| GET | `/api/v1/diag/faults/:code` | detalle: falla, causas, pruebas, acciones, reglas, medios, síntomas |
| POST | `/api/v1/diag/faults` | crear falla (valida S/O/D, calcula `rpn` y `ap`, exige `mode_text`, `source`, ≥1 causa y ≥1 prueba; si no llega `code`, el servidor asigna el siguiente libre `F-9xx`) |
| PATCH | `/api/v1/diag/faults/:code` | editar; recalcula `ap`; guarda `before_state` en auditoría |
| DELETE | `/api/v1/diag/faults/:code` | **borrado lógico**: `deleted_at = NOW()`, `deleted_by = user`; responde 204 |
| POST | `/api/v1/diag/faults/:code/imagen` | subir imagen (cuerpo binario ≤ 4 MB, `Content-Type: image/jpeg|png`) a `site/media/fallas/`, guardar `diag_media` y `image_path` |
| GET | `/api/v1/diag/amef` | resumen desde `vw_diag_amef` + top 10 por RPN |
| GET | `/api/v1/diag/export.json` | respaldo completo (solo admin) |

Reglas de implementación:

- Validación estricta del cuerpo (`S/O/D` enteros 1–10, enums, longitudes); mensajes de error claros.
- `POST` y `PATCH` recalculan `rpn` (columna generada) y `ap`; **el cliente no manda `ap`**.
- Toda escritura registra auditoría con `writeAuditLog` (`diag_fault_create`, `diag_fault_update`,
  `diag_fault_delete`, `diag_fault_image`).
- Borrado lógico: las vistas ya filtran `deleted_at IS NULL`. Restaurar = `PATCH` con `{restaurar:true}`.
- La subida de imagen valida firma del archivo (JPEG/PNG), tamaño y nombre generado
  (`f<code>_<hash8>.<ext>`), nunca el nombre del cliente.

Montaje en `Simulador/api/server.mjs`, junto al del piloto:

```js
import { handleDiagRoutes } from "./lib/diag-routes.mjs";
// … dentro del router, antes de handledTeacher:
const handledDiag = await handleDiagRoutes({
  req, res, method, path, reqUrl, db, COOKIE_NAME,
  sendJson, readJsonBody, authenticateRequest, writeAuditLog,
  verifyCsrfAndOrigin, getClientIp, hasRole,
});
if (handledDiag) return;
```

> **ATENCIÓN · mismo caso que el piloto.** Crear `diag-routes.mjs` no publica nada: hay que añadir el
> import y el bloque de montaje en `server.mjs`. Si `/api/v1/diag/systems` responde **404**, el montaje
> falta. Verifícalo con:
>
> ```bash
> grep -n "handleDiagRoutes" api/server.mjs          # dos líneas
> grep -n "if (handledDiag) return;" api/server.mjs  # una línea
> curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:PORT/api/v1/diag/systems   # 401, no 404
> ```

## B4 · La sección del sitio: carpeta `site/diag/`

Crea la carpeta **`site/diag/`** con estas páginas (HTML + JS vanilla, sin frameworks):

```
site/diag/index.html      · catálogo con búsqueda y filtros
site/diag/falla.html      · ficha de una falla (?code=F-003)
site/diag/editor.html     · alta y edición (?code=… o vacío)
site/diag/diag.css        · estilos
site/diag/diag.js         · llamadas a /api/v1/diag/*
```

Requisitos de cada página:

1. **`index.html`** — buscador por texto, filtros por sistema, componente, AP y severidad; tabla o
   tarjetas con: código, componente, modo de falla, `S/O/D`, RPN con color por AP (H rojo, M ámbar, L
   verde), miniatura de la imagen y botón «Abrir». Contador total y paginación.
2. **`falla.html`** — la ficha completa:
   - **Cómo se comporta el sistema con esa falla** (`behavior_text`) en un bloque destacado, y debajo el
     efecto y la severidad operativa.
   - **AMEF** en una tabla de una fila con S, O, D, RPN y AP, y las tres justificaciones.
   - **Causas** (texto, porqué, frecuencia), **pruebas** (prueba, herramienta, punto, esperado, umbral),
     **acciones** numeradas con repuesto y verificación, **síntomas** y **reglas** asociadas.
   - **Imagen** grande (`/media/fallas/...`), con `alt`; si no hay, un marcador «sin imagen».
   - Botones «Editar», «Desactivar» (borrado lógico, solo admin) y «Volver».
3. **`editor.html`** — formulario de alta y edición fiel al AMEF:
   - `modo_falla`, `componente` (select), `efecto`, `behavior_text`, `severidad_oper`, `prevención`,
     `tiempo_min`, `costo`, `dtc_code`, `fuente`, `confianza`.
   - **S, O y D** con su escala visible (anclas 1–10) y su justificación obligatoria; vista previa de
     RPN y AP calculados en vivo; aviso si `S ≥ 9`.
   - Repetidores para causas, pruebas y pasos de acción (mínimo 1 de cada uno al guardar).
   - Subida de imagen con vista previa.
   - Al guardar, `POST` o `PATCH` y redirección a la ficha; errores del servidor visibles.
4. **No permitir borrar sin confirmación** y mostrar que el borrado es reversible (solo admin).

Las páginas deben usar la sesión existente (`site/js/session-gate.js` con `data-login-path`), la cabecera
`X-Didaktikos-CSRF: 1` en las escrituras y rutas relativas con `data-site-root="../"`.

## B5 · Nginx

Añade al bloque `server {}` de didaktikos:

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

client_max_body_size 8m;   # solo si no está ya en el bloque
```

`nginx -t && systemctl reload nginx`.

## B6 · Pruebas y aceptación

**Sintaxis y arranque**

```bash
cd /var/www/didaktikos/Simulador
node --check api/lib/piloto-routes.mjs
node --check api/lib/diag-routes.mjs
node tools/piloto-formas-test.mjs          # 12 pruebas
node tools/eval-v2-test.mjs                # 37 pruebas
systemctl restart didaktikos-api && systemctl is-active didaktikos-api
```

**API (con cookie de sesión de profesor)**

```bash
BASE=https://didaktikos.com.mx/api/v1
curl -s "$BASE/diag/systems" -b cookies.txt | head -c 400
curl -s "$BASE/diag/faults?q=aislamiento&ap=H" -b cookies.txt | head -c 400
curl -s "$BASE/diag/faults/F-003" -b cookies.txt | head -c 600
curl -s "$BASE/diag/amef" -b cookies.txt | head -c 400
# alta de prueba
curl -s -X POST "$BASE/diag/faults" -b cookies.txt -H "Content-Type: application/json" \
  -H "X-Didaktikos-CSRF: 1" -d '{"componente":"CMP-CELDA","modo_falla":"Prueba de alta","efecto":"ninguno",
  "behavior_text":"prueba","severidad_oper":"degrada","source":"[F84·s14]","confidence":"B",
  "amef":{"S":5,"O":3,"D":3,"porque_s":"x","porque_o":"y","porque_d":"z","accion_recomendada":"w"},
  "causas":[{"texto":"c","porque":"p"}],"pruebas":[{"prueba":"p","herramienta":"h","punto":"p","esperado":"e","umbral":"u"}],
  "acciones":[{"paso":"a"}]}'
# borrado lógico de la prueba
curl -s -X DELETE "$BASE/diag/faults/F-900" -b cookies.txt -H "X-Didaktikos-CSRF: 1"
```

**Criterios de aceptación (todos obligatorios)**

- [ ] **El router está editado**: `grep -c "handlePilotoRoutes" api/server.mjs` = 2 y
      `grep -c "handleDiagRoutes" api/server.mjs` = 2; ambos montajes presentes antes del 404.
- [ ] `curl` sin sesión a `/api/v1/piloto/formas` y `/api/v1/diag/systems` devuelve **401**, no 404.
- [ ] `piloto_formas` tiene 5 filas y `piloto_forma_items` 297 filas (60+60+59+59+59).
- [ ] `SELECT COUNT(DISTINCT item_id) FROM piloto_forma_items` = **217**.
- [ ] `diag_faults` tiene **114** filas activas; `diag_rules` **55**; `diag_systems` **7**;
      `diag_components` **59**; `diag_symptoms` **48**.
- [ ] `diag_media` tiene **36** filas y los 36 archivos existen en `site/media/fallas/`.
- [ ] `vw_diag_amef` devuelve los 7 sistemas con sus conteos por AP.
- [ ] `/eval/piloto.html` abre con sesión, crea intento, guarda respuestas, reanuda y cierra.
- [ ] `/diag/index.html` lista fallas con imagen y filtros; `/diag/falla.html?code=F-003` muestra AMEF,
      comportamiento, causas, pruebas y acciones.
- [ ] Alta, edición y borrado lógico funcionan con rol profesor; el borrado solo con admin.
- [ ] Sin sesión, todos los endpoints devuelven **401**; con rol alumno, las escrituras devuelven **403**.
- [ ] `node --check` limpio, `piloto-formas-test` 12/12 y `eval-v2-test` 37/37.

**Rollback**

```bash
mysql simulador -e "DROP VIEW IF EXISTS vw_diag_amef, vw_diag_faults;"
mysql simulador -e "DROP TABLE IF EXISTS diag_media, diag_rules, diag_actions, diag_tests,
  diag_causes, diag_fault_symptoms, diag_faults, diag_symptoms, diag_components, diag_systems;"
mysql simulador -e "DROP VIEW IF EXISTS vw_piloto_avance, vw_piloto_respuestas;"
mysql simulador -e "DROP TABLE IF EXISTS piloto_respuestas, piloto_aplicaciones,
  piloto_forma_items, piloto_formas;"
# y revertir los dos montajes y los dos imports en api/server.mjs
systemctl restart didaktikos-api
```

## B7 · Informe final

Entrega un resumen con: versión de Node, fecha de la migración, conteos de cada tabla, resultado de las
pruebas, rutas verificadas con su código HTTP, y cualquier desviación respecto a este documento con su
motivo. Nada de «quedó listo» sin los números.
