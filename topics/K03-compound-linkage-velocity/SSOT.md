# K03 — Compound linkage velocity

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K03. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.3, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K03 Compound linkage velocity; family Kinematics (Chapter 2); station 2.3 of the Plant visit |
| Prerequisites | M05, K01 and K02. The starter listed K01 and K02; the plan adds M05 because the model and the preset are M05's (exact API edge: `cslRun` and `cslPose`) |
| Model-owner dependencies | Consumes M05 `cslRun` and `cslPose` (public API; positions and the reversal events). Owns the slotted-lever velocity equations. Consumed by K07 (through K05 for the method, and for the pose) and, as cross-check, by K04 (tests only). Acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority N/R2 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections; authored subtopics K03-C1, K03-C2, ... for the Concepts blocks listed in 3.1; tasks K03-A001 to K03-A003; problems as named in 3.3; items K03-T1 to K03-T6; fixtures K03-F0 onward; station K03-S2.3 |

Plan note on identity: Prerequisites M05, K01, K02. Owns slotted-lever velocity (KM1). Planned on the shaper drive only (finding G-07).

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | Carry velocity through a six-link mechanism in the right order: start at the driving link, and move on only to a point whose velocity can be fixed by two known directions | K03-A002; Concepts C1, C4 | K03-T1, K03-T2 | K03-F11 to K03-F14, K03-F20 |
| LO2 | At a block sliding in a slot, split the pin's velocity into a part along the slot (sliding) and a part across it (which turns the slotted link) | K03-A001; Concepts C2, C3 | K03-T3, K03-T4 | K03-F1 to K03-F7, K03-F15, K03-F16 |
| LO3 | Find the ram's velocity at a given crank angle and compare the greatest cutting and return speeds | K03-A003; Concepts C5; station 2.3 (K03-S2.3) | K03-T5, K03-T6 | K03-F8 to K03-F10 |

Excluded content, and why: Force and cutting load (master PV14, rule KS4). Acceleration (K07). A pin-jointed six-bar, toggle or four-bar-with-slider (the starter named them; finding G-07 plans the shaper drive only; FK-3 asks whether the notes need them). The Whitworth mechanism (M05 owns it).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The crank and slotted lever that drives the ram of a shaper: a steady crank, a cutting stroke and a quicker return. |
| Driving question | "The return is quicker. How much faster does the tool actually go?" |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | Carrying velocity through a chain of links one joint at a time, and splitting a sliding joint's velocity into along-and-across parts, carries to every compound mechanism and to K07 (the same split gives the Coriolis part). |

Likely misconceptions (draft, `[Memory]`):

