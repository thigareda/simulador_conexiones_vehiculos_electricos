# 25 · 智能底盘：线控技术（X-by-Wire）、制动与 2026 中国大学生方程式（FSAE China）

> **教学摘要。** 现代底盘正以冗余电子控制（*X-by-Wire*）取代机械与液压连接：取消物理转向柱的线控转向、与能量回收协同的机电制动，以及如 FSAE China 2026 等安全规范。

## 核心概念

- **X-by-Wire 线控底盘。** 用冗余电信号取代转向（*steer-by-wire*）、制动（*brake-by-wire*）及悬架的机械/液压连接 [F95·s01]。
- **X-by-Wire 市场增长。** 预计五年内从 `46 600` 百万增长至 `117 100` 百万 [F95·s11]。
- **制动系统演进。** 传统真空助力 → 电子真空泵 → 智能电子助力器（`IBOOSTER`） → 解耦式电液/机电线控制动 [F95·s05] [F96]。
- **再生制动 + 摩擦制动融合。** 能量回收受 `SOC`（`> 80 %` 取消）与车速（`< 5 km/h` 仅用液压/摩擦制动）调制 [Anexo D.3]。
- **FSAE China 2026。** 设 `FSCC / FSEC / FSAC` 组别；燃油车排量 `≤ 710 cc`，并设有严格的安全扣分项（`−20 puntos`） [F97·s03] [F97·s12]。

## 详细内容

### 从传统制动到 *brake-by-wire* 线控制动

:::anim chasis-xbywire-frenado "交互动画 · 按 SOC 与车速分配的再生制动与液压/线控制动融合 [Anexo D.3] [F95·s05]"

![X-by-Wire 智能底盘技术观察。](../site/media/wiki/f25/s01_01_observacion_tecnologica_del_sector_chasi.png "图 25.1 · X-by-Wire 智能底盘技术全景。 [F95·s01] · 置信度 B")

![智能底盘发展趋势。](../site/media/wiki/f25/s14_01_04_tendencias.png "图 25.2 · X-by-Wire 底盘集成趋势。 [F95·s14] · 置信度 B")

![制动系统技术现状。](../site/media/wiki/f25/s05_01_01_estado_del_arte_freno.png "图 25.3 · 制动系统技术现状。 [F95·s05] · 置信度 B")

![转向系统技术现状。](../site/media/wiki/f25/s07_01_01_estado_del_arte_direccion.png "图 25.4 · 转向系统技术现状。 [F95·s07] · 置信度 B")

## 引用数据

| 项目 | 数值 | 来源 |
|---|---|---|
| X-by-Wire 市场规模（5 年预测） | `46 600 → 117 100 M` | [F95·s11] |
| FSAE China 2026：组别 | `FSCC / FSEC / FSAC` | [F97·s03] |
| FSAE China 2026：最大排量 / 罚分 | `≤ 710 cc` / `−20 分` | [F97·s12] [F97·s13] |
| 再生制动最低介入车速 | `≥ 5 km/h` | [Anexo D.3] |

## 常见误区

- **认为 *by-wire* 线控系统没有备份。** 所有 *steer/brake-by-wire* 系统都必须具备双电源、双通信总线与冗余执行器 [F95·s07]。

## 相关演示

在 **E-Prix Didaktikos**（`eprix`）中，观察车辆在入弯前制动时，如何在 SOC 允许的条件下将能量回收到电池中。
