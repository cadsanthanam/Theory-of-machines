# K01 — Relative velocity: four-bar

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K01. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.1, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K01 Relative velocity: four-bar; family Kinematics (Chapter 2); station 2.1 of the Plant visit |
| Prerequisites | M03 (as in the starter; the API edge is `queryAt` with `branch: 1`) |
| Model-owner dependencies | Consumes M03 `queryAt` (public API, positions only, branch +1 for the open assembly). Owns the four-bar velocity equations. Consumed by K05 (and, through K05, K07) and by K04 in tests only. The graph is acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority N/R1 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections; authored subtopics K01-C1, K01-C2, ... for the Concepts blocks listed in 3.1; tasks K01-A001 to K01-A003; problems as named in 3.3; items K01-T1 to K01-T8; fixtures K01-F0 onward; station K01-S2.1 |

Plan note on identity: Prerequisite M03. Owns four-bar velocity (KM1). First topic to use the arrow kit and the construction kit.

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | State the direction (at right angles to the link) and size (ω x radius) of the velocity of a point on a link that turns about a fixed pivot | K01-A001; Concepts C1, C2 | K01-T1, K01-T2 | K01-F1 to K01-F7 (v_A column) |
| LO2 | Build the velocity triangle of a four-bar to scale from v_B = v_A + v_BA, with v_BA at right angles to AB, and read v_B, ω3 and ω4 from it | K01-A002, K01-A003; Solve K01-W1, K01-W2 | K01-T3, K01-T4 | K01-F1 to K01-F7, K01-F13 to K01-F16 |
| LO3 | Explain that doubling the crank speed doubles every velocity and leaves the triangle's shape unchanged | Station card "Double the crank speed" (K01-S2.1); fixed scale KV2 (K01-A002) | K01-T5, K01-T6 | K01-F11, K01-F12 |
| LO4 | Find the velocity of any point on the rod from the velocity image | K01-A002, More: "Add a point on the rod (velocity image)" | K01-T7, K01-T8 | K01-F17 |

Excluded content, and why: Force, torque and mass (master PV14, rule KS4). Acceleration (K05). The slider-crank, slotted-lever and centre methods (K02, K03, K04). Coupler curves and synthesis (M03, M08). Four-bar types other than the open-assembly crank-rocker of the preset: no inversion is taught here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The linkage of the Chapter 1 beam engine: a crank turning at a steady speed drives a rocker through a coupler. |
| Driving question | "The crank turns steadily. Does the rocker?" |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | The same closure (two known directions fix one unknown velocity) carries to K02 (piston), K03 (slotted lever), K05 (accelerations) and K04 (the still point of the coupler). |

Likely misconceptions (draft, `[Memory]`):

(a) The far end moves at the crank pin's speed. (b) The relative velocity of B about A lies along AB. (c) The velocity triangle is a picture of the mechanism. (d) All points of one link have the same velocity.

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K01 velocity/acceleration layer, version 0.1 draft; owner K01; exact (closed form). Dependencies: Consumes M03 `queryAt` (public API, positions only, branch +1 for the open assembly). Owns the four-bar velocity equations. Consumed by K05 (and, through K05, K07) and by K04 in tests only. The graph is acyclic (KM1). |
| Geometry | Frame KV6 `K-xy-ccw-v1`: O2 at the origin, O4 at (g, 0), x right, y up, angles and angular rates counter-clockwise positive. Crank O2A, coupler AB, rocker O4B. The open assembly has B above the frame line. Reference angle: θ2 from the frame line. Branches: +1 (used) and -1 (the crossed assembly, tested but not shown). |
| Assumptions | Rigid links, ideal pin joints, no clearance, planar motion, crank speed constant (ω2 is a declared value, KV5). Force, mass and friction omitted. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact. |
| Outputs | v_A, v_B, v_BA (m/s, two decimals in sentences; KV7), ω3, ω4 (rad/s, two decimals), v_P of a rod point (m/s), status in {valid, singular, infeasible, invalid-input}. Signed values appear only in More and in Solved problems; sentences give size and direction in words (KV6). |
| Method | Closed form only (KM2): a 2 x 2 linear solve for ω3 and ω4 from the poses of M03. No root search, numerical differentiation or time stepping runs in the application. The fastest rocker-end speed over a turn is found on a grid of 3600 crank positions followed by golden-section refinement, at most 200 iterations, once per case and cached. |
| Boundary | `singular` where r_BA is parallel to r_BO4 (determinant zero, KV9): no arrow is invented, the arrows of the affected link are hidden and one sentence says why; the preset never reaches it `[Derived]`. `infeasible` where M03 reports no assembly at that crank angle: Play stops at the nearest feasible angle and one sentence says the crank cannot go further. `invalid-input` for a length outside M03's domain, with M03's own message. Zero: a speed of zero gives zero velocities and the sentence "At rest". No discontinuities in the preset; at the two stops (48.19° and 240.00°) v_B is exactly zero and ω4 is zero. |
| Sampling | Query coordinate θ2; endpoints 0 and 2π both included and identical; every shown value is an exact closed-form query, never an interpolation. Plot and table step 1°; export step 1°; convergence of the peak search is tested at grid 3600 against 36000. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| a, b, c, g | Crank, coupler, rocker, frame lengths | m (mm shown) | whole mm, 10 to 300 inclusive (M03 `validateInput`) `[Repo]` | 1 mm | 30, 60, 70, 80 mm |
| θ2 | Crank angle from the frame line, counter-clockwise | rad (degrees shown) | 0 to 2π inclusive; 0 and 2π are the same pose | 1° in the Experiment, 5° on keys | 90° (station entry) |
| ω2 | Crank angular speed, steady | rad/s (rev/min in More) | finite, non-zero, \|ω2\| ≤ 1000 rad/s `[New]` (test bound only); learners meet the declared 10 rad/s, 20 rad/s and -10 rad/s | preset values only | +10 rad/s |
| branch | Assembly: +1 open, B above the frame line (KV6) | - | +1 or -1; the chapter presets use +1 | two values | +1 |
| u | Position of a rod point P from A along AB (velocity image) | 1 | -1 to 2 `[New]` (M03 allows -1 to 2 for the coupler point) | 0.05 | 0.5 |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

