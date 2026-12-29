/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("iot-multi-sensor", {
    title: "Estación Multi-Sensor Inteligente (DHT11 + Suelo + MQ)",
    subtitle: "Acoplamiento de ventilador PWM, relé de riego, alarma de gas y luz de apoyo.",
    sliders: [
      { id: "temp", label: "Temperatura", min: 15, max: 42, step: 1, value: 26, unit: " °C" },
      { id: "hum", label: "Humedad suelo", min: 10, max: 90, step: 5, value: 45, unit: " %" },
      { id: "gas", label: "Gas MQ", min: 80, max: 650, step: 10, value: 140, unit: " ppm" },
      { id: "luz", label: "Luz", min: 50, max: 800, step: 25, value: 450, unit: " lx" }
    ],
    legend: [
      { color: "#02C8A7", label: "Actuador activo" },
      { color: "#F9BE02", label: "Advertencia" },
      { color: "#F53240", label: "Alarma gas" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 190" width="100%" height="auto" role="img" aria-label="Estación multi-sensor">' +
        '<rect x="0" y="0" width="680" height="190" rx="12" fill="#1A132B"/>' +
        '<rect x="26" y="28" width="145" height="60" rx="10" fill="#281D42" stroke="#7CDBD5"/>' +
        '<text x="98" y="50" text-anchor="middle" fill="#CBD5E1" font-size="11">VENTILADOR PWM</text>' +
        '<text id="ms_fan" x="98" y="74" text-anchor="middle" fill="#F8FAFC" font-size="18" font-weight="700">0</text>' +
        '<rect x="188" y="28" width="145" height="60" rx="10" fill="#281D42" stroke="#02C8A7"/>' +
        '<text x="260" y="50" text-anchor="middle" fill="#CBD5E1" font-size="11">RELÉ DE RIEGO</text>' +
        '<text id="ms_riego" x="260" y="74" text-anchor="middle" fill="#F8FAFC" font-size="18" font-weight="700">OFF</text>' +
        '<rect x="350" y="28" width="145" height="60" rx="10" fill="#281D42" stroke="#F53240"/>' +
        '<text x="422" y="50" text-anchor="middle" fill="#CBD5E1" font-size="11">ALARMA GAS MQ</text>' +
        '<text id="ms_gas" x="422" y="74" text-anchor="middle" fill="#22C55E" font-size="18" font-weight="700">OK</text>' +
        '<rect x="512" y="28" width="142" height="60" rx="10" fill="#281D42" stroke="#F9BE02"/>' +
        '<text x="583" y="50" text-anchor="middle" fill="#CBD5E1" font-size="11">LUZ APOYO</text>' +
        '<text id="ms_luz" x="583" y="74" text-anchor="middle" fill="#F8FAFC" font-size="18" font-weight="700">OFF</text>' +
        '<rect x="26" y="114" width="628" height="48" rx="10" fill="#281D42"/>' +
        '<text id="ms_serial" x="340" y="143" text-anchor="middle" fill="#7CDBD5" font-size="13" font-family="monospace">temp=26.0,hum=45.0,gas=140,luz=450,fan=0,riego=0,alarmGas=0</text>' +
        '</svg>';

      var eFan = stage.querySelector("#ms_fan");
      var eRiego = stage.querySelector("#ms_riego");
      var eGas = stage.querySelector("#ms_gas");
      var eLuz = stage.querySelector("#ms_luz");
      var eSer = stage.querySelector("#ms_serial");

      function update(st) {
        var temp = Number(st.values.temp);
        var hum = Number(st.values.hum);
        var gas = Number(st.values.gas);
        var luz = Number(st.values.luz);
        var alarmGas = gas >= 400;
        var fan = alarmGas ? 255 : (temp >= 32 ? 255 : (temp >= 28 ? 160 : 0));
        var riego = hum <= 35;
        var apoyo = luz < 250;

        eFan.textContent = String(fan);
        eFan.setAttribute("fill", fan > 0 ? "#02C8A7" : "#F8FAFC");
        eRiego.textContent = riego ? "ON" : "OFF";
        eRiego.setAttribute("fill", riego ? "#02C8A7" : "#F8FAFC");
        eGas.textContent = alarmGas ? "ALARMA" : "OK";
        eGas.setAttribute("fill", alarmGas ? "#F53240" : "#22C55E");
        eLuz.textContent = apoyo ? "ON" : "OFF";
        eLuz.setAttribute("fill", apoyo ? "#F9BE02" : "#F8FAFC");
        eSer.textContent = "temp=" + temp.toFixed(1) + ",hum=" + hum.toFixed(1) + ",gas=" + gas +
          ",luz=" + luz + ",fan=" + fan + ",riego=" + (riego ? 1 : 0) + ",alarmGas=" + (alarmGas ? 1 : 0);
      }
      api.setUpdate(update);
      update(state);
    }
  });
})(window.WikiAnim);
