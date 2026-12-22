# K07 — Coriolis acceleration

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K07. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.7, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K07 Coriolis acceleration; family Kinematics (Chapter 2); station 2.7 of the Plant visit |
| Prerequisites | K03 and K05. The starter listed K02 and K05; the owner decided on 18 December 2026 (KD-6, 15:47 UTC) that K07 has prerequisites K03 and K05, because the topic builds on the slotted lever of K03 and the acceleration diagram of K05; exact API edge: M05 `cslRun` and `cslPose` through K03 |
| Model-owner dependencies | Consumes K03 (slotted-lever velocity layer, itself over M05 `cslRun` and `cslPose`). Owns the slotted-lever acceleration equations including the Coriolis part, and the plain turning arm. Acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority N/R2 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections; authored subtopics K07-C1, K07-C2, ... for the Concepts blocks listed in 3.1; tasks K07-A001 to K07-A003; problems as named in 3.3; items K07-T1 to K07-T6; fixtures K07-F0 onward; station K07-S2.7 |

Plan note on identity: Prerequisites K03 and K05 (finding G-04; decided, KD-6). Owns slotted-lever acceleration and the plain turning arm (KM1).

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | Say when a Coriolis part exists (a point sliding along a link that is turning) and when it is zero | K07-A001; Concepts C1, C4; station 2.7 (K07-S2.7) | K07-T1, K07-T2 | K07-F6 to K07-F8, K07-F14, K07-F15 |
| LO2 | Give its size, 2 ω s (s is the sliding speed), and its direction: the sliding velocity turned through a quarter turn in the sense of ω `[Memory]` | K07-A001, K07-A002; Concepts C2, C3 | K07-T3, K07-T4 | K07-F0, K07-F1, K07-F13 |
| LO3 | Write the acceleration of a sliding point as four parts and their sum (the slotted link's point: toward the pivot and along its path; the slide's own acceleration along the slot; the Coriolis part across the slot) and complete the acceleration diagram of the crank and slotted lever | K07-A003; Concepts C5, C6; Solve K07-W1, K07-W2, K07-P1 | K07-T5, K07-T6 | K07-F2 to K07-F5, K07-F10 to K07-F12, K07-F16 |

Excluded content, and why: Force (the Coriolis "force" is not taught; the part is an acceleration, master PV14, rule KS4); the Earth's rotation and weather; a six-bar with a sliding joint (K03 excluded it; FK-3); jerk.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The sliding block of the shaper's crank and slotted lever, and a plain turning arm with a block that slides along it. |
| Driving question | "When is there a Coriolis part?" |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | The split of an acceleration into four parts (toward the pivot, along the path, slide, Coriolis) and their sum carries to any sliding joint on a turning link, and the Coriolis part is the first example of an acceleration that depends on two motions at once. |

Likely misconceptions (draft, `[Memory]`):

(a) It appears whenever something rotates. (b) It is a force. (c) It acts along the slot. (d) The 2 has no reason. (e) Reversing a machine reverses it.

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K07 acceleration layer, version 0.2 draft (0.2.0 since 22 December 2026); owner K07; exact (closed form). Dependencies: Consumes K03 (slotted-lever velocity layer, itself over M05 `cslRun` and `cslPose`). Owns the slotted-lever acceleration equations including the Coriolis part, and the plain turning arm. Acyclic (KM1). |
| Geometry | As K03 (M05 frame: lever pivot O at the origin, crank centre C = (0, d), e from O to the pin B, t = k x e, ρ = OB). The Coriolis part is along t. For the plain arm: pivot at the origin, block at distance ρ along e, sliding speed s along e, arm angular velocity ω k. |
| Assumptions | As K03; steady crank speed (declared, KV5); the block slides without friction in the slot; the arm turns at a constant rate in the plain-arm case. Force and mass omitted. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact. |
| Outputs | Coriolis part 2 s ω_L (m/s², size and direction in words), the part toward the pivot, the part along the path, the slide's own acceleration along the slot, lever angular acceleration α_L (rad/s², three significant figures), ram acceleration (m/s²), five-part closure residual (tests only); status in {valid, infeasible, invalid-input}. |
| Method | Closed form (KM2): the five-part expression of 2.4 with the K03 velocity results, then the rod loop for the ram. Peaks of the Coriolis part over a turn: grid of 3600 positions then golden-section refinement (≤ 200 iterations), once per case, cached. No numerical differentiation or stepping in the application. |
| Boundary | Coriolis part exactly zero where s = 0 (90° and 270° for the preset) or ω_L = 0 (the reversal angles 210° and 330°); no singular position exists (d > r). `infeasible` and `invalid-input` as K03. Reversing the crank sense changes s and ω_L together and leaves every acceleration unchanged. For the plain arm the Coriolis part is zero if s = 0 or ω = 0; it changes sign if either changes sign, and not if both do. |
| Sampling | Query coordinate θ in [0, 2π], 0 and 2π included and identical; exact queries only; plot and table step 1°; export step 1°; peak convergence grid 3600 against 36000. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| ω_arm | Angular speed of the plain turning arm (activity 1) | rad/s | finite, \|ω\| ≤ 100 `[New]`; sign = sense | preset values only | +2 rad/s |
| ρ | Distance of the block from the arm's pivot | m | 0.05 to 1.00 `[New]` | preset values only | 0.30 m |
| s | Sliding speed of the block along the arm | m/s | finite, \|s\| ≤ 10 `[New]`; sign + outward | preset values only | +0.50 m/s |
| d, r, L, rod | Shaper dimensions (as K03) | m (mm shown) | M05 `DOMAIN` and ratio rules `[Repo]`: d 0.02 to 0.50, r/d 0 or 0.01 to 0.8, L 0.02 to 0.30, rod 1.1 L to 3 L | 1 mm | 200, 100, 180, 270 mm |
| θ | Crank angle of the M05 frame | rad (degrees shown) | 0 to 2π inclusive | 1° in the Experiment, 5° on keys | 90° at the station entry |
| ω | Crank angular speed, steady | rad/s (rev/min in More) | π/3 to 4π inclusive (M05) `[Repo]`; the sign can be reversed as a what-if | preset values only | +π rad/s (30 rev/min) |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

