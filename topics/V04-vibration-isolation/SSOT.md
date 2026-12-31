# V04 — Vibration isolation

Revision 0.5 | 29 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md`: specification reconciled, lesson manuscript and fixture data drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `eed47aa` (branch `integration/wave1-2026-12-22`; revision 0.2 was written at `a83ca63`, branch `claude/content-v03`); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for V04. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (VN, VC, VS, VQ, VP, VE, VM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. V01, V02 and V03 are cited from their own draft SSOTs (`topics/V01-free-undamped-vibration/SSOT.md`, `topics/V02-free-damped-vibration/SSOT.md`, `topics/V03-forced-vibration-resonance/SSOT.md`, revision 0.3) by section number, for example "V03 2.6". Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_vibrations_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_vibrations_reference_output.txt`) or by the topic-local script `reference/v04_reference.py` (output cited as **v04:L*n***, line *n* of `reference/v04_reference_output.txt`). Neither shares code with the application, and the V04 script shares none with the chapter script or with the V01 to V03 scripts. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FV-7). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | V04 Vibration isolation; family Dynamics and vibrations, V subgroup (master A3). Chapter number and name wait on VD-1; no display number is used here |
| Prerequisites | V03 (as in the starter). **Learning** prerequisites: V01 to V03 (the rig, ωn, ζ, the steady forced response). **Model** dependency (VM1): V04 consumes V03's static steady response (2.6). One further candidate edge, not in VM1 but proposed by V01 2.7: the static deflection δst = m g/k and the stiffness for a wanted natural frequency, which are V01's equations (2.6; finding 5.5-F7). No other edge |
| Required prior skills (not edges) | Everything V03 needs; converting rev/min to rad/s; a percentage of a quantity |
| Model ownership | V04 owns the swept model `v04-isolation` with two variants, `force` (a machine on mounts on a fixed floor) and `base` (a mass on mounts on a moving support), whose query coordinate is the time within one steady cycle, and the static model `v04-mount-design` (choosing the mounts for a wanted transmissibility) (2.1, 2.6). The transmissibility curve is not a model of its own: it is the swept model's steady values on the grid of 2.7. Candidate consumers: none (V05 takes nothing from V04, VM1). No API is frozen |
| Duration | 50 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (VD-11) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`), provisional; whether V04 is in the syllabus at all is faculty item FV-5. The catalogue task names a frequency band; every case here uses one running speed (GV-08, FV-4; finding 5.5-F13) |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (V04-C1 to V04-C8); Experiment activities V04-A001 to V04-A003; worked and practice problems V04-P001 to V04-P008; assessment items V04-P101 to V04-P108; figures V04-FIG1 to V04-FIG8; fixtures V04-F0 to V04-F44; content block IDs of the Phase B manuscript in 3.0 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the transmissibility and the force passed to the floor for a machine on spring and damper mounts at a given running speed | C1, C2, C3 | V04-A001 | P001 (worked); P005 (practice) | P101, P102 | F0, F1, F2, F4, F9, F10, F20, F23, F27, F28, F37 |
| LO2 | Say at which running speeds mounts reduce the force on the floor, and when more damping helps or hurts | C3, C4, C5 | V04-A001 (More), V04-A002 | P002 (worked); P006 (practice) | P103, P104 | F3, F5 to F8, F12, F21, F24, F29, F30, F35, F36 |
| LO3 | Choose a mount stiffness, or a static deflection, that gives a required reduction at a given running speed | C6 | V04-A003 | P003 (worked); P007 (practice) | P105, P106 | F13 to F16, F22, F25, F31, F32, F41 |
| LO4 | For a moving support, find the absolute motion of the mounted mass and, separately, the stretch of the mount | C7, C8 | V04-A001 (More: a moving floor) | P004 (worked); P008 (practice) | P107, P108 | F17, F18, F19, F26, F33, F34, F37, F40 |

Excluded content, and why (pending FV-4 and VD-7): the response to a rotating out-of-balance mass as a curve against speed (the force then grows with ω²); the out-of-balance force itself as a subject, which D07 owns (D07 2.7, item 3; plan 7.3, CX-12; V04 uses F0 = mᵤe ω² only as one arithmetic step in P001 and does not own it, 2.6); a frequency band of running speeds (GV-08); the start-up and the run-up through resonance in time (VE2: only steady values are computed); several mounts with different stiffness, rocking of the machine, and a floor that gives way; damping other than viscous; vibration instruments as measuring devices. None is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A machine with a small out-of-balance stands on four mounts on a workshop floor. Below it, people work at a bench that must stay still." `[New]` (chapter plan 6.4 heading 1; FV-9) |
| Driving question | "Do spring mounts always keep a machine's shaking away from the floor?" (chapter plan 6.4). Answered in A001 and A002 and in the Recap |
| Weak-learner scaffolds | The same natural frequency as the V01 to V03 rig, 20 rad/s (191 rev/min), met again in a machine of 100 kg on 40 kN/m; one shaking force, 200 N, at every speed, so that every floor force is compared with the same number; "the floor feels 26.6 N of the machine's 200 N" before "TR = 0.133"; two force arrows, one on the machine and one under the mounts; the curve built point by point by the learner's own speed steps; one sentence after each action; units always written; two-rung hint ladders; plain word first, engineering term second (Chapter 1 X10 as working decision VD-2) |
| Transfer goal | Choosing mounts for a pump, a fan or a compressor from its mass and running speed; protecting a sensitive instrument from a floor that shakes. The balancing topics D07 to D09 explain where the shaking force comes from; V04 explains what reaches the floor `[Memory]` |

Likely misconceptions `[Memory]` (chapter plan 6.4 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | Any spring mount reduces the force on the floor | C3, C4, V04-A001, P002, P006, P103 |
| M-b | More damping always helps | C5, V04-A002, P002, P104 |
| M-c | Stiffer mounts hold the machine more firmly, so they pass less shaking | C6, V04-A003, P003, P105 |
| M-d | If the mounted mass hardly moves, the mount hardly stretches | C8, V04-A001 (More), P004, P008, P107, P108 |
| M-e | The force on the floor is the spring force alone | C1, V04-A002 (More), P001, P101 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (VD-12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes use another symbol or name for transmissibility, a downward positive direction, a cosine force, a frequency band, or different problems or answers, rows are added to 5.4 and the numbers are re-run through `reference/v04_reference.py` (FV-2, FV-3, FV-6).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Two models, owner V04, version 0.1.0 (draft) each: the swept model `v04-isolation` with the variants `force` (inputs m, k, c, F0, ω) and `base` (inputs m, k, c, Y, ω), query coordinate the time t within one steady cycle; and the static model `v04-mount-design` (inputs m, ω, the required transmissibility and a design damping ratio; no query). Dependency `v03-steady-response` (VM1; 2.6); candidate dependency on V01's static-deflection relation (2.6, finding 5.5-F7). The transmissibility curve is the swept model's steady values evaluated on the grid of 2.7 (as V03 2.7). **Exact for this model** (VE1): every value is a closed form of the stated linear equations; the mount design solves a quadratic in r² in closed form. Short forms are separate outputs, always labelled "Short form (damping neglected)" with their error (VE2) |
| Geometry | Convention `V-x-eq-v1` (VC1, VC2, VC4, VD-4), drawn vertically (VC3, VD-8). The machine stands on mounts, drawn as one spring and one damper side by side under it with their total stiffness k and total damping c, on a floor. x is the machine's displacement **upward** from its position of rest on the mounts (static equilibrium; FV-3). At rest the mounts are squeezed by δst = m g/k and carry the weight m g; gravity changes nothing else (V01 2.3, "hanging mass", turned the other way up). The shaking force acts on the machine along x. The floor force f_T is the dynamic force of the mounts on the floor, upward positive, on top of the steady downward push m g. In the `base` variant the support moves with y(t), upward positive, from its mean position, and z = x − y is the stretch of the mount, positive when the mount is longer than at rest (VC4). t = 0 is any instant at which the shaking force (or the support) passes upward through zero in steady running. Figures V04-FIG1 and V04-FIG7 |
| Phase convention (VQ4) | V03's `V-force-sine-lag-v1`: F(t) = F0 sin ωt; x = X sin(ωt − φ) with the lag φ of V03 (0 ≤ φ ≤ 180°). The floor force is f_T = FT sin(ωt − ψ) with ψ = φ − α, α = atan2(2ζr, 1); 0 ≤ ψ ≤ 180° (180° only with no damper above r = 1, 5.5-F28). In the `base` variant y = Y sin ωt, x = X sin(ωt − ψ) and z = Z sin(ωt − φ). Every phase is a lag; the word "lead" is not used |
| Assumptions | `Idealised` (VE2): massless linear mounts, the same in squeeze and stretch, never losing contact; dampers whose force is exactly proportional to the speed; a rigid machine moving only up and down (no rocking); a rigid floor (`force`) or a support that moves exactly as given whatever the mass does (`base`); a shaking force of fixed size at every speed (a simplification: a real out-of-balance force grows with ω², as P001 shows; plan heading 5); steady running only, no start and no run-up. Every number is a property of that model, not a measurement (VE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.3; final expressions 2.4 |
| Outputs | Table 2.4, with per-quantity applicability |
| Method | Closed form (VM2) throughout. The steady amplitude, the magnification factor and the lag are V03's, consumed (2.6); V04 forms TR, the floor force, the moving-support ratios, the largest TR and the mount design from them in closed form. No search and no time stepping run in the application; the searches of the reference script are test routes only (2.7) |
| Boundary | 2.5: invalid inputs with their own sentences; the undamped case at r = 1 exactly as V03's named state "no steady swing", inherited (`singular` for every steady quantity, VM3); the crossover r = √2 as a named region; outputs that do not apply; the swing limit; an unreachable design as `infeasible` |
| Sampling | 2.7: the query over one steady cycle; the transmissibility curve on a fixed grid in r with three special points; the learner's speed steps of 10 rev/min |
| Verification | Independent references `ch06_vibrations_reference.py` and `reference/v04_reference.py` (routes A closed form, B phasor algebra in complex numbers with two forms of the floor force, C fixed-step Runge-Kutta from rest with one-period Fourier sums of the floor force k x + c v, of x and of z = x − y after the start has decayed below 10⁻¹⁴, S bisection and golden-section searches; largest disagreements in 5.2). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the models

All values SI inside the models (master S1). The models reject missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file; the bounds of m, k, c, F0 and ω are V03's (V03 2.2), so that every call V04 makes to V03 is inside V03's domain when the cross-field rules below hold.

Swept model `v04-isolation`. Only the keys of the chosen variant are allowed; a key of the other variant is an unknown key.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default `force` / `base` |
|---|---|---|---|---|---|
| `variant` | — | `force` or `base` | — | one of the two | `force` |
| `massKg` | m | mass on the mounts | kg | 0.001 ≤ m ≤ 100 000 (as V03) | 100 / 2 |
| `stiffnessNPerM` | k | total stiffness of the mounts | N/m (kN/m) | 0.1 ≤ k ≤ 1 × 10⁹ (as V03) | 40 000 / 800 |
| `dampingNsPerM` | c | total damping of the mounts | N·s/m | 0 ≤ c ≤ 1 × 10⁹ (as V03) | 400 / 16 |
| `forceAmplitudeN` | F0 | size of the shaking force (`force` only) | N | 1 × 10⁻⁶ ≤ F0 ≤ 1 × 10⁶ (as V03) | 200 |
| `baseAmplitudeM` | Y | size of the support's motion (`base` only) | m (mm) | 1 × 10⁻⁶ ≤ Y ≤ 0.1 `[New]` | 0.002 |
| `speedRadPerS` | ω | running speed (`force`) or the support's angular frequency (`base`) | rad/s (rev/min for machines, Hz beside it, VS2, VD-5) | 1 × 10⁻³ ≤ ω ≤ 1 × 10⁵ (as V03) | 62.8318530717959 (600 rev/min) / 50 |

**Cross-field constraints**: (1) ζ ≤ 20 and r = ω/ωn ≤ 20 (V03's rules; v04:L414: for the preset ω = 400 rad/s gives r = 20, 401 rad/s gives 20.05); (2) `base`: 1 × 10⁻⁶ N ≤ k Y ≤ 1 × 10⁶ N, because V04 hands V03 the force k Y (2.3; v04:L406 to L408, L415) `[New]`; (3) the machine's or the instrument's swing X and the mount's stretch Z are returned, and queried, only when they are at most 1 m (V03's swing rule); beyond it they are omitted with a reason, while TR, FT, X/Y, Z/Y and the lags are still returned (2.5). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Standard gravity g = 9.80665 m/s² is V01's constant (V01 2.2; FV-11), not an input.

Static model `v04-mount-design`:

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default |
|---|---|---|---|---|---|
| `massKg` | m | mass of the machine | kg | 0.001 ≤ m ≤ 100 000 (as V03) | 80 |
| `speedRadPerS` | ω | running speed | rad/s (rev/min) | 1 × 10⁻³ ≤ ω ≤ 1 × 10⁵ (as V03) | 157.07963267949 (1500 rev/min) |
| `requiredTransmissibility` | TRreq | largest share of the force allowed to reach the floor; the learner may enter an isolation percentage I, and TRreq = 1 − I/100 | number | 0.001 ≤ TRreq ≤ 0.99 `[New]` | 0.1 |
| `designDampingRatio` | ζd | damping ratio the mounts will have; 0 means "damping neglected" | number | 0 ≤ ζd ≤ 1 `[New]` | 0 |

**Cross-field constraints** `[New]`: the resulting ratio r must not exceed 20 (V03's rule; otherwise `infeasible`, v04:L409 to L413), and the resulting stiffness must lie inside V03's range 0.1 ≤ k ≤ 1 × 10⁹ N/m (otherwise `infeasible`). Solver configuration `{}` as above.

The running speed must be greater than zero (V03's rule): with a sine force, ω = 0 is no force at all, so the slow end of the curve, TR = 1, is a limit, not a state of the model (2.3, 2.7).

### 2.3 Derivation `[Memory]` (signed, SI)

**Equation of motion (`force`).** Measured from the position of rest on the mounts, the weight and the static squeeze of the mounts cancel (V01 2.3), and the machine obeys V03's equation (V03 2.3 (1)):

  m x″ + c x′ + k x = F0 sin ωt.  (1)

V04 takes the steady part from V03 (2.6): X = X0 MF with X0 = F0/k, MF = 1/√((1 − r²)² + (2ζr)²), and the lag φ = atan2(2ζr, 1 − r²), with ωn, ζ and r as V03 gives them.

**The force on the floor.** The mounts are massless, so what they push on the machine they push, the other way, on the floor. The machine feels −k x − c x′ from them; the floor feels +k x + c x′ (upward positive), on top of the weight m g that the mounts always carry. In steady running

  f_T = k X sin(ωt − φ) + c ω X cos(ωt − φ) = FT sin(ωt − ψ),  (2)

  FT = X √(k² + (cω)²),  ψ = φ − α,  α = atan2(cω, k) = atan2(2ζr, 1).  (3)

The spring part k X and the damper part cωX are a quarter of a cycle apart, so they add like the two sides of a right angle, not like two numbers (VQ6): at 600 rev/min the preset's springs pass 22.5 N and its dampers 14.1 N, and the floor feels 26.6 N, not 36.6 N (v04:L8, L447). The floor force is therefore never k X alone (M-e). A second route: since m x″ = F0 sin ωt − f_T, the floor force is the shaking force minus the machine's own inertia force, f_T = F0 sin ωt − m x″ (route B, v04:L384). The weight is separate: the preset's mounts carry 981 N at rest, and at 600 rev/min the floor force swings between 954 N and 1007 N downward (v04:L417).

**Transmissibility.** Dividing (3) by F0 = k X0:

  TR = FT/F0 = MF √(1 + (2ζr)²) = √(1 + (2ζr)²) / √((1 − r²)² + (2ζr)²).  (4)

TR is a number with no unit. For the preset at 600 rev/min, r = π (only because 600 rev/min is 20π rad/s; plan heading 5), TR = 0.133, FT = 26.6 N (ch:L175; v04:L8).

**The crossover at √2.** TR = 1 exactly when 1 + (2ζr)² = (1 − r²)² + (2ζr)², that is (1 − r²)² = 1, r² = 2: the damping term cancels, so **every** curve passes through r = √2, TR = 1, whatever ζ (ch:L185 to L190; v04:L27 to L33). For r < √2, (1 − r²)² < 1 and TR > 1: the mounts make it worse (M-a). For r > √2, TR < 1: the mounts isolate (VQ7). For the preset the crossover is at 270 rev/min (ch:L172; v04:L5).

**What damping does.** Write a = (2ζr)² and b = (1 − r²)²; then TR² = (1 + a)/(b + a), and its rate of change with a is (b − 1)/(b + a)². For r < √2, b < 1 and TR falls as ζ rises: damping helps. For r > √2, b > 1 and TR rises with ζ: damping hurts. At r = √2 it changes nothing (v04:L39; M-b). The heavier damper of A002 cuts the preset's floor force at resonance from 1020 N to 283 N and raises it at 600 rev/min from 26.6 N to 70.1 N (ch:L193, L194).

**Short form (damping neglected).** With ζ = 0, TR = 1/|1 − r²|, and for r > √2, TR = 1/(r² − 1), so a required TR needs r = √(1 + 1/TR) (VE2). It understates the real TR of damped mounts: for TR = 0.1, r = √11 = 3.32, and mounts with ζ = 0.05 at that ratio pass 0.105, with ζ = 0.1, 0.120 (ch:L202; v04:L102).

**The largest TR.** Setting the derivative of TR² with respect to u = r² to zero gives

  r²_max = (√(1 + 8ζ²) − 1)/(4ζ²),  (5)

a little below 1, and TR at r = 1 is √(1 + 4ζ²)/(2ζ). Unlike MF (V03 2.3 (5)), TR has a largest value for every ζ > 0: at ζ = 1 it is 1.15 at r = 0.707 (v04:L34 to L38). For the preset it is 5.12 at r = 0.990, that is 1020 N at 189 rev/min (v04:L35, L53). More only.

**Isolation.** For r > √2 the isolation is I = (1 − TR) × 100 %: "isolation of 87 %" means TR = 0.133 (VQ7, FV-12). Below √2 the floor feels TR times the shaking force, and no percentage is given.

**Choosing the mounts.** For a required TR and a chosen design damping ratio ζd, square (4) with u = r²:

  TR² u² + (4ζd² TR² − 2 TR² − 4ζd²) u + (TR² − 1) = 0.  (6)

At u = 2 the left side equals (TR² − 1)(1 + 8ζd²), which is negative for TR < 1, and the leading coefficient is positive, so (6) has exactly one root above 2: the larger root of the quadratic, in closed form. For ζd = 0 it is u = 1 + 1/TR, the short form. Then the natural frequency on the mounts is ωn = ω/r, the stiffness k = m ωn² and the static deflection δst = g/ωn² (V01's relations, items 1 and 4 of V01 2.7; 2.6). Softer mounts isolate better and let the machine sink further (C6). The dampers that give ζd are c = ζd × cc with V02's cc for the m and k found; this is a step of the Solved problems, not a model output. Holding c fixed instead of ζd changes ζ with k (A003: c = 400 N·s/m gives ζ = 0.05, 0.10 and 0.126 on the three mounts; ch:L196 to L198); that variant is not offered (finding 5.5-F6). Exact with ζd = 0.05 for TR = 0.1: r = 3.40 instead of 3.32 (v04:L104).

**Moving support (`base`).** The support moves y = Y sin ωt. The mount's stretch is x − y and its rate x′ − y′, so

  m x″ + c (x′ − y′) + k (x − y) = 0.  (7)

*Absolute motion.* Rearranged, m x″ + c x′ + k x = k y + c y′ = Y √(k² + (cω)²) sin(ωt + α). This is equation (1) with the force √(k² + (cω)²) Y, a quarter-cycle mix of k Y and cωY. V04 hands V03 the force F0 = k Y, so that V03's X equals Y·MF, and multiplies by √(1 + (2ζr)²):

  X/Y = MF √(1 + (2ζr)²) = TR,  x = X sin(ωt − ψ).  (8)

The same curve that says how much force reaches the floor says how much floor motion reaches the instrument (VQ6; starter section 2).

*The mount's stretch.* With z = x − y, (7) becomes m z″ + c z′ + k z = −m y″ = m ω² Y sin ωt, a V03 problem with the force m ω² Y:

  Z/Y = (m ω²/k) MF = r² MF,  z = Z sin(ωt − φ).  (9)

Z/Y is not X/Y, and Z is not Y − X, because x and y are not in step: for the instrument of A001 More at 50 rad/s, x lags y by 124° and z lags y by 169°, so the mount stretches 2.34 mm while the instrument moves 0.529 mm and the bench 2 mm (v04:L115, L116, L406; M-d). As r → 0 everything moves together: X/Y → 1, Z/Y → 0. As r grows the instrument stays nearly still and the support moves under it: X/Y → 0 and Z/Y → 1, not 0 (ch:L208; v04:L118, L130).

*The force in the mounts* on the mass is k z + c z′ = −m x″ = m ω² X sin(ωt − ψ), amplitude m ω² X (plan heading 4; v04:L115, L396).

**No damper at r = 1 (VM3).** With c = 0 and ω = ωn, V03 returns its named state "no steady swing" (V03 2.5): no steady X exists, so neither do FT, TR, X/Y or Z/Y. V04 inherits the state; on the curve it is a gap (VP5). From rest the swing grows by X0 ωn/2 every second (V03 2.3 (7)), so the spring force on the floor grows by F0 ωn/2, 2000 N per second for the preset (v04:L212 to L215); V04 computes no motion in time, and this number is teaching text only (C3). For any c > 0 TR at r = 1 is finite: 500 at ζ = 0.001 (v04:L216).

**Zero speed.** ω > 0 is required (2.2). As r → 0, TR → 1, X/Y → 1 and Z/Y → 0 (v04:L41, L42, L221): a force that changes slowly passes through the mounts unchanged.

### 2.4 Equations and outputs

Swept model `v04-isolation`, consumed values (from V03's static `v03-steady-response` called with m, k, c, ω and F0 in `force`, k Y in `base`):

| Output | Definition | Unit (display, VS4) | Applies when |
|---|---|---|---|
| `naturalFrequencyRadPerS` ωn, `criticalDampingNsPerM` cc, `dampingRatio` ζ, `frequencyRatio` r | V03's outputs (which V03 consumes from V01 and V02) | rad/s with rev/min (3 s.f.); N·s/m; number | always |
| `magnificationFactor` MF, `lagRad`/`lagDeg` φ | V03's | number; degrees (whole in sentences, 0.1° in More) | not no-steady-swing |
| `machineSwingM` X (`force`) | V03's X | m (mm, 3 s.f.) | as MF, and X ≤ 1 m |
| `staticDeflectionM` δst | V01's m g/k for the same m, k (candidate edge, 2.6) | m (mm, 3 s.f.) | always |
| `state` | V03's `steady` or `no-steady-swing` | words | always |

Owned by V04:

| Output | Definition | Unit (display, VS4) | Applies when |
|---|---|---|---|
| `transmissibility` TR | (4): MF √(1 + (2ζr)²) | number (3 s.f.) | not no-steady-swing |
| `region` | `below-crossover` if r² < 2(1 − 10⁻⁹); `crossover` if \|r² − 2\| ≤ 2 × 10⁻⁹; `isolating` if r² > 2(1 + 10⁻⁹) | words | always (the gap at no-steady-swing is `below-crossover` with no TR) |
| `floorForceAmplitudeN` FT (`force`) | TR · F0 | N (3 s.f.) | as TR |
| `isolationPercent` I (`force`) | (1 − TR) × 100 | % (whole number) | `isolating` only (VQ7) |
| `forceMultiple` (`force`) | TR, read as "times the shaking force" | number (3 s.f.) | `below-crossover` with TR |
| `springPartN`, `damperPartN` (`force`) | k X = F0 MF; cωX = F0 MF 2ζr | N (3 s.f.) | as TR; More only |
| `floorForceLagRad`/`floorForceLagDeg` ψ (`force`) | (3): φ − atan2(2ζr, 1) | rad; degrees (0.1°) | as TR; More only |
| `largestTransmissibility`, `largestTransmissibilityRatio` | (5) and TR there; also `transmissibilityAtResonance` √(1 + 4ζ²)/(2ζ) | number | ζ > 0; More only |
| `largestTransmissibilitySpeedRadPerS`, `largestFloorForceAmplitudeN` | that ratio × ωn, and that TR × F0 (force variant) | rad/s, N | ζ > 0; More only |
| `weightN` | the weight the mounts carry, δst k | N | always |
| function `outOfBalanceForceN` | mᵤ e ω²: the size of the shaking force of an out-of-balance | N | worked example 1 |
| `transmissibilityShortForm` | 1/(r² − 1), labelled "Short form (damping neglected)", with its error (short form − TR)/TR | number; % | `isolating`; More only |
| `supportForceN` (`base`) | k Y, the force handed to V03 | N | always |
| `absoluteMotionRatio` X/Y (`base`) | (8): equal to TR | number (3 s.f.) | not no-steady-swing |
| `instrumentSwingM` X (`base`) | TR · Y | m (mm, 3 s.f.) | as X/Y, and X ≤ 1 m |
| `stretchRatio` Z/Y, `mountStretchM` Z (`base`) | (9): r² MF; r² MF Y | number; m (mm) | as X/Y; Z only if Z ≤ 1 m |
| `mountForceN` (`base`) | m ω² X | N (3 s.f.) | as X/Y |
| `motionLagDeg` ψ, `stretchLagDeg` φ (`base`) | lags of x and z behind y | degrees (0.1°) | as X/Y; More only |

Query over one steady cycle, 0 ≤ t ≤ 2π/ω (2.7):

| Output | Definition | Unit | Applies when |
|---|---|---|---|
| `force` F(t) (`force`) | F0 sin ωt | N | not no-steady-swing |
| `displacement` x(t) | X sin(ωt − φ) (`force`); X sin(ωt − ψ) (`base`) | m (mm) | X ≤ 1 m |
| `floorForce` f_T(t) (`force`) | FT sin(ωt − ψ), upward positive, on top of the weight | N | as F(t) |
| `springForce` k x(t), `damperForce` c x′(t) (`force`) | k X sin(ωt − φ); cωX cos(ωt − φ) | N | as F(t); More only |
| `baseDisplacement` y(t), `stretch` z(t), `mountForce` (`base`) | Y sin ωt; Z sin(ωt − φ); m ω² X sin(ωt − ψ) | m, m, N | z only if Z ≤ 1 m |

Static model `v04-mount-design`:

| Output | Definition | Unit | Applies when |
|---|---|---|---|
| `requiredRatio` r | the root of (6) above 2, square-rooted; labelled "damping neglected" when ζd = 0 | number (3 s.f.) | valid design |
| `targetNaturalFrequencyRadPerS` ωn | ω/r | rad/s with Hz (3 s.f.) | valid design |
| `stiffnessNPerM` k | m ωn² (V01 item 1, 2.6) | N/m (kN/m, 3 s.f.) | valid design |
| `staticDeflectionM` δst | g/ωn² (V01 item 4) | m (mm, 3 s.f.) | valid design |
| `isolationPercent` | (1 − TRreq) × 100 | % | always |

An output that does not apply is omitted from the run, with an applicability record holding the reason sentence of 2.5, never a zero or a filler value (master S2). Signed values appear only in More and in Solved problems; learner sentences give sizes with the direction in words (VC7).

### 2.5 Invalid, boundary and not-applicable states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| No steady swing (named state, inherited from V03, VM3) | c = 0 and r = 1 exactly | run `valid`, state `no-steady-swing`; TR, FT, isolation, X, X/Y, Z/Y, Z, the lags and every query value `singular`, `v03.no-steady-swing`, omitted with the sentence | "With no damper, running at the mounts' own frequency, the machine has no steady swing: its swing, and the force on the floor, keep growing." On the curve (VP5): a gap at r = 1 with the label "No steady value: the swing keeps growing" |
| Crossover (named region) | `region` = `crossover` | valid; isolation and force multiple not applicable | "At exactly 1.41 times the natural frequency the floor feels the whole shaking force, {F0}, whatever the damping." |
| Below the crossover | `region` = `below-crossover` | valid; isolation not applicable (VQ7) | "The mounts make it worse: the floor feels {FT}, {TR} times the shaking force." (preset at 190 rev/min: "about 1020 N, 5.12 times"; forces of 1000 N and more are shown to the nearest 10 N with the word "about"; v04:L47) |
| Isolating | `region` = `isolating` | valid | "The floor feels {FT} of the machine's {F0} shaking force: isolation of {I} %." (preset at 600 rev/min: "26.6 N of the machine's 200 N shaking force: isolation of 87 %"; ch:L175) |
| Swing beyond the limit | X > 1 m or Z > 1 m | X or Z and their query values omitted, `v04.swing-beyond-limit`; TR, FT, ratios returned | "The swing would be more than 1 m, outside this model: only the share of the force is shown." (preset with c = 4 N·s/m at r = 1: X = 2.5 m, FT = 100 000 N; v04:L416) |
| Support force out of range (`base`) | k Y outside 1 × 10⁻⁶ to 1 × 10⁶ N | `invalid-input`, `v04.base-force-out-of-range` | "These mounts are too stiff for so large a motion of the support. Choose a smaller motion or softer mounts." |
| Shaking force not positive (`force`) | F0 ≤ 0 | `invalid-input`, `v04.force-not-positive` | "Choose a shaking force greater than zero." |
| Support motion not positive (`base`) | Y ≤ 0 | `invalid-input`, `v04.base-motion-not-positive` | "Choose a motion of the support greater than zero." |
| Speed not positive | ω ≤ 0 | `invalid-input`, `v04.speed-not-positive` | "Choose a running speed greater than zero. A machine at rest passes no shaking to the floor." |
| Speed too fast | r > 20 | `invalid-input`, `v04.speed-too-fast` | "This speed is more than 20 times the natural frequency on the mounts. Choose a slower one." |
| Negative damping, mass, mounts, damper too large | as V03 2.5 | `invalid-input`, `v04.damping-negative`, `v04.mass-not-positive`, `v04.stiffness-zero`, `v04.stiffness-negative`, `v04.damping-too-large` | V03's sentences, with "mounts" for "spring" |
| Required transmissibility out of range (design) | TRreq outside 0.001 to 0.99, or an isolation percentage outside 1 to 99.9 % | `invalid-input`, `v04.reduction-out-of-range` | "Choose an isolation from 1 % to 99.9 %. Mounts cannot isolate 100 %, and 0 % needs no mounts." |
| Design damping out of range | ζd < 0 or ζd > 1 | `invalid-input`, `v04.design-damping-out-of-range` | "Choose a damping ratio from 0 to 1." |
| Design out of reach | the ratio r of (6) > 20, or k outside 0.1 to 1 × 10⁹ N/m | `infeasible`, `v04.design-out-of-reach` | "No mount inside this model gives that much isolation at this speed: it would need the machine to run more than 20 times faster than its natural frequency on the mounts." (ζd = 0: below TR 0.00251; ζd = 0.2: below 0.0202; ζd = 1: below 0.0998; v04:L413) |
| Outside the range | any value outside 2.2 | `invalid-input`, `v04.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key, or a key of the other variant | `invalid-input`, `v04.not-valid` | "Enter a number for {quantity}." |
| No damper (c = 0, r ≠ 1) | c = 0 | TR = 1/\|1 − r²\| valid; largest TR not applicable | Largest TR: "With no damper the curve has no top: it rises without limit towards the natural frequency." |
| Short form outside its region | `region` is not `isolating` | `transmissibilityShortForm` and its error not applicable | "The short form is only for speeds above 1.41 times the natural frequency." |
| Force multiple outside its region | `region` is not `below-crossover` (`force`) | `forceMultiple` not applicable | "The floor feels no more than the shaking force." |
| Unknown snapshot | another model, version, convention, setting or upstream model version | `unsupported`, `v04.not-valid` | "This case was not made for this version of the model." |
| Query outside the cycle | t < 0 or t > 2π/ω | query `unsupported`, `v04.time-out-of-range` | Export and tests only: "Time must be within one cycle, from 0 s to {period} s." |
| Machine not running (A001) | speed control at 0 rev/min | not a model state; the model is not called | "The machine is not running yet: raise the speed." |

