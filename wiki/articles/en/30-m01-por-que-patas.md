# 30 · M01 · Why Legs: Bioinspired Locomotion and Hexapods

> **Didactic summary.** Compare wheels, tracks, and legs; identify the six legs, the 12 servos, and the support base required for a stable gait.


## 1 · Engineering Question

> Why build a robot with six legs when a wheel seems simpler, faster, and cheaper?

The answer lies in the terrain, redundancy, and stability. A legged robot can place footholds where a wheel has no traction, lift a leg to step over an obstacle, and remain standing even if one limb fails. That freedom comes at a cost: six legs, twelve joints, and coordination that cannot be improvised `[F107·s01]`.

## 2 · Why It Matters

- **Systems:** understand a distributed system of six agents that must coordinate events over time; states, messages, cycles, and faults will appear.
- **Electromechanics:** understand the relationship between geometry, center of mass, supports, servomotors, current, and stability.
- **Any engineering discipline:** learn to justify a design decision with a physical *benchmark*, not intuition.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Explain three advantages and two disadvantages of legged locomotion compared to wheels.
2. Identify the six legs, their numbering, and the concept of **sagittal plane**.
3. Describe why a hexapod needs at least **three supports** not to tip over.
4. Read a 6-row by time gait diagram.
5. Calculate how many single-leg and two-leg faults are compatible with walking.
6. Recognize that fault tolerance is not just mechanical redundancy: it is also control reconfiguration.

## 4 · Key Ideas

### 4.1 Wheels, Tracks, and Legs

Wheels and tracks are efficient on even terrain. Legs are slower and more complex, but they can:

- **choose discrete footholds**;
- **lift** the body to clear obstacles;
- **reorganize** the gait if a limb fails;
- **maintain** a support base even when the terrain changes `[F107·s01]`.

Biology solved this problem before engineering did: insects coordinate six legs with three degrees of freedom per limb and keep walking after losing one `[F107·s01]`. The robot in this research does not copy every neuron of an insect; it copies the **principle**: a rhythm generator, inter-leg coordination, and pattern adaptation when a fault occurs.

### 4.2 Hexapod Anatomy

![Hexapod anatomy](../site/media/wiki/hexapodo/hexapodo_anatomia.png)

The thesis prototype has `[F107·s02]`:

- **6 legs**, numbered **L1, L2, L3** (left) and **R1, R2, R3** (right);
- **2 degrees of freedom per leg**: proximal (up/down) and distal (forward/backward);
- **12 servomotors** in total;
- two **sagittal planes** (left and right): at most one tolerated fault per side;
- **3 kg** of mass and a structure that, in the thesis, was tested with 6, 5, and 4 legs `[F107·s05]`.

Each leg is a two-link mechanism. The proximal servo moves the leg in the vertical plane; the distal servo projects it forward or backward. Combining both produces the **swing**: a motion that resembles paddling a canoe `[F107·s02]`.

![Sequence of leg motion](../site/media/wiki/hexapodo/F01_fig04_pata_swing.png)

*Original figure: F107·Fig. 4. The leg goes through four phases; the foot lifts, swings forward, lowers, and pushes.*

### 4.3 Stability: Center of Mass and Support Polygon

A robot is statically stable if the vertical projection of its center of mass falls inside the **support polygon** formed by the legs touching the ground. If the center of mass falls outside, the robot tips over, even if all joints work perfectly `[F107·s03]`.

Practical rule in this project: **at least three legs on the ground, with two on one sagittal plane and one on the other** `[F107·s02]`. That is the rule the genetic algorithm used to score the balance of each pattern.

![Stability rule](../site/media/wiki/hexapodo/estabilidad_tripode.png)

### 4.4 Why the Hexapod Is Interesting for Fault Tolerance

A hexapod has redundancy: if one leg fails, five remain; if two fail on different planes, four remain. The challenge is not only for the remaining legs to push, but for the **support pattern** to change so that the center of mass stays inside the new polygon `[F107·s01]`. The thesis shows that a "degraded" pattern can keep walking with one or two faults, though it becomes slower and wider `[F107·s02]`.

