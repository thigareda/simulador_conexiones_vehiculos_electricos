# 38 · M09 · Fault-Tolerant Reconfiguration

> **Didactic summary.** Reconfigure the gait after one or two faults and explain how a degraded template compatible with balance is selected.


## 1 · Engineering Question

> When a leg fails, is turning it off enough? How do you change the entire gait without the robot falling?

Turning it off is not enough: you must **change the pattern** of the healthy legs, keep the center of mass inside the support, and manage the transient. That is fault-tolerant control `[F107·s02]`.

## 2 · Why It Matters

- **Systems:** you will design a state machine with `NORMAL`, `DEGRADED_1`, `DEGRADED_2` modes and their transition conditions; you will see the cost of hot-swapping configuration.
- **Electromechanics:** you will understand why a jammed leg is not just "one less motor": it changes support geometry, current, and torque.
- **Both:** you will learn to distinguish "still working" from "working well."

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Define fault-tolerant control and degraded mode.
2. Explain why there are 16 templates.
3. Describe the synapse switch and its transient.
4. Explain why one or two faults are tolerated, one per sagittal plane.
5. Compare a robot with 6, 5, and 4 active legs.
6. Recognize the limit of physical detection in the prototype.

## 4 · Key Ideas

### 4.1 Detecting Is Not Tolerating

The full sequence is:

```text
detect → isolate → reconfigure → supervise
```

- **Detect:** know that something is failing.
- **Isolate:** know which leg or actuator is failing.
- **Reconfigure:** switch template T and the sequence.
- **Supervise:** verify that the new pattern maintains balance `[F107·s02]`.

If the system detects but has no alternative template, it does not tolerate. If it has the template but does not detect, neither. The thesis explicitly separates both problems.

### 4.2 Reconfiguration

In the CNN, the gait is encoded in T. Changing gait means **changing T** `[F107·s02]`. The genetic algorithm finds the T matrices offline; the microcontroller stores them and selects one according to the fault `[F107·s03]`. That is why the system needs a **template table**:

| Template | Faults | Active legs |
|---|---|---:|
| T_normal | None | 6 |
| T_L1 | L1 | 5 |
| T_L3 | L3 | 5 |
| T_R3 | R3 | 5 |
| T_L1_R2 | L1 and R2 | 4 |
| … | … | … |

The thesis speaks of **15 probable faults** and **16 templates** (normal plus 15) `[F107·s02] [F107·s03]`.

### 4.3 The Transient

Changing T is not instantaneous: the six neurons must resynchronize. In the thesis simulations, that transient lasts approximately **40–50 cycles** `[F107·s03] [F108·s04]`. On a real robot, that interval can be enough to lose balance. The thesis proposes:

- inhibiting the actuators while synchronizing;
- using a *Motor Map Controller* (MMC) that changes parameters gradually `[F107·s03]`.

The lesson: **the transition is part of control**. It is not enough for the final pattern to be stable.

### 4.4 Degraded Mode

The robot keeps walking with fewer legs, but:

- the period increases;
- the support shrinks;
- current draw and torque change;
- maximum speed decreases `[F107·s02]`.

In the thesis, the prototype could walk with 6, 5, and 4 legs `[F107·s05]`. That is the definition of a degraded gait: normal performance is not recovered, function is maintained.

![Degraded mode and reconfiguration](../site/media/wiki/hexapodo/fdi_ftc_arquitectura.png)

### 4.5 Limits

- **One or two faults** are tolerated, with one per sagittal plane `[F107·s02]`.
- An arbitrary fault or three legs out of service is not tolerated.
- The prototype **did not close physical detection** `[F107·s05]`.
- The simulator **does not detect**: the user marks the fault `[F109·s01]`.
- Templates were computed for a model; real mechanics may introduce differences.

## 5 · Worked Example

**Situation.** The robot walks with the normal template. R3 jams. What should happen?

**Solution.**

1. Leg R3 reports a jam (on the prototype, this remained open work).
2. The cerebellum isolates R3.
3. The cerebellum requests template `T_R3`.
4. The CPG switches T; R3 is inhibited.
5. Legs L2 and R1 lengthen their step to compensate (per the simulator preset).
6. The robot walks in degraded mode with five active legs.

**Question.** What happens if, before reconfiguration finishes, R1 fails? The system would have two faults on the same sagittal plane (R3 and R1), which is outside the thesis scope. That is a design case for future work.

## 6 · Guided Practice

**Objective:** compare normal gait with degraded gaits.

1. Load **Normal Gait** and observe the pattern. Record the number of active legs.
2. Load **One Fault (R3)**. Observe which legs compensate. Does the period change?
3. Load **Two Faults (L1 and R2)**. Observe the pattern. Does a quadruped-like gait remain?
4. Optimize each preset with GA. Record the final MSE.
5. Compare the three MSEs. Why is the two-fault MSE higher?
6. Write a state table for `NORMAL`, `DEGRADED_1`, `DEGRADED_2` with events and actions.
7. Design a safety rule: what would you do if reconfiguration takes longer than expected?

**Deliverable:** a state table and a conclusion on the cost of tolerance.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Thinking "fault-tolerant" means tolerating any fault | The thesis demonstrates one or two, one per sagittal plane. |
| Thinking the T switch is instantaneous | There is a 40–50 cycle transient. |
| Confusing "turning off the leg" with "reconfiguring" | Reconfiguring changes the pattern of the healthy legs. |
| Saying the simulator detects faults | The user marks them. |
| Ignoring power draw | Fewer legs does not always mean less current per leg; torque changes. |
| Not logging the transition | The transition is a safety risk. |

## 8 · Self-Assessment

1. What does degraded mode mean?
2. How many templates are there and why?
3. How long does the pattern-switching transient last?
4. Why are one or two faults tolerated and not three?
5. What does the cerebellum do during reconfiguration?
6. What is the difference between detecting and reconfiguring?
7. What do you propose to manage the transient?

**Answers.** 1) Continuing to walk with fewer legs and lower performance. 2) 16: 1 normal + 15 probable faults. 3) Approximately 40–50 cycles in simulation. 4) Because with three legs out of service, support and balance are no longer guaranteed with the current design; the thesis limits itself to one or two, one per plane. 5) Isolates the leg, inhibits its motion, and requests the new template. 6) Detecting is knowing there is a fault; reconfiguring is changing the pattern to keep going. 7) Inhibiting actuators during the transient or using an MMC that changes parameters gradually.

## 9 · Further Reading

- F107, sections 2.3, 2.5.2, 3.1, 3.2, and 5.1.
- F108, section 4.
- F113 and F116 for background and current state of fault tolerance.
- F109 to experiment with the presets.