(a) A steady crank gives the same ram speed in both strokes. (b) The block's sliding speed is the lever's speed. (c) The ratio of times is the ratio of top speeds.

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K03 velocity layer, version 0.2 draft (0.2.0 since 22 December 2026: a reversed motor is accepted); owner K03; exact (closed form). Dependencies: Consumes M05 `cslRun` and `cslPose` (public API; positions and the reversal events). Owns the slotted-lever velocity equations. Consumed by K07 (through K05 for the method, and for the pose) and, as cross-check, by K04 (tests only). Acyclic (KM1). |
| Geometry | Frame of the M05 model: lever pivot O at the origin, crank centre C = (0, d), crank pin B = C + r (cos θ, sin θ), e the unit vector from O to B, t = k x e. The lever carries the rod pin P at distance L from O along OB; the rod PR joins P to the ram pin R on the line y = L (right-hand assembly). Negative ram velocity is the cutting direction of the M05 model. Reversal angles: the two crank angles at which the lever turns round (sin θ = -r/d). |
| Assumptions | Rigid links, ideal pins and a frictionless sliding block, planar motion, steady crank speed declared (KV5), no clearance. Force and mass omitted. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact. |
| Outputs | Pin speed (m/s); sliding speed along the slot and speed across the slot (m/s, direction in words); lever angular velocity ω_L (rad/s, sense in words); lever-top velocity (m/s); ram velocity (m/s, cutting or return in words); rod angular velocity (rad/s); greatest cutting and return speeds (m/s); ratio of top speeds; status in {valid, infeasible, invalid-input}. |
| Method | Closed form (KM2): polar resolution of the crank-pin velocity along and across the slot, then the rod loop (2 x 2 solve). Peaks over a turn: grid of 3600 positions, golden-section refinement, at most 200 iterations, once per case, cached. No numerical differentiation or stepping in the application. |
| Boundary | OB is never zero because d > r, so there is no singular position `[Derived]`. The rod loop has no `infeasible` angle for the offered cases (L - P_y is smaller than the rod length); M05 reports `infeasible` otherwise. `invalid-input` outside the M05 domain, with its message; the size of ω is checked, and its sign is the sense of the crank. With the motor reversed every velocity changes sign and no position moves (K03-F19). At the two reversal angles (210° and 330° for the preset) the lever angular velocity and the ram velocity are exactly zero. Zero speed: all outputs zero. Discontinuity: none. The sign of the ram velocity changes only at the reversal angles. |
| Sampling | Query coordinate θ in [0, 2π], 0 and 2π included and identical. Every shown value is an exact closed-form query. Plot and table step 1°; export step 1°; the two hold marks of the station sit at the greatest speed of each stroke. Peak search convergence: grid 3600 against 36000. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| d | Distance from the lever pivot O to the crank centre C | m (mm shown) | 0.02 to 0.50 inclusive (M05 `DOMAIN.d`) `[Repo]` | 1 mm | 200 mm |
| r | Crank radius | m (mm shown) | 0 or 0.01 d to 0.8 d, and at most 0.40 (M05 `DOMAIN.r` and the ratio rule) `[Repo]`; K03 offers r < d only | 1 mm | 100 mm |
| L | Distance from O to the rod pin P on the lever | m (mm shown) | 0.02 to 0.30 (M05 `DOMAIN.L`) `[Repo]` | 1 mm | 180 mm |
| rod | Rod length PR | m (mm shown) | 1.1 L to 3 L, within 0.022 to 0.90 (M05) `[Repo]` | 1 mm | 270 mm |
| θ | Crank angle of the M05 frame (crank pin B = C + r (cos θ, sin θ)) | rad (degrees shown) | 0 to 2π inclusive | 1° in the Experiment, 5° on keys | Experiment activities 1 and 2 at 30°, activity 3 at 90°; station entry at the ram reversal, 330° |
| ω | Crank angular speed, steady | rad/s (rev/min in More) | π/3 to 4π inclusive (M05 `DOMAIN.omega`) `[Repo]`; the range is for the size of ω. The learner path uses sign + only; a negative ω is the reversed motor, a what-if | preset values only | +π rad/s (30 rev/min) |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

With O as origin the crank pin is B = (r cos θ, d + r sin θ), at distance ρ = OB from O. Its velocity v_B = r ω (-sin θ, cos θ) is that of a point on a link turning about C. The block at B slides in the slot along e and the slotted lever turns with the slot; resolve v_B along e (the sliding speed s = v_B · e) and along t = k x e (the across-slot part v_B · t). Only the across-slot part moves the lever: v_B · t = ρ ω_L, so ω_L = (v_B · t) / ρ. With ρ² = d² + r² + 2 d r sin θ and v_B · t = ω r (r + d sin θ) / ρ this gives ω_L = ω r (r + d sin θ) / ρ². The rod pin P at distance L along the slot moves at right angles to the slot: v_P = L ω_L t. The ram pin R is on a horizontal guide, so v_R is horizontal; rod PR is rigid: v_R = v_P + ω_rod k x r_RP, a 2 x 2 system for v_R and ω_rod. At mid-cut (B farthest from O, ρ = d + r, sin θ = 1) ω_L = ω r / (d + r); at mid-return (ρ = d - r, sin θ = -1) ω_L = -ω r / (d - r). `[Memory]` for the teaching order; the algebra was checked by two methods.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** Frame of the M05 model: lever pivot O at the origin, crank centre C at (0, d), crank pin B = C + r (cos θ, sin θ), unit vector e from O to B, t = k x e.

- Pin velocity v_B = r ω (-sin θ, cos θ).
- Sliding speed along the slot: s = v_B · e. Across the slot: v_B · t. Lever angular velocity: ω_L = (v_B · t) / OB = ω r (r + d sin θ) / (d² + r² + 2 d r sin θ).
- Rod pin P (distance L from O): v_P = L ω_L, at right angles to the lever.
- Rod and ram: v_R (along the guide) = v_P + ω_rod k x r_RP.
- At mid-cut (pin farthest from O) ω_L = ω r / (d + r); at mid-return ω_L = -ω r / (d - r).

The closed form for ω_L agrees with the loop solution to 7 x 10⁻¹⁶ `[Derived]`. OB is never zero because d > r, so no singular position exists.

