# 41 · M12 · Capstone Project: Walk, Detect, and Reconfigure

> **Didactic summary.** Integrate model, detection, and reconfiguration into a final project with reproducible evidence and declared limits.


## 1 · Engineering Question

> Can your team demonstrate, with reproducible evidence, that a gait remains valid after a fault and that reconfiguration can be explained?

The project integrates everything: model, simulation, genetic algorithm, electronics, power, and communication. Not only the result is graded; the **process** and **evidence** are graded too.

## 2 · Why It Matters

- **Systems:** you will practice software design, testing, data analysis, and documentation.
- **Electromechanics:** you will practice power budgeting, measurement, sensors, PWM, and safety.
- **Both:** you will practice teamwork, technical communication, and ethics of evidence.

## 3 · Learning Objectives

By the end of this module you will be able to:

1. Formulate a design problem with verifiable criteria.
2. Choose a fault scenario and justify its relevance.
3. Generate and analyze evidence with the simulator.
4. Document decisions, limits, and risks.
5. Present a technical result in five minutes.

## 4 · Scenarios

Choose one; the team must declare scope and limits.

| Scenario | Challenge | Minimum deliverable |
|---|---|---|
| A · New one-fault gait | Find T for L2 (or the leg you assign) | T, patterns, MSE, stability analysis |
| B · Two faults | Find T for L1 and R2 | T, pattern, comparison with current preset |
| C · Experimental detector | Design a jam detector with current sensor and Arduino/PIC | Diagram, threshold, tests, limits |
| D · Simulator extension | Add CSV metrics export or a new preset | Code, tests, documentation |
| E · GA vs GD analysis | Compare robustness across 5 seeds | Table, plots, conclusion |

## 5 · Project Deliverables

1. **Problem sheet:** scenario, assumptions, success criteria, risks.
2. **Model:** equations or system model, variables, and parameters.
3. **Evidence:** final T, patterns (PNG), convergence curves, metrics (MSE, match), tests.
4. **Analysis:** why it works, where it fails, what is not modeled.
5. **Demo:** 5 minutes with the simulator or prototype.
6. **Reflection:** one page on what you learned, what you would change, and what you could not verify.
7. **Appendices:** JSON, code, photos, or measurements.

## 6 · Guided Practice: Work Path

| Session | Activity | Deliverable |
|---|---|---|
| 1 | Define scenario and criteria | Problem sheet |
| 2 | Model and simulate | Equations and first run |
| 3 | Optimize and compare | T, MSE, curves |
| 4 | Analyze stability and limits | Table and first conclusion |
| 5 | Present | Demo and report |

## 7 · Common Mistakes

| Mistake | Correction |
|---|---|
| Choosing too broad a scenario | Scope it: one or two faults, one metric, one prototype. |
| Presenting simulation as physical proof | Declare what was simulated and what was measured. |
| Not saving seed or files | Export JSON, PNG, and simulator version. |
| Hiding what did not work | Honesty is part of the evaluation. |
| Measuring servos without supervision | Secure the robot and use the proper regulator. |
| Doing the project without dividing roles | Assign Systems and Electromechanics from session 1. |

## 8 · Self-Assessment

1. What is your scenario and what is the success criterion?
2. What evidence proves the gait is stable?
3. What evidence proves reconfiguration works?
4. What could you not test?
5. What would you do differently with more time?
6. Which part of the project is Systems and which is Electromechanics?

**Answers.** These are open-ended team answers. They must be backed by files, metrics, figures, and an honest reflection. If something was not tested, declare it as a limit or pending work.

## 9 · Dual Engineering Track

### Systems Track

- Implement or extend the simulator; add tests; document.
- Analyze data (seeds, convergence, robustness).
- Design the agents' state machine.
- Ensure reproducibility: seeds, versions, configuration files.

### Electromechanics Track

- Compute the power budget and regulator.
- Measure a servo's PWM or a leg's current (with supervision).
- Verify rotation direction, end-stops, and torque.
- Check power/control separation and LiPo safety.

**Both tracks integrate in the report.** The team must include at least one piece of evidence from each track.

## 10 · Rubric (100 points)

| Criterion | 0–5 | 6–13 | 14–20 / 25 | Weight |
|---|---|---|---|---:|
| Problem and criteria | Vague | Clear, no metrics | Clear, measurable, with limits | 20 |
| Model and solution | Copy | Correct, no analysis | Correct and justified | 25 |
| Evidence and experiment | No data | Partial data | Reproducible and compared data | 20 |
| Demo | Does not work | Works with help | Works and is explained | 15 |
| Communication | Confusing | Acceptable | Clear and precise | 10 |
| Reflection and ethics | Superficial | Acknowledges limits | Acknowledges limits and proposes improvements | 10 |

**Golden rule:** a claim without evidence does not count. If the team could not implement something, declare it; that honesty is also evaluated.

## 11 · Safety

- Do not power servos without the proper regulator.
- Do not short-circuit the LiPo battery; do not charge it unattended.
- Secure the robot during motion tests.
- Separate the power stage from the logic stage.
- If measuring current, use a suitable load and sensor.

## 12 · Connection to the Frontier

The project connects to the current line of **CPG + learning + fault tolerance**: CPG-RL, FT-CPG, gaits with locked joints, and post-damage adaptation `[F116·s03]`. You do not need to implement all those techniques; the value lies in understanding the problem and measuring rigorously.

![Learning path map](../site/media/wiki/hexapodo/mapa_curricular.png)

## 13 · Further Reading

- [F107·s05] IGA V6, chapter 5.
- [F116·s03] State of the art, sections 3–5.
- [F109·s01] CNN Simulator.
- [F113·s01] Yang and Kim, and [F115·s01] Isermann, for tolerance and diagnosis frameworks.
