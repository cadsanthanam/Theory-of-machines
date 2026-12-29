# D06 — Intermittent machines

Revision 0.3 | 24 December 2026, screens repaired 29 December 2026, plot step recorded the same day | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`, reconciled in Phase B with the requests of the other D specifications; not reviewed, not approved; a draft, preview-only model was written from it on the owner's instruction of 24 December 2026, section 6)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1, D01 to D06, non-normative) is the companion; the upstream drafts are D02 (`topics/D02-turning-moment-energy/SSOT.md`, revision 0.3 draft, commit `cfc400d`) and D03 (`topics/D03-flywheel-sizing-speed/SSOT.md`, revision 0.3 draft, commit `eff1bde`) | Reviewer: pending

Sole topic SSOT for D06. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (DR1 to DR12) and decisions (DD-1 to DD-12, FD-1 to FD-14) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_reference_output.txt`) or by the topic-local script `reference/d06_reference.py` (output cited as **d06:L*n***, line *n* of `reference/d06_reference_output.txt`). The two scripts share no code; the second recomputes every chapter value it uses and checks that it prints the same digits: 86 of 86 (d06:L304). Tags: `[Memory]` a teaching statement recalled by the author, needing faculty review; `[New]` wording or a value proposed here; `[Derived]` computed; `[Repo]` taken from a repository file. Plan sections are cited as "plan 6.6" and so on; the upstream drafts as "D02 2.2", "D03 2.4.8" and so on.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D06 Intermittent machines; family Dynamics and vibrations, engine-dynamics part (master A3). Chapter number and name wait on DD-1; no display number is used here |
| Prerequisites | D02 (turning moment and energy) and D03 (flywheel sizing and speed), as in the starter and plan 6.6 heading 4. Both are **model** prerequisites: D06 builds the load schedule of the machine on the flywheel shaft and passes it to D02 for the energy accounting, and to D03 for the flywheel's size, speeds and stall (2.3). It re-derives neither. No other edge is proposed; D06 needs nothing from D01, D04 or D05 |
| Required prior skills (not edges) | Force times distance as work; power as energy per second; shear strength times sheared area as a force `[Memory]` (plan 6.6 heading 4); rev/min to rad/s. The Overview carries a three-line refresher (270 rev/min = 28.274334 rad/s, d06:L345) |
| Model ownership | D06 owns model `d06-intermittent-machine`: equation set E17 of plan 4.2 (punch force, energy per hole, share of the cycle, motor power, the flywheel's share) and the **load schedule** of an intermittent machine: the pulse on the flywheel shaft, the motor's torque or power, the recharge after each operation, the idle time and the fastest steady rate (2.7). Candidate consumers: none in D01 to D06 (plan 4.2) |
| Duration | 45 minutes, a planning estimate only `[New]`, to be replaced by a measured figure from the five-student test (DD-12). The Overview shows it as "about 45 minutes"; the master's title-bar duration (U2) still needs an approved figure |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md` line 47: "Punch/rivet/press torque or work pulses, recharge and inertia"; "Size flywheel from specified duty cycle"), provisional; the syllabus is not approved. No prototype stands behind this topic (plan H-03, plan 10) |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c6` (D06-C1 to D06-C6); Experiment activities D06-A001 to D06-A003; worked and practice problems D06-P001 to D06-P012; assessment items D06-P101 to D06-P108; figures D06-FIG1 to D06-FIG5; fixtures D06-F0 to D06-F5, D06-F6a, D06-F6b, D06-F6c and D06-F7 to D06-F30 |

### 1.2 Objectives

The four objectives are the plan's D06-O1 to D06-O4 (plan 6.6 heading 3), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| O1 | Find the energy of one operation from the force and the distance, or take it as given | C1, C2 | D06-A001, D06-A002 | P001 (worked), P002 (practice) | P101, P105 | F1, F8, F9, F17, F21 |
| O2 | Find the motor power from the energy per operation and the cycle time, and the motor's share of the energy during the operation | C3 | D06-A001 | P003 (worked), P004 (practice) | P102, P103 | F0, F1, F10, F11, F18, F19, F25, F26 |
| O3 | Find the energy the flywheel gives during the operation, and the inertia for an allowed fall of speed | C4 | D06-A002, D06-A003 | P005, P007 (worked), P006, P008 (practice) | P104, P108 | F1, F2, F7, F12, F13, F14, F20, F24, F28 |
| O4 | Find the speed after the operation and the time to recharge, and recognise a flywheel or a motor too small for the duty | C5, C6 | D06-A003 | P009, P011 (worked), P010, P012 (practice) | P106, P107 | F3, F4, F5, F6a to F6c, F15, F16, F22, F23, F27, F29, F30 |

Excluded content, and why: the torque curve's work, stored energy and fluctuation (D02 owns them; D06 consumes them); the flywheel's size from a fluctuation, its speeds and the stall condition (D03); the press linkage's forces and kinematics (D01, K02; the crank is a drawing only, DR12, and assumption (b) of 2.1 stands in for its kinematics, its size measured by F8); the shear of real materials beyond one shear strength (machine design); the motor's own characteristic, slip and starting (an electrical machines course); a clutch, a brake and the press's frame; friction (DR11); a shaft that twists (rigid, DR11); clockwise rotation (DD-5).

### 1.3 Application, question, misconceptions, scaffolds, transfer

**Application `[New]`.** A workshop press punches a hole in steel plate once every two seconds. The punching takes a large force for a small part of each second, then nothing happens until the next hole. A motor big enough to punch the hole by itself would sit idle most of the time. A smaller motor and a flywheel do the job: the motor turns all the time and the flywheel stores its work for the next hole.

**Driving question `[New]`.** "This press must punch 30 holes a minute. How large a motor does it need, and how heavy must its flywheel be so that it does not slow down by more than 10 %?"

**One idea (plan 6.6 heading 1, `[Repo]`).** "In a press, the motor works all the time at a small steady power and stores its work in the flywheel. The flywheel does the punching."

**Misconceptions addressed `[Memory]`.** (a) "The motor must be strong enough to punch the hole." One hole takes 1357.168 J in 0.12 s; the motor of 678.584 W gives only 81.430 J in that time, and the flywheel gives the other 1275.738 J (d06:L24, L27 to L30; ch:L389, L390). (b) "Twice the plate, twice the energy." The force and the distance both grow with the thickness, so twice the plate takes four times the energy: 603.186 J at 8 mm, 2412.743 J at 16 mm (d06:L39, L41; ch:L394, L396). (c) "A bigger flywheel lets the press punch more holes a minute." The rate is set by the motor's energy; the flywheel only stores it: a 500 W motor that keeps giving its power at a lower speed can keep up with at most 22.105 holes a minute whatever the flywheel (d06:L90; ch:L417); a 500 W motor of steady torque slows the press until it stops. (d) "The share of the time and the share of the angle are the same thing." They are equal under this topic's assumptions (2.4.6), but only if both are measured on the same shaft: in this press the punch takes 21.6° of the crank's 360° and 194.40° of the flywheel's 3240°, 0.06 of each (d06:L32, L486, L487); dividing one shaft's angle by the other's gives a motor energy of 9.048 J instead of 81.430 J (d06:L29, L488). The assessment item P108 puts the same error with its own numbers. (e) "If the flywheel is spinning, it can always finish the hole." A flywheel of 2.394 kg·m² entering the punch at 270 rev/min holds 956.803 J, less than the 1275.738 J the punch takes from it, and stops three-quarters of the way through (d06:L76 to L79; ch:L414, L415).

**Scaffolds `[New]`.** A three-bar picture of the energy of one hole (motor during the punch, flywheel, total) on every result; the duty cycle drawn as a time line with the operation shaded; speeds in rev/min and rad/s side by side; the flywheel shaft and the crank shaft named every time an angle is used; hints one at a time (master L2).

**Transfer `[New]`.** The same bookkeeping sizes the flywheel of a shearing machine, a riveter, a forging hammer or a stone crusher: any machine whose load comes in short pulses. A governor is a different device: when the load changes for good it keeps the mean speed nearly the same, by changing the energy supplied (D11; one contrasting sentence in the Recap).

### 1.4 Source map and rights

**BLOCKED.** No lecture notes, textbook or faculty problem set was opened (plan X-3, FD-1). Every teaching statement tagged `[Memory]` needs faculty review; every number is newly authored and computed by the two scripts named in the header. Nothing is copied from a textbook. No figure exists yet; D06-FIG1 to D06-FIG5 are to be drawn in code from the model (4), with no third-party asset. When sources are supplied, each solved-problem type of 3.4 is matched to the notes problem by problem (FD-1), in particular the energy per hole (FD-11), and any disagreement goes to 5.4.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d06-intermittent-machine`, version 0.1.0 (draft), owner D06. Convention `D-xy-ccw-v1` (plan section 3), applied to the **flywheel shaft**: its angle counter-clockwise, the motor's torque positive, the operation's torque negative. Consumes D02 and D03 (2.3). **Exact for this model**: the bookkeeping of 2.4.1 to 2.4.5 (given the assumptions below), the angle schedule with a steady-torque motor and the time schedule with a steady-power motor (2.4.6, 2.4.7). The uniform-punch-speed share t/(2s) is an **idealisation** whose size is shown once (F8); the speed curve is D03's |
| Quantities | One operation (a hole, a rivet, a cut) per cycle. Energy per operation E (J); cycle time t_c (s), or operations per minute n = 60/t_c; share of the cycle taken by the operation f (0 < f < 1); motor power P (W); flywheel turns per cycle G (the gear ratio between the flywheel and the crank, plan 6.6 heading 8); flywheel inertia I (kg·m²); flywheel speed ω (rad/s). For a punch: hole diameter d, plate thickness t, shear strength τ, ram stroke s (m, Pa) |
| Two kinds of schedule `[New]` | **Angle schedule** (a press): the operation is a torque pulse on the flywheel shaft over an angle f Θ of the cycle angle Θ = 2π G, against a **steady-torque** motor; D06 builds it as a D02 `'polyline'` curve and passes it on. **Time schedule** (a riveter): the operation takes E in a time t_op against a **steady-power** motor; D06 works in time and uses D03's flywheel energy relation. A steady-power motor with an angle pulse, or a steady-torque motor with a timed operation, is `unsupported` in version 0.1 (WD-4; its size is shown once by F7) |
| Assumptions (plan 6.6 heading 8, each a faculty item FD-11) | (a) The punch force falls in a straight line from its largest value to zero as the punch goes through the plate, so the energy is half the largest force times the thickness. (b) The punch moves at a uniform speed over the ram's travel of 2s a cycle, so punching takes the share f = t/(2s) of the cycle. (c) The motor gives a steady torque (press) or a steady power (riveter) while it works. Further, `[New]`: (d) a motor with more power than the duty needs works at its rating while the flywheel is below its speed before the operation, never gives more than the operation takes while the flywheel is at that speed, and idles once the flywheel is full (WD-3, 2.4.9); (e) rigid parts, no friction other than the operation's (DR11), one direction of turning (DD-5); (f) on the flywheel shaft the default pulse is flat (`'rectangle'`) with the energy of (a), although the force of (a) falls: an idealisation, its size in 2.4.10 |
| Mapping to the master frame (S1) | The identity map on the flywheel shaft, as D02 and D03 |
| Method | Closed-form bookkeeping (2.4.1 to 2.4.5). The angle schedule is a straight-line curve with jumps, integrated exactly by D02 (D02 2.4.10). Speeds, inertia, stall and cycle time from D03 (D03 2.4.2 to 2.4.14). The time schedule in closed form (2.4.7), with D03's `speedAfter` for a speed at a time. No time stepping in the model |
| Outputs | 2.5 |
| Status | Run status `valid`, `event-limited` (stall inside the operation), `infeasible` (motor too small; no running speed), `invalid-input`, `unsupported` (master S2, S3) |
| Verification | Independent reference `reference/d06_reference.py` (two routes per quantity, 5.2) and the chapter script (ch); model tests at rtol 1e-9 on energies and inertias and 1e-9 rad on stall angles (plan 6.6 heading 8; master S4) |

### 2.2 Inputs of the model

| Key | Symbol | Meaning | SI unit | Allowed `[New]` unless stated | Default |
|---|---|---|---|---|---|
| `operation` | — | `{ kind: 'punch'; holeDiameterM; plateThicknessM; shearStrengthPa; strokeM }` or `{ kind: 'energy'; energyPerOperationJ; share }` (angle schedule) or `{ kind: 'timed'; energyPerOperationJ; operationTimeS }` (time schedule) (plan, with `share` and `'timed'` added, 5.5-F3) | m, Pa, J, —, s | d 1 to 100 mm; t 0.5 to 50 mm with t ≤ d and t ≤ s (revision 0.3, 5.5-F19; t ≤ d from 5.5-F26); τ 10 to 2000 MPa; s 10 to 500 mm; E 1 J to 10 MJ; 0 < share < 1; t_op > 0 | punch 20 mm, 12 mm, 300 MPa, 100 mm |
| `pulseShape` | — | `'rectangle'` or `'triangle'` (apex at mid-operation) of the same energy and angle | — | Angle schedule only | `'rectangle'` |
| `cycleTimeS` | t_c | Time per operation (60 / operations per minute) | s | 0.1 to 3600 s; with `'timed'`, t_c > t_op, or "as fast as the motor allows" | 2 (30 a minute) |
| `flywheelTurnsPerCycle` | G | Flywheel turns per operation | — | 1 to 50 (the cycle angle 2π G); angle schedule only | 9 |
| `inertiaKgM2` | I | Flywheel inertia | kg·m² | As D03 2.2 | 16 |
| `speed` | ω | `{ kind: 'from-rate' }` (the midpoint speed 2π G / t_c, default for the angle schedule), or `{ kind: 'before-operation'; speedRadS }` (5.5-F4). The time schedule has no flywheel turns per cycle and takes `'before-operation'` only | rad/s | As D03 2.2 | `{ kind: 'from-rate' }`: 270 rev/min |
| `motor` | P | `{ kind: 'balanced' }` (just enough: P = E/t_c), `{ kind: 'steady-torque'; powerW }` (rated by its energy per cycle: T = P t_c / (2π G), which is P/ω_mid at the rate's speed; revision 0.3) or `{ kind: 'steady-power'; powerW }` (plan) | W | 1 W to 1 MW | `{ kind: 'balanced' }` |

Cross-field constraints: the angle schedule takes the motor kinds `'balanced'` and `'steady-torque'`; the time schedule takes `'balanced'` and `'steady-power'` (WD-4). With `'from-rate'`, the midpoint speed is 2π G / t_c; for a rectangular pulse against a just-enough steady torque this makes the cycle time exactly t_c (2.4.6); for a triangular pulse, or a motor with power to spare, the cycle time the speeds give differs a little from t_c and is reported as computed (5.5-F4, F21). With `'before-operation'` the cycle time is likewise an output: the motor torque stays P t_c/Θ, and `motorPowerW` is then the power at the rate asked, not the average power at the speeds given. `'from-rate'` with a `'timed'` operation is `unsupported` (2.6). The ranges of D02 and D03 apply to what D06 passes them: a pulse torque above 10⁶ N·m (D02 2.2), or a speed outside 0.1 to 2000 rad/s (D03 2.2), comes back as their `invalid-input` code (5.5-F23).

**Experiment controls** (plan 6.6 heading 6, `[Repo]`):

| Control | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Time in the cycle (cursor) | s | 0 to the cycle time (2 at the preset) | 0.01 | 0 | Guided |
| Plate thickness | mm | 4 to 20 | 1 | 12 | Guided |
| Flywheel inertia | kg·m² | 1 to 40 | 1 | 16 | Guided |
| Hole diameter | mm | 10 to 30 | 1 | 20 | Explore |
| Shear strength | MPa | 100 to 400 | 10 | 300 | Explore |
| Holes per minute | per minute | 10 to 60 | 5 | 30 | Explore |
| Motor | choice, W | "just enough", or 100 to 3000 | 50 | just enough | Explore |

Fixed in the preset (plan): ram stroke 100 mm; flywheel at a mean of 270 rev/min, nine turns for each hole. Guided and Explore follow the plan (WD-1, kept open). The holes-per-minute control changes the cycle time and, with the turns fixed, the mean speed (5.5-F4).

### 2.3 What is consumed, and from whom

| From | What | API today | Gap and handling |
|---|---|---|---|
| D02 (E7, E8) | For the angle schedule: the work per cycle, the stored energy at any angle, its highest and lowest values with their angles, and the fluctuation of energy, for the curve D06 builds: a motor torque against a pulse (2.4.4) | None built: D02 is a draft (revision 0.3); its candidate `d02Run(params)` with `'polyline'` curves (D02 2.2) | D06 passes the motor torque as the curve, `[(0, T_m), (Θ, T_m)]`, and the pulse as the load curve, `[(0, 0), (0, T_p), (fΘ, T_p), (fΘ, 0), (Θ, 0)]` for the rectangle (a jump is two vertices at one angle, and the end torque equals the start torque, as D02 requires). With power to spare (2.4.9) the motor curve is `[(0, T), (θ_off, T), (θ_off, 0), (Θ, 0), (Θ, T)]`, so that the cycle balances and the end torque equals the start torque. A motor too small is decided by D06 before D02 is called, since its cycle does not balance. D02 0.3 accepts any cycle angle up to 100π, 50 flywheel turns, for every curve kind (d06:L348, L350), so the press's 3240° (18π, d06:L347) is inside it (5.5-F1, settled). D03's reference encodes the F1 press in the same two curves (d03:L412 to L429) |
| D03 (E11, E12) | The inertia for an allowed fluctuation, `inertiaFor(ΔE, ω_mid, C_s)` (D03 2.7) | D03's candidate helper | The allowed-drop statement ("not below ω₂") becomes ω_mid = (ω₁ + ω₂)/2 and C_s = (ω₁ − ω₂)/ω_mid, which the exact midpoint identity turns into I = 2ΔE/(ω₁² − ω₂²) with no approximation (d06:L170, L171) |
| D03 (E13) | For the angle schedule: `d03Run` with D06's D02 parameters, I, and the speed as `'midpoint'` or `'at-angle'` at θ_ref = 0 (the start of the operation); highest and lowest speeds, the coefficient, the stall angle, the smallest inertia, the cycle time, and the query `d03Query` with the time from the reference angle (`D03Query.timeFromRefS`, D03 2.5) | D03's candidate `d03Run`, `d03Query` (revision 0.3) | D03's `D03.stall` and `D03.no-running-speed` are passed on (2.6). `stallAngleRad` is in (0, Θ] here, since θ_ref = 0. D03's time-average speed need not be below the midpoint; D06 does not say that it is |
| D03 (E11 at a point) | For the time schedule: the speed after the flywheel gives an energy, ω₂ = √(ω₁² − 2 E_given / I) | `speedAfter(speedBeforeRadS, energyGivenJ, inertiaKgM2)` (D03 revision 0.3, 2.4.14; it took up D06's candidate edge, 5.5-F2) | A negative E_given means the flywheel takes energy in. If E_given ≥ ½ I ω₁² the result is `event-limited`, `D03.stall`, with no value |

Nothing else is consumed. D03 revision 0.3 declares no grid: it finds a stall by walking D02's breakpoints and integrates the time piece by piece between them (D03 2.4.8, 2.4.10), so the length of the press's cycle needs no special handling.

### 2.4 Derivation `[Memory]` (signed, SI)

**2.4.1 The punch.** The punch shears a cylinder of the plate of diameter d and height t; the sheared area is π d t, and the largest force is F_max = τ π d t (plan E17): 226194.67 N for the preset (d06:L23; ch:L389).

**2.4.2 Energy per operation.** With assumption (a) the force falls in a straight line from F_max to zero over the thickness, so the work is the area of a triangle, E = ½ F_max t = ½ τ π d t²: 1357.168 J (d06:L24; Simpson's rule of the force over the travel agrees, d06:L18). Since F_max grows with t and the distance is t, E grows with t²: 1.5 times the plate, 2.25 times the energy (d06:L203). For an operation given by its energy alone, E is an input.

**2.4.3 Share of the cycle and motor power.** With assumption (b) the ram travels 2s each cycle at a uniform speed and punches over t of it, so f = t/(2s) = 0.06 (d06:L25). The motor must supply E every cycle, so its power is P = E / t_c = 678.584 W (d06:L28; ch:L390), the average power of the duty, far less than the power during the punch.

**2.4.4 Who supplies the energy during the operation.** During the operation the motor gives E_m = P f t_c = f E (81.430 J), and the flywheel gives the rest, ΔE = E (1 − f) (1275.738 J) (d06:L29, L30; ch:L390). Between operations the motor puts that ΔE back: the **recharge**. On the flywheel shaft (angle schedule) the motor's steady torque is T_m = E/Θ = 24 N·m and the punch's torque T_p = E/(fΘ) = 400 N·m, over 194.40° of a 3240° cycle (d06:L31 to L34; ch:L391). The stored energy of D02 is highest at the start of the punch (0 J) and lowest at its end (−1275.738 J), so D02's fluctuation of energy is exactly the flywheel's share (d06:L19, L35). A triangular pulse of the same energy and angle crosses the motor torque inside the pulse, and the flywheel's share is E (1 − T_m/T_peak)² = 1276.959 J, 0.0957 % more (d06:L63, L65 to L67; ch:L411).

**2.4.5 Flywheel size.** D03's sizing applies to ΔE: I = ΔE / (ω_mid² C_s) (D03 2.4.4), 15.957936 kg·m² for 10 % in total at 270 rev/min, the speed falling from 283.500 to 256.500 rev/min (d06:L36, L37; ch:L392). For an allowed drop from ω₁ to no lower than ω₂, I = 2ΔE / (ω₁² − ω₂²), the same relation (2.3).

**2.4.6 The angle schedule, steady torque: time and angle.** On each part of the cycle the net torque is constant, so ω² changes linearly with the angle, and the time for an angle Δθ between speeds ω_a and ω_b is 2 Δθ / (ω_a + ω_b) `[Derived]`. With a just-enough motor the punch and the recharge run between the same two speeds, so **the share of the time equals the share of the angle exactly**, and the cycle time is exactly Θ / ω_mid, for any flywheel: punch 0.120000 s, recharge 1.880000 s, cycle 2.000000 s (d06:L53 to L57; ch:L406). This is the plan's statement (plan 6.6 heading 8) with a proof. Hence the `'from-rate'` speed, 2π G / t_c, is exact here. With a triangular pulse the net torque is not constant and the equality is an approximation; with an idle part (2.4.9) it does not hold.

**2.4.7 The time schedule, steady power.** With a steady-power motor and an operation that takes its energy at a steady rate, I ω dω/dt is constant on each part, so ½ I ω² changes linearly in time `[Derived]`. The flywheel gives ΔE = E − P t_op (zero if that is negative, 2.4.9); ω₂ = √(ω₁² − 2ΔE/I), D03's `speedAfter`; the recharge takes t_r = ΔE / P; the shortest cycle is t_op + t_r = E / P and the fastest steady rate is P / E operations a second, or 1/t_op if that is smaller (riveter: 6240 J, 320.00 to 253.90 rev/min, 2.8364 s, 990 an hour; d06:L102 to L106; ch:L420). The angle turned is I (ω₁³ − ω₂³) / (3 ΔP) on each part, ΔP the net power, so here too, with no idle part, the share of the angle equals the share of the time, 0.22 each (d06:L107, L108); the plan's statement that they differ for the riveter does not hold (5.5-F5).

**2.4.8 A motor too small.** If P t_c < E, the motor cannot put back what each operation takes: the flywheel is short by E − P t_c every cycle and slows down at every operation until it stalls. No steady duty exists: `infeasible`. The fastest steady rate with this motor is P/E. A motor's power here is its average over one cycle. A 500 W motor gives 1000 J per 2 s cycle against 1357.168 J: short by 357.168 J (d06:L87 to L89). The two consequences assume different motors. **P/E**, at most 22.105 holes a minute (d06:L90; ch:L417), needs a motor that keeps giving 500 W at the lower rate. **Slowing until it stops** needs a motor of steady torque at fixed gearing, whose energy per cycle does not change as it slows: started from the F1 speed (283.465 rev/min) with a flywheel of 16 kg·m² and a steady-torque motor of that power, it punches 17 holes and stops in the 18th (d06:L93 to L95; time stepping hole by hole agrees, d06:L92).

**2.4.9 A motor with power to spare `[New]`, rewritten in revision 0.3 (5.5-F21).** If P t_c > E, assumption (d). **Time schedule:** the flywheel gives ΔE = max(0, E − P t_op); the recharge takes ΔE / P; the motor idles for t_c − E/P, or for t_c − t_op when the motor can do the operation alone (P t_op ≥ E: it then gives only E, and the speed does not change). The riveter with a rivet every 5 s: recharge 2.836364 s, idle 1.363636 s; a 12 kW motor needs no help from the flywheel (d06:L376 to L384). **Angle schedule:** the motor's torque is T = P t_c / Θ, never more than the pulse torque T_p while the punch is working; the flywheel's share is ΔE = E − T fΘ (no longer E (1 − f) of the duty); the motor works until it has given E, at θ_off = E/T, and then gives nothing to the end of the cycle, the flywheel turning at its speed before the punch. The curve of 2.3 then balances, and D02 and D03 do the rest. The idle part runs at the highest speed, so the cycle time is **less** than t_c: with a 1000 W motor on the press, T = 35.368 N·m, the flywheel gives 1237.168 J, it is full again at 2198.612° of 3240°, and the cycle takes 1.970272 s, not 2 (d06:L364 to L371). `'from-rate'` sets the midpoint speed, not the exact rate, in this case. `rechargeTimeS` and `idleTimeS` are (θ_off − fΘ)/ω_mid and (Θ − θ_off)/ω₁.

**2.4.10 A flywheel too light.** With the speed stated before the operation, D03's stall eligibility (D03 2.4.8) applies at θ_ref = 0: the cycle is completed only if ½ I ω₁² > E(0) − E_min, that is I > 2 [E(0) − E_min] / ω₁². For a rectangular pulse the stored energy is highest at θ = 0, so E(0) − E_min = ΔE; for a triangular pulse the stored energy first rises a little, by 0.610726 J, so the smallest inertia from that speed is 3.193115 kg·m², not 2ΔE/ω₁² = 3.194643 (d06:L401 to L404; revision 0.3, 5.5-F20). Otherwise the flywheel stops inside the operation where its energy runs out: for a rectangular pulse at θ = ½ I ω₁² / (T_p − T_m), after t = I ω₁ / (T_p − T_m). F3 (the just-enough steady-torque motor, 24 N·m, with 270 rev/min as the speed before the punch): 0.15 of the F1 flywheel, 2.393690 kg·m² at 270 rev/min, holds 956.803 J and stops at 145.800° of flywheel angle, 75.00 % of the punch, after 0.18 s; 3.191587 kg·m² would get through (d06:L76 to L82; ch:L414, L415). **Flat against falling pulse.** With the force of assumption (a), falling from 800 N·m on the flywheel shaft to zero over the punch, the flywheel's share is 1276.959 J, 0.0957 % more (d06:L499 to L501), but the F3 flywheel stops at 94.149° instead of 145.800° (d06:L503, L504), and 3.194643 kg·m² is needed (d06:L505). The flat pulse hardly changes the energy and changes greatly where a light flywheel stops; the lesson says so in its Scope and Limits. **Time schedule:** the flywheel stops if ½ I ω₁² ≤ E − P t_op, after t = ½ I ω₁² / (E/t_op − P); it gets through only if I > 2 (E − P t_op) / ω₁². The riveter with 10 kg·m² holds 5614.708 J of the 6240 J and stops after 0.719834 s of the 0.8 s; 11.113667 kg·m² would get through (d06:L391 to L395). With the `'from-rate'` statement, D03's no-running-speed limit applies: at or below ΔE/(2ω_mid²) = 0.797897 kg·m² (d06:L50; ch:L403).

**2.4.11 The size of assumption (b) `[New]`.** A real press drives the ram by a crank; the ram moves fastest at mid-stroke and stops at the dead centres, so the share of crank angle spent punching depends on where in the stroke the punch cuts. For a crank of radius s/2 with a very long rod: 0.1126 if the punch ends at the dead centre, 0.0383 if it is centred on mid-stroke, against 0.06 (d06:L136 to L144). The motor's share during the punch changes greatly (152.816 J or 51.965 J against 81.430 J), but the flywheel's share only by −5.5957 % or +2.3096 % (d06:L140, L143). The lesson states assumption (b) and this size once (DR10, DR11). The model does not compute it (reference-only).

### 2.5 Equations and outputs

| Output | Key | Equation | Unit | Sign |
|---|---|---|---|---|
| Largest punch force | `largestForceN` (Numeric; no value for `'energy'` and `'timed'`) | 2.4.1 | N | > 0 |
| Energy per operation | `energyPerOperationJ` | 2.4.2 or given | J | > 0 |
| Share of the cycle | `dutyFraction` | t/(2s), given, or t_op/t_c | — | 0 < f < 1 |
| Cycle time and rate | `cycleTimeS`, `operationsPerMinute` | Angle schedule: from D03 (equal to the input t_c for the just-enough motor and the rectangle, 2.4.6, 2.4.9). Time schedule: the given t_c, or E/P for "as fast as the motor allows" (only when P t_op < E) | s, per minute | > 0 |
| Motor power | `motorPowerW` | E/t_c, or given | W | > 0 |
| Motor energy during the operation | `motorEnergyDuringOperationJ` | f E for the just-enough press; T fΘ or P t_op for a rated motor, never more than E (2.4.9) | J | ≥ 0 |
| Flywheel's share | `flywheelEnergyJ` | Angle schedule: D02's fluctuation (for the rectangle, E − the motor's energy during the operation, 2.4.4; for the triangle 1276.959 J, not 1275.738 J). Time schedule: max(0, E − P t_op) | J | ≥ 0 |
| Net energy per cycle | `netEnergyPerCycleJ` | P t_c − E | J | negative means the motor is too small |
| Recharge and idle time | `rechargeTimeS` (Numeric), `idleTimeS` (Numeric) `[New]` | 2.4.6, 2.4.7, 2.4.9 | s | ≥ 0 |
| Fastest steady rate | `fastestSteadyRatePerS` (Numeric) | P/E; for the time schedule the smaller of P/E and 1/t_op | 1/s | > 0 |
| Torques on the flywheel shaft | `motorTorqueNm`, `pulseTorqueNm` `[New]` | E/Θ (or P t_c/Θ); E/(fΘ); triangle peak 2E/(fΘ) | N·m | motor +, pulse − |
| The pulse as a curve | `torqueCurve: TorqueCurve` | 2.3 | — | — |
| Flywheel | `flywheel: D03Run` (angle schedule) or `{ speedBeforeRadS, speedAfterRadS }` (time schedule) | D03 2.5; 2.4.7 | rad/s | > 0 |
| Query at θ (or t) | `D03Query` (`speedRadS`, `speedLinearisedRadS`, `flywheelEnergyJ`, `timeFromRefS`) | Angle schedule: D03's `d03Query`. Time schedule: the speed from `speedAfter` with the energy given up to t, `timeFromRefS` = t, the linearised speed `unsupported` | rad/s, J, s | — |
| Diagnostics | `diagnostics[]` | `D06.stall`, `D06.motor-too-small`, `D06.duty-fraction-out-of-range` (plan), `D06.motor-idles` and the input codes of 2.6 `[New]`, and D03's codes passed on | — | — |

### 2.6 Invalid, singular and event states (exact sentences, draft `[New]` unless from the plan)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Just enough motor | P t_c = E (the `'balanced'` motor) | `valid` | Nothing special |
| Large flywheel | C_s small | `valid`; coefficient tends to 0 (plan) | Nothing special |
| Motor with power to spare | P t_c > E (2.4.9) | `valid`; note `D06.motor-idles` with the idle time | "The motor has power to spare. It refills the flywheel in [recharge time] and then idles until the next hole." (the time read from the model); when the motor gives the whole operation while it lasts: "The motor has power to spare. The flywheel gives nothing, and the motor idles until the next hole." ("operation" for a hole where the operation is not a punch) |
| **Motor too small to recharge in time** | P t_c < E (F4) | `infeasible`, `D06.motor-too-small`, with the shortfall per cycle and the fastest steady rate | "The motor gives less energy per cycle than one hole takes. The flywheel slows down at every hole." (plan) |
| **Flywheel stalls inside the operation** | Speed stated before the operation and I ≤ 2 [E(0) − E_min]/ω₁² (press, F3), or I ≤ 2 (E − P t_op)/ω₁² (timed, F27) | `event-limited`, `D06.stall` with D03's `D03.stall` as its cause; valid from the start of the operation to the stall angle or time; the smallest inertia that gets through | "The flywheel stops before the hole is through." (plan); for a timed operation "The flywheel stops before the operation is finished." `[New]` |
| Cannot hold the mean speed | `'from-rate'` speed and C_s ≥ 2 (I at or below 0.797897 kg·m² at the preset) | `infeasible`, `D03.no-running-speed` passed on (plan) | As in D03: "Not defined: no flywheel this light can run at this mean speed with this torque curve." |
| Share out of range | f ≤ 0 or f ≥ 1, or t_op ≥ t_c (F6a 0, F6b 1.2, F6c 1) | `invalid-input`, `D06.duty-fraction-out-of-range` (plan) | "The operation must take part of the cycle, not none of it and not all of it." (plan) |
| Plate thicker than the hole is wide | t > d (5.5-F26) | `invalid-input`, `D06.plate-too-thick` | "This model punches a hole at least as wide as the plate is thick. Use a thinner plate or a larger hole." |
| Plate thicker than the ram's stroke | t > s (revision 0.3, 5.5-F19; F29) | `invalid-input`, `D06.plate-too-thick` | "The plate is thicker than the ram's stroke, so the punch cannot go through it." `[New]` |
| Mixed schedule | Steady-power motor with an angle pulse, steady-torque motor with a timed operation, or `'from-rate'` speed (or a flywheel with no speed stated) with a timed operation | `unsupported`, `D06.mixed-schedule` (WD-4) | "This model pairs a steady-torque motor with a press stroke, and a steady-power motor with a timed operation."; for the speed: "A timed operation has no flywheel turns: give the speed before the operation." `[New]` |
| Inputs out of range | Any field outside 2.2 | `invalid-input`, `D06.<field>-out-of-range` (for example `D06.inertia-out-of-range`) | "This value is outside the range the model accepts: " followed by the range |
| Not finite | Any input | `invalid-input`, `D06.not-finite` | "This value is not a number the model can use." |
| Outside D02's or D03's range | A pulse torque above 10⁶ N·m, or a speed outside 0.1 to 2000 rad/s, built from inputs that are each in range | `invalid-input`, D02's or D03's code passed on | Theirs |
| Entry the model does not take; a choice of no known kind | — | `invalid-input`, `D06.unknown-field`, `D06.kind-unknown` `[New]` (5.5-F27) | "This input is not one the model takes." / "Choose a kind the model knows." |
| Triangular pulse against a motor between E/(fΘ) and the pulse's peak torque | E/(fΘ) ≤ P t_c/Θ < 2E/(fΘ), with power to spare | `unsupported`, `D06.motor-outruns-pulse` `[New]` (5.5-F28) | "With a triangular pulse, a motor this strong is not covered by this model." |
| Query of a run without a flywheel | — | `unsupported`, `D06.no-flywheel` `[New]` (5.5-F27) | "Give the flywheel to see its speeds." |

Checks run in this order: invalid input, unsupported schedule, motor too small (before D02 is called), D02 and D03, stall. The last valid result stays on screen, marked as the previous one (master U5, 4).

### 2.7 What D06 owns (candidate, not frozen)

D06 owns equation set E17 of plan 4.2 and the load schedule of an intermittent machine, and nothing else:

| Item | Content | Consumers |
|---|---|---|
| E17 | Punch force τ π d t; energy per hole ½ F_max t; share t/(2s); motor power E/t_c; motor energy f E; flywheel's share E (1 − f) | None in D01 to D06 (plan 4.2) |
| Load schedule | The pulse on the flywheel shaft (rectangle or triangle) against a steady motor torque, built as a D02 curve; the time schedule against a steady power; recharge time, idle time, fastest steady rate; the motor-too-small and motor-idles checks | None |

**Not owned by D06:** the work, stored energy and fluctuation of the curve it builds (D02); the flywheel's inertia, speeds, coefficient, stall angle and cycle time (D03); the slider-crank's forces and kinematics (D01, K02); a governor (D11). Candidate API sketch (plan 6.6 heading 8, with this file's changes of 5.5-F3 and 5.5-F4, not frozen): `d06Run(params)` returning `D06Run` (2.5) as an Outcome; `Model<D06Params, D06Run, D03Query>`, kind `'swept'`, coordinate the flywheel angle over one cycle (time for the time schedule). `timeFromRefS` is a field of D03's `D03Query` from D03 revision 0.3, not an addition made here.

**Built in the draft model (`model.ts`, runtime wave 1):** `d06Run(params)`, `d06Query(run, x)` (x the flywheel angle on the angle schedule, the time on the time schedule; it returns D03's `D03Query`), `d06Punch(operation)` (the sheared area, the largest force and the energy of one operation); the types `D06Params`, `Operation`, `PunchOperation`, `Motor`, `D06Speed`, `D06Run`; `D06_PRESET`, `D06_LIMITS`, `CONVENTION_ID`, `MODEL_ID`, `MODEL_VERSION`, `SENTENCES`. Without `inertiaKgM2` the run is the bookkeeping only; `speed` left out on the angle schedule is `'from-rate'`, `motor` left out is `'balanced'`, `pulseShape` left out is `'rectangle'`; nothing else is defaulted (5.5-F29). Preview only; no API is frozen.

### 2.8 Sampling, integration and refinement policy (master S4)

**Which values may be fixtures.** The bookkeeping (closed form); the angle schedule's speeds, inertia, stall angle and times (closed form on straight segments, 2.4.6, 2.4.9); the time schedule (closed form, 2.4.7, 2.4.10). Triangular-pulse speeds through D03's closed form at D02's crossings. Time-stepped values are checks, never fixtures (plan 6.6 heading 8).

**Independent check (tests only).** Fourth-order Runge-Kutta time stepping through the punch and the recharge at a step of 1e-4 s: the speed after the punch agrees with the energy balance to 5.3e-14, and the speed returns to its start to 1.0e-12 (d06:L51, L52, L329, L331; the chapter's 5.57e-14 and 9.57e-13 by its own stepping, ch:L404, L405). The stall angle agrees to 3.5e-14 (d06:L73; ch:L413).

**Plot and export sampling.** The pulse and the stored energy on the flywheel-angle axis at 1° (3241 samples over 3240°, d06:L349), plus the pulse's corners (D02's breakpoints); the speed against time at the same samples, through D03's `timeFromRefS`. Play runs the press drawing at a display rate, with the badge "Slowed" (master U4); section change, a hidden tab or unmounting pauses (master U3).

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

Content blocks (`draft/content.md`): `D06-overview`, `D06-scope`, `D06-symbols`.

Application and driving question of 1.3; the three-line refresher (work = force × distance; power = energy per second; 270 rev/min = 28.274 rad/s); the four objectives and the time (printed by the shared page); the preset cycle with the energy of one hole, the two shares hidden until the guess in the Experiment. The one idea is not stated here: it answers that guess, and stands in Concepts C4 (5.5-F35).

### 3.2 Concepts (route `concepts`), in dependency order

Content blocks: `D06-C1` to `D06-C6`.

| Block | Idea `[Memory]` | Figure | Numbers |
|---|---|---|---|
| C1 | The punch: the sheared area π d t; the largest force τ π d t | FIG1 a punch through a plate, with the sheared ring | 226.19 kN (d06:L23) |
| C2 | The energy of one hole: the force falls to zero as the punch goes through, so the energy is half the largest force times the thickness; twice the plate, four times the energy | FIG2 force against punch travel, a triangle | 1357.168 J; 603.186 J at 8 mm and 2412.743 J at 16 mm (d06:L24, L39, L41) |
| C3 | The duty cycle: one hole every t_c; the motor supplies the energy of a hole over the whole cycle, P = E/t_c; during the punch it gives only f E | FIG3 a time line of one cycle, punch shaded, with the three energy bars | 678.584 W; 81.430 J (d06:L28, L29) |
| C4 | The flywheel gives the rest, E (1 − f), and the motor puts it back between holes; size the flywheel for this energy with the previous topic's formula | FIG4 the pulse on the flywheel shaft above its stored energy (the shared plot pair), and the speed against time below | 1275.738 J; 15.958 kg·m²; 283.5 to 256.5 rev/min (d06:L30, L36, L37) |
| C5 | Time and angle: with a steady-torque motor and a rectangular pulse, the share of the time equals the share of the angle on the same shaft; a riveter counts in seconds | FIG3, FIG4 | 0.120 s of 2.000 s; 194.40° of 3240° (d06:L32, L55) |
| C6 | When it fails: a motor too small slows the press at every hole; a flywheel too light stops inside the hole | FIG5 the speed falling hole by hole; the speed ending inside a punch | F4: short by 357.168 J (d06:L89); F3: 145.800° (d06:L79) |

### 3.3 Experiment (route `experiment`)

Content blocks: `D06-A001`, `D06-A002`, `D06-A003`.

Plot-first (plan 6.6 heading 6, master U2): the torque asked of the flywheel shaft over one cycle (a pulse of 400 N·m for 194.40° against a steady 24 N·m, over 3240°) above its stored energy; the flywheel speed against time over the 2 s cycle; a small drawing of the press as a crank, ram and flywheel with its motor (display only, DR12, master U4). Three bars: energy per hole, from the motor during the punch, from the flywheel. Four readouts: energy per hole, motor power, flywheel's share, speed before and after. Initial state: paused, 12 mm plate, I = 16 kg·m²: coefficient 0.099737, speed 283.4645 falling to 256.5355 rev/min (d06:L58; ch:L398; plan 6.6 heading 6). Three activities (DR7), each with an unmarked prediction first (master L1).

| ID | Activity | Mode | Instruction | Prediction (unmarked) | Handle and action | Observation sentence | More |
|---|---|---|---|---|---|---|---|
| D06-A001 | Who does the work? | Guided | "Move the cursor through one cycle and watch where the energy of the hole comes from." | "During the punch, how much of the work comes from the motor: nearly all, about half, or very little?" (plan) | The time cursor | "One hole takes 1357 J in 0.12 s. The motor gives only 81.43 J of it; the flywheel gives 1276 J and gets it back over the next 1.88 s." (d06:L24, L27, L29, L30, L55) | The motor's rating, an average over a cycle, against the average power during the punch: 678.6 W against 11.31 kW (d06:L28, L506) |
| D06-A002 | A thicker plate | Guided | "Try plates of 8, 12, 16 and 20 mm with the same flywheel." | "The plate is twice as thick. Twice the energy, or more?" (plan) | The thickness control | "Twice the plate takes four times the energy: 603.2 J at 8 mm, 2413 J at 16 mm. With the same flywheel of 16 kg·m² the speed swings more: coefficients 0.04527, 0.09974, 0.1735 and 0.2653." (d06:L39 to L42, L410 to L413; revision 0.3, 5.5-F17) | The force: 150.8 to 377.0 kN (d06:L39, L42) |
| D06-A003 | A lighter flywheel | Guided | "Make the flywheel lighter: 16, 8, 4, 2, then 1 kg·m²." | "How light can the flywheel be before the press cannot punch at this speed?" `[New]` | The inertia control | "The lighter the flywheel, the larger the swing of speed: with 1 kg·m² it goes from 485.4 to 54.57 rev/min. Below 0.7979 kg·m² it cannot give the energy at this mean speed." (d06:L44 to L50) | Just-enough motor, flat pulse, speed stated before the punch: 2.394 kg·m² at 270 rev/min stops 75 % of the way through the hole (d06:L76, L79) |

Task contract (each activity): starts from its own valid paused preset; one handle changes one thing; the observation sentence appears after the first action and reads its numbers from the model; Reset this restores the activity's start; the learner may save a written observation with the run (E1). Explore exposes every control of 2.2's control table. In all three activities, the guess stays optional, and what would answer it appears once it is made or once what it is about has been done, never before (5.5-F36); the guesses offer the choices written in the manuscript.

### 3.4 Solved problems (route `solve`)

Content blocks: `D06-P001` to `D06-P012`.

One worked and one practice case per objective and per method (master L1; O3 and O4 have two methods each). Practice cases use new numbers. Hints on request in practice, one at a time (master L2). The slip values of the practice problems are d06:L418 to L436 (revision 0.3); the content blocks give the words.

| ID | Kind | Objective | Case | Fixture |
|---|---|---|---|---|
| D06-P001 | worked | O1 | Energy of one hole | F1 |
| D06-P002 | practice | O1 | The same, new numbers | F9 |
| D06-P003 | worked | O2 | Motor power of a shearing machine | F10 |
| D06-P004 | practice | O2 | Motor power of P002's press | F11 |
| D06-P005 | worked | O3 | Flywheel of a press for an allowed fluctuation (midpoint) | F1 |
| D06-P006 | practice | O3 | The same, P002's press | F12 |
| D06-P007 | worked | O3 | Flywheel for an allowed drop of speed (not below) | F13 |
| D06-P008 | practice | O3 | The same, new numbers | F14 |
| D06-P009 | worked | O4 | Riveter: speed after one rivet, recharge, fastest rate | F5 |
| D06-P010 | practice | O4 | The same, new numbers | F15 |
| D06-P011 | worked | O4 | A flywheel too light; a motor too small | F3, F4 |
| D06-P012 | practice | O4 | A flywheel too light, P006's press | F16 |

**D06-P001 (worked, O1).** A press punches a 20 mm hole in 12 mm plate of shear strength 300 MPa. Find the energy of one hole.
1. Sheared area π d t = π × 0.020 × 0.012 m²; largest force F_max = τ π d t = 226194.67 N (d06:L23).
2. The force falls to zero as the punch goes through 12 mm, so the energy is the area of a triangle: E = ½ × 226194.67 × 0.012 = 1357.168 J (d06:L24).
Check: adding up force × small distance over the travel gives the same 1357.168 J (d06:L18).

**D06-P002 (practice, O1).** A 25 mm hole in 10 mm plate, shear strength 350 MPa. Answer: 274.889 kN; 1374.447 J (d06:L150, L151). Hints: (1) convert mm to m; (2) area π d t; (3) half the force times the thickness.

**D06-P003 (worked, O2).** A shearing machine makes 24 cuts a minute, each taking 2.5 kJ. Find the motor power.
1. Cycle time t_c = 60 / 24 = 2.5 s (d06:L355).
2. P = E / t_c = 2500 / 2.5 = 1000 W (d06:L155).
3. The motor works all through the cycle; it does not need the power of the cut itself.

**D06-P004 (practice, O2).** P002's press at 20 holes a minute. Answer: 458.149 W (d06:L157). Hints: (1) t_c = 3 s; (2) energy per hole from P002; (3) divide.

**D06-P005 (worked, O3).** The press of P001 has a stroke of 100 mm and makes 30 holes a minute; its flywheel turns nine times per hole, at a mean of 270 rev/min. Size the flywheel so that the speed changes by no more than 10 % in total.
1. Share of the cycle spent punching: f = t / (2s) = 12 / 200 = 0.06 (d06:L25).
2. Motor power P = 1357.168 / 2 = 678.584 W; during the punch it gives f E = 81.430 J (d06:L28, L29).
3. The flywheel gives ΔE = E (1 − f) = 1275.738 J (d06:L30).
4. ω_mid = 28.274334 rad/s, ω_mid² = 799.437956 (d06:L345, L346); I = ΔE / (ω_mid² C_s) = 1275.738 / (799.437956 × 0.10) = 15.958 kg·m² (d06:L36).
5. The speed falls from 29.688051 to 26.860617 rad/s, 283.500 to 256.500 rev/min (d06:L37).
Check: time stepping through the punch gives the same speed after it to 5.3e-14 (d06:L51).

**D06-P006 (practice, O3).** P002's press, stroke 80 mm, 20 holes a minute, flywheel fifteen turns a hole (15 turns in 3 s is 300 rev/min; revision 0.3, 5.5-F18) at a mean of 300 rev/min, 8 % in total. Answer: f = 0.0625; motor gives 85.903 J, flywheel 1288.544 J; I = 16.320 kg·m²; 312.000 to 288.000 rev/min (d06:L162 to L165). Hints: (1) f = t/(2s); (2) flywheel's share E (1 − f); (3) the formula of the previous topic.

**D06-P007 (worked, O3).** The shearing machine of P003 takes 0.6 s for each cut. Its flywheel runs at 240 rev/min before a cut and must not fall below 216 rev/min. Find the inertia.
1. Motor during the cut: 1000 W × 0.6 s = 600 J; flywheel gives 2500 − 600 = 1900 J (d06:L169).
2. ½ I (ω₁² − ω₂²) = 1900 J with ω₁ = 25.132741 and ω₂ = 22.619467 rad/s (d06:L354).
3. I = 2 × 1900 / (ω₁² − ω₂²) = 31.663 kg·m² (d06:L170).
4. The same as the previous topic's formula with the midpoint 228 rev/min and a total change of 24 rev/min, 10.53 % of it (d06:L171, L490). With 10 % it would be 33.33 kg·m² (d06:L491).

**D06-P008 (practice, O3).** 3 kJ a cut, 30 cuts a minute, 0.4 s a cut, 300 rev/min before a cut and not below 285 rev/min. Answer: motor 1500 W; flywheel 2400 J; I = 49.881 kg·m² (d06:L176 to L178). Hints: (1) the motor's energy during the cut is P × 0.4 s; (2) speeds in rad/s; (3) I = 2ΔE / (ω₁² − ω₂²).

**D06-P009 (worked, O4).** A riveting machine has a 2.2 kW motor; each rivet takes 8 kJ in 0.8 s. Its flywheel of 30 kg·m² runs at 320 rev/min before a rivet. Find the speed after the rivet, the time to recharge and the most rivets an hour.
1. Motor during the rivet: 2200 × 0.8 = 1760 J (d06:L356); flywheel gives 8000 − 1760 = 6240 J (d06:L102).
2. ω₁ = 33.510322 rad/s; ω₂ = √(ω₁² − 2 × 6240 / 30) = 26.588374 rad/s, 253.900 rev/min (d06:L103).
3. The motor puts the 6240 J back in 6240 / 2200 = 2.8364 s (d06:L104).
4. The shortest cycle is 0.8 + 2.8364 = 3.6364 s = 8000 / 2200 s, so at most 990 rivets an hour (d06:L105, L106).
Check: time stepping at steady power gives the same speed after the rivet to 5.9e-15 (d06:L100, L332).

**D06-P010 (practice, O4).** A 1.5 kW motor; 5 kJ a rivet in 0.5 s; 20 kg·m² at 300 rev/min before a rivet. Answer: flywheel gives 4250 J; 23.705705 rad/s (226.373 rev/min) after; recharge 2.8333 s; at most 1080 rivets an hour (d06:L182 to L185). Hints: (1) motor during the rivet is P × t; (2) the energy of the flywheel gives the new speed; (3) recharge = flywheel's share / P.

**D06-P011 (worked, O4).** (a) The press of P005 gets a flywheel of 2.393690 kg·m², entering the punch at 270 rev/min. Will it finish the hole? (b) The press of P005 gets a 500 W motor. Can it keep up with 30 holes a minute?
1. (a) The flywheel holds ½ I ω² = 956.803 J; the punch takes 1275.738 J from it (d06:L77, L78): it cannot.
2. During the punch the net braking torque is 400 − 24 = 376 N·m (d06:L351); the flywheel's energy runs out after 956.803 / 376 rad = 145.800° of flywheel angle, 75 % of the punch's 194.40° (d06:L79).
3. It gets through only if ½ I ω₁² > ΔE = 1275.738 J: I must be more than 3.191587 kg·m² (d06:L82).
4. (b) The motor gives 500 × 2 = 1000 J a cycle; a hole takes 1357.168 J: short by 357.168 J every hole (d06:L87 to L89). It cannot. With a steady torque it slows until it stops; a motor that kept giving 500 W at a lower speed could keep up with at most 22.105 holes a minute (d06:L90).

**D06-P012 (practice, O4).** P006's press with a flywheel of 1.631960 kg·m², entering the punch at 300 rev/min. Answer: it holds 805.340 J of the 1288.544 J needed; it stops after 210.938° of flywheel angle, 62.50 % of the punch's 337.5°; the inertia must be more than 2.611 kg·m² (d06:L189 to L193). Hints: (1) ½ I ω²; (2) the punch's torque less the motor's; (3) angle = energy / net torque.

### 3.5 Assessment (route `assessment`)

Content blocks: `D06-P101` to `D06-P108`.

Eight items, two per objective (plan 6.6 heading 7 kinds: numeric with unit 4, "who supplies the energy during the punch?" as shares 1, thickness scaling 1, "will it get through?" with a reason 1, spot the error 1). Numbers are new; wording `[New]`.

| ID | Objective | Kind | Wording | Answer | Slip feedback |
|---|---|---|---|---|---|
| D06-P101 | O1 | numeric | "A 16 mm hole in 8 mm plate of shear strength 400 MPa. Find the energy to punch one hole." | 643.398 J (d06:L196) | 1286.796 J (d06:L197): "The force falls to zero as the punch goes through. Use half the largest force." |
| D06-P102 | O2 | numeric | "Each hole takes 1.2 kJ; the press makes 45 holes a minute. Find the motor power." | 900 W (d06:L198) | 54000 W (d06:L199): "45 holes a minute is one hole every 60/45 s." |
| D06-P103 | O2 | shares | "A hole takes 1800 J, and the punching takes 8 % of the cycle. The motor is just big enough and gives a steady torque. How much comes from the motor during the punch, and how much from the flywheel?" | 144 J and 1656 J (d06:L200) | 0 J and 1800 J: "The motor keeps working during the punch." |
| D06-P104 | O3 | numeric | "A hole takes 2350 J, and the motor gives 190 J of it during the punch. Size the flywheel for 6 % in total about 220 rev/min." | 67.827 kg·m², the flywheel giving 2160 J (d06:L565, L567) | 73.793 kg·m² (d06:L568): "The motor gives some of the energy during the punch. Use the flywheel's share."; 135.653 kg·m² (d06:L569): "That uses 3 % as the whole change. The change is 6 % in total." |
| D06-P105 | O1 | scaling | "The plate goes from 10 mm to 15 mm, the hole stays the same. By what factor does the energy of a hole change?" | 2.25 (d06:L203) | 1.5: "Both the force and the distance grow with the thickness." |
| D06-P106 | O4 | numeric | "A 1.8 kW motor; 6 kJ an operation in 0.6 s; a flywheel of 25 kg·m² at 280 rev/min before it. Find the speed after the operation and the time to refill the flywheel." | 206.175 rev/min (21.590558 rad/s) (d06:L204, L205); 2.733 s (d06:L512) | 186.089 rev/min (d06:L206): "The motor keeps working during the operation: the flywheel gives 6000 − 1800 × 0.6 J."; 3.333 s (d06:L513): "You refilled the whole 6 kJ. Refill only what the flywheel gave." |
| D06-P107 | O4 | will it get through? and a motor too small | Part 1: "A flywheel of 3.5 kg·m² is at 230 rev/min when a punch starts; a flat pulse of 500 N·m over 172.8°, a steady motor torque of 20 N·m, 1447.6 J taken from the flywheel. Will it finish the hole?" Part 2: "Another press has a motor of 400 W and punches one hole of 1400 J every 3 s. How much energy is it short in each cycle?" | Part 1, no: it holds 1015.198 J but the punch takes 1447.646 J from it; it stops after 121.180° of the 172.8°; the inertia must be more than 4.991 kg·m² (d06:L575, L578 to L582). Part 2: 200 J (d06:L516) | "Yes, it is spinning": "Compare the energy it holds with the energy the punch takes from it."; 116.333° (d06:L583): "You divided by the punch torque alone. The motor helps during the punch."; 5.199 kg·m² (d06:L584): "You used the whole energy of the hole. The motor gives part of it."; 1000 J (d06:L518): "You left out the time. In 3 s a 400 W motor gives 1200 J." |
| D06-P108 | O3 | spot the error | "A press punches every 2.5 s with a motor just big enough, giving a steady torque, 0.25 s of punching, 2 kJ a hole; the flywheel turns 9 times a cycle. A solution says: 'The punch covers 36° of the crank, the cycle is 3240° of the flywheel, so the motor gives 2000 × 36/3240 = 22.2 J during the punch.' Find the error and the right value." | The two angles are on different shafts; the share is 36/360 = 324/3240 = 0.1 (d06:L212), so the motor (800 W, d06:L210) gives 200 J (d06:L211) | Accepting 22.222 J (d06:L213): "Measure both angles on the same shaft, or use the times." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

Content blocks: each field of `D06-P001` to `D06-P108` states its expected value, tolerance and reference line.

A numeric answer is right when |answer − expected| ≤ atol + rtol |expected| (master S4) with rtol = 0.005 (plan proposal, FD-5) and atol 0.5 J for energies, 0.5 W for powers, 0.005 kg·m² for inertias, 0.05 rev/min or 0.005 rad/s for speeds, 0.05° for angles, 0.005 s for times, 0.0005 for shares and factors, 0.05 kN for forces, 0.5 for a number of operations an hour (revision 0.3) `[New]`. Every slip of 3.5 lies far outside 0.5 % of its expected answer. In the manuscript, `digits` is the number of significant figures of the shown answer (4 here; an exact value is written without trailing zeros), not a number of decimal places; a port turns it into the application's decimals. A shown value is checked against the reference output at the precision shown (the rounded values are also printed, d06:L520 to L556, L570, L585 and L586); the fixtures keep full precision. The expected values of 3.4 and 3.5 are quoted here at the reference's precision.

### 3.7 Recap (route `summary`)

Content blocks: `D06-recap`.

Take-away (draft `[New]`): "The motor of a press supplies the energy of one hole over the whole cycle; the flywheel stores it and gives it out during the hole. Size the motor from the energy per cycle and the flywheel from its share of the energy."

| Formula | Meaning |
|---|---|
| F_max = τ π d t; E = ½ F_max t | Punch force; energy of one hole (straight-line fall of the force) |
| f = t / (2s) | Share of the cycle spent punching (uniform ram speed) |
| P = E / t_c | Motor power |
| Motor during the operation f E (motor just big enough, steady torque) or P t_op (steady power); flywheel ΔE = E − that | Who supplies the energy |
| I = ΔE / (ω_mid² C_s) = 2ΔE / (ω₁² − ω₂²) | Flywheel size (previous topic) |
| t_r = ΔE / P; fastest rate P / E | Recharge; most operations per second, for a motor that keeps giving P |
| ½ I ω₁² > ΔE | The flywheel gets through the operation |

Common mistakes: the motor sized for the punch; twice the plate taken as twice the energy; the flywheel sized for the whole energy of a hole; angles from two shafts in one ratio. Limits of the model: the force falls in a straight line, the ram's speed is uniform (F8 measures the size), the motor gives a steady torque or power, no friction, a rigid machine. A flywheel evens the speed within each cycle; a governor keeps the mean speed nearly the same when the load changes for good, by changing the energy supplied (D11, plan 9). Two recall questions `[New]`: "Why can a press use a motor far smaller than the power of the punch?" "What sets the most holes a minute a press can make?" Next: this is the last topic on engines and flywheels in the teaching order (DD-2); the next in the catalogue is "Rotating mass balance: one plane" (D07, `TOPICS.md`).

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Workspace pattern plot-first (U2): stage = the pulse and stored energy on the flywheel-angle axis (the shared plot pair) above the speed against time; the press drawing and the three energy bars beside them; instruction above, observation below; essential controls under the plots. Desktop: instruction above; plots left, bars, readouts and drawing right. Mobile: instruction with the guess, plots, bars, readouts, observation, controls, drawing, More. Guided shows only the activity's handle; Explore adds the controls of 2.2 (WD-1) |
| Visualization policy (U7) | `2d-only`: every quantity is a function of one angle or one time; the press drawing is a display of the angle only, with no claim about the press's kinematics (DR12, 2.4.11). No 3D dependency or asset. The plan's press-shop station (plan 7.3) is not proposed now (DD-6) |
| Plot 1 (torque and energy) | The plot pair of D02 on a 3240° axis, with ticks every 360° (one flywheel turn) and the pulse shaded; markers at the start and end of the pulse (5.5-F11 on the long axis) |
| Plot 2 (speed against time) | Flywheel speed in rev/min against time in s over one cycle, the punch shaded, with the band from the lowest to the highest speed; the cursor in time. With a motor that has power to spare the curve is flat at the speed before the punch for the idle part, and ends before t_c. In a stall the curve ends at the stall time with a marker "stops here". For F4's motor too small, More shows the speed at the start of each hole falling hole by hole until the press stops (d06:L95) |
| Energy bars | Energy per operation, motor during the operation, flywheel's share, to one scale, labelled in J |
| Accessible alternative | The table of t, θ, pulse torque, stored energy and speed in More; readouts announced on change; all values reachable by keyboard |
| Playback | 2.8 |
| Compare | A002 and A003 compare immutable runs with the changed input named (U5) |
| Invalid and recovery | The sentences of 2.6; gaps at invalid quantities (U5); the last valid result stays, marked as the previous one; Reset this restores the activity's start |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D06"; `modelId` `d06-intermittent-machine`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D-xy-ccw-v1`; `parametersSI` (2.2); `solverConfig` `{ plotStepDeg: 1 }` and the consumed D03 configuration; `assumptions` (2.1 rows Assumptions); `consumed` (D02's and D03's modelId, modelVersion and runId); `runId` (SHA-256 of the canonical snapshot of all of the above, as D01 to D03 propose); the results of 2.5 with each Numeric's status and reason; the learner's prediction and observation text, marked as learner text.

**CSV numerical export** (one row per sample of 2.8, plus the operation's start and end, the stall and the cursor rows marked in a `row` column): headers `row,theta_flywheel_deg,time_s,pulse_torque_Nm,motor_torque_Nm,E_J,omega_rad_per_s,omega_rev_per_min,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); a metadata block of `# key,value` lines first repeats `runId`, `modelVersion`, `conventionId`, the inputs, E, f, P, the motor and flywheel energies, I, the speeds before and after, the recharge and idle times with their statuses. A quantity with no value is an empty cell with its status and reason, never 0.

**Print record:** objective, inputs, the two plots at the cursor, the bars and readouts, the learner's observation, results, assumptions, conclusion.

**Import:** re-validate and re-solve under the current models (D06, D03, D02); reject unsupported versions, out-of-domain values and imported results or scores (E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Every fixture is independent of the eventual model: its numbers come from the two scripts.

| ID | Inputs | Expected | Source lines | Purpose |
|---|---|---|---|---|
| D06-F0 | 120 J every 3 s, taking 1 s, balanced motor | Power 40 W; motor during the operation 40 J; flywheel 80 J; recharge 80 J | d06:L8 to L13; ch:L384, L385 | The starter's hand-check (kept) |
| D06-F1 | Punch 20 mm, 12 mm, 300 MPa, stroke 100 mm, 30 a minute, G = 9, 270 rev/min, 10 % in total | F_max 226194.67 N; E 1357.168026 J; f 0.06; P 678.584013 W; motor 81.430082 J; flywheel 1275.737945 J; Θ 3240°, pulse 194.40°, 24 and 400 N·m; I 15.957936 kg·m²; 29.688051 to 26.860617 rad/s; punch 0.12 s, cycle 2 s; what-if tables; limit 0.797897 kg·m² | d06:L18 to L58; ch:L387 to L407 | O1 to O3; A001 to A003; P001, P005 |
| D06-F2 | F1 with a triangular pulse | Peak 800 N·m; flywheel 1276.959396 J (+0.0957 %); 29.689404 to 26.859264 rad/s | d06:L63 to L68; ch:L409 to L411 | Shape matters a little |
| D06-F3 | F1 with I = 2.393690 kg·m², 270 rev/min before the punch | Holds 956.803459 J; `event-limited`, `D06.stall` at 145.800° (75 %), after 0.18 s; smallest 3.191587 kg·m² | d06:L73 to L82; ch:L413 to L415 | Flywheel too light; P011 |
| D06-F4 | F1 with a 500 W motor | 1000 J in, 1357.168 J out; short 357.168 J; `infeasible`, `D06.motor-too-small`; fastest 22.105 a minute; 17 holes before stopping (display) | d06:L87 to L95; ch:L417 | Motor too small; P011 |
| D06-F5 | Riveter 2.2 kW steady power, 8 kJ in 0.8 s, 30 kg·m², 320 rev/min before | Flywheel 6240 J; 33.510322 to 26.588374 rad/s; recharge 2.836364 s; 990 an hour; time and angle shares 0.22 each | d06:L100 to L109; ch:L419, L420 | P009 |
| D06-F6a, F6b, F6c | Share 0, 1.2 and 1 | `invalid-input`, `D06.duty-fraction-out-of-range` | d06:L114 to L116; ch:L422, L423 | Invalid share (F6c new) |
| D06-F7 | F1 punch with a steady-power motor of 678.584 W (reference-only) | Punch 0.12000637 s; motor 81.434406 J; flywheel 1275.733621 J (−0.0003 %); 26.860627 rad/s after | d06:L121 to L129 | Size of the mixed schedule (WD-4) |
| D06-F8 | Assumption (b) against a crank of radius s/2 (reference-only) | Shares 0.06, 0.112599, 0.038289; flywheel's share 1275.738, 1204.352, 1305.203 J | d06:L134 to L144 | Size of assumption (b) |
| D06-F9 | 25 mm hole, 10 mm plate, 350 MPa | 274889.36 N; 1374.446786 J | d06:L150, L151 | P002 |
| D06-F10 | 2.5 kJ a cut, 24 a minute | 1000 W | d06:L155 | P003 |
| D06-F11 | F9 at 20 a minute | 458.148929 W | d06:L157, L158 | P004 |
| D06-F12 | F9, stroke 80 mm, 20 a minute, G = 15, 300 rev/min, 8 % | f 0.0625; 85.9029 / 1288.5439 J; I 16.319599 kg·m²; 312 to 288 rev/min | d06:L161 to L165 | P006 |
| D06-F13 | F10 with 0.6 s a cut, 240 rev/min, not below 216 | 600 / 1900 J; I 31.662870 kg·m² | d06:L168 to L173 | P007 |
| D06-F14 | 3 kJ, 30 a minute, 0.4 s, 300 to 285 rev/min | 1500 W; 2400 J; I 49.881198 kg·m² | d06:L176 to L178 | P008 |
| D06-F15 | 1.5 kW, 5 kJ in 0.5 s, 20 kg·m², 300 rev/min | 4250 J; 23.705705 rad/s; 2.833333 s; 1080 an hour | d06:L181 to L185 | P010 |
| D06-F16 | F12 with I = 1.631960 kg·m², 300 rev/min before | 805.340 / 1288.544 J; punch 337.5°; stall at 210.9375° (62.5 %); smallest 2.611136 kg·m² | d06:L188 to L193 | P012 |
| D06-F17 to F24 | The assessment items P101 to P108 | As 3.5; F22 also has P106's recharge time 2.733333 s; F20 (P104) and F23 (P107, part 1) have data of their own | d06:L196 to L213, L512; F20 and F23 from d06:L563 to L582 | P101 to P108 |
| D06-F25 | F1 with a 1000 W steady-torque motor | T 35.367765 N·m; motor 120 J in the punch, flywheel 1237.168 J; full at 2198.612°; 29.645309 to 26.903359 rad/s; idle 0.613104 s; cycle 1.970272 s | d06:L361 to L371 | Power to spare, press (2.4.9) |
| D06-F26 | Riveter with a rivet every 5 s: 2.2 kW, the just-enough motor, and 12 kW | Recharge 2.836364 s, idle 1.363636 s; 1600 W gives 6720 J from the flywheel; 12 kW: flywheel 0 J, idle 4.2 s, at most 4500 an hour | d06:L376 to L384 | Power to spare, timed (2.4.9) |
| D06-F27 | F5 with a 10 kg·m² flywheel | Holds 5614.708 J of 6240 J; `event-limited`, `D06.stall` after 0.719834 s; smallest 11.113667 kg·m² | d06:L389 to L395 | Timed stall (2.4.10) |
| D06-F28 | Triangular pulse, speed stated before it, 270 rev/min | Stored energy +0.610726 / −1276.348670 J; smallest 3.193115 kg·m² | d06:L400 to L404 | The smallest inertia is not 2ΔE/ω² (2.4.10) |
| D06-F29 | Plate 30 mm, stroke 10 mm | `invalid-input`, `D06.plate-too-thick` | d06:L405 | Plate thicker than the stroke |
| D06-F30 | 400 W, 1400 J a hole every 3 s | 1200 J in, short 200 J; `infeasible`, `D06.motor-too-small`; fastest 17.14 a minute | d06:L515 to L517 | Motor too small; P107 part 2 |

Model tests compare at rtol 1e-9 for energies, powers, inertias and speeds, and 1e-9 rad for stall angles (plan 6.6 heading 8). The fixtures are written as pure data in `draft/fixtures.json` by `reference/d06_reference.py --fixtures`, each value with the line that prints it and with a unit (`"1"` for a dimensionless value); F26 has three cases there (F26-1 to F26-3).

### 5.2 Reference execution, properties and browser scenarios

**Executed (24 December 2026, Python 3.11, `py -3.11 -B`):** `reference/d06_reference.py --write` then `--check`: "output file identical", exit 0. Every quantity by two routes written separately in the script: the bookkeeping in closed form against Simpson's rule of the punch force over its travel, exact segment integration of the net torque on the flywheel shaft with a direct search for its extremes, bisection of the speed band and of the limits, and fourth-order Runge-Kutta time stepping through the punch, the recharge, the idle part, the stall and the rivet (and in angle for F7); the holes before a too-small motor stops, counted from the energy against stepping hole by hole. No route pair differs beyond its tolerance (d06:L340, L447); the largest disagreement for each quantity of revision 0.2 is listed (d06:L312 to L338; those of revision 0.3 are on their check lines); the largest, 1.6e-10 for the triangular pulse's speed after the pulse, is within its 1e-9 (d06:L328). 86 of 86 chapter values cited print the same digits (d06:L304); one note is not a discrepancy (d06:L307; 5.4). The press of F1, run by D03's own script as a D02 curve with jumps, gives the same energy, inertia, times and stall angle (d03:L416 to L429). The audit repair of revision 0.3 added sections 21 to 24 at the end of the output: the crank angle of the punch and P007's 10.53 % (d06:L486 to L491); the falling against the flat pulse, the stall angle by a closed root, bisection on the segment integral and time stepping (d06:L495 to L505); the two added assessment answers by two routes each (d06:L511, L514); and the values the manuscript shows at four significant figures (d06:L520 to L556). Section 25 gives P104 and P107's first part data of their own, each result by two routes (d06:L563 to L586). No earlier line moved; labels changed in place: d06:L171, and the lines of the old P104 and P107 data, now marked "old data", which nothing cites.

**Executed (24 December 2026, runtime wave 1):** `tests/model.test.ts` run alone with vitest: 46 tests passed. It reads `draft/fixtures.json` in place and checks all 35 fixtures (statuses, codes, values within each fixture's own tolerance), the property tests below and the input rules no fixture covers. Not compared, because they are the reference's own and the model does not compute them: the four values of F7 (the model refuses that pairing; its status and code are checked) and the two crank-driven cases of F8. Figures that are not model outputs (angle and time shares, energy put back, holes before stopping) are worked in the test from the model's outputs. No fixture, reference output or tolerance was changed. ESLint on the two files and `tsc --noEmit` over the project: clean (catalogue files generated before the new files existed; D01 5.5-F38 applies here too).

**Not executed at that date:** any content, browser, accessibility or export test (none existed then; section 6 says what exists now); the whole unit suite, `npm ci`, `npm test` and builds (not run, by instruction). No independent review of the script or the model (FD-14).

**Property tests (for T2):** motor energy + flywheel's share = E; P t_c = E for the balanced motor; E ∝ t² at fixed d and τ; D02's fluctuation = flywheel's share for the rectangle; time share = angle share for the pure schedules; cycle time Θ/ω_mid for the rectangle; the speed returns to its start after a balanced cycle; stall iff ½ I ω₁² ≤ E(0) − E_min (ΔE for the rectangle); fastest rate × E = P when P t_op < E; a motor with power to spare gives E per cycle and no more.

**Browser scenarios (for T2):** the initial paused preset of 3.3; A001 to A003 with their observations; a 500 W motor shows the 2.6 sentence; a 1000 W motor shows the idle note; a light flywheel with the speed before the punch ends the speed curve inside the punch; export JSON and CSV and re-import; hidden tab pauses Play; mobile order; reduced motion; keyboard reach of every readout and bar.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Concepts | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| O1 | C1, C2 | A001, A002 | P001, P002 | P101, P105 | F1, F8, F9, F17, F21 |
| O2 | C3 | A001 | P003, P004 | P102, P103 | F0, F1, F10, F11, F18, F19, F25, F26 |
| O3 | C4 | A002, A003 | P005 to P008 | P104, P108 | F1, F2, F7, F12, F13, F14, F20, F24, F28 |
| O4 | C5, C6 | A003 | P009 to P012 | P106, P107 | F3, F4, F5, F6a to F6c, F15, F16, F22, F23, F27, F29, F30 |

### 5.4 Source answer discrepancies and rights

No source answers exist (1.4). Repository values: every chapter value cited agrees to its printed digits (d06:L304). One note (d06:L307): the chapter's "990.0 rivets an hour" (ch:L420) is the fastest steady rate E/P, the flywheel back at 320 rev/min just as the next rivet starts; the plan's "at most 990 rivets an hour" (plan 6.6 heading 7) says the same. Rights: all numbers newly authored; no figure or text from outside the repository.

### 5.5 Findings

Rows marked **Settled**, **Adopted**, **Refused** or **Corrected** are dealt with in this file (revision 0.3); the others are recorded, not fixed: each needs the owner or the plan's author.

| ID | Finding | Affects |
|---|---|---|
| 5.5-F1 | **Settled (revision 0.3).** D03 finding 5.5-F12 taken up: the press's cycle on the flywheel shaft is 3240° = 18π (d06:L347), beyond the harmonic limit of 8π that D02 0.2 stated. D02 0.3 sets one bound for every curve kind, 0 < Θ ≤ 100π (D02 5.5-F22; d06:L348, L350) | 2.3 |
| 5.5-F2 | **Settled (revision 0.3).** Both gaps of D03's API are closed by D03 0.3 (D03 5.5-F16, F17): (i) `speedAfter(speedBeforeRadS, energyGivenJ, inertiaKgM2)`; (ii) `D03Query.timeFromRefS`. D06 writes `D03Query`, not `D03Query & { timeFromRefS }`; the plan's `D03Query & { timeS }` (plan 6.6 heading 8) would have made D06 integrate D03's speed itself. The D03 stall scan of 36000 cells that revision 0.2 cited no longer exists (D03 walks D02's breakpoints) | 2.3, 2.5, 2.7, 2.8 |
| 5.5-F3 | The plan's `D06Params.operation` has a `'punch'` kind (share from t/(2s)) and an `'energy'` kind with `operationTimeS`; an operation given by its energy and its share of the angle is missing, and the time kind needs a steady-power motor to stay exact. This file has three kinds: `'punch'`, `'energy'` (with a share) and `'timed'` | 2.2 |
| 5.5-F4 | The plan's API takes the cycle time, the flywheel turns per cycle and the midpoint speed as three inputs, but they are tied: t_c = 2π G / ω_mid exactly for a rectangular pulse against a steady torque (2.4.6), approximately otherwise. This file derives the midpoint speed from the rate (`'from-rate'`) and offers `'before-operation'` as the other statement; the holes-per-minute control then changes the mean speed | WD-2; 2.2 |
| 5.5-F5 | Plan 6.6 heading 8 says that with a constant-power motor (the riveter) the share of the time and the share of the angle differ. With a steady-power motor and an operation at a steady power they are equal, 0.22 each for the riveter (d06:L107, L108; 2.4.7); they differ for a mixed schedule, and there by little (0.0003 % in the flywheel's share for F7, d06:L129), and whenever a motor with power to spare idles (2.4.9) | 2.4.7; WD-4 |
| 5.5-F6 | The plan's assessment item "spot the error in a solution that uses the angle share where the time share is wanted" has no case under this topic's assumptions, because the two shares are equal (2.4.6, 2.4.7). P108 uses the slip that does occur: angles from two different shafts in one ratio | 3.5 |
| 5.5-F7 | The plan's motor control offers 100 to 3000 W, but states no outcome for a motor with more power than the duty needs; a steady-torque or steady-power motor would then speed the flywheel up every cycle. This file adds assumption (d) (WD-3) and the note `D06.motor-idles` | 2.1, 2.4.9, 2.6 |
| 5.5-F8 | The plan gives D06 its own `D06.stall` while D03 owns the stall condition (D03 2.4.8); two codes for one event. This file keeps `D06.stall` with D03's `D03.stall` as its cause, as the plan's states table does | 2.6 |
| 5.5-F9 | Assumption (b), f = t/(2s), is the plan's; with a crank the share is 0.1126 or 0.0383 depending on where the punch cuts in the stroke (d06:L139, L142), and the flywheel's share changes by −5.5957 % or +2.3096 % (d06:L140, L143). FD-11 should say whether the course keeps (b) | 2.1, 2.4.11 |
| 5.5-F10 | The plan's group C prediction asks nothing; its states table lists the stall for a speed stated before the operation, but its controls have no speed statement. This file puts the stall in A003's More, with the preset speed stated before the punch | 3.3 |
| 5.5-F11 | The plot pair is designed for 360° and 720° axes (plan 7.2, risk "720° and 3240° axes, many thin curves, a time axis", plan 11); D06 needs 3240° with a narrow pulse and a time axis. The shared plot contract (D02 5.5-F12) must cover it | 4 |
| 5.5-F12 | The plan lists 8 fixtures; the objectives, solved problems and assessment need 18 more cases (F6c, F7 to F24). Their numbers are new and unreviewed | 5.1; FD-14 |
| 5.5-F13 | **Adopted (revision 0.3).** What the other specifications ask of or offer to D06 (search of `topics/*/SSOT.md` and the chapter plans; the D04, D05 and D11 revisions 0.4 read on branch `claude/phase-b-governors` at commit `6798586`). D02 names D06 as a consumer of the work, the stored energy, its fluctuation and a `'polyline'` curve over up to 50 turns: taken (2.3). D03 names D06 as a consumer of `inertiaFor`, `speedAfter`, `D03Run` and `D03Query`: taken (2.3, 2.5). D05 1.3 and D04 3.7 lead into D06 as the next or a related topic: nothing to change. D11-P107's answer (a heavier flywheel, not a governor, for a press's dip) agrees with 3.7. D01, D07 to D10 and D12 ask nothing | 2.3, 3.7 |
| 5.5-F14 | **Refused (revision 0.3).** D03 E14 names D06 as an optional consumer of the rim-type flywheel (plan 4.2 E14). D06 sizes an inertia and stops there: a rim design adds a second design step that serves none of O1 to O4, and D03's C7 teaches it | 2.3, 2.7 |
| 5.5-F15 | **Refused for now (revision 0.3).** D05 5.5-F16 (plan 7.2) expects D06 to reuse its stroke bars. D06 shows three unsigned shares of one operation; D05's part shows four signed strokes and a net. D06's bars stay topic-local; one shared bar part is a matter for the shared-contract review (D02 5.5-F12). Likewise D06 draws no force arrow (plan 7.2; DD-10) | 4 |
| 5.5-F16 | The plan's group B (and ch:L394 to L397) computes the coefficients for plates of 8 to 20 mm with the sized flywheel, 15.957936 kg·m², while its Experiment starts at 16 kg·m² in steps of 1. The chapter plan and its script are not edited; D06 follows the control (5.5-F17) | 3.3 |
| 5.5-F17 | **Corrected (revision 0.3).** A002's observation gave the sized flywheel's coefficients (0.045390, 0.100000, 0.173995, 0.265957), which the Experiment's flywheel of 16 kg·m² cannot show. It now gives 0.045271, 0.099737, 0.173538 and 0.265258 (d06:L410 to L413) | 3.3 |
| 5.5-F18 | **Corrected (revision 0.3).** P006 and F12 had 20 holes a minute, 8 flywheel turns a hole and 300 rev/min, which cannot all be true (8 turns in 3 s is 160 rev/min). Now 15 turns. Only the angles change: P012 and F16 punch 337.5° and stall at 210.9375° (d06:L191, L192); the energies, inertias and speeds are unchanged | 3.4, 5.1 |
| 5.5-F19 | **Corrected (revision 0.3).** The limit was t < 2s, but the punch goes through the plate on one stroke of length s: t ≤ s (F29) | 2.2, 2.6 |
| 5.5-F20 | **Corrected (revision 0.3).** 2.4.10 and 2.6 gave the stall condition as I ≤ 2ΔE/ω₁². It is I ≤ 2 [E(0) − E_min]/ω₁², which is the same for a rectangular pulse and not for a triangular one (F28). The timed schedule had no stall formula; it has one now (F27) | 2.4.10, 2.6 |
| 5.5-F21 | **Corrected (revision 0.3).** A motor with power to spare was described but not modelled: the curve of 2.3 did not balance, so D02 would have refused it; the flywheel's share could be negative; and the cycle time cannot stay t_c when the flywheel idles at its top speed with a fixed number of turns. 2.4.9 now gives the curves and formulas (F25, F26); a steady-torque motor is rated T = P t_c/Θ; the cycle time is an output (WD-3, WD-7) | 2.2, 2.3, 2.4.9, 2.5 |
| 5.5-F22 | **Corrected (revision 0.3).** The default speed statement `'from-rate'` needs the flywheel turns per cycle, which the time schedule does not have: it takes `'before-operation'` only | 2.2, 2.6 |
| 5.5-F23 | **Recorded (revision 0.3).** D06's own input ranges allow pulse torques and speeds outside D02's and D03's ranges (for example G = 50 with t_c = 0.1 s gives 3141.6 rad/s). D06 passes their codes on; no range of D02 or D03 is asked to widen | 2.2, 2.6 |
| 5.5-F24 | **Corrected (audit repair).** P104 was stated with the 1656 J that is P103's second answer, so an assessment item gave away an earlier item's answer. P104 now has data of its own: 2350 J a hole, 190 J of it from the motor during the punch, 6 % about 220 rev/min (F20; d06:L563 to L570) | 3.5, 5.1 |
| 5.5-F25 | **Corrected (audit repair).** P107's first part used the punch of the worked example P011 (400 N·m, 194.4°, 24 N·m, 270 rev/min), so its smallest inertia of 3.192 kg·m² was already solved there. It now has a press of its own: 3.5 kg·m² at 230 rev/min, 500 N·m over 172.8°, 20 N·m; it still does not get through (F23; d06:L571 to L586). Its second part, 200 J short, equals P108's answer of 200 J: judged a coincidence of two different quantities | 3.5, 5.1 |
| 5.5-F26 | **Corrected (runtime wave 1).** 2.6 refused t ≥ d, but the thickness control of 2.2 runs to 20 mm with the preset hole of 20 mm, and the plate tables of F1 give figures at 20 mm, so the two could not both hold. The rule is now t > d. No fixture or tolerance changed | 2.2, 2.6; faculty (FD-11) |
| 5.5-F27 | **Runtime wave 1.** No code was named for an unknown entry, an unknown kind or a query without a flywheel. Added `[New]` as 2.6 | 2.6; owner |
| 5.5-F28 | **Runtime wave 1, open.** Assumption (d) and the motor curve of 2.3 are written for a flat pulse. With a triangular pulse and power to spare the model uses the curve of 2.3 as written (the motor keeps its rating from the start, so the flywheel first runs a little above its speed, against (d)) while P t_c/Θ is below E/(fΘ); it follows the load when the motor can give the peak; in between it refuses. No fixture covers a spare motor with a triangle | 2.4.9; faculty (FD-11) |
| 5.5-F29 | **Runtime wave 1.** 2.2 gives defaults for every input. The model applies only those for the pulse shape, the motor and the angle schedule's speed, and treats a run without an inertia as the bookkeeping only (which F0, F19, F24 and the sizing problems need); the other defaults are the preset `D06_PRESET`, for the screen to supply | 2.2; wave 2 |
| 5.5-F30 | **Runtime wave 1.** The stall time of F3 is asked at rtol 1e-9, which D03's quadrature missed (3.8e-10 s in 0.18 s) until D03 took ω² near a stall from the net torque; D03 2.4.13 says so | D03 |
| 5.5-F31 | **Runtime wave 2.** Two readings the screen needs and the model did not give are added to it, each with a fixture test: the flywheel at a time of the cycle (`d06AtTime`), and the holes a motor too small punches with the speed at the start of each (`d06Slowdown`). The reference gains section 26 and the fixtures a `written` block; no earlier value or line changed | 2.4.8, 4; owner |
| 5.5-F32 | **Runtime wave 2, provisional.** The captured run (identity, export) is for a press stroke, by flywheel angle. A timed operation has no flywheel angle and no control in the Experiment, so it has no captured run; the solved riveter problems use the model directly | 3.3, 4.1; owner |
| 5.5-F33 | **Runtime wave 2, provisional.** A figure nobody is asked to work out stays typed in the lesson and is compared with the reference by a test: the crank-driven ram's shares (0.113 and 0.038, 5.6 % and 2.3 %), which the model does not drive, and the 94° stop with a force that only falls, a pulse the model does not have. A result the pages state comes from the model: the mean power during the operation, the net braking torque, the share of the operation done at a stall, the motor's energy in a cycle, and the triangle's extra share of the flywheel (the same for a falling force) | 2.4.10, 2.4.11; owner |
| 5.5-F34 | **Runtime wave 2, provisional.** Screen choices the specification leaves open: the Experiment offers the controls of the table in 2.2 only (the stroke, the turns per hole and the speed statement are fixed); an empty motor box is the motor just big enough; speed is plotted in rev/min; the ram of the press drawing moves at a steady speed, meeting the plate at the start of the cycle; three worked examples carry a figure | 2.2, 3.3, 4; owner |
| 5.5-F35 | **Audit repair of the screens.** The Overview answered the guess of the first activity ("the flywheel does the punching"). It now ends on the question; the one idea is in Concepts C4, and the manuscript is changed the same way. Its figure says the two shares wait "until your guess in the Experiment", and the figure text for after that guess, which no drawing used, is removed. The time and the objectives are printed by the shared page and the lesson does not repeat them | 1.3, 3.1 |
| 5.5-F36 | **Audit repair of the screens.** Every activity holds back what would answer its optional guess until the learner has guessed or has done what the guess is about (the first: run the punch; the second: tried plates of 8 and 20 mm; the third: taken the flywheel down to 1 kg·m² through at least one of the lighter values on the way). Held back: the observation, "Why?", More's explanation, further values, table and stall plot; in the first also the flywheel's share, the two shares of the bars and the stored energy; in the second the energy, power, share and coefficient, the three bars, the stored energy and the table of a kept run. On a phone the instruction and guess stand above the plots. In a case that cannot be drawn More leaves its table out and says that the further values are for the case entered | 3.3, 4 |
| 5.5-F37 | **Not built.** The JSON run backup, CSV export, print record and import of 4.1; saving a written observation (3.3, E1). The shared assessment page shows all eight items at once | 3.3, 4.1; owner |
| 5.5-F38 | **Departure, 29 December 2026.** The captured run records `plotStepDeg: 1` as 4.1 says, beside the just-enough-motor tolerance the model uses; that is the step for exported samples (the export is not built). The plots on the screen are drawn more coarsely than the 1° of 2.8: 181 angles over the cycle, 41 over the punch, plus the corners. At 1° a change of thickness or inertia took about 80 ms instead of 16 ms on a desktop and about 450 ms instead of 60 ms with the processor slowed four times, which stutters under a slider. The table under More does not depend on the step | 2.8, 4.1; owner |
| 5.5-F39 | **Limit of the shared pages.** Subscripts are written with Unicode subscript letters; there is none for c or d, so t_c and ω_mid keep the underscore form, and the shared cards take plain text only | all learner text; owner |
| 5.5-F40 | **Provisional.** Some lines of the written working are plain arithmetic in `content.ts` and `lesson.ts`, not model outputs: unit changes, squares and products of the givens, the crank's and the flywheel's angles of the punch, P007's 10.53 %, the two-shaft ratio of P108, and the wrong answers quoted in feedback. The content test compares every printed number with the fixtures. The marked answer of P108's choice question is a statement, not a number | 2.4, 3.4, 3.5; owner |
| 5.5-F41 | **Phone order, looked at on 390 and 320 px screens.** In the order of 4, Play and the press it moves stood after the bars, fourteen readouts and the observation, several screens below the time cursor, and Compare far below the control it follows. Below 800 px Play, Reset this and Compare now stand directly under the plots and the handle. Where the handle moves the time (the first activity, Explore) the press stands under them; then what is seen, the bars and the values. In the other two activities the bars and values come first, then what is seen and the press with the values at the cursor. In Explore the inertia, the time and Play come first under the plots, then the other controls with what the model says of the case. Next stays at the end. The order of the page changes with them, so a keyboard and a screen reader follow the same order. From 800 px the only change is that in Explore the inertia control stands before the time cursor. This departs from 4 (Mobile: plots, bars, readouts, observation, controls, drawing); the guess stays above the plots | 3.3, 4 |
| 5.5-F42 | **Corrected (screen repair).** With a motor far larger than the duty needs, the dashed motor line lay under the solid punch line, or beside it in a pulse a few pixels wide on the 3240° axis. Where the motor follows the punch its line is drawn wider, so that its dashes show on both sides, and a note under the plot says that the two lie on each other. Where a spare motor holds a torque and then stops, the note gives both torques and the angles they last to. The plot of a motor just big enough is as it was | 2.4.9, 4 |
| 5.5-F43 | **Built (screen repair).** The speed readouts give rev/min and rad/s side by side (1.3); the plots, the tables and the comparison of two runs stay in rev/min, to keep a table readable on a phone. A motor too small now shows, among More’s further values, the energy it is short each cycle (2.6) | 1.3, 2.6 |
| 5.5-F44 | **Corrected (screen repair), with a limit of the shared pages.** In Firefox the energy plot’s longest tick label left its drawing at 320 px: the tick labels of this topic are 12 px. In WebKit a quick check kept its old width after the window was narrowed, because the shared card floats its legend; this topic lays the card out as a column. Other topics that use the shared card are expected to need the same, or one rule in the shared styles | 4; owner |

## 6. Implementation and readiness

**Runtime wave 1 (24 December 2026):** draft-labelled, preview-only build on the owner's instruction "now start the runtime implementation for these topics", as the coordinator reads it. `model.ts` and `tests/model.test.ts` exist. It approves nothing and qualifies nothing; T0 and every readiness gate stay BLOCKED. `topic.ts` (draft) lists D02 and D03 in `modelDependencies`; `Lab.tsx` is a placeholder that draws nothing, and the topic is in no build. The search synonyms in `topic.ts` are `[New]` (1.1 and 1.2 list none). The manifest writes the objectives O1 to O4 as LO1 to LO4, the only IDs the catalogue schema accepts.

**Runtime wave 2 and the audit repair of the screens:** the lesson screens exist as a preview-only draft: `lesson.ts` and `content.ts` (section 3, from `draft/content.md`), `view.ts`, `run.ts`, the real `Lab.tsx`, the Experiment, the figures and plots (drawn in code; `assets/` holds no figure file) and the topic's model, run, view, content, screen and browser tests. No Plant visit. `tests/reference.json` of the plan was not made: the tests read `draft/fixtures.json` in place. The topic stays `draft` and is admitted to no published build.

**29 December 2026, screen repair:** the phone order of the Experiment (5.5-F41), the motor’s line with power to spare (F42), speeds in rad/s beside rev/min and the energy a motor too small is short (F43), and two faults found in other browsers (F44). No model equation, fixture, expected value or tolerance changed.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. Numbers computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FD-14) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, X-3, FD-1); FD-5, FD-11, FD-13; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The topic’s own model, run, view, content and screen tests pass against the independent fixtures when run alone; the whole unit suite was not run, and no independent reviewer has read the model or the screens |
| Integrated browser/UX/accessibility | BLOCKED | The topic’s browser tests were run in Chromium, Firefox and WebKit and the shared accessibility and no-internal-ID sweeps in Chromium, on a temporary local preview admission; no assistive technology, user test, independent review or owner look |
| Performance/security/export | BLOCKED | No performance or security check; the export contract of 4.1 is neither built (5.5-F37) nor reviewed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions; T2 also waits on DD-8 and on the D02 and D03 drafts |
| Phase B drafting | DRAFTED (not a gate) | Phase B (draft/content.md, draft/fixtures.json) drafted on the owner's instruction of 24 December 2026, 'resume the task and finish fully'; not a scope review, source check or faculty approval; T0 and every gate remain BLOCKED. Checks run: reference `--check` identical; after the audit repair: answers and slip values 90 of 90 found in the reference output at the precision shown; solution-step numbers 258 of 258 found; each of the 49 numeric answers within its tolerance of the fixture value and all 41 slips outside it; 35 fixtures with 178 values, each matching its cited line at the precision printed there; 312 line citations of this file in range |

Record of this revision: baseline `8a9f556`, branch `claude/content-d06` cut from the D03 draft head `3b31f0e`, master revision 0.11. Revision 0.3 and the Phase B draft files were made on branch `claude/phase-b-engine` over `eff1bde`. No reviewer, lock, CI run, artifact or URL exists for D06.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions DD-1 to DD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| DD-1 Chapter placement | Keep `chapters/CH06-dynamics/`; decide the split later | Header, 1.1 | Change the path in the header and 1.1 |
| DD-2 Queue and teaching order | Follow the master queue (D06 after D04); teaching order D01, D02, D03, D05, D04, D06 | 3.7 Next | Change the next-topic link |
| DD-3 Speed-free exports; rest | Not used by D06 | — | — |
| DD-4 Limits | Not used by D06 | — | — |
| DD-5 Clockwise | Refuse | 1.2, 2.1 | Add a mirrored convention |
| DD-6 Plant visit | None now; the press-shop station is not proposed | 4, 6 | Add a station section |
| DD-7 Failure value | A failed quantity inside a run, never zero; `infeasible` for a motor too small or no running speed, `event-limited` for a stall, as the plan proposes | 2.5, 2.6, F3, F4 | Rename the statuses in 2.6 and the fixtures |
| DD-8 Build waits for the K run contract | Yes for T2; T1 need not wait | 6 | — |
| DD-9 Private prototype | No prototype stands behind D06 (plan H-03) | 1.1 | — |
| DD-10 Force arrow kind | Not used by D06 (the press is a drawing without arrows) | 4 | Add the punch force arrow |
| DD-11 Chapter SSOT | After faculty have seen the plan's sections 3 and 4 | Header | Move shared rules to a chapter SSOT |
| DD-12 Five-student test | Applies | 1.1 Duration | Remove the measured-duration line |
| WD-1 Modes `[New]`, **open** | Guided and Explore (master default; plan 6.6) rather than the D07 to D12 part's one mode. Kept open: to be settled for the whole family | 2.2 Controls, 3.3, 4 | Rewrite 3.3 for one mode with an optional unmarked guess |
| WD-2 Speed from the rate `[New]` | The midpoint speed is 2π G / t_c (`'from-rate'`); `'before-operation'` for a stated speed (5.5-F4) | 2.2, 2.3, 3.3 | Take the midpoint speed as an input and derive the turns per cycle |
| WD-3 Spare motor power `[New]` | Assumption (d): work at the rating until recharged, never more than the operation takes at full speed, then idle (5.5-F7, F21) | 2.1, 2.4.9, 2.6 | Refuse a motor larger than balanced, or model a motor characteristic |
| WD-4 Mixed schedules `[New]` | `unsupported` in version 0.1; F7 shows the size (−0.0003 %) | 2.1, 2.6 | Support them with a time-stepped D03 path, which D03 does not now own |
| WD-5 Operation kinds `[New]` | `'punch'`, `'energy'` with a share, `'timed'` (5.5-F3) | 2.2 | Return to the plan's two kinds |
| WD-6 Assessment item P108 `[New]` | The two-shaft slip in place of the plan's angle-against-time error (5.5-F6) | 3.5 | Restore the plan's item with a mixed schedule, if WD-4 is reversed |
| WD-7 Rating of a steady-torque motor `[New]` | T = P t_c/Θ, its energy per cycle over the cycle angle, for either speed statement (5.5-F21) | 2.2, 2.4.9 | Rate it at a speed: T = P/ω, and solve for ω where ω depends on T |

Faculty items the file relies on with the plan's proposal: FD-5 (0.5 %), FD-9 (C_s as the total spread; midpoint mean speed, through D03), FD-11 (the three assumptions of the press, the motor's kind, the gear ratio), FD-13 (symbols), FD-14 (independent review). Proposals of this file that are not plan decisions and await faculty or the owner: the new codes, limits and sentences (2.2, 2.6); the extra outputs (2.5); the plot and playback rules (2.8, 4); the CSV columns (4.1); fixtures F6c and F7 to F24 (5.1); the assessment items and wording (3.5); the atol values (3.6).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 0.1 section 6.6, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (own the work pulse and load schedule, consume energy and flywheel; prerequisites D02 and D03; "integrate drive minus load; require cycle balance", now 2.3 and 2.4.4; "time versus angle, negative stored energy, boundaries", now 2.4.6, 2.4.7, 2.4.10 and 2.6) and its hand-check as fixture D06-F0. Added: `reference/d06_reference.py` and its output.

