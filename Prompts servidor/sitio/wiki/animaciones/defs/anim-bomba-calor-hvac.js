/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("bomba-calor-hvac", {
    title: "Ciclo reversible de bomba de calor vs calefacción PTC",
    modes: [
      { id: "ac", label: "Enfriamiento A/C" },
      { id: "hp", label: "Bomba de calor (COP 2.8–3.5)" },
      { id: "ptc", label: "Calefacción PTC (3–6 kW)" }
    ],
    legend: [
      { color: "#F53240", label: "Gas caliente alta presión" },
      { color: "#7CDBD5", label: "Líquido / mezcla fría" },
      { color: "#F9BE02", label: "Consumo eléctrico" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="30" y="50" width="120" height="70" rx="10" fill="#1A132B" stroke="#F9BE02" stroke-width="2"/>' +
        '<text x="90" y="88" fill="#F8FAFC" font-size="12" text-anchor="middle">Compresor AT</text>' +
        '<rect x="240" y="22" width="160" height="46" rx="8" fill="#1A132B" stroke="#F53240" stroke-width="2"/>' +
        '<text x="320" y="49" fill="#F8FAFC" font-size="11" text-anchor="middle">Intercambiador Exterior</text>' +
        '<rect x="240" y="108" width="160" height="46" rx="8" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<text x="320" y="135" fill="#F8FAFC" font-size="11" text-anchor="middle">Intercambiador Cabina</text>' +
        '<rect x="490" y="55" width="150" height="60" rx="10" fill="#1A132B" stroke="#02C8A7" stroke-width="2"/>' +
        '<text x="565" y="82" fill="#F8FAFC" font-size="11" text-anchor="middle">Válvula expansión</text>' +
        '<text id="hp_kw" x="565" y="102" fill="#F9BE02" font-size="11" text-anchor="middle">1.5–3 kW</text>' +
        '<path id="hp_loop" d="M 150 75 L 240 45 M 400 45 L 490 75 M 490 98 L 400 130 M 240 130 L 150 98" fill="none" stroke="#F53240" stroke-width="4" class="ddk-flow"/>' +
        '<text id="hp_note" x="340" y="172" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var loop = stage.querySelector("#hp_loop"), kw = stage.querySelector("#hp_kw"), note = stage.querySelector("#hp_note");
        loop.classList.remove("ddk-flow", "ddk-flow--rev");
        if (st.mode === "ac") {
          loop.setAttribute("stroke", "#7CDBD5"); loop.classList.add("ddk-flow"); kw.textContent = "3–6 kW";
          note.textContent = "Modo A/C: extrae calor de la cabina y lo expulsa al exterior (−12 % autonomía).";
        } else if (st.mode === "hp") {
          loop.setAttribute("stroke", "#02C8A7"); loop.classList.add("ddk-flow--rev"); kw.textContent = "1.5–3 kW";
          note.textContent = "Bomba de calor: invierte el ciclo (COP 2.8–3.5), ahorra hasta 50 % frente a PTC.";
        } else {
          loop.setAttribute("stroke", "#F53240"); loop.classList.add("ddk-pulse"); kw.textContent = "3–6 kW";
          note.textContent = "Calefacción PTC: resistencia directa (COP ≈ 1.0, −24 % autonomía en caso V3).";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
