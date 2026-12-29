/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("prueba-aislamiento-devanados", {
    title: "Prueba de aislamiento de devanados con megóhmetro (500 / 1 000 V)",
    modes: [
      { id: "sano", label: "Devanado sano (≥ 100 Ω/V)" },
      { id: "fuga", label: "Falla de aislamiento a chasis" },
      { id: "error_mcu", label: "ERROR: MCU aún conectado" }
    ],
    legend: [
      { color: "#22C55E", label: "Aislamiento aprobado (>50 MΩ)" },
      { color: "#F9BE02", label: "Pulso de prueba 500–1 000 V" },
      { color: "#F53240", label: "Fuga a chasis / Daño a IGBT" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 185" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="28" y="44" width="145" height="86" rx="10" fill="#1A132B" stroke="#F9BE02" stroke-width="2"/>' +
        '<text x="100" y="70" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Megóhmetro</text>' +
        '<text id="meg_val" x="100" y="96" fill="#22C55E" font-size="14" font-weight="800" text-anchor="middle">&gt; 200 MΩ</text>' +
        '<text x="100" y="116" fill="#CBD5E1" font-size="10" text-anchor="middle">Espera previa: 5–10 min</text>' +
        '<rect x="275" y="38" width="175" height="98" rx="12" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<text x="362" y="64" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Estator Motor (U/V/W)</text>' +
        '<text x="362" y="88" fill="#7CDBD5" font-size="11" text-anchor="middle">Bobinados trifásicos</text>' +
        '<text x="362" y="118" fill="#CBD5E1" font-size="10" text-anchor="middle">Carcasa / Chasis (PE)</text>' +
        '<rect id="mcu_blk" x="530" y="44" width="142" height="86" rx="10" fill="#1A132B" stroke="#914499" stroke-width="2"/>' +
        '<text x="601" y="76" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Inversor MCU</text>' +
        '<text id="mcu_lbl" x="601" y="100" fill="#22C55E" font-size="11" text-anchor="middle">Desconectado ✓</text>' +
        '<line id="probe_hi" x1="173" y1="68" x2="275" y2="68" stroke="#F9BE02" stroke-width="3" class="ddk-flow"/>' +
        '<line id="probe_lo" x1="173" y1="112" x2="275" y2="112" stroke="#7CDBD5" stroke-width="3"/>' +
        '<line id="leak_path" x1="362" y1="92" x2="362" y2="114" stroke="#F53240" stroke-width="4"/>' +
        '<line id="mcu_link" x1="450" y1="74" x2="530" y2="74" stroke="#F53240" stroke-width="4"/>' +
        '<text id="iso_note" x="350" y="172" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var val = stage.querySelector("#meg_val"), leak = stage.querySelector("#leak_path");
        var link = stage.querySelector("#mcu_link"), ml = stage.querySelector("#mcu_lbl");
        var mb = stage.querySelector("#mcu_blk"), note = stage.querySelector("#iso_note");
        leak.style.opacity = "0"; leak.classList.remove("ddk-pulse");
        link.style.opacity = "0.15"; link.classList.remove("ddk-flow");
        mb.setAttribute("stroke", "#914499");
        if (st.mode === "sano") {
          val.textContent = "> 200 MΩ (OK)"; val.setAttribute("fill", "#22C55E");
          ml.textContent = "Desconectado ✓"; ml.setAttribute("fill", "#22C55E");
          note.textContent = "Correcto: cables U/V/W separados del MCU; resistencia muy superior al mínimo 100 Ω/V [F38·s15, F59·s08].";
        } else if (st.mode === "fuga") {
          val.textContent = "0.02 MΩ (FALLA)"; val.setAttribute("fill", "#F53240");
          ml.textContent = "Desconectado ✓"; ml.setAttribute("fill", "#22C55E");
          leak.style.opacity = "1"; leak.classList.add("ddk-pulse");
          note.textContent = "Falla a masa: barniz degradado o humedad entre devanado y carcasa (< 100 Ω/V) [F59·s08].";
        } else {
          val.textContent = "¡PELIGRO 1000 V!"; val.setAttribute("fill", "#F53240");
          ml.textContent = "¡IGBT DAÑADOS!"; ml.setAttribute("fill", "#F53240");
          mb.setAttribute("stroke", "#F53240");
          link.style.opacity = "1"; link.classList.add("ddk-flow");
          note.textContent = "ERROR GRAVE: nunca aplicar 500/1 000 V del megóhmetro con el MCU conectado [F59·s05, F60].";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
