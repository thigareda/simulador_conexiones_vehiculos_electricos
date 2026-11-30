# Acceso y sesión del sitio Didaktikos Electromovilidad

> Documento actualizado en la reestructuración v2 (landing + wiki + hub de demos).
> Sustituye la guía anterior, centrada solo en Google OAuth.

## 1 · Resumen

La landing y el wiki son públicos; **toda ruta de simulador o demo exige una sesión local activa**.
La validación de credenciales y el estado de sesión se gestionan en el navegador.

| Elemento | Valor |
|---|---|
| Usuario inicial | `didaktiko` |
| Contraseña inicial | `demo` |
| Clave de sesión | `didaktikos.session` |
| Contenido | `{ "user": { … }, "ts": 1730000000000 }` |
| Respaldo | `sessionStorage` con la misma clave si `localStorage` falla |
| Borrado | el botón **Cerrar sesión** elimina ambas copias |

La validación ocurre en el navegador. **No es seguridad real**: cualquiera con acceso al equipo o a
las herramientas de desarrollo puede leer o escribir la sesión. Sirve como puerta didáctica y como
demostración del flujo, no como control de acceso a recursos sensibles.

## 2 · Arquitectura de información

| Ruta | Estado | Función |
|---|---|---|
| `index.html` | Pública | Landing: seminario, módulos, acceso al wiki y CTA |
| `login.html` | Pública | Formulario local `didaktiko` / `demo` y acceso alternativo con Google |
| `wiki/index.html` | Pública | Wiki de conocimientos (12 artículos) |
| `hub.html` | **Protegida** | Hub con las ocho demos, la evaluación y los dos documentos |
| `eval/index.html` | **Protegida** | Evaluación de conceptos con banco aleatorio y límite de 2:45 |
| `web/index.html` | **Protegida** | SPA: BEV, HEV, Lab de Baterías, Autonomía, Anotaciones y E-Prix |
| `web/eprix/eprix.html` | **Protegida** | E-Prix a pantalla completa |

Cada ruta protegida llama a `DidakSession.requireSession()` en el `<head>`, **antes** de cargar el
motor de simulación. Sin sesión, `location.replace()` envía a `login.html?next=<ruta>`.

## 3 · Flujo de acceso

1. El visitante abre `index.html` (landing pública).
2. Pulsa **Entrar a los simuladores** → `login.html?next=hub.html`.
3. Escribe `didaktiko` / `demo` y envía el formulario.
4. `session.js` valida, guarda `didaktikos.session` y redirige a `next` (o a `hub.html`).
5. Desde el hub abre cualquier demo; cada demo vuelve a comprobar la sesión al cargar.
6. **Cerrar sesión** borra la sesión y, desde el hub, vuelve al login.

Si alguien abre `web/index.html` sin sesión, el gate lo envía a
`login.html?next=web%2Findex.html`; tras validarse, `redirectAfterLogin()` lo devuelve exactamente a
esa ruta. Solo se aceptan rutas relativas internas (`safeNext()`), lo que evita redirecciones
abiertas.

## 4 · Contrato del módulo de sesión

`site/js/session.js` expone `window.DidakSession`:

| Miembro | Uso |
|---|---|
| `get()` / `getUser()` | Sesión completa o solo el usuario |
| `isActive()` | `true` si hay sesión válida |
| `login(user, pass)` | Valida credenciales; devuelve `{ ok, code }` |
| `loginWithProfile(profile)` | Crea la misma sesión con una identidad externa (Google) |
| `logout(redirectTo?)` | Borra la sesión y notifica `didaktikos:session` |
| `requireSession({ loginPath })` | Puerta de acceso; redirige si no hay sesión |
| `currentRelativePath()` | Ruta actual relativa a `Simulador/` (usa `data-site-root`) |
| `safeNext(next)` | Sanea el parámetro `next` |
| `redirectAfterLogin(fallback)` | Vuelve a la ruta solicitada |
| `applySessionUI()` | Rellena `[data-session-user]`, oculta `[data-session-guest]` / `[data-session-member]` y enlaza `[data-session-logout]` |

`data-site-root` declara la profundidad de la página respecto a la raíz (`""` en la raíz, `"../"` en
`web/`, `"../../"` en `web/eprix/`). Gracias a eso el parámetro `next` es siempre relativo a
`Simulador/`.

## 5 · Google como acceso alternativo (opcional)

`login.html` conserva un botón **Continuar con Google**. Google Identity Services se carga **solo al
hacer clic** (no en la carga inicial) para que el sitio siga funcionando sin red.

- Si GIS responde, el JWT se decodifica en el navegador (sin verificar firma, igual que antes) y se
  crea la **misma** sesión local con `loginWithProfile()`.
- Si no hay red o GIS falla, se muestra un aviso traducido y se ofrece la cuenta de demostración.
- El botón de Google **nunca** se salta la puerta: sigue creando `didaktikos.session` y las demos
  siguen comprobándola.

## 6 · Cómo probar el acceso

1. Abre la landing y verifica que carga sin errores de JavaScript.
2. Entra a `login.html`, escribe `didaktiko` / `demo` y comprueba que abre `hub.html`.
3. Abre `web/index.html` en otra pestaña: debe conservar la sesión.
4. Cierra sesión y comprueba que cualquier demo vuelve al login.
5. Intenta abrir `web/index.html` y `web/eprix/eprix.html` sin sesión: deben redirigir al login.

> Google OAuth necesita un origen HTTP/HTTPS autorizado; sin él, usa la cuenta de demostración.

## 7 · Limitación de seguridad (explícita)

- No hay verificación de credenciales fuera del navegador.
- `didaktikos.session` es legible y editable desde el navegador.
- La contraseña `demo` está escrita en `site/js/session.js`; es una credencial pública de
  demostración.
- El gate impide el acceso casual, **no** el acceso deliberado.

**Cómo escalar a autenticación real:**

1. Endpoint serverless (`/api/login`) que valide usuario y contraseña contra un almacén seguro.
2. Sesión firmada en cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
3. Verificación de la firma del JWT de Google en servidor (`data-login_uri`).
4. Gate en servidor (middleware) para `/hub.html` y `/web/*`, no solo en cliente.
5. Registro de accesos y caducidad de sesión.

## 8 · Pruebas automáticas incluidas

```bash
node tools/verify-site.mjs
node tools/browser-test.mjs <url-del-sitio>
```

`browser-test.mjs` recorre landing, login, hub, SPA, E-Prix y wiki; comprueba credenciales
inválidas, sesión persistente, cierre de sesión, los tres idiomas y que ninguna página emita
excepciones de JavaScript.

## 9 · Actualizar las credenciales

1. Cambia `DEMO_USER` y `DEMO_PASSWORD` en `site/js/session.js`.
2. Actualiza `login_hint_body` en `site/js/site-i18n.js` (tres idiomas).
3. Actualiza las credenciales visibles en este documento y en `CHANGELOG.md`.
4. Ejecuta `node tools/verify-site.mjs` y la prueba de navegador.
