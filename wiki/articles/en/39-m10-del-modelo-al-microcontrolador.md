# 39 · M10 · From Model to Microcontroller

> **Didactic summary.** Bring the CNN cell model to the PIC18F2550 microcontroller and understand the embedded implementation decisions.


## 1 · Engineering Question

> How do you go from an equation validated in simulation to a moving robot, without noise, memory, or the battery ruining the control?

The thesis walked that path: from an analog CNN with dozens of components to a digital CNN embedded on a master PIC that computes six neurons and sends PWM to six slaves `[F107·s04]`. It was not a trivial change: it meant reducing data traffic, concentrating dynamics, and redesigning the power supply.

## 2 · Why It Matters

- **Systems:** you will see a real embedded system: main loop, I²C protocol, memory budget, timing, and regression tests.
- **Electromechanics:** you will see the interface between digital control and power: PWM, servos, regulators, batteries, sensors, and isolation.
- **Both:** you will learn that an architectural decision (where the CNN lives) affects cost, power draw, latency, and reliability.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Describe the 7-microcontroller architecture.
2. Explain why the CNN was moved to the master.
3. Identify the functions `process_syn`, `neuron_step`, and `PWM_new_duty`.
4. Calculate a memory and current budget.
5. Explain the I²C bottleneck problem.
6. Describe the LiPo supply and the PWM regulator.

## 4 · Key Ideas

### 4.1 Final Architecture

![Embedded architecture and power](../site/media/wiki/hexapodo/embebido_energia.png)

| Element | Function |
|---|---|
| Master PIC18F2550 | 6 CNN neurons, template T, PWM calculation |
| 6 slave PICs | Leg agent: sensing and PWM output |
| I²C bus | Master-slave communication |
| 12 servos | 2 per leg; angular position |
| 12 sensors | Current or activation signal |
| LiPo 2S2P + regulator | 7.2 V → 6 V for servos; 5 V for logic |

The first version used 7 16F887 microcontrollers; the final version uses an 18F2550 as master `[F107·s03] [F107·s04]`. In total: **7 MCU** `[F107·s04]`.

### 4.2 Analog vs. Digital

The analog CNN had advantages (smooth motion, fast response) and disadvantages (many components, cost, difficulty changing synapses). The digital version has fewer components, lower cost, and allows changing T in software, but requires more computation and can produce more abrupt motion `[F107·s03]`.

| Criterion | Analog | Digital |
|---|---|---|
| Components | ~50 modules | ~9 modules |
| Synapse change | Physical | Via software |
| Motion | Smooth | More abrupt |
| Power supply | 12 V, 5 V, 6 V | 5 V, 6 V |
| Template memory | Not applicable | Critical constraint |

### 4.3 The Main Loop

The firmware `Master.c` essentially does `[F110·s01]`:

```c
while(1){
    delay_ms(5);
    process_syn();     // computes synapses
    sinapsis();        // integrates one neuron
    PWM_new_duty();    // converts y to PWM
    delay_ms(5);
    // sends PWM to slaves
    new_step();        // new step command
}
```

The loop takes approximately **10 ms per step** `[F107·s04] [F110·s01]`. Computing the six neurons, converting to PWM, and communicating must all fit within that time.

### 4.4 The I²C Bottleneck

I²C can run at 400 kbit/s, but the firmware initializes it at 100 kHz `[F110·s01]`. The network needs to transmit on the order of **19.2 kbit/s** `[F107·s04]`. In the first version, bidirectional traffic and synchronization between slaves caused a bottleneck and erratic motion. The solution was:

- concentrate dynamics in the master;
- reduce exchange to nearly unidirectional;
- send only the PWM value `[F107·s04]`.

### 4.5 Memory

One template occupies **288 bytes**. Sixteen templates occupy **4 608 bytes**, more than fits in a PIC16F887's memory. That was one reason to concentrate the CNN and templates in the master `[F107·s04]`. It is an architectural lesson: the memory map is a design constraint, not an implementation detail.

### 4.6 Power

- 12 servos, ~400 mA each.
- Measurement: **4.8 A** and **28.8 W** `[F107·s04]`.
- Battery: **LiPo 2S2P**, 7.2 V, 4 000 mAh; approximate runtime of **30 min** `[F107·s04] [F107·s05]`.
- PWM regulator so as not to burn out the servos; separation of power and control stages `[F107·s04]`.

![CNN boards](../site/media/wiki/hexapodo/F01_fig53_placas_cnn.jpg)

*Original figure: F107·Fig. 53. Six CNN cells mounted in pairs on a master PCB.*

![Master board](../site/media/wiki/hexapodo/F01_fig54_placa_maestra.jpg)

*Original figure: F107·Fig. 54. Master PCB with the PIC controlling the CNN.*

## 5 · Worked Example

**Situation.** You want to transmit 12 PWM values (one byte each) every 10 ms. How much bandwidth is needed?

**Calculation.** 12 bytes = 96 bits every 10 ms → 9.6 kbit/s. Adding addresses, start/stop bits, and retries, the order of magnitude matches what was reported: **19.2 kbit/s** `[F107·s04]`. At 100 kHz I²C, the margin is wide; the issue is not raw bandwidth, but synchronization and bidirectional traffic.

## 6 · Guided Practice

**Objective:** read the firmware and budget resources.

1. Open `Master.c` and locate `process_syn`, `neuron_step`, `PWM_new_duty`, `New_gait`, and `falla_patas`.
2. Explain in two lines what each one does.
3. Calculate how many bytes 16 templates of 72 weights occupy if each weight is stored in 4 bytes.
4. Does that memory fit in a PIC16F887? What about in the master?
5. Calculate total current with 12 servos at 400 mA.
6. With 4 000 mAh nominal and 4.8 A draw, how long would it last ideally? Why does the thesis report ~30 min? Discuss efficiency, depth of discharge, and current spikes.
7. Draw the 7-MCU architecture with the power and control blocks.

**Deliverable:** a block diagram and a budget table (memory, current, time).

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Powering all 12 servos from a 1 A supply | Measured draw is 4.8 A; an adequate supply is required `[F107·s04]`. |
| Ignoring power isolation | Servo noise affects logic and sensors. |
| Thinking I²C is "just two wires" with no limits | There are speed, address, capacitance, and traffic limits. |
| Storing the 16 templates on the slave | They do not fit; the final architecture concentrates them in the master. |
| Not checking the orientation of T | The transposition bug saturates the network `[F109·s01]`. |
| Not separating 5 V logic from 6 V servos | Servos can damage logic or vice versa. |

## 8 · Self-Assessment

1. How many microcontrollers are there and what is the role of each?
2. Why was the CNN moved to the master?
3. What does `process_syn` do?
4. What does `PWM_new_duty` do?
5. How long does the main loop take?
6. Which battery was used and why?
7. What was the I²C bottleneck?

**Answers.** 1) 7: one master that computes the CNN and PWM, and six slaves that sense and apply PWM. 2) Because of memory, cost, and traffic; the master has more resources and avoids state exchange. 3) Computes the synapse sum for each neuron. 4) Converts outputs `y1`, `y2` into PWM values. 5) Approximately 10 ms. 6) LiPo 2S2P of 7.2 V and 4 000 mAh, with PWM regulator; provides portable, stable power. 7) Bidirectional traffic and synchronization between slaves.

## 9 · Further Reading

- F107, sections 3.4, 4.2, 4.3, and 4.4.
- F110, full `Master.c`.
- F109, `README.md` and `src/services/cnnEngine.js`.
- F112 for the analog background.
