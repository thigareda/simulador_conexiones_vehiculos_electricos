/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("chasis-xbywire-frenado", {
    title: "Frenado by-wire: reparto regenerativo vs fricción (Anexo D.3)",
    sliders: [
      { id: "soc", label: "SOC", min: 40, max: 95, step: 5, value: 65, unit: " %" },
      { id: "vel", label: "Velocidad", min: 0, max: 80, step: 5, value: 50, unit: " km/h" }
    ],
    legend: [
      { color: "#02C8A7", label: "Frenado regenerativo" },
      { color: "#F53240", label: "Freno fricción / by-wire" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 155" xmlns="http://www.w3.org/2000/svg">' +
        '<text x="40" y="42" fill="#F8FAFC" font-size="12">Regeneración (MCU)</text>' +
        '<rect x="210" y="26" width="420" height="22" rx="6" fill="#362759"/>' +
        '<rect id="xbw_regen" x="210" y="26" width="280" height="22" rx="6" fill="#02C8A7"/>' +
        '<text x="40" y="88" fill="#F8FAFC" font-size="12">Fricción (By-Wire)</text>' +
        '<rect x="210" y="72" width="420" height="22" rx="6" fill="#362759"/>' +
        '<rect id="xbw_fric" x="210" y="72" width="140" height="22" rx="6" fill="#F53240"/>' +
        '<text id="xbw_note" x="340" y="130" fill="#CBD5E1" font-size="12" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var soc = st.values.soc, vel = st.values.vel;
        var regenRatio = 0.7;
        if (vel < 5 || soc > 80) regenRatio = 0;
        else if (soc >= 70) regenRatio = 0.35;
        stage.querySelector("#xbw_regen").setAttribute("width", String(Math.round(regenRatio * 420)));
        stage.querySelector("#xbw_fric").setAttribute("width", String(Math.round((1 - regenRatio) * 420)));
        stage.querySelector("#xbw_note").textContent =
          "Regeneración: " + Math.round(regenRatio * 100) + " % · Fricción: " + Math.round((1 - regenRatio) * 100) + " % " +
          (vel < 5 ? "(v < 5 km/h: solo fricción)" : soc > 80 ? "(SOC > 80 %: regen cancelada)" : "(óptimo)");
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
