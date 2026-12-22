# K06 — Slider-crank acceleration

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K06. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.6, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K06 Slider-crank acceleration; family Kinematics (Chapter 2); station 2.6 of the Plant visit |
| Prerequisites | M04 and K02 (as in the starter; exact API edge: K02 velocities and the M04 pose) |
| Model-owner dependencies | Consumes K02 (velocity layer, itself over M04 `queryAt`, in-line case). Owns the slider-crank acceleration equations, exact and short formula. Consumed by K04 in tests only. Acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority N/R1 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections; authored subtopics K06-C1, K06-C2, ... for the Concepts blocks listed in 3.1; tasks K06-A001 to K06-A003; problems as named in 3.3; items K06-T1 to K06-T8; fixtures K06-F0 onward; station K06-S2.6 |

Plan note on identity: Prerequisites M04, K02. Owns slider-crank acceleration (KM1).

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | Find the piston's acceleration at a crank angle from the acceleration diagram and from the exact formula | K06-A002; Concepts C1, C2; Solve K06-W1, K06-W2, K06-W3 | K06-T1, K06-T2 | K06-F1 to K06-F3, K06-F5 to K06-F7, K06-F15 to K06-F17 |
| LO2 | Explain why the acceleration is greatest at the extended stop, r ω² (1 + r/l), and why it is smaller but not zero at the folded stop, r ω² (1 - r/l) | K06-A001, K06-A002; station 2.6 (K06-S2.6) | K06-T3, K06-T4 | K06-F1, K06-F7 to K06-F11 |
| LO3 | Relate zero acceleration to greatest speed | K06-A001; Concepts C4; station 2.6 | K06-T5, K06-T6 | K06-F4, K06-F19 |
| LO4 | State how far the short formula is from the exact one for a given rod-to-crank ratio | K06-A003; Concepts C5 (the short formula and its limit) | K06-T7, K06-T8 | K06-F12 to K06-F14 |

Excluded content, and why: Force, pressure, balancing and torque (D-family; master PV14, rule KS4). The crank speed varying beyond the single α input of problems K06-W3 and K06-P2. Offset slider-cranks. Jerk.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The piston of the Chapter 1 engine: where along the stroke its speed changes fastest, and how good a short formula is. |
| Driving question | "The piston stops at each end. Is that where nothing is happening?" |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | The acceleration diagram of a slider-crank and the check of an approximate formula against an exact one carry to every mechanism where a short formula is used (K07 and later chapters). |

Likely misconceptions (draft, `[Memory]`):

(a) Acceleration is greatest where speed is greatest. (b) The piston has no acceleration at a stop because it is at rest there. (c) The two ends of the stroke are alike. (d) The short formula is exact.

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K06 velocity/acceleration layer, version 0.1 draft; owner K06; exact (closed form). Dependencies: Consumes K02 (velocity layer, itself over M04 `queryAt`, in-line case). Owns the slider-crank acceleration equations, exact and short formula. Consumed by K04 in tests only. Acyclic (KM1). |
| Geometry | As K02 (frame KV6; extended stop 0°, folded stop 180°; negative acceleration is toward the crank shaft). Accelerations are along the stroke line for the piston. |
| Assumptions | As K02: rigid crank and rod, ideal pins, in-line, crank speed declared and steady unless K06-P2; force and mass omitted. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact; the short formula of K06 is labelled approximate everywhere. |
| Outputs | Piston acceleration a (m/s², exact, direction in words), the short-formula value (labelled approximate), rod angular acceleration α3 (rad/s²), the value at both stops, the position where a = 0, the largest error of the short formula over a turn as a percent of r ω², in standard gravity units where shown; status in {valid, singular, infeasible, invalid-input}. |
| Method | Closed form (KM2): the exact expression of 2.4 and the 2 x 2 loop solve agree to 7e-16 `[Derived]`; the short formula is computed separately and labelled approximate. The zero of the acceleration and the largest error of the short formula over a turn are found on a grid of 3600 positions then golden-section refinement (≤ 200 iterations), once per case, cached. |
| Boundary | As K02 for `singular` (l = r sin θ, not offered), `infeasible` and `invalid-input`. At the stops the exact acceleration is r ω² (1 + r/l) and r ω² (1 - r/l) in size, both exact. The acceleration passes through zero twice a turn (75.14° and 284.86° in the preset). The short formula is not defined as exact anywhere; where it is shown it carries the word "approximate". |
| Sampling | Query coordinate θ in [0, 2π], 0 and 2π included and identical; exact queries only; plot and table step 1°; export step 1°; zero search convergence grid 3600 against 36000. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| r | Crank radius | m (mm shown) | 0.02 to 0.12 inclusive (M04) `[Repo]` | 1 mm | 40 mm |
| l | Rod length | m (mm shown) | 0.04 to 0.30 inclusive (M04) `[Repo]`; K06 offers l > r | 1 mm | 140 mm (n = 3.5) |
| e | Guide offset | m | fixed at 0 | - | 0 |
| θ | Crank angle from the extended stop | rad (degrees shown) | 0 to 2π inclusive | 1° in the Experiment, 5° on keys | 0° at the station entry; 45° in K06-W1 |
| ω | Crank angular speed | rad/s (rev/min in More) | finite, non-zero, \|ω\| ≤ 1000 rad/s `[New]` | preset values only | +100 rad/s |
| α | Crank angular acceleration | rad/s² | finite, \|α\| ≤ 10⁵ rad/s² `[New]`; 0 except in K06-W3 (150 rad/s²) and K06-P2 (200 rad/s²) | preset values only | 0 |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

