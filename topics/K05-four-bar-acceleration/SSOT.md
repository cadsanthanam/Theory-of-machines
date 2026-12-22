# K05 — Four-bar acceleration

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K05. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.5, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K05 Four-bar acceleration; family Kinematics (Chapter 2); station 2.5 of the Plant visit |
| Prerequisites | M03 and K01 (as in the starter, which listed M03 and K01 through the four-bar velocity results; exact API edge: K01 velocities, and M03 `queryAt` with `branch: 1` through K01) |
| Model-owner dependencies | Consumes K01 (velocities ω3, ω4 and the pose, itself from M03 `queryAt`). Owns the four-bar acceleration equations. Consumed by K07 for the method and, in tests only, by K04. Acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority N/R1 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections; authored subtopics K05-C1, K05-C2, ... for the Concepts blocks listed in 3.1; tasks K05-A001 to K05-A003; problems as named in 3.3; items K05-T1 to K05-T8; fixtures K05-F0 onward; station K05-S2.5 |

Plan note on identity: Prerequisites M03, K01. Owns four-bar acceleration (KM1).

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | State the two parts of the acceleration of a point on a turning link: toward the pivot, ω² r, and along the path, α r | K05-A001, K05-A002; Concepts C2, C3 | K05-T1, K05-T2 | K05-F0, K05-F1 to K05-F7 |
| LO2 | Show with a case that a point can have no speed and still accelerate, and can have steady speed and still accelerate | K05-A001, K05-A002; station 2.5 (K05-S2.5) | K05-T3, K05-T4 | K05-F2, K05-F6 |
| LO3 | Build the acceleration diagram of a four-bar: draw the known parts (a_A and the two parts toward a pivot, from the velocity results), then the two lines whose crossing fixes B; read α3 and α4 | K05-A003; Concepts C5, C6; Solve K05-W1, K05-W2, K05-W3, K05-P1, K05-P2 | K05-T5, K05-T6 | K05-F11 to K05-F14 |
| LO4 | Explain that at a steady input speed every acceleration grows with the square of that speed | K05-A001 ("Twice the speed"); Concepts C7 | K05-T7, K05-T8 | K05-F8, K05-F10 |

Excluded content, and why: Force and torque (master PV14, rule KS4: "what made it come back" is answered with the acceleration diagram, not with a force). Slider-crank and slotted-lever accelerations (K06, K07). Jerk. Non-steady crank speed beyond the single α2 input of problems K05-W3 and K05-P1.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The rocker end of the Chapter 1 beam engine: it stops and comes back. What changes its motion? |
| Driving question | "Its speed is zero for a moment. Is its acceleration zero too?" (the rocker end at a stop) |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | The two-part split of acceleration (toward the pivot, along the path) and the diagram built in the same order as the velocity triangle carry to K06 (piston) and K07 (the sliding block). |

Likely misconceptions (draft, `[Memory]`):

