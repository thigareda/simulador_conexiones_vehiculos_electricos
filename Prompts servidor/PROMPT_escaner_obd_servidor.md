# PROMPT DE EJECUCIÓN EN SERVIDOR · Módulo «Escáner de diagnóstico OBD-II / UDS»

> Para pegar en la sesión del agente que trabaja **dentro del servidor** (`https://didaktikos.com.mx`).
> Trae adjuntos, en este mismo paquete `Prompts servidor/`: la especificación funcional, los datos
> validados, la migración SQL, el validador, el importador, el fragmento de Nginx y la maqueta.
> Este documento no repite la especificación: la **ordena en el servidor** y fija las puertas.

---

````markdown
Actúa como ingeniero de despliegue y desarrollador senior en el servidor de producción de
Didaktikos. Vas a construir e integrar el módulo **Escáner de diagnóstico OBD-II / UDS** sobre la
plataforma existente, sin romper nada de lo que ya funciona (simuladores, evaluación, wiki, panel
del profesor).

## 0 · Contexto del servidor (hechos fijos, no los cambies)

| Elemento | Valor |
|---|---|
| Raíz del sitio | `/var/www/didaktikos` (aquí `Simulador/` **es** la raíz) |
| Base de datos | MariaDB 12.3.4 en Docker `simulador_vehiculos_nuevas_energias`, base `simulador`, `127.0.0.1:3306` |
| API | Node.js 22+ (`api/server.mjs`) por `systemd`, escucha en `127.0.0.1:4000` |
| Web | Nginx con CSP estricta (`script-src 'self'`), sin scripts inline |
| Rutas protegidas | `hub.html`, `web/`, `eprix/`, `eval/`, `profesor/`, `SimuCANBus/dist/`, `SimuCANConnect/` |
| Módulo nuevo | `escaner/` → `escaner/dist/index.html`, simulador `escaner_obd` |
| Interruptor | `feature_flags.escaner_obd` (arranca apagado) |

## 1 · Qué está hecho y qué te toca

**Ya está hecho y validado en este paquete (no lo rehagas):**
- `datos/catalogo_dtc.json` — 38 DTC con procedencia (31 genéricos, 2 de ejemplo, 5 del corpus).
- `datos/pids_obd.json` — 20 PIDs con fórmula, unidad y rango.
- `datos/vehiculos_practica.json` — 8 vehículos con VIN de práctica y dígito verificador calculado.
- `datos/ejemplos_fallas.json` — dos registros completos que sirven de fixture.
- `BDD Design/11_escaner_obd.sql` — migración aditiva e idempotente.
- `tools/validar_datos_escaner.mjs` + `tools/lib/escaner-datos.mjs` — puerta de calidad de los datos.
- `tools/import-escaner-datos.mjs` — importador transaccional (simulación por defecto).
- `docs/nginx-escaner.conf.example` — bloque de servidor.
- `assets/escaner/interfaz-escaner.webp` — la maqueta que define la interfaz.

**Te toca a ti:**
1. Copiar estos archivos a su destino en `/var/www/didaktikos`.
2. Aplicar la migración y cargar los datos.
3. Construir el módulo `escaner/` (React 19 + TypeScript 5.8 + Vite 6, bundle IIFE).
4. Integrarlo en el hub, el i18n, el tracker y la API.
5. Verificar con las puertas de §6 y dejar evidencia.

## 2 · Lectura obligatoria, en este orden

1. `PROMPT_escaner_obd_v1_especificacion.md` — **léela completa antes de escribir código**. Es la
   especificación: invariantes (§0), maqueta medida (§2.1), catálogo DTC (§2.3), protocolo OBD-II y
   UDS (§2.4), modelo de falla (§2.5), motor (§3), interfaz (§4), idiomas (§5), arquitectura (§6),
   modo examen (§7), reportes (§8), criterios de aceptación (§9), fases (§10).