Differentiate the piston velocity of K02 once more, or the loop closure twice. From x = r cos θ + √(l² - r² sin² θ) with θ̇ = ω steady, the acceleration is ẍ = -r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / (n² - sin² θ)^(3/2)], n = l / r. At θ = 0 the bracket is 1 + (n² · 1) / n³ = 1 + 1/n and at θ = 180° it is -1 + 1/n, giving r ω² (1 + 1/n) toward the shaft and r ω² (1 - 1/n) away from it, which are the crank pin's r ω² plus or minus the rod's part toward A, ω3² l = r ω² / n (at the stops ω3 = ∓ω/n). Expanding for large n: ẍ ≈ -r ω² (cos θ + cos 2θ / n), the short formula, which is approximate. When the crank speeds up at α, the crank pin gains a part α r along its path and the same two equations are solved (problem K06-P2). `[Memory]` for the teaching order; the algebra and the stop values were checked by two methods.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** Signs as K02 (negative is toward the crank shaft).

- Exact: a = -r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / (n² - sin² θ)^(3/2)].
- Short `[Memory]`: a ≈ -r ω² (cos θ + cos 2θ / n).
- At the extended stop the size is r ω² (1 + 1/n), at the folded stop r ω² (1 - 1/n), both exact: the crank pin's r ω² plus or minus the rod's part toward A, ω3² l = r ω² / n.
- With the crank speeding up at α: a_A gains a part α r along its path and the same two equations are solved (problem K06-P2).

The exact form agrees with the loop solution to 7 x 10⁻¹⁶ `[Derived]`.

**Preset and reference numbers.** K02 preset, steady 100 rad/s; r ω² = 400 m/s².

| Crank angle | Piston acceleration, exact (m/s²) | Short formula (m/s²) | Direction |
|---|---|---|---|
| 0° (extended stop) | 514 | 514 | Toward the crank shaft |
| 30° | 406 | 404 | Toward the crank shaft |
| 60° | 143 | 143 | Toward the crank shaft |
| 75.14° (to two decimals; the zero is at 75.136°) | 0 | 3.33 | Exact value is zero here |
| 90° | 119 | 114 | Away from the crank shaft |
| 120° | 257 | 257 | Away from the crank shaft |
| 180° (folded stop) | 286 | 286 | Away from the crank shaft |

Zero at 75.14° and 284.86°, the positions of greatest piston speed. In units of standard gravity: 52.4 at the extended stop, 29.1 at the folded stop.

| Case | Extended stop (m/s²) | Folded stop (m/s²) |
|---|---|---|
| Crank 30 mm | 364 | 236 |
| Crank 40 mm | 514 | 286 |
| Crank 50 mm | 679 | 321 |
| Crank 40 mm at 200 rad/s | 2057 | 1143 |

| Rod (crank 40 mm) | n | Largest error of the short acceleration formula over a turn, as a share of r ω² |
|---|---|---|
| 100 mm | 2.5 | 3.64 % |
| 140 mm | 3.5 | 1.24 % |
| 200 mm | 5 | 0.41 % |

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the engine; "The piston stops at each end. Is that where nothing is happening?" Concepts: C1 the acceleration diagram of the slider-crank; C2 the formula; C3 the two stops and the rod's part toward the crank pin; C4 zero acceleration at greatest speed; C5 the short formula and its error; C6 a crank that is speeding up.

