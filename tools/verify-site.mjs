/**
 * Verificador estático del sitio Didaktikos Electromovilidad.
 *
 *   node Simulador/tools/verify-site.mjs
 *
 * Comprueba:
 *   1. Que i18n.js y site-i18n.js registren el MISMO conjunto de claves en es/en/zh.
 *   2. Que toda clave data-i18n / data-i18n-html / data-i18n-title / data-doc-title
 *      de las páginas exista en los tres idiomas.
 *   3. Que cada src/href local de las páginas apunte a un archivo real.
 *   4. Que las rutas de demo estén protegidas por DidakSession.requireSession.
 *   5. Que los artículos del wiki tengan citas y estructura mínima.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const problems = [];
const notes = [];

function fail(message) { problems.push(message); }
function ok(message) { notes.push(message); }

function read(file) { return fs.readFileSync(path.join(root, file), "utf8"); }

/* --------------------------------------------------- 1. i18n en el sandbox */

const storage = (() => {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key)
  };
})();

const noopList = { forEach() {}, length: 0 };
const documentStub = {
  documentElement: { lang: "", dataset: {}, getAttribute: () => null, setAttribute() {} },
  title: "",
  querySelectorAll: () => noopList,
  getElementById: () => null,
  addEventListener() {}
};

const sandbox = {
  window: {},
  document: documentStub,
  localStorage: storage,
  sessionStorage: storage,
  navigator: { onLine: true },
  console,
  NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2 },
  CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
  setTimeout, clearTimeout
};
sandbox.window = sandbox;
sandbox.window.addEventListener = () => {};
sandbox.window.dispatchEvent = () => {};

const context = vm.createContext(sandbox);
vm.runInContext(read("web/js/i18n.js"), context, { filename: "i18n.js" });

let sitePacks = null;
const originalRegister = context.I18N.register;
context.I18N.register = (packs) => {
  sitePacks = packs;
  originalRegister(packs);
};
vm.runInContext(read("site/js/site-i18n.js"), context, { filename: "site-i18n.js" });

if (!sitePacks) {
  fail("site-i18n.js no registró ningún paquete");
} else {
  const keySets = Object.fromEntries(
    ["es", "en", "zh"].map((lang) => [lang, Object.keys(sitePacks[lang] || {}).sort()])
  );
  const reference = keySets.es.join("|");
  for (const lang of ["en", "zh"]) {
    if (keySets[lang].join("|") !== reference) {
      const missing = keySets.es.filter((k) => !keySets[lang].includes(k));
      const extra = keySets[lang].filter((k) => !keySets.es.includes(k));
      fail(`site-i18n ${lang}: faltan [${missing.join(", ")}] sobran [${extra.join(", ")}]`);
    }
  }
  ok(`site-i18n: ${keySets.es.length} claves en es/en/zh`);
}

/* ------------------------------------------------ 2. claves usadas en HTML */

const HTML_PAGES = [
  "index.html",
  "login.html",
  "hub.html",
  "wiki/index.html",
  "eval/index.html",
  "web/index.html",
  "web/eprix/eprix.html",
  "SimuCANBus/dist/index.html",
  "escaner/dist/index.html"
];

const usedKeys = new Map();
const attrRegex = /\b(data-i18n|data-i18n-html|data-i18n-title|data-doc-title)="([^"]+)"/g;

for (const page of HTML_PAGES) {
  const html = read(page);
  let match;
  while ((match = attrRegex.exec(html)) !== null) {
    const key = match[2].trim();
    if (!usedKeys.has(key)) usedKeys.set(key, new Set());
    usedKeys.get(key).add(page);
  }
  attrRegex.lastIndex = 0;
}

const I18N = context.I18N;
for (const lang of ["es", "en", "zh"]) {
  I18N.setLang(lang);
  for (const [key, pages] of usedKeys) {
    const value = I18N.t(key);
    if (value === key) {
      fail(`clave i18n sin traducir en ${lang}: "${key}" (${[...pages].join(", ")})`);
    }
  }
}
I18N.setLang("es");
ok(`HTML: ${usedKeys.size} claves i18n distintas en ${HTML_PAGES.length} páginas`);

/* ------------------------------------------- 2b. claves usadas desde eval.js */

const evalEngine = read("eval/eval.js");
const engineKeys = new Set(
  [...evalEngine.matchAll(/\bt\("([a-z0-9_]+)"/g)].map((match) => match[1])
);
for (const lang of ["es", "en", "zh"]) {
  I18N.setLang(lang);
  for (const key of engineKeys) {
    if (I18N.t(key) === key) fail(`eval.js: clave sin traducir en ${lang}: "${key}"`);
  }
}
I18N.setLang("es");
ok(`eval.js: ${engineKeys.size} claves i18n presentes en es/en/zh`);

/* ------------------------------------------- 2c. banco de evaluación */

for (const file of ["eval/data/bank.js", "eval/data/dynamic.js", "eval/BANCO_CONCEPTOS.md", "eval/BANCO_PREGUNTAS.md"]) {
  if (!fs.existsSync(path.join(root, file))) fail(`falta ${file}`);
}

/* ----------------------------------------------- 3. referencias locales */

const REFERENCE_ATTR = /(?:src|href)="([^"]+)"/g;
const SKIP = /^(?:https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i;

for (const page of HTML_PAGES) {
  const html = read(page);
  const baseDir = path.dirname(path.join(root, page));
  let match;
  while ((match = REFERENCE_ATTR.exec(html)) !== null) {
    const ref = match[1].trim();
    if (!ref || SKIP.test(ref) || ref.includes("{")) continue;
    const clean = ref.split("#")[0].split("?")[0];
    if (!clean) continue;
    const resolved = path.resolve(baseDir, decodeURIComponent(clean));
    if (!fs.existsSync(resolved)) {
      fail(`${page}: referencia rota "${ref}"`);
    }
  }
  REFERENCE_ATTR.lastIndex = 0;
}
ok("Referencias locales verificadas");

/* --------------------------------------------------------- 4. gating */

const GATED = [
  ["web/index.html", "DidakSession.requireSession"],
  ["web/eprix/eprix.html", "DidakSession.requireSession"],
  ["eval/index.html", "DidakSession.requireSession"],
  ["SimuCANBus/dist/index.html", "DidakSession.requireSession"]
];

for (const [page, needle] of GATED) {
  const html = read(page);
  if (!html.includes(needle)) fail(`${page}: no llama a requireSession`);
  if (!html.includes("site/js/session.js")) fail(`${page}: no carga session.js`);
  const siteRoot = html.match(/data-site-root="([^"]*)"/);
  if (!siteRoot) fail(`${page}: falta data-site-root`);
}
ok("Rutas de demo protegidas por sesión");

