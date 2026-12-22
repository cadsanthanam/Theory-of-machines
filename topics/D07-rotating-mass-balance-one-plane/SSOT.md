# D07 — Rotating mass balance: one plane

Revision 0.2 | 22 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 1.0; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556` (local branch `claude/dynamics-d07-d12-plan-254d22`, which is the integration branch `a94e728` plus the D07 to D12 plan); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D07. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (YN, YC, YS, YQ, YP, YX, YM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_d07_d12_reference_output.txt`) or by the topic-local script `reference/d07_reference.py` (output cited as **d07:L*n***, line *n* of `reference/d07_reference_output.txt`). Neither shares code with the application or with the other. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FY-1 to FY-3, FY-15). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D07 Rotating mass balance: one plane; family Dynamics and vibrations, D subgroup (master A3). Chapter number and name wait on YD-1; no display number is used here |
| Prerequisite | M01 (as in the starter, the only edge proposed). It is a **learning** prerequisite: D07 uses the idea that a disc fixed to a shaft is one link that turns about a fixed axis through a revolute pair with the frame (one degree of freedom). D07 imports **no** M01 model API |
| Required prior skills (not edges) | Adding vectors by components and head to tail; sine, cosine and the angle of a point from its x and y; centripetal force m r ω² of one mass at school level; rev/min to rad/s |
| Model ownership | D07 owns model `d07-one-plane-balance` (section 2.7), the chapter plan's equation set YE1, plus the knife-edge test. It consumes no other topic's model. Candidate consumers: D08, D09 (2.7); no API is frozen |
| Duration | 45 minutes estimated `[New]` (plan section 6, common list), to be replaced by a measured figure |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c6` (D07-C1 to D07-C6); Experiment activities D07-A001 to D07-A003; worked and practice problems D07-P001 to D07-P008; assessment items D07-P101 to D07-P108; figures D07-FIG1 to D07-FIG6; fixtures D07-F0 to D07-F40 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the unbalance of several masses in one plane, its size and its angle, by adding their m r as vectors, both by components and by drawing the polygon to scale | C2, C3 | D07-A001 (More: U), D07-A002 (the polygon) | P001, P002 (worked); P005, P006 (practice) | P101, P102 | F1, F7, F8, F10, F11, F24, F25, F28, F29, F32, F33 |
| LO2 | Find the balance mass at a given radius, or the radius for a given mass, and the angle where it goes (added opposite the unbalance, or removed on the heavy side), and check that the polygon closes | C4 | D07-A002 | P001, P002, P003 (worked); P005, P006, P007 (practice) | P103, P104 | F1, F3, F12 to F14, F24 to F26, F28 to F30, F34, F35 |
| LO3 | Find the force of the disc on its bearings at a given speed, and predict how it changes when the speed changes | C1, C3 | D07-A001 | P001, P004 (worked); P005, P008 (practice) | P105, P106 | F1, F2, F6, F9, F12, F24, F27, F28, F31, F36, F37 |
| LO4 | Explain why a disc balanced in this way rests in any position on level knife edges, and find the turning moment gravity gives an unbalanced disc and where it comes to rest | C5 | D07-A003 | P003 step 5 (worked); P007 part (c) (practice) | P107, P108 | F4, F5, F8, F26, F30, F38, F39 |

Excluded content, and why (all pending faculty review FY-1, FY-3, FY-15): masses in different planes along the shaft, couples, two-plane correction and the split of the force between two bearings (D08); reciprocating masses (D09); balancing of linkages (not planned, plan section 7); the rotating unbalance as a forcing of a vibrating mount (V03, V04: no edge is proposed by either plan, CY-18); flexible rotors, whirling and critical speeds (rigid rotor only, YX1); balancing machines, trial-weight methods and measurement of the unbalance (not planned); the static weight of the rotor on its bearings (not part of the rotating force; named in C3 only). They are excluded because the chapter plan places them elsewhere or out of the plan; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A fan or a car wheel that shakes at speed, and the small clip-on weight a tyre shop adds to stop it." `[New]` (plan 6.1 heading 1; FY-14) |
| Driving question | "Where, and how heavy, must the balance mass be?" |
| Weak-learner scaffolds | One disc met throughout (three masses, 160 mm balance radius, 1200 rev/min); m r shown in kg·mm, a size a learner can picture; the polygon drawn one arrow at a time at a fixed printed scale, never shown finished first (YP1, YP2); one sentence after each action; units always written; directions in words on screen, signed angles in More (YC7); hint ladders of two rungs in Solved problems and three rungs in the construction; plain word first, engineering term second ("the shake", then "the unbalance") |
| Transfer goal | D08 adds a second plane along the shaft and the same rule for couples; D09 uses the same arrow sum for crank directions. P003 (remove instead of add) and P007 (radius for a given mass) turn the rule round; P004 and P008 carry it to new speeds without new arrows |

Likely misconceptions `[Memory]` (plan 6.1 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | The balance mass goes opposite the heaviest mass | C4, D07-A002 (180° choice), P103 feedback, P104 option d, P107 disc A |
| M-b | A heavier balance mass is always better | C4, P104 option c |
| M-c | Only the mass matters, not how far out it is | C1, C3, P101 feedback, P104 option e, P107 disc A |
| M-d | The force grows in proportion to the speed | C3, D07-A001, P004, P105 feedback |
| M-e | A rotor balanced at one speed has to be balanced again at another | C3, D07-A001 More, fixture F12 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.3, FY-1). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/d07_reference.py`.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d07-one-plane-balance`, version 0.1.0 (draft), owner D07, no dependencies. **Exact for this model** (YX1): every output is a closed form of the stated sums. Swept model (master S2) with query coordinate the rotor angle φ |
| Geometry | Convention `rotor-ccw-v1` (plan YC1, working decision YD-11 for the name). The shaft axis is +z, out of the end view toward the viewer. On the disc, each mass sits at radius r from the axis and at angle θ from the disc's reference mark, counter-clockwise seen from the +z end. The rotor angle φ is the angle of the reference mark from the fixed +x axis, counter-clockwise positive; φ = 0 at the start of every run. The fixed end view has x to the right and y up; for the knife-edge test gravity acts along −y (shaft horizontal). Figure D07-FIG1 |
| Assumptions | `Idealised` (YX1): a rigid disc; point masses; every mass in one plane at right angles to the shaft; the bare disc and shaft are balanced (their own mass centre is on the axis), so only the listed masses unbalance it; constant speed. The rotating force is the force of the disc on its bearings (the frame) caused by the masses turning; the steady weight of the rotor on its bearings is not part of it. The knife edges are level and the shaft rolls on them without slipping; friction stops the disc at its rest position. Every number is a property of that model, not a measurement |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. No approximate variant |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form. The unbalance is the **component sum** (U_x, U_y) = (Σ m r cos θ, Σ m r sin θ), each sum taken with compensated summation; |U| = hypot(U_x, U_y); angle = atan2(U_y, U_x) reduced to [0, 2π). The arrow-by-arrow polar route (law of cosines) is **not** used in the model: near closure it loses about half the digits (|U|/S = 6.2 × 10⁻⁹ for three equal arrows that cancel, against 3.5 × 10⁻¹⁷ by components; d07:L89, L93). `solve` evaluates the run outputs once; `query(φ)` evaluates the closed forms at φ. No iteration, root search or time stepping; work per query is proportional to the number of masses (at most 7 with the trial mass) |
| Boundary | 2.6: invalid inputs with their own sentences; the balanced state (zero rule); a mass on the axis; the disc at rest; a correction radius out of reach. No events, no branches, no singular state inside the valid domain |
| Sampling | 2.8: query coordinate φ in radians, 0 ≤ φ ≤ 2π inclusive, 2π identical to 0 (periodic seam); export grid every 5°; every displayed or exported value is an exact query |
| Verification | Independent references `ch06_d07_d12_reference.py` (phasor against samples) and `reference/d07_reference.py` (routes cart, polar, samples, moment, bisect, ratio). Fixtures 5.1; tolerance 5.1 header; largest disagreements 5.2 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive unless stated | Default (preset) |
|---|---|---|---|---|---|
| `masses` | — | the masses fixed to the disc, in the order listed | list | 1 to 6 entries `[New]` | the three below |
| `masses[i].massKg` | m_i | one mass | kg (kg; g below 0.1 kg in problems, YS1) | 0 < m ≤ 100 `[New]` | 0.20, 0.15, 0.10 |
| `masses[i].radiusM` | r_i | its distance from the axis | m (mm) | 0 ≤ r ≤ 2 `[New]` (r = 0 is a mass on the axis, valid, 2.6) | 0.150, 0.120, 0.180 |
| `masses[i].angleRad` | θ_i | its angle on the disc from the reference mark, counter-clockwise | rad (degrees) | 0 ≤ θ < 2π | 0, π/2, 7π/6 (0°, 90°, 210°) |
| `speedRadPerS` | ω | shaft speed, counter-clockwise seen from +z | rad/s (rev/min with rad/s beside, YS1) | 0 ≤ ω ≤ 1000 `[New]` (ω = 0 is the disc at rest, valid) | 125.66370614359172 (1200 rev/min; d07:L17) |
| `correction.kind` | — | `add` (a mass fixed on) or `remove` (material drilled out) | — | the two values | `add` |
| `correction.given` | — | `radius` (the radius is given, the mass is found) or `mass` (the mass is given, the radius is found) | — | the two values | `radius` |
| `correction.radiusM` | r_c | balance radius, present only when `given` is `radius` | m (mm) | 0 < r_c ≤ 2 `[New]` | 0.160 |
| `correction.massKg` | m_c | balance mass, present only when `given` is `mass` | kg | 0 < m_c ≤ 100 `[New]` | — |
| `trialMass` | m_t, r_t, θ_t | optional: a mass the learner places (Experiment A002), keys `massKg`, `radiusM`, `angleRad` with the ranges of `masses[i]` and r_t > 0 | as above | optional | absent (A002 sets 0.10619347097559244 kg at 0.160 m, d07:L19) |

Cross-field constraints: exactly one of `correction.radiusM` and `correction.massKg`, matching `correction.given`; the trial mass does not count toward the six masses. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Standard gravity g = 9.80665 m/s² is a fixed constant of model version 0.1.0 (YS4, YD-4), recorded in the export assumptions, not an input. 1 rev/min = π/30 rad/s.

### 2.3 Natural scale and the zero rule

S = Σ m_i r_i (kg·m), the sum of the arrow lengths, is the natural scale of the case. **Zero rule** `[New]`: the masses are **balanced** when |U| ≤ 1 × 10⁻¹² S (and when S = 0, all masses on the axis). The limit sits four orders above the rounding of the component sum (3.5 × 10⁻¹⁷ kg·m for three equal masses of S = 0.3 kg·m, limit 3.0 × 10⁻¹³; d07:L89 to L91, ch:L23) and far below any residual a learner can make (0.0045 kg·mm at the nearest whole degree of A002, d07:L35). The same rule, with S including the trial mass, decides whether a trial mass closes the polygon. Display rule: a value whose size is below 1 × 10⁻⁹ of its natural scale (S for m r, ω² S for forces, g S for moments) is shown as "0" with the word "balanced"; the export keeps the computed value.

### 2.4 Derivation `[Memory]` (signed, SI)

**One mass.** A mass m fixed at radius r on a disc turning at constant ω moves on a circle. Its acceleration is ω² r toward the axis, so the disc must pull it inward with force m r ω². By Newton's third law the mass pulls the disc outward with m r ω², along the line from the axis through the mass; the disc passes this pull to its bearings. As the disc turns, the pull turns with it, once per revolution. Dimensions: kg · m · (rad/s)² = N.

**Several masses in one plane.** At rotor angle φ, mass i is at the fixed-frame angle θ_i + φ. The total outward pull of the masses on the disc, which is the force of the disc on its bearings, is

  F(φ) = ω² Σ m_i r_i (cos(θ_i + φ), sin(θ_i + φ)).  (1)

Write U = Σ m_i r_i (cos θ_i, sin θ_i) = (U_x, U_y), the **unbalance**, in kg·m, measured on the disc. Using cos(θ + φ) = cos θ cos φ − sin θ sin φ and sin(θ + φ) = sin θ cos φ + cos θ sin φ,

  F(φ) = ω² (U_x cos φ − U_y sin φ, U_x sin φ + U_y cos φ),  (2)

which is the vector ω² U turned through φ. So the force has the constant size

  |F| = ω² |U|, with |U| = √(U_x² + U_y²),  (3)

and points, on the disc, along the angle of U, θ_U = atan2(U_y, U_x) in [0, 2π). In complex form U = Σ m_i r_i e^{iθ_i} (plan YQ1). The order in which the masses are added does not change U. The speed appears only as the factor ω², so the unbalance and its correction can be found without knowing the speed; doubling the speed multiplies the force by four.

**Correction.** A balance mass m_c at radius r_c and angle θ_c adds m_c r_c (cos θ_c, sin θ_c). The new unbalance is zero when that arrow equals −U:

  m_c r_c = |U|, θ_c = θ_U + π (mod 2π).  (4)

Only the product m_c r_c is fixed (plan YQ3): given r_c, m_c = |U|/r_c; given m_c, r_c = |U|/m_c. Removing material of mass m_d from radius r_d at angle θ_d adds −m_d r_d (cos θ_d, sin θ_d), so removal balances when m_d r_d = |U| and θ_d = θ_U: the material comes out on the heavy side. With the correction in place, (1) gives F(φ) = 0 at every φ and every ω. When U = 0 there is nothing to correct: no mass is needed and the correction angle has no value (2.6).

**A trial mass.** A mass m_t at r_t and θ_t placed by the learner leaves U′ = U + m_t r_t (cos θ_t, sin θ_t) and a force ω² |U′|. With m_t r_t = |U| and θ_t = θ_U + π + δ, |U′| = 2 |U| sin(|δ|/2), so a balance mass of the right size but a few degrees out leaves a small arrow (2.6; d07:L33 to L38).

**Knife edges (static balance).** With the shaft horizontal on level knife edges and the disc at rest at rotor angle φ, mass i at fixed-frame position r_i (cos(θ_i + φ), sin(θ_i + φ)) has weight −m_i g along y. Its moment about the axis (+z, counter-clockwise positive) is x · F_y − y · F_x = −m_i g r_i cos(θ_i + φ). For a shaft rolling on level edges the contact line is directly below the axis, so the moment about the contact line is the same. Summed and expanded as in (2):

  M_g(φ) = −g (U_x cos φ − U_y sin φ) = −g |U| cos(θ_U + φ).  (5)

The largest moment, at any rotor angle, is g |U|. M_g = 0 where θ_U + φ = ±π/2, that is with U pointing straight up or straight down. dM_g/dφ = g |U| sin(θ_U + φ) is negative, so the rest is stable, only where θ_U + φ = −π/2: **the disc comes to rest with its heavy side at the bottom**, at rotor angle

  φ_rest = −π/2 − θ_U (mod 2π).  (6)

Released at φ = 0 it starts to turn clockwise if M_g(0) < 0 and counter-clockwise if M_g(0) > 0, and turns through less than half a turn to rest. When U = 0, M_g = 0 at every φ: the disc stays where it is put (neutral equilibrium). This is static balance (plan YQ2): the mass centre of the masses is on the axis. It is the same condition, U = 0, that removes the rotating force (3), which is why a disc that passes the knife-edge test is quiet at every speed, as long as all its masses are in one plane (D08 shows what happens when they are not).

**Outside the model.** A negative mass is not a real mass (removal is written as a correction of kind `remove`, never as a negative `massKg`). A negative speed would only reverse the sense of turning; this topic keeps the counter-clockwise sense of YC1 and asks for the size. A balance radius of zero would put the balance mass on the axis, where it adds nothing; it is refused (2.6).

### 2.5 Outputs

| Output | Definition | Unit (display, YS5) | Validity |
|---|---|---|---|
| `massRadius[i]` | m_i r_i, and its components m_i r_i cos θ_i, m_i r_i sin θ_i | kg·m (kg·mm, 3 s.f.) | valid |
| `sumMassRadius` S | Σ m_i r_i | kg·m (kg·mm) | valid; the natural scale (2.3) |
| `unbalanceX`, `unbalanceY` | U_x, U_y | kg·m (kg·mm, More only) | valid |
| `unbalance` | \|U\| | kg·m (kg·mm, 3 s.f.) | valid; equals rounding only when balanced |
| `balanced` | zero rule (2.3) | boolean | valid |
| `unbalanceAngle` | θ_U | rad (degrees, one decimal) | `underdetermined` when balanced, reason "there is no unbalance to point anywhere" |
| `rotatingForce` | ω² \|U\|, force of the disc on its bearings (both bearings together) | N (3 s.f.) | valid (0 at ω = 0) |
| `correctionMassRadius` | \|U\| | kg·m (kg·mm) | valid |
| `correctionMass` | \|U\|/r_c (given radius) | kg (kg or g, 3 s.f.) | valid; 0 when balanced |
| `correctionRadius` | \|U\|/m_c (given mass) | m (mm, 3 s.f.) | `infeasible` when above 2 m (2.6); `underdetermined` when balanced, reason "already balanced: any mass off the axis would unbalance it" |
| `correctionAngle` | θ_U + π for `add`, θ_U for `remove`, reduced to [0, 2π) | rad (degrees, one decimal) | `underdetermined` when balanced, reason "already balanced: nothing to correct" |
| `residual`, `residualX`, `residualY` | \|U′\| and its components (trial mass present) | kg·m (kg·mm) | omitted without a trial mass |
| `residualClosed` | zero rule on U′ with S′ = S + m_t r_t | boolean | omitted without a trial mass |
| `residualShare` | \|U′\|/\|U\| | fraction (percent, 3 s.f.) | `underdetermined` when the masses alone are balanced |
| `residualForce` | ω² \|U′\| | N (3 s.f.) | omitted without a trial mass |
| `greatestWeightMoment` | g \|U\| | N·m (3 s.f.) | valid |
| `restRotorAngle` | φ_rest of (6) | rad (degrees) | `underdetermined` when balanced, reason "balanced: the disc stays where it is put" |
| query `massPositions[i]` | r_i (cos(θ_i + φ), sin(θ_i + φ)) | m (mm) | valid for 0 ≤ φ ≤ 2π |
| query `forceOnBearings` | F(φ) of (2) | N (components and size) | as above |
| query `residualForceOnBearings` | ω² U′ turned through φ | N | trial mass present |
| query `weightMoment` | M_g(φ) of (5), with the trial mass when present | N·m, counter-clockwise positive | as above |

Learner sentences give sizes with directions in words ("opposite the heavy side", "turns clockwise"); signed values and components appear only in More and in Solved problems (YC7).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Mass not positive | m ≤ 0 for a mass or the trial mass | `invalid-input`, `d07.mass-not-positive` | "A mass must be more than zero. To show material drilled out, choose Remove for the balance." |
| No masses or too many | 0 entries, or more than 6 | `invalid-input`, `d07.mass-count` | "Give from one to six masses." |
| Zero correction radius | `correction.radiusM` = 0 | `invalid-input`, `d07.correction-radius-zero` | "A balance mass on the axis adds no unbalance, so it cannot balance anything. Choose a radius greater than zero." |
| Zero correction mass | `correction.massKg` = 0 | `invalid-input`, `d07.correction-mass-zero` | "A balance mass of zero balances nothing. Choose a mass greater than zero." |
| Correction not stated once | both or neither of `radiusM`, `massKg`, or the wrong one for `given` | `invalid-input`, `d07.correction-spec` | "Give either the balance radius or the balance mass, not both." |
| Negative speed | ω < 0 | `invalid-input`, `d07.speed-negative` | "Give the speed as a size. In this topic the disc turns counter-clockwise." |
| Outside the range | any other value outside 2.2 (r < 0, r > 2 m, θ outside [0, 2π), ω > 1000 rad/s, masses or r_c above their limits) | `invalid-input`, `d07.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." (angles: "Give the angle from 0° up to, but not including, 360°.") |
| Not a number, missing or unknown key | non-finite, absent or extra key | `invalid-input`, `d07.not-valid` | "Enter a number for {quantity}." |
| **Already balanced** | the masses alone meet the zero rule | run `valid`; `balanced` true; `unbalanceAngle`, `correctionAngle`, `restRotorAngle` `underdetermined`; `correctionMass` 0 (given radius) or `correctionRadius` `underdetermined` (given mass); force rounding only, displayed 0 | "These masses already balance each other. No balance mass is needed, the bearings feel no force at any speed, and the disc stays where it is put on knife edges." In More, for an angle: "Not defined: there is no unbalance to point anywhere." |
| **Zero resultant after a trial mass** | `residualClosed` true | run `valid`; residual and its force displayed 0 | "The bearings feel no force: the arrows close." |
| Small resultant after a trial mass | trial mass present, `residualClosed` false | run `valid` | "The bearings still feel {F′} N: {share} % of the shake is left." (3 s.f.) When the drawing's closed marker shows (3.3), the sentence ends: "The arrows close." |
| Disc at rest | ω = 0 | run `valid`; `rotatingForce` 0 exactly (d07:L94) | "At rest the masses pull nothing outward. Spin the disc to feel the force." |
| Mass on the axis | r_i = 0 | run `valid`; the mass adds nothing (d07:L95, L96) | "A mass on the axis adds no unbalance." |
| Correction radius out of reach | given mass and \|U\|/m_c > 2 m | run `valid`; `correctionRadius` `infeasible`, code `d07.correction-out-of-reach` | "This balance mass is too light: it would have to sit {r} m from the axis, beyond the 2 m limit of this model. Choose a heavier balance mass." |
| Query outside the turn | φ < 0 or φ > 2π | query `unsupported`, `d07.rotor-angle-out-of-range` | Not reachable by a learner (the drawing wraps); export and tests only: "The rotor angle must be from 0° to 360°." |