(a) Steady speed means no acceleration. (b) No speed means no acceleration. (c) Acceleration points along the velocity. (d) The part toward the pivot exists only when the link is speeding up.

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K05 velocity/acceleration layer, version 0.1 draft; owner K05; exact (closed form). Dependencies: Consumes K01 (velocities ω3, ω4 and the pose, itself from M03 `queryAt`). Owns the four-bar acceleration equations. Consumed by K07 for the method and, in tests only, by K04. Acyclic (KM1). |
| Geometry | As K01 (frame KV6, open assembly, O2 at the origin, O4 at (g, 0)). Accelerations are vectors in the same frame; "toward the pivot" and "along the path" are the components of a point on the rocker or the crank, "toward A" and "across the coupler" those of B relative to A. |
| Assumptions | As K01; crank speed declared and steady unless the activity says α2 is not zero; ideal rigid links; no force or mass. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact. |
| Outputs | a_A (m/s²), a_B and its two parts (toward the pivot ω4² c, along the path α4 c), the two relative parts at B about A (toward A, across the coupler), α3 and α4 (rad/s², three significant figures), status in {valid, singular, infeasible, invalid-input}. Rounding KV7: accelerations to three significant figures below 1000. |
| Method | Closed form (KM2): the velocity solve of K01, then one further 2 x 2 solve for α3 and α4 with the same determinant. No numerical differentiation or stepping in the application. Peaks over a turn as K01 (grid 3600, golden-section, ≤ 200 iterations). |
| Boundary | `singular` exactly where K01 is singular (same determinant, KV9): arrows of the affected links hidden, one sentence. `infeasible` and `invalid-input` as K01. At the two stops (48.19° and 240.00° in the preset) the part toward the pivot is exactly zero and the part along the path is not. Zero speed gives zero accelerations. No discontinuity in the preset. |
| Sampling | Query coordinate θ2 in [0, 2π], 0 and 2π included and identical; every value an exact closed-form query; plot and table step 1°; export step 1°; peak convergence grid 3600 against 36000. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| a, b, c, g | Crank, coupler, rocker, frame lengths | m (mm shown) | whole mm, 10 to 300 inclusive (M03 `validateInput`) `[Repo]` | 1 mm | 30, 60, 70, 80 mm |
| θ2 | Crank angle from the frame line, anticlockwise | rad (degrees shown) | 0 to 2π inclusive | 1° in the Experiment, 5° on keys | 90° (station entry) |
| ω2 | Crank angular speed | rad/s (rev/min in More) | finite, \|ω2\| ≤ 1000 rad/s `[New]`; learners meet 10, 20 and 8 rad/s and a reversed -10 | preset values only | +10 rad/s |
| α2 | Crank angular acceleration | rad/s² | finite, \|α2\| ≤ 10⁵ rad/s² `[New]` (test bound); 0 in every activity; 20 rad/s² in K05-W3 and K05-P1 only | preset values only | 0 |
| branch | Assembly (KV6) | - | +1 open or -1; presets use +1 | two values | +1 |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

Differentiate the velocity relations of K01 in time with the link lengths fixed. For a point on a link turning at ω with angular acceleration α, v = ω k x r gives a = α k x r - ω² r: a part α r along the path (at right angles to the radius) and a part ω² r toward the pivot. The crank pin A: a_A = α2 k x r_A - ω2² r_A, size ω2² a for steady speed, toward O2. Relative to A, the coupler point B has a_BA = α3 k x r_BA - ω3² r_BA: a part toward A of size ω3² |AB| and a part across the coupler of size α3 |AB|. B is also on the rocker: a_B = α4 k x r_BO4 - ω4² r_BO4. Equating a_B = a_A + a_BA gives α3 (k x r_BA) - α4 (k x r_BO4) = ω3² r_BA - ω4² r_BO4 - a_A, a 2 x 2 system with the same matrix as K01 (same determinant). Each term is proportional to a square of an angular speed or to an angular acceleration: with α2 = 0 and the crank speed multiplied by m, all velocities scale by m and all accelerations by m², and the triangles keep their shape. `[Memory]` for the teaching order; the algebra was checked by two methods.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** With ω3, ω4 from K01:

- a_A = α2 k x r_AO2 - ω2² r_AO2.
- a_A + α3 k x r_BA - ω3² r_BA = α4 k x r_BO4 - ω4² r_BO4: two equations, unknowns α3, α4.
- Parts at B: toward the pivot ω4² c; along the path α4 c.
- Same determinant as K01, so the same `singular` status.

**Preset and reference numbers.** K01 preset; crank at a steady 10 rad/s (α2 = 0). a_A = 3.00 m/s² toward the crank shaft throughout.

| Crank angle | a_B (m/s²) | Toward the pivot | Along the path | Relative part toward A | Relative part across the coupler | α3 (rad/s²) | α4 (rad/s²) |
|---|---|---|---|---|---|---|---|
| 0° | 2.87 | 2.52 | 1.37 | 2.16 | 3.72 | -62.1 | +19.6 |
| 48.19° (rocker end stopped, extended) | 5.28 | 0.000 | 5.28 | 1.50 | 2.77 | +46.1 | +75.5 |
| 60° | 4.21 | 0.137 | 4.21 | 0.998 | 2.57 | +42.8 | +60.2 |
| 90° (start) | 2.05 | 0.910 | 1.83 | 0.282 | 1.86 | +31.0 | +26.2 |
| 180° | 2.04 | 0.521 | 1.98 | 0.446 | 2.10 | +35.0 | -28.2 |
| 240° (rocker end stopped, folded) | 1.52 | 0.000 | 1.52 | 1.50 | 0.217 | +3.61 | -21.7 |
| 300° | 2.50 | 0.482 | 2.45 | 0.488 | 3.15 | -52.5 | -35.1 |

