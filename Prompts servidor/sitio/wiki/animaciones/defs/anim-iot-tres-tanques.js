/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("iot-tres-tanques", {
    title: "Sistema de Tres Tanques Acoplados (3Tanques.ino)",
    subtitle: "Nivel, electroválvulas V12/V23, bombas B1/B2 y protección ante falla de sensor.",
    modes: [
      { id: "normal", label: "Operación normal" },
      { id: "falla", label: "Falla de sensor" }
    ],
    sliders: [
      { id: "demanda", label: "Demanda de salida", min: 0.5, max: 2.0, step: 0.25, value: 1.0, unit: "×" }
    ],
    legend: [
      { color: "#7CDBD5", label: "Nivel de líquido" },
      { color: "#02C8A7", label: "Bomba/Válvula activa" },
      { color: "#F53240", label: "Alarma / Falla" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 230" width="100%" height="auto" role="img" aria-label="Sistema de tres tanques">' +
        '<rect x="0" y="0" width="680" height="230" rx="12" fill="#1A132B"/>' +
        '<line x1="30" y1="150" x2="90" y2="150" stroke="#362759" stroke-width="8"/>' +
        '<line id="p1" class="ddk-flow" x1="30" y1="150" x2="90" y2="150" stroke="#02C8A7" stroke-width="4" stroke-dasharray="10 8"/>' +
        '<rect x="90" y="40" width="110" height="145" rx="8" fill="#281D42" stroke="#7CDBD5" stroke-width="2"/>' +
        '<rect id="f1" x="92" y="120" width="106" height="63" rx="6" fill="#7CDBD5" fill-opacity="0.65"/>' +
        '<text x="145" y="30" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">T1</text>' +
        '<text id="l1" x="145" y="115" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">45%</text>' +
        '<line x1="200" y1="155" x2="285" y2="155" stroke="#362759" stroke-width="8"/>' +
        '<line id="p12" class="ddk-flow" x1="200" y1="155" x2="285" y2="155" stroke="#02C8A7" stroke-width="4" stroke-dasharray="10 8"/>' +
        '<rect x="285" y="40" width="110" height="145" rx="8" fill="#281D42" stroke="#7CDBD5" stroke-width="2"/>' +
        '<rect id="f2" x="287" y="135" width="106" height="48" rx="6" fill="#7CDBD5" fill-opacity="0.65"/>' +
        '<text x="340" y="30" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">T2</text>' +
        '<text id="l2" x="340" y="115" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">30%</text>' +
        '<line x1="395" y1="155" x2="480" y2="155" stroke="#362759" stroke-width="8"/>' +
        '<line id="p23" class="ddk-flow" x1="395" y1="155" x2="480" y2="155" stroke="#02C8A7" stroke-width="4" stroke-dasharray="10 8"/>' +
        '<rect x="480" y="40" width="110" height="145" rx="8" fill="#281D42" stroke="#7CDBD5" stroke-width="2"/>' +
        '<rect id="f3" x="482" y="148" width="106" height="35" rx="6" fill="#7CDBD5" fill-opacity="0.65"/>' +
        '<text x="535" y="30" text-anchor="middle" fill="#F8FAFC" font-size="13" font-weight="700">T3</text>' +
        '<text id="l3" x="535" y="115" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">20%</text>' +
        '<line x1="590" y1="155" x2="650" y2="155" stroke="#362759" stroke-width="8"/>' +
        '<line id="p2" class="ddk-flow" x1="590" y1="155" x2="650" y2="155" stroke="#02C8A7" stroke-width="4" stroke-dasharray="10 8"/>' +
        '<circle id="led_alarm" cx="62" cy="54" r="10" fill="#22C55E"/>' +
        '<text id="txt_status" x="340" y="212" text-anchor="middle" fill="#CBD5E1" font-size="12">B1: ON · V12: ON · V23: ON · B2: OFF · Estado: NORMAL</text>' +
        '</svg>';

      var f1 = stage.querySelector("#f1"), f2 = stage.querySelector("#f2"), f3 = stage.querySelector("#f3");
      var l1 = stage.querySelector("#l1"), l2 = stage.querySelector("#l2"), l3 = stage.querySelector("#l3");
      var p1 = stage.querySelector("#p1"), p12 = stage.querySelector("#p12"), p23 = stage.querySelector("#p23"), p2 = stage.querySelector("#p2");
      var led = stage.querySelector("#led_alarm"), txt = stage.querySelector("#txt_status");
      var h1 = 45, h2 = 30, h3 = 20, b1 = true;

      function setTank(rect, lbl, val) {
        var clamped = Math.max(0, Math.min(100, val));
        var px = (clamped / 100) * 141;
        rect.setAttribute("y", (183 - px).toFixed(1));
        rect.setAttribute("height", px.toFixed(1));
        rect.setAttribute("fill", clamped > 92 ? "#F53240" : "#7CDBD5");
        lbl.textContent = Math.round(clamped) + "%";
      }

      api.setReset(function () { h1 = 45; h2 = 30; h3 = 20; b1 = true; });
      api.loop(function (dt, st) {
        var fault = st.mode === "falla";
        var dem = Number(st.values.demanda || 1.0);
        if (fault) {
          b1 = false;
        } else {
          if (h1 < 65) b1 = true;
          else if (h1 >= 88) b1 = false;
        }
        var v12 = !fault && h1 > 20 && h2 < 75;
        var v23 = !fault && h2 > 20 && h3 < 70;
        var b2 = !fault && h3 > 25;

        h1 = Math.max(0, Math.min(100, h1 + ((b1 ? 20 : 0) - (v12 ? 12 : 0)) * dt));
        h2 = Math.max(0, Math.min(100, h2 + ((v12 ? 12 : 0) - (v23 ? 11 : 0)) * dt));
        h3 = Math.max(0, Math.min(100, h3 + ((v23 ? 11 : 0) - (b2 ? 10 : 0) - 2.5 * dem) * dt));

        setTank(f1, l1, h1);
        setTank(f2, l2, h2);
        setTank(f3, l3, h3);
        p1.setAttribute("stroke", b1 ? "#02C8A7" : "#362759");
        p12.setAttribute("stroke", v12 ? "#02C8A7" : "#362759");
        p23.setAttribute("stroke", v23 ? "#02C8A7" : "#362759");
        p2.setAttribute("stroke", b2 ? "#02C8A7" : "#362759");
        led.setAttribute("fill", fault || h1 > 92 ? "#F53240" : "#22C55E");
        txt.textContent = "B1: " + (b1 ? "ON" : "OFF") + " · V12: " + (v12 ? "ON" : "OFF") +
          " · V23: " + (v23 ? "ON" : "OFF") + " · B2: " + (b2 ? "ON" : "OFF") +
          " · Estado: " + (fault ? "FALLA SEGURA" : "NORMAL");
      });
    }
  });
})(window.WikiAnim);
