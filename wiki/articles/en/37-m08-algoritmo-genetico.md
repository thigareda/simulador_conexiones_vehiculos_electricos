# 37 · M08 · Genetic Algorithm: Searching Without Knowing

> **Didactic summary.** Optimize the 72 synaptic weights with a genetic algorithm and gradient descent, using a reproducible seed.


## 1 · Engineering Question

> If there is no formula to deduce which synapses produce a stable gait, how do you find one?

You **explore** the configuration space and select the ones that best meet the objective. That is the idea of a genetic algorithm: you do not compute the solution, you evolve it `[F107·s03]`.

## 2 · Why It Matters

- **Systems:** it is a search algorithm with population, evaluation, selection, crossover, and mutation; it can be implemented, measured, and reproduced with a seed.
- **Electromechanics:** it is a way to tune controller parameters when the model is nonlinear and there are competing objectives (balance, frequency, smoothness).
- **Both:** you will learn to distinguish "a solution" from "the best known solution" and appreciate the limits of optimization.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Explain why the search space is huge.
2. Identify chromosome, population, fitness, selection, crossover, and mutation.
3. Compute a 132-point fitness score using the thesis formula.
4. Explain why the GA gets stuck in local minima.
5. Compare the thesis GA with the current simulator's GA.
6. Interpret a convergence curve and an MSE error.

## 4 · Key Ideas

### 4.1 Why There Is No Formula

With 6 cells, 2 axons, and weights in `[−1, 1]` in steps of 0.2, there are millions of combinations. The network is nonlinear and the goal (keeping the robot from falling) cannot be written as an equation to solve in closed form `[F107·s02]`. The GA is a search strategy, not a proof of optimality `[F107·s03]`.

### 4.2 The Loop

![Genetic cycle](../site/media/wiki/hexapodo/ga_bucle.png)

1. **Population:** set of chromosomes; each chromosome is a matrix T.
2. **Evaluation:** each chromosome is simulated and its fitness is computed.
3. **Selection:** the best are chosen (tournament, elitism).
4. **Crossover:** two chromosomes are combined.
5. **Mutation:** some weights are altered.
6. **Next generation:** repeat.

Evaluation is the most expensive step: each chromosome requires simulating 6 neurons for 110 steps `[F107·s03]`.

### 4.3 The Thesis Fitness

| Component | Points |
|---|---:|
| The signal is a pattern (repeats) | 10 |
| Each output with adequate individual frequency | 12 (1 per `Yij`) |
| Each sample that maintains balance | 110 (1 per sample) |
| **Maximum** | **132** |

Pattern detection uses a finite automaton over a position string; balance is evaluated with the three-support rule; frequency is evaluated by counting zero-crossings `[F107·s03]`.

### 4.4 The Simulator's GA

The current simulator does not use the 132-point fitness. It uses a continuous cost `[F109·s01]`:

```text
cost = MSE(thresholded wave, target pattern) + 0.001·ΣT²
```

- **GA:** 160 individuals, 350 generations, 5 % elitism, tournament k = 3, arithmetic crossover with Gaussian noise, Gaussian mutation, seed 42.
- **GD:** 40 iterations, finite differences ε = 0.05, lr = 0.03.
- **Convergence (normal gait, seed 42):** 48.2 % → 4.1 % with GA; 36.4 % with GD.
- **One fault:** 63.6 % → 3.3 % with GA; 45.6 % with GD.
- **Two faults:** 35.7 % → 7.3 % with GA; 23.9 % with GD.

![Convergence and error by preset](../site/media/wiki/hexapodo/simulador_optimizacion.png)

### 4.5 Local Minima

The GA can stagnate in a mediocre solution. The thesis observed this and tried increasing mutation and crossover probabilities; as future work it proposed using 1 000 individuals in 4 communities `[F107·s03]`. In the simulator, a fixed seed allows comparing runs, but does not guarantee a run is the best possible. Good practice is to test multiple seeds and compare `[F109·s01]`.

### 4.6 Cost Is Not Everything

A pattern with good MSE can be:

- too fast (risk of mechanical damage);
- unsmooth (abrupt motion);
- sensitive to friction;
- invalid if legs overlap `[F107·s03]`.

Evaluation must include mechanical constraints that the simulator does not model. The thesis acknowledges that overlap was not considered in the GA `[F107·s03]`.

## 5 · Worked Example

**Situation.** A chromosome produces a repeating pattern, with 12 outputs at adequate frequency and 90 stable samples out of 110. What is its fitness?

**Calculation.** `10 + 12 + 90 = 112`. It is an acceptable pattern, but it loses 20 balance points out of the maximum. If the balance rule requires 110/110, that chromosome loses 20 out of 132.

**Question.** Which is worse: failing 20 balance samples or failing 2 frequency outputs? The answer depends on risk. The GA adds points, but the designer must decide whether a pattern with brief instability is acceptable. The thesis reports patterns with 112 and 106 points that briefly lose stability `[F107·s03] [F108·s04]`.

## 6 · Guided Practice

**Objective:** compare GA and GD, and test sensitivity to the seed.

1. Open the simulator and load **Normal Gait**.
2. Record initial error and match percentage.
3. Optimize with GA. Record generation, MSE, and match.
4. Reset the preset. Optimize with GD. Record iterations, MSE, and match.
5. Change the seed to 7 and repeat GA. Does the result improve or worsen?
6. Try **Two Faults**. Does the GA converge to a higher error? Does that make sense?
7. Write a conclusion: when would you use GA and when GD?

**Deliverable:** a comparison table with GA/GD for the three presets and two seeds.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Saying the GA finds "the" optimal solution | It finds a good solution; there is no guarantee of global optimality. |
| Evaluating only MSE | Balance, smoothness, speed, and mechanical damage must be considered. |
| Changing the seed and comparing without recording | To compare, keep the other parameters constant. |
| Ignoring local minima | Try restarts, higher diversity, or larger population. |
| Confusing fitness with error | In the thesis, more points is better; in the simulator, lower cost is better. |
| Forgetting mechanical constraints | A pattern with low MSE may be infeasible or dangerous. |

## 8 · Self-Assessment

1. Why can't the optimal T be computed directly?
2. What is a chromosome in this problem?
3. How is the thesis maximum fitness calculated?
4. Why does the GA get stuck in local minima?
5. What is the difference between the thesis fitness and the simulator cost?
6. Why is a low MSE not enough?
7. What is the advantage of fixing a seed?

**Answers.** 1) Because the network is nonlinear and the objective has no closed form; there are millions of combinations. 2) A 6 × 12 matrix T. 3) 10 (pattern) + 12 (frequency) + 110 (balance) = 132. 4) Because the population loses diversity and can get trapped in a good but non-global region. 5) The thesis sums points; the simulator minimizes a continuous cost. 6) Because balance, smoothness, speed, and mechanical constraints are missing. 7) It allows reproducing and comparing runs.

## 9 · Further Reading

- F107, section 3.3.
- F108, sections 3 and 4.
- F109, `src/services/geneticOptimizer.js` and `gradientOptimizer.js`.
- F116, section 3.2, for the state of the art in optimization and learning.