2. `datos/*.json` — los datos reales; no los reescribas a mano.
3. `BDD Design/11_escaner_obd.sql` y `BDD Design/10_diagnostico.sql` — el esquema.
4. `tools/lib/escaner-datos.mjs` — las reglas que los datos ya cumplen (coherencia vehículo↔código).
5. Maqueta: `assets/escaner/interfaz-escaner.webp` — ábrela y respeta la disposición.

## 3 · Invariantes que no se negocian

1. Activar una falla cambia al menos **dos PIDs** de forma coherente y produce su DTC al escanear.
2. Desactivarla **no borra** el código.
3. **Borrar DTC** sin reparar lo deja en *permanente* (modo 0A) y, si la falla sigue, reaparece.
4. Los contadores del panel derecho se **derivan** del estado; nunca se escriben a mano.
5. Los valores salen de una **tabla de acoplamiento**; prohibido `Math.random()`.
6. Toda cifra técnica tiene procedencia: genérica, ejemplo o cita `[F#·s##]`.
7. El modo examen **no revela** la falla en el DOM, en `localStorage` ni en la consola.
8. Abre por `file://` y por `https://` sin errores de consola.
9. Funciona con las **cinco paletas** y el modo claro/oscuro.
10. Interfaz en **es/en/zh** con paridad de claves; contenido técnico en español canónico.

Regla de oro: si un dato no está en `datos/`, en una norma citada o en la maqueta, **no se inventa**:
se marca como ejemplo y se justifica.

## 4 · Pasos de ejecución

### P0 · Respaldo y línea base (bloqueante)

```bash
cd /var/www/didaktikos
BACKUP_DIR="/root/backups/didaktikos_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
docker exec simulador_vehiculos_nuevas_energias \
  mariadb-dump -u root -p"$DB_ROOT_PASSWORD" --single-transaction --routines --triggers simulador \
  > "$BACKUP_DIR/simulador_pre_escaner.sql"
tar -czf "$BACKUP_DIR/site_pre_escaner.tgz" --exclude=node_modules escaner hub.html site/js/site-i18n.js 2>/dev/null || true
ls -lh "$BACKUP_DIR"
node tools/verify-site.mjs          # debe salir en verde ANTES de tocar nada
node tools/browser-test.mjs https://didaktikos.com.mx/
```

Anota el resultado de `verify-site` (páginas y claves) y las comprobaciones del navegador: son tu
línea base. Si algo ya falla, repórtalo antes de seguir.

### P1 · Copiar el paquete a su destino

| Origen (en el paquete) | Destino en el servidor |
|---|---|
| `datos/catalogo_dtc.json` | `/var/www/didaktikos/escaner/data/catalogo_dtc.json` |
| `datos/pids_obd.json` | `/var/www/didaktikos/escaner/data/pids_obd.json` |
| `datos/vehiculos_practica.json` | `/var/www/didaktikos/escaner/data/vehiculos_practica.json` |
| `datos/ejemplos_fallas.json` | `/var/www/didaktikos/escaner/data/ejemplos_fallas.json` |
| `BDD Design/11_escaner_obd.sql` | `/var/www/didaktikos/BDD Design/11_escaner_obd.sql` |
| `tools/lib/escaner-datos.mjs` | `/var/www/didaktikos/tools/lib/escaner-datos.mjs` |
| `tools/validar_datos_escaner.mjs` | `/var/www/didaktikos/tools/validar_datos_escaner.mjs` |
| `tools/import-escaner-datos.mjs` | `/var/www/didaktikos/tools/import-escaner-datos.mjs` |
| `docs/nginx-escaner.conf.example` | `/var/www/didaktikos/docs/nginx-escaner.conf.example` |
| `assets/escaner/interfaz-escaner.webp` | `/var/www/didaktikos/docs/capturas/escaner-interfaz.webp` |
| `Conocimiento acumulado/fallas_y_soluciones.json` | `/var/www/didaktikos/Conocimiento acumulado/fallas_y_soluciones.json` |

