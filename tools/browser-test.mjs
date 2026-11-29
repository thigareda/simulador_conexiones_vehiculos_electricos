/**
 * Prueba de humo real del sitio con Chrome headless (DevTools Protocol).
 *
 *   node Simulador/tools/browser-test.mjs http://127.0.0.1:8123/
 *   node Simulador/tools/browser-test.mjs "file:///C:/ruta/Simulador/"
 *
 * Recorre landing, login, hub, SPA, E-Prix y wiki; comprueba el gate de sesión,
 * el cambio de idioma y recoge las excepciones de JavaScript de cada página.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = (process.argv[2] || "http://127.0.0.1:8123/").replace(/\/?$/, "/");
const isFile = BASE.startsWith("file:");
const PORT = 9333;
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ddk-cdp-"));

const results = [];
function check(name, condition, detail = "") {
  results.push({ name, ok: Boolean(condition), detail: String(detail) });
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* --------------------------------------------------------------- Chrome */

const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-extensions",
  "--disable-background-networking",
  "--window-size=1440,1000",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  isFile ? "--allow-file-access-from-files" : "--allow-insecure-localhost",
  "about:blank"
], { stdio: "ignore" });

async function endpoint() {
  for (let i = 0; i < 80; i++) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await response.json();
      const page = list.find((item) => item.type === "page");
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await sleep(150);
  }
  throw new Error("Chrome no expuso el endpoint de depuración");
}

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    this.listening = false;
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", () => resolve());
      this.ws.addEventListener("error", reject);
    });
    this.ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const entry = this.pending.get(message.id);
        if (entry) {
          this.pending.delete(message.id);
          if (message.error) entry.reject(new Error(message.error.message));
          else entry.resolve(message.result);
        }
        return;
      }
      if (message.method === "Runtime.exceptionThrown") {
        const details = message.params.exceptionDetails || {};
        this.errors.push(`exception: ${details.text || ""} ${(details.exception && details.exception.description) || ""}`.trim());
      }
      if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
        this.errors.push("console.error: " + message.params.args.map((arg) => arg.value || arg.description || "").join(" "));
      }
      if (message.method === "Log.entryAdded") {
        const entry = message.params.entry;
        if (entry.level === "error" && entry.source === "javascript") {
          this.errors.push(`log: ${entry.text}`);
        }
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (result.exceptionDetails) {
      return undefined;
    }
    return result.result ? result.result.value : undefined;
  }
  async navigate(url) {
    this.errors.length = 0;
    await this.send("Page.navigate", { url });
    await sleep(250);
    for (let i = 0; i < 60; i++) {
      const state = await this.evaluate("document.readyState");
      if (state === "complete") break;
      await sleep(100);
    }
    await sleep(700);
  }
}

/* --------------------------------------------------------------- suite */

