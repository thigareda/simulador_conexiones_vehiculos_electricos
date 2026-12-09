// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
(function () {
  "use strict";

  var GROUPS = [];
  var STUDENTS = [];

  function byId(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function isStaffUser() {
    var user = window.DidakSession && window.DidakSession.getUser ? window.DidakSession.getUser() : null;
    if (!user) return false;
    var roles = Array.isArray(user.roles) ? user.roles : [user.primaryRole];
    return roles.indexOf("profesor_evaluador") !== -1 || roles.indexOf("admin_global") !== -1;
  }

  function switchTab(tabName) {
    document.querySelectorAll(".prof-tab-btn").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-tab") === tabName);
    });
    ["groups", "students", "evals"].forEach(function (t) {
      var p = byId("tab_" + t);
      if (p) p.hidden = (t !== tabName);
    });
    if (tabName === "students") loadStudents();
    if (tabName === "evals") loadEvaluations();
  }

  function loadGroups() {
    return window.DidakApi.get("teacher/groups").then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) return;
      GROUPS = res.data.groups || [];
      renderGroups();
      populateGroupSelects();
    });
  }

  function populateGroupSelects() {
    var filterSel = byId("ps_filter_group");
    var evalSel = byId("pe_group_select");
    if (filterSel) {
      filterSel.innerHTML = '<option value="">Todos mis grupos</option>' +
        GROUPS.map(function (g) { return '<option value="' + g.id + '">' + esc(g.group_code + " · " + g.name) + "</option>"; }).join("");
    }
    if (evalSel) {
      evalSel.innerHTML = GROUPS.map(function (g) {
        return '<option value="' + g.id + '">' + esc(g.group_code + " · " + g.name) + "</option>";
      }).join("");
      if (GROUPS[0]) {
        updateCsvLink(GROUPS[0].id);
      }
    }
  }

  function updateCsvLink(groupId) {
    var a = byId("pe_download_csv");
    if (a && groupId) {
      a.href = "../api/v1/teacher/groups/" + encodeURIComponent(groupId) + "/grades.csv";
    }
  }

  function renderGroups() {
    var tbody = byId("prof_groups_tbody");
    if (!tbody) return;
    if (!GROUPS.length) {
      tbody.innerHTML = '<tr><td colspan="5">Aún no tienes grupos creados.</td></tr>';
      return;
    }
    tbody.innerHTML = GROUPS.map(function (g) {
      return "<tr>" +
        "<td><strong>" + esc(g.group_code) + "</strong></td>" +
        "<td>" + esc(g.name) + "</td>" +
        "<td>" + esc(g.institution_name) + " (" + esc(g.campus_name) + ")</td>" +
        "<td>" + Number(g.active_students || 0) + " / " + Number(g.max_students || 40) + "</td>" +
        '<td><button type="button" class="site-btn site-btn--play site-btn--sm" data-invite-gid="' + g.id + '">📱 Invitar (QR / Enlace)</button></td>' +
        "</tr>";
    }).join("");

    tbody.querySelectorAll("[data-invite-gid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openInviteModal(Number(btn.getAttribute("data-invite-gid")));
      });
    });
  }

  function openInviteModal(groupId) {
    var group = GROUPS.find(function (g) { return Number(g.id) === Number(groupId); });
    var modal = byId("prof_qr_modal");
    var title = byId("pq_title");
    var body = byId("pq_body");
    if (!modal || !body) return;
    if (title) title.textContent = "Invitar alumnos · " + (group ? group.group_code : groupId);
    modal.hidden = false;
    body.innerHTML = "<p>Cargando invitaciones...</p>";

    window.DidakApi.get("teacher/groups/" + groupId + "/invites").then(function (res) {
      var list = (res && res.ok && res.data && res.data.invites) ? res.data.invites : [];
      var activeInv = list.find(function (i) { return i.is_active && !i.revoked_at; }) || null;
      if (!activeInv) {
        window.DidakApi.post("teacher/groups/" + groupId + "/invites", { label: "Invitación principal" }).then(function () {
          openInviteModal(groupId);
        });
        return;
      }

      var fullUrl = window.location.origin + "/unirse.html?invite=" + encodeURIComponent(activeInv.token);
      var svgHtml = window.DidakQRCode ? window.DidakQRCode.toSvg(fullUrl, { size: 210 }) : "";

      body.innerHTML =
        '<div class="prof-qr-box">' +
          '<div id="pq_svg_wrap">' + svgHtml + "</div>" +
          '<div>Código corto de salón: <strong style="font-size:1.1rem;letter-spacing:1px;">' + esc(activeInv.join_code) + "</strong></div>" +
          '<input class="field-input" type="text" readonly value="' + esc(fullUrl) + '" id="pq_url_input">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">' +
            '<button type="button" class="site-btn site-btn--play site-btn--sm" id="pq_copy">📋 Copiar enlace</button>' +
            '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="pq_dl_svg">⬇ Descargar QR SVG</button>' +
            '<button type="button" class="site-btn site-btn--ghost site-btn--sm" id="pq_regen">🔄 Revocar y regenerar</button>' +
          "</div>" +
          '<small style="color:var(--ddk-text-secondary);">Usos registrados: ' + Number(activeInv.uses_count || 0) + "</small>" +
        "</div>";

      byId("pq_copy").addEventListener("click", function () {
        var inp = byId("pq_url_input");
        if (inp) {
          inp.select();
          if (navigator.clipboard) navigator.clipboard.writeText(inp.value).catch(function () {});
        }
      });

      byId("pq_dl_svg").addEventListener("click", function () {
        var blob = new Blob([svgHtml], { type: "image/svg+xml;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "qr_" + (group ? group.group_code : groupId) + ".svg";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });

      byId("pq_regen").addEventListener("click", function () {
        window.DidakApi.request("DELETE", "teacher/groups/" + groupId + "/invites/" + activeInv.id).then(function () {
          return window.DidakApi.post("teacher/groups/" + groupId + "/invites", { label: "Nueva invitación" });
        }).then(function () {
          openInviteModal(groupId);
        });
      });
    });
  }

  function loadStudents() {
    var q = byId("ps_search") ? byId("ps_search").value.trim() : "";
    var gid = byId("ps_filter_group") ? byId("ps_filter_group").value : "";
    var url = "teacher/students?q=" + encodeURIComponent(q) + (gid ? "&groupId=" + encodeURIComponent(gid) : "");
    window.DidakApi.get(url).then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) return;
      STUDENTS = res.data.students || [];
      renderStudents();
    });
  }

  function renderStudents() {
    var tbody = byId("prof_students_tbody");
    if (!tbody) return;
    if (!STUDENTS.length) {
      tbody.innerHTML = '<tr><td colspan="6">Sin alumnos inscritos en este filtro.</td></tr>';
      return;
    }
    tbody.innerHTML = STUDENTS.map(function (s) {
      return "<tr>" +
        "<td><strong>" + esc(s.full_name || s.username) + "</strong><br><small>" + esc(s.email) + "</small></td>" +
        "<td>" + esc(s.matricula || "—") + "</td>" +
        "<td>" + esc(s.group_code) + "</td>" +
        "<td>" + esc(s.origen_alta) + "</td>" +
        "<td>" + (s.mejor_puntaje_pct != null ? esc(s.mejor_puntaje_pct) + "%" : "—") + "</td>" +
        '<td style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="site-btn site-btn--ghost site-btn--sm" data-move-sid="' + s.student_user_id + '">⇄ Asignar grupo</button>' +
          '<button type="button" class="site-btn site-btn--ghost site-btn--sm" data-drop-gid="' + s.group_id + '" data-drop-sid="' + s.student_user_id + '">🗑 Quitar</button>' +
        "</td>" +
        "</tr>";
    }).join("");

    tbody.querySelectorAll("[data-move-sid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openAssignModal(Number(btn.getAttribute("data-move-sid")));
      });
    });
    tbody.querySelectorAll("[data-drop-sid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var gid = Number(btn.getAttribute("data-drop-gid"));
        var sid = Number(btn.getAttribute("data-drop-sid"));
        if (!window.confirm("¿Dar de baja a este alumno del grupo? Se conservará su historial de intentos.")) return;
        window.DidakApi.request("DELETE", "teacher/groups/" + gid + "/students/" + sid).then(loadStudents);
      });
    });
  }

  function openAssignModal(studentId) {
    var modal = byId("prof_detail_modal");
    var title = byId("pd_title");
    var body = byId("pd_body");
    if (!modal || !body) return;
    if (title) title.textContent = "Asignar / Mover alumno a grupos";
    modal.hidden = false;
    body.innerHTML =
      '<div style="display:grid;gap:8px;">' +
      GROUPS.map(function (g) {
        return '<label style="display:flex;gap:8px;align-items:center;">' +
          '<input type="checkbox" class="pd_grp_chk" value="' + g.id + '"> ' + esc(g.group_code + " · " + g.name) + "</label>";
      }).join("") +
      '<button type="button" class="site-btn site-btn--play" id="pd_save_assign">Guardar asignación</button>' +
      "</div>";

    byId("pd_save_assign").addEventListener("click", function () {
      var ids = [];
      body.querySelectorAll(".pd_grp_chk:checked").forEach(function (c) { ids.push(Number(c.value)); });
      if (!ids.length) return;
      window.DidakApi.post("teacher/students/" + studentId + "/assign-groups", {
        groupIds: ids,
        replaceExisting: true
      }).then(function () {
        modal.hidden = true;
        loadStudents();
      });
    });
  }

  function loadEvaluations() {
    var gid = byId("pe_group_select") ? byId("pe_group_select").value : (GROUPS[0] && GROUPS[0].id);
    if (!gid) return;
    updateCsvLink(gid);
    window.DidakApi.get("teacher/groups/" + gid + "/evaluations").then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) return;
      var tbody = byId("prof_evals_tbody");
      var attempts = res.data.attempts || [];
      if (!tbody) return;
      if (!attempts.length) {
        tbody.innerHTML = '<tr><td colspan="7">Sin intentos registrados en este grupo.</td></tr>';
        return;
      }
      tbody.innerHTML = attempts.map(function (a) {
        return "<tr>" +
          "<td>" + esc(a.attempt_code) + "</td>" +
          "<td>" + esc(a.student_name) + " (" + esc(a.matricula || "—") + ")</td>" +
          "<td>v" + esc(a.bank_version || "1.0") + "</td>" +
          "<td>" + esc(a.status) + "</td>" +
          "<td><strong>" + esc(a.teacher_override_score_pct ?? a.auto_score_pct) + "%</strong></td>" +
          "<td>" + Number(a.infractions_count || 0) + "</td>" +
          '<td><button type="button" class="site-btn site-btn--ghost site-btn--sm" data-att-code="' + esc(a.attempt_code) + '">Ver detalle</button></td>' +
          "</tr>";
      }).join("");

      tbody.querySelectorAll("[data-att-code]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          openAttemptDetail(btn.getAttribute("data-att-code"));
        });
      });
    });
  }

  function openAttemptDetail(code) {
    var modal = byId("prof_detail_modal");
    var title = byId("pd_title");
    var body = byId("pd_body");
    if (!modal || !body) return;
    if (title) title.textContent = "Detalle de intento · " + code;
    modal.hidden = false;
    body.innerHTML = "<p>Cargando reactivos...</p>";
    window.DidakApi.get("teacher/attempts/" + encodeURIComponent(code)).then(function (res) {
      if (!res || !res.ok || !res.data || !res.data.ok) {
        body.innerHTML = "<p>No se pudo cargar el detalle.</p>";
        return;
      }
      var qs = res.data.questions || [];
      body.innerHTML = qs.map(function (q) {
        return '<div style="padding:8px 0;border-bottom:1px solid var(--ddk-border-subtle);">' +
          "<strong>#" + (q.order + 1) + " [" + esc(q.tipo || q.kind) + "]</strong> · Puntaje: " +
          (q.scorePartial != null ? q.scorePartial : (q.isCorrect ? 1 : 0)) + "<br>" +
          "<small>" + esc(q.prompt) + "</small></div>";
      }).join("");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.addEventListener("didaktikos:session-ready", initPanel);
    setTimeout(initPanel, 400);

    var initialized = false;
    function initPanel() {
      if (initialized) return;
      var user = window.DidakSession && window.DidakSession.getUser ? window.DidakSession.getUser() : null;
      if (!user) return;
      initialized = true;

      if (!isStaffUser()) {
        if (byId("prof_forbidden")) byId("prof_forbidden").hidden = false;
        return;
      }
      if (byId("prof_workspace")) byId("prof_workspace").hidden = false;
      loadGroups();
    }

    document.querySelectorAll(".prof-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { switchTab(btn.getAttribute("data-tab")); });
    });

    var createForm = byId("prof_create_group_form");
    if (createForm) {
      createForm.addEventListener("submit", function (e) {
        e.preventDefault();
        window.DidakApi.post("teacher/groups", {
          name: byId("pg_name").value.trim(),
          groupCode: byId("pg_code").value.trim(),
          scheduleSummary: byId("pg_schedule").value.trim(),
          maxStudents: Number(byId("pg_max").value || 40)
        }).then(function (res) {
          var st = byId("pg_status");
          if (!res || !res.ok || !res.data || !res.data.ok) {
            if (st) st.textContent = "No se pudo crear el grupo.";
            return;
          }
          if (st) st.textContent = "Grupo creado: " + res.data.groupCode;
          createForm.reset();
          loadGroups();
        });
      });
    }

    byId("ps_refresh")?.addEventListener("click", loadStudents);
    byId("ps_filter_group")?.addEventListener("change", loadStudents);
    byId("pe_group_select")?.addEventListener("change", loadEvaluations);
    byId("pq_close")?.addEventListener("click", function () { byId("prof_qr_modal").hidden = true; });
    byId("pd_close")?.addEventListener("click", function () { byId("prof_detail_modal").hidden = true; });
  });
})();
