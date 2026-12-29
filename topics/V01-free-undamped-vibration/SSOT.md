# V01 — Free undamped vibration

Revision 0.4 | 29 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md`: specification reconciled with the sibling specifications, lesson manuscript `draft/content.md` and fixture data `draft/fixtures.json` drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `eed47aa` (branch `integration/wave1-2026-12-22`; revision 0.2 was written at `a94e728`); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for V01. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (VN, VC, VS, VQ, VP, VE, VM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_vibrations_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_vibrations_reference_output.txt`) or by the topic-local script `reference/v01_reference.py` (output cited as **v01:L*n***, line *n* of `reference/v01_reference_output.txt`). Neither shares code with the application. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FV-7). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | V01 Free undamped vibration; family Dynamics and vibrations, V subgroup (master A3). Chapter number and name wait on VD-1; no display number is used here |
| Prerequisite | M01 (as in the starter). It is a **learning** prerequisite: V01 uses the idea that one coordinate fixes the position of a body that slides on a guide (one degree of freedom, a prismatic pair). V01 imports **no** M01 model API |
| Required prior skills (not edges) | Newton's second law; radians; sine and cosine of an angle that grows with time; kinetic and spring energy at school level |
| Model ownership | V01 owns model `v01-free-undamped` and its three static helpers (section 2.7). It consumes no other topic's model. Candidate consumers: V02, V03, V04, V05 (2.7); no API is frozen |
| Duration | 45 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (VD-11) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (V01-C1 to V01-C7); Experiment activities V01-A001 to V01-A003; worked and practice problems V01-P001 to V01-P008; assessment items V01-P101 to V01-P108; figures V01-FIG1 to V01-FIG6; fixtures V01-F0 to V01-F34; content blocks of `draft/content.md` carry these IDs plus V01-OV1, V01-SCOPE, V01-SYM, V01-C3S and V01-RC1 (3.0) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the natural frequency in rad/s and in Hz, and the period, from the mass and the stiffness, from the static deflection, or (for a disc on a shaft) from the inertia and the torsional stiffness | C1, C2, C3, C6, C7 | V01-A001 (More: ωn) | P001, P002, P003 (worked); P005, P006, P007 (practice) | P101, P102 | F1, F8, F16 to F18, F21 to F25 |
| LO2 | Write the motion that follows a given starting displacement and starting velocity, and state its amplitude and the displacement at a given time | C4 | V01-A001 (trace; More: second start) | P001 (worked); P005 (practice) | P103, P104 | F1, F2, F12, F16, F21, F26, F27 |
| LO3 | Predict how the period changes when the mass or the stiffness changes, and say how it depends on the size of the swing | C3 | V01-A001 (three pulls), V01-A002 | P004 (worked); P008 (practice) | P105, P106 | F3 to F7, F19, F23, F28, F29 |
| LO4 | Show that the energy passes between the spring and the mass while their sum stays the same, and find the greatest speed and the speed at a given position from it | C5 | V01-A003 | P001 (worked); P005 (practice) | P107, P108 | F1, F12, F16, F20, F21, F30, F31 |

Excluded content, and why (all pending FV-4 and VD-7): damping of any kind (V02); a driving force, resonance (V03); transmissibility and mounts (V04); two or more masses, absorbers (V05); springs in series and in parallel and other equivalent stiffness; the energy (Rayleigh) method as a method of its own; pendulums; transverse vibration of beams and shafts, whirling; large-swing (non-linear) springs; dry friction. They are excluded because the chapter plan places them elsewhere or out of the plan until faculty decide; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A machine on its spring mounts bounces at a rate of its own when it is bumped." `[New]` (FV-9) |
| Driving question | "Pull the mass a little, or pull it a lot, and let go. Which takes longer to come back?" |
| Weak-learner scaffolds | One rig met throughout (2.5 kg on 1000 N/m); ratios in words before formulas ("twice as long"); a fixed printed scale; the trace drawn by the motion, never shown finished first; one sentence after each action; units always written; hint ladders of two rungs in Solved problems and Assessment; plain word first, engineering term second (Chapter 1 X10 as working decision VD-2) |
| Transfer goal | V02 adds a damper to this rig, V03 a force, V04 mounts with the same natural frequency; V01-P007 (598 rev/min) bridges to V03 |

Likely misconceptions `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | A bigger pull takes longer to come back | C3, V01-A001, P004, P106 |
| M-b | A heavier mass swings faster | C3, V01-A002, P105 |
| M-c | Gravity changes the frequency of a mass hanging on a spring | C6, P106 option d |
| M-d | The mass is fastest at the ends of its swing | C5, V01-A003, P107 |
| M-e | √(k/m) is the frequency in Hz; or a value in Hz can be put into a formula written for ωn in rad/s | C2, P101, P102 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (VD-12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/v01_reference.py` (FV-6). The shear modulus G = 80 GPa for steel is a recalled typical value (FV-10).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `v01-free-undamped`, version 0.1.0 (draft), owner V01, no dependencies. **Exact for this model** (VE1): every output is a closed form of the stated linear equation. Two variants: `translational` (mass on a spring) and `torsional` (disc on a shaft). Two static helpers: the static-deflection route and the solid-shaft stiffness |
| Geometry | Convention `V-x-eq-v1` (VC1, VC2, VD-4). Translational: a block on a frictionless horizontal guide, spring to a fixed wall on the left; x is the displacement of the block from its rest position (static equilibrium), positive to the right; velocity v = x′ and acceleration a = x″ positive the same way. Vertical rig (C6 only): x measured upward from the rest position. Torsional: twist angle θ of the disc from the untwisted position, counter-clockwise positive seen from the free end of the shaft (VC5). Reference time t = 0 is the instant of release. Figure V01-FIG1 |
| Assumptions | `Idealised` (VE2): a spring with no mass and a force exactly proportional to its stretch; a rigid block; no friction, no air drag, no damping of any kind; motion along one line (or about one axis); the wall and the shaft's held end do not move. Every number is a property of that model, not a measurement (VE3) |
| Inputs | Tables 2.2 and 2.3 |
| Equations | Derivation 2.4; final expressions 2.5. No approximate variant is used, so no short form is shown as exact |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (VM2). `solve` evaluates the run outputs once; `query(t)` evaluates the closed form at the time t. No time stepping, root search or iteration runs in the application; work per query is constant and bounded |
| Boundary | 2.6: invalid inputs with their own sentences; the zero-swing state; no events, no branches, no singular state inside the valid domain |
| Sampling | 2.8: query coordinate t in seconds, 0 to 60 s inclusive; trace samples at most Tn/200 apart, endpoints included; cursor values are exact queries, never interpolated |
| Verification | Independent references `ch06_vibrations_reference.py` and `reference/v01_reference.py` (routes A closed form, B transition matrix without trigonometry, C fixed-step Runge-Kutta, Q quadrature, S search; largest disagreements in 5.2). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default |
|---|---|---|---|---|---|
| `variant` | — | `translational` or `torsional` | — | the two values | `translational` |
| `massKg` | m | moving mass | kg (kg) | 0.001 ≤ m ≤ 100 000 `[New]` | 2.5 |
| `stiffnessNPerM` | k | spring stiffness | N/m (N/m; kN/m from 10 000 N/m up, VS1) | 0.1 ≤ k ≤ 1 × 10⁹ `[New]` | 1000 |
| `x0M` | x0 | displacement at release | m (mm) | −1 ≤ x0 ≤ 1 `[New]` | 0.020 |
| `v0MPerS` | v0 | velocity at release | m/s (m/s) | −100 ≤ v0 ≤ 100 `[New]` | 0 |
| `inertiaKgM2` | J | mass moment of inertia of the disc about the shaft axis | kg·m² | 1 × 10⁻⁶ ≤ J ≤ 1 × 10⁴ `[New]` | 0.25 (torsional only) |
| `torsionalStiffnessNmPerRad` | kt | torsional stiffness of the shaft | N·m/rad | 0.01 ≤ kt ≤ 1 × 10⁸ `[New]` | 2513.27412287183 (V01-P006 shaft) |
| `theta0Rad` | θ0 | twist at release | rad (degrees) | −π/6 ≤ θ0 ≤ π/6 `[New]` | 0.034906585039887 (2°) |
| `omega0RadPerS` | ω0 | angular velocity at release | rad/s | −1000 ≤ ω0 ≤ 1000 `[New]` | 0 |

Only the keys of the chosen variant are allowed; a key of the other variant is an unknown key. **Cross-field constraint** `[New]`: the amplitude X = √(x0² + (v0/ωn)²) must not exceed 1 m (translational), and Θ = √(θ0² + (ω0/ωn)²) must not exceed π/6 rad (torsional). The model's linear spring is an idealisation at any size; the bound keeps every drawing and every exported number inside a range a faculty reviewer can check. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Standard gravity g = 9.80665 m/s² is a fixed constant of model version 0.1.0 (VS4; FV-11), recorded in the export assumptions, not an input.

### 2.3 Inputs of the static helpers

| Helper | Inputs (SI), inclusive ranges `[New]` | Output |
|---|---|---|
| Static deflection | m (as 2.2), may be left out; δst, `staticDeflectionM`, 1 × 10⁻⁵ ≤ δst ≤ 1 m | ωn = √(g/δst) (rad/s), fn and Tn, which need no mass; k = m g/δst (N/m) when m is given |
| Solid round shaft | G, `shearModulusPa`, 1 × 10⁹ ≤ G ≤ 3 × 10¹¹; d, `diameterM`, 0.001 ≤ d ≤ 1; L, `lengthM`, 0.01 ≤ L ≤ 10 | Jp = π d⁴/32 (m⁴); kt = G Jp/L (N·m/rad) |
| Static deflection for a wanted natural frequency (revision 0.3, for V04; finding 5.5-F19) | m (as 2.2); ωn, `naturalFrequencyRadPerS`, 1 × 10⁻⁵ ≤ ωn ≤ 1 × 10⁵ `[New]` | k = m ωn² (N/m); δst = g/ωn² (m). The same relation as the static-deflection helper, turned round; it checks its inputs only, and a consumer applies its own limits to k and δst (v01:L251 to L256) |

The helpers are static models (master S2: no query). Out-of-range values are `invalid-input` with the sentences of 2.6.

### 2.4 Derivation `[Memory]` (signed, SI)

**Equation of motion.** The block is at x (positive to the right). The spring is stretched by x, so it pulls the block toward the wall with force −k x: to the left when x > 0, to the right when x < 0. No other horizontal force acts. Newton's second law along +x gives m x″ = −k x, that is

  m x″ + k x = 0.  (1)

Dimensions: k/m has units (N/m)/kg = 1/s², so the quantity ωn defined by ωn² = k/m is a rate in rad/s.

**Solution.** Try x = e^(st): m s² + k = 0, so s = ±i ωn with ωn = √(k/m) (real roots need k < 0; see 2.6). The real solutions are x = A cos ωn t + B sin ωn t. At t = 0: x(0) = A = x0, and x′(0) = B ωn = v0, so B = v0/ωn:

  x(t) = x0 cos ωn t + (v0/ωn) sin ωn t.  (2)

