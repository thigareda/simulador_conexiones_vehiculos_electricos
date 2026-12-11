# PROMPT MEJORADO DE EJECUCIÓN EN SERVIDOR · Módulo «Escáner de diagnóstico OBD-II / UDS»

> Versión adaptada al estado actual del repositorio (`hub.html` unificado con `.module-card`, `SimuCANConnect/`, `profesor/`, `unirse.html`, `api/server.mjs` con `/api/v1/diag/*`) y lista para ejecutar en `https://didaktikos.com.mx`.

````markdown
Actúa como ingeniero de despliegue y desarrollador senior en el servidor de producción de
Didaktikos. Vas a construir e integrar el módulo **Escáner de diagnóstico OBD-II / UDS** sobre la
plataforma existente, sin romper nada de lo que ya funciona (simuladores BEV/HEV, E-Prix,
SimuCANBus, SimuCANConnect, evaluación v1/v2, wiki y panel del profesor).

## 0 · Contexto del servidor (hechos fijos, no los cambies)

| Elemento | Valor |
|---|---|
| Raíz del sitio | `/var/www/didaktikos` (`Simulador/` es la raíz) |
| Base de datos | MariaDB 12.3.4 en Docker `simulador_vehiculos_nuevas_energias`, base `simulador`, `127.0.0.1:3306` |
| API | Node.js 22+ (`api/server.mjs`) por `systemd`, escucha en `127.0.0.1:4000` |
| Web | Nginx con CSP estricta (`script-src 'self'`), sin scripts inline |
| Rutas protegidas | `hub.html`, `web/`, `eprix/`, `eval/`, `profesor/`, `SimuCANBus/dist/`, `SimuCANConnect/` |
| Módulo nuevo | `escaner/` → `escaner/dist/index.html`, simulador `escaner_obd` |
| Interruptor | `feature_flags.escaner_obd` (arranca apagado en `0`) |

## 1 · Qué está validado en el paquete `Prompts servidor/` (no rehacer)

- `datos/catalogo_dtc.json` — 38 DTC (31 genéricos, 2 de ejemplo, 5 del corpus).
- `datos/pids_obd.json` — 20 PIDs con fórmula, unidad y rango.
- `datos/vehiculos_practica.json` — 8 vehículos con VIN ISO 3779 válido.
- `datos/ejemplos_fallas.json` — 2 fixtures completos.
- `BDD Design/11_escaner_obd.sql` — migración aditiva e idempotente (sobre `02_ddl` y `10_diagnostico.sql`).
- `tools/validar_datos_escaner.mjs` + `tools/lib/escaner-datos.mjs` — puerta de calidad (`✓ Datos válidos`).
- `tools/import-escaner-datos.mjs` — importador transaccional (`--apply`, `--verify`).
- `docs/nginx-escaner.conf.example` — bloque Nginx para `escaner/dist/`.
- `assets/escaner/interfaz-escaner.webp` — maqueta de referencia (2720×1530).
- `MANIFIESTO_ESCANER.sha256` — huellas SHA-256 de verificación.

## 2 · Lectura obligatoria antes de codificar

1. `PROMPT_escaner_obd_v1_especificacion.md` (completa: §0–§10).
2. `datos/*.json` y `tools/lib/escaner-datos.mjs`.
3. `BDD Design/11_escaner_obd.sql` y `BDD Design/10_diagnostico.sql`.
4. Maqueta: `assets/escaner/interfaz-escaner.webp`.

## 3 · Invariantes no negociables

1. Activar una falla cambia al menos **dos PIDs** coherentes y genera su DTC al escanear.
2. Desactivar la falla **no borra** el DTC.
3. **Borrar DTC** sin reparar deja el código en *permanente* (modo 0A) y reaparece si la falla persiste.
4. Contadores del panel derecho **derivados** del estado; prohibido `Math.random()`.
5. Toda cifra tiene procedencia: genérica, ejemplo o cita `[F#·s##]`.
6. Modo examen **opaco**: la falla/DTC oculta no aparece en DOM, `localStorage` ni consola.
7. Funciona en `file://` y `https://` con **5 paletas `--ddk-*`**, modo claro/oscuro e i18n **es/en/zh**.
8. Sin marcas registradas ajenas ni logos de terceros; incluir aviso didáctico y de no afiliación.

## 4 · Pasos de ejecución

### P0 · Respaldo, integridad del paquete y línea base (bloqueante)

```bash
cd "/var/www/didaktikos/Prompts servidor" && sha256sum -c MANIFIESTO_ESCANER.sha256
cd /var/www/didaktikos
BACKUP_DIR="/root/backups/didaktikos_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
docker exec simulador_vehiculos_nuevas_energias \
  mariadb-dump -u root -p"$DB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador \
  > "$BACKUP_DIR/simulador_pre_escaner.sql"
tar -czf "$BACKUP_DIR/site_pre_escaner.tgz" --exclude=node_modules escaner hub.html site/js/site-i18n.js 2>/dev/null || true
node tools/verify-site.mjs
node tools/browser-test.mjs https://didaktikos.com.mx/
```

### P1 · Copiar archivos a su destino

| Origen (`Prompts servidor/`) | Destino (`/var/www/didaktikos/`) |
|---|---|
| `datos/*.json` | `escaner/data/*.json` |
| `BDD Design/11_escaner_obd.sql` | `BDD Design/11_escaner_obd.sql` |
| `tools/lib/escaner-datos.mjs` | `tools/lib/escaner-datos.mjs` |
| `tools/validar_datos_escaner.mjs` | `tools/validar_datos_escaner.mjs` |
| `tools/import-escaner-datos.mjs` | `tools/import-escaner-datos.mjs` |
| `docs/nginx-escaner.conf.example` | `docs/nginx-escaner.conf.example` |
| `assets/escaner/interfaz-escaner.webp` | `docs/capturas/escaner-interfaz.webp` |
| `Conocimiento acumulado/fallas_y_soluciones.json` | `Conocimiento acumulado/fallas_y_soluciones.json` |