Si el repositorio ya se sincroniza por `git pull`, verifica con `git status` que los archivos llegaron
y no los edites a mano en el servidor: el fuente vive en el repositorio.

### P2 · Puerta de datos (bloqueante)

```bash
cd /var/www/didaktikos
node tools/validar_datos_escaner.mjs
```

Debe imprimir `✓ Datos válidos` con **38 DTC (G 31 · E 2 · C 5) · 20 PIDs · 8 vehículos**.
Si falla, no continúes: corrige el JSON en el repositorio y vuelve a desplegar.

### P3 · Migración

```bash
cd /var/www/didaktikos
docker exec -i simulador_vehiculos_nuevas_energias \
  mariadb -u root -p"$DB_ROOT_PASSWORD" simulador < "BDD Design/11_escaner_obd.sql"

# Deja el checksum real y el respaldo en el registro de migraciones
HASH=$(sha256sum "BDD Design/11_escaner_obd.sql" | cut -d' ' -f1)
docker exec -i simulador_vehiculos_nuevas_energias mariadb -u root -p"$DB_ROOT_PASSWORD" simulador -e "
  UPDATE schema_migrations_log
     SET checksum_sha256 = '$HASH',
         backup_file_reference = '$BACKUP_DIR/simulador_pre_escaner.sql'
   WHERE migration_version = '11.0.0';"
```

Comprueba que la salida final devuelve las tablas creadas y `sim_catalog` con 1 fila para
`escaner_obd`. La migración es idempotente: se puede repetir.

### P4 · Carga de datos

```bash
cd /var/www/didaktikos
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" node tools/import-escaner-datos.mjs
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" node tools/import-escaner-datos.mjs --apply
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" node tools/import-escaner-datos.mjs --verify
```

Esperado: 38 DTC · 20 PIDs · 8 vehículos · 1 entrada de catálogo; `diag_sessions` en 0.

### P5 · Construir el módulo `escaner/`

Sigue la especificación §6.1 (estructura), §6.2 (build) y §10 (fases). Requisitos del servidor:

- `base: './'`, salida **IIFE** en un solo `assets/escaner.bundle.js`, sin módulos ESM.
- `dist/index.html` con `data-site-root="../../"` y la puerta **externa**:
  ```html
  <script src="../../site/js/session.js" defer></script>
  <script src="../../site/js/session-gate.js" data-login-path="../../login.html" defer></script>
  ```
  Sin scripts inline (la CSP no lo permite).
- Datos importados en build desde `escaner/data/*.json`; **cero `fetch`** en tiempo de ejecución.
- Presupuesto: bundle ≤ 900 KB gzip, datos ≤ 300 KB, primera pintura < 1,5 s.
- `npm ci && npm run build` en el servidor o, si no hay `node_modules`, compila en tu entorno y
  sube `dist/`; en ese caso deja constancia de la versión de Node usada.

### P6 · Integrar en el sitio

1. `hub.html`: nuevo grupo `group_diag` («Diagnóstico y escaneo» / «Diagnostics and scanning» /
   «诊断与扫描») **antes** de «Evaluación», con la tarjeta `demo_escaner` hacia `escaner/dist/index.html`.
2. `site/js/site-i18n.js`: claves `hub_group_diag`, `hub_group_diag_desc`, `demo_escaner`,
   `demo_escaner_desc` en **es, en y zh**.
3. `site/js/sim-tracker.js`: el módulo reporta con `simCode: "escaner_obd"` y
   `runMode: "practice" | "exam_lab"` (no existe `exam` en el enum de `simulation_runs`).
4. `MAPA_DEL_SITIO.md`, `CHANGELOG.md` e `INTEGRATION.md`: documenta el módulo y su ruta.
5. Nada de información de servidor en `index.html`, `hub.html` ni en la documentación pública.

### P7 · API

No estrenes API: usa la que existe.