Writing (2) as one cosine, X cos(ωn t − ψ) = X cos ψ cos ωn t + X sin ψ sin ωn t, and matching terms gives X cos ψ = x0 and X sin ψ = v0/ωn, so

  X = √(x0² + (v0/ωn)²), ψ = atan2(v0/ωn, x0), with −180° < ψ ≤ 180°.  (3)

Differentiating: v(t) = −ωn X sin(ωn t − ψ) and a(t) = −ωn² X cos(ωn t − ψ) = −ωn² x(t). The motion repeats when ωn t grows by 2π, so the period is Tn = 2π/ωn and the frequency in cycles per second is fn = 1/Tn = ωn/2π. Neither X nor ψ appears in Tn: the size of the swing does not change its period (LO3). The mass reaches +X first at t = ψ/ωn if ψ ≥ 0, otherwise at (ψ + 2π)/ωn.

**Energy.** Multiply (1) by x′: m x′ x″ + k x x′ = d/dt (½ m x′² + ½ k x²) = 0. So the total E = ½ m v² + ½ k x² is the same at every instant. At an end of the swing v = 0 and x = ±X, so E = ½ k X². At any position x, ½ m v² = ½ k (X² − x²), so the speed there is |v| = ωn √(X² − x²); it is greatest, ωn X, at x = 0, and zero at the ends. The two shares are equal where ½ k x² = ½ E, at |x| = X/√2. The greatest acceleration, ωn² X, is at the ends.

**Hanging mass.** Hang the spring vertically with the block below and let x be measured upward from the rest position. At rest the spring is stretched by δst and holds the weight: k δst = m g. At displacement x the stretch is δst − x, so the spring pushes the block up with k (δst − x) and gravity pulls it down with m g. Then m x″ = k (δst − x) − m g = −k x: equation (1) again. Gravity moves the rest position down by δst = m g/k and changes nothing else; ωn² = k/m = g/δst, so ωn = √(g/δst) needs only the static deflection.

**Disc on a shaft.** Twist the disc by θ (counter-clockwise positive). The shaft, held at its other end, twists back with torque −kt θ. Newton's second law for rotation, J θ″ = −kt θ, gives J θ″ + kt θ = 0, the same form as (1) with m → J, k → kt, x → θ. So ωn = √(kt/J) and every result above carries over (θ0, ω0 for x0, v0; ½ kt θ² and ½ J θ′² for the energies). For a solid round shaft of diameter d, length L and shear modulus G, the recalled elastic result is kt = G Jp/L with Jp = π d⁴/32, the polar second moment of area (units Pa·m⁴/m = N·m per radian).

**Outside the model.** With k = 0 nothing pulls the block back: x = x0 + v0 t, no period exists. With k < 0 the roots s = ±√(−k/m) are real and the displacement grows: from the preset values (m = 2.5 kg, k = −1000 N/m, x0 = 20 mm, at rest) x = x0 cosh(20 t), which doubles in 0.0658 s (ch:L47; v01:L161). These are two different states, not vibrations (VM3; 2.6).

### 2.5 Equations and outputs

| Output | Definition | Unit (display, VS4) | Validity |
|---|---|---|---|
| `naturalFrequencyRadPerS` ωn | √(k/m) or √(kt/J) | rad/s (3 s.f.) | valid for every valid input |
| `naturalFrequencyHz` fn | ωn/2π | Hz (3 s.f.) | valid |
| `naturalPeriodS` Tn | 2π/ωn | s (3 s.f.) | valid |
| `amplitude` X (or Θ) | (3) | m (mm, 3 s.f.) or rad (degrees, 3 s.f.) | valid; equals 0 in the zero-swing state |
| `phaseRad` ψ | (3) | rad (degrees, one decimal, More only) | `underdetermined` when X = 0, reason "the mass does not move" |
| `firstPeakTimeS` | time of the first +X, from (3) | s (3 s.f.) | `underdetermined` when X = 0 |
| `firstTroughTimeS` | time of the first −X, from (3) | s (3 s.f.) | `underdetermined` when X = 0 |
| `equalShareDisplacement`, `equalShareEnergyJ` | X/√2 and ¼ k X² (Θ/√2 and ¼ kt Θ²): where the spring and the motion hold equal energy, and each share | m (mm) or rad; J | valid; both 0 in the zero-swing state |
| `greatestSpeed` | ωn X | m/s or rad/s (3 s.f.) | valid |
| `greatestAcceleration` | ωn² X | m/s² or rad/s² (3 s.f.) | valid |
| `totalEnergyJ` E | ½ k X² or ½ kt Θ² | J (3 s.f.) | valid |
| `staticDeflectionIfHungM` δst | m g/k | m (mm, 3 s.f.) | translational only; omitted (not zero) for torsional |
| query `displacement` x(t) or θ(t) | (2) | m (mm) or rad (degrees) | valid for 0 ≤ t ≤ 60 s |
| query `velocity` v(t) or ω(t) | derivative of (2) | m/s or rad/s | as above |
| query `acceleration` a(t) | −ωn² x(t) | m/s² or rad/s² | as above |
| query `restoringForce` | −k x(t) (−kt θ(t)): what the spring puts on the block | N or N·m | as above |
| query `springEnergyJ`, `motionEnergyJ`, `totalEnergyJ` | ½ k x², ½ m v², their sum | J | as above |

Signed values appear only in More and in Solved problems; learner sentences give sizes with the direction in words (VC7).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Mass not positive | m ≤ 0 (or J ≤ 0) | `invalid-input`, `v01.mass-not-positive` | "The mass must be more than zero." (torsional: "The disc's inertia must be more than zero.") |
| No spring | k = 0 (or kt = 0) | `invalid-input`, `v01.stiffness-zero` | "With no spring, nothing pulls the mass back, so it does not swing. It keeps moving at its starting speed." |
| Spring that pushes away | k < 0 (or kt < 0) | `invalid-input`, `v01.stiffness-negative` | "A spring that pushes the mass away makes it run off. There is no swing and no period." |
| Outside the range | any value outside 2.2 or 2.3 | `invalid-input`, `v01.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Swing too large | X > 1 m or Θ > π/6 rad | `invalid-input`, `v01.swing-too-large` | "This start would swing the mass more than 1 m. Choose a smaller pull or a slower start." (torsional: "...twist the disc more than 30°...") |
| Not a number, missing or unknown key | non-finite, absent or extra key | `invalid-input`, `v01.not-valid` | "Enter a number for {quantity}." |
| Zero swing | x0 = 0 and v0 = 0 | run `valid`; X = 0, E = 0; ψ and first peak `underdetermined` | "The mass was not pulled or pushed, so it stays at rest." In More, for ψ: "Not defined: the mass does not move." |
| Query outside time range | t < 0 or t > 60 s | query `unsupported`, `v01.time-out-of-range` | Not reachable by a learner (the time axis ends at 1.571 s); export and tests only: "Time must be from 0 s to 60 s." |
| Drag at the rig's limit | the Experiment's pull reaches ±30 mm | not a model state (display limit of V01-A001) | "The pull stops at 30 mm on this rig." |
| End of the time axis | playback reaches the end of the axis | not a model state | "The trace has reached the end of the time axis. Press Reset this to start again." |

Sentences and code added with the model (24 December 2026, findings 5.5-F23, F25; draft `[New]`):

| State | Status and code | Sentence |
|---|---|---|
| kt = 0 | `invalid-input`, `v01.stiffness-zero` | "With no shaft stiffness, nothing turns the disc back, so it does not swing. It keeps turning at its starting speed." |
| kt < 0 | `invalid-input`, `v01.stiffness-negative` | "A shaft that pushes the disc further round makes it run off. There is no swing and no period." |
| Θ > π/6 rad | `invalid-input`, `v01.swing-too-large` | "This start would twist the disc more than 30°. Choose a smaller twist or a slower start." |
| Disc at rest (zero swing) | reason of ψ and first peak | "the disc does not move" |
| `variant` missing or not one of the two | `invalid-input`, `v01.not-valid` | "Choose translational or torsional." |
| Range of the twist at release | `invalid-input`, `v01.out-of-range` | told in degrees: "Choose a starting twist from −30 to 30 degrees." |
| Snapshot of another topic, model, version or convention, an extra key, or a solver setting | `unsupported`, `v01.unsupported-snapshot` | "This case was not made for this version of the model." (not reachable by a learner) |

There are **no events** (no stop, impact, contact or limit in the model), **no branches** (the solution is unique) and **no singular state** inside the valid domain. The motion is periodic with period Tn; the query has no seam because it is evaluated directly at every t. With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What V01 owns, and who may consume it (candidate, not frozen)

V01 owns exactly these equations (master P2: one owner per shared equation):

1. ωn = √(k/m), fn = ωn/2π, Tn = 2π/ωn for one mass on one spring, and ωn = √(kt/J) for one disc on one shaft.
2. The undamped free response (2), its amplitude and phase (3), the first-peak time, velocity and acceleration.
3. The energy statement E = ½ m v² + ½ k x² = ½ k X², the speed at a position ωn √(X² − x²), and the greatest speed and acceleration.
4. The static-deflection relation δst = m g/k, equivalently ωn = √(g/δst), with g = 9.80665 m/s², in both directions: from (m, δst) to k and ωn, and from (m, ωn) to k = m ωn² and δst = g/ωn².
5. The solid round shaft stiffness kt = G π d⁴/(32 L).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)` for the swept model; `staticDeflection({ massKg, staticDeflectionM })`, `staticDeflectionForFrequency({ massKg, naturalFrequencyRadPerS })` `solidShaftStiffness({ shearModulusPa, diameterM, lengthM })` and `runAwayDoublingTime({ massKg, stiffnessNPerM < 0 })` (only for the side note of C3, fixture F10) as static models. Snapshot: topicId `V01`, modelId `v01-free-undamped`, modelVersion `0.1.0`, schemaVersion 1, conventionId `V-x-eq-v1`, solverConfig `{}` (V01 calls no other topic). `parametersSI` names the variant, in the record of a run too.

