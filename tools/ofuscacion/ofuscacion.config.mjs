// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Configuración centralizada y segura (CSP `script-src 'self'` + `file://`)
 * para ofuscar únicamente la lógica JavaScript de cliente del portal Didaktikos.
 *
 * REGLAS EMPÍRICAS:
 * - controlFlowFlattening: false (bucles físicos/GA pasan de ~20 s a >300 s si se activa).
 * - selfDefending: false, debugProtection: false, domainLock: [] (pueden romper bundles/CSP).
 * - stringArrayEncoding: ['none'] (evita helpers agresivos y mantiene carga rápida).
 * - renameGlobals: false, renameProperties: false, transformObjectKeys: false
 *   (obligatorio para interoperabilidad entre scripts clásicos y APIs `window.*`).
 */

export const SPDX_BANNER =
  "/*! SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 | Didaktikos */\n";

export const OBFUSCATOR_OPTIONS = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: "hexadecimal",
  log: false,
  numbersToExpressions: false,
  renameGlobals: false,
  renameProperties: false,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: true,
  stringArrayCallsTransform: false,
  stringArrayEncoding: ["none"],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayThreshold: 0.75,
  target: "browser",
  transformObjectKeys: false,
  unicodeEscapeSequence: false
};

/**
 * Lista blanca explícita de archivos de LÓGICA de cliente que SÍ se ofuscan.
 * Expresados como rutas POSIX relativas a la raíz de Simulador/.
 * No incluir aquí datos puros, i18n, vendor de terceros, eval/data ni backend api/.
 */
export const OBFUSCATE_ALLOWLIST = [
  // Frente 1 · Simulador principal BEV/HEV y Battery Design Lab (web/js/)
  "web/js/app.js",
  "web/js/audio.js",
  "web/js/auth.js",
  "web/js/autonomy.js",
  "web/js/battery_physics.js",
  "web/js/battery_ui.js",
  "web/js/notes_renderer.js",
  "web/js/sim-tracker.js",
  "web/js/simulator.js",
  "web/js/theme.js",

  // Frente 2 · E-Prix (bundle IIFE pre-generado por web/eprix/tools/build-bundle.mjs)
  "web/eprix/eprix-boot.js",
  "web/eprix/eprix.bundle.js",

  // Frente 3 · Portal, sesión, dashboard y tours (site/)
  "site/js/api.js",
  "site/js/feedback-panel.js",
  "site/js/feedback-widget.js",
  "site/js/hub-dashboard.js",
  "site/js/login.js",
  "site/js/session.js",
  "site/js/session-gate.js",
  "site/js/site.js",
  "site/js/tour-defs.js",
  "site/js/tour-engine.js",
  "site/js/unirse.js",
  "site/js/visitas.js",
  "site/diag/diag.js",

  // Frente 4 · Evaluación (SOLO motor cliente; eval/data/* jamás se ofusca ni se sirve)
  "eval/eval.js",
  "eval/piloto.js",

  // Frente 5 · Módulo Profesor y Red CAN clásica
  "profesor/profesor.js",
  "profesor/registro.js",
  "SimuCANConnect/js/can_bus.js",
  "SimuCANConnect/js/driver_sim.js",
  "SimuCANConnect/js/nodes.js",
  "SimuCANConnect/js/simucan_ui.js",

  // Frente 6 · Wiki (solo lógica de lector/motor; wiki-data.js queda en texto plano)
  "wiki/wiki.js",
  "wiki/animaciones/wiki-anim.js",

  // Frente 7 · Robótica Móvil — Simulador CNN Andares del Hexápodo (IIFE bundle)
  "hexapodo/dist/assets/hexapodo.bundle.js",

  // Frente 8 · IoT y Sistemas Programables (Laboratorio IoT + motor físico + 20 casos CP-01..CP-20)
  "IoT/iot-physics.js",
  "IoT/iot-lab.js",
  "IoT/cases/sim-registry.js",
  "IoT/sims/cp01-grow-advisor.js",
  "IoT/sims/cp02-incubeggs.js",
  "IoT/sims/cp03-mi-fav.js",
  "IoT/sims/cp04-tlallinnova.js",
  "IoT/sims/cp05-beat.js",
  "IoT/sims/cp06-nomsense.js",
  "IoT/sims/cp07-sensorvital.js",
  "IoT/sims/cp08-veldron.js",
  "IoT/sims/cp09-aqua-sense.js",
  "IoT/sims/cp10-ictiomind.js",
  "IoT/sims/cp11-sigri.js",
  "IoT/sims/cp12-access.js",
  "IoT/sims/cp13-bicipremium.js",
  "IoT/sims/cp14-cyclotime.js",
  "IoT/sims/cp15-bambu-tecnohouse.js",
  "IoT/sims/cp16-incubadora-iotec.js",
  "IoT/sims/cp17-contador-biblioteca.js",
  "IoT/sims/cp18-riego-invernadero.js",
  "IoT/sims/cp19-sagrado-agave.js",
  "IoT/sims/cp20-techguard.js"
];

