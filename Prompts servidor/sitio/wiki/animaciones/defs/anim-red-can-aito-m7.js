/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("red-can-aito-m7", {
    title: "Arquitectura eléctrica AITO M7: 6 buses CAN + 2 LIN y 5 cajas de fusibles",
    modes: [
      { id: "todos", label: "Todos los dominios (6 CAN + 2 LIN)" },
      { id: "ev", label: "Tracción EV1 / EV2 (BMS·MCU·PDU)" },
      { id: "ch_bd", label: "Chasis CH + Carrocería BD + 2 LIN" },
      { id: "info_ads", label: "INFO + T-BOX / Conducción 智驾" }
    ],
    legend: [
      { color: "#02C8A7", label: "EV1 / EV2 (Propulsión y AT)" },
      { color: "#F9BE02", label: "CH / BD + 2 LIN" },
      { color: "#914499", label: "INFO / T-BOX / ADS" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 700 190" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="275" y="56" width="150" height="64" rx="12" fill="#1A132B" stroke="#F53240" stroke-width="2.5"/>' +
        '<text x="350" y="84" fill="#F8FAFC" font-size="12" font-weight="800" text-anchor="middle">Gateway Central M7</text>' +
        '<text x="350" y="103" fill="#CBD5E1" font-size="10" text-anchor="middle">129 circuitos [F68, F103]</text>' +
        '<g fill="#1A132B" stroke-width="2">' +
        '<rect x="26" y="18" width="150" height="34" rx="7" stroke="#02C8A7"/><rect x="26" y="71" width="150" height="34" rx="7" stroke="#02C8A7"/>' +
        '<rect x="26" y="124" width="150" height="34" rx="7" stroke="#F9BE02"/><rect x="524" y="18" width="150" height="34" rx="7" stroke="#F9BE02"/>' +
        '<rect x="524" y="71" width="150" height="34" rx="7" stroke="#914499"/><rect x="524" y="124" width="150" height="34" rx="7" stroke="#914499"/></g>' +
        '<g fill="#F8FAFC" font-size="10" font-weight="700" text-anchor="middle">' +
        '<text x="101" y="39">CAN EV1 (VCU·MCU·BMS)</text><text x="101" y="92">CAN EV2 (PDU·OBC·GCU)</text>' +
        '<text x="101" y="145">CAN CH (ESC·EPB·EPS)</text><text x="599" y="39">CAN BD + 2 LIN</text>' +
        '<text x="599" y="92">CAN INFO (Cabina)</text><text x="599" y="145">CAN T-BOX / ADS (智驾)</text></g>' +
        '<line id="b_ev1" x1="176" y1="35" x2="275" y2="74" stroke="#02C8A7" stroke-width="3.5"/>' +
        '<line id="b_ev2" x1="176" y1="88" x2="275" y2="88" stroke="#02C8A7" stroke-width="3.5"/>' +
        '<line id="b_ch" x1="176" y1="141" x2="275" y2="104" stroke="#F9BE02" stroke-width="3.5"/>' +
        '<line id="b_bd" x1="524" y1="35" x2="425" y2="74" stroke="#F9BE02" stroke-width="3.5"/>' +
        '<line id="b_inf" x1="524" y1="88" x2="425" y2="88" stroke="#914499" stroke-width="3.5"/>' +
        '<line id="b_ads" x1="524" y1="141" x2="425" y2="104" stroke="#914499" stroke-width="3.5"/>' +
        '<text x="350" y="176" fill="#7CDBD5" font-size="11" text-anchor="middle">5 cajas de fusibles: vano · maletero · cabina · distribución · batería (279 PDF, 6 200 pág.) [F68, F102]</text>' +
        '</svg>';
      function update(st) {
        var map = {
          todos: ["b_ev1", "b_ev2", "b_ch", "b_bd", "b_inf", "b_ads"],
          ev: ["b_ev1", "b_ev2"],
          ch_bd: ["b_ch", "b_bd"],
          info_ads: ["b_inf", "b_ads"]
        };
        var active = map[st.mode] || map.todos;
        ["b_ev1", "b_ev2", "b_ch", "b_bd", "b_inf", "b_ads"].forEach(function (id) {
          var el = stage.querySelector("#" + id);
          var on = active.indexOf(id) !== -1;
          el.style.opacity = on ? "1" : "0.18";
          el.classList.toggle("ddk-flow", on);
        });
      }
      update(state);
      api.setUpdate(update);
    }
  });
})(window.WikiAnim);
