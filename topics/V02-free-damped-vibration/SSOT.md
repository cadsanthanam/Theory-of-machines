# V02 — Free damped vibration

Revision 0.4 | 29 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md`: specification reconciled with the sibling specifications, lesson manuscript `draft/content.md` and fixture data `draft/fixtures.json` drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `eed47aa` (branch `integration/wave1-2026-12-22`; revision 0.2 was written at `1ddda5a`); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for V02. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (VN, VC, VS, VQ, VP, VE, VM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. V01 is cited from its own draft SSOT (`topics/V01-free-undamped-vibration/SSOT.md`, revision 0.3) by section number, for example "V01 2.7". Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_vibrations_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_vibrations_reference_output.txt`) or by the topic-local script `reference/v02_reference.py` (output cited as **v02:L*n***, line *n* of `reference/v02_reference_output.txt`). Neither shares code with the application, and the V02 script shares none with the chapter script or with V01's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FV-7). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | V02 Free damped vibration; family Dynamics and vibrations, V subgroup (master A3). Chapter number and name wait on VD-1; no display number is used here |
| Prerequisite | V01 (as in the starter). A **learning** prerequisite (the rig, ωn, the period, the free response) and a **model** dependency: V02 consumes V01's natural frequency for every damper and hands the whole run back to V01 when there is no damper (2.7). No other edge |
| Required prior skills (not edges) | Everything V01 needs; the natural logarithm and the exponential e^(−a t) at school level |
| Model ownership | V02 owns model `v02-free-damped` and the static helper `decrementFromTops` (2.7). Candidate consumer: V03 (2.7); no API is frozen |
| Duration | 45 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (VD-11) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (V02-C1 to V02-C7); Experiment activities V02-A001 to V02-A003; worked and practice problems V02-P001 to V02-P007; assessment items V02-P101 to V02-P108; figures V02-FIG1 to V02-FIG6; fixtures V02-F0 to V02-F38; content blocks of `draft/content.md` carry these IDs plus V02-OV1, V02-SCOPE, V02-SYM and V02-RC1 (3.0) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the critical damping coefficient and the damping ratio, say which of the three kinds of motion you have, and find the damped frequency and period | C1, C3, C4, C5 | V02-A002 (More: ζ) | P001 (worked); P005 (practice) | P101, P102 | F1 to F4, F7, F14, F18, F22, F23 |
| LO2 | Work out the damping of a real system from two tops of its trace | C6, C7 | V02-A003 | P002 (worked); P006 (practice) | P103, P104 | F2, F6, F15, F19, F24, F25, F35 |
| LO3 | Say how high each top of a lightly damped motion will be, and how many swings it takes to fall to a given fraction | C2, C6 | V02-A001 | P001, P003 (worked); P005 (practice) | P105, P106 | F1, F2, F12, F14, F16, F18, F26, F27 |
| LO4 | Compare how a light, a critical and a heavy damper bring the mass back to rest, and say which of them swing past the centre | C4 | V02-A002 | P004 (worked); P007 (practice) | P107, P108 | F1, F3 to F5, F10, F11, F13, F17, F20, F21, F28, F29 |

Excluded content, and why (all pending FV-4 and VD-7): dry (Coulomb) friction damping and any damping not proportional to speed; damping of a disc on a shaft (the torsional twin of this model is not planned); the energy lost per cycle as a quantity of its own; a driving force (V03); mounts (V04); two masses (V05); vibration instruments. The chapter plan places them elsewhere or leaves them out until faculty decide; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "The pointer of a spring scale has to settle quickly, or you cannot read it." `[New]` (FV-9) |
| Driving question | "How much damping stops the mass soonest?" (chapter plan 6.2). Its honest answer is given in A002 and the Recap: critical damping is the least damping that brings the mass back without a swing past the centre; a little less than critical gets within a small band sooner, by swinging past the centre by less than the band (finding 5.5-F1) |
| Weak-learner scaffolds | The V01 rig met again with a damper added (2.5 kg on 1000 N/m); ratios in words before formulas ("each top just over half the last"); the fixed printed scale of V01; the trace drawn by the motion; one sentence after each action; units always written; "settled" always said with its band ("within 1 mm of rest for good"); two-rung hint ladders; plain word first, engineering term second (Chapter 1 X10 as working decision VD-2) |
| Transfer goal | V03 drives this damped rig with a force: ζ and cc are met again in the magnification factor, and the start-up swing dies away as the free motion of this topic. The decrement measured from a trace (A003, P002, P006) is how damping is found on a real machine |

