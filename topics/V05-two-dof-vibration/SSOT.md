# V05 — Two-DOF vibration

Revision 0.8 | 31 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 1.0; Phase B: the lesson manuscript and fixture data drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `a83ca63` (branch `claude/content-v03`, which holds the vibration chapter plan and the V01, V02 and V03 revision 0.2 drafts); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for V05. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (VN, VC, VS, VQ, VP, VE, VM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. V01 and V03 are cited from their own draft SSOTs (`topics/V01-free-undamped-vibration/SSOT.md`, `topics/V03-forced-vibration-resonance/SSOT.md`, revision 0.3, on branch `claude/phase-b-vibrations`) by section number, for example "V01 2.7". Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_vibrations_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_vibrations_reference_output.txt`) or by the topic-local script `reference/v05_reference.py` (output cited as **v05:L*n***, line *n* of `reference/v05_reference_output.txt`). Neither shares code with the application, and the V05 script shares none with the chapter script or with the V01 to V03 scripts. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FV-7). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

**Symbol for inertia.** This file uses J for the mass moment of inertia of a rotor, as the vibration plan does (VS1, VS3). The D07–D12 part of the dynamics plan uses I for the same quantity; the two parts must agree at consolidation (CX-3, finding 5.5-F5). J is never the polar second moment of a shaft section, which is Jp (V01 2.3).

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | V05 Two-DOF vibration; family Dynamics and vibrations, V subgroup (master A3). Chapter number and name wait on VD-1; no display number is used here |
| Prerequisites | V01, V02, V03 (as in the starter). **Learning** prerequisites all three (one mass on a spring, damping as the thing left out here, forcing and resonance). **Model** dependencies, candidate: V01 items 1 and 5 (a single mass's natural frequency; the solid shaft's torsional stiffness) and V03 item 1 (the steady response of the machine alone, with its named state at resonance) (2.6). Nothing is consumed from V02. Both V01 2.7 and V03 2.6 say V05 needs nothing from them; that disagreement is recorded (5.5-F2, F3) |
| Required prior skills (not edges) | Everything V03 needs; solving a quadratic equation; two equations in two unknowns; reading a ratio with its sign |
| Model ownership | V05 owns the swept model `v05-two-mass-free` (query coordinate time), the static model `v05-two-mass-forced` (one forcing frequency) and the static helper `v05-absorber-design` (2.1, 2.6). No consumer is proposed; no API is frozen |
| Duration | 50 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (VD-11) |
| Difficulty | intermediate (the plan's common heading); P003, P004, P007 and the LO4 items advanced |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`), provisional; whether V05 is in the syllabus at all is FV-5, whether the absorber is taught at this level is FV-14 |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (V05-C1 to V05-C8); Experiment activities V05-A001 to V05-A003; worked and practice problems V05-P001 to V05-P007; assessment items V05-P101 to V05-P108; figures V05-FIG1 to V05-FIG4; fixtures V05-F0 to V05-F36 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Write the two equations of motion of two masses joined by springs, and find the natural frequencies from the frequency equation | C1, C2, C3 | V05-A001 | P001, P003 (worked); P005, P006 (practice) | P101, P102 | F0, F1, F2, F7, F8, F10, F12, F14 to F16, F27 |
| LO2 | Find the shape that goes with each frequency, say whether the masses move in step or opposite, and locate the node | C2, C4 | V05-A001 (More) | P001, P003 (worked); P005, P006 (practice) | P103, P104 | F1, F3, F10, F12, F14, F16, F28, F29 |
| LO3 | Write a free motion as the sum of its modes, and explain the passing of the swing from one mass to the other | C5, C6 | V05-A002 | P002 (worked); P005 (practice) | P105, P106 | F3 to F6, F11, F13, F15, F30, F31, F34 |
| LO4 | Explain how a tuned absorber holds a machine still at one speed, find its spring and mass, and name the new resonances it brings | C7, C8 | V05-A003 | P004 (worked); P007 (practice) | P107, P108 | F17 to F26, F32, F33 |

Excluded content, and why (pending FV-4, FV-14 and VD-6, VD-7): damping of either mass or of the absorber, and a damped two-mass system, which does not in general separate into two independent damped modes (GV-07, VD-6); three or more masses or rotors and geared torsional systems; whirling of shafts and critical speed; springs in series and parallel and the torsionally equivalent shaft; the energy (Rayleigh) method and Dunkerley's method; a force on mass 2, or on both masses; a free motion that starts with a velocity (5.5-F13); the response to a rotating out-of-balance; two rotors with a shaft fixed at one end. The chapter plan leaves them out until faculty decide; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A machine must run at a speed where it shakes badly. A small mass on a spring, fixed to the machine, quietens it." `[New]` (chapter plan 6.5 heading 1; FV-9) |
| Driving question | "Two masses joined by a spring: how many ways can they swing, and can one small mass hold a large one still?" (chapter plan 6.5). Answered in A001 to A003 and in the Recap |
| Weak-learner scaffolds | The one-mass rig of V01 to V03 met again, twice over: two 2 kg masses whose first natural frequency is again 20 rad/s; "together" and "opposite" said before "mode"; the two traces on one time axis, the same colours as the two masses; "how far mass 2 goes for every millimetre of mass 1" before "X2/X1"; one sentence after each action; units always written, Hz with rad/s beside it; two-rung hint ladders; plain word first, engineering term second (Chapter 1 X10 as working decision VD-2) |
| Transfer goal | The same two equations hold for two rotors on a shaft (P003, P006) and for a machine with an absorber (P004, P007). Any linked system has as many natural frequencies as it has coordinates `[Memory]`; this lesson stops at two |

