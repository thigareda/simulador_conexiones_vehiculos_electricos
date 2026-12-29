/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("bus-can-arbitraje", {
    title: "Señal diferencial CAN_H / CAN_L y arbitraje sin colisión",
    modes: [
      { id: "normal", label: "Trama diferencial" },
      { id: "arbitraje", label: "Arbitraje (0x0A0 gana a 0x180)" }
    ],
    legend: [
      { color: "#F53240", label: "CAN_H (2.5 → 3.5 V)" },
      { color: "#02C8A7", label: "CAN_L (2.5 → 1.5 V)" }
    ],
    mount: function (stage, state, api) {
      var canvas = document.createElement("canvas");
      canvas.width = 680; canvas.height = 175;
      stage.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      var bits = [0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1];
      var offset = 0;
      api.loop(function (dt, st) {
        offset += dt * 3.5;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath(); ctx.moveTo(20, 88); ctx.lineTo(660, 88); ctx.stroke();
        var bw = 40;
        var shift = Math.floor(offset);
        for (var i = 0; i < 16; i++) {
          var b = bits[(i + shift) % bits.length];
          var x = 20 + i * bw;
          var yh = b === 0 ? 44 : 88;
          var yl = b === 0 ? 132 : 88;
          ctx.strokeStyle = "#F53240"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, yh); ctx.lineTo(x + bw, yh); ctx.stroke();
          ctx.strokeStyle = "#02C8A7"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, yl); ctx.lineTo(x + bw, yl); ctx.stroke();
        }
        ctx.fillStyle = "#CBD5E1"; ctx.font = "12px Nunito,sans-serif";
        ctx.fillText(st.mode === "arbitraje" ? "Bit dominante (0) gana el arbitraje: ID 0x0A0 continúa sin perder trama" : "Dominante = 0 (ΔV = 2.0 V) · Recesivo = 1 (2.5 V)", 24, 22);
      });
    }
  });
})(window.WikiAnim);
