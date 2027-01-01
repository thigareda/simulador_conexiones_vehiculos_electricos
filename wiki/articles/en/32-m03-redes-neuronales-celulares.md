# 32 · M03 · Cellular Neural Networks: Neurons That Are Circuits

> **Didactic summary.** Distinguish the cellular CNN from a convolutional network and understand how coupled cells generate waves and support patterns.


## 1 · Engineering Question

> What is a "cellular neuron" and why can its dynamics make a robot walk?

A **CNN (Cellular Neural Network)** is a network of identical cells arranged on a grid that connect to their neighbors. Each cell has an internal state that evolves over time and a bounded output; coupling between cells produces propagating activity patterns `[F111·s01]`. In this thesis, each cell controls one leg: the full network produces the walking rhythm `[F107·s02]`.

## 2 · Why It Matters

- **Systems:** a CNN is a continuous dynamical system with 12 state variables and 72 parameters. It is a clear example of how complex behavior emerges from local rules.
- **Electromechanics:** each cell can be built as a circuit with op-amps and capacitors; the network is literally a circuit of coupled oscillators.
- **Both:** you will understand why a mathematical model can serve as the specification of a controller.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Define cellular CNN and differentiate it from a convolutional network.
2. Describe a two-state, two-output cell.
3. Explain the role of the saturation function.
4. Identify the parameters μ, s, i₁, i₂, h, and the phase threshold.
5. Explain why coupling between cells produces autowaves.
6. Read the equivalent circuit of a cell and relate it to the equation.

## 4 · Key Ideas

### 4.1 "Cellular" Does Not Mean "Convolutional"

| | CNN in this project | Convolutional network |
|---|---|---|
| Name | *Cellular Neural Network* | *Convolutional Neural Network* |
| Unit | Cell with continuous state and output | Filter or neuron in a layer |
| Connection | Local neighborhood, usually a grid | Convolution with shared weights |
| Use | Generating rhythm and propagating waves | Classifying images, text, etc. |
| Source | Chua and Yang (1988) `[F111·s01]` | Deep learning literature |

If a student searches "CNN" online, they will find convolutional networks. In this course, **CNN = cellular**. Spell out the full name the first time it appears.

### 4.2 The Cell: Two States, Two Outputs

The thesis cell has two state variables, `x1` and `x2`, and two outputs, `y1` and `y2` `[F107·s02]`. The output is nonlinear: it is a **saturation** that bounds the value between −1 and +1. In the firmware and simulator model:

```text
y1 = ½(|x1 + 1| − |x1 − 1|)
y2 = ½(|x2 + 1| − |x2 − 1|)
```

The function is linear between −1 and 1 and constant outside that interval. That saturation allows the signal to be compared against a threshold and turned into an "air" or "ground" command for the leg `[F109·s01]`.

![Saturation and signals of a leg](../site/media/wiki/hexapodo/cnn_dinamica.png)

### 4.3 Parameters and Their Meaning

| Parameter | Base value | What it controls |
|---|---:|---|
| μ | 0.5 | Feedback gain of each state. |
| s | 1 | Cross-coupling between x1 and x2. |
| i₁ | −0.3 | Bias of the first state. |
| i₂ | 0.3 | Bias of the second state. |
| h | 1 | Integration step; affects frequency. |
| threshold | 0.2 | AIR/GROUND boundary. |

The base values produce autowaves; the step `h` lets you speed up or slow down the rhythm. The thesis reports that with the base parameters, roughly 7 cycles are obtained every 100 time units, and lowering `h` to 0.7 yields about 10 cycles `[F107·s04]`. That relationship is useful for tuning walking speed without changing the synapses.

### 4.4 From Circuit to Equation

The cell can be built with op-amps, resistors, and capacitors. Each state is a node with a capacitor; resistors set the time constants, and synapses are implemented with resistors between axons and nodes `[F107·s02]`. The differential equation is the mathematical description of that circuit.

![CNN cell circuit](../site/media/wiki/hexapodo/F01_fig02_circuito_cnn.png)