**Preset and reference numbers.** Shaper of station 5: d 200, r 100, L 180, rod 270 mm, 30 rev/min (π rad/s), the Chapter 1 start case (`topics/M05-*/plantStore.ts:20`). Pin speed 0.31 m/s throughout. Negative ram velocity is the cutting direction of the M05 model.

| Crank angle (M05 frame) | Along the slot (m/s) | Across the slot (m/s) | Lever ω_L (rad/s) | Ram velocity (m/s) |
|---|---|---|---|---|
| 0° | +0.28 | +0.14 | +0.63 | -0.10 |
| 30° | +0.21 | +0.24 | +0.90 | -0.15 |
| 90° (mid-cut) | 0.00 | +0.31 | +1.05 | -0.19 |
| 150° | -0.21 | +0.24 | +0.90 | -0.15 |
| 210° (end of cut) | -0.31 | 0.00 | 0.00 | 0.00 |
| 270° (mid-return) | 0.00 | -0.31 | -3.14 | +0.57 |
| 330° (end of return) | +0.31 | 0.00 | 0.00 | 0.00 |

| Crank | Top cutting speed (m/s) | Top return speed (m/s) | Ratio of top speeds, (d + r)/(d - r) | Ratio of times | Mean cutting, mean return (m/s, three decimals) |
|---|---|---|---|---|---|
| 80 mm | 0.16 | 0.38 | 2.33 | 1.71 | 0.114, 0.195 |
| 100 mm | 0.19 | 0.57 | 3.00 | 2.00 | 0.135, 0.270 |
| 120 mm | 0.21 | 0.85 | 4.00 | 2.39 | 0.153, 0.366 |

In this model both top speeds fall exactly where the lever is upright (90° and 270°). That is close to mid-stroke but not at it: for the preset the ram pin is then 270.00 mm from the lever pivot line, and the middle of its travel is at 268.92 mm. (Corrected 22 December 2026; the sentence said "exactly at mid-stroke".)

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the shaper; "The return is quicker. How much faster does the tool actually go?" Concepts: C1 the order of work through a chain of links; C2 the sliding block: along and across; C3 the same lever, a longer radius: from the pin to the rod pin P; C4 the rod and the ram; C5 mean speed against top speed.