Each Concepts block carries its own subtopic ID (K06-C1, K06-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | The piston's acceleration through a turn | "Turn the crank and watch the piston's arrow." | Crank pin; Play | "The acceleration is greatest at the extended stop. At the folded stop it is smaller, but not zero. It is zero where the piston is fastest, at 75° and 285°." | Table; show the velocity arrow |
| 2 | The two parts at each stop | "Press Extended stop, then Folded stop, and collect the arrows at each." | Two position buttons (one action control, two states); action button Collect the arrows | "At both stops the crank pin's acceleration is 400 m/s² toward the crank shaft, and the rod adds a part of 114 m/s² along its own line, toward the crank pin. At the extended stop the two point the same way; at the folded stop they point opposite ways." | r ω² (1 + r/l) and r ω² (1 - r/l) with numbers. That the two stops differ, 514 against 286 m/s², is the finding of station 2.6 |
| 3 | Short formula against exact | "Choose a rod length and turn the crank." | Rod 100, 140 or 200 mm; two arrows, exact and short | "With the 140 mm rod the short formula is out by about 1.24 % of r ω² at most. With the 100 mm rod, about 3.64 %." | The exact and the short formula, each written out, with the value of each at the shown angle |

The acceleration diagram is built by the learner in Solved problems (KC1), not here, to keep three activities.

Stable IDs: row 1 is K06-A001, row 2 is K06-A002, row 3 is K06-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K06-A001 | LO2, LO3 | Crank at the extended stop (0°), paused, 100 rad/s badge | Done when Play has run once; no score (X7) | Observation row 1 with model values | Station 2.6 asks for the whole turn |
| K06-A002 | LO1, LO2 | Crank at 0°, paused; arrows a_A and the rod's part toward A shown | Done when "Show the parts" has been pressed once; no score | Observation row 2 with model values | The same parts at the folded stop show why the ends differ |
| K06-A003 | LO4 | Crank at 90°, paused, 140 mm rod chosen; the exact and the short-formula arrow of the piston, one below the other, to one scale for all three rods | Unmarked, no score and nothing to complete; the learner chooses a rod of 100, 140 or 200 mm and turns the crank; Reset this returns to the starting state | "With the {rod} mm rod the short formula is out by about {share} % of r ω² at most. The longer the rod, the smaller the difference." | Assessment items K06-T7 and K06-T8 |

### 3.3 Solve

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K06-W1 | worked, intermediate | replaced: new numbers, no source | Slider-crank rig at 45°, steady 100 rad/s | 285 m/s² toward the crank shaft (short formula 283); rod α3 1975 rad/s². Independent derivation: fixture K06-F15 | 2 percent (calculated), 5 percent (measured) |
| K06-W2 | worked, intermediate | replaced: new numbers, no source | K02-W2 engine and position, 300 rev/min | 22.2 m/s² toward the crank shaft (short formula 22.2); α3 215 rad/s². Independent derivation: fixture K06-F16 | 2 percent (calculated), 5 percent (measured) |
| K06-W3 | worked, intermediate | new numbers, no source (added 22 December 2026, draft) | Slider-crank 60, 210 mm, 50°, 30 rad/s, speeding up at 150 rad/s² | 40.5 m/s² toward the crank shaft; α3 +166 rad/s². Independent derivation: position formula and differences in time, in `tests/content.test.ts` | 2 percent (calculated), 5 percent (measured) |
| K06-P1 | practice, intermediate | replaced: new numbers, no source | K02-P1 engine and position, steady 40 rad/s | 50.0 m/s² away from the crank shaft (short formula 50.0); α3 349 rad/s². Independent derivation: fixture K06-F17 | 2 percent (calculated), 5 percent (measured) |
| K06-P2 | practice, intermediate | replaced: new numbers, no source | As P1, but the crank is also speeding up at 200 rad/s² | 42.4 m/s² away from the crank shaft; α3 375 rad/s². Independent derivation: fixture K06-F18 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: one diagram, one formula calculation. LO2: calculate the values at both stops for unseen r, l, N. LO3: choose where acceleration is zero on a speed sketch. LO4: decide from n whether the short formula is within a stated error.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K06-T1 | LO1 | Build and read | Slider-crank, crank 55 mm, rod 220 mm, crank at 40°, steady 480 rev/min. Build the acceleration diagram and read the piston's acceleration and its direction. | 113 m/s² toward the crank shaft | Geometry marked, read values within 5 percent (KC4) | Known parts first: the crank pin's part toward the shaft, the rod's part toward the crank pin; then the lines along and across. |
| K06-T2 | LO1 | Calculate by formula | Slider-crank, crank 70 mm, rod 245 mm, crank at 130°, steady 20 rad/s. Find the piston's acceleration with the exact formula. | 19.3 m/s² away from the crank shaft (short formula 19.4 m/s², labelled approximate) | Within 2 percent | Check the sign of cos θ and of cos 2θ at 130°. |
| K06-T3 | LO2 | Calculate | Crank 35 mm, rod 140 mm, 600 rev/min, steady. Find the piston's acceleration at the extended stop and at the folded stop. Say which end is larger. | extended stop 173 m/s² (17.6 g); folded stop 104 m/s²; the extended stop is larger: r ω² (1 + r/l) against r ω² (1 - r/l) | Within 2 percent | If the two are equal: the rod's part toward the crank pin adds at one end and subtracts at the other. |
| K06-T4 | LO2 | Calculate | Crank 90 mm, rod 270 mm, 150 rev/min, steady. Find the piston's acceleration at both stops. | extended stop 29.6 m/s²; folded stop 14.8 m/s² | Within 2 percent | Change rev/min to rad/s before squaring. |
| K06-T5 | LO3 | Mark on a crank circle | Crank 40 mm, rod 100 mm. Mark the crank angle where the piston's acceleration is zero. | 70.7° from the extended stop (also 289.3°); accepted within 2°: the acceleration is zero where the speed is greatest | Direction within 2° (KC4) | If 90°: the acceleration is zero at the greatest speed, which is before the quarter turn. |
| K06-T6 | LO3 | Choose the true statement | The crank turns at steady nonzero speed. On the signed piston velocity graph against crank angle, where is acceleration zero? (a) At crank angles of 90° and 270°. (b) At the horizontal tangents. (c) At zero speed. | (b) | One choice | (a): the slanting rod makes the piston fastest before the first quarter turn is complete. (c): the piston is reversing there. With θ in radians, acceleration is ω times dv/dθ. Both interior extrema have horizontal tangents. At either stop the velocity crosses zero and acceleration is nonzero. |
| K06-T7 | LO4 | Decide | Crank 50 mm, rod 225 mm (n = 4.5). Is the short formula within 1 percent of r ω² at every crank angle? Give the largest difference. | Yes: the largest difference is 0.57 percent of r ω², at 90° and 270° | One choice, with the value | The error falls as n grows: about 3.6 percent at n = 2.5, 1.2 percent at 3.5, 0.4 percent at 5. |
| K06-T8 | LO4 | Decide | Crank 60 mm, rod 165 mm (n = 2.75). Is the short formula within 2 percent of r ω² at every crank angle? Give the largest difference. | No: the largest difference is 2.67 percent of r ω², at 90° and 270° | One choice, with the value | Use the exact formula when the rod is short. |

### 3.5 Summary

Take-away (draft): "The piston's acceleration is greatest at the extended stop and zero where the piston is fastest. At the folded stop it is smaller, but not zero." Read-the-arrows item: four acceleration arrows at the extended stop, one correct in direction and relative size.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment: one stage, the declared-speed badge (KV5), one instruction sentence, the task's one action, More (X1, KF12, KD-13). Desktop: stage left, instruction and observation right. Mobile: stage first, then instruction, observation, More. Primary task: the activity's action. Essential controls: Play, Reset this, the action, More, Next; advanced: everything in More. |
| Parameter schema | No numeric input on entry. The learner changes only the crank (or arm) angle by drag, keys (5° steps) or Play. What-if values are fixed cards (declared multiples). Tables and the symbolic relation are in More. Hidden effective values (lengths, declared speed, assembly) remain visible in More and in the export. |
| Diagram | Arrow kinds, colours, line patterns, heads and letters per KV1; fixed scale per KV2 (printed bar with its value); arrows start at their point and move with it (KV3); zero vectors are a ring with "0" (KV3); Collect the arrows is a pure translation of 600 ms (KV4); sign convention KV6; rounding KV7; singular positions KV9. The diagram draws only what the owner model returns for the shown angle (no second solver). |
| Visualization policy (U7) | Experiment: `2d-only`, because every objective is a vector or a number that a flat diagram shows fully. Plant visit: `3d-primary` with the Poster rung (KS5), because the bench is a physical rig and the strobe dots are read on it; 2D rung built first (KD-9, decided 18 December 2026). No second solver; the 3D rig reads the same model query. Fallback, budget and context-loss tests follow PV and Q rules. |
| Plot and table | More table: the quantities of 2.4 against the crank angle, 1° step, with the cursor tied to the stage angle; invalid angles are gaps with the status sentence; accessible numeric alternative = the same table as text. Series and units as in the preset tables. |
| Playback | Physical time versus display time as KV5 (two named modes: "Stopped view at a steady speed" while dragging or stepping; slow-motion factor while Run plays). Initial pose: the activity's starting state (3.2). Feasible interval: the owner model's. Pause on a key moment (KF4). Reset returns to the starting state. |
| Construction | Applies to the activity marked "construct" in 3.2: tools of KC2, one step at a time (KC3), keyboard path (KC2), hint ladder (KF13), unmarked in the Experiment and marked on geometry in the Assessment (KC4). |
| Compare, feedback, saved observation, export | Compare shows the learner's value and the model's value side by side (V-rules). Saved observation and export follow X-rules and the chapter export rule; exports reparse and carry the preset, the declared speed and the assembly. |

**Exact text of special scientific states** (draft `[New]`):

| State | Learner sentence |
|---|---|
| Piston at the extended stop | "The slider is still for this instant, and its acceleration is at its greatest here." |
| Piston at the folded stop (preset rod) | "The slider is still for this instant, but its acceleration is not zero. It is a little greater just before and just after this stop." |
| Acceleration zero | "The slider is not changing speed at this instant. It is at its greatest speed." |
| Infeasible angle | "The crank cannot turn to this angle with these links." |
| Short formula | "This is an approximation. The exact value is {exact}." |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.6, Strobe bench, slider acceleration.** Base: first review. From the second review: the flag left in 2.2 is still on the rail; velocity and acceleration are on two separate bars, never two unlabelled arrows on one point; the short formula stays in the Experiment.

| Element | Content |
|---|---|
| Rig | The slider-crank rail of 2.2, same dimensions, speed and slow-motion badge. The two ends of the stroke are labelled Extended stop (0°) and Folded stop (180°) (KV6, FK-7). The red and white flag of 2.2 is still on the rail at the fastest point (KS9) |
| On entry | The rig at rest at the extended stop, crank pin highlighted, the badge "Crank: 100 rad/s, steady". On the slider block, a twin indicator: a velocity bar above and an acceleration bar below |
| Question | "Where along the stroke is the slider's acceleration greatest: at the fastest point, or at the stops?" |
| Guess | At the fastest point / At both stops, equally / At the extended stop |
| The one action | Press Run one full turn, or drag the crank pin from 0° to 180° |
| What appears, in order | 1. At the extended stop: velocity 0.00 m/s; the acceleration bar is at its longest, 514 m/s², toward the crank. 2. At the fastest point (75°): velocity at its longest, 4.16 m/s; the acceleration bar shrinks to 0 and changes direction, exactly at the flag. 3. At the folded stop: velocity 0.00 m/s; acceleration 286 m/s², visibly less than at the extended stop. 4. Left on the rail: a flag at each stop with its value, and a zero ring at the fastest point |
| Outcome line | "The slider's acceleration is greatest at the extended stop, 514 m/s². At the folded stop it is 286 m/s², and it is zero where the speed is greatest." |
| Why? (on tap) | "At the fastest point, with the crank at 75°, the speed is 4.16 m/s and the acceleration is zero: the speed is neither rising nor falling there. The two stops differ because the rod's slant adds to the crank pin's 400 m/s² at one stop and takes from it at the other." |
| What-if cards | Snap to the fastest point: "4.16 m/s on the upper bar, 0 m/s² on the lower." Longer rod, 280 mm: "457 and 343 m/s²: with a longer rod the two stops become more alike." Double the crank speed: "2057 m/s² at the extended stop: four times." |
| Connect | Continue to Experiment: the acceleration diagram o', a', b', and the short formula compared with the exact value |
| What did you learn (draft) | "The slider's acceleration is greatest at the extended stop. At the folded stop it is smaller, but not zero. Where the speed is greatest the acceleration is zero." |
| Different from the Experiment | The bench sets velocity and acceleration side by side on one stroke. The diagram and the short formula are the Experiment's (activity 3 already compares the formula; the review's "overlay short formula" card is not repeated here) |
| Cut first if it must be simpler | The longer-rod card |
| Kept out of the sentence | The comparison with free fall (52 times) is in More only (KS4). "Zero acceleration at top speed" is said for this straight-line motion only; on a curved path a point at top speed still has the part toward the centre (second review) |
| Numbers `[Derived]` | 514.29 m/s² (r ω² (1 + 1/n)) and 285.71 m/s² (r ω² (1 - 1/n)); zero at 75.14° and 284.86°. Rod 280 mm: 457.14 and 342.86 m/s². At 200 rad/s: 2057.1 m/s². Short formula at 90°: 114.29 against the exact 119.26 m/s², a difference of 4.97 m/s², 1.243 percent of r ω² |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K06-F0 | Starter hand-check: r = 0.05, l = 0.15 m, θ = 0, ω = 10 rad/s, α = 0 | a = -6.6666667 m/s² (toward the crank shaft: r ω² (1 + 1/n) with n = 3) | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, geometry independent of the preset |
| K06-F1 | Preset r 40, l 140 mm, in line, crank 0°, steady 100 rad/s | a 514 m/s² toward the crank shaft; α3 0 rad/s²; short formula (approximate) 514 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6 |
| K06-F2 | Preset r 40, l 140 mm, in line, crank 30°, steady 100 rad/s | a 406 m/s² toward the crank shaft; α3 +1353 rad/s²; short formula (approximate) 404 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6 |
| K06-F3 | Preset r 40, l 140 mm, in line, crank 60°, steady 100 rad/s | a 143 m/s² toward the crank shaft; α3 +2498 rad/s²; short formula (approximate) 143 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6 |
| K06-F4 | Preset r 40, l 140 mm, in line, crank 75.1356° (zero of the acceleration), steady 100 rad/s | a 0 m/s² (zero); α3 +2857 rad/s²; short formula (approximate) 3.37 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6; event |
| K06-F5 | Preset r 40, l 140 mm, in line, crank 90°, steady 100 rad/s | a 119 m/s² away from the crank shaft; α3 +2981 rad/s²; short formula (approximate) 114 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6 |
| K06-F6 | Preset r 40, l 140 mm, in line, crank 120°, steady 100 rad/s | a 257 m/s² away from the crank shaft; α3 +2498 rad/s²; short formula (approximate) 257 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6 |
| K06-F7 | Preset r 40, l 140 mm, in line, crank 180°, steady 100 rad/s | a 286 m/s² away from the crank shaft; α3 0 rad/s²; short formula (approximate) 286 m/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.6 |
| K06-F8 | Stop values, r 30, l 140 mm, 100 rad/s (crank 30) | extended stop 364.3 m/s² (37.1 g), folded stop 235.7 m/s² (24 g) | Closed form r ω² (1 ± r/l), `ch02_reference.py` | Plan table 6.6 |
| K06-F9 | Stop values, r 40, l 140 mm, 100 rad/s (crank 40) | extended stop 514.3 m/s² (52.4 g), folded stop 285.7 m/s² (29.1 g) | Closed form r ω² (1 ± r/l), `ch02_reference.py` | Plan table 6.6 |
| K06-F10 | Stop values, r 50, l 140 mm, 100 rad/s (crank 50) | extended stop 678.6 m/s² (69.2 g), folded stop 321.4 m/s² (32.8 g) | Closed form r ω² (1 ± r/l), `ch02_reference.py` | Plan table 6.6 |
| K06-F11 | Stop values, r 40, l 140 mm, 200 rad/s (crank 40 at 200 rad/s) | extended stop 2057 m/s² (210 g), folded stop 1143 m/s² (117 g) | Closed form r ω² (1 ± r/l), `ch02_reference.py` | Plan table 6.6 |
| K06-F12 | Largest error of the short formula over a turn, r 40, l 100 mm (n = 2.5) | 3.64 percent of r ω² | Grid of 7200 positions, `ch02_reference.py` | Exact and approximate agreement; declared range |
| K06-F13 | Largest error of the short formula over a turn, r 40, l 140 mm (n = 3.5) | 1.24 percent of r ω² | Grid of 7200 positions, `ch02_reference.py` | Exact and approximate agreement; declared range |
| K06-F14 | Largest error of the short formula over a turn, r 40, l 200 mm (n = 5.0) | 0.41 percent of r ω² | Grid of 7200 positions, `ch02_reference.py` | Exact and approximate agreement; declared range |
| K06-F15 | K06-W1: preset, 45°, steady 100 rad/s | a 285 m/s² toward the crank shaft; α3 +1975 rad/s²; short formula (approximate) 283 m/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K06-F16 | K06-W2: 60/240 mm, 60°, 300 rev/min | a 22.2 m/s² toward the crank shaft; α3 +215 rad/s²; short formula (approximate) 22.2 m/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K06-F17 | K06-P1: 50/200 mm, 120°, 40 rad/s | a 50 m/s² away from the crank shaft; α3 +349 rad/s²; short formula (approximate) 50 m/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K06-F18 | K06-P2: as P1 with α = 200 rad/s² | a 42.4 m/s² away from the crank shaft; α3 +375 rad/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K06-F19 | Preset: the zero of the acceleration against the peak of K02's speed | zero at 75.1356°; speed peak at 75.1356° (difference 1.2e-08 rad) | `ch02_reference.py` | Property (plan: coincide to 1e-6 rad) |
| K06-F20 | r 60, l 50 mm, crank 90° | status `infeasible` | l < r sin θ, `ch02_reference.py`; M04 `[Repo]` | Boundary (outside l > r) |
| K06-F21 | r 10 mm | status `invalid-input` (range 20 to 120 mm) | M04 `validateInput` `[Repo]` | Invalid input and recovery |

