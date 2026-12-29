/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
(function (W) {
  "use strict";
  if (!W) return;
  W.register("motor-bldc-conmutacion", {
    title: "Conmutación de 6 pasos y sensores Hall en motor BLDC",
    legend: [
      { color: "#F53240", label: "Fase energizada (+)" },
      { color: "#7CDBD5", label: "Retorno (−)" },
      { color: "#22C55E", label: "Sensores Hall" }
    ],
    mount: function (stage, state, api) {
      stage.innerHTML =
        '<svg viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="190" cy="90" r="64" fill="#1A132B" stroke="#7CDBD5" stroke-width="2"/>' +
        '<g id="bldc_rotor"><rect x="172" y="55" width="36" height="70" rx="8" fill="#F9BE02"/>' +
        '<text x="190" y="76" fill="#1A132B" font-size="11" font-weight="800" text-anchor="middle">N</text>' +
        '<text x="190" y="114" fill="#1A132B" font-size="11" font-weight="800" text-anchor="middle">S</text></g>' +
        '<rect x="330" y="34" width="310" height="112" rx="10" fill="#1A132B" stroke="#914499" stroke-width="2"/>' +
        '<text x="485" y="60" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">Secuencia de conmutación (6 pasos)</text>' +
        '<text id="bldc_step" x="485" y="92" fill="#02C8A7" font-size="15" font-weight="800" text-anchor="middle"></text>' +
        '<text id="bldc_hall" x="485" y="120" fill="#CBD5E1" font-size="12" text-anchor="middle"></text>' +
        '</svg>';
      var steps = [
        ["Paso 1: U+ → V−", "Hall: 101 · 0°"],
        ["Paso 2: U+ → W−", "Hall: 100 · 60°"],
        ["Paso 3: V+ → W−", "Hall: 110 · 120°"],
        ["Paso 4: V+ → U−", "Hall: 010 · 180°"],
        ["Paso 5: W+ → U−", "Hall: 011 · 240°"],
        ["Paso 6: W+ → V−", "Hall: 001 · 300°"]
      ];
      var acc = 0;
      api.loop(function (dt) {
        acc += dt * 1.4;
        var idx = Math.floor(acc) % 6;
        stage.querySelector("#bldc_rotor").setAttribute("transform", "rotate(" + (idx * 60) + " 190 90)");
        stage.querySelector("#bldc_step").textContent = steps[idx][0];
        stage.querySelector("#bldc_hall").textContent = steps[idx][1];
      });
    }
  });
})(window.WikiAnim);
