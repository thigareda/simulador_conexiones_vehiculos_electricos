/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("estructura-celda-pack-blade", {
    title: "Reacción Li⁺ en celda y agrupación CTM (40 %) vs Blade CTP (60 %)",
    modes: [
      { id: "ctm", label: "Tradicional CTM (40 % vol.)" },
      { id: "ctp", label: "Blade Cell-to-Pack (60 % vol.)" },
      { id: "carga", label: "Celda: Carga (Li⁺ → Ánodo)" },
      { id: "descarga", label: "Celda: Descarga (Li⁺ → Cátodo)" }
    ],
    legend: [
      { color: "#02C8A7", label: "Iones Li⁺ (internos) / Celdas Blade" },
      { color: "#F9BE02", label: "Electrones e⁻ (circuito externo)" },
      { color: "#914499", label: "Estructura / Módulos muertos" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 190" xmlns="http://www.w3.org/2000/svg">' +
        '<g id="pack_view">' +
        '<rect x="30" y="34" width="320" height="112" rx="12" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<g id="pack_cells"></g>' +
        '<text id="pack_pct" x="190" y="166" fill="#F9BE02" font-size="12" font-weight="700" text-anchor="middle"></text>' +
        '</g>' +
        '<g id="cell_view">' +
        '<rect x="390" y="46" width="82" height="92" rx="8" fill="#1A132B" stroke="#F53240" stroke-width="2"/>' +
        '<text x="431" y="96" fill="#F8FAFC" font-size="11" font-weight="700" text-anchor="middle">Cátodo (+)</text>' +
        '<line x1="536" y1="46" x2="536" y2="138" stroke="#CBD5E1" stroke-dasharray="5 4" stroke-width="2"/>' +
        '<text x="536" y="152" fill="#CBD5E1" font-size="10" text-anchor="middle">Separador</text>' +
        '<rect x="598" y="46" width="76" height="92" rx="8" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<text x="636" y="96" fill="#F8FAFC" font-size="11" font-weight="700" text-anchor="middle">Ánodo (−)</text>' +
        '<path id="ext_wire" d="M 431 46 L 431 20 L 636 20 L 636 46" fill="none" stroke="#F9BE02" stroke-width="3" class="ddk-flow"/>' +
        '<text x="535" y="14" fill="#F9BE02" font-size="10" text-anchor="middle">e⁻ por fuera [F31·s04]</text>' +
        '<line id="ion_line" x1="474" y1="92" x2="596" y2="92" stroke="#02C8A7" stroke-width="5" class="ddk-flow"/>' +
        '<text x="535" y="82" fill="#02C8A7" font-size="10" font-weight="700" text-anchor="middle">Li⁺ interno</text>' +
        '</g>' +
        '<text id="blade_note" x="350" y="184" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var g = stage.querySelector("#pack_cells");
        var pct = stage.querySelector("#pack_pct");
        var wire = stage.querySelector("#ext_wire");
        var ion = stage.querySelector("#ion_line");
        var note = stage.querySelector("#blade_note");
        wire.classList.remove("ddk-flow", "ddk-flow--rev");
        ion.classList.remove("ddk-flow", "ddk-flow--rev");
        var html = "";
        if (st.mode === "ctp") {
          for (var i = 0; i < 12; i++) {
            html += '<rect x="' + (44 + i * 24) + '" y="46" width="19" height="88" rx="3" fill="#02C8A7" class="ddk-pulse"/>';
          }
          pct.textContent = "Cell-to-Pack (Blade LFP): 60 % espacio útil (+50 % ganancia) [F31·s64]";
          wire.classList.add("ddk-flow--rev"); ion.classList.add("ddk-flow--rev");
          note.textContent = "Blade elimina carcasas de módulo y convierte la celda larga en viga estructural del pack.";
        } else {
          for (var m = 0; m < 4; m++) {
            var mx = 42 + m * 75;
            html += '<rect x="' + mx + '" y="46" width="66" height="88" rx="6" fill="#362759" stroke="#914499"/>';
            for (var c = 0; c < 3; c++) {
              html += '<rect x="' + (mx + 7 + c * 18) + '" y="58" width="14" height="64" rx="2" fill="#7CDBD5"/>';
            }
          }
          pct.textContent = "Celda → Módulo → Pack: solo ~40 % del volumen es material activo [F31·s64]";
          if (st.mode === "carga") {
            wire.classList.add("ddk-flow"); ion.classList.add("ddk-flow");
            note.textContent = "Carga: Li⁺ migra del cátodo al grafito del ánodo; electrones circulan por el cargador externo.";
          } else {
            wire.classList.add("ddk-flow--rev"); ion.classList.add("ddk-flow--rev");
            note.textContent = "Descarga: Li⁺ regresa al cátodo por el electrolito; electrones alimentan al inversor/motor.";
          }
        }
        g.innerHTML = html;
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
