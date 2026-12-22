# K02 — Slider-crank velocity

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K02. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.2, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K02 Slider-crank velocity; family Kinematics (Chapter 2); station 2.2 of the Plant visit |
| Prerequisites | M04 (as in the starter) and K01 (added by the plan: the velocity triangle method and the arrow kit are first used in K01); exact API edge for M04: `queryAt` of `SliderCrankInput` with `e = 0` and `branch: 1` |
| Model-owner dependencies | Consumes M04 `queryAt` (public API, positions only; in-line case e = 0). Owns the slider-crank velocity equations. Consumed by K04 (tests only), K06 and, as cross-check, K03. The graph is acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority N/R1 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections; authored subtopics K02-C1, K02-C2, ... for the Concepts blocks listed in 3.1; tasks K02-A001 to K02-A003; problems as named in 3.3; items K02-T1 to K02-T8; fixtures K02-F0 onward; station K02-S2.2 |

Plan note on identity: Prerequisites M04, K01. Owns slider-crank velocity (KM1).

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | Build the velocity triangle of a slider-crank (pin velocity at right angles to the crank, piston velocity along the stroke, relative velocity at right angles to the rod) and read the piston speed and the rod's angular speed | K02-A002, K02-A003; Concepts C1, C2 | K02-T1, K02-T2 | K02-F1 to K02-F7 |
| LO2 | Say where the piston's speed is zero and where it is greatest, and why the greatest is neither at mid-stroke nor exactly at the quarter turn | K02-A001, K02-A002; station 2.2 (K02-S2.2) | K02-T3, K02-T4 | K02-F8, K02-F9, K02-F10 to K02-F14 |
| LO3 | Calculate the piston speed from the formula for a given crank angle and speed in rev/min | Concepts C4, C5; Solve K02-W1, K02-W2, K02-P1, K02-P2 | K02-T5, K02-T6 | K02-F15 to K02-F18, K02-F20 |
| LO4 | Calculate the rubbing speed at a pin from its radius and the relative angular speed of the two links it joins | Concepts C6; Solve K02-W2 | K02-T7, K02-T8 | K02-F19 |

Excluded content, and why: Force, pressure and torque (master PV14, rule KS4). Acceleration (K06). Offset slider-cranks (M04 allows an offset e; K02 uses e = 0 only; reason: one idea at a time). Inversions (M04). The centre method (K04).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The crank, rod and piston of the Chapter 1 engine: how fast the piston moves while the crank turns at a steady speed. |
| Driving question | "Where along the stroke does the slider move fastest, and can it ever beat the crank pin?" |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | The same triangle with one direction fixed by a guide carries to the slotted lever (K03) and the acceleration of the piston (K06); the rubbing speed carries to any pin joining two turning links. |

Likely misconceptions (draft, `[Memory]`):

