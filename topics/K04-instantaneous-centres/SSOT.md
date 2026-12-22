# K04 — Instantaneous centres

Revision 0.2 | 18 December 2026 | Status: **draft, slice a (written to the topic template from the Chapter 2 plan, draft 1.7); not reviewed, not approved, authorises no code** | Master: root `SSOT.md` revision 0.11 (16 December 2026); chapter rules in `chapters/CH02-kinematics/SSOT.md` draft revision 0.1 | Reviewer: pending

> **20 December 2026 · Candidate corrections to draft 0.2.** The [current review](../../chapters/CH02-kinematics/REVIEW.md) and section 6 below supersede older implementation status notes. Faculty review remains open.

Sole topic SSOT for K04. It replaces the starter (revision 0.1-authoring). Master rules and chapter rules are referred to by ID (master, KN, KV, KC, KS, KM, KF, Q) and are not copied. Every number in this file is `[Derived]` unless tagged: it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application, and no lecture notes or textbook were opened, so every teaching statement tagged `[Memory]` is a proposal for faculty review (FK-9). Sentences in quotation marks in sections 3 and 4 are draft `[New]` wording. Companion plan: `chapters/CH02-kinematics/MASTER_PLAN.md` section 6.4, a non-normative proposal; where this file and the plan differ, this file is the topic authority and the difference is a defect to report.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | K04 Instantaneous centres; family Kinematics (Chapter 2); station 2.4 of the Plant visit |
| Prerequisites | M02, M03, M04 and K01 (M04 is needed for the slider-crank cases and has been declared since the first build; M02 and K01 declared in `topic.ts` on 22 December 2026; K02 is not a prerequisite, but the engine case of activity 3 reuses its numbers, and the plan lists it as a cross-check in tests only; exact API edges: M03 `queryAt`, M04 `queryAt`, M07 `toggleAt` and `armPerHandle`) |
| Model-owner dependencies | Consumes poses from M03 `queryAt`, M04 `queryAt` and M07 `toggleAt` (public API, positions only); K01 and K02 only for cross-checks in tests. Owns centre location and speed ratios. Acyclic (KM1). |
| Required prior skills | Those of the prerequisite topics only; the refresher is the opening Concepts block of this topic (`[New]`; FK-9) |
| Duration | 45 minutes estimated `[New]`; to be replaced by a measured figure from the five-student test (KD-5, Q11) |
| Status in the syllabus | Catalogue priority E/R2 (`TOPICS.md`: N = notes coverage identified, E = extension or missing content; R1 and R2 are priority groups). Provisional; the syllabus is not approved; FK-6 asks whether this topic is in it |
| Subsection IDs | Six canonical sections; authored subtopics K04-C1, K04-C2, ... for the Concepts blocks listed in 3.1; tasks K04-A001 to K04-A003; problems as named in 3.3; items K04-T1 to K04-T8; fixtures K04-F0 onward; station K04-S2.4 |

Plan note on identity: Prerequisites M02, M03, K01 (starter). Owns centre location and ratios (KM1). Uses one tool of the construction kit (a line through a point at right angles to an arrow) in activity 2, from draft 1.5; the bench (2.4) gives the meaning of the centre and the Experiment the method.

### 1.2 Objectives

| ID | The learner can | Activity (task IDs) | Assessment items | Fixtures |
|---|---|---|---|---|
| LO1 | Find the point of a moving link that has no velocity at this instant from the velocity directions of two of its points, and use speed = angular speed x distance from that point | K04-A001, K04-A002; Concepts C1 to C3; station 2.4 (K04-S2.4) | K04-T1, K04-T2 | K04-F1 to K04-F4, K04-F7, K04-F14 |
| LO2 | Count the centres of a mechanism, N = n (n - 1) / 2, and place those found by inspection: pins, a sliding pair (at infinity, at right angles to the slide), rolling contact | Concepts C4, C5; Solve K04-P2 | K04-T3, K04-T4 | K04-F13 |
| LO3 | Find the remaining centres of a four-bar and a slider-crank from the rule that the three centres of any three links lie on one line `[Memory]` | K04-A003; Concepts C6; Solve K04-W2, K04-P1 | K04-T5, K04-T6 | K04-F5, K04-F6, K04-F16 |
| LO4 | Use the centre shared by two links to get their speed ratio: ω4 / ω2 = I12 I24 / I14 I24, and piston speed = ω2 x I12 I24 | K04-A003; Concepts C7; Solve K04-W1, K04-W2 | K04-T7, K04-T8 | K04-F2, K04-F3, K04-F8 to K04-F12 |

Excluded content, and why: Force and torque (master PV14, rule KS4). Acceleration of the centre (the centre has no velocity but does accelerate: a wrong idea named in 1.3, taught as a statement only, K05 owns accelerations). Centre paths (centrodes) and Aronhold-Kennedy proofs beyond the statement of the three-centres rule. Mechanisms of more than six links except in the counting task.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The toggle clamp of the Chapter 1 station 7: the handle is still moving but the jaw has stopped. |
| Driving question | "The handle is still moving. Why has the jaw stopped?" |
| Weak-learner scaffolds | The chapter rules KF1 to KF13 (one caption at a time, hint ladder, slow replay, part names, plain words on tap, five fixed controls). No scaffold is specific to this topic except those named in section 4. Test with at least two students who find the subject hard (KD-5). |
| Transfer goal | The centre of a link at an instant turns any pair of velocity directions into a speed for every point of the link, and carries to gear contact (G-family) and cams (C-family) where the same instantaneous centre is used. |

Likely misconceptions (draft, `[Memory]`):

(a) A centre of rotation must be a real pin. (b) The centre is a fixed point. (c) The centre must lie inside the link. (d) A sliding block has no centre. (e) The centre has no acceleration (it has no velocity only).

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (there is no source answer to retain or correct). |

