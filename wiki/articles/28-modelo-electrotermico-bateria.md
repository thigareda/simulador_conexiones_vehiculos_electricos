# 28 · Motor electrotérmico de batería, parámetros y casos V1–V7

> **Resumen didáctico.** Este artículo documenta el modelo electrotérmico de 6 estados del Laboratorio de Baterías (`batteryLab`): leyes de degradación, límites de *derating*, base de 9 químicas, catálogo de celdas, cargas auxiliares y los 7 casos de validación `V1–V7`.

## Conceptos clave

- **Modelo de 6 estados.** Corriente `I(t) = P_bat / max(V_t, 1.0)`, tensión `V_t = V_oc(SOC) − I·R_int`, `SOC(t+dt)`, calor Joule `Q = I²·R_int·dt`, temperatura `dT/dt` y ley de Peukert [Anexo D.1].
- **Cuádruple calor al duplicar C-rate.** Como `Q = I²·R_int·dt`, duplicar la corriente cuadruplica la generación de calor [Anexo D.1].
- **Límites térmicos (*derating*).** `≤ 45 °C`: 100 % potencia; `45–55 °C`: cae a 30 %; `55–60 °C`: cae a 0 %; `≥ 60 °C`: corte de protección [Anexo D.3].
- **Carga en frío.** `T ≤ 0 °C` limita la carga a `≤ 0.3C` para evitar *lithium plating* [Anexo D.3].
- **Regeneración por SOC y velocidad.** `SOC > 80 %` cancelada; `70–80 %` modulada; `v < 5 km/h` nula [Anexo D.3].

## Desarrollo

### Simulación en vivo del modelo electrotérmico

:::anim soc-fuga-termica-bms "Simulación interactiva · Modelo electrotérmico BMS, C-rate y falla térmica R×10 (caso V6) [Anexo D.1] [Anexo D.9]"

### Los 7 casos de validación (`V1–V7`)

| Caso | Qué verifica | Resultado esperado | Fuente |
|---|---|---|---|
| **V1 · BEV urbano 40 kWh** | Configuración | `125S1P → 400 V, 100 Ah, 300 kg, 133 Wh/kg, 80 kW a 2C` | [Anexo D.9] |
| **V2 · Regímenes** | Calor y tensión | `0.5C/1C/2C → 394/388/376 V` y `+9/+18/+36 K` | [Anexo D.9] |
| **V3 · Auxiliares** | Autonomía | `400 → 353 km` con A/C (`−12 %`) → `305 km` con PTC (`−24 %`) | [Anexo D.9] |
| **V4 · Arranque en frío** | `R_int(T)` | `5 → 7.5 → 9.5 mΩ` y `10.5 → 9.75 → 9.15 V` con `300 A` | [Anexo D.9] |
| **V5 · Autodescarga** | Reposo | LFP `12 %` a 6 meses (`25 °C`) y `24 %` (`35 °C`) | [Anexo D.9] |
| **V6 · Celda `R × 10`** | Falla térmica | `225 W` en celda fallada vs `22.5 W`; invisible en voltaje de pack | [Anexo D.9] |
| **V7 · Frenada** | Regeneración | `142 kJ ≈ 0.039 kWh` en `≈ 3 s` a `0.8C (48 kW)` | [Anexo D.9] |

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Corte térmico por protección | `T ≥ 60 °C` | [Anexo D.3] |
| Ventana útil de SOC | `10–90 %` | [F31·s25] |
| Densidad energética LFP / NCM | `100–180` / `150–250 Wh/kg` | [Anexo D.5] |
| Carga parásita de `50 mA` | `1.2 Ah/día` (`36 Ah/mes`) | [Anexo D.7] |

## Errores frecuentes

- **Comparar supercondensadores en kWh/kg.** Su energía específica real es `5–10 Wh/kg` (no kWh/kg), aunque su densidad de potencia llega a `5 000–10 000 W/kg` [Anexo D.5].

## Demo relacionada

Abre el **Laboratorio de Baterías** (`batteryLab`) para reproducir cualquiera de los 7 casos `V1–V7` e inyectar fallas en 4 niveles.
