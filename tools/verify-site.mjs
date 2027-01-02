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

let tourPacks = null;
const prevRegister = context.I18N.register;
context.I18N.register = (packs) => {
  tourPacks = packs;
  originalRegister(packs);
};
vm.runInContext(read("site/js/tour-i18n.js"), context, { filename: "tour-i18n.js" });
context.I18N.register = prevRegister;

let hexPacks = null;
const prevRegHex = context.I18N.register;
context.I18N.register = (packs) => {
  hexPacks = packs;
  originalRegister(packs);
};
const hexI18nSrc = read("hexapodo/src/i18n.js")
  .replace(/^export\s+/gm, "");
vm.runInContext(`${hexI18nSrc}\nregisterHexI18n();`, context, { filename: "hexapodo-i18n.js" });
context.I18N.register = prevRegHex;

if (!hexPacks) {
  fail("hexapodo/src/i18n.js no registró ningún paquete");
} else {
  const hSets = Object.fromEntries(["es", "en", "zh"].map((l) => [l, Object.keys(hexPacks[l] || {}).sort()]));
  const hRef = hSets.es.join("|");
  for (const lang of ["en", "zh"]) {
    if (hSets[lang].join("|") !== hRef) {
      fail(`hexapodo-i18n ${lang}: paridad es/en/zh rota`);
    }
  }
  ok(`hexapodo-i18n: ${hSets.es.length} claves en es/en/zh`);
}

if (!tourPacks) {
  fail("site/js/tour-i18n.js no registró ningún paquete");
} else {
  const tourKeySets = Object.fromEntries(
    ["es", "en", "zh"].map((lang) => [lang, Object.keys(tourPacks[lang] || {}).sort()])
  );
  const tourRef = tourKeySets.es.join("|");
  for (const lang of ["en", "zh"]) {
    if (tourKeySets[lang].join("|") !== tourRef) {
      const missing = tourKeySets.es.filter((k) => !tourKeySets[lang].includes(k));
      const extra = tourKeySets[lang].filter((k) => !tourKeySets.es.includes(k));
      fail(`tour-i18n ${lang}: faltan [${missing.join(", ")}] sobran [${extra.join(", ")}]`);
    }
  }
  for (const lang of ["es", "en", "zh"]) {
    for (const [k, v] of Object.entries(tourPacks[lang] || {})) {
      if (typeof v !== "string" || !v.trim()) {
        fail(`tour-i18n ${lang}: valor vacío en "${k}"`);
      }
    }
  }
  const defsSrc = read("site/js/tour-defs.js");
  const referencedTourKeys = new Set([
    ...[...defsSrc.matchAll(/\b(?:titleKey|bodyKey|tipKey|groupKey|blockedKey)\s*:\s*"([^"]+)"/g)].map((m) => m[1]),
    ...[...defsSrc.matchAll(/makeWiringSteps\("([^"]+)"\)/g)].map((m) => m[1]),
  ]);
  for (const lang of ["es", "en", "zh"]) {
    for (const rk of referencedTourKeys) {
      if (!tourPacks[lang] || !tourPacks[lang][rk]) {
        fail(`tour-defs.js: clave "${rk}" ausente en tour-i18n.${lang}`);
      }
    }
  }
  ok(`tour-i18n: ${tourKeySets.es.length} claves en es/en/zh (${referencedTourKeys.size} refs de tour-defs.js verificadas)`);
}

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
  "electromovilidad.html",
  "robotica-movil.html",
  "iot.html",
  "diseno-3d.html",
  "emprendimiento.html",
  "login.html",
  "hub.html",
  "unirse.html",
  "wiki/index.html",
  "eval/index.html",
  "web/index.html",
  "web/eprix/eprix.html",
  "profesor/index.html",
  "profesor/registro.html",
  "site/diag/index.html",
  "site/diag/falla.html",
  "site/diag/editor.html",
  "site/diag/arbol.html",
  "SimuCANBus/dist/index.html",
  "SimuCANConnect/index.html",
  "escaner/dist/index.html",
  "hexapodo/dist/index.html",
  "IoT/lab.html",
  "visitas.html"
];