Candidate consumers (edges are the chapter plan's VM1 proposals; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Does not take from V01 |
|---|---|---|
| V02 | item 1 (ωn of the undamped system, VQ1); item 2 at run time when c = 0, V02's hand-back of the undamped case (V02 2.7, 5.5-F13, F14; adopted in revision 0.3, finding 5.5-F16); also a property check in V02's tests that its response tends to V01's as c → 0 | its own damping, regimes and decrement |
| V03 | item 1; item 2 at c = 0 only through V02's hand-back, never called directly (V03 5.5-F14; finding 5.5-F17) | its forced response |
| V04 | item 1, item 4 in both directions: δst = m g/k for a given mount, and k = m ωn², δst = g/ωn² for the mount chosen for a wanted ωn (`staticDeflectionForFrequency`; V04 2.6, 5.5-F7; finding 5.5-F18) | transmissibility, the mount design itself |
| V05 | item 1 (the single-mass frequency √(k/m) for its guesses, its uncoupled states and the machine's own frequency in the absorber helper) and item 5 (kt of a solid round shaft for two rotors on a shaft given by its size) (V05 2.6, 5.5-F2; finding 5.5-F20) | the two-mass model |

V01 does **not** own: damping, critical damping or ζ (V02); forcing, X0 = F0/k, MF, φ (V03); TR (V04); two masses (V05); springs in series or parallel (not planned, FV-4).

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Time t in seconds since release; 0 ≤ t ≤ 60 s inclusive; every displayed or exported value at a time is an exact closed-form query |
| Time axis of the Experiment | 0 to 5 Tn of the preset rig = 1.5708 s (VP1; v01:L165), fixed for every case of an activity |
| Trace samples | Equal steps from t = 0 to the end of the axis, both endpoints included; number of intervals N = 200 × ⌈axis / Tn of the run shown⌉, so at least 200 samples per period (a ratio within 1 × 10⁻⁹ of a whole number counts as that number, so that rounding cannot add a period; finding 5.5-F24): preset 1000 intervals (step 1.571 ms), four times the mass 600 (2.618 ms), four times the stiffness 2000 (0.785 ms) (v01:L166 to L168) |
| Interpolation | The drawn trace joins samples with straight lines; that is display only, and its largest error is 1 − cos(π/200) = 1.23 × 10⁻⁴ of the amplitude (v01:L164). The cursor, metrics, tables, sentences, grading and export never interpolate: they query the model at the exact t |
| Cursor | The cursor is not a parameter (master S3). It follows playback, the scrubber in More and the step buttons; a new committed case keeps the cursor time if it is on the axis, otherwise resets it to 0. No tie or branch rule is needed (unique solution) |
| Export grid | The same samples as the trace, plus the cursor row; the grid is recorded in the export (E2) |
| Convergence | Not applicable: no numerical method runs. The sampling bound above is tested instead (F32) |

## 3. Teaching content and experiment design

### 3.0 Content blocks (Phase B, `draft/content.md`, content version 0.3)

The lesson manuscript holds every learner-facing block of this section, in learner language (master L2), each under a marker `<!-- block: ID kind: ... -->`. The IDs are those of this section, so a block and its design row are found by the same ID.

| Section | Block IDs in `draft/content.md` | Designed in |
|---|---|---|
| Overview | V01-OV1 (question, guess, outcomes, prior link), V01-SCOPE, V01-SYM | 3.1 |
| Concepts | V01-C1 to V01-C7 (each with a quick check), V01-C3S (outside the model) | 3.2 |
| Experiment | V01-A001, V01-A002, V01-A003 | 3.3 |
| Solved problems | V01-P001 to V01-P004 (worked), V01-P005 to V01-P008 (practice: hints, full solution, slip feedback) | 3.4 |
| Assessment | V01-P101 to V01-P108 (answer, rule, hints, slip feedback, solution line) | 3.5, 3.6 |
| Recap | V01-RC1 | 3.7 |
| Figures | V01-FIG1 to V01-FIG6 (briefs in words and text alternatives; no image files) | 3.1 to 3.3, 4 |

Every number of the manuscript is printed by `reference/v01_reference.py`; the values used only in the manuscript (worked-step parts, slip values, quick-check numbers) are its section 12 (v01:L257 to L269). The fixture data `draft/fixtures.json` is written by `reference/make_fixtures.py` from the reference output (5.1).

### 3.1 Overview (route `intro`)

- **Application and question.** The machine on its spring mounts (1.3) and the driving question. Figure V01-FIG1 (original, procedural): the rig drawn horizontally (VC3, VD-8): wall, coil spring, block on a guide, the x axis with its zero at the rest position and "+x" to the right, labels "2.50 kg" and "1000 N/m".
- **Prerequisite refresher.** One sentence and a link: "In Links, joints and constrained motion you saw that a block on a straight guide needs one number to say where it is. Here that number is x, how far the block is from its rest position."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes" (VD-11 replaces it with a measured figure).
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment rig or a drawing in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| V01-C1 | What pulls the mass back | "When you pull the block to one side, the spring pulls it back toward its rest position. Pull twice as far and the spring pulls twice as hard: the force is k x, toward the centre." | V01-FIG2: the block at +20 mm with a force arrow of 20 N toward the wall, and at −20 mm with the arrow reversed (k x = 1000 × 0.020 = 20 N) | — | "If you pull the block 30 mm instead of 20 mm, how hard does the spring pull?" |
| V01-C2 | One swing: period and frequency | "One swing, out and back, takes a time called the period, Tn. The number of swings in one second is the frequency, fn, in hertz (Hz). Formulas in this topic use the angular frequency, ωn, in radians per second: ωn = 2π fn." Headline example: "3.18 Hz (20.0 rad/s)" (VS2) | V01-FIG3 (part 1): one period marked on a trace | M-e: "√(k/m) gives ωn in rad/s, not a frequency in Hz (fn = ωn/2π). A formula that needs ωn, such as x = x0 cos ωn t, must not be given a value in Hz." | "If the block swings 3 times a second, how long is one swing?" |
| V01-C3 | ωn = √(k/m), and why the pull is not in it | "A stiffer spring pulls harder, so the block swings faster. A heavier block is harder to speed up, so it swings slower. Pull twice as far, and the spring pulls twice as hard, but the block has twice as far to go: the two cancel, so the time of one swing stays the same." Ratio rule: Tn grows with √(m/k) | V01-FIG3 (part 2): two traces, 10 mm and 30 mm releases, one period apart marks coinciding | M-a, M-b | "Four times the mass: will one swing take four times as long, twice as long, or the same time?" |
| V01-C3 side note | Outside the model | The sentences of 2.6 for no spring and for a spring that pushes away; "from the rig's numbers the run-away doubles its distance in 0.0658 s" (ch:L47) | none | — | — |
| V01-C4 | The motion as a cosine | "Released at rest, the block follows x = x0 cos ωn t. Give it a push as well and it swings further: x = x0 cos ωn t + (v0/ωn) sin ωn t. Its amplitude is X = √(x0² + (v0/ωn)²). Its velocity is v = −x0 ωn sin ωn t + v0 cos ωn t." The sign rule: right is positive, a push toward the left is a negative v0 | V01-FIG3 (part 3): the second start (x0 = 12 mm, v0 = +0.32 m/s), amplitude 20.0 mm and first peak at 0.0464 s marked (ch:L22) | — | "Pulled 12 mm and pushed outward, will the swing be more or less than 12 mm?" |
| V01-C5 | Where it is fastest, and the energy | "At the ends of the swing the block stops for an instant and all the energy is in the spring. At the centre the spring is slack and all the energy is in the moving block, so that is where it is fastest. The total stays the same: ½ k X²." | V01-FIG4: energy bars at the end, at one eighth of a period and at the centre (0.200 J; 0.100 J and 0.100 J; 0.200 J; ch:L10 to L12) | M-d | "Where is the block fastest: at the ends or in the middle?" |
| V01-C6 | The hanging mass and the static deflection | "Hang the same spring and block vertically. The block settles lower, by δst = m g/k (24.5 mm for the rig, ch:L7), and swings about that new rest position at exactly the same rate. So ωn = √(g/δst): if the mounts behave like ideal springs, stretching in proportion to the load both at rest and while bouncing (steel coil springs nearly do, rubber mounts do not), measure how far a machine sinks on them and you know its natural frequency." Direction: up is positive in this topic (VC2; FV-3) | V01-FIG5: the vertical rig, unstretched length, rest position δst lower, x measured up from the rest position | M-c | "Will the hanging block swing faster, slower, or at the same rate as the horizontal one?" |
| V01-C7 | The same idea for a disc on a shaft | "A disc on the end of a shaft that is held at its other end twists back and forth the same way. The disc's inertia J plays the part of the mass and the shaft's torsional stiffness kt the part of the spring: ωn = √(kt/J). For a solid round shaft kt = G π d⁴ / (32 L)." Jp is named in words, "the polar second moment of area" | V01-FIG6: a disc on a shaft held at its far end, the twist θ and its positive sense marked | — | "A thicker shaft of the same length: faster or slower twisting?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision VD-2). Controls: Play, Reset this, one activity action, More, Next (five at most, X1, V2). The stage shows the rig and, beside it, one empty time axis on which the motion draws its own trace (VN5, the only X1 exception, justified because the period cannot be seen without a trace); on entry at most the two rig figures with units, "2.50 kg" and "1000 N/m". No Plant visit (VN4, VD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (V01-A001) | Pull and let go | "Pull the mass to one side and let it go." | The block: drag along the guide, or the pull choices 10 mm, 20 mm, 30 mm (one selector, the button equivalent of the drag, X9); Play releases it | After one release: "The mass came back every 0.314 s." After a second release with a different pull: "The mass comes back every 0.314 s, whether you pull it {a} mm or {b} mm." ({a}, {b}: the two latest different pulls; ch:L17 to L20) | ωn = √(k/m) = 20.0 rad/s = 3.18 Hz; the trace table; "Why does the pull not matter?" (the C3 sentence); the card "Pull and push": x0 = 12 mm, v0 = +0.32 m/s, with "Pulled 12 mm and pushed outward at 0.32 m/s, the mass swings 20.0 mm each way, in the same 0.314 s." (ch:L22) |
| 2 (V01-A002) | Change the mass or the spring | "Choose a heavier mass or a stiffer spring and let it go again." | What-if selector: As built, Four times the mass, Four times the stiffness; Play | Four times the mass: "With four times the mass each swing takes twice as long: 0.628 s instead of 0.314 s." Four times the stiffness: "With a spring four times as stiff each swing takes half as long: 0.157 s instead of 0.314 s." As built: "As built, each swing takes 0.314 s." (ch:L27 to L29) | The two latest traces on the fixed scale; twice the mass 0.444 s and half the mass 0.222 s (ch:L30, L31); the ratio rule |
| 3 (V01-A003) | Follow the energy | "Press Show energy, let the mass go and watch the two bars." | Action button Show energy; Play | "The energy passes between the spring and the mass, and the two together always make 0.200 J." (ch:L8, L10 to L16) | Fastest at the centre, 0.400 m/s = ωn X; equal shares at one eighth of a period, x = 14.1 mm, 0.100 J each (ch:L11) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| V01-A001 | LO3 (main), LO1, LO2 | Paused; block held at +20 mm; empty time axis 0 to 1.571 s, displacement ±37.5 mm, gridlines every 10 mm (fixed scale VP1: 30 mm is 80 % of the half-height; v01:L169) | Explored after two releases with different pulls; no score (X7); replay free | The observation sentence with model values; a zero pull gives the zero-swing sentence of 2.6 and a flat trace | P004, P105, P106 ask the same without the rig |
| V01-A002 | LO3, LO1 | Paused; As built; block held at +20 mm; displacement ±25 mm (v01:L170); the same time axis | Explored after one what-if other than As built has been played | The observation sentence for the choice | P004, P008, P105 |
| V01-A003 | LO4 | Paused; As built at +20 mm; the energy bars replace the trace (two bars and a total line, full scale 0.25 J, v01:L171); the trace stays available in More | Explored after Show energy and one Play | The observation sentence; "Why?" explains ½ k x² and ½ m v² | P001, P005, P107, P108 |

Handle details. Drag moves the block along the guide in whole millimetres from −30 mm to +30 mm; the arrow keys step 1 mm; Space plays and pauses; at ±30 mm the drag stops with the sentence of 2.6. A release commits one new run (master U4: a changed valid commit creates one run; an identical snapshot may reuse its result). The guess, where offered, is a choice of three ("longer", "shorter", "the same") before Play in A001 and A002, never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Natural frequency from m and k | P001 | P005 |
| M2 Natural frequency from the static deflection | P002 | P007 |
| M3 Natural frequency of a disc on a shaft (kt from the shaft) | P003 | P006 |
| M4 Free response from x0 and v0 (amplitude, phase, x and v at a time) | P001 | P005 |
| M5 Energy: greatest speed, speed at a position | P001 | P005 |
| M6 Period scaling with mass and stiffness | P004 | P008 |

Mapping to the chapter plan's case names: P001 = plan V01-W1, P002 = V01-W2, P005 = V01-P1, P006 = V01-P2, P007 = V01-P3. P003, P004 and P008 are new in this file (finding 5.5-F3). All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P002, P004, P007, P008 introductory; P001, P003, P005, P006 intermediate. Each worked case shows given and unknown, a diagram (the rig in the case's state), the principle, substitutions with units, the signed result and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. Each case opens the exact case in the Experiment where the rig can show it (P001, P004, P005; the others are not rig cases and have no lab link). Answers are checked with the rule of 3.6. The intermediate values of the steps (ωn t, its cosine and sine, the two velocity terms, the starting energies) are printed at v01:L238 to L250.

**V01-P001 (worked; M1, M4, M5).** A block of 5 kg on a spring of 4500 N/m. At t = 0 it is 8 mm to the right of rest and moving left at 0.45 m/s. Find the frequency, the amplitude, the position and velocity at 0.05 s, the greatest speed, the energy, and the speed as it passes 8 mm to the right on the way back.
1. Signs: right is positive, so x0 = +0.008 m and v0 = −0.45 m/s.
2. ωn = √(k/m) = √(4500/5) = √900 = 30.0 rad/s; fn = 30/2π = 4.77 Hz; Tn = 1/fn = 0.209 s.
3. v0/ωn = −0.45/30 = −0.015 m = −15.0 mm. X = √(8² + 15²) mm = 17.0 mm.
4. At t = 0.05 s, ωn t = 1.5 rad: x = 8 cos 1.5 + (−15) sin 1.5 = 8(0.0707) − 15(0.9975) = −14.4 mm, that is 14.4 mm left of rest. v = −x0 ωn sin ωn t + v0 cos ωn t = −0.008(30)(0.9975) + (−0.45)(0.0707) = −0.271 m/s, moving left.
5. Greatest speed ωn X = 30 × 0.017 = 0.510 m/s. Energy E = ½ k X² = ½ × 4500 × 0.017² = 0.650 J. Check from the start: ½ k x0² + ½ m v0² = 0.144 + 0.506 = 0.650 J.
6. Passing +8 mm: |v| = ωn √(X² − x²) = 30 √(17² − 8²) mm/s = 30 × 15 = 450 mm/s = 0.450 m/s, now moving right. It is the starting speed, as it must be: same place, same energy.
Answers: 30.0 rad/s, 4.77 Hz, 0.209 s; 17.0 mm; −14.4 mm and −0.271 m/s at 0.05 s; 0.510 m/s; 0.650 J; 0.450 m/s (ch:L33 to L35; v01:L53 to L59). Interpretation: the push makes the swing larger than the pull alone (17 mm, not 8 mm).

**V01-P002 (worked; M2).** A machine of 120 kg settles 6.0 mm when it is lowered onto its springs. Find its natural frequency and the total stiffness of the springs.
1. δst = 0.0060 m (millimetres must be changed to metres before the square root).
2. ωn = √(g/δst) = √(9.80665/0.0060) = 40.4 rad/s; fn = 6.43 Hz; Tn = 0.155 s. The mass is not needed for the frequency.
3. k = m g/δst = 120 × 9.80665/0.0060 = 196 133 N/m = 196 kN/m. Check: √(k/m) = √(196 133/120) = 40.4 rad/s.
Answers: 40.4 rad/s, 6.43 Hz, 0.155 s; 196 kN/m (ch:L36, L37; v01:L61, L62). With g = 9.81 m/s² the frequency is 40.44 instead of 40.43 rad/s (v01:L63; FV-11): both are accepted.

**V01-P003 (worked, new; M3).** A disc with J = 0.06 kg·m² is fixed to the free end of a solid steel shaft 12 mm in diameter and 0.6 m long; the other end is held. G = 80 GPa (FV-10). The disc is twisted 3° and released. Find kt, the natural frequency, the greatest angular speed and the angle after 0.005 s and 0.010 s.
1. Jp = π d⁴/32 = π (0.012)⁴/32 = 2.04 × 10⁻⁹ m⁴.
2. kt = G Jp/L = 80 × 10⁹ × 2.036 × 10⁻⁹/0.6 = 271 N·m/rad.
3. ωn = √(kt/J) = √(271.4/0.06) = 67.3 rad/s; fn = 10.7 Hz; Tn = 0.0934 s.
4. θ0 = 3° = 0.0524 rad, released at rest, so θ = θ0 cos ωn t. Greatest angular speed ωn θ0 = 67.26 × 0.0524 = 3.52 rad/s.
5. At 0.005 s: ωn t = 0.336 rad, cos = 0.944, θ = 2.83°. At 0.010 s: ωn t = 0.673 rad, cos = 0.782, θ = 2.35° (still on the starting side, turning back).
Answers: 271 N·m/rad; 67.3 rad/s, 10.7 Hz, 0.0934 s; 3.52 rad/s; 2.83° and 2.35° (v01:L64 to L74).

**V01-P004 (worked, new; M6).** A test rig swings once every 0.40 s. (a) The pull is doubled. (b) The block is replaced by one 1.5 times as heavy, with the same spring. (c) With the heavier block, what change of stiffness brings the period back to 0.40 s?
1. Tn = 2π √(m/k): the pull is not in it, and Tn changes with the square root of m/k.
2. (a) Tn stays 0.400 s.
3. (b) Tn becomes 0.40 × √1.5 = 0.490 s. Not 0.60 s: the period grows with the square root of the mass.
4. (c) m/k must return to its old value, so k must also be 1.5 times as large.
Answers: 0.400 s; 0.490 s; stiffness 1.5 times (v01:L75 to L80). Lab link: A002 shows the same rule with four times the mass.

**V01-P005 (practice; M1, M4, M5).** A block of 0.8 kg on a spring of 500 N/m. At t = 0 it is 7 mm to the left of rest and moving right at 0.6 m/s. Find the frequency, the amplitude, the position and velocity at 0.10 s, the energy, and the speed as it passes 15 mm to the right of rest.
Hints: (1) "Write the signs first: left of rest is negative." (2) "ωn = √(k/m); then v0/ωn in millimetres."
Solution: x0 = −0.007 m, v0 = +0.6 m/s. ωn = √(500/0.8) = 25.0 rad/s; fn = 3.98 Hz; Tn = 0.251 s. v0/ωn = 24.0 mm; X = √(7² + 24²) = 25.0 mm. At 0.10 s, ωn t = 2.5 rad: x = −7 cos 2.5 + 24 sin 2.5 = −7(−0.8011) + 24(0.5985) = +20.0 mm (19.97); v = −x0 ωn sin 2.5 + v0 cos 2.5 = 0.105 − 0.481 = −0.376 m/s, moving left. Greatest speed 0.625 m/s; E = ½ × 500 × 0.025² = 0.156 J. Passing +15 mm: 25 √(25² − 15²) = 500 mm/s = 0.500 m/s (ch:L38 to L40; v01:L81 to L87).

**V01-P006 (practice; M3).** A disc with J = 0.25 kg·m² is fixed to the free end of a solid steel shaft 20 mm in diameter and 0.5 m long, held at its other end; G = 80 GPa. The disc is twisted 2° and released. Find kt, the natural frequency, the greatest angular speed and the angle after 0.01 s.
Hints: (1) "Find Jp = π d⁴/32 with d in metres." (2) "Then kt = G Jp/L and ωn = √(kt/J)."
Solution: Jp = 1.571 × 10⁻⁸ m⁴; kt = 2513 N·m/rad; ωn = 100.3 rad/s, fn = 16.0 Hz, Tn = 0.0627 s; θ0 = 0.0349 rad, greatest angular speed 3.50 rad/s; at 0.01 s, ωn t = 1.003 rad, θ = 2° × cos 1.003 = +1.08° (ch:L41 to L43; v01:L88 to L95).

**V01-P007 (practice; M2).** A motor settles 2.5 mm on its mounts. Find its natural frequency, and the speed in rev/min at which a motor would turn once for every swing.
Hints: (1) "Change 2.5 mm to metres first." (2) "One turn per swing means N = 60 fn."
Solution: ωn = √(9.80665/0.0025) = 62.6 rad/s; fn = 9.97 Hz; Tn = 0.100 s; N = 60 × 9.968 = 598 rev/min (ch:L44; v01:L97). Interpretation: a motor running near 600 rev/min would push this system almost exactly at its own rate (bridge to V03).

**V01-P008 (practice, new; M6).** A rig vibrates at 5.0 Hz. Its spring is replaced by one 4 times as stiff and its block by one 2 times as heavy. Find the new frequency and period. By how many times must the original block's mass be multiplied to bring the frequency back to 5.0 Hz with the new spring?
Hints: (1) "fn grows with √(k/m)." (2) "What happens to k/m when k is 4 times and m is 2 times?"
Solution: fn = 5.0 × √(4/2) = 7.07 Hz; Tn = 0.141 s. For 5.0 Hz again, k/m must return to its old value: the mass must be 4 times the original (v01:L98 to L102).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; whether to rotate parameter sets is left to faculty, FV-8). No item depends on the current Experiment case. Answers are computed by `reference/v01_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| V01-P101 | LO1 | "A disc with an inertia of 0.032 kg·m² is on a shaft of torsional stiffness 800 N·m/rad. Find its natural frequency in Hz and its period." | fn = 25.2 Hz; Tn = 0.0397 s (ωn = 158 rad/s) (v01:L105, L106) | (1) "ωn = √(kt/J), in rad/s." (2) "fn = ωn/2π; Tn = 1/fn." | If 158 Hz: "158 is ωn in rad/s. Divide by 2π for Hz." If 993 Hz: "Divide ωn by 2π, do not multiply." If 0.00632: "Inertia goes underneath: ωn = √(kt/J)." (v01:L107) |
| V01-P102 | LO1 | "A pump of 60 kg sinks 4.0 mm when it is lowered onto its mounts. Find its natural frequency in Hz and the total stiffness of the mounts." | fn = 7.88 Hz (ωn = 49.5 rad/s); k = 147 kN/m (147 100 N/m) (v01:L108, L109); g = 9.81 gives 7.88 Hz too (v01:L110) | (1) "ωn = √(g/δst), with δst in metres." (2) "k = m g/δst." | If 0.249 Hz or 1.57 rad/s: "The static deflection must be in metres: 4.0 mm = 0.0040 m." (v01:L111) |
| V01-P103 | LO2 | "A block of 3 kg on a spring of 2700 N/m is 5 mm to the right of rest and moving right at 0.36 m/s when the clock starts. Find the amplitude and the position at 0.08 s." | X = 13.0 mm; x(0.08 s) = +4.42 mm (right of rest) (v01:L112 to L117) | (1) "ωn = √(k/m), then v0/ωn in mm." (2) "x = x0 cos ωn t + (v0/ωn) sin ωn t, with ωn t in radians." | If 17 mm: "The two parts are at right angles in time: X = √(x0² + (v0/ωn)²), not their sum." If 5 mm: "The starting speed adds to the swing." If −3.69 mm: "Include the (v0/ωn) sin ωn t term." If 5.50 mm: "Use radians, not degrees, for ωn t." (v01:L118, L119) |
| V01-P104 | LO2 | "A block of 0.5 kg on a spring of 800 N/m is struck at its rest position and starts moving left at 0.6 m/s. Where is it at 0.03 s, and when does it first reach its leftmost point?" | x(0.03 s) = −14.0 mm (14.0 mm left of rest); first leftmost at 0.0393 s (a quarter period) (v01:L120 to L127) | (1) "Left is negative: v0 = −0.6 m/s, x0 = 0." (2) "With x0 = 0, x = (v0/ωn) sin ωn t." | If +14.0 mm: "The block was moving left, so v0 is negative and it is left of rest." (v01:L128) If 0.157 s: "That is a whole period; the leftmost point comes a quarter of the way through." |
| V01-P105 | LO3 | "A rig swings once every 0.30 s. Its block is replaced by one 2.25 times as heavy, on the same spring. How long does one swing take now? Answer without working out k or m." | 0.450 s (v01:L129, L130) | (1) "Tn grows with √m." (2) "√2.25 = 1.5." | If 0.675 s: "The period grows with the square root of the mass, not the mass itself." If 0.200 s: "A heavier block swings more slowly, so the period gets longer." |
| V01-P106 | LO3 | "A rig of 1.5 kg on 2400 N/m swings once every 0.157 s. Choose every change that leaves the time of one swing unchanged: (a) pull it twice as far; (b) double the mass; (c) double both the mass and the stiffness; (d) hang the same rig vertically; (e) double the stiffness." | Exactly {a, c, d} (v01:L131 to L137: b gives 0.222 s, e 0.111 s) | (1) "Which of these change k/m?" (2) "Gravity moves the rest position only." | Missing (a): "The pull changes the size of the swing, not its time." Missing (d): "Hanging it lowers the rest position by m g/k; the rate stays √(k/m)." Choosing (b) or (e): "That changes k/m, so it changes the period." |
| V01-P107 | LO4 | "A block of 1.2 kg on a spring of 750 N/m is pulled 24 mm and released. How fast is it moving as it passes 12 mm from its rest position?" | 0.520 m/s (greatest speed 0.600 m/s) (v01:L138 to L143) | (1) "Energy at release ½ k X² = energy at 12 mm ½ k x² + ½ m v²." (2) "\|v\| = ωn √(X² − x²)." | If 0.300 m/s: "Half way out is not half speed: the speed is ωn √(X² − x²)." (v01:L144) If 0.600 m/s: "That is the speed at the centre." |
| V01-P108 | LO4 | "A block of 2 kg on a spring of 1800 N/m swings 30 mm each way. Where is the energy shared equally between the spring and the moving block, and how much is each share?" | x = ±21.2 mm; each share 0.405 J (total 0.810 J) (v01:L145, L146) | (1) "Total E = ½ k X²." (2) "Equal shares: ½ k x² = ½ E, so x = X/√2." | If 15 mm: "At half the amplitude the spring holds only a quarter of the energy (0.203 J). The spring energy grows with x²." (v01:L147) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FV-8: rtol = 0.01 for every quantity (accepts three-figure rounding, g = 9.81 and π = 3.14, rejects every slip of 3.5), and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| angular frequency | 0.01 rad/s | displacement or amplitude | 0.05 mm |
| frequency | 0.001 Hz | speed | 0.001 m/s |
| period or time | 0.0001 s | angular speed | 0.001 rad/s |
| stiffness | 1 N/m (torsional: 0.1 N·m/rad) | angle | 0.01° |
| energy | 0.0005 J | factor (P004 c, P008) | 0.01 |

A direction is part of the answer: a signed field takes the sign (P001, P005, P103, P104); a sentence answer takes "left" or "right". Multiple choice (P106) is marked on the exact set. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (draft): "A mass on a spring swings at a rate set by the mass and the spring alone. A bigger pull gives a bigger swing in the same time."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Natural frequency | ωn = √(k/m); ωn = √(kt/J) | linear spring, no damping |
| In cycles and time | fn = ωn/2π; Tn = 1/fn = 2π/ωn | ωn in rad/s |
| From the static deflection | ωn = √(g/δst) | δst in metres |
| Solid round shaft | kt = G π d⁴/(32 L) | elastic shaft |
| Motion | x = x0 cos ωn t + (v0/ωn) sin ωn t; X = √(x0² + (v0/ωn)²) | ωn t in radians |
| Energy | ½ m v² + ½ k x² = ½ k X²; greatest speed ωn X | no losses |

- **Limitations** (VE2, VE3): no damping, so the model swings for ever; a real machine slows down (V02). The spring is massless and linear. No statement about stress, comfort or safety.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Free damped vibration (V02), linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): stage = rig with the time axis beside it (VN5); instruction above, observation below in a fixed place; controls directly under the stage. Desktop: rig left, trace right, inspector minimal (no parameter panel). Mobile: rig, then trace below it, instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): numbers, equation, trace table, scrubber, step buttons, playback rate, Undo, Pull and push card |
| Parameter schema | No numeric input in the Experiment. A001: pull by drag, keys (1 mm) or the three pull choices; A002: three what-if choices; A003: Show energy. Every choice is a committed case of the model; hidden effective values (m, k, x0, v0) are listed in More and exported |
| Diagram | Wall and guide in the ground token; spring drawn as a coil whose length follows x(t) (illustrative coil count, not a physical claim); block in the input token with a "2.50 kg" label; a rest-position mark and "+x" arrow; a dot on the block's centre that the trace follows. All positions come from `query(t)`; the renderer computes nothing (master U7, A3). Text alternative: "Block 14.1 mm right of rest, moving left at 0.283 m/s, at 0.0393 s." (values from the query) |
| Visualization policy (U7) | `2d-only` on the one experiential surface: the motion is along one line and every objective is a period, a displacement or an energy that a flat drawing and a trace show fully. No 3D dependency or asset |
| Plot (trace) | One series: displacement x (mm) against time t (s). Axes: t from 0 to 1.571 s, ticks every 0.25 s; x symmetric, ±37.5 mm (A001) or ±25 mm (A002, A003), gridlines every 10 mm; printed scale; it never rescales within an activity (VP1). The trace is drawn up to the cursor as playback runs (principle 1 of the plan). A002 keeps the previous case's trace as a dashed comparison line, labelled with its case name. Peaks carry a dot (VP6). Accessible numeric alternative: the trace table in More (t, x, v, energies) at the sample grid, units in headers |
| Energy bars (A003) | Two bars (spring, moving block) and a total line, full scale 0.25 J, labelled in J; values from the query at the cursor |
| Playback | Model time and screen time are distinct (U4, VP7): Play advances model time at a stated slow-motion factor, proposed 4 (one preset swing lasts 1.26 s on screen, v01:L172; `[New]`, not measured), with the badge "Slowed 4 times". Model time is computed from the elapsed clock divided by the factor, never accumulated per frame. More: rates 4, 10 and 1 ("Real speed"), a scrubber 0 to 1.571 s with exact entry, step buttons of 0.01 s. Play stops at the end of the axis with the sentence of 2.6. Section change, hidden tab or unmount pauses (U4). Reduced motion: no transitions; playback stays learner-controlled |
| Construction | Not applicable: no graphical construction method is taught in V01 (L3) |
| Compare, feedback, saved observation | A002 compare is between two immutable runs on the same axes, with the changed input named (U5). The learner may save an observation (text) with the current run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "V01"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "V-x-eq-v1"; `variant`; `parametersSI` (every key of 2.2 for the variant, including hidden effective values); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, and "g = 9.80665 m/s²"); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.5 as a Numeric with its status and, for `underdetermined`, its reason; δst omitted for torsional); `sampling` (coordinate "t", unit "s", start 0, end, intervals N, endpoints included, step); `cursor` (t and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV** (the trace table, one row per sample plus the cursor row marked in a `row` column): translational headers `row,t_s,x_m,v_m_per_s,a_m_per_s2,spring_energy_J,motion_energy_J,total_energy_J,status,reason`; torsional `row,t_s,theta_rad,omega_rad_per_s,alpha_rad_per_s2,shaft_energy_J,motion_energy_J,total_energy_J,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. The JSON record is the metadata companion. Values come from the model, never from the page.