(a) The piston is fastest in the middle of its stroke. (b) The piston can never move faster than the crank pin. (c) The piston is fastest at the quarter turn. (d) The piston moves like the crank pin's shadow, the same going out as coming back.

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K02 velocity/acceleration layer, version 0.2.0 draft; owner K02; exact (closed form). Dependencies: Consumes M04 `queryAt` (public API, positions only; in-line case e = 0). Owns the slider-crank velocity equations. Consumed by K04 (tests only), K06 and, as cross-check, K03. The graph is acyclic (KM1). |
| Geometry | Frame KV6: crank shaft O at the origin, piston pin B on the x axis, x to the right (the stroke line), y up. Crank angle θ is measured counter-clockwise from the extended stop (crank and rod in one line, slider farthest from O), which is 0°; the folded stop is 180°. Piston position x is measured from O. Negative piston velocity is toward the crank shaft. Branch +1 (piston at x > 0). |
| Assumptions | Rigid crank and rod, ideal pins, no clearance, planar motion, in-line guide, crank speed constant and declared (KV5). Force, mass and friction omitted. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact. |
| Outputs | Piston position x (mm), piston speed v (m/s, with direction in words), crank-pin speed (m/s), rod angular velocity ω3 (rad/s, two decimals, sense in words), rubbing speed ρ \|ωi - ωj\| (m/s), the short-formula speed (labelled approximate), status in {valid, singular, infeasible, invalid-input}. |
| Method | Closed form (KM2): the three expressions of 2.4, or the 2 x 2 loop solve; they agree to 7e-16 over a turn `[Derived]`. No numerical differentiation or stepping in the application. Greatest piston speed over a turn: grid of 3600 positions then golden-section refinement, at most 200 iterations, once per case, cached. |
| Boundary | `singular` where the rod is at right angles to the stroke line (cos of the rod angle = 0, the loop determinant is zero: l = r sin θ), which only occurs if l ≤ r; K02 offers only l > r, so the preset never reaches it. `infeasible` for an angle at which no pose exists (l < r sin θ): Play stops at the nearest feasible angle and one sentence says so. `invalid-input` for r or l outside the M04 ranges, with a sentence naming the range. At the stops (0° and 180°) v = 0 and ω3 = ∓ω r / l; at 90° and 270° ω3 = 0. Zero speed: all outputs zero ("At rest"). |
| Sampling | Query coordinate θ in [0, 2π], 0 and 2π included and identical. Every shown value is an exact closed-form query. Plot and table step 1°; strobe ticks at the equal times of the station; export step 1°. Peak-search convergence: grid 3600 against 36000. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| r | Crank radius | m (mm shown) | 0.02 to 0.12 inclusive (M04 `R_RANGE`) `[Repo]` | 1 mm | 40 mm |
| l | Rod length | m (mm shown) | 0.04 to 0.30 inclusive (M04 `L_RANGE`) `[Repo]`; K02 offers only l > r (n = l / r > 1) | 1 mm | 140 mm (n = 3.5) |
| e | Offset of the guide line from the crank shaft | m | fixed at 0 in K02 (M04 allows -0.08 to 0.08) | - | 0 |
| θ | Crank angle from the extended stop, counter-clockwise (KV6) | rad (degrees shown) | 0 to 2π inclusive | 1° in the Experiment, 5° on keys | Experiment activity 1 and station entry 0°; activities 2 and 3 at 75° |
| ω | Crank angular speed, steady | rad/s (rev/min in More) | finite, non-zero, \|ω\| ≤ 1000 rad/s `[New]` (test bound) | preset values only | +100 rad/s |
| ρ | Radius of a pin, for the rubbing speed | m (mm shown) | 0.001 to 0.100 `[New]` | 1 mm | 15 mm (crank pin of K02-W2), 10 mm (piston pin) |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

Loop closure with the crank shaft O as origin: the crank pin A = (r cos θ, r sin θ) and the piston pin B = (x, 0) are l apart, so (x - r cos θ)² + r² sin² θ = l², and on the branch x > 0, x = r cos θ + √(l² - r² sin² θ). Differentiating with θ̇ = ω gives the piston velocity v = -r ω [sin θ + sin θ cos θ / √(n² - sin² θ)], n = l / r. The rod direction ψ obeys l sin ψ = -r sin θ, so cos ψ ψ̇ = -(r / l) ω cos θ and ω3 = ψ̇ = -ω cos θ / √(n² - sin² θ). The same results follow from the velocity triangle: v_A = ω k x r_A (at right angles to the crank), v_B along the stroke line, v_BA = ω3 k x r_BA at right angles to the rod, v_B = v_A + v_BA. Expanding √(n² - sin² θ) ≈ n and sin θ cos θ ≈ (sin 2θ) / 2 gives the short formula v ≈ -r ω (sin θ + sin 2θ / 2n), which is approximate and is labelled so wherever it is shown `[Memory]`. The rubbing speed at a pin of radius ρ joining links i and j is ρ |ωi - ωj|, because the surfaces slide at the pin with that relative angular speed `[Memory]`.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** In-line slider-crank, crank r, rod l, n = l / r, crank angle θ from the extended stop (crank and rod in one line, slider farthest from the crank shaft; KV6), piston position x from the crank shaft.

- x = r cos θ + √(l² - r² sin² θ).
- Piston velocity (negative is toward the crank shaft): v = -r ω [sin θ + sin θ cos θ / √(n² - sin² θ)].
- Rod angular velocity: ω3 = -ω cos θ / √(n² - sin² θ).
- Short formula `[Memory]`: v ≈ -r ω (sin θ + sin 2θ / 2n). Its largest error over a turn is 0.40 percent of r ω for n = 3.5.
- Rubbing speed at a pin of radius ρ joining links i and j: ρ |ωi - ωj|.

The three closed forms agree with the loop solution to 7 x 10⁻¹⁶ over a turn `[Derived]`.

**Preset and reference numbers.** Slider-crank rig, the linkage of the Chapter 1 engine of station 4: crank 40, rod 140 mm (n = 3.5), in line, start at 60° (`topics/M04-*/station.ts`). Declared speed 100 rad/s `[New]` (about 955 rev/min).

| Crank angle | Piston position (mm) | Piston speed (m/s) | Rod ω3 (rad/s) |
|---|---|---|---|
| 0° (extended stop) | 180.0 | 0.00 | -28.57 |
| 30° | 173.2 | 2.50 | -25.00 |
| 45° | 165.4 | 3.41 | -20.63 |
| 60° (start) | 155.6 | 3.97 | -14.74 |
| 90° | 134.2 | 4.00 | 0.00 |
| 120° | 115.6 | 2.95 | +14.74 |
| 180° (folded stop) | 100.0 | 0.00 | +28.57 |

