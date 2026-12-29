/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("comparador-rutas-nev", {
    title: "Comparador de las 5 rutas NEV y escalera de entrada",
    modes: [
      { id: "bev", label: "BEV (Eléctrico puro)" },
      { id: "hev", label: "HEV (Híbrido)" },
      { id: "phev", label: "PHEV (Enchufable)" },
      { id: "erev", label: "EREV (Autonomía ext.)" },
      { id: "fcev", label: "FCEV (Hidrógeno)" }
    ],
    legend: [
      { color: "#02C8A7", label: "Tracción eléctrica / Cero emisiones" },
      { color: "#F9BE02", label: "Autonomía / Escala de precio" },
      { color: "#F53240", label: "Dependencia de infraestructura" }
    ],
    mount: function (stage, state, api) {
      var DATA = {
        bev: { range: 0.62, infra: 0.85, zeroEm: 1.0, traccion: "100 % Motor eléctrico", carga: "Red CA / CC rápida", ref: "MINIEV 28.8–50k · Xingyuan 65.8k · Seagull 69.8k CNY [F3·s06,s17,s21]" },
        hev: { range: 0.82, infra: 0.15, zeroEm: 0.35, traccion: "Motor térmico + eléctrico", carga: "Solo gasolina (sin enchufe) [F1·s08]", ref: "76.5 % de las ventas electrificadas en México 2025 [F1·s39]" },
        phev: { range: 0.88, infra: 0.50, zeroEm: 0.68, traccion: "Ambos motores según modo [F1·s09]", carga: "Red eléctrica + gasolina", ref: "Modo EV en ciudad y térmico en carretera [F1·s09]" },
        erev: { range: 0.96, infra: 0.45, zeroEm: 0.75, traccion: "100 % Motor eléctrico (ICE solo genera)", carga: "Red eléctrica + gasolina [F1·s10]", ref: "≈ 200 km eléctricos / ≈ 1 000 km totales [F30·s43]" },
        fcev: { range: 0.78, infra: 0.98, zeroEm: 1.0, traccion: "100 % Motor eléctrico (Pila PEM 40–60 %)", carga: "Repostaje H₂ (35 / 70 MPa) [F31·s58]", ref: "Residuo único: agua; barrera: hidrogeneras [F1·s11,s14]" }
      };
      stage.innerHTML =
        '<svg viewBox="0 0 700 195" xmlns="http://www.w3.org/2000/svg">' +
        '<text x="34" y="34" fill="#F8FAFC" font-size="12" font-weight="700">Autonomía típica</text>' +
        '<rect x="195" y="20" width="330" height="18" rx="6" fill="#362759"/>' +
        '<rect id="nev_b_rng" x="195" y="20" width="0" height="18" rx="6" fill="#F9BE02"/>' +
        '<text x="34" y="68" fill="#F8FAFC" font-size="12" font-weight="700">Exigencia infraestr.</text>' +
        '<rect x="195" y="54" width="330" height="18" rx="6" fill="#362759"/>' +
        '<rect id="nev_b_inf" x="195" y="54" width="0" height="18" rx="6" fill="#F53240"/>' +
        '<text x="34" y="102" fill="#F8FAFC" font-size="12" font-weight="700">Operación cero escape</text>' +
        '<rect x="195" y="88" width="330" height="18" rx="6" fill="#362759"/>' +
        '<rect id="nev_b_em" x="195" y="88" width="0" height="18" rx="6" fill="#02C8A7"/>' +
        '<rect x="545" y="18" width="138" height="92" rx="10" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<text x="614" y="40" fill="#7CDBD5" font-size="10" font-weight="700" text-anchor="middle">Escalera BEV (CNY)</text>' +
        '<text x="614" y="60" fill="#F8FAFC" font-size="10" text-anchor="middle">MINIEV: 28.8k–50k</text>' +
        '<text x="614" y="78" fill="#F8FAFC" font-size="10" text-anchor="middle">Xingyuan: 65.8k</text>' +
        '<text x="614" y="96" fill="#F9BE02" font-size="10" font-weight="700" text-anchor="middle">Seagull: 69.8k</text>' +
        '<line id="nev_flow" x1="34" y1="132" x2="680" y2="132" stroke="#02C8A7" stroke-width="3" class="ddk-flow"/>' +
        '<text id="nev_trac" x="350" y="156" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle"></text>' +
        '<text id="nev_ref" x="350" y="178" fill="#CBD5E1" font-size="11" text-anchor="middle"></text>' +
        '</svg>';
      var cur = { r: 0, i: 0, e: 0 };
      var tgt = DATA.bev;
      function syncText(st) {
        tgt = DATA[st.mode] || DATA.bev;
        stage.querySelector("#nev_trac").textContent = "Tracción: " + tgt.traccion + " · Fuente: " + tgt.carga;
        stage.querySelector("#nev_ref").textContent = tgt.ref;
      }
      syncText(state);
      api.setUpdate(syncText);
      api.setReset(function () { cur = { r: 0, i: 0, e: 0 }; });
      api.loop(function (dt) {
        var k = Math.min(1, dt * 6 + 0.08);
        cur.r += (tgt.range - cur.r) * k;
        cur.i += (tgt.infra - cur.i) * k;
        cur.e += (tgt.zeroEm - cur.e) * k;
        stage.querySelector("#nev_b_rng").setAttribute("width", String(Math.round(cur.r * 330)));
        stage.querySelector("#nev_b_inf").setAttribute("width", String(Math.round(cur.i * 330)));
        stage.querySelector("#nev_b_em").setAttribute("width", String(Math.round(cur.e * 330)));
      });
    }
  });
})(window.WikiAnim);