There are **no events** (no stop, contact or limit in the model), **no branches** (each output is unique) and **no singular state** inside the valid domain: the only quantities without a value are the three angles of a balanced disc, which are `underdetermined`, never 0° (plan YQ3, YM3; master U5). The motion is periodic in φ with period 2π; the query reduces φ = 2π to 0 exactly, so the seam has no jump. With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). In the Experiment no free entry exists, so only the boundary states can occur there.

### 2.7 What D07 owns, and who may consume it (candidate, not frozen)

D07 owns exactly these equations (master P2: one owner per shared equation):

1. The unbalance of point masses in one plane, U = Σ m r (cos θ, sin θ), with the rotor frame `rotor-ccw-v1`, the component method of 2.1 and the zero rule of 2.3.
2. The one-plane correction: m_c r_c = |U| at θ_U + 180° (add) or at θ_U (remove), with the radius given or the mass given, and the residual of a trial mass.
3. The rotating force of a rigid disc on its bearings, ω² U turned with the disc, as one total force. D07 does **not** split it between two bearings.
4. The knife-edge test: the weight moment −g |U| cos(θ_U + φ), its greatest value g |U| and the rest with the heavy side down; neutral when balanced.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, phiRad)`. Snapshot: topicId `D07`, modelId `d07-one-plane-balance`, modelVersion `0.1.0`, schemaVersion 1, conventionId `rotor-ccw-v1`, solverConfig `{}`.

Candidate consumers (edges are the starters' and the chapter plan's YM2 proposals; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Does not take from D07 |
|---|---|---|
| D08 | items 1 and 2: the force phasor of the masses, and the one-plane correction for its activity "One plane is not enough" (plan 6.2 heading 7, row 2); item 3 only as the total of its two bearing loads in its tests | its couple phasor U_z, two-plane corrections, bearing split, reference-plane invariance |
| D09 | item 1, the phasor sum, applied to the crank directions e^{iα_i} and e^{2iα_i} of an in-line engine (plan YM2) | primary and secondary forces, couples, the counterweight residual, the exact piston force |
| D10, D11, D12, V01 to V05 | nothing proposed | — |

D07 does **not** own: the couple phasor and dynamic balance (D08); anything reciprocating (D09); the shaking force of a linkage (D10); the rotating unbalance as a forcing in a vibration model (no edge, CY-18).

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Rotor angle φ in radians, 0 ≤ φ ≤ 2π inclusive; 2π returns exactly the values at 0. Every displayed or exported value at an angle is an exact closed-form query |
| Playback | The disc drawing turns one revolution every 4 s on screen at every speed `[New]` (not measured); the badge reads "Shown slowed: the real disc turns at {N} rev/min." Display rotor angle = 2π × (elapsed display time / 4 s) reduced to [0, 2π), computed from the clock, never accumulated per frame (master U4). The physical speed changes only the force (its arrow length and the number), not the display rate |
| Cursor | The cursor is the rotor angle φ (master S3: not a parameter). It follows playback, the step buttons in More (±5°) and the exact entry in More; a new committed case keeps the cursor angle. No tie or branch rule is needed |
| Export grid | φ = 0 to 360° in 72 equal steps of 5°, both endpoints included (73 rows; the 360° row repeats the 0° row by the seam rule), plus the cursor row; the grid is recorded in the export |
| Interpolation | None. The drawing queries the model at each displayed angle; no value is interpolated between samples |
| Convergence | Not applicable: no numerical method runs. The seam (F6) and order-independence (F11) properties are tested instead |

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

- **Application and question.** The shaking fan or car wheel and the tyre shop's clip-on weight (1.3); the driving question. Figure D07-FIG1 (original, procedural): the end view of the preset disc with its shaft, the reference mark, the three masses with their labels "0.20 kg", "0.15 kg", "0.10 kg", the +x axis and the counter-clockwise arrow for angles.
- **Prerequisite refresher.** One sentence and a link: "In Links, joints and constrained motion you saw a link that turns about a fixed pin. Here the link is a disc on a shaft, turning in its bearings."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes."
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment disc or a drawing in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| D07-C1 | A mass off the axis pulls outward | "A mass fixed to a spinning disc is dragged round a circle. To keep it on the circle the disc pulls it inward, so the mass pulls the disc outward, with a force m r ω². The pull points from the axis through the mass and turns with the disc, so the bearings are pushed first one way, then the other, once every turn: the disc shakes." | D07-FIG2: one 0.20 kg mass at 150 mm and its outward arrow, 47.4 N at 1200 rev/min (0.03 kg·m × 125.7² rad²/s², from d07:L17) | M-c: "Twice as far out pulls twice as hard: the radius counts as much as the mass." | "Move the mass twice as far from the axis. How much harder does it pull?" |
| D07-C2 | Several masses: add the pulls as arrows | "Each mass pulls along its own line. Draw each pull as an arrow, tail of each on the head of the one before. The arrow from the first tail to the last head is the total pull. You can also add them by parts: the x parts together, the y parts together." | D07-FIG3: the preset's three arrows head to tail at the printed scale "10 units = 5 kg·mm" (lengths 60, 36, 36 units; d07:L61 to L64) | — | "Will the total pull point toward the heaviest mass?" |
| D07-C3 | m r measures the unbalance; the speed comes last | "Every pull has the same factor ω², so leave it out until the end: add m r as arrows to get the unbalance U, in kg·mm. The force on the bearings is ω² times the size of U. Twice the speed gives four times the force, and the unbalance itself does not change with speed." The steady weight of the disc also rests on the bearings, but it does not turn; this topic is about the part that turns | D07-FIG3 continued: U = 17.0 kg·mm at 32.0° drawn from the first tail to the last head (ch:L13) | M-c, M-d, M-e | "Twice the speed: twice the force, or four times?" |
| D07-C4 | The closing arrow is the balance | "Add one more arrow that brings the polygon back to its start. That arrow, the same size as U and pointing the opposite way, is the balance: m_c r_c = \|U\|, at the angle of U plus 180°. Only m r is fixed: 0.106 kg at 160 mm, or 0.212 kg at 80 mm, both work (d07:L100, L101). Drilling material out on the heavy side, at the angle of U, does the same." | D07-FIG4: the closed polygon with the balance arrow dashed, and two balance masses of equal m r at 80 mm and 160 mm | M-a, M-b: "The balance goes opposite the unbalance, which is not always opposite the heaviest mass; a heavier balance mass at the same place over-corrects." | "Where does the balance mass go: opposite the 0.20 kg mass, or somewhere else?" |
| D07-C5 | Static balance: the knife-edge test | "Set the disc on two level knife edges and let it go. An unbalanced disc turns until its heavy side, the direction of U, is at the bottom; gravity turns it with a moment of up to g \|U\|. A balanced disc stays wherever it is put, because its masses have their centre on the axis. That same condition, U = 0, is what makes the bearings quiet at every speed." | D07-FIG5: the disc on knife edges, the weight arrows of the three masses, the turning sense, and the rest position with U pointing down | — | "If you let an unbalanced disc go on knife edges, where does it stop?" |
| D07-C6 | What one plane cannot do | "Everything here assumes all the masses are in one plane. On a long shaft the masses sit at different places along it; their pulls can add to zero and still twist the shaft, and then a knife-edge test is not enough. That is the next topic." | D07-FIG6: side view of a shaft with two equal masses opposite each other in two different planes | — | — |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (plan YN1, working decision YD-7). Controls: Play, Reset this, one activity action, More, Next (five at most, Chapter 1 SSOT X1, V2). The stage shows the end view of the disc and, beside it, one phasor diagram at the fixed printed scale "10 units = 5 kg·mm" that fills as the learner acts (YN5, the X1 exception, justified because the balance cannot be seen without the arrows); on entry at most the two figures with units. No Plant visit (YN4, YD-6). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (D07-A001) | Spin it | "Run the disc and watch the force on the bearings." | Speed choice 600, 1200, 2400 rev/min (one selector, the button equivalent of a speed dial, X9); Play | After one run: "At {N} rev/min the bearings feel {F} N, turning with the disc." After a run at a second speed: "At {N2} rev/min the bearings feel {F2} N: {k} the speed gives {k²} the force." ({k} from "twice", "half", "four times", "a quarter of"; {k²} "four times", "a quarter of", "sixteen times", "a sixteenth of". Preset values 67.1 N, 268 N, 1070 N; d07:L23 to L25) | U = 17.0 kg·mm at 32.0° (ch:L13); the three m r arrows and U on the phasor diagram; the force at the three speeds; "Why the square? Twice as fast, each mass is going twice as fast round a circle and turning twice as quickly." |
| 2 (D07-A002) | Place the balance mass | "Drag the balance mass round the rim until the bearings go quiet." | The balance mass, 0.106 kg at 160 mm, starting at 0°: drag round the rim in whole degrees, or the arrow keys (1°; Shift for 10°); Play optional | Every committed angle: the sentence of 2.6 for a small or zero resultant. At 212°: "The bearings still feel 0.0714 N: 0.0266 % of the shake is left. The arrows close." (the closed marker, 4) At 180°: "The bearings still feel 148 N: 55.1 % of the shake is left." (d07:L31, L35) | The closed polygon at its fixed scale; the exact balance 0.106 kg at 212.0° (211.985°, ch:L16); the residual at 210°, 211°, 213°, 215° (d07:L33 to L38); "Why not opposite the heaviest mass? The 0.15 kg and 0.10 kg masses pull too." |
| 3 (D07-A003) | Rest it on knife edges | "Set the disc on the knife edges and let it go." | Selector Without balance mass, With balance mass; action button Release | Without: "The disc turns clockwise by 122° until its heavy side, the 32° line, is at the bottom." With: "The disc stays where it is put." (d07:L41 to L48) | The weight moment at release, 0.141 N·m clockwise, greatest 0.167 N·m (d07:L41, L42); "Static balance means the masses have their centre on the axis." |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| D07-A001 | LO3 (main), LO1 | Paused; preset at 1200 rev/min; rotor angle 0; phasor diagram empty; force arrow at the scale "10 units = 200 N" (1073 N is 53.7 units, the largest of the activity; d07:L25) | Explored after runs at two different speeds; no score (X7); replay free | The observation sentences with model values | P004, P105 and P106 ask the same without the disc |
| D07-A002 | LO2 (main), LO1 | Paused; preset at 1200 rev/min; balance mass of the exact size (0.10619347097559244 kg at 0.160 m, d07:L19) at 0°, where it adds to the shake (515.9 N, 192 % of before; d07:L28, L29); the three m r arrows drawn, the balance arrow drawn from their last head | Explored after the closed marker has been shown once, or after five committed angles; no score | The sentence of 2.6 at each committed angle; the closed marker | P001, P003, P103, P104 |
| D07-A003 | LO4 | Paused; preset at rest on level knife edges, rotor angle 0; selector Without balance mass | Explored after one Release with each selector value | The observation sentence; "Why?" gives the C5 sentence | P107, P108 |

Handle details. A002: the balance mass moves round a fixed 160 mm circle; whole degrees from 0° to 359°, wrapping; a drag commits on release and a key press on key-up, each committing one new run (master U4); the exact balance angle 211.985° is not on the whole-degree grid, so the learner can reach 0.0045 kg·mm of residual but not zero, and the sentence says so with the model value (finding 5.5-F1). The **closed marker** appears when the residual arrow on the diagram is shorter than 0.5 units (0.25 kg·mm at this scale): of the whole degrees only 212° qualifies (0.0045 kg·mm against 0.292 at 211° and 0.301 at 213°; d07:L34 to L37). A003: Release shows the disc turning to its rest angle at a fixed display rate of 90° per second, labelled "Shown slowly"; no quantity is shown during the turn; the rest angle and the sense are model outputs, the timing is not (YX1). The guess, where offered, is a choice of three before Play or Release, never marked (X5): A001 "twice / four times / the same"; A002 "opposite the heaviest mass / somewhere else"; A003 "stops anywhere / heavy side down / heavy side up".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Unbalance and balance by components (table of m r, x and y parts) | P001 | P005 |
| M2 Unbalance and balance by the polygon drawn to scale (learner construction, 3.7) | P002 | P006 |
| M3 Choosing the correction: add or remove; radius given or mass given | P003 | P007 |
| M4 Force on the bearings at a speed, and at a new speed by the square of the ratio | P004 (and P001) | P008 (and P005) |
| M5 Weight moment on knife edges, g \|U\| | P003 step 5 | P007 part (c) |

Mapping of the chapter plan's case names (finding 5.5-F2):

| Plan name (6.1) | This file | Role |
|---|---|---|
| D07-W1 | D07-P001 | worked, M1, M4 |
| — (new) | D07-P002 | worked, M2 |
| D07-W2 | D07-P003 | worked, M3, M4; step 5 (M5) new |
| — (new) | D07-P004 | worked, M4 |
| D07-P1 | D07-P005 | practice, M1, M4 |
| — (new) | D07-P006 | practice, M2 |
| D07-P2 | D07-P007 | practice, M3; parts (b) and (c) new |
| — (new) | D07-P008 | practice, M4 |
| heading 10 blueprint, LO1 to LO4 | D07-P101 to D07-P108 | assessment, two per objective |
| heading 7, activities 1 to 3 | D07-A001 to D07-A003 | Experiment |
| heading 5, preset | fixtures D07-F1 to D07-F7 | — |
| starter section 5 | fixture D07-F0 | — |

All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P003, P004, P008 introductory; P001, P002, P005, P006, P007 intermediate. Each worked case shows given and unknown, a diagram (the disc in the end view with the masses at their angles; for P002 the polygon), the principle, substitutions with units, the signed result and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 and P005 open their exact case in the Experiment's disc view (their masses and speed loaded as a case; A001's handle then works on it); the others are not disc presets and have no lab link. Answers are checked with the rule of 3.6, graphical readings with the rule of 3.7. The x and y parts printed in the steps are at d07:L305 to L320.

**D07-P001 (worked; M1, M4; plan W1).** Four masses in one plane: 1.2 kg at 100 mm, 30°; 0.8 kg at 140 mm, 100°; 1.5 kg at 90 mm, 200°; 0.6 kg at 120 mm, 300°. The balance mass is to go at 150 mm. Speed 450 rev/min. Find the unbalance, the force on the bearings and the balance mass.
1. m r: 120, 112, 135, 72 kg·mm (ch:L27 to L30).
2. x parts m r cos θ: 103.9, −19.45, −126.9, 36.0; sum U_x = −6.384 kg·mm. y parts m r sin θ: 60.0, 110.3, −46.17, −62.35; sum U_y = 61.77 kg·mm (d07:L305, L306; ch:L31).
3. |U| = √(6.384² + 61.77²) = 62.10 kg·mm. Angle: tan⁻¹(61.77/−6.384) on a calculator gives −84.10°, but U_x is negative and U_y positive, so U is in the second quarter: −84.10° + 180° = 95.90° (d07:L125; ch:L32).
4. ω = 450 × π/30 = 47.12 rad/s. Force on the bearings = ω² |U| = 47.12² × 0.06210 = 137.9 N (ch:L33, L34).
5. Balance: m_c = |U|/r_c = 62.10/150 = 0.4140 kg, at 95.90° + 180° = 275.90° (ch:L35).
Answers: U = 62.1 kg·mm at 95.9°; 138 N; 0.414 kg at 275.9° (d07:L115 to L123). Interpretation: the balance goes almost straight down on the disc, not opposite the 1.5 kg mass (which would be 20°).

**D07-P002 (worked, new; M2).** Three masses: 1.5 kg at 80 mm, 20°; 1.0 kg at 90 mm, 75°; 0.8 kg at 100 mm, 160°. Find the unbalance and the balance mass at 120 mm by drawing the polygon to the scale 10 units = 20 kg·mm.
1. m r: 120, 90, 80 kg·mm; at the scale, arrows of 60, 45 and 40 units (d07:L128 to L130, L140).
2. From the start O draw arrow 1, 60 units at 20°. Its head is at (56.4, 20.5) units.
3. From that head draw arrow 2, 45 units at 75°: head at (68.0, 64.0). From there arrow 3, 40 units at 160°: head at (30.4, 77.7) (d07:L141).
4. The closing side from O to the last head is U. Measure it: 83.4 units at 68.6°, so U = 83.4 × 2 = 166.8 kg·mm at 68.6° (d07:L143).
5. The balance is the closing side drawn the other way, from the last head back to O: 166.8 kg·mm at 248.6°. At 120 mm: m_c = 166.8/120 = 1.39 kg (d07:L136, L137).
6. Check by components: U_x = 112.8 + 23.29 − 75.18 = 60.88; U_y = 41.04 + 86.93 + 27.36 = 155.3; |U| = 166.8 kg·mm at 68.60° (d07:L131 to L135, L307, L308). A careful drawing lands within 11.4 kg·mm of this, about 7 % in size or 4° in angle (3.7; d07:L145 to L147).
Answers: U = 167 kg·mm at 68.6°; 1.39 kg at 248.6°. Interpretation: a drawing to scale gives the answer to a few per cent; the components give it exactly.

**D07-P003 (worked; M3, M4, M5; plan W2).** A rotor is found to have 2400 g·mm of unbalance at 75°. It can be balanced by drilling material out at 90 mm, or by adding a mass at 120 mm. Find each, the force on the bearings at 3000 rev/min before balancing, and the greatest turning moment gravity gives it on level knife edges.
1. |U| = 2400 g·mm = 0.0024 kg·m at 75°.
2. Remove: material comes out on the heavy side, at the angle of U: m = 2400/90 = 26.7 g, at 75°, 90 mm (ch:L39).
3. Add: the mass goes opposite U: m = 2400/120 = 20.0 g, at 75° + 180° = 255°, 120 mm (ch:L40).
4. ω = 3000 × π/30 = 314.2 rad/s; force = ω² |U| = 314.2² × 0.0024 = 236.9 N (ch:L41).
5. Knife edges: the greatest moment is g |U| = 9.80665 × 0.0024 = 0.0235 N·m, when the heavy side is level with the axis (d07:L154).
Answers: remove 26.7 g at 75°; or add 20.0 g at 255°; 237 N; 0.0235 N·m (d07:L150 to L155). Interpretation: removing on the heavy side and adding on the light side are the same correction; the radius sets how much mass it takes.

**D07-P004 (worked, new; M4).** A fan pushes on its bearings with 45 N at 900 rev/min. Without finding its unbalance, find the force at 1800 rev/min and at 600 rev/min, and the speed at which the force reaches 125 N.
1. The force is ω² |U|, and |U| does not change, so the force goes as the square of the speed.
2. 1800 is twice 900: force 45 × 2² = 180 N.
3. 600 is 2/3 of 900: force 45 × (2/3)² = 20.0 N.
4. For 125 N: (N/900)² = 125/45 = 25/9, so N/900 = 5/3 and N = 1500 rev/min.
Answers: 180 N; 20.0 N; 1500 rev/min (d07:L158 to L160). Check: |U| = 45/94.25² = 5.07 kg·mm, and 5.066 × 10⁻³ × 157.1² = 125 N (d07:L161).

**D07-P005 (practice; M1, M4; plan P1).** 0.5 kg at 200 mm, 0°; 0.7 kg at 150 mm, 135°; 0.4 kg at 250 mm, 250°. Balance mass at 180 mm; speed 900 rev/min. Find the unbalance, the force on the bearings and the balance mass.
Hints: (1) "Make a table: m r, then m r cos θ and m r sin θ for each mass." (2) "Both sums come out negative: which quarter is the angle in?"
Solution: m r 100, 105, 100 kg·mm (ch:L45 to L47). x parts 100, −74.25, −34.20, sum −8.448; y parts 0, 74.25, −93.97, sum −19.72 kg·mm (d07:L309, L310; ch:L48). |U| = 21.46 kg·mm. tan⁻¹(−19.72/−8.448) = 66.81° on a calculator; both parts negative, so 66.81° + 180° = 246.81° (d07:L177; ch:L49). ω = 94.25 rad/s; force 190.6 N (ch:L50, L51). Balance 21.46/180 = 0.1192 kg at 66.81° (ch:L52). Answers: 21.5 kg·mm at 246.8°; 191 N; 0.119 kg at 66.8° (d07:L167 to L175).

**D07-P006 (practice, new; M2).** Three masses: 1.2 kg at 70 mm, 300°; 0.9 kg at 100 mm, 10°; 0.6 kg at 150 mm, 100°. Draw the polygon to the scale 10 units = 15 kg·mm and find the unbalance and the balance mass at 100 mm. Built with the construction kit (3.7).
Hints: (1) "Arrow lengths: m r divided by 1.5 kg·mm per unit." (2) "The balance is the closing side drawn from the last head back to the start."
Solution: m r 84, 90, 90 kg·mm; arrows 56, 60, 60 units; heads (28.0, −48.5), (87.1, −38.1), (76.7, 21.0) units (d07:L192, L193). Closing side 79.5 units at 15.3°: U = 119 kg·mm at 15.3° (d07:L184 to L187, L195). Balance 119.2/100 = 1.19 kg at 195.3° (d07:L188, L189). Accepted if the reading is within 9.58 kg·mm of the exact U (about 8 % or 4.6°, 3.7; d07:L197 to L199). Check by components: x 42.0 + 88.63 − 15.63 = 115.0; y −72.75 + 15.63 + 88.63 = 31.51 (d07:L311, L312).

**D07-P007 (practice; M3, M5; plan P2, parts b and c new).** 3 kg at 120 mm, 40° and 2 kg at 150 mm, 160°. (a) A single 2.5 kg mass is to balance them: find its radius and angle. (b) If the balance must sit at 100 mm, what mass is needed? (c) Unbalanced, the rotor is put on level knife edges: what is the greatest turning moment gravity gives it?
Hints: (1) "Only m r is fixed: r = |U|/m." (2) "On knife edges the largest moment is g |U|, with |U| in kg·m."
Solution: m r 360, 300 kg·mm; U = (−6.132, 334.0) kg·mm; |U| = 334.1 kg·mm at 91.05° (d07:L202 to L208; ch:L56). (a) r = 334.1/2.5 = 133.6 mm at 271.05° (ch:L57). (b) 334.1/100 = 3.34 kg (d07:L211). (c) 9.80665 × 0.3341 = 3.28 N·m (d07:L212). Check: residual with the 2.5 kg mass 1.4 × 10⁻¹⁷ kg·m (d07:L213).

**D07-P008 (practice, new; M4).** A grinding wheel has 850 g·mm of unbalance. Find the force on its bearings at 3000 rev/min, the force if the speed is raised by 20 %, and the highest speed at which the force stays at or below 50 N.
Hints: (1) "Turn 850 g·mm into kg·m and rev/min into rad/s first." (2) "1.2 times the speed: how many times the force?"
Solution: |U| = 0.00085 kg·m; ω = 314.2 rad/s; force = 314.2² × 0.00085 = 83.9 N. At 3600 rev/min the force is 1.2² = 1.44 times as much: 120.8 N. For 50 N: ω = √(50/0.00085) = 242.5 rad/s = 2316 rev/min (d07:L216 to L218).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request (three rungs for the construction item), free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; whether to rotate parameter sets is left to faculty, FY-3). No item depends on the current Experiment case. Answers are computed by `reference/d07_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rules 3.6, 3.7) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| D07-P101 | LO1 | "Three masses are fixed in one plane of a disc: 0.6 kg at 110 mm on the 25° line, 0.45 kg at 140 mm at 150°, and 0.8 kg at 75 mm at 290°. Find the size and the angle of the unbalance." | 26.0 kg·mm (25.95) at 6.7° (6.66°) (d07:L227 to L231) | (1) "m r first, then the x parts and the y parts." (2) "Both sums are positive, so the angle is between 0° and 90°." | If 189 kg·mm: "Add the m r values as arrows, with their directions, not as plain numbers." If an angle near 327°: "Multiply each mass by its radius first: a mass far out counts for more." (masses alone give 0.508 kg at 327°, d07:L232) If 186.7°: "Check the quarter: x and y are both positive." |
| D07-P102 | LO1 | "Build the force polygon to the scale 10 units = 10 kg·mm for 1.0 kg at 80 mm, 40°; 1.2 kg at 60 mm, 130°; 0.5 kg at 140 mm, 215°. Measure the closing side and give the unbalance, its size and its angle." (construction kit, 3.7) | Drawing: arrows 80, 72, 70 units at 40°, 130°, 215°, head to tail, and the closing side from the start to the last head. Reading: within 7.52 kg·mm of 78.8 kg·mm at 122.5° (about 9.5 % or 5.5°) (d07:L238 to L251) | Three rungs at the first wrong step (3.7): (1) words; (2) the arrow and the tool highlighted; (3) the correct arrow faint | Per arrow: "Arrow {k} should be {L} units at {θ}°; yours is {L′} units at {θ′}°." If arrow 3 is at 145°: "215° is measured counter-clockwise from the 0° line; 145° is measured the other way." (moves the closing point 80.3 kg·mm, d07:L252) If the arrows all start at O: "Put each arrow's tail on the head of the one before." |
| D07-P103 | LO2 | "A disc carries 2.5 kg at 90 mm at 70° and 1.8 kg at 110 mm at 200°. A balance mass is to go at 140 mm. Find its mass and its angle." | 1.29 kg (1.289) at 307.2° (d07:L257 to L263) | (1) "Find U by components first." (2) "m_c = \|U\|/r_c, at the angle of U plus 180°." | If 127.2°: "That is the direction of the unbalance itself; the balance goes opposite, 180° round." If 250°: "Opposite the heavier mass is not opposite the unbalance: the 1.8 kg mass pulls too." If 0.0253 kg: "Divide m r by the radius: 180.4 kg·mm ÷ 140 mm." (d07:L265) |
| D07-P104 | LO2 | "A disc carries 0.4 kg at 150 mm at 0° and 0.3 kg at 200 mm at 90°. Choose every placement that balances it: (a) 0.566 kg at 150 mm, 225°; (b) 0.566 kg at 150 mm, 45°; (c) 0.700 kg at 150 mm, 225°; (d) 0.566 kg at 150 mm, 180°; (e) 0.283 kg at 300 mm, 225°." | Exactly {a, e}: each leaves 0.0556 % of the unbalance (rounding of the 3 s.f. options); b leaves 200 %, c 23.7 %, d 76.6 % (d07:L272 to L283) | (1) "Find U: 84.9 kg·mm at 45°." (2) "What m r must the balance have, and at what angle?" | Choosing b: "That doubles the shake: the balance goes opposite U, at 225°." Choosing c: "0.7 kg is the two masses added as numbers; the balance needs m r = 84.9 kg·mm." Choosing d: "180° is opposite the heavier mass only; three quarters of the shake is left." Missing e: "0.283 kg at 300 mm has the same m r as 0.566 kg at 150 mm, so it balances too." |
| D07-P105 | LO3 | "A rotor pushes on its bearings with 96 N at 1500 rev/min. Without finding its unbalance, find the force at 2250 rev/min and at 750 rev/min." | 216 N; 24.0 N (d07:L286, L287) | (1) "The unbalance does not change; the force goes as ω²." (2) "2250 is 1.5 times 1500." | If 144 N or 48 N: "The force grows with the square of the speed: 1.5 times the speed gives 2.25 times the force." |
| D07-P106 | LO3 | "A rotor has an unbalance of 18 kg·mm. Its bearings may carry at most 200 N from it. What is the highest speed it may run at, in rev/min?" | 1007 rev/min (1006.6; ω = 105.4 rad/s) (d07:L290) | (1) "200 = ω² × 0.018, with \|U\| in kg·m." (2) "Then rev/min = ω × 30/π." | If 105: "That is ω in rad/s; multiply by 30/π for rev/min." If about 106 000: "The force is ω² \|U\|: take a square root." If 31.8: "Change 18 kg·mm to 0.018 kg·m first." (d07:L291) |
| D07-P107 | LO4 | "Disc A carries 0.3 kg at 100 mm on its 0° line and 0.2 kg at 150 mm on its 180° line. Disc B carries 0.3 kg at 100 mm at 0° and 0.2 kg at 100 mm at 180°. Each is set on level knife edges with its 0° line pointing right, and let go. Which disc stays where it is put? For the other one, which line ends at the bottom, and which way does it turn?" | Disc A stays (its m r cancel: 30 and 30 kg·mm); disc B turns clockwise a quarter turn until its 0° line, the 0.3 kg mass, is at the bottom (d07:L294 to L297) | (1) "Compare the m r of the two masses on each disc, not the masses." (2) "An unbalanced disc rests with U pointing down." | Choosing B stays: "The masses of B are at the same radius, so the heavier one wins: U = 10 kg·mm at 0°." Choosing A turns: "On A the lighter mass is further out: 0.2 × 150 = 0.3 × 100, so the pulls cancel." |
| D07-P108 | LO4 | "A disc has an unbalance of 12 kg·mm. It is set on level knife edges with its heavy side level with the axis, on the right. What turning moment does gravity give it, and which way does it start to turn? After the right balance mass is fitted, what is the moment?" | 0.118 N·m (0.1177), clockwise; then 0 (d07:L300) | (1) "Moment = g × \|U\| when the heavy side is level with the axis." (2) "\|U\| in kg·m: 0.012." | If 117.7: "Change kg·mm to kg·m: 12 kg·mm = 0.012 kg·m." If 0.012: "Multiply by g to turn m r into a moment." If counter-clockwise: "The heavy side is on the right and falls, so the disc turns clockwise." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment, calculated answers)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FY-5 and CY-14: rtol = 0.005 for every magnitude (the plan's agreed 0.5 %, CY-14; accepts three-figure rounding, g = 9.81 and π = 3.14, rejects every slip of 3.5; d07:L325 to L347), and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| m r, \|U\| | 0.05 kg·mm | force | 0.05 N |
| mass | 0.0005 kg (0.5 g) | speed | 0.5 rev/min (0.05 rad/s) |
| radius | 0.5 mm | moment | 0.0005 N·m |
| angle | 0.5° on the circle (difference taken modulo 360°; no rtol) | share or ratio | 0.01 |

A direction is part of the answer: an angle field takes degrees counter-clockwise from the 0° line; a sense answer takes "clockwise" or "counter-clockwise". Multiple choice (P104) is marked on the exact set; P107 on both choices. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Learner-built force polygon (master L3)

The graphical method (M2) is learner construction. It is used in Solved problems P002 (worked: the kit draws each step as it is revealed), P006 (practice: the learner builds, unmarked step by step, the reading checked) and Assessment P102 (marked on geometry and reading). The Experiment does not use the kit: its phasor diagram is drawn by the model from the learner's actions (A001, A002), which keeps the Experiment within X1 and shows no answer to any item.

| Item | Specification |
|---|---|
| Workspace | Construction-first pattern (U2): the case's end-view sketch (masses at their angles, labelled) beside the drawing surface; tool palette and measurements in the inspector |
| Drawing surface | Equal-aspect mathematical coordinates in drawing units (u), x right and y up, origin O at the centre, −120 to +120 u both ways (every case fits: P002 0 to 68 by 0 to 78 u, P006 0 to 87 by −49 to 21 u, P102 −42 to 61 by 0 to 107 u; d07:L142, L194, L246); grid every 10 u (non-essential token); the +x direction marked "0°" and a counter-clockwise arrow marked "angles". Printed scale bar "10 units = {s} kg·mm" fixed per case (P002 20, P006 15, P102 10; d07:L139, L191, L243). This is a drawing-coordinate scale, not a calibrated print scale (L3) |
| Required tools | T1 **Arrow**: starts at the current end point (O for the first arrow, then the head of the last arrow; the tail snaps there); the learner sets its direction and length. Pointer drag snaps to 1° and 0.5 u; exact entry takes degrees to 0.1° and units to 0.1 u; keys: arrow keys ±1° and ±0.5 u, Shift for ±10° and ±5 u. The learner works out the length from m r and the scale: the kit never fills it in. T2 **Closing side**: joins two existing points chosen by the learner, from the first chosen to the second, drawn dashed. T3 **Measure**: reads the length (0.1 u) and direction (0.1°) of a chosen segment, from its first point to its second. **Undo** and **Redo** (30 steps), **Clear** (with confirmation). A text list of the drawn items (number, start, length, direction) is the accessible equivalent and can be edited |
| Required steps | S1 for each mass, one arrow of length m r/s at angle θ, head to tail (the order is free: any order closes on the same point, F11); S2 the closing side: from O to the last head for U, or from the last head to O for the balance; S3 measure the closing side; S4 convert with the scale and enter the size (kg·mm) and angle (degrees); S5 for a balance, divide by the balance radius and enter the mass |
| Geometry marking (not pixels) | Each arrow matches one mass not already matched: direction within ±1° of θ, length within ±1 % of m r/s or ±0.5 u, whichever is larger; its tail at the previous head (the tool ensures it). The closing side joins the required points in the required direction. Marking reads the stored geometry, never screen pixels |
| Reading marking | The entered size and angle are turned into a vector and accepted when it lies within τ = 0.025 (S + \|U\|) of the exact U (or of −U for a balance), that is 2.5 % of the perimeter of the closed polygon. τ is calibrated, not chosen: the worst closing-side error a drawing can make while every arrow passes the geometry marking and the measurement is read to ±1 % and ±1° was found over every corner of those limits and 20 000 random drawings: preset 1.73 against τ 2.07; P002 9.22 against 11.42; P006 7.55 against 9.58; P102 5.90 against 7.52 kg·mm (d07:L66 to L68, L144 to L146, L196 to L198, L248 to L250). In learner terms: P002 about 7 % or 4°, P006 8 % or 4.6°, P102 9.5 % or 5.5° (d07:L147, L199, L251). A first rule of 3 % of S alone failed P002 (9.22 > 8.70) and was replaced |
| Feedback and reveal | Check compares the drawing with the marking above and names the first arrow that fails, with its target and the learner's values; the reading line follows: "Your polygon gives {measured} kg·mm at {angle}°. The exact unbalance is {exact} kg·mm at {angle}°." The exact values appear only after Check (practice) or after a correct answer or an explicit reveal (master L3: no automatic answer). Hint ladder at the first failing step: (1) plain words ("Arrow 2 is the 1.0 kg mass: 90 kg·mm, so 45 units at 75°"); (2) the arrow and the tool highlighted; (3) the correct arrow drawn faint. A revealed solution does not count as mastery |
| Keyboard path | Tab to the tool palette, Enter to choose a tool, arrow keys to set direction and length, Enter to place; the text list can be used instead of the surface throughout |

### 3.8 Recap (route `summary`)

- **Take-away** (draft, plan 6.1 heading 11): "Add up every m r as an arrow. The balance mass closes the arrows, and then the disc is quiet at every speed."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Unbalance | U = Σ m r, added as arrows: U_x = Σ m r cos θ, U_y = Σ m r sin θ | all masses in one plane |
| Its size and angle | \|U\| = √(U_x² + U_y²); angle from U_x and U_y, in the right quarter | — |
| Balance | m_c r_c = \|U\|, at the angle of U + 180°; or remove m r = \|U\| at the angle of U | any radius |
| Force on the bearings | F = ω² \|U\|, turning with the disc | ω in rad/s, \|U\| in kg·m |
| Knife edges | greatest moment g \|U\|; rests with U pointing down; balanced: stays anywhere | level edges |

- **Limitations** (YX1): rigid disc, point masses, one plane only; a long shaft can be balanced on knife edges and still shake (D08). No statement about bearing life, safety or permissible unbalance.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Rotating mass balance: two planes (D08), linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): stage = end view of the disc with the phasor diagram beside it (YN5); instruction above, observation below in a fixed place; controls directly under the stage. Desktop: disc left, diagram right, inspector minimal (no parameter panel). Mobile: disc, then diagram below it, instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): numbers, the U and correction values, the mass table, rotor-angle scrubber, step buttons, Undo. Solved problems P002, P006 and Assessment P102 use the construction-first pattern of 3.7 |
| Parameter schema | No numeric input in the Experiment. A001: speed selector (three values); A002: the balance mass's angle (drag, keys); A003: selector and Release. Every choice is a committed case of the model; hidden effective values (masses, ω, balance mass and radius) are listed in More and exported |
| Disc drawing (end view) | Frame, bearing housing and knife edges in the ground token; disc and shaft in the input token; the reference mark; each mass a filled circle whose area grows with its mass, labelled with its mass; the balance mass in the output token with a dashed outline; "+x" and the angle sense arrow in the fixed frame. The force of the disc on its bearings is an arrow drawn from the shaft centre, labelled "{F} N, on the bearings", at the scale "10 units = 200 N" (A001, A002). All positions and the force come from `query(φ)`; the renderer computes nothing (master U7, A3). Text alternative: "Disc turned 90°. The 0.20 kg mass is at the top. The bearings are pushed 268 N toward 122°." (values from the query) |
| Phasor diagram | Head-to-tail m r arrows in the order of the masses (YP2), at the fixed scale "10 units = 5 kg·mm" (preset arrows 60, 36, 36 units; d07:L61 to L64); U from the first tail to the last head in the comparison token, dashed; the balance mass's arrow in the output token from the last head; closed marker (a ring with "closed") when the remaining gap is shorter than 0.5 units (3.3). The diagram is in the disc's own frame (it does not turn with playback), labelled "On the disc". It never rescales within an activity (YP1). Accessible alternative: the mass table in More (m, r, θ, m r, x part, y part, and the totals) |
| Visualization policy (U7) | `2d-only` on the one experiential surface: the motion is a rotation in one plane, and every objective is an arrow sum, a force or a moment that an end view and a flat polygon show fully (plan 6.1 heading 8). No 3D dependency or asset |
| Playback | 2.8: one display revolution every 4 s at every speed, badge "Shown slowed: the real disc turns at {N} rev/min."; the force arrow turns with the disc; Play and pause; More: rotor-angle scrubber 0 to 360° with exact entry, step buttons ±5°. Section change, hidden tab or unmount pauses (U4). Reduced motion: the disc does not turn on its own; the scrubber and step buttons remain, and the A003 turn is shown as before and after |
| Construction | 3.7 |
| Compare, feedback, saved observation | A001 keeps the previous speed's force value beside the current one, with the changed speed named (U5). The learner may save an observation (text) with the current run and rotor angle to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D07"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "rotor-ccw-v1"; `parametersSI` (every key of 2.2 used by the run, including hidden effective values: the masses, ω, the correction specification and the trial mass); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, and "g = 9.80665 m/s²"); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.5 as a Numeric with its status and, for `underdetermined` or `infeasible`, its reason; outputs that do not apply, such as the residual without a trial mass, omitted); `sampling` (coordinate "phi", unit "rad", start 0, end 2π, intervals 72, endpoints included, seam rule); `cursor` (φ and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV** (two tables, each with the JSON record as its metadata companion). Mass table, one row per mass, then the trial mass, the correction and the total: headers `row,mass_kg,radius_m,angle_rad,mass_radius_kg_m,x_part_kg_m,y_part_kg_m,status,reason`; for the correction row the found quantity is filled and the given one repeated; the total row carries U_x, U_y, |U| and the angle (blank with status `underdetermined` and its reason when balanced). Rotor-angle table, the 73 grid rows plus the cursor row marked in `row`: headers `row,phi_rad,force_x_N,force_y_N,force_N,weight_moment_N_m,residual_force_x_N,residual_force_y_N,status,reason` (residual columns blank without a trial mass). Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. Values come from the model, never from the page.

