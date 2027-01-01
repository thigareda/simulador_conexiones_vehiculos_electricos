/* Didaktikos · Piloto psicométrico
 * --------------------------------------------------------------------------
 * Consume /api/v1/piloto/*. La clave vive en el servidor y la forma se congela
 * al abrir el intento, así que aquí solo se recoge la respuesta y se envía.
 */
(function () {
  "use strict";

  var root = document.documentElement.getAttribute("data-site-root") || "";
  var $ = function (id) { return document.getElementById(id); };

  var state = {
    folio: null,
    forma: null,
    preguntas: [],
    idx: 0,
    respuestas: {},      // item -> respuesta elegida
    enviadas: {},        // item -> true
    t0: 0,
    consentimiento: false,
  };

  function api(path, opts) {
    opts = opts || {};
    var headers = { "X-Didaktikos-CSRF": "1" };
    var init = { method: opts.method || "GET", credentials: "same-origin", headers: headers };
    if (opts.body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(opts.body);
    }
    return fetch(root + "api/v1/" + path, init).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) throw new Error((data && data.error) || ("HTTP " + r.status));
        return data;
      });
    });
  }

  function mostrar(seccion) {
    ["piloto_intro", "piloto_quiz", "piloto_result"].forEach(function (id) {
      $(id).hidden = id !== seccion;
    });
  }

  function error(msg) {
    var el = $("piloto_error");
    el.textContent = msg;
    el.hidden = !msg;
  }

  // ---------------------------------------------------------------------------
  // Portada
  // ---------------------------------------------------------------------------
  function cargarFormas() {
    api("piloto/formas").then(function (data) {
      var sel = $("piloto_forma");
      sel.innerHTML = "";
      data.formas.forEach(function (f) {
        var o = document.createElement("option");
        o.value = f.id;
        o.textContent = "Forma " + f.id + " · " + f.n_items + " reactivos";
        sel.appendChild(o);
      });
      actualizarInfo(data.formas);
      sel.addEventListener("change", function () { actualizarInfo(data.formas); });
      mostrar("piloto_intro");
    }).catch(function (e) {
      mostrar("piloto_intro");
      error("No se pudieron cargar las formas: " + e.message);
    });
  }

  function actualizarInfo(formas) {
    var f = formas.filter(function (x) { return x.id === $("piloto_forma").value; })[0];
    $("piloto_forma_info").textContent = f
      ? "Ya contestada por " + f.aplicaciones + " persona(s). Tiempo estimado: " + Math.round(f.n_items * 1.4) + " min."
      : "";
  }

  function intentarReanudar() {
    var folio = null;
    try { folio = localStorage.getItem("didak_piloto_folio"); } catch (_) {}
    if (!folio) return;
    api("piloto/intentos/" + encodeURIComponent(folio)).then(function (data) {
      if (data.estado !== "abierta" || !data.preguntas || !data.preguntas.length) {
        try { localStorage.removeItem("didak_piloto_folio"); } catch (_) {}
        return;
      }
      state.folio = data.folio;
      state.forma = data.forma;
      state.preguntas = data.preguntas;
      state.idx = 0;
      (data.respuestas || []).forEach(function (r) {
        try { state.respuestas[r.item] = JSON.parse(r.respuesta); state.enviadas[r.item] = true; } catch (_) {}
      });
      var p = $("piloto_resume");
      p.hidden = false;
      p.textContent = (window.I18N && window.I18N.t("piloto_open_attempt")) || ("Tienes un intento abierto (" + data.folio + "). Se reanudará al comenzar.");
    }).catch(function () { /* sin intento previo */ });
  }

  $("piloto_consent").addEventListener("change", function () {
    $("piloto_start").disabled = !this.checked;
  });

  $("piloto_start").addEventListener("click", function () {
    error("");
    var folioPrevio = null;
    try { folioPrevio = localStorage.getItem("didak_piloto_folio"); } catch (_) {}
    if (folioPrevio && state.preguntas.length && state.folio === folioPrevio) {
      arrancarQuiz();
      return;
    }
    var body = {
      forma: $("piloto_forma").value,
      consentimiento: $("piloto_consent").checked,
      carrera: $("piloto_carrera").value.trim() || null,
      semestre: parseInt($("piloto_semestre").value, 10) || null,
    };
    api("piloto/intentos", { method: "POST", body: body }).then(function (data) {
      state.folio = data.folio;
      state.forma = data.forma;
      state.preguntas = data.preguntas;
      state.idx = 0;
      try { localStorage.setItem("didak_piloto_folio", data.folio); } catch (_) {}
      arrancarQuiz();
    }).catch(function (e) {
      if (e.message === "intento_abierto") { intentarReanudar(); return; }
      error("No se pudo abrir el intento: " + e.message);
    });
  });

  // ---------------------------------------------------------------------------
  // Cuestionario
  // ---------------------------------------------------------------------------
  function arrancarQuiz() {
    mostrar("piloto_quiz");
    $("piloto_folio").textContent = "Folio " + state.folio + " · Forma " + state.forma;
    pintar();
  }

  function pintar() {
    var q = state.preguntas[state.idx];
    if (!q) return;
    state.t0 = Date.now();
    $("piloto_progress_label").textContent = "Reactivo " + (state.idx + 1) + " de " + state.preguntas.length;
    $("piloto_progress_bar").style.width = ((state.idx) / state.preguntas.length * 100).toFixed(1) + "%";
    $("piloto_next").textContent = state.idx === state.preguntas.length - 1 ? "Terminar" : "Siguiente";
    $("piloto_prev").disabled = state.idx === 0;
    $("piloto_timer").textContent = "00:00";
    var cont = $("piloto_question");
    cont.innerHTML = "";

    var h = document.createElement("h3");
    h.textContent = q.enunciado || "";
    cont.appendChild(h);
    if (q.contexto) {
      var ctx = document.createElement("p");
      ctx.className = "piloto-meta";
      ctx.textContent = q.contexto;
      cont.appendChild(ctx);
    }

    if (q.tipo === "multiple_choice" || q.tipo === "negative_choice") pintarOpciones(cont, q);
    else if (q.tipo === "image_hotspot") pintarHotspot(cont, q);
    else if (q.tipo === "matching_columns") pintarPares(cont, q);
    else pintarDecisiones(cont, q);
  }

  function pintarOpciones(cont, q) {
    var previa = state.respuestas[q.id] || [];
    var ul = document.createElement("ul");
    ul.className = "piloto-options";
    (q.opciones || []).forEach(function (o, i) {
      var li = document.createElement("li");
      li.className = "piloto-option" + (previa.indexOf(i) >= 0 ? " is-selected" : "");
      var lab = document.createElement("label");
      lab.style.display = "flex";
      lab.style.gap = "10px";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = previa.indexOf(i) >= 0;
      cb.addEventListener("change", function () {
        var sel = (state.respuestas[q.id] || []).slice();
        if (cb.checked && sel.length >= 3) { cb.checked = false; return; }
        if (cb.checked) sel.push(i); else sel = sel.filter(function (x) { return x !== i; });
        state.respuestas[q.id] = sel.sort(function (a, b) { return a - b; });
        li.classList.toggle("is-selected", cb.checked);
      });
      var sp = document.createElement("span");
      sp.textContent = o.texto;
      lab.appendChild(cb);
      lab.appendChild(sp);
      li.appendChild(lab);
      ul.appendChild(li);
    });
    cont.appendChild(ul);
    var meta = document.createElement("p");
    meta.className = "piloto-meta";
    meta.textContent = "Elige hasta 3 opciones.";
    cont.appendChild(meta);
  }

  function pintarHotspot(cont, q) {
    var wrap = document.createElement("div");
    wrap.className = "piloto-hotspot";
    var img = document.createElement("img");
    img.src = q.imagen || "";
    img.alt = q.imagen_alt || "Imagen del reactivo";
    wrap.appendChild(img);
    var marca = document.createElement("span");
    marca.className = "marca";
    marca.hidden = true;
    wrap.appendChild(marca);
    var previa = state.respuestas[q.id];
    if (previa && typeof previa.x === "number") {
      marca.hidden = false;
      marca.style.left = (previa.x * 100) + "%";
      marca.style.top = (previa.y * 100) + "%";
    }
    img.addEventListener("click", function (ev) {
      var r = img.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width;
      var y = (ev.clientY - r.top) / r.height;
      state.respuestas[q.id] = { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) };
      marca.hidden = false;
      marca.style.left = (x * 100) + "%";
      marca.style.top = (y * 100) + "%";
    });
    cont.appendChild(wrap);
    var meta = document.createElement("p");
    meta.className = "piloto-meta";
    meta.textContent = "Toca la zona de la imagen que responde la pregunta.";
    cont.appendChild(meta);
  }

  function pintarPares(cont, q) {
    var previa = state.respuestas[q.id] || {};
    var box = document.createElement("div");
    box.className = "piloto-pares";
    (q.columna_izquierda || []).forEach(function (term, i) {
      var fila = document.createElement("div");
      fila.className = "piloto-par";
      var t = document.createElement("span");
      t.textContent = term;
      var sel = document.createElement("select");
      sel.className = "piloto-select";
      var vacio = document.createElement("option");
      vacio.value = "";
      vacio.textContent = "— elegir —";
      sel.appendChild(vacio);
      (q.columna_derecha || []).forEach(function (opt, j) {
        var o = document.createElement("option");
        o.value = String(j);
        o.textContent = opt;
        if (String(previa[term]) === String(j)) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener("change", function () {
        var m = Object.assign({}, state.respuestas[q.id] || {});
        if (sel.value === "") delete m[term]; else m[term] = Number(sel.value);
        state.respuestas[q.id] = m;
      });
      fila.appendChild(t);
      fila.appendChild(sel);
      box.appendChild(fila);
    });
    cont.appendChild(box);
  }

  function pintarDecisiones(cont, q) {
    var previa = state.respuestas[q.id];
    var box = document.createElement("div");
    box.className = "piloto-decisiones";
    (q.decisiones || []).forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "piloto-btn piloto-btn-ghost";
      b.style.textAlign = "left";
      b.style.borderRadius = "12px";
      b.textContent = d.texto;
      if (previa === d.id) { b.classList.remove("piloto-btn-ghost"); }
      b.addEventListener("click", function () {
        state.respuestas[q.id] = d.id;
        Array.prototype.forEach.call(box.children, function (c) { c.classList.add("piloto-btn-ghost"); });
        b.classList.remove("piloto-btn-ghost");
      });
      box.appendChild(b);
    });
    cont.appendChild(box);
  }

  function tiempoActual() {
    return Math.round((Date.now() - state.t0) / 1000);
  }

  function enviarActual() {
    var q = state.preguntas[state.idx];
    var r = state.respuestas[q.id];
    if (r === undefined || (Array.isArray(r) && r.length === 0)) return Promise.resolve();
    if (state.enviadas[q.id]) return Promise.resolve();
    return api("piloto/intentos/" + encodeURIComponent(state.folio) + "/respuestas", {
      method: "POST",
      body: { item: q.id, respuesta: r, tiempo_s: tiempoActual() },
    }).then(function () { state.enviadas[q.id] = true; });
  }

  $("piloto_next").addEventListener("click", function () {
    enviarActual().then(function () {
      if (state.idx === state.preguntas.length - 1) return terminar();
      state.idx += 1;
      pintar();
    }).catch(function (e) { error("No se pudo guardar la respuesta: " + e.message); });
  });

  $("piloto_prev").addEventListener("click", function () {
    enviarActual().then(function () {
      if (state.idx > 0) { state.idx -= 1; pintar(); }
    }).catch(function (e) { error("No se pudo guardar la respuesta: " + e.message); });
  });

  function terminar() {
    return api("piloto/intentos/" + encodeURIComponent(state.folio) + "/cerrar", { method: "POST" })
      .then(function (data) {
        try { localStorage.removeItem("didak_piloto_folio"); } catch (_) {}
        mostrar("piloto_result");
        $("piloto_result_title").textContent = "Listo · " + data.nota + " %";
        $("piloto_result_body").textContent =
          "Contestaste " + data.total + " reactivos en " + Math.round((data.tiempo_total_s || 0) / 60) +
          " min. Tu folio es " + data.folio + ". No es una calificación: es el piloto del banco.";
      })
      .catch(function (e) { error("No se pudo cerrar el intento: " + e.message); });
  }

  // reloj sencillo del reactivo
  setInterval(function () {
    if ($("piloto_quiz").hidden) return;
    var s = tiempoActual();
    $("piloto_timer").textContent =
      String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }, 1000);

  // arranque
  cargarFormas();
  intentarReanudar();
})();
