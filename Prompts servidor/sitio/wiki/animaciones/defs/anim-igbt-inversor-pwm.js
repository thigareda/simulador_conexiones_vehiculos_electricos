/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("igbt-inversor-pwm", {
    title: "Inversor trifásico IGBT y síntesis PWM senoidal",
    sliders: [{ id: "freq", label: "Frecuencia eléctrica", min: 10, max: 80, step: 5, value: 30, unit: " Hz" }],
    legend: [
      { color: "#F53240", label: "Fase U (0°)" },
      { color: "#F9BE02", label: "Fase V (120°)" },
      { color: "#02C8A7", label: "Fase W (240°)" }
    ],
    mount: function (stage, state, api) {
      var canvas = document.createElement("canvas");
      canvas.width = 680; canvas.height = 170;
      stage.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      var phase = 0;
      api.loop(function (dt, st) {
        phase += dt * (st.values.freq / 12);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath(); ctx.moveTo(20, 85); ctx.lineTo(660, 85); ctx.stroke();
        var cols = ["#F53240", "#F9BE02", "#02C8A7"];
        for (var p = 0; p < 3; p++) {
          ctx.strokeStyle = cols[p]; ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (var x = 20; x <= 660; x += 4) {
            var a = (x - 20) * 0.02 + phase + p * (2 * Math.PI / 3);
            var y = 85 - Math.sin(a) * 58;
            if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      });
    }
  });
})(window.WikiAnim);
