// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * hexapodo/tools/build-bundle.mjs
 * Empaqueta el Simulador CNN — Andares del Hexápodo en dist/index.html +
 * dist/assets/hexapodo.bundle.js + dist/assets/hexapodo.css compatible con
 * CSP estricta (script-src 'self'; style-src 'self'; font-src 'self') y file://.
 *
 * Uso: node hexapodo/tools/build-bundle.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HEX_DIR = path.resolve(__dirname, "..");
const SRC_DIR = path.join(HEX_DIR, "src");
const DIST_DIR = path.join(HEX_DIR, "dist");
const ASSETS_DIR = path.join(DIST_DIR, "assets");

fs.mkdirSync(ASSETS_DIR, { recursive: true });

const MODULE_ORDER = [
  "utils/math.js",
  "utils/io.js",
  "services/cnnEngine.js",
  "services/gaitPatterns.js",
  "services/geneticOptimizer.js",
  "services/gradientOptimizer.js",
  "store.js",
  "i18n.js",
  "canvas/patternEditor.js",
  "components/sliders.js",
  "components/controls.js",
  "components/toolbar.js",
  "components/matrixEditor.js",
  "components/optimizationPanel.js",
  "main.js"
];

function stripModuleSyntax(source) {
  let out = source.replace(/^import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*$/gm, "");
  out = out.replace(/^import\s+['"][^'"]+['"];?\s*$/gm, "");
  out = out.replace(/^export\s+async\s+function\b/gm, "async function");
  out = out.replace(/^export\s+(?=(const|let|var|function|class)\b)/gm, "");
  return out.trim();
}

const chunks = MODULE_ORDER.map((relPath) => {
  const raw = fs.readFileSync(path.join(SRC_DIR, relPath), "utf8");
  return `// === ${relPath} ===\n${stripModuleSyntax(raw)}`;
});

const bundleJs = `/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * hexapodo/dist/assets/hexapodo.bundle.js
 * Bundle IIFE autogenerado por hexapodo/tools/build-bundle.mjs (CSP-safe + file://).
 */
(function (global) {
  "use strict";

${chunks.join("\n\n")}

  global.initHexapodApp = initHexapodApp;
})(typeof window !== "undefined" ? window : globalThis);
`;

fs.writeFileSync(path.join(ASSETS_DIR, "hexapodo.bundle.js"), bundleJs, "utf8");
fs.copyFileSync(path.join(SRC_DIR, "styles.css"), path.join(ASSETS_DIR, "hexapodo.css"));

const viewHtml = fs
  .readFileSync(path.join(SRC_DIR, "views", "SimulatorView.html"), "utf8")
  .replace(/<!--[\s\S]*?-->/g, "")
  .trim();

