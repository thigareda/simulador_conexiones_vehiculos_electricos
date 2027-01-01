/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Didaktikos · Motor de Tour Interactivo Guiado (Spotlight SVG + Popover WCAG 2.2 AA)
 * -----------------------------------------------------------------------------------
 * - Agnóstico de framework (Vanilla JS, React/Vite IIFE y file://).
 * - Recorte SVG con <mask> animado vía requestAnimationFrame (cero box-shadow 9999px).
 * - Auto-scroll inteligente multi-contenedor con espera scrollend / estabilidad de rect.
 * - Posicionamiento anticolisión + bottom-sheet en móvil (< 640px).
 * - Persistencia híbrida en user_preferences.extra_ui_settings_json.tours (MariaDB)
 *   y localStorage segmentado por cuenta.
 * - 100 % CSP-safe (script-src 'self'; style-src 'self'), cero HTML inseguro y
 *   respeto estricto a prefers-reduced-motion y cambio de idioma en caliente.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var STORAGE_PREFIX = "didaktikos.tours.";
  var DEFAULT_PADDING = 8;
  var DEFAULT_RADIUS = 10;
  var MORPH_MS = 300;
  var SCROLL_TIMEOUT_MS = 700;
  var VIEWPORT_MARGIN = 12;
  var ARROW_SIZE = 14;
  var MOBILE_BREAKPOINT = 640;

  var KNOWN_KEYS = [
    "bevWiring",
    "bevPrinciples",
    "hybridSeries",
    "hybridParallel",
    "hybridCombined",
    "batteryLab",
    "autonomy",
    "eprix",
    "simucanbus",
    "simucanconnect",
    "escaner_obd",
    "diag_amef",
    "hexapodo_cnn",
    "iot_lab",
  ];

  var registry = Object.create(null);

  var reducedMotionQuery =
    global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)");

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function isMobileViewport() {
    return global.innerWidth < MOBILE_BREAKPOINT;
  }

  /* ------------------------------------------------------------------- i18n */

  function currentLang() {
    if (global.I18N && typeof global.I18N.getLang === "function") {
      var l = global.I18N.getLang();
      if (l === "es" || l === "en" || l === "zh") return l;
    }
    try {
      var stored = global.localStorage.getItem("simulador_lang");
      if (stored === "es" || stored === "en" || stored === "zh") return stored;
    } catch (_) {}
    var htmlLang = String(document.documentElement.lang || "").slice(0, 2);
    if (htmlLang === "en" || htmlLang === "zh") return htmlLang;
    return "es";
  }

  function t(key, vars) {
    if (!key) return "";
    var lang = currentLang();
    var text = "";
    if (global.DidakTourI18N && global.DidakTourI18N[lang] && global.DidakTourI18N[lang][key] != null) {
      text = String(global.DidakTourI18N[lang][key]);
    } else if (global.I18N && typeof global.I18N.t === "function") {
      var fromMain = global.I18N.t(key);
      if (fromMain && fromMain !== key) text = String(fromMain);
    }
    if (!text && global.DidakTourI18N && global.DidakTourI18N.es && global.DidakTourI18N.es[key] != null) {
      text = String(global.DidakTourI18N.es[key]);
    }
    if (!text) text = key;
    if (vars && typeof vars === "object") {
      Object.keys(vars).forEach(function (k) {
        text = text.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
      });
    }
    return text;
  }

  /* ----------------------------------------------------- storage & sync DB */

  function getUserScope() {
    try {
      if (global.DidakSession && typeof global.DidakSession.currentUser === "function") {
        var u = global.DidakSession.currentUser();
        if (u && (u.publicId || u.username || u.email)) {
          return String(u.publicId || u.username || u.email).replace(/[^a-zA-Z0-9._-]/g, "_");
        }
      }
    } catch (_) {}
    return "anon";
  }

  function storageKey() {
    return STORAGE_PREFIX + getUserScope();
  }

  function defaultState() {
    return { autoEnabled: true, schemaVersion: 1, items: {} };
  }

  function sanitizeState(raw) {
    var out = defaultState();
    if (!raw || typeof raw !== "object") return out;
    if (typeof raw.autoEnabled === "boolean") out.autoEnabled = raw.autoEnabled;
    if (raw.items && typeof raw.items === "object") {
      KNOWN_KEYS.forEach(function (k) {
        var item = raw.items[k];
        if (!item || typeof item !== "object") return;
        var st = item.status === "completed" || item.status === "skipped" ? item.status : "pending";
        var ver = Number.isInteger(item.version) && item.version >= 1 ? item.version : 1;
        var entry = {
          status: st,
          version: ver,
          updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : null,
        };
        if (typeof item.dontShowAgain === "boolean") {
          entry.dontShowAgain = item.dontShowAgain;
        }
        out.items[k] = entry;
      });
    }
    return out;
  }

  function loadLocalState() {
    try {
      var raw = global.localStorage.getItem(storageKey());
      if (!raw) return defaultState();
      return sanitizeState(JSON.parse(raw));
    } catch (_) {
      return defaultState();
    }
  }

  function saveLocalState(st) {
    var clean = sanitizeState(st);
    try {
      global.localStorage.setItem(storageKey(), JSON.stringify(clean));
    } catch (_) {}
    return clean;
  }

  function reconcileStates(local, remote) {
    var merged = defaultState();
    var l = sanitizeState(local);
    var r = sanitizeState(remote);
    merged.autoEnabled = typeof r.autoEnabled === "boolean" ? r.autoEnabled : l.autoEnabled;
    KNOWN_KEYS.forEach(function (k) {
      var li = l.items[k];
      var ri = r.items[k];
      if (li && !ri) {
        merged.items[k] = li;
      } else if (!li && ri) {
        merged.items[k] = ri;
      } else if (li && ri) {
        var lt = li.updatedAt ? Date.parse(li.updatedAt) : 0;
        var rt = ri.updatedAt ? Date.parse(ri.updatedAt) : 0;
        merged.items[k] = rt >= lt ? ri : li;
      }
    });
    return merged;
  }

  function pushPatch(patch) {
    if (!global.DidakApi || typeof global.DidakApi.syncPreferences !== "function") {
      return Promise.resolve({ ok: false, offline: true });
    }
    return global.DidakApi.syncPreferences({ tours: patch });
  }

  function syncFromServer() {
    if (!global.DidakApi || typeof global.DidakApi.isHttpOrigin !== "function" || !global.DidakApi.isHttpOrigin()) {
      return Promise.resolve(loadLocalState());
    }
    if (!global.DidakSession || !global.DidakSession.isActive()) {
      return Promise.resolve(loadLocalState());
    }
    return global.DidakApi.get("auth/me")
      .then(function (resp) {
        if (!resp || !resp.ok || !resp.data || !resp.data.user || !resp.data.user.preferences) {
          return loadLocalState();
        }
        var remote = resp.data.user.preferences.tours;
        if (!remote) return loadLocalState();
        var local = loadLocalState();
        var merged = reconcileStates(local, remote);
        saveLocalState(merged);
        emitStateChange(merged);
        return merged;
      })
      .catch(function () {
        return loadLocalState();
      });
  }

  function emitStateChange(st) {
    try {
      global.dispatchEvent(new CustomEvent("ddk:tours-updated", { detail: { state: st } }));
    } catch (_) {}
  }

  function setAutoEnabled(enabled) {
    var flag = Boolean(enabled);
    var st = loadLocalState();
    st.autoEnabled = flag;
    saveLocalState(st);
    emitStateChange(st);
    return pushPatch({ autoEnabled: flag }).then(function (res) {
      if (res && res.ok && res.data && res.data.preferences && res.data.preferences.tours) {
        var next = saveLocalState(res.data.preferences.tours);
        emitStateChange(next);
        return next;
      }
      return st;
    });
  }

  function markTour(tourKey, status, opts) {
    if (KNOWN_KEYS.indexOf(tourKey) === -1) return Promise.resolve(loadLocalState());
    var options = opts || {};
    var def = registry[tourKey];
    var ver = def && Number.isInteger(def.version) ? def.version : 1;
    var st = loadLocalState();
    var entry = {
      status: status === "completed" || status === "skipped" ? status : "pending",
      version: ver,
      updatedAt: new Date().toISOString(),
    };
    if (typeof options.dontShowAgain === "boolean") {
      entry.dontShowAgain = options.dontShowAgain;
    }
    st.items[tourKey] = entry;
    saveLocalState(st);
    emitStateChange(st);
    var patchItems = {};
    patchItems[tourKey] = entry;
    return pushPatch({ items: patchItems }).then(function (res) {
      if (res && res.ok && res.data && res.data.preferences && res.data.preferences.tours) {
        var next = saveLocalState(res.data.preferences.tours);
        emitStateChange(next);
        return next;
      }
      return st;
    });
  }

  function resetTour(target) {
    var st = loadLocalState();
    if (target === "all") {
      st.items = {};
      saveLocalState(st);
      emitStateChange(st);
      return pushPatch({ reset: "all" });
    }
    if (KNOWN_KEYS.indexOf(target) !== -1) {
      delete st.items[target];
      saveLocalState(st);
      emitStateChange(st);
      return pushPatch({ reset: target });
    }
    return Promise.resolve({ ok: false });
  }

  /* --------------------------------------------------------------- toast UI */

  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!document.body) return;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "ddk-tour-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = String(message || "");
    toastEl.classList.add("is-open");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (toastEl) toastEl.classList.remove("is-open");
    }, 3400);
  }

  /* -------------------------------------------------------------- DOM build */

  var ui = null;

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  function ensureUi() {
    if (ui && ui.root && document.body.contains(ui.root)) return ui;

    var root = document.createElement("div");
    root.className = "ddk-tour-root";
    root.setAttribute("hidden", "");

    var maskId = "ddk_tour_mask_" + Math.random().toString(36).slice(2, 8);
    var svg = createSvgEl("svg", {
      class: "ddk-tour-svg",
      "aria-hidden": "true",
      focusable: "false",
    });
    var defs = createSvgEl("defs");
    var mask = createSvgEl("mask", { id: maskId });
    var maskBg = createSvgEl("rect", { x: 0, y: 0, width: "100%", height: "100%", fill: "#ffffff" });
    var maskHole = createSvgEl("rect", { x: 0, y: 0, width: 0, height: 0, rx: 10, ry: 10, fill: "#000000" });
    mask.appendChild(maskBg);
    mask.appendChild(maskHole);
    defs.appendChild(mask);
    svg.appendChild(defs);

    var backdropRect = createSvgEl("rect", {
      class: "ddk-tour-backdrop-rect",
      x: 0,
      y: 0,
      width: "100%",
      height: "100%",
      mask: "url(#" + maskId + ")",
    });
    svg.appendChild(backdropRect);

    var haloOuter = createSvgEl("rect", {
      class: "ddk-tour-halo-outer",
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      rx: 12,
      ry: 12,
    });
    var halo = createSvgEl("rect", {
      class: "ddk-tour-halo",
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      rx: 10,
      ry: 10,
    });
    svg.appendChild(haloOuter);
    svg.appendChild(halo);

    // 4 escudos invisibles alrededor del recorte para permitir interactividad solo en el hueco cuando interactive=true
    var shieldTop = document.createElement("div");
    shieldTop.className = "ddk-tour-shield";
    var shieldBottom = document.createElement("div");
    shieldBottom.className = "ddk-tour-shield";
    var shieldLeft = document.createElement("div");
    shieldLeft.className = "ddk-tour-shield";
    var shieldRight = document.createElement("div");
    shieldRight.className = "ddk-tour-shield";
    var shieldFull = document.createElement("div");
    shieldFull.className = "ddk-tour-shield ddk-tour-shield--full";

    var arrow = document.createElement("div");
    arrow.className = "ddk-tour-arrow is-hidden";
    arrow.setAttribute("aria-hidden", "true");

    var pop = document.createElement("div");
    pop.className = "ddk-tour-popover";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-modal", "true");
    pop.setAttribute("tabindex", "-1");
    pop.setAttribute("aria-labelledby", "ddk_tour_title_el");
    pop.setAttribute("aria-describedby", "ddk_tour_body_el");

    var head = document.createElement("div");
    head.className = "ddk-tour-head";
    var meta = document.createElement("div");
    meta.className = "ddk-tour-meta";
    var groupEl = document.createElement("span");
    groupEl.className = "ddk-tour-group";
    var countEl = document.createElement("span");
    countEl.className = "ddk-tour-step-count";
    meta.appendChild(groupEl);
    meta.appendChild(countEl);

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ddk-tour-close";
    closeBtn.textContent = "×";
    head.appendChild(meta);
    head.appendChild(closeBtn);

    var titleEl = document.createElement("h3");
    titleEl.id = "ddk_tour_title_el";
    titleEl.className = "ddk-tour-title";

    var bodyEl = document.createElement("p");
    bodyEl.id = "ddk_tour_body_el";
    bodyEl.className = "ddk-tour-body";

    var tipEl = document.createElement("div");
    tipEl.className = "ddk-tour-tip";
    tipEl.setAttribute("hidden", "");

    var interactiveHint = document.createElement("div");
    interactiveHint.className = "ddk-tour-interactive-hint";
    interactiveHint.setAttribute("hidden", "");

    var progress = document.createElement("div");
    progress.className = "ddk-tour-progress";
    var progressFill = document.createElement("div");
    progressFill.className = "ddk-tour-progress-fill";
    progress.appendChild(progressFill);

    var prefs = document.createElement("div");
    prefs.className = "ddk-tour-prefs";
    var dontShowLabel = document.createElement("label");
    dontShowLabel.className = "ddk-tour-check";
    var dontShowCb = document.createElement("input");
    dontShowCb.type = "checkbox";
    var dontShowTxt = document.createElement("span");
    dontShowLabel.appendChild(dontShowCb);
    dontShowLabel.appendChild(dontShowTxt);

    var disableAllBtn = document.createElement("button");
    disableAllBtn.type = "button";
    disableAllBtn.className = "ddk-tour-disable-all";
    prefs.appendChild(dontShowLabel);
    prefs.appendChild(disableAllBtn);

    var actions = document.createElement("div");
    actions.className = "ddk-tour-actions";
    var skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "ddk-tour-btn ddk-tour-btn--ghost";
    var navGroup = document.createElement("div");
    navGroup.className = "ddk-tour-nav-group";
    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "ddk-tour-btn";
    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "ddk-tour-btn ddk-tour-btn--primary";
    navGroup.appendChild(prevBtn);
    navGroup.appendChild(nextBtn);
    actions.appendChild(skipBtn);
    actions.appendChild(navGroup);

    var srRegion = document.createElement("div");
    srRegion.className = "ddk-tour-sr";
    srRegion.setAttribute("aria-live", "polite");

    pop.appendChild(head);
    pop.appendChild(titleEl);
    pop.appendChild(bodyEl);
    pop.appendChild(tipEl);
    pop.appendChild(interactiveHint);
    pop.appendChild(progress);
    pop.appendChild(prefs);
    pop.appendChild(actions);

    root.appendChild(svg);
    root.appendChild(shieldFull);
    root.appendChild(shieldTop);
    root.appendChild(shieldBottom);
    root.appendChild(shieldLeft);
    root.appendChild(shieldRight);
    root.appendChild(arrow);
    root.appendChild(pop);
    root.appendChild(srRegion);
    document.body.appendChild(root);

    closeBtn.addEventListener("click", function () { stop("skipped"); });
    skipBtn.addEventListener("click", function () { stop("skipped"); });
    prevBtn.addEventListener("click", function () { goToStep(runtime.index - 1, -1); });
    nextBtn.addEventListener("click", function () {
      if (runtime.index >= runtime.steps.length - 1) {
        stop("completed");
      } else {
        goToStep(runtime.index + 1, 1);
      }
    });
    disableAllBtn.addEventListener("click", function () {
      setAutoEnabled(false);
      showToast(t("tour_toast_all_disabled"));
      stop("skipped", { dontShowAgain: true });
    });

    ui = {
      root: root,
      svg: svg,
      maskHole: maskHole,
      halo: halo,
      haloOuter: haloOuter,
      shieldFull: shieldFull,
      shieldTop: shieldTop,
      shieldBottom: shieldBottom,
      shieldLeft: shieldLeft,
      shieldRight: shieldRight,
      arrow: arrow,
      pop: pop,
      groupEl: groupEl,
      countEl: countEl,
      closeBtn: closeBtn,
      titleEl: titleEl,
      bodyEl: bodyEl,
      tipEl: tipEl,
      interactiveHint: interactiveHint,
      progressFill: progressFill,
      dontShowCb: dontShowCb,
      dontShowTxt: dontShowTxt,
      disableAllBtn: disableAllBtn,
      skipBtn: skipBtn,
      prevBtn: prevBtn,
      nextBtn: nextBtn,
      srRegion: srRegion,
    };
    return ui;
  }

  /* --------------------------------------------------- geometry & animation */

  function setShields(rect, interactive) {
    if (!ui) return;
    if (!interactive || !rect || rect.w <= 0 || rect.h <= 0) {
      ui.shieldFull.style.setProperty("display", "block");
      ui.shieldTop.style.setProperty("display", "none");
      ui.shieldBottom.style.setProperty("display", "none");
      ui.shieldLeft.style.setProperty("display", "none");
      ui.shieldRight.style.setProperty("display", "none");
      return;
    }
    var vw = global.innerWidth;
    var vh = global.innerHeight;
    ui.shieldFull.style.setProperty("display", "none");
    ui.shieldTop.style.setProperty("display", "block");
    ui.shieldBottom.style.setProperty("display", "block");
    ui.shieldLeft.style.setProperty("display", "block");
    ui.shieldRight.style.setProperty("display", "block");

    ui.shieldTop.style.setProperty("top", "0px");
    ui.shieldTop.style.setProperty("left", "0px");
    ui.shieldTop.style.setProperty("width", vw + "px");
    ui.shieldTop.style.setProperty("height", Math.max(0, rect.y) + "px");

    ui.shieldBottom.style.setProperty("top", Math.min(vh, rect.y + rect.h) + "px");
    ui.shieldBottom.style.setProperty("left", "0px");
    ui.shieldBottom.style.setProperty("width", vw + "px");
    ui.shieldBottom.style.setProperty("height", Math.max(0, vh - (rect.y + rect.h)) + "px");

    ui.shieldLeft.style.setProperty("top", Math.max(0, rect.y) + "px");
    ui.shieldLeft.style.setProperty("left", "0px");
    ui.shieldLeft.style.setProperty("width", Math.max(0, rect.x) + "px");
    ui.shieldLeft.style.setProperty("height", Math.max(0, rect.h) + "px");

    ui.shieldRight.style.setProperty("top", Math.max(0, rect.y) + "px");
    ui.shieldRight.style.setProperty("left", Math.min(vw, rect.x + rect.w) + "px");
    ui.shieldRight.style.setProperty("width", Math.max(0, vw - (rect.x + rect.w)) + "px");
    ui.shieldRight.style.setProperty("height", Math.max(0, rect.h) + "px");
  }

  function applyHoleRect(r) {
    if (!ui) return;
    var x = Math.max(0, Math.round(r.x));
    var y = Math.max(0, Math.round(r.y));
    var w = Math.max(0, Math.round(r.w));
    var h = Math.max(0, Math.round(r.h));
    var rx = Math.max(0, Math.round(r.rx));

    ui.maskHole.setAttribute("x", x);
    ui.maskHole.setAttribute("y", y);
    ui.maskHole.setAttribute("width", w);
    ui.maskHole.setAttribute("height", h);
    ui.maskHole.setAttribute("rx", rx);
    ui.maskHole.setAttribute("ry", rx);

    ui.halo.setAttribute("x", x);
    ui.halo.setAttribute("y", y);
    ui.halo.setAttribute("width", w);
    ui.halo.setAttribute("height", h);
    ui.halo.setAttribute("rx", rx);
    ui.halo.setAttribute("ry", rx);

    ui.haloOuter.setAttribute("x", Math.max(0, x - 4));
    ui.haloOuter.setAttribute("y", Math.max(0, y - 4));
    ui.haloOuter.setAttribute("width", w > 0 ? w + 8 : 0);
    ui.haloOuter.setAttribute("height", h > 0 ? h + 8 : 0);
    ui.haloOuter.setAttribute("rx", rx + 3);
    ui.haloOuter.setAttribute("ry", rx + 3);
  }

  function easeOutQuint(p) {
    return 1 - Math.pow(1 - p, 5);
  }

  function animateHoleTo(targetRect, runId) {
    if (runtime.morphRaf) {
      global.cancelAnimationFrame(runtime.morphRaf);
      runtime.morphRaf = null;
    }
    var from = runtime.currentRect || targetRect;
    if (isReducedMotion() || !runtime.currentRect) {
      runtime.currentRect = { x: targetRect.x, y: targetRect.y, w: targetRect.w, h: targetRect.h, rx: targetRect.rx };
      applyHoleRect(runtime.currentRect);
      return;
    }
    var startTs = global.performance ? global.performance.now() : Date.now();
    function tick(now) {
      if (runtime.runId !== runId || runtime.state === "idle") return;
      var tNorm = Math.min(1, Math.max(0, (now - startTs) / MORPH_MS));
      var e = easeOutQuint(tNorm);
      var curr = {
        x: from.x + (targetRect.x - from.x) * e,
        y: from.y + (targetRect.y - from.y) * e,
        w: from.w + (targetRect.w - from.w) * e,
        h: from.h + (targetRect.h - from.h) * e,
        rx: from.rx + (targetRect.rx - from.rx) * e,
      };
      runtime.currentRect = curr;
      applyHoleRect(curr);
      if (tNorm < 1) {
        runtime.morphRaf = global.requestAnimationFrame(tick);
      } else {
        runtime.morphRaf = null;
      }
    }
    runtime.morphRaf = global.requestAnimationFrame(tick);
  }

  function getStickyHeaderOffset() {
    var selectors = [".site-topbar", ".topbar", ".sim-header", ".esc-topbar", "header"];
    var maxBottom = 0;
    selectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      var cs = global.getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") return;
      var r = el.getBoundingClientRect();
      if (r.top <= 4 && r.height > 0 && r.height < 160) {
        if (r.bottom > maxBottom) maxBottom = r.bottom;
      }
    });
    return maxBottom + 16;
  }

  function isScrollableOverflow(val) {
    return val === "auto" || val === "scroll" || val === "overlay";
  }

  function getScrollableAncestors(el) {
    var list = [];
    var node = el && el.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      var cs = global.getComputedStyle(node);
      var canY = isScrollableOverflow(cs.overflowY) && node.scrollHeight > node.clientHeight + 2;
      var canX = isScrollableOverflow(cs.overflowX) && node.scrollWidth > node.clientWidth + 2;
      if (canY || canX) list.push(node);
      node = node.parentElement;
    }
    return list;
  }

  function isRectComfortablyVisible(rect, topSafe, bottomSafe) {
    if (!rect || rect.width <= 0 || rect.height <= 0) return false;
    var vw = global.innerWidth;
    var vh = global.innerHeight;
    var horizOk = rect.left >= VIEWPORT_MARGIN && rect.right <= vw - VIEWPORT_MARGIN;
    var availH = vh - topSafe - bottomSafe;
    var vertOk = rect.height > availH
      ? rect.top >= topSafe && rect.top <= vh - bottomSafe - 60
      : rect.top >= topSafe && rect.bottom <= vh - bottomSafe;
    return horizOk && vertOk;
  }

  function scrollTargetIntoSafeView(el, runId) {
    return new Promise(function (resolve) {
      if (!el || typeof el.getBoundingClientRect !== "function") {
        resolve();
        return;
      }
      var topSafe = getStickyHeaderOffset();
      var bottomSafe = isMobileViewport() ? Math.round(global.innerHeight * 0.42) : 24;
      var initialRect = el.getBoundingClientRect();
      if (isRectComfortablyVisible(initialRect, topSafe, bottomSafe)) {
        resolve();
        return;
      }

      var behavior = isReducedMotion() ? "auto" : "smooth";
      var ancestors = getScrollableAncestors(el);
      ancestors.forEach(function (container) {
        var cr = container.getBoundingClientRect();
        var er = el.getBoundingClientRect();
        if (er.top < cr.top + 16 || er.bottom > cr.bottom - 16) {
          var targetScrollTop = container.scrollTop + (er.top - cr.top) - (cr.height / 2) + (er.height / 2);
          try {
            container.scrollTo({ top: Math.max(0, targetScrollTop), behavior: behavior });
          } catch (_) {
            container.scrollTop = Math.max(0, targetScrollTop);
          }
        }
        if (er.left < cr.left + 12 || er.right > cr.right - 12) {
          var targetScrollLeft = container.scrollLeft + (er.left - cr.left) - (cr.width / 2) + (er.width / 2);
          try {
            container.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: behavior });
          } catch (_) {
            container.scrollLeft = Math.max(0, targetScrollLeft);
          }
        }
      });

      try {
        var blockMode = initialRect.height > (global.innerHeight - topSafe - bottomSafe) ? "start" : "center";
        el.scrollIntoView({ behavior: behavior, block: blockMode, inline: "nearest" });
      } catch (_) {
        el.scrollIntoView();
      }

      if (isReducedMotion()) {
        global.requestAnimationFrame(function () { resolve(); });
        return;
      }

      // Esperar estabilidad real de rect (2 frames sin moverse) o timeout máximo
      var lastTop = initialRect.top;
      var lastLeft = initialRect.left;
      var stableFrames = 0;
      var start = global.performance ? global.performance.now() : Date.now();
      function checkStable(now) {
        if (runtime.runId !== runId || runtime.state === "idle") {
          resolve();
          return;
        }
        var r = el.getBoundingClientRect();
        if (Math.abs(r.top - lastTop) < 0.75 && Math.abs(r.left - lastLeft) < 0.75) {
          stableFrames += 1;
        } else {
          stableFrames = 0;
        }
        lastTop = r.top;
        lastLeft = r.left;
        if (stableFrames >= 3 && now - start > 90) {
          resolve();
          return;
        }
        if (now - start >= SCROLL_TIMEOUT_MS) {
          resolve();
          return;
        }
        global.requestAnimationFrame(checkStable);
      }
      global.requestAnimationFrame(checkStable);
    });
  }

  function positionPopover(holeRect, preferredPlacement) {
    if (!ui) return;
    if (isMobileViewport()) {
      ui.pop.style.removeProperty("--tour-pop-x");
      ui.pop.style.removeProperty("--tour-pop-y");
      ui.arrow.classList.add("is-hidden");
      return;
    }

    var vw = global.innerWidth;
    var vh = global.innerHeight;
    var popRect = ui.pop.getBoundingClientRect();
    var pw = popRect.width || 360;
    var ph = popRect.height || 240;
    var gap = 14;

    var spaces = {
      bottom: vh - (holeRect.y + holeRect.h) - VIEWPORT_MARGIN,
      top: holeRect.y - VIEWPORT_MARGIN,
      right: vw - (holeRect.x + holeRect.w) - VIEWPORT_MARGIN,
      left: holeRect.x - VIEWPORT_MARGIN,
    };

    var order = ["bottom", "top", "right", "left"];
    if (preferredPlacement && preferredPlacement !== "auto" && spaces[preferredPlacement] !== undefined) {
      order = [preferredPlacement].concat(order.filter(function (s) { return s !== preferredPlacement; }));
    }

    var chosen = "bottom";
    for (var i = 0; i < order.length; i++) {
      var side = order[i];
      if ((side === "bottom" || side === "top") && spaces[side] >= ph + gap) {
        chosen = side;
        break;
      }
      if ((side === "right" || side === "left") && spaces[side] >= pw + gap) {
        chosen = side;
        break;
      }
    }
    if ((chosen === "bottom" && spaces.bottom < ph + gap) || (chosen === "top" && spaces.top < ph + gap)) {
      var best = order[0];
      order.forEach(function (s) {
        var score = (s === "bottom" || s === "top") ? spaces[s] / Math.max(1, ph) : spaces[s] / Math.max(1, pw);
        var bestScore = (best === "bottom" || best === "top") ? spaces[best] / Math.max(1, ph) : spaces[best] / Math.max(1, pw);
        if (score > bestScore) best = s;
      });
      chosen = best;
    }

    var cx = holeRect.x + holeRect.w / 2;
    var cy = holeRect.y + holeRect.h / 2;
    var x = 0;
    var y = 0;

    if (chosen === "bottom") {
      x = cx - pw / 2;
      y = holeRect.y + holeRect.h + gap;
    } else if (chosen === "top") {
      x = cx - pw / 2;
      y = holeRect.y - ph - gap;
    } else if (chosen === "right") {
      x = holeRect.x + holeRect.w + gap;
      y = cy - ph / 2;
    } else {
      x = holeRect.x - pw - gap;
      y = cy - ph / 2;
    }

    x = Math.max(VIEWPORT_MARGIN, Math.min(vw - pw - VIEWPORT_MARGIN, x));
    y = Math.max(VIEWPORT_MARGIN, Math.min(vh - ph - VIEWPORT_MARGIN, y));

    ui.pop.style.setProperty("--tour-pop-x", Math.round(x) + "px");
    ui.pop.style.setProperty("--tour-pop-y", Math.round(y) + "px");

    // Flecha apuntando al centro real del objetivo
    var ax = 0;
    var ay = 0;
    var showArrow = holeRect.w > 0 && holeRect.h > 0;
    if (showArrow) {
      if (chosen === "bottom") {
        ax = Math.max(x + 16, Math.min(x + pw - 26, cx - ARROW_SIZE / 2));
        ay = y - ARROW_SIZE / 2;
      } else if (chosen === "top") {
        ax = Math.max(x + 16, Math.min(x + pw - 26, cx - ARROW_SIZE / 2));
        ay = y + ph - ARROW_SIZE / 2;
      } else if (chosen === "right") {
        ax = x - ARROW_SIZE / 2;
        ay = Math.max(y + 16, Math.min(y + ph - 26, cy - ARROW_SIZE / 2));
      } else {
        ax = x + pw - ARROW_SIZE / 2;
        ay = Math.max(y + 16, Math.min(y + ph - 26, cy - ARROW_SIZE / 2));
      }
      ui.arrow.setAttribute("data-side", chosen);
      ui.arrow.style.setProperty("--tour-arr-x", Math.round(ax) + "px");
      ui.arrow.style.setProperty("--tour-arr-y", Math.round(ay) + "px");
      ui.arrow.classList.remove("is-hidden");
    } else {
      ui.arrow.classList.add("is-hidden");
    }
  }

  /* ------------------------------------------------------ target resolution */

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    var cs = global.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }

  function findTargetElement(step) {
    var selectors = Array.isArray(step.target) ? step.target : [step.target];
    for (var i = 0; i < selectors.length; i++) {
      var sel = selectors[i];
      if (!sel) continue;
      if (typeof sel === "function") {
        var resEl = sel();
        if (resEl && isElementVisible(resEl)) return resEl;
        continue;
      }
      try {
        var el = document.querySelector(String(sel));
        if (el && isElementVisible(el)) return el;
      } catch (_) {}
    }
    return null;
  }

  function waitForTarget(step, runId) {
    var immediate = findTargetElement(step);
    if (immediate) return Promise.resolve(immediate);
    var timeoutMs = (step.waitFor && step.waitFor.timeoutMs) || 1200;
    return new Promise(function (resolve) {
      var settled = false;
      var observer = null;
      var timer = null;
      function finish(el) {
        if (settled) return;
        settled = true;
        if (observer) observer.disconnect();
        if (timer) clearTimeout(timer);
        resolve(el || null);
      }
      observer = new MutationObserver(function () {
        if (runtime.runId !== runId || runtime.state === "idle") {
          finish(null);
          return;
        }
        var found = findTargetElement(step);
        if (found) finish(found);
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
      timer = setTimeout(function () { finish(findTargetElement(step)); }, timeoutMs);
    });
  }

  /* ---------------------------------------------------------- state machine */

  var runtime = {
    state: "idle",
    runId: 0,
    tourKey: null,
    def: null,
    ctx: null,
    steps: [],
    index: 0,
    activeEl: null,
    currentRect: null,
    targetRect: null,
    previousFocus: null,
    resizeObserver: null,
    trackingRaf: null,
    morphRaf: null,
  };

  function computeHoleRect(el, step) {
    if (!el) return { x: global.innerWidth / 2, y: global.innerHeight / 2, w: 0, h: 0, rx: 10 };
    var r = el.getBoundingClientRect();
    var pad = step && typeof step.padding === "number" ? step.padding : DEFAULT_PADDING;
    var rx = step && typeof step.radius === "number" ? step.radius : DEFAULT_RADIUS;
    return {
      x: Math.max(2, r.left - pad),
      y: Math.max(2, r.top - pad),
      w: Math.max(0, Math.min(global.innerWidth - 4, r.width + pad * 2)),
      h: Math.max(0, Math.min(global.innerHeight - 4, r.height + pad * 2)),
      rx: rx,
    };
  }

  function renderStepContent(step, idx, total) {
    if (!ui) return;
    var groupTxt = step.groupKey ? t(step.groupKey) : (runtime.def && runtime.def.titleKey ? t(runtime.def.titleKey) : "");
    ui.groupEl.textContent = groupTxt;
    ui.countEl.textContent = t("tour_step_counter", { current: idx + 1, total: total });
    ui.titleEl.textContent = t(step.titleKey);
    ui.bodyEl.textContent = t(step.bodyKey);

    if (step.tipKey) {
      var tipTxt = t(step.tipKey);
      ui.tipEl.textContent = tipTxt;
      ui.tipEl.removeAttribute("hidden");
    } else {
      ui.tipEl.setAttribute("hidden", "");
    }

    if (step.interactive) {
      ui.interactiveHint.textContent = t("tour_interactive_hint");
      ui.interactiveHint.removeAttribute("hidden");
    } else {
      ui.interactiveHint.setAttribute("hidden", "");
    }

    ui.dontShowTxt.textContent = t("tour_dont_show_again");
    ui.disableAllBtn.textContent = t("tour_disable_all");
    ui.skipBtn.textContent = t("tour_btn_skip");
    ui.prevBtn.textContent = t("tour_btn_prev");
    ui.nextBtn.textContent = idx >= total - 1 ? t("tour_btn_finish") : t("tour_btn_next");
    ui.closeBtn.setAttribute("aria-label", t("tour_btn_close"));
    ui.prevBtn.disabled = idx === 0;

    var ratio = total > 0 ? (idx + 1) / total : 1;
    ui.progressFill.style.setProperty("--tour-progress", ratio.toFixed(4));

    ui.srRegion.textContent =
      t("tour_step_counter", { current: idx + 1, total: total }) + ": " + ui.titleEl.textContent + ". " + ui.bodyEl.textContent;
  }

  function scheduleTrackUpdate() {
    if (runtime.state !== "spotlighting" || !runtime.activeEl) return;
    if (runtime.trackingRaf) return;
    runtime.trackingRaf = global.requestAnimationFrame(function () {
      runtime.trackingRaf = null;
      if (runtime.state !== "spotlighting" || !runtime.activeEl) return;
      var step = runtime.steps[runtime.index];
      if (!step) return;
      if (!isElementVisible(runtime.activeEl)) return;
      var hole = computeHoleRect(runtime.activeEl, step);
      runtime.currentRect = hole;
      runtime.targetRect = hole;
      applyHoleRect(hole);
      setShields(hole, Boolean(step.interactive));
      positionPopover(hole, step.placement);
    });
  }

  function attachListeners() {
    global.addEventListener("resize", scheduleTrackUpdate, { passive: true });
    global.addEventListener("orientationchange", scheduleTrackUpdate, { passive: true });
    global.addEventListener("scroll", scheduleTrackUpdate, { capture: true, passive: true });
    document.addEventListener("keydown", handleKeyDown, true);
  }

  function detachListeners() {
    global.removeEventListener("resize", scheduleTrackUpdate);
    global.removeEventListener("orientationchange", scheduleTrackUpdate);
    global.removeEventListener("scroll", scheduleTrackUpdate, true);
    document.removeEventListener("keydown", handleKeyDown, true);
    if (runtime.resizeObserver) {
      runtime.resizeObserver.disconnect();
      runtime.resizeObserver = null;
    }
    if (runtime.trackingRaf) {
      global.cancelAnimationFrame(runtime.trackingRaf);
      runtime.trackingRaf = null;
    }
    if (runtime.morphRaf) {
      global.cancelAnimationFrame(runtime.morphRaf);
      runtime.morphRaf = null;
    }
  }

  function getFocusableInPopover() {
    if (!ui) return [];
    return Array.prototype.slice.call(
      ui.pop.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])')
    );
  }

  function handleKeyDown(ev) {
    if (runtime.state === "idle") return;
    var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
    var activeStep = runtime.steps[runtime.index];
    var interactingInsideTarget = Boolean(
      activeStep && activeStep.interactive && runtime.activeEl && runtime.activeEl.contains(ev.target)
    );

    if (ev.key === "Escape") {
      ev.preventDefault();
      stop("skipped");
      return;
    }
    if (interactingInsideTarget && (ev.key === "ArrowLeft" || ev.key === "ArrowRight" || ev.key === "Enter")) {
      return;
    }
    if (ev.key === "ArrowRight") {
      ev.preventDefault();
      if (runtime.index >= runtime.steps.length - 1) stop("completed");
      else goToStep(runtime.index + 1, 1);
      return;
    }
    if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      if (runtime.index > 0) goToStep(runtime.index - 1, -1);
      return;
    }
    if (ev.key === "Enter" && tag !== "button" && tag !== "input" && tag !== "select" && tag !== "textarea") {
      ev.preventDefault();
      if (runtime.index >= runtime.steps.length - 1) stop("completed");
      else goToStep(runtime.index + 1, 1);
      return;
    }
    if (ev.key === "Tab" && !interactingInsideTarget) {
      var list = getFocusableInPopover();
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  }

  async function goToStep(nextIndex, dir) {
    if (!runtime.def) return;
    var direction = dir || 1;
    var myRun = ++runtime.runId;
    var idx = nextIndex;

    while (idx >= 0 && idx < runtime.steps.length) {
      runtime.state = "awaiting_target";
      var step = runtime.steps[idx];

      if (typeof step.when === "function") {
        var allowed = true;
        try {
          allowed = Boolean(step.when(runtime.ctx));
        } catch (_) {
          allowed = false;
        }
        if (!allowed) {
          runtime.steps.splice(idx, 1);
          if (direction < 0) idx -= 1;
          continue;
        }
      }

      if (typeof step.beforeEnter === "function") {
        try {
          await Promise.resolve(step.beforeEnter(runtime.ctx));
        } catch (_) {}
        if (runtime.runId !== myRun) return;
      }

      var el = await waitForTarget(step, myRun);
      if (runtime.runId !== myRun) return;

      if (!el) {
        runtime.steps.splice(idx, 1);
        if (direction < 0) idx -= 1;
        continue;
      }

      runtime.state = "scrolling";
      runtime.activeEl = el;
      await scrollTargetIntoSafeView(el, myRun);
      if (runtime.runId !== myRun) return;

      runtime.index = idx;
      runtime.state = "spotlighting";
      ensureUi();
      renderStepContent(step, idx, runtime.steps.length);

      var hole = computeHoleRect(el, step);
      runtime.targetRect = hole;
      setShields(hole, Boolean(step.interactive));
      animateHoleTo(hole, myRun);
      ui.pop.classList.add("is-entering");
      positionPopover(hole, step.placement);

      if (runtime.resizeObserver) runtime.resizeObserver.disconnect();
      if (global.ResizeObserver) {
        runtime.resizeObserver = new global.ResizeObserver(scheduleTrackUpdate);
        runtime.resizeObserver.observe(el);
      }

      global.requestAnimationFrame(function () {
        if (runtime.runId !== myRun || !ui) return;
        ui.pop.classList.remove("is-entering");
        positionPopover(computeHoleRect(el, step), step.placement);
        try {
          ui.nextBtn.focus({ preventScroll: true });
        } catch (_) {}
      });
      return;
    }

    if (runtime.steps.length === 0) {
      stop("dismissed");
    } else if (idx >= runtime.steps.length) {
      stop("completed");
    }
  }

  function register(tourKey, definition) {
    if (!tourKey || !definition || !Array.isArray(definition.steps)) return;
    registry[tourKey] = definition;
  }

  function start(tourKey, opts) {
    var def = registry[tourKey];
    if (!def) return false;
    var options = opts || {};
    var ctx = options.ctx || {};

    if (typeof def.isBlocked === "function" && def.isBlocked(ctx)) {
      if (options.manual) showToast(t(def.blockedKey || "tour_blocked_exam"));
      return false;
    }

    if (runtime.state !== "idle") {
      detachListeners();
    }

    ensureUi();
    runtime.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    runtime.tourKey = tourKey;
    runtime.def = def;
    runtime.ctx = ctx;
    runtime.steps = def.steps.slice();
    runtime.index = 0;
    runtime.currentRect = null;
    runtime.activeEl = null;

    var st = loadLocalState();
    var item = st.items[tourKey];
    ui.dontShowCb.checked = Boolean(item && item.dontShowAgain);
    ui.root.removeAttribute("hidden");
    global.requestAnimationFrame(function () {
      if (ui) ui.root.classList.add("is-visible");
    });

    attachListeners();
    goToStep(0, 1);
    return true;
  }

  function stop(reason, opts) {
    var options = opts || {};
    var prevKey = runtime.tourKey;
    var prevFocus = runtime.previousFocus;
    var dontShow = options.dontShowAgain !== undefined
      ? Boolean(options.dontShowAgain)
      : Boolean(ui && ui.dontShowCb && ui.dontShowCb.checked);

    runtime.runId += 1;
    runtime.state = "idle";
    runtime.activeEl = null;
    detachListeners();

    if (ui) {
      ui.root.classList.remove("is-visible");
      ui.root.setAttribute("hidden", "");
      ui.arrow.classList.add("is-hidden");
    }

    if (prevKey && (reason === "completed" || reason === "skipped")) {
      markTour(prevKey, reason, { dontShowAgain: reason === "completed" ? true : dontShow });
    }

    if (prevFocus && document.body.contains(prevFocus) && typeof prevFocus.focus === "function") {
      try {
        prevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    runtime.tourKey = null;
    runtime.def = null;
    runtime.steps = [];
  }

  function shouldAutoStart(tourKey, ctx) {
    var def = registry[tourKey];
    if (!def) return false;
    if (typeof def.isBlocked === "function" && def.isBlocked(ctx)) return false;
    var st = loadLocalState();
    if (!st.autoEnabled) return false;
    var item = st.items[tourKey];
    if (!item) return true;
    var defVer = Number.isInteger(def.version) ? def.version : 1;
    if (item.dontShowAgain) return false;
    if (item.status === "completed" && item.version >= defVer) return false;
    if (item.status === "skipped" && item.version >= defVer) return false;
    return true;
  }

  function maybeAutoStart(tourKey, opts) {
    var options = opts || {};
    var delayMs = typeof options.delayMs === "number" ? options.delayMs : 450;
    var ctx = options.ctx || {};
    setTimeout(function () {
      if (runtime.state !== "idle") return;
      if (typeof options.guard === "function" && !options.guard()) return;
      syncFromServer().then(function () {
        if (runtime.state !== "idle") return;
        if (typeof options.guard === "function" && !options.guard()) return;
        if (shouldAutoStart(tourKey, ctx)) {
          start(tourKey, { manual: false, ctx: ctx });
        }
      });
    }, delayMs);
  }

  function refreshLanguage() {
    if (runtime.state === "idle" || !ui || !runtime.steps[runtime.index]) return;
    var step = runtime.steps[runtime.index];
    renderStepContent(step, runtime.index, runtime.steps.length);
    if (runtime.activeEl && isElementVisible(runtime.activeEl)) {
      var hole = computeHoleRect(runtime.activeEl, step);
      positionPopover(hole, step.placement);
    }
  }

  global.addEventListener("sim:langchange", refreshLanguage);

  var activeKeyResolver = null;

  document.addEventListener("click", function (ev) {
    var target = ev.target;
    if (!target || typeof target.closest !== "function") return;
    var btn = target.closest("[data-tour-launch]");
    if (!btn) return;
    var key = btn.getAttribute("data-tour-launch");
    if (key === "active" && typeof activeKeyResolver === "function") {
      key = activeKeyResolver();
    }
    if (key && registry[key]) {
      ev.preventDefault();
      start(key, { manual: true });
    }
  });

  global.DidakTour = {
    register: register,
    setActiveKeyResolver: function (fn) { activeKeyResolver = typeof fn === "function" ? fn : null; },
    start: start,
    stop: stop,
    maybeAutoStart: maybeAutoStart,
    shouldAutoStart: shouldAutoStart,
    refreshLanguage: refreshLanguage,
    getState: loadLocalState,
    syncFromServer: syncFromServer,
    setAutoEnabled: setAutoEnabled,
    markTour: markTour,
    resetTour: resetTour,
    isActive: function () { return runtime.state !== "idle"; },
    getActiveKey: function () { return runtime.tourKey; },
    getTourKeys: function () { return KNOWN_KEYS.slice(); },
    t: t,
    showToast: showToast,
  };
})(window);
