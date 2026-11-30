/**
 * Evaluación de Electromovilidad · Banco generado
 * ---------------------------------------------------------------------------
 * NO EDITAR A MANO. Fuente: eval/data/module-*.json
 * Regenerar con: node eval/tools/build-bank.mjs
 *
 * 60 conceptos · 60 preguntas de opción múltiple y caso.
 * Las preguntas dinámicas viven en eval/data/dynamic.js.
 */
window.EVAL_CONCEPTS = [
  {
    "id": "c1-1",
    "module": 1,
    "term": "NEV",
    "definition": "Vehículo que emplea combustibles no convencionales como fuente de energía e integra control avanzado de potencia y tracción.",
    "source": "[F1·s04]"
  },
  {
    "id": "c1-2",
    "module": 1,
    "term": "HEV",
    "definition": "Híbrido que combina motor de combustión y motor eléctrico, recupera energía y no admite carga externa.",
    "source": "[F1·s08]"
  },
  {
    "id": "c1-3",
    "module": 1,
    "term": "EREV",
    "definition": "Híbrido con carga externa en el que el motor de combustión solo genera electricidad y el motor eléctrico impulsa siempre las ruedas.",
    "source": "[F1·s10]"
  },
  {
    "id": "c1-4",
    "module": 1,
    "term": "Tres Eléctricos",
    "definition": "Batería, motor de tracción y control electrónico: definen autonomía, potencia y gestión del vehículo.",
    "source": "[F1·s17]"
  },
  {
    "id": "c1-5",
    "module": 1,
    "term": "Plataforma de 800 V",
    "definition": "Arquitectura que eleva considerablemente la velocidad de carga y constituye la base física de la carga rápida.",
    "source": "[F1·s21]"
  },
  {
    "id": "c1-6",
    "module": 1,
    "term": "Penetración",
    "definition": "Proporción de NEV en las ventas de vehículos nuevos; en China llegó a 35,7 % en 2023.",
    "source": "[F1·s36]"
  },
  {
    "id": "c2-1",
    "module": 2,
    "term": "Diodo",
    "definition": "Unión P-N que conduce en un solo sentido, del ánodo al cátodo, y bloquea la corriente en sentido inverso; en silicio cae 0,7 V.",
    "source": "[F2·s04]"
  },
  {
    "id": "c2-2",
    "module": 2,
    "term": "LED",
    "definition": "Diodo que emite luz y se opera entre 3 y 20 mA, por lo que siempre lleva una resistencia limitadora en serie.",
    "source": "[F2·s11]"
  },
  {
    "id": "c2-3",
    "module": 2,
    "term": "MOSFET",
    "definition": "Interruptor mandado por tensión cuya puerta queda aislada del canal por una capa de SiO2, sin contacto eléctrico con fuente ni drenador.",
    "source": "[F2·s18]"
  },
  {
    "id": "c2-4",
    "module": 2,
    "term": "Inversión",
    "definition": "Conversión de corriente continua en corriente alterna; el circuito que la ejecuta se denomina inversor.",
    "source": "[F2·s21]"
  },
  {
    "id": "c2-5",
    "module": 2,
    "term": "Contactor",
    "definition": "Relé de alta tensión que abre o cierra el circuito por mando eléctrico y se rotula con H final, como KH.",
    "source": "[F2·s23]"
  },
  {
    "id": "c2-6",
    "module": 2,
    "term": "Megóhmetro",
    "definition": "Medidor de aislamiento con terminales L, E y G y tensiones nominales de 500 V, 1000 V o 2500 V.",
    "source": "[F2·s25]"
  },
  {
    "id": "c3-1",
    "module": 3,
    "term": "NEV",
    "definition": "Etiqueta comercial que agrupa a los eléctricos puros y a los híbridos enchufables bajo un mismo rótulo de mercado, sin distinguir su arquitectura.",
    "source": "[F3·s14] [F3·s15]"
  },
  {
    "id": "c3-2",
    "module": 3,
    "term": "BEV",
    "definition": "Vehículo que funciona únicamente con batería y no lleva motor de combustión; Tesla fabrica exclusivamente este tipo.",
    "source": "[F3·s02]"
  },
  {
    "id": "c3-3",
    "module": 3,
    "term": "PHEV",
    "definition": "Híbrido enchufable que combina motor de combustión con batería recargable; el BMW 530e declara unos 110 km en modo eléctrico.",
    "source": "[F3·s15]"
  },
  {
    "id": "c3-4",
    "module": 3,
    "term": "EREV",
    "definition": "Eléctrico de autonomía extendida que declara unos 200 km eléctricos y cerca de 1,000 km totales, como el L8 y el M9.",
    "source": "[F30·s43]"
  },
  {
    "id": "c3-5",
    "module": 3,
    "term": "Autonomía CLTC",
    "definition": "Alcance que reportan las fichas chinas bajo el ciclo CLTC; el bZ3X declara 430, 520 y 610 km según su versión.",
    "source": "[F3·s11]"
  },
  {
    "id": "c3-6",
    "module": 3,
    "term": "Precio de entrada",
    "definition": "Cifra de la versión más barata de una gama, no del modelo completo; el Seagull parte de 69,800 CNY en su variante de 305 km.",
    "source": "[F3·s06]"
  },
  {
    "id": "c4-1",
    "module": 4,
    "term": "Cadena de energía",
    "definition": "Recorrido único que va de la red al OBC, batería, PDU, MCU, motor, reductor y ruedas, con retorno al frenar.",
    "source": "[F30·s17]"
  },
  {
    "id": "c4-2",
    "module": 4,
    "term": "PDU",
    "definition": "Bloque que reparte la alta tensión, protege con fusibles y relés, detecta fugas y precarga el condensador del MCU.",
    "source": "[F30·s26]"
  },
  {
    "id": "c4-3",
    "module": 4,
    "term": "MCU",
    "definition": "Convertidor del motor con tres capas, control, accionamiento y potencia, y puente trifásico de seis IGBT o SiC MOSFET.",
    "source": "[F30·s11]"
  },
  {
    "id": "c4-4",
    "module": 4,
    "term": "BMS",
    "definition": "Sistema que mide celda por celda, calcula el estado de carga, equilibra, protege e informa al resto del vehículo.",
    "source": "[F30·s12]"
  },
  {
    "id": "c4-5",
    "module": 4,
    "term": "Frenada regenerativa",
    "definition": "El motor pasa a generador y devuelve energía, pero siempre convive con el freno hidráulico en un sistema doble.",
    "source": "[F30·s31]"
  },
  {
    "id": "c4-6",
    "module": 4,
    "term": "Autonomía por ciclo",
    "definition": "La autonomía se declara con un ciclo normalizado y no a velocidad constante; WLTC es el más realista de los tres.",
    "source": "[F30·s23]"
  },
  {
    "id": "c5-1",
    "module": 5,
    "term": "Capacidad y energía",
    "definition": "La capacidad mide carga disponible en amperios-hora; la energía en kWh resulta de multiplicarla por el voltaje nominal, así que no son sinónimos.",
    "source": "[F31·s15]"
  },
  {
    "id": "c5-2",
    "module": 5,
    "term": "C-rate",
    "definition": "Corriente referida a la capacidad nominal, con unidad de 1/hora; equivale a cuántas baterías completas se consumen por hora.",
    "source": "[F31·s19]"
  },
  {
    "id": "c5-3",
    "module": 5,
    "term": "Serie y paralelo",
    "definition": "La serie sube tensión sin tocar la capacidad y el paralelo sube capacidad y corriente en la misma proporción, así que el C-rate no cambia.",
    "source": "[F31·s22]"
  },
  {
    "id": "c5-4",
    "module": 5,
    "term": "Fuga térmica",
    "definition": "Una celda genera calor más rápido de lo que lo disipa; puede contagiar a las celdas vecinas y exige barreras térmicas.",
    "source": "[F31·s27]"
  },
  {
    "id": "c5-5",
    "module": 5,
    "term": "Vida de ciclo",
    "definition": "Cantidad de ciclos admisibles de una batería; la cifra solo significa algo junto con la profundidad de descarga empleada.",
    "source": "[F31·s26]"
  },
  {
    "id": "c5-6",
    "module": 5,
    "term": "Selección por tarea",
    "definition": "Elegir la química según el uso real, porque la tarea decide si se necesita energía, potencia o vida.",
    "source": "[F31·s65]"
  },
  {
    "id": "c6-1",
    "module": 6,
    "term": "BMS",
    "definition": "Sistema que monitorea tensión, corriente, temperatura y SOC, y que protege, ecualiza y controla la carga y la descarga.",
    "source": "[F35·s03]"
  },
  {
    "id": "c6-2",
    "module": 6,
    "term": "AFE",
    "definition": "Chip dedicado a leer la tensión de cada celda; se adoptó como estándar de la industria por su integración y precisión.",
    "source": "[F35·s13]"
  },
  {
    "id": "c6-3",
    "module": 6,
    "term": "Shunt",
    "definition": "Resistencia de 0,1 mΩ que mide la corriente por la caída I·R y que entrega poca señal con disipación de calor.",
    "source": "[F35·s18]"
  },
  {
    "id": "c6-4",
    "module": 6,
    "term": "Coulomb counting",
    "definition": "Integración de la corriente en el tiempo para contar amperios-hora; su deriva se corrige con OCV en reposo.",
    "source": "[F36·s53]"
  },
  {
    "id": "c6-5",
    "module": 6,
    "term": "Ecualización pasiva",
    "definition": "Balanceo que disipa en una resistencia el exceso de las celdas más cargadas, sin transferir energía entre ellas.",
    "source": "[F35·s34]"
  },
  {
    "id": "c6-6",
    "module": 6,
    "term": "Tres relojes",
    "definition": "Regla de escalas del BMS: proteger en milisegundos, controlar en segundos y estimar en minutos u horas.",
    "source": "[F36·s03]"
  },
  {
    "id": "c7-1",
    "module": 7,
    "term": "Alta tensión (AT)",
    "definition": "Circuito de tracción que opera entre 300 V y 800 V, con modelos que superan los 800 V y exigen protocolo propio.",
    "source": "[F38·s10]"
  },
  {
    "id": "c7-2",
    "module": 7,
    "term": "Plataforma de 800 V",
    "definition": "Arquitectura cuyo valor nominal engaña: el rango real de trabajo va de 550 a 930 V y alcanza 950 V.",
    "source": "[F38·s03]"
  },
  {
    "id": "c7-3",
    "module": 7,
    "term": "HVIL",
    "definition": "Interbloqueo de baja tensión que vigila la integridad del circuito de AT y corta la alimentación si se desconecta un conector.",
    "source": "[F38·s14]"
  },
  {
    "id": "c7-4",
    "module": 7,
    "term": "Monitoreo de aislamiento",
    "definition": "Vigila la resistencia entre la alta tensión y la masa del chasis y alarma cuando ese valor baja de 100 Ω/V.",
    "source": "[F38·s15]"
  },
  {
    "id": "c7-5",
    "module": 7,
    "term": "MSD",
    "definition": "Interruptor de mantenimiento colocado en serie dentro del pack; se retira para dejar el sistema seguro y se guarda en el bolsillo.",
    "source": "[F38·s06]"
  },
  {
    "id": "c7-6",
    "module": 7,
    "term": "Margen de 1,5×",
    "definition": "Criterio de selección del guante aislante: su resistencia debe superar 1,5 veces el voltaje de trabajo del vehículo.",
    "source": "[F38·s18]"
  },
  {
    "id": "c8-1",
    "module": 8,
    "term": "Grupo en serie (S)",
    "definition": "Conjunto de celdas encadenadas que suman tensión; es la unidad que el BMS mide y ecualiza y la que fija el número de resistencias.",
    "source": "[F40·s01]"
  },
  {
    "id": "c8-2",
    "module": 8,
    "term": "Paralelo (P)",
    "definition": "Celdas unidas al mismo nodo que comparten corriente y se autoequilibran, por lo que no necesitan resistencia de balanceo propia.",
    "source": "[F40·s01]"
  },
  {
    "id": "c8-3",
    "module": 8,
    "term": "Balanceo pasivo",
    "definition": "Disipa en calor el exceso del grupo más cargado mediante resistencias; solo descarga y por eso es fail-safe, nunca inyecta energía.",
    "source": "[F40·s02]"
  },
  {
    "id": "c8-4",
    "module": 8,
    "term": "Balanceo activo",
    "definition": "Transfiere energía entre grupos con convertidores, alcanza 80-90 % de eficiencia y cuesta de 3 a 10 veces más que el pasivo.",
    "source": "[F40·s02]"
  },
  {
    "id": "c8-5",
    "module": 8,
    "term": "ΔV entre grupos",
    "definition": "Diferencia entre el grupo más alto y el más bajo del pack; si no baja tras la ventana, el balanceo no está actuando.",
    "source": "[F40·s02]"
  },
  {
    "id": "c8-6",
    "module": 8,
    "term": "AFE",
    "definition": "Circuito analógico de adquisición que entrega al BMS la tensión de cada grupo; cada uno cubre entre 12 y 16 grupos.",
    "source": "[F40·s02]"
  },
  {
    "id": "c9-1",
    "module": 9,
    "term": "LSEV",
    "definition": "Vehículo eléctrico de baja velocidad que agrupa triciclos, cuadriciclos, carritos de golf, pickups agrícolas, vehículos mineros, maquinaria agrícola y barredoras.",
    "source": "[F39·s16]"
  },
  {
    "id": "c9-2",
    "module": 9,
    "term": "VEMEPE",
    "definition": "Categoría del reglamento de la CDMX para motorizados de más de 25 km/h y 35 kg, hasta 350 kg, con placa tipo B.",
    "source": "[F18·p01]"
  },
  {
    "id": "c9-3",
    "module": 9,
    "term": "NOM-194-SE-2021",
    "definition": "Norma mexicana de seguridad para vehículos ligeros nuevos cuyo peso bruto vehicular va de 400 a 3 857 kg.",
    "source": "[F20·p01]"
  },
  {
    "id": "c9-4",
    "module": 9,
    "term": "Umbral de motorización",
    "definition": "Frontera de 25 km/h y 35 kg con la que la LGMSV separa un vehículo no motorizado de uno motorizado.",
    "source": "[F19·p21]"
  },
  {
    "id": "c9-5",
    "module": 9,
    "term": "Franja sin norma",
    "definition": "Intervalo de 350 a 400 kg de peso vehicular donde el VEMEPE ya no aplica y la NOM-194 todavía no empieza.",
    "source": "[F18·p01] [F20·p01]"
  },
  {
    "id": "c9-6",
    "module": 9,
    "term": "Cuota de mercado",
    "definition": "Porcentaje de ventas que un fabricante concentra en el segmento; Zhidou superó el 60 % y tocó 87 % en 2015.",
    "source": "[F39·s07]"
  },
  {
    "id": "c10-1",
    "module": 10,
    "term": "Penetración",
    "definition": "Porcentaje de electrificados sobre el total vendido; el mercado global pasó de menos de 1 % a más de 15 % entre 2015 y 2023.",
    "source": "[F1·s31]"
  },
  {
    "id": "c10-2",
    "module": 10,
    "term": "HEV",
    "definition": "Híbrido no enchufable que en México sumó 112,400 unidades en 2025, el 76.5 % de las ventas electrificadas, y no se conecta a la red.",
    "source": "[F1·s39]"
  },
  {
    "id": "c10-3",
    "module": 10,
    "term": "LGMSV",
    "definition": "Ley de seguridad vial cuyo eje es el tránsito: separa el vehículo no motorizado del motorizado con umbrales de 25 km/h y 35 kg, sin mencionar la electromovilidad.",
    "source": "[F19·p08]"
  },
  {
    "id": "c10-4",
    "module": 10,
    "term": "NOM-194-SE-2021",
    "definition": "Norma de dispositivos de seguridad para vehículos ligeros nuevos de 400 a 3 857 kg; remite a UNECE y FMVSS y no toca batería, carga ni reciclaje.",
    "source": "[F20·p01]"
  },
  {
    "id": "c10-5",
    "module": 10,
    "term": "VEMEPE",
    "definition": "Vehículo motorizado del reglamento de la CDMX: lleva placas tipo A y B, licencias A1 y A2 y paga 709 pesos de emplacado; no rige en Puebla.",
    "source": "[F18·p01]"
  },
  {
    "id": "c10-6",
    "module": 10,
    "term": "Módulo NEV transversal",
    "definition": "Especialidad transversal de 26 créditos entre octavo y noveno semestre que forma especialistas NEV y cabe en el rango oficial de 25 a 35.",
    "source": "[F21·p14]"
  }
];