There are **no events**. The only singular state is V03's named one, reached only at c = 0 and r = 1 exactly; on either side TR is finite (v04:L216 to L219). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.6 What V04 owns, what it consumes, and who may consume it (candidate, not frozen)

V04 owns exactly these equations (master P2; VM1 "transmissibility of force and of absolute base motion; relative base motion"):

1. The floor force (2), (3): FT, its spring and damper parts and its lag ψ; the transmissibility (4); the region and the isolation percentage; the short form 1/(r² − 1) and its error; the largest TR (5).
2. The moving support: X/Y = TR (8), Z/Y = r² MF (9), X, Z, the force in the mounts m ω² X, and their lags.
3. The crossover statement TR(√2) = 1 for every ζ and the damping-order statement (2.3), as content and as property tests.
4. The mount design: the ratio r from (6) for a required TR and a design damping ratio, and ωn = ω/r.

V04 consumes:

| From | Item | Used for | How |
|---|---|---|---|
| V03 (V03 2.6) | item 1: ωn, cc, ζ, r, X0, MF, X, φ and the state | everything in 2.4 | V03's static `evaluate` with m, k, c, ω and F0 (`force`) or k Y (`base`); within V03's domain by the cross-field rules of 2.2 |
| V01 (V01 2.7), candidate edge not in VM1 | item 4: δst = m g/k; and item 1 turned round, k = m ωn² and δst = g/ωn² for a given ωn | `staticDeflectionM`; the design's k and δst | V01's `staticDeflectionIfHungM` for the same m, k; for the design, V01's static helper `staticDeflectionForFrequency({ massKg, naturalFrequencyRadPerS })`, added in V01 revision 0.3 (V01 5.5-F18; finding 5.5-F7). V01's ranges for m and ωn cover every V04 design |