**Print record:** objective, inputs (m, k, x0, v0), the rig drawing and trace at the cursor, the learner's observation, results (ωn, fn, Tn, X, E), assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in v01 output; the chapter output prints 5 to 7 significant figures and is cited where it holds the number (finding 5.5-F4). **Model tolerance** (master S4 form, VM4): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: ωn for frequencies, Tn for times and periods, X (or x0 if X = 0 is not the case) for displacements, ωn X for speeds, ωn² X for accelerations, E for energies, the expected value for stiffness and Jp; for the zero-swing case F12, atol = 1 × 10⁻¹⁵ in SI units. All inputs SI; angles in degrees only for reading.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| V01-F0 | Starter hand-check: translational, m = 2, k = 200, x0 = 0.01, v0 = 0; query t = π/20 | ωn = 10 rad/s; E = 0.01 J; x(π/20) = 0 (atol 1e−15 m; computed 6.1e−19 m closed form) | ch:L313, L314; v01:L174 to L176 | Starter check kept; executed 22 December 2026, correct |
| V01-F1 | Preset: m = 2.5, k = 1000, x0 = 0.02, v0 = 0; queries t = Tn/8, Tn/4, Tn/2, Tn, 5 Tn | ωn = 20; fn = 3.18309886183791; Tn = 0.314159265358979; X = 0.02; vmax = 0.4; amax = 8; E = 0.2; δst = 0.024516625. At Tn/8: x = 0.014142135623731, v = −0.282842712474619, energies 0.1 and 0.1. At Tn/4: x = 0, v = −0.4. At Tn/2: x = −0.02, v = 0. At Tn and 5 Tn: x = 0.02, v = 0 | ch:L5 to L16; v01:L5 to L16 | Ordinary nominal case, energy, periodicity |
| V01-F2 | Second start: m = 2.5, k = 1000, x0 = 0.012, v0 = 0.32; queries t = 0.05, 0.10 | v0/ωn = 0.016; X = 0.02; ψ = 0.927295218001612 rad (53.130102354156°); first peak 0.0463647609000806 s; x(0.05) = 0.019947163427344, v(0.05) = −0.0290562984760904; x(0.10) = 0.0095549967906452, v(0.10) = −0.351398370133249; E = 0.2 | ch:L21 to L25; v01:L22 to L29 | Starting velocity, phase |
| V01-F3 | m = 10, k = 1000, x0 = 0.02, v0 = 0 | ωn = 10; fn = 1.59154943091895; Tn = 0.628318530717959; vmax = 0.2; E = 0.2 | ch:L28; v01:L31 to L35 | What-if: four times the mass |
| V01-F4 | m = 2.5, k = 4000, x0 = 0.02, v0 = 0 | ωn = 40; fn = 6.36619772367581; Tn = 0.15707963267949; vmax = 0.8; E = 0.8 | ch:L29; v01:L36 to L40 | What-if: four times the stiffness |
| V01-F5 | m = 5, k = 1000, x0 = 0.02, v0 = 0 | ωn = 14.142135623731; Tn = 0.444288293815837; vmax = 0.282842712474619 | ch:L30; v01:L41 to L45 | More: twice the mass |
| V01-F6 | m = 1.25, k = 1000, x0 = 0.02, v0 = 0 | ωn = 28.2842712474619; Tn = 0.222144146907918; vmax = 0.565685424949238 | ch:L31; v01:L46 to L50 | More: half the mass |
| V01-F7 | Preset rig released at rest from x0 = 0.010, 0.020 and 0.030 | Tn = 0.314159265358979 for all three (timed route C agrees to 1e−14) | ch:L17 to L20; v01:L6, L17, L18 | Property: period independent of the pull (LO3) |
| V01-F8 | Preset rig hung vertically (static-deflection helper, m = 2.5, δst = 0.024516625) | k = 1000; ωn = √(g/δst) = 20; route C rest position 0.024516625 | ch:L7; v01:L19 to L21 | Gravity moves the rest position only |
| V01-F9 | m = 2.5, k = 0, x0 = 0.02, v0 = 0 | `invalid-input`, `v01.stiffness-zero`, sentence of 2.6 | ch:L46 | Zero stiffness, distinct state |
| V01-F10 | m = 2.5, k = −1000, x0 = 0.02, v0 = 0 | `invalid-input`, `v01.stiffness-negative`, sentence of 2.6. The doubling time 0.0658478948462408 s is for the C3 side note only | ch:L47, L48; v01:L160, L161 | Negative stiffness, distinct state |
| V01-F11 | m = 0 and m = −1, k = 1000, x0 = 0.02, v0 = 0 | `invalid-input`, `v01.mass-not-positive` | by rule (2.6) | Invalid mass |
| V01-F12 | m = 2.5, k = 1000, x0 = 0, v0 = 0; query t = 0.1 | run `valid`; ωn = 20; X = 0; E = 0; ψ and first peak `underdetermined`, reason "the mass does not move"; x(0.1) = 0, v(0.1) = 0 | v01:L150 to L156 | Zero-swing boundary |
| V01-F13 | m = 2.5, k = 1000, x0 = 0, v0 = 25 | `invalid-input`, `v01.swing-too-large` (X = 1.25 m > 1 m); v0 = 20 gives X = 1 m exactly and is valid | v01:L157 to L159 | Invalid cross-field and its boundary |
| V01-F14 | Preset run; queries t = −0.01, t = 60, t = 60.001 | −0.01 and 60.001: `unsupported`, `v01.time-out-of-range`; t = 60: valid (endpoint included), x = 0.0199219164503761, v = 0.0353114425886905 (route B agrees to 4.9e−12 of X) | v01:L235 to L237; rule (2.6, 2.8) | Query domain |
| V01-F15 | Preset with v0 = NaN; preset with an extra key `c` | `invalid-input`, `v01.not-valid` | by rule (master S2) | Non-finite and unknown key |
| V01-F16 | P001: m = 5, k = 4500, x0 = 0.008, v0 = −0.45; query t = 0.05 | ωn = 30; fn = 4.77464829275686; Tn = 0.20943951023932; X = 0.017; ψ = −1.08083900054117 rad; first peak 0.173411543554614 s; x(0.05) = −0.0143965271857192; v(0.05) = −0.271230537535439; vmax = 0.51; amax = 15.3; E = 0.65025; speed at x = 0.008 = 0.45 | ch:L33 to L35; v01:L53 to L59 | Worked case |
| V01-F17 | P002: static-deflection helper, m = 120, δst = 0.006 | ωn = 40.4282285868014; fn = 6.43435242003851; Tn = 0.155415795517463; k = 196133 | ch:L36, L37; v01:L61 to L63 | Worked case |
| V01-F18 | P003: shaft helper G = 8e10, d = 0.012, L = 0.6; torsional J = 0.06, kt from the helper, θ0 = 0.0523598775598299, ω0 = 0; queries t = 0.005, 0.010 | Jp = 2.03575203952619e−9; kt = 271.433605270158; ωn = 67.2598945967752; fn = 10.7047446969166; Tn = 0.0934165202732988; greatest angular speed 3.52171984577421; θ(0.005) = 0.0494267968988954; θ(0.010) = 0.0409561638649465; E = 0.372075320163598 | v01:L64 to L74 | Worked case, torsional |
| V01-F19 | P004: any rig with Tn = 0.4; mass × 1.5; then mass and stiffness × 1.5 | 0.489897948556636 s; 0.4 s | v01:L75 to L80 | Worked case, scaling |
| V01-F20 | P005 speed check: m = 0.8, k = 500, x0 = −0.007, v0 = 0.6; speed at x = +0.015 | 0.5 (route B search 0.500000000000004) | v01:L87 | Energy route against motion route |
| V01-F21 | P005: as F20; query t = 0.10 | ωn = 25; fn = 3.97887357729738; Tn = 0.251327412287183; X = 0.025; ψ = 1.85459043600322 rad; x(0.10) = 0.0199713367673235; v(0.10) = −0.375953544109968; vmax = 0.625; E = 0.15625 | ch:L38 to L40; v01:L81 to L86 | Practice case |
| V01-F22 | P006: shaft G = 8e10, d = 0.02, L = 0.5; J = 0.25, θ0 = 0.0349065850398866, ω0 = 0; query t = 0.01 | Jp = 1.5707963267949e−8; kt = 2513.27412287183; ωn = 100.26513098524; fn = 15.9576912160573; Tn = 0.062665706865775; greatest angular speed 3.49991332127165; θ(0.01) = 0.0187821655881395 | ch:L41 to L43; v01:L88 to L95 | Practice case, torsional |
| V01-F23 | P007: δst = 0.0025 (any m) and P008: rig at 5 Hz, k × 4 and m × 2, then m × 4 | P007: ωn = 62.6311424133394; fn = 9.96805590657542; Tn = 0.100320464629452; N = 598.083354394525 rev/min. P008: 7.07106781186548 Hz; 5 Hz | ch:L44; v01:L96 to L102 | Practice cases |
| V01-F24 | P101: torsional J = 0.032, kt = 800 | ωn = 158.113883008419; fn = 25.1646060522435; Tn = 0.0397383530631844 | v01:L105 to L107 | Assessment answer |
| V01-F25 | P102: m = 60, δst = 0.004 | ωn = 49.5142656211319; fn = 7.88044012716823; Tn = 0.126896465662171; k = 147099.75 | v01:L108 to L111 | Assessment answer |
| V01-F26 | P103: m = 3, k = 2700, x0 = 0.005, v0 = 0.36; query t = 0.08 | ωn = 30; X = 0.013; ψ = 1.17600520709514 rad; x(0.08) = 0.00441858958890758 | v01:L112 to L119 | Assessment answer |
| V01-F27 | P104: m = 0.5, k = 800, x0 = 0, v0 = −0.6; queries t = 0.03, Tn/4 | ωn = 40; X = 0.015; ψ = −π/2; x(0.03) = −0.0139805862895084; first leftmost 0.0392699081698724 s, x there −0.015 | v01:L120 to L128 | Assessment answer, sign |
| V01-F28 | P105: rig with Tn = 0.3, mass × 2.25 | 0.45 s | v01:L129, L130 | Assessment answer |
| V01-F29 | P106: m = 1.5, k = 2400 and the five changes | as built and (a), (c), (d): 0.15707963267949 s; (b) 0.222144146907918 s; (e) 0.111072073453959 s; (d) rests 0.00612915625 m lower | v01:L131 to L137 | Assessment answer, property |
| V01-F30 | P107: m = 1.2, k = 750, x0 = 0.024, v0 = 0; speed at x = 0.012 | 0.519615242270663; vmax = 0.6 | v01:L138 to L144 | Assessment answer |
| V01-F31 | P108: m = 2, k = 1800, X = 0.03 | E = 0.81; each share 0.405; x = 0.0212132034355964 | v01:L145 to L147 | Assessment answer |
| V01-F32 | Preset trace sampling, A002 cases | intervals 1000, 600, 2000; chord error bound 1.23367518339412e−4 of X | v01:L163 to L168 | Sampling policy |
| V01-F33 | Torsional J = 0.25, kt = 2513.27412287183, θ0 = 0.6, ω0 = 0 | `invalid-input`, `v01.out-of-range` (θ0 > π/6) | by rule (2.2) | Torsional domain |
| V01-F34 | Static helper turned round (revision 0.3): (m, ωn) = (2.5, 20) and (100, 20) | k = 1000 and 40000; δst = 0.024516625 for both; the forward helper on (m, δst) returns the same k and ωn | v01:L251 to L256 | The relation V04 consumes (5.5-F18) |