A point of a link that turns about a fixed pivot moves at right angles to its radius, v = ω k x r (k the unit vector out of the plane; size ω r). So v_A = ω2 k x r_AO2. Two points A and B of one rigid link keep their distance, so the velocity of B relative to A is a turning about A: v_BA = ω3 k x r_BA, at right angles to AB; hence v_B = v_A + ω3 k x r_BA. B is also a point of the rocker, which turns about O4: v_B = ω4 k x r_BO4. Equating the two expressions gives two scalar equations in the unknowns ω3 and ω4: ω3 (k x r_BA) - ω4 (k x r_BO4) = -v_A. They are solved by Cramer's rule; the determinant is the cross product of r_BA and r_BO4, which is zero only when AB and O4B are parallel (KV9). A point P of AB at the fraction u from A has v_P = v_A + u v_BA. Geometry (positions) is not derived here: it is M03's. `[Memory]` for the teaching order; the algebra is standard and was checked by two methods.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** Positions from M03. With r_BA = B - A, r_BO4 = B - O4 and k x (x, y) = (-y, x):

- v_A = ω2 k x r_AO2, size ω2 a.
- v_A + ω3 k x r_BA = ω4 k x r_BO4: two scalar equations, unknowns ω3, ω4.
- v_B = ω4 k x r_BO4; v_BA = ω3 k x r_BA; a point P on AB at fraction u from A has v_P = v_A + u v_BA (the velocity image).
- Status `singular` when r_BA is parallel to r_BO4 (KV9). Not reached by the two presets below `[Derived]`.

**Preset and reference numbers.** Four-bar rig: crank 30, coupler 60, rocker 70, frame 80 mm (30, 60, 70, 80 is the Chapter 1 source case of the beam engine, `topics/M03-four-bar/station.ts`), open assembly with B above the frame line (KV6), start at 90° (the entry position of station 2.1). Declared crank speed 10 rad/s counter-clockwise `[New]`.

| Crank angle | v_A (m/s) | v_B (m/s) | v_BA (m/s) | ω3 (rad/s) | ω4 (rad/s) |
|---|---|---|---|---|---|
| 0° | 0.30 | 0.42 | 0.36 | -6.00 | -6.00 |
| 30° | 0.30 | 0.19 | 0.38 | -6.37 | -2.66 |
| 60° | 0.30 | 0.10 | 0.24 | -4.08 | +1.40 |
| 90° (start) | 0.30 | 0.25 | 0.13 | -2.17 | +3.61 |
| 120° | 0.30 | 0.30 | 0.04 | -0.67 | +4.33 |
| 180° | 0.30 | 0.19 | 0.16 | +2.73 | +2.73 |
| 240° (folded stop) | 0.30 | 0.00 | 0.30 | +5.00 | 0.00 |
| 300° | 0.30 | 0.18 | 0.17 | +2.85 | -2.62 |

Over one turn: the rocker end stops at 48.19° (crank and coupler extended in one line) and 240.00° (folded in one line). Its greatest speed is 0.43 m/s at 354.52° one way and 0.30 m/s at 123.88° the other. The crank turns 191.81° while the rocker swings one way and 168.19° the other. With the 40 mm crank the greatest rocker-end speed is 0.70 m/s. Coupler midpoint at 90°: 0.27 m/s. At 20 rad/s and 90°: v_B = 0.5048 m/s, exactly twice 0.2524. All values regenerated in draft 1.5 from the reference script with `branch=+1` `[Derived]`.

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the four-bar rig, the linkage of the Chapter 1 beam engine, one question ("The crank turns steadily. Does the rocker?"). Concepts: C1 speed of a point on a turning link, with ω = 2πN/60; C2 direction at right angles, and why (the link cannot stretch); C3 relative velocity in words, then v_B = v_A + v_BA; C4 the velocity triangle, side by side with the linkage; C5 reading ω3 and ω4 from the triangle; C6 velocity image; C7 what changes with speed and what does not.

