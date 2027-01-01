# 34 · M05 · A Robot as a Society of Agents

> **Didactic summary.** Model the robot as a society of agents that detects, isolates, and reconfigures the gait, and recognize the limits of that architecture.


## 1 · Engineering Question

> How do you organize the software of a robot with 12 actuators so that a local fault does not become a system-wide failure?

The thesis answer is to **divide control into agents**: cortex, cerebellum, CPG, and leg. Each agent has a responsibility, an interface, and a way to report what happens `[F107·s02]`. An agent is not an anthropomorphic character or a language model: it is a software module with a contract.

## 2 · Why It Matters

- **Systems:** it is an introduction to distributed software architecture: responsibilities, messages, coupling, communication faults, and testing.
- **Electromechanics:** it is a way to separate power, control, and monitoring. The leg agent lives alongside the servo and sensor; the CPG agent computes the pattern; the cerebellum decides.
- **Both:** you will learn to design a system that detects a problem and switches strategy without shutting down.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Define "agent" in the context of this thesis.
2. Name the four agents and their responsibilities.
3. Explain the flow of a fault from the leg to the pattern switch.
4. Compare a centralized architecture with a distributed one.
5. Identify the agent that must inhibit a failed leg.
6. Design a message with minimal fields to report a fault.

## 4 · Key Ideas

### 4.1 The Four Agents

| Agent | Responsibility | Analogy |
|---|---|---|
| Motor cortex | Decides the action; perceives the environment. | The "what I want to do." |
| Cerebellum | Sets the sequence; detects and isolates faults; inhibits the failed leg. | The "how I coordinate and what I do if something breaks." |
| CPG | Configures synapses and generates the pattern. | The "rhythm." |
| Leg | Drives the servos, monitors, and reports. | The "muscle that feels." |

The thesis describes them as a multi-agent system with three areas: monitoring, fault-tolerant control, and environment interface `[F107·s02]`.

![Agent architecture and fault tolerance](../site/media/wiki/hexapodo/fdi_ftc_arquitectura.png)

### 4.2 The Flow of a Fault

```text
1. The leg detects a jam or an anomalous signal.
2. The leg agent reports to the cerebellum agent.
3. The cerebellum identifies the leg (FDI) and decides if it can continue.
4. If it can, it requests a template without that leg from the CPG.
5. The CPG switches the synapses; the failed leg is inhibited.
6. The robot continues in degraded mode.
```

That flow is the heart of fault tolerance `[F107·s02]`. **FDI** answers "is there a fault and where?"; **FTC** answers "how do I keep going?". They are not synonyms.

### 4.3 Centralized vs. Distributed

| | Centralized | Distributed in agents |
|---|---|---|
| Decision | A single controller | Separated responsibilities |
| Faults | One fault can affect everything | A local fault can be isolated |
| Complexity | One large block | Several small contracts |
| Testing | Hard to isolate | Each agent can be tested separately |
| Communication | Internal | Messages with format and latency |

The thesis uses agents because the robot has 12 actuators and multiple simultaneous tasks: moving, monitoring, detecting, reconfiguring. Splitting allows analyzing each part and isolating faults `[F107·s02]`.

### 4.4 The Leg as an Agent

The leg agent does three things `[F107·s02]`:

1. **Acts:** converts the CNN output into PWM for two servos.
2. **Monitors:** measures current or activation signal.
3. **Reports:** informs the cerebellum if something does not match.

The prototype implemented the leg agent on slave microcontrollers. In the final digital CNN version, the master PIC computes the dynamics and PWM, and the slaves handle sensing and applying PWM, synchronized by a step command `[F107·s04]`.

### 4.5 What "Inhibiting" a Leg Means

Inhibiting does not always mean "powering off." In the firmware, a leg flagged with a fault stops updating its PWM and holds a fallback value; the leg is excluded from the active cycle `[F110·s01]`. In the simulator, the failed leg's row is marked and excluded from the error; the neuron continues to be simulated, but the target pattern no longer requires it to walk `[F109·s01]`.

## 5 · Worked Example

**Situation.** L2 reports a jam during normal walking. Write the message sequence and state change.

**Solution.**

1. **Leg L2 → cerebellum:** `{"agent":"leg","leg":"L2","event":"jam","t":128}`.
2. **Cerebellum:** validates that the fault is persistent; not every current spike is a fault.
3. **Cerebellum → CPG:** `{"new_template":"without_L2","mode":"degraded"}`.
4. **CPG:** loads the corresponding template T and restarts synchronization.
5. **Leg L2:** receives the inhibit command.
6. **Cortex:** maintains the forward-motion goal.

**What could go wrong?** The message might omit the leg ID, the cerebellum might fail to distinguish a current spike from a real jam, the CPG might lack a template for that fault, or the transition might take too long. Each of those risks is a design requirement.

## 6 · Guided Practice

**Objective:** trace the information flow and design a state.

1. Draw the four agents and the arrows from the architecture figure on a sheet of paper.
2. Place a red dot where the fault is detected.
3. Follow the arrow to the CPG. Write the message carried on each arrow.
4. Define a new state: `DEGRADED_1`. What conditions enable it? What conditions exit it?
5. Write the transition table:

| State | Event | Next state | Action |
|---|---|---|---|
| NORMAL | L2 fault | DEGRADED_1 | inhibit L2; load T_without_L2 |
| DEGRADED_1 | R1 fault | DEGRADED_2 | inhibit R1; load T_without_L2_R1 |
| DEGRADED_1 | recovery | NORMAL | resynchronize; load T_normal |

6. What happens if the robot is in `DEGRADED_2` and a third leg fails? The thesis does not cover it; that is a limit you must record.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Thinking "agent" means a chatbot | Here it is a software module with a responsibility and an interface. |
| Having the leg agent decide the pattern | The leg monitors and acts; the CPG generates the pattern. |
| Confusing FDI with FTC | FDI detects and isolates; FTC reconfigures to operate. |
| Not defining the message format | A message without leg, event, and time cannot be processed. |
| Assuming the leg agent knows if there is a fault without a sensor | The prototype did not close physical detection `[F107·s05]`. |

## 8 · Self-Assessment

1. What are the four agents and their responsibilities?
2. Which agent decides the new sequence?
3. Which agent generates the pattern?
4. What is the difference between FDI and FTC?
5. What does inhibiting a leg mean?
6. What is the risk of a centralized architecture?
7. What minimum fields should a fault message contain?

**Answers.** 1) Cortex (goal), cerebellum (sequence/FDI), CPG (synapses/pattern), leg (actuation and monitoring). 2) The cerebellum. 3) The CPG. 4) FDI detects and isolates; FTC reconfigures and maintains operation. 5) Excluding the leg from the active cycle and leaving it in a fallback state. 6) A local fault can affect the entire control. 7) Agent, leg, event, time, and, if applicable, severity or probable cause.

## 9 · Further Reading

- F107, sections 2.7 and 4.2.4.
- F109, `src/services/cnnEngine.js` and `src/components/patternEditor.js`.
- F113 for the fault-tolerant gaits background.
- F115 for the model-based diagnosis framework.
