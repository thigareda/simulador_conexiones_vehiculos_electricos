# IoT · Aplicaciones en agro, agua y medio ambiente

> **Resumen didáctico.** Síntesis de casos reales de agricultura protegida, acuicultura, riego autónomo y monitoreo de suelos: CP-01, CP-04, CP-09, CP-10, CP-18 y CP-19.

## 1. El sector agro-hídrico como laboratorio natural de IoT

Siete de los veinte casos del Curso 02 atacan problemas reales de campo en México: humedad y temperatura de cultivo protegido, análisis rápido de suelo, calidad de agua en acuicultura y riego autónomo [F121·p01].

## 2. Variables críticas y retos ambientales

| Dominio | Variables medidas | Riesgo físico a controlar | Caso |
|---|---|---|---|
| Agricultura protegida | Temp. aire/suelo, humedad, UV, luz | Estrés térmico e ineficiencia de riego | CP-01, CP-18 [F101·p01] [F118·p01] |
| Diagnóstico de suelo | pH, humedad, temperatura | Costo y demora de análisis de laboratorio | CP-04 [F104·p01] |
| Acuicultura | Oxígeno disuelto, pH, temperatura | Mortalidad masiva por hipoxia | CP-09, CP-10 [F109·p01] [F110·p01] |
| Agroindustria mezcal | Propiedades de suelo y erosión | Pérdida de trazabilidad en proceso | CP-19 [F119·p01] |

## 3. Autonomía energética y conectividad rural

En campo rara vez hay toma de red ni WiFi confiable. Por ello se combinan paneles solares (`CP-01`, `CP-18`), nodos de bajo consumo (`CP-10`) y enlaces LoRa/registro local (`CP-04`) [F121·p01].

## 4. Diseño de encapsulado y mantenimiento

Las sondas sumergibles (pH y oxígeno disuelto) y sensores de humedad de suelo sufren corrosión y biofouling; el diseño debe contemplar conectores sellados, acceso para limpieza y curvas periódicas de recalibración [F109·p01].

![Evidencia visual de Grow Advisor (CP-01): cp01 img01 arquitectura](../site/media/wiki/iot/iot_cp01_cp01_img01_arquitectura_01.png "Fig. IoT.1 · Evidencia visual de Grow Advisor (CP-01): cp01 img01 arquitectura [F101·p01] · Confianza B")

![Evidencia visual de Tlallinnova (CP-04): cp04 img01 arquitectura](../site/media/wiki/iot/iot_cp04_cp04_img01_arquitectura_01.png "Fig. IoT.2 · Evidencia visual de Tlallinnova (CP-04): cp04 img01 arquitectura [F104·p01] · Confianza B")

## 5. Casos ancla de agro y agua

- **CP-01 · Grow Advisor** (CONCURSO, 2022, nivel `POR_CONFIRMAR`, confianza `B/C`): Dispositivo sensor de crecimiento para cultivos de agricultura protegida (invernaderos, macrotúneles y malla sombra). Integra en un solo nodo la medición de temperatura ambiental, temperatura del suelo, calidad del aire, luminosidad y humedad ambiental, además del control de radiación ultravioleta; almacena los datos y los pone a disposición para consulta y análisis, con paneles solares como fuente principal de energía. [F101·p01]
- **CP-04 · Tlallinnova** (CONCURSO, 2023, nivel `POR_CONFIRMAR`, confianza `B/C`): Servicio de análisis de suelo para viabilidad de cultivos: sensores + análisis de datos con inteligencia artificial en la nube para evaluar nutrientes y recomendar manejo; se plantea una línea de sensores y suscripciones. [F104·p01]
- **CP-09 · Aqua-sense** (MIXTO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Dispositivo flotante con sensores de calidad de agua e inteligencia artificial para estanques acuícolas: mide oxígeno disuelto, pH y temperatura, añade variables ambientales, integra Arduino (adquisición) + ESP32 (HMI) y ofrece interfaz táctil local y plataforma web por Wi-Fi/Bluetooth. [F109·p01]
- **CP-10 · IctioMind** (CONCURSO, 2026, nivel `IOT_CONECTADO`, confianza `B`): Ecosistema IoT con «Cerebro Predictivo» que monitorea variables fisicoquímicas y meteorológicas para anticipar crisis biológicas en acuicultura. Combina nodos de captación con sensores sumergibles (temperatura, pH, oxígeno disuelto), clima externo vía API, un motor de reglas y una base de datos biológica para ajustar rangos por especie. [F110·p01]
- **CP-18 · Control autónomo de riego para invernadero** (RESIDENCIA_TESIS, 2016 (anteproyecto), nivel `POR_CONFIRMAR`, confianza `C`): Propuesta de control autónomo de riego para un invernadero: interfaz hombre-máquina, registro histórico de temperatura, humedad, humedad relativa y luz; sensores inteligentes inalámbricos y solares; circuitos de potencia para actuadores; control estadístico y autocomprobación. [F118·p01]

- **Fuentes:** `F101`=CP-01, `F104`=CP-04, `F109`=CP-09, `F110`=CP-10, `F118`=CP-18, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`.
