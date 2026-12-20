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
      if (window.DidakTour) {
        var launchBtn = document.createElement("button");
        launchBtn.type = "button";
        launchBtn.className = "ddk-tour-launch-btn ddk-tour-launch-btn--accent ddk-tour-launch-btn--floating";
        launchBtn.textContent = "🎓 " + window.DidakTour.t("tour_launch_label");
        launchBtn.title = window.DidakTour.t("tour_launch_title");
        launchBtn.setAttribute("aria-label", launchBtn.title);
        launchBtn.addEventListener("click", function () {
          window.DidakTour.start("eprix", { manual: true });
        });
        window.addEventListener("sim:langchange", function () {
          launchBtn.textContent = "🎓 " + window.DidakTour.t("tour_launch_label");
          launchBtn.title = window.DidakTour.t("tour_launch_title");
          launchBtn.setAttribute("aria-label", launchBtn.title);
        });
        document.body.appendChild(launchBtn);
        window.DidakTour.maybeAutoStart("eprix", { delayMs: 800 });
      }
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