- Lectura de fallas: `GET /api/v1/diag/faults`, `/systems`, `/components`, `/symptoms`, `/amef`.
- Registro de corridas: `POST /api/v1/simulations/runs` (ya valida `simCode` contra `sim_catalog`).
- Si necesitas sesiones del escáner, añade en `api/lib/diag-routes.mjs`:
  `POST /api/v1/diag/sessions`, `PATCH /api/v1/diag/sessions/:uuid`,
  `POST /api/v1/diag/sessions/:uuid/submit` y `GET /api/v1/diag/sessions` (docente).
  Valida tipos y listas permitidas, limita `scorePct` a 0–100 y `durationMs` a 24 h, y escribe
  auditoría con `writeAuditLog`. Nada de SQL concatenado ni `eval`.
- Reinicia el servicio y comprueba `curl -s http://127.0.0.1:4000/api/v1/health`.

### P8 · Verificar (bloqueante)

```bash
cd /var/www/didaktikos/escaner && npx tsc --noEmit && npx vitest run && npm run build
cd /var/www/didaktikos && node tools/verify-site.mjs        # 9 páginas, 0 problemas
node tools/browser-test.mjs https://didaktikos.com.mx/
node tools/browser-test.mjs file:///var/www/didaktikos/hub.html
```

Y a mano, en el navegador: activar P0115 → ECT anómalo y MIL tras dos ciclos; desactivar → el DTC
sigue; borrar → permanente y reaparece; escanear → módulos `FAULT`/`OK`/`SIN COMUNICACIÓN`;
prueba activa con y sin falla; cambiar idioma; recorrer las cinco paletas; iniciar un examen y
comprobar que el DTC no aparece en el DOM; imprimir el reporte.

### P9 · Publicar y activar

```bash
# Nginx: añade el fragmento y recarga (revisa la advertencia sobre add_header y CSP)
sudo nginx -t && sudo systemctl reload nginx

# Interruptor: encender solo cuando P8 esté en verde
docker exec -i simulador_vehiculos_nuevas_energias mariadb -u root -p"$DB_ROOT_PASSWORD" simulador \
  -e "UPDATE feature_flags SET is_enabled = 1 WHERE flag_key = 'escaner_obd';"
```

Si el módulo se publica como parte del repositorio, el orden es: `git pull` → migración → datos →
build → verificación → flag.

### P10 · Cerrar

- Capturas en `docs/capturas/`: `escaner-panel.png`, `escaner-escaneo.png`, `escaner-examen.png`,
  `escaner-reporte.png` (1440×900 y una móvil).
- Actualiza `Conocimiento acumulado/Conocimiento_acumulado.md`: fuentes **F89** (maqueta) y **F90**
  (normas ISO 15031-5/J1979, SAE J2012, ISO 15765-4, ISO 14229-1), nueva **§42**, fila en el
  **Anexo C** y clúster en `Conocimiento_acumulado_grafos.md`.
- Deja un informe de despliegue con: versión desplegada, hash del commit, comandos ejecutados,
  salida de `verify-site` y `browser-test`, y la ruta del respaldo.

## 5 · Reglas específicas del servidor

- **Rutas absolutas** en los comandos; el agente no debe asumir otro directorio de trabajo.
- **Permisos**: los archivos nuevos pertenecen a `www-data:www-data` y los directorios a `755`.
- **CSP**: sin `onclick` ni `<script>` inline; los eventos se enlazan por JS; si algo necesita
  `style` inline, muévelo a la hoja de estilos.
- **Caché**: los assets del build llevan hash; el `index.html` del módulo va con `no-store`.
- **No tocar** `api/server.mjs` salvo para registrar rutas nuevas; no cambiar el esquema existente
  más allá de `11_escaner_obd.sql`.
- **No reiniciar** MariaDB ni el contenedor completo: reinicia solo el servicio de la API si hace falta.
- **Secretos**: ninguno en el repositorio ni en el cliente. Las credenciales salen del entorno.

## 6 · Puertas de aceptación