**Construction record** (Solved problems P006 and Assessment P102, when saved): the drawn items in drawing units with the case's scale, the reading entered, the marking result per arrow and for the reading; stored as learner work, separate from model outputs; no grade certificate.

**Print record:** objective, inputs (masses, speed, balance radius), the disc drawing and the phasor diagram at the cursor, the learner's observation, results (U, its angle, the force, the balance), assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in the d07 output; the chapter output prints six significant figures and is cited where it holds the number (finding 5.5-F3). **Model tolerance** (master S4 form, plan 6.1 heading 12): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: S for m r, unbalance components, sizes and residuals; ω² S for forces; g S for moments; S/r_c for correction masses and S/m_c for correction radii; 1 × 10⁻⁹ rad for angles (when defined). Booleans (`balanced`, `residualClosed`) and statuses are exact. All inputs SI; angles in degrees only for reading (θ in the model is the radian value of the degrees shown).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| D07-F0 | Starter hand-check: one mass 1 kg, r = 0.1, θ = 0; correction add, given radius 0.05 | U = (0.1, 0); correctionMass = 2.0 kg; correctionAngle = π (180°) | ch:L474; d07:L74 to L84 | Starter check kept; executed 22 December 2026, correct (plan HY-01) |
| D07-F1 | Preset: masses (0.20, 0.150, 0), (0.15, 0.120, π/2), (0.10, 0.180, 7π/6); ω = 125.66370614359172; correction add, radius 0.160 | m r 0.030, 0.018, 0.018; S = 0.066; U = (0.014411542731880106, 0.008999999999999998); \|U\| = 0.01699095535609479; θ_U = 0.5582392628529775 rad (31.98475371996981°); rotatingForce = 268.3104124179615; correctionMass = 0.10619347097559244; correctionAngle 211.9847537199698°; balanced false | ch:L9 to L16; d07:L8 to L21 | Ordinary nominal case |
| D07-F2 | Preset at ω = 62.83185307179586 (600 rev/min) and 251.32741228718345 (2400) | rotatingForce 67.07760310449038 and 1073.241649671846; ratio to 1200 rev/min 0.25 and 4.0 | ch:L18 to L20; d07:L22 to L26 | Property: force with ω² (LO3) |
| D07-F3 | Preset plus trial mass 0.10619347097559244 kg at 0.160 m, θ_t = 0, 90°, 180°, 210°, 211°, 212°, 213°, 215°, 211.9847537199698° | residual 0.03266675506023314 at 0° (force 515.852719218856); 0.009362337821610481 at 180° (147.84411290984346 N, share 0.551); 4.5212555754808866e−6 at 212° (0.07139680628194553 N); at the exact angle residualClosed true; the others by d07 lines | ch:L21, L22; d07:L27 to L39 | Activity A002, misconception M-a |
| D07-F4 | Preset on knife edges, query φ = 0 | greatestWeightMoment = 0.16662435234284698; weightMoment(0) = −0.14132895553159203 (clockwise); restRotorAngle = 238.01524628003023° (turn 121.98475371996979° clockwise); U points to 270° at rest | d07:L40 to L46 | Activity A003, LO4 |
| D07-F5 | F1 with the trial mass at the exact angle, knife edges | greatestWeightMoment and weightMoment(0) rounding only (2.9e−17, 2.3e−17 N·m, below g S × 1e−12); restRotorAngle `underdetermined` | d07:L47, L48 | Neutral equilibrium |
| D07-F6 | Preset run, queries φ = 0, π/2, 2π | forceOnBearings (227.577960916882, 142.12230337568673) at 0; (−142.1223033756867, 227.577960916882) at π/2; weightMoment(π/2) = 0.08825984999999996; φ = 2π returns exactly the φ = 0 values (seam rule; direct evaluation differs by 2.8e−14 N) | d07:L49 to L59 | Query, periodic seam |
| D07-F7 | Preset phasor diagram at 10 units = 5 kg·mm | arrows 60, 36, 36 u; heads (60, 0), (60, 36), (28.82, 18); closing 33.98 u; worst drawing error 1.72544 kg·mm within τ = 2.07477 | d07:L60 to L69 | Diagram scale and the graphical rule |
| D07-F8 | Three masses 1.0 kg at 0.1 m, θ = 0, 2π/3, 4π/3 | balanced true (\|U\| 3.47e−17 against the limit 3.00e−13); unbalanceAngle, correctionAngle, restRotorAngle `underdetermined`; correctionMass 0 | ch:L23; d07:L89 to L93 | **Already balanced**, zero resultant |
| D07-F9 | Preset at ω = 0 | rotatingForce = 0 exactly; correction unchanged from F1 | d07:L94 | Disc at rest |
| D07-F10 | Preset plus 0.5 kg at r = 0, θ = π/4 | U identical to F1 (change 0) | d07:L95, L96 | Mass on the axis |
| D07-F11 | The six orders of the preset masses | U equal to F1 within 5.3e−17 S | d07:L97 | Property: order independence |
| D07-F12 | Correction found from the force at 600 and 2400 rev/min, m_c = F/(ω² r_c) | 0.10619347097559244 kg both | d07:L98, L99 | Property: correction independent of speed (M-e) |
| D07-F13 | Preset with correction radius 0.080, 0.160, 0.320 | correctionMass 0.21238694195118488, 0.10619347097559244, 0.05309673548779622; m_c r_c = 0.01699095535609479 each | d07:L100 to L102 | Property: any radius, same m r |
| D07-F14 | P007 masses, correction add, given mass 0.1 kg; and 0.25 kg | 0.1 kg: correctionRadius `infeasible` (3.3406586176980135 m > 2 m), code `d07.correction-out-of-reach`; 0.25 kg: 1.3362634470792054 m, valid | d07:L103, L104 | Correction out of reach and its neighbour |
| D07-F15 | Preset plus 100 kg at r = 2 m, θ = 359.9° | valid; \|U\| = 200.01439601644475 | d07:L105 | Upper domain |
| D07-F16 | Preset with one massKg = 0, then −0.1 | `invalid-input`, `d07.mass-not-positive` | by rule (2.6) | Invalid mass |
| D07-F17 | Preset with one radiusM = −0.01, then 2.001 | `invalid-input`, `d07.out-of-range` | by rule | Radius domain |
| D07-F18 | Preset with correction radius 0; then given mass 0 | `invalid-input`, `d07.correction-radius-zero`; `d07.correction-mass-zero` | by rule | **Zero correction radius**, zero correction mass |
| D07-F19 | Preset with θ = 2π, then θ = −0.001 | `invalid-input`, `d07.out-of-range` | by rule | Angle domain |
| D07-F20 | Preset with ω = −1, then 1000.001 | `d07.speed-negative`; `d07.out-of-range` | by rule | Speed domain |
| D07-F21 | No masses; seven masses | `invalid-input`, `d07.mass-count` | by rule | Count |
| D07-F22 | Preset with massKg = NaN; extra key `phase`; correction with both radiusM and massKg | `d07.not-valid`; `d07.not-valid`; `d07.correction-spec` | by rule (master S2) | Non-finite, unknown key, cross-field |
| D07-F23 | Preset run, queries φ = −0.01 and 2π + 0.01; φ = 2π | `unsupported`, `d07.rotor-angle-out-of-range`; 2π valid (F6) | by rule (2.6, 2.8) | Query domain |
| D07-F24 | P001: (1.2, 0.100, 30°), (0.8, 0.140, 100°), (1.5, 0.090, 200°), (0.6, 0.120, 300°); ω = 47.12388980384689; add, radius 0.150 | U = (−0.006384051250661198, 0.06177191991592245); \|U\| = 0.062100935584499896; θ_U 95.90049952058598°; force 137.90512511022303; correctionMass 0.4140062372299993 at 275.900499520586° | ch:L27 to L35; d07:L110 to L125 | Worked case |
| D07-F25 | P002: (1.5, 0.080, 20°), (1.0, 0.090, 75°), (0.8, 0.100, 160°); add, radius 0.120; construction at 10 u = 20 kg·mm | U = (0.06088141889066319, 0.1553373530311499); \|U\| = 0.166841962386159; θ_U 68.59828112121603°; correctionMass 1.3903496865513252 at 248.59828112121602°; τ 11.421 kg·mm, worst 9.22339 | d07:L127 to L147 | Worked case, graphical |
| D07-F26 | P003: one effective mass with m r = 0.0024 at 75°; remove, radius 0.090; add, radius 0.120; ω = 3000 rev/min | remove 0.026666666666666664 kg at 75°; add 0.020 kg at 255°; force 236.8705056261446; greatestWeightMoment 0.023535959999999998 | ch:L39 to L41; d07:L149 to L155 | Worked case, remove and add |
| D07-F27 | P004: force 45 N at 900 rev/min | 180.0 N at 1800; 20.0 N at 600; 1500.0 rev/min for 125 N; \|U\| 0.00506605918211689 | d07:L157 to L161 | Worked case, speed |
| D07-F28 | P005: (0.5, 0.200, 0), (0.7, 0.150, 135°), (0.4, 0.250, 250°); ω = 94.24777960769379; add, radius 0.180 | U = (−0.00844822635715433, −0.019723050054003363); \|U\| = 0.021456263235112474; θ_U 246.81247749399944°; force 190.58834705057802; correctionMass 0.11920146241729153 at 66.81247749399944° | ch:L45 to L52; d07:L163 to L177 | Practice case |
| D07-F29 | P006: (1.2, 0.070, 300°), (0.9, 0.100, 10°), (0.6, 0.150, 100°); add, radius 0.100; construction at 10 u = 15 kg·mm | U = (0.11500436178107502, 0.03151489984322961); \|U\| = 0.11924425412069624; θ_U 15.324687014771838°; correctionMass 1.1924425412069624 at 195.32468701477185°; τ 9.58111, worst 7.54979 kg·mm | d07:L179 to L199 | Practice case, graphical |
| D07-F30 | P007: (3.0, 0.120, 40°), (2.0, 0.150, 160°); add, given mass 2.5; add, radius 0.100 | \|U\| = 0.33406586176980135 at 91.05172443537292°; correctionRadius 0.13362634470792054 at 271.05172443537293°; correctionMass 3.3406586176980135; greatestWeightMoment 3.276066983324822 | ch:L56, L57; d07:L201 to L213 | Practice case, mass given |
| D07-F31 | P008: \|U\| = 0.00085; ω = 3000 and 3600 rev/min; force limit 50 N | 83.89163740925954 N; 120.8039578693337 N (ratio 1.44); 242.535625036333 rad/s = 2316.0446160248907 rev/min | d07:L215 to L218 | Practice case, speed |
| D07-F32 | P101: (0.6, 0.110, 25°), (0.45, 0.140, 150°), (0.8, 0.075, 290°) | U = (0.02577792210553939, 0.0030112480277316687); \|U\| = 0.02595320563560067; θ_U 6.662809775943936° | d07:L223 to L232 | Assessment answer |
| D07-F33 | P102: (1.0, 0.080, 40°), (1.2, 0.060, 130°), (0.5, 0.140, 215°); construction at 10 u = 10 kg·mm | U = (−0.042337795548142015, 0.0664278581349163); \|U\| = 0.07877276984002048; θ_U 122.51139943044718°; τ 7.51932, worst 5.89984 kg·mm | d07:L234 to L252 | Assessment answer, graphical |
| D07-F34 | P103: (2.5, 0.090, 70°), (1.8, 0.110, 200°); add, radius 0.140 | \|U\| = 0.18043454208363027 at 127.20559826094191°; correctionMass 1.288818157740216 at 307.2055982609419° | d07:L254 to L265 | Assessment answer |
| D07-F35 | P104: (0.4, 0.150, 0), (0.3, 0.200, 90°) and options a to e as trial masses | \|U\| = 0.08485281374238571 at 45°; residual share a and e 0.000556, b 2.00, c 0.237, d 0.766; with the exact masses a and e residualClosed true | d07:L267 to L283 | Assessment answer, choice set |
| D07-F36 | P105: 96 N at 1500 rev/min | 216.0 N at 2250; 24.0 N at 750 | d07:L285 to L287 | Assessment answer |
| D07-F37 | P106: \|U\| = 0.018, force limit 200 N | 105.40925533894598 rad/s; 1006.5842420897409 rev/min | d07:L289 to L291 | Assessment answer |
| D07-F38 | P107 disc A (0.3, 0.100, 0), (0.2, 0.150, π); disc B (0.3, 0.100, 0), (0.2, 0.100, π) | A balanced true (3.7e−18); B \|U\| = 0.009999999999999995 at 0°, restRotorAngle 270° (clockwise 90°), weightMoment(0) = −0.09806649999999995 | d07:L293 to L297 | Assessment answer, LO4 |
| D07-F39 | P108: \|U\| = 0.012 at 0°, knife edges, φ = 0 | weightMoment(0) = −0.1176798 (clockwise); after the exact correction rounding only | d07:L299, L300 | Assessment answer, LO4 |
| D07-F40 | The answer rule of 3.6 and the reading rule of 3.7 against the printed answers and the listed slips | 22 of 22 as intended: every printed answer accepted, every slip rejected | d07:L323 to L347 | Marking check |

