# 16 · OBC, carga lenta de CA, carga rápida de CC y convertidor CC-CC

> **Resumen didáctico.** El vehículo eléctrico se carga de dos formas: en CA mediante el cargador a bordo (OBC, `3.3–11 kW`) y en CC directa desde la estación rápida (`120 kW+`), mientras el convertidor CC-CC sustituye al alternador manteniendo la red auxiliar de `12 V`.

## Conceptos clave

- **OBC (*On-Board Charger*).** Convierte CA de la red en CC regulada para la batería: potencias típicas `3.3 / 6.6 / 11 kW`, eficiencia `94–96 %`, factor de potencia `PF > 0.95` [F76·s12].
- **Ventana de tensión vista por el OBC.** De `280 V` (SOC bajo) hasta `420 V` (batería llena en plataforma 400 V) [F76·s16].
- **Carga lenta vs rápida (pack 60 kWh).** CA `7 kW` tarda `8–10 h`; CC `120 kW` alcanza el `80 %` en `30 min` [F77·s05].
- **Normas chinas de carga CC.** `GB/T 20234.3` (conector), `GB/T 27930` (protocolo CAN), `GB/T 18487` (sistema) [F77·s18].
- **Toma CC GB/T.** `9 pines`: `DC+`, `DC−`, `PE`, `CC1`, `CC2`, `S+`, `S−`, `A+`, `A−` [F77·s19].
- **Convertidor CC-CC.** Reduce alta tensión (`300–800 V+`) a `13.5–14.5 V` con eficiencia `> 95 %` [F78·s06] [F78·s03].

## Desarrollo

### Comparativa OBC (CA) frente a carga rápida (CC)

| Parámetro | Carga lenta CA (OBC) | Carga rápida CC | Fuente |
|---|---|---|---|
| Quién rectifica | OBC dentro del vehículo | Cargador externo (estación) | [F76·s07] [F77·s05] |
| Potencia típica | `3.3 / 6.6 / 11 kW` | `60–350 kW` | [F76·s12] [F77·s05] |
| Tiempo (60 kWh) | `8–10 h` (a 7 kW) | `30 min` → `80 %` (a 120 kW) | [F77·s05] |
| Factor de potencia / eficiencia | `PF > 0.95` · `94–96 %` | Control directo por BMS vía CAN | [F76·s12] [F77·s18] |

:::anim carga-cccv-obc-dc "Animación interactiva · Curva de carga CC-CV y comparativa CA 7 kW vs CC 120 kW [F76·s12] [F77·s05]"

![Puente completo del convertidor con transistores Q1 a Q4.](../site/media/wiki/f16/s15_04_interna_del_obc.jpg "Fig. 16.1 · Puente completo del convertidor del OBC con transistores Q1 a Q4. [F76·s15] · Confianza A")

![Comparativa de topologías del cargador: CC-CC, resonante LLC y conmutación suave.](../site/media/wiki/f16/s16_04_interna_del_obc.jpg "Fig. 16.2 · Topologías internas del OBC: CC-CC, LLC y conmutación suave. [F76·s16] · Confianza A")

![Esquema del circuito de potencia del OBC: entrada, PFC, transformador y salida.](../site/media/wiki/f16/s07_01_02_composicion_y_flujo_de_trabajo_del_si.jpg "Fig. 16.3 · Circuito de potencia del OBC: entrada, PFC, transformador y salida. [F76·s07] · Confianza A")

### Convertidor CC-CC y red de 12 V

El convertidor CC-CC reemplaza al alternador del auto de combustión. Si falla, la batería de `12 V` se descarga, caen VCU/BMS y se abren los contactores de alta tensión [F78·s06] [Anexo D.8].

![Esquema de conversión de corriente en la red auxiliar.](../site/media/wiki/f16/s05_04_alimentacion.jpg "Fig. 16.4 · Esquema de alimentación y conversión de potencia. [F78·s05] · Confianza A")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| OBC: potencia, eficiencia y PF | `3.3 / 6.6 / 11 kW` · `94–96 %` · `PF > 0.95` | [F76·s12] |
| Tensión de batería vista por el OBC | `280 V → 420 V` | [F76·s16] |
| Carga lenta vs rápida (60 kWh) | `7 kW: 8–10 h` · `120 kW: 30 min → 80 %` | [F77·s05] |
| Convertidor CC-CC | eficiencia `> 95 %` · salida `13.5–14.5 V` | [F78·s06] |

## Errores frecuentes

- **Creer que la carga rápida pasa por el OBC.** La carga rápida en CC evita el OBC y entra directo al pack vía contactores de carga rápida [F77·s05].
- **Culpar a la batería de 12 V cuando el auto se apaga en marcha.** Si la salida del CC-CC no marca `13.5–14.5 V`, el problema está en el convertidor o su fusible de AT [F78·s06].

## Demo relacionada

En el **Laboratorio de Baterías** (`batteryLab`), simula una carga rápida a `2C` y observa la transición de corriente constante (CC) a tensión constante (CV) al acercarse al `80–90 %` de SOC.