Coverage: ordinary K06-F1 to K06-F3, K06-F5, K06-F6 and K06-F15 to K06-F18; nominal K06-F0; limit and zero: the stops K06-F1, K06-F7 and K06-F8 to K06-F11, the zero K06-F4; invalid and boundary: K06-F20, K06-F21; singular: not offered (l > r); symmetry or property: K06-F19 (zero acceleration at the speed peak); grid convergence: K06-F4, K06-F12 to K06-F14; exact and approximate agreement within a declared range: K06-F12 to K06-F14.

### 5.2 Properties, browser scenarios, open items of the plan

Fixtures as tabled. Properties: the values at the two stops equal r ω² (1 ± r/l); the zero of acceleration coincides with the peak of K02's speed to 10⁻⁶ rad. Open: FK-1, FK-4, FK-7 (the names "extended stop" and "folded stop" against the notes' terms for the dead centres).

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the two stops and the zero crossing). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K06-A002; Concepts C1, C2; Solve K06-W1, K06-W2, K06-W3 | K06-T1, K06-T2 | K06-F1 to K06-F3, K06-F5 to K06-F7, K06-F15 to K06-F17 |
| LO2 | K06-A001, K06-A002; station 2.6 (K06-S2.6) | K06-T3, K06-T4 | K06-F1, K06-F7 to K06-F11 |
| LO3 | K06-A001; Concepts C4; station 2.6 | K06-T5, K06-T6 | K06-F4, K06-F19 |
| LO4 | K06-A003; Concepts C5 (the short formula and its limit) | K06-T7, K06-T8 | K06-F12 to K06-F14 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. LO4 had no Experiment task when this was written; since the build it is K06-A003 (3.2).
2. The plan (6.6 table) says "the zero is at 75.139°". The root is 75.1356° by bisection of the exact formula and by the speed peak of K02 (K06-F4, K06-F19); both round to 75.14° and the short formula there is 3.33 m/s² as the table says. The plan's "75.139°" is a slip and is corrected in plan draft 1.7.
3. Item K06-T7 and K06-T8 state a percentage that the model computes on a grid; the tests must use the same grid as K06-F12 to K06-F14. *(22 December 2026: the tests also use the closed form 1/√(n² - 1) - 1/n, the difference at 90° and 270°.)*

