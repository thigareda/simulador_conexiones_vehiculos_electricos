/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("arbitraje-vcu-modos", {
    title: "Arbitraje de par en VCU (ISO 26262 ASIL-D · 50 ms) y modos operativos",
    modes: [
      { id: "ready", label: "Arranque / Ready" },
      { id: "traccion", label: "Tracción (SOC > 25 %)" },
      { id: "regen", label: "Regeneración (hasta 30 %)" },
      { id: "limp", label: "Limp home (20–50 km/h)" }
    ],
    legend: [
      { color: "#914499", label: "Entradas CAN / Sensores" },
      { color: "#02C8A7", label: "Comando VCU_MCU (20 ms)" },
      { color: "#F53240", label: "Modo degradado / Alerta" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 185" xmlns="http://www.w3.org/2000/svg">' +
        '<g fill="#1A132B" stroke="#914499" stroke-width="2">' +
        '<rect x="24" y="20" width="130" height="36" rx="8"/>' +
        '<rect x="24" y="70" width="130" height="36" rx="8"/>' +
        '<rect x="24" y="120" width="130" height="36" rx="8"/></g>' +
        '<g fill="#F8FAFC" font-size="11" font-weight="700" text-anchor="middle">' +
        '<text x="89" y="42">Pedal + Freno (2x)</text>' +
        '<text x="89" y="92">BMS (SOC / Temp)</text>' +
        '<text x="89" y="142">HVIL + Aislamiento</text></g>' +
        '<line x1="154" y1="38" x2="255" y2="74" stroke="#914499" stroke-width="3" class="ddk-flow"/>' +
        '<line x1="154" y1="88" x2="255" y2="88" stroke="#914499" stroke-width="3" class="ddk-flow"/>' +
        '<line x1="154" y1="138" x2="255" y2="102" stroke="#914499" stroke-width="3" class="ddk-flow"/>' +
        '<rect id="vcu_box" x="255" y="44" width="175" height="88" rx="12" fill="#1A132B" stroke="#02C8A7" stroke-width="2.5"/>' +
        '<text x="342" y="74" fill="#F8FAFC" font-size="13" font-weight="800" text-anchor="middle">VCU · ASIL-D</text>' +
        '<text x="342" y="93" fill="#7CDBD5" font-size="10" text-anchor="middle">Respuesta ≤ 50 ms [F72·s30]</text>' +
        '<text id="vcu_cmd" x="342" y="114" fill="#F9BE02" font-size="11" font-weight="700" text-anchor="middle"></text>' +
        '<line id="vcu_out" x1="430" y1="88" x2="520" y2="88" stroke="#02C8A7" stroke-width="4" class="ddk-flow"/>' +
        '<rect x="520" y="48" width="154" height="80" rx="10" fill="#1A132B" stroke="#F9BE02" stroke-width="2"/>' +
        '<text x="597" y="78" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">MCU + PDU</text>' +
        '<text id="mcu_stat" x="597" y="102" fill="#02C8A7" font-size="11" text-anchor="middle"></text>' +
        '<text id="vcu_note" x="350" y="173" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var box = stage.querySelector("#vcu_box"), cmd = stage.querySelector("#vcu_cmd");
        var out = stage.querySelector("#vcu_out"), mcu = stage.querySelector("#mcu_stat"), note = stage.querySelector("#vcu_note");
        out.classList.remove("ddk-flow", "ddk-flow--rev");
        box.setAttribute("stroke", "#02C8A7");
        if (st.mode === "ready") {
          cmd.textContent = "Orden: Precarga PDU"; mcu.textContent = "Cerrando K− / Kp → K+";
          out.setAttribute("stroke", "#22C55E"); out.classList.add("ddk-flow");
          note.textContent = "Ready: verifica freno pisado, HVIL cerrado y aislamiento antes de habilitar tracción [F73·s09].";
        } else if (st.mode === "traccion") {
          cmd.textContent = "Trama 0xC07F0A7 (20 ms)"; mcu.textContent = "Par +100 % nominal";
          out.setAttribute("stroke", "#02C8A7"); out.classList.add("ddk-flow");
          note.textContent = "Tracción normal: con SOC > 20–25 % y T ≤ 45 °C entrega el 100 % del par solicitado [F73·s13].";
        } else if (st.mode === "regen") {
          cmd.textContent = "Par negativo controlado"; mcu.textContent = "Recarga al pack (≤30 %)";
          out.setAttribute("stroke", "#7CDBD5"); out.classList.add("ddk-flow--rev");
          note.textContent = "Frenado regenerativo: recupera hasta 30 % y mejora 15–20 % la autonomía combinada [F72·s30].";
        } else {
          box.setAttribute("stroke", "#F53240");
          cmd.textContent = "DERATING / LIMP HOME"; mcu.textContent = "Tope 20–50 km/h";
          out.setAttribute("stroke", "#F53240"); out.classList.add("ddk-flow");
          note.textContent = "Modo emergencia (limp home): limita velocidad a 20–50 km/h ante falla moderada [F72·s30].";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
