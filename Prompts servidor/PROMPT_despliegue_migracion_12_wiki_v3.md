# PROMPT PARA EJECUCIÓN EN SERVIDOR · Despliegue Wiki v3 y Migración `12_migracion_wiki_v3.sql` (`didaktikos.com.mx`)

> **Qué hace `BDD Design/12_migracion_wiki_v3.sql` y por qué es indispensable:**
> En producción (`https://didaktikos.com.mx/wiki/`), `wiki/wiki.js` consulta `GET /api/v1/wiki/articles/:code`. Si MariaDB sigue teniendo solo los 12 artículos viejos (`v1.0.0`, sin imágenes ni `:::anim`), **la respuesta de MariaDB sobrescribe en el navegador el `wiki-data.js` nuevo**.
> Aplicar `12_migracion_wiki_v3.sql` registra los **29 artículos (`f01–f29`)**, inserta sus cuerpos completos **versión `3.1.0`** (con **91 referencias de imagen** y **26 bloques `:::anim` / 22 módulos interactivos**) sin borrar el historial `1.0.0`, y actualiza `published_version_id`.
>
> **Modo de uso:** Copia y pega el bloque siguiente en la sesión de Antigravity / SSH conectada al servidor de producción (`didaktikos.com.mx`).

```markdown
Actúa como ingeniero DevOps / SRE senior. Tu tarea es desplegar en producción (`https://didaktikos.com.mx`) la actualización **Wiki v3 (`v2.8.0` · versión editorial `3.1.0`)** y aplicar de forma segura la migración aditiva **`BDD Design/12_migracion_wiki_v3.sql`**, manteniendo cero caída, respaldo previo obligatorio, CSP estricta `script-src 'self'` y posibilidad de rollback inmediato.

### 0. Contexto real del servidor (verificar antes de ejecutar)
- **Directorio del sitio:** `/var/www/didaktikos` (raíz donde vive el contenido de `Simulador/`).
- **Base de datos:** **MariaDB 12.3.4** en el contenedor Docker `simulador_vehiculos_nuevas_energias`, base `simulador`, `127.0.0.1:3306`.
- **API REST:** Node.js 22+ (`api/server.mjs`, endpoints `/api/v1/wiki/articles` y `/api/v1/wiki/articles/:code` con regex `^f\d{2}$`) gestionada por `systemd` en `127.0.0.1:4000`.
- **Servidor web:** **Nginx** con TLS y CSP estricta (`script-src 'self'`).
- **Regla de seguridad:** NUNCA escribas contraseñas, tokens ni IPs internas dentro de archivos del repositorio o logs públicos; toma las credenciales del entorno existente (`/etc/didaktikos/.env` o variables de sesión).

---

### 1. Auditoría previa (solo lectura) y respaldo obligatorio de MariaDB
1. Verifica que el contenedor MariaDB y la API están activos, y cuántos artículos tiene hoy `wiki_articles`:
   ```bash
   docker ps --filter "name=simulador_vehiculos_nuevas_energias"
   docker exec simulador_vehiculos_nuevas_energias \
     mariadb -u "$DB_USER" -p"$DB_PASSWORD" simulador \
     -e "SELECT COUNT(*) AS articulos_actuales FROM wiki_articles; SELECT version_label, COUNT(*) FROM wiki_article_versions GROUP BY version_label;"
   ```
2. Crea un respaldo completo con `mariadb-dump` **antes** de ejecutar `12_migracion_wiki_v3.sql`:
   ```bash
   BACKUP_DIR="/root/backups/didaktikos_wiki_v3_$(date +%Y%m%d_%H%M%S)"
   mkdir -p "$BACKUP_DIR"
   docker exec simulador_vehiculos_nuevas_energias \
     mariadb-dump -u root -p"$DB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador \
     > "$BACKUP_DIR/simulador_pre_migracion_12.sql"
   ls -lh "$BACKUP_DIR/simulador_pre_migracion_12.sql"
   ```
   *(No continúes al paso 2 si el archivo `.sql` de respaldo está vacío).*

---