**Fixture data (Phase B).** `draft/fixtures.json` holds F0 to F36 as pure data (F35 and F36 are not model outputs: they are the parts of the worked steps and the values of named slips that the written sections print): ID, purpose, SI inputs, queries, every expected value with its unit, rtol, atol, the scale the atol is taken from and the output line it was read from, and the expected state of the invalid and boundary cases. It is written by `reference/make_fixtures.py`, which first re-runs `reference/v01_reference.py`, stops unless the run reproduces the committed output byte for byte, and reads every number from a named line of that output (never typed by hand); a second run gives a byte-identical file (executed 24 December 2026: 35 fixtures, 173 expected values; with F35 and F36 added for the runtime, 37 fixtures and 210 values).

Coverage of the template's categories: ordinary source-style cases F16 to F31 (new numbers, no source); independently derived nominal F0, F1; limit and zero F12, F13 (boundary X = 1 m), F14 (t = 60 s); invalid cross-field F13; invalid single-field F9 to F11, F15, F33; singular, branch and event: none exist in the valid domain (2.6), so F9 and F10 test that the two non-vibrating cases are refused, not solved; symmetry and property F7, F8, F29 and the properties of 5.2; energy balance F1, F16, F21 and 5.2; grid convergence: not applicable (no numerical method), replaced by the sampling bound F32; exact and approximate agreement: not applicable (no short form in V01).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/v01_reference.py`, exit 0, output byte-identical on a second run. Largest disagreement between routes, per quantity (v01:L221 to L234): natural period, closed form against timed Runge-Kutta, 7.95e−16 of Tn; displacement and velocity, closed form against the transition matrix, 3.53e−13 of X and 3.87e−14 of ωn X; amplitude against a search for the largest x, 1.92e−13, and against the energy of the transition-matrix state, 1.47e−14; static deflection against the mean rest position of a run with gravity, 3.25e−15; speed at a position, energy against a search on the motion, 1.34e−14; polar second moment, formula against Simpson quadrature, 0; scaled periods, 1.77e−15; equal-energy position, 2.20e−15; negative stiffness, cosh against Runge-Kutta, 5.72e−15. The times found by a search on a flat extremum (first peak 2.83e−8 of Tn; first leftmost point 1.28e−8) are limited by the flatness of the peak, as the chapter plan explains for its own search (appendix B): they are not used as fixture values. Section 7 of v01 output confirms that 40 of 40 cited chapter values print the same digits as this script. **Re-executed** 24 December 2026 (Python 3.11.9) after appending sections 11 (the helper turned round, two routes) and 12 (the manuscript's step, slip and quick-check values): exit 0, output byte-identical on a second run, ASCII only, lines 1 to 249 unchanged from revision 0.2, so every earlier citation stands. Manuscript check (24 December 2026): every decimal number of `draft/content.md` (396 tokens, 163 distinct) and every integer on its answer, step, hint and slip lines (65 tokens, 29 distinct) is found in the v01 output at its printed rounding; none is missing.