The crank pin moves at 4.00 m/s throughout. Greatest piston speed, and where:

| Crank | Greatest piston speed (m/s) | As a multiple of the pin's speed | Crank angle | Angle between crank and rod there | Piston's place in the stroke, from the extended stop |
|---|---|---|---|---|---|
| 30 mm | 3.07 | 1.02 | 78.40° | 89.48° | 45.1 % |
| 40 mm | 4.16 | 1.04 | 75.14° | 88.83° | 44.0 % |
| 50 mm | 5.31 | 1.06 | 72.26° | 87.85° | 43.1 % |

At the quarter turn the piston's speed equals the pin's speed exactly and the rod is not turning (ω3 = 0). At 200 rad/s with the 40 mm crank the greatest speed is 8.32 m/s at the same angle.

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the engine, one question ("Is the piston fastest in the middle?"). Concepts: C1 the three known directions; C2 the triangle; C3 the rod's angular speed and why it is zero at the quarter turn; C4 the formula and the short formula, and when the short one is good enough; C5 rev/min to rad/s; C6 rubbing speed at the crank pin and the piston pin.

Each Concepts block carries its own subtopic ID (K02-C1, K02-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Watch the piston's speed | "Turn the crank and watch the piston's arrow." | Crank pin; Play | "The piston stops at both ends of its stroke. The crank pin never changes speed." | Table; Collect the arrows |
| 2 | Why faster than the pin | "Collect the arrows at the fastest point." | Crank pin, opening at 75°, the fastest point found in station 2.2 (KS9); action button Collect the arrows | "In the triangle the slider's side is longer than the pin's: 4.16 against 4.00 m/s. The pin's side and the rod's side meet at 91°. The slider's side lies opposite this corner, the largest in the triangle, so it is the longest side." | Piston speed = ω x OM, where M is the point where the rod's line meets the line through the crank shaft at right angles to the stroke; OM is longest, 41.6 mm, at 75°. The finding itself (where the fastest point is) belongs to station 2.2 |
| 3 | Build the triangle | "Draw the pin's velocity, then the two lines that fix the piston's." | Construction tools; Compare | "Your triangle gives {measured} m/s. The model gives {exact} m/s." | Steps as text |

Stable IDs: row 1 is K02-A001, row 2 is K02-A002, row 3 is K02-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K02-A001 | LO2 | Crank at the extended stop (0°), paused, declared-speed badge, the speed bar with its 4.00 notch | Done when Play has run once or the crank dragged; no score (X7) | Observation row 1 with model values | Station 2.2 finds the place where the piston is fastest |
| K02-A002 | LO1, LO2 | Crank at 75°, paused (the fastest point found at station 2.2, KS9); arrows of A and the piston shown | Done when "Collect the arrows" has been pressed once; no score; Reset this repeats | Observation row 2 and the OM relation in More | K06 reuses the same crank angle for acceleration |
| K02-A003 | LO1 | Crank at 75°; the construction kit shows the pole and the arrow of A (KC3) | Unmarked; Compare shows the learner's value and the model's; free retry; hint ladder (KF13) | "Your triangle gives {measured} m/s. The model gives {exact} m/s." | Assessment items K02-T1, K02-T2 ask the same build, marked |

### 3.3 Solve

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K02-W1 | worked, intermediate | replaced: new numbers, no source | Station engine, crank at 45°, 1200 rev/min (125.66 rad/s) | Pin 5.03 m/s; piston 4.29 m/s toward the crank shaft; ω3 25.92 rad/s clockwise. Independent derivation: fixture K02-F15 | 2 percent (calculated), 5 percent (measured) |
| K02-W2 | worked, intermediate | replaced: new numbers, no source | Crank 60, rod 240 mm; 60°; 300 rev/min; crank pin 30 mm diameter, piston pin 20 mm diameter | Pin 1.88 m/s; piston 1.84 m/s; ω3 4.02 rad/s clockwise; rubbing speed 0.53 m/s at the crank pin (relative angular speed 35.44 rad/s) and 0.04 m/s at the piston pin. Independent derivation: fixture K02-F16 and K02-F19 | 2 percent (calculated), 5 percent (measured) |
| K02-P1 | practice, intermediate | replaced: new numbers, no source | Crank 50, rod 200 mm; 120°; 40 rad/s | Pin 2.00 m/s; piston 1.51 m/s toward the crank shaft; ω3 5.12 rad/s counter-clockwise. Independent derivation: fixture K02-F17 | 2 percent (calculated), 5 percent (measured) |
| K02-P2 | practice, intermediate | replaced: new numbers, no source | Crank 75, rod 300 mm; 30°; 600 rev/min | Pin 4.71 m/s; piston 2.87 m/s; ω3 13.71 rad/s clockwise. Independent derivation: fixture K02-F18 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: complete the triangle, read ω3. LO2: mark on a crank circle where the piston is fastest; choose the reason. LO3: calculate from rev/min. LO4: one rubbing-speed calculation.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K02-T1 | LO1 | Build and read | Slider-crank, crank 50 mm, rod 200 mm, crank at 35° from the extended stop, 80 rad/s. Build the velocity triangle. Read the piston speed and the sense of the rod's turning. | piston 2.77 m/s toward the crank shaft; rod turning 16.6 rad/s, clockwise | Geometry marked, read values within 5 percent (KC4) | If the piston arrow is not along the stroke line: its direction is fixed by the guide. |
| K02-T2 | LO1 | Build and read | Slider-crank, crank 60 mm, rod 180 mm, crank at 210° from the extended stop, 40 rad/s anticlockwise. Build the triangle and read the piston speed and ω3 with its sense. | piston 0.849 m/s away from the crank shaft (return stroke; the crank was at 150° until 22 December 2026); ω3 11.7 rad/s, anticlockwise | As K02-T1 | Hint ladder: which direction is known at the piston? at the crank pin? |
| K02-T3 | LO2 | Mark on a crank circle | Crank 40 mm, rod 140 mm. Mark on the crank circle the crank angle where the piston is fastest. | 75.14° or 284.86° from the extended stop, within 2° (the quarter turn, 90°, and mid-stroke, 82°, are the two common wrong marks) | Direction within 2° (KC4) | If 90°: at the quarter turn the speeds of slider and pin are equal, and the inward peak has already passed. |
| K02-T4 | LO2 | Choose the reason | Why can the greatest piston speed exceed the crank pin speed? (a) The rod is longer than the crank, so its far end sweeps faster. (b) The tilting rod adds to the pin's motion along the guide. (c) The rod pushes the piston hardest just before the quarter turn. | (b) | One choice | Compare the components along the guide. At 90° the projection is momentarily stationary and the two speeds agree. |
| K02-T5 | LO3 | Calculate | Crank 45 mm, rod 160 mm, crank at 50° from the extended stop, 900 rev/min. Use the formula to find the piston speed. | 94.25 rad/s; piston 3.85 m/s toward the crank shaft (short formula 3.84 m/s, accepted too) | Within 2 percent | If 900 x 0.045 x ...: change rev/min to rad/s first. |
| K02-T6 | LO3 | Calculate | Crank 100 mm, rod 300 mm, crank at 110°, 250 rev/min. Find the piston speed and the rod's angular speed with its sense. | piston 2.16 m/s toward the crank shaft; ω3 3.14 rad/s, counter-clockwise | Within 2 percent | Check the sign of cos θ beyond 90°: the rod turns the other way. |
| K02-T7 | LO4 | Calculate | Crank 55 mm, rod 220 mm, crank at 40°, 480 rev/min. The crank pin is 24 mm in diameter. How fast do the two surfaces rub at the crank pin? | relative angular speed 60 rad/s; rubbing speed 0.72 m/s | Within 2 percent | If only ω2 is used: the rod is turning too; the rubbing is due to the difference. |
| K02-T8 | LO4 | Calculate | Crank 80 mm, rod 280 mm, crank at 125°, 150 rev/min. The piston pin is 18 mm in diameter. How fast do the two surfaces rub at the piston pin? | the piston does not turn, so the relative angular speed is the rod's, 2.65 rad/s; rubbing speed 0.0238 m/s | Within 2 percent | The piston is not turning (ω = 0): the relative speed is the rod's own. |

### 3.5 Summary

Take-away (draft): "The piston's speed is zero at both ends and greatest just before the quarter turn; there it is slightly more than the crank pin's speed." Read-the-arrows item: piston arrows at four crank positions, one impossible.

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
| Piston at a stop | "The slider is still for this instant. It is at the end of its stroke." |
| Rod not turning | "At this crank angle the rod is not turning. The slider and the crank pin move at the same speed." |
| Infeasible angle | "The crank cannot turn to this angle with these links." |
| Singular (KV9) | "At this position the rod is at right angles to the stroke. The speed of the rod cannot be found from the triangle." |
| Invalid length | "Crank from 20 to 120 mm, rod from 40 to 300 mm." |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.2, Strobe bench, slider-crank rail.** Base: first review. From the second review: the three places that look alike (fastest, mid-stroke, crank at 90°) are shown as three places; the flag settles on the model's maximum.

| Element | Content |
|---|---|
| Rig | Crank 40 mm, rod 140 mm, a bronze slider block on a ground rail with an etched millimetre scale; stroke 80 mm. Badge on entry: "Crank: 100 rad/s, steady". While Run plays the badge reads "Slow motion, 1/20 of real speed" (KV5); 955 rev/min is in More. |
| On entry | The rig at rest at the extended stop (crank at 0°, slider farthest from the crank), the crank pin highlighted, the badge "Crank: 100 rad/s, steady", a line etched on the rail at mid-stroke, and under the rail a speed bar with one fixed notch marked "Crank pin 4.00 m/s" (the one comparison value the question needs, KV8) |
| Question | "Where along the stroke does the slider move fastest, and can it ever beat the crank pin?" |
| Guess | At mid-stroke, slower than the pin / At mid-stroke, the same as the pin / Before mid-stroke, faster than the pin |
| The one action | Drag the crank pin, or press Run half turn, from the extended stop (0°) to the folded stop (180°) |
| What appears, in order | 1. Strobe ticks every 0.002 s beside the rail. The widest gap falls before the mid-stroke line. 2. A velocity arrow on the slider and the speed bar under the rail: the bar passes the 4.00 notch with the crank at 61°, reaches 4.16 at 75°, and is back at exactly 4.00 at 90°. 3. A red and white flag locks on the rail where the slider was fastest, 35 mm from the extended stop, short of the mid-stroke line at 40 mm. 4. Three small marks light in turn on the rail: fastest (75°), mid-stroke (82°), crank at 90° |
| Outcome line | "The slider is fastest before the middle of its stroke, at 4.16 m/s, a little faster than the crank pin's 4.00 m/s." |
| Why? (on tap) | "That happens with the crank at 75°. At 90° the rod stops turning for an instant, and the slider and the pin both move at 4.00 m/s." |
| What-if cards | Shorter rod, 100 mm: "Top speed 4.31 m/s, and earlier: crank at 71°. More rod slant, more overshoot." Longer rod, 280 mm: "Top speed 4.04 m/s with the crank at 82°. With a long rod the overshoot almost disappears." Snap to 90°: "The rod is moving without turning. Slider speed = crank pin speed = 4.00 m/s. The slider is 46 mm from the extended stop, already past mid-stroke." |
| Connect | Continue to Experiment: the same mechanism at 75° and at 90°, to build the triangle o, a, b and see why the side for the slider can be longer than the side for the pin |
| What did you learn (draft) | "The slider stops at both ends of its stroke and is fastest before mid-stroke, not at it. There it moves a little faster than the crank pin." |
| Different from the Experiment | The bench finds the place with ticks, a flag and one notch. The Experiment explains it with the triangle |
| Cut first if it must be simpler | The longer-rod card. Keep the shorter rod, which makes the overshoot larger, and Snap to 90° |
| Numbers `[Derived]` | Tick gaps from the extended stop: 1.02, 3.00, 4.79, 6.28, 7.39, 8.07, 8.30, 8.13, 7.62, 6.84, 5.87, 4.80, 3.67, 2.53, 1.38 mm; the widest lies between 30.6 and 38.9 mm of travel. Fastest at 75.14°, 35.18 mm of travel, 4.161 m/s, 4.0 percent above the pin. The slider is faster than the pin from 61.04° to 90°. Mid-stroke at 81.79° (cos θ = r / 2l), 4.127 m/s. At 90°: 45.84 mm, 4.000 m/s, rod not turning. Rod 100 mm: 70.73°, 4.314 m/s. Rod 280 mm: 82.03°, 4.041 m/s. On the screen at 1/20 a turn takes 1.26 s |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K02-F0 | Starter hand-check: r = 0.05, l = 0.15 m, θ = π/2 (90°), ω = 10 rad/s, branch +1 | piston velocity -0.5 m/s, rod angular velocity 0 | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, geometry independent of the preset |
| K02-F1 | Preset r 40, l 140 mm, in line, crank 0°, 100 rad/s | x 180 mm; v_A 4 m/s; piston 0 m/s (at rest); ω3 -28.57 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F2 | Preset r 40, l 140 mm, in line, crank 30°, 100 rad/s | x 173.2 mm; v_A 4 m/s; piston 2.5 m/s toward the crank shaft; ω3 -25 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F3 | Preset r 40, l 140 mm, in line, crank 45°, 100 rad/s | x 165.4 mm; v_A 4 m/s; piston 3.412 m/s toward the crank shaft; ω3 -20.63 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F4 | Preset r 40, l 140 mm, in line, crank 60°, 100 rad/s | x 155.6 mm; v_A 4 m/s; piston 3.975 m/s toward the crank shaft; ω3 -14.74 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F5 | Preset r 40, l 140 mm, in line, crank 90°, 100 rad/s | x 134.2 mm; v_A 4 m/s; piston 4 m/s toward the crank shaft; ω3 0 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F6 | Preset r 40, l 140 mm, in line, crank 120°, 100 rad/s | x 115.6 mm; v_A 4 m/s; piston 2.953 m/s toward the crank shaft; ω3 +14.74 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F7 | Preset r 40, l 140 mm, in line, crank 180°, 100 rad/s | x 100 mm; v_A 4 m/s; piston 0 m/s (at rest); ω3 +28.57 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.2 |
| K02-F8 | Preset, 100 rad/s, greatest piston speed over a turn | 4.161 m/s at 75.14° (1.04 x pin speed); passes 4.00 m/s on the way up at 61.04° | Grid, refinement; `ch02_reference.py` | Peak search, convergence |
| K02-F9 | Preset, 100 rad/s: speed is at least 4.00 m/s between | crank 61.04° and 90° (equal to 4.000 m/s at 90°, rod not turning) | `ch02_reference.py` | Quarter-turn property |
| K02-F10 | Greatest piston speed, r 30, l 140 mm, 100 rad/s (crank 30) | 3.068 m/s at 78.40° | Grid and refinement, `ch02_reference.py` | Plan table 6.2 and station numbers |
| K02-F11 | Greatest piston speed, r 50, l 140 mm, 100 rad/s (crank 50) | 5.313 m/s at 72.26° | Grid and refinement, `ch02_reference.py` | Plan table 6.2 and station numbers |
| K02-F12 | Greatest piston speed, r 40, l 100 mm, 100 rad/s (rod 100) | 4.314 m/s at 70.73° | Grid and refinement, `ch02_reference.py` | Plan table 6.2 and station numbers |
| K02-F13 | Greatest piston speed, r 40, l 280 mm, 100 rad/s (rod 280) | 4.041 m/s at 82.03° | Grid and refinement, `ch02_reference.py` | Plan table 6.2 and station numbers |
| K02-F14 | Greatest piston speed, r 40, l 140 mm, 200 rad/s (200 rad/s) | 8.322 m/s at 75.14° | Grid and refinement, `ch02_reference.py` | Plan table 6.2 and station numbers |
| K02-F15 | K02-W1: station engine, 45°, 1200 rev/min | x 165.4 mm; v_A 5.027 m/s; piston 4.288 m/s toward the crank shaft; ω3 -25.92 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K02-F16 | K02-W2: 60/240 mm, 60°, 300 rev/min | x 264.3 mm; v_A 1.885 m/s; piston 1.841 m/s toward the crank shaft; ω3 -4.022 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K02-F17 | K02-P1: 50/200 mm, 120°, 40 rad/s | x 170.3 mm; v_A 2 m/s; piston 1.51 m/s toward the crank shaft; ω3 +5.121 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K02-F18 | K02-P2: 75/300 mm, 30°, 600 rev/min | x 362.6 mm; v_A 4.712 m/s; piston 2.87 m/s toward the crank shaft; ω3 -13.71 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K02-F19 | K02-W2 rubbing speeds: crank pin radius 15 mm, piston pin radius 10 mm | crank pin: relative angular speed 35.44 rad/s, 0.5316 m/s; piston pin: relative angular speed 4.022 rad/s, 0.04022 m/s | ρ \|ωi - ωj\|, `ch02_reference.py` | Rubbing speed (LO4) |
| K02-F20 | Short formula against exact, n = 3.5, over a turn | largest difference 0.40 percent of r ω | Grid of 7200 positions, `ch02_reference.py` | Exact and approximate agreement within the declared range |
| K02-F21 | r 60, l 50 mm, crank 90° | status `infeasible` (l < r sin θ: no pose) | l² - r² sin² θ < 0, `ch02_reference.py`; M04 reports `infeasible` `[Repo]` | Boundary (outside the offered l > r) |
| K02-F22 | r 60, l 50 mm, crank exactly arcsin(l / r) = arcsin(5/6), about 56.4427° (l = r sin θ; the rounded angle is just outside and gives `infeasible`) | status `singular` (rod at right angles to the stroke line, loop determinant zero); arrows of the rod hidden; one sentence | Determinant zero, `ch02_reference.py` | Singular (outside the offered l > r) |
| K02-F23 | r 10 mm (below the M04 range) | status `invalid-input`; sentence names the range 20 to 120 mm | M04 `validateInput` `[Repo]` | Invalid input and recovery |

Coverage: ordinary source-style cases K02-F15 to K02-F18 (new numbers) and K02-F1 to K02-F7; nominal K02-F0; limit and zero: the stops K02-F1 and K02-F7, the quarter turn K02-F5; invalid: K02-F23, K02-F21; singular and event: K02-F22; symmetry or property: speed zero at 0° and 180°, ω3 zero at 90° and 270°, speed equals the pin speed at 90° (K02-F9); grid convergence: K02-F8, K02-F10 to K02-F14; exact and approximate agreement within the declared range: K02-F20.

### 5.2 Properties, browser scenarios, open items of the plan

Fixtures as tabled. Properties: piston speed zero at 0° and 180°; ω3 zero at 90° and 270°; closed form equals loop solution. Open: FK-1, FK-4, FK-5 (pin sizes for rubbing speed are new numbers).

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the stops, the quarter turn and the infeasible case). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K02-A002, K02-A003; Concepts C1, C2 | K02-T1, K02-T2 | K02-F1 to K02-F7 |
| LO2 | K02-A001, K02-A002; station 2.2 (K02-S2.2) | K02-T3, K02-T4 | K02-F8, K02-F9, K02-F10 to K02-F14 |
| LO3 | Concepts C4, C5; Solve K02-W1, K02-W2, K02-P1, K02-P2 | K02-T5, K02-T6 | K02-F15 to K02-F18, K02-F20 |
| LO4 | Concepts C6; Solve K02-W2 | K02-T7, K02-T8 | K02-F19 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. LO3 and LO4 are calculation objectives and have no Experiment task; they are taught in Concepts and Solve and assessed in K02-T5 to K02-T8. Slice c may add a More row to K02-A003 that shows the formula next to the triangle value; no number changes.
2. LO4 rests on pin diameters (30 mm and 20 mm in K02-W2; 24 mm and 18 mm in K02-T7 and K02-T8) that are new numbers: FK-5.
3. K02-T5 accepts the short formula's value as well as the exact one because they differ by less than 2 percent here; if faculty want the exact value only, the tolerance changes (FK-10).
4. The offset slider-crank (e not zero) is in the M04 domain but is not taught here; K06 and K04 also use e = 0.