Each Concepts block carries its own subtopic ID (K03-C1, K03-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Split the pin's speed | "Turn the crank and watch the pin's arrow split in two." | Crank pin; Play | "Only the part across the slot turns the lever. Where the pin moves straight along the slot, the lever stops." | Table; ω_L = across-slot speed / OB |
| 2 | Pass it on | "Press Next link to follow the speed to the ram." | Crank pin; action button Next link (three presses: lever point, rod pin P, ram) | "The ram moves at {v} m/s." | The four relations of heading 4 |
| 3 | Cut and return | "Press Play and watch one full turn." | Play; two hold marks on the ram, one per stroke | "Top speed on the cut 0.19 m/s, on the return 0.57 m/s: three times as fast. The return takes half the time." | (d + r)/(d - r); time ratio from M05 |

Stable IDs: row 1 is K03-A001, row 2 is K03-A002, row 3 is K03-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K03-A001 | LO2 | Crank at 30°, paused, declared-speed badge shown; the pin arrow and the slot line drawn | Done when Play has run once or the crank dragged; no score (X7) | Observation row 1 with model values | K07 splits the acceleration the same way |
| K03-A002 | LO1 | Crank at 30°, paused; only the pin arrow shown | Done when "Next link" has been pressed three times (lever point, rod pin P, ram); no score; Reset this repeats | "The ram moves at {v} m/s." | The order of work is the same for any chain of links |
| K03-A003 | LO3 | Crank at 90° (mid-cut), paused; the ram with two hold marks | Done when Play has run one full turn; no score | Observation row 3 with model values | Assessment items K03-T5, K03-T6 |

### 3.3 Solve

All four sets lie inside the M05 model's stated domain (r/d between 0.01 and 0.8, rod between 1.1 and 3 times L, L at most 300 mm) `[Repo]`.

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K03-W1 | worked, intermediate | replaced: new numbers, no source | Station shaper, crank at 120°, 30 rev/min | Along the slot 0.11 m/s toward O; across 0.30 m/s; ω_L 1.01 rad/s; ram 0.18 m/s; ω_rod 0.12 rad/s. Independent derivation: fixture K03-F11 | 2 percent (calculated), 5 percent (measured) |
| K03-W2 | worked, intermediate | replaced: new numbers, no source | d 240, r 90, L 300, rod 400 mm; 45°; 40 rev/min | Pin 0.38; along +0.21; across 0.32 m/s; ω_L 1.02 rad/s; ram 0.30 m/s. Independent derivation: fixture K03-F12 | 2 percent (calculated), 5 percent (measured) |
| K03-P1 | practice, intermediate | replaced: new numbers, no source | d 260, r 110, L 280, rod 400 mm; 230°; 4 rad/s | Pin 0.44; along -0.39; across -0.21 m/s; ω_L -1.09 rad/s; ram 0.29 m/s. Independent derivation: fixture K03-F13 | 2 percent (calculated), 5 percent (measured) |
| K03-P2 | practice, intermediate | replaced: new numbers, no source | d 160, r 60, L 220, rod 320 mm; 315°; 60 rev/min | Pin 0.38; along +0.34; across -0.16 m/s; ω_L -1.28 rad/s; ram 0.26 m/s. Independent derivation: fixture K03-F20 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: put four construction steps in order. LO2: given the pin's arrow and the slot, mark the two parts. LO3: calculate ω_L at mid-cut and mid-return and the ratio.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K03-T1 | LO1 | Put in order | To find the ram's velocity from the crank pin's velocity you do four things: (a) fix the ram's velocity from the rod pin P's arrow and the rod's direction; (b) draw the crank pin's arrow; (c) find the rod pin P's arrow; (d) split the crank pin's arrow along and across the slot. Put them in order. | (b), (d), (c), (a) | Order exactly right; one point per placed step | If (c) before (d): the lever's turning comes from the across-slot part only. |
| K03-T2 | LO1 | Choose the next point | You know the crank pin's velocity, the slot's direction and the lever pivot. Which point can you do next? (a) The ram. (b) The rod pin P. (c) The rod's middle. | (b) the rod pin P: its direction is at right angles to the lever and its size follows from the lever's turning | One choice | The ram needs the rod pin P first; the rod's middle needs the rod's ends. |
| K03-T3 | LO2 | Split an arrow | Shaper: d 220, r 80, L 200, rod 300 mm; crank at 50°; 40 rev/min. Split the pin's arrow into the part along the slot and the part across it. Give both sizes with directions, and the lever's angular speed. | pin 0.335 m/s; along the slot 0.166 m/s away from O; across 0.291 m/s; ω_L 1.02 rad/s, anticlockwise | Direction within 2°, sizes within 5 percent when measured, 2 percent calculated | If the two parts do not add to the pin's arrow: they are at right angles; check with Pythagoras. |
| K03-T4 | LO2 | Split an arrow | Shaper: d 180, r 90, L 160, rod 240 mm; crank at 250°; 3 rad/s. Split the pin's arrow along and across the slot and give ω_L with its sense. | pin 0.27 m/s; along the slot 0.166 m/s toward O; across 0.213 m/s; ω_L 2.13 rad/s, clockwise | As K03-T3 | The lever turns with the part across the slot. The pin is always above the lever pivot, so a part pointing right turns the lever clockwise, which is negative. |
| K03-T5 | LO3 | Calculate | Shaper: d 240, r 80 mm, 40 rev/min. Find the lever's angular speed at mid-cut and at mid-return, and say how many times faster the lever turns on the return. | mid-cut ω_L = ω r / (d + r) = 1.05 rad/s; mid-return ω r / (d - r) = 2.09 rad/s in the opposite sense (sizes are asked, without a sign); ratio (d + r) / (d - r) = 2 | Within 2 percent | If the ratio is 1: the pin is farther from O at mid-cut, so the same crank speed turns the lever more slowly there. |
| K03-T6 | LO3 | Calculate and compare | Shaper: d 250, r 100, L 240, rod 360 mm; 30 rev/min. Read the signed velocity trace and compare magnitudes. what are the greatest ram speeds on the cutting stroke and on the return, and how many times faster is the return? | cutting 0.215 m/s, return 0.503 m/s, ratio 2.33 (equal to (d + r)/(d - r) = 2.33: the greatest speeds are at 90° and 270°, where the rod is not turning) | Within 2 percent | The ratio of the times is not the ratio of the top speeds. |

### 3.5 Summary

Take-away (draft): "Work through a machine one joint at a time. A sliding joint passes on only the part of the velocity that is across the slot." Read-the-arrows item: four splits of one pin arrow, one correct.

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
| Lever at rest (reversal) | "The lever is still for this instant. The pin is moving straight along the slot." |
| Pin moving along the slot | "The pin slides along the slot and does not turn the lever." |
| Infeasible angle | "The crank cannot turn to this angle with these links." |
| Invalid value | M05's message for the field, in the learner's units. |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.3, Strobe bench, crank and slotted lever.** Base: first review. From the second review: the crank's turn painted as two arcs, and the rule that "speed ratio" is never said without saying which.

| Element | Content |
|---|---|
| Rig | A crank and slotted lever with a horizontal ram on a top rail. Pivots 200 mm apart, the lever pivot O below the crank centre C. Crank 100 mm with a bronze block on its pin. The slotted bar is 340 mm long with its slot milled from 80 to 320 mm from O, because the block travels from 100 to 300 mm from O. The rod pin P is on a boss in the rear plane, 180 mm from O, so the block passes it; rod 270 mm; ram guide 180 mm above O (KV6, FK-12). An etched ruler along the lever reads the block's distance from O. A ring round the crank. 30 rev/min, shown in real time |
| On entry | The rig at rest with the ram at one end of its stroke (the lever touching the crank circle as a tangent; block 173 mm from O on the etched ruler), the badge "Crank: 30 rev/min, steady" |
| Question | "The crank turns at one steady speed. Does the ram come back faster than it goes out, and how many times faster?" |
| Guess | The same speed / Top speed 2 times / Top speed 3 times |
| The one action | Press Run one full cycle, or drag the crank pin once round |
| What appears, in order | 1. Forward stroke: solid ticks above the rail, close together, 16 gaps; the ruler shows the block far from O, up to 300 mm. 2. Return stroke: hollow ticks below the rail, wide apart, 8 gaps over the same 180 mm; the block is close to O, down to 100 mm. 3. The crank ring is painted as the crank goes, in the same two patterns: 240° and 120°. 4. Two markers at the middle of the rail: top forward speed 0.19 m/s, top return speed 0.57 m/s |
| Outcome line | "The return stroke takes half the time of the forward stroke, and its top speed is three times as great." |
| Why? (on tap) | "The forward stroke uses 240° of the crank's turn and the return 120°. Top speeds: 0.19 m/s forward, 0.57 m/s on the return. When the lever stands upright, the block is 300 mm from its pivot in the forward stroke and 100 mm in the return. That is one third as far, so the lever turns three times as fast." |
| What-if cards | Shorter crank, 60 mm: "Return 145°, forward 215°. Top speeds 0.13 and 0.24 m/s: 1.86 times. A shorter crank makes the quick return weaker." Compare the middles: switches between the middle of the forward stroke (block 300 mm from O) and the middle of the return (100 mm). Lever only: hides the rod and the ram: "The lever alone already swings 3 times as fast on the way back: 3.14 against 1.05 rad/s." |
| Connect | Continue to Experiment: the same crank angle, where the pin's velocity is split into a part along the slot and a part across it |
| What did you learn (draft) | "A steady crank does not give a steady ram. The return uses a smaller part of the turn and is faster. There the crank pin passes close to the lever's pivot." |
| Different from the Experiment | The bench compares two whole strokes: time, top speed and the reason. It does not mention the two coincident points at the block; the Experiment does |
| Cut first if it must be simpler | The Lever only card |
| Never said | "Speed ratio" without saying which: the average speeds differ by 2 (0.135 and 0.270 m/s), the top speeds by 3. No "pushes", "leverage" or "moment arm" (KS4) |
| Numbers `[Derived]` | Flash every 1/12 s (15° of crank). The ram reverses with the crank at 210° and 330° (M05 convention). Forward 240°, 1.3333 s; return 120°, 0.6667 s; stroke 180.0 mm. Top speeds 0.1885 and 0.5655 m/s; lever 1.047 and 3.142 rad/s. Crank 60 mm: 214.92° and 145.08°, 1.194 s and 0.806 s, stroke 108.0 mm, top speeds 0.1305 and 0.2424 m/s |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K03-F0 | Starter hand-check: rod r = (0.2, 0) m, v_A = (0.1, 0) m/s, ω = 3 rad/s | v_B = (0.1, 0.6) m/s | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, independent of the preset |
| K03-F1 | Preset 200/100/180/270 mm, crank 0°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot +0.281; across +0.1405 m/s; ω_L +0.6283 rad/s; ram -0.09759 m/s; ω_rod -0.1878 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3 |
| K03-F2 | Preset 200/100/180/270 mm, crank 30°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot +0.2057; across +0.2375 m/s; ω_L +0.8976 rad/s; ram -0.1507 m/s; ω_rod -0.196 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3 |
| K03-F3 | Preset 200/100/180/270 mm, crank 90°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot 0; across +0.3142 m/s; ω_L +1.047 rad/s; ram -0.1885 m/s; ω_rod 0 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3 |
| K03-F4 | Preset 200/100/180/270 mm, crank 150°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot -0.2057; across +0.2375 m/s; ω_L +0.8976 rad/s; ram -0.1546 m/s; ω_rod +0.196 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3 |
| K03-F5 | Preset 200/100/180/270 mm, crank 210°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot -0.3142; across 0 m/s; ω_L 0 rad/s; ram 0 m/s; ω_rod 0 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3; reversal |
| K03-F6 | Preset 200/100/180/270 mm, crank 270°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot 0; across -0.3142 m/s; ω_L -3.142 rad/s; ram +0.5655 m/s; ω_rod 0 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3 |
| K03-F7 | Preset 200/100/180/270 mm, crank 330°, π rad/s (30 rev/min) | pin 0.3142 m/s; along slot +0.3142; across 0 m/s; ω_L 0 rad/s; ram 0 m/s; ω_rod 0 rad/s | `ch02_reference.py` (loop solution against numerical differentiation) | Ordinary case from plan table 6.3; reversal |
| K03-F8 | Top ram speeds, d 200, L 180, rod 270, crank 80, π rad/s | cutting 0.1616 m/s at 90.00°; return 0.377 m/s at 270.00°; ratio 2.333; (d + r)/(d - r) = 2.333 | Grid and refinement, `ch02_reference.py` | Plan table 6.3 (top speeds) |
| K03-F9 | Top ram speeds, d 200, L 180, rod 270, crank 100, π rad/s | cutting 0.1885 m/s at 90.00°; return 0.5655 m/s at 270.00°; ratio 3; (d + r)/(d - r) = 3 | Grid and refinement, `ch02_reference.py` | Plan table 6.3 (top speeds) |
| K03-F10 | Top ram speeds, d 200, L 180, rod 270, crank 120, π rad/s | cutting 0.2121 m/s at 90.00°; return 0.8482 m/s at 270.00°; ratio 4; (d + r)/(d - r) = 4 | Grid and refinement, `ch02_reference.py` | Plan table 6.3 (top speeds) |
| K03-F11 | K03-W1: station shaper, 120°, 30 rev/min | pin 0.3142 m/s; along slot -0.108; across +0.295 m/s; ω_L +1.014 rad/s; ram -0.1801 m/s; ω_rod +0.1162 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K03-F12 | K03-W2: 240/90/300/400 mm, 45°, 40 rev/min | pin 0.377 m/s; along slot +0.2062; across +0.3156 m/s; ω_L +1.017 rad/s; ram -0.2977 m/s; ω_rod -0.1565 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K03-F13 | K03-P1: 260/110/280/400 mm, 230°, 4 rad/s | pin 0.44 m/s; along slot -0.3882; across -0.2071 m/s; ω_L -1.0935 rad/s; ram +0.2898 m/s; ω_rod -0.2861 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |
| K03-F14 | The K03-P2 machine at another angle: 160/60/220/320 mm, 300°, 60 rev/min | pin 0.377 m/s; along slot +0.269; across -0.2641 m/s; ω_L -2.356 rad/s; ram +0.4959 m/s; ω_rod +0.4335 rad/s | `ch02_reference.py` | Model case (KM3); no problem uses it since 22 December 2026 |
| K03-F15 | Preset, crank 37°, π rad/s: split of the pin velocity | along² + across² = 0.098696 against pin speed² = 0.098696 m²/s² | Closed form, `ch02_reference.py` | Property: the split is a rotation of axes |
| K03-F16 | Preset, crank at the two reversal angles 210° and 330° (sin θ = -r/d) | ω_L = 0 and ram velocity = 0 at both (K03-F5, K03-F7); the M05 run reports the same angles | Closed form; M05 `cslRun` `[Repo]` | Event |
| K03-F17 | Preset with ω = 0.5 rad/s (below π/3) | status `invalid-input`, with the M05 range message; the same for -0.5 rad/s | M05 `validateCsl` `[Repo]` | Invalid input and recovery |
| K03-F18 | Preset with r = 180 mm (r/d = 0.9) | status `invalid-input` (M05: "r/d must be 0 or between 0.01 and 0.8") | M05 `validateCsl` `[Repo]` | Invalid cross-field |
| K03-F19 | Preset, crank 30°, ω = -π rad/s (motor reversed) | pin 0.3142 m/s; along slot -0.2057; across -0.2375 m/s; ω_L -0.8976 rad/s; ram +0.1507 m/s; ω_rod +0.196 rad/s | `ch02_reference.py` | Property: every velocity changes sign, sizes unchanged |
| K03-F20 | K03-P2: 160/60/220/320 mm, 315°, 60 rev/min | pin 0.377 m/s; along slot +0.3412; across -0.1603 m/s; ω_L -1.2822 rad/s; ram +0.2614 m/s; ω_rod +0.2995 rad/s | `ch02_reference.py` | Solved problem answer (KM3) |

Coverage: ordinary cases K03-F1 to K03-F7, K03-F11 to K03-F14 and K03-F20 (new numbers); nominal K03-F0; limit and zero: the reversals K03-F5, K03-F7 (zero ω_L and zero ram speed); invalid cross-field: K03-F17, K03-F18; singular: none exists (d > r); event: K03-F16; symmetry or property: K03-F15, K03-F19; grid convergence: K03-F8 to K03-F10; exact and approximate agreement: not applicable.

### 5.2 Properties, browser scenarios, open items of the plan

Fixtures as tabled. Properties: along² + across² = pin speed²; ω_L zero exactly at the two reversal angles the M05 run reports; ram velocity zero there. Open: FK-3 (is a pin-jointed six-bar required by the notes?), X-2 (one turning convention for M05).

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the two reversal angles). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K03-A002; Concepts C1, C4 | K03-T1, K03-T2 | K03-F11 to K03-F14, K03-F20 |
| LO2 | K03-A001; Concepts C2, C3 | K03-T3, K03-T4 | K03-F1 to K03-F7, K03-F15, K03-F16 |
| LO3 | K03-A003; Concepts C5; station 2.3 (K03-S2.3) | K03-T5, K03-T6 | K03-F8 to K03-F10 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. K03 has three objectives, not four; every objective has an Experiment task and two items. Objective LO1 (order of work) is assessed by an ordering item, a form not used elsewhere in the chapter; slice c must give it a keyboard path (U-rules).
2. The plan states the ratio of top speeds as (d + r)/(d - r). Checked: for the ram's own speeds, the greatest cutting and return speeds fall at 90° and 270° (the rod is not turning there), the ram speed equals L ω_L, and the ratio equals (d + r)/(d - r) to the displayed precision in K03-F8 to K03-F10 and in item K03-T6. This is shown for those cases only, not proved for every geometry; the model tests should check it on the offered cases and the station sentence should say "the lever turns three times as fast" or "the ram moves three times as fast" only for cases that were checked.
3. The starter named a six-bar, a toggle and an offset slider; this file plans the shaper drive only (FK-3).

