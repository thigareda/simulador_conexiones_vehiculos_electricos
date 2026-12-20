/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Motor ligero de animaciones didácticas para el Wiki Didaktikos.
 * 100 % compatible con file:// y CSP script-src 'self'.
 */
(function (global) {
  "use strict";

  var REGISTRY = {};
  var ACTIVE = [];
  var OBSERVER = null;
  var REDUCED = !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function t(key, fallback) {
    if (global.I18N && typeof global.I18N.t === "function") {
      var val = global.I18N.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function register(id, def) {
    REGISTRY[id] = def;
  }

  function ensureObserver() {
    if (OBSERVER || typeof IntersectionObserver !== "function") return OBSERVER;
    OBSERVER = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var inst = entry.target._ddkAnimInst;
        if (!inst) return;
        inst.inView = entry.isIntersecting;
        inst.syncPlayState();
      });
    }, { threshold: 0.08 });
    return OBSERVER;
  }

  function unmountAll() {
    for (var i = 0; i < ACTIVE.length; i++) {
      var inst = ACTIVE[i];
      if (inst.rafId) cancelAnimationFrame(inst.rafId);
      if (inst.timerId) clearInterval(inst.timerId);
      if (OBSERVER && inst.el) OBSERVER.unobserve(inst.el);
      if (typeof inst.cleanup === "function") inst.cleanup();
    }
    ACTIVE = [];
  }

  function mountSlot(slot) {
    var id = slot.getAttribute("data-anim-id");
    var caption = slot.getAttribute("data-anim-caption") || "";
    var def = REGISTRY[id];
    if (!def) {
      slot.textContent = "Animación no registrada: " + id;
      return;
    }

    var state = {
      paused: REDUCED,
      inView: true,
      speed: 1,
      mode: def.modes && def.modes.length ? def.modes[0].id : "default",
      values: {}
    };
    if (def.sliders) {
      def.sliders.forEach(function (s) { state.values[s.id] = s.value; });
    }

    var card = document.createElement("figure");
    card.className = "ddk-anim" + (state.paused ? " is-paused" : "");
    card.setAttribute("role", "figure");
    card.setAttribute("aria-label", def.title || caption || id);

    var head = document.createElement("div");
    head.className = "ddk-anim-head";
    var titleEl = document.createElement("h4");
    titleEl.className = "ddk-anim-title";
    titleEl.textContent = def.title || id;

    var ctrl = document.createElement("div");
    ctrl.className = "ddk-anim-controls";

    var playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "ddk-anim-btn";
    function updatePlayBtn() {
      playBtn.textContent = state.paused ? "▶ " + t("wiki_anim_play", "Reproducir") : "⏸ " + t("wiki_anim_pause", "Pausar");
    }
    updatePlayBtn();

    var speedBtn = document.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "ddk-anim-btn";
    speedBtn.textContent = "1×";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ddk-anim-btn";
    resetBtn.textContent = "↺ " + t("wiki_anim_reset", "Reiniciar");

    ctrl.appendChild(playBtn);
    ctrl.appendChild(speedBtn);
    ctrl.appendChild(resetBtn);
    head.appendChild(titleEl);
    head.appendChild(ctrl);
    card.appendChild(head);

    var modeButtons = [];
    if (def.modes && def.modes.length) {
      var modesBar = document.createElement("div");
      modesBar.className = "ddk-anim-modes";
      def.modes.forEach(function (m, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "ddk-anim-btn" + (idx === 0 ? " is-active" : "");
        b.textContent = m.label;
        b.addEventListener("click", function () {
          state.mode = m.id;
          modeButtons.forEach(function (x) { x.classList.remove("is-active"); });
          b.classList.add("is-active");
          if (typeof inst.onUpdate === "function") inst.onUpdate(state);
        });
        modeButtons.push(b);
        modesBar.appendChild(b);
      });
      card.appendChild(modesBar);
    }

    var stage = document.createElement("div");
    stage.className = "ddk-anim-stage";
    card.appendChild(stage);

    if (def.sliders && def.sliders.length) {
      var slidersBar = document.createElement("div");
      slidersBar.className = "ddk-anim-sliders";
      def.sliders.forEach(function (s) {
        var lbl = document.createElement("label");
        lbl.className = "ddk-anim-slider-label";
        var txt = document.createElement("span");
        txt.textContent = s.label + ": ";
        var valSpan = document.createElement("strong");
        valSpan.textContent = String(s.value) + (s.unit || "");
        var inp = document.createElement("input");
        inp.type = "range";
        inp.min = String(s.min);
        inp.max = String(s.max);
        inp.step = String(s.step || 1);
        inp.value = String(s.value);
        inp.addEventListener("input", function () {
          state.values[s.id] = Number(inp.value);
          valSpan.textContent = inp.value + (s.unit || "");
          if (typeof inst.onUpdate === "function") inst.onUpdate(state);
        });
        lbl.appendChild(txt);
        lbl.appendChild(inp);
        lbl.appendChild(valSpan);
        slidersBar.appendChild(lbl);
      });
      card.appendChild(slidersBar);
    }

    var foot = document.createElement("figcaption");
    foot.className = "ddk-anim-foot";
    var capSpan = document.createElement("span");
    capSpan.textContent = caption || def.subtitle || "";
    foot.appendChild(capSpan);

    if (def.legend && def.legend.length) {
      var leg = document.createElement("div");
      leg.className = "ddk-anim-legend";
      def.legend.forEach(function (item) {
        var sp = document.createElement("span");
        sp.className = "ddk-anim-legend-item";
        var dot = document.createElement("span");
        dot.className = "ddk-anim-dot";
        dot.style.background = item.color;
        sp.appendChild(dot);
        sp.appendChild(document.createTextNode(item.label));
        leg.appendChild(sp);
      });
      foot.appendChild(leg);
    }
    card.appendChild(foot);

    slot.innerHTML = "";
    slot.appendChild(card);

    var inst = {
      el: card,
      rafId: 0,
      timerId: 0,
      inView: true,
      onUpdate: null,
      onReset: null,
      cleanup: null,
      syncPlayState: function () {
        var shouldPause = state.paused || !inst.inView;
        card.classList.toggle("is-paused", shouldPause);
      }
    };
    card._ddkAnimInst = inst;

    playBtn.addEventListener("click", function () {
      state.paused = !state.paused;
      updatePlayBtn();
      inst.syncPlayState();
    });

    speedBtn.addEventListener("click", function () {
      var speeds = [0.5, 1, 2];
      var next = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length];
      state.speed = next;
      speedBtn.textContent = next + "×";
      card.style.setProperty("--anim-speed", String(next));
    });

    resetBtn.addEventListener("click", function () {
      if (typeof inst.onReset === "function") inst.onReset(state);
      if (typeof inst.onUpdate === "function") inst.onUpdate(state);
    });

    var api = {
      setUpdate: function (fn) { inst.onUpdate = fn; },
      setReset: function (fn) { inst.onReset = fn; },
      setCleanup: function (fn) { inst.cleanup = fn; },
      loop: function (drawFn) {
        var last = performance.now();
        function frame(now) {
          var dt = Math.min(0.05, (now - last) / 1000) * state.speed;
          last = now;
          if (!state.paused && inst.inView) {
            drawFn(dt, state);
          }
          inst.rafId = requestAnimationFrame(frame);
        }
        drawFn(0, state);
        inst.rafId = requestAnimationFrame(frame);
      }
    };

    def.mount(stage, state, api);
    var obs = ensureObserver();
    if (obs) obs.observe(card);
    ACTIVE.push(inst);
  }

  function mountAll(rootEl) {
    unmountAll();
    var scope = rootEl || document;
    var slots = scope.querySelectorAll(".wiki-anim-slot[data-anim-id]");
    for (var i = 0; i < slots.length; i++) {
      mountSlot(slots[i]);
    }
  }

  global.WikiAnim = {
    register: register,
    mountAll: mountAll,
    unmountAll: unmountAll
  };
})(window);