**Property tests** (to be written in T2, not executed): the period is the same for pulls of 1, 10, 20 and 30 mm; total energy at 1000 samples of a run equals ½ k X² to 1e−12 relative; x(t + Tn) = x(t) to 1e−9 X; four times the mass halves ωn and four times the stiffness doubles it; the torsional variant with (J, kt, θ0, ω0) = (m, k, x0, v0) gives identical numbers; the static-deflection helper returns ωn equal to √(k/m) for k = m g/δst.

**Sentence tests:** every number in an observation sentence equals the model value formatted by VS4; every frequency carries Hz, rad/s or rev/min (plan Q7).

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 counts with the VN5 exception); A001 two releases and the sentence; A002 compare; A003 energy bars; drag limit at 30 mm; zero pull; keyboard-only route (arrow keys, Space, the pull choices); mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and CSV); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3, C6, C7 | A001 (More) | P001, P002, P003; P005, P006, P007 | P101, P102 | F1, F8, F16 to F18, F21 to F25 |
| LO2 | C4 | A001 (trace; Pull and push) | P001; P005 | P103, P104 | F1, F2, F12, F16, F21, F26, F27 |
| LO3 | C3 | A001, A002 | P004; P008 | P105, P106 | F3 to F7, F19, F23, F28, F29 |
| LO4 | C5 | A003 | P001; P005 | P107, P108 | F1, F12, F16, F20, F21, F30, F31 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md`, draft 1.0). The plan is not edited; each is for the plan's next draft or for faculty.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The V01 observation sentences round to two figures ("0.31 s", "0.63 s", "0.16 s", "0.20 J"), while rule VS4 sets three significant figures and says every number is formatted from the model | 6.1 heading 7; VS4 | This file follows VS4: "0.314 s", "0.628 s", "0.157 s", "0.200 J". Faculty may prefer two figures for weak learners; that would be a change to VS4 |
| 5.5-F2 | The plan names cases W1, W2, P1 to P3; master L4 reserves `<topicId>-Pnnn` for problems, so "V01-P1" and "V01-P001" could be read as one ID | 6.1 heading 9; master L4 | This file uses V01-P001 to V01-P008 (worked and practice) and V01-P101 to V01-P108 (assessment), with a mapping table (3.4) |
| 5.5-F3 | Master L2 asks for one worked and one practice case per distinct method. The plan gives the torsional method a practice case only (P2), and gives the period-scaling method (LO3) and the speed-at-a-position energy step (LO4 blueprint) neither | 6.1 headings 9, 10 | Added worked P003 (torsional), worked P004 and practice P008 (scaling); added the speed-at-a-position step to P001 and P005 |
| 5.5-F4 | The chapter output prints 5 to 7 significant figures, too few for the 1e−9 relative fixture tolerance of VM4 (for example ch:L35 prints x(0.05 s) to 7 figures) | VM4; appendix B | `reference/v01_reference.py` prints full precision and checks 40 cited chapter values at their printed digits (v01:L178 to L219) |
| 5.5-F5 | Activity 1's handle offers a drag and buttons 10, 20, 30 mm, plus Play; the plan does not say whether the three buttons count against the five controls of X1, nor the drag's range, step, sign or the zero-pull case | 6.1 heading 7; X1, X9 | The three pulls are one selector (the button equivalent of the drag, X9; selectors are outside the five-control count, X1); drag −30 to +30 mm in 1 mm steps with a stop sentence; zero pull is the zero-swing state (2.6) |
| 5.5-F6 | Activity 3 shows energy bars, and VN5 allows one live trace beside the rig. The plan does not say whether the trace and the bars appear together | 6.1 heading 7; VN5 | The bars replace the trace in A003; the trace stays in More |
| 5.5-F7 | The "second start" (x0 = 12 mm, v0 = +0.32 m/s) is in the plan's reference table but in no activity or case | 6.1 heading 5 | Placed in More of A001 as the "Pull and push" card and as fixture F2 |
| 5.5-F8 | The phase ψ is given as atan2(v0/ωn, x0) with values −61.9° and 106.3°, but its range and the time of the first peak for a negative ψ are not stated | 6.1 headings 4, 9 | Range (−180°, 180°]; first peak at (ψ + 2π)/ωn for ψ < 0 (2.4) |
| 5.5-F9 | VM1 gives V01 the free response and the torsional equivalent but does not name an owner for the static-deflection relation δst = m g/k (ωn = √(g/δst)), which V01 teaches (C6) and V04 uses to choose mounts (6.4 heading 4: δst = g/ωn²). Two topics computing it would break master P2 | VM1; 6.4 heading 4 | This file claims it for V01 (2.7, item 4) and lists V04 as a candidate consumer; the edge needs approval |
| 5.5-F10 | The plan's symbol list uses J for the mass moment of inertia and, in 6.1 heading 4, Jp for the polar second moment of area; the two are easily confused by a weak learner | VS1, VS3; 6.1 heading 4 | Kept, with Jp always named "polar second moment of area" in words; for FV-2 |
| 5.5-F11 | No model domain (ranges of m, k, x0, v0, J, kt, θ0), query time range or cross-field limit is given, though master S1 forbids unspecified ranges | VM2, VM3 | Proposed in 2.2, 2.3 and 2.8 as `[New]` test bounds |
| 5.5-F12 | No marking tolerance for calculated answers is given (FV-8 open) | 6.1 heading 10; FV-8 | Proposed in 3.6, S4 form, pending FV-8 |

Reconciliation with the sibling specifications (revision 0.3, after `grep -rn "V01" topics/*/SSOT.md` on `integration/wave1-2026-12-22` and a read of the chapter plan). Adopted items change only this file; the statements they make stale elsewhere are listed in the last column for the coordinator, not edited.

| ID | Request | From | Disposition |
|---|---|---|---|
| 5.5-F16 | V02 hands c = 0 back to V01 at run time; V01's row said "tests only" | V02 5.5-F13, F14 | **Adopted** (2.7 row V02): one owner of the undamped response (master P2) is better served by a call than by a second formula. Stale: V02 5.5-F14 and its section 7 reversal row ("V01 not edited") |
| 5.5-F17 | V03 reaches V01 item 2 through V02 at c = 0 | V03 5.5-F14 | **Adopted** (2.7 row V03), as "through V02, never directly", so V03 keeps one upstream edge for the free part. Stale: V03 5.5-F14 ("V01 not edited") |
| 5.5-F18 | V04 needs δst = m g/k and, for its mount design, k = m ωn² and δst = g/ωn² from a wanted ωn; VM1 lists no V04 → V01 edge | V04 2.6, 5.5-F7 | **Adopted**: item 4 now covers both directions and a third static helper `staticDeflectionForFrequency` is added (2.3, 2.7; fixture F34; v01:L251 to L256). The edge still needs approval with V04's cycle. Stale: V04 2.6 ("V01's static model needs a variant that takes ωn") and V04 5.5-F7 |
| 5.5-F19 | The helper's range of ωn | this file | 1 × 10⁻⁵ to 1 × 10⁵ rad/s `[New]`. A V04 design asks for ωn = ω/r with ω from 1 × 10⁻³ to 1 × 10⁵ rad/s and r from 1.41 to 20, that is from 5 × 10⁻⁵ to 7.1 × 10⁴ rad/s (V04 2.2 limits k itself). Corrected on 24 December 2026: the range first written, 0.1 to 1 × 10⁴ rad/s, did not cover those designs |
| 5.5-F20 | V05 consumes V01 items 1 and 5; V01's row said "nothing required" | V05 2.6, 5.5-F2 | **Adopted** (2.7 row V05). Stale: V05 5.5-F2 and its section 7 row ("edit V01 and V03 to list the edges") |
| 5.5-F21 | One value of g across the course: Friction uses 9.81 m/s², Vibrations 9.80665 m/s² | F01 FD-12; CH05 plan R13 | **Not adopted**: a course-wide decision for the owner and faculty (FF-7, FV-11), not one topic's. V01 keeps 9.80665 (plan VS4) as a declared constant recorded in every export; its answer rule already accepts g = 9.81 (P002, P102). If faculty choose 9.81, change one constant and re-run (section 7) |
| 5.5-F22 | J for the disc's inertia here, I in the D07 to D12 plan | V05 5.5-F5 (CX-3) | **Not adopted** here: a chapter consolidation item. V01 keeps J, with Jp always named in words (5.5-F10) |
| 5.5-F32 | The Overview lists the manifest's objectives, and the third said that the period does not change with the size of the swing, which is the answer to the opening guess | audit of 28 December 2026; `lesson.ts` guess | Reworded in 1.2, `topic.ts` and the manuscript: "say how it depends on the size of the swing". The page prints the wording of 1.2, not the manuscript's plain goals, which no page shows |
| 5.5-F33 | Which printed numbers are not model outputs | `content.ts` | Every marked answer is a model output. The parts inside printed sums (cosines, sines, products, sums of squares) and the values that known slips give are arithmetic in `content.ts`; `tests/content.test.ts` compares the parts and the named slips with fixtures F35 and F36 by name, and every printed number with the fixture values. 40.44 (P002 worked with g = 9.81) is allowed there by name. The chord error of F32 is computed inside `tests/model.test.ts` |
| 5.5-F34 | 3.5 asks for one question at a time with a navigator, and for P106 as "Choose every change" | the shared problem page | Provisional: the Assessment is one page of eight questions, and P106 is five questions of two choices each |
| 5.5-F35 | 3.3 gives each observation with no condition and a guess in activities 1 and 2 | coordinator ruling of 28 December 2026, as amended (the guess stays optional) | Each of the three activities has its guess above the stage, unmarked and optional. An observation is said when its run has been watched. The "Why?" panels and the lines under More that answer a guess appear once the learner has guessed or has done what the guess is about: two pulls released, a changed mass or spring released, or one swing watched. The two sentences about the handle (zero pull, end of travel) are unchanged; the end-of-travel sentence is said when the drag or the slider reaches 30 mm, not when the 30 mm choice is taken |
| 5.5-F36 | Specified but not built, or built in addition | 3.3, 3.7, task contract | Built 29 December 2026: the visible "explored" state, a tag on the button of each activity, kept for the visit. Not built: the Recap's next topic as a link (it is plain text). Added: the paragraph "Outside the model" of concept C3, and a drawing each for P002 and P004 that shows only what their questions give. Some quick checks follow a gist or a drawing that holds what they ask (C2, C4); C1's gist was reworded so that it does not give the force asked. `topic.ts` keeps `contentVersion` 0.1.0 |
| 5.5-F37 | Refused time, and the instruction of the third activity | coordinator rulings R24, R27, R29, R34; screen pass of 28 December 2026 | The time box took a value it could not use without a word, leaving the drawing at the earlier time: it now says the range and the time the drawing still shows. The instruction of 3.3, row 3, now names Show energy, without which the two bars stay empty. |
| 5.5-F38 | The table of the motion under More showed the whole run on entry | R25 as amended; coordinator request of 28 December 2026 | It could answer each of the three guesses before a guess or Play. It now appears, like the other answers under More, once the learner has guessed or has done what the guess is about. Until then a line under More says that the table and the other answers follow. |
| 5.5-F39 | The run adapter recorded `parametersSI` without `variant`, so the model refused its own recorded run | R35; coordinator request of 28 December 2026 | `run.ts` now records `variant` "translational" with the four numbers. The model is unchanged. |

No error was found in V01's revision 0.2 numbers on re-reading; the wording of 2.7 and 1.1 was brought into line with the adopted edges.

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F13 | LO1 has three routes (m and k; static deflection; disc and shaft) but two assessment items: P101 assesses the torsional route, P102 the static deflection; the m-and-k route is assessed inside P103, P104 and P107 | Accepted; faculty may add an item (FV-8) |
| 5.5-F14 | The Experiment has no torsional rig; the torsional route is taught in C7 and Solved problems only | Accepted (VN1 allows at most three activities); for faculty review |
| 5.5-F15 | The plan's 45-minute effort and the slow-motion factor 4 are unmeasured proposals | Kept as `[New]`; VD-11 |
| 5.5-F23 | Master S2 asks a model to refuse unknown versions and solver settings; 2.2 says "unsupported" but 2.6 gave no code | Code `v01.unsupported-snapshot` added in 2.6 |
| 5.5-F24 | ⌈axis / Tn⌉ in 2.8, taken literally, gives 6 periods and not 5 for the preset axis in floating point (1.5707963267949 s is 3 × 10⁻¹⁵ s more than 5 Tn) | Rounding guard of 1 × 10⁻⁹ added in 2.8; the F32 values are unchanged |
| 5.5-F25 | 2.6 gave no torsional sentences for a zero or negative shaft stiffness, only part of the torsional swing sentence, and nothing for a missing variant | Added in 2.6; wording for faculty review |
| 5.5-F26 | The static-deflection helper's table listed k and ωn only, while F17, F23 and F25 also expect fn and Tn, and F23 has no mass | 2.3 now says so |
| 5.5-F27 | The F10 doubling time (0.0658 s) is a number for a side note about a case the model refuses, so no model test can check it | Resolved with the runtime: the model has a separate entry, `runAwayDoublingTime`, for this one number, and `tests/model.test.ts` checks it |
| 5.5-F28 | 2.8 keeps the cursor time when a new case is committed, but the activity steps of 3.3 are "choose a pull or a what-if, then press Play": with the cursor at the end of the axis the new line would appear whole and Play would have nothing to do | Runtime, provisional: choosing a pull or a what-if holds the block at time 0 |
| 5.5-F29 | The manuscript asks the learner to compare two lines after "Reset this", while 4 says Reset restores the starting state | Runtime, provisional: Reset restores the starting state and keeps the last watched run as the dashed line. A run is watched once one swing has passed; only then does the activity speak about it |
| 5.5-F30 | Presentation choices 3.3 and 4 leave open | Runtime, provisional, following the implemented topics: three activity buttons above the stage (a selector, not one of the five controls); the pull also has a slider as the keyboard and touch form of the drag; the slow-motion rate, scrubber, steps, Undo, trace table and the Pull and push card are in More |
| 5.5-F31 | Of the runtime parts of 3.4 and 4.1: the links from a solved case into the Experiment are built (29 December 2026: P001 and P005 hold their own block, `?case=`; P004 opens the second activity; the link of P005 waits for a right answer or a shown solution, as it shows marked answers). Not built: the JSON, CSV and print exports, import and the notebook observation | Open, for the owner: the exports and the notebook need shared work |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (V01 follows D09; VD-9): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2), `Lab.tsx`, original assets V01-FIG1 to V01-FIG6 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the spring-and-mass drawing kit, the time-trace plot part, the energy bars, the slow-motion clock. None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Since the wave 1 runtime work (preview only) the folder holds `topic.ts`, `model.ts`, `run.ts`, the lesson and problem files, the Experiment and their tests; the drawings are built in code rather than kept in `assets/`. `draft/content.md` and `draft/fixtures.json` remain the manuscript and the reference data.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Phase B drafts (`draft/content.md`, `draft/fixtures.json`) | DRAFTED, not accepted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", taken as the go-ahead for Phase B. That instruction is not an item-by-item scope review, a source check or a faculty approval. Checks run: 5.1 (fixtures generated, byte-identical), 5.2 (reference re-run, manuscript numbers found) |
| Source intake (T0) | BLOCKED | No source opened (1.4, VD-12) |
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, VD-12); FV-1 to FV-4, FV-6 to FV-11; every `[Memory]` statement (FV-7) |
| Scientific and content tests | BLOCKED | Unit and browser tests of the preview draft exist (`tests/README.md`) and pass where run; they are not the qualification of master Q3, and no independent review has read them |
| Integrated browser/UX/accessibility | BLOCKED | Browser specs and the accessibility sweep run on a temporary preview build; no full gate run and no user check |
| Performance/security/export | BLOCKED | Not executed; the exports of section 4 are not built (5.5-F31) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions VD-1 to VD-12 |

Record of revision 0.2: baseline `a94e728`, branch `claude/content-v01-2c9b0b`. Record of revision 0.3: baseline `eed47aa` (branch `integration/wave1-2026-12-22`), branch `claude/phase-b-vibrations`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for V01.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions VD-1 to VD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| VD-1 Chapter placement | One Dynamics and vibrations chapter; directory `chapters/CH06-dynamics/` as proposed | Header and 1.1 cite the plan by that path; no chapter number is shown | Change the path in the header, 1.1 and 5.5 |
| VD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 clutter budget, five controls, with the VN5 exception of one live trace | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default) and add an Explore parameter panel to 4 |
| VD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| VD-4 Convention `V-x-eq-v1` | x from static equilibrium, right or up positive, twist counter-clockwise positive | 2.1 Geometry, 2.4, every signed answer of 3.4 and 3.5 | Change 2.1 and 2.4, re-sign P001, P003 to P005, P103, P104 and F2, F16, F21, F26, F27; re-run the script with the new signs |
| VD-5 Units on screen | rad/s in formulas, Hz beside every headline frequency, rev/min for machine speeds | C2, the observation sentences, P007, 3.6 | Edit the sentences and 3.6 |
| VD-7 Scope exclusions | Unbalance, whirling, multi-rotor, dry friction, instruments out | 1.2 Excluded content | Add objectives or blocks; L1 allows at most four objectives, so a split may be needed |
| VD-8 Horizontal rig | V01 to V03 drawn horizontally; gravity met once, in C6 | 2.1, 3.1 figure, 3.3, 4 Diagram | Redraw vertically and move C6's content into C1 |
| VD-9 Queue unchanged | V01 after D09 | 6 | None needed here |
| VD-10 One rig and its presets | 2.5 kg, 1000 N/m, 20 rad/s; the section 6.1 presets | 3.3, F1 to F8, F32 | Re-run both scripts with the new values and replace the numbers of 3.3, 3.2 and 5.1 |
| VD-11 Five-student test | Part of "done", with two students who find the subject hard | 1.1 duration, 5.5-F15 | Remove the reference |
| VD-12 Lecture notes | The one blocker only the owner can remove | 1.4, 6 | Not a decision this file can take |

| g = 9.80665 against 9.81 (5.5-F21) | Kept 9.80665, a declared constant | 2.2, 2.4, P002, P007, P102, F8, F17, F23, F25, F34 | Change `G0` in `reference/v01_reference.py`, re-run it and `reference/make_fixtures.py`, replace the numbers of 3.2 C6, 3.4, 3.5 and 5.1 and the manuscript |

VD-6 (V05 scope) is not used by V01. Proposals of this file that are not plan decisions and await faculty: model domain bounds and the 1 m and 30° swing limits (2.2, 2.3), the query time range (2.8), marking tolerances (3.6, FV-8), the slow-motion rates (4), the assessment items and wording (3.5), the new cases P003, P004, P008.

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.1, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (linear SDOF free response, M01 prerequisite, 2d-only, "zero and negative stiffness distinct; energy conservation") and its hand-check as fixture V01-F0, executed and correct. New: four objectives with mapping; signed derivation; input, output and state tables; ownership statement; sampling policy; six-section design; three activities with task contracts; eight worked and practice cases (three new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 34 fixtures; findings; working decisions. Added `reference/v01_reference.py` and its output. No owner decision was taken; VD-1 to VD-12 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully". Reconciled with the sibling specifications on `integration/wave1-2026-12-22` (5.5-F16 to F22): V02's run-time hand-back at c = 0, V03's route through V02 and V05's items 1 and 5 adopted in 2.7; V04's need met by a third static helper, the static deflection for a wanted natural frequency (2.3, 2.7, F34); the course-wide g and the J/I symbol left to the owner and faculty, with reasons. Added 3.0 (content blocks), the manuscript `draft/content.md`, the generated `draft/fixtures.json` and its generator `reference/make_fixtures.py`; appended sections 11 and 12 to the reference script (earlier lines unchanged). Readiness: Phase B drafted; T0 and every gate still BLOCKED. Corrected the same day, during V04's reconciliation: the range of `staticDeflectionForFrequency` widened to cover every V04 mount design (5.5-F19); no number or fixture changes.

**Revision 0.3, corrected 24 December 2026** after an independent audit of the lesson manuscript: C2 and M-e now say that √(k/m) gives ωn in rad/s (the old example did not show the mistake); the undefined phase ψ and atan2 are removed from the P001 and P005 solutions (the model output is unchanged); the velocity formula is stated in C4; C6 states that the static-sinking rule needs ideal springs. In the fixtures, values that are only floating-point noise around zero (F1) are stored as 0.

**Revision 0.3, model written 24 December 2026:** `model.ts` implements section 2 and `tests/model.test.ts` checks it against every fixture. Sections 2.3, 2.6 and 2.8 gained what the specification left unsaid (5.5-F23 to F27). No input range, equation, number or fixture changed. The build is a draft preview: nothing is approved and every readiness gate stays BLOCKED.

**Revision 0.4 (29 December 2026):** on the owner's "resume the task", the links from solved cases into the Experiment (3.4) and the visible explored state (3.3) were built. No equation, input range, number or fixture changed.