Coverage of the template's categories: ordinary source-style cases F24 to F39 (new numbers, no source); independently derived nominal F0, F1; limit and zero F8 (already balanced), F9 (at rest), F10 (mass on the axis), F14 (out of reach and its neighbour), F15 (upper domain); invalid cross-field F22; invalid single-field F16 to F21; singular, branch and event: none in the valid domain (2.6), so F8 and F5 test that the angle-free states are reported as `underdetermined`, not as 0°; symmetry and property F2, F6 (seam), F11 to F13; force balance: F1, F3 (residual after correction and at the exact angle); grid convergence: not applicable (no numerical method); exact and approximate agreement: not applicable (no short form in D07); graphical calibration F7, F25, F29, F33.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/d07_reference.py`, exit 0, under one second, output byte-identical on a second run, line-feed endings. Largest disagreement between routes, per quantity (d07:L350 to L387): unbalance size, components against the triangle rule, 2.1e−16 of S; angle 8.9e−16 rad; force size, components against 720 samples, 4.3e−15 of the force; force vector at a query 7.1e−16; residual with a trial mass, components against the triangle rule, 1.1e−13 of S; weight moment, closed form against the moments of each mass, 1.1e−16 of g S; rest angle, closed form against bisection, 0 (to the bisection's 200 halvings); forces and speeds at a new speed, the square of the ratio against the components, 3.5e−16 or better; order of the masses 5.3e−17. The one large value, 6.2e−9 for three equal masses that cancel, is the triangle rule failing near closure (d07:L93), which is why 2.1 forbids that route in the model; the component route gives 3.5e−17 there. The chapter script found the same quantities by phasor against samples, at most 5.4e−15 (ch:L487 to L492). Section 9 of the d07 output confirms that 49 of 49 cited chapter values print the same digits as this script (d07:L390 to L441). The chapter's printed residuals after correction (ch:L17, L36, L53) and its 3.5e−17 (ch:L23) are rounding noise; they are compared by the zero rule, not digit for digit.