At 20 rad/s and 90°: a_B = 8.18 m/s², exactly four times 2.05. At 20 rad/s the two stopped-end values are 21.1 and 6.06 m/s². The two stopped-end values differ by a factor of 3.49. Regenerated in draft 1.5 in the open assembly `[Derived]`.

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the four-bar rig again; "Its speed is zero for a moment. Is its acceleration zero too?" Concepts: C1 acceleration is change of velocity, and velocity has direction; C2 a steady circle: toward the centre, ω² r; C3 speeding up along the path: α r; C4 both at once; C5 the acceleration diagram, built in the same order as the velocity triangle; C6 reading α3 and α4; C7 the square law.

Each Concepts block carries its own subtopic ID (K05-C1, K05-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | A steady crank still accelerates | "Turn the crank. Then press Twice the speed." | Crank pin (crank and pin only on the stage); action button Twice the speed | "The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s². At twice the speed it is four times as large: 12.0 m/s²." | ω² r; show the velocity arrow |
| 2 | Two parts at the rocker end | "Turn the crank and watch the two parts at B." | Crank pin; action button Show the sum | "Where the rocker end stops, the part toward the pivot vanishes. The part along the path does not: 5.28 m/s² at one end of the swing and 1.52 m/s² at the other." | Table of heading 5 |
| 3 | Build the acceleration diagram | "Draw the three known parts, then the two lines that fix B." | Construction tools; Compare | "Your diagram gives a_B = {measured} m/s². The model gives {exact} m/s²." | Steps as text; α3, α4 |

Stable IDs: row 1 is K05-A001, row 2 is K05-A002, row 3 is K05-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K05-A001 | LO1, LO2, LO4 | Crank and pin only on the stage; crank at 90°, paused, 10 rad/s badge | Done when "Twice the speed" has been pressed once; no score (X7) | Observation row 1 with model values (3.00 and 12.0 m/s²) | The same split is applied to the rocker end in A002 |
| K05-A002 | LO1, LO2 | Rocker end B shown at the crank angle where it is stopped (48°), paused | Done when "Show the sum" has been pressed once; no score | Observation row 2 with model values | K06 shows the same two parts for a piston |
| K05-A003 | LO3 | Crank at 90°; the construction kit shows the pole and a_A (KC3) | Unmarked; Compare shows the learner's a_B and the model's; free retry; hint ladder (KF13) | "Your diagram gives a_B = {measured} m/s². The model gives {exact} m/s²." | Assessment items K05-T5, K05-T6 |

### 3.3 Solve

Each K05 problem except K05-W3 has the numbers of a K01 problem. The learner sees every given restated: the crank angle is anticlockwise from the frame line, the sense of turning is stated, and "open assembly" is explained as the rocker end B above the frame line. No problem refers to another by its ID. Each practice stands opposite the worked example of its kind: K05-W2 and K05-P2 steady, K05-W3 and K05-P1 speeding up, then K05-W1 at the rocker stop.

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K05-W1 | worked, intermediate | replaced: new numbers, no source | Four-bar rig at the folded stop, 240°, steady 10 rad/s | a_A 3.00; a_B 1.52 m/s², all of it along the path; α3 +3.61, α4 -21.7 rad/s². Independent derivation: fixture K05-F11 | 2 percent (calculated), 5 percent (measured) |
| K05-W2 | worked, intermediate | replaced: new numbers, no source | K01-W2 linkage and position, steady 8 rad/s | a_A 3.20; a_B 4.51 m/s² (toward pivot 0.0963, along path 4.50); α3 +20.9, α4 +45.0 rad/s². Independent derivation: fixture K05-F12 | 2 percent (calculated), 5 percent (measured) |
| K05-W3 | worked, intermediate | new numbers, no source (added 22 December 2026, draft) | Four-bar 45, 130, 100, 140 mm, open, 75°, 6 rad/s, speeding up at 20 rad/s² | a_A 1.85; a_B 1.82 m/s² (toward pivot 0.473, along path 1.76); α3 +6.00, α4 +17.6 rad/s². Independent derivation: circle intersection and differences in time, in `tests/content.test.ts` | 2 percent (calculated), 5 percent (measured) |
| K05-P1 | practice, intermediate | replaced: new numbers, no source | As W2, but the crank is also speeding up at 20 rad/s² | a_A 3.35; a_B 4.75 m/s²; α3 +13.6, α4 +47.5 rad/s². Independent derivation: fixture K05-F13 | 2 percent (calculated), 5 percent (measured) |
| K05-P2 | practice, intermediate | replaced: new numbers, no source | K01-P1 linkage and position, steady 12 rad/s | a_A 5.76; a_B 4.29 m/s² (toward pivot 1.75, along path 3.91); α3 +35.2, α4 +48.9 rad/s². Independent derivation: fixture K05-F14 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: draw both parts at a point given ω and α. LO2: choose the true statement for a described instant. LO3: complete a part-built diagram. LO4: predict after a speed change.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K05-T1 | LO1 | Calculate the two parts | A crank 45 mm long turns at 12 rad/s and is speeding up at 30 rad/s². Give the part of the pin's acceleration toward the pivot and the part along its path, and the size of the whole. | toward the pivot ω² r = 6.48 m/s²; along the path α r = 1.35 m/s²; whole 6.62 m/s² | Within 2 percent | If only one part is given: both exist when the crank is both turning and speeding up. |
| K05-T2 | LO1 | Draw the two parts | A point on a link 120 mm from its pivot: ω = 5 rad/s, α = -8 rad/s² (slowing down). Draw the two parts at a position of your choice. Give their sizes. | toward the pivot 3 m/s²; along the path 0.96 m/s², opposite to the way the point is moving | Directions within 2°; sizes within 2 percent | If the along-path part points forward: the link is slowing, so it points against the motion. |
| K05-T3 | LO2 | Choose the true statement | A crank turns steadily and drives a rocker. At one end of its swing the rocker end is stopped for an instant. Is the acceleration of the rocker end zero at that instant? (a) Yes, it is not moving. (b) No: it has a part along its path and none toward the pivot. (c) No: it has a part toward the pivot only. | (b) in the preset 5.28 and 1.52 m/s² at the two ends, all along the path | One choice | (a): speed zero is not acceleration zero, because the point is about to turn back. (c): that part is ω² × length, and the rocker's ω is zero here. |
| K05-T4 | LO2 | Choose the true statement | The crank pin turns at a steady 10 rad/s on a 30 mm crank. Is its acceleration zero? (a) Yes, the speed is steady. (b) No: it is 3.00 m/s² toward the pivot. (c) No: it is 0.30 m/s² along its path. | (b) | One choice | (a): steady speed is not steady velocity, because the direction keeps changing. (c): 0.30 is ω r, the speed of the pin in m/s. |
| K05-T5 | LO3 | Build and read | Four-bar 35, 90, 75, 100 mm in the open assembly, crank at 60° anticlockwise from the frame line, turning anticlockwise at a steady 10 rad/s. Build the acceleration diagram and read a_B, its part toward the rocker pivot, α3 and α4. | a_B 3.72 m/s² (toward the pivot 0.519, along the path 3.69); α3 32.7 rad/s², anticlockwise; α4 49.1 rad/s², anticlockwise | Directions within 2°, lengths within 3 percent of the largest vector; read values within 5 percent (KC4) | Draw the known parts first: a_A, the two parts toward the pivots. Then the two lines across. |
| K05-T6 | LO3 | Build and read | Four-bar 45, 110, 85, 120 mm in the open assembly, crank at 200° anticlockwise from the frame line, turning anticlockwise at a steady 6 rad/s. Build the acceleration diagram and read a_B, its part toward the rocker pivot, α3 and α4. | a_B 1.14 m/s² (toward the pivot 0.0603, along the path 1.14); α3 7.11 rad/s², anticlockwise; α4 13.4 rad/s², clockwise | As K05-T5 | Hint ladder (KF6): what is the direction of the part toward O4 at B? of the part across the rocker? |
| K05-T7 | LO4 | Predict | At a steady 10 rad/s a four-bar gives a_B = 2.05 m/s² at crank 90°. At a steady 15 rad/s what is a_B at the same angle? | 4.6 m/s² (2.05 × 2.25, and 2.25 = 1.5²) | Within 2 percent | Velocities scale with the speed; accelerations with its square. |
| K05-T8 | LO4 | Choose the true statement | The crank speed is tripled and kept steady. Which is true? (a) Every acceleration, and α3 and α4, becomes 9 times as large. (b) Every acceleration becomes 3 times as large. (c) Only a_A changes. | (a) | One choice | Each term of the acceleration equations holds a speed squared. |

### 3.5 Summary

Take-away (draft): "Acceleration has a part toward the pivot, set by the speed, and a part along the path, set by how the speed is changing." Read-the-arrows item: four n and t pairs at a stopped rocker end, one correct.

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
| Rocker end at a stop | "The rocker end is still for this instant, and it is still accelerating: it is about to turn back." |
| Part toward the pivot is zero | "There is no part toward the pivot, because the point is not moving." |
| Singular (KV9) | "The coupler and the rocker lie in one line here, so their accelerations cannot be found." |
| Infeasible angle | "The crank cannot turn to this angle with these links." |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.5, Strobe bench, four-bar turnaround.** Base: first review. From the second review: the change of velocity is shown before the acceleration arrow; the crank pin card.

| Element | Content |
|---|---|
| Rig | The four-bar rig of 2.1, same dimensions and speed |
| On entry | The crank at 38°, just before the extended stop, with a stop mark on the crank circle at 48°, the badge "Crank: 10 rad/s, steady", and the acceleration scale printed on the bedplate: 10 mm = 1.0 m/s², separate from the velocity scale. No acceleration arrow yet |
| Question | "The rocker end stops completely at the end of its swing. Is its acceleration zero there?" |
| Guess | Yes, zero / Small, less than the crank pin's / Large, more than the crank pin's |
| The one action | Press Step across the stop, or drag the crank pin from 38° to 58° |
| What appears, in order | 1. The strobe dots on the rocker's arc close up to one point and set off back the other way; the velocity arrow on B shrinks to 0.00 m/s and turns round. 2. The velocity 5° before the stop and the velocity 5° after it are brought to one start point; the arrow from the first head to the second is the change of velocity. 3. At the stop, with the speed at 0, the acceleration arrow appears on B: double-headed, at right angles to the rocker, pointing back along the arc, 5.28 m/s². A small mark on pin A shows its 3.00 m/s² for comparison. 4. On request, Why it is not zero: along the straight line of crank and coupler, the crank pin's 3.00 m/s² and the coupler's 1.50 m/s² point the same way and add up |
| Outcome line | "At the stop the rocker end has no speed, yet it accelerates: 5.28 m/s², more than the pin's 3.00 m/s²." |
| Why? (on tap) | "The speed is zero but the velocity is turning round, and a velocity that is changing is an acceleration. Step 4 shows how the crank pin's 3.00 m/s² and the coupler's 1.50 m/s² add up along the line of crank and coupler." |
| What-if cards | The other stop, 240°: "Speed 0 again. Acceleration 1.52 m/s²: not zero, but smaller, because here the two parts along the line point opposite ways." Double the crank speed: "5.28 becomes 21.1 m/s²: four times, not twice." The crank pin: "Pin A never changes speed, 0.30 m/s, yet it has 3.00 m/s² toward the crank pivot: its velocity keeps turning." |
| Connect | Continue to Experiment: a position in mid-swing, where the rocker end has a part toward its pivot as well, and the diagram is built from the pole o' |
| What did you learn (draft) | "No speed does not mean no acceleration, and steady speed does not mean no acceleration. Acceleration is how fast the velocity is changing, in size or in direction." |
| Different from the Experiment | The bench starts at a stop, where the rocker end has a single part, so one arrow sits on B. The Experiment takes a general position with all its parts |
| Cut first if it must be simpler | The crank pin card. Never the dots closing up and the single arrow at the stop |
| Numbers `[Derived]` | Extended stop 48.19°: 0.0479 m/s at 43.19°, 0.0442 m/s at 53.19°, change 0.0921 m/s in 0.01745 s, quotient 5.275 ("about 5.3"), model 5.2827 m/s². Along the line 3.00 + 1.50 = 4.50; a_B = 4.50 / 0.8518 = 5.283 (sin of the angle between coupler and rocker, 8√5 / 21). Folded stop 240.00°: 0.0134 and 0.0131 m/s, change 0.0265 m/s, quotient 1.518, model 1.5155 m/s²; 3.00 - 1.50 = 1.50, divided by 0.9897. At 20 rad/s: 21.13 and 6.06 m/s². The part toward the rocker pivot is zero at both stops because the rocker is not turning |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K05-F0 | Starter hand-check: single link r = (0.1, 0) m, ω = 4 rad/s, α = 3 rad/s² | a = (-1.6, 0.3) m/s² | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, independent of the preset |
| K05-F1 | Preset 30/60/70/80 mm, open, crank 0°, 10 rad/s, α2 = 0 | a_A 3; a_B 2.87 (toward pivot 2.52, along path 1.37); relative toward A 2.16, across coupler 3.72 m/s²; α3 -62.1, α4 +19.6 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5 |
| K05-F2 | Preset 30/60/70/80 mm, open, crank 48.1897° (extended stop), 10 rad/s, α2 = 0 | a_A 3; a_B 5.28 (toward pivot 0, along path 5.28); relative toward A 1.5, across coupler 2.77 m/s²; α3 +46.1, α4 +75.5 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5; event |
| K05-F3 | Preset 30/60/70/80 mm, open, crank 60°, 10 rad/s, α2 = 0 | a_A 3; a_B 4.21 (toward pivot 0.137, along path 4.21); relative toward A 0.998, across coupler 2.57 m/s²; α3 +42.8, α4 +60.2 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5 |
| K05-F4 | Preset 30/60/70/80 mm, open, crank 90°, 10 rad/s, α2 = 0 | a_A 3; a_B 2.05 (toward pivot 0.91, along path 1.83); relative toward A 0.282, across coupler 1.86 m/s²; α3 +31, α4 +26.2 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5 |
| K05-F5 | Preset 30/60/70/80 mm, open, crank 180°, 10 rad/s, α2 = 0 | a_A 3; a_B 2.04 (toward pivot 0.521, along path 1.98); relative toward A 0.446, across coupler 2.1 m/s²; α3 +35, α4 -28.2 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5 |
| K05-F6 | Preset 30/60/70/80 mm, open, crank 240° (folded stop), 10 rad/s, α2 = 0 | a_A 3; a_B 1.52 (toward pivot 0, along path 1.52); relative toward A 1.5, across coupler 0.217 m/s²; α3 +3.61, α4 -21.7 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5; event |
| K05-F7 | Preset 30/60/70/80 mm, open, crank 300°, 10 rad/s, α2 = 0 | a_A 3; a_B 2.5 (toward pivot 0.482, along path 2.45); relative toward A 0.488, across coupler 3.15 m/s²; α3 -52.5, α4 -35.1 rad/s² | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.5 |
| K05-F8 | Preset, crank 90°, 20 rad/s (double) | a_A 12; a_B 8.18 (toward pivot 3.64, along path 7.33); relative toward A 1.13, across coupler 7.44 m/s²; α3 +124, α4 +105 rad/s² | `ch02_reference.py` | Property: every acceleration x 4 |
| K05-F9 | Preset, crank 90°, -10 rad/s (reversed) | a_A 3; a_B 2.05 (toward pivot 0.91, along path 1.83); relative toward A 0.282, across coupler 1.86 m/s²; α3 +31, α4 +26.2 rad/s² | `ch02_reference.py` | Property: accelerations unchanged by reversing the crank |
| K05-F10 | Preset, crank 240° and 48.19° at 20 rad/s: the two stopped-end values | a_B 6.06 and 21.1 m/s²; ratio 3.49 | `ch02_reference.py` | Plan: 6.06 and 21.1 m/s², factor 3.49 |
| K05-F11 | K05-W1: preset, folded stop 240°, 10 rad/s, open | a_A 3; a_B 1.52 (toward pivot 0, along path 1.52); relative toward A 1.5, across coupler 0.217 m/s²; α3 +3.61, α4 -21.7 rad/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K05-F12 | K05-W2: 50/120/100/150 mm, 45°, 8 rad/s, open | a_A 3.2; a_B 4.51 (toward pivot 0.0963, along path 4.5); relative toward A 1.02, across coupler 2.5 m/s²; α3 +20.9, α4 +45 rad/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K05-F13 | K05-P1: as W2 with α2 = 20 rad/s², open | a_A 3.35; a_B 4.75 (toward pivot 0.0963, along path 4.75); relative toward A 1.02, across coupler 1.63 m/s²; α3 +13.6, α4 +47.5 rad/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K05-F14 | K05-P2: 40/110/80/120 mm, 70°, 12 rad/s, open | a_A 5.76; a_B 4.29 (toward pivot 1.75, along path 3.91); relative toward A 0.371, across coupler 3.87 m/s²; α3 +35.2, α4 +48.9 rad/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K05-F15 | Four-bar 40/30/50/60 mm, open, crank arccos(-1/4) = 104.4775° (taken exactly, not rounded; coupler and rocker in one line) | status `singular`; same determinant as K01-F18 | Determinant zero, `ch02_reference.py` | Singular |
| K05-F16 | Four-bar 50/40/30/100 mm, crank 90° | status `infeasible` | No assembly, `ch02_reference.py`; M03 `[Repo]` | Boundary |
| K05-F17 | Lengths 8, 60, 70, 80 mm | status `invalid-input` (M03 message) | M03 `validateInput` `[Repo]` | Invalid input and recovery |

Coverage: ordinary K05-F1, K05-F3 to K05-F6 and K05-F11 to K05-F14 (new numbers); nominal K05-F0; limit and zero: the stops K05-F2 and K05-F6 (zero part toward the pivot); invalid and boundary: K05-F16, K05-F17; singular: K05-F15; symmetry or property: K05-F8 (square law), K05-F9 (reversal); non-zero α2: K05-F13; grid convergence: peak search as K01-F10; exact and approximate agreement: not applicable.

### 5.2 Properties, browser scenarios, open items of the plan

Fixtures as tabled. Properties: at the two stop angles the part toward the pivot is zero; doubling ω2 multiplies every acceleration by four. Open: FK-1, FK-4.

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the two stops). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K05-A001, K05-A002; Concepts C2, C3 | K05-T1, K05-T2 | K05-F0, K05-F1 to K05-F7 |
| LO2 | K05-A001, K05-A002; station 2.5 (K05-S2.5) | K05-T3, K05-T4 | K05-F2, K05-F6 |
| LO3 | K05-A003; Concepts C5, C6; Solve K05-W1, K05-W2, K05-W3, K05-P1, K05-P2 | K05-T5, K05-T6 | K05-F11 to K05-F14 |
| LO4 | K05-A001 ("Twice the speed"); Concepts C7 | K05-T7, K05-T8 | K05-F8, K05-F10 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. "What made it come back?" can invite an answer in terms of force, which rule KS4 forbids. The answer the lesson gives is the acceleration diagram (the part along the path). Slice c should consider the wording "What turned it round?" (not a force word); the plan's sentence is kept here as the plan wrote it.
2. LO4 shares K05-A001 with LO1 and LO2 (a single action, "Twice the speed", shows both the 3.00 and the 12.0 m/s²); that is within the X1 count and is kept.
3. The acceleration diagram uses the velocity results of K01 as inputs; K05-A003 should not ask the learner to rebuild the velocity triangle (the plan says the known parts are given). Slice c to confirm.

