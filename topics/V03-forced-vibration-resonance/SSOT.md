# V03 — Forced vibration and resonance

Revision 0.5 | 29 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md`: specification reconciled with the sibling specifications, lesson manuscript `draft/content.md` and fixture data `draft/fixtures.json` drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `eed47aa` (branch `integration/wave1-2026-12-22`; revision 0.2 was written at `fa2c29a`); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for V03. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (VN, VC, VS, VQ, VP, VE, VM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. V01 and V02 are cited from their own draft SSOTs (`topics/V01-free-undamped-vibration/SSOT.md` and `topics/V02-free-damped-vibration/SSOT.md`, revision 0.3) by section number, for example "V02 2.7". Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_vibrations_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_vibrations_reference_output.txt`) or by the topic-local script `reference/v03_reference.py` (output cited as **v03:L*n***, line *n* of `reference/v03_reference_output.txt`). Neither shares code with the application, and the V03 script shares none with the chapter script or with the V01 and V02 scripts. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FV-7). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | V03 Forced vibration and resonance; family Dynamics and vibrations, V subgroup (master A3). Chapter number and name wait on VD-1; no display number is used here |
| Prerequisites | V01 and V02 (as in the starter). **Learning** prerequisites (the rig, ωn, the damping ratio, the free damped motion) and **model** dependencies: V03 consumes V01's natural frequency, V02's critical damping, damping ratio and damped frequency, and V02's free response for the starting motion (2.6). No other edge |
| Required prior skills (not edges) | Everything V02 needs; reading an angle in degrees between 0° and 180°; converting Hz to rad/s |
| Model ownership | V03 owns the swept model `v03-forced-harmonic` (query coordinate time) and the static model `v03-steady-response` (one forcing frequency; the response curve is a list of its values) (2.1, 2.6). Candidate consumer: V04 (2.6); no API is frozen |
| Duration | 50 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (VD-11) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue E/R2 (`TOPICS.md`), provisional; whether V03 is in the syllabus at all is faculty item FV-5 |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (V03-C1 to V03-C8); Experiment activities V03-A001 to V03-A003; worked and practice problems V03-P001 to V03-P010; assessment items V03-P101 to V03-P108; figures V03-FIG1 to V03-FIG7; fixtures V03-F0 to V03-F44; content blocks of `draft/content.md` carry these IDs plus V03-OV1, V03-SCOPE, V03-SYM and V03-RC1 (3.0) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find how far the mass swings and how far behind the force it is, from the mass, spring, damper, force and forcing speed | C1, C5, C6 | V03-A001 (More: table) | P001, P003 (worked); P006, P008 (practice) | P101, P102 | F0, F1, F19, F21, F24, F26, F29, F30 |
| LO2 | Describe how the swing and the lag change from very slow forcing to very fast forcing | C2, C3, C4, C6 | V03-A001, V03-A002 | P001, P002 (worked); P006 (practice) | P103, P104 | F1, F2, F31, F32, F41, F42 |
| LO3 | Find at which forcing speed the swing is largest and how large it is, and say when there is no peak at all | C4, C5 | V03-A001 (hold mark, More) | P002 (worked); P007 (practice) | P105, P106 | F3 to F7, F16, F18, F20, F25, F33, F34 |
| LO4 | Tell the starting motion from the steady motion, estimate how long the start takes to die away, and say what happens with no damper at the natural frequency | C7, C8 | V03-A003 | P004, P005 (worked); P009, P010 (practice) | P107, P108 | F8 to F13, F22, F23, F27, F28, F35, F36, F40, F44 |

Excluded content, and why (pending FV-4 and VD-7): the response to a rotating out-of-balance mass, whose curve rises with r² (FV-4; not planned); the force passed to the floor and a moving support (V04 owns them); two masses and the absorber (V05); damping other than viscous; a force that is not a pure sine (a sum of harmonics); the energy fed in per cycle as a quantity of its own; vibration instruments. The chapter plan places them elsewhere or leaves them out until faculty decide; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A machine shakes its own frame badly at one speed, and runs smoothly above and below it." `[New]` (chapter plan 6.3 heading 1; FV-9) |
| Driving question | "A small force pushes steadily, again and again. At what rate does the swing become large, and does the mass keep in step with the force?" (chapter plan 6.3). Answered in A001 and A002 and in the Recap |
| Weak-learner scaffolds | The V02 rig met again with a force added (2.5 kg on 1000 N/m, damper 10 N·s/m); every swing compared with the same force applied slowly, 20.0 mm; "five times" before "MF = 5.00"; the force drawn as an arrow beside the mass so that "in step" and "behind" can be seen; the response curve built point by point by the learner's own speed steps; one sentence after each action; units always written; two-rung hint ladders; plain word first, engineering term second (Chapter 1 X10 as working decision VD-2) |
| Transfer goal | V04 puts a machine with the same natural frequency on mounts: the steady amplitude and lag of this topic decide the force passed to the floor. The resonance test (P003, P008) is how damping is measured on a real machine `[Memory]` |