**Revision 0.3 (24 December 2026):** reconciliation of Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval). Requests searched in the other D specifications and the chapter plans (5.5-F13). **Adopted:** D02 0.3's one cycle bound of 100π and its curves (5.5-F1); D03 0.3's `speedAfter`, `D03Query.timeFromRefS` and breakpoint method (5.5-F2); D03's and D02's consumer edges. **Refused:** the rim-type flywheel (5.5-F14); a reuse of D05's stroke bars now (5.5-F15). **Corrected:** A002's coefficients at the flywheel the control holds (F17); P006, P012, F12 and F16 turns per hole (F18); the plate limit t ≤ s (F19); the stall condition and the timed stall (F20); a motor with power to spare, its curves, rating and cycle time (F21); the speed statement of the time schedule (F22). **Added:** fixtures F25 to F29 and sections 14 to 19 of the reference output; two lines of its section 13 and the P006 and P012 lines of section 10 changed in place, so no earlier line moved.

**Audit repair of revision 0.3 (24 December 2026):** an independent audit found every answer, slip and fixture value right and listed faults of wording, precision and coverage. **Corrected:** the governor (1.3, 3.7); the crank angle of this press, 21.6°, not P108's 36° (1.3); P007's change of speed, 10.53 %, not 10 %; which motor each statement about a motor too small assumes (1.3, 2.4.8, 3.4); the objective of C5 (5.3 now agrees with 1.2); the Recap's Next line (the catalogue title). **Added:** the flat pulse as assumption (f) with its size against a falling force (2.1, 2.4.10); P106's recharge time and P107's second part, a motor too small (3.5, F22, F30); the meaning of `digits`, significant figures (3.6); no duration shown to the learner (1.1); `"unit": "1"` in the fixtures; finding 5.5-F24; sections 21 to 24 of the reference output. **Manuscript:** 4 significant figures, no internal ID, objective key or field key in learner text, problems that restate their data, figure text alternatives with their values, block markers in the form `<!-- block: ID kind: ... -->`. **Assessment data (same repair):** P104 and P107's first part have data of their own, so that no other item or lesson block gives their answers (5.5-F24, F25; F20 and F23 changed).

**Estimated time (ruling of the coordinating session, 24 December 2026, one rule for the five engine topics):** the Overview carries the 1.1 estimate, an unmeasured planning figure `[New]`. The master shows only an approved duration in the title bar (U2) and says not to invent one, so the owner may still remove the line. Master L1 does ask the Introduction for an estimated effort, which supports the line.

**Audit repair of the screens (runtime wave 2):** nothing answers a guess before it is made or what it is about has been done, on the Overview or in an activity; a case that cannot be drawn shows no table of another case; drawings no longer block scrolling; plots of the written pages have tables; the text of the torque, energy and speed plots follows a motor with power to spare; the sheared area is a model output; a timed operation with a flywheel and no speed is `D06.mixed-schedule`; subscripts and entry messages corrected. Findings 5.5-F35 to F40. No fixture, reference output or tolerance changed.

**Revision 0.3, screen repair (29 December 2026):** what the Experiment shows and where, on a phone and with a spare or too small motor (5.5-F41 to F44). Revision number unchanged; nothing is approved.