const usedKeys = new Map();
const attrRegex = /\b(data-i18n|data-i18n-html|data-i18n-title|data-i18n-placeholder|data-i18n-aria-label|data-doc-title)="([^"]+)"/g;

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
  const baseDir = page.startsWith("site/diag/")
    ? path.join(root, "diag")
    : path.dirname(path.join(root, page));
  let match;
  while ((match = REFERENCE_ATTR.exec(html)) !== null) {
    const ref = match[1].trim();
    if (!ref || SKIP.test(ref) || ref.includes("{")) continue;
    const clean = ref.split("#")[0].split("?")[0];
    if (!clean) continue;
    let resolved = path.resolve(baseDir, decodeURIComponent(clean));
    if (page.startsWith("site/diag/") && !fs.existsSync(resolved)) {
      resolved = path.resolve(path.dirname(path.join(root, page)), decodeURIComponent(clean));
    }
    if (!fs.existsSync(resolved) && resolved.startsWith(path.join(root, "diag") + path.sep)) {
      resolved = resolved.replace(path.join(root, "diag") + path.sep, path.join(root, "site", "diag") + path.sep);
    }
    if (!fs.existsSync(resolved)) {
      fail(`${page}: referencia rota "${ref}"`);
    }
  }
  REFERENCE_ATTR.lastIndex = 0;
}
ok("Referencias locales verificadas");

/* --------------------------------------------------------- 4. gating */

const GATED = [
  ["web/index.html", "session"],
  ["web/eprix/eprix.html", "session"],
  ["eval/index.html", "session"],
  ["profesor/index.html", "session-gate.js"],
  ["site/diag/index.html", "session-gate.js"],
  ["SimuCANConnect/index.html", "session-gate.js"],
  ["SimuCANBus/dist/index.html", "session"],
  ["escaner/dist/index.html", "session-gate.js"],
  ["hexapodo/dist/index.html", "session-gate.js"],
  ["IoT/lab.html", "session-gate.js"]
];

for (const [page, needle] of GATED) {
  const html = read(page);
  if (!html.includes(needle)) fail(`${page}: falta puerta de sesión (${needle})`);
  if (!html.includes("site/js/session.js")) fail(`${page}: no carga session.js`);
  const siteRoot = html.match(/data-site-root="([^"]*)"/);
  if (!siteRoot) fail(`${page}: falta data-site-root`);
}
ok("Rutas de demo protegidas por sesión");

/* ------------------------------------------- 4b. paridad TS (escaner / CANBus) */

function checkTsI18nParity(relPath, label) {
  const src = read(relPath);
  const extractKeys = (lang) => {
    const m = src.match(new RegExp(`\\b${lang}:\\s*\\{([\\s\\S]*?)\\n\\s{2}\\}(?:,|\\s*\\n\\s*\\})`));
    if (!m) return [];
    const keys = [];
    const re = /^\s*([A-Za-z0-9_]+)\s*:/gm;
    let km;
    while ((km = re.exec(m[1])) !== null) keys.push(km[1]);
    return keys.sort();
  };
  const kEs = extractKeys("es");
  const kEn = extractKeys("en");
  const kZh = extractKeys("zh");
  if (!kEs.length) { fail(`${label}: no se encontraron claves es`); return; }
  const diff = (a, b) => a.filter((k) => !b.includes(k));
  const missEn = diff(kEs, kEn);
  const missZh = diff(kEs, kZh);
  if (missEn.length || missZh.length) {
    fail(`${label}: paridad es/en/zh rota (en faltan: [${missEn}], zh faltan: [${missZh}])`);
  } else {
    ok(`${label}: ${kEs.length} claves en es/en/zh`);
  }
}

checkTsI18nParity("escaner/src/i18n.ts", "escaner/i18n.ts");
checkTsI18nParity("SimuCANBus/src/i18n/translations.ts", "SimuCANBus/translations.ts");

for (const page of ["index.html", "electromovilidad.html", "robotica-movil.html", "iot.html", "diseno-3d.html", "emprendimiento.html", "login.html", "wiki/index.html"]) {
  const html = read(page);
  if (html.includes("requireSession") || html.includes("session-gate.js")) fail(`${page}: página pública no debe exigir sesión`);
}
ok("Portal, páginas de área, login y wiki son públicas");

