# 36 · M07 · Leg Fault Detection: From Sensor to Residual

> **Didactic summary.** Design fault detection from the servo signal to the residual and recognize the difference between simulation and physical FDI.


## 1 · Engineering Question

> How do you distinguish a normal current spike from an actual jam, with 12 motors running and a discharging battery?

The thesis tried to answer this question with current sensors, diodes, pulse counting, and finally a model-generated residual. The honest answer is: **the difficulties were identified, a method was proposed, and it was not successfully implemented on the prototype** `[F107·s04] [F107·s05]`.

## 2 · Why It Matters

- **Systems:** you will design a detector with threshold, filter, and decision logic; you will see the trade-offs between false positives, false negatives, and detection time.
- **Electromechanics:** you will measure current, isolate power and control, and understand why a 0–400 mV resistive sensor is sensitive to noise.
- **Both:** you will learn to separate **detection** (is something wrong?), **isolation** (where?), and **identification** (what is it?).

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Define FDI and distinguish detection, isolation, and identification.
2. Describe four types of fault in a leg.
3. Explain how a resistive sensor and a diode sensor work.
4. Explain why a fixed threshold is not enough with 12 servos.
5. Describe the residual method with two CNN neurons.
6. Recognize the prototype's limit: physical detection not concluded.

## 4 · Key Ideas

### 4.1 What Is a Fault in This Project?

The thesis defines a fault as a **leg jam**: the actuator cannot move or does not respond as expected `[F107·s04]`. In the leg agent, the following are considered `[F107·s03]`:

- leg jam;
- actuator fault;
- sensor fault;
- loss of analog signal reception.

For control, either of a leg's two servos can disable it; that is why the system can treat the leg as a unit `[F107·s04]`.

### 4.2 FDI: Three Questions

| Question | Name | Output |
|---|---|---|
| Is there a fault? | Detection | Alarm / residual |
| Where is it? | Isolation | Leg or actuator |
| What fault is it? | Identification | Probable type or cause |

The thesis focuses on detection and isolation; for fault-tolerant control, knowing which leg went out of service is enough `[F107·s04]`. Isermann's (2005) framework describes the model-based approach: the measurement is compared with the model prediction and a **residual** is generated `[F115·s01]`.

![Residual generation](../site/media/wiki/hexapodo/F01_fig45_generador_residuos.jpg)

*Original figure: F107·Fig. 45. Generation, evaluation, and decision from residuals.*

### 4.3 Attempt 1: Resistive Sensor

A low-value resistor was placed in series with the servo to convert current into voltage. The measured signal was **0 to 400 mV** `[F107·s03]`. The problem: amplitude and frequency change with load, battery voltage, and the number of active motors. No single behavior was found that separated "normal motion" from "jam" `[F107·s03] [F107·s04]`.

![Resistive sensor and diode sensor](../site/media/wiki/hexapodo/F01_fig22_sensores_corriente.jpg)

*Original figure: F107·Fig. 22. A) passive resistive sensor; B) diode sensor.*

### 4.4 Attempt 2: Diode and Pulse Counting

The diode conducts once its potential barrier is exceeded; since the servo is driven by a PWM signal, the sensor signal becomes pulsed. The idea was to count pulses and declare a jam if the frequency changes `[F107·s04]`. Problems:

- frequencies were not reproducible;
- voltage affected the count;
- when connecting 12 servos, the supply voltage varied and false faults appeared `[F107·s04]`.

Optical coupling between power and control also made it difficult to pass an analog signal back to the microcontroller `[F107·s03]`.

### 4.5 Attempt 3: Residual with Two CNN Neurons

A model-based detector was proposed: two CNN neurons filter the sensor signal and produce binary pulses when the servo operates; when the pulses disappear, a jam is declared `[F107·s04]`. In Simulink, a normal signal and a jammed signal were compared; the detector responded to the change `[F107·s04]`. The proposal remained simulated, **not implemented** on the robot `[F107·s05]`.

![Jam detection in simulation](../site/media/wiki/hexapodo/F01_fig48_deteccion_bloqueo.png)

*Original figure: F107·Fig. 48. Sensor signal and detector output transitioning from normal operation to jam.*

### 4.6 Why It Is Hard

With 12 servos, total current can reach **4.8 A** and the battery voltage varies with load `[F107·s04]`. A fixed threshold that works with two motors fails with twelve. The engineering lesson is that a detector is not just a number: it is a system that includes sensor, conditioning, isolation, power supply, filter, and decision.

## 5 · Worked Example

**Situation.** A sensor delivers a signal that has 0 to 3.3 V pulses in normal motion, and stays nearly constant when jammed. Propose a simple detector.

**Didactic proposal.** A 50 ms sliding window; count the number of edges. If in 100 ms there are fewer than `k` edges, flag suspicion. Then require the suspicion to persist for 3 windows to declare a fault. This "count and persist" reduces false positives.

**However,** the threshold `k` must be calibrated per servo, and battery voltage changes pulse height. The thesis shows that this path was not sufficient `[F107·s04]`. The residual proposal is more robust because it compares the signal against a prediction rather than an absolute value.

**Didactic pseudocode:**

```python
def detector(signal, window=50, k=5, persist=3):
    edges = count_edges(signal[-window:])
    suspicion = edges < k
    history.append(suspicion)
    return sum(history[-persist:]) == persist
```

## 6 · Guided Practice

**Objective:** analyze why a fixed threshold fails.

1. Observe the resistive sensor figure. Identify the amplitude and frequency variation.
2. Answer: what happens to the threshold if the battery drops from 7.2 V to 6.5 V?
3. Observe the two-neuron detector figure. What changes when the motor jams?
4. Propose two improvements: one hardware (filter, isolation, reference) and one software (window, persistence, model).
5. Write a paragraph explaining why physical detection was not achieved.
6. Compare your paragraph with `[F107·s05]`.

**Deliverable:** a two-column table: "fixed threshold" vs "residual"; advantages and risks.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Setting a single threshold for 12 servos | Each servo and load level changes the signal `[F107·s04]`. |
| Confusing detection with isolation | Detecting is knowing there is a fault; isolating is knowing where. |
| Ignoring power noise | The power stage contaminates the signal; isolation is needed `[F107·s03]`. |
| Believing the detector is already implemented | On the prototype it was not closed; the simulator does not detect on its own. |
| Using only the mean value | A jam can change the waveform shape, not just the average. |

## 8 · Self-Assessment

1. What does FDI stand for?
2. What are the four fault types considered by the leg agent?
3. Why does the resistive sensor give a 0 to 400 mV signal?
4. What problem does pulse counting have?
5. How is a residual generated?
6. What was proposed with two CNN neurons?
7. Was physical detection implemented on the prototype?

**Answers.** 1) Fault detection and isolation. 2) Jam, actuator fault, sensor fault, and signal loss. 3) Because a series resistor converts servo current into a small voltage drop. 4) Frequency varies with load and voltage; it is not reproducible. 5) By comparing the measurement with a model prediction. 6) A filter that produces binary pulses; when they disappear, a jam is declared. 7) No; it remained a simulated proposal.

## 9 · Further Reading

- F107, sections 3.2, 4.1, and 5.1.
- F115 for the model-based approach.
- F109, `src/components/patternEditor.js`, to see how the simulator marks a fault.
