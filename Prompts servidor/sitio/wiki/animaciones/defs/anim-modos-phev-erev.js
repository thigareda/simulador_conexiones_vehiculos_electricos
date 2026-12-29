/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("modos-phev-erev", {
    title: "Flujo de potencia en arquitecturas PHEV vs EREV",
    modes: [
      { id: "phev_ev", label: "PHEV: EV puro" },
      { id: "phev_par", label: "PHEV: Paralelo" },
      { id: "erev", label: "EREV: ICE solo genera" }
    ],
    legend: [
      { color: "#02C8A7", label: "Flujo eléctrico" },
      { color: "#F9BE02", label: "Flujo mecánico ICE" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 175" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="30" y="28" width="120" height="44" rx="8" fill="#1A132B" stroke="#F9BE02"/><text x="90" y="54" fill="#F8FAFC" font-size="11" text-anchor="middle">Motor Térmico</text>' +
        '<rect x="230" y="28" width="120" height="44" rx="8" fill="#1A132B" stroke="#7CDBD5"/><text x="290" y="54" fill="#F8FAFC" font-size="11" text-anchor="middle">Generador</text>' +
        '<rect x="30" y="102" width="120" height="44" rx="8" fill="#1A132B" stroke="#02C8A7"/><text x="90" y="128" fill="#F8FAFC" font-size="11" text-anchor="middle">Batería</text>' +
        '<rect x="230" y="102" width="120" height="44" rx="8" fill="#1A132B" stroke="#02C8A7"/><text x="290" y="128" fill="#F8FAFC" font-size="11" text-anchor="middle">Motor Eléctrico</text>' +
        '<rect x="460" y="65" width="150" height="52" rx="10" fill="#1A132B" stroke="#F53240"/><text x="535" y="95" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Ruedas</text>' +
        '<line id="m_ice_gen" x1="150" y1="50" x2="230" y2="50" stroke="#F9BE02" stroke-width="4"/>' +
        '<line id="m_ice_rue" x1="350" y1="50" x2="460" y2="80" stroke="#F9BE02" stroke-width="4"/>' +
        '<line id="m_bat_mot" x1="150" y1="124" x2="230" y2="124" stroke="#02C8A7" stroke-width="4"/>' +
        '<line id="m_mot_rue" x1="350" y1="124" x2="460" y2="100" stroke="#02C8A7" stroke-width="4"/>' +
        '<text id="hyb_note" x="340" y="168" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        ["m_ice_gen", "m_ice_rue", "m_bat_mot", "m_mot_rue"].forEach(function (id) {
          var el = stage.querySelector("#" + id); el.classList.remove("ddk-flow"); el.style.opacity = "0.15";
        });
        var note = stage.querySelector("#hyb_note");
        if (st.mode === "phev_ev") {
          ["m_bat_mot", "m_mot_rue"].forEach(function (id) { var e = stage.querySelector("#" + id); e.style.opacity = "1"; e.classList.add("ddk-flow"); });
          note.textContent = "PHEV EV puro: tracción 100 % desde batería, motor térmico apagado.";
        } else if (st.mode === "phev_par") {
          ["m_ice_rue", "m_bat_mot", "m_mot_rue"].forEach(function (id) { var e = stage.querySelector("#" + id); e.style.opacity = "1"; e.classList.add("ddk-flow"); });
          note.textContent = "PHEV Paralelo: motor térmico y eléctrico suman par directo a las ruedas.";
        } else {
          ["m_ice_gen", "m_bat_mot", "m_mot_rue"].forEach(function (id) { var e = stage.querySelector("#" + id); e.style.opacity = "1"; e.classList.add("ddk-flow"); });
          note.textContent = "EREV: el motor térmico SOLO mueve el generador; jamás se acopla mecánicamente a las ruedas.";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
