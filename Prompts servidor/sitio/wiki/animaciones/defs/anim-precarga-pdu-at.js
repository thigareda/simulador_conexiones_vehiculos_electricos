/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("precarga-pdu-at", {
    title: "Secuencia de precarga en PDU y bucle HVIL",
    modes: [
      { id: "reposo", label: "1. Reposo" },
      { id: "precarga", label: "2. Precarga (Kp)" },
      { id: "marcha", label: "3. Marcha (K+ cerrado)" },
      { id: "hvil_open", label: "4. HVIL abierto (Corte)" }
    ],
    legend: [
      { color: "#22C55E", label: "HVIL / Contactor cerrado" },
      { color: "#F9BE02", label: "Precarga limitada por R" },
      { color: "#F53240", label: "Corte / Alta tensión" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 185" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="20" y="45" width="110" height="90" rx="10" fill="#1A132B" stroke="#F53240" stroke-width="2"/>' +
        '<text x="75" y="88" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">Batería</text>' +
        '<text x="75" y="106" fill="#F9BE02" font-size="11" text-anchor="middle">400 V</text>' +
        '<line x1="130" y1="65" x2="210" y2="65" stroke="#F53240" stroke-width="3"/>' +
        '<line id="k_plus" x1="210" y1="65" x2="270" y2="45" stroke="#CBD5E1" stroke-width="4"/>' +
        '<text x="240" y="38" fill="#CBD5E1" font-size="11" text-anchor="middle">K+</text>' +
        '<path d="M 180 65 L 180 102 L 210 102" fill="none" stroke="#F9BE02" stroke-width="2"/>' +
        '<line id="k_pre" x1="210" y1="102" x2="255" y2="88" stroke="#F9BE02" stroke-width="3"/>' +
        '<rect x="265" y="92" width="46" height="20" rx="4" fill="#362759" stroke="#F9BE02"/>' +
        '<text x="288" y="106" fill="#F8FAFC" font-size="10" text-anchor="middle">Rp</text>' +
        '<line x1="311" y1="102" x2="340" y2="102" stroke="#F9BE02" stroke-width="2"/>' +
        '<line x1="340" y1="102" x2="340" y2="65" stroke="#F9BE02" stroke-width="2"/>' +
        '<line x1="270" y1="65" x2="460" y2="65" stroke="#F53240" stroke-width="3"/>' +
        '<line x1="130" y1="125" x2="210" y2="125" stroke="#7CDBD5" stroke-width="3"/>' +
        '<line id="k_minus" x1="210" y1="125" x2="270" y2="112" stroke="#CBD5E1" stroke-width="4"/>' +
        '<text x="240" y="142" fill="#CBD5E1" font-size="11" text-anchor="middle">K−</text>' +
        '<line x1="270" y1="125" x2="460" y2="125" stroke="#7CDBD5" stroke-width="3"/>' +
        '<rect x="460" y="45" width="120" height="90" rx="10" fill="#1A132B" stroke="#02C8A7" stroke-width="2"/>' +
        '<text x="520" y="75" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Bus CC (C_dc)</text>' +
        '<rect x="480" y="88" width="80" height="14" rx="4" fill="#362759"/>' +
        '<rect id="v3_bar" x="480" y="88" width="0" height="14" rx="4" fill="#02C8A7"/>' +
        '<text id="v3_txt" x="520" y="122" fill="#CBD5E1" font-size="11" text-anchor="middle">V3 = 0 V</text>' +
        '<rect id="hvil_box" x="598" y="45" width="84" height="90" rx="10" fill="#1A132B" stroke="#22C55E" stroke-width="2"/>' +
        '<text x="640" y="86" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">HVIL</text>' +
        '<text id="hvil_txt" x="640" y="106" fill="#22C55E" font-size="11" text-anchor="middle">Cerrado</text>' +
        '<text id="pdu_note" x="350" y="172" fill="#CBD5E1" font-size="12" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var kp = stage.querySelector("#k_plus"), km = stage.querySelector("#k_minus"), kpre = stage.querySelector("#k_pre");
        var bar = stage.querySelector("#v3_bar"), v3 = stage.querySelector("#v3_txt");
        var hb = stage.querySelector("#hvil_box"), ht = stage.querySelector("#hvil_txt"), note = stage.querySelector("#pdu_note");
        kp.setAttribute("y2", "45"); km.setAttribute("y2", "112"); kpre.setAttribute("y2", "88");
        hb.setAttribute("stroke", "#22C55E"); ht.setAttribute("fill", "#22C55E"); ht.textContent = "Cerrado";
        if (st.mode === "reposo") {
          bar.setAttribute("width", "0"); v3.textContent = "V3 = 0 V";
          note.textContent = "Reposo: contactores abiertos, bus CC desenergizado.";
        } else if (st.mode === "precarga") {
          km.setAttribute("y2", "125"); kpre.setAttribute("y2", "102");
          bar.setAttribute("width", "74"); v3.textContent = "V3 = 380 V (95 %)";
          note.textContent = "Precarga: K− y Kp cerrados; Rp limita corriente hasta alcanzar 90–95 % de V_bat.";
        } else if (st.mode === "marcha") {
          km.setAttribute("y2", "125"); kp.setAttribute("y2", "65");
          bar.setAttribute("width", "80"); v3.textContent = "V3 = 400 V (100 %)";
          note.textContent = "Marcha: K+ cierra y Kp abre; alta tensión disponible para tracción.";
        } else {
          hb.setAttribute("stroke", "#F53240"); ht.setAttribute("fill", "#F53240"); ht.textContent = "ABIERTO";
          bar.setAttribute("width", "12"); v3.textContent = "Descarga 5–10 min";
          note.textContent = "HVIL abierto: corte inmediato de K+/K− y espera de 5–10 min para descarga < 60 V.";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
