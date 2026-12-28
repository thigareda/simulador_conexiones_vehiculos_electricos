# 41 · M12 · Proyecto integrador: camina, detecta y reconfigura

> **Resumen didáctico.** Integra modelo, detección y reconfiguración en un proyecto final con evidencia reproducible y límites declarados.


## 1 · Pregunta de ingeniería

> ¿Puede tu equipo demostrar, con evidencia reproducible, que una marcha sigue siendo válida después de una
> falla y que la reconfiguración se puede explicar?

El proyecto integra todo: modelo, simulación, algoritmo genético, electrónica, energía y comunicación. No
se evalúa solo el resultado; se evalúa el **proceso** y la **evidencia**.

## 2 · Para qué te sirve

- **Sistemas:** practicarás diseño de software, pruebas, análisis de datos y documentación.
- **Electromecánica:** practicarás presupuesto de energía, medición, sensores, PWM y seguridad.
- **Ambas:** practicarás trabajo en equipo, comunicación técnica y ética de la evidencia.

## 3 · Objetivos de aprendizaje

Al terminar el módulo podrás:

1. Formular un problema de diseño con criterios verificables.
2. Elegir un escenario de falla y justificar su relevancia.
3. Generar y analizar evidencia con el simulador.
4. Documentar decisiones, límites y riesgos.
5. Presentar un resultado técnico en cinco minutos.

## 4 · Escenarios

Elige uno; el equipo debe declarar el alcance y los límites.

| Escenario | Reto | Entregable mínimo |
|---|---|---|
| A · Nueva marcha con una falla | Encontrar T para L2 (o la pata que asignes) | T, patrones, MSE, análisis de estabilidad |
| B · Dos fallas | Encontrar T para L1 y R2 | T, patrón, comparación con el preset actual |
| C · Detector experimental | Diseñar un detector de bloqueo con sensor de corriente y Arduino/PIC | Diagrama, umbral, pruebas, límites |
| D · Extensión del simulador | Añadir una exportación de métricas a CSV o un preset nuevo | Código, pruebas, documentación |
| E · Análisis GA vs GD | Comparar robustez con 5 semillas | Tabla, gráficas, conclusión |

## 5 · Entregables del proyecto

1. **Ficha del problema:** escenario, supuestos, criterios de éxito, riesgos.
2. **Modelo:** ecuaciones o modelo del sistema, variables y parámetros.
3. **Evidencia:** T final, patrones (PNG), curvas de convergencia, métricas (MSE, coincidencia), pruebas.
4. **Análisis:** por qué funciona, dónde falla, qué no se modela.
5. **Demostración:** 5 minutos con el simulador o el prototipo.
6. **Reflexión:** una página sobre lo que aprendiste, lo que cambiarías y lo que no pudiste comprobar.
7. **Anexos:** JSON, código, fotografías o mediciones.

## 6 · Práctica guiada: ruta de trabajo

| Sesión | Actividad | Producto |
|---|---|---|
| 1 | Definir escenario y criterios | Ficha del problema |
| 2 | Modelar y simular | Ecuaciones y primera corrida |
| 3 | Optimizar y comparar | T, MSE, curvas |
| 4 | Analizar estabilidad y límites | Tabla y primera conclusión |
| 5 | Presentar | Demo y reporte |

## 7 · Errores frecuentes

| Error | Corrección |
|---|---|
| Elegir un escenario demasiado amplio | Delimita: una falla o dos, una métrica, un prototipo. |
| Presentar la simulación como prueba física | Declara qué se simuló y qué se midió. |
| No guardar semilla ni archivos | Exporta JSON, PNG y versión del simulador. |
| Ocultar lo que no funcionó | La honestidad es parte de la evaluación. |
| Medir servos sin supervisión | Sujeta el robot y usa el regulador adecuado. |
| Hacer el proyecto sin dividir roles | Asigna Sistemas y Electromecánica desde la sesión 1. |

## 8 · Autoevaluación

1. ¿Cuál es tu escenario y cuál es el criterio de éxito?
2. ¿Qué evidencia demuestra que la marcha es estable?
3. ¿Qué evidencia demuestra que la reconfiguración funciona?
4. ¿Qué no pudiste probar?
5. ¿Qué harías diferente con más tiempo?
6. ¿Qué parte del proyecto es de Sistemas y cuál de Electromecánica?

**Respuestas.** Son respuestas abiertas del equipo. Deben apoyarse en archivos, métricas, figuras y una
reflexión honesta. Si no se probó algo, se declara como límite o trabajo pendiente.

## 9 · Doble ruta de ingeniería

### Ruta de Sistemas

- Implementa o extiende el simulador; agrega pruebas; documenta.
- Analiza datos (semillas, convergencia, robustez).
- Diseña la máquina de estados de los agentes.
- Cuida la reproducibilidad: semillas, versiones, archivos de configuración.

### Ruta de Electromecánica

- Calcula el presupuesto de energía y el regulador.
- Mide el PWM de un servo o la corriente de una pata (con supervisión).
- Verifica el sentido de giro, los topes y el torque.
- Revisa la separación potencia/control y la seguridad de la LiPo.

**Ambas rutas se integran en el reporte.** El equipo debe incluir al menos una evidencia de cada ruta.

## 10 · Rúbrica (100 puntos)

| Criterio | 0–5 | 6–13 | 14–20 / 25 | Peso |
|---|---|---|---|---:|
| Problema y criterios | Vago | Claro, sin métricas | Claro, medible y con límites | 20 |
| Modelo y solución | Copia | Correcto, sin análisis | Correcto y justificado | 25 |
| Evidencia y experimento | Sin datos | Datos parciales | Datos reproducibles y comparados | 20 |
| Demo | No funciona | Funciona con ayuda | Funciona y se explica | 15 |
| Comunicación | Confusa | Aceptable | Clara y precisa | 10 |
| Reflexión y ética | Superficial | Reconoce límites | Reconoce límites y propone mejoras | 10 |

**Regla de oro:** una afirmación sin evidencia no cuenta. Si el equipo no pudo implementar algo, lo declara;
esa honestidad también se evalúa.

## 11 · Seguridad

- No energizar servos sin el regulador adecuado.
- No cortocircuitar la batería LiPo; no cargarla sin supervisión.
- Sujetar el robot durante las pruebas de movimiento.
- Separar la etapa de potencia de la lógica.
- Si se mide corriente, usar una carga y un sensor adecuados.

## 12 · Conexión con la frontera

El proyecto se conecta con la línea actual de **CPG + aprendizaje + tolerancia a fallas**: CPG-RL, FT-CPG,
marchas con articulaciones bloqueadas y adaptación tras daño `[F116·s03]`. No necesitas implementar todas
esas técnicas; el valor está en entender el problema y medir con rigor.

![Mapa de la ruta de aprendizaje](../site/media/wiki/hexapodo/mapa_curricular.png)

## 13 · Para profundizar

- [F107·s05] IGA V6, capítulo 5.
- [F116·s03] Estado del arte, secciones 3–5.
- [F109·s01] Simulador CNN.
- [F113·s01] Yang y Kim, y [F115·s01] Isermann, para los marcos de tolerancia y diagnóstico.
