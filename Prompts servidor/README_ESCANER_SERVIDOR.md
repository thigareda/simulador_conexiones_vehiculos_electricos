# Módulo «Escáner de diagnóstico OBD-II / UDS» · paquete para el servidor

> Todo lo que Antigravity necesita para construir, migrar y publicar el módulo en
> `https://didaktikos.com.mx`, sin depender de la carpeta de trabajo local.
> Versión del paquete: **1.0 · 2026-12-11**.

---

## 1 · Qué contiene

| Archivo | Para qué sirve | Destino en el servidor |
|---|---|---|
| `PROMPT_escaner_obd_servidor.md` | **Prompt de ejecución**: contexto del servidor, pasos P0–P10, puertas y rollback | Se pega en la sesión del agente |
| `PROMPT_escaner_obd_v1_especificacion.md` | Especificación funcional completa (maqueta, DTC, protocolo, motor, UI, i18n, evaluación) | Lectura del agente |
| `datos/catalogo_dtc.json` | 38 DTC con procedencia, módulo, PIDs afectados y testigo | `escaner/data/catalogo_dtc.json` |
| `datos/pids_obd.json` | 20 PIDs con fórmula, unidad, rango y uso | `escaner/data/pids_obd.json` |
| `datos/vehiculos_practica.json` | 8 vehículos con VIN de práctica válido (ISO 3779) | `escaner/data/vehiculos_practica.json` |
| `datos/ejemplos_fallas.json` | Dos registros completos (uno genérico, uno del corpus) como fixture | `escaner/data/ejemplos_fallas.json` |
| `BDD Design/11_escaner_obd.sql` | Migración aditiva e idempotente de las tablas `diag_*` del escáner | `BDD Design/11_escaner_obd.sql` |
| `tools/lib/escaner-datos.mjs` | Carga y validación (incluye dígito verificador y coherencia vehículo↔código) | `tools/lib/escaner-datos.mjs` |
| `tools/validar_datos_escaner.mjs` | Puerta de calidad de los datos (sale con código 1 si hay errores) | `tools/validar_datos_escaner.mjs` |
| `tools/import-escaner-datos.mjs` | Importador transaccional a MariaDB (simulación por defecto) | `tools/import-escaner-datos.mjs` |
| `docs/nginx-escaner.conf.example` | Bloque de Nginx para `escaner/dist/` y bloqueo de `escaner/src/` | `/etc/nginx/…` o `include` |
| `assets/escaner/interfaz-escaner.webp` | Maqueta que define la interfaz (2720×1530) | `docs/capturas/escaner-interfaz.webp` |
| `Conocimiento acumulado/fallas_y_soluciones.json` | Base AMEF (114 fallas) que alimenta el universo NEV | `Conocimiento acumulado/fallas_y_soluciones.json` |
| `MANIFIESTO_ESCANER.sha256` | Huellas SHA-256 de los 13 archivos del módulo, para verificar la transferencia | Se queda junto al paquete |

Verificación de integridad tras copiar al servidor:

```bash
cd "/var/www/didaktikos/Prompts servidor" && sha256sum -c MANIFIESTO_ESCANER.sha256
```

## 2 · Orden de ejecución

```text
P0  respaldo + línea base (verify-site y browser-test en verde)
P1  copiar archivos a su destino
P2  node tools/validar_datos_escaner.mjs          → 38 DTC · 20 PIDs · 8 vehículos
P3  aplicar BDD Design/11_escaner_obd.sql
P4  import-escaner-datos.mjs (simulación → --apply → --verify)
P5  construir escaner/ (React 19 + TS 5.8 + Vite 6, IIFE, puerta externa)
P6  integrar hub + sitio i18n + tracker + documentación del sitio
P7  API existente (/api/v1/diag/*, /api/v1/simulations/runs) y sesiones nuevas si hacen falta
P8  verificar: tsc, vitest, build, verify-site (9 páginas), browser-test, checklist manual
P9  Nginx + encender feature_flags.escaner_obd
P10 capturas + §42 del conocimiento acumulado + informe
```

El detalle, los comandos exactos y las 24 puertas están en `PROMPT_escaner_obd_servidor.md`.

## 3 · Comprobaciones rápidas

```bash
cd /var/www/didaktikos

# datos
node tools/validar_datos_escaner.mjs

# base de datos (tras importar)
DB_ADMIN_USER=root DB_ADMIN_PASSWORD="$DB_ROOT_PASSWORD" \
  node tools/import-escaner-datos.mjs --verify

# sitio
node tools/verify-site.mjs
node tools/browser-test.mjs https://didaktikos.com.mx/
```

Resultados esperados: `✓ Datos válidos` · 38 DTC / 20 PIDs / 8 vehículos / 1 entrada de catálogo ·
9 páginas HTML sin problemas · todas las comprobaciones del navegador en verde.

## 4 · Decisiones ya tomadas (no se reabren en el servidor)

- **38 DTC** en tres niveles de procedencia: 31 genéricos (SAE J2012), 2 de ejemplo (B0001, B1000) y
  5 del corpus (`P0A3F`, `P0A1C`, `P0AA6`, `U0100`, `P1C8E-04`) con su cita.
- **8 vehículos**, todos con VIN de práctica y dígito verificador calculado; el VIN de la maqueta
  (`93HBK51C1JC012948`) se corrigió a `93HBK51C0JC012948` porque no cumplía ISO 3779.
- **Coherencia vehículo↔código** verificada por máquina: P2002/P2452 solo en el Jetta TDI, EVAP solo
  en gasolina, P07xx solo con TCM, C00xx solo con ABS, DTC NEV solo en el BEV.
- **Modo examen** en dos formatos (4 y 10 min) con rúbrica de 100 puntos y recibo verificable; no
  duplica el examen de conceptos de `eval/` (10 preguntas, 165 s).
- **Build** con el mismo patrón que `SimuCANBus/`: IIFE, `base: './'`, puerta externa
  `site/js/session-gate.js`, cero `fetch` de datos en ejecución.
- **Marca**: uso nominativo de LAUNCH, sin logo ni fotografía; aviso de no afiliación visible.

## 5 · Lo que el paquete no incluye

- El código del módulo `escaner/` (lo construye el agente siguiendo la especificación).
- Los `node_modules` del build (se instalan en el servidor con `npm ci` o se sube `dist/`).
- Credenciales: se leen de `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
  (o `DB_ADMIN_*`).
- El respaldo de MariaDB: lo genera el paso P0 en `/root/backups/`.

## 6 · Rollback

1. `UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'escaner_obd';`
2. Retirar la tarjeta del hub y recargar Nginx.
3. Restaurar `escaner/dist/` y, si hace falta, `simulador_pre_escaner.sql`.
4. Las tablas `diag_*` nuevas son aditivas: no afectan a simuladores, evaluación, wiki ni profesor.

## 7 · Verificación de este paquete (hecha antes de entregarlo)

- `node tools/validar_datos_escaner.mjs` → **38 DTC (G 31 · E 2 · C 5) · 20 PIDs · 8 vehículos**, 0 errores.
- Prueba negativa: un VIN alterado y un PID inexistente hacen fallar el validador (código 1).
- Los 8 VIN cumplen el dígito verificador de ISO 3779.
- La migración es idempotente (`CREATE TABLE IF NOT EXISTS`, `ON DUPLICATE KEY UPDATE`).
- El importador resuelve `api/lib/mariadb-client.mjs` tanto en el servidor (`tools/`) como en el
  paquete (`Prompts servidor/tools/`).
