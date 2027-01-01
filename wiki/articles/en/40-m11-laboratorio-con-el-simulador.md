# 40 · M11 · Lab with the CNN Simulator

> **Didactic summary.** Practice with the CNN simulator: presets, pattern editing, optimization, JSON/PNG export, and gait comparison.


## 1 · Engineering Question

> How do you design a reproducible experiment to compare two gaits and two optimizers?

The CNN simulator is a laboratory tool: it lets you load a pattern, edit it, simulate the six neurons, optimize the 72 weights, and compare the result against the target `[F109·s01]`. The challenge is to use it like an oscilloscope: with a protocol, a hypothesis, and a log.

## 2 · Why It Matters

- **Systems:** you will practice with a serverless web application, export JSON/PNG, and verify that results are deterministic with the same seed.
- **Electromechanics:** you will understand what the simulator does **not** model: friction, terrain, backlash, servo saturation, battery sag.
- **Both:** you will learn to document an experiment and distinguish a statistical coincidence from an engineering conclusion.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Describe the simulator interface and its three panels.
2. Load and edit a gait pattern.
3. Optimize T with GA and with GD.
4. Interpret MSE, match percentage, and convergence curve.
5. Export and import a configuration.
6. Recognize the limits of the simulator.

## 4 · Key Ideas

### 4.1 What It Does and Does Not Do

| Does | Does not |
|---|---|
| Simulates 6 CNN neurons with 2 states and 2 outputs | Does not simulate full robot mechanics |
| Edits the 6 × 110 cell pattern | Does not measure real current |
| Optimizes T with GA or GD | Does not automatically detect faults |
| Exports/imports JSON and PNG | Does not guarantee the gait works on the physical robot |
| Reproduces results with seed | Does not model terrain, friction, or backlash |

![Simulator interface](../site/media/wiki/hexapodo/simulador_pantalla.png)

### 4.2 The Three Panels

1. **Left:** equations, parameters, and simulation controls.
2. **Center:** pattern editor and per-leg waves.
3. **Right:** optimization, metrics, and matrix T `[F109·s01]`.

The editor has 6 rows (L1–R3) and N columns (110 by default). Each cell is AIR (black) or GROUND (white). Wave `y1(t)` is drawn inside its leg's row; discrepancies are highlighted in color `[F109·s01]`.

### 4.3 The Presets

- **Normal:** baseline gait.
- **One fault (R3):** R3 as a solid bar; L2 and R1 compensate with longer steps.
- **Two faults (L1 and R2):** L1 and R2 as solid bars; the four healthy legs have short steps `[F109·s01]`.

### 4.4 The Optimizers

- **GA:** 160 individuals × 350 generations, seed 42. Explores; converges to low error.
- **GD:** 40 iterations, finite differences. Faster, but starts from current T and can get stuck in a local minimum `[F109·s01]`.

With seed 42, the results are `[F109·s01]`:

| Preset | Initial | GA | GD |
|---|---:|---:|---:|
| Normal | 48.2 % | 4.1 % | 36.4 % |
| One fault | 63.6 % | 3.3 % | 45.6 % |
| Two faults | 35.7 % | 7.3 % | 23.9 % |

![Optimization and error](../site/media/wiki/hexapodo/simulador_optimizacion.png)

### 4.5 Reproducibility

The fixed seed makes GA and GD give the same result when starting from the same state. That is a valuable property for a lab: it allows comparison. But it can also hide variability: a single result is not a distribution. A good protocol tests several seeds and reports mean and spread `[F109·s01]`.

## 5 · Worked Example

**Situation.** The simulator reports MSE = 0.041 (4.1 %) and match = 95.9 %. What does that mean?

**Interpretation.** MSE is the mean squared error between the thresholded wave and the target pattern. An MSE of 0.041 corresponds to a match of ~95.9 %. It does not mean the robot walks perfectly: it means that, in the model, the wave reproduces the pattern with 4.1 % discrepant cells. Mechanics, terrain, friction, and real servo saturation are missing.

**Question.** Is an MSE of 4.1 % with a smooth pattern better than an MSE of 3.0 % with a pattern that slams the legs? Answering requires looking at the waveform and mechanical constraints, not just the number.

## 6 · Guided Practice

**Objective:** run six reproducible experiments.

1. Load **Normal Gait**. Record initial MSE and match.
2. Optimize with GA. Record generation, MSE, and match. Export the PNG plot.
3. Reset and optimize with GD. Record iterations, MSE, and match.
4. Change seed to 7 and repeat GA. Note whether MSE improves or worsens.
5. Load **One Fault (R3)**. Edit one cell of L2 and re-optimize. Does the optimizer recover the pattern?
6. Load **Two Faults (L1 and R2)**. Observe the fault row and the period. What happens to the error?
7. Export the JSON configuration and open it in a text editor. What fields does it contain?

**Log table:**

| Experiment | Preset | Method | Seed | MSE | Match | Observation |
|---|---|---:|---:|---:|---:|---|
| 1 | Normal | — | 42 | ___ | ___ | ___ |
| 2 | Normal | GA | 42 | ___ | ___ | ___ |
| 3 | Normal | GD | 42 | ___ | ___ | ___ |
| 4 | Normal | GA | 7 | ___ | ___ | ___ |
| 5 | One fault | GA | 42 | ___ | ___ | ___ |
| 6 | Two faults | GA | 42 | ___ | ___ | ___ |

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Thinking MSE = 0 means a perfect robot | It is only the model; mechanics are missing. |
| Comparing runs with different seeds | To compare, use the same seed or report variability. |
| Changing T by hand and not re-simulating | Any weight change must re-trigger simulation. |
| Not saving the configuration | Export JSON and PNG; without a record there is no evidence. |
| Ignoring fault rows | The simulator excludes them from the error; if you include them, MSE changes meaning. |
| Confusing the simulator with the robot | The simulator verifies patterns; the robot verifies reality. |

## 8 · Self-Assessment

1. What three panels does the simulator have?
2. What does MSE mean and how does it relate to match?
3. What is the difference between GA and GD?
4. Why does the simulator not detect faults?
5. What should you export to document an experiment?
6. Why is the seed important?
7. What does the simulator not model?

**Answers.** 1) Equations/parameters/controls, editor/waves, optimization/matrix. 2) MSE is mean squared error; match is the percentage of matching cells. 3) GA explores a population; GD follows a local gradient. 4) Because there is no sensor or residual; the user marks the fault. 5) Configuration JSON and plot PNG, plus metrics. 6) It allows reproducing the result. 7) Mechanics, terrain, friction, backlash, and real servo saturation.

## 9 · Further Reading

- F109, `README.md`, `src/views/SimulatorView.html`, and `tests/`.
- F107, section 4.2.1, for the relationship between simulation and firmware.
- F108, section 4, for the original GA results.
