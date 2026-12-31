# D03 — Flywheel sizing and speed

Revision 0.3 | 24 December 2026, screens repaired 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`, reconciled in Phase B with the requests of the other D specifications; not reviewed, not approved; a draft, preview-only model was written from it on the owner's instruction of 24 December 2026, section 6)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1, D01 to D06, non-normative) is the companion; the D02 specification (`topics/D02-turning-moment-energy/SSOT.md`, revision 0.3 draft, commit `cfc400d`) is the upstream draft | Reviewer: pending

Sole topic SSOT for D03. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (DR1 to DR12) and decisions (DD-1 to DD-12, FD-1 to FD-14) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_reference_output.txt`) or by the topic-local script `reference/d03_reference.py` (output cited as **d03:L*n***, line *n* of `reference/d03_reference_output.txt`). The two scripts share no code; the second recomputes every chapter value it uses and checks that it prints the same digits: 85 of 85 (d03:L332). Sections 15 to 26 of its output (revision 0.3) were appended after section 14, and sections 27 to 33 (audit repair of 0.3, 24 December 2026) after section 26, so every earlier citation keeps its line. Tags: `[Memory]` a teaching statement recalled by the author, needing faculty review; `[New]` wording or a value proposed here; `[Derived]` computed; `[Repo]` taken from a repository file. Plan sections are cited as "plan 6.3" and so on; D02's specification as "D02 2.5" and so on.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D03 Flywheel sizing and speed; family Dynamics and vibrations, engine-dynamics part (master A3). Chapter number and name wait on DD-1; no display number is used here |
| Prerequisites | D02 (turning moment and energy), as in the starter and plan 6.3 heading 4. It is a **model** prerequisite: D03 consumes D02's fluctuation of energy, the angles of its highest and lowest stored energy and its stored energy at any angle (2.3), and re-derives none of them. No other edge is proposed. D01 enters only through D02's `'engine'` curve, and through the reference check F7, which is not a model edge |
| Required prior skills (not edges) | Kinetic energy of a turning body, ½ I ω²; the moment of inertia as a given number; rev/min to rad/s; a square root of a difference. The Overview carries a three-line refresher (300 rev/min = 31.415927 rad/s, d03:L383) |
| Model ownership | D03 owns model `d03-flywheel-speed`: equation sets E11 to E14 of plan 4.2 (flywheel energy and the exact midpoint identity; inertia from the fluctuation of energy; the speed curve, its linearised form and the stall; the rim-type flywheel, optional), with two helpers, `inertiaFor` and, from revision 0.3, `speedAfter`, and the time from the reference angle in its query. Candidate consumers: D05 and D06 (2.7); the plan also names D04, whose specification sizes no flywheel |
| Duration | 45 minutes, an unmeasured planning figure `[New]`, shown in the Overview; to be replaced by a measured figure from the five-student test (DD-12; 5.5-F25) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N+P/R1 (`TOPICS.md` line 44: "Inertia, speed extrema, exact/linearized models, stall eligibility"; "Select inertia for allowable speed fluctuation"), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (D03-C1 to D03-C7); Experiment activities D03-A001 to D03-A003; worked and practice problems D03-P001 to D03-P012; assessment items D03-P101 to D03-P109; figures D03-FIG1 to D03-FIG5; fixtures D03-F0, D03-F1, D03-F2a, D03-F2b and D03-F3 to D03-F29, with D03-F4b and D03-F7b (F27 is four rows, F27-1 to F27-4) |

### 1.2 Objectives

The four objectives are the plan's D03-O1 to D03-O4 (plan 6.3 heading 3), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| O1 | Find the flywheel inertia that keeps the speed within a stated total fluctuation, from the fluctuation of energy and the middle speed; and the reverse | C1, C2, C3 | D03-A001 | P001 (worked), P002 (practice) | P101, P102, P106 | F0, F1, F7b, F8, F14, F15, F28 |
| O2 | Find the highest and lowest speeds and say where in the cycle each occurs | C4 | D03-A002 | P003 (worked), P004 (practice) | P103, P104 | F2a, F2b, F9, F16, F17 |
| O3 | Tell the exact speed curve from the straight-line estimate, and the middle speed from the time-average speed, and say when the difference matters | C5 | D03-A002 | P005, P007 (worked), P006, P008 (practice) | P105, P109 | F2a, F2b, F3, F7, F10, F11, F18, F29 |
| O4 | Recognise a flywheel too light to carry the cycle, and find where the machine stops | C6 | D03-A003 | P009 (worked), P010 (practice) | P107, P108 | F4, F4b, F5, F12, F19, F20 |

Optional, behind FD-8: the rim-type flywheel (C7, P011 worked, P012 practice, F6, F13). It is not in the catalogue row (plan H-08) and carries no objective or assessment item.

Excluded content, and why: the torque curve, its work, crossings and fluctuation of energy (D02 owns them; D03 consumes them); the forces of the engine (D01); a governor, which changes the mean speed when the load changes (D11; one contrasting sentence in the Recap, plan 9); the flywheel's own stress design beyond the one hoop-stress line of the optional rim (a later machine-design course, FD-8); friction and windage; a shaft that twists (rigid shaft, DR11); the speed change altering the torque curve (the idealisation whose size F7 measures); clockwise rotation (DD-5).

### 1.3 Application, question, misconceptions, scaffolds, transfer

**Application `[New]`.** The engine of the previous topic drives a machine that needs a steady speed: a generator whose voltage wanders if the speed does. The torque swings inside each turn, so the shaft speeds up and slows down. A flywheel on the shaft cannot remove the swing of energy, but it can make the speed change small. The engineer must choose how heavy it is.

**Driving question `[New]`.** "The machine must stay within 2 % in total of 300 rev/min. How heavy must the flywheel be, and what happens if it is lighter?"

**One idea (plan 6.3 heading 1, `[Repo]`).** "A flywheel does not add power. It lends energy when the engine is weak and takes it back when the engine is strong. A heavier flywheel lends the same energy for a smaller change of speed."

**Misconceptions addressed `[Memory]`.** (a) "A bigger flywheel reduces the fluctuation of energy." The fluctuation of energy belongs to the torque curve and the load: 424.511 J whatever the flywheel; halving the inertia doubles the coefficient of fluctuation of speed to 0.04, doubling it halves it to 0.01 (d03:L19, L34, L35; ch:L240, L241). (b) "2 % means 2 % above and below." Read that way the flywheel is half as heavy, 10.753 kg·m² instead of 21.506 kg·m² (d03:L28, L33; ch:L237, L239). (c) "The mean speed is the average over time." This file's mean is the midpoint of the highest and lowest speeds, which makes the sizing formula exact; the time average differs from it by −0.0019 % with the sized flywheel and −0.7723 % with one twenty times lighter (d03:L66, L83; ch:L262, L273). It is not always below the midpoint: for T − T_L = −400 sin θ + 200 sin 2θ N·m it is 3.6814 % above (d03:L498). (d) "The machine is fastest where the torque is greatest." It is fastest where the stored energy is highest, at 81.116°, not at 45° (d03:L57; D02 1.3 (a)). (e) "Any flywheel works if it is spinning." From 60 rev/min at the fastest point, a flywheel of 17.205 kg·m² holds 339.609 J, less than the 424.511 J the cycle takes out, and the machine stops at 162.247° (d03:L104 to L106).

**Scaffolds `[New]`.** Speeds shown in rev/min and rad/s side by side; the sizing formula written once with each symbol under it; the energy curve of the previous topic drawn directly above the speed curve on the same angle axis; the phrase "in total" in every problem statement (plan 3); hints one at a time (master L2).

**Transfer `[New]`.** D05 sizes a flywheel for a four-stroke cycle of 720° with the same formula; D04 shows why several cylinders need a lighter one; D06 sizes the flywheel of a press, where the energy is taken out in one short pulse.

### 1.4 Source map and rights

