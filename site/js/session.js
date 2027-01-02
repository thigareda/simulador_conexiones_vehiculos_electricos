/**
 * Didaktikos · Sesión local del sitio
 * ---------------------------------------------------------------------------
 * Fuente única de verdad del acceso a las demos.
 *
 * AVISO DE SEGURIDAD: la validación de credenciales ocurre en el navegador y
 * la "sesión" es un objeto en localStorage. No protege recursos de una persona
 * con acceso al equipo ni sustituye a una autenticación real; solo separa la
 * landing y el wiki de las demos, igual que el login de Google (que decodifica
 * el JWT sin verificar la firma).
 *
 * Contrato:
 *   clave      didaktikos.session
 *   valor      { user: { name, provider, ... }, ts: <epoch ms> }
 *   respaldo   sessionStorage (misma clave, si localStorage falla)
 *   borrado    "Cerrar sesión" elimina ambas copias
 */
(function () {
  "use strict";

  var KEY = "didaktikos.session";
  var LEGACY_KEY = "didaktikos.auth";
  var THEME_LANG_REMEMBER = "simulador_lang";
  var DEMO_USER = "didaktiko";
  var DEMO_PASSWORD = "demo";

  /* ---------------------------------------------------------------- storage */

  function readRaw(store) {
    try {
      return store.getItem(KEY);
    } catch (_) {
      return null;
    }
  }

  function parseSession(raw) {
    if (!raw) return null;
    try {
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || !data.user || typeof data.user !== "object") {
        return null;
      }
      var ts = Number(data.ts);
      if (!isFinite(ts) || ts <= 0) return null;
      if (!data.user.name) return null;
      return { user: data.user, ts: ts };
    } catch (_) {
      return null;
    }
  }

  function get() {
    var session = parseSession(readRaw(localStorage));
    if (session) return session;
    session = parseSession(readRaw(sessionStorage));
    if (session) return session;
    return null;
  }

  function isActive() {
    return get() !== null;
  }

  function currentUser() {
    var session = get();
    return session ? session.user : null;
  }

  function save(user) {
    if (!user || typeof user !== "object") return false;
    var payload = JSON.stringify({ user: user, ts: Date.now() });
    try {
      localStorage.setItem(KEY, payload);
      try {
        sessionStorage.removeItem(KEY);
      } catch (_) {}
      return true;
    } catch (_) {
      try {
        sessionStorage.setItem(KEY, payload);
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  function clear() {
    try {
      localStorage.removeItem(KEY);
    } catch (_) {}
    try {
      sessionStorage.removeItem(KEY);
    } catch (_) {}
    // La identidad de Google ya no mantiene acceso por sí sola.
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch (_) {}
    try {
      sessionStorage.removeItem(LEGACY_KEY);
    } catch (_) {}
  }

  /* ------------------------------------------------------------------ login */

  /**
   * Valida las credenciales locales del seminario.
   * @returns {{ok:boolean, code?:string, user?:Object}}
   */
  function login(username, password) {
    var user = String(username == null ? "" : username).trim();
    var pass = String(password == null ? "" : password);

    if (!user || !pass) {
      return { ok: false, code: "empty" };
    }
    if (user.toLowerCase() !== DEMO_USER || pass !== DEMO_PASSWORD) {
      return { ok: false, code: "credentials" };
    }

    var profile = {
      name: user.toLowerCase(),
      displayName: "Didaktiko",
      provider: "local",
      role: "student"
    };
    if (!save(profile)) {
      return { ok: false, code: "storage" };
    }
    announce(profile);
    return { ok: true, user: profile };
  }

  /**
   * Alta de sesión con una identidad externa (por ejemplo Google).
   * NUNCA sustituye la puerta: solo crea la misma sesión local.
   */
  function loginWithProfile(profile) {
    if (!profile || typeof profile !== "object" || !profile.name) {
      return { ok: false, code: "credentials" };
    }
    var user = {
      name: String(profile.name),
      displayName: String(profile.displayName || profile.name),
      email: profile.email ? String(profile.email) : "",
      picture: profile.picture ? String(profile.picture) : "",
      provider: String(profile.provider || "external"),
      role: "student"
    };
    if (!save(user)) {
      return { ok: false, code: "storage" };
    }
    announce(user);
    return { ok: true, user: user };
  }

  function applyServerUserEnvelope(u) {
    var profile = {
      name: u.username,
      displayName: u.displayName || u.username,
      email: u.email || "",
      picture: u.avatarUrl || "",
      provider: "mariadb",
      role: u.primaryRole || "alumno",
      roles: u.roles || [],
      matricula: u.matricula || null,
      preferences: u.preferences || null,
      gamification: u.gamification || null
    };
    if (!save(profile)) {
      return { ok: false, code: "storage" };
    }
    if (u.preferences) {
      try {
        if (u.preferences.theme) localStorage.setItem("ddk_theme", u.preferences.theme);
        localStorage.setItem("ddk_mode", u.preferences.darkMode ? "dark" : "light");
        if (u.preferences.lang && window.I18N && typeof window.I18N.setLang === "function") {
          window.I18N.setLang(u.preferences.lang);
        }
      } catch (_) {}
    }
    announce(profile);
    return { ok: true, user: profile };
  }

  function isLocalDevOrigin() {
    var proto = window.location.protocol;
    var host = window.location.hostname;
    return proto === "file:" || host === "localhost" || host === "127.0.0.1" || host === "::1";
  }

  function loginAsync(username, password, nextPath) {
    var user = String(username == null ? "" : username).trim();
    var pass = String(password == null ? "" : password);
    if (!user || !pass) {
      return Promise.resolve({ ok: false, code: "empty" });
    }
    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      return Promise.resolve(login(user, pass));
    }
    return window.DidakApi.post("auth/login", {
      username: user,
      password: pass,
      next: nextPath || readNextParam() || ""
    }).then(function (res) {
      if (res.offline || (isLocalDevOrigin() && (res.status === 404 || res.status === 405 || res.status === 501))) {
        if (isLocalDevOrigin()) {
          return login(user, pass);
        }
        return { ok: false, code: "offline", error: "No hay conexión con el servidor de autenticación." };
      }
      if (!res.ok || !res.data || !res.data.ok || !res.data.user) {
        var code = (res.data && res.data.code) || "credentials";
        return { ok: false, code: code, error: res.data && res.data.error };
      }
      return applyServerUserEnvelope(res.data.user);
    });
  }

  function registerAsync(payload) {
    var data = payload || {};
    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      return Promise.resolve({ ok: false, code: "offline", error: "El registro requiere conexión al servidor." });
    }
    return window.DidakApi.post("auth/register", {
      fullName: String(data.fullName || "").trim(),
      username: String(data.username || "").trim(),
      email: String(data.email || "").trim(),
      password: String(data.password || ""),
      passwordConfirm: String(data.passwordConfirm || ""),
      next: data.next || readNextParam() || ""
    }).then(function (res) {
      if (res.offline) {
        return { ok: false, code: "offline", error: "No hay conexión con el servidor." };
      }
      if (!res.ok || !res.data || !res.data.ok || !res.data.user) {
        return {
          ok: false,
          code: (res.data && res.data.code) || "register_error",
          error: (res.data && res.data.error) || "No se pudo completar el registro."
        };
      }
      return applyServerUserEnvelope(res.data.user);
    });
  }

  function loginGoogleAsync(credential, nextPath) {
    var token = String(credential || "").trim();
    if (!token) {
      return Promise.resolve({ ok: false, code: "missing_credential" });
    }
    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) {
      return Promise.resolve({ ok: false, offline: true, code: "offline" });
    }
    return window.DidakApi.post("auth/google", {
      credential: token,
      next: nextPath || readNextParam() || ""
    }).then(function (res) {
      if (res.offline) {
        return { ok: false, offline: true, code: "offline" };
      }
      if (!res.ok || !res.data || !res.data.ok || !res.data.user) {
        return {
          ok: false,
          code: (res.data && res.data.code) || "google_auth_failed",
          error: res.data && res.data.error
        };
      }
      var applied = applyServerUserEnvelope(res.data.user);
      if (applied && applied.ok) {
        applied.isNewUser = Boolean(res.data.isNewUser);
      }
      return applied;
    });
  }

  function logout(redirectTo) {
    clear();
    window.dispatchEvent(new CustomEvent("didaktikos:session", { detail: { user: null } }));
    var finishRedirect = function () {
      if (typeof redirectTo === "string" && redirectTo) {
        window.location.replace(redirectTo);
      }
    };
    if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
      window.DidakApi.post("auth/logout", {}).then(finishRedirect, finishRedirect);
    } else {
      finishRedirect();
    }
  }

  function announce(user) {
    window.dispatchEvent(new CustomEvent("didaktikos:session", { detail: { user: user } }));
  }

  /* ------------------------------------------------------------- navegación */

  /** Profundidad declarada por la página en <html data-site-root="../">. */
  function siteRootDepth() {
    var root = document.documentElement.getAttribute("data-site-root") || "";
    var matches = root.match(/\.\.\//g);
    return matches ? matches.length : 0;
  }

  /** Ruta de la página actual relativa a la raíz de Simulador/. */
  function currentRelativePath() {
    var parts = window.location.pathname.split("/").filter(Boolean);
    var depth = siteRootDepth();
    var take = Math.min(depth + 1, parts.length);
    return parts.slice(parts.length - take).join("/") +
      window.location.search + window.location.hash;
  }

  /** Solo rutas relativas internas: evita redirecciones abiertas. */
  function safeNext(next) {
    if (!next || typeof next !== "string") return null;
    var cleaned = next.replace(/\\/g, "/").replace(/^\/+/, "");
    if (!cleaned || cleaned.indexOf("://") !== -1 || cleaned.indexOf("\u0000") !== -1) {
      return null;
    }
    var pathPart = cleaned.split(/[?#]/)[0];
    if (pathPart.split("/").indexOf("..") !== -1) return null;
    if (!/^[A-Za-z0-9._~\-/%]+(\?[^#\s]*)?(#\S*)?$/.test(cleaned)) return null;
    return cleaned;
  }

  function loginUrl(loginPath, next) {
    var target = safeNext(next) || currentRelativePath();
    return loginPath + "?next=" + encodeURIComponent(target);
  }

  /**
   * Puerta de acceso. Debe llamarse en el <head> de toda ruta de demo,
   * antes de cargar el motor de simulación.
   * @returns {Object|null} usuario activo, o null si redirige.
   */
  function requireSession(options) {
    var opts = options || {};
    var user = currentUser();
    var loginPath = opts.loginPath || "login.html";
    var next = opts.next || currentRelativePath();
    if (!user) {
      // Evita el destello del contenido protegido mientras el navegador navega.
      document.documentElement.style.visibility = "hidden";
      window.location.replace(loginUrl(loginPath, next));
      return null;
    }
    // Verifica la cookie HttpOnly en MariaDB cuando corre bajo HTTP/HTTPS
    if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
      window.DidakApi.get("auth/me").then(function (res) {
        if (!res.offline && res.status === 401) {
          clear();
          window.location.replace(loginUrl(loginPath, next));
        } else if (res.ok && res.data && res.data.ok && res.data.user) {
          applyServerUserEnvelope(res.data.user);
        }
      });
    }
    return user;
  }

  function readNextParam() {
    try {
      var params = new URLSearchParams(window.location.search);
      return safeNext(params.get("next"));
    } catch (_) {
      return null;
    }
  }

  function redirectAfterLogin(fallback) {
    var next = readNextParam();
    window.location.replace(next || fallback || "hub.html");
  }

  /* ------------------------------------------------------------ session UI */

  function applySessionUI() {
    var session = get();
    var user = session ? session.user : null;

    document.querySelectorAll("[data-session-user]").forEach(function (el) {
      el.textContent = user ? (user.displayName || user.name) : "";
    });
    document.querySelectorAll("[data-session-email]").forEach(function (el) {
      el.textContent = user && user.email ? user.email : "";
    });
    document.querySelectorAll("[data-session-initials]").forEach(function (el) {
      el.textContent = user ? initialsOf(user.displayName || user.name) : "";
    });
    document.querySelectorAll("[data-session-when]").forEach(function (el) {
      el.textContent = session ? new Date(session.ts).toLocaleString() : "";
    });

    document.querySelectorAll("[data-session-guest]").forEach(function (el) {
      el.hidden = Boolean(user);
    });
    document.querySelectorAll("[data-session-member]").forEach(function (el) {
      el.hidden = !user;
    });
    var role = user && (user.role || user.primaryRole);
    var isStaff = Boolean(user && (
      role === "profesor_evaluador" ||
      role === "admin_global" ||
      (Array.isArray(user.roles) && user.roles.some(function (r) {
        var code = (r && typeof r === "object") ? r.code : r;
        return code === "profesor_evaluador" || code === "admin_global";
      }))
    ));
    document.querySelectorAll("[data-role-staff]").forEach(function (el) {
      el.hidden = !isStaff;
    });

    document.querySelectorAll("[data-session-logout]").forEach(function (btn) {
      if (btn.dataset.sessionBound === "1") return;
      btn.dataset.sessionBound = "1";
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        logout(btn.getAttribute("data-session-logout") || "");
      });
    });

    document.querySelectorAll("[data-session-name-bind]").forEach(function (el) {
      if (!user) return;
      el.textContent = (el.textContent || "").replace("{user}", user.displayName || user.name);
    });

    // Si hay sesión activa, evita pasar por login.html?next=... al cambiar de curso/área.
    document.querySelectorAll('a[href*="login.html?next="]').forEach(function (link) {
      if (!link.dataset.loginHref) {
        link.dataset.loginHref = link.getAttribute("href") || "";
      }
      if (!user) {
        link.setAttribute("href", link.dataset.loginHref);
        return;
      }
      var raw = link.dataset.loginHref;
      var qIdx = raw.indexOf("?next=");
      if (qIdx < 0) return;
      var prefix = raw.slice(0, raw.indexOf("login.html"));
      var nextVal = safeNext(decodeURIComponent(raw.slice(qIdx + 6)));
      if (nextVal) {
        link.setAttribute("href", prefix + nextVal);
      }
    });
  }

  function initialsOf(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || "?").slice(0, 2).toUpperCase();
  }

  window.DidakSession = {
    KEY: KEY,
    DEMO_USER: DEMO_USER,
    DEMO_PASSWORD: DEMO_PASSWORD,
    get: get,
    getUser: currentUser,
    isActive: isActive,
    save: save,
    clear: clear,
    login: login,
    loginAsync: loginAsync,
    registerAsync: registerAsync,
    loginGoogleAsync: loginGoogleAsync,
    loginWithProfile: loginWithProfile,
    logout: logout,
    requireSession: requireSession,
    currentRelativePath: currentRelativePath,
    safeNext: safeNext,
    loginUrl: loginUrl,
    readNextParam: readNextParam,
    redirectAfterLogin: redirectAfterLogin,
    applySessionUI: applySessionUI,
    LANG_KEY: THEME_LANG_REMEMBER
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applySessionUI);
  } else {
    applySessionUI();
  }
})();