## 6. Implementation and readiness

### Current preview candidate · 20 December 2026

K06-W2 uses the same engine, position and 300 rev/min as K02-W2. T5 accepts either zero on the crank circle. T6 uses signed axial velocity. At steady nonzero crank speed, a = ω dv/dθ with θ in radians. KM2 uses the analytic stationary angle from K02 for the zero and a separate bounded grid and golden-section estimate for the largest short-formula error.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T1, T2. For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; the outputs equal a direct model call bit for bit. `sliderCrankAccelerationRun` (model `slider-crank-acceleration`) takes the crank, the rod, the signed crank speed and the crank's angular acceleration in SI units. The crank angle is the query coordinate. A rod no longer than the crank gives an `event-limited` run with K02's reachable angles; its queries answer `infeasible` or `singular` (K06-F20). The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (K02 and M04), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The slider's velocity is K02's number, the declared owner of the velocities, not an output of this run. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Status words · 22 December 2026 (draft)

Working decision of the coordinating agent under the owner's standing delegation of 22 December 2026, **provisional until ratified**. It approves no gate, release or specification.

K06 takes its statuses from K02 0.2.0, so K06-F20 is `infeasible` as tabled. The search for the largest error of the short formula refuses l ≤ r, because no full turn exists. No value changed for l > r. The K06 version stays 0.1.0, because the working decision names only K02, K03, K04 and K07 for a new version; the run record names K02 0.2.0.