| # | Criterio | Comprobación |
|---:|---|---|
| 1 | Datos válidos | `node tools/validar_datos_escaner.mjs` → 38/20/8, 0 errores |
| 2 | Migración aplicada | `SELECT COUNT(*) FROM sim_catalog WHERE sim_code='escaner_obd'` → 1 |
| 3 | Datos importados | `import-escaner-datos.mjs --verify` → 38/20/8 |
| 4 | Compila | `npx tsc --noEmit` sin salida |
| 5 | Pruebas | `npx vitest run` ≥ 40 casos en verde |
| 6 | Build IIFE | un solo `assets/escaner.bundle.js` |
| 7 | `file://` | abre con el servidor apagado, consola limpia |
| 8 | Puerta de sesión | sin sesión redirige a `login.html`; con sesión entra |
| 9 | Hub | `verify-site` → 9 páginas, 0 problemas |
| 10 | i18n | paridad es/en/zh; `verify-site` sin faltantes |
| 11 | Navegador | `browser-test` en verde con bloque `escaner:` |
| 12 | Falla → PIDs | 12 fallas revisadas, dos PIDs cada una |
| 13 | DTC por falla | tabla del catálogo verificada una por una |
| 14 | Escaneo | módulos `FAULT`/`OK`/`SIN COMUNICACIÓN` correctos |
| 15 | Clear DTC | no repara: permanente y reaparición |
| 16 | MIL | histéresis pendiente → confirmado → apagado |
| 17 | Freeze frame | capturado en la confirmación; comparador |
| 18 | Prueba activa | responde al estado del componente |
| 19 | 12 pantallas | todas abren y vuelven; sin `alert()` |
| 20 | Modo examen opaco | el DTC no está en DOM ni en `localStorage` |
| 21 | Rúbrica determinista | misma semilla y respuestas → mismo puntaje |
| 22 | Reporte A4 | imprime sin recortes, con semilla y procedencia |
| 23 | Temas y accesibilidad | 5 paletas × claro/oscuro; teclado; contraste ≥ 4,5:1 |
| 24 | Sin marca ajena | sin logo ni foto de LAUNCH; aviso de no afiliación |

## 7 · Rollback (si algo falla después de activar)

1. Apagar el interruptor: `UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'escaner_obd';`
2. Retirar la tarjeta del hub y las claves i18n (o dejar el enlace apuntando a una página en
   mantenimiento) y recargar Nginx.
3. Si el problema es de datos: `DELETE FROM diag_sessions; DELETE FROM diag_dtc_events;`
   y volver a importar; las tablas nuevas no afectan al resto del sistema.
4. Si el problema es del esquema: restaurar el respaldo `simulador_pre_escaner.sql`.
5. Si el problema es del build: restaurar `escaner/dist/` del respaldo y recargar.

El módulo es aditivo: apagarlo no debe afectar a simuladores, evaluación, wiki ni panel del profesor.

## 8 · Qué NO debes hacer

- No inventar DTC, PIDs, umbrales ni módulos: usa `datos/` o cita la norma.
- No reescribir los JSON «a mano» en el servidor: se corrigen en el repositorio y se validan.
- No cambiar `diag_faults`, `diag_systems` ni `diag_components` del sistema experto AMEF.
- No añadir dependencias que requieran red en el navegador (CDN, fuentes, telemetría).
- No exponer rutas del servidor, credenciales ni configuración en páginas públicas.
- No activar `escaner_obd` antes de que las 24 puertas estén en verde.
- No dejar el módulo sin aviso de uso didáctico y sin la nota de no afiliación a LAUNCH.

## 9 · Informe final que debes entregar

1. Versión y hash del commit desplegado.
2. Salida de las puertas 1–11 (texto o captura).
3. Capturas de las cuatro pantallas del módulo.
4. Ruta del respaldo y del `mariadb-dump`.
5. Diferencias aplicadas en `hub.html`, `site-i18n.js`, `CHANGELOG.md`, `MAPA_DEL_SITIO.md`.
6. Confirmación de que el resto del sitio sigue en verde (`verify-site` y `browser-test`).
````
