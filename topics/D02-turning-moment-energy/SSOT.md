# D02 — Turning moment and energy

Revision 0.3 | 24 December 2026, screens repaired 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`, reconciled in Phase B with the requests of the other D specifications; not reviewed, not approved; a draft, preview-only model was written from it on the owner's instruction of 24 December 2026, section 6)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1, D01 to D06, non-normative) is the companion; the D01 specification (`topics/D01-slider-crank-forces-torque/SSOT.md`, revision 0.3 draft, commit `66dd0ec`) is the upstream draft | Reviewer: pending

Sole topic SSOT for D02. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (DR1 to DR12) and decisions (DD-1 to DD-12, FD-1 to FD-14) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_reference_output.txt`) or by the topic-local script `reference/d02_reference.py` (output cited as **d02:L*n***, line *n* of `reference/d02_reference_output.txt`). The two scripts share no code; the second recomputes every chapter value it uses and checks that it prints the same digits: 82 of 82 (d02:L570). Tags: `[Memory]` a teaching statement recalled by the author, needing faculty review; `[New]` wording or a value proposed here; `[Derived]` computed; `[Repo]` taken from a repository file. Plan sections are cited as "plan 6.2" and so on.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D02 Turning moment and energy; family Dynamics and vibrations, engine-dynamics part (master A3). Chapter number and name wait on DD-1; no display number is used here |
| Prerequisites | D01 (slider-crank forces and torque), as in the starter and plan 6.2 heading 4. It is a **model** prerequisite for one curve kind only: the `'engine'` torque curve (alone or inside a `'sum'`) consumes D01's torque and the work of that torque between two angles (D01 2.4.10, offered from D01 revision 0.3) and re-derives neither. Every other curve kind is given directly. No other edge is proposed |
| Required prior skills (not edges) | The area of a triangle and a trapezium; the integral of sin kθ and cos kθ; reading a value off a graph with a scale; the radian. The Overview carries a three-line refresher (2π rad = 360°, 1° = 0.0174533 rad, d02:L606) |
| Model ownership | D02 owns model `d02-turning-moment-energy`: equation sets E7 to E10 of plan 4.2 (work per cycle and mean torque; stored energy, crossings and fluctuation of energy; coefficient of fluctuation of energy; area bookkeeping) and the `TorqueCurve` type with its integrals (plan 6 and 7.2). Candidate consumers named in the plans: D03, D04, D05, D06 (2.7) |
| Duration | 45 minutes estimated: an unmeasured planning figure `[New]`, to be replaced by a measured figure from the five-student test (DD-12). The Overview prints it as "Time: about 45 minutes." (5.5-F29) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N+P/R1 (`TOPICS.md`, as in the starter), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (D02-C1 to D02-C7); Experiment activities D02-A001 to D02-A003; worked and practice problems D02-P001 to D02-P011; assessment items D02-P101 to D02-P108; figures D02-FIG1 to D02-FIG10; fixtures D02-F0 to D02-F29, with D02-F1b, D02-F4x and D02-F10x |

### 1.2 Objectives

The four objectives are the plan's D02-O1 to D02-O4 (plan 6.2 heading 3), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| O1 | Find the work done in one cycle and the mean torque of a given torque curve, for a cycle of one turn or two | C1, C2 | D02-A001 | P001 (worked), P002, P011 (practice), P005 (worked, the formula curve) | P101, P102 | F0, F1, F3, F6, F10, F11, F16, F27, F28, F29 |
| O2 | Find the crank angles at which the stored energy is at a high or a low | C3, C4 | D02-A001, D02-A002 | P003 (worked), P004, P002 (practice) | P103, P104 | F1, F2, F9, F11, F12, F17, F18, F26 |
| O3 | Find the fluctuation of energy and its coefficient, by integration and by a running total of areas, with the area scale in radians | C5, C6 | D02-A001, D02-A002, D02-A003 | P005, P007 (worked), P006, P008 (practice) | P105, P106 | F0, F1, F1b, F3, F4, F5, F13, F14, F19, F20, F24, F25 |
| O4 | Say when a steady fluctuation does not exist, and why | C7 | D02-A003 (last step) | P009 (worked), P010 (practice) | P107, P108 | F4x, F6, F7, F8, F15, F21, F22, F23 |

Excluded content, and why: flywheel size, speed limits and the coefficient of fluctuation of speed (D03, FD-9); the 720° stroke schedule of a four-stroke engine and the power relation (D05; D02 integrates a curve over any declared cycle angle but builds no stroke schedule, FD-10); adding the curves of several cylinders (D04, which builds the `'sum'` kind); the punching press (D06); the forces of the engine (D01); friction and losses; the change of the torque curve with the small change of speed inside a cycle (an idealisation checked in D03, plan 6.3); harmonic analysis of measured curves (a pointer to V01 to V05 only, plan 9); clockwise rotation (DD-5).

### 1.3 Application, question, misconceptions, scaffolds, transfer

**Application `[New]`.** The engine rig of the previous topic (plan 7.1 `[Repo]`: crank 40 mm, rod 140 mm, reciprocating parts 0.8 kg, 100 rad/s) drives a machine through a belt at a steady average speed. The engine's turning moment rises and falls within each turn; the machine takes a steady one. An engineer choosing a flywheel first needs to know how much energy the shaft must take in and give back in each turn.

**Driving question `[New]`.** "Over a whole turn the engine gives exactly the work the machine takes. So why does the shaft still speed up and slow down inside the turn, and how much energy goes back and forth?"

**One idea `[New]`, after plan 6.2 heading 1.** "The area under the torque curve is work. Where the torque is above the load the shaft takes in energy; where it is below, the shaft gives it back. The fluctuation of energy is the gap between the most and the least energy the shaft holds in a cycle." The Overview prints the first sentence only: the second answers its guess, and is taught in Concepts C3 and C4; the third opens C5 (5.5-F39).

**Misconceptions addressed `[Memory]`.** (a) "The shaft holds the most energy where the torque is greatest" (C4, A001, P104 slip). At the preset the torque is greatest, 1550 N·m, at 45°, where the stored energy is +200.000 J; the energy goes on rising while the torque stays above the load and peaks at +412.256 J at 81.116°, where the curve comes back down to the load line (d02:L54, L56, L47; ch:L177). (b) "Angles in degrees are fine for areas." An area read in N·m × degrees is 57.296 times too large: the ledger of F4 gives 980000 instead of 17104.227 J (d02:L168, L170; ch:L209). (c) "An energy high is a positive energy." Highs and lows are measured against the neighbouring values, not against zero: in F2 the stored energy has a high of −60 J at 180° (d02:L104). (d) "If the curve crosses the load line there is a fluctuation to find." With a load of 1300 N·m against a curve of mean 1200 N·m the curve crosses the load four times, yet the shaft loses 628.319 J every turn, so there is no steady swing at all (d02:L349 to L352). (e) "The coefficient of fluctuation must exist whenever the fluctuation does." With zero work per cycle the fluctuation is 600 J but the coefficient has no value (F22, d02:L454, L455). The lesson's C7 illustrates this with another torque, 140 sin 2θ N·m and no load, which swings by 140 J (d02:L962, L963), so that item P108 is not a repeat of the concept example.

**Scaffolds `[New]`.** The sign rule in one line ("above the load line the shaft takes in energy"); signed shading on the torque plot; the energy curve drawn directly below on the same angle axis; a running-total table that the learner fills in; a radian reminder next to every area scale; hints one at a time (master L2).

**Transfer `[New]`.** D03 turns the fluctuation of energy into a flywheel size and a speed range; D05 does the same over a four-stroke cycle of 720°; D04 adds the curves of several cylinders and asks why the fluctuation falls; D06 applies it to a machine whose load comes in pulses. The lesson manuscript names these topics by title only, not by code.

### 1.4 Source map and rights