**Property tests** (to be written in T2, not executed): the force at 2 ω is four times the force at ω for every case; U is the same for every order of the masses; the correction does not depend on ω; any r_c gives m_c r_c = |U|; the residual after the exact correction meets the zero rule at every φ; query at 2π equals query at 0; the rest angle puts U at 270° in the fixed frame; a balanced disc has zero weight moment (to rounding) at every φ.

**Sentence tests:** every number in an observation sentence equals the model value formatted by YS5 (3 s.f.); every speed carries rev/min; every angle carries degrees and is counter-clockwise from the 0° line.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 counts with the YN5 exception); A001 two speeds and the square sentence; A002 drag to 180° and to 212° with the closed marker; A003 Release with and without the balance mass; reduced motion (no turning, scrubber only); keyboard-only route (selector, arrow keys on the balance mass, Release); mobile route at 320 and 390 px; the construction kit in P006 by pointer and by the text list, a wrong arrow and the three hint rungs, Undo and Redo; P102 marked; save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C2, C3 | A001 (More), A002 (diagram) | P001, P002; P005, P006 | P101, P102 | F1, F7, F8, F10, F11, F24, F25, F28, F29, F32, F33 |
| LO2 | C4 | A002 | P001, P002, P003; P005, P006, P007 | P103, P104 | F1, F3, F12 to F14, F24 to F26, F28 to F30, F34, F35 |
| LO3 | C1, C3 | A001 | P001, P004; P005, P008 | P105, P106 | F1, F2, F6, F9, F12, F24, F27, F28, F31, F36, F37 |
| LO4 | C5 | A003 | P003 step 5; P007 (c) | P107, P108 | F4, F5, F8, F26, F30, F38, F39 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, draft 1.0). The plan is not edited; each is for the plan's next draft or for faculty.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | Activity 2's handle moves the balance mass "in 5° steps", but the exact balance angle is 211.985°, off that grid: the nearest steps, 210° and 215°, leave 9.29 N and 14.1 N (3.5 % and 5.3 % of the shake). The observation "At 212°: The bearings feel no force" is also not exact: 212° leaves 0.0714 N (0.027 %) | 6.1 heading 7, row 2; d07:L33 to L38 | Whole-degree steps (A002); the sentence states the model's residual; the closed marker appears below 0.5 drawing units, which of the whole degrees only 212° reaches |
| 5.5-F2 | The plan names cases W1, W2, P1, P2; master L4 reserves `<topicId>-Pnnn` for problems, so "D07-P1" and "D07-P001" could be read as one ID | 6.1 heading 9; master L4 | D07-P001 to D07-P008 (worked and practice) and D07-P101 to D07-P108 (assessment), with the mapping table of 3.4 |
| 5.5-F3 | The chapter output prints six significant figures, too few for the 1e−9 fixture tolerance | appendix B; 6.1 heading 12 | `reference/d07_reference.py` prints full precision and checks 49 cited chapter values at their printed digits (49 of 49) |
| 5.5-F4 | Master L2 asks for one worked and one practice case per distinct method. The plan's four cases are all solved by components; the graphical polygon (the plan's own YP2 and the starter's "learner-built with geometric scoring") has no case; the speed rule of LO3 and the knife-edge test of LO4 have no case of their own | 6.1 headings 9, 10 | Added P002 and P006 (graphical), P004 and P008 (speed), P003 step 5 and P007 parts (b) and (c) (knife edges, mass for a second radius) |
| 5.5-F5 | YQ3 says the angle of a zero unbalance is "Not defined" but gives no numeric zero: the component sum of three cancelling arrows is 3.5e−17 kg·m, not 0, and an arrow-by-arrow polar sum gives 1.9e−9 kg·m | YQ1, YQ3, YM3; ch:L23 | The zero rule of 2.3 (\|U\| ≤ 1e−12 S on the component sum); the model must use components (2.1 Method) |
| 5.5-F6 | YQ1 speaks of "the rotating force on the bearings" without saying which body pushes on which (principle 3, YQ8) or that it is the total of both bearings | YQ1; section 3 principle 3 | "The force of the disc on its bearings", the total; the split between two bearings is D08's (2.7) |
| 5.5-F7 | Activity 3 ("The disc rolls until its heavy side, at 32°, is at the bottom") needs a knife-edge model that is in no equation set (YE1 lists unbalance, correction and force only) and that the chapter script does not compute; the sentence also gives neither the sense of turning nor how far | 6.1 heading 7, row 3; YM1 | Knife-edge test claimed as D07 item 4 (2.7); derivation (5), (6); computed in d07 (clockwise, 122°); sentence of 3.3 |
| 5.5-F8 | The preset cannot tell misconception M-a ("opposite the heaviest mass") from "opposite the largest m r": its heaviest mass (0.20 kg) also has the largest m r (30 kg·mm) | 6.1 headings 3, 5 | Kept the preset; P103 (slip at 250°), P104 option d and P107 disc A (heavier mass at the smaller radius) separate the two. For faculty (FY-14) |
| 5.5-F9 | Activity 1 offers three speed buttons, activity 3 needs a with/without choice besides Release; the plan does not say whether these count against the five controls of X1 | 6.1 heading 7; YN1 | Each is one selector, the button equivalent of a handle (X9), outside the five-control count, as in V01 |
| 5.5-F10 | No model domain (number of masses, ranges of m, r, θ, ω, r_c), no state for a zero correction radius, a negative speed, a mass on the axis, or a given balance mass too light to reach, is stated, though master S1 forbids unspecified ranges | YM3 | Proposed in 2.2 and 2.6 as `[New]` test bounds and states |
| 5.5-F11 | YP1 shows "closed" when the arrow is "below the drawing tolerance", but the drawing tolerance is not given; the plan gives no tolerance for a learner's drawing either (FY-3 open) | YP1, YP2; FY-3 | Closed marker below 0.5 drawing units (3.3); construction tolerances and the calibrated reading rule of 3.7 |
| 5.5-F12 | The assumptions of YX1 for D07 omit that the bare disc is balanced and that the steady weight on the bearings is not part of the rotating force | YX1 | Added to 2.1 Assumptions and C3 |
| 5.5-F13 | The plan places the phasor diagram in the simulation-first Experiment but does not say where the learner builds the polygon by hand, nor which workspace pattern that needs | 6.1 heading 8; FY-3 | Construction-first pattern in P002, P006 and P102 (3.7); the Experiment diagram is drawn by the model |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F14 | The A003 turn to rest is shown at a display rate; the model has no dynamics of the turn (no swing, no friction value) | Labelled "Shown slowly"; only the rest angle and the sense are model outputs; for faculty review whether a still before and after is enough |
| 5.5-F15 | LO4 is assessed by one reasoning item (P107) and one moment item (P108); "explain why" is checked by choice, not by free text | Accepted; free-text explanation is not marked automatically (S3); faculty may add a reflective prompt |
| 5.5-F16 | The 45-minute effort, the 4 s display revolution, the 90°/s A003 turn and every domain bound are unmeasured proposals | Kept as `[New]` |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (D07 follows D06 and precedes D08; YD-12): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2), `Lab.tsx`, original assets D07-FIG1 to D07-FIG6 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence, construction and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the rotor drawing kit, the phasor and polygon diagram, and the construction kit of `src/shared/construction/` (built for K01) extended with a closing-side tool and a vector-sum reading rule; whether that extension changes a shared contract needs its own review. No dependency is added. Nothing in this revision is implemented: no `topic.ts`, no `draft/content.md`, no `draft/fixtures.json`, no test.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation (FY-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, FY-1); FY-2, FY-3, FY-14, FY-15; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | Not executed: no model or test exists. Only the reference scripts ran (5.2), which is not a test of the application |
| Integrated browser/UX/accessibility | BLOCKED | Not executed: nothing built |
| Performance/security/export | BLOCKED | Not executed: nothing built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions YD-1 to YD-13 |

