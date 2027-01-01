/**
 * Didaktikos · Lector del wiki de conocimientos
 * ---------------------------------------------------------------------------
 * Reutiliza web/js/notes_renderer.js (Markdown sin dependencias) y el patrón
 * de notes_data.js: el corpus viaja embebido en wiki-data.js para funcionar
 * por file:// sin fetch ni CORS.
 *
 * El contenido es español canónico; la navegación usa data-i18n.
 */
(function () {
  "use strict";

  var ARTICLES = [
    { id: "f01", num: "01", group: "fundamentos", icon: "⚡", mdKey: "f01", titleKey: "land_m01_title", descKey: "land_m01_desc", demo: "../hub.html", demoLabel: "nav_hub" },
    { id: "f02", num: "02", group: "fundamentos", icon: "🔌", mdKey: "f02", titleKey: "land_m02_title", descKey: "land_m02_desc", demo: "../web/index.html?view=simulator&module=bevWiring", demoLabel: "demo_bev_wiring" },
    { id: "f03", num: "03", group: "fundamentos", icon: "🚗", mdKey: "f03", titleKey: "land_m03_title", descKey: "land_m03_desc", demo: "../web/index.html?view=eprix", demoLabel: "demo_eprix" },
    { id: "f04", num: "04", group: "fundamentos", icon: "🧩", mdKey: "f04", titleKey: "land_m04_title", descKey: "land_m04_desc", demo: "../web/index.html?view=simulator&module=bevPrinciples", demoLabel: "demo_bev_principles" },
    { id: "f05", num: "05", group: "fundamentos", icon: "🔋", mdKey: "f05", titleKey: "land_m05_title", descKey: "land_m05_desc", demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f06", num: "06", group: "fundamentos", icon: "🧠", mdKey: "f06", titleKey: "land_m06_title", descKey: "land_m06_desc", demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f07", num: "07", group: "fundamentos", icon: "⚠️", mdKey: "f07", titleKey: "land_m07_title", descKey: "land_m07_desc", demo: "../web/index.html?view=simulator&module=bevWiring", demoLabel: "demo_bev_wiring" },
    { id: "f08", num: "08", group: "fundamentos", icon: "⚖️", mdKey: "f08", titleKey: "land_m08_title", descKey: "land_m08_desc", demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f09", num: "09", group: "fundamentos", icon: "🛺", mdKey: "f09", titleKey: "land_m09_title", descKey: "land_m09_desc", demo: "../web/index.html?view=autonomy", demoLabel: "demo_autonomy" },
    { id: "f10", num: "10", group: "fundamentos", icon: "🏛️", mdKey: "f10", titleKey: "land_m10_title", descKey: "land_m10_desc", demo: "../web/index.html?view=eprix", demoLabel: "demo_eprix" },
    { id: "f13", num: "13", group: "gestion", icon: "❄️", mdKey: "f13", titleKey: "land_m13_title", descKey: "land_m13_desc", demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f14", num: "14", group: "gestion", icon: "🎛️", mdKey: "f14", titleKey: "land_m14_title", descKey: "land_m14_desc", demo: "../web/index.html?view=autonomy", demoLabel: "demo_autonomy" },
    { id: "f15", num: "15", group: "gestion", icon: "🛡️", mdKey: "f15", titleKey: "land_m15_title", descKey: "land_m15_desc", demo: "../web/index.html?view=simulator&module=bevWiring", demoLabel: "demo_bev_wiring" },
    { id: "f16", num: "16", group: "gestion", icon: "🔌", mdKey: "f16", titleKey: "land_m16_title", descKey: "land_m16_desc", demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f22", num: "22", group: "gestion", icon: "🌡️", mdKey: "f22", titleKey: "land_m22_title", descKey: "land_m22_desc", demo: "../web/index.html?view=autonomy", demoLabel: "demo_autonomy" },
    { id: "f17", num: "17", group: "traccion", icon: "⚙️", mdKey: "f17", titleKey: "land_m17_title", descKey: "land_m17_desc", demo: "../web/index.html?view=simulator&module=bevPrinciples", demoLabel: "demo_bev_principles" },
    { id: "f18", num: "18", group: "traccion", icon: "📡", mdKey: "f18", titleKey: "land_m18_title", descKey: "land_m18_desc", demo: "../SimuCANBus/dist/index.html", demoLabel: "demo_simucanbus" },
    { id: "f19", num: "19", group: "traccion", icon: "🧲", mdKey: "f19", titleKey: "land_m19_title", descKey: "land_m19_desc", demo: "../web/index.html?view=simulator&module=bevPrinciples", demoLabel: "demo_bev_principles" },
    { id: "f20", num: "20", group: "traccion", icon: "🔩", mdKey: "f20", titleKey: "land_m20_title", descKey: "land_m20_desc", demo: "../web/index.html?view=eprix", demoLabel: "demo_eprix" },
    { id: "f21", num: "21", group: "traccion", icon: "🧰", mdKey: "f21", titleKey: "land_m21_title", descKey: "land_m21_desc", demo: "../web/index.html?view=simulator&module=bevWiring", demoLabel: "demo_bev_wiring" },
    { id: "f23", num: "23", group: "diagnostico", icon: "🩺", mdKey: "f23", titleKey: "land_m23_title", descKey: "land_m23_desc", demo: "../escaner/dist/index.html", demoLabel: "demo_escaner" },
    { id: "f24", num: "24", group: "diagnostico", icon: "🔀", mdKey: "f24", titleKey: "land_m24_title", descKey: "land_m24_desc", demo: "../web/index.html?view=simulator&module=hybridCombined", demoLabel: "demo_hybrid_combined" },
    { id: "f25", num: "25", group: "diagnostico", icon: "🛞", mdKey: "f25", titleKey: "land_m25_title", descKey: "land_m25_desc", demo: "../web/index.html?view=eprix", demoLabel: "demo_eprix" },
    { id: "f26", num: "26", group: "diagnostico", icon: "🏭", mdKey: "f26", titleKey: "land_m26_title", descKey: "land_m26_desc", demo: "../hub.html", demoLabel: "nav_hub" },
    { id: "f27", num: "27", group: "referencia", icon: "🚀", mdKey: "f27", titleKey: "land_m27_title", descKey: "land_m27_desc", demo: "../hub.html", demoLabel: "nav_hub" },
    { id: "f28", num: "28", group: "referencia", icon: "🧪", mdKey: "f28", titleKey: "land_m28_title", descKey: "land_m28_desc", demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f29", num: "29", group: "referencia", icon: "🗺️", mdKey: "f29", titleKey: "land_m29_title", descKey: "land_m29_desc", demo: null, demoLabel: null },
    { id: "f11", num: "11", group: "referencia", icon: "🔤", mdKey: "f11", titleKey: "wiki_a11_title", descKey: "wiki_a11_desc", demo: null, demoLabel: null },
    { id: "f12", num: "12", group: "referencia", icon: "📊", mdKey: "f12", titleKey: "wiki_a12_title", descKey: "wiki_a12_desc", demo: null, demoLabel: null },
    { id: "f30", num: "30", group: "robotica", icon: "🦿", mdKey: "f30", titleKey: "rob_m01_title", descKey: "rob_m01_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f31", num: "31", group: "robotica", icon: "🔁", mdKey: "f31", titleKey: "rob_m02_title", descKey: "rob_m02_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f32", num: "32", group: "robotica", icon: "🧠", mdKey: "f32", titleKey: "rob_m03_title", descKey: "rob_m03_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f33", num: "33", group: "robotica", icon: "📐", mdKey: "f33", titleKey: "rob_m04_title", descKey: "rob_m04_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f34", num: "34", group: "robotica", icon: "🤝", mdKey: "f34", titleKey: "rob_m05_title", descKey: "rob_m05_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f35", num: "35", group: "robotica", icon: "📈", mdKey: "f35", titleKey: "rob_m06_title", descKey: "rob_m06_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f36", num: "36", group: "robotica", icon: "🔎", mdKey: "f36", titleKey: "rob_m07_title", descKey: "rob_m07_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f37", num: "37", group: "robotica", icon: "🧬", mdKey: "f37", titleKey: "rob_m08_title", descKey: "rob_m08_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f38", num: "38", group: "robotica", icon: "🛠️", mdKey: "f38", titleKey: "rob_m09_title", descKey: "rob_m09_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f39", num: "39", group: "robotica", icon: "🔌", mdKey: "f39", titleKey: "rob_m10_title", descKey: "rob_m10_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f40", num: "40", group: "robotica", icon: "💻", mdKey: "f40", titleKey: "rob_m11_title", descKey: "rob_m11_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f41", num: "41", group: "robotica", icon: "🎯", mdKey: "f41", titleKey: "rob_m12_title", descKey: "rob_m12_desc", demo: "../hexapodo/dist/index.html", demoLabel: "home_spot_cta_sim" },
    { id: "f42", num: "42", group: "iot", icon: "📡", mdKey: "f42", titleKey: "iot_m01_title", descKey: "iot_m01_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f43", num: "43", group: "iot", icon: "🧠", mdKey: "f43", titleKey: "iot_m02_title", descKey: "iot_m02_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f44", num: "44", group: "iot", icon: "🔗", mdKey: "f44", titleKey: "iot_m03_title", descKey: "iot_m03_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f45", num: "45", group: "iot", icon: "📊", mdKey: "f45", titleKey: "iot_m04_title", descKey: "iot_m04_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f46", num: "46", group: "iot", icon: "🌱", mdKey: "f46", titleKey: "iot_m05_title", descKey: "iot_m05_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f47", num: "47", group: "iot", icon: "⌚", mdKey: "f47", titleKey: "iot_m06_title", descKey: "iot_m06_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f48", num: "48", group: "iot", icon: "🏭", mdKey: "f48", titleKey: "iot_m07_title", descKey: "iot_m07_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f49", num: "49", group: "iot", icon: "🏠", mdKey: "f49", titleKey: "iot_m08_title", descKey: "iot_m08_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f50", num: "50", group: "iot", icon: "🔒", mdKey: "f50", titleKey: "iot_m09_title", descKey: "iot_m09_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" },
    { id: "f51", num: "51", group: "iot", icon: "🚀", mdKey: "f51", titleKey: "iot_m10_title", descKey: "iot_m10_desc", demo: "../IoT/lab.html", demoLabel: "demo_iot_lab" }
  ];

  var GROUPS = [
    { id: "fundamentos", key: "wiki_group_fundamentos" },
    { id: "gestion", key: "wiki_group_gestion" },
    { id: "traccion", key: "wiki_group_traccion" },
    { id: "diagnostico", key: "wiki_group_diagnostico" },
    { id: "referencia", key: "wiki_group_referencia" },
    { id: "robotica", key: "wiki_group_robotica" },
    { id: "iot", key: "wiki_group_iot" }
  ];
  var searchQuery = "";

  var DEFAULT_ID = "f01";

  function t(key) {
    return window.I18N && typeof window.I18N.t === "function" ? window.I18N.t(key) : key;
  }

  function currentWikiLang() {
    try {
      var l = localStorage.getItem("simulador_lang") || document.documentElement.lang || "es";
      return l === "en" || l === "zh" ? l : "es";
    } catch (_) {
      return "es";
    }
  }

  var langLoadPromises = {};
  function ensureLangPayload(lang) {
    if (lang === "es") return Promise.resolve(window.WIKI_ARTICLES || {});
    var key = lang === "en" ? "WIKI_ARTICLES_EN" : "WIKI_ARTICLES_ZH";
    if (window[key]) return Promise.resolve(window[key]);
    if (langLoadPromises[lang]) return langLoadPromises[lang];
    langLoadPromises[lang] = new Promise(function (resolve) {
      var sc = document.createElement("script");
      sc.src = "wiki-data-" + lang + ".js";
      sc.async = true;
      sc.onload = function () { resolve(window[key] || {}); };
      sc.onerror = function () { resolve({}); };
      document.head.appendChild(sc);
    });
    return langLoadPromises[lang];
  }

  function byId(id) {
    for (var i = 0; i < ARTICLES.length; i++) {
      if (ARTICLES[i].id === id) return ARTICLES[i];
    }
    return null;
  }

  function indexOf(id) {
    for (var i = 0; i < ARTICLES.length; i++) {
      if (ARTICLES[i].id === id) return i;
    }
    return -1;
  }

  function currentIdFromHash() {
    var hash = (window.location.hash || "").replace(/^#\/?/, "");
    var id = hash.split("/")[0];
    return byId(id) ? id : DEFAULT_ID;
  }

  /* --------------------------------------------------------------- render */

  function buildNav(activeId) {
    var list = document.getElementById("wiki_nav_list");
    if (!list) return;
    var q = searchQuery.trim().toLowerCase();
    var html = "";
    for (var g = 0; g < GROUPS.length; g++) {
      var grp = GROUPS[g];
      var items = [];
      for (var i = 0; i < ARTICLES.length; i++) {
        var a = ARTICLES[i];
        if (a.group !== grp.id) continue;
        var title = t(a.titleKey);
        var body = window.WIKI_ARTICLES && window.WIKI_ARTICLES[a.mdKey] ? window.WIKI_ARTICLES[a.mdKey] : "";
        if (q && title.toLowerCase().indexOf(q) === -1 && body.toLowerCase().indexOf(q) === -1) continue;
        items.push(
          '<li><a href="#' + a.id + '"' + (a.id === activeId ? ' class="is-active" aria-current="page"' : "") + '>' +
          '<span class="wiki-nav-num">' + a.num + '</span>' +
          '<span>' + escapeHtml(title) + "</span></a></li>"
        );
      }
      if (items.length) {
        html += '<li class="wiki-nav-group">' + escapeHtml(t(grp.key)) + "</li>" + items.join("");
      }
    }
    if (!html) {
      html = '<li class="wiki-empty">' + escapeHtml(t("wiki_search_empty")) + "</li>";
    }
    list.innerHTML = html;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Quita el H1 del Markdown: el encabezado visible lo aporta la interfaz. */
  function stripLeadingH1(md) {
    return String(md || "").replace(/^\s*#\s+[^\n]*\n+/, "");
  }

  /** Envuelve las citas [F#·s##] en un span legible, sin tocar código ni tablas ya escapadas. */
  function decorateCitations(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentNode;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var tag = parent.nodeName;
        if (tag === "CODE" || tag === "PRE" || tag === "A" || tag === "SCRIPT" || tag === "STYLE") {
          return NodeFilter.FILTER_REJECT;
        }
        return /\[F\d+·[snp]\d+\]/.test(node.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      }
    });

    var targets = [];
    while (walker.nextNode()) targets.push(walker.currentNode);

    targets.forEach(function (node) {
      var fragment = document.createDocumentFragment();
      var text = node.nodeValue;
      var regex = /\[F\d+·[snp]\d+\]/g;
      var last = 0;
      var match;
      while ((match = regex.exec(text)) !== null) {
        if (match.index > last) {
          fragment.appendChild(document.createTextNode(text.slice(last, match.index)));
        }
        var span = document.createElement("span");
        span.className = "cite";
        span.textContent = match[0];
        fragment.appendChild(span);
        last = match.index + match[0].length;
      }
      if (last < text.length) {
        fragment.appendChild(document.createTextNode(text.slice(last)));
      }
      node.parentNode.replaceChild(fragment, node);
    });
  }

  function buildPager(article) {
    var pager = document.getElementById("wiki_pager");
    if (!pager) return;
    var i = indexOf(article.id);
    var prev = i > 0 ? ARTICLES[i - 1] : null;
    var next = i < ARTICLES.length - 1 ? ARTICLES[i + 1] : null;
    var html = "";
    if (prev) {
      html += '<a href="#' + prev.id + '" rel="prev">← ' + escapeHtml(t("wiki_prev")) +
        ": " + escapeHtml(t(prev.titleKey)) + "</a>";
    } else {
      html += "<span></span>";
    }
    if (next) {
      html += '<a href="#' + next.id + '" rel="next">' + escapeHtml(t("wiki_next")) +
        ": " + escapeHtml(t(next.titleKey)) + " →</a>";
    }
    pager.innerHTML = html;
  }

  function buildDemoBox(article) {
    var box = document.getElementById("wiki_demo_box");
    if (!box) return;
    if (!article.demo) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.innerHTML =
      '<h2>' + escapeHtml(t("wiki_demo")) + "</h2>" +
      "<p>" + escapeHtml(t(article.demoLabel)) + " · " + escapeHtml(t("wiki_demo_hint")) + "</p>" +
      '<a class="site-btn site-btn--play site-btn--sm" href="' + escapeHtml(article.demo) + '">' +
      escapeHtml(t("wiki_demo_cta")) + "</a>";
  }

  function renderMarkdownPayload(article, md, dbMeta) {
    var contentEl = document.getElementById("wiki_content");
    var tocEl = document.getElementById("wiki_toc");
    if (!contentEl) return;
    if (!md) {
      contentEl.innerHTML = '<p class="wiki-empty">' + escapeHtml(t("wiki_not_found")) + "</p>";
      if (tocEl) tocEl.innerHTML = "";
      return;
    }

    if (window.WikiAnim && typeof window.WikiAnim.unmountAll === "function") {
      window.WikiAnim.unmountAll();
    }

    var renderer = window.NotesRenderer;
    if (renderer && typeof renderer.renderInto === "function") {
      renderer.renderInto(contentEl, tocEl, stripLeadingH1(md));
      decorateCitations(contentEl);
      decorateCitations(tocEl);
    } else {
      contentEl.textContent = stripLeadingH1(md);
    }

    if (window.WikiAnim && typeof window.WikiAnim.mountAll === "function") {
      window.WikiAnim.mountAll(contentEl);
    }

    if (dbMeta && dbMeta.version_label) {
      var metaBar = document.createElement("div");
      metaBar.className = "ddk-wiki-meta-bar";
      metaBar.innerHTML =
        "<span><strong>MariaDB CMS</strong> · v" + escapeHtml(dbMeta.version_label) + "</span>" +
        "<span>✍️ " + escapeHtml(dbMeta.author_name || "Equipo Didaktikos") + "</span>" +
        "<span>🎯 Confianza: <strong>" + escapeHtml(dbMeta.predominant_confidence || "A") + "</strong></span>";
      contentEl.insertBefore(metaBar, contentEl.firstChild);
    }
  }

  function render(id, opts) {
    var article = byId(id) || byId(DEFAULT_ID);
    var lang = currentWikiLang();
    var titleEl = document.getElementById("wiki_title");
    var descEl = document.getElementById("wiki_desc");
    var badgeEl = document.getElementById("wiki_article_num");

    if (titleEl) titleEl.textContent = t(article.titleKey);
    if (descEl) descEl.textContent = t(article.descKey);
    if (badgeEl) badgeEl.textContent = t("wiki_article") + " " + article.num;
    document.title = t(article.titleKey) + " · Didaktikos";

    buildNav(article.id);
    buildDemoBox(article);
    buildPager(article);

    ensureLangPayload(lang).then(function (langMap) {
      if (currentIdFromHash() !== article.id) return;
      var localizedMd = lang !== "es" && langMap ? langMap[article.mdKey] : null;
      var fallbackEs = window.WIKI_ARTICLES ? window.WIKI_ARTICLES[article.mdKey] : "";
      var md = localizedMd || fallbackEs;
      renderMarkdownPayload(article, md, null);

      if (lang !== "es" && !localizedMd) {
        var contentEl = document.getElementById("wiki_content");
        if (contentEl) {
          var warn = document.createElement("p");
          warn.className = "ddk-wiki-fallback-note";
          warn.textContent = t("wiki_lang_fallback");
          contentEl.insertBefore(warn, contentEl.firstChild);
        }
      }

      if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
        window.DidakApi.get("wiki/articles/" + encodeURIComponent(article.id) + "?lang=" + encodeURIComponent(lang)).then(function (res) {
          if (res.ok && res.data && res.data.ok && res.data.article && res.data.article.markdown_body) {
            if (currentIdFromHash() === article.id) {
              renderMarkdownPayload(article, res.data.article.markdown_body, res.data.article);
              window.dispatchEvent(new CustomEvent("wiki:rendered", { detail: { id: article.id, source: "mariadb", lang: lang } }));
            }
          }
        });
      }
      window.dispatchEvent(new CustomEvent("wiki:rendered", { detail: { id: article.id, lang: lang } }));
    });

    if (!opts || !opts.keepScroll) {
      var target = document.getElementById("wiki_article");
      if (target && opts && opts.scroll) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }
  }

  function refresh() {
    var id = currentIdFromHash();
    render(id, { scroll: true });
  }

  function boot() {
    if (!window.WIKI_ARTICLES) {
      var content = document.getElementById("wiki_content");
      if (content) {
        content.innerHTML = '<p class="wiki-empty">No se pudo cargar <code>wiki-data.js</code>.</p>';
      }
    }
    render(currentIdFromHash(), { keepScroll: true });

    window.addEventListener("hashchange", function () {
      if (!window.location.hash) {
        window.location.replace("#" + DEFAULT_ID);
        return;
      }
      render(currentIdFromHash(), { scroll: true });
    });

    window.addEventListener("sim:langchange", function () {
      render(currentIdFromHash(), { keepScroll: true });
    });

    var searchInp = document.getElementById("wiki_search");
    if (searchInp) {
      searchInp.addEventListener("input", function () {
        searchQuery = searchInp.value || "";
        buildNav(currentIdFromHash());
      });
    }

    var contentEl = document.getElementById("wiki_content");
    if (contentEl) {
      contentEl.addEventListener("click", function (ev) {
        var img = ev.target && ev.target.closest ? ev.target.closest("img[data-lightbox]") : null;
        if (!img) return;
        var overlay = document.createElement("div");
        overlay.className = "wiki-lightbox";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        var big = document.createElement("img");
        big.src = img.src;
        big.alt = img.alt || "";
        var closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "wiki-lightbox-close";
        closeBtn.textContent = "✕";
        overlay.appendChild(closeBtn);
        overlay.appendChild(big);
        function closeLb() {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          document.removeEventListener("keydown", onKey);
        }
        function onKey(ke) { if (ke.key === "Escape") closeLb(); }
        overlay.addEventListener("click", function (e) { if (e.target === overlay || e.target === closeBtn) closeLb(); });
        document.addEventListener("keydown", onKey);
        document.body.appendChild(overlay);
      });
    }

    var startBtn = document.getElementById("wiki_start");
    if (startBtn) {
      startBtn.addEventListener("click", function (event) {
        event.preventDefault();
        window.location.hash = DEFAULT_ID;
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
