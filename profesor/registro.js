// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
(function () {
  "use strict";

  var institutions = [];
  var campuses = [];

  function byId(id) { return document.getElementById(id); }

  function renderCampuses(instId) {
    var sel = byId("pr_campus");
    if (!sel) return;
    var list = campuses.filter(function (c) { return String(c.institution_id) === String(instId); });
    sel.innerHTML = list.length
      ? list.map(function (c) { return '<option value="' + c.id + '">' + c.name + "</option>"; }).join("")
      : '<option value="">Campus Principal</option>';
  }

  function loadInstitutions() {
    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) return;
    window.DidakApi.get("institutions").then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) return;
      institutions = res.data.institutions || [];
      campuses = res.data.campuses || [];
      var sel = byId("pr_institution");
      if (!sel) return;
      sel.innerHTML = institutions.map(function (i) {
        return '<option value="' + i.id + '">' + i.name + " (" + i.code + ")</option>";
      }).join("");
      if (institutions[0]) renderCampuses(institutions[0].id);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadInstitutions();

    var instSel = byId("pr_institution");
    var newChk = byId("pr_new_inst_chk");
    var newBox = byId("pr_new_inst_box");
    var campWrap = byId("pr_campus_wrap");
    var statusEl = byId("pr_status");
    var togglePw = byId("pr_toggle_pw");
    var pwInput = byId("pr_password");

    if (togglePw && pwInput) {
      togglePw.addEventListener("click", function () {
        var isPw = pwInput.type === "password";
        pwInput.type = isPw ? "text" : "password";
        togglePw.textContent = isPw ? "🙈" : "👁️";
      });
    }

    if (instSel) {
      instSel.addEventListener("change", function () {
        renderCampuses(instSel.value);
      });
    }

    if (newChk) {
      newChk.addEventListener("change", function () {
        var custom = newChk.checked;
        if (newBox) newBox.hidden = !custom;
        if (instSel) instSel.disabled = custom;
        if (campWrap) campWrap.hidden = custom;
      });
    }

    var form = byId("prof_reg_form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (statusEl) statusEl.textContent = "Registrando cuenta docente...";
        var isNew = Boolean(newChk && newChk.checked);
        var payload = {
          fullName: byId("pr_name").value.trim(),
          email: byId("pr_email").value.trim(),
          phone: byId("pr_phone").value.trim(),
          curp: byId("pr_curp").value.trim(),
          rfc: byId("pr_rfc").value.trim(),
          password: byId("pr_password").value
        };
        if (isNew) {
          payload.newInstitutionName = byId("pr_new_inst_name").value.trim();
          payload.newInstitutionCode = byId("pr_new_inst_code").value.trim();
          payload.newCampusName = byId("pr_new_campus_name").value.trim();
        } else {
          payload.institutionId = instSel ? Number(instSel.value) : null;
          payload.campusId = byId("pr_campus") && byId("pr_campus").value ? Number(byId("pr_campus").value) : null;
        }

        window.DidakApi.post("teachers/register", payload).then(function (res) {
          if (!res || !res.ok || !res.data || !res.data.ok) {
            var err = (res && res.data && res.data.error) || "registration_failed";
            if (statusEl) statusEl.textContent = "Error: " + err;
            return;
          }
          if (window.DidakSession && typeof window.DidakSession.refreshFromServer === "function") {
            window.DidakSession.refreshFromServer().then(function () {
              window.location.href = "index.html";
            });
          } else {
            window.location.href = "index.html";
          }
        });
      });
    }
  });
})();
