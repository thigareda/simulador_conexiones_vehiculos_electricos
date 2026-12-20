/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("reductor-diferencial-eaxle", {
    title: "Eje integrado (e-axle): reductor 1:9 y diferencial",
    modes: [
      { id: "recta", label: "Recta (ω_izq = ω_der)" },
      { id: "curva_izq", label: "Curva izquierda" },
      { id: "curva_der", label: "Curva derecha" }
    ],
    legend: [
      { color: "#F53240", label: "Piñón motor (alta RPM)" },
      { color: "#02C8A7", label: "Corona diferencial (alto par)" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 175" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="150" cy="88" r="24" fill="#1A132B" stroke="#F53240" stroke-width="4" stroke-dasharray="8 6" class="ddk-spin--fast"/>' +
        '<text x="150" y="138" fill="#F8FAFC" font-size="11" text-anchor="middle">Piñón Motor</text>' +
        '<circle cx="290" cy="88" r="46" fill="#1A132B" stroke="#02C8A7" stroke-width="5" stroke-dasharray="12 8" class="ddk-spin"/>' +
        '<text x="290" y="152" fill="#F8FAFC" font-size="11" text-anchor="middle">Reductor + Diferencial (>95 % ef.)</text>' +
        '<rect x="440" y="34" width="190" height="40" rx="8" fill="#1A132B" stroke="#7CDBD5"/>' +
        '<text id="w_izq" x="535" y="59" fill="#F8FAFC" font-size="12" text-anchor="middle">Rueda Izq: 100 %</text>' +
        '<rect x="440" y="102" width="190" height="40" rx="8" fill="#1A132B" stroke="#7CDBD5"/>' +
        '<text id="w_der" x="535" y="127" fill="#F8FAFC" font-size="12" text-anchor="middle">Rueda Der: 100 %</text>' +
        '</svg>';
      function update(st) {
        var wi = stage.querySelector("#w_izq"), wd = stage.querySelector("#w_der");
        if (st.mode === "recta") { wi.textContent = "Rueda Izq: 100 %"; wd.textContent = "Rueda Der: 100 %"; }
        else if (st.mode === "curva_izq") { wi.textContent = "Rueda Izq (interior): 78 %"; wd.textContent = "Rueda Der (exterior): 122 %"; }
        else { wi.textContent = "Rueda Izq (exterior): 122 %"; wd.textContent = "Rueda Der (interior): 78 %"; }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
