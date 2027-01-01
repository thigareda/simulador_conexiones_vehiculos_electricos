# IoT · 安全、伦理与隐私保护设计

> **教学摘要。** 固件、API 与敏感数据的强制最佳实践：零硬编码凭据、JWT、隔离沙箱执行、匿名化与法规责任。

## 1. 物联网系统的攻击面

每个联网节点都暴露物理接口（UART/USB）、射频接口（WiFi/BLE/LoRa）与网络接口（API/数据库）。在学生项目中，最常见的疏忽是直接将 WiFi 密码、令牌和内网 IP 留在 `.ino` 或 `.py` 文件中 [F121·p01]。

## 2. Didaktikos 中的强制安全规则

1. **仓库零密钥：** 始终使用占位符（`YOUR_WIFI_SSID`、`REDACTED_TOKEN`）或环境变量替换 SSID、密码与令牌。
2. **认证与加密：** 遵循 `CP-07` 模式（受 JWT 保护的 API），并在生产环境中使用传输层 TLS 加密 [F107·p01]。
3. **隔离执行（沙箱）：** 在 Didaktikos 物联网实验室中，Arduino 与 Python 代码仅在具有 CPU/内存限制、严格超时且浏览器端零 `eval()` 的隔离服务器上编译与评估。

## 3. 生物特征与位置数据的隐私保护

健康与辅助类项目（`CP-03` MI FAV、`CP-05` Beat）以及门禁项目（`CP-12` Access）会处理敏感数据 [F103·p01] [F105·p01] [F112·p01]。贯彻**数据最小化**、知情同意与有限期保留是评分标准的一部分。

## 4. 物理安全与故障安全（Fail-Safe）

当传感器发生故障时（例如 `3Tanques.ino` 中的 `FALLA` 信号 [F123·p01] 或 DHT11 读数为 `NaN`），固件必须关闭大功率水泵/加热器并发出可验证警报。

![SIGRI (CP-11) 可视化证据：cp11 img01 架构](../site/media/wiki/iot/iot_cp11_cp11_img01_arquitectura_01.png "图 IoT.1 · SIGRI (CP-11) 可视化证据：cp11 img01 架构 [F111·p01] · 置信度 B")

![TechGuard (CP-20) 可视化证据：cp20 img01 架构](../site/media/wiki/iot/iot_cp20_cp20_img01_arquitectura_01.png "图 IoT.2 · TechGuard (CP-20) 可视化证据：cp20 img01 架构 [F120·p01] · 置信度 B")

## 5. 伦理与安全锚点案例

- **CP-03 · MI FAV**（CONCURSO，2023，`IOT_CONECTADO` 级别，置信度 `B/C`）：面向弱势群体的监测与预警手环。集成皮电反应（压力）、血氧与心率传感器、RFID 身份识别、振动/声音/灯光警报以及带实时可视化的移动应用。[F103·p01]
- **CP-05 · Beat**（CONCURSO，2024，`IOT_CONECTADO` 级别，置信度 `B/C`）：用于心肌梗死早期检测的穿戴式医疗设备与 IoMT 软件：通过传感器监测生命体征，在移动应用中分析数据，并向家属和 911 自动发送带地理位置的警报。[F105·p01]
- **CP-06 · NOMSense**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `B`）：基于 Arduino 传感器与 Python 界面的工作环境监测系统。测量光照、噪声、振动、湿度与温度，将读数与 NOM 标准阈值比对，并在计算机上生成声光警报。[F106·p01]
- **CP-11 · SIGRI**（CONCURSO，2026，`IOT_CONECTADO` 级别，置信度 `B`）：火灾风险管理系统（SIGRI）：配备温度、湿度与烟雾/气体传感器、通信模块及数字平台（移动应用与 Web 端）的智能节点网络，可生成红绿灯式早期预警并保存历史记录。[F111·p01]
- **CP-20 · TechGuard**（CONCURSO，2024，`POR_CONFIRMAR` 级别，置信度 `B/C`）：用于检测汽车玻璃破碎的警报器：冲击传感器检测玻璃基准状态的异常变化，并在安防系统布防时立即触发警报，旨在震慑盗窃并让车主安心。[F120·p01]

- **来源：** `F103`=CP-03, `F105`=CP-05, `F106`=CP-06, `F107`=CP-07, `F111`=CP-11, `F112`=CP-12, `F120`=CP-20, `F121`=`00_BASE_CONOCIMIENTO.md`, `F123`=`3Tanques.ino`。
