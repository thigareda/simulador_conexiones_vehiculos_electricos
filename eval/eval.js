/**
 * Evaluación de Electromovilidad · Motor (100 % Banco y Calificación en Servidor)
 * ---------------------------------------------------------------------------
 * Requisitos implementados:
 *   · Banco de conceptos, preguntas y plantillas dinámicas alojado en el servidor.
 *   · El cliente solo recibe enunciados y opciones (sin `correctIndex` ni `why`).
 *   · 60 % opción múltiple · 20 % caso · 20 % dinámicas (6 + 2 + 2) generado por
 *     el servidor con PRNG sembrado criptográficamente y congelado en MariaDB.
 *   · Una pregunta a la vez, sin retroceder, 16 s por pregunta y tope 2:45.
 *   · Copiar/pegar, menú contextual y selección bloqueados durante el examen.
 *   · Cambio de pestaña detectado y auditado en servidor; a la segunda infracción
 *     el intento se anula automáticamente en MariaDB.
 *   · Calificación y revisión detallada solo disponibles vía API tras `releaseAt`.
 */
(function () {
  "use strict";

  var C = window.EVAL_CONFIG || {};
  var CONCEPTS = [];
  var BANK_STATS = { conceptsCount: 0, totalBankCount: 0 };
  var EXAM_META = {
    questionCount: C.questionCount || 10,
    secondsPerQuestion: C.secondsPerQuestion || 16,
    totalSeconds: C.totalSeconds || 165,
    maxInfractions: C.maxInfractions || 2,
    releaseAt: C.releaseAt || ""
  };
  var SERVER_RELEASED = false;
  var ATTEMPTS = [];
  var CLOCK_OFFSET_MS = 0;

  var VIEW = "intro";
  var current = null;          // intento en curso (sin correctIndex)
  var timerId = null;
  var submitting = false;
  var starting = false;
  var lastRecord = null;
  var lastReview = null;

  /* ------------------------------------------------------------- utilidades */

  function t(key) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (window.I18N && typeof window.I18N.t === "function") {
      return window.I18N.t.apply(window.I18N, [key].concat(args));
    }
    return key;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function node(id) {
    return document.getElementById(id);
  }

  function nowServerMs() {
    return Date.now() + CLOCK_OFFSET_MS;
  }

  function syncServerClock(serverNowIso) {
    if (!serverNowIso) return;
    var parsed = Date.parse(serverNowIso);
    if (isFinite(parsed)) {
      CLOCK_OFFSET_MS = parsed - Date.now();
    }
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function mmss(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
  }

  function formatDate(ts) {
    if (!ts) return "—";
    try {
      return new Date(ts).toLocaleString(window.I18N ? window.I18N.currentLang : "es", {
        dateStyle: "medium", timeStyle: "short"
      });
    } catch (_) {
      return String(ts);
    }
  }

  function formatRelease() {
    var rel = EXAM_META.releaseAt || C.releaseAt;
    var release = Date.parse(rel);
    if (!isFinite(release)) return rel || "—";
    return formatDate(release);
  }

  function released() {
    if (SERVER_RELEASED) return true;
    var release = Date.parse(EXAM_META.releaseAt || C.releaseAt);
    return isFinite(release) && nowServerMs() >= release;
  }

  function clearLegacyLocalEvalCache() {
    try {
      if (C.currentKey) localStorage.removeItem(C.currentKey);
      if (C.attemptsKey) localStorage.removeItem(C.attemptsKey);
    } catch (_) {}
  }

  /* --------------------------------------------------------------- API */

  function hydrateActiveAttempt(payload) {
    syncServerClock(payload.serverNow);
    var startedMs = Date.parse(payload.startedAt) || nowServerMs();
    var deadlineMs = Date.parse(payload.deadlineAt) || (startedMs + (EXAM_META.totalSeconds || 165) * 1000);
    var questions = Array.isArray(payload.questions) ? payload.questions : [];
    var answers = Array.isArray(payload.answers) && payload.answers.length === questions.length
      ? payload.answers.slice()
      : new Array(questions.length).fill(null);

    return {
      id: payload.attemptCode,
      bankVersion: payload.bankVersion || "1.0",
      examMode: payload.examMode || "graded_exam",
      streak: 0,
      startedAt: startedMs,
      deadline: deadlineMs,
      questionStartedAt: nowServerMs(),
      index: Math.max(0, Math.min(Number(payload.currentIndex || 0), Math.max(0, questions.length - 1))),
      answers: answers,
      infractions: Number(payload.infractionsCount || 0),
      maxInfractions: Number(payload.maxInfractions || EXAM_META.maxInfractions || 2),
      secondsPerQuestion: Number(payload.secondsPerQuestion || EXAM_META.secondsPerQuestion || 16),
      questions: questions
    };
  }

  function loadBootstrap() {
    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      return Promise.resolve({ ok: false, offline: true });
    }
    return window.DidakApi.get("eval/bootstrap").then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) {
        return { ok: false, status: res ? res.status : 0, error: (res && res.data && res.data.error) || "bootstrap_failed" };
      }
      var d = res.data;
      syncServerClock(d.serverNow);
      CONCEPTS = Array.isArray(d.concepts) ? d.concepts : [];
      BANK_STATS = d.bankStats || { conceptsCount: CONCEPTS.length, totalBankCount: 0 };
      if (d.exam) {
        EXAM_META = {
          questionCount: Number(d.exam.questionCount || C.questionCount || 10),
          secondsPerQuestion: Number(d.exam.secondsPerQuestion || C.secondsPerQuestion || 16),
          totalSeconds: Number(d.exam.totalSeconds || C.totalSeconds || 165),
          maxInfractions: Number(d.exam.maxInfractions || C.maxInfractions || 2),
          releaseAt: d.exam.releaseAt || C.releaseAt || ""
        };
      }
      SERVER_RELEASED = Boolean(d.isReleased);
      ATTEMPTS = Array.isArray(d.attempts) ? d.attempts : [];
      return { ok: true, activeAttempt: d.activeAttempt || null };
    });
  }

  /* --------------------------------------------------------------- vistas */

  function app() {
    return node("eval_app");
  }

  function renderIntro() {
    VIEW = "intro";
    document.body.classList.remove("eval-locked");
    var attemptCount = ATTEMPTS.length;
    var conceptsByModule = {};
    CONCEPTS.forEach(function (concept) {
      conceptsByModule[concept.module] = conceptsByModule[concept.module] || [];
      conceptsByModule[concept.module].push(concept);
    });

    var moduleTitles = [
      "Conceptos y contexto NEV",
      "Fundamentos de electricidad y electrónica",
      "Modelos NEV",
      "Vehículo completo",
      "Batería de potencia",
      "BMS — gestión de batería",
      "Alta tensión y operación segura",
      "Balanceo de celdas",
      "Vehículos de baja velocidad",
      "Mercado, política y formación"
    ];

    var bankHtml = "";
    for (var m = 1; m <= 10; m++) {
      var concepts = conceptsByModule[m] || [];
      if (!concepts.length) continue;
      bankHtml +=
        '<details class="eval-bank-module">' +
        "<summary><span>" + pad(m) + " · " + esc(moduleTitles[m - 1]) + "</span>" +
        '<span class="eval-bank-count">' + concepts.length + "</span></summary>" +
        '<ul class="eval-bank-list">' +
        concepts.map(function (concept) {
          return "<li><strong>" + esc(concept.term) + ".</strong> " + esc(concept.definition) +
            ' <span class="cite">' + esc(concept.source) + "</span></li>";
        }).join("") +
        "</ul></details>";
    }

    app().innerHTML =
      '<div class="eval-grid">' +
        '<section class="panel eval-hero">' +
          '<span class="section-badge" data-i18n="eval_badge">' + esc(t("eval_badge")) + "</span>" +
          '<h1 class="eval-title">' + esc(t("eval_title")) + "</h1>" +
          '<p class="eval-lead">' + esc(t("eval_desc")) + "</p>" +
          '<div class="eval-stats">' +
            stat(String(BANK_STATS.conceptsCount || CONCEPTS.length), "eval_stat_concepts") +
            stat(String(BANK_STATS.totalBankCount || 0), "eval_stat_questions") +
            stat(mmss((EXAM_META.totalSeconds || 165) * 1000), "eval_stat_time") +
            stat(String(EXAM_META.questionCount || 10), "eval_stat_length") +
          "</div>" +
          '<div class="eval-actions">' +
            '<button type="button" class="site-btn site-btn--play" id="eval_start">' + esc(t("eval_start")) + "</button>" +
            '<a class="site-btn site-btn--ghost site-btn--sm" href="../hub.html">' + esc(t("eval_back_hub")) + "</a>" +
          "</div>" +
          '<p class="eval-release">' + esc(t("eval_release_note", formatRelease())) + "</p>" +
          '<ul class="eval-rules">' + rulesHtml() + "</ul>" +
        "</section>" +
        '<aside class="eval-side">' +
          '<div class="panel eval-side-card">' +
            "<h2>" + esc(t("eval_security_title")) + "</h2>" +
            "<p>" + esc(t("eval_security_body")) + "</p>" +
          "</div>" +
          '<div class="panel eval-side-card">' +
            "<h2>" + esc(t("eval_attempts_title")) + "</h2>" +
            (attemptCount
              ? "<p>" + esc(t("eval_attempts_count", attemptCount)) + "</p>" +
                '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="eval_results">' + esc(t("eval_view_results")) + "</button>"
              : "<p>" + esc(t("eval_no_attempts")) + "</p>") +
          "</div>" +
          '<div class="panel eval-side-card">' +
            "<h2>" + esc(t("eval_concepts_title")) + "</h2>" +
            "<p>" + esc(t("eval_concepts_desc")) + "</p>" +
          "</div>" +
        "</aside>" +
      "</div>" +
      '<details class="panel eval-bank" id="eval_bank">' +
        "<summary>" + esc(t("eval_bank_toggle", CONCEPTS.length)) + "</summary>" +
        '<p class="eval-bank-note">' + esc(t("eval_lang_notice")) + "</p>" +
        bankHtml +
      "</details>";

    node("eval_start").addEventListener("click", startAttempt);
    var resultsBtn = node("eval_results");
    if (resultsBtn) resultsBtn.addEventListener("click", function () { renderResults(); });
  }

  function stat(value, labelKey) {
    return '<div class="eval-stat"><b>' + esc(value) + "</b><span>" + esc(t(labelKey)) + "</span></div>";
  }

  function rulesHtml() {
    var rules = [
      "eval_rule_length",
      "eval_rule_time",
      "eval_rule_oneway",
      "eval_rule_copy",
      "eval_rule_tabs"
    ];
    return rules.map(function (key) { return "<li>" + esc(t(key)) + "</li>"; }).join("");
  }

  function startAttempt() {
    if (current) {
      VIEW = "exam";
      renderExam();
      ensureTimer();
      return;
    }
    if (starting) return;
    starting = true;
    submitting = false;

    var startBtn = node("eval_start");
    if (startBtn) startBtn.disabled = true;

    window.DidakApi.post("eval/attempts", {}).then(function (res) {
      starting = false;
      if (!res || !res.ok || !res.data || !res.data.ok || !Array.isArray(res.data.questions)) {
        if (startBtn) startBtn.disabled = false;
        var errMsg = (res && res.status === 401)
          ? "Tu sesión expiró. Inicia sesión nuevamente para presentar la evaluación."
          : "No se pudo iniciar el examen en el servidor. Intenta de nuevo en unos segundos.";
        toast(errMsg);
        return;
      }
      current = hydrateActiveAttempt(res.data);
      VIEW = "exam";
      renderExam();
      ensureTimer();
    });
  }

  function isV2AnswerComplete(question, val) {
    if (!question.tipo) return val != null;
    if (question.tipo === "multiple_choice" || question.tipo === "negative_choice") {
      return Array.isArray(val) && val.length === 3;
    }
    if (question.tipo === "matching_columns") {
      var left = question.columna_izquierda || [];
      return val && typeof val === "object" && left.every(function (term) { return val[term] !== undefined && val[term] !== null; });
    }
    if (question.tipo === "image_hotspot") {
      return val && typeof val === "object" && typeof val.x === "number" && typeof val.y === "number";
    }
    return typeof val === "string" && val.length > 0;
  }

  function difficultyBadgeHtml(dif) {
    if (dif === "basica" || dif === "basic") {
      return '<span class="eval-diff-badge is-basic">🌱 Calentamiento · Básica</span>';
    }
    if (dif === "avanzada" || dif === "advanced") {
      return '<span class="eval-diff-badge is-advanced">🔥 Reto · Avanzada</span>';
    }
    return '<span class="eval-diff-badge">⚡ Intermedia</span>';
  }

  function renderExamV2Body(question, selected) {
    var tipo = question.tipo;
    var metaHtml = '<div class="eval-v2-meta">' + difficultyBadgeHtml(question.dificultad);
    if (tipo === "negative_choice") {
      metaHtml += '<span class="eval-neg-badge">⚠️ Enunciado en negativo · Selecciona 3 que NO aplican</span>';
    }
    if (tipo === "multiple_choice" || tipo === "negative_choice") {
      var countSel = Array.isArray(selected) ? selected.length : 0;
      metaHtml += '<span class="eval-sel-counter" id="eval_sel_counter" aria-live="polite">' + countSel + ' de 3</span>';
    }
    if (current && current.examMode === "practice" && current.streak > 0) {
      metaHtml += '<span class="eval-streak-badge">🔥 Racha: ' + current.streak + '</span>';
    }
    metaHtml += "</div>";

    var mediaHtml = (question.imagen && tipo !== "image_hotspot")
      ? '<div class="eval-question-media"><img src="' + esc(question.imagen) + '" alt="' + esc(question.imagen_alt || question.enunciado) + '"></div>'
      : "";

    if (tipo === "multiple_choice" || tipo === "negative_choice") {
      var arr = Array.isArray(selected) ? selected : [];
      var optsHtml = (question.opciones || []).map(function (opt, i) {
        var isOn = arr.indexOf(i) !== -1;
        return '<button type="button" class="exam-option' + (isOn ? " is-selected" : "") +
          '" role="checkbox" aria-checked="' + isOn + '" data-index="' + i + '">' +
          '<span class="exam-letter">' + (isOn ? "✓" : String.fromCharCode(65 + i)) + "</span>" +
          '<span class="exam-option-text">' + esc(opt.texto) + "</span></button>";
      }).join("");
      return metaHtml + mediaHtml + '<p class="exam-prompt" id="eval_prompt" tabindex="-1">' + esc(question.enunciado) + "</p>" +
        '<div class="eval-options-v2" id="eval_options">' + optsHtml + "</div>";
    }

    if (tipo === "matching_columns") {
      var mapVal = (selected && typeof selected === "object") ? selected : {};
      var leftHtml = (question.columna_izquierda || []).map(function (term) {
        var assignedIdx = mapVal[term];
        var assignedText = (assignedIdx !== undefined && question.columna_derecha[assignedIdx]) ? question.columna_derecha[assignedIdx] : "Sin asignar (clic o arrastra)";
        return '<button type="button" class="eval-match-term' + (assignedIdx !== undefined ? " is-paired" : "") + '" data-term="' + esc(term) + '">' +
          esc(term) + '<span class="eval-match-assigned">→ ' + esc(assignedText) + "</span></button>";
      }).join("");
      var rightHtml = (question.columna_derecha || []).map(function (item, idx) {
        return '<button type="button" class="eval-match-right" draggable="true" data-ridx="' + idx + '">' +
          (idx + 1) + ". " + esc(item) + "</button>";
      }).join("");
      return metaHtml + mediaHtml + '<p class="exam-prompt" id="eval_prompt" tabindex="-1">' + esc(question.enunciado) + "</p>" +
        '<div class="eval-match-grid" id="eval_match_grid">' +
          '<div class="eval-match-col" id="eval_match_left">' + leftHtml + "</div>" +
          '<div class="eval-match-col" id="eval_match_right">' + rightHtml + "</div>" +
        "</div>";
    }

    if (tipo === "image_hotspot") {
      var hasPin = selected && typeof selected === "object" && typeof selected.x === "number";
      var pinStyle = hasPin ? ' style="left:' + (selected.x * 100).toFixed(2) + "%;top:" + (selected.y * 100).toFixed(2) + '%;"' : ' hidden';
      return metaHtml + '<p class="exam-prompt" id="eval_prompt" tabindex="-1">' + esc(question.enunciado) + "</p>" +
        '<div style="text-align:center;"><div class="eval-hotspot-wrap" id="eval_hotspot_wrap">' +
          '<img src="' + esc(question.imagen) + '" alt="' + esc(question.imagen_alt || question.enunciado) + '" id="eval_hotspot_img">' +
          '<span class="eval-hotspot-pin" id="eval_hotspot_pin"' + pinStyle + "></span>" +
        "</div></div>";
    }

    // scenario_branching
    var decHtml = (question.decisiones || []).map(function (d, i) {
      var isSel = selected === d.id;
      return '<button type="button" class="exam-option' + (isSel ? " is-selected" : "") + '" data-dec-id="' + esc(d.id) + '">' +
        '<span class="exam-letter">' + String.fromCharCode(65 + i) + "</span>" +
        '<span class="exam-option-text">' + esc(d.texto) + "</span></button>";
    }).join("");
    return metaHtml + mediaHtml +
      (question.contexto ? '<div class="eval-scenario-ctx">' + esc(question.contexto) + "</div>" : "") +
      '<p class="exam-prompt" id="eval_prompt" tabindex="-1">' + esc(question.enunciado) + "</p>" +
      '<div class="exam-options" id="eval_options">' + decHtml + "</div>";
  }

  function renderExam() {
    VIEW = "exam";
    document.body.classList.add("eval-locked");
    var a = current;
    if (!a) { renderIntro(); return; }
    var index = a.index;
    var question = a.questions[index];
    if (!question) { submit("finished"); return; }
    var selected = a.answers[index];
    var total = a.questions.length;
    var isV2 = Boolean(question.tipo);
    var infractionLabel = a.infractions
      ? '<span class="eval-infraction">' + esc(t("eval_infractions", a.infractions, a.maxInfractions)) + "</span>"
      : "";
    var readyNext = isV2AnswerComplete(question, selected);

    var cardBodyHtml = isV2
      ? renderExamV2Body(question, selected)
      : ('<p class="exam-prompt" id="eval_prompt" tabindex="-1">' + esc(question.prompt) + "</p>" +
         '<div class="exam-options" id="eval_options" role="radiogroup" aria-labelledby="eval_prompt">' +
           question.options.map(function (option, i) {
             var optText = typeof option === "string" ? option : option.text;
             return '<button type="button" class="exam-option' + (selected === i ? " is-selected" : "") +
               '" role="radio" aria-checked="' + (selected === i) + '" data-index="' + i + '">' +
               '<span class="exam-letter">' + String.fromCharCode(65 + i) + "</span>" +
               '<span class="exam-option-text">' + esc(optText) + "</span></button>";
           }).join("") +
         "</div>");

    app().innerHTML =
      '<div class="exam-shell">' +
        '<div class="exam-head">' +
          '<div class="exam-progress-label">' +
            '<span class="exam-counter">' + esc(t("eval_question_of", index + 1, total)) + "</span>" +
            '<span class="exam-kind">' + esc(kindLabel(question.tipo || question.kind)) + "</span>" +
            infractionLabel +
          "</div>" +
          '<div class="exam-clock">' +
            '<span class="exam-clock-item"><span class="exam-clock-label">' + esc(t("eval_question_time")) +
              '</span><b id="eval_qtime">' + mmss(a.questionStartedAt + a.secondsPerQuestion * 1000 - nowServerMs()) + "</b></span>" +
            '<span class="exam-clock-item"><span class="exam-clock-label">' + esc(t("eval_total_left")) +
              '</span><b id="eval_ttime">' + mmss(a.deadline - nowServerMs()) + "</b></span>" +
          "</div>" +
        "</div>" +
        '<div class="exam-progress"><div class="exam-progress-fill" id="eval_progress"></div></div>' +
        '<section class="exam-card' + (isV2 ? " exam-card--v2" : "") + '">' +
          cardBodyHtml +
          '<div id="eval_practice_fb_box"></div>' +
        "</section>" +
        '<div class="exam-foot">' +
          '<p class="exam-hint">' + esc(t("eval_no_back")) + "</p>" +
          '<div style="display:flex;gap:8px;">' +
            (a.examMode === "practice" && isV2 ? '<button type="button" class="site-btn site-btn--ghost" id="eval_check_practice"' + (readyNext ? "" : " disabled") + '>Comprobar</button>' : "") +
            '<button type="button" class="site-btn site-btn--play eval-next" id="eval_next"' +
              (readyNext ? "" : " disabled") + ">" +
              esc(index + 1 === total ? t("eval_finish") : t("eval_next")) + "</button>" +
          "</div>" +
        "</div>" +
      "</div>";

    var next = node("eval_next");
    var practiceBtn = node("eval_check_practice");

    function refreshNextBtn() {
      var ok = isV2AnswerComplete(question, a.answers[a.index]);
      if (next) next.disabled = !ok;
      if (practiceBtn) practiceBtn.disabled = !ok;
    }

    if (!isV2) {
      var options = node("eval_options");
      options.addEventListener("click", function (event) {
        var button = event.target.closest(".exam-option");
        if (!button) return;
        var chosen = Number(button.getAttribute("data-index"));
        a.answers[a.index] = chosen;
        options.querySelectorAll(".exam-option").forEach(function (item) {
          var active = Number(item.getAttribute("data-index")) === chosen;
          item.classList.toggle("is-selected", active);
          item.setAttribute("aria-checked", String(active));
        });
        refreshNextBtn();
      });
    } else if (question.tipo === "multiple_choice" || question.tipo === "negative_choice") {
      var optsBox = node("eval_options");
      optsBox.addEventListener("click", function (event) {
        var button = event.target.closest(".exam-option");
        if (!button) return;
        var idx = Number(button.getAttribute("data-index"));
        var arr = Array.isArray(a.answers[a.index]) ? a.answers[a.index].slice() : [];
        var pos = arr.indexOf(idx);
        if (pos !== -1) {
          arr.splice(pos, 1);
        } else if (arr.length < 3) {
          arr.push(idx);
        } else {
          return; // Bloquea la 4ta selección
        }
        a.answers[a.index] = arr;
        optsBox.querySelectorAll(".exam-option").forEach(function (item) {
          var i = Number(item.getAttribute("data-index"));
          var on = arr.indexOf(i) !== -1;
          item.classList.toggle("is-selected", on);
          item.setAttribute("aria-checked", String(on));
          var letter = item.querySelector(".exam-letter");
          if (letter) letter.textContent = on ? "✓" : String.fromCharCode(65 + i);
        });
        var cnt = node("eval_sel_counter");
        if (cnt) cnt.textContent = arr.length + " de 3";
        refreshNextBtn();
      });
    } else if (question.tipo === "matching_columns") {
      var activeTerm = null;
      var leftBox = node("eval_match_left");
      var rightBox = node("eval_match_right");
      if (!a.answers[a.index] || typeof a.answers[a.index] !== "object") a.answers[a.index] = {};

      function assignPair(term, ridx) {
        a.answers[a.index][term] = Number(ridx);
        var termBtn = leftBox.querySelector('[data-term="' + CSS.escape(term) + '"]');
        if (termBtn) {
          termBtn.classList.add("is-paired");
          termBtn.classList.remove("is-active");
          var span = termBtn.querySelector(".eval-match-assigned");
          if (span) span.textContent = "→ " + (question.columna_derecha[ridx] || "");
        }
        activeTerm = null;
        refreshNextBtn();
      }

      leftBox.addEventListener("click", function (e) {
        var btn = e.target.closest(".eval-match-term");
        if (!btn) return;
        leftBox.querySelectorAll(".eval-match-term").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        activeTerm = btn.getAttribute("data-term");
      });
      rightBox.addEventListener("click", function (e) {
        var btn = e.target.closest(".eval-match-right");
        if (!btn || !activeTerm) return;
        assignPair(activeTerm, Number(btn.getAttribute("data-ridx")));
      });
      rightBox.addEventListener("dragstart", function (e) {
        var btn = e.target.closest(".eval-match-right");
        if (btn && e.dataTransfer) e.dataTransfer.setData("text/plain", btn.getAttribute("data-ridx"));
      });
      leftBox.addEventListener("dragover", function (e) { e.preventDefault(); });
      leftBox.addEventListener("drop", function (e) {
        e.preventDefault();
        var btn = e.target.closest(".eval-match-term");
        if (!btn || !e.dataTransfer) return;
        assignPair(btn.getAttribute("data-term"), Number(e.dataTransfer.getData("text/plain")));
      });
    } else if (question.tipo === "image_hotspot") {
      var wrap = node("eval_hotspot_wrap");
      var pin = node("eval_hotspot_pin");
      wrap.addEventListener("click", function (e) {
        var rect = wrap.getBoundingClientRect();
        var x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        var y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        a.answers[a.index] = { x: Number(x.toFixed(4)), y: Number(y.toFixed(4)) };
        if (pin) {
          pin.hidden = false;
          pin.style.left = (x * 100).toFixed(2) + "%";
          pin.style.top = (y * 100).toFixed(2) + "%";
        }
        refreshNextBtn();
      });
    } else if (question.tipo === "scenario_branching") {
      var decBox = node("eval_options");
      decBox.addEventListener("click", function (e) {
        var btn = e.target.closest(".exam-option");
        if (!btn) return;
        var decId = btn.getAttribute("data-dec-id");
        a.answers[a.index] = decId;
        decBox.querySelectorAll(".exam-option").forEach(function (item) {
          item.classList.toggle("is-selected", item.getAttribute("data-dec-id") === decId);
        });
        refreshNextBtn();
      });
    }

    if (practiceBtn) {
      practiceBtn.addEventListener("click", function () {
        practiceBtn.disabled = true;
        window.DidakApi.post("eval/attempts/" + encodeURIComponent(a.id) + "/check-item", {
          questionOrder: a.index,
          answer: a.answers[a.index]
        }).then(function (res) {
          var fbBox = node("eval_practice_fb_box");
          if (!res || !res.ok || !res.data || !res.data.ok || !fbBox) return;
          var d = res.data;
          a.streak = d.isCorrect ? (a.streak + 1) : 0;
          fbBox.innerHTML =
            '<div class="eval-practice-fb' + (d.isCorrect ? "" : " is-wrong") + '">' +
              "<strong>" + (d.isCorrect ? "✅ ¡Correcto!" : "💡 Retroalimentación") + " (" + Math.round(d.score * 100) + "%)</strong><br>" +
              (d.consequence ? "<p>" + esc(d.consequence) + "</p>" : "") +
              "<p>" + esc(d.feedback) + " <span class=\"cite\">" + esc(d.source) + "</span></p>" +
            "</div>";
        });
      });
    }

    node("eval_next").addEventListener("click", function () { advance("answered"); });
    node("eval_prompt").focus({ preventScroll: true });
    updateTimers();
  }

  function kindLabel(kind) {
    if (kind === "multiple_choice") return "Opción múltiple (3/10)";
    if (kind === "negative_choice") return "Negativo estratégico (3/10)";
    if (kind === "matching_columns") return "Relacionar columnas";
    if (kind === "image_hotspot") return "Zona en imagen";
    if (kind === "scenario_branching") return "Micro-escenario";
    if (kind === "case") return t("eval_kind_case");
    if (kind === "dynamic") return t("eval_kind_dynamic");
    return t("eval_kind_mc");
  }

  function updateTimers() {
    if (VIEW !== "exam" || !current) return;
    var now = nowServerMs();
    var totalLeft = current.deadline - now;
    var qLeft = current.questionStartedAt + current.secondsPerQuestion * 1000 - now;
    var ttime = node("eval_ttime");
    var qtime = node("eval_qtime");
    var progress = node("eval_progress");
    if (ttime) ttime.textContent = mmss(totalLeft);
    if (qtime) {
      qtime.textContent = mmss(qLeft);
      qtime.classList.toggle("is-low", qLeft <= 5000);
    }
    if (progress) {
      var done = (current.index + (current.answers[current.index] == null ? 0 : 1)) / current.questions.length;
      progress.style.width = Math.max(0, Math.min(100, done * 100)) + "%";
    }
    if (totalLeft <= 0) {
      submit("timeout");
      return;
    }
    if (qLeft <= 0) {
      advance("timeout");
    }
  }

  function ensureTimer() {
    if (timerId) return;
    timerId = window.setInterval(updateTimers, 250);
  }

  function stopTimer() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function advance(reason) {
    if (!current || VIEW !== "exam") return;
    var answeredOrder = current.index;
    if (reason === "timeout" && current.answers[answeredOrder] == null) {
      current.answers[answeredOrder] = null;
    }
    var selectedValue = current.answers[answeredOrder];
    var isLast = answeredOrder + 1 >= current.questions.length;

    if (!isLast && window.DidakApi && window.DidakApi.isHttpOrigin()) {
      window.DidakApi.post("eval/attempts/" + encodeURIComponent(current.id) + "/answer", {
        questionOrder: answeredOrder,
        selectedIndex: typeof selectedValue === "number" ? selectedValue : null,
        answer: selectedValue,
        advance: true
      });
    }

    if (isLast) {
      submit("finished");
      return;
    }
    current.index += 1;
    current.questionStartedAt = nowServerMs();
    renderExam();
  }

  /* -------------------------------------------------------------- envío */

  function submit(reason) {
    if (!current || submitting) return;
    submitting = true;
    stopTimer();
    document.body.classList.remove("eval-locked");
    var a = current;
    var invalidated = a.infractions >= a.maxInfractions || reason === "violation";

    window.DidakApi.post("eval/attempts/" + encodeURIComponent(a.id) + "/submit", {
      answers: a.answers,
      infractions: a.infractions,
      invalidated: invalidated,
      reason: reason
    }).then(function (res) {
      var d = (res && res.ok && res.data && res.data.ok) ? res.data : null;
      var record = {
        attemptCode: d ? d.attemptCode : a.id,
        status: d ? d.status : (invalidated ? "voided_by_infractions" : "submitted"),
        invalidated: d ? Boolean(d.invalidated) : invalidated,
        totalQuestions: d ? Number(d.totalQuestions) : a.questions.length,
        infractionsCount: d ? Number(d.infractionsCount) : a.infractions,
        startedAt: d ? d.startedAt : new Date(a.startedAt).toISOString(),
        finishedAt: d ? d.finishedAt : new Date(nowServerMs()).toISOString(),
        durationMs: d ? Number(d.durationMs) : Math.max(0, nowServerMs() - a.startedAt),
        released: d ? Boolean(d.released) : released(),
        correctCount: d ? d.correctCount : null,
        scorePct: d ? d.scorePct : null
      };
      ATTEMPTS.unshift(record);
      lastRecord = record;
      current = null;
      submitting = false;
      renderReceipt(record);
    });
  }

  function renderReceipt(record) {
    VIEW = "receipt";
    var isReleased = Boolean(record.released) || released();
    var passedConfetti = (isReleased && !record.invalidated && Number(record.scorePct || 0) >= 70)
      ? '<div class="eval-confetti-burst" aria-hidden="true">🎉 ⚡ 🏆 ⚡ 🎉</div>'
      : "";
    var body =
      '<div class="panel eval-receipt">' +
        passedConfetti +
        '<span class="section-badge">' + esc(t("eval_submitted")) + "</span>" +
        '<h1 class="eval-title">' + esc(record.invalidated ? t("eval_invalidated_title") : t("eval_submitted_title")) + "</h1>" +
        '<p class="eval-lead">' + esc(record.invalidated ? t("eval_invalidated_body") : t("eval_submitted_body")) + "</p>" +
        '<dl class="eval-receipt-list">' +
          "<div><dt>" + esc(t("eval_receipt_id")) + "</dt><dd>" + esc(record.attemptCode) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_date")) + "</dt><dd>" + esc(formatDate(record.finishedAt)) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_time")) + "</dt><dd>" + esc(mmss(record.durationMs)) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_questions")) + "</dt><dd>" + esc(record.totalQuestions) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_infractions")) + "</dt><dd>" + esc(record.infractionsCount) + "</dd></div>" +
          (isReleased
            ? "<div><dt>" + esc(t("eval_receipt_score")) + "</dt><dd>" +
              (record.invalidated ? "—" : esc(record.correctCount) + " / " + esc(record.totalQuestions)) + "</dd></div>"
            : "") +
        "</dl>" +
        (isReleased
          ? '<div class="eval-actions">' +
              '<button type="button" class="site-btn site-btn--play" id="eval_review">' + esc(t("eval_review")) + "</button>" +
              '<button type="button" class="site-btn site-btn--ghost" id="eval_again">' + esc(t("eval_again")) + "</button>" +
            "</div>"
          : '<p class="eval-locked-note">' + esc(t("eval_locked_note", formatRelease())) + "</p>" +
            '<div class="eval-actions">' +
              '<button type="button" class="site-btn site-btn--ghost" id="eval_again">' + esc(t("eval_again")) + "</button>" +
            "</div>") +
        '<p class="eval-back"><a href="../hub.html">' + esc(t("eval_back_hub")) + "</a></p>" +
      "</div>";
    app().innerHTML = body;
    var review = node("eval_review");
    if (review) review.addEventListener("click", function () { openReview(record.attemptCode); });
    var again = node("eval_again");
    if (again) again.addEventListener("click", function () {
      loadBootstrap().then(function () { renderIntro(); });
    });
  }

  function openReview(attemptCode) {
    window.DidakApi.get("eval/attempts/" + encodeURIComponent(attemptCode) + "/review").then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok || !res.data.attempt) {
        toast(t("eval_locked_note", formatRelease()));
        return;
      }
      lastReview = res.data.attempt;
      renderReview(lastReview);
    });
  }

  function renderReview(record) {
    VIEW = "review";
    var items = (record.questions || []).map(function (question, i) {
      var given = question.selectedIndex;
      var isCorrect = Boolean(question.isCorrect);
      return '<article class="review-item ' + (isCorrect ? "is-correct" : "is-wrong") + '">' +
        '<div class="review-head"><span class="review-num">' + (i + 1) + "</span>" +
          '<span class="review-kind">' + esc(kindLabel(question.kind)) + "</span>" +
          '<span class="review-result">' + (given == null ? esc(t("eval_unanswered")) : isCorrect ? "✓" : "✗") + "</span></div>" +
        '<p class="review-prompt">' + esc(question.prompt) + "</p>" +
        '<ul class="review-options">' +
          (question.options || []).map(function (option, oi) {
            var optText = typeof option === "string" ? option : option.text;
            var optWhy = typeof option === "string" ? "" : (option.why || "");
            var tag = oi === question.correctIndex ? t("eval_correct_answer")
              : (oi === given ? t("eval_your_answer") : "");
            return '<li class="' + (oi === question.correctIndex ? "is-right" : "") + (oi === given && !isCorrect ? " is-picked" : "") + '">' +
              (tag ? '<span class="review-tag">' + esc(tag) + "</span>" : "") +
              "<span>" + esc(optText) + "</span>" +
              (optWhy ? "<small>" + esc(optWhy) + "</small>" : "") + "</li>";
          }).join("") +
        "</ul>" +
        '<p class="review-explanation"><strong>' + esc(t("eval_explanation")) + ":</strong> " +
          esc(question.explanation || "") + ' <span class="cite">' + esc(question.source || "") + "</span></p>" +
      "</article>";
    }).join("");

    app().innerHTML =
      '<div class="panel eval-review">' +
        '<div class="eval-review-head">' +
          '<div><span class="section-badge">' + esc(t("eval_review_title")) + "</span>" +
          '<h1 class="eval-title">' + (record.invalidated ? esc(t("eval_invalidated_title")) : esc(record.correctCount) + " / " + esc(record.totalQuestions)) + "</h1>" +
          '<p class="eval-lead">' + esc(t("eval_review_desc", record.attemptCode)) + "</p></div>" +
          '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="eval_back_results">' + esc(t("eval_view_results")) + "</button>" +
        "</div>" +
        items +
      "</div>";
    node("eval_back_results").addEventListener("click", function () { renderResults(); });
  }

  function renderResults() {
    VIEW = "results";
    document.body.classList.remove("eval-locked");
    var isReleased = released();
    var rows = ATTEMPTS.map(function (record) {
      return '<button type="button" class="eval-result-row" data-attempt="' + esc(record.attemptCode) + '">' +
        '<span class="eval-result-id">' + esc(record.attemptCode) + "</span>" +
        '<span class="eval-result-date">' + esc(formatDate(record.finishedAt || record.startedAt)) + "</span>" +
        '<span class="eval-result-score">' +
          (!(record.released || isReleased) ? "🔒" : record.invalidated ? esc(t("eval_invalidated_short")) : esc(record.correctCount) + " / " + esc(record.totalQuestions)) +
        "</span></button>";
    }).join("");

    app().innerHTML =
      '<div class="panel eval-results">' +
        '<div class="eval-review-head">' +
          '<div><span class="section-badge">' + esc(t("eval_results_title")) + "</span>" +
          '<h1 class="eval-title">' + esc(t("eval_attempts_title")) + "</h1>" +
          '<p class="eval-lead">' + esc(isReleased ? t("eval_results_desc") : t("eval_locked_note", formatRelease())) + "</p></div>" +
          '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="eval_results_back">' + esc(t("eval_back")) + "</button>" +
        "</div>" +
        (rows || '<p class="eval-empty">' + esc(t("eval_no_attempts")) + "</p>") +
      "</div>";
    node("eval_results_back").addEventListener("click", renderIntro);
    if (isReleased) {
      app().querySelectorAll(".eval-result-row").forEach(function (row) {
        row.addEventListener("click", function () {
          var code = row.getAttribute("data-attempt");
          if (code) openReview(code);
        });
      });
    }
  }

  /* ------------------------------------------------------- seguridad */

  function toast(message) {
    var existing = document.querySelector(".eval-toast");
    if (existing) existing.remove();
    var box = document.createElement("div");
    box.className = "eval-toast";
    box.textContent = message;
    document.body.appendChild(box);
    window.setTimeout(function () { box.remove(); }, 2200);
  }

  function blockEvent(event) {
    if (VIEW !== "exam") return;
    event.preventDefault();
    toast(t("eval_copy_blocked"));
  }

  function bindSecurity() {
    ["copy", "cut", "paste", "contextmenu", "dragstart", "selectstart"].forEach(function (name) {
      document.addEventListener(name, blockEvent, true);
    });
    document.addEventListener("keydown", function (event) {
      if (VIEW !== "exam") return;
      var key = String(event.key || "").toLowerCase();
      if ((event.ctrlKey || event.metaKey) && ["c", "v", "x", "a", "p", "s"].indexOf(key) !== -1) {
        event.preventDefault();
        toast(t("eval_copy_blocked"));
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (VIEW !== "exam" || !current) return;
      if (document.visibilityState === "hidden") {
        current.infractions += 1;
        var currentOrder = current.index;
        var attemptId = current.id;
        window.DidakApi.post("eval/attempts/" + encodeURIComponent(attemptId) + "/infraction", {
          type: "visibility_hidden",
          questionOrder: currentOrder,
          details: "document.visibilityState === hidden"
        }).then(function (res) {
          if (res && res.ok && res.data && res.data.voided && current && current.id === attemptId) {
            submit("violation");
          }
        });
        if (current.infractions >= current.maxInfractions) {
          submit("violation");
        }
      } else if (current && !submitting) {
        if (current.infractions > 0) {
          toast(t("eval_infractions", current.infractions, current.maxInfractions));
        }
        if (node("eval_ttime")) updateTimers();
      }
    });

    window.addEventListener("beforeunload", function (event) {
      if (VIEW === "exam") {
        event.preventDefault();
        event.returnValue = "";
      }
    });
  }

  /* ------------------------------------------------------------- arranque */

  function boot() {
    if (!node("eval_app")) return;
    clearLegacyLocalEvalCache();
    bindSecurity();

    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      node("eval_app").innerHTML = '<div class="panel eval-error">' +
        esc("La evaluación segura requiere conexión al servidor Didaktikos (HTTPS).") +
        "</div>";
      return;
    }

    loadBootstrap().then(function (res) {
      if (!res.ok) {
        node("eval_app").innerHTML = '<div class="panel eval-error">' +
          esc(res.status === 401
            ? "Inicia sesión para acceder a la evaluación."
            : "No se pudo conectar con el banco de evaluación en el servidor.") +
          "</div>";
        return;
      }
      if (res.activeAttempt) {
        current = hydrateActiveAttempt(res.activeAttempt);
        if (nowServerMs() >= current.deadline) {
          submit("timeout");
        } else {
          VIEW = "exam";
          renderExam();
          ensureTimer();
        }
        return;
      }
      renderIntro();
    });
  }

  window.addEventListener("sim:langchange", function () {
    if (VIEW === "exam" && current) {
      renderExam();
    } else if (VIEW === "intro") {
      renderIntro();
    } else if (VIEW === "receipt" && lastRecord) {
      renderReceipt(lastRecord);
    } else if (VIEW === "results") {
      renderResults();
    } else if (VIEW === "review" && lastReview) {
      renderReview(lastReview);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
