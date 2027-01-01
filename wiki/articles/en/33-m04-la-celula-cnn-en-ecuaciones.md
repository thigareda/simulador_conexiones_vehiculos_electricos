# 33 · M04 · The CNN Cell in Equations

> **Didactic summary.** Write the two-state dynamics of the CNN cell, the synaptic matrix, and the AIR/GROUND phase criterion that produces the gait.


## 1 · Engineering Question

> How do you turn a differential equation into a signal that moves a servo, and how do you verify that the implementation is correct?

The CNN cell has a state equation and a saturation function. Moving from the equation to the microcontroller is a **discretization**: the derivative is replaced by a difference and stepped forward in increments `h`. If the discretization and synapses are right, the signal reproduces the pattern; if not, the network saturates or stalls `[F107·s02] [F107·s04]`.

## 2 · Why It Matters

- **Systems:** you will implement a dynamical system with states, a coupling matrix, and an integration loop. It is a concrete case of numerical simulation and test-based verification.
- **Electromechanics:** you will understand why the equation describes an RC circuit and why physical parameters (resistors, capacitors, amplifiers) set the frequency.
- **Both:** you will learn to check a model against a reference implementation, a core engineering skill.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Write the state equations of a two-layer CNN cell.
2. Compute one Euler integration step by hand.
3. Explain the saturation function and its effect on the output.
4. Implement the simulation loop in Python or JavaScript.
5. Compute the synapse input of a target neuron from T.
6. Detect transposition and phase-criterion bugs.

## 4 · Key Ideas

### 4.1 The Equations

```text
dx1_i/dt = syn_i − x1_i + y1_i·(1+μ) + i1 − y2_i·s
dx2_i/dt =        − x2_i + y2_i·(1+μ) + i2 + y1_i·s

y1_i = ½(|x1_i + 1| − |x1_i − 1|)
y2_i = ½(|x2_i + 1| − |x2_i − 1|)
```

Each term has a meaning `[F107·s02]`:

- `syn_i`: sum of synapses arriving at cell `i`.
- `−x1_i`, `−x2_i`: relaxation term; without input, the state tends toward a resting value.
- `y1_i·(1+μ)`, `y2_i·(1+μ)`: self-feedback that helps sustain oscillation.
- `i1`, `i2`: biases that set the operating point.
- `−y2_i·s`, `+y1_i·s`: cross-coupling between the two states.

### 4.2 The Synapse

The signal received by cell `k` is computed from the outputs of all six source cells:

```text
syn_k = Σ_i ( T[i][2k]·y1_i + T[i][2k+1]·y2_i )
```

- `T` is a **6 rows × 12 columns** matrix.
- Row `i` is the **source** neuron.
- Columns `2k` and `2k+1` are the two outputs of **target** neuron `k`.
- Each entry in T is a weight; both sign and magnitude matter `[F107·s02]`.

![Matrix T and synapse formula](../site/media/wiki/hexapodo/matriz_sinaptica.png)

**Common pitfall.** The transposed version `T[k][2i]` feeds the network the wrong combination: the network saturates and does not oscillate. The simulator has a regression test for this bug `[F109·s01]`.

### 4.3 Discretization

The firmware and simulator use Euler integration with step `h = 1`:

```text
x1_i ← x1_i + h·(syn_i − x1_i + y1_i·(1+μ) + i1 − y2_i·s)
x2_i ← x2_i + h·(      − x2_i + y2_i·(1+μ) + i2 + y1_i·s)
y1_i ← ½(|x1_i + 1| − |x1_i − 1|)
y2_i ← ½(|x2_i + 1| − |x2_i − 1|)
```

In a desktop implementation, time advances in a loop; on the microcontroller, each step occurs roughly every **10 ms** `[F107·s04] [F110·s01]`.

### 4.4 Minimal Python Implementation

```python
import numpy as np

def simulate(T, N=110, mu=0.5, s=1.0, i1=-0.3, i2=0.3, h=1.0):
    T = np.asarray(T, dtype=float)
    x1 = np.zeros(6); x2 = np.zeros(6)
    y1 = np.zeros(6); y2 = np.zeros(6)
    Y1 = np.zeros((N, 6))
    for t in range(N):
        syn = np.zeros(6)
        for k in range(6):
            for i in range(6):
                syn[k] += T[i, 2*k] * y1[i] + T[i, 2*k+1] * y2[i]
        for i in range(6):
            dx1 = syn[i] - x1[i] + y1[i]*(1+mu) + i1 - y2[i]*s
            dx2 = -x2[i] + y2[i]*(1+mu) + i2 + y1[i]*s
            x1[i] += h*dx1
            x2[i] += h*dx2
            y1[i] = 0.5*(abs(x1[i]+1) - abs(x1[i]-1))
            y2[i] = 0.5*(abs(x2[i]+1) - abs(x2[i]-1))
        Y1[t] = y1
    return Y1
```

