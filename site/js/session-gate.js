/**
 * Didaktikos · Puerta de sesión externa (compatible con CSP estricta script-src 'self')
 * Lee `data-login-path` del elemento <script> actual (o usa `data-site-root` + "login.html")
 * e invoca DidakSession.requireSession() antes de renderizar la demo.
 */
(function () {
  "use strict";

  var scriptEl = document.currentScript;
  var root = document.documentElement.getAttribute("data-site-root") || "";
  var loginPath = (scriptEl && scriptEl.getAttribute("data-login-path")) || (root + "login.html");

  if (!window.DidakSession || typeof window.DidakSession.requireSession !== "function") {
    document.documentElement.style.visibility = "hidden";
    window.location.replace(loginPath);
    return;
  }

  window.DidakSession.requireSession({ loginPath: loginPath });
})();
