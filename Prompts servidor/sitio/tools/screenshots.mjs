/**
 * Capturas de pantalla del sitio con Chrome headless (DevTools Protocol).
 *
 *   node Simulador/tools/screenshots.mjs http://127.0.0.1:8123/ <carpeta-salida>
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = (process.argv[2] || "http://127.0.0.1:8123/").replace(/\/?$/, "/");
const OUT = process.argv[3] || path.join(os.tmpdir(), "ddk-capturas");
const PORT = 9334;
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ddk-shot-"));
fs.mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--hide-scrollbars", "--force-device-scale-factor=1",
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endpoint() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((item) => item.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await sleep(150);
  }
  throw new Error("sin endpoint CDP");
}

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve) => this.ws.addEventListener("open", resolve));
    this.ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        message.error ? reject(new Error(message.error.message)) : resolve(message.result);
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
    const result = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    return result.result ? result.result.value : undefined;
  }
  async go(url, wait = 900) {
    await this.send("Page.navigate", { url });
    await sleep(wait);
  }
  async shot(name, fullPage = true) {
    const result = await this.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: fullPage,
      fromSurface: true
    });
    fs.writeFileSync(path.join(OUT, name + ".png"), Buffer.from(result.data, "base64"));
    console.log("  " + name + ".png");
  }
  async viewport(width, height) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: 1, mobile: width < 600
    });
  }
}

try {
  const cdp = new CDP(await endpoint());
  await cdp.ready;
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  await cdp.viewport(1440, 1000);
  await cdp.go(BASE + "index.html", 1600);
  // Recorre la página para que carguen las imágenes lazy antes de la captura de página completa
  await cdp.evaluate("(async () => { const h = document.body.scrollHeight; for (let y = 0; y <= h; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } window.scrollTo(0, 0); })()");
  await sleep(900);
  await cdp.evaluate("window.scrollTo(0,0)");
  await cdp.shot("01-landing-desktop");

  await cdp.evaluate("window.I18N.setLang('en')");
  await sleep(500);
  await cdp.shot("01b-landing-en");
  await cdp.evaluate("window.I18N.setLang('zh')");
  await sleep(500);
  await cdp.shot("01d-landing-zh");
  await cdp.evaluate("window.I18N.setLang('es'); document.getElementById('ddk_mode_toggle').click()");
  await sleep(600);
  await cdp.shot("01c-landing-light");
  await cdp.evaluate("document.getElementById('ddk_mode_toggle').click()");
  await sleep(400);

  await cdp.viewport(390, 844);
  await cdp.go(BASE + "index.html", 1200);
  await cdp.evaluate("(async () => { const h = document.body.scrollHeight; for (let y = 0; y <= h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } window.scrollTo(0, 0); })()");
  await sleep(900);
  await cdp.evaluate("window.scrollTo(0,0)");
  await cdp.shot("02-landing-mobile");

  await cdp.viewport(1440, 1000);
  await cdp.go(BASE + "login.html", 900);
  await cdp.shot("03-login");

  await cdp.evaluate(`
    document.getElementById('login_user').value = 'didaktiko';
    document.getElementById('login_pass').value = 'demo';
    document.getElementById('login_form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  `);
  await sleep(1000);
  await cdp.shot("04-hub");
  await cdp.viewport(390, 844);
  await cdp.shot("04b-hub-mobile", false);
  await cdp.viewport(1440, 1000);

  await cdp.go(BASE + "wiki/index.html#f05", 1400);
  await cdp.shot("05-wiki");
  await cdp.viewport(390, 844);
  await cdp.shot("05b-wiki-mobile", false);
  await cdp.viewport(1440, 1000);

  await cdp.viewport(1440, 1000);
  await cdp.go(BASE + "eval/index.html", 1400);
  await cdp.shot("08-eval-intro");
  await cdp.evaluate("document.getElementById('eval_start').click()");
  await sleep(600);
  await cdp.shot("09-eval-exam", false);

  await cdp.go(BASE + "web/index.html?view=simulator&module=bevWiring", 1800);
  await cdp.shot("06-spa-cableado", false);

  await cdp.go(BASE + "web/eprix/eprix.html", 2000);
  await cdp.shot("07-eprix", false);

  console.log("Capturas en: " + OUT);
} finally {
  try { chrome.kill(); } catch (_) {}
}
