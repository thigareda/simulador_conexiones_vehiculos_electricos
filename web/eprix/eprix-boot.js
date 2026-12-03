/**
 * Didaktikos · Arranque externo de E-Prix (compatible con CSP estricta script-src 'self')
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var urlParams = new URLSearchParams(window.location.search);
    var seedParam = urlParams.get("seed");
    var parsedSeed = seedParam ? parseInt(seedParam, 10) : NaN;
    var seed = Number.isFinite(parsedSeed) ? parsedSeed : undefined;

    if (typeof window.initEPrix === "function") {
      window.initEPrix("eprix_app_root", { seed: seed });
    } else {
      var root = document.getElementById("eprix_app_root");
      if (root) {
        var box = document.createElement("div");
        box.style.cssText = "padding:2rem;color:#f87171;font-family:sans-serif;text-align:center;";
        box.textContent = "Error al cargar E-Prix Didaktikos (eprix.bundle.js no disponible).";
        root.replaceChildren(box);
      }
    }
  });
})();