*Original figure: F107·Fig. 2. Circuit of a CNN cell with its excitatory and inhibitory synapses.*

In a digital implementation, the circuit is replaced by instructions on a microcontroller. The advantage is that synapses can be changed in software; the disadvantage is that motion can be more abrupt and computation time must be managed `[F107·s03]`.

### 4.5 Autowaves and Synchronization

An **autowave** is a wave that sustains and propagates itself without an external input. In the network, cells couple together and form a collective pattern. When the network turns on, the waves take time to synchronize; that is why the thesis plots always show an initial period without a pattern `[F107·s03]`.

That transient is not a bug: it is a consequence of the dynamics. The engineering question is how to manage it so the robot does not fall while the network reorganizes.

## 5 · Worked Example

**Situation.** Consider an isolated cell with `x1 = 0`, `x2 = 0`, `y1 = 0`, `y2 = 0` and no synapses. What happens in the first step?

**Calculation.** With `μ = 0.5`, `s = 1`, `i1 = −0.3`, `i2 = 0.3`, `h = 1`, and `syn = 0`:

```text
dx1/dt = 0 − 0 + 0 + (−0.3) − 0 = −0.3
dx2/dt = −0 + 0 + 0 + 0.3 + 0 = 0.3
x1 ← 0 + 1·(−0.3) = −0.3
x2 ← 0 + 1·(0.3)  = 0.3
y1 = ½(|−0.3+1| − |−0.3−1|) = −0.3
y2 = ½(|0.3+1| − |0.3−1|)    = 0.3
```

The states drift toward the biases and the outputs begin to move. With the coupling of the full network, that dynamic becomes an oscillation `[F109·s01]`.

**Takeaway.** The cell does not "know" it is a leg; it just obeys its equation. The gait is a property of the whole.

## 6 · Guided Practice

**Objective:** observe how the waves change when varying parameters.

1. Open the simulator and load **Normal Gait**.
2. Observe the shape of `y1`: is it a sine wave? What fraction of the cycle is spent above 0.2?
3. Raise `h` from 1.0 to 1.2. What happens to the frequency? What happens to the error?
4. Lower `h` to 0.8. What happens to the period?
5. Change `μ` to 0.6 and observe. Does the network still oscillate?
6. Restore the base parameters (`μ = 0.5`, `s = 1`, `i1 = −0.3`, `i2 = 0.3`, `h = 1`).
7. Record in a table: parameter, value, observed change, hypothesis.

**Warning.** Changing multiple parameters at once makes it impossible to tell which caused the effect. Change one at a time.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Saying "convolutional network" | In this project it is **cellular** `[F111·s01]`. |
| Believing the output can take any value | Saturation bounds it between −1 and +1. |
| Confusing step `h` with period | `h` is the integration step; it affects frequency, but it is not the period. |
| Interpreting the wave as a pure sine wave | It is a relaxation oscillation. |
| Ignoring the startup transient | The network takes time to synchronize `[F107·s03]`. |

## 8 · Self-Assessment

1. What does CNN stand for in this project?
2. How many states and outputs does a cell have?
3. What does the saturation function do?
4. Which parameter is used to adjust frequency and why?
5. Why does the initial plot not show a stable pattern?
6. What is the difference between an analog and a digital implementation?
7. Write the equation for `y1` and explain what happens outside the interval `[−1, 1]`.

**Answers.** 1) Cellular Neural Network. 2) Two states and two outputs. 3) It bounds the output between −1 and +1 and is linear in the middle. 4) Step `h`; it changes the time scale of integration. 5) Because the cells take time to synchronize. 6) Analog uses op-amps, resistors, and capacitors; digital evaluates the equation on a microcontroller and allows changing synapses in software. 7) `y1 = ½(|x1+1| − |x1−1|)`; outside `[−1, 1]` it saturates at −1 or +1.

## 9 · Further Reading

- F111 (Chua and Yang, 1988) for the original definition.
- F107, sections 2.2 and 2.8.
- F109, `src/services/cnnEngine.js`, for the numerical implementation.
- F112 for the precedent of a CNN controlling a hexapod.
