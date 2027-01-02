import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * In production builds (`dist/index.html`), adds the Didaktikos session gate
 * (`data-site-root="../../"` + `DidakSession.requireSession`) and converts
 * the module script to a classic deferred script so `SimuCANBus/dist/index.html`
 * works both over HTTP/Web Serial API and offline via `file://` (`iniciar_simulador.bat`).
 */
function didaktikosHubGatePlugin(): Plugin {
  return {
    name: 'didaktikos-hub-gate',
    apply: 'build',
    transformIndexHtml(html) {
      const gateSnippet = [
        '  <link rel="icon" type="image/svg+xml" href="../../web/vendor/didaktikos/assets/svg/logos/isotipo-cohete-d.svg" />',
        '  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-tokens.css" />',
        '  <link rel="stylesheet" href="../../site/css/tour.css" />',
        '  <!-- Puerta de acceso Didaktikos: sin sesión activa redirige a ../../login.html -->',
        '  <script src="../../site/js/api.js"></script>',
        '  <script src="../../site/js/session.js"></script>',
        '  <!-- Puerta de acceso CSP-safe: invoca DidakSession.requireSession -->',
        '  <script src="../../site/js/session-gate.js" data-login-path="../../login.html"></script>',
        '  <script src="../../site/js/tour-i18n.js" defer></script>',
        '  <script src="../../site/js/tour-engine.js" defer></script>',
        '  <script src="../../site/js/tour-defs.js" defer></script>',
        '  <link rel="stylesheet" href="../../web/vendor/didaktikos/css/didaktikos-csp-overrides.css">',
        '  <link rel="stylesheet" href="../../site/css/m3-chips.css">',
        '  <link rel="stylesheet" href="../../site/css/feedback-widget.css">',
      ].join('\n');

      let out = html.replace(
        '<html lang="es">',
        '<html lang="es" data-site-root="../../">'
      );
      out = out.replace('</head>', `${gateSnippet}\n</head>`);
      out = out.replace('</body>', '  <script src="../../site/js/feedback-widget.js"></script>\n</body>');
      // Convert ESM script tag to classic deferred script for file:// compatibility
      out = out.replace(
        /<script type="module" crossorigin src="([^"]+)"><\/script>/g,
        '<script defer src="$1"></script>'
      );
      out = out.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/g, '<link rel="stylesheet" href="$1">');
      return out;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), didaktikosHubGatePlugin()],
  build: {
    rollupOptions: {
      output: {
        format: 'iife',
        entryFileNames: 'assets/simucanbus.bundle.js',
        assetFileNames: 'assets/simucanbus.[ext]',
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    port: 5175,
    strictPort: false,
  },
});