window.EVAL_QUESTIONS = [
  {
    "id": "q1-1",
    "kind": "mc",
    "module": 1,
    "conceptIds": [
      "c1-1"
    ],
    "prompt": "En la ficha de recepción de un taller se escribe NEV como sinónimo de auto eléctrico a batería. ¿Qué corrección deja la clasificación correcta?",
    "options": [
      {
        "text": "El NEV integra cinco rutas principales y el BEV es solo una de ellas.",
        "correct": true,
        "why": "Acierta: el NEV abarca BEV, HEV, PHEV, EREV y FCEV, y reducir NEV a batería es el error frecuente."
      },
      {
        "text": "El NEV se limita a los híbridos con carga externa, como PHEV y EREV.",
        "correct": false,
        "why": "Confunde el alcance: el NEV incluye también rutas sin carga externa, como HEV y FCEV."
      },
      {
        "text": "El NEV designa solo a los vehículos que se repostan con hidrógeno.",
        "correct": false,
        "why": "Toma una sola ruta, el FCEV, como si definiera a todo el conjunto NEV."
      },
      {
        "text": "El NEV exige motor de combustión, por lo que el BEV queda fuera.",
        "correct": false,
        "why": "Invierte la definición: el BEV carece de motor de combustión y sí es un NEV."
      }
    ],
    "explanation": "Evalúa el alcance del término NEV. La respuesta correcta lo identifica como categoría de cinco rutas y no como sinónimo de BEV.",
    "source": "[F1·s04] [F1·s05]"
  },
  {
    "id": "q1-2",
    "kind": "mc",
    "module": 1,
    "conceptIds": [
      "c1-2"
    ],
    "prompt": "Un conductor quiere un vehículo de nueva energía que conserve el hábito de repostar gasolina y que nunca dependa de un enchufe. ¿Qué ruta cumple esa condición?",
    "options": [
      {
        "text": "HEV, que combina combustión y electricidad y recupera energía sin carga externa.",
        "correct": true,
        "why": "Acierta: el HEV combina ambos motores, recupera energía y no admite conexión a la red eléctrica."
      },
      {
        "text": "PHEV, porque alterna modo eléctrico puro e híbrido según el trayecto.",
        "correct": false,
        "why": "Omite que el PHEV exige carga externa, precisamente lo que el conductor quiere evitar."
      },
      {
        "text": "BEV, porque su única fuente es la batería y no quema gasolina.",
        "correct": false,
        "why": "Contradice la condición: el BEV depende de la infraestructura de carga y no conserva el repostaje."
      },
      {
        "text": "EREV, porque su motor de combustión genera la electricidad que necesita.",
        "correct": false,
        "why": "El EREV también se carga de la red, así que sí depende de un enchufe."
      }
    ],
    "explanation": "Evalúa distinguir las rutas por su necesidad de carga externa. El HEV es la única que combina combustión y electricidad sin enchufe.",
    "source": "[F1·s08] [F1·s09]"
  },
  {
    "id": "q1-3",
    "kind": "mc",
    "module": 1,
    "conceptIds": [
      "c1-3"
    ],
    "prompt": "Un técnico sostiene que en un EREV el motor de combustión mueve las ruedas en autopista y el eléctrico solo lo apoya. ¿Cuál es el diagnóstico correcto?",
    "options": [
      {
        "text": "Confunde el EREV con un híbrido paralelo: en el EREV el motor de combustión solo genera electricidad.",
        "correct": true,
        "why": "Acierta: en el EREV el motor eléctrico impulsa siempre las ruedas y el de combustión solo carga la batería."
      },
      {
        "text": "Acierta, porque el EREV usa ambos motores para impulsar según la velocidad.",
        "correct": false,
        "why": "Describe un PHEV o un HEV, donde ambos motores pueden impulsar; el EREV no funciona así."
      },
      {
        "text": "Acierta, porque el motor de combustión entrega el par máximo en carretera.",
        "correct": false,
        "why": "Atribuye la tracción al motor equivocado; el de combustión nunca mueve las ruedas en un EREV."
      },
      {
        "text": "Confunde el EREV con un BEV, que tampoco tiene motor de combustión.",
        "correct": false,
        "why": "El error no es ese: el EREV sí lleva motor de combustión, pero solo como generador."
      }
    ],
    "explanation": "Evalúa la arquitectura del EREV: la tracción es siempre eléctrica y el motor de combustión actúa como generador.",
    "source": "[F1·s10]"
  },
  {
    "id": "q1-4",
    "kind": "mc",
    "module": 1,
    "conceptIds": [
      "c1-4"
    ],
    "prompt": "Dos vehículos comparten la misma batería de tracción, pero uno alcanza mayor velocidad punta. Según los Tres Eléctricos, ¿qué componente fija ese límite superior de potencia?",
    "options": [
      {
        "text": "El motor de tracción, que fija el límite superior de potencia del vehículo.",
        "correct": true,
        "why": "Acierta: la batería determina autonomía y el motor de tracción fija el límite superior de potencia."
      },
      {
        "text": "La capacidad de la batería, porque almacena toda la energía disponible.",
        "correct": false,
        "why": "Confunde capacidad con potencia: la batería define autonomía, seguridad y costo, no el techo de potencia."
      },
      {
        "text": "El control electrónico, porque gestiona par, energía y protección de alta tensión.",
        "correct": false,
        "why": "Gestiona par, energía y protección, pero el límite superior de potencia lo fija el motor de tracción."
      },
      {
        "text": "La plataforma de 800 V, porque acelera la carga y entrega más corriente.",
        "correct": false,
        "why": "La plataforma de 800 V explica la velocidad de carga, no el límite superior de potencia."
      }
    ],
    "explanation": "Evalúa la función de cada componente de los Tres Eléctricos. El motor es el que acota la potencia máxima.",
    "source": "[F1·s17]"
  },
  {
    "id": "q1-5",
    "kind": "mc",
    "module": 1,
    "conceptIds": [
      "c1-5"
    ],
    "prompt": "Un fabricante anuncia que su nuevo modelo carga del 10 al 80 % en pocos minutos gracias a una plataforma de 800 V. ¿Qué explica esa mejora?",
    "options": [
      {
        "text": "La plataforma de 800 V eleva la velocidad de carga y es la base física de la carga rápida.",
        "correct": true,
        "why": "Acierta: la arquitectura de 800 V es la base física que permite cargar mucho más rápido."
      },
      {
        "text": "Una batería de mayor capacidad, que guarda más energía para el trayecto.",
        "correct": false,
        "why": "Confunde capacidad con velocidad de carga: más energía almacenada no implica cargar más rápido."
      },
      {
        "text": "Un motor eléctrico más potente, que admite corriente elevada durante la carga.",
        "correct": false,
        "why": "El motor fija potencia de tracción; no interviene en la velocidad de carga de la batería."
      },
      {
        "text": "Un control electrónico que sustituye la carga rápida por intercambio de batería.",
        "correct": false,
        "why": "Mezcla dos soluciones distintas: el intercambio de batería no es lo que habilita la plataforma de 800 V."
      }
    ],
    "explanation": "Evalúa la relación entre arquitectura de 800 V y velocidad de carga, frente a confundirla con capacidad o potencia.",
    "source": "[F1·s21]"
  },
  {
    "id": "q1-6",
    "kind": "case",
    "module": 1,
    "conceptIds": [
      "c1-6",
      "c1-2"
    ],
    "prompt": "En México se vendieron cerca de 147 000 electrificados en 2025, el 9,4 % de los vehículos nuevos: 112 400 HEV, 13 700 PHEV y 21 000 BEV. Una armadora debe elegir en qué ruta concentrar su volumen para 2026, ¿qué decisión se sostiene con esos datos?",
    "options": [
      {
        "text": "Concentrarse en el HEV, que sigue siendo la opción principal del mercado mexicano.",
        "correct": true,
        "why": "Acierta: el híbrido convencional reúne la mayor parte de los electrificados vendidos en México en 2025."
      },
      {
        "text": "Priorizar el BEV, porque ya supera en ventas al híbrido convencional.",
        "correct": false,
        "why": "Lee mal el mix: el BEV queda muy por debajo del HEV en las cifras de 2025."
      },
      {
        "text": "Apostar por el PHEV, porque es la ruta electrificada más vendida del país.",
        "correct": false,
        "why": "Invierte el orden: el PHEV es la menor de las tres rutas reportadas en México."
      },
      {
        "text": "Descartar el HEV, porque el 9,4 % mide solo a los vehículos eléctricos a batería.",
        "correct": false,
        "why": "Confunde el alcance: el 9,4 % es la participación de todos los electrificados, no solo del BEV."
      }
    ],
    "explanation": "Evalúa leer un mix de ventas y decidir con él. El HEV concentra la mayor parte de los electrificados mexicanos, así que sostiene la apuesta por esa ruta.",
    "source": "[F1·s39]"
  },
  {
    "id": "q2-1",
    "kind": "mc",
    "module": 2,
    "conceptIds": [
      "c2-1"
    ],
    "prompt": "Un técnico comprueba con el multímetro el sentido de conducción de un diodo del mazo. ¿Qué escala debe usar y por qué?",
    "options": [
      {
        "text": "R×100 o R×1K, porque la escala R×10K aplica una tensión que puede dañar el diodo",
        "correct": true,
        "why": "Correcta: la escala R×10K entrega una tensión que puede dañar el componente, mientras R×100 y R×1K son seguras."
      },
      {
        "text": "R×10K, porque su tensión más alta permite apreciar mejor la caída de 0,7 V",
        "correct": false,
        "why": "Error: R×10K no aporta precisión útil; su tensión es justamente la que daña el diodo en la prueba."
      },
      {
        "text": "La escala de diodo con la polaridad invertida, porque así se mide la caída directa real",
        "correct": false,
        "why": "Error: con la polaridad invertida el diodo bloquea y la lectura no muestra la caída directa de 0,7 V."
      },
      {
        "text": "La escala de volts de corriente continua con el mazo energizado, porque el diodo debe medirse trabajando",
        "correct": false,
        "why": "Error: la regla del módulo es no tocar nada energizado; además la lectura en volts no informa el sentido de conducción."
      }
    ],
    "explanation": "Evalúa la prueba correcta del diodo con el multímetro: escala R×100 o R×1K y nunca R×10K, cuya tensión daña el componente.",
    "source": "[F2·s10]"
  },
  {
    "id": "q2-2",
    "kind": "mc",
    "module": 2,
    "conceptIds": [
      "c2-2"
    ],
    "prompt": "Para encender un LED rojo de 1,8 V desde una fuente de 5 V se propone una resistencia de 300 Ω. ¿Qué se concluye del cálculo?",
    "options": [
      {
        "text": "La resistencia absorbe los 3,2 V restantes y deja pasar unos 10 mA, dentro del rango del LED",
        "correct": true,
        "why": "Correcta: 300 Ω toman 3,2 V y limitan la corriente cerca de 10 mA, valor adecuado para el LED."
      },
      {
        "text": "No hace falta resistencia, porque el LED ya limita su propia corriente a 5 mA",
        "correct": false,
        "why": "Error: el LED no se autolimita; sin resistencia la corriente se dispara y el diodo se quema."
      },
      {
        "text": "El LED se quemará, porque 10 mA superan el máximo de 20 mA que admite",
        "correct": false,
        "why": "Error: 10 mA está dentro del rango de 3 a 20 mA; el daño aparece solo por encima de 20 mA."
      },
      {
        "text": "Hay que bajar la resistencia a 3,2 Ω para que toda la tensión caiga en el LED",
        "correct": false,
        "why": "Error: confunde la caída del LED con la de la resistencia; 3,2 V es lo que debe absorber la resistencia."
      }
    ],
    "explanation": "Evalúa el cálculo de la resistencia limitadora de un LED con los datos del artículo: 3,2 V en la resistencia y unos 10 mA de corriente.",
    "source": "[F2·s13]"
  },
  {
    "id": "q2-3",
    "kind": "mc",
    "module": 2,
    "conceptIds": [
      "c2-3"
    ],
    "prompt": "Un convertidor debe conmutar a 150 kHz con una tensión de entrada de 200 V. ¿Qué semiconductor conviene y por qué?",
    "options": [
      {
        "text": "Un MOSFET, porque conmuta por encima de 100 kHz y su tensión de entrada queda bajo 250 V",
        "correct": true,
        "why": "Correcta: el MOSFET es la regla para menos de 250 V con conmutación rápida, superior a 100 kHz."
      },
      {
        "text": "Un IGBT, porque su tensión de entrada superior a 400 V lo hace más seguro en cualquier caso",
        "correct": false,
        "why": "Error: el IGBT se reserva para más de 400 V; aquí solo hay 200 V y se desaprovecha su ventaja en tensión."
      },
      {
        "text": "Un IGBT, porque conmuta más rápido que el MOSFET y alcanza los 150 kHz exigidos",
        "correct": false,
        "why": "Error: el IGBT conmuta por debajo de 25 kHz; es más lento que el MOSFET, no más rápido."
      },
      {
        "text": "Un MOSFET, porque su puerta aislada por SiO2 le permite bloquear tensiones de 400 V o más",
        "correct": false,
        "why": "Error: el aislamiento de puerta no fija la tensión de trabajo; para más de 400 V corresponde el IGBT."
      }
    ],
    "explanation": "Evalúa la regla de selección entre MOSFET e IGBT por frecuencia y tensión de entrada, aplicada a un caso con 150 kHz y 200 V.",
    "source": "[F2·s20]"
  },
  {
    "id": "q2-4",
    "kind": "mc",
    "module": 2,
    "conceptIds": [
      "c2-4"
    ],
    "prompt": "En el diagrama de un BEV, un bloque recibe corriente continua del pack y entrega corriente alterna al motor. ¿Qué etapa es y cómo se llama su circuito?",
    "options": [
      {
        "text": "Inversión, y el circuito se denomina inversor",
        "correct": true,
        "why": "Correcta: pasar de CC a CA es inversión, y el bloque que la ejecuta es el inversor."
      },
      {
        "text": "Rectificación, y el circuito se denomina rectificador",
        "correct": false,
        "why": "Error: el rectificador hace lo contrario, pasa CA a CC; aquí la entrada ya es continua."
      },
      {
        "text": "Troceado, y el circuito se denomina troceador",
        "correct": false,
        "why": "Error: el troceado es una conversión CC a CC; no cambia el tipo de corriente a la salida."
      },
      {
        "text": "Conversión de frecuencia, y el circuito se denomina convertidor de frecuencia",
        "correct": false,
        "why": "Error: la conversión de frecuencia trabaja CA contra CA, con alterna también en la entrada."
      }
    ],
    "explanation": "Evalúa el vocabulario de las cuatro conversiones: reconocer la inversión de CC a CA por lo que entra y sale del bloque.",
    "source": "[F2·s21]"
  },
  {
    "id": "q2-5",
    "kind": "mc",
    "module": 2,
    "conceptIds": [
      "c2-5"
    ],
    "prompt": "En la caja de un BEV aparece un relé rotulado KH y su cable de control llega del BMS. ¿Qué indica esa designación y qué función cumple?",
    "options": [
      {
        "text": "Es un contactor de alta tensión, porque la H final señala AT y su mando llega del BMS",
        "correct": true,
        "why": "Correcta: la H de KH identifica alta tensión, y el contactor abre o cierra por mando eléctrico del BMS."
      },
      {
        "text": "Es un relé común de baja tensión, porque todos los relés del vehículo se rotulan con H",
        "correct": false,
        "why": "Error: la H no es genérica; justamente distingue el relé de alta tensión del relé común."
      },
      {
        "text": "Es un fusible de alta tensión, porque la H indica que su hilo se funde en la línea naranja",
        "correct": false,
        "why": "Error: el fusible se identifica por su hilo fusible, no por la letra H; KH designa un contactor."
      },
      {
        "text": "Es un relé de alta frecuencia, porque la H indica el régimen de conmutación del inversor",
        "correct": false,
        "why": "Error: la H se refiere a alta tensión, no a alta frecuencia ni al régimen de conmutación del inversor."
      }
    ],
    "explanation": "Evalúa la lectura de la designación de un relé de AT y la función del contactor, incluido el origen de su mando.",
    "source": "[F2·s23]"
  },
  {
    "id": "q2-6",
    "kind": "case",
    "module": 2,
    "conceptIds": [
      "c2-6"
    ],
    "prompt": "Tras medir el aislamiento del inversor, un técnico deja de girar la manivela del megóhmetro y, al cabo de un minuto, toma los terminales L y E con la mano para desconectarlos. ¿Cuál es la decisión correcta?",
    "options": [
      {
        "text": "Esperar a completar la descarga de 2 a 3 minutos antes de tocar los terminales",
        "correct": true,
        "why": "Correcta: el equipo conserva carga después de medir y la descarga tarda de 2 a 3 minutos."
      },
      {
        "text": "Desconectar de inmediato, porque al detener la manivela el megóhmetro queda sin tensión",
        "correct": false,
        "why": "Error: detener la manivela no descarga el equipo; la carga sigue presente en los terminales."
      },
      {
        "text": "Tocar los terminales solo con una mano, porque así la corriente no atraviesa el cuerpo",
        "correct": false,
        "why": "Error: el módulo prohíbe tocar antes de la descarga; la precaución de una sola mano no elimina el riesgo."
      },
      {
        "text": "Medir de nuevo el aislamiento con el equipo energizado para confirmar la lectura anterior",
        "correct": false,
        "why": "Error: el aislamiento se mide con equipo y línea desconectados; energizado no se toca ni se mide."
      }
    ],
    "explanation": "Evalúa la secuencia de seguridad al terminar una medición de aislamiento: no tocar hasta completar la descarga de 2 a 3 minutos.",
    "source": "[F2·s29]"
  },
  {
    "id": "q3-1",
    "kind": "mc",
    "module": 3,
    "conceptIds": [
      "c3-6"
    ],
    "prompt": "Un asesor cita el MINIEV desde 28,800 CNY, pero la lista actual ronda 50,000 CNY. ¿Cuál lectura explica mejor la diferencia?",
    "options": [
      {
        "text": "Los 28,800 corresponden al Seagull de 305 km, que es el piso real del escalón urbano.",
        "correct": false,
        "why": "Confunde modelos: el Seagull parte de 69,800 CNY y los 28,800 son del MINIEV."
      },
      {
        "text": "El precio de entrada describe la gama completa, así que la unidad nueva cuesta 28,800 CNY.",
        "correct": false,
        "why": "Toma el precio de entrada por precio de lista y niega la subida documentada del MINIEV."
      },
      {
        "text": "28,800 fue el precio de lanzamiento y hoy ronda 50,000; la versión de entrada no describe toda la gama.",
        "correct": true,
        "why": "Acierta: el artículo registra el lanzamiento en 28,800 CNY y la subida a cerca de 50,000 CNY."
      },
      {
        "text": "La diferencia se debe a que el MINIEV pasó de híbrido enchufable a eléctrico puro.",
        "correct": false,
        "why": "Atribuye la subida a un cambio de química que el artículo no registra para el MINIEV."
      }
    ],
    "explanation": "Evalúa distinguir precio de entrada de precio de lista y reconocer su evolución. La respuesta correcta usa las tres versiones del MINIEV y su precio actual.",
    "source": "[F3·s17]"
  },
  {
    "id": "q3-2",
    "kind": "mc",
    "module": 3,
    "conceptIds": [
      "c3-4",
      "c3-1"
    ],
    "prompt": "Un cliente describe un L8 con unos 200 km eléctricos y cerca de 1,000 km totales. ¿En qué categoría del módulo se clasifica?",
    "options": [
      {
        "text": "BEV puro, porque sus 200 km eléctricos son la única fuente de tracción.",
        "correct": false,
        "why": "Confunde BEV con EREV: un BEV no declara 1,000 km totales con otro sistema de apoyo."
      },
      {
        "text": "PHEV, porque todo vehículo con 1,000 km totales es un híbrido enchufable.",
        "correct": false,
        "why": "Equipara PHEV con EREV e ignora que el 530e, PHEV de referencia, declara unos 110 km eléctricos."
      },
      {
        "text": "NEV, porque la etiqueta NEV designa exclusivamente a los eléctricos de autonomía extendida.",
        "correct": false,
        "why": "Reduce NEV a una sola química cuando la etiqueta agrupa BEV y PHEV."
      },
      {
        "text": "EREV, el eléctrico de autonomía extendida que declara ese par de cifras.",
        "correct": true,
        "why": "Acierta: el L8 y el M9 son EREV con unos 200 km eléctricos y 1,000 km totales."
      }
    ],
    "explanation": "Evalúa clasificar una arquitectura por sus cifras declaradas. El par 200 y 1,000 km corresponde al EREV del artículo.",
    "source": "[F30·s43] [F3·s15]"
  },
  {
    "id": "q3-3",
    "kind": "mc",
    "module": 3,
    "conceptIds": [
      "c3-5"
    ],
    "prompt": "Una ficha china declara 610 km y otra marca anuncia 500 km. Antes de concluir cuál ofrece más alcance, ¿qué dato hay que revisar?",
    "options": [
      {
        "text": "El ciclo de homologación declarado, porque las fichas chinas reportan autonomía CLTC.",
        "correct": true,
        "why": "Acierta: comparar cifras sin verificar el ciclo declarado es el error que el módulo advierte."
      },
      {
        "text": "La potencia del motor, porque define por sí sola la autonomía real del vehículo.",
        "correct": false,
        "why": "Confunde prestaciones con consumo: la potencia no sustituye el dato del ciclo de homologación."
      },
      {
        "text": "El precio de entrada, porque a mayor precio corresponde siempre mayor autonomía.",
        "correct": false,
        "why": "Supone una regla entre precio y autonomía que el artículo no sostiene en ningún escalón."
      },
      {
        "text": "El tiempo de carga de 6.5 h, porque ese valor fija los kilómetros disponibles.",
        "correct": false,
        "why": "Mezcla tiempo de carga con autonomía: son datos distintos de la ficha del MINIEV."
      }
    ],
    "explanation": "Evalúa comparar autonomías bajo el mismo ciclo. Las cifras del bZ3X son CLTC, así que exigir ese dato evita una comparación inválida.",
    "source": "[F3·s11]"
  },
  {
    "id": "q3-4",
    "kind": "mc",
    "module": 3,
    "conceptIds": [
      "c3-3",
      "c3-2"
    ],
    "prompt": "Un taller recibe un BMW 530e para servicio. El jefe pregunta si debe programar mantenimiento de motor de combustión. ¿Qué procede?",
    "options": [
      {
        "text": "No, porque sus 110 km eléctricos lo convierten en un BEV y los BEV no llevan motor térmico.",
        "correct": false,
        "why": "Confunde PHEV con BEV: la autonomía eléctrica parcial no elimina el motor de combustión."
      },
      {
        "text": "Sí, porque es un híbrido enchufable con motor de combustión, a diferencia de un BEV puro.",
        "correct": true,
        "why": "Acierta: el 530e es PHEV, así que conserva motor térmico además de sus 110 km eléctricos."
      },
      {
        "text": "No, porque un EREV solo usa generador y nunca requiere mantenimiento de combustión.",
        "correct": false,
        "why": "Mezcla EREV con BEV y añade una regla de servicio que el módulo no sostiene."
      },
      {
        "text": "Sí, pero solo si el cliente confirma que el auto es NEV y no un eléctrico.",
        "correct": false,
        "why": "Confunde la etiqueta NEV, que incluye al PHEV, con una condición de servicio inexistente."
      }
    ],
    "explanation": "Evalúa distinguir PHEV de BEV en la práctica del taller. El 530e conserva motor de combustión pese a declarar 110 km eléctricos.",
    "source": "[F3·s15] [F3·s02]"
  },
  {
    "id": "q3-5",
    "kind": "mc",
    "module": 3,
    "conceptIds": [
      "c3-1"
    ],
    "prompt": "En México, de 147,000 electrificados vendidos en 2025, el 76.5 % fueron HEV. ¿Qué conclusión se sostiene?",
    "options": [
      {
        "text": "El mercado mexicano ya es mayoritariamente BEV, porque 147,000 unidades son eléctricos puros.",
        "correct": false,
        "why": "Lee la electrificación como fenómeno BEV e ignora que el 76.5 % fueron HEV."
      },
      {
        "text": "La penetración de 9.4 % iguala a la china de 35.7 %, por el volumen de electrificados.",
        "correct": false,
        "why": "Confunde penetración con volumen: 9.4 % y 35.7 % son proporciones de mercado distintas."
      },
      {
        "text": "El país se electrifica por la puerta del híbrido, con el BEV en minoría dentro de ese total.",
        "correct": true,
        "why": "Acierta: el 76.5 % de HEV muestra que la electrificación mexicana no es un fenómeno BEV."
      },
      {
        "text": "Los 147,000 vehículos son NEV, porque la etiqueta NEV abarca todo vehículo electrificado.",
        "correct": false,
        "why": "Amplía NEV a todo electrificado, cuando la etiqueta agrupa BEV y PHEV."
      }
    ],
    "explanation": "Evalúa interpretar una proporción de mezcla tecnológica. El 76.5 % de HEV desmiente la lectura del mercado mexicano como fenómeno BEV.",
    "source": "[F1·s39]"
  },
  {
    "id": "q3-6",
    "kind": "case",
    "module": 3,
    "conceptIds": [
      "c3-6"
    ],
    "prompt": "Una mensajería de Puebla cubre rutas urbanas de 100 km diarios con recarga nocturna de 6.5 h y no requiere más de 100 km/h. Debe elegir la unidad de menor precio de entrada entre MINIEV, Seagull y Model Y.",
    "options": [
      {
        "text": "El Seagull, porque su precio de entrada de 69,800 CNY es menor que el del MINIEV.",
        "correct": false,
        "why": "Invierte la escalera: el MINIEV ronda hoy 50,000 CNY, por debajo del Seagull."
      },
      {
        "text": "El Model Y, porque sus 260,000 CNY garantizan que la ruta de 100 km se cubra sin recargar.",
        "correct": false,
        "why": "Paga capacidad y presupuesto que la ruta diaria no exige, sin mejorar la decisión de entrada."
      },
      {
        "text": "Un EREV como el L8, porque sus 1,000 km totales eliminan la necesidad de recargar cada noche.",
        "correct": false,
        "why": "Resuelve un problema que la flota no tiene y paga autonomía extendida innecesaria."
      },
      {
        "text": "El MINIEV, porque sus 120 a 170 km y su velocidad máxima de 100 km/h cubren la ruta y su entrada es la más barata.",
        "correct": true,
        "why": "Acierta: el uso urbano delimitado coincide con la autonomía y la velocidad máxima declaradas del MINIEV."
      }
    ],
    "explanation": "Evalúa decidir por uso y costo de entrada, no por prestaciones aisladas. La ruta urbana queda cubierta por el escalón más barato de la escalera.",
    "source": "[F3·s17] [F3·s06]"
  },
  {
    "id": "q4-1",
    "kind": "mc",
    "module": 4,
    "conceptIds": [
      "c4-1"
    ],
    "prompt": "En una carga doméstica, la red entrega 230 V de CA y la batería solo admite CC. ¿Qué bloque de la cadena realiza esa conversión antes de que la PDU reparta?",
    "options": [
      {
        "text": "El OBC, que convierte la CA de la red en CC para el paquete.",
        "correct": true,
        "why": "Es su función dentro de la cadena: acondiciona la corriente alterna de la red antes de la PDU."
      },
      {
        "text": "El DC/DC, que baja 400 V a 12 V para los auxiliares.",
        "correct": false,
        "why": "El DC/DC solo sostiene la red de 12 V; no convierte la CA de la red de carga."
      },
      {
        "text": "La MCU, que transforma la CC del paquete en CA trifásica.",
        "correct": false,
        "why": "La MCU hace lo contrario: pasa CC a CA trifásica para mover el motor de tracción."
      },
      {
        "text": "El BMS, que regula la corriente que entra a cada celda.",
        "correct": false,
        "why": "El BMS mide y protege celdas, pero no rectifica la corriente alterna de la red."
      }
    ],
    "explanation": "Evalúa el orden de la cadena de carga: el OBC rectifica la CA de la red y la PDU solo reparte la CC resultante.",
    "source": "[F30·s13] [F30·s17]"
  },
  {
    "id": "q4-2",
    "kind": "mc",
    "module": 4,
    "conceptIds": [
      "c4-2",
      "c4-4"
    ],
    "prompt": "Un diagrama muestra un bloque que reparte alta tensión, aloja fusibles y relés, vigila fugas a chasis y precarga el condensador del MCU. ¿Qué bloque es?",
    "options": [
      {
        "text": "La PDU.",
        "correct": true,
        "why": "Reúne esas cuatro funciones: reparto, protección, detección de fugas y precarga del MCU."
      },
      {
        "text": "El BMS.",
        "correct": false,
        "why": "El BMS mide celdas, calcula SOC y equilibra; no reparte alta tensión ni precarga el MCU."
      },
      {
        "text": "La VCU.",
        "correct": false,
        "why": "La VCU decide par y reparto de freno; no aloja fusibles ni relés de alta tensión."
      },
      {
        "text": "El OBC.",
        "correct": false,
        "why": "El OBC rectifica la CA de carga; no distribuye la alta tensión entre los bloques."
      }
    ],
    "explanation": "Evalúa la asignación de funciones por bloque: el reparto de alta tensión con protección, fugas y precarga es propio de la PDU.",
    "source": "[F30·s26] [F30·s12]"
  },
  {
    "id": "q4-3",
    "kind": "mc",
    "module": 4,
    "conceptIds": [
      "c4-3"
    ],
    "prompt": "El vehículo no tiene engranaje de reversa ni embrague. Para dar marcha atrás, ¿qué cambia la MCU en el puente trifásico?",
    "options": [
      {
        "text": "Invierte el orden de las fases que alimentan el motor.",
        "correct": true,
        "why": "Al invertir la secuencia de fases el motor gira en sentido contrario sin ningún engranaje."
      },
      {
        "text": "Reduce la tensión del paquete a la mitad.",
        "correct": false,
        "why": "Bajar la tensión solo reduce velocidad y par; no invierte el sentido de giro."
      },
      {
        "text": "Abre el reductor y cambia la relación de engranes.",
        "correct": false,
        "why": "El reductor es de relación fija y no se conmuta para retroceder."
      },
      {
        "text": "Conecta el motor a la red de 12 V auxiliar.",
        "correct": false,
        "why": "La red de 12 V alimenta tablero y relés; no puede mover el motor de tracción."
      }
    ],
    "explanation": "Evalúa la reversibilidad del motor y el papel de la MCU: el sentido de giro se invierte electrónicamente, sin mecánica añadida.",
    "source": "[F30·s18] [F30·s11]"
  },
  {
    "id": "q4-4",
    "kind": "mc",
    "module": 4,
    "conceptIds": [
      "c4-1",
      "c4-2"
    ],
    "prompt": "El paquete marca 400 V y el vehículo no enciende: tablero muerto y los relés principales no cierran. ¿Qué rama conviene revisar primero?",
    "options": [
      {
        "text": "El DC/DC y su salida de 12 V.",
        "correct": true,
        "why": "Sin 12 V nadie cierra los relés, aunque el paquete de alta tensión esté cargado."
      },
      {
        "text": "El OBC y su etapa de rectificación.",
        "correct": false,
        "why": "El OBC solo interviene durante la carga; el vehículo está detenido y sin red."
      },
      {
        "text": "El motor de tracción y su bobinado.",
        "correct": false,
        "why": "Un motor averiado no explica que falten 12 V en el tablero."
      },
      {
        "text": "El reductor y su lubricación.",
        "correct": false,
        "why": "El reductor es mecánico y no participa en el mando eléctrico de los relés."
      }
    ],
    "explanation": "Evalúa el diagnóstico por síntomas y la rama de 12 V: la PDU alimenta el DC/DC y sin esos 12 V no hay encendido.",
    "source": "[F30·s13] [F30·s48]"
  },
  {
    "id": "q4-5",
    "kind": "mc",
    "module": 4,
    "conceptIds": [
      "c4-4",
      "c4-5"
    ],
    "prompt": "En un descenso largo el paquete está al 92 % de SOC y la recuperación aparece cancelada. ¿Cuál es la causa?",
    "options": [
      {
        "text": "Por encima de 0,80 la batería no absorbe más carga.",
        "correct": true,
        "why": "El BMS cancela la recuperación porque el paquete ya está demasiado lleno para recibir corriente."
      },
      {
        "text": "A esa velocidad el motor no puede generar.",
        "correct": false,
        "why": "El motor genera mientras gire; el problema es la aceptación de carga, no la generación."
      },
      {
        "text": "El freno hidráulico anula el regenerativo.",
        "correct": false,
        "why": "Los dos frenos conviven coordinados; el hidráulico no cancela la recuperación por sí solo."
      },
      {
        "text": "La PDU desconecta el motor para proteger los IGBT.",
        "correct": false,
        "why": "La PDU no desconecta el motor por SOC alto; la limitación la fija el BMS."
      }
    ],
    "explanation": "Evalúa la tabla de recuperación según SOC: con el paquete lleno la energía de frenado no tiene destino y se cancela.",
    "source": "[F30·s32] [F30·s31]"
  },
  {
    "id": "q4-6",
    "kind": "case",
    "module": 4,
    "conceptIds": [
      "c4-6",
      "c4-1"
    ],
    "prompt": "Un cliente reclama que su BEV, declarado con 232 km de autonomía, rinde mucho menos en autopista a 120 km/h que en recorridos a 60 km/h. ¿Qué factor explica mejor esa caída?",
    "options": [
      {
        "text": "La resistencia aerodinámica, que a 120 km/h cuesta unas cuatro veces más que a 60.",
        "correct": true,
        "why": "La aerodinámica crece con el cuadrado de la velocidad y domina el consumo en autopista."
      },
      {
        "text": "El OBC, que entrega menos potencia cuando el auto circula.",
        "correct": false,
        "why": "El OBC solo carga desde la red; durante la marcha no alimenta el motor."
      },
      {
        "text": "El BMS, que reduce el SOC disponible a velocidades altas.",
        "correct": false,
        "why": "El BMS limita corriente por protección, pero no explica la diferencia entre 60 y 120 km/h."
      },
      {
        "text": "El reductor, que pierde eficiencia proporcional a la velocidad.",
        "correct": false,
        "why": "El reductor tiene rendimiento prácticamente estable; la caída la produce la aerodinámica."
      }
    ],
    "explanation": "Evalúa el análisis de las fuerzas de resistencia: la cifra declarada sale de un ciclo y la aerodinámica castiga la autopista.",
    "source": "[F30·s23] [F30·s24]"
  },
  {
    "id": "q5-1",
    "kind": "mc",
    "module": 5,
    "conceptIds": [
      "c5-1"
    ],
    "prompt": "Un banco de pruebas compara dos packs con la misma capacidad de 100 Ah: uno a 355 V y otro a 12 V. ¿Qué conclusión sobre su energía es correcta?",
    "options": [
      {
        "text": "El de 355 V guarda 35,5 kWh y el de 12 V solo 1,2 kWh, porque la energía depende también del voltaje.",
        "correct": true,
        "why": "Acierta: 100 Ah por 355 V dan 35,5 kWh, y la misma carga a 12 V rinde apenas 1,2 kWh."
      },
      {
        "text": "Ambos guardan la misma energía, porque los 100 Ah ya la definen por completo.",
        "correct": false,
        "why": "Error: confunde capacidad con energía; los Ah miden carga y la energía exige multiplicar por el voltaje."
      },
      {
        "text": "El de 12 V guarda más energía, porque su menor tensión permite entregar corriente durante más tiempo.",
        "correct": false,
        "why": "Error: a igual carga, bajar la tensión reduce la energía; la duración no aumenta por sí sola."
      },
      {
        "text": "No pueden compararse sin conocer el C-rate máximo de cada pack.",
        "correct": false,
        "why": "Error: el C-rate describe el régimen de corriente, no el contenido energético del pack."
      }
    ],
    "explanation": "Evalúa la distinción entre capacidad y energía: la misma carga rinde 35,5 kWh a 355 V pero solo 1,2 kWh a 12 V.",
    "source": "[F31·s15]"
  },
  {
    "id": "q5-2",
    "kind": "mc",
    "module": 5,
    "conceptIds": [
      "c5-2"
    ],
    "prompt": "Un pack de 50 Ah se descarga a 2C. ¿Qué corriente entrega y cuánto tarda teóricamente en vaciarse?",
    "options": [
      {
        "text": "100 A durante 30 minutos, porque 2C duplica la corriente nominal y reduce el tiempo a la mitad.",
        "correct": true,
        "why": "Acierta: la corriente es C-rate por capacidad, 2 por 50 igual a 100 A, y el tiempo es media hora."
      },
      {
        "text": "50 A durante 2 horas, porque el C-rate indica las horas que dura la descarga.",
        "correct": false,
        "why": "Error: invierte la relación; 2C no son dos horas, sino media hora con el doble de corriente."
      },
      {
        "text": "25 A durante 2 horas, porque 2C equivale a la mitad de la capacidad nominal.",
        "correct": false,
        "why": "Error: divide la capacidad en vez de multiplicarla; 25 A corresponden a 0,5C, no a 2C."
      },
      {
        "text": "100 A durante 1 hora, porque la carga del pack se conserva aunque suba la corriente.",
        "correct": false,
        "why": "Error: la carga se agota antes; a 100 A los 50 Ah duran media hora, no una hora."
      }
    ],
    "explanation": "Evalúa el uso operativo del C-rate: corriente igual a régimen por capacidad y tiempo igual al inverso del régimen.",
    "source": "[F31·s19]"
  },
  {
    "id": "q5-3",
    "kind": "mc",
    "module": 5,
    "conceptIds": [
      "c5-3",
      "c5-2"
    ],
    "prompt": "Se pide un pack de 350 V y 50 Ah con celdas de 3,7 V y 25 Ah. ¿Qué configuración cumple y por qué?",
    "options": [
      {
        "text": "95S2P, con 190 celdas, porque la serie se redondea hacia arriba y el paralelo completa la capacidad.",
        "correct": true,
        "why": "Acierta: 350 entre 3,7 da 94,6 y sube a 95; las dos ramas en paralelo llevan la capacidad a 50 Ah."
      },
      {
        "text": "94S2P, con 188 celdas, porque 94,6 se trunca al entero inferior en el cálculo de la serie.",
        "correct": false,
        "why": "Error: truncar deja el pack por debajo de la tensión pedida; la serie siempre se redondea hacia arriba."
      },
      {
        "text": "95S1P, con 95 celdas, porque la capacidad faltante se compensa subiendo el C-rate del pack.",
        "correct": false,
        "why": "Error: el C-rate no añade capacidad; sin la segunda rama el pack se queda en 25 Ah."
      },
      {
        "text": "48S2P, con 96 celdas, porque cada rama en paralelo reparte la mitad de la tensión total.",
        "correct": false,
        "why": "Error: confunde los papeles; el paralelo no divide tensión, la serie es la que suma tensión."
      }
    ],
    "explanation": "Evalúa el cálculo de Ns y Np: la serie se redondea hacia arriba para alcanzar la tensión y el paralelo fija la capacidad.",
    "source": "[F31·s34]"
  },
  {
    "id": "q5-4",
    "kind": "mc",
    "module": 5,
    "conceptIds": [
      "c5-4"
    ],
    "prompt": "Una celda del pack se calienta más rápido de lo que puede disipar y amenaza con contagiar a las vecinas. ¿Qué fenómeno es y cómo se contiene?",
    "options": [
      {
        "text": "Fuga térmica con propagación; se contiene con BMS, separadores y barreras térmicas entre celdas.",
        "correct": true,
        "why": "Acierta: identifica la fuga y su propagación, y las limita con gestión, separadores y barreras térmicas."
      },
      {
        "text": "Autodescarga acelerada; se corrige equilibrando la capacidad de las ramas en paralelo.",
        "correct": false,
        "why": "Error: la autodescarga es una pérdida lenta de carga, no calor autosostenido que contagia celdas."
      },
      {
        "text": "Efecto Peukert; se corrige bajando el C-rate hasta recuperar la capacidad útil.",
        "correct": false,
        "why": "Error: Peukert reduce la capacidad útil a alto régimen y no describe un calentamiento que se propaga."
      },
      {
        "text": "Caída de tensión por resistencia interna; se corrige aumentando la sección del cableado de potencia.",
        "correct": false,
        "why": "Error: esa caída explica la tensión terminal, no un calor que se propaga entre celdas vecinas."
      }
    ],
    "explanation": "Evalúa el diagnóstico de seguridad: la fuga térmica se contiene con BMS, separadores y barreras, no con ajustes de capacidad.",
    "source": "[F31·s27]"
  },
  {
    "id": "q5-5",
    "kind": "mc",
    "module": 5,
    "conceptIds": [
      "c5-5"
    ],
    "prompt": "Un proveedor ofrece 400 ciclos al 100 % de profundidad de descarga y otro 1 000 ciclos al 50 %. ¿Cómo se lee la comparación?",
    "options": [
      {
        "text": "Ambas cifras pueden describir la misma batería, porque la vida de ciclo solo se interpreta con su profundidad de descarga.",
        "correct": true,
        "why": "Acierta: el número de ciclos aislado no informa; debe leerse junto con la profundidad de descarga usada."
      },
      {
        "text": "El de 1 000 ciclos es mejor sin discusión, porque más ciclos siempre equivalen a más duración.",
        "correct": false,
        "why": "Error: compara cifras obtenidas con profundidades distintas, así que el número mayor no prueba más vida."
      },
      {
        "text": "El de 400 ciclos es mejor, porque descargar por completo aprovecha toda la capacidad instalada.",
        "correct": false,
        "why": "Error: aprovechar la capacidad no alarga la vida; la cifra debe juzgarse con su profundidad de descarga."
      },
      {
        "text": "Son equivalentes solo si ambos packs declaran la misma capacidad nominal en Ah.",
        "correct": false,
        "why": "Error: igualar los Ah no iguala el régimen de descarga; la comparación exige la misma profundidad."
      }
    ],
    "explanation": "Evalúa que la vida de ciclo no se cite sin DOD: 400 ciclos al 100 % puede equivaler a 1 000 al 50 %.",
    "source": "[F31·s26]"
  },
  {
    "id": "q5-6",
    "kind": "case",
    "module": 5,
    "conceptIds": [
      "c5-6",
      "c5-5"
    ],
    "prompt": "Una flota define dos vehículos: un turismo urbano que prioriza seguridad, costo y vida larga, y una berlina de largo alcance que necesita máxima energía por kilo. ¿Qué pareja de químicas conviene?",
    "options": [
      {
        "text": "LFP para el turismo urbano y NCM/NCA para la berlina de largo alcance.",
        "correct": true,
        "why": "Acierta: el LFP es seguro, barato y longevo, y el NCM/NCA aporta la máxima energía a costa de seguridad."
      },
      {
        "text": "LCO para el turismo urbano y LFP para la berlina, porque el LFP es el de mayor energía por kilo.",
        "correct": false,
        "why": "Error: el LCO es caro y poco seguro, y el LFP es justamente el de menor energía por kilo."
      },
      {
        "text": "NCM/NCA para el turismo urbano y LFP para la berlina, porque el níquel abarata el pack.",
        "correct": false,
        "why": "Error: la carrera del níquel gana energía pero exige más BMS; no prioriza costo ni vida larga."
      },
      {
        "text": "LMO para ambos, porque su tensión de 3 a 4 V cubre los dos usos sin degradarse.",
        "correct": false,
        "why": "Error: el LMO se degrada y no es la referencia para ninguno de los dos usos descritos."
      }
    ],
    "explanation": "Evalúa la decisión por tarea: el uso manda sobre el catálogo, con LFP para seguridad y vida y NCM/NCA para energía.",
    "source": "[F31·s65] [F31·s43]"
  },
  {
    "id": "q6-1",
    "kind": "mc",
    "module": 6,
    "conceptIds": [
      "c6-2",
      "c6-1"
    ],
    "prompt": "Un pack de tracción debe medir la tensión de cada celda con precisión, en una placa compacta y a costo razonable. ¿Qué método conviene adoptar?",
    "options": [
      {
        "text": "Un AFE por grupo de celdas, el estándar de la industria.",
        "correct": true,
        "why": "Integra la lectura de tensión por celda con precisión y ocupa poco, por eso es el estándar."
      },
      {
        "text": "Un ADC dedicado por celda, por ser la opción más económica.",
        "correct": false,
        "why": "El ADC por celda es preciso pero caro; el artículo lo describe como la alternativa costosa."
      },
      {
        "text": "Lectura en modo común, que mantiene el error constante.",
        "correct": false,
        "why": "El modo común es barato, pero su error crece y no se mantiene constante."
      },
      {
        "text": "Lectura diferencial con relés, que reduce el tamaño de placa.",
        "correct": false,
        "why": "La lectura diferencial con relés es precisa, pero exige una placa grande, no pequeña."
      }
    ],
    "explanation": "Evalúa la selección del método de lectura de tensión: el AFE es el estándar por su precisión integrada y su placa compacta.",
    "source": "[F35·s13] [F35·s17]"
  },
  {
    "id": "q6-2",
    "kind": "mc",
    "module": 6,
    "conceptIds": [
      "c6-3",
      "c6-1"
    ],
    "prompt": "Con 100 A de descarga, el shunt de 0,1 mΩ del pack entrega 10 mV y se calienta. ¿Qué conclusión técnica es correcta?",
    "options": [
      {
        "text": "La señal es pequeña y hay 1 W que evacuar; hace falta amplificar y refrigerar.",
        "correct": true,
        "why": "Con 100 A el shunt da solo 10 mV y disipa 1 W, así que se amplifica y se enfría."
      },
      {
        "text": "Con 100 A la caída debería ser 100 mV, así que el shunt está abierto.",
        "correct": false,
        "why": "Confunde la corriente con la caída: 0,1 mΩ por 100 A son 10 mV, no 100 mV."
      },
      {
        "text": "El shunt no disipa potencia porque solo mide tensión.",
        "correct": false,
        "why": "El shunt disipa 1 W por efecto Joule; su función es medir, no evitar la pérdida."
      },
      {
        "text": "Ese calor indica que el shunt está midiendo el SOC y no la corriente.",
        "correct": false,
        "why": "El shunt mide corriente por la caída I·R; el SOC se estima, no se mide con él."
      }
    ],
    "explanation": "Evalúa la interpretación de la medición por shunt: poca señal y disipación son consecuencias normales de su baja resistencia.",
    "source": "[F35·s18] [F35·s19]"
  },
  {
    "id": "q6-3",
    "kind": "mc",
    "module": 6,
    "conceptIds": [
      "c6-4",
      "c6-1"
    ],
    "prompt": "Tras varias horas de marcha, el SOC calculado por integración de corriente empieza a desviarse. El pack queda en reposo. ¿Qué corrección aplica el BMS?",
    "options": [
      {
        "text": "Recalcular con la tensión de circuito abierto, medida en reposo.",
        "correct": true,
        "why": "El OCV corrige la deriva del conteo de amperios-hora cuando el pack está en reposo."
      },
      {
        "text": "Repetir la integración de corriente con un intervalo más corto.",
        "correct": false,
        "why": "Integrar más seguido no elimina el desfase de la corriente ni la deriva acumulada."
      },
      {
        "text": "Leer la tensión de carga mientras el pack sigue entregando corriente.",
        "correct": false,
        "why": "La tensión de carga incluye la caída interna y no sustituye al OCV en reposo."
      },
      {
        "text": "Ajustar el SOC con la temperatura de los sensores NTC.",
        "correct": false,
        "why": "La temperatura influye en la celda, pero no es el método que corrige el SOC."
      }
    ],
    "explanation": "Evalúa el límite del coulomb counting: la deriva se corrige con OCV en reposo, no repitiendo la integral.",
    "source": "[F35·s44] [F35·s39]"
  },
  {
    "id": "q6-4",
    "kind": "mc",
    "module": 6,
    "conceptIds": [
      "c6-5",
      "c6-1"
    ],
    "prompt": "La flota nueva usa packs de producción. El jefe de taller propone añadir ecualización activa con capacitores para que el balanceo no desperdicie energía. ¿Qué le respondes?",
    "options": [
      {
        "text": "En producción domina la pasiva; la activa se reserva a reparación y gama alta.",
        "correct": true,
        "why": "La ecualización pasiva es la norma de producción y la activa queda para reparación o gama alta."
      },
      {
        "text": "La activa es la norma actual y la pasiva solo se usa en prototipos.",
        "correct": false,
        "why": "Invierte el dato: en producción domina la pasiva y la activa es la excepción."
      },
      {
        "text": "La pasiva transfiere energía entre celdas con capacitores e inductores.",
        "correct": false,
        "why": "La pasiva disipa el exceso en una resistencia; la que transfiere con capacitores es la activa."
      },
      {
        "text": "El balanceo elimina las diferencias de fábrica y las que causa la temperatura.",
        "correct": false,
        "why": "El balanceo compensa el desbalance, pero las diferencias nacen en fábrica y se amplifican con la temperatura."
      }
    ],
    "explanation": "Evalúa el criterio de selección entre balanceo pasivo y activo: en producción la pasiva es la norma y la activa se justifica solo en casos concretos.",
    "source": "[F35·s41] [F35·s34]"
  },
  {
    "id": "q6-5",
    "kind": "mc",
    "module": 6,
    "conceptIds": [
      "c6-6"
    ],
    "prompt": "Un técnico propone corregir el SOC cada milisegundo y abrir el contactor cuando el shunt marca una variación de 10 mV con 100 A. ¿Qué error comete?",
    "options": [
      {
        "text": "Confunde las escalas: el SOC se estima en horas y 10 mV es la señal normal del shunt.",
        "correct": true,
        "why": "Aplica la escala de protección a la estimación y toma como falla una caída normal del shunt."
      },
      {
        "text": "Ninguno: la protección y la estimación del SOC deben resolverse en milisegundos.",
        "correct": false,
        "why": "La estimación pertenece a la escala de horas; solo la protección trabaja en milisegundos."
      },
      {
        "text": "Solo falla en el SOC; abrir el contactor por 10 mV es una protección correcta.",
        "correct": false,
        "why": "Diez milivoltios es la lectura esperada del shunt a 100 A, no una falla que justifique abrir."
      },
      {
        "text": "Debe mover ambas decisiones a la escala de segundos, que es la del control.",
        "correct": false,
        "why": "La escala de segundos sirve para controlar; ni la protección ni la estimación viven ahí."
      }
    ],
    "explanation": "Evalúa el uso de los tres relojes: proteger, controlar y estimar tienen escalas distintas y mezclarlas produce decisiones erróneas.",
    "source": "[F36·s03] [F35·s19]"
  },
  {
    "id": "q6-6",
    "kind": "case",
    "module": 6,
    "conceptIds": [
      "c6-1",
      "c6-2"
    ],
    "prompt": "En un Prius, un técnico cuenta 14 puntos de tensión, dos módulos por punto y 3 sensores de temperatura. Al no hallar un sensor por celda, concluye que el BMS no puede vigilar el pack. ¿Cómo se interpreta el arreglo?",
    "options": [
      {
        "text": "El BMS mide por módulo y deduce el estado de las celdas; no requiere un sensor por celda.",
        "correct": true,
        "why": "El Prius mide por módulo con 14 puntos de tensión y el BMS infiere el resto de las celdas."
      },
      {
        "text": "Los 14 puntos son de temperatura y la tensión se toma con un solo sensor de corriente.",
        "correct": false,
        "why": "Confunde magnitudes: los 14 puntos son de tensión y la temperatura usa 3 sensores."
      },
      {
        "text": "Cada punto de tensión cubre una sola celda y las demás quedan sin vigilancia.",
        "correct": false,
        "why": "Cada punto cubre dos módulos, no una celda; por eso el conteo no coincide con las celdas."
      },
      {
        "text": "El AFE mide temperatura por celda y sustituye a los sensores del pack.",
        "correct": false,
        "why": "El AFE lee tensión por celda; la temperatura se toma con NTC u otros sensores dedicados."
      }
    ],
    "explanation": "Evalúa la inferencia del sensado por módulo: el BMS del Prius no tiene un sensor por celda y aun así vigila el pack.",
    "source": "[F35·s25] [F35·s22]"
  },
  {
    "id": "q7-1",
    "kind": "mc",
    "module": 7,
    "conceptIds": [
      "c7-2"
    ],
    "prompt": "En un BEV de plataforma de 800 V el multímetro marca 880 V en el bus de tracción. El alumno esperaba 800 V exactos. ¿Cómo se interpreta esa lectura?",
    "options": [
      {
        "text": "Como normal: el rango real va de 550 a 930 V y llega a 950 V.",
        "correct": true,
        "why": "La lectura cae dentro del rango real de trabajo; el valor nominal es un promedio, no una constante."
      },
      {
        "text": "Como falla del paquete, porque supera el nominal de 800 V.",
        "correct": false,
        "why": "Confunde el valor nominal con un límite: el rango real admite hasta 930 V y 950 V."
      },
      {
        "text": "Como error del multímetro, porque la AT nunca pasa de 800 V.",
        "correct": false,
        "why": "La alta tensión se define hasta 800 V, pero hay modelos que la superan con holgura."
      },
      {
        "text": "Como efecto de la carga rápida, que eleva el bus por encima de su diseño.",
        "correct": false,
        "why": "La carga rápida no eleva el bus fuera de rango; la lectura corresponde al nivel real de operación."
      }
    ],
    "explanation": "Evalúa la diferencia entre valor nominal y rango de operación: en la plataforma de 800 V la lectura de trabajo llega hasta 950 V.",
    "source": "[F38·s03] [F38·s10]"
  },
  {
    "id": "q7-2",
    "kind": "mc",
    "module": 7,
    "conceptIds": [
      "c7-6"
    ],
    "prompt": "Un técnico va a intervenir una plataforma de 800 V y solo dispone de guantes dieléctricos de 1000 V. ¿Qué decisión es correcta?",
    "options": [
      {
        "text": "Conseguir guantes de 1500 V, porque el margen exigido es de 1,5× el voltaje de trabajo.",
        "correct": true,
        "why": "El criterio de 1,5× aplicado a 800 V obliga a 1500 V, no a 1000 V."
      },
      {
        "text": "Usar los de 1000 V, porque ya superan los 800 V nominales del vehículo.",
        "correct": false,
        "why": "Superar el nominal no basta: el margen de 1,5× exige 1500 V para 800 V."
      },
      {
        "text": "Usar los de 1000 V y añadir una alfombra aislante de al menos 5 mm.",
        "correct": false,
        "why": "La alfombra complementa el PPE, pero no corrige un guante por debajo del margen."
      },
      {
        "text": "Trabajar sin guantes si el MSD ya fue retirado del pack.",
        "correct": false,
        "why": "El MSD no sustituye al PPE: pueden quedar condensadores cargados en MCU, OBC y PFC."
      }
    ],
    "explanation": "Evalúa la selección de PPE por margen: 400 V exige guantes de 1000 V y 800 V exige 1500 V, no el nominal del vehículo.",
    "source": "[F38·s18] [F38·s31]"
  },
  {
    "id": "q7-3",
    "kind": "mc",
    "module": 7,
    "conceptIds": [
      "c7-3"
    ],
    "prompt": "Tras sustituir un conector del mazo de AT, el vehículo no cierra los contactores y no aparece alarma de aislamiento. ¿Qué se revisa primero?",
    "options": [
      {
        "text": "El lazo de HVIL del conector, que corta la AT si no está íntegro.",
        "correct": true,
        "why": "El HVIL vigila la integridad del lazo y corta la alimentación cuando un conector queda desconectado."
      },
      {
        "text": "El monitoreo de aislamiento, que alarma por debajo de 100 Ω/V.",
        "correct": false,
        "why": "No hay alarma de aislamiento: ese sistema mide resistencia a masa, no la continuidad del lazo."
      },
      {
        "text": "El MSD, que debe retirarse para que los contactores cierren.",
        "correct": false,
        "why": "El MSD se retira para dejar el sistema seguro; con él fuera no hay cierre de AT."
      },
      {
        "text": "La batería de 12 V, que alimenta el motor de tracción.",
        "correct": false,
        "why": "La red de 12 V alimenta auxiliares y relés; no es la causa de un lazo HVIL abierto."
      }
    ],
    "explanation": "Evalúa la primera barrera del sistema: un conector mal encajado abre el lazo de HVIL y la AT no se energiza aunque no haya fuga.",
    "source": "[F38·s14] [F38·s15]"
  },
  {
    "id": "q7-4",
    "kind": "mc",
    "module": 7,
    "conceptIds": [
      "c7-4"
    ],
    "prompt": "Un BEV alerta por aislamiento después de una reparación, pero el mazo no muestra daño a la vista. ¿Cuál es la acción correcta?",
    "options": [
      {
        "text": "Medir la resistencia entre la alta tensión y la masa, porque el monitor alarma bajo 100 Ω/V.",
        "correct": true,
        "why": "El fallo de aislamiento no se ve: se cuantifica midiendo la resistencia entre AT y chasis."
      },
      {
        "text": "Sustituir el mazo completo, ya que la alarma descarta cualquier otra causa.",
        "correct": false,
        "why": "Cambiar piezas sin medir es azar: la alarma señala resistencia baja, no un mazo dañado."
      },
      {
        "text": "Ignorar la alerta si desaparece al reiniciar el vehículo.",
        "correct": false,
        "why": "Reiniciar no borra una fuga real; el monitor volverá a alarmar al repetir la medición."
      },
      {
        "text": "Revisar solo el HVIL, que es el sistema encargado de las fugas a masa.",
        "correct": false,
        "why": "El HVIL vigila la continuidad del lazo; las fugas a masa las vigila el monitoreo de aislamiento."
      }
    ],
    "explanation": "Evalúa el diagnóstico de aislamiento: la alarma por debajo de 100 Ω/V se confirma midiendo resistencia AT-masa, no observando el mazo.",
    "source": "[F38·s15]"
  },
  {
    "id": "q7-5",
    "kind": "mc",
    "module": 7,
    "conceptIds": [
      "c7-5"
    ],
    "prompt": "Un técnico retira el MSD, espera dos minutos y mide 150 V de CC en el bus. ¿Qué hace antes de tocar cualquier punto de AT?",
    "options": [
      {
        "text": "Esperar entre 5 y 10 min y verificar de nuevo por debajo de 60 V.",
        "correct": true,
        "why": "Los condensadores de MCU, OBC y PFC tardan ese tiempo en descargarse; 150 V sigue siendo peligroso."
      },
      {
        "text": "Tocar el bus, porque sin MSD ya no queda tensión peligrosa.",
        "correct": false,
        "why": "El MSD aísla el pack, pero los condensadores conservan carga y la medición lo demuestra."
      },
      {
        "text": "Reconectar el MSD para que el bus se descargue solo.",
        "correct": false,
        "why": "Reconectar el MSD devuelve energía al bus en lugar de descargarlo y agrava el riesgo."
      },
      {
        "text": "Esperar otros 30 segundos y medir únicamente entre positivo y negativo.",
        "correct": false,
        "why": "El tiempo es insuficiente y falta medir de cada polo a chasis antes de dar por seguro."
      }
    ],
    "explanation": "Evalúa la espera de descarga tras el corte: retirar el MSD no basta si el bus conserva carga por encima de 60 V CC.",
    "source": "[F38·s32] [F38·s31]"
  },
  {
    "id": "q7-6",
    "kind": "case",
    "module": 7,
    "conceptIds": [
      "c7-2",
      "c7-1"
    ],
    "prompt": "Un BEV carga a 800 V y su batería trabaja en ese nivel, pero el motor de tracción, el compresor de A/C y el DC/DC siguen en 400 V. El jefe de taller pide clasificar la arquitectura. ¿Cuál es?",
    "options": [
      {
        "text": "Solo batería a 800 V: la carga rápida va en AT y el resto de los componentes queda en 400 V.",
        "correct": true,
        "why": "La arquitectura de solo batería reserva los 800 V al pack y mantiene motor y auxiliares en 400 V."
      },
      {
        "text": "800 V global, porque la batería y el motor comparten el nivel de tracción.",
        "correct": false,
        "why": "La global lleva motor, A/C y DC/DC a 800 V; aquí esos tres siguen en 400 V."
      },
      {
        "text": "Medio 800 V, porque solo los componentes clave subieron de nivel.",
        "correct": false,
        "why": "En la medio 800 V el motor y el control también suben; aquí el motor sigue en 400 V."
      },
      {
        "text": "Plataforma de 400 V, porque el motor y los auxiliares trabajan en 400 V.",
        "correct": false,
        "why": "La batería de 800 V con carga rápida descarta clasificarla como plataforma de 400 V."
      }
    ],
    "explanation": "Evalúa la clasificación de arquitecturas: la variante se define por qué componentes suben a 800 V y cuáles permanecen en 400 V.",
    "source": "[F38·s04] [F38·s03]"
  },
  {
    "id": "q8-1",
    "kind": "mc",
    "module": 8,
    "conceptIds": [
      "c8-1",
      "c8-2"
    ],
    "prompt": "Un módulo Audi e-tron es 3S4P y el pack encadena 36 módulos iguales. Al dimensionar el balanceo, ¿cuántas resistencias debe prever el técnico en total y por qué?",
    "options": [
      {
        "text": "108, porque hay 36 módulos de 3 grupos en serie y los paralelos no se cuentan.",
        "correct": true,
        "why": "Tres grupos en serie por módulo por 36 módulos dan 108 ramas; el 4P solo comparte nodo."
      },
      {
        "text": "432, porque se multiplican los 36 módulos por 3 series y por 4 paralelos.",
        "correct": false,
        "why": "Multiplicar por los paralelos infla la cuenta: los grupos 4P se autoequilibran y no llevan rama."
      },
      {
        "text": "144, tomando una rama por cada celda paralela de los 36 módulos.",
        "correct": false,
        "why": "Una rama por celda paralela duplica trabajo inútil; el 4P se equilibra solo en su nodo."
      },
      {
        "text": "36, porque se instala una resistencia por módulo del pack.",
        "correct": false,
        "why": "Una por módulo ignora que cada módulo tiene tres grupos en serie que se ecualizan por separado."
      }
    ],
    "explanation": "Evalúa la regla S: el número de resistencias iguala los grupos en serie, aquí 3 por módulo por 36 módulos, sin contar los paralelos.",
    "source": "[F40·s01] [F40·s02]"
  },
  {
    "id": "q8-2",
    "kind": "mc",
    "module": 8,
    "conceptIds": [
      "c8-3",
      "c8-4"
    ],
    "prompt": "Un taller debe igualar 1 Ah de desequilibrio en un pack de 108 grupos y dispone de minutos, no de una noche entera. ¿Qué solución encaja con los datos del módulo?",
    "options": [
      {
        "text": "Balanceo activo, con 1-10 A y resolución en minutos entre los grupos.",
        "correct": true,
        "why": "Con corrientes de 1 a 10 A el activo resuelve en minutos lo que el pasivo tarda horas."
      },
      {
        "text": "Balanceo pasivo con 47 mA, que iguala 1 Ah en unas 21 h.",
        "correct": false,
        "why": "Es justo lo contrario: 21 h de espera incumplen el requisito de minutos del taller."
      },
      {
        "text": "Balanceo pasivo con 50-200 mA y más resistencias en paralelo.",
        "correct": false,
        "why": "Más ramas descargan más rápido pero siguen solo descargando, sin transferir energía entre grupos."
      },
      {
        "text": "Balanceo activo, que cuesta de 3 a 10 veces menos que el pasivo.",
        "correct": false,
        "why": "El activo cuesta de 3 a 10 veces más, no menos; el dato está invertido en la opción."
      }
    ],
    "explanation": "Evalúa la elección entre pasivo y activo por corriente y tiempo: el activo opera en amperios y resuelve en minutos.",
    "source": "[F40·s02]"
  },
  {
    "id": "q8-3",
    "kind": "mc",
    "module": 8,
    "conceptIds": [
      "c8-3"
    ],
    "prompt": "Con 100 mA por rama sobre 68 Ω cada resistencia disipa 0,68 W, y el pack tiene 108 ramas activas a la vez sin ventilación propia. ¿Qué consecuencia debe anticipar el técnico?",
    "options": [
      {
        "text": "Cerca de 73 W de calor dentro del pack, que no tiene ventilación propia.",
        "correct": true,
        "why": "Sumar 0,68 W en 108 ramas da unos 73 W que calientan el pack sin disipación adicional."
      },
      {
        "text": "0,68 W en total, porque las ramas comparten la misma corriente.",
        "correct": false,
        "why": "El cálculo por rama no se reparte: cada una disipa su propia potencia y el total se suma."
      },
      {
        "text": "Ningún calor relevante, porque el pasivo tiene 80-90 % de eficiencia.",
        "correct": false,
        "why": "Esa eficiencia es del activo; el pasivo convierte todo el exceso en calor, con eficiencia del 0 %."
      },
      {
        "text": "Unos 73 W que el BMS disipa abriendo los MOS de cada rama.",
        "correct": false,
        "why": "Abrir los MOS corta la descarga, pero no evacua el calor ya generado dentro del pack."
      }
    ],
    "explanation": "Evalúa el cálculo de potencia disipada y su efecto térmico: el pasivo convierte el exceso en calor acumulado.",
    "source": "[F40·s02]"
  },
  {
    "id": "q8-4",
    "kind": "mc",
    "module": 8,
    "conceptIds": [
      "c8-6"
    ],
    "prompt": "En un pack LFP el BMS muestra diferencias de 8 mV entre grupos. ¿Por qué el módulo exige una precisión de ±1-2 mV en la adquisición?",
    "options": [
      {
        "text": "Porque en la meseta plana del LFP un 10 % de SOC cabe en 10-20 mV y 5 mV ya confunden.",
        "correct": true,
        "why": "Con la meseta plana, un error de 5 mV puede ocultar un desequilibrio real o inventar uno."
      },
      {
        "text": "Porque el AFE debe medir también la corriente de 1-10 A del balanceo activo.",
        "correct": false,
        "why": "El AFE mide tensión de grupo, no corriente; la cifra de amperios pertenece al balanceo activo."
      },
      {
        "text": "Porque el aislamiento galvánico de 2,5 kV introduce ese error de lectura.",
        "correct": false,
        "why": "El aislamiento protege entre alta y baja tensión; la precisión depende del canal de medición."
      },
      {
        "text": "Porque el muestreo de 1 a 10 Hz obliga a promediar y perder resolución.",
        "correct": false,
        "why": "El muestreo fija la frecuencia de lectura; la precisión exigida es un requisito aparte del AFE."
      }
    ],
    "explanation": "Evalúa por qué importa la precisión del AFE: en LFP la curva es plana y pocos milivoltios cambian el diagnóstico.",
    "source": "[F40·s02]"
  },
  {
    "id": "q8-5",
    "kind": "mc",
    "module": 8,
    "conceptIds": [
      "c8-5",
      "c8-6"
    ],
    "prompt": "Un grupo reporta siempre el mismo valor fijo, incluso al cargar, mientras el resto cambia con normalidad. ¿Qué falla describe el módulo para ese síntoma?",
    "options": [
      {
        "text": "Un canal de medición muerto, que entrega valor fijo o 0 V al BMS.",
        "correct": true,
        "why": "El módulo describe esa firma como medición muerta: el canal no sigue la tensión real del grupo."
      },
      {
        "text": "Una celda agotada del grupo, que ya no acepta carga.",
        "correct": false,
        "why": "Una celda agotada baja su tensión y varía; un valor fijo apunta al canal, no a la celda."
      },
      {
        "text": "Una resistencia de balanceo abierta en ese grupo.",
        "correct": false,
        "why": "La resistencia abierta deja de descargar y el grupo queda alto, pero la lectura seguiría variando."
      },
      {
        "text": "Un MOS en corto, que descarga el grupo de forma permanente.",
        "correct": false,
        "why": "El MOS en corto descarga sin control y el grupo baja de verdad, no se congela en un valor."
      }
    ],
    "explanation": "Evalúa el diagnóstico diferencial: una lectura fija identifica el canal de medición, no una celda deteriorada.",
    "source": "[F40·s02]"
  },
  {
    "id": "q8-6",
    "kind": "case",
    "module": 8,
    "conceptIds": [
      "c8-5",
      "c8-3"
    ],
    "prompt": "Un pack de 36 módulos 3S4P queda 12 h enchufado al 100 %. Al volver a medir, el ΔV sigue alto y un solo grupo aparece más bajo que los demás, con su rama caliente. ¿Qué conclusión y acción corresponden?",
    "options": [
      {
        "text": "Hay una rama en corto en ese grupo; se revisa esa rama antes de culpar a la celda.",
        "correct": true,
        "why": "El módulo asocia un grupo que baja solo durante la ventana con una rama en corto."
      },
      {
        "text": "El balanceo no está actuando, porque el ΔV no bajó tras la ventana.",
        "correct": false,
        "why": "Un grupo que baja solo sí indica actuación; el ΔV alto se debe al desequilibrio que esa rama provoca."
      },
      {
        "text": "La celda de ese grupo está agotada y hay que sustituir el módulo completo.",
        "correct": false,
        "why": "Sin prueba de capacidad no se declara celda agotada; el dato de la rama caliente apunta al corto."
      },
      {
        "text": "El pasivo inyectó energía de más en ese grupo y lo desequilibró.",
        "correct": false,
        "why": "El pasivo solo descarga; no puede inyectar energía a un grupo ni desequilibrarlo por exceso."
      }
    ],
    "explanation": "Evalúa el protocolo de 12 h y la lectura del ΔV: un grupo que baja solo delata una rama en corto, no una celda agotada.",
    "source": "[F40·s02]"
  },
  {
    "id": "q9-1",
    "kind": "mc",
    "module": 9,
    "conceptIds": [
      "c9-2"
    ],
    "prompt": "Una empresa de la CDMX registra un cuadriciclo eléctrico de 200 kg que alcanza 45 km/h. ¿Qué instrumento y distintivo le corresponden según el reglamento capitalino?",
    "options": [
      {
        "text": "VEMEPE con placa tipo B, porque supera 25 km/h y 35 kg sin pasar de 350 kg.",
        "correct": true,
        "why": "El VEMEPE cubre motorizados de más de 25 km/h y 35 kg, y la placa tipo B va de 35 a 350 kg."
      },
      {
        "text": "Placa tipo A, porque todo cuadriciclo ligero se registra con esa categoría.",
        "correct": false,
        "why": "La placa tipo A corresponde a menos de 35 kg y este vehículo pesa 200 kg, así que no aplica."
      },
      {
        "text": "NOM-194-SE-2021, porque la norma cubre vehículos ligeros nuevos desde 200 kg.",
        "correct": false,
        "why": "La NOM-194 empieza en 400 kg de peso bruto vehicular, umbral que este cuadriciclo de 200 kg no alcanza."
      },
      {
        "text": "Ningún registro, porque los LSEV no tienen categoría vehicular en la CDMX.",
        "correct": false,
        "why": "El reglamento capitalino sí clasifica a estos motorizados como VEMEPE, con placas tipo A o tipo B."
      }
    ],
    "explanation": "Evalúa el reparto de instrumentos por peso y velocidad. El vehículo supera los umbrales del VEMEPE y cae en el rango de placa tipo B, de 35 a 350 kg.",
    "source": "[F18·p01]"
  },
  {
    "id": "q9-2",
    "kind": "mc",
    "module": 9,
    "conceptIds": [
      "c9-4"
    ],
    "prompt": "Un funcionario presenta la LGMSV como la base legal de la electromovilidad en México. ¿Cómo se rebate esa afirmación con lo que dice el artículo?",
    "options": [
      {
        "text": "La ley es de seguridad vial y el término electromovilidad no aparece en su texto.",
        "correct": true,
        "why": "La LGMSV se ordena por seguridad vial y solo usa eléctrico como calificativo, sin regular la electromovilidad."
      },
      {
        "text": "La ley menciona la electromovilidad solo en sus definiciones, sin obligaciones.",
        "correct": false,
        "why": "El artículo precisa que el término no aparece en el texto; eléctrico solo califica definiciones, no es lo mismo."
      },
      {
        "text": "La ley fija el umbral de 350 kg del VEMEPE y por eso regula al LSEV.",
        "correct": false,
        "why": "El umbral de 350 kg pertenece al reglamento de la CDMX, no a la LGMSV, que usa 25 km/h y 35 kg."
      },
      {
        "text": "La ley excluye a los vehículos de más de 25 km/h, que quedan sin regulación.",
        "correct": false,
        "why": "La LGMSV usa 25 km/h y 35 kg como frontera de motorización, no como exclusión de vehículos rápidos."
      }
    ],
    "explanation": "Distingue el alcance real de la LGMSV frente a la electromovilidad. La ley regula seguridad vial, no menciona el término y se ordena por el umbral de 25 km/h y 35 kg.",
    "source": "[F19·p08] [F19·p21]"
  },
  {
    "id": "q9-3",
    "kind": "mc",
    "module": 9,
    "conceptIds": [
      "c9-4",
      "c9-2"
    ],
    "prompt": "Un triciclo eléctrico de reparto alcanza 20 km/h y pesa 30 kg. Frente al umbral de la LGMSV, ¿cómo debe clasificarse?",
    "options": [
      {
        "text": "Vehículo no motorizado, porque no supera los 25 km/h ni los 35 kg del umbral.",
        "correct": true,
        "why": "La frontera exige superar ambos valores; con 20 km/h y 30 kg el triciclo queda del lado no motorizado."
      },
      {
        "text": "Vehículo motorizado, porque cualquier triciclo con motor eléctrico lo es.",
        "correct": false,
        "why": "El criterio es el umbral de velocidad y peso, no la presencia de un motor eléctrico ni el tipo de carrocería."
      },
      {
        "text": "VEMEPE, porque todo vehículo eléctrico ligero entra en esa categoría.",
        "correct": false,
        "why": "El VEMEPE exige superar 25 km/h y 35 kg, y además es una regla local de la CDMX, no de todo el país."
      },
      {
        "text": "Vehículo motorizado, porque sus 30 kg ya superan el límite de 35 kg.",
        "correct": false,
        "why": "Confunde la comparación: 30 kg está por debajo de 35 kg, así que no cruza el umbral de peso."
      }
    ],
    "explanation": "Comprueba el umbral de motorización que fija la LGMSV. El triciclo no supera ni 25 km/h ni 35 kg, así que no cruza la frontera hacia lo motorizado.",
    "source": "[F19·p21]"
  },
  {
    "id": "q9-4",
    "kind": "mc",
    "module": 9,
    "conceptIds": [
      "c9-6"
    ],
    "prompt": "Zhidou alcanzó 87 % de cuota en 2015 y quebró en 2019, cuando el subsidio dejó de cubrir a los vehículos de menos de 150 km. ¿Qué lectura conviene a un fabricante de LSEV?",
    "options": [
      {
        "text": "La cuota alta no protege si el producto no evoluciona y la regla de subsidio cambia.",
        "correct": true,
        "why": "El caso muestra que el apoyo externo sostiene la venta solo mientras dura y no financia la siguiente generación."
      },
      {
        "text": "Una cuota superior al 60 % basta para conservar el mercado tras retirar el subsidio.",
        "correct": false,
        "why": "La cuota de Zhidou era alta y aun así quebró; el artículo atribuye el fracaso al descuido tecnológico."
      },
      {
        "text": "La quiebra se explica porque el subsidio se retiró a los vehículos de más de 150 km.",
        "correct": false,
        "why": "Invierte la regla: en 2018 se retiró el subsidio a los vehículos con autonomía inferior a 150 km."
      },
      {
        "text": "El segmento se hundió por falta de infraestructura de carga, no por el producto.",
        "correct": false,
        "why": "El artículo atribuye el desenlace al descuido de la actualización tecnológica y al cambio de la regla de subsidio."
      }
    ],
    "explanation": "Evalúa la lección del caso Zhidou sobre cuota y subsidio. La respuesta correcta vincula la cuota alta con el descuido de la actualización tecnológica.",
    "source": "[F39·s07]"
  },
  {
    "id": "q9-5",
    "kind": "mc",
    "module": 9,
    "conceptIds": [
      "c9-1"
    ],
    "prompt": "Un estudiante describe el LSEV como un auto urbano pequeño de dos plazas. ¿Qué conjunto de vehículos del artículo contradice mejor esa idea?",
    "options": [
      {
        "text": "Triciclos, carritos de golf, pickups agrícolas, vehículos mineros y barredoras.",
        "correct": true,
        "why": "El segmento se define por el uso y abarca reparto urbano, turismo, campo y mina, no solo autos pequeños."
      },
      {
        "text": "Solo cuadriciclos de baja velocidad de 400 a 3 857 kg de peso bruto.",
        "correct": false,
        "why": "Ese rango es el alcance de la NOM-194 y deja fuera triciclos, carritos de golf y barredoras."
      },
      {
        "text": "Únicamente vehículos turísticos y autos de dos plazas con placa tipo B.",
        "correct": false,
        "why": "La placa tipo B es un distintivo de la CDMX; el segmento incluye además campo, mina y barredoras."
      },
      {
        "text": "Vehículos no motorizados de menos de 25 km/h y 35 kg de peso.",
        "correct": false,
        "why": "Ese es el umbral de la LGMSV para lo no motorizado, no la lista de vehículos que forman el LSEV."
      }
    ],
    "explanation": "Verifica que el LSEV se define por el uso y no por el tamaño. La lista correcta reúne triciclos, carritos de golf, pickups agrícolas, vehículos mineros y barredoras.",
    "source": "[F39·s16]"
  },
  {
    "id": "q9-6",
    "kind": "case",
    "module": 9,
    "conceptIds": [
      "c9-2",
      "c9-5"
    ],
    "prompt": "Una empresa de Puebla compra una pickup agrícola eléctrica de 380 kg de peso bruto vehicular y sin placas de la CDMX. Antes de matricularla, pregunta qué norma de seguridad vehicular le aplica.",
    "options": [
      {
        "text": "Queda en la franja sin norma, porque el VEMEPE termina en 350 kg y la NOM-194 empieza en 400 kg.",
        "correct": true,
        "why": "Los 380 kg caen en la franja de 350 a 400 kg que ningún instrumento cubre técnicamente."
      },
      {
        "text": "El reglamento de la CDMX, porque el VEMEPE admite vehículos de hasta 350 kg.",
        "correct": false,
        "why": "El VEMEPE es una regla local de la CDMX y además su tope de 350 kg queda por debajo de 380 kg."
      },
      {
        "text": "La NOM-194-SE-2021, porque toda pickup agrícola nueva entra en su alcance desde 350 kg.",
        "correct": false,
        "why": "La NOM-194 arranca en 400 kg de peso bruto vehicular, así que no alcanza a un vehículo de 380 kg."
      },
      {
        "text": "La LGMSV, porque fija el umbral de 25 km/h y 35 kg para clasificar el vehículo.",
        "correct": false,
        "why": "La LGMSV regula seguridad vial y su umbral de motorización no sustituye una norma de seguridad vehicular."
      }
    ],
    "explanation": "Aplica la lectura conjunta de los dos instrumentos por peso. Con 380 kg el vehículo queda en la franja que ninguno cubre, entre 350 y 400 kg.",
    "source": "[F18·p01] [F20·p01]"
  },
  {
    "id": "q10-1",
    "kind": "mc",
    "module": 10,
    "conceptIds": [
      "c10-1",
      "c10-2"
    ],
    "prompt": "En 2025 México vendió 147,000 vehículos electrificados con 9.4 % de penetración y 21,000 unidades BEV. Una agencia afirma que la electrificación mexicana es mayoritariamente eléctrica pura. ¿Qué muestra la mezcla?",
    "options": [
      {
        "text": "Que el 76.5 % fueron HEV: la penetración crece por la puerta híbrida, no por el BEV.",
        "correct": true,
        "why": "El 76.5 % de las ventas electrificadas de 2025 fueron HEV frente a 14.3 % de BEV."
      },
      {
        "text": "Que el BEV domina, con el 76.5 % de las ventas electrificadas del año.",
        "correct": false,
        "why": "Invierte la mezcla: el 14.3 % corresponde al BEV y el 76.5 % al HEV."
      },
      {
        "text": "Que la penetración de 9.4 % ya iguala el nivel global del mercado.",
        "correct": false,
        "why": "Confunde escalas: 9.4 % local queda por debajo del más de 15 % global de 2023."
      },
      {
        "text": "Que los 13,700 PHEV superan en volumen a los híbridos no enchufables.",
        "correct": false,
        "why": "Compara mal: los PHEV son 13,700 unidades, muy por debajo de las 112,400 HEV."
      }
    ],
    "explanation": "Evalúa la lectura de la mezcla: en 2025 el mercado mexicano creció por el HEV y no por el BEV, aunque todo se contabilice como electrificado.",
    "source": "[F1·s39]"
  },
  {
    "id": "q10-2",
    "kind": "mc",
    "module": 10,
    "conceptIds": [
      "c10-1"
    ],
    "prompt": "Un reporte de 2025 afirma cerca de 80,000 NEV de BYD y 70 % de cuota BEV, mientras el mismo año el mercado registra 21,000 BEV. ¿Cómo procede el analista?",
    "options": [
      {
        "text": "Registrar el dato y marcarlo como no verificable, porque no cierra con las 21,000 unidades BEV.",
        "correct": true,
        "why": "El artículo pide registrar y marcar como no verificable la cifra que contradice el total BEV reportado."
      },
      {
        "text": "Publicarlo como cuota oficial, ya que el reporte lo atribuye al año 2025.",
        "correct": false,
        "why": "Reportar no equivale a verificar: la cifra contradice las 21,000 unidades BEV del mercado."
      },
      {
        "text": "Sumar las 80,000 a las 21,000 para estimar el parque BEV nacional.",
        "correct": false,
        "why": "Sumar cifras incompatibles infla el parque; una es de marca y otra del mercado total."
      },
      {
        "text": "Descartar las 21,000 unidades porque proceden del reporte de mercado.",
        "correct": false,
        "why": "Descarta el dato consistente y conserva el inconsistente, justo lo contrario de lo indicado."
      }
    ],
    "explanation": "Evalúa el control de calidad del dato: una cifra que no cierra contra el total del mercado se registra y se advierte, no se usa como firme.",
    "source": "[F1·s39]"
  },
  {
    "id": "q10-3",
    "kind": "mc",
    "module": 10,
    "conceptIds": [
      "c10-3"
    ],
    "prompt": "Un vehículo urbano de 30 km/h y 40 kg se ofrece como no motorizado para evitar el registro. Con los umbrales de la ley de seguridad vial, ¿cómo se clasifica y qué exige?",
    "options": [
      {
        "text": "Motorizado: supera los 25 km/h y los 35 kg, aunque la ley no exija nada de batería.",
        "correct": true,
        "why": "Rebasa ambos umbrales de la ley; su eje es de tránsito y no toca la batería."
      },
      {
        "text": "No motorizado, porque sus 40 kg quedan por debajo del límite de peso.",
        "correct": false,
        "why": "El límite es 35 kg: con 40 kg ya supera el umbral que separa ambos regímenes."
      },
      {
        "text": "No motorizado, porque circular a 30 km/h es una velocidad baja.",
        "correct": false,
        "why": "El umbral es 25 km/h; circular a 30 km/h lo coloca del lado motorizado."
      },
      {
        "text": "Motorizado, y la ley lo obliga a certificar batería y reciclaje.",
        "correct": false,
        "why": "Acierta la clasificación pero inventa obligaciones: la ley no regula batería ni reciclaje."
      }
    ],
    "explanation": "Evalúa el uso de los umbrales de 25 km/h y 35 kg y el límite material de la ley: ordena el tránsito, no la seguridad del producto.",
    "source": "[F19·p21] [F19·p08]"
  },
  {
    "id": "q10-4",
    "kind": "mc",
    "module": 10,
    "conceptIds": [
      "c10-4"
    ],
    "prompt": "Un comprador exige el certificado de batería de la NOM-194-SE-2021 antes de importar un vehículo ligero nuevo de 2,000 kg. ¿Qué responde el técnico?",
    "options": [
      {
        "text": "Que la NOM cubre dispositivos de seguridad de 400 a 3 857 kg y no regula batería, carga ni reciclaje.",
        "correct": true,
        "why": "La norma remite a UNECE y FMVSS y deja fuera batería, carga, autonomía y reciclaje."
      },
      {
        "text": "Que la NOM certifica la batería, porque el vehículo entra en su rango de peso.",
        "correct": false,
        "why": "Confunde el rango de peso con el alcance: entrar en peso no añade batería a la norma."
      },
      {
        "text": "Que la NOM mide la autonomía y el consumo del vehículo en ciclo oficial.",
        "correct": false,
        "why": "La autonomía queda explícitamente fuera del alcance de la NOM-194."
      },
      {
        "text": "Que la NOM solo aplica a vehículos de menos de 400 kg de peso bruto.",
        "correct": false,
        "why": "Invierte el rango: la norma aplica desde 400 kg, no por debajo de ese peso."
      }
    ],
    "explanation": "Evalúa el alcance real de la NOM-194: su universo va de 400 a 3 857 kg y su materia son dispositivos de seguridad, no el sistema de energía.",
    "source": "[F20·p01]"
  },
  {
    "id": "q10-5",
    "kind": "mc",
    "module": 10,
    "conceptIds": [
      "c10-6"
    ],
    "prompt": "El comité del ITZ propone un módulo NEV de 26 créditos en octavo y noveno semestre y anuncia que sus egresados podrán homologar vehículos. ¿Qué debe corregir el diseñador curricular?",
    "options": [
      {
        "text": "El alcance: el módulo forma especialistas y entrega prototipo a escala o banco de pruebas, no homologa.",
        "correct": true,
        "why": "Los 26 créditos caben en el rango de 25 a 35, pero el alcance no incluye homologar."
      },
      {
        "text": "El número de créditos: 26 excede el rango oficial de 25 a 35 de la especialidad.",
        "correct": false,
        "why": "26 sí cae dentro del rango: el error está en el alcance, no en los créditos."
      },
      {
        "text": "El semestre: el módulo debe ubicarse antes del octavo para ser transversal.",
        "correct": false,
        "why": "El artículo lo sitúa entre octavo y noveno; el problema declarado es otro."
      },
      {
        "text": "La idea de especialidad: las tres carreras del ITZ ya son especialidades NEV.",
        "correct": false,
        "why": "Son habilitadoras, no especialidades: ninguna estudia el vehículo eléctrico como objeto."
      }
    ],
    "explanation": "Evalúa la distinción entre formar especialistas y homologar un vehículo, y el encaje del módulo en el rango oficial de créditos.",
    "source": "[F21·p14] [F22·p01]"
  },
  {
    "id": "q10-6",
    "kind": "case",
    "module": 10,
    "conceptIds": [
      "c10-4",
      "c10-5"
    ],
    "prompt": "Un distribuidor de Puebla quiere vender un vehículo ligero nuevo de 380 kg de peso bruto, pero duda entre la NOM y el reglamento capitalino para revisar su seguridad. ¿Qué instrumento lo cubre y qué responde el técnico?",
    "options": [
      {
        "text": "Ninguno: queda entre los 350 kg del reglamento capitalino y los 400 kg de la NOM, sin norma técnica de seguridad.",
        "correct": true,
        "why": "Entre 350 y 400 kg no hay norma técnica; además el reglamento es solo de la CDMX."
      },
      {
        "text": "La NOM-194, porque aplica a todo vehículo ligero nuevo que se comercialice.",
        "correct": false,
        "why": "La NOM arranca en 400 kg y este vehículo queda por debajo de ese umbral."
      },
      {
        "text": "El reglamento VEMEPE, con placa tipo A y licencia A1 para circular.",
        "correct": false,
        "why": "Ese reglamento rige en la CDMX y su universo llega a 350 kg, no a 380 kg."
      },
      {
        "text": "La ley de seguridad vial, que exige revisión de batería antes de la venta.",
        "correct": false,
        "why": "La ley ordena tránsito y no exige inspección ni certificación de batería."
      }
    ],
    "explanation": "Evalúa el hueco normativo entre 350 y 400 kg y el alcance territorial del reglamento capitalino, que no rige en Puebla.",
    "source": "[F18·p01] [F20·p01]"
  }
];