## 6. Implementation and readiness

### Lesson review corrections · 22 December 2026 (draft)

An independent lesson review of the draft was worked through. No keyed answer was wrong. Feedback now gives the slip written for the item, the answer or the option chosen; the general sentence is used only where an item has no slip. Each wrong option of the Summary quiz has its own reply. "By construction" starts by drawing the linkage to scale. "By the equations" shows every angle, component equation and elimination, each worked from the figures printed before it. The learner text uses "anticlockwise" throughout and writes a relative velocity as v_BA, read "the velocity of B relative to A". Tests: `tests/scaffold/kinematics-wrong-methods.test.ts` (a known wrong method is refused for every number asked), `tests/scaffold/kinematics-printed-arithmetic.test.ts` (every printed sum) and `tests/scaffold/kinematics-quiz-feedback.test.ts`. All wording stays draft `[New]` with no faculty review.

Changes to this topic: every problem states its layout (what the crank angle is measured from, the lever pivot directly below the crank centre, the ram line and its side) and gives L as the distance from the lever pivot to the rod pin P (KV6), no longer as "lever 180 mm". LO1 starts at the driving link. K03-T3 and K03-T4 have a board of two arrows, the parts along and across the slot, which is what they ask. K03-T5 asks for sizes without a sign. Play runs in real time, one turn in 2 s, as KV5 says for this rig. Table 4.1 uses the letters O, C and P of the lesson.