### Lesson correction, preview candidate · 22 December 2026

Draft, provisional until ratified. Nothing here approves a gate, a release or this specification. An independent review of the lesson was made on 22 December 2026 and its findings were checked again before use.

- **A false statement corrected.** Earlier text said the acceleration is greatest where the piston stops. That is true at the extended stop only. The folded stop is the greatest outward value only when the rod is at least about 3.79 cranks long (the root of n³ - 4n² + 3 = 0). With the 40 mm crank at 100 rad/s:

| Rod (mm) | Folded stop, 180° (m/s²) | Greatest outward value (m/s²) | At crank angle |
|---|---|---|---|
| 100 | 240.0 | 280.7 | 124.4° and 235.6° |
| 140 | 285.7 | 287.1 | 154.8° and 205.2° |
| 200 | 320.0 | 320.0 | 180° |

  `tests/view.test.ts` finds these from a closed form that does not use the model. The guess and the question of station 2.6 are unaffected.
- **Second zero.** The acceleration is zero at 75.1° and at 284.9°; both are now stated.
- **Problems.** Every problem states the angle reference and the sense of turning. The equation method writes the equations across and along the stroke line with their numbers. K06-W3 (a crank that speeds up) is new and stands opposite K06-P2. T6 has one replaced option. T7 and T8 have new rod ratios, which the Experiment does not show, so their answers changed.
- **Concept numbers.** LO3 is taught in C4 and LO4 in C5; 1.2, 5.4 and finding 1 now say so.
- **Still open for the owner.** K06-F20 (status of a rod shorter than the crank) and K06-A003 (this file asks for a construction, the preview compares the exact and the short formula).