**BLOCKED.** No lecture notes, textbook or faculty problem set was opened (plan X-3, FD-1). Every teaching statement tagged `[Memory]` needs faculty review; every number is newly authored and computed by the two scripts named in the header. Nothing is copied from a textbook. No figure exists yet; D03-FIG1 to D03-FIG5 are to be drawn in code from the model (4), with no third-party asset. When sources are supplied, each solved-problem type of 3.4 is matched to the notes problem by problem (FD-1), and any disagreement goes to 5.4.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d03-flywheel-speed`, version 0.1.0 (draft), owner D03. Convention `D-xy-ccw-v1` (plan section 3). Consumes D02 (2.3). **Exact for this model**: the speeds are the energy balance in closed form at every angle, and the midpoint identity is exact. The **linearised** speed curve is a separate output labelled approximate (DR3) and is never shown as exact. The cycle time and the time from the reference angle are quadratures (2.4.10, 2.4.13), the only numerical integrals |
| Quantities | Crank angle θ (rad) over D02's cycle angle Θ. Flywheel inertia I > 0 (kg·m²), all the turning inertia on the shaft, taken as constant (2.4.11). Shaft speed ω(θ) > 0 (rad/s), counter-clockwise. Time t(θ) from the reference angle (s, 2.4.13). Stored energy E(θ) of D02 (J). Highest and lowest speeds ω_max, ω_min; midpoint speed ω_mid = (ω_max + ω_min)/2; coefficient of fluctuation of speed C_s = (ω_max − ω_min)/ω_mid (FD-9, plan 3: the total spread) |
| How the speed is stated | One of: the midpoint speed ω_mid (the usual design statement); or the speed ω_ref at a named angle θ_ref (a machine whose state is known at one moment) (plan 6.3 heading 8) |
| Assumptions | Rigid parts; one direction of turning (DD-5); constant inertia (the moving mass of the engine is left in the torque curve, the usual idealisation, measured by F7); the torque curve of D02 does not change with the small change of speed inside the cycle; no friction other than what D02's load contains; the cycle balances (D02 2.4.4) |
| Convention `D-xy-ccw-v1` | As D02 2.1. Speeds positive counter-clockwise; a speed that would fall to zero or below is not a running speed (2.6) |
| Mapping to the master frame (S1) | The identity map, as D02 |
| Method | Closed form at every angle (2.4.2): ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I). Extremes from D02's highest and lowest stored energy. Stall angle: D02's breakpoints ahead of θ_ref are tested in turn and the first piece in which ω² reaches zero is bisected (2.4.8). Cycle time and time from the reference angle: the integral of dθ/ω piece by piece between D02's breakpoints, with nodes clustered towards both ends of each piece (2.4.10). No time stepping in the model |
| Outputs | 2.5 |
| Status | Run status `valid`, `event-limited` (stall, with the valid interval of angle), `infeasible` (no running speed; upstream imbalance), `invalid-input` (master S2, S3). Per quantity: cycle time and time-mean speed have no value in an `event-limited` run; the speed curve, the angles of the highest and lowest speeds, the cycle time and the query are `unsupported` for D02's `'areas'` kind (5.5-F5) |
| Verification | Independent reference `reference/d03_reference.py` (two routes per quantity, 5.2) and the chapter script (ch); model tests at rtol 1e-9 on speeds and inertia, 1e-8 on cycle time, time-mean speed and time from the reference angle (1e-6 within 0.1 % of the limit inertia or of C_s = 2, 2.4.10), 1e-6 rad on the stall angle (plan 6.3 heading 8; master S4) |

### 2.2 Inputs of the model

| Key | Symbol | Meaning | SI unit | Allowed `[New]` unless stated | Default |
|---|---|---|---|---|---|
| `energy` | — | The energy problem, consumed through D02's API: D02's parameters (curve and load). Every curve kind of D02 0.3 is accepted: `harmonic`, `polyline`, `engine` (over 2π or 4π), `sum`, and `areas` with the limits of 5.5-F5 | as D02 2.2 | As D02 2.2 (cycle angle 0 < Θ ≤ 100π for every kind); D02's run must be `valid` with a valid fluctuation | D02's preset |
| `inertiaKgM2` | I | Flywheel inertia | kg·m² | 1e-4 ≤ I ≤ 10⁵ | 20 |
| `speed` | ω_mid, or θ_ref and ω_ref | `{ kind: 'midpoint'; speedRadS }` or `{ kind: 'at-angle'; angleRad; speedRadS }` (plan) | rad/s, rad | 0.1 ≤ ω ≤ 2000 rad/s; 0 ≤ θ_ref < Θ | `{ kind: 'midpoint'; speedRadS: 31.415927 }` (300 rev/min) |
| Sizing helper | ΔE, ω_mid, C_s | `inertiaFor(fluctuationOfEnergyJ, speedMidRadS, coefficient)`, a pure function (plan 6.3 heading 8) | J, rad/s, — | ΔE ≥ 0; ω_mid as above; 0 < C_s < 2 | — |
| Speed after helper (revision 0.3) | ω₁, E_given, I | `speedAfter(speedBeforeRadS, energyGivenJ, inertiaKgM2)`, a pure function (2.4.14): E_given > 0 is energy the flywheel gives out, E_given < 0 energy it takes in | rad/s, J, kg·m² | ω₁ and I as above; any finite E_given | — |
| Rim (optional, FD-8) | R, ρ, shape | Mean rim radius, density, width-to-thickness ratio | m, kg/m³, — | 0.05 ≤ R ≤ 5 m; 1000 ≤ ρ ≤ 20000; ratio 0.2 to 5 | 0.45 m, 7200 kg/m³, 2 |

Cross-field constraints: with `'midpoint'` the run needs C_s = ΔE/(I ω_mid²) < 2 (2.4.4); with `'at-angle'` the cycle is completed only if I > 2 [E(θ_ref) − E_min] / ω_ref² (2.4.8); with D02's `'areas'` kind only the midpoint statement and the sizing are offered (5.5-F5).

**Experiment controls** (plan 6.3 heading 6, `[Repo]`):

| Control | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Crank angle (cursor) | degree | 0 to 360 | 1 | 0 | Guided |
| Flywheel inertia | kg·m² | 0.1 to 40 | 0.1 below 1, then 1 | 20 | Guided |
| Mean (midpoint) speed | rev/min | 60 to 600 | 10 | 300 | Guided |
| Allowed fluctuation of speed, in total | % | 0.5 to 10 | 0.5 | 2 | Guided (A001) |
| How the speed is stated | choice | midpoint; speed at a named angle | — | midpoint | Explore (A003 sets it in its preset, 5.5-F11) |
| Torque curve | choice | any curve of the previous topic | — | its preset | Explore |

Guided and Explore follow the plan (WD-1, kept open).

### 2.3 What is consumed, and from whom

| From | What | API today | Gap and handling |
|---|---|---|---|
| D02 (E8) | The fluctuation of energy ΔE; the angles and values of the highest and lowest stored energy (`energyMax`, `energyMin`: among equals the first, D02 WD-4); the cycle angle Θ; the run's status and diagnostics | None built: D02 is a draft (revision 0.3); its candidate `d02Run(params)` returns `D02Run` (D02 2.5) | An upstream `infeasible` (`D02.cycle-does-not-balance`) is passed on (2.6). The `'areas'` kind gives ΔE but no angles |
| D02 (E8, query) | The stored energy E(θ) at any angle (`D02Query.storedEnergyJ`; 0 ≤ θ ≤ Θ as given, any other finite θ reduced modulo Θ) | D02's candidate `d02Query(run, θ)` (D02 2.7) | D03 builds its speed curve, its stall angle and its time integrals from these queries. E is continuous where the torque jumps, so D02's choice of the value after a jump does not touch D03 |
| D02 (breakpoints) | `breakpointsRad[]`: 0, Θ, every corner of a straight-line curve, every load step of an engine part and every crossing, merged within 1e-9 rad (D02 2.4.14) | **Offered** by D02 revision 0.3 (it took up D03's candidate edge, 5.5-F2, F21) | D03 declares no grid of D02's and needs none: between two neighbouring breakpoints E has one smooth form and is monotonic, which fixes where to put integration nodes (2.4.10) and where a stall can be (2.4.8). Empty for `'areas'`, which has no speed curve |
| D02 (E7) | The work per cycle W, for the second form of E12, I = C_E W/(ω_mid² C_s) | D02Run `workPerCycleJ` | Used by the sizing helper only when the problem gives C_E, which D02 gives a value only for W > 0 (D02 WD-7, WD-8). The first form, from ΔE, needs no W |

Nothing else is consumed. D03 needs no torque, no kinematics and no engine forces of its own; D01 reaches it only inside D02's `'engine'` curve, over 360° or, with a gas load listed for four half turns, 720°.

### 2.4 Derivation `[Memory]` (signed, SI)

**2.4.1 Energy of the flywheel.** A body of inertia I turning at ω holds kinetic energy ½ I ω². Between two angles the change of this energy equals the stored energy taken in by the shaft: ½ I ω(θ)² − ½ I ω(θ_ref)² = E(θ) − E(θ_ref) (D02 2.4.3).

**2.4.2 The speed curve, exact.** Hence ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I) at every angle (plan E13). The speed is highest where E is highest and lowest where E is lowest, so the angles of ω_max and ω_min are D02's angles of `energyMax` and `energyMin` (D02 2.4.6): at the preset 81.116° and 8.884° (d03:L17, L18, L57, L58). The preset repeats every half turn, so the same speeds occur again at 261.116° and 188.884° (d03:L528); D02 reports the first of equals.

**2.4.3 The midpoint identity, exact.** ½ I (ω_max² − ω_min²) = ΔE. Since ω_max² − ω_min² = (ω_max − ω_min)(ω_max + ω_min) = 2 ω_mid (ω_max − ω_min), it follows that ΔE = I ω_mid² C_s exactly, for any size of C_s, when ω_mid is the midpoint (plan E11, plan 3). So ω_max − ω_min = ΔE / (I ω_mid), ω_max = ω_mid (1 + C_s/2), ω_min = ω_mid (1 − C_s/2). With the time-average speed in place of the midpoint the same formula is only approximate.

**2.4.4 Sizing.** I = ΔE / (ω_mid² C_s) (plan E12); equivalently, with the coefficient of fluctuation of energy C_E = ΔE/W of D02, I = C_E W / (ω_mid² C_s). A running speed needs ω_min > 0, that is C_s < 2: the lightest flywheel that can run at a stated midpoint speed is I = ΔE / (2 ω_mid²), 0.215060 kg·m² at 300 rev/min (d03:L45; ch:L250).

**2.4.5 Total spread.** C_s is the total spread over the midpoint (FD-9, plan 3). "Within 2 % in total" is C_s = 0.02; "within 2 % above and below" is C_s = 0.04 and halves the inertia (d03:L33).

**2.4.6 The linearised speed curve, approximate.** For a small change of speed, ½ I (ω² − ω_ref²) ≈ I ω_ref (ω − ω_ref), so ω(θ) ≈ ω_ref + [E(θ) − E(θ_ref)] / (I ω_ref). With the midpoint statement this file writes it as ω_min + [E(θ) − E_min] / (I ω_mid), which meets the exact curve at both extremes by construction and differs from it between them: by at most 0.0050 % of ω_mid with the sized flywheel (C_s = 0.02) and 2.0000 % with one twenty times lighter (C_s = 0.4) (d03:L59, L76; ch:L255, L266). For this midpoint form the largest gap is ω_mid C_s²/8 (a search round the turn agrees, d03:L635, L643). The speed-known form (the first one), started at the slowest point with its own speed there, has its largest gap at the top, ω_mid C_s²/(2 − C_s): 0.0202 % and 10.0000 % of ω_mid (d03:L637, L645); started at 0° it is 0.0190 % and 9.1341 % at the top (d03:L638, L646). Each figure is quoted only with its form (5.5-F23). With a speed stated at an angle the linearised extremes themselves are wrong: +4.1595 % at the top for F3 (d03:L93; ch:L278).

**2.4.7 Highest, lowest and midpoint from a speed at an angle.** ω_max and ω_min follow from 2.4.2 at D02's two extreme angles; ω_mid and C_s are then computed from them, not stated: F3 gives a midpoint of 36.464 rad/s and C_s = 0.296909 although the stated speed was 31.416 rad/s at 0° (d03:L91, L94, L95).

**2.4.8 Stall eligibility.** With the speed stated at θ_ref, the bracket ω_ref² + 2 [E(θ) − E(θ_ref)] / I must stay positive over the whole cycle ahead. Because a balanced E repeats (D02 2.4.4), its lowest value ahead is E_min, so the cycle is completed only if I > I_min = 2 [E(θ_ref) − E_min] / ω_ref². At the fastest point E(θ_ref) − E_min = ΔE, so I_min = 2ΔE/ω_ref² (d03:L103; ch:L281). If I ≤ I_min the speed reaches zero at the first angle where the bracket vanishes: the **stall angle** (the starter's "negative radicand"). The model returns the speeds from θ_ref to the stall angle and the status `event-limited` (2.6). With I = 0.8 I_min, stated at the fastest point, the stall angle is 162.247° whatever the stated speed, because the flywheel then holds 0.8 ΔE in every case (d03:L106, L113). With the midpoint statement the eligibility is 2.4.4's C_s < 2. Stated at the lowest point (E(θ_ref) = E_min), I_min = 0: every flywheel completes the cycle.

**Finding the stall angle (revision 0.3).** E is monotonic between two neighbouring breakpoints (2.3), so D03 tests the breakpoints ahead of θ_ref in turn and bisects the first piece that ends with ω² ≤ 0. This gives the angles of the 36000-cell scan of revision 0.2 (d03:L460 to L467) and also finds the case the scan misses: exactly at the limit ω² only touches zero, at the lowest point, 188.884° at the preset (d03:L469, L470). The stall angle is counted forward from θ_ref, so it lies in (θ_ref, θ_ref + Θ]; it exceeds Θ only when the stall falls in the next turn (no fixture does: F19 stops at 300.265°, late in the same turn that starts at 166.875°).

**2.4.9 Steady torque.** If ΔE = 0 (D02's `D02.no-fluctuation`), ω is constant, C_s = 0, and any flywheel is enough (2.6).

**2.4.10 Cycle time and time-average speed.** dt = dθ / ω, so the time for one cycle is t_c = ∫₀^Θ dθ / ω(θ), and the time-average speed is Θ / t_c. The shaft spends longer at low speed, so the time average lies below the average over angle (31.415332 against 31.416776 rad/s, d03:L64, L65). It does **not** follow that it lies below the midpoint: at the preset it does, 31.415332 and 31.173300 against 31.415927 rad/s (d03:L64, L81), but where the shaft stays near its highest speed for most of the turn it lies above (32.572476 rad/s, +3.6814 %, d03:L497, L498). Revision 0.2 said it always lies below; that was wrong (5.5-F18).

**Quadrature (revision 0.3).** The integral is taken piece by piece between D02's breakpoints. The lows of the speed are breakpoints, so each piece is cut into parts that halve towards both of its ends, with a 10-point Gauss rule on each (the reference: 20 halvings). Measured: the straight-line curve of D02-F3 gives 0.249959 s and agrees with time stepping to 1.1e-11 (d03:L394, L398); the press stroke with its two jumps gives its closed form to 5.6e-16 (d03:L414). A fixed Simpson grid that ignores the corners errs by 6.8e-8 at 1002 cells on the press stroke (d03:L422), and even a grid with nodes at the breakpoints but equal spacing is not enough close to the limit: at C_s = 1.999 a fixed 20000 cells over the turn errs by 4.6e-3, where the clustered rule agrees with time stepping to 2.0e-8 (d03:L482, L486). Within 0.1 % of a limit a model test therefore compares times at rtol 1e-6, not 1e-8.

**2.4.11 The idealisation `[Memory]`.** The usual method draws the torque curve at the mean speed: the piston's inertia enters through the torque, worked out as if the crank turned perfectly steadily, and the flywheel's inertia is taken as constant. In a real engine the piston's kinetic energy ½ m_R v² follows the real, changing speed. With the engine rig at 100 rad/s and a flywheel of 0.05 kg·m², keeping the piston's mass in the energy equation gives C_s = 0.055693 instead of 0.056305: the usual method overstates C_s by 1.1002 % (d03:L143, L147, L148; ch:L293, L294). The lesson states this once (DR10, DR11). The model does not compute it.

**2.4.12 Rim-type flywheel (optional, FD-8).** If all the inertia is in a thin rim of mean radius R: I = m R², m = ρ A 2π R, rim speed v = R ω, hoop stress σ = ρ v² (plan E14). The section shape is an input (5.5-F10).

**2.4.13 Time from the reference angle (revision 0.3; D06 5.5-F2).** The reference angle θ₀ is θ_ref for a speed stated at an angle and 0 for a midpoint statement. `timeFromRefS` at θ is ∫ dθ/ω from θ₀ forward to θ (in the direction of turning): 0 ≤ θ ≤ Θ is taken as given, any other finite θ is reduced modulo Θ, and if θ < θ₀ the integral runs on into the next turn. So with θ₀ = 0 the value at Θ is the cycle time (0.200003786 s for the sized flywheel, d03:L440). In a stall the value exists up to the stall angle. The last piece before it is integrated with θ = θ_s − u², which removes the square-root singularity (the draft model takes ω² there from the mean net torque between θ and θ_s, so that it is not the difference of two nearly equal energies; runtime wave 1): F4 stalls after 0.422802 s (d03:L451; time stepping d03:L107), a press stroke of the D06 shape after 0.18 s (d03:L429, L425). Exactly at the limit, with a smooth low, the speed only creeps to zero and the time to the stall angle has no finite value (d03:L471, L472).

**2.4.14 Speed after a given energy (revision 0.3; D06 5.5-F2).** ½ I ω₂² = ½ I ω₁² − E_given, so ω₂ = √(ω₁² − 2 E_given / I). If E_given ≥ ½ I ω₁² (within 1e-12 relative) there is no running speed: the flywheel stops. A flywheel of 30 kg·m² at 320 rev/min holds 16844.125 J and falls from 33.510322 to 26.588374 rad/s after giving 6240 J (d03:L504, L506).

### 2.5 Equations and outputs

| Output | Key | Equation | Unit | Sign |
|---|---|---|---|---|
| Fluctuation of energy (consumed) | `fluctuationOfEnergyJ` | From D02 | J | ≥ 0 |
| Midpoint speed | `speedMidRadS` | Stated, or (ω_max + ω_min)/2 | rad/s | > 0 |
| Highest speed and its angle | `speedMaxRadS` (Numeric), `speedMaxAngleRad` `[New]` | 2.4.2 at D02's `energyMax` | rad/s, rad | > 0 |
| Lowest speed and its angle | `speedMinRadS` (Numeric), `speedMinAngleRad` `[New]` | 2.4.2 at D02's `energyMin` | rad/s, rad | > 0 |
| Coefficient of fluctuation of speed | `coefficientOfFluctuationOfSpeed` (Numeric) | C_s = (ω_max − ω_min)/ω_mid | — | ≥ 0 |
| Flywheel energy at the midpoint | `flywheelEnergyAtMidJ` `[New]` | ½ I ω_mid² | J | > 0 |
| Cycle time | `cycleTimeS` (Numeric) | ∫ dθ/ω | s | > 0 |
| Time-average speed | `timeMeanSpeedRadS` (Numeric) | Θ / t_c | rad/s | > 0 |
| Stall angle | `stallAngleRad?` | First angle forward of θ_ref where 2.4.8's bracket reaches zero; not reduced modulo Θ | rad | in (θ_ref, θ_ref + Θ] |
| Valid interval | `validIntervalRad` | [θ_ref, stall] or the whole cycle | rad | — |
| Smallest inertia | `smallestInertiaKgM2` (renamed, 5.5-F4) | Midpoint: ΔE/(2ω_mid²); at an angle: 2[E(θ_ref) − E_min]/ω_ref². The flywheel must be **more** than this | kg·m² | ≥ 0 (0 when ΔE = 0, or when the speed is stated at the lowest point) |
| Query at θ | `D03Query { speedRadS; speedLinearisedRadS; flywheelEnergyJ; timeFromRefS }` (the last from revision 0.3) | 2.4.2, 2.4.6, ½ I ω², 2.4.13 | rad/s, rad/s, J, s | each a Numeric; ≥ 0 |
| Sizing helper | `inertiaFor(ΔE, ω_mid, C_s)` | 2.4.4 | kg·m² | ≥ 0 (0 when ΔE = 0) |
| Speed after helper (revision 0.3) | `speedAfter(speedBeforeRadS, energyGivenJ, inertiaKgM2)`, a Numeric | 2.4.14 | rad/s | > 0, or no value (`D03.stall`) |
| Rim (optional) | `rim { massKg, sectionM2, thicknessM, widthM, rimSpeedMS, hoopStressPa }` | 2.4.12 at ω_max | kg, m², m, m, m/s, Pa | > 0 |
| Diagnostics | `diagnostics[]` | `D03.stall`, `D03.no-running-speed` (plan), `D03.no-fluctuation` and the input codes of 2.6 | — | — |

### 2.6 Invalid, singular and event states (exact sentences, draft `[New]` unless from the plan)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Steady torque | ΔE = 0 (D02's note `D02.no-fluctuation`) | `valid`; C_s = 0; one speed; note `D03.no-fluctuation` | "The speed does not change." (plan) |
| Very heavy flywheel | C_s small | `valid` | Nothing special (plan) |
| Cannot hold the stated mean speed | Midpoint stated and C_s = ΔE/(I ω_mid²) ≥ 2 (F5: 4.838846 kg·m² at 60 rev/min, the formula's lowest speed −0.6981 rad/s, d03:L118 to L123; ch:L285) | `infeasible`, `D03.no-running-speed`, with the smallest inertia ΔE/(2ω_mid²) | "Not defined: no flywheel this light can run at this middle speed with this torque curve." (plan) |
| The machine stalls | Speed stated at an angle and I ≤ 2[E(θ_ref) − E_min]/ω_ref² (F4: stall at 162.247° after 0.4228 s, d03:L106, L451; ch:L283) | `event-limited`, `D03.stall`; speeds and times valid from θ_ref to the stall angle; a query beyond it has no value (`event-limited`, `D03.stall`); cycle time and time-mean speed have no value; the smallest inertia that completes the cycle is given | "The flywheel's energy runs out at 162°. The machine stops." (plan; the angle read from the model) |
| Exactly at the limit | I equal to the smallest inertia (to 1e-12 relative) | As the two rows above: `infeasible` for the midpoint statement, `event-limited` for a speed at an angle (WD-3); the stall angle is the lowest point, and `timeFromRefS` there is `singular` when the net torque is zero there (d03:L469 to L472) | As above |
| The flywheel cannot give the energy (`speedAfter`) | E_given ≥ ½ I ω₁² | The returned Numeric is `event-limited`, `D03.stall`, with no value (d03:L509, L510) | "The flywheel does not hold this much energy. The machine stops." `[New]` |
| Upstream imbalance | D02's run has fluctuation `infeasible` (`D02.cycle-does-not-balance`) | `infeasible`; the upstream diagnostic passed on | "The engine and the load do not balance over a cycle, so the speed never settles." (plan) |
| Ledger of areas upstream | D02's `'areas'` kind | Sizing and the midpoint band `valid`; speed curve, the angles of the highest and lowest speeds, at-angle statement, cycle time and query `unsupported` (5.5-F5) | "A table of areas gives the swing of energy, not the energy at each angle. The speed curve needs the torque curve itself." |
| Inertia not positive | I ≤ 0 or outside 2.2 | `invalid-input`, `D03.inertia-out-of-range` | "The flywheel's inertia must be a positive number." |
| Speed not positive | ω ≤ 0 or outside 2.2 | `invalid-input`, `D03.speed-out-of-range` | "The speed must be a positive number of revolutions per minute." |
| Allowed fluctuation out of range | C_s ≤ 0 or C_s ≥ 2 in the sizing helper | `invalid-input`, `D03.fluctuation-out-of-range` | "Give the allowed change of speed as a share of the middle speed, more than 0 and less than 200 %." |
| Angle outside the cycle | θ_ref < 0 or ≥ Θ | `invalid-input`, `D03.angle-out-of-range` | "Give an angle inside the cycle." |
| Not finite | Any input | `invalid-input`, `D03.not-finite` | "This value is not a number the model can use." |
| Entry the model does not take; a speed statement of no known kind | — | `invalid-input`, `D03.unknown-field`, `D03.speed-kind-unknown` `[New]` (5.5-F28) | "This input is not one the model takes." / "Say which speed is given: the middle speed, or the speed at an angle." |
| Negative swing of energy (`inertiaFor`); rim size, density or shape outside 2.2 | — | `invalid-input`, `D03.energy-out-of-range`, `D03.rim-out-of-range` `[New]` (5.5-F28) | "The swing of energy cannot be negative." / "This value is outside what the model accepts for a rim", with the limits |
| Query of a run with no speed curve (ledger of areas), or a speed at an angle on a ledger | — | `unsupported`, `D03.no-speed-curve` `[New]` (5.5-F28) | The sentence of the ledger row |
| Speeds of a stalled run | A run that is `event-limited` | Highest, lowest and midpoint speed, C_s and the flywheel energy at the midpoint have no value (`event-limited`); the query gives speeds up to the stall angle (5.5-F29) | The stall sentence |

The last valid result stays on screen, marked as the previous one (master U5, 4).

### 2.7 What D03 owns, and who may consume it (candidate, not frozen)

D03 owns exactly the equation sets E11 to E14 of plan 4.2 and nothing else. The API names are candidates; no API is frozen here.

| Set | Content | Candidate consumers (plans) | Today |
|---|---|---|---|
| E11 | Flywheel energy ½ I ω²; ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s, exact with the midpoint; C_s = (ω_max − ω_min)/ω_mid; `speedAfter` | D05 (the speed band), D06 (`speedAfter` for its time schedule); the plan also names D04, which sizes no flywheel (D04 1.2, 5.5-F20) | No consumer exists |
| E12 | Inertia from the fluctuation of energy, I = ΔE/(ω_mid² C_s), or from C_E, I = C_E W/(ω_mid² C_s); the pure helper `inertiaFor` | D05 (its objective O4, D05 2.3, 2.4.9), D06 | — |
| E13 | Speed curve, exact and linearised; highest and lowest speeds and their angles; stall angle and eligibility; cycle time, time-average speed and time from the reference angle | D06 (`flywheel: D03Run` and `D03Query`, D06 2.3, 2.5; its `D06.stall` names `D03.stall` as its cause) | — |
| E14 | Rim-type flywheel: mass, section, rim speed, hoop stress. **Optional** (FD-8) | D06 (optional) | — |

**What D06 takes from D03.** D06 owns the load schedule of an intermittent machine (plan 6.6); it passes its energy problem through D02 and takes from D03 the speeds, the coefficient, the inertia for a stated coefficient (E12), the stall angle with the smallest inertia that gets through, the time at each angle for its time axis (`D03Query.timeFromRefS`, 2.4.13) and, for its time schedule, `speedAfter` (2.4.14). D06's cycle is the flywheel shaft's angle over one operation (3240° for the press of ch:L391); D02 0.3 accepts up to 100π for every curve kind (5.5-F12).

**What D05 takes from D03.** D05's specification (revision 0.3, read on branch `claude/phase-b-governors` at commit `21042f2`; its 2.3, 2.4.9 and 5.5-F10) takes a flywheel of 0.882376 kg·m² for 4 % in total at 1500 rev/min and the band ω_mid (1 ± C_s/2). **D03 offers that result** through `inertiaFor(ΔE, ω_mid, C_s)` with the midpoint convention of 2.4.3: from D05's fluctuation of energy, recomputed here independently from D05's triangles as 870.870536 J, it gives 0.882376 kg·m² and a band of 1470 to 1530 rev/min (d03:L157 to L159; ch:L307, L315). D03 does not own D05's ΔE; it comes through D02.

**Not owned by D03:** the torque curve, the work, the crossings, the stored energy and its fluctuation (D02); the engine forces (D01); the 720° schedule (D05); the sum of cylinders (D04); the press's load (D06); a governor (D11). Candidate API sketch (plan 6.3 heading 8, with the two additions of revision 0.3, not frozen): `d03Run(params)` returning `D03Run` (2.5) as an Outcome; `d03Query(run, θ)` returning `D03Query` (with `timeFromRefS`); `inertiaFor(...)`; `speedAfter(...)`; `timeMeanFromCycle(Θ, t_c, ω_mid)` (the time-average speed of a stated cycle time, for the question that prints one, 5.5-F40); `Model<D03Params, D03Run, D03Query>`, kind `'swept'`, coordinate the crank angle in radians.

**Built in the draft model (`model.ts`, runtime wave 1):** `d03Run(params)`, `d03Query(run, θ)`, `inertiaFor(ΔE, ω_mid, C_s)` (an Outcome holding `inertiaKgM2`), `speedAfter(ω₁, E_given, I)` (a Numeric that also carries the diagnostic `code` when it has no value), `d03Rim(params)` (the rim, separate from the run); the types `D03Params`, `SpeedStatement`, `D03Run` (it carries D02's run as `energyRun`), `D03Query`, `RimParams`, `D03Rim`, `CodedNumeric`; the limits, `CONVENTION_ID`, `MODEL_ID`, `MODEL_VERSION`, `SENTENCES`, `stallSentence`. Preview only; no API is frozen.

### 2.8 Sampling, integration and refinement policy (master S4)

**Which values may be fixtures.** Speeds, extremes, coefficients, inertias and the stall angle: closed forms and roots refined to 1e-12 rad (the stall by bisection). The cycle time, the time-average speed and the time from the reference angle: the quadrature of 2.4.10. The values of the preset family in F2a, F2b and F11 are those of Simpson's rule on 20000 cells, which agrees with time stepping to 3.8e-14 and 9.0e-13 relative (d03:L51, L68) on that smooth curve; straight-line curves (F21, F22) and the near-limit cases use the clustered rule. Time-stepped values are checks, never fixtures (plan 6.3 heading 8: "used only in tests").

**Independent check (tests only).** Fourth-order Runge-Kutta of I dω/dt = T − T_L at a step of 1e-4 s follows the exact curve to 1.037e-12 rad/s with the sized flywheel and 4.091e-11 rad/s with the light one (d03:L63, L80; ch:L257, L268); the stall angle agrees to 5.3e-15 relative (d03:L362; ch:L280).

**Plot and export sampling.** The speed curve and the linearised curve are sampled at 1° over the cycle (361 samples over 360°), plus D02's breakpoints (which include the extreme angles, corners and crossings) and, in a stall, the stall angle, every value an exact query. The cursor shows an exact query. Play turns the drawn flywheel at a display rate, with the badge "Slowed" (playback speed is not the physical speed, master U4); section change, a hidden tab or unmounting pauses (master U3).

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

Content blocks (`draft/content.md`): `D03-overview`, `D03-scope`, `D03-symbols`.

Application and driving question of 1.3; the three-line refresher (½ I ω²; rev/min × 2π/60 = rad/s; the fluctuation of energy from the previous topic); the one idea, without the sentence that answers the guess; an unmarked guess that does not print its own answer; the preset's stored-energy curve, with the speed curve hidden until the guess in the Experiment or a change of flywheel there. The estimated time of 1.1 (an unmeasured planning figure `[New]`, to be replaced by the five-student test), the four objectives and the prerequisite are printed by the shared page, once (5.5-F38).

### 3.2 Concepts (route `concepts`), in dependency order

Content blocks: `D03-C1` to `D03-C7`, one per row below (`D03-C7` optional, FD-8); the figure briefs are in the blocks that first use them.

| Block | Idea `[Memory]` | Figure | Numbers |
|---|---|---|---|
| C1 | A flywheel stores energy as ½ I ω². It takes in the energy the shaft stores and gives it back; it adds no power | FIG1 the energy curve of D02 above a speed curve | 10612.777 J held at 300 rev/min by the sized flywheel (d03:L31) |
| C2 | The swing of energy fixes the change of ½ I ω²: ΔE = ½ I (ω_max² − ω_min²). With the midpoint speed this is exactly I ω_mid² C_s | FIG2 the speed band, with ω_max, ω_min and ω_mid marked | F0: 40 J, 10 rad/s, 0.2 (d03:L9 to L11) |
| C3 | Sizing: I = ΔE / (ω_mid² C_s), also written with each symbol named under it, and I = C_E W / (ω_mid² C_s) on the same numbers. "In total" and "above and below" differ by a factor of two | FIG2 | 21.506 against 10.753 kg·m² (d03:L28, L33); W 6283.185 J and C_E 0.067563 (d03:L706, L707); a flywheel twice as heavy keeps 298.5 to 301.5 rev/min (d03:L712) |
| C4 | The shaft is fastest where the stored energy is highest and slowest where it is lowest, not where the torque is greatest | FIG1 with markers carried down from the energy curve | 81.116° and 8.884° (d03:L57, L58) |
| C5 | The exact speed curve and the straight-line estimate in its two forms: from a known speed, ω ≈ ω_ref + [E − E_ref]/(I ω_ref); with the middle speed, from the slowest point, ω ≈ ω_min + [E − E_min]/(I ω_mid), whose largest gap is ω_mid C_s²/8. The midpoint speed and the time-average speed, which may lie on either side of it. All differences grow with C_s. The usual method's steady-speed piston inertia, on the engine rig | FIG3 exact curve and midpoint-form estimate, with the gap magnified | midpoint form 0.0050 % and 2.0000 % (d03:L635, L643); time mean −0.0019 % and −0.7723 % (d03:L66, L83); +3.6814 % for the other curve (d03:L498); C_s 0.056305 against 0.055693 (d03:L143, L147) |
| C6 | When the flywheel is too light: at a stated mean speed there is no running solution; from a stated speed at an angle the machine stops where its energy runs out | FIG4 the speed curve ending at the stall angle | F5 (d03:L120, L121); F4: 162.247° (d03:L106) |
| C7 (optional) | A rim-type flywheel: the mass for an inertia at a radius, and the hoop stress that limits the rim speed | FIG5 a rim with its section | F6 (d03:L130 to L135) |

### 3.3 Experiment (route `experiment`)

Content blocks: `D03-A001`, `D03-A002`, `D03-A003`.

Plot-first (plan 6.3 heading 6, master U2): the stored-energy curve of the previous topic above; the speed against crank angle below, on the same angle axis, with a band from the lowest to the highest speed; a flywheel drawn turning (display only, master U4). Four readouts: fluctuation of energy, coefficient of fluctuation of speed, highest speed, lowest speed. Initial state: paused, I = 20 kg·m² at 300 rev/min: coefficient 0.021506, speed 296.7741 to 303.2259 rev/min (d03:L40; ch:L246; plan 6.3 heading 6). Three activities (DR7), each with an unmarked prediction first (master L1; no grade on a prediction). Start of each activity (revision 0.3 states them): A001 I = 20 kg·m² at a midpoint of 300 rev/min; A002 the sized flywheel, 21.506 kg·m², at 300 rev/min, with a button for the light one, 1.075299 kg·m²; A003 the speed stated as 90 rev/min at 81.116°, I = 12 kg·m² (WD-4).

| ID | Activity | Mode | Instruction | Prediction (unmarked) | Handle and action | Observation sentence | More |
|---|---|---|---|---|---|---|---|
| D03-A001 | Size it | Guided | "Keep the speed within 2 % in total. Try flywheels of 2, 5, 10, 20 and 40 kg·m². Then set the allowed change to 1 %, 4 % and back to 2 %." | "If the flywheel is made twice as heavy, what happens to the fluctuation of energy? To the change of speed?" (plan) | The inertia steps, then the allowed-fluctuation control | "The fluctuation of energy stays 424.511 J. The change of speed falls: coefficients 0.215060, 0.086024, 0.043012, 0.021506 and 0.010753. For 2 % in total you need 21.506 kg·m², which keeps the speed between 297.000 and 303.000 rev/min. For 1 % you need 43.012 kg·m², for 4 % 10.753 kg·m²." (d03:L19, L37 to L41, L28 to L30, L709, L711) | "Above and below" reading: 10.753 kg·m² (d03:L33); the swing is 4.3012 % of what the 20 kg·m² wheel holds at the midpoint speed (d03:L559; 4.000 % is the figure of the sized wheel, d03:L32) |
| D03-A002 | Watch the speed | Guided | "Move the cursor round the turn and watch the speed. Then show the straight-line estimate." | "Where in the turn is the shaft fastest: where the torque is greatest, or where the stored energy is highest?" | The cursor; a switch for the linearised curve | "The shaft is fastest at 81.116°, where the stored energy is highest, and slowest at 8.884°; half a turn later both happen again. The estimate here starts from the slowest point and divides by I ω_mid. With this flywheel it is never more than 0.0050 % of the mean speed away; with one twenty times lighter it is up to 2.0000 % away." (d03:L57 to L59, L76, L528, L635, L643) | The time-average speed against the midpoint: −0.0019 % and −0.7723 % (d03:L66, L83) |
| D03-A003 | Too light | Guided (preset: the speed stated at the fastest point, 90 rev/min, I = 12; WD-4) | "Now the speed is known at one moment: 90 rev/min at the fastest point. Make the flywheel lighter step by step." | "How light can the flywheel be before the machine cannot finish a turn?" (plan) | The inertia control | "The turn needs more than 9.558 kg·m² from this speed. With 8 kg·m² the flywheel holds 355.306 J, but the turn takes 424.511 J out before giving any back, and the machine stops at 165.485°. With 12 and 10 kg·m² the lowest speed is 40.60 and 18.92 rev/min; with 9 kg·m² the machine stops at 175.9°." (d03:L110 to L112, L556, L558) | At 0.8 of the smallest inertia the stall is at 162.247° whatever the speed (d03:L113); 10 kg·m² still completes the turn, 9 kg·m² stops at 175.927° (d03:L555 to L558) |

Task contract (each activity): starts from its own valid paused preset; one handle changes one thing; the observation sentence appears after the first action and reads its numbers from the model (no number is typed into the text); the prediction stays optional, and what answers it waits until the learner has predicted or has done the action it is about (5.5-F37); Reset this restores the activity's start; the learner may save a written observation with the run (E1). Explore exposes every control of 2.2's control table.

### 3.4 Solved problems (route `solve`)

Content blocks: `D03-P001` to `D03-P012` (kinds `worked` and `practice`, as in the table; `D03-P011` and `D03-P012` optional).

One worked and one practice case per objective and per method (master L1; O3 has two methods). Practice cases use new numbers. Hints on request in practice, one at a time (master L2). Every speed in rad/s inside a formula. Each worked example has a figure brief of its own case. Each problem sentence names the unit wanted for a speed. The numbers below are reference values at the reference output's precision; the manuscript shows four significant figures (five where a difference is taken) and its displayed steps reproduce from what it shows.

| ID | Kind | Objective | Case | Fixture |
|---|---|---|---|---|
| D03-P001 | worked | O1 | Inertia for an allowed fluctuation | F1 |
| D03-P002 | practice | O1 | The same, a straight-line curve | F8 |
| D03-P003 | worked | O2 | Speeds from a given flywheel | F2b |
| D03-P004 | practice | O2 | Speeds from a given flywheel, varying load | F9 |
| D03-P005 | worked | O3 | Speed stated at an angle: exact and linearised | F3 |
| D03-P006 | practice | O3 | The same, a new curve | F10 |
| D03-P007 | worked | O3 | Midpoint against time-average speed | F2b |
| D03-P008 | practice | O3 | The same, a medium flywheel | F11 |
| D03-P009 | worked | O4 | Stall | F4 |
| D03-P010 | practice | O4 | Stall, varying load | F12 |
| D03-P011 | worked, optional | — | Rim-type flywheel (FD-8) | F6 |
| D03-P012 | practice, optional | — | Rim-type flywheel, steel | F13 |

**D03-P001 (worked, O1).** The previous topic's preset has a fluctuation of energy of 424.511 J. The machine runs at a mean of 300 rev/min and the speed must stay within 2 % in total. Find the flywheel inertia and the speed range.
1. ω_mid = 300 × 2π/60 = 31.415927 rad/s; ω_mid² = 986.960440 (d03:L383, L384).
2. I = ΔE / (ω_mid² C_s) = 424.511 / (986.960440 × 0.02) = 21.506 kg·m² (d03:L28).
3. The total spread is ω_mid C_s = 0.628319 rad/s (d03:L385), half above and half below the midpoint: 31.101767 to 31.730086 rad/s, that is 297.000 to 303.000 rev/min (d03:L29, L30).
Check: ½ I (ω_max² − ω_min²) gives back 424.511 J (d03:L26).

**D03-P002 (practice, O1).** The straight-line curve of the previous topic (its fluctuation 1085.058 J, d03:L169) at 240 rev/min, within 3 % in total. Answer: I = 57.260 kg·m²; 236.400 to 243.600 rev/min (d03:L174, L175). Hints: (1) turn rev/min into rad/s; (2) C_s = 0.03; (3) the band is ±1.5 % about the midpoint.

**D03-P003 (worked, O2).** The same preset curve, now with a flywheel of 1.075299 kg·m² at a midpoint of 300 rev/min. Find the highest and lowest speeds and where they occur.
1. C_s = ΔE / (I ω_mid²) = 0.4 (d03:L73).
2. ω_max − ω_min = ΔE / (I ω_mid) = 12.566371 rad/s (d03:L386).
3. ω_max = 31.415927 + 6.283185 = 37.699112 rad/s; ω_min = 25.132741 rad/s (d03:L74, L75).
4. The highest speed is where the stored energy is highest, 81.116° and again 261.116°; the lowest where it is lowest, 8.884° and again 188.884° (d03:L74, L75, L528). The angle field accepts either angle of the highest speed.

**D03-P004 (practice, O2).** The previous topic's varying-load case (fluctuation 496.951 J, highest energy at 53.729° and 306.271°, lowest at 126.271° and 233.729°, d03:L168, L658, L659) with I = 6 kg·m² at a midpoint of 400 rev/min. Answer: C_s = 0.047205; highest 42.876554 rad/s (409.441 rev/min) at 53.729° and 306.271°; lowest 40.899250 rad/s (390.559 rev/min) at 126.271° and 233.729° (d03:L179 to L181). Hints: (1) the angles come from the energy curve; (2) C_s first; (3) half of the spread each side of the midpoint.

**D03-P005 (worked, O3).** The flywheel of P003 runs at 31.415927 rad/s at 0°, where the stored energy is 0. Find the highest speed exactly and by the linearised form.
1. The highest stored energy is +412.256 J at 81.116° (d03:L17).
2. Exactly: ω_max² = ω_ref² + 2 × 412.256 / 1.075299 = 986.960440 + 766.773701 (d03:L384, L387), so ω_max = 41.877609 rad/s (d03:L91).
3. Linearised: ω_max ≈ ω_ref + 412.256 / (1.075299 × 31.415927) = 43.619509 rad/s (d03:L92).
4. The linearised form is 4.1595 % too high at the top (d03:L93): the speed changes too much for the straight-line estimate.
Check: time stepping follows the exact curve to 1.3e-12 of the speed (d03:L88).

**D03-P006 (practice, O3).** The previous topic's curve T = 600 + 250 sin θ − 100 cos 2θ N·m against its mean (highest energy +517.172 J at 161.414°, lowest −17.172 J at 18.586°, d03:L171), 200 rev/min at 0°, I = 3 kg·m². Answer: exact 27.989828 and 20.668842 rad/s; linearised 29.175000 and 20.670649 rad/s; the linearised top is 4.2343 % high (d03:L185 to L187). Hints: (1) E(0) = 0; (2) square, add 2E/I, take the root; (3) for the estimate add E/(I ω_ref).

**D03-P007 (worked, O3).** For P003's flywheel, find the time for one turn and the time-average speed, and compare it with the midpoint.
1. Time for a small turn dθ is dθ/ω; add them up over the turn: t_c = ∫ dθ/ω = 0.201557 s (d03:L78; ch:L272).
2. Time-average speed = 2π / t_c = 31.173300 rad/s (d03:L81).
3. It is 0.7723 % below the midpoint 31.415927 rad/s (d03:L83). For this curve the slow part of the turn takes the longer time; for another curve the time average can be above the midpoint (d03:L498).
4. With the sized flywheel of P001 the difference is only −0.0019 % (d03:L66).

**D03-P008 (practice, O3).** The preset with a flywheel of 2 kg·m² at a midpoint of 300 rev/min. Answer: C_s = 0.215060; band 28.037775 to 34.794078 rad/s; time for one turn 0.200441 s; time-average speed 31.346771 rad/s, 0.2201 % below the midpoint (d03:L191 to L195). The manuscript gives the time for one turn and asks for the gap; from the printed time it is 0.2200 % (d03:L720). Hints: (1) find C_s and the band first; (2) the time-average speed is the angle of one turn divided by the time; (3) one turn is 6.283185 rad.

**D03-P009 (worked, O4).** The preset machine is running at 60 rev/min at its fastest point, 81.116°, with a flywheel of 17.205 kg·m². Will it complete the turn? The manuscript gives E(θ) = 200 (1 − cos 2θ) − 37.5 sin 4θ J, so the stall angle can be found by trying angles (d03:L721 to L723).
1. ω_ref = 6.283185 rad/s; ω_ref² = 39.478418 (d03:L102, L388).
2. From the fastest point the energy falls by the whole fluctuation, 424.511 J, before it rises again.
3. The flywheel holds ½ I ω_ref² = 339.609 J (d03:L105), less than 424.511 J: it cannot.
4. The speed reaches zero where E has fallen by 339.609 J: at 162.247° (d03:L106; time stepping agrees, d03:L100, L107).
5. The smallest flywheel that completes the turn from this speed is 2 × 424.511 / 39.478418 = 21.506 kg·m² (d03:L103). That it equals the flywheel of P001 is a chance of the two speeds chosen, not a rule; the lesson says so (5.5-F3).

**D03-P010 (practice, O4).** The varying-load case of P004 at 100 rev/min at its fastest point (53.729°), I = 6 kg·m². Answer: it stalls at 97.463°; it would need 9.063 kg·m² (d03:L199 to L201). The manuscript gives E(θ) and finds the angle between 97° and 100° (d03:L724, L725). Hints: (1) find the energy the flywheel holds, ½ I ω²; (2) the speed reaches zero where the stored energy has fallen by that much; (3) try angles between 90° and 100° in the energy formula. The inertia field is labelled "Inertia the flywheel must exceed".

Practice problems also name their common mistakes; those wrong values are printed in the reference output (d03:L564 to L579).

**D03-P011 (worked, optional, FD-8).** Put the 21.506 kg·m² of P001 in a cast-iron rim (7200 kg/m³) of mean radius 0.45 m, its width twice its thickness. Find the mass, the section, the rim speed and the hoop stress.
1. m = I / R² = 106.202 kg (d03:L130).
2. A = m / (ρ 2π R) = 5216.86 mm²: 51.07 mm × 102.15 mm (d03:L131, L132).
3. v = R ω_max = 14.2785 m/s; σ = ρ v² = 1.4679 MPa (d03:L133, L134).
4. A limit of 6 MPa would allow 28.868 m/s (d03:L135).

**D03-P012 (practice, optional, FD-8).** 10 kg·m² in a steel rim (7850 kg/m³) of mean radius 0.3 m at 500 rev/min, width twice the thickness. Answer: 111.111 kg; 7509.08 mm² (61.27 mm × 122.55 mm); 15.708 m/s; 1.9369 MPa (d03:L204 to L208).

### 3.5 Assessment (route `assessment`)

Content blocks: `D03-P101` to `D03-P109` (kind `item`); the manuscript orders them by objective: P101, P102, P106, P103, P104, P105, P109, P107, P108, shown to the learner as Question 1 to Question 9. The manuscript writes hints for each item. Hints are not shown before the first Check of an item; after a wrong Check they are offered one at a time, with retry without penalty (master L1; 5.5-F24).

Nine items: three for O1, two for each of O2, O3 and O4. Plan 6.3 heading 7 asks for eight: four numeric with unit, a choice on doubling the inertia, "in total" against "above and below", mark the fastest point, and "will this machine complete the cycle?". The audit repair turned the choice on doubling into a factor question (P106), because the Overview guess and A001 already answer the doubling one, and added a second O3 item on the midpoint speed against the time average (P109) (5.5-F26). Numbers are new; wording `[New]`.

| ID | Objective | Kind | Wording | Answer | Slip feedback |
|---|---|---|---|---|---|
| D03-P101 | O1 | numeric | "A fluctuation of energy of 496.95 J, a flywheel of 8 kg·m² and a middle speed of 450 rev/min. Find the coefficient of fluctuation of speed." | 0.027973 (d03:L211) | 0.000307 (d03:L212): "The speed must be in rad/s, not rev/min." |
| D03-P102 | O1 | in total or above and below | "A fluctuation of energy of 1085.1 J. The speed must stay within 1.5 % above and below 360 rev/min. Find the inertia." | 25.449 kg·m² (d03:L215) | 50.898 kg·m² (d03:L216): "1.5 % above and below is 3 % in total." |
| D03-P106 | O1 | choice | "A machine's flywheel is replaced by one with three times the moment of inertia, and the middle speed is halved. The engine and the load stay the same. By what factor does C_s change?" Choices 1/3, 2/3, 4/3, 3/4 | 4/3 as large: C_s 0.02 becomes 0.026667 (d03:L680 to L682) | 1/3: the slower speed left out. 2/3: the speed not squared. 3/4: the factor upside down |
| D03-P103 | O2 | numeric and choice | "A fluctuation of energy of 534.34 J, a flywheel of 4 kg·m² and a middle speed of 250 rev/min. The stored energy is highest at 161.4° and lowest at 18.59°. Find the highest and lowest speeds in rad/s, and say where the shaft is fastest." | 28.731244 and 23.628633 rad/s; fastest at 161.414° (d03:L220, L221) | The two speeds swapped; the whole spread added each side: 31.282549 and 21.077328 rad/s (d03:L581); 18.59° chosen: the energy is lowest there |
| D03-P104 | O2 | mark the point | The energy curve of T = 800 + 300 sin 2θ + 200 cos θ N·m against a load equal to the mean. "Mark where the shaft is fastest." | 90° (d03:L224) | 38.95°, the largest torque (d03:L226): "That is where the torque is greatest. There the energy is still rising." 199.471° and 340.529°, the two lowest points (d03:L225, L654): "That is a lowest point, where the shaft is slowest." |
| D03-P105 | O3 | numeric | "For T = 1500 + 450 sin 3θ against 1500 + 180 sin θ N·m, the highest stored energy is 218.475 J. The shaft turns at 20 rad/s at 0°, with a flywheel of 2 kg·m². Find the highest speed exactly and by the estimate, and say how far the estimate is out." | 24.869165 rad/s; the estimate 25.461884 rad/s, 2.3833 % above (d03:L668, L670, L672) | The estimate given as exact: "Square the speed, add 2E/I, then take the root." 2.3279 %, divided by the estimate (d03:L673) |
| D03-P109 | O3 | numeric and choice | "A torque curve made of straight lines has a fluctuation of energy of 1085.1 J. The flywheel is 4 kg·m² and the middle speed 200 rev/min. One turn takes 0.30483 s. Find C_s, the time-average speed in rad/s, and the gap between it and the middle speed as a share of the middle speed, and say which is larger." | C_s 0.618409; time average 20.612096 rad/s; gap 1.5845 %; the middle speed is larger (d03:L689, L694 to L696) | C_s 0.006782, rev/min used (d03:L699); 20.94, the middle speed; 1181, degrees used (d03:L698); 1.612 %, divided by the average (d03:L697) |
| D03-P107 | O4 | complete the cycle | "A torque curve made of straight lines has a fluctuation of energy of 1085.1 J. The machine turns at 120 rev/min at its fastest point, 166.9°, with a flywheel of 10 kg·m². Will it complete the turn? Why?" Four choices, one of them that the load is larger than the engine's torque on average | No: it holds 789.568 J but the turn takes out 1085.058 J (d03:L237); 13.742 kg·m² must be exceeded (d03:L236); it stops at 300.265°, read from the energy curve (d03:L238) | "Yes, it is already turning": "Compare the energy it holds with the energy the turn takes out." 6.871 kg·m², the 2 left out (d03:L582) |
| D03-P108 | O4 | numeric | "An engine and load have a fluctuation of energy of 424.51 J. The middle speed is 150 rev/min. Any flywheel that can run at all must be heavier than what inertia?" | 0.860239 kg·m² (d03:L241) | 1.720479 kg·m² (d03:L242): "That gives C_s = 1." 0.430120 kg·m² (d03:L583): "That gives C_s = 4, which is past the limit." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

Content blocks (`draft/content.md`): see the line at the head of each of 3.1 to 3.5 and 3.7. The exact answer rule of each field is written there with its expected value and its reference line.

A numeric answer is right when |answer − expected| ≤ atol + rtol |expected| (master S4), where expected is the full-precision reference value. The manuscript prints answers to four significant figures (three for a small gap); in the comment after a field line, `digits` is the number of significant figures. Per quantity `[New]` (rtol 0.005, the plan's proposal, FD-5, where a percentage of the value is given):

| Quantity | Accepted band |
|---|---|
| Inertia | 0.005 kg·m² + 0.5 % |
| Speed | 0.01 rad/s or 0.1 rev/min, absolute |
| Coefficient of fluctuation of speed | 0.00005 + 0.5 % |
| Energy | 0.5 J + 0.5 % |
| Time | 0.0005 s + 0.5 % |
| A percentage | 0.005 percentage points + 0.5 % of the value |
| Mass; rim speed; stress | 0.005 kg, 0.005 m/s, 0.005 MPa, each + 0.5 % |
| Length of the rim section | 0.05 mm + 0.5 % |
| Angle | absolute: 0.1° for an extreme of a worked problem (either of two equal angles), 0.5° for a stall, 1° for the marked point of P104 (a planning figure; the graphical tolerance is for faculty, master S4) |

A speed may be wanted in rad/s or rev/min; the item says which. A typed value matches a listed slip when it passes the same rule with the slip value as the expected value; every listed slip lies outside the accepted band of its answer. Speeds take no relative band, because a half band about the midpoint is only a few rev/min: this replaces the tighter rule of revision 0.3 (5.5-F19, F27). The rim's section is not asked as a field.

### 3.7 Recap (route `summary`)

Content blocks: `D03-recap`.

Take-away (draft `[New]`): "The flywheel takes in and gives back the swing of energy of the previous topic. The heavier it is, the smaller the change of speed for the same swing. With the midpoint speed, I = ΔE / (ω² C_s) is exact."

| Formula | Meaning |
|---|---|
| ½ I ω² | Energy of the flywheel |
| ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s | Exact, with ω_mid the midpoint |
| C_s = (ω_max − ω_min)/ω_mid | Coefficient of fluctuation of speed (total spread) |
| I = ΔE / (ω_mid² C_s) | Sizing |
| ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I) | Speed at any angle, exact |
| ω ≈ ω_ref + [E(θ) − E(θ_ref)] / (I ω_ref) | Linearised from a known speed, approximate |
| ω ≈ ω_min + [E(θ) − E_min] / (I ω_mid) | Linearised with the middle speed, approximate |
| I > 2 [E(θ_ref) − E_min] / ω_ref² | Completes the cycle |

Common mistakes: a heavier flywheel lowers the fluctuation of energy; "2 %" read as 2 % each way; fastest at the largest torque; taking the time-average speed to be always below the midpoint. Limits of the model: rigid shaft, constant inertia, the torque curve taken at a steady speed (F7 measures the size on the engine rig with a light flywheel: 1.1 % of C_s), no friction. A flywheel evens the speed within a cycle; a governor changes the mean speed when the load changes (D11, plan 9). Four recall prompts `[New]`: "Why does a flywheel not add power?" "Where is the shaft fastest?" "When does the straight-line estimate fail?" "What does a machine need in order to finish a turn from a known speed?" Next: D05, the four-stroke cycle, sized with the same formula.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Workspace pattern plot-first (U2): stage = D02's energy plot above the speed plot, one angle axis, with the turning flywheel drawn beside them; instruction above, observation below in a fixed place; essential controls under the plots. Desktop: plots left, readouts and flywheel right. Mobile: instruction and prediction, plots, readouts, observation, controls, flywheel, More (5.5-F36). Guided shows only the activity's handle; Explore adds the controls of 2.2 (WD-1) |
| Visualization policy (U7) | `2d-only`: every quantity is a function of one angle; the flywheel drawing is a display of the angle only. No 3D dependency or asset. No Plant visit (DD-6) |
| Plot 1 (stored energy) | D02's energy plot (D02 4), with the extreme markers carried down to Plot 2 |
| Plot 2 (speed) | Speed in rev/min against crank angle in degrees (DR5), with the band from ω_min to ω_max shaded and labelled, the midpoint as a dashed line, the time-average speed as a dotted line in More. The linearised curve (the midpoint form of 2.4.6 for a midpoint statement, the speed-known form for a speed at an angle), when switched on, dashed and labelled "approximate" with a magnified difference inset. In a stall the curve ends at the stall angle with a marker "stops here" and no band. The axis is fixed per activity from the model's extremes over the activity's range, then printed (T1 computes it) |
| Flywheel drawing | A disc with a mark, turned to the cursor's angle; playback slowed with the badge "Slowed" (master U4); its size does not scale with I (a printed I instead), so no false visual claim is made (DR12) |
| Accessible alternative | The table of θ, E, ω exact, ω linearised (rad/s and rev/min) in More; the readouts announced on change; all values reachable by keyboard |
| Playback | 2.8 |
| Compare | A001 compares immutable runs of two inertias with the changed input named (U5) |
| Invalid and recovery | The sentences of 2.6; gaps at invalid quantities (U5); the last valid result stays, marked as the previous one; Reset this restores the activity's start |

The energy plot is D02's reusable part and waits on the shared plot contract (D02 5.5-F12).

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D03"; `modelId` `d03-flywheel-speed`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D-xy-ccw-v1`; `parametersSI` (I, the speed statement, and D02's parameters); `solverConfig` `{ rootTolRad: 1e-12, timeQuadrature: 'gauss10-halving20-between-breakpoints', plotStepDeg: 1 }`; `assumptions` (2.1 row Assumptions); `consumed` (D02's modelId, modelVersion and runId); `runId` (SHA-256 of the canonical snapshot of all of the above, as K02, D01 and D02 propose); the results of 2.5 with each Numeric's status and reason; the learner's prediction and observation text, marked as learner text.

