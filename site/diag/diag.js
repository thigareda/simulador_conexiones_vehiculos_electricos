/**
 * Didaktikos · Cliente frontend del Sistema Experto de Fallas AMEF
 * Compatible con CSP estricta (script-src 'self').
 */
(function () {
  "use strict";

  var LIMIT = 20;
  var state = { offset: 0, total: 0 };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hasEditorRole() {
    var u = window.DidakSession && window.DidakSession.getUser();
    if (!u) return false;
    var roles = Array.isArray(u.roles) ? u.roles.map(function (r) { return r.code || r; }) : [u.role];
    return roles.indexOf("profesor_evaluador") !== -1 || roles.indexOf("admin_global") !== -1;
  }

  function isAdminRole() {
    var u = window.DidakSession && window.DidakSession.getUser();
    if (!u) return false;
    var roles = Array.isArray(u.roles) ? u.roles.map(function (r) { return r.code || r; }) : [u.role];
    return roles.indexOf("admin_global") !== -1;
  }

  function computeAp(s, o, d) {
    var rpn = s * o * d;
    if (s >= 9 || (s >= 7 && o >= 6) || rpn > 200) return "H";
    if (rpn > 100 || s >= 7) return "M";
    return "L";
  }

  function apBadge(ap) {
    var safe = ["H", "M", "L"].indexOf(ap) !== -1 ? ap : "L";
    return '<span class="ap-badge ap-' + safe + '">' + safe + "</span>";
  }

  /* ------------------------------------------------------------- INDEX */
  function initIndex() {
    var newBtn = document.getElementById("diag_new_btn");
    if (newBtn && hasEditorRole()) newBtn.hidden = false;

    var sysSel = document.getElementById("f_system");
    var compSel = document.getElementById("f_component");
    var form = document.getElementById("diag_filter_form");

    Promise.all([
      window.DidakApi.get("diag/systems"),
      window.DidakApi.get("diag/components"),
    ]).then(function (res) {
      if (res[0].ok && res[0].data && res[0].data.systems && sysSel) {
        res[0].data.systems.forEach(function (s) {
          var opt = document.createElement("option");
          opt.value = s.code;
          opt.textContent = s.name + " (" + s.fault_count + ")";
          sysSel.appendChild(opt);
        });
      }
      if (res[1].ok && res[1].data && res[1].data.components && compSel) {
        res[1].data.components.forEach(function (c) {
          var opt = document.createElement("option");
          opt.value = c.code;
          opt.textContent = c.name + " (" + c.fault_count + ")";
          compSel.appendChild(opt);
        });
      }
    });

    function loadFaults() {
      var q = (document.getElementById("f_q") || {}).value || "";
      var sys = sysSel ? sysSel.value : "";
      var comp = compSel ? compSel.value : "";
      var ap = (document.getElementById("f_ap") || {}).value || "";
      var sev = (document.getElementById("f_severity") || {}).value || "";

      var qs = new URLSearchParams({
        q: q.trim(),
        system: sys,
        component: comp,
        ap: ap,
        severity: sev,
        limit: String(LIMIT),
        offset: String(state.offset),
      });

      window.DidakApi.get("diag/faults?" + qs.toString()).then(function (res) {
        var tbody = document.getElementById("diag_tbody");
        if (!tbody) return;
        if (!res.ok || !res.data || !res.data.ok) {
          tbody.innerHTML = '<tr><td colspan="7">Error al cargar el catálogo.</td></tr>';
          return;
        }
        state.total = res.data.total || 0;
        var rows = res.data.faults || [];
        var totalEl = document.getElementById("diag_total_label");
        var pageEl = document.getElementById("diag_page_label");
        if (totalEl) totalEl.textContent = state.total + " fallas encontradas";
        if (pageEl) {
          var pageNum = Math.floor(state.offset / LIMIT) + 1;
          var totalPages = Math.max(1, Math.ceil(state.total / LIMIT));
          pageEl.textContent = "Página " + pageNum + " de " + totalPages;
        }
        var prevBtn = document.getElementById("diag_prev");
        var nextBtn = document.getElementById("diag_next");
        if (prevBtn) prevBtn.disabled = state.offset <= 0;
        if (nextBtn) nextBtn.disabled = state.offset + LIMIT >= state.total;

        if (rows.length === 0) {
          tbody.innerHTML = '<tr><td colspan="7">Sin resultados con estos filtros.</td></tr>';
          return;
        }
        tbody.innerHTML = rows.map(function (f) {
          var imgHtml = f.image_path
            ? '<img class="diag-thumb" src="' + esc(f.image_path) + '" alt="' + esc(f.image_alt || f.code) + '">'
            : '<span class="diag-thumb-empty">sin img</span>';
          return "<tr>" +
            "<td>" + imgHtml + "</td>" +
            "<td><code>" + esc(f.code) + "</code></td>" +
            "<td>" + esc(f.componente_nombre) + "</td>" +
            "<td><strong>" + esc(f.mode_text) + "</strong><br><small>" + esc(f.severity_oper) + "</small></td>" +
            "<td>" + esc(f.amef_s) + " / " + esc(f.amef_o) + " / " + esc(f.amef_d) + "</td>" +
            "<td><strong>" + esc(f.rpn) + "</strong> " + apBadge(f.ap) + "</td>" +
            '<td><a class="site-btn site-btn--ghost" href="falla.html?code=' + encodeURIComponent(f.code) + '">Abrir</a></td>' +
          "</tr>";
        }).join("");
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        state.offset = 0;
        loadFaults();
      });
    }
    var prev = document.getElementById("diag_prev");
    var next = document.getElementById("diag_next");
    if (prev) prev.addEventListener("click", function () { state.offset = Math.max(0, state.offset - LIMIT); loadFaults(); });
    if (next) next.addEventListener("click", function () { if (state.offset + LIMIT < state.total) { state.offset += LIMIT; loadFaults(); } });

    loadFaults();
  }

  /* ------------------------------------------------------------ DETAIL */
  function initDetail() {
    var root = document.getElementById("diag_detail_root");
    if (!root) return;
    var code = new URLSearchParams(window.location.search).get("code") || "";
    if (!code) {
      root.innerHTML = '<div class="diag-card">Falta parámetro <code>?code=</code>. <a href="index.html">Volver</a></div>';
      return;
    }

    window.DidakApi.get("diag/faults/" + encodeURIComponent(code)).then(function (res) {
      if (!res.ok || !res.data || !res.data.ok) {
        root.innerHTML = '<div class="diag-card">No se encontró la falla <code>' + esc(code) + '</code>. <a href="index.html">Volver</a></div>';
        return;
      }
      var d = res.data;
      var f = d.fault;
      var editBtn = hasEditorRole()
        ? '<a class="site-btn site-btn--play" href="editor.html?code=' + encodeURIComponent(f.code) + '">Editar</a>'
        : "";
      var delBtn = isAdminRole()
        ? '<button type="button" id="diag_delete_btn" class="site-btn site-btn--ghost">Desactivar (borrado lógico)</button>'
        : "";

      var imgBlock = f.image_path
        ? '<img class="diag-hero-img" src="' + esc(f.image_path) + '" alt="' + esc(f.image_alt || f.code) + '">'
        : '<div class="diag-thumb-empty" style="width:100%;height:180px;font-size:0.9rem;">Sin imagen registrada</div>';

      root.innerHTML =
        '<div class="diag-head">' +
          "<div>" +
            '<span class="hero-badge">' + esc(f.code) + " · " + esc(f.sistema_nombre) + " · " + esc(f.componente_nombre) + "</span>" +
            "<h1>" + esc(f.mode_text) + "</h1>" +
          "</div>" +
          '<div class="diag-actions-bar">' +
            editBtn + delBtn +
            '<a class="site-btn site-btn--ghost" href="index.html">← Volver</a>' +
          "</div>" +
        "</div>" +

        '<div class="diag-behavior-box">' +
          "<h2>Cómo se comporta el sistema con esta falla</h2>" +
          "<p>" + esc(f.behavior_text || f.effect_text || "—") + "</p>" +
          "<p><small><strong>Efecto:</strong> " + esc(f.effect_text || "—") + " · <strong>Severidad operativa:</strong> " + esc(f.severity_oper) + (f.dtc_code ? " · <strong>DTC:</strong> " + esc(f.dtc_code) : "") + "</small></p>" +
        "</div>" +

        '<div class="diag-grid-2">' +
          '<div class="diag-card">' +
            "<h2>Matriz AMEF</h2>" +
            '<div class="diag-table-wrap"><table class="diag-table"><thead><tr><th>S</th><th>O</th><th>D</th><th>RPN</th><th>AP</th></tr></thead><tbody>' +
            "<tr><td>" + esc(f.amef_s) + "</td><td>" + esc(f.amef_o) + "</td><td>" + esc(f.amef_d) + "</td><td><strong>" + esc(f.rpn) + "</strong></td><td>" + apBadge(f.ap) + "</td></tr>" +
            "</tbody></table></div>" +
            '<p style="margin-top:10px;font-size:0.86rem;"><strong>Porqué S:</strong> ' + esc(f.porque_s) + "</p>" +
            '<p style="font-size:0.86rem;"><strong>Porqué O:</strong> ' + esc(f.porque_o) + "</p>" +
            '<p style="font-size:0.86rem;"><strong>Porqué D:</strong> ' + esc(f.porque_d) + "</p>" +
            '<p style="font-size:0.86rem;"><strong>Acción recomendada:</strong> ' + esc(f.recommended) + "</p>" +
          "</div>" +
          '<div class="diag-card">' +
            "<h2>Evidencia visual</h2>" +
            imgBlock +
          "</div>" +
        "</div>" +

        '<div class="diag-card">' +
          "<h2>Causas (" + (d.causes || []).length + ")</h2>" +
          "<ul>" + (d.causes || []).map(function (c) {
            return "<li><strong>" + esc(c.text_text) + "</strong> — " + esc(c.why_text) + (c.frequency ? " <em>(" + esc(c.frequency) + ")</em>" : "") + "</li>";
          }).join("") + "</ul>" +
        "</div>" +

        '<div class="diag-card">' +
          "<h2>Pruebas de detección</h2>" +
          '<div class="diag-table-wrap"><table class="diag-table"><thead><tr><th>Prueba</th><th>Herramienta</th><th>Punto</th><th>Esperado</th><th>Umbral</th></tr></thead><tbody>' +
          (d.tests || []).map(function (t) {
            return "<tr><td>" + esc(t.test_text) + "</td><td>" + esc(t.tool_text || "—") + "</td><td>" + esc(t.point_text || "—") + "</td><td>" + esc(t.expected_text || "—") + "</td><td>" + esc(t.threshold || "—") + "</td></tr>";
          }).join("") +
          "</tbody></table></div>" +
        "</div>" +

        '<div class="diag-card">' +
          "<h2>Acciones correctivas</h2>" +
          "<ol>" + (d.actions || []).map(function (a) {
            return "<li>" + esc(a.step_text) + (a.part_text ? " <small>[Repuesto: " + esc(a.part_text) + "]</small>" : "") + (a.verify_text ? " <small>[Verificar: " + esc(a.verify_text) + "]</small>" : "") + "</li>";
          }).join("") + "</ol>" +
        "</div>" +

        '<div class="diag-card">' +
          "<h2>Síntomas y Reglas asociadas</h2>" +
          "<p><strong>Síntomas:</strong> " + ((d.symptoms || []).map(function (s) { return esc(s.name); }).join(", ") || "—") + "</p>" +
          "<p><strong>Reglas:</strong> " + ((d.rules || []).map(function (r) { return "<code>" + esc(r.code) + "</code> (" + esc(r.probability) + ")"; }).join(", ") || "—") + "</p>" +
        "</div>";

      var del = document.getElementById("diag_delete_btn");
      if (del) {
        del.addEventListener("click", function () {
          if (!window.confirm("¿Desactivar la falla " + f.code + "? El borrado es lógico y reversible por un administrador.")) return;
          window.DidakApi.request("DELETE", "diag/faults/" + encodeURIComponent(f.code)).then(function (r) {
            if (r.ok || r.status === 204) {
              window.location.replace("index.html");
            } else {
              window.alert("No se pudo desactivar: " + ((r.data && r.data.error) || r.status));
            }
          });
        });
      }
    });
  }

  /* ------------------------------------------------------------ EDITOR */
  function addCauseRow(data) {
    var list = document.getElementById("ed_causes_list");
    if (!list) return;
    var row = document.createElement("div");
    row.className = "diag-repeater-row";
    row.innerHTML =
      '<div class="diag-field"><label>Causa *</label><input type="text" data-c-texto value="' + esc(data && (data.text_text || data.texto) || "") + '" required></div>' +
      '<div class="diag-field"><label>Porqué *</label><input type="text" data-c-porque value="' + esc(data && (data.why_text || data.porque) || "") + '" required></div>' +
      '<div class="diag-field"><label>Frecuencia</label><select data-c-freq><option value="alta">alta</option><option value="media">media</option><option value="baja">baja</option></select></div>' +
      '<button type="button" class="site-btn site-btn--ghost" data-rm>✕</button>';
    if (data && (data.frequency || data.frecuencia)) row.querySelector("[data-c-freq]").value = data.frequency || data.frecuencia;
    row.querySelector("[data-rm]").addEventListener("click", function () { if (list.children.length > 1) row.remove(); });
    list.appendChild(row);
  }

  function addTestRow(data) {
    var list = document.getElementById("ed_tests_list");
    if (!list) return;
    var row = document.createElement("div");
    row.className = "diag-repeater-row";
    row.innerHTML =
      '<div class="diag-field"><label>Prueba *</label><input type="text" data-t-prueba value="' + esc(data && (data.test_text || data.prueba) || "") + '" required></div>' +
      '<div class="diag-field"><label>Herramienta</label><input type="text" data-t-herr value="' + esc(data && (data.tool_text || data.herramienta) || "") + '"></div>' +
      '<div class="diag-field"><label>Punto</label><input type="text" data-t-punto value="' + esc(data && (data.point_text || data.punto) || "") + '"></div>' +
      '<div class="diag-field"><label>Esperado</label><input type="text" data-t-esp value="' + esc(data && (data.expected_text || data.esperado) || "") + '"></div>' +
      '<div class="diag-field"><label>Umbral</label><input type="text" data-t-umb value="' + esc(data && (data.threshold || data.umbral) || "") + '"></div>' +
      '<button type="button" class="site-btn site-btn--ghost" data-rm>✕</button>';
    row.querySelector("[data-rm]").addEventListener("click", function () { if (list.children.length > 1) row.remove(); });
    list.appendChild(row);
  }

  function addActionRow(data) {
    var list = document.getElementById("ed_actions_list");
    if (!list) return;
    var row = document.createElement("div");
    row.className = "diag-repeater-row";
    row.innerHTML =
      '<div class="diag-field"><label>Paso *</label><input type="text" data-a-paso value="' + esc(data && (data.step_text || data.paso) || "") + '" required></div>' +
      '<div class="diag-field"><label>Repuesto</label><input type="text" data-a-rep value="' + esc(data && (data.part_text || data.repuesto) || "") + '"></div>' +
      '<div class="diag-field"><label>Verificación</label><input type="text" data-a-ver value="' + esc(data && (data.verify_text || data.verificacion) || "") + '"></div>' +
      '<button type="button" class="site-btn site-btn--ghost" data-rm>✕</button>';
    row.querySelector("[data-rm]").addEventListener("click", function () { if (list.children.length > 1) row.remove(); });
    list.appendChild(row);
  }

  function initEditor() {
    var code = new URLSearchParams(window.location.search).get("code") || "";
    var compSel = document.getElementById("ed_comp");
    var form = document.getElementById("diag_editor_form");
    var errBox = document.getElementById("editor_error");

    function updateAmefPreview() {
      var s = Number((document.getElementById("ed_s") || {}).value || 5);
      var o = Number((document.getElementById("ed_o") || {}).value || 3);
      var d = Number((document.getElementById("ed_d") || {}).value || 3);
      var ap = computeAp(s, o, d);
      var prev = document.getElementById("ed_amef_preview");
      var warn = document.getElementById("ed_s_warn");
      if (prev) prev.innerHTML = "RPN: <strong>" + (s * o * d) + "</strong> · AP: " + apBadge(ap);
      if (warn) warn.hidden = s < 9;
    }

    ["ed_s", "ed_o", "ed_d"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", updateAmefPreview);
    });

    document.getElementById("ed_add_cause").addEventListener("click", function () { addCauseRow(); });
    document.getElementById("ed_add_test").addEventListener("click", function () { addTestRow(); });
    document.getElementById("ed_add_action").addEventListener("click", function () { addActionRow(); });

    var imgInput = document.getElementById("ed_img_file");
    if (imgInput) {
      imgInput.addEventListener("change", function () {
        var file = imgInput.files && imgInput.files[0];
        var box = document.getElementById("ed_img_preview");
        if (!file || !box) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          box.innerHTML = '<img class="diag-hero-img" style="max-height:200px;" src="' + esc(ev.target.result) + '" alt="Vista previa">';
        };
        reader.readAsDataURL(file);
      });
    }

    window.DidakApi.get("diag/components").then(function (res) {
      if (res.ok && res.data && res.data.components && compSel) {
        res.data.components.forEach(function (c) {
          var opt = document.createElement("option");
          opt.value = c.code;
          opt.textContent = c.name + " (" + c.code + ")";
          compSel.appendChild(opt);
        });
      }
      if (code) {
        document.getElementById("editor_title").textContent = "Editar Falla " + code;
        window.DidakApi.get("diag/faults/" + encodeURIComponent(code)).then(function (fRes) {
          if (!fRes.ok || !fRes.data || !fRes.data.ok) return;
          var d = fRes.data;
          var f = d.fault;
          if (compSel) compSel.value = f.componente;
          document.getElementById("ed_sev").value = f.severity_oper || "degrada";
          document.getElementById("ed_dtc").value = f.dtc_code || "";
          document.getElementById("ed_source").value = f.source || "";
          document.getElementById("ed_conf").value = f.confidence || "B";
          document.getElementById("ed_cost").value = f.cost || "";
          document.getElementById("ed_time").value = f.time_min || "";
          document.getElementById("ed_mode").value = f.mode_text || "";
          document.getElementById("ed_behavior").value = f.behavior_text || "";
          document.getElementById("ed_effect").value = f.effect_text || "";
          document.getElementById("ed_prev").value = f.prevention || "";
          document.getElementById("ed_s").value = f.amef_s;
          document.getElementById("ed_o").value = f.amef_o;
          document.getElementById("ed_d").value = f.amef_d;
          document.getElementById("ed_porque_s").value = f.porque_s || "";
          document.getElementById("ed_porque_o").value = f.porque_o || "";
          document.getElementById("ed_porque_d").value = f.porque_d || "";
          document.getElementById("ed_rec").value = f.recommended || "";
          updateAmefPreview();

          (d.causes && d.causes.length ? d.causes : [{}]).forEach(addCauseRow);
          (d.tests && d.tests.length ? d.tests : [{}]).forEach(addTestRow);
          (d.actions && d.actions.length ? d.actions : [{}]).forEach(addActionRow);
          if (f.image_path) {
            document.getElementById("ed_img_preview").innerHTML = '<img class="diag-hero-img" style="max-height:200px;" src="' + esc(f.image_path) + '" alt="">';
          }
        });
      } else {
        addCauseRow();
        addTestRow();
        addActionRow();
        updateAmefPreview();
      }
    });

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (errBox) { errBox.hidden = true; errBox.textContent = ""; }

        var causas = Array.from(document.querySelectorAll("#ed_causes_list .diag-repeater-row")).map(function (r) {
          return {
            texto: r.querySelector("[data-c-texto]").value.trim(),
            porque: r.querySelector("[data-c-porque]").value.trim(),
            frecuencia: r.querySelector("[data-c-freq]").value,
          };
        }).filter(function (c) { return c.texto; });

        var pruebas = Array.from(document.querySelectorAll("#ed_tests_list .diag-repeater-row")).map(function (r) {
          return {
            prueba: r.querySelector("[data-t-prueba]").value.trim(),
            herramienta: r.querySelector("[data-t-herr]").value.trim() || null,
            punto: r.querySelector("[data-t-punto]").value.trim() || null,
            esperado: r.querySelector("[data-t-esp]").value.trim() || null,
            umbral: r.querySelector("[data-t-umb]").value.trim() || null,
          };
        }).filter(function (p) { return p.prueba; });

        var acciones = Array.from(document.querySelectorAll("#ed_actions_list .diag-repeater-row")).map(function (r) {
          return {
            paso: r.querySelector("[data-a-paso]").value.trim(),
            repuesto: r.querySelector("[data-a-rep]").value.trim() || null,
            verificacion: r.querySelector("[data-a-ver]").value.trim() || null,
          };
        }).filter(function (a) { return a.paso; });

        var payload = {
          componente: compSel ? compSel.value : "",
          modo_falla: document.getElementById("ed_mode").value.trim(),
          behavior_text: document.getElementById("ed_behavior").value.trim(),
          efecto: document.getElementById("ed_effect").value.trim(),
          severidad_oper: document.getElementById("ed_sev").value,
          prevencion: document.getElementById("ed_prev").value.trim() || null,
          tiempo_min: document.getElementById("ed_time").value ? Number(document.getElementById("ed_time").value) : null,
          costo: document.getElementById("ed_cost").value || null,
          codigo_dtc: document.getElementById("ed_dtc").value.trim() || null,
          fuente: document.getElementById("ed_source").value.trim(),
          confianza: document.getElementById("ed_conf").value,
          amef: {
            S: Number(document.getElementById("ed_s").value),
            O: Number(document.getElementById("ed_o").value),
            D: Number(document.getElementById("ed_d").value),
            porque_s: document.getElementById("ed_porque_s").value.trim(),
            porque_o: document.getElementById("ed_porque_o").value.trim(),
            porque_d: document.getElementById("ed_porque_d").value.trim(),
            accion_recomendada: document.getElementById("ed_rec").value.trim(),
          },
          causas: causas,
          pruebas: pruebas,
          acciones: acciones,
        };

        var method = code ? "PATCH" : "POST";
        var ep = code ? ("diag/faults/" + encodeURIComponent(code)) : "diag/faults";
        window.DidakApi.request(method, ep, payload).then(function (res) {
          if (!res.ok || !res.data || !res.data.ok) {
            if (errBox) {
              var msg = (res.data && res.data.details && res.data.details.join(" · ")) || (res.data && res.data.error) || "No se pudo guardar.";
              errBox.textContent = msg;
              errBox.hidden = false;
            }
            return;
          }
          var savedCode = res.data.code || code;
          var file = imgInput && imgInput.files && imgInput.files[0];
          if (!file) {
            window.location.replace("falla.html?code=" + encodeURIComponent(savedCode));
            return;
          }
          window.fetch("../api/v1/diag/faults/" + encodeURIComponent(savedCode) + "/imagen", {
            method: "POST",
            credentials: "same-origin",
            headers: { "X-Didaktikos-CSRF": "1", "Content-Type": file.type || "image/jpeg" },
            body: file,
          }).then(function () {
            window.location.replace("falla.html?code=" + encodeURIComponent(savedCode));
          });
        });
      });
    }
  }

  /* ------------------------------------------------------------- TREE */
  function initTree() {
    var sysSelect = document.getElementById("tree_sys_select");
    var stage = document.getElementById("tree_stage");
    var crumbEl = document.getElementById("tree_breadcrumb");
    var resetBtn = document.getElementById("tree_reset_btn");
    var requestedSys = (new URLSearchParams(window.location.search).get("system") || "").toUpperCase();

    var currentTree = null;
    var nodesByCode = {};
    var trail = [];

    function renderTrail() {
      if (!crumbEl) return;
      if (trail.length === 0) {
        crumbEl.textContent = "Inicio del árbol";
        return;
      }
      crumbEl.innerHTML = trail.map(function (step, idx) {
        return "<span>" + (idx + 1) + ". <code>" + esc(step.nodeCode) + "</code> → <strong>" + esc(step.choice) + "</strong></span>";
      }).join(" › ");
    }

    function renderLeafFault(faultCode) {
      if (!stage) return;
      stage.innerHTML = "<p>Cargando diagnóstico para <code>" + esc(faultCode) + "</code>...</p>";
      window.DidakApi.get("diag/faults/" + encodeURIComponent(faultCode)).then(function (res) {
        if (!res.ok || !res.data || !res.data.ok) {
          stage.innerHTML =
            "<h2>Hallazgo: <code>" + esc(faultCode) + "</code></h2>" +
            '<p><a class="site-btn site-btn--play" href="falla.html?code=' + encodeURIComponent(faultCode) + '">Abrir ficha de falla</a></p>';
          return;
        }
        var f = res.data.fault;
        stage.innerHTML =
          '<span class="hero-badge">Diagnóstico sugerido · ' + esc(f.code) + " " + apBadge(f.ap) + "</span>" +
          "<h2 style=\"margin:10px 0 6px;\">" + esc(f.mode_text) + "</h2>" +
          "<p><strong>Componente:</strong> " + esc(f.componente_nombre) + " · <strong>RPN:</strong> " + esc(f.rpn) + "</p>" +
          '<div class="diag-behavior-box"><strong>Comportamiento:</strong> ' + esc(f.behavior_text || f.effect_text || "—") + "</div>" +
          '<div class="diag-actions-bar">' +
            '<a class="site-btn site-btn--play" href="falla.html?code=' + encodeURIComponent(f.code) + '">Ver ficha completa y acciones →</a>' +
            '<button type="button" id="tree_leaf_restart" class="site-btn site-btn--ghost">↺ Diagnosticar otro síntoma</button>' +
          "</div>";
        var rBtn = document.getElementById("tree_leaf_restart");
        if (rBtn && currentTree) rBtn.addEventListener("click", function () { trail = []; renderNode(currentTree.root_code); });
      });
    }

    function renderNode(code) {
      renderTrail();
      if (!stage) return;
      var node = nodesByCode[code];
      if (!node) {
        if (/^F-\d+$/i.test(code)) {
          renderLeafFault(code.toUpperCase());
        } else {
          stage.innerHTML = "<p>Nodo no encontrado: <code>" + esc(code) + "</code></p>";
        }
        return;
      }
      if (node.kind === "hallazgo" && node.fault_code) {
        renderLeafFault(node.fault_code);
        return;
      }
      var nextObj = node.next || {};
      var choices = Object.keys(nextObj);
      stage.innerHTML =
        '<span class="hero-badge">' + esc(currentTree.name) + " · " + esc(node.code) + "</span>" +
        '<h2 style="margin:12px 0 16px;">' + esc(node.text) + "</h2>" +
        '<div class="diag-actions-bar">' +
          choices.map(function (label) {
            return '<button type="button" class="site-btn site-btn--play" data-tree-choice="' + esc(label) + '" data-tree-next="' + esc(nextObj[label]) + '">' + esc(label) + "</button>";
          }).join("") +
        "</div>";

      stage.querySelectorAll("[data-tree-choice]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var choice = btn.getAttribute("data-tree-choice");
          var nextCode = btn.getAttribute("data-tree-next");
          trail.push({ nodeCode: node.code, choice: choice });
          renderNode(nextCode);
        });
      });
    }

    function loadTree(sysCode) {
      if (!sysCode) return;
      trail = [];
      window.DidakApi.get("diag/tree/" + encodeURIComponent(sysCode)).then(function (res) {
        if (!res.ok || !res.data || !res.data.ok) {
          if (stage) stage.innerHTML = "<p>No hay árbol disponible para <code>" + esc(sysCode) + "</code>.</p>";
          return;
        }
        currentTree = res.data.tree;
        nodesByCode = {};
        (res.data.nodos || []).forEach(function (n) { nodesByCode[n.code] = n; });
        renderNode(currentTree.root_code);
      });
    }

    window.DidakApi.get("diag/systems").then(function (res) {
      if (!res.ok || !res.data || !res.data.systems || !sysSelect) return;
      res.data.systems.forEach(function (s) {
        var opt = document.createElement("option");
        opt.value = s.code;
        opt.textContent = s.name;
        sysSelect.appendChild(opt);
      });
      var initial = requestedSys && res.data.systems.some(function (s) { return s.code === requestedSys; })
        ? requestedSys
        : (res.data.systems[0] && res.data.systems[0].code);
      if (initial) {
        sysSelect.value = initial;
        loadTree(initial);
      }
    });

    if (sysSelect) sysSelect.addEventListener("change", function () { loadTree(sysSelect.value); });
    if (resetBtn) resetBtn.addEventListener("click", function () { if (currentTree) { trail = []; renderNode(currentTree.root_code); } });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-diag-page");
    if (page === "index") {
      initIndex();
      if (window.DidakTour) {
        window.DidakTour.maybeAutoStart("diag_amef", { delayMs: 700 });
      }
    }
    else if (page === "detail") initDetail();
    else if (page === "editor") initEditor();
    else if (page === "tree") {
      initTree();
      if (window.DidakTour) {
        window.DidakTour.maybeAutoStart("diag_amef", { delayMs: 700 });
      }
    }
  });
})();