Source intake stays BLOCKED until faculty supply the notes (FK-4, FK-15). Nothing restricted is in public Git (AGENTS.md rule 5). The problems of 3.3 use new numbers and new parameter sets; if the notes contain the same problems, the disposition changes row by row and the numbers are re-run through the reference script.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | K04 instantaneous-centre layer, version 0.2 draft (0.2.0 since 22 December 2026: the toggle clamp); owner K04; exact (closed form). Dependencies: Consumes poses from M03 `queryAt`, M04 `queryAt` and M07 `toggleAt` (public API, positions only); K01 and K02 only for cross-checks in tests. Owns centre location and speed ratios. Acyclic (KM1). |
| Geometry | The frames of the owner models: M03 (O2 at the origin, O4 at (g, 0), open assembly), M04 (crank shaft at the origin, stroke along x), M07 (arm pivot D at the origin, handle pivot A at (83, 20) mm). The centre Iij is the point of link i (extended) that has no velocity relative to link j at the instant; I1j are fixed in the frame. A centre can lie off the link and moves as the mechanism moves. |
| Assumptions | Rigid links, ideal pins, rolling without slip for the wheel, planar motion, steady speeds declared (KV5). Force and mass omitted. The three-centres rule is stated, not proved, in this topic `[Memory]`. |
| Inputs | Table 2.2 |
| Equations | Derivation in 2.3; final expressions and symbol definitions in 2.4. No approximate variant is shown as exact. |
| Outputs | Position of a centre (mm from a named point, or "at infinity" with its direction), distance from a point to a centre (mm), turning speed of a link about its centre (rad/s, sense in words), speed of a point (m/s), speed ratio of two links with the sense (same or opposite), number of centres N = n (n - 1) / 2, the list of centres of a mechanism, status in {valid, at-infinity, singular, infeasible, invalid-input}. For the clamp also the jaw travel per handle degree (mm). |
| Method | Closed form: intersection of two lines (Cramer's rule); the centre is at infinity when the two lines are parallel (determinant zero). No search, no stepping. Counting is integer arithmetic. Speed ratios from a centre are cross-checked against K01, K02 and M07 `armPerHandle` in tests only. |
| Boundary | Parallel lines: the centre is at infinity, the link is not turning (engine at 90° and 270°, K04-F7); the sentence says "The two lines never cross: the rod is not turning at this instant" and no point is drawn. Sliding pair: its centre is at infinity at right angles to the slide (by inspection). Rolling contact: the centre is the contact point. A centre may lie outside the link. A zero speed gives all speeds zero. `invalid-input` for lengths outside the owner models' ranges, for an engine rod that is not longer than the crank, and for a clamp handle angle outside 5° to 105°. `infeasible` where the links cannot reach the angle. `singular` where the links are aligned and the position fixes no single turning speed. Dead centre of the clamp (H = 5°): I24 coincides with A and the arm's speed ratio is 0; no sense of turning is given there. |
| Sampling | Query coordinate: the crank or handle angle; every value is an exact closed-form query; table step 1°; export step 1°; no interpolation. |
| Verification | Independent reference: `reference/ch02_reference.py` (two methods, agreement 3.5e-9 for velocities and 6.9e-7 for accelerations, relative; no shared code with the application). Tolerance: model tests at 1e-9 relative to the natural scale (r ω for velocities, r ω² for accelerations; KM3) with an absolute floor of 1e-12 in the same unit. Fixtures: section 5.1. |

### 2.2 Inputs

| Key | Meaning | Unit (display) | Allowed range | Step | Default |
|---|---|---|---|---|---|
| R, v_c | Wheel radius and speed of its centre (activity 1) | m; m/s | 0.01 to 1 m; 0.1 to 10 m/s `[New]` | preset values only | 0.100 m; 1.00 m/s (10 rad/s) |
| r, l | Engine crank and rod (activity 2) | m (mm shown) | M04 ranges 0.02 to 0.12 and 0.04 to 0.30 `[Repo]`; l > r | 1 mm | 40, 140 mm |
| a, b, c, g | Four-bar lengths (activity 3) | m (mm shown) | whole mm, 10 to 300 (M03) `[Repo]` | 1 mm | 30, 60, 70, 80 mm |
| H | Handle angle of the toggle clamp (station 7 dimensions: A (83, 20) mm, handle crank 32 mm, link 81 mm, jaw 105 mm, 5° = the three pins in line) `[Repo]` via the M07 station | degrees | 5 to 105 (the range the Chapter 1 station uses) `[Repo]` | 1° | 105° (open) |
| θ | Crank angle of the engine or four-bar | rad (degrees shown) | 0 to 2π inclusive | 1° in the Experiment, 5° on keys | engine 60°, four-bar 300° (K04-W2) |
| ω | Crank or wheel angular speed | rad/s | finite, non-zero, \|ω\| ≤ 1000 `[New]` | preset values only | 100 rad/s engine; 10 rad/s four-bar and wheel |

Cross-field constraints are those of the owner model(s) named in 2.1. No effective value is hidden: every input used by a shown number appears in More and in the export.

### 2.3 Derivation

A link in plane motion has, at any instant, a point (possibly at infinity) with no velocity: if two points P and Q of the link have velocities in two different directions, the lines through P and Q at right angles to those velocities cross at I, because a point at the end of a radius turns at right angles to it. Then every point X of the link has speed ω |IX| at right angles to IX, with the link's ω = v_P / |IP|. If the lines are parallel, I is at infinity and ω = 0. Two links i and j have a common centre Iij where their velocities are equal: for a pin it is the pin; for a sliding pair it is at infinity at right angles to the slide; for rolling contact it is the contact point. A mechanism of n links has n (n - 1) / 2 pairs of links. Three links i, j, k have three centres Iij, Ijk, Iik on one line (the three-centres rule, stated here as an accepted result `[Memory]`). For the four-bar with frame 1, crank 2, coupler 3, rocker 4: I24 is the crossing of the coupler line I23 I34 with the frame line I12 I14. Link 2 and link 4 have the same velocity at I24, so ω2 |I12 I24| = ω4 |I14 I24|, hence ω4 / ω2 = |I12 I24| / |I14 I24|, opposite in sense when I24 lies between the two pivots and the same when it lies outside. For the engine, I24 is on the line through the crank shaft at right angles to the stroke where the rod's line meets it; the piston, in pure translation, has the speed ω2 |I12 I24|.

### 2.4 Equations, preset and reference numbers `[Derived]`

**Science.** Centre I13 of the coupler: crossing of the lines through A and B at right angles to v_A and v_B. Centre I24: crossing of the coupler's line AB with the line of the fixed pivots. With s the position of I24 along the line from I14 toward I12 and s12 the position of I12: ω4 / ω2 = (s - s12) / s. The links turn opposite ways when I24 lies between the fixed pivots and the same way when it lies outside. For the slider-crank, I24 lies on the line through the crank shaft at right angles to the stroke, where the rod's line meets it, and the piston speed is ω2 times its distance from the crank shaft. When the two lines that define a centre are parallel the centre is at infinity and the link is not turning.

Each ratio from a centre agrees with the loop solution of K01 and K02 `[Derived]`.

**Presets and reference numbers.** *Wheel (activity 1)* `[New]`: radius 100 mm, centre moving at 1.00 m/s, so 10 rad/s. Contact point 0.00, centre 1.00, rim point level with the centre 1.41, top 2.00 m/s.

*Slider-crank rig (activity 2)* at 100 rad/s:

| Crank angle | Rod's centre I13 (mm, from the crank shaft) | A to I13 (mm) | Rod speed from it (rad/s) | I24 above the crank shaft (mm) | Piston speed = 100 x that (m/s) |
|---|---|---|---|---|---|
| 30° | (173.2, 100.0) | 160.0 | 25.00 | 25.0 | 2.50 |
| 60° | (155.6, 269.6) | 271.3 | 14.74 | 39.7 | 3.97 |
| 90° | At infinity | - | 0.00 | 40.0 | 4.00 |

*Four-bar rig (activity 3)* at 300° and 10 rad/s, open assembly: I24 is 16.63 mm from the crank pivot and 63.37 mm from the rocker pivot, so ω4 = 10 x 16.63 / 63.37 = 2.62 rad/s, opposite in sense to the crank; I13 is at (-37.6, 65.1) mm and gives ω3 = 2.85 rad/s. At 60° I24 lies 13.02 mm outside the crank pivot, on the side away from the rocker pivot, and ω4 = 1.40 rad/s in the same sense as the crank.

*Toggle clamp (station)*, station 7 dimensions (`topics/M07-*/station.ts`: handle pivot A, arm pivot D, 85.38 mm apart; handle angle H, 5° = the three pins in line):

| Handle angle H | Crossing point to arm pivot D (mm) | Crossing point to handle pivot A (mm) | Arm speed / handle speed | Jaw movement per handle degree (mm) |
|---|---|---|---|---|
| 100° | 50.04 | 35.33 | 0.71 | 1.29 |
| 55° | 39.13 | 46.25 | 1.18 | 2.17 |
| 15° | 59.44 | 25.94 | 0.44 | 0.80 |
| 6° | 82.13 | 3.25 | 0.04 | 0.07 |
| 5° | 85.38 | 0.00 | 0.00 | 0.00 |

The ratios equal the M07 model's own `armPerHandle` to four decimals `[Run]`. The crossing point lies between the pivots throughout, so arm and handle turn opposite ways.

## 3. Teaching content and experiment design

### 3.1 Introduction and Concepts

Overview: the clamp; "The handle is still moving. Why has the jaw stopped?" Concepts: C1 a rolling wheel has one instantaneous centre; C2 finding that centre from two velocity directions; C3 it moves, and it need not be on the link; C4 counting centres; C5 centres by inspection; C6 three centres in one line; C7 a speed ratio from one centre, with two still pictures of the clamp (handle at 55° and at 5°) that answer the opening question. The pictures are the one exception to the next rule, because the clamp is not an Experiment rig.

Each Concepts block carries its own subtopic ID (K04-C1, K04-C2, ...) in the order listed. Every figure of the blocks is a still of the Experiment rig (no figure that the Experiment cannot show). Prerequisite refresher: one sentence and a link per prerequisite topic. Prediction before the first Experiment is the optional unmarked guess of X5.

### 3.2 Experiment

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Speed from the contact point | "Roll the wheel. Then press Measure from the contact point." | Wheel; action button Measure from the contact point | "Every point of the wheel moves at the wheel's turning speed times its distance from the contact point: 10 rad/s x 0.141 m = 1.41 m/s at the rim point level with the centre, 10 rad/s x 0.200 m = 2.00 m/s at the top." | Values at any rim point the learner taps; that the contact point is still is the finding of station 2.4 |
| 2 | Construct the rod's instantaneous centre | "Draw a line through each end of the rod at right angles to its velocity, and mark where they cross." | Construction tool "at right angles to" (KC2); action button Compare | "Your point gives the rod a turning speed of {measured} rad/s. The model gives {exact} rad/s." At the quarter turn: "Your two lines are parallel. They never cross: the rod is not turning at this instant." | I13, distances, ω3; link to K02 |
| 3 | Three centres in one line | "Press Extend the rod's line to the frame line." | Crank pin; action button Extend the rod's line | "Rocker turning speed / crank turning speed = 16.6 / 63.4 = 0.26." | All six centres listed; N = n (n - 1) / 2; the same rule on the engine gives the piston speed |

Stable IDs: row 1 is K04-A001, row 2 is K04-A002, row 3 is K04-A003. Policy: `2d-only` (U7). Controls: Play, Reset this, one action, More, Next (V2, KF12). Task contract:

| ID | Objective | Starting state | Pass and retry | Feedback | Transfer |
|---|---|---|---|---|---|
| K04-A001 | LO1 | Wheel at the middle of the stage, rolling at 10 rad/s, paused | Done when "Measure from the contact point" has been pressed once; no score (X7) | Observation row 1 with model values | Station 2.4 finds the contact point as the instantaneous centre |
| K04-A002 | LO1, LO2 | Engine crank at 60°, paused; arrows of the crank pin and the piston shown; the one construction tool "at right angles to" | Unmarked; Compare shows the learner's rod speed and the model's; at 90° the two lines are parallel and the sentence says so; free retry | "Your point gives the rod a turning speed of {measured} rad/s. The model gives {exact} rad/s." | K02 reaches the same speeds by the triangle |
| K04-A003 | LO3, LO4 | Four-bar at 300°, paused, coupler line shown | Done when "Extend the rod's line" has been pressed once; no score | "Rocker turning speed / crank turning speed = 16.6 / 63.4 = 0.26." | The same rule on the engine gives the piston speed |

### 3.3 Solve

Problem IDs of the plan (W worked, P practice) are the stable IDs of this file. The starter's pattern `-P001` is not used, so that P keeps one meaning. Contract of each problem:

| ID | Difficulty | Source / disposition | Given, unknown, units and sign | Approved answer and independent derivation | Tolerance |
|---|---|---|---|---|---|
| K04-W1 | worked, intermediate | replaced: new numbers, no source | Slider-crank rig at 30°, 100 rad/s | I24 25.00 mm above the crank shaft: piston 2.50 m/s. I13 at (173.21, 100.00) mm, 160.00 mm from A: rod 25.00 rad/s. Independent derivation: fixture K04-F2 | 2 percent (calculated), 5 percent (measured) |
| K04-W2 | worked, intermediate | replaced: new numbers, no source | Four-bar rig at 300°, 10 rad/s | I24 16.63 mm from O2, 63.37 mm from O4: ω4 = 2.62 rad/s, opposite to the crank. Independent derivation: fixture K04-F5 | 2 percent (calculated), 5 percent (measured) |
| K04-P1 | practice, intermediate | replaced: new numbers, no source | Four-bar 50, 120, 100, 150 mm at 45°, 8 rad/s (K01-W2) | I24 20.97 mm from O2 on the far side from O4: ω4 = 0.98 rad/s, same sense as the crank. Independent derivation: fixture K04-F16 | 2 percent (calculated), 5 percent (measured) |
| K04-P2 | practice, intermediate | replaced: new numbers, no source | Wheel of radius 0.3 m rolling at 2 m/s; and counting | 6.67 rad/s; top 4.0 m/s; rim point level with the centre 2.83 m/s; 6 centres for four links, 15 for six. Independent derivation: fixture K04-F13 and K04-F14 | 2 percent (calculated), 5 percent (measured) |

Graphical measurement is marked at 5 percent and analytic answers at 2 percent (KC4); the model-level tolerance of the fixtures (2.1) is separate. Each case is solved twice in the lesson where the plan says so, and its preset reference is the fixture named in 5.1.

### 3.4 Assessment

**Blueprint.** LO1: place the instantaneous centre given two arrows. LO2: count and place centres by inspection. LO3: find I24 on an unseen four-bar. LO4: one ratio, with the sense of turning.

Two unseen items per objective (not shown in Solve), free retry, feedback per item, marking by KC4. Answers are computed by the reference script from the stated parameters; the item text is draft `[New]`. No generated or seeded cases in this slice: the items are fixed. Whether to rotate parameter sets (a seeded generator with an attempt cap and a reviewed fallback) is left to faculty (FK-4).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Marking | Feedback on the common slip |
|---|---|---|---|---|---|---|
| K04-T1 | LO1 | Calculate | A wheel of radius 0.25 m rolls without slipping with its centre moving at 3.0 m/s. Find the speed of the top of the wheel and of a point on the rim level with the centre. | turning speed 12 rad/s; top 6 m/s; level with the centre 4.24 m/s (the contact point is the instantaneous centre) | Within 2 percent | If the top is 3.0 m/s: the top is twice as far from the instantaneous centre as the centre is. |
| K04-T2 | LO1 | Mark the instantaneous centre and calculate | Slider-crank, crank 50 mm, rod 175 mm, crank at 50°, 80 rad/s. Mark the rod's instantaneous centre I13 from the two velocity directions, then find the rod's turning speed. | I13 = (202.9, 241.8) mm from the crank shaft; A to I13 265.7 mm; rod 15.1 rad/s (size only; the rod turns clockwise) | Point within 3 percent of the largest dimension; value within 2 percent (KC4) | The lines go through each end of the rod at right angles to that end's velocity: the crank line, and the vertical at the piston. |
| K04-T3 | LO2 | Count | How many centres has a mechanism of 5 links? Of 6 links? | N = n (n - 1) / 2: 10 and 15 | Exact | If 5 and 6: each pair of links has one centre, not each link. |
| K04-T4 | LO2 | Place by inspection | In the slider-crank (1 frame, 2 crank, 3 rod, 4 piston) say which centres are found by inspection and where each is. Which two remain? | I12 at the crank shaft; I23 at the crank pin; I34 at the piston pin; I14 at infinity, at right angles to the stroke; remaining: I13 and I24 | All placed | The sliding pair has its centre at infinity at right angles to the slide. |
| K04-T5 | LO3 | Find I24 and the speed | Four-bar 55, 130, 100, 140 mm (crank, coupler, rocker, frame) in the open assembly, crank at 135°, 5 rad/s. Find I24 on the frame line by the three-centres rule and use it to find the rocker's turning speed and its sense. | I24 at x = -148 mm (positive toward O4): 148 mm from O2 and 288 mm from O4; ω4 = 2.57 rad/s, the same sense as the crank | Within 2 percent (calculated), sense exact | The coupler's line is I23 I34; the frame line is I12 I14; I24 is where they cross. |
| K04-T6 | LO3 | Find I24 and the speed | Four-bar 40, 120, 90, 130 mm in the open assembly, crank at 250°, 8 rad/s. Find I24 and the rocker's turning speed with its sense. | I24 at x = 15.74 mm: 15.74 mm from O2 and 114.3 mm from O4; ω4 = 1.10 rad/s, opposite to the crank (two decimals, so that the band is 2 percent) | As K04-T5 | If the sense is wrong: I24 outside the two pivots means the links turn the same way. |
| K04-T7 | LO4 | Calculate | In a four-bar I24 is 24 mm from the crank pivot and 56 mm from the rocker pivot, between them. The crank turns at 15 rad/s. How fast does the rocker turn, and which way? | ω4 = 15 x 24 / 56 = 6.43 rad/s, opposite to the crank | Within 2 percent; sense exact | The link with the shorter distance to I24 turns faster. |
| K04-T8 | LO4 | Calculate | In a slider-crank I24 is 38 mm above the crank shaft and the crank turns at 120 rad/s. How fast does the piston move? | 4.56 m/s (the piston speed is ω2 times the height of I24 above the crank shaft) | Within 2 percent | Use metres: 38 mm = 0.038 m. |

### 3.5 Summary

Take-away (draft): "At each instant a moving link turns about one point. Find it, and every speed on the link follows from its distance to that point." Read-the-arrows item: four arrow sets on a rolling wheel, one correct.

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
| Centre at infinity | "The two lines never cross: the rod is not turning at this instant." |
| Centre off the link | "The instantaneous centre is not on the link. It is where the two lines cross." |
| Dead centre of the clamp | "The three pins are in one line. The arm does not move however the handle moves." |
| Invalid length | M03's message: "Lengths must be four whole millimetres from 10 to 300." |

### 4.1 Plant visit station (draft; the bench kit and the 2D rung are chapter parts, CK-2 to CK-4)

**Plant visit: station 2.4, Strobe bench, the turn centre.** Base: first review. From the second review: the centre a link turns about is kept apart from the crossing that gives a ratio between two links; not all centres are shown. Always in the flat front view, with no Tilt view (KS7).

| Element | Content |
|---|---|
| Rig on entry | A steel wheel on a straight track, rolling without slipping. Four target dots: P where the wheel touches the track, C at the centre, T at the top, S on the rim level with the centre. A brass Test Pin in a tray beside the track. The badge "Wheel centre: 1.00 m/s, steady". Wheel of this plan's preset: radius 100 mm (the review proposed 50 mm and 0.20 m/s; one wheel is kept for station and Experiment) |
| Question | "About which point is the wheel turning at this exact instant, even if there is no pin there?" |
| Guess | The hub / The point touching the track / It is not turning about any point |
| The one action | Drag the Test Pin onto the point you think is still for this instant, then press Nudge: the wheel rolls 5° |
| What appears, in order | 1. Short velocity arrows at the dots: P 0.00, C 1.00, S 1.41, T 2.00 m/s. 2. Two dotted lines at right angles to the arrows of T and S; they meet at P. 3. Arcs centred on the Test Pin are laid over the short traces of the dots: with the pin at P every trace lies on its arc; with the pin at the hub the arcs cut across the traces |
| Outcome line | "For this instant the whole wheel turns about the point that touches the track, and no pin holds it there." |
| Why? (on tap) | "That point is not moving. The top of the wheel moves twice as fast as the centre: 2.00 m/s against 1.00 m/s. Each point's speed is the wheel's turning speed times its distance from the contact point." |
| What-if cards | Slider-crank rig, crank at 60°: "Lines at right angles to the velocities of the rod's two ends meet in empty space, 270 mm above the slider. The rod is turning about that point, at 14.7 rad/s." Four-bar rig, crank at 300°: "The coupler's line meets the frame line 16.63 mm from the crank pivot and 63.37 mm from the rocker pivot. Rocker turning speed / crank turning speed = 16.63 / 63.37 = 0.26, and they turn opposite ways." Show the centre moving: steps the rig on in 30° steps and leaves a mark at each place the centre has been |
| Connect | Continue to Experiment: all six centres of a four-link mechanism and the rule that three of them lie on one line |
| What did you learn (draft) | "At each instant a moving part turns about one point. That point need not be a pin, need not be on the part, and it moves as the mechanism moves." |
| Kept apart | The first two cases find the point **one link turns about**. The four-bar card finds a different thing, the crossing that gives the **ratio of two links' turning speeds**; its sentence says "turning speed", never "speed", because the end speeds there are 0.18 and 0.30 m/s, a ratio of 0.61 |
| Different from the Experiment | The bench gives the meaning, by placing a pin and checking arcs. The Experiment gives the method for all the centres |
| Cut first if it must be simpler | Show the centre moving. Never the four-bar card: without a linkage the learner remembers a rule about wheels only (second review) |
| Numbers `[Derived]` | Wheel at 10 rad/s: 0, 1.00, 1.414, 2.00 m/s. The lines at right angles to the arrows of C and T are one and the same line, so a point off that line (S) is needed for a crossing; the review's wording is corrected in 13.4. Slider-crank at 60°: crossing at (155.65, 269.59) mm from the crank centre, rod 14.74 rad/s, slider 3.975 m/s. Four-bar at 300° (open assembly): crossing on the frame line at 16.63 mm, turning-speed ratio 0.2624, opposite senses; at 60° it lies 13.02 mm outside O2 and the ratio is 0.14 in the same sense |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values are computed by `reference/ch02_reference.py`, never by the application model (master: fixtures are not derived from the eventual production model). Tolerance: 1e-9 relative to the natural scale (KM3), floor 1e-12. Angles are in degrees only for reading; the model takes radians.

| ID | Model and effective inputs | Expected outputs or status | Independent method | Purpose |
|---|---|---|---|---|
| K04-F0 | Starter hand-check: four links, six pairs; ω = 2 rad/s, distance 0.15 m from the centre | N = 6; speed 0.30 m/s | Hand derivation, executed 18 December 2026 with `ch02_reference.py` | Nominal, independent of the presets |
| K04-F1 | Wheel R 0.100 m, centre 1.00 m/s (10 rad/s), no slip | contact point 0.00; centre 1.00; rim point level with the centre 1.41; top 2 m/s | Closed form, `ch02_reference.py` | Activity 1 and station 2.4 |
| K04-F2 | Engine r 40, l 140 mm, crank 30°, 100 rad/s | I13 = (173.21, 100) mm from the crank shaft; A to I13 160 mm; rod 25 rad/s; I24 25 mm above the crank shaft; piston 2.5 m/s | Intersection of two lines, `ch02_reference.py`; equals K02 (K02-F2, K02-F4) | Slider-crank centres |
| K04-F3 | Engine r 40, l 140 mm, crank 60°, 100 rad/s | I13 = (155.65, 269.59) mm from the crank shaft; A to I13 271.29 mm; rod 14.74 rad/s; I24 39.75 mm above the crank shaft; piston 3.975 m/s | Intersection of two lines, `ch02_reference.py`; equals K02 (K02-F2, K02-F4) | Slider-crank centres |
| K04-F4 | Engine r 40, l 140 mm, crank 90°, 100 rad/s | I13 at infinity (the two lines are parallel); rod not turning; I24 40 mm above the crank shaft; piston 4.000 m/s | Determinant zero, `ch02_reference.py` | Centre at infinity |
| K04-F5 | Four-bar 30/60/70/80 mm, open, crank 300°, 10 rad/s | I24 at x = 16.63 mm: 16.63 mm from O2 and 63.37 mm from O4; ω4 = ω2 x 16.63 / 63.37 = 2.62 rad/s, opposite to the crank | Intersection of two lines, `ch02_reference.py`; equals K01 (K01-F7, K01-F3) | Four-bar centre and ratio |
| K04-F6 | Four-bar 30/60/70/80 mm, open, crank 60°, 10 rad/s | I24 at x = -13.02 mm: 13.02 mm from O2 and 93.02 mm from O4; ω4 = ω2 x 13.02 / 93.02 = 1.4 rad/s, the same sense as the crank | Intersection of two lines, `ch02_reference.py`; equals K01 (K01-F7, K01-F3) | Four-bar centre and ratio |
| K04-F7 | Four-bar 30/60/70/80 mm, open, crank 300°: coupler centre I13 | I13 = (-37.58, 65.09) mm; ω3 = 2.85 rad/s | Lines at right angles to v_A and v_B, `ch02_reference.py` | Coupler centre, cross-check of K01 |
| K04-F8 | Toggle clamp (M07 station dimensions), handle angle 100° | crossing point 50.04 mm from the arm pivot D and 35.33 mm from the handle pivot A; arm speed / handle speed 0.706; jaw 1.29 mm per handle degree | Intersection of lines, `ch02_reference.py`; the ratio equals M07 `armPerHandle` to four decimals `[Run]` (plan 6.4) | Clamp |
| K04-F9 | Toggle clamp (M07 station dimensions), handle angle 55° | crossing point 39.13 mm from the arm pivot D and 46.25 mm from the handle pivot A; arm speed / handle speed 1.18; jaw 2.17 mm per handle degree | Intersection of lines, `ch02_reference.py`; the ratio equals M07 `armPerHandle` to four decimals `[Run]` (plan 6.4) | Clamp |
| K04-F10 | Toggle clamp (M07 station dimensions), handle angle 15° | crossing point 59.44 mm from the arm pivot D and 25.94 mm from the handle pivot A; arm speed / handle speed 0.436; jaw 0.8 mm per handle degree | Intersection of lines, `ch02_reference.py`; the ratio equals M07 `armPerHandle` to four decimals `[Run]` (plan 6.4) | Clamp |
| K04-F11 | Toggle clamp (M07 station dimensions), handle angle 6° | crossing point 82.13 mm from the arm pivot D and 3.248 mm from the handle pivot A; arm speed / handle speed 0.0396; jaw 0.0725 mm per handle degree | Intersection of lines, `ch02_reference.py`; the ratio equals M07 `armPerHandle` to four decimals `[Run]` (plan 6.4) | Clamp |
| K04-F12 | Toggle clamp (M07 station dimensions), handle angle 5° | crossing point 85.38 mm from the arm pivot D and 0 mm from the handle pivot A; arm speed / handle speed 0; jaw 0 mm per handle degree | Intersection of lines, `ch02_reference.py`; the ratio equals M07 `armPerHandle` to four decimals `[Run]` (plan 6.4) | Clamp |
| K04-F13 | Counting: 4 links; 5 links; 6 links | N = 6; 10; 15 (N = n (n - 1) / 2) | Integer arithmetic | Counting |
| K04-F14 | K04-P2 wheel: radius 0.3 m, rolling at 2 m/s | 6.67 rad/s; top 4 m/s; rim point level with the centre 2.83 m/s | Closed form, `ch02_reference.py` | Solved problem answer |
| K04-F16 | K04-P1: four-bar 50/120/100/150 mm, open, crank 45°, 8 rad/s | I24 at x = -20.97 mm: 20.97 mm from O2 and 171 mm from O4; ω4 = 0.981 rad/s, the same sense as the crank | Intersection of two lines, `ch02_reference.py`; equals K01 (K01-F14) | Solved problem answer |
| K04-F15 | Lengths 8, 60, 70, 80 mm | status `invalid-input` (M03 message) | M03 `validateInput` `[Repo]` | Invalid input and recovery |

Coverage: ordinary cases K04-F1 to K04-F3, K04-F5 to K04-F6 and K04-F8 to K04-F10 (new numbers); nominal K04-F0, K04-F14; limit and zero: the dead centre K04-F12, centre at infinity K04-F4; invalid: K04-F15; singular: K04-F4 (parallel lines); symmetry or property: the ratios equal K01 and K02 (K04-F2, K04-F3, K04-F5, K04-F6, K04-F7) and M07 `armPerHandle` (K04-F8 to K04-F12), at 3600 positions in the tests; grid convergence: not applicable (no search); exact and approximate agreement: not applicable.

### 5.2 Properties, browser scenarios, open items of the plan

Fixtures as tabled. Properties: ratio from I24 equals K01's ω4 / ω2 at 3600 positions; the engine's I24 distance times ω equals K02's piston speed; the clamp ratio equals `armPerHandle`. Open: FK-6 (is K04 in the syllabus? `TOPICS.md` tags it E, extension), FK-2 (centre notation I12 or P12).

Browser scenarios (shared tests are referenced, not reprinted, per master Q1): first-run guided activity; parameter edit and invalid recovery; model, plot and table agreement; construction and an unseen assessment item; keyboard-only route; mobile route (320 and 390 px); save, reload and export reparse; and the scientific edge named in 5.1 (the centre at infinity and the dead centre of the clamp). Entry-state test: the X1 count (KD-13); sentence tests: every number in a sentence equals the formatted model value (KV7) and the sentence limits of KF3 (Q13).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer to a problem of 3.3, the row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability and findings of slice a

| Objective | Activity or content | Assessment items | Fixtures |
|---|---|---|---|
| LO1 | K04-A001, K04-A002; Concepts C1 to C3; station 2.4 (K04-S2.4) | K04-T1, K04-T2 | K04-F1 to K04-F4, K04-F7, K04-F14 |
| LO2 | Concepts C4, C5; Solve K04-P2 | K04-T3, K04-T4 | K04-F13 |
| LO3 | K04-A003; Concepts C6; Solve K04-W2, K04-P1 | K04-T5, K04-T6 | K04-F5, K04-F6, K04-F16 |
| LO4 | K04-A003; Concepts C7; Solve K04-W1, K04-W2 | K04-T7, K04-T8 | K04-F2, K04-F3, K04-F8 to K04-F12 |

Findings of slice a (gaps found while writing this file; none changes a number):

1. LO2 (counting, inspection) has no Experiment task; it is taught in Concepts C4 and C5 and assessed in K04-T3 and K04-T4. Slice c may add a "list the centres" More row to K04-A003 (the plan's More column already says "All six centres listed").
2. The toggle clamp appears in the plan's presets (heading 5) and in station 2.4's entry, but it has no Experiment task and no assessment item. Since 22 December 2026 it is a figure of Concepts C7 (section 6). Whether it needs more than that is a scope question for faculty (FK-6).
3. K04 is tagged E (extension) in `TOPICS.md`: whether it is in the syllabus is open (FK-6). Nothing in K05 to K07 depends on K04.
4. Aronhold-Kennedy is stated, not proved (the starter listed "Kennedy theorem"); FK-9 may require a proof in Concepts.

## 6. Implementation and readiness

### Lesson review corrections · 22 December 2026 (draft)

An independent lesson review of the draft was worked through. No keyed answer was wrong. Feedback now gives the slip written for the item, the answer or the option chosen; the general sentence is used only where an item has no slip. Each wrong option of the Summary quiz has its own reply. "By construction" starts by drawing the linkage to scale. "By the equations" shows every angle, component equation and elimination, each worked from the figures printed before it. The learner text uses "anticlockwise" throughout and writes a relative velocity as v_BA, read "the velocity of B relative to A". Tests: `tests/scaffold/kinematics-wrong-methods.test.ts` (a known wrong method is refused for every number asked), `tests/scaffold/kinematics-printed-arithmetic.test.ts` (every printed sum) and `tests/scaffold/kinematics-quiz-feedback.test.ts`. All wording stays draft `[New]` with no faculty review.

Changes to this topic: the headline question about the clamp is answered in Concepts C7 (in line, I24 falls on the handle pivot, so the ratio is zero: 2.4, handle angle 5°). C2 says when the two lines cross and when the speeds are needed as well. The one name is "instantaneous centre"; "still point" is introduced once, in C1, and the Experiment uses the one name too (since the working decisions below). The Experiment's wheel uses the bench letters: P contact, S side, T top. Quiz option 4 reads "Zero, left, double left", as its picture shows. K04-T5 and K04-T6 say that I24 is positive toward O4. Rod and rocker speeds are asked as sizes. K04-W1 and K04-W2 use the three-centres rule by name, and K04-W2 also finds the coupler's centre I13.

Not built, although this file promises it: the list of all six centres under More of activity 3 (3.2), the speed of any rim point the learner taps (3.2). The toggle clamp is a figure of C7, not a worked or interactive case.

Proposed additions, awaiting faculty (draft, not built): the speed of a general coupler point from I13, and coincident points.

### Working decisions · 22 December 2026 (provisional until ratified)

Made under the owner's standing delegation of 22 December 2026 (package WP-07 in `docs/decisions/WORKING-DECISIONS.md`). They are provisional until the owner ratifies them. They approve no gate and no release.

- **Toggle clamp (K04-F8 to K04-F12).** `clampCentres` takes the pose from M07 `toggleAt` and finds I24 where the link's line meets the line through the pivots. It returns the two distances, the speed ratio and the jaw travel per handle degree. The manifest declares M07.
- **One clamp only.** The sizes are those of station 7, stated in `model.ts` because M07 keeps them outside its model. For other sizes M07 can return the mirror assembly, so no other sizes are offered. A test holds the assembly over the whole swing, and the ratio is compared with M07 `armPerHandle`.
- **Concepts C7** shows the clamp in two poses and answers the opening question. The Experiment keeps its three activities.
- **Statuses.** The list in 2.1 now includes `singular` and `infeasible`, which the model already returned. An engine rod that is not longer than the crank stays `invalid-input`.
- **One name.** "Instantaneous centre" everywhere; "still point" is said once, in C1.
- **Station 2.4** takes the outcome line of 4.1.
- **One limit for reading.** Every sentence a learner reads has 25 words or fewer. The model API version is 0.2.0, and so run IDs change.

### Current preview candidate · 20 December 2026

A dependent four-bar closure gives singular status without a speed ratio. Distinct parallel lines retain the infinite-centre result. The wheel helper accepts a positive finite radius and positive rightward speed. Offsets are measured from the road contact. Centre counts must be whole numbers. Pin selection is a single labelled group. The two linkage cases ask about the actual construction.

Introduction, Concepts, Experiment, Solve, Assessment and Summary are available in preview, along with the optional station. The assessment boards are T2, T5, T6. For these items the answer set and the checked drawing are reported separately. Full credit requires both. Pointer and typed vector entry have the same KC4 tolerances. Assessment has no hints. Worked and practice drawings retain the three-stage aid.

### Run contract and bench export, preview candidate · 22 December 2026

Draft for owner and faculty review. Nothing here approves a gate, a release or this specification.

**Run contract (master S2).** `run.ts` wraps the model and solves nothing; the outputs equal a direct model call bit for bit. Four adapters: `wheelRun` (model `rolling-wheel-centre`, one answer and no coordinate), `engineCentresRun` (`slider-crank-centres`) and `fourBarCentresRun` (`four-bar-centres`), these two with the crank angle as the query coordinate, and `clampCentresRun` (`toggle-clamp-centres`), with the handle angle. The wheel is held to the ranges of 2.2. The reachable range of the four-bar comes from M03 `runOf`, a second M03 call beside the `queryAt` named in 2.1.

**Draft interpretation of master S2, 22 December 2026, awaiting the owner's confirmation.** Master S2 has no status for a centre at infinity. S2 lets a quantity that does not apply be left out, with metadata the topic defines, and gives validity to each output, not to the whole run. A centre at infinity is a correct result, not a failed solve. So the outcome is `valid`, the model's data passes through unchanged with its own `at-infinity` status, the centre is absent (no zero, no large number, no failure status), and one diagnostic `centre-at-infinity` names each absent centre and every other output the model leaves out with it (`distA` for the engine; `omega3` with I13 and `d12`, `d14` with I24 for the four-bar). The coupler centre I13 of the four-bar is treated the same way where the model leaves it out. Neither the model nor the contract was changed.

The clamp run takes no input: its sizes are fixed for the model version and are recorded with the solver settings. The run ID is the SHA-256 of the canonical snapshot: topic, model and version, convention `K-xy-ccw-v1`, SI inputs and solver settings. Bad input is refused before any run exists, with a reason and no partial result. The solver settings are fixed for a model version; any other value is `unsupported`. A length the model takes in millimetres is kept to 15 significant digits: the snapshot records those metres and the model gets the same digits, so equal model inputs give equal run IDs. **Provisional (coordinator's decision under the owner's delegation, 22 December 2026):** the solver settings also record the version of each upstream model used (M04 for the engine, M03 for the four-bar, M07 for the clamp, none for the wheel), so an upstream change of version changes the run ID. The adapter reads it from `modelDependencies`, because a topic may import only another topic's model; the generator stops if that differs from the owner's own version. Tests: `tests/run.test.ts` and `tests/scaffold/run-adapters.test.ts`.

**Open for the Chapter 2 corrections, no code changed.** At equal links 50/50/50/50 mm and crank angle 0 the crank pin A falls on the rocker's fixed pivot, and M03 `queryAt` answers `underdetermined`. The K04 model answers `singular`, and the adapter passes that on. The run is marked `periodic` for a linkage that passes through a change point, and M03's `uninterruptedRotation` is not passed on. For a rod longer than the crank by one part in 10^10 or less, at crank angle 90°, the K04 engine answers `infeasible` where K02 answers `singular`.

**Bench export (master E2).** The strobe bench writes layout version 4. The JSON and the CSV both carry the input SI values, the solver settings, the run ID and the full-precision numbers behind the rounded readings and sentences, with units in the CSV headers; the readings stay rounded. The two files share the export ID and time. A case that cannot supply one of these, or has a result that is not a finite number, is refused, not exported with blanks. A number that is not finite at one position is exported as invalid with its reason, in its own cell. A distance to a centre at infinity is exported as not applicable with the reason: in the JSON `valueSI` null, `validity` `not-applicable` and a `reason`; in the CSV the words `not applicable:` and the reason. No case on the bench stands at such a position today. The bench exports 101 equal steps of the case on screen, not the 1° step of 2.1; this specification governs, and the difference goes to the Chapter 2 corrections. Tests: `tests/scaffold/bench-export.test.ts`.

### Historical implementation notes through 19 December 2026

The records below describe the scope of each earlier change on its own date. Use the candidate above for current coverage and marking.

**Files, when the owner approves a build** (none exists; nothing is created now): `topic.ts`, `lesson.ts`, `model.ts` (closed-form centre layer over the M03, M04 and M07 imports; line intersection and ratio), `Lab.tsx`, `Plant.tsx` and its Poster rung, `tests/reference.json`, `tests/model.test.ts`. Model dependencies and public API: Consumes poses from M03 `queryAt`, M04 `queryAt` and M07 `toggleAt` (public API, positions only); K01 and K02 only for cross-checks in tests. Owns centre location and speed ratios. Acyclic (KM1). Shared component changes needed: the chapter arrow kit and diagram view (CK-2), the construction kit (CK-3) and the bench kit (CK-4); none of these changes a master contract (chapter SSOT section 4).

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is slice a, unreviewed. The numbers were computed twice (reference script, two methods); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened; FK-1, FK-4, FK-9 and the items named in 5.2 |
| Scientific and content tests | BLOCKED | Not executed. The fixtures of 5.1 are the contract for `tests/reference.json` |
| Integrated browser/UX/accessibility | BLOCKED | Not executed; nothing built |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no build go-ahead exists for Chapter 2 (chapter SSOT section 10) |

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (18 December 2026): rewritten to the topic template from the plan draft 1.7 (slice a), after the owner's word to rewrite the seven topic files. Replaced: sections 1 to 6 of the starter and its section 7 pointer. Kept: the executed starter hand-check as fixture K04-F0, the sole topic SSOT status and the sign convention. New: objectives with IDs and mapping, derivation, input table, fixture table and expected values, 8 unseen assessment items, task and problem contracts, state sentences, findings. No decision of the owner changed; open: KD-9, KD-10, KD-11.

**Build change (19 December 2026, Experiment activities 1 to 3, tasks K04-A001 to K04-A003).** Decisions: (1) Activity 1: a wheel rolling without slip (R 100 mm, centre at 1 m/s, so 10 rad/s); the roll slider moves it and Measure shows the still contact point and the speeds of two rim points (1.41 and 2.00 m/s). (2) Activity 2: the learner constructs the rod's still point on the slider-crank (crank 40 mm, rod 140 mm, 100 rad/s) with the construction kit: a line through A and a line through B, each at right angles to its velocity, then the crossing. Crank angle 60 degrees (crossing at 155.65, 269.59 mm, rod 14.74 rad/s clockwise) or 90 degrees (the lines are parallel and the tool says the rod is not turning). Form route only. (3) Activity 3: the four-bar 30/60/70/80 mm at 10 rad/s starting at 300 degrees; Extend draws the rod's line to the frame line, which gives the third centre and the ratio 16.6 / 63.4 = 0.26 (opposite senses), with the count n(n - 1) / 2 under More. (4) K04 has the prerequisites M03 and M04 in `topic.ts`. Checks: unit tests 42, e2e 7, axe by hand. Not built: the clamp tool (FK-6 has no task), Concepts, Solve, Assessment, Summary.

**Written sections change (19 December 2026, Solve and Assessment, tasks K04-W1 to K04-T8).** Built on `src/shared/learning` (marking in `grade.ts`, pages in `Learning.tsx`) with this topic's `content.ts`. Every answer the learner is marked against is computed from this topic's model, and `tests/content.test.ts` compares each one with the value printed in 3.3 and 3.4 (all matched on the first run). Departures and decisions: (1) Marking follows KC4: a calculated answer within 2 percent, a drawn or read answer within 5 percent, an angle on a circle within 2 degrees; the printed digit is always accepted. (2) Worked examples show two methods (construction, equations) one step at a time, and the answers on request; practice problems and items give a hint on request and the common slip of the SSOT after a wrong answer. (3) Items that ask the learner to build or mark a drawing (K04-T2, K04-T4, K04-P2) are answered here by entering the numbers read from a drawing made on paper or worked out, because the construction tool is bound to the Experiment's own rigs; the page says so. (4) Nothing is saved: a reload starts again, and the count of right answers is for the visit only. (5) Item wording and the multiple-choice options are draft [New] and have had no faculty review; where the SSOT gave an item a free-form answer (for example K04-T4, which centres are found by inspection), it is asked as choices. (6) Concepts, Introduction and Summary are still not written.