### P2 · Puerta de datos (bloqueante)
```bash
cd /var/www/didaktikos && node tools/validar_datos_escaner.mjs
```
Esperado: `✓ Datos válidos` (`38 DTC · 20 PIDs · 8 vehículos`).

### P3 · Migración SQL
```bash
cd /var/www/didaktikos
docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb -u root -p"$DB_ROOT_PASSWORD" simulador < "BDD Design/11_escaner_obd.sql"
HASH=$(sha256sum "BDD Design/11_escaner_obd.sql" | cut -d' ' -f1)
docker exec -i simulador_vehiculos_nuevas_energias mariadb -u root -p"$DB_ROOT_PASSWORD" simulador -e "
  UPDATE schema_migrations_log
     SET checksum_sha256 = '$HASH',
         backup_file_reference = '$BACKUP_DIR/simulador_pre_escaner.sql'
   WHERE migration_version = '11.0.0';"
```

### P4 · Carga transaccional de datos
```bash
cd /var/www/didaktikos
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" node tools/import-escaner-datos.mjs
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" node tools/import-escaner-datos.mjs --apply
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" node tools/import-escaner-datos.mjs --verify
```

### P5 · Construir `escaner/` (React 19 + TS 5.8 + Vite 6, IIFE)
- `base: './'`, salida **IIFE** en un solo `assets/escaner.bundle.js`, cero ESM y cero `fetch` en runtime (datos importados en build desde `escaner/data/*.json`).
- `dist/index.html` con `data-site-root="../../"` y puerta externa CSP-safe:
  ```html
  <script src="../../site/js/session.js" defer></script>
  <script src="../../site/js/session-gate.js" data-login-path="../../login.html" defer></script>
  ```
- Presupuesto: bundle ≤ 900 KB gzip, primera pintura < 1,5 s.

### P6 · Integración en el sitio unificado (`hub.html` con `.module-card`)
1. `hub.html`: añadir sección `group_diag` **antes** de `group_eval`, usando el formato oficial `.module-card` (`.card-icon-banner`, `.card-tag` con `data-i18n="tag_diag"`, `.card-title` con `demo_escaner`, `.card-desc` con `demo_escaner_desc`, `.card-actions` + `.card-btn` hacia `escaner/dist/index.html`).
2. `site/js/site-i18n.js`: agregar `hub_group_diag`, `hub_group_diag_desc`, `tag_diag`, `demo_escaner`, `demo_escaner_desc` en **es, en y zh**.
3. `site/js/sim-tracker.js`: reportar `simCode: "escaner_obd"` y `runMode: "practice" | "exam_lab"`.
4. `tools/verify-site.mjs`: añadir `"escaner/dist/index.html"` a `HTML_PAGES` (manteniendo paridad con todas las páginas verificadas).
5. `MAPA_DEL_SITIO.md`, `CHANGELOG.md` e `INTEGRATION.md`: registrar la ruta `escaner/dist/index.html`.

### P7 · API (`/api/v1/diag/*` y sesiones)
- Reutilizar `GET /api/v1/diag/faults`, `/systems`, `/components`, `/symptoms`, `/amef` y `POST /api/v1/simulations/runs`.
- Si se persisten sesiones del escáner, encapsular en `api/lib/diag-routes.mjs` (`POST /api/v1/diag/sessions`, `PATCH /api/v1/diag/sessions/:uuid`, `POST /api/v1/diag/sessions/:uuid/submit`, `GET /api/v1/diag/sessions` solo docente) con validación estricta, `writeAuditLog` y registro mínimo en `api/server.mjs`.

### P8 · Verificación (bloqueante)
```bash
cd /var/www/didaktikos/escaner && npx tsc --noEmit && npx vitest run && npm run build
cd /var/www/didaktikos && node tools/verify-site.mjs
node tools/browser-test.mjs https://didaktikos.com.mx/
node tools/browser-test.mjs file:///var/www/didaktikos/hub.html
```
Validar manualmente en navegador: falla `P0115` → 2 PIDs + MIL tras 2 ciclos; desactivar no borra; borrar sin reparar → permanente; prueba activa; 5 paletas + claro/oscuro; `es/en/zh`; modo examen sin DTC en DOM/`localStorage`; impresión A4.

### P9 · Nginx y activación de bandera
- Aplicar `docs/nginx-escaner.conf.example` añadiendo bloqueo `location ^~ /escaner/data/ { return 403; }` además de `escaner/src/`, y preservando las cabeceras CSP del servidor.
```bash
sudo nginx -t && sudo systemctl reload nginx
docker exec -i simulador_vehiculos_nuevas_energias mariadb -u root -p"$DB_ROOT_PASSWORD" simulador \
  -e "UPDATE feature_flags SET is_enabled = 1 WHERE flag_key = 'escaner_obd';"
```

### P10 · Cierre y Conocimiento Acumulado
- Capturas en `docs/capturas/`: `escaner-panel.png`, `escaner-escaneo.png`, `escaner-examen.png`, `escaner-reporte.png`.
- Actualizar `Conocimiento acumulado/Conocimiento_acumulado.md` (fuentes **F89** y **F90**, y añadir la **sección correlativa siguiente** tras la última existente, p. ej. `§37`) y `Conocimiento_acumulado_grafos.md`.

## 5 · Puertas de aceptación (24) y Rollback
- Mantener las **24 puertas** (§6 del prompt base) y el rollback instantáneo (`UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'escaner_obd';`).
````