## 6. Implementation and readiness

### Current preview candidate · 20 December 2026

The velocity scale applies to both velocity and change of velocity, including the inset. The double-speed entry case determines its maximum. The plate distinguishes the current reading from the saved reversal and shows a labelled value below eight rendered pixels.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T5, T6. For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; `model.ts` is unchanged and the outputs equal a direct model call bit for bit. `fourBarAccelerationRun` (model `four-bar-acceleration`) takes the four lengths, the signed crank speed and the crank's angular acceleration in SI units, and the assembly. The crank angle is the query coordinate. The reachable range and its events come from M03 `runOf`, the declared owner of the positions; this is a second M03 call beside the `queryAt` named in 2.1. The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (K01 and M03), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Open for the Chapter 2 corrections, no code changed.** At equal links 50/50/50/50 mm and crank angle 0 the crank pin A falls on the rocker's fixed pivot, and M03 `queryAt` answers `underdetermined`. The K05 model answers `singular`, and the adapter passes that on. The run is marked `periodic` for a linkage that passes through a change point, and M03's `uninterruptedRotation` is not passed on.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The speed of B is K01's number, the declared owner of the velocities, not an output of this run. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Lesson correction, preview candidate · 22 December 2026

Draft, provisional until ratified. Nothing here approves a gate, a release or this specification. An independent review of the lesson was made on 22 December 2026 and its findings were checked again before use.

