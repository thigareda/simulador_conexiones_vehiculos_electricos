/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("balanceo-pasivo-activo", {
    title: "Balanceo de celdas: Pasivo (Joule) vs Activo (transferencia)",
    modes: [
      { id: "pasivo", label: "Balanceo pasivo (50–200 mA)" },
      { id: "activo", label: "Balanceo activo (1–10 A)" }
    ],
    legend: [
      { color: "#F53240", label: "Disipación térmica (0 % ef.)" },
      { color: "#02C8A7", label: "Transferencia de carga (80–90 %)" },
      { color: "#F9BE02", label: "Celda alta" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg">' +
        '<g id="cells"></g>' +
        '<rect id="r_bleed" x="115" y="18" width="60" height="22" rx="6" fill="#362759" stroke="#F53240"/>' +
        '<text x="145" y="33" fill="#F8FAFC" font-size="11" text-anchor="middle">R (calor)</text>' +
        '<path id="act_bus" d="M 145 45 L 145 26 L 535 26 L 535 45" fill="none" stroke="#02C8A7" stroke-width="3"/>' +
        '<text id="bal_note" x="340" y="172" fill="#CBD5E1" font-size="12" text-anchor="middle"></text>' +
        '</svg>';
      var socs = [95, 80, 80, 80];
      function drawCells() {
        var g = stage.querySelector("#cells");
        var html = "";
        for (var i = 0; i < 4; i++) {
          var x = 105 + i * 130;
          var h = Math.round(socs[i] * 0.9);
          var y = 140 - h;
          var col = i === 0 && socs[0] > 82 ? "#F9BE02" : "#7CDBD5";
          html += '<rect x="' + x + '" y="48" width="80" height="94" rx="8" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>';
          html += '<rect x="' + (x + 6) + '" y="' + y + '" width="68" height="' + h + '" rx="4" fill="' + col + '"/>';
          html += '<text x="' + (x + 40) + '" y="156" fill="#F8FAFC" font-size="11" text-anchor="middle">C' + (i + 1) + ": " + socs[i].toFixed(0) + "%</text>";
        }
        g.innerHTML = html;
      }
      function update(st) {
        var rb = stage.querySelector("#r_bleed"), ab = stage.querySelector("#act_bus"), note = stage.querySelector("#bal_note");
        ab.classList.remove("ddk-flow"); rb.classList.remove("ddk-pulse");
        if (st.mode === "pasivo") {
          rb.style.opacity = "1"; rb.classList.add("ddk-pulse"); ab.style.opacity = "0.15";
          note.textContent = "Pasivo: disipa el exceso de C1 como calor en R (50–200 mA, horas, 0 % eficiencia).";
        } else {
          rb.style.opacity = "0.15"; ab.style.opacity = "1"; ab.classList.add("ddk-flow");
          note.textContent = "Activo: transfiere energía de C1 a C2–C4 (1–10 A, minutos, 80–90 % eficiencia).";
        }
      }
      api.setReset(function () { socs = [95, 80, 80, 80]; drawCells(); });
      api.setUpdate(update);
      update(state);
      api.loop(function (dt, st) {
        var rate = st.mode === "activo" ? 6.0 : 2.2;
        if (socs[0] > 81) {
          socs[0] = Math.max(81, socs[0] - rate * dt);
          if (st.mode === "activo") {
            for (var j = 1; j < 4; j++) socs[j] = Math.min(84, socs[j] + (rate * 0.28) * dt);
          }
        }
        drawCells();
      });
    }
  });
})(window.WikiAnim);
