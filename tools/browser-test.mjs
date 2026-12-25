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
  check("landing: 5 secciones Aprender…",
    (await cdp.evaluate("document.querySelectorAll('.home-area').length")) === 5,
    await cdp.evaluate("document.querySelectorAll('.home-area').length"));
  check("landing: 5 chips de rutas",
    (await cdp.evaluate("document.querySelectorAll('.route-chip').length")) === 5,
    await cdp.evaluate("document.querySelectorAll('.route-chip').length"));
  check("landing: HUD con data-stat",
    (await cdp.evaluate("document.querySelectorAll('.hud-stat b[data-stat]').length")) === 5,
    await cdp.evaluate("document.querySelectorAll('.hud-stat b[data-stat]').length"));
  check("landing: HUD 5 celdas",
    (await cdp.evaluate("document.querySelectorAll('.hud-stat').length")) === 5);
  check("landing: sin usuario (Entrar visible)",
    (await cdp.evaluate("!!(document.querySelector('[data-session-guest]') && !document.querySelector('[data-session-guest]').hidden)")));
  check("landing: sin sección de servidor",
    !(await cdp.evaluate("!!document.getElementById('plataforma')")));
  check("landing: sin enlace de plataforma",
    !/Plataforma/i.test(await cdp.evaluate("[...document.querySelectorAll('.site-nav a')].map(function(a){return a.textContent;}).join('|')")));
  const landingText = await cdp.evaluate("document.body.innerText");
  check("landing: sin datos de despliegue",
    !/(nginx|apache|servidor de producción|árbol fhs|proxy inverso|virtual host|despliegue)/i.test(landingText),
    (landingText.match(/(nginx|apache|servidor de producción|árbol fhs|proxy inverso|virtual host|despliegue)/i) || [""])[0]);
  check("landing: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 2 · IDIOMAS EN LANDING */
  await cdp.evaluate("window.I18N.setLang('en')");
  await sleep(250);
  const heroEn = await cdp.evaluate("(document.querySelector('.hero-title')||{}).textContent||''");
  check("landing EN: título", /Learn technology by building, simulating, and innovating/i.test(heroEn), heroEn);
  check("landing EN: html lang", (await cdp.evaluate("document.documentElement.lang")) === "en");
  check("landing EN: botón activo",
    (await cdp.evaluate("document.querySelector('.lang-btn[data-lang=\"en\"]').classList.contains('active')")));

  await cdp.evaluate("window.I18N.setLang('zh')");
  await sleep(250);
  const heroZh = await cdp.evaluate("(document.querySelector('.hero-title')||{}).textContent||''");
  check("landing ZH: título", /在创造、仿真与创新中掌握工程技术/.test(heroZh), heroZh);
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
    (await cdp.evaluate("document.querySelectorAll('.module-card').length")) >= 12,
    await cdp.evaluate("document.querySelectorAll('.module-card').length"));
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
    /移动机器人/.test(await cdp.evaluate("document.querySelector('.hub-group-head h2').textContent")));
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

  /* 6b · EVALUACIÓN DE CONCEPTOS */
  await cdp.navigate(BASE + "eval/index.html");
  await sleep(600);
  check("eval: acceso con sesión", /eval\/index\.html$/.test(await cdp.evaluate("location.pathname")),
    await cdp.evaluate("location.pathname"));
  const evalCfg = await cdp.evaluate("({q:EVAL_CONFIG.questionCount,s:EVAL_CONFIG.secondsPerQuestion,t:EVAL_CONFIG.totalSeconds,c:EVAL_CONFIG.composition})");
  check("eval: 10 preguntas por intento", evalCfg && evalCfg.q === 10, JSON.stringify(evalCfg));
  check("eval: menos de 3 minutos", evalCfg && evalCfg.t < 180 && evalCfg.s * evalCfg.q <= evalCfg.t,
    evalCfg && `${evalCfg.s}s × ${evalCfg.q} = ${evalCfg.s * evalCfg.q}s, tope ${evalCfg.t}s`);
  check("eval: composición 6/2/2",
    evalCfg && evalCfg.c && evalCfg.c.mc === 6 && evalCfg.c.case === 2 && evalCfg.c.dynamic === 2,
    JSON.stringify(evalCfg && evalCfg.c));
  check("eval: banco de 60 conceptos",
    (await cdp.evaluate("EVAL_CONCEPTS.length")) === 60,
    await cdp.evaluate("EVAL_CONCEPTS.length"));
  check("eval: banco de 60 preguntas",
    (await cdp.evaluate("EVAL_QUESTIONS.length")) === 60,
    await cdp.evaluate("EVAL_QUESTIONS.length"));
  check("eval: 10 plantillas dinámicas",
    (await cdp.evaluate("EVAL_DYNAMIC.length")) === 10,
    await cdp.evaluate("EVAL_DYNAMIC.length"));
  check("eval: portada con botón de inicio",
    (await cdp.evaluate("!!document.getElementById('eval_start')")));
  check("eval: banco de conceptos desplegable",
    (await cdp.evaluate("document.querySelectorAll('.eval-bank-module').length")) >= 10,
    await cdp.evaluate("document.querySelectorAll('.eval-bank-module').length"));

  await cdp.evaluate("window.I18N.setLang('en')");
  await sleep(300);
  check("eval EN: título traducido",
    /Concept assessment/i.test(await cdp.evaluate("document.querySelector('.eval-title').textContent")),
    await cdp.evaluate("document.querySelector('.eval-title').textContent"));
  check("eval EN: botón traducido",
    /Start assessment/i.test(await cdp.evaluate("document.getElementById('eval_start').textContent")),
    await cdp.evaluate("document.getElementById('eval_start').textContent"));
  await cdp.evaluate("window.I18N.setLang('es')");
  await sleep(250);

  await cdp.evaluate("document.getElementById('eval_start').click()");
  await sleep(500);
  await cdp.evaluate("window.I18N.setLang('zh')");
  await sleep(300);
  check("eval ZH: contador traducido",
    /第 1 题/.test(await cdp.evaluate("document.querySelector('.exam-counter').textContent")),
    await cdp.evaluate("document.querySelector('.exam-counter').textContent"));
  check("eval ZH: opciones intactas",
    (await cdp.evaluate("document.querySelectorAll('.exam-option').length")) === 4);
  await cdp.evaluate("window.I18N.setLang('es')");
  await sleep(250);
  const firstAttempt = await cdp.evaluate("JSON.parse(localStorage.getItem('didaktikos.eval.current'))");
  check("eval: intento con 10 preguntas", firstAttempt && firstAttempt.questions.length === 10,
    firstAttempt && firstAttempt.questions.length);
  const kinds = firstAttempt ? firstAttempt.questions.reduce((acc, q) => {
    acc[q.kind] = (acc[q.kind] || 0) + 1;
    return acc;
  }, {}) : {};
  check("eval: 6 mc + 2 caso + 2 dinámicas",
    kinds.mc === 6 && kinds.case === 2 && kinds.dynamic === 2, JSON.stringify(kinds));
  check("eval: 4 opciones por pregunta",
    firstAttempt && firstAttempt.questions.every((q) => q.options.length === 4));
  check("eval: una pregunta a la vez y sin retroceso",
    (await cdp.evaluate("document.querySelectorAll('.exam-card').length")) === 1 &&
    (await cdp.evaluate("!!document.getElementById('eval_prev')")) === false);
  check("eval: cuerpo bloqueado para selección",
    (await cdp.evaluate("document.body.classList.contains('eval-locked')")));
  check("eval: temporizador visible",
    /^\d\d:\d\d$/.test(await cdp.evaluate("document.getElementById('eval_qtime').textContent")),
    await cdp.evaluate("document.getElementById('eval_qtime').textContent"));

  const copyPrevented = await cdp.evaluate(
    "(function(){var e=new Event('copy',{cancelable:true,bubbles:true});document.dispatchEvent(e);return e.defaultPrevented;})()"
  );
  check("eval: copiar bloqueado", copyPrevented === true);
  check("eval: aviso de copia", (await cdp.evaluate("!!document.querySelector('.eval-toast')")) === true);

  await cdp.evaluate("document.querySelector('.exam-option').click()");
  await sleep(150);
  check("eval: siguiente se habilita al responder",
    (await cdp.evaluate("document.getElementById('eval_next').disabled")) === false);
  await cdp.evaluate("document.getElementById('eval_next').click()");
  await sleep(250);
  check("eval: avanza a la pregunta 2",
    /2 de 10/.test(await cdp.evaluate("document.querySelector('.exam-counter').textContent")),
    await cdp.evaluate("document.querySelector('.exam-counter').textContent"));

  /* Infracción de pestaña: primera advertencia, segunda anulación */
  await cdp.evaluate(`
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: function () { return 'hidden'; } });
    document.dispatchEvent(new Event('visibilitychange'));
  `);
  await sleep(150);
  check("eval: registra cambio de pestaña",
    (await cdp.evaluate("JSON.parse(localStorage.getItem('didaktikos.eval.current')).infractions")) === 1,
    await cdp.evaluate("JSON.parse(localStorage.getItem('didaktikos.eval.current')).infractions"));
  await cdp.evaluate(`
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: function () { return 'visible'; } });
    document.dispatchEvent(new Event('visibilitychange'));
  `);
  await sleep(200);
  await cdp.evaluate(`
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: function () { return 'hidden'; } });
    document.dispatchEvent(new Event('visibilitychange'));
  `);
  await sleep(300);
  const invalidRecord = await cdp.evaluate("(JSON.parse(localStorage.getItem('didaktikos.eval.attempts'))||[])[0]");
  check("eval: dos infracciones anulan el intento",
    invalidRecord && invalidRecord.invalidated === true,
    invalidRecord && invalidRecord.invalidated);
  check("eval: recibo de intento anulado",
    /anulado/i.test(await cdp.evaluate("document.querySelector('.eval-title').textContent")),
    await cdp.evaluate("document.querySelector('.eval-title').textContent"));

  /* Segundo intento: responder las 10 preguntas y comprobar el bloqueo de resultados */
  await cdp.evaluate("document.getElementById('eval_again').click()");
  await sleep(250);
  await cdp.evaluate("document.getElementById('eval_start').click()");
  await sleep(350);
  const secondAttempt = await cdp.evaluate("JSON.parse(localStorage.getItem('didaktikos.eval.current'))");
  check("eval: nuevo intento con semilla distinta",
    firstAttempt && secondAttempt && firstAttempt.id !== secondAttempt.id,
    firstAttempt && secondAttempt && `${firstAttempt.id} vs ${secondAttempt.id}`);

  for (let i = 0; i < 10; i++) {
    await cdp.evaluate("document.querySelector('.exam-option').click()");
    await sleep(60);
    const hasNext = await cdp.evaluate("!!document.getElementById('eval_next')");
    if (!hasNext) break;
    await cdp.evaluate("document.getElementById('eval_next').click()");
    await sleep(90);
  }
  await sleep(350);
  check("eval: recibo tras responder",
    (await cdp.evaluate("!!document.querySelector('.eval-receipt')")));
  check("eval: resultados bloqueados antes de la fecha",
    (await cdp.evaluate("!!document.querySelector('.eval-locked-note')")) &&
    (await cdp.evaluate("document.querySelectorAll('.eval-receipt-list dt').length")) >= 5);
  check("eval: sin calificación antes de la fecha",
    (await cdp.evaluate("[...document.querySelectorAll('.eval-receipt-list dt')].map(function(d){return d.textContent;}).join('|')")).indexOf("Calificación") === -1);

  /* Liberación simulada: adelantar el reloj para revisar */
  await cdp.evaluate("Date.now = function () { return 1800000000000; };");
  await cdp.evaluate("document.getElementById('eval_again').click()");
  await sleep(250);
  await cdp.evaluate("document.getElementById('eval_results').click()");
  await sleep(350);
  check("eval: resultados liberados muestran calificación",
    (await cdp.evaluate("document.querySelectorAll('.eval-result-row').length")) >= 2,
    await cdp.evaluate("document.querySelectorAll('.eval-result-row').length"));
  await cdp.evaluate("document.querySelector('.eval-result-row').click()");
  await sleep(350);
  check("eval: revisión con 10 preguntas",
    (await cdp.evaluate("document.querySelectorAll('.review-item').length")) === 10,
    await cdp.evaluate("document.querySelectorAll('.review-item').length"));
  check("eval: justificación de cada opción",
    (await cdp.evaluate("document.querySelectorAll('.review-options small').length")) >= 30,
    await cdp.evaluate("document.querySelectorAll('.review-options small').length"));
  check("eval: marca la respuesta correcta",
    (await cdp.evaluate("document.querySelectorAll('.review-tag').length")) >= 10,
    await cdp.evaluate("document.querySelectorAll('.review-tag').length"));
  check("eval: sin errores JS", cdp.errors.length === 0, cdp.errors.join(" | "));

  /* 7 · WIKI PÚBLICA */
  await cdp.navigate(BASE + "wiki/index.html#f05");
  await sleep(400);
  check("wiki: 29 artículos en el índice",
    (await cdp.evaluate("document.querySelectorAll('.wiki-nav-num').length")) === 29);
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

  await cdp.navigate(BASE + "eval/index.html");
  check("gate: evaluación redirige al login", /login\.html$/.test(await cdp.evaluate("location.pathname")),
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
