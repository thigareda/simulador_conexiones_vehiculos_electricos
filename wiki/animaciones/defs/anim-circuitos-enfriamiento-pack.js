/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("circuitos-enfriamiento-pack", {
    title: "Gestión térmica del pack: placa fría, chiller y PTC",
    modes: [
      { id: "normal", label: "Normal (Radiador)" },
      { id: "chiller", label: "Carga rápida (Chiller)" },
      { id: "invierno", label: "Invierno (Calentador PTC)" }
    ],
    legend: [
      { color: "#7CDBD5", label: "Refrigerante frío" },
      { color: "#F53240", label: "Retorno caliente / PTC" },
      { color: "#02C8A7", label: "Chiller A/C activo" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="30" y="38" width="210" height="104" rx="10" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<text x="135" y="64" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Pack de Batería + Placa Fría</text>' +
        '<path d="M 55 95 H 215 V 115 H 55 V 130 H 215" fill="none" stroke="#7CDBD5" stroke-width="5" class="ddk-flow"/>' +
        '<circle cx="315" cy="90" r="20" fill="#362759" stroke="#F9BE02" stroke-width="2"/>' +
        '<text x="315" y="94" fill="#F8FAFC" font-size="10" text-anchor="middle">Válvula</text>' +
        '<rect x="430" y="25" width="160" height="40" rx="8" fill="#1A132B" stroke="#7CDBD5"/>' +
        '<text x="510" y="49" fill="#F8FAFC" font-size="11" text-anchor="middle">Radiador frontal</text>' +
        '<rect x="430" y="75" width="160" height="40" rx="8" fill="#1A132B" stroke="#02C8A7"/>' +
        '<text x="510" y="99" fill="#F8FAFC" font-size="11" text-anchor="middle">Chiller (A/C)</text>' +
        '<rect x="430" y="125" width="160" height="40" rx="8" fill="#1A132B" stroke="#F53240"/>' +
        '<text x="510" y="149" fill="#F8FAFC" font-size="11" text-anchor="middle">Calentador PTC</text>' +
        '<line id="t_rad" x1="335" y1="84" x2="430" y2="45" stroke="#7CDBD5" stroke-width="4"/>' +
        '<line id="t_chi" x1="335" y1="90" x2="430" y2="95" stroke="#02C8A7" stroke-width="4"/>' +
        '<line id="t_ptc" x1="335" y1="96" x2="430" y2="145" stroke="#F53240" stroke-width="4"/>' +
        '<line x1="240" y1="90" x2="295" y2="90" stroke="#F53240" stroke-width="4" class="ddk-flow"/>' +
        '<text id="cool_note" x="340" y="176" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        ["t_rad", "t_chi", "t_ptc"].forEach(function (id) {
          var el = stage.querySelector("#" + id); el.classList.remove("ddk-flow"); el.style.opacity = "0.2";
        });
        var note = stage.querySelector("#cool_note");
        if (st.mode === "normal") {
          var r = stage.querySelector("#t_rad"); r.style.opacity = "1"; r.classList.add("ddk-flow");
          note.textContent = "Conducción normal: válvula dirige agua-glicol al radiador (UA ≈ 80–300 W/K).";
        } else if (st.mode === "chiller") {
          var c = stage.querySelector("#t_chi"); c.style.opacity = "1"; c.classList.add("ddk-flow");
          note.textContent = "Carga rápida: chiller acoplado al A/C extrae calor intenso (Q = I²·R_int).";
        } else {
          var p = stage.querySelector("#t_ptc"); p.style.opacity = "1"; p.classList.add("ddk-flow");
          note.textContent = "Invierno (T ≤ 0 °C): PTC precalienta el pack para evitar lithium plating.";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
