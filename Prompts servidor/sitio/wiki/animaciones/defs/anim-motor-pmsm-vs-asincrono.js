/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("motor-pmsm-vs-asincrono", {
    title: "PMSM (síncrono, s = 0) vs Asíncrono (jaula de ardilla, s > 0)",
    sliders: [{ id: "slip", label: "Carga / Deslizamiento", min: 2, max: 15, step: 1, value: 6, unit: " %" }],
    legend: [
      { color: "#914499", label: "Campo giratorio B" },
      { color: "#02C8A7", label: "Rotor PMSM (s = 0 %)" },
      { color: "#F9BE02", label: "Rotor Asíncrono (s > 0 %)" }
    ],
    mount: function (stage, state, api) {
      var canvas = document.createElement("canvas");
      canvas.width = 680; canvas.height = 190;
      stage.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      var ang = 0;
      function drawMotor(cx, cy, rotorAng, fieldAng, label, color) {
        ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#914499"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(fieldAng) * 52, cy + Math.sin(fieldAng) * 52); ctx.stroke();
        ctx.strokeStyle = color; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(rotorAng) * 38, cy + Math.sin(rotorAng) * 38); ctx.stroke();
        ctx.fillStyle = "#F8FAFC"; ctx.font = "bold 12px Nunito,sans-serif"; ctx.textAlign = "center";
        ctx.fillText(label, cx, cy + 78);
      }
      api.loop(function (dt, st) {
        ang += dt * 2.4;
        var slipFactor = 1 - st.values.slip / 100;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawMotor(200, 86, ang, ang, "PMSM · Síncrono (s = 0 %)", "#02C8A7");
        drawMotor(480, 86, ang * slipFactor, ang, "Asíncrono · s = " + st.values.slip + " %", "#F9BE02");
      });
    }
  });
})(window.WikiAnim);