## 6. Implementation and readiness

### Lesson review corrections · 22 December 2026 (draft)

An independent lesson review of the draft was worked through. No keyed answer was wrong. Feedback now gives the slip written for the item, the answer or the option chosen; the general sentence is used only where an item has no slip. Each wrong option of the Summary quiz has its own reply. "By construction" starts by drawing the linkage to scale. "By the equations" shows every angle, component equation and elimination, each worked from the figures printed before it. The learner text uses "anticlockwise" throughout and writes a relative velocity as v_BA, read "the velocity of B relative to A". Tests: `tests/scaffold/kinematics-wrong-methods.test.ts` (a known wrong method is refused for every number asked), `tests/scaffold/kinematics-printed-arithmetic.test.ts` (every printed sum) and `tests/scaffold/kinematics-quiz-feedback.test.ts`. All wording stays draft `[New]` with no faculty review.

Changes to this topic: the sentence of activity 2 gave a wrong reason. The right angle between crank and rod does not make the rod's side short; it makes the slider's side lie opposite the largest corner (at 75° the sides are 4.00, 1.08 and 4.16 m/s, and the corner is 91°). The recap now says where the slider is faster than the pin: about 61° to 90°, and again on the return. K02-T2 is at 210°, the first direction question whose answer is away from the shaft. Every problem states the extended stop and, where a sign or direction is marked, the sense of the crank. The three options of K02-T4 are real slips of about equal length. K02-W1 also works the short formula.

