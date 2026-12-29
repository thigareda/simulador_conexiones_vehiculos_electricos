/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("iot-protocolos-bus", {
    title: "Buses y protocolos IoT (UART · I2C · SPI · MQTT)",
    subtitle: "Comparador visual de topología, líneas de señal y flujo de tramas.",
    modes: [
      { id: "uart", label: "UART" },
      { id: "i2c", label: "I2C" },
      { id: "spi", label: "SPI" },
      { id: "mqtt", label: "MQTT" }
    ],
    legend: [
      { color: "#7CDBD5", label: "Datos / Payload" },
      { color: "#F9BE02", label: "Reloj / Broker" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 165" width="100%" height="auto" role="img" aria-label="Protocolos IoT">' +
        '<rect x="0" y="0" width="680" height="165" rx="12" fill="#1A132B"/>' +
        '<rect x="40" y="45" width="140" height="70" rx="10" fill="#281D42" stroke="#02C8A7" stroke-width="2"/>' +
        '<text id="pb_left" x="110" y="85" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">ARDUINO / ESP32</text>' +
        '<rect x="500" y="45" width="140" height="70" rx="10" fill="#281D42" stroke="#7CDBD5" stroke-width="2"/>' +
        '<text id="pb_right" x="570" y="85" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700">PC PYTHON</text>' +
        '<line class="ddk-flow" x1="180" y1="68" x2="500" y2="68" stroke="#7CDBD5" stroke-width="4" stroke-dasharray="12 8"/>' +
        '<line class="ddk-flow ddk-flow--rev" x1="180" y1="95" x2="500" y2="95" stroke="#F9BE02" stroke-width="4" stroke-dasharray="12 8"/>' +
        '<text id="pb_line1" x="340" y="58" text-anchor="middle" fill="#7CDBD5" font-size="12">TX → RX (Trama CSV/JSON)</text>' +
        '<text id="pb_line2" x="340" y="118" text-anchor="middle" fill="#F9BE02" font-size="12">RX ← TX (Comandos)</text>' +
        '<text id="pb_info" x="340" y="146" text-anchor="middle" fill="#CBD5E1" font-size="12">UART: asíncrono punto a punto · 9600–115200 bps</text>' +
        '</svg>';

      var r = stage.querySelector("#pb_right");
      var l1 = stage.querySelector("#pb_line1");
      var l2 = stage.querySelector("#pb_line2");
      var inf = stage.querySelector("#pb_info");
      var MODES = {
        uart: ["PC PYTHON", "TX → RX (Trama CSV/JSON)", "RX ← TX (Comandos)", "UART: asíncrono punto a punto · 9600–115200 bps"],
        i2c: ["OLED / SHT31", "SDA (Datos bidireccional)", "SCL (Reloj maestro)", "I2C: bus de 2 hilos con direcciones de 7 bits"],
        spi: ["SD / RF24", "MOSI / MISO (Full-duplex)", "SCK + CS (Reloj rápido)", "SPI: alta velocidad · selección individual por CS"],
        mqtt: ["BROKER + DASH", "PUB didaktikos/iot/nodo1", "SUB didaktikos/iot/cmd", "MQTT: publicación/suscripción sobre TCP/TLS"]
      };
      function update(st) {
        var m = MODES[st.mode] || MODES.uart;
        r.textContent = m[0];
        l1.textContent = m[1];
        l2.textContent = m[2];
        inf.textContent = m[3];
      }
      api.setUpdate(update);
      update(state);
    }
  });
})(window.WikiAnim);
