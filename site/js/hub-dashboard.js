/**
 * Didaktikos · Tablero Dinámico Multi-Rol (conectado a MariaDB /api/v1/dashboard)
 * ---------------------------------------------------------------------------
 * Renderiza el HUD gamificado en vivo (Rango, Nivel, Puntos XP, Monedas,
 * Medallas, Partidas Guardadas) y las consolas según el rol RBAC del usuario:
 * Alumno, Profesor Evaluador, Usuario Mayor, Tutor, Admin y Mantenimiento.
 */
(function () {
  "use strict";

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeInternalUrl(url, fallback) {
    var raw = String(url || "").trim();
    if (!raw || /^(?:javascript|data|vbscript|file):/i.test(raw) || raw.indexOf("//") === 0) {
      return fallback || "#";
    }
    return raw;
  }

  function t(key, fallback) {
    if (window.I18N && typeof window.I18N.t === "function") {
      var v = window.I18N.t(key);
      return v === key && fallback ? fallback : v;
    }
    return fallback || key;
  }

  function hasRole(user, list) {
    if (!user || !Array.isArray(user.roles)) return false;
    return user.roles.some(function (r) { return list.indexOf(r.code) !== -1; });
  }

  function renderHud(data) {
    var hud = document.getElementById("ddk_live_hud");
    if (!hud || !data || !data.user) return;
    var u = data.user;
    var g = u.gamification || {};
    var rolesHtml = (u.roles || []).map(function (r) {
      return '<span class="ddk-role-badge">' + esc(r.name) + (r.institutionCode ? " · " + esc(r.institutionCode) : "") + "</span>";
    }).join(" ");

    hud.hidden = false;
    hud.innerHTML =
      '<div class="ddk-hud-live-bar">' +
        '<div class="ddk-hud-rank">' +
          '<img src="' + esc(safeInternalUrl(g.shield_svg_path, "web/vendor/didaktikos/assets/svg/simbolos/escudo-novato.svg")) + '" alt="" width="40" height="40">' +
          '<div>' +
            '<div class="ddk-hud-kicker">' + esc(t("hub_hud_rank", "Rango Didaktikos")) + "</div>" +
            '<strong>' + esc(g.rank_name_es || "Novato") + " · LEVEL " + esc(g.current_level || 1) + "</strong>" +
          "</div>" +
        "</div>" +
        '<div class="ddk-hud-metrics">' +
          '<div class="ddk-metric-pill"><span>⚡ XP</span><b>' + esc(g.total_xp_points || 0) + "</b></div>" +
          '<div class="ddk-metric-pill"><span>🪙 ' + esc(t("hub_hud_coins", "Monedas")) + '</span><b>' + esc(g.spendable_coins || 0) + "</b></div>" +
          '<div class="ddk-metric-pill"><span>🏅 ' + esc(t("hub_hud_medals", "Medallas")) + '</span><b>' + esc((data.achievements || []).length) + "</b></div>" +
          '<div class="ddk-metric-pill"><span>🔥 ' + esc(t("hub_hud_streak", "Racha")) + '</span><b>' + esc(g.current_streak_days || 1) + "d</b></div>" +
        "</div>" +
        '<div class="ddk-hud-roles">' + rolesHtml + "</div>" +
      "</div>";
  }

  function renderStudentPanel(data) {
    var rcRows = (data.reportCards || []).map(function (r) {
      return "<tr>" +
        "<td>" + esc(r.institution_code) + " · " + esc(r.group_code) + "</td>" +
        "<td>" + esc(r.course_title) + "</td>" +
        "<td>" + esc(r.evaluator_teacher_name) + "</td>" +
        "<td>" + esc(Number(r.best_exam_score || 0).toFixed(1)) + "%</td>" +
        "<td>" + esc(Number(r.avg_lab_rubric_score || 0).toFixed(1)) + "</td>" +
        "<td><strong>" + (r.final_weighted_grade != null ? esc(r.final_weighted_grade) : "—") + "</strong></td>" +
        '<td><span class="ddk-status-pill ' + (r.passed ? "is-ok" : "is-warn") + '">' + esc(r.passed ? "ACREDITADO" : "EN CURSO") + "</span></td>" +
      "</tr>";
    }).join("");

    var savedHtml = (data.savedGames || []).map(function (s) {
      return '<a class="ddk-saved-card" href="' + esc(safeInternalUrl(s.route_url, "hub.html")) + '">' +
        '<strong>' + esc(s.sim_title) + "</strong>" +
        "<span>" + esc(s.slot_title) + "</span>" +
        '<small>' + esc(s.session_state) + " · " + esc(s.progress_pct) + "%</small>" +
      "</a>";
    }).join("");

    var achHtml = (data.achievements || []).map(function (a) {
      return '<div class="ddk-ach-chip tier-' + esc(a.tier_level) + '">' +
        '<span>🏅 N' + esc(a.tier_level) + "</span>" +
        "<div><strong>" + esc(a.title_es) + "</strong><small>+" + esc(a.xp_reward) + " XP</small></div>" +
      "</div>";
    }).join("");

    var notifHtml = (data.notifications || []).map(function (n) {
      return "<li><strong>" + esc(n.title) + "</strong> — " + esc(n.message) + "</li>";
    }).join("");

    return '<div class="ddk-dash-grid">' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>🎓 Boleta Académica Consolidada (MariaDB)</h3>" +
        (rcRows
          ? '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Grupo</th><th>Curso</th><th>Profesor Evaluador</th><th>Examen</th><th>Rúbricas</th><th>Final</th><th>Estatus</th></tr></thead><tbody>' + rcRows + "</tbody></table></div>"
          : '<p class="ddk-empty">Sin inscripciones activas en cohortes escolares.</p>') +
      "</div>" +
      '<div class="ddk-dash-card">' +
        "<h3>💾 Partidas Guardadas (Continuar)</h3>" +
        (savedHtml ? '<div class="ddk-saved-list">' + savedHtml + "</div>" : '<p class="ddk-empty">Sin partidas guardadas.</p>') +
      "</div>" +
      '<div class="ddk-dash-card">' +
        "<h3>🏅 Logros Desbloqueados (3 Niveles)</h3>" +
        (achHtml ? '<div class="ddk-ach-list">' + achHtml + "</div>" : '<p class="ddk-empty">Completa simulaciones para desbloquear medallas.</p>') +
      "</div>" +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>🔔 Notificaciones Recientes</h3>" +
        (notifHtml ? '<ul class="ddk-notif-list">' + notifHtml + "</ul>" : '<p class="ddk-empty">Sin notificaciones pendientes.</p>') +
      "</div>" +
    "</div>";
  }

  function renderEprixPanel(data) {
    var rows = (data.eprixLeaderboard || []).map(function (r, idx) {
      return "<tr>" +
        "<td>#" + (idx + 1) + "</td>" +
        "<td>" + esc(r.circuit_name) + "</td>" +
        "<td>" + esc(r.car_name) + "</td>" +
        "<td>" + esc(r.driver_name) + "</td>" +
        "<td><code>" + esc(r.prng_seed) + "</code></td>" +
        "<td><strong>" + esc(r.total_race_time_s) + " s</strong></td>" +
        "<td>" + esc(r.final_soc_pct) + "%</td>" +
        "<td>" + esc(r.max_temp_c) + " °C</td>" +
        "<td>" + esc(r.energy_ledger_error_pct) + "%</td>" +
      "</tr>";
    }).join("");

    var runsRows = (data.recentRuns || []).map(function (run) {
      return "<tr>" +
        "<td>" + esc(run.sim_title) + "</td>" +
        "<td>" + esc(run.run_mode) + "</td>" +
        "<td>" + esc(run.completion_status) + "</td>" +
        "<td>" + (run.score_pct != null ? esc(run.score_pct) + "%" : "—") + "</td>" +
        "<td>+" + esc(run.xp_awarded) + " XP</td>" +
        "<td>" + esc((Number(run.duration_ms || 0) / 1000).toFixed(1)) + " s</td>" +
      "</tr>";
    }).join("");

    return '<div class="ddk-dash-grid">' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>🏎️ Ranking Oficial E-Prix (Ledger Energético ≤ ±2 % · Sin DNF)</h3>" +
        '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>#</th><th>Circuito</th><th>Auto</th><th>Piloto</th><th>Seed</th><th>Tiempo</th><th>SOC Final</th><th>T máx</th><th>Ledger</th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="9">Sin carreras homologadas aún.</td></tr>') +
        "</tbody></table></div>" +
      "</div>" +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>📊 Mis Últimas Corridas de Simulación</h3>" +
        '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Simulador</th><th>Modo</th><th>Estado</th><th>Puntaje</th><th>XP</th><th>Duración</th></tr></thead><tbody>' +
        (runsRows || '<tr><td colspan="6">Sin corridas registradas aún.</td></tr>') +
        "</tbody></table></div>" +
      "</div>" +
    "</div>";
  }

  function renderTeacherPanel(data) {
    var rp = data.rolePanels || {};
    var alerts = (rp.examIntegrityAlerts || []).map(function (a) {
      return "<tr>" +
        "<td><code>" + esc(a.attempt_code) + "</code></td>" +
        "<td>" + esc(a.student_name) + "</td>" +
        "<td>" + esc(a.exam_code) + "</td>" +
        '<td><span class="ddk-status-pill is-warn">' + esc(a.attempt_status) + " (" + esc(a.infractions_count) + "/" + esc(a.max_infractions) + ")</span></td>" +
        "<td>" + esc(a.infractions_trail || "—") + "</td>" +
      "</tr>";
    }).join("");

    var subs = (rp.labSubmissions || []).map(function (s) {
      return '<option value="' + esc(s.submission_id) + '" data-rubric="' + esc(s.rubric_id) + '">' +
        "#" + esc(s.submission_id) + " · " + esc(s.student_name) + " — " + esc(s.rubric_code) +
        " (" + esc(s.total_rubric_score != null ? s.total_rubric_score + " pts" : "Pendiente") + ")</option>";
    }).join("");

    return '<div class="ddk-dash-grid">' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>🛡️ Alertas de Integridad Académica en Exámenes</h3>" +
        '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Intento</th><th>Alumno</th><th>Examen</th><th>Estado</th><th>Bitácora Anti-Copia</th></tr></thead><tbody>' +
        (alerts || '<tr><td colspan="5">Sin infracciones registradas.</td></tr>') +
        "</tbody></table></div>" +
      "</div>" +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>📝 Calificar Práctica de Simulación por Rúbrica</h3>" +
        '<form id="ddk_rubric_form" class="ddk-inline-form">' +
          '<div class="field"><label for="ddk_sub_select">Entrega del alumno</label><select id="ddk_sub_select">' + subs + "</select></div>" +
          '<div id="ddk_criteria_inputs" class="ddk-criteria-grid"></div>' +
          '<div class="field"><label for="ddk_rubric_feedback">Observaciones del Profesor Evaluador</label><input id="ddk_rubric_feedback" type="text" placeholder="Retroalimentación técnica para el expediente..." required></div>' +
          '<button type="submit" class="site-btn site-btn--play site-btn--sm">Guardar calificación en MariaDB</button>' +
          '<p id="ddk_rubric_msg" class="ddk-form-msg" hidden></p>' +
        "</form>" +
      "</div>" +
    "</div>";
  }

  function renderEditorPanel(data) {
    var rp = data.rolePanels || {};
    var lineage = (rp.editorialLineage || []).map(function (l) {
      return "<tr>" +
        "<td>" + esc(l.content_kind) + "</td>" +
        "<td><code>" + esc(l.item_code) + "</code></td>" +
        "<td><strong>" + esc(l.version_label) + "</strong></td>" +
        '<td><span class="ddk-status-pill ' + (l.editorial_status === "published" ? "is-ok" : "is-info") + '">' + esc(l.editorial_status) + "</span></td>" +
        "<td>" + esc(l.author_username) + "</td>" +
        "<td>" + esc(l.changelog) + "</td>" +
      "</tr>";
    }).join("");

    var articleOpts = (rp.wikiArticlesMeta || []).map(function (w) {
      return '<option value="' + esc(w.article_code) + '">' + esc(w.article_number) + " · " + esc(w.title) + " (actual v" + esc(w.version_label) + ")</option>";
    }).join("");

    return '<div class="ddk-dash-grid">' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>✍️ Linaje Editorial CMS y Wiki (Usuarios Mayores)</h3>" +
        '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Tipo</th><th>Código</th><th>Versión</th><th>Estado</th><th>Autor Mayor</th><th>Changelog</th></tr></thead><tbody>' +
        (lineage || '<tr><td colspan="6">Sin revisiones registradas.</td></tr>') +
        "</tbody></table></div>" +
      "</div>" +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>📚 Publicar Nueva Versión Corregida y Aumentada de Artículo Wiki</h3>" +
        '<form id="ddk_wiki_cms_form" class="ddk-inline-form">' +
          '<div class="ddk-criteria-grid">' +
            '<div class="field"><label for="cms_art_code">Artículo Wiki</label><select id="cms_art_code">' + articleOpts + "</select></div>" +
            '<div class="field"><label for="cms_ver_label">Versión SemVer</label><input id="cms_ver_label" type="text" placeholder="1.2.0" required></div>' +
            '<div class="field"><label for="cms_conf">Confianza</label><select id="cms_conf"><option value="A">A (Explícito)</option><option value="B">B (Inferencia)</option><option value="C">C (Cálculo)</option></select></div>' +
          "</div>" +
          '<div class="field"><label for="cms_title">Título de la revisión</label><input id="cms_title" type="text" placeholder="Ej. 5 · Batería de potencia (Actualización térmica)" required></div>' +
          '<div class="field"><label for="cms_md">Cuerpo Markdown (debe incluir cita [F#·s##])</label><textarea id="cms_md" rows="4" placeholder="# Título&#10;&#10;> **Resumen didáctico.** ... [F43·s07]" required></textarea></div>' +
          '<div class="field"><label for="cms_changelog">Registro de cambios (Changelog)</label><input id="cms_changelog" type="text" placeholder="Se añade referencia verificada [F43·s07]..." required></div>' +
          '<label class="ddk-check-inline"><input type="checkbox" id="cms_publish_now" checked> Publicar inmediatamente y registrar adhesión GPLv3 + HEUL v1.0</label>' +
          '<button type="submit" class="site-btn site-btn--play site-btn--sm">Guardar versión en MariaDB</button>' +
          '<p id="ddk_cms_msg" class="ddk-form-msg" hidden></p>' +
        "</form>" +
      "</div>" +
    "</div>";
  }

  function renderAdminOpsPanel(data) {
    var rp = data.rolePanels || {};
    var seats = (rp.licenseUtilization || []).map(function (s) {
      return "<tr>" +
        "<td><strong>" + esc(s.institution_code) + "</strong> · " + esc(s.institution_name) + "</td>" +
        "<td>" + esc(s.plan_code) + "</td>" +
        "<td>" + esc(s.active_student_seats) + " / " + esc(s.contracted_student_seats) + " (" + esc(s.remaining_student_seats) + " libres)</td>" +
        "<td>" + esc(s.active_teacher_seats) + " / " + esc(s.contracted_teacher_seats) + "</td>" +
      "</tr>";
    }).join("");

    var flags = (rp.featureFlags || []).map(function (f) {
      return '<div class="ddk-flag-row">' +
        "<div><code>" + esc(f.flag_key) + "</code><small>" + esc(f.description) + "</small></div>" +
        '<button type="button" class="ddk-flag-btn ' + (f.is_enabled ? "is-on" : "") + '" data-flag-key="' + esc(f.flag_key) + '" data-flag-next="' + (f.is_enabled ? "0" : "1") + '">' +
          (f.is_enabled ? "ON" : "OFF") +
        "</button>" +
      "</div>";
    }).join("");

    var audits = (rp.auditLogs || []).map(function (a) {
      return "<tr>" +
        "<td>" + esc(a.actor_username || "system") + "</td>" +
        "<td><code>" + esc(a.action_code) + "</code></td>" +
        "<td>" + esc(a.target_table) + " #" + esc(a.target_record_id) + "</td>" +
        "<td>" + esc(a.ip_address) + "</td>" +
      "</tr>";
    }).join("");

    return '<div class="ddk-dash-grid">' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        "<h3>🏛️ Asientos de Licencias Universitarias</h3>" +
        '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Universidad</th><th>Plan</th><th>Asientos Alumnos</th><th>Asientos Docentes</th></tr></thead><tbody>' +
        (seats || '<tr><td colspan="4">Sin suscripciones institucionales.</td></tr>') +
        "</tbody></table></div>" +
      "</div>" +
      '<div class="ddk-dash-card">' +
        "<h3>⚙️ Feature Flags Operativos</h3>" +
        '<div class="ddk-flags-list">' + (flags || "<p>Sin flags.</p>") + "</div>" +
      "</div>" +
      '<div class="ddk-dash-card">' +
        "<h3>🧾 Bitácora Inmutable (audit_logs)</h3>" +
        '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Actor</th><th>Acción</th><th>Objetivo</th><th>IP</th></tr></thead><tbody>' +
        (audits || '<tr><td colspan="4">Sin registros.</td></tr>') +
        "</tbody></table></div>" +
      "</div>" +
    "</div>";
  }

  function bindDynamicHandlers(data) {
    var rp = data.rolePanels || {};

    // Selector de entrega -> criterios dinámicos de rúbrica
    var subSelect = document.getElementById("ddk_sub_select");
    var critBox = document.getElementById("ddk_criteria_inputs");
    function populateCriteria() {
      if (!subSelect || !critBox) return;
      var opt = subSelect.options[subSelect.selectedIndex];
      var rubricId = opt ? Number(opt.getAttribute("data-rubric")) : 1;
      var criteria = (rp.rubricCriteria || []).filter(function (c) { return Number(c.rubric_id) === rubricId; });
      critBox.innerHTML = criteria.map(function (c) {
        return '<div class="field"><label>' + esc(c.title) + " (máx " + esc(c.weight_points) + ")</label>" +
          '<input type="number" step="0.5" min="0" max="' + esc(c.weight_points) + '" value="' + esc(c.weight_points) + '" data-criterion-id="' + esc(c.criterion_id) + '"></div>';
      }).join("");
    }
    if (subSelect && critBox) {
      populateCriteria();
      subSelect.addEventListener("change", populateCriteria);
    }

    var rubricForm = document.getElementById("ddk_rubric_form");
    if (rubricForm) {
      rubricForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = document.getElementById("ddk_rubric_msg");
        var criteriaScores = [];
        critBox.querySelectorAll("[data-criterion-id]").forEach(function (inp) {
          criteriaScores.push({ criterionId: Number(inp.getAttribute("data-criterion-id")), points: Number(inp.value || 0) });
        });
        window.DidakApi.post("eval/rubrics/grade", {
          submissionId: Number(subSelect.value),
          criteriaScores: criteriaScores,
          feedback: document.getElementById("ddk_rubric_feedback").value,
        }).then(function (res) {
          if (msg) {
            msg.hidden = false;
            msg.textContent = res.ok
              ? "✓ Calificación guardada (" + res.data.totalScore + " pts) en MariaDB."
              : "✗ Error al guardar: " + ((res.data && res.data.error) || res.status);
          }
          if (res.ok) window.setTimeout(bootDashboard, 600);
        });
      });
    }

    var cmsForm = document.getElementById("ddk_wiki_cms_form");
    if (cmsForm) {
      cmsForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = document.getElementById("ddk_cms_msg");
        window.DidakApi.post("cms/wiki-versions", {
          articleCode: document.getElementById("cms_art_code").value,
          versionLabel: document.getElementById("cms_ver_label").value,
          confidence: document.getElementById("cms_conf").value,
          title: document.getElementById("cms_title").value,
          markdownBody: document.getElementById("cms_md").value,
          changelogNote: document.getElementById("cms_changelog").value,
          publishNow: document.getElementById("cms_publish_now").checked,
        }).then(function (res) {
          if (msg) {
            msg.hidden = false;
            msg.textContent = res.ok
              ? "✓ Versión " + res.data.status + " guardada en MariaDB con " + res.data.citations.length + " citas."
              : "✗ Error: " + ((res.data && res.data.error) || res.status);
          }
          if (res.ok) window.setTimeout(bootDashboard, 600);
        });
      });
    }

    document.querySelectorAll("[data-flag-key]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-flag-key");
        var next = btn.getAttribute("data-flag-next") === "1";
        window.DidakApi.patch("ops/feature-flags/" + encodeURIComponent(key), { isEnabled: next }).then(function (res) {
          if (res.ok) bootDashboard();
        });
      });
    });
  }

  var MODULE_NAMES = {
    1: "M1 · Conceptos y Contexto NEV",
    2: "M2 · Fundamentos de Electricidad",
    3: "M3 · Modelos NEV",
    4: "M4 · Vehículo Completo",
    5: "M5 · Batería de Potencia",
    6: "M6 · BMS",
    7: "M7 · Alta Tensión y Seguridad",
    8: "M8 · Balanceo de Celdas",
    9: "M9 · Baja Velocidad",
    10: "M10 · Mercado y Formación"
  };

  function fmtDuration(ms) {
    var sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m > 0 ? (m + "m " + s + "s") : (s + "s");
  }

  function fmtDateShort(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" });
    } catch (_) {
      return String(iso);
    }
  }

  function renderProgressAnalyticsPanel(progress) {
    if (!progress || !progress.ok) {
      return '<div class="ddk-dash-card"><p class="ddk-empty">Inicia sesión con tu cuenta en MariaDB para consultar tu avance.</p></div>';
    }
    var sum = progress.summary || {};
    var deltaStr = sum.scoreDeltaPct != null
      ? ((sum.scoreDeltaPct >= 0 ? "+" : "") + sum.scoreDeltaPct + "%")
      : "—";

    var topicsHtml = (progress.topicMastery || []).map(function (tp) {
      var label = MODULE_NAMES[tp.moduleNumber] || ("Módulo " + tp.moduleNumber);
      return '<div class="ddk-topic-bar-item">' +
        '<div class="ddk-topic-bar-head"><span>' + esc(label) + '</span><strong>' + esc(tp.accuracyPct) + '% (' + esc(tp.correctCount) + '/' + esc(tp.answeredCount) + ')</strong></div>' +
        '<div class="ddk-progress-track"><div class="ddk-progress-fill" style="width:' + Math.min(100, Math.max(0, Number(tp.accuracyPct || 0))) + '%"></div></div>' +
      '</div>';
    }).join("");

    var evalRows = (progress.evaluationHistory || []).map(function (ev) {
      var topicsText = (ev.topicBreakdown || []).map(function (tb) {
        return "M" + tb.moduleNumber + ": " + tb.correctCount + "/" + tb.totalQuestions;
      }).join(" · ");
      return "<tr>" +
        "<td>" + esc(fmtDateShort(ev.startedAt)) + "</td>" +
        "<td><code>" + esc(ev.attemptCode) + "</code></td>" +
        "<td>" + esc(ev.status) + "</td>" +
        "<td><strong>" + (ev.released && ev.scorePct != null ? esc(ev.scorePct) + "%" : "Pendiente") + "</strong></td>" +
        "<td>" + (ev.released && ev.correctCount != null ? esc(ev.correctCount) + "/" + esc(ev.totalQuestions) : "—") + "</td>" +
        "<td>" + esc(topicsText || "—") + "</td>" +
      "</tr>";
    }).join("");

    var simRows = (progress.simulatorHistory || []).map(function (sr) {
      var metricsSummary = "";
      if (sr.metrics && typeof sr.metrics === "object") {
        metricsSummary = Object.keys(sr.metrics).slice(0, 4).map(function (k) {
          return k + ": " + sr.metrics[k];
        }).join(" · ");
      }
      return "<tr>" +
        "<td>" + esc(fmtDateShort(sr.startedAt)) + "</td>" +
        "<td>" + esc(sr.simTitle) + "</td>" +
        "<td>" + esc(sr.completionStatus) + "</td>" +
        "<td>" + esc(fmtDuration(sr.durationMs)) + "</td>" +
        "<td>" + (sr.scorePct != null ? esc(sr.scorePct) + "%" : "—") + "</td>" +
        "<td>+" + esc(sr.xpAwarded) + " XP</td>" +
        "<td><small>" + esc(metricsSummary || "—") + "</small></td>" +
      "</tr>";
    }).join("");

    return '<div class="ddk-dash-grid">' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        '<h3>📈 Resumen de Avance en Conocimientos</h3>' +
        '<div class="ddk-progress-kpis">' +
          '<div class="ddk-kpi-box"><span>Sesiones de simulador</span><strong>' + esc(sum.totalSimRuns || 0) + '</strong></div>' +
          '<div class="ddk-kpi-box"><span>Tiempo en simuladores</span><strong>' + esc(fmtDuration(sum.totalSimDurationMs || 0)) + '</strong></div>' +
          '<div class="ddk-kpi-box"><span>Evaluaciones realizadas</span><strong>' + esc(sum.totalEvalAttempts || 0) + '</strong></div>' +
          '<div class="ddk-kpi-box"><span>Mejor puntaje</span><strong>' + (sum.bestEvalScorePct != null ? esc(sum.bestEvalScorePct) + "%" : "—") + '</strong></div>' +
          '<div class="ddk-kpi-box"><span>Promedio / Evolución</span><strong>' + (sum.avgEvalScorePct != null ? esc(sum.avgEvalScorePct) + "% (" + deltaStr + ")" : "—") + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        '<h3>🧠 Dominio por Tema / Competencia</h3>' +
        (topicsHtml ? '<div class="ddk-topic-bars">' + topicsHtml + '</div>' : '<p class="ddk-empty">Completa una evaluación para ver tu dominio por módulo.</p>') +
      '</div>' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        '<h3>📝 Historial de Evaluaciones</h3>' +
        (evalRows
          ? '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Fecha</th><th>Intento</th><th>Estado</th><th>Puntaje</th><th>Aciertos</th><th>Por Tema</th></tr></thead><tbody>' + evalRows + '</tbody></table></div>'
          : '<p class="ddk-empty">Aún no registras intentos de evaluación.</p>') +
      '</div>' +
      '<div class="ddk-dash-card ddk-dash-card--wide">' +
        '<h3>🛠️ Historial Detallado de Simuladores</h3>' +
        (simRows
          ? '<div class="ddk-table-wrap"><table class="ddk-table"><thead><tr><th>Inicio</th><th>Simulador</th><th>Estado</th><th>Duración</th><th>Puntaje</th><th>XP</th><th>Métricas</th></tr></thead><tbody>' + simRows + '</tbody></table></div>'
          : '<p class="ddk-empty">Aún no registras sesiones de simulador.</p>') +
      '</div>' +
    '</div>';
  }

  function renderDashboard(data) {
    var root = document.getElementById("ddk_dynamic_dashboard");
    if (!root || !data || !data.user) return;
    renderHud(data);

    var tabs = [
      { id: "analytics", label: "📈 Mi Avance", render: function () { return renderProgressAnalyticsPanel(data.progress); } },
      { id: "student", label: "🎓 Boleta y Logros", render: function () { return renderStudentPanel(data); } },
      { id: "eprix",   label: "🏎️ Ranking E-Prix y Corridas", render: function () { return renderEprixPanel(data); } }
    ];
    if (hasRole(data.user, ["profesor_evaluador", "admin_global", "admin_institucional"])) {
      tabs.push({ id: "teacher", label: "📝 Profesor Evaluador", render: function () { return renderTeacherPanel(data); } });
    }
    if (hasRole(data.user, ["usuario_mayor", "admin_global"])) {
      tabs.push({ id: "editor", label: "✍️ Usuario Mayor (CMS/Wiki)", render: function () { return renderEditorPanel(data); } });
    }
    if (hasRole(data.user, ["admin_global", "admin_institucional", "mantenimiento"])) {
      tabs.push({ id: "ops", label: "⚙️ Admin y Mantenimiento", render: function () { return renderAdminOpsPanel(data); } });
    }

    root.hidden = false;
    root.innerHTML =
      '<div class="hub-group-head">' +
        '<h2 data-i18n="hub_live_title">Ecosistema Dinámico Conectado a MariaDB</h2>' +
        '<span data-i18n="hub_live_desc">Datos en vivo de gamificación, boletas, rúbricas, CMS editorial y telemetría.</span>' +
      "</div>" +
      '<div class="ddk-tabs" role="tablist">' +
        tabs.map(function (tb, i) {
          return '<button type="button" role="tab" class="ddk-tab-btn' + (i === 0 ? " is-active" : "") + '" data-ddk-tab="' + tb.id + '">' + esc(tb.label) + "</button>";
        }).join("") +
      "</div>" +
      '<div id="ddk_tab_body">' + tabs[0].render() + "</div>";

    var bodyEl = document.getElementById("ddk_tab_body");
    root.querySelectorAll("[data-ddk-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-ddk-tab");
        var found = tabs.find(function (tItem) { return tItem.id === id; });
        if (!found || !bodyEl) return;
        root.querySelectorAll("[data-ddk-tab]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        bodyEl.innerHTML = found.render();
        bindDynamicHandlers(data);
      });
    });
    bindDynamicHandlers(data);
  }

  function renderTourProfilePanel() {
    var host = document.getElementById("ddk_tour_profile_panel");
    var dt = window.DidakTour;
    if (!host || !dt) return;
    var st = dt.getState();
    var keys = dt.getTourKeys();

    host.textContent = "";

    var head = document.createElement("div");
    head.className = "ddk-tour-profile-head";

    var info = document.createElement("div");
    var h = document.createElement("h3");
    h.className = "ddk-tour-profile-title";
    h.textContent = "🎓 " + dt.t("tour_profile_title");
    var p = document.createElement("p");
    p.className = "ddk-tour-profile-desc";
    p.textContent = dt.t("tour_profile_desc");
    info.appendChild(h);
    info.appendChild(p);

    var ctrls = document.createElement("div");
    ctrls.className = "ddk-tour-profile-controls";

    var switchLabel = document.createElement("label");
    switchLabel.className = "ddk-tour-switch";
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = Boolean(st.autoEnabled);
    cb.addEventListener("change", function () {
      dt.setAutoEnabled(cb.checked);
    });
    var switchText = document.createElement("span");
    switchText.textContent = dt.t("tour_profile_auto_label");
    switchLabel.appendChild(cb);
    switchLabel.appendChild(switchText);

    var resetAllBtn = document.createElement("button");
    resetAllBtn.type = "button";
    resetAllBtn.className = "ddk-tour-btn";
    resetAllBtn.textContent = dt.t("tour_profile_reset_all");
    resetAllBtn.addEventListener("click", function () {
      dt.resetTour("all");
      dt.showToast(dt.t("tour_profile_toast_reset_all"));
    });

    ctrls.appendChild(switchLabel);
    ctrls.appendChild(resetAllBtn);
    head.appendChild(info);
    head.appendChild(ctrls);

    var grid = document.createElement("div");
    grid.className = "ddk-tour-grid";

    keys.forEach(function (k) {
      var item = st.items && st.items[k];
      var status = item && (item.status === "completed" || item.status === "skipped") ? item.status : "pending";

      var card = document.createElement("div");
      card.className = "ddk-tour-item";

      var left = document.createElement("div");
      left.className = "ddk-tour-item-info";

      var name = document.createElement("span");
      name.className = "ddk-tour-item-name";
      name.textContent = dt.t("tour_name_" + k);

      var badge = document.createElement("span");
      badge.className = "ddk-tour-badge ddk-tour-badge--" + status;
      badge.textContent = dt.t("tour_status_" + status);

      left.appendChild(name);
      left.appendChild(badge);

      var resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "ddk-tour-btn ddk-tour-btn--ghost";
      resetBtn.textContent = dt.t("tour_profile_reset_one");
      resetBtn.disabled = status === "pending";
      resetBtn.addEventListener("click", function () {
        dt.resetTour(k);
        dt.showToast(dt.t("tour_profile_toast_reset_one"));
      });

      card.appendChild(left);
      card.appendChild(resetBtn);
      grid.appendChild(card);
    });

    host.appendChild(head);
    host.appendChild(grid);
  }

  function bootTourProfile() {
    if (!window.DidakTour) return;
    renderTourProfilePanel();
    window.DidakTour.syncFromServer().then(renderTourProfilePanel);
    window.addEventListener("ddk:tours-updated", renderTourProfilePanel);
    window.addEventListener("sim:langchange", renderTourProfilePanel);
  }

  function bootDashboard() {
    bootTourProfile();
    if (!window.DidakApi || !window.DidakApi.isHttpOrigin()) return;
    Promise.all([
      window.DidakApi.get("dashboard"),
      window.DidakApi.get("progress/me")
    ]).then(function (results) {
      var dashRes = results[0];
      var progRes = results[1];
      if (dashRes && dashRes.ok && dashRes.data && dashRes.data.ok) {
        var payload = dashRes.data;
        payload.progress = (progRes && progRes.ok && progRes.data && progRes.data.ok) ? progRes.data : null;
        renderDashboard(payload);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootDashboard);
  } else {
    bootDashboard();
  }
})();
