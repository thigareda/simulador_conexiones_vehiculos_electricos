/**
 * Evaluación de Electromovilidad · Motor
 * ---------------------------------------------------------------------------
 * Requisitos implementados:
 *   · Banco grande de conceptos y preguntas; cada intento arma un examen nuevo.
 *   · 60 % opción múltiple · 20 % caso · 20 % dinámicas (6 + 2 + 2).
 *   · Orden de preguntas y de opciones aleatorio (PRNG sembrado por intento).
 *   · Una pregunta a la vez, sin retroceder, 16 s por pregunta y tope 2:45.
 *   · Copiar/pegar, menú contextual y selección bloqueados durante el examen.
 *   · Cambio de pestaña detectado; a la segunda infracción el intento se anula.
 *   · Calificación y respuestas correctas solo a partir de `releaseAt`.
 *
 * La evaluación es local: el banco viaja al cliente. Las medidas anteriores
 * disuaden la copia, pero no pueden impedir que alguien inspeccione el código.
 */
(function () {
  "use strict";

  var C = window.EVAL_CONFIG || {};
  var CONCEPTS = window.EVAL_CONCEPTS || [];
  var BANK = window.EVAL_QUESTIONS || [];
  var DYNAMIC = window.EVAL_DYNAMIC || [];

  var VIEW = "intro";
  var current = null;          // intento en curso
  var renderToken = 0;         // evita callbacks de vistas viejas
  var timerId = null;
  var submitting = false;
  var lastRecord = null;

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

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rng) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function randomSeed() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        return buffer[0] >>> 0;
      }
    } catch (_) {}
    return (Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF)) >>> 0;
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function mmss(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString(window.I18N ? window.I18N.currentLang : "es", {
        dateStyle: "medium", timeStyle: "short"
      });
    } catch (_) {
      return new Date(ts).toISOString();
    }
  }

  function formatRelease() {
    var release = Date.parse(C.releaseAt);
    if (!isFinite(release)) return C.releaseAt || "—";
    return formatDate(release);
  }

  function released() {
    var release = Date.parse(C.releaseAt);
    return isFinite(release) && Date.now() >= release;
  }

  /* -------------------------------------------------------------- almacenaje */

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function getCurrent() {
    var saved = readJSON(C.currentKey, null);
    if (!saved || !saved.questions || !Array.isArray(saved.questions) || !saved.deadline) {
      return null;
    }
    return saved;
  }

  function saveCurrent() {
    if (current) writeJSON(C.currentKey, current);
  }

  function clearCurrent() {
    try { localStorage.removeItem(C.currentKey); } catch (_) {}
  }

  function getAttempts() {
    var list = readJSON(C.attemptsKey, []);
    return Array.isArray(list) ? list : [];
  }

  function storeAttempt(record) {
    var list = getAttempts();
    list.unshift(record);
    writeJSON(C.attemptsKey, list.slice(0, C.maxStoredAttempts || 30));
  }

  /* --------------------------------------------------------------- banco */

  function buildDynamic(template, rng) {
    for (var attempt = 0; attempt < 40; attempt++) {
      var data = template.build(rng);
      var texts = data.options.map(function (o) { return o.text; });
      var correct = data.options.filter(function (o) { return o.correct; }).length;
      if (texts.length === 4 && new Set(texts).size === 4 && correct === 1) {
        return {
          id: template.id,
          kind: "dynamic",
          module: template.module,
          conceptIds: [],
          prompt: data.prompt,
          options: data.options,
          explanation: data.explanation,
          source: data.source || template.source
        };
      }
    }
    throw new Error("No se pudo generar una pregunta dinámica única: " + template.id);
  }

  function freezeQuestion(raw, rng) {
    var options = shuffle(raw.options, rng).map(function (option) {
      return { text: option.text, why: option.why };
    });
    var correctIndex = -1;
    for (var i = 0; i < raw.options.length; i++) {
      if (raw.options[i].correct) {
        var target = raw.options[i].text;
        correctIndex = options.findIndex(function (option) { return option.text === target; });
        break;
      }
    }
    if (correctIndex < 0) throw new Error("Pregunta sin respuesta correcta: " + raw.id);
    return {
      id: raw.id,
      kind: raw.kind,
      module: raw.module,
      prompt: raw.prompt,
      options: options,
      correctIndex: correctIndex,
      explanation: raw.explanation,
      source: raw.source
    };
  }

  function buildAttempt() {
    var seed = randomSeed();
    var rng = mulberry32(seed);
    var composition = C.composition || { mc: 6, case: 2, dynamic: 2 };

    var mc = shuffle(BANK.filter(function (q) { return q.kind === "mc"; }), rng).slice(0, composition.mc);
    var cases = shuffle(BANK.filter(function (q) { return q.kind === "case"; }), rng).slice(0, composition.case);
    var templates = shuffle(DYNAMIC, rng).slice(0, composition.dynamic);
    var dynamic = templates.map(function (template) { return buildDynamic(template, rng); });

    if (mc.length !== composition.mc || cases.length !== composition.case || dynamic.length !== composition.dynamic) {
      throw new Error("El banco no tiene preguntas suficientes para la composición configurada.");
    }

    var picked = shuffle(mc.concat(cases, dynamic), rng);
    var questions = picked.map(function (raw) { return freezeQuestion(raw, rng); });
    var now = Date.now();

    return {
      id: "EV-" + seed.toString(36).toUpperCase(),
      seed: seed,
      createdAt: now,
      startedAt: now,
      deadline: now + (C.totalSeconds || 165) * 1000,
      questionStartedAt: now,
      index: 0,
      answers: new Array(questions.length).fill(null),
      infractions: 0,
      questions: questions
    };
  }

  /* --------------------------------------------------------------- vistas */

  function app() {
    return node("eval_app");
  }

  function renderIntro() {
    VIEW = "intro";
    document.body.classList.remove("eval-locked");
    var attemptCount = getAttempts().length;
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
            stat(String(CONCEPTS.length), "eval_stat_concepts") +
            stat(String(BANK.length + DYNAMIC.length), "eval_stat_questions") +
            stat(mmss((C.totalSeconds || 165) * 1000), "eval_stat_time") +
            stat(String((C.composition || {}).mc + (C.composition || {}).case + (C.composition || {}).dynamic || 10), "eval_stat_length") +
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
      // Nunca se reinicia un intento activo: se reanuda con el tiempo restante.
      VIEW = "exam";
      renderExam();
      ensureTimer();
      return;
    }
    submitting = false;
    try {
      current = buildAttempt();
    } catch (error) {
      app().innerHTML = '<div class="panel eval-error">' + esc(String(error.message || error)) + "</div>";
      return;
    }
    saveCurrent();
    if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
      window.DidakApi.post("eval/attempts", { attemptCode: current.id, seed: current.seed });
    }
    VIEW = "exam";
    renderExam();
    ensureTimer();
  }

  function renderExam() {
    VIEW = "exam";
    document.body.classList.add("eval-locked");
    var a = current;
    if (!a) { renderIntro(); return; }
    var index = a.index;
    var question = a.questions[index];
    var selected = a.answers[index];
    var total = a.questions.length;
    var infractionLabel = a.infractions
      ? '<span class="eval-infraction">' + esc(t("eval_infractions", a.infractions, C.maxInfractions)) + "</span>"
      : "";

    app().innerHTML =
      '<div class="exam-shell">' +
        '<div class="exam-head">' +
          '<div class="exam-progress-label">' +
            '<span class="exam-counter">' + esc(t("eval_question_of", index + 1, total)) + "</span>" +
            '<span class="exam-kind">' + esc(kindLabel(question.kind)) + "</span>" +
            infractionLabel +
          "</div>" +
          '<div class="exam-clock">' +
            '<span class="exam-clock-item"><span class="exam-clock-label">' + esc(t("eval_question_time")) +
              '</span><b id="eval_qtime">' + mmss(a.questionStartedAt + (C.secondsPerQuestion || 16) * 1000 - Date.now()) + "</b></span>" +
            '<span class="exam-clock-item"><span class="exam-clock-label">' + esc(t("eval_total_left")) +
              '</span><b id="eval_ttime">' + mmss(a.deadline - Date.now()) + "</b></span>" +
          "</div>" +
        "</div>" +
        '<div class="exam-progress"><div class="exam-progress-fill" id="eval_progress"></div></div>' +
        '<section class="exam-card">' +
          '<p class="exam-prompt" id="eval_prompt" tabindex="-1">' + esc(question.prompt) + "</p>" +
          '<div class="exam-options" id="eval_options" role="radiogroup" aria-labelledby="eval_prompt">' +
            question.options.map(function (option, i) {
              return '<button type="button" class="exam-option' + (selected === i ? " is-selected" : "") +
                '" role="radio" aria-checked="' + (selected === i) + '" data-index="' + i + '">' +
                '<span class="exam-letter">' + String.fromCharCode(65 + i) + "</span>" +
                '<span class="exam-option-text">' + esc(option.text) + "</span></button>";
            }).join("") +
          "</div>" +
        "</section>" +
        '<div class="exam-foot">' +
          '<p class="exam-hint">' + esc(t("eval_no_back")) + "</p>" +
          '<button type="button" class="site-btn site-btn--play eval-next" id="eval_next"' +
            (selected == null ? " disabled" : "") + ">" +
            esc(index + 1 === total ? t("eval_finish") : t("eval_next")) + "</button>" +
        "</div>" +
      "</div>";

    var options = node("eval_options");
    options.addEventListener("click", function (event) {
      var button = event.target.closest(".exam-option");
      if (!button) return;
      var chosen = Number(button.getAttribute("data-index"));
      a.answers[a.index] = chosen;
      saveCurrent();
      options.querySelectorAll(".exam-option").forEach(function (item) {
        var active = Number(item.getAttribute("data-index")) === chosen;
        item.classList.toggle("is-selected", active);
        item.setAttribute("aria-checked", String(active));
      });
      var next = node("eval_next");
      if (next) next.disabled = false;
    });

    node("eval_next").addEventListener("click", function () { advance("answered"); });
    node("eval_prompt").focus({ preventScroll: true });
    updateTimers();
  }

  function kindLabel(kind) {
    if (kind === "case") return t("eval_kind_case");
    if (kind === "dynamic") return t("eval_kind_dynamic");
    return t("eval_kind_mc");
  }

  function updateTimers() {
    if (VIEW !== "exam" || !current) return;
    var now = Date.now();
    var totalLeft = current.deadline - now;
    var qLeft = current.questionStartedAt + (C.secondsPerQuestion || 16) * 1000 - now;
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
    if (reason === "timeout" && current.answers[current.index] == null) {
      current.answers[current.index] = null;
    }
    if (current.index + 1 >= current.questions.length) {
      submit("finished");
      return;
    }
    current.index += 1;
    current.questionStartedAt = Date.now();
    saveCurrent();
    renderExam();
  }

  /* -------------------------------------------------------------- envío */

  function submit(reason) {
    if (!current || submitting) return;
    submitting = true;
    stopTimer();
    document.body.classList.remove("eval-locked");
    var a = current;
    var total = a.questions.length;
    var correct = 0;
    for (var i = 0; i < total; i++) {
      if (a.answers[i] === a.questions[i].correctIndex) correct++;
    }
    var invalidated = a.infractions >= (C.maxInfractions || 2) || reason === "violation";
    var record = {
      id: a.id,
      seed: a.seed,
      startedAt: a.startedAt,
      finishedAt: Date.now(),
      durationMs: Date.now() - a.startedAt,
      score: correct,
      total: total,
      infractions: a.infractions,
      invalidated: invalidated,
      reason: reason,
      questions: a.questions,
      answers: a.answers
    };
    storeAttempt(record);
    if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
      window.DidakApi.post("eval/attempts/" + encodeURIComponent(record.id) + "/submit", {
        questions: record.questions,
        answers: record.answers,
        infractions: record.infractions,
        invalidated: record.invalidated,
        reason: reason
      });
    }
    clearCurrent();
    lastRecord = record;
    current = null;
    submitting = false;
    renderReceipt(record);
  }

  function renderReceipt(record) {
    VIEW = "receipt";
    var isReleased = released();
    var body =
      '<div class="panel eval-receipt">' +
        '<span class="section-badge">' + esc(t("eval_submitted")) + "</span>" +
        '<h1 class="eval-title">' + esc(record.invalidated ? t("eval_invalidated_title") : t("eval_submitted_title")) + "</h1>" +
        '<p class="eval-lead">' + esc(record.invalidated ? t("eval_invalidated_body") : t("eval_submitted_body")) + "</p>" +
        '<dl class="eval-receipt-list">' +
          "<div><dt>" + esc(t("eval_receipt_id")) + "</dt><dd>" + esc(record.id) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_date")) + "</dt><dd>" + esc(formatDate(record.finishedAt)) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_time")) + "</dt><dd>" + esc(mmss(record.durationMs)) + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_questions")) + "</dt><dd>" + record.total + "</dd></div>" +
          "<div><dt>" + esc(t("eval_receipt_infractions")) + "</dt><dd>" + record.infractions + "</dd></div>" +
          (isReleased
            ? "<div><dt>" + esc(t("eval_receipt_score")) + "</dt><dd>" +
              (record.invalidated ? "—" : record.score + " / " + record.total) + "</dd></div>"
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
    if (review) review.addEventListener("click", function () { renderReview(record); });
    var again = node("eval_again");
    if (again) again.addEventListener("click", function () { renderIntro(); });
  }

  function renderReview(record) {
    VIEW = "review";
    if (!released()) { renderReceipt(record); return; }
    var items = record.questions.map(function (question, i) {
      var given = record.answers[i];
      var isCorrect = given === question.correctIndex;
      return '<article class="review-item ' + (isCorrect ? "is-correct" : "is-wrong") + '">' +
        '<div class="review-head"><span class="review-num">' + (i + 1) + "</span>" +
          '<span class="review-kind">' + esc(kindLabel(question.kind)) + "</span>" +
          '<span class="review-result">' + (given == null ? esc(t("eval_unanswered")) : isCorrect ? "✓" : "✗") + "</span></div>" +
        '<p class="review-prompt">' + esc(question.prompt) + "</p>" +
        '<ul class="review-options">' +
          question.options.map(function (option, oi) {
            var tag = oi === question.correctIndex ? t("eval_correct_answer")
              : (oi === given ? t("eval_your_answer") : "");
            return '<li class="' + (oi === question.correctIndex ? "is-right" : "") + (oi === given && !isCorrect ? " is-picked" : "") + '">' +
              (tag ? '<span class="review-tag">' + esc(tag) + "</span>" : "") +
              "<span>" + esc(option.text) + "</span>" +
              '<small>' + esc(option.why) + "</small></li>";
          }).join("") +
        "</ul>" +
        '<p class="review-explanation"><strong>' + esc(t("eval_explanation")) + ":</strong> " +
          esc(question.explanation) + ' <span class="cite">' + esc(question.source) + "</span></p>" +
      "</article>";
    }).join("");

    app().innerHTML =
      '<div class="panel eval-review">' +
        '<div class="eval-review-head">' +
          "<div><span class=\"section-badge\">" + esc(t("eval_review_title")) + "</span>" +
          '<h1 class="eval-title">' + (record.invalidated ? esc(t("eval_invalidated_title")) : record.score + " / " + record.total) + "</h1>" +
          "<p class=\"eval-lead\">" + esc(t("eval_review_desc", record.id)) + "</p></div>" +
          '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="eval_back_results">' + esc(t("eval_view_results")) + "</button>" +
        "</div>" +
        items +
      "</div>";
    node("eval_back_results").addEventListener("click", function () { renderResults(); });
  }

  function renderResults() {
    VIEW = "results";
    document.body.classList.remove("eval-locked");
    var list = getAttempts();
    var isReleased = released();
    var rows = list.map(function (record) {
      return '<button type="button" class="eval-result-row" data-attempt="' + esc(record.id) + '">' +
        '<span class="eval-result-id">' + esc(record.id) + "</span>" +
        '<span class="eval-result-date">' + esc(formatDate(record.finishedAt)) + "</span>" +
        '<span class="eval-result-score">' +
          (!isReleased ? "🔒" : record.invalidated ? esc(t("eval_invalidated_short")) : record.score + " / " + record.total) +
        "</span></button>";
    }).join("");

    app().innerHTML =
      '<div class="panel eval-results">' +
        '<div class="eval-review-head">' +
          "<div><span class=\"section-badge\">" + esc(t("eval_results_title")) + "</span>" +
          '<h1 class="eval-title">' + esc(t("eval_attempts_title")) + "</h1>" +
          "<p class=\"eval-lead\">" + esc(isReleased ? t("eval_results_desc") : t("eval_locked_note", formatRelease())) + "</p></div>" +
          '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="eval_results_back">' + esc(t("eval_back")) + "</button>" +
        "</div>" +
        (rows || '<p class="eval-empty">' + esc(t("eval_no_attempts")) + "</p>") +
      "</div>";
    node("eval_results_back").addEventListener("click", renderIntro);
    if (isReleased) {
      app().querySelectorAll(".eval-result-row").forEach(function (row) {
        row.addEventListener("click", function () {
          var record = getAttempts().find(function (item) { return item.id === row.getAttribute("data-attempt"); });
          if (record) renderReview(record);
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
        saveCurrent();
        if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
          window.DidakApi.post("eval/attempts/" + encodeURIComponent(current.id) + "/infraction", {
            type: "visibility_hidden",
            questionOrder: current.index,
            details: "document.visibilityState === hidden"
          });
        }
        if (current.infractions >= (C.maxInfractions || 2)) {
          current.invalidated = true;
          saveCurrent();
          submit("violation");
        }
      } else if (current && !submitting) {
        if (current.infractions > 0) {
          toast(t("eval_infractions", current.infractions, C.maxInfractions || 2));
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
    if (!CONCEPTS.length || !BANK.length || !DYNAMIC.length) {
      node("eval_app").innerHTML = '<div class="panel eval-error">' +
        esc("No se pudo cargar el banco de evaluación. Verifica eval/data/bank.js y eval/data/dynamic.js.") +
        "</div>";
      return;
    }
    bindSecurity();
    var saved = getCurrent();
    if (saved) {
      current = saved;
      if (Date.now() >= saved.deadline) {
        submit("timeout");
      } else {
        VIEW = "exam";
        renderExam();
        ensureTimer();
      }
      return;
    }
    renderIntro();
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
    } else if (VIEW === "review" && lastRecord) {
      renderReview(lastRecord);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
