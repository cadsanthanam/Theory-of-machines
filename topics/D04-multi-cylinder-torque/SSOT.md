# D04 — Multi-cylinder torque

Revision 0.6 | 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 0.1; Phase B: the lesson manuscript and fixture data drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1, D01 to D06, non-normative) is the companion; the upstream drafts are D01 (`topics/D01-slider-crank-forces-torque/SSOT.md`, revision 0.3, commit `66dd0ec`) and D02 (`topics/D02-turning-moment-energy/SSOT.md`, revision 0.3, commit `cfc400d`), read on branch `claude/phase-b-engine`, D03 (`topics/D03-flywheel-sizing-speed/SSOT.md`, revision 0.3, commit `eff1bde`, same branch; transfer only) and D05 (`topics/D05-four-stroke-idealized-torque/SSOT.md`, revision 0.4, commit `bbf65a1`) | Reviewer: pending

Sole topic SSOT for D04. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (DR1 to DR12) and decisions (DD-1 to DD-12, FD-1 to FD-14) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_reference_output.txt`) or by the topic-local script `reference/d04_reference.py` (output cited as **d04:L*n***, line *n* of `reference/d04_reference_output.txt`). The two scripts share no code; the second recomputes every chapter value it uses and checks that it prints the same digits: 68 of 68 (d04:L481). Tags: `[Memory]` a teaching statement recalled by the author, needing faculty review; `[New]` wording or a value proposed here; `[Derived]` computed; `[Repo]` taken from a repository file. In the plan D04 is section **6.5** (taught after D05, plan 0.5). Sentences in quotation marks are draft learner-facing wording `[New]` (plan DR11, master L2).

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D04 Multi-cylinder torque; family Dynamics and vibrations, engine-dynamics part (master A3). Chapter number and name wait on DD-1; no display number is used here |
| Prerequisites | D05 (the single-cylinder 720° curve and its phase reference), a **model** prerequisite for the Guided path. D02 (work, mean torque, stored energy, fluctuation and its coefficient; the `TorqueCurve` type and its `'sum'` kind), a **model** prerequisite for every integral. D01 (slider-crank torque), named by the starter, a model prerequisite only for the Explore choice "the engine rig", offered since revision 0.6 and reached through D02's engine curve (2.3, WD-7, 5.5-F21). D04 re-derives nothing from any of them |
| Required prior skills (not edges) | Reading a value off a curve at an angle; adding two signed numbers; angles larger than 360°; dividing a cycle into equal parts. The Overview carries a three-line refresher ("a curve moved later by 180° has at 400° the value the first had at 220°"; "a four-stroke cycle is 720°"; "the fluctuation of energy is the swing of the stored energy") |
| Model ownership | D04 owns model `d04-multi-cylinder-torque`: **phase composition** (an explicitly declared cycle; the firing delay of each cylinder, from even spacing, a list or a firing order; the shifted copies and the `'sum'` curve that adds them) and the **equal-basis comparison** of the combined fluctuation with that of one cylinder doing the same work (plan 6.5 heading 8). Candidate consumers named in the plans: none (D06 does not use it) |
| Duration | 40 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (DD-12) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N+P/R2 (`TOPICS.md`, as in the starter), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c6` (D04-C1 to D04-C6); Experiment activities D04-A001 to D04-A003; worked and practice problems D04-P001 to D04-P012; assessment items D04-P101 to D04-P108; figures D04-FIG1 to D04-FIG4; fixtures D04-F0 to D04-F17, with D04-F1c, D04-F2-1 to F2-6, D04-F5a to F5d, D04-F6b and D04-F7a to F7f |

### 1.2 Objectives

The four objectives are the plan's D04-O1 to D04-O4 (plan 6.5 heading 3), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| O1 | Build the combined torque curve of several cylinders by shifting one cylinder's curve by each firing delay and adding, on one declared cycle | C1, C2 | D04-A001 | P001 (worked), P002 (practice) | P101, P102 | F2-2, F10, F13, F14 |
| O2 | Find the firing delays for evenly spaced cylinders (the cycle divided by the number of cylinders) and from a given firing order, and say why the order does not change the combined curve | C3 | D04-A002 | P003 (worked), P004 (practice) | P103, P104 | F3, F11, F15, F16 |
| O3 | Compare the fluctuation of energy of one and of several cylinders **on an equal basis**, the same work per cycle, and explain which waves of the curve survive even spacing | C4, C5 | D04-A001, D04-A002 | P005, P007, P008 (worked), P006, P012 (practice) | P105, P106 | F0, F1, F1c, F2-1 to F2-6, F4, F10, F12, F14 |
| O4 | Explain what uneven spacing costs, including cylinders that fire together | C6 | D04-A003 | P009, P011 (worked), P010 (practice) | P107, P108 | F2-2u, F6, F6b, F8, F9, F17 |