### 2. Sincronizar archivos estáticos del Wiki v3 en `/var/www/didaktikos`
Asegúrate de que estén desplegados y con permisos de lectura web (`www-data` o usuario de Nginx) todos los artefactos de Wiki v3:
- `index.html` (contador HUD en `29` artículos)
- `wiki/index.html`, `wiki/wiki.js`, `wiki/wiki-data.js` (`155 KB`)
- `wiki/articles/01-conceptos-contexto.md` … `29-mapa-temario-00-47.md` (`29` archivos)
- `wiki/animaciones/wiki-anim.css`, `wiki/animaciones/wiki-anim.js` y `wiki/animaciones/defs/anim-*.js` (`22` módulos)
- `wiki/tools/build-wiki-data.mjs`, `wiki/tools/sync-wiki-db.mjs`, `wiki/tools/curate-wiki-images.py`
- `site/media/wiki/` (`f01`..`f26` con `90` archivos de imagen/GIF + `manifest.json`, más `site/media/fallas/` ya existente)
- `web/js/notes_renderer.js`, `site/css/site.css`, `site/js/site-i18n.js` (`347` claves `es/en/zh`), `tools/verify-site.mjs`
- `BDD Design/12_migracion_wiki_v3.sql` (`209 KB`) y `docs/nginx-wiki-media.conf.example`

Verifica en consola:
```bash
cd /var/www/didaktikos
ls -1 wiki/articles/*.md | wc -l                 # Esperado: 29
ls -1 wiki/animaciones/defs/anim-*.js | wc -l    # Esperado: 22
find site/media/wiki -type f ! -name 'manifest.json' | wc -l  # Esperado: 90
node tools/verify-site.mjs                       # Esperado: Verificación estática: sin problemas.
```

---

### 3. Aplicar `BDD Design/12_migracion_wiki_v3.sql` en MariaDB
El archivo `BDD Design/12_migracion_wiki_v3.sql` es **100 % aditivo, transaccional (`START TRANSACTION ... COMMIT`) e idempotente** (`ON DUPLICATE KEY UPDATE`):
- Conserva intactos los IDs `f01..f12` y sus versiones históricas `1.0.0`.
- Da de alta `f13..f29` en `wiki_articles`.
- Publica la versión `'3.1.0'` en `wiki_article_versions` para los `29` artículos (`f01..f29`) y actualiza `wiki_articles.published_version_id`.

Aplícalo con cualquiera de estas dos vías equivalentes (usa la Vía A por defecto):

**Vía A — SQL directo en el contenedor (recomendada):**
```bash
cd /var/www/didaktikos
docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb --default-character-set=utf8mb4 -u root -p"$DB_ROOT_PASSWORD" simulador \
  < "BDD Design/12_migracion_wiki_v3.sql"
```
*(Nota crítica: incluir `--default-character-set=utf8mb4` evita corrupción de acentos, emojis de iconos y símbolos `·` / `Ω` / `Li⁺` al pasar el SQL por `stdin`).*

**Vía B — Alternativa desde Node si prefieres el sincronizador:**
```bash
cd /var/www/didaktikos
node wiki/tools/sync-wiki-db.mjs           # dry-run primero
DB_HOST=127.0.0.1 DB_PORT=3306 DB_NAME=simulador \
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" \
  node wiki/tools/sync-wiki-db.mjs --apply
```

---

### 4. Verificar integridad en MariaDB tras la migración `12`
Ejecuta estas consultas y confirma los valores esperados:

```sql
-- 1) Deben existir 29 artículos públicos y todos apuntando a versión 3.1.0
SELECT COUNT(*) AS total_publicos,
       SUM(CASE WHEN wav.version_label = '3.1.0' THEN 1 ELSE 0 END) AS en_v3_1_0
FROM wiki_articles wa
JOIN wiki_article_versions wav ON wav.id = wa.published_version_id
WHERE wa.is_public = 1;
-- Esperado: total_publicos = 29, en_v3_1_0 = 29

-- 2) Conteo de artículos con bloques :::anim e imágenes en BD
SELECT SUM(wav.markdown_body LIKE '%:::anim %') AS articulos_con_anim,
       SUM(wav.markdown_body LIKE '%![%') AS articulos_con_img
FROM wiki_articles wa
JOIN wiki_article_versions wav ON wav.id = wa.published_version_id;
-- Esperado: articulos_con_anim = 25, articulos_con_img = 23

-- 3) Verificar codificación UTF-8 limpia (sin mojibake) en íconos y títulos
SELECT wa.article_code, wa.icon_emoji, wav.version_label, wav.title
FROM wiki_articles wa
JOIN wiki_article_versions wav ON wav.id = wa.published_version_id
ORDER BY wa.article_number ASC;
-- Esperado: f01..f29 con emojis y acentos intactos
```

