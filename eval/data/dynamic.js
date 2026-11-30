/**
 * Evaluación de Electromovilidad · Preguntas dinámicas
 * ---------------------------------------------------------------------------
 * Cada plantilla genera una pregunta con datos distintos en cada intento.
 * El motor le pasa un PRNG sembrado (mulberry32) para que el intento sea
 * reproducible y el mismo estudiante no reciba dos veces los mismos valores.
 *
 * Contrato de build(rng):
 *   { prompt, options: [{text, correct, why}], explanation, source }
 *
 * Los cálculos son aritmética directa sobre datos del curso; no se inventan
 * cifras: los valores se eligen dentro de rangos didácticos y la explicación
 * cita la diapositiva que respalda la relación.
 */
(function () {
  "use strict";

  function pick(rng, list) {
    return list[Math.floor(rng() * list.length)];
  }

  function int(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function round(value, digits) {
    var factor = Math.pow(10, digits == null ? 2 : digits);
    return Math.round(value * factor) / factor;
  }

  function fmt(value, digits) {
    return String(round(value, digits == null ? 2 : digits)).replace(".", ",");
  }

  function opt(text, correct, why) {
    return { text: text, correct: Boolean(correct), why: why };
  }

  var TEMPLATES = [
    {
      id: "dyn-crate",
      module: 5,
      source: "[F31·s18]",
      build: function (rng) {
        var cn = pick(rng, [40, 50, 60, 75, 100]);
        var c = pick(rng, [0.5, 1, 1.5, 2, 3]);
        var i = round(cn * c, 0);
        var inverse = round(cn / i, 2);
        var half = round(c / 2, 2);
        var double = round(c * 2, 2);
        return {
          prompt: "Un pack de " + cn + " Ah entrega " + i + " A. ¿Cuál es su régimen de descarga en C?",
          options: [
            opt(fmt(c) + "C", true, "Correcto: C-rate = corriente ÷ capacidad nominal = " + i + " ÷ " + cn + "."),
            opt(fmt(inverse) + "C", false, "Incorrecto: invierte la relación y divide capacidad entre corriente."),
            opt(fmt(half) + "C", false, "Incorrecto: reduce el régimen a la mitad sin justificación."),
            opt(fmt(double) + "C", false, "Incorrecto: duplica el régimen; el C-rate no se estima al doble.")
          ],
          explanation: "El C-rate normaliza el esfuerzo: se obtiene dividiendo la corriente entre la capacidad nominal en Ah.",
          source: "[F31·s18] [F31·s22]"
        };
      }
    },
    {
      id: "dyn-pack-voltage",
      module: 5,
      source: "[F31·s14]",
      build: function (rng) {
        var ns = int(rng, 90, 110);
        var cell = pick(rng, [3.2, 3.6, 3.7]);
        var v = round(ns * cell, 1);
        return {
          prompt: "Un pack conecta " + ns + " celdas en serie, cada una de " + fmt(cell, 1) + " V nominales. ¿Cuál es la tensión nominal del pack?",
          options: [
            opt(fmt(v, 1) + " V", true, "Correcto: en serie se suman las tensiones: " + ns + " × " + fmt(cell, 1) + " V."),
            opt(fmt(cell * 2, 1) + " V", false, "Incorrecto: usa solo dos celdas en lugar de las " + ns + " de la serie."),
            opt(fmt(v / 2, 1) + " V", false, "Incorrecto: divide el resultado a la mitad sin justificación eléctrica."),
            opt(fmt(ns * 2, 1) + " V", false, "Incorrecto: multiplica el número de celdas por 2 V en vez de por el voltaje de celda.")
          ],
          explanation: "En una conexión en serie las tensiones se suman; el número de celdas en serie fija la tensión nominal del pack.",
          source: "[F31·s14] [F31·s34]"
        };
      }
    },
    {
      id: "dyn-energy",
      module: 5,
      source: "[F31·s15]",
      build: function (rng) {
        var v = pick(rng, [48, 96, 355, 400]);
        var ah = pick(rng, [50, 100, 150]);
        var kwh = round((v * ah) / 1000, 2);
        return {
          prompt: "Una batería de " + v + " V y " + ah + " Ah. ¿Cuánta energía almacena, en kWh?",
          options: [
            opt(fmt(kwh, 2) + " kWh", true, "Correcto: energía = tensión × capacidad ÷ 1000 = " + v + " × " + ah + " ÷ 1000."),
            opt(fmt(round(v / ah, 2), 2) + " kWh", false, "Incorrecto: divide tensión entre capacidad en lugar de multiplicarlas."),
            opt(fmt(round(ah / v, 3), 3) + " kWh", false, "Incorrecto: invierte la operación y además cambia las unidades."),
            opt(fmt(round(kwh * 2, 2), 2) + " kWh", false, "Incorrecto: duplica la energía sin cambiar tensión ni capacidad.")
          ],
          explanation: "Capacidad en Ah no es energía: sin multiplicar por la tensión no hay kWh.",
          source: "[F31·s15]"
        };
      }
    },
    {
      id: "dyn-range",
      module: 4,
      source: "[F30·s24]",
      build: function (rng) {
        var e = pick(rng, [30, 40, 50]);
        var c = pick(rng, [12, 15, 18, 20]);
        var km = round((e / c) * 100, 0);
        return {
          prompt: "Un vehículo dispone de " + e + " kWh útiles y consume " + c + " kWh cada 100 km. ¿Cuál es su autonomía aproximada?",
          options: [
            opt(km + " km", true, "Correcto: autonomía = energía útil ÷ consumo × 100 = " + e + " ÷ " + c + " × 100."),
            opt(round((c / e) * 100, 0) + " km", false, "Incorrecto: invierte la división y usa consumo entre energía."),
            opt(round(e * c, 0) + " km", false, "Incorrecto: multiplica energía por consumo en lugar de dividir."),
            opt(round(km / 2, 0) + " km", false, "Incorrecto: reduce la autonomía a la mitad sin justificación.")
          ],
          explanation: "La autonomía es un cálculo: energía útil disponible dividida entre el consumo por distancia.",
          source: "[F30·s24] [F30·s25]"
        };
      }
    },
    {
      id: "dyn-balance",
      module: 8,
      source: "[F40·s01]",
      build: function (rng) {
        var modules = pick(rng, [24, 26, 36]);
        var sPerModule = pick(rng, [2, 3, 4]);
        var pPerModule = pick(rng, [2, 4]);
        var resistors = modules * sPerModule;
        return {
          prompt: "Un pack tiene " + modules + " módulos en serie; cada módulo es " + sPerModule + "S" + pPerModule + "P. ¿Cuántas resistencias de balanceo necesita?",
          options: [
            opt(String(resistors), true, "Correcto: una resistencia por grupo en serie; los paralelos se autoequilibran."),
            opt(String(modules), false, "Incorrecto: cuenta módulos, no grupos en serie dentro de cada módulo."),
            opt(String(modules * sPerModule * pPerModule), false, "Incorrecto: multiplica también por los paralelos, que no llevan resistencia."),
            opt(String(modules + sPerModule), false, "Incorrecto: suma módulos y grupos en vez de multiplicarlos.")
          ],
          explanation: "El número de resistencias de balanceo es igual al número de grupos en serie S, no al de celdas ni al de paralelos.",
          source: "[F40·s01] [F40·s02]"
        };
      }
    },
    {
      id: "dyn-shunt",
      module: 6,
      source: "[F35·s18]",
      build: function (rng) {
        var r = pick(rng, [0.1, 0.5, 1]);
        var i = pick(rng, [50, 100, 200]);
        var mv = round(r * i, 1);
        return {
          prompt: "Un shunt de " + fmt(r, 1) + " mΩ mide una corriente de " + i + " A. ¿Qué caída de tensión produce?",
          options: [
            opt(fmt(mv, 1) + " mV", true, "Correcto: V = I × R = " + i + " A × " + fmt(r, 1) + " mΩ."),
            opt(fmt(round(r / i, 2), 2) + " mV", false, "Incorrecto: divide la resistencia entre la corriente."),
            opt(fmt(round(mv / 10, 2), 2) + " mV", false, "Incorrecto: reduce la caída diez veces sin justificación."),
            opt(fmt(round(mv * 10, 1), 1) + " mV", false, "Incorrecto: multiplica por diez la caída real.")
          ],
          explanation: "La caída en el shunt es I·R; con resistencias de fracción de miliohm la señal es de milivoltios.",
          source: "[F35·s18] [F35·s19]"
        };
      }
    },
    {
      id: "dyn-soc",
      module: 6,
      source: "[F36·s53]",
      build: function (rng) {
        // Combinaciones válidas: la descarga siempre es menor que el 60 % de la capacidad.
        var cases = [
          [100, 20, 1],
          [100, 40, 0.5],
          [50, 10, 1],
          [50, 20, 0.5],
          [40, 10, 1],
          [40, 5, 2],
          [60, 20, 1]
        ];
        var chosen = cases[Math.floor(rng() * cases.length)];
        var cn = chosen[0];
        var i = chosen[1];
        var h = chosen[2];
        var consumed = round(i * h, 1);
        var pct = round((consumed / cn) * 100, 1);
        return {
          prompt: "Un pack de " + cn + " Ah entrega " + i + " A durante " + fmt(h, 1) + " h. ¿Cuánto baja el SOC por conteo de coulomb?",
          options: [
            opt(fmt(pct, 1) + " %", true, "Correcto: consume " + fmt(consumed, 1) + " Ah; " + fmt(consumed, 1) + " ÷ " + cn + " = " + fmt(pct, 1) + " %."),
            opt(fmt(round(cn / i, 1), 1) + " %", false, "Incorrecto: divide capacidad entre corriente; no usa el tiempo."),
            opt(fmt(round(pct / 2, 1), 1) + " %", false, "Incorrecto: reduce la caída a la mitad sin justificación."),
            opt(fmt(round(pct * 1.5, 1), 1) + " %", false, "Incorrecto: aumenta la caída un 50 % sin justificación.")
          ],
          explanation: "El conteo de coulomb integra corriente en el tiempo; el porcentaje se obtiene dividiendo los Ah consumidos entre la capacidad.",
          source: "[F36·s53]"
        };
      }
    },
    {
      id: "dyn-cells",
      module: 5,
      source: "[F31·s34]",
      build: function (rng) {
        var ns = pick(rng, [95, 96, 108]);
        var np = pick(rng, [2, 3, 4]);
        var cells = ns * np;
        return {
          prompt: "Un pack se arma con " + ns + " grupos en serie y " + np + " celdas en paralelo por grupo. ¿Cuántas celdas tiene?",
          options: [
            opt(String(cells), true, "Correcto: celdas = series × paralelos = " + ns + " × " + np + "."),
            opt(String(ns), false, "Incorrecto: cuenta solo los grupos en serie y omite los paralelos."),
            opt(String(np), false, "Incorrecto: cuenta solo las celdas en paralelo de un grupo."),
            opt(String(ns + np), false, "Incorrecto: suma series y paralelos en lugar de multiplicarlos.")
          ],
          explanation: "La configuración Ns×Np multiplica ambos ejes: cada grupo en serie contiene Np celdas en paralelo.",
          source: "[F31·s34]"
        };
      }
    },
    {
      id: "dyn-gloves",
      module: 7,
      source: "[F38·s18]",
      build: function (rng) {
        var v = pick(rng, [400, 800]);
        var correct = v === 400 ? "1000 V" : "1500 V";
        return {
          prompt: "Para intervenir una plataforma de " + v + " V se exige un margen de 1,5×. ¿Qué clase mínima de guantes aislantes corresponde?",
          options: [
            opt(correct, true, "Correcto: " + v + " V × 1,5 = " + v * 1.5 + " V; la clase comercial inmediata superior es " + correct + "."),
            opt(v === 400 ? "1500 V" : "1000 V", false, "Incorrecto: confunde la clase de la otra plataforma o no aplica el margen."),
            opt("500 V", false, "Incorrecto: está por debajo del voltaje de trabajo y del margen exigido."),
            opt("250 V", false, "Incorrecto: no cubre ni el voltaje nominal de la plataforma.")
          ],
          explanation: "La norma exige que el nivel de resistencia de los guantes supere 1,5 veces el voltaje de trabajo.",
          source: "[F38·s18]"
        };
      }
    },
    {
      id: "dyn-insulation",
      module: 7,
      source: "[F38·s15]",
      build: function (rng) {
        var v = pick(rng, [400, 800]);
        var kohm = v * 100 / 1000;
        return {
          prompt: "El monitoreo de aislamiento exige un mínimo de 100 Ω/V. Para una plataforma de " + v + " V, ¿cuál es el aislamiento mínimo?",
          options: [
            opt(fmt(kohm, 0) + " kΩ", true, "Correcto: 100 Ω/V × " + v + " V = " + kohm + " kΩ."),
            opt(fmt(kohm * 2, 0) + " kΩ", false, "Incorrecto: duplica el mínimo exigido."),
            opt(fmt(v, 0) + " Ω", false, "Incorrecto: usa el voltaje como si fuera resistencia."),
            opt("100 Ω", false, "Incorrecto: toma la constante Ω/V como si fuera el resultado final.")
          ],
          explanation: "El aislamiento se especifica por voltio de plataforma; por debajo de 100 Ω/V se enciende la alarma.",
          source: "[F38·s15]"
        };
      }
    }
  ];

  window.EVAL_DYNAMIC = TEMPLATES;
})();
