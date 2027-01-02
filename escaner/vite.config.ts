import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Inyecta la puerta de sesión externa Didaktikos (CSP-safe) y convierte
 * el script a IIFE clásico diferido para compatibilidad con file:// y https://.
 */
function didaktikosScannerGatePlugin(): Plugin {
  return {
    name: "didaktikos-scanner-gate",
    apply: "build",
    transformIndexHtml(html) {
      const gateSnippet = [
        '  <link rel="icon" type="image/svg+xml" href="../../web/vendor/didaktikos/assets/svg/logos/isotipo-cohete-d.svg" />',
        '  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-tokens.css" />',
        '  <link rel="stylesheet" href="../../site/css/tour.css" />',
        '  <script src="../../site/js/api.js"></script>',
        '  <script src="../../site/js/session.js"></script>',
        '  <script src="../../site/js/session-gate.js" data-login-path="../../login.html"></script>',
        '  <script src="../../web/js/sim-tracker.js" defer></script>',
        '  <script src="../../site/js/tour-i18n.js" defer></script>',
        '  <script src="../../site/js/tour-engine.js" defer></script>',
        '  <script src="../../site/js/tour-defs.js" defer></script>',
        '  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-csp-overrides.css">',
        '  <link rel="stylesheet" href="../../site/css/m3-chips.css">',
        '  <link rel="stylesheet" href="../../site/css/feedback-widget.css">',
      ].join("\n");

      let out = html.replace(
        '<html lang="es">',
        '<html lang="es" data-theme="sky" data-mode="dark" data-site-root="../../">'
      );
      out = out.replace("</head>", `${gateSnippet}\n</head>`);
      out = out.replace("</body>", '  <script src="../../site/js/feedback-widget.js"></script>\n</body>');
      out = out.replace(
        /<script type="module" crossorigin src="([^"]+)"><\/script>/g,
        '<script defer src="$1"></script>'
      );
      out = out.replace(
        /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
        '<link rel="stylesheet" href="$1">'
      );
      return out;
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), didaktikosScannerGatePlugin()],
  build: {
    rollupOptions: {
      output: {
        format: "iife",
        entryFileNames: "assets/escaner.bundle.js",
        assetFileNames: "assets/escaner.[ext]",
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    port: 5176,
    strictPort: false,
  },
});