Write the block's position as ρ e, where e turns with the lever at angular speed ω_L. Then v = ρ̇ e + ρ ω_L t. Differentiating once more, with ė = ω_L t and ṫ = -ω_L e: a = (ρ̈ - ρ ω_L²) e + (ρ α_L + 2 ρ̇ ω_L) t. The last term, 2 ρ̇ ω_L t, is the Coriolis part: one ρ̇ ω_L comes from turning the sliding velocity ρ̇ e with the lever, and one more from the lever carrying the block faster as it moves farther out, ρ̇ ω_L t. Direction: ρ̇ e turned a quarter turn in the sense of ω_L is ρ̇ ω_L t (for ρ̇ > 0 and ω_L > 0 it is t). In the shaper the pin acceleration is known, a_B = -r ω² (cos θ, sin θ), so ρ̈ = a_B · e + ρ ω_L² and α_L = (a_B · t - 2 ρ̇ ω_L) / ρ. The lever top and the ram follow as in K03 with one more differentiation. For a plain arm with ρ̈ = 0 and ω_L = ω steady the acceleration is -ρ ω² e (toward the pivot) plus 2 ω s t. `[Memory]` for the teaching order and the quarter-turn rule (FK-8); the algebra and the closure of the five parts were checked by two methods.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** Frame as K03, with ρ = OB.