![Hexapod prototype](../site/media/wiki/hexapodo/F01_fig44_robot_prototipo.png)

*Thesis prototype with 12 servos and control electronics. Source: F107·Fig. 44.*

### 4.5 The Arithmetic of Faults

- **Single-leg** faults: 6 (L1, L2, L3, R1, R2, R3).
- **Two-leg** faults: out of the 15 possible pairs, only **9** place one fault per sagittal plane and allow walking.
- Total probable faults: **6 + 9 = 15**.
- Templates: **15 degraded + 1 normal = 16** `[F107·s02] [F107·s03]`.

If this arithmetic is not clear, students will confuse "15 faults" with "16 templates" and carry the error into the control modules.

## 5 · Worked Example

**Situation.** The robot is on a flat surface. At instant `t`, L1, R2, and L3 touch the ground; L2, R1, and R3 are in the air. Is this a stable state?

**Solution.** There are three supports: two on the left plane (L1 and L3) and one on the right plane (R2). The rule "at least one leg on one plane and two on the other" is satisfied. The L1–R2–L3 triangle encloses the projection of the prototype's center of mass, so the state is **compatible** `[F107·s03]`. The GA's counting rule is an approximation; full geometric verification requires constructing the support polygon **(B)**.

**Counterexample.** If only L1 and L2 touch the ground (two legs on the same side), the support polygon is a line on the left; the body's center of mass falls outside. The state is **unstable**, even if both legs have working servos and power.

## 6 · Guided Practice

**Objective:** identify legs, phases, and supports in the simulator.

1. Open the CNN simulator in the Mobile Robotics area.
2. Load the **Normal Gait** preset.
3. Locate the six rows: L1, L2, L3, R1, R2, R3.
4. Observe the grid: which color represents AIR? Which color represents GROUND?
5. Pick three instants on the time axis and count how many legs are on the ground at each one.
6. Verify that at every instant there are at least three supports and that the two-plane rule holds.
7. Load **One Fault (R3)**. Which row becomes a solid bar? How does the step width of L2 and R1 change?
8. Load **Two Faults (L1 and R2)**. How many useful legs remain? What happens to the pattern period?

**Deliverable:** a three-row table (instant, legs on ground, rule satisfied?) and a five-line conclusion.

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Thinking black = ground | In this project **black = AIR** (swing) and white = GROUND (stance) `[F107·s02]`. |
| Saying the robot has 6 servos | There are **12**: two per leg. |
| Thinking fault tolerance is just having spare legs | Tolerance requires **detecting, isolating, and reconfiguring** the pattern `[F107·s02]`. |
| Confusing "fault" with "template" | 15 probable faults; 16 templates (15 + normal). |
| Assuming a hexapod is always stable | Stability depends on **support** and the center of mass at every instant. |

## 8 · Self-Assessment

1. How many degrees of freedom does each leg have, and how many servos are there in total?
2. What do L3 and R1 mean?
3. Why does the robot need at least three legs on the ground?
4. How many single-leg and two-leg faults are compatible with walking?
5. How many templates are there in total and why?
6. What does a black rectangle represent in the gait diagram?
7. Explain in your own words why mechanical redundancy is not enough to tolerate faults.

**Answers.** 1) Two degrees of freedom per leg; 12 servos. 2) L3 is left leg 3; R1 is right leg 1. 3) So that the projection of the center of mass falls inside the support polygon; the thesis rule requires 2 legs on one plane and 1 on the other. 4) 6 single-leg and 9 two-leg faults on different planes. 5) 16 = 1 normal gait + 15 degraded. 6) Leg in the air (swing). 7) Because the robot must change the support pattern and timing; if it only has "spare" legs without reconfiguring, the center of mass may fall outside.

## 9 · Further Reading

- F107, sections 1, 2.4, 2.6, and 5.1.
- F113 (Yang and Kim, 1998) for fault-tolerant gaits.
- F116, section 3, for the state of the art in legged locomotion.
