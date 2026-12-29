/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("flujo-energia-bev", {
    title: "Cadena de energía en BEV (Tracción, Regeneración y Carga)",
    modes: [
      { id: "traccion", label: "Tracción" },
      { id: "regen", label: "Frenado regenerativo" },
      { id: "carga_ca", label: "Carga CA (OBC)" },
      { id: "carga_cc", label: "Carga rápida CC" }
    ],
    legend: [
      { color: "#F53240", label: "Alta tensión / Tracción" },
      { color: "#02C8A7", label: "Regeneración" },
      { color: "#F9BE02", label: "Carga externa" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 760 190" xmlns="http://www.w3.org/2000/svg">' +
        '<g fill="#1A132B" stroke="#7CDBD5" stroke-width="2">' +
        '<rect x="16" y="65" width="76" height="54" rx="10"/><rect x="118" y="65" width="84" height="54" rx="10"/>' +
        '<rect x="230" y="55" width="110" height="74" rx="12" stroke="#F9BE02"/>' +
        '<rect x="368" y="65" width="82" height="54" rx="10"/><rect x="478" y="65" width="84" height="54" rx="10"/>' +
        '<rect x="590" y="65" width="74" height="54" rx="10"/><rect x="688" y="65" width="56" height="54" rx="10"/></g>' +
        '<g fill="#F8FAFC" font-family="Nunito,sans-serif" font-size="12" font-weight="700" text-anchor="middle">' +
        '<text x="54" y="96">Red</text><text x="160" y="96">OBC</text><text x="285" y="88">Batería</text>' +
        '<text x="285" y="106" fill="#F9BE02" font-size="10">400–800 V</text>' +
        '<text x="409" y="96">PDU</text><text x="520" y="96">MCU</text><text x="627" y="96">Motor</text><text x="716" y="96">Ruedas</text></g>' +
        '<line id="l_red_obc" x1="92" y1="92" x2="118" y2="92" stroke="#F9BE02" stroke-width="4"/>' +
        '<line id="l_obc_bat" x1="202" y1="92" x2="230" y2="92" stroke="#F9BE02" stroke-width="4"/>' +
        '<line id="l_bat_pdu" x1="340" y1="92" x2="368" y2="92" stroke="#F53240" stroke-width="4"/>' +
        '<line id="l_pdu_mcu" x1="450" y1="92" x2="478" y2="92" stroke="#F53240" stroke-width="4"/>' +
        '<line id="l_mcu_mot" x1="562" y1="92" x2="590" y2="92" stroke="#F53240" stroke-width="4"/>' +
        '<line id="l_mot_rue" x1="664" y1="92" x2="688" y2="92" stroke="#F53240" stroke-width="4"/>' +
        '<path id="l_dc_fast" d="M 54 125 L 54 162 L 285 162 L 285 129" fill="none" stroke="#F9BE02" stroke-width="4"/>' +
        '<text id="bev_note" x="380" y="28" fill="#CBD5E1" font-family="Nunito,sans-serif" font-size="13" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var ids = ["l_red_obc", "l_obc_bat", "l_bat_pdu", "l_pdu_mcu", "l_mcu_mot", "l_mot_rue", "l_dc_fast"];
        ids.forEach(function (id) {
          var el = stage.querySelector("#" + id);
          el.classList.remove("ddk-flow", "ddk-flow--rev");
          el.style.opacity = "0.2";
        });
        var note = stage.querySelector("#bev_note");
        if (st.mode === "traccion") {
          ["l_bat_pdu", "l_pdu_mcu", "l_mcu_mot", "l_mot_rue"].forEach(function (id) {
            var el = stage.querySelector("#" + id); el.style.opacity = "1"; el.setAttribute("stroke", "#F53240"); el.classList.add("ddk-flow");
          });
          note.textContent = "Tracción: Batería → PDU → MCU (inversor) → Motor (90–95 % eficiencia) → Ruedas";
        } else if (st.mode === "regen") {
          ["l_bat_pdu", "l_pdu_mcu", "l_mcu_mot", "l_mot_rue"].forEach(function (id) {
            var el = stage.querySelector("#" + id); el.style.opacity = "1"; el.setAttribute("stroke", "#02C8A7"); el.classList.add("ddk-flow--rev");
          });
          note.textContent = "Frenado regenerativo: Ruedas → Motor (generador) → MCU → PDU → Batería (+10–30 % autonomía)";
        } else if (st.mode === "carga_ca") {
          ["l_red_obc", "l_obc_bat"].forEach(function (id) {
            var el = stage.querySelector("#" + id); el.style.opacity = "1"; el.classList.add("ddk-flow");
          });
          note.textContent = "Carga lenta CA: Red → OBC (3.3–11 kW, PF > 0.95) → Batería";
        } else {
          var dc = stage.querySelector("#l_dc_fast"); dc.style.opacity = "1"; dc.classList.add("ddk-flow");
          note.textContent = "Carga rápida CC: Estación CC (120 kW+) directo al pack (30 min → 80 %)";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
