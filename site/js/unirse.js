// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
(function () {
  "use strict";

  function byId(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var token = (params.get("invite") || params.get("code") || "").trim();
    var metaBox = byId("unirse_meta");
    var regForm = byId("unirse_reg_form");
    var loggedBox = byId("unirse_join_logged");
    var statusEl = byId("unirse_status");

    if (!token) {
      if (metaBox) metaBox.textContent = (window.I18N && window.I18N.t("unirse_missing_token")) || "Falta el token o código de invitación en la URL.";
      return;
    }

    window.DidakApi.get("invites/" + encodeURIComponent(token)).then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) {
        if (metaBox) metaBox.textContent = "Invitación no encontrada o inválida.";
        return;
      }
      var st = res.data.status;
      var inv = res.data.invite;
      if (metaBox) {
        metaBox.innerHTML =
          "<strong>" + esc(inv.groupName) + "</strong> (" + esc(inv.groupCode) + ")<br>" +
          "Curso: " + esc(inv.courseTitle) + "<br>" +
          "Institución: " + esc(inv.institutionName) + " · " + esc(inv.campusName) + "<br>" +
          "Profesor: " + esc(inv.teacherName);
      }

      if (st !== "valid") {
        if (statusEl) statusEl.textContent = "Esta invitación no está disponible (" + st + ").";
        return;
      }

      if (window.DidakSession && window.DidakSession.isActive()) {
        if (loggedBox) loggedBox.hidden = false;
      } else {
        if (regForm) regForm.hidden = false;
      }
    });

    var joinBtn = byId("unirse_btn_join_existing");
    if (joinBtn) {
      joinBtn.addEventListener("click", function () {
        window.DidakApi.post("invites/" + encodeURIComponent(token) + "/join", {}).then(function (res) {
          if (!res || !res.ok || !res.data || !res.data.ok) {
            if (statusEl) statusEl.textContent = "No se pudo completar la inscripción.";
            return;
          }
          window.location.href = "hub.html";
        });
      });
    }

    if (regForm) {
      regForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var p1 = byId("un_password").value;
        var p2 = byId("un_password2").value;
        if (p1 !== p2) {
          if (statusEl) statusEl.textContent = "Las contraseñas no coinciden.";
          return;
        }
        if (statusEl) statusEl.textContent = "Creando tu cuenta e inscribiendo...";
        window.DidakApi.post("invites/" + encodeURIComponent(token) + "/register-and-join", {
          fullName: byId("un_name").value.trim(),
          email: byId("un_email").value.trim(),
          matricula: byId("un_matricula").value.trim(),
          password: p1
        }).then(function (res) {
          if (!res || !res.ok || !res.data || !res.data.ok) {
            var err = (res && res.data && res.data.error) || "error";
            if (statusEl) statusEl.textContent = "Error: " + err;
            return;
          }
          if (window.DidakSession && typeof window.DidakSession.refreshFromServer === "function") {
            window.DidakSession.refreshFromServer().then(function () {
              window.location.href = "hub.html";
            });
          } else {
            window.location.href = "hub.html";
          }
        });
      });
    }
  });
})();
