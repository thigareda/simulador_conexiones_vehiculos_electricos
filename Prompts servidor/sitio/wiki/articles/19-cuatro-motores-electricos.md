# 19 · Los cuatro motores eléctricos: CC con escobillas, BLDC, asíncrono y PMSM

> **Resumen didáctico.** La electromovilidad ha evolucionado desde el motor de CC con escobillas hasta el motor síncrono de imanes permanentes (PMSM) y el asíncrono de inducción; elegir uno u otro equilibra densidad de potencia, costo de tierras raras y mantenimiento.

## Conceptos clave

- **CC con escobillas.** Conmutación mecánica por colector y escobillas; simple de controlar pero con desgaste y chispas [F55].
- **BLDC (*Brushless DC*).** Imanes permanentes en rotor, conmutación electrónica trapezoidal de 6 pasos guiada por 3 sensores Hall [F56].
- **Asíncrono de CA (inducción).** Rotor jaula de ardilla sin imanes; robusto y económico, pero presenta deslizamiento (`s > 0`) y menor eficiencia a baja carga [F57·s09] [F57·s14].
- **PMSM (*Permanent Magnet Synchronous Motor*).** Rotor con imanes de tierras raras girando en sincronía exacta (`s = 0`) con el campo del estator; máxima densidad de potencia [F58·s09].

## Desarrollo

### Comparativa de las cuatro tecnologías

| Tipo | Rotor | Conmutación | Deslizamiento | Ventaja principal | Fuente |
|---|---|---|---|---|---|
| CC escobillas | Bobinado + colector | Mecánica | N/A | Bajo costo de driver | [F55] |
| BLDC | Imanes permanentes | Electrónica (6 pasos) | `0` | Sin escobillas, compacto | [F56] |
| Asíncrono CA | Jaula de ardilla | Inversor senoidal | `> 0` | Sin imanes, muy robusto | [F57·s09] |
| PMSM | Imanes permanentes | Inversor FOC senoidal | `0` | Máxima eficiencia y densidad | [F58·s09] |

:::anim motor-pmsm-vs-asincrono "Animación interactiva · Campo giratorio: PMSM síncrono vs motor asíncrono con deslizamiento [F57·s14] [F58·s09]"

:::anim motor-bldc-conmutacion "Animación interactiva · Conmutación de 6 pasos y sensores Hall en motor BLDC [F56]"

![Conjunto motor-reductor estudiado en el bloque de tracción.](../site/media/wiki/f19/s01_01_ponente_dr_liu_xinlei.png "Fig. 19.1 · Conjunto motor-reductor del bloque de tracción. [F57·s01] · Confianza A")

![Magnetización de imanes permanentes en motores síncronos PMSM.](../site/media/wiki/f19/s09_01_de_magnetizacion_de_los_imanes_permanent.png "Fig. 19.2 · Magnetización de los imanes permanentes en PMSM. [F58·s09] · Confianza B")

![Construcción del motor asíncrono de corriente alterna.](../site/media/wiki/f19/s09_01_i_construccion_del_motor_asincrono_de_co.png "Fig. 19.3 · Construcción del motor asíncrono de CA. [F57·s09] · Confianza B")

![Principio de rotación del motor asíncrono de CA.](../site/media/wiki/f19/s14_01_ii_principio_de_rotacion_del_motor_asinc.png "Fig. 19.4 · Principio de rotación del motor asíncrono de CA. [F57·s14] · Confianza B")

![Principio de funcionamiento del motor BLDC.](../site/media/wiki/f19/bldc_conmutacion.gif "Fig. 19.G1 · Animación original del principio de conmutación BLDC. [F56·s10] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Deslizamiento en PMSM | `0 %` (síncrono) | [F58] |
| Sensores Hall típicos en BLDC | `3` (desfasados 120° eléctricos) | [F56] |
| Eficiencia pico en PMSM automotriz | `> 95 %` | [F30·s10] [F58] |
| Fases del estator en CA/BLDC/PMSM | `3` (`U, V, W`) | [F57·s09] |

## Errores frecuentes

- **Confundir BLDC con PMSM.** Aunque ambos usan imanes permanentes, el BLDC usa excitación trapezoidal (6 pasos) y el PMSM usa onda senoidal continua (FOC) [F56] [F58].
- **Pensar que el motor asíncrono no genera par en arranque.** Sí genera par mediante corrientes inducidas en la jaula de ardilla gracias al deslizamiento [F57·s14].

## Demo relacionada

En **Principios BEV** (`bevPrinciples`), identifica cómo el conjunto motor-inversor responde al cambio de par solicitado desde el pedal.