The practice problem K03-P2 was moved to another crank angle on the same day; see the working decisions below.

Proposed additions, awaiting faculty (draft, not built): the speed of a general point of the rod from its instantaneous centre I13, and the coincident points of the pin and the lever, which K07 needs.

### Working decisions · 22 December 2026 (provisional until ratified)

Made under the owner's standing delegation of 22 December 2026 (package WP-06 in `docs/decisions/WORKING-DECISIONS.md`). They are provisional until the owner ratifies them. They approve no gate and no release.

- **Reversed motor (K03-F19).** The model checks the size of ω against the M05 range and applies the sign itself. Every velocity changes sign and no position moves. K07 takes the sign from here. `peakRamSpeeds` calls the stroke toward the left "cut" in either sense, so with a reversed motor the two greatest speeds change places. The model API version is 0.2.0, and so run IDs change.
- **K03-F17 stays `invalid-input`.** The test reads the sentence from the M05 model, which owns it.
- **K03-P1 has new lengths and a new angle,** chosen on 22 December 2026. The answers were computed by `ch02_reference.py` first and then compared with the model.
- **K03-P2 is asked at 315°.** At 300° its two parts were within 2 percent of each other, so a swap was accepted. K03-F14 keeps the 300° case as a model fixture; K03-F20 is the new answer.
- **One limit for reading.** Every sentence a learner reads has 25 words or fewer.

