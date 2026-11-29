/**
 * Didaktikos · Paquete de idiomas del sitio público (landing, login, hub, wiki)
 * ---------------------------------------------------------------------------
 * Se registra sobre web/js/i18n.js mediante I18N.register(), de modo que
 * comparte STORAGE_KEY ("simulador_lang"), SUPPORTED_LANGS y los atributos
 * data-i18n / data-i18n-html / data-i18n-title.
 *
 * El contenido largo del wiki permanece en español canónico (aviso
 * wiki_lang_notice); la navegación, los títulos y los controles se traducen.
 */
(function () {
  "use strict";
  if (!window.I18N || typeof window.I18N.register !== "function") {
    // Sin el motor de i18n no hay nada que registrar; se evita romper la página.
    return;
  }

  window.I18N.register({
    es: {
      site_brand_sub: "Electromovilidad",
      nav_home: "Inicio",
      nav_course: "Curso",
      nav_platform: "Plataforma",
      nav_wiki: "Wiki",
      nav_demos: "Demos",
      nav_login: "Entrar",
      nav_logout: "Cerrar sesión",
      nav_hub: "Hub de demos",
      nav_back_site: "Sitio principal",
      lang_label: "Idioma",
      theme_label: "Tema",
      theme_novato: "Novato (Sky)",
      theme_principiante: "Principiante (Golden)",
      theme_intermedio: "Intermedio (Coral)",
      theme_avanzado: "Avanzado (Aquamarine)",
      theme_experto: "Experto (Purple)",
      cmd_copy: "Copiar",
      mode_dark: "🌙 Oscuro",
      mode_light: "☀️ Claro",
      cite_confidence:
        "Confianza de la cita: A = explícito en la fuente · B = inferencia directa · C = interpretación o cálculo.",

      land_doc_title: "Didaktikos Electromovilidad · Seminario, wiki y simuladores",
      land_hero_badge: "Seminario de Electromovilidad · Puebla 2026",
      land_hero_title: "La electromovilidad se aprende simulando",
      land_hero_lead:
        "Landing del seminario, wiki del curso y plataforma Didaktikos: ocho demos interactivas de cableado BEV y HEV, diseño de baterías, autonomía, BMS y E-Prix. Teoría con fuentes y práctica que se toca.",
      land_hero_cta: "Entrar a los simuladores",
      land_hero_cta_sub: "Explorar el wiki del curso",
      land_hero_note: "Acceso de demostración: usuario didaktiko · contraseña demo",
      land_hud_modules: "Módulos",
      land_hud_demos: "Demos",
      land_hud_langs: "Idiomas",
      land_hud_wiki: "Artículos",
      land_hud_combos: "Combos E-Prix",

      land_learn_badge: "Ruta de aprendizaje",
      land_learn_title: "Qué aprenderás",
      land_learn_desc:
        "Diez módulos que van del concepto al taller: qué es un NEV, cómo fluye la energía, cómo se dimensiona una batería, cómo se opera la alta tensión y cómo se lee el mercado. Cada módulo enlaza su artículo del wiki y su demo.",
      land_module_word: "Módulo",
      land_learn_cta: "Ver el artículo",
      land_m01_title: "Conceptos y contexto NEV",
      land_m01_desc:
        "Qué es un vehículo de nueva energía, las cinco rutas tecnológicas y por qué México se electrifica por la puerta del híbrido.",
      land_m02_title: "Fundamentos de electricidad y electrónica",
      land_m02_desc:
        "IGBT, diodos, conversiones CA/CC y CC/CC, protecciones e instrumentos: el vocabulario del taller de alta tensión.",
      land_m03_title: "Modelos NEV",
      land_m03_desc:
        "Segmentos, precios de entrada y químicas: cómo se lee un catálogo y por qué el mercado no se explica solo por técnica.",
      land_m04_title: "Vehículo completo",
      land_m04_desc:
        "La cadena de energía, los seis bloques del BEV y los tres tipos de conexión entre componentes.",
      land_m05_title: "Batería de potencia",
      land_m05_desc:
        "Capacidad frente a energía, C-rate, estructura celda-módulo-pack y seguridad de la celda al sistema.",
      land_m06_title: "BMS — gestión de batería",
      land_m06_desc:
        "Diez funciones, medición de tensión por celda, estimación de SOC y los tres relojes del BMS.",
      land_m07_title: "Alta tensión y operación segura",
      land_m07_desc:
        "Plataformas de 400 V y 800 V, HVIL, aislamiento, PPE y los siete pasos del corte seguro.",
      land_m08_title: "Balanceo de celdas",
      land_m08_desc:
        "La regla de las S, balanceo pasivo contra activo y el diagnóstico que se resuelve en diez minutos.",
      land_m09_title: "Vehículos de baja velocidad",
      land_m09_desc:
        "LSEV: el segmento chino, la lección de Zhidou y el hueco normativo que México todavía no llena.",
      land_m10_title: "Mercado, política y formación",
      land_m10_desc:
        "Los instrumentos chinos y mexicanos, el vacío energético de la norma y las cuatro brechas curriculares.",

      land_platform_badge: "Plataforma Didaktikos",
      land_platform_title: "El servidor que sirve el curso",
      land_platform_desc:
        "Aplicación web 100 % frontend estática (HTML5 + SVG/Canvas + CSS3 + JavaScript ES6+), sin backend y sin frameworks pesados. Funciona por file://, en http://localhost y en producción (didaktikos.com.mx).",
      land_pf_1_title: "Arquitectura estática",
      land_pf_1_desc:
        "Todo se ejecuta en el navegador: sin base de datos, sin API y sin instalar nada. SVG para el cableado, Canvas para el E-Prix y CSS3 para el HUD gamificado.",
      land_pf_2_title: "Ejecución local",
      land_pf_2_desc:
        "Dos caminos equivalentes: el lanzador de Windows o un servidor estático de Python. El sitio también abre directo desde el explorador de archivos.",
      land_pf_3_title: "Árbol FHS de despliegue",
      land_pf_3_desc:
        "Dónde vive el software en un Linux de producción: contenido en /var/www, configuración en /etc/nginx y registros en /var/log.",
      land_pf_4_title: "Mapa de sitio",
      land_pf_4_desc:
        "Qué ve el usuario, pantalla por pantalla: portada, centro de simulación, módulos didácticos y documentación.",
      land_pf_5_title: "Servidor de producción",
      land_pf_5_desc:
        "Nginx o Apache con virtual host, proxy inverso, certificados y registros. Contenido estático, sin procesos de aplicación.",
      land_pf_6_title: "Créditos y licencia",
      land_pf_6_desc:
        "Autor: Tomás Emmanuel Higareda Pliego · Instituto Tecnológico de Zacatepec. Licencia híbrida GPL v3 + HEUL v1.0.",
      land_pf_run_title: "Cómo ejecutarla en local",
      land_pf_run_desc:
        "No requiere instalación ni dependencias. El lanzador abre el navegador predeterminado; el servidor estático sirve el sitio para probar el login de Google.",
      land_pf_stack: "HTML5 · SVG/Canvas · CSS3 · JavaScript ES6+ · sin backend",
      land_pf_fhs_title: "Árbol FHS del servidor",
      land_pf_fhs_desc: "Basado en §23.1 del conocimiento acumulado.",
      land_pf_map_title: "Mapa de sitio",
      land_pf_map_desc: "Basado en §23.2 del conocimiento acumulado.",
      land_pf_nginx_title: "Servidor de producción",
      land_pf_nginx_desc:
        "Virtual host, proxy inverso, /var/www y /var/log. El mismo contenido estático que se prueba en local.",
      land_pf_credit_title: "Créditos y licencia",
      land_pf_credit_desc:
        "Sitio estático original del seminario. GPL v3 + HEUL v1.0: se puede estudiar, modificar y redistribuir conservando la autoría.",
      land_pf_license_cta: "Leer la licencia",
      land_pf_docs_cta: "Guía de autenticación",

      land_wiki_badge: "Wiki del curso",
      land_wiki_title: "Doce artículos, cada cifra con su fuente",
      land_wiki_desc:
        "El conocimiento del seminario convertido en artículos navegables: diez temas, glosario y tabla de cifras clave. Cada dato lleva su cita [F#·s##] para poder auditarlo.",
      land_wiki_cta: "Abrir el wiki",
      land_wiki_glossary: "Glosario esencial",
      land_wiki_glossary_desc: "De NEV a HVIL, los términos que aparecen en todo el curso.",
      land_wiki_figures: "Cifras clave",
      land_wiki_figures_desc: "La tabla de consulta rápida del Anexo A, con su fuente.",
      land_wiki_index: "Ver los doce artículos",

      land_cta_title: "¿Listo para conectar el vehículo?",
      land_cta_desc:
        "Entra con la cuenta de demostración y recorre las ocho demos. La sesión se guarda en este navegador y se revoca al cerrar sesión.",
      land_cta_btn: "Entrar al hub de demos",

      foot_author: "Autor",
      foot_author_name: "Tomás Emmanuel Higareda Pliego",
      foot_license: "Licencia",
      foot_license_name: "GPL v3 + HEUL v1.0",
      foot_place: "Instituto Tecnológico de Zacatepec · Seminario de Electromovilidad",
      foot_rights:
        "Sitio estático sin backend. La sesión local es una puerta de acceso didáctica, no seguridad real.",

      login_doc_title: "Entrar · Didaktikos Electromovilidad",
      login_badge: "Acceso al hub de demos",
      login_title: "Entrar a los simuladores",
      login_desc:
        "Usa la cuenta de demostración del seminario. La sesión se guarda en este navegador.",
      login_user: "Usuario",
      login_user_ph: "didaktiko",
      login_pass: "Contraseña",
      login_pass_ph: "demo",
      login_submit: "Entrar",
      login_error_empty: "Escribe usuario y contraseña.",
      login_error_credentials: "Credenciales incorrectas. Revisa el usuario y la contraseña.",
      login_error_storage: "No se pudo guardar la sesión en este navegador.",
      login_hint_title: "Credenciales de demostración",
      login_hint_body: "Usuario didaktiko · contraseña demo",
      login_security_title: "Aviso de seguridad",
      login_security_body:
        "Este sitio es 100 % estático y valida las credenciales en el navegador. La sesión vive en localStorage: no es seguridad real y no protege recursos frente a quien tenga acceso al equipo.",
      login_or: "o",
      login_google: "Continuar con Google",
      login_google_unavailable:
        "Google no está disponible sin conexión o desde file://. Usa la cuenta de demostración.",
      login_back: "Volver al sitio",
      login_next_notice: "Al entrar irás a la ruta solicitada.",

      hub_doc_title: "Hub de demos · Didaktikos Electromovilidad",
      hub_badge: "Sesión activa",
      hub_title: "Hub de demos",
      hub_desc:
        "Ocho simuladores y dos documentos. Todo funciona sin conexión; el motor de simulación es el mismo de siempre.",
      hub_welcome: "Hola,",
      hub_session_note:
        "La sesión se guarda en este navegador. Cerrar sesión la revoca de inmediato.",
      hub_group_bev: "Tracción BEV",
      hub_group_bev_desc: "Cableado, principios de operación y autonomía.",
      hub_group_hev: "Híbridos",
      hub_group_hev_desc: "Serie, paralelo y combinado con divisor planetario.",
      hub_group_bat: "Baterías y competición",
      hub_group_bat_desc: "Diseño de packs, BMS y la carrera E-Prix.",
      hub_group_docs: "Documentación",
      hub_group_docs_desc: "Anotaciones técnicas y wiki del curso.",
      hub_open: "Abrir demo",
      hub_open_doc: "Abrir documento",
      hub_locked_note: "Todas las demos exigen sesión activa.",

      demo_bev_wiring: "Cableado físico BEV",
      demo_bev_wiring_desc:
        "Conecta batería, PDU, MCU, motor, OBC y DC-DC terminal a terminal y valida el circuito.",
      demo_bev_principles: "Principios de operación",
      demo_bev_principles_desc:
        "Diagrama de flujo de energía, señales VCU/BMS y enlaces mecánicos hacia las ruedas.",
      demo_autonomy: "Autonomía",
      demo_autonomy_desc:
        "Calcula la autonomía con las cuatro resistencias, eficiencias en cascada y ventana útil de batería.",
      demo_hev_series: "Híbrido en serie",
      demo_hev_series_desc: "El motor térmico solo genera; el eléctrico mueve las ruedas.",
      demo_hev_parallel: "Híbrido en paralelo",
      demo_hev_parallel_desc:
        "Térmico y eléctrico pueden entregar par a las ruedas a través de la transmisión.",
      demo_hev_combined: "Híbrido combinado",
      demo_hev_combined_desc:
        "Serie-paralelo con divisor planetario: tracción mecánica y generación simultáneas.",
      demo_battery_lab: "Battery Design Lab",
      demo_battery_lab_desc:
        "Dimensiona Ns/Np, simula el modelo electrotérmico, inyecta fallas y lee la telemetría del BMS.",
      demo_eprix: "E-Prix Didaktikos",
      demo_eprix_full: "E-Prix · pantalla completa",
      demo_eprix_desc:
        "Cuatro plataformas, cuatro químicas y cuatro vueltas: gana quien administra la energía.",
      demo_notes: "Anotaciones de aprendizaje",
      demo_notes_desc: "La referencia técnica canónica del motor de simulación y su topología.",
      demo_wiki: "Wiki del curso",
      demo_wiki_desc: "Los diez temas del seminario con sus cifras citadas.",

      wiki_doc_title: "Wiki de electromovilidad · Didaktikos",
      wiki_badge: "Wiki de conocimientos",
      wiki_title: "Electromovilidad, con fuentes",
      wiki_desc:
        "Diez temas del seminario, glosario y cifras clave. El contenido canónico está en español; la navegación se traduce a los tres idiomas.",
      wiki_index: "Índice",
      wiki_start: "Empezar por el principio",
      wiki_read: "Leer artículo",
      wiki_article: "Artículo",
      wiki_demo: "Demo relacionada",
      wiki_demo_hint: "Ábrela y comprueba lo aprendido.",
      wiki_demo_cta: "Abrir la demo",
      wiki_lang_notice:
        "El contenido del artículo está en español canónico para preservar la terminología del corpus. La navegación y los controles están traducidos a ES / EN / 中文.",
      wiki_toc: "En este artículo",
      wiki_prev: "Anterior",
      wiki_next: "Siguiente",
      wiki_all: "Todos los temas",
      wiki_a11_title: "Glosario esencial",
      wiki_a11_desc: "De NEV a HVIL, los términos que aparecen en todo el curso.",
      wiki_a12_title: "Cifras clave",
      wiki_a12_desc: "La tabla de consulta rápida del Anexo A, con su fuente.",
      wiki_cite_legend:
        "Cada cifra lleva su cita: [F#·s##] diapositiva, [F#·n##] notas del orador, [F#·p##] página.",
      wiki_not_found: "Ese artículo no existe. Vuelve al índice.",
      wiki_back_index: "Volver al índice"
    },

    en: {
      site_brand_sub: "Electromobility",
      nav_home: "Home",
      nav_course: "Course",
      nav_platform: "Platform",
      nav_wiki: "Wiki",
      nav_demos: "Demos",
      nav_login: "Sign in",
      nav_logout: "Sign out",
      nav_hub: "Demo hub",
      nav_back_site: "Main site",
      lang_label: "Language",
      theme_label: "Theme",
      theme_novato: "Novice (Sky)",
      theme_principiante: "Beginner (Golden)",
      theme_intermedio: "Intermediate (Coral)",
      theme_avanzado: "Advanced (Aquamarine)",
      theme_experto: "Expert (Purple)",
      cmd_copy: "Copy",
      mode_dark: "🌙 Dark",
      mode_light: "☀️ Light",
      cite_confidence:
        "Citation confidence: A = explicit in the source · B = direct inference · C = interpretation or calculation.",

      land_doc_title: "Didaktikos Electromobility · Seminar, wiki and simulators",
      land_hero_badge: "Electromobility Seminar · Puebla 2026",
      land_hero_title: "Electromobility is learned by simulating",
      land_hero_lead:
        "Seminar landing page, course wiki and the Didaktikos platform: eight interactive demos on BEV and HEV wiring, battery design, range, BMS and E-Prix. Sourced theory and hands-on practice.",
      land_hero_cta: "Enter the simulators",
      land_hero_cta_sub: "Explore the course wiki",
      land_hero_note: "Demo access: user didaktiko · password demo",
      land_hud_modules: "Modules",
      land_hud_demos: "Demos",
      land_hud_langs: "Languages",
      land_hud_wiki: "Articles",
      land_hud_combos: "E-Prix combos",

      land_learn_badge: "Learning path",
      land_learn_title: "What you will learn",
      land_learn_desc:
        "Ten modules that run from concept to workshop: what an NEV is, how energy flows, how a battery is sized, how high voltage is handled and how the market reads. Every module links its wiki article and its demo.",
      land_module_word: "Module",
      land_learn_cta: "Read the article",
      land_m01_title: "NEV concepts and context",
      land_m01_desc:
        "What a new-energy vehicle is, the five technology routes, and why Mexico electrifies through hybrids.",
      land_m02_title: "Electricity and electronics fundamentals",
      land_m02_desc:
        "IGBTs, diodes, AC/DC and DC/DC conversion, protections and instruments: the vocabulary of the high-voltage workshop.",
      land_m03_title: "NEV models",
      land_m03_desc:
        "Segments, entry prices and chemistries: how to read a catalogue and why the market is not explained by technique alone.",
      land_m04_title: "The complete vehicle",
      land_m04_desc:
        "The energy chain, the six BEV blocks and the three kinds of connection between components.",
      land_m05_title: "Power battery",
      land_m05_desc:
        "Capacity versus energy, C-rate, cell-module-pack structure and safety from cell to system.",
      land_m06_title: "BMS — battery management",
      land_m06_desc:
        "Ten functions, per-cell voltage measurement, SOC estimation and the BMS's three clocks.",
      land_m07_title: "High voltage and safe operation",
      land_m07_desc:
        "400 V and 800 V platforms, HVIL, insulation, PPE and the seven steps of a safe shutdown.",
      land_m08_title: "Cell balancing",
      land_m08_desc:
        "The series rule, passive versus active balancing, and the diagnosis that takes ten minutes.",
      land_m09_title: "Low-speed vehicles",
      land_m09_desc:
        "LSEVs: the Chinese segment, the Zhidou lesson and the regulatory gap Mexico has not yet filled.",
      land_m10_title: "Market, policy and training",
      land_m10_desc:
        "Chinese and Mexican instruments, the energy gap in regulation and the four curricular gaps.",

      land_platform_badge: "Didaktikos platform",
      land_platform_title: "The server that delivers the course",
      land_platform_desc:
        "A 100% static frontend web application (HTML5 + SVG/Canvas + CSS3 + JavaScript ES6+), with no backend and no heavy frameworks. It runs over file://, on http://localhost and in production (didaktikos.com.mx).",
      land_pf_1_title: "Static architecture",
      land_pf_1_desc:
        "Everything runs in the browser: no database, no API, nothing to install. SVG for wiring, Canvas for E-Prix and CSS3 for the gamified HUD.",
      land_pf_2_title: "Local execution",
      land_pf_2_desc:
        "Two equivalent paths: the Windows launcher or a Python static server. The site also opens straight from the file explorer.",
      land_pf_3_title: "FHS deployment tree",
      land_pf_3_desc:
        "Where the software lives on a production Linux host: content in /var/www, configuration in /etc/nginx and logs in /var/log.",
      land_pf_4_title: "Site map",
      land_pf_4_desc:
        "What the user sees, screen by screen: landing, simulation centre, teaching modules and documentation.",
      land_pf_5_title: "Production server",
      land_pf_5_desc:
        "Nginx or Apache with a virtual host, reverse proxy, certificates and logs. Static content, no application processes.",
      land_pf_6_title: "Credits and licence",
      land_pf_6_desc:
        "Author: Tomás Emmanuel Higareda Pliego · Instituto Tecnológico de Zacatepec. Hybrid licence GPL v3 + HEUL v1.0.",
      land_pf_run_title: "How to run it locally",
      land_pf_run_desc:
        "No installation or dependencies. The launcher opens the default browser; the static server serves the site so Google sign-in can be tested.",
      land_pf_stack: "HTML5 · SVG/Canvas · CSS3 · JavaScript ES6+ · no backend",
      land_pf_fhs_title: "Server FHS tree",
      land_pf_fhs_desc: "Based on §23.1 of the accumulated knowledge.",
      land_pf_map_title: "Site map",
      land_pf_map_desc: "Based on §23.2 of the accumulated knowledge.",
      land_pf_nginx_title: "Production server",
      land_pf_nginx_desc:
        "Virtual host, reverse proxy, /var/www and /var/log. The same static content you test locally.",
      land_pf_credit_title: "Credits and licence",
      land_pf_credit_desc:
        "Original static site of the seminar. GPL v3 + HEUL v1.0: it may be studied, modified and redistributed while preserving authorship.",
      land_pf_license_cta: "Read the licence",
      land_pf_docs_cta: "Authentication guide",

      land_wiki_badge: "Course wiki",
      land_wiki_title: "Twelve articles, every figure with its source",
      land_wiki_desc:
        "The seminar's knowledge turned into navigable articles: ten topics, a glossary and a key-figures table. Every number carries its [F#·s##] citation so it can be audited.",
      land_wiki_cta: "Open the wiki",
      land_wiki_glossary: "Essential glossary",
      land_wiki_glossary_desc: "From NEV to HVIL, the terms used throughout the course.",
      land_wiki_figures: "Key figures",
      land_wiki_figures_desc: "The quick-reference table from Annex A, with its source.",
      land_wiki_index: "See all twelve articles",

      land_cta_title: "Ready to wire the vehicle?",
      land_cta_desc:
        "Sign in with the demo account and walk through the eight demos. The session is stored in this browser and revoked on sign-out.",
      land_cta_btn: "Enter the demo hub",

      foot_author: "Author",
      foot_author_name: "Tomás Emmanuel Higareda Pliego",
      foot_license: "Licence",
      foot_license_name: "GPL v3 + HEUL v1.0",
      foot_place: "Instituto Tecnológico de Zacatepec · Electromobility Seminar",
      foot_rights:
        "Static site with no backend. The local session is a teaching access gate, not real security.",

      login_doc_title: "Sign in · Didaktikos Electromobility",
      login_badge: "Access to the demo hub",
      login_title: "Enter the simulators",
      login_desc: "Use the seminar's demo account. The session is stored in this browser.",
      login_user: "User",
      login_user_ph: "didaktiko",
      login_pass: "Password",
      login_pass_ph: "demo",
      login_submit: "Sign in",
      login_error_empty: "Enter a user and a password.",
      login_error_credentials: "Wrong credentials. Check the user and the password.",
      login_error_storage: "The session could not be saved in this browser.",
      login_hint_title: "Demo credentials",
      login_hint_body: "User didaktiko · password demo",
      login_security_title: "Security notice",
      login_security_body:
        "This site is 100% static and validates credentials in the browser. The session lives in localStorage: it is not real security and does not protect resources from anyone with access to the machine.",
      login_or: "or",
      login_google: "Continue with Google",
      login_google_unavailable:
        "Google is unavailable offline or from file://. Use the demo account.",
      login_back: "Back to the site",
      login_next_notice: "After signing in you will go to the requested route.",

      hub_doc_title: "Demo hub · Didaktikos Electromobility",
      hub_badge: "Active session",
      hub_title: "Demo hub",
      hub_desc:
        "Eight simulators and two documents. Everything works offline; the simulation engine is the same as always.",
      hub_welcome: "Hello,",
      hub_session_note: "The session is stored in this browser. Signing out revokes it immediately.",
      hub_group_bev: "BEV traction",
      hub_group_bev_desc: "Wiring, operating principles and range.",
      hub_group_hev: "Hybrids",
      hub_group_hev_desc: "Series, parallel and combined with a planetary power split.",
      hub_group_bat: "Batteries and racing",
      hub_group_bat_desc: "Pack design, BMS and the E-Prix race.",
      hub_group_docs: "Documentation",
      hub_group_docs_desc: "Technical notes and the course wiki.",
      hub_open: "Open demo",
      hub_open_doc: "Open document",
      hub_locked_note: "Every demo requires an active session.",

      demo_bev_wiring: "BEV physical wiring",
      demo_bev_wiring_desc:
        "Connect battery, PDU, MCU, motor, OBC and DC-DC terminal by terminal and validate the circuit.",
      demo_bev_principles: "Operating principles",
      demo_bev_principles_desc:
        "Energy-flow diagram, VCU/BMS signals and mechanical links to the wheels.",
      demo_autonomy: "Range",
      demo_autonomy_desc:
        "Compute range from the four resistances, cascaded efficiencies and the usable battery window.",
      demo_hev_series: "Series hybrid",
      demo_hev_series_desc: "The combustion engine only generates; the electric motor drives the wheels.",
      demo_hev_parallel: "Parallel hybrid",
      demo_hev_parallel_desc:
        "Combustion and electric power can both deliver torque to the wheels through the transmission.",
      demo_hev_combined: "Combined hybrid",
      demo_hev_combined_desc:
        "Series-parallel with a planetary power split: mechanical drive and generation at once.",
      demo_battery_lab: "Battery Design Lab",
      demo_battery_lab_desc:
        "Size Ns/Np, run the electro-thermal model, inject faults and read the BMS telemetry.",
      demo_eprix: "E-Prix Didaktikos",
      demo_eprix_full: "E-Prix · full screen",
      demo_eprix_desc:
        "Four platforms, four chemistries and four laps: whoever manages energy wins.",
      demo_notes: "Learning notes",
      demo_notes_desc: "The canonical technical reference of the simulation engine and its topology.",
      demo_wiki: "Course wiki",
      demo_wiki_desc: "The ten seminar topics with their cited figures.",

      wiki_doc_title: "Electromobility wiki · Didaktikos",
      wiki_badge: "Knowledge wiki",
      wiki_title: "Electromobility, with sources",
      wiki_desc:
        "Ten seminar topics, a glossary and key figures. Canonical content is in Spanish; navigation is translated into the three languages.",
      wiki_index: "Index",
      wiki_start: "Start from the beginning",
      wiki_read: "Read article",
      wiki_article: "Article",
      wiki_demo: "Related demo",
      wiki_demo_hint: "Open it and check what you learned.",
      wiki_demo_cta: "Open the demo",
      wiki_lang_notice:
        "Article content is in canonical Spanish to preserve the corpus terminology. Navigation and controls are translated into ES / EN / 中文.",
      wiki_toc: "In this article",
      wiki_prev: "Previous",
      wiki_next: "Next",
      wiki_all: "All topics",
      wiki_a11_title: "Essential glossary",
      wiki_a11_desc: "From NEV to HVIL, the terms used throughout the course.",
      wiki_a12_title: "Key figures",
      wiki_a12_desc: "The quick-reference table from Annex A, with its source.",
      wiki_cite_legend:
        "Every figure carries its citation: [F#·s##] slide, [F#·n##] speaker notes, [F#·p##] page.",
      wiki_not_found: "That article does not exist. Go back to the index.",
      wiki_back_index: "Back to the index"
    },

    zh: {
      site_brand_sub: "电动出行",
      nav_home: "首页",
      nav_course: "课程",
      nav_platform: "平台",
      nav_wiki: "知识库",
      nav_demos: "演示",
      nav_login: "登录",
      nav_logout: "退出登录",
      nav_hub: "演示中心",
      nav_back_site: "主站",
      lang_label: "语言",
      theme_label: "主题",
      theme_novato: "新手（Sky）",
      theme_principiante: "初级（Golden）",
      theme_intermedio: "中级（Coral）",
      theme_avanzado: "高级（Aquamarine）",
      theme_experto: "专家（Purple）",
      cmd_copy: "复制",
      mode_dark: "🌙 深色",
      mode_light: "☀️ 浅色",
      cite_confidence: "引用置信度：A = 原文明确 · B = 直接推断 · C = 解释或计算。",

      land_doc_title: "Didaktikos 电动出行 · 研讨会、知识库与仿真器",
      land_hero_badge: "电动出行研讨会 · 普埃布拉 2026",
      land_hero_title: "在仿真中学会电动出行",
      land_hero_lead:
        "研讨会主页、课程知识库与 Didaktikos 平台：八个交互演示，涵盖纯电动与混合动力接线、电池设计、续航、BMS 与 E-Prix。理论有出处，实践可动手。",
      land_hero_cta: "进入仿真器",
      land_hero_cta_sub: "浏览课程知识库",
      land_hero_note: "演示账号：用户名 didaktiko · 密码 demo",
      land_hud_modules: "模块",
      land_hud_demos: "演示",
      land_hud_langs: "语言",
      land_hud_wiki: "文章",
      land_hud_combos: "E-Prix 组合",

      land_learn_badge: "学习路径",
      land_learn_title: "你将学到什么",
      land_learn_desc:
        "十个模块，从概念到车间：什么是新能源汽车、能量如何流动、电池如何选型、高压如何安全操作、市场如何解读。每个模块都链接对应文章与演示。",
      land_module_word: "模块",
      land_learn_cta: "阅读文章",
      land_m01_title: "新能源汽车概念与背景",
      land_m01_desc: "什么是新能源汽车、五条技术路线，以及为什么墨西哥从混合动力切入电动化。",
      land_m02_title: "电工电子基础",
      land_m02_desc: "IGBT、二极管、交直流与直流变换、保护器件与仪表：高压车间的共同语言。",
      land_m03_title: "新能源车型",
      land_m03_desc: "细分市场、入门价格与化学体系：如何读懂车型目录，以及市场为何不能只用技术解释。",
      land_m04_title: "整车架构",
      land_m04_desc: "能量链、纯电动车六大系统，以及部件之间的三类连接。",
      land_m05_title: "动力电池",
      land_m05_desc: "容量与能量的区别、C 倍率、电芯—模组—电池包结构，以及从电芯到系统的安全。",
      land_m06_title: "BMS 电池管理系统",
      land_m06_desc: "十项功能、单体电压采集、SOC 估算，以及 BMS 的三个时间尺度。",
      land_m07_title: "高压与安全作业",
      land_m07_desc: "400 V 与 800 V 平台、HVIL、绝缘、个人防护，以及安全断电七步。",
      land_m08_title: "电芯均衡",
      land_m08_desc: "串联数规则、被动与主动均衡，以及十分钟内完成的诊断。",
      land_m09_title: "低速电动车",
      land_m09_desc: "低速电动车：中国市场、知豆的教训，以及墨西哥尚未填补的法规空白。",
      land_m10_title: "市场、政策与人才培养",
      land_m10_desc: "中墨两国的政策工具、法规中的能源空白，以及四大课程缺口。",

      land_platform_badge: "Didaktikos 平台",
      land_platform_title: "承载课程的服务器",
      land_platform_desc:
        "百分之百静态前端应用（HTML5 + SVG/Canvas + CSS3 + JavaScript ES6+），没有后端，也没有重型框架。可通过 file://、http://localhost 以及生产环境（didaktikos.com.mx）运行。",
      land_pf_1_title: "静态架构",
      land_pf_1_desc:
        "一切都在浏览器中运行：没有数据库、没有 API、无需安装。接线用 SVG，E-Prix 用 Canvas，游戏化 HUD 用 CSS3。",
      land_pf_2_title: "本地运行",
      land_pf_2_desc:
        "两条等效路径：Windows 启动器或 Python 静态服务器。也可以直接从文件资源管理器打开。",
      land_pf_3_title: "FHS 部署树",
      land_pf_3_desc:
        "生产 Linux 上软件的存放位置：内容在 /var/www，配置在 /etc/nginx，日志在 /var/log。",
      land_pf_4_title: "站点地图",
      land_pf_4_desc: "用户逐屏看到的内容：门户、仿真中心、教学模块与文档。",
      land_pf_5_title: "生产服务器",
      land_pf_5_desc:
        "Nginx 或 Apache，配合虚拟主机、反向代理、证书与日志。纯静态内容，无应用进程。",
      land_pf_6_title: "版权与许可",
      land_pf_6_desc:
        "作者：Tomás Emmanuel Higareda Pliego · 萨卡特佩克理工学院。混合许可 GPL v3 + HEUL v1.0。",
      land_pf_run_title: "如何在本地运行",
      land_pf_run_desc:
        "无需安装与依赖。启动器会打开默认浏览器；静态服务器用于测试 Google 登录。",
      land_pf_stack: "HTML5 · SVG/Canvas · CSS3 · JavaScript ES6+ · 无后端",
      land_pf_fhs_title: "服务器 FHS 树",
      land_pf_fhs_desc: "依据知识文档第 23.1 节。",
      land_pf_map_title: "站点地图",
      land_pf_map_desc: "依据知识文档第 23.2 节。",
      land_pf_nginx_title: "生产服务器",
      land_pf_nginx_desc: "虚拟主机、反向代理、/var/www 与 /var/log。与本地测试的是同一份静态内容。",
      land_pf_credit_title: "版权与许可",
      land_pf_credit_desc:
        "研讨会原始静态站点。GPL v3 + HEUL v1.0：可学习、修改与再分发，但须保留署名。",
      land_pf_license_cta: "阅读许可",
      land_pf_docs_cta: "身份验证指南",

      land_wiki_badge: "课程知识库",
      land_wiki_title: "十二篇文章，每个数字都有出处",
      land_wiki_desc:
        "研讨会知识整理为可浏览的文章：十个主题、术语表和关键数据表。每个数据都带 [F#·s##] 引用，便于核查。",
      land_wiki_cta: "打开知识库",
      land_wiki_glossary: "核心术语表",
      land_wiki_glossary_desc: "从 NEV 到 HVIL，贯穿全课程的术语。",
      land_wiki_figures: "关键数据",
      land_wiki_figures_desc: "附录 A 的速查表，附出处。",
      land_wiki_index: "查看十二篇文章",

      land_cta_title: "准备给整车接线了吗？",
      land_cta_desc:
        "使用演示账号登录，逐一体验八个演示。会话保存在本浏览器，退出登录即撤销。",
      land_cta_btn: "进入演示中心",

      foot_author: "作者",
      foot_author_name: "Tomás Emmanuel Higareda Pliego",
      foot_license: "许可",
      foot_license_name: "GPL v3 + HEUL v1.0",
      foot_place: "萨卡特佩克理工学院 · 电动出行研讨会",
      foot_rights: "静态站点，无后端。本地会话是教学用途的入口，并非真正的安全机制。",

      login_doc_title: "登录 · Didaktikos 电动出行",
      login_badge: "进入演示中心",
      login_title: "进入仿真器",
      login_desc: "使用研讨会的演示账号。会话保存在本浏览器。",
      login_user: "用户名",
      login_user_ph: "didaktiko",
      login_pass: "密码",
      login_pass_ph: "demo",
      login_submit: "登录",
      login_error_empty: "请输入用户名和密码。",
      login_error_credentials: "凭据不正确，请检查用户名和密码。",
      login_error_storage: "无法在本浏览器保存会话。",
      login_hint_title: "演示凭据",
      login_hint_body: "用户名 didaktiko · 密码 demo",
      login_security_title: "安全提示",
      login_security_body:
        "本站百分之百静态，凭据在浏览器中校验。会话保存在 localStorage 中：这不是真正的安全机制，也无法阻止能访问本机的人。",
      login_or: "或",
      login_google: "使用 Google 继续",
      login_google_unavailable: "离线或通过 file:// 打开时无法使用 Google，请使用演示账号。",
      login_back: "返回站点",
      login_next_notice: "登录后你将被带到所请求的页面。",

      hub_doc_title: "演示中心 · Didaktikos 电动出行",
      hub_badge: "会话有效",
      hub_title: "演示中心",
      hub_desc: "八个仿真器和两份文档。全部可离线运行；仿真引擎保持原样。",
      hub_welcome: "你好，",
      hub_session_note: "会话保存在本浏览器中，退出登录立即撤销。",
      hub_group_bev: "纯电牵引",
      hub_group_bev_desc: "接线、工作原理与续航。",
      hub_group_hev: "混合动力",
      hub_group_hev_desc: "串联、并联与带行星排的混联。",
      hub_group_bat: "电池与竞赛",
      hub_group_bat_desc: "电池包设计、BMS 与 E-Prix 竞赛。",
      hub_group_docs: "文档",
      hub_group_docs_desc: "技术笔记与课程知识库。",
      hub_open: "打开演示",
      hub_open_doc: "打开文档",
      hub_locked_note: "所有演示都需要有效会话。",

      demo_bev_wiring: "纯电动车实体接线",
      demo_bev_wiring_desc: "逐端子连接电池、PDU、MCU、电机、OBC 与 DC-DC，并验证电路。",
      demo_bev_principles: "工作原理",
      demo_bev_principles_desc: "能量流向图、VCU/BMS 信号以及与车轮的机械连接。",
      demo_autonomy: "续航",
      demo_autonomy_desc: "用四种阻力、级联效率与电池可用窗口计算续航。",
      demo_hev_series: "串联混动",
      demo_hev_series_desc: "发动机只负责发电，驱动车轮的是电动机。",
      demo_hev_parallel: "并联混动",
      demo_hev_parallel_desc: "发动机与电动机都能通过变速器向车轮输出转矩。",
      demo_hev_combined: "混联混动",
      demo_hev_combined_desc: "带行星排的串并联结构：机械驱动与发电可同时进行。",
      demo_battery_lab: "电池设计实验室",
      demo_battery_lab_desc: "确定 Ns/Np、运行电热模型、注入故障并读取 BMS 遥测。",
      demo_eprix: "E-Prix 电动方程式",
      demo_eprix_full: "E-Prix · 全屏",
      demo_eprix_desc: "四种平台、四种化学体系、四圈比赛：会管理能量的人获胜。",
      demo_notes: "学习笔记",
      demo_notes_desc: "仿真引擎与其拓扑的规范技术参考。",
      demo_wiki: "课程知识库",
      demo_wiki_desc: "研讨会十个主题及其带引用的数据。",

      wiki_doc_title: "电动出行知识库 · Didaktikos",
      wiki_badge: "知识库",
      wiki_title: "有出处的电动出行",
      wiki_desc:
        "研讨会十个主题、术语表与关键数据。正文为西班牙语规范版本，导航已翻译为三种语言。",
      wiki_index: "索引",
      wiki_start: "从头开始",
      wiki_read: "阅读文章",
      wiki_article: "文章",
      wiki_demo: "相关演示",
      wiki_demo_hint: "打开演示，验证所学内容。",
      wiki_demo_cta: "打开演示",
      wiki_lang_notice:
        "文章正文保留西班牙语规范版本，以确保语料术语一致；导航与控件已翻译为 ES / EN / 中文。",
      wiki_toc: "本文目录",
      wiki_prev: "上一篇",
      wiki_next: "下一篇",
      wiki_all: "全部主题",
      wiki_a11_title: "核心术语表",
      wiki_a11_desc: "从 NEV 到 HVIL，贯穿全课程的术语。",
      wiki_a12_title: "关键数据",
      wiki_a12_desc: "附录 A 的速查表，附出处。",
      wiki_cite_legend: "每个数字都带引用：[F#·s##] 幻灯片，[F#·n##] 讲者备注，[F#·p##] 页面。",
      wiki_not_found: "该文章不存在，请返回索引。",
      wiki_back_index: "返回索引"
    }
  });
})();
