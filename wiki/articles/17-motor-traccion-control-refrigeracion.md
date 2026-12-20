# 17 · Motor de tracción: tecnología, control y refrigeración

> **Resumen didáctico.** El motor de tracción fija el límite superior de potencia y eficiencia del NEV (`90–95 %`); su desempeño depende del inversor (MCU), la estrategia de control vectorial (FOC/PWM) y la evacuación térmica de estator y rotor.

## Conceptos clave

- **Eficiencia del motor eléctrico.** Alcanza `90–95 %` frente a `30–35 %` en combustión interna [F30·s10].
- **MCU (*Motor Control Unit*).** Convierte CC de la batería en CA trifásica controlada mediante puente de IGBT/SiC [F49·s15].
- **Control FOC (*Field-Oriented Control*).** Desacopla flujo magnético (`I_d`) y par (`I_q`) para respuesta instantánea [F46].
- **Refrigeración del motor.** Por agua/glicol en camisa del estator o por aceite directo sobre bobinados y rotor [F43·s05].
- **Emparejamiento (*matching*).** Relaciona par máximo, velocidad base, velocidad máxima y relación del reductor [F50].

## Desarrollo

### Estructura del sistema de propulsión y control

El conjunto motor-controlador opera en cuatro cuadrantes: tracción directa, tracción inversa, frenado regenerativo adelante y frenado regenerativo atrás [F49·s18]. La modulación PWM regula amplitud y frecuencia de la tensión trifásica [F46].

:::anim igbt-inversor-pwm "Animación interactiva · Puente trifásico IGBT y síntesis de ondas PWM [F49·s15]"

![Sistema de propulsión eléctrica de vehículos de nueva energía.](../site/media/wiki/f17/s36_43_2_4_sistema_de_propulsion_electrica_de_b.png "Fig. 17.1 · Sistema de propulsión eléctrica. [F49·s36] · Confianza B")

![Estructura del sistema de propulsión del motor.](../site/media/wiki/f17/s15_17_iv_estructura_del_sistema_de_propulsion.png "Fig. 17.2 · Estructura del sistema de propulsión del motor. [F49·s15] · Confianza B")

![Componentes internos del sistema de propulsión.](../site/media/wiki/f17/s18_18_iv_estructura_del_sistema_de_propulsion.png "Fig. 17.3 · Componentes internos del sistema de propulsión. [F49·s18] · Confianza B")

### Refrigeración del motor de tracción

Un sobrecalentamiento desmagnetiza imanes de neodimio en motores PMSM y degrada el barniz aislante de los devanados [F43·s05].

![Sistema de refrigeración del motor de accionamiento.](../site/media/wiki/f17/s05_04_i_sistema_de_refrigeracion_del_motor_de.png "Fig. 17.4 · Sistema de refrigeración del motor de accionamiento. [F43·s05] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Eficiencia motor eléctrico / combustión | `90–95 %` / `30–35 %` | [F30·s10] |
| Frecuencia de conmutación IGBT típica | `> 10 kHz` (hasta 20 kHz+) | [F2·s20] |
| Operación de par y regeneración | 4 cuadrantes | [F49·s18] |
| Mejora de autonomía por regeneración | `+10–30 %` en ciudad | [F30·s19] |

## Errores frecuentes

- **Asumir que el motor recibe corriente continua directa.** Todo motor de tracción moderno CA (PMSM/asíncrono) recibe CA trifásica modulada desde el MCU [F49·s15].
- **Subestimar la temperatura del estator.** El derating del MCU recorta par antes de dañar el aislamiento clase H [F43·s05].

## Demo relacionada

En **Principios BEV** (`bevPrinciples`), observa cómo el flujo de potencia cambia entre aceleración y frenado regenerativo en el tren motriz.