**CSV numerical export** (one row per sample of 2.8, plus the extreme, crossing, stall and cursor rows marked in a `row` column): headers `row,theta_deg,theta_rad,E_J,omega_rad_per_s,omega_rev_per_min,omega_linearised_rad_per_s,flywheel_energy_J,time_from_ref_s,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); a metadata block of `# key,value` lines first repeats `runId`, `modelVersion`, `conventionId`, I, the speed statement, ΔE, ω_max, ω_min, ω_mid, C_s and the cycle time with their statuses. A quantity with no value is an empty cell with its status and reason, never 0.

**Print record:** objective, inputs, the two plots at the cursor, the readouts, the learner's observation, results, assumptions, conclusion.

**Import:** re-validate and re-solve under the current models (D03 and the consumed D02); reject unsupported versions, out-of-domain values and imported results or scores (E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Every fixture is independent of the eventual model: its numbers come from the two scripts. Speeds in rad/s with rev/min for reading.

| ID | Inputs | Expected | Source lines | Purpose |
|---|---|---|---|---|
| D03-F0 | I = 2 kg·m², speeds 9 and 11 rad/s | ΔE 40 J; ω_mid 10 rad/s; C_s 0.2 | d03:L8 to L11; ch:L233 | The starter's hand-check (kept) |
| D03-F1 | D02 preset (ΔE 424.511068 J), midpoint 300 rev/min, 2 % in total | I 21.505982 kg·m²; 31.101767 to 31.730086 rad/s (297.000 to 303.000 rev/min); ½ I ω_mid² 10612.777 J; above-and-below reading 10.752991; 0.5 I and 2 I give C_s 0.04 and 0.01; what-if table; limit 0.215060 kg·m² | d03:L19 to L45; ch:L237 to L250 | Sizing; A001; P001; P106 |
| D03-F2a | The sized flywheel, midpoint stated | ω_max 31.730086 at 81.116°, ω_min 31.101767 at 8.884°; linearised within 1.5708e-3 rad/s (0.0050 %); t_c 0.200003786 s; time mean 31.415332 rad/s (−0.0019 %) | d03:L50 to L66; ch:L252 to L262 | Speed curve; A002 |
| D03-F2b | I = 1.075299 kg·m², midpoint stated | C_s 0.4; 25.132741 to 37.699112 rad/s; linearised within 0.62832 rad/s (2.0000 %); t_c 0.201556631 s; time mean 31.173300 rad/s (−0.7723 %) | d03:L67 to L83; ch:L263 to L273 | P003, P007 |
| D03-F3 | I = 1.075299 kg·m², 31.415927 rad/s at 0° | Exact 41.877609 / 31.051019 rad/s; linearised 43.619509 / 31.053138 (+4.1595 %, +0.0068 %); C_s 0.296909 about the midpoint 36.464314 | d03:L88 to L95; ch:L277, L278 | P005 |
| D03-F4 | 60 rev/min at 81.116°, I = 17.204786 kg·m² (0.8 of the limit) | Limit 21.505982 kg·m²; holds 339.6089 J; `event-limited`, `D03.stall` at 162.2474° (time stepping: after 0.4228 s) | d03:L100 to L107; ch:L280 to L283 | Stall; A003; P009 |
| D03-F4b | 90 rev/min at 81.116°, I = 8 kg·m² (proposed replacement preset, 5.5-F3) | Limit 9.558214 kg·m²; holds 355.306 J; stall at 165.485°; at 0.8 of the limit 162.247° at any speed | d03:L108 to L113 | Breaks the plan's coincidence |
| D03-F5 | Midpoint 60 rev/min, I = 4.838846 kg·m² | 2 I ω² 382.0600 J < 424.511 J; formula's C_s 2.222, ω_min −0.6981 rad/s; `infeasible`, `D03.no-running-speed` | d03:L118 to L123; ch:L285 | Cannot hold speed |
| D03-F6 | Rim, 21.506 kg·m², R 0.45 m, 7200 kg/m³, width twice the thickness (optional) | m 106.202 kg; A 5216.9 mm² (51.07 × 102.15 mm); v 14.2785 m/s; σ 1.4679 MPa; 6 MPa allows 28.868 m/s | d03:L128 to L135; ch:L287 to L290 | P011 |
| D03-F7 | Engine rig of D02-F5, I = 0.05 kg·m², 100 rad/s | Usual: ΔE 28.1527 J, 97.1847 to 102.8153 rad/s, C_s 0.056305; with the moving mass 97.2154 to 102.7846, C_s 0.055693; +1.1002 %; largest m x′² 0.001385 kg·m² | d03:L140 to L149; ch:L293 to L295 | Size of the idealisation (reference-only) |
| D03-F7b | D05's preset (ΔE 870.870536 J), 4 % in total at 1500 rev/min | I 0.882376 kg·m²; 1470 to 1530 rev/min | d03:L154 to L159; ch:L307, L315 | The result D05 cites |
| D03-F8 | D02-F3 curve (ΔE 1085.058 J), 240 rev/min, 3 % | I 57.260109 kg·m²; 236.400 to 243.600 rev/min | d03:L174, L175 | P002 |
| D03-F9 | D02-F2 curve (ΔE 496.951 J), I 6, midpoint 400 rev/min | C_s 0.047205; 42.876554 at 53.729°, 40.899250 at 126.271° | d03:L178 to L181 | P004 |
| D03-F10 | D02-F13 curve, 200 rev/min at 0°, I 3 | Exact 27.989828 / 20.668842; linearised 29.175000 / 20.670649; +4.2343 % | d03:L184 to L187 | P006 |
| D03-F11 | D02 preset, I 2, midpoint 300 rev/min | C_s 0.215060; 28.037775 to 34.794078; t_c 0.200441228 s; time mean 31.346771 (−0.2201 %) | d03:L190 to L195 | P008 |
| D03-F12 | D02-F2 curve, 100 rev/min at 53.729°, I 6 | Limit 9.063294 kg·m²; holds 328.987 J; stall at 97.4628° | d03:L198 to L201 | P010 |
| D03-F13 | Rim, 10 kg·m², R 0.3 m, 7850 kg/m³, 500 rev/min (optional) | 111.111 kg; 7509.08 mm² (61.27 × 122.55 mm); 15.708 m/s; 1.9369 MPa | d03:L204 to L208 | P012 |
| D03-F14 | ΔE 496.951 J, I 8, 450 rev/min | C_s 0.027973; rev/min slip 0.000307 | d03:L211, L212 | P101 |
| D03-F15 | ΔE 1085.058 J, ±1.5 % about 360 rev/min | 25.448937 kg·m²; slip 50.897874 | d03:L215, L216 | P102 |
| D03-F16 | ΔE 534.344 J, I 4, 250 rev/min | C_s 0.194905; 28.731244 at 161.414°, 23.628633 at 18.586° | d03:L219 to L221 | P103 |
| D03-F17 | D02-F12 curve | Fastest at 90°, slowest at 199.471° and again at 340.529°; largest net torque at 38.95° | d03:L224 to L226, L654 | P104 |
| D03-F18 | D02-F2 curve, 20 rad/s at 0°, I 2 (data of the audit repair) | Exact top 24.869165; linearised 25.461884 (+2.3833 %); bottom 11.023822 | d03:L668, L670, L672, L674 | P105 |
| D03-F19 | D02-F3 curve, 120 rev/min at 166.875°, I 10 | Limit 13.742426; holds 789.568 J; stall at 300.265° | d03:L235 to L238 | P107 |
| D03-F20 | D02 preset, midpoint 150 rev/min | Lightest 0.860239 kg·m²; slip 1.720479 | d03:L241, L242 | P108 |
| D03-F21 | D02-F3 curve at 240 rev/min: 57.260109 and 4.294508 kg·m² (C_s 0.4) | Breakpoints 0, 11.667, 60, 150, 166.875, 180, 240, 330, 360°; t_c 0.249958897 and 0.251379988 s; time mean 25.136874 and 24.994771 rad/s | d03:L393 to L409 | Cycle time on straight lines |
| D03-F22 | A press stroke: steady 24 N·m against 400 N·m on the first 6 % of 3240°; 270 rev/min; 10 % in total; then 0.15 of that inertia stated at 0° | ΔE 1275.737945 J; I 15.957936; t_c 2 s, punch 0.12 s; smallest 3.191587 kg·m²; stall 145.800° after 0.18 s | d03:L416 to L429 | Jumps; D06's case shape |
| D03-F23 | `timeFromRefS`: preset with C_s 0.02 and 0.4 (midpoint), F3, F4, and 90 rev/min at 81.116° with I = 12 | Times to 90, 180, 360°; F3 to 180°; F4 stall 0.422802 s and to 120°; on to 0° of the next turn 0.718529 s | d03:L434 to L455 | Time axis |
| D03-F24 | `speedAfter`: 30 kg·m², 320 rev/min, 6240 J given, taken back, 17000 J and all it holds | 33.510322 → 26.588374 → 33.510322 rad/s; `event-limited`, `D03.stall` twice | d03:L503 to L510 | Time schedule |
| D03-F25 | Preset, 60 rev/min at 81.116°, I exactly the smallest | Stall angle 188.884°; time to it not finite | d03:L468 to L472 | The limit |
| D03-F26 | T − T_L = −400 sin θ + 200 sin 2θ N·m, 300 rev/min, C_s 0.4 | ΔE 800 J; I 2.026424; t_c 0.192899 s; time mean 32.572476 rad/s, +3.6814 % | d03:L493 to L498 | Time mean above the midpoint |
| D03-F27-1 to F27-4 | I = 0; speed 0; C_s = 2 in `inertiaFor`; θ_ref = Θ | `invalid-input` with `D03.inertia-out-of-range`, `D03.speed-out-of-range`, `D03.fluctuation-out-of-range`, `D03.angle-out-of-range` | d03:L588 to L591 | Refused inputs |
| D03-F28 | Preset ΔE; the sized flywheel at 300 rev/min, then three times its inertia at 150 rev/min | C_s 0.02, then 0.026667; ratio 1.333333 | d03:L680 to L682 | P106 |
| D03-F29 | D02-F3 curve, I 4, midpoint 200 rev/min | C_s 0.618409; t_c 0.304835 s; time mean 20.611759 rad/s (−1.5861 %). The learner's 1.5845 % comes from the printed time 0.30483 s (d03:L694 to L696) | d03:L689 to L693 | P109 |

Model tests compare at rtol 1e-9 for speeds and inertias, 1e-8 for cycle time, time-mean speed and time from the reference angle, 1e-6 rad for stall angles (plan 6.3 heading 8). The same fixtures as data: `draft/fixtures.json`.

### 5.2 Reference execution, properties and browser scenarios

**Executed (22 December 2026, Python 3.11, `py -3.11 -B`):** `reference/d03_reference.py --write` then `--check`: "output file identical", exit 0; two `--write` runs give byte-identical files. Every quantity by two routes written separately in the script: the midpoint identity against bisection of the band on the definition of the midpoint; the energy balance against fourth-order Runge-Kutta time stepping (whole curve, end speed, cycle time, stall angle); the no-running limit in closed form against bisection on C_s = 2; Simpson's rule of dθ/ω against time stepping; the engine with its moving mass by the energy equation against Runge-Kutta in angle; the hoop stress against a half-rim force balance by quadrature; D02's fluctuation (recomputed here) by crossings against a direct search. No route pair differs beyond its tolerance (d03:L378); the largest disagreement for each quantity is listed (d03:L342 to L376); the largest, 2.1e-9 for the smallest inertia found by scanning for a stall, is within its stated 1e-7 (d03:L357). 85 of 85 chapter values cited print the same digits (d03:L332); three notes are not discrepancies (d03:L334 to L337; 5.4).

**Executed again (24 December 2026, revision 0.3):** `--write` then `--check`, "output file identical", exit 0. Lines 1 to 388 are unchanged; sections 15 to 26 are new: cycle times on two straight-line curves against time stepping and against a closed form, the time from the reference angle against time stepping, the stall angle by breakpoints against the scan, `speedAfter` against bisection, the near-limit accuracy of two quadratures, the counterexample on the time mean, the lesson's intermediate values and the refused inputs. No route pair differs beyond its tolerance (d03:L619).

**Executed again (24 December 2026, audit repair of 0.3):** `--write` then `--check`, "output file identical", exit 0; `--fixtures` twice gives byte-identical files. Seven labels were changed in place (lines 42, 43, 228, 238, 472, 554 and 627; no value changed) and sections 27 to 33 are new: the two forms of the estimate with their gaps, the second extremes, the new data of P105, P106 and P109, and values the repaired lesson quotes. No route pair differs beyond its tolerance (d03:L756).

**Executed (24 December 2026, runtime wave 1):** `tests/model.test.ts` run alone with vitest: 48 tests passed. It reads `draft/fixtures.json` in place and checks all 36 fixtures within each fixture's own tolerance, the property tests below and the input rules no fixture covers. The five `referenceOnly…` values of F7 (the engine with its moving mass, 2.4.11) are not compared: the model does not compute them. Values that are not model outputs (the figures of a listed slip, F5's formula values, F6's speed at 6 MPa) are worked in the test from the model's outputs. No fixture, reference output or tolerance was changed. ESLint on the two files and `tsc --noEmit` over the project: clean (catalogue files generated before the new files existed; D01 5.5-F38 applies here too).

**Not executed at that date:** any content, browser, accessibility or export test (none existed); the whole unit suite, `npm ci`, `npm test` and builds (not run, by instruction). No independent review of the script or the model (FD-14).

**Property tests (for T2):** ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s; ω_max and ω_min at D02's extreme angles; C_s × I constant at a fixed ω_mid; C_s × ω_mid² constant at a fixed I; the linearised curve meets the exact one at both extremes for the midpoint statement; time mean ≤ angle mean (not necessarily ≤ midpoint); `timeFromRefS` at Θ with a midpoint statement equals the cycle time; `speedAfter` with E then −E returns the speed; `speedAfter` with E = E(θ_ref) − E(θ) equals the speed curve at θ; with a speed at an angle, the curve is unchanged by a whole cycle; stall angle at 0.8 I_min from the fastest point independent of ω_ref; the speed at the end of a full cycle equals the start.

**Browser scenarios (for T2):** the initial paused preset of 3.3; A001 to A003 with their observations (A003 from 90 rev/min and 12 kg·m²); a flywheel below the limit shows the 2.6 sentence and ends the curve at the stall; switching the linearised curve; export JSON and CSV and re-import; hidden tab pauses Play; mobile order; reduced motion; keyboard reach of every readout.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Concepts | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| O1 | C1, C2, C3 | A001 | P001, P002 | P101, P102, P106 | F0, F1, F7b, F8, F14, F15, F28 |
| O2 | C4 | A002 | P003, P004 | P103, P104 | F2a, F2b, F9, F16, F17 |
| O3 | C5 | A002 | P005 to P008 | P105, P109 | F2a, F2b, F3, F7, F10, F11, F18, F29 |
| O4 | C6 | A003 | P009, P010 | P107, P108 | F4, F4b, F5, F12, F19, F20 |
| Optional | C7 | — | P011, P012 | — | F6, F13 |
| Model and consumers (revision 0.3) | — | — | — | — | F21, F22, F23, F24, F25, F26, F27 |

### 5.4 Source answer discrepancies and rights

No source answers exist (1.4). Repository values: every chapter value cited agrees to its printed digits (d03:L332). Three notes (d03:L335 to L337): (a) the chapter prints the angle of the largest exact-minus-linearised difference as 224.9° (ch:L255); the preset repeats every half turn, so it occurs at 44.89° too (d03:L60), and this file names both; (b) the smallest inertia of the stall case (ch:L281) equals the sized inertia of F1 by a coincidence of the chosen speeds (plan 6.3 heading 5; 5.5-F3); (c) the chapter's "+1.100 % of the coefficient" (ch:L294) is the usual coefficient's excess over the with-mass one, relative to the with-mass one (d03:L148). Rights: all numbers newly authored; no figure or text from outside the repository.

### 5.5 Findings

Recorded, not fixed: each needs the owner or the plan's author.

| ID | Finding | Affects |
|---|---|---|
| 5.5-F1 | The D01 to D06 plan gives D03 Guided and Explore controls (plan 6.3 heading 6); the D07 to D12 part uses one mode (D01 5.5-F1). No chapter SSOT chooses one rule for the family | WD-1 (open); 2.2, 3.3, 4 |
| 5.5-F2 | **Settled (revision 0.3).** D02 finding F15: plan 6.3 heading 8 has D03 integrate the cycle time "by Simpson's rule on D02's grid", and D02 declared no grid. D03 proposed `breakpointsRad[]`; D02 revision 0.3 offers it (D02 2.4.14) and declares no sampling grid (D02 5.5-F25). D03 builds its own nodes between the breakpoints | 2.1, 2.3, 2.4.10, 2.8 |
| 5.5-F3 | The plan notes that the sized inertia of group A and the smallest inertia of group C are the same number, 21.505982 kg·m² (d03:L28, L103), and asks that one preset change at T1. This file takes F4b for group C (WD-4): 90 rev/min and 8 kg·m² (limit 9.558214, stall at 165.485°, d03:L110 to L112). Revision 0.3 carries it into activity A003, which in revision 0.2 still used 60 rev/min; the worked problem P009 keeps the plan's case and says the equality is chance. At 0.8 of the limit the stall angle is 162.247° whatever the speed (d03:L113) | WD-4; 3.3 A003, 3.4 P009 |
| 5.5-F4 | The plan's `smallestInertiaToCompleteCycleKgM2` is one plain number for two different limits: ΔE/(2ω_mid²) for a midpoint statement and 2[E(θ_ref) − E_min]/ω_ref² for a speed at an angle. Renamed `smallestInertiaKgM2` here, defined per statement | 2.5 |
| 5.5-F5 | D02's `'areas'` kind gives only the swing of energy, not E(θ); the speed curve, the at-angle statement and the cycle time cannot be found from it. The plan does not say | 2.2, 2.6 |
| 5.5-F6 | **Closed (revision 0.3).** For a straight-line curve E(θ) is piecewise quadratic and 1/ω has a kink wherever the net torque jumps. With D02's breakpoints as nodes the cycle time of D02-F3 agrees with time stepping to 1.1e-11 and of a press stroke with its closed form to 5.6e-16; ignoring the corners on equal cells errs by at most 4.7e-10 (continuous torque, 1000 cells) and 6.8e-8 (with jumps, 1002 cells) (d03:L394 to L423). Fixtures F21, F22 | 2.4.10, 2.8, 5.1 |
| 5.5-F7 | The plan's limiting states say "coefficient 2 or more" for no running speed; at exactly the limit the lowest speed is zero. This file treats equality as `infeasible` (midpoint) and `event-limited` (at an angle) | WD-3; 2.6 |
| 5.5-F8 | FD-9 (coefficient as total spread; midpoint mean speed) is open; the whole sizing rests on it. Plan 3 also suggests naming the "coefficient of steadiness" (1/C_s) once | 2.4.3, 2.4.5, 3.7 |
| 5.5-F9 | The plan's D03Run lists `cycleTimeS` and `timeMeanSpeedRadS` as Numeric; in a stall they have no value, which the plan does not say | 2.5, 2.6 |
| 5.5-F10 | The plan's rim fixture (51.07 mm × 102.15 mm) assumes a width twice the thickness without saying so; the shape is an input here. FD-8 also asks what share of the inertia the rim holds | 2.2, 2.4.12, P011 |
| 5.5-F11 | Plan 6.3 heading 6 makes "how the speed is stated" an Explore control, but group C (A003) needs the at-angle statement in Guided mode. Here A003's preset sets it | 2.2, 3.3 |
| 5.5-F12 | **Settled (revision 0.3).** D06's press cycle on the flywheel shaft is 3240° (ch:L391) and D02 0.2 stopped a harmonic curve at 8π. D02 0.3 sets one bound for every curve kind, 0 < Θ ≤ 100π (D02 5.5-F22) | 2.2, 2.7 |
| 5.5-F13 | **Closed in part (revision 0.3).** D05's specification 0.3 has read this file, consumes `inertiaFor` and records the 0.882376 kg·m² (d03:L158; D05 2.3, 5.5-F10). Still open: both are drafts and the helper is not built | 2.7 |
| 5.5-F14 | The plan's D03 initial state rounds the band to 296.77 to 303.23 rev/min; the model gives 296.7741 to 303.2259 (d03:L40). Not a discrepancy; the learner text reads the model | 3.3 |
| 5.5-F15 | The plan lists 9 fixtures; the objectives, solved problems and assessment need 15 more cases (F4b, F7b, F8 to F20). Their numbers are new and unreviewed | 5.1; FD-14 |
| 5.5-F16 | **Adopted (revision 0.3).** D06 5.5-F2 (i): the pure helper `speedAfter(speedBeforeRadS, energyGivenJ, inertiaKgM2)` beside `inertiaFor`, for a time schedule that has no torque curve. A negative energy is taken in; if the flywheel does not hold the energy given, `D03.stall` | 2.2, 2.4.14, 2.5, 2.6; F24 |
| 5.5-F17 | **Adopted (revision 0.3).** D06 5.5-F2 (ii): `D03Query.timeFromRefS`, so that the integral of D03's speed has one owner. The plan's `D03Query & { timeS }` is not used. The reference angle is θ_ref, or 0 for a midpoint statement; the value goes on into the next turn for θ before it | 2.4.13, 2.5, 2.6; F23, F25 |
| 5.5-F18 | **Corrected (revision 0.3).** Revision 0.2 said the time-average speed lies below the midpoint because the shaft spends longer at low speed, and listed "time mean ≤ midpoint" as a property test. Only "time mean ≤ angle mean" holds. For −400 sin θ + 200 sin 2θ N·m the time mean is 3.6814 % above the midpoint (d03:L498) | 1.3, 2.4.10, 3.2 C5, 3.4 P007, 5.2; F26 |
| 5.5-F19 | **Corrected (revision 0.3).** The smallest inertia and `inertiaFor` can be 0, so their sign is "≥ 0"; the control table cited a finding 5.5-F17 that did not exist (now F11); activity A003 did not follow WD-4; the answer rule said every slip lies far outside 0.5 %, which is false for a time-average speed against the midpoint (0.22 % in P008) and close for P105 (0.59 %), so those speeds now have a tighter rule | 2.2, 2.5, 3.3, 3.6 |
| 5.5-F20 | **Changed (revision 0.3).** The method follows D02's breakpoints: the stall angle is found piece by piece, not by a 36000-cell scan (which misses the case exactly at the limit, d03:L470), and the time integrals use nodes clustered towards the breakpoints, because a fixed 20000 cells errs by 4.6e-3 at C_s = 1.999 (d03:L486). D06 2.3 and 2.8 still speak of the 36000-cell scan (D06 not edited) | 2.1, 2.4.8, 2.4.10, 4.1; WD-2 |
| 5.5-F21 | **Adopted (revision 0.3).** D02 revision 0.3's changes that reach D03: breakpoints (F2); one cycle bound (F12); an engine curve over 2π or 4π; the `'sum'` kind; no coefficient of fluctuation of energy at negative work (only the C_E form of sizing needs one); `d02Query` after a jump and on `'areas'` | 2.2, 2.3 |
| 5.5-F22 | **What other drafts ask of D03 (revision 0.3 search of `topics/*/SSOT.md`, the chapter plans and the D04, D05 and D11 revisions 0.3 on branch `claude/phase-b-governors`).** Taken up: D06 5.5-F2 (F16, F17). Corrected from D04 5.5-F20: D04 sizes no flywheel and is no longer listed as a consumer. Already met: D05's use of `inertiaFor` (F13); D11's contrast of a flywheel with a governor matches 3.7 (D11 offers a sentence D03 may quote; D03 keeps its own words). D06 5.5-F8 (its own `D06.stall` with `D03.stall` as cause) asks nothing of D03. D01, D07 to D10 and D12 ask nothing. No request is refused | 2.7 |
| 5.5-F23 | **Corrected (audit repair).** The 0.0050 % and 2.0000 % figures belong to the midpoint form of the estimate, which only this file gave; the lesson taught the speed-known form, whose largest gap from the slowest point is 0.0202 % and 10.0000 % (d03:L637, L645). The lesson now teaches both and quotes each figure with its form; the Figure 3 text alternative follows | 2.4.6, 3.2 C5, 3.3 A002, 3.7 |
| 5.5-F24 | **Reconciled with the master, for the owner to see (audit repair).** Revision 0.3 showed assessment hints only in the review after submit. Master L1 asks for actionable hints and retry without penalty, so: hints are not shown before the first Check of an item; after a wrong Check they are offered one at a time, with retry without penalty | 3.5 |
| 5.5-F25 | **For the owner (audit repair).** The Overview now shows "about 45 minutes", the unmeasured figure of 1.1. Master L1 asks the Introduction for estimated effort, while the title bar (U2) shows only an approved duration; the owner may still remove the line | 1.1, 3.1 |
| 5.5-F26 | **Changed (audit repair).** P106 asked the Overview's own doubling question under O3: it is now an O1 factor question (F28). P109 is new for O3 (F29). P105 has new data (dividing by the estimate passed the old tolerance), and F18 changes with it. F17 gains the second lowest angle. F19's purpose no longer says "beyond one turn". Dimensionless fixture values carry `"unit": "1"` | 1.2, 3.5, 5.1, 5.3 |
| 5.5-F27 | **Changed (audit repair).** Four significant figures in the lesson; speeds take an absolute band; percentages in percentage points; the unit wanted for a speed said in each problem; angles that occur twice stated or accepted twice; one name, "the engine rig", defined at first use | 3.4, 3.6 |
| 5.5-F28 | **Runtime wave 1.** 2.6 named no code for an entry the model does not take, an unknown speed statement, a negative swing given to `inertiaFor`, a rim outside 2.2, or a query of a run with no curve. Added `[New]` `D03.unknown-field`, `D03.speed-kind-unknown`, `D03.energy-out-of-range`, `D03.rim-out-of-range`, `D03.no-speed-curve`. A missing entry is `D03.not-finite` | 2.6; faculty or owner |
| 5.5-F29 | **Runtime wave 1.** 2.1 takes the cycle time and time-mean speed away from a stalled run but did not say what its highest, lowest and midpoint speeds or C_s are. The model gives them no value: a machine that stops has no cycle to take extremes over. A query before the reference angle is in the next turn (2.4.13), so in a stalled run it has no value | 2.6; owner |
| 5.5-F30 | **Runtime wave 1, for wave 2.** The cycle time costs about 400 stored-energy queries for each piece between breakpoints. The lesson's curves have a few pieces and take well under a second in the tests; a harmonic of high order over many turns, which D02 accepts, has thousands of pieces and its time was not measured | 2.4.10; wave 2 (a worker, or a lower limit) |
| 5.5-F31 | **Runtime wave 2.** Two slips of P002 give answers (0.6279 and 0.5726 kg m2) closer together than the tolerance of the field, so one value cannot be told from the other. Both now have the same reply, which names both causes; the manuscript carries it | 3.4, 3.6; owner |
| 5.5-F32 | **Runtime wave 2.** Three printed steps of the manuscript were one unit out in the last place when worked from unrounded values (P005: 766.77 and 1753.73; P004: 0.9887). Corrected. P008 and P109 give the time of one turn, and their time-average speed and gap are worked from that printed time, as the manuscript does | 3.4, 3.5 |
| 5.5-F33 | **Runtime wave 2, provisional.** The Overview quotes the coefficient with the moving mass of the engine rig (0.05569) and its share of excess (1.1 %). The model has no moving-mass computation, so the two numbers are typed constants in the lesson and a test compares them with the reference | 2.5; owner |
| 5.5-F34 | **Runtime wave 2, provisional.** Screen choices the specification leaves open, taken as in G01: speed plotted in rev/min with the estimate and a magnified gap inset; axes held still over a guided activity; playback six seconds for a cycle, badge "Slowed"; the estimate shown at the cursor only when asked for; a flywheel drawn as a disc with a mark, its size saying nothing of the inertia | 3.3; owner |
| 5.5-F35 | **Runtime wave 2.** Three readings the pages need and the model did not give are added to it, each with a fixture test: the largest net torque, the largest gap of the straight-line estimate, and the rim speed at a given hoop stress | 2.4; owner |
| 5.5-F36 | **Audit repair of the screens.** On a phone the instruction and the prediction stand above the plots. The drawings, which nobody drags, no longer take a finger's scrolling. No number in a table breaks between its digits | 4; owner |
| 5.5-F37 | **Audit repair of the screens, provisional.** What answers an open prediction (the observation, the Why and More texts, and the items named here) waits until the learner has predicted or has done the action; it never needs the prediction. A001: the flywheel has been changed; until then the speed plot is not drawn. A002: the cursor has been to 270°, past both fastest and both slowest points; until then the speed curve and its estimate are drawn only as far as the cursor has been, without the lines from the highest and lowest energy, and the table is not shown. A003: a flywheel that stops the machine has been tried; until then the table and the smallest inertia are not shown | 3.3, 4 plot rows; owner |
| 5.5-F38 | **Audit repair of the screens.** The Overview no longer repeats the time, the objectives and the prerequisite that the shared page prints, and no longer says before the guess that a flywheel cannot remove the swing of energy or that a heavier one lends the same energy for a smaller change of speed | 1.3, 3.1; owner |
| 5.5-F39 | **Audit repair of the screens.** One name for each quantity in learner text, objective titles and the model's sentences included: "middle speed" and "straight-line estimate". Symbols take true Unicode subscripts where Unicode has them (ωₘₐₓ, ωₘᵢₙ, Eₘₐₓ, Eₘᵢₙ, Cₛ). ω_mid, ω_ref, θ_ref, E_ref, t_c, C_E, T_L, N_mid and N_ref keep the underscore, a limit of the shared pages | 1.2, 2.6; owner |
| 5.5-F40 | **Audit repair of the screens.** The two marked answers of P109 that come from the printed cycle time, the time-average speed and its gap, are now outputs of the model (`timeMeanFromCycle`), tested against the fixtures' written values. The engine-rig curve of Explore carries the inertia forces of its own speed, 100 rad/s, whatever speed is set; a note on screen says so | 2.7, 3.5; owner |
| 5.5-F41 | **Recorded, not changed.** The plots sample every 2°, not the 1° of 2.8. The middle-speed control is offered in Explore only, not in the Guided activities. Some percentages and shares (the time average against the middle speed, the swing as a share of the energy held, the errors of the estimate, the gap worked in P008) are formed in the topic's view, content and lesson files from the model's outputs | 2.2, 2.8; owner |
| 5.5-F42 | **Recorded, not built.** The saved written observation (3.3), the JSON and CSV export, the print record and the import (4.1; master E1) do not exist | 3.3, 4.1; owner |
| 5.5-F43 | **Recorded, not changed.** The run adapter records `solverConfig` `{ timeHalvings: 20, limitRelTol: 1e-12, plotStepDeg: 2 }` with the D02 model version, not the settings written in 4.1. A saved run is accepted by the adapter's own replay (tested); this model has no other snapshot check | 4.1; owner |
| 5.5-F44 | **Phone order, looked at on 390 and 320 px screens.** In the order of 4, Play, Reset this and Compare and the flywheel that Play turns stood after the readouts and the observation, several screens below the plots. Below 800 px the three buttons now stand directly under the plots and the activity’s handle, with the flywheel beside them; the flywheel for the allowed change stands under the control for the allowed change; in Explore the inertia, the crank angle, the estimate button and then Play and the flywheel come first under the plots, before the choice of torque curve and of the given speed. Next stays at the end. The order of the page changes with them, so a keyboard and a screen reader follow the same order. From 800 px nothing moved. This departs from 4, which puts the controls after the readouts and what is seen, and the flywheel after them, on a phone; the guess stays above the plots | 3.3, 4 |

## 6. Implementation and readiness

**Runtime wave 1 (24 December 2026):** draft-labelled, preview-only build on the owner's instruction "now start the runtime implementation for these topics", as the coordinator reads it. `model.ts` and `tests/model.test.ts` exist. It approves nothing and qualifies nothing; T0 and every readiness gate stay BLOCKED. `topic.ts` (draft) lists D02 in `modelDependencies`; `Lab.tsx` is a placeholder that draws nothing, and the topic is in no build. The search synonyms in `topic.ts` are `[New]` (1.1 and 1.2 list none). The manifest writes the objectives O1 to O4 as LO1 to LO4, the only IDs the catalogue schema accepts.

**Runtime wave 2 and the audit repair of the screens:** the lesson screens exist as a preview-only draft: `lesson.ts`, `content.ts`, `view.ts`, `run.ts`, `Lab.tsx`, the Experiment, the plots, the figures and the two drawings, with tests of the model, the view, the content, the screens and a browser (`tests/README.md`). No Plant visit. The figures are drawn by the code, not stored in `assets/`; the tests read `draft/fixtures.json`, not a separate `tests/reference.json`. The topic is in no production build.

**29 December 2026:** the phone order of the Experiment (5.5-F44). No model equation, fixture, expected value, tolerance or sentence a learner reads changed.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. Numbers computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FD-14) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, X-3, FD-1); FD-5, FD-8, FD-9, FD-13; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The topic's own model, view, content and screen tests pass when run alone. The whole unit suite was not run, and no independent reviewer has read the model or the content |
| Integrated browser/UX/accessibility | BLOCKED | The topic's browser specs were run in Chromium, Firefox and WebKit and the two shared sweeps in Chromium, on a temporary local preview admission. No assistive technology or user test |
| Performance/security/export | BLOCKED | Not executed; the export contract of 4.1 is neither built nor reviewed (5.5-F42) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions; T2 also waits on DD-8 and on the D02 draft |
| Phase B drafting | DRAFTED (not a gate) | Phase B (draft/content.md, draft/fixtures.json) drafted on the owner's instruction of 24 December 2026, 'resume the task and finish fully'; repaired the same day after an independent audit of the draft (not a scope review, source check or faculty approval); T0 and every gate remain BLOCKED. Checks run after the repair: reference `--check` identical; answers and slip values 97 of 97 found in the reference output; solution-step numbers 261 of 261 found; 36 fixtures with 193 values, each matching its cited line at the precision printed there; 56 numeric answer fields accept the printed answer and reject their 41 listed slips; 363 line citations of this file in range |

