# 14 · VCU, gestión de energía y modos de operación

> **Resumen didáctico.** La Unidad de Control del Vehículo (VCU) es el cerebro de nivel superior del NEV: interpreta las demandas del conductor, arbitra el par hacia el MCU, gobierna los modos de operación y coordina la recuperación de energía con seguridad funcional ASIL-D.

## Conceptos clave

- **VCU (*Vehicle Control Unit*).** Controlador maestro que coordina BMS, MCU, OBC, PDU y climatización por bus CAN [F72·s06].
- **Seguridad funcional.** Diseñada bajo norma **ISO 26262 · ASIL-D** [F72·s29].
- **Tiempo de respuesta.** Ciclo de reacción típico de `50 ms` ante comandos y fallas [F72·s30].
- **Modo *limp home* (emergencia).** Limita la velocidad a `20–50 km/h` ante fallas no críticas para permitir llegar a taller [F72·s30].
- **Recuperación de energía al frenar.** Aporta hasta `30 %` de recuperación y `15–20 %` de mejora en autonomía combinada [F72·s30].
- **Umbral de modo EV.** Requiere `SOC > 20–25 %` para operar en tracción eléctrica plena [F73·s13].

## Desarrollo

### Arquitectura y funciones de la VCU

La VCU recibe señales de pedal de acelerador (doble pista redundante), pedal de freno, selector de marchas (`P/R/N/D`), estado del BMS y velocidad de ruedas. Con ello calcula el par solicitado (`VCU_MCU`, cada `20 ms`) y habilita los contactores de alta tensión [F72·s06] [F52·Sheet1]. El software de control de un vehículo moderno supera los `200 millones` de líneas de código [F72·s30].

:::anim arbitraje-vcu-modos "Animación interactiva · Arbitraje de par en VCU (ASIL-D, 50 ms) y modos operativos [F72·s29] [F72·s30]"

![Diagrama de arquitectura de la VCU y los subsistemas que coordina.](../site/media/wiki/f14/s06_01_arquitectura.jpg "Fig. 14.1 · Diagrama de arquitectura de la VCU y los subsistemas que coordina. [F72·s06] · Confianza A")

![Esquema del sistema de batería con módulos, BMS, OBC y PTC.](../site/media/wiki/f14/s08_04_sistema_de_bateria.jpg "Fig. 14.2 · Esquema del sistema de batería con módulos, BMS, OBC y PTC. [F73·s08] · Confianza A")

### Modos de funcionamiento y gestión de energía

| Modo / Estado | Condición principal | Acción de la VCU | Fuente |
|---|---|---|---|
| **Arranque / Ready** | HVIL cerrado, aislamiento OK, freno pisado | Ordena secuencia de precarga al BMS/PDU | [F73·s09] |
| **Tracción normal** | `SOC > 20–25 %`, `T_bat ≤ 45 °C` | Entrega 100 % del par mapeado | [F73·s13] |
| **Frenado regenerativo** | `SOC < 80 %`, `v ≥ 5 km/h` | Invierte par del MCU para recargar batería | [F72·s30] |
| **Limp home** | Falla moderada de sensor o derating | Limita potencia y velocidad a `20–50 km/h` | [F72·s30] |

![Esquema de interacción entre el paquete de baterías, control de AT y cargas.](../site/media/wiki/f14/s09_01_controladores.jpg "Fig. 14.3 · Interacción entre paquete de baterías, control de alta tensión y cargas. [F73·s09] · Confianza A")

![Esquema de la red CAN del vehículo con los nodos de control.](../site/media/wiki/f14/s22_01_red_del_vehiculo_bus_can.jpg "Fig. 14.4 · Red CAN del vehículo con los nodos de control y el bus de datos. [F72·s22] · Confianza A")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Seguridad funcional de la VCU | `ISO 26262 · ASIL-D` | [F72·s29] |
| Tiempo de respuesta de la VCU | `50 ms` | [F72·s30] |
| Velocidad en modo *limp home* | `20–50 km/h` | [F72·s30] |
| Recuperación de energía en frenado | hasta `30 %` | [F72·s30] |
| Mejora de autonomía combinada | `15–20 %` | [F72·s30] |
| Umbral de SOC para modo EV | `> 20–25 %` | [F73·s13] |

## Errores frecuentes

- **Confundir VCU con BMS.** El BMS protege y estima el estado de las celdas; la VCU decide el par, la marcha y la estrategia energética global [F72·s06].
- **Atribuir la falta de regeneración a una falla del motor.** Cuando `SOC > 80 %` o `v < 5 km/h`, la VCU cancela intencionalmente la regeneración [Anexo D.3].

## Demo relacionada

En el simulador de **Autonomía** (`autonomy`), prueba los ciclos NEDC, WLTC y CLTC observando cómo cambia el consumo neto cuando activas o desactivas la recuperación de frenado.
