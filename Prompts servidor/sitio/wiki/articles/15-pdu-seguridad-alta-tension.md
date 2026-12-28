# 15 · PDU, circuitos y seguridad avanzada de alta tensión

> **Resumen didáctico.** La Unidad de Distribución de Potencia (PDU) reparte la alta tensión hacia inversor, OBC, compresor A/C, PTC y CC/CC; su circuito de precarga y el bucle HVIL evitan corrientes de irrupción destructivas y exposición a tensiones letales.

## Conceptos clave

- **PDU (*Power Distribution Unit*).** Caja central de distribución de alta tensión con contactores principales, fusibles, sensores y derivaciones [F74·s06].
- **Irrupción sin precarga.** Conectar la batería directo al condensador del inversor genera picos de **varios miles de amperios** que sueldan contactores [F74·s14].
- **Fin de precarga.** Ocurre cuando la tensión del bus (`V3`) alcanza el `90–95 %` de la tensión de batería [F74·s15].
- **Fusibles de alta tensión.** Especificados para `500–1 000 V` con capacidad de ruptura `> 20 kA` [F75·s17].
- **Umbral de alta tensión.** `CC > 60 V` y `CA > 38 V` [F75·s06].
- **HVIL (*High Voltage Interlock Loop*).** Bucle continuo de baja tensión que atraviesa todos los conectores de AT; si se abre, corta la alta tensión antes de separar pines [F75·s25].

## Desarrollo

### Secuencia de precarga y topología de la PDU

1. Cierra el contactor negativo principal (`K−`).
2. Cierra el contactor de precarga (`K_p`) en serie con la resistencia de precarga (`R_p`).
3. El condensador de enlace CC se carga suavemente hasta `V3 = 90–95 %` de `V_bat` [F74·s15].
4. Cierra el contactor positivo principal (`K+`) y se abre `K_p`.

:::anim precarga-pdu-at "Animación interactiva · Secuencia de precarga en PDU, bucle HVIL y descarga segura [F74·s14]"

![Diagrama de bloques del sistema de potencia y fusible de alto voltaje.](../site/media/wiki/f15/s19_05_fusible_de_alto_voltaje.jpg "Fig. 15.1 · Diagrama de bloques del sistema de potencia y fusible de alto voltaje. [F74·s19] · Confianza A")

![Circuito de potencia y control: rectificador, PFC, puente y transformador.](../site/media/wiki/f15/s15_02_principio_de.jpg "Fig. 15.2 · Circuito de potencia y control en etapa de alta tensión. [F74·s15] · Confianza A")

![Esquema de ubicación y conectividad de la PDU en el vehículo.](../site/media/wiki/f15/s06_06_ubicacion_y_conectividad_de_la_pdu_en_el.jpg "Fig. 15.3 · Ubicación y conectividad de la PDU en el vehículo. [F74·s06] · Confianza A")

![Análisis topológico del circuito de alta tensión.](../site/media/wiki/f15/s25_01_analisis_topologico_de_circuitos_tipicos.png "Fig. 15.4 · Análisis topológico del circuito de alta tensión: batería, PDU, cargador, VCU y motor. [F75·s25] · Confianza A")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Irrupción sin precarga | varios miles de amperios | [F74·s14] |
| Fin de la precarga | `V3` al `90–95 %` de `V_bat` | [F74·s15] |
| Fusibles de alta tensión | `500–1 000 V` · ruptura `> 20 kA` | [F75·s17] |
| Umbral de alta tensión | `CC > 60 V` · `CA > 38 V` | [F75·s06] |

## Errores frecuentes

- **Puentear un fusible de AT con uno automotriz estándar.** Un fusible de 12 V/32 V no extingue el arco eléctrico de `400–800 V CC` y puede explotar [F75·s17].
- **Desconectar un conector AT energizado ignorando el HVIL.** Aunque el HVIL corta la señal, nunca debe abrirse bajo carga sin desenergizar primero [F75·s25].

## Demo relacionada

En el simulador de **Cableado BEV** (`bevWiring`), verifica la ruta completa entre batería, PDU/caja de distribución, inversor y cargas auxiliares antes de energizar el sistema.