/* ------------------------------------------- 4c. guardas CSP (FS-028..FS-030) */

for (const page of HTML_PAGES) {
  const html = read(page);
  if (/fonts\.g(?:oogleapis|static)\.com/i.test(html)) {
    fail(`${page}: dependencia externa Google Fonts prohibida por CSP (FS-028)`);
  }
  if (/\sstyle="[^"]*"/i.test(html)) {
    fail(`${page}: atributo inline style="..." prohibido por CSP (FS-029)`);
  }
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) {
    fail(`${page}: <script> inline prohibido por CSP`);
  }
  if (/<style\b/i.test(html)) {
    fail(`${page}: <style> inline prohibido por CSP`);
  }
  if (/\bon(?:click|change|input|submit|error|load)=/i.test(html)) {
    fail(`${page}: handler inline on*= prohibido por CSP`);
  }
}

for (const cssRel of [
  "site/css/site.css",
  "site/css/home.css",
  "web/vendor/didaktikos/css/didaktikos-fonts.css",
  "web/vendor/didaktikos/css/didaktikos-components.css",
  "hexapodo/dist/assets/hexapodo.css"
]) {
  const cssAbs = path.join(root, cssRel);
  const cssDir = path.dirname(cssAbs);
  const cssTxt = fs.readFileSync(cssAbs, "utf8");
  for (const m of cssTxt.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    const u = m[1].trim();
    if (!u || /^(?:data:|https?:|#)/i.test(u)) continue;
    const cleanU = u.split("?")[0].split("#")[0];
    const resolvedU = path.resolve(cssDir, cleanU);
    if (!fs.existsSync(resolvedU)) {
      fail(`${cssRel}: url("${u}") no resuelve a un archivo real (FS-030)`);
    }
  }
}
ok("Guardas CSP verificadas (0 Google Fonts, 0 style=, 0 scripts inline, 100 % url() CSS válidas)");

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
  f29: ["land_m29_title", 5, 0],
  f30: ["rob_m01_title", 5, 4],
  f31: ["rob_m02_title", 5, 4],
  f32: ["rob_m03_title", 5, 4],
  f33: ["rob_m04_title", 5, 4],
  f34: ["rob_m05_title", 5, 4],
  f35: ["rob_m06_title", 5, 4],
  f36: ["rob_m07_title", 5, 4],
  f37: ["rob_m08_title", 5, 4],
  f38: ["rob_m09_title", 5, 4],
  f39: ["rob_m10_title", 5, 4],
  f40: ["rob_m11_title", 5, 4],
  f41: ["rob_m12_title", 5, 4],
  f42: ["iot_m01_title", 5, 4],
  f43: ["iot_m02_title", 4, 4],
  f44: ["iot_m03_title", 4, 4],
  f45: ["iot_m04_title", 4, 4],
  f46: ["iot_m05_title", 4, 4],
  f47: ["iot_m06_title", 4, 4],
  f48: ["iot_m07_title", 4, 4],
  f49: ["iot_m08_title", 4, 4],
  f50: ["iot_m09_title", 4, 4],
  f51: ["iot_m10_title", 4, 4]
};

const articlesDir = path.join(root, "wiki", "articles");
const articleFiles = fs.readdirSync(articlesDir).filter((name) => name.endsWith(".md")).sort();
if (articleFiles.length !== 51) fail(`wiki: se esperaban 51 artículos, hay ${articleFiles.length}`);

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
ok("Wiki: 51 artículos, imágenes y animaciones verificadas");

/* ------------------------------------------ 5b. landing por rutas v2 */

const landing = read("index.html");

const LANDING_SECTIONS = [
  ["aprender-diseno-3d", "home_learn_d3d_title"],
  ["aprender-iot", "home_learn_iot_title"],
  ["aprender-robotica-movil", "home_learn_rob_title"],
  ["aprender-electromovilidad", "home_learn_ev_title"],
  ["emprender", "home_learn_emp_title"]
];
for (const [anchor, titleKey] of LANDING_SECTIONS) {
  if (!landing.includes(`id="${anchor}"`)) fail(`index.html: falta la sección #${anchor}`);
  if (!landing.includes(`href="#${anchor}"`)) fail(`index.html: falta el chip que apunta a #${anchor}`);
  if (!landing.includes(`data-i18n="${titleKey}"`)) fail(`index.html: falta el título ${titleKey}`);
}
if (landing.includes('class="areas-grid"')) {
  fail("index.html: la rejilla v1 de tarjetas debe estar reemplazada por las secciones «Aprender…»");
}
if (landing.includes("spotlight-band")) {
  fail("index.html: el spotlight v1 debe estar absorbido en la sección de Robótica Móvil");
}

const ids = [...landing.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const repeatedIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (repeatedIds.length) fail(`index.html: id duplicados: ${repeatedIds.join(", ")}`);

const landingStat = (name) => {
  const m = landing.match(new RegExp(`data-stat="${name}"[^>]*>\\s*([0-9]+)\\s*<`));
  return m ? Number(m[1]) : NaN;
};
const hubHtml = read("hub.html");
const simHrefs = [...hubHtml.matchAll(/class="card-btn" href="([^"]+)"/g)].map((m) => m[1]);
const simCount = simHrefs.filter(
  (href) => !/(^|\/)(eval|profesor|wiki)\//.test(href) && !href.includes("view=notes")
).length;
const wikiCount = fs.readdirSync(path.join(root, "wiki", "articles")).filter((f) => f.endsWith(".md")).length;
const bank = JSON.parse(read("Conocimiento acumulado/banco_preguntas.json"));
const areaCount = LANDING_SECTIONS.filter(([anchor]) => landing.includes(`id="${anchor}"`)).length;
const expectedStats = {
  areas: areaCount,
  sims: simCount,
  wiki: wikiCount,
  items: Number(bank.total_reactivos),
  langs: 3
};
for (const [name, expected] of Object.entries(expectedStats)) {
  const actual = landingStat(name);
  if (!Number.isFinite(actual)) fail(`index.html: falta data-stat="${name}"`);
  else if (actual !== expected) fail(`index.html: HUD ${name}=${actual}, se esperaba ${expected}`);
}
ok(`Landing v2: 5 rutas · ${expectedStats.sims} simuladores · ${expectedStats.wiki} artículos · ${expectedStats.items} reactivos; HUD coherente`);

/* ------------------------------------------- 8. retorno universal portal/hub */

const NAV_RETURN_TARGETS = [
  ["web/index.html", "../index.html", "../hub.html"],
  ["web/eprix/eprix.js", "index.html", "hub.html"],
  ["SimuCANConnect/index.html", "../index.html", "../hub.html"],
  ["SimuCANBus/src/App.tsx", "../../index.html", "../../hub.html"],
  ["escaner/src/App.tsx", "../../index.html", "../../hub.html"],
  ["hexapodo/dist/index.html", "../../index.html", "../../hub.html"],
  ["IoT/lab.html", "../index.html", "../hub.html"],
  ["eval/index.html", "../index.html", "../hub.html"],
  ["profesor/index.html", "../index.html", "../hub.html"],
  ["site/diag/index.html", "../index.html", "../hub.html"],
  ["wiki/index.html", "../index.html", "../hub.html"],
  ["visitas.html", "index.html", "hub.html"]
];
for (const [file, idxRef, hubRef] of NAV_RETURN_TARGETS) {
  const txt = read(file);
  if (!txt.includes(idxRef)) fail(`${file}: falta enlace de retorno a ${idxRef}`);
  if (!txt.includes(hubRef)) fail(`${file}: falta enlace de retorno a ${hubRef}`);
}
ok(`Navegación de retorno verificada (${NAV_RETURN_TARGETS.length} módulos hacia Portal y Hub)`);

/* --------------------------------------------------------- resultado */

for (const note of notes) console.log(`  ok  ${note}`);
if (problems.length) {
  console.error(`\n${problems.length} problema(s):`);
  for (const problem of problems) console.error(`  ✗  ${problem}`);
  process.exit(1);
}
console.log("\nVerificación estática: sin problemas.");