**Proposed scope addition, draft, 22 December 2026, awaiting faculty; not built.** Klein's construction for the piston's acceleration with a steady crank.

### Words, activity 3 and the Concepts picture · 22 December 2026 (draft)

Working decision of the coordinating agent under the owner's standing delegation of 22 December 2026, **provisional until ratified**. It approves no gate, release or specification.

**Sentence limit.** No learner sentence of the lesson, the problems, the items or the station is longer than 25 words; one test holds this limit (`tests/content.test.ts`).

**Activity 3.** The task contract of K06-A003 in 3.2 now describes what is built: the learner compares the exact and the short formula. The diagram is drawn in the problems, where it is marked.

**Concepts picture.** The arrow scale lay on the name "Crank". The picture now leaves the scale out, and a sentence under it gives the size of the arrow.

**Stopped, not applied: the names of the two dead centres.** The working decision asks for "top dead centre" (extended stop) and "bottom dead centre" (folded stop), once in Concepts and once in the glossary. The chapter SSOT section 3 (the slider-crank convention, and KF11) says that no textbook name is printed until faculty confirm it (FK-7, FK-15). The chapter SSOT governs, so the names are not in the learner text. Proposed change to Concepts C3, once allowed: "At the extended stop (top dead centre) ..." and "At the folded stop (bottom dead centre) ...".

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files, when the owner approves a build** (none exists; nothing is created now): `topic.ts`, `lesson.ts`, `model.ts` (closed-form acceleration layer over the K02 import), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json`, `tests/model.test.ts`. Model dependencies and public API: Consumes K02 (velocity layer, itself over M04 `queryAt`, in-line case). Owns the slider-crank acceleration equations, exact and short formula. Consumed by K04 in tests only. Acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | BLOCKED | Not executed. The fixtures of 5.1 are the contract for `tests/reference.json` |
| Integrated browser/UX/accessibility | BLOCKED | Not executed; nothing built |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no build go-ahead exists for Chapter 2 (chapter SSOT section 10) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K06-F0, the sole topic SSOT status and the sign convention. New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 8 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Build change (19 December 2026, Experiment activities 1 to 3, tasks K06-A001 to K06-A003).** Departures and findings: (1) The SSOT table 2.4 gives the short formula as 3.33 at 75.14 degrees; the exact zero of the piston's acceleration is 75.1356 degrees and the reference gives 3.37 there (3.33 is the value at the rounded angle). The build uses the exact angle. (2) Section 3.2 (table row 3: short formula against exact) and the task contract K06-A003 (build at 45 degrees) disagree; the Experiment follows the table version (rod 100, 140, 200 mm; exact arrow against faded short-formula arrow). The acceleration-diagram build is left for the Solve and Assessment sections. (3) Activity 2 sentences were split to at most 20 words (KF3) and a per-stop sentence added. (4) `formatAccel` (3 significant figures below 1000, whole numbers from 1000; 999.5 and above rounds to a whole number) is in `src/shared/kinematics/arrows.ts`. Checks: unit tests (model 29, view 12), e2e 8, axe by hand. Not built: Concepts, Solve, Assessment, Summary.

**Written sections change (19 December 2026, Solve and Assessment, tasks K06-W1 to K06-T8).** Built on `src/shared/learning` (marking in `grade.ts`, pages in `Learning.tsx`) with this topic's `content.ts`. Every answer the learner is marked against is computed from this topic's model, and `tests/content.test.ts` compares each one with the value printed in 3.3 and 3.4 (all matched on the first run). Departures and decisions: (1) Marking follows KC4: a calculated answer within 2 percent, a drawn or read answer within 5 percent, an angle on a circle within 2 degrees; the printed digit is always accepted. (2) Worked examples show two methods (construction, equations) one step at a time, and the answers on request; practice problems and items give a hint on request and the common slip of the SSOT after a wrong answer. (3) Items that ask the learner to build or mark a drawing (K06-T1, K06-T5) are answered here by entering the numbers read from a drawing made on paper or worked out, because the construction tool is bound to the Experiment's own rigs; the page says so. (4) Nothing is saved: a reload starts again, and the count of right answers is for the visit only. (5) Item wording and the multiple-choice options are draft [New] and have had no faculty review; where the SSOT gave an item a free-form answer (for example K04-T4, which centres are found by inspection), it is asked as choices. (6) Concepts, Introduction and Summary are still not written.
