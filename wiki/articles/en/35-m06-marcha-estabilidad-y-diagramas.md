# 35 · M06 · Gait, Stability, and Step Diagrams

> **Didactic summary.** Read gait diagrams, check balance, and distinguish a normal gait from one degraded by one or two faults.


## 1 · Engineering Question

> How do we know that a pattern of six rows and many columns actually makes the robot walk without tipping over?

Because the pattern meets three conditions: it repeats, it moves each leg in the right direction, and it keeps the center of mass inside the support `[F107·s02]`. The step diagram is how we see it; stability is how we verify it.

## 2 · Why It Matters

- **Systems:** you will see a 6 × N binary array and a simple automaton to detect periodicity, as well as an acceptance criterion that can be programmed.
- **Electromechanics:** you will see how leg geometry and the center of mass determine whether the robot stays upright; you will be able to compute moments and support.
- **Both:** you will learn to read a timing plot and draw engineering conclusions.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Interpret a step diagram with black = AIR and white = GROUND.
2. Define cycle, swing phase, and stance phase.
3. Explain the three-support rule and its relation to the center of mass.
4. Count the compatible single-leg and two-leg faults.
5. Explain what a degraded gait is and why it becomes slower.
6. Read the simulator pattern and check the balance condition in each column.

## 4 · Key Ideas

### 4.1 The Step Diagram

A step diagram has one row per leg and one column per time unit. Each cell indicates whether the leg is in the air or on the ground `[F107·s02]`. In this project:

- **black** = leg in the **air** (swing);
- **white** = leg on the **ground** (stance).

The convention can be inverted with a toggle in the simulator for convenience, but the default matches the original figure `[F109·s01]`.

![Original step diagram](../site/media/wiki/hexapodo/F01_fig07_diagrama_pasos.png)

*Original figure: F107·Fig. 7. Step diagram for the tripod gait.*

### 4.2 The Cycle of a Leg

A leg goes through four phases `[F107·s02]`:

1. **lift** (the leg leaves the ground);
2. **swing forward** (the foot projects ahead);
3. **lower** (the foot touches the ground);
4. **push** (the body moves forward).

In the robot, `y1` governs the proximal joint and `y2` the distal joint. The thesis reports that `y2` is phase-shifted by roughly 30° relative to `y1`; that phase shift allows the foot to lift before swinging forward `[F107·s02]`.

### 4.3 Frequency, Phase, and Overlap

If the six legs do not oscillate at a similar frequency, the robot turns, stops, or drags a leg `[F107·s03]`. The GA checks zero-crossings of each output to detect similar individual frequencies. If one leg oscillates much faster than the others, the pattern is not considered compatible `[F107·s03]`.

### 4.4 Stability

The thesis condition is: **at least three legs on the ground, with two on one sagittal plane and one on the other** `[F107·s02]`. That condition is checked in every column of the pattern. In practice:

- an alternating tripod (L1, R2, L3) keeps the center of mass inside the triangle;
- two legs on the same side do not;
- four supports are usually more stable, but consume more energy and may drag.

![Stability and support polygon](../site/media/wiki/hexapodo/estabilidad_tripode.png)

### 4.5 Degraded Gait

With one fault, the affected leg is immobilized and the others must compensate. With two faults on different planes, four useful legs remain. The pattern becomes slower or wider; some steps last longer `[F107·s02]`. That is expected: there are fewer legs to support and push.

![Three patterns: normal, one fault, and two faults](../site/media/wiki/hexapodo/diagramas_marcha.png)

### 4.6 How to Read It in the Simulator

The simulator displays 6 rows and 110 columns. For each column `t`, you can compute:

```python
def stable(ground):
    # ground: list of 6 booleans, True = ground
    left = sum(ground[:3])   # L1, L2, L3
    right = sum(ground[3:])  # R1, R2, R3
    return (left >= 2 and right >= 1) or (left >= 1 and right >= 2)
```

This function is a **counting-rule check**; full geometric verification requires the support polygon and the center-of-mass position `[F107·s03]` **(B)**.

## 5 · Worked Example

**Situation.** A pattern has, at column `t = 10`, legs on the ground: L1, L2, R1, and R3. Does it satisfy the rule?

**Solution.** Left: 2 legs (L1, L2). Right: 2 legs (R1, R3). "2 and at least 1" is satisfied, and there are four supports. The state is compatible with the GA rule. Next, we must verify that the center of mass falls inside the support polygon formed by L1, L2, R1, and R3; for the prototype's geometry, those four points form a quadrilateral enclosing the center `[F107·s03]` **(B)**.

**Counterexample.** If in another column only L2 and R2 are down, there are two supports on the midline; the center of mass may lie on the line connecting them, but any lateral disturbance pushes it outside. It is not stable.

## 6 · Guided Practice

**Objective:** measure and compare patterns.

1. Open the simulator and load **Normal Gait**.
2. Locate the period of one leg (distance between two step starts). Record it in time units.
3. Count how many legs are in the air at the worst instant. Is it at most one? Two?
4. Load **One Fault (R3)**. Measure the period of L2 and R1. Are they longer than in normal gait?
5. Load **Two Faults (L1 and R2)**. How many legs remain active? Does the period increase?
6. Export the PNG plot for each preset.
7. Fill in a table like this:

| Preset | Active legs | Approximate period | Minimum supports | Observation |
|---|---:|---:|---:|---|
| Normal | 6 | ___ | ___ | ___ |
| One fault (R3) | 5 | ___ | ___ | ___ |
| Two faults (L1, R2) | 4 | ___ | ___ | ___ |

**Closing question.** Why can't the two-fault pattern be identical to the normal one?

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Reading black as ground | Black = AIR, white = GROUND in the original convention. |
| Thinking two legs are enough | The rule requires at least three, with two on one plane and one on the other. |
| Confusing period with step width | Period is the distance between step starts; step width is how long air lasts. |
| Counting 16 faults | There are 15 probable faults and 16 templates. |
| Ignoring geometry | The counting rule is an approximation; the support polygon must be checked. |
| Assuming a faster pattern is better | Too fast a step can damage the leg or destabilize the robot; the thesis warns about this `[F107·s03]`. |

## 8 · Self-Assessment

1. What does black mean in the step diagram?
2. What are the four phases of a leg?
3. Why are at least three supports required?
4. How many two-leg faults are compatible and why?
5. What is a degraded gait?
6. Why is the two-fault pattern slower?
7. How would you check balance in each column of the pattern?

**Answers.** 1) Leg in the air (swing). 2) Lift, swing forward, lower, and push. 3) So that the center of mass stays inside the support polygon; the rule requires 2 legs on one plane and 1 on the other. 4) 9, because they are split one per sagittal plane. 5) It is the gait maintained with one or two legs out of service. 6) Because there are fewer legs to support and push; the step stretches. 7) Converting each column to grounded legs and applying the counting rule; for a full check, computing the support polygon.

## 9 · Further Reading

- F107, sections 2.4, 2.5, and 3.3.3.
- F108, sections 2.1–2.2.
- F109, `src/services/gaitPatterns.js`.
- F113 for the fault-tolerant gaits background.
