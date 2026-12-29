/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("arbol-diagnostico-amef", {
    title: "Método de diagnóstico en 5 etapas y calculadora AMEF (RPN = S × O × D)",
    sliders: [
      { id: "s", label: "Severidad (S)", min: 1, max: 10, step: 1, value: 9, unit: "" },
      { id: "o", label: "Ocurrencia (O)", min: 1, max: 10, step: 1, value: 4, unit: "" },
      { id: "d", label: "Detección (D)", min: 1, max: 10, step: 1, value: 3, unit: "" }
    ],
    legend: [
      { color: "#02C8A7", label: "Etapa activa del diagnóstico" },
      { color: "#F53240", label: "Acción obligatoria (S≥9 o RPN>100)" },
      { color: "#22C55E", label: "Riesgo controlado" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 185" xmlns="http://www.w3.org/2000/svg">' +
        '<g id="diag_steps"></g>' +
        '<rect id="rpn_card" x="40" y="96" width="620" height="54" rx="10" fill="#1A132B" stroke="#F53240" stroke-width="2"/>' +
        '<text id="rpn_val" x="350" y="120" fill="#F8FAFC" font-size="13" font-weight="800" text-anchor="middle"></text>' +
        '<text id="rpn_rule" x="350" y="140" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '<text x="350" y="174" fill="#7CDBD5" font-size="11" text-anchor="middle">Base Didaktikos: 7 sistemas · 59 componentes · 114 fallas · 55 reglas AMEF [F82·s07, F90]</text>' +
        '</svg>';
      var STEPS = ["1. Síntoma", "2. DTC / Freeze", "3. Diagrama", "4. Medición", "5. Verificación"];
      var stepAcc = 0;
      function renderRpn(st) {
        var s = st.values.s, o = st.values.o, d = st.values.d;
        var rpn = s * o * d;
        var crit = (s >= 9) || (rpn > 100) || (s >= 7 && o >= 6);
        var card = stage.querySelector("#rpn_card");
        card.setAttribute("stroke", crit ? "#F53240" : "#22C55E");
        stage.querySelector("#rpn_val").textContent =
          "RPN = " + s + " × " + o + " × " + d + " = " + rpn + " · Prioridad: " + (crit ? "ALTA (Acción obligatoria)" : "MEDIA / BAJA");
        stage.querySelector("#rpn_rule").textContent = crit
          ? "Dispara regla IEC 60812 / AIAG-VDA: S ≥ 9, RPN > 100 o (S ≥ 7 y O ≥ 6) [F90]."
          : "Dentro de umbral aceptable; registrar cuadro congelado antes de borrar DTC [F82·s19].";
      }
      renderRpn(state);
      api.setUpdate(renderRpn);
      api.loop(function (dt) {
        stepAcc += dt * 1.1;
        var active = Math.floor(stepAcc) % STEPS.length;
        var html = "";
        for (var i = 0; i < STEPS.length; i++) {
          var x = 28 + i * 132;
          var isAct = i === active;
          html += '<rect x="' + x + '" y="24" width="118" height="46" rx="8" fill="' + (isAct ? "#02C8A7" : "#1A132B") + '" stroke="#02C8A7" stroke-width="2"/>';
          html += '<text x="' + (x + 59) + '" y="51" fill="' + (isAct ? "#0b1320" : "#F8FAFC") + '" font-size="11" font-weight="800" text-anchor="middle">' + STEPS[i] + "</text>";
          if (i < STEPS.length - 1) {
            html += '<line x1="' + (x + 118) + '" y1="47" x2="' + (x + 132) + '" y2="47" stroke="#7CDBD5" stroke-width="2"/>';
          }
        }
        stage.querySelector("#diag_steps").innerHTML = html;
      });
    }
  });
})(window.WikiAnim);
