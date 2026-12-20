# 25 · Chasis inteligente: X-by-Wire, frenado y FSAE China 2026

> **Resumen didáctico.** El chasis moderno sustituye enlaces mecánicos e hidráulicos por control electrónico redundante (*X-by-Wire*): dirección sin columna física, frenado electromecánico coordinado con regeneración y estándares de seguridad como los de FSAE China 2026.

## Conceptos clave

- **Chasis X-by-Wire.** Sustituye conexiones mecánicas/hidráulicas de dirección (*steer-by-wire*), freno (*brake-by-wire*) y suspensión por señales eléctricas redundantes [F95·s01].
- **Crecimiento del mercado X-by-Wire.** Proyectado de `46 600` a `117 100` millones en cinco años [F95·s11].
- **Evolución del frenado.** De vacío clásico → bomba eléctrica → servofreno inteligente (`IBOOSTER`) → freno electrohidráulico/electromecánico desacoplado [F95·s05] [F96].
- **Mezcla regenerativa + fricción.** La regeneración se modula por `SOC` (`> 80 %` cancelada) y velocidad (`< 5 km/h` solo hidráulico/fricción) [Anexo D.3].
- **FSAE China 2026.** Categorías `FSCC / FSEC / FSAC`; cilindrada `≤ 710 cc` (combustión) y penalizaciones estrictas de seguridad (`−20 puntos`) [F97·s03] [F97·s12].

## Desarrollo

### Del frenado convencional al *brake-by-wire*

:::anim chasis-xbywire-frenado "Animación interactiva · Mezcla de frenado regenerativo e hidráulico/by-wire según SOC y velocidad [Anexo D.3] [F95·s05]"

![Observación tecnológica del chasis inteligente X-by-Wire.](../site/media/wiki/f25/s01_01_observacion_tecnologica_del_sector_chasi.png "Fig. 25.1 · Panorama tecnológico del chasis inteligente X-by-Wire. [F95·s01] · Confianza B")

![Tendencias del chasis inteligente.](../site/media/wiki/f25/s14_01_04_tendencias.png "Fig. 25.2 · Tendencias de integración en chasis X-by-Wire. [F95·s14] · Confianza B")

![Estado del arte en sistemas de freno.](../site/media/wiki/f25/s05_01_01_estado_del_arte_freno.png "Fig. 25.3 · Estado del arte del sistema de frenado. [F95·s05] · Confianza B")

![Estado del arte en sistemas de dirección.](../site/media/wiki/f25/s07_01_01_estado_del_arte_direccion.png "Fig. 25.4 · Estado del arte del sistema de dirección. [F95·s07] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Mercado X-by-Wire (proyección 5 años) | `46 600 → 117 100 M` | [F95·s11] |
| FSAE China 2026: categorías | `FSCC / FSEC / FSAC` | [F97·s03] |
| FSAE China 2026: cilindrada máx. / sanción | `≤ 710 cc` / `−20 puntos` | [F97·s12] [F97·s13] |
| Velocidad mínima para frenado regenerativo | `≥ 5 km/h` | [Anexo D.3] |

## Errores frecuentes

- **Creer que un sistema *by-wire* no tiene respaldo.** Todo sistema *steer/brake-by-wire* exige doble alimentación, doble bus de comunicación y actuadores redundantes [F95·s07].

## Demo relacionada

En **E-Prix Didaktikos** (`eprix`), observa cómo la frenada antes de curva recupera energía hacia la batería cuando el SOC lo permite.
