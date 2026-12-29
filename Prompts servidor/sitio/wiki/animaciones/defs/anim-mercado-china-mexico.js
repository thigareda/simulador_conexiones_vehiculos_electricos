/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("mercado-china-mexico", {
    title: "Adopción y mezcla tecnológica: China (2023) vs México (2025 y 1S-2026)",
    modes: [
      { id: "mx2025", label: "México 2025 (147k · 9.4 %)" },
      { id: "mx2026", label: "México 1S-2026 (95k · 12.6 %)" },
      { id: "cn2023", label: "China 2023 (9.5 M · 35.7 %)" }
    ],
    legend: [
      { color: "#F9BE02", label: "HEV (76.5 % en México)" },
      { color: "#914499", label: "PHEV" },
      { color: "#02C8A7", label: "BEV enchufable puro" }
    ],
    mount: function (stage, state, api) {
      var canvas = document.createElement("canvas");
      canvas.width = 680; canvas.height = 180;
      stage.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      var animP = 0;
      api.setReset(function () { animP = 0; });
      api.setUpdate(function () { animP = 0.15; });
      api.loop(function (dt, st) {
        animP = Math.min(1, animP + dt * 1.8 + 0.02);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var pen = st.mode === "cn2023" ? 35.7 : st.mode === "mx2026" ? 12.6 : 9.4;
        var mix = st.mode === "cn2023"
          ? [{ l: "BEV + PHEV/EREV (>80 % consumo privado)", p: 1.0, c: "#02C8A7" }]
          : st.mode === "mx2026"
          ? [{ l: "HEV dominante", p: 0.74, c: "#F9BE02" }, { l: "PHEV", p: 0.10, c: "#914499" }, { l: "BEV", p: 0.16, c: "#02C8A7" }]
          : [{ l: "HEV: 112 400 (76.5 %)", p: 0.765, c: "#F9BE02" }, { l: "PHEV: 13 700 (9.3 %)", p: 0.093, c: "#914499" }, { l: "BEV: 21 000 (14.3 %)", p: 0.142, c: "#02C8A7" }];

        ctx.fillStyle = "#F8FAFC"; ctx.font = "bold 13px Nunito,sans-serif";
        ctx.fillText("Penetración en ventas nuevas: " + (pen * animP).toFixed(1) + " %", 28, 34);
        ctx.fillStyle = "#362759"; ctx.fillRect(28, 46, 620, 22);
        ctx.fillStyle = "#7CDBD5"; ctx.fillRect(28, 46, Math.round(620 * (pen / 50) * animP), 22);

        ctx.fillStyle = "#F8FAFC";
        ctx.fillText("Composición de ventas electrificadas:", 28, 96);
        var x = 28, totalW = Math.round(620 * animP);
        for (var i = 0; i < mix.length; i++) {
          var w = Math.round(totalW * mix[i].p);
          ctx.fillStyle = mix[i].c;
          ctx.fillRect(x, 108, w, 28);
          x += w;
        }
        ctx.fillStyle = "#CBD5E1"; ctx.font = "12px Nunito,sans-serif";
        var foot = st.mode === "cn2023"
          ? "China 2023: >9.5 millones NEV, 35.7 % penetración, subsidio hasta 2022 y exención fiscal a 2027 [F1·s36,s37]."
          : st.mode === "mx2026"
          ? "México 1S-2026: 95 000 unidades electrificadas (12.6 %); módulo curricular propuesto: 26 créditos [F1·s39, F21·p14]."
          : "México 2025: 147 000 unidades (9.4 %): 112 400 HEV, 13 700 PHEV y 21 000 BEV [F1·s39].";
        ctx.fillText(foot, 28, 162);
      });
    }
  });
})(window.WikiAnim);