Proposed additions, awaiting faculty (draft, not built): naming Klein's construction beside the OM line that activity 2 shows under More.

### Current preview candidate · 20 December 2026

K02-T3 accepts a pointer mark or typed angle on either stroke. The same analytic stationary angle as K06 resolves rounding at the speed maximum. T4 attributes the increase to the axial projection of the inclined rod. The piston and pin speeds agree at 90°.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T1, T2, T5, T6. For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; the outputs equal a direct model call bit for bit. `sliderCrankVelocityRun` (model `slider-crank-velocity`) takes the crank, the rod and the signed crank speed in SI units. The crank angle is the query coordinate. A rod no longer than the crank gives an `event-limited` run with its reachable angles; its queries answer `infeasible` or `singular` (K02-F21, K02-F22). The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. The recorded search settings are the ones `peakPistonSpeed` uses: 3600 crank positions per turn (half a turn is searched), golden section down to 1e-14 rad with a cap of 200 steps that never takes effect, then the analytic angle of `stationaryAngle` in place of the refined one when it lies in the best grid step. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (M04), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Open for the Chapter 2 corrections, no code changed.** For a rod longer than the crank by one part in 10^10 or less, at crank angle 90°, K02 answers `singular` where the K04 engine answers `infeasible`.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Status words · 22 December 2026 (draft)