Record of this revision: baseline `8a9f556`, branch `claude/content-d03` cut from the D02 draft head `f9bfdb7`, master revision 0.11. Revision 0.3, the Phase B draft files and the audit repair of 0.3 were made on branch `claude/phase-b-engine`; revision 0.3 was built over `cfc400d`. No reviewer, lock, CI run, artifact or URL exists for D03.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions DD-1 to DD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| DD-1 Chapter placement | Keep `chapters/CH06-dynamics/`; decide the split later | Header, 1.1 | Change the path in the header and 1.1 |
| DD-2 Queue and teaching order | Follow the master queue (D03 after D02); teaching order D01, D02, D03, D05, D04, D06 | 1.3 Transfer, 3.7 Next | Change the next-topic link |
| DD-3 Speed-free exports; rest | Not used by D03 | — | — |
| DD-4 Limits | Keep every engine case inside the M04 limits | F7 | — |
| DD-5 Clockwise | Refuse | 1.2, 2.1 | Add a mirrored convention |
| DD-6 Plant visit | None now | 4, 6 | Add a station section |
| DD-7 Failure value | A failed quantity inside a run, never zero; `infeasible` for no running speed, `event-limited` for a stall, as the plan proposes | 2.1, 2.5, 2.6, F4, F5 | Rename the statuses in 2.6 and the fixtures |
| DD-8 Build waits for the K run contract | Yes for T2; T1 need not wait | 6 | — |
| DD-9 Private prototype | Ignore until supplied | — | Review under master L4 |
| DD-10 Force arrow kind | Not used by D03 | — | — |
| DD-11 Chapter SSOT | After faculty have seen the plan's sections 3 and 4 | Header | Move shared rules to a chapter SSOT |
| DD-12 Five-student test | Applies | 1.1 Duration | Remove the measured-duration line |
| WD-1 Modes `[New]`, **open** | Guided and Explore (master default; plan 6.3) rather than the D07 to D12 part's one mode (5.5-F1). Kept open: to be settled for the whole family | 2.2 Controls, 3.3, 4 | Rewrite 3.3 for one mode with an optional unmarked guess |
| WD-2 Time quadrature `[New]` (revision 0.3) | The integral of dθ/ω piece by piece between D02's breakpoints, on parts that halve towards both ends of each piece (reference: 10-point Gauss, 20 halvings); revision 0.2's fixed 20000 cells is replaced | 2.1, 2.4.10, 2.4.13, 2.8, 4.1 | Use a fixed grid and state the accuracy lost near the limit |
| WD-3 At the limit `[New]` | Equality counts as failing: `infeasible` (midpoint), `event-limited` (at an angle) | 2.6 | Treat equality as a running case with a zero lowest speed |
| WD-4 Group C preset `[New]` | Replace the plan's 60 rev/min and 0.8 of the limit by F4b (90 rev/min, 8 kg·m²) in activity A003 (start at 12 kg·m²); P009 keeps the plan's case and says the equal number is chance | 3.3 A003, 3.4 P009, 5.1 | Keep the plan's preset and change group A instead |
| WD-5 Rim optional `[New]` | P011, P012 and E14 offered as optional, without objective or assessment, until FD-8 | 1.2, 2.4.12, 3.4 | Remove them, or add an objective and two items |
| WD-6 Ledger upstream `[New]` | Sizing only; speed curve `unsupported` for D02's `'areas'` kind | 2.2, 2.6 | — |