**BLOCKED.** No lecture notes, textbook or faculty problem set was opened (plan X-3, FD-1). Every teaching statement tagged `[Memory]` needs faculty review; every number is newly authored and computed by the two scripts named in the header. Nothing is copied from a textbook. No figure exists yet; D02-FIG1 to D02-FIG10 are to be drawn in code from the model (4), with no third-party asset. When sources are supplied, each solved-problem type of 3.4 is matched to the notes problem by problem (FD-1), and any disagreement goes to 5.4.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d02-turning-moment-energy`, version 0.1.0 (draft), owner D02. Convention `D-xy-ccw-v1` (plan section 3). Consumes D01 for the `'engine'` kind only (2.3). **Exact for this model** for every kind: every energy is a closed form or an exact finite sum (for the `'engine'` kind, D01's work between two angles), and crossings are exact on straight-line curves and otherwise roots refined to 1e-9 rad. Grid values are checks, never outputs |
| Quantities | Crank angle θ (rad) from 0 to the **cycle angle** Θ, after which the curve repeats (2π for one turn, 4π for two). One bound holds for every curve kind: 0 < Θ ≤ 100π (50 turns; revision 0.3, WD-10). Engine torque T(θ) on the crank shaft, counter-clockwise positive, that is, positive when it drives the shaft in its direction of turning. Load torque T_L(θ), the resisting torque of the driven machine, positive when it opposes the turning. Net torque T − T_L. Stored energy E(θ) = ∫₀^θ (T − T_L) dθ, the energy taken in by the turning parts since θ = 0, so E(0) = 0 by choice of datum |
| Assumptions | One direction of turning (counter-clockwise, DD-5); the torque curve is given against crank angle and repeats every Θ; the small change of speed inside a cycle does not change the curve (checked in D03, plan 6.3); no friction or losses other than what the load curve contains; the turning parts are rigid |
| Convention `D-xy-ccw-v1` | As D01 2.1: θ counter-clockwise from +x, θ = 0 the extended stop. Torques counter-clockwise positive on the shaft. Energies in joules, angles in radians internally; degrees only at the display and export boundary (master S1) |
| Mapping to the master frame (S1) | The identity map: θ and the torque sign are those of the master frame (+x right, +y up, counter-clockwise positive). An upright engine of the `'engine'` kind is turned by D01 (D01 2.1); its torque about the shaft is unchanged by the rotation |
| Method | By curve kind (2.4.12): closed-form antiderivative for harmonic curves; exact quadratic on each straight segment; a running total for a ledger of areas; D01's work between two angles for the engine; the sum of the parts for a `'sum'`. Crossings: exact per segment for straight lines; otherwise sign changes on cells of 0.1° (3600 per turn), with the breakpoints as nodes, each refined by bisection to 1e-9 rad. Extremes of E are taken among θ = 0 and the crossings. No time stepping. One pass per run, cached (2.8) |
| Outputs | 2.5 |
| Status | Run status `valid` or `invalid-input` (master S2, S3). Inside a `valid` run, fluctuation and coefficient are per-quantity Outcomes that may fail: `infeasible` when the cycle does not balance (DR9); the coefficient `singular` when the work per cycle is zero (DD-7) and `unsupported` when it is negative (WD-8); work, mean and coefficient `unsupported` for a ledger without a mean torque and cycle angle (WD-7). Never `event-limited` |
| Verification | Independent reference `reference/d02_reference.py` (two routes per quantity, 5.2) and the chapter script (ch); model tests at rtol 1e-9 on the natural scale of each quantity, crossings to 1e-9 rad, grid comparisons at rtol 1e-7 (plan 6.2 heading 8; master S4) |

### 2.2 Inputs of the model

| Key | Symbol | Meaning | SI unit | Allowed `[New]` unless stated | Default |
|---|---|---|---|---|---|
| `curve` | T(θ) | The engine torque curve, one of five kinds (plan 6, `[Repo]`): `harmonic`, `polyline`, `areas`, `engine`, `sum` | — | One of the five, each as below | The preset harmonic |
| `curve.harmonic` | Θ, T_m, {k, c_k, s_k} | T = T_m + Σ (c_k cos kθ + s_k sin kθ) | rad, N·m | 0 < Θ ≤ 100π; \|T_m\|, \|c_k\|, \|s_k\| ≤ 10⁶; 0 to 24 terms; each order k > 0 with kΘ/2π a whole number ≥ 1 (the curve repeats over the cycle) | Θ = 2π; T_m = 1000; k = 2, s = 400; k = 4, c = −150 |
| `curve.polyline` | Θ, (θ_i, T_i) | Straight lines through the vertices over the declared cycle angle Θ (`cycleSpanRad`, as in the plan's sketch); a jump is two vertices at one angle (plan). At a jump the value of T(θ) is the one just after it (WD-11) | rad, N·m | 0 < Θ ≤ 100π; 2 to 200 vertices; angles non-decreasing, the first 0 and the last Θ (within 1e-9 rad); no more than two vertices at one angle; \|T_i\| ≤ 10⁶; the end torque equal to the start torque (WD-5) | — |
| `curve.areas` | A_j, k_T, k_θ | Signed areas between successive crossings of a printed diagram, with its two scales | mm², N·m per mm, rad per mm | 1 to 50 areas, finite; k_T > 0, k_θ > 0; optional `meanTorqueNm` and `cycleSpanRad` (0 < Θ ≤ 100π; WD-7) | — |
| `curve.engine` | D01Params | The torque of D01's slider-crank over D01's own cycle angle: 2π, or 4π when the gas load is a list of four half-turn values (D01 2.2, 2.4.11; revision 0.3, 5.5-F19). D01's query angle is not part of it | as D01 2.2 | As D01 2.2; Θ is D01's `cycleSpanRad` | The rig at 100 rad/s |
| `curve.sum` | Θ, parts | T(θ) = Σ T_i(θ − `delayRad`_i): curves of one cycle angle, each delayed by an angle; the parts and delays are built by D04, the sum is evaluated and integrated by D02 (5.5-F20, F24) | rad | Θ as above; 1 to 12 parts `{ curve, delayRad }`; each part `'harmonic'`, `'polyline'` or `'engine'` with the same Θ as the sum (DR5), not `'areas'` or another `'sum'`; any finite delay, reduced modulo Θ (WD-9) | — |
| `load` | T_L | `{ kind: 'mean' }` (the steady load equal to the mean torque), `{ kind: 'constant'; torqueNm }` or `{ kind: 'curve'; curve }` (plan 6.2 heading 8) | N·m | Constant: \|T_L\| ≤ 10⁶. Curve: harmonic or polyline of the same Θ as the engine curve | `{ kind: 'mean' }` |

Cross-field constraints: a load curve must have the engine curve's cycle angle (`D02.load-span-differs`); the parts of a sum must have the sum's cycle angle (`D02.part-span-differs`); the `'areas'` kind takes no load (its areas are already measured from the load line); the cycle balances when |E(Θ)| ≤ 1e-9 × max(|W|, 1 J) (WD-3).

**Experiment controls** (plan 6.2 heading 5, `[Repo]`):

| Control | Range | Step | Preset | Mode |
|---|---|---|---|---|
| Cursor | 0° to 360° | 1° | 0° | Guided |
| Two-per-turn term (sin 2θ) | 0 to 600 N·m | 50 | 400 | Guided |
| Four-per-turn term (cos 4θ) | −300 to 0 N·m | 50 | −150 | Guided |
| Mean torque | 200 to 2000 N·m | 50 | 1000 | Explore |
| Load torque | "equal to the mean", or 0 to 2000 N·m | 50 | equal to the mean | Explore |
| Curve | the preset; straight lines (F3); the engine of the previous topic (F5) | — | the preset | Explore |

The `areas`, `sum` and load-curve forms are used by Solved problems, Assessment and the consuming topics only; the Experiment offers the controls above. Guided and Explore follow the plan (WD-1, kept open).

### 2.3 What is consumed, and from whom

| From | What | API today | Gap and handling |
|---|---|---|---|
| D01 (E5, through E2) | For the `'engine'` kind (alone or as a part of a `'sum'`) and fixtures F5, F8, F24 and F25: the crank torque at θ, and its work between two angles | D01 is a draft (revision 0.3), not built. Its candidates: `d01ForcesAt(params, θ)` for the torque, `d01Run(params)` for `cycleSpanRad`, `d01WorkBetween(params, θa, θb)` for the work (any angles, not reduced) (D01 2.5, 2.7) | None in D01's specification. D01 0.3 offers both things revision 0.2 asked for: the gas load steady on each half turn (two values over 360°, four over 720°; 5.5-F2) and the work between two angles (5.5-F3). For F5 D02 passes the list [+1200, −1200] N (D01 5.5-F26); the four-stroke list over 720° is D05's. The `'engine'` choice of the Experiment is built after D01's model (master Q3) |
| D04 | The `'sum'` curve (parts and delays) | Built by D04's model, integrated by D02 | D02 evaluates the sum and its integrals (merged corners for straight-line parts and rotated coefficients for harmonics are D02's choice of method); D04 owns the phase composition (plan 6.5) |

Nothing else is consumed. D02 needs no kinematics of its own: for the `'engine'` kind the piston's travel and speed reach it only inside D01's torque and its work.

### 2.4 Derivation `[Memory]` (signed, SI)

**2.4.1 Work of a torque.** A torque T turning a shaft through a small angle dθ, in radians, does work T dθ. Over a cycle W = ∫₀^Θ T dθ, in N·m × rad = J. The angle must be in radians; in degrees every area is 180/π = 57.296 times too large (d02:L170).

**2.4.2 Mean torque.** T_m = W / Θ: the steady torque that would do the same work per cycle. A steady load equal to T_m balances the engine over the cycle. For a two-turn cycle Θ = 4π: dividing by 2π doubles the mean (F10: 300 against a slip of 600 N·m, d02:L258, L272).

**2.4.3 Stored energy.** The turning parts take in (T − T_L) dθ over dθ. E(θ) = ∫₀^θ (T − T_L) dθ is the energy they hold above their energy at θ = 0. In D03 it becomes kinetic energy of the flywheel.

**2.4.4 Cycle balance (DR9).** E(Θ) = W − W_L, the work in less the work out over a cycle. Only when E(Θ) = 0 does the speed come back to the same value every cycle; then E repeats with the curve. Otherwise the shaft gains or loses E(Θ) every cycle, its speed drifts, and there is no steady fluctuation to report: fluctuation and coefficient are `infeasible` while work and mean stay `valid` (2.6).

**2.4.5 Crossings, highs and lows.** dE/dθ = T − T_L. E is stationary where the curve meets the load line. Where the curve goes down through the load line (above to below), E stops rising: a **high**. Where it goes up through it, E stops falling: a **low**. A crossing at θ = 0 is listed once, at 0, never also at Θ. Where it only touches the line and turns back, E has no high or low there (F9: a touch at 90° with E = 314.159 J between the low at 0° and the high at 180°, d02:L241, L246 to L253). At a jump that passes through the load line the crossing is at the jump.

**2.4.6 Extremes and fluctuation.** For a balanced cycle E(0) = E(Θ) = 0 (an unbalanced one reports no highest or lowest value, like the fluctuation), so the greatest and least values of E over the cycle are among E(0) and its values at the crossings. The fluctuation of energy ΔE = E_max − E_min ≥ 0. When two highs or two lows are equal to rounding (the preset: 81.116° and 261.116°, d02:L47 to L49) the run reports the first in angle order (WD-4) and the plot marks all of them.

**2.4.7 A balanced curve that never crosses the load line `[Derived]`.** If the cycle balances and the curve has no crossing, then T − T_L keeps one sign over the cycle with zero integral, so it is zero everywhere: the curve is the load line itself, ΔE = 0, and the run carries the note `D02.no-fluctuation` (F6, d02:L205, L213, L215). An unbalanced curve may also never meet the load (F7, F21); that case is caught first by 2.4.4.

**2.4.8 Coefficient of fluctuation of energy.** C_E = ΔE / W (plan E9) `[Memory]`: the share of the work per cycle that swings back and forth. When W = 0 it has no value: `singular` (DD-7; F8, F22). When a balanced cycle has W < 0 (a machine driven by its load, as in a motored engine) there is no work to share: `unsupported`, not a negative ratio (WD-8; F23, d02:L645; 5.5-F23). The fluctuation itself stays `valid` in both cases.

**2.4.9 Harmonic curves, closed form.** With the net coefficients (engine less load), E(θ) = (T_m − T_Lm) θ + Σ_k [(c_k / k) sin kθ + (s_k / k)(1 − cos kθ)]. The cycle balances when T_m = T_Lm, since each harmonic of a whole number of periods integrates to zero over Θ.

**2.4.10 Straight-line curves, exact.** On a segment from θ_i to θ_(i+1), of length h_i, with net torques y_i and y_(i+1) at its ends: E(θ_i + u) = E(θ_i) + y_i u + (y_(i+1) − y_i) u² / (2 h_i). The segment's work is the trapezium ½ (y_i + y_(i+1)) h_i. A crossing inside the segment, where y_i and y_(i+1) have opposite signs, is at u = h_i y_i / (y_i − y_(i+1)). Corners are always nodes; nothing is sampled across a corner.

**2.4.11 The area ledger.** A_1 … A_n are the signed areas between successive crossings, in mm², positive above the load line. Running totals S_0 = 0, S_j = S_(j−1) + A_j. The ledger closes when S_n = 0 (within the closure tolerance, FD-7). One mm² of area is k_T × k_θ joules, with k_θ in **radians** per mm. ΔE = (max S − min S) × k_T k_θ. The highest total is after area j_max, the lowest after area j_min (counted from 0 at the start, 5.5-F5).

**2.4.12 Integration by curve kind** (plan 6.2 heading 8, `[Repo]`, with this file's additions):

| Kind | Work and energy | Crossings | Error |
|---|---|---|---|
| harmonic | Closed form 2.4.9 | Sign changes on cells of 0.1°, then bisection to 1e-9 rad; a dip towards the load line between samples of one sign is searched, so two crossings inside one cell are found (2.4.15) | A dip past the line by less than 1e-12 of the largest torque is a touch; otherwise only the root tolerance |
| polyline | Exact quadratic per segment, 2.4.10 | Exact linear solve per segment; a vertex on the load line counts only if the sign changes across it | Rounding only; a vertex whose net torque is within 1e-12 of the curve's largest torque is taken as on the load line (d02:L241, L252) |
| areas | Running total 2.4.11 | Given (the ends of the areas) | Rounding only |
| engine | D01's work between two angles (`d01WorkBetween`), less the load: E(θ) = W_D01(0, θ) − ∫₀^θ T_L | As harmonic, with the half-turn stops among the nodes; a torque of zero at a node counts as a crossing only if the sign changes across it | Root tolerance only; on independently written routes, closed form and Simpson agree to 2e-10 relative (d02:L769, L791) |
| sum | Sum of the parts' closed forms, each between −delay and θ − delay | Exact on the merged corners when every part is a straight-line curve; otherwise as harmonic, with every part's corners and stops among the nodes | As its parts |

**2.4.13 The engine curve, for reference `[Memory]`.** With D01's torque, the work from 0 to θ is the gas load times the piston's travel toward the shaft (added half turn by half turn when the load is a list; with the weight's part for an upright engine), less the change of the kinetic energy ½ m_R v² of the reciprocating parts (D01 2.4.10). With the gas load driving on both strokes the work per turn is 4 r F = 192 J at the rig (d02:L184, L185); with the same load on both strokes it is 0 (d02:L194). The inertia part alone does no work per turn but swings by ½ m_R v_max² = 6.925490 J (d02:L227 to L229). D02 states these only to define fixtures; its model asks D01 for them and computes none of them itself.

**2.4.14 Breakpoints (revision 0.3, 5.5-F21).** `breakpointsRad` lists, in ascending order: 0; Θ; every vertex of every straight-line curve that enters the net torque (engine curve, load curve and shifted parts of a sum); every half-turn stop at which an engine part's gas load changes value; and every crossing. Angles closer than 1e-9 rad are listed once. Between two neighbouring breakpoints the stored energy has one smooth form, so a consumer that integrates a function of E(θ) over the cycle (D03's cycle time) puts its own nodes there. For the `'areas'` kind the list is empty (d02:L670 to L765).

**2.4.15 Two crossings inside one cell (runtime wave 1, 5.5-F7).** For curves that are not straight lines the search reads each smooth piece on cells of at most 0.1°. A sample that has the same sign as its neighbours, is the closest of the three to the load line, and lies no farther from it than the curve moved over one neighbouring cell, is followed by a golden-section search for the nearest approach in the two cells beside it. An approach on the other side of the line gives two crossings, each then refined by bisection; an approach within 1e-12 of the largest torque is a touch and gives none. With at most 360 waves a turn there are at least ten cells to a wave.

### 2.5 Equations and outputs

| Output | Key | Equation | Unit | Sign |
|---|---|---|---|---|
| Cycle angle | `cycleSpanRad` | Θ | rad | > 0 |
| Work per cycle of the engine curve | `workPerCycleJ` | W = ∫₀^Θ T dθ | J | + when the engine drives on balance |
| Mean torque | `meanTorqueNm` | T_m = W / Θ | N·m | as W |
| Net work per cycle | `netWorkPerCycleJ` | E(Θ) = W − W_L | J | 0 when balanced; − when the load takes more |
| Crossings | `crossingsRad[]` | T(θ) = T_L(θ) with a change of sign, in angle order | rad | — |
| Kind of each crossing | `crossingKinds[]` `[New]` | `high` (down through the line) or `low` (up through it) | — | — |
| Energy at the crossings | `energyAtCrossingsJ[]` | E(θ_c) | J | signed |
| Highest and lowest stored energy | `energyMax`, `energyMin` | { angleRad, valueJ } among θ = 0 and the crossings, the first of equals | rad, J | signed |
| Fluctuation of energy | `fluctuationOfEnergyJ` (Numeric) | ΔE = E_max − E_min | J | ≥ 0 |
| Coefficient of fluctuation of energy | `coefficientOfFluctuationOfEnergy` (Numeric) | C_E = ΔE / W | — | as W |
| Breakpoints (revision 0.3) | `breakpointsRad[]` | 2.4.14: corners, half-turn load steps and crossings, with 0 and Θ | rad | — |
| Query at θ | `D02Query { torqueNm, loadTorqueNm, storedEnergyJ }` | T(θ), T_L(θ), E(θ), each a Numeric; 0 ≤ θ ≤ Θ is taken as given, any other finite θ is reduced modulo Θ; at a jump the value just after it (WD-11); `unsupported` for an `'areas'` run | N·m, N·m, J | as above |
| Diagnostics | `diagnostics[]` | `D02.no-fluctuation`, `D02.cycle-does-not-balance`, `D02.areas-do-not-close` (plan) and the input codes of 2.6 | — | — |

For the `'areas'` kind the run gives the running totals in mm², the joules per mm², ΔE, and the area after which each extreme falls; work, mean and coefficient only when `meanTorqueNm` and `cycleSpanRad` are both given (WD-7), with the same rule for a zero or negative work; no crossings, breakpoints or query.

### 2.6 Invalid, singular and event states (exact sentences, draft `[New]` unless from the plan)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Steady torque; a curve that never crosses its mean | The curve equals the load line everywhere, which is the only way a balanced curve can never cross it (2.4.7) (F6; the preset with both terms zero: work 6283.185 J, fluctuation 0, d02:L616, L617) | `valid`; fluctuation 0; note `D02.no-fluctuation` | "The torque is steady. There is nothing for a flywheel to do." (plan) |
| The cycle does not balance | E(Θ) ≠ 0 beyond 2.2's tolerance; with or without crossings (F15: four crossings, −628.319 J per turn, d02:L350, L351) | `valid` for work, mean, crossings and the energy curve; fluctuation and coefficient `infeasible`; `D02.cycle-does-not-balance` (DR9) | "The load takes more work per cycle than the engine gives. The machine slows down every cycle, so there is no steady fluctuation." (plan; for a load that takes less: "The engine gives more work per cycle than the load takes. The machine speeds up every cycle, so there is no steady fluctuation." `[New]`) |
| The load is never met | As above with no crossings (F7: load 1600 against a largest torque of 1550 N·m, −3769.911 J per turn, d02:L54, L221, L222) | As above | The same sentence |
| Zero work per cycle | W = 0 within the balance tolerance, cycle balanced (F8, F22) | Fluctuation `valid`; coefficient `singular` (DD-7) | "Not defined: the work per cycle is zero, so the ratio has no value." (plan) |
| Negative work per cycle | W < 0, cycle balanced (F23, d02:L645) | Fluctuation `valid`; coefficient `unsupported` (WD-8) | "Not defined: this cycle gives no work to compare the swing with." `[New]` |
| A touch without a crossing | The curve meets the load line and turns back (F9) | `valid`; the point is not a crossing and has no high or low | — |
| A ledger that does not close | \|S_n\| above the closure tolerance (F4x: +30 mm² left over, d02:L172 to L174) | `invalid-input`, `D02.areas-do-not-close` | "These areas do not add up to zero. Check the last area, or the mean line." (plan) |
| Zero-length cycle | Θ ≤ 0 (a harmonic with span 0, a polyline whose first and last angles agree, d02:L274, L275) | `invalid-input`, `D02.cycle-span-not-positive` | "The cycle has no length. Give the angle over which the curve repeats, such as 360° or 720°." |
| Angles out of order | A polyline angle smaller than the one before (d02:L276) | `invalid-input`, `D02.vertices-out-of-order` | "The angles must go up from one corner to the next. Check the order of the points." |
| Curve short of the cycle | A polyline that stops before its Θ, or does not start at 0 (d02:L277) | `invalid-input`, `D02.curve-does-not-span-the-cycle` | "The curve must cover the whole cycle, from 0° to the end of the cycle." |
| Curve does not close | End torque differs from start torque (d02:L278; WD-5) | `invalid-input`, `D02.curve-not-periodic` | "The torque at the end of the cycle must equal the torque at the start. Add the jump as two points at one angle." |
| Harmonic does not repeat | kΘ/2π not a whole number (order 1.5 on 360°; order 0.5 on 720° is accepted, d02:L279, L280) | `invalid-input`, `D02.harmonic-not-periodic` | "This term does not repeat over the cycle. Use whole numbers of waves per cycle." |
| Load of another cycle | Load curve with a different Θ | `invalid-input`, `D02.load-span-differs` | "The load must repeat over the same cycle as the engine." |
| Part of another cycle | A part of a `'sum'` with a different Θ (d02:L876) | `invalid-input`, `D02.part-span-differs` `[New]` | "Every curve in the sum must repeat over the same cycle." |
| Part that cannot be added | An `'areas'` or `'sum'` part (d02:L877) | `invalid-input`, `D02.part-kind-not-allowed` `[New]` | "Only torque curves can be added together." |
| Too few points, out of range, not finite | 2.2 limits, including a cycle angle above 100π (d02:L875), more than two vertices at one angle and more than 12 parts of a sum (d02:L878) | `invalid-input`, `D02.too-few-vertices`, `D02.out-of-range`, `D02.not-finite` | "This value is outside what the model accepts here." with the limit named |
| Entry the model does not take, or a load given with a ledger | — | `invalid-input`, `D02.unknown-field` `[New]` (5.5-F33) | "This input is not one the model takes." |
| Curve or load of no known kind (a load curve must be harmonic or straight-line) | — | `invalid-input`, `D02.kind-unknown` `[New]` (5.5-F33) | "Choose a kind of torque curve the model knows." / "Choose a kind of load the model knows." |
| Harmonic order above 360 waves a turn | — | `invalid-input`, `D02.out-of-range` (5.5-F7) | As the row for out of range, naming the limit |
| Query of a ledger run | — | query `unsupported`, `D02.no-curve` `[New]` (5.5-F33) | "Not available: a ledger of areas has no torque curve to read." |
| Upstream engine invalid | D01's run is `invalid-input` | `invalid-input`; D01's code passed on | D01's sentence |

The last valid result stays on screen, marked as the previous one (master U5, 4).

### 2.7 What D02 owns, and who may consume it (candidate, not frozen)

D02 owns exactly the equation sets E7 to E10 of plan 4.2 and the `TorqueCurve` type with its integrals (plan 7.2). The API names are candidates; no API is frozen here.

| Set | Content | Candidate consumers (plans) | Today |
|---|---|---|---|
| E7 | Work per cycle W = ∫T dθ; mean torque T_m = W / Θ | D03, D04, D05, D06 | No consumer exists |
| E8 | Stored energy E(θ) = ∫(T − T_L) dθ; crossings; breakpoints; highs and lows; fluctuation of energy ΔE | D03 (energy for the flywheel, breakpoints for its cycle time; plan 6.3 consumes `D02Params` through D02's API), D04, D05, D06 | — |
| E9 | Coefficient of fluctuation of energy C_E = ΔE / W | D04, D05 | — |
| E10 | Area bookkeeping: running totals of signed areas; 1 mm² = k_T k_θ | D03, D05 (solved problems) | — |
| Type | `TorqueCurve` (five kinds), its evaluation at θ and its exact integrals | D03, D04 (builds `'sum'`), D05 (triangles as `'polyline'`, plan 6.4; its steady-load shape as `'engine'` over 720°), D06 (`'polyline'` over up to 50 turns) | — |

**Not owned by D02:** the engine's forces and torque (D01, E1 to E6); the stroke schedule on 720° and the power relation (D05); phase composition and the equal-basis comparison of cylinders (D04); flywheel energy, speeds and stall (D03); the load schedule of an intermittent machine (D06). The **torque and energy plot pair** is named in plan 7.2 as first needed by D02; as a reusable presentation part it needs a shared contract, not a D02-owned one (5.5-F12). **Built in the draft model (`model.ts`, runtime wave 1):** `validateD02Params`, `d02Run(params)` (a run of `kind: 'curve'` or `'areas'`), `d02Query(run, θ)`; the types `D02Params`, `TorqueCurve` and its five kinds (`HarmonicCurve`, `HarmonicTerm`, `PolylineCurve`, `EngineCurve`, `SumCurve`, `AreasCurve`), `LoadTorque`, `D02Run`, `D02CurveRun`, `D02AreasRun`, `D02Query`, `EnergyExtreme`; the limits, `CONVENTION_ID`, `MODEL_ID`, `MODEL_VERSION`, `SENTENCES`. Preview only; no API is frozen.

Candidate API sketch (plan 6.2 heading 8, not frozen): `d02Run(params)` returning `D02Run` (2.5) as an Outcome; `d02Query(run, θ)` returning `D02Query`; `Model<D02Params, D02Run, D02Query>`, kind `'swept'`, coordinate the crank angle in radians over one cycle. For D03's cycle-time integral (plan 6.3) D02 gives `breakpointsRad` and exact queries and declares no grid of its own: the grid is D03's (5.5-F21, F25).

### 2.8 Sampling, integration and refinement policy (master S4)

**Which values may be fixtures.** Only closed-form or exact values: harmonic antiderivatives, polyline quadratics, ledger totals, the engine's closed form (when D01 offers it), and roots refined to 1e-9 rad. Grid values (Simpson's rule, nodes-only extremes) are evidence of convergence and are never fixtures or expected answers.

**Grid refinement.** Simpson's rule with the cell that holds a sign change split at the linear zero agrees with the closed form on the preset to 1.3e-9 at 3600 cells and 9.7e-11 at 7200 (ch:L167, L168; d02:L42, L44), on F2 to 1.6e-9 and 1.0e-10 (d02:L97, L99; ch:L185, L186). Without the split, the energy at the nearest node misses the extreme by at most max|T′| h² / 8 for each extreme and max|T′| h² / 4 for the fluctuation (cell width h): at 7200 cells 1.161e-4 and 2.322e-4 J on the preset, against an actual error of 8.820e-5 J (d02:L125 to L128; 5.5-F4). For straight-line curves a grid that misses the corners errs by 8.274e-4 J at 1001 cells and 8.483e-5 J at 2003 cells; with the corners as nodes the agreement is to rounding (d02:L156, L158, L146; ch:L199 to L201, L204). So segment boundaries are always nodes, and the model never samples a straight-line curve on a uniform grid.

The crossing search for curves that are not straight lines uses cells of 0.1°, that is 3600 per turn of the cycle: the plan's 3600 cells for a one-turn cycle, and as fine on a longer one.

**Plot and export sampling.** The torque and energy curves are sampled at 1° (361 samples over 360°, 721 over 720°, the two ends identical), plus each corner and each crossing as an extra sample so that shading and markers fall exactly; every value is an exact query, not an interpolation. The cursor shows an exact query at its angle. Play moves the cursor over one cycle in 6 s on screen `[New]` with the badge "Slowed"; section change, a hidden tab or unmounting pauses (master U3).

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

Content blocks (`draft/content.md`): `D02-overview`, `D02-scope`, `D02-symbols`.

Application and driving question of 1.3, with the name "the engine rig" defined at first use (a small single-cylinder engine on a test bench, with its cylinder horizontal); the first sentence of the one idea; the refresher (work = torque × angle in radians; 360° = 2π rad; area under a graph; the integrals of sin kθ and cos kθ from 0 to θ, 1.1); the preset curve already drawn, paused, with its load line, the two sides named only as above and below it, and the energy curve left out with the words "hidden until your guess in the Experiment" (plan 6.2 heading 7). The estimated time, the four objectives and the earlier topic are printed once, by the shared page (5.5-F40). The guess is not answered beside the question, in words, figure or objectives; the first experiment tests it (5.5-F39).

### 3.2 Concepts (route `concepts`), in dependency order

Content blocks: `D02-C1` to `D02-C7`, one per row below; the figure briefs are in the blocks that first use them.

| Block | Idea `[Memory]` | Figure | Numbers |
|---|---|---|---|
| C1 | Work is the area under the torque curve, with the angle in radians; a plot of torque against crank angle is called a turning-moment diagram `[Memory]` | FIG1 the preset torque over a turn, area shaded | Preset W = 6283 J (d02:L35); first triangle of F3, 471.2 J (d02:L603) |
| C2 | The mean torque is the work per cycle divided by the cycle angle; a steady load equal to the mean balances the cycle. A two-turn cycle divides by 4π. A two-stroke engine repeats every turn, a four-stroke engine every two turns `[Memory]`. Over a whole turn a sine or cosine term does no work | FIG1 with the mean line | Preset 1000 N·m (d02:L36); a second curve of 2513 J over two turns, 200.0 N·m (d02:L937, L938); quick check 2011 J, 160.0 N·m (d02:L939). Neither repeats item P102 |
| C3 | Above the load line the shaft takes in energy, below it gives energy back: the signed areas between the curve and the line | FIG1 shading, two colours and a hatch | — |
| C4 | The stored energy rises while the torque is above the load and falls while it is below: a high where the curve goes down through the line, a low where it goes up. A touch is not a crossing. A high can be a negative energy. On a straight piece the crossing divides the width in the ratio of the two gaps (2.4.10) | FIG2 the energy curve below the torque plot, on the same angle axis, with markers | Preset highs and lows (d02:L45 to L49); F2's high of −60 J (d02:L104); F9's touch (d02:L252); the crossing rule on its own numbers, 20° (d02:L941) |
| C5 | The fluctuation of energy (also called the swing) is the highest stored energy less the lowest; its coefficient is the fluctuation divided by the work per cycle | FIG2 with the fluctuation bracket | 424.5 J and 0.06756 (d02:L52, L53); quick check 400 J from +350 and −50 J (d02:L942) |
| C6 | Reading a printed diagram: a ledger of signed areas measured from the mean torque line (the load line of a steady load), the running total, and the area scale in joules per mm² with the angle scale in radians | FIG3 the ledger as bars with the running total | F4: totals and 34.907 J per mm² (d02:L164, L167, L934); quick check 200 N·m and 3° per mm, 10.47 J (d02:L944), scales that are not item P106's |
| C7 | When there is no steady fluctuation: the load is not the mean (the speed drifts every cycle), or the torque is steady (nothing swings); and when the coefficient has no value (zero work) | FIG5 the preset against a load it never reaches | F7 (d02:L221), F6 (d02:L213), 140 sin 2θ with no load, 140 J and no coefficient (d02:L962, L963) |

FIG4 is the engine rig beside its torque curve (A003 More, F5), drawn from D01's model once it is built (master Q3). Further figure briefs sit with the problems and items that use a plot or need a diagram: FIG6 (P001, the straight-line diagram), FIG7 (P003, engine and load with the energy below), FIG8 (P102, read from the plot), FIG9 (P104, mark the crossing, with typing the angle as the equivalent of marking) and FIG10 (P108, the stored energy). The worked examples P005, P007 and P009 point to FIG2, FIG3 and FIG5. Every brief has a text alternative that carries its values. In learner text the figures are numbered in order of appearance: Figure 1 is FIG2, 2 is FIG1, 3 is FIG3, 4 is FIG5, 5 is FIG4, and 6 to 10 are FIG6 to FIG10.

### 3.3 Experiment (route `experiment`)

Content blocks: `D02-A001`, `D02-A002`, `D02-A003`.

Plot pair first (plan 6.2 heading 6, master U2): the torque plot with the load line and signed shading above; the energy plot below, same angle axis, with markers at the crossings and a bracket for the fluctuation; four readouts (work per cycle, mean torque, fluctuation of energy, coefficient). Initial state: paused, preset, cursor at 0°, torque 850.000 N·m, E = 0, energy curve hidden until the first prediction, or until the cursor has reached 90° (d02:L57, L45; plan 6.2 heading 7). Three activities (DR7), each with an unmarked prediction first (master L1; no grade on a prediction). The prediction is never required: what answers it appears once the learner has predicted or has done what it is about, and never on entry (5.5-F41).

| ID | Activity | Mode | Instruction | Prediction (unmarked) | Handle and action | Observation sentence | More |
|---|---|---|---|---|---|---|---|
| D02-A001 | Where the energy peaks | Guided | "Move the cursor slowly through the turn and watch the shaded area grow." | "Where in the turn does the shaft hold the most energy: at 45°, at about 81°, or at 90°?" (plan) | The cursor | "The torque is greatest at 45°, 1550 N·m, but the energy is still rising there (+200.0 J). It keeps rising until the curve comes down to the load line at 81.12°: +412.26 J, and it reaches the same value again at 261.1°. The lowest energy is −12.26 J, at 8.884° and again at 188.9°, so the fluctuation is 424.5 J." (d02:L54, L56, L46 to L49, L52) | The table of crossings with high or low; the work per cycle 6283 J and the mean 1000 N·m |
| D02-A002 | Make the swing bigger | Guided | "Change one term at a time and watch the readouts." | "If this term is made larger, will the work per turn change? Will the fluctuation?" (plan) | The two-per-turn and four-per-turn sliders | "The work per turn stays 6283 J whatever you do. The swing grows: 238.9, 424.5 and 617.5 J for a two-per-turn term of 200, 400 and 600 N·m; 400.0, 424.5 and 477.8 J for a four-per-turn term of 0, −150 and −300 N·m." (d02:L63 to L83) | The highest and lowest points move: 76.68° to 83.51° for the high, and half a turn later (d02:L68, L73) |
| D02-A003 | Read it off a diagram | Guided | "These are the areas of a printed diagram, measured from the mean torque line, in mm². Keep a running total, one area at a time." | "After which area will the total be highest?" | A Next button that adds one area to the ledger; then, in the last step, the load control | "The total goes 0, +320, −90, +190, −160, +330 and back to 0. The highest is after the fifth area, the lowest after the fourth, 490 mm² apart. One mm² is 400 × 5 × 0.0174533 = 34.907 J, so the fluctuation is 490 × 34.907 = 17100 J." (d02:L164, L167 to L169, L934, L1011). Then, a required last step (objective O4, 5.5-F30): in Explore, "the mode that shows all the controls", an unmarked prediction, the preset curve against a load of 1600 N·m: "the shaft loses 3770 J every turn, and the fluctuation is not defined" (F7, d02:L221) | Explore: the straight-line curve (F3) and the engine curve (F5, built after D01's model; 192 J per turn, swing 28.15 J) |

Task contract (each activity): starts from its own valid paused preset; one handle changes one thing; the observation sentence appears after the first action (once it may be shown, above) and reads its numbers from the model (no number is typed into the text); Reset this restores the activity's start; the learner may save a written observation with the run (E1). Explore exposes every control of 2.2's control table.

### 3.4 Solved problems (route `solve`)

Content blocks: `D02-P001` to `D02-P011` (kinds `worked` and `practice`, as in the table). The page shows each worked example beside the practice problem of its method: P001 and P002, P003 and P004, P005 and P006, P007 and P008, P009 and P010; P011 has no worked example of its own and stands last (5.5-F42).

One worked and one practice case per objective and per method (master L1; O3 has two methods). Practice cases use new numbers. Hints on request in practice, one at a time (master L2). Angles in degrees in the wording, radians in every area.

| ID | Kind | Objective | Case | Fixture |
|---|---|---|---|---|
| D02-P001 | worked | O1 | Straight-line curve, work and mean | F3 |
| D02-P002 | practice | O1, O2 | Straight-line curve, new corners; the two crossings of the mean line | F11 |
| D02-P011 | practice | O1 | Straight-line curve over two turns | F28 |
| D02-P003 | worked | O2 | Engine and load both vary | F2 |
| D02-P004 | practice | O2 | Formula curve, load at the mean | F12 |
| D02-P005 | worked | O1, O3 | The preset by integration, the work and mean stated first | F1 |
| D02-P006 | practice | O3 | Formula curve by integration | F13 |
| D02-P007 | worked | O3 | Ledger of areas | F4 |
| D02-P008 | practice | O3 | Ledger of areas, new scales | F14 |
| D02-P009 | worked | O4 | A load the engine never reaches | F7 |
| D02-P010 | practice | O4 | A load that is not the mean, with crossings | F15 |

The answers below are given to four significant figures, as the learner sees them; the fixtures hold the full values. Where a step starts from rounded figures a fifth figure is carried so that the step reproduces.

**D02-P001 (worked, O1).** A torque diagram over one turn is made of straight lines through (0°, 0), (60°, 900), (150°, 400), (180°, 0), (240°, −300), (330°, −100) and (360°, 0 N·m). Find the work per turn and the mean torque.
1. Each piece is a triangle or a trapezium. Turn each width into radians first: 60° = 1.0472 rad.
2. The first triangle: ½ × 900 × 1.0472 = 471.24 J (d02:L603).
3. Add the pieces from 60° to 180° (positive) and from 180° to 360° (negative) the same way. The total is W = 1099.56 J, that is 1100 J (d02:L140, L965).
4. Mean torque = 1099.56 / 6.2832 = 175.0 N·m (d02:L141).
Check: with the widths left in degrees the sum is 63000 "N·m·degrees", which is not a work (d02:L604).

**D02-P002 (practice, O1, O2).** Straight lines through (0°, 200), (90°, 1100), (180°, 200), (270°, −300), (360°, 200 N·m). Answer: W = 1885 J, mean 300.0 N·m (d02:L289, L290); the curve goes up through the mean line at 10.00° and down at 170.0° (d02:L292, L968). Hints: (1) each quarter turn is π/2 rad; (2) each piece is a trapezium; (3) divide by 2π = 6.2832 (d02:L611); (4) on a straight piece the crossing divides the width in the ratio of the two gaps. Slips of the crossings: the angles where the torque itself is zero, 324.0° and 216.0° (d02:L970).

**D02-P011 (practice, O1).** A cycle of two turns through (0°, 100), (180°, 1300), (360°, 100), (540°, −500), (720°, 100 N·m). Answer: W = 3142 J, mean 250.0 N·m (d02:L975, L976). Hints: (1) each half turn is 3.1416 rad; (2) each piece is a trapezium; (3) divide by the angle of the whole cycle. Slips: 500.0 N·m (one turn) and 220.0 N·m (average of the corners) (d02:L992).

**D02-P003 (worked, O2).** An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes T_L = 1500 + 180 sin θ N·m. Find where the stored energy has its highs and lows, and the fluctuation.
1. Net torque 450 sin 3θ − 180 sin θ. With sin 3θ = 3 sin θ − 4 sin³ θ it is sin θ (1170 − 1800 sin² θ).
2. Zero where sin θ = 0 (0°, 180°) or sin² θ = 13/20: 53.73°, 126.3°, 233.7°, 306.3° (d02:L94; closed form and search agree, d02:L111 to L116).
3. Integrating each term, E(θ) = 150 (1 − cos 3θ) − 180 (1 − cos θ). At the crossings: 0, +218.5, −278.5, −60.00, −278.5, +218.5 J (d02:L101 to L106).
4. Just after 53.73° the net torque turns negative: a high. Just after 126.3° it turns positive: a low. 180° is a high although its energy is −60 J.
5. Highest +218.5 J at 53.73° (and again at 306.3°), lowest −278.5 J at 126.3° (and again at 233.7°); ΔE = 218.48 + 278.48 = 496.96, that is 497.0 J (d02:L107 to L109, L1032; ch:L188).

**D02-P004 (practice, O2).** T = 800 + 300 sin 2θ + 200 cos θ N·m with a steady load equal to the mean. Find the crossings and say at each whether the energy is at a high or a low. Answer: 90° high (+500.0 J), 199.5° low (−33.33 J), 270° high (+100.0 J), 340.5° low (−33.33 J) (d02:L311, L316 to L320; closed form agrees, d02:L456 to L459). Hints: (1) the mean is 800 N·m (d02:L309); (2) the net torque is 200 cos θ (1 + 3 sin θ); (3) a high is where the net torque goes from positive to negative.

**D02-P005 (worked, O1, O3).** The preset T = 1000 + 400 sin 2θ − 150 cos 4θ N·m, load at the mean. Find the fluctuation of energy and its coefficient, the coefficient to at least three significant figures.
1. Over a whole turn the sine and cosine terms do no work: W = 1000 × 6.2832 = 6283.2 J, mean 1000 N·m (d02:L35, L36), so the net torque is 400 sin 2θ − 150 cos 4θ.
2. With cos 4θ = 1 − 2 sin² 2θ and s = sin 2θ the crossings solve 300 s² + 400 s − 150 = 0: s = 0.3052 (d02:L618), so θ = 8.884° and 81.12°, and the same plus 180° (d02:L619, L620, L38).
3. Integrating each term, E(θ) = 200 (1 − cos 2θ) − 37.5 sin 4θ. E(8.884°) = −12.26 J, E(81.12°) = +412.26 J (d02:L621, L622).
4. ΔE = 412.26 + 12.26 = 424.5 J (d02:L52).
5. C_E = 424.5 / 6283.2 = 0.06756 (d02:L53).
Check: Simpson's rule on 7200 cells gives 424.5 J (d02:L44).

**D02-P006 (practice, O3).** T = 600 + 250 sin θ − 100 cos 2θ N·m, load at the mean. Answer: crossings 18.59° and 161.4°; lowest −17.17 J, highest +517.2 J; ΔE = 534.3 J; C_E = 0.1417, to at least three significant figures (d02:L332, L340 to L343; closed-form crossings agree, d02:L460, L461). Hints: (1) cos 2θ = 1 − 2 sin² θ gives a quadratic in sin θ; (2) E = 250 (1 − cos θ) − 50 sin 2θ; (3) the work per turn is 3770 J (d02:L329, L1010).

**D02-P007 (worked, O3).** A printed torque diagram, with 1 mm = 400 N·m and 1 mm = 5°, has areas between the curve and the mean torque line of +320, −410, +280, −350, +490 and −330 mm² in turn. Find the fluctuation of energy.
1. Running totals: 0, +320, −90, +190, −160, +330, 0 mm² (d02:L164). They close to 0, so the reading is consistent (d02:L165).
2. Highest +330 after the fifth area, lowest −160 after the fourth: 490 mm² apart (d02:L168, L169).
3. One mm² = 400 × 5 × 0.0174533 = 34.907 J (d02:L167, L934).
4. ΔE = 490 × 34.907 = 17104 J, that is 17100 J (d02:L168, L1011).
Check: with the angle scale left in degrees the answer would be 980000, too large by 57.30 (d02:L170).

**D02-P008 (practice, O3).** Areas +180, −260, +410, −150, +90, −270 mm²; 1 mm = 250 N·m, 1 mm = 4°. Answer: totals 0, +180, −80, +330, +180, +270, 0; ΔE = 410 mm² = 7156 J (d02:L468, L472). Hints: (1) start the total at 0; (2) 1 mm² = 17.453 J (d02:L471, L934); (3) the fluctuation is the highest total less the lowest.

**D02-P009 (worked, O4).** The preset engine drives a machine that needs a steady 1600 N·m. Is there a steady fluctuation of energy?
1. The largest engine torque is 1550 N·m at 45° (d02:L54), below the load: the curve never meets the load line, so there are no crossings (d02:L222).
2. Net work per turn = 6283.2 − 10053 = −3770 J (d02:L221; ch:L224).
3. The machine loses that much energy every turn and slows down turn after turn. There is no steady state, so no fluctuation can be given (d02:L223).

**D02-P010 (practice, O4).** "Engine and steady load: is the swing steady?" T = 1200 + 500 sin 2θ N·m against a steady 1300 N·m. Is there a steady fluctuation? Answer: no. The curve crosses the load at 5.768°, 84.23°, 185.8° and 264.2° (d02:L724 names the angles to three decimals), but the net work per turn is −628.3 J, so the machine slows every turn (d02:L350 to L352). Hints: (1) find the mean torque, 1200 N·m (d02:L349); (2) compare it with the load; (3) crossings alone do not make a steady cycle.

### 3.5 Assessment (route `assessment`)

Content blocks: `D02-P101` to `D02-P108` (kind `item`). The manuscript writes hints for each item. Hints are not shown before the first Check of an item; after a wrong Check they are offered one at a time, with retry without penalty (5.5-F28).

Eight items, two per objective (plan 6.2 heading 9 kinds: read from the plot 2, numeric 3, mark the crossing 1, ledger 1, load never met 1). Numbers are new; wording `[New]`.

| ID | Objective | Kind | Wording | Answer | Slip feedback |
|---|---|---|---|---|---|
| D02-P101 | O1 | numeric | "T = 450 + 180 sin θ + 90 cos 2θ N·m over one turn. Find the work per turn and the mean torque." | 2827 J; 450.0 N·m (d02:L357, L358) | 1774 J (d02:L607): "That is half a turn. A cycle here is the whole 360°." |
| D02-P102 | O1 | read from the plot (FIG8) | A straight-line curve over 720°: (0°, 0), (180°, 2200), (360°, 0), (540°, −480), (720°, 0). "What is the mean torque over the cycle?" | 430.0 N·m (d02:L1038) | 860.0 N·m (d02:L1055): "This cycle is two turns. Divide the work by 4π, not 2π." |
| D02-P103 | O2 | numeric | "An engine gives 900 + 240 sin 2θ N·m to a machine that takes 900 + 120 sin θ N·m. At what angle is the stored energy highest, and what is it?" | 75.52° (and 284.5°, equal), +135.0 J (d02:L379, L385, L387, L388, L733) | 180° (d02:L386): "At 180° the curve goes up through the load line: that is the lowest point." |
| D02-P104 | O2 | mark the crossing (FIG9; typing the angle is the equivalent) | Straight lines (0°, 300), (90°, 900), (180°, 300), (270°, 0), (360°, 300), load at the mean. "Mark where the stored energy is highest." | 168.8° (168.75°, d02:L399, L406); the mean is 375 N·m (d02:L397) | 90°: "That is where the torque is greatest. The energy keeps rising until the curve comes down to the load line." |
| D02-P105 | O3 | numeric | "T = 1800 + 600 sin θ − 200 sin 2θ N·m, load at the mean. Find the fluctuation of energy and its coefficient, the coefficient to at least three significant figures." | 1200 J; 0.1061 (d02:L427, L428) | 68750 (d02:L608, L1021): "The angle went in as degrees. Use radians." |
| D02-P106 | O3 | ledger to complete | "Areas between the curve and the mean torque line +240, −380, +310, −120, +150, −200 mm²; 1 mm = 500 N·m, 1 mm = 6°. Complete the running total and find the fluctuation in joules." | Totals 0, +240, −140, +170, +50, +200, 0; 380 mm² = 19900 J (d02:L477, L481, L1022) | 1140000 (d02:L483, L609): "The angle scale must be in radians per mm." |
| D02-P107 | O4 | load never met | "An engine and its load": "T = 800 + 200 sin 2θ N·m drives a machine needing a steady 1100 N·m. What happens, and can a fluctuation of energy be given?" | The curve never meets the load (d02:L436); net work per turn −1885 J (d02:L435, L1024); choice: the machine slows every turn and no ΔE can be given | The choice "the speed repeats and ΔE = 200 J" (the swing if the load were the mean, d02:L1005): "The machine slows down every turn, so there is no steady swing to measure." |
| D02-P108 | O4 | read from the plot (FIG10) | "A torque and no load": the energy curve of T = 300 sin θ N·m, load 0. "The fluctuation is 600 J. What is its coefficient?" | No value: the work per turn is zero (d02:L442, L454, L455) | 0, or 600: "The coefficient is the fluctuation divided by the work per turn, and here the work is zero." |

The table gives one slip per item; the manuscript holds the full list, two or three per numeric field and one per wrong choice.

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numeric answer is right when |answer − expected| ≤ atol + rtol |expected| (master S4) with rtol = 0.005 (plan proposal, FD-5) and atol 0.5 J for energies, 0.05 N·m for torques and 0.0005 for the coefficient `[New]`. Angles use an absolute tolerance of 0.5° with no relative part (5.5-F31). A coefficient item asks for at least three significant figures. In the manuscript's field comments `digits` means significant figures. Printed answers and learner prose use four significant figures; fixtures hold full precision. A typed value is treated as a listed slip when it is not right and |answer − slip| ≤ atol + rtol |slip| (the right-answer test comes first) `[New]`. A "high" or "low" word and the sign of an energy are required where the item asks; a correct size with the wrong sign is wrong, with the slip feedback. An item with two equal answers (P103) accepts either. "No value" items (P107, P108) are answered by a choice, not by a number.

Content blocks (`draft/content.md`): see the line at the head of each of 3.1 to 3.5 and 3.7. The exact answer rule of each field is written there with its expected value and its reference line. D01 5.5-F10 notes that 0.5 % differs from K05's 2 %; every listed slip lies outside its field's tolerance. The nearest of all is P006's 517.2 J (3 % low); the nearest assessment slip is P106's single area, 16230 J (18 % low, d02:L1023).

### 3.7 Recap (route `summary`)

Content blocks: `D02-recap`.

Take-away (draft `[New]`): "Work is the area under the torque curve, with the angle in radians. Where the torque is above the load the shaft stores energy, where it is below it gives it back. The fluctuation is the most stored energy less the least, and it only means something when the cycle balances."

| Formula | Meaning |
|---|---|
| W = ∫₀^Θ T dθ | Work per cycle (θ in radians) |
| T_m = W / Θ | Mean torque; Θ = 2π for one turn, 4π for two |
| E(θ) = ∫₀^θ (T − T_L) dθ | Stored energy since θ = 0 |
| T = T_L, down through the line: high; up through it: low | Crossings |
| ΔE = E_max − E_min | Fluctuation of energy |
| C_E = ΔE / W | Coefficient of fluctuation of energy (only when the work per cycle is positive) |
| 1 mm² = (N·m per mm) × (rad per mm) | Area scale of a printed diagram |

Common mistakes (five in the manuscript): the most energy at the largest torque; degrees in an area (57.30 times too large); a high taken as a positive energy; a fluctuation when the load is not the mean; a coefficient when the work per cycle is zero or negative. Limits of the model: a given curve against angle, one direction of turning, no change of the curve with speed inside the cycle. Four recall prompts `[New]`, one per objective (the manuscript gives no objective codes): the mean of a two-turn cycle; "Why is the energy still rising where the torque is greatest?"; ΔE from a running total; "Why can there be no steady fluctuation when the load is more than the mean torque?" Next: the topic Flywheel sizing and speed, where the fluctuation of energy sizes a flywheel.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Workspace pattern plot-first (U2): stage = the plot pair (torque above, stored energy below, one angle axis); instruction above, observation below in a fixed place; essential controls under the plots (Play, Reset this, the activity's handle, More, Next). Desktop: instruction and prediction above; plots left, readouts right. Mobile: instruction and prediction, plots, readouts, observation, controls, More. Guided shows only the activity's handle; Explore adds the controls of 2.2 in an inspector (WD-1) |
| Visualization policy (U7) | `2d-only`: every quantity is a function of one angle; no spatial model is needed. No 3D dependency or asset. No Plant visit (DD-6) |
| Plot 1 (torque) | Torque (N·m) against crank angle (degrees), 0° to the cycle end, the cycle length printed on the axis (DR5), ticks every 30° (every 60° on 720°). The load line drawn and labelled "load"; areas above shaded one way, below another, with a hatch so the two differ without colour. Corners of a straight-line curve marked. The axis is fixed per activity from the model's extremes over the activity's slider ranges, then printed; this file does not yet compute those extremes (T1) |
| Plot 2 (stored energy) | E (J) against the same angle axis, zero line emphasised, markers at each crossing labelled "high" or "low", a bracket from the lowest to the highest value labelled with ΔE. Equal highs or lows are all marked (WD-4). When the cycle does not balance the curve is drawn with its end offset shown and the bracket removed, with the 2.6 sentence |
| Ledger view (A003, P007, P008, P106) | Bars for the signed areas in turn, the running total as a step line, the scale sentence "1 mm² = … J" with the radian step shown |
| Accessible alternative | The curve's table in More (θ, T, T_L, net torque, E), units in the headers; the crossing table (angle, high or low, E); values at the cursor read out on change; all values reachable by keyboard (plan 7.2) |
| Playback | 2.8 |
| Compare | A002 compares two immutable runs (two term values) with the changed input named (U5) |
| Invalid and recovery | The sentences of 2.6; gaps at invalid quantities (U5); the last valid result stays, marked as the previous one; Reset this restores the activity's start; an imported invalid file is rejected with its sentence |

Shared parts: the plot pair is a reusable part for D03 to D06 (plan 7.2) and waits on a shared plot contract (5.5-F12, D01 5.5-F21).

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D02"; `modelId` `d02-turning-moment-energy`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D-xy-ccw-v1`; `parametersSI` (the `curve` and `load` of 2.2 in SI, angles in radians); `solverConfig` `{ crossingCellsPerTurn: 3600, rootTolRad: 1e-9, balanceRelTol: 1e-9, plotStepDeg: 1 }`; `assumptions` (2.1 row Assumptions); `consumed` (for the `'engine'` kind: D01's modelId, modelVersion and runId, 2.3; for a `'sum'` built by D04, D04's); `runId` (SHA-256 of the canonical snapshot of all of the above, as K02 and D01 propose); the results of 2.5 with each Numeric's status and reason; the learner's prediction and observation text, marked as learner text.

