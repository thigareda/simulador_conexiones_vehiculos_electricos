/**
 * Didaktikos · Cliente API Híbrido (MariaDB / Offline-First)
 * ---------------------------------------------------------------------------
 * Detecta si la aplicación corre bajo HTTP/HTTPS con backend activo (/api/v1/*)
 * o en modo offline por file://. Adjunta automáticamente cookies HttpOnly
 * (same-origin) y la cabecera anti-CSRF X-Didaktikos-CSRF: 1.
 */
(function () {
  "use strict";

  function rootPrefix() {
    return document.documentElement.getAttribute("data-site-root") || "";
  }

  function isHttpOrigin() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
  }

  function apiUrl(endpoint) {
    var clean = String(endpoint || "").replace(/^\/+/, "");
    return rootPrefix() + "api/v1/" + clean;
  }

  async function request(method, endpoint, body) {
    if (!isHttpOrigin()) {
      return { ok: false, offline: true, status: 0, data: null };
    }
    var headers = { "X-Didaktikos-CSRF": "1" };
    var opts = {
      method: method,
      credentials: "same-origin",
      headers: headers,
    };
    if (body !== undefined && method !== "GET" && method !== "HEAD") {
      headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    try {
      var res = await window.fetch(apiUrl(endpoint), opts);
      var data = null;
      try {
        data = await res.json();
      } catch (_) {}
      return { ok: res.ok, offline: false, status: res.status, data: data };
    } catch (_) {
      return { ok: false, offline: true, status: 0, data: null };
    }
  }

  function syncPreferences(partial) {
    if (!isHttpOrigin()) return Promise.resolve({ ok: false, offline: true, status: 0, data: null });
    if (!window.DidakSession || !window.DidakSession.isActive()) {
      return Promise.resolve({ ok: false, offline: true, status: 0, data: null });
    }
    return request("PATCH", "user/preferences", partial).catch(function () {
      return { ok: false, offline: true, status: 0, data: null };
    });
  }

  window.DidakApi = {
    isHttpOrigin: isHttpOrigin,
    request: request,
    get: function (ep) { return request("GET", ep); },
    post: function (ep, body) { return request("POST", ep, body); },
    patch: function (ep, body) { return request("PATCH", ep, body); },
    syncPreferences: syncPreferences,
  };

  window.addEventListener("sim:langchange", function (event) {
    var lang = event && event.detail && event.detail.lang;
    if (lang) syncPreferences({ lang: lang });
  });
})();
