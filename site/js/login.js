/**
 * Didaktikos · Login local del sitio
 * -----------------------------------------------------------------
 * Formulario de credenciales (didaktiko / demo) y acceso alternativo con
 * Google Identity Services. Ambos caminos crean la MISMA sesión local
 * (didaktikos.session); ninguno se salta la puerta de las demos.
 */
(function () {
  "use strict";

  var GOOGLE_CLIENT_ID = "804801707494-0lkbdmrv5pagfat99l15v7c3c6ud04t2.apps.googleusercontent.com";
  var GOOGLE_SRC = "https://accounts.google.com/gsi/client";
  var HUB = "hub.html";

  function t(key) {
    return window.I18N && typeof window.I18N.t === "function" ? window.I18N.t(key) : key;
  }

  function showError(key) {
    var box = document.getElementById("login_error");
    if (!box) return;
    box.textContent = t(key);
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
    if (!box) return;
    box.hidden = true;
    box.textContent = "";
    box.removeAttribute("data-error-key");
    document.querySelectorAll("#login_form input").forEach(function (input) {
      input.removeAttribute("aria-invalid");
    });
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
      showError("login_error_credentials");
      return;
    }
    var payload = decodeJwtPayload(response.credential);
    if (!payload) {
      showError("login_error_credentials");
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

  function renderGoogle() {
    var googleId = window.google && window.google.accounts && window.google.accounts.id;
    if (!googleId) return false;
    try {
      googleId.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
        auto_select: false,
        ux_mode: "popup",
        context: "signin"
      });
      googleId.prompt();
      return true;
    } catch (_) {
      return false;
    }
  }

  function startGoogle() {
    clearError();
    if (window.location.protocol === "file:" || !navigator.onLine) {
      showError("login_google_unavailable");
      return;
    }
    if (renderGoogle()) return;

    var existing = document.getElementById("ddk_gsi_client");
    if (existing) {
      existing.addEventListener("load", function () { renderGoogle(); });
      return;
    }
    var script = document.createElement("script");
    script.id = "ddk_gsi_client";
    script.src = GOOGLE_SRC;
    script.async = true;
    script.defer = true;
    script.onload = function () {
      if (!renderGoogle()) showError("login_google_unavailable");
    };
    script.onerror = function () {
      showError("login_google_unavailable");
    };
    document.head.appendChild(script);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.DidakSession && window.DidakSession.isActive()) {
      window.DidakSession.redirectAfterLogin(HUB);
      return;
    }

    var form = document.getElementById("login_form");
    var userInput = document.getElementById("login_user");
    var passInput = document.getElementById("login_pass");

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

    document.querySelectorAll("[data-demo-role-user]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        clearError();
        var uname = btn.getAttribute("data-demo-role-user") || "";
        var upass = btn.getAttribute("data-demo-role-pass") || "";
        if (userInput) userInput.value = uname;
        if (passInput) {
          passInput.value = upass;
          if (!upass) passInput.focus();
        }
      });
    });

    if (userInput) userInput.focus();

    var nextInfo = document.getElementById("login_next_info");
    if (nextInfo && window.DidakSession.readNextParam()) {
      nextInfo.hidden = false;
    }

    var googleBtn = document.getElementById("login_google");
    if (googleBtn) {
      googleBtn.addEventListener("click", startGoogle);
    }

    // Si el idioma cambia con un error visible, se retraduce el mensaje.
    window.addEventListener("sim:langchange", function () {
      var box = document.getElementById("login_error");
      if (box && !box.hidden) {
        var key = box.getAttribute("data-error-key");
        if (key) box.textContent = t(key);
      }
    });
  });
})();
