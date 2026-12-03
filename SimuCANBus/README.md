# SimuCANBus — Reconstrucción Web Moderna de ZLG CANTest + Web Serial API

Reconstrucción web multiplataforma (React + TypeScript + Vite) basada en la ingeniería inversa estática de **CANTest v2.33** (`ControlCAN.dll`, `FrmAnalysis.dll`, 5 DLLs auxiliares, plugins `plugin_gendev`/`plugin_usbcane`/`plugin_canet_tcp` y drivers `usbcan`/`CANET_TCP`/`CANETE`).

## Características Principales

- **HAL CAN modular (`src/transports/`)** replicando el ciclo de vida de `ControlCAN.dll` (`openDevice`, `initCAN`, `startCAN`, `resetCAN`, `closeDevice`, `transmit`, `readBoardInfo`, `readCANStatus`):
  - **Web Serial API (`navigator.serial`)**: soporte nativo en Chrome/Edge/Opera para:
    - **SLCAN / LAWICEL** (`S0..S8`, `O`/`L`/`C`, `t`/`T`/`r`/`R` — CANable, candleLight, USBtin, ESP32/Arduino).
    - **Waveshare USB-CAN-A** (trama variable `0xAA..0x55` y fija de 20 bytes con checksum).
    - **ZLG Binario 13B** (formato exacto de `CANET_TCP.dll` / `CANETE.dll` sobre serial).
    - **ASCII Candump / CSV** (`ID#DATA` o `ID,DLC,BYTES`).
    - Terminal crudo RX/TX (HEX + ASCII) integrado.
  - **Simulador Bus CAN Electromovilidad (Virtual)**: genera tráfico realista EV (BMS J1939 `BSD`/`CSD`, Inversor `EV_Inverter_Telemetry`, Pack `EV_Pack_Status`, `EMCY_118`, CANopen Heartbeat) con respuesta interactiva en ID `0x100` e inyección didáctica de fallas SJA1000.
  - **WebSocket Bridge CANET-TCP (13B)**: conecta a un relay WebSocket hablando el protocolo binario ZLG de 13 bytes (batch hasta 110 tramas).
- **Herramientas equivalentes a `FrmAnalysis.dll`**:
  1. **Monitor CAN** con agrupación por ID (conteo + periodo ms), pausado, filtro en vivo, decodificación DBC en línea y exportación `.csv` / `.txt` / `.can`.
  2. **Transmisión Básica y Lista Avanzada** (ráfagas, incremento automático `ID++`, SelfTest loopback y tabla persistida en `localStorage` JSON).
  3. **Analizador DBC / J1939** (`BO_`, `SG_` Intel/Motorola signed/unsigned con multiplexación `M`/`m<N>`, `VAL_`, `VAL_TABLE_`, `CM_`, `SIG_VALTYPE_`, coincidencia PGN 18-bit y sparklines).
  4. **Carga de Bus (`BusUsage`)** con gráfica SVG en vivo de 60 s, FPS RX/TX y bits/s.
  5. **Diagnóstico de Errores SJA1000 (`ErrorCodeDisplay`)**: catálogo completo de 21 códigos ZLG + decodificador bit a bit de registros **ECC** y **ALC** + medidores REC/TEC.
  6. **Reproductor de Archivos (`FileSender`)**: lectura nativa de archivos binarios `.can` (`"Zhiyuan CAN Data"` + `N × 24B` `VCI_CAN_OBJ`) y fragmentación cruda Modo 0 (8B).
  7. **Grabación en Tiempo Real (`FrameSaveAs`)**: auto-rotación cada 65,536 filas (CSV) o 10,000 filas (TXT) con timestamps `TimeStamp * 0.1 / 1000.0` (UTF-8 sin BOM).
  8. **Filtros HW (`plugin_gendev` + `plugin_usbcane`)**: `AccCode`/`AccMask` SJA1000 (Single/Dual), rangos `VCI_FILTER_RECORD` y vista `VCI_BOARD_INFO`.

## Comandos

```bash
npm install
npm run dev      # Servidor local Vite (http://localhost:5175)
npm test         # Pruebas unitarias (Vitest)
npm run build    # Type-check + build de produccion en dist/
```
