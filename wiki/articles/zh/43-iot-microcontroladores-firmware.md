# IoT · 微控制器、ESP32 与 Arduino 固件

> **教学摘要。** Arduino Uno/Mega 与 ESP32/ESP32-S3 上的确定性固件设计、状态机、安全本地控制回路以及三水箱基础案例（3Tanques.ino）。

## 1. 控制器选型：Uno、Mega、ESP32 与 Raspberry Pi

在课程 02 的 20 个案例中，主要有四种嵌入式计算平台 [F121·p01]：

- **Arduino Uno / Nano (ATmega328P)：** 适用于基础传感、《可编程系统》U3/U4 实验以及稳健的本地逻辑（`CP-02`、`CP-06`、`CP-15`）[F102·p01] [F115·p01]。
- **Arduino Mega (ATmega2560)：** 适用于需要多串口、多继电器和更多模拟输入的应用（`CP-12`、`CP-15`）[F112·p01]。
- **ESP32 / ESP32-S3（Freenove 实验套件）：** 集成 WiFi/BLE、12 位 ADC、硬件 PWM 与双核处理器（`CP-07`、`CP-09`、`CP-13`、`CP-14`）[F107·p01]。
- **Raspberry Pi 作为网关：** 汇聚 HTTP/LoRaWAN/MQTT 流量并负责本地存储（`CP-07`）[F107·p01]。

## 2. 非阻塞架构与状态机

入门实验中的常见错误是滥用 `delay()`，导致安全传感器读取被冻结 [F122·p01]。所有生产级物联网固件都应遵循以下结构：

1. 基于 `millis()` 的固定采样周期（`dt`）定时。
2. 显式枚举状态（`VACIO`、`MEDIO`、`LLENO`、`FALLA`）。
3. **本地控制回路与远程监测分离：** 即使 WiFi 或服务器断开，关键控制（孵化器温度或水泵切断）也必须继续运行 [F121·p01]。

## 3. 真实案例 `3Tanques.ino` 的演进

在 `Programacion/Arduino_IDE/UNO_platform/3Tanques/3Tanques.ino` 中找到的基础代码 [F123·p01]：

```cpp
enum EstadosTanque {VACIO, MEDIO, LLENO, FALLA};

class sensorAgua {
  private:
    int pSenial, pSensorVacio, pSensorLleno;
  public:
    sensorAgua(int _pSe, int _pSV, int _pSL) {
      pSenial = _pSe;
      pSensorVacio = _pSV;
      pSensorLleno = _pSL;
      pinMode(pSenial, OUTPUT);
      digitalWrite(pSenial, LOW);
    }
    EstadosTanque leerEstado() {
      digitalWrite(pSenial, HIGH);
      int vacio = analogRead(pSensorVacio);
      int lleno = analogRead(pSensorLleno);
      digitalWrite(pSenial, LOW);

      if (vacio <= 255 && lleno <= 255) {
        return VACIO;
      }
      if (vacio <= 255 && lleno >= 512) {
        return FALLA;
      }

      //      if () {}
    }
};

class Tanque {

};

void setup() {
  // put your setup code here, to run once:
  Serial.begin(9600);
}

void loop() {
  // put your main code here, to run repeatedly:
  Serial.println(analogRead(A6));
}
```

可以看到，原始草图定义了 `enum EstadosTanque {VACIO, MEDIO, LLENO, FALLA}` 与 `sensorAgua` 类，但将 `MEDIO`、`LLENO` 分支和 `Tanque` 类留空未完成。这一教学留白正是物联网实验室（`IoT/lab.html`）中**耦合三水箱系统**实验的起点。

![IncubEggs (CP-02) 可视化证据：cp02 img01 架构](../site/media/wiki/iot/iot_cp02_cp02_img01_arquitectura_01.png "图 IoT.1 · IncubEggs (CP-02) 可视化证据：cp02 img01 架构 [F102·p01] · 置信度 B")

![IoTec 孵化器（自动翻蛋托盘）(CP-16) 可视化证据：cp16 img01 架构](../site/media/wiki/iot/iot_cp16_cp16_img01_arquitectura_01.png "图 IoT.2 · IoTec 孵化器（自动翻蛋托盘）(CP-16) 可视化证据：cp16 img01 架构 [F116·p01] · 置信度 A")

## 4. 交互式仿真：三水箱系统

:::anim iot-tres-tanques "带液位传感器、阀门与水泵的三水箱水力动态仿真 [F123·p01]"

## 5. 本地控制锚点案例

- **CP-02 · IncubEggs**（MIXTO，2021–2023，`IOT_CONECTADO` 级别，置信度 `B`）：可通过移动应用监测和控制的自动化孵化器。测量温度、湿度与通风情况，自动翻蛋并在参数超限时报警；旨在面向中小型养殖户和创业者提供高性价比方案。[F102·p01]
- **CP-15 · Bambú 智能家居 (TecnoHouse)**（RESIDENCIA_TESIS，无日期（代码日期约 2015–2020），`IOT_CONECTADO` 级别，置信度 `B`）：有代码与数据库记录的智能家居系统（TecnoHouse / Bambú）：Arduino Mega/Uno/Nano 搭配 RF24 2.4 GHz 无线模块、超声波传感器（带卡尔曼滤波的人数统计）、GPS、实时时钟、TFT 屏幕、microSD、I2C、H 桥电机控制以及连接 MySQL 的 C# 桌面界面。[F115·p01]
- **CP-16 · IoTec 孵化器（自动翻蛋托盘）**（RESIDENCIA_TESIS，2026（含 2019 年前期协议），`EMBEBIDO_SIN_CONEXION` 级别，置信度 `A`）：IoTec 孵化器自动翻蛋与出雏托盘的 3D 设计与实现：SolidWorks 建模、制造与功能验证；当前配置采用 STC-3028 控制器、翻蛋驱动机构与独立商用仪表。此前使用 DHT22、MQ135、MPU6050、LDR 与 ESP32 的架构在所报告的原型中尚未确立。[F116·p01]

- **来源：** `F102`=CP-02, `F107`=CP-07, `F112`=CP-12, `F115`=CP-15, `F116`=CP-16, `F121`=`00_BASE_CONOCIMIENTO.md`, `F122`=`Sistemas programables/`, `F123`=`3Tanques.ino`。
