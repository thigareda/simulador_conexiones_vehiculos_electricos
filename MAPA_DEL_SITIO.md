# Mapa del Sitio y Estructura de Directorios — Didaktikos

> Edita este árbol directamente (mueve, renombra o comenta líneas) y dime cuándo aplicar los cambios.

```text
Simulador/
├── index.html                        # Portal multiárea público: 5 secciones «Aprender…» + rutas sticky + HUD verificable
├── electromovilidad.html             # Página pública del área Electromovilidad (10 módulos + Wiki + Demos)
├── robotica-movil.html               # Página pública del área Robótica Móvil (ruta de 12 módulos + Hexápodo CNN)
├── iot.html                          # Página pública del área IoT · Internet de las Cosas (diseño electrónico)
├── diseno-3d.html                    # Página pública del área Diseño 3D (CAD y prototipado)
├── emprendimiento.html               # Página pública del área Emprendimiento (innovación tecnológica)
├── login.html                        # Acceso / Registro (híbrido API + respaldo local en dev/offline)
├── hub.html                          # Hub de demos unificado (12 simuladores + 2 documentos)
├── iniciar_simulador.bat             # Lanzador local file:// hacia web/index.html
├── robots.txt                        # Directivas para buscadores
├── sitemap.xml                       # Mapa XML de las 7 rutas públicas indexables
│
├── hexapodo/                         # Simulador CNN — Andares del Hexápodo Tolerante a Fallas (DRL-1.0)
│   ├── LICENSE.md                    # Licencia Didaktikos de Uso Restringido v1.0 (DRL-1.0)
│   ├── package.json                  # Scripts build (IIFE CSP-safe) y test (14 pruebas node:test)
│   ├── media/                        # Ilustraciones optimizadas (isométrico, red CNN, captura)
│   ├── src/                          # Motor CNN Master.c (PIC18F2550), GA/GD, matriz T 6×12 e i18n es/en/zh
│   ├── tests/                        # 14 pruebas de regresión numérica determinista (semilla 42)
│   ├── tools/build-bundle.mjs        # Empaquetador IIFE CSP-safe y file://
│   └── dist/                         # Salida pública protegida por sesión (index.html + assets/)
│
├── site/                             # Recursos globales del portal (Landing, Áreas, Login, Hub)
│   ├── css/
│   │   ├── site.css                  # Estilos del portal, tarjetas .module-card y HUD
│   │   └── home.css                  # Estilos del portal: órbita hero, secciones «Aprender…», chips de rutas e IoT
│   └── js/
│       ├── api.js                    # Cliente API híbrido (/api/v1/* + respaldo offline)
│       ├── session.js                # Gestión de sesión (didaktikos.session)
│       ├── session-gate.js           # Puerta de acceso CSP-safe para hub.html
│       ├── login.js                  # Lógica de formulario login/registro
│       ├── hub-dashboard.js          # HUD en vivo y dashboard dinámico en hub.html
│       ├── site.js                   # Interacciones globales de navegación y tema
│       └── site-i18n.js              # Traducciones del portal (es / en / zh; 503 claves)
│
├── web/                              # Motor principal de simuladores EV & HEV
│   ├── index.html                    # Runner de vistas (?view=simulator, batteryLab, autonomy, notes, eprix)
│   ├── css/
│   │   ├── style.css                 # Estilos base de simuladores BEV/HEV
│   │   ├── autonomy.css              # Estilos del laboratorio de autonomía
│   │   ├── battery_lab.css           # Estilos del laboratorio de baterías
│   │   └── didaktikos-theme-bridge.css # Puente hacia design tokens --ddk-*
│   ├── js/
│   │   ├── app.js                    # Router principal y deep-links (?view=...&module=...)
│   │   ├── auth.js                   # Módulo Google Identity Services (solo frontend)
│   │   ├── data.js                   # Definición de módulos, nodos y cables BEV/HEV
│   │   ├── simulator.js              # Motor de cableado interactivo y validación
│   │   ├── autonomy.js               # Dinámica vehicular y ciclos (NEDC, WLTC, CLTC)
│   │   ├── battery_data.js           # Parámetros electroquímicos (LFP, NCM, LTO, Pb, NiMH)
│   │   ├── battery_physics.js        # Modelo electrotérmico y fuga térmica BMS
│   │   ├── battery_ui.js             # Interfaz y gráficas del Lab de Baterías
│   │   ├── notes_data.js             # Contenido técnico de Anotaciones
│   │   ├── notes_renderer.js         # Renderizador de Anotaciones
│   │   ├── sim-tracker.js            # Seguimiento de progreso en simuladores
│   │   ├── i18n.js                   # Traducciones de simuladores (es / en / zh)
│   │   ├── theme.js                  # Control de 5 temas (--ddk-*) y modo claro/oscuro
│   │   ├── audio.js                  # Efectos de sonido UI
│   │   └── vendor/                   # Chart.js offline (chart.umd.js)
│   ├── eprix/                        # Simulador de carreras E-Prix Didaktikos
│   │   ├── eprix.html                # Entrada en pantalla completa independiente
│   │   ├── eprix.bundle.js           # Bundle IIFE compatible con file://
│   │   ├── eprix.js                  # Módulo fuente ESM
│   │   ├── eprix-boot.js             # Arranque independiente
│   │   └── eprix.css                 # Estilos E-Prix
│   ├── img/                          # Imágenes de componentes y portadas BEV/HEV
│   └── vendor/didaktikos/            # Design tokens, componentes y SVGs oficiales
│
├── SimuCANConnect/                   # Simulador Red CAN EV + Cabina Conductor + Dataset
│   ├── Designer.png                  # Referencia visual del tablero gamificado
│   ├── index.html                    # Vista autónoma (compatible file://)
│   ├── css/
│   │   └── simucan.css               # Estilos de cabina, topología, Live Traffic y AUTOSAR
│   └── js/
│       ├── driver_sim.js             # Física W/S/A/D, marchas ↑/↓, controles y grabador CSV/BD (1-3 min)
│       ├── nodes.js                  # Clase CANNode, 23 ECUs (5 dominios + CGW) y payloads hex
│       ├── can_bus.js                # Bus virtual, aislamiento de dominios, CGW y Bus Load
│       └── simucan_ui.js             # Controlador UI, clúster, toggles, consola y tramas
│
├── SimuCANBus/                       # Analizador CANTest Web (React/Vite + Web Serial API)
│   ├── index.html                    # Entrada de desarrollo (Vite)
│   ├── src/                          # Código fuente TypeScript (App.tsx, core, modules, transports)
│   └── dist/
│       └── index.html                # Build estático de producción enlazado desde hub.html
│
├── eval/                             # Sistema de evaluación de conceptos
│   ├── index.html                    # Examen aleatorio con temporizador y retroalimentación
│   ├── eval.css                      # Estilos de evaluación
│   ├── eval.js                       # Motor de evaluación
│   ├── config.js                     # Configuración del examen
│   └── data/                         # Banco de preguntas (bank.js, dynamic.js, module-01..10.json)
│
├── wiki/                             # Wiki técnica del curso (10 temas + glosario + cifras)
│   ├── index.html                    # Lector de la wiki
│   ├── wiki.js                       # Controlador de navegación y búsqueda
│   ├── wiki-data.js                  # Índice compilado de artículos
│   └── articles/                     # Artículos fuente en Markdown (01 a 41)
│
├── api/                              # Backend opcional (Node/MariaDB para despliegue HTTP)
│   ├── server.mjs                    # Servidor API /api/v1/*
│   └── lib/                          # Clientes MariaDB, seguridad y banco eval
│
├── BDD Design/                       # Diseño SQL, migraciones y trazabilidad MariaDB
├── tests/                            # Pruebas automatizadas (battery_validation.test.mjs)
├── tools/                            # Scripts de verificación y capturas (verify-site.mjs, etc.)
├── Prompts servidor/                 # Paquete autocontenido de migración/despliegue v3.1.0 (sitio/, ofuscacion/, prompt, manifiesto)
└── docs/                             # Documentación técnica y capturas de referencia
```