Record of this revision: baseline `8a9f556` (branch `claude/dynamics-d07-d12-plan-254d22`), branch `claude/content-d07-112e6e`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D07.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions YD-1 to YD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| YD-1 Chapter placement | One folder `chapters/CH06-dynamics/`; split decided at consolidation | Header, 1.1 and 5.5 cite the plan by that path; no chapter number is shown | Change the path in the header, 1.1 and 5.5 |
| YD-4 Gravity | g = 9.80665 m/s² in models; a case may give 9.81 as a given | 2.2, 2.4 (5), F4, F5, F26, F30, F38, F39; 3.6 accepts 9.81 (P108) | Change the constant and re-run `reference/d07_reference.py`; the knife-edge numbers move by 0.034 % |
| YD-6 Plant visit | None now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| YD-7 Structure | One mode, optional unmarked guess, at most three activities, five controls, with the YN5 exception of one diagram | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default) and add an Explore parameter panel to 4 |
| YD-11 Label prefixes | Y-prefixed plan labels kept until consolidation | Every YC, YS, YQ, YP, YX, YM, HY, FY, CY reference; the convention name `rotor-ccw-v1` | Rename the references when the plans are consolidated |
| YD-12 Queue | Master Q3's place of D07 (after D06, before D08) | 6 | None needed here |