Working decision of the coordinating agent under the owner's standing delegation of 22 December 2026, **provisional until ratified**. It approves no gate, release or specification.

Inside the ranges of table 2.2 a pose that cannot be assembled is `infeasible`, and a pose with the rod at right angles to the stroke is `singular`. The early refusal of l ≤ r is removed, so K02-F21 and K02-F22 now hold as tabled. The search for the greatest speed over a turn refuses l ≤ r, because no full turn exists. The learner is still offered only l > r. No value changed for l > r. The model version is 0.2.0, because a status changed and `reachOf` was added.

### Words · 22 December 2026 (draft)

Working decision of the coordinating agent under the owner's standing delegation of 22 December 2026, **provisional until ratified**. It approves no gate, release or specification.

**Sentence limit.** No learner sentence of the lesson, the problems, the items or the station is longer than 25 words; one test holds this limit (`tests/content.test.ts`).

**Stopped, not applied: the names of the two dead centres.** The working decision asks for "top dead centre" (extended stop) and "bottom dead centre" (folded stop), once in Concepts and once in the glossary. The chapter SSOT section 3 (the slider-crank convention, and KF11) says that no textbook name is printed until faculty confirm it (FK-7, FK-15). The chapter SSOT governs, so the names are not in the learner text. Proposed sentence for Concepts C3, once allowed: "Measure θ from the extended stop (top dead centre). The folded stop (bottom dead centre) is at 180°."

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files, when the owner approves a build** (none exists; nothing is created now): `topic.ts`, `lesson.ts`, `model.ts` (closed-form velocity layer over the M04 import), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json` cut from `reference/ch02_reference_output.txt`, `tests/model.test.ts`. Model dependencies and public API: Consumes M04 `queryAt` (public API, positions only; in-line case e = 0). Owns the slider-crank velocity equations. Consumed by K04 (tests only), K06 and, as cross-check, K03. The graph is acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | BLOCKED | Not executed. The fixtures of 5.1 are the contract for `tests/reference.json` |
| Integrated browser/UX/accessibility | BLOCKED | Not executed; nothing built |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no build go-ahead exists for Chapter 2 (chapter SSOT section 10) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K02-F0, the sole topic SSOT status and the sign convention. New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 8 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Build change (19 December 2026, Experiment activities 1 to 3, tasks K02-A001 to K02-A003).** Built on the shared kits (arrows, construction, `BuildActivity`, `SliderRig`). Departures and decisions: (1) Form route only for the construction, as in K01 (question for KD-5). (2) Activity 2 collects v_A, v_B and the rod's relative velocity into one triangle by translation (KV4, 600 ms; instant under reduced motion). (3) Activity 3 builds the velocity triangle from the learner's choices; the model supplies only the comparison (KC4). (4) The rig is shared with K06 and K04 (`src/shared/kinematics/SliderRig.tsx`). (5) Observation sentences are limited to 20 words each (KF3) and are tested. Checks: unit tests (model 31, view, build 15), e2e 12, axe by hand. Not built: Concepts, Solve, Assessment, Summary; marked items; pointer drawing.

**Written sections change (19 December 2026, Solve and Assessment, tasks K02-W1 to K02-T8).** Built on `src/shared/learning` (marking in `grade.ts`, pages in `Learning.tsx`) with this topic's `content.ts`. Every answer the learner is marked against is computed from this topic's model, and `tests/content.test.ts` compares each one with the value printed in 3.3 and 3.4 (all matched on the first run). Departures and decisions: (1) Marking follows KC4: a calculated answer within 2 percent, a drawn or read answer within 5 percent, an angle on a circle within 2 degrees; the printed digit is always accepted. (2) Worked examples show two methods (construction, equations) one step at a time, and the answers on request; practice problems and items give a hint on request and the common slip of the SSOT after a wrong answer. (3) Items that ask the learner to build or mark a drawing (K02-T1, K02-T2, K02-T3) are answered here by entering the numbers read from a drawing made on paper or worked out, because the construction tool is bound to the Experiment's own rigs; the page says so. (4) Nothing is saved: a reload starts again, and the count of right answers is for the visit only. (5) Item wording and the multiple-choice options are draft [New] and have had no faculty review; where the SSOT gave an item a free-form answer (for example K04-T4, which centres are found by inspection), it is asked as choices. (6) Concepts, Introduction and Summary are still not written.
