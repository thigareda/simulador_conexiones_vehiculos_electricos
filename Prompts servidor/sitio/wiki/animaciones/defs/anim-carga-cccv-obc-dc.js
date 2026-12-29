/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("carga-cccv-obc-dc", {
    title: "Curva de carga CC-CV: OBC CA (7 kW) vs Carga rápida CC (120 kW)",
    modes: [
      { id: "dc", label: "CC Rápida 120 kW (30 min → 80 %)" },
      { id: "ca", label: "CA Lenta OBC 7 kW (8–10 h)" }
    ],
    legend: [
      { color: "#F9BE02", label: "Corriente I (CC → CV)" },
      { color: "#02C8A7", label: "SOC (%)" }
    ],
    mount: function (stage, state, api) {
      var canvas = document.createElement("canvas");
      canvas.width = 680; canvas.height = 170;
      stage.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      var prog = 0;
      api.setReset(function () { prog = 0; });
      api.loop(function (dt, st) {
        prog = (prog + dt * (st.mode === "dc" ? 0.25 : 0.08)) % 1.05;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var maxX = 20 + Math.min(1, prog) * 620;
        ctx.strokeStyle = "#02C8A7"; ctx.lineWidth = 3;
        ctx.beginPath();
        for (var x = 20; x <= maxX; x += 6) {
          var t = (x - 20) / 620;
          var soc = t < 0.7 ? (t / 0.7) * 0.8 : 0.8 + ((t - 0.7) / 0.3) * 0.2;
          var y = 145 - soc * 110;
          if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = "#F9BE02"; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (var x2 = 20; x2 <= maxX; x2 += 6) {
          var t2 = (x2 - 20) / 620;
          var cur = t2 < 0.7 ? 0.9 : Math.max(0.1, 0.9 * (1 - (t2 - 0.7) / 0.32));
          var y2 = 145 - cur * 100;
          if (x2 === 20) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
        }
        ctx.stroke();
        ctx.fillStyle = "#F8FAFC"; ctx.font = "12px Nunito,sans-serif";
        ctx.fillText(st.mode === "dc" ? "CC 120 kW (60 kWh): 0–80 % en ~30 min (etapa CC), luego CV" : "CA 7 kW vía OBC: 8–10 h hasta 100 % SOC", 24, 20);
      });
    }
  });
})(window.WikiAnim);