YD-2, YD-3, YD-5, YD-8, YD-9, YD-10 and YD-13 concern D08 to D12 and are not used by D07. Plan rules applied as working proposals (they need the family chapter SSOT, YB-2): YC1 (rotor frame), YS1 and YS5 (units and three significant figures), YQ1 to YQ3 (definitions), YP1 and YP2 (fixed scale, head to tail), YX1 (exact and idealised), YM3 (failure values), YN1, YN4, YN5; and the consolidation entry CY-14 (learner tolerance 0.5 %, "agrees, pending FY-5"), used in 3.6. Proposals of this file that are not plan decisions and await faculty: the model domain bounds and the six-mass limit (2.2), the zero rule (2.3), the rotor-angle query range and export grid (2.8), the display rates (2.8, 3.3), the marking tolerances (3.6), the construction tolerances and the reading rule (3.7), the assessment items and wording (3.5), the new cases P002, P004, P006, P008 and the new parts of P003 and P007.

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.1, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (one-plane phasor U = Σ m r e^{iθ}, force ω²|U|, correction −U, M01 prerequisite, 2d-only, "zero resultant angle undefined; common plane and speed", learner-built polygon with geometric scoring) and its hand-check as fixture D07-F0, executed and correct. New: four objectives with mapping; signed derivation including the knife-edge test; input, output and state tables; the zero rule; ownership statement; sampling policy; six-section design; three activities with task contracts; eight worked and practice cases (four new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; the learner-built force polygon with calibrated marking; export contract; 41 fixtures; findings; working decisions. Added `reference/d07_reference.py` and its output. No owner decision was taken; YD-1 to YD-13 remain open.