- Pin acceleration at steady crank speed: a_B = -r ω² (cos θ, sin θ), size r ω².
- a_B = (ρ'' - ρ ω_L²) e + (ρ α_L + 2 ρ' ω_L) t, where ρ' is the sliding speed s of K03.
- Coriolis part: 2 s ω_L along t. Slide acceleration: ρ'' = a_B · e + ρ ω_L². Lever angular acceleration: α_L = (a_B · t - 2 s ω_L) / ρ.
- The ram's acceleration follows from the lever top and the rod as in K03.
- Plain turning arm (activity 1): a block at radius ρ sliding at s on an arm turning at ω has Coriolis part 2 ω s and a part ω² ρ toward the pivot.

The four parts add up to a_B with a residual at most 2⁻⁴⁸ times the sum of the sizes of the four parts, at every tabled position `[Derived]`. The limit is 32 rounding units (2⁻⁵³ each) of the numbers that are added, so it grows with the speed and the size of the machine. For the preset the sum is at most 4.33 m/s², so the limit is at most 1.5 × 10⁻¹⁴ m/s². Provisional until ratified (22 December 2026).

**Presets and reference numbers.** *Turning arm* `[New]`: arm at 2 rad/s anticlockwise, block 0.3 m out, sliding outward at 0.5 m/s. Coriolis part 2 x 2 x 0.5 = 2.00 m/s²; part toward the pivot 1.20 m/s².

*Shaper*, K03 preset, 30 rev/min; pin acceleration 0.987 m/s² throughout. The sign of the Coriolis part is along t.

| Crank angle | Sliding speed (m/s) | Lever ω_L (rad/s) | Coriolis part (m/s²) | Lever point, toward O | Lever point, along its path | Slide acceleration | Lever α_L (rad/s²) | Ram acceleration (m/s²) |
|---|---|---|---|---|---|---|---|---|
| 0° | +0.28 | +0.63 | +0.353 | 0.0883 | +0.530 | -0.353 | +2.37 | -0.414 |
| 30° | +0.21 | +0.90 | +0.369 | 0.213 | +0.277 | -0.533 | +1.05 | -0.239 |
| 90° (mid-cut) | 0.00 | +1.05 | 0.000 | 0.329 | 0.000 | -0.658 | 0.00 | 0.000 |
| 150° | -0.21 | +0.90 | -0.369 | 0.213 | -0.277 | -0.533 | -1.05 | +0.212 |
| 210° (end of cut) | -0.31 | 0.00 | 0.000 | 0.000 | -0.987 | 0.000 | -5.70 | +0.934 |
| 270° (mid-return) | 0.00 | -3.14 | 0.000 | 0.987 | 0.000 | +1.97 | 0.00 | 0.000 |
| 330° (end of return) | +0.31 | 0.00 | 0.000 | 0.000 | +0.987 | 0.000 | +5.70 | -0.842 |

Over one turn the Coriolis part is zero at 90°, 210°, 270° and 330°. Its extremes are 0.391 m/s² (at 16.20° and 163.80°, on the cutting side) and 0.862 m/s² (at 248.65° and 291.35°, on the return side). At 60 rev/min the larger extreme is 3.45 m/s². With the motor reversed, at the same crank position, the sliding speed and the lever's angular speed both change sign and the Coriolis part, the ram's acceleration and every other acceleration are unchanged (checked at 30° and 300°).

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the shaper's sliding block; "When is there a Coriolis part?", with one sentence that says what the Coriolis part is Concepts: C1 two motions at once: carried round and sliding along; C2 the Coriolis part, size and direction rule; C3 where the 2 comes from, in two steps; C4 when it is zero; C5 the four parts and their sum; C6 the acceleration diagram of the crank and slotted lever.

Each Concepts block carries its own subtopic ID (K07-C1, K07-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Which way does it point? | "Point the Coriolis arrow on the block, then press Check. Four cases." | Arrow head on the block (drag to point it); action button Check, which then moves to the next case: slide outward or inward, arm turning either way | "Turn the slide arrow a quarter turn the way the arm is turning: that is its direction. The size is 2 x 2 x 0.5 = 2.00 m/s² in all four cases." | The four cases side by side. Whether the part exists at all is the question of station 2.7 |
| 2 | Where the 2 comes from | "Press Next reason." | Action button Next reason (two presses) | "One ω s because the slide arrow is being turned with the arm. One more ω s because, further out, the arm carries the block faster. Together 2 ω s." | The two terms in symbols |
| 3 | Find it in the shaper | "Turn the crank and watch the Coriolis arrow at the block." | Crank pin; action button Show four parts and their sum | "The Coriolis part is zero four times in a turn: twice where the lever stops, twice where the block stops sliding." | Table of heading 5; the four parts closing on the pin's acceleration |

Stable IDs: row 1 is K07-A001, row 2 is K07-A002, row 3 is K07-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K07-A001 | LO1, LO2 | Plain arm at 2 rad/s, block 0.30 m out sliding outward at 0.50 m/s, paused; arrow head on the block draggable | Unmarked Check on four cases (slide outward or inward, arm turning either way); Check reports right or wrong direction within 2°; free retry | The sentence of observation row 1 with model values (2.00 m/s² in all four cases) | Station 2.7 asks when the part exists |
| K07-A002 | LO2 | Plain arm as in A001, paused | Done when "Next reason" has been pressed twice; no score (X7) | Observation row 2 (one ω s and one more ω s) | FK-14: whether this is taught at this level |
| K07-A003 | LO3 | Shaper crank at 30°, paused; the Coriolis arrow at the block; the other arrows hidden | Watch and show, unmarked, no score (X7): the learner turns the crank by Play, the pin or the slider, and may press Show four parts and their sum. Nothing is drawn by the learner here; drawing is practised where it is marked, in Solve and Assessment | Observation row 3; the state sentence of the pose; the values under More | Assessment items K07-T5, K07-T6 |

### 3.3 Solve

Every shaper problem states that the crank centre is straight above the lever pivot, that the ram guide is at the lever length above that pivot, where the crank angle starts and which way the crank turns. The lever point is explained where it is first asked for: the point of the lever that lies under the pin at that instant.

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K07-W1 | worked, intermediate | replaced: new numbers, no source | Station shaper at 30°, 30 rev/min | Coriolis 0.369 m/s²; lever point 0.213 toward O and 0.277 along its path; slide acceleration 0.533 toward O; α_L +1.05 rad/s²; ram 0.239 m/s². Independent derivation: fixture K07-F10 | 2 percent (calculated), 5 percent (measured) |
| K07-W2 | worked, intermediate | replaced: new numbers, no source | K03-W2 machine and position | Coriolis 0.420 m/s²; α_L +1.43 rad/s²; ram 0.497 m/s². Independent derivation: fixture K07-F11 | 2 percent (calculated), 5 percent (measured) |
| K07-P1 | practice, intermediate | replaced: new numbers, no source | K03-P1 machine and position (260/110/280/400 mm, 230°, 4 rad/s) | Coriolis 0.849 m/s²; α_L -12.7 rad/s²; ram 3.44 m/s². Independent derivation: fixture K07-F12 | 2 percent (calculated), 5 percent (measured) |
| K07-P2 | practice, intermediate | replaced: new numbers, no source | Arm turning clockwise at 3 rad/s; block 0.25 m out moving inward at 0.4 m/s | Coriolis 2.40 m/s²; part toward the pivot 2.25 m/s²; direction by the rule of LO2. Independent derivation: fixture K07-F13 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: sort six described situations into "Coriolis part present" and "absent". LO2: size and direction for an unseen arm case. LO3: complete a part-built diagram for the slotted lever.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K07-T1 | LO1 | Sort | Six situations: (1) a block slides in a slot of an arm that turns; (2) a block is clamped in a turning arm; (3) a block slides in a fixed slot; (4) the shaper's pin at a crank angle of 90°; (5) the shaper's pin at 30°; (6) the shaper's pin at 210°. The dimensions and the angle reference are given. For each, is a Coriolis part present or absent? | (1) present; (2) absent (no sliding); (3) absent (slot not turning); (4) absent (sliding speed zero); (5) present; (6) absent (lever not turning) | All six correct, one point each | Ask two questions each time: is the point sliding along the link, and is the link turning? The reasons for (4) and (6) follow a right answer. |
| K07-T2 | LO1 | Choose the true statement | The shaper's motor is reversed, so the crank turns the other way. At the same crank angle, what happens to the Coriolis part? (a) It reverses. (b) It is unchanged. (c) It becomes zero. | (b): the sliding speed and the lever's turning both change sign, so their product does not | One choice | If (a): two things reverse together; their product does not. |
| K07-T3 | LO2 | Size and direction | An arm turns anticlockwise at 4.0 rad/s. A block 0.35 m out slides outward at 0.60 m/s. Find the size and direction of its Coriolis part. | 2 ω s = 4.8 m/s², on the anticlockwise side (90° anticlockwise from outward) | Size within 2 percent; direction within 2° | Turn the sliding arrow a quarter turn the way the arm turns. |
| K07-T4 | LO2 | Size and direction | An arm turns clockwise at 2.5 rad/s. A block slides inward at 0.80 m/s. Find the size and direction of its Coriolis part. | 2 ω s = 4 m/s², on the anticlockwise side (90° anticlockwise from outward) | As K07-T3 | Inward velocity turned a quarter turn clockwise points the same way as outward velocity turned anticlockwise: both signs changed. |
| K07-T5 | LO3 | Four parts and diagram | Shaper d 220, r 80, L 200, rod 300 mm; crank at 50°; 40 rev/min. Complete the acceleration diagram of the crank pin as four parts and give the Coriolis part, the lever's angular acceleration and the ram's acceleration. | Coriolis 0.338 m/s²; lever point toward O 0.297, along its path +0.357 m/s²; slide acceleration -0.923 m/s²; α_L +1.25 rad/s²; ram -0.289 m/s² | Geometry marked: directions within 2°, lengths within 3 percent of the largest vector (KC4); read values within 5 percent | The four parts add to the pin's acceleration, r ω², toward the crank centre. |
| K07-T6 | LO3 | Four parts and diagram | Shaper d 180, r 90, L 160, rod 240 mm; crank at 250°; 3 rad/s. Complete the four-part acceleration diagram and give the Coriolis part and α_L. | Coriolis 0.705 m/s²; α_L -12 rad/s²; slide acceleration +1.09 m/s²; ram +2 m/s² | As K07-T5 | Hint ladder (KF6): which parts are known from K03? which line is along the slot? |

### 3.5 Summary

Take-away (draft): "Sliding along a turning link adds a part 2 ω s across the slot. No sliding, or no turning, and it is gone." Read-the-arrows item: four Coriolis arrows for one arm case, one correct.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment: one stage, the declared-speed badge (KV5), one instruction sentence, the task's one action, More (X1, KF12, KD-13). Desktop: stage left, instruction and observation right. Mobile: stage first, then instruction, observation, More. Primary task: the activity's action. Essential controls: Play, Reset this, the action, More, Next; advanced: everything in More. |
| Parameter schema | No numeric input on entry. The learner changes only the crank (or arm) angle by drag, keys (5° steps) or Play. What-if values are fixed cards (declared multiples). Tables and the symbolic relation are in More. Hidden effective values (lengths, declared speed, assembly) remain visible in More and in the export. |
| Diagram | Arrow kinds, colours, line patterns, heads and letters per KV1; fixed scale per KV2 (printed bar with its value); arrows start at their point and move with it (KV3); zero vectors are a ring with "0" (KV3); Collect the arrows is a pure translation of 600 ms (KV4); sign convention KV6; rounding KV7; singular positions KV9. The diagram draws only what the owner model returns for the shown angle (no second solver). |
| Visualization policy (U7) | Experiment: `2d-only`, because every objective is a vector or a number that a flat diagram shows fully. Plant visit: `3d-primary` with the Poster rung (KS5), because the bench is a physical rig and the strobe dots are read on it; 2D rung built first (KD-9, decided 18 December 2026). No second solver; the 3D rig reads the same model query. Fallback, budget and context-loss tests follow PV and Q rules. |
| Plot and table | More table: the quantities of 2.4 against the crank angle, 1° step, with the cursor tied to the stage angle; invalid angles are gaps with the status sentence; accessible numeric alternative = the same table as text. Series and units as in the preset tables. |
| Playback | Physical time versus display time as KV5 (two named modes: "Stopped view at a steady speed" while dragging or stepping; real time while the shaper plays, one turn in 2 s; 1/5 at the slotted-arm station). Initial pose: the activity's starting state (3.2). Feasible interval: the owner model's. Pause on a key moment (KF4). Reset returns to the starting state. |
| Construction | Applies to the activity marked "construct" in 3.2: tools of KC2, one step at a time (KC3), keyboard path (KC2), hint ladder (KF13), unmarked in the Experiment and marked on geometry in the Assessment (KC4). |
| Compare, feedback, saved observation, export | Compare shows the learner's value and the model's value side by side (V-rules). Saved observation and export follow X-rules and the chapter export rule; exports reparse and carry the preset, the declared speed and the assembly. |

**Exact text of special scientific states** (draft `[New]`):

| State | Learner sentence |
|---|---|
| Coriolis part is zero (no sliding) | "The block is not sliding at this instant, so there is no Coriolis part." |
| Coriolis part is zero (lever at rest) | "The lever is not turning at this instant, so there is no Coriolis part." |
| Infeasible angle | "The crank cannot turn to this angle with these links." |
| Reversal what-if | "The block slides the other way and the lever turns the other way. The Coriolis part is the same." |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.7, Strobe bench, slotted arm over a witness plate.** Base: first review. From the second review: the comparison of turning alone, sliding alone and both; the Coriolis part is never shown as if it were the whole acceleration; the name comes after the first observation.

| Element | Content |
|---|---|
| Rig | One slotted arm 350 mm long on a fixed pivot, turning steadily anticlockwise at 2 rad/s. A bronze block slides outward along the slot at 0.50 m/s, from 50 mm to 300 mm from the pivot, in 0.50 s, while the arm turns 57.3°. Under the block a chalk stylus marks a dark plate that does not turn (the witness plate). Shown in slow motion, 1/5 |
| On entry | The arm at rest at 0° (pointing right), the block at 50 mm, the badges "Arm: 2.0 rad/s, anticlockwise" and "Slide: 0.50 m/s, outward". Only this rig is in view |
| Question | "When is there a Coriolis part?" |
| Guess | Whenever the arm turns / Only when the arm turns and the block slides / It points along the arm |
| The one action | Press Run sweep, or move the time slider from 0 to 0.50 s |
| What appears, in order | 1. The chalk leaves a spiral on the plate, with a dot every 0.05 s; the dots get further apart as the block moves out. 2. An arrow appears on the block at right angles to the arm, on the side the arm is turning toward: double-headed, ring at its start, square corner mark, 2.00 m/s². Beside it, smaller and dashed, the part toward the pivot. 3. On request, the rule: the slide arrow is turned a quarter turn the way the arm spins and lands on the new arrow |
| Outcome line | "The extra acceleration, 2.00 m/s², appears only when the arm turns and the block slides at the same time." |
| Why? (on tap) | "It points across the arm, at right angles to it: turn the slide arrow a quarter turn the way the arm spins and it lands on the new arrow. Its size is 2 x 2.00 rad/s x 0.50 m/s = 2.00 m/s². It is called the Coriolis acceleration." |
| What-if cards | Lock the block: "The arm still turns. The chalk draws a circle. The arrow across the arm drops to 0.00 m/s². Only the part toward the pivot is left." Stop the arm: "The block still slides. The chalk draws a straight line with even dots. No acceleration at all." Slide inward: "Still 2.00 m/s², but turned to the other side of the arm." |
| Connect | Continue to Experiment: the same rule on the crank and slotted lever, where the part is zero four times in a turn and reaches 0.86 m/s², and reversing the crank leaves it unchanged |
| What did you learn (draft) | "A Coriolis acceleration appears only when a point slides along a link that is turning. No sliding, or no turning, and it is gone. Its size is 2 x the link's angular speed x the sliding speed, and it acts across the slot." |
| Different from the Experiment | The bench settles **when** it exists and which way it points on the plainest possible rig. The Experiment puts it into the full diagram of the slotted lever. The review's third card (switch to the slotted lever rig) is moved to the Experiment, as the review itself suggests if the station must be simpler; this keeps one mechanism in view |
| Cut first if it must be simpler | The rule on request. Never the two cards Lock the block and Stop the arm (second review) |
| Never said | That the curve of the chalk trace is the Coriolis acceleration: a locked block draws a curve too. That the arrow across the arm is the block's whole acceleration |
| Numbers `[Derived]` | Coriolis part 2 ω v = 2 x 2 x 0.50 = 2.00 m/s² throughout. Part toward the pivot ω² r from 0.20 m/s² at 50 mm to 1.20 m/s² at 300 mm, so the Coriolis arrow is always the longer. Dot gaps on the spiral: 25.7, 26.5, 27.4, 28.5, 29.8, 31.2, 32.8, 34.5, 36.2, 38.1 mm; the block's speed grows from 0.51 to 0.78 m/s. Locked at 50 mm: gaps of 5.0 mm on a circle. Arm stopped: gaps of 25.0 mm on a straight line. Crank and slotted lever at 30 rev/min: zero at 90°, 210°, 270°, 330° (M05 convention), largest 0.8618 m/s² |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K07-F0 | Starter hand-check: ω = 3 k rad/s, relative velocity 0.2 i m/s | Coriolis 2 ω x v = +1.2 j m/s² | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, independent of the preset |
| K07-F1 | Plain arm: 2 rad/s anticlockwise, block 0.30 m out, sliding outward at 0.50 m/s | Coriolis 2.00 m/s² across the arm (90° anticlockwise from outward); toward the pivot 1.20 m/s² | Closed form, `ch02_reference.py` | Plain arm |
| K07-F2 | Shaper 200/100/180/270 mm, crank 0°, π rad/s | Coriolis 0.353; lever point toward O 0.0883, along its path +0.53; slide acceleration -0.353 (along the slot, + away from O); α_L +2.37 rad/s²; ram -0.414 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7 |
| K07-F3 | Shaper 200/100/180/270 mm, crank 30°, π rad/s | Coriolis 0.369; lever point toward O 0.213, along its path +0.277; slide acceleration -0.533 (along the slot, + away from O); α_L +1.05 rad/s²; ram -0.239 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7 |
| K07-F4 | Shaper 200/100/180/270 mm, crank 90°, π rad/s | Coriolis 0; lever point toward O 0.329, along its path 0; slide acceleration -0.658 (along the slot, + away from O); α_L 0 rad/s²; ram 0 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7; Coriolis zero |
| K07-F5 | Shaper 200/100/180/270 mm, crank 150°, π rad/s | Coriolis -0.369 (printed as 0.369 until 22 December 2026; see the note below the table); lever point toward O 0.213, along its path -0.277; slide acceleration -0.533 (along the slot, + away from O); α_L -1.05 rad/s²; ram +0.212 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7 |
| K07-F6 | Shaper 200/100/180/270 mm, crank 210°, π rad/s | Coriolis 0; lever point toward O 0, along its path -0.987; slide acceleration 0 (along the slot, + away from O); α_L -5.7 rad/s²; ram +0.934 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7; Coriolis zero |
| K07-F7 | Shaper 200/100/180/270 mm, crank 270°, π rad/s | Coriolis 0; lever point toward O 0.987, along its path 0; slide acceleration +1.97 (along the slot, + away from O); α_L 0 rad/s²; ram 0 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7; Coriolis zero |
| K07-F8 | Shaper 200/100/180/270 mm, crank 330°, π rad/s | Coriolis 0; lever point toward O 0, along its path +0.987; slide acceleration 0 (along the slot, + away from O); α_L +5.7 rad/s²; ram -0.842 m/s² | `ch02_reference.py` (loop solution against numerical differentiation; closure within the limit of 2.4) | Ordinary case from plan table 6.7; Coriolis zero |
| K07-F9 | Extremes of the Coriolis part over a turn, preset, π rad/s | 0.391 m/s² at 16.20° and 163.80° (cutting side); 0.862 m/s² at 248.65° and 291.35° (return side); at 60 rev/min the larger is 3.45 m/s² | Grid and refinement, `ch02_reference.py` | Peak search |
| K07-F10 | K07-W1: station shaper, 30°, 30 rev/min | Coriolis 0.369; lever point toward O 0.213, along its path +0.277; slide acceleration -0.533 (along the slot, + away from O); α_L +1.05 rad/s²; ram -0.239 m/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K07-F11 | K07-W2: 240/90/300/400 mm, 45°, 40 rev/min | Coriolis 0.42; lever point toward O 0.321, along its path +0.444; slide acceleration -1 (along the slot, + away from O); α_L +1.43 rad/s²; ram -0.497 m/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K07-F12 | K07-P1: 260/110/280/400 mm, 230°, 4 rad/s | Coriolis 0.849; lever point toward O 0.226, along its path -2.40; slide acceleration +1.05 (along the slot, + away from O); α_L -12.7 rad/s²; ram +3.44 m/s² | `ch02_reference.py` | Solved problem answer (KM3) |
| K07-F13 | K07-P2 plain arm: 3 rad/s clockwise, block 0.25 m out, moving inward at 0.40 m/s | Coriolis 2.4 m/s²; toward the pivot 2.25 m/s²; direction by the rule: inward velocity turned a quarter turn clockwise gives the anticlockwise tangent | Closed form, `ch02_reference.py` | Solved problem answer |
| K07-F14 | Preset, crank 30°, π rad/s and -π rad/s (motor reversed) | Coriolis +0.369 against +0.369; ram acceleration -0.239 against -0.239; sliding speed +0.2057 against -0.2057 m/s | `ch02_reference.py` | Property: accelerations unchanged by reversal |
| K07-F15 | Preset, crank 300°, π rad/s and -π rad/s (motor reversed) | Coriolis -0.759 against -0.759; ram acceleration -2.24 against -2.24; sliding speed +0.2535 against -0.2535 m/s | `ch02_reference.py` | Property: accelerations unchanged by reversal |
| K07-F16 | Preset, four-part closure at 3600 positions | residual at most 2⁻⁴⁸ times the sum of the sizes of the four parts, at every tabled position | `ch02_reference.py` (closure printed per case) | Property |
| K07-F17 | Preset, ω = 0.5 rad/s | status `invalid-input` (M05 message) | M05 `validateCsl` `[Repo]` | Invalid input and recovery |

*K07-F5, 22 December 2026.* The Coriolis part at 150° is -0.369 m/s², as table 2.4 and the model give: 2 × (-0.2057) × 0.8976. This is a correction of a specification line to agree with its own table, decided by the coordinator under the owner's delegation, provisional until ratified.

Coverage: ordinary K07-F2 to K07-F4 and K07-F10 to K07-F12 (new numbers); nominal K07-F0, K07-F1, K07-F13; limit and zero: K07-F4 (mid-cut), K07-F6 to K07-F8 (zero Coriolis); invalid: K07-F17; singular: none exists (d > r); event: the reversal angles K07-F6, K07-F8; symmetry or property: K07-F14, K07-F15 (reversal), K07-F16 (closure); grid convergence: K07-F9; exact and approximate agreement: not applicable.

### 5.2 Properties, browser scenarios, open items of the plan

Fixtures as tabled. Properties: four-part closure at 3600 positions; Coriolis zero exactly at the M05 reversal angles and at 90° and 270°; invariance under reversal of ω. Open: FK-1, FK-4, FK-8 (direction-rule wording), X-2.

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the four angles where the Coriolis part is zero, and the reversal property). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K07-A001; Concepts C1, C4; station 2.7 (K07-S2.7) | K07-T1, K07-T2 | K07-F6 to K07-F8, K07-F14, K07-F15 |
| LO2 | K07-A001, K07-A002; Concepts C2, C3 | K07-T3, K07-T4 | K07-F0, K07-F1, K07-F13 |
| LO3 | K07-A003; Concepts C5, C6; Solve K07-W1, K07-W2, K07-P1 | K07-T5, K07-T6 | K07-F2 to K07-F5, K07-F10 to K07-F12, K07-F16 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. The starter named K02 and K05 as prerequisites and a driving task "Predict direction for reversal of rotation". The owner decided K03 and K05 (KD-6). The plan moves the reversal task to the plain turning arm because on the shaper (steady crank) reversal leaves the Coriolis part unchanged (K07-F14, K07-F15, item K07-T2 states exactly that); the reversal question is still asked, with the answer "unchanged" on the shaper.
2. K07-T1 is a six-way classification (1 point each). Item (6) at the reversal angle and item (4) at mid-cut are two different reasons for zero; a learner who answers "absent" for both has the right classification, and the feedback must say which reason applies to which.
3. Direction wording: this file uses "90° anticlockwise from outward" as the draft of the quarter-turn rule. FK-8 asks for faculty wording. K07-F13 and K07-T4 test the rule for the inward-sliding, clockwise case.
4. The "where the 2 comes from" task (K07-A002) is FK-14: whether it is taught at this level. If not, K07-A002 is dropped; LO2 is then carried by K07-A001 alone.

## 6. Implementation and readiness

### Current preview candidate · 20 December 2026

Ram acceleration points left or right. Use ram velocity to identify the stroke. At 120° on the preset, the ram cuts left while accelerating right. At 210° the Coriolis term vanishes while the transverse path term remains. The zero angles are analytic. Full-precision fixtures are in tests/reference.json.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T5, T6. For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Working decisions · 22 December 2026 (provisional until ratified)

Made under the owner's standing delegation of 22 December 2026 (package WP-06 in `docs/decisions/WORKING-DECISIONS.md`). They are provisional until the owner ratifies them. They approve no gate and no release.

- **Reversed motor.** K03 owns the sign (K03-F19, K03 0.2.0). This layer passes the signed ω on and adds no sign of its own; no value of 2.4 or 5.1 moved. The model API version is 0.2.0, and so run IDs change.
- **Closure limit (K07-F16).** The fixed limit is replaced by the one of 2.4, which follows from the arithmetic.
- **K07-F5 is -0.369.** The model stays; this file was corrected.
- **K07-P1 has new lengths and a new angle,** chosen on 22 December 2026, the same as K03-P1. The answers were computed by `ch02_reference.py` first and then compared with the model.
- **Question.** The lesson and station 2.7 both ask "When is there a Coriolis part?" (faculty wording pending). The part lies across the arm whenever it exists, so the older question had only one answer.
- **K07-A003.** The third activity is accepted as built, and its contract in 3.2 now describes it.
- **Play.** The shaper runs in real time, one turn in 2 s, as KV5 says; the preview had 1/5 with no recorded reason. The slotted-arm station keeps 1/5, which KV5 allows.
- **One limit for reading.** Every sentence a learner reads has 25 words or fewer.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; the outputs equal a direct model call bit for bit. `shaperAccelerationRun` (model `shaper-acceleration`) takes the centre distance, crank, lever and rod in SI units and the signed crank speed, with the crank angle as the query coordinate. `armRun` (model `turning-arm-acceleration`) takes the arm speed and the sliding speed, with the distance of the block from the pivot as the query coordinate, held to the ranges of 2.2. The adapter passes on the Coriolis part with its sign; for K07-F5 it is -0.369, as 5.1 prints. The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (K03 and M05 for the shaper, none for the turning arm), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Lesson correction, preview candidate · 22 December 2026

Draft, provisional until ratified. Nothing here approves a gate, a release or this specification. An independent review of the lesson was made on 22 December 2026 and its findings were checked again before use.

- **Four parts and their sum.** The text counted five parts by counting the sum as one. It now says four parts and their sum.
- **One symbol.** The sliding speed is s everywhere; a minus sign along the slot means toward the lever pivot.
- **Problems.** The angle reference, the sense of turning and the positions of the crank centre and the ram guide are stated in each. The two worked examples now teach the rod loop that gives the ram. T1 no longer states the rule it tests, nor why situations 4 and 6 are zero. No keyed answer changed.
- **Still open.** A worked example of a plain arm, beside practice K07-P2, is not written.

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files, when the owner approves a build** (none exists; nothing is created now): `topic.ts`, `lesson.ts`, `model.ts` (closed-form acceleration layer over the K03 import, plus the plain-arm formulas), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json`, `tests/model.test.ts`. Model dependencies and public API: Consumes K03 (slotted-lever velocity layer, itself over M05 `cslRun` and `cslPose`). Owns the slotted-lever acceleration equations including the Coriolis part, and the plain turning arm. Acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | BLOCKED | Not executed. The fixtures of 5.1 are the contract for `tests/reference.json` |
| Integrated browser/UX/accessibility | BLOCKED | Not executed; nothing built |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no build go-ahead exists for Chapter 2 (chapter SSOT section 10) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K07-F0, the sole topic SSOT status and the sign convention (section 1 prerequisites changed by KD-6). New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 6 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Build change (19 December 2026, Experiment activities 1 to 3, tasks K07-A001 to K07-A003; Solve and Assessment, tasks K07-W1 to K07-T6).** Decision: like K03, K07 does not wait for the M05 turning convention (audit A-13); it uses the chapter's counter-clockwise rule (KV6). Built: (1) `model.ts` is a closed-form acceleration layer over the K03 velocity layer (`accelerationsAt`, `coriolisZeros`, `peakCoriolis`, `armAccel`); it matches every table row and fixture of 2.4 and 5.1 within the printed digits (K07-F1 to K07-F16 where they are numbers; the extremes 0.391 at 16.20 degrees and 0.862 at 248.65 and 291.35 degrees; the reversal property; closure below 1e-14 at 3600 positions). Reversing the crank is handled in the model by the sign of omega (the M05 range is positive only), so the sliding speed and the lever's turning flip and every acceleration stays. (2) Activity 1 (turning arm, four cases): the learner chooses the direction from four named options instead of dragging the arrow head (the keyboard and form route of KC2; a pointer route is not built), Check tells right or not yet, a right choice draws the Coriolis arrow, the observation after the fourth case is formed from the model. (3) Activity 2: two presses of Next reason draw one omega s and then the other, tip to tail. (4) Activity 3: the crank and slotted lever of K03; the Coriolis arrow is always shown (a zero ring where it is zero) and Show all five parts adds the pin's acceleration and the parts; the table of 2.4 is in More with a switch to run the motor the other way. The task contract of 3.2 says the learner builds a diagram with the construction kit; this build follows the activity table (watch the Coriolis arrow, show the parts), as K06 did for its activity 3. The construction is left for the Assessment items K07-T5 and K07-T6, which are answered by numbers. Findings: (a) The SSOT sentence of activity 3 has 21 words (KF3 allows 20); it is cut into two sentences, with the counts formed from the model. (b) "Five parts" is read as the pin's acceleration and the four parts that add up to it (toward the pivot, along the path, the slide acceleration, the Coriolis part); KV1 has no arrow kind for the slide acceleration, so it is drawn as an acceleration arrow with the letter S. (c) The parts are drawn from the block, so a part that is too short to draw is left out of the picture and is in the table under More. (d) K07-T1 asks six present or absent choices; K07-T3 and K07-T4 ask size and a named side of the arm. (e) The station K07-S2.7 is not built. Checks: unit tests (model 22, view 9, content 13), e2e 9 (Experiment) and 3 (learning pages), axe by hand 18 views. Not built: Concepts, Introduction, Summary; the station; marked items. Wording is draft [New] and has had no faculty review.