Each Concepts block carries its own subtopic ID (K01-C1, K01-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | See the speed arrows | "Turn the crank and watch the two arrows." | Crank pin; Play | "Each arrow stays at right angles to its own link. Pin A always moves at 0.30 m/s. The rocker end B changes between 0.00 and 0.43 m/s." | Table of the five quantities; "Why at right angles?" |
| 2 | Collect the arrows | "Press Collect the arrows." | Crank pin; action button Collect the arrows | "The arrows close a triangle. The third side is how B moves as seen from A, and it is at right angles to the rod." | v_B = v_A + v_BA; Add a point on the rod (velocity image) |
| 3 | Build the triangle | "Draw the velocity of A, then the two lines that fix B." | Construction tools (KC2); action button Compare | "Your triangle gives v_B = {measured} m/s. The model gives {exact} m/s." | Steps as text; ω3 = v_BA / AB, ω4 = v_B / O4B |

Stable IDs: row 1 is K01-A001, row 2 is K01-A002, row 3 is K01-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K01-A001 | LO1 | Crank at 90° (the station entry position), paused, declared-speed badge shown | Done when Play has run once or the crank has been dragged; no score (X7); replay free | The sentence of observation row 1 with model values | Station 2.1 asks the same of the whole turn |
| K01-A002 | LO2, LO3, LO4 | Crank at 90°, paused; the velocity arrows of A and B shown at the fixed scale | Done when "Collect the arrows" has been pressed once; no score; Reset this repeats | The sentence of observation row 2; More shows v_B = v_A + v_BA and the rod-point option | K02 uses the same collection for the piston |
| K01-A003 | LO2 | Crank at 90°; the construction kit shows the point o and the arrow of A only (KC3) | Unmarked. Compare shows the learner's v_B against the model's; free retry; hint ladder after each failed Compare (KF13) | "Your triangle gives {measured} m/s. The model gives {exact} m/s." | Assessment items K01-T3 and K01-T4 ask the same build, marked (KC4) |

### 3.3 Solve

W1 teaches the rev/min conversion. Each is solved twice in the lesson: by construction and by the two equations.

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K01-W1 | worked, intermediate | replaced: new numbers, no source | Four-bar rig, crank at 30°, 120 rev/min (12.57 rad/s) | v_A 0.38, v_B 0.23, v_BA 0.48 m/s; ω3 -8.01, ω4 -3.34 rad/s. Independent derivation: fixture K01-F13 | 2 percent (calculated), 5 percent (measured) |
| K01-W2 | worked, intermediate | replaced: new numbers, no source | Crank 50, rod 120, rocker 100, frame 150 mm; 45°; 8 rad/s; B above the frame line | v_A 0.40, v_B 0.10, v_BA 0.35 m/s; ω3 -2.91, ω4 +0.98 rad/s. Independent derivation: fixture K01-F14 | 2 percent (calculated), 5 percent (measured) |
| K01-P1 | practice, intermediate | replaced: new numbers, no source | 40, 110, 80, 120 mm; 70°; 12 rad/s; B above the frame line | v_A 0.48, v_B 0.37, v_BA 0.20 m/s; ω3 -1.84, ω4 +4.68 rad/s. Independent derivation: fixture K01-F15 | 2 percent (calculated), 5 percent (measured) |
| K01-P2 | practice, intermediate | replaced: new numbers, no source | 60, 150, 90, 160 mm; 300°; 90 rev/min; B above the frame line | v_A 0.57, v_B 0.55, v_BA 0.0399 m/s (four decimals, so that the band is 2 percent); ω3 +0.27, ω4 -6.09 rad/s. Independent derivation: fixture K01-F16 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: pick the correct arrow at a marked point from four; give its size. LO2: complete a part-built triangle; read ω4. LO3: predict a value after a speed change without recalculating. LO4: mark the rod point's velocity on a given triangle.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K01-T1 | LO1 | Calculate | A crank 45 mm long turns at 240 rev/min. How fast does its pin move, and in which direction? | 25.13 rad/s x 0.045 m = 1.131 m/s, at right angles to the crank, in the sense of turning | Size within 2 percent; direction word or arrow within 2° (KC4) | If 10.8 or 240 x 0.045: rev/min must first be changed to rad/s (x 2π/60). |
| K01-T2 | LO1 | Choose an arrow | Crank O2A points at 120° and turns anticlockwise. Four arrows are drawn at A, at 120°, 210°, 300° and 30°. Which is the velocity of A? | The arrow at 210° (120° + 90°) | One choice | The arrow along the crank (120° or 300°) is the common slip: the velocity of a point on a turning link is at right angles to the link. |
| K01-T3 | LO2 | Build and read | Four-bar 35, 90, 75, 100 mm in the open assembly, crank at 60°, 10 rad/s. Build the velocity triangle to scale. Read v_B and the rocker's turning speed and sense. | v_A 0.35 m/s; v_B 0.1972 m/s; ω4 2.63 rad/s, counter-clockwise | Geometry marked: directions within 2°, lengths within 3 percent of the largest vector; read values within 5 percent (KC4) | If the triangle does not close, check that v_BA was drawn at right angles to AB and not along it. |
| K01-T4 | LO2 | Build and read | Four-bar 45, 110, 85, 120 mm in the open assembly, crank at 200°, 6 rad/s. Build the velocity triangle and read v_B and ω3 with its sense. | v_B 0.07158 m/s; ω3 2.128 rad/s, counter-clockwise | As K01-T3 | Hint ladder (KF6): which two directions are known at B? Then: the third side is v_BA. |
| K01-T5 | LO3 | Calculate without drawing | At 10 rad/s the preset gives v_B = 0.303 m/s and ω4 = 4.33 rad/s at crank angle 120°. The crank now runs at 15 rad/s. Give v_B and ω4. | v_B 0.455 m/s, ω4 6.49 rad/s (each x 1.5; the triangle only grows) | Within 2 percent | Velocities are in proportion to the crank speed: 15 / 10 = 1.5. |
| K01-T6 | LO3 | Choose the true statement | The crank speed is doubled. Which is true? (a) Every arrow doubles and the triangle keeps its shape. (b) Every arrow doubles and the triangle changes shape. (c) Only v_A doubles. (d) Nothing changes. | (a) | One choice | If (b): the angles of the triangle depend on the crank angle and the lengths, not on the speed. If (c): v_B and v_BA follow v_A. |
| K01-T7 | LO4 | Calculate | Preset at crank 30°, 10 rad/s: v_A = 0.300 m/s, v_B = 0.186 m/s. A point P on the coupler is one quarter of the way from A to B. Draw or calculate the speed of P. | 0.221 m/s (v_P = v_A + 0.25 v_BA, found on the velocity image) | Within 5 percent. The position was changed from 90° on 22 December 2026: there, averaging the two speeds gave 0.288 m/s, inside the band of 0.283. At 30° it gives 0.272 and is refused | Mark P on the line a-b of the triangle at one quarter from a; o-p is its velocity. |
| K01-T8 | LO4 | Mark on a given triangle | Preset at crank 30°, 10 rad/s: the velocity triangle o, a, b is given. Mark the point m that gives the velocity of the midpoint of the coupler and read its size. | m is the midpoint of ab; speed 0.161 m/s | Point within 3 percent of the largest vector; value within 5 percent | If m is placed on o-b: the image of the rod lies on a-b, not on o-b. |

### 3.5 Summary

Take-away (draft): "Velocities of points on rigid links close a triangle whose sides are at right angles to the links." Read-the-arrows item for the chapter page: four arrows drawn at B, one correct.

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
| Rocker end at rest (a stop) | "The rocker end is still for this instant. The crank and the coupler are in one straight line." |
| Singular (KV9) | "The coupler and the rocker lie in one line here, so their speeds cannot be found. No arrow is drawn for them." |
| Infeasible angle | "The crank cannot turn to this angle with these links." |
| Invalid length | M03's message: "Lengths must be four whole millimetres from 10 to 300." |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.1, Strobe bench, four-bar rig.** Base: first review. From the second review: the arrows are true only in the front view; "Continue to Experiment" keeps the position.

| Element | Content |
|---|---|
| Rig | Four-bar 30 / 60 / 70 / 80 mm in the open assembly (KV6): crank on the front plane, coupler on the middle plane, rocker at the rear, on stepped pins; O2 and O4 bolted to the bedplate. A disc lettered A on the crank pin and one lettered B on the rocker end |
| On entry | The rig at rest with the crank at 90°, pin A highlighted, the badge "Crank: 10 rad/s, steady", and two faint arcs etched on the bedplate where A and B will travel. No arrows and no numbers |
| Question on arrival | "The crank turns at a steady speed. Does the rocker end move at that same steady speed?" |
| Guess (unmarked) | The same speed / Always slower / It stops, and it also goes faster |
| The one action | Press Run one turn, or drag the crank pin once round. Keys: the arrow keys step 5°, Space runs and pauses |
| What appears, in order | 1. Strobe dots every 0.02 s at A and at B. The dots at A are evenly spaced, 6.0 mm apart. The dots at B bunch at both ends of its arc and stretch to 8.4 mm near the bottom of the crank's sweep. 2. With them, one velocity arrow on A (constant length) and one on B (growing and shrinking), to the printed scale 10 mm = 0.10 m/s. 3. When the turn is complete: a dashed outline of the rig where B was fastest (crank at 355°), and a stop mark at each stop (crank at 48° and 240°) |
| Outcome line | "The crank pin moves at a steady 0.30 m/s, but the rocker end keeps changing speed and stops twice a turn." |
| Why? (on tap) | "At its fastest the rocker end moves at 0.43 m/s, quicker than the crank pin. It stops at 48° and 240° of crank turn, where crank and coupler lie in one straight line." |
| What-if cards | Double the crank speed: "The gaps between dots double. 0.60 m/s at the pin, 0.85 m/s at the rocker's fastest. The stops are at the same crank angles." Jump to a stop: "Crank and coupler are in one straight line. Pin A still moves at 0.30 m/s. The rocker end is still: for this instant the coupler is turning about B." Reverse the crank: "Every arrow turns round. The speeds are the same: 0.43 m/s at the fastest." |
| Connect | Continue to Experiment: the same linkage at the same crank angle, where the two arrows are slid to one start point and the side that joins their heads is found (KS9, KV4) |
| What did you learn (draft) | "The two ends of one rigid link need not move at the same speed. A steady crank gives an unsteady rocker: it stops where the crank and the coupler are in one line." |
| Different from the Experiment | The bench shows **that** and **where** the two speeds differ, with dots. It shows no triangle. The Experiment shows why |
| Cut first if it must be simpler | The Reverse card and the Tilt view. Keep Run, the two rows of dots and the two arrows |
| Numbers `[Derived]` | Gap at A 5.99 mm. Gaps at B, from 90°: 5.37, 5.82, 6.04, 6.03, 5.81, 5.40, 4.81, 4.09, 3.30, 2.50, 1.73, 1.02, 0.36, 0.25, 0.84, 1.46, 2.14, 2.93, 3.85, 4.95, 6.20, 7.43, 8.32, 8.38, 7.33, 5.35, 2.94, 0.59, 1.42, 3.02, 4.23 mm (31.4 flashes in a turn). Fastest 0.4265 m/s at 354.52°; on the other swing 0.3037 m/s at 123.88°. Stops at 48.19° (cos θ = 2/3) and 240.00°. B swings through 51.61°; the two swings take 0.335 s and 0.294 s. At 20 rad/s: 0.60 and 0.853 m/s. At the stops the coupler turns at 5.00 rad/s |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K01-F0 | Starter hand-check: O2 (0, 0), A (0.1, 0), B (0.2, 0.1), O4 (0.2, 0) m; ω2 = 2 rad/s | ω3 = -2 rad/s, ω4 = -2 rad/s, v_B = (0.2, 0) m/s | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, geometry independent of the preset |
| K01-F1 | Preset 30/60/70/80 mm, open, crank 0°, 10 rad/s | v_A 0.3, v_B 0.42, v_BA 0.36 m/s; ω3 -6, ω4 -6 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F2 | Preset 30/60/70/80 mm, open, crank 30°, 10 rad/s | v_A 0.3, v_B 0.1863, v_BA 0.3823 m/s; ω3 -6.371, ω4 -2.662 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F3 | Preset 30/60/70/80 mm, open, crank 60°, 10 rad/s | v_A 0.3, v_B 0.09799, v_BA 0.2446 m/s; ω3 -4.077, ω4 +1.4 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F4 | Preset 30/60/70/80 mm, open, crank 90°, 10 rad/s | v_A 0.3, v_B 0.2524, v_BA 0.1301 m/s; ω3 -2.168, ω4 +3.606 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F5 | Preset 30/60/70/80 mm, open, crank 120°, 10 rad/s | v_A 0.3, v_B 0.3031, v_BA 0.04021 m/s; ω3 -0.6701, ω4 +4.33 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F6 | Preset 30/60/70/80 mm, open, crank 180°, 10 rad/s | v_A 0.3, v_B 0.1909, v_BA 0.1636 m/s; ω3 +2.727, ω4 +2.727 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F7 | Preset 30/60/70/80 mm, open, crank 300°, 10 rad/s | v_A 0.3, v_B 0.1837, v_BA 0.1712 m/s; ω3 +2.853, ω4 -2.624 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.1 |
| K01-F8 | Preset, open, extended stop, crank 48.1897° (cos θ = 2/3), 10 rad/s | v_A 0.3, v_B 0, v_BA 0.3 m/s; ω3 -5, ω4 0 rad/s | Closed form, `ch02_reference.py` | Event: rocker end at rest, ω4 = 0 |
| K01-F9 | Preset, open, folded stop, crank 240.0000°, 10 rad/s | v_A 0.3, v_B 0, v_BA 0.3 m/s; ω3 +5, ω4 0 rad/s | Closed form, `ch02_reference.py` | Event: rocker end at rest, coupler turning at 5.00 rad/s |
| K01-F10 | Preset, open, 10 rad/s, greatest rocker-end speed over a turn | 0.4265 m/s at 354.52° | Grid of 3600 positions, then refinement; `ch02_reference.py` | Peak search and convergence |
| K01-F11 | Preset, open, crank 90°, 20 rad/s (double the declared speed) | v_A 0.6, v_B 0.5048, v_BA 0.2602 m/s; ω3 -4.336, ω4 +7.211 rad/s | `ch02_reference.py` | Property: every output exactly twice that of 10 rad/s at 90° |
| K01-F12 | Preset, open, crank 90°, -10 rad/s (reversed) | v_A 0.3, v_B 0.2524, v_BA 0.1301 m/s; ω3 +2.168, ω4 -3.606 rad/s | `ch02_reference.py` | Property: sizes unchanged, ω3 and ω4 change sign |
| K01-F13 | K01-W1: preset, 30°, 120 rev/min, open | v_A 0.377, v_B 0.2341, v_BA 0.4804 m/s; ω3 -8.006, ω4 -3.345 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K01-F14 | K01-W2: 50/120/100/150 mm, 45°, 8 rad/s, open | v_A 0.4, v_B 0.09813, v_BA 0.349 m/s; ω3 -2.908, ω4 +0.9813 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K01-F15 | K01-P1: 40/110/80/120 mm, 70°, 12 rad/s, open | v_A 0.48, v_B 0.3741, v_BA 0.202 m/s; ω3 -1.836, ω4 +4.676 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K01-F16 | K01-P2: 60/150/90/160 mm, 300°, 90 rev/min, open | v_A 0.5655, v_B 0.5481, v_BA 0.03991 m/s; ω3 +0.2661, ω4 -6.089 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K01-F17 | Preset, open, crank 90°, 10 rad/s, rod point P at u = 0.25 from A | v_P = 0.2833 m/s (v_P = v_A + u v_BA) | Closed form, `ch02_reference.py` | Velocity image |
| K01-F18 | Four-bar 40/30/50/60 mm, open, crank arccos(-1/4) = 104.4775° (taken exactly, not rounded; coupler and rocker in one line), 10 rad/s | status `singular`; arrows of the coupler and rocker hidden; one sentence (KV9) | Determinant of the 2 x 2 system is zero (relative size below 1e-6; the two circles touch, an M03 tangent event), `ch02_reference.py` | Singular |
| K01-F19 | Four-bar 50/40/30/100 mm, crank 90°, 10 rad/s | status `infeasible` (no assembly at this crank angle) | No intersection of the two circles, `ch02_reference.py`; M03 reports `infeasible` `[Repo]` | Boundary |
| K01-F20 | Lengths 8, 60, 70, 80 mm | status `invalid-input`, M03 message "lengths must be four whole millimetres from 10 to 300" | M03 `validateInput` `[Repo]` | Invalid input and recovery |
| K01-F21 | Crank 40 mm, 60/70/80, open, 10 rad/s, greatest rocker-end speed | 0.7009 m/s at 358.79° | Grid and refinement, `ch02_reference.py` | Plan figure "0.70 m/s with the 40 mm crank" |

Coverage of the template's categories: ordinary source-style cases K01-F13 to K01-F16 (new numbers, no source) and K01-F1 to K01-F7; independently derived nominal K01-F0; limit and zero: the two stops K01-F8 and K01-F9; invalid cross-field: K01-F20 (length outside the domain; there is no cross-field constraint in the K01 inputs beyond M03's assembly condition, K01-F19); singular, branch and event: K01-F18, K01-F8, K01-F9 (the crossed branch -1 is the mirror image of branch +1 and is to be tested by that property; it is not shown to learners); symmetry or property: K01-F11 (doubling), K01-F12 (reversal), and the 3600-position property of 5.2; grid convergence: K01-F10, K01-F21; exact and approximate agreement: not applicable (no approximation in this model).