Excluded content, and why: the balance of the reciprocating and rotating masses and the choice of crank arrangement for balance (later balancing topics; the plan says firing order "matters for balance and bearing loads, which later topics own"); choosing a firing order from the crank throws (the starter's boundary "firing order not inferred"; 2.6); torsional vibration of the crankshaft (vibration topics); speed, power and the flywheel for the combined engine (D05 gives the power relation, D03 the flywheel; the transfer of 1.3 points to them, nothing is computed here); cylinders of different sizes or shapes on one shaft (plan sketch has one `single` curve; WD-10); cylinders on different cycles (`unsupported`, 2.6); a real combustion curve (DR11).

### 1.3 Application, question, misconceptions, scaffolds, transfer

**Application `[New]`.** A workshop owner must replace a single-cylinder four-stroke engine that drives a saw with one of the same power. A dealer offers the same total power as one large cylinder, as two, or as four smaller ones on one shaft. The owner wants to know how much smoother the shaft turns with more cylinders, and whether the way they are timed matters.

**Driving question `[New]`.** "Four small cylinders do the same work per cycle as one large one. How much smaller is the swing of energy the flywheel has to carry, and what happens if the cylinders are timed badly?"

**One idea (plan 6.5 heading 1, `[Repo]`).** "More cylinders, evenly spaced, do not add their fluctuations. Each fills the gaps the others leave, so the shaft gets more work and a smoother torque at the same time."

**Misconceptions addressed `[Memory]`.** (a) "Two cylinders give twice the fluctuation of one" (plan): with D05's cylinder, one gives 870.871 J; two firing 360° apart give twice the work with 679.467 J; four give four times the work with 187.500 J (d04:L74, L91, L140; ch:L346, L350, L364; C4, A001). (b) "The firing order changes the torque curve" (plan): 1-3-4-2 and 1-2-4-3 use the same set of firing delays and give the same curve (d04:L172, L173; ch:L370, L371; C3, P104). (c) "More cylinders are always smoother": two cylinders firing 180° and then 540° apart swing by 1118.757 J, more than one cylinder alone (870.871 J) although the work has doubled (d04:L106; ch:L354; C6, A003). (d) "Space four-stroke cylinders over one turn": four cylinders 90° apart on a 720° cycle swing by 1896.690 J, 10.116 times as much as four 180° apart (d04:L236, L242; P103 slip, P108). (e) "Compare with the one cylinder I started from": that hides the work; the fair comparison is one cylinder doing the same work per cycle (P106 slip). (f) "Half a turn apart always helps": for a curve whose rise and fall repeat every half turn, two cylinders 180° apart give exactly the fluctuation of one cylinder of the same work (d04:L48; C5, F1c).

**Scaffolds `[New]`.** Each cylinder's curve drawn thin, the sum heavy, the mean line labelled; a cursor that shows each part and the sum at one angle ("cylinder 1 + cylinder 2 = shaft"); "720° = one cycle" printed on the axis (DR5); firing delays written beside each cylinder's colour; the equal-basis line "One cylinder doing the same work: … J" always in the same place; hints one at a time (master L2).

**Transfer.** D03 sizes the flywheel for any of these combined curves from its fluctuation; D05's power relation gives the combined power as the combined work per cycle times the cycles per second; the harmonic view of C5 returns in the balancing and vibration topics.

### 1.4 Source map and rights

**BLOCKED.** No lecture notes, textbook or faculty problem set was opened (plan X-3, FD-1). Every teaching statement tagged `[Memory]` needs faculty review; every number is newly authored and computed by the two scripts named in the header. Nothing is copied from a textbook. No figure exists yet; D04-FIG1 to D04-FIG4 are to be drawn in code from the model (4), with no third-party asset. When sources are supplied, each solved-problem type of 3.4 is matched to the notes problem by problem (FD-1), and any disagreement goes to 5.4.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d04-multi-cylinder-torque`, version 0.1.0 (draft), owner D04. Convention `D-xy-ccw-v1` (plan section 3). Consumes D05 or D02 (or D01, reference-only) for the single curve and D02 for every integral (2.3). **Exact for this model**: a sum of shifted straight-line curves is a straight-line curve on the merged corners, and a sum of shifted harmonic curves is a harmonic curve (plan 6.5 heading 8); D02 integrates both exactly. A sum of engine curves is exact too: D02 0.3 integrates it from the work between two angles that D01 0.3 offers (D02 2.4.12); neither is built |
| Quantities | The declared **cycle angle** Θ, 2π (360°) or 4π (720°). n cylinders, 1 to 12 (plan). Firing delay d_i of cylinder i, 0 ≤ d_i < Θ, with d_1 = 0 when even spacing or a firing order is given. One cylinder's torque T_1(θ) on Θ. The combined torque T(θ) = Σ T_1(θ − d_i), each argument taken modulo Θ. Work per cycle W, mean torque T_m, stored energy E(θ), fluctuation ΔE and coefficient C_E of the combined curve (from D02). Equal-basis fluctuation ΔE_eq and ratio ρ = ΔE_eq / ΔE (2.4.6) |
| Assumptions | Every cylinder has the same torque curve, shifted only (plan sketch: one `single` curve; WD-10). All cylinders share the crank angle of one rigid shaft turning one way at a steady mean speed (D02, D03). The single curve is taken as given; it does not change when other cylinders are added. Firing delays are given or follow from a given order; nothing is inferred from crank geometry (the starter's boundary) |
| Convention `D-xy-ccw-v1` | As D01 2.1 and D05 2.1: θ counter-clockwise from +x; θ = 0 is cylinder 1's extended stop and, for a four-stroke curve, the start of cylinder 1's suction stroke, so cylinder 1's working stroke starts at 360° (D05 2.7). A firing delay is how far a cylinder's whole cycle runs behind cylinder 1's (WD-9). Torques counter-clockwise positive. Energies in joules, angles in radians internally, degrees only at the display and export boundary (master S1) |
| Mapping to the master frame (S1) | The identity map, as D02 2.1 |
| Method | Delays from the firing input (2.4.3). D04 builds a D02 `'sum'` curve (parts: the single curve with each delay); D02 evaluates and integrates it exactly. The equal-basis fluctuation is n times the single curve's fluctuation, also from D02 (2.4.6). No time stepping, no sampling of outputs |
| Outputs | 2.5 |
| Status | Run status `valid`, `invalid-input` or `unsupported` (master S2, S3; plan). Inside a `valid` run the equal-basis ratio is a per-quantity Outcome that may fail (WD-6). Never `event-limited` or `infeasible` |
| Verification | Independent reference `reference/d04_reference.py` (two or more routes per quantity, 5.2) and the chapter script (ch); model tests at rtol 1e-9 on the work per cycle and on the fluctuation for straight-line and harmonic curves (plan 6.5 heading 8; master S4) |

### 2.2 Inputs of the model

| Key | Symbol | Meaning | SI unit | Allowed `[New]` unless stated | Default |
|---|---|---|---|---|---|
| `cycleSpanRad` | Θ | The declared cycle; required (WD-2) | rad | 2π or 4π exactly; any other value `invalid-input` | 4π |
| `single` | T_1 | One cylinder's curve, a D02 `TorqueCurve` taken from its owner (plan): D05's 720° curve, a D02 harmonic or polyline curve, or D01's engine (reference-only, WD-7) | — | Its cycle angle must equal Θ, else `unsupported` | D05's preset (−30, −220, +1050, −50 J as triangles) |
| `cylinders` | n | Number of cylinders | — | Whole number 1 to 12 (plan) | 1 |
| `firing` | — | `{ kind: 'even' }`, `{ kind: 'delays'; delaysRad }` or `{ kind: 'order'; order }` (plan) | rad | Delays: exactly n values, each 0 ≤ d < Θ. Order: every cylinder 1 to n once | `{ kind: 'even' }` |
| query `crankAngleRad` | θ | Angle of the cursor | rad | Any finite value; reduced modulo Θ | — |

Cross-field constraints: the single curve's cycle equals Θ; the delay count equals n. A firing order means even spacing in that order: cylinder c's delay is (its place in the order − 1) × Θ/n (plan; d04:L313, L315). No effective value is hidden: the delays used are always shown, whatever the firing input (master U5).

**Experiment controls** (plan 6.5 heading 6, `[Repo]`):

| Control | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Crank angle (the cursor) | degree | 0 to 720 | 1 | 0 | Guided |
| Number of cylinders | count | 1, 2, 3, 4, 6 | — | 1 | Guided |
| Spacing | choice | even; uneven (group C: 180° then 540°); chosen firing delays | — | even | Guided |
| Firing delay of each cylinder | degree | 0 up to, not including, the cycle | 10 | even | Explore |
| Firing order | list | every cylinder once | — | 1-3-4-2 for four | Explore |
| One cylinder's curve | choice | D05's preset (720°); the D02 preset curve (360°); the engine rig of D01 (360°) when WD-7 allows | — | D05's preset | Explore |

Guided and Explore follow the plan (WD-1, kept open). The declared cycle follows the chosen curve in the Experiment and is printed on the axis; a typed or imported request may disagree, which 2.6 handles. The Explore delay step of 10° reaches every delay of the Experiment's cases (0°, 90°, 180°, 240°, 360°, 480°, 540°, 600°, and the 120° steps of six cylinders). The 144° steps of five cylinders (P103, F15) are an assessment answer and not an Experiment setting (5.5-F18).

### 2.3 What is consumed, and from whom

D04 re-derives none of these. The reference script recomputes them by its own routes only to check the numbers (5.2).

| From | What D04 takes | API today | Gap and handling |
|---|---|---|---|
| D05 (E15) | The single-cylinder 720° curve, kind `'polyline'` for triangles (nine corners), with its phase reference: suction starts at θ = 0, the working stroke at 360° (D05 2.7) | None: D05 is a draft; candidate `d05Run(params).torqueCurve` | None for triangles. The steady-load shape of D05 waits on two edges D05 records (D05 5.5-F2, F3; 2.3 rows below); until then only triangles enter D04 (WD-8) |
| D02 (E7 to E10, `TorqueCurve`) | The `'sum'` kind ("curves of one cycle angle, each delayed by an angle; built by D04", D02 2.2) and its evaluation at θ; work per cycle, mean, crossings, stored energy, highest and lowest, ΔE and C_E of the sum; the same for the single curve (for the equal basis) | None: candidate `d02Run(params)`, `d02Query(run, θ)` (D02 2.7). D02's domain: 1 to 12 parts of one Θ; polylines 2 to 200 vertices; harmonics 0 to 24 terms; 0 < Θ ≤ 100π; each part harmonic, polyline or engine (not areas or another sum), with any finite delay reduced modulo Θ (D02 2.2) | Fits: 12 four-stroke parts merge to at most 98 corners; a sum of harmonic parts keeps at most the single curve's terms. D02 0.3 takes an engine part over D01's own cycle angle, 2π or 4π, and integrates a sum of engine parts from D01's work between two angles: **edge E-a** below. The coefficient of a sum with negative net work is `unsupported` (D02 WD-8) and is passed on |
| D01 (E5, through D02's `'engine'`) | For the Explore choice "the engine rig" (D04-F4) only: the torque of the rig with D02-F5's load, which drives on both strokes | None built: candidates `d01ForcesAt(params, θ)` and `d01WorkBetween(params, θa, θb)` (D01 2.7) | D01 0.3 offers the work between two angles and a `'per-half-turn'` load list, so the rig's load is [+1200, −1200] N (D01-F26): **edge E-b** below. Until D01 and D02 are built, F4 stays reference-only (WD-7) |

**Candidate edges (stated, not frozen; no upstream file is changed by this file). Both are now in the upstream specifications, revision 0.3; neither is built.**

| ID | Edge | Needed for | Owner of the change | Today |
|---|---|---|---|---|
| E-a | D02 accepts an engine curve over 4π and integrates a `'sum'` of engine parts from D01's work between two angles (D05 5.5-F3; D02 5.5-F3) | F4 as a model case; four-stroke cylinders with D05's steady-load shape | D02, with D01 | Adopted (D02 0.3, 5.5-F19, F20; D01 0.3, 5.5-F24). Not built; F4 reference-only |
| E-b | D01 accepts a gas load that is steady on each half turn, given as a list (two values on 360°, four on 720°); D05 builds the four-value list and owns it (D05 5.5-F2) | Four-stroke cylinders with the real crank, through D05 | D01, with D05 | Adopted (D01 0.3, 5.5-F23). Not built; D05 WD-8 |

Nothing else is consumed. D04 does not use D03 (no flywheel is sized here) or D05's power relation (no speed is an input).

### 2.4 Derivation `[Memory]` (signed, SI)

**2.4.1 One shaft, one cycle.** All cylinders drive one crankshaft, so they share its angle θ. Each produces the same torque curve, but at its own time: cylinder i reaches every point of its cycle d_i later than cylinder 1. Its torque at θ is therefore T_1(θ − d_i), read modulo the cycle Θ because the curve repeats. The shaft feels the sum T(θ) = Σ T_1(θ − d_i). The curves can be added only on a common cycle: a 360° curve and a 720° curve describe different machines (2.6).

**2.4.2 Why the cycle must be declared.** For a four-stroke cylinder Θ = 720°, so even spacing of four cylinders is 720°/4 = 180° (d04:L309, L513), not 360°/4 = 90°. Spacing them by 90° crowds the four working strokes into 360° to 90° of the next cycle and leaves 270°, from 90° to 360°, with no working stroke: the fluctuation is 1896.690 J against 187.500 J (d04:L236, L140). A two-stroke or a double-acting engine repeats every 360°, and its even spacing is 360°/n (d04:L311, L312).

**2.4.3 Firing delays.** Even spacing: d_i = (i − 1) Θ / n. A firing order lists the cylinders in the sequence they fire, at even spacing: the cylinder in place p of the order has delay (p − 1) Θ / n. For four cylinders on 720° with order 1-3-4-2, cylinders 1, 2, 3 and 4 have delays 0°, 540°, 180° and 360°; with 1-2-4-3, 0°, 180°, 540° and 360° (d04:L172, L173; ch:L371). Both orders use the same **set** of delays {0°, 180°, 360°, 540°}, and the shaft cannot tell which cylinder has which: the sum is the same (d04:L495; ch:L370). A different set of delays, not a different order, changes the curve (d04:L484, L485).

**2.4.4 The sum of straight-line curves.** Each shifted copy of a straight-line curve is a straight-line curve; the sum is straight between any two neighbouring corners of any copy, so it is a straight-line curve on the merged corners and D02 integrates it exactly (plan 6.5 heading 8). The work per cycle is n times one cylinder's (d04:L498). Two of D05's cylinders 360° apart: at 90° cylinder 1 is in suction (−19.099 N·m) and cylinder 2, 360° behind, is in expansion (+668.451 N·m), so the shaft has +649.352 N·m (d04:L283).

**2.4.5 The sum of harmonic curves: what survives even spacing.** Write one cylinder's curve as T_1 = T_m1 + Σ_k (a_k cos kνθ + b_k sin kνθ), ν = 2π/Θ. Shifting by d_i rotates each harmonic by the angle kνd_i. For n cylinders evenly spaced, kνd_i = 2πk(i − 1)/n, and the n rotated copies of harmonic k add to zero unless k is a multiple of n, when they add to n times the original. So T = n T_m1 + n Σ_{k = n, 2n, …} (a_k cos kνθ + b_k sin kνθ): the mean is multiplied by n, the surviving harmonics too, and every other harmonic cancels (d04:L501, L502). For the plan's case, 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m, three cylinders 120° apart give 1200 + 180 sin 3θ + 75 cos 6θ N·m (d04:L28, L29; ch:L338). The starter's hand-check is the case n = 2 with only a first harmonic: 10 + 2 sin θ twice, half a turn apart, is a steady 20 N·m (d04:L10, L11, L20; ch:L334). If the single curve has only even harmonics, two cylinders 180° apart cancel nothing, and the fluctuation on an equal basis is the same as one cylinder's (d04:L48).

**2.4.6 The equal basis.** The plan compares on "the same work per cycle" (plan 6.5 O3). This file fixes what is held equal (WD-3): the **same cycle**, the **same work per cycle** (so the same mean torque, and the same power at the same speed), and the **same curve shape** for each cylinder; the cylinder size is not held equal. The comparison engine is one cylinder of the same shape scaled to do the n cylinders' total work. Scaling a curve by n scales its stored energy by n, so ΔE_eq = n ΔE_1 and the ratio is ρ = n ΔE_1 / ΔE. At the preset with four cylinders: ΔE_1 = 870.871 J, ΔE_eq = 3483.482 J, ΔE = 187.500 J, ρ = 18.579 (d04:L74, L142, L140, L143; ch:L364). Comparing with the single cylinder itself, ΔE / ΔE_1, mixes two changes (more work and more cylinders) and is shown only in More (d04:L144).

**2.4.7 A hand form for four four-stroke cylinders `[Derived]`.** With D05's triangles and four cylinders 180° apart, every half turn holds one cylinder in each stroke, and the four triangles of a half turn add to one triangle of area W_1 (one cylinder's net work), base π and height 2W_1/π, with zero at each end. The mean is W_1/π, half the height, so the part above the mean is a triangle of half the base and half the height: ΔE = W_1/4, and the largest torque is 2W_1/π. At the preset: 750/4 = 187.500 J and 477.465 N·m (d04:L499, L500, L137, L140; ch:L361, L362). For P108's cylinder, W_1 = 810 J and ΔE = 202.500 J (d04:L403). It is a check and a teaching step; the model uses D02's exact integration.

**2.4.8 Uneven spacing.** Firing delays that bunch the working strokes leave a long stretch where no cylinder drives, and the stored energy falls far before the next working stroke restores it. Two cylinders 180° then 540° apart: lowest −1101.178 J at 380.331°, highest +17.578 J at 703.125°, ΔE = 1118.757 J, 247.886 J more than one cylinder alone (d04:L104 to L106, L167). Cylinders that fire together (equal delays) add as one cylinder of twice the size: two together give exactly twice one cylinder's fluctuation, 1741.741 J, and an equal-basis ratio of 1.000: nothing is gained (d04:L203, L206).

### 2.5 Equations and outputs

| Output | Key | Equation | Unit | Sign |
|---|---|---|---|---|
| Declared cycle | `cycleSpanRad` | Θ, echoed | rad | > 0 |
| Firing delays used | `firingDelaysRad[]` | 2.4.3, by cylinder | rad | 0 ≤ d < Θ |
| Firing set | `firingSet` `[New]` | `even`, `uneven` or `coincident` (2.6) | — | — |
| Combined curve | `torqueCurve` | D02 `'sum'` of the single curve with each delay | — | — |
| Parts at θ | `D04Query.partsNm[]` (plan) | T_1(θ − d_i), each cylinder | N·m | as T_1 |
| Combined at θ | `D04Query.torqueNm`, `storedEnergyJ` | T(θ), E(θ) from D02 | N·m, J | as D02 |
| Combined work, mean, extremes, ΔE, C_E | `energy` | The D02 run of the sum (plan) | J, N·m | as D02 |
| Single cylinder's fluctuation | `equalBasis.singleFluctuationJ` (plan: the n-times value) | ΔE_eq = n ΔE_1 | J | ≥ 0 |
| Equal-basis ratio | `equalBasis.ratio` (plan) | ρ = ΔE_eq / ΔE | — | > 0; `singular` when ΔE = 0 (WD-6) |
| Combined against one cylinder | `fluctuationAgainstOneCylinder` `[New]` | ΔE / ΔE_1 | — | ≥ 0 |
| Equal basis stated | `equalBasis.heldEqual` `[New]` | the text of WD-3 | — | — |
| Diagnostics | `diagnostics[]` | The codes of 2.6 | — | — |

### 2.6 Invalid, limiting and named states (exact sentences, draft `[New]` unless from the plan)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Even firing | n delays spaced Θ/n | `valid`; `firingSet: 'even'` | — |
| One cylinder | n = 1 (F2-1) | `valid`; the single curve unchanged; ratio 1.000 (d04:L77; ch:L346) | Nothing special (plan) |
| Uneven firing | Delays not spaced Θ/n (F2-2u, F8, F9) | `valid`; `firingSet: 'uneven'`; `D04.uneven-firing` | "These cylinders do not fire at equal intervals. Look at the gaps between working strokes." |
| **Cylinders that coincide** (named state) | Two or more equal delays (F6, F6b) | `valid`; `firingSet: 'coincident'`; `D04.cylinders-coincide` with `D04.uneven-firing` (d04:L209, L225) | "The cylinders that fire together act on the shaft like one larger cylinder." (from the plan, adapted: it must also be true when only some of them coincide, 5.5-F17) |
| A steady combined torque | ΔE = 0 (F0; F1c with three or six cylinders) | `valid`; `D02.no-fluctuation` passed on (plan); C_E = 0; ratio `singular` (WD-6) | "The cylinders cancel each other's rise and fall exactly." (plan, adapted). The ratio: "Not defined: the combined torque does not fluctuate." |
| **Offsets that do not fit the cycle** (named state) | A delay below 0 or at or above Θ (F5c, F7a to F7c) | `invalid-input`, `D04.delay-outside-cycle` (plan) | "A firing delay must lie from 0 up to, but not including, the cycle angle (here 720°)." (plan, adapted). If Θ = 360° and the delay lies below 720°: add "This delay would fit a four-stroke cycle of 720°. Check which cycle these cylinders have." |
| Spacing meant for the other cycle | All delays inside Θ but spaced Θ/2n, the even spacing of a cycle half as long (F8) | `valid`, as uneven firing; the observation sentence of A003 names it | "These delays are spaced for a 360° cycle. On a 720° cycle they leave a long stretch without a working stroke." |
| Delays that do not match the count | Not n delays (F5b) | `invalid-input`, `D04.delay-count-mismatch` (plan) | "Give one firing delay for each cylinder." (plan) |
| A firing order that is not a list of every cylinder | A cylinder missing or named twice (F5a) | `invalid-input`, `D04.firing-order-not-a-permutation` (plan) | "The firing order must name every cylinder once." (plan) |
| Curve and cycle disagree | The single curve's cycle differs from Θ (F5d) | `unsupported`, `D04.mixed-cycle-basis` (plan; 5.5-F2) | "Cylinders on a 360° cycle and on a 720° cycle cannot be added on one axis." (plan) |
| Cycle not declared or not 360° or 720° | Θ missing or another value (F7f) | `invalid-input`, `D04.cycle-not-declared` `[New]` | "Say whether these cylinders have a 360° or a 720° cycle." |
| Cylinder count | n < 1, n > 12 or not whole (F7d, F7e) | `invalid-input`, `D04.cylinder-count` `[New]` | "Choose from 1 to 12 cylinders." |
| A firing order asked of the model without delays or an order | — | Not possible: D04 never infers a firing order or delays from a crank drawing (the starter's boundary) | — |
| An input the model does not take, a firing kind it does not know, a delay or query that is not a number `[New]` | — | `invalid-input`, `D04.unknown-field`, `D04.firing-unknown`, `D04.not-finite` (5.5-F21) | "This input is not one the model takes."; "Choose how the cylinders fire: evenly, by delays or in a firing order."; "This value is outside what the model accepts here: enter a number." |
| Errors of the single curve | Any status of D05, D02 or D01 for the single curve | Passed on unchanged | The owner's sentence |

The last valid result stays on screen, marked as the previous one (master U5, 4).

### 2.7 What D04 owns, and who may consume it (candidate, not frozen)

D04 owns phase composition and the equal-basis comparison (plan 6.5 heading 8). The API names are candidates; no API is frozen here.

| Item | Content | Candidate consumers (plans) | Today |
|---|---|---|---|
| Firing delays | From `even`, `delays` or `order` on a declared Θ (2.4.3); the `firingSet` label | None named | — |
| The `'sum'` curve | Built by D04 from the single curve and the delays; D02 owns its evaluation and integrals (D02 2.2) | D02 (integrates it), D03 (could size a flywheel for it, transfer only) | — |
| Equal basis | ΔE_eq, ρ and the stated basis (WD-3) | None named | — |

**Not owned by D04:** the single cylinder's curve (D05, D02 or D01); every integral (D02); the 720° phase reference (D05); speed, power and flywheel (D05, D03); balance and firing-order choice (later topics). Candidate API sketch (plan 6.5 heading 8, with `cycleSpanRad` added by WD-2; not frozen): `d04Run(params)` returning `D04Run` (2.5) as an Outcome; `d04Query(run, θ)` returning D02's query with `partsNm`; `Model<D04Params, D04Run, D02Query & { partsNm: number[] }>`, kind `'swept'`.

### 2.8 Sampling, integration and refinement policy (master S4)

**Which values may be fixtures.** Only exact values: sums at corners, D02's exact segment integration of straight-line sums, rotated harmonic coefficients, closed-form energies at refined crossings (1e-9 rad), hand forms. Grid values are evidence only.

**Evidence.** For straight-line sums a grid of 14400 cells holds every corner (all corners lie on multiples of 0.05° in the fixtures); Simpson's rule there with extremes at nodes agrees with the exact fluctuation to 4.3e-7 relative or better (d04:L497; the chapter's 7200-cell grid, ch:L344 to L366). For harmonic sums Simpson's rule on 72000 cells agrees with the closed form at the crossings within 1e-7 (d04:L27 and the other harmonic checks); for the two engine rigs the sum of closed-form energies and Simpson agree to 8.1e-9 (d04:L505; ch:L373). The direct sum of shifted copies agrees with the merged-corner curve and with the rotated harmonics to 4.3e-14 of the torque scale (d04:L494).

**Plot and export sampling.** Every curve at 1° (361 or 721 samples, the two ends identical), plus every merged corner and every crossing; each value an exact query. Play moves the cursor over one cycle in 8 s on screen `[New]` with the badge "Slowed"; section change, a hidden tab or unmounting pauses (master U3).

## 3. Teaching content and experiment design

**Learner text (Phase B).** `draft/content.md` holds the manuscript in learner language, block by block under these IDs: D04-intro (3.1); D04-C1 to D04-C6 (3.2); D04-A001 to D04-A003 (3.3); D04-P001 to D04-P012 (3.4); D04-P101 to D04-P108 (3.5); D04-recap (3.7); figure briefs D04-FIG1 to D04-FIG4 with text alternatives. It is a draft and is not reviewed. P008 and the engine-rig choice wait on edge E-a being built (WD-7).

### 3.1 Overview (route `intro`)

Application and driving question of 1.3; the refresher of 1.1; the one idea; the four objectives in plain words; D05's single-cylinder curve already drawn on 720°, paused, with its fluctuation 870.871 J shown (d04:L74), as the starting point (plan: "the previous topic's result unchanged").

### 3.2 Concepts (route `concepts`), in dependency order

| Block | Idea `[Memory]` | Figure | Numbers |
|---|---|---|---|
| C1 | One shaft, one cycle: each cylinder's curve is the same curve moved later by its firing delay; the cycle must be declared, 360° or 720° | FIG1 two copies of D05's curve on one 720° axis, the second moved by 360°, delays labelled | Delays 0° and 360° (d04:L85) |
| C2 | Adding curves angle by angle; the sum's work is n times one cylinder's | FIG1 with the cursor at 90°: −19.099 + 668.451 = 649.352 N·m | d04:L283, L86 |
| C3 | Firing delays from even spacing (Θ/n) and from a firing order; the order changes which cylinder fires, not the curve | FIG2 four cylinders with orders 1-3-4-2 and 1-2-4-3 side by side, same sum | d04:L172, L173, L309 |
| C4 | Fluctuation on an equal basis: one cylinder doing the same work; more cylinders, evenly spaced, swing less | FIG3 bars of ΔE for 1, 2, 3, 4, 6 cylinders beside bars of the equal-basis single cylinder | 870.871, 679.467, 430.038, 187.500, 75.496 J; ratios 1.000, 2.563, 6.075, 18.579, 69.212 (d04:L74, L77, L91, L94, L123, L126, L140, L143, L157, L160; ch:L346 to L368) |
| C5 | Why: even spacing keeps only the harmonics whose order is a multiple of the cylinder count | FIG4 the three-cylinder sum of F1 with its two surviving terms | 1200 + 180 sin 3θ + 75 cos 6θ (d04:L28, L29); D02 preset with two cylinders: no gain (d04:L48) |
| C6 | Uneven spacing and cylinders that fire together | FIG2 variant: two cylinders 180° then 540° apart | 1118.757 J against 870.871 J (d04:L106, L74); two together 1741.741 J (d04:L203) |

### 3.3 Experiment (route `experiment`)

Plot pair first (plan 6.5 heading 6, master U2): above, each cylinder's curve thin in its colour, the sum heavy, the mean line; below, the stored energy of the sum on the same axis. Readouts: work per cycle, mean torque, fluctuation of energy, coefficient; the comparison line "One cylinder doing the same work: … J" (plan). Initial state: paused, one cylinder, D05's preset, cursor at 0° (870.871 J; ratio 1.000; d04:L74, L77). Three activities (plan groups A to C, DR7), each with an unmarked prediction first (master L1).

| ID | Activity | Mode | Instruction | Prediction (unmarked) | Handle and action | Observation sentence | More |
|---|---|---|---|---|---|---|---|
| D04-A001 | Add a second cylinder | Guided | "Add a second cylinder that fires 360° after the first. Move the cursor and watch the two parts and their sum." | "A second cylinder is added. Will the fluctuation of energy double, stay about the same, or fall?" (plan) | Number of cylinders 1 → 2 | "The work per cycle is now 1500 J and the mean torque 119.366 N·m. The swing of energy is 679.467 J, less than the 870.871 J of one cylinder. One cylinder doing the same 1500 J would swing by 1741.741 J, 2.563 times as much." (d04:L74, L86, L87, L91, L93, L94; ch:L349, L350) | The parts at the cursor (d04:L283 to L286); the coefficient 0.452978 (d04:L92) |
| D04-A002 | Count up | Guided | "Now try three, four and six cylinders, evenly spaced over the 720° cycle." | "With four cylinders, how much smaller will the swing be than for one cylinder doing the same work: about 4 times, about 10 times, or more?" | Number of cylinders 3, 4, 6 | "Three cylinders swing by 430.038 J, four by 187.500 J and six by 75.496 J. Against one cylinder doing the same work that is 6.075, 18.579 and 69.212 times smaller. With four the torque never falls below zero; with six it stays between 261.014 and 534.761 N·m." (d04:L123, L126, L137, L140, L143, L154, L157, L160; ch:L357 to L368) | Firing order 1-3-4-2 against 1-2-4-3: the same curve (F3); Explore: the D02 curve on 360°, where two cylinders gain nothing and three cancel the swing completely (F1c) |
| D04-A003 | Space them badly | Guided | "Two cylinders again. Now make the second one fire 180° after the first instead of 360°." | "The two cylinders now fire close together. Better or worse than one cylinder?" (plan) | Spacing: even → uneven | "The swing is now 1118.757 J, more than one cylinder alone (870.871 J), although the work has doubled. Both working strokes come in the second turn, and the first turn has none." (d04:L106, L74; ch:L354) | Explore: delays 0° and 0° (one larger cylinder, 1741.741 J, F6); four cylinders 90° apart, "spaced for a 360° cycle" (1896.690 J, F8) |

Task contract (each activity): starts from its own valid paused preset; one handle changes one thing; the observation sentence appears after the first action and reads its numbers from the model (no number is typed into the text); Reset this restores the activity's start; the learner may save a written observation with the run (E1). Explore exposes every control of 2.2's control table.

### 3.4 Solved problems (route `solve`)

One worked and one practice case per objective and per method (master L2; O3 has three methods: harmonics, four-stroke counts, two engines; O4 two: uneven and coincident). Practice cases use new numbers. Hints on request in practice, one at a time (master L2).

| ID | Kind | Objective | Case | Fixture |
|---|---|---|---|---|
| D04-P001 | worked | O1 | Two four-stroke cylinders 360° apart: the sum at four angles | F2-2 |
| D04-P002 | practice | O1 | The same for a new cylinder | F10 |
| D04-P003 | worked | O2 | Firing delays from counts and from a firing order | F3 |
| D04-P004 | practice | O2 | Six cylinders, order 1-5-3-6-2-4 | F11 |
| D04-P005 | worked | O3 | Three cylinders of a formula curve on 360°: which terms survive | F1 |
| D04-P006 | practice | O3 | Two cylinders of a new formula curve | F12 |
| D04-P007 | worked | O3 | Four-stroke cylinders on an equal basis | F2-1 to F2-6 |
| D04-P008 | worked | O3 | Two engines with cranks at right angles (reference-only, WD-7) | F4 |
| D04-P009 | worked | O4 | Two cylinders 180° then 540° apart | F2-2u |
| D04-P010 | practice | O4 | Three cylinders bunched at 0°, 180°, 360° | F9 |
| D04-P011 | worked | O4 | Two cylinders that fire together | F6 |
| D04-P012 | practice | O3 | Four-stroke cylinders on an equal basis, new cylinder | F10 |

**D04-P001 (worked, O1).** Two of D05's preset cylinders (stroke works −30, −220, +1050 and −50 J as triangles) share a shaft; the second fires 360° after the first. Find the shaft torque at 90°, 450°, 540° and 630°, and the work per cycle.
1. Cylinder 2 is 360° behind: at θ it is where cylinder 1 was at θ − 360° (or θ + 360°, on a 720° cycle).
2. At 90°: cylinder 1 in suction, −19.099 N·m; cylinder 2 at 450° in expansion, +668.451 N·m; sum +649.352 N·m (d04:L283).
3. At 450° the two swap: again +649.352 N·m (d04:L284). At 540° both are at a stroke end: 0 (d04:L285).
4. At 630°: −31.831 + (−140.056) = −171.887 N·m, the smallest value of the sum (d04:L286, L88).
5. Work per cycle 2 × 750 = 1500 J; mean 1500 / 4π = 119.366 N·m (d04:L86, L87).

**D04-P002 (practice, O1).** The cylinder of D05's P004 (−40, −260, +1300, −60 J as triangles), two of them 360° apart. Answer: shaft torque at 450° 802.141 N·m; work 1880 J; mean 149.606 N·m; fluctuation 833.829 J (d04:L305, L295, L296, L300). Hints: (1) the second cylinder at 450° is where the first was at 90°; (2) the peak of a triangle is twice its area divided by π; (3) the work per cycle is twice one cylinder's.

**D04-P003 (worked, O2).** Find the firing delays for (a) three, four and six cylinders evenly spaced on a four-stroke cycle; (b) three and two on a 360° cycle; (c) four cylinders on 720° firing in the order 1-3-4-2.
1. Even spacing is the cycle divided by the number of cylinders.
2. (a) 720°/3 = 240°: 0°, 240°, 480°; 720°/4 = 180°: 0°, 180°, 360°, 540°; 720°/6 = 120°: 0° to 600° in steps of 120° (d04:L308 to L310).
3. (b) 360°/3 = 120°: 0°, 120°, 240°; 360°/2 = 180°: 0°, 180° (d04:L311, L312).
4. (c) The order gives the places: cylinder 1 fires first (0°), cylinder 3 second (180°), cylinder 4 third (360°), cylinder 2 fourth (540°). By cylinder: 0°, 540°, 180°, 360° (d04:L313; ch:L371).
5. Order 1-2-4-3 gives 0°, 180°, 540°, 360°: the same four delays, so the same combined curve (d04:L173, L495).

**D04-P004 (practice, O2).** Six cylinders on a 720° cycle fire in the order 1-5-3-6-2-4. Answer: cylinders 1 to 6 have delays 0°, 480°, 240°, 600°, 120°, 360° (d04:L315); the fluctuation is that of six evenly spaced cylinders (d04:L504). Hints: (1) the spacing is 720°/6; (2) a cylinder's place in the order gives its delay; (3) list the delays by cylinder number, not by place.

**D04-P005 (worked, O3).** One cylinder's torque on a 360° cycle is 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m. Three such cylinders have cranks 120° apart. Find the combined torque, the fluctuations and the equal-basis comparison.
1. Shifting a term of order k by 120° turns it by k × 120°. Three copies of a term add to zero unless k × 120° is a whole number of turns, that is unless k is a multiple of 3.
2. Combined: 1200 + 180 sin 3θ + 75 cos 6θ N·m (d04:L28, L29; ch:L338).
3. One cylinder: work 2513.274 J, fluctuation 550.615 J, coefficient 0.219083 (d04:L30, L31; ch:L339).
4. Three: work 7539.822 J, fluctuation 128.854 J, coefficient 0.017090 (d04:L32, L33; ch:L340).
5. Equal basis: one cylinder of the same work swings by 3 × 550.615 = 1651.846 J, 12.820 times as much (d04:L30, L35, L36; ch:L341).

**D04-P006 (practice, O3).** One cylinder: 300 + 120 sin θ + 80 cos 2θ − 40 sin 3θ + 30 sin 4θ N·m on 360°; two cylinders 180° apart. Answer: combined 600 + 160 cos 2θ + 60 sin 4θ N·m; fluctuation 160.000 J; one cylinder 280.350 J; equal-basis ratio 3.504 (d04:L328, L329, L332, L330, L336). Hints: (1) which orders are multiples of 2? (2) the stored energy of the sum is 80 sin 2θ + 15(1 − cos 4θ), with the torque crossing its mean at 45°, 135°, 225° and 315° (d04:L334); (3) on an equal basis compare with twice one cylinder's fluctuation.

**D04-P007 (worked, O3).** D05's preset cylinder in groups of 1, 2, 3, 4 and 6, evenly spaced on 720°. Find each fluctuation and its ratio to one cylinder of the same work.
1. Delays: 360°, 240°, 180° and 120° apart (d04:L85, L117, L134, L151).
2. Work: 750, 1500, 2250, 3000, 4500 J (d04:L69, L86, L118, L135, L152).
3. Fluctuation from D02: 870.871, 679.467, 430.038, 187.500, 75.496 J (d04:L74, L91, L123, L140, L157; ch:L346 to L368).
4. Equal basis n × 870.871: 870.871, 1741.741, 2612.612, 3483.482, 5225.223 J; ratios 1.000, 2.563, 6.075, 18.579, 69.212 (d04:L74, L76, L77, L93, L94, L125, L126, L142, L143, L159, L160).
5. Check for four: ΔE = 750/4 = 187.5 J (2.4.7; d04:L499).

**D04-P008 (worked, O3; reference-only until WD-7 lifts).** Two engine rigs of D02-F5 (crank 40 mm, rod 140 mm, reciprocating mass 0.8 kg, 100 rad/s, a 1200 N gas load that drives on both strokes) on one shaft, cranks 90° apart, 360° cycle. One rig: work 192 J per turn, mean 30.558 N·m, fluctuation 28.153 J, coefficient 0.146629. Two: mean 61.115 N·m, fluctuation 18.031 J, coefficient 0.046957; equal basis 56.305 J, ratio 3.123 (d04:L182 to L189; ch:L374, L375).

**D04-P009 (worked, O4).** The two cylinders of P001, but the second fires 180° after the first. Find the fluctuation and compare it with one cylinder and with even spacing.
1. Delays 0° and 180°: both working strokes fall in 360° to 720° (360° to 540° and 540° to 720°).
2. The stored energy falls through the whole first turn to −1101.178 J at 380.331° and is highest, +17.578 J, at 703.125° (d04:L104, L105).
3. ΔE = 1118.757 J, coefficient 0.745838 (d04:L106, L107; ch:L354).
4. One cylinder alone: 870.871 J, so the pair swings 247.886 J more (d04:L74, L167). Even spacing: 679.467 J (d04:L91).

**D04-P010 (practice, O4).** Three of D05's preset cylinders fire at 0°, 180° and 360°. Answer: fluctuation 952.712 J, coefficient 0.423428; 2.215 times that of three evenly spaced cylinders (d04:L253, L254, L259). Hints: (1) even spacing would be 240°; (2) find the longest stretch without a working stroke; (3) compare with F2-3's 430.038 J (d04:L123).

**D04-P011 (worked, O4).** Two of D05's preset cylinders have the same firing delay. Find the fluctuation and the equal-basis ratio.
1. With equal delays the sum is twice one curve: one cylinder of twice the size.
2. ΔE = 2 × 870.871 = 1741.741 J; coefficient unchanged at 1.161161 (d04:L74, L203, L204).
3. One cylinder of the same work is the same thing: ratio 1.000, nothing gained (d04:L206). The model names the state (2.6, d04:L209).

**D04-P012 (practice, O3; added in revision 0.3, 5.5-F19).** The two cylinders of P002 (−40, −260, +1300, −60 J as triangles, 360° apart) swing by 833.829 J; one cylinder alone swings by 1075.620 J (d05:L283). Answer: one cylinder doing the same work swings by 2151.240 J, and the ratio is 2.580 (d04:L302, L303). Hints: (1) the two do twice the work of one; (2) a cylinder twice as strong swings twice as much; (3) divide by the swing of the two.

### 3.5 Assessment (route `assessment`)

Eight items, two per objective. Kinds follow plan 6.5 heading 7 (firing delays, build a sum at one angle, numeric with unit, an equal-basis ratio, "which spacing is smoother, and why?", "does the firing order change this curve?"), with one firing-delay item in place of the plan's two (5.5-F15). Numbers are new; wording `[New]`.

| ID | Objective | Kind | Wording | Answer | Slip feedback |
|---|---|---|---|---|---|
| D04-P101 | O1 | build a sum at one angle | "One cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Two such cylinders fire 360° apart. Find the shaft torque at 420°." | 466.854 − 14.854 = 452.000 N·m (d04:L346 to L348) | 933.709 N·m (d04:L349): "The second cylinder is 360° behind. At 420° it is where the first was at 60°." |
| D04-P102 | O1 | numeric | "A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720° (the P101 cylinder). Three such cylinders fire 240° apart. Find the work per cycle and the mean torque of the shaft." | 2430 J; 193.373 N·m (d04:L357, L358) | 386.747 N·m (d04:L367): "The cycle is 720°. Divide the work by 4π, not 2π." |
| D04-P103 | O2 | firing delays | "Five cylinders on a four-stroke cycle, evenly spaced. Give the firing delays." | 0°, 144°, 288°, 432°, 576° (d04:L370) | 0°, 72°, …, 288° (d04:L371): "A four-stroke cycle is 720°. Divide 720° by 5." |
| D04-P104 | O2 | does the order change the curve? | "Three cylinders on 720° fire in the order 1-3-2 or 1-2-3. Give the delays of cylinders 1, 2, 3 for each order. Does the shaft torque curve change?" | 0°, 480°, 240° and 0°, 240°, 480°; no, the same set of delays (d04:L373, L374, L496) | "Yes": "The order only says which cylinder fires at each delay. The shaft adds the same three curves." |
| D04-P105 | O3 | numeric | "A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720° (the P101 cylinder). Three such cylinders fire 240° apart. Read the fluctuation of energy of the shaft from the table under the plot, and find its coefficient." | 450.775 J; 0.1855 (d04:L362, L363) | — (numbers read from the plot table) |
| D04-P106 | O3 | equal-basis ratio | "A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720° (the P101 cylinder). It swings by 906.820 J on its own; three such cylinders, 240° apart, swing by 450.775 J. How many times smaller is the swing of the three than that of one cylinder doing the same work?" | 2720.459 / 450.775 = 6.035 (d04:L362, L364, L365) | 2.012 (d04:L368): "That compares with the one small cylinder. The fair comparison is one cylinder doing all 2430 J." |
| D04-P107 | O4 | which spacing is smoother | "Two cylinders with D05's stroke works (−30, −220, +1050, −50 J): one pair fires 360° apart, another 180° then 540° apart. Which shaft runs smoother, and why?" | 360° apart: 679.467 J against 1118.757 J; the working strokes are spread over the cycle (d04:L91, L106) | 180°: "The two working strokes come one after the other, so a whole turn has none." |
| D04-P108 | O4 | numeric | "A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720° (the P101 cylinder). Four such cylinders: spaced 90° apart, or 180° apart. Find both fluctuations and their ratio." | 1992.247 J and 202.500 J; 9.838 (d04:L387, L403, L408) | "Spacing 90° is right": "90° spacing is for a 360° cycle. On 720° it leaves 270° of the cycle without a working stroke." |

P106's 906.820 J is one cylinder's fluctuation, 2720.459 J / 3 = 906.8196 J (d04:L364, L519), given in the wording.

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numeric answer is right when |answer − expected| ≤ atol + rtol |expected| (master S4) with rtol = 0.005 (plan proposal, FD-5) and atol 0.5 J for works and energies, 0.05 N·m for torques, 0.005 for ratios and coefficients `[New]`. Firing delays are exact whole degrees: ±0.5° `[New]`. The sign of a torque is required. P104 and P107 are answered by choices plus the delays. **Figures and tables shown to the learner** (revision 0.4). Prose, readouts, worked solutions and shown answers give computed values to four significant figures; givens and exact results stay as they are; fixtures keep full precision. A problem that asks for a fluctuation with no short hand route (P005 to P008, P105, P108) shows the combined curve with its table (θ, parts, sum, mean, E). Every slip answer of 3.5 lies far outside 0.5 % of its expected answer (the nearest, P106's 2.012, is a third of the answer).

### 3.7 Recap (route `summary`)

Take-away (draft `[New]`): "Several cylinders on one shaft add their torque curves, each moved by its firing delay on one declared cycle. Spaced evenly, they cancel most of each other's rise and fall; compared with one cylinder doing the same work, the swing of energy falls sharply. Bunched together, they can be worse than one cylinder."

| Formula | Meaning |
|---|---|
| T(θ) = Σ T_1(θ − d_i), modulo Θ | The combined torque |
| d = Θ/n, Θ = 360° or 720° | Even spacing |
| W = n W_1, T_m = W/Θ | Work per cycle and mean of the shaft |
| ΔE_eq = n ΔE_1, ρ = ΔE_eq / ΔE | Equal basis: one cylinder doing the same work |
| Survivors: orders k = n, 2n, … | Harmonics left after even spacing |

Common mistakes: spacing four-stroke cylinders over 360°; comparing with the small cylinder rather than one doing the same work; thinking the firing order changes the curve; adding parts at the same angle without the shift. Limits of the model: identical cylinders; the single curve taken as given; a rigid shaft; no balance. Two recall questions `[New]`: "Why do three cylinders 120° apart cancel the first and second harmonics but not the third?" "Why can two cylinders be worse than one?" Next: D06, where the work arrives in one short pulse per cycle.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Workspace pattern plot-first (U2): stage = the plot pair (parts and sum above, stored energy below, one axis); a strip of cylinder chips (colour, number, delay) above the plots; instruction above, observation below in a fixed place; essential controls under the plots (Play, Reset this, the activity's handle, More, Next). Desktop: plots left, readouts and the equal-basis line right. Mobile: plots, readouts, equal-basis line, instruction, observation, controls, More. Guided shows only the activity's handle; Explore adds 2.2's controls in an inspector (WD-1) |
| Visualization policy (U7) | `2d-only`: every quantity is a function of one angle. A 3D crankshaft with throws would suggest that the throws decide the firing order, which this topic does not model (the starter's boundary). No 3D dependency or asset. No Plant visit (DD-6) |
| Plot 1 (torque) | Torque (N·m) against crank angle (degrees), 0 to Θ with "720° = one cycle" or "360° = one cycle" printed on the axis (DR5), ticks every 90°. Parts thin, each in its cylinder's colour with a distinct dash pattern (identifiable without colour); the sum heavy; the mean line labelled. With up to 12 parts, parts beyond six are drawn grey unless selected |
| Plot 2 (stored energy) | E (J) of the sum against the same axis, zero line emphasised, lowest and highest marked, the bracket labelled ΔE (from D02) |
| Readouts | Work per cycle (J); mean torque (N·m); fluctuation of energy (J); coefficient; "One cylinder doing the same work: … J" and the ratio. In More: the delays by cylinder, the firing set, ΔE against one cylinder, the stated basis (WD-3) |
| Accessible alternative | The table in More (θ, each part, sum, mean, E), units in the headers; the delay table; values at the cursor read out on change; all reachable by keyboard |
| Playback | 2.8 |
| Compare | A001 to A003 compare two immutable runs with the changed input named (U5) |
| Invalid and recovery | The sentences of 2.6; the last valid result stays, marked as the previous one; Reset this restores the activity's start; an imported invalid file is rejected with its sentence |

Shared parts: the plot pair waits on a shared plot contract (D02 5.5-F12, D01 5.5-F21); the parts-and-sum plot is topic-local until a second topic needs it.

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D04"; `modelId` `d04-multi-cylinder-torque`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D-xy-ccw-v1`; `cycleSpanRad`; `parametersSI` (the inputs of 2.2, the single curve by its owner's run reference and parameters, the firing input); `firingDelaysRad`; `solverConfig` `{ plotStepDeg: 1 }`; `assumptions` (2.1); `equalBasis.heldEqual` (WD-3); `consumed` (the single curve owner's modelId, modelVersion and runId; D02's for the sum); `runId` (SHA-256 of the canonical snapshot of all of the above, as D01, D02 and D05 propose); the results of 2.5 with each Numeric's status and reason; the learner's prediction and observation text, marked as learner text.

**CSV numerical export** (one row per sample of 2.8, plus corner, crossing and cursor rows marked in a `row` column): headers `row,theta_deg,theta_rad,part_1_N_m,…,part_n_N_m,T_N_m,T_mean_N_m,E_J,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); a metadata block of `# key,value` lines first repeats `runId`, `modelVersion`, `conventionId`, Θ, n, the delays, W, T_m, ΔE, C_E, ΔE_eq and ρ with their statuses, and `firingSet`. A quantity with no value is an empty cell with its status and reason, never 0.

**Print record:** objective, inputs, the plot pair at the cursor, the delay table, the learner's observation, results, the stated equal basis, conclusion.

**Import:** re-validate and re-solve under the current models (D04, D02 and the single curve's owner); reject unsupported versions, out-of-domain values and imported results or scores (E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Every fixture is independent of the eventual model: its numbers come from the two scripts. Angles in degrees for reading; the model takes radians. "D05's preset" is the cylinder −30, −220, +1050, −50 J as triangles on 720° (D05-F1).

| ID | Inputs | Expected | Source lines | Purpose |
|---|---|---|---|---|
| D04-F0 | Θ 360°; single 10 + 2 sin θ N·m; delays 0°, 180° | Combined a steady 20 N·m (largest departure 0); W 125.663706 J; ΔE 0; `D02.no-fluctuation`; ratio `singular` | d04:L10 to L20; ch:L332 to L334 | The starter's hand-check (kept; correct) |
| D04-F1 | Θ 360°; single 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ; three even | Combined 1200 + 180 sin 3θ + 75 cos 6θ; one: W 2513.274123 J, ΔE 550.615196 J, C_E 0.219083; three: W 7539.822369 J, ΔE 128.854081 J, C_E 0.017090; crossings 66.3696° + k × 120°, 113.6304° + k × 120°; ΔE_eq 1651.845587 J; ρ 12.819505 | d04:L28 to L36; ch:L335 to L341 | Harmonic survival; P005 |
| D04-F1c | Θ 360°; the D02 preset 1000 + 400 sin 2θ − 150 cos 4θ; 1, 2, 3, 4, 6 even | Survivors [2, 4], [2, 4], none, [4], none; ΔE 424.511068, 849.022136, 0, 300.000000, 0 J; ρ 1.000000, 1.000000, `singular`, 5.660148, `singular` | d04:L44 to L58 | Explore curve; even harmonics; steady sums |
| D04-F2-1 | Θ 720°; D05's preset; one | W 750 J; T_m 59.683104; largest 668.450761, smallest −140.056350 N·m; E −629.185268 J at 368.0357°, +241.685268 J at 531.9643°; ΔE 870.870536 J; C_E 1.161161; ρ 1.000 | d04:L68 to L78; ch:L345, L346 | One cylinder; initial state |
| D04-F2-2 | as F2-1; two, 0°, 360° | W 1500 J; T_m 119.366207; 649.352168 / −171.887339 N·m; E −17.233456 J at 16.5441°, +662.233456 J at 163.4559°; ΔE 679.466912 J; C_E 0.452978; ΔE_eq 1741.741071 J; ρ 2.563394 | d04:L85 to L95, L165, L166; ch:L349, L350 | A001; P001 |
| D04-F2-2u | as F2-1; two, 0°, 180° | 636.619772 / −159.154943 N·m; E −1101.178464 J at 380.3313°, +17.578125 J at 703.1250°; ΔE 1118.756589 J; C_E 0.745838; ρ 1.556854; 247.886053 J more than one; `D04.uneven-firing` | d04:L100 to L110, L167, L276; ch:L353, L354 | A003; P009 |
| D04-F2-3 | as F2-1; three even (240°) | W 2250 J; T_m 179.049311; 611.154981 / −106.103295 N·m; ΔE 430.037767 J; C_E 0.191128; ΔE_eq 2612.611607 J; ρ 6.075307 | d04:L117 to L127; ch:L357, L358 | A002 |
| D04-F2-4 | as F2-1; four even (180°) | W 3000 J; T_m 238.732415; 477.464829 / 0 N·m; E −93.75 J at 45°, +93.75 J first at 135°; ΔE 187.5 J (= 750/4); C_E 0.0625; ΔE_eq 3483.482143 J; ρ 18.578571 | d04:L134 to L144, L499, L500; ch:L359 to L364 | A002; hand form 2.4.7 |
| D04-F2-6 | as F2-1; six even (120°) | W 4500 J; T_m 358.098622; 534.760609 / 261.014107 N·m; ΔE 75.496324 J; C_E 0.016777; ΔE_eq 5225.223214 J; ρ 69.211625 | d04:L151 to L161; ch:L367, L368 | A002 |
| D04-F3 | Four on 720°, orders 1-3-4-2 and 1-2-4-3 | Delays by cylinder 0, 540, 180, 360° and 0, 180, 540, 360°; same curve (gap 1.7e-16 of scale); ΔE 187.5 J | d04:L172, L173, L495; ch:L369 to L371 | Firing order; P003 |
| D04-F4 | Θ 360°; two D01 rigs with D02-F5's 1200 N load driving on both strokes (D01's half-turn list [+1200, −1200] N), 90° apart (reference-only, WD-7) | One: W 192 J, T_m 30.557749, ΔE 28.152697 J, C_E 0.146629; two: T_m 61.115498, ΔE 18.031392 J, C_E 0.046957; ΔE_eq 56.305394 J; ρ 3.122632 | d04:L182 to L189; ch:L372 to L375 | P008; edges E-a, E-b |
| D04-F5a to F5d | Order 1-3-3-2; three cylinders with two delays; a delay of 7 rad on 360°; a 720° curve on a declared 360° cycle | `D04.firing-order-not-a-permutation`, `D04.delay-count-mismatch`, `D04.delay-outside-cycle` (`invalid-input`); `unsupported` `D04.mixed-cycle-basis` | d04:L264 to L267; ch:L376 to L380 | Plan's refused inputs |
| D04-F6 | as F2-1; two, 0°, 0° | 1336.901522 / −280.112700 N·m; ΔE 1741.741071 J (twice one); C_E 1.161161; ρ 1.000; `valid`, `D04.cylinders-coincide`, `D04.uneven-firing` | d04:L197 to L209 | Named state (the plan's "fixture to be added at T1"); P011 |
| D04-F6b | as F2-1; three, 0°, 0°, 360° | ΔE 1545.713315 J; C_E 0.686984; ρ 1.690230; same codes | d04:L214 to L225 | Named state, partial coincidence |
| D04-F7a to F7f | Delay 720° on 720°; −90°; 540° on 360°; 0 cylinders; 13 cylinders; a 540° cycle. Accepted: four even; order 1-3-4-2; 0° and 180°; twelve even | `D04.delay-outside-cycle` ×3; `D04.cylinder-count` ×2; `D04.cycle-not-declared` (all `invalid-input`); the accepted four `valid` (one with `D04.uneven-firing`) | d04:L268 to L277 | Offsets that do not fit the cycle (named state); input rules |
| D04-F8 | as F2-1; four at 0°, 90°, 180°, 270° | 636.619772 / −159.154943 N·m; ΔE 1896.689815 J; C_E 0.632230; ρ 1.836611; 10.115679 times F2-4; `D04.uneven-firing` | d04:L230 to L242 | Spacing meant for the other cycle; A003 More |
| D04-F9 | as F2-1; three at 0°, 180°, 360° | ΔE 952.712478 J; C_E 0.423428; ρ 2.742288; 2.215416 times F2-3 | d04:L247 to L259 | P010 |
| D04-F10 | Θ 720°; cylinder −40, −260, +1300, −60 J; two, 0°, 360° | W 1880 J; T_m 149.605647; 802.140913 / −203.718327 N·m; ΔE 833.829365 J; C_E 0.443526; ρ 2.579953; torque at 450° 802.140913 | d04:L294 to L305 | P002, P012 |
| D04-F11 | Six on 720°, order 1-5-3-6-2-4 | Delays 0, 480, 240, 600, 120, 360°; ΔE as F2-6 | d04:L315, L504 | P004 |
| D04-F12 | Θ 360°; 300 + 120 sin θ + 80 cos 2θ − 40 sin 3θ + 30 sin 4θ; two, 0°, 180° | Combined 600 + 160 cos 2θ + 60 sin 4θ; one: W 1884.955592 J, ΔE 280.349579 J, C_E 0.148730; two: W 3769.911184 J, ΔE 160.000000 J, C_E 0.042441; crossings 45°, 135°, 225°, 315°; ΔE_eq 560.699158 J; ρ 3.504370 | d04:L324 to L336 | P006 |
| D04-F13 | Θ 720°; cylinder −35, −210, +1100, −45 J; two, 0°, 360°; at 420° | Parts 466.854500 and −14.854461; sum 452.000038 N·m; slip 933.708999 | d04:L345 to L349 | P101 |
| D04-F14 | as F13; three even | W 2430 J; T_m 193.373256 (slip 386.746512); ΔE 450.775418 J; C_E 0.185504; ΔE_eq 2720.458807 J; ρ 6.035065 (slip 2.011688) | d04:L350 to L368 | P102, P105, P106 |
| D04-F15 | Five even on 720° | 0, 144, 288, 432, 576°; slip 0, 72, 144, 216, 288° | d04:L369 to L371 | P103 |
| D04-F16 | Three on 720°, orders 1-3-2 and 1-2-3 | 0, 480, 240° and 0, 240, 480°; same curve | d04:L372 to L374, L496 | P104 |
| D04-F17 | as F13; four at 90° spacing and at 180° spacing | ΔE 1992.246696 J (C_E 0.614891) and 202.5 J (C_E 0.0625, = 810/4); ratio 9.838255 | d04:L377 to L408 | P108 |

Model tests compare at rtol 1e-9 on the work per cycle and the fluctuation (plan 6.5 heading 8), crossings at 1e-9 rad; F4 at rtol 1e-7 while it is reference-only (its values are closed forms and agree with D02-F24 to the digits printed).

**Data form (Phase B).** `draft/fixtures.json` holds D04-F0 to D04-F17 as 33 entries (F2, F5, F7 split as in the table), written by `reference/make_fixtures.py` from the reference script: every expected value is read from a named line of the output, inputs are in SI, angles are in radians, and a second run writes the same bytes. Where a line prints a rounded value, the absolute tolerance is at least half a unit of its last decimal; for crossing angles printed to 0.0001° that is 8.7e-7 rad and not the 1e-9 rad above.

### 5.2 Reference execution, properties and browser scenarios

**Executed (22 December 2026, Python 3.11, `py -3.11 -B`):** `reference/d04_reference.py --write` then `--check`: "output file identical", exit 0; two `--write` runs give byte-identical files (SHA-256 `c576246e…5140`); the output is ASCII only. Every quantity by two or more routes written separately in the script: for harmonic curves, coefficients rotated by each delay and added against the surviving multiples of n (even spacing) and against a direct point-by-point sum of shifted copies; for straight-line curves, the merged-corner curve against the direct sum, exact Fourier coefficients of the sum (orders 1 to 24: those not multiples of n cancel, the others are n times one cylinder's) and n × one cylinder's work; for the engine rigs, the sum of closed-form energies against Simpson's rule of the summed torque; two firing orders against each other; hand forms for four cylinders; Simpson's rule (14400 and 72000 cells) as evidence. No route pair differs beyond its tolerance (d04:L508); the largest disagreement for each quantity is listed (d04:L493 to L506). 68 of 68 chapter values cited print the same digits (d04:L481); two notes on chapter wording are not discrepancies of value (d04:L483 to L488; 5.4).

**Not executed:** any application model, unit, content, browser, accessibility or export test (none exists); `npm ci`, `npm test` and builds (not run, by instruction); the chapter script (not re-run; its committed output was read). No independent review of the script (FD-14).

**Executed for Phase B** (24 December 2026, `py -3.11 -B`): `reference/d04_reference.py --check` (output file identical); `reference/make_fixtures.py`, then `--check` (match) and a second generation with the same SHA-256; a count over `draft/content.md` of 82 numbers in answer tables and 16 in slip tables, all found in the reference outputs of D04, the chapter and D05. Nothing else was run.

**Property tests (for T2):** W = n W_1 for any delays; the sum does not depend on the order of the delays; adding the same angle to every delay shifts the curve and leaves W, ΔE and C_E unchanged; equal delays give ΔE = n ΔE_1 and ρ = 1; for even spacing the harmonics of the sum are n times those of one cylinder at multiples of n and zero otherwise; ΔE ≤ n ΔE_1 always (the swing of a sum is at most the sum of the swings), so ρ ≥ 1 `[Derived]`; E(0) = E(Θ) = 0; n = 1 returns the single curve's D02 run; a delay of Θ or more is always refused.

**Still to author at T1:** the plot axes of 4 for every Experiment choice; the D02-preset Explore observation (F1c); a fixture with four-stroke crank-shape cylinders (edges E-a and E-b are now specified; no reference value for it has been computed).

**Browser scenarios (for T2):** the initial paused one-cylinder state; A001 to A003 with their observations; the coincident and spacing-for-the-other-cycle sentences; a typed delay of 720° shows its sentence and keeps the previous result; export JSON and CSV and re-import; hidden tab pauses Play; mobile order; reduced motion; keyboard reach of every part value at the cursor.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Concepts | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| O1 | C1, C2 | A001 | P001, P002 | P101, P102 | F2-2, F10, F13, F14 |
| O2 | C3 | A002 | P003, P004 | P103, P104 | F3, F11, F15, F16 |
| O3 | C4, C5 | A001, A002 | P005 to P008, P012 | P105, P106 | F0, F1, F1c, F2-1 to F2-6, F4, F10, F12, F14 |
| O4 | C6 | A003 | P009 to P011 | P107, P108 | F2-2, F2-2u, F6, F6b, F8, F9, F17 |

F5a to F5d and F7a to F7f check the input rules; they belong to no one objective.

### 5.4 Source answer discrepancies and rights

No source answers exist (1.4). Repository values: every chapter value cited agrees to its printed digits (d04:L481). Two notes on wording (d04:L483 to L488): (a) the chapter heads F3 "firing order changes which cylinder fires, not the combined curve" (ch:L369); this holds because both orders use the same set of delays, and the lesson says so (2.4.3); (b) the chapter's F5d gives two cylinders `cycleSpansRad` of 360° and 720° (ch:L380 and the chapter script), while the plan's `D04Params` has one `single` curve for every cylinder; this file reads F5d as a single curve whose cycle differs from the declared cycle (5.5-F2). Rights: all numbers newly authored; no figure or text from outside the repository.

### 5.5 Findings

Recorded, not fixed: each needs the owner, the plan's author or an upstream topic. No D01, D02, D05 or plan file was changed.

| ID | Finding | Affects |
|---|---|---|
| 5.5-F1 | The D01 to D06 plan gives D04 Guided and Explore controls (plan 6.5 heading 6); the D07 to D12 part uses one mode (D01, D02 and D05 5.5-F1). No chapter SSOT chooses one rule for the family. **Open** | WD-1; 2.2, 3.3, 4 |
| 5.5-F2 | **Declared cycle.** The plan's `D04Params` has no cycle field (the cycle comes from the single curve), and the chapter's F5d uses a list `cycleSpansRad` that the sketch cannot express. The starter and the brief ask for an explicitly declared cycle. This file adds a required `cycleSpanRad` (2π or 4π), checks it against the single curve and keeps F5d's code for a mismatch | WD-2; 2.2, 2.6, 5.4 |
| 5.5-F3 | **D02's engine curve covers one turn only** (D05 5.5-F3; D02 2.2). A sum of D01 engine parts (F4) needs D01's work between two angles (D02 5.5-F3), and four-stroke engine parts need a 720° engine curve. Taken up as candidate edge E-a; F4 reference-only. **Adopted (revision 0.3):** D02 0.3 takes a 720° engine curve (D02 5.5-F19) and sums of engine parts (D02 5.5-F20); D01 0.3 offers the work between two angles (D01 5.5-F24) | 2.3; WD-7 |
| 5.5-F4 | **D01 needs a load per half turn** (D05 5.5-F2; D01 5.5-F4, F22). Four-stroke cylinders through the real crank reach D04 only through D05 once D01 accepts a half-turn load list. Taken up as candidate edge E-b; only triangles enter D04 now. **Adopted:** D01 0.3 accepts the half-turn list (D01 5.5-F23). **Refused upstream, not needed here:** the plan's free-segment `'schedule'` load (D01 5.5-F25) and a reversing load built from D01's double-acting form (D01 5.5-F26) | 2.3; WD-8 |
| 5.5-F5 | The plan lists "two cylinders at the same firing angle" as `valid` with a "fixture to be added at T1" and no code. This file names the state, adds `D04.cylinders-coincide` `[New]`, `D04.uneven-firing` `[New]` and the `firingSet` label, and fixtures F6 and F6b | 2.5, 2.6 |
| 5.5-F6 | The plan covers a delay outside the cycle (F5c) but not a delay that would fit the other cycle, nor delays inside the cycle spaced for the other one. This file adds F7a to F7c, the extra sentence for a 360° cycle, and F8 (four cylinders 90° apart on 720°: 10.116 times the fluctuation of even firing) | 2.6, A003 |
| 5.5-F7 | The plan's state for a steady sum names `D02.no-fluctuation` (F0) but not what the equal-basis ratio shows when the combined fluctuation is zero. Proposed: `singular` inside a `valid` run, with a sentence (WD-6; DD-7) | 2.5, 2.6; F0, F1c |
| 5.5-F8 | The plan's equal basis is "the same work per cycle"; it does not say what else is held equal. This file states it (WD-3): same cycle, same work, same curve shape, cylinder size free; ΔE_eq = n ΔE_1. For a real engine the shape is not exactly scalable (the inertia torque of D01 does not grow with the gas work), so the basis is an idealisation the lesson should name | 2.4.6, 4 |
| 5.5-F9 | "More cylinders, evenly spaced" is not always smoother on an equal basis: for a curve with only even harmonics (the D02 preset), two cylinders 180° apart give ρ = 1.000 (d04:L48). The plan's group B uses only the four-stroke curve; the lesson must not state the one idea as a rule without "for the curves here" | 1.3 (f), C5, F1c |
| 5.5-F10 | The plan sketch says the sum is "kind 'sum'" and D02 lists `'sum'` as "built by D04". Neither says who merges the corners of a straight-line sum or rotates harmonic coefficients. This file gives D04 the building of the `'sum'` (parts and delays) and D02 its evaluation and integrals, exact by either route. D02's draft states the same division (D02 2.3: D02 evaluates the sum and its integrals, D04 owns the phase composition); closed between the drafts (revision 0.3). D02 0.3 records the same split (D02 5.5-F24). | 2.1, 2.3, 2.7 |
| 5.5-F11 | D04's delays are differences from cylinder 1, so D05's phase reference (D05 5.5-F11) changes only the axis labels, not any result. The learner wording uses "firing delay" relative to cylinder 1 (WD-9); "fires at" would need D05's 360° offset | 2.1, 4 |
| 5.5-F12 | The starter's boundary "firing order not inferred" is kept: D04 takes delays or an order and never infers either from crank throws. The plan's group text says firing order "matters for balance and bearing loads, which later topics own"; no topic is yet named for it | 1.2 Excluded, 2.6 |
| 5.5-F13 | The plot pair waits on a shared contract (D02 5.5-F12); D04 adds up to 12 thin parts to it, which a shared contract should cover | 4 |
| 5.5-F14 | The plan lists 14 fixtures; the objectives, solved problems and assessment need F1c, F6, F6b, F7a to F7f and F8 to F17 here. Their numbers are new and unreviewed | 5.1; FD-14 |
| 5.5-F15 | The plan's assessment asks for two firing-delay items; this file has one (P103) plus P104, which also asks for delays from an order, so that O1 to O4 keep two items each | 3.5 |
| 5.5-F16 | The plan names D01 as needed "only for the two-engine case in Explore", and that case uses the rig at 100 rad/s with its reciprocating mass. Its exactness waited on D02 5.5-F3, as F3 above, which D02 0.3 has adopted; the case waits on D01 and D02 being built. Nothing in D04 depends on speed otherwise | 2.3; WD-7 |
| 5.5-F17 | Correction (revision 0.3). The coincident state's sentence of 2.6, "These cylinders fire together. The shaft sees one larger cylinder.", is false for F6b, where only two of three coincide. Replaced by a sentence that names only the cylinders that fire together | 2.6 |
| 5.5-F18 | Correction (revision 0.3). Revision 0.2 said the Explore delay step of 10° reaches every fixture angle used here; it does not reach P103's 144° (F15). The statement is now limited to the Experiment's cases | 2.2 |
| 5.5-F19 | Revision 0.2 asked for one worked and one practice case per method (master L2) but had no practice case for the four-stroke equal basis. P012 is added from F10's values, so no reference value changed. Still without a practice case: the two-engine case (P008), which is reference-only (WD-7). Cylinders that coincide (P011) are the plain case n times one curve, not a separate method | 3.4, 5.3 |
| 5.5-F20 | **What other drafts ask of D04 (revision 0.3 search of `topics/*/SSOT.md` and the chapter plans).** Consistent with this file: D02 2.2 and 2.3 (the `'sum'` is built here and integrated there); D01 2.7 (the two-engine case, F4); D05 2.7 and 5.5-F11 (the single curve and its phase reference; D04-F2-2 is the two-cylinder case D05 5.2 asks for). Not adopted: D03 2.7 lists D04 as a candidate user of its flywheel equations E11 and E12, but D04 sizes no flywheel (1.2 excluded; transfer only); D05 2.7 lists D04 as a user of the power relation, but D04 has no speed input. D05 revisions 0.3 and 0.4 change no value D04 uses. D03 0.3 has dropped D04 from the users of its flywheel equations (D03 5.5-F22), which settles the first point. D02 0.3 refuses a sampling grid of its own (D02 5.5-F25) and leaves the shared plot contract open (D02 5.5-F12); D04 asks for no grid | 2.3, 2.7 |
| 5.5-F21 | Found in building the model (wave 1, draft and preview only). (a) Where the highest stored energy is reached at several equal peaks, the reference named a later one, chosen by rounding; D02, which the model uses, names the first in the cycle. The reference now does the same: the angle of the highest energy changes in F2-4 (495° to 135°), F2-6, F14 and F17, and no value changes. (b) `make_fixtures.py` gave some positive stored energies, printed to six decimals, a tolerance tighter than the rule of 5.1; it now applies the rule. The reference output and fixtures were regenerated (the digest of 5.2 is of the earlier output). (c) D02 0.3 and D01 are built, so the condition of WD-7 is met: the model runs the two engine rigs and F4 is a model test at its own tolerance. Showing the Explore choice is wave 2's. (d) Codes added in 2.6 for inputs the table did not cover. (e) The model also gives the largest and smallest combined torque, which the fixtures ask for and 2.5 named only as "extremes" | 2.3, 2.5, 2.6, 5.1; WD-7 |
| 5.5-F22 | Audit repair. The work in each half turn and the comparison of two swings were worked out in `content.ts`; the sum of evenly spaced waves was typed | 2.6, 3.4 | Now `d04HalfTurnWorksJ`, `d04SwingComparison` and `d04EvenSumOfWaves` in `model.ts`, tested; 2 does not list them. The stored-energy expressions of P005 and P006 stay typed text |
| 5.5-F23 | The Solve page pairs worked and practice problems by position, so P008 (two rigs), which has no practice partner, is listed after P009 and P010 | 3.4 | Order on screen only; ids and manuscript unchanged |
| 5.5-F24 | Built in revision 0.6. A fourth choice, **Explore**, beside the three activities, starts from the shaft on screen and offers: 1, 2, 3, 4 or 6 cylinders; the curve of each (D05's preset on 720°; 1000 + 400 sin 2θ − 150 cos 4θ on 360°; the engine rig on 360°); even spacing, a typed firing order or a delay for every cylinder, in steps of 10° or typed; and one kept run, drawn beside the present one on the energy plot when both have the same cycle, with a sentence naming the inputs that differ and both swings. The model judges every entry; a refused one shows its sentence and leaves the previous result. Reset this returns Explore to two four-stroke cylinders. Not built: saving runs or observations (master E1; the shared notebook) | 3.3, 4 | Built; saving not built |
| 5.5-F25 | `run.ts` (`shaftRun`) is used by its test only; the screens call the model directly, so no screen holds a run identity or an export | 2.6, 4.1 | Export is not built |
| 5.5-F26 | Symbols with a subscript that Unicode has no letter for (C_E, ΔE_eq) keep the underscore | 3 | Others are written with true subscripts |
| 5.5-F27 | Each run record goes back into its own model (tested), so replay is not affected. Since revision 0.6 the record carries `plotStepDeg: 1`, which 4.1 names, and the plots and the cursor use that step; beside it are `method: "closed form and exact integration"` and the consumed versions `modelD02` and `modelD05`, both 0.1.0. A rig run reaches D01 through D02, and D01's version is not recorded; no screen records a run yet | 4.1 | Open for the D01 version |

## 6. Implementation and readiness

Later T2 files, only after scope approval, the master Q3/Q4 queue and DD-8: `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (the content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2: delays, the `'sum'` and the equal basis, consuming D05, D02 and D01 through their declared APIs only), `Lab.tsx`, original figures D04-FIG1 to D04-FIG4 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. The plot pair only after D02 5.5-F12 is settled.

**Phase B record (24 December 2026).** The owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully"; that instruction is taken as the go-ahead for Phase B. It is not an item-by-item scope review, a source check or a faculty approval. Drafted: `draft/content.md`, `draft/fixtures.json` and its generator `reference/make_fixtures.py`. At revision 0.3 nothing was implemented. Since then wave 1 and the screens added `topic.ts`, `model.ts`, `run.ts`, `view.ts`, the six screens and their tests; none of it is reviewed, and 5.5 records what differs from this file. T0 source intake and every gate below stay BLOCKED.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. Numbers computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FD-14) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, X-3, FD-1); FD-5; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | Unit, drawing and browser tests of the draft exist and are run by the authoring sessions; no independent or CI run |
| Integrated browser/UX/accessibility | BLOCKED | Only the specs of the authoring sessions, in Chromium, on a local preview; no review |
| Performance/security/export | BLOCKED | Not measured; export is not built and its contract (4.1) is unreviewed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions; T2 also waits on DD-8, on the D01, D02 and D05 drafts being approved and built, and on 5.5-F2 (5.5-F3, F4 and F10 are answered in the drafts) |

Record of this revision: baseline `8a9f556`, branch `claude/content-d04` cut from the D05 draft head `c026000`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D04. Record of revision 0.3: baseline `eed47aa` (`integration/wave1-2026-12-22`), branch `claude/phase-b-governors`, master revision 0.11.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions DD-1 to DD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| DD-1 Chapter placement | Keep `chapters/CH06-dynamics/`; decide the split later | Header, 1.1 | Change the path in the header and 1.1 |
| DD-2 Queue and teaching order | Follow the master queue; teaching order D01, D02, D03, D05, D04, D06 (D04 after D05) | 1.1, 1.3, 3.7 Next | Change the prerequisite and next-topic links |
| DD-3 Speed-free exports; rest | Not used: D04 has no speed input; F4's rig speed is D01's | 2.3 | — |
| DD-4 Limits | Keep the rig case (F4) inside the M04 limits | F4 | — |
| DD-5 Clockwise | Refuse (through the single curve's owner) | 2.1 | Add a mirrored convention |
| DD-6 Plant visit | None now | 4, 6 | Add a station section |
| DD-7 Failure value | A failed quantity inside a `valid` run; the equal-basis ratio `singular` at zero combined fluctuation | 2.5, 2.6, F0, F1c | Rename the status in 2.6 and the fixtures |
| DD-8 Build waits for the K run contract | Yes for T2 (through D01 for F4); T1 need not wait | 6 | — |
| DD-9 Private prototype | Ignore until supplied | — | Review under master L4 |
| DD-10 Force arrow kind | Not used: D04 draws no force arrows | — | — |
| DD-11 Chapter SSOT | After faculty have seen the plan's sections 3 and 4 | Header | Move shared rules to a chapter SSOT |
| DD-12 Five-student test | Applies | 1.1 Duration | Remove the measured-duration line |
| WD-1 Modes `[New]`, **open** | Guided and Explore (master default; plan 6.5) rather than the D07 to D12 part's one mode (5.5-F1). Kept open: to be settled for the whole family | 2.2 Controls, 3.3, 4 | Rewrite 3.3 for one mode with an optional unmarked guess |
| WD-2 Declared cycle `[New]` | A required `cycleSpanRad`, 2π or 4π, checked against the single curve (5.5-F2) | 2.1, 2.2, 2.6, F5d, F7f | Take the cycle from the single curve as the plan's sketch does; drop F7f |
| WD-3 Equal basis `[New]` | Same cycle, same work per cycle, same curve shape; ΔE_eq = n ΔE_1; the basis printed with the result | 2.4.6, 2.5, 4, 4.1 | Change the basis text and the ratio |
| WD-4 Coincident cylinders `[New]` | `valid` with `D04.cylinders-coincide` and the `firingSet` label | 2.5, 2.6, F6, F6b | Make coincidence `invalid-input` |
| WD-5 Uneven firing `[New]` | `valid` with `D04.uneven-firing`; no separate code for spacing meant for the other cycle, only the sentence | 2.6, F2-2u, F8, F9 | Add a code `D04.spacing-of-other-cycle` |
| WD-6 Ratio at zero fluctuation `[New]` | `singular`, "Not defined: the combined torque does not fluctuate." | 2.5, 2.6 | Show "infinite" or hide the line |
| WD-7 Engine rig reference-only `[New]` | Until edge E-a is built (specified in D01 0.3 and D02 0.3; 5.5-F3), F4 and P008 are reference-only and the Explore choice "the engine rig" is hidden | 2.2, 2.3, 3.4 | Show the choice once E-a is built. It is built, and Explore shows the rig since revision 0.6 |
| WD-8 Triangles only for four-stroke `[New]` | Four-stroke cylinders enter as D05's triangles until edge E-b is built and D05 WD-8 lifts (5.5-F4) | 2.3 | Add the crank-shape choice |
| WD-9 Firing delay wording `[New]` | "Firing delay", how far a cylinder's cycle runs behind cylinder 1's; not "fires at" (5.5-F11) | 2.1, 3, 4 | Use firing angles of the working stroke with D05's 360° offset |
| WD-10 Identical cylinders `[New]` | One `single` curve for all cylinders (plan sketch) | 2.1, 1.2 Excluded | Accept one curve per cylinder |
| WD-11 Cylinder count | 1 to 12 in the model (plan); 1, 2, 3, 4, 6 on the Guided control (plan) | 2.2, F7d, F7e | — |

Faculty items the file relies on with the plan's proposal: FD-2 (the extended stop at θ = 0), FD-5 (0.5 %), FD-13 (symbols T, T_m, W, E, ΔE, C_E, Θ), FD-14 (independent review). Proposals of this file that are not plan decisions and await faculty or the owner: the new codes, limits and sentences (2.2, 2.6); the stated equal basis (WD-3); the playback rate and plot rules (2.8, 4); the CSV columns (4.1); fixtures F1c, F6, F6b, F7a to F7f and F8 to F17 (5.1); the solved problems beyond the plan's four types, the assessment items and wording (3.4, 3.5); the atol values (3.6).

## Change log

**Revision 0.5 (28 December 2026):** repairs after an independent audit of the lesson screens: model helpers for the figures the pages derive, the constant missing from P005's stored energy, problem order and ids D04-P001 to P012 and P101 to P108, dimensionless units, legend and cursor text, objective 3 wording, findings 5.5-F22 to F26, section 6. No equation or fixture changed.

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 0.1 section 6.5, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (phase composition owned, torque and cycle consumed; the sum of periodic T_i(θ − φ_i) on a common cycle; the boundaries "720° against 360° phase, equal basis, firing order not inferred", now 2.4.2, WD-3 and 2.6; prerequisites D01, D02 and D05; 2d-only) and its hand-check as fixture D04-F0, recomputed and correct. Added: `reference/d04_reference.py` and its output.

**Revision 0.3 (24 December 2026):** Phase B on the owner's instruction of 24 December 2026. Added `draft/content.md`, `draft/fixtures.json` and `reference/make_fixtures.py`. Added the practice problem P012 (3.4, 5.5-F19). Corrected the sentence for coinciding cylinders (2.6, 5.5-F17), the statement about the delay step (2.2, 5.5-F18) and the activity list of O3 (1.2). Recorded the reconciliation with the other drafts (5.5-F10, F20). No model, equation or reference value changed.

**Revision 0.4 (24 December 2026):** Repairs from an independent audit of the lesson manuscript. P102, P105, P106 and P108 state the cylinder instead of pointing to another item; P009 step 4 said 247.886 J less and means more; 3.6 records the four-figure rule and the table under the plot. The hand routes added to the manuscript for P002, P005, P006, P007, P009 and P010 use only the model of 2.4. No model, equation, number or reference value changed.

**Revision 0.4, upstream follow-up (24 December 2026):** brought into line with D01, D02 and D03 revision 0.3 (read on branch `claude/phase-b-engine`) and D05 revision 0.4: the revisions cited, 2.1, 2.3, 3, 5.1, 5.5-F3, F4, F10, F16 and F20, the status row and WD-7 and WD-8. Adopted upstream: the half-turn gas load, the work between two angles, the 720° engine curve and sums of engine curves. Refused upstream and not needed here: a free-segment load schedule, a reversing load built from D01's double-acting form and a sampling grid declared by D02. The engine-rig case stays reference-only until D01 and D02 are built. No model, equation, tolerance, fixture or reference value changed.

**Revision 0.6 (29 December 2026):** the Explore choice of 3.3 and 4 is built (5.5-F24), with the engine rig now that the condition of WD-7 is met, and the run record carries `plotStepDeg` (5.5-F27). The learner sentences of Explore are added to `draft/content.md`. No model, equation, tolerance, fixture or reference value changed.
