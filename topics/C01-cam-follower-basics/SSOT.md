# C01 — Cam/follower basics

Revision 0.7 | 30 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md` drafted: lesson manuscript `draft/content.md` and fixture data `draft/fixtures.json`; not reviewed, not approved; this file by itself authorises no code, and the preview-only draft model of section 8 was written on the owner's instruction of 24 December 2026)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) | Chapter: no chapter SSOT exists for the Cams family; the companion is `chapters/CH04-cams/MASTER_PLAN.md` draft 1.0 (22 December 2026, non-normative) | Baseline: revision 0.2 on branch `claude/content-c01-d8a189` cut from `integration/wave1-2026-12-22` at `a94e728`; revision 0.3 on `claude/phase-b-cams` cut from `integration/wave1-2026-12-22` at `eed47aa` | Reviewer: pending

Sole topic SSOT for C01. It replaces the starter (revision 0.1-authoring, which cited master v0.9). Master rules are referred to by ID (P, A, L, U, S, E, D, Q) and are not copied. Chapter-plan rules (CN, CC, CF, CP, CG, CM, CV), owner decisions (CD) and faculty items (FC) are those of `chapters/CH04-cams/MASTER_PLAN.md`; they are proposals until a chapter SSOT is written (plan step CB-2), and the ones this file relies on are listed in section 7.

Evidence tags, as in the chapter plan: `[Derived]` computed by a reference script that shares no code with the application; `[Memory]` recalled from standard Theory of Machines teaching with no book open, a **proposal that needs faculty review** (FC-10); `[New]` proposed here, in no source. Every number in this file is `[Derived]` unless tagged, and each one cites its line in one of two outputs:

- **ch04 Lnn**: line nn of `chapters/CH04-cams/reference/ch04_reference_output.txt` (the chapter run).
- **c01 Lnn**: line nn of `topics/C01-cam-follower-basics/reference/c01_reference_output.txt` (this topic's run, `c01_reference.py`, added because the chapter output does not hold every number this file needs).

No lecture notes or textbook were available; source intake (T0) is **BLOCKED** (1.5). Sentences in quotation marks in sections 3 and 4 are draft `[New]` learner wording; faculty may change every one.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | C01 Cam/follower basics; family Cams (proposed Chapter 4, CD-1); first topic of the family |
| Prerequisites | M01 Links, joints and constrained motion (the starter's proposal, kept; plan CM1). No other edge is proposed |
| Model-owner dependencies | None computed. C01 consumes from M01 vocabulary only, as prose: revolute pair, prismatic pair, higher pair (line or point contact) and force closure, which M01 defines in its lesson text (`topics/M01-links-joints/lesson.ts`, concept "Contact and closure") `[Repo]`. No M01 model API is imported. C01 owns the items of 2.9; the consumers named there are candidates, not frozen edges |
| Required prior skills | Right-angled triangles (Pythagoras), sine and cosine of an angle, reading a graph. Refresher: one sentence and a link to M01 in Overview |
| Duration | 45 minutes of study `[New]`: a planning estimate that has not been measured, not the approved duration of the title bar (master U2); for the owner to confirm or replace (C01-T5) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved; core or enrichment is a faculty decision |
| Difficulty | Introductory |
| Stable IDs | Concepts blocks C01-C1 to C01-C7 (local subsection IDs, master U1); activities C01-A001 to C01-A003; solved problems C01-P001 to C01-P006; assessment items C01-P101 to C01-P106; fixtures C01-F0 to C01-F27; findings C01-R1 to C01-R13; reconciliation rows C01-Q1 to C01-Q5 (5.5). Lesson blocks of `draft/content.md` carry these IDs, plus C01-OV (Overview), C01-SC (scope and symbols), C01-EX (Experiment stage) and C01-RC (Recap). The chapter plan's case names W1, W2, P1, P2 are kept as aliases in 3.4 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment items | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Describe any follower in three independent words: how it moves (slides or swings), what touches the cam (knife edge, roller or flat face) and, for a sliding follower, where its line lies (in line, or offset by a stated distance to a stated side) | C01-C1, C01-C2 | C01-A002 (tip), C01-A003 (line); quick check in C01-C2 | C01-P002 (worked), C01-P006 (practice) | C01-P101, C01-P102 | C01-F26 |
| LO2 | On a drawing, name the trace point, base circle, prime circle, pitch curve and cam profile, and calculate base, prime and pitch-circle radii of a disc cam (prime radius = base radius + roller radius) | C01-C3, C01-C4 | C01-A001 | C01-P001 (worked), C01-P003 (practice) | C01-P103, C01-P104 | C01-F0, C01-F1, C01-F7, C01-F11, C01-F15, C01-F16, C01-F19, C01-F20 |
| LO3 | Explain, with one cam and three followers, what decides the follower's motion (5.5, C01-T13); and find the lift and the cam angle of the rise from one turn, in line and offset | C01-C5, C01-C6 | C01-A002, C01-A003 | C01-P001 and C01-P005 (worked), C01-P003 and C01-P004 (practice) | C01-P105, C01-P106 | C01-F2 to C01-F6, C01-F8 to C01-F10, C01-F12, C01-F14 to C01-F18, C01-F21, C01-F22, C01-F27 |

Each objective has learning content, an Experiment activity, a worked and a practice case and two unseen assessment items (master L1, L2). LO1's "slides or swings" has no Experiment handle because the C01 model has no swinging follower (finding C01-R2).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | A round disc fixed off-centre on a turning shaft pushes a small pump plunger up and down once every turn `[Memory]` (an eccentric; faculty item FC-11). The same idea, with shaped cams, opens the valves of an engine `[Memory]` |
| Driving question | "The roller runs on the cam's edge. Is the edge the curve that sets the follower's motion?" (plan 6.1) |
| Answer the topic reaches | "Not by itself. The roller's centre moves on a curve outside the edge, the pitch curve, and the follower moves exactly as a sharp point would on that curve." |
| Transfer goal | C02 chooses the motion first; C03 and C04 build the cam from the pitch curve; C05 asks whether that cam can be made. All four use C01's words and circles (2.9) |
| Weak-learner scaffolds | One cam (the preset) in every activity and in the first worked case; plain word first and the term second (plan 4.3, Chapter 1 rule X10); the four curves drawn in four line styles with names on leader lines (CF2); the displacement diagram and the cam tied by one dot (CF3); every number in a sentence formatted from the model (CC6); progressive hints in Solved problems; free retry in Assessment |

Likely misconceptions (draft, `[Memory]`; plan 6.1 heading 4, with (f) added `[New]`):

| ID | Misconception | Where it is corrected |
|---|---|---|
| (a) | The roller rolls on the pitch curve | C01-C3, C01-C4, C01-A001, C01-P104 |
| (b) | Base circle and prime circle are two names for one circle | C01-C4, C01-P103 |
| (c) | The cam alone decides the motion | C01-C5, C01-A002, C01-P105 |
| (d) | The lift is the cam's largest radius | C01-C5, C01-P103 |
| (e) | The cam pulls the follower back down. In this lab contact is assumed and nothing is said about what keeps it (CC8) | C01-C1, C01-C7 |
| (f) | Moving the follower's line sideways changes every follower's motion in the same way `[New]` | C01-C6, C01-A003, C01-P106 |

### 1.4 Scope and exclusions

In scope: the classification of followers; the trace point of each tip; base circle, prime circle, pitch curve and cam profile; the round disc cam (a circle turning about a point off its centre) with a knife edge, a roller or a flat face on a sliding follower, in line or offset; follower height and displacement against cam angle; lift; cam angles of the lowest and highest positions; angles of rise and return.

Excluded, and why:

| Excluded | Why | Where it is taught |
|---|---|---|
| Motion laws, rise-dwell-return programs, velocity, acceleration, jerk, cam speed | The disc cam needs no law (CD-6); C01 shows no rates, so no cam speed is declared | C02 |
| Building a cam profile from a displacement diagram; pressure angle; flat-face face width for a program | One owner per equation set (master P2, plan CM1) | C03 |
| Geometry of a swinging follower | Owned by C04; C01 only names it (LO1) | C04 |
| Curvature, undercutting, design limits | | C05 |
| Forces, springs, weight, contact stress, wear, the follower leaving the cam | The models are geometry of rigid ideal parts and assume contact (CC8); FC-9 decides whether the lesson mentions them | Not in the Cams family |
| Cams other than a plate cam (cylindrical, end, wedge) and followers that turn as they slide | Not in the catalogue's C01 row; one plane only (CV1) | Not planned |
| A flat face that is not at right angles to its line of travel | Not needed for the objectives | Not planned |

### 1.5 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every problem and item in this file uses new numbers; each answer is `[Derived]` and classified **replaced** (there is no source answer to retain or correct) |

T0 stays BLOCKED until faculty supply the lecture notes (the "N" source of `TOPICS.md`; plan FC-5). Nothing restricted is in this repository (AGENTS.md rule 5). If the notes hold problems like those of 3.4, the disposition changes row by row and the numbers are re-run through the reference scripts.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | `c01-disc-cam`, version 0.1.0-draft, owner C01, **exact** (closed form; no approximation anywhere). Kind `swept` (master S2): one run per case, queried at the cam angle. Companion qualitative model `c01-follower-class` (2.8), kind `static`. Convention ID `C-xy-ccw-v1` (plan CC1, CD-3) |
| Geometry | 2.2. A circular disc of radius R whose centre C lies a distance q (the eccentricity) from the turning centre O; the cam turns about O. One sliding follower on the vertical line x = e above the cam, with a knife edge, a roller of radius Rr or a flat face at right angles to its line |
| Assumptions | Rigid, ideal parts in one plane; the follower stays in contact with the cam throughout (CC8: contact is assumed, nothing keeps it in the model); the knife edge is a sharp point; the roller does not slip or deform and its turning is not modelled; the guide is exact and has no clearance; no force, mass, friction or wear |
| Inputs | 2.4 |
| Equations | Derivation 2.3; outputs 2.5 |
| Method | Closed form only (2.7). No root search, iteration or time stepping in the application |
| Boundary | 2.6 |
| Sampling | 2.7 |
| Verification | Two reference runs, each comparing two methods that share no formula: the chapter run (ch04) and this topic's run (c01). Model tolerance 1e-9 relative to the natural scale 2q for lengths, with an absolute floor of 1e-12 m; 1e-9 rad for angles (plan CM3). Fixtures in 5.1 |

### 2.2 Frame, signs and units

- **Frame.** Turning centre O at the origin. x to the right, y up. Angles and angular rates counter-clockwise positive (master S1; plan CC1). SI inside the model (m, rad); mm and degrees on screen.
- **Cam angle θ.** The angle the cam has turned counter-clockwise from its reference position. In the reference position (θ = 0) the disc centre C is straight below O. The cam always turns counter-clockwise in C01 (CC2). θ is periodic: 0 and 2π are the same position.
- **Disc centre.** C(θ) = (q sin θ, −q cos θ). This is the point (0, −q) turned counter-clockwise through θ.
- **Follower.** It slides along the vertical line x = e above the cam (CC3). e = 0 is **in line** (the line passes through O); e > 0 is a line to the **right** of O; e < 0 to the left. Learner wording always names the side in words.
- **Height and displacement.** y is the height of the trace point above O. The displacement s is measured upward from the follower's **lowest position over the whole turn**: s(θ) = y(θ) − y_lo. With an offset the follower is not at its lowest at θ = 0 (C01-F10; finding C01-R9).
- **Trace point** (plan 4.3): the knife edge's tip; the roller's centre; for a flat face, the point of the face on the follower's line.
- **Cam frame.** Points fixed to the cam are described in the cam's own frame, which coincides with the ground frame at θ = 0. A ground point P at cam angle θ is, in the cam frame, P turned clockwise through θ.

### 2.3 Derivation

Each step is signed and in SI. Lengths in metres, angles in radians.

**Base circle.** The base circle is the smallest circle about O that fits inside the cam (plan 4.3). The nearest point of a disc of radius R to a point O inside it, at distance q from its centre, lies on the line from C through O, at distance R − q from O. So

  Rb = R − q, with 0 ≤ q < R. (1)

**Knife edge.** The tip T = (e, y) is on the disc's edge: |T − C| = R. With C from 2.2,

  (e − q sin θ)² + (y + q cos θ)² = R².

The follower is above the cam, so the upper root is taken:

  y_knife(θ) = −q cos θ + √(R² − (e − q sin θ)²). (2)

**Roller.** The roller touches the disc's edge. Two circles that touch from outside have their centres a distance apart equal to the sum of their radii, and the touching point lies on the line joining the centres. So the roller's centre T is always R + Rr from C, and (2) holds with R replaced by Re = R + Rr:

  y_roller(θ) = −q cos θ + √((R + Rr)² − (e − q sin θ)²). (3)

  Touching point: C + R (T − C)/(R + Rr).

Seen from the cam, the roller's centre therefore moves on the circle of radius R + Rr about the disc centre: **the pitch curve of the roller is a circle Rr larger in radius than the disc (10 mm on the preset), with the same centre**, whatever the offset e (C01-F7). The roller moves exactly as a knife edge would on a disc of radius R + Rr (C01-F6). For the knife edge the pitch curve is the cam's edge itself.

**Prime circle.** The prime circle is the circle about O on which the trace point sits at its lowest, in line (plan 4.3): the smallest circle about O that touches the pitch curve. By the argument of (1) applied to the pitch circle,

  Rp = (R + Rr) − q = Rb + Rr (roller); Rp = Rb (knife edge). (4)

**Flat face.** A flat face at right angles to its line stays horizontal and rests on the highest point of the disc, which lies straight above the disc centre:

  y_flat(θ) = −q cos θ + R, touching at x = q sin θ. (5)

The follower's line e does not enter (5): moving a flat face's line sideways changes where the face touches, not how it moves. Measured from the follower's line the touching point is at q sin θ − e (C01-F12).

**Lowest and highest positions (knife edge and roller).** Write Re = R for the knife edge and Re = R + Rr for the roller. The trace point is always Re from C, and C is always q from O. By the triangle inequality the trace point's distance from O, |T|, lies between Re − q and Re + q, and each value is reached once in a turn: the nearest when O lies between C and T on one line, the farthest when C lies between O and T. On the line x = e the height y = √(|T|² − e²) grows with |T|, so

  y_lo = √((Re − q)² − e²), y_hi = √((Re + q)² − e²), lift h = y_hi − y_lo. (6)

The cam angles where they happen follow from the direction of C, which is θ − 90° (2.2). At the lowest, C points opposite to T; at the highest, C points the same way as T; T points at 90° − asin(e/|T|). Hence

  θ_lo = 360° − asin(e/(Re − q)), θ_hi = 180° − asin(e/(Re + q)) (both taken in [0°, 360°)), (7)

  rise β_r = θ_hi − θ_lo + 360° = 180° + asin(e/(Re − q)) − asin(e/(Re + q)); return β_d = 360° − β_r. (8)

For e > 0 (line to the right, cam counter-clockwise) asin(e/(Re − q)) > asin(e/(Re + q)), so the rise takes more than half a turn and the return less. Replacing e by −e swaps rise and return (C01-F9).

**Flat face, lowest and highest.** From (5): y_lo = R − q at θ = 0, y_hi = R + q at θ = 180°, lift 2q and rise 180° at any offset.

**In line (e = 0).** All three tips: lowest at 0°, highest at 180°, lift h = 2q, rise and return 180° each. For the knife edge and the roller,

  s(θ) = q(1 − cos θ) − [Re − √(Re² − q² sin² θ)]. (9)

The flat face has s = q(1 − cos θ). The bracket is never negative and shrinks as Re grows, so at every angle **knife edge ≤ roller ≤ flat face**, equal at 0° and 180° (C01-F5), and a larger roller moves more like a flat face (C01-F13). The curves are mirror images about 180° (C01-F3).

**A remark, not a model link `[Memory]`.** In line, (2) has the form of the piston position of a slider-crank whose crank is q and whose rod is R (the disc centre plays the crank pin, the tip the piston pin), and (5) that of a Scotch yoke (plan 6.1 heading 5; FC-11). C01 does not import or compare with the M04 or M06 models; the remark may appear in More only.

**Dimensions.** Every term of (1) to (9) is a length (m) or an angle (rad); the arguments of asin are ratios of lengths.

### 2.4 Inputs, controls and valid domain

Snapshot parameters `parametersSI` of `c01-disc-cam` (master S2). Display units in brackets. Every range is inclusive unless stated.

| Key | Meaning (learner words) | Unit (display) | Allowed values | Step | Default (preset) | Notes |
|---|---|---|---|---|---|---|
| `tip` | What touches the cam | none | `knife`, `roller`, `flat` | three choices | `roller` | |
| `R` | Disc radius ("size of the disc") | m (mm) | 0.020 to 0.080 m, whole millimetres | 1 mm | 0.040 m | |
| `q` | Distance of the turning point from the disc centre ("how far off-centre the disc is turned") | m (mm) | 0 to 0.030 m, whole millimetres | 1 mm | 0.010 m | q = 0 is a boundary (2.6) |
| `Rr` | Roller radius | m (mm) | 0.002 to 0.020 m, whole millimetres | 1 mm | 0.010 m | Present **only** when `tip` = `roller`; omitted otherwise (master S2). The session keeps the last roller radius as a display preference while another tip is chosen |
| `e` | Follower line ("how far the follower's line misses the turning centre; plus to the right") | m (mm) | −0.020 to +0.020 m, whole millimetres | 1 mm | 0 | |
| θ (query coordinate, not a parameter) | Cam angle | rad (degrees) | [0, 2π); 2π is the same position as 0 | 1° by drag, 5° by arrow keys, 30° by Page Up and Page Down | 0 | Cursor, not part of the run identity (master S3) |

Cross-field constraints (each a strict inequality):

1. q < R: the turning point lies inside the disc, so the base circle exists (equation 1).
2. Knife edge: |e| < Rb = R − q. Roller: |e| < Rp = R − q + Rr. Otherwise the follower's line would miss the cam for part of the turn (equation 2 or 3 has no real root), and at |e| = Rp the follower would only graze it at its lowest.
3. Flat face: no constraint on e within its range; the face is assumed wide enough, and the touching point is reported (2.5).

The preset satisfies every constraint by a wide margin (Rb = 30 mm, the largest |e| offered in the activities is 10 mm). Solver configuration `solverConfig` holds the method name only, `{ method: "closed form" }`. `schemaVersion` 1. Unknown keys, missing keys, non-finite values and values that are not whole millimetres (|1000 × value − nearest whole number| > 1e-9, value in m) are rejected (master S2).

**Where the learner meets these inputs.** On entry, none: the preset is fixed and the learner moves only the cam (2.4 query) and, in activities 2 and 3, one choice (3.3). "Change the sizes" in More (4) offers numeric fields for R, q, Rr and e with exactly the ranges above; it is the only place an invalid state can be typed. Solved problems open their exact case in the lab (master L1); case links (master U1) are validated against this table.

### 2.5 Outputs

Run outputs (once per case), all SI:

| Output | Definition | Unit | Valid when | Display |
|---|---|---|---|---|
| `baseRadius` | Rb = R − q (1) | m | always | mm, 2 decimals (CC6) |
| `primeRadius` | Rp (4) | m | knife edge, roller; **omitted** for the flat face (not used, finding C01-R7) | mm, 2 decimals |
| `pitchCurve` | Roller: circle, centre (0, −q) in the cam frame, radius R + Rr. Knife edge: the cam's edge, centre (0, −q), radius R. **Omitted** for the flat face | m | as stated | drawn; radius in mm, 2 decimals |
| `pitchGap` | Roller: the gap between the pitch circle and the disc, square to the circles Rr; along a line from O, smallest Rr (on the line O–C) and largest √((R+Rr)² − q²) − √(R² − q²) (square to it) | m | roller | mm, 2 decimals, in More (3.3) |
| `lowestHeight`, `highestHeight` | y_lo, y_hi (6), flat face from (5) | m | always | mm, 2 decimals |
| `lift` | h = y_hi − y_lo | m | always; 0 when q = 0 | mm, 2 decimals |
| `lowestAngle`, `highestAngle` | θ_lo, θ_hi (7); flat face 0 and π | rad | q > 0; **not defined** when q = 0 (every angle is both) | degrees: whole in sentences, 1 decimal in More (CC6) |
| `riseAngle`, `returnAngle` | β_r, β_d (8) | rad | q > 0; not defined when q = 0 | degrees, as above |
| `lineLabel` | `in-line` when e = 0, otherwise `offset` with side `right` (e > 0) or `left` (e < 0) and size \|e\| | none | always | words |
| `faceTouchRange` | Flat face only: the two ends of `faceTouchOffset` over one turn, (−q − e, q − e), leftmost first | m | flat face | mm, in More (3.3) |
| `flatKnifeGap` | In line only: the largest height of the flat face over the knife edge on the same disc, R − √(R² − q²), and the two cam angles where it occurs, 90° and 270° | m, rad | every tip with e = 0 and q > 0 | mm, 2 decimals, in More (3.3) |
| `events` | Two ordered events per turn, `lowest` at θ_lo and `highest` at θ_hi, plus the periodic seam at 2π ≡ 0 | rad | q > 0 | marks on the diagram |

Query outputs at a cam angle θ:

| Output | Definition | Unit | Display |
|---|---|---|---|
| `discCentre` | C(θ), ground frame | m | drawn |
| `traceHeight` | y(θ) from (2), (3) or (5) | m | mm, 2 decimals |
| `displacement` | s = y − y_lo | m | mm, 2 decimals |
| `tracePoint` | (e, y), ground frame | m | drawn |
| `contactPoint` | Knife: the tip. Roller: C + R(T − C)/(R + Rr). Flat face: (q sin θ, y) | m | drawn |
| `faceTouchOffset` | Flat face only: q sin θ − e, the touching point measured from the follower's line, + to the right | m | mm, 2 decimals, in More |
| `event` | `lowest` or `highest` when θ is within 1e-12 rad of θ_lo or θ_hi; otherwise absent | none | state sentence (2.6) |

Every quantity is valid for every θ of a valid run, except the angle outputs when q = 0. The model has no `singular`, `infeasible` or `nonconverged` state inside its domain: the disc is convex everywhere, so every tip in the domain touches it at exactly one point.

### 2.6 Invalid, boundary and event states

Exact learner sentences (draft `[New]`). Every value in braces is the model's value formatted by CC6.

| State | Status (master S2) | Trigger | Learner sentence | Result shown | Recovery |
|---|---|---|---|---|---|
| Ordinary | `valid` | Any input inside 2.4 with q > 0 | (activity sentences, 3.3) | Current | — |
| Lowest position | `valid`, event `lowest` | θ = θ_lo | "The follower is at its lowest point." | Current | — |
| Highest position | `valid`, event `highest` | θ = θ_hi | "The follower is at its highest point, {lift} mm above its lowest." | Current | — |
| No lift | `valid`, diagnostic `no-lift`, angle outputs not defined | q = 0 | "This disc turns about its own centre, so the follower does not move." | Current; the diagram is a flat line at 0 and the angle outputs read "Not defined here: the follower does not move" (master U5) | — |
| Turning point not inside the disc | `invalid-input`, code `q-not-inside` | q ≥ R | "The turning point must be inside the disc. Make its distance from the disc centre smaller than the disc radius." | Previous run, labelled "previous" (master U4) | Edit q or R; Reset |
| Line misses the cam | `invalid-input`, code `line-misses` | Knife edge or roller with \|e\| ≥ Rp | Knife edge: "On this line the knife edge would lose the cam for part of the turn. Keep the line less than {Rb} mm from the centre." Roller: the same with "roller" and {Rp} | Previous run, labelled "previous" | Edit e; choose another tip; Reset |
| Out of range | `invalid-input`, codes `R-range`, `q-range`, `Rr-range`, `e-range` | A value outside 2.4 or not a whole millimetre | "Disc radius must be a whole number of millimetres from 20 to 80." / "Off-centre distance must be a whole number of millimetres from 0 to 30." / "Roller radius must be a whole number of millimetres from 2 to 20." / "Follower line must be a whole number of millimetres from 20 to the left to 20 to the right." | Previous run, labelled "previous" | Edit the field; Reset |
| Not a number | `invalid-input`, code `not-a-number` | Empty, missing, non-numeric or non-finite value of R, q, e or a roller's radius | "Enter a number." | Previous run, labelled "previous" | Edit the field |
| Wrong keys | `invalid-input`, code `roller-key`, `tip-unknown` or `unknown-key` | A roller radius with a knife edge or flat face, none with a roller, a tip that is not one of the three, or any other key (case links and imports only) | "This case cannot be opened. The preset is shown instead." (master U1: offer the default case with the diagnostic) | Preset | Automatic |

Discontinuities: none. Every output is a smooth, periodic function of θ. Branches: one (the upper root of (2) and (3)); the lower root is a follower below the cam and is never used.

### 2.7 Method, sampling and tolerance

- **Method.** Closed form: equations (1) to (8) evaluated directly. No search, no iteration. The lowest and highest positions and the rise angle come from (6) to (8), not from a sampled maximum (plan CM2 allows a grid search; it is not needed here because the closed form exists).
- **Sampling.** Query coordinate θ. The displacement diagram is drawn from the closed form at every whole degree from 0° to 360° (360° repeats 0°) and at θ_lo and θ_hi (plan CP5). The cursor reads the closed form at its exact angle, never an interpolation. Table and CSV export step: 1°, plus the two event angles.
- **Convergence.** Not applicable: nothing is iterated or sampled for a reported value.
- **Model tolerance.** For tests against the fixtures: `|actual − expected| ≤ atol + rtol·|expected|` with rtol 1e-9 and atol 1e-12 m for lengths (scale 2q) and 1e-9 rad for angles (master S4). The printed fixture values of 5.1 are rounded to 4 decimals in mm (3 in degrees); executable tests at T2 must regenerate full-precision values from the two scripts, as K01 did (`topics/K01-relative-velocity-four-bar/SSOT.md` 6), and never from the application's model.
- **Two-method agreement recorded** `[Run]`, 22 December 2026, `py -3.11 -B`: chapter run, follower height against the drop test 2.55e-8 relative to 2q (ch04 L373) and lift with offset 3.47e-16 (ch04 L374); this topic's run, every length 5.70e-7 relative or better and every cam angle within 1.3e-4° of the closed form (c01 L104 to L121).

### 2.8 Classification model `c01-follower-class` (qualitative)

A static model (master S2: classifications without fabricated quantities). It owns the vocabulary of LO1 and is what C02 to C05 use to name their followers (2.9).

| Descriptor | Values (learner words, then term `[Memory]`, FC-1) | Applies to |
|---|---|---|
| How it moves | "slides in a straight guide" (translating); "swings on a fixed pin" (oscillating) | every follower |
| What touches the cam | "sharp point" (knife edge); "small wheel" (roller); "flat plate at right angles to the follower" (flat face) | every follower |
| Where its line lies | "in line" (the line of sliding passes through the cam's turning centre); "offset by d mm to the right / left" (it misses the centre by d) | **sliding followers only**; for a swinging follower the descriptor is not used in C01 (finding C01-R1) |

The three descriptors are independent: changing one never changes another (item C01-P102). Inputs of the static model: `motion` (`slides` or `swings`), `tip` (`knife`, `roller`, `flat`) and, for `slides` only, `e` (signed, m). Output: the three descriptors in words. A swinging follower with `e` given is `invalid-input`, code `line-given-for-swinging`; an unknown motion or tip is `motion-unknown` or `tip-unknown`, and a sliding follower without a finite `e` is `not-a-number`. Correct classifications of every described follower in this file: fixture C01-F26.

### 2.9 What C01 owns, and what later topics may take from it

C01 owns, and is the only place that defines:

1. **The follower classification** of 2.8: the three descriptors, their values and the rule that the line descriptor applies to sliding followers.
2. **The trace point** of each tip (2.2).
3. **The four curves and their relation**: base circle (smallest circle about the turning centre inside the cam), prime circle (smallest circle about the turning centre touching the pitch curve; the circle the trace point sits on at its lowest, in line), pitch curve (path of the trace point relative to the cam), cam profile (the cam's edge); and Rp = Rb + Rr for a roller, Rp = Rb for a knife edge (equation 4).
4. **The disc cam model** `c01-disc-cam` (2.1 to 2.7). No later topic consumes it (plan CM1); C02 onward use the chapter cam.

Candidate consumers, not frozen edges (master Q3: edges are approved at the start of each cycle), as the consumers' own specifications ask (5.5): C02 (names, the trace point, and the rule of 2.2 that displacement is measured upward from the lowest position over the turn; C02-R14), C03 (names, trace point, Rp = Rb + Rr, the cam frame of 2.2, and the flat face's trace point as the point of the face on the follower's line; C03-R15), C04 (names, Rp = Rb + Rr and the cam frame; C04-R17), C05 (names). Each consumer cites these as prose and imports nothing. One fact links the models without an edge: an in-line flat face on the disc cam moves as s = q(1 − cos θ), which is C02's simple harmonic rise of 2q over 180° followed by its return (C02-F31); the Recap of `draft/content.md` names it as the bridge to C02. Whether a later topic imports a C01 function for Rp or restates the definition with a reference to C01 is decided when that topic's scope is approved; no API is frozen here. The sign convention `C-xy-ccw-v1` is a chapter proposal (CC1 to CC3, CD-3), used by C01, not owned by it.

C01 does **not** own: any motion law, the translating pitch curve built from a program, pressure angle, face width for a program (C03), swinging-follower geometry (C04), curvature and undercutting (C05).

## 3. Teaching content and experiment design

Six sections (master L1, U1): Overview, Concepts, Experiment, Solved problems, Assessment, Recap. Chapter rules X1 to X10 and V1 to V8 of the Chapter 1 SSOT are applied as proposed by plan CN1 (CD-2). No Plant visit (CD-8, CV2).

**Content blocks.** The learner text of this section is `draft/content.md` (Phase B, revision 0.3). Each block there is marked with the ID used here: Overview C01-OV and scope C01-SC (3.1), concepts C01-C1 to C01-C7 (3.2), the stage C01-EX and activities C01-A001 to C01-A003 (3.3), solved problems C01-P001 to C01-P006 (3.4), items C01-P101 to C01-P106 (3.5), Recap C01-RC (3.6). Where the two differ, this section governs and the manuscript is corrected.

### 3.1 Overview (route `intro`)

- Application and question (1.3), with one original figure: the preset disc cam with a roller follower, the turning centre and the disc centre marked, caption "A round disc, turned about a point 10 mm from its centre, pushes the follower up and lets it down once a turn."
- Prerequisite refresher: "In Links, joints and constrained motion you met the turning pair, the sliding pair and the higher pair, where two parts touch along a line. A cam and its follower are joined by a higher pair." Link to M01.
- Objectives: the three of 1.2 in learner words.
- Effort: not stated (1.1).
- One primary action, "Start the experiment"; secondary link to Concepts (master U8).

### 3.2 Concepts (route `concepts`)

Seven short blocks in dependency order (master L1). Each opens with one sentence and a figure; detail opens on request. Figures are stills of the Experiment's stage (no figure the Experiment cannot show), original and code-drawn.

| ID | Title | What it says (draft `[New]` wording; teaching content `[Memory]`) | Figure | Prediction or check | Misconception |
|---|---|---|---|---|---|
| C01-C1 | A cam and its follower | "A cam is a part that turns. The follower rests on it, and the cam's shape pushes it." The cam turns in a turning pair with the frame; a sliding follower moves in a sliding pair with its guide, a swinging one in a turning pair; cam and follower touch in a higher pair. "Something, often a spring, keeps them touching. In this lab we assume they always touch." | Preset with the frame, guide and the three pairs named | "A round disc turns about a point off its centre. Will the follower move?" (unmarked) | (e) |
| C01-C2 | Three words for any follower | How it moves: slides or swings. What touches: a sharp point (knife edge), a small wheel (roller) or a flat plate (flat face). For a sliding follower, where its line lies: in line, or offset by so many millimetres to one side. "The three words are separate: changing one does not change the others." | Six small sketches: slides and swings, each with the three tips; one sliding follower drawn in line and offset | Quick check (unmarked, one tap): "A rod slides in a guide whose line passes 6 mm left of the cam's centre and ends in a small wheel. Describe it." Answer shown on request: "Slides, roller, offset 6 mm to the left." | "Offset" describes the tip (it describes the line) |
| C01-C3 | The trace point | "To describe how a follower moves, follow one point on it: the tip of a knife edge, the centre of a roller, or, for a flat face, the point of the face on the follower's line." The roller's centre is chosen because it is always the same distance from the cam's edge. | The three tips with the trace point ringed | "Which point of the roller stays the same distance from the cam?" | (a) |
| C01-C4 | Four curves | Cam profile: the cam's own edge. Base circle: the smallest circle about the turning centre that fits inside the cam. Pitch curve: the path of the trace point around the cam, as if the cam stood still. Prime circle: the smallest circle about the turning centre that touches the pitch curve. "For a roller, prime radius = base radius + roller radius: 30 + 10 = 40 mm here." | The four curves in four line styles (CF2) with names on leader lines | "Which of the four curves does the roller actually touch?" (the profile) | (a), (b) |
| C01-C5 | The simplest cam: a disc turned off-centre | With the follower in line, one turn lifts every follower by twice the off-centre distance: 2 × 10 = 20 mm, not the cam's largest radius (50 mm). The three tips move differently on the same cam: at a quarter turn the knife edge is up 8.73 mm, the roller 8.99 mm and the flat face 10.00 mm (ch04 L70). "The roller moves exactly like a sharp point running on the pitch circle." More: equations (2), (3), (5) and (9); "A bigger roller moves more like a flat face" (C01-F13); the slider-crank remark (2.3) | Displacement diagram with three curves, one line pattern each (CP7) | "Which tip will be highest at a quarter turn?" | (c), (d) |
| C01-C6 | Lift, rise and moving the line | The follower is lowest when the turning centre lies between the disc centre and the trace point, highest when the disc centre lies between them. "Move a knife edge's line 10 mm to the right and it lifts 20.71 mm, and the rise takes 188° of the turn; a flat face still lifts 20.00 mm in 180°" (ch04 L83, L85). More: equations (6) to (8), and why a flat face does not notice its line (equation 5) | Preset, knife edge, line 10 mm right, with the lowest and highest positions drawn faint | "If the line moves to the left instead, does the rise take more or less than half a turn?" (less: C01-F9) | (f) |
| C01-C7 | What this lab leaves out | "The drawings are exact for perfect, rigid parts that always touch. Nothing here shows springs, forces or wear, or whether the follower would jump off at speed." | none | none | (e) |

Concept checks are unmarked and store nothing (Chapter 1 rule X7; progress per X6 is recorded only for Experiment actions, 3.3).

### 3.3 Experiment (route `experiment`)

One screen (V1), stage first: the cam and follower on the left of the stage and the displacement diagram (s against θ) on the right, tied by one dot (CF3). Showing the diagram on entry is the one justified exception to the clutter budget X1 (plan CP1, CD-9): LO3 is about reading lift and rise from it. Entry state: activity 1, paused, cam at θ = 0, roller, in line (X8). Controls: Play/Pause, Reset this, the activity's one action, More, Next (V2). Policy `2d-only` (4).

| # | ID | Activity | Instruction (one sentence) | Handle and action | Observation after the action (template; value at the target state) | More |
|---|---|---|---|---|---|---|
| 1 | C01-A001 | Find the circles | "Turn the cam and watch the centre of the roller." | The cam; action button **Show the circles** | After a full turn and the button: "The roller's centre stays on a circle {Rr} mm larger in radius than the disc, with the same centre: {R + Rr} mm." At the preset: 10 mm, 50 mm (ch04 L64) | Base 30.00, prime 40.00, pitch circle 50.00 mm, lift 20.00 mm (ch04 L63, L64); the names of the four curves; "Measured square to the circles the gap is always 10 mm; along a line from the turning centre it is between 10.00 and 10.26 mm" (c01 L54 to L56, finding C01-R4) |
| 2 | C01-A002 | Swap the follower | "Choose a follower and turn the cam a quarter turn." | The cam; the tip choice (knife edge, roller, flat face) replaces the action button | At θ = 90°: "Same cam, same {lift} mm lift, but at a quarter turn the flat face is up {s_flat} mm and the knife edge only {s_knife} mm." Preset: 20, 10.00, 8.73 (ch04 L70). At other angles the sentence reads "At {θ}° the flat face is up {s_flat} mm and the knife edge {s_knife} mm." | The displacement table of the three tips every 30° (ch04 L66 to L79); equations (2), (3), (5); "largest gap 1.27 mm between flat face and knife edge, at 90°" (ch04 L80) |
| 3 | C01-A003 | Move the follower off centre | "Slide the follower's line 10 mm to the right and turn the cam once." | The follower line choice (in line, 10 mm right, 10 mm left) replaces the action button; the tip starts as the knife edge and can be changed in More | After one full turn: knife edge or roller, "The {tip} now lifts {lift} mm and takes {rise}° to rise." Flat face: "The flat face still lifts {lift} mm in 180°: moving its line does not change its motion." Preset knife edge at 10 mm right: 20.71 mm, 188° (ch04 L83); flat face 20.00 mm (ch04 L85) | The table of c01 L40 to L45 (three tips, both sides); lowest and highest heights and their cam angles; the flat face's touching point "runs from 20 mm left of its line to the line itself" at 10 mm right (c01 L68) |

Task contract (template 3):

| ID | Objective | Starting state | Exact action that counts | Done (no score, X6, X7) | Feedback | Transfer |
|---|---|---|---|---|---|---|
| C01-A001 | LO2 | Preset, roller, in line, θ = 0, paused, circles hidden | The cam turned through at least 360° (drag, keys or Play) and Show the circles pressed | Marked explored after both; Reset this repeats | The observation sentence; the four curves appear with their names | C01-P104 asks the learner to pick the pitch curve from four curves |
| C01-A002 | LO3, LO1 | Preset, knife edge, in line, θ = 0, paused | At least two tips tried, each with the cam at or past 90° | Marked explored when the second tip reaches 90° | The observation sentence, from the model at the shown angle | C01-P105 asks the same comparison on a new cam |
| C01-A003 | LO3, LO1 | Preset, knife edge, in line, θ = 0, paused | A line other than in line chosen and one full turn made | Marked explored after the turn | The observation sentence for the tip shown | C01-P106 asks for lift and rise on a new offset cam |

The optional unmarked guess of X5 may precede activity 2 ("Which follower will be highest at a quarter turn?") and activity 3 ("Will the flat face's lift change?"). It is never marked.

### 3.4 Solved problems (route `solve`)

Each problem opens its exact case in the lab (master L1); the case is the fixture named. Problem IDs are this file's stable IDs; the plan's names are aliases. All numbers are new (disposition **replaced**, 1.5). Worked problems reveal steps one at a time; practice problems start empty, check each answer, give hints on request and reveal the solution only on request (master U8; a reveal does not count as mastery).

| ID | Plan alias | Type | Method | Given | Unknown | Answer | Tolerance (practice check) | Case and fixture |
|---|---|---|---|---|---|---|---|---|
| C01-P001 | C01-W1 | Worked | Circle relations; height of a roller, in line | Disc R 40 mm, q 10 mm, roller 10 mm, in line | Rb, Rp, pitch circle, lift; roller displacement at 60°, 90°, 120° | 30, 40, 50 mm (about the disc centre), 20 mm; 4.24, 8.99, 14.24 mm | — | Preset; C01-F15 |
| C01-P002 | C01-W2 | Worked | Classification (reasoning, no calculation; master L1 allows this) | Four followers in words (below) | Three descriptors each | Below | — | Qualitative; C01-F26 |
| C01-P003 | C01-P1 | Practice | As C01-P001, three tips | Disc R 60 mm, q 15 mm, roller 12 mm, in line | Rb, Rp, pitch circle, lift; knife edge and roller at 90°; flat face at 120° | 45, 57, 72, 30 mm; 13.09, 13.42 mm; 22.50 mm | 0.5 percent or 0.02 mm, whichever is larger (finding C01-R6) | Case R 60, q 15, roller 12; C01-F16 |
| C01-P004 | C01-P2 | Practice | Offset: lowest, highest, lift, rise | Disc R 50 mm, q 12 mm, knife edge on a line 15 mm to the right | Rb; lowest and highest heights; lift; rise and return angles; lift of a flat face on the same line | 38.00; 34.91, 60.16; 25.24 mm (24.00 in line); 189.2°, 170.8°; 24.00 mm | Lengths as C01-P003; angles within 0.5° | Case R 50, q 12, knife, e +15; C01-F17 |
| C01-P005 | new | Worked | Offset: lowest, highest, lift, rise | Preset disc, line 10 mm to the right; knife edge and roller | Lowest and highest heights and their cam angles, lift, rise angle; flat face for comparison | Knife edge: 28.28, 48.99 mm at 340.5° and 168.5°; lift 20.71 mm; rise 187.9°. Roller: 38.73, 59.16 mm at 345.5° and 170.4°; lift 20.43 mm; rise 184.9°. Flat face: 20.00 mm in 180.0° | — | Preset with e +10; C01-F18 |
| C01-P006 | new | Practice | Classification | Three followers in words (below) | Three descriptors each | Below | One choice per descriptor | Qualitative; C01-F26 |

**C01-P001 (worked).** Known: R = 40 mm, q = 10 mm, Rr = 10 mm, e = 0. Unknown: the circles, the lift and the roller's displacement at three angles. Diagram: the preset at θ = 0 with O, C and the four curves.

1. Base circle: the nearest point of the disc to O is R − q from it. Rb = 40 − 10 = 30 mm.
2. Prime circle: the roller's centre at its lowest is one roller radius farther out. Rp = Rb + Rr = 30 + 10 = 40 mm.
3. Pitch curve: the roller's centre is always R + Rr = 50 mm from the disc centre, so seen from the cam it moves on a circle of 50 mm about the disc centre, which is 10 mm from O.
4. Lift: in line, the follower is lowest at 0° and highest at 180°, where it is 2q higher. h = 2 × 10 = 20 mm.
5. Height at θ: the disc centre is at (q sin θ, −q cos θ). The roller centre is on x = 0 and 50 mm from it: y = −q cos θ + √(50² − (q sin θ)²).
6. At 60°: y = −10 × 0.5 + √(2500 − 75) = −5 + 49.2443 = 44.2443 mm; s = 44.2443 − 40 = 4.24 mm.
7. At 90°: y = 0 + √(2500 − 100) = 48.9898 mm; s = 8.99 mm.
8. At 120°: y = +5 + 49.2443 = 54.2443 mm; s = 14.24 mm.
9. Interpretation: in 90° the roller has risen less than half the lift (8.99 < 10 mm), and it rises 4.24 mm in the first 60° but 10.00 mm in the next 60°. Values: ch04 L87 to L90.

**C01-P002 (worked).** Four followers (the plan's case, with (iv) given a stated line, finding C01-R1):

| | Description | How it moves | What touches | Where its line lies |
|---|---|---|---|---|
| (i) | A rod sliding in a guide that points at the cam's turning centre, ending in a small wheel | Slides | Roller | In line |
| (ii) | A lever on a fixed pin, with a small wheel at its end resting on the cam | Swings | Roller | Not used for a swinging follower |
| (iii) | A rod sliding in a guide whose line misses the turning centre by 8 mm on the right, ending in a sharp point | Slides | Knife edge | Offset 8 mm to the right |
| (iv) | A rod sliding in a guide whose line passes 5 mm to the left of the turning centre, ending in a flat plate at right angles to the rod | Slides | Flat face | Offset 5 mm to the left. On a disc cam this offset does not change its motion (equation 5) |

Steps shown: (1) look at how the follower is held: a guide means it slides, a pin means it swings; (2) look at its end; (3) for a sliding follower only, ask whether its line passes through the turning centre, and if not, by how much and on which side.

**C01-P003 (practice).** Known: R = 60, q = 15, Rr = 12 mm, in line. Find Rb, Rp, the pitch-circle radius and the lift; the knife edge's and the roller's displacements at 90°; the flat face's at 120°.

Hints (in order): "The base circle is the disc radius less the off-centre distance." "At 90° the disc centre is level with the turning centre, 15 mm to the side." "A flat face's height is R − q cos θ."

Solution: Rb = 60 − 15 = 45 mm; Rp = 45 + 12 = 57 mm; pitch circle 60 + 12 = 72 mm about the disc centre; lift 2 × 15 = 30 mm. Knife edge at 90°: y = √(60² − 15²) = √3375 = 58.0948 mm; s = 58.0948 − 45 = 13.09 mm. Roller at 90°: y = √(72² − 15²) = √4959 = 70.4202 mm; s = 70.4202 − 57 = 13.42 mm. Flat face at 120°: s = q(1 − cos 120°) = 15 × 1.5 = 22.50 mm. Values: ch04 L91, L92.

Feedback on the common slips: Rp = 48 mm (disc radius less roller radius): "The prime circle is the base circle plus the roller radius: 45 + 12." Lift 75 mm or 45 mm: "The lift is twice the off-centre distance, not a radius."

**C01-P004 (practice).** Known: R = 50, q = 12 mm; knife edge on a line 15 mm to the right; cam counter-clockwise. Find Rb, the lowest and highest heights, the lift, the rise and return angles, and the lift a flat face would have on the same line.

Hints: "The tip is always 50 mm from the disc centre, and the disc centre is always 12 mm from the turning centre: how near and how far can the tip be from the turning centre?" "On a line 15 mm to the side, height = √(distance² − 15²)." "At the lowest the turning centre lies between the tip and the disc centre."

Solution: Rb = 50 − 12 = 38 mm. Nearest distance 38 mm, farthest 62 mm. Lowest y = √(38² − 15²) = √1219 = 34.91 mm; highest y = √(62² − 15²) = √3619 = 60.16 mm; lift 25.24 mm (in line it would be 24.00 mm). θ_lo = 360° − asin(15/38) = 360° − 23.250° = 336.750°; θ_hi = 180° − asin(15/62) = 180° − 14.001° = 165.999°; rise 165.999° − 336.750° + 360° = 189.249°, about 189.2°; return 170.8°. A flat face lifts 2 × 12 = 24.00 mm at any offset. Values: ch04 L93 to L95; c01 L73.

Feedback: rise 180°: "That is true only in line; with an offset the lowest and highest points are not half a turn apart." Lift 24 mm for the knife edge: "On a line off the centre the knife edge rises more than 2q."

**C01-P005 (worked).** Known: the preset disc (R = 40, q = 10 mm), line 10 mm to the right, knife edge and then roller.

1. Knife edge: Re = 40 mm. Nearest distance of the tip from O: 40 − 10 = 30 mm; farthest 50 mm.
2. Lowest y = √(30² − 10²) = 28.28 mm; highest y = √(50² − 10²) = 48.99 mm; lift 20.71 mm, more than 2q.
3. θ_lo = 360° − asin(10/30) = 360° − 19.471° = 340.529°; θ_hi = 180° − asin(10/50) = 180° − 11.537° = 168.463°.
4. Rise = 168.463° − 340.529° + 360° = 187.934°, about 187.9°; return 172.1°: the rise is slower than the return.
5. Roller: Re = 50 mm. Distances 40 and 60 mm; lowest √(40² − 10²) = 38.73 mm, highest √(60² − 10²) = 59.16 mm; lift 20.43 mm; θ_lo = 360° − 14.478° = 345.522°, θ_hi = 180° − 9.594° = 170.406°; rise 184.883°, about 184.9°.
6. Flat face: lift 20.00 mm, lowest at 0° and highest at 180°, whatever the line.
7. Interpretation: the same offset changes the knife edge most, the roller less and the flat face not at all; the roller behaves like a knife edge on the larger pitch circle, so the offset is a smaller part of its distances. Values: ch04 L83 to L85; c01 L40 to L42, L71, L72.

**C01-P006 (practice).** Describe each follower in three words, choosing one value per descriptor: (i) a lever on a fixed pin, ending in a sharp point resting on the cam; (ii) a rod sliding in a guide whose line passes 6 mm to the left of the cam's turning centre, ending in a small wheel; (iii) a lever on a fixed pin, ending in a flat pad resting on the cam.

Answers: (i) swings, knife edge, line not used; (ii) slides, roller, offset 6 mm to the left; (iii) swings, flat face, line not used. Hint: "First decide: guide or pin?" Feedback on "(ii) in line": "In line means the line passes through the turning centre; this one misses it by 6 mm."

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one question at a time; free retry; no answer shown first; hints on request (two rungs); feedback per item for the common slip (master L1, U8). No generated or seeded cases: the items are fixed; rotation of parameter sets is left to faculty (FC-5). Answers come from the reference scripts at the cited lines. Model-dependent items name an exact case and use the current paused valid case only where stated (master U8).

**Answer rules.** A calculated length is accepted within 0.5 percent or 0.02 mm of the answer, whichever is larger; an angle within 0.5°; a printed rounded value is always accepted. These are tighter than plan CG3's 2 percent because in C01 the wrong-follower answers lie within 2 percent of the right ones (finding C01-R6; FC-7).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Rule | Hints | Feedback on the common slips |
|---|---|---|---|---|---|---|---|
| C01-P101 | LO1 | Choose one of four | "Which of these is a sliding follower with a knife edge whose line is offset to the right? (A) A lever on a fixed pin ending in a sharp point. (B) A rod in a guide whose line passes through the cam's centre, ending in a sharp point. (C) A rod in a guide whose line passes 7 mm to the right of the cam's centre, ending in a sharp point. (D) A rod in a guide whose line passes 7 mm to the right of the cam's centre, ending in a small wheel." | (C) | One choice | 1: "Check the three words one at a time: guide or pin, end, line." 2: "Only one sliding follower with a sharp point misses the centre." | (A): "A lever on a pin swings; it does not slide." (B): "Its line passes through the centre, so it is in line." (D): "A small wheel is a roller, not a knife edge." |
| C01-P102 | LO1 | Choose one of four | "A sliding roller follower is in line. Its guide is moved 5 mm to the left; the rod, its wheel and its direction are unchanged. Which description changes? (A) How it moves. (B) What touches the cam. (C) Where its line lies. (D) None." | (C): it becomes "offset 5 mm to the left"; it still slides and still has a roller | One choice | 1: "Which of the three words is about the line of the guide?" 2: "Moving the guide sideways does not change what is at the end of the rod." | (A) or (B): "The three descriptions are separate; moving the guide changes only the line." (D): "In line means the line passes through the turning centre; it now misses it by 5 mm." |
| C01-P103 | LO2 | Calculate (four boxes) | "A disc of radius 45 mm turns about a point 12 mm from its centre. A roller of radius 8 mm rests on it, in line. Give the base circle radius, the prime circle radius, the radius of the pitch curve and the lift." | 33.00, 41.00, 53.00 mm (a circle about the disc centre), 24.00 mm (c01 L76, L77) | Per box, as the answer rules | 1: "Base circle: the disc's nearest point to the turning centre." 2: "The roller adds its radius to the base circle; the lift is twice the off-centre distance." | Base 45: "The base circle is about the turning centre, not the disc centre." Prime 33: "That is the base circle; the roller's centre is 8 mm farther out." Lift 57: "57 mm is the cam's largest radius (c01 L78); the lift is the change in height, 2 × 12." |
| C01-P104 | LO2 | Pick a curve, then calculate | "The drawing shows a disc cam with a roller and four curves, A to D: A, the disc's edge; B, a circle about the disc's centre that the roller's centre runs on; C, the smallest circle about the turning centre inside the disc; D, a circle about the turning centre through the roller's lowest centre position. Which is the pitch curve? Curve B has radius 62 mm, the disc centre is 9 mm from the turning centre and the roller radius is 14 mm: give the disc radius, the base circle radius and the prime circle radius." | B; 48.00, 39.00, 53.00 mm (c01 L79) | Choice exact; lengths per the answer rules | 1: "The pitch curve is the path of the trace point; for a roller that is its centre." 2: "The disc's edge is one roller radius inside the pitch curve." | A: "That is the cam's edge, which the roller touches; its centre runs 14 mm outside it." C: "That is the base circle." D: "That is the prime circle: it touches the pitch curve only at the lowest point." Disc radius 76: "Subtract the roller radius; do not add it." |
| C01-P105 | LO3 | Predict, then calculate | "A disc of radius 35 mm turns about a point 8 mm from its centre. In line, which is higher at 60° of cam turn: a knife edge or a flat face? Then give both displacements, and the displacement of a roller of radius 6 mm." | The flat face. Knife edge 3.31 mm, flat face 4.00 mm, roller 3.41 mm (c01 L80) | The choice first (not marked alone); each length per the answer rules (the three answers are distinguished: 3.31, 3.41, 4.00) | 1: "Flat face: s = q(1 − cos θ). Knife edge: the tip stays 35 mm from the disc centre." 2: "At 60° the disc centre is at (8 sin 60°, −8 cos 60°) = (6.93, −4.00) mm." | Knife edge 4.00: "That is the flat face's value; a sharp point on a circle rises less at middle angles." Knife edge measured from O (30.31): "Subtract the lowest height, 27 mm." Roller 3.31: "The roller moves like a point on the 41 mm pitch circle, not on the 35 mm disc." |
| C01-P106 | LO3 | Calculate or read from the diagram | "Case: disc radius 55 mm, turning point 10 mm from its centre, roller of radius 8 mm, on a line 12 mm to the right of the turning centre; the cam turns counter-clockwise. Give the lift and the cam angle of the rise. What would a flat face on the same line give?" The case opens in the lab, where the learner may read the values from the displacement diagram instead of calculating | Roller: lift 20.38 mm, rise 183.6° (c01 L82). Flat face: 20.00 mm in 180° (c01 L84) | Lift per the answer rules (20.00 is not accepted for the roller); rise within 0.5° (180° is not accepted) | 1: "The roller's centre is always 63 mm from the disc centre: how near and how far from the turning centre?" 2: "Lowest y = √(53² − 12²), highest y = √(73² − 12²); rise = 180° + asin(12/53) − asin(12/73)." | Lift 20.00 for the roller: "That is true in line or for a flat face; on a line off the centre the roller rises a little more." Rise 180°: "With the line to the right and the cam turning counter-clockwise, the rise takes longer than half a turn." Lift 20.51: "That is the knife edge's value (c01 L83); the roller uses 55 + 8 = 63 mm." |

Item text is draft `[New]` with no faculty review. Learner screens show the objective in words, not these IDs (master U8).

### 3.6 Recap (route `summary`)

| Item | Content |
|---|---|
| Three words for a follower | Slides or swings; knife edge, roller or flat face; for a sliding follower, in line or offset by d to a named side |
| Trace point | Knife edge: the tip. Roller: its centre. Flat face: the point of the face on the follower's line |
| Four curves | Profile (the cam's edge); base circle (smallest about the turning centre inside the cam); pitch curve (path of the trace point around the cam); prime circle (smallest about the turning centre touching the pitch curve) |
| Formulas (disc cam) | Rb = R − q; Rp = Rb + Rr (roller), Rp = Rb (knife edge); pitch circle R + Rr about the disc centre; in line, lift = 2q for every tip; y_knife = −q cos θ + √(R² − (e − q sin θ)²), roller with R + Rr, flat face y = R − q cos θ; with an offset, y_lo = √((Re − q)² − e²), y_hi = √((Re + q)² − e²), rise = 180° + asin(e/(Re − q)) − asin(e/(Re + q)) |
| Take-away (draft) | "The follower moves as its trace point moves around the cam. For a roller that path is the pitch curve, not the cam's edge." |
| Limitations | Rigid, perfect parts in one plane; contact assumed; no springs, forces, speeds or wear |
| Misconceptions corrected | (a) to (f) of 1.3, one line each |
| Glossary | The terms of plan 4.3 used in C01, plain word first |
| Next | C02 Follower motion laws (shown with its real status; not labelled available unless it is, master U8) |

A printable sheet holds this table (master E2, U8).

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7). Only differences and content details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment: activity row (three names), instruction, stage (cam drawing and displacement diagram side by side at a main width of 900 px or more; stacked, cam first, below 900 px), observation, five controls (V2). Mobile order: instruction, cam, diagram, observation, controls, More. Primary task: the activity's action. Essential controls: the cam handle, Play/Pause, Reset this, the action or choice, More, Next. Advanced (in More): step buttons (1° and 30°), exact angle field, tables, equations, "Change the sizes" |
| Parameter schema | 2.4. No numeric field on entry. "Change the sizes" (More) shows four numeric fields (disc radius, off-centre distance, roller radius, follower line) with unit mm, the ranges of 2.4 and the sentences of 2.6; a commit (Enter or blur) recomputes (master U4); the roller field is hidden when the tip is not a roller. Hidden effective values (R, q, Rr, e, tip) are listed in More and in the export |
| Cam drawing | True shape, equal scales, printed scale bar (CF1). Turning centre O with a fixed pivot symbol; disc centre C as a small cross. Base circle thin solid, prime circle short dashes, pitch curve long dash and dot, cam profile thick solid, each named on a leader line when shown (CF2); colour never the only cue (master U6). The follower in its guide, drawn from `tracePoint` and `contactPoint`; the follower line x = e drawn thin when e ≠ 0, with "{|e|} mm" and an arrow to its side. The drawing shows only what the model returns at the cursor (no second solver, master U7) |
| Visualisation policy (U7) | Experiment `2d-only`: a plate cam and a sliding follower move in one plane, and every objective is read from a flat drawing and a graph (plan CV1). No 3D dependency or asset. No Plant visit (CD-8) |
| Displacement diagram | s (mm) against θ (0° to 360°, ticks every 30°). Fixed vertical range 0 to 25 mm for every case of activities 1 to 3 (CP3); in "Change the sizes" the range is 0 to the lift rounded up to the next 5 mm, fixed while the case is unchanged. Rise and return shown as two labelled bands from θ_lo to θ_hi and back, a band split at the 0°/360° seam when it crosses it; lowest and highest marked with dots and the words "lowest", "highest". One curve for the chosen tip; in activity 2 the other two tips faint in their own line patterns (CP7). Accessible alternative: the table in More (master U5) |
| Table | In More: θ every 30° plus θ_lo and θ_hi; columns s for the knife edge, roller and flat face (activity 2) or for the chosen tip (others); units in headers; exact values from the model |
| Playback | No physical time: C01 has no speeds, so no cam speed is declared and no speed badge is shown. Play turns the cam counter-clockwise at a display rate of one turn in 8 s, labelled in Help as display only. Entry paused at θ = 0 (X8). Drag the cam (or its handle on the rim) to turn it; arrow keys 5°, Page Up and Page Down 30°, Space plays and pauses (X9). A key or step move that would pass θ_lo or θ_hi stops on it, and a drag released within 0.5° of one snaps to it, so the event sentences of 2.6 can be reached (the event angles are seldom whole degrees). Reset this restores the activity's starting state. The cursor wraps at 360° to 0°. Hidden tab or section change pauses (master U4) |
| Construction | None: C01 has no graphical construction objective (master L3 not applicable; constructions start in C03) |
| Compare, feedback, saved observation | Activity 2 shows the three tips at one angle side by side in More. Observations follow X6 (progress after the action) and X7 (no score); a learner note may be saved with the run (master E1) |
| Export (master E2) | JSON run backup: topic, model `c01-disc-cam` and version, schema 1, convention `C-xy-ccw-v1`, parameters in SI, empty solver configuration, run ID, run outputs with validity, cursor θ, sampling (1° plus events), app commit and UTC time. CSV: θ (deg and rad), s and y for the chosen tip (m and mm), event column, with units in headers and a metadata companion JSON. Printable record of the activity: objective, case, drawing, observation sentence, learner note, assumptions (C01-C7) |
| Invalid and recovery | Sentences of 2.6; previous result labelled "previous" and export disabled until a valid commit (master U4); Reset this always visible (X4) |

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the two reference scripts, never from an application model (master S4). Lengths in mm and angles in degrees for reading; the model takes SI. Tolerance: 2.7 (rtol 1e-9, atol 1e-12 m; angles 1e-9 rad), against full-precision values regenerated from the scripts at T2. Every case is in line (e = 0) and on the preset (R 40, q 10, roller 10 mm) unless stated.

| ID | Effective inputs and query | Expected outputs or status | Source (line) and independent method | Purpose |
|---|---|---|---|---|
| C01-F0 | Starter hand-check: base 30 mm, roller 5 mm, in line, at the lowest position | Prime radius (the trace point's distance from O at zero lift) 35.000000 mm | ch04 L4; c01 L4 to L6 (method A: Rb + Rr; method B: lowest roller centre on a 40 mm disc turned 10 mm off-centre). The starter called this the "pitch radius" (finding C01-R13) | Starter check kept |
| C01-F1 | Preset, roller | Rb 30.000, Rp 40.000, pitch circle radius 50.000 mm centred at (0, −10) mm in the cam frame, lift 20.000 mm | ch04 L63, L64; c01 L9, L10 (circle through three method-B roller centres) | Circle relations (LO2) |
| C01-F2 | Preset, three tips, θ = 0°, 30°, 60°, 90°, 120°, 150°, 180° | Displacement (mm): knife 0, 1.0260, 4.0512, 8.7298, 14.0512, 18.3465, 20.0000; roller 0, 1.0891, 4.2443, 8.9898, 14.2443, 18.4096, 20.0000; flat 0, 1.3397, 5.0000, 10.0000, 15.0000, 18.6603, 20.0000 | ch04 L66 to L73 (closed form against drop test, 2.55e-8, ch04 L373); c01 L14 to L22 | Ordinary values (LO3) |
| C01-F3 | Preset, three tips, θ = 210° to 360° every 30° | Each equals its mirror value at 360° − θ; largest difference 6.94e-15 mm over 73 angles | ch04 L74 to L79; c01 L23 to L28, L31 | Symmetry |
| C01-F4 | Preset, in line | Largest gap flat face − knife edge 1.2702 mm at 90.00°; flat face − roller 1.0102 mm at 90.00° | ch04 L80, L81; c01 L34 (1.010205 mm) | Comparison of tips |
| C01-F5 | Preset, in line, 73 angles (every 5°) | knife ≤ roller ≤ flat face at every angle | c01 L30 | Property of equation (9) |
| C01-F6 | Roller 10 mm on the 40 mm disc against a knife edge on a 50 mm disc, same q = 10 mm, 73 angles | Equal heights; largest difference 1.88e-8 mm (method B against method B) | c01 L15 to L29, L110 | "The roller moves like a point on the pitch circle" (LO3) |
| C01-F7 | Preset roller with e = 0, +10 and −10 mm | Pitch circle centre (0, −10) mm, radius 50.000000 mm in every case | c01 L10 to L13 | Pitch curve does not depend on the line |
| C01-F8 | Preset, e = +10 mm, three tips | Knife: lowest 28.2843 at 340.529°, highest 48.9898 at 168.463°, lift 20.7055 mm, rise 187.934°. Roller: 38.7298 at 345.522°, 59.1608 at 170.406°, lift 20.4310 mm, rise 184.883°. Flat: 30.0000 at 0°, 50.0000 at 180°, lift 20.0000 mm, rise 180.000° | ch04 L83 to L85 (search on the closed form); c01 L40 to L42 (closed forms 6 to 8 against a search on the polygon, angles within 1.3e-4°) | Offset, LO3 |
| C01-F9 | Preset, e = −10 mm, three tips | Knife: lowest at 19.471°, highest at 191.537°, rise 172.066°; roller: 14.478°, 189.594°, rise 175.117°; heights and lifts as C01-F8; flat as C01-F8 | c01 L43 to L47 | Offset mirror: rise at −e equals return at +e |
| C01-F10 | Preset, e = +10 mm, θ = 0 | s = 0.4456 mm (knife), 0.2600 mm (roller), 0 (flat): not at the lowest | c01 L48 to L51 | Displacement measured from the lowest over the turn (finding C01-R9) |
| C01-F11 | Preset roller, gap between pitch circle and disc along lines from O | 10.0000 mm (along the line O–C) to 10.2600 mm (at right angles to it); square to the circles always 10.0000 mm | c01 L53 to L56 (formula against ray and polygon intersection, 3.7e-7 relative) | Wording of activity 1 (finding C01-R4) |
| C01-F12 | Preset, touching points at 30°, 90°, 150°, 270°, e = 0 and +10 | Flat face x = +5, +10, +5, −10 mm (from its line: as listed in c01); roller touching points as listed; flat-face touching point from its line runs −10 to +10 mm in line and −20 to 0 mm at e = +10 | c01 L58 to L68 | Contact points for the drawing |
| C01-F13 | Preset disc, flat face against rollers of 10, 100, 1000, 10000 mm at 90° | Flat face ahead by 1.010205, 0.357600, 0.048078, 0.004980 mm | c01 L33 to L37 | Evidence for the Concepts sentence of C01-C5 only; not an application test (rollers above 20 mm are outside the domain) |
| C01-F14 | Preset roller, θ = 0 and θ = 2π | Identical heights (difference 0) | c01 L32 | Periodic seam |
| C01-F15 | C01-P001: preset roller | Rb 30.0, Rp 40.0, pitch circle 50.0, lift 20.0 mm; s at 60°, 90°, 120° = 4.2443, 8.9898, 14.2443 mm | ch04 L87 to L90 | Worked answer |
| C01-F16 | C01-P003: R 60, q 15, Rr 12 mm | Rb 45.000, Rp 57.000, pitch circle 72.000, lift 30.000 mm; at 90° knife 13.0948, roller 13.4202 mm; flat face at 120° 22.5000 mm | ch04 L91, L92 | Practice answer |
| C01-F17 | C01-P004: R 50, q 12 mm, knife, e = +15 mm | Rb 38.000; lowest 34.9142 at 336.750°, highest 60.1581 at 165.999°; lift 25.2439 mm; rise 189.249°, return 170.751°; in line lift 24.000 mm; flat face 24.000 mm | ch04 L93 to L95; c01 L73 (closed form 8) | Practice answer |
| C01-F18 | C01-P005: preset, e = +10 mm, knife and roller | As C01-F8 | ch04 L83, L84; c01 L71, L72 | Worked answer |
| C01-F19 | C01-P103: R 45, q 12, Rr 8 mm | Rb 33.0000, Rp 41.0000, pitch circle 53.0000, lift 24.0000 mm; largest cam radius 57.0000 mm | c01 L76 to L78 | Item answer |
| C01-F20 | C01-P104: pitch circle 62, q 9, Rr 14 mm | R 48.0000, Rb 39.0000, Rp 53.0000 mm; pitch circle (method B) 62.0000 mm, centre 9.0000 mm from O | c01 L79 | Item answer |
| C01-F21 | C01-P105: R 35, q 8, Rr 6 mm, at 60° and 90° | 60°: knife 3.3074, roller 3.4104, flat 4.0000 mm; 90°: 7.0735, 7.2119, 8.0000 mm | c01 L80, L81 | Item answer |
| C01-F22 | C01-P106: R 55, q 10, Rr 8 mm, e = +12 mm | Roller: lowest 51.6236 at 346.914°, highest 72.0069 at 170.539°, lift 20.3833 mm, rise 183.625°. Knife: lift 20.5122 mm, rise 184.827°. Flat: lift 20.0000 mm, rise 180.000° | c01 L82 to L84 | Item answer and its distractors |
| C01-F23 | R 40, q 0, roller 10 | `valid`, lift 0, angle outputs not defined, sentence "no lift" | c01 L87 | Zero and boundary |
| C01-F24 | R 28, q 10, e = +18 and −18 mm: knife; roller 10; flat face | Knife `invalid-input` `line-misses` (\|e\| = Rp = 18); roller `valid` (Rp = 28); flat face `valid` | c01 L89 to L91, L100 | Cross-field constraint, depends on the tip |
| C01-F25 | q = R (25, 25); q > R (R 20, q 25); Rr 0; Rr given with a knife edge; R 85; q 10.5 mm; Rr not a number; e = 25 mm; R 40, q 10, knife, e = 20 | `invalid-input` with codes `q-not-inside`, `q-not-inside`, `Rr-range`, `roller-key`, `R-range`, `q-range`, `not-a-number`, `e-range`; the last is `valid` | c01 L88, L92 to L99 | Invalid input and recovery |
| C01-F26 | The ten described followers of C01-P002, C01-P006, C01-P101 (four options), C01-P102 (before and after) | The descriptors given in 3.4 and 3.5; a swinging follower with a line given is `invalid-input` | Hand classification by 2.8; no script (qualitative) | LO1 |
| C01-F27 | R 28, q 10, knife, e = +17 mm (just inside the limit) | `valid`; lowest 5.9161, highest 33.9853, lift 28.0692 mm, rise 224.237° | c01 L101, L102 (method B 5.9161, 33.9853) | Near the boundary |

Coverage of the template's categories: ordinary and source-style C01-F2, C01-F15 to C01-F22 (new numbers, no source); independently derived nominal C01-F0, C01-F1; limit and zero C01-F23, C01-F27; invalid cross-field C01-F24, C01-F25; event C01-F8 to C01-F10 (lowest and highest positions), C01-F14 (seam); singular and branch: none inside the domain (2.5, 2.6); symmetry and property C01-F3, C01-F5, C01-F6, C01-F7, C01-F9; grid convergence: not applicable (closed form, 2.7); exact against approximate: not applicable (no approximation); qualitative C01-F26.

### 5.2 Properties and browser scenarios (for T2/T3; none executed)

Model tests at T2: every fixture of 5.1 except C01-F13; property tests over 3600 cam angles for C01-F3, C01-F5, C01-F6 and C01-F7, and for the offset mirror C01-F9 at every whole millimetre of e in range; event angles from (7) give `event` exactly; no output is NaN, a fabricated zero or a stale value. Sentence tests: every number in a sentence of 2.6 and 3.3 equals the model's value formatted by CC6. Browser scenarios (master Q1, shared tests referenced, not reprinted): first entry paused on the preset with the diagram (X1, X8); activities 1 to 3 to their "explored" state; "Change the sizes" with each invalid sentence of 2.6 and recovery; cam drawing, diagram and table agree at the cursor; an unseen item and its hints; keyboard-only route; mobile at 320 and 390 px with the stacked stage; save, reload and export reparse; the q = 0 boundary.

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.5). If the notes give a different answer to a problem like those of 3.4, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability

| Objective | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C01-C1, C01-C2 | C01-A002, C01-A003 (tip and line only; no swinging follower) | C01-P002, C01-P006 | C01-P101, C01-P102 | C01-F26 |
| LO2 | C01-C3, C01-C4 | C01-A001 | C01-P001, C01-P003 | C01-P103, C01-P104 | C01-F0, C01-F1, C01-F7, C01-F11, C01-F15, C01-F16, C01-F19, C01-F20 |
| LO3 | C01-C5, C01-C6 | C01-A002, C01-A003 | C01-P001, C01-P005; C01-P003, C01-P004 | C01-P105, C01-P106 | C01-F2 to C01-F6, C01-F8 to C01-F10, C01-F12, C01-F14 to C01-F18, C01-F21, C01-F22, C01-F27 |

Distinct methods and their cases (master L2): circle relations, worked C01-P001, practice C01-P003; height at an angle, in line, worked C01-P001, practice C01-P003; lowest, highest, lift and rise with an offset, worked C01-P005, practice C01-P004; classification, worked C01-P002, practice C01-P006.

### 5.5 Reconciliation with the other Cams specifications (revision 0.3)

Searched on 24 December 2026: `grep -rn "C01" topics/*/SSOT.md` and `chapters/CH04-cams/MASTER_PLAN.md`. Every request that asks something of C01:

| ID | Request (where) | Decision | Reason or change |
|---|---|---|---|
| C01-Q1 | C02-R14: C02 also takes the trace point and the rule that displacement is measured from the lowest position | Adopted | 2.9 candidate consumers list it |
| C01-Q2 | C02-R14: the in-line flat face on the disc cam is exactly a C02 SHM program (C02-F31) | Adopted as a teaching bridge, not an edge | 2.9 and the Recap of `draft/content.md`; no model of C01 or C02 imports the other |
| C01-Q3 | C03-R15: C03 relies on C01's cam frame and the flat face's trace point | Adopted | 2.9 |
| C01-Q4 | C04-R17: C04 relies on C01's cam frame | Adopted | 2.9 |
| C01-Q5 | C04-R17 (also C03): a shared inversion module | Not adopted here | Not a C01 matter: C01 has no inversion code, and master A3 extracts a shared part only on a second actual reuse |

**Findings from the first model (T2 draft, 24 December 2026).** `model.ts` was written from section 2; all 28 fixtures passed against it on the first run, so no number changed. Four points the specification left open were settled here:

| ID | Gap | Settled as |
|---|---|---|
| C01-T1 | 3.3 quotes the gap along a line from the turning centre (10.00 to 10.26 mm), but 2.5 had no such output and 2.3 no formula | Output `pitchGap` added to 2.5 with its closed form |
| C01-T2 | Fixture C01-F23 names the state `no-lift`; 2.6 gave that state no code | The valid result carries the diagnostic `no-lift` |
| C01-T3 | 2.6 had no code for an unknown tip or for a missing R, q or e | `tip-unknown`; a missing value is `not-a-number` |
| C01-T4 | Fixture C01-F26 names `line-given-for-swinging`; 2.8 gave no codes | The four codes of 2.8 |
| C01-T5 | The manifest (master S5) requires `estimatedMinutes` as a positive whole number, and a page prints the figure. 1.1 gave no study time; master L1 asks the Introduction for an estimated effort | `topic.ts` and 1.1 carry 45 minutes `[New]`, a labelled planning estimate that has not been measured. This provisionally reverses the earlier position that no figure is recorded before a student test; master U2's rule against an invented duration concerns the approved duration in the title bar. For the owner to confirm or replace |
| C01-T6 | 3.3 quotes where the disc touches a flat face over a turn, but 2.5 had no such output | Output `faceTouchRange` added to 2.5, tested against C01-F12 |
| C01-T7 | 3.2 gives C01-C2 a one-tap question with the answer shown on request, and C01-C7 none; the shared quick check needs options and one reply each | C01-C2 offers three descriptions built from its three words, one of them right; C01-C7 has no check |
| C01-T8 | 3.4 and 3.5 give hints one at a time, two for each assessment item; the shared problem card shows one hint, and none on an assessment item | Built on the topic's own screen: each hint is a closed line of its own under the card's drawing, numbered in order, on practice problems and on the items |
| C01-T9 | The shared Recap has a part that asks what the reader remembers; 3.6 gives no such questions | Three questions assembled from the rows of 3.6, one for each objective |
| C01-T10 | The shared solved page places each worked example beside the practice problem of its kind | Shown in the order C01-P001, P003, P002, P006, P005, P004; the IDs and texts are unchanged |
| C01-T11 | 3.3 and section 4 ask for labelled rise and return bands on the diagram; the shared plot has no upright band | Built with the shared plot's filled areas: the rise is shaded up from 0 and the return down from the top, each in its own colour and named in the legend, split at the 0° and 360° seam. The lowest and highest positions keep their named lines and have a dot on the curve of the follower on the drawing |
| C01-T12 | Section 4 asks for export (JSON, CSV, printable record), saved learner notes and progress marks | An activity whose action has been done is marked "explored" on its button while the page is open; the mark is not saved. Export and saved notes are not built: they belong to shared and application work |
| C01-T13 | The third objective ("…set by the path of its trace point (the pitch curve) and not by the cam's edge alone") answered the Overview's heading question on the same page | The objective says "what decides the follower's motion" (1.2, topic.ts, manuscript). The Overview lists the manuscript's three plain goals, not the formal statements |
| C01-T14 | 3.6 specifies a glossary; the shared Recap has no place for one | Shown under the Recap by the topic's own screen |
| C01-T15 | 3.4 and 3.5 say each problem opens its exact case in the lab | Built for every problem that names a cam (C01-P001, P003, P004, P005, P106): `?case=` with the problem's number opens the Experiment on that cam, with the three followers on the diagram and no activity or guess. A worked example links at once; a practice problem after a right answer or its shown solution, and C01-P106 after a right answer, because the lab prints what they ask (ruling R28), so 3.5's "may read the values from the diagram instead of calculating" is not offered. The followers of P002, P006, P101 and P102 are words only; 3.5 does not say P103 to P105 open a case. The general case envelope of master U1 is not built |
| C01-T16 | 3.3 and section 4 ask more of More and of the diagram | Built: the largest-gap line of activity 2 (model output `flatKnifeGap`, 1.27 mm at 90° and 270°, shown once the guess or the quarter turn has been made), the chosen follower solid with the other two faint, and activity 3's table of the three followers with the line 10 mm to each side (the flat face's rows after its guess or one turn) |
| C01-T17 | Working lines and wrong-method values in the written problems (for example R − Rr, the pitch radius plus Rr, 360° − θ, half the lift) are not model outputs | Arithmetic in content.ts; tests/content.test.ts checks the printed numbers against the fixtures, but accepts any fixture number anywhere, so it is looser than a check line by line |
| C01-T18 | The "otherwise" replies, two reworded hints and the examples of concepts 5 and 6 are not in the manuscript | Kept as screen text; for the faculty review |
| C01-T19 | Run records carry the manifest's model version "0.1.0"; section 2 and model.ts say "0.1.0-draft" | The shared run contract takes the manifest's version. Left as it is for the owner |
| C01-T20 | 3.3: activities 2 and 3 open with an unmarked guess, but the diagram, the table and More answered it before anything was done; and 3.1 made the Overview repeat the objectives the shared page prints | What answers a guess is shown after a guess or after the activity's own action (a quarter turn in activity 2, one full turn with the line moved in activity 3). Until then the diagram draws the follower on the drawing only as far as the cam has been turned, the table (activity 2) or the flat face's values (activity 3) are held back, and More says so. The guess stays optional. The "In this topic you will" sentence is removed from the Overview |
| C01-T21 | The sections on the run record gave the solver configuration as empty, while the run adapter records the method name (ruling R35) | Kept: the adapter's snapshot check takes exactly what it records and refuses any other key and any other value, so a recorded run replays; a test now holds it, and the sections say what is recorded. The model's own `solve` takes parameters, not a snapshot |

C01-F13 lies outside the input range, so its test calls the exported height equations; the solver refuses those rollers. C01-F0 is tested as a disc turned about its own centre (q = 0), and C01-F20 by giving the solver the disc one roller radius smaller than the pitch circle: the model has no inverse problem.

The chapter plan asks nothing further of C01 beyond what revision 0.2 already did (H-04, H-07, H-10). No error was found in revision 0.2 on re-reading; the model and its numbers are unchanged. The reference script gained one block at its end (c01 L122 to L139) that computes each wrong answer named in the lesson's feedback and checks that the answer rule of 3.5 rejects it; lines 1 to 121 are byte-identical to revision 0.2's output, so every citation above stands.

## 6. Findings

Found while writing this file. None changes a number of the chapter plan; the plan is not edited (brief).

| ID | Against | Finding | Disposition here |
|---|---|---|---|
| C01-R1 | Plan 6.1 heading 3 (LO1) and heading 8 (C01-W2) | LO1's third descriptor, "where its line lies", applies to sliding followers only, and the plan does not say so. In W2 the answers to (ii), a swinging follower, and (iv), whose description gives no line, omit it; (iv)'s answer "the offset does not change the motion" refers to an offset the given does not state | 2.8 states the rule; C01-P002 (iv) is given a line 5 mm to the left; (ii) reads "not used for a swinging follower" `[Memory]`, FC-1 |
| C01-R2 | Plan 6.1 heading 7 | LO1's "slides or swings" has no Experiment handle: the C01 model has no swinging follower (that geometry is C04's) | Carried by C01-C2, C01-P002, C01-P006, C01-P101; same pattern as K01's finding 1 |
| C01-R3 | Plan section 6, "two worked and two practice per topic", and master L2 | The offset method (lowest, highest, lift, rise) has only a practice case (P2) and classification only a worked case (W2); L2 asks for a worked and a practice case per distinct method | Added C01-P005 (worked, from the plan's own preset numbers, ch04 L83 to L85) and C01-P006 (practice). C01 has three worked and three practice cases |
| C01-R4 | Plan 6.1 heading 7, activity 1 observation | "The cam's edge is 10 mm inside it all the way round" is true square to the two circles but not along a line from the turning centre, where the gap is 10.00 to 10.26 mm (c01 L53 to L56). Read the second way it seeds C03's misconception (a) | Reworded: "a circle 10 mm larger than the disc, with the same centre"; the gap fact is in More |
| C01-R5 | Plan 6.1 heading 5 | The plan gives the offset follower's lowest and highest heights but no closed form for their cam angles or the rise angle; the chapter script finds them by search | Derived (equations 7 and 8) and checked against a search on a polygon, within 1.3e-4° (c01 L112, L113). Not an error |
| C01-R6 | Plan CG3 (2 percent for a calculated answer) | In C01 the wrong-follower answers lie within 2 percent of the right ones (roller lift 20.38 against flat face 20.00 mm, 1.9 percent; C01-P003 knife 13.09 against roller 13.42 mm, 2.5 percent), so CG3 would accept a misconception | C01 uses 0.5 percent or 0.02 mm and 0.5° (3.5); FC-7 |
| C01-R7 | Plan 4.3 (trace point and pitch curve) | The plan defines a flat face's trace point (the point of the face on its line) and the pitch curve as the trace point's path, but a flat face touches the cam away from that point and its path is not used to make the cam. The plan does not say whether it is drawn | C01 draws and reports no prime circle or pitch curve for a flat face (2.5); FC-1, FC-10 |
| C01-R8 | Plan CM4 | The invalid offset is "an offset not smaller than the prime radius"; the plan sets no rule for a flat face and no input ranges for C01 | 2.4 sets the ranges; the flat face has no line limit and its touching point is reported |
| C01-R9 | Plan 6.1 heading 5 | "At θ = 0 ... an in-line follower is at its lowest" is right, but with an offset the follower is not at its lowest at θ = 0 (knife edge 0.4456 mm up at e = 10 mm, c01 L49). The plan does not say from where s is measured with an offset | 2.2: s is measured from the lowest position over the turn |
| C01-R10 | Plan CM1 ("would consume M01's pair names") | M01's model has the six lower pairs only; the higher pair and force closure are in M01's lesson text, not its model | C01 consumes M01 vocabulary as prose; no API edge (1.1) |
| C01-R11 | Plan CM2 | CM2 finds peak values on a grid with golden-section refinement; for the disc cam every extreme has a closed form | C01 uses the closed form (2.7); no search runs in the application |
| C01-R12 | Plan CC5 | CC5 requires every preset to state one cam speed; C01 shows no rates | No speed is declared; Play is display only (4) |
| C01-R13 | Starter section 5 (plan H-04 records it as correct) | The starter's "pitch radius 35 mm at zero lift" is the **prime** circle radius. The number is right; the word mixes the two curves this topic must keep apart | C01-F0 keeps the check with the term "prime radius" |

## 7. Working decisions awaiting the owner

The owner's direction of 22 December 2026 is to proceed on the plan's recommendations and ratify afterwards. Each decision below is used as recommended; reversing one is a local edit at the places named.

| Decision | Recommendation used | Where this file relies on it | If reversed |
|---|---|---|---|
| CD-1 (Cams is Chapter 4, `chapters/CH04-cams/`) | Yes | Paths in the header and in every "ch04 Lnn" citation | Rename the paths |
| CD-2 (Chapter 1 rules X1 to X10, V1 to V8 apply) | Yes | 3.3 (one screen, three activities, five controls, unmarked guess, progress after action), 3.2 (no marking in Concepts), 4 | Replace with master L1/L2 Guided and Explore modes in 3.3 and 4 |
| CD-3 (convention: cam counter-clockwise, follower above, offset positive to the right) | Yes | 2.2 and every signed number and side word; equations (7) and (8) | Mirror the signs of θ and e in 2.2; regenerate angle fixtures (C01-F8, F9, F17, F18, F22, F27) |
| CD-6 (C01 taught on a round disc cam; prerequisite M01 only) | Yes | The whole model (2), every case and item | Replace sections 2, 3.3 to 3.5 and 5.1 with a fixed-table chapter cam; add a C02 edge |
| CD-8 (no Plant visit for now) | Not now | 3, 4: one surface, `2d-only` | Add a station section and its U7 policy |
| CD-9 (displacement diagram on entry, exception to X1) | Yes | 3.3 entry state, 4 layout | Move the diagram into More; activity sentences unchanged |
| Chapter rules CC1 to CC3, CC6 to CC8, CF1 to CF4, CP1 to CP5, CP7, CM1, CM3, CM4, CV1 (proposals for the chapter SSOT, step CB-2) | Adopted as proposed, except CC5, CM2 and CG3 (findings C01-R12, C01-R11, C01-R6) | 2.2, 2.4 to 2.7, 3.3, 4 | Edit the clause that cites the rule |

Not relied on: CD-4 (declared speed), CD-5 (chapter cam), CD-7 (3-4-5 law), CD-10 (limit line), CD-11 (recording starter checks: this rewrite records C01's check as C01-F0 under the brief).

Faculty items this file depends on (not owner decisions): FC-1 (names, notably "line not used" for swinging followers), FC-5 (problems against the notes), FC-7 (marking tolerances of 3.5), FC-9 (what C01-C1 and C01-C7 say about contact), FC-10 (every `[Memory]` statement and draft sentence), FC-11 (the disc cam, the pump application and the slider-crank remark).

## 8. Implementation and readiness

Later approved T2 files only, in this directory: `topic.ts`, `lesson.ts`, `model.ts` (`c01-disc-cam` and `c01-follower-class`), `Lab.tsx`, original assets, `tests/` with a reference JSON regenerated from `reference/c01_reference.py` and `chapters/CH04-cams/reference/ch04_reference.py`. Shared parts proposed by the plan (section 5: motion diagram, cam stage) start inside this topic and are extracted only on actual reuse (master A3). No shared contract changes and no new dependency.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft for scope review. Numbers were computed twice by two scripts with two methods each (2.7); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | T0 BLOCKED: no notes or textbook were available (1.5). Faculty items of section 7; rights of the application examples `[Memory]` |
| Scientific and content tests | BLOCKED | Unit tests of the model, the run adapter, the view and the written sections run on 24 December 2026 (draft, no screen and no build). No browser test exists; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Draft screens run in Chromium only, on a local preview build (24 December 2026). No other browser, no screen reader check, no usability or faculty review |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; the manifest is draft and in no build |
| Phase B (lesson manuscript and fixture data) | Drafted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", relayed by the coordinating session as the go-ahead for Phase B. That is not an item-by-item scope review, a source check or a faculty approval: T0 and every gate above stay BLOCKED |

Executed for this file `[Run]`, 22 December 2026, Windows 11, Python 3.11.9: `py -3.11 -B c01_reference.py > c01_reference_output.txt` in `reference/`, exit code 0 in about 6 s; a second run gave an identical file (line-feed endings). The chapter output was read, not re-run. Not run: `npm ci`, `npm test`, any build, any browser test, any GitHub Action.

Executed for revision 0.3 `[Run]`, 24 December 2026, same machine: `py -3.11 -B c01_reference.py > c01_reference_output.txt`, exit code 0; lines 1 to 121 identical to revision 0.2's output; the new slips block (c01 L122 to L139) reports all 15 slips rejected. `py -3.11 -B make_fixtures.py` (in `reference/`) re-runs the reference script, refuses to write unless it reproduces the committed output byte for byte, and writes `draft/fixtures.json` (28 fixtures, C01-F0 to C01-F27, values in SI from the closed forms, each with its cited output lines); a second run gave a byte-identical file, and the file parses as strict JSON. A content check (every number written after `answer:` or `slip:` in `draft/content.md` sought, at its printed digits, among the numbers of the c01 and ch04 outputs) found 50 of 50 answers and 15 of 15 slips; 26 blocks, all IDs unique.

**Runtime draft, wave 1** `[Run]`, 24 December 2026: on the owner's instruction of that day, read as scope approval for a draft-labelled, preview-only build, `model.ts` (`c01-disc-cam` and `c01-follower-class`) and `tests/model.test.ts` were written. It approves no content, source or right: the topic stays `draft` and T0 stays BLOCKED.

**Runtime draft, wave 2 stage A** `[Run]`, 24 December 2026: `run.ts`, `view.ts`, `content.ts` and `lesson.ts` with `tests/run.test.ts`, `tests/view.test.ts` and `tests/content.test.ts` were written. There is no screen yet, the topic stays `draft` and in no build, and T0 stays BLOCKED.

**Runtime draft, wave 2 stage B** `[Run]`, 24 December 2026: the six screens (`Lab.tsx`, `TryCam.tsx`, `Rig.tsx`, `Figures.tsx`) with `tests/rig.test.tsx` and `tests/e2e` were built. The browser tests ran in Chromium on a local preview build that admitted the topic in the working copy only; the committed admission list is unchanged. The topic stays `draft`, and T0 and every gate stay BLOCKED.

**Audit repairs, wave 3** `[Run]`, 30 December 2026 (revision 0.7): the flat face’s rows of the table of the two sides wait for the guess, or one full turn with the line moved, also with the follower in line, which is how activity 3 starts. Before, they answered its guess on entry.

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (22 December 2026): rewritten to the topic template from the chapter plan draft 1.0, section 6.1. Replaced: sections 1 to 6 of the starter. Kept: prerequisite M01, the `2d-only` proposal, the starter's hand-check as C01-F0 (term corrected, C01-R13), the stable ID patterns. New: three objectives with mapping, the disc-cam derivation including the closed form for the rise angle, input, output and state tables with exact sentences, the classification model, the ownership statement, six solved problems, six assessment items, 28 fixtures, the topic-local reference script, thirteen findings and the working decisions. Revision 0.3 (24 December 2026, Phase B on the owner's instruction of that day): reconciled with the C02 to C05 specifications (5.5: four requests adopted in 2.9, one not adopted, with reasons); content block IDs added (1.1, section 3); `draft/content.md` and `draft/fixtures.json` written; `reference/make_fixtures.py` added; a slips block appended to the reference run; the Phase B row and the run record added to section 8. Model and numbers unchanged. Repairs after an independent audit of the manuscript (24 December 2026, still revision 0.3): the in-line condition stated for "the lift is twice the off-centre distance" (3.2 C01-C5 and the manuscript), roller sizes given as radii in the items, the four-curve text alternative corrected (the base and prime circles touch the other curves straight above O, not at the bottom), the offset formulas given their range of validity, two figure text alternatives added, and `draft/fixtures.json` moved to the key names shared by C01 to C05 (`checkedOnCitedLines` is true for 13 of 28). No model or number changed. Runtime draft wave 1 (24 December 2026): output `pitchGap` and the diagnostic codes of 5.5 (C01-T1 to C01-T4) added; no number changed. Run record (28 December 2026): the sections say what a recorded run holds (C01-T21); a round-trip test added. No number changed. Revision 0.4 (29 December 2026): the links from problems into the Experiment, the rise and return bands, the largest-gap output and line, the faint comparison followers, the table of both sides and the explored marks are built (C01-T8, T11, T12, T15, T16). Revision 0.5 (29 December 2026): a press on the cam drawing of the Experiment no longer starts a text selection, which in WebKit could stop a later drag; a browser test drags the cam four times in a row. No model, fixture or manuscript value changed. Revision 0.6 (29 December 2026): a drag on the cam drawing is measured from inside its border (the drawing's own screen matrix), so the cam turns by the angle the pointer sweeps about O; a browser test checks that angle from whole-pixel positions. No model, fixture or manuscript value changed.
