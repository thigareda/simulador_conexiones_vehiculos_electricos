# Checklist Nginx · Didaktikos v3.4.0

La configuración activa de Nginx (verificada en v3.3.0, `FS-017` y `FS-050`) **no requiere cambios** para v3.4.0, siempre que se cumpla lo siguiente:

1. **Bloqueo recursivo `403`** ya cubre automáticamente esta nueva carpeta:
   - `^/(Prompts\ servidor|Conocimiento\ acumulado|BDD\ Design|api|tools|tests|wiki/tools|\.agents)(/|$)` → `403` (verificar específicamente `Prompts%20servidor/v3.4_utf8_y_simuladores_cp01_cp20/PROMPT_SERVIDOR_V34_UTF8_Y_CP01_CP20.md` → `403`).
2. **Extensiones bloqueadas (`403`):** `*.md`, `*.sql`, `*.sha256`, `*.env`, `*.py`, `*.mjs` (preservando `location = /hexapodo/LICENSE.md`).
3. **No bloquear `*.json` de forma global**, porque `site/media/wiki/iot/manifest.json` se sirve con `200`. (El archivo `CATALOGO_TECNICO_CP01_CP20.json` queda protegido por vivir bajo `Prompts servidor/`).
4. **No agregar `add_header` sueltos** dentro de `location` hijos (`FS-017`) para no sobrescribir `Content-Security-Policy` (`script-src 'self'; img-src 'self' data:;`).
5. **Proxy `/api/v1/iot/compile-verify`:** mantener `proxy_read_timeout` >= `30s` (la compilación AVR real toma `~1.1 s` por placa + `g++` harness + `python3 -I`, pero bajo `1 vCPU` con picos puede rondar `5–18 s`).
6. **Publicación limpia:** confirmar `rsync --delete --delete-excluded --include='LICENSE.md'` para que ningún script ni `.json` interno de `Prompts servidor/` llegue físicamente a `/var/www/didaktikos-prod`.