### Current preview candidate · 20 December 2026

P is the rod attachment at OP = L. The end of the slotted bar is a different point. T6 supplies the 250/100/240/360 mm trace, with a signed sample for each whole degree. The two peak speeds and the two travel times are different comparisons. Lever-only predictions concern angular speed. Full-precision fixtures are in tests/reference.json.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T3, T4. For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; the outputs equal a direct model call bit for bit. `shaperVelocityRun` (model `shaper-velocity`) takes the centre distance, crank, lever and rod in SI units and the signed crank speed. The crank angle is the query coordinate. A reversed crank is a valid run with its own run ID (K03-F19). The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. The recorded search settings are the ones `peakRamSpeeds` uses: 3600 crank positions per turn, then golden section down to 1e-14 rad with a cap of 200 steps that never takes effect. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (M05), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files, when the owner approves a build** (none exists; nothing is created now): `topic.ts`, `lesson.ts`, `model.ts` (closed-form velocity layer over the M05 import), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json`, `tests/model.test.ts`. The crank grip of the shaper (Chapter 1 audit item) is a Chapter 1 matter and is not part of K03. Model dependencies and public API: Consumes M05 `cslRun` and `cslPose` (public API; positions and the reversal events). Owns the slotted-lever velocity equations. Consumed by K07 (through K05 for the method, and for the pose) and, as cross-check, by K04 (tests only). Acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | BLOCKED | Not executed. The fixtures of 5.1 are the contract for `tests/reference.json` |
| Integrated browser/UX/accessibility | BLOCKED | Not executed; nothing built |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no build go-ahead exists for Chapter 2 (chapter SSOT section 10) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K03-F0, the sole topic SSOT status and the sign convention. New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 6 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Build change (19 December 2026, Experiment activities 1 to 3, tasks K03-A001 to K03-A003; Solve and Assessment, tasks K03-W1 to K03-T6).** Decision: K03 does not wait for the M05 turning convention (audit A-13). K03 uses the chapter's counter-clockwise rule (KV6) in the M05 frame (lever pivot O at the origin, crank centre C above it, crank angle from the line through C parallel to the ram, cutting stroke toward the left); A-13 is a Chapter 1 reconcile of M05's Experiment against its station and does not change a K03 number. Built: (1) `model.ts` is a closed-form velocity layer over the M05 pose (`cslRun`, `cslPose`); its values match the table of 2.4 and fixtures K03-F1 to K03-F14 within the printed digits. (2) Activity 1 splits the pin's arrow into S (along the slot) and T (across it); activity 2 passes the speed on with Next link: the lever point, the rod pin P, the ram; activity 3 runs one turn (Play or drag) and marks the greatest cutting and return speeds once the crank has passed both angles (90 and 270 degrees, within one slider step), then gives the sentence from the model. The two marks fall at the same ram position, so the cut label is drawn above the rail and the return label below it. (3) Activity 1 has its own scale (its longest arrow is the pin's), activities 2 and 3 share the scale of the longest arrow of the cycle (KV2). (4) Solve and Assessment follow the pattern of the other topics (`src/shared/learning`): marking per KC4, answers computed from the model, compared in `tests/content.test.ts` with the SSOT values (all matched on the first run; no SSOT inconsistency found). K03-T1 (put in order) is asked as a choice of four orders; K03-T5 uses the closed form (d + r and d - r) for the lever's speed, which the test checks against the model. Items that ask for a drawing are answered by numbers. (5) Form route only; no pointer drawing. Checks: unit tests (model 11, view 11, content 14), e2e 7 (Experiment) and the shared learning e2e, axe by hand. Not built: Concepts, Introduction, Summary; the station K03-S2.3; marked items. Wording is draft [New] and has had no faculty review.