**Desk check.** Run the code with the simulator's initial template and `N = 110`. You should get a relaxation wave, not a sine wave. If you get a flat line, check the orientation of T and the phase criterion.

### 4.5 AIR/GROUND Criterion

The leg is in **AIR** when `y1 > threshold`; it is on **GROUND** when `y1 ≤ threshold`. The default threshold is 0.2 `[F109·s01]`.

```python
stance = y1 <= 0.2   # 1 = ground, 0 = air
```

Do not use `abs(y1) > threshold`: the wave spends most of its time near −1, and the absolute value would produce an inverted AIR ratio.

### 4.6 Parameters and Frequency

| Parameter | Base | Effect observed in the thesis |
|---|---:|---|
| μ | 0.5 | Affects feedback gain; extreme values change the cycle count. |
| s | 1 | Cross-coupling; larger values increase frequency. |
| i₁, i₂ | −0.3, 0.3 | Biases; set the operating point. |
| h | 1 | Integration step; lowering it increases frequency in the window. |
| threshold | 0.2 | AIR/GROUND boundary. |

The thesis reports that with base values, 7 cycles are obtained per 100 time units; with `h = 0.7`, about 10 cycles `[F107·s04]`. Do not change multiple parameters at once if you want to understand the cause.

## 5 · Worked Example

**Situation.** Compute the synapse input of neuron L1 if T has the table values and the outputs are `y1 = [1, 0, 0, 0, 0, 0]`, `y2 = [0, 0, 0, 0, 0, 0]`.

**Solution.** For `k = 0` (L1), the relevant columns are 0 and 1:

```text
syn_0 = T[0][0]·1 + T[1][0]·0 + … + T[5][0]·0
```

With the simulator's initial template, `T[0][0] = 0`, `T[1][0] = 0`, `T[2][0] = 0`, `T[3][0] = 0`, `T[4][0] = 0`, `T[5][0] = 0`; the synapse sum is 0. If source L2 had a weight at `T[1][0]`, that weight would multiply `y1_L2` and change the state of L1. The correct reading is: **row = source**, **even column = target y1**, **odd column = target y2** `[F109·s01]`.

## 6 · Guided Practice

**Objective:** verify the implementation and the phase criterion.

1. Copy the code from section 4.4 into a `.py` file and run it with the initial template.
2. Plot `y1[L1]` against time. Is the shape sinusoidal or a relaxation wave?
3. Count how many steps have `y1 > 0.2`. Compare with the ratio reported by the simulator.
4. Change the criterion to `abs(y1) > 0.2` and recount. What ratio do you get?
5. Transpose T (`T.T`) and observe. Does the network oscillate?
6. Return to the correct version and run with `h = 1.2` and `h = 0.8`. What happens to frequency and numerical stability?
7. Write down three lessons learned.

**Deliverable:** a table with `h`, number of cycles, and observation; and one sentence explaining why transposition is a fatal bug.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Transposing T | Row is source; column is target `[F109·s01]`. |
| Using `|y1| > threshold` | Use `y1 > threshold` `[F109·s01]`. |
| Thinking the output can grow without bound | Saturation bounds it to ±1. |
| Changing `h` and `μ` together | Isolate one parameter per test. |
| Comparing the model to a sine wave | The output is a relaxation oscillation. |
| Ignoring the initial state | The network takes time to synchronize; there is a transient. |

## 8 · Self-Assessment

1. Write the equation for `x1_i`.
2. What does `syn_i` represent and how is it computed?
3. What is saturation and in which interval is it linear?
4. What happens if `h` is too large?
5. What is the correct AIR criterion?
6. Why does the orientation of T matter?
7. How many weights does T have for 6 cells with 2 outputs?
8. What does it mean that the output is a relaxation oscillation?

**Answers.** 1) `dx1_i/dt = syn_i − x1_i + y1_i(1+μ) + i1 − y2_i·s`. 2) It is the sum of arriving synapses; it is computed with the formula in section 4.2. 3) It is a function that bounds the output; it is linear between −1 and 1. 4) Integration can become unstable or produce an incorrect frequency. 5) `y1 > threshold`. 6) Because each weight connects a source to a target output; transposing changes the meaning. 7) 72. 8) That the signal is not a sine wave: it has a long stretch near one value and a short burst.

## 9 · Further Reading

- F107, sections 2.2, 2.3, and 4.2.1.
- F109, `src/services/cnnEngine.js` and `tests/cnn.test.js`.
- F110, `neuron_step()` and `process_syn()`.
- F111 for the original CNN theory.
