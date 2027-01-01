/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Didaktikos · Comportamiento compartido del sitio público y portal multiárea
 * ---------------------------------------------------------------------------
 * Idioma (delegado a web/js/i18n.js), tema (web/js/theme.js), sesión
 * (site/js/session.js), menú móvil accesible, aparición progresiva (.reveal)
 * y formulario de registro de interés por área (/api/v1/areas/interest).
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

  function applyExtraI18nAttrs() {
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-placeholder");
      if (k) el.setAttribute("placeholder", t(k));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-aria-label");
      if (k) el.setAttribute("aria-label", t(k));
    });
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
    var areaFiles = ["electromovilidad.html", "robotica-movil.html", "iot.html", "diseno-3d.html", "emprendimiento.html"];
    document.querySelectorAll(".site-nav a[data-nav]").forEach(function (link) {
      var target = link.getAttribute("data-nav");
      var match = false;
      if (target === "home") match = /^(index\.html)?$/.test(file);
      else if (target === "areas") match = areaFiles.indexOf(file) !== -1;
      else if (target === "wiki") match = /wiki/.test(window.location.pathname);
      else if (target === "hub") match = file === "hub.html";
      link.classList.toggle("is-active", match);
      if (match) link.setAttribute("aria-current", "page");
    });
  }

  function bindMobileMenu() {
    var btn = document.querySelector("[data-mobile-menu-btn]");
    var inner = document.querySelector(".site-topbar-inner");
    if (!btn || !inner || btn.dataset.menuBound === "1") return;
    btn.dataset.menuBound = "1";
    inner.classList.add("has-mobile-nav");
    btn.addEventListener("click", function () {
      var open = inner.classList.toggle("is-nav-open");
      btn.setAttribute("aria-expanded", String(open));
    });
    inner.querySelectorAll(".site-nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        inner.classList.remove("is-nav-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function bindRevealObserver() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { obs.observe(el); });
  }

  function bindInterestForms() {
    document.querySelectorAll("[data-interest-form]").forEach(function (form) {
      if (form.dataset.interestBound === "1") return;
      form.dataset.interestBound = "1";
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var statusEl = form.querySelector("[data-interest-status]");
        var emailInp = form.querySelector('input[name="email"]');
        var areaSel = form.querySelector('[name="areaSlug"]');
        var consentChk = form.querySelector('input[name="consent"]');
        var submitBtn = form.querySelector('button[type="submit"]');

        function setMsg(msg, okFlag) {
          if (!statusEl) return;
          statusEl.textContent = msg;
          statusEl.classList.toggle("is-ok", Boolean(okFlag));
          statusEl.classList.toggle("is-err", !okFlag);
        }

        if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
          setMsg(t("interest_offline_msg"), false);
          return;
        }
        var email = emailInp ? String(emailInp.value || "").trim() : "";
        var areaSlug = areaSel ? String(areaSel.value || "").trim() : (form.getAttribute("data-area-slug") || "robotica-movil");
        var consent = consentChk ? Boolean(consentChk.checked) : false;

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setMsg(t("interest_invalid_email"), false);
          return;
        }
        if (!consent) {
          setMsg(t("interest_consent_required"), false);
          return;
        }
        if (submitBtn) submitBtn.disabled = true;
        var locale = window.I18N ? window.I18N.getLang() : "es";
        window.DidakApi.post("areas/interest", {
          areaSlug: areaSlug,
          email: email,
          consent: true,
          locale: locale,
          source: window.location.pathname.split("/").pop() || "index.html"
        }).then(function (resp) {
          if (submitBtn) submitBtn.disabled = false;
          if (resp && resp.ok) {
            setMsg(t("interest_success_msg"), true);
            if (emailInp) emailInp.value = "";
          } else if (resp && resp.offline) {
            setMsg(t("interest_offline_msg"), false);
          } else if (resp && resp.status === 429) {
            setMsg(t("interest_rate_limit"), false);
          } else {
            setMsg(t("interest_error_msg"), false);
          }
        }).catch(function () {
          if (submitBtn) submitBtn.disabled = false;
          setMsg(t("interest_offline_msg"), false);
        });
      });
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

  /* Scroll-spy de las rutas «Aprender …» de la landing */
  function bindRouteSpy() {
    var chips = Array.prototype.slice.call(document.querySelectorAll(".route-chip[href^='#']"));
    if (!chips.length) return;
    var targets = chips
      .map(function (chip) {
        var id = (chip.getAttribute("href") || "").slice(1);
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);
    if (!targets.length) return;

    var setActive = function (id) {
      chips.forEach(function (chip) {
        var on = chip.getAttribute("href") === "#" + id;
        chip.classList.toggle("is-active", on);
        if (on) chip.setAttribute("aria-current", "true");
        else chip.removeAttribute("aria-current");
      });
    };

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var id = (chip.getAttribute("href") || "").slice(1);
        if (id) setActive(id);
      });
    });

    if (!("IntersectionObserver" in window)) return;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
    targets.forEach(function (el) { spy.observe(el); });
  }

  function onReady() {
    if (window.I18N && typeof window.I18N.applyTranslations === "function") {
      window.I18N.applyTranslations();
    }
    applyExtraI18nAttrs();
    bindLanguage();
    updateModeLabel();
    markCurrentNav();
    bindMobileMenu();
    bindRevealObserver();
    bindInterestForms();
    bindCopyButtons();
    bindTocSpy();
    bindRouteSpy();
    if (window.DidakSession) {
      window.DidakSession.applySessionUI();
    }
    var year = document.getElementById("site_year");
    if (year) year.textContent = String(new Date().getFullYear());
    initVisitAndLandingStats();
  }

  function initVisitAndLandingStats() {
    if (window.location.protocol === "file:") return;
    var today = new Date().toISOString().slice(0, 10);
    try {
      if (!sessionStorage.getItem("ddk_visit_sent_" + today)) {
        sessionStorage.setItem("ddk_visit_sent_" + today, "1");
        fetch("/api/v1/stats/visit", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", "X-Didaktikos-CSRF": "1" },
          body: JSON.stringify({ uiLang: currentLang() })
        }).catch(function () {});
      }
    } catch (_) {}

    var landingBox = document.getElementById("ddk_landing_stats");
    if (!landingBox) return;
    fetch("/api/v1/stats/landing")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.ok || !data.enabled) return;
        var uEl = document.getElementById("ddk_stat_users");
        var vEl = document.getElementById("ddk_stat_visits");
        if (uEl) uEl.textContent = String(data.registeredUsers || 0);
        if (vEl) vEl.textContent = String(data.totalVisits || 0);
        landingBox.hidden = false;
      })
      .catch(function () {});
  }

  window.addEventListener("sim:langchange", function () {
    syncLangButtons();
    updateModeLabel();
    applyExtraI18nAttrs();
  });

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
