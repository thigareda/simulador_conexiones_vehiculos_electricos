/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("soc-fuga-termica-bms", {
    title: "Modelo electrotérmico BMS (Anexo D): C-rate y falla R×10 (V6)",
    modes: [
      { id: "normal", label: "Celda sana (R nominal)" },
      { id: "v6", label: "Falla V6 (Celda R×10 → 225 W)" }
    ],
    sliders: [{ id: "crate", label: "Régimen C-rate", min: 0.5, max: 4.0, step: 0.5, value: 1.5, unit: " C" }],
    legend: [
      { color: "#7CDBD5", label: "Temperatura T (°C)" },
      { color: "#F53240", label: "Corte térmico (60 °C)" }
    ],
    mount: function (stage, state, api) {
      var canvas = document.createElement("canvas");
      canvas.width = 680; canvas.height = 175;
      stage.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      var temp = 25, hist = [25];
      api.setReset(function () { temp = 25; hist = [25]; });
      api.loop(function (dt, st) {
        var rMult = st.mode === "v6" ? 10 : 1;
        var q = Math.pow(st.values.crate, 2) * rMult * 1.4;
        var cool = (temp - 25) * 0.25;
        temp = Math.min(85, Math.max(20, temp + (q - cool) * dt * 2.2));
        hist.push(temp);
        if (hist.length > 140) hist.shift();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "#F53240"; ctx.setLineDash([6, 4]);
        var y60 = 155 - ((60 - 20) / 70) * 130;
        ctx.beginPath(); ctx.moveTo(20, y60); ctx.lineTo(660, y60); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = temp >= 60 ? "#F53240" : "#7CDBD5"; ctx.lineWidth = 3;
        ctx.beginPath();
        for (var i = 0; i < hist.length; i++) {
          var x = 20 + (i / 140) * 640;
          var y = 155 - ((hist[i] - 20) / 70) * 130;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = "#F8FAFC"; ctx.font = "bold 12px Nunito,sans-serif";
        ctx.fillText("T_celda = " + temp.toFixed(1) + " °C · " + (temp >= 60 ? "CORTE DE PROTECCIÓN (≥60 °C)" : temp > 45 ? "DERATING ACTIVO (>45 °C)" : "Operación nominal"), 24, 20);
      });
    }
  });
})(window.WikiAnim);
