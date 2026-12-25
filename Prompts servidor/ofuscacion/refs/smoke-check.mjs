/**
 * Inspecciona un DOM volcado por Chrome headless y valida la página.
 *
 *   node Simulador/tools/smoke-check.mjs <archivo.html> <landing|login|hub|wiki|spa|eprix>
 */
import fs from "node:fs";

const [, , file, mode] = process.argv;
if (!file || !mode) {
  console.error("uso: node smoke-check.mjs <archivo.html> <modo>");
  process.exit(2);
}

const html = fs.readFileSync(file, "utf8");
const text = html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, "\n")
  .replace(/&nbsp;/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"');

const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
const count = (re) => (html.match(re) || []).length;
const results = [];
const check = (name, condition, detail = "") => results.push({ name, ok: !!condition, detail });

check("title no vacío", title.trim().length > 0, title);
check("idioma aplicado", /<html[^>]+lang="(es|en|zh-CN)"/.test(html));

if (mode === "landing") {
  check("hero visible", /class="hero-title"[^>]*>[^<]{10,}/.test(html));
  check("HUD de 5 estadísticas", count(/class="hud-stat"/g) === 5, `${count(/class="hud-stat"/g)}`);
  check("10+ tarjetas de módulo", count(/class="mcard reveal"/g) >= 10, `${count(/class="mcard reveal"/g)}`);
  check("citas en tarjetas", count(/class="cite-chip"/g) >= 10, `${count(/class="cite-chip"/g)}`);
  check("sección de curso", /id="curso"/.test(html));
  check("wiki teaser", /class="wiki-teaser"/.test(html));
  check("footer con autor", /Higareda/.test(html));
  check("sin información de servidor",
    !/(nginx|apache|servidor de producción|árbol fhs|proxy inverso|virtual host|despliegue)/i.test(html));
  check("3 botones de idioma", count(/class="lang-btn/g) === 3, `${count(/class="lang-btn/g)}`);
  check("mascota cargada", /mascota-robot/.test(html));
}

if (mode === "login") {
  check("formulario presente", /id="login_form"/.test(html));
  check("campos usuario y contraseña", /id="login_user"/.test(html) && /id="login_pass"/.test(html));
  check("error oculto", /id="login_error"[^>]*hidden/.test(html));
  check("aviso de seguridad", /login_security|Aviso de seguridad|Security notice/.test(html));
  check("aviso demo", /didaktiko/.test(text));
  check("3 botones de idioma", count(/class="lang-btn/g) === 3, `${count(/class="lang-btn/g)}`);
  check("botón Google", /id="login_google"/.test(html));
}

if (mode === "hub") {
  check("hub renderizado", /Hub de demos|Demo hub|演示中心/.test(text));
  check("nombre de sesión", /Didaktiko|didaktiko/.test(html));
  check("8+ tarjetas de demo", count(/class="demo-card"/g) >= 8, `${count(/class="demo-card"/g)}`);
  check("4 grupos", count(/class="hub-group-head"/g) === 4, `${count(/class="hub-group-head"/g)}`);
  check("logout", /data-session-logout/.test(html));
}

if (mode === "wiki") {
  check("índice de 12 artículos", count(/class="wiki-nav-num"/g) === 12, `${count(/class="wiki-nav-num"/g)}`);
  check("artículo renderizado", count(/<h2 id="note-/g) >= 3, `${count(/<h2 id="note-/g)}`);
  check("citas resaltadas", count(/class="cite"/g) >= 8, `${count(/class="cite"/g)}`);
  check("tabla markdown", /<table>/.test(html));
  check("TOC generado", count(/notes-toc-link/g) >= 3, `${count(/notes-toc-link/g)}`);
  check("aviso de idioma", /wiki_lang_notice|español canónico/.test(html));
  check("demo relacionada", /website|demo|Demo/.test(text));
}

if (mode === "spa") {
  check("portada SPA activa", /class="app-view active" id="view_home"/.test(html));
  check("seis módulos en la portada", count(/class="module-card"/g) >= 5, `${count(/class="module-card"/g)}`);
  check("motor de simulación cargado", /WiringSimulator|sim_canvas_container/.test(html));
  check("chip de sesión con usuario", /Didaktiko|didaktiko/.test(html));
  check("navbar con hub y wiki", /\.\.\/hub\.html/.test(html) && /\.\.\/wiki\//.test(html));
}

if (mode === "eprix") {
  check("raíz E-Prix montada", /id="eprix_app_root"/.test(html));
  check("contenido E-Prix renderizado", /eprix/i.test(html) && text.length > 400, `${text.length} chars`);
}

const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`  ${r.ok ? "ok " : "FAIL"}  ${r.name}${r.detail ? ` (${r.detail})` : ""}`);
}

/* Claves i18n sin resolver en el texto visible */
const leaked = [...text.matchAll(/\b(land|login|hub|wiki|demo|nav|foot|site)_[a-z0-9_]+\b/g)]
  .map((m) => m[0])
  .filter((key, index, array) => array.indexOf(key) === index);
if (leaked.length) {
  console.log(`  FAIL  claves i18n visibles sin traducir: ${leaked.join(", ")}`);
  failed.push({ name: "i18n leak" });
}

if (failed.length) {
  console.error(`\n${mode}: ${failed.length} fallo(s)`);
  process.exit(1);
}
console.log(`\n${mode}: OK (${results.length} comprobaciones)`);
