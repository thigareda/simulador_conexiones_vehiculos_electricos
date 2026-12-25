# Paquete de servidor · Didaktikos v3.1.0

> **Landing multiárea por rutas «Aprender …»** + portal multiárea v3.0.0 + hexápodo + migración `13`.
> Ejecutar en el servidor de producción (`https://www.didaktikos.com.mx`) desde una sesión SSH/Antigravity.
> **Fecha:** 25-12-2026 · **Versión:** 3.1.0.

## 1 · Qué contiene

| Ruta | Contenido | Destino |
|---|---|---|
| `PROMPT_migracion_activacion_servidor.md` | Prompt de migración, actualización y activación (SSH/Antigravity) | Se pega en la sesión del servidor |
| `sitio/` | **112 archivos** de la entrega (v3.0.0 + landing v2): páginas, CSS, JS, i18n, fuentes, iconos, hexápodo, API de áreas, migración `13`, `CHANGELOG.md`, `MAPA_DEL_SITIO.md`, 4 archivos de conocimiento y `tools/` | Copiar a la fuente clara `$SRC` (`/var/www/simulador` o `/var/www/didaktikos`) |
| `ofuscacion/` | `ofuscacion.config.mjs`, `obfuscate-client.mjs`, `smoke-obfuscated.mjs` | Se usan en `/opt/didaktikos-obf/work/obf-tools/` |
| `capturas/landing-v2/` | Evidencia visual (desktop, EN, ZH, claro, móvil) | Solo consulta; no se copia al servidor |
| `MANIFIESTO_LANDING_V2.sha256` | Huellas SHA-256 de todo el paquete | Se verifica con `sha256sum -c` |

## 2 · Requisitos de la línea base

El paquete asume que producción está al menos en **v2.9.0** (BEV v2) y wiki v3 (29 artículos). El prompt
lo comprueba antes de copiar y se detiene si no se cumple. Requisitos del servidor:

- `$SRC` con la fuente clara (`/var/www/simulador` o `/var/www/didaktikos`).
- `$PUB` con la publicación que sirve Nginx (`/var/www/didaktikos-prod`, normalmente).
- MariaDB en Docker (`simulador_vehiculos_nuevas_energias` o equivalente) y `DB_ROOT_PASSWORD` en la sesión.
- Servicio `didaktikos-api.service` (o equivalente), Node 22+, Nginx, `rsync`, `tar`, `sha256sum`.
- `javascript-obfuscator` se instala en el build aislado; no en la raíz pública.

## 3 · Orden de ejecución

```text
0  detectar SRC, PUB, contenedor de BD y servicio de API
1  verificar integridad del paquete (sha256sum -c)
2  respaldo: MariaDB + fuente + publicación + Nginx
3  copiar sitio/ a la fuente clara
4  verify-site (0 problemas; 503 claves; Landing v2) + tests 48/48, 15/15, 14/14
5  aplicar BDD Design/13_migracion_areas_landing.sql y verificar tablas/bandera
6  reiniciar la API y comprobar health + /api/v1/areas (5 áreas)
7  reconstruir staging ofuscado en /opt/didaktikos-obf y publicar en $PUB
8  verificar producción: landing, API, activos, CSP y 403 en rutas internas
9  rollback listo (respaldos) e informe
```

El detalle y los comandos están en `PROMPT_migracion_activacion_servidor.md`.

## 4 · Qué cambia en esta entrega (resumen)

- **Landing v2** (`index.html`, `site/css/home.css`, `site/js/site-i18n.js`): cinco secciones
  «Aprender Diseño 3D», «Aprender IoT», «Aprender Robótica Móvil», «Aprender Electromovilidad» y
  «Emprender»; barra sticky de rutas; HUD con `data-stat`; absorción del spotlight del hexápodo y de la
  tarjeta de electromovilidad; `26` claves i18n nuevas (`477 → 503`).
- **Portal v3.0.0** (ya incluido en `sitio/`): páginas de área, fuentes autoalojadas, corrección CSP,
  hexápodo CNN (`dist/`), migración `13`, `api/lib/areas-routes.mjs`, `api/server.mjs`.
- **Verificación**: `tools/verify-site.mjs` con guarda nueva de la landing; `tools/browser-test.mjs`
  actualizado parcialmente (ver `FS-033`).
- **Base de datos**: solo la migración aditiva `13`; no hay DDL destructivo.

## 5 · Verificación de la transferencia

```bash
cd "/var/www/simulador/Prompts servidor"   # o la ruta donde copiaste el paquete
sha256sum -c MANIFIESTO_LANDING_V2.sha256
```

## 6 · Rollback

El prompt incluye los comandos completos. En resumen:

1. `UPDATE feature_flags SET is_enabled = 0 WHERE flag_key = 'landing_multiarea';`
2. Restaurar `source_pre_v31.tar.gz` y `publish_pre_v31.tar.gz` desde `/root/backups/…`.
3. Si hizo falta, restaurar `simulador_pre_v31.sql` (solo con autorización del operador).
4. `systemctl restart didaktikos-api` y `systemctl reload nginx`.

La migración `13` es aditiva: no es necesario borrar tablas/columnas para revertir el código.

## 7 · Notas

- **No** se publica `Prompts servidor/` en la raíz web: el staging lo excluye y Nginx bloquea los
  directorios internos (`tools/`, `docs/`, `BDD Design/`, `Conocimiento acumulado/`, etc.).
- **No** se toca `api/.env` ni credenciales.
- El paquete no incluye `node_modules`; las apps Vite (`SimuCANBus`, `escaner`) no cambiaron sus
  bundles en esta entrega: se conservan los ofuscados que ya están en producción. El bundle del
  hexápodo sí entra en la lista de ofuscación.
- `tools/browser-test.mjs` tiene comprobaciones heredadas de eval v1/wiki v1; no debe usarse como
  puerta bloqueante (registrado como `FS-033`). Las puertas son `verify-site`, tests de fuente,
  `smoke-obfuscated`, API, HTTP/CSP y la revisión manual de la landing.
