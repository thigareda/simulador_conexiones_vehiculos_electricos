# 13 · Enfriamiento, mantenimiento y desmontaje del pack de batería

> **Resumen didáctico.** La vida útil y seguridad del paquete de batería dependen de mantener las celdas en su ventana térmica mediante enfriamiento por aire, líquido o refrigerante directo, y de ejecutar el desmontaje y montaje con aislamiento, descarga y orden de apriete controlados.

## Conceptos clave

- **Gestión térmica del pack.** Evita degradación acelerada (la pérdida calendario se duplica cada `+10 °C`) y previene la propagación térmica [F44·s08] [Anexo D.2].
- **Placa fría (serpentín).** Intercambiador de aluminio bajo los módulos por donde circula mezcla agua-glicol para extraer calor Joule (`Q = I² · R_int`) [F44·s09] [Anexo D.1].
- **Chiller y válvula de 3 vías.** Permite acoplar el circuito de batería al circuito de climatización (A/C) durante carga rápida o al calentador PTC en invierno [F44·s14].
- **Conductancia térmica (`UA`).** Enfriamiento por aire `20–60 W/K`; enfriamiento líquido `80–300 W/K` [Anexo D.4].
- **Inspección de hermeticidad.** Todo pack reensamblado debe aprobar prueba de estanqueidad (`IP67`) antes de volver al vehículo [F45] [F48].
- **Orden de desmontaje.** Corte de alta tensión (MSD + espera `5–10 min`), desconexión de arneses de baja tensión/CAN y retiro de pernos en secuencia cruzada [F45] [F41·s47].

## Desarrollo

### Arquitecturas de enfriamiento

| Método | Fluido | Conductancia típica (`UA`) | Aplicación principal | Fuente |
|---|---|---|---|---|
| Aire forzado | Aire de cabina/exterior | `20–60 W/K` | Vehículos ligeros y LSEV | [F44·s09] |
| Líquido indirecto | Agua-glicol en placa fría | `80–300 W/K` | BEV de pasajeros y carga rápida | [F44·s14] |
| Refrigerante directo | Gas refrigerante A/C | Alta transferencia | Packs compactos de alta densidad | [F47] |

:::anim circuitos-enfriamiento-pack "Animación interactiva · Circuitos de enfriamiento del pack: placa fría, chiller y precalentamiento [F44·s09]"

### Mantenimiento, inspección y desmontaje seguro

1. **Verificación previa:** comprobar ausencia de DTC de aislamiento y registrar tensiones de celda en el BMS [F47].
2. **Desenergización:** retirar el MSD, bloquear/etiquetar (`LOTO`), esperar `5–10 min` y verificar `< 60 V CC` en bornes del pack [F41·s47].
3. **Drenaje y desconexión:** purgar circuito de refrigerante (si aplica), desconectar conectores de alta tensión, HVIL y bus CAN [F45].
4. **Desmontaje mecánico y montaje:** aflojar tornillería de tapa y módulos en cruz; al rearmar, respetar par de apriete, renovar sellos de tapa y validar aislamiento (`≥ 100 Ω/V`) y hermeticidad [F48] [F38·s15].

![Esquema de enfriamiento del paquete de batería.](../site/media/wiki/f13/s09_09_enfriamiento.png "Fig. 13.1 · Esquema de enfriamiento del paquete de batería. [F44·s09] · Confianza B")

![Circuito de enfriamiento y gestión térmica.](../site/media/wiki/f13/s14_15_enfriamiento.png "Fig. 13.2 · Circuito de enfriamiento y gestión térmica. [F44·s14] · Confianza B")

![Fuente de alimentación de alta tensión y distribución térmica.](../site/media/wiki/f13/s16_18_fuente_de_alimentacion_de_alta_tension.png "Fig. 13.3 · Fuente de alimentación de alta tensión. [F44·s16] · Confianza B")

![Sistema de gestión térmica de la batería de potencia.](../site/media/wiki/f13/s08_08_i_sistema_de_gestion_termica_de_la_bater.png "Fig. 13.4 · Sistema de gestión térmica de la batería de potencia. [F44·s08] · Confianza B")

## Cifras citadas

| Dato | Cifra | Fuente |
|---|---|---|
| Conductancia térmica aire / líquido | `20–60 W/K` / `80–300 W/K` | [Anexo D.4] |
| Espera tras corte de alta tensión | `5–10 min` | [F41·s47] |
| Aislamiento mínimo del sistema | `100 Ω/V` | [F38·s15] |
| Protección contra polvo e inmersión | `IP67` | [F38] |

## Errores frecuentes

- **Abrir la tapa del pack sin purgar el refrigerante o sin retirar el MSD.** Riesgo de cortocircuito por líquido conductor y arco eléctrico [F45].
- **Reutilizar empaques de tapa deformados.** Provoca ingreso de humedad y falla de aislamiento en lluvia o lavado [F48].
- **Ignorar una fuga de refrigerante.** Reduce `UA` al 20 % y dispara sobretemperatura en carga o pendiente [Anexo D.8].

## Demo relacionada

En el **Laboratorio de Baterías** (`batteryLab`), compara la evolución térmica de un pack de 40 kWh a `2C` seleccionando refrigeración por aire frente a refrigeración líquida y observa el *derating* por encima de `45 °C`.