- **Problems.** Every four-bar problem states the angle reference, the sense of turning and the assembly. The equation method writes the x and y equations with their numbers. K05-W1 no longer asks for a line of zero length. T3 and T4 name the slip of each wrong option. T5 and T6 also ask for the part toward the rocker pivot. K05-W3 is new. No keyed answer changed.
- **Words.** "Anticlockwise"; "the part toward the pivot" (books: normal) and "the part along the path" (books: tangential), each introduced once; "angular acceleration". The rocker end is at rest for an instant only; the word "pauses" is gone.
- **Tests.** `tests/content.test.ts` solves K05-W3, T5 and T6 without the model. `tests/scaffold/acceleration-printed-arithmetic.test.ts` works out every printed sum again from the printed figures.

**Proposed scope addition, draft, 22 December 2026, awaiting faculty; not built.** The acceleration image: the acceleration of a third point of the coupler, read from a triangle similar to the coupler drawn on a'b'.

### Words · 22 December 2026 (draft)

Working decision of the coordinating agent under the owner's standing delegation of 22 December 2026, **provisional until ratified**. It approves no gate, release or specification.

**Sentence limit.** No learner sentence of the lesson, the problems, the items or the station is longer than 25 words; one test holds this limit (`tests/content.test.ts`).

**Opening question.** "Its speed is zero for a moment. Is its acceleration zero too?" replaces the question of what made the rocker come back, which could invite an answer about force (KS4). This settles finding 1 of 5.4 for the draft.

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files, when the owner approves a build** (none exists; nothing is created now): `topic.ts`, `lesson.ts`, `model.ts` (closed-form acceleration layer over the K01 import), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json`, `tests/model.test.ts`. Model dependencies and public API: Consumes K01 (velocities ω3, ω4 and the pose, itself from M03 `queryAt`). Owns the four-bar acceleration equations. Consumed by K07 for the method and, in tests only, by K04. Acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | BLOCKED | Not executed. The fixtures of 5.1 are the contract for `tests/reference.json` |
| Integrated browser/UX/accessibility | BLOCKED | Not executed; nothing built |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no build go-ahead exists for Chapter 2 (chapter SSOT section 10) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K05-F0, the sole topic SSOT status and the sign convention. New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 8 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Build change (19 December 2026, Experiment activities 1 to 3, tasks K05-A001 to K05-A003).** Decisions: (1) Activity 1 shows the crank only (a_A toward the centre, 3.00 m/s2) with a "Twice the speed" toggle (10 to 20 rad/s; the arrow becomes four times as long, 12.0 m/s2). (2) Activity 2 shows the two parts of a_B and, on request, their sum; at the rocker end's stop the part toward the pivot is a zero ring. (3) Activity 3 builds the acceleration diagram in six steps (a, c, line l1, d, line l2, cross b) on the shared construction kit, form route. (4) The observation of activity 2 was split into three sentences (the original had 21 words). (5) Arrow chips grow with their text so that long labels are not clipped at 320 px. Checks: unit tests 49, e2e 12 (7 + 5), axe by hand. Not built: Concepts, Solve, Assessment, Summary.

**Written sections change (19 December 2026, Solve and Assessment, tasks K05-W1 to K05-T8).** Built on `src/shared/learning` (marking in `grade.ts`, pages in `Learning.tsx`) with this topic's `content.ts`. Every answer the learner is marked against is computed from this topic's model, and `tests/content.test.ts` compares each one with the value printed in 3.3 and 3.4 (all matched on the first run). Departures and decisions: (1) Marking follows KC4: a calculated answer within 2 percent, a drawn or read answer within 5 percent, an angle on a circle within 2 degrees; the printed digit is always accepted. (2) Worked examples show two methods (construction, equations) one step at a time, and the answers on request; practice problems and items give a hint on request and the common slip of the SSOT after a wrong answer. (3) Items that ask the learner to build or mark a drawing (K05-T5, K05-T6) are answered here by entering the numbers read from a drawing made on paper or worked out, because the construction tool is bound to the Experiment's own rigs; the page says so. (4) Nothing is saved: a reload starts again, and the count of right answers is for the visit only. (5) Item wording and the multiple-choice options are draft [New] and have had no faculty review; where the SSOT gave an item a free-form answer (for example K04-T4, which centres are found by inspection), it is asked as choices. (6) Concepts, Introduction and Summary are still not written.
