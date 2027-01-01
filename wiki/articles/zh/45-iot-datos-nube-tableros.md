# IoT · 数据、Python 界面、云端与仪表盘

> **教学摘要。** 从串口读数到 Web 仪表盘：面向遥测的 Python 界面设计、关系型存储、安全 API 与循证决策。

## 1. 核心原则：从数据到决策

只采集读数而没有阈值或有效动作无法产生价值。课程 02 的知识库明确总结了这一原则：每个仪表盘都必须服务于具体的运维决策（启动灌溉、发送警报、校准传感器或停止水泵）[F121·p01]。

## 2. 案例中观察到的软件架构

`Curso 02 - Aprender IoT` 案例库体现了三个技术成熟度层级 [F121·p01]：

1. **本地 Python 工作站：** 通过 USB 串口读取、帧校验、CSV/SQLite 记录与实时可视化（`CP-06`、`CP-12`）[F106·p01] [F112·p01]。
2. **局域网后端 / 微服务：** REST API（Node/NestJS/Python）+ 受会话/JWT 保护的关系型数据库（MySQL/MariaDB）（`CP-07`、`CP-15`）[F107·p01] [F115·p01]。
3. **分析与预测：** 容器化部署与时间序列模型（例如水产养殖水质监测中的 LSTM `CP-10`）[F110·p01]。

## 3. 物联网实验室中的 Python 接口契约

在 `IoT/lab.html` 中，学生的 Python 脚本接收 Arduino 固件生成的数据帧，必须完成以下任务：

- 解析每个数值字段并校验物理量程。
- 检测异常（例如水箱液位危急或温度过高）。
- 向动画孪生体返回控制指令或结构化警报。

## 4. 数据质量与可追溯性

每条存储的时间序列都必须保留：设备标识符、UTC 时间戳、物理单位、校准状态以及有效性标志（`OK` / `OUT_OF_RANGE` / `SENSOR_FAULT`）[F121·p01]。

![IctioMind (CP-10) 可视化证据：cp10 img01 架构](../site/media/wiki/iot/iot_cp10_cp10_img01_arquitectura_01.png "图 IoT.1 · IctioMind (CP-10) 可视化证据：cp10 img01 架构 [F110·p01] · 置信度 B")

![Access (CP-12) 可视化证据：cp12 img01 架构](../site/media/wiki/iot/iot_cp12_cp12_img01_arquitectura_01.png "图 IoT.2 · Access (CP-12) 可视化证据：cp12 img01 架构 [F112·p01] · 置信度 B")

## 5. 数据与仪表盘锚点案例

- **CP-07 · SensorVital**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `A/B`）：用于地下矿井的物联网系统：配备环境传感器（温湿度、光照、声音及 MQ-2114L 气体传感器）的 ESP32 节点通过 HTTP 或 LoRaWAN 将数据发送至 Raspberry Pi 网关及 NestJS/MySQL/Angular Web 平台，提供警报与基于 AI 的维护预测。[F107·p01]
- **CP-09 · Aqua-sense**（MIXTO，2026，`IOT_CONECTADO` 级别，置信度 `B`）：面向水产养殖池塘的浮式水质传感器与人工智能设备：测量溶解氧、pH 与温度，增加环境变量，集成 Arduino（采集）+ ESP32（人机界面），并通过 Wi-Fi/蓝牙提供本地触控界面与 Web 平台。[F109·p01]
- **CP-10 · IctioMind**（CONCURSO，2026，`IOT_CONECTADO` 级别，置信度 `B`）：带有“预测大脑”的物联网生态系统，监测理化与气象变量以提前预警水产养殖生物危机。结合带潜水传感器（温度、pH、溶解氧）的采集节点、通过 API 获取的外部气象数据、规则引擎以及按物种调整范围的生物数据库。[F110·p01]
- **CP-12 · Access**（CONCURSO，2026，`IOT_CONECTADO` 级别，置信度 `B`）：通过红外传感器自动完成用户登记的智能终端；Arduino Mega 或 ESP32 管理入口逻辑，Python 后端管理数据库、客流分析及与云服务器的同步。[F112·p01]

- **来源：** `F106`=CP-06, `F107`=CP-07, `F109`=CP-09, `F110`=CP-10, `F112`=CP-12, `F115`=CP-15, `F121`=`00_BASE_CONOCIMIENTO.md`。
