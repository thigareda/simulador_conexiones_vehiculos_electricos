# 27 · Didaktikos 平台：模拟器、v2 测评系统与 OBD 诊断仪

> **教学摘要。** Didaktikos 将课程知识与交互式仿真融为一体，涵盖接线、电池、续航、CAN 总线、OBD-II/UDS 诊断仪、游戏化 v2 测评以及多高校教师管理后台。

## 核心概念

- **BEV/HEV 模拟器（`web/`）。** 包含 BEV 接线（`bevWiring`）、BEV 原理（`bevPrinciples`）、串联/并联/混联混动、电池实验室（`batteryLab`）、续航仿真（`autonomy`）与 E-Prix（`eprix`） [F42·§21]。
- **CAN 遥测（`SimuCANConnect/` 与 `SimuCANBus/`）。** 配备 23 个 ECU 的驾驶舱，以及基于 Web Serial API 的网页端 CAN 分析仪（5 种编解码器、DBC/J1939、SJA1000） [F66·§21.8]。
- **OBD-II / UDS 诊断仪（`escaner/`）。** 交互式诊断模块，内置 `38` 个 DTC、`20` 个实时 PID 与 `8` 款 ISO 3779 车型（v2.7.0）。
- **v2 测评系统（`eval/`）。** **257 道试题**（`131` 题带图、`50` 个核心概念、`5` 种题型：单选、否定选择、连线匹配、热点图与分支题），每题 `30 s`（总计 `300 s`），计分规则 `+1 / −0.5` [§38]。
- **教师专区（`profesor/` 与 `unirse.html`）。** 支持多高校教师自主注册、班级分组、本地 SVG 二维码邀请以及 CSV 成绩单导出（v2.6.0）。

## 详细内容

### Didaktikos 生态模块地图

| 模块 | 路径 | 教学功能 |
|---|---|---|
| BEV/HEV 模拟器 | `../web/index.html` | 接线实训、电化学物理、NEDC/WLTC/CLTC 循环与 E-Prix |
| SimuCANConnect | `../SimuCANConnect/index.html` | 含 23 个 ECU 与实时 CAN 报文的驾驶舱 |
| SimuCANBus | `../SimuCANBus/dist/index.html` | 网页版 CANTest 分析仪、DBC 解码与故障注入 |
| OBD-II/UDS 诊断仪 | `../escaner/dist/index.html` | DTC 读取、PID 监测与诊断考核 |
| v2 测评系统 | `../eval/index.html` | 5 种题型的随机抽题考试与即时反馈 |
| 教师专区 | `../profesor/index.html` | 班级管理、邀请二维码与学生进度追踪 |

## 引用数据

| 项目 | 数值 | 来源 |
|---|---|---|
| E-Prix 组合数 | `4` 种平台 × `4` 种化学体系 = `16` | [F42·§21] |
| Battery Lab 验证案例 | `7` 个案例（`V1–V7`） | [F42·§21] |
| v2 测评题库 | `257` 题 · `50` 概念 · `5` 题型 | [F65·§31] (§38) |
| OBD-II/UDS 诊断仪 | `38` DTC · `20` PID · `8` 车型 | (v2.7.0) |

## 常见误区

- **未登录直接访问受保护路由。** 演示中心、模拟器、测评系统与诊断仪均需登录会话；首页与本 Wiki 对外公开 [F65·§31]。

## 相关演示

打开 **演示中心**（`../hub.html`），访问全部模拟器、OBD-II 诊断仪与测评模块。
