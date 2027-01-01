// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Globo Universal de Feedback (Didaktikos v3.5.0)
 * - Requiere sesión activa (0 acceso anónimo).
 * - Solo muestra usuario activo (Input Chip de solo lectura) + comentario (<textarea>).
 * - Clasifica en servidor y renderiza Material Design 3 Chips 100% vanilla.
 * - Protegido contra anti-cheat en eval/ y opaco en escaner Modo Examen.
 */
(function () {
  "use strict";

  if (window.__DDK_FEEDBACK_BOOTED__) return;
  window.__DDK_FEEDBACK_BOOTED__ = true;

  var scriptEl = document.currentScript;
  var BASE_PREFIX = "";
  if (scriptEl && scriptEl.getAttribute("src")) {
    var src = scriptEl.getAttribute("src");
    var idx = src.indexOf("site/js/feedback-widget.js");
    if (idx >= 0) BASE_PREFIX = src.slice(0, idx);
  }

  var STRINGS = {
    es: {
      fab: "Reportar o mejorar",
      title: "Fallas y mejoras",
      close: "Cerrar",
      loginRequired: "Para reportar una falla o proponer una mejora debes iniciar sesión con tu cuenta.",
      loginBtn: "Iniciar sesión para comentar →",
      offlineMsg: "El envío de comentarios requiere conexión al servidor Didaktikos.",
      examBlocked: "El globo de comentarios está desactivado durante un examen activo.",
      activeUserLabel: "Usuario activo",
      commentLabel: "Tu comentario (falla detectada o propuesta de mejora)",
      commentPlaceholder: "Describe brevemente qué ocurrió o qué te gustaría mejorar...",
      submit: "Enviar",
      sending: "Clasificando...",
      errShort: "Escribe al menos 4 caracteres.",
      errAuth: "Tu sesión expiró. Inicia sesión nuevamente.",
      errServer: "No se pudo enviar el comentario. Inténtalo de nuevo.",
      resultTitle: "Clasificación automática (M3 Chips)",
      savedPrefix: "Registrado como",
      suggestionsLabel: "Sugerencias"
    },
    en: {
      fab: "Report / Improve",
      title: "Bugs & Improvements",
      close: "Close",
      loginRequired: "You must be signed in with your account to report a bug or suggest an improvement.",
      loginBtn: "Sign in to comment →",
      offlineMsg: "Submitting feedback requires an active connection to the Didaktikos server.",
      examBlocked: "Feedback is disabled during an active exam.",
      activeUserLabel: "Active user",
      commentLabel: "Your comment (bug found or improvement idea)",
      commentPlaceholder: "Briefly describe what happened or what you would like to improve...",
      submit: "Submit",
      sending: "Classifying...",
      errShort: "Please enter at least 4 characters.",
      errAuth: "Your session expired. Please sign in again.",
      errServer: "Could not send feedback. Please try again.",
      resultTitle: "Automatic classification (M3 Chips)",
      savedPrefix: "Saved as",
      suggestionsLabel: "Suggestions"
    },
    zh: {
      fab: "反馈与改进",
      title: "故障与改进建议",
      close: "关闭",
      loginRequired: "请先登录您的账户，再提交故障报告或改进建议。",
      loginBtn: "登录后发表评论 →",
      offlineMsg: "提交反馈需要连接到 Didaktikos 服务器。",
      examBlocked: "考试进行期间已禁用反馈浮窗。",
      activeUserLabel: "当前用户",
      commentLabel: "您的反馈内容（发现的故障或改进建议）",
      commentPlaceholder: "请简要描述遇到的问题或希望改进的功能...",
      submit: "提交",
      sending: "正在分类...",
      errShort: "请至少输入 4 个字符。",
      errAuth: "会话已过期，请重新登录。",
      errServer: "提交失败，请稍后重试。",
      resultTitle: "自动分类（M3 标签）",
      savedPrefix: "已登记为",
      suggestionsLabel: "相关建议"
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem("simulador_lang") || document.documentElement.lang || "es";
      return l === "en" || l === "zh" ? l : "es";
    } catch (_) {
      return "es";
    }
  }

  function t(key) {
    var l = getLang();
    return (STRINGS[l] && STRINGS[l][key]) || STRINGS.es[key] || key;
  }

  function isExamActiveNow() {
    var path = (window.location.pathname || "").toLowerCase();
    if (path.indexOf("/eval/") >= 0) {
      if (document.querySelector("[data-eval-active='1'], #eval_exam_panel:not([hidden])")) return true;
    }
    if (path.indexOf("/escaner/") >= 0) {
      var qs = (window.location.search || "").toLowerCase();
      if (qs.indexOf("mode=exam") >= 0 || document.body.dataset.examMode === "1") return true;
    }
    return false;
  }

  function getSanitizedPagePath() {
    var path = window.location.pathname || "/";
    var search = window.location.search || "";
    var m = search.match(/[?&]case=(CP-\d{2})/i);
    if (m) return path + "?case=" + m[1].toUpperCase();
    var p = search.match(/[?&]prac=([a-z0-9_]+)/i);
    if (p) return path + "?prac=" + p[1].toLowerCase();
    return path;
  }

  function getChipLabel(chip) {
    var l = getLang();
    if (l === "en") return chip.labelEn || chip.labelEs;
    if (l === "zh") return chip.labelZh || chip.labelEs;
    return chip.labelEs;
  }

  function createChipElement(variant, tone, labelText, href) {
    var el = href ? document.createElement("a") : document.createElement("span");
    el.className = "ddk-chip ddk-chip--" + variant + (tone ? " ddk-chip--tone-" + tone : "");
    el.textContent = labelText;
    if (href) el.href = href;
    return el;
  }

  function boot() {
    if (!document.body) return;

    var fab = document.createElement("button");
    fab.type = "button";
    fab.id = "ddk_feedback_fab";
    fab.className = "ddk-fb-fab";
    fab.setAttribute("aria-haspopup", "dialog");
    fab.setAttribute("aria-expanded", "false");
    fab.textContent = "💬 " + t("fab");

    var drawer = document.createElement("section");
    drawer.id = "ddk_feedback_drawer";
    drawer.className = "ddk-fb-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "false");
    drawer.hidden = true;

    document.body.appendChild(fab);
    document.body.appendChild(drawer);

    var currentUser = null;
    var lastResult = null;
    var authChecked = false;

    function checkSession() {
      if (window.location.protocol === "file:") {
        authChecked = true;
        currentUser = null;
        return Promise.resolve(null);
      }
      return fetch("/api/v1/auth/me", { credentials: "include" })
        .then(function (r) {
          if (!r.ok) return null;
          return r.json();
        })
        .then(function (data) {
          authChecked = true;
          currentUser = data && data.ok && data.user ? data.user : null;
          return currentUser;
        })
        .catch(function () {
          authChecked = true;
          currentUser = null;
          return null;
        });
    }

    function renderDrawer() {
      while (drawer.firstChild) drawer.removeChild(drawer.firstChild);
      fab.textContent = "💬 " + t("fab");

      var head = document.createElement("div");
      head.className = "ddk-fb-header";
      var h2 = document.createElement("h2");
      h2.className = "ddk-fb-title";
      h2.textContent = t("title");
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "ddk-fb-close";
      closeBtn.setAttribute("aria-label", t("close"));
      closeBtn.textContent = "✕";
      closeBtn.addEventListener("click", function () {
        drawer.hidden = true;
        fab.setAttribute("aria-expanded", "false");
      });
      head.appendChild(h2);
      head.appendChild(closeBtn);
      drawer.appendChild(head);

      if (window.location.protocol === "file:") {
        var offP = document.createElement("p");
        offP.className = "ddk-fb-note";
        offP.textContent = t("offlineMsg");
        drawer.appendChild(offP);
        return;
      }

      if (isExamActiveNow()) {
        var examP = document.createElement("p");
        examP.className = "ddk-fb-note";
        examP.textContent = t("examBlocked");
        drawer.appendChild(examP);
        return;
      }

      if (!currentUser) {
        var p = document.createElement("p");
        p.className = "ddk-fb-note";
        p.textContent = t("loginRequired");
        drawer.appendChild(p);

        var row = document.createElement("div");
        row.className = "ddk-chip-row";
        var nextUrl = encodeURIComponent(getSanitizedPagePath().replace(/^\//, "") || "hub.html");
        var loginChip = createChipElement("assist", "aquamarine", t("loginBtn"), BASE_PREFIX + "login.html?next=" + nextUrl);
        row.appendChild(loginChip);
        drawer.appendChild(row);
        return;
      }

      // Usuario activo (Input Chip de solo lectura)
      var userRow = document.createElement("div");
      userRow.className = "ddk-chip-row";
      userRow.setAttribute("role", "list");
      userRow.setAttribute("aria-label", t("activeUserLabel"));
      var userLabel = "👤 " + (currentUser.displayName || currentUser.username) + " · " + (currentUser.primaryRole || "user");
      var userChip = createChipElement("input", "sky", userLabel);
      userChip.setAttribute("role", "listitem");
      userRow.appendChild(userChip);
      drawer.appendChild(userRow);

      // Formulario: ÚNICAMENTE comentario + enviar
      var form = document.createElement("form");
      var label = document.createElement("label");
      label.className = "ddk-fb-label";
      label.setAttribute("for", "ddk_fb_comment");
      label.textContent = t("commentLabel");

      var textarea = document.createElement("textarea");
      textarea.id = "ddk_fb_comment";
      textarea.className = "ddk-fb-textarea";
      textarea.maxLength = 2000;
      textarea.placeholder = t("commentPlaceholder");

      var footer = document.createElement("div");
      footer.className = "ddk-fb-footer";

      var counter = document.createElement("span");
      counter.className = "ddk-fb-counter";
      counter.textContent = "0 / 2000";

      var submitBtn = document.createElement("button");
      submitBtn.type = "submit";
      submitBtn.className = "ddk-fb-submit";
      submitBtn.textContent = t("submit");

      textarea.addEventListener("input", function () {
        counter.textContent = textarea.value.length + " / 2000";
      });

      var errBox = document.createElement("p");
      errBox.className = "ddk-fb-error";
      errBox.hidden = true;

      var resultBox = document.createElement("div");
      resultBox.className = "ddk-fb-result";
      resultBox.hidden = !lastResult;

      function paintResult(fb) {
        while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
        if (!fb) {
          resultBox.hidden = true;
          return;
        }
        resultBox.hidden = false;
        var rt = document.createElement("p");
        rt.className = "ddk-fb-result-title";
        rt.textContent = t("savedPrefix") + " " + fb.publicCode + " · " + t("resultTitle");
        resultBox.appendChild(rt);

        var chipList = document.createElement("div");
        chipList.className = "ddk-chip-row";
        (fb.chips || []).forEach(function (c) {
          chipList.appendChild(createChipElement("input", c.toneToken, getChipLabel(c)));
        });
        resultBox.appendChild(chipList);

        if (Array.isArray(fb.suggestions) && fb.suggestions.length) {
          var sLabel = document.createElement("p");
          sLabel.className = "ddk-fb-label";
          sLabel.textContent = t("suggestionsLabel");
          resultBox.appendChild(sLabel);
          var sRow = document.createElement("div");
          sRow.className = "ddk-chip-row";
          var lang = getLang();
          fb.suggestions.forEach(function (sg) {
            var lbl = lang === "en" ? sg.label_en : (lang === "zh" ? sg.label_zh : sg.label_es);
            var href = sg.href ? (BASE_PREFIX + sg.href.replace(/^\//, "")) : null;
            sRow.appendChild(createChipElement("suggestion", "purple", lbl, href));
          });
          resultBox.appendChild(sRow);
        }
      }

      if (lastResult) paintResult(lastResult);

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        errBox.hidden = true;
        var comment = textarea.value.trim();
        if (comment.length < 4) {
          errBox.textContent = t("errShort");
          errBox.hidden = false;
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = t("sending");
        var isEscanerExam = (window.location.pathname || "").toLowerCase().indexOf("/escaner/") >= 0 && isExamActiveNow();
        fetch("/api/v1/feedback", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-Didaktikos-CSRF": "1"
          },
          body: JSON.stringify({
            comment: comment,
            pagePath: getSanitizedPagePath(),
            moduleCode: isEscanerExam ? "escaner_obd_exam" : undefined,
            uiLang: getLang()
          })
        })
          .then(function (r) {
            if (r.status === 401) throw new Error("auth");
            if (!r.ok) throw new Error("server");
            return r.json();
          })
          .then(function (data) {
            textarea.value = "";
            counter.textContent = "0 / 2000";
            lastResult = data.feedback;
            paintResult(lastResult);
          })
          .catch(function (err) {
            errBox.textContent = err && err.message === "auth" ? t("errAuth") : t("errServer");
            errBox.hidden = false;
          })
          .finally(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = t("submit");
          });
      });

      footer.appendChild(counter);
      footer.appendChild(submitBtn);
      form.appendChild(label);
      form.appendChild(textarea);
      form.appendChild(footer);
      drawer.appendChild(form);
      drawer.appendChild(errBox);
      drawer.appendChild(resultBox);
    }

    fab.addEventListener("click", function () {
      var opening = drawer.hidden;
      drawer.hidden = !opening;
      fab.setAttribute("aria-expanded", opening ? "true" : "false");
      if (opening) {
        if (!authChecked) {
          checkSession().then(renderDrawer);
        } else {
          renderDrawer();
        }
      }
    });

    window.addEventListener("sim:langchange", function () {
      fab.textContent = "💬 " + t("fab");
      if (!drawer.hidden) renderDrawer();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
