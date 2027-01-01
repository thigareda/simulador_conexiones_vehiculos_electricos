# IoT · 智能家居与智慧空间

> **教学摘要。** 面向住宅、图书馆与教室的协同节点设计：2.4 GHz 射频远程控制、人数统计、自动化以及从本地向网络化迁移（CP-15、CP-17 与 CP-20）。

## 1. 物理空间的多节点架构

与孤立节点不同，智能家居需要在多个房间或区域之间协同存在感应、照明、门禁与能源传感器 [F121·p01]。

## 2. 真实历史案例：Bambú 智能家居（`CP-15`）

结合通过 **RF24 (2.4 GHz)** 收发器互联的 Arduino Mega、Uno 与 Nano 开发板，以及 C# 桌面界面和 MySQL 数据库 [F115·p01]。它是连接私有本地网络与现代 ESP32 + MQTT 方案的极佳桥梁。

## 3. 人流统计与周界安全

- **图书馆（`CP-17`）：** 通过 USB/串口连接至本地数据库的人数统计硬件；非常适合在不暴露个人数据的前提下向 Web 仪表盘升级 [F117·p01]。
- **玻璃防护（`CP-20` TechGuard）：** 冲击传感器与本地警笛，演示如何在保留即时本地触发的同时增加加密物联网通知 [F120·p01]。

## 4. 推荐的课堂演进路径

将任何本地原型（`EMBEBIDO_SIN_CONEXION`）转化为联网系统需要：(1) 定义数据帧协议，(2) 增加节点认证，(3) 存储历史记录，以及 (4) 确保断链时的自主运行模式 [F121·p01]。

![Bambú 智能家居 (TecnoHouse) (CP-15) 可视化证据：cp15 img01 架构](../site/media/wiki/iot/iot_cp15_cp15_img01_arquitectura_01.png "图 IoT.1 · Bambú 智能家居 (TecnoHouse) (CP-15) 可视化证据：cp15 img01 架构 [F115·p01] · 置信度 B")

![图书馆人数统计器 (CP-17) 可视化证据：cp17 img01 架构](../site/media/wiki/iot/iot_cp17_cp17_img01_arquitectura_01.png "图 IoT.2 · 图书馆人数统计器 (CP-17) 可视化证据：cp17 img01 架构 [F117·p01] · 置信度 C")

## 5. 智能家居锚点案例

- **CP-15 · Bambú 智能家居 (TecnoHouse)**（RESIDENCIA_TESIS，无日期（代码日期约 2015–2020），`IOT_CONECTADO` 级别，置信度 `B`）：有代码与数据库记录的智能家居系统（TecnoHouse / Bambú）：Arduino Mega/Uno/Nano 搭配 RF24 2.4 GHz 无线模块、超声波传感器（带卡尔曼滤波的人数统计）、GPS、实时时钟、TFT 屏幕、microSD、I2C、H 桥电机控制以及连接 MySQL 的 C# 桌面界面。[F115·p01]
- **CP-17 · 图书馆人数统计器**（RESIDENCIA_TESIS，2016–2017，`EMBEBIDO_SIN_CONEXION` 级别，置信度 `C`）：IT Zacatepec 图书馆人数统计器的统计信息系统：集成计数硬件、数据库、后端与前端，用于记录和分析图书馆使用情况。[F117·p01]
- **CP-20 · TechGuard**（CONCURSO，2024，`POR_CONFIRMAR` 级别，置信度 `B/C`）：用于检测汽车玻璃破碎的警报器：冲击传感器检测玻璃基准状态的异常变化，并在安防系统布防时立即触发警报，旨在震慑盗窃并让车主安心。[F120·p01]

- **来源：** `F115`=CP-15, `F117`=CP-17, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`。