---

### 5. Verificar Nginx para imágenes del Wiki (`/site/media/wiki/` y `/media/wiki/`)
1. Los artículos referencian imágenes con ruta relativa `../site/media/wiki/f##/...`, que desde `/wiki/` resuelve a `https://didaktikos.com.mx/site/media/wiki/f##/...`. Verifica que Nginx sirva `site/media/wiki/` sin bloqueos `403`.
2. Opcionalmente, si agregas el alias corto `/media/wiki/` de `docs/nginx-wiki-media.conf.example` en `/etc/nginx/sites-available/didaktikos.com.mx`, **recuerda la trampa de Nginx**: un `location` con `add_header Cache-Control ...` deja de heredar los `add_header` de seguridad del `server {}` (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`), por lo que debes incluir el snippet de cabeceras de seguridad del sitio o dejar que lo sirva el `root` general con `img-src 'self' data:;`.
3. Si editaste Nginx, valida antes de recargar (no hace falta reiniciar `didaktikos-api`, porque `/api/v1/wiki/articles/:code` ya acepta `^f\d{2}$` en caliente):
   ```bash
   nginx -t && systemctl reload nginx
   ```

---

### 6. Pruebas de humo HTTP/HTTPS extremo a extremo
```bash
# 1) API devuelve los 29 artículos
curl -s https://didaktikos.com.mx/api/v1/wiki/articles | grep -o '"article_code":"f[0-9][0-9]"' | wc -l
# Esperado: 29

# 2) Artículo nuevo (f26) y artículo enriquecido (f04) traen :::anim desde MariaDB
curl -s https://didaktikos.com.mx/api/v1/wiki/articles/f26 | grep -o 'red-can-aito-m7'
curl -s https://didaktikos.com.mx/api/v1/wiki/articles/f04 | grep -o 'servofreno_vacio.gif'

# 3) Imágenes y scripts de animación responden 200 OK con CSP intacta
curl -I https://didaktikos.com.mx/site/media/wiki/f04/servofreno_vacio.gif | head -n 10
curl -I https://didaktikos.com.mx/wiki/animaciones/wiki-anim.js | head -n 10
```

---

### 7. Plan de Rollback Instantáneo (si fuera necesario)
Si necesitas revertir la BD al estado anterior (`v1.0.0`, 12 artículos) sin restaurar todo el dump:
```sql
START TRANSACTION;
UPDATE wiki_articles wa
JOIN wiki_article_versions wav
  ON wav.wiki_article_id = wa.id AND wav.lang_code = 'es' AND wav.version_label = '1.0.0'
SET wa.published_version_id = wav.id
WHERE wa.article_code IN ('f01','f02','f03','f04','f05','f06','f07','f08','f09','f10','f11','f12');

UPDATE wiki_articles
SET is_public = 0
WHERE article_number >= '13';
COMMIT;
```

### Entregable final esperado
Reporta en una tabla corta:
1. Ruta y tamaño del respaldo `simulador_pre_migracion_12.sql`.
2. Salida de `node tools/verify-site.mjs`.
3. Resultado de las 3 consultas SQL de verificación (`29/29` en `3.1.0`, `25` con animación, `23` con imágenes, UTF-8 limpio).
4. Códigos HTTP `200` de `/api/v1/wiki/articles` (`29`), `/api/v1/wiki/articles/f26`, `/site/media/wiki/f04/servofreno_vacio.gif` y `/wiki/animaciones/wiki-anim.js`.
```
