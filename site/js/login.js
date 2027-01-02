/**
 * Didaktikos · Login local del sitio
 * -----------------------------------------------------------------
 * Formulario de credenciales (didaktiko / demo) y acceso alternativo con
 * Google Identity Services. Ambos caminos crean la MISMA sesión local
 * (didaktikos.session); ninguno se salta la puerta de las demos.
 */
(function () {
  "use strict";

  var DEFAULT_GOOGLE_CLIENT_ID = "804801707494-0lkbdmrv5pagfat99l15v7c3c6ud04t2.apps.googleusercontent.com";
  var GOOGLE_SRC = "https://accounts.google.com/gsi/client";
  var HUB = "hub.html";
  var activeGoogleClientId = DEFAULT_GOOGLE_CLIENT_ID;
  var googleEnabled = true;
  var googleConfigLoaded = false;

  function t(key) {
    return window.I18N && typeof window.I18N.t === "function" ? window.I18N.t(key) : key;
  }

  function isSignupActive() {
    var panelSignup = document.getElementById("panel_signup");
    return Boolean(panelSignup && !panelSignup.hidden);
  }

  function showError(key, customText) {
    if (isSignupActive()) {
      var sBox = document.getElementById("signup_error");
      if (sBox) {
        sBox.textContent = customText || t(key);
        sBox.hidden = false;
        sBox.setAttribute("data-error-key", key);
        return;
      }
    }
    var box = document.getElementById("login_error");
    if (!box) return;
    box.textContent = customText || t(key);
    box.hidden = false;
    box.setAttribute("data-error-key", key);

    var user = document.getElementById("login_user");
    var pass = document.getElementById("login_pass");
    if (key === "login_error_empty") {
      if (user && !user.value.trim()) {
        user.setAttribute("aria-invalid", "true");
        user.focus();
      } else if (pass && !pass.value) {
        pass.setAttribute("aria-invalid", "true");
        pass.focus();
      }
    }
  }

  function clearError() {
    var box = document.getElementById("login_error");
    if (box) {
      box.hidden = true;
      box.textContent = "";
      box.removeAttribute("data-error-key");
    }
    var sBox = document.getElementById("signup_error");
    if (sBox) {
      sBox.hidden = true;
      sBox.textContent = "";
    }
    document.querySelectorAll("#login_form input, #signup_form input").forEach(function (input) {
      input.removeAttribute("aria-invalid");
    });
  }

  function showSignupError(message, focusEl) {
    var box = document.getElementById("signup_error");
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
    if (focusEl) {
      focusEl.setAttribute("aria-invalid", "true");
      focusEl.focus();
    }
  }

  function decodeJwtPayload(token) {
    if (typeof token !== "string") return null;
    var parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) return null;
    try {
      var base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      var pad = base64.length % 4;
      if (pad === 2) base64 += "==";
      else if (pad === 3) base64 += "=";
      else if (pad === 1) return null;
      var binary = atob(base64);
      var bytes = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      var payload = JSON.parse(new TextDecoder("utf-8").decode(bytes));
      return payload && payload.sub ? payload : null;
    } catch (_) {
      return null;
    }
  }

  function finish(profile) {
    var result = window.DidakSession.loginWithProfile(profile);
    if (!result.ok) {
      showError(result.code === "storage" ? "login_error_storage" : "login_error_credentials");
      return;
    }
    window.DidakSession.redirectAfterLogin(HUB);
  }

  function handleGoogleCredential(response) {
    if (!response || !response.credential) {
      showError("login_google_error");
      return;
    }

    if (window.DidakApi && window.DidakApi.isHttpOrigin() && window.DidakSession.loginGoogleAsync) {
      var googleBtn = document.getElementById("login_google");
      if (googleBtn) googleBtn.disabled = true;
      window.DidakSession.loginGoogleAsync(response.credential).then(function (result) {
        if (googleBtn) googleBtn.disabled = false;
        if (result && result.ok) {
          window.DidakSession.redirectAfterLogin(HUB);
          return;
        }
        if (result && result.offline) {
          showError("login_google_unavailable");
          return;
        }
        showError("login_google_error", (result && result.error) || null);
      });
      return;
    }

    var payload = decodeJwtPayload(response.credential);
    if (!payload) {
      showError("login_google_error");
      return;
    }
    finish({
      name: payload.email || payload.sub,
      displayName: payload.name || payload.email || "Google",
      email: payload.email || "",
      picture: payload.picture || "",
      provider: "google"
    });
  }

  function renderGoogleButtonFallback(googleId) {
    var slot = document.getElementById("login_google_slot");
    if (!slot || typeof googleId.renderButton !== "function") return false;
    try {
      slot.innerHTML = "";
      var mode = document.documentElement.getAttribute("data-mode") === "light" ? "outline" : "filled_black";
      googleId.renderButton(slot, {
        theme: mode,
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: Math.min(360, slot.parentElement ? slot.parentElement.clientWidth - 4 : 320)
      });
      var googleBtn = document.getElementById("login_google");
      if (googleBtn && slot.childElementCount > 0) {
        googleBtn.hidden = true;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function renderGoogle(triggerPrompt) {
    var googleId = window.google && window.google.accounts && window.google.accounts.id;
    if (!googleId || !activeGoogleClientId) return false;
    try {
      googleId.initialize({
        client_id: activeGoogleClientId,
        callback: handleGoogleCredential,
        auto_select: false,
        ux_mode: "popup",
        context: isSignupActive() ? "signup" : "signin"
      });
      var rendered = renderGoogleButtonFallback(googleId);
      if (triggerPrompt) {
        googleId.prompt(function (notification) {
          if (notification && (notification.isNotDisplayed() || notification.isSkippedMoment())) {
            renderGoogleButtonFallback(googleId);
          }
        });
      }
      return rendered;
    } catch (_) {
      return false;
    }
  }

  function loadGoogleConfig() {
    if (googleConfigLoaded || !window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      return Promise.resolve();
    }
    return window.DidakApi.get("auth/config").then(function (res) {
      googleConfigLoaded = true;
      if (res && res.ok && res.data && res.data.google) {
        googleEnabled = Boolean(res.data.google.enabled);
        if (res.data.google.clientId) {
          activeGoogleClientId = String(res.data.google.clientId);
        }
      }
    }).catch(function () {});
  }

  function ensureGoogleScript(triggerPrompt, silent) {
    loadGoogleConfig().then(function () {
      if (!googleEnabled || !activeGoogleClientId) {
        if (!silent) showError("login_google_error");
        return;
      }
      if (renderGoogle(triggerPrompt)) return;

      var existing = document.getElementById("ddk_gsi_client");
      if (existing) {
        existing.addEventListener("load", function () {
          if (!renderGoogle(triggerPrompt) && !silent) showError("login_google_error");
        }, { once: true });
        return;
      }
      var script = document.createElement("script");
      script.id = "ddk_gsi_client";
      script.src = GOOGLE_SRC;
      script.async = true;
      script.defer = true;
      script.onload = function () {
        if (!renderGoogle(triggerPrompt) && !silent) showError("login_google_error");
      };
      script.onerror = function () {
        if (!silent) {
          showError(!navigator.onLine ? "login_google_unavailable" : "login_google_error");
        }
      };
      document.head.appendChild(script);
    });
  }

  function startGoogle() {
    clearError();
    if (window.location.protocol === "file:" || !navigator.onLine) {
      showError("login_google_unavailable");
      return;
    }
    ensureGoogleScript(true, false);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.DidakSession && window.DidakSession.isActive()) {
      window.DidakSession.redirectAfterLogin(HUB);
      return;
    }

    var form = document.getElementById("login_form");
    var signupForm = document.getElementById("signup_form");
    var userInput = document.getElementById("login_user");
    var passInput = document.getElementById("login_pass");

    var tabSignin = document.getElementById("tab_signin");
    var tabSignup = document.getElementById("tab_signup");
    var panelSignin = document.getElementById("panel_signin");
    var panelSignup = document.getElementById("panel_signup");

    function switchAuthTab(mode) {
      clearError();
      var isSignup = mode === "signup";
      if (tabSignin) {
        tabSignin.classList.toggle("is-active", !isSignup);
        tabSignin.setAttribute("aria-selected", !isSignup ? "true" : "false");
      }
      if (tabSignup) {
        tabSignup.classList.toggle("is-active", isSignup);
        tabSignup.setAttribute("aria-selected", isSignup ? "true" : "false");
      }
      if (panelSignin) panelSignin.hidden = isSignup;
      if (panelSignup) panelSignup.hidden = !isSignup;
      if (isSignup) {
        var fn = document.getElementById("signup_fullname");
        if (fn) fn.focus();
      } else if (userInput) {
        userInput.focus();
      }
    }

    if (tabSignin) tabSignin.addEventListener("click", function () { switchAuthTab("signin"); });
    if (tabSignup) tabSignup.addEventListener("click", function () { switchAuthTab("signup"); });

    try {
      var modeParam = new URLSearchParams(window.location.search).get("mode");
      if (modeParam === "signup") switchAuthTab("signup");
    } catch (_) {}

    // Si el usuario ya tiene sesión válida, redirigir directamente sin pedir login de nuevo.
    if (window.DidakSession && window.DidakSession.currentUser && window.DidakSession.currentUser()) {
      var nextTarget = window.DidakSession.readNextParam ? window.DidakSession.readNextParam() : "";
      if (window.DidakApi && window.DidakApi.isHttpOrigin && window.DidakApi.isHttpOrigin()) {
        fetch("/api/v1/auth/me", { credentials: "include" })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (d && d.ok && d.user && nextTarget) {
              window.DidakSession.redirectAfterLogin(HUB);
            }
          })
          .catch(function () {});
      } else if (nextTarget) {
        window.DidakSession.redirectAfterLogin(HUB);
      }
    }

    if (signupForm) {
      signupForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearError();

        var fullNameEl = document.getElementById("signup_fullname");
        var usernameEl = document.getElementById("signup_username");
        var emailEl = document.getElementById("signup_email");
        var passEl = document.getElementById("signup_password");
        var confirmEl = document.getElementById("signup_confirm");

        var fullName = fullNameEl ? fullNameEl.value.trim().replace(/\s+/g, " ") : "";
        var username = usernameEl ? usernameEl.value.trim().toLowerCase() : "";
        var email = emailEl ? emailEl.value.trim().toLowerCase() : "";
        var password = passEl ? passEl.value : "";
        var passwordConfirm = confirmEl ? confirmEl.value : "";

        if (fullName.length < 3 || fullName.length > 120) {
          return showSignupError(t("signup_err_name") !== "signup_err_name" ? t("signup_err_name") : "Ingresa tu nombre completo (mínimo 3 caracteres).", fullNameEl);
        }
        if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
          return showSignupError(t("signup_err_username") !== "signup_err_username" ? t("signup_err_username") : "El usuario debe tener entre 3 y 32 caracteres (letras, números, ., _ o -).", usernameEl);
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          return showSignupError(t("signup_err_email") !== "signup_err_email" ? t("signup_err_email") : "Ingresa un correo electrónico válido.", emailEl);
        }
        if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
          return showSignupError(t("signup_err_password") !== "signup_err_password" ? t("signup_err_password") : "La contraseña debe tener al menos 8 caracteres, una letra y un número.", passEl);
        }
        if (password !== passwordConfirm) {
          return showSignupError(t("signup_err_confirm") !== "signup_err_confirm" ? t("signup_err_confirm") : "Las contraseñas no coinciden.", confirmEl);
        }

        var submitBtn = signupForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        window.DidakSession.registerAsync({
          fullName: fullName,
          username: username,
          email: email,
          password: password,
          passwordConfirm: passwordConfirm
        }).then(function (result) {
          if (submitBtn) submitBtn.disabled = false;
          if (!result.ok) {
            var focusTarget = null;
            if (result.code === "username_taken" || result.code === "invalid_username") focusTarget = usernameEl;
            else if (result.code === "email_taken" || result.code === "invalid_email") focusTarget = emailEl;
            else if (result.code === "weak_password") focusTarget = passEl;
            else if (result.code === "password_mismatch") focusTarget = confirmEl;
            showSignupError(result.error || "No se pudo completar el registro.", focusTarget);
            return;
          }
          window.DidakSession.redirectAfterLogin(HUB);
        });
      });
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        clearError();
        var submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        var uVal = userInput ? userInput.value : "";
        var pVal = passInput ? passInput.value : "";
        var loginPromise = window.DidakSession.loginAsync
          ? window.DidakSession.loginAsync(uVal, pVal)
          : Promise.resolve(window.DidakSession.login(uVal, pVal));

        loginPromise.then(function (result) {
          if (submitBtn) submitBtn.disabled = false;
          if (!result.ok) {
            var map = {
              empty: "login_error_empty",
              credentials: "login_error_credentials",
              storage: "login_error_storage"
            };
            showError(map[result.code] || "login_error_credentials");
            return;
          }
          window.DidakSession.redirectAfterLogin(HUB);
        });
      });
    }

    if (userInput) userInput.focus();

    var nextInfo = document.getElementById("login_next_info");
    if (nextInfo && window.DidakSession.readNextParam()) {
      nextInfo.hidden = false;
    }

    var googleBtn = document.getElementById("login_google");
    if (googleBtn) {
      googleBtn.addEventListener("click", startGoogle);
      if (window.DidakApi && window.DidakApi.isHttpOrigin() && navigator.onLine) {
        ensureGoogleScript(false, true);
      }
    }

    // Si el idioma cambia con un error visible, se retraduce el mensaje.
    window.addEventListener("sim:langchange", function () {
      ["login_error", "signup_error"].forEach(function (id) {
        var box = document.getElementById(id);
        if (box && !box.hidden) {
          var key = box.getAttribute("data-error-key");
          if (key) box.textContent = t(key);
        }
      });
    });
  });
})();
