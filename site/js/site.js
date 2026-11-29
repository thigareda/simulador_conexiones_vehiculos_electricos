/**
 * Didaktikos · Comportamiento compartido del sitio público
 * ---------------------------------------------------------
 * Idioma (delegado a web/js/i18n.js), tema (web/js/theme.js), sesión
 * (site/js/session.js) y mejoras progresivas de la landing, el hub y el wiki.
 */
(function () {
  "use strict";

  function t(key, fallback) {
    if (window.I18N && typeof window.I18N.t === "function") {
      var value = window.I18N.t(key);
      return value === key && fallback ? fallback : value;
    }
    return fallback || key;
  }

  function syncLangButtons() {
    var lang = window.I18N ? window.I18N.getLang() : "es";
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var isActive = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function updateModeLabel() {
    var btn = document.getElementById("ddk_mode_toggle");
    if (!btn) return;
    var dark = document.documentElement.getAttribute("data-mode") !== "light";
    btn.textContent = t(dark ? "mode_dark" : "mode_light");
    btn.setAttribute("aria-label", t(dark ? "mode_dark" : "mode_light"));
    btn.setAttribute("title", t("theme_label"));
  }

  function bindLanguage() {
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      if (btn.dataset.siteLangBound === "1") return;
      btn.dataset.siteLangBound = "1";
      btn.addEventListener("click", function () {
        var lang = btn.getAttribute("data-lang");
        if (window.I18N && lang) {
          window.I18N.setLang(lang);
        }
      });
    });
    syncLangButtons();
  }

  function markCurrentNav() {
    var file = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".site-nav a[data-nav]").forEach(function (link) {
      var target = link.getAttribute("data-nav");
      var match = false;
      if (target === "home") match = /^(index\.html)?$/.test(file);
      else if (target === "wiki") match = /wiki/.test(window.location.pathname);
      else if (target === "hub") match = file === "hub.html";
      link.classList.toggle("is-active", match);
      if (match) link.setAttribute("aria-current", "page");
    });
  }

  /* Copiar bloques de comando */
  function bindCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      if (btn.dataset.copyBound === "1") return;
      btn.dataset.copyBound = "1";
      btn.addEventListener("click", function () {
        var selector = btn.getAttribute("data-copy");
        var target = selector ? document.querySelector(selector) : null;
        if (!target) return;
        var text = target.textContent || "";
        var done = function () {
          var original = btn.textContent;
          btn.textContent = "✓";
          window.setTimeout(function () {
            btn.textContent = original;
          }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () {});
        } else {
          var area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          try {
            document.execCommand("copy");
            done();
          } catch (_) {}
          document.body.removeChild(area);
        }
      });
    });
  }

  /* Scroll del índice del wiki: resalta la sección visible */
  function bindTocSpy() {
    var toc = document.querySelector(".wiki-toc-box");
    if (!toc) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;

    links.forEach(function (link) {
      link.addEventListener("click", function () {
        links.forEach(function (l) { l.classList.remove("active"); });
        link.classList.add("active");
      });
    });

    var targets = links
      .map(function (link) {
        var id = decodeURIComponent((link.getAttribute("href") || "").slice(1));
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);
    if (!targets.length || !("IntersectionObserver" in window)) return;

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });

    targets.forEach(function (el) { spy.observe(el); });
  }

  function onReady() {
    if (window.I18N && typeof window.I18N.applyTranslations === "function") {
      window.I18N.applyTranslations();
    }
    bindLanguage();
    updateModeLabel();
    markCurrentNav();
    bindCopyButtons();
    bindTocSpy();
    if (window.DidakSession) {
      window.DidakSession.applySessionUI();
    }
    var year = document.getElementById("site_year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  window.addEventListener("sim:langchange", function () {
    syncLangButtons();
    updateModeLabel();
  });

  // El wiki avisa cuando termina de pintar para enlazar el índice flotante.
  window.addEventListener("wiki:rendered", bindTocSpy);

  document.addEventListener("didaktikos:session", function () {
    if (window.DidakSession) window.DidakSession.applySessionUI();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