### 5.2 Properties, browser scenarios, open items of the plan

Model against K01 fixtures (table above, four problems, starter check K01-F0). Property tests: v_BA is at right angles to AB at 3600 positions; doubling ω2 doubles every output. Sentence tests: every number in a sentence equals the formatted model value. Open: FK-1 (declared speed), FK-2 (notation), FK-4 (problem set against the notes).

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the two stops and the singular position). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K01-A001; Concepts C1, C2 | K01-T1, K01-T2 | K01-F1 to K01-F7 (v_A column) |
| LO2 | K01-A002, K01-A003; Solve K01-W1, K01-W2 | K01-T3, K01-T4 | K01-F1 to K01-F7, K01-F13 to K01-F16 |
| LO3 | Station card "Double the crank speed" (K01-S2.1); fixed scale KV2 (K01-A002) | K01-T5, K01-T6 | K01-F11, K01-F12 |
| LO4 | K01-A002, More: "Add a point on the rod (velocity image)" | K01-T7, K01-T8 | K01-F17 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. LO3 has no Experiment activity of its own: it is carried by the station's "Double the crank speed" card and by the fixed scale KV2. Slice c decides whether activity 2 gets a What-if row; the objective is assessed in K01-T5 and K01-T6 either way.
2. LO4 is in More of activity 2 only. A learner who never opens More meets it first in Solve and Assessment. Slice c should confirm that this is acceptable (KD-13 allows the aid after the action).
3. The M03 four-bar domain allows coupler point coordinates (u, v); K01 uses only points on the line AB (v = 0) for the velocity image. The M03 coupler point is not reused.