Faculty items the file relies on with the plan's proposal: FD-5 (0.5 %), FD-8 (rim optional, WD-5), FD-9 (total spread; midpoint mean speed), FD-13 (symbols I, ω, C_s, E, ΔE), FD-14 (independent review). Proposals of this file that are not plan decisions and await faculty or the owner: the new codes, limits and sentences (2.2, 2.6); the extra outputs (2.5); the playback and plot rules (2.8, 4); the CSV columns (4.1); fixtures F4b, F7b and F8 to F20 (5.1); the assessment items and wording (3.5); the atol values (3.6).

**Points for faculty raised by the audit of the draft** (no source was opened here, so each is `[Memory]`): (a) the lesson's 6 MPa rim limit is unsourced; it is shown as an example limit, and about 6 MPa with a rim speed near 30 m/s is recalled as a usual working figure for cast iron; (b) 2 % in total for a generator is looser than the values usually recalled for electrical machines (about 0.3 %); the lesson calls it a teaching figure and gives no table of typical C_s; (c) practice is recalled as giving the rim about 90 % of the flywheel effect; the lesson takes all of it in the rim and says so; (d) the 1° band of the marked point in P104 and the 45-minute estimate are planning figures.

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 0.1 section 6.3, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (own inertia and speed, consume energy; prerequisite D02; E = ½ I ω², ω = √(ω_ref² + 2ΔE/I), exact fluctuation ½ I (ω_max² − ω_min²); "stall/negative radicand; midpoint versus time mean, approximation", now 2.4.8, 2.4.10 and 2.6) and its hand-check as fixture D03-F0. Added: `reference/d03_reference.py` and its output.

