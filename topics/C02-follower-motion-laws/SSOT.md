# C02 — Follower motion laws

Revision 0.7 | 29 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md` drafted: lesson manuscript `draft/content.md` and fixture data `draft/fixtures.json`; not reviewed, not approved; this file by itself authorises no code, and the preview-only draft model of section 8 was written on the owner's instruction of 24 December 2026)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) | Chapter: no chapter SSOT exists for the Cams family; the companion is `chapters/CH04-cams/MASTER_PLAN.md` draft 1.0 (22 December 2026, non-normative) | Upstream: `topics/C01-cam-follower-basics/SSOT.md` revision 0.2 (draft) | Baseline: revision 0.2 on branch `claude/content-c02-2b7d6f` cut from `claude/content-c01-d8a189` at `d505e54`; revision 0.3 on `claude/phase-b-cams` cut from `integration/wave1-2026-12-22` at `eed47aa` | Reviewer: pending

Sole topic SSOT for C02. It replaces the starter (revision 0.1-authoring, which cited master v0.9). Master rules are referred to by ID (P, A, L, U, S, E, D, Q) and are not copied. Chapter-plan rules (CN, CC, CF, CP, CG, CM, CV), owner decisions (CD) and faculty items (FC) are those of `chapters/CH04-cams/MASTER_PLAN.md`; they are proposals until a chapter SSOT is written (plan step CB-2), and the ones this file relies on are listed in section 7. C01's rules and IDs are those of its SSOT revision 0.2.

Evidence tags, as in the chapter plan: `[Derived]` computed by a reference script that shares no code with the application; `[Memory]` recalled from standard Theory of Machines teaching with no book open, a **proposal that needs faculty review** (FC-10); `[New]` proposed here, in no source. Every number in this file is `[Derived]` unless tagged, and each one cites its line in one of two outputs:

- **ch04 Lnn**: line nn of `chapters/CH04-cams/reference/ch04_reference_output.txt` (the chapter run).
- **c02 Lnn**: line nn of `topics/C02-follower-motion-laws/reference/c02_reference_output.txt` (this topic's run, `c02_reference.py`, added because the chapter output prints four to six figures and does not hold every number this file needs; it also confirms that the 120 chapter values cited here print the same digits, c02 L313).

No lecture notes or textbook were available; source intake (T0) is **BLOCKED** (1.5). Sentences in quotation marks in sections 2.8, 3 and 4 are draft `[New]` learner wording; faculty may change every one.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | C02 Follower motion laws; family Cams (proposed Chapter 4, CD-1); second topic of the family |
| Prerequisites | C01 Cam/follower basics (the starter's proposal, kept; plan CM1). No other edge is proposed |
| Model-owner dependencies | None computed. From C01, C02 uses vocabulary only, as prose: follower, trace point, base circle, and the rule that displacement is measured upward from the follower's lowest position (C01 SSOT 2.2, 2.9). No C01 function is imported. C02 owns the items of 2.10; the consumers named there are candidates, not frozen edges |
| Required prior skills | Sine and cosine of an angle; radians; reading a graph; the idea of a slope. Refresher: one sentence in Overview and the C01 link |
| Duration | 45 minutes of study `[New]`: a planning estimate that has not been measured, not the approved duration of the title bar (master U2); for the owner to confirm or replace (C02-T5) |
| Status in the syllabus | Catalogue N+E/R2 (`TOPICS.md`), provisional; the syllabus is not approved; which laws are examined is faculty item FC-3 |
| Difficulty | Intermediate |
| Stable IDs | Concepts blocks C02-C1 to C02-C7 (local subsection IDs, master U1); activities C02-A001 to C02-A003; solved problems C02-P001 to C02-P008; assessment items C02-P101 to C02-P108; fixtures C02-F0 to C02-F39; findings C02-R1 to C02-R14; reconciliation rows C02-Q1 to C02-Q5 (5.5). Lesson blocks of `draft/content.md` carry these IDs, plus C02-OV (Overview), C02-SC (scope and symbols), C02-EX (Experiment stage) and C02-RC (Recap). The chapter plan's case names are kept as aliases (3.4) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment items | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Read a displacement diagram (lift, angle of rise, dwells, angle of return) and turn any cam angle into a time at a stated cam speed, in rev/min or rad/s | C02-C1, C02-C2 | C02-A001 | C02-P001 (worked), C02-P004 (practice) | C02-P101, C02-P102 | C02-F6, C02-F14, C02-F17, C02-F22, C02-F23 |
| LO2 | For a named law on a rise or a return, calculate the displacement, velocity and acceleration at a stated cam angle, with signs, and the largest velocity and acceleration of the stroke | C02-C3, C02-C4 | C02-A002 | C02-P001, C02-P002 (worked); C02-P003, C02-P004 (practice) | C02-P103, C02-P104 | C02-F0 to C02-F4, C02-F7, C02-F9, C02-F14 to C02-F17, C02-F24, C02-F25, C02-F30 |
| LO3 | Say where a program has a jump in velocity, in acceleration or in jerk, how big the jump is, and what it means for the next quantity up (a jump in velocity makes the acceleration not a finite number; a jump in acceleration makes the jerk not a finite number) | C02-C5 | C02-A003 | C02-P005 (worked), C02-P006 (practice) | C02-P105, C02-P106 | C02-F2, C02-F3, C02-F8, C02-F12, C02-F18, C02-F19, C02-F26, C02-F27, C02-F31 to C02-F35 |
| LO4 | Rank the four laws for one stroke by largest velocity and largest acceleration from their shape factors, say which have no jump, and say how the peaks change with cam speed and stroke angle | C02-C6 | C02-A002 | C02-P007 (worked), C02-P008 (practice) | C02-P107, C02-P108 | C02-F4, C02-F10, C02-F12, C02-F20, C02-F21, C02-F28, C02-F29 |

Each objective has learning content, an Experiment activity, a worked and a practice case and two unseen assessment items (master L1, L2). The plan's LO1 began "Draw and read"; drawing is not assessed here because C02 has no construction tool (finding C02-R13).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | A cam on a packaging line lifts a pusher, holds it while a carton slides under, then lowers it, once a turn `[Memory]`; the same choice of motion governs an engine's valve lift `[Memory]` (faculty item FC-10) |
| Driving question | "Four ways to lift a follower 20 mm in a tenth of a second. Which needs the least acceleration, and which asks for an acceleration that is not a finite number?" (plan 6.2 heading 2, with "Five" changed to "Four", finding C02-R1) |
| Answer the topic reaches | "Uniform acceleration and retardation needs the least, 8.00 m/s². Uniform velocity needs an acceleration that is not a finite number at both ends, because its velocity jumps. Only the cycloidal law has no jump in velocity or acceleration, and it pays with the largest peak, 12.6 m/s²." (ch04 L28 to L31) |
| Transfer goal | C03 and C04 build a cam from a program of C02; C05 trades peak acceleration, smoothness and pressure angle by changing the law and the stroke angle. All three use C02's laws and its program (2.10) |
| Weak-learner scaffolds | One program (the chapter cam, CD-5) in every activity and in the first worked join case; one dot ties the cam and the diagram (CF3); one quantity plotted at a time (CP1); one fixed vertical scale per activity (CP3, as revised in 4); a jump drawn as a jump and "not finite" drawn as an arrow, never a tall spike (CP4); the unit-free shapes f(u) in More (CP6); every number in a sentence formatted from the model; progressive hints in Solved problems; free retry in Assessment |

Likely misconceptions (draft, `[Memory]`; plan 6.2 heading 4, with (f) and (g) added `[New]`):

| ID | Misconception | Where it is corrected |
|---|---|---|
| (a) | A smooth-looking displacement curve means a smooth motion | C02-C4, C02-C5, C02-A002, C02-A003, C02-P105 |
| (b) | Steady speed is the gentlest way to lift | C02-C4, C02-A002, C02-P106 |
| (c) | The law with the lowest peak acceleration is the best | C02-C6, C02-P107, C02-P108 |
| (d) | Acceleration at a jump is "very large" (it is not a finite number at all) | C02-C5, C02-A003, C02-P106 |
| (e) | Doubling the cam speed doubles the acceleration (it makes it four times, and the jerk eight times) | C02-C2, C02-C6, C02-P108 |
| (f) | On the way back down the velocity and acceleration have the same signs as on the way up `[New]` | C02-C3, C02-P004, C02-P103 |
| (g) | The cycloidal law has no jump of any kind (its jerk still jumps, by a finite amount) `[New]` | C02-C5, C02-P005, C02-P105 |

### 1.4 Scope and exclusions

In scope: the rise-dwell-return-dwell program on one cam turn; the displacement diagram; the fraction of the stroke u; the laws uniform velocity, simple harmonic, uniform acceleration and retardation and cycloidal, with their first three derivatives; displacement, velocity, acceleration and jerk at a declared constant cam speed; stroke times; largest values; jumps where a stroke meets a dwell or another stroke; the effect of cam speed and stroke angle on the peaks. The 3-4-5 polynomial is in C02's **model** (CD-7) and appears in C02 only in More, as the fifth row of the unit-free table and as a "Change the program" choice; it is taught in C05.

Excluded, and why:

| Excluded | Why | Where it is taught |
|---|---|---|
| The shape of the cam that gives a program (pitch curve, profile), pressure angle, flat-face width | One owner per equation set (master P2, plan CM1) | C03, C04 |
| Curvature, undercutting, design limits, choosing a law against a pressure-angle limit | | C05 |
| Teaching the 3-4-5 polynomial and other polynomial or modified laws | CD-7; one smoother law is the least C05 needs | C05 (3-4-5 only) |
| Programs with more than one rise or return per turn, or a return that does not come back to zero | Not in the catalogue's C02 row; the four-part program covers every case of the chapter | Not planned |
| A cam that speeds up or slows down | CC5: one declared constant speed | Not planned |
| A swinging follower's angular motion | The laws are the same; the geometry is C04's (2.10) | C04 |
| Forces, springs, follower mass, the follower leaving the cam, vibration | The models are kinematics of rigid ideal parts and assume contact (CC8); FC-9 decides whether the lesson mentions them | Not in the Cams family |
| Drawing a displacement diagram as a graded construction | No construction tool is planned for C02 (plan CG1 starts constructions in C03; finding C02-R13) | C03 (stations) |

### 1.5 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every problem and item in this file uses new numbers; each answer is `[Derived]` and classified **replaced** (there is no source answer to retain or correct) |

T0 stays BLOCKED until faculty supply the lecture notes (the "N" source of `TOPICS.md`; plan FC-5). The "E" of N+E (an extension source) is not identified anywhere in the repository; no external reference was opened. Nothing restricted is in this repository (AGENTS.md rule 5). If the notes hold problems like those of 3.4, the disposition changes row by row and the numbers are re-run through the reference scripts.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | `c02-motion-program`, version 0.1.0-draft, owner C02, **exact** (closed form; no approximation anywhere). Kind `swept` (master S2): one run per case, queried at the cam angle θ. It contains the five unit laws of 2.3 as pure functions (2.10). Convention ID `C-xy-ccw-v1` (plan CC1, CC2, CC5; CD-3) |
| Geometry | None. C02 is the motion of the follower's trace point along its line of travel (C01 SSOT 2.2); the cam's shape is C03's and C04's |
| Assumptions | Rigid, ideal follower that stays in contact (CC8: contact is assumed); the cam turns at one constant declared speed ω, so θ = ωt; the program is one rise, one dwell at full lift, one return and one dwell at zero lift per turn, in that order, starting at θ = 0 with the rise; each stroke uses one law; no force, mass, spring or friction |
| Inputs | 2.6 |
| Equations | Derivation 2.3 to 2.5; outputs 2.7 |
| Method | Closed form only (2.9). Peak values from exact constants, not from a search (CP5) |
| Boundary | 2.8 |
| Sampling | 2.9 |
| Verification | Two reference runs: the chapter run (ch04, closed form against differences and integrals) and this topic's run (c02: closed form A against Taylor arithmetic B1 on the displacement alone, and against Richardson differences and Simpson integrals B2). Model tolerance in 2.9. Fixtures in 5.1 |

### 2.2 Frame, signs and units

- **Cam angle θ.** The angle the cam has turned counter-clockwise from the start of the rise (CC2), in radians inside the model, degrees on screen. θ is periodic: 0 and 2π are the same position.
- **Displacement s.** The trace point's distance along the follower's line above its lowest position (C01 SSOT 2.2), in m inside the model, mm on screen. 0 ≤ s ≤ h.
- **Slopes.** s′ = ds/dθ (m/rad), s″ = d²s/dθ² (m/rad²), s‴ = d³s/dθ³ (m/rad³). They belong to the program alone and do not depend on speed (CC5).
- **Rates.** At the declared constant speed ω (rad/s, ω > 0): time from the start of the rise t = θ/ω; velocity v = ds/dt, acceleration a = dv/dt, jerk j = da/dt; positive **up** (away from the cam). A return has negative velocity.
- **Speed in rev/min.** N rev/min is ω = 2πN/60 rad/s.
- **Joins.** Where one segment of the program ends and the next starts, and the middle of a uniform-acceleration-and-retardation stroke. A **step** of a quantity at a join is (value just after) − (value just before). The value "at" a join is the value on the segment that starts there (plan CP4; the chapter script's convention, ch04 L36 prints −8.0000 at 60° for that reason).

### 2.3 The five unit laws and their derivatives

Each law is a function f(u) on the unit stroke 0 ≤ u ≤ 1 with f(0) = 0 and f(1) = 1. Primes on f mean d/du. Derivations are signed and dimensionless; teaching statements are `[Memory]`.

**Uniform velocity (UV).** The follower moves the same distance for every degree: f = u, f′ = 1, f″ = 0, f‴ = 0.

**Simple harmonic (SHM).** The follower moves as the foot of a point that goes half way round a circle of diameter h at a steady rate while the stroke is made `[Memory]`. With the point at angle πu from the bottom of the circle, the height above the bottom is (h/2)(1 − cos πu):

  f = (1 − cos πu)/2, f′ = (π/2) sin πu, f″ = (π²/2) cos πu, f‴ = −(π³/2) sin πu. (1)

**Uniform acceleration and retardation (UAR).** f″ is a constant +c on the first half and −c on the second, f′(0) = 0. On the first half f′ = cu and f = cu²/2; reaching half the lift at half the stroke, c/8 = 1/2, so c = 4. The second half mirrors the first about the point (1/2, 1/2):

  u ≤ 1/2: f = 2u², f′ = 4u, f″ = +4, f‴ = 0; u ≥ 1/2: f = 1 − 2(1 − u)², f′ = 4(1 − u), f″ = −4, f‴ = 0. (2)

At u = 1/2 both halves give f = 1/2 and f′ = 2; f″ steps from +4 to −4 (c02 L30).

**Cycloidal (CYC).** The follower moves as a point on a circle of circumference h rolling one turn along the follower's line `[Memory]`: the circle's centre moves h u, and the point's offset along the line is −(h/2π) sin 2πu:

  f = u − sin(2πu)/(2π), f′ = 1 − cos 2πu, f″ = 2π sin 2πu, f‴ = 4π² cos 2πu. (3)

**3-4-5 polynomial (P345), model only (CD-7).** The polynomial of degree 5 with f(0) = 0, f(1) = 1 and f′ = f″ = 0 at both ends:

  f = 10u³ − 15u⁴ + 6u⁵, f′ = 30u²(1 − u)², f″ = 60u(1 − u)(1 − 2u), f‴ = 60(1 − 6u + 6u²). (4)

Values of f, f′, f″, f‴ at u = 0, 1/4, 1/2, 3/4, 1 for all five laws: c02 L4 to L29 (closed form against Taylor arithmetic on f alone, largest difference 3.9e-31, c02 L294).

**Shape factors (largest values on the open stroke 0 < u < 1)** (ch04 L13 to L23; c02 L37 to L43):

| Law | Largest \|f′\| (where) | Largest \|f″\| (where) | Largest finite \|f‴\| (where) |
|---|---|---|---|
| UV | 1 (every u) | 0 | 0 |
| SHM | π/2 = 1.5707963267948966 (u = 1/2) | π²/2 = 4.934802200544679 (u → 0 and u → 1) | π³/2 = 15.503138340149908 (u = 1/2) |
| UAR | 2 (u = 1/2) | 4 (every u) | 0 |
| CYC | 2 (u = 1/2) | 2π = 6.283185307179586 (u = 1/4 and 3/4) | 4π² = 39.47841760435743 (u → 0, u = 1/2, u → 1) |
| P345 | 15/8 = 1.875 (u = 1/2) | 10/√3 = 5.773502691896258 (u = (3 ∓ √3)/6 = 0.21132486540518713 and 0.78867513459481287) | 60 (u → 0 and u → 1); f‴(1/2) = −30 |

Each comes from setting the next derivative to zero or from the end values; the search of method B1 agrees to 6.0e-12 (c02 L296). For P345, f‴ = 0 gives 6u² − 6u + 1 = 0. Every law is symmetric about the middle of the stroke: f(u) + f(1 − u) = 1, f′(u) = f′(1 − u), f″(u) = −f″(1 − u) (c02 L44 to L49).

**Exact end values** (just inside the stroke; c02 L31 to L36), used for every join (2.5):

| Law | f′, f″, f‴ as u → 0 | f′, f″, f‴ as u → 1 |
|---|---|---|
| UV | 1, 0, 0 | 1, 0, 0 |
| SHM | 0, π²/2, 0 | 0, −π²/2, 0 |
| UAR | 0, 4, 0 | 0, −4, 0 |
| CYC | 0, 0, 4π² | 0, 0, 4π² |
| P345 | 0, 0, 60 | 0, 0, 60 |

### 2.4 The program and the conversion to time

Inputs (2.6): lift h; angles βr (rise), βt (dwell at the top), βd (return), βb (dwell at the bottom), with βr + βt + βd + βb = 2π; laws Lr and Ld; speed ω. The segments, in order from θ = 0:

| Segment | Cam angles | u | s | s′ | s″ | s‴ |
|---|---|---|---|---|---|---|
| Rise | 0 ≤ θ ≤ βr | θ/βr | h f(u) | h f′/βr | h f″/βr² | h f‴/βr³ |
| Top dwell | βr ≤ θ ≤ βr + βt | none | h | 0 | 0 | 0 |
| Return | θd ≤ θ ≤ θd + βd, θd = βr + βt | (θ − θd)/βd | h(1 − f(u)) | −h f′/βd | −h f″/βd² | −h f‴/βd³ |
| Bottom dwell | θd + βd ≤ θ ≤ 2π | none | 0 | 0 | 0 | 0 |

A dwell of zero angle is absent, and its two neighbours meet directly (2.5). The slopes follow from the chain rule: du/dθ = 1/β, so each derivative in θ divides by one more β. A return uses 1 − f, so every slope changes sign; the starter's "h(ω/β)ⁿ f⁽ⁿ⁾" holds for a rise only (finding C02-R11).

**Time.** With ω constant, θ = ωt, dθ/dt = ω and d²θ/dt² = 0, so

  t = θ/ω, v = ω s′, a = ω² s″, j = ω³ s‴. (5)

A stroke of angle β takes T = β/ω. Writing the rise in time: v = (h/T) f′, a = (h/T²) f″, j = (h/T³) f‴; on a return each sign is reversed. Hence the largest values of a stroke are

  v_max = (h/T) × largest |f′|, a_max = (h/T²) × largest |f″|, j_max = (h/T³) × largest finite |f‴|. (6)

Consequences used in teaching: at a fixed program, v ∝ ω, a ∝ ω², j ∝ ω³ (twice the speed: ×2, ×4, ×8, c02 L88, L89); at a fixed speed and lift, a_max ∝ 1/β² (a longer stroke angle lowers every peak). Method B1 finds v, a and j by seeding time in the Taylor arithmetic, without (5); it agrees to 4.3e-14 of the natural scale (c02 L301 to L304).

**Dimensions.** s, h: m. θ, β: rad (dimensionless). s′: m; s″: m; s‴: m (per radian, per radian², per radian³). ω: s⁻¹. v: m s⁻¹; a: m s⁻²; j: m s⁻³. f and its u-derivatives are pure numbers.

### 2.5 Joins and discontinuities

s is continuous everywhere: each stroke starts and ends at the level of the dwell beside it (f(0) = 0, f(1) = 1). At a join the model compares the one-sided values of s′, s″, s‴ (from the end values of 2.3, scaled by 2.4) and classifies it by the **lowest** derivative that steps:

| Class | Condition (steps at the join) | What the learner is told (2.8) | Quantities not finite at the join |
|---|---|---|---|
| `velocity-step` | Δs′ ≠ 0 | The velocity jumps; the acceleration is not a finite number | a and j |
| `acceleration-step` | Δs′ = 0, Δs″ ≠ 0 | The acceleration jumps; the jerk is not a finite number | j |
| `jerk-step` | Δs′ = Δs″ = 0, Δs‴ ≠ 0 | The jerk jumps by a finite amount; it is still a number | none |
| `smooth` | no step up to s‴ | The motion joins smoothly | none |

A step counts as zero when its size is at most 1e-9 of the natural scale of that quantity (2.9), so that rounding (for example sin π = 1.2e-16) never creates a false jump. Why "not finite" `[Memory]`: if the velocity changed by Δv in a time δt the acceleration would be about Δv/δt; at a jump δt is zero, so no finite number describes it (it is an impulse). The model returns no number for it (CC7, master U5).

**Each law where it meets a dwell** (both ends of the stroke; c02 L31 to L36; ch04 L14 to L22):

| Law | At each end where it meets a dwell | Inside the stroke |
|---|---|---|
| UV | `velocity-step` by h/T: a and j not finite at both ends | smooth (a = j = 0) |
| SHM | `acceleration-step` by (π²/2) h/T²: j not finite at both ends | smooth |
| UAR | `acceleration-step` by 4h/T²: j not finite at both ends | `acceleration-step` at mid-stroke, by ∓8h/T² (rise: −8h/T²): j not finite there too, three places in all |
| CYC | `jerk-step` by 4π² h/T³ (finite) | smooth |
| P345 | `jerk-step` by 60 h/T³ (finite) | smooth |

Signs: at the start of a rise the step is +(value) for s″ and s‴; at its end the step is −(value just before) (the dwell's values are zero). On a return all signs reverse.

**A stroke meeting a stroke** (a dwell of zero angle; 2.6 allows it): the same rule, with both one-sided values from the two strokes. Cases fixed in 5.1: SHM rise of 120° straight into an SHM return of 120° is `smooth` (c02 L245); into an SHM return of 90° it is an `acceleration-step` of −7.68 m/s² at 200 rev/min (c02 L246); a UV rise into a UV return is a `velocity-step` of −0.467 m/s (c02 L247); SHM 180° up and 180° down with no dwells is smooth everywhere and is exactly C01's flat face on its disc cam with h = 2q (c02 L242 to L244), a link the Concepts may use (C02-C4 More). The seam θ = 2π ≡ 0 is a join like any other when the bottom dwell is zero (c02 L248).

**Run status.** A run is `event-limited` (master S2) when any join is a `velocity-step` or an `acceleration-step`, because some quantity is not finite at an angle; otherwise `valid`. The preset is event-limited (four acceleration steps, c02 L76 to L84); the chapter cam with the cycloidal law on both strokes is `valid` (only jerk steps, c02 L172 to L175).

### 2.6 Inputs, controls and valid domain

Snapshot parameters `parametersSI` of `c02-motion-program` (master S2). Display units in brackets. The model's domain is wider than the learner's fields so that C03 to C05 can use the program (for example C05's return of 63.6°, ch04 L295); the learner fields are a subset.

| Key | Meaning (learner words) | Unit (display) | Model domain | Learner field (More, "Change the program") | Default (preset) |
|---|---|---|---|---|---|
| `lift` h | "How far the follower travels in all" | m (mm) | 0.001 to 0.100 m inclusive | whole mm, 5 to 50 | 0.020 m |
| `riseAngle` βr | "Cam angle of the rise" | rad (°) | 10° to 340° inclusive, as rad | whole degrees | 120° |
| `topDwell` βt | "Cam angle of the wait at the top" | rad (°) | ≥ 0 | whole degrees | 60° |
| `returnAngle` βd | "Cam angle of the return" | rad (°) | 10° to 340° inclusive, as rad | whole degrees | 90° |
| `bottomDwell` βb | "Cam angle of the wait at the bottom" | rad (°) | ≥ 0 | not entered: shown as 360° minus the other three | 90° |
| `riseLaw`, `returnLaw` | "Law of the rise", "law of the return" | none | `uniform-velocity`, `simple-harmonic`, `uniform-acceleration`, `cycloidal`, `polynomial-345` | the first four by name; the fifth listed last as "3-4-5 polynomial (met again in Cam design constraints)" | `simple-harmonic`, `simple-harmonic` |
| `camSpeed` ω | "How fast the cam turns" | rad/s (rev/min) | 0.1 to 200 rad/s inclusive | whole rev/min, 10 to 1000, or rad/s to 0.1 | 200 rev/min = 20.94395102393195 rad/s (c02 L52) |
| θ (query coordinate, not a parameter) | Cam angle | rad (°) | 0 ≤ θ ≤ 2π; 2π is the same position as 0 | 1° by drag, 5° by arrow keys, 30° by Page Up and Page Down; keys and steps stop on joins | 0 |

Cross-field constraint: βr + βt + βd + βb = 2π within 1e-9 rad (a learner's whole degrees convert with error near 1e-15). `solverConfig` holds the method name only, `{ method: "closed form" }`. `schemaVersion` 1. Unknown keys, missing keys, non-finite numbers and unknown law names are rejected (master S2). Every rule of this table is restated in `validate()` of the reference script and judged on 21 cases (c02 L262 to L283).

**Where the learner meets these inputs.** On entry, none: the preset is fixed and the learner moves only the cam and, in activity 2, chooses the rise law (3.3). "Change the program" in More is the only place an invalid state can be typed. Solved problems open their exact case in the lab (master L1); case links (master U1) are validated against this table.

### 2.7 Outputs

Run outputs (once per case), SI:

| Output | Definition | Unit | Display (CC6 as revised, finding C02-R4) |
|---|---|---|---|
| `segments` | Ordered list of the non-zero segments: kind (`rise`, `topDwell`, `return`, `bottomDwell`), law, start and end angle, duration T = β/ω | rad, s | degrees whole; times 3 significant figures |
| `turnTime` | 2π/ω | s | 3 s.f. |
| `strokePeaks` | Per stroke: v_max, a_max (largest on the open stroke), j_max (largest finite on the open stroke), by (6), each with the angles where it occurs (from the u of 2.3), or "every angle of the stroke"; and the stroke's sizes h/T, h/T², h/T³ (`scales`) | m/s, m/s², m/s³ | 3 s.f.; angles whole degrees in sentences, one decimal in More |
| `joins` | Ordered list: angle, the two segments, one-sided (v, a, j) before and after, steps (Δv, Δa, Δj) and class (2.5) | rad, SI | 3 s.f.; class in words |
| `events` | One event per join, typed by class, plus the periodic seam 2π ≡ 0 | rad | marks on the diagram |
| `status` | `event-limited` or `valid` (2.5) | none | none |

Query outputs at a cam angle θ (master S2; every quantity a `Numeric` with its own status):

| Output | Definition | Unit | Valid when |
|---|---|---|---|
| `segment`, `u` | Owning segment (the one that starts at θ when θ is a join); u for a stroke, omitted in a dwell | none | always |
| `time` | θ/ω | s | always |
| `displacement` s, `slope` s′, `slope2` s″, `slope3` s‴ | 2.4 | m, m, m, m (per rad, rad², rad³) | s always; each slope as its rate below |
| `velocity` v | ω s′ | m/s | always (at a velocity step: the after-value, with `before` given) |
| `acceleration` a | ω² s″ | m/s² | except at a `velocity-step` join: `singular`, reason "the velocity jumps here" |
| `jerk` j | ω³ s‴ | m/s³ | except at a `velocity-step` or `acceleration-step` join: `singular`, reason "the velocity jumps here" or "the acceleration jumps here" |
| `atJoin` | Present only when θ is within 1e-12 rad of a join: its class, the one-sided values and the steps | SI | at joins |
| `shape`, `shapeSlope`, `shapeSlope2`, `shapeSlope3` | The program divided by its lift: s/h, s′/h, s″/h, s‴/h (revision 0.3, C02-Q3). Every law is linear in h, so these depend on the angles and laws only, and a consumer with another amplitude multiplies them by it | 1, rad⁻¹, rad⁻², rad⁻³ | always (at a join the after-value, as `atJoin`) |

There are no branches (one value per θ), no `infeasible` or `nonconverged` state, and no iteration.

### 2.8 Invalid, boundary and event states

Exact learner sentences (draft `[New]`). Values in braces are the model's values formatted as in 2.7.

| State | Status (master S2) | Trigger | Learner sentence | Result shown | Recovery |
|---|---|---|---|---|---|
| Ordinary, on a stroke | `valid` quantities | θ inside a rise or return | (activity sentences, 3.3) | Current | — |
| In a dwell | `valid` | θ inside a dwell | "The follower is at rest, {s} mm above its lowest position." | Current | — |
| Velocity jumps | event `velocity-step`; a and j `singular` | θ at such a join | "The velocity jumps from {v_before} to {v_after} m/s here. The acceleration is not a finite number at this instant." Metric tiles for a and j read "Not defined here: the velocity jumps" (CC7) | Current; plots per 4 | — |
| Acceleration jumps | event `acceleration-step`; j `singular` | θ at such a join | "The acceleration jumps from {a_before} to {a_after} m/s² here. The jerk is not a finite number at this instant." Jerk tile: "Not defined here: the acceleration jumps" | Current | — |
| Jerk jumps | event `jerk-step` | θ at such a join | "Velocity and acceleration carry on smoothly here. The jerk jumps by {Δj} m/s³, and it is still a finite number." (More) | Current | — |
| Smooth join | event `smooth` | θ at such a join | "The motion joins smoothly here." (More) | Current | — |
| Angles do not add up | `invalid-input`, `angles-sum` | Sum not 360° | "The four parts of the turn must add up to 360°. They now add up to {sum}°." | Previous run, labelled "previous" (master U4) | Edit an angle; Reset |
| Stroke angle out of range | `invalid-input`, `rise-range` or `return-range` | Outside 10° to 340° (learner: not a whole degree) | "The angle of the rise must be a whole number of degrees from 10 to 340." (return likewise) | Previous run, labelled "previous" | Edit; Reset |
| Negative dwell | `invalid-input`, `dwell-negative` | βt < 0 or 360° minus the others < 0 | "There is no room left for the wait at the bottom. Make the other three parts shorter." (top: "The wait at the top cannot be less than 0°.") | Previous run, labelled "previous" | Edit; Reset |
| Lift out of range | `invalid-input`, `lift-range` | Outside the field's range | "The lift must be a whole number of millimetres from 5 to 50." | Previous run, labelled "previous" | Edit; Reset |
| Speed out of range | `invalid-input`, `speed-range` | ω outside the field's range | "The cam speed must be a whole number of rev/min from 10 to 1000." | Previous run, labelled "previous" | Edit; Reset |
| Not a number | `invalid-input`, `not-a-number` | Empty, non-numeric or non-finite field | "Enter a number." | Previous run, labelled "previous" | Edit |
| Unknown law, unknown or missing key | `invalid-input`, `unknown-law`, `unknown-key`, `missing-key` | Case links and imports only | "This case cannot be opened. The preset is shown instead." (master U1) | Preset | Automatic |
| Query outside the turn | query `unsupported`, `angle-out-of-range` | θ < 0, θ > 2π or not finite | Not reachable by a learner (the cursor wraps); tests and imports only: "The cam angle must be from 0° to 360°." | — | — |

The model's domain errors (2.6) use the same codes with the model's ranges in the sentence; a learner never reaches them because the fields are narrower.

### 2.9 Method, sampling, query and tolerance

- **Method.** Closed form: 2.3 to 2.5 evaluated directly. Peaks from the shape factors and (6); their angles from the u of 2.3. No search, iteration or time stepping in the application (plan CM2's grid search is not needed, finding C02-R7).
- **Query.** Exact at the given θ; never interpolated. Within 1e-12 rad of a join the query returns `atJoin` and the after-values (2.7). At 1e-9 rad either side of a join it returns the ordinary one-sided segment values (boundary fixture C02-F35, master S4).
- **Sampling for plots, tables and export.** Every whole degree from 0° to 360°, plus every join angle as **two** rows (before and after), plus the angles of the stroke peaks (2.3), plus the cursor. Within a segment the plot joins samples by straight lines; across a join it never does (CP4, master U4). The largest error of the straight lines on the preset, measured against 50 points inside each degree (the 49 points at k/50 of the degree, k = 1 to 49): s 0.0015 mm, v 6.4e-5 m/s, a 0.0027 m/s², j 0.11 m/s³ (c02 L90 to L94), each below 0.1 percent of the axis range of 4; it is display only, and agrees with the bound (Δθ)²/8 × largest |s″| = 1.52e-6 m for s. Cursor, metrics, sentences, grading and export never interpolate.
- **Convergence.** Not applicable: nothing is iterated; the sampling bound above replaces a grid-refinement study (master S4).
- **Model tolerance** (master S4 form, for T2 tests against the fixtures): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1e-9 and atol = 1e-9 × the natural scale of the quantity, where βmin = min(βr, βd): s → h; s′ → h/βmin; s″ → h/βmin²; s‴ → h/βmin³; v → hω/βmin; a → hω²/βmin²; j → hω³/βmin³; steps as their quantity; times → 2π/ω; angles 1e-9 rad. Near zero the absolute term dominates (for example a = 6.0e-16 m/s² at 60° on the preset, c02 L62). Values printed in 5.1 are rounded for reading; T2 tests take the full-precision values of c02 output, never values from the application.
- **Two-method agreement recorded** `[Run]`, 22 December 2026, `py -3.11 -B` (c02 L293 to L310): laws 3.9e-31; program s, s′, s″, s‴ in angle 2.3e-14 or better; v, a, j in time 4.3e-14 or better; join steps 2.1e-9 (one-sided Taylor values carried back to the join); peaks against a search 3.7e-10; Richardson differences of s 1.1e-11 (s′), 9.7e-10 (s″), 8.0e-7 (s‴, the step-size limit of a third difference); Simpson integrals 3.5e-13. The chapter run's own figures: ch04 L363 to L372.

### 2.10 What C02 owns, and what later topics may take from it

C02 owns, and is the only place that defines:

1. **The five unit laws** of 2.3: f, f′, f″, f‴ on 0 ≤ u ≤ 1, their exact end values, the inner join of UAR, the shape factors and where they occur. The 3-4-5 polynomial is owned here although it is taught in C05 (CD-7).
2. **The program model** `c02-motion-program`: the four-part rise-dwell-return-dwell program, s, s′, s″, s‴ at any θ, the join rule and classes of 2.5, the run status.
3. **The conversion at a declared constant speed**: t = θ/ω, T = β/ω, rev/min to rad/s, v = ω s′, a = ω² s″, j = ω³ s‴, and the peaks (6).
4. **The vocabulary** of motion: rise, dwell, return, lift, angle of rise and of return, displacement diagram, the four law names, jerk, "jumps", "not a finite number".

Candidate public API (logical names under master S2; nothing frozen): `law(key, u, side)` → (f, f′, f″, f‴), side `before` or `after` only at UAR's u = 1/2; `validate(rawSI)`, `solve(snapshot)`, `query(run, θ)`. A consumer that asks at many angles uses `prepare(rawSI)`, which gives the checked program with its joins and `at(θ, side)`; `SHAPE_FACTORS` and `END_VALUES` carry 2.3. Snapshot: topicId `C02`, modelId `c02-motion-program`, modelVersion `0.1.0-draft`, schemaVersion 1, conventionId `C-xy-ccw-v1`, solverConfig `{}`.

Candidate consumers (edges are the plan's CM1 proposals; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Note |
|---|---|---|
| C03 | item 2 (s, s′, s″ of the program at θ) and item 4 | The pitch curve, pressure angle and flat-face width use s, s′, s″ only (plan 6.3 heading 5) |
| C04 | item 1 (the unit laws), item 2 (the program through the `shape` outputs) and item 4 | C04's swing λ is the same program with an amplitude in radians: λ = Λ·`shape`, λ′ = Λ·`shapeSlope`, and so on (C02-Q3, finding C02-R9) |
| C05 | items 1 to 3, including P345 and the peaks | C05 changes the return angle to non-whole degrees (ch04 L295, L310); the model domain of 2.6 allows it |

C02 does **not** own: the trace point, the circles or the follower classification (C01); any cam shape, pressure angle or face width (C03, C04); curvature and design limits (C05).

## 3. Teaching content and experiment design

Six sections (master L1, U1): Overview, Concepts, Experiment, Solved problems, Assessment, Recap. Chapter rules X1 to X10 and V1 to V8 of the Chapter 1 SSOT are applied as proposed by plan CN1 (CD-2). No Plant visit (CD-8, CV2).

**Content blocks.** The learner text of this section is `draft/content.md` (Phase B, revision 0.3). Each block there is marked with the ID used here: Overview C02-OV and scope C02-SC (3.1), concepts C02-C1 to C02-C7 (3.2), the stage C02-EX and activities C02-A001 to C02-A003 (3.3), solved problems C02-P001 to C02-P008 (3.4), items C02-P101 to C02-P108 (3.5), Recap C02-RC (3.7). Where the two differ, this section governs and the manuscript is corrected.

### 3.1 Overview (route `intro`)

- Application and question (1.3), with one original figure: the chapter cam and its follower beside its displacement diagram, the dot on both, caption "The cam turns at 200 rev/min. The follower rises 20 mm in a tenth of a second, waits, comes back and waits again."
- Prerequisite refresher: "In Cam/follower basics you followed one point of the follower, its trace point, and measured how far it was above its lowest position. Here you choose how that point should move." Link to C01.
- Objectives: the four of 1.2 in learner words.
- Effort: not stated (1.1).
- One primary action, "Start the experiment"; secondary link to Concepts (master U8).

### 3.2 Concepts (route `concepts`)

Seven short blocks in dependency order (master L1). Each opens with one sentence and a figure; detail opens on request. Figures are stills of the Experiment's stage, original and code-drawn.

| ID | Title | What it says (draft `[New]` wording; teaching content `[Memory]`) | Figure | Prediction or check | Misconception |
|---|---|---|---|---|---|
| C02-C1 | The displacement diagram | "Put the cam angle along the bottom and the follower's height above its lowest position up the side. One turn makes one picture: a rise, a wait at the top (a dwell), a return and a wait at the bottom." The lift is the height of the picture; each angle is a width | The chapter cam's diagram with Rise, Dwell, Return, Dwell named above the axis (CP2) | "Where on the rise is the follower moving fastest?" (unmarked) | — |
| C02-C2 | From cam angle to time | "A cam at 200 rev/min turns 360° in 0.300 s, so 120° takes 0.100 s." ω = 2πN/60; t = θ/ω; a stroke of β takes T = β/ω. "The shape of the diagram does not depend on speed. How fast the follower moves does." Turning twice as fast doubles the velocity, makes the acceleration four times and the jerk eight times (c02 L88, L89) | The diagram with a second axis in seconds | "At 400 rev/min, how long does the rise take?" (0.050 s) | (e) |
| C02-C3 | One law, any stroke | u = (θ − θ0)/β is the fraction of the stroke done. A rise is s = h f(u); a return is s = h(1 − f(u)). Velocity v = (h/T) f′(u), acceleration a = (h/T²) f″(u), jerk j = (h/T³) f‴(u), with every sign reversed on a return. "Up is positive, so the velocity on the way back down is negative." More: the chain rule (2.4) | One stroke with u marked 0, 1/4, 1/2, 3/4, 1 | "On the return, is the velocity positive or negative?" | (f) |
| C02-C4 | Four laws | Uniform velocity: f = u. Simple harmonic: f = (1 − cos πu)/2. Uniform acceleration and retardation: f = 2u² to half way, then 1 − 2(1 − u)². Cycloidal: f = u − sin(2πu)/(2π). "On the displacement diagram they look much alike. Their velocity and acceleration do not." More: the derivation of each (2.3); the unit-free curves and the shape-factor table with the 3-4-5 polynomial as a fifth row (CP6); "Simple harmonic up over 180° and down over 180° is exactly the motion of the flat face on the round disc of Cam/follower basics" (c02 L242) | The four displacement curves on one axis, one line pattern each (CP7) | "Which law will have the largest velocity half way up?" | (a), (b) |
| C02-C5 | Where a stroke meets a dwell | "If the velocity jumps, the acceleration at that instant is not a finite number: no number, however large, describes a change in no time at all. If the acceleration jumps, the jerk is not a finite number." Uniform velocity: the velocity jumps at both ends. Simple harmonic: the acceleration jumps at both ends. Uniform acceleration and retardation: the acceleration jumps at both ends and half way. Cycloidal: velocity and acceleration both start and end at zero, so neither jumps; only the jerk jumps, by a finite amount (2.5) | The acceleration of simple harmonic with its two jumps drawn as dotted steps (CP4) | "Uniform velocity: is the acceleration zero at the start of the rise?" (no: not a finite number) | (a), (d), (g) |
| C02-C6 | Choosing a law | Largest velocity = (h/T) × shape factor; largest acceleration = (h/T²) × shape factor (2.3, 6). For one stroke: uniform acceleration and retardation has the smallest peak acceleration (factor 4), simple harmonic next (4.93), cycloidal largest (6.28); uniform velocity has the smallest peak velocity but an acceleration that is not finite at the ends. "A smaller peak is not the whole story: the law that never jumps in acceleration is the one with the largest peak." A longer stroke angle lowers every peak by the square of the ratio | Table of shape factors | "Cycloidal over 120° or simple harmonic over 90°: which needs less acceleration?" (cycloidal over 120°, c02 L235, L236) | (c), (e) |
| C02-C7 | What this lab leaves out | "Everything here is for a perfect follower that always touches the cam, on a cam turning at one steady speed. Nothing here shows springs, forces or wear, or whether the follower would jump off at speed." An acceleration may be compared with standard gravity, 9.80665 m/s², as a size only (More; ch04 L45; CC8) | none | none | — |

Concept checks are unmarked and store nothing (Chapter 1 rule X7).

### 3.3 Experiment (route `experiment`)

One screen (V1), stage first: the cam and follower on the left of the stage and the motion diagram on the right, tied by one dot (CF3). The cam is drawn from C03's construction only when C03 exists; until then the cam drawing is the chapter cam's profile supplied as a fixed, labelled illustration, and the follower's position comes from C02's query (finding C02-R10). Showing the displacement diagram on entry is the justified exception to the clutter budget X1 (plan CP1, CD-9). Entry state: activity 1, paused, θ = 0, the preset (X8). Controls: Play/Pause, Reset this, the activity's one action, More, Next (V2). Policy `2d-only` (4).

| # | ID | Activity | Instruction (one sentence) | Handle and action | Observation after the action (template; value at the target state) | More |
|---|---|---|---|---|---|---|
| 1 | C02-A001 | Read the diagram | "Turn the cam and follow the dot along the diagram." | The cam; Play | After one full turn: "The follower rises {h} mm in the first {βr}°, waits for {βt}°, comes back in {βd}° and waits again for {βb}°." Preset: 20, 120, 60, 90, 90 (c02 L53 to L56) | Time scale (CP2): "At 200 rev/min the rise takes 0.100 s, the wait 0.0500 s, the return 0.0750 s and the last wait 0.0750 s; one turn takes 0.300 s." (c02 L52 to L56) |
| 2 | C02-A002 | Same lift, four laws | "Choose a law for the rise, then press Show velocity." | Rise-law choice (four laws; the return stays simple harmonic); action button cycles Show velocity, Show acceleration, Show displacement | One sentence per law, at any cursor angle (c02 L97 to L130; ch04 L28 to L31): UV "The smallest peak speed of the four, 0.200 m/s, but the velocity jumps at both ends of the rise, so the acceleration there is not a finite number." SHM "A peak of 0.314 m/s, and the acceleration jumps straight to 9.87 m/s² as the rise starts." UAR "The lowest peak acceleration of the four, 8.00 m/s², but it flips from plus to minus half way up." CYC "No jump in velocity or acceleration anywhere on the rise, and it pays for that with the largest peak acceleration of the four, 12.6 m/s²." | Table of the four rises' peaks; shape factors; the unit-free curves (CP6) |
| 3 | C02-A003 | Find the jumps | "Step the cam through the start of the rise and watch the acceleration." | Step buttons (1°), which stop on each join | At θ = 0 for the chosen rise law (c02 L101, L109, L118, L127; ch04 L40 to L42): SHM "The acceleration goes from 0 to 9.87 m/s² in no time at all, so the jerk here is not a finite number." UV "The velocity goes from 0 to 0.200 m/s in no time at all, so the acceleration here is not a finite number." UAR "The acceleration goes from 0 to 8.00 m/s² in no time at all, so the jerk here is not a finite number." CYC "Velocity and acceleration both start from zero, so neither jumps. Only the jerk jumps, by 790 m/s³, and it is still a number." At any other join the state sentences of 2.8 | Jerk plot; "What a jump means" (C02-C5); the list of joins of the case with their classes |

Task contract (template 3):

| ID | Objective | Starting state | Exact action that counts | Done (no score, X6, X7) | Feedback | Transfer |
|---|---|---|---|---|---|---|
| C02-A001 | LO1 | Preset, θ = 0, paused, displacement shown | The cam turned through at least 360° (drag, keys or Play) | Marked explored after the turn | The observation sentence; the four segment names light up as the dot passes them | C02-P101 asks the same reading on a new diagram |
| C02-A002 | LO2, LO4 | Preset, SHM rise, θ = 0, paused, displacement shown | At least three laws chosen, each with velocity or acceleration shown | Marked explored after the third law | The law's sentence | C02-P107 asks the learner to rank laws for a new stroke |
| C02-A003 | LO3 | Preset, SHM rise, acceleration shown, θ = 350°, paused | The cursor stepped onto the join at 0° (or 360°) for at least two laws | Marked explored after the second law | The join sentence for the law | C02-P105 asks for the angles where jerk is not finite on a new program |

The optional unmarked guess of X5 may precede activity 2 ("Which law will need the least acceleration?") and activity 3 ("Will the cycloidal law jump?"). It is never marked.

### 3.4 Solved problems (route `solve`)

Each problem opens its exact case in the lab (master L1); the case is the fixture named. All numbers are new (disposition **replaced**, 1.5). Worked problems reveal steps one at a time; practice problems start empty, check each answer, give hints on request and reveal the solution only on request (master U8; a reveal does not count as mastery). Answer checks use the rule of 3.6.

**Plan case names and the IDs used here:**

| Plan name | ID here | Plan name | ID here |
|---|---|---|---|
| C02-W1 | C02-P001 | C02-P1 | C02-P003 |
| C02-W2 | C02-P002 | C02-P2 | C02-P004 |
| (none) | C02-P005, C02-P006, C02-P007, C02-P008 (new, finding C02-R6) | Activities 1, 2, 3 | C02-A001, C02-A002, C02-A003 |

| ID | Type | Method | Given | Answer | Case and fixture |
|---|---|---|---|---|---|
| C02-P001 | Worked | Speed and stroke time; value at an angle; peaks | SHM rise 30 mm in 150° at 240 rev/min | ω 25.13 rad/s; T 0.104 s; at 50°: s 7.50 mm, v 0.392 m/s, a 6.82 m/s²; largest v 0.452 m/s at 75°, largest a 13.6 m/s² at both ends | C02-F14 |
| C02-P002 | Worked | Value at an angle (UAR); peaks | UAR rise 36 mm in 90° at 15 rad/s | T 0.105 s; at 30°: 8.00 mm, 0.458 m/s, +13.1 m/s²; at 60°: 28.00 mm, 0.458 m/s, −13.1 m/s²; largest v 0.688 m/s at 45° | C02-F15 |
| C02-P003 | Practice | As C02-P001 (cycloidal) | Cycloidal rise 25 mm in 100° at 300 rev/min | ω 31.42 rad/s; T 0.0556 s; at 25°: 2.27 mm, 0.450 m/s, 50.9 m/s² (its largest); largest v 0.900 m/s; largest jerk 5760 m/s³ | C02-F16 |
| C02-P004 | Practice | Whole program; times; return signs | Lift 16 mm at 12 rad/s; rise 90° SHM, dwell 45°, return 135° UAR, dwell 90° | Rise 0.131 s, return 0.196 s; at 60°: 12.00 mm, +0.166 m/s, −2.30 m/s²; at 120°: 16.00 mm at rest; at 180°: 12.44 mm, −0.109 m/s, −1.66 m/s²; at 240°: 1.58 mm, −0.0724 m/s, +1.66 m/s²; rise peaks 0.192 m/s, 4.61 m/s²; return 0.163 m/s, 1.66 m/s² | C02-F17 |
| C02-P005 | Worked | Joins and their classes | The preset at 200 rev/min (SHM both); then cycloidal on both strokes | SHM: acceleration jumps +9.87 at 0°, +9.87 at 120°, −17.5 at 180°, −17.5 m/s² at 270°; jerk not finite at all four; velocity never jumps. Cycloidal: no jump in v or a; jerk jumps +790, −790, −1870, +1870 m/s³ | C02-F18 |
| C02-P006 | Practice | Joins, including a stroke meeting a stroke | Lift 12 mm at 20 rad/s; rise 80° UAR, no dwell, return 120° cycloidal, dwell 160° | Acceleration jumps +9.85 at 0°, −19.7 at 40°, +9.85 m/s² at 80°: jerk not finite at those three; at 200° only the jerk jumps, +413 m/s³; velocity never jumps (0.344 m/s at 40° on both sides) | C02-F19 |
| C02-P007 | Worked | Ranking by shape factors | Lift 20 mm in 120° at 200 rev/min, four laws | h/T 0.200 m/s, h/T² 2.00 m/s². Largest v: UV 0.200 < SHM 0.314 < UAR = CYC 0.400 m/s. Largest a: UAR 8.00 < SHM 9.87 < CYC 12.6 m/s²; UV zero inside, not finite at the ends. No jump in v or a: cycloidal only | C02-F20 |
| C02-P008 | Practice | As C02-P007 | Lift 12 mm in 60° at 500 rev/min, four laws; then at 250 rev/min | h/T 0.600 m/s, h/T² 30.0 m/s². Largest v: UV 0.600, SHM 0.942, UAR and CYC 1.20 m/s. Largest a: UAR 120 < SHM 148 < CYC 188 m/s²; at 250 rev/min each a is a quarter (cycloidal 47.1 m/s²) | C02-F21 |

**C02-P001 (worked)** (ch04 L47, L48; c02 L147 to L149). Known: h = 30 mm, β = 150°, SHM rise, N = 240 rev/min. Unknown: ω, T, s, v, a at 50°, largest v and a. Diagram: the stroke with u marked.

1. Cam speed: ω = 2π × 240/60 = 25.1327 rad/s.
2. Stroke angle in radians: 150° = 2.61799 rad. Stroke time T = β/ω = 2.61799/25.1327 = 0.104167 s.
3. Scales: h/T = 0.030/0.104167 = 0.2880 m/s; h/T² = 2.7648 m/s².
4. Fraction done at 50°: u = 50/150 = 1/3; πu = 60°.
5. s = h(1 − cos 60°)/2 = 30 × 0.25 = 7.50 mm.
6. v = (h/T)(π/2) sin 60° = 0.2880 × 1.36035 = 0.392 m/s, upward.
7. a = (h/T²)(π²/2) cos 60° = 2.7648 × 2.46740 = 6.82 m/s², upward (speeding up).
8. Largest v at u = 1/2 (75°): 0.2880 × π/2 = 0.452 m/s. Largest a at the ends: 2.7648 × π²/2 = 13.6 m/s².
9. Interpretation: the largest acceleration is at the very start and end, which is exactly where it jumps from or to zero.

**C02-P002 (worked)** (ch04 L49 to L52; c02 L150 to L155). Known: h = 36 mm, β = 90°, UAR rise, ω = 15 rad/s (143 rev/min).

1. T = (π/2)/15 = 0.10472 s; h/T = 0.34377 m/s; h/T² = 3.28281 m/s².
2. At 30°, u = 1/3 (first half): f = 2u² = 2/9, s = 36 × 2/9 = 8.00 mm; f′ = 4u = 4/3, v = 0.34377 × 4/3 = 0.458 m/s; f″ = +4, a = +13.1 m/s².
3. At 60°, u = 2/3 (second half): f = 1 − 2(1/3)² = 7/9, s = 28.00 mm; f′ = 4(1 − u) = 4/3, v = 0.458 m/s; f″ = −4, a = −13.1 m/s².
4. Largest v at u = 1/2 (45°): 2 × 0.34377 = 0.688 m/s. There the acceleration jumps from +13.1 to −13.1 m/s², a step of −26.3 m/s² (c02 L153, L154).
5. Interpretation: the same speed at 30° and 60°, but the follower is speeding up at one and slowing down at the other.

**C02-P003 (practice).** Cycloidal rise of 25 mm in 100° at 300 rev/min. Find ω, T, and at 25° s, v and a; the largest velocity, acceleration and jerk.
Hints: "u = 25/100." "f′ = 1 − cos 2πu and f″ = 2π sin 2πu." "The largest jerk is at the ends: (h/T³) × 4π²."
Solution (ch04 L53, L54; c02 L156 to L159): ω = 31.4159 rad/s; T = 1.74533/31.4159 = 0.0555556 s; h/T = 0.450, h/T² = 8.10, h/T³ = 145.8. u = 0.25: f = 0.25 − 1/(2π) = 0.0908451, s = 2.27 mm; f′ = 1, v = 0.450 m/s; f″ = 2π, a = 50.9 m/s², the largest. Largest v 2 × 0.450 = 0.900 m/s at 50°; largest jerk 4π² × 145.8 = 5756 m/s³ (5760 to 3 s.f.).
Feedback: v = 0.900 at 25°: "That is the value half way, at 50°; at 25° f′ = 1." a = 0 at 25°: "That is at 50°; at 25° the acceleration is at its largest."

**C02-P004 (practice).** Lift 16 mm, cam at 12 rad/s; rise 90° SHM, dwell 45°, return 135° UAR, dwell 90°. Find the stroke times; s, v, a at 60°, 120°, 180° and 240°; the largest v and a on each stroke.
Hints: "The return starts at 90 + 45 = 135°." "At 180° the return is a third done: u = 45/135." "On the return s = h(1 − f), and v and a change sign."
Solution (ch04 L55 to L60; c02 L160 to L166): rise T = (π/2)/12 = 0.1309 s; return 0.1963 s; turn 0.524 s. At 60°: u = 2/3, s = 16(1 − cos 120°)/2 = 12.00 mm, v = +0.166 m/s, a = −2.30 m/s². At 120°: top dwell, 16.00 mm, at rest. At 180°: u = 1/3, f = 2/9, s = 16(1 − 2/9) = 12.44 mm, v = −(16 mm/0.1963 s) × 4/3 = −0.109 m/s, a = −(h/T²) × 4 = −1.66 m/s² (speeding up downward). At 240°: u = 7/9, f = 1 − 2(2/9)² = 0.90123, s = 1.58 mm, v = −0.0724 m/s, a = +1.66 m/s² (slowing down). Peaks: rise 0.192 m/s and 4.61 m/s²; return 0.163 m/s at 202.5° and 1.66 m/s².
Feedback: "+0.109 at 180°": "On the way back down the velocity is negative." "a = +1.66 at 180°": "In the first half of the return the follower speeds up downward, so the acceleration is downward too."

**C02-P005 (worked)** (c02 L76 to L84, L167 to L175). Known: the preset at 200 rev/min. Unknown: every join, its class and its steps; then the same for cycloidal on both strokes.

1. Joins: 0° (bottom dwell to rise), 120° (rise to top dwell), 180° (top dwell to return), 270° (return to bottom dwell).
2. Rise scale h/T² = 2.00 m/s²; SHM end values f″ = ±π²/2, so the acceleration just inside the rise is +9.87 m/s² at its start and −9.87 at its end.
3. At 0°: 0 before, +9.87 after: a jump of +9.87 m/s². At 120°: −9.87 before, 0 after: a jump of +9.87 m/s².
4. Return scale h/T² = 3.56 m/s² (T = 0.0750 s); on a return the signs reverse: −17.5 just after 180°, +17.5 just before 270°. Jumps −17.5 m/s² at 180° and −17.5 m/s² at 270°.
5. Velocity: f′ = 0 at both ends of an SHM stroke, so the velocity never jumps. The class of all four joins is "acceleration jumps": the jerk is not a finite number at 0°, 120°, 180° and 270°.
6. Cycloidal on both strokes: f′ = f″ = 0 at both ends, so neither velocity nor acceleration jumps. f‴ = 4π² at both ends: jerk just inside the rise (h/T³) × 4π² = +790 m/s³, inside the return −(h/T³) × 4π² = −1870 m/s³. Jumps +790 at 0°, −790 at 120°, −1870 at 180°, +1870 m/s³ at 270°, each a finite number.
7. Interpretation: the cycloidal law removes every jump that makes something not finite; it does not remove the jump in jerk.

**C02-P006 (practice).** Lift 12 mm at 20 rad/s; rise 80° UAR, then straight into a cycloidal return of 120° (no dwell at the top), then a dwell of 160°. List the joins, say what jumps at each, and give the jumps.
Hints: "Uniform acceleration and retardation has a join half way, at 40°." "At 80° compare the end of the rise with the start of the return." "Cycloidal starts and ends with zero velocity and acceleration."
Solution (c02 L176 to L184): rise h/T² with T = 1.39626/20 = 0.0698 s: 4h/T² = 9.85 m/s². 0°: acceleration 0 → +9.85 (jump +9.85; jerk not finite). 40°: +9.85 → −9.85 (jump −19.7; jerk not finite); velocity 0.344 m/s on both sides. 80°: −9.85 → 0 (jump +9.85; jerk not finite); velocity 0 on both sides. 200°: acceleration 0 on both sides; jerk −413 → 0, a finite jump of +413 m/s³. The velocity never jumps.
Feedback: "Nothing at 80°": "The rise ends with an acceleration of −9.85 m/s², and the cycloidal return starts with 0: that is a jump."

**C02-P007 (worked)** (ch04 L26, L28 to L31; c02 L185 to L189). Known: lift 20 mm in 120° at 200 rev/min. Unknown: the order of the four laws by largest velocity and by largest acceleration.

1. T = 0.100 s, so h/T = 0.200 m/s and h/T² = 2.00 m/s².
2. Largest velocity = 0.200 × (1, π/2, 2, 2): UV 0.200, SHM 0.314, UAR 0.400, CYC 0.400 m/s.
3. Largest acceleration = 2.00 × (0, π²/2, 4, 2π): UAR 8.00, SHM 9.87, CYC 12.6 m/s². UV is zero inside the rise but not a finite number at its ends, so it does not belong in the order at all.
4. Jumps (2.5): UV velocity; SHM and UAR acceleration; CYC neither.
5. Interpretation: there is no law that is best at everything; at twice the speed every acceleration would be four times as large, and the order would not change.

**C02-P008 (practice).** Lift 12 mm in 60° at 500 rev/min. Rank the four laws by largest velocity and by largest acceleration, and give the largest cycloidal acceleration at 250 rev/min.
Hint: "Work out h/T and h/T² once; each law only multiplies them by its shape factor."
Solution (c02 L190 to L195): T = 0.0200 s, h/T = 0.600 m/s, h/T² = 30.0 m/s². Velocity: UV 0.600, SHM 0.942, UAR = CYC 1.20 m/s. Acceleration: UAR 120, SHM 148, CYC 188 m/s² (UV not finite at the ends). At 250 rev/min, half the speed, every acceleration is a quarter: cycloidal 47.1 m/s².
Feedback: "94.2 at 250 rev/min": "Half the speed gives a quarter of the acceleration, not a half."

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one question at a time; free retry; no answer shown first; hints on request (two rungs); feedback per item for the common slip (master L1, U8). No generated or seeded cases: the items are fixed; rotation of parameter sets is left to faculty (FC-5). Every slip named in the feedback column was computed and confirmed to fall outside the answer rule (c02 L197 to L238).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Hints | Feedback on the common slips |
|---|---|---|---|---|---|---|
| C02-P101 | LO1 | Read a drawn diagram (unseen), three boxes | The drawn diagram (accessible text): "The follower rises 24 mm over the first 150° of cam turn, stays up for 30°, comes back over 120° and rests for the last 60°. The cam turns at 180 rev/min. (a) How long does the rise take? (b) How long does the return take? (c) At what cam angle is the follower back at its lowest?" | 0.139 s; 0.111 s; 300° (c02 L198 to L201) | 1: "One turn at 180 rev/min takes 60/180 = 0.333 s." 2: "The rise is 150/360 of a turn." | 0.0278 s: "That is the 30° dwell." 0.333 s: "That is the whole turn." 180°: "That is where the return starts; it ends 120° later." |
| C02-P102 | LO1 | Calculate, two boxes | "A rise must take 0.050 s and is to fill 90° of cam turn. (a) At what speed must the cam turn, in rev/min? (b) How long does the 45° dwell that follows last?" | 300 rev/min; 0.025 s (c02 L202 to L204) | 1: "90° is a quarter turn, so a whole turn takes four times 0.050 s." 2: "Revolutions per minute = 60 / (time for one turn)." | 31.4: "That is in rad/s; the box asks for rev/min." 1200: "That is four times too large: one turn takes 4 × 0.050 = 0.200 s." 0.050 s for the dwell: "The dwell is half as long as the rise in angle, so it takes half the time." |
| C02-P103 | LO2 | Calculate, three signed boxes | "A follower comes back down 22 mm with simple harmonic motion while the cam turns from 200° to 300°, at 150 rev/min. At a cam angle of 240°, give its displacement, velocity and acceleration (up is positive)." | s 14.40 mm; v −0.296 m/s; a −2.72 m/s² (c02 L205 to L209) | 1: "u = (240 − 200)/100 = 0.4; on a return s = h(1 − f(u))." 2: "T = (100° in radians)/ω; v = −(h/T)(π/2) sin πu." | 7.60 mm: "That uses the rise formula h f(u); on a return the follower comes down from h." +0.296: "On the way down the velocity is negative." +2.72: "Before half way down the follower is speeding up downward, so the acceleration is negative." −0.00516 for v: "Convert the stroke angle to radians before dividing." |
| C02-P104 | LO2 | Calculate, four boxes | "A follower rises 28 mm with uniform acceleration and retardation while the cam turns 140°, at 250 rev/min. Give (a) the largest velocity, (b) the cam angle where it happens, (c) the size of the acceleration, (d) the displacement at 105°." | 0.600 m/s; 70°; 12.9 m/s²; 24.50 mm (c02 L210 to L215) | 1: "T = (140° in radians)/ω = 0.0933 s." 2: "Largest velocity 2h/T at half way; acceleration 4h/T² throughout." | 0.300: "That is h/T, the uniform-velocity value; this law peaks at twice it." 6.43: "The acceleration is 4h/T², not 2h/T²." 31.5 mm: "105° is in the second half: use 1 − 2(1 − u)²." 140°: "The velocity is largest half way through the rise, not at its end." |
| C02-P105 | LO3 | Choose all that apply, then one box | "Program: lift 18 mm; cycloidal rise from 0° to 100°; dwell to 160°; simple harmonic return from 160° to 280°; dwell to 360°; 240 rev/min. (a) At which of these cam angles is the jerk not a finite number: 0°, 50°, 100°, 160°, 220°, 280°? (b) How big is the jump in acceleration at 160° (size, no sign)?" | (a) 160° and 280° only; (b) 12.8 m/s² (c02 L216 to L223) | 1: "The jerk is not finite only where the acceleration jumps." 2: "Cycloidal starts and ends with zero acceleration; simple harmonic does not." | 0° or 100° chosen: "The cycloidal rise starts and ends with zero acceleration; its jerk jumps there but stays a number." 50° or 220° chosen: "Inside a stroke nothing jumps." 23.5 for (b): "That is the largest acceleration of the cycloidal rise; the jump at 160° is where the simple harmonic return starts." |
| C02-P106 | LO3 | One box, then choose one | "After a dwell, a follower rises 20 mm at uniform velocity while the cam turns 60°, at 150 rev/min. (a) By how much does its velocity jump as the rise starts? (b) Which is right about its acceleration at that instant? (A) Very large but finite. (B) Not a finite number, because the velocity changes in no time at all. (C) Zero, because the velocity is constant on the rise. (D) The same as the jerk." | (a) 0.300 m/s; (b) (B) (c02 L224 to L227) | 1: "T = (60° in radians)/ω; v = h/T." 2: "How long does the change from 0 to v take?" | 0.00524 for (a): "Convert 60° to radians before dividing." (A): "However large a number you pick, a change in no time at all is larger." (C): "Inside the rise, yes; at the instant it starts, the velocity is changing from 0." (D): "If the acceleration is not finite, the jerk is not finite either; they are not the same quantity." |
| C02-P107 | LO4 | Order, one box, choose one | "A follower must rise 15 mm while the cam turns 75°, at 400 rev/min. (a) Put simple harmonic, uniform acceleration and retardation, and cycloidal in order of largest acceleration, smallest first. (b) Give the cycloidal value. (c) Which of the three has no jump in acceleration where it meets the dwells? (d) Where would uniform velocity go?" | (a) UAR, SHM, CYC; (b) 96.5 m/s²; (c) cycloidal; (d) nowhere: its acceleration is not a finite number at the ends (c02 L228 to L233) | 1: "Compare the shape factors 4, π²/2 and 2π." 2: "h/T² = 15.36 m/s² here." | SHM first: "π²/2 = 4.93 is larger than 4." 75.8 for (b): "That is simple harmonic." 61.4: "That is uniform acceleration and retardation." "First" for (d): "Its acceleration is zero inside the stroke but not a finite number at the ends." |
| C02-P108 | LO4 | Calculate, three boxes, choose one | "Same lift, 20 mm, same cam speed, 300 rev/min. Design A: simple harmonic rise over 90°. Design B: cycloidal rise over 120° (the dwell after it is 30° shorter). (a) Largest acceleration of A. (b) Largest acceleration of B. (c) Which needs less? (d) The cam is then run at 450 rev/min: B's largest acceleration?" | 39.5 m/s²; 28.3 m/s²; B; 63.6 m/s² (c02 L234 to L237) | 1: "T = β/ω for each design." 2: "Acceleration grows with the square of the speed: (450/300)² = 2.25." | A for (c): "Cycloidal has the larger shape factor, but over 120° its T is longer, and a depends on 1/T²." 42.4 for (d): "Speed × 1.5 gives acceleration × 2.25, not × 1.5." 50.3 for (b): "That is cycloidal over 90°." |

Item text is draft `[New]` with no faculty review. Learner screens show the objective in words, not these IDs (master U8). Model-dependent items do not need the current lab case: each states its own case and opens it in the lab on request (master U8).

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer in the unit printed beside the field. Proposed `[New]`, pending FC-7: rtol = 0.01 for every quantity except angles (rtol 0), and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| displacement | 0.02 mm | time | 0.0002 s |
| velocity | 0.002 m/s | cam speed | 0.5 rev/min (0.05 rad/s) |
| acceleration (and a jump in it) | 0.02 m/s² | cam angle | 0.5° (rtol 0) |
| jerk (and a jump in it) | 1 m/s³ | | |

One percent accepts three-figure rounding and π = 3.14, and rejects every slip of 3.5 (c02 L238); the shape factors of the laws differ by more than 20 percent, so no wrong law is accepted. This is tighter than plan CG3's 2 percent, for the reason C01 gives (C01 finding C01-R6), and looser than C01's 0.5 percent because C02 answers pass through up to three rounded intermediate values (ω, T, a trigonometric value). A signed field takes the sign (P103, P004). Choices are marked on the exact set. The printed answer is always accepted. These learner tolerances are separate from the model tolerance of 2.9.

### 3.7 Recap (route `summary`)

| Item | Content |
|---|---|
| Program | Rise, dwell, return, dwell; the angles add to 360°; displacement measured up from the lowest position |
| Speed and time | ω = 2πN/60; t = θ/ω; T = β/ω; v = ω s′, a = ω² s″, j = ω³ s‴ |
| One stroke | u = (θ − θ0)/β; rise s = h f(u), return s = h(1 − f(u)); v = (h/T) f′, a = (h/T²) f″, j = (h/T³) f‴, signs reversed on a return |
| The four laws | UV f = u; SHM f = (1 − cos πu)/2; UAR f = 2u², then 1 − 2(1 − u)²; CYC f = u − sin(2πu)/(2π) |
| Shape factors (largest f′, f″) | UV 1, 0; SHM π/2, π²/2; UAR 2, 4; CYC 2, 2π |
| Jumps where a stroke meets a dwell | UV velocity (acceleration not finite); SHM acceleration (jerk not finite); UAR acceleration at both ends and half way; CYC only the jerk, by a finite amount |
| Take-away (draft) | "Judge a law by its velocity, its acceleration and its jumps, not by its displacement curve. Speed multiplies the acceleration by its square; a longer stroke angle divides it by the square." |
| Limitations | Perfect follower, always in contact; one steady cam speed; no forces, springs or wear |
| Misconceptions corrected | (a) to (g) of 1.3, one line each |
| Glossary | The terms of plan 4.3 used in C02, plain word first |
| Next | C03 Translating cam profiles (shown with its real status; not labelled available unless it is, master U8) |

A printable sheet holds this table (master E2, U8).

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7). Only differences and content details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern plot-first (master U2): primary slot the motion diagram, secondary the cam and follower. Activity row (three names), instruction, stage (cam left, diagram right at a main width of 900 px or more; stacked, diagram first, below 900 px), observation, five controls (V2). Mobile order: instruction, diagram, cam, observation, controls, More. Essential controls: the cam handle, Play/Pause, Reset this, the action or choice, More, Next. Advanced (in More): step buttons, exact angle field, time scale, tables, equations, jerk plot, "Change the program" |
| Parameter schema | 2.6. No numeric field on entry. "Change the program" (More) shows lift, rise angle, top dwell, return angle (whole numbers), the bottom dwell as a computed read-only value, the two law choices, and cam speed with a unit switch (rev/min, rad/s); commit on Enter or blur recomputes (master U4); the sentences of 2.8 for invalid drafts. Hidden effective values (all keys of 2.6) are listed in More and in the export |
| Cam and follower drawing | The follower drawn on its line at height s(θ) from the query; the cam drawn per finding C02-R10 (a labelled fixed illustration of the chapter cam, made from C03's reference output as C03 SSOT 2.10 item 5 proposes, with no runtime edge to C03, turned to θ; for any other program, the follower alone with a "cam shape: see Translating cam profiles" note). The drawing shows only what the model returns at the cursor (master U7, no second solver) |
| Visualisation policy (U7) | Experiment `2d-only`: the topic is motion along one line and its graphs (plan CV1; starter proposal). No 3D dependency or asset. No Plant visit (CD-8) |
| Motion diagram | One quantity at a time (CP1): s, v, a or j (j in More), against θ from 0° to 360°, ticked every 30°, segments named above the axis (CP2); a second axis in seconds in More. **Fixed ranges for every case of activities 1 to 3** (revising CP3, finding C02-R3): s 0 to 25 mm; v −0.5 to +0.5 m/s; a −20 to +20 m/s²; j −1000 to +1000 m/s³. The largest values those cases reach: v 0.400 (rise) and −0.419 m/s (return); a 12.6 (rise) and ±17.5 m/s² (return); finite j 790 (rise) and 735 m/s³ (return) (c02 L97 to L138). In "Change the program" each range is the case's largest finite magnitude over the turn rounded up to 1, 2 or 5 times a power of ten, symmetric about zero for v, a and j, fixed while the case is unchanged. Jumps: two end dots joined by a dotted vertical line; the filled dot is the value on the segment that starts there (CP4). Not finite: an arrow leaving the plot with the words "not finite", no number. No line is drawn across a join. Peaks marked with a small dot at the closed-form angle (CP5). Activity 2's other laws are not drawn at once (one law, one curve), except in More, where the four rises can be shown together in their line patterns (CP7) |
| Table | In More: every 30°, every join (two rows) and every peak angle; columns θ, t, s, v, a, j with units; "Not defined here" for a quantity that is not finite; exact values from the model (master U5) |
| Playback | Physical speed is the declared ω; display speed is separate (master U4). Play turns the cam at one turn in 6 s on screen (20 times slower than 200 rev/min), with the badge "Slowed down 20 times"; model time is computed from the clock divided by the factor, never accumulated per frame. The cursor wraps at 360° to 0°. Drag to turn; arrow keys 5°, Page Up and Page Down 30°, step buttons 1°; any key, step or Play move that would pass a join stops on it once, so the join sentences of 2.8 are reached; a drag released within 0.5° of a join snaps to it. Entry paused at θ = 0 (X8). Hidden tab or section change pauses (master U4). Reduced motion: no transitions; playback stays learner-controlled |
| Construction | None: C02 has no graphical construction objective (master L3 not applicable; finding C02-R13) |
| Compare, feedback, saved observation | Activity 2 compares laws one after the other on the same fixed axes; the changed input (the rise law) is named in the caption (master U5). Observations follow X6 (progress after the action) and X7 (no score); a learner note may be saved with the run (master E1) |
| Invalid and recovery | Sentences of 2.8; previous result labelled "previous" and export disabled until a valid commit (master U4); Reset this always visible (X4) |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "C02"; `modelId` "c02-motion-program"; `modelVersion`; `schemaVersion` 1; `contentVersion`; `conventionId` "C-xy-ccw-v1"; `parametersSI` (every key of 2.6, including the bottom dwell and the speed in rad/s); `solverConfig` `{ method: "closed form" }`; `assumptions` (the list of 2.1 row Assumptions); `runId` (SHA-256 of the canonical snapshot, master S2); `status` (`valid` or `event-limited`); `outputs` (every run output of 2.7: segments, turn time, stroke peaks with their angles, joins with one-sided values, steps and class, events); `sampling` (coordinate "theta", unit "rad", the rule of 2.9: whole degrees 0 to 360 inclusive, joins as before and after rows, peak angles); `cursor` (θ and every query output there, each with its status and reason); `observation` (learner text, if any, kept apart from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV** (the sample table, one row per sample; a join gives two rows): headers `row,theta_deg,theta_rad,t_s,segment,u,side,s_m,v_m_per_s,a_m_per_s2,j_m_per_s3,a_status,j_status,reason`. `side` is `before`, `after` or empty; `u` is empty in a dwell; a quantity that is not finite has an empty value cell, status `singular` and the reason of 2.7. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, −, @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. The JSON record is the metadata companion. Values come from the model, never from the page (master E2).

**Print record:** objective, the program and speed, the diagram at the cursor, the learner's observation, results (stroke times, peaks, joins and their classes), assumptions (C02-C7), conclusion (the activity's observation sentence).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (master E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the two reference scripts, never from an application model (master S4). Lengths in mm, angles in degrees and speeds in rev/min only for reading; the model takes SI. Tolerance: 2.9. Full-precision values are in c02 output at the lines cited; the chapter output's printed digits are cited where it holds the value (all 120 agree, c02 L313). Unless stated, the case is the preset: lift 20 mm; rise 120° SHM, dwell 60°, return 90° SHM, dwell 90°; 200 rev/min.

| ID | Effective inputs and query | Expected outputs or status | Source (line) and independent method | Purpose |
|---|---|---|---|---|
| C02-F0 | Starter hand-check: SHM, h 0.02 m, β = π, ω 10 rad/s, at u = 0.5 (rise π, return π, no dwells) | s = 0.01 m (0.009999999999999998), v = 0.1 m/s, a = 0 (computed 6.1e-17, inside atol), j = −10 m/s³ | ch04 L5; c02 L257 to L259 (A and B1 agree) | Starter check kept; executed 22 December 2026, correct (finding C02-R11 on its formula) |
| C02-F1 | The five unit laws at u = 0, 1/4, 1/2, 3/4, 1 | The values of c02 L4 to L29, for example SHM at 1/4: 0.1464466094067262, 1.1107207345395915, 3.4894320998194397, −10.962374249993157 | c02 L4 to L29 (A against B1, 3.9e-31, c02 L294) | Law formulas |
| C02-F2 | UAR at u = 1/2, before and after | before 0.5, 2, +4, 0; after 0.5, 2, −4, 0 | c02 L30 | Inner join |
| C02-F3 | End values of the five laws | The table of 2.3 | c02 L31 to L36 (B1 at 1e-12 inside, 3.6e-10) | Join classes |
| C02-F4 | Shape factors and their u | The table of 2.3 | ch04 L13 to L23; c02 L37 to L43 (search, 6.0e-12) | Peaks |
| C02-F5 | Symmetry f(u) + f(1 − u) = 1, f′ even, f″ odd about 1/2, 101 points | Largest departure 1.33e-15 or less | c02 L44 to L49 | Property |
| C02-F6 | Preset times | ω 20.94395102393195 rad/s; turn 0.30000000000000004 s; rise 0.1 s; top dwell 0.05 s; return 0.07500000000000001 s; bottom dwell 0.07500000000000001 s; rise h/T 0.19999999999999998, h/T² 1.9999999999999996, h/T³ 19.999999999999996; return 0.2666666666666666, 3.5555555555555545, 47.40740740740738 | ch04 L26, L44; c02 L52 to L58 | LO1 |
| C02-F7 | Preset, θ every 30° and 52.5°, 225° | c02 L60 to L75; for example 30°: s 2.9289321881345245 mm, v 0.22214414690791828, a 6.9788641996388785, j −219.24748499986313; 225°: s 10 mm, v −0.41887902047863906, a 0, j 734.9635953848842 | ch04 L35; c02 L59 to L75 (A against B1 in angle and time) | Ordinary values, return signs |
| C02-F8 | Preset joins | 0°: a 0 → 9.869604401089358 (step +9.8696…); 120°: −9.8696… → 0 (+9.8696…); 180°: 0 → −17.54596337971441 (−17.546…); 270°: 17.546… → 0 (−17.546…); v never steps; all four `acceleration-step`; run `event-limited` | c02 L76 to L84 (exact end values A against one-sided B1) | Joins, event-limited status |
| C02-F9 | Preset stroke peaks | Rise v 0.3141592653589793, a 9.869604401089356, j 310.0627668029981; return v 0.41887902047863906, a 17.54596337971441, j 734.9635953848841 | ch04 L29, L44; c02 L85 to L87, L260 | Peaks |
| C02-F10 | Preset at 400 rev/min, θ = 30° | s unchanged; v × 2, a × 4, j × 8 exactly | c02 L88, L89 | Speed scaling (misconception e) |
| C02-F11 | Preset, 1° sampling | Largest line error s 0.00152281646843333 mm, v 6.378758706654386e-05 m/s, a 0.002671928198918039 m/s², j 0.11192146667531233 m/s³ | c02 L90 to L94 | Sampling bound (2.9) |
| C02-F12 | Preset with each law on the rise (return SHM): UV, SHM, UAR, CYC, P345 | Rise peaks, values at 30°, 60°, 90°, and joins as c02 L97 to L138; for example CYC rise peaks 0.39999999999999997, 12.56637061435917, 789.5683520871485; CYC joins at 0° and 120° `jerk-step` ±789.5683520871486; UAR at 60° before +8, after −8 (step −16); UV at 0° `velocity-step` +0.2 | ch04 L28 to L42; c02 L96 to L138 | Activities 2 and 3 |
| C02-F13 | The chapter program with each law on **both** strokes, return peaks | UAR and CYC v 0.5333333333333332; CYC a 22.340214425527414, j 1871.5694271695368; P345 a 20.52800957118669, j 2844.444444444443 | c02 L139 to L144 | Plot ranges for "Change the program" (finding C02-R3) |
| C02-F14 | C02-P001: SHM rise 30 mm in 150° at 240 rev/min (top dwell 30, return 90 SHM, dwell 90); θ = 50° | ω 25.132741228718345; T 0.10416666666666667; s 7.499999999999998 mm; v 0.391780662674591; a 6.821870562032965; peaks 0.45238934211693016, 13.643741124065928 | ch04 L47, L48; c02 L147 to L149 | Worked case |
| C02-F15 | C02-P002: UAR rise 36 mm in 90° at 15 rad/s (dwell 90, return 90 UAR, dwell 90); θ = 30°, 60°, 45° both sides | T 0.10471975511965977; 30°: 8 mm, 0.4583662361046586, +13.131225400046977; 60°: 28 mm, 0.45836623610465865, −13.131225400046977; 45°: v 0.6875493541569879, a +13.13… before and −13.13… after | ch04 L49 to L52; c02 L150 to L155 | Worked case |
| C02-F16 | C02-P003: cycloidal rise 25 mm in 100° at 300 rev/min (dwell 80, return 100 CYC, dwell 80); θ = 25°, 50° | ω 31.41592653589793; T 0.05555555555555556; 25°: s 2.271126422702616 mm, v 0.44999999999999996, a 50.893800988154645; 50°: v 0.9; peak j 5755.953286715312 | ch04 L53, L54; c02 L156 to L159 | Practice case |
| C02-F17 | C02-P004: lift 16 mm at 12 rad/s; 90 SHM, 45, 135 UAR, 90; θ = 60°, 120°, 180°, 240° | Times 0.1308996938995747, 0.06544984694978735, 0.19634954084936207, 0.1308996938995747; values as c02 L162 to L165; peaks rise 0.192, 4.608; return 0.16297466172610084, 1.660046272796062 | ch04 L55 to L60; c02 L160 to L166 | Practice case, return signs |
| C02-F18 | C02-P005: preset joins; then CYC on both strokes | As C02-F8; CYC: jerk steps +789.5683520871486, −789.5683520871486, −1871.569427169537, +1871.569427169537; all `jerk-step`; run `valid` | c02 L167 to L175 | Worked case; misconception (g) |
| C02-F19 | C02-P006: lift 12 mm at 20 rad/s; rise 80 UAR, top dwell 0, return 120 CYC, dwell 160 | Joins 0°, 40°, 80° `acceleration-step` with steps +9.848419050035233, −19.696838100070465, +9.848419050035233; 200° `jerk-step` +412.5296124941931; v at 40° 0.3437746770784939 both sides | c02 L176 to L184 | Practice case; stroke meeting a stroke |
| C02-F20 | C02-P007: four laws, lift 20 mm in 120° at 200 rev/min | As C02-F12 rise peaks | ch04 L28 to L31; c02 L185 to L189 | Worked case |
| C02-F21 | C02-P008: four laws, lift 12 mm in 60° at 500 rev/min | T 0.02; v 0.6, 0.9424777960769379, 1.2, 1.2; a 0, 148.04406601634037, 120, 188.49555921538757; cycloidal at 250 rev/min 47.12388980384689 | c02 L190 to L195 | Practice case |
| C02-F22 | C02-P101: lift 24 mm; 150, 30, 120, 60; 180 rev/min | Rise 0.1388888888888889 s; return 0.1111111111111111 s; lowest again at 300° | c02 L198 to L201 | Item answer |
| C02-F23 | C02-P102 | ω 31.41592653589793 rad/s = 300 rev/min; dwell 0.025 s | c02 L202 to L204 | Item answer |
| C02-F24 | C02-P103: lift 22 mm; 120 CYC, 80, 100 SHM, 60; 150 rev/min; θ = 240° | s 14.399186938124418 mm; v −0.2957953843094141; a −2.7174390595356974; return peaks 0.3110176727053895, 8.793817521370618 | c02 L205 to L209 | Item answer, return signs |
| C02-F25 | C02-P104: lift 28 mm; 140 UAR, 40, 140 UAR, 40; 250 rev/min; θ = 105° | T 0.09333333333333334; peak v 0.6 at 70°; a 12.857142857142856; s(105°) 24.500000000000004 mm; v 0.3 | c02 L210 to L215 | Item answer |
| C02-F26 | C02-P105: lift 18 mm; 100 CYC, 60, 120 SHM, 80; 240 rev/min | Joins 0°, 100° `jerk-step` (±2121.874619614733); 160°, 280° `acceleration-step` (−12.79100730381181 each); 50°, 220° not joins | c02 L216 to L223 | Item answer |
| C02-F27 | C02-P106: lift 20 mm; 60 UV, 120, 120 SHM, 60; 150 rev/min | Joins 0° and 60° `velocity-step`, +0.30000000000000004 and −0.30000000000000004 m/s; a and j `singular` there | c02 L224 to L227 | Item answer |
| C02-F28 | C02-P107: lift 15 mm in 75° at 400 rev/min, four laws | T 0.03125000000000001; a UAR 61.43999999999997, SHM 75.79856180036624, CYC 96.5097263182784 | c02 L228 to L233 | Item answer |
| C02-F29 | C02-P108: lift 20 mm, 300 rev/min; SHM 90° and CYC 120° | 39.478417604357425; 28.27433388230814; at 450 rev/min 63.61725123519332 | c02 L234 to L237 | Item answer |
| C02-F30 | Rise 90 CYC, dwell 90, return 90 CYC, dwell 90, 20 rad/s; θ and θ + 180°, 91 angles | s_r = h − s, v_r = −v, a_r = −a; largest departure 1.14e-14 | c02 L241 | Property: a return is the rise turned over |
| C02-F31 | SHM 180 up, 180 down, no dwells, lift 20 mm; against C01's flat face on R 40, q 10 mm | Identical displacement (largest difference 6.9e-18 m, 73 angles); joins at 0° and 180° `smooth` | c02 L242 to L244 | Property; link to C01 |
| C02-F32 | SHM 120 into SHM 120 (no top dwell); SHM 120 into SHM 90; UV 120 into UV 90; 200 rev/min | `smooth`; `acceleration-step` −7.6763589786250535; `velocity-step` −0.4666666666666667 | c02 L245 to L247 | Stroke meeting a stroke |
| C02-F33 | Rise 180 CYC, dwell 60, return 120 SHM, no bottom dwell, 200 rev/min | At the seam 0°: a 9.869604401089354 before, 0 after; `acceleration-step` | c02 L248 | Seam as a join |
| C02-F34 | Preset at θ = 0 and θ = 2π | Identical outputs (the after-values at 0) | c02 L249 | Periodic seam |
| C02-F35 | Preset at each join ± 1e-9 rad | Ordinary one-sided values: for example 0° −1e-9: v 0, a 0; +1e-9: v 4.71238898038469e-10, a 9.869604401089358; no `atJoin` | c02 L250 to L254 | Boundary tests (master S4) |
| C02-F36 | The 21 inputs of c02 L263 to L283 | The codes printed there: `angles-sum` (sum off by 10° and by 2e-9 rad; 5e-10 rad is valid), `rise-range` (9°; 10° valid), `return-range` (341°), `dwell-negative`, `lift-range` (0, 0.1001 m; 0.001 valid), `speed-range` (0, −20.9, 200.5; 200 valid), `unknown-law`, `not-a-number` (NaN, infinity), `unknown-key`, `missing-key`; both dwells zero is valid | c02 L262 to L283 (rules restated in the script) | Invalid and boundary input |
| C02-F37 | Query θ = −0.1, 0, 2π, 2π + 1e-9, 7, NaN | `unsupported` `angle-out-of-range`, valid, valid, `unsupported`, `unsupported`, `unsupported` | c02 L284 to L289 | Query domain |
| C02-F39 | Preset, `shape` outputs at 30°, 60°, 200°, 225° | s/h, s′/h, s″/h, s‴/h as printed; equal to the unit law divided by βⁿ (difference under 1e-12); independent of the lift (difference 1.8e-15 between 20 and 50 mm) | c02 L315 to L321 (program against unit law) | Output `shape` (C02-Q3) |
| C02-F38 | Domain extremes: lift 20 mm, rise 10 SHM, return 340 UV, 0.1 rad/s; lift 100 mm, rise 340 CYC, top dwell 10, return 10 P345, 200 rad/s | Valid; rise a 0.03240000000000001 m/s², return v 0.00033703399713577834 m/s; return a 758131.651950679 m/s², finite j 9028365543.092163 m/s³ | c02 L290, L291 (both methods agree at these extremes) | Domain corners |

Coverage of the template's categories: ordinary and source-style C02-F7, C02-F14 to C02-F29 (new numbers, no source); independently derived nominal C02-F0, C02-F1, C02-F6, C02-F9; limit and zero C02-F35, C02-F38, and both dwells zero (C02-F31, C02-F36); invalid cross-field C02-F36 (`angles-sum`, `dwell-negative`); singular and event C02-F8, C02-F12, C02-F18, C02-F19, C02-F26, C02-F27, C02-F32, C02-F33; seam C02-F33, C02-F34; symmetry and property C02-F5, C02-F10, C02-F30, C02-F31; grid convergence: not applicable (closed form), replaced by the sampling bound C02-F11; exact against approximate: not applicable (no approximation); branch: none (one value per θ).

### 5.2 Properties and browser scenarios (for T2/T3; none executed)

Model tests at T2: every fixture of 5.1; property tests over 3600 cam angles and every law pair: s continuous at every join; the class of each join equals the class predicted from the end-value table; v, a, j equal ω, ω², ω³ times s′, s″, s‴; the return mirror (C02-F30) for every law and stroke angle in whole degrees; doubling ω scales v, a, j by 2, 4, 8 exactly; no output is NaN, a fabricated zero or a stale value; a quantity that is not finite is `singular`, never a number. Sentence tests: every number in a sentence of 2.8 and 3.3 equals the model's value formatted by 2.7. Browser scenarios (master Q1, shared tests referenced, not reprinted): first entry paused on the preset with the displacement diagram (X1, X8); activities 1 to 3 to their "explored" state; stepping onto each join stops there and shows its sentence; plot ranges fixed across the four laws; "Change the program" with each invalid sentence of 2.8 and recovery; diagram, table and metrics agree at the cursor; an unseen item and its hints; keyboard-only route; mobile at 320 and 390 px with the stacked stage; save, reload and export reparse (JSON and CSV, including the two rows at a join and the empty cells of a quantity that is not finite).

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.5). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability

| Objective | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C02-C1, C02-C2 | C02-A001 | C02-P001; C02-P004 | C02-P101, C02-P102 | C02-F6, C02-F14, C02-F17, C02-F22, C02-F23 |
| LO2 | C02-C3, C02-C4 | C02-A002 | C02-P001, C02-P002; C02-P003, C02-P004 | C02-P103, C02-P104 | C02-F0 to C02-F4, C02-F7, C02-F9, C02-F14 to C02-F17, C02-F24, C02-F25, C02-F30 |
| LO3 | C02-C5 | C02-A003 | C02-P005; C02-P006 | C02-P105, C02-P106 | C02-F2, C02-F3, C02-F8, C02-F12, C02-F18, C02-F19, C02-F26, C02-F27, C02-F31 to C02-F35 |
| LO4 | C02-C6 | C02-A002 | C02-P007; C02-P008 | C02-P107, C02-P108 | C02-F4, C02-F10, C02-F12, C02-F20, C02-F21, C02-F28, C02-F29 |

Distinct numerical methods and their cases (master L2): speed and stroke time, worked C02-P001, practice C02-P004 (and C02-P003); value at an angle on a rise, worked C02-P001 and C02-P002, practice C02-P003; on a return, practice C02-P004 (its worked counterpart is step 4 of C02-P005 and the signs paragraph of C02-C3; finding C02-R6); peaks, worked C02-P001 and C02-P002, practice C02-P003 and C02-P004; joins, worked C02-P005, practice C02-P006; ranking by shape factors, worked C02-P007, practice C02-P008.

### 5.5 Reconciliation with the other Cams specifications (revision 0.3)

Searched on 24 December 2026: `grep -rn "C02" topics/*/SSOT.md` and `chapters/CH04-cams/MASTER_PLAN.md`. Every request that asks something of C02:

| ID | Request (where) | Decision | Reason or change |
|---|---|---|---|
| C02-Q1 | C03 2.10 item 5 and C03-R9: C02 shows the preset cam as a static, labelled asset made from C03's reference output, with no runtime edge | Adopted | 4 (cam drawing), C02-R10 |
| C02-Q2 | C03 and C05 consume s, s′, s″, the stroke peaks and the joins | No change needed | Already in 2.7 and 2.10 |
| C02-Q3 | C04 2.4 and C04-R4: C02 gains a dimensionless amplitude or a unit-law query for C04's swing (alternative E2) | Adopted as the outputs `shape` to `shapeSlope3` | 2.7, 2.10, fixture C02-F39, c02 L315 to L321. No new input, so the run identity and every existing output are unchanged |
| C02-Q4 | C04 edge E1 (call C02 with a nominal lift of 0.050 m and scale) | Not needed once C02-Q3 exists | E1 still works; C04 decides in its own revision 0.3 |
| C02-Q5 | C05 5.x: law comparisons with uniform velocity not offered with a roller (C05-R13) | Not a C02 matter | C02 offers all five laws; which a follower accepts is its owner's rule |

One wording error was found on re-reading and corrected: activity 2's sentence for uniform velocity said "slowest peak" (now "smallest peak speed"). The reference script gained two blocks after its last (c02 L314 to the end): the `shape` check and every wrong answer named in the lesson's feedback, checked against the rule of 3.6. Lines 1 to 313 are byte-identical to revision 0.2's output, so every citation above stands.

**Findings from the first model (T2 draft, 24 December 2026).** `model.ts` was written from section 2 and checked against all 40 fixtures. No number changed.

| ID | Gap | Settled as |
|---|---|---|
| C02-T1 | The fixtures carried the reference script's phrases for the join classes (`acceleration-steps`, `jerk-steps-by-a-finite-amount`, `smooth-to-third-order`), not the names of 2.5 | `make_fixtures.py` now writes the names of 2.5; the fixtures were regenerated and differ only in these names |
| C02-T2 | C02-F7, C02-F12 and C02-F34 give a jerk at angles that are acceleration-step joins, where 2.7 makes the query's jerk `singular` | The fixture value is the after-side one. The test reads it from `atJoin.after` and checks that the jerk itself is `singular` |
| C02-T3 | 2.9 did not say which 50 points inside a degree C02-F11 samples | The 49 points at k/50, k = 1 to 49 (matches the fixture within the model tolerance) |
| C02-T4 | 2.1 gave the model version as `0.1.0-draft` and 2.10 as `0.1.0` | `0.1.0-draft` |
| C02-T5 | The manifest (master S5) requires `estimatedMinutes` as a positive whole number, and a page prints the figure. 1.1 gave no study time; master L1 asks the Introduction for an estimated effort | `topic.ts` and 1.1 carry 45 minutes `[New]`, a labelled planning estimate that has not been measured. This provisionally reverses the earlier position that no figure is recorded before a student test; master U2's rule against an invented duration concerns the approved duration in the title bar. For the owner to confirm or replace |
| C02-T6 | 3.5 asks C02-P105 (a) as "choose all that apply"; the shared problem card marks numbers and single choices only | One "Finite / Not finite" choice for each of the six cam angles, so the exact set is still what is marked |
| C02-T7 | 3.4 lets the unit of the C02-P006 jump box follow the chosen quantity; a number field has one fixed unit | The label names the three units; the sentence for a left-out join 3 is given on the fields of join 3 |
| C02-T8 | C02-P107 asks for an order of three laws and where uniform velocity would go | (a) is three choices (smallest, middle, largest); (d) offers first, last and nowhere |
| C02-T9 | The shared cards show the hints together on a practice problem and none on an assessment question; the shared Recap asks recall questions that 3.7 does not give, and shows each mistake beside its correction | The topic shows each card’s hints under its drawing, one disclosure for each, on practice problems and on assessment questions (revision 0.4); four recall questions, one for each objective, are built from 3.7; each mistake of the manuscript is paired with the belief it corrects |
| C02-T10 | The shared solved page places each worked example beside a practice problem; a key of a thousand or more would print four figures | Shown in the order C02-P001, P003, P002, P004, P005, P006, P007, P008; the IDs and texts are unchanged. Such a key is rounded to three figures, as 2.7 shows it |
| C02-T11 | 3.3 and section 4 draw the chapter cam turned to the cursor as a fixed illustration, made from C03's reference output | Built (revision 0.4): `assets/chapter-cam.json` is copied by `reference/make_chapter_cam.py` from C03 fixture C03-F40, one point for every whole degree, with no runtime edge to C03. It is turned to the cursor under a roller follower while the lift, the angles and both laws are the chapter’s, at any cam speed; a test holds the roller to the outline within 0.005 mm at every whole degree. For any other program the follower stands alone with the note. The lesson figures keep the dial |
| C02-T12 | Section 4 asks for segment names above the diagram's axis and a second axis in seconds | The shared plot has one axis of numbers: the four parts and their angle ranges are written under the plot, and the times are the sentence in More |
| C02-T13 | Section 4 asks for an arrow leaving the plot where a quantity is not finite | A dashed upright line at the angle and a sentence naming the angles; no number is plotted |
| C02-T14 | Section 4 asks for a unit switch on the cam speed (rev/min, rad/s) | Built (revision 0.4): a choice of rev/min or rad/s for the speed field. In rad/s the field takes 1.1 to 104.7 to one decimal place, the same span as the whole rev/min from 10 to 1000, and the line under it gives the speed in the other unit. Changing only the unit never changes the speed |
| C02-T15 | Section 4 asks for the shape-factor table, the unit-free curves and the four rises plotted together in More | Built (revision 0.4) in the More of activity 2: the shape factors of the four laws of the activity, their curves without units on one plot, and the four rises of the program plotted together, each shown once a velocity or acceleration has been seen or a guess made. The 3-4-5 polynomial row stays in the lesson text |
| C02-T16 | Section 4.1 asks for export (JSON, CSV, printable record), saved learner notes and progress marks | An activity whose action has been done is marked “explored” while the page is open (revision 0.4). Export (JSON, CSV, printable record) and saved learner notes are not built: they need the shared and application work of master E1, left for the qualification stage |
| C02-T17 | 3.7 and the manuscript give a glossary, plain word first; the shared Recap has no place for one, and the shared Overview lists the manifest's objectives | The topic's screen shows the glossary under the Recap and lists the manuscript's plain goals on the Overview |
| C02-T18 | 3.4 and 3.5 say each problem opens its exact case in the lab | Built (revision 0.4): a worked example links to its motion at once; a practice problem after a right answer or once its solution is open, and a question after a right answer, because the lab shows what is asked (R28). C02-P005 has a link for each of its two motions and C02-P108 one for each design. The Experiment shows the motion without the guesses and without “Change the program”; the problems that compare laws (C02-P007, P008, P107) let the law of the rise be changed, and its caption names the laws |
| C02-T19 | The table in More gives two rows at every join. The model's query says the jerk (or the acceleration) is not a number at the instant of a jump | The two rows are the values just before and just after, labelled so; a 0 there is the limit from that side |
| C02-T20 | The law sentences of activity 2 assumed a wait before and after the rise; with no wait the acceleration may not jump, or a cycloidal rise may meet a jump at its ends | The sentence is chosen from the joins of the motion on the page. The other wordings are screen text, not in the manuscript |
| C02-T21 | Working lines and wrong-method values in the written problems (angles in radians, 1 − f, 4 times a value), and a few typed words and figures in lesson.ts ("a tenth of a second", the limits of the answer rule) are not model outputs | Arithmetic and typed text; tests/content.test.ts checks every printed number against the fixtures, but accepts any fixture number anywhere, so it is looser than a check line by line |
| C02-T22 | Run records carry the manifest's model version "0.1.0"; section 2 and model.ts say "0.1.0-draft" | The shared run contract takes the manifest's version. Left as it is for the owner |
| C02-T23 | 3.3: activities 2 and 3 open with an unmarked guess, but More answered it before anything was done (the table of the four laws; with the cycloidal law chosen, the acceleration diagram, the jerk diagram and the tables) | What answers a guess is shown after a guess or after the activity's own action: the tables of activity 2 once a velocity or acceleration has been shown; the cycloidal rise of activity 3 once the cursor has been stepped onto the start of a rise. The guess stays optional |
| C02-T24 | 3.3: the instruction of activity 3 asked the learner to show acceleration, which is already on the diagram and has no button there | Reworded: "Step the cam through the start of the rise and watch the acceleration." |
| C02-T25 | 3.1 made the Overview repeat the objectives that the shared page prints | The "In this topic you will" sentence is removed |
| C02-T26 | The sections on the run record gave the solver configuration as empty, while the run adapter records the method name (ruling R35) | Kept: the adapter's snapshot check takes exactly what it records and refuses any other key and any other value, so a recorded run replays; a test now holds it, and the sections say what is recorded. The model's own `solve` takes parameters, not a snapshot |
| C02-T27 | In Firefox at 320 and 390 px the four-figure tick “−1000” of the jerk plot left its drawing: the shared plot allows less width for figures than Firefox takes | The figures of the upright axis in the Experiment are set at 12 px (`lab.css`, revision 0.5). No value changed. The specs of the topic pass in Firefox, WebKit and Chromium |

## 6. Findings

Found while writing this file. None changes a number of the chapter plan or of C01; neither is edited (brief).

| ID | Against | Finding | Disposition here |
|---|---|---|---|
| C02-R1 | Plan 6.2 heading 2 and section 1 | The driving question says "Five ways to lift a follower", but heading 5 says the fifth law is taught in C05 (CD-7), the catalogue lists four laws for C02, and section 1's headline compares "the four" | Question uses four; the 3-4-5 polynomial appears in C02 only in More (1.4) |
| C02-R2 | Plan section 1 headline; 6.2 heading 5 table ("no step"); heading 6 table ("Step where it meets a dwell: None") | The cycloidal law's jerk does step where it meets a dwell, by 4π² h/T³ = 790 m/s³ on the preset rise (c02 L127, L128); the same table records the 3-4-5 polynomial's finite jerk step of 1200. "No jump" is true only of velocity and acceleration. ch04 L20 ("jerk stays finite everywhere") is correct but does not say the jerk jumps | C02 says "no jump in velocity or acceleration; the jerk jumps by a finite amount" (2.5, C02-C5), misconception (g) |
| C02-R3 | Plan CP3 | The proposed ranges (v 0 to 0.5 m/s, a ±15 m/s², j ±1500 m/s³) fit the 120° rise alone; on CP2's 0° to 360° axis the chapter cam's return reaches −0.419 m/s and ±17.5 m/s² (c02 L87), outside both, and v has no negative range at all | Ranges of 4 (v ±0.5, a ±20, j ±1000) with activity 2 changing the rise law only; per-case rule for "Change the program" (C02-F13) |
| C02-R4 | Plan CC6 | Two decimals for velocities in m/s prints C02-P004's −0.0724 m/s as −0.07; the plan's own C02 tables use three figures (0.375, 0.392, 0.458) | C02 shows velocity, acceleration and jerk to three significant figures (2.7) |
| C02-R5 | Plan 6.2 heading 6 table, "Largest finite jerk: none" for UV and UAR | Inside the stroke the jerk of both is zero, a value; at the joins it is not finite. "None" reads as "no jerk" and hides both facts | 2.3 gives 0 inside; 2.5 gives "not finite at the joins" |
| C02-R6 | Plan section 6 ("two worked and two practice per topic") and master L2 | The join method (LO3) and the ranking method (LO4) have no case in the plan; a return stroke appears only in a practice case (P2) | Added C02-P005 to C02-P008 (worked and practice per method); the return's worked counterpart is C02-P005 step 4; a dedicated worked return case may be added after faculty review |
| C02-R7 | Plan CM2 against CP5 | CM2 finds peaks by grid and golden-section search; CP5 says peaks are the model's closed-form peaks. For every C02 law the peak has a closed form (ch04 L13 to L23) | C02 uses the closed form (2.9); no search in the application |
| C02-R8 | Plan CM1 and CM4 | The plan does not say whether a dwell may be zero, how a stroke meeting a stroke is judged, or the model's ranges; C05 uses non-whole return angles (63.6°, 32.9°, ch04 L295, L310) | 2.5 general join rule; 2.6 model domain wider than the learner fields |
| C02-R9 | Plan CM1 ("C04 would consume C02's program") | C04's swing is the same law with an amplitude in radians (ch04 L194 to L235); C02's program takes a lift in metres. Either C04 consumes the unit laws and builds its own swing program, or C02's program gains an angular amplitude | Settled at revision 0.3 without a new input: the lift-free `shape` outputs of 2.7 (C02-Q3). No API frozen |
| C02-R10 | Plan 6.2 heading 7 ("The cam; Play") and principle 1 ("two drawings, one dot") | Drawing a cam for a program is C03's model (CM1); C02 owns no cam geometry, so a C02 Experiment cannot draw the cam of an arbitrary program without a second, renderer-owned solver (master U7, A3) | The preset's cam is a fixed labelled illustration, made from C03's reference output (C03 SSOT 2.10 item 5, adopted in C02-Q1); other programs show the follower alone (4). Revisit when C03's model is approved |
| C02-R11 | Starter section 2 ("constant ω derivatives h(ω/β)ⁿ f⁽ⁿ⁾"); plan H-04 records the starter check as correct | The formula is right for a rise; on a return the signs are reversed (s = h(1 − f)). The starter check itself is right; its acceleration is zero only to rounding (6.1e-17), so a test must use the absolute tolerance | 2.4 states both; C02-F0 keeps the check with j = −10 m/s³ added |
| C02-R12 | Plan CC7 ("The model returns the two one-sided values and names the join") | At a uniform-velocity join both one-sided accelerations are zero, yet the acceleration at the join is not finite. Showing "0 before, 0 after" for it would mislead | 2.7 and 2.8: one-sided values are shown for the quantity that jumps (here v); the quantities above it read "Not defined here" |
| C02-R13 | Plan 6.2 heading 3 (LO1 "Draw and read") and master L3 | "Draw" would require learner construction tools; the plan's assessment blueprint only reads diagrams and its constructions start in C03 (CG1) | LO1 is "read"; drawing excluded (1.4) |
| C02-R14 | C01 SSOT 2.9 (candidate consumers: "C02 (names only)") | C02 also takes C01's trace point and its rule that displacement is measured from the lowest position (2.2), and its flat-face disc-cam motion is exactly a C02 SHM program (C02-F31) | Adopted by C01 revision 0.3 (C01 SSOT 5.5); C02 cites C01 as prose and imports nothing (1.1) |

## 7. Working decisions awaiting the owner

The owner's direction of 22 December 2026 is to proceed on the plan's recommendations and ratify afterwards. Each decision below is used as recommended; reversing one is a local edit at the places named.

| Decision | Recommendation used | Where this file relies on it | If reversed |
|---|---|---|---|
| CD-1 (Cams is Chapter 4, `chapters/CH04-cams/`) | Yes | Paths in the header and in every "ch04 Lnn" citation | Rename the paths |
| CD-2 (Chapter 1 rules X1 to X10, V1 to V8 apply) | Yes | 3.3 (one screen, three activities, five controls, unmarked guess, progress after action), 3.2, 4 | Replace with master L1/L2 Guided and Explore modes in 3.3 and 4 |
| CD-3 (convention: cam counter-clockwise, angle from the start of the rise, up positive) | Yes | 2.2 and every signed value | C02 has no geometry, so only the direction words of 3.1 and 4 change; no number changes |
| **CD-4** (declared speed 200 rev/min, so a 120° rise takes 0.100 s) | Yes | 2.6 default; 2.9 sampling bound; 3.3 every activity sentence; 4 plot ranges and playback factor; C02-F6 to C02-F13, C02-F18, C02-F20 | Change the default in 2.6; re-run c02_reference.py with the new speed; every rate scales by (N/200), (N/200)², (N/200)³; re-derive the plot ranges and sentences; displacements and joins' classes do not change |
| **CD-5** (the chapter cam as the preset shared by C02 to C05) | Yes | 2.6 defaults; 3.1 figure; 3.3; C02-P005, C02-P007; C02-F6 to C02-F13 | Replace the preset in 2.6 and re-run the script blocks 2 and 3; activity sentences are templates and follow |
| **CD-7** (the 3-4-5 polynomial in scope, taught in C05, owned by C02's model) | Yes | 2.3 equation (4) and the tables; 2.6 law list; 2.10 item 1; 3.2 C02-C4 More; C02-F1, C02-F3, C02-F4, C02-F12, C02-F13, C02-F38 | Remove `polynomial-345` from 2.3, 2.6 and the fixtures; C05 then owns it, and C02's API loses a key |
| CD-8 (no Plant visit for now) | Not now | 3, 4: one surface, `2d-only` | Add a station section and its U7 policy |
| CD-9 (displacement diagram on entry, exception to X1) | Yes | 3.3 entry state, 4 layout | Start with the cam only and show the diagram on the first action; activity sentences unchanged |
| Chapter rules CC1, CC2, CC5, CC7, CC8, CF3, CP1, CP2, CP4 to CP7, CM1, CM3, CM4, CV1 (proposals for the chapter SSOT, step CB-2) | Adopted as proposed, except CC6 (C02-R4), CP3 (C02-R3), CM2 (C02-R7) and CG3 (3.6) | 2.2, 2.5 to 2.9, 3.3, 4 | Edit the clause that cites the rule |

Not relied on: CD-6 (disc cam, C01 only), CD-10 (limit line, C03 and C05), CD-11 (recording starter checks: this rewrite records C02's check as C02-F0 under the brief).

Faculty items this file depends on (not owner decisions): FC-1 (names: rise, return, dwell, the law names), FC-3 (which laws are in the syllabus), FC-5 (problems against the notes), FC-6 (declared speed and preset), FC-7 (the answer rule of 3.6), FC-9 (what C02-C7 says about contact and the follower leaving the cam), FC-10 (every `[Memory]` statement and draft sentence, including the circle constructions of SHM and cycloidal in 2.3 and the application of 1.3).

## 8. Implementation and readiness

Later approved T2 files only, in this directory: `topic.ts`, `lesson.ts`, `model.ts` (`c02-motion-program` and the unit laws), `Lab.tsx`, original assets, `tests/` with a reference JSON regenerated from `reference/c02_reference.py` and `chapters/CH04-cams/reference/ch04_reference.py`. Shared parts proposed by the plan (section 5: the motion diagram) start inside this topic or C01 and are extracted only on actual reuse (master A3). No shared contract changes and no new dependency.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft for scope review. Numbers were computed by two scripts with independent methods (2.9); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | T0 BLOCKED: no notes or textbook were available (1.5). Faculty items of section 7; rights of the application examples `[Memory]` |
| Scientific and content tests | BLOCKED | Model, run adapter, view and lesson content: the four files of `tests/` run on 24 December 2026 (draft build, preview only). Nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Draft screens run in Chromium only, on a local preview build (24 December 2026). No other browser, no screen reader check, no usability or faculty review |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; the manifest is draft and in no build |
| Phase B (lesson manuscript and fixture data) | Drafted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", relayed by the coordinating session as the go-ahead for Phase B. That is not an item-by-item scope review, a source check or a faculty approval: T0 and every gate above stay BLOCKED |

Executed for this file `[Run]`, 22 December 2026, Windows 11, Python 3.11.9: `py -3.11 -B c02_reference.py > c02_reference_output.txt` in `reference/`, exit code 0 in 14 to 40 s (the machine was under load); a second run gave a byte-identical file (line-feed endings); 120 of 120 cited chapter values print the same digits (c02 L313); every slip of 3.5 lies outside its answer rule (c02 L238). The chapter output was read, not re-run. Not run: `npm ci`, `npm test`, any build, any browser test, any GitHub Action.

Executed for revision 0.3 `[Run]`, 24 December 2026, same machine: `py -3.11 -B c02_reference.py > c02_reference_output.txt`, exit code 0; the first 313 lines identical to revision 0.2's output; the new blocks report a largest difference of 1.8e-15 for `shape` and all 25 lesson slips rejected. `py -3.11 -B make_fixtures.py` (in `reference/`) re-runs the reference script, refuses to write unless it reproduces the committed output byte for byte, and writes `draft/fixtures.json` (40 fixtures, C02-F0 to C02-F39, SI, each with its source lines; the generator found every expected number on those lines for 39 of them, the exception being C02-F36, whose inputs the output does not print); a second run gave a byte-identical file, which parses as strict JSON. A content check (every number written after `answer:` or `slip:` in `draft/content.md` sought, at its printed digits, among the numbers of the c02 and ch04 outputs) found 92 of 92 answers and 27 of 27 numeric slips; 30 blocks, all IDs unique.

**Runtime draft, wave 1** `[Run]`, 24 December 2026: on the owner's instruction of that day, read as scope approval for a draft-labelled, preview-only build, `model.ts` (`c02-motion-program`) and `tests/model.test.ts` were written. It approves no content, source or right: the topic stays `draft` and T0 stays BLOCKED.

**Runtime draft, wave 2 stage A** `[Run]`, 24 December 2026: `run.ts`, `view.ts`, `content.ts` and `lesson.ts` with `tests/run.test.ts`, `tests/view.test.ts` and `tests/content.test.ts` were written. There is no screen yet, the topic stays `draft` and in no build, and T0 stays BLOCKED.

**Runtime draft, wave 2 stage B** `[Run]`, 24 December 2026: the six screens (`Lab.tsx`, `TryMotion.tsx`, `Rig.tsx`, `Figures.tsx`) with `tests/rig.test.tsx` and `tests/e2e` were built. The browser tests ran in Chromium on a local preview build that admitted the topic and C01 in the working copy only; the committed admission list is unchanged. The topic stays `draft`, and T0 and every gate stay BLOCKED.

**Runtime draft, wave 3** `[Run]`, 29 December 2026: the parts named in 5.5 as built in revision 0.4 were added to the screens, with tests in `tests/view.test.ts`, `tests/rig.test.tsx` and `tests/e2e`. Unit tests, lint, type check, the generator in both modes, and the topic’s browser tests and the two sweeps in Chromium on a local preview build were run. The topic stays `draft`; nothing is approved.

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (22 December 2026): rewritten to the topic template from the chapter plan draft 1.0, section 6.2, and the C01 SSOT revision 0.2. Replaced: sections 1 to 6 of the starter. Kept: prerequisite C01, the `2d-only` proposal, the ownership "normalised displacement laws and derivatives" (extended to the program and the time conversion, 2.10), the starter's hand-check as C02-F0, the stable ID patterns. New: four objectives with mapping; derivations of the five laws, their end values and shape factors; the four-part program and its conversion to time; the join rule and classes; input, output and state tables with exact sentences; the sampling and query policy; eight solved problems, eight assessment items, 39 fixtures, the topic-local reference script, fourteen findings and the working decisions. Revision 0.3 (24 December 2026, Phase B on the owner's instruction of that day): reconciled with the other Cams specifications (5.5: the `shape` outputs added for C04, C03's static-cam proposal adopted); content block IDs added (1.1, section 3); one wording error corrected; fixture C02-F39; `draft/content.md`, `draft/fixtures.json` and `reference/make_fixtures.py` written; two blocks appended to the reference run; the Phase B row and run record added to section 8. Repairs after an independent audit of the manuscript (24 December 2026, still revision 0.3): the C02-C1 check asks about the rise only; the joins practice C02-P006 has neutral answer fields; unsigned boxes are labelled "size, no sign"; "largest" added to the C02-P008 half-speed acceleration; join, the boundary-angle convention of 2.2 and f′ to f‴ stated in the manuscript; missing figure text alternatives added; `draft/fixtures.json` moved to the key names shared by C01 to C05. No model or number changed. Runtime draft wave 1 (24 December 2026): join class names in the fixtures made to match 2.5 (C02-T1) and three points of 5.5 settled; no number changed. Run record (28 December 2026): the sections say what a recorded run holds (C02-T26); a round-trip test added. No number changed. Revision 0.4 (29 December 2026): built the parts of sections 3 and 4 that revision 0.3 recorded as not built (5.5: C02-T9, T11, T14, T15, T16 marks, T18), the fixed drawing of the chapter cam among them. No model, fixture or manuscript value changed. Revision 0.5 (29 December 2026): the upright axis figures of the Experiment’s plots are smaller, so that the jerk’s four-figure tick stays inside its drawing in Firefox (C02-T27). No model, fixture or manuscript value changed. Revision 0.6 (29 December 2026): a press on the cam drawing of the Experiment no longer starts a text selection, which in WebKit could stop a later drag; a browser test drags the cam four times in a row. No model, fixture or manuscript value changed. Revision 0.7 (29 December 2026): a drag on the cam drawing is measured from inside its border (the drawing's own screen matrix), so the cam turns by the angle the pointer sweeps about O; a browser test checks that angle from whole-pixel positions. No model, fixture or manuscript value changed.
