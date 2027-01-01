# IoT · 工业 4.0、工业物联网（IIoT）与过程自动化

> **教学摘要。** 生产过程仪表化与移动巡检平台，重点强调“先流程、后技术”原则（CP-07、CP-08 与 CP-19）。

## 1. 工业物联网（IIoT）的黄金法则：先流程，后传感器

参考讲座 **Tuletto / Sagrado Agave** 提出了所有工业数字化转型的指导原则：*“糟糕的流程 + 技术 = 更快地执行糟糕的流程”* [F121·p01]。在部署 ESP32 节点或网关之前，必须对真实流程的基线进行梳理、标准化与测量 [F119·p01]。

## 2. 课程 02 中的 IIoT 模式

- **厂区与职业健康监测（`CP-07` SensorVital）：** 由 ESP32 + Grove 扩展板组成的节点网络，每 5 s 向 Raspberry Pi 网关及受 JWT 保护的 API 传输数据 [F107·p01]。
- **移动风险巡检（`CP-08` VelDron）：** 搭载 MQ-2/MQ-135 传感器的便携式无人机，通过蓝牙直连，在难以到达的区域无需依赖互联网或蜂窝网络 [F108·p01]。
- **农工业可追溯性（`CP-19` Sagrado Agave）：** 在梅斯卡尔酒蒸馏厂中将现场土壤传感器与生产管理软件集成 [F119·p01]。

## 3. 可用性与运行安全

在工业环境中，网络中断绝不能使执行器无限期保持通电。必须实现*看门狗定时器（watchdog timers）*、安全状态（*fail-safe*）以及传感器网络与办公管理网络的隔离 [F121·p01]。

## 4. 与 CAN 总线及电动出行的关联

Didaktikos 在汽车诊断（`SimuCANBus` 与 `escaner/`）方面的经验与 IIoT 共享直接相通的原则：确定性数据帧、仲裁机制、电气隔离以及基于故障码的可追溯性 [F121·p01]。

![VelDron (CP-08) 可视化证据：cp08 img01 架构](../site/media/wiki/iot/iot_cp08_cp08_img01_arquitectura_01.png "图 IoT.1 · VelDron (CP-08) 可视化证据：cp08 img01 架构 [F108·p01] · 置信度 B")

![Sagrado Agave：梅斯卡尔酒蒸馏厂中的工业 4.0 (CP-19) 可视化证据：cp19 img01 架构](../site/media/wiki/iot/iot_cp19_cp19_img01_arquitectura_01.png "图 IoT.2 · Sagrado Agave：梅斯卡尔酒蒸馏厂中的工业 4.0 (CP-19) 可视化证据：cp19 img01 架构 [F119·p01] · 置信度 B")

## 5. 工业 4.0 锚点案例

- **CP-07 · SensorVital**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `A/B`）：用于地下矿井的物联网系统：配备环境传感器（温湿度、光照、声音及 MQ-2114L 气体传感器）的 ESP32 节点通过 HTTP 或 LoRaWAN 将数据发送至 Raspberry Pi 网关及 NestJS/MySQL/Angular Web 平台，提供警报与基于 AI 的维护预测。[F107·p01]
- **CP-08 · VelDron**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `B`）：搭载气体传感器（MQ-2/MQ-135）、微控制器与蓝牙数据传输的无人机。实时检测有毒或易燃气体并将读数发送至安全点；包含 3D 打印外壳、培训及 ADD 预案（事前、事中、事后）。[F108·p01]
- **CP-19 · Sagrado Agave：梅斯卡尔酒蒸馏厂中的工业 4.0**（CONFERENCIA，2023/2026，`IOT_CONECTADO` 级别，置信度 `B/C`）：莫雷洛斯州 Sagrado Agave 蒸馏厂的工业 4.0 应用案例：用于现场土壤诊断的物联网传感器，测量土壤成分与侵蚀情况以筛选本土龙舌兰；基于 PDCA/戴明循环的可追溯性、厂区解决方案、管理软件与废料管理应用。[F119·p01]

- **来源：** `F107`=CP-07, `F108`=CP-08, `F119`=CP-19, `F121`=`00_BASE_CONOCIMIENTO.md`。