for (const page of ["index.html", "login.html", "wiki/index.html"]) {
  const html = read(page);
  if (html.includes("requireSession")) fail(`${page}: página pública no debe exigir sesión`);
}
ok("Landing, login y wiki son públicas");

/* ------------------------------------------------------- 5. wiki */

const EXPECTED = {
  f01: ["land_m01_title", 5, 4],
  f02: ["land_m02_title", 5, 4],
  f03: ["land_m03_title", 5, 4],
  f04: ["land_m04_title", 5, 4],
  f05: ["land_m05_title", 5, 4],
  f06: ["land_m06_title", 5, 4],
  f07: ["land_m07_title", 5, 4],
  f08: ["land_m08_title", 5, 4],
  f09: ["land_m09_title", 5, 4],
  f10: ["land_m10_title", 5, 4],
  f11: ["wiki_a11_title", 1, 0],
  f12: ["wiki_a12_title", 1, 4],
  f13: ["land_m13_title", 5, 4],
  f14: ["land_m14_title", 5, 4],
  f15: ["land_m15_title", 5, 4],
  f16: ["land_m16_title", 5, 4],
  f17: ["land_m17_title", 5, 4],
  f18: ["land_m18_title", 5, 4],
  f19: ["land_m19_title", 5, 4],
  f20: ["land_m20_title", 5, 4],
  f21: ["land_m21_title", 5, 4],
  f22: ["land_m22_title", 5, 4],
  f23: ["land_m23_title", 5, 4],
  f24: ["land_m24_title", 5, 2],
  f25: ["land_m25_title", 5, 4],
  f26: ["land_m26_title", 5, 4],
  f27: ["land_m27_title", 5, 0],
  f28: ["land_m28_title", 5, 0],
  f29: ["land_m29_title", 5, 0]
};

const articlesDir = path.join(root, "wiki", "articles");
const articleFiles = fs.readdirSync(articlesDir).filter((name) => name.endsWith(".md")).sort();
if (articleFiles.length !== 29) fail(`wiki: se esperaban 29 artículos, hay ${articleFiles.length}`);

for (const file of articleFiles) {
  const text = fs.readFileSync(path.join(articlesDir, file), "utf8");
  const id = "f" + file.slice(0, 2);
  const meta = EXPECTED[id];
  if (!meta) { fail(`wiki: artículo inesperado ${file}`); continue; }
  if (!text.startsWith("# ")) fail(`${file}: falta H1`);
  const headings = (text.match(/^## /gm) || []).length;
  if (headings < meta[1]) fail(`${file}: se esperaban ≥${meta[1]} secciones ## y hay ${headings}`);
  const citations = text.match(/\[F\d+·[snp]\d+\]/g) || [];
  if (citations.length < meta[2]) fail(`${file}: solo ${citations.length} citas (mínimo ${meta[2]})`);
  for (const m of text.matchAll(/^!\[[^\]]*\]\(([^)\s]+)/gm)) {
    const imgPath = path.resolve(root, "wiki", m[1]);
    if (!fs.existsSync(imgPath)) fail(`${file}: imagen inexistente "${m[1]}"`);
  }
  for (const m of text.matchAll(/^:::anim\s+([a-z0-9-]+)/gm)) {
    const animPath = path.join(root, "wiki", "animaciones", "defs", `anim-${m[1]}.js`);
    if (!fs.existsSync(animPath)) fail(`${file}: animación inexistente "${m[1]}"`);
    if (!read("wiki/index.html").includes(`animaciones/defs/anim-${m[1]}.js`)) {
      fail(`${file}: animación "${m[1]}" no cargada en wiki/index.html`);
    }
  }
}

const wikiData = read("wiki/wiki-data.js");
for (const id of Object.keys(EXPECTED)) {
  if (!wikiData.includes(`${id}:`)) fail(`wiki-data.js: falta ${id}`);
}
ok("Wiki: 29 artículos, imágenes y animaciones verificadas");

/* --------------------------------------------------------- resultado */

for (const note of notes) console.log(`  ok  ${note}`);
if (problems.length) {
  console.error(`\n${problems.length} problema(s):`);
  for (const problem of problems) console.error(`  ✗  ${problem}`);
  process.exit(1);
}
console.log("\nVerificación estática: sin problemas.");
