# PROMPT PARA EJECUCIÓN EN SERVIDOR · Despliegue y Migración Eval v2 + Sección Profesor (`didaktikos.com.mx`)

> Copia y pega este prompt en la sesión SSH / agente del servidor de producción (`https://didaktikos.com.mx`).

```markdown
Actúa como ingeniero DevOps / SRE senior. Tu tarea es aplicar en el servidor de producción (`didaktikos.com.mx`) los pendientes de despliegue de la versión **v2.6.0** (Banco de evaluación v2 + Sección Profesor multi-universidad), manteniendo cero caída, respaldo previo obligatorio y despliegue gradual detrás de `feature_flags.eval_banco_v2`.

### 0. Contexto del Servidor
- Directorio del sitio: `/var/www/didaktikos` (o ruta equivalente donde está desplegado `Simulador/`).
- Base de datos: **MariaDB 12.3.4** en contenedor Docker `simulador_vehiculos_nuevas_energias`, base `simulador`, `127.0.0.1:3306`.
- API REST: Node.js 22+ (`api/server.mjs`) gestionado por `systemd` en `127.0.0.1:4000`.
- Servidor web: **Nginx** con CSP estricta (`script-src 'self'`, `img-src 'self' data:;`).

---

### 1. Respaldo Obligatorio de MariaDB (antes de cualquier DDL)
Ejecuta un respaldo completo con `mariadb-dump` antes de tocar la base de datos:

```bash
BACKUP_DIR="/root/backups/didaktikos_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
docker exec simulador_vehiculos_nuevas_energias \
  mariadb-dump -u root -p"$DB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador \
  > "$BACKUP_DIR/simulador_pre_v2.sql"
ls -lh "$BACKUP_DIR/simulador_pre_v2.sql"
```

---

### 2. Actualizar Código y Verificar Archivos Estáticos
Asegúrate de que el servidor tenga los archivos de `v2.6.0` (`BDD Design/08_migracion_banco_v2.sql`, `BDD Design/09_migracion_modulo_profesor.sql`, `site/media/eval/` con 95 imágenes, `api/`, `eval/`, `profesor/`, `unirse.html`, `site/`, `tools/`):

```bash
cd /var/www/didaktikos
git pull --ff-only   # o sincronizar el paquete desplegado
ls -1 site/media/eval | wc -l   # debe devolver 95
```

---

### 3. Aplicar Migraciones Aditivas en MariaDB (`08` y `09`)
Ejecuta ambas migraciones con `eval_banco_v2 = 0` (v1 sigue operando sin cambios):

```bash
docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb -u root -p"$DB_ROOT_PASSWORD" simulador < "BDD Design/08_migracion_banco_v2.sql"

docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb -u root -p"$DB_ROOT_PASSWORD" simulador < "BDD Design/09_migracion_modulo_profesor.sql"
```

---

### 4. Importar los 177 Reactivos del Banco v2 a MariaDB
Primero ejecuta la simulación (`dry-run`) y luego la carga transaccional real:

```bash
cd /var/www/didaktikos
node tools/import-eval-bank-v2.mjs
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" \
  node tools/import-eval-bank-v2.mjs --apply --replace
```

Verifica integridad en MariaDB:
```sql
SELECT * FROM vw_eval_bank_v2_status;
-- Esperado: 177 reactivos v2.0, 435 marcas esperadas (145 * 3) en selección múltiple/negativa

SELECT COUNT(*) AS fuera_rango
FROM (SELECT question_id FROM eval_question_options GROUP BY question_id HAVING COUNT(*) NOT IN (4, 10)) t;
-- Esperado: 0

SELECT COUNT(*) AS sin_3_correctas
FROM (
  SELECT q.id FROM eval_questions q
  JOIN eval_question_options o ON o.question_id = q.id
  WHERE q.bank_version = '2.0' AND o.is_correct = 1
  GROUP BY q.id HAVING COUNT(*) <> 3
) t2;
-- Esperado: 0

SELECT flag_key, is_enabled, rollout_rules_json FROM feature_flags WHERE flag_key = 'eval_banco_v2';
-- Esperado: is_enabled = 0 inicialmente
```

---

### 5. Configurar Nginx (`/media/eval/` + CSP) y Reiniciar API
1. En el archivo de sitio de Nginx (`/etc/nginx/sites-available/didaktikos.com.mx` o equivalente), dentro del bloque `server {}`, añade el bloque de `docs/nginx-eval-v2.conf.example`:
   ```nginx
   location /media/eval/ {
     alias /var/www/didaktikos/site/media/eval/;
     access_log off;
     expires 30d;
     add_header Cache-Control "public, max-age=2592000, immutable";
     try_files $uri =404;
   }
   ```
2. Confirma que la cabecera `Content-Security-Policy` permita `img-src 'self' data:;` y mantenga `script-src 'self'`.
3. Valida y recarga Nginx + reinicia el servicio `systemd` de la API:
   ```bash
   nginx -t && systemctl reload nginx
   systemctl restart didaktikos-api   # ajustar al nombre exacto de la unidad systemd
   systemctl status didaktikos-api --no-pager
   ```

---

### 6. Verificación Post-Despliegue (antes de activar v2)
```bash
cd /var/www/didaktikos
node tools/eval-v2-test.mjs
node tools/verify-site.mjs
node tools/api-security-test.mjs
curl -I https://didaktikos.com.mx/media/eval/ | head -n 5
curl -s https://didaktikos.com.mx/api/v1/institutions | head -c 300
```

---

### 7. Activación Gradual y Rollback Instantáneo
1. **Piloto (solo usuario responsable o institución piloto):**
   ```sql
   UPDATE feature_flags
   SET is_enabled = 1,
       rollout_rules_json = '{"activacion":"piloto","porcentaje":0,"usuarios":["profesor.piloto"],"instituciones":[]}'
   WHERE flag_key = 'eval_banco_v2';
   ```
2. **Despliegue al 100 % (tras validar un intento v2 completo + revisión + panel profesor + QR `/unirse.html`):**
   ```sql
   UPDATE feature_flags
   SET is_enabled = 1,
       rollout_rules_json = '{"activacion":"general","porcentaje":100,"instituciones":[]}'
   WHERE flag_key = 'eval_banco_v2';
   ```
3. **Rollback instantáneo (sin tocar datos ni esquema):**
   ```sql
   UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'eval_banco_v2';
   ```

Entrega al finalizar: salida de las consultas de verificación SQL, `nginx -t`, `eval-v2-test.mjs`, `verify-site.mjs`, `api-security-test.mjs` y confirmación de prueba HTTP sobre `/media/eval/`, `/profesor/registro.html` y `/unirse.html`.
```
