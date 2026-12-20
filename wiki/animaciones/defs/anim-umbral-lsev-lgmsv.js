/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("umbral-lsev-lgmsv", {
    title: "Clasificación normativa en México (LGMSV / VEMEPE / NOM-194) y química LSEV",
    sliders: [
      { id: "vel", label: "Velocidad máx.", min: 15, max: 70, step: 5, value: 45, unit: " km/h" },
      { id: "masa", label: "Peso vehicular", min: 20, max: 500, step: 15, value: 370, unit: " kg" }
    ],
    legend: [
      { color: "#22C55E", label: "Cubierto por norma" },
      { color: "#F53240", label: "Vacío normativo (350–400 kg)" },
      { color: "#02C8A7", label: "Litio (150–250 Wh/kg) vs Plomo (30–40)" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 185" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="30" y="32" width="120" height="44" rx="8" fill="#1A132B" stroke="#7CDBD5"/>' +
        '<text x="90" y="52" fill="#F8FAFC" font-size="10" text-anchor="middle">No motorizado</text>' +
        '<text x="90" y="67" fill="#7CDBD5" font-size="10" text-anchor="middle">≤25 km/h · ≤35 kg</text>' +
        '<rect x="165" y="32" width="155" height="44" rx="8" fill="#1A132B" stroke="#F9BE02"/>' +
        '<text x="242" y="52" fill="#F8FAFC" font-size="10" text-anchor="middle">VEMEPE (solo CDMX)</text>' +
        '<text x="242" y="67" fill="#F9BE02" font-size="10" text-anchor="middle">&gt;25 km/h · 35–350 kg</text>' +
        '<rect x="335" y="32" width="145" height="44" rx="8" fill="#1A132B" stroke="#F53240" stroke-width="2"/>' +
        '<text x="407" y="52" fill="#F53240" font-size="10" font-weight="700" text-anchor="middle">VACÍO TÉCNICO</text>' +
        '<text x="407" y="67" fill="#CBD5E1" font-size="10" text-anchor="middle">351–399 kg [F18,F20]</text>' +
        '<rect x="495" y="32" width="175" height="44" rx="8" fill="#1A132B" stroke="#22C55E"/>' +
        '<text x="582" y="52" fill="#F8FAFC" font-size="10" text-anchor="middle">NOM-194 Federal</text>' +
        '<text x="582" y="67" fill="#22C55E" font-size="10" text-anchor="middle">400–3 857 kg [F20·p01]</text>' +
        '<circle id="lsev_marker" cx="407" cy="96" r="9" fill="#F53240" class="ddk-pulse"/>' +
        '<rect x="40" y="118" width="290" height="20" rx="5" fill="#362759"/>' +
        '<rect x="40" y="118" width="60" height="20" rx="5" fill="#914499"/>' +
        '<text x="110" y="132" fill="#F8FAFC" font-size="10">Plomo: 30–40 Wh/kg</text>' +
        '<rect x="370" y="118" width="290" height="20" rx="5" fill="#362759"/>' +
        '<rect x="370" y="118" width="245" height="20" rx="5" fill="#02C8A7"/>' +
        '<text x="382" y="132" fill="#0b1320" font-size="10" font-weight="800">Litio LFP/NCM: 150–250 Wh/kg [F31·s16]</text>' +
        '<text id="lsev_verdict" x="350" y="168" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle"></text>' +
        '</svg>';
      function update(st) {
        var v = st.values.vel, m = st.values.masa;
        var mk = stage.querySelector("#lsev_marker"), vd = stage.querySelector("#lsev_verdict");
        if (v <= 25 && m <= 35) {
          mk.setAttribute("cx", "90"); mk.setAttribute("fill", "#7CDBD5");
          vd.textContent = "Clasificación: Movilidad personal ligera bajo umbral LGMSV (≤25 km/h y ≤35 kg) [F19·p21].";
        } else if (m <= 350) {
          mk.setAttribute("cx", "242"); mk.setAttribute("fill", "#F9BE02");
          vd.textContent = "Clasificación: VEMEPE en CDMX (hasta 350 kg); fuera de CDMX sin norma técnica federal [F18·p01].";
        } else if (m < 400) {
          mk.setAttribute("cx", "407"); mk.setAttribute("fill", "#F53240");
          vd.textContent = "ALERTA: Franja gris (351–399 kg): excede VEMEPE (350 kg) y no entra a NOM-194 (400 kg).";
        } else {
          mk.setAttribute("cx", "582"); mk.setAttribute("fill", "#22C55E");
          vd.textContent = "Clasificación: Vehículo ligero sujeto a NOM-194 (400–3 857 kg; no regula batería) [F20·p01].";
        }
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