/**
 * Archivos opcionales (prioridad baja, solo si el propietario solicita cubrir animaciones).
 */
export const OBFUSCATE_OPTIONAL_WIKI_ANIMS = [
  "wiki/animaciones/defs/anim-arbitraje-vcu-modos.js",
  "wiki/animaciones/defs/anim-arbol-diagnostico-amef.js",
  "wiki/animaciones/defs/anim-balanceo-pasivo-activo.js",
  "wiki/animaciones/defs/anim-bomba-calor-hvac.js",
  "wiki/animaciones/defs/anim-bus-can-arbitraje.js",
  "wiki/animaciones/defs/anim-carga-cccv-obc-dc.js",
  "wiki/animaciones/defs/anim-chasis-xbywire-frenado.js",
  "wiki/animaciones/defs/anim-circuitos-enfriamiento-pack.js",
  "wiki/animaciones/defs/anim-comparador-rutas-nev.js",
  "wiki/animaciones/defs/anim-estructura-celda-pack-blade.js",
  "wiki/animaciones/defs/anim-flujo-energia-bev.js",
  "wiki/animaciones/defs/anim-igbt-inversor-pwm.js",
  "wiki/animaciones/defs/anim-mercado-china-mexico.js",
  "wiki/animaciones/defs/anim-modos-phev-erev.js",
  "wiki/animaciones/defs/anim-motor-bldc-conmutacion.js",
  "wiki/animaciones/defs/anim-motor-pmsm-vs-asincrono.js",
  "wiki/animaciones/defs/anim-precarga-pdu-at.js",
  "wiki/animaciones/defs/anim-prueba-aislamiento-devanados.js",
  "wiki/animaciones/defs/anim-red-can-aito-m7.js",
  "wiki/animaciones/defs/anim-reductor-diferencial-eaxle.js",
  "wiki/animaciones/defs/anim-soc-fuga-termica-bms.js",
  "wiki/animaciones/defs/anim-umbral-lsev-lgmsv.js",
  "wiki/animaciones/defs/anim-iot-tres-tanques.js",
  "wiki/animaciones/defs/anim-iot-multi-sensor.js",
  "wiki/animaciones/defs/anim-iot-protocolos-bus.js"
];

/**
 * Archivos y carpetas EXCLUIDOS explícitamente (se copian intactos o los ignora el despliegue):
 * - Backend Node y datos protegidos en servidor (403 en Nginx).
 * - Datos puros / i18n / Markdown embebido (verify-site.mjs los inspecciona por regex/texto).
 * - Terceros (`chart.umd.js`) y utilería matemática local (`qrcode-svg.js`).
 */
export const EXCLUDE_FROM_OBFUSCATION = [
  "api/",
  "eval/data/",
  "eval/config.js",
  "web/js/vendor/chart.umd.js",
  "site/js/vendor/qrcode-svg.js",
  "web/js/i18n.js",
  "site/js/site-i18n.js",
  "site/js/tour-i18n.js",
  "web/js/data.js",
  "web/js/battery_data.js",
  "web/js/notes_data.js",
  "wiki/wiki-data.js",
  "wiki/wiki-data-en.js",
  "wiki/wiki-data-zh.js",
  "IoT/iot-data.js",
  "IoT/cases/cp-catalog.js",
  "web/eprix/data/circuits.generated.js",
  "SimuCANBus/dist/assets/simucanbus.bundle.js", // Se gestiona en su build Vite (ver PROMPT P4)
  "escaner/dist/assets/escaner.bundle.js"        // Se gestiona en su build Vite (ver PROMPT P4)
];