Likely misconceptions `[Memory]` (chapter plan 6.5 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | Each mass has its own natural frequency, √(k1/m1) and √(k2/m2) | C3, V05-A001 (More), P001 step 4, P101 feedback |
| M-b | The system always swings in one of its modes | C5, V05-A002, P002, P106 |
| M-c | A mode's shape gives the actual sizes of the swings | C4, C5, P002, P105 feedback |
| M-d | An absorber soaks up the vibration | C8, V05-A003 (More), P004 step 6 |
| M-e | An absorber works at every speed | C8, V05-A003 (More), P007, P108 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (VD-12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes use a different shape normalisation, a matrix method, the names "principal mode" or "normal mode", or different problems or answers, rows are added to 5.4 and the numbers are re-run through `reference/v05_reference.py` (FV-2, FV-6).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Three entries, owner V05, version 0.1.0 (draft) each. The swept model `v05-two-mass-free` (variants `translational` and `torsional`; inputs the two masses or rotors, the springs or shaft and the start; query coordinate t; the frequencies, shapes, nodes and the free motion). The static model `v05-two-mass-forced` (translational; one forcing frequency; the steady amplitudes of both masses, the force in the middle spring and the machine alone for comparison). The static helper `v05-absorber-design` (the absorber's spring and mass for a machine and a running speed, and the two new natural frequencies). **Exact for this model** (VE1): every output is a closed form of the stated linear equations; no search runs in the application |
| Geometry | Convention `V-x-eq-v1` (VC1, VC2, VC6, VD-4), extended here as `V-x2-eq-v1` `[New]`: two blocks on one frictionless horizontal guide (VC3 by extension, VD-8), drawn wall, spring kA, mass 1, middle spring kc, mass 2, spring kB, wall, from left to right; x1 and x2 from each mass's own rest position, both positive to the right; mass 1 is the one nearer the left wall, or the machine when there is an absorber. A chain is kB = 0 (nothing to the right of mass 2). Torsional: two rotors on one shaft free to turn in its bearings, θ1 and θ2 twists from the untwisted position, counter-clockwise positive seen from the rotor-2 end (VC5). Figures V05-FIG1 to FIG4 |
| Shape convention (VC6, VQ9) | A shape is the ratio X2/X1 with X1 = 1, signed: positive means in step, negative means opposite. A node is the point of the middle spring (or of the shaft) that does not move in a mode; its place is a fraction of the spring's length from mass 1 |
| Assumptions | `Idealised` (VE2): massless linear springs and a massless shaft of uniform section; rigid masses and rotors; no damping anywhere (VD-6); no friction; motion along one line or about one axis; walls and bearings rigid; a force of fixed size at every frequency, on mass 1 only, and present for all time (the steady motion only, 5.5-F9). Every number is a property of that model, not a measurement (VE3) |
| Inputs | Tables 2.2 |
| Equations | Derivation 2.3; outputs 2.4 |
| Method | Closed form (VM2): the quadratic frequency equation with the smaller root taken as c/(a L2) so that it is exact when it is zero; the shapes from the first equation; the free motion as the sum of the two modes; the forced amplitudes by Cramer's rule. Work per call is constant. No time stepping, iteration or root search runs in the application |
| Boundary | 2.5: the uncoupled state (no middle spring), the rigid mode (no end springs), forcing at a natural frequency (`singular`, no steady swing), the machine standing still, the swing limits, invalid inputs with their own sentences |
| Sampling | 2.7: time query 0 to 60 s; trace samples per activity; the A003 points every 100 N/m |
| Verification | Independent references `ch06_vibrations_reference.py` and `reference/v05_reference.py` (routes A closed form, B one Jacobi rotation of the mass-normalised matrix, S bisection on the determinant, M sum over the modes, E matrix exponential of the four- or six-state linear system with no sine or cosine of the natural frequencies, N Simpson's rule for the shaft section; 5.2). Fixtures 5.1 |

### 2.2 Inputs of the models

All values SI inside the models (master S1). The models reject missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file; the mass, inertia and stiffness bounds are V01's (V01 2.2), so that a single mass handed to V01 is always inside V01's domain.

`v05-two-mass-free`:

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (preset A) |
|---|---|---|---|---|---|
| `variant` | — | `translational` or `torsional` | — | the two values | `translational` |
| `mass1Kg`, `mass2Kg` | m1, m2 | the two masses | kg | 0.001 ≤ m ≤ 100 000 (as V01) | 2, 2 |
| `springLeftNPerM` | kA | spring from the left wall to mass 1 | N/m (kN/m from 10 000 up, VS1) | 0 ≤ kA ≤ 1 × 10⁹ `[New]` | 800 |
| `springMiddleNPerM` | kc | spring joining the two masses | N/m | 0 ≤ kc ≤ 1 × 10⁹ `[New]` | 500 |
| `springRightNPerM` | kB | spring from mass 2 to the right wall | N/m | 0 ≤ kB ≤ 1 × 10⁹ `[New]` | 800 |
| `x10M`, `x20M` | x10, x20 | the two displacements at release, from rest | m (mm) | −1 ≤ x ≤ 1 `[New]` | 0.010, 0 (A002) |
| `inertia1KgM2`, `inertia2KgM2` | J1, J2 | the rotors' moments of inertia about the shaft axis (torsional only) | kg·m² | 1 × 10⁻⁶ ≤ J ≤ 1 × 10⁴ (as V01) | — |
| `shaftStiffnessNmPerRad` | kt | torsional stiffness of the shaft between the rotors (torsional only) | N·m/rad | 0.01 ≤ kt ≤ 1 × 10⁸ (as V01) | — |
| `theta10Rad`, `theta20Rad` | θ10, θ20 | the two twists at release, from rest (torsional only) | rad (degrees) | −π/6 ≤ θ ≤ π/6 (as V01) | — |

Only the keys of the chosen variant are allowed. The torsional variant has no end shafts: both rotors turn freely in their bearings (the plan's case; two rotors with one end fixed is excluded, 1.2). Where a case gives the shaft by its size, kt comes from V01's solid shaft helper (V01 2.3, item 5) before the run, and both the helper's inputs and its output are recorded in the snapshot (2.6).

**Cross-field constraints** `[New]`: (1) if kc = 0, both kA and kB must be greater than zero, otherwise a mass is held by no spring (`invalid-input`, 2.5); (2) the start must not swing either mass more than 1 m: with the mode shares A1, A2 of 2.3 (9), |A1| + |A2| ≤ 1 m and |r1 A1| + |r2 A2| ≤ 1 m (the bound is reached by the motion, v05:L56, L57); (3) torsional: the twist of the shaft must not exceed π/6, |A2 (r2 − 1)| ≤ π/6. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`.

`v05-two-mass-forced` (translational only): m1, m2, kA, kc, kB as above, with kc > 0 (2.5), and:

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (preset B, A003) |
|---|---|---|---|---|---|
| `forceAmplitudeN` | F0 | size of the force F0 sin ωt on mass 1 | N | 1 × 10⁻⁶ ≤ F0 ≤ 1 × 10⁶ (as V03) | 40 |
| `forcingRadPerS` | ω | forcing angular frequency | rad/s (rev/min beside it, VS2) | 1 × 10⁻³ ≤ ω ≤ 1 × 10⁵ (as V03) | 20 |

Preset B: m1 = 20, kA = 8000, m2 = 4, kc from 1000 to 2200 (the learner's setting), kB = 0.

`v05-absorber-design` (static helper): `machineMassKg` m1, `machineStiffnessNPerM` k1 (as m and kA, with k1 > 0), F0, ω (as above), and exactly one of `absorberMassKg` m2 (0.001 ≤ m2 ≤ 100 000) or `absorberSwingM` X2 (1 × 10⁻⁶ ≤ X2 ≤ 1 m). Giving both, or neither, is `invalid-input`.

### 2.3 Derivation `[Memory]` (signed, SI)

**(1) Equations of motion.** Mass 1 is pulled back by kA (stretch x1) and by kc (stretch x2 − x1); mass 2 by kc and kB (stretch −x2). Newton's second law for each, with a force F(t) on mass 1:

  m1 x1″ + (kA + kc) x1 − kc x2 = F(t),  m2 x2″ − kc x1 + (kc + kB) x2 = 0.

Write k11 = kA + kc, k12 = −kc, k22 = kc + kB (plan heading 4 uses k11, k12, k22). The torsional twin, with J for m and kt for kc and no end shafts: J1 θ1″ + kt (θ1 − θ2) = 0, J2 θ2″ + kt (θ2 − θ1) = 0. Every result below holds for both with that substitution.

**(2) Trying a mode.** A motion in which both masses swing at one frequency and pass their rest positions together, x1 = X1 cos ωt, x2 = X2 cos ωt (VQ9), turns (1) with F = 0 into (k11 − m1 ω²) X1 + k12 X2 = 0 and k12 X1 + (k22 − m2 ω²) X2 = 0.

**(3) Frequency equation.** A non-zero (X1, X2) needs the determinant to vanish. With L = ω²:

  m1 m2 L² − (m1 k22 + m2 k11) L + (k11 k22 − k12²) = 0.   (3)

Its discriminant is (m1 k22 − m2 k11)² + 4 m1 m2 kc², which is positive whenever kc > 0: two distinct real roots, both at least zero because k11 k22 − k12² = kA kc + kA kB + kc kB ≥ 0. The roots are L2 = (−b + √disc)/(2a) and L1 = c/(a L2) (a = m1 m2, b, c the coefficients of (3)), which is exact when c = 0.

**(4) Shapes.** From the first equation of (2), **X2/X1 = (k11 − m1 ω²)/kc**; the second gives the same, kc/(k22 − m2 ω²). The ratio falls as ω² rises, so the lower mode has the larger ratio. The two shapes satisfy **m1 + m2 (X2/X1)₁ (X2/X1)₂ = 0** (orthogonality), so with kc > 0 one shape is positive (in step) and one negative (opposite).

**(5) Node.** Along a uniform massless spring the displacement goes in a straight line from X1 to X2, so it is zero at the fraction **s = 1/(1 − X2/X1)** of the spring's length from mass 1. Only the opposite mode has a node in the middle spring.

**(6) Two rotors on a free shaft.** k11 = k22 = kt, k12 = −kt, so c = 0: one root is zero (both rotors turn together and the shaft does not twist; not a vibration), the other is **ω² = kt (J1 + J2)/(J1 J2)**, with θ2/θ1 = −J1/J2 and the node at **J2/(J1 + J2)** of the shaft length from rotor 1: nearer the heavier rotor. The same holds for two translational masses with kA = kB = 0. kt for a solid round shaft is V01's: kt = G π d⁴/(32 L) (V01 2.7 item 5), not derived here.

**(7) Symmetric pair.** With m1 = m2 = m and kA = kB = k: ω1² = k/m (in step, the middle spring does not stretch) and ω2² = (k + 2kc)/m (opposite, the middle of the middle spring stays still). Only in this case is one of the frequencies a single-mass value; √((k + kc)/m) is never one (M-a).

**(8) Uncoupled.** kc = 0 with kA, kB > 0: (3) factors into (kA − m1 L)(kB − m2 L) = 0; each mass swings alone at V01's √(kA/m1) and √(kB/m2). If the two are equal the root is double and any shape satisfies (2): the shape is `underdetermined` (VM3).

**(9) Free motion from rest.** From x1(0) = x10, x2(0) = x20 with both at rest:

  x1(t) = A1 cos ω1 t + A2 cos ω2 t,  x2(t) = r1 A1 cos ω1 t + r2 A2 cos ω2 t,

with r1, r2 the two shapes and the mode shares at mass 1 **A1 = (x20 − r2 x10)/(r1 − r2)**, **A2 = (r1 x10 − x20)/(r1 − r2)**. A start in a pure shape (x20 = r x10) keeps that shape for ever (M-b). A rigid mode (ω1 = 0) contributes a constant A1: the pair rests displaced, or the rotors rest turned, by that amount.

**(10) Hand-over.** For the symmetric pair (7) pulled at mass 1 only, A1 = A2 = x10/2 and, by the product forms of cosines, x1 = x10 cos(Δt) cos(Σt), x2 = x10 sin(Δt) sin(Σt) with Δ = (ω2 − ω1)/2, Σ = (ω1 + ω2)/2. Mass 1 is at zero at **t = π/(ω2 − ω1)**, when the slow factor sin(Δt) of mass 2 is at its largest; mass 2 is then at the whole start x10, with both at rest, when (ω1 + ω2)/(ω2 − ω1) is an odd whole number, as in both cases of A002 (5 and 41). In that sense the swing has passed wholly to mass 2; it is back at 2π/(ω2 − ω1) (5.5-F23). For an unsymmetric pair the shares are unequal and the swing never passes wholly (5.5-F10).

**(11) Forced steady motion.** With F = F0 sin ωt and the steady motion x = X sin ωt (undamped: each mass moves in step with the force when its X is positive and opposite when negative):

  Δ = (k11 − m1 ω²)(k22 − m2 ω²) − kc²,  **X1 = F0 (k22 − m2 ω²)/Δ**,  **X2 = F0 kc/Δ**.

Δ = 0 at each natural frequency: no steady swing exists there (`singular`, as V03's named state). The force of the middle spring on mass 1 is kc (X2 − X1) sin ωt.

**(12) Machine still.** In a chain (kB = 0), when **k22 − m2 ω² = 0, that is kc/m2 = ω²**, X1 = 0 and X2 = −F0/kc: the absorber's spring pushes on the machine with a force equal and opposite to the applied force at every instant, so the machine does not move. Nothing is dissipated (M-d); the absorber's mass keeps swinging, and its motion is exactly what holds the machine still.

**(13) Absorber at the machine's own resonance.** If also k1/m1 = ω², Δ = −kc m2 ω² for any kc, so X2 = −F0/(m2 ω²) whatever the absorber spring is, and X1 = −(F0/(m2 ω²))(1 − m2 ω²/kc) (v05:L96 to L109; 5.5-F8).

**(14) Absorber design.** For a running speed ω: k2 = F0/X2 if the absorber's swing is limited to X2, or k2 = m2 ω² if its mass is given; then m2 = k2/ω² (or X2 = F0/k2). The two new natural frequencies are the roots of (3) for the chain m1, k1, m2, k2. If the absorber is tuned to the machine's own frequency (k2/m2 = k1/m1), with μ = m2/m1 they are at **r² = 1 + μ/2 ∓ √(μ + μ²/4)**, r = ω/ωn (the plan's "short form", exact under that condition, 5.5-F18).

**(15) Units.** 1 Hz = 2π rad/s; 1 rev/min = π/30 rad/s (VS2).

### 2.4 Outputs

Display: three significant figures (VS4), ratios to three significant figures, node places to three significant figures of the fraction and in mm where a length is given.

`v05-two-mass-free` run outputs:

| Output | Definition | Unit (display) | Applies when |
|---|---|---|---|
| `state` | `coupled` (kc > 0), `uncoupled` (kc = 0, different single frequencies), `uncoupled-equal` (kc = 0, equal) | words | always |
| `frequencyEquation` a, b, c | coefficients of (3) | SI | always |
| per mode i = 1, 2: `naturalFrequencySquared`, `naturalFrequencyRadPerS`, `naturalFrequencyHz` | (3) | rad²/s², rad/s, Hz | always (a rigid mode gives 0 exactly, a true root, not a filler) |
| `modeKind` | `vibration` or `rigid` (ω = 0: "turning together, not a vibration") | words | always |
| `periodS` | 2π/ω | s | vibration modes; omitted for a rigid mode with that sentence |
| `shapeRatio` X2/X1 | (4) | number | coupled; uncoupled mode 1 gives 0 when only mass 1 moves; omitted, "only mass 2 moves", when X1 = 0; `underdetermined` for `uncoupled-equal` |
| `inStep` | sign of the shape | words | as `shapeRatio` |
| `nodeFraction`, `nodePositionM` | (5); times the shaft length when the case gives one | number; m (mm) | modes with X2/X1 < 0; omitted otherwise, "no point of the middle spring stays still in this mode" |
| `orthogonalityCheck` | m1 + m2 r1 r2 | kg | coupled; More only (a property, shown as "0") |
| `modeShares` A1, A2 | (9) | m (mm) or rad | coupled and uncoupled with distinct frequencies |
| `handOverTimeS` | π/(ω2 − ω1) | s | coupled, symmetric pair (m1 = m2, kA = kB), start at one mass only; omitted otherwise, "the swing does not pass wholly in this system" |
| `productForm` | amplitude x10, slow (ω2 − ω1)/2, fast (ω2 + ω1)/2, with x1 = amplitude × cos(slow t) × cos(fast t) (10) | m, rad/s | m1 = m2, kA = kB, mass 1 pulled alone; omitted otherwise, "the product form is for an equal pair with only mass 1 pulled" |
| `pureModeX20M` | the start of mass 2 that keeps a start x10 of mass 1 in one mode: each shape times x10, lower and higher | m (mm) | coupled; omitted otherwise, with the sentence of the unjoined pair |
| query `x1`, `x2` (or `theta1`, `theta2`) at t | (9) | m (mm) or rad (degrees) | 0 ≤ t ≤ 60 s |
| query `v1`, `v2` | derivatives of (9) | m/s or rad/s | as above |
| query `middleSpringStretch` (or `shaftTwist`) | x2 − x1 (θ2 − θ1) | m (mm) or rad | as above |
| query `mode1Part`, `mode2Part` | the two terms of (9) at each mass | m | coupled; More only |

`v05-two-mass-forced` (static):

| Output | Definition | Unit | Applies when |
|---|---|---|---|
| `state` | `steady`, `machine-still` (12) or `no-steady-swing` (Δ = 0) | words | always |
| `naturalFrequenciesRadPerS` | the two roots of (3) for the same masses and springs (V05's own free model) | rad/s (rev/min) | always |
| `amplitude1M` X1, `amplitude2M` X2 | (11), signed | m (mm) | `steady` or `machine-still`, each ≤ 1 m |
| `middleSpringForceAmplitudeN` | kc (X2 − X1) | N | as X1, X2 |
| `machineAloneAmplitudeM`, `machineAloneState` | consumed: V03's `v03-steady-response` with m = m1, k = kA, c = 0, F0, ω (V03 2.4), with its statuses | m (mm); words | chain (kB = 0) with kA within V03's domain and ω/√(kA/m1) ≤ 20 (V03 2.2); omitted otherwise, "no machine alone to compare" |

`v05-absorber-design` (static helper): `absorberStiffnessNPerM` k2, `absorberMassKg` m2, `absorberSwingM` X2 (a size; the absorber moves opposite to the force), `massRatio` μ, `machineNaturalFrequencyRadPerS` (consumed: V01 item 1 for m1, k1), `newNaturalFrequenciesRadPerS` and their rev/min and ratios to the machine's own frequency (from `v05-two-mass-free` on the chain), `tunedToMachine` (true when ω equals the machine's own frequency within 1 × 10⁻⁹ relative; then (14) is shown beside the roots as a check, labelled "closed form for an absorber tuned to the machine's own frequency").

An output that does not apply is omitted from the run with an applicability record holding the reason sentence of 2.5, never a zero or a filler value (master S2). Signed values appear only in More and in Solved problems; learner sentences give sizes with the direction in words (VC7).

### 2.5 Invalid, boundary and not-applicable states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Rigid mode | det K = 0 with kc > 0 (kA = kB = 0, always for the torsional variant) | run `valid`; mode 1 `modeKind` `rigid`, ω = 0, period omitted | "One way the pair can move is all together, with no spring stretched: the rotors just turn. That is not a vibration, so it has no period." |
| Uncoupled | kc = 0, kA, kB > 0, √(kA/m1) ≠ √(kB/m2) | run `valid`, state `uncoupled`; frequencies from V01 (2.6) | "With no middle spring the masses are not joined: each swings on its own at its own rate." |
| Uncoupled and equal | as above with the two equal | run `valid`, state `uncoupled-equal`; shapes `underdetermined`, `v05.shape-underdetermined` | "With no middle spring and two equal rigs, both swing at {f} Hz, and any mix of the two swings is possible: there is no fixed shape." |
| A mass held by nothing | kc = 0 and (kA = 0 or kB = 0) | `invalid-input`, `v05.mass-unrestrained` | "Mass {i} is held by no spring. Add a middle spring or a spring to the wall." |
| Swing too large | constraint (2) or (3) of 2.2 fails | `invalid-input`, `v05.swing-too-large` | "This start would swing mass {i} more than 1 m. Choose a smaller start." (W1 chain with mass 1 pulled 1 m: mass 2 would reach 1.33 m, v05:L56) |
| Forcing at a natural frequency | \|Δ\| ≤ 1 × 10⁻⁹ (\|k11 − m1 ω²\| \|k22 − m2 ω²\| + kc²) | run `valid`, state `no-steady-swing`; X1, X2, spring force `singular`, `v05.no-steady-swing`, omitted | "This speed is one of the pair's own natural frequencies: with no damping there is no steady swing; it would grow without limit." |
| Steady swing over 1 m | \|X1\| or \|X2\| > 1 m | that amplitude omitted, `v05.swing-beyond-limit` | "So close to a natural frequency the swing would be more than 1 m, outside this model." (preset B at 1.001 times the lower new frequency: 1.52 m and 4.25 m, v05:L125) |
| Machine still | chain, \|k22 − m2 ω²\| ≤ 1 × 10⁻⁹ k22 | run `valid`, state `machine-still`, X1 = 0 exactly (a valid zero) | "The machine stands still: the small mass's spring pushes back with exactly the shaking force." |
| No middle spring (forced) | kc = 0 in `v05-two-mass-forced` | `invalid-input`, `v05.no-absorber-spring` | "With no middle spring this is one mass on its spring: see Forced vibration and resonance." |
| Design: both or neither | absorber mass and swing both given, or neither | `invalid-input`, `v05.design-choice` | "Give either the absorber's mass or how far it may swing, not both." |
| Mass, inertia, stiffness out of domain | as 2.2 | `invalid-input`, `v05.mass-not-positive`, `v05.stiffness-negative`, `v05.out-of-range`, with the field | "The mass must be more than zero." / "A spring cannot have a negative stiffness." / "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent, extra or other-variant key | `invalid-input`, `v05.not-valid` | "Enter a number for {quantity}." |
| Cases the rows above gave no sentence or code `[New]` | A torsional start that twists the shaft more than 30°; a machine with no spring in the absorber choice; a shaft size that does not give the stiffness entered; an absorber whose mass or spring would be outside the model's limits; a snapshot made for another model version | `invalid-input`, `v05.swing-too-large`, `v05.out-of-range`, `v05.not-valid`; `unsupported` `v05.unsupported-snapshot` (5.5-F25) | "This start would twist the shaft more than 30°. Choose a smaller start."; "Choose a machine's spring stiffness above zero."; "Enter a number for shaft stiffness that matches the size of the shaft."; "The absorber this asks for is outside what the model accepts. Choose another mass, swing or speed."; "This case was not made for this version of the model." |
| Query outside time range | t < 0 or t > 60 s | query `unsupported`, `v05.time-out-of-range` | Export and tests only: "Time must be from 0 s to 60 s." |
| End of the time axis | playback reaches the end | not a model state | "The trace has reached the end of the time axis. Press Reset this to start again." |

There are **no events** and no searches. The only singular state is forcing at a natural frequency; the classification band is needed because a natural frequency is irrational and a computed Δ there is about 10⁻⁹, not 0 (v05:L123, L124; 5.5-F11). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.6 What V05 owns, what it consumes, and who may consume it (candidate, not frozen)

V05 owns exactly these equations (master P2; chapter plan VM1):

1. The two equations of motion (1), the frequency equation (3), the shapes (4) with orthogonality, the node (5), the two-rotor results (6), (7), the uncoupled states (8) as states.
2. The free motion from rest as the sum of the modes (9), the mode shares and the hand-over time (10).
3. The forced steady amplitudes of two masses (11), the machine-still condition (12), (13), the force in the middle spring.
4. The absorber design (14) and the closed form of the new natural frequencies for an absorber tuned to the machine's own frequency.

V05 consumes:

| From | Item | Used for | How |
|---|---|---|---|
| V01 (V01 2.7) | item 1: ωn of one mass on one spring | the single-mass guesses √(k/m), √((k + kc)/m) in C3 and A001 More; the frequencies of the `uncoupled` states; the machine's own frequency in the absorber helper | V01's output for the same m, k |
| V01 | item 5: kt = G π d⁴/(32 L) of a solid round shaft | P003, P104: two rotors on a shaft given by its size | V01's `solidShaftStiffness` before the run; inputs and output recorded |
| V03 (V03 2.6) | item 1: the steady response of one mass, with the named state at c = 0, r = 1 | `machineAloneAmplitudeM` and its state in A003 More, P007, P108 ("without the absorber") | V03's `v03-steady-response` with m = m1, k = kA, c = 0, F0, ω |

V05 does not re-derive ωn of a single mass, the shaft stiffness or the single-mass forced response, and it consumes nothing from V02 (V05 is undamped, VD-6). The snapshot records the identities of the consumed models (`v01-free-undamped` 0.1.0 and its shaft helper, `v03-steady-response` 0.1.0), so that a run is reproducible only with the same V01 and V03.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)` for `v05-two-mass-free`; `evaluate(inputs)` for `v05-two-mass-forced` and `v05-absorber-design`. Snapshot: topicId `V05`, modelId, modelVersion `0.1.0`, schemaVersion 1, conventionId `V-x2-eq-v1`, solverConfig `{ "modelV01": "0.1.0", "modelV03": "0.1.0" }`: the versions of the models called, for all three models. These seven fields are the whole record. `evaluate(inputs)` accepts exactly the same settings.

Candidate consumers: none proposed. A later topic on three or more rotors, geared systems or whirling (all excluded, 1.2) would consume items 1 and 2 only after faculty place it (FV-4).

### 2.7 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate (free model) | Time t in seconds since release; 0 ≤ t ≤ 60 s inclusive (as V02, V03); every displayed or exported value is an exact closed-form query of (9) |
| Forcing frequency and absorber spring | Not query coordinates. Each forcing frequency or absorber setting is one evaluation of the static forced model |
| Steady motion (forced model) | `steadyMotionAt`: at time t each mass stands at its signed amplitude times sin ωt, the sin ωt of the force (2.3 (11)). Checked on the amplitudes of F18 and F21: nothing at t = 0, the amplitude with its sign at a quarter of a forcing period |
| Time axes of the Experiment | A001, A002 and A003: 0 to 1.257 s, which is 4 periods of mode 1 and 6 of mode 2 of preset A, and 4 forcing periods at 20 rad/s (v05:L212). A002's weak-spring what-if: 0 to 6.28 s, one full round trip (v05:L217; 5.5-F14) |
| Trace samples | Equal steps, both ends included; N = 200 × ⌈axis/shortest period⌉: 1200 intervals, step 1.05 ms, for the preset axis (v05:L213); 4200 for the weak what-if (v05:L217). Joining the samples with straight lines is display only: on the A002 trace of x1 the largest gap is 0.00089 mm, against 0.0036 mm with half the samples and 0.00022 mm with twice (each doubling divides it by four, v05:L214 to L216). Cursor, tables, sentences, grading and export never interpolate |
| Displacement scale | A001, A002: ±12.5 mm, so that the largest swing of any case offered, 10 mm, is 80 % of the half-height (VP1; v05:L218); the same scale for the weak what-if |
| A003 points | The absorber spring from 1000 to 2200 N/m in steps of 100 N/m (13 settings). Each setting the learner visits adds one exact point (the machine's swing) to the curve; the points are joined only between visited settings. The joined line differs from the exact curve by at most 0.087 mm (v05:L121). The curve's axes: 1000 to 2200 N/m across, 0 to 20 mm up (`[New]`) |
| Cursor | Not a parameter (master S3). It follows playback and the scrubber in More; a new committed case keeps the cursor time if it is on the axis, otherwise resets it to 0 |
| Export grid | The trace samples plus the cursor row (free runs); the 13 settings plus the learner's points (A003); the grid is recorded in the export (E2) |

## 3. Teaching content and experiment design

**Learner text (Phase B).** `draft/content.md` holds the manuscript in learner language, block by block under these IDs: V05-intro (3.1); V05-C1 to V05-C8 (3.2); V05-A001 to V05-A003 (3.3); V05-P001 to V05-P007 (3.4); V05-P101 to V05-P108 (3.5); V05-recap (3.7); figure briefs V05-FIG1 to V05-FIG4 with text alternatives. It is a draft and is not reviewed.

### 3.1 Overview (route `intro`)

- **Application and question.** The machine with one bad speed and its small mass on a spring (1.3), and the driving question. Figure V05-FIG1 (original, procedural): a machine on its mounts, a small block on a spring bolted to its top, an arrow for the shaking force.
- **Prerequisite refresher.** Two sentences with links: "In Free undamped vibration one mass on one spring had one natural frequency. In Forced vibration and resonance a force at that frequency made the swing grow without a damper."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 50 minutes."
- **Optional question (unmarked):** "Two equal masses, each on its own spring, are joined by a third spring. How many different rates can they swing at?" Answered in C2.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt (optional, unmarked). Figures are stills of the Experiment or drawings in the same style (original, procedural).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt |
|---|---|---|---|---|---|
| V05-C1 | Two masses, two equations | "Now there are two masses, so we need two positions, x1 and x2, both measured from where each mass rests and both positive to the right. Each mass is pulled by the springs that touch it, so we get one equation for each: m1 x1″ + (kA + kc) x1 − kc x2 = 0 and m2 x2″ − kc x1 + (kc + kB) x2 = 0. The middle spring appears in both: that is what joins them." | V05-FIG2: preset A with x1, x2 arrows and the stretch of each spring labelled | — | "If mass 2 is held still, which springs pull on mass 1?" |
| V05-C2 | Together and opposite | "Start both masses the same way and they swing together, at 3.18 Hz (20.0 rad/s): the middle spring is never stretched. Start them opposite and they swing at 4.77 Hz (30.0 rad/s): now the middle spring works too, so they swing faster." (ch:L235, L236) | Two stills of A001 | M-a | "Which way will be faster: together or opposite?" |
| V05-C3 | The frequency equation | "Each way of swinging is a mode: both masses move at one frequency and pass their rest positions together. Putting x = X cos ωt into the two equations gives two equations in X1 and X2; they have an answer other than zero only when the determinant is zero. That gives one equation in ω² with two roots: the two natural frequencies. Neither is the frequency of one mass on its own springs: for the preset √((k + kc)/m) = 25.5 rad/s is not one of them." (ch:L234, L238) In More: the coefficients for preset A, 4 ω⁴ − 5200 ω² + 1 440 000 = 0 | The determinant written out, the two roots on a number line | M-a | — |
| V05-C4 | Shape and node | "With each frequency goes a shape: how far mass 2 moves for every millimetre of mass 1, X2/X1. A plus sign means in step, a minus sign opposite. The shape fixes only the ratio, not how far they swing. In the opposite mode one point of the middle spring does not move: the node, at 1/(1 − X2/X1) of the spring from mass 1. Two rotors on a shaft free to turn have one frequency of zero (both just turn together) and one vibration, with the node nearer the heavier rotor, at J2/(J1 + J2) of the shaft from rotor 1." | V05-FIG3: the two shapes drawn as arrows on the masses, the node as a dot; V05-FIG4: two rotors on a shaft with the node | M-c | "On a shaft with a light rotor and a heavy one, is the still point nearer the light one or the heavy one?" |
| V05-C5 | Any free motion is a mix | "Pull one mass and let go: the motion is not one mode but a mix of both, x1 = A1 cos ω1t + A2 cos ω2t, with the shares fixed by the start. Start in a pure shape and that shape is kept for ever." | Both traces on one time axis with the two mode parts in More | M-b, M-c | "If you pull only one mass, will the other stay still?" |
| V05-C6 | The hand-over | "When two equal masses on equal springs are joined by a weak middle spring, the two frequencies are close. Pull one mass and its swing passes slowly to the other and back: the first is still after π/(ω2 − ω1), 0.314 s for the preset, 3.14 s with a middle spring of 41 N/m. This only passes completely when the two sides are equal." (ch:L245, L253) | A002 trace | M-b | "Weaker middle spring: faster or slower hand-over?" |
| V05-C7 | Forcing two masses | "Push mass 1 with F0 sin ωt and the pair has two resonances, one at each natural frequency, where with no damping there is no steady swing. Between them is a speed at which mass 1 does not move at all: k22 − m2 ω² = 0. There, mass 2's spring pushes on mass 1 exactly as hard as the force, the other way." | The forced amplitudes of mass 1 against ω for preset B with the tuned absorber (More), gaps at the two resonances (VP5) | — | — |
| V05-C8 | The tuned absorber and what it costs | "A machine that must run at its own resonance can be held still by a small mass on a spring tuned so that k2/m2 = ω². The small mass swings instead, F0/k2, and nothing is soaked up: at the tuned speed the machine does not move, so the force does no work on it; the absorber's energy passes between its own spring and mass, and its spring pushes on the machine as hard as the force, the other way. The cost: the pair now has two new resonances, one below and one above the running speed (153 and 238 rev/min for a 20 kg machine on 8000 N/m with a 4 kg absorber on 1600 N/m, around the 191 rev/min it runs at), and away from the tuned speed the machine moves again." (ch:L292, L298, L300) | A003 still; the two new resonances marked on a speed line | M-d, M-e | "If the machine speeds up a little, will it stay still?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision VD-2). Controls: Play, Reset this, one activity action, More, Next (five at most, X1, V2). The stage shows the two masses on one guide and one empty time axis on which the motion draws both traces (A001, A002), or the machine and its absorber with one curve of the machine's swing against the absorber spring (A003): the VN5 exception, nothing more on entry. On entry at most the two rig figures "2.00 kg" and "800 N/m" (A001, A002) or "20.0 kg" and "4.00 kg" (A003). No Plant visit (VN4, VD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (V05-A001) | Find the two ways it swings | "Start the two masses together, then start them opposite." | What-if selector: Together (both pulled 10 mm right), Opposite (10 mm right and 10 mm left); Play | Together: "Together they swing 3.18 times a second, and the middle spring is never stretched." Opposite: "Opposite, with the middle spring working, they swing 4.77 times a second." (ch:L235, L236; v05:L13 to L17) | The frequency equation (ch:L234); the shapes +1 and −1; the node at the middle of the middle spring (v05:L9); the single-mass guesses 20.0 and 25.5 rad/s and the sentence "25.5 rad/s is not a natural frequency of the pair" (ch:L238) |
| 2 (V05-A002) | Pull one mass only | "Pull the left mass, hold the right one, and let both go." | The left mass: drag or − and + buttons, 1 to 10 mm in steps of 1 mm (default 10), then Release; what-if: Weak middle spring (41 N/m) | "The swing passes to the other mass and back: after 0.314 s the first is still and the second swings the full {X} mm." Weak: "With a weak middle spring the hand-over takes ten times as long, 3.14 s." (ch:L243, L245, L253, L254; v05:L23, L36, L38) | The motion as the sum of the two modes, with the shares 5.00 mm and 5.00 mm for a 10 mm pull (v05:L19); the product form x1 = 10 cos 5t cos 25t mm; both traces on one time axis; the values at 0.05, 0.10, 0.20, 0.50 s (ch:L240 to L244) |
| 3 (V05-A003) | Tune the absorber | "Change the small spring until the machine stands still." | The absorber spring: slider or − and + buttons, 1000 to 2200 N/m in steps of 100 N/m; each step adds a point to the curve; the rig plays the steady motion | At 1600 N/m: "With the 1600 N/m spring the machine stands still, and the small mass swings 25.0 mm instead." Elsewhere: "The machine still swings {X1} mm." (for example 15.0 mm at 1000, 3.57 mm at 1400, 2.78 mm at 1800; v05:L96 to L109; ch:L291, L294 to L297) | The table below; the two new resonances at 153 and 238 rev/min (16.0 and 25.0 rad/s; ch:L292); "Without the absorber, at its own resonance, the machine has no steady swing" (V03's named state, v05:L95); at 19 and 21 rad/s the machine swings 2.85 and 2.44 mm against 51.3 and 48.8 mm without the absorber (ch:L298 to L301); "The small mass swings 25.0 mm at every setting here, because the machine is at its own resonance" (5.5-F8); "Started from rest, with no damping, the machine is not still: in the first ten forcing periods it swings up to 11.2 mm. Only the steady part is still" (v05:L122; 5.5-F9) |

Preset B table for A003 More (m1 = 20 kg, k1 = 8000 N/m, m2 = 4 kg, 40 N at 20 rad/s, 191 rev/min; v05:L96 to L109; ch:L291, L294 to L297):

| Absorber spring k2 (N/m) | 1000 | 1200 | 1400 | 1500 | **1600** | 1700 | 1800 | 2000 | 2200 |
|---|---|---|---|---|---|---|---|---|---|
| Machine swing X1 (mm) | 15.0 in step | 8.33 in step | 3.57 in step | 1.67 in step | **0** | 1.47 opposite | 2.78 opposite | 5.00 opposite | 6.82 opposite |
| Absorber swing X2 (mm) | 25.0 opposite at every setting | | | | | | | | |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| V05-A001 | LO1, LO2 (main) | Preset A at rest, Together chosen, paused; time axis 0 to 1.257 s, displacement ±12.5 mm | Explored after both choices have been played for the whole axis; no score (X7) | The sentence for each choice | P001, P005, P101, P103 |
| V05-A002 | LO3 (main) | Preset A at rest, left mass not pulled; same axes | Explored after one release has played past 0.314 s | The observation sentence; before a pull: "Pull the left mass first." | P002, P005, P105, P106 |
| V05-A003 | LO4 (main) | Preset B, absorber spring 1000 N/m, the steady motion paused; curve axes 1000 to 2200 N/m, 0 to 20 mm, one point | Explored after the 1600 N/m setting and one setting on each side have been visited | The observation sentence | P004, P007, P107, P108 |

Handle details. Every choice, pull and spring step is a committed case. A001 and A002 play the free motion from the release (playback 2.7, slowed 4 times, VP7); A003 plays the steady motion x = X sin ωt labelled "steady swing", over 4 forcing periods. The guess, where offered, is a choice before Play, never marked (X5): A001 "together faster / opposite faster / the same"; A002 "the right mass stays still / it starts to swing / it takes over the whole swing"; A003 "a stiffer spring is always better / one setting is best / the spring makes no difference". Keyboard: Tab to each control; arrow keys step the pull (1 mm) and the spring (100 N/m) (X9).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Frequencies, shapes and node of two masses | P001 | P005 (first part) |
| M2 Two rotors on a free shaft | P003 | P006 |
| M3 A free motion as the sum of the modes | P002 | P005 (second part) |
| M4 Absorber design and the new resonances | P004 | P007 |

Mapping to the chapter plan's case names (5.5-F12): P001 = plan V05-W1, P002 = V05-W3, P004 = V05-W2, P005 = V05-P1, P006 = V05-P2, P007 = V05-P3. P003 is new: the plan's two-rotor method has only a practice case. All are `[New]` cases: source disposition **replaced**. Presentation as V03 3.4: given and unknown, a drawing of the case with x1, x2 (or θ1, θ2) labelled, the principle, substitutions with units, the result and its meaning, revealed step by step; practice cases have an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8). Lab links: P002 opens A002 with its own chain where the stage can show it; P004 opens A003; the others have none. Answers are checked with the rule of 3.6. Every free motion starts from rest.

**V05-P001 (worked; M1; plan W1).** A chain: a wall, a spring k1 = 2400 N/m, a mass m1 = 3 kg, a spring k2 = 1200 N/m, a mass m2 = 1.5 kg. Find the two natural frequencies, the two shapes and the node of the second mode.
1. Equations: 3 x1″ + 3600 x1 − 1200 x2 = 0; 1.5 x2″ − 1200 x1 + 1200 x2 = 0 (k11 = k1 + k2, k22 = k2).
2. With x = X cos ωt: (3600 − 3ω²) X1 − 1200 X2 = 0 and −1200 X1 + (1200 − 1.5ω²) X2 = 0.
3. Determinant zero: (3600 − 3ω²)(1200 − 1.5ω²) − 1200² = 4.5 ω⁴ − 9000 ω² + 2 880 000 = 0, so ω² = 400 and 1600.
4. ω1 = 20.0 rad/s (3.18 Hz), ω2 = 40.0 rad/s (6.37 Hz). Neither is √(k1/m1) = 28.3 or √(k2/m2) = 28.3 rad/s.
5. Shapes X2/X1 = (3600 − 3ω²)/1200: +2.00 (in step) and −1.00 (opposite).
6. Node of mode 2: 1/(1 − (−1)) = 0.500, the middle of spring k2. Check: m1 + m2 r1 r2 = 3 + 1.5 × 2 × (−1) = 0.
Answers: 20.0 and 40.0 rad/s (3.18 and 6.37 Hz); +2.00 and −1.00; node at the middle of k2 (ch:L258 to L264; v05:L50 to L55).

**V05-P002 (worked; M3; plan W3).** In the chain of P001 (its data restated to the learner), m1 is pulled 6 mm to the right while m2 is held at its rest position, and both are released. Write the motion and find both displacements at 0.05 s.
1. The motion is a mix of the two modes: x1 = A1 cos 20t + A2 cos 40t, x2 = 2 A1 cos 20t − A2 cos 40t.
2. At t = 0: A1 + A2 = 6 and 2A1 − A2 = 0, so A1 = 2.00 mm and A2 = 4.00 mm.
3. x1 = 2 cos 20t + 4 cos 40t, x2 = 4 cos 20t − 4 cos 40t (mm).
4. At 0.05 s: cos 1 = 0.5403, cos 2 = −0.4161; x1 = −0.584 mm, x2 = +3.83 mm.
Answers: x1 = −0.584 mm (0.584 mm left of rest), x2 = +3.83 mm; at 0.10 s, −3.45 and +0.950 mm (ch:L265 to L268; v05:L62 to L64). Interpretation: mass 2 was held at rest, yet a moment later it is the one swinging most; the swing never passes wholly here because the two shares are unequal (C6).

**V05-P003 (worked, new; M2).** Two rotors, J1 = 2 kg·m² and J2 = 6 kg·m², are on a solid steel shaft 50 mm across and 1.2 m long (G = 80 GPa, FV-10), free to turn in its bearings. Find the natural frequency of torsional vibration and where the node is.
1. The shaft's stiffness (Free undamped vibration): Jp = π d⁴/32 = 6.136 × 10⁻⁷ m⁴; kt = G Jp/L = 8 × 10¹⁰ × 6.136 × 10⁻⁷/1.2 = 40 906 N·m/rad.
2. One frequency is zero: both rotors turn together and the shaft does not twist.
3. The other: ω² = kt (J1 + J2)/(J1 J2) = 40 906 × 8/12 = 27 271, ω = 165 rad/s (26.3 Hz).
4. Shape θ2/θ1 = −J1/J2 = −0.333: the rotors twist opposite ways, the light one three times as far.
5. Node at J2/(J1 + J2) = 0.750 of the length from rotor 1: 0.900 m from rotor 1, 0.300 m from the heavy rotor.
Answers: 165 rad/s (26.3 Hz, 1580 rev/min); node 0.900 m from rotor 1 (v05:L84 to L92). Interpretation: the still point is near the heavy rotor, which barely moves.

**V05-P004 (worked; M4; plan W2).** A machine of 150 kg on mounts of 540 kN/m has to run at 60 rad/s, where a shaking force of 180 N acts. Design an absorber whose mass may swing 4 mm, and find the two new natural frequencies.
1. The machine's own frequency √(540 000/150) = 60.0 rad/s (573 rev/min): it runs at its own resonance.
2. Machine still when k2/m2 = ω²; then the absorber swings X2 = F0/k2, so k2 = 180/0.004 = 45 000 N/m.
3. m2 = k2/ω² = 45 000/3600 = 12.5 kg; mass ratio μ = 12.5/150 = 0.0833.
4. Tuned to the machine's own frequency: r² = 1 + μ/2 ∓ √(μ + μ²/4) = 0.750 and 1.333, r = 0.866 and 1.155.
5. New natural frequencies 52.0 and 69.3 rad/s (496 and 662 rev/min). Check by (3): 1875 ω⁴ − 14 062 500 ω² + 2.43 × 10¹⁰ = 0 gives ω² = 2700 and 4800.
6. Nothing is soaked up: the 12.5 kg mass swings 4 mm opposite to the force, and its spring pushes on the machine with 180 N against the shaking force.
Answers: 45 000 N/m, 12.5 kg; 52.0 and 69.3 rad/s (ch:L302 to L305; v05:L128 to L138). Interpretation: during run-up the machine must pass the new resonance at 496 rev/min.

**V05-P005 (practice; M1 and M3; plan P1).** A chain: a wall, k1 = 4000 N/m, m1 = 5 kg, k2 = 1500 N/m, m2 = 2 kg. Find the frequencies, shapes and node. Then m2 is pulled 10 mm to the right while m1 is held at its rest position, and both are released: find both displacements at 0.05 s.
Hints: (1) "Write the determinant with k11 = k1 + k2 and k22 = k2." (2) "For the motion, find the two shares from x1(0) = 0 and x2(0) = 10 mm."
Solution: 10 ω⁴ − 18 500 ω² + 6 000 000 = 0: ω² = 419.4 and 1430.6; 20.5 rad/s (3.26 Hz), X2/X1 = +2.27; 37.8 rad/s (6.02 Hz), X2/X1 = −1.10; node at 0.476 of k2 from m1. Shares at m1: +2.97 and −2.97 mm. At 0.05 s: x1 = +2.48 mm, x2 = +2.47 mm (ch:L270 to L279; v05:L67 to L74).

**V05-P006 (practice; M2; plan P2).** Two rotors, J1 = 0.4 and J2 = 0.6 kg·m², are joined by a shaft of torsional stiffness 2160 N·m/rad, free to turn in its bearings. Find the natural frequency of torsional vibration and the position of the node.
Hints: (1) "One frequency is zero. For the other, ω² = kt (J1 + J2)/(J1 J2)." (2) "The node is nearer the heavier rotor, at J2/(J1 + J2) of the length from rotor 1."
Solution: ω² = 9000, 94.9 rad/s, 15.1 Hz (906 rev/min); θ2/θ1 = −0.667; node at 0.600 of the shaft from rotor 1 (ch:L281 to L288; v05:L77 to L83).

**V05-P007 (practice; M4; plan P3).** A machine of 60 kg on mounts of 96 kN/m is shaken by 120 N at 40 rad/s. An absorber mass of 6 kg is fitted. Find its spring, its swing and the two new natural frequencies, and the machine's swing if the speed rises to 42 rad/s, the force staying 120 N and the absorber, tuned for 40 rad/s, unchanged.
Hints: (1) "Tuned: k2 = m2 ω²; the absorber swings F0/k2." (2) "At 42 rad/s use X1 = F0 (k2 − m2 ω²)/Δ."
Solution: k2 = 9600 N/m; X2 = 12.5 mm; new natural frequencies 34.2 and 46.8 rad/s (326 and 447 rev/min). At 42 rad/s the machine swings 1.28 mm, against 12.2 mm without the absorber (V03 with no damper) (ch:L306 to L310; v05:L140 to L150).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator; FV-8). No item depends on the current Experiment case. Answers are computed by `reference/v05_reference.py`; wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| V05-P101 | LO1 | "A chain: a wall, k1 = 9000 N/m, m1 = 6 kg, k2 = 3000 N/m, m2 = 2 kg. Find its two natural frequencies in rad/s." | 29.1 and 51.5 rad/s (ω² 848.6 and 2651.4; 4.64 and 8.20 Hz) (v05:L154 to L157) | (1) "k11 = k1 + k2 = 12 000, k22 = k2." (2) "m1 m2 ω⁴ − (m1 k22 + m2 k11) ω² + (k11 k22 − k2²) = 0." | If 38.7: "That is one mass on its own spring. The two masses are joined, so solve the frequency equation." If 44.7: "√((k1 + k2)/m1) is not a natural frequency either." (v05:L160) |
| V05-P102 | LO1 | "Two masses between two walls: wall, kA, m1, kc, m2, kB, wall. Choose the correct pair of equations of motion." (a) m1x1″ + (kA + kc)x1 − kc x2 = 0, m2x2″ − kc x1 + (kc + kB)x2 = 0; (b) m1x1″ + kA x1 = 0, m2x2″ + kB x2 = 0; (c) m1x1″ + (kA + kc)x1 + kc x2 = 0, m2x2″ + kc x1 + (kc + kB)x2 = 0; (d) m1x1″ + (kA + kc)x1 − kc x2 = 0, m2x2″ + (kc + kB)x2 = 0 | (a) | (1) "The middle spring stretches by x2 − x1." (2) "It pulls on both masses." | (b): "That leaves out the middle spring." (c): "Moving mass 2 right pulls mass 1 right: the term is −kc x2." (d): "The middle spring pulls on mass 2 too: −kc x1." |
| V05-P103 | LO2 | "Two masses between walls: m1 = 3 kg, m2 = 1 kg, kA = 900 N/m, kc = 300 N/m, kB = 600 N/m. Find the shape X2/X1 of each mode, and where the node of the opposite mode is, as a fraction of the middle spring from mass 1." | +0.541 and −5.54; node at 0.153 of the middle spring from m1 (ω 18.6 and 30.9 rad/s) (v05:L163 to L167) | (1) "X2/X1 = (k11 − m1 ω²)/kc, with k11 = kA + kc." (2) "Node at 1/(1 − X2/X1)." | If 0.847: "Measured from mass 1 the node is at 1/(1 − X2/X1); 0.847 is measured from mass 2." (v05:L169) If the signs are swapped: "The lower frequency is the in-step mode." |
| V05-P104 | LO2 | "Two rotors, J1 = 1.5 kg·m² and J2 = 4.5 kg·m², are on a solid steel shaft 40 mm across and 0.9 m long (G = 80 GPa), free to turn. Find the natural frequency of torsional vibration and the node's distance from rotor 1." | 141 rad/s (22.4 Hz); node 675 mm from rotor 1 (kt 22 340 N·m/rad) (v05:L170 to L177) | (1) "kt = G π d⁴/(32 L)." (2) "Node at J2/(J1 + J2) of the length from rotor 1." | If 225 mm: "The node is nearer the heavier rotor: J2/(J1 + J2), not J1/(J1 + J2)." If 99.6 rad/s: "Jp of a solid shaft is π d⁴/32, not π d⁴/64." (v05:L177) |
| V05-P105 | LO3 | "A chain: a wall, k1 = 4000 N/m, m1 = 4 kg, k2 = 2000 N/m, m2 = 2 kg. Its modes are 22.4 rad/s with X2/X1 = +2 and 44.7 rad/s with X2/X1 = −1. Mass 1 is pulled 9 mm and mass 2 3 mm, both to the right, and released together. Find the share of each mode at mass 1, and x1 after 0.05 s." | 4.00 mm (mode 1), 5.00 mm (mode 2); x1 = −1.34 mm (v05:L179 to L186) | (1) "A1 + A2 = 9 and 2A1 − A2 = 3." (2) "x1 = A1 cos ω1t + A2 cos ω2t." | If 9 and 3 mm: "The starts are not the shares: each mass starts with a mix of both modes." (v05:L187) |
| V05-P106 | LO3 | "In the chain of item 1 (k1 = 9000 N/m, m1 = 6 kg, k2 = 3000 N/m, m2 = 2 kg) mass 1 is pulled 5 mm to the right. How far must mass 2 be pulled, and which way, for the two to swing only at the lower frequency? Only at the higher?" | Lower: 11.5 mm to the right; higher: 6.51 mm to the left (v05:L189) | (1) "A pure mode starts in its own shape." (2) "x20 = (X2/X1) × 5 mm." | If 5 mm the same way: "That would be a pure mode only if the shape were +1." If "it cannot be done": "Any start in a mode's own shape stays in that mode." |
| V05-P107 | LO4 | "A machine of 80 kg on mounts of 320 kN/m runs at 50 rad/s, where a force of 160 N shakes it. Design an absorber whose mass may swing 5 mm: find its spring and its mass." | 32 000 N/m; 12.8 kg (v05:L190 to L192) | (1) "Machine still when k2/m2 = ω² of the running speed; the absorber swings F0/k2." (2) "k2 = F0/X2, then m2 = k2/ω²." | If 8.00 kg: "Tune to the running speed, 50 rad/s, not to the machine's own 63.2 rad/s." (v05:L191) |
| V05-P108 | LO4 | "A machine of 200 kg on 800 kN/m is shaken by 200 N; an absorber of 10 kg on 40 kN/m is fitted, tuned to the machine's own frequency, 63.2 rad/s. Say what the machine does (a) at 63.2 rad/s, (b) at 66 rad/s, (c) at the lower of the pair's two new natural frequencies; and give its swing in (b)." (a) and (c) chosen from: stands still; swings in step with the force; swings opposite to the force; has no steady swing | (a) stands still; (b) swings a little: 0.478 mm (2.81 mm without the absorber); (c) no steady swing: a new resonance (new natural frequencies 56.6 and 70.7 rad/s) (v05:L199 to L209) | (1) "Tuned: X1 = 0 only at k2/m2 = ω²." (2) "The absorber adds two resonances, one each side." | If (c) "stands still": "The absorber works at one speed only; it adds a resonance on each side." If (b) 2.81 mm: "That is the machine without the absorber." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), in the unit printed beside the field. Proposed values `[New]`, pending FV-8: rtol = 0.01 for every quantity, and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| angular frequency | 0.01 rad/s | displacement, share, swing | 0.05 mm; 0.005 mm where the answer is under 1 mm |
| frequency in Hz | 0.001 Hz | shape X2/X1 | 0.005 |
| node fraction | 0.005 | node position | 1 mm |
| stiffness | 1 N/m (1 N·m/rad) | mass | 0.01 kg |

Choices (P102, P108 parts (a) and (c), the in-step or opposite word) are marked exactly. A direction asked in words (P106 "to the right", "to the left") is marked with the size. A shape's sign is part of its value. Every slip listed in 3.5 falls outside these tolerances. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (chapter plan draft, unchanged): "Two masses joined by springs have two natural frequencies, each with its own shape. A small mass tuned to the running speed can hold a machine still at that one speed, and it brings a new resonance on each side."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Frequency equation | m1 m2 ω⁴ − (m1 k22 + m2 k11) ω² + (k11 k22 − k12²) = 0 | k11 = kA + kc, k12 = −kc, k22 = kc + kB; no damping |
| Shape | X2/X1 = (k11 − m1 ω²)/kc | each root |
| Node | 1/(1 − X2/X1) of the middle spring from mass 1 | opposite mode |
| Two rotors | ω² = kt (J1 + J2)/(J1 J2); node at J2/(J1 + J2) from rotor 1 | shaft free to turn |
| Free motion | x1 = A1 cos ω1t + A2 cos ω2t; x2 = r1 A1 cos ω1t + r2 A2 cos ω2t | from rest |
| Tuned absorber | k2/m2 = ω²; X2 = F0/k2; machine still | steady motion |

- **Limitations** (VE2, VE3): no damping, so a start never dies away and the machine is still only in the steady motion; massless springs and shaft; two masses only. No statement about stress, wear or safety.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** none after V05 in the family's display order; the Recap links back to the chapter page with its true status.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); V03 4 is the pattern and only differences follow.

| Item | Specification |
|---|---|
| Layout and priority | A001, A002: the two masses on one guide left, the trace right on desktop; mobile rig, trace, instruction, observation, controls, More. A003: the machine and absorber left, the curve of the machine's swing right (plot-first, master U2); mobile curve, rig, instruction, observation, spring control, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): numbers, equations, the shapes and node, the mode parts, the table, the scrubber, playback rate, Undo |
| Parameter schema | No numeric entry in the Experiment. A001: two what-if choices; A002: the pull, 1 to 10 mm in whole mm, Release, and the weak-spring what-if; A003: the absorber spring, 1000 to 2200 N/m in steps of 100. Hidden effective values (m1, m2, kA, kc, kB, the start; F0, ω) are listed in More and exported |
| Diagram | Two blocks on one horizontal guide with three coil springs (A001, A002); the machine on its mounts drawn horizontally with the absorber block and its spring on the right (A003), same scale for both blocks. Mass 1 and its trace in one colour, mass 2 and its trace in another, each also labelled "1" and "2" (colour never the only distinction, U3). The node, in More, as a dot on the middle spring. Positions come from `query(t)` (A001, A002) or from X sin ωt at the playback time (A003); the renderer computes nothing (master U7, A3). Text alternative: "Mass 1 at 3.06 mm right, mass 2 at 2.35 mm right, 0.05 s after release." |
| Visualization policy (U7) | 4.1 |
| Plot (trace) | x1 and x2 in mm against t in s on one time axis, ±12.5 mm, never rescaled within an activity (VP1); in More each mode's part dashed. Accessible alternative: the trace table at the sample grid (t, x1, x2, v1, v2, middle spring stretch), units in headers |
| Curve (A003) | Machine swing in mm (a size) up, 0 to 20 mm; absorber spring across, 1000 to 2200 N/m; the learner's points joined only between visited settings; the tuned setting marked when visited; a second row of words "in step" and "opposite" on either side of the tuned point. Accessible alternative: the table of 3.3 for the visited settings |
| Playback | Slowed 4 times with the badge "Slowed 4 times" (VP7): the 1.257 s axis lasts 5.0 s on screen. The weak-spring what-if: slowed 2 times, its 6.28 s axis 12.6 s on screen (`[New]`, not measured). Rates 4, 2 and 1 ("Real speed") in More; model time from the elapsed clock divided by the factor |
| Construction | Not applicable: no graphical construction method (L3) |
| Compare, feedback, saved observation | A001 compares the two immutable runs on one time axis, the changed start named (U5). Observation saving as V03 4 |
| Invalid and recovery | The sentences of 2.5; Reset this restores the activity's starting state; no free entry, so an invalid draft can only arrive in an imported file, which is rejected with its sentence |

### 4.1 Visualization policy (U7)

One experiential surface (the Experiment section); no Plant visit (VD-3). Policy **`2d-only`** (chapter plan 6.5 heading 8; master default). Both masses move along one line and the two rotors about one axis; every objective is a frequency, a ratio, a place on a spring or shaft, a swing size or a time, which a flat drawing, a trace and a curve show fully. A 3D view of the rotors would add only the sense of turning, which no objective, activity or item uses. No 3D dependency or asset is requested.

### 4.2 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "V05"; `modelId` (`v05-two-mass-free`, `v05-two-mass-forced` or `v05-absorber-design`); `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "V-x2-eq-v1"; `parametersSI` (every key of 2.2 for the run, including hidden effective values, and the shaft helper's inputs where kt came from it); `solverConfig` `{ "modelV01": "0.1.0", "modelV03": "0.1.0" }`; `assumptions` (the Idealised row of 2.1); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.4 that applies, as a Numeric with its status, and an `applicability` list naming each omitted quantity with its reason sentence, including `v05.no-steady-swing` and `v05.shape-underdetermined`); for free runs `sampling` (coordinate "t", unit "s", start, end, intervals, endpoints included, step) and `cursor`; for A003 the list of visited settings; `observation` (learner text, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV.** Free runs: `row,t_s,x1_m,x2_m,v1_m_per_s,v2_m_per_s,middle_stretch_m,mode1_part_m,mode2_part_m,status,reason` (torsional: `theta1_rad,theta2_rad,...,shaft_twist_rad`). A003: `row,k2_N_per_m,w_rad_per_s,x1_amp_m,x2_amp_m,spring_force_N,state,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed.

**Print record:** objective, inputs, the drawing and the trace or curve at the cursor, the learner's observation, results (frequencies, shapes, node, shares, amplitudes), assumptions, conclusion.

**Import:** re-validate and re-solve under the current models and the recorded V01 and V03 versions; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in v05 output; the chapter output prints 4 to 9 significant figures and is cited where it holds the number. **Model tolerance** (master S4 form, VM4): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: the higher natural frequency for frequencies (its square for ω²), its period for times, the largest start for free displacements, the largest of |X1|, |X2| for forced amplitudes, 1 for ratios and fractions, kc for stiffnesses, m1 for masses. A zero that is exact (the rigid mode's ω², X1 in the machine-still state) is compared with atol only. States, statuses and codes are compared exactly. All inputs SI; mm for reading only.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| V05-F0 | Starter hand-check: m1 = m2 = 1, kA = kc = kB = 100 (K = [[200, −100], [−100, 200]]) | ω² = 100, 300; shapes +1, −1; node 0.5 | ch:L321, L322; v05:L221 to L227 | Starter check kept as a fixture; executed 22 December 2026, correct |
| V05-F1 | Preset A: m 2, 2; kA 800, kc 500, kB 800 | a, b, c = 4, −5200, 1 440 000; ω² 400, 900; ω 20, 30; f 3.18309886183791, 4.77464829275686; T 0.314159265358979, 0.20943951023932; shapes +1, −1; node 0.5 | ch:L233 to L237; v05:L5 to L10 | Nominal; routes A, B, S, E |
| V05-F2 | Preset A, V01 for (2, 800) and (2, 1300) | 20, 25.4950975679639 rad/s; neither equals 30 | ch:L238; v05:L11 | Single-mass guess (M-a), V01 consumption |
| V05-F3 | Preset A from (0.01, 0.01) and (0.01, −0.01); t = 0.1 | shares (0.01, 0), (0, 0.01); x at 0.1: (−0.00416146836547142, −0.00416146836547142), (−0.00989992496600445, 0.00989992496600445) | v05:L13 to L17 | A001; a pure shape is kept |
| V05-F4 | Preset A from (0.01, 0); t = 0.05, 0.1, 0.2, π/10, 0.5, π/5 | shares 0.005, 0.005; x1 = 0.00305519753767921, −0.00703069666573794, 0.00153263332893377, 0, −0.00799379720967637, 0.01; x2 = 0.00234782552100218, 0.00286922830026652, −0.00806906953756989, 0.01, −0.000396918081088156, 0 | ch:L239 to L245; v05:L19 to L25 | A002 |
| V05-F5 | F4 | handOverTime 0.314159265358979; x equal to the product form at every query | ch:L245; v05:L26 | Property: hand-over and beat form |
| V05-F6 | Preset A with kc = 41 | ω 20, 21; T 0.314159265358979, 0.299199300341885; handOverTime 3.14159265358979; at it x1 = 0, x2 = 0.01 | ch:L247 to L254; v05:L29 to L38 | A002 what-if |
| V05-F7 | Preset A with kc = 0 | state `uncoupled-equal`; ω 20 (double root, discriminant 0); shapes `underdetermined` | ch:L255, L256; v05:L41 | Named state |
| V05-F8 | m 2, 2; kA 800, kc 0, kB 1250 | state `uncoupled`; ω 20, 25 (V01); mode 1 shape 0; mode 2 shape omitted ("only mass 2 moves") | v05:L42 | Named state |
| V05-F9 | kc = 0 with kB = 0; kc = 0 with kA = 0 | `invalid-input`, `v05.mass-unrestrained` | by rule (2.2, 2.5) | Invalid cross-field |
| V05-F10 | m 1, 3; kA 0, kc 300, kB 0 | mode 1 `rigid`, ω² 0 exactly, shape +1, period omitted; mode 2 ω 20, shape −0.333333333333333, node 0.75 | v05:L43 to L49 | Rigid mode, translational |
| V05-F11 | P001 chain from (1, 0) and (0.75, 0) | bounds 1 and 1.33333333333333 → `invalid-input` `v05.swing-too-large`; 0.75 and 1 → valid, x2(π/20) = −1 | v05:L56, L57 | Swing limit reached by the motion |
| V05-F12 | P001: m 3, 1.5; kA 2400, kc 1200, kB 0 | a, b, c = 4.5, −9000, 2 880 000; ω 20, 40; shapes +2, −1; node 0.5 | ch:L258 to L264; v05:L50 to L55 | Worked case |
| V05-F13 | P002: F12 from (0.006, 0); t = 0.05, 0.1, 0.25 | shares 0.002, 0.004; x1 −0.00058398273445229, −0.00344686815654873, −0.00278896174537936; x2 0.00382579656966113, 0.000949987137265878, 0.00449093485815871 | ch:L265 to L269; v05:L62 to L65 | Worked case |
| V05-F14 | P003: V01 shaft helper G 8e10, d 0.05, L 1.2; torsional J 2, 6 | Jp 6.13592315154257e−7; kt 40906.1543436171; ω 165.13863740025; f 26.28263043771; shape −0.333333333333333; node 0.75 (0.9 m) | v05:L84 to L92 | Worked case; V01 item 5 consumption |
| V05-F15 | P005: m 5, 2; kA 4000, kc 1500, kB 0; from (0, 0.01); t = 0.05, 0.1 | ω² 419.406289596083, 1430.59371040392; shapes 2.26864570134639, −1.10197903467972; node 0.475742138004896; shares ±0.00296680905860489; x1 0.00247695851467368, 0.00101588589263571; x2 0.00247022846527318, −0.00571193252416359 | ch:L270 to L280; v05:L67 to L75 | Practice case |
| V05-F16 | P006: torsional J 0.4, 0.6; kt 2160 | rigid mode; ω² 9000; ω 94.8683298050514; f 15.0987636313461; shape −0.666666666666667; node 0.6 | ch:L281 to L288; v05:L77 to L83 | Practice case |
| V05-F17 | Preset B machine alone through V03: m 20, k 8000, c 0, F0 40, ω 20 | V03 state `no-steady-swing`; X0 0.005 | ch:L290; v05:L95 | V03 consumption |
| V05-F18 | Preset B forced: m 20, 4; kA 8000, kB 0, F0 40, ω 20; kc = 1000 to 2200 step 100 | X1 = 0.015, 0.0113636363636364, 0.00833333333333333, 0.00576923076923077, 0.00357142857142857, 0.00166666666666667, 0 (`machine-still`), −0.00147058823529412, −0.00277777777777778, −0.00394736842105263, −0.005, −0.00595238095238095, −0.00681818181818182; X2 = −0.025 at every setting; spring force −40 | ch:L291, L294 to L297; v05:L96 to L109 | A003; property (13) |
| V05-F19 | Free model on the tuned pair (m 20, 4; kA 8000, kc 1600, kB 0) | ω 16.0217655769196, 24.9660374869188 (152.99659131758, 238.408096527641 rev/min); ratios to ωn 0.801088278845981, 1.24830187434594 | ch:L292; v05:L110 to L116 | New resonances; closed form (14) |
| V05-F20 | F18 at kc 1600, ten forcing periods started on the steady solution (route E, reference only) | mass 1 departs by under 1e−12 mm; largest x2 25 mm | ch:L293; v05:L103 | Property: steady solution holds |
| V05-F21 | Tuned pair at ω = 19 and 21; V03 alone | X1 −0.00285098139551884, 0.00244054882585791; X2 −0.0292408348258343, −0.0238102324473943; alone 0.0512820512820513, −0.048780487804878 | ch:L298 to L301; v05:L117 to L120 | Off-tune; consumption |
| V05-F22 | Tuned pair at ω = 16.0217655769196 and 24.9660374869188 | state `no-steady-swing`, `v05.no-steady-swing` (\|Δ\| 1.4e−9 and 9.3e−10 against the band 0.00512) | v05:L123, L124 | Singular state and band |
| V05-F23 | Tuned pair at 1.001 × 16.0217655769196 | X1 −1.5186837330693, X2 −4.2543325373595: both omitted, `v05.swing-beyond-limit` | v05:L116, L125 | Swing limit, forced |
| V05-F24 | Tuned pair from rest (reference only, route E against closed form) | largest machine swing in 10 forcing periods 0.0111752727307295 | v05:L122 | Property behind 5.5-F9 (More sentence) |
| V05-F25 | P004: helper m1 150, k1 540 000, F0 180, ω 60, X2 0.004 | k2 45000; m2 12.5; μ 0.0833333333333333; ωn 60; new ω 51.9615242270663, 69.2820323027551; ratios 0.866025403784439, 1.15470053837925; tuned true; forced X1 0, X2 −0.004 | ch:L302 to L305; v05:L128 to L138 | Worked case; helper |
| V05-F26 | P007: helper m1 60, k1 96 000, F0 120, ω 40, m2 6; forced at 42; V03 alone at 42 | k2 9600; X2 0.0125; new ω 34.1723581422964, 46.8214687829699; at 42: X1 0.00128454163794724, X2 −0.0125321135409487; alone −0.0121951219512195 | ch:L306 to L310; v05:L140 to L150 | Practice case |
| V05-F27 | P101: m 6, 2; kA 9000, kc 3000, kB 0 | ω 29.1309488539938, 51.4916286289917; slips 38.7298334620742, 44.7213595499958 rejected | v05:L153 to L160 | Assessment |
| V05-F28 | P103: m 3, 1; kA 900, kc 300, kB 600 | shapes 0.54138126514911, −5.54138126514911; node 0.152872911616963; slip 0.847127088383037 rejected | v05:L162 to L169 | Assessment |
| V05-F29 | P104: shaft G 8e10, d 0.04, L 0.9; J 1.5, 4.5 | kt 22340.2144255274; ω 140.91830391488; f 22.4278446401792; node 0.675 m; slips 0.225 m, 99.6442882915187 rejected | v05:L170 to L177 | Assessment |
| V05-F30 | P105: m 4, 2; kA 4000, kc 2000, kB 0; from (0.009, 0.003); t = 0.05 | shares 0.004, 0.005; x1 −0.00133655953935544; x2 0.00658597406814663 | v05:L178 to L187 | Assessment |
| V05-F31 | P106: F27 chain, x10 = 0.005 | pure lower mode x20 0.01151387818866; pure higher −0.00651387818865997 | v05:L188, L189 | Assessment; pure start |
| V05-F32 | P107: helper m1 80, k1 320 000, F0 160, ω 50, X2 0.005 | k2 32000; m2 12.8; ωn 63.2455532033676; slip 8 kg rejected; new ω 45.5048192786943, 69.4932473152131 | v05:L190 to L198 | Assessment |
| V05-F33 | P108: m 200, 10; kA 800 000, kc 40 000; F0 200; ω = 63.2455532033676, 66; V03 alone at 66 | `machine-still` X1 0, X2 −0.005; at 66: X1 0.000478196393646973, X2 −0.00537299318704464; alone −0.00280898876404494; new ω 56.5685424949238, 70.7106781186548 | v05:L199 to L209 | Assessment |
| V05-F34 | Sampling of 2.7 on F4 | axis 1.25663706143592; 1200 intervals; chord gaps 0.00356232288506106, 0.000890899634422432, 0.000222744843150074 mm at 600, 1200, 2400 intervals; weak axis 6.28318530717959, 4200 intervals; A003 polyline gap 0.0866292212745329 mm | v05:L121, L212 to L218 | Sampling rule |
| V05-F35 | Preset A with each of: m1 = 0; kA = −1; x10 = 1.5; variant `torsional` with `mass1Kg`; m1 = NaN; forced with kc = 0; forced with F0 = 0 or ω = 0; helper with both m2 and X2; solverConfig `{ "steps": 1 }` | `invalid-input` with `v05.mass-not-positive`, `v05.stiffness-negative`, `v05.out-of-range`, `v05.not-valid`, `v05.not-valid`, `v05.no-absorber-spring`, `v05.out-of-range`, `v05.design-choice`; configuration `unsupported` | by rule (2.2, 2.5) | Invalid single-field and cross-field |
| V05-F36 | Preset A; queries t = −0.01, 60, 60.001 | −0.01 and 60.001 `unsupported`, `v05.time-out-of-range`; 60 valid | by rule (2.7) | Query domain |

**Data form (Phase B).** `draft/fixtures.json` holds V05-F0 to V05-F36, written by `reference/make_fixtures.py` from the reference script: every computed expected value is read from a named line of its output, inputs are in SI, displacements are in metres, and a second run writes the same bytes. Statuses and codes that follow from a rule and not from a computation (F9, F35, F36) are marked "by rule". F20 keeps the mass-1 departure as an upper bound (1 × 10⁻¹⁵ m), and F22 keeps the state only, because the computed Δ there is rounding noise. The chord gaps and the polyline gap of F34 take the displacement scale of their plot for atol.

Coverage of the template's categories: ordinary source-style cases F12 to F16, F25 to F33 (new numbers, no source); independently derived nominal F0, F1, F18; limit and zero F7, F8 (no middle spring), F10, F16 (rigid mode), F18 at 1600 (exact zero); boundaries F11, F23, F36; invalid single-field and cross-field F9, F11, F35; branch F18 (in step, still, opposite), F21; singular state F22; no events exist (2.5); symmetry and property F3 (pure shape kept), F5 (hand-over), F18 (X2 constant, property (13)), F20, F24, and the orthogonality of every fixture (5.2); exact and approximate: the plan's "short form" (14) is exact under its condition and is checked against the frequency equation (F19, F25); grid convergence F34 (the drawing's chords; the model has no numerical method).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11, `py -3.11 -B`): `reference/v05_reference.py`, exit 0, about 2 s, 344 lines of ASCII output, byte-identical on a second run. The chapter script was not re-run here; its committed output is cited. Section 10 of v05 output confirms that 91 of 91 cited chapter values print the same digits as this script (v05:L229 to L321). Largest relative disagreement between routes, per quantity (v05:L323 to L343): ω², frequency equation against one Jacobi rotation 3.8 × 10⁻¹⁶ and against determinant bisection 1.9 × 10⁻¹⁶; shapes, first equation against second 1.3 × 10⁻¹⁵ and against the Jacobi vectors 6.6 × 10⁻¹⁶; orthogonality 5.9 × 10⁻¹⁶ of m1; periods, 2π/ω against zero crossings of the matrix-exponential motion 7.3 × 10⁻¹⁵; free motion, sum of the modes against the matrix exponential 5.5 × 10⁻¹³ and against the product form 8.7 × 10⁻¹⁷; two rotors, the short form against the frequency equation 0 and the node 1.9 × 10⁻¹⁶; polar second moment against Simpson's rule 3.5 × 10⁻¹⁶; forced amplitudes, Cramer against the sum over the modes 1.7 × 10⁻¹⁵; the steady solution held in a time run 7.9 × 10⁻¹⁴ of X2, its absorber swing 5.5 × 10⁻¹³; the absorber from rest, closed form against the time run 1.1 × 10⁻¹²; the new natural frequencies, closed form (14) against the frequency equation 1.4 × 10⁻¹⁶; property (13) 1.4 × 10⁻¹⁶. The chapter's own comparisons (plan appendix B, ch:L358 to L369) are of the same size or larger because its time runs use fixed steps.

**Executed for Phase B** (24 December 2026, `py -3.11 -B`): `reference/v05_reference.py` in memory and as a command (output identical to the committed file); `reference/make_fixtures.py`, then `--check` (match) and a second generation with the same SHA-256; a count over `draft/content.md` of 46 numbers in answer tables and 12 in slip tables, all found in the reference outputs of V05 and the chapter. Nothing else was run.

**Property tests** (to be written in T2, not executed): m1 + m2 r1 r2 = 0 for every coupled run; the first-equation and second-equation shapes agree; a start in a pure shape keeps it (x2(t) = r x1(t) at every query); x(0) equals the start and v(0) = 0; for a symmetric pair the mode-1 shape is +1 and the middle spring does not stretch in it; swapping the two sides of a between-walls system swaps the masses' roles and leaves the frequencies unchanged; two rotors: ω² = kt (J1 + J2)/(J1 J2) and the node at J2/(J1 + J2); the forced amplitudes by Cramer equal the sum over the modes; X1 = 0 at k22 = m2 ω²; at the machine's own resonance X2 = −F0/(m2 ω²) for every absorber spring; the helper's (k2, m2) put into the forced model give X1 = 0 and |X2| as stated.

**Sentence tests:** every number in an observation sentence equals the model value formatted by VS4; every frequency carries Hz or rad/s, every speed rev/min or rad/s; the words "in step" and "opposite" come from the sign of the model's ratio or amplitude; no sentence says the absorber absorbs or soaks up anything.

**Browser scenarios** (shared tests referenced, master Q1): entry state (paused, X1 counts with the VN5 exception); A001 both starts; A002 a 10 mm and a 3 mm pull and the weak-spring what-if with its own axis and rate; A003 the spring stepped from 1000 to 2200 by keyboard and by buttons, with the tuned point; mobile at 320 and 390 px; reduced motion; save, reload and export reparse for both CSV forms; a Solved problem with hint, retry and reveal; an Assessment item wrong (slip feedback) and right, including the choice item P102 and the three-part P108.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3 | A001 | P001, P003; P005, P006 | P101, P102 | F0, F1, F2, F7, F8, F10, F12, F14 to F16, F27 |
| LO2 | C2, C4 | A001 (More) | P001, P003; P005, P006 | P103, P104 | F1, F3, F10, F12, F14, F16, F28, F29 |
| LO3 | C5, C6 | A002 | P002; P005 | P105, P106 | F3 to F6, F11, F13, F15, F30, F31, F34 |
| LO4 | C7, C8 | A003 | P004; P007 | P107, P108 | F17 to F26, F32, F33 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, normalisation, sign convention or method for any problem of 3.4 or 3.5, a row is added here before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md`, draft 1.0) and against the V01, V02 and V03 drafts. None is edited here.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | GV-01 for V05 confirmed: the starter's hand-check is correct (ch:L322; v05:L227). GV-07 (the starter's damped matrix equation) is resolved by VD-6: no damping in V05 | Plan GV-01, GV-07, VD-6 | F0; damping excluded (1.2) |
| 5.5-F2 | **Against V01 2.7 and the plan's VM1** ("Nothing is required"): V05 uses V01's single-mass frequency for the guesses of C3 and A001, for the uncoupled states and for the machine's own frequency in the absorber helper, and V01's solid shaft stiffness for two rotors on a shaft given by its size (P003, P104). Master P2 forbids V05 re-deriving either. In revision 0.2, V01's consumer row for V05 listed "nothing required; item 1 only if…" and not item 5 | V01 SSOT 2.7; plan VM1 | Consumed as candidate edges (2.6). V01 revision 0.3 lists items 1 and 5 in its V05 row (its 5.5-F20); the edges are not approved |
| 5.5-F3 | **Against V03 2.6 and the plan's VM1**: the plan's own activity 3 ("No absorber: no steady value") and its "against 48.8 mm without the absorber" (ch:L299, L301, L310) are V03's undamped steady response with its named state. In revision 0.2, V03 2.6 said V05 takes nothing from V03 | V03 SSOT 2.6; plan 6.5 headings 5, 9 | V05 consumes V03 item 1 for `machineAloneAmplitudeM` (2.6). V03 revision 0.3 lists that item in its V05 row as a candidate edge (its 5.5-F23); it is not approved |
| 5.5-F4 | V02 2.7 says V05 needs nothing from V02. This file agrees: V05 is undamped (VD-6), and V02 is a learning prerequisite only | V02 SSOT 2.7 | No edge |
| 5.5-F5 | **Symbol for inertia**: the vibration plan uses J (VS1, VS3), the D07–D12 part of the dynamics plan uses I. Kept as J here | Plan VS3, CX-3 | For consolidation; J is never the polar second moment Jp |
| 5.5-F6 | VM3 says that with no coupling spring "the two frequencies coincide and the shape is underdetermined". That is true only when the two single-mass frequencies are equal (preset A). With unequal sides each mass swings alone at its own frequency, and the shape convention X1 = 1 (VC6) fails for the mode in which mass 1 does not move | VM3; VC6 | Two named states, `uncoupled` and `uncoupled-equal` (2.5); F7, F8 |
| 5.5-F7 | VM3 names the zero frequency of two rotors on a free shaft only. The same happens for two masses with no end springs, and with no middle spring and one end spring missing a mass is held by nothing | VM3 | `rigid` mode kind for both variants (F10); `v05.mass-unrestrained` (F9) |
| 5.5-F8 | At the machine's own resonance the absorber swings F0/(m2 ω²) = 25.0 mm at **every** absorber spring, and pushes back with 40.0 N at every setting (ch:L291, L294 to L297). The plan's table shows it without saying why; the A003 sentence "the small mass swings 25 mm instead" could suggest it swings more when tuned | Plan 6.5 headings 5, 7 | Derived as (13); a More sentence in A003; property test |
| 5.5-F9 | **"The machine stands still" holds for the steady motion only.** Undamped, a start from rest never dies away: from rest the tuned machine swings up to 11.2 mm in its first ten forcing periods (v05:L122). The plan's time run was started on the steady solution (ch:L293) | Plan 6.5 heading 5; VD-6, FV-14 | A003 plays the steady motion labelled "steady swing"; More says so; F24; in Recap limitations |
| 5.5-F10 | The plan's C6 ("the hand-over of the swing when the coupling is weak") is stated generally. The swing passes wholly only for equal masses on equal end springs; in the chain of W3 the shares are 2 and 4 mm and it never does | Plan 6.5 heading 6 | C6 restricted to the symmetric pair; `handOverTimeS` omitted otherwise (2.4) |
| 5.5-F11 | Forcing at a natural frequency: Δ is about 10⁻⁹, never exactly 0, at a computed irrational frequency (v05:L123, L124), and just off it the swing passes 1 m (v05:L125). VM3 names the state but gives no test | VM3 | Relative band 1 × 10⁻⁹ and the swing limit (2.5); F22, F23 |
| 5.5-F12 | The plan names cases W1 to W3 and P1 to P3 (master L4 reserves `<topicId>-Pnnn`), and its two-rotor method has a practice case (P2) and no worked one | Plan 6.5 heading 9; master L2, L4 | P001 to P007 with the mapping of 3.4; new worked P003 |
| 5.5-F13 | The plan's Science and every case start the free motion from rest; it gives no rule for starting velocities. V01's model has them | Plan 6.5 heading 4 | The free model starts from rest only (2.2), a scope proposal (section 7) |
| 5.5-F14 | VP1 fixes one displacement scale per activity, but A002's weak-spring what-if needs a time axis five times longer (6.28 s against 1.26 s) and a slower playback would take 25 s | VP1, VP7; plan 6.5 heading 7 | Its own stated axis and a playback of "slowed 2 times" (2.7, 4) |
| 5.5-F15 | The plan gives the A003 spring steps (100 N/m) but no range, and no axes for its curve | Plan 6.5 heading 7 | 1000 to 2200 N/m, curve 0 to 20 mm (2.7) |
| 5.5-F16 | The plan's A002 handle "the left mass (drag or buttons)" gives no range for the pull | Plan 6.5 heading 7 | 1 to 10 mm in steps of 1 mm (3.3) |
| 5.5-F17 | The plan's heading 10 asks for "mark the node on a drawing"; a drawn mark needs a geometric scoring rule (L3) that the plan does not give | Plan 6.5 heading 10 | The node is asked as a fraction (P103) and a distance (P104), marked with 3.6 |
| 5.5-F18 | The plan calls r² = 1 + μ/2 ∓ √(μ + μ²/4) a "recalled short form". It is exact when the absorber is tuned to the machine's own frequency, and does not apply otherwise (P107's absorber is tuned to 50 rad/s, not the machine's 63.2 rad/s) | Plan appendix B row "absorber"; VE1 | Labelled "closed form for an absorber tuned to the machine's own frequency" and shown only when that holds (2.4) |
| 5.5-F19 | The plan gives no model domain, swing limit or query range for V05 (master S1) | VM3; master S1 | Proposed in 2.2 and 2.7 as `[New]`, V01's and V03's bounds where they overlap |
| 5.5-F20 | Every V05 number of the plan was reproduced: 91 of 91 cited chapter values agree at their printed digits (v05:L321) | Plan 6.5 headings 5, 9 | No change to the numbers |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F21 | The topic needs three entries (a swept free model, a static forced model and a design helper) in one manifest | Accepted; for review at T2 |
| 5.5-F22 | The 50-minute effort, the slow-motion factors 4 and 2 and the domain bounds are unmeasured proposals | Kept as `[New]`; VD-11 |
| 5.5-F23 | Correction (revision 0.3). Revision 0.2 said without condition that the swing has passed wholly to mass 2 at t = π/(ω2 − ω1). Mass 1 is at zero then for any symmetric pair, but mass 2 stands at the whole start, with both at rest, only when (ω1 + ω2)/(ω2 − ω1) is an odd whole number. Both offered cases satisfy this, so no activity, sentence or fixture changes | 2.3 (10) |
| 5.5-F24 | **What other drafts ask of V05 (revision 0.3 search of `topics/*/SSOT.md`).** Nothing new is asked. V01 and V03 revisions 0.3, on `claude/phase-b-vibrations`, now list in 2.7 and 2.6 the items V05 takes, so what is left of 5.5-F2 and F3 is approval of the edges. V02 2.7 and V04 agree that V05 takes nothing from them; D02 and D07 propose nothing for V05. No candidate edge is adopted or refused beyond 2.6 | 2.6, 5.5 |
| 5.5-F25 | Found in building the models (wave 1, draft and preview only). (a) Codes and sentences added in 2.5 for cases the table did not cover. (b) A solver setting that does not exist is `unsupported` with no code, as F35 has it. (c) A pair with no end springs rests on the masses as well as on rotors: the rigid-mode sentence of 2.5 names rotors, so the masses have the same sentence without that clause. (d) The sampled figures of F24 and F34 (largest swing from rest, chord gaps) depend on where the samples are taken, which 2.7 does not say; the model tests take the points the reference does: 200 per forcing period, the quarter points of each interval, and ten points in each 1 N/m. (e) The free model takes the start as required inputs; the defaults of 2.2 are the preset's | 2.2, 2.5, 2.7; F24, F34, F35 |
| 5.5-F26 | Provisional choice (wave 2, stage A): the manifest keeps `simulation-first`, while activity A003 puts its curve first (section 4, "plot-first"). One manifest value cannot say both | Kept as written; the owner decides at review (4, `topic.ts`) |
| 5.5-F27 | Stage A: the A003 remark "it swings up to 11.2 mm" needs the motion from rest, which the model did not give. `largestSwingFromRest` was added to `model.ts` and is checked by fixture F24. It adds no entry, output or snapshot field | Accepted for the preview draft; for review at T2 |
| 5.5-F28 | Audit repair (28 December 2026). The Overview answered its own guess (how many rates) in a paragraph and in two objective titles. The paragraph is deleted (the page lists the objectives itself) and LO1 to LO4 are reworded without a count, in 1.2, the manifest and the manuscript | Changed; wording for review |
| 5.5-F29 | Audit repair. The product form of the motion and the pure-mode starts of P106 were worked out outside the model. They are now the outputs `productForm` and `pureModeX20M` (2.4), checked against F5 and F31 | Changed; for review at T2 |
| 5.5-F30 | Audit repair. Problem ids in the code are the stable ids of 3.4 and 3.5. An answer under 1 mm now has a fixed allowance of 0.005 mm (3.6) | Changed |
| 5.5-F31 | Specified but not built, all provisional: the assessment one item at a time with a navigator (one page); saving an observation, the notebook, JSON and CSV export and import; the Recap link back to the chapter page and the print sheet. **Built in revision 0.6:** dragging the left mass in A002, the visible explored state, the second hint of each question as a second step, and the links from worked examples P002 and P004 into the Experiment. A003 shows no sentence until the spring is moved or the motion played, as 3.3 asks for nothing more on entry | Owner decides at review |
| 5.5-F32 | The screens write the spring names kA, kc, kB and the shaft stiffness kt without subscripts: Unicode has none for A, B or c, and kt is kept in the same form as the others | Kept; a limit of the shared pages for the owner's list |
| 5.5-F33 | In `content.ts` the slips of the practice and assessment replies, and the two cosines printed in P002 (taken as part ÷ share), are arithmetic in the text file. A test checks that each slip is refused and draws its own reply. Some expected values in `model.test.ts` are built from model outputs, so they check the fixture's arithmetic as much as a model output. `content-reference.json` types in the content's own case numbers, and `content.test.ts` accepts a number that matches any value of a used fixture, not a named one | Kept; recorded |
| 5.5-F34 | 3.3 gives each observation with no condition, and the closing line of a worked example was never shown | coordinator ruling of 28 December 2026, as amended (the guess stays optional) | The guess stands above the stage, unmarked and optional. An observation is said when its run has been watched. The node mark and the panels under More appear once the learner has guessed or has done what the guess is about: both starts watched, a release watched, or the absorber tried on both sides of its tuned setting. Each worked example’s closing line is now its last step |
| 5.5-F35 | The Overview said what was needed from the earlier lessons twice: in a paragraph and in the list of earlier lessons | coordinator ruling of 28 December 2026 | The paragraph keeps only the two pieces of mathematics; the manuscript's list is unchanged |
| 5.5-F36 | Refused time, the weak spring, and which spring More speaks of | coordinator rulings R24, R27, R29, R34; screen pass of 28 December 2026 | The time box took a value it could not use without a word, leaving the drawing at the earlier time: it now says the range and the time the drawing still shows. Changing the middle spring now takes back the release, so the text no longer says both masses have been let go while they are held. The resonance and start-from-rest remarks and the description of the response curve name the 1600 N/m spring. |
| 5.5-F37 | The table of the trace in A001 showed both starts in turn before a guess or Play | R25 as amended; coordinator request of 28 December 2026 | It now waits for the guess or the action. A002 already held it; A003 has no such table. |
| 5.5-F38 | The run adapter recorded a `method` setting the SSOT does not name and the upstream versions in `solverConfig`; the model required `{}` and `consumedModels`, so it refused its own recorded run | R35; coordinator request of 28 December 2026 | **Provisional, for the owner:** `solverConfig` is `{ "modelV01": "0.1.0", "modelV03": "0.1.0" }`; the `method` setting and `consumedModels` are gone. The model and the two static entries require exactly that. |
| 5.5-F39 | How the items of 3.3 and 3.4 are built | 3.3, 3.4; runtime | **Provisional, for faculty:** `?case=P002` shows the 3 kg and 1.5 kg chain pulled 6 mm and `?case=P004` the 150 kg machine with its designed absorber, apart from the three activities, each with one sentence once the motion has been watched; they answer no guess and mark nothing explored. 3.4 gives P001 and P003 no link: a single released motion does not show the frequencies, shapes and node that P001 asks for (its chain is the one `?case=P002` puts on the stage), and P003 is a shaft, which the stage does not draw. The drag is offered while the masses are held, and one drag is one change for Undo. Each question's two hints are two parts that open on their own, in place of the shared Hint button that showed both at once. An activity stays marked explored for the visit |
| 5.5-F40 | A middle spring of about 1e-13 N/m or less gave a `valid` run with wrong or not-a-number shapes, shares and displacements, and an infinite hand-over time | automated review of the pull request of 30 December 2026, confirmed by running the model; repaired 31 December 2026 | The shapes were taken as (k11 − m1 ω²)/kc, a difference of nearly equal numbers when kc is small. They now come from the sum \|d\| + √(d² + kc²/(m1 m2)), with d = ((kA/m1 − kB/m2) + kc(1/m1 − 1/m2))/2: the same roots and ratios as (3) and (4), with nothing cancelling. ω2 − ω1 is taken as (ω2² − ω1²)/(ω1 + ω2). No equation, printed number or fixture changed. **Provisional, for faculty:** a middle spring above zero and below 1e-280 N/m cannot be held as numbers and is refused (`v05.out-of-range`): "This middle spring is too weak to work with. Enter 0 for no middle spring." The Experiment offers no such spring; only an imported or typed case could ask for it |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (V05 last of all, after V03; VD-9): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts`, `model.ts` or `model/` (section 2: the two models and the helper, importing V01 and V03 through their approved APIs), `Lab.tsx`, original assets V05-FIG1 to V05-FIG4, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the spring and mass drawing kit with two blocks and a disc on a shaft, the time-trace plot part with two traces, the response-curve plot part, the slow-motion clock. None changes a master contract as far as this file can tell. No dependency is added. This paragraph is the plan as drafted; since the wave 1 runtime work (preview only) the folder holds `topic.ts`, `model.ts`, the lesson and problem files, the Experiment and their tests, with the drawings built in code.

**Phase B record (24 December 2026).** The owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully"; that instruction is taken as the go-ahead for Phase B. It is not an item-by-item scope review, a source check or a faculty approval. Drafted: `draft/content.md`, `draft/fixtures.json` and its generator `reference/make_fixtures.py`. T0 source intake and every gate below stay BLOCKED.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation. Depends on the V01 and V03 drafts, also unreviewed |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, VD-12); FV-1, FV-2, FV-4, FV-5, FV-6 to FV-10, FV-14; every `[Memory]` statement (FV-7) |
| Scientific and content tests | BLOCKED | A preview draft of the model, the screens and their tests exists (added after this revision's record). No run at a candidate commit is recorded as gate evidence, and no independent review |
| Integrated browser/UX/accessibility | BLOCKED | A preview draft of the screens exists, admitted in no build. No gate run is recorded |
| Performance/security/export | BLOCKED | Not executed; the export of 4.2 is not built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of V01 to V03, the chapter plan or its decisions VD-1 to VD-12 |

Record of this revision: baseline `a83ca63` (branch `claude/content-v03`), branch `claude/content-v05`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for V05. Record of revision 0.3: baseline `eed47aa` (`integration/wave1-2026-12-22`), branch `claude/phase-b-governors`, master revision 0.11.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions VD-1 to VD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| VD-1 Chapter placement | One Dynamics and vibrations chapter; directory `chapters/CH06-dynamics/` | Header, 5.5 cite the plan by that path | Change the path in the header and 5.5 |
| VD-2 Structure | One mode, optional unmarked guess, X1 clutter budget, five controls, the VN5 exception (one trace or one curve) | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes and add an Explore parameter panel to 4 |
| VD-3 Plant visit | None for now | 3.3, 4.1, 6 | Add a station section and a second surface policy |
| VD-4 Convention `V-x-eq-v1` | x from the rest position, right positive; extended to two masses as `V-x2-eq-v1` | 2.1, 2.3, every signed shape, share and amplitude, F3 to F33 | Re-sign those answers and fixtures; re-run the script |
| VD-5 Units on screen | rad/s in formulas, Hz beside headline frequencies, rev/min for machine speeds | C2, C8, 3.3, 3.6 | Edit the sentences and 3.6 |
| VD-6 V05 scope | Two masses, no damping, the undamped absorber | 1.2, 2.1 assumptions, 2.6 (nothing from V02), 5.5-F9 | Add a damped model and its states; the damped two-mass system needs its own derivation (GV-07) |
| VD-7 Scope exclusions | Whirling, multi-rotor and geared systems, unbalance out | 1.2 Excluded content | Add objectives or blocks; L1 allows at most four objectives |
| VD-8 Horizontal rig | V01 to V03 drawn horizontally; applied here by extension to the two masses | 2.1 Geometry, 4 Diagram | Redraw vertically; gravity changes only the rest positions |
| VD-9 Queue unchanged | V05 last | 6 | None needed here |
| VD-10 Presets | Preset A (2 kg, 800 N/m, 500 N/m) and preset B (20 kg, 8000 N/m, 4 kg, 40 N at 20 rad/s) | 3.2, 3.3, F1 to F6, F17 to F24 | Re-run the script with the new values and replace those numbers |
| VD-11 Five-student test | Part of "done" | 1.1 duration, 5.5-F22 | Remove the reference |
| VD-12 Lecture notes | The one blocker only the owner can remove | 1.4, 6 | Not a decision this file can take |

Proposals of this file that are not plan decisions and await the owner or faculty, each reversible locally:

| Proposal | Where | To reverse |
|---|---|---|
| Consuming V01 items 1 and 5 and V03 item 1 (5.5-F2, F3) | 2.6, 2.4, F2, F14, F17, F21, F26, F33 | V01 and V03 (revision 0.3) list the edges; if they are not approved, drop the comparisons and the shaft-by-size cases |
| Free motion from rest only (5.5-F13) | 2.2, 2.3 (9) | Add starting velocities and their sine terms; for the rigid mode a drift term |
| Named states `uncoupled`, `uncoupled-equal`, `rigid`, `machine-still`, the 1e−9 bands (5.5-F6, F7, F11) | 2.4, 2.5, F7, F8, F10, F18, F22 | Edit 2.5 |
| A003 shows the steady motion, with the from-rest remark in More (5.5-F9) | 3.3, 3.7 | Show the from-rest motion and drop "stands still" until damping is added |
| Axes, ranges, playback rates and the A002 pull range (5.5-F14 to F16) | 2.7, 3.3, 4 | Edit the tables |
| Model bounds and the swing limits | 2.2, 2.5 | Edit the tables |
| Marking tolerances (FV-8) | 3.6 | Edit 3.6 |
| The new case P003 and the assessment items | 3.4, 3.5 | Replace with the faculty's cases and re-run the script |

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.5 and the V01, V02 and V03 revision 0.2 drafts, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (the explicit coupled two-mass model, its modes and the absorber; V01, V02, V03 prerequisites; 2d-only; "repeated and rigid modes, forced singularity, no arbitrary damping decoupling" as the critical boundaries, now named states, with damping excluded under VD-6) and its hand-check as fixture V05-F0, executed and correct. New: four objectives with mapping; the two-mass frame and shape convention; the derivation of the frequency equation, shapes, node, two rotors, free motion, forced motion and absorber; input, output and state tables with ranges and sentences; consumption of V01 and V03; sampling policy; six-section design; three activities with task contracts; seven worked and practice cases (one new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 37 fixtures; findings; working decisions. Added `reference/v05_reference.py`, its output and a note in `reference/README.md`. No owner decision was taken; VD-1 to VD-12 remain open.

**Revision 0.3 (24 December 2026):** Phase B on the owner's instruction of 24 December 2026. Added `draft/content.md`, `draft/fixtures.json` and `reference/make_fixtures.py`. Stated the condition under which the swing passes wholly at π/(ω2 − ω1) (2.3 (10), 5.5-F23). Recorded the reconciliation with the other drafts (5.5-F24). No model, equation or reference value changed.

**Revision 0.4 (24 December 2026):** Repairs from an independent audit of the lesson manuscript. C8 said the energy passes between the force and the small mass; at the tuned speed the force does no work, and the energy passes between the absorber's own spring and mass. P002 restates its chain, P005 gives the direction of the pull, P007 states that the force and the absorber are unchanged at 42 rad/s, P108 has written choices. 5.5-F2, F3, F24, the section 7 row and the citations now describe V01 and V03 at revision 0.3. One slip value (10 584 N/m) added to the reference output as section 12; earlier lines unchanged. No model, equation or earlier reference value changed.

**Revision 0.5 (28 December 2026):** repairs from an independent audit of the preview draft (5.5-F28 to F33). Model and screens of the preview draft exist and have their own tests; every gate of section 6 stays BLOCKED.

**Revision 0.6 (29 December 2026):** the parts of 3.3 and 3.4 that 5.5-F31 recorded as not built are built, except those left for the owner. No equation, number or fixture changed. No approval.

**Revision 0.7 (29 December 2026):** repairs from an independent audit of the parts built in revision 0.6. The steady motion is a model query (2.7); worked examples 2 and 4 each have one set of givens, used by the example and by the stage; 5.5-F39 gives the reason worked example 1 has no lab link. No equation, number or fixture changed. No approval.

**Revision 0.8 (31 December 2026):** the shapes, shares and hand-over time are right for a very weak middle spring (5.5-F40). No equation, printed number or fixture changed. No approval.
