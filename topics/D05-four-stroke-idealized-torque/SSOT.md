# D05 — Four-stroke idealized torque

Revision 0.5 | 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 0.1; Phase B: the lesson manuscript and fixture data drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1, D01 to D06, non-normative) is the companion; the upstream drafts are D01 (`topics/D01-slider-crank-forces-torque/SSOT.md`, revision 0.3, commit `66dd0ec`), D02 (`topics/D02-turning-moment-energy/SSOT.md`, revision 0.3, commit `cfc400d`) and D03 (`topics/D03-flywheel-sizing-speed/SSOT.md`, revision 0.3, commit `eff1bde`), all read on branch `claude/phase-b-engine` | Reviewer: pending

Sole topic SSOT for D05. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (DR1 to DR12) and decisions (DD-1 to DD-12, FD-1 to FD-14) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_reference_output.txt`) or by the topic-local script `reference/d05_reference.py` (output cited as **d05:L*n***, line *n* of `reference/d05_reference_output.txt`). The two scripts share no code; the second recomputes every chapter value it uses and checks that it prints the same digits: 54 of 54 (d05:L450). Tags: `[Memory]` a teaching statement recalled by the author, needing faculty review; `[New]` wording or a value proposed here; `[Derived]` computed; `[Repo]` taken from a repository file. Plan sections are cited as "plan 6.4" and so on: in the plan D05 is section **6.4** (taught before D04, plan 0.5), not 6.5 (5.5-F15). Sentences in quotation marks are draft learner-facing wording `[New]` (plan DR11, master L2).

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D05 Four-stroke idealized torque; family Dynamics and vibrations, engine-dynamics part (master A3). Chapter number and name wait on DD-1; no display number is used here |
| Prerequisites | D02 (work, mean torque, stored energy, fluctuation), a **model** prerequisite for every integral (2.3). D03 (flywheel sizing), a model prerequisite for objective O4 only, as plan section 10 offers (5.5-F10). D01 (slider-crank torque), named by the starter, a model prerequisite only for the optional stroke shape "steady load through the crank" (plan 6.4 heading 4). D05 re-derives nothing from any of them |
| Required prior skills (not edges) | What happens in each stroke of a four-stroke engine, in words; the area of a triangle; revolutions per minute to radians per second; power as work per unit time. The Overview carries a three-line refresher (1 rev/min = π/30 rad/s; power = work ÷ time; area of a triangle = ½ × base × height) |
| Model ownership | D05 owns model `d05-four-stroke-torque`: equation set E15 of plan 4.2 (the 720° cycle Θ = 4π; the four strokes and the sign of their work; the idealised stroke shapes; T_mean = W_net / 4π; P = W_net × (N/2)/60 = T_mean ω) and the four-stroke gas-load schedule (2.7, 5.5-F2). Candidate consumer named in the plans: D04 (2.7) |
| Duration | 40 minutes estimated `[New]`, to be replaced by a measured figure from the five-student test (DD-12) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N+P/R2 (`TOPICS.md`, as in the starter), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (D05-C1 to D05-C7); Experiment activities D05-A001 to D05-A003; worked and practice problems D05-P001 to D05-P012; assessment items D05-P101 to D05-P108; figures D05-FIG1 to D05-FIG5; fixtures D05-F0 to D05-F20, with D05-F1b, D05-F5m and D05-F7a to F7i |

### 1.2 Objectives

The four objectives are the plan's D05-O1 to D05-O4 (plan 6.4 heading 3), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| O1 | Place the four strokes on a 720° axis and give the sign of the work done on the crank in each, including from a steady gas load and the piston's direction of travel | C1, C2, C3 | D05-A001 | P001 (worked), P002 (practice) | P101, P102 | F1, F2, F9, F16 |
| O2 | Find the net work per cycle and the mean torque (net work divided by 4π), and say why the mean is far below the peak | C3, C4 | D05-A001 | P003 (worked), P004 (practice) | P103, P104 | F1, F1b, F10, F17 |
| O3 | Find the power from the net work per cycle and the speed, and the reverse; give the power its sign when the cycle does not pay | C5, C7 | D05-A002 | P005, P007 (worked), P006, P012 (practice) | P105, P106 | F0, F1, F3, F4, F5, F5m, F11, F12, F18, F19 |
| O4 | Find the fluctuation of energy of the cycle and the flywheel it calls for | C6 | D05-A003 | P008, P010 (worked), P009, P011 (practice) | P107, P108 | F1, F1b, F2, F5, F6, F8, F10, F13, F14, F15, F17 |

Excluded content, and why: combustion, gas pressures against crank angle and indicator diagrams of a real engine (DR11: "no measured combustion claims", the starter's critical boundary; the stroke works are given numbers); two-stroke engines and steam engines on a 360° cycle (plan 6.4 heading 6 hands them to D02 and D04; `unsupported` here, 2.6); valve timing, overlap and the angles at which valves open (not in the plan); the inertia of the reciprocating parts in the stroke shape (plan D05-F2 leaves it out; its size here is printed, 5.5-F8); several cylinders (D04); the speed curve inside the cycle, stall and the time-average speed (D03, which D05 consumes for the flywheel size only); engine efficiency, fuel and mean effective pressure (not in the plan or the catalogue row); friction losses other than those already inside the stroke works; clockwise rotation (DD-5).

### 1.3 Application, question, misconceptions, scaffolds, transfer

**Application `[New]`.** A small single-cylinder four-stroke engine drives a water pump at a steady 1500 rev/min. Its maker states the work it does on the crank in each of its four strokes. The pump's owner wants to know the engine's power and how heavy a flywheel it needs, so that the pump runs smoothly although only one stroke in four drives the shaft.

**Driving question `[New]`.** "The engine gives 1050 J in its working stroke and takes back 300 J in the other three. How much power is that at 1500 rev/min, and why is the answer not the work times the revolutions per second?"

**One idea (plan 6.4 heading 1, draft).** "A four-stroke cylinder gives one working stroke in two turns of the crank. Its cycle is 720° long, so its power is the work of one cycle times **half** the turns per second."

**Misconceptions addressed `[Memory]`.** (a) "Power is the work per cycle times the revolutions per second" (C5, A002, P105 slip). For the preset that gives 18750 W; the engine completes a cycle every two revolutions, so the power is 9375 W, exactly half (ch:L306, L309; d05:L30, L37). (b) "The mean torque is about half the peak": the preset's mean is 59.683 N·m against a peak of 668.451 N·m, less than a tenth of it (0.0893, d05:L28, L29, L35), because only one stroke in four drives and the other three take work back (C4, P104). (c) "Every stroke drives the crank": suction, compression and exhaust take work from the crank, −30, −220 and −50 J in the preset (C2, P101). (d) "A larger gas force always means more work": the sign of a stroke's work depends on which way the piston moves; a gas load of 2750 N toward the shaft during compression, while the piston moves away from the shaft, takes 220 J from the crank (d05:L242; C2, P102). (e) "One pulse every turn is the same engine": a 1050 J pulse every 360° gives 167.113 N·m and 26250 W; every 720°, 83.556 N·m and 13125 W (ch:L329; d05:L216 to L219; C5). (f) "A cycle with no net work has no fluctuation": with the expansion stroke cut to 300 J the work per cycle is zero, yet the stored energy still swings by 300 J (d05:L182, L188; C7).

**Scaffolds `[New]`.** A strip of four coloured stroke names under the angle axis; the sign rule in one line ("the gas drives the crank when it pushes the piston the way the piston is already going"); stroke bars beside the curve, with the net bar; the mean line drawn on the torque plot; "720°" printed on every axis (DR5); a counting line "1500 turns per minute is 750 cycles per minute"; hints one at a time (master L2).

**Transfer.** D04 adds the curves of several of these cylinders on one shaft and asks why the fluctuation falls; D03's flywheel sizing applies unchanged to this cycle; D06 meets a machine whose work also comes in one short pulse per cycle.

### 1.4 Source map and rights

**BLOCKED.** No lecture notes, textbook or faculty problem set was opened (plan X-3, FD-1). Every teaching statement tagged `[Memory]` needs faculty review; every number is newly authored and computed by the two scripts named in the header. Nothing is copied from a textbook. No figure exists yet; D05-FIG1 to D05-FIG5 are to be drawn in code from the model (4), with no third-party asset. When sources are supplied, each solved-problem type of 3.4 is matched to the notes problem by problem (FD-1), and any disagreement goes to 5.4.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d05-four-stroke-torque`, version 0.1.0 (draft), owner D05. Convention `D-xy-ccw-v1` (plan section 3). Consumes D02 for every integral, D01 for the optional stroke shape and D03 for the flywheel size (2.3). **Exact for this model** for the triangle shape: the curve is a straight-line curve and every output is a closed form or an exact finite sum. For the steady-load shape the stroke works are exact, and so is the stored energy: D01 0.3 offers the work of its torque between two angles and D02 0.3 uses it (D02 2.4.12; D02 has withdrawn its WD-2). Neither is built |
| Quantities | Crank angle θ (rad) from 0 to the **cycle angle** Θ = 4π (720°), after which the cycle repeats. Four strokes of half a turn each, suction first (FD-10): suction 0 to π, compression π to 2π, expansion 2π to 3π, exhaust 3π to 4π. Stroke work W_k (J): the work done **on the crank** during stroke k, positive when the gas drives the shaft. Net work per cycle W_net = Σ W_k. Torque on the crank T(θ), counter-clockwise positive. Mean torque T_m. Speed N (rev/min) or ω = Nπ/30 (rad/s). Power P (W) |
| Assumptions | The stroke works are given numbers, not the result of a combustion model (DR11). The crank turns one way (counter-clockwise, DD-5) at a steady mean speed; the torque curve does not change with the small change of speed inside a cycle (D03). In the triangle shape the torque of each stroke rises in a straight line from zero at one stop to a peak at mid-stroke and falls back to zero at the next stop (WD-2). In the steady-load shape the gas load is the same at every angle of a stroke, the reciprocating parts have no mass (plan D05-F2; WD-3; 5.5-F8), the rod is massless (DR10) and there is no friction (FD-6) |
| Convention `D-xy-ccw-v1` | As D01 2.1: θ counter-clockwise from +x, θ = 0 the extended stop (piston farthest from the shaft; "top dead centre" for an upright engine with the cylinder above the shaft, FD-2). The cycle starts at θ = 0 with suction. In suction and expansion the piston moves toward the shaft; in compression and exhaust it moves away. Gas load F_L positive toward the shaft. Torques counter-clockwise positive. Energies in joules, angles in radians internally, degrees only at the display and export boundary (master S1) |
| Mapping to the master frame (S1) | The identity map, as D02 2.1: θ and the torque sign are those of the master frame. The stroke names are labels on the θ axis |
| Method | Triangles: build the straight-line curve of nine corners (2.4.3) and pass it to D02 as a `'polyline'` curve with the load "equal to the mean"; D02 returns work, mean, crossings, stored energy and fluctuation exactly. Steady load: four steady loads from the four works (2.4.4), the torque from D01 stroke by stroke, the integrals from D02. Power by 2.4.6. Flywheel size from D03 (2.4.8). No time stepping, no sampling of outputs |
| Outputs | 2.5 |
| Status | Run status `valid`, `invalid-input` or `unsupported` (master S2, S3). Inside a `valid` run the coefficient of fluctuation of energy is a per-quantity Outcome that may fail (WD-5); a cycle that does not pay is `valid` with a diagnostic (plan). Never `event-limited` or `infeasible`: the cycle always balances against a load equal to its own mean |
| Verification | Independent reference `reference/d05_reference.py` (two routes per quantity, 5.2) and the chapter script (ch); model tests at rtol 1e-9 on the natural scale (the net work, the power or the fluctuation), 1e-7 for the steady-load shape, a figure set while D02 integrated D01's torque numerically (plan 6.4 heading 8; master S4). D02 0.3 has withdrawn that rule (its WD-2); the figure is kept until the fixtures are re-cut |