let cdp;
try {
  const wsUrl = await endpoint();
  cdp = new CDP(wsUrl);
  await cdp.ready;
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false
  });

  /* 1 · LANDING PÚBLICA */
  await cdp.navigate(BASE + "index.html");
  await cdp.evaluate("try{localStorage.clear();sessionStorage.clear();}catch(e){}");
  await cdp.navigate(BASE + "index.html");

  check("landing: ruta", await cdp.evaluate("location.pathname"), await cdp.evaluate("location.pathname"));
  check("landing: no redirige",
    /\/index\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
  check("landing: hero traducido",
    (await cdp.evaluate("(document.querySelector('.hero-title')||{}).textContent||''")).length > 12);
  check("landing: 10 tarjetas",
    (await cdp.evaluate("document.querySelectorAll('.mcard').length")) >= 10,
    await cdp.evaluate("document.querySelectorAll('.mcard').length"));
  check("landing: HUD 5 celdas",
    (await cdp.evaluate("document.querySelectorAll('.hud-stat').length")) === 5);
  check("landing: sin usuario (Entrar visible)",
    (await cdp.evaluate("!!(document.querySelector('[data-session-guest]') && !document.querySelector('[data-session-guest]').hidden)")));
  check("landing: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 2 · IDIOMAS EN LANDING */
  await cdp.evaluate("window.I18N.setLang('en')");
  await sleep(250);
  const heroEn = await cdp.evaluate("(document.querySelector('.hero-title')||{}).textContent||''");
  check("landing EN: título", /Electromobility is learned/i.test(heroEn), heroEn);
  check("landing EN: html lang", (await cdp.evaluate("document.documentElement.lang")) === "en");
  check("landing EN: botón activo",
    (await cdp.evaluate("document.querySelector('.lang-btn[data-lang=\"en\"]').classList.contains('active')")));

  await cdp.evaluate("window.I18N.setLang('zh')");
  await sleep(250);
  const heroZh = await cdp.evaluate("(document.querySelector('.hero-title')||{}).textContent||''");
  check("landing ZH: título", /在仿真中学会电动出行/.test(heroZh), heroZh);
  check("landing ZH: html lang", (await cdp.evaluate("document.documentElement.lang")) === "zh-CN");
  check("landing ZH: persistencia",
    (await cdp.evaluate("localStorage.getItem('simulador_lang')")) === "zh");
  await cdp.evaluate("window.I18N.setLang('es')");

  /* 3 · LOGIN: CREDENCIALES INVÁLIDAS */
  await cdp.navigate(BASE + "login.html");
  await cdp.evaluate(`
    document.getElementById('login_user').value = 'didaktiko';
    document.getElementById('login_pass').value = 'incorrecta';
    document.getElementById('login_form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  `);
  await sleep(300);
  check("login: error visible",
    !(await cdp.evaluate("document.getElementById('login_error').hidden")));
  const errorText = await cdp.evaluate("document.getElementById('login_error').textContent");
  check("login: mensaje traducido", /incorrectas/i.test(errorText || ""), errorText);
  check("login: permanece en login", /login\.html$/.test(await cdp.evaluate("location.pathname")));
  check("login: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 3b · IDIOMAS EN LOGIN (persistencia entre páginas) */
  await cdp.evaluate("window.I18N.setLang('en')");
  await sleep(250);
  check("login EN: botón traducido",
    /Sign in/i.test(await cdp.evaluate("document.querySelector('.site-btn--play').textContent")),
    await cdp.evaluate("document.querySelector('.site-btn--play').textContent"));
  check("login EN: título de pestaña",
    /Sign in/.test(await cdp.evaluate("document.title")), await cdp.evaluate("document.title"));
  check("login EN: persiste en localStorage",
    (await cdp.evaluate("localStorage.getItem('simulador_lang')")) === "en");

  /* 4 · LOGIN VÁLIDO → HUB */
  await cdp.evaluate(`
    document.getElementById('login_user').value = 'didaktiko';
    document.getElementById('login_pass').value = 'demo';
    document.getElementById('login_form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  `);
  await sleep(900);
  check("login: redirige al hub", /hub\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
  check("hub: tarjetas de demo",
    (await cdp.evaluate("document.querySelectorAll('.demo-card').length")) >= 8,
    await cdp.evaluate("document.querySelectorAll('.demo-card').length"));
  check("hub: usuario visible",
    /Didaktiko|didaktiko/i.test(await cdp.evaluate("(document.querySelector('[data-session-user]')||{}).textContent||''")));
  check("hub: sesión en localStorage",
    (await cdp.evaluate("(JSON.parse(localStorage.getItem('didaktikos.session')||'{}').user||{}).provider")) === "local");
  check("hub: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 4b · IDIOMAS EN HUB Y PERSISTENCIA HACIA EL WIKI */
  check("hub: hereda el idioma EN",
    (await cdp.evaluate("document.documentElement.lang")) === "en",
    await cdp.evaluate("document.documentElement.lang"));
  await cdp.evaluate("window.I18N.setLang('zh')");
  await sleep(250);
  check("hub ZH: título",
    /演示中心/.test(await cdp.evaluate("document.querySelector('.hub-hero h1').textContent")),
    await cdp.evaluate("document.querySelector('.hub-hero h1').textContent"));
  check("hub ZH: grupo traducido",
    /纯电牵引/.test(await cdp.evaluate("document.querySelector('.hub-group-head h2').textContent")));
  await cdp.navigate(BASE + "wiki/index.html#f01");
  await sleep(350);
  check("persistencia ZH en wiki",
    (await cdp.evaluate("document.documentElement.lang")) === "zh-CN",
    await cdp.evaluate("document.documentElement.lang"));
  check("persistencia ZH en nav",
    /新能源汽车概念与背景/.test(await cdp.evaluate("document.querySelector('#wiki_nav_list').textContent")));
  await cdp.evaluate("window.I18N.setLang('es')");
  await sleep(200);

  /* 5 · SPA PROTEGIDA CON SESIÓN */
  await cdp.navigate(BASE + "web/index.html?view=simulator&module=bevWiring");
  check("spa: acceso con sesión", /web\/index\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
  check("spa: vista de simulador activa",
    await cdp.evaluate("!!(document.getElementById('view_simulator') && document.getElementById('view_simulator').classList.contains('active'))"));
  check("spa: cables renderizados",
    (await cdp.evaluate("document.querySelectorAll('.cable-select-btn').length")) > 0,
    await cdp.evaluate("document.querySelectorAll('.cable-select-btn').length"));
  check("spa: chip de sesión",
    /Didaktiko|didaktiko/i.test(await cdp.evaluate("(document.querySelector('.session-name')||{}).textContent||''")));
  check("spa: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 5b · IDIOMA EN EL SIMULADOR */
  await cdp.evaluate("document.querySelector('.lang-btn[data-lang=\"en\"]').click()");
  await sleep(400);
  check("spa EN: navegación traducida",
    /Home/.test(await cdp.evaluate("document.getElementById('nav_home').textContent")),
    await cdp.evaluate("document.getElementById('nav_home').textContent"));
  check("spa EN: viewBox del simulador intacto",
    (await cdp.evaluate("document.querySelectorAll('.cable-select-btn').length")) > 0);
  await cdp.evaluate("document.querySelector('.lang-btn[data-lang=\"es\"]').click()");
  await sleep(300);

  /* 6 · E-PRIX AUTÓNOMO */
  await cdp.navigate(BASE + "web/eprix/eprix.html");
  await sleep(1200);
  check("eprix: módulo montado",
    (await cdp.evaluate("(document.getElementById('eprix_app_root')||{}).childElementCount||0")) > 0,
    await cdp.evaluate("(document.getElementById('eprix_app_root')||{}).childElementCount||0"));
  check("eprix: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 7 · WIKI PÚBLICA */
  await cdp.navigate(BASE + "wiki/index.html#f05");
  await sleep(400);
  check("wiki: 12 artículos en el índice",
    (await cdp.evaluate("document.querySelectorAll('.wiki-nav-num').length")) === 12);
  check("wiki: artículo renderizado",
    (await cdp.evaluate("document.querySelectorAll('#wiki_content h2').length")) >= 3,
    await cdp.evaluate("document.querySelectorAll('#wiki_content h2').length"));
  check("wiki: citas resaltadas",
    (await cdp.evaluate("document.querySelectorAll('#wiki_content .cite').length")) >= 8,
    await cdp.evaluate("document.querySelectorAll('#wiki_content .cite').length"));
  check("wiki: tabla markdown",
    (await cdp.evaluate("document.querySelectorAll('#wiki_content table').length")) >= 1);
  check("wiki: TOC",
    (await cdp.evaluate("document.querySelectorAll('#wiki_toc a').length")) >= 3);
  check("wiki: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 8 · IDIOMAS EN WIKI (navegación sí, contenido canónico) */
  await cdp.evaluate("window.I18N.setLang('en')");
  await sleep(300);
  const wikiTitleEn = await cdp.evaluate("document.getElementById('wiki_title').textContent");
  check("wiki EN: título traducido", /Power battery/i.test(wikiTitleEn), wikiTitleEn);
  check("wiki EN: contenido canónico",
    /Capacidad|batería|celda/i.test(await cdp.evaluate("document.getElementById('wiki_content').textContent")));
  check("wiki EN: nav traducida",
    /Battery/i.test(await cdp.evaluate("document.querySelector('#wiki_nav_list').textContent")));

  await cdp.evaluate("window.I18N.setLang('zh')");
  await sleep(300);
  const wikiTitleZh = await cdp.evaluate("document.getElementById('wiki_title').textContent");
  check("wiki ZH: título traducido", /动力电池/.test(wikiTitleZh), wikiTitleZh);
  await cdp.evaluate("window.I18N.setLang('es')");

  /* 9 · LOGOUT REVOCA EL ACCESO (botón real del hub) */
  await cdp.navigate(BASE + "hub.html");
  await cdp.evaluate("document.querySelector('[data-session-logout]').click()");
  await sleep(900);
  check("logout: botón cierra sesión y va al login",
    /login\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
  check("logout: sesión eliminada",
    (await cdp.evaluate("localStorage.getItem('didaktikos.session')")) === null);

  await cdp.navigate(BASE + "web/index.html");
  check("gate: SPA redirige al login", /login\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
  check("gate: conserva next",
    /next=web%2Findex\.html|next=web\/index\.html/.test(await cdp.evaluate("decodeURIComponent(location.search)")),
    await cdp.evaluate("decodeURIComponent(location.search)"));
  check("gate: aviso de destino",
    !(await cdp.evaluate("document.getElementById('login_next_info').hidden")));

  await cdp.navigate(BASE + "web/eprix/eprix.html");
  check("gate: E-Prix redirige al login", /login\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));

  await cdp.navigate(BASE + "hub.html");
  check("gate: hub redirige al login", /login\.html$/.test(await cdp.evaluate("location.pathname")));

  /* 10 · REDIRECCIÓN DE VUELTA TRAS LOGIN (next) */
  await cdp.navigate(BASE + "login.html?next=hub.html");
  await cdp.evaluate(`
    document.getElementById('login_user').value = 'didaktiko';
    document.getElementById('login_pass').value = 'demo';
    document.getElementById('login_form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  `);
  await sleep(900);
  check("login: respeta next", /hub\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
} catch (error) {
  check("ejecución completa", false, error && error.message ? error.message : String(error));
} finally {
  try { chrome.kill(); } catch (_) {}
}

/* --------------------------------------------------------------- informe */

const failed = results.filter((item) => !item.ok);
for (const item of results) {
  console.log(`  ${item.ok ? "ok  " : "FAIL"}  ${item.name}${item.detail && !item.ok ? ` → ${item.detail}` : ""}`);
}
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones · ${BASE}`);
if (failed.length) process.exit(1);
