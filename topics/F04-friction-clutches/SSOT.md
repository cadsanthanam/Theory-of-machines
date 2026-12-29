# F04 — Friction clutches

Revision 0.4 | 29 December 2026 | Status: **draft (the Phase A topic specification of `docs/PARALLEL_AUTHORING.md`, written to the topic template from the chapter plan draft 1.0, reconciled with the sibling specifications, with the Phase B manuscript and fixture data drafted; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream drafts read: `topics/F03-pivot-collar-bearings/SSOT.md` revision 0.3 (commit `4084804`) and `topics/F01-friction-inclined-plane/SSOT.md` revision 0.3 (commit `7dc749b`), both draft, not approved; neighbour statements about this topic read in F07 and D11 | Reviewer: pending

Sole topic SSOT for F04. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FR, FP, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. F03's draft is cited by its section numbers; nothing in it is approved, so every use of it here is a candidate edge (2.7). Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f04_reference.py` (output cited as **f04:L*n***, line *n* of `reference/f04_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script or with any other topic's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F04 Friction clutches; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisites | F01 and F03 (as in the starter). **F03** is a learning and a candidate model prerequisite: F04 takes the friction radius of one pair of faces under each named assumption, the pressures on it and the cone factor 1/sin β from F03, through F03's candidate entry `onePair` (F03 2.7), and never derives them again. **F01** is a learning prerequisite (the three friction states and sliding friction while slipping, F01 C2 to C5), reached through F03. Neither edge is approved; no API is frozen |
| Required prior skills (not edges) | Torque = force × radius; power = torque × angular speed; rev/min to rad/s; moment of inertia and kinetic energy ½ I ω² of a rotor; angular momentum I ω; a constant torque gives a constant angular acceleration M/I |
| Model ownership | F04 owns model `f04-friction-clutch` (section 2.7): the count of rubbing pairs, the capacity of a plate or cone clutch, the clutch states against a demanded torque, the axial force for a wanted torque, the power, the sizing by a pressure limit and the slip of two rotors. No topic proposes to consume F04 |
| Duration | About 45 minutes: an unmeasured planning figure `[New]`, the manifest's `estimatedMinutes`, to be replaced by a measured one; wave 2 shows "About 45 minutes (an estimate)" in the Overview. The title bar shows no duration, because none is approved (master U2) (5.5-F32) |
| Difficulty | intermediate (P001, P004 introductory to intermediate; P002, P003, P005 to P008 intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved. The plan scopes single-plate, multi-plate and cone clutches; the centrifugal clutch is out (FF-1) |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (F04-C1 to F04-C7); Experiment activities F04-A001 to F04-A003; worked and practice problems F04-P001 to F04-P008; assessment items F04-P101 to F04-P109; figures F04-FIG1 to F04-FIG12; fixtures F04-F0 to F04-F36 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Count the pairs of rubbing faces in a single-plate or multi-plate clutch by the rule n_p = n₁ + n₂ − 1, and explain why every pair carries the full spring force | C1, C2 | A001 | P001 (worked); P004 (practice) | P101, P102 | F0, F1, F2, F3, F6, F10, F21, F22, F33, F35 |
| LO2 | Calculate the torque a plate clutch can carry under a named assumption, say whether it holds, is on the point of slipping or slips at a demanded torque, find the spring force for a wanted torque and the power at a speed, and size a clutch within a pressure limit | C3, C4, C5 | A001 | P001, P002 (worked); P004, P008 (practice) | P103, P104, P109 | F1 to F5, F7, F8, F10, F15, F16, F23, F24, F27 to F31, F35, F36 |
| LO3 | Calculate the torque of a cone clutch and the normal force on its face, and explain the gain from the cone's half-angle | C6 | A002 | P007 (worked); P005 (practice) | P105, P106 | F9, F11, F13, F14, F25, F26, F32 |
| LO4 | Calculate how long a clutch slips, the speed at which the two sides meet and the energy that does not reach the load, with both sides free or with the engine holding its speed | C7 | A003 | P003 (worked); P006 (practice) | P107, P108 | F12, F17 to F20, F28, F34 |

Excluded content, and why (all pending FF-1, FF-14): the centrifugal clutch (FF-1); the force needed to push a cone in or pull it out, and whether a cone lets go by itself (plan O-08, FF-14); temperature, wear rate, judder and lining life (FE3, starter "no thermal or disengagement claims"); the torque curve of an engine and the gearbox; a friction torque that changes with speed or temperature; uniform-pressure sizing by a pressure limit (the plan sizes under uniform wear only, 5.5-F7). They are excluded because the chapter plan places them out of scope or in no topic; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The single-plate clutch of a car, the multi-plate clutch of a motorcycle, and a cone clutch on a small machine drive (plan 6.4 heading 3) |
| Driving question | "The engine is spinning and the car is standing still. How does the clutch join them without a shock, how much torque can it carry, and where does the energy go while it slips?" (plan 6.4 heading 3; catalogue task "Size a clutch for target torque") |
| Teaching values | One Overview sentence (plan R1, FL4): "Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real lining. Uniform wear and uniform pressure are two ideal assumptions, not measurements. Nothing here says how hot a clutch gets or how long it lasts." (FF-5, FE2, FE3) |
| Weak-learner scaffolds | One clutch met throughout (two pairs of faces from 80 to 120 mm; 3.2 kN spring; μ 0.30); the clutch drawn in section with the force path through the pack; the pairs counted on the drawing before any formula; F03's friction radius named as "the same friction radius you met for a collar"; every torque with its assumption's name (FP2); the three states always named in words; the cone met after the plates; slip shown as two speed lines meeting; one sentence after each action; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision FD-2) |
| Transfer goal | Brakes (F07) turn energy into heat at a rubbing face in the same way; the slip balance is the momentum and energy reasoning of the Dynamics family `[New]` |

Likely misconceptions (plan 6.4 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | In a multi-plate clutch the spring force is shared between the plates | C2, A001, P004, P101 feedback |
| M-b | A single plate has one rubbing face | C1, A001, P001, P102 feedback, P103 feedback |
| M-c | A cone clutch carries more because it has more area | C6, A002, P005, P007, P106 |
| M-d | No energy is lost if the clutch is let in smoothly | C7, A003, P003, P107, P108 feedback |
| M-e | The torque a clutch can carry depends on its speed | C3, P001, P103 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f04_reference.py` (FF-4). The starter's hand-check (2 faces, W 1000 N, μ 0.3, friction radius 0.05 m: 30 N·m) is kept as fixture F04-F0, recomputed and correct (ch:L132, L133; f04:L142, L143).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f04-friction-clutch`, version 0.1.0 (draft), owner F04. Candidate dependency: F03 `f03-rubbing-face`, its pure entry `onePair` (friction radius, friction torque, pressures and cone factor for one pair of faces; 2.7); not frozen. Kind `swept` (master S2): `solve` computes the pairs, both capacities, the clutch state, the axial force for the demand, the power and, when a slip case is given, the slip; `query(t)` gives the two speeds, the slip speed, the heat and the work so far at time t after the clutch is let in. A separate pure entry `size` sizes a plate clutch by a pressure limit (2.5) |
| Geometry | Convention `F-axial-v1` (as F03): the shaft axis is z; the spring pushes the pack of discs along the axis against an end stop that does not move along the axis (in a car, the flywheel itself); the **driving side** (engine) turns in the positive sense; every angular speed is positive in that sense and the driving side is never slower than the driven side (FS5: the friction torque on the driving side acts "against its rotation", on the driven side "with its rotation"). The faces are rings from r_i to r_o measured at right angles to the axis; a cone face makes the half-angle β with the axis. Figures F04-FIG1, F04-FIG2 |
| Assumptions | `Idealised` (FE2): every pair of faces is the F03 ring with the full spring force W on it (the discs slide freely along their splines, so nothing else carries axial load); the spring and the end stop turn with the discs they touch, so only the faces between discs rub; one μ, the same at rest and slipping, at every speed and temperature; both named pressure laws of F03 (uniform wear for run-in faces, uniform pressure for new faces, as the plan's rule FF-6; the rule is an assumption about the faces, not a measurement); the cone already engaged, in full contact (O-08); during slip the friction torque is constant and no other torque acts on either rotor (or the engine holds the driving side at its speed); rigid parts; no heat flow, no temperature. Every number is a property of that model with teaching values of μ, not a design (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. No approximate variant is used |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (FM2). `solve` and `size` evaluate once in a fixed order (2.6); `query(t)` evaluates the linear speed laws. No iteration, search or time stepping runs in the application |
| Boundary | 2.6: the point of slipping (demand = capacity); disengaged; μ = 0; a solid disc (F03's centre-pressure state); equal speeds (no slip); a slip that would never end; invalid packs |
| Sampling | 2.8: query coordinate t in seconds, from 0 (the clutch let in) to 1.5 × the slip time, endpoints included |
| Verification | Independent references `ch05_reference.py` and `reference/f04_reference.py` (route A closed forms; route B the pack solved body by body for the force at every interface, interfaces counted between discs of different shafts, and each pair's torque integrated over its face, with bisection for sizing and for the axial force; route C time stepping of the two rotors with the heat summed step by step; largest disagreements in 5.2). Fixtures 5.1 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (the Experiment preset) |
|---|---|---|---|---|---|
| `clutch` | — | `plate` or `cone` | — | the two values | `plate` |
| `discsDrivingSide` | n₁ | members on the driving shaft that have a rubbing face (flywheel and pressure plate count) | — | whole number 1 to 8 `[New]`; 1 for a cone | 2 |
| `discsDrivenSide` | n₂ | discs on the driven shaft | — | whole number 1 to 8 `[New]`; 1 for a cone | 1 |
| `springForceN` | W | axial force pressing the pack (the spring force) | N (N, kN) | 1 ≤ W ≤ 1 000 000 `[New]` | 3200 (A001, A002); 2000 (A003) |
| `mu` | μ | coefficient of friction of the faces | — | 0 ≤ μ ≤ 1.0 `[New]` | 0.30 |
| `innerRadiusM` | r_i | inner radius of every rubbing ring (of the cone's small end) | m (mm) | 0 ≤ r_i < r_o | 0.080 |
| `outerRadiusM` | r_o | outer radius of every rubbing ring (of the cone's large end) | m (mm) | 0.002 ≤ r_o ≤ 0.5 `[New]` (F03's domain) | 0.120 |
| `halfAngleRad` | β | half-angle between the cone face and the axis | rad (degrees) | 10° ≤ β ≤ 90° `[New]` (F03's domain); present when `clutch` is `cone` only | (none in the preset) |
| `faceCondition` | — | `run-in` (leads with uniform wear) or `new` (leads with uniform pressure) | — | the two values | `run-in` |
| `engaged` | — | `true` (pedal up, spring acting) or `false` (pedal down) | — | the two values | `true` |
| `demandedTorqueNm` | M_d | torque the drive asks the clutch to pass; optional | N·m | 0 ≤ M_d ≤ 1 000 000 `[New]` | 250 in A001 |
| `speedRevPerMin` | n | shaft speed for the power; optional | rev/min | 0 ≤ n ≤ 20 000 `[New]` | 2400 in P001 |
| `slip` | — | optional slip case: `inertiaDrivingKgM2` I₁, `speedDrivingRadPerS` ω₁, `inertiaDrivenKgM2` I₂, `speedDrivenRadPerS` ω₂, `driving` (`free` or `held`), `slipTorque` (`capacity`, or `given` with `slipTorqueNm` M_s, a key present with `given` only; 5.5-F25) | kg·m², rad/s, N·m | I 1 × 10⁻⁴ to 100 `[New]`; 0 ≤ ω₂ ≤ ω₁ ≤ 2000 `[New]`; 0 < M_s ≤ 1 000 000 | A003: I₁ 0.5, ω₁ 150, I₂ 1.5, ω₂ 0, `free`, `capacity` (120 N·m with W = 2000 N) |

**Cross-field constraints:** r_i < r_o (`f04.zero-width`, `f04.radii-reversed`, as F03); the discs alternate, so |n₁ − n₂| ≤ 1 (`f04.pack-not-alternating`); a cone has n₁ = n₂ = 1 and `halfAngleRad`; a plate has no `halfAngleRad`; ω₂ ≤ ω₁ (`f04.driven-faster`); a slip case needs `engaged` `true`, and `slipTorque` `capacity` needs a capacity above zero, else the slip would never end (`f04.never-locks`). A given `slipTorqueNm` stands for the torque the faces pass while they slip; it is for a slip question that states a torque and no clutch (P003, P006, P107, P108), and the clutch fields of the run do not enter the slip. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the state band 1 × 10⁻¹² of the capacity; the query interval 0 to 1.5 × the slip time.

**Inputs of `size`:** `targetTorqueNm` M (1 to 1 000 000), `pairs` n_p (whole number 1 to 15), `mu` (above 0 to 1.0), `pressureLimitPa` p_max (1000 to 1 × 10⁸), `radiusRatio` k = r_o/r_i (1.05 to 3) `[New]`; uniform wear only (plan 6.4 heading 5).

### 2.3 Inputs of the Experiment presets

The Experiment uses only these committed cases of 2.2 (all with μ = 0.30, r_i = 80 mm, r_o = 120 mm, `faceCondition` `run-in`; W = 3200 N in A001 and A002, 2000 N in A003):

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | (n₁, n₂) through (1, 1), (2, 1), (2, 2), (3, 2), (3, 3), (4, 3) by Add plate and Remove plate; `engaged` by the pedal | `plate`; M_d = 250 N·m `[New]` |
| A002 | β = 90°, 60°, 45°, 30°, 20°, 12.5°, 10° | `cone`, one pair (n₁ = n₂ = 1) |
| A003 | Play; in More, `driving` `free` or `held` | W = 2000 N and `slipTorque` `capacity`, so the faces pass exactly 120 N·m (f04:L54, L256); the rotors of 2.2 (plan F04-W3) |

### 2.4 Derivation `[Memory]` (signed, SI)

**One pair of faces (consumed from F03, not re-derived).** A pair of rubbing faces from r_i to r_o pressed together by an axial force W gives the friction torque μ W R_f / sin β, with F03's friction radius R_f under uniform wear, (r_o + r_i)/2, or under uniform pressure, (2/3)(r_o³ − r_i³)/(r_o² − r_i²), and sin β = 1 for a flat pair (F03 2.4 (1), (2) and the cone factor; F03 2.7 items 2, 3). F03 also gives the pressures on the pair (F03 2.5). F04 calls F03's `onePair` once, with the full W, for one pair; `onePair` has no `collars` input, which in F03 shares one load between the collars of a thrust bearing and is not a clutch rule (5.5-F5, 5.5-F16).

**Counting the pairs (F04).** In this topic n_p is the number of pairs of rubbing faces and n is a shaft speed in rev/min (plan FL1; WD-6). The discs of a plate clutch alternate along the shaft between the driving side (n₁ members with a rubbing face, counting the flywheel and the pressure plate) and the driven side (n₂ discs). Faces rub wherever a driving member touches a driven one, so the number of rubbing pairs is

  n_p = n₁ + n₂ − 1.  (1)

A single-plate car clutch has the flywheel and the pressure plate on the engine side (n₁ = 2) and one plate between them (n₂ = 1): n_p = 2 (M-b).

**Every pair carries the full force (F04).** Take each disc on its own. It can slide along its splines, so along the axis only the faces on its two sides push on it, and they must balance: the force on one side equals the force on the other. Going through the pack from the spring to the end stop, every interface carries the spring force W (M-a). The end stop pushes back with W.

**Capacity (F04).** Each pair can pass at most μ W R_f / sin β, so the clutch can pass at most

  M_c = n_p μ W R_f / sin β  (2)

under each assumption. It does not depend on speed (M-e): μ is taken as the same at every speed. The plan's rule (FF-6): lead with **uniform wear** for run-in faces and with **uniform pressure** for new faces; uniform pressure always gives the larger value (F03 2.4 (3)), so a worn clutch is the weaker one.

**States (F04, named as FR3).** The friction at the faces is whatever the drive needs, up to the limit M_c:

| Condition | State | Plain words |
|---|---|---|
| pedal down (`engaged` false) | `disengaged` | "Disengaged: the faces are apart and nothing is passed on." |
| M_d < M_c | `engaged-no-slip` | "Holds: both sides turn together." |
| M_d = M_c (within the band) | `on-the-point-of-slipping` | "On the point of slipping." |
| M_d > M_c | `engaged-slipping` | "Slips: the faces slide and pass only M_c." |

With both assumptions the state is given for the leading one and also for the other (5.5-F3).

**Spring force for a wanted torque; power.** From (2), W = M_d sin β / (n_p μ R_f). While the clutch holds at speed ω = 2π n/60, it passes the power P = M_d ω; the most it can pass at that speed is M_c ω. P = M ω is general mechanics: F04 applies it to its own torques and does not own it (5.5-F17).

**Sizing within a pressure limit (F04; uniform wear).** Under uniform wear the pressure is highest at the inner edge (F03 2.4), p_max = W / (2π r_i (r_o − r_i)), so W = 2π p_max r_i (r_o − r_i) and

  M_c = n_p μ π p_max r_i (r_o² − r_i²).  (3)

With r_o = k r_i this is n_p μ π p_max (k² − 1) r_i³, so r_i = (M / (n_p μ π p_max (k² − 1)))^(1/3).

**Cone (F04 composition of F03's factor).** A cone clutch has one pair of faces (n_p = 1). The face presses with the normal force W / sin β (F03 2.4), more than W when β < 90°, so M_c = μ W R_f / sin β: the gain over a flat pair with the same W and radii is 1/sin β (M-c: the gain comes from the wedge, not from the area). When the plan's case gives the mean radius R_m and the face width b along the cone, r_i = R_m − (b/2) sin β and r_o = R_m + (b/2) sin β. Whether a cone with β smaller than the friction angle φ = atan μ lets go by itself, and the force to push it in, need friction along the cone while it moves axially, which the model leaves out (O-08, FF-14): F04 reports β and φ side by side and makes no claim (5.5-F8).

**Slip (F04).** Let the clutch in with the driving rotor (I₁, ω₁) faster than the driven rotor (I₂, ω₂). While they slip, the friction torque M_s acts against the driving rotor's rotation and with the driven rotor's, and no other torque acts:

  ω₁(t) = ω₁ − (M_s/I₁) t, ω₂(t) = ω₂ + (M_s/I₂) t.

They meet at the common speed ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂) (angular momentum is kept) after t_s = I₁I₂(ω₁ − ω₂) / ((I₁ + I₂) M_s). The heat at the faces is the friction torque times the slip speed, summed over the slip: Q = ½ (I₁I₂/(I₁ + I₂))(ω₁ − ω₂)², which is also the kinetic energy lost. After t_s the clutch holds (`engaged-no-slip`; nothing asks it to pass a torque).

If the engine **holds** the driving side at ω₁, the driven rotor alone speeds up: t_s = I₂(ω₁ − ω₂)/M_s; the engine puts in M_s ω₁ t_s; the driven rotor gains ½ I₂ (ω₁² − ω₂²); the heat is the rest, ½ I₂ (ω₁ − ω₂)². From rest (ω₂ = 0), with no other torque resisting the driven rotor, the heat equals the energy given to the load: half the work put in (M-d).

**Exact and idealised** (FE1, FE2): (1), (2), (3), the states, the cone gain and the slip results are **exact for the model**; the model is **idealised** (2.1 Assumptions), and the two pressure laws are F03's idealisations.

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (torques to 0.01 N·m below 100 N·m and to 0.1 N·m from 100; forces to 0.1 N below 1000 N and to 1 N from 1000 N; power to the whole watt below 1000 W and in kW to two decimals from 1000 W; pressure in MPa to three decimals; sizes in mm to one decimal, two in tables where a comparison needs it; angles to 0.1° in sentences; energy to the whole joule; percentages to 0.1). Times to 0.001 s and angular speeds to 0.1 rad/s are proposals of this file `[New]`, not FM4 rules (5.5-F13).

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `pairs` n_p | (1); 1 for a cone | — | valid |
| `forcePerPairN` | W, at every pair (axial) | N | valid |
| `normalForcePerPairN`, `coneGain` | W / sin β; 1/sin β | N; — | valid (1 and W for a plate) |
| `frictionRadiusM.uniformWear`, `.uniformPressure` | from F03 | m (mm) | valid |
| `capacityNm.*` M_c | (2); 0 when disengaged | N·m | valid |
| `innerEdgePressurePa.*`, `outerEdgePressurePa.uniformWear` | from F03 for each pair with the full W | Pa (MPa) | uniform wear inner `singular` (`f03.centre-pressure-unbounded`, from F03) when r_i = 0 |
| `clutchState`, `clutchStateOtherAssumption` | 2.4 States, for the leading and the other assumption | — | `unsupported` (`f04.no-demand`) when no demand is given and the clutch is engaged |
| `springForceForDemandN.*` | M_d sin β / (n_p μ R_f) | N | present with a demand; `unsupported` (`f04.no-friction`) when μ = 0 |
| `powerAtCapacityW.*`, `powerTransmittedW` | M_c ω; M_d ω while the leading state is `engaged-no-slip` or `on-the-point-of-slipping` | W (W, kW) | present with a speed |
| `halfAngleRad`, `frictionAngleRad` | β; atan μ (cone only, side by side, no claim) | rad (degrees) | valid |
| slip `slipTorqueNm` | the torque the faces pass while slipping: the given M_s, or the leading capacity | N·m | as the next row (5.5-F27) |
| slip `commonSpeedRadPerS` ω_c, `slipTimeS` t_s | 2.4 Slip (free or held) | rad/s; s | present with a slip case; `unsupported` (`f04.never-locks`) when M_s would be 0 |
| slip `kineticEnergyBeforeJ`, `kineticEnergyAfterJ`, `heatJ`, `heatFraction` | ½ Σ I ω² before and at t_s (free and held); Q; Q / energy before (free rotors only, omitted when held; 0 when Q = 0) | J; fraction (percent) | as above |
| slip `workByEngineJ`, `energyToDrivenJ` | M_s ω₁ t_s; ½ I₂(ω₁² − ω₂²) | J | `held` only |
| query `speedDrivingRadPerS`, `speedDrivenRadPerS`, `slipSpeedRadPerS` at t | the speed laws until t_s, ω_c after | rad/s | 0 ≤ t ≤ 1.5 t_s |
| query `heatSoFarJ`, `workByEngineSoFarJ`, `state` at t | M_s ∫ slip speed dt; M_s ω₁ t (held); `engaged-slipping` before t_s, `engaged-no-slip` from t_s | J; — | as above |
| query `kineticEnergySoFarJ` (free), `energyToDrivenSoFarJ` (held) at t | ½ I₁ω₁(t)² + ½ I₂ω₂(t)²; ½ I₂(ω₂(t)² − ω₂²) | J | as above |
| `size`: `innerRadiusM`, `outerRadiusM`, `springForceN`, `capacityNm` | 2.4 Sizing; capacity at the sized values equals the target | m (mm); N; N·m | valid |

The keys of the model's output record are those of this table without the word "slip" or "query"; a quantity that does not apply is absent. `springForceForDemandN` is present with a demand also when disengaged (the force that would be needed), and `forcePerPairN` is then still W: a screen draws no force on faces that are apart. A spring force or a slip time too large to be a finite number is `unsupported`, `f04.no-friction` or `f04.never-locks` (5.5-F28). The values of `size` are the formulas' own and may lie outside the ranges of 2.2 (5.5-F29).

No signed value is shown to the learner: torques are sizes with "against the engine's rotation" or "with the gearbox shaft's rotation" in words (FS4, FS5).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) Pairs, the force per pair, the cone's normal force and gain. (iii) For each assumption: F03's friction radius and pressures for one pair with the full W (`onePair`); the capacity (2), 0 when disengaged. (iv) With a demand: the states (band 1 × 10⁻¹² M_c), the spring force for the demand. (v) With a speed: powers. (vi) With a slip case: when disengaged, the slip outputs are `unsupported` `f04.never-locks`; otherwise the slip torque (given, or the leading capacity), then the slip results. There are no branches and no iteration; the end of slip is the end of a closed-form interval, not an event the model searches for.

**State sentences** (the state badge reads Disengaged, Holds, On the point of slipping or Slips, in words and shape, not colour alone; FA2, U6; FP2: every torque with its assumption's name):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Disengaged | `engaged` false | `valid` | "Disengaged: the pedal is down, the faces are apart, and nothing is passed on." |
| Holds | M_d < M_c (leading) | `valid` | "Holds. The engine asks for {M_d} N·m; with run-in faces (uniform wear) this clutch can carry {M_c} N·m." (new faces: "with new faces (uniform pressure)") |
| On the point of slipping | |M_d − M_c| ≤ band | `valid` | "On the point of slipping: the engine asks for exactly what the clutch can carry, {M_c} N·m (uniform wear)." (new faces: "(uniform pressure)") |
| Slips | M_d > M_c (leading) | `valid` | "Slips. The engine asks for {M_d} N·m, but this clutch can carry only {M_c} N·m (uniform wear). It needs {W_d} N of spring force to hold." |
| States differ between the assumptions | the other assumption gives another state | `valid` | add: "With new faces (uniform pressure) it would {hold / slip}." |
| Cone | `clutch` `cone` | `valid` | "The cone presses its faces with {N} N, {gain} times the {W} N force along the shaft." With β < φ add: "Its half-angle ({β}°) is smaller than the friction angle ({φ}°). Whether it lets go by itself is not worked out here." |
| Slipping (time) | 0 ≤ t < t_s | `valid` | "Slipping. The engine side slows from {ω₁} rad/s, the gearbox side speeds up from {ω₂} rad/s. Heat so far: {Q(t)} J." (held: "The engine holds {ω₁} rad/s.") |
| Locked (time) | t ≥ t_s | `valid` | "The speeds have met at {ω_c} rad/s after {t_s} s. {Q} J, {percent} % of the starting energy, became heat." (held: "The engine put in {work} J; the load gained {gain} J and {Q} J became heat.") |
| Equal speeds | ω₁ = ω₂ | `valid` | "Both sides already turn together: the clutch does not slip and no heat is made." |
| Smooth faces | μ = 0 | `valid`; spring force for demand `unsupported` `f04.no-friction` | "With no friction the clutch can carry no torque, however hard the spring." |
| Never locks | slip torque would be 0 | slip outputs `unsupported`, `f04.never-locks` | "With no friction torque the two sides would never meet." |

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Zero width / radii reversed | r_i = r_o; r_i > r_o | `invalid-input`, `f04.zero-width`; `f04.radii-reversed` | "The ring has no width. Make the inner radius smaller than the outer radius." / "The inner radius is larger than the outer radius." |
| Pack not alternating | |n₁ − n₂| > 1 | `invalid-input`, `f04.pack-not-alternating` | "The discs of the two shafts must take turns along the pack." |
| Driven side faster | ω₂ > ω₁ | `invalid-input`, `f04.driven-faster` | "Here the engine side must turn at least as fast as the gearbox side." |
| Force not positive | W ≤ 0 | `invalid-input`, `f04.force-not-positive` | "The spring force must be more than zero." |
| Negative coefficient | μ < 0 | `invalid-input`, `f04.mu-negative` | "A coefficient of friction cannot be negative." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `f04.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key; counts not whole numbers; `halfAngleRad` with a plate or absent with a cone; a cone with n₁ or n₂ ≠ 1 | `invalid-input`, `f04.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside the slip view | t < 0 or t > 1.5 t_s; any query of a run without a slip case | query `unsupported`, `f04.time-out-of-range`; `f04.no-slip-case` | Not reachable by a learner: "That time is not in this run." The model answers so. The shared run adapter refuses a time outside its own wide range (below 0, or not finite) first, as `invalid-input`, `outside-coordinate-range`; a time past 1.5 t_s passes the adapter and the model refuses it |
| Query of a slip that never ends | the run's slip outputs are `f04.never-locks` | query `unsupported`, `f04.never-locks` | "With no friction torque the two sides would never meet." |
| Time of a query not a number | non-finite t | query `invalid-input`, `f04.not-valid` | Export and tests only: "Enter a number for the time." |
| Another model's snapshot | topic, model, version, schema version or convention differs, the solver configuration is not `{}`, or the snapshot has another key | `unsupported`, `f04.unsupported-snapshot` | "This is not a run of this model." |
| No demand | engaged and `demandedTorqueNm` absent | run `valid`; the states `unsupported`, `f04.no-demand` | "No torque is asked for, so there is no state to give." |

**One code per refusal**, in this order: `f04.not-valid`, `f04.force-not-positive`, `f04.mu-negative`, `f04.out-of-range`, `f04.zero-width`, `f04.radii-reversed`, `f04.pack-not-alternating`, `f04.driven-faster`; within `not-valid` and `out-of-range` the fields are taken in the order of 2.2, a field of the slip case being named `slip.<key>`. A query of a run that is not `valid` returns the run's status and diagnostics. A `size` input with μ = 0 is `f04.out-of-range` (5.5-F26).

With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What F04 owns, and what it consumes (candidate, not frozen)

F04 owns exactly these equations (master P2; plan FM1 "ideal disc/cone capacity; consume effective radius"):

1. The pair count (1) and the statement that every pair carries the full spring force.
2. The clutch capacity (2) as n_p times F03's single-pair torque, the leading-assumption rule as an input (`faceCondition`), and the four named states with their boundary M_d = M_c.
3. The spring force for a wanted torque. (F04 also reports the power at a speed of its own torques; P = M ω is general mechanics and F04 does not own it.)
4. The sizing (3) within a pressure limit under uniform wear.
5. The cone clutch as one pair with F03's cone factor, the cone geometry from mean radius and face width, and the side-by-side report of β and φ (no claim).
6. The slip of two rotors, free or with the driving side held: common speed, slip time, heat, work and energy, and the speed laws queried in time.

F04 consumes (each a candidate edge that needs approval at the start of F04's cycle, master Q3):

| From | What | F04 uses it for | Gap found (5.5) |
|---|---|---|---|
| F03 (draft revision 0.3), model edge | The candidate pure entry `onePair(loadN, innerRadiusM, outerRadiusM, mu, face, halfAngleRad)` for one pair of faces under the full force: the friction radius and friction torque under each named assumption, the pressures with the centre-pressure state, the normal force and the cone factor (F03 working decision WD-1). F04 passes `face` `flat` for a plate and `conical` with β for a cone; the two domains are the same (2.2 here, F03 2.2). F03's `solve` is not used: it stops at 10 000 rev/min and F04 allows 20 000 | (2), (3), the cone, `innerEdgePressurePa` | None open for the entry. The plan gives the cone factor to F04 (6.4 heading 5; FE2); F03's draft takes it (F03 WD-1); the owner has not decided. F04 follows F03's draft; if F03 drops cones, F04 owns the factor again (5.5-F4, WD-1) |
| F01 (draft revision 0.3), concept edge in words, through F03 | Item 1 of F01 2.7: the three states and sliding friction while a clutch slips; one μ. No F01 function is called | The state names and the slip torque | None open. F01 keeps μs and μk; F04 takes μs = μk = μ, a case item 1 allows (5.5-F9) |

F04 does **not** own: the friction law (F01); the friction radius, the pressure laws and the cone factor (F03, candidate); P = M ω (general mechanics); the engaging force of a cone (out of scope, O-08); temperature and wear life (none; FE3).

F03's contract fixture F33 holds the single-pair values that F04's cases build on: its flat case is F04-F2, its solid case is half of F04-F29 and its 20° cone is the 20° step of F04-F9. The reference script checks the six torques against F03's printed lines (f04:L240 to L247).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)`, `size(rawSI)`, and `coneRadii(meanRadiusM, faceWidthM, halfAngleRad)` for the cone geometry of item 5 (5.5-F30). Snapshot: topicId `F04`, modelId `f04-friction-clutch`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-axial-v1`, solverConfig `{ "modelF03": "0.1.0" }`, the version of the F03 model used, as the shared run adapter records it; `solve` refuses `{}`, another version or any other key as `unsupported`.

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Time t in seconds since the clutch was let in, [0, 1.5 t_s], endpoints included (f04:L160 to L171). Every displayed or exported value at a time is an exact closed-form query |
| Runs without a slip case | No time coordinate: every query is `unsupported` (`f04.no-slip-case`). A001 and A002 are still pictures. A run whose slip never ends is queried as `f04.never-locks`. A time after 1.5 t_s by no more than rounding (8 machine epsilon of it) is taken (2.6) |
| Display | The two speed lines against time and the energy bar are drawn from queries at each displayed instant; nothing is interpolated by the renderer. Play runs the 1.5 t_s view in 3 s of screen time `[New]`, with "Slowed down" or "Speeded up" shown when the ratio is not 1; the rate is not a model quantity |
| Cursor | The cursor is not a parameter (master S3). It follows playback and a scrubber in More (exact entry, steps of 1/100 of the view). A new committed case resets the cursor to 0. The meeting point t_s is marked on the time axis |
| Export grid | 100 equal intervals from 0 to 1.5 t_s, both ends included (A003: steps of 0.00703125 s, f04:L167), plus the cursor row and the row at t_s. With equal speeds (t_s = 0) there is one row, at t = 0 |
| Convergence | Not applicable: no numerical method runs in the model. The reference script's time stepping agrees with the closed forms to 2.6 × 10⁻¹² (5.2) |

## 3. Teaching content and experiment design

The learner wording of this section is written out in `draft/content.md` (Phase B draft, content version 0.1-draft), under these block IDs: `F04-intro.question`, `.paragraphs`, `.guess`, `.figure`, `.prior`, `.scope`, `.symbols`, `.outcomes`; `F04-C1` to `F04-C7`; `F04-experiment.entry`; `F04-A001` to `F04-A003`; `F04-P001` to `F04-P008`; `F04-assessment.rules`; `F04-P101` to `F04-P109`; `F04-summary.ideas`, `.formulas`, `.mistakes`, `.limits`, `.recall`, `.glossary`, `.next`. The equations, states, rules and numbers of this file govern it.

### 3.1 Overview (route `intro`)

- **Application and question.** The car clutch and the driving question (1.3). Figure F04-FIG1 (original, procedural): a section through a single-plate clutch: flywheel, friction plate, pressure plate, springs, the release bearing and the gearbox shaft; labels "engine side", "gearbox side", "spring force".
- **Prerequisite refresher.** Two sentences and one link: "In Pivot and collar bearings you found the friction torque of one pair of rubbing faces: μ times the load times the friction radius, under uniform pressure or uniform wear. A clutch is a set of such pairs, made to grip."
- **Guess.** "While the clutch is let in, the faces slide on each other. Where does the energy that the load does not get end up?" Options: stored in the springs / heat at the rubbing faces / back into the engine (unmarked; answered in C7).
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes (an estimate)", a planning figure `[New]`, until a measured one exists (1.1).
- **Teaching values.** The sentences of 1.3.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure). Numbers are the preset's (f04 lines given).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F04-C1 | Count the pairs | "Faces rub wherever a part on the engine side touches a part on the gearbox side. In a car clutch the friction plate is gripped between the flywheel and the pressure plate, so it rubs on both sides: two pairs of faces. In general, with n₁ parts on one side and n₂ on the other, taking turns, there are n_p = n₁ + n₂ − 1 pairs." | F04-FIG2: the pack in section with each pair numbered | M-b | "A friction plate is gripped between two plates. How many pairs of faces rub?" |
| F04-C2 | Every pair feels the whole spring | "Each disc slides freely along its shaft. The only things pushing on it along the shaft are its neighbours, so the push on one side equals the push on the other. The spring's 3200 N passes through every pair to the end of the pack." | F04-FIG7: the stack of F04-FIG2 with the same force arrow at every pair (one force scale, FA1) | M-a | "Add a second plate. Does each pair now carry half the spring force?" |
| F04-C3 | What the clutch can carry | "Each pair can carry μ × W × the friction radius, as for a collar. With n_p pairs the clutch carries n_p times that: M = n_p μ W R_f. Run in (uniform wear) the preset carries 192.0 N·m; new (uniform pressure) 194.6 N·m. Run-in faces wear until p × r is the same everywhere; new faces are taken to press evenly; for the same spring force uniform wear gives the smaller torque, the safer figure. The speed does not change it." (ch:L111, L112; f04:L7, L9) | F04-FIG3: the face with both friction radii marked, as in Pivot and collar bearings | M-e | "Will the clutch carry more torque at 4000 rev/min than at 2000?" |
| F04-C4 | Holds, on the point of slipping, or slips | "If the engine asks for less than the clutch can carry, it holds and both sides turn together. If it asks for exactly that much, the clutch is on the point of slipping. If it asks for more, the faces slide and only the clutch's torque is passed on. The preset asked for 250 N·m slips: it can carry 192.0 N·m and needs 4167 N of spring force to hold." (f04:L7, L8) | F04-FIG4: the demand against the capacity as two bars, with the state badge | — | "Which would make a slipping clutch hold: a stronger spring, a faster engine, or a smaller ring?" |
| F04-C5 | Sizing a clutch | "The faces cannot take any pressure you like. Run in, the pressure is highest at the inner edge. Choose the largest pressure allowed there and the ratio of the radii, and the torque you need fixes the size: M = n_p μ π p_max r_i (r_o² − r_i²)." (ch:L115 to L117; f04:L49 to L51) | F04-FIG8: the face ring with the pressure strip and its limit line | — | "To carry twice the torque at the same pressure, must the radii be twice as large?" |
| F04-C6 | A cone presses harder than its push | "In a cone clutch the faces are tilted at the half-angle β to the shaft. A push W along the shaft presses the faces together with W / sin β, so the cone carries 1/sin β times as much as a flat pair: at 12.5° that is 4.62 times. The gain comes from the wedge, not from more area." (ch:L124; f04:L42) | F04-FIG5: a cone in section with W, the normal force N and β; the same ring flat beside it | M-c | "Tilt the faces closer to the shaft (make β smaller). Does the torque go up or down?" |
| F04-C7 | Where the energy goes while it slips | "When the clutch is let in, the faster side is slowed and the slower side is speeded up until they meet. The faces slide all that time, and the friction turns energy into heat. In the preset case three quarters of the starting energy becomes heat. If the engine keeps its speed, the load starts from rest and nothing else resists it, the heat equals all the energy the load gains." (ch:L127 to L129; f04:L59 to L63) | F04-FIG6: two speed lines meeting, and an energy bar split into "kept" and "heat" | M-d | "If you let the clutch in gently, is less energy lost?" |

Worked problems have their own figures (F04-FIG9 for P001, F04-FIG10 for P002, F04-FIG11 for P003, F04-FIG12 for P007), described in `draft/content.md`; none shows an answer of its problem.

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next (X1, V2); the activity choice is one selector (A001 Count the pairs, A002 Flat or cone, A003 Let the clutch slip) and is outside the five-control count, as in F01 to F03. Entry (FA4): the preset clutch in section, springs drawn, the spring force arrow without a number, nothing turning, one instruction sentence; justified value on entry: none. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F04-A001) | Count the pairs | "Add a plate and count the pairs of faces that rub." | Add plate; Remove plate; Pedal (down or up); Reset this; More. Next is in the activity selector row | Each commit gives the state sentence of 2.6 for the 250 N·m demand. After Add plate from the preset: "Three pairs of faces, each with the full spring force: 288.0 N·m (uniform wear). Now it holds." (f04:L31) The first observation after two different counts: "Each pair of rubbing faces carries the full spring force. Two pairs: 192.0 N·m (uniform wear)." (ch:L111; f04:L30) | M = n_p μ W R_f; the force path through the pack; the table of 1 to 6 pairs (f04:L29 to L34) under both assumptions; the spring force needed to hold 250 N·m with two pairs, 4167 N (f04:L8); the power at 2400 rev/min, 48.25 kW (uniform wear, f04:L7) |
| 2 (F04-A002) | Flat or cone | "Tilt the faces closer to the shaft (make β smaller) and watch the normal force." | Half-angle β by steps (90°, 60°, 45°, 30°, 20°, 12.5°, 10°); Reset this; More; Next | "A cone presses its faces together harder than the force along the shaft that holds it engaged. At 12.5° the gain is 4.62." (plan; f04:L42) | W / sin β; the table of f04:L37 to L43; the comparison in P005; the release note: "Below 16.7° the half-angle is smaller than the friction angle. Whether such a cone lets go by itself is not worked out here." (FF-14) |
| 3 (F04-A003) | Let the clutch slip | "Press Play and watch the two speeds meet." | Play; Reset this; More; Next | At the meeting point: "The speeds meet at 37.5 rad/s after 0.469 s. Three quarters of the starting energy became heat." (ch:L127, L128; f04:L60, L61) | The two speed lines; the energy bar; "Let the engine hold its speed": 1.875 s, the engine puts in 33 750 J, the load gains 16 875 J, 16 875 J become heat (ch:L129; f04:L63); the drawn clutch is pushed with 2000 N, so its faces pass 120 N·m while they slip, the torque P002 sizes for (f04:L54, L256) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F04-A001 | LO1, LO2 | Preset single plate, engaged, 250 N·m demand (the entry) | Explored after two different counts of pairs, one that slips and one that holds; no score (X7) | The state sentence; the observation sentence | P001, P004, P101 to P104 |
| F04-A002 | LO3 | One pair, flat (β = 90°) | Explored after two half-angles other than 90° | The observation sentence | P005, P007, P105, P106 |
| F04-A003 | LO4 | Slip case at t = 0, paused | Explored after Play reaches the meeting point once | The locked sentence of 2.6 | P003, P006, P107, P108 |

Arrows (FA1 to FA3): one force scale per activity, printed as a bar marked "2 kN" in A001 and "5 kN" in A002 `[New]`, fixed when the learner changes a case. The spring force W (solid, with a grip mark) and the force at every pair (solid, the same length, FA1) in A001; on the cone, W and the normal force N (dashed, at right angles to the face) in A002. Friction torques are numbers and curved arrows with their sense in words (FS5). Speed lines and the energy bar in A003 have their own labelled scales (rad/s, J). Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("more", "less", "the same"), never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Count the pairs; the force on each | P001 | P004 |
| M2 Capacity and power under a named assumption | P001 | P004 |
| M3 State against a demand, the spring force for a wanted torque, and the power passed while holding | P001 (c), P002 (b) | P004 (b), (c) |
| M4 Sizing within a pressure limit (uniform wear) | P002 | P008 |
| M5 Cone clutch: normal force, capacity, gain | P007 | P005 |
| M6 Slip with both rotors free | P003 | P006 |
| M7 Slip with the engine holding its speed | P003 (b) | P006 (b) |

Mapping to the chapter plan's case names: P001 = plan F04-W1, P002 = F04-W2, P003 = F04-W3, P004 = F04-P1, P005 = F04-P2, P006 = F04-P3. P007 and P008 are new in this file; P001 adds part (c), P002 adds part (b), P006 adds part (b). All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, the pack or cone in section, the principle, substitutions with units, the result with its assumption named (FP2) and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 opens A001 (its starting state) and P003 opens A003, each by a line "Open this case in the lab" to `/#/lab/F04/experiment`. P007 has no lab link: A002 keeps the rings of 80 to 120 mm, a 3200 N force and fixed angle steps without 15°, so the lab does not hold its case. The others have none (FD-2). Each worked case has its own figure brief and text alternative. Answers are checked with the rule of 3.6.

**F04-P001 (worked; M1, M2, M3).** A car's single-plate clutch has a friction plate gripped between the flywheel and the pressure plate. The rubbing rings run from 80 mm to 120 mm radius; the springs give 3.2 kN; μ = 0.30; the engine turns at 2400 rev/min. (a) How many pairs of faces rub, and what force does each carry? (b) Find the torque the clutch can carry and the power at 2400 rev/min, run in (uniform wear) and new (uniform pressure). (c) The engine asks for 250 N·m. Does the clutch hold? What spring force would it need?
1. Engine side: flywheel and pressure plate, n₁ = 2; gearbox side: one plate, n₂ = 1. n_p = 2 + 1 − 1 = **2 pairs**, each with the full **3200 N**.
2. Friction radius (Pivot and collar bearings): uniform wear (120 + 80)/2 = 100.0 mm; uniform pressure (2/3)(120³ − 80³)/(120² − 80²) = 101.33 mm.
3. Capacity M = n_p μ W R_f: uniform wear 2 × 0.30 × 3200 × 0.100 = **192.0 N·m**; uniform pressure 2 × 0.30 × 3200 × 0.10133 = **194.6 N·m**. Greatest pressure run in: 3200/(2π × 0.08 × 0.04) = **0.159 MPa** at the inner edge (0.106 MPa at the outer); new: **0.127 MPa** everywhere.
4. ω = 2π × 2400/60 = 251.3 rad/s. Power at capacity: **48.25 kW** (uniform wear), **48.90 kW** (uniform pressure). The capacity is the same at any speed; the power grows with speed.
5. 250 N·m is more than 192.0 N·m: the run-in clutch **slips** (and so would a new one, 194.6 N·m). To hold 250 N·m run in: W = 250/(2 × 0.30 × 0.100) = **4167 N**.
(ch:L110 to L113; f04:L6 to L11.)

**F04-P002 (worked; M4, M3).** Size a single-plate clutch (two pairs) for 120 N·m with μ = 0.30. The pressure may not exceed 0.1 MPa (run in, uniform wear), and the outer radius is to be 1.5 times the inner. (a) Find the radii and the spring force. (b) With the radii rounded to 80 mm and 120 mm and the spring set at the pressure limit, what can it carry, and does it hold 120 N·m?
1. Run in, the pressure is greatest at the inner edge: W = 2π p_max r_i (r_o − r_i), so M = n_p μ π p_max r_i (r_o² − r_i²) = n_p μ π p_max (1.5² − 1) r_i³.
2. r_i³ = 120 / (2 × 0.30 × π × 100 000 × 1.25): **r_i = 79.9 mm**, **r_o = 119.8 mm**; W = 2π × 100 000 × 0.07986 × 0.03993 = **2004 N**.
3. Rounded to 80 and 120 mm: W = 2π × 100 000 × 0.08 × 0.04 = **2011 N**; capacity 2 × 0.30 × 2010.6 × 0.100 = **120.6 N·m**, more than 120 N·m: it **holds**.
(ch:L115 to L117; f04:L49 to L57.)

**F04-P003 (worked; M6, M7).** An engine's flywheel side (0.5 kg·m², 150 rad/s) is joined by a clutch carrying 120 N·m to a gearbox side at rest (1.5 kg·m²). (a) With no other torque, when and at what speed do they meet, and how much energy becomes heat? (b) If the engine holds 150 rad/s instead, how long does the clutch slip, and where does the engine's work go?
1. Angular momentum is kept: ω_c = (0.5 × 150 + 1.5 × 0)/(0.5 + 1.5) = **37.5 rad/s**.
2. The gearbox side speeds up at 120/1.5 = 80 rad/s²: it reaches 37.5 rad/s after **0.469 s**.
3. Kinetic energy before ½ × 0.5 × 150² = 5625 J; after ½ × 2.0 × 37.5² = 1406 J. Heat **4219 J**, **75.0 %** of the starting energy.
4. Held: the gearbox side must reach 150 rad/s at 80 rad/s²: **1.875 s**. The engine puts in 120 × 150 × 1.875 = **33 750 J**; the load gains ½ × 1.5 × 150² = **16 875 J**; the other **16 875 J** becomes heat: half the work put in.
(ch:L126 to L129; f04:L59 to L63.)

**F04-P004 (practice; M1, M2, M3).** A motorcycle clutch has three discs on the engine side and two on the gearbox side, taking turns. The rings run from 60 mm to 90 mm radius; μ = 0.10; the spring gives 1.5 kN. (a) How many pairs rub? Find the torque it can carry run in and new, and the greatest pressure run in. (b) What spring force would let it carry 60 N·m run in, and what is the greatest pressure then? (c) With the 1.5 kN spring again, run in, at 3000 rev/min with 40 N·m asked: does it hold, and what power does it pass?
Hints: (1) "Pairs = n₁ + n₂ − 1, and each pair carries the whole spring force." (2) "M = n_p μ W R_f; the spring force for a wanted torque is W = M / (n_p μ R_f)."
Solution: **4 pairs**. Uniform wear **45.00 N·m**, inner-edge pressure **0.133 MPa**; uniform pressure **45.60 N·m**. For 60 N·m: **2000 N**, inner-edge pressure **0.177 MPa**. (c) 40 N·m is less than 45.00 N·m: it **holds**, and passes 40 × 314.16 = **12.57 kW** (ch:L118 to L120; f04:L65 to L70, L294 to L300).

**F04-P005 (practice; M5).** A cone clutch has a half-angle of 12.5°, a mean radius of 100 mm and a face 50 mm wide along the cone. It is held engaged by a force of 600 N along the shaft; μ = 0.25. Find the end radii, the normal force on the face, and the torque it can carry run in and new. Compare with a flat pair with the same force and mean radius.
Hints: (1) "The face rises (b/2) sin β on each side of the mean radius." (2) "The cone presses with W / sin β; divide a flat pair's torque by sin β."
Solution: radii **94.59 mm** and **105.41 mm**; normal force **2772 N**; uniform wear **69.30 N·m**; uniform pressure **69.37 N·m**; a flat pair, uniform wear, **15.00 N·m**; gain **4.62**. The half-angle (12.5°) is smaller than the friction angle (14.0°): whether it lets go by itself is not worked out here (ch:L121 to L125; f04:L72 to L78).

**F04-P006 (practice; M6, M7).** A 0.8 kg·m² rotor at 120 rad/s is joined to a 2.4 kg·m² rotor at 30 rad/s turning the same way, by a clutch carrying 90 N·m. (a) With no other torque, find the common speed, the slip time and the heat. (b) If the first rotor is held at 120 rad/s by its engine, find the slip time, the engine's work, the energy given to the second rotor and the heat.
Hints: (1) "Angular momentum before = angular momentum after; heat = kinetic energy lost." (2) "Held: only the second rotor speeds up, at M/I₂."
Solution: (a) **52.5 rad/s**, **0.600 s**, kinetic energy 6840 J to 4410 J, heat **2430 J**. (b) **2.400 s**; engine **25 920 J**; second rotor **16 200 J**; heat **9720 J** (ch:L130, L131; f04:L80 to L84).

**F04-P007 (worked, new; M5, M3).** A small cone clutch has its face from 70 mm to 90 mm radius at a half-angle of 15°; it is held engaged by a force of 400 N along the shaft; μ = 0.30; 1500 rev/min. (a) Find the normal force on the face, the torque it can carry run in and new, and the most power it can pass run in. (b) The drive asks for 40 N·m. Does it hold? What force along the shaft would it need (run in)? (c) How much would a flat pair of the same rings carry?
1. Normal force N = W / sin 15° = 400/0.25882 = **1545 N**, 3.86 times the push.
2. Friction radius: uniform wear 80.0 mm; uniform pressure 80.417 mm. Capacity μ W R_f / sin β: uniform wear 0.30 × 400 × 0.080 / 0.25882 = **37.09 N·m**; uniform pressure **37.28 N·m**. At 1500 rev/min (157.1 rad/s): **5.83 kW** (uniform wear).
3. 40 N·m is more than 37.09 N·m: it **slips** (new it would slip too). Force needed along the shaft, run in: 40 × 0.25882 / (0.30 × 0.080) = **431.4 N**.
4. A flat pair, uniform wear: 0.30 × 400 × 0.080 = **9.60 N·m**: the cone carries 3.86 times as much with the same force along the shaft. Its half-angle, 15°, is smaller than the friction angle, 16.7°: whether it lets go by itself is not worked out here (FF-14).
(f04:L86 to L96.)

**F04-P008 (practice, new; M4).** Size a single-plate clutch (two pairs) for 300 N·m with μ = 0.35, a greatest pressure of 0.15 MPa (run in), and an outer radius 1.4 times the inner. Find the radii and the spring force.
Hints: (1) "M = n_p μ π p_max (k² − 1) r_i³ with k = r_o / r_i." (2) "Then W = 2π p_max r_i (r_o − r_i)."
Solution: **r_i = 98.2 mm**, **r_o = 137.5 mm**, **W = 3636 N** (f04:L98, L99).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, and a third for LO2 (P109, sizing within a pressure limit), not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; rotation of parameter sets is left to faculty, FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f04_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F04-P101 | LO1 | "A clutch pack has five discs on the engine shaft and four on the gearbox shaft, taking turns. The spring pushes with 2 kN. How many pairs of faces rub, and what force presses each pair?" | 8 pairs; 2000 N each (f04:L103) | (1) "Pairs = n₁ + n₂ − 1." (2) "Take one disc on its own: what pushes on its two sides?" | If 9: "Count the places where faces of the two shafts touch, not the discs." If 250 N: "The force is not shared. Each disc passes the whole push on to the next, so every pair carries 2 kN." (f04:L103) |
| F04-P102 | LO1 | "Two discs on each shaft take turns in a pack. The spring gives 1.5 kN, μ = 0.25 and the friction radius is 60 mm. How many pairs rub, and what torque can the clutch carry?" | 3 pairs; 67.50 N·m (f04:L105) | (1) "n₁ = n₂ = 2." (2) "M = n_p μ W R_f." | If 4 pairs or 90.00 N·m: "Two and two make three meeting places, not four." If 22.50 N·m: "Each pair carries the whole spring force, so multiply by the number of pairs." (f04:L105) |
| F04-P103 | LO2 | "A run-in single-plate clutch has rings from 100 mm to 150 mm radius, 4 kN of spring force and μ = 0.28. The engine gives 250 N·m at 3000 rev/min. Can the clutch carry it? What power does it pass?" | 280.0 N·m (uniform wear), so it holds; 78.54 kW (f04:L107 to L109) | (1) "Run in: uniform wear, friction radius (r_o + r_i)/2; two pairs." (2) "While it holds it passes the engine's torque: P = M_d ω." | If "it slips" with 140.0 N·m: "A single plate has two pairs of faces." (f04:L113) If 87.96 kW: "That is the most it could pass. It passes what the engine gives, 250 N·m." If 750 kW: "Change rev/min to rad/s with 2π/60 before multiplying." |
| F04-P104 | LO2 | "A new single-plate clutch has rings from 90 mm to 140 mm radius and μ = 0.32. What spring force lets it carry 300 N·m?" | 4013 N (uniform pressure) (f04:L119) | (1) "New faces: uniform pressure friction radius." (2) "W = M / (n_p μ R_f), with two pairs." | If 4076 N: "That is for run-in faces (uniform wear). New faces press evenly: use uniform pressure." If 8026 N: "A single plate has two pairs of faces." (f04:L121) |
| F04-P105 | LO3 | "A new cone clutch has its face from 110 mm to 130 mm radius at a half-angle of 20°. It is held engaged by a force of 500 N along the shaft; μ = 0.30. Find the normal force on the face and the torque it can carry." | 1462 N; 52.75 N·m (uniform pressure) (f04:L124, L126) | (1) "Normal force = W / sin β." (2) "Torque = μ W R_f / sin β, with the uniform-pressure friction radius." | If 18.04 N·m: "That is a flat pair. The cone presses harder than its push: divide by sin β." If 6.17 N·m: "Divide by sin β, do not multiply." If 19.20 N·m: "Use sin β, the angle from the shaft, not cos β." (f04:L128) |
| F04-P106 | LO3 | "A cone clutch of half-angle 18° is held engaged by a force of 300 N along the shaft. A flat single pair with the same rings and μ is to carry the same torque. What force along the shaft does it need, and why does the cone need less?" | 971 N; because the cone presses its faces with W / sin β, 3.24 times the force along the shaft (f04:L130) | (1) "The cone's torque is a flat pair's divided by sin β." (2) "So the flat pair needs W / sin β." | If 92.7 N: "The flat pair needs more force, not less: divide by sin β." If "it has a larger rubbing area": "The area does not set the torque; the wedge raises the normal force." If "it has two pairs of rubbing faces": "A cone clutch has one pair." (f04:L130) |
| F04-P107 | LO4 | "A 0.4 kg·m² rotor at 200 rad/s is joined to a 1.2 kg·m² rotor at 40 rad/s, turning the same way, by a clutch carrying 100 N·m, with no other torque. Find the common speed, the slip time and the heat." | 80.0 rad/s; 0.480 s; 3840 J (f04:L132 to L134) | (1) "Angular momentum: (I₁ω₁ + I₂ω₂)/(I₁ + I₂)." (2) "Heat = kinetic energy before − after." | If 120 rad/s: "The common speed is not the mean of the speeds; it is weighted by the inertias." If 6720 J: "The faster rotor's lost energy partly goes to the slower one; the heat is the total kinetic energy lost." (f04:L135) |
| F04-P108 | LO4 | "An engine holds its side at 150 rad/s while a clutch carrying 150 N·m speeds up a 2 kg·m² load from rest. Nothing else resists the load. How long does it slip, how much work does the engine do, and how much becomes heat?" | 2.000 s; 45 000 J; 22 500 J (f04:L137, L138) | (1) "Only the load speeds up, at M / I₂." (2) "Engine work = M ω₁ t; heat = work − energy the load gains." | If 0 J: "The engine keeps its speed, but the faces still slide for 2 s: half its work becomes heat." If 45 000 J for the heat: "Half of it goes into the load's motion." (f04:L139) |
| F04-P109 | LO2 | "Size a single-plate clutch (two pairs) for 200 N·m with μ = 0.30. The faces are run in (uniform wear), the pressure may not exceed 0.12 MPa, and the outer radius is to be 1.6 times the inner. Find the two radii and the spring force." | r_i 82.8 mm; r_o 132.4 mm; W 3098 N (f04:L309 to L312) | (1) "Run in, the pressure is highest at the inner edge. Write the torque with p_max and r_o = 1.6 r_i." (2) "M = n_p μ π p_max (k² − 1) r_i³, then W = 2π p_max r_i (r_o − r_i)." | One pair of faces: 104.3 mm, 166.8 mm, 4918 N; k − 1 for k² − 1: 113.8 mm, 182.1 mm; even pressure: 4028 N (f04:L312) |

After P104 the short solution adds that the faces will run in: the same spring then carries 295.3 N·m under uniform wear, below the 300 N·m asked (f04:L313).

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FF-15:

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| torque | 0.005 N·m | 0.01 | 280 N·m; 52.8 N·m | 140.0 (P103); 18.04 (P105) |
| torque where the two assumptions nearly agree (P105; P007) | 0.005 N·m | 0.001 | 52.75 N·m; 52.8 N·m | 52.63 (P105, uniform wear); 37.28 for 37.09 |
| torque in P005 (a narrow ring) | 0.005 N·m | 0.0005 | 69.37 N·m | 69.30 for 69.37, and the reverse |
| force | 0.05 N | 0.01 | 4013 N, 4010 N | 4076 for 4013 (P104, 1.6 % off); 333.3 (P101) |
| power | 0.5 W (0.0005 kW) | 0.01 | 78.5 kW | 87.96 kW for 78.54 (P103) |
| pressure | 0.0005 MPa | 0.005 | 0.159 MPa | — |
| size (mm) | 0.05 mm | 0.002 | 98.2 mm | — |
| ratio (cone gain) | 0.005 | 0.005 | 4.62 | — |
| share of the starting energy | 0.05 point | 0.005 | 75.0 % | — |
| angular speed | 0.05 rad/s | 0.002 | 80 rad/s | 120 (P107) |
| time | 0.0005 s | 0.005 | 0.48 s | — |
| energy | 0.5 J | 0.01 | 3840 J; 22 500 J | 6720 (P107); 0 and 45 000 for the heat (P108) |
| counts (pairs) | exact whole number | — | 6 | 7 (P101) |

A state ("Holds", "On the point of slipping", "Slips"), an assumption ("Uniform wear", "Uniform pressure") or a reason (P106) is marked separately from any number; a reason is a choice among given sentences. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1. Where the two pressure assumptions nearly agree the torque tolerance is tighter, so that the value of the other assumption is rejected (5.5-F12).

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.4 heading 9, draft): "A clutch carries n_p × μ × W × the friction radius. While it slips, the missing energy is heat."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Pairs | n_p = n₁ + n₂ − 1 | discs taking turns; single plate n_p = 2 |
| Force on each pair | W, the whole spring force | discs free to slide on their shafts |
| Capacity | M = n_p μ W R_f | flat faces; R_f from Pivot and collar bearings: uniform wear (run in) (r_o + r_i)/2; uniform pressure (new) (2/3)(r_o³ − r_i³)/(r_o² − r_i²) |
| State | holds if M_demand < M; on the point of slipping if equal; slips if more | clutch engaged |
| Spring force for a torque | W = M / (n_p μ R_f) | — |
| Pressure, run in | p = W / (2π r (r_o − r_i)) | uniform wear: p × r the same everywhere |
| Pressure, new | p = W / (π (r_o² − r_i²)) | uniform pressure |
| Power passed | P = M_d ω, ω = 2π n/60; the most it can pass at that speed is M ω | while it holds |
| Sizing | M = n_p μ π p_max r_i (r_o² − r_i²) | uniform wear; p_max at the inner edge |
| Cone | M = μ W R_f / sin β; normal force W / sin β | engaged cone; one pair |
| Slip, both free | ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂); t = I₁I₂(ω₁ − ω₂)/((I₁ + I₂)M); heat ½ (I₁I₂/(I₁ + I₂))(ω₁ − ω₂)² | no other torque |
| Slip, engine held | t = I₂(ω₁ − ω₂)/M; heat ½ I₂(ω₁ − ω₂)² | engine keeps ω₁; nothing else resists the load; from rest the heat equals the energy the load gains |

- **Limitations** (FE2, FE3): the two pressure laws are ideal; one μ at every speed, at rest and slipping; the cone already engaged, its push-in force and release not worked out; a constant friction torque while slipping; nothing about temperature, wear or lining life. The coefficients are teaching values.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Glossary** (master L1, U8): plain word first, engineering word and unit, in `F04-summary.glossary`.
- **Next topic:** Belt geometry and speed ratio (F05), linked by title with its true status (not labelled available). Back link: Pivot and collar bearings.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the clutch in section through the axis (A001, A002), or the two speed lines and the energy bar beside a small section (A003); instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip (state badge; both capacities with their names) right. Mobile: stage, instruction, sentence, observation, controls, More. Advanced (More): numbers, equations, tables, the held-engine case, scrubber |
| Parameter schema | No numeric input in the Experiment. A001: Add plate and Remove plate move through the six packs of 2.3 (one step each), Pedal toggles `engaged`; A002: β by steps; A003: Play and the held-engine choice in More; each commit is one case; hidden effective values (W, μ, radii, demand, inertias, speeds, slip torque) are listed in More and exported |
| Diagram | Section through the axis: the discs of the two shafts in the input token and the output token, each rubbing pair numbered, the springs, the thrust face; force arrows of FA2 at one fixed scale; the cone with β marked; all positions and lengths from model outputs only; the renderer computes nothing (master U7, A3). Text alternative from the model, for example: "Single-plate clutch: two pairs of rubbing faces, each pressed with 3200 N. Run in (uniform wear) it can carry 192.0 N·m. The engine asks for 250 N·m: it slips." |
| Visualization policy (U7) | `2d-only`: a section through the axis shows the faces, the force path and the cone angle; the slip is two speed lines against time (plan 6.4 heading 10). A 3D view would hide the pairs behind each other. No 3D dependency or asset |
| Plot | A003: speeds of both sides (rad/s) against time (s) from 0 to 1.5 t_s, the meeting point marked; an energy bar (J) split into "still moving" and "heat", and with the engine held "engine's work", "load gained", "heat"; from model queries; table alternative with the same points |
| Playback | Model time and screen time are distinct (U4). Play runs the view in 3 s of screen time, "Slowed down" shown; it stops at 1.5 t_s with the locked sentence. Section change, hidden tab or unmount pauses (U4). Reduced motion: no transitions; Play jumps to the meeting point and then to the end |
| Construction | Not applicable: no graphical construction method is taught in F04 (L3) |
| Compare, feedback, saved observation | A001's table in More compares the packs with the changed count named (U5); both assumptions side by side (FP2). The learner may save an observation with the run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F04"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-axial-v1"; `parametersSI` (every key of 2.2 present for the run, including hidden effective values and the slip case); `solverConfig` `{ "modelF03": "0.1.0" }`; `assumptions` (the list of 2.1 row Assumptions, both pressure laws named, the leading-assumption rule, "state band 1e-12 of the capacity", "query interval 0 to 1.5 t_s"); `upstream` (F03 model identity and version used, once approved); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5 under both assumptions, each a Numeric with its status and, where not valid, its reason; omitted quantities absent, not zero); `sampling` (coordinate "t", unit "s", start 0, end 1.5 t_s, intervals 100, endpoints included, step; absent without a slip case); `cursor` (t and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`. A `size` result is exported as its own record with its inputs and outputs.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,clutch,discs_driving_side,discs_driven_side,pairs,spring_force_N,mu,inner_radius_m,outer_radius_m,half_angle_rad,face_condition,engaged,demanded_torque_N_m,speed_rev_per_min,capacity_uniform_wear_N_m,capacity_uniform_pressure_N_m,clutch_state,clutch_state_other_assumption,spring_force_for_demand_N,power_at_capacity_W,normal_force_per_pair_N,status,reason`. (2) The slip run at the export grid plus the cursor row and the meeting row marked in `row`: `row,t_s,speed_driving_rad_per_s,speed_driven_rad_per_s,slip_speed_rad_per_s,heat_so_far_J,work_by_engine_so_far_J,state,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs, the clutch in section (or the speed lines at the cursor), the learner's observation, results under both assumptions side by side, the state, assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f04 output; the chapter output prints two to six decimals and is cited where it holds the number (finding 5.5-F2). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ n_p μ W r_o for torques (N·m), 1 × 10⁻⁹ W for forces (N), 1 × 10⁻¹² m for radii, 1 × 10⁻⁹ W/r_o² for pressures (Pa), 1 × 10⁻⁹ times the starting kinetic energy (or the engine's work) for energies (J), 1 × 10⁻¹² s for times, 1 × 10⁻⁹ ω₁ for speeds, 1 × 10⁻⁹ n_p μ W r_o ω for powers (W), 1 × 10⁻¹² for angles (rad) and for pure numbers; counts, states, statuses and codes must match exactly. `draft/fixtures.json` carries `atol` and `rtol` on every numeric expected entry, evaluated for its case. Inputs are SI. "uw" is uniform wear and "up" uniform pressure. Unless stated: `plate`, `faceCondition` `run-in`, `engaged` true, no demand, no speed, no slip case.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F04-F0 | Starter hand-check: n₁ = 2, n₂ = 1, W = 1000, μ = 0.3, r_i = 0.04, r_o = 0.06 (uniform-wear friction radius 0.05) | pairs 2; capacity uw 30 | ch:L132, L133; f04:L142, L143 | Starter check kept; executed 22 December 2026, correct |
| F04-F1 | Preset: n₁ = 2, n₂ = 1, W = 3200, μ = 0.3, r_i = 0.08, r_o = 0.12, M_d = 250, n = 2400 rev/min | pairs 2; force per pair 3200; R_f uw 0.1, up 0.101333333333333; capacity uw 192, up 194.56; inner pressure uw 159154.943091895, outer uw 106103.295394597, up 127323.954473516; state `engaged-slipping`, other `engaged-slipping`; spring force for demand uw 4166.66666666667, up 4111.84210526316; power at capacity uw 48254.8631591392, up 48898.2613345944; power transmitted absent | ch:L110 to L112; f04:L6 to L11 | Ordinary nominal case; slipping |
| F04-F2 | Preset, n₁ = n₂ = 1 | pairs 1; capacity uw 96, up 97.28 | ch:L113; f04:L12 to L15 | One pair |
| F04-F3 | Preset, W = 6400 | capacity uw 384, up 389.12 | ch:L113; f04:L16 to L19 | Scaling with W |
| F04-F4 | F1 with `faceCondition` `new` | leading uniform pressure: capacity 194.56, state `engaged-slipping`; outputs otherwise as F1 | f04:L20 to L25 | Leading assumption |
| F04-F5 | F1 with `engaged` false | capacity 0 both; state `disengaged` | f04:L35 | Disengaged |
| F04-F6 | A001: preset with (n₁, n₂) = (1,1), (2,1), (2,2), (3,2), (3,3), (4,3), M_d = 250 | pairs 1 to 6; capacity uw 96, 192, 288, 384, 480, 576; up 97.28, 194.56, 291.84, 389.12, 486.4, 583.68; states slipping, slipping, then `engaged-no-slip` | f04:L28 to L34 | Activity A001 |
| F04-F7 | F1 with M_d = 192, 192 − 1e−6, 192 + 1e−6 | `on-the-point-of-slipping`; `engaged-no-slip`; `engaged-slipping` | f04:L144 to L147 | State boundary, both sides |
| F04-F8 | F1 with M_d = 0 | `engaged-no-slip` | f04:L149 | Zero demand |
| F04-F9 | A002: `cone`, n₁ = n₂ = 1, W = 3200, μ = 0.3, r_i = 0.08, r_o = 0.12, β = 90°, 60°, 45°, 30°, 20°, 12.5°, 10° | normal force 3200, 3695.04172281361, 4525.4833995939, 6400, 9356.17408052188, 14784.724209105, 18428.0655460596; capacity uw 96, 110.851251684408, 135.764501987817, 192, 280.685222415656, 443.541726273149, 552.841966381789; φ = 16.6992442339936° | f04:L36 to L43 | Activity A002; cone limit β = 90° equals the flat pair |
| F04-F10 | P002 (b): n₁ = 2, n₂ = 1, W = 2010.61929829747, μ = 0.3, r_i = 0.08, r_o = 0.12, M_d = 120 | capacity uw 120.637157897848, up 122.245653336486; inner pressure uw 100000; state `engaged-no-slip`; spring force for demand uw 2000 | ch:L117; f04:L51 to L57 | Worked case; holds |
| F04-F11 | P005: `cone`, W = 600, μ = 0.25, β = 12.5°, r_i = 0.0945890096515474, r_o = 0.105410990348453 | normal force 2772.13578920718; gain 4.6202263153453; capacity uw 69.3033947301795, up 69.3710321095351; inner pressure uw 93287.6061182139, outer 83710.2682207655; φ = 14.0362434679265° (β smaller) | ch:L121 to L125; f04:L72 to L78 | Practice cone |
| F04-F12 | Slip case A003 / P003: preset faces with W = 2000, `slipTorque` `capacity` (120 N·m), I₁ = 0.5, ω₁ = 150, I₂ = 1.5, ω₂ = 0, `free`; queries t = 0, 0.1, 0.25, 0.46875, 0.6, 0.703125 | ω_c 37.5; t_s 0.46875; KE 5625 → 1406.25; heat 4218.75 (0.75); queries: driving 150, 126, 90, 37.5, 37.5, 37.5; driven 0, 8, 20, 37.5, 37.5, 37.5; heat 0, 1608, 3300, 4218.75, 4218.75, 4218.75; states slipping until t_s, `engaged-no-slip` from t_s | ch:L126 to L128; f04:L59 to L61, L161 to L166, L256 | Activity A003; worked slip |
| F04-F13 | P007: `cone`, W = 400, μ = 0.3, β = 15°, r_i = 0.07, r_o = 0.09, M_d = 40, n = 1500 rev/min | normal force 1545.48132206251; capacity uw 37.0915517295002, up 37.284736894758; state `engaged-slipping` (both); spring force for demand uw 431.365075170868, up 429.13002296791; power at capacity uw 5826.32732118218 | f04:L86 to L92 | Worked cone; slipping |
| F04-F14 | P007 as a plate (n₁ = n₂ = 1, no β) | capacity uw 9.6, up 9.65 | f04:L93 to L96 | Cone gain |
| F04-F15 | `size`: M = 120, n_p = 2, μ = 0.3, p_max = 1e5, k = 1.5 | r_i 0.0798589084931016; r_o 0.119788362739652; W 2003.53351954242; capacity 120 | ch:L115, L116; f04:L49, L50 | Sizing |
| F04-F16 | `size`: M = 300, n_p = 2, μ = 0.35, p_max = 1.5e5, k = 1.4 | r_i 0.098213295381342; r_o 0.137498613533879; W 3636.400303606 | f04:L98, L99 | Practice sizing |
| F04-F17 | P003 held: as F12 with `held` | t_s 1.875; work by engine 33750; energy to driven 16875; heat 16875; queries t = 1, 1.875, 2.8125: driven 80, 150, 150; heat 13200, 16875, 16875 | ch:L129; f04:L62, L63, L168 to L171 | Held engine |
| F04-F18 | P006 (given M_s; clutch fields: the preset): I₁ = 0.8, ω₁ = 120, I₂ = 2.4, ω₂ = 30, M_s = 90; `free` and `held` | free: ω_c 52.5; t_s 0.6; KE 6840 → 4410; heat 2430; held: t_s 2.4; work 25920; to driven 16200; heat 9720 | ch:L130, L131; f04:L80 to L84 | Practice slip |
| F04-F19 | P107: I₁ = 0.4, ω₁ = 200, I₂ = 1.2, ω₂ = 40, M_s = 100 | ω_c 80; t_s 0.48; KE 8960 → 5120; heat 3840 | f04:L131 to L135 | Assessment answer |
| F04-F20 | P108: I₁ = 1, ω₁ = 150, I₂ = 2, ω₂ = 0, M_s = 150, `held` | t_s 2; work 45000; to driven 22500; heat 22500 | f04:L136 to L139 | Assessment answer |
| F04-F21 | P101: n₁ = 5, n₂ = 4, W = 2000, μ = 0.3, r_i = 0.05, r_o = 0.1 (the answers do not depend on μ or the radii) | pairs 8; force per pair 2000 | f04:L102, L103 | Assessment answer |
| F04-F22 | P102: n₁ = n₂ = 2, W = 1500, μ = 0.25, r_i = 0.05, r_o = 0.07 (uniform-wear friction radius 0.06) | pairs 3; capacity uw 67.5 | f04:L104, L105 | Assessment answer |
| F04-F23 | P103: n₁ = 2, n₂ = 1, W = 4000, μ = 0.28, r_i = 0.1, r_o = 0.15, M_d = 250, n = 3000 rev/min | capacity uw 280, up 283.733333333333; state `engaged-no-slip`; power transmitted 78539.8163397448; power at capacity uw 87964.5943005142 | f04:L106 to L113 | Assessment answer |
| F04-F24 | P104: n₁ = 2, n₂ = 1, W = 3000, μ = 0.32, r_i = 0.09, r_o = 0.14, M_d = 300, `new` | spring force for demand up 4012.87220843672, uw 4076.08695652174; state `engaged-slipping` at W = 3000 | f04:L114 to L121 | Assessment answer |
| F04-F25 | P105: `cone`, W = 500, μ = 0.3, β = 20°, r_i = 0.11, r_o = 0.13, `new` | normal force 1461.90220008154; capacity up 52.7503043862757, uw 52.6284792029356 | f04:L122 to L128 | Assessment answer |
| F04-F26 | P106: `cone`, β = 18°, W = 300, μ = 0.3, r_i = 0.07, r_o = 0.09 (the answers do not depend on μ or the radii); second case: the same rings as a flat pair (plate, n₁ = n₂ = 1, W = 300), with M_d = the cone's run-in capacity | gain 3.23606797749979; second case: spring force for demand uw 970.820393249937 | f04:L129, L130 | Assessment answer |
| F04-F27 | Smooth faces: F1 with μ = 0 | capacity 0; state `engaged-slipping`; spring force for demand `unsupported` `f04.no-friction` | f04:L148 | Zero friction |
| F04-F28 | Equal speeds: I₁ = 0.5, ω₁ = 100, I₂ = 1.5, ω₂ = 100, M_s = 120 | t_s 0; ω_c 100; heat 0 | f04:L155, L156 | No slip |
| F04-F29 | Solid discs: F1 with r_i = 0 | capacity uw 115.2, up 153.6; inner pressure uw `singular` (`f03.centre-pressure-unbounded`) | f04:L150 | F03's named state through F04 |
| F04-F30 | Properties over F1 to F29 | capacity ∝ n_p and W (f04:L153, L154); independent of speed; up ≥ uw; heat + kinetic energy after = kinetic energy before; momentum kept; held from rest: heat = energy to driven | f04:L152 to L158, L183, L184 | Property tests |
| F04-F31 | F1 with, one at a time: (n₁, n₂) = (3, 1); r_i = 0.12; r_i = 0.13 | `f04.pack-not-alternating`; `f04.zero-width`; `f04.radii-reversed` | by rule (2.2, 2.6) | Cross-field constraints |
| F04-F32 | `cone` with n₁ = 2; plate with `halfAngleRad`; `cone` without it; β = 5° | `f04.not-valid` (first three); `f04.out-of-range` | by rule (2.2) | Mode schema; cone domain |
| F04-F33 | F1 with, one at a time: W = 0; μ = −0.1; n₁ = 9 (with n₂ = 8); r_o = 0.6; M_d = −1; n = 20 001 rev/min; W = NaN; n₁ = 1.5; an extra key | `f04.force-not-positive`; `f04.mu-negative`; `f04.out-of-range` (four, with the field); `f04.not-valid` (three) | by rule (2.2, 2.6) | Single-field domains |
| F04-F34 | Slip with ω₂ = 160 > ω₁ = 150; slip with `slipTorque` `capacity` and μ = 0; F12 with `engaged` false; F12 query at t = −0.01 and t = 0.71; query of F1 (no slip case) | run `invalid-input` `f04.driven-faster`; in the other cases the run is valid and each slip output, or each queried output, is `unsupported`: `f04.never-locks`; `f04.time-out-of-range`; `f04.no-slip-case` | by rule (2.6, 2.8) | Slip domain; query domain |
| F04-F35 | P004: n₁ = 3, n₂ = 2, μ = 0.1, r_i = 0.06, r_o = 0.09; (W, M_d) = (1500, 60), (2000, 60), and (1500, 40) at 3000 rev/min | capacity uw 45, up 45.6; spring force for 60 N·m 2000; with W = 2000 `on-the-point-of-slipping`; at 40 N·m `engaged-no-slip`, power 12566.3706143592 W | f04:L65 to L70, L294 to L307 | Practice multi-plate |
| F04-F36 | `size`: M = 200, n_p = 2, μ = 0.3, p_max = 1.2e5, k = 1.6 | r_i 0.0827575597126416; r_o 0.132412095540227; W 3098.33031931569 | f04:L309, L310 | Assessment answer (P109) |

Coverage of the template's categories: ordinary source-style cases F10 to F26, F35, F36 (new numbers, no source); independently derived nominal F0, F1 to F4, F6, F9; limit and zero F5, F8, F27, F28, F29; invalid cross-field F31, F32, F34; invalid single-field F33; singular F29 (through F03); branch: none (2.6); event: none (the meeting time is closed form); infeasible: none; unsupported F27, F34; boundaries on both sides F7 (the point of slipping), F9 (β = 90° with the flat pair), F28 (equal speeds); symmetry and property F2, F3, F6, F30; energy and momentum F12, F17 to F20, F30 and 5.2; grid convergence: not applicable (no numerical method in the model), replaced by the route agreement of 5.2; exact and approximate agreement: not applicable.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, and again on 24 December 2026 with sections 9 and 10 appended, lines 1 to 238 unchanged; Windows 11, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f04_reference.py`, exit 0 in about 0.5 s, output byte-identical on a second run. Largest disagreement between routes, per quantity (f04:L173 to L185): capacity, closed form against the pack solved body by body with a face integral per pair, 8.2 × 10⁻¹⁵; number of pairs, n₁ + n₂ − 1 against the interfaces counted in the pack, 0; force at every interface and the thrust-face reaction, W against the pack's balance, 0; spring force for a demand, closed form against bisection on route B, 2.2 × 10⁻¹⁵; sizing radius, cube root against bisection, 7.1 × 10⁻¹⁶; slip time 2.6 × 10⁻¹², common speed 5.9 × 10⁻¹³, heat 2.6 × 10⁻¹² and the engine's work 2.8 × 10⁻¹², closed forms against time stepping with the heat summed step by step; heat, energy balance against ½ (I₁I₂/(I₁ + I₂))(ω₁ − ω₂)², 0; momentum before and after, 0. Section 8 of f04 output confirms that 50 of 50 cited chapter values print the same digits as this script (f04:L187 to L238); section 9 that 6 of 6 single-pair torques agree with F03's printed contract (f04:L240 to L247); section 10 holds the intermediate steps and slip values the manuscript quotes (f04:L249 to L290). Audit repair, 24 December 2026: lines 102, 103, 129 and 130 now hold the new data of P101 and P106, and section 11 was appended (f04:L292 to L317); every other line keeps its number and content, the output rerun is byte-identical, and the added cases agree between routes to 2.0 × 10⁻¹⁵. `reference/make_fixtures.py` writes `draft/fixtures.json` from the script. The powers are single-method quantities (a torque times a speed).

**Executed for runtime wave 2 stage A** (24 December 2026, `py -3.11 -B`): `reference/f04_reference.py` and `reference/make_fixtures.py`, each byte-identical on a second run. Section 12 was appended to the reference output (the earlier lines unchanged, "end of output" moved to the end). The `fixtures` array of `draft/fixtures.json` is unchanged; a `lesson` block of 83 values was added beside it.

**Property tests** (written in `tests/model.test.ts` in runtime wave 1 and run locally on 24 December 2026; not a qualification): capacity ∝ n_p, ∝ W and ∝ μ, independent of speed; uniform pressure ≥ uniform wear; the cone's capacity equals the flat pair's divided by sin β and tends to it as β → 90°; the state is `engaged-no-slip` below the capacity, `engaged-slipping` above, and the point of slipping exactly at it; the spring force for a demand, put back in, gives the demand as capacity; the sized clutch carries its target with the inner-edge pressure at the limit; heat + kinetic energy after = kinetic energy before; momentum is kept with both rotors free; with the engine held from rest, heat = energy to the load = half the work; the slip speed is never negative and falls linearly to 0 at t_s; F04's single-pair torque equals F03's torque for the same ring and load.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; every capacity in a sentence carries its assumption's name (FP2); every state is named in words; no sentence claims a temperature, a wear life, or that a cone lets go or stays in (FE3, FF-14).

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 counts, spring arrow without a number); A001 Add and Remove plate through all six packs, Pedal down and up; A002 every half-angle step; A003 Play to the end, and the held-engine case in More; keyboard-only route; mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2 | A001 | P001; P004 | P101, P102 | F0, F1, F2, F3, F6, F10, F21, F22, F33, F35 |
| LO2 | C3, C4, C5 | A001 | P001, P002; P004, P008 | P103, P104, P109 | F1 to F5, F7, F8, F10, F15, F16, F23, F24, F27 to F31, F35, F36 |
| LO3 | C6 | A002 | P007; P005 | P105, P106 | F9, F11, F13, F14, F25, F26, F32 |
| LO4 | C7 | A003 | P003; P006 | P107, P108 | F12, F17 to F20, F28, F34 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference script, and the upstream drafts F01 and F03. None of them is edited here; each is for its owner's next draft or for faculty.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1 to W3 and P1 to P3; master L4 reserves `<topicId>-Pnnn` for problems, so "F04-P1" and "F04-P001" could be read as one ID | plan 6.4 heading 8; master L4 | F04-P001 to F04-P008 and F04-P101 to F04-P108, with a mapping (3.4) |
| 5.5-F2 | The chapter output prints two to six decimals, too few for a 1e−9 relative fixture tolerance | plan appendix B | `reference/f04_reference.py` prints full precision and checks 50 cited chapter values at their printed digits (f04:L187 to L238) |
| 5.5-F3 | The plan names no clutch states. The brief for this file and FR3 ask for named states with their boundary; the plan's A001 observation gives a capacity but never compares it with a demand. With two assumptions, a demand between the two capacities holds under one and slips under the other | plan 6.4 headings 5, 7; FR3 | Four named states with the boundary M_d = M_c (2.4, 2.6); the state for the leading assumption, and the other's when it differs; A001 has a fixed 250 N·m demand `[New]`; fixtures F1, F6, F7 |
| 5.5-F4 | **Ownership of the cone factor:** the plan gives W / sin β to F04 (6.4 heading 5; FE2 row "Cone clutch torque with W / sin β (F04)"); F03's draft (F03 WD-1, F03 5.5-F4) takes it, because F03 includes conical pivots | plan 6.4 heading 5, FE2; F03 2.7 item 3, WD-1 | F04 consumes the factor from F03 (2.7) and owns only the clutch composition; if F03's WD-1 is reversed, F04 owns the factor (WD-1 here). The plan's assignment is the owner's to decide; F03 revision 0.3 records the same |
| 5.5-F5 | **Against F03 (draft 0.2), for its owner:** F03's `collars` input divides the load between collars. A clutch's pairs each carry the whole load; calling F03 with `collars` = n would give the right total torque but the wrong pressure on each pair, and a reader might take it as the clutch rule | F03 2.2 `collars`, 2.4 "Several collars" | F04 calls F03 with the full W for one pair (2.4). **Answered:** F03 revision 0.3 says in 2.7 that `collars` is for thrust bearings only, and its `onePair` has none |
| 5.5-F6 | The plan's A001 has handles "Add plate, Remove plate" but no pack sequence; adding one plate changes n₁ or n₂ by one, so from the single plate the packs run (2, 2), (3, 2), …, and removing one gives (1, 1) | plan 6.4 heading 7 | Six packs, one step each (2.3) |
| 5.5-F7 | The plan sizes only under uniform wear (W2, heading 5). For a new clutch the sizing under uniform pressure (W = p_max π (r_o² − r_i²)) is not given | plan 6.4 headings 5, 8 | `size` is uniform wear only; uniform-pressure sizing out of scope (1.2), for faculty (FF-6) |
| 5.5-F8 | A002 runs β down to 10°. With the preset μ 0.30 the friction angle is 16.7°, so 12.5° and 10° are below it, and P2's 12.5° is below its 14.0° (FF-14). A steeper cone than the friction angle is commonly said not to let go by itself `[Memory]`; the plan models neither engagement nor release (O-08) | plan 6.4 headings 7, 10; FF-14; O-08 | β and φ reported side by side with a neutral sentence (2.6); no claim either way; for faculty (FF-14) |
| 5.5-F9 | **Against F01 (draft 0.2), for its owner:** F01 lists F04 as a consumer of item 1 ("sliding friction during slip"). The clutch's holding capacity is a static limit (μs) and its slip torque a sliding one (μk); F01 separates them, the plan uses one μ | F01 2.7; plan 6.4 heading 5 | One μ (2.1); stated as a limitation (3.7). **Updated:** F01 revision 0.3 keeps μs and μk and now words the row "the three states and sliding friction while a clutch slips; one μ"; μs = μk = μ is a case its item 1 allows. Whether a holding capacity should use a separate μs stays for faculty (FF-1) |
| 5.5-F10 | The plan's W3 slip torque, 120 N·m, is not tied to any clutch of the topic | plan 6.4 heading 6 | It is the clutch of P002 (sized for 120 N·m, rounded to carry 120.6 N·m); said in A003 More; the slip torque can also be the clutch's capacity (`slipTorque` `capacity`, 2.2) |
| 5.5-F11 | The plan's slip results assume ω₁ > ω₂; it does not say what the model does when the driven side is faster, when the speeds are equal, or when the friction torque is zero | plan 6.4 heading 5 | `f04.driven-faster`, the equal-speed sentence, `f04.never-locks` (2.6; F28, F34) |
| 5.5-F12 | In P105 the slip "uniform wear instead of uniform pressure" gives 52.63 N·m against 52.75 N·m, inside the 1 % torque tolerance | f04:L125, L126 | **Tightened** (audit repair): 0.005 N·m + 0.1 % in P105, which rejects 52.63; still not a feedback line. For faculty (FF-15) |
| 5.5-F13 | FM4 gives no rounding for times, angular speeds in rad/s or the inertia | plan FM4 | Proposed here (2.5) as `[New]` |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F14 | Master L1 asks the Introduction for an estimated effort; none exists | — | No duration shown (1.1, 3.1); for the owner |
| 5.5-F15 | The fixed demand of A001 (250 N·m), the playback rate (the view in 3 s) and the force scales (2 kN, 5 kN) are unmeasured proposals | — | Kept as `[New]` |

Findings of revision 0.3 (reconciliation with the sibling specifications, and errors found while writing the manuscript):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F16 | F03 revision 0.3 offers F04 the pure entry `onePair` with contract fixture F33, because its `solve` stops at 10 000 rev/min and F04 allows 20 000 (F03 5.5-F19, WD-6) | — | **Adopted:** F04 consumes `onePair` (2.1, 2.4, 2.6, 2.7); f04 section 9 checks the six torques. No equation changes |
| 5.5-F17 | F03 revision 0.3 withdraws its claim on P = M ω (F03 5.5-F17); F07 5.5-F17 still cites the old claim and names F04's slip heat | — | **Adopted:** F04 does not claim P = M ω either; it owns the slip heat (2.7 item 6). F07's sentence is for F07's owner |
| 5.5-F18 | F01 revision 0.3 offers F04 no function and lists it as a concept edge in words (F01 5.5-F23) | — | **Adopted:** 2.7 |
| 5.5-F19 | N stood for the shaft speed and for the cone's normal force; plan FL1 keeps N for the normal force and n for rev/min (F03 5.5-F20 names F04). The plan's own 6.4 heading 5 uses n for the number of pairs | — | **Corrected:** speed n, pairs n_p, normal force N (WD-6). The script's output keeps its wording |
| 5.5-F20 | A003 drew the preset clutch (which carries 192.0 N·m) while its faces passed 120 N·m: a slipping clutch passes its capacity | — | **Corrected:** A003 is pushed with 2000 N, so the capacity is 120 N·m and `slipTorque` is `capacity`; every slip number is unchanged (WD-7). A given torque is kept for slip questions with no clutch; a disengaged clutch never locks (2.2, 2.6) |
| 5.5-F21 | Four substitutions in 3.4 did not give their printed results when worked with the rounded values shown (P001 101.3 mm gives 194.5; P002 0.0799 × 0.0399 gives 2003 N and 2011 N gives 120.7; P007 0.2588 gives 1546 N and 431.3 N), and the flat-pair torques of P005 and P007 had no assumption named (FP2) | — | **Corrected:** more digits carried; the assumption named. No answer changes |
| 5.5-F22 | D11 1.3 names "a clutch whose shoes fly out (F04 later in the catalogue)" as a transfer | — | **Not adopted:** the plan, `TOPICS.md` and this file give F04 plate and cone clutches only; the centrifugal clutch is out (FF-1). For D11's owner |
| 5.5-F23 | Small gaps: the "fixed thrust face" would rub on the end disc of a pack; the heat fraction was 0/0 with both rotors at rest; the export grid was undefined for t_s = 0 | — | **Corrected:** 2.1, 2.5, 2.8 |
| 5.5-F24 | Audit repair, 24 December 2026: (i) P101's answer (6 pairs) stood in A001's table of packs; (ii) P106 reused the 15° of worked problem P007; (iii) at 0.1 % the two assumptions of P005 (69.30 and 69.37 N·m) still accept each other; (iv) no assessment item asked for sizing; (v) master L1 asks for an estimated effort | — | (i) P101 is now 5 + 4 discs and the recall question 5 + 5; (ii) P106 is 18°; (iii) P005 uses 0.005 N·m + 0.05 %; (iv) P109 added; (v) not changed: master U2 says "do not invent duration" and none is approved (5.5-F14, owner) |

Findings of runtime wave 1 (24 December 2026), from writing `model.ts` and its tests. No fixture, reference script or expected value changed.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F25 | 2.2 named the `capacity` value of `slipTorque` but not the value that goes with a stated torque | 2.2; F18 to F20, F28 | `given`, as the fixtures use it, with `slipTorqueNm` present then only (2.2) |
| 5.5-F26 | No code for a snapshot the model does not take or a query time that is not finite; no order among the refusal codes; no code or order for `size`; silent on rounding at the end of the query view, on a query of a slip that never ends or of a failed run; `f04.no-demand` had no sentence | 2.5, 2.6, 2.8 | Stated in 2.6 and 2.8; `f04.unsupported-snapshot` added. The band of 2.4 is kept as written, so with μ = 0 a demand of 0 is on the point of slipping, and with a `capacity` slip torque of 0 equal speeds are `f04.never-locks`, not the equal-speed sentence |
| 5.5-F27 | 2.5 did not list the slip torque used, which the query and the screens need when it is the capacity; it did not say whether the kinetic energies and the heat fraction belong to the held case | 2.5 | `slipTorqueNm` added; the kinetic energies are given both ways, the heat fraction for free rotors only |
| 5.5-F28 | μ above 0 but minute overflows the spring force for a demand or the slip time | 2.2, 2.5 | `unsupported` with `f04.no-friction` or `f04.never-locks` |
| 5.5-F29 | The `size` ranges reach radii above 0.5 m or below 2 mm and spring forces outside 1 to 1 000 000 N, which `solve` then refuses | 2.2, 2.5 | `size` returns them as computed; whether to refuse or to say so is open for wave 2 and faculty |
| 5.5-F30 | 2.7 item 5 gives F04 the cone geometry from mean radius and face width, but no entry of the candidate API computes it; a screen would have to | 2.4 "Cone", 2.7 | `coneRadii` added (2.7); its refusals use `f04.not-valid` and `f04.out-of-range` |
| 5.5-F31 | Open for wave 2 (manifest and screens): 1.1 gives no duration; the model gives no sentences; the comparison of β with φ for the cone sentence is the screen's, from the two angles the model gives | 1.1, 2.6, 5.5-F14 | Manifest: `intermediate`, `estimatedMinutes` 1 as an unmeasured placeholder that must not be shown, `modelDependencies` F03 0.1.0 (the F01 edge is in words) (superseded by 5.5-F32) |
| 5.5-F32 | The manifest needs a positive whole number of minutes and master L1 asks the Introduction for an estimated effort; a placeholder of 1 would be printed as a figure | master L1, U2; 1.1 | **Coordinator's decision, 24 December 2026, provisional and for the owner:** `estimatedMinutes` is 45, the planning figure F07 and F08 use, unmeasured and marked `[New]`. It reverses, provisionally, the earlier "no estimate" position of this section and of the change log; master U2's "do not invent duration" concerns the approved duration of the title bar |

Findings of runtime wave 2 stage A (24 December 2026), from writing `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. No model equation, fixture or earlier expected value changed, and no number of the manuscript needed correction.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F33 | Presentation points this file leaves open: the order of the practice problems beside the worked ones; how a cone and its normal force are drawn in section; which end the push W acts on | 3.3, 3.4, 4 | **Provisional, for the owner:** practice in the order P004, P008, P006, P005, so that each follows the worked problem of the same method (P001, P002, P003, P007); the push acts on the wide end of the inner part and drives it toward the narrow end; the normal force is two dashed arrows of half the total each, labelled with the total, on a scale of 40 units for 5 kN |
| 5.5-F34 | Limits of the shared screens: a question card takes one hint; the lesson shape has no glossary or next and back links; the shared Overview lists the objective titles of `topic.ts` as "What you will learn"; the cards are headed "Worked example" and "Practice"; the shared advice takes the margin of the answer for every slip value | 3.2, 3.4, 3.5, 3.7 | The topic shows its two hints one at a time in the figure's place; `lesson.ts` exports a glossary and next and back links that no screen uses; the outcomes of 3.1 are the objective titles, not Overview paragraphs; the text says "Worked example 2". The shared screens are unchanged |
| 5.5-F35 | What the model does not give a screen: state sentences; the spring force at the pressure limit of given radii; an upper bound for the query time; a separate identity for a sizing record | 2.5, 2.6, 2.8, 4.1 | The sentences are the view's, from 2.6; with μ = 0 the sentence for smooth faces stands alone, since no spring force would help; the limit force is found by scaling the inner-edge pressure, which grows in step with W; the adapter takes any exact whole-number time and the model refuses past 1.5 slip times; the sizing record is `f04-friction-clutch-sizing`, apart from the clutch case |

Findings of the lesson screens (stage B, 27 December 2026) and of the repairs after the audit of 28 December 2026. All choices are provisional, for the owner.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F36 | The Overview answered its own guess: the fourth objective ended "the energy turned to heat"; the manuscript's note under the guess stated the answer | 1.2, 3.1 | The objective now ends "the energy that does not reach the load"; the manuscript carries the neutral note the screen prints; a test allows "heat" on the Overview only inside the choices of the guess. The scope line still says "Nothing here says how hot a clutch gets", which an alert reader could take as a hint |
| 5.5-F37 | Not built: saving a run or an observation; export (JSON, CSV), the run's print record and import (4, 4.1); the glossary and the next and back links of 3.7; the question navigator of 3.5 (all nine questions show on one page) | 3.3, 3.5, 3.7, 4, 4.1 | Open. The reading pages print through the shared page. Built in revision 0.4: a shown completed state of an activity (a tick on its button, read as "done", by the completion rule of 3.3; Reset this takes it away) |
| 5.5-F38 | Choices of the Experiment: the unmarked guess stands above the stage, its choices naming the quantity ("More torque", "Less force", "More heat", "The same"); on entry the pair numbers, radii, force scale and metrics strip are hidden until the first action; the meeting point is marked on the time axis only once the run reaches it, because 2.8 and 4 say it is marked and marking it before Play would give away the slip time; the completion rule of 3.3 decides only when "What you found" shows; the second activity's More does not list the comparison of P005, which is the answer of Practice 2; the energies on the two bar segments are printed once the speeds meet; with reduced motion Play jumps to the meeting point and then to the end | 2.8, 3.3, 4 | As described |
| 5.5-F39 | Choices of the written pages: hints one at a time (5.5-F34); Worked examples 1 and 3 link into the Experiment (5.5-F33); every drawing is schematic and no problem's drawing shows an answer | 3.4, 3.5 | As described |
| 5.5-F40 | Working values in the text files: `content.ts` and `lesson.ts` work out some displayed working lines and slip values by arithmetic on given data and on model outputs (ω from rev/min, powers of radii, sines, mean speeds, the force of an even pressure, ratios) | 3.2, 3.4, 3.5 | Kept in the text files; `tests/content.test.ts` compares every printed number with the fixtures, their `lesson` block or the given data |
| 5.5-F41 | The last question lost both slip replies for the heat | 3.5, 3.6 | The reply for 45 000 J (the engine's whole work) is restored. The reply for 0 J stays out: every slip takes the answer's margin of about 225 J, so any heat up to 225 J would be called 0 J; the general reply says that the faces slide |
| 5.5-F42 | The energy bar was sized by an energy balance in the view | 2.5, 4 | The query gives the energy still moving (free) and the energy of the load (held) at a time; the bar is drawn from them |
| 5.5-F43 | Symbols: a plain learner string cannot hold a true subscript, and Unicode has no subscript f or d | 2, 3 | A limit of the shared pages, for the owner's list. The screens write nₚ, rᵢ, rₒ, pₘₐₓ and Rₘ; `R_f` and `M_d` keep the underscore form everywhere in the topic. No symbol is renamed and no shared renderer is added. This file and the manuscript keep the plain forms |
| 5.5-F44 | The run adapter's snapshot carried the F03 model version in `solverConfig`; `model.ts` and 2.7 required `{}`, so the model refused its own recorded run | 2.7, 2.6, 4.1 | **Decided 28 December 2026, provisional, for the owner:** `solverConfig` is `{ "modelF03": "0.1.0" }`; `solve` requires it and the adapter is unchanged. A query out of range keeps both layers, as F01 does (2.6). The same decision applies to F02 |
| 5.5-F45 | The sense of the two curved torque arrows of the section | 3.3, 4 | Checked: they are drawn as mirror images, so they read as opposite senses, as equal and opposite torques should. No arrow shows the shafts' rotation, so "against" and "with" rest on the words |
| 5.5-F46 | The shared plot can now show a table of its values under the picture, and a table prints its caption (integration `e6784da`) | 4 | No heading of the topic doubled a caption. No table is added under the two graphs of Concepts: the meeting speed, time and energies are written in the idea's example beside the graph, and no question asks for a value read from the pressure graph. The Experiment's speed graph has its table under More |
| 5.5-F47 | What answers an open guess appears once the learner has guessed or carried out the action it is about; the guess stays optional. The formulas, tables and observations under More wait for that, so they are no longer there on entry | 3.3, 4 | Departure recorded |
| 5.5-F48 | Each run record goes back into its own model (tested), so replay is not affected and the adapter is unchanged. The sizing record carries `assumption: "uniform wear"`, the pressure assumption the sizing uses, beside the F03 version; 4.1 does not name it | 4.1 |

## 6. Implementation and readiness

**What exists (28 December 2026), a draft for preview builds only:** `topic.ts`, `model.ts`, `run.ts`, `view.ts`, `content.ts`, `lesson.ts`; the screens `Lab.tsx`, `TryClutch.tsx`, `Rig.tsx`, `Figures.tsx`, `Hints.tsx` and `lab.css` for all six sections; unit, drawing and browser tests in `tests/`. The paragraph below is the earlier plan of these files.

Later T2 files, only after scope approval and the master Q3/Q4 queue (F04 follows F03): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2, importing F03's functions once they exist, 2.7), `Lab.tsx`, original assets F04-FIG1 to F04-FIG12 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the pressure strip (shared with F03), force arrows, the friction-state badge, a two-line time plot. None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Runtime wave 1 (24 December 2026) added a draft, preview-only `model.ts` (importing F03's `onePair`; neither edge is thereby approved), `tests/model.test.ts`, the manifest `topic.ts` and a placeholder `Lab.tsx`; the topic is in no build. Runtime wave 2 stage A (24 December 2026) added draft, preview-only `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests; no screen and no browser test exists. The Phase B drafts exist: `draft/content.md` (the lesson manuscript) and `draft/fixtures.json` (the fixtures of 5.1 as data, written by `reference/make_fixtures.py`). AGENTS.md item 4 (one topic vertical slice at a time) is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation. The upstream F03 draft is unreviewed too |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1, FF-3, FF-4, FF-5, FF-6, FF-14, FF-15; every `[Memory]` statement |
| Upstream edges | BLOCKED | The F03 `onePair` edge and the F01 concept edge not approved; the cone-factor ownership (5.5-F4, WD-1) awaits the owner. The `collars` wording (5.5-F5) is answered in F03's draft 0.3 |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content, lesson and screens exist and their tests pass locally (all 37 fixtures; unit, drawing and Chromium browser tests); no independent review of them; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | The topic's browser tests and the accessibility sweeps were run locally in Chromium with a temporary preview admission; no other browser, no device, no user test |
| Performance/security/export | BLOCKED | Not executed; export is not built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |

**Phase B (24 December 2026).** Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Phase B is drafted on branch `claude/phase-b-friction`.

Record of revision 0.2: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f04`, cut from `claude/content-f03` at `d5e1ea1` (the F03 draft, itself cut from the F02 and F01 drafts; no F01, F02 or F03 file is changed on this branch), master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for topic F04.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown to learners | Change the path in the header, 1.4, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; lab links only for P001 and P003 (3.4) | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default), add an Explore panel to 4, and give every problem a lab link |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1, FS4, FS5, FL1 symbols (W, M, μ, P, N, n, r_i, r_o, R_f, p, β, φ, I, ω; M for torque), FR3 states, FP1 to FP4, FE1 to FE3, FA1 to FA4, FM4 rounding | 2.1, 2.4 to 2.6, every answer of 3.4 and 3.5 | Change the symbols and words in 2 to 3 and re-run the script |
| FD-6 F02's collar | F02 takes its collar radius as given (no effect on F04) | none | — |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on; this branch is cut from the F03 branch (`claude/content-f03` at `d5e1ea1`), which is cut from the F02 and F01 branches and from `integration/wave1-2026-12-22` | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the plan recommends writing the chapter SSOT (FW-1) before the topic SSOTs; the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-13 Records outside the topic | Status entries about this family say "topic F04" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-5, FD-7, FD-8, FD-11 and FD-12 are not used by F04 (F04 uses no g). FF-6 (which assumption for which device) is relied on as the plan states it: uniform wear leads for a run-in clutch, uniform pressure for a new one; it is the input `faceCondition`, not a fixed choice.

Working decisions of this file where the plan has no recommendation, or where it differs (each needs the owner, and the upstream owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | The cone factor is consumed from F03 (following F03's WD-1), not owned here (5.5-F4) | 2.4 "Cone", 2.7 | If F03 drops cones: F04 owns W / sin β and the cone integral; 2.4 and 2.7 change, nothing else |
| WD-2 | The clutch states are named outputs against an optional demand, for the leading assumption and the other (5.5-F3); A001 has a fixed demand of 250 N·m | 2.2, 2.4, 2.5, 2.6, 3.3, F1, F6, F7 | Drop the demand input and the states; A001 shows capacity only, as in the plan |
| WD-3 | The slip case lives in the same model run as the clutch, with a given slip torque or the clutch's capacity (5.5-F10) | 2.2 `slip`, 2.5, 2.8 | Split slip into its own model, or always use the capacity |
| WD-4 | Sizing is a separate pure entry `size`, uniform wear only (5.5-F7) | 2.1, 2.2, 2.5, F15, F16 | Fold it into `solve`, or add uniform-pressure sizing |
| WD-5 | The driving side is never slower than the driven side (`f04.driven-faster`) (5.5-F11) | 2.2, 2.6, F34 | Allow either way, with the friction torque's sense found from the sign of ω₁ − ω₂ |
| WD-6 | n is a shaft speed, n_p the number of pairs of faces, N the normal force (plan FL1; 5.5-F19). n₁ and n₂ stay the disc counts, as in the plan | 2 to 3.7, 5.1, the manuscript | Write the number of pairs as n and give the speed another symbol |
| WD-7 | A003 is the preset faces pushed with 2000 N, slipping at its own capacity of 120 N·m; a given slip torque is only for questions with no clutch; a disengaged clutch never locks (5.5-F20) | 2.2, 2.3, 2.6, 3.3, F12, F34 | Keep the 3200 N push in A003 and change its slip numbers to a 192 N·m slip |
| WD-8 | The spring and the end stop turn with the discs they touch, so only the faces between discs rub (5.5-F23) | 2.1 | Model the outer faces too |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), the state band (2.6), the rounding of times and speeds (2.5), marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new cases P007 and P008 and the parts added to P001, P002 and P006, the playback rate and the force scales (5.5-F15).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.4, with F03's draft revision 0.2 as the source of the friction radius, the pressures and the cone factor, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("ideal disc/cone capacity; consume effective radius", prerequisites F01 and F03, 2d-only, axial load per interface, no thermal or disengagement claims), its core equations (the disc capacity n μ W R_f, the cone's W / sin β, the slip energy) and its hand-check as fixture F04-F0, executed and correct. New: four objectives with mapping; the pair count and the full-force argument; the four named clutch states with their boundary; the spring force for a demand; sizing; the cone as one pair with F03's factor; slip, free and held; input, output and state tables with ranges and sentences; ownership and consumption with the gaps; sampling policy; six-section design; three activities with task contracts; eight worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 35 fixtures; findings; working decisions. Added `reference/f04_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open. **Revision 0.3 (24 December 2026):** reconciled with F03 and F01 revision 0.3 and with the statements about this topic in F07 and D11: F04 consumes F03's `onePair`; P = M ω is claimed by neither; symbols n, n_p and N (plan FL1); A003 pushed with 2000 N so that the slipping clutch passes its own capacity; end stop, disengaged slip, heat fraction and equal-speed export stated; substitutions of 3.4 carried to enough digits; a ratio tolerance and an Overview guess added. No equation and no answer changed. Reference script sections 9 and 10 appended (lines 1 to 238 unchanged); `reference/make_fixtures.py`, `draft/content.md` and `draft/fixtures.json` added as the Phase B drafts, on the owner's instruction of 24 December 2026. No owner decision was taken. **Revision 0.3, audit repair, 24 December 2026:** after an independent audit. Science: the power passed by a holding clutch is M_d ω (recap, 3.5 hint); the cone force is stated as the force that holds an engaged cone; "heat equals the load's gain" carries its condition (from rest, nothing else resisting); the run-in and even-pressure laws are stated. Cases: P004 part (c); P101 (5 + 4 discs) and P106 (18°) changed; P109 added; fixtures F04-F35 and F04-F36 added, F04-F26 and F04-F34 re-encoded, tolerances written per value. Tolerances: tighter torque tolerance in P005, P007 and P105. Lesson: identifiers and authoring notes moved into comments, figures for the worked problems, lab links for P001 and P003, a glossary. Reference output: lines 102, 103, 129, 130 changed and section 11 appended. No equation changed; no approval or gate changed.

**Revision 0.3, runtime wave 1, 24 December 2026:** `model.ts` and fixture tests as a draft, preview-only; no approval. Findings 5.5-F25 to 5.5-F31; 2.2, 2.5, 2.6, 2.7, 2.8, 5.2 and section 6 corrected accordingly; no fixture, reference script or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Planning figure, 24 December 2026 (revision unchanged):** `estimatedMinutes` 45 replaces the placeholder 1 (1.1, 5.5-F32). Still draft; no approval; every gate as before.

**Revision 0.3, runtime wave 2 stage A, 24 December 2026:** run, view, content and lesson drafts, preview-only; no approval. Findings 5.5-F33 to 5.5-F35; section 12 of the reference output and the `lesson` block of the fixtures added; 5.2 and section 6 brought up to date. Status still draft; T0 and every gate BLOCKED.

**Close-out, 24 December 2026 (revision unchanged):** 3.1 now shows the 45-minute planning figure, as 1.1 does.

**Revision 0.3, lesson screens (stage B) and audit repairs, 27 and 28 December 2026:** the screens of all six sections; the repairs of 5.5-F36 to 5.5-F45; two query outputs added (2.5). No model equation, fixture or expected value changed. Still draft; no approval; every gate as before.

**Revision 0.4 (29 December 2026):** built the shown completed state of an activity (5.5-F37). The learner words are added to `draft/content.md`. No model, equation, tolerance, fixture or reference value changed.
