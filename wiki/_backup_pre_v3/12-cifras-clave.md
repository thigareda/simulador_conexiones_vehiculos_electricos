# 12 · Cifras clave

> **Resumen didáctico.** La tabla de consulta rápida del curso: cada cifra con su fuente para poder auditarla. No sustituye al artículo del tema; sirve para verificar un dato antes de usarlo en una práctica, un examen o una diapositiva.

## Tabla de consulta rápida

| Tema | Cifra | Fuente |
| --- | --- | --- |
| Eficiencia motor eléctrico / combustión | 90–95 % / 30–35 % | [F30·s10] |
| Pérdida de energía al frenar en ciudad | 44 % (1 287 / 2 947 kJ) | [F30·s29] |
| Ganancia de autonomía por regeneración | +10 a 30 % en ciudad | [F30·s19] |
| Autonomía del ejercicio 4b | 232 km (50 kWh, 1 700 kg, 60 km/h) | [F30·s25] |
| Autonomía del ejercicio 9b | 208 km (30 kWh, 1 500 kg, 60 km/h) | [F31·s34] |
| Pack del ejercicio 9b | 95S2P, 190 celdas, 351,5 V, 50 Ah | [F31·s34] |
| Densidad litio / plomo | 150–250 / 30–40 Wh/kg | [F31·s16] |
| Tensión de celda litio / plomo / NiMH | 3,7 / 2,0 / 1,2 V | [F31·s14] |
| Ensayos de seguridad de batería | 12 en 4 categorías | [F31·s11] |
| Eficiencia de pila PEM | 40–60 % | [F31·s53] |
| Presión de tanque de H₂ | 35 MPa (China) / 70 MPa (fuera) | [F31·s58] |
| Ganancia de espacio de Blade | 40 → 60 % (+50 %) | [F31·s64] |
| Autonomía eléctrica EREV / total | ≈200 / ≈1 000 km | [F30·s43] |
| Ventas NEV China 2023 | 9,5 M; 35,7 % penetración | [F1·s36] |
| Ventas electrificadas México 2025 | 147 000; 9,4 %; HEV 76,5 % | [F1·s39] |
| Ventas electrificadas México 1S-2026 | 95 000; 12,6 % | [F1·s39] |
| BYD NEV 2025 | >4,6 M | [F3·s05] |
| Tesla 2025 | ≈1,655 M | [F3·s02] |
| Geely 2025 | 1 687 767 NEV; 56 % | [F3·s20] |
| Precio Seagull / MINIEV / Xingyuan | 69 800 / 28 800–50 000 / 65 800 CNY | [F3·s06] [F3·s17] [F3·s21] |
| Costo por km BEV China | 0,05–0,1 CNY (casa) | [F1·n07] |
| IGBT | 300–2 000 CNY; 1200–1700 V | [F2·n19] |
| NOM-194 | 400–3 857 kg | [F20·p01] |
| Umbral LGMSV | 25 km/h y 35 kg | [F19·p21] |
| Vigencia de especialidad | 25–35 créditos; 1–3 años (manual) / 2–3 (procedimiento) | [F21·p14] [F22·p03] |
| Funciones del BMS | 10 | [F35·s06] |
| Métodos de medición de tensión | 4 (ADC por celda, modo común, diferencial, AFE) | [F35·s13] |
| Shunt de ejemplo | 0,1 mΩ × 100 A = 10 mV; P = 1 W | [F35·s19] |
| Termistor NTC | 5 V, 1 kΩ; 25 °C → 2,50 V; 800 Ω → 2,22 V | [F35·s22] |
| BMS del Prius | 14 puntos de tensión; 3 sensores de T; 1 de corriente | [F35·s25] |
| Versión didáctica del BMS | 45 → 59 diapositivas; 4 bloques; 59 notas | [F36·s01] |
| Energía para igualar 20 mV | 50 Ah × 0,020 V = 1 Wh por celda | [F36·s42] |
| Coulomb counting | 100 Ah, 20 A, 0,5 h → 10 Ah → 10 % de SOC | [F36·s53] |
| Umbral de seguridad eléctrica | 36 V CA / 60 V CC (50 V CA · 120 V CC como límite de norma) | [F38·s10] [F41·s25] |
| Corriente letal | 30-50 mA (fibrilación) | [F38·s10] |
| Aislamiento mínimo del sistema de AT | 100 Ω/V | [F38·s15] |
| Margen de guantes aislantes | 1,5× → 400 V pide ≥1000 V; 800 V pide ≥1500 V | [F41·s36] |
| Espera tras el corte de AT | 5-10 min (descarga de condensadores) | [F41·s47] |
| Plataformas de voltaje | 400 V: 230-450 V · 800 V: 550-930 V | [F38·s03] |
| Regla de balanceo | nº de resistencias = nº de grupos en serie (S) | [F40·s01] |
| Casos de balanceo | Wuling 26S1P → 26 R · Audi e-tron 36×(3S4P) → 108 R | [F40·s01] [F40·s02] |
| Balanceo pasivo | 50-200 mA; 0 % de eficiencia; horas | [F41·s11] |
| Balanceo activo | 1-10 A; 80-90 % de eficiencia; minutos | [F41·s12] |
| C-rate | I ÷ Cn; propiedad intensiva de la celda | [F31·s18] [F31·s22] |
| Ventana útil de SOC | 10-90 % | [F31·s25] |

## Cómo leer la tabla

- **La columna Fuente no es decorativa.** Una cifra sin cita no se usa en el curso: `[F#·s##]` remite a una diapositiva, `[F#·n##]` a las notas del orador y `[F#·p##]` a una página del documento.
- **Distingue dato de inferencia.** Las cifras de mercado y de norma son datos; las autonomías calculadas (232 km, 208 km) son resultados de un ejercicio y dependen de sus supuestos.
- **No mezcles unidades.** Capacidad en Ah, energía en kWh, potencia en kW y régimen en C son magnitudes distintas: la tabla las separa para que no se confundan.
- **Tres métricas quedan fuera de esta tabla.** Las 16 combinaciones del E-Prix, el margen del ledger de energía y los siete casos de validación pertenecen a la capa de plataforma y se citan en el conocimiento acumulado con referencia interna a §21; se documentan en la sección **Plataforma** de la landing.

Fuente: `Conocimiento_acumulado.md` §Anexo A.
