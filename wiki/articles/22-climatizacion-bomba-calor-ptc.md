# 22 · Climatización con bomba de calor y PTC

> **Resumen didáctico.** Sin calor residual de un motor de combustión, calentar la cabina en invierno consume energía directa de la batería: un calentador PTC (`3–6 kW`) reduce la autonomía hasta `24 %`, mientras la bomba de calor (`COP 2.8–3.5`) recorta ese consumo a la mitad.

## Conceptos clave

- **Calefacción PTC.** Resistencia cerámica de coeficiente positivo (`3–6 kW`), simple pero con eficiencia máxima de `1:1` (`COP ≈ 1`) [Anexo D.7].
- **Bomba de calor automotriz.** Ciclo de refrigeración reversible (`1.5–3 kW` eléctricos) con coeficiente de desempeño `COP 2.8–3.5` [Anexo D.7] [F81·s07].
- **Impacto en autonomía (caso V3).** De `400 km` base baja a `353 km` con A/C (`−12 %`) y a `305 km` con PTC (`−24 %`) [Anexo D.9].
- **Compresor eléctrico de AT.** Alimentado desde el bus de alta tensión (PDU) con inversor propio [F81·s09].
- **Integración térmica.** Recupera calor de motor, inversor y batería para asistir a la bomba de calor en clima frío [F81·s33].

## Desarrollo

### Comparativa PTC vs Bomba de calor

| Tecnología | Potencia eléctrica | COP típico | Impacto en autonomía (V3) | Fuente |
|---|---|---|---|---|
| Aire acondicionado (verano) | `3–6 kW` | — | `−12 %` (`400 → 353 km`) | [Anexo D.7] [Anexo D.9] |
| Calefacción PTC (invierno) | `3–6 kW` | `≈ 1.0` | `−24 %` (`400 → 305 km`) | [Anexo D.7] [Anexo D.9] |
| Bomba de calor (invierno) | `1.5–3 kW` | `2.8–3.5` | Menor pérdida invernal | [Anexo D.7] [F81·s07] |

:::anim bomba-calor-hvac "Animación interactiva · Ciclo reversible de bomba de calor, A/C y calefacción PTC [F81·s07] [Anexo D.7]"

![Esquema eléctrico del sistema de bomba de calor con sensores y actuadores.](../site/media/wiki/f22/s09_01_02_sistema_de_bomba_de_calor_componentes.jpg "Fig. 22.1 · Esquema eléctrico del sistema de bomba de calor con sensores y actuadores. [F81·s09] · Confianza A")

![Esquema del circuito de climatización superpuesto a la silueta del vehículo.](../site/media/wiki/f22/s33_05_conclusiones.jpg "Fig. 22.2 · Circuito de climatización integrado en el vehículo. [F81·s33] · Confianza A")

![Esquema del sistema de calefacción con bomba y difusores.](../site/media/wiki/f22/s11_05_02_sistema_de.jpg "Fig. 22.3 · Sistema de calefacción con bomba y difusores. [F81·s11] · Confianza A")

![Esquema funcional del ciclo de bomba de calor.](../site/media/wiki/f22/s07_03_02_sistema_de_bomba_de_calor_principio_d.jpg "Fig. 22.4 · Principio funcional del ciclo de bomba de calor. [F81·s07] · Confianza A")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Calefacción PTC | `3–6 kW` | [Anexo D.7] |
| Bomba de calor | `1.5–3 kW` (`COP 2.8–3.5`) | [Anexo D.7] |
| Pérdida autonomía A/C / PTC (V3) | `−12 %` / `−24 %` | [Anexo D.9] |
| Ciclo de servicio típico en verano/invierno | `40–80 %` / `30–70 %` | [Anexo D.7] |

## Errores frecuentes

- **Usar aceite PAG conductor en el compresor eléctrico de AT.** Debe usarse aceite dieléctrico POE; el PAG reduce el aislamiento del estator del compresor y dispara falla de AT [F81].
- **Suponer que la bomba de calor elimina por completo el PTC.** En temperaturas extremas bajo cero suele apoyarse brevemente con PTC [F81·s07].

## Demo relacionada

En el simulador de **Autonomía** (`autonomy`), activa las cargas auxiliares de climatización y compara el consumo en Wh/km frente a conducción sin clima.
