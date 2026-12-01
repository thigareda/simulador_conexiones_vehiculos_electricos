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
    { id: "f01", num: "01", icon: "⚡", mdKey: "f01", titleKey: "land_m01_title", descKey: "land_m01_desc",
      demo: "../hub.html", demoLabel: "nav_hub" },
    { id: "f02", num: "02", icon: "🔌", mdKey: "f02", titleKey: "land_m02_title", descKey: "land_m02_desc",
      demo: "../web/index.html?view=simulator&module=bevWiring", demoLabel: "demo_bev_wiring" },
    { id: "f03", num: "03", icon: "🚗", mdKey: "f03", titleKey: "land_m03_title", descKey: "land_m03_desc",
      demo: "../web/index.html?view=eprix", demoLabel: "demo_eprix" },
    { id: "f04", num: "04", icon: "🧩", mdKey: "f04", titleKey: "land_m04_title", descKey: "land_m04_desc",
      demo: "../web/index.html?view=simulator&module=bevPrinciples", demoLabel: "demo_bev_principles" },
    { id: "f05", num: "05", icon: "🔋", mdKey: "f05", titleKey: "land_m05_title", descKey: "land_m05_desc",
      demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f06", num: "06", icon: "🧠", mdKey: "f06", titleKey: "land_m06_title", descKey: "land_m06_desc",
      demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f07", num: "07", icon: "⚠️", mdKey: "f07", titleKey: "land_m07_title", descKey: "land_m07_desc",
      demo: "../web/index.html?view=simulator&module=bevWiring", demoLabel: "demo_bev_wiring" },
    { id: "f08", num: "08", icon: "⚖️", mdKey: "f08", titleKey: "land_m08_title", descKey: "land_m08_desc",
      demo: "../web/index.html?view=batteryLab", demoLabel: "demo_battery_lab" },
    { id: "f09", num: "09", icon: "🛺", mdKey: "f09", titleKey: "land_m09_title", descKey: "land_m09_desc",
      demo: "../web/index.html?view=autonomy", demoLabel: "demo_autonomy" },
    { id: "f10", num: "10", icon: "🏛️", mdKey: "f10", titleKey: "land_m10_title", descKey: "land_m10_desc",
      demo: "../web/index.html?view=eprix", demoLabel: "demo_eprix" },
    { id: "f11", num: "11", icon: "🔤", mdKey: "f11", titleKey: "wiki_a11_title", descKey: "wiki_a11_desc",
      demo: null, demoLabel: null },
    { id: "f12", num: "12", icon: "📊", mdKey: "f12", titleKey: "wiki_a12_title", descKey: "wiki_a12_desc",
      demo: null, demoLabel: null }
  ];

  var DEFAULT_ID = "f01";

  function t(key) {
    return window.I18N && typeof window.I18N.t === "function" ? window.I18N.t(key) : key;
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
    var html = "";
    for (var i = 0; i < ARTICLES.length; i++) {
      var a = ARTICLES[i];
      html += '<li><a href="#' + a.id + '"' + (a.id === activeId ? ' class="is-active" aria-current="page"' : "") + '>' +
        '<span class="wiki-nav-num">' + a.num + '</span>' +
        '<span>' + escapeHtml(t(a.titleKey)) + "</span></a></li>";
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

    var renderer = window.NotesRenderer;
    if (renderer && typeof renderer.renderInto === "function") {
      renderer.renderInto(contentEl, tocEl, stripLeadingH1(md));
      decorateCitations(contentEl);
      decorateCitations(tocEl);
    } else {
      contentEl.textContent = stripLeadingH1(md);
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
    var md = window.WIKI_ARTICLES ? window.WIKI_ARTICLES[article.mdKey] : "";
    var titleEl = document.getElementById("wiki_title");
    var descEl = document.getElementById("wiki_desc");
    var badgeEl = document.getElementById("wiki_article_num");
    var contentEl = document.getElementById("wiki_content");

    if (titleEl) titleEl.textContent = t(article.titleKey);
    if (descEl) descEl.textContent = t(article.descKey);
    if (badgeEl) badgeEl.textContent = t("wiki_article") + " " + article.num;
    document.title = t(article.titleKey) + " · Didaktikos";

    buildNav(article.id);
    buildDemoBox(article);
    buildPager(article);

    renderMarkdownPayload(article, md, null);

    if (window.DidakApi && window.DidakApi.isHttpOrigin()) {
      window.DidakApi.get("wiki/articles/" + encodeURIComponent(article.id)).then(function (res) {
        if (res.ok && res.data && res.data.ok && res.data.article && res.data.article.markdown_body) {
          if (currentIdFromHash() === article.id) {
            renderMarkdownPayload(article, res.data.article.markdown_body, res.data.article);
            window.dispatchEvent(new CustomEvent("wiki:rendered", { detail: { id: article.id, source: "mariadb" } }));
          }
        }
      });
    }

    if (!opts || !opts.keepScroll) {
      var target = document.getElementById("wiki_article");
      if (target && opts && opts.scroll) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }

    window.dispatchEvent(new CustomEvent("wiki:rendered", { detail: { id: article.id } }));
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