Likely misconceptions `[Memory]` (chapter plan 6.2 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | More damping always brings the mass to rest sooner | C4, V02-A002, P004, P007, P108 |
| M-b | Each swing is smaller than the last by the same number of millimetres | C2, V02-A001 (More), P003, P106 |
| M-c | Damping changes the frequency a great deal | C5 (0.501 % at ζ = 0.1), P101 |
| M-d | The logarithmic decrement can be used for any damping | C7, 2.6, P107 |
| M-e | Critical damping means the mass does not move | C4, P004 part (c), P107 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (VD-12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation (ξ for ζ, Λ for δ) or answers, rows are added to 5.4 and the numbers are re-run through `reference/v02_reference.py` (FV-2, FV-6).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `v02-free-damped`, version 0.1.0 (draft), owner V02, dependency `v01-free-undamped` (2.7). **Exact for this model** (VE1): every response is a closed form of the stated linear equation. The short form δ ≈ 2πζ is a separate output, always labelled "Short form" with its error (VE2). One static helper: `decrementFromTops` |
| Geometry | Convention `V-x-eq-v1` (VC1, VC2, VD-4), as V01 2.1: a block on a frictionless horizontal guide, a spring and a dashpot side by side to a fixed wall on the left; x from the rest position, positive to the right; v = x′, a = x″ positive the same way. t = 0 is the instant of release. Figure V02-FIG1 |
| Assumptions | `Idealised` (VE2): a massless linear spring; a damper whose force is exactly proportional to the speed and opposes it; a rigid block; no dry friction; motion along one line; the wall does not move. Every number is a property of that model, not a measurement (VE3) |
| Inputs | Table 2.2 (run) and 2.3 (helper) |
| Equations | Derivation 2.4; final expressions 2.5 |
| Outputs | Table 2.5, with per-quantity applicability |
| Method | Closed form (VM2): one formula per regime, the critical formula used only when c equals cc exactly, and one form valid in every regime used near ζ = 1 (2.4, equation 7) so that nothing is divided by ωd or by s1 − s2. The band time (2.5) is the one quantity that needs a search: a bisection on a bracket found in closed form, at most 200 halvings (2.8). No time stepping runs in the application |
| Boundary | 2.6: invalid inputs with their own sentences (negative damping among them); zero damping handed back to V01; outputs that do not apply in a regime; no events, no singular state |
| Sampling | 2.8: query coordinate t in seconds, 0 to 60 s inclusive; trace samples at most Tn/200 apart |
| Verification | Independent references `ch06_vibrations_reference.py` and `reference/v02_reference.py` (routes A closed form by regime, A2 one form, B transition matrix with no regime split and no trigonometry, C fixed-step Runge-Kutta with timed events, S bisection searches; largest disagreements in 5.2). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file; the bounds of m, k, x0, v0 and the swing limit are those of V01 2.2, so that every valid V02 run is also a valid V01 run and the hand-back of 2.7 can never fail validation.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default |
|---|---|---|---|---|---|
| `massKg` | m | moving mass | kg | 0.001 ≤ m ≤ 100 000 (as V01) | 2.5 |
| `stiffnessNPerM` | k | spring stiffness | N/m (kN/m from 10 000 N/m up) | 0.1 ≤ k ≤ 1 × 10⁹ (as V01) | 1000 |
| `dampingNsPerM` | c | viscous damping coefficient | N·s/m | 0 ≤ c ≤ 1 × 10⁹ `[New]` | 10 |
| `x0M` | x0 | displacement at release | m (mm) | −1 ≤ x0 ≤ 1 (as V01) | 0.020 |
| `v0MPerS` | v0 | velocity at release | m/s | −100 ≤ v0 ≤ 100 (as V01) | 0 |
| `bandM` | b | half-width of the band used for the band time (2.5) | m (mm) | 1 × 10⁻⁶ ≤ b ≤ 1 `[New]` | 0.001 |

**Cross-field constraints** `[New]`: (1) ζ = c/cc ≤ 20, so that the fast over-damped root is smaller than 40 ωn in size and every drawing can be checked; (2) √(x0² + m v0²/k) ≤ 1 m, the V01 swing limit. Because the damper only removes energy (2.4), |x(t)| never exceeds this value, so (2) also bounds the whole damped motion. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`.

### 2.3 Inputs of the static helper `decrementFromTops`

| Key | Meaning | Range, inclusive `[New]` |
|---|---|---|
| `firstTopM` x_i | an earlier top (on the starting side) | 1 × 10⁻⁶ ≤ x_i ≤ 1 |
| `laterTopM` x_(i+n) | a later top on the same side | 0 < x_(i+n) < x_i |
| `cycles` n | whole cycles between them | integer, 1 ≤ n ≤ 100 |
| either `massKg`, `stiffnessNPerM` | the rig, when known | as 2.2 |
| or `massKg`, `dampedPeriodS` Td | the mass and the measured damped period | m as 2.2; 1 × 10⁻⁵ ≤ Td ≤ 100 s |

Outputs: δ = (1/n) ln(x_i/x_(i+n)); ζ = δ/√(4π² + δ²) (exact); the short form δ/2π with its error in percent; with m and k: ωn (from V01), cc, c = ζ cc, ωd, Td; with m and Td: ωd = 2π/Td, ωn = ωd/√(1 − ζ²), k = m ωn², cc, c. A static model (master S2: no query).

### 2.4 Derivation `[Memory]` (signed, SI)

**Equation of motion.** The block is at x with velocity v (positive to the right). The spring pulls it back with −k x (V01 2.4). The damper resists motion: its force on the block is −c v, to the left while the block moves right and to the right while it moves left, larger the faster it moves. Newton's second law along +x:

  m x″ + c x′ + k x = 0.  (1)

With ωn = √(k/m) (V01's, consumed; VQ1) and the damping ratio ζ = c/cc, where cc = 2√(k m) = 2 m ωn, equation (1) divided by m is x″ + 2ζωn x′ + ωn² x = 0. Units: c/m is 1/s, as is ωn, so ζ has no unit.

**Energy.** Multiply (1) by x′: d/dt (½ m v² + ½ k x²) = −c v² ≤ 0. The damper only removes energy, so ½ k x² ≤ ½ m v0² + ½ k x0² at every instant: |x(t)| ≤ √(x0² + m v0²/k) (the bound of 2.2 and of the band search in 2.8). With c < 0 the energy would grow; that is not a damper (2.6).

**Roots.** Try x = e^(st): m s² + c s + k = 0, s = ωn (−ζ ± √(ζ² − 1)). The sign of ζ² − 1 gives three regimes (VQ2).

**Under-damped, 0 < ζ < 1.** s = −ζωn ± i ωd with ωd = ωn √(1 − ζ²). Fitting x(0) = x0, x′(0) = v0:

  x(t) = e^(−ζωn t) [x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t],  (2)
  v(t) = e^(−ζωn t) [v0 cos ωd t − ((ωn² x0 + ζωn v0)/ωd) sin ωd t].

The bracket repeats every Td = 2π/ωd, so x(t + Td) = e^(−ζωn Td) x(t) for every t. Two tops on the same side are one Td apart, so their ratio is the same for every pair and every start:

  δ = ln(x_i / x_(i+1)) = ζωn Td = 2πζ/√(1 − ζ²),  ζ = δ/√(4π² + δ²),  (3)

the second by solving δ² (1 − ζ²) = 4π² ζ². Over n cycles δ = (1/n) ln(x_i/x_(i+n)). The tops are where v = 0 with x > 0: from (2), tan ωd t = v0/((ωn² x0 + ζωn v0)/ωd), every Td/2 in turn a top and a trough. Released at rest the tops are at t = n Td with heights x0 e^(−nδ): they lie exactly on the curve x0 e^(−ζωn t), "the curve through the tops". That curve is not a bound: just after each top the trace is slightly above it. The bounding envelope is ±x0 e^(−ζωn t)/√(1 − ζ²), 1.005 times larger at ζ = 0.1 and 1.013 at ζ = 0.16 (v02:L10, L26; finding 5.5-F2). A trough follows each top by Td/2 at x0 e^(−(n + ½)δ) on the other side.

**Critically damped, ζ = 1.** A repeated root s = −ωn:

  x(t) = [x0 + (v0 + ωn x0) t] e^(−ωn t),  v(t) = [v0 − ωn (v0 + ωn x0) t] e^(−ωn t).  (4)

x = 0 only where x0 + (v0 + ωn x0) t = 0, at t = −x0/(v0 + ωn x0): at most once, and only for t > 0 when the start throws the mass toward the centre faster than ωn |x0|. Released at rest both factors are positive, so the mass never crosses (ch:L77, L78; v02:L99 to L101). The furthest point past the centre, where v = 0, is at t = (B − ωn x0)/(ωn B) with B = v0 + ωn x0.

**Over-damped, ζ > 1.** Two real roots s1 = −ωn (ζ − √(ζ² − 1)) (slow) and s2 = −ωn (ζ + √(ζ² − 1)) (fast). Because s1 s2 = ωn², s1 is evaluated as ωn²/s2, which avoids the loss of digits in ζ − √(ζ² − 1) for large ζ (v02:L66).

  x(t) = C1 e^(s1 t) + C2 e^(s2 t),  C1 = (v0 − s2 x0)/(s1 − s2),  C2 = (s1 x0 − v0)/(s1 − s2).  (5)

x = 0 where C1 e^(s1 t) = −C2 e^(s2 t): at most one t.

**No damper, c = 0.** ζ = 0 and (2) becomes x0 cos ωn t + (v0/ωn) sin ωn t, which is V01's equation (2) exactly: ωd = ωn, Td = Tn, δ = 0, every top equal. That case is V01's model, and this model hands it back (2.7): it does not evaluate an undamped motion of its own. As c → 0 the damped response tends to V01's continuously (x(1 s) differs by 7.2 × 10⁻¹¹ of x0 at c = 10⁻⁹ N·s/m; v02:L94).

**One form for every regime.** Write β² = (ζ² − 1) ωn² (negative below critical) and q = β² t². Then (2), (4) and (5) are all

  x(t) = e^(−ζωn t) [x0 C(q) + (v0 + ζωn x0) t S(q)],  v(t) = e^(−ζωn t) [v0 C(q) − (ωn² x0 + ζωn v0) t S(q)],  (6)

with C(q) = Σ q^j/(2j)! and S(q) = Σ q^j/(2j + 1)! (cos and sin(ωd t)/(ωd t) when q < 0; 1 and 1 at q = 0; cosh and sinh when q > 0). Form (6) divides by nothing, so it is continuous through ζ = 1. The model evaluates (6) by its series when |q| ≤ 1 and (2), (4), (5) otherwise (method, 2.8). The reason is numerical: at ζ = 1 + 10⁻¹⁴ the textbook over-damped form (5) loses 9.0 × 10⁻¹¹ of x0 to cancellation while (6) agrees with the transition matrix to 10⁻¹⁴ (v02:L110, L111).

**Short forms** (VE2). For small ζ, √(1 − ζ²) ≈ 1, so δ ≈ 2πζ, ζ ≈ δ/2π and ωd ≈ ωn. ωd is below ωn, and 2πζ is below δ, by the same fraction 1 − √(1 − ζ²): 0.125 % at ζ = 0.05, 0.501 % at 0.1, 1.29 % at 0.16, 2.02 % at 0.2, 4.61 % at 0.3, 13.4 % at 0.5 (ch:L71 to L76; v02:L77 to L82). Taken backward, ζ ≈ δ/2π is high by 0.125 %, 0.504 %, 1.31 %, 2.06 %, 4.83 % and 15.5 % at the same ζ; it is within 1 % up to ζ = 0.140 (v02:L77 to L83).

### 2.5 Equations and outputs

| Output | Definition | Unit (display, VS4) | Applies when |
|---|---|---|---|
| `naturalFrequencyRadPerS` ωn | V01's output for the same m, k (consumed) | rad/s (3 s.f.) | always |
| `criticalDampingNsPerM` cc | 2 m ωn | N·s/m (3 s.f.) | always |
| `dampingRatio` ζ | c/cc | number (3 s.f.; 2.6 near-critical rule) | always |
| `undampedPeriodS` | 2π/ωn, the period of the same mass and spring with no damper | s (3 s.f.) | always |
| `frequencyLoweringPercent` | 100 (1 − √(1 − ζ²)): how far ωd lies below ωn | % (3 s.f.) | ζ < 1 |
| `regime` | `undamped` (c = 0), `under-damped` (c < cc), `critically damped` (c = cc exactly), `over-damped` (c > cc) | words (FV-13) | always |
| `dampedFrequencyRadPerS` ωd, `dampedFrequencyHz`, `dampedPeriodS` Td | ωn √(1 − ζ²); ωd/2π; 2π/ωd | rad/s, Hz, s (3 s.f.) | ζ < 1; at c = 0 equal to V01's ωn, fn, Tn |
| `logDecrement` δ | (3) | number (3 s.f.) | ζ < 1; 0 at c = 0 |
| `topRatio` e^δ and `nextTopFraction` e^(−δ) | from δ | number (3 s.f.) | ζ < 1; 1 at c = 0 |
| `decrementShortForm` 2πζ and `shortFormErrorPercent` | 2πζ; (δ − 2πζ)/δ × 100 | number; % (3 s.f.) | 0 < ζ < 1; labelled "Short form" |
| `tops` | the first six tops (t_j, x_j) at t_j ≤ 60 s, with x_j > 0 | s, m (mm) | ζ < 1 and the mass moves |
| `repeatedRootPerS` | −ωn | 1/s | ζ = 1 |
| `rootsPerS` s1, s2 | (5) | 1/s | ζ > 1 |
| `crossingTimeS` | the one time x = 0, or "does not cross" | s | ζ ≥ 1 |
| `bandTimeS` | last time \|x\| ≥ b (b = `bandM`); 0 if \|x\| < b throughout | s (3 s.f.) | c > 0 and the result is ≤ 60 s |
| query `displacement` x(t), `velocity` v(t), `acceleration` a(t) | (2), (4), (5) or (6); a = −(c v + k x)/m | m (mm), m/s, m/s² | 0 ≤ t ≤ 60 s |
| query `curveThroughTops` | x_1 e^(−ζωn (t − t_1)) through the first top (t_1, x_1) | m (mm) | ζ < 1 and the mass moves |

An output that does not apply is omitted from the run, with an applicability record holding the reason sentence of 2.6, never a zero or a filler value (master S2). Signed values appear only in More and in Solved problems; learner sentences give sizes with the direction in words (VC7).

### 2.6 Invalid, boundary and not-applicable states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Negative damping | c < 0 | `invalid-input`, `v02.damping-negative` | "A damper only takes energy out of the motion. A negative value would push the mass along and make each swing bigger than the last, so it is not allowed. Choose zero or more." (with the preset and c = −10 N·s/m each top would be 1.88 times the last; v02:L96, for the C1 side note only) |
| Mass not positive | m ≤ 0 | `invalid-input`, `v02.mass-not-positive` | "The mass must be more than zero." |
| No spring | k = 0 | `invalid-input`, `v02.stiffness-zero` | "With no spring, nothing pulls the mass back, so it does not swing. The damper only slows it to a stop." |
| Spring that pushes away | k < 0 | `invalid-input`, `v02.stiffness-negative` | "A spring that pushes the mass away makes it run off. There is no swing to damp." |
| Damper too large | ζ > 20 | `invalid-input`, `v02.damping-too-large` | "This damper is more than 20 times the critical value. Choose a smaller damper." |
| Swing too large | √(x0² + m v0²/k) > 1 m | `invalid-input`, `v02.swing-too-large` | "This start would swing the mass more than 1 m. Choose a smaller pull or a slower start." |
| Outside the range | any value outside 2.2 or 2.3 | `invalid-input`, `v02.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key | `invalid-input`, `v02.not-valid` | "Enter a number for {quantity}." |
| Helper: later top not lower | x_(i+n) ≥ x_i | `invalid-input`, `v02.tops-not-decreasing` | "The later top must be lower than the earlier one: with damping each top is lower than the last." |
| Helper: top not positive | x ≤ 0 | `invalid-input`, `v02.top-not-positive` | "Measure both tops on the starting side, above the rest position." |
| No damper | c = 0 | run `valid`, regime `undamped`; all motion outputs are V01's (2.7); `bandTimeS` not applicable | Sentence: "With no damper the mass swings for ever, as in Free undamped vibration." Band time: "Not defined: with no damper the swing never dies away." |
| Not under-damped | ζ ≥ 1 | ωd, Td, δ, top ratio, short form, tops, curve through the tops: not applicable | δ: "Not defined: with this much damping the mass does not swing, so there are no tops to compare." ωd, Td: "Not defined: the mass does not swing, so there is no damped period." |
| Under-damped | ζ < 1 | roots and crossing time: not applicable | "Not used: below critical damping the mass swings, so it crosses the centre again and again." |
| Near critical (display only) | ζ ≠ 1 but shown as 1.00 | not a model state | "ζ = 1.00 (just below critical)" or "(just above critical)"; the regime word follows the exact rule of 2.5 |
| Zero swing | x0 = 0 and v0 = 0 | run `valid`; every query value 0; tops, crossing and curve through the tops not applicable; band time 0 | "The mass was not pulled or pushed, so it stays at rest." |
| Band time beyond the domain | the last time outside the band is later than 60 s | `bandTimeS` `unsupported`, `v02.band-time-out-of-range` | "The mass is still swinging more than {b} from rest after 60 s." (preset with c = 0.01 N·s/m: about 1498 s; v02:L394) |
| Query outside time range | t < 0 or t > 60 s | query `unsupported`, `v02.time-out-of-range` | Export and tests only: "Time must be from 0 s to 60 s." |
| Drag at the rig's limit | the Experiment's pull reaches ±20 mm | not a model state | "The pull stops at 20 mm on this rig." |
| End of the time axis | playback reaches the end of the axis | not a model state | "The trace has reached the end of the time axis. Press Reset this to start again." |

Sentences and codes added with the model (24 December 2026, findings 5.5-F23 to F25; draft `[New]`):

| State | Status and code | Sentence |
|---|---|---|
| Critically damped: the two roots s1, s2 | not applicable | "Not used: at critical damping the two roots are one repeated root." |
| Over-damped: the repeated root | not applicable | "Not used: above critical damping there are two different roots." |
| Zero swing: tops, curve through them, crossing time | not applicable | "The mass was not pulled or pushed, so it stays at rest." |
| So close below critical that e^δ is too large for a number (ζ within about 10⁻¹⁴ of 1) | top ratio and next-top fraction not applicable | "Not shown: each top is too small to compare with the one before." |
| Band-time search reaches its cap (not expected) | `bandTimeS` `nonconverged`, `v02.band-time-not-converged` | "The band time could not be found." |
| Helper given one rig value, or the stiffness and the period | `invalid-input`, `v02.not-valid` | "Give the mass with either the spring stiffness or the damped period." |
| Snapshot of another topic, model, version, convention or V01 version, an extra key, or a solver setting other than the V01 version | `unsupported`, `v02.unsupported-snapshot` | "This case was not made for this version of the model." |

There are **no events** (no stop, impact or contact), **no singular state** inside the valid domain, and the branch between regimes is not a discontinuity: the response is continuous in ζ through 1 (v02:L102 to L116). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What V02 owns, what it consumes, and who may consume it (candidate, not frozen)

V02 owns exactly these equations (master P2):

1. cc = 2√(k m) = 2 m ωn and ζ = c/cc, and the classification into regimes by ζ.
2. ωd = ωn √(1 − ζ²) and Td = 2π/ωd for ζ < 1.
3. The damped free response (2), (4), (5), its one-form (6), velocity and acceleration, for c > 0 and any valid start; the roots; the at-most-one crossing for ζ ≥ 1.
4. The logarithmic decrement (3) and its inverse, the top ratio, the tops and the curve through them, and the short forms δ ≈ 2πζ, ζ ≈ δ/2π, ωd ≈ ωn with their errors (VE2).
5. The band time for a band b.
6. The helper `decrementFromTops`.

V02 consumes from V01 (V01 2.7, items 1 and 2):

| From V01 | Used for | How |
|---|---|---|
| Item 1: ωn = √(k/m) | every run (VQ1); cc = 2 m ωn | the `naturalFrequencyRadPerS` output of V01's `solve` for the same m, k, x0, v0 |
| Item 2: the undamped free response | the whole run when c = 0 | V02's `solve` returns V01's run outputs and V02's `query` returns V01's `query` values, with V02's own ζ = 0, cc, regime `undamped`, δ = 0 and top ratio 1 added. The domains of 2.2 equal V01's, so the call cannot fail validation |

V02 does not re-derive ωn, the undamped motion, or V01's static deflection. V01 2.7 (revision 0.3) offers this run-time call of item 2 (finding 5.5-F14, adopted there); section 7 gives the local reversal.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)` for the swept model; `decrementFromTops(...)`, `turningPoint(parametersSI)` (the one turning time of a critical or over-damped motion, or none) and `wholeCyclesBelow(logDecrement, fraction)` (whole cycles until the tops fall below a fraction of the first) as static models. Snapshot: topicId `V02`, modelId `v02-free-damped`, modelVersion `0.1.0`, schemaVersion 1, conventionId `V-x-eq-v1`, solverConfig `{ "modelV01": "0.1.0" }`: the version of the V01 model called, so that a run is reproducible only with the same V01. These seven fields are the whole record.

Candidate consumers (the chapter plan's VM1 edges; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Does not take from V02 |
|---|---|---|
| V03 | items 1 and 2 (cc and ζ, which its magnification factor and phase use; ωd); item 3 (the free response for its starting transient: the start xs = x0 − x_p(0), vs = v0 − v_p(0), where x_p is V03's steady motion, so the start from rest is xs = −x_p(0), vs = −v_p(0); VM1; finding 5.5-F19); item 5 if its "start-up swing has died away" sentence uses a band | its forced response, MF, φ |
| V04 | nothing directly; ζ reaches it through V03 (VM1) | transmissibility |
| V05 | nothing (VM1; V05 is undamped, VD-6). V02 is a learning prerequisite only | — |

If V03's starting transients need a larger domain than 2.2 (for example a swing limit above 1 m), that is a change to this file, not a second damped solver in V03.

### 2.8 Sampling, cursor, search and query policy

| Item | Policy |
|---|---|
| Query coordinate | Time t in seconds since release; 0 ≤ t ≤ 60 s inclusive; every displayed or exported value at a time is an exact closed-form query (preset c = 10 at 60 s: x = 1.54 × 10⁻⁵⁴ m; v02:L393) |
| Evaluation | (2), (4) or (5) by regime when \|q\| > 1; the series of (6) when \|q\| ≤ 1 (at most 40 terms; it converges for every q); critical branch (4) only when c = cc exactly; s1 = ωn²/s2 |
| Time axis of the Experiment | 0 to 5 Tn of the preset rig = 1.5708 s (VP1; v02:L221), the same for every damper |
| Trace samples | Equal steps from 0 to the end of the axis, both endpoints included; N = 200 × ⌈axis/Tn⌉ intervals using the undamped Tn, which exists for every damper: preset 1000 intervals, step 1.571 ms (v02:L221) |
| Interpolation | The drawn trace joins samples with straight lines; display only. Largest chord error over the axis: 1.23 × 10⁻⁴ of x0 for c = 10, 1.20 × 10⁻⁴ for c = 100, 1.16 × 10⁻⁴ for c = 200, all under the bound 1 − cos(π/200) = 1.23 × 10⁻⁴ (v02:L222 to L227). Cursor, metrics, tables, sentences, grading and export never interpolate |
| Band-time search | Bracket in closed form: for ζ < 1 the extremes alternate every Td/2 and fall by e^(−δ/2) each, so the last extreme with \|x\| ≥ b is found by a formula, and \|x\| is monotone from it to the next zero; for ζ ≥ 1 there is at most one extreme (closed form), after which \|x\| falls monotonically, and the upper end of the bracket is where the energy bound of 2.4 drops below b. Then bisection on \|x(t)\| − b, at most 200 halvings, stopping when the bracket is shorter than 10⁻¹² Tn; `nonconverged` if the cap is reached (not expected: 200 halvings of a 60 s bracket reach 10⁻⁵⁸ s) |
| Cursor | Not a parameter (master S3). It follows playback, the scrubber in More and the step buttons; a new committed case keeps the cursor time if it is on the axis, otherwise resets it to 0 |
| Export grid | The trace samples plus the cursor row; the grid is recorded in the export (E2) |
| Convergence | The series of (6) is tested against route B near ζ = 1 (F11); the band search against route C (F1 to F5, F13) |

## 3. Teaching content and experiment design

### 3.0 Content blocks (Phase B, `draft/content.md`, content version 0.3)

The lesson manuscript holds every learner-facing block of this section, in learner language (master L2), each under a marker `<!-- block: ID kind: ... -->` whose ID is that of this section.

| Section | Block IDs in `draft/content.md` | Designed in |
|---|---|---|
| Overview | V02-OV1 (question, guess, prior link, outcomes), V02-SCOPE, V02-SYM | 3.1 |
| Concepts | V02-C1 to V02-C7 (each with a quick check; C1 carries the negative-damping note) | 3.2 |
| Experiment | V02-A001, V02-A002, V02-A003 | 3.3 |
| Solved problems | V02-P001 to V02-P004 (worked), V02-P005 to V02-P007 (practice: hints, full solution, slip feedback) | 3.4 |
| Assessment | V02-P101 to V02-P108 (answer, hints, slip feedback, solution line) | 3.5, 3.6 |
| Recap | V02-RC1 | 3.7 |
| Figures | V02-FIG1 to V02-FIG6 (briefs in words and text alternatives; no image files) | 3.1 to 3.3, 4 |

Every number of the manuscript is printed by `reference/v02_reference.py`; the values used only in the manuscript (falls between tops, step factors, a quick-check value) are its section 14. The fixture data `draft/fixtures.json` is written by `reference/make_fixtures.py` from the reference output (5.1).

### 3.1 Overview (route `intro`)

- **Application and question.** The spring scale (1.3) and the driving question. Figure V02-FIG1 (original, procedural): the V01 rig drawn horizontally (VC3, VD-8) with a dashpot beside the spring; the x axis with its zero at the rest position and "+x" to the right; labels "2.50 kg" and "1000 N/m", and the damper labelled only by name.
- **Prerequisite refresher.** "In Free undamped vibration the mass swung for ever at 0.314 s a swing. Here a damper is added: the same mass, the same spring, and something that slows the motion." Link to V01.
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes" (VD-11).
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment rig or a trace from the model in the same style (original, procedural).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| V02-C1 | What a damper does | "A damper is like a piston in oil. It pushes against the motion, and the faster the mass moves, the harder it pushes: the force is c v, against the velocity. It takes energy out of the swing and turns it into heat." Side note: the negative-damping sentence of 2.6 | V02-FIG2: the block moving right with the damper force arrow to the left, and moving left with it to the right | — | "Where in the swing does the damper push hardest?" (at the centre, where the mass is fastest) |
| V02-C2 | Light damping: each top a fixed fraction | "With a light damper the mass still swings, but each top is lower than the last by the same fraction, not by the same number of millimetres. On the rig with a 10 N·s/m damper each top is 0.532 of the one before: 20.0, 10.6, 5.66, 3.01 mm." (ch:L52, L54) | V02-FIG3 (part 1): the c = 10 trace with dots on the tops | M-b | "The first fall is about 9 mm. Will the next fall also be about 9 mm?" |
| V02-C3 | Critical damping and the damping ratio | "There is one damper that just stops the swinging: the critical damper, cc = 2√(k m). It can also be written cc = 2 m ωn. For the rig cc = 100 N·s/m. The damping ratio ζ = c/cc says how big a damper is compared with it: ζ = 0.1 for 10 N·s/m." (ch:L51) | none (equation and the rig's numbers) | — | "Is the critical damper for a heavier mass on the same spring bigger or smaller?" |
| V02-C4 | The three regimes side by side | "Below critical (ζ < 1) the mass swings past the centre and dies away: under-damped. At critical (ζ = 1) it comes back without a swing past the centre. Above critical (ζ > 1) it also comes back without a swing, but more slowly: over-damped." With the band: "For the rig released from 20 mm, the light, critical and heavy dampers bring the mass within 1 mm of rest for good after 1.45 s, 0.237 s and 0.573 s." A critically damped mass can still cross the centre once if it is thrown hard toward it (P004 c). The positions for a start at x0 with v0 are stated in this block: under-damped x = e^(−ζωn t)[x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t]; critical x = [x0 + (v0 + ωn x0) t] e^(−ωn t); over-damped x = C1 e^(s1 t) + C2 e^(s2 t), s1, s2 = −ωn(ζ ∓ √(ζ² − 1)), C1 = (v0 − s2 x0)/(s1 − s2), C2 = (s1 x0 − v0)/(s1 − s2) | V02-FIG4: the three preset traces on the fixed scale (c = 10, 100, 200; ch:L52 to L69) | M-a, M-e | "Will the heaviest damper bring the mass back soonest?" |
| V02-C5 | The damped frequency, and how little it differs | "A damped mass swings a little more slowly: ωd = ωn √(1 − ζ²). With ζ = 0.1 the angular frequency is only 0.501 % lower: 19.9 rad/s instead of 20.0 rad/s, so one swing takes 0.316 s instead of 0.314 s." (ch:L52, L72) | V02-FIG3 (part 2): the c = 0 and c = 10 traces, their first tops 0.314 s and 0.316 s apart from release | M-c | "With a light damper, does one swing take much longer, a little longer, or the same time?" |
| V02-C6 | The logarithmic decrement: damping from two tops | "Take two tops on the same side. The natural log of their ratio is the logarithmic decrement: δ = ln(x_i/x_(i+1)), or, n cycles apart, δ = (1/n) ln(x_i/x_(i+n)). Then ζ = δ/√(4π² + δ²). For small damping the short form ζ ≈ δ/2π is close: 0.162 instead of 0.160 for the activity's rig." (ch:L58, L59) | V02-FIG5: the c = 16 trace with two tops marked and the cycles between them counted | — | "Two tops two cycles apart: is δ the log of their ratio, or half of it?" |
| V02-C7 | Where the decrement cannot be used | "At critical damping or more there are no tops to compare, so the decrement is not defined. The short form also gets worse as damping grows: 4.83 % too high at ζ = 0.3." (v02:L81) | V02-FIG6: a critical trace with no second top, labelled "no tops to compare" | M-d | "Could you measure the damping of the heavy damper this way?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision VD-2). Controls: Play, Reset this, one activity action, More, Next (five at most, X1, V2). The stage shows the rig and, beside it, one empty time axis on which the motion draws its own trace (VN5, the only X1 exception); on entry at most the two rig figures "2.50 kg" and "1000 N/m". No Plant visit (VN4, VD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (V02-A001) | Watch it die away | "Let the mass go and watch the top of each swing." | The block: drag along the guide, or the pull choices 10 mm and 20 mm (one selector, the button equivalent of the drag, X9); Play releases it; the damper is 10 N·s/m | "Each top is 0.532 of the one before: just over half." (ch:L52) | Tops 20.0, 10.6, 5.66, 3.01 mm for a 20 mm pull (ch:L54); ratio and δ = 0.631; the curve through the tops on request (VP6, 2.4); "Is the fall the same number of millimetres each time?" with "No: 9.36 mm, then 4.98 mm, then 2.65 mm. The fraction stays the same." (differences of the tops of v02:L11) |
| 2 (V02-A002) | Try three dampers | "Fit each damper in turn and let the mass go." | What-if selector: Light (10 N·s/m), Critical (100 N·s/m), Heavy (200 N·s/m); Play | Light: "With the light damper the mass swings past the centre again and again, and stays within 1 mm of rest only after 1.45 s." Critical: "With the critical damper the mass comes back without swinging past the centre, and stays within 1 mm of rest after 0.237 s." Heavy: "With the heavy damper the mass creeps back, and stays within 1 mm of rest only after 0.573 s." After all three: "The critical damper brought the mass back soonest of the three: 0.237 s, against 1.45 s and 0.573 s." (ch:L56, L65, L68) | The three traces on one fixed scale; ζ = 0.1, 1, 2; the card "Just under critical": "With 70 N·s/m (ζ = 0.700) the mass swings 0.920 mm past the centre, less than the 1 mm band, and is within 1 mm of rest from 0.145 s, sooner than with the critical damper. Critical damping is the least damping with no swing past the centre." (v02:L47, L54); the band times for ζ from 0.1 to 2 as a table (v02:L126 to L140) |
| 3 (V02-A003) | Measure the damping | "Mark two tops of the trace and work out the damping ratio." | The damper is 16 N·s/m; the trace shows dots on tops 1 to 4 (20.0, 7.22, 2.61, 0.942 mm; ch:L60). Tap two dots (or choose them from a list); action button Compare | "Tops {i} and {j} are {n} cycles apart: δ = ln({x_i}/{x_j})/{n} = 1.02, so the damping ratio is 0.160, the model's value." (ch:L58, L59) | δ = 1.018; ζ = δ/√(4π² + δ²) = 0.160; the short form δ/2π gives 0.162, 1.31 % high (v02:L25, L79) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| V02-A001 | LO3 (main), LO2 | Paused; c = 10; block held at +20 mm; empty time axis 0 to 1.571 s, displacement ±25 mm, gridlines every 5 mm (fixed scale VP1: 20 mm is 80 % of the half-height; v02:L228) | Explored after one release that reaches its fourth top; no score (X7) | The observation sentence; a zero pull gives the zero-swing sentence of 2.6 | P003, P105, P106 |
| V02-A002 | LO4 (main), LO1 | Paused; Light; block at +20 mm; the same axes | Explored after all three dampers have been played | The sentence for each choice, then the comparison sentence | P004, P007, P107, P108 |
| V02-A003 | LO2 | Paused; c = 16; block at +20 mm; the same axes; the trace is drawn in full before the marks can be placed | Explored after one Compare with two different tops | The observation sentence; one dot only: "Mark a second top." The same dot twice: "Choose two different tops." | P002, P006, P103, P104 |

Handle details. Drag moves the block from −20 mm to +20 mm in whole millimetres; the arrow keys step 1 mm; Space plays and pauses; at ±20 mm the drag stops with the sentence of 2.6. The marks of A003 snap to the model's tops, so the value the learner "measures" is the model's top height; the learner's work is choosing two tops and counting the cycles between them (finding 5.5-F4). Dots are at least 44 px touch targets; the list offers "Top 1 (20.0 mm, 0 s)" to "Top 4 (0.942 mm, 0.955 s)" (v02:L28). The guess, where offered, is a choice of three before Play, never marked (X5): A001 "the same fraction / the same millimetres / no pattern", A002 "light / critical / heavy soonest".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 cc, ζ, regime, ωd, Td from m, k, c | P001 | P005 |
| M2 δ from two tops, then ζ (exact and short form), then c or k | P002 | P006 |
| M3 Tops: ratio, height of the n-th, cycles to fall to a fraction | P001, P003 | P005 |
| M4 Critically damped and over-damped motion, band times, comparing regimes | P004 | P007 |
| M5 Under-damped displacement at any time | P001 | P007 (c = 8) |

Mapping to the chapter plan's case names: P001 = plan V02-W1, P002 = V02-W2, P005 = V02-P1, P006 = V02-P3, P007 = V02-P2. P003 and P004 are new in this file (finding 5.5-F7). All are `[New]` cases: source disposition **replaced**. Difficulty: P002, P003, P006 introductory; P001, P004, P005, P007 intermediate. Presentation, hints, Check and reveal as V01 3.4 (master U8). Each case opens the exact case in the Experiment where the rig can show it (P004, P007 with their own m, k drawn on the same stage; the measured cases P002, P006 have no lab link). Answers are checked with the rule of 3.6. Signs: right is positive; every release is at rest unless stated.

**V02-P001 (worked; M1, M3, M5).** A block of 4 kg on a spring of 2500 N/m with a damper of 40 N·s/m is pulled 10 mm to the right and released at rest. Find cc, ζ, the regime, ωd, Td, δ, the displacement after one and two damped periods, and the displacement at 0.10 s.
1. ωn = √(k/m) = √(2500/4) = 25.0 rad/s (V01's method).
2. cc = 2√(k m) = 2√10 000 = 200 N·s/m; ζ = c/cc = 40/200 = 0.200. ζ < 1: under-damped, it swings.
3. ωd = ωn √(1 − ζ²) = 25 √0.96 = 24.5 rad/s; Td = 2π/ωd = 0.257 s.
4. δ = 2πζ/√(1 − ζ²) = 2π(0.2)/0.9798 = 1.283; each top is e^(−δ) = 0.277 of the last (top ratio 3.61).
5. Released at rest, the tops are at t = n Td with heights x0 e^(−nδ): x(Td) = 10 × 0.2773 = 2.77 mm; x(2Td) = 0.769 mm.
6. At 0.10 s: ζωn t = 0.5 and e^(−0.5) = 0.6065; ωd t = 2.449 rad, cos = −0.7699, sin = 0.6382; (v0 + ζωn x0)/ωd = (0 + 5 × 10 mm)/24.49 = 2.041 mm. x = 0.6065 × (10 × (−0.7699) + 2.041 × 0.6382) = −3.88 mm, 3.88 mm left of rest.
Answers: 200 N·s/m; 0.200, under-damped; 24.5 rad/s; 0.257 s; 1.28; 2.77 mm; 0.769 mm; −3.88 mm (ch:L80 to L84; v02:L143 to L150). Interpretation: after two swings less than a tenth of the pull is left.

**V02-P002 (worked; M2).** On a recorded trace a top of 12.0 mm is followed four whole cycles later by a top of 3.0 mm on the same side. The damped period is 0.25 s and the mass is 3 kg. Find δ, ζ, the stiffness and the damping coefficient.
1. δ = (1/n) ln(x_0/x_4) = ¼ ln(12/3) = ln 4/4 = 0.347.
2. ζ = δ/√(4π² + δ²) = 0.3466/6.2927 = 0.0551. Short form δ/2π = 0.0552, close because the damping is light.
3. ωd = 2π/Td = 25.1 rad/s; ωn = ωd/√(1 − ζ²) = 25.2 rad/s.
4. k = m ωn² = 3 × 25.17² = 1901 N/m; cc = 2√(k m) = 151 N·s/m; c = ζ cc = 8.32 N·s/m.
Answers: 0.347; 0.0551 (0.0552 accepted, 3.6); 1901 N/m; 8.32 N·s/m (ch:L85 to L88; v02:L151 to L155). Check: a time run with these values gives a fourth-cycle top of 3.000 mm and a period of 0.2500 s.

**V02-P003 (worked, new; M3).** A block of 0.5 kg on 1250 N/m with a damper of 2.5 N·s/m is pulled 25 mm and released at rest. Find ζ, δ, the height of the top four whole cycles after release and when it occurs, and the number of whole cycles before the tops are below 5 mm.
1. ωn = √(1250/0.5) = 50.0 rad/s; cc = 2√(1250 × 0.5) = 50.0 N·s/m; ζ = 0.0500.
2. δ = 2π(0.05)/√(1 − 0.0025) = 0.315 (short form 0.314); each top is 0.730 of the last.
3. Td = 2π/ωd = 0.126 s. Four whole cycles after release is 4Td = 0.503 s, height 25 e^(−4 × 0.3146) = 7.10 mm.
4. Below one fifth of the first: e^(−nδ) < 1/5, n > ln 5/δ = 5.12, so 6 whole cycles (after 5 the top is still 5.19 mm; after 6 it is 3.79 mm).
Answers: 0.0500; 0.315; 7.10 mm at 0.503 s; 6 cycles (v02:L156 to L162). Wrong route shown: "the first fall is 6.75 mm, so 20 mm takes 3 cycles" assumes a fixed fall (M-b) and is wrong (v02:L163).

**V02-P004 (worked, new; M4).** A block of 8 kg on 800 N/m is pulled 30 mm and released at rest. (a) With a damper of 160 N·s/m, find the regime, the displacement at 0.2 s and 0.5 s, and when it stays within 1.5 mm of rest. (b) The same with 400 N·s/m. (c) With 160 N·s/m, it is thrown from 30 mm toward the centre at 0.9 m/s. Does it cross the centre, and how far past does it go?
1. ωn = √(800/8) = 10.0 rad/s; cc = 2 × 8 × 10 = 160 N·s/m.
2. (a) c = cc: critically damped, x = x0 (1 + ωn t) e^(−ωn t). x(0.2 s) = 30 × 3 × e^(−2) = 12.2 mm; x(0.5 s) = 30 × 6 × e^(−5) = 1.21 mm; within 1.5 mm from 0.474 s, found by trial on (1 + ωn t) e^(−ωn t) = band/x0 = 0.05 (v02:L410).
3. (b) ζ = 400/160 = 2.50, over-damped. √(ζ² − 1) = 2.291; s1 = −10(2.5 − 2.291) = −2.09 1/s, s2 = −47.9 1/s. C1 = (v0 − s2 x0)/(s1 − s2) = +31.4 mm, C2 = (s1 x0 − v0)/(s1 − s2) = −1.37 mm. x(0.2 s) = 20.7 mm; x(0.5 s) = 11.0 mm; within 1.5 mm only from 1.46 s, three times as long as (a); found as t ≈ ln(C1/band)/|s1|, the fast part having died away (v02:L411).
4. (c) v0 = −0.9 m/s; B = v0 + ωn x0 = −0.9 + 0.3 = −0.6 m/s. x = (x0 + B t) e^(−ωn t) is zero at t = x0/(−B) = 0.0500 s: it crosses once. Its furthest point is where v = 0, at t = (B − ωn x0)/(ωn B) = 0.150 s: x = (0.030 − 0.6 × 0.15) e^(−1.5) = −0.0134 m = −13.4 mm, 13.4 mm left of rest. Then it returns without crossing again.
Answers: (a) 12.2 mm, 1.21 mm, 0.474 s; (b) 20.7 mm, 11.0 mm, 1.46 s; (c) yes, at 0.0500 s, 13.4 mm past (v02:L164 to L176). Interpretation: more damping than critical is slower (M-a); critical does not mean the mass cannot move past the centre (M-e).

**V02-P005 (practice; M1, M3).** m = 10 kg, k = 9000 N/m, c = 90 N·s/m. Find ζ, ωd, Td, δ and the number of whole cycles for the tops to fall below one tenth of the first.
Hints: (1) "cc = 2√(k m); ζ = c/cc." (2) "Each cycle multiplies the top by e^(−δ): solve e^(−nδ) < 0.1."
Solution: ωn = 30.0 rad/s; cc = 600 N·s/m; ζ = 0.150, under-damped; ωd = 29.7 rad/s; Td = 0.212 s; δ = 0.953 (top ratio 2.59); n > ln 10/δ = 2.42, so 3 whole cycles; after 3 cycles the top is 0.0573 of the first, after 2 it is 0.149 (ch:L89 to L91; v02:L177 to L181).

**V02-P006 (practice; M2).** Tops of 9.0 mm and 2.0 mm on the same side are three whole cycles apart. The mass is 1.2 kg and the stiffness 3000 N/m. Find δ, ζ, c and the damped period.
Hints: (1) "δ = (1/n) ln(x_i/x_(i+n)) with n = 3." (2) "ζ = δ/√(4π² + δ²); then c = ζ × 2√(k m)."
Solution: δ = ⅓ ln 4.5 = 0.501; ζ = 0.0795 (short form 0.0798, accepted); ωn = 50.0 rad/s; cc = 120 N·s/m; c = 9.54 N·s/m; ωd = 49.8 rad/s; Td = 0.126 s (ch:L96 to L98; v02:L182 to L184).

**V02-P007 (practice; M4, M5).** m = 2 kg, k = 50 N/m; pulled 50 mm and released at rest. For dampers of 8, 20 and 52 N·s/m, name the regime and find the displacement after 0.5 s. Which brings the mass within 2.5 mm of rest for good soonest?
Hints: (1) "cc = 2√(k m) = 20 N·s/m: compare each damper with it." (2) "Use the formula of each regime; for 52 N·s/m find the two roots first."
Solution: ωn = 5.00 rad/s, cc = 20.0 N·s/m. c = 8: ζ = 0.400, under-damped, ωd = 4.58 rad/s, x(0.5 s) = −6.10 mm, within 2.5 mm from 1.52 s. c = 20: critical, x(0.5 s) = +14.4 mm, from 0.949 s. c = 52: ζ = 2.60, over-damped, roots −1.00 and −25.0 1/s, x(0.5 s) = +31.6 mm, from 3.04 s. The critical damper is soonest of the three (ch:L92 to L95; v02:L185 to L192). Methods shown for the band times: c = 8, the swings at each half period (12.7, 3.22, 0.818 mm) place it between 1.37 and 2.06 s; c = 20, trial at 5t = 4.744; c = 52, t ≈ ln(C1/band)/|s1| (v02:L412 to L414).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator; FV-8). No item depends on the current Experiment case. Answers are computed by `reference/v02_reference.py`; wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| V02-P101 | LO1 | "A block of 6 kg on a spring of 5400 N/m has a damper of 300 N·s/m. Find the damping ratio, name the regime, and find the damped period." | ζ = 0.833, under-damped; Td = 0.379 s (ωn = 30.0 rad/s, cc = 360 N·s/m, ωd = 16.6 rad/s) (v02:L195) | (1) "cc = 2√(k m)." (2) "Td = 2π/ωd with ωd = ωn √(1 − ζ²)." | If ζ = 1.67 or "over-damped": "cc is 2√(k m) = 360 N·s/m, not √(k m) = 180." If 0.209 s: "At this damping ωd is much less than ωn: use ωd = ωn √(1 − ζ²)." (v02:L196, L197) |
| V02-P102 | LO1 | "A mass of 0.4 kg hangs on a spring of 1000 N/m. What damper would make it critically damped? With a damper of half that size, how long is one damped swing?" | cc = 40.0 N·s/m; with 20 N·s/m, ζ = 0.500 and Td = 0.145 s (v02:L198) | (1) "Critical damping is cc = 2√(k m)." (2) "Half of it is ζ = 0.5." | If 20 N·s/m for cc: "That is √(k m). The critical damper is twice that." If 100: "cc = 2√(k m), not 2√(k/m)." If 0.126 s: "That is the undamped period; with ζ = 0.5 the swing is slower." (v02:L199) |
| V02-P103 | LO2 | "On a trace, a top of 15.0 mm is followed five whole cycles later by a top of 4.0 mm on the same side. Find the damping ratio." | ζ = 0.0420 (δ = 0.264); the short form 0.0421 is accepted (v02:L200) | (1) "δ = (1/n) ln(x_i/x_(i+n))." (2) "ζ = δ/√(4π² + δ²)." | If 0.206: "The tops are five cycles apart: divide the log by 5." If 0.0183: "Use the natural log, ln, not log₁₀." (v02:L201). Check by a time run: 4.000 mm after five cycles (v02:L202) |
| V02-P104 | LO2 | "A mass of 2 kg on a spring of 3200 N/m swings with two successive tops of 10.0 mm and 3.0 mm. Find the damping ratio and the damping coefficient." | ζ = 0.188; c = 30.1 N·s/m (δ = 1.20, cc = 160 N·s/m) (v02:L203) | (1) "Successive tops: δ = ln(10.0/3.0)." (2) "Then ζ, then c = ζ × 2√(k m)." | If ζ = 0.192 or c = 30.7: "At this damping the short form δ/2π is 1.8 % high. Use ζ = δ/√(4π² + δ²)." If c = 15.1: "cc is 2√(k m) = 160 N·s/m." (v02:L204). Check: second top 3.000 mm (v02:L205) |
| V02-P105 | LO3 | "A block of 5 kg on 8000 N/m with a damper of 24 N·s/m is pulled 18 mm and released at rest. How high is the top three whole cycles after release, and when is it reached?" | 5.80 mm at 0.472 s (ζ = 0.0600, δ = 0.378, Td = 0.157 s) (v02:L206, L207) | (1) "Released at rest, the top n whole cycles after release is x0 e^(−nδ), at n Td." (2) "δ = 2πζ/√(1 − ζ²)." | If 15.0 mm: "Each cycle multiplies by e^(−δ), not e^(−ζ): δ = 0.378." If 1.01 mm: "The tops fall by a fixed fraction, not a fixed number of millimetres." (v02:L208) |
| V02-P106 | LO3 | "Each top of a trace is 0.80 of the one before. After how many whole cycles are the tops below 5 % of the first? What is the damping ratio?" | 14 cycles; ζ = 0.0355 (δ = 0.223) (v02:L209) | (1) "After n cycles the top is 0.80ⁿ of the first." (2) "Solve 0.80ⁿ < 0.05: n > ln 20/ln 1.25." | If 13: "After 13 cycles the top is still 0.0550 of the first, above 5 %." If 5: "The tops do not fall by 0.2 of the first each time; they fall to 0.8 of the last." (v02:L210) |
| V02-P107 | LO4 | "The same 2.5 kg mass on 1000 N/m is released from 20 mm with three different dampers. Traces A, B and C are shown (table: A 13.8, 9.07, 5.98, 3.94 mm; B 3.01, −3.06, −0.0458, 0.420 mm; C 8.12, 1.83, 0.347, 0.0604 mm at 0.1, 0.2, 0.3, 0.4 s). Which trace is critically damped?" | C (c = 100 N·s/m; A is 250, B is 50) (v02:L211 to L214) | (1) "Critical damping never swings past the centre when released at rest." (2) "Of the traces that never cross zero, which returns fastest?" | If B: "Trace B swings past the centre (to 3.26 mm on the other side), so it is under-damped." If A: "Trace A never swings past, but it is slower than C: it has more than critical damping." |
| V02-P108 | LO4 | "A block of 4 kg on 400 N/m is pulled 40 mm and released. Damper P is 40 N·s/m and damper Q is 160 N·s/m. Which damper brings the block within 2 mm of rest for good sooner?" | P (choice only: P settles between 0.36 and 0.73 s, Q takes 1.15 s). P's first swing past the centre, 6.52 mm at 0.36 s, is outside the band and its next top, 1.06 mm at 0.73 s, is inside; Q, at twice critical, is slowed all the way (v02:L215 to L217, L408, L409). The exact time for P (0.529 s) is a model value, not asked, since no taught method reaches it | (1) "cc = 2√(k m) = 80 N·s/m: P is ζ = 0.5, Q is ζ = 2." (2) "For P, look at its swings each half period; for Q, find when C1 e^(s1 t) falls to 2 mm." | If Q: "More damping is not always sooner: above critical, the damper holds the block back all the way in." The critical damper, for comparison, takes 0.474 s (v02:L218) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), in the unit printed beside the field. Proposed values `[New]`, pending FV-8: rtol = 0.01 for every quantity, and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| angular frequency | 0.01 rad/s | displacement or top height | 0.05 mm |
| period or time | 0.0001 s | damping coefficient | 0.01 N·s/m |
| damping ratio ζ | 0.0005 | stiffness | 1 N/m |
| decrement δ, ratio | 0.001 | root | 0.01 1/s |

Whole cycles are marked exactly. The regime is a choice of three words; P107 is marked on the letter. A direction is part of a signed answer (P001 step 6, P004 c, P007 c = 8). **Short forms** (FV-8 proposal): the short form ζ ≈ δ/2π is accepted wherever it falls within the tolerance (P002, P003, P006, P103: light damping) and is rejected, with the feedback of P104, where it does not; no separate rule is needed. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (draft, the plan's wording kept): "With light damping each swing is a fixed fraction of the one before. Critical damping returns the mass to rest soonest without a swing; more damping than that is slower." Footnote line: "A damper a little below critical can get within a small band sooner, by swinging past the centre by less than the band (A002, More)."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Critical damping, damping ratio | cc = 2√(k m) = 2 m ωn; ζ = c/cc | viscous damper |
| Regimes | ζ < 1 under-damped; ζ = 1 critically damped; ζ > 1 over-damped | — |
| Damped frequency and period | ωd = ωn √(1 − ζ²); Td = 2π/ωd | ζ < 1 |
| Logarithmic decrement | δ = (1/n) ln(x_i/x_(i+n)) = 2πζ/√(1 − ζ²); ζ = δ/√(4π² + δ²) | two tops on the same side, n whole cycles apart; ζ < 1 |
| Short form | δ ≈ 2πζ | within 1 % up to ζ = 0.14 |
| Tops after release at rest | x0 e^(−nδ) at t = n Td, the top n whole cycles after release | ζ < 1 |
| Under-damped motion | x = e^(−ζωn t)[x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t] | ζ < 1 |
| Critically damped | x = [x0 + (v0 + ωn x0) t] e^(−ωn t) | ζ = 1 |
| Over-damped motion | x = C1 e^(s1 t) + C2 e^(s2 t); s1, s2 = −ωn(ζ ∓ √(ζ² − 1)); C1 = (v0 − s2 x0)/(s1 − s2); C2 = (s1 x0 − v0)/(s1 − s2) | ζ > 1 |

- **Limitations** (VE2, VE3): the damper force is proportional to speed; real damping can be dry friction or depend on the size of the swing. No statement about comfort, wear or safety.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Forced vibration and resonance (V03), linked by title with its true status.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); V01 4 is the pattern and only differences follow.

| Item | Specification |
|---|---|
| Layout and priority | As V01 4: rig left, trace right on desktop; rig, trace, instruction, observation, controls, More on mobile. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): numbers, equations, trace table, scrubber, step buttons, playback rate, Undo, the curve through the tops, the "Just under critical" card, the band-time table |
| Parameter schema | No numeric input in the Experiment. A001: pull by drag, keys (1 mm) or the two pull choices; A002: three what-if choices; A003: two tops by tap or list, then Compare. Every choice is a committed case; the hidden effective values (m, k, c, x0, v0, b) are listed in More and exported |
| Diagram | As V01 4, plus a dashpot drawn beside the spring: a cylinder fixed to the wall and a piston rod fixed to the block, its length following x(t) (illustrative, no physical claim about its size). All positions come from `query(t)`; the renderer computes nothing (master U7, A3). Text alternative: "Block 5.16 mm left of rest, moving left at 0.301 m/s, at 0.100 s; light damper." (v02:L17) |
| Visualization policy (U7) | `2d-only` on the one experiential surface: the motion is along one line and every objective is a ratio, a time or a coefficient that a flat drawing and a trace show fully. No 3D dependency or asset |
| Plot (trace) | One series: x (mm) against t (s); t from 0 to 1.571 s, ticks every 0.25 s; x ±25 mm, gridlines every 5 mm; printed scale; never rescales within an activity (VP1). Tops carry dots (VP6). The curve through the tops (2.4) on request in A001 and A003, labelled "curve through the tops". A002 keeps the two latest traces, the earlier dashed, each labelled with its damper; More shows all three. A thin band ±1 mm about zero is drawn in A002, labelled "within 1 mm". Accessible alternative: the trace table in More at the sample grid (t, x, v, a), units in headers |
| Playback | As V01 4: slow-motion factor 4 with the badge "Slowed 4 times" (one light-damper swing lasts 1.26 s on screen; v02:L229; `[New]`, not measured); model time from the elapsed clock divided by the factor; rates 4, 10 and 1 ("Real speed") in More |
| Construction | Not applicable: no graphical construction method (L3). The two marks of A003 are a selection of model tops, not a construction |
| Compare, feedback, saved observation | A002 compare is between immutable runs on the same axes, with the changed damper named (U5). Observation saving as V01 4 |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; no free entry in the Experiment, so an invalid draft can only arrive in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "V02"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "V-x-eq-v1"; `parametersSI` (every key of 2.2, including hidden effective values); `solverConfig` `{ "modelV01": "0.1.0" }`; `assumptions` (the list of 2.1 row Assumptions); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.5 that applies, as a Numeric with its status, and an `applicability` list naming each omitted quantity with its reason sentence); `sampling` (coordinate "t", unit "s", start 0, end, intervals N, endpoints included, step); `cursor`; `marks` (A003: the two tops chosen and the cycles between them); `observation` (learner text, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV** (the trace table, one row per sample plus the cursor row marked in a `row` column): headers `row,t_s,x_m,v_m_per_s,a_m_per_s2,curve_through_tops_m,status,reason`; `curve_through_tops_m` is empty, with the reason in `reason`, where it does not apply. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed.

**Print record:** objective, inputs (m, k, c, x0, v0), the rig drawing and trace at the cursor, the learner's observation, results (cc, ζ, regime, ωd, Td, δ, band time), assumptions, conclusion (the observation sentence).

**Import:** re-validate and re-solve under the current model and the recorded V01 version; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in v02 output; the chapter output prints 4 to 12 significant figures and is cited where it holds the number (finding 5.5-F9). **Model tolerance** (master S4 form, VM4): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: ωn for frequencies and roots, Tn for times and periods, √(x0² + m v0²/k) for displacements, ωn times that for velocities, cc for damping coefficients, k for stiffness, 1 for ζ, δ, ratios and fractions; for the zero-swing case F34, atol = 1 × 10⁻¹⁵ in SI units. All inputs SI; mm only for reading.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| V02-F0 | Starter hand-check: m = 1, k = 100, c = 10, x0 = 0.01, v0 = 0 | ζ = 0.5; ωd = 8.66025403784439; δ = 3.62759872846844; Td = 0.725519745693687 | ch:L315, L316; v02:L231 to L234 | Starter check kept as a fixture only (GV-04); executed 22 December 2026, correct |
| V02-F1 | Preset light: m = 2.5, k = 1000, c = 10, x0 = 0.02, v0 = 0, b = 0.001; queries t = 0.05, 0.10, 0.20, 0.30, 0.50, 1.00 | ωn = 20; cc = 100; ζ = 0.1; ωd = 19.8997487421324; Td = 0.315741941699828; δ = 0.631483883399655; topRatio = 1.88039880262149; nextTopFraction = 0.53180208294426; short form 0.628318530717959; tops at n Td with heights 0.02, 0.0106360416588852, 0.00565626910847707, 0.00300801569358137, 0.0015996690113756, 0.000850707312270927; bandTime = 1.44839269677605; x = 0.011379437818922, −0.00516140526879093, −0.00996651204328691, 0.0101021111853254, −0.00673703361180827, 0.00158232047237925; v = −0.305103071404095, −0.300646200850396, 0.200369757554009, 0.0679900197729513, 0.0741382827938423, −0.0471989678225764 | ch:L51 to L57; v02:L5 to L21 | Nominal case, tops, band time |
| V02-F2 | Preset, c = 16 (A003); same queries | ζ = 0.16; ωd = 19.7423402868049; Td = 0.318259396601478; δ = 1.01843006912473; topRatio = 2.76884445561642; nextTopFraction = 0.361161493911861; ζ by the inverse 0.16, short form 0.162088179694622; tops 0.02, 0.00722322987823722, 0.00260875249369294, 0.000942180947868435, 0.000340279478667457, 0.000122895844863088; bandTime = 0.841898012521802; x = 0.0116973912982691, −0.00353644947708111, −0.00852955377453697, 0.00672783924821642, −0.00392481283388762, 0.000614273089645187 | ch:L58 to L63; v02:L22 to L37 | Measurement activity |
| V02-F3 | Preset, c = 100 | regime critically damped (c = cc exactly); repeated root −20; bandTime = 0.237193225919529; x = 0.0147151776468577, 0.00812011699419676, 0.00183156388887342, 0.00034702530473329, 9.98798454774667e−6, 8.65684521424194e−10; never below zero over 0 to 60 s; ωd, Td, δ, tops not applicable | ch:L64 to L66; v02:L55 to L64 | Critical branch, no division by zero |
| V02-F4 | Preset, c = 200 | ζ = 2; s1 = −5.35898384862245; s2 = −74.6410161513775; bandTime = 0.572913994949625; x = 0.0164452684780362, 0.0126072004455604, 0.00737753820895015, 0.00431691786708138, 0.00147808143819246, 0.00010139342795043; δ not applicable | ch:L67 to L69; v02:L65 to L74 | Over-damped roots |
| V02-F5 | Preset, c = 70 (More card) | ζ = 0.7; bandTime = 0.144991026303561; first trough at Td/2 = −0.000919758205205354; Td = 0.439910962495049 | v02:L38 to L54 | Just under critical |
| V02-F6 | Short forms at ζ = 0.05, 0.10, 0.16, 0.20, 0.30, 0.50 | ωd/ωn = 0.998749217771909, 0.99498743710662, 0.987117014340245, 0.979795897113271, 0.953939201416946, 0.866025403784439; shortFormErrorPercent = 0.125078222809108, 0.501256289337997, 1.28829856597547, 2.02041028867288, 4.60607985830543, 13.3974596215561 | ch:L70 to L76; v02:L76 to L83 | Short form and its error |
| V02-F7 | Preset, c = 0; queries t = 0.05, 0.1, 0.5, 1, 60 | regime undamped; ζ = 0; δ = 0; topRatio = 1; ωd = ωn = 20; Td = Tn = 0.314159265358979; x equals V01's query: 0.0108060461173628, −0.00832293673094285, −0.0167814305815291, 0.00816164123626784, 0.0199219164503761 (V01-F14); bandTime not applicable | v02:L85 to L93 | Hand-back to V01 |
| V02-F8 | Preset with c = 1e−9 and 1e−6; query t = 1 | x(1) = 0.0081616412348181 and 0.00816163978652884 (differences 7.2e−11 and 7.2e−8 of x0 from V01) | v02:L94, L95 | Continuity as c → 0 |
| V02-F9 | Preset with c = −10 | `invalid-input`, `v02.damping-negative`, sentence of 2.6 (side-note growth 1.88039880262149 per cycle) | v02:L96; rule (2.6) | Negative damping rejected |
| V02-F10 | Preset, c = 100, x0 = 0.02, v0 = −1.0 | crossingTime = 0.0333333333333333; furthest point at 0.0833333333333333 s, x = −0.00566626808512685 | ch:L77, L78; v02:L99, L100 | Critical crosses at most once |
| V02-F11 | Preset, x0 = 0.02, v0 = 0, c = cc (1 + ε) for ε = −1e−6, −1e−9, −1e−14, 0, 1e−14, 1e−9, 1e−6; query t = 0.10 | x(0.10) = 0.00812010977631066, 0.00812011698697888, 0.00812011699419669, 0.00812011699419676, 0.00812011699419683, 0.00812011700141465, 0.0081201242120742 (form 6, route B within 1e−14) | v02:L102 to L116 | Continuity through ζ = 1; near-critical evaluation |
| V02-F12 | Preset, c = 10, x0 = 0, v0 = 0.4 | tops at 0.0739018831187387 s (0.017252007393017 m), 0.389643824818566 s (0.00917465346657619 m), 0.705385766518394, 1.02112770821822; successive ratio 1.88039880262149 = e^δ; spacing Td | v02:L118 to L123 | Decrement for any start |
| V02-F13 | Preset, b = 0.001, c = 10, 30, 50, 60, 65, 69, 70, 75, 80, 90, 100, 150, 200 | band times of v02:L126 to L138; the swing past the centre equals 1 mm at ζ = 0.690106730559822; 1 × 10⁻⁶ in ζ above that value the band time is 0.142953733613862, less than critical's 0.237193225919529. The band times keep falling as ζ falls towards that value, to a limit about 2 × 10⁻⁷ s lower which no damper reaches (5.5-F22) | v02:L125 to L140 | Property: critical is not the shortest band time |
| V02-F14 | P001: m = 4, k = 2500, c = 40, x0 = 0.01; queries Td, 0.1, 2 Td | ωn = 25; cc = 200; ζ = 0.2; ωd = 24.4948974278318; Td = 0.256509966032373; δ = 1.28254983016186; x(Td) = 0.00277329255639007; x(0.1) = −0.00387962695283453; x(2Td) = 0.00076911516033286 | ch:L80 to L84; v02:L143 to L150 | Worked case |
| V02-F15 | P002 helper: x_i = 0.012, x_(i+4) = 0.003, n = 4, m = 3, Td = 0.25 | δ = 0.346573590279973; ζ = 0.0550751804337496; short 0.0551589000381629; ωd = 25.1327412287183; ωn = 25.1709454277226; k = 1900.72948117617; cc = 151.025672566336; c = 8.31776616671934 | ch:L85 to L88; v02:L151 to L155 | Worked case, helper |
| V02-F16 | P003: m = 0.5, k = 1250, c = 2.5, x0 = 0.025 | ζ = 0.05; δ = 0.3145527022888; Td = 0.12582108091552; tops 4, 5, 6: 0.00710404979937887, 0.00518677602008694, 0.0037869449458112 | v02:L156 to L163 | Worked case, new |
| V02-F17 | P004: m = 8, k = 800, x0 = 0.03; c = 160 and 400, b = 0.0015; c = 160 with v0 = −0.9 | c = 160: x(0.2) = 0.0121801754912951, x(0.5) = 0.00121283045983538, bandTime = 0.474386451839058. c = 400: s1 = −2.0871215252208, s2 = −47.9128784747792, x(0.2) = 0.0206622122587734, x(0.5) = 0.0110471738730557, bandTime = 1.45668101015012. Thrown: crossingTime = 0.05; furthest at 0.15 s, x = −0.0133878096089058 | v02:L164 to L176 | Worked case, new |
| V02-F18 | P005: m = 10, k = 9000, c = 90 | ζ = 0.15; ωd = 29.6605798999278; Td = 0.211836226006993; δ = 0.95326301703147; top after 3 cycles 0.0572808423220733 of the first | ch:L89 to L91; v02:L177 to L181 | Practice case |
| V02-F19 | P006 helper: x_i = 0.009, x_(i+3) = 0.002, n = 3, m = 1.2, k = 3000 | δ = 0.501359132258758; ζ = 0.0795409653801222; cc = 120; c = 9.54491584561466; ωd = 49.8415799013835; Td = 0.126063124796836 | ch:L96 to L98; v02:L182 to L184 | Practice case, helper |
| V02-F20 | P007: m = 2, k = 50, x0 = 0.05, b = 0.0025; c = 8, 20, 52; query 0.5 | c = 8: x = −0.00610276472674404, bandTime = 1.52175627748845. c = 20: x = 0.0143648747591823, bandTime = 0.948772903678116. c = 52: s1 = −1, s2 = −25, x = 0.0315901307628389, bandTime = 3.03655426807425 | ch:L92 to L95; v02:L185 to L192 | Practice case, three regimes |
| V02-F21 | A002 comparison: the three preset runs of F1, F3, F4 | band times 0.237193225919529 (critical) < 0.572913994949625 (heavy) < 1.44839269677605 (light); the comparison sentence names the critical damper | ch:L56, L65, L68; v02:L15, L57, L67 | Sentence test of A002 |
| V02-F22 | P101: m = 6, k = 5400, c = 300 | ζ = 0.833333333333333; ωd = 16.583123951777; Td = 0.378890330039793 | v02:L195 to L197 | Assessment answer |
| V02-F23 | P102: m = 0.4, k = 1000, c = 20 | cc = 40; ζ = 0.5; ωd = 43.3012701892219; Td = 0.145103949138737 | v02:L198, L199 | Assessment answer |
| V02-F24 | P103 helper: 0.015, 0.004, n = 5 | δ = 0.264351167996464; ζ = 0.0420356075114795 | v02:L200 to L202 | Assessment answer |
| V02-F25 | P104 helper: 0.010, 0.003, n = 1, m = 2, k = 3200 | δ = 1.20397280432594; ζ = 0.18819435172945; c = 30.111096276712 | v02:L203 to L205 | Assessment answer; short form rejected |
| V02-F26 | P105: m = 5, k = 8000, c = 24, x0 = 0.018 | Td = 0.157363141722786; top three cycles after release 0.00579709620279299 at 0.472089425168359 s | v02:L206 to L208 | Assessment answer |
| V02-F27 | P106 helper: ratio 0.8 per cycle | δ = 0.22314355131421; ζ = 0.0354920237062702; cycles 14 | v02:L209, L210 | Assessment answer |
| V02-F28 | P107: preset with c = 250, 50, 100; queries 0.1 to 0.4 | the values of v02:L212 to L214; c = 50 lowest −0.00326067 m (the first trough in closed form, −x0 e^(−πζ/√(1−ζ²)) at π/ωd; crosses), c = 100 and 250 never below zero | v02:L211 to L214, L407 | Assessment answer |
| V02-F29 | P108: m = 4, k = 400, x0 = 0.04, b = 0.002; c = 40, 160, 80 | bandTime = 0.528909322030431, 1.14582798989925, 0.474386451839058 | v02:L215 to L218 | Assessment answer, property |
| V02-F30 | m = 0 and −1; k = 0; k = −1000 (others preset) | `invalid-input` with `v02.mass-not-positive`, `v02.stiffness-zero`, `v02.stiffness-negative` | by rule (2.6) | Invalid single fields |
| V02-F31 | Preset with c = 2001 (ζ = 20.01) and c = 2000 (ζ = 20) | `invalid-input`, `v02.damping-too-large`; c = 2000 valid | by rule (2.2) | Cross-field and its boundary |
| V02-F32 | Preset with x0 = 0, v0 = 25 and v0 = 20 | `v02.swing-too-large` (1.25 m); v0 = 20 valid (1 m) | by rule (2.2) | Swing limit |
| V02-F33 | Preset c = 10; queries t = −0.01, 60, 60.001 | −0.01, 60.001: `unsupported`, `v02.time-out-of-range`; t = 60 valid, x = 1.53638129113787e−54 (within atol) | v02:L393; rule (2.8) | Query domain |
| V02-F34 | Preset c = 10, x0 = 0, v0 = 0; query 0.1 | valid; x = 0, v = 0; tops, crossing, curve through the tops not applicable; bandTime = 0 | by rule (2.6) | Zero swing |
| V02-F35 | Helper with the F2 tops 1 and 3 (0.02, 0.00260875249369294, n = 2) and m = 2.5, k = 1000 | δ = 1.01843006912473; ζ = 0.16; c = 16 | from F2 values; v02:L23, L25 | A003 Compare sentence |
| V02-F36 | Preset with c = 0.01 | bandTime `unsupported`, `v02.band-time-out-of-range` (last top 1 mm or more at about 1498 s); x(60) = 0.0176689888397575 | v02:L394, L395 | Band time beyond the domain |
| V02-F37 | Preset with v0 = NaN; with an extra key `variant` | `invalid-input`, `v02.not-valid` | by rule (master S2) | Non-finite and unknown key |
| V02-F38 | Helper with x_(i+n) ≥ x_i and with x ≤ 0 | `v02.tops-not-decreasing`; `v02.top-not-positive` | by rule (2.6) | Helper domain |

**Fixture data (Phase B).** `draft/fixtures.json` holds F0 to F40 as pure data (F39 and F40 are values the written sections print: parts of the worked steps and the values of named slips): ID, purpose, SI inputs, queries, every expected value with its unit, rtol, atol, the scale the atol is taken from and the output line it was read from, and the expected state of the invalid, boundary and choice cases. It is written by `reference/make_fixtures.py`, which re-runs `reference/v02_reference.py`, stops unless the run reproduces the committed output (apart from line endings), and reads every number from a named line of that output, converting the millimetres of the output to metres in decimal arithmetic; a second run gives a byte-identical file (executed 24 December 2026: 39 fixtures, 241 expected values; with F39 and F40 added for the runtime, 41 fixtures and 289 values).

Coverage of the template's categories: ordinary source-style cases F14 to F20, F22 to F29 (new numbers, no source); independently derived nominal F0 to F4; limit and zero F7, F8 (c → 0), F34 (zero swing), F31, F32 (boundaries), F33 (t = 60 s); invalid single-field F9, F30, F37, F38; invalid cross-field F31, F32; branch F3, F11 (the regime split and its continuity), F10, F17 (the one crossing); no event and no singular state exist in the valid domain (2.6); symmetry and property F7, F12, F13 and 5.2; exact against approximate F6, F25; grid convergence: not applicable (closed form), replaced by the sampling bound (2.8, v02:L222 to L227) and the band search against route C.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output as committed by the plan; not re-run here) and `reference/v02_reference.py`, exit 0, about one second, output byte-identical on a second run. Section 11 of v02 output confirms that 124 of 124 cited chapter values print the same digits as this script (v02:L236 to L361). **Re-executed** 24 December 2026 (Python 3.11.9) after appending section 14 (the manuscript's own values): exit 0, output byte-identical on a second run, lines 1 to 395 unchanged from revision 0.2, so every earlier citation stands. Manuscript check (24 December 2026): every decimal number of `draft/content.md` (409 tokens, 200 distinct) and every integer on its answer, step, hint and slip lines (37 tokens, 20 distinct) is found in the v02 output at its printed rounding; none is missing. Largest disagreement between routes, per quantity (v02:L363 to L390), relative to the natural scale: top heights, x0 e^(−nδ) against the closed form at n Td, 8.7e−17, against a search on the transition matrix, 1.1e−13; top times against the search, 8.4e−15 of Td; damped period against timed Runge-Kutta tops, 9.2e−13; decrement measured on the Runge-Kutta run, 3.6e−14; band time, closed form and bisection against Runge-Kutta, 2.8e−12 of Tn; displacement, closed form against the transition matrix and against Runge-Kutta, 2.7e−14 each; velocity, 1.7e−14; ζ from δ, closed inverse against bisection, 1.1e−16; slow over-damped root, two formulas, 8.9e−17; c = 0 against the undamped formula written afresh, 0, and against the transition matrix, 4.9e−12 at t = 60 s; critical crossing time against Runge-Kutta, 5.9e−15; form (6) against the transition matrix near ζ = 1, 9.5e−15; tops after a struck start, closed form against search, 6.2e−14; back-checks of the measured cases by Runge-Kutta, 1.9e−12. No search on a flat extremum is used as a fixture.

**Property tests** (to be written in T2, not executed): tops at t = n Td equal x0 e^(−nδ) for c = 10 and 16; the ratio of successive tops equals e^δ for released and struck starts; the critical case released at rest never changes sign on 0 to 60 s; the response at t = 0.1 s is continuous in ζ through 1 (F11); at c = 0 every output equals V01's for the same m, k, x0, v0, and for c = 10⁻⁹ the response differs from V01's by less than 10⁻⁹ x0; |x(t)| ≤ √(x0² + m v0²/k) at every sample; the band time of the critical damper is less than that of every over-damped damper of F13.

**Sentence tests:** every number in an observation sentence equals the model value formatted by VS4; every frequency carries Hz or rad/s (plan Q7); the A002 comparison sentence names the smallest of the three band times.

**Browser scenarios** (shared tests referenced, master Q1): entry state (paused, X1 counts with the VN5 exception); A001 release to the fourth top and the sentence; A002 all three dampers and the comparison; A003 two marks and Compare, one mark only, the same mark twice; drag limit at 20 mm; zero pull; keyboard-only route; mobile at 320 and 390 px; reduced motion; save, reload and export reparse; a Solved problem with hint, retry and reveal; an Assessment item wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C3, C4, C5 | A002 (More) | P001; P005 | P101, P102 | F1 to F4, F7, F14, F18, F22, F23 |
| LO2 | C6, C7 | A003 | P002; P006 | P103, P104 | F2, F6, F15, F19, F24, F25, F35 |
| LO3 | C2, C6 | A001 | P001, P003; P005 | P105, P106 | F1, F2, F12, F14, F16, F18, F26, F27 |
| LO4 | C4 | A002 | P004; P007 | P107, P108 | F1, F3 to F5, F10, F11, F13, F17, F20, F21, F28, F29 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md`, draft 1.0) and against the V01 draft. Neither is edited here.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | **Critical damping is not the fastest way into a band.** For the preset released from 20 mm, a damper of ζ = 0.700 is within 1 mm of rest for good at 0.145 s, and just above ζ = 0.690 the band time is 0.143 s, against 0.237 s at critical (v02:L132, L139, L140). The plan's take-away ("soonest without a swing") is true as worded, and its activity sentence compares only three dampers, but the driving question "How much damping stops the mass soonest?" would be answered wrongly by "critical" | Plan 6.2 headings 1, 7, 11 | LO4 reworded to "the least damping that returns the mass without a swing past the centre"; the take-away kept with a footnote; the "Just under critical" card in A002 More; fixtures F5, F13. Faculty may prefer to drop the footnote (FV-7) |
| 5.5-F2 | VP6 calls ±x0 e^(−ζωn t) the decay envelope. Released at rest it passes exactly through the tops, but it is not a bound: the trace rises above it just after each top. The bounding envelope is ±x0 e^(−ζωn t)/√(1 − ζ²) (1.005 times larger at ζ = 0.1) | VP6 | Drawn as the "curve through the tops", named so (2.4, 4); the bounding envelope is not drawn |
| 5.5-F3 | The activity sentences round to two figures ("0.24 s", "1.45 s, 0.24 s, 0.57 s") while VS4 sets three significant figures | Plan 6.2 heading 7; VS4 | VS4 followed: 0.237 s, 0.573 s (as V01 5.5-F1) |
| 5.5-F4 | Activity 3's "{measured}" does not say how a tap becomes a measurement (snapped to a top, or read at the tapped point) | Plan 6.2 heading 7 | Marks snap to the model's tops; the sentence reports the cycles counted and the resulting ζ; the learner's work is choosing tops and counting cycles (3.3) |
| 5.5-F5 | "Brings the mass to rest" is used for the time to stay within 1 mm, but a damped mass never reaches rest exactly, and the 1 mm band (5 % of the pull) is not named in the learner sentence | Plan 6.2 headings 5, 7 | Every sentence names the band ("within 1 mm of rest for good"); the band is a model input `bandM` (2.2); the P004, P007 and P108 bands are also 5 % of the pull |
| 5.5-F6 | The plan names cases W1, W2, P1 to P3; master L4 reserves `<topicId>-Pnnn` | Plan 6.2 heading 9; master L4 | V02-P001 to P007 with the mapping of 3.4 (as V01 5.5-F2) |
| 5.5-F7 | Master L2 asks for one worked and one practice case per distinct method. The plan gives the number of cycles to a fraction (LO3) and the critically damped and over-damped motion (LO4) a practice case each (P1, P2) and no worked case | Plan 6.2 heading 9 | Added worked P003 (cycles to a fraction) and P004 (critical and over-damped, the one crossing) |
| 5.5-F8 | VM2 says no result depends on anything but explicit formulas, but the band time (the last time \|x\| ≥ b) has no closed form and needs a search; master S1 then needs an iteration cap and tolerance | VM2; master S1 | A bounded bisection on a closed-form bracket, cap 200 halvings (2.8) |
| 5.5-F9 | The chapter output prints 4 to 12 significant figures, too few for a 1e−9 relative fixture tolerance | VM4 | `reference/v02_reference.py` prints full precision and checks 124 cited chapter values |
| 5.5-F10 | No model domain, upper damping bound or query range is given | VM3; master S1 | Proposed in 2.2, 2.3, 2.8 as `[New]` bounds, equal to V01's where they overlap |
| 5.5-F11 | VM3 says δ is not defined for ζ ≥ 1 but says nothing of ωd, Td, the tops and the curve through them for ζ ≥ 1, or of the roots and crossing time for ζ < 1, or of the zero-swing case | VM3 | Applicability per output (2.5, 2.6), by omission with a reason, as master S2 requires |
| 5.5-F12 | The plan's science heading gives the regime forms only. At ζ = 1 + 10⁻¹⁴ the over-damped form loses 9.0 × 10⁻¹¹ of x0 to cancellation (v02:L110, L111), so a regime split with an exact critical branch is not enough on its own; the chapter script avoids this by treating \|ζ − 1\| < 10⁻¹² as critical, which an application cannot copy without changing results near critical | Plan 6.2 heading 4; VE2 | The one form (6) near ζ = 1; critical branch only at exact equality (2.4, 2.8) |
| 5.5-F13 | VM1 lets V02 consume V01's ωn but does not say whether the undamped case c = 0 is V02's to evaluate or V01's; evaluating it in V02 would give the undamped response two owners (master P2) | VM1 | Handed back to V01 at c = 0 (2.7) |
| 5.5-F14 | **Against V01 2.7** (revision 0.2): V01's consumer row for V02 said "item 2 only as the ζ = 0 limit in its tests, not as a runtime call". This file calls V01 at run time when c = 0 (5.5-F13) | V01 SSOT 2.7 | **Resolved**: V01 revision 0.3 lists the run-time call (its 5.5-F16). Reversal in section 7 |
| 5.5-F15 | The V02 starter hand-check (ζ = 0.5) is correct and stays a fixture only (plan GV-04): each top is 1/37.6 of the last, so a lesson preset of ζ = 0.5 would show one visible top | Plan GV-04 | F0; the preset uses ζ = 0.1 |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F16 | The helper's m-and-Td route computes k = m ωn², which is V01's relation used backward. V01 revision 0.3 now offers `staticDeflectionForFrequency` (k = m ωn², δst = g/ωn²), with ωn from 1 × 10⁻⁵ to 1 × 10⁵ rad/s | **Not adopted**: V02's helper domain (Td from 1 × 10⁻⁵ to 100 s, and ζ close to 1) reaches natural frequencies above that range, and the line is one algebraic step on V02's own result. An owner who wants one place for the relation can widen V01's range and let this helper call it |
| 5.5-F17 | No assessment item asks for a displacement at a time (M5); M5 is taught in P001 and practised in P007 | Accepted; LO-level coverage is complete without it |
| 5.5-F18 | The effort of 45 minutes and the slow-motion factor 4 are unmeasured proposals | Kept as `[New]`; VD-11 |
| 5.5-F22 | F13 and the reference output called the band time at ζ = 0.690106730559822 + 10⁻⁶ (0.142953733613862 s) the shortest of any damper. It is not: times keep falling as ζ falls towards 0.690106730559822, to a limit about 2 × 10⁻⁷ s lower that no damper reaches. The model test failed on this value at the fixtures' tolerance | 5.1 F13, the label of one reference output line and the name of the expected value (`bandTimeS(z=zOneMm+1e-6)`) corrected; no number changed. 5.5-F1 ("0.143 s") stands |
| 5.5-F23 | 2.7 asks the snapshot to carry the V01 model version, and the shared snapshot type has no field for it | The snapshot adds `consumedModels` (model ID to version), as master S2 allows an added typed field; codes `v02.unsupported-snapshot` and `v02.band-time-not-converged` added in 2.6. The added field is superseded by 5.5-F36 |
| 5.5-F24 | Just below critical damping, e^δ overflows | The two ratios are left out with a reason (2.6) |
| 5.5-F25 | 2.6 gave no reason sentence for several omitted quantities | Added in 2.6; wording for faculty review. With a rig so slow that no top falls within 60 s, the tops are an empty list and the query gives no curve through them |
| 5.5-F26 | As 5.5-F28 to F30 of V01: what 3.3 and 4 leave open in the runtime | Runtime, provisional, following V01: choosing a pull or a damper holds the block at time 0; Reset restores the starting state and keeps the watched run as the dashed line; three activity buttons above the stage; the pull also has a slider as the keyboard and touch form of the drag; a run counts as watched once the fourth top, or the settling time, has passed |
| 5.5-F27 | 4 lets the two tops of A003 be chosen by tap or list; the shared plot had no dots to tap | Built 29 December 2026: the shared plot gained dots that can be tapped (44 px circles). A tap marks the first top, then the second, and a third tap starts again; the two lists stay as the keyboard and screen-reader way |
| 5.5-F28 | Of the runtime parts of 3.4 and 4.1: the links from a solved case into the Experiment are built (29 December 2026: P001, P004, P005 and P007 hold their own block, `?case=`; those of the practice problems P005 and P007 wait for a right answer or a shown solution). Not built: the JSON, CSV and print exports, import and the notebook observation | Open, for the owner: the exports and the notebook need shared work |
| 5.5-F29 | A few short sentences the runtime needs are not in the manuscript (for example the two replies when a top is missing from the marks) | Added in plain words; wording for faculty review |
| 5.5-F30 | The Overview printed the outcomes twice (the page's list of objectives and a paragraph), in the wording of this file, and the fourth title pointed at the answer of the opening guess | audit of 28 December 2026 | The paragraph is removed and the titles of 1.2 and `topic.ts` are now the manuscript's plain words; the fourth says which dampers swing past the centre, not which is least |
| 5.5-F31 | Which printed numbers are not model outputs | `content.ts` | Every marked answer is a model output. The parts inside printed sums and the values that known slips give are arithmetic in `content.ts`; `tests/content.test.ts` compares them with fixtures F39 and F40 by name, and every printed number, the drawings' words included, with the fixture values |
| 5.5-F32 | 3.3 gives each observation with no condition | coordinator ruling of 28 December 2026, as amended (the guess stays optional) | Activities 1 and 2 have their guess above the stage, unmarked and optional. An observation is said when its run has been watched. The "Why" panel, the list of tops, the three traces, the "just under critical" card and the table of settling times appear once the learner has guessed or has done what the guess is about: a pull watched in activity 1, all three dampers watched in activity 2 |
| 5.5-F33 | Specified or expected but not built, and small departures | 3.3, 3.5, 3.7 | Not built: the Assessment navigator and the Recap's next-topic link. Built 29 December 2026: the visible "explored" state of the activities. Some sentences of the lesson and the problems are reworded from the manuscript. The symbols s1, s2, x0, v0 and cc are written on the line while C₁ and C₂ are subscripted. The plot names its axis "Displacement" where the text says position |
| 5.5-F34 | Refused time, and the pull-limit sentence after Undo | coordinator rulings R24, R27, R29, R34; screen pass of 28 December 2026 | The time box took a value it could not use without a word, leaving the drawing at the earlier time: it now says the range and the time the drawing still shows. Undo now takes away the sentence that the pull stops at 20 mm. |
| 5.5-F35 | The table of the motion under More showed the whole run on entry | R25 as amended; coordinator request of 28 December 2026 | It could answer the guesses of A001 and A002. In those two it now waits for the guess or the action; A003 asks no guess and keeps it from the start. Until then a line under More says that the table and the other answers follow. |
| 5.5-F36 | The run adapter records the V01 version in `solverConfig` and no `consumedModels`; the model required `{}` and `consumedModels`, so it refused its own recorded run | R35; coordinator request of 28 December 2026 | **Provisional, for the owner:** `solverConfig` is `{ "modelV01": "0.1.0" }` and the record has no other field for it. The model requires exactly that; the adapter is unchanged. |
| 5.5-F37 | 3.4 asks the rig to show the problem cases and does not say how: their pulls (30 and 50 mm) are beyond the rig\'s 20 mm and their swings are slower | 3.4, 4; runtime | **Provisional, for the owner:** a problem case has a time axis of five of its own undamped swings, a displacement scale that holds its pull, and the block drawn to a smaller scale, said on the stage. P004 offers its three parts and P007 its three dampers. No guess, drag or pull choice is offered for a problem case, and watching it opens no answer of the rig and marks nothing |

Reconciliation with the sibling specifications (revision 0.3, after `grep -rn "V02" topics/*/SSOT.md` on `integration/wave1-2026-12-22` and the chapter plan):

| ID | Request | From | Disposition |
|---|---|---|---|
| 5.5-F19 | V02's consumer row offered the free part only from the start that cancels the steady motion (from rest), but V03 also hands over starts with x0 and v0 | V03 5.5-F13 | **Adopted** (2.7 row V03): xs = x0 − x_p(0), vs = v0 − v_p(0). No model change: item 3 already takes any valid start. Stale: V03 5.5-F13 ("V02 not edited") |
| 5.5-F20 | V01 must list V02's run-time call at c = 0 | 5.5-F14; V01 5.5-F16 | **Done** in V01 revision 0.3 |
| 5.5-F21 | V05 and V04 take nothing from V02 (V05 5.5-F4; VM1) | V05 SSOT, plan | No change: agrees with 2.7 |

No error was found in V02's revision 0.2 numbers on re-reading.

## 6. Implementation and readiness

Since the wave 1 runtime work (preview only) the folder holds `topic.ts`, `model.ts` (which imports V01's model), `run.ts`, the lesson and problem files, the Experiment and their tests; the drawings are built in code. `draft/content.md` and `draft/fixtures.json` remain the manuscript and the reference data. No master Q3 or Q4 gate has been run.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Phase B drafts (`draft/content.md`, `draft/fixtures.json`) | DRAFTED, not accepted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", taken as the go-ahead for Phase B. That instruction is not an item-by-item scope review, a source check or a faculty approval. Checks run: 5.1 (fixtures generated, byte-identical), 5.2 (reference re-run, manuscript numbers found) |
| Source intake (T0) | BLOCKED | No source opened (1.4, VD-12) |
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation. Depends on the V01 draft, also unreviewed |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, VD-12); FV-1, FV-2, FV-4, FV-6 to FV-9, FV-13; every `[Memory]` statement (FV-7) |
| Scientific and content tests | BLOCKED | Unit and browser tests of the preview draft exist (`tests/README.md`) and pass where run; they are not the qualification of master Q3, and no independent review has read them |
| Integrated browser/UX/accessibility | BLOCKED | Browser specs and the accessibility sweep run on a temporary preview build; no full gate run and no user check |
| Performance/security/export | BLOCKED | Not executed; the exports of 4.1 are not built (5.5-F28) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of V01, of the chapter plan or of its decisions VD-1 to VD-12 |

Record of revision 0.2: baseline `1ddda5a`, branch `claude/content-v02`. Record of revision 0.3: baseline `eed47aa` (branch `integration/wave1-2026-12-22`), branch `claude/phase-b-vibrations`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for V02.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions VD-1 to VD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| VD-1 Chapter placement | One Dynamics and vibrations chapter; directory `chapters/CH06-dynamics/` | Header, 5.5 cite the plan by that path | Change the path in the header and 5.5 |
| VD-2 Structure | One mode, optional unmarked guess, X1 clutter budget, five controls, the VN5 exception | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes and add an Explore parameter panel (m, k, c, pull) to 4 |
| VD-3 Plant visit | None for now | 3.3, 4, 6 | Add a station section and a second surface policy |
| VD-4 Convention `V-x-eq-v1` | x from static equilibrium, right positive | 2.1, 2.4, every signed answer (P001 step 6, P004 c, P007, P107 table) | Re-sign those answers and F10, F14, F17, F20, F28; re-run the script |
| VD-5 Units on screen | rad/s in formulas, Hz beside headline frequencies | C5, 2.5 display column, 3.6 | Edit the sentences and 3.6 |
| VD-7 Scope exclusions | Dry friction and instruments out | 1.2 Excluded content | Add objectives or blocks; L1 allows at most four objectives |
| VD-8 Horizontal rig | V01 to V03 drawn horizontally | 2.1, 3.1, 3.3, 4 Diagram | Redraw vertically; gravity still changes nothing (V01 C6) |
| VD-9 Queue unchanged | V02 after V01, both after D09 | 6 | None needed here |
| VD-10 One rig and its presets | 2.5 kg, 1000 N/m; dampers 10, 16, 100, 200 N·s/m | 3.2, 3.3, F1 to F5, F13 | Re-run both scripts with the new values and replace those numbers |
| VD-11 Five-student test | Part of "done" | 1.1 duration, 5.5-F18 | Remove the reference |
| VD-12 Lecture notes | The one blocker only the owner can remove | 1.4, 6 | Not a decision this file can take |

VD-6 (V05 scope) is not used by V02, except that V05 being undamped means V02 offers it nothing (2.7).

Proposals of this file that are not plan decisions and await the owner or faculty, each reversible locally:

| Proposal | Where | To reverse |
|---|---|---|
| Hand-back of c = 0 to V01 at run time (5.5-F13, F14) | 2.4, 2.5, 2.7, F7 | Let V02 evaluate c = 0 by its own formula (2) and keep V01 equality as a property test only; delete the consumed-item-2 row of 2.7 and the matching words of V01 2.7's V02 row |
| The curve through the tops instead of the plan's "envelope" (5.5-F2) | 2.4, 2.5, 4 | Draw ±x0 e^(−ζωn t)/√(1 − ζ²) and call it the envelope |
| The "Just under critical" card and the footnote to the take-away (5.5-F1) | 3.3 A002 More, 3.7, F5, F13 | Delete the card and the footnote |
| The band as a model input, 1 mm in the Experiment (5.5-F5) | 2.2, 2.5, 3.3 | Fix b = 5 % of the pull inside the model |
| Model bounds, ζ ≤ 20, the 60 s query range, the band-time search cap | 2.2, 2.3, 2.8 | Edit the tables |
| Marking tolerances and the short-form rule (FV-8) | 3.6 | Edit 3.6 |
| Snapped marks in A003 (5.5-F4) | 3.3 | Read the value at the tapped point instead, and add a measured-value tolerance |
| The new cases P003, P004 and the assessment items | 3.4, 3.5 | Replace with the faculty's cases and re-run the script |

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.2 and the V01 revision 0.2 draft, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (viscous free response in three regimes, V01 prerequisite, 2d-only, "critical stable branch, overdamped roots, peak applicability") and its hand-check as fixture V02-F0, executed and correct. New: four objectives with mapping; signed derivation with the three regimes, the one form through critical, the decrement and its short form; input, output, applicability and state tables; ownership and consumption statement, with what V02 offers V03 and V05; sampling and search policy; six-section design; three activities with task contracts; seven worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 39 fixtures; findings; working decisions. Added `reference/v02_reference.py` and its output. No owner decision was taken; VD-1 to VD-12 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully". Reconciled with the sibling specifications on `integration/wave1-2026-12-22` (5.5-F14, F16, F19 to F21): the run-time hand-back at c = 0 is now listed by V01 0.3; V03's general free-part start adopted in 2.7; the inverse helper of V01 not adopted for the decrement helper, with the reason. No model change. Added 3.0 (content blocks), the manuscript `draft/content.md`, the generated `draft/fixtures.json` and its generator `reference/make_fixtures.py`; appended section 14 to the reference script (earlier lines unchanged). Readiness: Phase B drafted; T0 and every gate still BLOCKED.

**Revision 0.3, corrected 24 December 2026** after an independent audit of the lesson manuscript: P108 asks only for the damper (its 0.529 s needs a root that no taught method reaches); C3 gives cc = 2 m ωn and C4 states the three position formulas; P004 and P007 show how the band times are found; tops are counted as whole cycles after release in P003 and P105, since the experiment numbers the release as top 1; F28's lowest displacement is now the exact trough (the earlier value was the lowest point of a 0.0005 s grid, outside the tolerance); section 15 appended to the reference script, earlier lines unchanged.

**Revision 0.3, model written 24 December 2026:** `model.ts` implements section 2 and `tests/model.test.ts` checks it against every fixture. One fixture label was wrong (5.5-F22); 2.6 gained what was left unsaid (5.5-F23 to F25). No input range, equation or number changed. The build is a draft preview: nothing is approved and every readiness gate stays BLOCKED.

**Revision 0.3, runtime written 24 December 2026:** the six sections and the three activities are built as a draft, preview-only lesson. The model gained two static entries (2.7) and the fixtures two records of printed values (5.1); no earlier fixture, input range or equation changed. Findings 5.5-F26 to F29 record the provisional choices and what is not built.

**Revision 0.4 (29 December 2026):** on the owner's "resume the task", the links from solved cases into the Experiment (3.4), tapping two tops on the plot (4) and the visible explored state (3.3) were built (5.5-F27, F28, F37). No equation, input range, number or fixture changed.
