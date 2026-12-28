# 26 · Industria, normativa de reparación y manual AITO M7

> **Resumen didáctico.** Este cierre conecta el taller con la industria real: norma china de reparación `GB/T 44510-2024`, diseño de camión minero eléctrico de `25 t`, plantas de vehículos eléctricos en México y anatomía eléctrica real del SUV AITO M7.

## Conceptos clave

- **Norma `GB/T 44510-2024`.** Regula reparación, mantenimiento y gestión de seguridad de vehículos eléctricos [F93·s07].
- **Camión de volteo eléctrico `25 t`.** Pack LFP de `380 kWh`, consumo `≈ 1.78 kWh/km` en mina y capacidad en pendiente `≥ 30 %` [F94·s09]–[F94·s11].
- **Plantas VE en México.** Proyectos y producción de Kia EV3 (2026), Jeep Recon (Toluca) y BMW/VinFast/Olinia (2027) [F98].
- **Manual AITO M7.** `279 PDF` (`5` secciones, `6 200` páginas de reparación), `129` circuitos de sistema, `6` buses CAN + `2` LIN y `5` cajas de fusibles [F68] [F102] [F103].

## Desarrollo

### Del taller a la industria pesada y el caso real AITO M7

| Caso real | Dato técnico clave | Fuente |
|---|---|---|
| Camión de volteo `25 t` | LFP `380 kWh` · `1.78 kWh/km` · pendiente `≥ 30 %` | [F94·s09]–[F94·s11] |
| AITO M7 (arquitectura) | `6` buses CAN (`BD, CH, EV1, EV2, INFO, T-BOX/ADS`) + `2` LIN | [F68] [F103] |
| AITO M7 (protección) | `5` cajas de fusibles (vano, maletero, cabina, distribución, batería) | [F68] |
| México (2026–2027) | Kia EV3, Jeep Recon Toluca, BMW, VinFast, Olinia | [F98] |

:::anim red-can-aito-m7 "Animación interactiva · Topología de los 6 buses CAN + 2 LIN y 5 cajas de fusibles del AITO M7 [F68] [F103]"

![Curso de diseño de camión de volteo eléctrico de 25 t.](../site/media/wiki/f26/s01_01_curso_diseno_de_camion_de_volteo_electri.png "Fig. 26.1 · Diseño de camión de volteo eléctrico de 25 toneladas. [F94·s01] · Confianza B")

![Monografía automotriz de plantas VE en México 2026.](../site/media/wiki/f26/s01_01_monografia_automotriz_mexico_2026.png "Fig. 26.2 · Panorama de plantas de vehículos eléctricos en México. [F98·s01] · Confianza B")

![Adaptación de la transmisión y cálculo de torque en rueda.](../site/media/wiki/f26/s12_01_adaptacion_de_la_transmision_y_calculo_d.png "Fig. 26.3 · Adaptación de transmisión y cálculo de torque en rueda. [F94·s12] · Confianza B")

![Disposición general y medidas de aligeramiento en camión eléctrico.](../site/media/wiki/f26/s15_01_disposicion_general_y_medidas_de_aligera.png "Fig. 26.4 · Disposición general y medidas de aligeramiento. [F94·s15] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Norma china de reparación | `GB/T 44510-2024` | [F93·s07] |
| Camión de volteo `25 t` | `380 kWh` LFP · `1.78 kWh/km` | [F94·s09]–[F94·s11] |
| Manual eléctrico AITO M7 | `279 PDF` · `6 CAN + 2 LIN` · `5` cajas de fusibles | [F103] |
| Manual de reparación M7 | `6 200` páginas | [F102] |

## Errores frecuentes

- **Extrapolar consumos de un sedán urbano a vehículos pesados.** En minería (`25 t`), la masa y la pendiente (`≥ 30 %`) multiplican el consumo específico a `≈ 1.78 kWh/km` [F94·s10].

## Demo relacionada

Regresa al **Hub de demos** (`../hub.html`) para recorrer el ecosistema completo de simuladores, evaluación y escáner OBD-II.