**CSV numerical export** (one row per sample of 2.8, plus crossing rows and the cursor row marked in a `row` column): headers `row,theta_deg,theta_rad,T_N_m,T_load_N_m,net_N_m,E_J,crossing_kind,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); a metadata block of `# key,value` lines first repeats `runId`, `modelVersion`, `conventionId`, the cycle angle, W, T_m, ΔE and C_E with their statuses. A ledger run exports `row,area_index,area_mm2,running_total_mm2,J_per_mm2` instead. A quantity with no value is an empty cell with its status and reason, never 0.

**Print record:** objective, inputs, the plot pair at the cursor, the crossing table, the learner's observation, results, assumptions, conclusion.

**Import:** re-validate and re-solve under the current models (D02, and D01 for the `'engine'` kind); reject unsupported versions, out-of-domain values and imported results or scores (E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Every fixture is independent of the eventual model: its numbers come from the two scripts. Angles in degrees for reading; the model takes radians. The expected values in this table are written at more than four figures on purpose: they are reference data, not learner text. `draft/fixtures.json` holds them as pure data, generated by `reference/d02_reference.py --fixtures`, each expected value with the output line that prints it; a fixture with several cases is stored as F1b-1 to F1b-4 and F10x-1 to F10x-10. The fixture file's tolerance rule, atol + rtol × scale with the natural scale of the quantity, differs in form from master S4's atol + rtol |expected|: it is the model-test rule of this topic, not the learner answer rule of 3.6. The fixtures are written by the reference script itself, so their agreement with its output is by construction.

| ID | Inputs | Expected | Source lines | Purpose |
|---|---|---|---|---|
| D02-F0 | T = 10 + 2 sin θ, one turn, load at the mean | W 62.831853 J (20π); T_m 10; crossings 0°, 180°; E 0 to +4; ΔE 4.000000 J; C_E 0.063662 | d02:L11 to L27; ch:L160, L161 | The starter's hand-check (kept) |
| D02-F1 | The preset, load at the mean | W 6283.185307 J; T_m 1000; crossings 8.884°, 81.116°, 188.884°, 261.116°; E −12.255534, +412.255534 J; ΔE 424.511068 J; C_E 0.067563; largest T 1550 at 45°, E there +200.000 J; T(0) 850 | d02:L35 to L57; ch:L169, L170, L177 | Group A, P005, A001 |
| D02-F1b | Preset terms varied (A002) | ΔE 238.886, 617.500, 400.000, 477.772 J; W 6283.185 J in every row | d02:L63 to L83; ch:L179 to L183 | Group B |
| D02-F2 | 1500 + 450 sin 3θ against 1500 + 180 sin θ | Crossings 0°, 53.729°, 126.271°, 180°, 233.729°, 306.271° (closed form = search); E max +218.475351 J at 53.729°, min −278.475351 J at 126.271°; ΔE 496.950702 J; C_E 0.052728 | d02:L91 to L116; ch:L187, L188 | A varying load; P003 |
| D02-F3 | Straight lines (0,0) (60,900) (150,400) (180,0) (240,−300) (330,−100) (360,0) | W 1099.557429 J; T_m 175; crossings 11.667°, 166.875°; E −17.816903, +1067.241567 J; ΔE 1085.058470 J; C_E 0.986814; grid errors 8.274e-4 J (1001), 8.483e-5 J (2003), rounding with corners as nodes | d02:L140 to L158; ch:L202 to L204 | Segment boundaries; P001 |
| D02-F4 | Ledger +320 −410 +280 −350 +490 −330 mm²; 400 N·m and 5° per mm | Totals 0, +320, −90, +190, −160, +330, 0; 34.906585 J per mm²; ΔE 490 mm² = 17104.227 J; degree slip 980000 | d02:L164 to L170; ch:L207 to L209 | Group C, P007, A003 |
| D02-F4x | F4 with the last area −300 | Leaves +30 mm²; `invalid-input`, `D02.areas-do-not-close` | d02:L172 to L174; ch:L210 | Ledger not closing |
| D02-F5 | The engine rig, gas load per half turn [+1200, −1200] N (driving on both strokes), 100 rad/s | W 192.000000 J = 4 r F; T_m 30.557749; crossings 41.482°, 137.067°, 242.369°, 337.233°; E max +11.415079 J, min −16.737618 J; ΔE 28.152697 J; C_E 0.146629; without the reciprocating mass 27.202814 J (0.141681) | d02:L179 to L193, L771 to L788; ch:L216 to L218 | Engine curve (waits on D01's model) |
| D02-F6 | T = 250 constant | W 1570.796327 J; no crossings; ΔE 0; `D02.no-fluctuation` | d02:L202 to L215; ch:L221 | Steady torque |
| D02-F7 | Preset against a steady 1600 | No crossings; net −3769.911184 J per turn; fluctuation and coefficient `infeasible` | d02:L219 to L224; ch:L223, L224 | Load never met; P009 |
| D02-F8 | The engine rig's inertia torque alone (gas load 0) | W 0; crossings 0°, 75.136°, 180°, 284.864°; ΔE 6.925490 J = ½ m_R v_max², v_max 4.16098 m/s; coefficient `singular` | d02:L226 to L230, L793 to L809; ch:L228 | Zero work (waits on D01's model) |
| D02-F9 | Straight lines (0,1000) (45,1400) (90,1000) (135,1400) (180,1000) (270,600) (360,1000), load at the mean | Crossings 0°, 180° only; touch at 90° (E 314.159 J), not an extremum; ΔE 628.319 J; C_E 0.1 | d02:L238 to L253 | Touch without crossing; vertices on the load line |
| D02-F10 | Straight lines (0,0) (180,1600) (360,0) (540,−400) (720,0), cycle 720° | W 3769.911 J; T_m 300 (slip 600); crossings 33.75°, 326.25°; ΔE 3318.307 J; C_E 0.880208 | d02:L256 to L272 | Two-turn cycle (verification; item P102 used these data until the audit repair) |
| D02-F10x | Refused inputs | Codes of 2.6 for span 0, angles out of order, short of the cycle, not closing, order 1.5 on 360°; a cycle of 101π; a sum with a part of another cycle, with a ledger, or with 13 parts; order 0.5 on 720° accepted | d02:L274 to L280, L875 to L878 | Input validation |
| D02-F11 | Straight lines (0,200) (90,1100) (180,200) (270,−300) (360,200) | W 1884.956 J; T_m 300; crossings 10°, 170°; ΔE 1117.011 J; C_E 0.592593 | d02:L289 to L303 | P002 |
| D02-F12 | 800 + 300 sin 2θ + 200 cos θ, load at the mean | Crossings 90°, 199.471°, 270°, 340.529° (closed form = search); E +500, −33.333, +100, −33.333 J; ΔE 533.333 J; C_E 0.106103 | d02:L308 to L324, L456 to L459 | P004 |
| D02-F13 | 600 + 250 sin θ − 100 cos 2θ, load at the mean | Crossings 18.586°, 161.414°; E −17.172, +517.172 J; ΔE 534.344 J; C_E 0.141739 | d02:L329 to L343, L460, L461 | P006 |
| D02-F14 | Ledger +180 −260 +410 −150 +90 −270; 250 N·m and 4° per mm | Totals 0, +180, −80, +330, +180, +270, 0; 17.453293 J per mm²; ΔE 410 mm² = 7155.850 J | d02:L467 to L474 | P008 |
| D02-F15 | 1200 + 500 sin 2θ against a steady 1300 | Crossings 5.768°, 84.232°, 185.768°, 264.232°; net −628.319 J; `infeasible` | d02:L348 to L352, L724 | Unbalanced with crossings; P010 |
| D02-F16 | 450 + 180 sin θ + 90 cos 2θ | W 2827.433 J; T_m 450; ΔE 396.330 J; C_E 0.140173; half-turn slip 1773.717 J | d02:L357 to L371, L607 | P101 |
| D02-F17 | 900 + 240 sin 2θ against 900 + 120 sin θ | Crossings 0°, 75.522°, 180°, 284.478° (closed form = search); E +135 (two equal highs), −240 J; ΔE 375 J; C_E 0.066315 | d02:L376 to L391, L462 to L465, L733 | P103 |
| D02-F18 | Straight lines (0,300) (90,900) (180,300) (270,0) (360,300), load at the mean | T_m 375; crossings 11.25°, 168.75°; E −7.363, +714.221 J; ΔE 721.585 J; C_E 0.30625 | d02:L396 to L410 | P104 |
| D02-F19 | 1800 + 600 sin θ − 200 sin 2θ, load at the mean | ΔE 1200 J; C_E 0.106103; degree slip 68754.935 J | d02:L415 to L428, L608 | P105 |
| D02-F20 | Ledger +240 −380 +310 −120 +150 −200; 500 N·m and 6° per mm | Totals 0, +240, −140, +170, +50, +200, 0; 52.359878 J per mm²; ΔE 380 mm² = 19896.753 J; degree slip 1140000 | d02:L476 to L483 | P106 |
| D02-F21 | 800 + 200 sin 2θ against a steady 1100 | No crossings; net −1884.956 J; `infeasible` | d02:L433 to L437 | P107 |
| D02-F22 | 300 sin θ, load at the mean (0) | W 0; crossings 0°, 180°; ΔE 600 J; coefficient `singular` | d02:L442 to L455 | P108 |
| D02-F23 | −300 + 200 sin 2θ, load at the mean | W −1884.956 J; T_m −300; crossings 0°, 90°, 180°, 270°; ΔE 200 J; coefficient `unsupported` | d02:L628 to L645, L757 to L761 | Negative work (WD-8) |
| D02-F24 | `'sum'` of two F5 rigs, the second delayed 90° | W 384 J; T_m 61.115498; six crossings; E max +15.184857, min −2.846535 J; ΔE 18.031392 J; C_E 0.046957 | d02:L815 to L834 | Sum of engine curves |
| D02-F25 | `'engine'` over 720°: rig geometry, no reciprocating mass, per half turn [−375, +2750, +13125, +625] N | W 750 J; T_m 59.683104; crossings 365.077°, 530.885°; E −627.641354, +242.248435 J; ΔE 869.889789 J; C_E 1.159853 | d02:L839 to L854 | Engine curve over two turns |
| D02-F26 | `'sum'` of F18's curve and itself delayed 180° | W 4712.389 J; T_m 750; crossings 45°, 135°, 225°, 315°; ΔE 117.810 J; C_E 0.025 | d02:L647 to L665, L762 to L766 | Sum of straight lines; merged corners |
| D02-F27 | A steady 24 N·m engine curve against a load pulse of 400 N·m over 0° to 194.4° of a 3240° cycle | W 1357.168 J; crossings 0° (high) and 194.4° (low), both at jumps; ΔE 1275.737945 J; C_E 0.94; T_L(0) = 400 N·m | d02:L856 to L873 | A long cycle with jumps (WD-10, WD-11) |
| D02-F28 | Straight lines (0,100) (180,1300) (360,100) (540,−500) (720,100), cycle 720° | W 3141.593 J; T_m 250 (slips: by one turn 500, average of the corners 220); crossings 22.5°, 337.5°; ΔE 2886.338 J; C_E 0.91875 | d02:L973 to L995 | P011, a second two-turn case |
| D02-F29 | Straight lines (0,0) (180,2200) (360,0) (540,−480) (720,0), cycle 720° | W 5403.539 J; T_m 430 (slips: by one turn 860, average of the corners 344); crossings 35.182°, 324.818°; ΔE 4473.771 J; C_E 0.827933 | d02:L1035 to L1060 | P102 |

Model tests compare at rtol 1e-9 on the natural scale (the work, or the fluctuation), crossings at 1e-9 rad (plan 6.2 heading 8), the engine fixtures included.

### 5.2 Reference execution, properties and browser scenarios

**Executed (22 December 2026, Python 3.11, `py -3.11 -B`):** `reference/d02_reference.py --write` then `--check`: "output file identical", exit 0; two `--write` runs give byte-identical files. Every quantity by two routes written separately in the script: closed forms (harmonic antiderivatives, exact segment quadratics, ledger totals, the engine's energy as gas load × piston travel less ½ m_R v²) against Simpson's rule with the crossing cell split, a direct search of the energy for its extremes (no crossings used), the largest run of neighbouring areas, closed-form crossings where the algebra allows (F2, F12, F13, F17), and for the engine a torque computed from the angle form of the forces. No route pair differs beyond its tolerance (d02:L598); the largest disagreement for each quantity is listed (d02:L580 to L596). 82 of 82 chapter values cited print the same digits (d02:L570); three notes on chapter wording are not discrepancies (d02:L572 to L575; 5.4).

**Executed (24 December 2026, Phase B, Python 3.11):** `reference/d02_reference.py --write --fixtures`, then `--check`: "output file identical", exit 0; section 13 (crossing kinds, breakpoints, status; the engine, sum, negative-work and long-cycle fixtures, d02:L625 to L878) and section 14 (values the manuscript quotes) appended; lines 1 to 622 of revision 0.2 unchanged. New routes: the engine's work half turn by half turn against Simpson's rule on the force-route torque (F5, F8, F24, F25), and merged corners against Simpson's rule on the two parts (F26). F24 gives the values D04 computes for two rigs (18.031392 J, 0.046957) and F25 those D05 computes for its steady-load preset (869.889789 J).

**Executed (24 December 2026, audit repair of revision 0.3, Python 3.11):** `reference/d02_reference.py --write --fixtures`, `--check` ("output file identical", exit 0) and a second `--fixtures` run giving a byte-identical file. Section 15 appended (the values of the repaired lesson, the cases D02-F28 and F29, status lines for the ledger fixtures, d02:L930 to the end). Three lines changed in place with no line moved: L56 now evaluates the energy at exactly 45° (+200 J), L455 adds the word "singular" and the label of L255 no longer names P102. In the fixtures: rounding noise in F8 and in the F27 inputs stored as exact values; `joulesPerMm2` given the unit J/mm2 and the area numbers the unit 1; every status leaf now cites a line that prints its status.

**Executed (24 December 2026, runtime wave 1):** `tests/model.test.ts` run alone with vitest: 63 tests passed. It reads `draft/fixtures.json` in place and checks all 45 fixtures (statuses, codes, values and status leaves) within each fixture's own tolerance, the property tests below, the two-crossings case of 5.5-F7, and the input rules no fixture covers. No fixture, reference output or tolerance was changed. ESLint on the two files and `tsc --noEmit` over the project: clean (the catalogue files were generated before the new files existed; D01 5.5-F38 applies here too).

**Not executed at that date:** any content, browser, accessibility or export test (none existed); the whole unit suite, `npm ci`, `npm test` and builds (not run, by instruction). No independent review of the script or the model (FD-14).

**Property tests (for T2):** breakpoints ascend, begin at 0, end at Θ and hold every crossing; a sum with all delays 0 of n equal parts has n times the work and fluctuation of one; W = T_m Θ; E(0) = 0 and E(Θ) = W − W_L; for a balanced cycle E_max ≥ 0 ≥ E_min; ΔE unchanged by adding a constant to both curves; ΔE and W scale with the torque; adding a pure harmonic of whole periods leaves W unchanged (A002); the ledger's ΔE equals the largest |sum| of a run of neighbouring areas; a polyline sampled with its corners as nodes reproduces the exact energy; reversing the cycle's start by a whole number of periods leaves ΔE unchanged; crossings alternate high and low.

**Plot axes:** the Experiment takes the axes of 4 from the model's extremes over the slider ranges of each guided activity (`view.ts`; 5.5-F36). The two-crossings case and its rule (5.5-F7) are now in `tests/model.test.ts` and 2.4.15; it is checked against closed-form angles, not by a reference fixture.

**Browser scenarios (for T2):** the initial paused preset of 3.3; A001 to A003 with their observations; a load above the largest torque shows the 2.6 sentence and removes the bracket; typed invalid curves show their 2.6 sentences and keep the previous result; export JSON and CSV and re-import; hidden tab pauses Play; mobile order; reduced motion; keyboard reach of every crossing value.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Concepts | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| O1 | C1, C2 | A001 | P001, P002, P011, P005 | P101, P102 | F0, F1, F3, F6, F10, F11, F16, F27, F28, F29 |
| O2 | C3, C4 | A001, A002 | P003, P004, P002 | P103, P104 | F1, F2, F9, F11, F12, F17, F18, F26 |
| O3 | C5, C6 | A001 to A003 | P005 to P008 | P105, P106 | F0, F1, F1b, F3, F4, F5, F13, F14, F19, F20, F24, F25 |
| O4 | C7 | A003 (last step) | P009, P010 | P107, P108 | F4x, F6, F7, F8, F15, F21, F22, F23 |

### 5.4 Source answer discrepancies and rights

No source answers exist (1.4). Repository values: every chapter value cited agrees to its printed digits (d02:L570). Three notes on wording (d02:L572 to L575): (a) the chapter's grid bound "without the in-cell triangle" (ch:L162, L171, L189) is max|T′| h² / 4, the bound on the fluctuation, while plan 6.2 writes h² / 8, the bound on one extreme (5.5-F4); (b) the chapter names the ledger's extremes "crossing 6" and "crossing 5" (ch:L208), counting the start as crossing 1; this file says "after the fifth area" and "after the fourth" (5.5-F5); (c) the chapter reports the first of two equal highs and lows (ch:L170), as WD-4 does. Rights: all numbers newly authored; no figure or text from outside the repository.

### 5.5 Findings

Rows that say "open" need the owner, the plan's author or a shared contract. Revision 0.3 settled the others on the owner's instruction of 24 December 2026; that is not a scope review.

| ID | Finding | Affects |
|---|---|---|
| 5.5-F1 | The D01 to D06 plan gives D02 Guided and Explore controls (plan 6.2 heading 5); the D07 to D12 part uses one mode (D01 5.5-F1). No chapter SSOT chooses one rule for the family | WD-1 (open); 2.2, 3.3, 4 |
| 5.5-F2 | **Settled (revision 0.3).** F5 needs a gas load that drives on both strokes (ch:L211). D01 0.3 accepts a load steady on each half turn and says the consumer writes a reversing load as a list (D01 5.5-F23, F26); D02 passes [+1200, −1200] N as the input of F5 and builds no schedule | 2.2, 2.3; F5 |
| 5.5-F3 | **Settled (revision 0.3).** D02 must not restate D01's physics to integrate the engine curve (master P2, DR2). D01 0.3 offers `d01WorkBetween` (D01 5.5-F24); D02 consumes it, WD-2 is withdrawn and the engine fixtures are exact | 2.1, 2.3, 2.4.12 |
| 5.5-F4 | Plan 6.2 heading 8 gives the error bound max\|T′\| h² / 8; the chapter prints max\|T′\| h² / 4 (ch:L162, L171, L189). Both are right for different things: per extreme and for the fluctuation (d02:L121 to L132). The plan should say which | 2.8 |
| 5.5-F5 | The chapter counts the ledger's start as crossing 1 (ch:L208). A learner reading "crossing 6" for six areas may miscount; the learner wording should name areas | 3.3 A003, P007 |
| 5.5-F6 | The preset has two equal highs and two equal lows (d02:L46 to L49). `D02Run` has one `energyMax` and one `energyMin`; which one is reported is not stated | WD-4; 2.5 |
| 5.5-F7 | **Closed in the draft model (runtime wave 1; 2.4.15, 5.5-F34).** A model test with closed-form crossings 2 × 10⁻⁵ to 2 × 10⁻⁴ rad apart inside one cell finds both. Was: Plan 6.2 heading 8 notes that a pair of crossings inside one cell is missed, but sets no rule or fixture. The model needs a cell-splitting rule with a bound and a fixture at T1. Harmonic orders are not limited, so an order above 1800 per turn would be under-sampled by any 0.1° grid | 2.4.12, 5.2 |
| 5.5-F8 | FD-7 (ledger closure tolerance) is open; the script uses 0.5 mm² per area `[New]` (d02:L165, L173) | WD-6; 2.6 |
| 5.5-F9 | The `'areas'` kind has no mean torque or cycle angle, so work, mean and coefficient cannot come from a ledger; `D02Run` makes `workPerCycleJ` and `meanTorqueNm` plain numbers | WD-7; 2.2, 2.5 |
| 5.5-F10 | The plan says nothing of the end of a straight-line cycle: whether T(Θ) must equal T(0), or a mismatch is a jump at the cycle boundary | WD-5; 2.2, 2.6 |
| 5.5-F11 | **Settled (revision 0.3, with 5.5-F23).** C_E = ΔE / W has no meaning for a balanced cycle with W < 0: the coefficient is `unsupported` (WD-8) | 2.4.8, 2.6 |
| 5.5-F12 | **Open.** Plan 7.2 makes D02 the first builder of the torque and energy plot pair reused by D03 to D06. As a common presentation contract it belongs in `src/shared` (AGENTS rule 4), and no shared plot contract exists (D01 5.5-F21). Its consumers ask it to cover: 360°, 720° and 3240° axes, a narrow pulse (D06 5.5-F11) and up to 12 thin part curves (D04 5.5-F13). Not decided here: it is not a D02-owned contract | 4; a shared-contract review before T2 |
| 5.5-F13 | The harmonic kind of the plan accepts any `order`; an order that does not repeat over the cycle makes the curve's end differ from its start (d02:L279, L280) | 2.2, 2.6 |
| 5.5-F14 | The starter writes "ΔE=∫(T−Tload)dθ" for the running energy; the plan keeps E(θ) for the running energy and ΔE for the fluctuation (plan 10); FD-13 lists E, ΔE and C_E | 2.4, 3.7 |
| 5.5-F15 | **Settled (revision 0.3, with 5.5-F21 and F25).** Plan 6.3 has D03 integrate the cycle time "by Simpson's rule on D02's grid", but `D02Run` declares no grid. D02 gives `breakpointsRad` and exact queries; D03 builds its own grid | 2.7, 2.8 |
| 5.5-F16 | The plan's state "both terms zero" is the preset at T = 1000 N·m, but its fixture F6 is T = 250 N·m. Both are steady; the Experiment's own case is now printed (d02:L616, L617) | 2.6 |
| 5.5-F17 | The plan lists 10 fixtures; the objectives, solved problems, assessment and consumers need 21 more (F1b, F9 to F27 and F10x; revision 0.2 miscounted them as 23). Their numbers are new and unreviewed | 5.1; FD-14 |
| 5.5-F18 | **Settled (revision 0.3).** D01 revision 0.2 cited D05's 720° schedule as plan 6.5; D01 0.3 corrected it to 6.4 (D01 5.5-F27) | — |
| 5.5-F19 | **Adopted (revision 0.3).** D05 5.5-F3 (WD-8): D02 accepts an engine curve over 4π built from a four-value half-turn load. The `'engine'` kind takes D01's own cycle angle | 2.2; F25 |
| 5.5-F20 | **Adopted (revision 0.3).** D04 candidate edge E-a (D04 5.5-F3): D02 integrates a `'sum'` of engine parts, each from D01's work between −delay and θ − delay | 2.2, 2.4.12; F24 |
| 5.5-F21 | **Adopted (revision 0.3).** D03 5.5-F2 (candidate edge; D03 5.5-F6): `D02Run` declares `breakpointsRad[]`, the corners and crossings in angle order, extended here with half-turn load steps and with 0 and Θ | 2.4.14, 2.5, 2.7; F0 to F27 |
| 5.5-F22 | **Adopted (revision 0.3).** D06 5.5-F1 (and D03 5.5-F12): one bound on the cycle angle for every curve kind, 0 < Θ ≤ 100π (50 flywheel turns, the whole of D06's range), in place of 8π for harmonics and no stated bound for straight lines; the harmonic bound is lifted with it and the crossing cells stay 0.1° | 2.1, 2.2, 2.6, 2.8; F27, F10x |
| 5.5-F23 | **Adopted (revision 0.3).** D05 5.5-F4 (and D02's own F11): a rule for the coefficient when the work per cycle is negative. D05's WD-5 sentence may stand | 2.4.8, 2.6; F23 |
| 5.5-F24 | **Adopted (revision 0.3).** D04 5.5-F10: who merges the corners of a straight-line sum or rotates harmonic coefficients. D04 builds the parts and delays; D02 evaluates and integrates them, by either method | 2.2, 2.3 |
| 5.5-F25 | **Refused (revision 0.3).** A sampling grid declared by D02 for D03's cycle time (plan 6.3, "on D02's grid"). D02's outputs are exact queries and roots; a grid belongs to the model that integrates numerically, and `breakpointsRad` gives it the nodes it needs | 2.7, 2.8 |
| 5.5-F26 | **Corrected (revision 0.3).** Revision 0.2 gave the crossings of F15 as 5.769° and 185.769° and those of F17 and P103 as 75.523° and 284.477°; to three decimals they are 5.768°, 185.768°, 75.522° and 284.478° (d02:L724, L733) | 3.4, 3.5, 5.1 |
| 5.5-F27 | **Corrected (revision 0.3).** The reference script reported a straight-line curve that does not start at 0 with a code of its own that 2.6 does not list; it now gives `D02.curve-does-not-span-the-cycle`, as 2.6 says. No printed line changed | 2.6 |
| 5.5-F28 | **Reconciled with the master (audit repair), for the owner to see.** Revision 0.3 said the item hints are shown only in the review after submit. The master's L1 (Assessment row) asks for actionable hints and retry without penalty, and a topic SSOT may narrow the master but not contradict it (P2). The sentence of 3.5 is now: "Hints are not shown before the first Check of an item; after a wrong Check they are offered one at a time, with retry without penalty". Each item's hint line in the manuscript is marked so | 3.5 |
| 5.5-F29 | **For the owner.** The Overview prints the unmeasured 45 minutes of 1.1 because master L1 asks for an estimated effort. The master elsewhere shows only an approved duration (U2, the title bar), so the owner may still remove the line | 1.1, 3.1 |
| 5.5-F30 | **Audit repair.** O4 had activity only in an optional "More" line. It is now the last step of A003 (a second handle, the load, after the ledger). DR7 keeps three activities | 3.3, 5.3 |
| 5.5-F31 | **Audit repair.** A relative tolerance on an angle accepted ±0.43° at 75.5° and ±1.47° at 284.5°. Angles now take an absolute 0.5° `[New]` | 3.6 |
| 5.5-F32 | **Audit repair.** P102 asked for the mean torque 300 N·m, which is also the answer of the practice problem P002, solved just before. P102 has new data (F29: work 5404 J, mean 430.0 N·m; slips 860.0 and 344.0 N·m), none of them printed elsewhere in the manuscript. F10 stays as a verification case | 3.5, 5.1 |
| 5.5-F33 | **Runtime wave 1.** 2.6 named no code for an entry the model does not take, for a curve or load of no known kind, or for a query of a ledger run. Added `[New]`: `D02.unknown-field`, `D02.kind-unknown`, `D02.no-curve`. A missing entry is `D02.not-finite`; a bad entry of an engine curve carries D01's own code | 2.6; faculty or owner |
| 5.5-F34 | **Runtime wave 1.** A harmonic order had no limit, so no search could be bounded (5.5-F7). The model accepts at most 360 waves a turn `[New]`, ten cells to a wave; the lesson's highest is 4 | 2.2, 2.4.15; owner |
| 5.5-F35 | **Runtime wave 2, provisional, for the owner.** The written sections hold numbers that no fixture had (slip answers, piece areas, quoted values). The reference script appends them to the fixtures as the block `written` (82 entries); no earlier value changed. Every number of `content.ts` and `lesson.ts` comes from the model and is checked against the fixtures; the manuscript needed no correction. The answers of the ledger problems P007 and P106 print as 17104 J and 19897 J in the answer field, where the manuscript rounds to 17100 J and 19900 J; both are accepted | 3.4 to 3.6 |
| 5.5-F36 | **Runtime wave 2, provisional.** In Figure 4 the later turns repeat the first, each shifted by the net work of one cycle. The plot axes of a guided activity are fixed from the extreme positions of its sliders, so they hold still while a slider moves. The observation of A001 reads the torque at 45°, the angle named in the prediction. Typed values in Explore are limited to the ranges of the controls | 3.3, 4 |
| 5.5-F37 | **Runtime wave 2, provisional.** Figure captions keep the manuscript's numbers ("Figure 1" to "Figure 10"). The shared lesson structure has no field for the next topic, so the Recap's "Next topic" sentence follows the limits | 3.1, 3.7 |
| 5.5-F38 | **Lesson screens (stage B), provisional, for the owner.** The shared plot draws the diagrams as far as it can: the part below a level is hatched by a topic style; the bracket of the fluctuation is two labelled level lines with its value under the plot; where the words "high" and "low" would meet they are written H and L; a load that changes with angle is shown as two curves with a third plot of torque less load; the ledger bars are unlabelled, with a table of the areas beside them. Figure 4 draws the stored energy over two turns. Worked example 3 shows Figure 1 with the crossings. Of 4.1, the export, import, print record and saved written observation are not built | 3.3, 4, 4.1 |
| 5.5-F39 | **Audit repair of the screens.** The Overview answered its guess by implication. It now prints the first sentence of the one idea only, says of the speed only that it changes, names the two areas of its figure "above the load" and "below the load", and O2 is worded without the crossing. Concepts C3 to C5 teach what was taken out | 1.2, 1.3, 3.1 |
| 5.5-F40 | **Audit repair of the screens.** The Overview printed the estimated time, the objectives and the earlier topic twice. Its own copies are gone; the radian and area refresher and the integrals of waves stay, since the shared page prints neither | 3.1 |
| 5.5-F41 | **Audit repair of the screens, provisional.** The guess stays optional. What answers it waits until the learner has guessed or has done what it is about: in A001 the cursor at 90° or beyond (the energy plot, the stored energy, the crossing lines, the words for what the energy does above and below the load, the tables, the reasons); in A002 a changed term (the sentence, the further line, the reasons); in A003 all six areas. The sentence about what is seen still waits for the first action. The guess and instruction of the last step of A003 go into Explore with the learner | 3.3, 4 |
| 5.5-F42 | **Audit repair of the screens.** The shared Solved page shows a practice problem only beside a worked example, so the sixth was never shown. The topic lays out that page itself, with the shared cards: the practice problems are numbered in the order of the worked examples of their methods, and the two-turn problem stands last with a line saying so. The problem titles of the manuscript are not shown by the shared card, which prints "Worked example N" and "Practice N" | 3.4 |
| 5.5-F43 | **Audit repair of the screens.** Screens and manuscript print Tₘ, Eₘₐₓ and Eₘᵢₙ. T_L, C_E, k_T and k_θ keep the underscore: Unicode has no subscript L, E, T or θ, and the shared pages print plain text | 2.1, 3.7 |
| 5.5-F44 | **Recorded, not changed.** The Experiment prints four significant figures (+412.3 J in A001, 17104 J in A003) where the manuscript and 3.3 write +412.26 J and 17100 J: roundings of the same fixture values | 3.3 |
| 5.5-F45 | **Recorded, not changed.** Answers and the values of the examples come from the model. Some lines of displayed working are arithmetic in `content.ts` and `lesson.ts` (such as 3 × 450 − 180, a load times 2π, a difference of two energies, the wrong options of the quick checks); `tests/content.test.ts` compares every printed number with the fixtures. This narrows what 5.5-F35 says | 3.4 to 3.6 |
| 5.5-F46 | **Audit repair of the screens.** Tables of the values at the crossings stand closed under the stored-energy plots of Figure 1 with the crossings, Figure 1 with the bracket and Figure 7. The other written plots have their values in the givens, the text or the caption | 4 |
| 5.5-F47 | **Phone order, looked at on 390 and 320 px screens.** In the order of 4, Play, Reset this and Compare stood after the readouts and the observation, several screens below the plots that Play moves, and in Explore the engine drawing stood far below the crank angle that turns it. Below 800 px Play, Reset this and Compare now stand directly under the plots and the activity’s handle, before the readouts; in Explore the crank angle, Play and the engine drawing come first under the plots, before the other controls; the two plots of the Experiment are lower (200 px, not 230 px); Next stays at the end. The order of the page changes with them, so a keyboard and a screen reader follow the same order. From 800 px nothing moved. This departs from 4, which puts the controls after the readouts and what is seen, on a phone; the guess stays above the plots | 3.3, 4 |
| 5.5-F48 | **Built from 1.3 and 4, which the screens lacked.** The ledger view of 4 was missing on P008 and P106. Both now have the bars of the areas given, a running-total table that the learner fills in (1.3), a step line of what has been typed, and the scales with the step into radians. Nothing of the model is shown there: its running totals are what P106 is marked on and what P008 is worked from, and the joules in one mm² are a hint that 3.5 holds back until a check, so the scale sentence stops before the product. The table is not marked and is kept for the visit only. Figure 3 (C6 and P007) now writes out the whole scale sentence | 1.3, 3.4, 3.5, 4 |
| 5.5-F49 | **A limit of the shared plot, for its owner.** It leaves 7.4 px for each character of a vertical tick label. Firefox sets these figures at about 8.8 px, so “−7500” of Figure 4 left its drawing at every width. The topic sets its vertical tick labels at 12 px; a label longer than six characters would need the shared plot to measure its text | 4 |
| 5.5-F50 | The engine drawing cut off the name of the crank pin near 90° on a 320 px screen. The drawing now has more room above and below the crank circle | 4 |

## 6. Implementation and readiness

**Runtime wave 1 (24 December 2026):** draft-labelled, preview-only build on the owner's instruction "now start the runtime implementation for these topics", as the coordinator reads it. `model.ts` and `tests/model.test.ts` exist. It approves nothing and qualifies nothing; T0 and every readiness gate stay BLOCKED. `topic.ts` (draft) lists D01 in `modelDependencies`; `Lab.tsx` was then a placeholder, and the topic was in no build. The search synonyms in `topic.ts` are `[New]` (1.1 and 1.2 list none). The manifest writes the objectives O1 to O4 as LO1 to LO4, the only IDs the catalogue schema accepts.

**Runtime wave 2 and the audit repair of the screens:** the lesson screens exist as a preview-only draft: `lesson.ts` and `content.ts` (section 3, from `draft/content.md`), `view.ts`, `run.ts`, the real `Lab.tsx`, the Experiment, the figures and plots (drawn in code; `assets/` holds no figure file) and the topic's model, run, view, content, screen and browser tests. No Plant visit. The `tests/reference.json` of the plan was not made: the tests read `draft/fixtures.json` in place. The topic stays `draft` and is admitted to no published build.

**29 December 2026:** the phone order, the running-total table of P008 and P106, the scale line of Figure 3 and two drawing faults (5.5-F47 to F50). The manuscript gained only the sentences those screens show. No model equation, fixture, expected value or tolerance changed.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. Numbers computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FD-14) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, X-3, FD-1); FD-5, FD-7, FD-13; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The topic's own model, run, view, content and screen tests pass against the independent fixtures when run alone; the whole unit suite was not run, and no independent reviewer has read the model or the screens |
| Integrated browser/UX/accessibility | BLOCKED | The topic's browser tests were run in Chromium, Firefox and WebKit, and the shared accessibility and no-internal-ID sweeps in Chromium, on a temporary local preview admission; no independent review, no owner look |
| Performance/security/export | BLOCKED | No performance or security check; the export contract of 4.1 is neither built (5.5-F38) nor reviewed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions; T2 also waits on DD-8, on D01's draft and model and on 5.5-F12 |
| Phase B drafting | DRAFTED (not a gate) | Phase B (draft/content.md, draft/fixtures.json) drafted on the owner's instruction of 24 December 2026, 'resume the task and finish fully'; not a scope review, source check or faculty approval; T0 and every gate remain BLOCKED. Checks run: reference `--check` identical; answers and slip values 61 of 61 found in the reference output; solution-step numbers 302 of 302 found; 43 fixtures with 633 values, each on its line (one, the ΔE of F8, differs only in the fifteenth significant digit). Audit repair of 0.3 (same day, after an independent audit of the manuscript): reference `--check` identical; 45 fixtures with 679 values and 24 status leaves; answers and slip values 69 of 69 found; solution-step numbers 377 of 377 found; 68 displayed calculations recomputed from the printed figures (three pattern matches were equations set to zero, not calculations); 34 numeric fields accept their printed answer and reject their 35 listed slips |

Record of revision 0.2: baseline `8a9f556`, branch `claude/content-d02` cut from the D01 draft head `49fb05b`, master revision 0.11. Revision 0.3 and Phase B: branch `claude/phase-b-engine`, after the D01 Phase B commit `66dd0ec`. No reviewer, lock, CI run, artifact or URL exists for D02.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions DD-1 to DD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| DD-1 Chapter placement | Keep `chapters/CH06-dynamics/`; decide the split later | Header, 1.1 | Change the path in the header and 1.1 |
| DD-2 Queue and teaching order | Follow the master queue (D02 after D01); teaching order D01, D02, D03, D05, D04, D06 | 1.3 Transfer, 3.7 Next | Change the next-topic link |
| DD-3 Speed-free exports; rest | Not used by D02's own kinds; the `'engine'` kind takes D01's run as D01 defines it | 2.3 | — |
| DD-4 Limits | Keep every engine case inside the M04 limits | F5, F8 | Add engine cases |
| DD-5 Clockwise | Refuse | 1.2, 2.1 | Add a mirrored convention and its fixtures |
| DD-6 Plant visit | None now | 4, 6 | Add a station section |
| DD-7 Failure value | A failed quantity inside a `valid` run; the coefficient `singular` at zero work, fluctuation `infeasible` when unbalanced, as the plan proposes | 2.1, 2.6, F7, F8, F15, F21, F22 | Rename the statuses in 2.6 and the fixtures |
| DD-8 Build waits for the K run contract | Yes for T2; T1 need not wait | 6 | — |
| DD-9 Private prototype | Ignore until supplied | — | Review under master L4 |
| DD-10 Force arrow kind | Owner and design review; D02 draws no force arrows | — | — |
| DD-11 Chapter SSOT | After faculty have seen the plan's sections 3 and 4 | Header | Move shared rules to a chapter SSOT |
| DD-12 Five-student test | Applies | 1.1 Duration | Remove the measured-duration line |
| WD-1 Modes `[New]`, **open** | Guided and Explore (master default; plan 6.2) rather than the D07 to D12 part's one mode (5.5-F1). Kept open: to be settled for the whole family, not by this file | 2.2 Controls, 3.3, 4 | Rewrite 3.3 for one mode with an optional unmarked guess; drop the Mode column |
| WD-2 Engine energy (withdrawn, revision 0.3) | Was: integrate D01's torque by Simpson's rule until D01 offered the work between two angles. D01 0.3 offers it (5.5-F3) | — | — |
| WD-3 Balance tolerance `[New]` | Balanced when \|E(Θ)\| ≤ 1e-9 × max(\|W\|, 1 J) | 2.2, 2.6 | Change the tolerance and the fixtures near it |
| WD-4 Equal extremes `[New]` | Report the first in angle order; mark all on the plot | 2.4.6, 2.5, 4 | Report a list |
| WD-5 Closing curves `[New]` | A straight-line curve must end at its start torque; a harmonic order must repeat over the cycle | 2.2, 2.6, F10x | Accept a mismatch as a jump at the cycle boundary; accept any order on a non-repeating cycle |
| WD-6 Ledger closure `[New]` | 0.5 mm² per area until FD-7 is answered | 2.6, F4x | Change the tolerance |
| WD-7 Ledger without a mean `[New]` | Work, mean and coefficient `unsupported` unless `meanTorqueNm` and `cycleSpanRad` are given | 2.1, 2.2, 2.5 | Drop the optional fields and leave the three out of a ledger run |
| WD-8 Coefficient at negative work `[New]` | No value (`unsupported`) when the work per cycle is below zero; the fluctuation stays (5.5-F23) | 2.1, 2.4.8, 2.6, F23 | Define a ratio with the size of the work |
| WD-9 Delays in a sum `[New]` | Any finite delay is accepted and reduced modulo the cycle; D04 may restrict its own inputs | 2.2 | Refuse a delay outside 0 ≤ d < Θ |
| WD-10 One cycle bound `[New]` | 0 < Θ ≤ 100π for every kind (50 turns, D06's largest) | 2.1, 2.2, 2.6, F27, F10x | Change the bound and F10x |
| WD-11 Value at a jump `[New]` | The torque just after the jump, as D01 takes the half turn that begins at a stop; energies are not affected | 2.2, 2.5, F27 | Take the value before |

Faculty items the file relies on with the plan's proposal: FD-5 (0.5 %), FD-7 (ledger closure, WD-6), FD-9 (the coefficient of fluctuation of speed stays in D03), FD-10 (four-stroke cycles stay in D05), FD-13 (symbols T, T_L, T_m, E, ΔE, C_E), FD-14 (independent review). Proposals of this file that are not plan decisions and await faculty or the owner: the new codes, limits and sentences (2.2, 2.6); the crossing kinds and breakpoint outputs (2.5); WD-8 to WD-11; the playback rate and plot rules (2.8, 4); the CSV columns (4.1); fixtures F1b and F9 to F27 and F10x (5.1); the assessment items and wording (3.5); the atol values, the angle tolerance and the slip-matching rule (3.6). Statements the audit repair added that need faculty review: a two-stroke engine repeats every turn and a four-stroke engine every two turns (C2); the name "turning-moment diagram" (C1).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 0.1 section 6.2, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (signed work, mean torque, stored energy, cycle extremes; prerequisite D01; "periodic imbalance explicit; refine extrema/segment joins", now DR9, 2.4.12 and 2.8) and its hand-check as fixture D02-F0. Added: `reference/d02_reference.py` and its output.

**Revision 0.3 (24 December 2026):** reconciliation of Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval). Requests searched in D01, D03 to D06, D09, D11 and the chapter plans. **Adopted:** D01 0.3's half-turn gas load and work between two angles, so F5's load is D02's input list and the engine energy is exact (5.5-F2, F3; WD-2 withdrawn); an engine curve over 720° (D05 5.5-F3; 5.5-F19); a sum of engine curves (D04 E-a; 5.5-F20); `breakpointsRad[]` (D03 5.5-F2; 5.5-F21); one bound on the cycle angle, 100π (D06 5.5-F1, D03 5.5-F12; 5.5-F22); the coefficient `unsupported` at negative work (D05 5.5-F4; 5.5-F23); the split of a sum between D04 and D02 (D04 5.5-F10; 5.5-F24). **Also stated:** the sum's parts and delays, two new codes (`D02.part-span-differs`, `D02.part-kind-not-allowed`), the polyline's declared cycle angle, the value at a jump, the range of a query, crossing cells of 0.1° on any cycle length. **Refused:** a sampling grid declared by D02 (5.5-F25); the shared plot contract is left open (5.5-F12). **Corrected:** four crossing angles in the third decimal (5.5-F26); a code in the reference script (5.5-F27); the fixture count (5.5-F17); D01's plan-section note closed (5.5-F18). Reference: section 13 and fixtures F23 to F27 and F10x-7 to 10 added; `--fixtures` mode.

**Revision 0.3, audit repair (24 December 2026):** repair of the Phase B manuscript, this file, the reference output and the fixtures after an independent audit of D01 to D03 (the revision number is kept). C2, C6 and C7 take new example numbers so that items P102, P106 and P108 are not repeats; the crossing rule on a straight piece and the integrals of sin kθ and cos kθ are taught; P002 gains the two crossings and P011 (two turns, F28) is added; P102 takes new data (F29); O4 is practised in a step of A003; figure briefs with text alternatives FIG6 to FIG10; four significant figures in learner text; angle tolerance 0.5° absolute; hints and estimated time as 5.5-F28, F29; one name, "the engine rig"; topic titles instead of codes in learner text.

**Audit repair of the screens (runtime wave 2):** after an audit of the lesson screens: the Overview no longer answers its guess or repeats what the shared page prints (5.5-F39, F40); the guess is optional and what answers it waits for a guess or the action (5.5-F41); the sixth practice problem is shown (5.5-F42); the right options of the quick checks and two typed ordinals come from the model; subscripts, tables, the phone layout and touch scrolling repaired (5.5-F43, F46). No model change, no fixture or tolerance change.

**Revision 0.3, screen repair (29 December 2026):** the order of the Experiment on a phone, the running-total table of P008 and P106, the scale line of Figure 3, the tick labels and the engine drawing (5.5-F47 to F50). Revision number unchanged; nothing is approved.