## 6. Implementation and readiness

### Lesson review corrections · 22 December 2026 (draft)

An independent lesson review of the draft was worked through. No keyed answer was wrong. Feedback now gives the slip written for the item, the answer or the option chosen; the general sentence is used only where an item has no slip. Each wrong option of the Summary quiz has its own reply. "By construction" starts by drawing the linkage to scale. "By the equations" shows every angle, component equation and elimination, each worked from the figures printed before it. The learner text uses "anticlockwise" throughout and writes a relative velocity as v_BA, read "the velocity of B relative to A". Tests: `tests/scaffold/kinematics-wrong-methods.test.ts` (a known wrong method is refused for every number asked), `tests/scaffold/kinematics-printed-arithmetic.test.ts` (every printed sum) and `tests/scaffold/kinematics-quiz-feedback.test.ts`. All wording stays draft `[New]` with no faculty review.

Changes to this topic: K01-T7 moved to 30° (3.4). K01-T5 has no board: its stem gives no directions, and 3.4 asks for a calculation without drawing. K01-P2 asks for v_BA to four decimals. Every problem states what the crank angle is measured from and which way the crank turns. Concepts C6 is named "The velocity image" and defines it.

Proposed additions, awaiting faculty (draft, not built): the velocity image of a coupler point that is not on the line AB (the similar triangle).