**Revision 0.3 (24 December 2026):** reconciliation of Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval). Requests searched in the other D specifications and the chapter plans (5.5-F22). **Adopted:** `speedAfter` and `D03Query.timeFromRefS` (D06 5.5-F2; 5.5-F16, F17); D02 0.3's breakpoints, cycle bound, engine curve over 720°, `sum` kind and coefficient rule (5.5-F2, F12, F21). **Refused:** nothing. **Corrected:** the time-average speed is not always below the midpoint (5.5-F18); D04 is not a consumer; A003 follows WD-4; a reference to a finding that did not exist; the sign of two inertias; the answer rule for two close slips (5.5-F19). **Changed method:** the stall angle and the time integrals follow D02's breakpoints (5.5-F20). Added: fixtures F21 to F27 and sections 15 to 26 of the reference output, appended so that no earlier line moved. No earlier reference value changed.

**Revision 0.3, audit repair (24 December 2026):** after an independent audit of the draft; the revision number is unchanged and nothing is approved. The two forms of the estimate are separated (5.5-F23); assessment hints follow master L1 (F24); estimated time added (F25); assessment items, fixtures F28 and F29 and new P105 data (F26); precision, tolerances, units and names (F27). Sections 27 to 33 of the reference output are new; seven labels changed in place and no earlier value changed.

**Audit repair of the screens (runtime wave 2):** an audit of the lesson screens was repaired (5.5-F36 to F42); the draft status and every gate are unchanged, no fixture value changed and nothing is approved.

**Revision 0.3, screen repair (29 December 2026):** the order of the Experiment on a phone (5.5-F44). Revision number unchanged; nothing is approved.