Likely misconceptions `[Memory]` (chapter plan 6.3 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | At resonance the swing is infinite | C4, C8, V03-A003 (what-if), P005, P010 |
| M-b | The amplitude is largest exactly at the natural frequency, whatever the damping | C5, V03-A001 (More), P002, P007, P105 |
| M-c | The mass always moves the way the force pushes | C3, C6, V03-A002, P006, P102, P104 |
| M-d | A larger force moves the resonance to a different frequency | C5, V03-A001 (More: twice the force), F7 |
| M-e | The steady swing depends on how the motion was started | C7, V03-A003, P108 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (VD-12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes use a cosine force, a phase lead, the name "dynamic magnifier" or "amplitude ratio", or different problems or answers, rows are added to 5.4 and the numbers are re-run through `reference/v03_reference.py` (FV-2, FV-6).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Two models, owner V03, version 0.1.0 (draft) each: the static model `v03-steady-response` (inputs m, k, c, F0, ω; no query; the steady amplitude, lag and peak) and the swept model `v03-forced-harmonic` (inputs m, k, c, F0, ω, x0, v0; query coordinate t; the whole motion). Dependencies `v01-free-undamped` and `v02-free-damped` (2.6). The response curve is not a model of its own: it is the static model evaluated on the grid of 2.7 (finding 5.5-F7). **Exact for this model** (VE1): every value is a closed form of the stated linear equation, except two times found by bounded searches (2.7). Short forms are separate outputs, always labelled "Short form" with their error (VE2) |
| Geometry | Convention `V-x-eq-v1` (VC1, VC2, VD-4), as V02 2.1: a block on a frictionless horizontal guide, a spring and a dashpot side by side to a fixed wall on the left; x from the rest position, positive to the right; the applied force acts on the block along x, positive to the right. t = 0 is the instant the force is switched on. Figure V03-FIG1 |
| Phase convention (VQ4, GV-05) | The force is F(t) = F0 sin ωt. The steady motion is x_p = X sin(ωt − φ), with X ≥ 0 and the **lag** φ of the displacement behind the force, 0 ≤ φ ≤ 180°. The word "lead" is not used. With this convention the starter's "phase atan2(cω, k − mω²)" is the lag. A cosine force would leave X and φ unchanged and change only the starting motion (FV-2) |
| Assumptions | `Idealised` (VE2): a massless linear spring; a damper whose force is exactly proportional to the speed; a rigid block; no dry friction; motion along one line; the wall does not move; a force of fixed size F0 at every frequency, switched on fully at t = 0. Every number is a property of that model, not a measurement (VE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.3; final expressions 2.4 |
| Outputs | Table 2.4, with per-quantity applicability |
| Method | Closed form (VM2) for the steady response, the peak, the half-power points and every value of the whole motion. The starting motion's free part is V02's (2.6), evaluated by V02's own closed form. Two times need a search: the time the start has died away (V02's band-time search, consumed) and, in one case only, the time the swing first reaches 95 % (a V03 bisection on a closed-form scan, at most 200 halvings; 2.7). The peak is never found by a search (finding 5.5-F3). No time stepping runs in the application |
| Boundary | 2.5: invalid inputs with their own sentences; the undamped case at r = 1 exactly as the named state "no steady swing" (`singular` for the steady amplitude only, VM3) with a growing whole motion; outputs that do not apply; the swing limit |
| Sampling | 2.7: the time query 0 to 60 s; the response curve on a fixed grid in r with the peak and r = 1 added |
| Verification | Independent references `ch06_vibrations_reference.py` and `reference/v03_reference.py` (routes A closed form, B phasor algebra in complex numbers, E the matrix exponential of a four-state linear system with no trigonometry and no case split, C fixed-step Runge-Kutta with a one-period Fourier sum and timed events, S bisection and golden-section searches; largest disagreements in 5.2). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the models

All values SI inside the models (master S1). The models reject missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file; the bounds of m, k, c, x0, v0 are V02's (V02 2.2), so that the free part handed to V02 is always inside V02's domain when the cross-field rules below hold.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default |
|---|---|---|---|---|---|
| `massKg` | m | moving mass | kg | 0.001 ≤ m ≤ 100 000 (as V02) | 2.5 |
| `stiffnessNPerM` | k | spring stiffness | N/m | 0.1 ≤ k ≤ 1 × 10⁹ (as V02) | 1000 |
| `dampingNsPerM` | c | viscous damping coefficient | N·s/m | 0 ≤ c ≤ 1 × 10⁹ (as V02) | 10 |
| `forceAmplitudeN` | F0 | size of the applied force | N | 1 × 10⁻⁶ ≤ F0 ≤ 1 × 10⁶ `[New]` | 20 |
| `forcingRadPerS` | ω | forcing angular frequency | rad/s (Hz beside it, VD-5) | 1 × 10⁻³ ≤ ω ≤ 1 × 10⁵ `[New]` | 20 |
| `x0M` | x0 | displacement when the force is switched on | m (mm) | −1 ≤ x0 ≤ 1 (as V02); swept model only | 0 |
| `v0MPerS` | v0 | velocity when the force is switched on | m/s | −100 ≤ v0 ≤ 100 (as V02); swept model only | 0 |

**Cross-field constraints** `[New]`: (1) ζ = c/cc ≤ 20 (V02's rule); (2) r = ω/ωn ≤ 20, so that the response curve and the traces can be drawn and checked (the forcing period is then at least Tn/20); (3) for the swept model, and for the steady amplitude X of the static model: X ≤ 1 m, the swing limit of V01 and V02 (2.5; the static model still returns MF and φ when X > 1 m and omits X with a reason); (4) for the swept model with ζ > 0 or r ≠ 1: the free part's own size √(xs² + m vs²/k) ≤ 1 m, where xs = x0 + X sin φ and vs = v0 − ωX cos φ (2.3), and |vs| ≤ 100 m/s, so that V02's swing rule and velocity range hold for the start it is handed; (5) for the swept model with c = 0 and r = 1: no steady swing exists, and each query time must satisfy (X0/2)(1 + ωn t) + √(x0² + m v0²/k) ≤ 1 m (the growing swing's bound, 2.3); a later time is `unsupported` (2.5). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`.

The force must be greater than zero: a negative F0 is the same force half a cycle later, and a zero force is V02's free motion. The forcing frequency must be greater than zero: with a sine force, ω = 0 is no force at all, so the slow-push displacement X0 is the limit of the steady swing as r → 0, not a state of the model (finding 5.5-F6).

### 2.3 Derivation `[Memory]` (signed, SI)

**Equation of motion.** The block is at x with velocity v. The spring pulls it back with −k x (V01 2.4), the damper resists with −c v (V02 2.4), and the applied force is F0 sin ωt along +x. Newton's second law along +x:

  m x″ + c x′ + k x = F0 sin ωt,  x(0) = x0, x′(0) = v0.  (1)

With ωn = √(k/m) (V01's), cc = 2 m ωn and ζ = c/cc (V02's), the frequency ratio r = ω/ωn and the slow-push displacement X0 = F0/k (the displacement the same force would give if it were applied slowly and held; VQ5; not called δst, which V01 uses for the weight), equation (1) divided by k is x″/ωn² + (2ζ/ωn) x′ + x = X0 sin ωt.

**Steady part.** Try x_p = X sin(ωt − φ). Substituting and matching the sine and cosine terms of ωt:

  X (k − mω²) = F0 cos φ,  X c ω = F0 sin φ.  (2)

Squaring and adding, and dividing:

  X = F0 / √((k − mω²)² + (cω)²),  φ = atan2(cω, k − mω²),  (3)

and in r and ζ (divide by k):

  MF = X/X0 = 1 / √((1 − r²)² + (2ζr)²),  φ = atan2(2ζr, 1 − r²).  (4)

Because sin φ = X cω/F0 ≥ 0, the lag lies between 0 and 180°: below 90° when r < 1, exactly 90° at r = 1 for every ζ > 0, above 90° when r > 1 (VQ4). Units: X0 is a length, MF and r have no unit. The same pair comes from phasor algebra: X e^(−iφ) = F0/(k − mω² + icω) (route B, v03:L328, L329).

**The three parts of the curve.** For r ≪ 1 the spring alone resists: MF → 1, φ → 0, the mass follows the force in step with the slow-push swing X0 (v03:L18). For r ≫ 1 the mass has no time to follow: MF ≈ 1/(r² − 1) → 0 and φ → 180°, so the mass moves opposite to the force with a small swing (v03:L19, L20). Near r = 1 the spring force and the mass's inertia cancel, k − mω² ≈ 0, and only the damper term cω limits the swing: at r = 1 exactly, MF = 1/(2ζ) and φ = 90°.

**Peak, resonance and the damped frequency (VQ8).** "Resonance" means forcing at r = 1. The "peak" is where MF is largest: setting the derivative of (1 − r²)² + (2ζr)² to zero gives r² = 1 − 2ζ², so

  r_peak = √(1 − 2ζ²),  MF_max = 1 / (2ζ √(1 − ζ²)),  for ζ < 1/√2;  (5)

for ζ ≥ 1/√2 there is no peak: MF falls from 1 at r = 0 for every r > 0 (v03:L30 to L32). Three frequencies are therefore different and must be named apart: the peak frequency ωn √(1 − 2ζ²), the damped frequency ωd = ωn √(1 − ζ²) of V02, and ωn itself; for ζ > 0, ω_peak < ωd < ωn. For the preset: 19.80, 19.90 and 20.0 rad/s, with swings 100.5, 100.4 and 100 mm (v03:L5, L34). MF_max does not depend on F0, so neither does the peak frequency: a larger force scales the whole curve and moves nothing (v03:L35; M-d).

**Half-power points.** Where MF = MF_max/√2: r² = 1 − 2ζ² ∓ 2ζ√(1 − ζ²) (More only; v03:L33).

**Whole motion.** The general solution of (1) is the steady part plus a free motion of (1) with the force removed, which is V02's damped free response. Its start is fixed by the start of the whole motion:

  x(t) = X sin(ωt − φ) + x_free(t), where x_free is V02's response from xs = x0 + X sin φ, vs = v0 − ωX cos φ.  (6)

For 0 < ζ < 1 this is the chapter plan's printed form x = X sin(ωt − φ) + e^(−ζωn t)[A cos ωd t + B sin ωd t] with A = xs and B = (vs + ζωn A)/ωd (checked equal, v03:L339). The free part shrinks as e^(−ζωn t), so it dies away and leaves the steady part, which does not depend on x0, v0 (M-e; P108). At c = 0 and r ≠ 1, V02 hands the free part back to V01 (V02 2.7), and the whole motion from rest is (X0/(1 − r²))(sin ωt − r sin ωn t) (v03:L68 to L71): two swings at different rates that never die away. Their sum swells and fades every 2π/|ωn − ω| (beating), up to X0/|1 − r| (v03:L72, L73).

**No damper, forced at r = 1 (VM3).** With c = 0 and ω = ωn, equations (2) have no solution: k − mω² = 0 and cω = 0, but F0 ≠ 0. No steady swing exists. A particular solution grows with time instead: x_g = −(X0/2) ωn t cos ωn t, and from rest

  x(t) = (X0/2)(sin ωn t − ωn t cos ωn t),  (7)

whose swing grows by X0 ωn/2 in every second (v03:L61 to L65; ch:L137 to L141). It is bounded at every finite time by (X0/2)(1 + ωn t), which reaches 1 m for the preset at 4.95 s (v03:L66, L160). With a start x0, v0 the V01 free response from x0, v0 is added. The swing is never infinite (M-a): it is finite at every instant and grows without limit only as time goes on. Close to r = 1 with a very small damper the steady swing is finite but large: ζ = 0.001 gives 10 m at r = 1 for the preset, outside the model's swing limit (v03:L162).

**Time for the start to die away.** The start has died away when the free part stays within 5 % of the steady swing for good: the last time |x_free| ≥ 0.05 X, which is V02's band time for the free part with the band b = 0.05 X (2.6). For the preset at r = 1 from rest it is 1.45 s, the same as V02's band time for the V02 preset released from 20 mm with a 1 mm band, because both are 5 % of a release at rest from the same rig (v03:L349; V02 5.1 F1). **Short form** (VE2): from rest at r = 1 the free part starts with the size of X, so it is down to 5 % after about ln(20)/(ζωn), 1.50 s for the preset, 3.4 % above the exact value. Away from r = 1 the start part begins smaller or larger than X and the short form is poor: 40 % high at r = 0.5, 18 % low at r = 2 (v03:L349 to L351). The plan's "first reaches 95 %" (1.56 s for the preset) is meaningful only for a start from rest at r = 1, where the swing grows steadily; at r = 0.5 the swing passes 95 % of X after 0.16 s while the start is still large (v03:L350; finding 5.5-F4).

### 2.4 Equations and outputs

Static model `v03-steady-response`:

| Output | Definition | Unit (display, VS4) | Applies when |
|---|---|---|---|
| `naturalFrequencyRadPerS` ωn | V01's output for the same m, k (consumed) | rad/s (3 s.f.) | always |
| `criticalDampingNsPerM` cc, `dampingRatio` ζ | V02's outputs (consumed) | N·s/m; number (3 s.f.) | always |
| `dampedFrequencyRadPerS` ωd | V02's output (consumed) | rad/s (3 s.f.) | ζ < 1 |
| `frequencyRatio` r | ω/ωn | number (3 s.f.) | always |
| `slowPushDisplacementM` X0 | F0/k | m (mm, 3 s.f.) | always |
| `magnificationFactor` MF | (4) | number (3 s.f.) | not (c = 0 and r = 1) |
| `steadyAmplitudeM` X | X0 · MF | m (mm, 3 s.f.) | as MF, and X ≤ 1 m |
| `lagRad`, `lagDeg` φ | (4); for c = 0: 0 if r < 1, π if r > 1 | rad; degrees to 0.1° | not (c = 0 and r = 1) |
| `lagTimeS` | φ/ω, how long the displacement's top comes after the force's top | s (3 s.f.) | as φ; More only |
| `peakFrequencyRadPerS`, `peakRatio`, `peakMagnification`, `peakAmplitudeM` | (5); ω_peak = ωn r_peak; X_peak = X0 MF_max | rad/s; number; number; m | 0 < ζ < 1/√2 (X_peak also ≤ 1 m) |
| `magnificationAtNaturalFrequency` | 1/(2ζ), exact at r = 1; "Short form" for the peak with error (MF_max − 1/(2ζ))/MF_max | number; % | ζ > 0 |
| `halfPowerRatios` r1, r2 and `halfPowerShortForm` (r2 − r1)/2 | 2.3 | numbers | 0 < ζ < 1/√2; More only |
| `state` | `steady` or `no-steady-swing` (c = 0 and r = 1 exactly) | words | always |

Swept model `v03-forced-harmonic` (query t, 0 ≤ t ≤ 60 s):

| Output | Definition | Unit | Applies when |
|---|---|---|---|
| every static output | as above | | as above |
| `freePartStart` xs, vs | 2.3 (6); with them their size √(xs² + (vs/ωn)²) | m, m/s | not (c = 0 and r = 1) |
| `startShortFormErrorPercent` | (short form − searched time)/searched time | % | both times exist and the searched time is above 0 |
| `swingLimitTimeS` | the last time at which the bound of 2.2 (5) is within 1 m | s | c = 0 and r = 1, and the bound is within 1 m at t = 0 |
| `startDiedAwayTimeS` | V02's band time for the free part with b = 0.05 X | s (3 s.f.) | c > 0, 0.05 X ≥ 1 × 10⁻⁶ m (V02's smallest band), result ≤ 60 s |
| `startDiedAwayShortFormS` | ln(20)/(ζωn), labelled "Short form" | s (3 s.f.) | 0 < ζ < 1 |
| `firstReach95S` | first t with \|x(t)\| ≥ 0.95 X | s (3 s.f.) | x0 = v0 = 0, r = 1 exactly and c > 0; More only |
| `growthPerSecondM` | X0 ωn/2 | m/s (mm per second) | c = 0 and r = 1 |
| `beatPeriodS`, `beatLargestM` | 2π/\|ωn − ω\|; X0/\|1 − r\| | s; m | c = 0, r ≠ 1, x0 = v0 = 0 |
| query `displacement` x(t), `velocity` v(t), `acceleration` a(t) | (6) or (7); a = (F0 sin ωt − c v − k x)/m | m (mm), m/s, m/s² | 0 ≤ t ≤ 60 s and, for c = 0 at r = 1, constraint (5) of 2.2 |
| query `force` F(t) | F0 sin ωt | N | as x(t) |
| query `steadyPart` x_p(t), `startPart` x_free(t) | X sin(ωt − φ); V02's query | m | not (c = 0 and r = 1) |
| query `startShareLeft` | e^(−ζωn t), the factor by which the start part's swing has shrunk | number (%) | 0 < ζ < 1 |
| query `swingBoundM` | (X0/2)(1 + ωn t) + √(x0² + (v0/ωn)²): the swing has not passed this distance from rest | mm (1 d.p.) | c = 0 and ω = ωn |
| helper `dampingFromResonance` | from m, k, F0 and the swing X measured at ω = ωn: MF = X/(F0/k), ζ = 1/(2 MF), c = 2ζ√(km) | number, N·s/m | 0 < X ≤ 1 m |

An output that does not apply is omitted from the run, with an applicability record holding the reason sentence of 2.6, never a zero or a filler value (master S2). Signed values appear only in More and in Solved problems; learner sentences give sizes with the direction in words (VC7).

### 2.5 Invalid, boundary and not-applicable states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| No steady swing (named state, VM3) | c = 0 and r = 1 exactly | run `valid`, state `no-steady-swing`; MF, X, φ, peak, free-part start and start-died-away time `singular`, `v03.no-steady-swing`, omitted with the sentence; the whole motion (7) is returned | "With no damper, forced at its own natural frequency, the mass has no steady swing: the swing grows by {growth} every second. It is never infinite, but it does not stop growing." On the response curve (VP5): a gap at r = 1 with the label "No steady value: the swing keeps growing" |
| Growing swing beyond the limit | c = 0, r = 1 and constraint (5) of 2.2 fails at the query time | query `unsupported`, `v03.swing-beyond-limit` | "By {t} s the swing would be more than 1 m, outside this model." (preset: after 4.95 s; v03:L66) |
| Steady swing too large | X > 1 m (swept model) | `invalid-input`, `v03.swing-too-large` | "With this force and this forcing speed the steady swing would be more than 1 m. Choose a smaller force, more damping or a speed further from the natural frequency." (preset with c = 0 at 19.9 rad/s: 2.01 m; v03:L158) |
| Steady swing too large (static model) | X > 1 m | MF and φ returned; X omitted, `v03.swing-beyond-limit` | "The swing would be more than 1 m: the curve shows the magnification only." |
| Start too large | constraint (4) of 2.2 fails | `invalid-input`, `v03.start-too-large` | "This start would swing the mass more than 1 m before the steady motion takes over. Choose a smaller start." |
| Force not positive | F0 ≤ 0 | `invalid-input`, `v03.force-not-positive` | "Choose a force greater than zero. With no force there is nothing to drive the swing: see Free damped vibration." |
| Forcing speed not positive | ω ≤ 0 | `invalid-input`, `v03.forcing-not-positive` | "Choose a forcing speed greater than zero." |
| Forcing too fast | r > 20 | `invalid-input`, `v03.forcing-too-fast` | "This forcing speed is more than 20 times the natural frequency. Choose a slower one." |
| Negative damping, mass, spring, damper too large | as V02 2.6 | `invalid-input` with V03's own codes `v03.damping-negative`, `v03.mass-not-positive`, `v03.stiffness-zero`, `v03.stiffness-negative`, `v03.damping-too-large` | V02's sentences |
| Outside the range | any value outside 2.2 | `invalid-input`, `v03.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key | `invalid-input`, `v03.not-valid` | "Enter a number for {quantity}." |
| No peak | ζ ≥ 1/√2 | peak outputs and half-power points not applicable | "There is no peak: with this much damping the swing is largest for the slowest forcing and gets smaller as the speed rises." |
| No damper (c = 0, r ≠ 1) | c = 0 | MF, X, φ valid (φ = 0 or 180°); peak, half-power, start-died-away times not applicable | Start-died-away: "With no damper the starting swing never dies away: it beats with the steady swing." Peak: "With no damper the curve has no top: it rises without limit towards the natural frequency." |
| No lower half-power point | 1 − 2ζ² ≤ 2ζ√(1 − ζ²), that is ζ ≥ sin(π/8) = 0.383 | `halfPowerRatio1` and the short form not applicable; r2 is still given | "There is no lower half-power point: the curve starts above that height." |
| Search did not finish | the 200-halving cap of 2.7, or more than 200 000 scan steps | `nonconverged`; the start-died-away time has `v03.start-time-not-converged` | "The time for the start to die away could not be found." For 95 %: "The time to reach 95 % could not be found." |
| 95 % not reached in time | the first time is later than 60 s | `firstReach95S` `unsupported` | "The swing has not reached 95 % after 60 s." |
| Unknown snapshot | another model, version, convention, setting or upstream model version | `unsupported`, `v03.not-valid` | "This case was not made for this version of the model." |
| Not from rest at r = 1 | `firstReach95S` outside its case | not applicable | "Only used for a start from rest at the matching speed: elsewhere the swing can pass 95 % while the start is still large." |
| Steady swing too small to time | 0.05 X < 1 × 10⁻⁶ m | `startDiedAwayTimeS` not applicable | "The steady swing is less than 0.02 mm, too small to time its start." |
| Start-died-away time beyond the domain | later than 60 s | `unsupported`, `v03.start-time-out-of-range` | "The start is still more than 5 % of the steady swing after 60 s." |
| Query outside time range | t < 0 or t > 60 s | query `unsupported`, `v03.time-out-of-range` | Export and tests only: "Time must be from 0 s to 60 s." |
| End of the time axis | playback reaches the end | not a model state | "The trace has reached the end of the time axis. Press Reset this to start again." |
| Off the scale (A003) | the undamped trace reaches the top of the fixed scale | not a model state | "The swing has gone off the scale and is still growing: {x} mm at {t} s." |

There are **no events** (no stop, impact or contact). The only singular state is the named one; it is reached only at c = 0 and r = 1 exactly, and the response is continuous on either side: for ζ = 10⁻⁶ the preset at r = 1 has MF = 500 000 and φ = 90° (v03:L163), and for c = 0 the lag jumps from 0 to 180° across r = 1 (v03:L164, L165). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.6 What V03 owns, what it consumes, and who may consume it (candidate, not frozen)

V03 owns exactly these equations (master P2):

1. The steady response to F0 sin ωt: r, X0, MF, X, φ (with its convention), the lag time, the steady part x_p(t), and the named state with no steady swing.
2. The peak (5), the no-peak condition ζ ≥ 1/√2, MF at r = 1 and its use as a short form for the peak, the half-power points and their short form.
3. The whole motion (6) as the steady part plus the free part from the cancelling start; the growing motion (7) at c = 0, r = 1; the beating quantities.
4. The start-died-away definition (band 0.05 X on the free part), its short form ln(20)/(ζωn), the start share e^(−ζωn t) and the first-reach time of 95 %.

V03 consumes:

| From | Item | Used for | How |
|---|---|---|---|
| V01 (V01 2.7) | item 1: ωn | r, X0 ωn/2, beating | the `naturalFrequencyRadPerS` output for the same m, k |
| V01 | item 2: the undamped free response | the free part when c = 0 | not called by V03 directly: V02 hands it on (V02 2.7) |
| V02 (V02 2.7) | items 1 and 2: cc, ζ, ωd | MF, φ, the peak, the damped frequency compared with the peak | outputs of V02's `solve` for the same m, k, c |
| V02 | item 3: the free response | x_free in (6) | V02's `solve` and `query` with x0 = xs, v0 = vs from 2.3 (6) |
| V02 | item 5: the band time | `startDiedAwayTimeS` | V02's band time with `bandM` = 0.05 X, when that is at least V02's smallest band, 1 × 10⁻⁶ m (2.4) |

V03 does not re-derive ωn, cc, ζ, ωd, the free damped or undamped motion, or the band search. The snapshot records the identities of both consumed models (`v01-free-undamped` 0.1.0, `v02-free-damped` 0.1.0), so that a run is reproducible only with the same V01 and V02.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)` for `v03-forced-harmonic`; `evaluate(inputs)` for the static `v03-steady-response`, and two static entries beside it: `steadyMotion(inputs, tSI)` (the force and the steady swing at a time, none where there is no steady value) and `firstReachLevel(parametersSI, levelM)` (the first time the whole motion reaches a distance from rest). Snapshot: topicId `V03`, modelId, modelVersion `0.1.0`, schemaVersion 1, conventionId `V-x-eq-v1`, solverConfig `{ "modelV01": "0.1.0", "modelV02": "0.1.0" }`: the versions of the models called. These seven fields are the whole record; the phase convention `V-force-sine-lag-v1` `[New]` belongs to the model version.

Candidate consumers (the chapter plan's VM1 edges; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Does not take from V03 |
|---|---|---|
| V04 | item 1 (X, φ, MF, r for c ≥ 0, with the named state at c = 0, r = 1, which V04's transmissibility inherits). V04 forms its own cycle from the amplitude and lag (V04 5.5-F18); in its moving-support variant it calls V03 with F0 := kY, so V04 must keep kY inside V03's F0 range (2.2) | transmissibility, the force on the floor, base motion (V04 owns them) |
| V05 (candidate edge; VM1 names none) | item 1 for one mass with c = 0: the steady response of the machine alone, `machineAloneAmplitudeM` and its named state (V05 2.6, 5.5-F2) | the two-mass forced response (V05 owns it) |

If V04 needs the steady response at r above 20 or a swing limit above 1 m, that is a change to this file, not a second forced-response formula in V04.

### 2.7 Sampling, cursor, search and query policy

| Item | Policy |
|---|---|
| Query coordinate (swept model) | Time t in seconds since the force was switched on; 0 ≤ t ≤ 60 s inclusive (as V02); every displayed or exported value is an exact closed-form query of (6) or (7), with the free part from V02's query |
| Forcing frequency (VM5) | Not a query coordinate. Each forcing frequency is a separate evaluation of the static model (finding 5.5-F7) |
| Response curve grid | r from 0 to 3 in steps of 0.005 (601 points), with r_peak (when it exists) and r = 1 added: 602 points for the preset (v03:L46). The r = 0 point is the limit MF = 1, φ = 0, labelled as the limit, not a run. For c = 0 the point r = 1 is a gap (2.5). Joining with straight lines is display only: largest chord error 3.1 × 10⁻⁴ of MF_max at ζ = 0.1 and 1.2 × 10⁻³ at ζ = 0.05 (v03:L46, L47). The phase curve uses the same grid |
| Learner's speed steps (A001) | ω from 0 to 60 rad/s in steps of 1 rad/s (r steps of 0.05 for the preset); each step is a committed case and adds one exact point to the drawn curve. The hold mark keeps the largest swing among the learner's steps: on the 1 rad/s grid it is 100 mm at 20 rad/s, 0.504 mm below the true peak of 100.5 mm at 19.8 rad/s (v03:L45). The true peak is shown in More and is never found by searching the learner's points |
| Peak | Closed form (5) only. A golden-section search on MF fixes the peak's height to 4 × 10⁻¹⁶ but its position only to 6 × 10⁻⁸ (v03:L334, L335; the chapter's search: 4.0 × 10⁻⁷, ch:L347), because MF is flat at its top. A bisection on the sign of the derivative agrees with (5) to 3.9 × 10⁻¹⁶ (v03:L332). Fixtures use (5); a search's peak position is never a fixture (finding 5.5-F3) |
| Start-died-away search | V02's band search (V02 2.8) on the free part, with b = 0.05 X, cap 200 halvings, `nonconverged` at the cap |
| First reach of 95 % | Scan \|x(t)\| in closed form at steps of 1/400 of the shorter of 2π/ωn and 2π/ω, then bisection on \|x(t)\| − 0.95 X, at most 200 halvings, stopping below 10⁻¹² Tn; `nonconverged` at the cap. Applies only in the case of 2.4 |
| Time axes of the Experiment | A002: 0 to 2π/10 = 0.628 s (one, two and four forcing periods at 10, 20, 40 rad/s; v03:L144). A003: 0 to 3 s (v03:L146) |
| Trace samples | Equal steps, both ends included; N = 200 × ⌈axis/Tn⌉ intervals with the undamped Tn: A003 2000 intervals, step 1.5 ms (v03:L147); A002 400 intervals. Cursor, metrics, tables, sentences, grading and export never interpolate |
| Cursor | Not a parameter (master S3). It follows playback and the scrubber in More; a new committed case keeps the cursor time if it is on the axis, otherwise resets it to 0 |
| Export grid | The trace samples plus the cursor row (time runs); the curve grid of this table plus the learner's points (response curve); the grid is recorded in the export (E2) |

## 3. Teaching content and experiment design

### 3.0 Content blocks (Phase B, `draft/content.md`, content version 0.3)

The lesson manuscript holds every learner-facing block of this section, in learner language (master L2), each under a marker `<!-- block: ID kind: ... -->` whose ID is that of this section.

| Section | Block IDs in `draft/content.md` | Designed in |
|---|---|---|
| Overview | V03-OV1 (question, guess, prior link, outcomes), V03-SCOPE, V03-SYM | 3.1 |
| Concepts | V03-C1 to V03-C8 (each with a quick check) | 3.2 |
| Experiment | V03-A001, V03-A002, V03-A003 | 3.3 |
| Solved problems | V03-P001 to V03-P005 (worked), V03-P006 to V03-P010 (practice: hints, full solution, slip feedback) | 3.4 |
| Assessment | V03-P101 to V03-P108 (answer, hints, slip feedback, solution line) | 3.5, 3.6 |
| Recap | V03-RC1 | 3.7 |
| Figures | V03-FIG1 to V03-FIG7 (briefs in words and text alternatives; no image files) | 3.1 to 3.3, 4 |

Every number of the manuscript is printed by `reference/v03_reference.py`; the values used only in the manuscript and the fixtures (whole-degree lags, the second damper's peak speed, the estimate intervals, slip values, the bounds of F13) are its section 13. The fixture data `draft/fixtures.json` is written by `reference/make_fixtures.py` from the reference output (5.1).

### 3.1 Overview (route `intro`)

- **Application and question.** The machine with one bad speed (1.3) and the driving question. Figure V03-FIG1 (original, procedural): the V02 rig drawn horizontally (VC3, VD-8) with a force arrow on the block, labelled "F0 sin ωt"; the x axis with its zero at the rest position and "+x" to the right; labels "2.50 kg", "1000 N/m" and "10 N·s/m". "The matching speed", wherever a learner sentence uses it, is defined at first use as forcing at the natural frequency (ω = ωn).
- **Prerequisite refresher.** "In Free damped vibration the same mass, spring and damper swung and died away. Now a small force pushes the mass to and fro, again and again, at a rate you choose." Links to V01 and V02.
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 50 minutes" (VD-11).
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment rig, a trace or a curve from the model in the same style (original, procedural).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| V03-C1 | A force that repeats | "The force pushes right, then left, then right again: F0 sin ωt. F0 is its size, 20 N on the rig (2.50 kg on 1000 N/m with the 10 N·s/m damper, ζ = 0.1). ω is how fast it repeats, in rad/s; one push and pull takes 2π/ω seconds. Push slowly and hold, and 20 N moves the mass 20.0 mm: we call that the slow-push displacement X0 = F0/k." | V03-FIG2: the force against time, one cycle, with F0 and the period marked | — | "If the same force repeats twice as fast, is its size different?" |
| V03-C2 | Slow forcing: the spring does the work | "When the force repeats slowly, the spring alone resists it. The mass follows the force in step, and its swing is close to X0: 21.3 mm at 5 rad/s, only 3° behind." (ch:L103; v03:L359) | V03-FIG3 (part 1): force arrow and mass together, slow case | M-c | "Forcing very slowly, how far will 20 N move the mass?" |
| V03-C3 | Fast forcing: the mass cannot keep up | "When the force repeats fast, the mass has no time to follow. It swings very little and moves opposite to the force: at 60 rad/s only 2.49 mm, 176° behind, almost half a cycle." (ch:L114; v03:L362) | V03-FIG3 (part 2): force arrow right while the mass is left of centre | M-c | "Forcing very fast, will the mass move with the force or against it?" |
| V03-C4 | Forcing near the natural frequency | "Near 20 rad/s, the rig's own rate, the spring and the mass's inertia cancel, and only the damper holds the swing back. At 20 rad/s the swing is 100 mm, five times the slow push. With half the damping it would be ten times." (ch:L108, L117) | V03-FIG4: the preset response curve (VP2) with the r = 1 line | M-a | "If the damper were removed, how big would the swing at 20 rad/s become?" |
| V03-C5 | The magnification factor and the peak | "The magnification factor MF = X/X0 says how many times larger the swing is than the slow push: MF = 1/√((1 − r²)² + (2ζr)²), with r = ω/ωn. The spring and the inertia give the part 1 − r², the damper the part 2ζr a quarter cycle apart, so they add like the two sides of a right angle. The largest swing is not exactly at the natural frequency: it is a little below, at r = √(1 − 2ζ²). For the rig: 19.8 rad/s and 100.5 mm, against 100 mm at 20.0 rad/s. The damped frequency of Free damped vibration, 19.9 rad/s, is a third value. With ζ of 0.707 or more there is no peak at all. A force twice as large doubles every swing but moves the peak nowhere." Side note: the measured swing at r = 1 gives ζ = 1/(2 MF) exactly (P003) | V03-FIG5: curves for ζ = 0.1 and 0.2 (v03:L37), peak marks and the three frequencies marked on the r axis | M-b, M-d | "With more damping, does the peak move to a higher or a lower speed?" |
| V03-C6 | The lag | "The mass reaches its top a little after the force does. The lag φ is that delay, as an angle: φ = tan⁻¹(2ζr/(1 − r²)), between 0° and 180°: it is the angle of the right triangle with sides 1 − r² and 2ζr; above r = 1 the calculator gives a negative angle and 180° is added. Below the natural frequency it is less than 90°, above it more than 90°, and at r = 1 it is exactly 90°, a quarter cycle, for any damper." | V03-FIG6: the phase curve under the response curve (VP4), the 90° line | M-c | "At the matching speed, when the force is largest, where is the mass?" (at the centre, moving fastest) |
| V03-C7 | The start dies away | "When the force is switched on, the motion is the steady swing plus a free swing of Free damped vibration. The free swing dies away as e^(−ζωn t); what is left does not depend on how the motion started. On the rig, forced at 20 rad/s from rest, the start has died away (within 5 % of the steady swing for good) after 1.45 s; the short form ln(20)/(ζωn) gives 1.50 s." (v03:L349) | V03-FIG7: the start-from-rest trace with the steady part dashed and the start part beneath it | M-e | "Started from 30 mm instead of from rest, will the steady swing be larger?" |
| V03-C8 | No damper: a swing that grows | "With no damper, forced at exactly its own frequency, the mass has no steady swing. The swing grows by X0 ωn/2 every second: 200 mm per second on the rig. It is never infinite at any moment; it just never stops growing, until something breaks or stops it." (ch:L141) | V03-FIG7 (part 2): the growing trace (7) with its straight bounding lines | M-a | "After 3 s with no damper, is the swing infinite, or a number of millimetres?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision VD-2). Controls: Play, Reset this, one activity action, More, Next (five at most, X1, V2). The stage shows the rig with its force arrow and, beside it, either one response curve that the learner builds point by point (A001, plot-first, master U2) or one empty time axis on which the motion draws its own trace (A002, A003): the VN5 exception, nothing more on entry. On entry at most the two rig figures "2.50 kg" and "1000 N/m". No Plant visit (VN4, VD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (V03-A001) | Sweep the forcing speed | "Raise the forcing speed step by step and watch how far the mass swings." | The speed control: a slider from 0 to 60 rad/s in steps of 1 rad/s, the arrow keys, or − and + buttons (X9); each step shows the steady swing on the rig and adds a point to the curve; the hold mark "largest so far" (VP6) | After the learner has passed 20 rad/s: "The swing is largest near 20 rad/s: 100 mm, five times what the same force does when it is applied slowly." (ch:L108) | The table of 3.3 below (ch:L103 to L114); the true peak "19.8 rad/s, 100.5 mm" and the damped frequency "19.9 rad/s" marked (v03:L34); the curve for a heavier damper, 20 N·s/m (ζ = 0.2: peak 51.0 mm at 19.2 rad/s; v03:L37); twice the force: "200 mm at 20 rad/s, the peak still at 19.8 rad/s" (ch:L126); the phase curve |
| 2 (V03-A002) | Watch the lag | "Choose a slow, a matching and a fast forcing speed, and compare the force arrow with the mass." | What-if selector: 10, 20, 40 rad/s; Play | 20 rad/s: "At the matching speed the mass is a quarter of a cycle behind the force." 10 rad/s: "The mass moves almost in step with the force, 8° behind." 40 rad/s: "The mass moves almost opposite to the force, 172° behind." (ch:L104, L108, L113; v03:L360, L361) | Force and displacement traces on one time axis (VP1); the lag as a time: 0.0133 s, 0.0785 s, 0.0752 s (v03:L145); the phase curve with the three points |
| 3 (V03-A003) | Start from rest | "Switch the force on at 20 rad/s and watch the swing grow." | Action button Switch on (Play then plays); what-if: Remove the damper | "The swing grows for about a second and a half and then stays at 100 mm." No damper: "With no damper the swing never settles: it grows by 200 mm every second." (ch:L141) | The steady part and the start part drawn separately; "The start has died away (within 5 mm of the steady swing for good) after 1.45 s; the short form ln(20)/(ζωn) gives 1.50 s; the swing first reaches 95 mm at 1.56 s." (v03:L349; ch:L134); the start left after 1, 2, 3 s: 13.5 %, 1.83 %, 0.248 % (ch:L135); no damper: 78.5 mm at 0.5 s, 274 mm at 2.0 s, 568 mm at 3.0 s (ch:L137 to L140); no damper at 18 rad/s: "The swing swells and fades every 3.14 s, up to 200 mm, about a steady part of 105 mm." (ch:L147) |

Preset table for A001 More (m = 2.5 kg, k = 1000 N/m, c = 10 N·s/m, ζ = 0.1, F0 = 20 N, X0 = 20.0 mm; ch:L101 to L114; v03:L6 to L17):

| r | ω (rad/s) | MF | X (mm) | Lag φ |
|---|---|---|---|---|
| 0.25 | 5 | 1.07 | 21.3 | 3.1° |
| 0.5 | 10 | 1.32 | 26.4 | 7.6° |
| 0.75 | 15 | 2.16 | 43.2 | 18.9° |
| 0.9 | 18 | 3.82 | 76.4 | 43.5° |
| 0.95 | 19 | 4.68 | 93.7 | 62.8° |
| 1 | 20 | 5.00 | 100 | 90.0° |
| 1.05 | 21 | 4.28 | 85.6 | 116.0° |
| 1.1 | 22 | 3.29 | 65.8 | 133.7° |
| 1.25 | 25 | 1.62 | 32.5 | 156.0° |
| 1.5 | 30 | 0.778 | 15.6 | 166.5° |
| 2 | 40 | 0.330 | 6.61 | 172.4° |
| 3 | 60 | 0.125 | 2.49 | 175.7° |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| V03-A001 | LO2, LO3 (main), LO1 | Speed 0 rad/s, rig at rest; empty curve axes r 0 to 3 (0 to 60 rad/s on the second row), MF 0 to 6 with "times the slow push" as its words (VP2); the r = 1 line | Explored after the speed has passed 25 rad/s, so that the peak lies behind; no score (X7) | The observation sentence; at 0 rad/s "No force is acting yet: raise the speed." | P001, P002, P007, P105, P106 |
| V03-A002 | LO2 (main) | 10 rad/s chosen, paused; time axis 0 to 0.628 s, displacement ±125 mm (100 mm is 80 % of the half-height, VP1; v03:L144), force ±25 N on its own printed scale | Explored after all three speeds have been played for one axis | The sentence for each choice | P006, P102, P103, P104 |
| V03-A003 | LO4 (main) | 20 rad/s, at rest, force off; time axis 0 to 3 s, displacement ±125 mm | Explored after one Switch on that reaches 3 s, with the damper | The observation sentence; the no-damper trace stops at the top of the scale at 0.623 s with the "Off the scale" sentence of 2.5 (v03:L67; finding 5.5-F8) | P004, P005, P009, P010, P107, P108 |

Handle details. The speed slider moves in whole rad/s; each change is a committed case and the rig shows the steady swing at once (labelled "steady swing"; the start is the topic of A003). Points are added to the curve only for speeds the learner has visited; the curve is never completed for them. A002 and A003 show the force arrow (CX-11) beside the block, its length in proportion to F(t) on its printed scale. The guess, where offered, is a choice before Play, never marked (X5): A001 "largest below, at, or above 20 rad/s", A002 "in step / a quarter behind / opposite", A003 "the swing grows and settles / grows for ever / starts at full size".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Steady amplitude and lag from m, k, c, F0, ω | P001 | P006 |
| M2 The swing at the natural frequency and at the peak | P002 | P007 |
| M3 Damping from a resonance test | P003 | P008 |
| M4 How long the start takes to die away | P004 | P009 |
| M5 No damper: the growing swing and beating | P005 | P010 |

Mapping to the chapter plan's case names: P001 = plan V03-W1, P002 = V03-W2, P006 = V03-P1, P008 = V03-P2, P009 = V03-P3. P003, P004, P005, P007 and P010 are new in this file (finding 5.5-F9). All are `[New]` cases: source disposition **replaced**. Difficulty: P001, P002, P003 introductory; the rest intermediate. Presentation, hints, Check and reveal as V02 3.4 (master U8). Each case opens the exact case in the Experiment where the rig can show it. Answers are checked with the rule of 3.6. Every start is from rest unless stated.

**V03-P001 (worked; M1).** A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m is pushed by a force of 50 N at 15 rad/s. Find the steady amplitude and the lag.
1. ωn = √(k/m) = √400 = 20.0 rad/s; cc = 2√(k m) = 400 N·s/m; ζ = 40/400 = 0.100.
2. r = ω/ωn = 15/20 = 0.750; X0 = F0/k = 50/4000 = 12.5 mm.
3. 1 − r² = 0.4375; 2ζr = 0.150; √(0.4375² + 0.150²) = 0.4625; MF = 1/0.4625 = 2.16.
4. X = X0 · MF = 12.5 × 2.162 = 27.0 mm.
5. φ = tan⁻¹(0.150/0.4375) = 18.9°: below the natural frequency, so less than 90°.
Answers: 27.0 mm; 18.9° behind the force (ch:L149 to L151; v03:L80 to L83). Interpretation: the force repeats at three quarters of the natural rate, and the swing is already more than twice the slow push.

**V03-P002 (worked; M2).** The same system. Find the amplitude and lag at ω = ωn, the forcing frequency and amplitude at the peak, and the damped frequency.
1. At ω = ωn: r = 1, MF = 1/(2ζ) = 5.00, X = 62.5 mm, φ = 90.0°.
2. Peak: r_peak = √(1 − 2ζ²) = √0.98 = 0.990; ω_peak = 19.8 rad/s (3.15 Hz); MF_max = 1/(2ζ√(1 − ζ²)) = 5.03; X = 62.8 mm; at the peak the lag is 84.2°.
3. ωd = ωn √(1 − ζ²) = 19.9 rad/s: the peak is below both ωd and ωn.
Answers: 62.5 mm at 90.0°; peak at 19.8 rad/s, 62.8 mm; ωd 19.9 rad/s (ch:L152 to L158; v03:L84 to L90). Interpretation: the peak is only 0.5 % higher than the swing at ωn here; with more damping the difference grows (C5).

**V03-P003 (worked, new; M3).** A block of 8 kg on 7200 N/m is forced by 18 N at its natural frequency, and the steady swing is measured as 30 mm. Find ζ and c.
1. ωn = √(7200/8) = 30.0 rad/s; X0 = 18/7200 = 2.50 mm.
2. MF = X/X0 = 30/2.5 = 12.0.
3. At r = 1 exactly, MF = 1/(2ζ), so ζ = 1/(2 × 12) = 0.0417 (exact, not a short form, because the test is at r = 1).
4. cc = 2√(k m) = 480 N·s/m; c = ζ cc = 20.0 N·s/m.
Check forward: these values give 30.0 mm at 90.0° (v03:L91 to L93). Answers: 0.0417; 20.0 N·s/m. Wrong route shown: ζ = 1/MF = 0.0833 forgets the 2 and doubles the damper.

**V03-P004 (worked, new; M4).** A block of 4 kg on 1600 N/m with a damper of 24 N·s/m is at rest when a force of 16 N at 20 rad/s is switched on. Find the steady swing, estimate how long the start takes to die away, and find how much of the start is left after 0.5 s.
1. ωn = 20.0 rad/s, so r = 1; cc = 160 N·s/m; ζ = 0.150; X0 = 10.0 mm; MF = 1/(2ζ) = 3.33; X = 33.3 mm.
2. The start part dies away as e^(−ζωn t) with ζωn = 3.00 1/s. It begins as large as X, so it is down to 5 % when e^(−3t) = 0.05: t = ln 20/3 = 1.00 s (short form).
3. After 0.5 s: e^(−1.5) = 22.3 % of the start is left.
Answers: 33.3 mm; about 1.00 s (exact: within 5 % for good after 0.979 s); 22.3 % (v03:L94 to L96, L352). Interpretation: here the full motion first reaches 95 % of the steady swing only at 1.09 s (v03:L352), so "dies away" is measured on the start part, not on the whole swing.

**V03-P005 (worked, new; M5).** A block of 2 kg on 800 N/m has no damper. A force of 8 N is switched on at its natural frequency. How fast does the swing grow, and what is the displacement after 1 s? What happens instead at 18 rad/s?
1. ωn = 20.0 rad/s; X0 = 8/800 = 10.0 mm.
2. No steady swing exists. From rest x = (X0/2)(sin ωn t − ωn t cos ωn t); the swing grows by X0 ωn/2 = 100 mm every second.
3. At t = 1 s: ωn t = 20 rad, sin 20 = 0.9129, cos 20 = 0.4081; x = 5 × (0.9129 − 20 × 0.4081) = −36.2 mm, 36.2 mm left of rest (the swing so far is up to about 100 mm; this instant is not at a top).
4. At 18 rad/s (r = 0.9): a steady part X0/(1 − r²) = 52.6 mm with no lag, plus a free swing that never dies; the two beat every 2π/(20 − 18) = 3.14 s, up to X0/(1 − r) = 100 mm.
Answers: 100 mm per second; −36.2 mm; beats every 3.14 s up to 100 mm (v03:L97 to L99).

**V03-P006 (practice; M1).** m = 20 kg, k = 18 000 N/m, c = 240 N·s/m; a force of 90 N at 6 Hz. Find the steady amplitude and the lag.
Hints: (1) "First turn 6 Hz into rad/s: ω = 2π × 6." (2) "r is more than 1, so the lag is more than 90°: add 180° to the negative angle your calculator gives."
Solution: ω = 37.7 rad/s; ωn = 30.0 rad/s; cc = 1200 N·s/m; ζ = 0.200; r = 1.257; X0 = 5.00 mm; MF = 1.30; X = 6.52 mm; φ = 139.0° (ch:L159 to L161; v03:L100 to L104). Slips: 6 used as rad/s gives 5.19 mm at 4.8°; atan without the quadrant gives −41.0° (v03:L103, L104).

**V03-P007 (practice; M2).** m = 1.5 kg, k = 2400 N/m, c = 36 N·s/m, F0 = 48 N. At what forcing frequency is the swing largest, and how large is it? Compare with the swing at the natural frequency.
Hints: (1) "ζ = c/(2√(k m)); the peak is at r = √(1 − 2ζ²)." (2) "MF_max = 1/(2ζ√(1 − ζ²))."
Solution: ωn = 40.0 rad/s; ζ = 0.300; r_peak = 0.906; ω_peak = 36.2 rad/s; MF_max = 1.75; X0 = 20.0 mm; X_peak = 34.9 mm, against 33.3 mm at ωn; ωd = 38.2 rad/s lies between (v03:L105).

**V03-P008 (practice; M3).** m = 5 kg, k = 2000 N/m. A force of 10 N at the natural frequency gives a measured swing of 40 mm. Find ζ and c.
Hints: (1) "X0 = F0/k; MF = X/X0." (2) "At r = 1, MF = 1/(2ζ)."
Solution: X0 = 5.00 mm; MF = 8.00; ζ = 0.0625; cc = 200 N·s/m; c = 12.5 N·s/m. Checked forward: 40.0 mm at 90.0° (ch:L162 to L166; v03:L106).

**V03-P009 (practice; M4).** A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m (P001's system, described in words to the learner) is at rest when a force of 50 N is switched on at 20 rad/s. About how long until the start has died away to 5 % of the steady 62.5 mm?
Hints: (1) "The start part shrinks as e^(−ζωn t)." (2) "Solve e^(−ζωn t) = 0.05."
Solution: ζωn = 2.00 1/s; ln(20)/(ζωn) = 1.50 s (short form). Exact: within 5 % for good after 1.45 s; the swing first reaches 95 % at 1.56 s (ch:L167, L168; v03:L107, L353).

**V03-P010 (practice; M5).** A block of 0.5 kg on 450 N/m has no damper. A force of 4.5 N is switched on at the natural frequency. How fast does the swing grow? What is x after 0.5 s? What happens at 27 rad/s?
Hints: (1) "X0 = F0/k; the growth is X0 ωn/2 per second." (2) "Away from ωn the swings beat every 2π/|ωn − ω|."
Solution: ωn = 30.0 rad/s; X0 = 10.0 mm; 150 mm per second; x(0.5 s) = +60.2 mm; at 27 rad/s (r = 0.9): steady part 52.6 mm, beats every 2.09 s, up to 100 mm (v03:L108, L109).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator; FV-8). No item depends on the current Experiment case. Answers are computed by `reference/v03_reference.py`; wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| V03-P101 | LO1 | "A block of 4 kg on 3600 N/m with a damper of 48 N·s/m is pushed by 36 N at 24 rad/s. Find the steady swing and the lag." | X = 20.8 mm; φ = 41.6° (ωn 30.0 rad/s, ζ 0.200, r 0.800, X0 10.0 mm, MF 2.08) (v03:L112 to L114) | (1) "r = ω/ωn and ζ = c/(2√(k m))." (2) "MF = 1/√((1 − r²)² + (2ζr)²)." | If 27.8 mm: "That leaves out the damper: include the (2ζr)² term." (v03:L115) |
| V03-P102 | LO1 | "A mass of 0.5 kg on 800 N/m with a damper of 4 N·s/m is forced by 12 N at 9 Hz. Find the steady swing and the lag." | X = 14.5 mm; φ = 164.2° (ω 56.5 rad/s, ωn 40.0, ζ 0.100, r 1.41, MF 0.964) (v03:L116 to L118) | (1) "Turn 9 Hz into rad/s first." (2) "Above the natural frequency the lag is between 90° and 180°." | If 15.8 mm or 2.7°: "9 Hz is 56.5 rad/s, not 9 rad/s." If −15.8°: "The lag is between 0 and 180°. When r is above 1, add 180°." (v03:L119, L120) |
| V03-P103 | LO2 | "A system with natural frequency 12 Hz and ζ = 0.05 is forced at 3 Hz, 12 Hz and 36 Hz. For each, say how the swing compares with the slow push (about the same, far larger, much smaller) and whether the mass is nearly in step, a quarter cycle behind, or nearly opposite." | 3 Hz: about the same, MF 1.07, nearly in step (1.5°); 12 Hz: far larger, MF 10.0, a quarter cycle (90°); 36 Hz: much smaller, MF 0.125, nearly opposite (177.9°) (v03:L121 to L124) | (1) "Work out r for each." (2) "r well below 1 nearly in step, r = 1 a quarter, r well above 1 nearly opposite." | If 36 Hz is "nearly in step": "Far above the natural frequency the mass cannot keep up: it moves against the force." |
| V03-P104 | LO2 | "For ζ = 0.2, find MF and the lag at r = 0.5, 1 and 2." | MF 1.29, 2.50, 0.322; lags 14.9°, 90.0°, 165.1° (v03:L125 to L128) | (1) "Use the MF and lag formulas with ζ = 0.2." (2) "At r = 1 the lag is 90° for any damper." | If the lag at r = 2 is −14.9°: "Above r = 1 the lag is more than 90°: 165.1°." |
| V03-P105 | LO3 | "A block of 8 kg on 12 800 N/m with a damper of 96 N·s/m is forced by 64 N. At what forcing frequency is the swing largest, and how large is it?" | 39.1 rad/s; 16.9 mm (ζ 0.150; at ωn 16.7 mm; at ωd 39.5 rad/s, 16.8 mm) (v03:L129) | (1) "r_peak = √(1 − 2ζ²)." (2) "MF_max = 1/(2ζ√(1 − ζ²))." | If 40.0 rad/s: "The largest swing is a little below the natural frequency, at r = √(1 − 2ζ²)." If 39.5 rad/s: "That is the damped frequency of a free swing, not the peak of the forced swing." Both fields use rtol 0 with atol 0.05 (3.6), so 16.7 mm, the swing at ωn (also 1/(2ζ)), is not accepted: "That is the swing at the natural frequency." (v03:L130) |
| V03-P106 | LO3 | "A system has ζ = 0.8. Where is its forced swing largest?" Options: (a) at r = 1; (b) a little below r = 1; (c) there is no peak: the slowest forcing gives the largest swing | (c): there is no peak: 1 − 2ζ² = −0.28 < 0; the swing is largest as r → 0 and falls for every r > 0 (MF 1, 0.912 at r = 0.5, 0.625 at r = 1) (v03:L131) | (1) "The peak is at r = √(1 − 2ζ²) only when that number exists." (2) "Is 1 − 2 × 0.8² positive?" | If (a): "At this damping MF is only 0.625 at r = 1: there is no peak at all." If (b): "A peak a little below r = 1 needs 1 − 2ζ² to be positive." (v03:L132) |
| V03-P107 | LO4 | "A block of 3 kg on 4800 N/m with a damper of 24 N·s/m is at rest when a force of 12 N at its natural frequency is switched on. Estimate how long the start takes to die away to 5 % of the steady swing." | Accepted from 0.717 s to 0.757 s: the exact time 0.724 s and the short form ln(20)/(ζωn) = 0.749 s, each with the tolerance of 3.6 (ζ 0.100, ωn 40.0 rad/s, X 12.5 mm) (v03:L133, L354) | (1) "The start part shrinks as e^(−ζωn t)." (2) "Solve e^(−ζωn t) = 0.05." | If 0.0749 s: "Use ζωn = 4.00 1/s, not ωn." If 30.0 s: "The exponent is ζωn t, not ζ t." (v03:L134) |
| V03-P108 | LO4 | "A block of 1 kg on 400 N/m with a damper of 8 N·s/m is forced by 8 N at 30 rad/s. It is started once from rest and once pulled 30 mm to the right. Find the steady swing in each case." | 14.4 mm in both cases; the start only changes the part that dies away (after 2 s the two motions differ by 0.003 mm) (v03:L135 to L139) | (1) "The steady swing comes from m, k, c, F0, ω only." (2) "The start adds a free swing that dies away." | If 44.4 mm: "The 30 mm pull belongs to the start, which dies away; the steady swing does not depend on it." (v03:L140) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), in the unit printed beside the field. Proposed values `[New]`, pending FV-8: rtol = 0.01 for every quantity, and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| angular frequency | 0.01 rad/s | displacement or amplitude | 0.05 mm |
| frequency in Hz | 0.001 Hz | magnification factor | 0.005 |
| time | 0.0001 s | lag | 0.5° |
| damping ratio ζ | 0.0005 | damping coefficient | 0.01 N·s/m |
| frequency ratio r | 0.001 | share, percent | 0.1 % |

**Exception, three nearly equal values:** for the swings at ωn and at the peak and the frequencies at the peak and ωd in P002, and for both fields of P105, rtol is 0 and atol 0.05 mm or 0.05 rad/s, so that ωd, ωn and the peak are not taken for one another (the P105 swing at ωd, 16.81 mm against 16.86, still passes: the frequency field tells those two apart). Choices (P103, P106) are marked exactly. A lag is accepted only between 0° and 180°. **Estimates** (P107, and P004, P009 in Solved problems): the accepted interval runs from the smaller to the larger of the exact time and the short form, each widened by the tolerance above; the feedback shows both values. **Short forms elsewhere:** 1/(2ζ) for the peak amplitude is accepted wherever it falls within the tolerance of its field. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (draft, the plan's wording kept): "Forced near its own frequency, a system swings far more than the force would move it slowly, and only the damping limits the swing. Well below that frequency the mass keeps nearly in step with the force; at it, the mass is a quarter of a cycle behind; well above it, the mass moves nearly opposite."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Frequency ratio, slow push | r = ω/ωn; X0 = F0/k | force F0 sin ωt |
| Magnification factor | MF = X/X0 = 1/√((1 − r²)² + (2ζr)²) | steady motion |
| Lag | φ = tan⁻¹(2ζr/(1 − r²)), 0° to 180°; add 180° to a negative angle; 90° at r = 1 | steady motion |
| Peak | r = √(1 − 2ζ²); MF = 1/(2ζ√(1 − ζ²)) | ζ < 0.707; no peak above |
| At the natural frequency | MF = 1/(2ζ) | r = 1 exactly |
| Start dies away | short form t ≈ ln(20)/(ζωn) to 5 % | from rest at r = 1 |
| No damper at r = 1 | swing grows by X0 ωn/2 per second | c = 0 |

- **Limitations** (VE2, VE3): a force of fixed size at every speed (a real out-of-balance force grows with speed; FV-4, V04); a viscous damper; small swings. No statement about comfort, wear or safety.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Vibration isolation (V04), linked by title with its true status.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); V02 4 is the pattern and only differences follow.

| Item | Specification |
|---|---|
| Layout and priority | A001: response curve right (plot-first, master U2), rig left on desktop; mobile order curve, rig, instruction, observation, speed control, More. A002, A003: rig left, trace right; mobile rig, trace, instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): numbers, equations, tables, scrubber, playback rate, Undo, the phase curve, a second damper's curve, the steady and start parts |
| Parameter schema | No numeric entry in the Experiment. A001: the speed control (0 to 60 rad/s, whole rad/s); A002: three what-if choices; A003: Switch on and the what-if Remove the damper. Every choice is a committed case; the hidden effective values (m, k, c, F0, ω, x0, v0) are listed in More and exported |
| Diagram | As V02 4, plus the force arrow on the block (CX-11), its length proportional to F(t) on a printed scale (±25 N for 20 N); positions come from `query(t)` (A002, A003) or from X sin(ωt − φ) at the playback time (A001); the renderer computes nothing (master U7, A3). Text alternative: "Force 20 N to the right; block at the centre moving right at 2.00 m/s; 0.0785 s after the start of the cycle; 20 rad/s." |
| Visualization policy (U7) | `2d-only` on the one experiential surface: the motion is along one line and every objective is an amplitude, a lag, a frequency or a time, which a flat drawing, a curve and a trace show fully. No 3D dependency or asset |
| Response curve (VP2, VP4, VP5) | x: r, linear, 0 to 3, second row in rad/s for the preset (0 to 60); y: MF, linear, 0 to 6; a curve above 6 (ζ below 0.0836; v03:L36) is cut at the top with a mark giving its peak value; the r = 1 line; the learner's points joined only between visited speeds; the hold mark "largest so far"; the curve of 2.7 shown in More; the phase curve 0° to 180° with the 90° line under it, sharing the cursor; other dampers one at a time on request. Accessible alternative: the table of 3.3 and the learner's points as a table (VP8) |
| Plot (trace) | x (mm) and F (N) against t (s) on one time axis, each on its own printed scale, never rescaled within an activity (VP1). A003 draws the steady part dashed and the start part in More. Accessible alternative: the trace table at the sample grid (t, x, v, a, F, steady part, start part), units in headers |
| Playback | Slow-motion factor 4 with the badge "Slowed 4 times" (VP7): one forcing period at 20 rad/s lasts 1.26 s on screen, the 3 s run 12 s (v03:L148; `[New]`, not measured); model time from the elapsed clock divided by the factor; rates 4, 10 and 1 ("Real speed") in More |
| Construction | Not applicable: no graphical construction method (L3) |
| Compare, feedback, saved observation | A002 compares immutable runs at the three speeds, the changed speed named (U5); A001 keeps the learner's points as one growing set, reset by Reset this. Observation saving as V02 4 |
| Invalid and recovery | The sentences of 2.5; Reset this restores the activity's starting state; no free entry, so an invalid draft can only arrive in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "V03"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "V-x-eq-v1"; `phaseConventionId`; `parametersSI` (every key of 2.2, including hidden effective values); `solverConfig` `{ "modelV01": "0.1.0", "modelV02": "0.1.0" }`; `assumptions`; `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.4 that applies, as a Numeric with its status, and an `applicability` list naming each omitted quantity with its reason sentence, including `v03.no-steady-swing`); `sampling` (time runs: coordinate "t", unit "s", start, end, intervals, endpoints included, step; response curve: coordinate "r", the grid of 2.7 and the learner's points); `cursor`; `observation` (learner text, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV.** Time runs: `row,t_s,x_m,v_m_per_s,a_m_per_s2,force_N,steady_part_m,start_part_m,status,reason`. Response curve: `row,w_rad_per_s,r,mf,x_amp_m,lag_deg,status,reason`, with the gap row of the no-steady-swing state carrying its reason and empty value cells. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed.

**Print record:** objective, inputs (m, k, c, F0, ω, x0, v0), the rig drawing and the curve or trace at the cursor, the learner's observation, results (r, ζ, X0, MF, X, φ, peak, start-died-away time), assumptions, conclusion.

**Import:** re-validate and re-solve under the current models and the recorded V01 and V02 versions; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in v03 output; the chapter output prints 4 to 12 significant figures and is cited where it holds the number. **Model tolerance** (master S4 form, VM4): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: ωn for frequencies, Tn for times, X0 for amplitudes (the larger of X and X0 for a steady case, X0 ωn t/2 for a growing case at time t), 1 for MF, r, ζ and ratios, π rad for lags. All inputs SI; mm and degrees only for reading. **No fixture is taken from a search on a flat maximum** (2.7).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| V03-F0 | Starter hand-check: m = 1, k = 100, c = 2, F0 = 1, ω = 10 | X = 0.05; φ = 1.5707963267949 (π/2) | ch:L317, L318; v03:L167 to L169 | Starter check kept as a fixture; executed 22 December 2026, correct |
| V03-F1 | Preset m = 2.5, k = 1000, c = 10, F0 = 20; ω = 5, 10, 15, 18, 19, 20, 21, 22, 25, 30, 40, 60 | MF = 1.06515285832302, 1.32163720091018, 2.16216216216216, 3.82080359950435, 4.68260816647986, 5, 4.27936000537761, 3.28797974610714, 1.62455386421379, 0.777909841584414, 0.330409300227545, 0.124649913736057; X = X0 · MF with X0 = 0.02; φ (deg) = 3.05288251479243, 7.59464336859144, 18.9246444160512, 43.451842301022, 62.8350149426681, 90, 116.016782940774, 133.66778014613, 156.037511025422, 166.504266719204, 172.405356631409, 175.710846671181 | ch:L101 to L114; v03:L5 to L17 | Nominal response table |
| V03-F2 | Preset; r → 0 limit; r = 5, 10 | limit MF = 1, φ = 0; r = 5: MF = 0.0416305447121813, φ = 177.614055969611°; r = 10: MF = 0.0100989495114128, φ = 178.84266693187° | v03:L18 to L20 | Slow and fast ends |
| V03-F3 | Peak for ζ = 0.05, 0.10, 0.15, 0.20, 0.30, 0.50, 0.70 | r_peak = 0.997496867163, 0.989949493661167, 0.977241014284603, 0.959166304662544, 0.905538513813742, 0.707106781186548, 0.14142135623731; MF_max = 10.0125234864352, 5.02518907629606, 3.37147824949449, 2.55155181539914, 1.74714139453653, 1.15470053837925, 1.00020006002001; short form 1/(2ζ) low by 0.125078222809096, 0.501256289338002, 1.13140033357405, 2.02041028867287, 4.60607985830543, 13.3974596215561, 28.5857157145715 % | ch:L117 to L122; v03:L23 to L29 | Peak by closed form only |
| V03-F4 | ζ = 0.75 at r = 0.2, 0.5, 1; ζ = 0.8 at r = 0, 0.5, 1, 2 | no peak (ζ ≥ 0.707106781186547); MF = 0.994249977119823, 0.942809041582063, 0.666666666666667; 1, 0.911921505175106, 0.625, 0.227980376293777 | ch:L123; v03:L30 to L32 | No-peak state |
| V03-F5 | Half-power points, ζ = 0.1 | r1 = 0.883743465366888; r2 = 1.08581650725218; (r2 − r1)/2 = 0.101036520942646 (1.0365209426462 % high) | ch:L124; v03:L33 | Half-power and its short form |
| V03-F6 | Preset peak, ωd and ωn | ω_peak = 19.7989898732233; X_peak = 0.100503781525921; ωd = 19.8997487421324, X(ωd) = 0.100377122645699; X(ωn) = 0.1 | ch:L125; v03:L34 | Three frequencies apart |
| V03-F7 | Preset with F0 = 40 | X(ωn) = 0.2; ω_peak = 19.7989898732233 unchanged | ch:L126; v03:L35 | Property: the peak does not move with F0 |
| V03-F8 | Preset, ω = 20, from rest; queries t = 0.10, 0.25, 0.50, 1.00, 2.00, 3.00 | x = 0.0158076573107596, −0.018511151784464, 0.0502219848486039, −0.0328966038194431, 0.0659274015823558, 0.0949932089760868; startShareLeft = 0.818730753077982, 0.606530659712633, 0.367879441171442, 0.135335283236613, 0.0183156388887342, 0.00247875217666636 | ch:L128 to L135; v03:L51 to L56 | Whole motion through V02's free part |
| V03-F9 | Preset, ω = 20, from rest | startDiedAwayTime = 1.44839269677605 (equal to V02 F1's band time); short form 1.497866136777; firstReach95 = 1.56395753269942; free-part start xs = 0.1, vs = 0 (within 1e−15) | ch:L134; v03:L50, L57, L349 | Start-died-away definition and consumption of V02's band time |
| V03-F10 | Preset with c = 0, ω = 20, from rest; queries t = 0.5, 1, 2, 3 | state `no-steady-swing`; MF, X, φ `singular` with `v03.no-steady-swing`; x = 0.0784669417987515, −0.0724869598554021, 0.274226356265698, 0.568399682038072; growthPerSecond = 0.2 | ch:L137 to L141; v03:L61 to L65 | The named state and its growing motion |
| V03-F11 | As F10; queries t = 4.9 and 5.0; level 0.125 | t = 4.9 valid (bound reached at 4.95 s); t = 5.0 `unsupported`, `v03.swing-beyond-limit`; first \|x\| ≥ 0.125 at 0.623163263285167 (A003 off the scale) | v03:L66, L67, L160 | Time limit of the growing swing |
| V03-F12 | Preset with c = 0, ω = 18, from rest; queries t = 0.5, 1, π/2, 2 | X = 0.105263157894737, φ = 0; x = 0.0949197352675989, −0.165540839202794, 0 (within atol), −0.174987441881529; beatPeriod = 3.14159265358979; beatLargest = 0.2 | ch:L143 to L147; v03:L68 to L72 | Beating |
| V03-F13 | Preset with c = 0 at r = 1 − 10⁻⁹ and 1 + 10⁻⁹ (static model) | φ = 0 and 180°; MF finite and within 1 × 10⁻⁶ (relative) of 1/(2 × 10⁻⁹) = 5 × 10⁸; X omitted, `v03.swing-beyond-limit`. Exact values are not fixtures: MF is ill-conditioned here (rounding of r alone moves it by about 1 × 10⁻⁷; 5.5-F20) | v03:L164, L165, L369, L370 | Continuity either side of the named state |
| V03-F14 | Preset at r = 1 with ζ = 0.001 and 10⁻⁶ (static model) | MF = 500 and 500000; φ = 90°; X omitted (10 m and 10 000 m), `v03.swing-beyond-limit` | v03:L162, L163 | Only c = 0 exactly is singular |
| V03-F15 | Preset at ω = 20 with F0 = 199 and 201 (swept); preset c = 0, F0 = 20 at ω = 19.9 (swept) | F0 = 199: valid, X = 0.995; F0 = 201 (X = 1.005): `invalid-input`, `v03.swing-too-large`; ω = 19.9: `v03.swing-too-large` (X = 2.00501253132829) | v03:L156 to L159; rule (2.2) | Swing limit and its boundary |
| V03-F16 | Preset at ω = 1, 2, …, 60 (static model, the A001 steps; the step at 0 is the limit of the curve, not a run, 5.5-F25) | largest X on the grid 0.1 at ω = 20; X(18) to X(22) = 0.076416071990087, 0.0936521633295972, 0.1, 0.0855872001075523, 0.0657595949221429 | v03:L40 to L45 | Hold mark on the learner's grid |
| V03-F17 | Response-curve grid, ζ = 0.1 and 0.05 | 602 points; chord error below 3.2 × 10⁻⁴ and 1.3 × 10⁻³ of MF_max | v03:L46, L47 | Sampling bound (display only) |
| V03-F18 | ζ for which MF_max = 6 | ζ = 0.0836262602796832 | v03:L36 | VP2 cut threshold |
| V03-F19 | P001: m = 10, k = 4000, c = 40, F0 = 50, ω = 15 | ωn = 20; cc = 400; ζ = 0.1; r = 0.75; X0 = 0.0125; MF = 2.16216216216216; X = 0.027027027027027; φ = 0.330297354829254 rad (18.9246444160512°) | ch:L149 to L151; v03:L80 to L83 | Worked case |
| V03-F20 | P002: same system, ω = 20 and ω = ω_peak | MF = 5, X = 0.0625, φ = 90°; r_peak = 0.989949493661167; ω_peak = 19.7989898732233 (3.15110710654987 Hz); MF_max = 5.02518907629606; X = 0.0628148634537008; φ = 84.2318188138118° | ch:L152 to L158; v03:L84 to L90 | Worked case |
| V03-F21 | P003: m = 8, k = 7200, c = 20, F0 = 18, ω = 30 | X = 0.03; φ = 90°; ζ = 0.0416666666666667; cc = 480 | v03:L91 to L93 | Worked case, new |
| V03-F22 | P004: m = 4, k = 1600, c = 24, F0 = 16, ω = 20, from rest; query 0.5 | ζ = 0.15; X = 0.0333333333333333; startDiedAwayTime = 0.97942673625102; short form 0.998577424517997; firstReach95 = 1.09005509116503; startShareLeft(0.5) = 0.22313016014843; x(0.5) = 0.0208083325068385 | v03:L94 to L96, L352 | Worked case, new |
| V03-F23 | P005: m = 2, k = 800, c = 0, F0 = 8; ω = 20, query 1; ω = 18 | growthPerSecond = 0.1; x(1) = −0.0362434799277011; at 18: X = 0.0526315789473684, beatPeriod = 3.14159265358979, beatLargest = 0.1 | v03:L97 to L99 | Worked case, new |
| V03-F24 | P006: m = 20, k = 18000, c = 240, F0 = 90, ω = 12π | ω = 37.6991118430775; ζ = 0.2; r = 1.25663706143592; MF = 1.30403347196978; X = 0.00652016735984889; φ = 139.044041283211° | ch:L159 to L161; v03:L100 to L104 | Practice case |
| V03-F25 | P007: m = 1.5, k = 2400, c = 36, F0 = 48 | ζ = 0.3; ω_peak = 36.2215405525497; MF_max = 1.74714139453653; X_peak = 0.0349428278907306; X(ωn) = 0.0333333333333333; ωd = 38.1575680566778 | v03:L105 | Practice case, new |
| V03-F26 | P008: m = 5, k = 2000, c = 12.5, F0 = 10, ω = 20 | ζ = 0.0625; X = 0.04; φ = 90° | ch:L162 to L166; v03:L106 | Practice case |
| V03-F27 | P009: P001 system at ω = 20 from rest | startDiedAwayTime = 1.44839269677605; short form 1.497866136777; firstReach95 = 1.56395753269942 | ch:L167, L168; v03:L107, L353 | Practice case |
| V03-F28 | P010: m = 0.5, k = 450, c = 0, F0 = 4.5; ω = 30 query 0.5; ω = 27 | growthPerSecond = 0.15; x(0.5) = 0.0602280326651972; at 27: X = 0.0526315789473684, beatPeriod = 2.0943951023932, beatLargest = 0.1 | v03:L108, L109 | Practice case, new |
| V03-F29 | P101: m = 4, k = 3600, c = 48, F0 = 36, ω = 24 | MF = 2.0761369963435; X = 0.020761369963435; φ = 41.6335393365702° | v03:L112 to L115 | Assessment answer |
| V03-F30 | P102: m = 0.5, k = 800, c = 4, F0 = 12, ω = 18π | ω = 56.5486677646163; MF = 0.963529064842789; X = 0.0144529359726418; φ = 164.190997837394° | v03:L116 to L120 | Assessment answer |
| V03-F31 | P103: ζ = 0.05 at r = 0.25, 1, 3 | MF = 1.06628760955922, 10, 0.124912201963648; φ = 1.52752544221293°, 90°, 177.852414571702° | v03:L121 to L124 | Assessment answer |
| V03-F32 | P104: ζ = 0.2 at r = 0.5, 1, 2 | MF = 1.28831325280166, 2.5, 0.322078313200415; φ = 14.9314171781376°, 90°, 165.068582821862° | v03:L125 to L128 | Assessment answer |
| V03-F33 | P105: m = 8, k = 12800, c = 96, F0 = 64 | ω_peak = 39.0896405713841; X_peak = 0.0168573912474725; X(ωn) = 0.0166666666666667; ωd = 39.5474398665704, X(ωd) = 0.01680909685531 | v03:L129, L130 | Assessment answer |
| V03-F34 | P106: ζ = 0.8 | no peak; MF falls on r = 0 to 3 (0.001 grid) | v03:L131 | Assessment answer, no-peak state |
| V03-F35 | P107: m = 3, k = 4800, c = 24, F0 = 12, ω = 40, from rest | startDiedAwayTime = 0.724196348388023; short form 0.748933068388498; firstReach95 = 0.781978766349711 | v03:L133, L354 | Assessment answer, estimate interval |
| V03-F36 | P108: m = 1, k = 400, c = 8, F0 = 8, ω = 30; starts (0, 0) and (0.03, 0); query 2 | X = 0.0144243689194924 for both; φ = 154.358994175695°; x(2) = 0.00991581514237489 and 0.00991864807758604; steady part 0.00990856764241209 | v03:L135 to L140 | Property: the steady swing does not depend on the start |
| V03-F37 | m = 0; k = 0; k = −1000; c = −10; c = 2001 (others preset) | `invalid-input` with `v03.mass-not-positive`, `v03.stiffness-zero`, `v03.stiffness-negative`, `v03.damping-negative`, `v03.damping-too-large` | by rule (2.5) | Invalid single fields |
| V03-F38 | F0 = 0 and −20; ω = 0 and −5; ω = 401 and 400 (r = 20.05, 20) | `v03.force-not-positive`; `v03.forcing-not-positive`; ω = 401 `v03.forcing-too-fast`; ω = 400 valid | by rule (2.2) | Force and frequency domain |
| V03-F39 | Preset at ω = 20; queries t = −0.01, 60, 60.001 | −0.01, 60.001: `unsupported`, `v03.time-out-of-range`; 60 valid | by rule (2.7) | Query domain |
| V03-F40 | Free part handed to V02 for preset r = 0.5, r = 2, c = 0 r = 0.9 (rest) and P108 x0 = 0.03 | (xs, vs) = (0.00349344978165939, −0.262008733624454), (0.000873362445414846, 0.262008733624454), (0, −1.89473684210526), (0.0362418725617685, 0.390117035110533); swings 0.0135582311757729, 0.0131295164876619, 0.0947368421052632, 0.0411576430264423 | v03:L151 to L155 | Consumption contract with V02 (and V01 at c = 0) |
| V03-F41 | A002: preset at ω = 10, 20, 40 | φ = 7.59464336859144°, 90°, 172.405356631409°; lagTime = 0.0132551532296674, 0.0785398163397448, 0.075226028032328 | ch:L104, L108, L113; v03:L145 | A002 sentences and More |
| V03-F42 | A002 sentence test | 10 rad/s "8° behind", 20 rad/s "a quarter of a cycle", 40 rad/s "172° behind" (whole degrees, VS4) | from F41; v03:L360, L361 | Sentence test |
| V03-F43 | Preset with ω = NaN; with an extra key `variant`; solverConfig `{ "steps": 1 }` | `invalid-input`, `v03.not-valid`; `unsupported` | by rule (master S2) | Non-finite, unknown key, configuration |
| V03-F44 | Preset r = 0.5 and r = 2 from rest | startDiedAwayTime = 1.06812159662953 and 1.82648891929111; firstReach95 not applicable; the short form 1.497866136777 differs by 40.2 % and −18.0 % | v03:L350, L351 | The short form is only for r = 1 from rest |

Coverage of the template's categories: ordinary source-style cases F19 to F36 (new numbers, no source); independently derived nominal F0, F1, F3, F8; limit and zero F2 (r → 0, large r), F13, F14 (either side of the singular point); boundaries F11, F15, F38, F39; invalid single-field F37, F38, F43; invalid cross-field F15, F38 (r ≤ 20); branch F4 (peak or no peak), F12, F23 (c = 0, r ≠ 1); singular state F10, F11; no events exist (2.5); symmetry and property F7, F36 and 5.2; exact against approximate F3, F5, F9, F44; grid convergence: not applicable (closed form), replaced by the sampling bound F17 and the searches against route C.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11, `py -3.11 -B`): `reference/v03_reference.py`, exit 0, a few seconds, output byte-identical on a second run, ASCII only; the chapter output as committed by the plan (not re-run here). Section 10 of v03 output confirms that 153 of 153 cited chapter values print the same digits as this script (v03:L171 to L325). Largest disagreement between routes, per quantity (v03:L327 to L346, L356), relative to the natural scale: steady amplitude, closed form against phasor algebra 6.9e−16 and against the Runge-Kutta Fourier sum 5.1e−10; lag 1.4e−16 and 1.4e−10; peak position against a derivative bisection 3.9e−16, against a golden-section search 6.1e−08 (the flat-peak limit, not used for fixtures); peak height 2.2e−16 and 3.8e−16; half-power points 2.2e−16; whole motion, steady part plus free part against the four-state matrix exponential 2.2e−13 and against Runge-Kutta 2.6e−11; the plan's printed form equals (6) exactly (an algebra check, not an independent route); first reach of 95 % 6.9e−12 of Tn; start died away 1.0e−10 of Tn; undamped resonance against the matrix exponential 3.4e−13 and Runge-Kutta 9.0e−12; time the growing swing leaves the scale 1.2e−12; beating against the product form 5.3e−16 and the matrix exponential 4.8e−13; resonance tests checked forward exactly.

**Fixture data (Phase B).** `draft/fixtures.json` holds F0 to F46 as pure data (F45 and F46 are values the written sections print: parts of the worked steps and the values of named slips): ID, purpose, SI inputs (angles of the model outputs stay in degrees), queries, every expected value with its unit, rtol, atol, the scale the atol is taken from and the output line it was read from, and the expected state of the named, invalid, boundary and sentence cases. It is written by `reference/make_fixtures.py`, which re-runs `reference/v03_reference.py`, stops unless the run reproduces the committed output (apart from line endings), and reads every number from a named line of that output, converting millimetres to metres in decimal arithmetic; a second run gives a byte-identical file (executed 24 December 2026: 45 fixtures, 242 expected values; with F45 and F46 added for the runtime, 47 fixtures and 259 values).

**Re-executed** 24 December 2026 (Python 3.11.9) after appending section 13: exit 0, output identical on a second run, lines 1 to 356 unchanged from revision 0.2, so every earlier citation stands. Manuscript check (24 December 2026): every decimal number of `draft/content.md` (297 tokens, 159 distinct) and every integer on its answer, step, hint and slip lines (31 tokens, 16 distinct) is found in the v03 output at its printed rounding; none is missing.

**Property tests** (to be written in T2, not executed): φ = 90° at r = 1 for every ζ > 0 (F1, F20, F21, F26, F31, F32); X is proportional to F0 and the peak frequency does not change with F0 (F7); MF → 1 and φ → 0 as r → 0 (F2); φ is between 0 and 180° everywhere; the peak from (5) equals a derivative-sign bisection; for ζ ≥ 1/√2, MF falls for every r > 0 (F4, F34); x(0) = x0 and x′(0) = v0 for every run; the steady part does not depend on x0, v0 (F36); the no-damper case at r = 1 returns `singular` for the steady quantities and a finite whole motion (F10); the response is continuous in c at fixed r ≠ 1 as c → 0.

**Sentence tests:** every number in an observation sentence equals the model value formatted by VS4 (lags to whole degrees in sentences, 0.1° in More, tables and calculations); every frequency carries Hz or rad/s; the A001 sentence names the largest point among the learner's own steps; A003's no-damper sentence carries the growth per second.

**Browser scenarios** (shared tests referenced, master Q1): entry state (paused, X1 counts with the VN5 exception); A001 sweep past 25 rad/s with the hold mark, the keyboard route, the cut curve for a light damper in More; A002 three speeds; A003 Switch on to 3 s and the no-damper what-if leaving the scale; mobile at 320 and 390 px; reduced motion; save, reload and export reparse for both CSV forms; a Solved problem with hint, retry and reveal; an Assessment item wrong (slip feedback) and right, including the estimate interval of P107.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C5, C6 | A001 (More) | P001, P003; P006, P008 | P101, P102 | F0, F1, F19, F21, F24, F26, F29, F30 |
| LO2 | C2, C3, C4, C6 | A001, A002 | P001, P002; P006 | P103, P104 | F1, F2, F31, F32, F41, F42 |
| LO3 | C4, C5 | A001 | P002; P007 | P105, P106 | F3 to F7, F16, F18, F20, F25, F33, F34 |
| LO4 | C7, C8 | A003 | P004, P005; P009, P010 | P107, P108 | F8 to F13, F22, F23, F27, F28, F35, F36, F40, F44 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation, phase convention or method for any problem of 3.4 or 3.5, a row is added here before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md`, draft 1.0) and against the V01 and V02 drafts. None is edited here.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | GV-05 (the starter's phase without a convention) is settled by VQ4: with a sine force and a lag, atan2(cω, k − mω²) is right; the starter hand-check is correct (ch:L318; v03:L168, L169) | Plan GV-05, VQ4 | Convention stated in 2.1 and recorded in the snapshot; F0 |
| 5.5-F2 | VP2's "ζ below about 0.084" for a curve above MF = 6 is confirmed: 0.0836 (v03:L36) | VP2 | Used in 4 |
| 5.5-F3 | **The peak position must not come from a search on MF.** The chapter's golden-section search misses r_peak by 4.0 × 10⁻⁷ at ζ = 0.7 (ch:L347); this script's by 6.1 × 10⁻⁸ (v03:L334): the square root of the rounding error, because MF is flat at its top. The height agrees to 2 × 10⁻¹⁶, and a bisection on the derivative's sign finds the position to 3.9 × 10⁻¹⁶ (v03:L332). The plan's heading 12 proposes "the table and list of heading 5" as fixtures without saying which values may be | Plan 6.3 heading 12; ch:L347 | Fixtures take r_peak and MF_max from (5) (F3, F6, F20, F25, F33); no search runs for the peak in the application (2.7) |
| 5.5-F4 | **"First reaches 95 %" is not "the start has died away".** It is meaningful only for a start from rest at r = 1; at r = 0.5 the swing passes 95 % of X after 0.16 s while the start part is still large and dies away only after 1.07 s (v03:L350). The plan's P3 and activity 3 use it; its short form ln(20)/(ζωn) also assumes r = 1 from rest | Plan 6.3 headings 5, 7, 9; VE2 | `startDiedAwayTimeS` = V02's band time on the free part with b = 0.05 X (2.3, 2.6), 1.45 s for the preset; the first-reach time kept as a More figure for that case only; estimates accepted between the exact and short values (3.6) |
| 5.5-F5 | The plan's "of the starting motion, 13.5 % is left after 1 s" is the factor e^(−ζωn t), not the share of the start part's displacement at that instant | Plan 6.3 heading 5 | Called "the start left" with that meaning in More (2.4 `startShareLeft`) |
| 5.5-F6 | With a sine force, ω = 0 is no force, so "slow forcing gives X0" is a limit, not a state. The plan's C2 is right in words; a model that accepted ω = 0 would return X0 for a force that never acts | Plan 6.3 heading 6 | ω > 0 required (2.2); the curve's r = 0 point is labelled the limit (2.7) |
| 5.5-F7 | VM5 leaves open how V03 presents its two coordinates. Master S2 gives a swept model one query coordinate | VM5; master S2 | Two models: the swept model queries time; the static model is evaluated per forcing frequency, and the response curve is a list of static values on a stated grid (2.1, 2.7). No master change is needed |
| 5.5-F8 | VP1's fixed scale (the largest case of the activity at 80 % of the half-height) cannot hold A003's no-damper what-if, which grows without limit: covering 568 mm at 3 s would need ±710 mm and shrink the damped 100 mm swing to a seventh of the plot | VP1; plan 6.3 heading 7 | The scale is fixed by the damped case (±125 mm); the no-damper trace stops where it leaves the scale (0.623 s) with the "Off the scale" sentence and its growth per second (2.5, 3.3) |
| 5.5-F9 | The plan names cases W1, W2, P1 to P3 (master L4 reserves `<topicId>-Pnnn`), and four of its methods lack a worked or a practice case: the resonance test (practice only), the start (practice only), the peak (worked only), the no-damper swing (none) | Plan 6.3 heading 9; master L2, L4 | V03-P001 to P010 with the mapping of 3.4; new P003, P004, P005, P007, P010 |
| 5.5-F10 | **Withdrawn in revision 0.3** (V04 5.5-F16): VS4 says "Phase to whole degrees in sentences and one decimal in More", so the plan's "8° behind" and its one-decimal table agree | Plan 6.3 heading 7; VS4 | Sentences use whole degrees (3°, 8°, 172°, 176°); More, tables and calculations keep 0.1°. Revision 0.2 had read the rule as three significant figures |
| 5.5-F11 | The A001 hold mark on 1 rad/s steps can only show 100 mm at 20 rad/s, never the 100.5 mm peak at 19.8 rad/s (v03:L45). The plan's observation sentence is right for the grid; LO3's "where the swing is largest" needs the More view | Plan 6.3 heading 7 | The sentence names the learner's own largest point; the true peak is in More and in C5 |
| 5.5-F12 | No model domain, swing limit, frequency range or query range is given for V03 | VM3; master S1 | Proposed in 2.2 and 2.7 as `[New]` bounds, V02's where they overlap |
| 5.5-F13 | **Against V02 2.7**: V02's consumer row offers the free part from "x0 = −x_p(0), v0 = −v_p(0)", which is the start from rest only. V03 hands V02 xs = x0 + X sin φ, vs = v0 − ωX cos φ for any start (P108) | V02 SSOT 2.7 | V02 not edited on this branch; the row needs "x0 − x_p(0), v0 − v_p(0)" |
| 5.5-F14 | **Against V01 2.7**: V01's consumer row for V03 names item 1 (ωn) only. At c = 0 V03's free part is V01's item 2, reached through V02's hand-back (V02 2.7) | V01 SSOT 2.7 | V01 not edited; the row needs item 2 "through V02" if V02's hand-back is accepted |
| 5.5-F15 | VM3 names the no-damper resonance `singular` but does not say what else the model returns. Returning nothing would hide the growing motion that A003 and C8 teach | VM3 | `singular` only for the steady quantities, with the growing motion (7) returned and a time limit from the swing bound (2.5) |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F16 | V04 consumes V03's steady response; its preset at 600 rev/min has r = 3.14, inside V03's r ≤ 20. A V04 case above r = 20 would need this file changed | Recorded in 2.6 |
| 5.5-F17 | The amplitude part of P105 cannot tell the peak from ωn (16.9 mm against 16.7 mm is within tolerance); its frequency part can (39.1 against 40.0 rad/s) | Kept; the frequency is the discriminating answer |
| 5.5-F18 | The effort of 50 minutes and the slow-motion factor 4 are unmeasured proposals | Kept as `[New]`; VD-11 |

Reconciliation with the sibling specifications (revision 0.3, after `grep -rn "V03" topics/*/SSOT.md` on `integration/wave1-2026-12-22` and the chapter plan):

| ID | Request | From | Disposition |
|---|---|---|---|
| 5.5-F19 | The V02 row must allow a free part from any start, not only from rest | 5.5-F13; V02 5.5-F19 | **Done** in V02 revision 0.3. 5.5-F13 is resolved |
| 5.5-F20 | F13's exact MF values near r = 1 are ill-conditioned; V04 computed 500000014.140966 where this file had 500000069.652127 | V04 5.5-F17 | **Adopted**: F13 is now a bound (5.1); v03 output section 13 gives the relative differences (1.4 × 10⁻⁷, 8.3 × 10⁻⁸) |
| 5.5-F21 | Lags in sentences are whole degrees under VS4 | V04 5.5-F16 | **Adopted** (5.5-F10 withdrawn) |
| 5.5-F22 | The V04 row should say V04 takes amplitude and lag and forms its own cycle, and hands V03 F0 := kY in base mode within V03's F0 range | V04 5.5-F18 | **Adopted** (2.6 row V04). V04's own cross-field rule keeps kY in range; V03 unchanged |
| 5.5-F23 | V05 consumes item 1 for the machine without the absorber; this file said V05 takes nothing | V05 2.6, 5.5-F2, F3 | **Adopted** (2.6 row V05) as a candidate edge needing approval. Stale: V05 5.5-F3 ("V03 not edited") and its section 7 row |
| 5.5-F24 | V01 must list that item 2 reaches this file only through V02 | 5.5-F14; V01 5.5-F17 | **Done** in V01 revision 0.3. 5.5-F14 is resolved |
| 5.5-F25 | F16 listed ω = 0 among the static model's cases, but 2.2 requires ω > 0 (5.5-F6). No expected value used it | Model, 24 December 2026 | **Corrected** to 1 to 60 rad/s. A001 starts at speed 0 with the rig at rest: wave 2 must show that step without running the model |
| 5.5-F26 | 2.3 gives both half-power points for every 0 < ζ < 1/√2, but the lower one has no real value from ζ = 0.383 | Model | **Added** to 2.5: not applicable, with its sentence |
| 5.5-F27 | 2.4 did not name three values the fixtures or the query rule need: the size of the free part (F40), the error of the start short form (F44) and the time limit of the growing swing (F11) | Model | **Added** to 2.4 |
| 5.5-F28 | 2.5 and 2.7 gave no code or sentence for a search that stops at its cap, a 95 % time after 60 s, or an unknown snapshot | Model | **Added** to 2.5 as `[New]` |
| 5.5-F29 | 2.4 asks for a reason sentence with every omitted output, but none is written for: ωd and the start short form at ζ ≥ 1, MF at the natural frequency at ζ = 0, and the growth and beat values outside their case. The model omits them without a sentence | Model | Open for the model. The lesson shows none of them, so no sentence was written |
| 5.5-F30 | 4 gives the response curve an r axis with a second row in rad/s, and the force beside the displacement; the shared plot has one x axis and one y axis | Runtime | Runtime, provisional: the curve is drawn against ω in rad/s with the natural frequency marked; displacement and force are two plots, one above the other, on one time axis |
| 5.5-F31 | What 3.3 and 4 leave open in the runtime | Runtime | Runtime, provisional, following V01: three activity buttons above the stage; A001 starts at speed 0 with the rig at rest and no model run, and each visited speed adds a point; in A002 and A003 a new choice holds the motion at time 0; Reset restores the start of the activity; the three frequencies of the peak figure are given in its caption |
| 5.5-F32 | Not built in the runtime: the JSON, CSV and print exports, import and the notebook observation | Runtime | Open, for the owner: as V01 5.5-F31. The links from the worked examples into the Experiment are built (revision 0.4, 5.5-F42) |
| 5.5-F33 | The manuscript accepted 1.43 s to 1.51 s for P009; with the rule of 3.6 the lower end is 1.434 s, so 1.43 s is marked wrong | Runtime | **Corrected** in `draft/content.md` to 1.44 s to 1.51 s (F46) |
| 5.5-F34 | A few short sentences the runtime needs are not in the manuscript (for example the end of a time axis, and the descriptions of the drawings for readers who cannot see them) | Runtime | Added in plain words; wording for faculty review |
| 5.5-F35 | The Overview answered its own guess (a paragraph on machines that shake at one speed, and the titles of 1.2), printed the outcomes twice and used "matching speed" before saying what it is | audit of 28 December 2026 | The sentence moved to the first concept; the outcome paragraph removed; the titles of 1.2 and `topic.ts` reworded; "matching speed" is defined where the Experiment first uses it |
| 5.5-F36 | 3.3 gives each observation with no condition | coordinator ruling of 28 December 2026, as amended (the guess stays optional) | The guess stands above the stage, unmarked and optional. An observation is said when its run has been watched; "The swing is largest near 20 rad/s" only when 20 rad/s has been tried, otherwise the speeds tried are compared. The largest-so-far line, the whole curve, the phase curve and the worked sentences under More appear once the learner has guessed or has done what the guess is about: the speed swept past the matching speed, or a run watched |
| 5.5-F37 | Specified or expected but not built, and small departures | 3.3, 3.5, 3.7, 4 | Not built: the Assessment navigator and the Recap's next-topic link. The runtime prints 0.999 s where the manuscript has 1.00 s; some wording differs from the manuscript; the symbols ωn, ωd, cc, x0 and v0 are written on the line. `forcedRun` in `run.ts` is used by tests only. **Built in revision 0.4:** the three-run comparison of A002, the explored state of the three activities, the columns a, steady part and start part of the trace table of A003, and the time control of A002 reaching the end of its axis |
| 5.5-F38 | Which printed numbers are not model outputs | `content.ts`, `view.ts`, `lesson.ts`, the drawings; audit of 28 December 2026 | Every marked answer is a model output. Parts inside printed working (the in-phase and across terms, angles, sines and cosines), values that known slips give, and unit conversions are arithmetic outside the model; the parts are fixture F45 and the slips F46 |
| 5.5-F39 | Refused time, and two states under More and Undo | coordinator rulings R24, R27, R29, R34; screen pass of 28 December 2026 | The time box took a value it could not use without a word, leaving the drawing at the earlier time: it now says the range and the time the drawing still shows. The two lines about the start dying away are headed "With the damper fitted:", since the stage may show no damper. Undo back to speed 0 stops the clock. |
| 5.5-F40 | The table of the motion under More showed the whole run on entry | R25 as amended; coordinator request of 28 December 2026 | It could answer the guesses of A002 and A003. It now waits for the guess or the action. |
| 5.5-F41 | The run adapter records the upstream versions in `solverConfig` and neither `consumedModels` nor `phaseConventionId`; the model required `{}` and both, so it refused its own recorded run | R35; coordinator request of 28 December 2026 | **Provisional, for the owner:** `solverConfig` is `{ "modelV01": "0.1.0", "modelV02": "0.1.0" }`; the record has no `consumedModels` and no `phaseConventionId`. The model requires exactly that; the adapter is unchanged. |
| 5.5-F42 | How the items of 3.3 and 3.4 are built | 3.3, 3.4, 4; runtime | **Provisional, for faculty:** `?case=P001` to `P005` shows the block of a worked example apart from the three activities: its own displacement and force traces over two periods (steady cases) or from rest (P004, P005), with scales chosen to hold it, both speeds of P002 and P005 as parts, and one sentence once a period, or the start, has been watched. It answers no guess and marks nothing explored. The three runs of A002 are drawn together, with swing and lag in a table, under More once all three have been watched. An activity stays marked explored for the visit |
| 5.5-F43 | The table of the start from rest listed all 2001 samples: 17,000 parts of a page, which Firefox was slow to search, so that the browser check of 29 December stalled | 2.5, 3.3; coordinator's Firefox run | **Provisional, for faculty:** the table lists every fifth sample (0.0075 s) and the last one, 401 rows as in the second activity; the trace, cursor, sentences and limits still use all 2001, and no value is interpolated. The table is also built only when its samples change, not on every frame of the motion |

No other error was found on re-reading revision 0.2.

## 6. Implementation and readiness

Since the wave 1 runtime work (preview only) the folder holds `topic.ts`, `model.ts` (which imports the V01 and V02 models), `run.ts`, the lesson and problem files, the Experiment and their tests; the drawings are built in code. `draft/content.md` and `draft/fixtures.json` remain the manuscript and the reference data. No master Q3 or Q4 gate has been run.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Phase B drafts (`draft/content.md`, `draft/fixtures.json`) | DRAFTED, not accepted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", taken as the go-ahead for Phase B. That instruction is not an item-by-item scope review, a source check or a faculty approval. Checks run: 5.2 (reference re-run, fixtures generated byte-identical, manuscript numbers found) |
| Source intake (T0) | BLOCKED | No source opened (1.4, VD-12) |
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation. Depends on the V01 and V02 drafts, also unreviewed |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, VD-12); FV-1, FV-2, FV-4, FV-5, FV-6 to FV-9; every `[Memory]` statement (FV-7) |
| Scientific and content tests | BLOCKED | Unit and browser tests of the preview draft exist (`tests/README.md`) and pass where run; they are not the qualification of master Q3, and no independent review has read them |
| Integrated browser/UX/accessibility | BLOCKED | Browser specs and the accessibility sweep run on a temporary preview build; no full gate run and no user check |
| Performance/security/export | BLOCKED | Not executed; the exports are not built (5.5-F32) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of V01, V02, the chapter plan or its decisions VD-1 to VD-12 |

Record of revision 0.2: baseline `fa2c29a`, branch `claude/content-v03`. Record of revision 0.3: baseline `eed47aa` (branch `integration/wave1-2026-12-22`), branch `claude/phase-b-vibrations`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for V03.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions VD-1 to VD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| VD-1 Chapter placement | One Dynamics and vibrations chapter; directory `chapters/CH06-dynamics/` | Header, 5.5 cite the plan by that path | Change the path in the header and 5.5 |
| VD-2 Structure | One mode, optional unmarked guess, X1 clutter budget, five controls, the VN5 exception (one response curve or one trace) | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes and add an Explore parameter panel (m, k, c, F0, ω) to 4 |
| VD-3 Plant visit | None for now | 3.3, 4, 6 | Add a station section and a second surface policy |
| VD-4 Convention `V-x-eq-v1` | x from the rest position, right positive; force positive to the right | 2.1, 2.3, P005 step 3, F8, F10, F12, F36 | Re-sign those answers and fixtures; re-run the script |
| VD-5 Units on screen | rad/s in formulas, Hz beside headline frequencies | C1, 2.2 display column, 3.6 | Edit the sentences and 3.6 |
| VD-7 Scope exclusions | Rotating out-of-balance and instruments out | 1.2 Excluded content | Add objectives or blocks; L1 allows at most four objectives |
| VD-8 Horizontal rig | V01 to V03 drawn horizontally | 2.1, 3.1, 3.3, 4 Diagram | Redraw vertically; gravity still changes nothing (V01 C6) |
| VD-9 Queue unchanged | V03 after V02, all after D09 | 6 | None needed here |
| VD-10 One rig and its presets | 2.5 kg, 1000 N/m, 10 N·s/m, 20 N; speeds 10, 20, 40 rad/s | 3.2, 3.3, F1, F6 to F18, F41 | Re-run the script with the new values and replace those numbers |
| VD-11 Five-student test | Part of "done" | 1.1 duration, 5.5-F18 | Remove the reference |
| VD-12 Lecture notes | The one blocker only the owner can remove | 1.4, 6 | Not a decision this file can take |

VD-6 (V05 scope) is not used by V03, except that V05 being undamped means V03 offers it only the undamped single-mass response (2.6, candidate edge).

Proposals of this file that are not plan decisions and await the owner or faculty, each reversible locally:

| Proposal | Where | To reverse |
|---|---|---|
| Two models, static per frequency and swept in time (5.5-F7) | 2.1, 2.4, 2.7, 4.1 | Make the swept model's query a pair (t, ω) and change master S2, or split V03 into two topics |
| "The start has died away" as V02's band time with b = 5 % of X, and the estimate interval (5.5-F4) | 2.3, 2.4, 2.6, 3.4, 3.5, 3.6, F9, F22, F27, F35, F44 | Use the plan's first-reach time and its short form only, and restrict LO4 cases to r = 1 from rest |
| `singular` for the steady quantities only, with the growing motion and its time limit (5.5-F15) | 2.2, 2.5, F10, F11 | Return `singular` for the whole run at c = 0, r = 1 and drop C8's trace |
| The no-damper trace stopping at the top of A003's fixed scale (5.5-F8) | 2.5, 3.3, F11 | Give the what-if its own printed scale |
| Model bounds: F0, ω, r ≤ 20, the 1 m swing rule for the steady swing and the start, the 60 s query range | 2.2, 2.5, 2.7 | Edit the tables |
| Marking tolerances (FV-8) | 3.6 | Edit 3.6 |
| The new cases P003, P004, P005, P007, P010 and the assessment items | 3.4, 3.5 | Replace with the faculty's cases and re-run the script |

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.3 and the V01 and V02 revision 0.2 drafts, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (harmonic forced response, V01 and V02 prerequisites, 2d-only, "undamped resonance no finite steady solution; transient vs steady, peak vs natural frequency"), its formula with the phase convention now stated, and its hand-check as fixture V03-F0, executed and correct. New: four objectives with mapping; signed derivation with the steady part, the peak against ωd and ωn, the whole motion through V02's free response, and the no-damper growth; input, output, applicability and state tables, with the named state "no steady swing"; ownership and consumption statement, with what V03 offers V04; sampling, search and query policy, with the two-model answer to VM5; six-section design; three activities with task contracts; ten worked and practice cases (five new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 45 fixtures; findings; working decisions. Added `reference/v03_reference.py` and its output. No owner decision was taken; VD-1 to VD-12 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully". Reconciled with the sibling specifications on `integration/wave1-2026-12-22` (5.5-F19 to F24): VS4 whole-degree lags in sentences (5.5-F10 withdrawn), F13 changed to a bound, the V04 and V05 consumer rows corrected, the V01 and V02 follow-ups recorded as done. No model change. Added 3.0 (content blocks), the manuscript `draft/content.md`, the generated `draft/fixtures.json` and its generator `reference/make_fixtures.py`; appended section 13 to the reference script (earlier lines unchanged). Readiness: Phase B drafted; T0 and every gate still BLOCKED.

**Revision 0.3, corrected 24 December 2026** after an independent audit of the lesson manuscript: the lag is written with tan⁻¹ and the add-180° rule instead of atan2 in learner text; the rig's damper is stated in C1 and FIG1; C2 and the recap take-away no longer overstate in-step and opposite motion; P009 describes its system in words; P103 asks about the size of the swing, since no curve is shown; P106 has options; P002 and P105 use a tighter answer rule for three nearly equal values (3.6); "matching speed" is defined; C5 and C6 give the reason for the two formulas. In the fixtures, floating-point noise around zero (F9, F12) is stored as 0. No model change.

**Revision 0.3, model written 24 December 2026:** `model.ts` and its fixture tests (draft, preview only). Sentences added to 2.5, three values to 2.4, F16 reworded, findings 5.5-F25 to F29. No equation, range or expected number changed. No approval.

**Revision 0.4 (29 December 2026):** the parts of 3.3 and 3.4 that 5.5 recorded as not built are built, except those left for the owner (5.5-F32, F37, F42). No equation, number or fixture changed. No approval.

**Revision 0.5 (29 December 2026):** 5.5-F43, found by the Firefox run of the browser specs. No equation, number or fixture changed. No approval.

**Revision 0.3, runtime written 24 December 2026:** the six sections and the three activities are built as a draft, preview-only lesson. The model gained two static entries (2.7) and the fixtures two records of printed values (5.1); no earlier fixture, input range or equation changed. One accepted interval of the manuscript was corrected (5.5-F33). Findings 5.5-F30 to F34 record the provisional choices and what is not built.