### Current preview candidate · 20 December 2026

K01-P2 compares two velocities drawn from one pole. Their directions differ by about 3.70° and the relative speed is 0.03991 m/s. T2 shows four arrows at A. T8 supplies the triangle and accepts a mark on ab or an equivalent entry. The four solved cases have a movable linkage independent of the strobe position. The T5 scaling calculation is done without a sketch.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T3, T4, T8 (T5 lost its board on 22 December 2026, see above). For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; `model.ts` is unchanged and the outputs equal a direct model call bit for bit. `fourBarVelocityRun` (model `four-bar-velocity`) takes the four lengths and the place of P in SI units, the assembly and the signed crank speed. The crank angle is the query coordinate, so one case has one run ID over the whole turn. The reachable range and its events come from M03 `runOf`, the declared owner of the positions; this is a second M03 call beside the `queryAt` named in 2.1. The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. The recorded search settings are the ones `peakRockerEndSpeed` uses: 3600 crank positions per turn, then 200 golden-section steps. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (M03), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Open for the Chapter 2 corrections, no code changed.** At equal links 50/50/50/50 mm and crank angle 0 the crank pin A falls on the rocker's fixed pivot, and M03 `queryAt` answers `underdetermined`. The K01 model answers `singular`, and the adapter passes that on. The run is marked `periodic` for a linkage that passes through a change point, and M03's `uninterruptedRotation` is not passed on.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Words · 22 December 2026 (draft)

