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
        '  <!-- Puerta de acceso Didaktikos: sin sesión activa redirige a ../../login.html -->',
        '  <script src="../../site/js/api.js"></script>',
        '  <script src="../../site/js/session.js"></script>',
        '  <script>',
        '    (function () {',
        '      if (!window.DidakSession) {',
        '        document.documentElement.style.visibility = "hidden";',
        '        window.location.replace("../../login.html");',
        '        return;',
        '      }',
        '      DidakSession.requireSession({ loginPath: "../../login.html" });',
        '    })();',
        '  </script>',
      ].join('\n');

      let out = html.replace(
        '<html lang="es">',
        '<html lang="es" data-site-root="../../">'
      );
      out = out.replace('</head>', `${gateSnippet}\n</head>`);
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