const distHtml = `<!DOCTYPE html>
<html lang="es" data-theme="coral" data-mode="dark" data-doc-title="hex_doc_title" data-site-root="../../">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <title>Didaktikos · Simulador CNN — Andares del Hexápodo Tolerante a Fallas</title>
  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-fonts.css">
  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-tokens.css">
  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-components.css">
  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-csp-overrides.css">
  <link rel="stylesheet" href="../../site/css/site.css">
  <link rel="stylesheet" href="../../site/css/tour.css">
  <link rel="stylesheet" href="./assets/hexapodo.css">
  <link rel="icon" type="image/svg+xml" href="../../web/vendor/didaktikos/assets/svg/logos/isotipo-cohete-d.svg">
  <script src="../../site/js/api.js"></script>
  <script src="../../site/js/session.js"></script>
  <script src="../../site/js/session-gate.js" data-login-path="../../login.html"></script>
</head>
<body class="site hex-page">
  <a class="skip-link" href="#main" data-i18n="skip_content">Saltar al contenido</a>

  <header class="site-topbar">
    <div class="site-topbar-inner">
      <a class="site-brand" href="../../index.html" aria-label="Didaktikos">
        <img src="../../web/vendor/didaktikos/assets/svg/logos/logo-didaktikos-coral.svg" alt="Didaktikos Super Creativos">
        <span class="site-brand-text">
          <span class="site-brand-title">DIDAKTIKOS</span>
          <span class="site-brand-sub" data-i18n="area_robotica_short">Robótica Móvil</span>
        </span>
      </a>

      <nav class="site-nav" aria-label="Navegación del simulador">
        <a href="../../robotica-movil.html" data-i18n="hex_back_area">⬅ Robótica Móvil</a>
        <a href="../../hub.html" data-i18n="hex_back_hub">Hub de demos</a>
        <button type="button" class="ddk-tour-launch-btn ddk-tour-launch-btn--accent" data-tour-launch="hexapodo_cnn" data-i18n-title="tour_launch_title" title="Abrir guía interactiva">🎓 <span data-i18n="tour_launch_label">Tour</span></button>
      </nav>

      <div class="site-theme" role="group" aria-label="Tema Didaktikos">
        <div class="ddk-theme-dots">
          <button type="button" class="ddk-dot-btn ddk-dot-btn--sky" data-ddk-theme="sky" title="Novato (Sky)" data-i18n-title="theme_novato" aria-pressed="false"></button>
          <button type="button" class="ddk-dot-btn ddk-dot-btn--golden" data-ddk-theme="golden" title="Principiante (Golden)" data-i18n-title="theme_principiante" aria-pressed="false"></button>
          <button type="button" class="ddk-dot-btn ddk-dot-btn--coral" data-ddk-theme="coral" title="Intermedio (Coral)" data-i18n-title="theme_intermedio" aria-pressed="true"></button>
          <button type="button" class="ddk-dot-btn ddk-dot-btn--aquamarine" data-ddk-theme="aquamarine" title="Avanzado (Aquamarine)" data-i18n-title="theme_avanzado" aria-pressed="false"></button>
          <button type="button" class="ddk-dot-btn ddk-dot-btn--purple" data-ddk-theme="purple" title="Experto (Purple)" data-i18n-title="theme_experto" aria-pressed="false"></button>
        </div>
        <button type="button" class="ddk-mode-btn" id="ddk_mode_toggle" aria-pressed="true" data-i18n="mode_dark">🌙 Oscuro</button>
      </div>

      <div class="site-lang" role="group" aria-label="Language selector">
        <button type="button" class="lang-btn active" data-lang="es" title="Español" aria-pressed="true">ES</button>
        <button type="button" class="lang-btn" data-lang="en" title="English" aria-pressed="false">EN</button>
        <button type="button" class="lang-btn" data-lang="zh" title="中文 (普通话)" aria-pressed="false">中文</button>
      </div>

      <div class="session-chip">
        <span class="session-initials" data-session-initials aria-hidden="true"></span>
        <span class="session-name" data-session-user></span>
        <button type="button" class="session-logout" data-session-logout="../../login.html" data-i18n="nav_logout">Cerrar sesión</button>
      </div>
    </div>
  </header>

  <main id="app">
${viewHtml}
  </main>

  <footer class="hex-footer">
    <span>© <span id="site_year">2026</span> Didaktikos® · <span data-i18n="area_robotica_short">Robótica Móvil</span></span>
    <span data-i18n="hex_footer_license">Autor: Tomás Emmanuel Higareda Pliego · Simulador CNN bajo Licencia DRL-1.0</span>
  </footer>

  <script src="../../web/js/i18n.js"></script>
  <script src="../../site/js/site-i18n.js"></script>
  <script src="../../site/js/tour-i18n.js"></script>
  <script src="../../site/js/tour-engine.js"></script>
  <script src="../../site/js/tour-defs.js"></script>
  <script src="../../web/js/theme.js"></script>
  <script src="../../web/js/sim-tracker.js"></script>
  <script src="../../site/js/site.js"></script>
  <script src="./assets/hexapodo.bundle.js"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(DIST_DIR, "index.html"), distHtml, "utf8");
console.log(`✓ Hexápodo bundle generado: ${(bundleJs.length / 1024).toFixed(1)} KB + dist/index.html`);