### 2.2 Inputs of the model

| Key | Symbol | Meaning | SI unit | Allowed `[New]` unless stated | Default |
|---|---|---|---|---|---|
| `strokeWorksJ` | W_1 … W_4 | Work done on the crank in suction, compression, expansion, exhaust, in that order (plan) | J | Exactly four finite values, each \|W_k\| ≤ 10⁶; any sign (WD-7) | −30, −220, +1050, −50 |
| `shape` | — | `{ kind: 'triangle' }` or `{ kind: 'steady-load-through-crank'; crankRadiusM; rodLengthM }` (plan) | m | Crank and rod inside D01's domain (D01 2.2: r 0.020 to 0.120 m, l 0.040 to 0.300 m, l > r); D01's codes passed on | `{ kind: 'triangle' }` |
| `crankSpeedRadS` | ω | Mean crank speed, counter-clockwise | rad/s | 0 < ω ≤ 1000 (WD-6: D01's upper bound) | 50π (1500 rev/min) |
| `cycleSpanRad` | Θ | Optional; if given, must be 4π | rad | 4π only; any other value `unsupported` (plan) | 4π |
| query `crankAngleRad` | θ | Angle of the cursor | rad | Any finite value; reduced modulo 4π | — |

Cross-field constraints: none beyond D01's for the steady-load shape. No effective value is hidden: every input used by a shown number appears in More and in the export (master U5).

**Experiment controls** (plan 6.4 heading 6, `[Repo]`):

| Control | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Crank angle (the cursor) | degree | 0 to 720 | 1 | 0 | Guided |
| Work in the expansion stroke | J | 0 to 2000 | 50 | +1050 | Guided |
| Work in the compression stroke | J | −500 to 0 | 10 | −220 | Guided |
| Speed | rev/min, with rad/s beside it | 600 to 3000 | 100 | 1500 | Guided |
| Work in the suction stroke | J | −100 to 0 | 5 | −30 | Explore |
| Work in the exhaust stroke | J | −200 to 0 | 5 | −50 | Explore |
| Shape of each stroke | choice | a triangle; a steady gas load through the real crank (the engine rig, 40 mm and 140 mm) | — | triangle | Explore, once D01 and D02 are built (WD-8) |

Guided and Explore follow the plan (WD-1, kept open). The expansion slider reaches the two named states of 2.6: 300 J gives no net work (d05:L182) and anything less a motored cycle (F3 at 280 J: d05:L166). The slider ends were run: 600 rev/min gives 3750 W; expansion 2000 J gives 1700 J and 21250 W; compression −500 J gives 470 J and 5875 W (d05:L81, L89, L97).

### 2.3 What is consumed, and from whom

D05 re-derives none of these. The reference script recomputes them by its own routes only to check the numbers (5.2).

| From | What D05 takes | API today | Gap and handling |
|---|---|---|---|
| D02 (E7 to E10, `TorqueCurve`) | For both shapes: the work per cycle, mean torque, crossings, stored energy at θ, highest and lowest stored energy, fluctuation and its coefficient; for the ledger problems (P010, P011) the `'areas'` kind with `meanTorqueNm` and `cycleSpanRad` = 4π (D02 WD-7) | None: D02 is a draft; candidate `d02Run(params)`, `d02Query(run, θ)` (D02 2.7). The triangle curve is a `'polyline'` of nine corners on Θ = 4π, inside D02's domain (D02 2.2: Θ ≤ 100π, end torque equal to start torque) | None in D02's specification (revision 0.3): (1) the coefficient of a balanced cycle with negative work is `unsupported` (D02 WD-8), which every motored run of D05 meets (WD-5); (2) the `'engine'` kind takes D01's own cycle angle, 4π for a four-value half-turn list (D02 2.2, 5.5-F19). D02 is not built |
| D01 (E5, through E2) | For the steady-load shape only: the crank torque at θ for a steady gas load F_k toward the shaft, T = −F_k dx/dθ (D01 2.4.7), with the reciprocating mass zero; the work of that torque between two angles (D01 2.4.10) | None built: candidates `d01ForcesAt(params, θ)`, `d01Run(params)` and `d01WorkBetween(params, θa, θb)` (D01 2.7). D01 0.3's `gasLoad` includes `'per-half-turn'`, a list of two or four steady loads; its force and pressure kinds stay the same on both strokes (D01 2.2) | None in D01's specification (revision 0.3, 5.5-F23, F24): D05 builds the four-stroke list (2.4.4), owns it (5.5-F2) and passes it to D01. A load step at a stop belongs to the half turn that begins there, as a stroke end does here (2.5). Until D01 and D02 are built the steady-load shape is reference-only and its Experiment choice waits (WD-8) |
| D03 (E11, E12) | The flywheel inertia for a stated total fluctuation of speed at a stated midpoint speed, I = ΔE / (ω_mid² C_s), and the speed band ω_mid (1 ± C_s/2) | None built: D03 is a draft (revision 0.3). Its specification offers the pure helper `inertiaFor(fluctuationOfEnergyJ, speedMidRadS, coefficient)` with this formula and midpoint convention (D03 2.4, 2.7), and its own reference reproduces 0.882376 kg·m² from this topic's fluctuation of energy (D03-F7b, D03 5.5-F13) | Objective O4's flywheel waits on D03's helper being built (WD-9, 5.5-F10). D05 shows the inertia and the band only; the speed curve, stall and time-average speed stay in D03 |

Nothing else is consumed. The power relation and the stroke schedule are D05's own (2.7).

### 2.4 Derivation `[Memory]` (signed, SI)

**2.4.1 The cycle.** In a four-stroke engine the piston makes four strokes for each cycle of the working gas: it draws in a fresh charge (suction), squeezes it (compression), is driven by the burning gas (expansion, the working stroke) and pushes the burnt gas out (exhaust). Each stroke takes half a turn of the crank, so a cycle takes two turns: Θ = 4π, 720°. Starting the cycle at the extended stop with suction (FD-10), the strokes occupy 0° to 180°, 180° to 360°, 360° to 540° and 540° to 720° (d05:L388).

**2.4.2 Sign of a stroke's work.** The work done on the crank in a stroke is the work the gas does on the piston, passed through the rod to the crank (no friction, massless rod). With the gas load F_L toward the shaft and the piston moving from x_a to x_b, that work is ∫F_L (−dx) = F_L (x_a − x_b) for a steady load. In suction and expansion the piston moves toward the shaft (x_a − x_b = +2r); in compression and exhaust it moves away (−2r). So a load toward the shaft drives the crank in suction and expansion and resists it in compression and exhaust. In an engine at full load the expansion stroke drives and the other three take work: suction and exhaust a little (pumping the gas in and out), compression a lot (d05:L241 to L244).

**2.4.3 Triangle shape (WD-2).** Stroke k becomes a triangle on its half turn with its apex at mid-stroke. Its area equals the stroke work: ½ × π × T_peak,k = W_k, so T_peak,k = 2 W_k / π. The curve is a straight line through nine corners (0, 0), (π/2, 2W_1/π), (π, 0), …, (4π, 0) (d05:L389). The triangle is an idealisation: it puts the right work in each stroke and gives the curve a plausible shape; it is not a pressure measurement (DR11).

**2.4.4 Steady-load shape.** Stroke k becomes a steady gas load F_k = s_k W_k / (2r), where s_k = +1 for suction and expansion and −1 for compression and exhaust (2.4.2). This is the four-stroke gas-load schedule D05 owns (5.5-F2). Through D01's crank, T = −F_k dx/dθ (D01 2.4.7) in stroke k. The stroke works come back exactly, F_k (x_a − x_b) = W_k (d05:L107 to L113; Simpson agrees to 4.2e-13, d05:L478). The torque peaks where the torque arm −dx/dθ is longest, 75.1356° into the stroke (D01 2.4.7), whatever the load (d05:L125, L126).

**2.4.5 Net work and mean torque.** W_net = W_1 + W_2 + W_3 + W_4, the area of the whole curve over 720° (consumed from D02 E7). T_m = W_net / 4π (plan E15), the steady torque that would do the same work per cycle. Dividing by 2π instead doubles the answer (P103 slip, d05:L366).

**2.4.6 Power.** A cycle takes two turns, so at N rev/min the engine completes N/2 cycles a minute, N/120 a second, and P = W_net × N / 120. In terms of the mean torque, P = T_m ω with ω = Nπ/30, because T_m ω = (W_net / 4π)(Nπ/30) = W_net N / 120: both routes agree (d05:L476). P has the sign of W_net and is never made positive (plan): a negative P is the power an outside machine must supply. Multiplying the work by N/60, the revolutions per second, counts one cycle per turn and doubles the power (d05:L37).

**2.4.7 Energy accounting (consumed from D02).** Against a steady load equal to T_m, the stored energy E(θ) = ∫₀^θ (T − T_m) dθ falls through the three strokes that take work and through the start of expansion, reaches its lowest where the rising expansion torque crosses the mean line, rises to its highest where the falling torque crosses it again, then falls back to 0 at 720°. At the preset: −217.5, −625.0, +237.5 and 0 J at the ends of the four strokes; lowest −629.185 J at 368.036°, highest +241.685 J at 531.964°; ΔE = 870.871 J; C_E = ΔE / W_net = 1.161161 (d05:L31 to L34, L40; ch:L307).

**2.4.8 A hand form for the fluctuation `[Derived]`.** When T_m > 0, the other three strokes do no positive work, and T_m is below the expansion peak, the curve is above the mean line only inside the expansion triangle. That part is a triangle similar to the whole, of height T_peak − T_m, so ΔE = W_e (1 − T_m / T_peak)², and the crossings are at 360° + 90° × T_m / T_peak and 540° − 90° × T_m / T_peak. At the preset: (1 − 0.0892857)² = 0.829401, ΔE = 870.871 J (d05:L489, L492, L493); the two forms agree to rounding (d05:L469, L460, L461). The hand form is a check and a teaching step; the model uses D02's exact integration, which also covers the cases where the condition fails (5.5-F9).

**2.4.9 Flywheel (consumed from D03).** For a total fluctuation of speed C_s about the midpoint speed ω_mid, I = ΔE / (ω_mid² C_s), and the speed stays between ω_mid (1 − C_s/2) and ω_mid (1 + C_s/2) (D03 E11, E12). At the preset with 4 % in total at 1500 rev/min: I = 0.882376 kg·m², 1470 to 1530 rev/min (ch:L315; d05:L42, L43). The speed is lowest where the stored energy is lowest (368.036°) and highest where it is highest (531.964°) (d05:L31, L32). At twice the speed the same cycle needs a quarter of the inertia, 0.220594 kg·m² (d05:L44, L45).

**2.4.10 Cycles that do not pay.** If W_net = 0 the mean torque and power are zero; the curve still rises and falls, so ΔE > 0, and the coefficient has no value (D02 DD-7). If W_net < 0 the cycle takes in more work than it gives: the engine cannot turn itself and must be driven, as in a motoring test, where an electric machine turns an engine to measure its losses `[Memory]`. Then T_m < 0 and P < 0: at the plan's case (expansion 280 J against 300 J of losses) −20 J, −1.592 N·m and −250 W, so an outside motor must supply 250 W (ch:L326; d05:L166, L167, L169, L175).

**2.4.11 360° against 720°.** Drawing one working pulse every 360° describes a different engine: a 1050 J pulse once per turn gives a mean torque of 1050/2π = 167.113 N·m and 26250 W at 1500 rev/min, against 1050/4π = 83.556 N·m and 13125 W once every two turns (ch:L329; d05:L216 to L219).

### 2.5 Equations and outputs

| Output | Key | Equation | Unit | Sign |
|---|---|---|---|---|
| Cycle angle | `cycleSpanRad` | Θ = 4π, always | rad | > 0 |
| Stroke works echoed, with stroke names and angle ranges | `strokes[]` `[New]` | { name, fromRad, toRad, workJ } | rad, J | as given |
| Stroke peak torques | `strokePeakTorquesNm[]` | Triangle: 2W_k/π. Steady load: the largest \|T\| in the stroke, with its sign and angle | N·m | sign of W_k |
| Steady gas loads (steady-load shape only) | `strokeGasLoadsTowardShaftN[]` `[New]` | F_k = s_k W_k / 2r | N | toward the shaft + |
| Net work per cycle | `netWorkPerCycleJ` | Σ W_k (from D02) | J | + when the cycle drives |
| Mean torque | `meanTorqueNm` | W_net / 4π (from D02) | N·m | as W_net |
| Power | `powerW` | W_net N / 120 = T_m ω | W | as W_net, never made positive |
| Cycles per second | `cyclesPerSecond` `[New]` | N / 120 = ω / 4π | 1/s | > 0 |
| Cycle state | `cycleState` `[New]` | `driving` (W_net > 0), `no-net-work` (W_net = 0 within WD-4), `motored` (W_net < 0) | — | — |
| Torque curve | `torqueCurve` | `'polyline'` (triangles) or the 720° engine curve (steady load), on Θ = 4π, starting with suction | — | — |
| Energy | `energy` | The D02 run: crossings, stored energy, highest and lowest, fluctuation ΔE, coefficient C_E (WD-5) | J | as D02 |
| Query at θ | `D05Query { torqueNm, storedEnergyJ, strokeName }` | T(θ), E(θ) from D02; the stroke holding θ (a stroke end belongs to the stroke it starts) | N·m, J | as above |
| Flywheel (when asked) | `flywheel { inertiaKgM2, speedMinRadS, speedMaxRadS }` | From D03 (2.4.9) | kg·m², rad/s | speeds > 0; inertia ≥ 0 (D03 2.5: 0 when ΔE = 0) |
| Diagnostics | `diagnostics[]` | `D05.net-work-not-positive` (plan) and the input codes of 2.6 | — | — |

### 2.6 Invalid, limiting and named states (exact sentences, draft `[New]` unless from the plan)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Driving cycle | W_net > 0 | `valid`; `cycleState: 'driving'` | — |
| **No net work** (named state) | W_net = 0 within WD-4 (F5: expansion 300 J against 300 J of losses; d05:L182 to L190) | `valid`; `cycleState: 'no-net-work'`; T_m 0, P 0; ΔE still reported (300 J); coefficient `singular` (D02 DD-7); diagnostic `D05.net-work-not-positive` (plan) | "This cycle gives back exactly the work it takes. It can keep turning only if nothing is connected to it." The coefficient: "Not defined: the work per cycle is zero." (plan) |
| **Motored** (named state) | W_net < 0 (F3, plan: −20 J, −1.592 N·m, −250 W; F5m: −120 J, −1500 W) | `valid`; `cycleState: 'motored'`; power negative; ΔE reported; coefficient `unsupported` in D02's run (D02 WD-8), shown as a sentence and no number (WD-5); `D05.net-work-not-positive` | "This cycle takes in more work than it gives out. It cannot run by itself: something must drive it, here with 250 W." (first sentence from the plan) |
| Nothing in the cycle | All four works zero (F6, d05:L209, L210) | `valid`; `cycleState: 'no-net-work'`; zero torque; `D02.no-fluctuation` passed on; coefficient `singular` | "Nothing happens in this cycle." (plan) |
| Speed zero or negative | ω ≤ 0 (F7a, F7b) | `invalid-input`, `D05.speed-not-positive` (5.5-F6) | "Choose a speed above zero." |
| Speed too high | ω > 1000 rad/s (F7c; reachable only by typed entry) | `invalid-input`, `D05.speed-out-of-range` | "Choose a speed up to 1000 rad/s (about 9500 rev/min)." |
| Not four strokes | Fewer or more than four works (F7d) | `invalid-input`, `D05.stroke-count` | "Give one work for each of the four strokes." |
| Not a number, too large | A work not finite (F7e) or above 10⁶ J in size (F7f) | `invalid-input`, `D05.not-finite`, `D05.out-of-range` | "This value is outside what the model accepts here." with the limit named |
| A 360° cycle asked of this topic | Θ given and not 4π (F7g) | `unsupported`, `D05.not-four-stroke` (5.5-F6) | "This topic covers the four-stroke cycle." (plan) |
| Steady-load shape outside D01's domain | Rod not longer than the crank (F7h), crank outside 20 to 120 mm (F7i) | `invalid-input`; D01's code passed on (`D01.rod-not-longer-than-crank`, `D01.crank-out-of-range`) | D01's sentence |
| An input the model does not take, or no known shape `[New]` | A key not in 2.2; a shape other than the two of 2.2 | `invalid-input`, `D05.unknown-field`, `D05.shape-unknown` (5.5-F24) | "This input is not one the model takes."; "Choose the shape of the strokes." |
| A stroke with an unusual sign | E.g. suction +20 J (a pressure-charged intake `[Memory]`; d05:L235) | `valid` (WD-7); the hand form of 2.4.8 does not apply, D02's exact route does | — |

The last valid result stays on screen, marked as the previous one (master U5, 4).

### 2.7 What D05 owns, and who may consume it (candidate, not frozen)

D05 owns exactly equation set E15 of plan 4.2 and the four-stroke schedule. The API names are candidates; no API is frozen here.

| Item | Content | Candidate consumers (plans) | Today |
|---|---|---|---|
| E15 cycle | Θ = 4π; the four strokes in order from suction at θ = 0; the stroke a given angle belongs to | D04 | No consumer exists |
| E15 power | P = W_net N/120 = T_m ω; cycles per second N/120; the sign rule | none proposed (D04 shows no power, D04 5.5-F20; D06 none) | — |
| Four-stroke gas-load schedule | The four steady loads F_k = s_k W_k / 2r and the half turn each applies to; evaluated by D01, integrated by D02 | D04 (Explore: four-stroke cylinders with the crank shape) | D01 0.3 provides the per-half-turn load (5.5-F2); waits on D01 and D02 being built |
| Single-cylinder 720° torque curve | `torqueCurve`, kind `'polyline'` for triangles (nine corners, d05:L389) or the 720° engine curve; **phase reference**: the curve starts with suction at θ = 0 and the working stroke starts at 360° (d05:L387, L388) | D04: shifts it by each cylinder's firing delay and adds (plan 6.5 heading 8; D04-F2 uses the preset, ch:L345, L346 reproduced, d05:L450) | — |

**What D05 owns for D04, in one line:** the single-cylinder curve on 720° with its phase reference and the power relation; D04 owns the shifting, the adding and the equal-basis comparison, and D02 owns every integral of the sum (plan 6.5). A delay of 360° moves the working stroke to 0° to 180° of the combined axis (d05:L390, L391; 5.5-F11).

**Not owned by D05:** work, mean, stored energy and fluctuation (D02); the crank torque for a given load (D01); flywheel inertia, speeds and stall (D03); the sum of cylinders (D04); the 360° load that drives on both strokes of D02-F5 (5.5-F2: not a four-stroke schedule). Candidate API sketch (plan 6.4 heading 8, not frozen): `d05Run(params)` returning `D05Run` (2.5) as an Outcome; `d05Query(run, θ)`; `Model<D05Params, D05Run, D05Query>`, kind `'swept'`, coordinate the crank angle in radians over 720°.

### 2.8 Sampling, integration and refinement policy (master S4)

**Which values may be fixtures.** Only closed-form or exact values: stroke sums, triangle peaks, D02's exact segment integration of the triangle curve, F × travel for the steady-load works, the power relation, ledger totals, and roots refined to 1e-9 rad. Grid values are evidence only.

**Evidence.** For triangles the corners fall on 90° multiples, so a grid of 14400 cells (0.05°) has every corner as a node; Simpson's rule there, taking the extremes at nodes only, agrees with the exact fluctuation to 3.8e-7 relative or better in every triangle case (d05:L471), as the nodes-only bound max|T′| h² / 4 predicts (D02 2.8). For the steady-load shape the closed-form energy at the crossings and Simpson's rule on 72000 cells agree to 9.5e-9 (d05:L470); the chapter's 7200-cell grid with the crossing cell split agrees to 4.46e-11 (ch:L321). The peak angle by golden-section search agrees with the zero of d²x/dθ² to 1.0e-8 rad (d05:L462); the second is the reported value.

**Plot and export sampling.** The torque and energy curves are sampled at 1° (721 samples over 720°, the two ends identical), plus each corner, each stroke end and each crossing as an extra sample; every value is an exact query. Play moves the cursor over one cycle in 8 s on screen `[New]` with the badge "Slowed"; section change, a hidden tab or unmounting pauses (master U3).

## 3. Teaching content and experiment design

**Learner text (Phase B).** `draft/content.md` holds the manuscript in learner language, block by block under these IDs: D05-intro (3.1); D05-C1 to D05-C7 (3.2); D05-A001 to D05-A003 (3.3); D05-P001 to D05-P012 (3.4); D05-P101 to D05-P108 (3.5); D05-recap (3.7); figure briefs D05-FIG1 to D05-FIG5 with text alternatives. It is a draft and is not reviewed. Its flywheel parts wait on D03's helper (WD-9) and the crank shape on D01 and D02 being built (WD-8).

### 3.1 Overview (route `intro`)

Application and driving question of 1.3; the three-line refresher of 1.1; the one idea; the four objectives in plain words; the preset curve already drawn over 720°, paused, with the four stroke names along the axis and the energy curve hidden until A003 (plan 6.4 heading 6).

### 3.2 Concepts (route `concepts`), in dependency order

| Block | Idea `[Memory]` | Figure | Numbers |
|---|---|---|---|
| C1 | The four strokes and why a cycle is 720°: suction, compression, expansion, exhaust, half a turn each, starting at the extended stop | FIG1 the 720° axis with the four strokes named and the slider-crank drawn at 0°, 180°, 360°, 540° | Stroke ranges (d05:L388) |
| C2 | The sign of a stroke's work: the gas drives the crank when it pushes the piston the way the piston is moving. A load toward the shaft drives in suction and expansion and resists in compression and exhaust | FIG1 with an arrow for the piston's travel in each stroke | P001's loads and works (d05:L241 to L244) |
| C3 | An idealised shape for each stroke: a triangle whose area is the stroke work, peak 2W/π; a steady load through the real crank (40 mm, rod 140 mm) gives the same works and nearly the same swing | FIG2 the preset triangles with the crank shape as a faint second line | Peaks −19.099, −140.056, +668.451, −31.831 N·m (d05:L29); crank shape 546.128 N·m at 435.136°, fluctuation 869.890 against 870.871 J (d05:L125, L122, L33) |
| C4 | Net work and mean torque over 720°; why the mean is less than a tenth of the peak | FIG3 stroke bars and the net bar beside FIG2's mean line | 750 J, 59.683 N·m, ratio 0.0893 (d05:L27, L28, L35) |
| C5 | Power: N/120 cycles per second, P = W_net N/120 = T_m ω; the revolutions slip; one pulse per turn is another engine | FIG3 with a counter "turns" and "cycles" | 9375 W against 18750 W (d05:L30, L37); F4 (d05:L216 to L219) |
| C6 | The stored energy over the cycle, its lowest and highest, the fluctuation, and the flywheel that keeps the speed within a band | FIG4 the energy curve below FIG2 on the same 720° axis, with the fluctuation bracket | −629.185 J at 368.036°, +241.685 J at 531.964°, 870.871 J; 0.882376 kg·m² (d05:L31 to L33, L42) |
| C7 | When the cycle does not pay: no net work, or a motored engine that must be driven; the power keeps its sign | FIG5 the motored cycle with its mean line below zero | F5 (d05:L182, L188), F3 (d05:L166, L169) |

### 3.3 Experiment (route `experiment`)

Plot pair first (plan 6.4 heading 6, master U2): the torque plot over 720° with the stroke strip and the mean line above, the stroke bars and the net bar beside it, the stored-energy plot below on the same axis. Four readouts: net work per cycle, mean torque, power, fluctuation of energy. Initial state: paused, preset, cursor at 0° (start of suction, torque 0 N·m, d05:L38), energy curve hidden until A003. Three activities (DR7), each with an unmarked prediction first (master L1).

| ID | Activity | Mode | Instruction | Prediction (unmarked) | Handle and action | Observation sentence | More |
|---|---|---|---|---|---|---|---|
| D05-A001 | Four strokes, one that pays | Guided | "Move the cursor through the two turns of the cycle and watch which strokes push the crank and which hold it back." | "Where will the mean line lie: near the top of the working stroke, about halfway up, or close to zero?" (plan) | The cursor | "Only the expansion stroke drives the crank: +1050 J. Suction, compression and exhaust take back 30, 220 and 50 J. That leaves 750 J per cycle, so the mean torque is 750 ÷ 4π = 59.683 N·m, less than a tenth of the 668.451 N·m peak." (d05:L26 to L29, L35) | The stroke bars; the peak of each stroke (d05:L29) |
| D05-A002 | From work to power | Guided | "The engine turns at 1500 rev/min. Find its power, then change the speed." | "The engine turns at 1500 rev/min and gives 750 J each cycle. What is its power?" Two choices, 9375 W and 18750 W, and a free entry (plan) | The speed slider | "At 1500 rev/min the engine makes 750 cycles a minute, 12.5 a second, because each cycle takes two turns. So the power is 750 × 12.5 = 9375 W, not 18750 W. At 3000 rev/min it is 18750 W, with the same work per cycle and the same fluctuation of energy." (d05:L30, L37, L488, L73) | At 3000 rev/min the flywheel for the same 4 % needs only a quarter of the inertia, 0.220594 kg·m² (d05:L44, L45); a 1050 J pulse every turn instead of every two turns (F4) |
| D05-A003 | What the flywheel must carry | Guided | "Show the stored-energy curve. Then change one stroke at a time." | "If the compression stroke takes more work, will the swing of energy get bigger or smaller?" | Show the energy curve; the compression and expansion sliders | "The energy is lowest at 368.036°, just after the working stroke starts, and highest at 531.964°, just before it ends: a swing of 870.871 J, 1.161 times the work per cycle. With compression at −320 J the work falls to 650 J (8125 W) and the swing grows to 893.787 J; with expansion at +1250 J the work is 950 J (11875 W) and the swing 1023.781 J. To keep the preset within 4 % in total at 1500 rev/min the flywheel needs 0.882376 kg·m²." (d05:L31 to L34, L57, L65, L42; ch:L307, L312, L313, L315) | Explore: suction and exhaust sliders; the expansion slider down to 300 J shows the no-net-work sentence and to 250 J the motored one (2.6); the crank shape (F2) when WD-8 allows |

Task contract (each activity): starts from its own valid paused preset; one handle changes one thing; the observation sentence appears after the first action and reads its numbers from the model (no number is typed into the text); Reset this restores the activity's start; the learner may save a written observation with the run (E1). Explore exposes every control of 2.2's control table.

### 3.4 Solved problems (route `solve`)

One worked and one practice case per objective and per method (master L2; O3 and O4 have two methods each). Practice cases use new numbers. Hints on request in practice, one at a time (master L2). Angles in degrees in the wording, radians in every area.

| ID | Kind | Objective | Case | Fixture |
|---|---|---|---|---|
| D05-P001 | worked | O1 | Stroke works from steady gas loads | F2 |
| D05-P002 | practice | O1 | Stroke works from steady gas loads, new crank | F9 |
| D05-P003 | worked | O2 | Net work, mean torque and peaks of the preset | F1 |
| D05-P004 | practice | O2 | New stroke works | F10 |
| D05-P005 | worked | O3 | Power from work and speed, and work from power and speed | F1, F11 |
| D05-P006 | practice | O3 | Work and mean torque from power and speed | F12 |
| D05-P007 | worked | O3 | A cycle that does not pay | F3 |
| D05-P008 | worked | O4 | Fluctuation by the hand form, and the flywheel | F1 |
| D05-P009 | practice | O4 | Fluctuation and flywheel, new cycle | F10, F13 |
| D05-P010 | worked | O4 | A 720° diagram given as areas | F14 |
| D05-P011 | practice | O4 | A 720° diagram given as areas, new scales | F15 |
| D05-P012 | practice | O3 | A cycle that does not pay, new case | F5m |

**D05-P001 (worked, O1).** A single-cylinder four-stroke engine has an 80 mm stroke. Treat the gas load as steady in each stroke: 375 N away from the shaft in suction, and 2750 N, 13125 N and 625 N toward the shaft in compression, expansion and exhaust. Find the work done on the crank in each stroke, with its sign.
1. In suction and expansion the piston moves toward the shaft; in compression and exhaust it moves away.
2. Work on the crank = load toward the shaft × distance the piston moves toward the shaft.
3. Suction: (−375 N) × (+0.080 m) = −30 J. Compression: (+2750) × (−0.080) = −220 J. Expansion: (+13125) × (+0.080) = +1050 J. Exhaust: (+625) × (−0.080) = −50 J (d05:L241 to L244).
4. Only expansion drives the crank. The net work is +750 J per cycle (d05:L117).

**D05-P002 (practice, O1).** Stroke 100 mm (crank 50 mm, rod 200 mm). Loads: 300 N away from the shaft in suction; 3000, 12000 and 500 N toward the shaft in compression, expansion and exhaust. Answer: −30, −300, +1200, −50 J; net +820 J; mean torque 65.254 N·m (d05:L250 to L261). Hints: (1) the stroke is twice the crank radius; (2) decide first which way the piston moves in each stroke; (3) a load against the piston's motion takes work from the crank.

**D05-P003 (worked, O2).** The preset: stroke works −30, −220, +1050 and −50 J, each drawn as a triangle on its half turn. Find the net work per cycle, the mean torque and the peak torque of each stroke.
1. Net work = −30 − 220 + 1050 − 50 = 750 J (d05:L27; ch:L306).
2. The cycle is 720° = 4π rad = 12.566371 rad (d05:L486).
3. Mean torque = 750 / 4π = 59.683 N·m (d05:L28).
4. A triangle of base π and area W has height 2W/π: −19.099, −140.056, +668.451 and −31.831 N·m (d05:L29; ch:L306, L308).
5. The mean is 0.0893 of the expansion peak (d05:L35): one stroke in four drives, and the other three take back 300 J of its 1050 J (d05:L491).

**D05-P004 (practice, O2).** Stroke works −40, −260, +1300, −60 J. Answer: net 940 J; mean torque 74.803 N·m; expansion peak 827.606 N·m (d05:L277 to L279). Hints: (1) add the four works with their signs; (2) divide by 4π, not 2π; (3) the peak of a triangle is twice its area divided by its base.

**D05-P005 (worked, O3).** (a) The preset at 1500 rev/min: find the power. (b) Another four-stroke engine gives 15 kW at 1800 rev/min: find its work per cycle and its mean torque.
1. (a) A cycle takes two turns, so at 1500 rev/min there are 1500/120 = 12.5 cycles a second (d05:L488).
2. Power = 750 J × 12.5 /s = 9375 W (d05:L30; ch:L306).
3. Check: T_m ω = 59.683 × 157.080 = 9375 W (d05:L28, L487; ch:L305).
4. (b) 1800/120 = 15 cycles a second; work per cycle = 15000 / 15 = 1000 J (d05:L287, L288).
5. Mean torque = 1000 / 4π = 79.577 N·m, the same as P/ω = 15000 / (1800π/30) (d05:L289, L290).
Check: dividing by the revolutions per second, 30, would give 500 J, half the true work (d05:L292).

**D05-P006 (practice, O3).** A four-stroke engine gives 22 kW at 2400 rev/min. Answer: 20 cycles a second; 1100 J per cycle; mean torque 87.535 N·m (d05:L293 to L296). Hints: (1) count cycles, not turns; (2) work = power ÷ cycles per second; (3) check with P = T_m ω.

**D05-P007 (worked, O3).** An engine's expansion stroke gives only 280 J, while suction, compression and exhaust take 30, 220 and 50 J. Find the net work, the mean torque and the power at 1500 rev/min. Can the engine run by itself?
1. Net work = −30 − 220 + 280 − 50 = −20 J (d05:L166; ch:L326).
2. Mean torque = −20 / 4π = −1.592 N·m (d05:L167).
3. Power = −20 × 12.5 = −250 W; check T_m ω = −250 W (d05:L169, L495).
4. The power is negative: the cycle takes in 250 W. It cannot run by itself; an outside motor must drive it with 250 W, as in a motoring test (d05:L175). The power is reported with its sign, never as +250 W (plan).

**D05-P008 (worked, O4).** For the preset, find the fluctuation of energy against a steady load equal to the mean torque, and the flywheel that keeps the speed within 4 % in total at 1500 rev/min.
1. Only the expansion triangle rises above the mean line. The part above it is a smaller triangle of the same shape, scaled by (1 − T_m / T_peak) = 1 − 0.0892857 (d05:L489).
2. Its area, scaled by the square: ΔE = 1050 × 0.829401 = 870.871 J (d05:L492, L493; ch:L307).
3. The energy is lowest where the torque first reaches the mean, 360° + 90° × 0.0892857 = 368.036°, and highest where it falls back to it, 531.964° (d05:L31, L32, L489, L490).
4. ω = 1500π/30 = 157.080 rad/s, ω² = 24674.011 (d05:L487, L494). I = 870.871 / (24674.011 × 0.04) = 0.882376 kg·m² (d05:L33, L42; ch:L315).
5. The speed stays between 1470 and 1530 rev/min (d05:L43).
Check: D02's exact integration gives the same 870.870536 J (d05:L33).

**D05-P009 (practice, O4).** The cycle of P004 (−40, −260, +1300, −60 J) at 2000 rev/min, 3 % in total. Answer: lowest at 368.135°, highest at 531.865°; ΔE = 1075.620 J; I = 0.817373 kg·m²; 1970 to 2030 rev/min (d05:L281 to L283, L304, L305). Hints: (1) T_m / T_peak = 74.803 / 827.606 (d05:L278, L279); (2) square (1 − that ratio) and multiply by 1300 J; (3) I = ΔE / (ω² C_s) with C_s = 0.03.

**D05-P010 (worked, O4).** The turning-moment diagram of a four-stroke engine is drawn over 720° with 1 mm = 50 N·m and 1 mm = 6°. The mean torque line is at 300 N·m. The areas between the curve and the mean line, in order, are −120, +860, −310, +240 and −670 mm². The engine runs at 1200 rev/min. Find the power, the fluctuation of energy and the flywheel for 3 % in total.
1. Running totals: 0, −120, +740, +430, +670, 0 mm²; they close (d05:L309, L310).
2. Highest +740 after the second area, lowest −120 after the first: 860 mm² apart (d05:L311).
3. One mm² = 50 N·m × 6° × π/180 = 5.235988 J (d05:L312). ΔE = 860 × 5.235988 = 4502.949 J (d05:L313).
4. Work per cycle = 300 × 4π = 3769.911 J; power = 3769.911 × 1200/120 = 37699 W; C_E = 1.194 (d05:L314 to L316).
5. I = 4502.949 / ((1200π/30)² × 0.03) = 9.505 kg·m²; 1182 to 1218 rev/min (d05:L313, L319, L320).
Check: with the angle scale left in degrees the "energy" would be 258000, which is not a work (d05:L321).

**D05-P011 (practice, O4).** 1 mm = 40 N·m, 1 mm = 5°; mean line 180 N·m; areas +90, −150, +720, −480, −180 mm²; 1500 rev/min; 2 % in total. Answer: totals 0, +90, −60, +660, +180, 0; ΔE = 720 mm² = 2513.274 J; power 28274 W; I = 5.093 kg·m² (d05:L325 to L335). Hints: (1) start the total at 0; (2) one mm² is 3.490659 J (d05:L328); (3) work per cycle is the mean torque times 4π.

**D05-P012 (practice, O3; added in revision 0.3, 5.5-F22).** Expansion 180 J against losses of 30, 220 and 50 J (an engine turned with no fuel), 1500 rev/min. Answer: net −120 J; mean torque −9.549 N·m; power −1500 W; the motor supplies 1500 W (d05:L197, L198, L200, L207). Hints: (1) keep the signs; (2) a cycle is two turns; (3) a negative power goes into the engine.

### 3.5 Assessment (route `assessment`)

Eight items, two per objective (plan 6.4 heading 7 kinds: order the strokes and sign them 2, numeric with unit 3, "which power is right" 1, read the lowest-energy angle 1, explanation 1). Numbers are new; wording `[New]`.

| ID | Objective | Kind | Wording | Answer | Slip feedback |
|---|---|---|---|---|---|
| D05-P101 | O1 | order and sign | "Put the four strokes in order over the 720° cycle, starting at 0° with suction, and mark each + if the gas drives the crank in it or − if the crank must work on the gas, for an engine at full load." Order chosen from four lists | Suction 0° to 180°, −; compression 180° to 360°, −; expansion 360° to 540°, +; exhaust 540° to 720°, − | Compression marked +: "In compression the piston moves away from the shaft, against the gas. The crank does the work." |
| D05-P102 | O1 | sign and size | "Stroke 90 mm. Steady gas loads: 200 N away from the shaft in suction; 2400, 9000 and 400 N toward the shaft in compression, expansion and exhaust. Give the work on the crank in each stroke." | −18, −216, +810, −36 J (d05:L343 to L346) | Expansion 405 J (d05:L347): "The piston travels the whole stroke, 90 mm, not the crank radius." |
| D05-P103 | O2 | numeric | "Stroke works −25, −180, +950, −45 J. Find the net work per cycle and the mean torque." | 700 J; 55.704 N·m (d05:L358, L359) | 111.408 N·m (d05:L366): "This cycle is two turns. Divide the work by 4π, not 2π." |
| D05-P104 | O2 | explanation | "An engine's stroke works are −25, −180, +950 and −45 J, each a triangle (the cycle of P103). The peak torque is about eleven times the mean. Pick the sentence that says why." Four sentences | "Only one stroke in four drives the crank, and the other three take back part of its work." (peak / mean 10.857; the other strokes take back 26.3 % of the expansion work, d05:L367, L368) | "Because the peak is a short spike": "The shape matters less than the count. Even a flat working stroke would give a mean far below it, because three strokes in four do not drive." |
| D05-P105 | O3 | which power | "A four-stroke engine does 780 J of net work per cycle at 1800 rev/min. One student writes 23400 W, another 11700 W. Which is right, and what did the other do?" What the other did is chosen from: counted one cycle in every turn; one in every four turns; multiplied by the speed in rad/s | 11700 W; the other multiplied by revolutions per second, counting one cycle per turn (d05:L375, L376) | Picking 23400 W: "Each cycle takes two turns, so there are 15 cycles a second, not 30." |
| D05-P106 | O3 | numeric | "A four-stroke engine gives 18 kW at 3000 rev/min. Find the work per cycle and the mean torque." | 720 J; 57.296 N·m (d05:L378, L379) | 360 J (d05:L381): "That is the work per turn. A cycle is two turns." |
| D05-P107 | O4 | read from the plot | The stored-energy curve against the mean for the P103 works. "An engine's stroke works are −25, −180, +950 and −45 J, drawn as triangles. At what crank angle is the stored energy lowest?" | 368.29° (d05:L362) | 360° or 450°: "The energy keeps falling until the rising working-stroke torque reaches the mean line, a little after 360°." |
| D05-P108 | O4 | numeric | "An engine's stroke works are −25, −180, +950 and −45 J, each a triangle on its half turn. It runs at 2400 rev/min. Find the fluctuation of energy and the flywheel inertia that keeps the speed within 2 % in total." | 783.059 J; 0.619848 kg·m² (d05:L364, L370) | 0.309924 kg·m² (d05:L372): "'2 % in total' is the whole band from slowest to fastest, not 2 % each way." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numeric answer is right when |answer − expected| ≤ atol + rtol |expected| (master S4) with rtol = 0.005 (plan proposal, FD-5) and atol 0.5 J for works and energies, 0.05 N·m for torques, 1 W for powers, 0.0005 kg·m² for inertias `[New]`. P107 is read from a plot drawn at 1° steps: ±1° `[New]`. The sign of a work, torque or power is required; a correct size with the wrong sign is wrong, with the slip feedback. P101 and P104 are answered by choices, not numbers. Every slip answer of 3.5 lies far outside 0.5 % of its expected answer (the nearest, P102's 405 J, is half the answer). Answers of other kinds in 3.4, added in revision 0.3 `[New]`: a computed crossing angle ±0.1°; a lowest or highest speed ±1 rev/min (0.5 % would be 7 rev/min, too loose for a band of ±30); the coefficient C_E ±0.005; cycles per second ±0.01; a word or a choice exactly.

**Figures shown to the learner** (revision 0.4). The models are idealised triangles, so prose, readouts, worked solutions and shown answers give computed values to four significant figures; givens and exact results (for example 11875 W) stay as they are. Fixtures keep full precision and the tolerances above apply to them. Wording quoted in 3.2 to 3.5 with more figures is shown rounded by this rule.

### 3.7 Recap (route `summary`)

Take-away (draft `[New]`): "A four-stroke cylinder drives the crank in one stroke out of four, and its cycle takes two turns. Add the four stroke works with their signs, divide by 4π for the mean torque, and multiply the work by the cycles per second, half the turns per second, for the power."

| Formula | Meaning |
|---|---|
| Θ = 4π = 720° | One cycle, four strokes, two turns |
| W_k = F_k × (distance the piston moves toward the shaft) | Work on the crank in a stroke with a steady load |
| W_net = W_1 + W_2 + W_3 + W_4 | Net work per cycle |
| T_m = W_net / 4π | Mean torque |
| P = W_net × N / 120 = T_m ω | Power, N in rev/min, ω in rad/s |
| ΔE = E_max − E_min; I = ΔE / (ω² C_s) | Fluctuation of energy (D02) and the flywheel (D03) |

Common mistakes: turns in place of cycles; dividing by 2π; a + sign on compression; a positive power for a cycle that does not pay. Limits of the model: the stroke works are given numbers, not a combustion model; the triangle shape is an idealisation; no friction; a steady mean speed; the reciprocating mass left out of the stroke shape. Two recall questions `[New]`: "Why is the power the work per cycle times half the turns per second?" "Why does a cycle with no net work still need a flywheel to turn smoothly?" Next: D04, where several of these cylinders share one shaft.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Workspace pattern plot-first (U2): stage = the plot pair (torque above, stored energy below, one 720° axis) with the stroke bars at the side; instruction above, observation below in a fixed place; essential controls under the plots (Play, Reset this, the activity's handle, More, Next). Desktop: plots left, bars and readouts right. Mobile: plots, readouts, bars, instruction, observation, controls, More. Guided shows only the activity's handle; Explore adds the controls of 2.2 in an inspector (WD-1) |
| Visualization policy (U7) | `2d-only`: every quantity is a function of one angle; the four strokes are labels on that angle. A 3D engine adds nothing the model computes (DR12). No 3D dependency or asset. No Plant visit (DD-6) |
| Plot 1 (torque) | Torque (N·m) against crank angle (degrees), 0° to 720° with "720° = one cycle, two turns" printed on the axis (DR5), ticks every 90°, stroke boundaries every 180° drawn as light rules with the stroke names in a strip under the axis. The mean line drawn and labelled "mean"; areas above shaded one way, below another, with a hatch so the two differ without colour. A cycle with negative mean shows the mean line below zero with its value |
| Plot 2 (stored energy) | E (J) against the same axis, zero line emphasised, markers at the lowest and highest points labelled "lowest" and "highest", the bracket labelled with ΔE (from D02) |
| Stroke bars | Four bars, one per stroke in its colour, signed, with the net bar fifth (plan 7.2, topic-local until D06 needs it, 5.5-F16) |
| Readouts | Net work per cycle (J); mean torque (N·m); power (W and kW, with its sign); fluctuation of energy (J). In More: cycles per second, the coefficient (or its "Not defined" sentence), the flywheel for a stated C_s when A003 asks |
| Accessible alternative | The curve's table in More (θ, stroke, T, T_m, E), units in the headers; the stroke table (name, angles, work); values at the cursor read out on change; all values reachable by keyboard |
| Playback | 2.8 |
| Compare | A002 and A003 compare two immutable runs with the changed input named (U5) |
| Invalid and recovery | The sentences of 2.6; the last valid result stays, marked as the previous one; Reset this restores the activity's start; an imported invalid file is rejected with its sentence |

Shared parts: the plot pair waits on a shared plot contract (D02 5.5-F12, D01 5.5-F21).

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D05"; `modelId` `d05-four-stroke-torque`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D-xy-ccw-v1`; `cycleStart` "suction at the extended stop"; `parametersSI` (the inputs of 2.2 in SI, angles in radians); `solverConfig` `{ stateZeroRelTol: 1e-9, plotStepDeg: 1 }`; `assumptions` (2.1 row Assumptions); `consumed` (D02's modelId, modelVersion and runId; D01's for the steady-load shape; D03's for the flywheel); `runId` (SHA-256 of the canonical snapshot of all of the above, as D01 and D02 propose); the results of 2.5 with each Numeric's status and reason; the learner's prediction and observation text, marked as learner text.

**CSV numerical export** (one row per sample of 2.8, plus stroke-end, crossing and cursor rows marked in a `row` column): headers `row,theta_deg,theta_rad,stroke,T_N_m,T_mean_N_m,E_J,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); a metadata block of `# key,value` lines first repeats `runId`, `modelVersion`, `conventionId`, the four stroke works, W_net, T_m, N, P, ΔE and C_E with their statuses, and `cycleState`. A quantity with no value is an empty cell with its status and reason, never 0.

**Print record:** objective, inputs, the plot pair at the cursor, the stroke table, the learner's observation, results, assumptions, conclusion.

**Import:** re-validate and re-solve under the current models (D05, D02, and D01 or D03 where used); reject unsupported versions, out-of-domain values and imported results or scores (E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Every fixture is independent of the eventual model: its numbers come from the two scripts. Angles in degrees for reading; the model takes radians. Triangles unless stated; "losses" means the three strokes other than expansion.

| ID | Inputs | Expected | Source lines | Purpose |
|---|---|---|---|---|
| D05-F0 | Mean torque 10 N·m, 1200 rev/min, 720° | W 125.663706 J (40π); 10 cycles/s; P 1256.637061 W (400π) | d05:L9 to L14; ch:L299, L300 | The starter's hand-check (kept; correct) |
| D05-F1 | The preset −30, −220, +1050, −50 J, 1500 rev/min | W_net 750 J; T_m 59.683104 N·m; peaks −19.098593, −140.056350, +668.450761, −31.830989; P 9375 W (slip 18750 W); crossings 368.036° (low), 531.964° (high); E −629.185268, +241.685268 J; E at stroke ends −217.5, −625.0, +237.5, 0 J; ΔE 870.870536 J; C_E 1.161161; T(0) 0; flywheel 4 % at 1500 rev/min 0.882376 kg·m², 1470 to 1530 rev/min; at 3000 rev/min 0.220594 | d05:L26 to L45; ch:L302 to L309, L315 | Groups A to C; P003, P005, P008 |
| D05-F1b | Experiment what-ifs | Compression −320: 650 J, 51.7254 N·m, 8125 W, ΔE 893.787202 J. Expansion +1250: 950 J, 75.5986, 11875 W, 1023.781250 J. 3000 rev/min: 18750 W, ΔE unchanged. Slider ends: 600 rev/min 3750 W; expansion 2000: 1700 J, 21250 W, 1597.578125 J; compression −500: 470 J, 5875 W, 935.787202 J | d05:L57 to L99; ch:L311 to L314 | A002, A003; slider ends |
| D05-F2 | The preset's works as a steady load per stroke through r 40 mm, l 140 mm, no reciprocating mass | Loads −375, +2750, +13125, +625 N; works returned exactly; W_net 750 J; T_m 59.683104; crossings 365.0768°, 530.8849°; E −627.641354, +242.248435 J; ΔE 869.889789 J (0.981 J, 0.11 % below the triangles); expansion peak 546.128144 N·m at 435.1356° (grid: 435.15°); arm 41.6098 mm | d05:L104 to L129; ch:L317 to L323 | The steady-load shape; P001 (reference-only until 2.3 closes) |
| D05-F3 | Expansion 280 J, losses 30, 220, 50 J; 1500 rev/min | W_net −20 J; T_m −1.591549; P −250 W; `motored`; ΔE 285.076705 J; coefficient not shown; `D05.net-work-not-positive` | d05:L165 to L175; ch:L325, L326 | Motored (named state); P007 |
| D05-F4 | One 1050 J pulse per 360° against per 720°, 1500 rev/min | 167.112690 N·m, 26250 W against 83.556345 N·m, 13125 W; ratio 2 | d05:L216 to L219; ch:L328, L329 | 360° against 720° |
| D05-F5 | Expansion 300 J, losses 30, 220, 50 J | W_net 0; T_m 0; P 0; `no-net-work`; ΔE 300 J (lowest −250 J at 360°, highest +50 J at 540°); coefficient `singular` | d05:L181 to L190 | No net work (named state); A003 More |
| D05-F5m | Expansion 180 J (an engine turned with no fuel, 82 % of the compression work given back), losses 30, 220, 50 J | W_net −120 J; T_m −9.549297; P −1500 W; `motored`; ΔE 212.761364 J | d05:L196 to L207 | Motored, a second case |
| D05-F6 | All four works 0 | Zero torque; W 0; ΔE 0; `no-net-work`; `D02.no-fluctuation` | d05:L209, L210 | Nothing in the cycle |
| D05-F7a to F7i | Refused inputs: speed 0, −10, 1200 rad/s; three works; a work not a number; 2e6 J; a 360° cycle; steady shape with l = r; with r 150 mm. Accepted: the preset, 1000 rad/s, suction +20 J | Codes of 2.6 (`D05.speed-not-positive` ×2, `D05.speed-out-of-range`, `D05.stroke-count`, `D05.not-finite`, `D05.out-of-range`, `unsupported` `D05.not-four-stroke`, D01's two codes) | d05:L224 to L235 | Input validation |
| D05-F8 | F2 with the rig's 0.8 kg reciprocating mass at 1500 rev/min (information, not a model case: WD-3) | Works unchanged; ΔE 869.915184 J, +0.025 J (2.9e-5) against F2; crossings 365.5009°, 531.2605° | d05:L134 to L156 | Size of the left-out mass (5.5-F8) |
| D05-F9 | Steady loads −300, +3000, +12000, +500 N, r 50 mm, l 200 mm | Works −30, −300, +1200, −50 J; W_net 820 J; T_m 65.253527; ΔE 1002.573160 J; peak 618.529619 N·m at 436.7210° | d05:L247 to L266 | P002 |
| D05-F10 | Works −40, −260, +1300, −60 J; 2000 rev/min | W_net 940 J; T_m 74.802823; peaks −25.464791, −165.521141, +827.605704, −38.197186; P 15666.667 W; low 368.1346°, high 531.8654°; ΔE 1075.620192 J; C_E 1.144277 | d05:L276 to L284 | P004, P009 |
| D05-F11 | 15 kW at 1800 rev/min | 15 cycles/s; 1000 J; 79.577472 N·m both ways; slip 500 J | d05:L287 to L292 | P005 (b) |
| D05-F12 | 22 kW at 2400 rev/min | 20 cycles/s; 1100 J; 87.535219 N·m; slip 550 J | d05:L293 to L298 | P006 |
| D05-F13 | F10's ΔE, 3 % in total at 2000 rev/min | I 0.817373 kg·m²; 1970 to 2030 rev/min | d05:L304, L305 | P009 |
| D05-F14 | Ledger −120 +860 −310 +240 −670 mm²; 50 N·m and 6° per mm; mean 300 N·m; 1200 rev/min; 3 % | Totals 0, −120, +740, +430, +670, 0; 5.235988 J per mm²; ΔE 860 mm² = 4502.949 J; W 3769.911 J; C_E 1.194444; P 37699.112 W; I 9.505087 kg·m²; degree slip 258000 | d05:L309 to L321 | P010 |
| D05-F15 | Ledger +90 −150 +720 −480 −180 mm²; 40 N·m and 5° per mm; mean 180 N·m; 1500 rev/min; 2 % | Totals 0, +90, −60, +660, +180, 0; 3.490659 J per mm²; ΔE 720 mm² = 2513.274 J; W 2261.947 J; C_E 1.111111; P 28274.334 W; I 5.092958 kg·m² | d05:L325 to L337 | P011 |
| D05-F16 | Steady loads −200, +2400, +9000, +400 N, stroke 90 mm | −18, −216, +810, −36 J; slip 405 J | d05:L343 to L347 | P102 |
| D05-F17 | Works −25, −180, +950, −45 J; 2400 rev/min; 2 % | W_net 700 J; T_m 55.704230 (slip 111.408460); peak 604.788784; low 368.2895°; ΔE 783.059211 J; C_E 1.118656; peak / mean 10.857; I 0.619848 kg·m² (slip 0.309924) | d05:L357 to L372 | P103, P104, P107, P108 |
| D05-F18 | 780 J per cycle, 1800 rev/min | 11700 W; slip 23400 W | d05:L375, L376 | P105 |
| D05-F19 | 18 kW at 3000 rev/min | 720 J; 57.295780 N·m; slip 360 J | d05:L378 to L381 | P106 |
| D05-F20 | The preset curve handed to D04 | Nine corners on 4π starting with suction; working stroke from 360°; a 360° delay reproduces the same curve shifted | d05:L386 to L391; ch:L345, L346 | 2.7 |

Model tests compare at rtol 1e-9 on the natural scale (the net work, the power or the fluctuation), crossings at 1e-9 rad (plan 6.4 heading 8); F2 and F9 at rtol 1e-7, set while D02's WD-2 held; D02 0.3 has withdrawn that rule, and the figure is kept until the fixtures are re-cut.

**Data form (Phase B).** `draft/fixtures.json` holds D05-F0 to D05-F20 as 31 entries (F1b, F5m and F7a to F7i separate), written by `reference/make_fixtures.py` from the reference script: every expected value is read from a named line of the output, inputs are in SI, angles are in radians, and a second run writes the same bytes. Where a line prints a rounded value, the absolute tolerance is at least half a unit of its last decimal. For crossing angles, printed to 0.0001°, that is 8.7e-7 rad and not the 1e-9 rad above (5.5-F21).

### 5.2 Reference execution, properties and browser scenarios

**Executed (22 December 2026, Python 3.11, `py -3.11 -B`):** `reference/d05_reference.py --write` then `--check`: "output file identical", exit 0; two `--write` runs give byte-identical files (SHA-256 `3ddd6a77…f513`); the output is ASCII only. Every quantity by two routes written separately in the script: closed forms (the sum of the stroke works, 2W/π peaks, the hand form W_e (1 − T_m/T_peak)², similar-triangle crossings, F × travel, W N/120) against exact segment integration of the straight-line curve with its in-segment stationary points, the torque from the angle form of the forces against virtual work, T_m ω, a golden-section peak against the bisected zero of d²x/dθ², the largest run of neighbouring areas for the ledgers, and Simpson's rule (14400 and 72000 cells) as evidence. No route pair differs beyond its tolerance (d05:L481); the largest disagreement for each quantity is listed (d05:L460 to L479). 54 of 54 chapter values cited print the same digits (d05:L450); two notes on chapter wording are not discrepancies of value (d05:L452 to L455; 5.4). The script reproduces the D04 plan's single-cylinder row (ch:L345, L346).

**Not executed:** any application model, unit, content, browser, accessibility or export test (none exists); `npm ci`, `npm test` and builds (not run, by instruction); the chapter script (not re-run; its committed output was read). No independent review of the script (FD-14). D03's specification was not read at revision 0.2 (it has been since: 5.5-F10).

**Executed for Phase B** (24 December 2026, `py -3.11 -B`): `reference/d05_reference.py --check` (output file identical); `reference/make_fixtures.py`, then `--check` (match) and a second generation with the same SHA-256; a count over `draft/content.md` of 67 numbers in answer tables and 11 in slip tables, all found in the two reference outputs (d05 and ch). Nothing else was run.

**Property tests (for T2):** W_net = T_m × 4π; P = T_m ω = W_net N/120; P changes sign with W_net and doubles with N; ΔE and the crossings do not change with N; scaling every stroke work scales W_net, T_m, P and ΔE by the same factor; the triangle and steady-load shapes give the same stroke works and W_net; E(0) = E(4π) = 0; with T_m > 0 and the three other works not positive, ΔE = W_e (1 − T_m/T_peak)²; adding the same work to compression and taking it from exhaust leaves W_net unchanged; a 360° request is always `unsupported`.

**Still to author at T1:** the plot axes of 4 (the torque and energy extremes over the slider ranges); a fixture for two cylinders handed to D04 once D04's specification exists; the stroke pressures form if faculty want it (5.5-F17).

**Browser scenarios (for T2):** the initial paused preset of 3.3; A001 to A003 with their observations; the expansion slider at 300 J and at 250 J shows the two state sentences of 2.6; a typed speed of 0 shows its sentence and keeps the previous result; export JSON and CSV and re-import; hidden tab pauses Play; mobile order; reduced motion; keyboard reach of every stroke and crossing value.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Concepts | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| O1 | C1, C2, C3 | A001 | P001, P002 | P101, P102 | F1, F2, F9, F16 |
| O2 | C3, C4 | A001 | P003, P004 | P103, P104 | F1, F1b, F10, F17 |
| O3 | C5, C7 | A002 | P005, P006, P007, P012 | P105, P106 | F0, F1, F3, F4, F5, F5m, F11, F12, F18, F19 |
| O4 | C6, C7 | A003 | P008 to P011 | P107, P108 | F1, F1b, F2, F5, F6, F8, F10, F13, F14, F15, F17 |

F7a to F7i check the input rules and F20 the hand-over to D04; neither belongs to one objective.

### 5.4 Source answer discrepancies and rights

No source answers exist (1.4). Repository values: every chapter value cited agrees to its printed digits (d05:L450). Two notes on wording (d05:L452 to L455): (a) the chapter's expansion peak angle, 435.15° ("75.15 deg past the stop", ch:L323), is a grid value at 0.05°; the refined angle is 435.1356°, the angle of D01's longest torque arm (d05:L125, L127; 5.5-F7); (b) the chapter heads its F3 "a cycle that gives no net work" (ch:L324) for a case of −20 J; this file names that case `motored` and keeps "no net work" for exactly zero (5.5-F5). Rights: all numbers newly authored; no figure or text from outside the repository.

### 5.5 Findings

Recorded, not fixed: each needs the owner, the plan's author or an upstream topic. No D01, D02 or plan file was changed.

| ID | Finding | Affects |
|---|---|---|
| 5.5-F1 | The D01 to D06 plan gives D05 Guided and Explore controls (plan 6.4 heading 6); the D07 to D12 part uses one mode (D01 5.5-F1, D02 5.5-F1). No chapter SSOT chooses one rule for the family. **Open** | WD-1; 2.2, 3.3, 4 |
| 5.5-F2 | **Who owns the four-stroke gas load (D02 5.5-F2, D01 5.5-F4 and F22).** D05 owns it: the four steady loads F_k = s_k W_k / 2r, the half turn each applies to, and the 720° layout are E15 content (plan 4.2 gives the 720° schedule to D05; D01 2.7 says D01 does not own it). D01 must still evaluate the torque, and D01's `gasLoad` offers only loads that are the same on both strokes; the plan's `'schedule'` kind (plan 6.1 heading 8) was not carried into the D01 draft. Proposed: D01 accepts a load that is steady on each half turn, as a list (two values on 360°, four on 720°), and stays the owner of the force physics; D05 builds the four-value list. D05 does **not** own D02-F5's load (a double-acting load driving on both strokes over 360°): that is not a four-stroke schedule and D05 refuses a 360° cycle. The same half-turn list would serve it, but who builds that list (D01's double-acting form or D02 as a fixture) was undecided at revision 0.2. **Adopted upstream (revision 0.3 of D01 and D02):** D01 accepts the half-turn list (D01 5.5-F23) and offers the work between two angles (D01 5.5-F24); D02 passes [F, −F] for its own F5. **Refused upstream, neither asked for by D05:** building that reversing load from D01's double-acting form (D01 5.5-F26) and the plan's free-segment `'schedule'` kind (D01 5.5-F25) | 2.3, 2.4.4, 2.7; F2, F9 reference-only (WD-8); D01, D02 owners |
| 5.5-F3 | D02's `'engine'` kind is "the torque of D01's slider-crank over one turn" (D02 2.2) and D01's run reports `cycleSpanRad` 2π (D01 2.7). The steady-load shape needs a 720° engine curve. D02 must accept an engine curve over 4π built from a four-value half-turn load. **Adopted (D02 0.3, 5.5-F19)**; D02-F25 reproduces D05-F2 (W 750 J, ΔE 869.889789 J) | 2.3; WD-8 |
| 5.5-F4 | D02 defines the coefficient C_E = ΔE/W as `singular` at W = 0 but gives no rule for a balanced cycle with W < 0 (D02 5.5-F11). Every motored run of D05 meets that case (F3, F5m). D05's rule, offered to D02's owner from D05's side (revision 0.3): when W ≤ 0 the coefficient has no value, because a negative share of the work has no teaching meaning; D05 shows a sentence and no number. **Adopted (D02 0.3, 5.5-F23):** `unsupported`, and D05's sentence may stand | WD-5; 2.6 |
| 5.5-F5 | The plan lumps "Net work zero or negative" into one state (plan 6.4 heading 6), and the chapter heads its −20 J case "a cycle that gives no net work" (ch:L324). This file splits them into two named states: `no-net-work` (F5, exactly zero within WD-4) and `motored` (F3, F5m, negative), each with the plan's diagnostic `D05.net-work-not-positive` and its own sentence | 2.5, 2.6; WD-4 |
| 5.5-F6 | The plan leaves two codes "to be added at T1" (speed zero or negative; a 360° cycle). Proposed: `D05.speed-not-positive` and `unsupported` `D05.not-four-stroke`; plus `D05.speed-out-of-range`, `D05.stroke-count`, `D05.not-finite`, `D05.out-of-range` `[New]` | 2.6, F7 |
| 5.5-F7 | The plan and chapter give the crank shape's peak at 435.15°, "75.15° after the stop" (plan 6.4 heading 7; ch:L323), a grid value. Refined: 435.1356°, 75.1356° after the stop, where D01's torque arm is longest (d05:L125; D01 5.5-F3 notes the same for D01) | 3.2 C3; F2 |
| 5.5-F8 | The plan's crank shape (D05-F2) leaves out the reciprocating mass and does not say how much that matters. With the rig's 0.8 kg at 1500 rev/min the fluctuation changes by +0.025 J, 2.9e-5 of it (d05:L152 to L154): the inertia part of the stored energy is zero at each stop and small near the crossings, which lie within 6° of a stop. Small for this case only; a lesson must not say "the mass never matters" | WD-3; 1.2 Excluded; F8 |
| 5.5-F9 | The plan states the hand form W_e (1 − T_m/T_peak)² for "a single working triangle" (plan 6.4 heading 8) without its conditions: T_m > 0, T_m below the expansion peak, and the other three strokes doing no positive work. It fails for a motored cycle and for a positive suction work (2.6) | 2.4.8; P008 |
| 5.5-F10 | Plan section 10 says D05 should "add D03 for the flywheel objective, or move that objective to D03's solved problems". This file keeps O4 and adds D03 as a model prerequisite for it only, consuming the plan's candidate `inertiaFor` helper. Revision 0.2 recorded that D03's specification had not been read. **Closed in part (revision 0.3):** D03's specification offers that helper with the same formula and midpoint convention and reproduces D05's 0.882376 kg·m² (D03 2.7, D03-F7b, D03 5.5-F13). Still open: both are drafts and the helper is not built | 1.1, 2.3; WD-9 |
| 5.5-F11 | The plan does not state D05's phase reference for D04: the curve starts with suction at θ = 0 and the working stroke starts at 360°. D04's firing delays shift the whole cycle (plan 6.5), so a delay of 360° makes a cylinder fire at 0° of the combined axis. D04's learner wording for "firing angle" must say which reference it uses, or a learner will be 360° out. D04's draft takes it up: it words delays as "firing delay" relative to cylinder 1 (D04 WD-9, D04 5.5-F11) | 2.7; D04 owner |
| 5.5-F12 | The plan's Experiment keeps suction, compression and exhaust works at or below zero and expansion at or above it, but does not say whether the model may take other signs. A pressure-charged intake can make the suction work positive `[Memory]`; this file accepts any sign in the model (WD-7) | 2.2, 2.6 |
| 5.5-F13 | The triangle shape does not depend on speed, so changing the speed changes only the power. In a real engine the torque curve changes with speed (the inertia of the piston, D01). The lesson must say once that the speed slider changes only how often the cycle happens (DR11) | 3.3 A002 |
| 5.5-F14 | The plan lists 5 fixtures; the objectives, solved problems and assessment need F1b, F5, F5m, F6, F7a to F7i and F8 to F20 here. Their numbers are new and unreviewed | 5.1; FD-14 |
| 5.5-F15 | The D01 draft cites the 720° schedule of D05 as "plan 6.5" (D01 1.2 and 5.5-F22); in the plan D05 is section 6.4 and D04 is 6.5 (plan 0.5), as D02 5.5-F18 records. Confirmed here; not changed (D01 files are outside this task). **Corrected in D01 0.3 (D01 5.5-F27)** | D01 1.2, 5.5-F22 |
| 5.5-F16 | Plan 7.2 lists stroke bars and energy bars as a part first needed by D05 and reused by D06. It may stay topic-local until its second use; the plot pair waits on a shared contract (D02 5.5-F12) | 4 |
| 5.5-F17 | Plan 4.2 lists D05 as a reuser of D01's E1 (gas load from pressures) "for the optional stroke shape". This file derives the steady loads from the stroke works, so E1 is not needed unless faculty want stroke pressures; no edge is proposed | 2.3; FD-10 |
| 5.5-F18 | The plan's group B says doubling the speed keeps "the same fluctuation of energy" but not that the flywheel for the same coefficient falls to a quarter (0.220594 against 0.882376 kg·m², d05:L42, L44, L45). Added to A002 More, since it is the commonest follow-up question `[New]` | 3.3 |
| 5.5-F19 | Plan 7.1 says D05 uses the engine rig for the optional stroke shape; the rig's declared speed is 100 rad/s, the D05 preset 1500 rev/min (157.08 rad/s, d05:L487). Harmless while the reciprocating mass is left out, because the shape then does not depend on speed (5.5-F8, F13) | 2.2 |
| 5.5-F20 | **What other drafts ask of D05 (revision 0.3 search of `topics/*/SSOT.md` and the chapter plans).** Taken up: D03's offer of the flywheel helper (5.5-F10); D02 5.5-F11, the missing rule for a negative net work (5.5-F4); D04's use of the phase reference (5.5-F11). Already answered: D01 1.2 and 5.5-F22 on the 720° schedule (5.5-F2, F15); D01 2.7 listing D05 under its gas-load equation E1 (5.5-F17: not needed, so no edge is adopted). Nothing else asks anything of D05. The requests to D01 and D02 (5.5-F2, F3) and the offer on a negative net work (5.5-F4) are adopted in their revision 0.3; D03 0.3 refuses nothing and records that D05 consumes `inertiaFor` (D03 5.5-F13). D05 states nothing about the time-average speed, so D03's withdrawn claim (D03 5.5-F18) does not touch it | 2.3, 2.7 |
| 5.5-F21 | Revision 0.2 asks model tests to compare crossing angles at 1e-9 rad (5.1), but the reference prints them to 0.0001°, so its fixtures can hold them only to 8.7e-7 rad. A tighter test needs the reference to print more decimals. Left as it is, so that the committed output is unchanged | 5.1 |
| 5.5-F22 | Revision 0.2 asked for one worked and one practice case per method (master L2) and named two methods under O3, but the cycle that does not pay (P007) had no practice case. P012 is added from F5m's values, so no reference value changed | 3.4, 5.3 |
| 5.5-F23 | Correction (revision 0.3). The consumer table of 2.7 named D04 as a user of the power relation E15. The D04 draft has no speed input and shows no power, so no consumer of E15 is proposed | 2.7 |
| 5.5-F24 | Found in building the model (wave 1, draft and preview only). (a) D01, D02 and D03 are now built, so the condition of WD-8 and the "not built" notes of 2.3 and 5.5-F10 are met: the model runs the steady-load shape through D01 and D02, and F2 and F9 are model tests at the fixtures' tolerances. Whether the Experiment shows the shape choice is wave 2's. (b) 2.6 gave no code for an input the model does not take or for an unknown shape: `D05.unknown-field` and `D05.shape-unknown` added. (c) The manifest names D01, D02 and D03 as model dependencies | 2.2, 2.3, 2.6; WD-8, WD-9 |

The lesson screens (stage B, 27 December 2026) and the repairs after the audit of 28 December 2026. All choices are provisional, for the owner.

| ID | Finding | Affects |
|---|---|---|
| 5.5-F25 | Was specified and not built. **Built 29 December 2026:** the choice of stroke shape in the Experiment (under More of the third activity; the two shapes are drawn together), the links from the worked examples that are one engine (P001, P003, P005, P007, P008) into the Experiment with that engine loaded, a tick on an activity once done, the stored energy read at the cursor while its curve is shown, and the areas above and below the mean hatched two ways. **Still not built, shared or owner's:** saving a run or an observation, export, the print record and import (4.1); the glossary; one question at a time with a navigator (3.5; all eight show on one page) | 2.2, 3, 4 |
| 5.5-F26 | Words that differ from 3 and from the manuscript: "the work is 650 J" for "falls to 650 J"; "To keep this engine" for "the preset", because the flywheel is now that of the engine on the stage; "0.08929 of it" for "0.0893"; two recall prompts and the four answers added; the start line of Activity 1 leaves out "the engine is paused. The torque there is 0 N·m."; the Recap has no "Next"; the Overview shows the drawing of the four strokes, not the preset curve (3.1); it no longer lists the outcomes in prose, the shared page listing the objectives | 3.1, 3.3, 3.7 |
| 5.5-F27 | Question P107 spoke of a plot that no screen shows, and a plot would mark the answer. The wording no longer mentions one; the tolerance stays at 1°. Its table row and 3.6 still say it is read from a plot | 3.5, 3.6 |
| 5.5-F28 | The objective O3 no longer says "one working stroke in two turns", which answered the opening guess. The Overview's figure is titled "Four strokes over two turns of the crank", which the lesson cannot avoid | 1.2, 3.1 |
| 5.5-F29 | The suction and exhaust sliders now have the ranges of 2.2; the speed is in rev/min with rad/s written under the slider | 2.2 |
| 5.5-F30 | The written problems use the IDs of 1.1. Practice P012 stands fourth on the Solved-problems page, beside worked P007 | 1.1, 3.4 |
| 5.5-F31 | Symbols: subscripts are true ones where Unicode has them; `C_E`, `E_highest` and `E_lowest` keep the underscore, a limit of the shared pages for the owner's list. This file and the manuscript keep the plain forms | 2, 3 |
| 5.5-F32 | The text files work out some displayed values by arithmetic on model outputs and given data (ratios such as mean over peak, ω², sums written out). `tests/content.test.ts` holds every number of two digits or more to the fixtures. The stroke works, powers, mean torques and speed bands come from the model | 3 |
| 5.5-F33 | The graphs of the reading pages have no table of values under them: the peaks, the mean and the energies are written beside them. The Experiment's graphs have their table under More | 4 |
| 5.5-F34 | What answers an open guess appears once the learner has guessed or carried out the action it is about; the guess stays optional. 3.3 lays out the mean line from entry: in Activity 1 the mean line, the mean torque and the table of means now wait, and in Activity 2 the lines under More wait. The power readout of Activity 1 still shows the answer of the guess of Activity 2 | 3.3 | Departure recorded; the last point **open**, for the owner |
| 5.5-F35 | Each run record goes back into its own model (tested), so replay is not affected and the adapter is unchanged. The record carries `method: "closed form and exact integration"` and the consumed versions `modelD01`, `modelD02` and `modelD03`, all 0.1.0. It does not carry `stateZeroRelTol` or `plotStepDeg`, which 4.1 names; no screen records a run yet | 4.1 |
| 5.5-F36 | The record now carries `stateZeroRelTol` 1e-9 and `plotStepDeg` 1 as 4.1 names them (beside `method`), and the screens draw their curve every 1°, the step 3.6 reads P107 from; they drew every 2°. Two faults seen under More are fixed: a doubled full stop after the coefficient sentence, and rounding noise printed as a long decimal in the table of values | 3.6, 4.1 |

## 6. Implementation and readiness

**What exists (28 December 2026), a draft for preview builds only:** `topic.ts`, `model.ts`, `run.ts`, `view.ts`, `content.ts`, `lesson.ts`; the screens `Lab.tsx`, `TryCycle.tsx`, `Plots.tsx`, `Figures.tsx`, `Hints.tsx` and `lab.css` for all six sections; unit, drawing and browser tests in `tests/`. The paragraph below is the earlier plan of these files.

Later T2 files, only after scope approval, the master Q3/Q4 queue and DD-8: `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (the content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2, consuming D02, D01 and D03 through their declared APIs only), `Lab.tsx`, original figures D05-FIG1 to D05-FIG5 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. The plot pair only after D02 5.5-F12 is settled.

**Phase B record (24 December 2026).** The owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully"; that instruction is taken as the go-ahead for Phase B. It is not an item-by-item scope review, a source check or a faculty approval. Drafted: `draft/content.md`, `draft/fixtures.json` and its generator `reference/make_fixtures.py`. Nothing is implemented: no `topic.ts`, no runtime code, no test, no asset. T0 source intake and every gate below stay BLOCKED.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. Numbers computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FD-14) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, X-3, FD-1); FD-5, FD-10, FD-13; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content, lesson and screens exist and their tests pass locally; no independent review of them; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | The topic's browser tests and the accessibility sweeps were run locally in Chromium with a temporary preview admission; no other browser, no device, no user test |
| Performance/security/export | BLOCKED | Not executed; export is not built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions; T2 also waits on DD-8, on the D01, D02 and D03 drafts being approved and built (5.5-F2, F3, F4 and F10 are answered in the drafts) |

Record of this revision: baseline `8a9f556`, branch `claude/content-d05` cut from the D02 draft head `f9bfdb7`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D05. Record of revision 0.3: baseline `eed47aa` (`integration/wave1-2026-12-22`), branch `claude/phase-b-governors`, master revision 0.11.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions DD-1 to DD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| DD-1 Chapter placement | Keep `chapters/CH06-dynamics/`; decide the split later | Header, 1.1 | Change the path in the header and 1.1 |
| DD-2 Queue and teaching order | Follow the master queue (D05 before D04, master Q3); teaching order D01, D02, D03, D05, D04, D06 | 1.1, 1.3 Transfer, 3.7 Next | Change the prerequisite and next-topic links |
| DD-3 Speed-free exports; rest | Not used: D05 refuses ω ≤ 0 for its power relation; the steady-load shape has no reciprocating mass, so D01's speed does not enter | 2.2, 2.6 | — |
| DD-4 Limits | Keep every crank-shape case inside the M04 limits | F2, F9, F7i | Add cases with larger cranks |
| DD-5 Clockwise | Refuse | 2.1 | Add a mirrored convention and its fixtures |
| DD-6 Plant visit | None now | 4, 6 | Add a station section |
| DD-7 Failure value | A failed quantity inside a `valid` run; the coefficient `singular` at zero work, as D02 | 2.6, F5, F6 | Rename the status in 2.6 and the fixtures |
| DD-8 Build waits for the K run contract | Yes for T2 (through D01); T1 need not wait | 6 | — |
| DD-9 Private prototype | Ignore until supplied | — | Review under master L4 |
| DD-10 Force arrow kind | Owner and design review; D05 draws no force arrows | — | — |
| DD-11 Chapter SSOT | After faculty have seen the plan's sections 3 and 4 | Header | Move shared rules to a chapter SSOT |
| DD-12 Five-student test | Applies | 1.1 Duration | Remove the measured-duration line |
| WD-1 Modes `[New]`, **open** | Guided and Explore (master default; plan 6.4) rather than the D07 to D12 part's one mode (5.5-F1). Kept open: to be settled for the whole family, not by this file | 2.2 Controls, 3.3, 4 | Rewrite 3.3 for one mode with an optional unmarked guess; drop the Mode column |
| WD-2 Triangle apex `[New]` | Apex at mid-stroke, fixed (the plan's sketch has no apex input; FD-10 asks about the shape) | 2.1, 2.4.3 | Add an apex input; the hand form of 2.4.8 still holds for any apex, the crossing angles change |
| WD-3 No reciprocating mass in the steady-load shape `[New]` | As the plan's D05-F2; its size printed once (F8) | 2.1, 2.4.4, F2, F8 | Add `reciprocatingMassKg` and pass D01 the crank speed; refit F2 |
| WD-4 Cycle states `[New]` | `driving`, `no-net-work`, `motored`; zero when \|W_net\| ≤ 1e-9 × max(largest \|W_k\|, 1 J) | 2.5, 2.6 | Use one state with the plan's diagnostic only |
| WD-5 Coefficient when W_net ≤ 0 `[New]` | At zero, D02's `singular`; below zero not shown, with "Not defined: this cycle gives no work to compare with". D02 0.3 gives `unsupported` there (D02 WD-8), so the two agree | 2.6, F3, F5m | Show D02's own sentence instead |
| WD-6 Speed bounds `[New]` | 0 < ω ≤ 1000 rad/s in the model (D01's upper bound); 600 to 3000 rev/min on the slider (plan) | 2.2, 2.6, F7a to F7c | Change the bound and F7c |
| WD-7 Stroke signs `[New]` | Any sign in the model, \|W_k\| ≤ 10⁶ J; usual signs on the sliders | 2.2, 2.6, F7f, 5.5-F12 | Refuse unusual signs with a new code |
| WD-8 Steady-load shape reference-only `[New]` | Until D01 and D02 are built (their revision 0.3 specifications accept a half-turn load list and a 720° engine curve; 5.5-F2, F3), F2 and F9 are reference-only and the Experiment's shape choice is hidden | 2.2, 2.3, 3.3, 5.1 | Show the choice once both are built |
| WD-9 Flywheel from D03 `[New]` | Through the plan's candidate `inertiaFor`; until D03's helper is built, the flywheel parts of A003, P008 to P011 and P108 are authored but not built | 2.3, 2.4.9, 3.3 to 3.5 | Move them to D03's solved problems (plan section 10's other choice) |

Faculty items the file relies on with the plan's proposal: FD-2 (extended stop at θ = 0, "top dead centre" offered for an upright engine), FD-5 (0.5 %), FD-6 (no friction), FD-9 (C_s as the total spread; midpoint speed, through D03), FD-10 (suction first; triangles as the default shape; stroke names), FD-13 (symbols T, T_m, W, E, ΔE, C_E, C_s, N, ω), FD-14 (independent review). Proposals of this file that are not plan decisions and await faculty or the owner: the new codes, limits and sentences (2.2, 2.6); the named states (2.5); the playback rate and plot rules (2.8, 4); the CSV columns (4.1); fixtures F1b and F5 to F20 (5.1); the solved problems beyond the plan's three, the assessment items and wording (3.4, 3.5); the atol values (3.6).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 0.1 section 6.4, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (the explicitly idealised 720° stroke torque schedule; cycle span 4π, signed work integral and P = W × cycles per second; prerequisites D01 and D02, with D03 added for O4; "no measured combustion claims; phase conventions", now DR11, 2.1 and 2.7) and its hand-check as fixture D05-F0, recomputed and correct. Added: `reference/d05_reference.py` and its output.

**Revision 0.3 (24 December 2026):** Phase B on the owner's instruction of 24 December 2026. Added `draft/content.md`, `draft/fixtures.json` and `reference/make_fixtures.py`. Reconciled with the other drafts: D03 offers the flywheel helper (2.3, 5.5-F10); a rule for a negative net work offered to D02 (5.5-F4); D04's use of the phase reference noted (5.5-F11); search recorded (5.5-F20). Added the practice problem P012 for a cycle that does not pay (3.4, 5.5-F22), for which there was none. Added answer tolerances for angles, speeds, the coefficient and cycles per second (3.6) and recorded the printed precision of crossing angles (5.5-F21). No model, equation or reference value changed.

**Revision 0.4 (24 December 2026):** Repairs from an independent audit of the lesson manuscript. P104, P107 and P108 state their stroke works instead of pointing to another item; P101 and P105 have written choice lists; C3 states the crank and rod behind the 546.128 N·m peak; 3.6 records that learner text shows four significant figures. No model, equation, number or reference value changed.

**Revision 0.4, upstream follow-up (24 December 2026):** brought into line with D01, D02 and D03 revision 0.3 (read on branch `claude/phase-b-engine`): the revisions cited, 2.1, 2.3, 2.5 to 2.7, 5.5-F2, F3, F4, F15, F20, the status row and WD-5 and WD-8. Adopted upstream: the half-turn gas load, the work between two angles, the 720° engine curve and `unsupported` for a negative net work. Refused upstream and not needed here: a free-segment load schedule and a reversing load built from D01's double-acting form. The steady-load shape stays reference-only until D01 and D02 are built. No model, equation, tolerance, fixture or reference value changed.

**Revision 0.5, lesson screens (stage B) and audit repairs, 27 and 28 December 2026:** the screens of all six sections; the repairs of 5.5-F25 to 5.5-F34. No model equation, fixture or expected value changed; the model gained a speed-band helper. Still draft; no approval; every gate as before.
