# F03 — Pivot and collar bearings

Revision 0.3 | 24 December 2026 | Status: **draft (the Phase A topic specification of `docs/PARALLEL_AUTHORING.md`, written to the topic template from the chapter plan draft 1.0, reconciled with the sibling specifications, with the Phase B manuscript and fixture data drafted; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream and neighbour drafts read: `topics/F01-friction-inclined-plane/SSOT.md` revision 0.3 (commit `7dc749b`) and `topics/F02-power-screws-screw-jack/SSOT.md` revision 0.3 (commit `0e39b07`); consumers read for their requests: `topics/F04-friction-clutches/SSOT.md` revision 0.3 and `topics/F07-brakes-dynamometers/SSOT.md` revision 0.2; all draft, not approved | Reviewer: pending

Sole topic SSOT for F03. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FR, FP, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f03_reference.py` (output cited as **f03:L*n***, line *n* of `reference/f03_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script or with any other topic's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F03 Pivot and collar bearings; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisites | F01 (as in the starter): a learning prerequisite (friction at a rubbing surface is at most μN and opposes the sliding; the friction states, F01 C2 to C5) and a candidate concept edge for the friction law (2.7). Not approved; no API is frozen |
| Required prior skills (not edges) | Torque = force × radius; area of a circle and of a ring; pressure = force / area; power = torque × angular speed; rev/min to rad/s; sine of an angle. Summing many small rings into a whole face is introduced in C3 by picture and table, not by calculus; the integral is in More and in Solved problems |
| Model ownership | F03 owns model `f03-rubbing-face` (section 2.7): the friction radius and friction torque of a flat or conical ring under the two named assumptions. Candidate consumers: F04 (friction radius, pressures and cone factor of one pair of faces, through the entry `onePair`, 2.7), F02 (collar friction radius, only if FD-6 is reversed) and F07 (no use found, FD-5) |
| Duration | About 45 minutes: an unmeasured planning figure `[New]`, the manifest's `estimatedMinutes`, to be replaced by a measured one; the shared Overview prints it from the manifest ("About 45 minutes for the topic"), and the lesson text does not repeat it. The title bar shows no duration, because none is approved (master U2) (5.5-F35) |
| Difficulty | introductory to intermediate (P001, P002, P005 introductory; P003, P004, P006, P007 intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved. Conical pivots are inside this file's scope by the task brief of 22 December 2026, but the chapter plan lists them as out of scope pending FF-1 (finding 5.5-F3, WD-1) |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (F03-C1 to F03-C7); Experiment activities F03-A001 to F03-A003; worked and practice problems F03-P001 to F03-P007; assessment items F03-P101 to F03-P106; figures F03-FIG1 to F03-FIG9 (FIG7 to FIG9 are the figures of the three worked problems); fixtures F03-F0 to F03-F33. The Phase B manuscript `draft/content.md` carries every block under these IDs (section 3, block map) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Say what the uniform-pressure and the uniform-wear assumptions each assume and when each is used; find the pressure on the face under each; and say why uniform wear gives a pressure without limit at the centre of a solid face | C1, C2, C6 | A001 | P001, P002 (worked); P004, P005 (practice) | P101, P102 | F1, F2, F3, F9, F10, F12, F13, F17, F18, F25, F26, F27 |
| LO2 | Calculate the friction radius, the friction torque and the power lost in a flat pivot, a flat collar (one or several) and a conical pivot, under a named assumption | C3, C4, C5 | A002 | P001, P002, P003 (worked); P004, P005, P006, P007 (practice) | P103, P104 | F0 to F16, F19, F20, F23, F24, F26 to F29 |
| LO3 | Compare the two assumptions for the same bearing, say which gives more torque and by how much, and explain why the two meet as the ring gets narrower and differ most for a solid face | C7 | A003 | P001, P002 (worked); P005, P007 (practice) | P105, P106 | F1 to F3, F5, F7, F21, F22, F24, F28 |

Excluded content, and why (all pending FF-1, FF-6): the thickness of the oil film and any lubricated (hydrodynamic) bearing; journal (radial) bearings; ball and roller thrust bearings; how fast a face wears, how hot it gets, and whether it is strong enough (FE3); a pressure that is neither uniform nor uniform-wear (a real face lies between them, FE2); friction that changes with speed or pressure. They are excluded because the chapter plan places them out of scope; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The thrust collar of a ship's propeller shaft, the foot (pivot) of a vertical shaft, and the collar of the screw jack met in Power screws and screw jack `[New]` |
| Driving question | "A shaft presses on a ring and turns. Why do two engineers get two friction torques from the same dimensions?" (plan 6.3 heading 3; catalogue task "Compare bearing torque between assumptions") |
| Teaching values | One Overview sentence (plan R1, FL4): "Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Uniform pressure and uniform wear are two ideal assumptions, not measurements. Nothing here says whether a real bearing is strong, cool or long-lived." (FF-5, FE2, FE3) |
| Weak-learner scaffolds | One collar met throughout (12 kN; ring from 30 to 60 mm; μ 0.05; 240 rev/min); the face seen along the shaft as a ring, with a pressure strip beside it; the face cut into thin rings before any formula, each ring's load and torque in a table; both assumptions named on every torque (FP2), side by side, never averaged; the cone met last, as "the same ring tilted"; one sentence after each action; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision FD-2) |
| Transfer goal | Friction clutches (F04) use the same friction radius for every pair of faces and the cone factor; the screw jack's collar (F02) is a ring of this kind (P007) |

Likely misconceptions (plan 6.3 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | The friction torque is always μ × W × the mean radius | C4, C7, A002, P001, P103 feedback |
| M-b | The pressure on a rubbing face is the same everywhere | C2, A001, P101, P102 |
| M-c | More collars give more friction torque | C5, P001 (c), P004 |
| M-d | A larger bearing area means more friction | C5, P004, P106 feedback |
| M-e | Uniform wear means uniform pressure | C2, A001, P101 feedback |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f03_reference.py` (FF-4). The starter's hand-check (r_i 0.02 m, r_o 0.04 m, W 1000 N, μ 0.1: uniform wear 3 N·m, uniform pressure 3.111111 N·m) is kept as fixture F03-F0, recomputed and correct (ch:L104 to L106; f03:L172 to L179).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f03-rubbing-face`, version 0.1.0 (draft), owner F03. Candidate dependency: F01's friction law at a rubbing surface (2.7), as a concept edge; no function is frozen. A second pure entry `onePair` (2.7) gives one pair of faces to a consumer. Kind `swept` (master S2): `solve` computes, for both assumptions, the friction radius, the friction torque, the power lost and the edge pressures; `query(r)` gives the pressure, the load per unit radius and the torque per unit radius at radius r on the face (the pressure strip) |
| Geometry | Convention `F-axial-v1` `[New]`: the shaft axis is z, up positive, along the load; the shaft turns about +z. The face is the ring r_i ≤ r ≤ r_o, measured at right angles to the axis. A **flat** face is at right angles to the axis; a **conical** face makes the half-angle β with the axis (β = 90° is flat). Sizes are radii, never diameters, inside the model. Torques and powers are given as sizes with the sense in words: the friction torque **resists the turning** (FS5). Figure F03-FIG1 |
| Assumptions | `Idealised` (FE2): one coefficient μ, the same everywhere on the face and at every speed; the faces stay in full contact and the pressure acts at right angles to the face; the load W is shared by the face (by each collar equally when there are several); **one of two named pressure laws** (FP1): *uniform pressure* (p the same everywhere: new, well-fitted faces) or *uniform wear* (p r the same everywhere: run-in faces, because the wear rate grows with p and with the rubbing speed ω r) `[Memory]`; no oil film, heat or change of shape. Each named law is an assumption, not a measurement: a real face lies between them `[Memory]`. Every number is a property of that model with teaching values of μ (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. Each result is exact for its assumption; no short form is used |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (FM2). `solve` evaluates once in a fixed order (2.6); `query(r)` evaluates three closed forms. No integration, iteration or search runs in the application. The uniform-pressure radius is evaluated in the factored form (2/3)(r_o² + r_o r_i + r_i²)/(r_o + r_i), which equals the plan's (2/3)(r_o³ − r_i³)/(r_o² − r_i²) but keeps its digits for a narrow ring (5.2, 5.5-F12) |
| Boundary | 2.6: a zero-width ring is invalid; a solid face (r_i = 0) under uniform wear is valid with the **pressure without limit at the centre**, a named state; μ = 0; a shaft at rest |
| Sampling | 2.8: query coordinate r in metres, [r_i, r_o], endpoints included |
| Verification | Independent references `ch05_reference.py` and `reference/f03_reference.py` (route A closed forms; route B a three-dimensional sum over facets of the face, flat or conical, with vector normal and friction forces and Richardson extrapolation; route C the friction power summed facet by facet; largest disagreements in 5.2). Fixtures 5.1 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (the Experiment preset) |
|---|---|---|---|---|---|
| `loadN` | W | axial load on the bearing | N (N, kN) | 1 ≤ W ≤ 1 000 000 `[New]` | 12000 |
| `innerRadiusM` | r_i | inner radius of the rubbing ring (0 for a solid face) | m (mm) | 0 ≤ r_i < r_o | 0.030 |
| `outerRadiusM` | r_o | outer radius of the rubbing ring | m (mm) | 0.002 ≤ r_o ≤ 0.5 `[New]` | 0.060 |
| `mu` | μ | coefficient of friction of the faces | — | 0 ≤ μ ≤ 1.0 `[New]` | 0.05 |
| `speedRevPerMin` | n | shaft speed | rev/min (rev/min); the model uses ω = 2π n/60 rad/s | 0 ≤ n ≤ 10 000 `[New]` | 240 |
| `face` | — | `flat` or `conical` | — | the two values | `flat` |
| `halfAngleRad` | β | half-angle between a conical face and the axis | rad (degrees) | 10° ≤ β ≤ 90° `[New]`; present when `face` is `conical` only | (none in the preset) |
| `collars` | n_c | number of equal flat collars sharing the load | — | whole number 1 to 20 `[New]`; more than 1 only with `face` `flat` | 1 |
| `allowedPressurePa` | p_allow | optional: the greatest pressure allowed under uniform pressure, for sizing | Pa (MPa) | 1000 ≤ p_allow ≤ 1 × 10⁸ `[New]`; may be absent | absent |

**Cross-field constraints:** r_i < r_o (`f03.zero-width` when r_i = r_o, `f03.radii-reversed` when r_i > r_o); `halfAngleRad` present exactly when `face` is `conical`; `collars` an integer, and 1 when `face` is `conical`. `allowedPressurePa` is accepted with either face; the sizing outputs of 2.5 are omitted for a conical face (5.5-F33). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the two pressure laws; the factored uniform-pressure form; the query interval [r_i, r_o]. Both assumptions are always computed (FP2); which one the screen leads with is display state, not a model input (FF-6).

### 2.3 Inputs of the Experiment presets

The Experiment uses only these committed cases of 2.2 (all with W = 12000 N, r_o = 60 mm, μ = 0.05, n = 240 rev/min, `collars` 1):

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | the leading assumption shown: Uniform pressure or Uniform wear (display state); in More, r_i = 0 (solid face) | r_i = 30 mm, `face` `flat` |
| A002 | the radius r of a thin ring, by the query (30 mm to 60 mm, steps of 1 mm) | r_i = 30 mm, `face` `flat` |
| A003 | r_i from 0 to 55 mm in steps of 5 mm; in More, `face` `conical` with β = 60° or 30° at r_i = 30 mm | — |

### 2.4 Derivation `[Memory]` (signed, SI)

**The friction law (consumed from F01, not re-derived).** Where two faces slide, the friction force on each small piece of face is μ times the normal force on that piece, along the face and against the sliding (F01 C2, item 1 of F01 2.7). At rest, μ dN is the most friction the piece can give: the torque below is then the torque needed to start the shaft turning. F03 uses one μ for both, the special case μs = μk = μ that F01 2.7 allows (5.5-F9).

**A thin ring of the face.** Cut the face into thin rings. The ring at radius r, of radial width dr, has the area 2π r dr seen along the axis. On a conical face of half-angle β the ring is wider along the face, dr / sin β, and its area is 2π r dr / sin β. With the pressure p(r) at right angles to the face:

- normal force on the ring: dN = p 2π r dr / sin β;
- its share of the axial load: dN sin β = p 2π r dr, so W = ∫ p 2π r dr from r_i to r_o (the cone's axial balance; the sideways parts cancel round the ring);
- its friction: μ dN, along the face round the axis (the rubbing is round the axis), at the arm r; its torque dM = μ p 2π r² dr / sin β.

So the total normal force is N = W / sin β, and every torque of a cone is the flat face's torque divided by sin β. For a flat face sin β = 1.

**Uniform pressure (named assumption).** p is the same everywhere: p = W / (π (r_o² − r_i²)). Then

  M = μ W R_f / sin β, R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²) = (2/3)(r_o² + r_o r_i + r_i²)/(r_o + r_i).  (1)

**Uniform wear (named assumption).** The depth worn away grows with the pressure and with the rubbing speed ω r. Once run in, every part of the face wears at the same rate, which is what lets the faces stay in contact (a part that wore faster for long would stop touching and hand its load to the rest), so p r is the same everywhere: p r = C. The load gives C = W / (2π (r_o − r_i)), so the pressure is highest at the inner edge, p(r_i) = C / r_i, and lowest at the outer edge, C / r_o. Then

  M = μ W R_f / sin β, R_f = (r_o + r_i)/2.  (2)

**The friction radius** R_f is the radius at which μ W would have to act to give the same torque (FP3: "friction radius" is the only name). For a cone, R_f / sin β is called the effective radius here, so M = μ W × effective radius; the plan calls R_f alone the friction radius and so does this file.

**Solid face (r_i = 0).** Uniform pressure: R_f = 2 r_o/3. Uniform wear: R_f = r_o/2, but p = C/r grows without limit as r goes to 0. The load inside any radius r is still finite, W r / r_o, and so is the torque (FP4). This is the named state **pressure without limit at the centre** (2.6).

**Power lost.** The friction torque resists the turning, so the power lost to friction is P = M ω, with ω = 2π n / 60 (n in rev/min; N is kept for the normal force, FL1). All of it becomes heat at the face; the model says nothing about temperature (FE3). P = M ω is general mechanics, a prior skill of 1.1: F03 applies it to its own torques and does not own it (2.7, 5.5-F17).

**Several collars.** With n_c equal collars on one shaft, each carries W / n_c and gives μ (W/n_c) R_f; together they give μ W R_f, the same as one collar. More collars lower the pressure on each, not the total torque (M-c). Sizing under uniform pressure: one collar can carry p_allow π (r_o² − r_i²), so n_c is W divided by that, rounded up to a whole number.

**Comparing the two assumptions (F03).** With k = r_i / r_o, the ratio of the uniform-pressure torque to the uniform-wear torque is

  ρ = 4 (1 + k + k²) / (3 (1 + k)²) `[Derived]`,  (3)

and 4(1 + k + k²) − 3(1 + k)² = (1 − k)² ≥ 0, so uniform pressure **never gives less torque than uniform wear**. ρ is 4/3 for a solid face and falls towards 1 as the ring gets narrower (k → 1). The ratio does not depend on W, μ, N or β. Uniform pressure puts more of the load at the outer edge, where the arm is longest; uniform wear moves load towards the inner edge.

**Exact and idealised** (FE1, FE2): (1), (2) and (3) and the pressure laws are **exact for each assumption**; each assumption is **idealised**. The cone result is exact for a cone already turning in full contact.

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (torques to 0.01 N·m below 100 N·m and to 0.1 N·m from 100; power to the whole watt below 1000 W and in kW to two decimals from 1000 W; pressure in MPa to three decimals; sizes in mm to one decimal, two in tables where a comparison needs it; forces to 0.1 N below 1000 N and to 1 N from 1000 N; angles to 0.1°; percentages to 0.1, except a difference below 1 %, given to 0.01, and the percentage asked in F03-P005 and F03-P007, given to 0.01 so that dividing by the larger torque, 2.04 %, is told from 2.08 %).

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `angularSpeedRadPerS` ω | 2π n / 60 | rad/s | valid |
| `faceAreaM2` | π (r_o² − r_i²) per collar, seen along the axis; on a cone, the face area is this / sin β (`faceSlantAreaM2`, also present for a flat face, where the two are equal) | m² (mm²) | valid |
| `normalForceN` | W / sin β (W for a flat face) | N | valid |
| `faceWidthM` | (r_o − r_i) / sin β | m (mm) | valid |
| `frictionRadiusM.uniformPressure`, `.uniformWear` R_f | (1); (2) | m (mm) | valid |
| `effectiveRadiusM.*` | R_f / sin β | m (mm) | valid |
| `frictionTorqueNm.*` M | μ W R_f / sin β | N·m | valid |
| `powerLostW.*` P | M ω | W (W, kW) | valid |
| `pressurePa.uniformPressure` | W / (n_c π (r_o² − r_i²)) | Pa (MPa) | valid |
| `pressureTimesRadiusNPerM.uniformWear` C | W / (n_c 2π (r_o − r_i)) | N/m | valid |
| `innerEdgePressurePa.uniformWear` | C / r_i | Pa (MPa) | `singular` with `f03.centre-pressure-unbounded` when r_i = 0 |
| `outerEdgePressurePa.uniformWear` | C / r_o | Pa (MPa) | valid |
| `torqueRatio` ρ, `percentMore` | (3); 100 (ρ − 1). The model evaluates ρ − 1 in the equal form ((r_o − r_i)/(r_o + r_i))²/3, which keeps its digits for a narrow ring | —; percent | valid (`unsupported`, `f03.no-friction`, when μ = 0) |
| `faceState` | `ring` (r_i > 0) or `solid-centre-pressure-unbounded` (r_i = 0) | — | valid |
| `oneCollarLoadN`, `collarsNeededQuotient`, `collarsNeeded` | p_allow π (r_o² − r_i²); W divided by that, unrounded; the quotient rounded up to a whole number, a quotient within 1 × 10⁻¹² of itself above a whole number counting as that number (5.5-F32). The count does not depend on `collars` and may exceed 20 | N; —; — | present when `allowedPressurePa` is given; `face` `flat` |
| query `pressurePa.*` at r | uniform pressure: as above; uniform wear: C / r | Pa | r_i ≤ r ≤ r_o; uniform wear at r = 0 `singular` (`f03.centre-pressure-unbounded`) |
| query `loadPerRadiusNPerM.*` at r | p 2π r n_c (the whole load's share per metre of radius) | N/m | r_i ≤ r ≤ r_o; finite everywhere, also at r = 0 |
| query `torquePerRadiusN.*` at r | μ × load per radius × r / sin β | N·m per m | as above |
| query `loadInsideN.*` at r | the load carried from r_i to r, all collars: W (r² − r_i²)/(r_o² − r_i²); W (r − r_i)/(r_o − r_i) | N | r_i ≤ r ≤ r_o; 0 at r_i, W at r_o |

Signed values are not needed: every output is a size, and the friction torque's sense is "against the turning" in words (FS5). A uniform-wear pressure C/r that is too large to be a finite number (a radius of the order of 1 × 10⁻³⁰⁰ m, which the domain of r_i allows) is `singular` with `f03.centre-pressure-unbounded` like the centre of a solid face; the run stays `valid` and `faceState` is `ring` (5.5-F31).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) ω, areas, the normal force and the face width. (iii) Both friction radii, torques and powers. (iv) Pressures; the inner-edge pressure under uniform wear is `singular` for a solid face. (v) The ratio, and the collars needed when asked. There are no branches, no iteration and no events.

**States and sentences** (FP2: every torque is shown with its assumption's name; FA2 badges in words and shape, not colour alone):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Ring, both assumptions | r_i > 0, μ > 0 | `valid` | "Uniform pressure: {M_up} N·m. Uniform wear: {M_uw} N·m. Uniform pressure gives {percent} % more." |
| Uniform pressure shown | display choice | `valid` | "New faces press evenly: {p} MPa everywhere. The friction acts at {R_f} mm." |
| Uniform wear shown | display choice, ring | `valid` | "Run-in faces press hardest at the inner edge: {p_i} MPa there, {p_o} MPa at the outer edge. The friction acts at {R_f} mm." |
| **Pressure without limit at the centre** | uniform wear shown, r_i = 0 | `valid`; inner-edge pressure `singular`, `f03.centre-pressure-unbounded` | "With no hole, run-in faces would press without limit at the very centre. The load and the torque are still finite: {M_uw} N·m." The strip leaves the top of its scale and is labelled "no limit" (FP4); no finite peak is drawn |
| Narrow ring | r_i / r_o ≥ 0.9 | `valid` | "The ring is narrow: the two answers differ by only {percent} %." |
| Conical face | `face` `conical`, β < 90° (at β = 90° the face is flat and the sentences of the flat face apply, 5.5-F25) | `valid` | "The cone presses its faces with {N} N, more than the {W} N load. Uniform pressure: {M_up} N·m. Uniform wear: {M_uw} N·m." |
| Shaft at rest | n = 0 | `valid` | "The shaft is not turning, so no power is lost. With the same coefficient of friction at rest, these torques are what it takes to start it turning." |
| Smooth faces | μ = 0 | `valid`; ratio `unsupported`, `f03.no-friction` | "With no friction there is no friction torque under either assumption." |
| Several collars | n_c > 1 | `valid` | "{n_c} collars share the load: {p} MPa on each. The total friction torque is the same as with one collar." |

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Zero width | r_i = r_o | `invalid-input`, `f03.zero-width` | "The ring has no width. Make the inner radius smaller than the outer radius." |
| Radii reversed | r_i > r_o | `invalid-input`, `f03.radii-reversed` | "The inner radius is larger than the outer radius. Swap them or choose new sizes." |
| Load not positive | W ≤ 0 | `invalid-input`, `f03.load-not-positive` | "The load must be more than zero." |
| Negative coefficient | μ < 0 | `invalid-input`, `f03.mu-negative` | "A coefficient of friction cannot be negative." |
| Negative radius or speed | r_i < 0 or n < 0 | `invalid-input`, `f03.out-of-range` | "Choose a {quantity} from {low} to {high} {unit}." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `f03.out-of-range`, with the field | as above |
| Not a number, missing or unknown key | non-finite, absent or extra key; `collars` not a whole number; `halfAngleRad` with `face` `flat` or absent with `conical`; `collars` > 1 with `conical` | `invalid-input`, `f03.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside the face | r < r_i or r > r_o | query `unsupported`, `f03.radius-outside-face` | Not reachable by a learner; export and tests only: "That radius is not on the face." |
| Radius of a query not a number | non-finite r | query `invalid-input`, `f03.not-valid` | Export and tests only: "Enter a number for the radius." |
| Another model's snapshot | topic, model, version, schema version or convention differs, the solver configuration is not `{}`, or the snapshot has another key | `unsupported`, `f03.unsupported-snapshot` | "This is not a run of this model." |

**One code per refusal**, in this order: `f03.not-valid`, `f03.load-not-positive`, `f03.mu-negative`, `f03.out-of-range`, `f03.zero-width`, `f03.radii-reversed`; within `not-valid` and `out-of-range` the fields are taken in the order of 2.2. A query of a run that is not `valid` returns the run's status and diagnostics (5.5-F30).

With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What F03 owns, and what it consumes (candidate, not frozen)

F03 owns exactly these equations (master P2; plan FM1 "annular pressure/wear torque"):

1. The two named pressure laws on a ring, with their constants: p = W/(π(r_o² − r_i²)) and p r = W/(2π(r_o − r_i)).
2. The friction radius under each, (1) and (2), and the friction torque μ W R_f for one pair of faces.
3. The cone factor: a face of half-angle β carries the normal force W / sin β and the torque μ W R_f / sin β (WD-1).
4. The sharing of the load by several equal collars and the sizing by an allowed pressure.
5. The comparison (3) and the named boundary state of a solid face under uniform wear.

F03 also reports the power lost M ω of its own torques (2.4, 2.5). That relation is general mechanics, not a friction-radius result; F03 does **not** own it as a shared equation and offers it to no topic (5.5-F17, WD-5).

`collars` is for a **thrust bearing**, where the collars divide one load between them. It is not the rule for a clutch: there every pair of faces carries the whole spring force, and F04 takes one pair at a time with the full load (5.5-F18).

F03 consumes:

| From | What | F03 uses it for | Gap found (5.5) |
|---|---|---|---|
| F01 (draft revision 0.3), concept edge in words | Item 1 of F01 2.7: the friction on a rubbing face is at most μN, along the face and against the sliding; F01 2.7 lists F03 for exactly this and says that no F01 function is called | The friction on every thin ring (2.4) | None open. F01 keeps μs and μk; F03 takes μs = μk = μ, a case item 1 allows (5.5-F9) |

Offered to others (candidates; each needs the consumer's own approval):

| Consumer | What F03 would supply | Status |
|---|---|---|
| F04 Friction clutches | Through `onePair`, for one pair of faces under the full force: the friction radius under each assumption, the friction torque, the pressures with the centre-pressure state, and the cone factor 1/sin β; F04 owns the number of pairs, the capacity, the sizing and the slip energy | Proposed by the plan (FM1, 7.4) and by F04 2.7 (draft 0.3), which consumes `onePair` and takes F03's ownership of the cone factor (WD-1; 5.5-F4, 5.5-F19). Contract fixture F33 |
| F02 Power screws and screw jack | Nothing as data: F02 takes its collar's friction radius as given (FD-6). F03 explains where such a number comes from (P007: a 15 to 25 mm ring gives 20.00 mm under uniform wear and 20.42 mm under uniform pressure; f03:L123 to L128) | Not an edge while FD-6 stands. F02 revision 0.3 states that R_c is given and that it makes neither assumption (F02 5.5-F21; 5.5-F6 here) |
| F07 Brakes and dynamometers | Nothing: F07 drops the F03 edge (F07 FD-5 (b)) | Plan O-04, FD-5 (b) |

**Candidate entry for one pair of faces** (added in revision 0.3 for F04; nothing frozen): `onePair(loadN, innerRadiusM, outerRadiusM, mu, face, halfAngleRad)`, a pure function of the same model with no speed, collars, sizing or run. It returns, under both assumptions, the friction radius, the effective radius and the friction torque; the uniform pressure; the uniform-wear pressures at the inner and outer edge (the inner one `singular` with `f03.centre-pressure-unbounded` when r_i = 0); the normal force on the face; and the torque ratio (`unsupported` when μ = 0). Domains and codes are those of 2.2 and 2.6. It is needed because `solve` takes a speed limited to 10 000 rev/min and F04 allows 20 000 (WD-6). Fixture F33 (f03:L306 to L321).

F03 does **not** own: the friction law and the friction states (F01); P = M ω (general mechanics); the screw thread and its collar term (F02); clutch capacity, the number of pairs of faces and slip (F04); the force needed to push a cone in (out of scope, plan O-08).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, rSI)`, `onePair(...)`. Snapshot: topicId `F03`, modelId `f03-rubbing-face`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-axial-v1`, solverConfig `{}`.

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Radius r in metres on the face, [r_i, r_o], endpoints included; a radius outside by no more than rounding (8 machine epsilon of the edge radius, as the last point of the export grid may be) is taken as the edge (5.5-F30). Every displayed or exported value at a radius is an exact closed-form query (f03:L210 to L216) |
| Display | The pressure strip beside the ring plots both pressures against r from model queries; the renderer computes nothing. The pressure scale is fixed for an activity and holds every finite pressure the activity offers: 0 to 3 MPa in A001 and A002, 0 to 8 MPa in A003 (largest finite value 6.945 MPa, f03:L45) `[New]` (5.5-F24). Only the uniform-wear curve of a solid face leaves it, clipped at the top and labelled "no limit" (FP4) |
| Cursor | The A002 thin ring is the cursor: radius r, steps of 1 mm, by drag or arrow keys; it is not a parameter (master S3). A new committed case resets it to the inner edge r_i, the starting state of A002 (5.5-F23) |
| Export grid | 100 equal intervals from r_i to r_o, both ends included (preset: steps of 0.3 mm, f03:L215), plus the cursor row; for a solid face the r = 0 row carries the uniform-wear pressure as empty with `singular` |
| Time | No time coordinate: the shaft's turning is drawn as a steady arrow; nothing is animated in time. Play is not offered |
| Convergence | Not applicable: no numerical method runs in the model. The reference script's facet sum agrees with the closed forms to 2.2 × 10⁻¹³ (5.2) |

## 3. Teaching content and experiment design

**Block map of the Phase B manuscript** (`draft/content.md`, content version 0.1-draft, revision 0.3 of this file; draft, faculty review pending). Each block of the manuscript starts with a marker comment carrying the ID below; the manuscript is the learner wording of this section and adds nothing to the model.

| Section of this file | Blocks of `draft/content.md` |
|---|---|
| 3.1 Overview | `F03-intro.question`, `F03-intro.paragraphs`, `F03-intro.guess`, `F03-intro.figure` (F03-FIG1), `F03-intro.prior`, `F03-intro.scope`, `F03-intro.symbols`, `F03-intro.outcomes` |
| 3.2 Concepts | `F03-C1` to `F03-C7` (gist, body, equations, example, misconception, quick check, figures F03-FIG1 to F03-FIG9) |
| 3.3 Experiment | `F03-experiment.entry` (entry state and the sentences of 2.6), `F03-A001`, `F03-A002`, `F03-A003` |
| 3.4 Solved problems | `F03-solve.methods`, `F03-P001` to `F03-P007` (answer fields, hints, feedback, full solutions) |
| 3.5 Assessment | `F03-assessment.rules`, `F03-P101` to `F03-P106` |
| 3.6 Answer rule | the Tolerance column of every answer-field table, `F03-solve.methods` and `F03-assessment.rules` |
| 3.7 Recap | `F03-summary.ideas`, `F03-summary.formulas`, `F03-summary.mistakes`, `F03-summary.limits`, `F03-summary.recall`, `F03-summary.next`, `F03-summary.glossary` |

Every number in the manuscript is printed by `reference/f03_reference.py` (sections 1 to 8; section 9 for `onePair` and section 10 for the intermediate steps and the values of the common slips, both added in revision 0.3) or by the chapter script, except plain arithmetic on the given data.

### 3.1 Overview (route `intro`)

- **Application and question.** The thrust collar and the driving question (1.3). Figure F03-FIG1 (original, procedural): a vertical shaft whose collar presses on a fixed ring, in two views: a section through the axis with the load arrow W, the turning arrow and the ring from 30 to 60 mm marked, and the same face seen along the shaft as a ring with friction arrows round it (5.5-F26).
- **Prerequisite refresher.** Two sentences and one link: "In Friction and inclined plane you met the rule that friction is at most μ times the normal force and acts against the sliding. Here that rule is used on every small piece of a turning face."
- **Outcomes.** The three objectives of 1.2 in learner words. **Effort.** Printed once, by the shared Overview, from the manifest's planning figure of 45 minutes `[New]`, until a measured one exists (1.1); the lesson text does not repeat it.
- **Teaching values.** The sentences of 1.3.
- **Guess first** (optional, unmarked; added in revision 0.3, WD-7): "Two engineers use the same collar, the same load and the same coefficient of friction. What could still make their torques different?" Options: "How they take the load to be spread over the face" / "How fast they take the shaft to turn" / "Nothing: the two torques must be equal". The note answers it: they assume different pressure laws; 28.00 N·m (uniform pressure) and 27.00 N·m (uniform wear) (f03:L7, L9). The paragraphs before it introduce new faces, run-in faces and the lesson's collar (12 kN, 30 to 60 mm, μ 0.05, 240 rev/min), which is used from C1 on.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure). Numbers are the preset's (f03 lines given). The pressure formulas of C2 and the friction radii of C4 are each given with a short reason from the sum over thin rings (1.1). In `draft/content.md` each prediction prompt is the block's quick check, with options and one reply per option (WD-8).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F03-C1 | A face that rubs as it turns | "When a shaft presses its collar on a fixed ring and turns, every piece of the face rubs. The friction on each piece is μ times the force pressing it, along the face and against the turning. The same rubbing force gives more torque the farther it acts from the axis, so a thin ring near the outside gives more torque than an equally wide ring near the hole." | F03-FIG1, the view along the axis: friction arrows round the face, longer arm at the outer edge | M-a | "Which part of the ring gives more torque, near the hole or near the outside?" |
| F03-C2 | Two ways the pressure can spread | "New, well-fitted faces press evenly: uniform pressure. Once run in, every part of the face wears at the same rate, so the faces stay in contact. The outer part rubs faster, so it must press less: the pressure times the radius is the same everywhere. That is uniform wear. For the collar, uniform pressure gives 1.415 MPa everywhere; uniform wear gives 2.122 MPa at the inner edge and 1.061 MPa at the outer edge." (ch:L79, L80; f03:L8, L10) | F03-FIG2: the pressure strip, a flat line and a falling curve, both from 30 to 60 mm | M-b, M-e | "Under uniform wear, is the pressure higher at the inner edge or the outer edge?" |
| F03-C3 | Add up the rings | "Cut the face into thin rings. Each ring carries a share of the load and gives a share of the torque. Under uniform pressure the face at 60 mm gives 1.60 N·m for each millimetre of ring width, but at 30 mm only 0.40 N·m. Adding all the rings gives the whole friction torque." (f03:L28, L32) | F03-FIG3: the face with one thin ring highlighted and its share in a small table | M-a | "Under uniform wear every 1 mm ring carries the same load. Does every ring give the same torque?" |
| F03-C4 | The friction radius | "The whole friction torque equals μ × W × the friction radius. Under uniform pressure the friction radius is (2/3)(r_o³ − r_i³)/(r_o² − r_i²): 46.67 mm for the collar. Under uniform wear it is the mean radius (r_o + r_i)/2: 45.00 mm. So the torques are 28.00 N·m and 27.00 N·m, and at 240 rev/min the friction turns 704 W or 679 W into heat." (ch:L79, L80; f03:L7, L9) | F03-FIG3 with both friction radii marked as circles | M-a | "Will the uniform-pressure friction radius be larger or smaller than the mean radius?" |
| F03-C5 | Several collars, and the size of the face | "Put the same load on two equal collars and each carries half of it, at half the pressure. Each gives half the torque, so together they give the same torque as one. A larger face lowers the pressure; the torque depends on the load, μ and the friction radius, not on the area." | F03-FIG4: a shaft with several collars in section, the load split equally | M-c, M-d | "Doubling the number of collars: does the friction torque double, halve or stay the same?" |
| F03-C6 | A solid face, and a cone | "With no hole, uniform wear would make the pressure grow without limit at the very centre, where the face hardly moves. The torque is still finite: μ W r_o/2. A conical face presses harder than the load, W / sin β, so every torque is divided by sin β: at 60° the collar's 28.00 N·m becomes 32.33 N·m." (ch:L84; f03:L16, L49, L50) | F03-FIG5: the strip leaving its scale for a solid face, labelled "no limit"; F03-FIG6: a cone in section with β, W and N | M-b | "Tilt the ring into a cone. Does the friction torque go up or down?" |
| F03-C7 | Why two answers, and when they agree | "Uniform pressure never gives less torque than uniform wear, because it puts more load far out. For the collar it gives 3.7 % more; with no hole it is 33.3 %; for a narrow ring from 55 to 60 mm it is only 0.06 %. Always say which assumption you used." (ch:L81, L85, L89; f03:L11, L17, L23) | F03-FIG2 for three rings side by side | M-a | "Which ring gives the larger percentage difference: one whose hole is small compared with its outer radius, or one whose hole is nearly as large?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five of the activity's choice or handle, Reset this, More, Next (X1, V2); there is no Play (2.8). The activity choice is one selector (A001 See the pressure, A002 Where does the torque come from?, A003 Change the hole) and is outside the five-control count, as in F01 and F02. Entry (FA4): the preset collar seen along the shaft as a ring, the turning arrow on the shaft, no numbers, nothing moving, one instruction sentence; justified value on entry: none. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F03-A001) | See the pressure | "Switch between new faces and run-in faces." | Two choices: Uniform pressure, Uniform wear; Reset this; More; Next | After Uniform pressure: "New faces press evenly: 1.415 MPa everywhere." After Uniform wear: "Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge: 2.122 MPa against 1.061 MPa." (ch:L79, L80; f03:L8, L10, L26) | The pressure strip with values; p r = constant (63 662 N/m, f03:L10); "Close the hole": the solid face and its "no limit" state (f03:L16) |
| 2 (F03-A002) | Where does the torque come from? | "Slide the thin ring from the inner edge to the outer edge." | The thin ring (drag or arrow keys, 1 mm per step); the assumption choice; Reset this; More; Next | After the ring has visited both halves of the face: "A ring near the outside gives more torque: it has a longer arm, and under uniform pressure more area. All the rings together act at the friction radius." | The ring's share of load and torque per mm (f03:L28 to L32); both friction radii, 46.67 and 45.00 mm; the torques 28.00 and 27.00 N·m and powers 704 and 679 W (f03:L7, L9) |
| 3 (F03-A003) | Change the hole | "Make the hole larger, then close it." | Inner radius by steps (0 to 55 mm, 5 mm per step); Reset this; More; Next | After both the largest and the smallest hole: "As the ring narrows, the two answers meet. With no hole, uniform pressure gives a third more torque than uniform wear." (f03:L34, L45) | The table of the sweep (f03:L33 to L46); the centre-pressure note (FP4); "Make it a cone": the 30 to 60 mm ring as a cone of 60° or 30°: 32.33 or 56.00 N·m under uniform pressure (f03:L50, L57) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F03-A001 | LO1 | Preset collar, no assumption chosen (the entry) | Explored after both choices have been shown; no score (X7) | The observation sentences | P101, P102 |
| F03-A002 | LO2 | Preset collar, uniform pressure, ring at the inner edge | Explored after the ring has been in both halves of the face under at least one assumption | The observation sentence; the per-ring numbers in More | P001, P003, P103, P104 |
| F03-A003 | LO3 | Preset collar, r_i = 30 mm | Explored after r_i = 0 and r_i = 55 mm | The observation sentence; the sweep table | P105, P106 |

Arrows (FA1 to FA3): F03 shows the load W (solid, along the axis), and, on the cone only, the normal force N (dashed, at right angles to the face) on one force scale printed as a bar marked "10 kN" `[New]`; friction is shown as dotted arrows round the face with the badge "sliding", their length proportional to the torque per mm on a separate, labelled torque strip, not on the force scale (5.5-F10). The pressure strip has its own fixed scale in MPa. Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action, never marked (X5): A001 "near the hole", "near the outside", "the same everywhere"; A002 "the ring near the hole", "the ring near the outside", "both the same"; A003 "closer", "further apart".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Pressure on the face under each assumption, at the edges and at a radius | P001, P002 | P004, P005 |
| M2 Friction radius, torque and power of a flat face under a named assumption | P001, P002 | P004, P005, P007 |
| M3 Several collars: sharing the load and sizing by an allowed pressure | P001 (c) | P004 |
| M4 Conical pivot: normal force and torque with the cone factor | P003 | P006 |
| M5 Comparing the two assumptions for one bearing | P001 (d), P002 | P005, P007 |

Mapping to the chapter plan's case names: P001 = plan F03-W1, P002 = F03-W2, P004 = F03-P1, P005 = F03-P2. P003, P006 and P007 are new in this file; P001 adds parts (c) and (d), P002 adds the centre pressure. All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, the face with its pressure strip, the principle, substitutions with units, the result with its assumption named (FP2) and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 links to the lab at A002 (its case is the preset collar). The lab holds one preset collar only (W = 12 000 N, r_o = 60 mm, μ = 0.05; FD-2), so it has no case with the data of P002 or P003: P002 links to A001 with the hole closed and says that the numbers are not this problem's, and P003 and the practice problems have no lab link. Each worked case has a figure brief and text alternative (F03-FIG7 to F03-FIG9) that shows the data and none of the answers. Where a solution divides a load by a length it works in N and mm (p r in N/mm, p in MPa); torques use R_f in metres. Answers are checked with the rule of 3.6, which the learner reads at the head of the section.

**F03-P001 (worked; M1, M2, M3, M5).** A thrust collar carries 12 kN on a ring from 30 mm to 60 mm radius; μ = 0.05; the shaft turns at 240 rev/min. (a) Find the pressure under each assumption. (b) Find the friction radius, the friction torque and the power lost under each. (c) If the pressure may not exceed 1.0 MPa under uniform pressure, how many such collars are needed, and what is then the pressure on each? (d) Which assumption would you use for a new bearing, and how much more torque does uniform pressure give than uniform wear, as a percentage of the uniform-wear torque?
1. Area seen along the axis: π (60² − 30²) = 8482 mm². Uniform pressure: p = 12 000 / 8482 = **1.415 MPa** everywhere. Uniform wear: p r = 12 000 / (2π × 30) = 63.662 N/mm, so 63.662 / 30 = **2.122 MPa** at 30 mm and 63.662 / 60 = **1.061 MPa** at 60 mm.
2. Uniform pressure: R_f = (2/3)(60³ − 30³)/(60² − 30²) = **46.67 mm**; M = 0.05 × 12 000 × 0.04667 = **28.00 N·m**. Uniform wear: R_f = (60 + 30)/2 = **45.00 mm**; M = 0.05 × 12 000 × 0.045 = **27.00 N·m**.
3. ω = 2π × 240/60 = 25.13 rad/s. Power lost: uniform pressure 28.00 × 25.13 = **704 W**; uniform wear **679 W**.
4. One collar may carry 1.0 N/mm² × 8482 mm² = 8482 N. 12 000 / 8482 = 1.41, so **2 collars**, each at 0.707 MPa. The friction torque stays 28.00 N·m (uniform pressure): the collars share the load, not add to it.
5. A new bearing: uniform pressure, the larger torque. It gives 100 × (28.00 − 27.00) / 27.00 = **3.7 %** more than uniform wear.
(ch:L78 to L81; f03:L6 to L11, L71.)

**F03-P002 (worked; M1, M2, M5).** A vertical shaft 100 mm across ends in a solid flat pivot. It carries 20 kN; μ = 0.06; 150 rev/min. Find, under each assumption, the pressure (for uniform wear, at the edge), the friction radius, the friction torque and the power lost. What happens to the pressure at the centre under uniform wear?
1. Solid face, r_o = 50 mm. Uniform pressure: p = 20 000/(π × 0.05²) = **2.546 MPa**; R_f = 2 r_o/3 = **33.33 mm**; M = 0.06 × 20 000 × 0.03333 = **40.00 N·m**.
2. Uniform wear: R_f = r_o/2 = **25.00 mm**; M = **30.00 N·m**. p r = 20 000/(2π × 50) = 63.662 N/mm: 63.662 / 50 = **1.273 MPa** at the edge, and **no limit at the centre**, although the load and the torque are finite.
3. ω = 15.71 rad/s: power lost **628 W** (uniform pressure) and **471 W** (uniform wear). Uniform pressure gives 33.3 % more: the largest difference any face can show.
(ch:L91 to L94; f03:L72 to L78.)

**F03-P003 (worked, new; M4).** A truncated conical pivot carries 15 kN. Its face runs from 25 mm to 50 mm radius at a half-angle of 60° to the axis; μ = 0.08; 200 rev/min. Find the normal force on the face, and the friction radius, friction torque and power lost under each assumption. Compare with a flat collar of the same radii.
1. Normal force: N = W / sin 60° = 15 000/0.8660 = **17 321 N**, larger than the load.
2. Friction radii as for a flat ring: uniform pressure (2/3)(50³ − 25³)/(50² − 25²) = 38.89 mm; uniform wear 37.50 mm.
3. Torque = μ W R_f / sin β. Uniform pressure: 0.08 × 15 000 × 0.03889 / 0.8660 = **53.89 N·m**; uniform wear 0.08 × 15 000 × 0.0375 / 0.8660 = **51.96 N·m**.
4. ω = 20.94 rad/s: **1.13 kW** and **1.09 kW**.
5. A flat collar of the same radii gives 46.67 and 45.00 N·m: the cone gives 1/sin 60° = 1.155 times as much under either assumption, and the ratio between the assumptions, 3.7 %, does not change.
(f03:L79 to L92.)

**F03-P004 (practice; M1, M2, M3).** A thrust bearing carries 30 kN on collars of 40 mm inner and 70 mm outer radius; μ = 0.04; 120 rev/min. The pressure may not exceed 0.4 MPa under uniform pressure. How many collars are needed, and what is the pressure on each? Find the friction torque and power lost under each assumption, and the uniform-wear pressures at the edges.
Hints: (1) "One collar may carry the allowed pressure times its area. Round the number of collars up." (2) "The collars share the load: the torque is μ W R_f whatever the number of collars."
Solution: area 10 367 mm²; one collar carries 4147 N; 7.23 → **8 collars**, at 3750 / 10 367 = **0.362 MPa**. Uniform pressure: R_f = 56.364 mm; ω = 12.566 rad/s. Uniform wear: p r = 3750 / (2π × 30) = 19.894 N/mm on each. Uniform pressure: **67.64 N·m**, **850 W**. Uniform wear: **66.00 N·m**, **829 W**; with 8 collars **0.497 MPa** at the inner edge and **0.284 MPa** at the outer (ch:L95 to L99; f03:L93 to L106).

**F03-P005 (practice; M1, M2, M5).** A collar carries 9 kN on a ring from 45 mm to 75 mm radius; μ = 0.05; 300 rev/min. Find, under each assumption, the pressure, the friction radius, the friction torque and the power lost. How much more torque does uniform pressure give than uniform wear, as a percentage of the uniform-wear torque (to two decimals)?
Hints: (1) "Uniform pressure: p = W / area; uniform wear: p r = W / (2π (r_o − r_i))." (2) "M = μ W R_f; P = M ω with ω in rad/s."
Solution: uniform pressure **0.796 MPa**, **61.25 mm**, **27.56 N·m**, **866 W**; uniform wear **1.061 MPa** inside and **0.637 MPa** outside, **60.00 mm**, **27.00 N·m**, **848 W**; uniform pressure 100 × 0.5625 / 27.00 = **2.08 %** more (ch:L100 to L103; f03:L107 to L113).

**F03-P006 (practice, new; M4).** A solid conical pivot of 40 mm outer radius and half-angle 45° carries 8 kN; μ = 0.10; 120 rev/min. Find the normal force, the friction torque and the power lost under each assumption.
Hints: (1) "The cone presses with W / sin β." (2) "Find the flat friction radius, then divide the torque by sin β."
Solution: N = **11 314 N**; uniform pressure R_f 26.67 mm, **30.17 N·m**, **379 W**; uniform wear R_f 20.00 mm, **22.63 N·m**, **284 W** (f03:L114 to L121).

**F03-P007 (practice, new; M2, M5).** Suppose the collar of the screw jack in Power screws and screw jack rubs on a ring from 15 mm to 25 mm radius under the 8000 N load, with μ = 0.12. Find its friction radius and friction torque under each assumption. That topic gave the friction radius as 20 mm and named no assumption: which assumption gives 20 mm for this ring? How much more torque does uniform pressure give than uniform wear, as a percentage of the uniform-wear torque (to two decimals)?
Hints: (1) "Friction radius under uniform wear is the mean radius." (2) "Under uniform pressure use (2/3)(r_o³ − r_i³)/(r_o² − r_i²)."
Solution: uniform wear **20.00 mm**, **19.20 N·m**, the same torque the jack topic uses; uniform pressure **20.42 mm**, **19.60 N·m**, 100 × (19.60 − 19.20) / 19.20 = **2.08 %** more (f03:L122 to L128, L401).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; rotation of parameter sets is left to faculty, FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f03_reference.py`; item wording is draft `[New]`. In the manuscript two pairs of slips that lie within each other's marking tolerance share one sentence (P104: 32.67 and 32.61 N·m; 616 and 615 W); a third torque slip of P104, 31.50 N·m (uniform wear and no sin β), lies inside the window of 31.55 and has its own sentence, the nearer value winning (3.6). The power and pressure fields have their own slip sentences.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F03-P101 | LO1 | "A collar carries 16 kN on a ring from 40 mm to 80 mm radius. Find the pressure if the faces are new (uniform pressure), and the pressures at the inner and outer edges once they have run in (uniform wear)." | 1.061 MPa; 1.592 MPa inner, 0.796 MPa outer (f03:L134, L136) | (1) "New faces: load / ring area." (2) "Run in: p × r = W / (2π (r_o − r_i)); then divide by each radius." | If 0.265 MPa: "That uses the diameters as radii in the area." If 0.796 inner and 1.592 outer: "Under uniform wear the pressure is highest at the inner edge, where the face rubs slowest." If 1.061 at both edges after running in: "Uniform wear does not mean uniform pressure: p × r is what stays the same." (f03:L138) |
| F03-P102 | LO1 | "A solid flat pivot of 50 mm radius carries 10 kN and has run in (uniform wear). What is the pressure at the centre, at 10 mm and at the edge? How much of the load is carried inside 10 mm?" | Without limit (no value); 3.183 MPa; 0.637 MPa; 2000 N (f03:L140) | (1) "p × r = W / (2π r_o)." (2) "Under uniform wear the load is spread evenly along the radius." | If a number for the centre: "At r = 0, p = (p × r)/0 has no limit. The load near the centre is still small." If 400 N: "That is the share under uniform pressure, which goes with area. Under uniform wear each millimetre of radius carries the same load." (f03:L141) |
| F03-P103 | LO2 | "A collar of 35 mm inner and 65 mm outer radius carries 18 kN; μ = 0.06; 360 rev/min. It has run in. Find the friction torque and the power lost. Then suppose the shaft has three such collars, which share the same 18 kN equally. What is the total friction torque?" | 54.00 N·m; 2.04 kW; with three collars 54.00 N·m (f03:L146, L398) | (1) "Run in: friction radius = (r_o + r_i)/2." (2) "P = M ω, with ω = 2π × 360/60." | If 55.62 N·m: "That is uniform pressure; a run-in collar is uniform wear." If 108 N·m: "Use radii, not diameters." If 19.44 kW: "Change rev/min to rad/s first." Three collars: if 162.0 N·m, "The three collars share the 18 kN. They do not each carry all of it."; if 18.00 N·m, "That is one collar. All three turn with the shaft, so add their torques." (f03:L144, L149, L398) |
| F03-P104 | LO2 | "A truncated conical pivot has a face from 30 mm to 60 mm radius at a half-angle of 75° to the axis. It carries 10 kN; μ = 0.07; 180 rev/min; the faces are new. Find the friction torque and the power lost." | 33.82 N·m (uniform pressure); 637 W (f03:L153) | (1) "New faces: uniform pressure friction radius." (2) "A cone presses with W / sin β, so divide the torque by sin 75°." | If 32.67 N·m: "That is the flat collar. A cone presses harder than the load: divide by sin β." If 31.55 N·m: "Divide by sin β, do not multiply." If 126.2 N·m: "Use sin β, the angle from the axis, not cos β." If 32.61 N·m: "New faces are uniform pressure, not uniform wear." If 31.50 N·m: "Check two things: new faces mean uniform pressure, and a cone divides by sin β." (f03:L155, L158, L399) |
| F03-P105 | LO3 | "Three bearings each carry 12 kN with μ = 0.05 and have an outer radius of 80 mm. Their inner radii are 12 mm, 32 mm and 44 mm. Without calculating, order them from the largest to the smallest difference between the uniform-pressure and the uniform-wear torques. Then, for each, find how much more torque uniform pressure gives than uniform wear, as a percentage of the uniform-wear torque." | Order 12, 32, 44 mm; 18.2 %, 6.1 %, 2.8 % (f03:L376, L383, L390) | (1) "The two assumptions agree when every part of the face is at nearly the same radius." (2) "Ratio = 4(1 + k + k²)/(3(1 + k)²), k = r_i/r_o." | If the order is reversed: "A ring whose hole is large has all its face at nearly one radius, so the two answers nearly meet. A small hole gives the widest spread of radii." For each percentage, the value got by dividing by the larger torque (15.4, 5.8, 2.7 %): "Divide by the uniform-wear torque." |
| F03-P106 | LO3 | "A collar from 20 mm to 100 mm radius carries 5 kN with μ = 0.1. It has worn for a long time. Which assumption fits, what is the friction torque, and what would the other assumption give? Where is the pressure highest, and how large is it there?" | Uniform wear; 30.00 N·m; uniform pressure 34.44 N·m (14.8 % more); at the inner edge, 0.497 MPa (f03:L165 to L169) | (1) "After long wear every part of the face wears at the same rate." (2) "Uniform wear R_f = (r_o + r_i)/2." | If 34.44 N·m as the answer: "That is uniform pressure, which fits new faces. A worn face has uniform wear." If "at the outer edge": "Under uniform wear p × r is constant, so p is largest at the smallest radius." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − x| ≤ atol + rtol·|x| (master S4 form), where x is the **unrounded** value of the model (the window is centred on x, not on the printed figure), with the answer entered in the unit printed beside the field. The rule marks both the practice problems and the assessment items, and the learner reads it at the head of each section. Proposed values `[New]`, pending FF-15:

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| torque | 0.005 N·m | 0.01 | 54.0 N·m; 33.8 N·m | 55.62 for 54.00 (P103, 3 % off); 32.67 and 32.61 for 33.82 (P104) |
| power | 0.5 W (0.0005 kW) | 0.01 | 637 W; 2.04 kW | 19.44 kW (P103) |
| pressure | 0.0005 MPa | 0.005 | 1.06 MPa; 0.80 MPa | 0.265 for 1.061 (P101) |
| radius or size | 0.05 mm | 0.002 | 46.7 mm | 46.67 against 45.00 (P001) |
| force | 0.5 N | 0.005 | 17 321 N; 2000 N | 12 990 for 17 321 (P003); 400 for 2000 (P102) |
| percent difference | 0.05 (0.005 when the answer is below 1 %; no field of this revision is) | 0.005 | 3.7 %; 18.2 % | 33 % for 3.7 %; 3.6 % for 3.7 % (dividing by the larger torque) |
| percent difference asked to two decimals (P005, P007) | 0.03 point | 0 | 2.08; 2.07; 2.1 | 2.04 (dividing by the larger torque) |
| collars, starts or counts | exact whole number | — | 8 | 7 (P004) |

A choice ("Uniform pressure", "Uniform wear"; "inner edge", "outer edge"; "no limit") is marked separately from any number; an order (P105) is marked exactly. Every printed answer lies inside its window (checked for all fields on 24 December 2026). **Slip matching:** when an answer is not accepted, a slip sentence shows if the answer is within that field's tolerance (same atol and rtol, centred on the slip value) of a listed slip value; if more than one is, the nearest slip wins; an accepted answer never shows a slip sentence. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.3 heading 9, draft): "Friction torque is μ times the load times the friction radius. Say which assumption gave the radius."
- **Formula and condition sheet.**

| Quantity | Uniform pressure (new faces) | Uniform wear (run-in faces) |
|---|---|---|
| What is assumed | p is the same everywhere | p × r is the same everywhere |
| Pressure | p = W / (π (r_o² − r_i²)) | p r = W / (2π (r_o − r_i)); highest at the inner edge; no limit at the centre of a solid face |
| Friction radius | R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²) | R_f = (r_o + r_i)/2 |
| Solid face | 2 r_o / 3 | r_o / 2 |
| Torque (one pair of faces) | M = μ W R_f | M = μ W R_f |
| Cone of half-angle β | M = μ W R_f / sin β; normal force W / sin β | same |
| Power lost | P = M ω, ω = 2π n / 60 | same |
| Several equal collars | each carries W / n_c; total torque unchanged | same |

Uniform pressure gives the larger torque: 4/3 of the uniform-wear torque for a solid face, nearly the same for a narrow ring.

- **Limitations** (FE2, FE3): two ideal pressure laws, and a real face lies between them; one μ, the same everywhere, at rest and turning; no oil film, heat or wear rate; nothing about strength or life. The coefficients are teaching values.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Friction clutches (F04), linked by title with its true status (not labelled available): "A clutch is a set of these faces, chosen to grip instead of to slip." Back link: Power screws and screw jack, "where the collar's friction radius was given".
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the face seen along the shaft as a ring, with the pressure strip beside it (radius across, pressure up) and, for the cone in More, a section through the axis; instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip (both torques with their names) right. Mobile: ring, strip, instruction, sentence, observation, controls, More. Advanced (More): numbers, equations, the thin-ring table, the sweep table, the cone |
| Parameter schema | No numeric input in the Experiment. A001: two choices; A002: the thin ring by drag or arrow keys (1 mm per step) and the assumption choice; A003: inner radius by steps (5 mm); each commit is one case; hidden effective values (W, r_o, μ, N, face, β) are listed in More and exported |
| Diagram | The ring drawn to scale with the hole, the shaft's turning arrow, friction arrows round the face (dotted, with the "sliding" badge), the thin ring of A002 highlighted at the cursor, both friction radii as labelled circles; all positions and lengths from model outputs and queries only (master U7, A3). Text alternative from the model, for example: "Collar from 30 to 60 mm. Uniform pressure: 1.415 MPa everywhere, friction radius 46.7 mm, 28.00 N·m. Uniform wear: 2.122 MPa at the inner edge, 1.061 MPa at the outer edge, friction radius 45.0 mm, 27.00 N·m." |
| Visualization policy (U7) | `2d-only`: a ring seen along the axis with its pressure strip shows everything the objectives need (plan 6.3 heading 10); the cone needs only a section through the axis. A 3D view would show nothing the section does not. No 3D dependency or asset |
| Plot | Pressure strip: x radius from 0 to r_o in mm, y pressure in MPa on the fixed scale of the activity (2.8); both curves always drawn, the leading one heavier, each labelled with its name (FP2); the solid-face uniform-wear curve clipped at the top with "no limit" (FP4). A003 More: the ratio of the two torques against r_i/r_o, from the model at the 12 committed cases. Table alternative with the same points |
| Playback | None: the model has no time coordinate (2.8). Reduced motion: nothing changes, since nothing is animated; the turning arrow is static |
| Construction | Not applicable: no graphical construction method is taught in F03 (L3) |
| Compare, feedback, saved observation | Both assumptions are always side by side (FP2); A003's table in More compares the cases with the changed input named (U5). The learner may save an observation with the run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F03"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-axial-v1"; `parametersSI` (every key of 2.2 present for the run, including hidden effective values); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, with both pressure laws named, "one μ, at rest and turning", "factored uniform-pressure form", "query interval [r_i, r_o]"); `upstream` (F01 identity and version, once approved); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5 under both assumptions, each a Numeric with its status and, where not valid, its reason; the centre pressure of a solid face under uniform wear is an empty value with status `singular` and reason `f03.centre-pressure-unbounded`, never a number); `sampling` (coordinate "r", unit "m", start r_i, end r_o, intervals 100, endpoints included, step); `cursor` (r and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,load_N,inner_radius_m,outer_radius_m,mu,speed_rev_per_min,face,half_angle_rad,collars,allowed_pressure_Pa,friction_radius_uniform_pressure_m,friction_radius_uniform_wear_m,torque_uniform_pressure_N_m,torque_uniform_wear_N_m,power_uniform_pressure_W,power_uniform_wear_W,pressure_uniform_pressure_Pa,inner_pressure_uniform_wear_Pa,outer_pressure_uniform_wear_Pa,torque_ratio,face_state,status,reason`. (2) The pressure strip at the export grid plus the cursor row marked in `row`: `row,r_m,pressure_uniform_pressure_Pa,pressure_uniform_wear_Pa,load_per_radius_uniform_pressure_N_per_m,load_per_radius_uniform_wear_N_per_m,torque_per_radius_uniform_pressure_N,torque_per_radius_uniform_wear_N,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs (W, r_i, r_o, μ, n, face, β, collars), the ring and pressure strip at the cursor, the learner's observation, results under both assumptions side by side (friction radii, torques, powers, pressures, ratio), assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). The same cases as pure data are in `draft/fixtures.json`, written by `reference/make_fixtures.py`, never by hand. Full-precision values are in f03 output; the chapter output prints two to six decimals and is cited where it holds the number (finding 5.5-F2). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ μ W r_o for torques (N·m), 1 × 10⁻⁹ μ W r_o ω for powers (W), 1 × 10⁻¹² m for radii, 1 × 10⁻⁹ W/r_o² for pressures (Pa), 1 × 10⁻¹² for ratios and quotients, 1 × 10⁻⁹ W for forces (N), 1 × 10⁻⁹ W/r_o for load per radius and pressure times radius (N/m), 1 × 10⁻⁹ μ W for torque per radius (N·m per m), 1 × 10⁻¹² rad/s for angular speed, 1 × 10⁻¹² m² for areas and 1 × 10⁻¹² m for face width and effective radius; each numeric entry of `draft/fixtures.json` carries its own `atol` and `rtol`, evaluated from these for that case; counts are exact (both 0); states, statuses and codes must match exactly. Inputs are SI (radii in m; the speed in rev/min as the model's input). Unless stated: `face` `flat`, `collars` 1, no `allowedPressurePa`. "up" is uniform pressure and "uw" uniform wear.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F03-F0 | Starter hand-check: W = 1000, r_i = 0.02, r_o = 0.04, μ = 0.1, n = 0 | R_f up 0.0311111111111111, uw 0.03; M up 3.11111111111111, uw 3; power 0 and 0; ratio 1.03703703703704 | ch:L104 to L106; f03:L172 to L179 | Starter check kept; executed 22 December 2026, correct |
| F03-F1 | Preset: W = 12000, r_i = 0.03, r_o = 0.06, μ = 0.05, n = 240 | ω = 25.1327412287183; R_f up 0.0466666666666667, uw 0.045; M up 28, uw 27; P up 703.716754404114, uw 678.584013175395; p up 1414710.60526129; uw C = 63661.9772367581, inner 2122065.90789194, outer 1061032.95394597; ratio 1.03703703703704; `faceState` `ring` | ch:L78 to L81; f03:L6 to L11 | Ordinary nominal case |
| F03-F2 | F1 with r_i = 0 (solid) | R_f up 0.04, uw 0.03; M 24 and 18; P 603.18578948924 and 452.38934211693; p up 1061032.95394597; uw inner `singular` `f03.centre-pressure-unbounded`, outer 530516.476972985; ratio 1.33333333333333 (4/3); `faceState` `solid-centre-pressure-unbounded` | ch:L82 to L85; f03:L12 to L17 | Named boundary state |
| F03-F3 | F1 with r_i = 0.055 | R_f up 0.057536231884058, uw 0.0575; M 34.5217391304348 and 34.5; P 867.625936330538 and 867.079572390783; p up 6642988.92905302; uw inner 6944942.97128271, outer 6366197.72367582; ratio 1.00063011972275 | ch:L86 to L89; f03:L18 to L23 | Narrow ring |
| F03-F4 | A002: F1, query r = 0.03, 0.0303, 0.045, 0.06 | up: p 1414710.60526129 at all; load per radius 266666.666666667, 269333.333333333, 400000, 533333.333333333; torque per radius 400, 408.04, 900, 1600. uw: p 2122065.90789194, 2101055.35434845, 1414710.60526129, 1061032.95394597; load per radius 400000 at all; torque per radius 600, 606, 900, 1200 | f03:L28 to L32, L210 to L214 | Activity A002; pressure strip |
| F03-F5 | A003: F1 with r_i = 0, 0.005, …, 0.055 (12 cases) | Friction radii, torques and ratios as printed; the ratio falls strictly at every step from 1.33333333333333 to 1.00063011972275 | f03:L33 to L46 | Activity A003 sweep |
| F03-F6 | F1 with `face` `conical`, β = 60° (π/3 rad) | N = 13856.406460551; face width 0.0346410161513775; effective radius up 0.0538860251243651, uw 0.0519615242270663; M 32.331615074619 and 31.1769145362398; P 812.58211517693 and 783.561325349182; pressures as F1; ratio as F1 | f03:L48 to L54 | Cone in A003 More |
| F03-F7 | F1 with `face` `conical`, β = 30° | N = 24000; M 56 and 54; P 1407.43350880823 and 1357.16802635079 | f03:L55 to L61 | Cone in A003 More |
| F03-F8 | P001 (c): F1 with `allowedPressurePa` 1 × 10⁶ | face area 0.00848230016469244; quotient 1.41471060526129; `collarsNeeded` 2; with `collars` 2: p up 707355.302630646 | f03:L71 | Sizing |
| F03-F9 | P002: W = 20000, r_i = 0, r_o = 0.05, μ = 0.06, n = 150 | R_f 0.0333333333333333 and 0.025; M 40 and 30; P 628.318530717959 and 471.238898038469; p up 2546479.08947033; uw inner `singular`, outer 1273239.54473516 | ch:L91 to L94; f03:L72 to L78 | Worked case |
| F03-F10 | P003: W = 15000, r_i = 0.025, r_o = 0.05, μ = 0.08, n = 200, `conical` β = 60° | N = 17320.5080756888; R_f 0.0388888888888889 and 0.0375; M 53.8860251243651 and 51.9615242270663; P 1128.58627107907 and 1088.27961854053; p up 2546479.08947033; uw inner 3819718.63420549, outer 1909859.31710274 | f03:L79 to L86 | Worked cone |
| F03-F11 | P003 as a flat face (`face` `flat`) | M 46.6666666666667 and 45; P 977.384381116824 and 942.477796076938 | f03:L87 to L92 | Cone against flat |
| F03-F12 | P004: W = 30000, r_i = 0.04, r_o = 0.07, μ = 0.04, n = 120, `allowedPressurePa` 4 × 10⁵ | area 0.0103672557568463; one collar 4146.90230273853 N; quotient 7.23431559508615; `collarsNeeded` 8; R_f 0.0563636363636364 and 0.055; M 67.6363636363636 and 66; P 849.943612462111 and 829.380460547706 | ch:L95 to L99; f03:L93 to L100 | Practice case; sizing |
| F03-F13 | P004 with `collars` 8 | M and P as F12; p up 361715.779754307; uw inner 497359.197162173, outer 284205.255521242 | ch:L97, L98; f03:L101 to L106 | Several collars: torque unchanged |
| F03-F14 | P005: W = 9000, r_i = 0.045, r_o = 0.075, μ = 0.05, n = 300 | R_f 0.06125 and 0.06; M 27.5625 and 27; P 865.901475145687 and 848.230016469244; p up 795774.715459477; uw inner 1061032.95394597, outer 636619.772367581; ratio 1.02083333333333 | ch:L100 to L103; f03:L107 to L113 | Practice case |
| F03-F15 | P006: W = 8000, r_i = 0, r_o = 0.04, μ = 0.1, n = 120, `conical` β = 45° | N = 11313.7084989848; R_f 0.0266666666666667 and 0.02; M 30.169889330626 and 22.6274169979695; P 379.126010722847 and 284.344508042135; uw inner `singular` | f03:L114 to L121 | Practice cone, solid |
| F03-F16 | P007: W = 8000, r_i = 0.015, r_o = 0.025, μ = 0.12, n = 0 | R_f 0.0204166666666667 and 0.02; M 19.6 and 19.2; power 0; p up 6366197.72367581; uw inner 8488263.63156775, outer 5092958.17894065 | f03:L122 to L128 | Practice case; F02's collar value |
| F03-F17 | P101: W = 16000, r_i = 0.04, r_o = 0.08, μ = 0.05, n = 0 | p up 1061032.95394597; uw inner 1591549.43091895, outer 795774.715459477; M 49.7777777777778 and 48 | f03:L131 to L138 | Assessment answer |
| F03-F18 | P102: W = 10000, r_i = 0, r_o = 0.05, μ = 0.1, n = 0; query r = 0, 0.01, 0.05 | uw C = 31830.9886183791; query p at 0 `singular`, at 0.01 3183098.86183791, at 0.05 636619.772367581; load per radius 200000 at every r (so 2000 N inside 10 mm) | f03:L139 to L141 | Assessment answer; singular query |
| F03-F19 | P103: W = 18000, r_i = 0.035, r_o = 0.065, μ = 0.06, n = 360 | R_f 0.0515 and 0.05; M 55.62 and 54; P 2096.82460071197 and 2035.75203952619; with `collars` 3 the same torques, the pressures of one of three collars | f03:L142 to L149, L391 to L398 | Assessment answer |
| F03-F20 | P104: W = 10000, r_i = 0.03, r_o = 0.06, μ = 0.07, n = 180, `conical` β = 75° | N = 10352.7618041008; M 33.819021893396 and 32.6111996829176; P 637.473544391312 and 614.706632091623 | f03:L150 to L158 | Assessment answer |
| F03-F21 | P105: W = 12000, r_o = 0.08, μ = 0.05, r_i = 0.012, 0.032, 0.044 | ratios 1.18210459987398, 1.06122448979592, 1.02809573361082 | f03:L369 to L390 | Assessment answer |
| F03-F22 | P106: W = 5000, r_i = 0.02, r_o = 0.1, μ = 0.1, n = 0 | M 34.4444444444444 and 30; uw inner 497359.197162173, outer 99471.8394324346; ratio 1.14814814814815 | f03:L163 to L169 | Assessment answer |
| F03-F23 | Very narrow ring: F1 with r_i = 0.059999 | R_f up 0.0599995000013889 (factored form), uw 0.0599995; ratio 1.00000000002315 | f03:L180 to L187, L220 | Narrow limit; cancellation guard |
| F03-F24 | F1 with μ = 0 | M 0 and 0; P 0 and 0; R_f as F1; ratio `unsupported` `f03.no-friction` | f03:L188, L189 | Zero friction |
| F03-F25 | F1 with n = 0 | ω 0; friction radii and M as F1; P 0 and 0; state "Shaft at rest" | f03:L190, L404 to L410 | Shaft at rest |
| F03-F26 | F1 with `conical` β = 90° and β = 10° | β = 90°: every output of 2.5 equal to F1 (difference 0; N = W, face width r_o − r_i); β = 10°: N = 69105.2457977236, M 161.245573528022 and 155.486803044878 | f03:L191 to L198, L226, L411 to L418 | Cone limits |
| F03-F27 | F2 (solid, uw), query r = 1e−3, 1e−6, 1e−9 | p 31830988.6183791, 31830988618.3791, 31830988618379.1 Pa (growing without limit); load per radius 200000 N/m at each | f03:L199 to L202 | Named boundary state, approach |
| F03-F28 | Property sweep r_i/r_o = 0 to 0.999 | ratio ≥ 1 everywhere (smallest 1.00000008341673 at 0.999); 4/3 at 0; (3) at k = 0.5 gives 1.03703703703704 | f03:L203 to L205 | Comparison property |
| F03-F29 | F1 with W = 24000 | M 56 and 54; ratio unchanged 1.03703703703704; radii unchanged (0.0466666666666667 and 0.045) | f03:L206, L207, L419 to L425 | Scaling |
| F03-F30 | F1 with r_i = 0.06 (= r_o); r_i = 0.07 | `invalid-input`, `f03.zero-width`; `invalid-input`, `f03.radii-reversed` | by rule (2.6) | Cross-field constraints |
| F03-F31 | F1 with, one at a time: W = 0; μ = −0.01; r_i = −0.001; n = −1; r_o = 0.6; β = 5° (`conical`); `collars` 21; μ = 1.01 | `f03.load-not-positive`; `f03.mu-negative`; then `f03.out-of-range` with the field | by rule (2.2, 2.6) | Single-field domains |
| F03-F32 | F1 with W = NaN; without `mu`; extra key `radius`; `collars` 1.5; `face` `flat` with `halfAngleRad`; `conical` without it; `conical` with `collars` 2; and a query at r = 0.029 and r = 0.061 | `invalid-input`, `f03.not-valid` for each input; queries `unsupported`, `f03.radius-outside-face` | by rule (master S2; 2.6, 2.8) | Non-finite, missing, unknown keys; query domain |
| F03-F33 | `onePair`: W = 3200, μ = 0.3 on (r_i, r_o) = (0.08, 0.12), flat; (0, 0.12), flat; (0.08, 0.12), `conical` β = 20° | flat: M up 97.28, uw 96; p up 127323.954473516, uw inner 159154.943091895, outer 106103.295394597. Solid: M 76.8 and 57.6; uw inner `singular`. Cone: N = 9356.17408052188, M 284.427692047865 and 280.685222415656. Twice the flat and solid torques are F04's two-pair capacities (192, 194.56; 115.2, 153.6); the cone values are F04's A002 step | f03:L306 to L321; f04:L7, L9, L41, L150 | Consumption contract for F04 (2.7) |

Coverage of the template's categories: ordinary source-style cases F9 to F22 (new numbers, no source); independently derived nominal F0, F1, F3, F6; limit and zero F2, F23, F24, F25, F26; invalid cross-field F30, F32; invalid single-field F31, F32; singular F2, F9, F15, F18, F27 (the named centre-pressure state); branch: none (2.6); event: none; infeasible: none (the faces cannot lose contact under an axial load); unsupported F24, F32; boundaries on both sides F2 with F5 (r_i = 0 and 5 mm), F23 (r_i → r_o) with F30 (r_i = r_o), F26 (β = 90° with the flat face); symmetry and property F13 (collars), F28, F29; consumption contract F33; energy: power = M ω and route C of 5.2; grid convergence: not applicable (no numerical method in the model), replaced by the route agreement of 5.2; exact and approximate agreement: not applicable.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f03_reference.py`, exit 0 in about 3 s, output byte-identical on a second run. Largest disagreement between routes, per quantity (f03:L218 to L226): friction torque, closed form against the three-dimensional facet sum, 2.2 × 10⁻¹³; axial load recovered from the pressure, 1.5 × 10⁻¹⁴; total normal force, W / sin β against the facet sum, 9.0 × 10⁻¹³; power lost, M ω against the sum of μ dN times the sliding speed, 1.2 × 10⁻¹³ (route C uses route B's facet forces, so it checks the power formula and not the force sum); the spread of p × v over the facets under uniform wear, 5.8 × 10⁻¹⁶ (the wear rate is the same everywhere); a cone at 90° against the flat face, 0. The two algebraic forms of the uniform-pressure friction radius differ by 1.7 × 10⁻¹² for a ring 1 µm wide, from cancellation in the difference-of-cubes form (5.5-F12). Section 8 of f03 output confirms that 75 of 75 cited chapter values print the same digits as this script (f03:L228 to L304).

**Executed for revision 0.3** (24 December 2026, `py -3.11 -B`): `reference/f03_reference.py`, exit 0, output byte-identical on a second run, lines 1 to 304 unchanged from revision 0.2; `reference/make_fixtures.py`, 34 fixtures in `draft/fixtures.json`, byte-identical on a second run; the answer checker of the authoring session on `draft/content.md` against f03 and ch output: 73 of 73 answer fields and 57 of 57 bold numbers found. These are document checks, not tests of the application.

**Executed for the audit repair** (24 December 2026, `py -3.11 -B`): the reference script, exit 0, byte-identical on a second run, section 11 appended (lines 1 to 366 unchanged, "end of output" moved to the end); `make_fixtures.py`, 34 fixtures, byte-identical on a second run; the answer checker on `draft/content.md`: 74 of 74 answer fields and 57 of 57 bold numbers found; a script check that every printed answer is the rounding of the unrounded value and lies inside its window, and that no listed slip value does; a script check of the displayed working. Not tests of the application.

**Executed for runtime wave 2 stage A** (24 December 2026, `py -3.11 -B`): `reference/f03_reference.py` and `reference/make_fixtures.py`, each byte-identical on a second run. Section 12 was appended to the reference output (the earlier lines unchanged, "end of output" moved to the end). The `fixtures` array of `draft/fixtures.json` is unchanged; a `lesson` block of 225 values was added beside it.

**Property tests** (written in `tests/model.test.ts` in runtime wave 1 and run locally on 24 December 2026; not a qualification): the pressure integrates to W under both assumptions; uniform pressure never gives less torque than uniform wear, with equality only in the limit r_i → r_o; ρ depends only on r_i/r_o; every torque scales with W and μ, and power with ω; the number of collars changes the pressures and no torque; a cone's torques equal the flat face's divided by sin β and tend to it as β → 90°; the uniform-wear pressure times the radius is the same at every query radius; the solid-face uniform-wear centre pressure is never a number.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; every torque in a sentence carries its assumption's name (FP2); no sentence averages the two assumptions; no sentence calls a bearing safe, cool or long-lived (FE3).

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (no numbers, X1 counts); A001 both choices and the solid face in More (strip clipped with "no limit"); A002 the thin ring by drag and by keyboard; A003 r_i = 0 and 55 mm, and the cone in More; keyboard-only route; mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and both CSV tables, with the empty singular cell); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C6 | A001 | P001, P002; P004, P005 | P101, P102 | F1, F2, F3, F9, F10, F12, F13, F17, F18, F25, F26, F27 |
| LO2 | C3, C4, C5 | A002 | P001, P002, P003; P004, P005, P006, P007 | P103, P104 | F0 to F16, F19, F20, F23, F24, F26 to F29 (F33 is the contract with F04, not an objective) |
| LO3 | C7 | A003 | P001, P002; P005, P007 | P105, P106 | F1 to F3, F5, F7, F21, F22, F24, F28 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference script, and the neighbour drafts F01, F02, F04 and F07, including what those drafts ask of F03. None of them is edited here; each is for its owner's next draft or for faculty.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1, W2, P1, P2; master L4 reserves `<topicId>-Pnnn` for problems, so "F03-P1" and "F03-P001" could be read as one ID | plan 6.3 heading 8; master L4 | F03-P001 to F03-P007 and F03-P101 to F03-P106, with a mapping (3.4) |
| 5.5-F2 | The chapter output prints two to six decimals, too few for a 1e−9 relative fixture tolerance | plan appendix B | `reference/f03_reference.py` prints full precision and checks 75 cited chapter values at their printed digits (f03:L228 to L304) |
| 5.5-F3 | The plan puts conical and truncated conical pivots out of scope (6.3 heading 5; FF-1 lists them). The task brief of 22 December 2026 for this file asks for the conical pivot | plan 6.3 heading 5; FF-1 | Included (C6, M4, P003, P006, P104, F6, F7, F10, F15, F20, F26) and marked removable (WD-1) |
| 5.5-F4 | The plan gives the cone factor W / sin β to F04 (6.4 heading 5, "Cone clutch ... M = μ W R_f / sin β"; FE2 row "Cone clutch torque with W / sin β (F04)"). With conical pivots in F03, one equation would have two owners (master P2, FM1) | plan 6.4 heading 5; FE2; FM1; F04 5.5-F4, WD-1 | WD-1: F03 owns the face integral including the cone factor, F04 consumes it and keeps the number of pairs, capacity, the engaging force (O-08) and slip. F04's draft 0.2 accepts this; the plan's assignment still needs the owner. Reversal: F03 drops cones |
| 5.5-F5 | Master L2 asks for one worked and one practice case per distinct method. The plan's multi-collar sizing (P1) has no worked case, and the pressure distribution, which LO1 asks for, has no practice case of its own | plan 6.3 headings 2, 8 | P001 (c) works the sizing; P004 and P005 practise the pressures |
| 5.5-F6 | **Against F02 (draft 0.2):** FP2 says every friction torque of a ring is shown with its assumption's name. F02's collar torque μ_c W R_c named none. Its preset R_c = 20 mm is the uniform-wear radius of a ring from 15 to 25 mm, or the uniform-pressure radius of a slightly different ring; the learner could not tell which | F02 2.4 (4), C6; plan FP2 | **Answered by F02 revision 0.3** (its 5.5-F21): R_c is stated as a given friction radius, neither assumption is made in F02, μ_c W R_c holds under either, and the learner is pointed to F03. Accepted here; P007 asks which assumption gives 20 mm for one possible ring |
| 5.5-F7 | FM3 names the solid face under uniform wear as `valid` with "the centre pressure Not defined"; master S2 has no "not defined" value. The plan does not say what the query or the export carries at r = 0 | plan FM3, FP4 | The run is `valid`; the centre pressure (output and query) is `singular` with `f03.centre-pressure-unbounded` and an empty export cell; the named state `solid-centre-pressure-unbounded` (2.5, 2.6, 4.1) |
| 5.5-F8 | The plan's Activity 2 "thin ring that the learner moves" gives each ring's share of "load and torque" but not per what width; a share of a ring of zero width is zero | plan 6.3 heading 7 | Shares are per millimetre of radius (load per radius, torque per radius), from `query(r)` (2.5, 2.8) |
| 5.5-F9 | **Against F01 (draft 0.2):** F01 2.7 offered F03 "item 1: the limit μN on a rubbing face, sliding friction during slip", but F01's model is a block on a plane with separate μs and μk and a mass input; it has no function for a face element | F01 2.7; plan FM1 | **Answered by F01 revision 0.3** (its 5.5-F21, 5.5-F23): the F03 row is a concept edge in words, no function is offered; F01 keeps μs and μk, and one μ is the case μs = μk = μ. WD-2 stands; the one-μ limitation is stated (2.1, 3.7) |
| 5.5-F10 | FA1 asks for one force scale per activity. The friction on a face is a distribution round the axis, not one force; drawing each element's friction on the load's force scale would make them all near zero | plan FA1, FA2 | Friction drawn as a torque strip with its own labelled scale; the force scale carries W and, on a cone, N (3.3) |
| 5.5-F11 | The plan's sentence "Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge" is true for the preset (60/30) only; it is ro/ri in general | plan 6.3 heading 7 | Kept for the preset with the numbers; the general rule in More (f03:L26) |
| 5.5-F12 | FP3 writes R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²). Evaluated as written, it loses digits for a narrow ring (1.7 × 10⁻¹² relative for a ring 1 µm wide at 60 mm, f03:L220). The factored form (2/3)(r_o² + r_o r_i + r_i²)/(r_o + r_i) is the same quantity without the loss | plan FP3 | The model uses the factored form; the learner sees the plan's form (2.1, 3.2) |
| 5.5-F13 | FE2 says "a real face lies between them". Which assumption leads for which device is FF-6; the plan leads with uniform wear for a clutch and a worn bearing and with uniform pressure for a new one | plan FE2; FF-6 | Both always shown side by side (FP2); the Solved problems name the leading one by the faces' state (new or run in), never by device type |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F14 | Master L1 asks the Introduction for an estimated effort; none exists | — | No duration shown (1.1, 3.1); for the owner |
| 5.5-F15 | At rest (n = 0) the torque is the torque to start turning, which would use the static μ; with one μ the model gives the same value at rest and turning | — | Stated (2.4 "The friction law", 2.6 "Shaft at rest"); for faculty (FF-1) |
| 5.5-F16 | The two pressure-strip scales (2.8) and the force scale ("10 kN") are unmeasured proposals | — | Kept as `[New]` |

Findings of revision 0.3 (requests of the sibling drafts, and errors found while writing the manuscript):

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F17 | F07 5.5-F17: F03 2.7 item 4 owned "the power lost M ω", the same relation as F07's heat rate and F04's slip heat; it is general mechanics, and master P2 asks for one owner | F07 2.7, 5.5-F17 | **Adopted:** F03 withdraws the claim. P = M ω is a prior skill of 1.1; F03 still computes `powerLostW` for its own torques (2.7, WD-5). Whether a chapter rule should name an owner is for consolidation (FW-11) |
| 5.5-F18 | F04 5.5-F5: F03's `collars` shares the load, so calling F03 with `collars` = n for a clutch would give the right total torque and the wrong pressure on each pair | F04 5.5-F5 | **Adopted:** 2.7 says `collars` is for thrust bearings only; `onePair` has no `collars` |
| 5.5-F19 | F04 2.7 consumes the friction radius, the pressures, the centre-pressure state and the cone factor of one pair and says it will import F03's functions. F03 offered only `solve`, which needs a speed of at most 10 000 rev/min; F04 allows 20 000 | F04 2.2, 2.4, 2.7, 6 | **Adopted:** candidate pure entry `onePair` with contract fixture F33 (WD-6). No equation changes |
| 5.5-F20 | The symbol N stood for the shaft speed and for the normal force in the same topic; FL1 keeps N for the normal force and n for rev/min | plan FL1 | **Corrected:** speed is n in 2.2 to 3.7, 5.1 and the manuscript. F04's draft 0.3 now uses n for speed too |
| 5.5-F21 | C1 said that pieces far from the axis give more torque. For pieces of equal area under uniform wear this is untrue: p r is constant, so each gives the same torque | 2.4, C1 | **Corrected:** the statement is about the same force farther out, and about thin rings of equal width, which holds under both assumptions (f03:L28, L32) |
| 5.5-F22 | The plan's assessment blueprint for LO1 asks the learner to match two pressure curves to the two names; P101 and P102 are numeric | plan 6.3 heading 9 | **Not adopted:** the names are practised in the C2 quick check and A001, and P102 rejects the uniform-pressure value; a matching item is for faculty (FF-15) |
| 5.5-F23 | 2.8 reset the A002 ring to the uniform-pressure friction radius on a new case, but the A002 task contract starts it at the inner edge | 2.8, 3.3 | **Corrected:** 2.8 follows the task contract |
| 5.5-F24 | 2.8 set the pressure scale by the uniform-wear pressure at 0.1 r_o. For the solid face that is 5.3 MPa, below the finite 6.945 MPa of A003, which would then be drawn as "no limit" | 2.8, FP4; f03:L35, L45 | **Corrected:** one scale per activity that holds every finite value |
| 5.5-F25 | The cone sentence said the faces are pressed with more than the load; at β = 90°, which the domain allows, they are pressed with exactly the load | 2.2, 2.6 | **Corrected:** the sentence is for β < 90° |
| 5.5-F26 | F03-FIG1 was described as a section through the axis (3.1) and as the ring seen along the axis (3.2 C1) | 3.1, 3.2 | **Corrected:** one figure with two views |
| 5.5-F27 | 3.6 had no tolerance for a force, though P003, P006 and P102 ask for one, and its percent tolerance accepted 3.6 % for 3.7 %, the value got by dividing by the larger torque | 3.6; f03:L334 to L335 | **Corrected:** a force row, and a percent relative tolerance of 0.005 with an absolute one of 0.005 below 1 %. For P005 and P007 (2.08 %) that still accepted 2.04 %: see 5.5-F28 |
| 5.5-F28 | Audit: the 0.05-point window accepted 2.04 % in P005 and P007, and P105 as first written used the lesson's own collar, so its three answers were already printed, and 0.28 % was marked wrong when worked from the two-decimal torques if the window was centred on the printed value | 3.4, 3.5, 3.6 | **Corrected:** P005 and P007 ask two decimals with 0.03 point; P105 has new data (r_o 80 mm; r_i 12, 32, 44 mm), whose ratios k = 0.15, 0.40, 0.55 are not in the A003 sweep and whose slips are all told apart; the window is stated as centred on the unrounded value |

Findings of runtime wave 1 (24 December 2026), from writing `model.ts` and its tests. No fixture, reference script or earlier expected value changed.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F29 | The fixtures ask for `oneCollarLoadN` and `collarsNeededQuotient`; 2.5 named neither (it gave "the unrounded quotient" without a key) | 2.5; F8, F12 | Both added to 2.5; the model returns them under these names |
| 5.5-F30 | No code for a snapshot the model does not take or for a query radius that is not finite; no order among the refusal codes; silent on rounding at the edges and on the query of a run that failed | 2.6, 2.8 | `f03.unsupported-snapshot`, `f03.not-valid`, the order of 2.6, 8 machine epsilon at the edges; a failed run's query returns the run's status and diagnostics |
| 5.5-F31 | 0 ≤ r_i < r_o allows a hole so small that C/r_i overflows; a run may not hold a number that is not finite | 2.2, 2.5 | That pressure is `singular`, `f03.centre-pressure-unbounded` (2.5). A smallest hole above zero in the domain would remove the case; not proposed here |
| 5.5-F32 | "Rounded up" with no band: a load that is exactly a whole number of collars can give one collar more from the last bit of the quotient | 2.4, 2.5 | A band of 1 × 10⁻¹² of the quotient, the tolerance of 5.1 for quotients (2.5). No fixture is near a whole number |
| 5.5-F33 | Silent on `allowedPressurePa` with a conical face, which 2.2 does not forbid and 2.5 gives no sizing for | 2.2, 2.5 | Accepted; the three sizing outputs are omitted |
| 5.5-F34 | Open for wave 2 (manifest and screens): 1.1 gives the difficulty as "introductory to intermediate" and the manifest takes one value; no duration is measured; the model gives no narrow-ring state (2.6, r_i/r_o ≥ 0.9) and no sentences | 1.1, 2.6, 5.5-F14 | Manifest: `intermediate` (four of the seven problems), `estimatedMinutes` 1 as an unmeasured placeholder that must not be shown, `modelDependencies` empty (the F01 edge is in words). The narrow-ring sentence is chosen by wave 2 from the run's radii (superseded by 5.5-F35) |
| 5.5-F35 | The manifest needs a positive whole number of minutes and master L1 asks the Introduction for an estimated effort; a placeholder of 1 would be printed as a figure | master L1, U2; 1.1 | **Coordinator's decision, 24 December 2026, provisional and for the owner:** `estimatedMinutes` is 45, the planning figure F07 and F08 use, unmeasured and marked `[New]`. It reverses, provisionally, the earlier "no estimate" position of this section and of the change log; master U2's "do not invent duration" concerns the approved duration of the title bar |

Findings of runtime wave 2 stage A (24 December 2026), from writing `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. No model equation, fixture or earlier expected value changed, and no number of the manuscript needed correction.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F36 | Presentation points this file leaves open or says otherwise: which sentences a face with no hole shows when no assumption is chosen; decimals of the friction radius in a sentence; how the one normal force is drawn on a section; the torque strip's scale; 3.1 says no effort figure is shown, while 5.5-F35 gives 45 minutes | 2.5, 2.6, 3.1, 3.3, 4 | **Provisional, for the owner:** both torques with the uniform-wear sentence of the solid face; two decimals in sentences and one in the text alternative, as the example of 4; two dashed arrows of half the force each, labelled with the total; 1 N·m for each mm of width; "About 45 minutes (an estimate)" in the Overview |
| 5.5-F37 | Limits of the shared screens: the solved page pairs three worked problems with three practice problems, so F03-P007 would not show; question cards show no hint; the lesson shape has no glossary, outcomes or next and back links, one figure for each concept (C6 has two, F03-FIG5 and F03-FIG6) and no table in an example | 3.1, 3.2, 3.4, 3.5, 3.7 | All content is written in full; hints are also kept apart in `hints`, the glossary and next and back links are exported beside the lesson, the outcomes are Overview paragraphs, the C3 table is a sentence and the cone figure is exported without a concept. For stage B and the shared screens |
| 5.5-F38 | 3.6 says the nearest slip wins; the shared advice shows the first slip of the list that is within the margin. In F03-P104 the slips 31.50 and 31.55 N·m lie inside one margin of 0.34 N·m | 3.5, 3.6 | 31.50 is listed first, so its sentence (new faces, and divide by sin β) is also shown for 31.55. A nearest-value rule in the shared advice would remove this |

Findings of runtime wave 2 stage B (28 December 2026), from building the six screens. No model equation, fixture or number changed. Each disposition is a provisional presentation decision, for the owner.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F39 | The shared Overview lists the outcomes from the manifest and prints the note directly under the guess, so the wave 2 stage A text repeated the outcomes and answered the guess. Two paragraphs above the guess answered it too (the spread of the load over the face; new and run-in faces) | 3.1, 5.5-F37 | The outcome paragraphs and the two paragraphs are removed (both matters are in Concepts idea 2); the note is "Write your guess down. The experiment will show you." The answer is reached in Experiment activity 1, where both torques appear once both assumptions have been chosen, and in the example of Concepts idea 4. Left as they are: the manifest's objectives beside the guess name the two assumptions, and so does the scope line of the Overview ("Uniform pressure and uniform wear are two ideal assumptions, not measurements."). The heading's question no longer presupposes two torques (addition of 28 December 2026) |
| 5.5-F40 | Section 4 draws both pressure curves always, and section 3.3 asks an unmarked guess before the result is seen | 3.3, 4 | In activities 1 and 2 the drawing, its text alternative, the thin ring's torque bar and the torques show only the assumptions chosen in that activity. The pressure graph, once it appears, draws both curves as 4 says: the chosen one in full, the other faint, both named in its key and text alternative. In activity 1 the faint uniform-wear curve, its words and its table column wait for a guess or for run-in faces to be chosen, a departure from section 4 (5.5-F48); before any choice there is no graph. In activity 2 the friction radius is drawn once the ring has been on both sides of the middle. More of activity 2 lists both results, as 3.3 says. "Close the hole" and the cone are in More, whose lines and table follow them |
| 5.5-F41 | Built differently or not built: the save-observation and export of 4.1 | 4, 4.1 | Save and export are not built. The chosen curve is drawn heavier by the topic's style sheet, the other by the shared plot's faint series. F03-P007 is shown in a block of its own below the three pairs. The cone drawing (F03-FIG6) is shown with the solid-face graph in Concepts idea 6 |
| 5.5-F42 | Some printed steps and slip values are plain arithmetic written in `content.ts`, not model outputs: the load on each collar (P001, P004), μW (P007), cubes, squares, sums and differences of radii, the difference of two torques, unit conversions, and the values of most common slips | 3.4, 3.5, master A1 | Left in the text file where no run gives the value already. `tests/content.test.ts` compares each printed number with the fixtures or the given data of its case (provisional) |
| 5.5-F43 | Section 3.5 asks for one question at a time with a question navigator | 3.5 | Not built: the shared page shows all six questions together, and the note on the page no longer says one at a time (provisional; the navigator is a shared part) |
| 5.5-F44 | Two symbols keep an underscore on screen: R_f and n_c. Unicode has no subscript f or c, and the shared pages print plain text | 2.4, 3.6 | A limit of the shared pages, for the owner's list. rᵢ and rₒ use the Unicode subscripts |
| 5.5-F45 | On a phone a swipe that starts on the face of activity 2, which can be dragged, does not scroll the page | 4 | Left: the drag needs the touch there; the slider below does the same (provisional) |
| 5.5-F46 | Two refusal messages of the model print a field name as it stands in the data, for example `loadN` | 2.6 | Not reachable: no screen takes free entry and import is not built. To be worded before import is built |
| 5.5-F47 | Section 4 asks a table with the same points as the pressure graph | 4 | A closed table under the graph lists the curves drawn every 5 mm, at both edges and at the radius of the thin ring, not all the points of the line. In activities 1 and 2 it lists the faint curve too, because the graph draws it (5.5-F40) (provisional) |
| 5.5-F48 | The curve for run-in faces could be seen, faint, after choosing new faces only, and More held the table of the thin ring, the tables and graph over every hole and the sentence that the ratio falls, before any guess or action | 3.3, 4 | **Corrected, departing from section 4 in activity 1 (provisional, for the owner):** the guess stays optional. The faint uniform-wear curve appears after a guess or once run-in faces have been chosen; the table of the thin ring after a guess or once the ring has been on both sides of the middle; the tables, the graph and the ratio rule of activity 3 after a guess or once the hole is 55 mm. Other equations, values and controls stay open |
| 5.5-F49 | The task contract says when each activity counts as explored; no screen showed it | 3.3 | **Built (29 December 2026; provisional wording, as in F02):** the button of an activity carries a tick, read aloud as "(explored)", once what was tried shows its finding: both assumptions chosen (A001); the thin ring on both sides of the middle under one assumption (A002); hole radius 0 and 55 mm (A003). A guess alone does not set it. It stays while the Experiment is open, through Reset this and a change of activity; nothing is saved and there is no score |
| 5.5-F50 | The briefs of F03-FIG7 and F03-FIG8 ask a small section with one arrow along the shaft beside the face, and the two ends of the radius axis on the empty graph; neither was drawn | 3.4; `draft/content.md` | **Built:** worked examples 1 and 2 show the section with the load on its arrow, and 30 and 60 mm, or 0 and 50 mm, under the graph. The three drawings stand one under another, not side by side. Given data only |
| 5.5-F51 | At 320 px in Firefox, which sets text taller, the words "10 kN" of the force scale left the cone drawing | 4 | **Corrected:** the scale bar moves down as the drawing gets smaller |
| 5.5-F52 | Parts of sections 3 and 4 that are not on the screens and were recorded nowhere | 3.3, 3.7, 4, 4.1 | **Left.** Friction arrows round the face have a fixed length and show direction only; the torque per millimetre is drawn by the torque bars of activity 2 (5.5-F10): 3.3 does not say which width of face the arrows of activities 1 and 3 would stand for (for the owner). On a phone the order is instruction, guess, drawing, graph, observation and controls, not the order of section 4: the guess stands above the drawing (5.5-F40), and moving the controls needs a decision on that layout. The printable sheet of 3.7, a link to the next topic (shown by title) and the print record of 4.1 are not built: each needs a shared part or the target topic |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (F03 follows F02): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2), `Lab.tsx`, original assets F03-FIG1 to F03-FIG9 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the pressure strip (plan 5, "Pressure strip", shared with F04), force arrows, the friction-state badge. None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Runtime wave 1 (24 December 2026) added a draft, preview-only `model.ts`, `tests/model.test.ts`, the manifest `topic.ts` and a placeholder `Lab.tsx`; the topic is in no build. Runtime wave 2 stage A (24 December 2026) added draft, preview-only `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. Stage B (28 December 2026) added the draft, preview-only screens (`Lab.tsx`, `Rig.tsx`, `Figures.tsx`, `TryBearing.tsx`), a rig test and browser tests; the topic is still in no build. Runtime wave 3 (29 December 2026) added the marks of explored activities and the missing drawings of two worked examples (5.5-F49 to 5.5-F52). The Phase B drafts exist: `draft/content.md` (the lesson manuscript, content version 0.1-draft; block map in section 3) and `draft/fixtures.json` (pure data, generated by `reference/make_fixtures.py`). AGENTS.md item 4 (one topic vertical slice at a time) is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1 (conical pivots), FF-3, FF-4, FF-5, FF-6, FF-15; every `[Memory]` statement |
| Upstream and downstream edges | BLOCKED | The F01 concept edge and the `onePair` edge to F04 not approved; the cone-factor ownership (5.5-F4, WD-1) awaits the owner. F02's collar naming (5.5-F6) is answered in F02's draft 0.3 |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content and lesson and their tests exist and pass locally (after runtime wave 3 of 29 December 2026: 267 of 267 topic tests, all 34 fixtures); no independent review of them; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | After runtime wave 3 of 29 December 2026: 12 of 12 topic browser tests passed locally in each of Chromium, Firefox and WebKit, and the two page sweeps in Chromium, on a preview listing made in the worktree only and then removed; the topic is in no build; no independent usability or accessibility review |
| Performance/security/export | BLOCKED | Not executed: nothing built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |
| Phase B drafts (manuscript and fixture data) | BLOCKED (drafted, not accepted) | Drafted 24 December 2026 (revision 0.3) on the owner's instruction below; checks of 5.2; not reviewed; the wording and every `[Memory]` statement need faculty review |

**Phase B authority.** On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED.

Record of revision 0.2: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f03`, cut from `claude/content-f02` at `8924883` (the F02 draft, itself cut from the F01 draft; no F01 or F02 file is changed on this branch), master revision 0.11. Revision 0.3 is written on branch `claude/phase-b-friction`, on top of the F01 and F02 Phase B commits (`0e39b07`); only files of this topic are changed by it. No reviewer, lock, CI run, artifact or URL exists for topic F03.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown to learners | Change the path in the header, 1.4, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; one preset collar (3.4 lab links) | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default), add an Explore panel to 4, and give P003 to P007 lab links |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS5 (torque sense in words), FL1 symbols (W, M, μ, P, r_i, r_o, R_f, p, β, n for rev/min, N for the normal force), FP1 to FP4 (the two names, never averaged, "friction radius" only, the solid face), FE1 to FE3, FA1 to FA4, FM4 rounding | 2.1, 2.4 to 2.6, every answer of 3.4 and 3.5 | Change the symbols and names in 2 to 3 and re-run the script |
| FD-5 Edges of F07 | (b) keep the F03 edge only if faculty put a brake with a friction radius in scope | 2.7 "Offered to others" row F07 | Remove the row, or add what F07 needs |
| FD-6 F02's collar | F02 takes the collar's friction radius as a given input; no edge from F03 to F02 | 2.7 "Offered to others" row F02; P007; 3.7 back link | If reversed: F02 calls `onePair` with the collar's radii and an assumption name, and P007 becomes the link case |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on; this branch is cut from the F02 branch (`claude/content-f02` at `8924883`), which is cut from the F01 branch and from `integration/wave1-2026-12-22` | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the plan recommends writing the chapter SSOT (FW-1) before the topic SSOTs; the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-13 Records outside the topic | Status entries about this family say "topic F03" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-7, FD-8, FD-11 and FD-12 are not used by F03 (F03 uses no g).

Working decisions of this file where the plan has no recommendation, or where it differs (each needs the owner, and the neighbouring owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | Conical and truncated conical pivots are in scope (task brief of 22 December 2026, against the plan's FF-1 note), and F03 owns the cone factor 1/sin β as part of the face integral; F04 would consume it (5.5-F3, 5.5-F4) | 1.1, 2.1, 2.2 (`face`, `halfAngleRad`), 2.4, 2.7 item 3, C6, A003 More, M4, P003, P006, P104, F6, F7, F10, F15, F20, F26 | Remove those rows and inputs; the flat model is complete without them; F04 keeps the cone factor |
| WD-2 | The F01 edge is a learning and concept edge: F03 applies μ dN to every element itself, with one μ, and imports no F01 function (5.5-F9) | 2.4, 2.7 | If the owner wants a code edge, F01 would offer a friction-limit function and F03 would call it per element |
| WD-3 | The centre pressure of a solid face under uniform wear is `singular` with `f03.centre-pressure-unbounded`, inside a `valid` run, with the named face state (5.5-F7) | 2.5, 2.6, 4.1, F2, F9, F15, F18, F27 | Use whatever value master S2 or the chapter SSOT gives for "not defined" |
| WD-4 | Several collars, and sizing by an allowed pressure, are model inputs (`collars`, `allowedPressurePa`), so that P001 (c) and P004 have fixtures | 2.2, 2.5, F8, F12, F13 | Make them Solved-problem arithmetic only and drop the two inputs |
| WD-5 | P = M ω is not claimed as F03's equation; F03 applies it to its own torques (5.5-F17) | 2.4, 2.5, 2.7 | Restore it to the list of 2.7 and tell F07 and F04 to consume it |
| WD-6 | A pure entry `onePair` without speed, collars or sizing is offered to F04, as F01 offers `perWeight` to F02 (5.5-F19) | 2.1, 2.7, F33; reference section 9 | Drop it; F04 calls `solve` with `collars` 1 and F03's speed domain is widened to 20 000 rev/min |
| WD-7 | An optional, unmarked guess on the Overview (the lesson's data shape has one; revision 0.2 designed none) | 3.1, `F03-intro.guess` | Delete the block |
| WD-8 | The prediction prompts of 3.2 become the quick checks of the concept blocks, with options and replies; every answer of a solved problem or item is a field, choices marked apart from numbers | 3.2; `draft/content.md` sections 2, 4, 5 | Keep the prompts unmarked without options and add separate quick checks |
| WD-9 | `draft/fixtures.json` follows F01's shape (first case in the normal fields, others under `variants`; `properties` alongside); a non-finite input is the string "NaN" | `draft/fixtures.json`, `reference/make_fixtures.py` | Change the generator; the data are regenerated, never edited by hand |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), the speed input in rev/min, marking tolerances (3.6, FF-15), the two pressure scales (2.8), the assessment items and wording (3.5), the new cases P003, P006, P007 and the parts added to P001 and P002, the strip and force scales (5.5-F16).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.3, with F01's draft as the source of the friction law and F02's draft as the consumer of the collar radius, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("annular pressure/wear torque", prerequisite F01, 2d-only, zero width invalid, solid uniform-wear pressure singularity), its core equations and its hand-check as fixture F03-F0, executed and correct. New: three objectives with mapping; derivation for flat and conical faces under both named assumptions; the comparison ratio and its proof; the named centre-pressure state; input, output and state tables with ranges and sentences; ownership with what F03 offers F02, F04 and F07; sampling policy; six-section design; three activities with task contracts; seven worked and practice cases (three new) with stepwise solutions; six assessment items with answer rules, tolerances, hints and feedback; export contract; 33 fixtures; findings; working decisions. Added `reference/f03_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open. **Revision 0.3 (24 December 2026):** Phase B of `docs/PARALLEL_AUTHORING.md` on the owner's instruction of that day (section 6). Reconciled with the sibling specifications: F01 revision 0.3's concept edge and F02 revision 0.3's given collar radius accepted (5.5-F6, 5.5-F9); the claim to P = M ω withdrawn on F07's finding (5.5-F17); `collars` restricted to thrust bearings and the entry `onePair` with fixture F33 added for F04 (5.5-F18, 5.5-F19). Corrected: the speed symbol, the C1 statement, the A002 cursor, the pressure scale, the cone sentence, FIG1 and the force and percent tolerances (5.5-F20 to 5.5-F27). Added a block map (3), an Overview guess (3.1), working decisions WD-5 to WD-9, sections 9 and 10 of `reference/f03_reference.py` and its output (lines 1 to 304 unchanged), `reference/make_fixtures.py`, `draft/content.md` and `draft/fixtures.json`. Status still draft; T0 and every gate BLOCKED. **Sweep of 24 December 2026:** the F04 row of 2.7 and 5.5-F20 updated for F04 revision 0.3; nothing else changed.

**Revision 0.3, audit repair, 24 December 2026:** after an independent audit. Science: the uniform-wear law is stated as equal wear rate, the condition for the faces to stay in contact. Cases: P103 gains a part with three collars; P105 has new data; P005 and P007 ask the percentage to two decimals with a 0.03-point tolerance; P007 asks for it; P001 to P003 ask every quantity they mark. Answer rule: centred on the unrounded value; slip matching stated. Lesson: identifiers, authoring tags and design notes moved into comments, the preset collar and "run in" introduced first, units shown (N and mm), one-line reasons for the formulas, guess options, figures for the worked problems, lab links for P001 and P002 (3.4 revised), a glossary. Fixtures: every number carries `atol` and `rtol`; F19, F21, F25, F26 and F29 extended or changed. Reference output: section 11 appended. No equation changed; no approval or gate changed.

**Revision 0.3, runtime wave 1, 24 December 2026:** `model.ts` and fixture tests as a draft, preview-only; no approval. Findings 5.5-F29 to 5.5-F34; 2.2, 2.5, 2.6, 2.8, 5.2 and section 6 corrected accordingly; no fixture, reference script or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Planning figure, 24 December 2026 (revision unchanged):** `estimatedMinutes` 45 replaces the placeholder 1 (1.1, 5.5-F35). Still draft; no approval; every gate as before.

**Revision 0.3, runtime wave 2 stage A, 24 December 2026:** run, view, content and lesson drafts, preview-only; no approval. Findings 5.5-F36 to 5.5-F38; section 12 of the reference output and the `lesson` block of the fixtures added; 5.2 and section 6 brought up to date. Status still draft; T0 and every gate BLOCKED.

**Close-out, 24 December 2026 (revision unchanged):** 3.1 now shows the 45-minute planning figure, as 1.1 does.

**Revision 0.3, runtime wave 2 stage B, 28 December 2026:** the six lesson screens, the drawings and their tests, built as a preview-only draft; Overview paragraphs trimmed so that the guess is not answered above the experiment; findings 5.5-F39 to 5.5-F41; section 6 brought up to date. No approval; status still draft; T0 and every gate BLOCKED.

**Addition of 28 December 2026 (revision unchanged):** the Overview asks "Can two engineers get two friction torques from the same dimensions?" in place of "Why do…", which ruled out one choice of the guess below it (provisional presentation decision, for the owner; `draft/content.md` and the driving question above unchanged). The outcomes that the shared page lists beside the guess still name both assumptions.

**Addition of 28 December 2026 (revision unchanged):** the Overview paragraph that repeated the study time is removed. The shared page's line, which remains, does not say that the figure is an estimate (for the owner). Experiment activities 1 and 2 draw both pressure curves, as section 4 says (5.5-F40).

**Audit repair of the screens, 28 December 2026 (revision unchanged).** The model's query also returns the load carried inside a radius (2.5), which the second question marks. Feedback on a wrong answer no longer states the marked answer. The load on each of two collars and the cone factor in the text come from model runs. Experiment: the unmarked guess stands above the drawing, and the pressure graph has a closed table of values. Wording: subscripts, the names of the worked examples and practice cards, no promise of one question at a time. Findings 5.5-F39 brought up to date and 5.5-F42 to 5.5-F47 added. No approval; status still draft; T0 and every gate BLOCKED.

**Guess pass, 28 December 2026 (revision unchanged; draft).** In the Experiment what answers a guess waits for the guess or the action (5.5-F48, 5.5-F40 brought up to date).

**Runtime wave 3, 29 December 2026 (revision unchanged; draft).** The buttons of the Experiment's activities mark what has been explored; worked examples 1 and 2 gained the section drawing and the radius ends their figure briefs ask; the force-scale words of the cone drawing stay inside it at 320 px in Firefox. Findings 5.5-F49 to 5.5-F52; section 6 brought up to date. No approval; status still draft; T0 and every gate BLOCKED.

**Pointer positions, 29 December 2026 (revision unchanged; draft).** A pointer on the draggable drawing is now read from the content box of the drawing, inside its CSS border; before, it was off by up to the border's width. No value or model changed.

**Audit of wave 3, 29 December 2026 (revision unchanged; draft).** Pressing the face to drag the thin ring no longer starts a text selection, and a browser spec drags it twice running. No change to the model, a fixture or a marked answer.
