/**
 * Simulador de Sistemas de Electromovilidad (VE y Híbridos)
 * Datos, componentes, terminales y respuestas oficiales
 */

const SIMULATOR_DATA = {
  // Módulo 1: Práctica de Conexiones en Vehículo Eléctrico Puro (BEV)
  bevWiring: {
    "id": "bevWiring",
    "code": "Page3",
    "layoutVariant": "bev_panoramic_v2",
    "title": "Simulador de Cableado y Conexiones Prácticas (BEV)",
    "subtitle": "Conexión física de componentes de alta tensión, baja tensión y arnés de control",
    "canvasWidth": 1920,
    "canvasHeight": 1080,
    "description": "Conecta los componentes del tren motriz eléctrico (batería de tracción, contactor DC, convertidor DC-DC, fusibles, controlador/inversor y motor trifásico). Selecciona el tipo de cable adecuado para cada circuito.",
    "background": {
      "canvasColor": "#0B111E",
      "gridColor": "#162238",
      "gridSize": 32,
      "gridSvg": "img/bev_v2/bg_grid.svg"
    },
    "backdrop": {
      "image": "img/bev_v2/car_xray_glow.webp",
      "fallbackImage": "img/bev_v2/car_xray_glow.png",
      "x": 630,
      "y": 400,
      "width": 630,
      "height": 395,
      "opacity": 0.9
    },
    "zones": [
      {
        "id": "hv_distribution",
        "x": 36,
        "y": 28,
        "width": 1848,
        "height": 334,
        "rx": 18,
        "stroke": "#FF7A00",
        "fill": "rgba(255, 122, 0, 0.06)",
        "tabLeft": {
          "es": "ALTA TENSIÓN - VEHÍCULO ELÉCTRICO",
          "en": "HIGH VOLTAGE - ELECTRIC VEHICLE",
          "zh": "高压系统 - 纯电动汽车"
        },
        "tabCenter": {
          "es": "ALTA TENSIÓN (HV) & DISTRIBUCIÓN",
          "en": "HIGH VOLTAGE (HV) & DISTRIBUTION",
          "zh": "高压电 (HV) 与配电"
        }
      },
      {
        "id": "hv_dcdc_branch",
        "x": 36,
        "y": 392,
        "width": 548,
        "height": 268,
        "rx": 16,
        "stroke": "rgba(255, 122, 0, 0.45)",
        "fill": "rgba(255, 122, 0, 0.03)",
        "tabLeft": null,
        "tabCenter": null
      },
      {
        "id": "propulsion",
        "x": 1284,
        "y": 406,
        "width": 600,
        "height": 298,
        "rx": 18,
        "stroke": "#06B6D4",
        "fill": "rgba(6, 182, 212, 0.07)",
        "tabCenter": {
          "es": "PROPULSIÓN ELÉCTRICA",
          "en": "ELECTRIC PROPULSION",
          "zh": "电驱动推进系统"
        }
      },
      {
        "id": "aux_12v",
        "x": 36,
        "y": 738,
        "width": 580,
        "height": 296,
        "rx": 18,
        "stroke": "#00A3FF",
        "fill": "rgba(0, 163, 255, 0.07)",
        "tabCenter": {
          "es": "SISTEMA AUXILIAR DE 12V",
          "en": "12V AUXILIARY SYSTEM",
          "zh": "12V 低压辅助系统"
        }
      },
      {
        "id": "control_signal",
        "x": 1052,
        "y": 738,
        "width": 832,
        "height": 296,
        "rx": 18,
        "stroke": "#10B981",
        "fill": "rgba(16, 185, 129, 0.07)",
        "tabCenter": {
          "es": "SISTEMA DE CONTROL Y SEÑAL",
          "en": "CONTROL & SIGNAL SYSTEM",
          "zh": "控制与信号系统"
        }
      }
    ],
    "flowArrows": [
      {
        "x1": 292,
        "y1": 195,
        "x2": 312,
        "y2": 195,
        "color": "#FF7A00"
      },
      {
        "x1": 544,
        "y1": 195,
        "x2": 564,
        "y2": 195,
        "color": "#FF7A00"
      },
      {
        "x1": 824,
        "y1": 195,
        "x2": 844,
        "y2": 195,
        "color": "#FF7A00"
      },
      {
        "x1": 1076,
        "y1": 195,
        "x2": 1096,
        "y2": 195,
        "color": "#FF7A00"
      },
      {
        "x1": 1354,
        "y1": 195,
        "x2": 1374,
        "y2": 195,
        "color": "#FF7A00"
      },
      {
        "x1": 1626,
        "y1": 195,
        "x2": 1646,
        "y2": 195,
        "color": "#FF7A00"
      },
      {
        "x1": 176,
        "y1": 362,
        "x2": 176,
        "y2": 402,
        "color": "#FF7A00"
      },
      {
        "x1": 310,
        "y1": 526,
        "x2": 334,
        "y2": 526,
        "color": "#FF7A00"
      },
      {
        "x1": 1598,
        "y1": 565,
        "x2": 1620,
        "y2": 565,
        "color": "#06B6D4"
      },
      {
        "x1": 314,
        "y1": 896,
        "x2": 338,
        "y2": 896,
        "color": "#00A3FF"
      },
      {
        "x1": 1318,
        "y1": 896,
        "x2": 1340,
        "y2": 896,
        "color": "#10B981"
      },
      {
        "x1": 1586,
        "y1": 896,
        "x2": 1608,
        "y2": 896,
        "color": "#10B981"
      }
    ],
    "guidedStages": [
      {
        "stage": 1,
        "title": {
          "es": "Etapa 1/4 · Línea Troncal Positiva HV y Protecciones",
          "en": "Stage 1/4 · Positive HV Trunk Line & Safety Devices",
          "zh": "阶段 1/4 · 高压正极主干线与安全保护"
        },
        "rationale": {
          "es": "La alta tensión positiva pasa siempre en serie por el paro de emergencia (MSD), el contactor DC y los fusibles antes de energizar el inversor [F30·s26, F38·s15].",
          "en": "Positive HV always runs in series through the emergency switch (MSD), DC contactor, and fuses before energizing the inverter [F30·s26, F38·s15].",
          "zh": "高压正极必须依次经过紧急断电开关(MSD)、直流接触器和高压熔断器后才能给逆变器供电 [F30·s26, F38·s15]。"
        }
      },
      {
        "stage": 2,
        "title": {
          "es": "Etapa 2/4 · Derivación HV al DC-DC y Retorno Negativo HV",
          "en": "Stage 2/4 · HV Branch to DC-DC & Negative HV Return",
          "zh": "阶段 2/4 · DC-DC高压支路与高压负极回路"
        },
        "rationale": {
          "es": "El convertidor DC-DC toma alta tensión protegida por Fusible 1, mientras la regleta negativa cierra el retorno común de potencia [F78·s06].",
          "en": "The DC-DC converter draws HV protected by Fuse 1, while the negative busbar closes the common power return [F78·s06].",
          "zh": "DC-DC转换器通过熔断器1取高压电，负极汇流排闭合公共功率回路 [F78·s06]。"
        }
      },
      {
        "stage": 3,
        "title": {
          "es": "Etapa 3/4 · Red Auxiliar de 12V y Excitación del Contactor",
          "en": "Stage 3/4 · 12V Auxiliary Bus & Contactor Coil Excitation",
          "zh": "阶段 3/4 · 12V辅助电网与接触器线圈激励"
        },
        "rationale": {
          "es": "Sin red de 12V y llave de encendido nadie energiza la bobina del contactor DC: la alta tensión permanece aislada por seguridad [F30·s48].",
          "en": "Without the 12V bus and ignition key, the DC contactor coil stays de-energized and high voltage remains isolated [F30·s48].",
          "zh": "没有12V低压电和点火开关信号，高压直流接触器线圈无法吸合，高压电保持安全隔离 [F30·s48]。"
        }
      },
      {
        "stage": 4,
        "title": {
          "es": "Etapa 4/4 · Propulsión Trifásica (U, V, W) y Arnés de Control",
          "en": "Stage 4/4 · Three-Phase Propulsion (U, V, W) & Control Harness",
          "zh": "阶段 4/4 · 三相驱动 (U, V, W) 与控制信号线束"
        },
        "rationale": {
          "es": "El inversor entrega CA trifásica (U, V, W) al motor según la demanda de par recibida del pedal, selector PRND y tablero [F49·s15].",
          "en": "The inverter feeds three-phase AC (U, V, W) to the motor according to torque commands from the pedal, PRND selector, and cluster [F49·s15].",
          "zh": "逆变器根据加速踏板、档位开关和仪表的指令向电机输出U/V/W三相交流电 [F49·s15]。"
        }
      }
    ],
    "cableTypes": [
      {
        "id": "hv_pos",
        "name": "Alta Tensión (+)",
        "color": "#FF7A00",
        "type": "Line",
        "lineWidth": 4.5,
        "desc": "Potencia HV positiva y fases de tracción (naranja)",
        "nameI18n": {
          "es": "Alta Tensión (+)",
          "en": "High Voltage (+)",
          "zh": "高压正极 (+)"
        },
        "descI18n": {
          "es": "Potencia HV positiva y fases de tracción (naranja)",
          "en": "Positive HV power & traction phases (orange)",
          "zh": "高压正极与三相动力线（橙色）"
        }
      },
      {
        "id": "hv_neg",
        "name": "Alta Tensión (-)",
        "color": "#38BDF8",
        "type": "Line",
        "lineWidth": 4.5,
        "desc": "Retorno de potencia HV negativo (azul cian HV)",
        "nameI18n": {
          "es": "Alta Tensión (-)",
          "en": "High Voltage (-)",
          "zh": "高压负极 (-)"
        },
        "descI18n": {
          "es": "Retorno de potencia HV negativo (azul cian HV)",
          "en": "Negative HV power return (HV cyan-blue)",
          "zh": "高压负极回路（青蓝色）"
        }
      },
      {
        "id": "lv_pos",
        "name": "Baja Tensión (+12V)",
        "color": "#00A3FF",
        "type": "Line",
        "lineWidth": 3.5,
        "desc": "Alimentación auxiliar positiva +12V (azul eléctrico)",
        "nameI18n": {
          "es": "Baja Tensión (+12V)",
          "en": "Low Voltage (+12V)",
          "zh": "低压电源 (+12V)"
        },
        "descI18n": {
          "es": "Alimentación auxiliar positiva +12V (azul eléctrico)",
          "en": "Auxiliary +12V positive supply (electric blue)",
          "zh": "12V辅助正极供电（亮蓝色）"
        }
      },
      {
        "id": "lv_neg",
        "name": "Masa / Retorno (-12V)",
        "color": "#94A3B8",
        "type": "Line",
        "lineWidth": 3.5,
        "desc": "Retorno negativo / chasis GND de 12V (gris plata)",
        "nameI18n": {
          "es": "Masa / Retorno (-12V)",
          "en": "Ground / Return (-12V)",
          "zh": "低压搭铁 (-12V)"
        },
        "descI18n": {
          "es": "Retorno negativo / chasis GND de 12V (gris plata)",
          "en": "12V negative return / chassis GND (silver grey)",
          "zh": "12V负极搭铁回路（银灰色）"
        }
      },
      {
        "id": "mcu_harness",
        "name": "Señales de Control",
        "color": "#10B981",
        "type": "Line",
        "lineWidth": 3.5,
        "desc": "Arnés de señales de pedal, selector y tablero (verde)",
        "nameI18n": {
          "es": "Señales de Control",
          "en": "Control Signals",
          "zh": "控制信号线束"
        },
        "descI18n": {
          "es": "Arnés de señales de pedal, selector y tablero (verde)",
          "en": "Pedal, gear selector & cluster signal harness (green)",
          "zh": "踏板、档位与仪表控制信号（绿色）"
        }
      }
    ],
    "devices": [
      {
        "id": "DLDY",
        "zone": "hv_distribution",
        "name": "Batería de Tracción (HV)",
        "desc": "Almacenamiento de alto voltaje (paquete de baterías de iones de litio) para la propulsión.",
        "image": "img/bev_v2/DLDY.png",
        "fallbackImage": "img/traction_battery.png",
        "x": 60,
        "y": 68,
        "width": 230,
        "height": 272,
        "color": "#e53e3e",
        "terminals": [
          {
            "id": "DLDY_2",
            "name": "Polo Positivo (+)",
            "label": "Positivo (+)",
            "relX": 62,
            "relY": 232,
            "pinColor": "#EF4444"
          },
          {
            "id": "DLDY_1",
            "name": "Polo Negativo (-)",
            "label": "Negativo (-)",
            "relX": 168,
            "relY": 232,
            "pinColor": "#3B82F6"
          }
        ]
      },
      {
        "id": "JJKG",
        "zone": "hv_distribution",
        "name": "Interruptor de Emergencia",
        "desc": "Desconecta manualmente la línea de alta tensión ante incidentes o servicio técnico (MSD).",
        "image": "img/bev_v2/JJKG.png",
        "fallbackImage": "img/emergency_switch.png",
        "x": 314,
        "y": 68,
        "width": 228,
        "height": 272,
        "color": "#c53030",
        "terminals": [
          {
            "id": "JJKG_1",
            "name": "Entrada desde Batería (+)",
            "label": "Entrada",
            "relX": 60,
            "relY": 232,
            "pinColor": "#FF7A00"
          },
          {
            "id": "JJKG_2",
            "name": "Salida a Contactor",
            "label": "Salida",
            "relX": 168,
            "relY": 232,
            "pinColor": "#FF7A00"
          }
        ]
      },
      {
        "id": "ZLJCQ",
        "zone": "hv_distribution",
        "name": "Contactor de Corriente Directa (DC)",
        "desc": "Relé de potencia electromagnético de alta tensión que conmuta el suministro de la batería principal.",
        "image": "img/bev_v2/ZLJCQ.png",
        "fallbackImage": "img/dc_contactor.png",
        "x": 566,
        "y": 68,
        "width": 256,
        "height": 272,
        "color": "#2b6cb0",
        "terminals": [
          {
            "id": "ZLJCQ_1",
            "name": "Contacto de Potencia Entrada (+)",
            "label": "Potencia In",
            "relX": 36,
            "relY": 124,
            "pinColor": "#FF7A00"
          },
          {
            "id": "ZLJCQ_4",
            "name": "Contacto de Potencia Salida (+)",
            "label": "Potencia Out",
            "relX": 220,
            "relY": 124,
            "pinColor": "#FF7A00"
          },
          {
            "id": "ZLJCQ_2",
            "name": "Bobina Control (+12V)",
            "label": "Bobina (+)",
            "relX": 68,
            "relY": 232,
            "pinColor": "#00A3FF"
          },
          {
            "id": "ZLJCQ_3",
            "name": "Bobina Control (-12V)",
            "label": "Bobina (-)",
            "relX": 188,
            "relY": 232,
            "pinColor": "#94A3B8"
          }
        ]
      },
      {
        "id": "RDQ3",
        "zone": "hv_distribution",
        "name": "Fusible 3 (Línea Principal HV)",
        "desc": "Fusible maestro de protección del circuito principal de tracción.",
        "image": "img/bev_v2/RDQ3.png",
        "fallbackImage": "img/fuse.png",
        "x": 846,
        "y": 68,
        "width": 228,
        "height": 272,
        "color": "#4a5568",
        "terminals": [
          {
            "id": "RDQ3_1",
            "name": "Entrada Fusible 3",
            "label": "Entrada",
            "relX": 62,
            "relY": 232,
            "pinColor": "#FF7A00"
          },
          {
            "id": "RDQ3_2",
            "name": "Salida Fusible 3",
            "label": "Salida",
            "relX": 166,
            "relY": 232,
            "pinColor": "#FF7A00"
          }
        ]
      },
      {
        "id": "DXLJQ1",
        "zone": "hv_distribution",
        "name": "Regleta Distribuidora Positiva",
        "desc": "Distribuye la línea positiva de alta tensión hacia el controlador y el convertidor DC-DC.",
        "image": "img/bev_v2/DXLJQ1.png",
        "fallbackImage": "img/wire_connector.png",
        "x": 1098,
        "y": 68,
        "width": 254,
        "height": 272,
        "color": "#2d3748",
        "terminals": [
          {
            "id": "DXLJQ1_2",
            "name": "Entrada Principal (+)",
            "label": "Entrada (+)",
            "relX": 42,
            "relY": 232,
            "pinColor": "#EF4444"
          },
          {
            "id": "DXLJQ1_1",
            "name": "Salida a DC-DC",
            "label": "DC-DC (+)",
            "relX": 127,
            "relY": 232,
            "pinColor": "#FF7A00"
          },
          {
            "id": "DXLJQ1_3",
            "name": "Salida a Controlador",
            "label": "Control (+)",
            "relX": 212,
            "relY": 232,
            "pinColor": "#FF7A00"
          }
        ]
      },
      {
        "id": "DXLJQ2",
        "zone": "hv_distribution",
        "name": "Regleta Distribuidora Negativa",
        "desc": "Punto de unión común para el retorno de potencia negativo de alta tensión.",
        "image": "img/bev_v2/DXLJQ2.png",
        "fallbackImage": "img/wire_connector.png",
        "x": 1376,
        "y": 68,
        "width": 248,
        "height": 272,
        "color": "#2d3748",
        "terminals": [
          {
            "id": "DXLJQ2_2",
            "name": "Retorno Batería Tracción (-)",
            "label": "Bat. (-)",
            "relX": 42,
            "relY": 232,
            "pinColor": "#3B82F6"
          },
          {
            "id": "DXLJQ2_1",
            "name": "Retorno DC-DC (-)",
            "label": "DC-DC (-)",
            "relX": 124,
            "relY": 232,
            "pinColor": "#3B82F6"
          },
          {
            "id": "DXLJQ2_3",
            "name": "Retorno Controlador (-)",
            "label": "Control (-)",
            "relX": 206,
            "relY": 232,
            "pinColor": "#3B82F6"
          }
        ]
      },
      {
        "id": "RDQ2",
        "zone": "hv_distribution",
        "name": "Fusible 2 (Controlador)",
        "desc": "Protección de alta corriente para la entrada de potencia del inversor/controlador.",
        "image": "img/bev_v2/RDQ2.png",
        "fallbackImage": "img/fuse.png",
        "x": 1648,
        "y": 68,
        "width": 214,
        "height": 272,
        "color": "#4a5568",
        "terminals": [
          {
            "id": "RDQ2_1",
            "name": "Entrada Fusible 2",
            "label": "Entrada",
            "relX": 56,
            "relY": 232,
            "pinColor": "#FF7A00"
          },
          {
            "id": "RDQ2_2",
            "name": "Salida Fusible 2",
            "label": "Salida",
            "relX": 158,
            "relY": 232,
            "pinColor": "#FF7A00"
          }
        ]
      },
      {
        "id": "DCDCZHQ",
        "zone": "hv_dcdc_branch",
        "name": "Convertidor DC-DC",
        "desc": "Reduce el alto voltaje de tracción a 12V DC para alimentar accesorios y cargar la batería auxiliar.",
        "image": "img/bev_v2/DCDCZHQ.png",
        "fallbackImage": "img/dcdc_converter.png",
        "x": 54,
        "y": 406,
        "width": 254,
        "height": 240,
        "color": "#2a6f97",
        "terminals": [
          {
            "id": "DCDCZHQ_1",
            "name": "Entrada HV (+)",
            "label": "HV (+)",
            "relX": 40,
            "relY": 204,
            "pinColor": "#EF4444"
          },
          {
            "id": "DCDCZHQ_4",
            "name": "Entrada HV (-)",
            "label": "HV (-)",
            "relX": 98,
            "relY": 204,
            "pinColor": "#3B82F6"
          },
          {
            "id": "DCDCZHQ_2",
            "name": "Salida 12V (+)",
            "label": "LV (+)",
            "relX": 158,
            "relY": 204,
            "pinColor": "#00A3FF"
          },
          {
            "id": "DCDCZHQ_3",
            "name": "Salida 12V (-)",
            "label": "LV (-)",
            "relX": 214,
            "relY": 204,
            "pinColor": "#94A3B8"
          }
        ]
      },
      {
        "id": "RDQ1",
        "zone": "hv_dcdc_branch",
        "name": "Fusible 1 (DC-DC)",
        "desc": "Protección contra sobrecorriente de entrada al convertidor DC-DC.",
        "image": "img/bev_v2/RDQ1.png",
        "fallbackImage": "img/fuse.png",
        "x": 336,
        "y": 406,
        "width": 230,
        "height": 240,
        "color": "#4a5568",
        "terminals": [
          {
            "id": "RDQ1_2",
            "name": "Entrada Fusible 1",
            "label": "Entrada",
            "relX": 62,
            "relY": 204,
            "pinColor": "#FF7A00"
          },
          {
            "id": "RDQ1_1",
            "name": "Salida Fusible 1",
            "label": "Salida",
            "relX": 168,
            "relY": 204,
            "pinColor": "#FF7A00"
          }
        ]
      },
      {
        "id": "DDJKZQ",
        "zone": "propulsion",
        "name": "Controlador / Inversor (MCU)",
        "desc": "Convierte DC a AC trifásica y controla torque, velocidad y frenado regenerativo.",
        "image": "img/bev_v2/DDJKZQ.png",
        "fallbackImage": "img/motor_controller.png",
        "x": 1304,
        "y": 448,
        "width": 292,
        "height": 240,
        "color": "#2b6cb0",
        "terminals": [
          {
            "id": "DDJKZQ_4",
            "name": "Alimentación DC (+)",
            "label": "DC (+)",
            "relX": 30,
            "relY": 204,
            "pinColor": "#EF4444"
          },
          {
            "id": "DDJKZQ_2",
            "name": "Alimentación DC (-)",
            "label": "DC (-)",
            "relX": 78,
            "relY": 204,
            "pinColor": "#3B82F6"
          },
          {
            "id": "DDJKZQ_5",
            "name": "Fase de Potencia U",
            "label": "U",
            "relX": 126,
            "relY": 204,
            "pinColor": "#10B981"
          },
          {
            "id": "DDJKZQ_3",
            "name": "Fase de Potencia V",
            "label": "V",
            "relX": 172,
            "relY": 204,
            "pinColor": "#10B981"
          },
          {
            "id": "DDJKZQ_1",
            "name": "Fase de Potencia W",
            "label": "W",
            "relX": 218,
            "relY": 204,
            "pinColor": "#10B981"
          },
          {
            "id": "DDJKZQ_6",
            "name": "Puerto de Arnés de Señales",
            "label": "Arnés",
            "relX": 264,
            "relY": 204,
            "pinColor": "#10B981"
          }
        ]
      },
      {
        "id": "DDJ",
        "zone": "propulsion",
        "name": "Motor Eléctrico Trifásico",
        "desc": "Motor síncrono o de inducción trifásico que transforma energía eléctrica en tracción mecánica.",
        "image": "img/bev_v2/DDJ.png",
        "fallbackImage": "img/electric_motor.png",
        "x": 1622,
        "y": 448,
        "width": 242,
        "height": 240,
        "color": "#2c5282",
        "terminals": [
          {
            "id": "DDJ_1",
            "name": "Terminal Fase U",
            "label": "U",
            "relX": 56,
            "relY": 204,
            "pinColor": "#EF4444"
          },
          {
            "id": "DDJ_2",
            "name": "Terminal Fase V",
            "label": "V",
            "relX": 121,
            "relY": 204,
            "pinColor": "#3B82F6"
          },
          {
            "id": "DDJ_3",
            "name": "Terminal Fase W",
            "label": "W",
            "relX": 186,
            "relY": 204,
            "pinColor": "#06B6D4"
          }
        ]
      },
      {
        "id": "DY12V",
        "zone": "aux_12v",
        "name": "Batería Auxiliar de 12V",
        "desc": "Suministra energía a los sistemas de control, computadoras, relés y contactores.",
        "image": "img/bev_v2/DY12V.png",
        "fallbackImage": "img/battery_12v.png",
        "x": 56,
        "y": 780,
        "width": 256,
        "height": 236,
        "color": "#3182ce",
        "terminals": [
          {
            "id": "DY12V_2",
            "name": "Terminal Positivo (+)",
            "label": "Carga (+)",
            "relX": 38,
            "relY": 200,
            "pinColor": "#EF4444"
          },
          {
            "id": "DY12V_1",
            "name": "Alimentación de Control (+)",
            "label": "Aux (+)",
            "relX": 96,
            "relY": 200,
            "pinColor": "#00A3FF"
          },
          {
            "id": "DY12V_3",
            "name": "Terminal Negativo (-)",
            "label": "Carga (-)",
            "relX": 158,
            "relY": 200,
            "pinColor": "#94A3B8"
          },
          {
            "id": "DY12V_4",
            "name": "Retorno a Bobina Contactor (-)",
            "label": "GND (-)",
            "relX": 216,
            "relY": 200,
            "pinColor": "#94A3B8"
          }
        ]
      },
      {
        "id": "JDQKG",
        "zone": "aux_12v",
        "name": "Interruptor de Encendido (Llave)",
        "desc": "Permite activar el circuito de control de 12V al encender el vehículo.",
        "image": "img/bev_v2/JDQKG.png",
        "fallbackImage": "img/relay_switch.png",
        "x": 340,
        "y": 780,
        "width": 254,
        "height": 236,
        "color": "#4a5568",
        "terminals": [
          {
            "id": "JDQKG_1",
            "name": "Entrada de Control Relé",
            "label": "Entrada",
            "relX": 68,
            "relY": 200,
            "pinColor": "#00A3FF"
          },
          {
            "id": "JDQKG_2",
            "name": "Salida a Contactor",
            "label": "Salida",
            "relX": 186,
            "relY": 200,
            "pinColor": "#00A3FF"
          }
        ]
      },
      {
        "id": "JSTB",
        "zone": "control_signal",
        "name": "Pedal de Acelerador",
        "desc": "Sensor de posición de acelerador (APP) que envía la solicitud de par al controlador.",
        "image": "img/bev_v2/JSTB.png",
        "fallbackImage": "img/accelerator_pedal.png",
        "x": 1072,
        "y": 780,
        "width": 244,
        "height": 236,
        "color": "#718096",
        "terminals": [
          {
            "id": "JSTB",
            "name": "Salida Señal Acelerador",
            "label": "Señal",
            "relX": 122,
            "relY": 200,
            "pinColor": "#10B981"
          }
        ]
      },
      {
        "id": "DWKG",
        "zone": "control_signal",
        "name": "Selector de Marchas",
        "desc": "Palanca o mando selector de marcha (Park, Reverse, Neutral, Drive).",
        "image": "img/bev_v2/DWKG.png",
        "fallbackImage": "img/gear_switch.png",
        "x": 1342,
        "y": 780,
        "width": 242,
        "height": 236,
        "color": "#718096",
        "terminals": [
          {
            "id": "DWKG",
            "name": "Salida Señal Marcha",
            "label": "Señal",
            "relX": 121,
            "relY": 200,
            "pinColor": "#10B981"
          }
        ]
      },
      {
        "id": "YB",
        "zone": "control_signal",
        "name": "Tablero de Instrumentos",
        "desc": "Cluster digital que indica velocidad, nivel de carga (SOC), potencia y alertas.",
        "image": "img/bev_v2/YB.png",
        "fallbackImage": "img/dashboard.png",
        "x": 1610,
        "y": 780,
        "width": 254,
        "height": 236,
        "color": "#718096",
        "terminals": [
          {
            "id": "YB",
            "name": "Entrada Señal Tablero",
            "label": "Señal",
            "relX": 127,
            "relY": 200,
            "pinColor": "#10B981"
          }
        ]
      }
    ],
    "answers": [
      {
        "step": 1,
        "stage": 1,
        "from": "DLDY_2",
        "to": "JJKG_1",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Batería Tracción (+) a Entrada Emergencia"
      },
      {
        "step": 2,
        "stage": 1,
        "from": "JJKG_2",
        "to": "ZLJCQ_1",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Salida Emergencia a Entrada Contactor DC"
      },
      {
        "step": 3,
        "stage": 1,
        "from": "ZLJCQ_4",
        "to": "RDQ3_1",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Salida Contactor DC a Entrada Fusible 3"
      },
      {
        "step": 4,
        "stage": 1,
        "from": "RDQ3_2",
        "to": "DXLJQ1_2",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Salida Fusible Principal 3 a Distribuidor Positivo"
      },
      {
        "step": 5,
        "stage": 1,
        "from": "DXLJQ1_3",
        "to": "RDQ2_1",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Distribuidor Positivo a Fusible 2"
      },
      {
        "step": 6,
        "stage": 1,
        "from": "RDQ2_2",
        "to": "DDJKZQ_4",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Salida Fusible 2 a Entrada (+) Controlador"
      },
      {
        "step": 7,
        "stage": 2,
        "from": "DXLJQ1_1",
        "to": "RDQ1_2",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Distribuidor Positivo a Entrada Fusible 1"
      },
      {
        "step": 8,
        "stage": 2,
        "from": "RDQ1_1",
        "to": "DCDCZHQ_1",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Salida Fusible 1 a Entrada HV (+) DC-DC"
      },
      {
        "step": 9,
        "stage": 2,
        "from": "DLDY_1",
        "to": "DXLJQ2_2",
        "cableId": "hv_neg",
        "color": "#38BDF8",
        "type": "Line",
        "name": "Batería Tracción (-) a Distribuidor Negativo"
      },
      {
        "step": 10,
        "stage": 2,
        "from": "DXLJQ2_1",
        "to": "DCDCZHQ_4",
        "cableId": "hv_neg",
        "color": "#38BDF8",
        "type": "Line",
        "name": "Distribuidor Negativo a Entrada HV (-) DC-DC"
      },
      {
        "step": 11,
        "stage": 2,
        "from": "DXLJQ2_3",
        "to": "DDJKZQ_2",
        "cableId": "hv_neg",
        "color": "#38BDF8",
        "type": "Line",
        "name": "Distribuidor Negativo a Entrada (-) Controlador"
      },
      {
        "step": 12,
        "stage": 3,
        "from": "DCDCZHQ_2",
        "to": "DY12V_2",
        "cableId": "lv_pos",
        "color": "#00A3FF",
        "type": "Line",
        "name": "Salida Positiva DC-DC a Batería 12V (+)"
      },
      {
        "step": 13,
        "stage": 3,
        "from": "DCDCZHQ_3",
        "to": "DY12V_3",
        "cableId": "lv_neg",
        "color": "#94A3B8",
        "type": "Line",
        "name": "Salida Negativa DC-DC a Batería 12V (-)"
      },
      {
        "step": 14,
        "stage": 3,
        "from": "DY12V_1",
        "to": "JDQKG_1",
        "cableId": "lv_pos",
        "color": "#00A3FF",
        "type": "Line",
        "name": "Batería 12V Aux (+) a Entrada Llave de Encendido"
      },
      {
        "step": 15,
        "stage": 3,
        "from": "JDQKG_2",
        "to": "ZLJCQ_2",
        "cableId": "lv_pos",
        "color": "#00A3FF",
        "type": "Line",
        "name": "Salida Llave a Bobina Contactor (+)"
      },
      {
        "step": 16,
        "stage": 3,
        "from": "DY12V_4",
        "to": "ZLJCQ_3",
        "cableId": "lv_neg",
        "color": "#94A3B8",
        "type": "Line",
        "name": "Masa Batería 12V a Bobina Contactor (-)"
      },
      {
        "step": 17,
        "stage": 4,
        "from": "DDJKZQ_5",
        "to": "DDJ_1",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Fase U Controlador a Fase U Motor"
      },
      {
        "step": 18,
        "stage": 4,
        "from": "DDJKZQ_3",
        "to": "DDJ_2",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Fase V Controlador a Fase V Motor"
      },
      {
        "step": 19,
        "stage": 4,
        "from": "DDJKZQ_1",
        "to": "DDJ_3",
        "cableId": "hv_pos",
        "color": "#FF7A00",
        "type": "Line",
        "name": "Fase W Controlador a Fase W Motor"
      },
      {
        "step": 20,
        "stage": 4,
        "from": "JSTB",
        "to": "DDJKZQ_6",
        "cableId": "mcu_harness",
        "color": "#10B981",
        "type": "Line",
        "name": "Pedal Acelerador a Arnés del Controlador"
      },
      {
        "step": 21,
        "stage": 4,
        "from": "DWKG",
        "to": "DDJKZQ_6",
        "cableId": "mcu_harness",
        "color": "#10B981",
        "type": "Line",
        "name": "Selector de Marchas a Arnés del Controlador"
      },
      {
        "step": 22,
        "stage": 4,
        "from": "YB",
        "to": "DDJKZQ_6",
        "cableId": "mcu_harness",
        "color": "#10B981",
        "type": "Line",
        "name": "Tablero a Arnés del Controlador"
      }
    ]
  },

  // Módulo 2: Principio de Funcionamiento de Vehículo Eléctrico Puro (BEV)
  bevPrinciples: {
    id: "bevPrinciples",
    code: "Page4",
    title: "Sistema de Principio de Funcionamiento (BEV)",
    subtitle: "Diagrama de bloques funcionales, flujos de señales de control, potencia eléctrica y mecánica",
    canvasWidth: 1280,
    canvasHeight: 760,
    description: "Conecta las relaciones lógicas entre las unidades de control (VCU), convertidor de potencia, motor, transmisión, gestión de baterías (BMS) y auxiliares con sus respectivos tipos de flujo.",
    cableTypes: [
      { id: "sig_right", name: "Señal de Control (Derecha ->)", color: "#1d2a3a", type: "RSArrow", lineWidth: 3, desc: "Flujo de datos/comando hacia la derecha" },
      { id: "sig_left", name: "Señal de Control (<- Izquierda)", color: "#1d2a3a", type: "LSArrow", lineWidth: 3, desc: "Flujo de datos/comando hacia la izquierda" },
      { id: "sig_bi", name: "Señal de Control (Bidireccional <->)", color: "#1d2a3a", type: "LRSArrow", lineWidth: 3, desc: "Comunicación bus CAN bidireccional" },
      { id: "pwr_right", name: "Potencia Eléctrica (Derecha =>)", color: "#1d2a3a", type: "RDArrow", lineWidth: 4, desc: "Flujo de potencia eléctrica hacia la derecha" },
      { id: "pwr_left", name: "Potencia Eléctrica (<= Izquierda)", color: "#1d2a3a", type: "LDArrow", lineWidth: 4, desc: "Flujo de potencia eléctrica hacia la izquierda" },
      { id: "pwr_bi", name: "Potencia Eléctrica (Bidireccional <=>)", color: "#1d2a3a", type: "LRDArrow", lineWidth: 4, desc: "Flujo de potencia bidireccional (tracción y regeneración)" },
      { id: "mech", name: "Conexión Mecánica (Doble Línea ==)", color: "#1d2a3a", type: "DLine", lineWidth: 4, desc: "Eje o acoplamiento mecánico de torsión" }
    ],
    devices: [
      { id: "ZDTB", name: "Pedal de Freno", x: 128, y: 182, width: 90, height: 30, color: "#ff8c00", terminals: [{ id: "ZDTB", name: "Salida Señal", relX: 90, relY: 15 }] },
      { id: "JSTB", name: "Pedal de Acelerador", x: 128, y: 225, width: 90, height: 30, color: "#e0a800", terminals: [{ id: "JSTB", name: "Salida Señal", relX: 90, relY: 15 }] },
      { id: "DKDY", name: "Unidad de Control Electrónico (VCU)", x: 267, y: 185, width: 110, height: 70, color: "#28a745", terminals: [
        { id: "DKDY_L1", name: "Entrada Freno", relX: 0, relY: 20 },
        { id: "DKDY_L2", name: "Entrada Acelerador", relX: 0, relY: 50 },
        { id: "DKDY_R", name: "Control a Inversor", relX: 110, relY: 35 },
        { id: "DKDY_B", name: "Bus a BMS", relX: 55, relY: 70 }
      ] },
      { id: "GLZHQ", name: "Convertidor de Potencia (Inversor)", x: 432, y: 186, width: 110, height: 70, color: "#d39e00", terminals: [
        { id: "GLZHQ_L", name: "Control VCU", relX: 0, relY: 35 },
        { id: "GLZHQ_R", name: "Potencia Trifásica", relX: 110, relY: 35 },
        { id: "GLZHQ_B", name: "Potencia DC Batería", relX: 55, relY: 70 }
      ] },
      { id: "SXGYDJ", name: "Motor de Inducción Trifásico", x: 608, y: 180, width: 110, height: 76, color: "#dc3545", terminals: [
        { id: "SXGYDJ_L", name: "Entrada Potencia", relX: 0, relY: 38 },
        { id: "SXGYDJ_R", name: "Eje Mecánico", relX: 110, relY: 38 }
      ] },
      { id: "JXCDZZ", name: "Transmisión Mecánica", x: 768, y: 198, width: 110, height: 50, color: "#007bff", terminals: [
        { id: "JXCDZZ_L", name: "Entrada Motor", relX: 0, relY: 25 },
        { id: "JXCDZZ_T", name: "Eje Rueda 1", relX: 55, relY: 0 },
        { id: "JXCDZZ_B", name: "Eje Rueda 2", relX: 55, relY: 50 }
      ] },
      { id: "CL1", name: "Rueda Delantera / Izq.", x: 785, y: 110, width: 76, height: 26, color: "#6f42c1", terminals: [{ id: "CL1", name: "Eje", relX: 38, relY: 26 }] },
      { id: "CL2", name: "Rueda Trasera / Der.", x: 785, y: 311, width: 76, height: 26, color: "#6f42c1", terminals: [{ id: "CL2", name: "Eje", relX: 38, relY: 0 }] },
      { id: "NLGLXT", name: "Sistema de Gestión de Energía (BMS)", x: 267, y: 375, width: 110, height: 70, color: "#fd7e14", terminals: [
        { id: "NLGLXT_T", name: "Bus a VCU", relX: 55, relY: 0 },
        { id: "NLGLXT_R", name: "Bus Batería", relX: 110, relY: 35 },
        { id: "NLGLXT_B", name: "Bus Cargador", relX: 55, relY: 70 }
      ] },
      { id: "XDC", name: "Batería de Tracción (HV)", x: 433, y: 375, width: 110, height: 70, color: "#17a2b8", terminals: [
        { id: "XDC_T", name: "Potencia a Inversor", relX: 55, relY: 0 },
        { id: "XDC_L", name: "Monitoreo BMS", relX: 0, relY: 35 },
        { id: "XDC_R", name: "Potencia a Auxiliares", relX: 110, relY: 35 },
        { id: "XDC_B", name: "Carga de Batería", relX: 55, relY: 70 }
      ] },
      { id: "FZDLY", name: "Fuente de Energía Auxiliar (DC-DC)", x: 599, y: 375, width: 110, height: 70, color: "#d39e00", terminals: [
        { id: "FZDLY_L", name: "Alimentación HV", relX: 0, relY: 35 },
        { id: "FZDLY_R", name: "Potencia Dirección", relX: 110, relY: 35 },
        { id: "FZDLY_B", name: "Potencia Climatización", relX: 55, relY: 70 }
      ] },
      { id: "DLZXDY", name: "Dirección Asistida Eléctrica (EPS)", x: 767, y: 375, width: 110, height: 70, color: "#dc3545", terminals: [
        { id: "DLZXDY_L", name: "Alimentación EPS", relX: 0, relY: 35 },
        { id: "DLZXDY_R", name: "Entrada Volante", relX: 110, relY: 35 }
      ] },
      { id: "ZXP", name: "Volante de Dirección", x: 947, y: 385, width: 80, height: 50, color: "#fd7e14", terminals: [{ id: "ZXP", name: "Sensor Giro", relX: 0, relY: 25 }] },
      { id: "CDXT", name: "Sistema de Carga a Bordo (OBC)", x: 433, y: 508, width: 110, height: 70, color: "#dc3545", terminals: [
        { id: "CDXT_L", name: "Control BMS", relX: 0, relY: 35 },
        { id: "CDXT_T", name: "Salida a Batería", relX: 55, relY: 0 },
        { id: "CDXT_B", name: "Entrada Red Externa", relX: 55, relY: 70 }
      ] },
      { id: "WDKZDY", name: "Gestión Térmica / Climatización", x: 600, y: 508, width: 110, height: 70, color: "#17a2b8", terminals: [{ id: "WDKZDY", name: "Alimentación", relX: 55, relY: 0 }] },
      { id: "WJDY", name: "Red Eléctrica Externa (Toma Carga)", x: 438, y: 639, width: 100, height: 35, color: "#007bff", terminals: [{ id: "WJDY", name: "Corriente AC/DC", relX: 50, relY: 0 }] }
    ],
    answers: [
      { from: "ZDTB", to: "DKDY_L1", color: "#1d2a3a", type: "RSArrow", name: "Pedal Freno -> VCU" },
      { from: "JSTB", to: "DKDY_L2", color: "#1d2a3a", type: "RSArrow", name: "Pedal Acelerador -> VCU" },
      { from: "DKDY_R", to: "GLZHQ_L", color: "#1d2a3a", type: "LRSArrow", name: "VCU <-> Inversor" },
      { from: "GLZHQ_R", to: "SXGYDJ_L", color: "#1d2a3a", type: "LRDArrow", name: "Inversor <=> Motor Trifásico" },
      { from: "SXGYDJ_R", to: "JXCDZZ_L", color: "#1d2a3a", type: "DLine", name: "Motor == Transmisión" },
      { from: "CL1", to: "JXCDZZ_T", color: "#1d2a3a", type: "DLine", name: "Rueda 1 == Transmisión" },
      { from: "JXCDZZ_B", to: "CL2", color: "#1d2a3a", type: "DLine", name: "Transmisión == Rueda 2" },
      { from: "DKDY_B", to: "NLGLXT_T", color: "#1d2a3a", type: "LRSArrow", name: "VCU <-> BMS" },
      { from: "GLZHQ_B", to: "XDC_T", color: "#1d2a3a", type: "LDArrow", name: "Batería => Inversor" },
      { from: "NLGLXT_R", to: "XDC_L", color: "#1d2a3a", type: "LRSArrow", name: "BMS <-> Batería" },
      { from: "XDC_R", to: "FZDLY_L", color: "#1d2a3a", type: "RDArrow", name: "Batería => Fuente Auxiliar" },
      { from: "FZDLY_R", to: "DLZXDY_L", color: "#1d2a3a", type: "RDArrow", name: "Fuente Auxiliar => Dirección Eléctrica" },
      { from: "DLZXDY_R", to: "ZXP", color: "#1d2a3a", type: "LSArrow", name: "Volante -> Dirección Eléctrica" },
      { from: "NLGLXT_B", to: "CDXT_L", color: "#1d2a3a", type: "LRSArrow", name: "BMS <-> Cargador On-Board" },
      { from: "XDC_B", to: "CDXT_T", color: "#1d2a3a", type: "LDArrow", name: "Cargador => Batería" },
      { from: "CDXT_B", to: "WJDY", color: "#1d2a3a", type: "LDArrow", name: "Red Externa => Cargador" },
      { from: "FZDLY_B", to: "WDKZDY", color: "#1d2a3a", type: "RDArrow", name: "Fuente Auxiliar => Gestión Térmica" }
    ]
  },

  // Módulo 3: Vehículo Híbrido en Serie (HEV Series)
  hybridSeries: {
    id: "hybridSeries",
    code: "Page6",
    title: "Sistema Híbrido en Serie",
    subtitle: "El motor de combustión mueve únicamente al generador eléctrico; solo el motor eléctrico propulsa las ruedas",
    canvasWidth: 1200,
    canvasHeight: 700,
    description: "En la arquitectura en serie, el motor térmico no tiene acoplamiento mecánico a las ruedas. Genera electricidad para la batería y el motor de tracción eléctrico.",
    cableTypes: [
      { id: "elec", name: "Conexión Eléctrica (Línea Continua)", color: "#1d2a3a", type: "Line", lineWidth: 4, desc: "Flujo de potencia eléctrica" },
      { id: "mech", name: "Conexión Mecánica (Doble Línea)", color: "#1d2a3a", type: "DLine", lineWidth: 4, desc: "Acoplamiento de giro / torque mecánico" },
      { id: "fuel", name: "Línea de Combustible (Fluido Rojo)", color: "#e63946", type: "Line", lineWidth: 4, desc: "Suministro de gasolina/diésel desde el tanque" }
    ],
    devices: [
      { id: "YX", name: "Tanque de Combustible", x: 220, y: 140, width: 100, height: 60, color: "#ff8c00", terminals: [{ id: "YX_R", name: "Salida Combustible", relX: 100, relY: 30 }] },
      { id: "FDOJ", name: "Motor de Combustión", x: 420, y: 140, width: 100, height: 60, color: "#d63384", terminals: [
        { id: "FDOJ_L", name: "Entrada Combustible", relX: 0, relY: 30 },
        { id: "FDOJ_B", name: "Eje hacia Generador", relX: 50, relY: 60 }
      ] },
      { id: "FDIJ", name: "Generador Eléctrico", x: 420, y: 290, width: 100, height: 60, color: "#28a745", terminals: [
        { id: "FDIJ_T", name: "Eje desde Motor Térmico", relX: 50, relY: 0 },
        { id: "FDIJ_B", name: "Salida Eléctrica AC", relX: 50, relY: 60 }
      ] },
      { id: "XDC", name: "Batería de Tracción", x: 220, y: 440, width: 100, height: 60, color: "#17a2b8", terminals: [{ id: "XDC_R", name: "Potencia Batería", relX: 100, relY: 30 }] },
      { id: "GLZHQ", name: "Convertidor / Inversor", x: 420, y: 440, width: 100, height: 60, color: "#dc3545", terminals: [
        { id: "GLZHQ_T", name: "Entrada desde Generador", relX: 50, relY: 0 },
        { id: "GLZHQ_L", name: "Puerto Batería", relX: 0, relY: 30 },
        { id: "GLZHQ_R", name: "Salida a Motor Eléctrico", relX: 100, relY: 30 }
      ] },
      { id: "FDOJ2", name: "Motor Eléctrico de Tracción", x: 620, y: 440, width: 100, height: 60, color: "#e0a800", terminals: [
        { id: "FDOJ2_L", name: "Entrada Eléctrica", relX: 0, relY: 30 },
        { id: "FDOJ2_R", name: "Eje de Salida", relX: 100, relY: 30 }
      ] },
      { id: "CGZZ", name: "Transmisión / Ruedas", x: 820, y: 440, width: 100, height: 60, color: "#dc3545", terminals: [{ id: "CGZZ_L", name: "Entrada Mecánica", relX: 0, relY: 30 }] }
    ],
    answers: [
      { from: "YX_R", to: "FDOJ_L", color: "#e63946", type: "Line", name: "Tanque -> Motor Combustión (Combustible)" },
      { from: "FDOJ_B", to: "FDIJ_T", color: "#1d2a3a", type: "DLine", name: "Motor Combustión == Generador (Mecánico)" },
      { from: "FDIJ_B", to: "GLZHQ_T", color: "#1d2a3a", type: "Line", name: "Generador -> Convertidor (Eléctrico)" },
      { from: "XDC_R", to: "GLZHQ_L", color: "#1d2a3a", type: "Line", name: "Batería <-> Convertidor (Eléctrico)" },
      { from: "GLZHQ_R", to: "FDOJ2_L", color: "#1d2a3a", type: "Line", name: "Convertidor -> Motor Eléctrico (Eléctrico)" },
      { from: "FDOJ2_R", to: "CGZZ_L", color: "#1d2a3a", type: "DLine", name: "Motor Eléctrico == Transmisión (Mecánico)" }
    ]
  },

  // Módulo 4: Vehículo Híbrido en Paralelo (HEV Parallel)
  hybridParallel: {
    id: "hybridParallel",
    code: "Page7",
    title: "Sistema Híbrido en Paralelo",
    subtitle: "Tanto el motor de combustión como el motor eléctrico pueden entregar torque mecánico directamente a las ruedas",
    canvasWidth: 1200,
    canvasHeight: 700,
    description: "Ambos motores están acoplados mecánicamente a la transmisión mediante embragues o engranajes sumadores.",
    cableTypes: [
      { id: "elec", name: "Conexión Eléctrica (Línea Continua)", color: "#1d2a3a", type: "Line", lineWidth: 4, desc: "Flujo de potencia eléctrica" },
      { id: "mech", name: "Conexión Mecánica (Doble Línea)", color: "#1d2a3a", type: "DLine", lineWidth: 4, desc: "Acoplamiento de giro / torque mecánico" },
      { id: "fuel", name: "Línea de Combustible (Fluido Rojo)", color: "#e63946", type: "Line", lineWidth: 4, desc: "Suministro de combustible" }
    ],
    devices: [
      { id: "YX", name: "Tanque de Combustible", x: 220, y: 140, width: 100, height: 60, color: "#ff8c00", terminals: [{ id: "YX_R", name: "Salida Combustible", relX: 100, relY: 30 }] },
      { id: "FDJ", name: "Motor de Combustión", x: 420, y: 140, width: 100, height: 60, color: "#d63384", terminals: [
        { id: "FDJ_L", name: "Entrada Combustible", relX: 0, relY: 30 },
        { id: "FDJ_R", name: "Eje Mecánico", relX: 100, relY: 30 }
      ] },
      { id: "XDC", name: "Batería de Tracción", x: 220, y: 290, width: 100, height: 60, color: "#e0a800", terminals: [{ id: "XDC_R", name: "Terminal Potencia", relX: 100, relY: 30 }] },
      { id: "GLZHQ", name: "Convertidor / Inversor", x: 420, y: 290, width: 100, height: 60, color: "#dc3545", terminals: [
        { id: "GLZHQ_L", name: "Conexión Batería", relX: 0, relY: 30 },
        { id: "GLZHQ_R", name: "Conexión Motor", relX: 100, relY: 30 }
      ] },
      { id: "DDJ", name: "Motor Eléctrico", x: 620, y: 290, width: 100, height: 60, color: "#17a2b8", terminals: [
        { id: "DDJ_L", name: "Entrada Eléctrica", relX: 0, relY: 30 },
        { id: "DDJ_R", name: "Eje Mecánico", relX: 100, relY: 30 }
      ] },
      { id: "CDZZ", name: "Acoplador Mecánico y Transmisión", x: 820, y: 140, width: 100, height: 210, color: "#28a745", terminals: [
        { id: "CDZZ_L1", name: "Entrada Motor Combustión", relX: 0, relY: 30 },
        { id: "CDZZ_L2", name: "Entrada Motor Eléctrico", relX: 0, relY: 180 }
      ] }
    ],
    answers: [
      { from: "YX_R", to: "FDJ_L", color: "#e63946", type: "Line", name: "Tanque -> Motor Térmico (Combustible)" },
      { from: "FDJ_R", to: "CDZZ_L1", color: "#1d2a3a", type: "DLine", name: "Motor Térmico == Acoplador (Mecánico)" },
      { from: "XDC_R", to: "GLZHQ_L", color: "#1d2a3a", type: "Line", name: "Batería <-> Convertidor (Eléctrico)" },
      { from: "GLZHQ_R", to: "DDJ_L", color: "#1d2a3a", type: "Line", name: "Convertidor <-> Motor Eléctrico (Eléctrico)" },
      { from: "DDJ_R", to: "CDZZ_L2", color: "#1d2a3a", type: "DLine", name: "Motor Eléctrico == Acoplador (Mecánico)" }
    ]
  },

  // Módulo 5: Vehículo Híbrido Combinado (HEV Series-Parallel / Split)
  hybridCombined: {
    id: "hybridCombined",
    code: "Page8",
    title: "Sistema Híbrido Combinado (Serie-Paralelo)",
    subtitle: "Dispositivo repartidor de potencia (engranaje planetario): tracción mecánica directa y generación eléctrica simultánea",
    canvasWidth: 1200,
    canvasHeight: 720,
    description: "Combina las ventajas del sistema en serie y en paralelo mediante un divisor de potencia planetario (PSD, como en el sistema Toyota Hybrid Synergy Drive).",
    cableTypes: [
      { id: "elec", name: "Conexión Eléctrica (Línea Continua)", color: "#1d2a3a", type: "Line", lineWidth: 4, desc: "Flujo de potencia eléctrica" },
      { id: "mech", name: "Conexión Mecánica (Doble Línea)", color: "#1d2a3a", type: "DLine", lineWidth: 4, desc: "Acoplamiento de giro / torque mecánico" },
      { id: "fuel", name: "Línea de Combustible (Fluido Rojo)", color: "#e63946", type: "Line", lineWidth: 4, desc: "Suministro de combustible" }
    ],
    devices: [
      { id: "YX", name: "Tanque de Combustible", x: 220, y: 140, width: 100, height: 60, color: "#ff8c00", terminals: [{ id: "YX_R", name: "Salida Combustible", relX: 100, relY: 30 }] },
      { id: "FDJ", name: "Motor de Combustión", x: 420, y: 140, width: 100, height: 60, color: "#d63384", terminals: [
        { id: "FDJ_L", name: "Entrada Combustible", relX: 0, relY: 30 },
        { id: "FDJ_R", name: "Eje hacia Transmisión", relX: 100, relY: 30 },
        { id: "FDJ_B", name: "Eje hacia Generador", relX: 50, relY: 60 }
      ] },
      { id: "FDJ1", name: "Generador Eléctrico (MG1)", x: 420, y: 290, width: 100, height: 60, color: "#e0a800", terminals: [
        { id: "FDJ1_T", name: "Eje desde Motor Térmico", relX: 50, relY: 0 },
        { id: "FDJ1_B", name: "Salida Eléctrica a Inversor", relX: 50, relY: 60 }
      ] },
      { id: "XDC", name: "Batería de Tracción", x: 220, y: 440, width: 100, height: 60, color: "#e0a800", terminals: [{ id: "XDC_R", name: "Potencia Batería", relX: 100, relY: 30 }] },
      { id: "GLZHQ", name: "Convertidor / Inversor Dual", x: 420, y: 440, width: 100, height: 60, color: "#dc3545", terminals: [
        { id: "GLZHQ_T", name: "Entrada desde Generador", relX: 50, relY: 0 },
        { id: "GLZHQ_L", name: "Puerto Batería", relX: 0, relY: 30 },
        { id: "GLZHQ_R", name: "Salida a Motor Eléctrico", relX: 100, relY: 30 }
      ] },
      { id: "DDJ", name: "Motor Eléctrico (MG2)", x: 620, y: 440, width: 100, height: 60, color: "#17a2b8", terminals: [
        { id: "DDJ_L", name: "Entrada Eléctrica", relX: 0, relY: 30 },
        { id: "DDJ_R", name: "Eje hacia Transmisión", relX: 100, relY: 30 }
      ] },
      { id: "CDZZ", name: "Divisor Planetario y Transmisión", x: 820, y: 140, width: 100, height: 360, color: "#28a745", terminals: [
        { id: "CDZZ_L1", name: "Entrada Motor Térmico", relX: 0, relY: 30 },
        { id: "CDZZ_L2", name: "Entrada Motor Eléctrico", relX: 0, relY: 330 }
      ] }
    ],
    answers: [
      { from: "YX_R", to: "FDJ_L", color: "#e63946", type: "Line", name: "Tanque -> Motor Térmico (Combustible)" },
      { from: "FDJ_R", to: "CDZZ_L1", color: "#1d2a3a", type: "DLine", name: "Motor Térmico == Divisor (Mecánico)" },
      { from: "XDC_R", to: "GLZHQ_L", color: "#1d2a3a", type: "Line", name: "Batería <-> Inversor (Eléctrico)" },
      { from: "GLZHQ_R", to: "DDJ_L", color: "#1d2a3a", type: "Line", name: "Inversor <-> Motor Eléctrico (Eléctrico)" },
      { from: "DDJ_R", to: "CDZZ_L2", color: "#1d2a3a", type: "DLine", name: "Motor Eléctrico == Transmisión (Mecánico)" },
      { from: "FDJ_B", to: "FDJ1_T", color: "#1d2a3a", type: "DLine", name: "Motor Térmico == Generador MG1 (Mecánico)" },
      { from: "FDJ1_B", to: "GLZHQ_T", color: "#1d2a3a", type: "Line", name: "Generador MG1 -> Inversor (Eléctrico)" }
    ]
  }
};
