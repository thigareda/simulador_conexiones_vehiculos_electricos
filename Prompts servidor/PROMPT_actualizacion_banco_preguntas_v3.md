# PROMPT PARA EJECUCIÓN EN SERVIDOR · Ampliación del banco de evaluación v2 (temas 32–39)

> Copia y pega este prompt en la sesión SSH / agente del servidor de producción (`https://didaktikos.com.mx`).
> Acompaña al banco actualizado (`banco_preguntas.json`, **217 reactivos**) y a las **8 imágenes nuevas** que
> deben quedar en `site/media/eval/`.

```markdown
Actúa como ingeniero DevOps / SRE senior. Tu tarea es cargar en producción el banco de evaluación v2
ampliado: de 177 a **217 reactivos** (+40 de los temas 32–39), con **8 módulos** y **8 conceptos** nuevos.
No cambia el esquema, no se toca el banco v1 (`bank_version='1.0'`) y el sitio sigue funcionando durante
todo el proceso.

### 0. Contexto del servidor
- Directorio del sitio: `/var/www/didaktikos` (donde vive `Simulador/`).
- Base de datos: **MariaDB** en el contenedor `simulador_vehiculos_nuevas_energias`, base `simulador`, `127.0.0.1:3306`.
- API REST: Node.js 22+ (`api/server.mjs`) gestionada por `systemd` en `127.0.0.1:4000`.
- Nginx sirve `/media/eval/` desde `site/media/eval/` con CSP estricta (`img-src 'self' data:;`).
- El banco vive en `Simulador/Prompts servidor/Conocimiento acumulado/banco_preguntas.json` y es la única
  fuente del importador `tools/import-eval-bank-v2.mjs`.

---

### 1. Respaldo obligatorio (antes de cualquier cosa)
```bash
BACKUP_DIR="/root/backups/didaktikos_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
docker exec simulador_vehiculos_nuevas_energias \
  mariadb-dump -u root -p"$DB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador \
  > "$BACKUP_DIR/simulador_pre_banco217.sql"
ls -lh "$BACKUP_DIR/simulador_pre_banco217.sql"
```

---

### 2. Sincronizar código y verificar el banco nuevo
```bash
cd /var/www/didaktikos
git pull --ff-only
node -e "const b=require('./Simulador/Prompts servidor/Conocimiento acumulado/banco_preguntas.json'); \
  console.log('reactivos', b.total_reactivos, '| módulos', b.modulos.length, '| conceptos', b.conceptos.length, '| media', b.media.length);"
# Esperado: reactivos 217 | módulos 42 | conceptos 42 | media 103
```

---

### 3. Publicar las imágenes nuevas
Copia a `site/media/eval/` solo las imágenes nuevas del lote (las que empiezan por `q32_` … `q39_`) y
comprueba que el conteo sube exactamente en **N**:
```bash
cd /var/www/didaktikos
ANTES=$(ls -1 Simulador/site/media/eval | wc -l)
cp -n "Simulador/site/media/eval_nuevas/"q3[2-9]_*.jpg Simulador/site/media/eval/ 2>/dev/null || true
DESPUES=$(ls -1 Simulador/site/media/eval | wc -l)
echo "antes=$ANTES despues=$DESPUES"; test $((DESPUES-ANTES)) -eq 8 && echo OK || echo REVISAR
```
Si no existe `site/media/eval_nuevas/`, usa el paquete de imágenes que acompaña a esta entrega.

---

### 4. Simulación y carga transaccional
```bash
cd /var/www/didaktikos
node tools/import-eval-bank-v2.mjs          # simulación: "se insertarían: 217 reactivos, 2170 opciones"
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" \
  node tools/import-eval-bank-v2.mjs --apply --replace
```
`--replace` borra el lote `bank_version='2.0'` y lo recarga completo desde el JSON; los intentos ya
realizados conservan la copia congelada del reactivo, así que no se pierde historial.

---

### 5. Verificación SQL
```sql
-- 1. Estado del banco v2
SELECT * FROM vw_eval_bank_v2_status;
-- Esperado: 217 reactivos v2.0

-- 2. Ningún reactivo fuera de rango de opciones (deben ser 10)
SELECT COUNT(*) AS fuera_rango FROM (
  SELECT question_id FROM eval_question_options GROUP BY question_id HAVING COUNT(*) <> 10
) t;
-- Esperado: 0

-- 3. Exactamente 3 correctas por reactivo
SELECT COUNT(*) AS sin_3_correctas FROM (
  SELECT q.id FROM eval_questions q
  JOIN eval_question_options o ON o.question_id = q.id
  WHERE q.bank_version = '2.0' AND o.is_correct = 1
  GROUP BY q.id HAVING COUNT(*) <> 3
) t2;
-- Esperado: 0

-- 4. Los 8 módulos nuevos están presentes con 5 reactivos cada uno
SELECT module_number, COUNT(*) AS reactivos
FROM eval_questions WHERE bank_version = '2.0' AND module_number BETWEEN 32 AND 39
GROUP BY module_number ORDER BY module_number;
-- Esperado: 8 filas, 5 reactivos por fila

-- 5. Imágenes referenciadas
SELECT COUNT(*) FROM eval_questions
WHERE bank_version = '2.0' AND media_path IS NOT NULL AND media_path <> '';
-- Esperado: 123 (115 anteriores + 8 nuevas)

-- 6. El banco v1 sigue intacto
SELECT bank_version, COUNT(*) FROM eval_questions GROUP BY bank_version;
-- Esperado: '1.0' con el mismo número que antes y '2.0' con 217
```

---

### 6. Reiniciar la API y probar
```bash
systemctl restart didaktikos-api && systemctl status didaktikos-api --no-pager
nginx -t && systemctl reload nginx
curl -I https://didaktikos.com.mx/media/eval/q36_1_<slug>.jpg | head -n 5   # una imagen nueva
curl -s https://didaktikos.com.mx/api/v1/health | head -c 200
node tools/eval-v2-test.mjs
```
Además, en el navegador: iniciar un examen v2 de práctica y comprobar que aparece al menos un reactivo de
los módulos 32–39 y que su imagen carga.

---

### 7. Rollback
```bash
# 1) Desactivar el banco v2 sin tocar datos ni esquema
docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb -u root -p"$DB_ROOT_PASSWORD" simulador \
  -e "UPDATE feature_flags SET is_enabled=0 WHERE flag_key='eval_banco_v2';"

# 2) Restaurar el respaldo del paso 1 si la carga dejó datos inconsistentes
docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb -u root -p"$DB_ROOT_PASSWORD" simulador < "$BACKUP_DIR/simulador_pre_banco217.sql"
```
El banco anterior queda además en `banco_preguntas_v2.json` junto al nuevo: se puede volver a lanzar
`--apply --replace` con ese archivo para dejar la base como estaba.

---

### 8. Entrega
Pega al final: salida literal de las **seis consultas SQL**, `systemctl status`, `nginx -t`, el resultado de
`eval-v2-test.mjs`, la cabecera HTTP de una imagen nueva y la confirmación del examen de prueba con un
reactivo de los temas 32–39.
```
