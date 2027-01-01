# IoT · 传感、信号调理与执行控制

> **教学摘要。** 《可编程系统》与物联网（IoT）中的测量原理：基于案例 CP-06、CP-13 与 CP-14 的传感器选型、模数转换、迟滞控制以及执行器安全驱动。

## 1. 从物理现象到数字信号

每个物联网系统都始于物理层：将温度、湿度、光照、距离、气体或角速度等物理量转换为微控制器可测量的电信号 [F121·p01]。在**可编程系统**（系统工程专业）课程以及 `Curso IoT 2021–2024` 基础课程中，教学原则是在扩展到云端之前，先从一个传感器、一次可验证的读数和一个可见动作开始 [F122·p01]。

## 2. Didaktikos 资料库中的传感器分类

实践案例目录（`CP-01` 至 `CP-20`）和 `Variables grove.xlsx` 汇总了四大主要传感器类别：

| 类别 | 课程示例 | 输出 / 接口 | 参考案例 |
|---|---|---|---|
| 环境类 | DHT11/DHT22、SHT31、LDR、BH1750 | 数字单总线（1-Wire）/ I2C / ADC | CP-01, CP-02, CP-06, CP-07 [F107·p01] |
| 液体与土壤类 | pH、溶解氧、电容式土壤湿度、浮球/液位 | ADC / RS-485 / 4–20 mA | CP-04, CP-09, CP-10, CP-18 [F109·p01] |
| 安全与气体类 | MQ-2、MQ-135、压电冲击、PIR/IR | ADC / 数字量 | CP-08, CP-11, CP-12, CP-20 [F108·p01] |
| 运动与健康类 | 霍尔效应、HC-SR04 超声波、血氧、皮电反应（GSR） | 脉冲 / PWM / I2C | CP-03, CP-05, CP-13, CP-14 [F113·p01] |

## 3. 信号调理、校准与漂移

低成本传感器（如 DHT11 或 MQ-2/MQ-135）存在热噪声、稳定时间以及受湿度影响产生的漂移 [F121·p01]。为避免误报警，建议：

1. 对 $N$ 个确定性采样点**取均值或滑动中位数**。
2. 在驱动继电器或水泵时**加入迟滞区间**（开启与关闭阈值之间的死区）[F123·p01]。
3. 在发布合规警报前**记录校准日期**与有效量程（如 NOMSense `[F106·p01]`）。

## 4. 课程真实基础代码：DHT11 + OLED 显示屏

节选自 `Programacion/Arduino_IDE/Groove_platform/DTH11/DTH11.ino` 的脱敏代码片段 [F124·p01]：

```cpp
//Temperature and Humidity Sensor
#include "DHT.h"
#include <Arduino.h>
#include <U8x8lib.h>
 
#define DHTPIN 3     // what pin we're connected to
#define DHTTYPE DHT11   // DHT 11 
DHT dht(DHTPIN, DHTTYPE);
 
U8X8_SSD1306_128X64_NONAME_HW_I2C u8x8(/* reset=*/ U8X8_PIN_NONE);
 
void setup(void) {
  Serial.begin(9600); 
  Serial.println("DHTxx test!");
  dht.begin();
  u8x8.begin();
  u8x8.setPowerSave(0);  
  u8x8.setFlipMode(1);
}
 
void loop(void) {
 
  float temp, humi;
  temp = dht.readTemperature();
  humi = dht.readHumidity();
 
  u8x8.setFont(u8x8_font_chroma48medium8_r);
  u8x8.setCursor(0, 33);
  u8x8.print("Temp:");
  Serial.print(temp);
  u8x8.print(temp);
  u8x8.print("C");
  u8x8.setCursor(0,50);
  u8x8.print("Humidity:");
  Serial.print(",");
  Serial.println(humi);
  u8x8.print(humi);
  u8x8.print("%");
  u8x8.refreshDisplay();
  delay(1);
}
```

![NOMSense (CP-06) 可视化证据：cp06 img01 架构](../site/media/wiki/iot/iot_cp06_cp06_img01_arquitectura_01.png "图 IoT.1 · NOMSense (CP-06) 可视化证据：cp06 img01 架构 [F106·p01] · 置信度 B")

![BiciPremium (CP-13) 可视化证据：cp13 img01 架构](../site/media/wiki/iot/iot_cp13_cp13_img01_arquitectura_01.png "图 IoT.2 · BiciPremium (CP-13) 可视化证据：cp13 img01 架构 [F113·p01] · 置信度 B")

## 5. 交互动画：多传感器监测站

调节阈值，观察通风、灌溉与报警系统如何响应确定性的环境扰动：

:::anim iot-multi-sensor "带阈值响应与耦合执行器的多传感器监测站 [F121·p01]"

## 6. 锚点案例与推荐挑战

- **CP-06 · NOMSense**（CONCURSO，2025，`IOT_CONECTADO` 级别，置信度 `B`）：基于 Arduino 传感器与 Python 界面的工作环境监测系统。测量光照、噪声、振动、湿度与温度，将读数与 NOM 标准阈值比对，并在计算机上生成声光警报。[F106·p01]
- **CP-13 · BiciPremium**（CONCURSO，2025，`EMBEBIDO_SIN_CONEXION` 级别，置信度 `B`）：集成 LED 灯光、压力传感器与速度表的智能自行车：ESP32 管理灯光与闪烁模式，霍尔效应传感器与磁铁测量速度，速度表实时显示骑行性能数据。[F113·p01]
- **CP-14 · CycloTime**（CONCURSO，2025，`EMBEBIDO_SIN_CONEXION` 级别，置信度 `B`）：紧凑型自行车智能设备：配备磁性里程传感器与 LCD 屏幕的 ESP32，无需依赖智能手机即可计算速度、骑行公里数与估算卡路里。[F114·p01]

- **物联网实验室推荐实验：** `IoT/lab.html` 中的 *智能多传感器监测站*（`multi-sensor`）。
- **来源：** `F106`=CP-06, `F113`=CP-13, `F114`=CP-14, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`, `F124`=`DTH11.ino`。
