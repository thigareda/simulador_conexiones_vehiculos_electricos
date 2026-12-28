# 20 · Eje de tracción integrado (e-axle) y puntos de falla del tren motriz

> **Resumen didáctico.** El eje de tracción integrado (*e-axle*) reúne motor, inversor y reductor/diferencial en una sola carcasa («3 en 1» hasta «varios en uno»), superando el `95 %` de eficiencia mecánica y reduciendo peso, volumen y cableado de alta tensión.

## Conceptos clave

- **Eje de tracción integrado (*e-axle*).** Unidad compacta que integra motor eléctrico, reductor y diferencial [F67·s06].
- **Eficiencia del conjunto.** Supera el `95 %` en el tren motor-reductor-diferencial [F67·s06].
- **Integración «3 en 1» → «varios en uno».** Parte de motor + inversor + reductor y evoluciona añadiendo PDU, OBC, CC/CC y VCU [F67·s18].
- **NVH (*Noise, Vibration, Harshness*).** Al desaparecer el ruido del motor de combustión, cobran protagonismo el silbido de engranes y armónicos electromagnéticos [F67].
- **Puntos de falla de tracción.** Aislamiento de devanados, fallas de resolver/encoder, desgaste de rodamientos por corrientes parásitas y falla de módulos IGBT [F71·s05].

## Desarrollo

### Arquitectura integrada y cadena de par

:::anim reductor-diferencial-eaxle "Animación interactiva · Reductor de engranes y diferencial en e-axle: recta vs curva [F67·s06]"

![Cadena de energía: batería, motor, reductor, diferencial y ruedas.](../site/media/wiki/f20/s08_01_general_del_principio_de.jpg "Fig. 20.1 · Cadena de energía del vehículo: batería, motor, reductor, diferencial y ruedas. [F67·s08] · Confianza A")

![Mapa conceptual del sistema de eje integrado.](../site/media/wiki/f20/s28_01_repaso_de_los_conocimientos_esenciales_d.jpg "Fig. 20.2 · Mapa conceptual del eje de tracción integrado. [F67·s28] · Confianza A")

![Composición básica de un sistema de tracción.](../site/media/wiki/f20/s05_01_composicion_basica_de_un_sistema_de_trac.jpg "Fig. 20.3 · Composición básica de un sistema de tracción. [F71·s05] · Confianza A")

![Flujo de energía entre batería, motor y ruedas.](../site/media/wiki/f20/s04_04_definicion_y_funcion_del_sistema_de_trac.jpg "Fig. 20.4 · Flujo de energía entre batería, motor y ruedas. [F71·s04] · Confianza A")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Eficiencia del eje integrado | `> 95 %` | [F67·s06] |
| Grado base de integración | `3 en 1` (motor + inversor + reductor) | [F67·s18] |
| Tendencia de plataforma | `varios en uno` (7-en-1 / 8-en-1) | [F67·s18] |
| Pérdidas típicas de transmisión EV | `< 5 %` | [F67·s06] |

## Errores frecuentes

- **Asumir que el e-axle no requiere aceite.** El reductor y diferencial integrados requieren lubricación específica (y a veces enfriamiento por aceite dieléctrico) [F67].
- **Ignorar el resolver al desmontar.** Un desfase angular tras rearmar provoca pérdida de par o código de falla de posición de rotor [F71·s05].

## Demo relacionada

En **E-Prix Didaktikos** (`eprix`), compara el desempeño de aceleración y consumo al variar la masa del vehículo y la entrega de potencia del tren motriz.
