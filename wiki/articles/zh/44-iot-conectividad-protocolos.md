# IoT · 连接性、串行总线与遥测协议

> **教学摘要。** 基于 CP-07、CP-08、CP-09 与 CP-15 的 UART、I2C、SPI、RF24、蓝牙、WiFi、LoRaWAN、HTTP 与 MQTT 技术对比。

## 1. 本地总线（板级到传感器）与网络链路

物联网设备中并存着两个界限分明的通信层 [F121·p01]：

- **短距离本地总线：** UART/USB 串口（调试及 Arduino↔PC/Python 链路）、I2C（`SDA`/`SCL`，OLED 屏幕与带唯一地址的数字传感器）以及 SPI（microSD 卡、RF24 无线模块）。
- **无线与传输链路：** 蓝牙（无互联网的点对点链路，`CP-08`）、WiFi（本地局域网/云网络，`CP-09`）、2.4 GHz RF（低成本家庭网状网，`CP-15`）以及 LoRa/LoRaWAN（低功耗农村区域，`CP-04`、`CP-07`）[F108·p01] [F109·p01] [F115·p01]。

## 2. 协议选型矩阵

| 协议 | 典型传输距离 | 功耗 | Didaktikos 应用场景 |
|---|---|---|---|
| USB 串口 / UART | < 3 m | 极低 | 向 Python GUI 传输本地遥测数据（`CP-06`、`CP-17`）[F106·p01] |
| I2C / SPI | < 1 m | 极低 | Grove 传感器、SSD1306 OLED、microSD（`DTH11.ino`）[F124·p01] |
| RF24 (2.4 GHz) | 10–100 m | 低 | Mega/Uno/Nano 节点间组网（`CP-15`）[F115·p01] |
| 蓝牙 / BLE | 10–30 m | 低 | 无蜂窝网络下的移动端读数（`CP-08`）[F108·p01] |
| WiFi + HTTP/MQTT | 30–100 m | 中-高 | ESP32 节点 + 实时仪表盘（`CP-07`、`CP-09`）[F107·p01] |
| LoRa / LoRaWAN | 2–10 km | 极低 | 无信号覆盖的农业、水务与农村风险监测（`CP-04`、`CP-07`）[F104·p01] |

## 3. 交互动画：总线架构与数据帧

:::anim iot-protocolos-bus "节点与服务器间 UART、I2C、SPI 与 MQTT 数据流可视化对比 [F121·p01]"

## 4. 轻量级高韧性数据帧设计

为便于 **Python** 解析并防止串口/无线链路中的数据损坏，请使用以 `\n` 结尾的结构化 CSV 或紧凑 JSON 帧，包含相对时间戳（`ms`）、节点标识符与状态码 [F122·p01]：

```text
T1=72.5,T2=54.0,T3=38.2,B1=1,B2=0,V12=1,ALARM=0
```

![SensorVital (CP-07) 可视化证据：cp07 img01 架构](../site/media/wiki/iot/iot_cp07_cp07_img01_arquitectura_01.png "图 IoT.1 · SensorVital (CP-07) 可视化证据：cp07 img01 架构 [F107·p01] · 置信度 A")

![Aqua-sense (CP-09) 可视化证据：cp09 img01 架构](../site/media/wiki/iot/iot_cp09_cp09_img01_arquitectura_01.png "图 IoT.2 · Aqua-sense (CP-09) 可视化证据：cp09 img01 架构 [F109·p01] · 置信度 B")

## 5. 连接性锚点案例

- **CP-07 · SensorVital**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `A/B`）：用于地下矿井的物联网系统：配备环境传感器（温湿度、光照、声音及 MQ-2114L 气体传感器）的 ESP32 节点通过 HTTP 或 LoRaWAN 将数据发送至 Raspberry Pi 网关及 NestJS/MySQL/Angular Web 平台，提供警报与基于 AI 的维护预测。[F107·p01]
- **CP-08 · VelDron**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `B`）：搭载气体传感器（MQ-2/MQ-135）、微控制器与蓝牙数据传输的无人机。实时检测有毒或易燃气体并将读数发送至安全点；包含 3D 打印外壳、培训及 ADD 预案（事前、事中、事后）。[F108·p01]
- **CP-09 · Aqua-sense**（MIXTO，2026，`IOT_CONECTADO` 级别，置信度 `B`）：面向水产养殖池塘的浮式水质传感器与人工智能设备：测量溶解氧、pH 与温度，增加环境变量，集成 Arduino（采集）+ ESP32（人机界面），并通过 Wi-Fi/蓝牙提供本地触控界面与 Web 平台。[F109·p01]
- **CP-15 · Bambú 智能家居 (TecnoHouse)**（RESIDENCIA_TESIS，无日期（代码日期约 2015–2020），`IOT_CONECTADO` 级别，置信度 `B`）：有代码与数据库记录的智能家居系统（TecnoHouse / Bambú）：Arduino Mega/Uno/Nano 搭配 RF24 2.4 GHz 无线模块、超声波传感器（带卡尔曼滤波的人数统计）、GPS、实时时钟、TFT 屏幕、microSD、I2C、H 桥电机控制以及连接 MySQL 的 C# 桌面界面。[F115·p01]

- **来源：** `F104`=CP-04, `F106`=CP-06, `F107`=CP-07, `F108`=CP-08, `F109`=CP-09, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F124`=`DTH11.ino`。