Working decision of the coordinating agent under the owner's standing delegation of 22 December 2026, **provisional until ratified**. It approves no gate, release or specification.

**Sentence limit.** No learner sentence of the lesson, the problems, the items or the station is longer than 25 words; one test holds this limit (`tests/content.test.ts`).

**Mirror image.** The Introduction says once that the beam engine at station 3 of Chapter 1 shows the mirror image of this linkage.

**Dots.** The first caption of the station says that the flashes are equal times apart.

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files** (build go-ahead 18 December 2026, 16:16 UTC and 17:18 UTC; built: `model.ts`, `tests/model.test.ts`, `tests/reference.json`, `reference/make_reference_json.py` (slice b); `topic.ts`, `Lab.tsx`, `TryVelocity.tsx`, `view.ts`, `lesson.css`, `tests/view.test.ts`, `tests/e2e/experiment.spec.ts` (Experiment activities 1 and 2, slice c in part); the shared arrow kit `src/shared/kinematics/` (CK-2, first part); slice d, 18 December 2026: `Rig.tsx`, `build.ts`, `TryBuild.tsx`, `tests/build.test.ts`, `tests/e2e/build.spec.ts` (Experiment activity 3) on the shared construction kit `src/shared/construction/` (CK-3, first part, with `tests/scaffold/construction.test.ts`). Not built: `lesson.ts`, the Concepts, Solve, Assessment and Summary sections, `Plant.tsx` and the Poster rung): `topic.ts`, `lesson.ts`, `model.ts` (the closed-form velocity layer over the M03 import; no position solver), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json` cut from `reference/ch02_reference_output.txt`, `tests/model.test.ts`. No new assets for the Experiment; the Plant rig comes from the chapter bench kit (CK-4). Model dependencies and public API: Consumes M03 `queryAt` (public API, positions only, branch +1 for the open assembly). Owns the four-bar velocity equations. Consumed by K05 (and, through K05, K07) and by K04 in tests only. The graph is acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | PARTIAL | Slice d: `tests/build.test.ts` (21 tests: target against the model and K01-F1, the right construction, wrong choices found at the right step, hint ladder, sentence length) and `tests/scaffold/construction.test.ts` (18 tests: directions, crossing, clipping, undo and redo, KC4 limits); a mutation of the marking (Compare always passing) fails 2 of the build tests and a sign mutation of the right-angle direction fails 4 of the kit tests. Slice b executed on 18 December 2026: `topics/K01-relative-velocity-four-bar/tests/model.test.ts`, 28 tests, all pass in preview and production mode, against fixtures K01-F0 to K01-F21 with expected values from `reference/make_reference_json.py` (which calls `ch02_reference.py`); a sign mutation of omega4 fails 16 of them. Not executed: sentence tests, browser scenarios, content tests (nothing built); the content tests wait for the Experiment |
| Integrated browser/UX/accessibility | PARTIAL | Slice d added 7 browser tests of activity 3 (`tests/e2e/build.spec.ts`: entry state, the right construction and the match sentence with the turning rates, a wrong choice and the three hint rungs, parallel lines and Undo, Redo, Reset, 320 px with no clipped text, keyboard-only drawing) and an axe-core run by hand on the entry and a wrong-plus-hint view at 1100, 390 and 320 px, light and dark: no violations, no overflow (12 views). Earlier: 8 browser tests of the Experiment (`tests/e2e/experiment.spec.ts`, Chromium, preview build): entry state, turning, drag of the crank pin, the stop, Play, Collect the arrows (the triangle closes head to tail and the lengths do not change), reduced motion, unwritten sections. Screenshots looked at: desktop light and dark, phone 390 px. Run by hand and not kept as a test: axe-core (WCAG 2 A, AA and 2.1 AA tags) on the Experiment at 1100, 390 and 320 px, light and dark, activities 1 and 2: no violations and no horizontal overflow in the 12 views. Not executed: Firefox, WebKit, a real device, keyboard-only route beyond the slider keys, a committed accessibility sweep for K01, the five-student test |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; the build go-ahead of 18 December 2026 does not authorise release (FK items, owner tap) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K01-F0, the sole topic SSOT status and the sign convention. New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 8 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Slice b change (18 December 2026).** Fixture K01-F18 named the crank angle 104.4775° rounded to four decimals; at that rounding the relative determinant is 8.1e-4, not below 1e-6, because the pose is a tangent event and B moves with the square root of the angle error. The fixture now takes arccos(-1/4) exactly (relative determinant 2.5e-8, and M03 reports the aligned pose as an event). The same wording is corrected in K05-F15. Model decisions: M03 statuses `singular` and `underdetermined` (no pose to differentiate) are reported as K01 `singular`; `omega2` of zero, not finite or above 1000 rad/s in size is `invalid-input` (the 1000 rad/s bound is `[New]`, a test bound).

**Slice c change (18 December 2026, Experiment activities 1 and 2).** Departures from the text above, all in `view.ts` and this file: (1) the instruction no longer says "blue crank": the velocity arrows are blue (KV1) and the crank is drawn dark, so two blue things would compete; the handle is the ringed pin. (2) The singular sentence was 22 words, over the 20 word limit of KF3; it now reads "The coupler and the rocker lie in one line here, so their speeds cannot be found. No arrow is drawn for them." (K05 got the same treatment for its own sentence.) (3) The rocker-end range reads "0.00 and 0.43 m/s", as KV7 formats it. (4) Arrow letters: v_A at its head; v_B and v_BA beside the middle of the shaft, because at 90 degrees the head of v_B lies next to pin A. (5) The a and b letters of the pole diagram are not drawn: the arrows already carry their letters, and the extra letters collided with them; only the pole o is named. (6) Light-theme orange and purple of KV1 are darkened (to #B87F00 and #B76C96) so that every arrow reaches 3:1 on the stage; the unchanged hexes reached 2.14 and 2.90 `[Derived]` (`tests/scaffold/kinematics-arrows.test.ts`). (7) The declared-speed sentence of KV5 ("Shown for a crank speed of 10 rad/s") is a line of text directly under the stage, not text inside the drawing: inside the drawing it was clipped at 320 px (found by the automated review on the promotion pull request, reproduced, and now covered by a browser test that checks every text of the stage against the stage edge at 320 px, for four crank angles and the collected triangle). The printed scale bar keeps its short value label inside the stage. Open for the five-student test: on a 390 px phone the rig is small because the stage must hold the pole diagram and the 30 percent rule of KV2 fixes the arrow size against the stage's shorter side.

**Slice d change (18 December 2026, Experiment activity 3, task K01-A003).** Built on the construction kit: the learner chooses, the kit draws the exact item, so a wrong result comes from a wrong choice (KC3). Departures and decisions: (1) Form route only. Each tool is a short form (point, link, direction, way) with a faint preview; drawing by pointer on the stage is not built. This meets the keyboard and form equivalent of KC2 but not a pointer route; whether it is enough is a question for the five-student test (KD-5). (2) The length of v_A is set by the step (0.30 m/s) and is not typed; the step states it. (3) Nothing is chosen for the learner: Draw stays disabled until every choice is made, and "Which way" is ordered by screen position (left first), not by the right answer. (4) Compare passes by geometry, point b within 3 percent of the largest vector (KC4), not by the printed numbers; the sentence is the one of 3.2, followed by "They match." or "They do not match. Ask for a hint, or press Undo and try again." (5) The Hint button appears after the first failed Compare and stays until a match; the ladder is the three rungs of KF13 (plain words, the link and tool highlighted, the correct item faint), aimed at the first wrong step. The second rung of step 1 says that the crank turns counter-clockwise, because the sense cannot be read from the picture. (6) This activity has its own scale (KV2: one scale per activity): its longest arrow, v_A of 0.30 m/s, is 30 percent of the stage's shorter side. (7) Arrow letters are drawn only on shafts of 80 screen pixels or more; on a phone the points o, a and b name the sides. (8) Turning rates are read from the learner's own triangle in More (omega3 -2.17, omega4 +3.61 rad/s at 90 degrees, with the sense in words), after b is marked. (9) The marked items K01-T3 and K01-T4 are not built; they will reuse the same kit without hints (KC4).

**Written sections change (19 December 2026, Solve and Assessment, tasks K01-W1 to K01-T8).** Built on `src/shared/learning` (marking in `grade.ts`, pages in `Learning.tsx`) with this topic's `content.ts`. Every answer the learner is marked against is computed from this topic's model, and `tests/content.test.ts` compares each one with the value printed in 3.3 and 3.4 (all matched on the first run). Departures and decisions: (1) Marking follows KC4: a calculated answer within 2 percent, a drawn or read answer within 5 percent, an angle on a circle within 2 degrees; the printed digit is always accepted. (2) Worked examples show two methods (construction, equations) one step at a time, and the answers on request; practice problems and items give a hint on request and the common slip of the SSOT after a wrong answer. (3) Items that ask the learner to build or mark a drawing (K01-T3, K01-T4, K01-T8) are answered here by entering the numbers read from a drawing made on paper or worked out, because the construction tool is bound to the Experiment's own rigs; the page says so. (4) Nothing is saved: a reload starts again, and the count of right answers is for the visit only. (5) Item wording and the multiple-choice options are draft [New] and have had no faculty review; where the SSOT gave an item a free-form answer (for example K04-T4, which centres are found by inspection), it is asked as choices. (6) Concepts, Introduction and Summary are still not written.