V04 does not re-derive ωn, cc, ζ, MF, φ or the steady swing, and computes no motion in time. It does **not** own the out-of-balance force F0 = mᵤe ω²: **D07 owns it** (D07 2.7, item 3: the total rotating force of a rigid disc on its bearings, ω² U, here with |U| = mᵤe; output `rotatingForce`; D07 SSOT revision 0.3, a draft on `claude/phase-b-balancing`, nothing approved or frozen). V04 takes the size of that force as F0 along x, and it appears only as an arithmetic step in P001. Nor does V04 own c = ζ cc (V02; a step of P003). The snapshot records the identities of the consumed models (`v03-steady-response` 0.1.0, `v01-free-undamped` 0.1.0), so that a run is reproducible only with the same V03 and V01.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)` for `v04-isolation`; `evaluate(inputs)` for the static `v04-mount-design`. Snapshot: topicId `V04`, modelId, modelVersion `0.1.0`, schemaVersion 1, conventionId `V-x-eq-v1`, solverConfig `{ "modelV01": "0.1.0", "modelV03": "0.1.0" }`: the versions of the models called. These seven fields are the whole record; `parametersSI` names the variant, and the phase convention `V-force-sine-lag-v1` (V03's) belongs to the model version.

Candidate consumers: none. V05 consumes nothing from V04 (VM1); V04 is a learning prerequisite of nothing in this part. V04 is not a model consumer of D07 either: D07's own row for V04 says "nothing as a model edge" (D07 2.7). P001 may cite D07 for where the force comes from; that is a learning link, not an edge (CX-12, CY-18).

### 2.7 Sampling, cursor, search and query policy

| Item | Policy |
|---|---|
| Query coordinate | Time t within one steady cycle, 0 ≤ t ≤ 2π/ω inclusive, with a rounding allowance of 10⁻¹² of the period at the end (5.5-F26); every displayed or exported value is an exact closed-form query (2.4). Playback repeats the cycle: the shown time is the playback time modulo 2π/ω |
| Running speed (as V03's VM5 answer) | Not a query coordinate. Each speed is a separate run; the curve is a list of runs |
| Transmissibility curve grid | r from 0 to 4 in steps of 0.005 (801 points), with r = 1, r = √2 and the largest-TR point (5) added: 803 points for the preset (v04:L55). The r = 0 point is the limit TR = 1, labelled as the limit, not a run. For c = 0 the point r = 1 is a gap (2.5). Joining with straight lines is display only: largest chord error 3.1 × 10⁻⁴ of the largest TR at ζ = 0.1 (v04:L55). Logarithmic view (More, VP3): 401 points equally spaced in log r from 0.1 to 10, with the same three points added (403 points), the joined line being straight in log r and in log TR; the joined line's largest error is 1.6 × 10⁻³ of TR at ζ = 0.1 and 6.3 × 10⁻³ at ζ = 0.05 (v04:L437, L438). The moving-support curves X/Y and Z/Y use the same grid |
| Learner's speed steps (A001) | 0 to 760 rev/min in steps of 10 rev/min (r up to 3.98 for the preset; v04:L52); each step is a committed case and adds one exact point to the drawn curve. The hold mark keeps the largest floor force among the learner's steps (VP6): on this grid 1020 N at 190 rev/min (1023.5 N), against the true largest 1024.6 N at 189 rev/min and 1020 N at resonance, 191 rev/min, which is not on the grid (v04:L47, L53; finding 5.5-F3). The first step with TR < 1 is 280 rev/min, isolation 12 % (v04:L50, L418). The true largest is shown in More and is never found by searching the learner's points |
| Largest TR | Closed form (5) only. A golden-section search on TR finds its height to 3.5 × 10⁻¹⁶ but its position only to 9.6 × 10⁻⁹, because TR is flat at its top; a bisection on the sign of the derivative agrees with (5) to 1.7 × 10⁻¹⁵ (v04:L389 to L392). The chapter's search prints the position to four places (ch:L191). Fixtures use (5) (finding 5.5-F9) |
| Mount design | Closed form (6) only. The reference script checks it by bisection on TR(r) over √2 < r ≤ 1000 (300 halvings), agreement 2.1 × 10⁻¹⁶ (v04:L393). No search runs in the application |
| Crossover | r = √2 exactly; the script's bisection agrees to 2.0 × 10⁻¹⁵ for ζ from 0.05 to 2 (v04:L388) |
| Cycle samples (A002, A003, More traces) | One cycle in 200 equal intervals, both ends included; cursor, metrics, tables, sentences, grading and export never interpolate |
| Cursor | Not a parameter (master S3). It follows playback; a new committed case keeps the cursor's fraction of the cycle |
| Export grid | The curve grid of this table plus the learner's points (curves); the cycle samples plus the cursor row (cycle traces); the grid is recorded in the export (E2) |

## 3. Teaching content and experiment design

### 3.0 Content blocks (Phase B, `draft/content.md`, content version 0.3)

The lesson manuscript holds every learner-facing block of this section, in learner language (master L2), each under a marker `<!-- block: ID kind: ... -->` whose ID is that of this section.

| Section | Block IDs in `draft/content.md` | Designed in |
|---|---|---|
| Overview | V04-OV1 (question, guess, prior link, outcomes), V04-SCOPE, V04-SYM | 3.1 |
| Concepts | V04-C1 to V04-C8 (each with a quick check) | 3.2 |
| Experiment | V04-A001, V04-A002, V04-A003 | 3.3 |
| Solved problems | V04-P001 to V04-P004 (worked), V04-P005 to V04-P008 (practice: hints, full solution, slip feedback) | 3.4 |
| Assessment | V04-P101 to V04-P108 (answer, hints, slip feedback, solution line) | 3.5, 3.6 |
| Recap | V04-RC1 | 3.7 |
| Figures | V04-FIG1 to V04-FIG8 (briefs in words and text alternatives; no image files) | 3.1 to 3.3, 4 |

Every number of the manuscript is printed by `reference/v04_reference.py`. The fixture data `draft/fixtures.json` is written by `reference/make_fixtures.py` from the reference output (5.1).

### 3.1 Overview (route `intro`)

- **Application and question.** The machine on four mounts above a workshop floor (1.3) and the driving question. Figure V04-FIG1 (original, procedural): the machine drawn vertically (VC3, VD-8) standing on one spring and one damper (the four mounts drawn as one, labelled "4 mounts, 40 kN/m in all"), the floor below; an arrow on the machine labelled "shaking force", an arrow under the mounts labelled "force on the floor"; the x axis upward with its zero at the rest position; labels "100 kg" and "40 kN/m".
- **Prerequisite refresher.** "In Forced vibration and resonance a force shook a mass on a spring, and the swing was largest near the natural frequency. Now the question is a different one: how much of the shaking reaches the floor?" Link to V03.
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 50 minutes" (VD-11).
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment stage, a cycle trace or a curve from the model in the same style (original, procedural).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| V04-C1 | Two paths to the floor | "The mounts pass the shaking to the floor in two ways: through the springs, which push harder the further the machine moves, and through the dampers, which push harder the faster it moves. The two pushes are a quarter of a cycle apart. At 600 rev/min the springs pass 22.5 N and the dampers 14.1 N, and together the floor feels 26.6 N, not 36.6 N. The mounts also carry the machine's weight, 981 N, all the time; the shaking part rides on top of it." (v04:L8, L417, L447) | V04-FIG2: spring force, damper force and floor force against time over one cycle | M-e | "If the springs pass 22.5 N and the dampers 14.1 N, does the floor feel 36.6 N?" |
| V04-C2 | Transmissibility | "Transmissibility TR = FT/F0 is the share of the shaking force that reaches the floor. TR = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²), with r = ω/ωn and ζ as in Forced vibration and resonance. At 600 rev/min TR = 0.133: the floor feels 26.6 N of the machine's 200 N." (ch:L175) | V04-FIG3: the preset's TR curve (VP3) with the lines TR = 1 and r = √2 and the shaded region "isolation" | — | "What value of TR would mean the mounts change nothing?" |
| V04-C3 | Three regions | "Running slowly, the floor feels a little more than the shaking force: 1.33 times at half the natural frequency. Near the natural frequency it feels much more: 5.10 times, about 1020 N, at 191 rev/min, while the machine swings 25.0 mm. Only above 1.41 times the natural frequency, 270 rev/min, does it feel less, and less still the faster the machine runs. With no damper at all, running exactly at the natural frequency, there is no steady force: it keeps growing." (ch:L172, L178, L182) | V04-FIG3 with the three regions labelled | M-a | "A machine on soft mounts runs exactly at its natural frequency on them. Does the floor feel less than the shaking force?" |
| V04-C4 | Why every curve crosses at √2 | "At r = √2 the term (1 − r²)² equals 1, so the top and the bottom of TR are the same whatever the damping: TR = 1 exactly. Every curve, with any damper or none, passes through that one point." (ch:L185 to L190) | V04-FIG4: curves for ζ = 0, 0.1, 0.2 and 0.5 through (√2, 1) (ch:L179 to L184) | M-a, M-b | "With a much heavier damper, will the curve still pass through TR = 1 at 1.41 times the natural frequency?" |
| V04-C5 | The price of damping | "Below 1.41 times the natural frequency more damping passes less force; above it, more damping passes more. The heavier damper cuts the force at 191 rev/min from about 1020 N to 283 N, and raises it at 600 rev/min from 26.6 N to 70.1 N. So damping helps while the machine runs up through resonance and costs a little at its running speed." Side note (Idealised, VE2): "These are steady values. If a machine is run up quickly, it passes through resonance before the swing has time to build up fully, and the floor feels less than the steady value. Run up slowly, or left near resonance, the floor can feel the full steady value." (ch:L193, L194) | V04-FIG5: the curves for ζ = 0.1 and 0.5 with the two speeds marked | M-b | "Above 1.41 times the natural frequency, does a heavier damper pass more force or less?" |
| V04-C6 | Choosing mounts | "To isolate, the machine must run well above its natural frequency on the mounts, so the mounts must be soft. With damping neglected, and r above 1, TR = 1/(r² − 1), so a required TR needs r = √(1 + 1/TR); then ωn = ω/r and k = m ωn². The weight squeezes softer mounts further: δst = g/ωn². At 600 rev/min the short form gives 136 N for stiff mounts of 160 kN/m and 13.5 N for soft mounts of 25 kN/m; with dampers of 400 N·s/m the true values are 137 N and 19.1 N. The weight squeezes the soft mounts 39.2 mm." Side note: "Damping makes the mounts pass a little more than the short form says when it is light, and much more when it is heavier and the machine is far above resonance. For TR = 0.1 with ζ = 0.05 the true TR is 0.105; the soft mounts (ζ = 0.126) pass 19.1 N, not 13.5 N." (short-form values: v04:L458, L459) (ch:L196, L198, L202) | V04-FIG6: static deflection against isolation for the three mounts of A003 | M-c | "A machine runs well above its natural frequency on its mounts. If the mounts are made a little stiffer, will they pass more shaking to the floor or less?" |
| V04-C7 | The other way round: a moving floor | "Now the floor moves, Y sin ωt, and an instrument on mounts should stay still. The same TR gives the instrument's motion: X/Y = TR. A 2 kg instrument on mounts of 800 N/m and 16 N·s/m (ωn = 20 rad/s, ζ = 0.200), on a bench that moves 2 mm at 50 rad/s, moves only 0.529 mm." (ch:L206) | V04-FIG7: the instrument on its mounts on a moving bench, with y and x marked | — | "If the bench shakes slowly, will the instrument move less than the bench?" |
| V04-C8 | The stretch of the mount is a separate question | "The mount stretches by z = x − y, and Z/Y = r² × MF, a different curve. At 50 rad/s it is 1.17: the mount stretches 2.34 mm, more than the bench moves, while the instrument hardly moves. It is not 2 − 0.529 = 1.47 mm, because the instrument and the bench are not in step. Far above resonance Z/Y tends to 1, not 0: the instrument stays still and the bench moves under it." (ch:L206, L208; v04:L116) | V04-FIG8: X/Y and Z/Y against r for ζ = 0.2 (v04:L118) | M-d | "The instrument hardly moves. Does its mount hardly stretch?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision VD-2). At most three activities (VN1). Controls: Play, Reset this, one activity action, More, Next (five at most, X1, V2). The stage shows the machine drawn vertically on its mounts with two force arrows (CX-11), the shaking force on the machine and the force on the floor under the mounts, and, in A001, beside it one transmissibility curve that the learner builds point by point (plot-first, master U2): the VN5 exception, nothing more on entry. A002 and A003 are simulation-first: the machine runs in steady motion, slowed, with its arrows, and the curve is in More. On entry at most the two figures "100 kg" and "40 kN/m". No Plant visit (VN4, VD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (V04-A001) | Run the machine up | "Raise the machine's speed and watch the force on the floor." | The speed control: a slider from 0 to 760 rev/min in steps of 10 rev/min, the arrow keys, or − and + buttons (X9); each step shows the steady running and adds a point (TR) to the curve; the hold mark "largest so far" for the floor force (VP6) | The sentence of 2.5 for the current step, for example at 190 rev/min: "The mounts make it worse: the floor feels about 1020 N, 5.12 times the shaking force." and at 600 rev/min: "The floor feels 26.6 N of the machine's 200 N shaking force: isolation of 87 %." (v04:L47, L51) | The curve on the grid of 2.7 with TR = 1 and r = √2 marked (VP3); "Isolation begins above 270 rev/min." (ch:L172); the true largest "about 1020 N at 189 rev/min" and resonance "191 rev/min" (v04:L53); the table below; the logarithmic view; steady values only (VE2); **a moving floor**: the instrument of C7 (2 kg, 800 N/m, 16 N·s/m, ζ 0.200) on a bench moving 2 mm, with the what-if speeds 10, 20, 50 rad/s and the curves X/Y and Z/Y (LO4; finding 5.5-F4) |
| 2 (V04-A002) | Add damping | "Fit the heavier damper and compare the two speeds." | What-if choice: light damper (400 N·s/m, ζ 0.10), heavy damper (2000 N·s/m, ζ 0.50); two speed buttons, "191 rev/min (resonance)" and "600 rev/min"; Play | After both dampers at both speeds: "The heavier damper cuts the force at 191 rev/min from about 1020 N to 283 N, and raises it at 600 rev/min from 26.6 N to 70.1 N." (ch:L193, L194) | Both curves on the fixed axes, crossing at r = √2; the spring and damper parts at 600 rev/min: light 22.5 N and 14.1 N, heavy 21.3 N and 66.8 N (v04:L64, L73); force arrows and the cycle trace of F, f_T; the lag of the floor force, 143.8° (light) and 88.2° (heavy) (v04:L65, L74) |
| 3 (V04-A003) | Choose the mounts | "Pick the mounts that keep the floor force under 20 N at 600 rev/min." | What-if choice: stiff (160 kN/m), medium (40 kN/m), soft (25 kN/m), each with dampers of 400 N·s/m; Play | Soft: "The soft mounts pass 19.1 N, and the weight of the machine squeezes them 39.2 mm." Stiff: "These mounts pass 137 N: the machine runs too close to their own frequency, 382 rev/min." Medium: "These mounts pass 26.6 N, not yet under 20 N." (ch:L196 to L198) | The table below (ch:L195 to L198); static deflection against isolation (V04-FIG6); the short form r = √(1 + 1/TR) with its error (ch:L199 to L203) |

Preset table for A001 More (m = 100 kg, k = 40 000 N/m, c = 400 N·s/m, ζ = 0.100, ωn = 20.0 rad/s = 191 rev/min, F0 = 200 N; v04:L13, L18, L46 to L52):

| Speed (rev/min) | r | TR | Floor force FT | Machine swing X | Region |
|---|---|---|---|---|---|
| 180 | 0.942 | 4.64 | 929 N | 22.8 mm | worse |
| 190 | 0.995 | 5.12 | 1020 N | 25.1 mm | worse |
| 191 (r = 1, not on the grid) | 1 | 5.10 | 1020 N | 25.0 mm | worse |
| 200 | 1.05 | 4.43 | 886 N | 21.7 mm | worse |
| 270 | 1.41 | 1.00 | 200 N | 4.82 mm | worse (TR 1.0013) |
| 270.1 (r = √2, not on the grid) | 1.41 | 1.00 | 200 N | 4.81 mm | crossover |
| 280 | 1.47 | 0.879 | 176 N | 4.22 mm | isolation 12 % |
| 600 | 3.14 | 0.133 | 26.6 N | 0.562 mm | isolation 87 % |
| 760 | 3.98 | 0.0860 | 17.2 N | 0.337 mm | isolation 91 % |

A001 More, a moving floor (instrument of C7, bench 2 mm; v04:L119 to L129):

| Bench speed | r | X/Y | Instrument X | Z/Y | Mount stretch Z | Sentence |
|---|---|---|---|---|---|---|
| 10 rad/s (1.59 Hz) | 0.5 | 1.31 | 2.63 mm | 0.322 | 0.644 mm | "Shaken slowly, the instrument moves 2.63 mm, a little more than the bench, and the mounts stretch only 0.644 mm." |
| 20 rad/s (3.18 Hz) | 1 | 2.69 | 5.39 mm | 2.50 | 5.00 mm | "At its natural frequency the instrument moves 5.39 mm, 2.69 times the bench, and the mounts stretch 5.00 mm." |
| 50 rad/s (7.96 Hz) | 2.5 | 0.265 | 0.529 mm | 1.17 | 2.34 mm | "The instrument moves only 0.529 mm while the bench moves 2 mm, but the mounts stretch 2.34 mm." |

A003 table (dampers 400 N·s/m; ch:L195 to L198; v04:L77 to L89):

| Mounts | ωn | ζ | r at 600 rev/min | TR | Floor force | Isolation | δst |
|---|---|---|---|---|---|---|---|
| Stiff, 160 kN/m | 40.0 rad/s (382 rev/min) | 0.0500 | 1.57 | 0.686 | 137 N | 31 % | 6.13 mm |
| Medium, 40 kN/m (preset) | 20.0 rad/s (191 rev/min) | 0.100 | 3.14 | 0.133 | 26.6 N | 87 % | 24.5 mm |
| Soft, 25 kN/m | 15.8 rad/s (151 rev/min) | 0.126 | 3.97 | 0.0956 | 19.1 N | 90 % | 39.2 mm |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| V04-A001 | LO1 (main), LO2, LO4 (More) | 0 rev/min, the machine at rest on its mounts; empty curve axes r 0 to 4 (0 to 764 rev/min on the second row; v04:L448), TR 0 to 6, the lines TR = 1 and r = √2 and the shaded isolation region (VP3) | Explored after the speed has passed 600 rev/min, so that all three regions lie behind; no score (X7) | The sentence for the current step; at 0 rev/min "The machine is not running yet: raise the speed." | P001, P005, P101, P102; the moving floor: P004, P008, P107, P108 |
| V04-A002 | LO2 (main) | Light damper, 191 rev/min, paused; the floor-force arrow on a printed scale of ±1250 N (1020 N is 82 % of it; v04:L449) | Explored after both dampers have been played at both speeds | The sentence for each choice: light at 191 rev/min "About 1020 N, 5.10 times the shaking force"; heavy at 191 rev/min "283 N, 1.41 times"; light at 600 rev/min "26.6 N, isolation of 87 %"; heavy at 600 rev/min "70.1 N, isolation of 65 %" (v04:L60, L64, L68, L73) | P002, P006, P103, P104 |
| V04-A003 | LO3 (main) | Medium mounts, 600 rev/min, paused; arrows on a printed scale of ±250 N (the stiff mounts' 137 N is 55 % of it; v04:L449) | Explored after all three mounts have been played | The sentence for each choice | P003, P007, P105, P106 |

Handle details. The speed slider moves in steps of 10 rev/min; each change is a committed case and the stage shows the steady running at once (labelled "steady running": the run-up in time is not modelled, VE2). Points are added to the curve only for speeds the learner has visited; the curve is never completed for them. The machine's motion is drawn on one fixed scale per activity, set so that the activity's largest swing uses 80 % of the room the drawing allows (A001: 25.1 mm at 190 rev/min); a swing of 0.562 mm is then barely visible, which is the lesson, and the force arrows carry the numbers `[New]`. The guess, where offered, is a choice before Play, never marked (X5): A001 "the floor feels less than 200 N at every speed / only above some speed / at no speed", A002 "the heavier damper passes less force at both speeds / at one / at neither", A003 "stiff / medium / soft".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Transmissibility, the force on the floor and the isolation, from m, k, c, F0 and the speed | P001 | P005 |
| M2 Do the mounts help, and does damping help, at a given speed | P002 | P006 |
| M3 Choosing the mounts: stiffness and static deflection for a required isolation | P003 | P007 |
| M4 A moving support: the motion of the mass and the stretch of the mount | P004 | P008 |

Mapping to the chapter plan's case names: P001 = plan V04-W1, P003 = V04-W2, P004 = V04-W3, P005 = V04-P1, P006 = V04-P2, P008 = V04-P3. P002 and P007 are new in this file (finding 5.5-F12). All are `[New]` cases: source disposition **replaced**. Difficulty: P001, P002, P004 introductory; the rest intermediate. Presentation, hints, Check and reveal as V03 3.4 (master U8). Each case opens the matching case in the Experiment where the stage can show it. Answers are checked with the rule of 3.6. "Up and down" is along x; every speed is steady.

**V04-P001 (worked; M1).** A machine of 200 kg stands on mounts of total stiffness 320 kN/m and total damping 800 N·s/m. It runs at 1500 rev/min and has an out-of-balance of 0.02 kg·m (a small mass times its distance from the axis). Find the shaking force, the transmissibility and the force on the floor.
1. ω = 1500 × 2π/60 = 157.1 rad/s (25.0 Hz).
2. The shaking force of an out-of-balance (mᵤe: a small mass mᵤ at a distance e from the axis, 0.02 kg·m) is mᵤe ω² = 0.02 × 157.1² = 493 N. (Where this force comes from is taught with balancing; here it only gives the size of F0.)
3. ωn = √(320 000/200) = 40.0 rad/s; cc = 2√(k m) = 16 000 N·s/m; ζ = 800/16 000 = 0.0500; r = 157.1/40.0 = 3.93, above √2, so the mounts isolate.
4. 2ζr = 0.393; 1 − r² = −14.42; TR = √(1 + 0.393²)/√(14.42² + 0.393²) = 1.074/14.43 = 0.0745.
5. FT = TR × F0 = 0.0745 × 493 = 36.7 N; isolation (1 − 0.0745) × 100 = 93 %.
6. The machine itself: X0 = F0/k = 1.54 mm, MF = 1/14.43 = 0.0693, so it swings 0.107 mm.
Answers: 493 N; 0.0745; 36.7 N, isolation 93 %; the machine swings 0.107 mm (ch:L210 to L213; v04:L133 to L138, steps L444). Wrong route shown: the spring force alone, k X = 34.2 N, leaves out the dampers (v04:L139). In More: the floor force lags the shaking force by 157.0° (v04:L137).

**V04-P002 (worked, new; M2).** The machine of the Experiment (100 kg on 40 kN/m) has a shaking force of 200 N. Do its mounts help at 150 rev/min, at 1.41 times its natural speed, and at 600 rev/min, first with the light damper (400 N·s/m) and then with the heavy one (2000 N·s/m)?
1. ωn = √(40 000/100) = 20.0 rad/s = 191 rev/min; √2 × 191 = 270 rev/min.
2. At 150 rev/min r = 0.785, below √2: the mounts make it worse. Light damper (ζ 0.100): TR = 2.44, 489 N. Heavy damper (ζ 0.500): TR = 1.46, 291 N. Here the heavy damper helps.
3. At 270 rev/min r = √2: TR = 1.00 with either damper; the floor feels the whole 200 N.
4. At 600 rev/min r = 3.14, above √2: light TR = 0.133, 26.6 N, isolation 87 %; heavy TR = 0.350, 70.1 N, isolation 65 %. Here the heavy damper hurts.
Answers (v04:L140 to L146): worse at 150 rev/min (489 N and 291 N); no change at 270 rev/min (200 N); better at 600 rev/min (26.6 N and 70.1 N). Interpretation: whether the mounts help, and whether damping helps, depends only on which side of 1.41 ωn the machine runs.

**V04-P003 (worked; M3).** A machine of 80 kg runs at 1500 rev/min. No more than one tenth of its shaking force may reach the floor. Neglecting damping, find the total mount stiffness and the static deflection. Then check with ζ = 0.05.
1. ω = 157.1 rad/s; TR = 0.1.
2. Damping neglected: TR = 1/(r² − 1), so r² = 1 + 1/TR = 11 and r = √11 = 3.32.
3. ωn = ω/r = 157.1/3.317 = 47.4 rad/s (7.54 Hz).
4. k = m ωn² = 80 × 47.36² = 179 kN/m (179 447 N/m).
5. δst = g/ωn² = 9.807/47.36² = 4.37 mm, the same as m g/k.
6. Check with ζ = 0.05 (dampers c = 0.05 × 2√(k m) = 379 N·s/m): 2ζr = 0.332; TR = √(1 + 0.110)/√(10.0² + 0.110) = 0.105, a little over the target: isolation 89 %, not 90 %.
Answers: 179 kN/m; 4.37 mm; with ζ = 0.05, TR = 0.105 (ch:L214 to L219; v04:L147 to L153). In More, exact with ζ = 0.05 (equation (6)): r = 3.40, k = 171 kN/m, δst = 4.59 mm (v04:L148; steps L445). Wrong routes shown: r = √(1/TR) gives 197 kN/m; r = 1/TR gives 19.7 kN/m (v04:L154).

**V04-P004 (worked; M4).** An instrument of 2 kg stands on mounts with k = 800 N/m and c = 16 N·s/m. Its bench moves up and down 2 mm at 50 rad/s. Find the motion of the instrument and the stretch of the mounts.
1. ωn = √(800/2) = 20.0 rad/s; cc = 80 N·s/m; ζ = 0.200; r = 2.50.
2. 2ζr = 1.00; 1 − r² = −5.25; √(5.25² + 1.00²) = 5.34.
3. X/Y = √(1 + 1.00²)/5.34 = 0.265, so X = 0.265 × 2 = 0.529 mm.
4. Z/Y = r²/5.34 = 6.25/5.34 = 1.17, so Z = 2.34 mm, more than the bench moves.
5. The force in the mounts is m ω² X = 2 × 50² × 0.000529 = 2.65 N.
Answers: 0.529 mm; 2.34 mm; 2.65 N (ch:L204 to L207; v04:L114 to L117, steps L446). Wrong route shown: Z = 2 − 0.529 = 1.47 mm (v04:L116) subtracts sizes of two motions that are not in step: the instrument lags the bench by 124° and the stretch lags it by 169° (v04:L406).

**V04-P005 (practice; M1).** A machine of 50 kg on mounts with k = 180 kN/m and c = 600 N·s/m runs at 1440 rev/min with a shaking force of 300 N. Find TR, the force on the floor and the isolation.
Hints: (1) "Turn rev/min into rad/s: ω = 1440 × 2π/60." (2) "r is above √2, so the mounts isolate; use the TR formula, not MF."
Solution: ω = 151 rad/s (24.0 Hz); ωn = 60.0 rad/s; cc = 6000 N·s/m; ζ = 0.100; r = 2.51; TR = 0.210; FT = 62.9 N; isolation 79 %; the machine swings 0.312 mm (ch:L220 to L222; v04:L158 to L162). Slip: k X = 56.2 N, the spring part only (v04:L160).

**V04-P006 (practice; M2).** The same machine is run at 720 rev/min, with the same 300 N. Do the mounts help?
Hints: (1) "Find 1.41 ωn in rev/min and compare." (2) "Below that speed TR is more than 1."
Solution: ω = 75.4 rad/s; r = 1.26, below √2 (√2 ωn = 84.9 rad/s, 810 rev/min); TR = 1.63; FT = 490 N. The mounts make it worse: the floor feels 1.63 times the shaking force, and the machine swings 2.64 mm (ch:L223 to L225; v04:L163 to L167, L431).

**V04-P007 (practice, new; M3).** A machine of 120 kg runs at 960 rev/min and needs 85 % isolation. Neglecting damping, find the total mount stiffness and the static deflection. What isolation do you get if those mounts have ζ = 0.08?
Hints: (1) "85 % isolation means TR = 0.15." (2) "r = √(1 + 1/TR); then ωn = ω/r and k = m ωn²."
Solution: ω = 101 rad/s; r = 2.77; ωn = 36.3 rad/s; k = 158 kN/m (158 188 N/m); δst = 7.44 mm. With ζ = 0.08: TR = 0.164, isolation 84 %, just short. In More, exact for 85 % with ζ = 0.08: r = 2.89, k = 146 kN/m, δst = 8.08 mm (v04:L168 to L170).

**V04-P008 (practice; M4).** An instrument of 5 kg on mounts with k = 4500 N/m and c = 60 N·s/m stands on a floor that moves 1.5 mm at 12 Hz. Find the motion of the instrument and the stretch of the mounts.
Hints: (1) "12 Hz is 75.4 rad/s." (2) "X/Y is TR; Z/Y = r² × MF."
Solution: ω = 75.4 rad/s; ωn = 30.0 rad/s; ζ = 0.200; r = 2.51; X/Y = 0.262, X = 0.393 mm; Z/Y = 1.17, Z = 1.75 mm; force in the mounts 11.2 N (ch:L226 to L228; v04:L171 to L174). Slip: 1.5 − 0.393 = 1.11 mm (v04:L173).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator; FV-8). No item depends on the current Experiment case. Answers are computed by `reference/v04_reference.py`; wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| V04-P101 | LO1 | "A machine of 150 kg on mounts of 600 kN/m with dampers of 1200 N·s/m runs at 1800 rev/min with a shaking force of 400 N. Find TR, the force on the floor and the isolation." | TR = 0.135; FT = 54.2 N; isolation 86 % (ω 188 rad/s, ωn 63.2 rad/s, ζ 0.0632, r 2.98) (v04:L177 to L181) | (1) "r = ω/ωn and ζ = c/(2√(k m))." (2) "TR = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²)." | If 50.7 N: "That is the spring part only: the floor feels the damper part too." If 14 %: "That is TR as a percentage; isolation is 1 − TR, here 86 %." (v04:L182) |
| V04-P102 | LO1 | "A machine of 60 kg on mounts of 96 kN/m with dampers of 480 N·s/m is shaken by 250 N at 15 Hz. Find TR and the force on the floor." | TR = 0.242; FT = 60.4 N (isolation 76 %; ω 94.2 rad/s, ωn 40.0, ζ 0.100, r 2.36) (v04:L183 to L187) | (1) "Turn 15 Hz into rad/s first." (2) "Then r = ω/ωn." | If 291 N or TR 1.16: "15 Hz is 94.2 rad/s, not 15 rad/s." (v04:L188) |
| V04-P103 | LO2 | "A machine of 40 kg on mounts of 36 kN/m with dampers of 240 N·s/m can run at 180, 300, 420 or 900 rev/min. At which speeds do the mounts reduce the force on the floor?" | 420 and 900 rev/min only (TR 0.879 and 0.133); at 180 and 300 rev/min they make it worse (TR 1.63 and 4.43). The crossover is 405 rev/min (ωn 30.0 rad/s = 286 rev/min) (v04:L189 to L194, L432) | (1) "Find the natural speed and multiply by 1.41." (2) "The mounts help only above that speed." | If 300 rev/min is chosen: "300 rev/min is just above the natural speed, 286 rev/min, where the floor feels 4.43 times the force. The mounts help only above 1.41 times it, 405 rev/min." |
| V04-P104 | LO2 | "The same machine can have mounts with ζ = 0.05 or ζ = 0.3. Which passes less force at r = 3? Which passes less at r = 1?" | At r = 3 the lighter damping (TR 0.130 against 0.251); at r = 1 the heavier (1.94 against 10.0) (v04:L195 to L197) | (1) "Compare r with √2." (2) "Above √2 more damping passes more force." | If the heavier at r = 3: "Above 1.41 times the natural frequency more damping passes more force: 0.251 against 0.130." |
| V04-P105 | LO3 | "A machine of 250 kg runs at 1200 rev/min and needs 90 % isolation. Neglecting damping, find the total mount stiffness and the static deflection." | k = 359 kN/m (358 895 N/m); δst = 6.83 mm (ω 126 rad/s, r 3.32, ωn 37.9 rad/s) (v04:L198) | (1) "90 % isolation means TR = 0.1; r = √(1 + 1/TR)." (2) "ωn = ω/r; k = m ωn²; δst = g/ωn²." | If 395 kN/m: "r = √(1 + 1/TR), not √(1/TR)." If 1870 kN/m: "TR is the share that gets through, 0.1, not the 0.9 that is stopped." (v04:L199) |
| V04-P106 | LO3 | "A machine sinks 5 mm when it is set on its mounts. It runs at 1000 rev/min. Neglecting damping, what isolation do the mounts give?" | 78 % (ωn = √(g/δst) = 44.3 rad/s, r 2.36, TR 0.218) (v04:L200) | (1) "ωn = √(g/δst), with δst in metres." (2) "TR = 1/(r² − 1); isolation = (1 − TR) × 100 %." | If 98 %: "ωn = √(g/δst): the g, 9.81 m/s², was left out." (v04:L433). If the answer uses ζ = 0.1 anyway, 76 % is shown as a check, not accepted (v04:L201) |
| V04-P107 | LO4 | "An instrument of 3 kg on mounts with k = 2700 N/m and c = 36 N·s/m stands on a bench that moves 1 mm at 20 Hz. Find the motion of the instrument and the stretch of the mounts. Which one sets the gap needed between the instrument and the bench?" | X = 0.117 mm; Z = 1.06 mm; the gap is set by the stretch Z (ω 126 rad/s, ωn 30.0, ζ 0.200, r 4.19, X/Y 0.117, Z/Y 1.06) (v04:L202 to L204) | (1) "X/Y = TR." (2) "Z/Y = r² × MF; the gap between the instrument and the bench changes by z." | If Z = 0.883 mm: "The bench and the instrument are not in step: use Z/Y = r² × MF, not 1 − X/Y." (v04:L204) |
| V04-P108 | LO4 | "An instrument of 1.5 kg on mounts with k = 600 N/m and c = 12 N·s/m stands on a floor that moves 3 mm at 15 rad/s. Find the motion of the instrument and the stretch of the mounts." | X = 5.90 mm; Z = 3.18 mm (ωn 20.0 rad/s, ζ 0.200, r 0.750, X/Y 1.97, Z/Y 1.06): below √2 the instrument moves more than the floor (v04:L206 to L208) | (1) "r is below √2: will X be more or less than Y?" (2) "X/Y = TR; Z/Y = r² × MF." | If Z = 2.90 mm: "X and Y are not in step: Z/Y = r² × MF." (v04:L208) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), in the unit printed beside the field. Proposed values `[New]`, pending FV-8: rtol = 0.01 for every quantity, and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| angular frequency | 0.01 rad/s | force | 0.05 N |
| frequency in Hz | 0.001 Hz | displacement, swing, stretch, static deflection | 0.001 mm |
| speed in rev/min | 0.1 rev/min | transmissibility, X/Y, Z/Y | 0.0005 |
| damping ratio ζ | 0.0005 | isolation | 0.5 percentage points |
| frequency ratio r | 0.001 | stiffness | 1 N/m |
| lag | 0.5° | damping coefficient | 0.01 N·s/m |

Choices (P103 speeds, P104 and the P107 "which one") are marked exactly. **Short forms:** where an item says "neglecting damping" (P003, P007, P105, P106) the short form is the expected answer, and an answer that uses damping is shown as a check and not accepted; elsewhere the exact TR is expected (FV-8). The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (draft, the plan's wording kept): "Mounts keep a machine's shaking from the floor only when it runs faster than 1.41 times the natural frequency of the machine on its mounts. Softer mounts isolate better and let the machine sink further; damping helps through resonance and costs a little at running speed."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Transmissibility | TR = FT/F0 = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²) | steady running |
| Force on the floor | FT = X √(k² + (cω)²), not k X | steady running |
| Crossover | TR = 1 at r = √2, for every ζ | |
| Isolation | (1 − TR) × 100 % | r > √2 only |
| Choosing mounts | TR = 1/(r² − 1), r = √(1 + 1/TR); ωn = ω/r; k = m ωn²; δst = g/ωn² | damping neglected (short form) |
| Moving support | X/Y = TR; Z/Y = r² × MF | support moving Y sin ωt |

- **Limitations** (VE2, VE3): a shaking force of fixed size at every speed (a real out-of-balance force grows with the square of the speed; P001); steady running only: the force while the machine runs up through resonance is not computed, and a quick run-up reaches less than the steady value, a slow one need not; linear mounts and a rigid floor; one direction of motion. No statement about comfort, noise, wear or safety.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Two-DOF vibration (V05), linked by title with its true status.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); V03 4 is the pattern and only differences follow.

| Item | Specification |
|---|---|
| Layout and priority | A001: transmissibility curve right (plot-first, master U2), machine on its mounts left on desktop; mobile order curve, machine, instruction, observation, speed control, More. A002, A003: machine stage with its two arrows, then instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): numbers, equations, tables, the second damper's curve, the logarithmic view, the moving floor, the cycle trace of F and f_T, the spring and damper parts, playback rate |
| Parameter schema | No numeric entry in the Experiment. A001: the speed control (0 to 760 rev/min in steps of 10 rev/min) and, in More, the moving-floor speeds 10, 20, 50 rad/s; A002: damper and speed choices; A003: three mounts. Every choice is a committed case; the hidden effective values (variant, m, k, c, F0 or Y, ω) are listed in More and exported |
| Diagram | The machine drawn vertically as a block on one spring and one damper (the four mounts drawn as one) on a hatched floor; the shaking-force arrow on the block and the floor-force arrow under the mounts (CX-11), lengths proportional to F(t) and f_T(t) on one printed scale per activity (A001 and A002 ±1250 N, A003 ±250 N); the block's position from `query(t)` at the playback time, on the fixed drawing scale of 3.3; the static squeeze δst shown in A003 as the machine sitting lower on softer mounts. The moving floor (More): the instrument on its mounts on a bench whose position is y(t). The renderer computes nothing (master U7, A3). Text alternative: "Running at 600 rev/min. Shaking force 200 N upward; force on the floor 21.4 N downward; machine 0.561 mm below its rest position." (values at the cursor; here the instant at which the shaking force is largest upward, v04:L454, L455) |
| Visualization policy (U7) | `2d-only` on the one experiential surface: the motion is along one line and every objective is a force, a ratio, a stiffness or a displacement, which a flat drawing, a curve and a cycle trace show fully. No 3D dependency or asset |
| Transmissibility curve (VP3, VP5, VP6) | x: r, linear, 0 to 4, second row in rev/min for the preset (0 to 764 rev/min; v04:L448); y: TR, linear, 0 to 6; the lines TR = 1 and r = √2 always drawn and labelled; the region r > √2 below TR = 1 shaded and named "isolation"; a curve above 6 (ζ below 0.0848; v04:L40) is cut at the top with a mark giving its largest value; the gap at r = 1 for c = 0; the learner's points joined only between visited speeds; the hold mark "largest so far"; the full curve of 2.7 in More; the logarithmic view in More (TR 0.01 to 10, r 0.1 to 10); other dampers one at a time on request. Accessible alternative: the tables of 3.3 and the learner's points as a table (VP8) |
| Cycle trace (More) | F and f_T (N) against t over one cycle on one printed scale; the spring and damper parts dashed. Moving floor: y, x and z (mm) against t on one scale. Accessible alternative: the trace table at the sample grid, units in headers |
| Playback | Slow-motion factor 10 with the badge "Slowed 10 times" (VP7): one cycle at 600 rev/min lasts 0.1 s and is shown in 1 s; at resonance 0.314 s, shown in 3.14 s (v04:L434, L435; `[New]`, not measured); rates 10, 40 and 1 ("Real speed") in More |
| Construction | Not applicable: no graphical construction method (L3) |
| Compare, feedback, saved observation | A002 and A003 compare immutable runs, the changed choice named (U5); A001 keeps the learner's points as one growing set, reset by Reset this. Observation saving as V03 4 |
| Invalid and recovery | The sentences of 2.5; Reset this restores the activity's starting state; no free entry, so an invalid draft can only arrive in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "V04"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `variant`; `conventionId` "V-x-eq-v1"; `phaseConventionId`; `parametersSI` (every key of 2.2 for the variant, including hidden effective values); `solverConfig` `{ "modelV01": "0.1.0", "modelV03": "0.1.0" }`; `assumptions`; `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.4 that applies, as a Numeric with its status, and an `applicability` list naming each omitted quantity with its reason sentence, including `v03.no-steady-swing` and the isolation percentage below the crossover); `sampling` (cycle traces: coordinate "t", unit "s", start 0, end 2π/ω, intervals, endpoints included, step; curves: coordinate "r", the grid of 2.7 and the learner's points); `cursor`; `observation` (learner text, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`. A mount design is saved as its own record with `modelId` "v04-mount-design".

**CSV.** Transmissibility curve: `row,speed_rev_per_min,w_rad_per_s,r,tr,floor_force_N,isolation_percent,region,status,reason`, with the gap row of the no-steady-swing state carrying its reason and empty value cells, and empty isolation cells below the crossover. Moving-floor curve: `row,w_rad_per_s,r,x_over_y,z_over_y,status,reason`. Cycle traces: `row,t_s,force_N,x_m,floor_force_N,spring_force_N,damper_force_N,status,reason` (`force`) and `row,t_s,y_m,x_m,z_m,mount_force_N,status,reason` (`base`). Mount design: `row,m_kg,w_rad_per_s,required_tr,design_zeta,r,wn_rad_per_s,k_N_per_m,static_deflection_m,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed.

**Print record:** objective, inputs, the stage drawing and the curve at the cursor, the learner's observation, results (r, ζ, TR, FT, isolation or force multiple, X, δst; for the moving floor X/Y, X, Z/Y, Z), assumptions, conclusion.

**Import:** re-validate and re-solve under the current models and the recorded V03 and V01 versions; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in v04 output; the chapter output prints 4 to 12 significant figures and is cited where it holds the number. **Model tolerance** (master S4 form, VM4): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: ωn for frequencies, F0 for forces (`force`), m ω² Y for the mount force, Y for displacements in `base` and the larger of X and X0 in `force`, k for stiffness, δst for static deflection, 1 for TR, MF, r, ζ and the ratios, π rad for lags. All inputs SI; mm, rev/min and degrees only for reading. **No fixture is taken from a search on a flat maximum** (2.7), and **no fixture is an ill-conditioned value next to the singular point** (F35).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| V04-F0 | Starter hand-check: ζ = 0, r = 2; crossover for ζ = 0 and 0.3 | TR = 0.333333333333333 (1/3); TR = 1 at r = 1.4142135623731 (√2) for both | ch:L319, L320; v04:L224 | Starter check kept as a fixture; executed 22 December 2026, correct |
| V04-F1 | `force` preset m = 100, k = 40000, c = 400, F0 = 200, ω = 62.8318530717959 (600 rev/min) | ωn = 20; cc = 4000; ζ = 0.1; r = 3.14159265358979; MF = 0.112462770625876; X = 0.000562313853129381; φ = 175.947963382649°; TR = 0.132819635594022; FT = 26.5639271188045; isolation 86.7180364405978 %; spring part 22.4925541251752; damper part 14.1324885600243; ψ = 143.806055747307°; δst = 0.024516625; region `isolating` | ch:L172 to L175; v04:L5 to L10 | Nominal force case |
| V04-F2 | Preset at ω = 20 (r = 1) | MF = 5; X = 0.025; φ = 90°; TR = 5.09901951359279; FT = 1019.80390271856; spring part 1000; damper part 200; ψ = 78.6900675259798°; region `below-crossover`; force multiple 5.09901951359279; isolation not applicable | ch:L176 to L178; v04:L11 to L15 | Resonance, damped |
| V04-F3 | Preset at ω = 28.2842712474619 (r = √2); speeds | TR = 1 (within tolerance); FT = 200; X = 0.00481125224324688; region `crossover`; isolation not applicable; resonance 190.985931710274 rev/min; crossover 270.094894847132 rev/min | ch:L172; v04:L5, L16 to L19 | The crossover region |
| V04-F4 | TR at r = 0.5, 1, √2, 2, 2.5, 3, π, 4 for ζ = 0, 0.1, 0.2, 0.5 | ζ = 0: 1.33333333333333, `singular` (`v03.no-steady-swing`), 1, 0.333333333333333, 0.19047619047619, 0.125, 0.112744599959518, 0.0666666666666667; ζ = 0.1: 1.32822894853937, 5.09901951359279, 1, 0.355861707107063, 0.211999576001272, 0.145365530138313, 0.132819635594022, 0.0852538260462372; ζ = 0.2: 1.31382688313117, 2.69258240356725, 1, 0.412461490721014, 0.264616480662249, 0.193095995737048, 0.179274002672813, 0.12507687915325; ζ = 0.5: 1.24034734589208, 1.4142135623731, 1, 0.620173672946042, 0.463052637306841, 0.370116605098803, 0.350379242483809, 0.265592581009216 | ch:L179 to L184; v04:L22 to L26 | The plot table (VP3) |
| V04-F5 | TR at r = √2 for ζ = 0, 0.05, 0.1, 0.2, 0.5, 1, 2 | 1 for each; the bisection crossing 1.41421356237309 for each ζ > 0 | ch:L185 to L190; v04:L27 to L33 | Property: every curve crosses at √2 |
| V04-F6 | Largest TR for ζ = 0.05, 0.1, 0.2, 0.5, 1 | at r = 0.997521620628236, 0.990334344316687, 0.96472965548517, 0.855599677167352, 0.707106781186548: TR = 10.0622137253413, 5.12277357963916, 2.73392111072598, 1.46788982501387, 1.15470053837925; TR at r = 1: 10.0498756211209, 5.09901951359278, 2.69258240356725, 1.4142135623731, 1.11803398874989 | ch:L191; v04:L34 to L38 | Largest TR by closed form only |
| V04-F7 | r = 0.005 to 4 (step 0.005), ζ = 0, 0.05, 0.1, 0.2, 0.5, 1 | below √2 TR falls as ζ rises; above √2 it rises with ζ; above √2 it falls as r rises | v04:L39 | Property: the price of damping |
| V04-F8 | ζ for which the largest TR = 6 | ζ = 0.0848125076188904 | v04:L40 | VP3 cut threshold |
| V04-F9 | Limits: r → 0; r = 0.01, 10 and 100 at ζ = 0.1 (Z/Y at ζ = 0.2 for r = 100); r = 10 and 0.1 at ζ = 0 and 0.5 | limit TR = 1, X/Y = 1, Z/Y = 0; r = 0.01: TR = 1.0001000096009, Z/Y = 0.000100009800940688; r = 10: TR = 0.0225819376088572, short form 0.0101010101010101, Z/Y = 1.00989495114128; r = 100 (ζ = 0.2): Z/Y = 1.00009200769657; r = 10: ζ = 0 0.0101010101010101, ζ = 0.5 0.100999949500038; r = 0.1, ζ = 0: 1.01010101010101 | v04:L41 to L43, L130, L221, L439 | Slow and fast ends, logarithmic view range |
| V04-F10 | Preset at 180, 190, 200, 270, 280, 600, 760 rev/min (the A001 grid, 10 to 760) | FT = 928.797608209746, 1023.52275949505, 885.91658388395, 200.260544295759, 175.705382975468, 26.5639271188045, 17.2051754024617; largest on the grid at 190 rev/min; first TR < 1 at 280 rev/min (TR 0.878526914877342, isolation 12.1473085122658 %); true largest 1024.55471592783 at 189.139927454006 rev/min | v04:L46 to L54, L418 | Hold mark on the learner's grid |
| V04-F11 | Curve grids, ζ = 0.1 and 0.05 | 803 points, chord error below 3.1 × 10⁻⁴ of the largest TR; logarithmic grid 403 points, error below 1.7 × 10⁻³ (ζ 0.1) and 6.4 × 10⁻³ (ζ 0.05) of TR | v04:L55, L437, L438 | Sampling bound (display only) |
| V04-F12 | Preset with c = 2000 at ω = 20 and at 600 rev/min | ζ = 0.5; at ω = 20: MF = 1, X = 0.005, TR = 1.4142135623731, FT = 282.842712474619, ψ = 45°; at 600 rev/min: MF = 0.106275094602051, X = 0.000531375473010256, TR = 0.350379242483809, FT = 70.0758484967619, spring part 21.2550189204102, damper part 66.7746112922728, ψ = 88.1527634913504°, isolation 64.9620757516191 %; heavy over light at 600 rev/min 2.63800785867823; damper part over FT 0.532018044501408 (light), 0.952890513988687 (heavy) | ch:L192 to L194; v04:L58 to L76, L440, L441 | A002 |
| V04-F13 | Preset dampers c = 400 with k = 160000 and k = 25000 at 600 rev/min | k = 160000: ωn = 40, ζ = 0.05, r = 1.5707963267949, TR = 0.685914375569677, FT = 137.182875113935, isolation 31.4085624430323 %, δst = 0.00612915625; k = 25000: ωn = 15.8113883008419, ζ = 0.126491106406735, r = 3.97383530631844, TR = 0.0956442529937946, FT = 19.1288505987589, isolation 90.4355747006205 %, δst = 0.0392266; k = 40000 as F1 | ch:L195 to L198; v04:L77 to L89 | A003 |
| V04-F14 | Design with ζd = 0 for TRreq = 0.5, 0.2, 0.1, 0.05; TR of those ratios with ζ = 0.05 and 0.1 | r = 1.73205080756888, 2.44948974278318, 3.3166247903554, 4.58257569495584; with ζ = 0.05: 0.505552298531881, 0.2056659515799, 0.105298639194636, 0.0549855681822797; with ζ = 0.1: 0.521387245906701, 0.221649199570773, 0.11973686801785, 0.0677521973332871 | ch:L199 to L203; v04:L92 to L111 | Short form and its error |
| V04-F15 | Design with ζd = 0.05, 0.1, 0.2 for the same TRreq | ζd = 0.05: r = 1.73854595264202, 2.478986810746, 3.39949433850105, 4.81593893973755; ζd = 0.1: 1.75802870162456, 2.5685902190331, 3.65602912922897, 5.5570400442078; ζd = 0.2: 1.83580072799612, 2.93652721571698, 4.72047391078293, 8.4514014527731; each checks back to TRreq | v04:L93 to L111 | Exact design, closed form (6) |
| V04-F16 | Design domain: (ζd, TRreq) = (0, 0.003), (0, 0.002), (0.2, 0.03), (0.2, 0.02) | r = 18.2847842025366 valid; 22.3830292855994 `infeasible`, `v04.design-out-of-reach`; 13.62347282206 valid; 20.1981562945933 `infeasible`; the smallest reachable TR at r = 20: 0.0025062656641604 (ζd 0), 0.0202020994801909 (0.2), 0.0997817906421075 (1) | v04:L409 to L413 | Design limit |
| V04-F17 | `base` preset m = 2, k = 800, c = 16, Y = 0.002, ω = 50 (also P004) | ωn = 20; cc = 80; ζ = 0.2; r = 2.5; F0 handed to V03 1.6; X/Y = 0.264616480662249; X = 0.000529232961324498; Z/Y = 1.16945067431247; Z = 0.00233890134862494; mount force 2.64616480662249; ψ = 124.215702132437°; φ = 169.215702132437° | ch:L204 to L207; v04:L114 to L117, L406 | Nominal moving support |
| V04-F18 | Z/Y for ζ = 0.2 at r = 0.5, 1, √2, 2, 4 | 0.322078313200415, 2.5, 1.74077655955698, 1.28831325280166, 1.06064981392206 | ch:L208; v04:L118 | Relative-motion curve |
| V04-F19 | `base` preset at ω = 10 and 20 | ω = 10: X/Y = 1.31382688313117, X = 0.00262765376626235, Z/Y = 0.322078313200415, Z = 0.000644156626400831, mount force 0.525530753252469; ω = 20: X/Y = 2.69258240356725, X = 0.0053851648071345, Z/Y = 2.5, Z = 0.005, mount force 4.3081318457076 | v04:L119 to L126 | A001 More, moving floor |
| V04-F20 | P001: m = 200, k = 320000, c = 800, F0 = 0.02 ω² = 493.480220054468, ω = 157.07963267949 | ωn = 40; cc = 16000; ζ = 0.05; r = 3.92699081698724; MF = 0.0693163891721816; X = 0.000106894584318967; φ = 178.440188578248°; TR = 0.074469567398868; FT = 36.7492585073544; isolation 92.5530432601132 %; spring part 34.2062669820693; ψ = 157.000298076493° | ch:L210 to L213; v04:L133 to L139 | Worked case |
| V04-F21 | P002: preset with c = 400 and 2000 at 150 rev/min (ω = 15.707963267949), at r = √2 and at 600 rev/min | c = 400: TR = 2.44449417645877 (FT 488.898835291754), 1, 0.132819635594022; c = 2000: TR = 1.45507905962902 (FT 291.015811925805), 1, 0.350379242483809 | v04:L140 to L146, L448 | Worked case, new |
| V04-F22 | P003: design m = 80, ω = 157.07963267949, TRreq = 0.1, ζd = 0 and 0.05; check run m = 80, k = 179447.352747079, c = 378.890330039793 (v04:L445), F0 = 100 | ζd = 0: r = 3.3166247903554, ωn = 47.3612912549741 (7.53778361444409 Hz), k = 179447.352747079, δst = 0.00437193409649098; ζd = 0.05: r = 3.39949433850105, ωn = 46.2067640179543, k = 170805.203280874, δst = 0.00459313876234736; check run: ζ = 0.05, TR = 0.105298639194636, FT = 10.5298639194636, isolation 89.4701360805364 % | ch:L214 to L219; v04:L147 to L153 | Worked case |
| V04-F23 | P005: m = 50, k = 180000, c = 600, F0 = 300, ω = 150.79644737231 | ωn = 60; cc = 6000; ζ = 0.1; r = 2.51327412287183; TR = 0.209582429167447; FT = 62.8747287502341; isolation 79.0417570832553 %; X = 0.000312094912959277; ψ = 147.912394553909° | ch:L220 to L222; v04:L158 to L162, L405 | Practice case |
| V04-F24 | P006: as F23 at ω = 75.398223686155 | r = 1.25663706143592; MF = 1.58398306852882; X = 0.00263997178088136; TR = 1.63324360405144; FT = 489.973081215433; region `below-crossover`; √2 ωn = 84.8528137423857 (810.284684541396 rev/min) | ch:L223 to L225; v04:L163 to L167, L431 | Practice case |
| V04-F25 | P007: design m = 120, ω = 100.530964914873, TRreq = 0.15, ζd = 0 and 0.08; check run with k of ζd = 0 and ζ = 0.08 | ζd = 0: r = 2.76887462097269, ωn = 36.3075179184377, k = 158188.302887721, δst = 0.00743922261328809; ζd = 0.08: r = 2.88591796561458, ωn = 34.8350043600302, k = 145617.303451599, δst = 0.00808144342812358; check: TR = 0.163699913032042, isolation 83.6300086967958 % | v04:L168 to L170 | Practice case, new |
| V04-F26 | P008: `base` m = 5, k = 4500, c = 60, Y = 0.0015, ω = 75.398223686155 | ωn = 30; ζ = 0.2; r = 2.51327412287183; X/Y = 0.262065434944804; X = 0.000393098152417205; Z/Y = 1.16740485423106; Z = 0.00175110728134659; mount force 11.173602974852; ψ = 124.140617023103°; φ = 169.292324155268° | ch:L226 to L228; v04:L171 to L174, L407 | Practice case |
| V04-F27 | P101: m = 150, k = 600000, c = 1200, F0 = 400, ω = 188.495559215388 | ωn = 63.2455532033676; ζ = 0.0632455532033676; r = 2.98037647973883; TR = 0.135421707962624; FT = 54.1686831850497; isolation 86.4578292037376 %; spring part 50.6864613187061 | v04:L177 to L182 | Assessment answer |
| V04-F28 | P102: m = 60, k = 96000, c = 480, F0 = 250, ω = 94.2477796076938 | ζ = 0.1; r = 2.35619449019234; TR = 0.24158117638436; FT = 60.3952940960901; isolation 75.841882361564 %; slip at ω = 15: FT = 290.621461436221 | v04:L183 to L188 | Assessment answer |
| V04-F29 | P103: m = 40, k = 36000, c = 240 at 180, 300, 420, 900 rev/min | r = 0.628318530717959, 1.0471975511966, 1.46607657167524, 3.14159265358979; TR = 1.6305213604374, 4.42958291941975, 0.878526914877342, 0.132819635594022; ωn = 286.478897565412 rev/min; crossover 405.142342270698 rev/min | v04:L189 to L194, L432 | Assessment answer |
| V04-F30 | P104: TR at r = 3 and 1 for ζ = 0.05 and 0.3 | r = 3: 0.130412167520342, 0.251112930267976; r = 1: 10.0498756211209, 1.9436506316151 | v04:L195 to L197 | Assessment answer |
| V04-F31 | P105: design m = 250, ω = 125.663706143592, TRreq = 0.1, ζd = 0 | r = 3.3166247903554; ωn = 37.8890330039793; k = 358894.705494158; δst = 0.00683114702576716; slips 394784.176043574 and 1870030.30757483 | v04:L198, L199 | Assessment answer |
| V04-F32 | P106: δst = 0.005 (V01's ωn = √(g/δst)), ω = 104.71975511966 (1000 rev/min), c = 0 | ωn = 44.2869055139327; r = 2.36457602770902; TR = 0.217807041605871; isolation 78.2192958394129 %; with ζ = 0.1: TR = 0.239667165515902; slip isolation 98.1423390207782 % | v04:L200, L201, L433, L448 | Assessment answer |
| V04-F33 | P107: `base` m = 3, k = 2700, c = 36, Y = 0.001, ω = 125.663706143592 | ωn = 30; ζ = 0.2; r = 4.18879020478639; X/Y = 0.117328681114958; X = 0.000117328681114958; Z/Y = 1.05504205200148; Z = 0.00105504205200148; mount force 5.55834080402977; slip 0.000882671318885042 | v04:L202 to L205 | Assessment answer |
| V04-F34 | P108: `base` m = 1.5, k = 600, c = 12, Y = 0.003, ω = 15 | ωn = 20; ζ = 0.2; r = 0.75; X/Y = 1.96809645714603; X = 0.00590428937143809; Z/Y = 1.06036566665911; Z = 0.00318109699997734; ψ = 17.73974507481°; φ = 34.4389893088036°; slip 0.00290428937143809 | v04:L206 to L209, L408 | Assessment answer |
| V04-F35 | Preset with c = 0 at ω = 20; at r = 1 ∓ 10⁻⁹; at r = 2 | ω = 20: state `no-steady-swing`; TR, FT, X, isolation `singular`, `v03.no-steady-swing`; r = 1 ∓ 10⁻⁹: TR finite and above 4.9 × 10⁸, X omitted (`v04.swing-beyond-limit`): the exact values (500000014.140966, 499999958.629818) depend on how r is rounded and are **not** fixtures; r = 2: TR = 0.333333333333333 | v04:L22, L218, L219 | The inherited named state and its neighbourhood |
| V04-F36 | Preset at ω = 20 with c = 4 (ζ = 0.001) and c = 0.004 (ζ = 10⁻⁶) | ζ = 0.001: TR = 500.000999999, FT = 100000.1999998, X omitted (2.5 m), `v04.swing-beyond-limit`; ζ = 10⁻⁶: TR = 500000.000001 | v04:L216, L217, L416 | Only c = 0 exactly is singular |
| V04-F37 | Lags: preset at 600 rev/min and at r = 1, P005; `base` preset, P008, P108 | φ and ψ as in F1, F2, F23 (90° and 78.6900675259798° at r = 1); `base` ψ, φ as in F17, F26, F34 | v04:L403 to L408 | Phases by three routes |
| V04-F38 | m = 0; k = 0; k = −40000; c = −1; c = 80001 (ζ > 20); F0 = 0 and −200 (others preset) | `invalid-input` with `v04.mass-not-positive`, `v04.stiffness-zero`, `v04.stiffness-negative`, `v04.damping-negative`, `v04.damping-too-large`, `v04.force-not-positive` | by rule (2.5) | Invalid single fields |
| V04-F39 | Preset with ω = 0, −1, 400, 401 | ω = 0, −1: `v04.speed-not-positive`; 400 (r = 20) valid; 401 (r = 20.05): `v04.speed-too-fast` | v04:L414; rule (2.2) | Speed domain |
| V04-F40 | `base` preset with Y = 0, −0.002, 0.1, 0.1001; with k = 1 × 10⁹, Y = 0.01 | Y = 0, −0.002: `v04.base-motion-not-positive`; 0.1 valid; 0.1001 `v04.out-of-range`; k Y = 1 × 10⁷ N: `v04.base-force-out-of-range` | v04:L415; rule (2.2) | Moving-support domain |
| V04-F41 | Design with TRreq = 0, 1, 1.2, 0.0005; ζd = −0.1, 1.5; m = 100 000, ω = 1 × 10⁵, TRreq = 0.5 | `v04.reduction-out-of-range` (four cases); `v04.design-damping-out-of-range` (two); the last: k far above 1 × 10⁹ N/m, `infeasible`, `v04.design-out-of-reach` | by rule (2.2, 2.5) | Design domain |
| V04-F42 | Preset with ω = NaN; a `force` run with the key `baseAmplitudeM`; an extra key; solverConfig `{ "steps": 1 }` | `invalid-input`, `v04.not-valid` (three); `unsupported` | by rule (master S2) | Non-finite, wrong variant key, unknown key, configuration |
| V04-F43 | Preset at 600 rev/min; queries t = −0.001, 0, 0.1, 0.1001 | t = −0.001 and 0.1001: `unsupported`, `v04.time-out-of-range`; t = 0 and 0.1 (one cycle) valid, with x(0) = x(0.1) | by rule (2.7) | Query domain |
| V04-F44 | Sentence tests from F1, F2, F10, F12, F13, F19 | A001 190 rev/min "about 1020 N, 5.12 times the shaking force"; 600 rev/min "26.6 N of the machine's 200 N shaking force: isolation of 87 %"; A002 "from about 1020 N to 283 N" and "from 26.6 N to 70.1 N"; A003 "19.1 N", "39.2 mm", "137 N", "382 rev/min", "26.6 N"; moving floor "0.529 mm", "2.34 mm" | from the fixtures named | Sentence test (VS4) |

Coverage of the template's categories: ordinary source-style cases F20 to F34 (new numbers, no source); independently derived nominal F0, F1, F4, F17; limit and zero F9 (r → 0, large r), F35, F36 (either side of the singular point); boundaries F3 (crossover), F16, F39, F40, F43; invalid single-field F38 to F42; invalid cross-field F39 (r ≤ 20), F40 (k Y), F16, F41 (design out of reach); branch F2, F3, F1 (the three regions), F35 (no damper); singular F4 (ζ = 0, r = 1), F35; properties F5, F7, F43; sampling F10, F11; sentence F44. Not applicable: events (none exist), refinement (closed form only, no step size).

**Fixture data (Phase B).** `draft/fixtures.json` holds F0 to F46 as pure data: ID, purpose, SI inputs (lags of the outputs stay in degrees), queries, every expected value with its unit, rtol, atol, the scale the atol is taken from and the output line it was read from, and the expected state of the named, invalid, boundary and sentence cases. It is written by `reference/make_fixtures.py`, which re-runs `reference/v04_reference.py`, stops unless the run reproduces the committed output, and reads every expected number from a named line of it (399 values in 47 fixtures; F45 and F46, added with the lesson, hold parts of worked steps, inputs in rev/min and slip values that the text prints, worked out in closed form by the same script); a second run gives a byte-identical file. The two ill-conditioned values of F35 are states there, not numbers. Of the 292 long decimals in the table above, 290 are found in the fixture of the same ID; the other two are the F35 values just named.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11, `py -3.11 -B`): `reference/v04_reference.py`, exit 0, a few seconds, output byte-identical on a second run, ASCII only; the chapter output as committed by the plan (not re-run here). Section 11 of v04 output confirms that 153 of 153 cited chapter values print the same digits as this script (v04:L227 to L380). Largest disagreement between routes, per quantity (v04:L383 to L400, L421 to L428), relative to the natural scale: floor force, closed form against phasor algebra in both forms 5.7e−16 and against the Runge-Kutta Fourier sum of k x + c v 3.4e−10; steady swing against Runge-Kutta 3.3e−10; TR against the phasor ratio 3.3e−16; crossover against bisection 2.0e−15; largest TR position against a derivative bisection 1.7e−15 and against a golden-section search 9.6e−09 (the flat-maximum limit, not used for fixtures); largest TR height 1.9e−16 and 3.5e−16; mount design, quadratic against bisection 2.1e−16; X/Y against phasor algebra 4.4e−16 and Runge-Kutta 3.5e−10; Z/Y 2.2e−16 and 3.6e−10; force in the mounts 2.8e−16 and 1.1e−09; the floor force with no damper at r = 1, closed form against Runge-Kutta 9.0e−12; every lag against phasor algebra 1.4e−16 or less and against the Runge-Kutta Fourier phase 9.3e−11 or less. The chapter's own route comparisons for V04 (ch:L343 to L357; plan section 9) are of the same size.

**Re-executed** 24 December 2026 (Python 3.11) after appending section 17 (values used by the manuscript and the text alternative of 4): exit 0, output identical on a second run, ASCII only, lines 1 to 450 unchanged from revision 0.2, so every earlier citation stands. After appending section 18 (after the audit): lines 1 to 455 unchanged. Manuscript check (24 December 2026): every decimal number of `draft/content.md` (366 tokens, 168 distinct) and every integer on its answer, step, hint and slip lines (104 tokens, 56 distinct) is found in the v04 output at its printed rounding; none is missing. That check shows each number exists in the output, not that it sits in the right sentence, which was read by the author only.

**Property tests** (to be written in T2, not executed): TR = 1 at r = √2 for every ζ (F5); for r > √2 TR rises with ζ and for 0 < r < √2 it falls (F7); X/Y equals TR for the same m, k, c, ω (F17, F26); FT equals X √(k² + (cω)²) and equals |F0 − m(iω)² X e^(−iφ)| (route B); TR → 1 and Z/Y → 0 as r → 0, Z/Y → 1 as r grows (F9); the design run forward through `v04-isolation` with c = ζd cc returns TRreq (F15, F22, F25); the no-damper case at r = 1 returns `singular` for every steady quantity (F35); FT is proportional to F0 and TR does not depend on F0; every V04 output that V03 also gives (MF, φ, X) is identical to V03's for the same inputs (no re-derivation); query values repeat after one cycle (F43).

**Sentence tests:** every number in an observation sentence equals the model value formatted by VS4 (forces, ratios and mm to 3 s.f., isolation to the whole number, lags to whole degrees in sentences and 0.1° in More); every speed carries rev/min, rad/s or Hz; the isolation percentage appears only in the `isolating` region and the force multiple only below the crossover; the A001 sentence uses the learner's current step (F44).

**Browser scenarios** (shared tests referenced, master Q1): entry state (paused, X1 counts with the VN5 exception); A001 run-up past 600 rev/min with the hold mark, the keyboard route, the logarithmic view and the moving floor in More; A002 both dampers at both speeds; A003 the three mounts; mobile at 320 and 390 px; reduced motion; save, reload and export reparse for every CSV form; a Solved problem with hint, retry and reveal; an Assessment item wrong (slip feedback) and right, including the choice items P103 and P104.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3 | A001 | P001; P005 | P101, P102 | F0, F1, F2, F4, F9, F10, F20, F23, F27, F28, F37 |
| LO2 | C3, C4, C5 | A001 (More), A002 | P002; P006 | P103, P104 | F3, F5 to F8, F12, F21, F24, F29, F30, F35, F36 |
| LO3 | C6 | A003 | P003; P007 | P105, P106 | F13 to F16, F22, F25, F31, F32, F41 |
| LO4 | C7, C8 | A001 (More: a moving floor) | P004; P008 | P107, P108 | F17, F18, F19, F26, F33, F34, F37, F40 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation, sign convention or method for any problem of 3.4 or 3.5, a row is added here before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md`, draft 1.0) and against the V01 to V03 drafts. None is edited here.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The starter hand-check (ζ = 0, r = 2: TR = 1/3; crossover √2) is correct (ch:L320; v04:L224), as GV-01 says | Plan GV-01 | Kept as fixture F0 |
| 5.5-F2 | **The plan's observation sentences round forces and lengths to two figures** ("27 N", "70 N", "19 N", "39 mm", "five times") where VS4 asks three significant figures for forces, mm and ratios (26.6 N, 70.1 N, 19.1 N, 39.2 mm, 5.10 or 5.12 times) | Plan 6.4 heading 7; VS4 | Three significant figures everywhere (3.3, F44); isolation to the whole number as VS4 says |
| 5.5-F3 | **191 rev/min is not on A001's grid of 10 rev/min.** The nearest step, 190 rev/min, gives 1020 N and TR 5.12, slightly more than at resonance (5.10), because TR's largest value is at r = 0.990, 189 rev/min (v04:L47, L53). The plan's A001 sentence "At 191 rev/min …" cannot appear on that grid | Plan 6.4 heading 7; VP6 | A001 sentences use the learner's step; 191 rev/min appears only as A002's fixed speed button and in More |
| 5.5-F4 | **LO4 has no Experiment activity in the plan** (the moving support is "More, and cases W3 and P3", heading 5), and VN1 allows at most three activities | Plan 6.4 headings 2, 5, 7; VN1 | The moving floor is a More view of A001 with three what-if speeds and its own sentences (3.3); LO4 is taught in C7, C8 and exercised in P004, P008, P107, P108. A fourth activity would need VD-2 changed |
| 5.5-F5 | The plan's science and W1 use F0 = mᵤe ω², while VD-7 and FV-4 keep the response to a rotating unbalance out and plan 7.3 (CX-12) gives the out-of-balance force to D07 to D09 with no edge. If V04 owned the expression, a later balancing topic would duplicate it (master P2) | Plan 6.4 headings 4, 9; 7.3; VD-7 | V04 does not own it: it is an arithmetic step of P001 only, and the model takes F0 as an input (2.6). D07 revision 0.3 owns it (D07 2.7, item 3) |
| 5.5-F6 | The plan's mount choice is the short form only, then "check with ζ = 0.05". The exact choice for a stated damping ratio is a closed form (equation (6), a quadratic in r²), so no search is needed. The plan does not say whether the damping is held as c or as ζ: A003 holds c = 400 N·s/m, so ζ changes from 0.05 to 0.126 across the mounts (ch:L196 to L198) | Plan 6.4 headings 4, 7, 9 | `v04-mount-design` takes ζd and solves (6) in closed form; the fixed-c variant is not offered (section 7) |
| 5.5-F7 | **VM1 gives V04 one edge, to V03, and says "No other edge is proposed".** But V04 needs δst = m g/k (A003's sentence, C6, heading 4) and k = m ωn² for the mount choice, which are V01's equations (V01 2.7 items 1 and 4; V01 5.5-F9 claims δst for V01 and lists V04 as a consumer). V01's candidate static model takes δst and returns k and ωn; the mount choice needs k and δst from ωn | VM1; V01 SSOT 2.7, 5.5-F9 | Candidate edge V04 → V01 recorded in 2.6, needing approval. The V01 static helper taking ωn exists as a candidate since V01 revision 0.3 (`staticDeflectionForFrequency`, V01 5.5-F18). To avoid the edge instead, V04's models drop δst and k and teach them in text only (section 7) |
| 5.5-F8 | The plan's "force in the mounts has amplitude m ω² X" is right as the force on the mass, k z + c z′ = −m x″ (v04:L115, L396) | Plan 6.4 heading 4 | Output `mountForceN` |
| 5.5-F9 | **The largest TR must not come from a search.** The chapter prints the searched largest TR to four places (ch:L191), which is safe, but a golden-section search fixes the position only to 9.6 × 10⁻⁹ because TR is flat at its top (v04:L391); closed form (5) and a derivative bisection agree to 1.7 × 10⁻¹⁵. Unlike MF, TR has a largest value for every ζ > 0 | ch:L191 | Fixtures from (5) (F6); More only |
| 5.5-F10 | VP3 fixes TR from 0 to 6 but does not say what happens to a curve that leaves the top, as VP2 does for MF. Curves with ζ below 0.0848 leave it (v04:L40), including P001's ζ = 0.05 (largest TR 10.1) and ζ = 0 | VP3 | Cut at the top with a mark giving its largest value, as VP2 (4) |
| 5.5-F11 | VQ7 shows the isolation percentage "only for r > √2" and the force multiple below; it says nothing about r = √2 itself, where TR = 1 and both would read "1.00 times" or "0 %", and a floating-point comparison would put the exact crossover on either side (TR = 0.999999999999999 at r = √2; v04:L18) | VQ7 | Named region `crossover` with a band of 10⁻⁹ and its own sentence (2.4, 2.5) |
| 5.5-F12 | The plan names cases W1 to W3 and P1 to P3 (master L4 reserves `<topicId>-Pnnn`), and two of its methods lack a worked or a practice case: whether mounts help (practice P2 only) and choosing mounts (worked W2 only) | Plan 6.4 heading 9; master L2, L4 | V04-P001 to P008 with the mapping of 3.4; new P002 and P007 |
| 5.5-F13 | GV-08: the catalogue task "Select stiffness/damping for a specified frequency band" names a band; every case here uses one running speed | GV-08; FV-4 | Kept; a band would add a design case "TR ≤ TRreq for every speed from ω1 to ω2", which by the damping order is set by the lowest speed when ζ is fixed |
| 5.5-F14 | VE2 labels the floor force during a run-up "Idealised"; the plan's C5 "damping helps on the way through resonance" rests on steady values at the resonance speed | VE2; plan 6.4 heading 6 | C5 and A001, A002 say "steady values"; the side note of C5 says a real run-up reaches less (3.2) |
| 5.5-F15 | No model domain is given for the support's motion Y or for the mount choice | VM3; master S1 | Proposed in 2.2 as `[New]` bounds, with V03's where they overlap |
| 5.5-F16 | **Against the V03 draft, 5.5-F10 and its working proposal "lags shown to 0.1°" are mistaken.** VS4 says "Phase to whole degrees in sentences and one decimal in More". The plan's A002 sentence "8° behind" is therefore right, and V03's sentences "7.6° behind", "172.4° behind" (V03 3.2 C2, C3 and 3.3 A002) should read "8°", "172°", "3°", "176°", with 0.1° kept in More and the table | V03 SSOT 3.2, 3.3, 5.5-F10, 7; VS4 | **Adopted by V03 revision 0.3** (V03 5.5-F10 withdrawn, F21). This file follows VS4 as written (2.4, 5.2) |
| 5.5-F17 | **Against the V03 draft, fixture V03-F13** gives exact MF values at r = 1 ∓ 10⁻⁹ with c = 0 (500000069.652127 and 499999958.629818). Near the singular point MF is ill-conditioned: a relative change of 10⁻¹⁶ in r changes MF by about 10⁻⁷ relative. This script, computing r directly, prints 500000014.140966 for r = 1 − 10⁻⁹ (v04:L218), 1.1 × 10⁻⁷ away, far outside the 10⁻⁹ tolerance | V03 SSOT 5.1 F13; VM4 | V04-F35 states only that TR is finite and large there. **Adopted by V03 revision 0.3**: F13 is now a bound (V03 5.5-F20) |
| 5.5-F18 | **Against V03 2.6**: V03's consumer row for V04 offers item 1 "and the steady part". V04 takes amplitudes and lags only and forms its own cycle, and in the `base` variant hands V03 the force k Y, which is inside V03's F0 range only when 1 × 10⁻⁶ ≤ k Y ≤ 1 × 10⁶ N | V03 SSOT 2.6 | V04's cross-field rule (2) of 2.2; **Adopted by V03 revision 0.3** (row V04 of V03 2.6, V03 5.5-F22). V03 5.5-F16 (V04's r stays inside V03's r ≤ 20) is confirmed: the preset has r = 3.14, P001 r = 3.93, P107 r = 4.19 |
| 5.5-F19 | The task brief for this file names the folder `topics/V04-isolation-transmissibility/`, which does not exist. The topic folder is `topics/V04-vibration-isolation/` (catalogue title "Vibration isolation", plan 6.4) | Brief | This file and its reference script are in the existing folder |

| 5.5-F23 | **Error in this file, revision 0.2:** the text alternative of 4 gave 18 N downward and 0.4 mm above rest for the instant the shaking force is 200 N upward. At 600 rev/min the model gives 21.4 N downward and 0.561 mm below (v04:L454, L455) | 4 | Corrected |
| 5.5-F24 | 2.7 gave the true largest floor force as "1025 N", one figure more than VS4 gives and above 1024.55 | 2.7; v04:L53 | Written as 1024.6 N |
| 5.5-F25 | The fixtures name some quantities differently from 2.4: `swingAmplitudeM` for `machineSwingM` and `instrumentSwingM`, `floorForceN` for `floorForceAmplitudeN`, `stretchAmplitudeM` for `mountStretchM`, `supportForceHandedToV03N` for the force k Y, and in `base` `lagDeg` for the motion lag ψ (2.4 has `lagDeg` as V03's φ) | Model, 24 December 2026 | The model uses the names of 2.4, `supportForceN` added there; the fixture test maps the names. Fixtures not renamed |
| 5.5-F26 | 2π/ω for the preset is just under 0.1 s in double precision, so F43's query at 0.1 s needs a rounding allowance that 2.7 did not state | Model | **Added** to 2.7 |
| 5.5-F27 | 2.7 gave the logarithmic view's largest error without saying that TR is joined on a logarithmic axis too; straight lines in TR give a different number (4 × 10⁻⁵ off at ζ = 0.1) | Model test; `reference/v04_reference.py` joins log TR | **Added** to 2.7. Values unchanged |
| 5.5-F28 | 2.1 and 2.3 said 0 ≤ ψ < 180°, but with no damper above r = 1 the lag φ is 180° and α is 0, so ψ is 180° | Model | **Corrected** to ψ ≤ 180° |
| 5.5-F29 | 2.5 had no sentence for the short form or the force multiple outside their regions, or for an unknown snapshot. Its no-steady-swing sentence speaks of a machine and a floor force, which reads wrongly in the `base` variant | Model | Sentences **added** to 2.5 as `[New]`. The `base` wording is open: wave 2 decides when it builds that view. Wave 2 shows no `base` state sentence: the moving-floor panel has its own three sentences |
| 5.5-F30 | The curves of A001 and A001 More kept rev/min on x with no second row for r, and the logarithmic view of 3.3 and 4 was not built | 3.3, 4 | **Built in revision 0.4** on the shared line plot's logarithmic axis and second row: r on x with rev/min under it, and the logarithmic view (TR 0.01 to 10, r 0.1 to 10) as a choice under More. The written lesson's own figures keep linear axes with r alone |
| 5.5-F31 | The export of 4.1 is not built, and the browser scenarios that save and reparse it cannot run | 4.1, 5.2 | Open |
| 5.5-F32 | A newly chosen case is held a quarter of a cycle in, where the shaking force is largest upward, so that the arrows and the text of 4 show it before Play. At the ±1250 N scale of 3.3 the floor force at 600 rev/min (21.4 N) is too short to draw and only the shaking arrow shows | 3.3, 4 | **Provisional**; the scale is the file's proposal and is kept |
| 5.5-F33 | P103 asks to tick speeds; the shared answer fields have no tick box, so it is four two-way choices, one for each speed | 3.6 | **Provisional** |
| 5.5-F34 | The moving floor of A001 is inside More, with the drawing held where the bench is highest; it does not animate | 3.3 | **Provisional** |
| 5.5-F35 | The second objective answered both the opening guess and the guess of A002, and the Overview printed the outcomes twice and drew equal arrows for the two forces beside the guess | audit of 28 December 2026 | The objective is reworded ("say at which running speeds ..."); the outcome paragraph is removed; the Overview drawing shows the shaking force only |
| 5.5-F36 | 3.3 gives each observation with no condition | coordinator ruling of 28 December 2026, as amended (the guess stays optional) | The guess stands above the stage, unmarked and optional. An observation is said when the learner has chosen a speed or played the case. The largest-so-far line, the comparison and the panels under More that draw a conclusion appear once the learner has guessed or has done what the activity asks: run up past the crossover, or all the cases or mounts played |
| 5.5-F37 | A plot of the squeeze against the isolation that joins three mounts by straight lines reads as data between them | audit of 28 December 2026 | Both copies now draw the model's curve for the rig's damper through the three mounts, and mark the mounts on it |
| 5.5-F38 | Small departures | 3.3, 3.5, 3.7 | The Recap leaves out "Use it" and "Next topic", the activity lists of the manuscript are not shown, and P006 is reworded. `machineSwingM` is formed again from F0/k and the magnification factor although V03 returns the same swing; a test holds the two equal. One refusal sentence would print an input's key; no input reaches it |
| 5.5-F39 | Refused time | coordinator rulings R24, R27, R29, R34; screen pass of 28 December 2026 | The time box took a value it could not use without a word, leaving the drawing at the earlier time: it now says the range and the time the drawing still shows. |
| 5.5-F40 | The floor force of a case not yet played answered the guesses of A002 and A003 | R25 as amended; coordinator request of 28 December 2026 | The cycle table, the cycle trace and the floor force in the line under the machine now wait for the guess, for the activity to be explored, or for Play of the case shown. The arrows on the machine are unchanged. |
| 5.5-F41 | The run adapter records the upstream versions in `solverConfig` and no `variant`, `phaseConventionId` or `consumedModels` beside `parametersSI`; the model required `{}` and all three, so it refused its own recorded run | R35; coordinator request of 28 December 2026 | **Provisional, for the owner:** `solverConfig` is `{ "modelV01": "0.1.0", "modelV03": "0.1.0" }` and those three fields are gone from the record. The model requires exactly that; the adapter is unchanged. |
| 5.5-F42 | How the items of 3.3 and 3.4 are built | 3.3, 3.4; runtime | **Provisional, for faculty:** `?case=P001` to `P004` shows the case of a worked example apart from the three activities: one cycle of the forces (P004: of the instrument, bench and stretch), the machine drawn, the choices of P002 and P003, and one sentence once it has been played or moved. It answers no guess and marks nothing explored. **P003 states no shaking force**: the drawing takes 100 N, as the printed check does, and says so. An activity stays marked explored for the visit. Practice problems have no link, as the manuscript marks none |

Reconciliation with the sibling specifications (revision 0.3, after `grep -rn "V04" topics/*/SSOT.md` on `integration/wave1-2026-12-22` and the chapter plan):

| From | What it says or asks of V04 | Disposition |
|---|---|---|
| V01 revision 0.3 (2.7, 5.5-F18) | Adds `staticDeflectionForFrequency` for V04's mount design | **Adopted** (2.6, 5.5-F7). The edge itself still needs approval. V01's ωn range was widened during this pass so that it covers every V04 design (V01 5.5-F19) |
| V01 (1.1, 1.3, 2.7) | V04 mounts a machine with the same natural frequency, 20 rad/s; V04 is a candidate consumer | Already so (1.3, 2.6); nothing to change |
| V02 | No item for V04: V04 reaches damping through V03 | Agreed; 2.6 lists no V02 edge |
| V03 revision 0.3 (2.6, 5.5-F16, F20 to F22) | V04 takes amplitude and lag and forms its own cycle; in base mode F0 := kY stays inside V03's range; r stays at most 20 | Already so (2.2 cross-field rules, 2.6). V03 adopted this file's F16 to F18 |
| V05 | Takes nothing from V04 (VM1) | Agreed (2.6) |
| D07, D08 | The rotating unbalance as a forcing of a vibrating mount is excluded there; no edge to V03 or V04 is proposed by either plan | Agrees with 5.5-F5: the unbalance stays an arithmetic step of P001. D07 revision 0.3 names the force as its own (2.7, item 3) and lists V04 with no model edge |
| D12 (YD-12) | Queue: D12 before V04 | Agrees with VD-9; nothing to change |

No request was refused.

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F20 | At 600 rev/min the preset machine swings 0.562 mm, invisible at true scale beside its 25.1 mm at 190 rev/min; the force arrows, not the motion, carry the lesson | One fixed drawing scale per activity (3.3); a magnified drawing would need a badge and a decision |
| 5.5-F21 | The force arrow is a new kind of arrow for the platform (CX-11); its scale and look are not designed | Scales proposed per activity (4); look left to CX-11 |
| 5.5-F22 | The effort of 50 minutes and the slow-motion factor 10 are unmeasured proposals | Kept as `[New]`; VD-11 |

## 6. Implementation and readiness

Since the wave 1 runtime work (preview only) the folder holds `topic.ts`, `model.ts` (which imports the V01 and V03 models), the lesson and problem files, the Experiment and their tests; the drawings are built in code. `draft/content.md` and `draft/fixtures.json` remain the manuscript and the reference data. No master Q3 or Q4 gate has been run.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation. Depends on the V01 and V03 drafts, also unreviewed |
| Phase B drafts (`draft/content.md`, `draft/fixtures.json`) | DRAFTED, not accepted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", taken as the go-ahead for Phase B. That instruction is not an item-by-item scope review, a source check or a faculty approval. Checks run: 5.2 (reference re-run, fixtures generated byte-identical, manuscript numbers found) |
| Source intake (T0) | BLOCKED | No source opened (1.4, VD-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, VD-12); FV-1 to FV-9, FV-11, FV-12; every `[Memory]` statement (FV-7) |
| Scientific and content tests | BLOCKED | Unit and browser tests of the preview draft exist (`tests/README.md`) and pass where run; they are not the qualification of master Q3, and no independent review has read them |
| Integrated browser/UX/accessibility | BLOCKED | Browser specs and the accessibility sweep run on a temporary preview build; no full gate run and no user check |
| Performance/security/export | BLOCKED | Not executed; the export of 4.1 is not built (5.5-F31) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of V01 to V03, the chapter plan or its decisions VD-1 to VD-12 |

Record of this revision: baseline `eed47aa` (branch `integration/wave1-2026-12-22`), branch `claude/phase-b-vibrations`, master revision 0.11. Revision 0.2: baseline `a83ca63`, branch `claude/content-v04`. No reviewer, lock, CI run, artifact or URL exists for V04.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions VD-1 to VD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| VD-1 Chapter placement | One Dynamics and vibrations chapter; directory `chapters/CH06-dynamics/` | Header, 5.5 cite the plan by that path | Change the path in the header and 5.5 |
| VD-2 Structure | One mode, optional unmarked guess, X1 clutter budget, five controls, at most three activities, the VN5 exception (one curve) | 3.3 (whole), 4 Layout, 1.3 scaffolds, 5.5-F4 | Rewrite 3.3 for Guided and Explore modes, add an Explore parameter panel (m, k, c, F0, ω) to 4, and give the moving floor its own activity |
| VD-3 Plant visit | None for now | 3.3, 4, 6 | Add a station section and a second surface policy |
| VD-4 Convention `V-x-eq-v1` | x from static equilibrium, up positive for the vertical machine; y of the support positive the same way; force F0 sin ωt; phase as a lag | 2.1, 2.3, the lags of F1, F17, F20, F26, F34, F37 | Re-sign those values and lags; re-run the script |
| VD-5 Units on screen | rad/s in formulas, Hz beside headline frequencies, rev/min for machine speeds | 3.3, 3.4, 3.6, 4 | Edit the sentences and 3.6 |
| VD-7 Scope exclusions | Rotating unbalance response and instruments out | 1.2 Excluded content, 2.6, P001 | Add objectives or blocks; L1 allows at most four objectives |
| VD-8 Vertical machine | The V04 machine drawn vertically | 2.1, 3.1, 3.3, 4 Diagram | Redraw horizontally; δst then appears only in C6 and A003 as a separate figure |
| VD-9 Queue unchanged | V04 among the last topics | 6 | None needed here |
| VD-10 Presets | The machine 100 kg, 40 kN/m, 400 N·s/m, 200 N at 600 rev/min; the instrument 2 kg, 800 N/m, 16 N·s/m, bench 2 mm | 3.2, 3.3, F1 to F19 | Re-run the script with the new values and replace those numbers |
| VD-11 Five-student test | Part of "done" | 1.1 duration, 5.5-F22 | Remove the reference |
| VD-12 Lecture notes | The one blocker only the owner can remove | 1.4, 6 | Not a decision this file can take |

VD-6 (V05 scope) is not used by V04.

Proposals of this file that are not plan decisions and await the owner or faculty, each reversible locally:

| Proposal | Where | To reverse |
|---|---|---|
| One swept model with two variants and a query over one steady cycle, plus a static design model (as V03's answer to VM5) | 2.1, 2.4, 2.7, 4.1 | Make `v04-isolation` static (no query) and let the renderer draw the cycle from amplitudes and lags through a shared helper |
| The candidate edge V04 → V01 for δst and k (5.5-F7) | 2.4, 2.6, F13, F22, F25, F31, F32 | Drop `staticDeflectionM` and `stiffnessNPerM` from the outputs and teach them in text only |
| The out-of-balance force as a step of P001 only (5.5-F5) | 1.2, 2.6, P001, F20 | Remove the unbalance from P001 (a V04 helper for the force would duplicate D07's) |
| The mount design with a design damping ratio, in closed form (5.5-F6) | 2.2, 2.3, 2.4, P003, P007, F15, F22, F25 | Offer the short form only, or a fixed-c variant (which needs a stated search) |
| The moving floor as a More view of A001 (5.5-F4) | 3.3, 5.3 | A fourth activity (VD-2) or a More view of A003 |
| The `crossover` region with a band of 10⁻⁹ (5.5-F11) | 2.4, 2.5, F3 | Decide by TR < 1 alone |
| Sentences to three significant figures, lags to whole degrees (5.5-F2) | 3.2, 3.3, F44 | Restore the plan's two-figure wording |
| Model bounds: Y, k Y, the design inputs, the swing rule | 2.2, 2.5 | Edit the tables |
| Drawing scale, arrow scales and slow-motion factor 10 | 3.3, 4 | Edit 3.3 and 4 |
| Marking tolerances (FV-8) | 3.6 | Edit 3.6 |
| The new cases P002, P007 and the assessment items | 3.4, 3.5 | Replace with the faculty's cases and re-run the script |

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.4 and the V01 to V03 revision 0.2 drafts, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (force and base excitation, transmissibility and isolation, V03 prerequisite, 2d-only, "relative base motion distinct; damping tradeoff"), its formula, and its hand-check as fixture V04-F0, executed and correct. New: four objectives with mapping; signed derivation of the floor force from the spring and damper parts, the crossover at √2 and the damping order, the short form, the largest TR, the closed-form mount design and the moving support with the absolute motion and the stretch; input, output, applicability and state tables, with V03's named state inherited and the crossover as a named region; ownership and consumption statement, with V03's steady response consumed and not re-derived and the out-of-balance force left to the balancing topics; sampling and query policy; six-section design; three activities with task contracts; eight worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 45 fixtures; findings; working decisions. Added `reference/v04_reference.py` and its output. No owner decision was taken; VD-1 to VD-12 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully". Reconciled with the sibling specifications on `integration/wave1-2026-12-22` (5.5): V01's `staticDeflectionForFrequency` taken up in 2.6; V03 revision 0.3 has adopted 5.5-F16 to F18; corrected the text alternative of 4 (5.5-F23) and the largest floor force of 2.7 (5.5-F24). New: content block table (3.0), `draft/content.md`, `draft/fixtures.json` with `reference/make_fixtures.py`, section 17 of the reference script and output. No model, input range or earlier number changes. No gate moves; T0 stays BLOCKED.

**Revision 0.3, corrected 24 December 2026** after an independent audit of the lesson manuscript: C6 gives the short-form and the true values (136/137 N, 13.5/19.1 N; section 18 appended to the reference script, earlier lines unchanged), states that 1/(r² − 1) holds for r above 1, and calls the 39.2 mm the squeeze of the mounts; the stiffer-mounts question states its condition; the run-up remark holds only for a quick run-up; forces of 1000 N and more read "about" to the nearest 10 N; C7 states the instrument's damping. In the manuscript also: the rig is stated in C1, isolation, MF, X0 and mᵤe are defined, P105's box is in kN/m, P002 says what to find, Given and What it means lines, and the recall keys are out of the learner text.

**Revision 0.3, ownership statement updated 24 December 2026:** the out-of-balance force F0 = mᵤe ω² now names its owner, D07 (its revision 0.3, 2.7 item 3), in 1.2, 2.6, 5.5 and section 7, where this file had left it to "D07 to D09" or to be owned later. No model edge, number or learner text changes.

**Revision 0.3, model written 24 December 2026:** `model.ts` and its fixture tests (draft, preview only). Sentences added to 2.5, `supportForceN` to 2.4, the cycle-end allowance and the logarithmic joining to 2.7, the range of ψ corrected, findings 5.5-F25 to F29. No equation, input range or expected number changed. No approval.

**Revision 0.4 (29 December 2026):** the parts of 3.3, 3.4 and 4 that 5.5 recorded as not built are built, except the export of 4.1 (5.5-F31). No equation, number or fixture changed. No approval.

**Revision 0.5 (29 December 2026):** repairs from an independent audit of the parts built in revision 0.4. The logarithmic view has a table of the model's values over its whole range (r = 0.1, 0.2, 0.5, 1, 1.41, 2, 5 and 10), so that the added decade can be read exactly and without sight; its text alternative says the top is near the natural frequency; worked example 3 has one running case, used by the example and by the stage. No equation, number or fixture changed. No approval.

**Revision 0.3, runtime written 24 December 2026:** the lesson itself (`run.ts`, `view.ts`, `content.ts`, `lesson.ts`, `Rig.tsx`, `Figures.tsx`, `TryIsolation.tsx`, `Lab.tsx`) with content, view, run, drawing and browser tests (draft, preview only). F45 and F46 appended to the fixtures; no earlier fixture value changed. Findings 5.5-F30 to F34. No model, equation or input range changed. No approval; no gate moves.
