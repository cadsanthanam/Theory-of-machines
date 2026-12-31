# F07 — Brakes and dynamometers

Revision 0.8 | 29 December 2026 | Status: **draft (Phase B drafted on the owner's instruction of 24 December 2026: the learner manuscript `draft/content.md` and the fixture data `draft/fixtures.json` of `docs/PARALLEL_AUTHORING.md`; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream drafts read: `topics/F01-friction-inclined-plane/SSOT.md` revision 0.2 (commit `26b248a`) and `topics/F03-pivot-collar-bearings/SSOT.md` revision 0.2 (commit `d5e1ea1`), both draft, not approved; `topics/F06-belt-tension-power/SSOT.md` revision 0.2 (draft, not approved; written after revision 0.2 of this file, and checked against it in revision 0.3, 2.7). Revision 0.4 read the F01, F03, F04 and F06 specifications at their revision 0.3 on branch `claude/phase-b-friction`, first at commit `abe009b` and rechecked for what F07 relies on at `cbbef80` (drafts, not approved). Read in revision 0.3 for what they ask of F07: the F01, F03, F04, F05, F06 and F08 specifications and the chapter plan (5.5) | Reviewer: pending

Sole topic SSOT for F07. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FR, FP, FB, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f07_reference.py` (output cited as **f07:L*n***, line *n* of `reference/f07_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script or with any other topic's script. The in-between working values added in revision 0.3 come from `reference/f07_extra.py` (**f07x:L*n***, line *n* of `reference/f07_extra_output.txt`), which imports neither. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F07 Brakes and dynamometers; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisites | **F01** (as in the starter): a learning prerequisite and a candidate concept edge for the friction law at a dry contact (F01 2.7 item 1). **F06** (added on the plan's recommendation for FD-5 (a); section 7): candidate owner of the limiting tension ratio e^(μθ) of a band or rope on a drum (2.7). F06 has a topic specification (revision 0.3, draft, not approved), and it offers what F07 needs; the edge is still a candidate, and 2.7 states what F07 needs and what was found on checking it. **F03** is dropped as a prerequisite on the plan's recommendation for FD-5 (b): nothing in F07's scope uses a friction radius (plan O-04). No API is frozen |
| Required prior skills (not edges) | Moment of a force about a point (force × perpendicular distance), with a sense; balance of a lever (sum of moments zero); torque = force × radius; power = torque × angular speed; rev/min to rad/s; the exponential e^x and the natural logarithm ln, which undoes it, on a calculator; radians from degrees |
| Model ownership | F07 owns model `f07-brake-dynamometer` (2.7): the lever balance of a single short-shoe block brake and of a simple band brake, the self-energising and self-locking states of the block brake, the braking torque and its heat rate, and the torque and power of a rope-brake dynamometer. Candidate consumers: none proposed |
| Duration | 45 minutes estimated `[New]`, to be replaced by a measured figure (root L1 asks the Introduction for an estimated effort; the chapter plan gives none; 5.5-F20) |
| Difficulty | introductory to intermediate (P001, P003, P004, P006 introductory; P002, P005, P007 intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`): extension, enrichment; provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (F07-C1 to F07-C7); Experiment activities F07-A001 to F07-A003; worked and practice problems F07-P001 to F07-P007; assessment items F07-P101 to F07-P108; figures F07-FIG1 to F07-FIG6; fixtures F07-F0 to F07-F36 |

### 1.2 Objectives

The four objectives are the plan's (6.7 heading 2), in the learner's words of the manuscript; the manifest carries the same titles, which the Overview lists (5.5-F45).

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Say which way friction acts on a brake block and on the drum, and find the braking torque, the force on the lever and the rate at which heat is made | C1, C2, C3 | A001 | P001 (worked); P004 (practice) | P101, P102 | F1 to F4, F12, F16, F17, F24 to F26, F28, F30, F32 |
| LO2 | Say when friction helps the lever, and find when a brake grips by itself | C3, C4 | A001 | P001 (c) (worked); P007 (practice) | P103, P104 | F4, F5, F15, F18, F19, F27 |
| LO3 | Find which end of a simple band brake is tight, and find the tensions, the braking torque and the pull on the lever | C5, C6 | A002 | P002 (worked); P005 (practice) | P105, P106 | F0, F6 to F9, F13, F20, F21, F24, F29, F30 |
| LO4 | Find the torque and the power taken by a rope brake from its two readings and the speed, and say what the readings tell about the rope's grip | C7 | A003 | P003 (worked); P006 (practice) | P107, P108 | F10, F11, F14, F22, F23, F31 |

Excluded content, and why (all pending FF-1, FF-10, FF-16; working decision WD-1): the **band-and-block brake**, the **differential band brake** and the double-block brake (the plan, 6.7 heading 5, places them out of scope; FF-10); internal expanding shoes and long pivoted shoes, where the pressure varies along the shoe (FF-10; the short shoe with one normal force is used and labelled approximate, FE2); **transmission dynamometers** (belt, epicyclic and torsion types) and every absorption dynamometer other than the rope brake (the plan works the rope brake only and lists the rest as faculty item FF-16); the energy and time to stop a drum, which need the inertia of the machine (dynamics topics); temperature, cooling, fade, wear and strength (FE3: "no heat design"; only the **rate** at which the brake turns energy into heat is given). The task brief of 22 December 2026 asks for the band-and-block brake and transmission dynamometers "as the plan scopes them"; the plan scopes neither, so neither is designed here (finding 5.5-F9).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The brake on a hoist or winch drum, which must hold the load and stop the drum; measuring the power of an engine on a test bed with a rope wrapped round its flywheel `[New]` (plan 6.7 heading 3) |
| Driving question | "The same band brake stops the drum easily when it turns one way and needs more than two and a half times the pull when it turns the other way. Why does the direction of rotation matter?" (plan 6.7 heading 3; the factor is the band's 2.669, so the question is answered in A002, finding 5.5-F3) |
| Teaching values | One Overview sentence (plan R1, FL4): "Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real lining. Nothing here says whether a real brake is strong enough, stays cool or is safe." (FF-5, FE3) |
| Weak-learner scaffolds | One block brake and one band brake met throughout (the plan's presets); the lever drawn alone with every force on it before any formula (plan principle 1); the three steps "which way the drum's surface moves, which way friction drags the block or band, which way that turns the lever" (FR2) before any size; every moment written with its sense (counter-clockwise or clockwise) in words; the drum's turning arrow always drawn (FS5); one fixed force scale (FA1); one sentence after each action; hint ladders of two rungs; plain word first, term second (Chapter 1 X10 as working decision FD-2): "friction helps the pull" (self-energising), "grips by itself" (self-locking), "the side that pulls" (tight side) |
| Transfer goal | The band is the belt element of F06 with the drum turning under it (plan 7.4); a hoist brake must hold in one direction, which is why designers choose the helping direction for the load and keep clear of self-locking; the rope brake shows that a dynamometer measures a torque and a speed, and the power is computed; a brake turns energy into heat at its rubbing face, as a slipping clutch does (F04 1.3) |

Likely misconceptions (plan 6.7 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | A brake works equally well in both directions | C3, C6, A001, A002, P001, P002, P101 feedback |
| M-b | Friction on the block acts against the drum's rotation (that is the friction on the drum) | C2, A001, P001, P101 |
| M-c | A brake that helps itself is always better | C4, A001 (700 mm), P007, P103 feedback |
| M-d | The tight side of a band is the side fixed to the lever | C5, A002, P002, P105 feedback |
| M-e | A dynamometer measures power directly | C7, A003, P003, P107 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f07_reference.py` (FF-4). The starter's hand-check (tight 300 N, slack 100 N, r = 0.2 m, ω = 10 rad/s: torque 40 N·m, power 400 W) is kept as fixture F07-F0, recomputed and correct (ch:L228, L229; f07:L204 to L206).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f07-brake-dynamometer`, version 0.1.0 (draft), owner F07. Candidate dependencies: F01's friction law (concept edge) and F06's limiting tension ratio (2.7); no function is frozen. Kind `swept` (master S2): `solve` computes the balance of one device; `query(ψ)` gives the tension at the angle ψ round the wrap of a band or rope, measured from its slack end |
| Devices | `block`: a single short-shoe block brake on a lever. `band`: a simple band brake, one end on the pivot pin. `rope`: a rope-brake dynamometer |
| Geometry | Convention `F-xy-ccw-v1` (FS1): x to the right, y up; angles, angular speeds and moments counter-clockwise positive. The drum's sense s = +1 when it turns, or tends to turn, counter-clockwise, s = −1 clockwise; it is always stated in words (FS5). **Block brake** `[New]` (plan 6.7 heading 5): lever pivot O at the origin, lever along +x; pull F straight down at x = a; the block's rubbing face touches the top of the drum at K = (b, −c); the drum, of radius r, has its centre at (b, −c − r). The **face height c is signed** (WD-2): c > 0 puts the rubbing face below the line of the pivot (the plan's case), c < 0 above it (a lever cranked so that the pivot is lower than the face). **Band brake:** the pin end of the band is on the pivot pin, so its tension has no moment about O; the lever end acts at the perpendicular distance b from O; the pull F acts at a; drum radius r; wrap θ. **Rig layout** `[New]`: going from the pin end round the band to the lever end is clockwise about the drum centre (figure F07-FIG4). **Rope brake:** dead weight W on one end of the rope, spring balance reading S on the other; drum diameter D, rope diameter d; the rope's tensions act on its centre line, at radius (D + d)/2. Figures F07-FIG1 to F07-FIG6: FIG1 the hoist drum with its band brake; FIG2 the block brake with the friction forces; FIG3 the lever alone with its forces and arms; FIG4 the band brake; FIG5 the rope brake; FIG6 the drawing of a block brake used in Solved problems and Assessment, including the lever cranked so that the pivot lies below the face |
| Assumptions | `Idealised` (FE2): rigid lever, block and drum; one coefficient μ, the same at rest and sliding and at every speed (5.5-F15); dry (Coulomb) friction from F01; the block touches at one point with one normal force (the **short shoe**: approximate, good for a short shoe only, FE2, FF-10); a perfectly flexible band or rope with no mass and no bending stiffness (the band also with no thickness in the model: its tensions act at the drum radius r, while the rope's act at (D + d)/2), on which the ratio of the end tensions while slipping is e^(μθ) (F06; FE2); no centrifugal tension (the band does not move); a drum turning at steady speed; the weight of lever and band left out; the rope-brake readings given (FE2 "the readings are given"), or in A003 set by the rope's grip (WD-4). Every number is a property of that model with teaching values of μ (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. The block brake is approximate as a model of a real shoe (short shoe); the rope brake without the rope's thickness is an approximation, labelled, of the model with it; everything else is exact for its model |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (FM2). `solve` evaluates once in a fixed order (2.6); `query(ψ)` evaluates T2 e^(μψ). No integration, iteration or search runs in the application. The reference script's routes (free body solved by elimination, Runge-Kutta march, bisection, energy) exist only to check the closed forms (5.2) |
| Boundary | 2.6: the self-locking state with its band; friction neutral (c = 0); smooth drum (μ = 0); no pull; drum at rest; invalid inputs with their own sentences. No singular or event state |
| Sampling | 2.8: query coordinate ψ in radians, [0, θ], endpoints included; no time coordinate |
| Verification | Independent references `ch05_reference.py` and `reference/f07_reference.py` (routes A closed forms, B a two-dimensional free body of the lever with the friction direction taken from the drum's surface velocity, a Runge-Kutta march of the band tension, bisection for the inverse cases and the self-grip height, C energy: friction force × sliding speed, work per turn × turns per second). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive unless stated | Default (Experiment preset) |
|---|---|---|---|---|---|
| `device` | — | `block`, `band` or `rope` | — | the three values | `block` |
| `drumSense` | s | the way the drum turns, or tends to turn: `ccw` (s = +1) or `cw` (s = −1) | — (words and a curved arrow) | the two values; `rope`: not an input (2.4) | `ccw` (block), `cw` (band) |
| `drumSpeedRadS` | ω | steady drum speed, a size | rad/s (rev/min) | 0 ≤ ω ≤ 500 `[New]`; 0 is a drum held at rest | 31.4159265358979 (300 rev/min, block and band) `[New]`; 26.1799387799149 (250 rev/min, rope) |
| `effortMode` | — | `given-pull` (F given; the model finds N or the tensions and the torque) or `given-torque` (M given; the model finds the pull) | — | the two values; `block` and `band` | `given-pull` |
| `pullN` | F | pull on the lever, straight down at a | N | 0 ≤ F ≤ 5000 `[New]`; present in `given-pull` only | 180 (block), 120 (band) |
| `targetTorqueNm` | M | braking torque wanted | N·m | 0 ≤ M ≤ 100 000 `[New]`; present in `given-torque` only | absent |
| `leverArmM` | a | distance from the pivot to the line of the pull | m (mm) | 0.05 ≤ a ≤ 3 `[New]` | 0.600 (block), 0.500 (band) |
| `blockArmM` | b | `block`: distance along the lever from the pivot to the block's line of contact | m (mm) | 0.01 ≤ b ≤ 3 `[New]` | 0.240 |
| `faceHeightM` | c | `block`: signed height of the pivot above the rubbing face (2.1) | m (mm) | −1 ≤ c ≤ 1 `[New]` | 0.040 |
| `bandArmM` | b | `band`: perpendicular distance from the pivot to the line of the band's lever end | m (mm) | 0.005 ≤ b ≤ 3 `[New]` | 0.100 |
| `drumRadiusM` | r | radius of the drum's rubbing surface | m (mm) | 0.02 ≤ r ≤ 1 `[New]` | 0.160 (block), 0.200 (band) |
| `mu` | μ | coefficient of friction between lining and drum | — | 0 ≤ μ ≤ 1 `[New]` | 0.35 (block), 0.25 (band) |
| `wrapRad` | θ | `band`: angle of wrap | rad (degrees) | 0 < θ < 2π | 3.92699081698724 (225°) |
| `ropeMode` | — | `rope`: `readings` (W and S given) or `grip` (W, μ and turns given; S follows) | — | the two values | `readings` |
| `deadWeightN` | W | `rope`: the dead weight | N | 1 ≤ W ≤ 100 000 `[New]` | 400 |
| `springReadingN` | S | `rope`, `readings`: the spring balance reading | N | 0 < S < W | 35 |
| `ropeTurns` | n_t | `rope`: number of turns of rope on the drum; optional in `readings` (to infer μ), required in `grip` | turns | 0.25 ≤ n_t ≤ 10 `[New]` (ten turns, within the 20π of F06's wrap; 2.7) | 1.5 |
| `ropeMu` | μ | `rope`, `grip` only: coefficient between rope and drum | — | 0 < μ ≤ 1 | (A003: 0.258479987089234, WD-4) |
| `drumDiameterM` | D | `rope`: drum diameter | m (mm) | 0.05 ≤ D ≤ 5 `[New]` | 1.200 |
| `ropeDiameterM` | d | `rope`: rope diameter | m (mm) | 0 ≤ d ≤ 0.1 `[New]` | 0.020 |

**Cross-field constraints:** `block`: the pivot must lie outside the drum, b² + (c + r)² > r² (`f07.pivot-inside-drum`); `rope`: S < W (`f07.spring-not-less-than-weight`); keys belonging to another device or mode are unknown keys (`f07.not-valid`). Solver configuration: exactly `{ modelF06: "0.1.0" }`, the version of the belt model the run used; anything else, the empty record included, like a snapshot of another topic, model, version, schema or convention, is `unsupported`, `f07.unsupported-snapshot` (5.5-F29). Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the rig layout of the band (2.1); the self-locking band 1 × 10⁻¹² b (2.6); the query interval [0, θ] (2.8).

### 2.3 Inputs of the Experiment presets

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | `drumSense` (Reverse the drum); c from the steps 0, 40, 200, 400, 600, 700 mm | `block`, `given-pull`, F 180 N, a 600, b 240, r 160 mm, μ 0.35, 300 rev/min |
| A002 | `drumSense` (Reverse the drum); the query marker ψ round the band (0 to θ, steps of 2.25°) | `band`, `given-pull`, F 120 N, a 500, b 100, r 200 mm, θ 225°, μ 0.25, 300 rev/min |
| A003 | W from the choices 200, 400, 600 N | `rope`, `grip`, μ 0.258479987089234 and 1.5 turns (so that 400 N reads 35 N, WD-4), D 1.2 m, d 20 mm, 250 rev/min |

### 2.4 Derivation `[Memory]` (signed, SI)

**The friction law (consumed from F01, not re-derived).** Friction on a body acts along the surface of contact, against the way that body slips over the other surface (F01 2.7 item 1; FR1). A drum turning under a block or a band slips all the time, so the friction is μN, along the drum's surface motion on the block or band and against it on the drum (FR4). A drum held still and tending to turn is on the point of slipping when the brake holds exactly the torque given here: that torque is the most the brake can hold (one μ for both, 5.5-F15).

**Block brake: which way.** With the drum turning counter-clockwise (s = +1), its top surface at K moves toward the pivot (in −x). The drum drags the block that way: friction on the block is μN toward the pivot; friction on the drum is μN away from the pivot, which turns the drum clockwise, against its rotation (M-b). With the drum clockwise every friction arrow reverses.

**Block brake: the lever balance.** The lever carries the pull (0, −F) at (a, 0), the drum's push N (0, +N) and the friction (−s μN, 0) at K = (b, −c), and the pin force at O. Moments about O, counter-clockwise positive (the moment of a force (F_x, F_y) at (x, y) is x F_y − y F_x):

  −F a + N b − (−c)(−s μN) = 0, so F a = N (b − s μ c).  (1)

For c > 0 and a counter-clockwise drum, friction's moment about O is clockwise, the same sense as the pull's: **friction helps the pull** and N is larger than the F a / b of a frictionless lever (the brake is **self-energising**). For the clockwise drum friction's moment opposes the pull. With c = 0 friction's line passes through O and the direction makes no difference. The **self-energising factor** is N / N(c = 0) = b / (b − s μ c).

**Braking torque and heat rate.** The friction on the drum, μN at the arm r, gives the braking torque M = μ N r against the rotation; the signed torque on the drum is −s M. The normal force passes through the drum centre and gives no torque. The power the brake absorbs, which all becomes heat at the rubbing faces, is the **heat rate** P = M ω; it equals the friction force times the sliding speed, μN × ω r. At rest (ω = 0) no heat is made.

**Pin and bearing forces** (More). Force balance of the lever gives the pin force on the lever (R_x, R_y) = (s μN, F − N); the drum's bearing holds the drum with (−s μN, N).

**Self-locking.** When b − s μ c ≤ 0, (1) asks for a pull F ≤ 0: once the block touches the drum, friction alone presses it on harder, and the lever has to be lifted to let go. The brake **grips by itself**. This can happen only on the helping side (s c > 0), at the height c = s b / μ or beyond; with μ fixed, at c = b/μ; with c fixed, at μ = b/|c|. (1) then gives no finite N for a given pull: the state is named `self-locking`, and no pull, normal force or torque value is given (FM3).

**Simple band brake: which way and how much.** The drum drags the band the way its surface moves. The band's tension is largest at the end where the drum's surface runs in under the band (FR6): there the anchor holds the band against the drag. In the rig layout (2.1), a clockwise drum runs in at the pin end, so the **pin end is tight and the lever end slack**; a counter-clockwise drum runs in at the lever end, so the lever end is tight (M-d). While the drum turns under it, the band slips everywhere, and (consumed from F06, not re-derived)

  T_1 / T_2 = e^(μθ), θ in radians.  (2)

The braking torque is M = (T_1 − T_2) r, against the rotation. The lever balance about O: the pin end's tension passes through O, so

  F a = T_lever b, with T_lever = T_2 (lever end slack) or T_1 (lever end tight).  (3)

For one pull, going from the drum's sense that leaves the lever end slack (the strong way) to the one that makes it tight (the weak way) divides the torque by e^(μθ), and going back multiplies it by the same (M-a). With T_lever > 0 for any pull, **a simple band brake never grips by itself** (f07:L62). Along the wrap, at angle ψ from the slack end, T(ψ) = T_2 e^(μψ) (query).

**Given torque.** Block: N = M / (μ r), then F from (1). Band: T_1 − T_2 = M / r, T_2 = (M / r)/(e^(μθ) − 1), T_1 = e^(μθ) T_2, then F from (3).

**Rope-brake dynamometer.** The drum turns so that its surface runs in under the rope on the side of the dead weight; that side is tight, and the spring balance side is slack. The rope is held still by W and S, so the drum's torque on it is

  M = (W − S)(D + d)/2, P = M ω,  (4)

with the rope's tensions on its centre line. P is the power the engine delivers to the drum and the brake turns into heat (**heat rate**). Leaving out the rope's thickness, M ≈ (W − S) D/2: **approximate**, low by d/(D + d) (1.6 % for the preset, f07:L68). Work per turn route: (W − S) π (D + d) per turn, times turns per second. The rope slips on the turning drum, so W / S = e^(μθ) with θ = 2π n_t (from F06): the readings give μ = ln(W/S)/θ; in `grip` mode, S = W e^(−μθ). A dynamometer measures two forces and a speed; the power is computed from them (M-e).

**Exact, approximate and idealised** (FE1, FE2): (1) is exact for the short-shoe model, and the short shoe is approximate for a real shoe (FF-10); (2), (3) and (4) are exact for a perfectly flexible band or rope, which is idealised; the rope brake without the rope's thickness is approximate, with its error stated.

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (forces to 0.1 N below 1000 N and to 1 N from 1000 N; torques to 0.01 N·m below 100 N·m and to 0.1 N·m from 100 N·m; power to the whole watt below 1000 W and in kW to two decimals from 1000 W; sizes in mm to one decimal; angles to 0.1°; tension ratios to three decimals; a coefficient of friction to three decimals, 5.5-F13).

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `angularSpeedRadS` ω | input | rad/s (rev/min) | valid |
| block `frictionRole` | `helps` (s c > 0, μ > 0, not locking), `neutral` (c = 0 or μ = 0), `opposes` (s c < 0, μ > 0), `self-locking` (b − s μ c ≤ 1 × 10⁻¹² b) | — | valid |
| block `leverArmOfNormalM` | b − s μ c | m (mm) | valid |
| block `selfEnergisingFactor` | b / (b − s μ c) | — | valid; absent when `self-locking` |
| block `normalForceN` N | F a / (b − s μ c); `given-torque`: M / (μ r) | N | `unsupported`, `f07.self-locking`, when locking; `given-torque` with μ = 0: `unsupported`, `f07.no-friction` |
| block `frictionForceN` | μ N, with its direction on the block and on the drum in words | N | as N |
| block `selfLockHeightM` | s b / μ, the height at which the brake would grip by itself on this drum's direction; and `selfLockMu` b / |c| | m (mm); — | `selfLockHeightM` absent when μ = 0; `selfLockMu` absent when c = 0 |
| block `pivotForceN`, `bearingForceN` | (s μN, F − N); (−s μN, N), with sizes | N | as N |
| `pullN` (`given-torque`) | block: N (b − s μ c)/a; band: T_lever b / a | N | block: `unsupported`, `f07.self-locking`, when locking |
| band `tensionRatio` | e^(μθ) | — | valid |
| band `tightEnd` | `pin` (s = −1) or `lever` (s = +1) | — | valid |
| band `tightTensionN` T_1, `slackTensionN` T_2, `leverEndTensionN` | (2), (3) | N | valid |
| `brakingTorqueNm` M | block μ N r; band (T_1 − T_2) r; rope (W − S)(D + d)/2 | N·m | as N (block) |
| `signedDrumTorqueNm` | −s M (block, band) | N·m | as M |
| `heatRateW` P | M ω | W (W, kW) | valid; 0 at rest |
| rope `brakingTorqueThinNm`, `heatRateThinW` | (W − S) D/2 and × ω, labelled approximate | N·m; W | valid |
| rope `workPerTurnJ` | (W − S) π (D + d) | J | valid |
| rope `springReadingN` (`grip`) | W e^(−μθ), θ = 2π n_t | N | valid |
| rope `inferredMu` | ln(W/S) / (2π n_t) | — | present when `ropeTurns` is given in `readings` |
| query `tensionN` at ψ | T_2 e^(μψ) (band; rope with turns known, T_2 = S) | N | 0 ≤ ψ ≤ θ; block: query `unsupported`, `f07.no-wrap`; rope whose readings give a coefficient above 6, the largest `wrapRatio` accepts: query `unsupported`, `f07.ratio-not-available` (5.5-F31) |
| query `frictionPerRadianNPerRad` at ψ | μ T(ψ) | N/rad | as above |

Signed values (the drum torque, the pin force) appear only in More and Solved problems; learner sentences give sizes with "against the rotation", "toward the pivot", "the pin end" (FS4, FS5).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) `block`: the arm b − s μ c; if it is at most 1 × 10⁻¹² b, the state is `self-locking`: no normal force, friction force, factor, pin or bearing force, torque, pull or heat rate is given, and the self-grip height and coefficient of step (iii) still are (5.5-F28); otherwise N from (1) or from the wanted torque, then the pull, the torque, the forces and the heat rate. `band`: the ratio, the tight end, the tensions from (3) or from the wanted torque, the torque and the heat rate. `rope`: S in `grip` mode, then (4), the approximation, and μ when the turns are given. (iii) Self-lock height and coefficient. (iv) Heat rate. One code is returned for a refused input, in this order: a value that cannot be used (missing, not finite, unknown, or of another device or mode), then a value outside its range, then a rule between two values (5.5-F29). There are **no branches beyond the named states and no iteration**. The band only absorbs rounding: the nearest Experiment step to the self-grip height is 700 mm, 14.3 mm past it (f07:L26, L39).

**States and sentences** (the badge reads "Friction helps the pull", "Friction fights the pull", "No help from friction" or "Grips by itself", in words and shape, not colour alone; FA2, U6):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Block, friction helps | `helps` | `valid` | "The drum's surface moves toward the pivot, so it drags the block that way and presses it on harder. Braking torque {M} N·m against the rotation." (for c < 0 the words "toward" and "away from" swap with the sense) |
| Block, friction fights | `opposes` | `valid` | "The drum's surface moves away from the pivot, so it drags the block that way and eases it off. Braking torque {M} N·m against the rotation." |
| Block, no help | `neutral`, c = 0 | `valid` | "The rubbing face is level with the pivot, so friction neither helps nor fights the pull. The brake works the same both ways: {M} N·m." |
| **Block grips by itself** | `self-locking` | `unsupported`, `f07.self-locking`; no N, M or pull | "Friction now presses the block on by itself. No pull is needed, and you would have to lift the lever to let go. A brake like this can jam." |
| Smooth drum | μ = 0 | `valid`; torque 0; `given-torque`: `unsupported`, `f07.no-friction` | "With no friction the block only presses on the drum. There is no braking torque." (for the band: "the band" in place of "the block"; the same code and sentence serve a grip so slight that the force it would need is no finite number, 5.5-F30) |
| No pull | F = 0, not locking | `valid` | "With no pull the brake is off: no braking torque." |
| Drum held still | ω = 0 | `valid`; heat rate 0 | "The drum is not turning. {M} N·m is the most this brake can hold before the drum slips. No heat is made." |
| Band, lever end slack | `tightEnd` `pin` | `valid` | "The drum's surface runs in under the band at the pin end, so that end is tight: {T_1} N against {T_2} N at the lever. Braking torque {M} N·m." |
| Band, lever end tight | `tightEnd` `lever` | `valid` | "The drum's surface runs in under the band at the lever end, so the lever has to hold the tight end: {T_1} N. Braking torque only {M} N·m." |
| Rope brake | `rope` | `valid` | "The rope takes {W − S} N more on the weight side. At {n} rev/min the drum gives up {P} to the rope, all of it as heat." |
| Rope, thickness left out | More | `valid`, labelled approximate | "Leaving out the rope's thickness gives {P_thin}, {e} % low." |

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Pivot inside the drum | b² + (c + r)² ≤ r² | `invalid-input`, `f07.pivot-inside-drum` | "The pivot would be inside the drum. Move the pivot or the block." |
| Spring reading not below the weight | S ≥ W | `invalid-input`, `f07.spring-not-less-than-weight` | "The spring balance must read less than the dead weight. If it reads more, the drum is turning the other way: swap the two readings." |
| No wrap, or a full turn | θ ≤ 0 or θ ≥ 2π | `invalid-input`, `f07.out-of-range` | "Choose a wrap from just above 0° to just below 360°." |
| Negative coefficient | μ < 0 | `invalid-input`, `f07.mu-negative` | "A coefficient of friction cannot be negative." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `f07.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key, including a key of another device or mode | `invalid-input`, `f07.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside the wrap | ψ < 0 or ψ > θ; any query on `block`; `rope` without turns | query `unsupported`, `f07.angle-outside-wrap` or `f07.no-wrap` | Not reachable by a learner; export and tests only: "That angle is not on the band." |
| Readings beyond the ratio's range | a rope in `readings` mode with turns and ln(W/S)/θ above 6 | the run stays `valid`; query `unsupported`, `f07.ratio-not-available` | "These two readings ask for more friction than the lab can follow round the rope." (5.5-F31) |
| Handle at its limit | A001 at 0 or 700 mm; A003 at 200 or 600 N | not a model state | "The rubbing face can be from 0 to 700 mm below the pivot on this rig." / "The weights on this rig are 200, 400 and 600 N." |

There are **no events** and **no singular states**. With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What F07 owns, and what it consumes (candidate, not frozen)

F07 owns exactly these equations (master P2; plan FM1 "selected block/band brake equilibrium and measurement"):

1. The short-shoe block brake: the friction directions on block and drum from the drum's sense, the lever balance (1) with the signed face height, the self-energising factor, the friction roles and the self-locking state with its height and coefficient, the braking torque μ N r, and the pin and bearing forces.
2. The simple band brake (one end of the band on the pivot pin): the tight end from the drum's sense and the rig layout, the lever balance (3), the braking torque (T_1 − T_2) r, the statement that it never grips by itself, and the inverse (pull for a wanted torque).
3. The rope-brake dynamometer: the torque (W − S)(D + d)/2, its thin-rope approximation, the work per turn, and μ from the two readings.
4. The heat rate of its own brakes and dynamometer, P = M ω applied to F07's torques, as the rate of energy turned into heat (no temperature). The relation itself is general mechanics and F07 does not claim it (nor do F03 0.3 and F04 0.3; 5.5-F17).

F07 consumes:

| From | What F07 needs | Status | Gap found (5.5) |
|---|---|---|---|
| F01 (draft 0.3) | F01 2.7 item 1: friction at a dry contact is μN against the slip while sliding and at most μN at rest; the direction rule FR1 and the equal and opposite pair FR4 | Concept edge (WD-3): F07 applies μN at one contact itself | F01 offers F07 item 1 only. F01 has μs and μk; one μ for both is the special case μs = μk = μ that it allows (5.5-F15, F16) |
| F06 (draft 0.3) | The limiting tension ratio of a flexible band or rope on a drum, **T_1/T_2 = e^(μθ)**, with θ in radians, for any θ > 0 including several turns (rope), with **no centrifugal tension** (the band is still) and while the band **slips continuously** (a turning drum), not only "at the point of slipping"; and the tension at an angle ψ from the slack end, T_2 e^(μψ) | Candidate edge, added by FD-5 (a). F06 2.7 offers exactly this, with the entry `wrapRatio` for it; checked against F06 as written (below the table). Not approved; no API frozen | The inverse for μ (5.5-F25) |
| F03 | Nothing (FD-5 (b)): no brake or dynamometer in scope has a friction radius | Edge dropped | None: F03 0.3 does not claim P = M ω (its 5.5-F17) |

**F06 checked against this need (revision 0.3; rechecked in revision 0.4 against F06 0.3 at commit `cbbef80`).** (i) *Still band, turning drum:* F06 derives the ratio at the point of slipping (F06 2.4 (3)) and offers it also "while the band slips steadily", with one μ (F06 2.7, 5.5-F3). F07's learner text says "while the drum turns under it" and, once, that the band is then always at that limit. (ii) *Several turns:* the wrap domain of F06 0.3 is 0 ≤ θ ≤ 20π (ten turns, F06 2.2 and 2.7); this file allows ten turns of rope again (2.2; revision 0.3 had narrowed it to six to suit F06 0.2). Every F07 case uses two turns or fewer. The domains of 2.2 for the band (μ ≤ 1, θ < 2π) and for a rope in `grip` mode (μ ≤ 1, up to ten turns) lie inside `wrapRatio`'s (μ ≤ 6, θ ≤ 20π); the query of a rope in `readings` mode does not always (5.5-F31). (iii) *No centrifugal tension:* m = 0 (or v = 0, F06's v being the speed of the band, not of the drum) gives T_c = 0; F06's best-speed outputs are then absent, which F07 does not use. (iv) *How to ask:* F06 0.3 offers the pure entry `wrapRatio({ frictionCoefficient, wrapRad })`, which returns e^(μθ) with a status and code; F07 calls it and computes its own tensions from its lever balance. (v) *Along the wrap:* the tension at ψ from the slack end is T_2 times `wrapRatio` at ψ. (vi) *Notation:* θ, ψ, μ, T_1 (tight) and T_2 (slack) are the same in both files; status codes stay each topic's own. (vii) *Code edge:* F07 would import F06's approved entry and write no second e^(μθ) in the application (master P2); the reference scripts recompute it on purpose.

F07 does **not** own: the friction law (F01); the tension ratio e^(μθ) and centrifugal tension (F06); friction radii (F03); the inertia of the machine and the time or energy to stop it; band-and-block, differential band and internal-shoe brakes and transmission dynamometers (out of scope).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, psiSI)`. Snapshot: topicId `F07`, modelId `f07-brake-dynamometer`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-xy-ccw-v1`, solverConfig `{ modelF06: "0.1.0" }`.

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Angle ψ in radians round the wrap from the slack end, [0, θ], endpoints included (band; rope when the turns are known). Every displayed or exported value at an angle is an exact closed-form query (f07:L55 to L61) |
| Display | The wrap view (plan section 5, shared with F06) draws the band's thickness in proportion to T(ψ) from model queries; the renderer computes nothing (master U7) |
| Cursor | A002's marker is the cursor: ψ in steps of θ/100 (2.25° for the preset), by drag or arrow keys; it is not a parameter (master S3). A new committed case resets it to ψ = 0 (the slack end) |
| Export grid | 100 equal intervals from 0 to θ, both ends included, plus the cursor row (band and rope with turns); a block run exports no grid |
| Time | No time coordinate: the drum's turning is drawn as a curved arrow (FS5); nothing is animated in time and Play is not offered (5.5-F2). Reduced motion: nothing changes |
| Convergence | Not applicable: no numerical method runs in the model. The reference script's Runge-Kutta march agrees with e^(μθ) to 3 × 10⁻¹³ (5.2) |

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

Learner text: `draft/content.md` blocks `F07-intro` and `F07-FIG1`. The manuscript adds one refresher sentence on e^(μθ) from Belt tension and power.

- **Application and question.** The hoist brake and the engine test bed; the driving question (1.3). Figure F07-FIG1 (original, procedural): a hoist drum with a band brake and its lever, the drum's turning arrow, the pull at the end of the lever.
- **Prerequisite refresher.** Two sentences and one link: "In Friction and inclined plane you met the rule that friction acts against the way a body slips over the other surface. Here the drum slips under the block or the band, and friction drags them the way the drum's surface moves."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes (an estimate)." `[New]`, not measured (1.1, 5.5-F20).
- **Teaching values.** The sentences of 1.3.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Learner text: `draft/content.md` blocks `F07-C1` to `F07-C7` with figures `F07-FIG2` to `F07-FIG5`.

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, one question. Figures are stills of the Experiment or drawings in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Question (asked as the quick check of the block; 5.5-F42) |
|---|---|---|---|---|---|
| F07-C1 | What a brake does | "A brake presses a lining on a turning drum. Friction on the drum acts against its turning, with a torque of μ × N × r. Everything the drum gives up becomes heat." | F07-FIG2: the block brake, its lever, the drum's arrow | — | "Where does the drum's energy go?" |
| F07-C2 | Which way friction acts | "First ask which way the drum's surface moves under the block. The drum drags the block that way. The block drags the drum the other way, against its turning. They are two forces of one pair." The learner text states the drawn layout: pivot at the left end of the lever, block on top of the drum, pull downward at the right end. | F07-FIG2 with the two friction arrows, one on the block, one on the drum, labelled | M-b | "Turning counter-clockwise, which way does the drum drag the block?" |
| F07-C3 | The lever's balance | "Take moments about the pivot. The pull turns the lever one way. The drum's push turns it the other way. Friction's line passes below the pivot by c, so it turns the lever too: with the drum counter-clockwise it helps the pull, and N = 477.9 N; reversed, it fights the pull, and N = 425.2 N. The block is short, so N and friction are taken at one point. At 300 rev/min, turning counter-clockwise, the preset brake turns 841 W into heat." (f07:L8, L10, L14) | F07-FIG3: the lever alone with its forces and their arms a, b, c | M-a | "If the rubbing face were level with the pivot, would the direction matter?" |
| F07-C4 | Helping, and gripping by itself | "On the helping side, the higher the pivot above the rubbing face, the more friction helps. At 400 mm the preset brake gives 2.4 times its torque. At 685.7 mm it grips by itself: no pull is needed, and the lever must be lifted to let go. A brake that helps itself too much can jam." (f07:L26, L35) | F07-FIG3 with c raised, badge "Grips by itself" | M-c | "Is more help from friction always better?" |
| F07-C5 | A band round the drum | "A band is the belt of Belt tension and power with the drum turning under it. The band is tight where the drum's surface runs in under it, and each bit of wrap multiplies the tension: over 225° the tight end carries 2.669 times the slack end. The braking torque is (T_1 − T_2) r. In a simple band brake one end of the band is on the lever's pivot; the band's thickness is left out of the radius." (f07:L45, L46) | F07-FIG4: the band brake, the pin end and the lever end labelled, band thickness showing tension | M-d | "Which end of the band is tight: the one on the lever, or the one where the drum runs in?" |
| F07-C6 | Why the band cares about direction | "The pull only holds the lever end. With the slack end on the lever, 120 N on the lever gives 200.3 N·m. Reverse the drum and the lever must hold the tight end: only 75.04 N·m, 2.669 times less. A simple band brake never grips by itself." b is the distance from the pivot to the line of the band, at right angles; the preset values (a, b, r, F, wrap, μ) are listed with it. (f07:L47, L51, L52, L62) | F07-FIG4 both ways side by side | M-a | "Reverse the drum. Does the torque go up or down?" |
| F07-C7 | Measuring power with a rope | "A rope brake holds a turning drum with a dead weight on one end and a spring balance on the other. The difference of the two readings, times the radius to the rope's centre, is the torque; times the speed, it is the power. The dynamometer measures two forces and a speed; the power is worked out. μ = ln(W/S)/θ follows from W/S = e^(μθ). The rope brake is an absorption dynamometer; transmission dynamometers are not covered." | F07-FIG5: the rope brake with W, S, D and d | M-e | "If the rope were thicker, would the same readings mean more power or less?" |

### 3.3 Experiment (route `experiment`)

Learner text: `draft/content.md` section `F07-experiment`, blocks `F07-A001` to `F07-A003`.

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five per activity (X1, V2); there is no Play (2.8, 5.5-F2). The activity choice is one selector (A001 Which way does friction push the lever?, A002 Wrap a band, A003 Measure the power) and is outside the five-control count, as in F01 and F03. Entry (FA4): the preset block brake with the drum's turning arrow, the lever and the block drawn, no numbers, nothing moving, one instruction sentence. Justified value on entry: in A003 the two readings, 400 N and 35 N, because the task is to compute from them (plan 6.7 heading 7). No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F07-A001) | Which way does friction push the lever? | "Reverse the drum and watch the friction arrow on the block. Then lower the block's face further below the pivot." | Reverse the drum; face height c (steps 0, 40, 200, 400, 600, 700 mm); Reset this; More; Next | At c = 40 mm: "With the top of the drum moving toward the pivot, the drum drags the block that way and presses it on harder: 26.76 N·m. Moving away from the pivot, it eases it off a little: 23.81 N·m." At 0 mm: "Level with the pivot: 25.20 N·m both ways." At 600 mm, counter-clockwise: "Eight times the torque of a level face for the same pull: 201.6 N·m." At 700 mm, counter-clockwise: the self-locking sentence (2.6). (f07:L29 to L40) | The lever with its three forces and their moments; the arm b − μc; where friction helps, the self-grip height 685.7 mm (f07:L26); pin and bearing forces; heat rates |
| 2 (F07-A002) | Wrap a band | "Reverse the drum and see which end of the band goes tight. Then move the marker round the band." | Reverse the drum; the marker on the band (2.25° per step); Reset this; More; Next | "The band is tight where the drum runs in under it. With the slack end on the lever the brake gives 200.3 N·m; reversed, only 75.04 N·m." At the marker: "Here the band pulls with {T} N." (f07:L44 to L61) | The ratio 2.669 = e^(μθ); the lever balance F a = T b; the pull for 150 N·m, 89.9 N or 239.9 N (f07:L53, L54); heat rates 6.29 and 2.36 kW |
| 3 (F07-A003) | Measure the power | "Hang the weight, read the spring balance, and work out the power." | Weight (200, 400, 600 N); Reset this; More; Next | At 400 N, shown with More or a new weight and not on entry: "The rope takes 365.0 N more on the weight side. At 250 rev/min the drum gives up 5.83 kW to the rope, all of it as heat." Across the weights: "The spring balance always reads 8.75 % of the weight on this rope: the grip sets the ratio. The power grows with the weight: 2.91, 5.83 and 8.74 kW." (f07:L72 to L86) | M = (W − S)(D + d)/2 = 222.7 N·m and P = 5.83 kW; leaving out the rope's thickness, 5.73 kW (1.6 % low, f07:L68); μ = ln(W/S)/θ = 0.258 (f07:L69) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F07-A001 | LO1, LO2 | Preset block, c = 40 mm, drum counter-clockwise | Explored after both directions at one height and after the 700 mm height; no score (X7) | The observation sentences; the badge | P001, P004, P007, P101 to P104 |
| F07-A002 | LO3 | Preset band, drum clockwise (lever end slack), marker at the slack end | Explored after both directions and the marker at both ends | The observation sentences | P002, P005, P105, P106 |
| F07-A003 | LO4 | Rope brake, 400 N | Explored after two weights | The observation sentences | P003, P006, P107, P108 |

Arrows (FA1 to FA3): the pull F (solid, grip mark), the normal force N (dashed), friction μN on the block and on the drum (dotted, badge "sliding"; on a held drum "holding"), on one force scale per activity printed as a bar ("200 N" in A001, "500 N" in A002) `[New]`; in A002 the band's thickness shows tension, labelled "tight" and "slack" (FB1). Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("larger", "smaller", "the same"; in A002 "the lever end", "the pin end"; in A003 "more", "less", "the same"), never marked (X5). It sits above the drawing.

### 3.4 Solved problems (route `solve`)

Learner text: `draft/content.md` blocks `F07-P001` to `F07-P007` and `F07-FIG6`.

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Block brake: friction directions, lever balance about the pivot, braking torque, both directions; pull for a wanted torque | P001 | P004, P007 |
| M2 Self-locking: the height or coefficient at which a block brake grips by itself | P001 (c) | P007 |
| M3 Band brake: tight end, tensions, torque and pull, both directions; pull for a wanted torque | P002 | P005 |
| M4 Rope brake: torque, power, the thin-rope approximation, μ from the readings | P003 | P006 |
| M5 Heat rate from the braking torque and the speed | P001 (d), P002 (d), P003 | P006 |

Mapping of the chapter plan's case names (finding 5.5-F1):

| Plan name (6.7 heading 8) | This file | Role |
|---|---|---|
| F07-W1 | F07-P001 | worked, M1, M2, M5 (heat rate added) |
| F07-W2 | F07-P002 | worked, M3, M5 (heat rate added) |
| F07-W3 | F07-P003 | worked, M4, M5 |
| F07-P1 | F07-P004 | practice, M1 |
| F07-P2 | F07-P005 | practice, M3 |
| F07-P3 | F07-P006 | practice, M4, M5 |
| — (new) | F07-P007 | practice, M1, M2 |
| heading 9 blueprint | F07-P101 to F07-P108 | assessment, two per objective |
| heading 7, activities 1 to 3 | F07-A001 to F07-A003 | Experiment |
| starter section 5 | fixture F07-F0 | — |

All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, the free body, the principle, substitutions with units, the result with its direction in words and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001, P002 and P003 open A001, A002 and A003; the others have no lab link (one preset per device, FD-2). Answers are checked with the rule of 3.6.

**F07-P001 (worked; M1, M2, M5; plan W1).** A block brake: the pull of 180 N acts 600 mm from the pivot; the block is 240 mm from the pivot; its rubbing face is 40 mm below the pivot; drum radius 160 mm; μ = 0.35. (a) With the drum turning counter-clockwise, find the normal force and the braking torque. (b) Repeat for the drum turning clockwise. (c) How far below the pivot would the face have to be for the brake to grip by itself? (d) Find the heat rate at 300 rev/min both ways.
1. Counter-clockwise: the drum's top surface moves toward the pivot. Friction on the block acts toward the pivot; on the drum, away from it, against the rotation.
2. Moments about the pivot, counter-clockwise positive: −180 × 0.600 + N × 0.240 − 0.35 N × 0.040 = 0, so N = 108/0.226 = **477.9 N**. Friction's moment is clockwise, with the pull: it helps. M = 0.35 × 477.9 × 0.160 = **26.76 N·m** against the rotation (f07:L8, L9; ch:L206).
3. Clockwise: friction reverses and fights the pull: N = 108/0.254 = **425.2 N**; M = **23.81 N·m**. The counter-clockwise drum gets 1.124 times the torque (f07:L14, L15, L18; ch:L207, L208).
4. It grips by itself when 0.240 − 0.35 c ≤ 0: c = 0.6857 m = **685.7 mm**, counter-clockwise only (f07:L26; ch:L210).
5. ω = 300 × π/30 = 31.42 rad/s: heat rate 26.76 × 31.42 = **841 W** counter-clockwise, **748 W** clockwise (f07:L10, L16).
Interpretation: the direction matters only through c; with the face level with the pivot both give 25.20 N·m (f07:L22).

**F07-P002 (worked; M3, M5; plan W2).** A simple band brake: one end of the band on the pivot pin, the other on the lever 100 mm from the pivot; pull 120 N at 500 mm; drum radius 200 mm; wrap 225°; μ = 0.25. Going from the pin end round the band to the lever end is clockwise round the drum. (a) The drum turns clockwise: which end is tight? Find the tensions and the torque. (b) Repeat with the drum reversed. (c) What pull gives 150 N·m each way? (d) Heat rates at 300 rev/min.
1. Ratio: e^(0.25 × 3.927) = **2.669** (225° = 3.927 rad).
2. Clockwise: the drum's surface runs in under the band at the pin end, so the pin end is tight and the lever end slack. Lever: 120 × 0.500 = T_2 × 0.100, T_2 = **600.0 N**; T_1 = 2.66912 × 600.0 = **1601 N**; M = (1601.47 − 600.00) × 0.200 = **200.3 N·m** (f07:L45 to L47; f07x:L30; ch:L215).
3. Reversed: the lever end is tight: T_1 = **600.0 N**, T_2 = 600.0/2.66912 = **224.8 N**, M = **75.04 N·m**, 2.669 times less (f07:L49 to L52; ch:L216).
4. 150 N·m: T_1 − T_2 = 750 N, T_2 = 750/1.66912 = 449.3 N, T_1 = 1199 N. Slack end on the lever: pull 449.3 × 0.1/0.5 = **89.9 N**; tight end on the lever: **239.9 N** (f07:L53, L54; ch:L217).
5. Heat rates: 200.29 × 31.416 = 6292 W = **6.29 kW** and 75.04 × 31.416 = 2357 W = **2.36 kW** (f07:L47, L51).

**F07-P003 (worked; M4, M5; plan W3).** A rope brake: dead weight 400 N, spring balance 35 N, drum 1.2 m across, rope 20 mm thick, 250 rev/min. Find the torque and the power absorbed. How much would leaving out the rope's thickness change it? The rope makes one and a half turns: what is μ between rope and drum?
1. Net pull 400 − 35 = 365 N on the rope's centre line, at (1.2 + 0.02)/2 = 0.610 m: M = **222.7 N·m** (f07:L66; ch:L223).
2. ω = 26.18 rad/s: P = 222.65 × 26.18 = 5829 W = **5.83 kW**, all turned to heat. Check: 365 N × π × 1.22 m = 1399 J per turn, 4.167 turns per second (f07:L67).
3. Without the rope's thickness: 365 × 0.6 × 26.18 = 5733 W = **5.73 kW**, 1.6 % low (f07:L68).
4. The rope slips on the turning drum, so 400/35 = e^(μ × 1.5 × 2π): μ = ln(11.43)/9.425 = **0.258** (f07:L69; ch:L225; finding 5.5-F13 on the plan's 0.259).

**F07-P004 (practice; M1; plan P1).** A block brake must give 60 N·m. Drum radius 150 mm; μ = 0.30; pull at 750 mm, block at 300 mm, face 50 mm below the pivot. Find the normal force and the pull for each direction.
Hints: (1) "Start from the torque: N = M/(μ r)." (2) "Then moments about the pivot: F a = N (b ∓ μ c); minus when friction helps."
Solution: N = 60/(0.30 × 0.150) = **1333 N**; counter-clockwise (friction helps) F = 1333.3 × (0.300 − 0.015)/0.750 = **506.7 N**; clockwise **560.0 N** (f07:L93, L94; ch:L219, L220).

**F07-P005 (practice; M3; plan P2).** A simple band brake must give 400 N·m. Drum radius 250 mm; wrap 270°; μ = 0.30; pull at 800 mm; the band's lever end 120 mm from the pivot. Find the tensions, and the pull when the drum's surface runs in under the band at the pin end, and when it runs in at the lever end.
Hints: (1) "T_1 − T_2 = M/r and T_1/T_2 = e^(μθ), θ in radians." (2) "The lever holds whichever end is on it."
Solution: ratio **4.111**; T_1 − T_2 = 1600 N; T_1 = **2114 N**, T_2 = **514.3 N**; pull **77.1 N** with the slack end on the lever, **317.1 N** with the tight end (f07:L96 to L98; ch:L221, L222).

**F07-P006 (practice; M4, M5; plan P3).** A rope brake: dead weight 650 N, spring balance 48 N, drum 1.5 m, rope 25 mm, 180 rev/min. Find the torque, the power absorbed with and without the rope's thickness, and μ if the rope makes one turn.
Hints: (1) "Radius to the rope's centre: (D + d)/2." (2) "P = M ω; μ = ln(W/S)/θ."
Solution: **459.0 N·m**; **8.65 kW** (**8.51 kW** without the thickness); μ = **0.415** (f07:L100 to L104; ch:L226, L227).

**F07-P007 (practice, new; M1, M2).** A block brake: pull 100 N at 700 mm, block at 250 mm, face 80 mm below the pivot, drum radius 150 mm, μ = 0.40. (a) Find N and the torque both ways. (b) At what height would it grip by itself, and what μ would make it grip by itself at 80 mm? (c) The face is lowered to 600 mm below the pivot. Find the torque with the drum counter-clockwise and compare it with a face level with the pivot. What happens if a new lining raises μ to 0.42?
Hints: (1) "Grips by itself when b − μ c reaches zero." (2) "Near that point a tiny pull gives a huge N."
Solution: (a) counter-clockwise **321.1 N**, **19.27 N·m**; clockwise **248.2 N**, **14.89 N·m** (f07:L108, L109, L114, L115). (b) **625 mm**; μ = 0.25/0.08 = **3.125**, far above any coefficient used in this topic (f07:L118, L119). (c) N = **7000 N**, **420.0 N·m**, 25 times the 16.80 N·m with the face level (f07:L121 to L126). With μ = 0.42 the brake grips by itself (f07:L127): so close to the limit, a small change of lining turns a strong brake into one that jams (M-c).

### 3.5 Assessment (route `assessment`)

Learner text: `draft/content.md` blocks `F07-P101` to `F07-P108`.

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f07_reference.py`; item wording is draft `[New]`. Every block brake item draws the lever with the pivot at the left, the pull at the right and the drum's arrow, and its learner text states that layout, with the block on top of the drum; so do the block brake problems of 3.4 (the friction directions in words hold only for it).

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F07-P101 | LO1 | "A block brake: pull 200 N at 800 mm from the pivot, block at 300 mm, face 60 mm below the pivot, drum radius 200 mm, μ = 0.30. The drum turns clockwise at 400 rev/min. Which way does friction act on the block, and on the drum? Find the normal force, the braking torque and the heat rate." | Block: away from the pivot; drum: toward the pivot, against its turning; N 503.1 N; 30.19 N·m; 1.26 kW (f07:L132 to L136) | (1) "Clockwise, the drum's top moves away from the pivot." (2) "Here friction fights the pull: F a = N (b + μ c)." | 34.04 N·m: "You took friction as helping. Clockwise, the drum drags the block away from the pivot, which eases it off." (f07:L138) "Toward the pivot" for the block: "That is the friction on the drum." |
| F07-P102 | LO1 | "A block brake must give 45 N·m. Drum radius 180 mm, μ = 0.35, pull at 600 mm, block at 250 mm, face 50 mm below the pivot. What pull is needed with the drum turning counter-clockwise, and with it turning clockwise?" | 276.8 N; 318.5 N (f07:L140, L141) | (1) "N = M/(μ r)." (2) "Counter-clockwise, friction helps: F a = N (b − μ c)." | 318.5 N for counter-clockwise: "That is the clockwise pull. Counter-clockwise, friction helps, so less pull is needed." 297.6 N: "You left out friction's moment about the pivot." (f07:L142) |
| F07-P103 | LO2 | "A block brake: pull 80 N at 500 mm, block at 150 mm, face 100 mm below the pivot, drum radius 100 mm, μ = 0.40. With the drum turning which way does friction help? How many times larger is N that way than the other way? How far below the pivot would the face have to be for the brake to grip by itself? A new lining has μ = 0.60: does it grip by itself now, and what braking torque does it give with the drum turning the helping way?" | Counter-clockwise; 1.727; 375 mm; no (b − μ c = 0.09 m is still positive), the torque rises to 26.67 N·m; it would at μ = 1.5 (f07:L145, L156, L157, L159 to L164) | (1) "Friction helps when it turns the lever the same way as the pull." (2) "Grips by itself when b − μ c ≤ 0." | "Yes": "b − μ c = 0.15 − 0.06 = 0.09 m, still above zero, so a pull is still needed." "Clockwise": "Clockwise the drum's top moves away from the pivot, against the pull." |
| F07-P104 | LO2 | "The lever of a block brake is cranked so that the pivot is 80 mm **below** the rubbing face. Pull 120 N at 600 mm, block at 200 mm, drum radius 150 mm, μ = 0.30. In which direction does friction help now? Find the braking torque both ways. How far below the face would the pivot have to be for the brake to grip by itself?" | Clockwise; 18.41 N·m clockwise, 14.46 N·m counter-clockwise; 666.7 mm (f07:L167 to L178) | (1) "Friction's line is now above the pivot, so its moment changes sense." (2) "F a = N (b − μ c) when friction helps and N (b + μ c) when it fights, with c the 80 mm between pivot and face." | 18.41 for counter-clockwise: "With the pivot below the face, the helping direction is clockwise." |
| F07-P105 | LO3 | "A simple band brake: pull 150 N at 600 mm, the band's lever end 120 mm from the pivot, drum radius 250 mm, wrap 240°, μ = 0.30. The drum's surface runs in under the band at the pin end. Which end is tight? Find both tensions and the braking torque." | The pin end; T_1 2635 N, T_2 750.0 N; 471.3 N·m (f07:L181 to L183) | (1) "The lever holds the slack end: T_2 = F a / b." (2) "T_1 = T_2 e^(μθ), θ in radians." | 134.1 N·m: "The lever end is slack here: the band is tight where the drum runs in under it, at the pin end." (f07:L184) A huge ratio: "Change 240° to radians first." |
| F07-P106 | LO3 | "A simple band brake must give 300 N·m. Drum radius 300 mm, wrap 210°, μ = 0.25, pull at 900 mm, the band's lever end 100 mm from the pivot. Find the pull when the slack end is on the lever, and when the tight end is." | 74.1 N; 185.2 N (f07:L186, L187; f07x:L82) | (1) "T_1 − T_2 = M/r = 1000 N; T_1/T_2 = 2.500." (2) "The lever holds the end that is on it." | Swapped: "The slack end on the lever needs the smaller pull: it holds T_2." |
| F07-P107 | LO4 | "A rope brake: dead weight 500 N, spring balance 60 N, drum 900 mm, rope 18 mm, 300 rev/min. Find the torque and the power absorbed." | 202.0 N·m; 6.34 kW (f07:L191, L192) | (1) "Radius to the rope's centre: (D + d)/2." (2) "P = M ω, ω = 2π n/60." | 6.22 kW: "Include the rope's thickness: its tension acts on its centre line." 7.21 kW: "Use W − S, not W." 12.69 kW: "Use the radius, not the diameter." (f07:L193, L194) |
| F07-P108 | LO4 | "A rope brake reads 300 N on the dead weight and 40 N on the spring balance. The rope makes two turns. Drum 500 mm, rope 10 mm, 600 rev/min. What is μ between rope and drum? What power is absorbed? Does the dynamometer measure that power directly?" | μ 0.160; 4.17 kW; no: it measures two forces and the speed, and the power is worked out (f07:L198, L200) | (1) "W/S = e^(μθ), θ = 2 × 2π." (2) "P = (W − S)(D + d)/2 × ω." | 1.007: "θ must be in radians: two turns are 4π." 0.321: "Two turns, not one." (f07:L201) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field, and with `answer`, `expected` and atol all in that same unit (N, N·m, kW, mm; none for a ratio or a coefficient). The model's SI values (heat rate in W, lengths in m) are converted to the box's unit before the rule is applied; fixture F07-F36 holds them so. Proposed values `[New]`, pending FF-15 (as F03 3.6):

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| force | 0.05 N | 0.01 | 276.8 N (P102) | 318.5 and 297.6 for 276.8 (P102); 185.2 for 74.1 (P106) |
| torque | 0.005 N·m | 0.01 | 30.19 N·m; 471.3 N·m | 34.04 for 30.19 (P101); 14.46 for 18.41 (P104); 134.1 for 471.3 (P105) |
| power | 0.0005 kW | 0.01 | 1.26 kW for 1.26454 kW; 6.34 kW; 4.17 kW | 6.22 kW (thin rope, 2.0 % low) and 7.21 kW (W only) for 6.34 kW (P107) |
| length | 0.05 mm | 0.002 | 375 mm (P103) | |
| ratio | 0.0005 | 0.002 | 1.727 (P103) | |
| coefficient | 0.0005 | 0.005 | 0.1603 (P108) | 0.321 for 0.160 (P108) |

A direction ("toward the pivot", "clockwise", "the pin end") and a yes or no are marked separately from any number. The printed answer value is always accepted; 32 of 32 accept and reject checks in the units of the boxes behave as intended, among them every wrong number named in the manuscript (f07x section 9; the 20 checks of f07:L239 to L260 are the same rule in SI). These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

Learner text: `draft/content.md` block `F07-summary`.

- **Take-away** (plan 6.7 heading 9, draft): "Find which way the drum's surface moves. Friction drags the block or the band that way. Whether that helps the lever or fights it decides how hard you must pull."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Block brake, lever balance | F a = N (b − μ c) when friction helps; N (b + μ c) when it fights | short shoe, one normal force; c the pivot's height above the face |
| Braking torque, block | M = μ N r | against the rotation |
| Grips by itself | b ≤ μ c on the helping side | of the brakes in scope, the block brake only |
| Simple band brake | T_1/T_2 = e^(μθ); M = (T_1 − T_2) r; F a = (lever-end tension) × b | one end on the pivot; tight where the drum runs in; θ in radians; never grips by itself (a differential band brake, out of scope, can) |
| Rope brake | M = (W − S)(D + d)/2 | the readings given; rope tension on its centre line |
| Heat rate | P = M ω | all the power becomes heat; nothing said about temperature |

- **Limitations** (FE2, FE3): one μ, at rest and sliding; a short shoe; a band and rope with no mass or stiffness; the band's thickness left out of the radius; the readings of the rope brake are given; nothing about temperature, wear, strength or safety. The coefficients are teaching values.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Chain drives (F08), linked by title with its true status (not labelled available): "A chain gives up friction altogether and grips with teeth." Back link: Belt tension and power, "where the tension ratio e^(μθ) comes from".
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the brake seen along the drum's axis; instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip right (torque, and in A002 both tensions, in A003 the two readings and the power). Mobile: drawing, instruction, sentence, observation, controls, More. Advanced (More): numbers, the moment equation, the pin and bearing forces, the heat rates, the tension table |
| Parameter schema | No numeric input in the Experiment. A001: Reverse the drum and the six face heights; A002: Reverse the drum and the marker; A003: three weights. Each commit is one case; hidden effective values (F, a, b, c, r, μ, θ, ω, D, d, turns, μ of the rope) are listed in More and exported |
| Diagram | Block brake: lever, pivot, block, drum, the drum's curved arrow, the pull, N and the two friction arrows, the arms a, b, c marked; band brake: drum, band with its thickness from the tension query, the pin end and the lever end labelled with "tight" and "slack", the lever and pull; rope brake: drum, rope, weight and spring balance with their readings. All positions and lengths from model outputs only (master U7, A3). Text alternative from the model, for example: "Drum turning counter-clockwise. The drum drags the block toward the pivot. Normal force 477.9 N; braking torque 26.76 N·m against the rotation." |
| Visualization policy (U7) | `2d-only` (plan 6.7 heading 10): lever, block, drum, band and rope all lie in one plane; every force and moment of the model is in that plane. A 3D view would show nothing more and would hide the arms the learner must read. No 3D dependency or asset |
| Plot | A002 More: tension round the band against ψ from 0 to θ, from model queries, fixed vertical scale 0 to 2000 N `[New]`; table alternative with the same points |
| Playback | None (2.8) |
| Construction | Not applicable: no graphical construction method is taught (L3) |
| Compare, feedback, saved observation | A001 keeps the previous direction's torque beside the current one with the change named (U5); A002 shows both directions' torques side by side after the first reversal. The learner may save an observation with the run to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; invalid input cannot occur in the Experiment (no free entry); an imported file with one is rejected with its sentence. The self-locking state in A001 is a valid teaching state, not an error: the badge reads "Grips by itself" and the torque field shows "no value" |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F07"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-xy-ccw-v1"; `parametersSI` (every key of 2.2 present for the run, including hidden effective values); `solverConfig` `{ modelF06: "0.1.0" }`; `assumptions` (the list of 2.1 row Assumptions, with "short shoe", "one μ at rest and sliding", "band layout: pin end to lever end clockwise", "self-locking band 1e−12 b"); `upstream` (F01 and F06 identities and versions, once approved); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5 present for the device, each a Numeric with its status and, where not valid, its reason; in the self-locking state N, M, the pull and the heat rate are empty values with status `unsupported` and reason `f07.self-locking`, never numbers; the thin-rope values labelled `approximate`); `sampling` (coordinate "psi", unit "rad", start 0, end θ, intervals 100, endpoints included; absent for a block run); `cursor`; `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,device,drum_sense,drum_speed_rad_s,effort_mode,pull_N,target_torque_N_m,lever_arm_m,block_arm_m,face_height_m,band_arm_m,drum_radius_m,mu,wrap_rad,rope_mode,dead_weight_N,spring_reading_N,rope_turns,drum_diameter_m,rope_diameter_m,friction_role,normal_force_N,tight_end,tight_tension_N,slack_tension_N,braking_torque_N_m,signed_drum_torque_N_m,heat_rate_W,self_lock_height_m,inferred_mu,status,reason` (cells that do not apply to the device left empty). (2) The tension round the wrap at the export grid plus the cursor row: `row,psi_rad,tension_N,friction_per_radian_N_per_rad,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe; numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs, the drawing at the case, the learner's observation, results (N or the tensions, the torque with its sense in words, the heat rate, the friction role or tight end), assumptions, conclusion.

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f07 output; the chapter output prints three to six figures and is cited where it holds the number. **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the run's natural scale: for forces F a / b (block, band) or W (rope), in N; for torques that force × r (or × (D + d)/2), in N·m; for heat rates the torque scale × ω, in W; 1 × 10⁻¹² m for heights; 1 × 10⁻¹² for ratios and coefficients. States, statuses, tight ends, friction directions and codes must match exactly. Inputs are SI. In `draft/fixtures.json` each case carries a `units` object, one unit per numeric value (each F36 case one `unit`), and each block case with values carries `frictionOnBlock` and `frictionOnDrum` (`toward-pivot`, `away-from-pivot` or `none`). Unless stated: `effortMode` `given-pull`; block and band at ω = 0 (heat rate 0).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F07-F0 | Starter hand-check: band, θ = π, μ = ln 3/π = 0.34969915256606, r = 0.2, a = b = 1, `drumSense` `cw`, `given-torque` M = 40, ω = 10 | T_1 300, T_2 100, pull 100; heat rate 400; ratio 3 | ch:L228, L229; f07:L204 to L206 | Starter check kept; executed 22 December 2026, correct |
| F07-F1 | Block preset: F 180, a 0.6, b 0.24, c 0.04, r 0.16, μ 0.35, `ccw`, ω 31.4159265358979 | role `helps`; arm 0.226; factor 1.06194690265487; N 477.87610619469; friction 167.256637168142 toward the pivot on the block; M 26.7610619469027; signed −26.7610619469027; heat 840.723556146508; pin force (167.256637168142, −297.87610619469), size 341.621072708499; bearing (−167.256637168142, 477.87610619469), size 506.300657266603 | ch:L205, L206; f07:L6 to L11 | Ordinary nominal case |
| F07-F2 | F1 with `cw` | role `opposes`; arm 0.254; N 425.196850393701; M 23.8110236220472; signed +23.8110236220472; heat 748.045368854766; pin force size 286.824963587759; bearing size 450.48798638682; torque ratio F1/F2 1.12389380530973 | ch:L207, L208; f07:L12 to L18 | Direction reversed |
| F07-F3 | F1 with c = 0, both senses | role `neutral`; N 450; M 25.2; heat 791.681348704628 both ways | ch:L209; f07:L19 to L25 | Neutral face |
| F07-F4 | A001: F1 with c = 0, 0.04, 0.2, 0.4, 0.6, 0.7, both senses (12 cases) | as printed; ccw: N 635.294117647059, 1080, 3600 at 0.2, 0.4, 0.6 (torques 35.5764705882353, 60.48, 201.6; factors 1.41176470588235, 2.4, 8); ccw at 0.7 `self-locking`; cw at 0.7 N 222.680412371134 | ch:L211 to L213; f07:L29 to L40 | Activity A001 |
| F07-F5 | Self-grip height of F1 (ccw); F1 with c = 0.6857136, 0.685714285714217, 0.685714285714286, 0.685714971428571 (ccw); the self-locking heights also with `cw` | lock height 0.685714285714286; states `helps` (N 450000000.028693), `self-locking`, `self-locking`, `self-locking`; at c = b/μ with `cw`: `opposes`, N 225 | ch:L210; f07:L26, L210 to L215 | **Self-locking state** and its boundary on both sides; the band |
| F07-F6 | Band preset: F 120, a 0.5, b 0.1, r 0.2, μ 0.25, θ 3.92699081698724, `cw`, ω 31.4159265358979 | ratio 2.66911699504154; tight end `pin`; T_1 1601.47019702492; T_2 600; M 200.294039404984; heat 6292.42282752524 | ch:L214, L215; f07:L44 to L47 | Ordinary nominal band |
| F07-F7 | F6 with `ccw` | tight end `lever`; T_1 600; T_2 224.793443342735; M 75.0413113314531; signed −75.0413113314531; heat 2357.49232394637; F6/F7 torque ratio 2.66911699504154 | ch:L216; f07:L48 to L52 | Direction reversed |
| F07-F8 | F6 in `given-torque`, M 150, both senses | T_1 1199.33938257656, T_2 449.339382576556; pull 89.8678765153111 (`cw`), 239.867876515311 (`ccw`) | ch:L217; f07:L53, L54 | Inverse band |
| F07-F9 | A002 queries on F6: ψ = 0, θ/4, θ/2, 3θ/4, θ | tension 600, 766.907796733878, 980.245947818686, 1252.93043349823, 1601.47019702492; friction per radian 150 … 400.367549256231 | f07:L55 to L61 | Wrap query and grid |
| F07-F10 | Rope preset: W 400, S 35, D 1.2, d 0.02, ω 26.1799387799149, `readings`, turns 1.5; and turns 1 | M 222.65; P 5828.96336934806; work per turn 1398.95120864353; thin M 219, P 5733.40659280137; μ 0.258479987089234 (1.5 turns), 0.387719980633851 (1 turn) | ch:L223 to L225; f07:L65 to L70 | Ordinary nominal rope brake |
| F07-F11 | A003: `grip`, μ 0.258479987089234, turns 1.5, W 200, 400, 600, other inputs as F10 | S 17.5, 35, 52.5; P 2914.48168467403, 5828.96336934806, 8743.44505402209 | f07:L71 to L86 | Activity A003 |
| F07-F12 | P004: block, `given-torque` M 60, r 0.15, μ 0.3, a 0.75, b 0.3, c 0.05, both senses | N 1333.33333333333; pull 506.666666666667 (`ccw`), 560 (`cw`) | ch:L219, L220; f07:L93, L94 | Practice case |
| F07-F13 | P005: band, `given-torque` M 400, r 0.25, θ 270°, μ 0.3, a 0.8, b 0.12, both senses | ratio 4.11120714288535; T_1 2114.26984013548, T_2 514.269840135476; pull 77.1404760203213 (`cw`), 317.140476020321 (`ccw`) | ch:L221, L222; f07:L96 to L98 | Practice case |
| F07-F14 | P006: rope W 650, S 48, D 1.5, d 0.025, ω 18.8495559215388, turns 1 | M 459.025; P 8652.41740688433; thin P 8510.57449857475; μ 0.414721391235153 | ch:L226, L227; f07:L100 to L104 | Practice case |
| F07-F15 | P007: block F 100, a 0.7, b 0.25, c 0.08, r 0.15, μ 0.4; both senses; c 0.6 `ccw`; c 0.6 with μ 0.42 `ccw` | ccw N 321.100917431193, M 19.2660550458716; cw N 248.22695035461, M 14.8936170212766; lock height 0.625; lock μ 3.125; c 0.6: N 7000 (6999.99999999999), M 420, factor 25; μ 0.42: `self-locking` | f07:L105 to L127 | Practice case; near the limit |
| F07-F16 | P101: block F 200, a 0.8, b 0.3, c 0.06, r 0.2, μ 0.3, `cw`, ω 41.8879020478639 | `opposes`; N 503.14465408805; M 30.188679245283; heat 1264.5404391808 | f07:L131 to L138 | Assessment answer |
| F07-F17 | P102: block `given-torque` M 45, r 0.18, μ 0.35, a 0.6, b 0.25, c 0.05, both senses | N 714.285714285714; pull 276.785714285714 (`ccw`), 318.452380952381 (`cw`) | f07:L139 to L142 | Assessment answer |
| F07-F18 | P103: block F 80, a 0.5, b 0.15, c 0.1, r 0.1, μ 0.4 both senses; μ 0.6 `ccw` | ccw N 363.636363636364, M 14.5454545454545; cw N 210.526315789474, M 8.42105263157895; ratio 1.72727272727273; lock height 0.375; μ 0.6: `helps`, N 444.444444444444, M 26.6666666666667; lock μ 1.5 | f07:L143 to L164 | Assessment answer |
| F07-F19 | P104: block F 120, a 0.6, b 0.2, c −0.08, r 0.15, μ 0.3, both senses | ccw `opposes`, N 321.428571428571, M 14.4642857142857; cw `helps`, N 409.090909090909, M 18.4090909090909; lock height (cw) −0.666666666666667 (signed; the learner's answer is its size, 666.7 mm below the face) | f07:L165 to L178 | Assessment answer; negative c |
| F07-F20 | P105: band F 150, a 0.6, b 0.12, r 0.25, θ 240°, μ 0.3, `cw` | tight `pin`; ratio 3.51358562428573; T_1 2635.1892182143; T_2 750; M 471.297304553575 | f07:L179 to L184 | Assessment answer |
| F07-F21 | P106: band `given-torque` M 300, r 0.3, θ 210°, μ 0.25, a 0.9, b 0.1, both senses | ratio 2.50001781362063; T_1 1666.65874959596; T_2 666.658749595961; pull 74.0731943995513 (`cw`), 185.184305510662 (`ccw`) | f07:L185 to L188 | Assessment answer |
| F07-F22 | P107: rope W 500, S 60, D 0.9, d 0.018, ω 31.4159265358979 | M 201.96; P 6344.76052318995; thin P 6220.35345410779 | f07:L189 to L194 | Assessment answer |
| F07-F23 | P108: rope W 300, S 40, D 0.5, d 0.01, ω 62.8318530717959, turns 2 | M 66.3; P 4165.75185866007; μ 0.160340887785046 | f07:L195 to L201 | Assessment answer |
| F07-F24 | F1 and F6 with μ = 0 | block `neutral`, N 450, M 0; band ratio 1, M 0; block `given-torque` with μ = 0: `unsupported` `f07.no-friction` | f07:L207 | Smooth drum |
| F07-F25 | F1 and F6 with F = 0 | N 0, M 0; band M 0 | f07:L208 | No pull |
| F07-F26 | F1 with ω = 0 | outputs as F1 except heat rate 0; state "Drum held still" | f07:L209 | Drum at rest |
| F07-F27 | F1 with c = −0.04 and `cw` | N 477.87610619469 (equal to F1) | f07:L216, L217 | Mirror property |
| F07-F28 | 12 cases: block F1 geometry with c = −0.3, −0.04, 0, 0.04, 0.3 and band F6, both senses | signed drum torque × s ≤ 0 in every case (largest 0) | f07:L219, L220 | Friction on the drum always opposes its rotation |
| F07-F29 | F6 with θ = 1 × 10⁻⁶ ° | ratio 1.00000000436332; M 5.23598760082678e−07 | f07:L221 | Small-wrap limit |
| F07-F30 | Upper domain: block F 5000, a 3, b 0.01, c 0, r 1, μ 1, ω 500; band F 5000, a 3, b 0.005, r 1, μ 1, θ 359°, `cw`, ω 500 | block N 1500000, M 1500000, heat 7.5e8; band ratio 526.226650628195, T_1 1578679951.88458, M 1575679951.88458 | f07:L222 to L233 | Domain corners |
| F07-F31 | Rope W 400, S 399.999, preset drum | M 0.000609999999985575 | f07:L234 | Readings nearly equal |
| F07-F32 | F1 with F = 360 | M 53.5221238938053 (twice F1) | f07:L237 | Scaling |
| F07-F33 | Block b 0.05, c −0.10, r 0.16 (pivot inside the drum); rope S = W and S > W | `invalid-input`, `f07.pivot-inside-drum`; `invalid-input`, `f07.spring-not-less-than-weight` | f07:L235, L236; by rule (2.6) | Cross-field constraints |
| F07-F34 | F1 with, one at a time: μ = −0.01; F = 5001; a = 0.04; b = 0.009; c = 1.01; r = 0.019; ω = 501; band θ = 0 and θ = 2π; rope d = 0.11; turns 0.2 and 10.5 | `f07.mu-negative`; then `f07.out-of-range` with the field | by rule (2.2, 2.6) | Single-field domains |
| F07-F35 | F1 with F = NaN; without `mu`; `targetTorqueNm` in `given-pull`; `wrapRad` on a block; `ropeMu` in `readings`; queries on F6 at ψ = −0.01 and θ + 0.01; any query on F1 | `invalid-input`, `f07.not-valid`; queries `unsupported`, `f07.angle-outside-wrap`, `f07.no-wrap` | by rule (master S2; 2.6, 2.8) | Non-finite, missing, unknown keys; query domain |
| F07-F36 | The answer rule of 3.6, in the unit of each box, against the printed answers and every wrong number named in the manuscript | 32 of 32 as intended | f07:L239 to L260; f07x:L160 to L191 | Marking check |

Coverage of the template's categories: ordinary source-style cases F12 to F23 (new numbers, no source); independently derived nominal F0, F1, F6, F10; limit and zero F3, F24, F25, F26, F29, F31; invalid cross-field F33; invalid single-field F34, F35; singular: none; branch: the named states of 2.6 (friction role, tight end), with the self-locking boundary on both sides F5; event: none; infeasible: none; unsupported F5, F15, F24, F35; symmetry and property F7 (reversal divides by e^(μθ)), F27, F28, F32; energy: heat rate by friction × sliding speed and work per turn (5.2); grid convergence: not applicable (no numerical method in the model), replaced by the route agreement of 5.2; exact against approximate: the thin rope, F10, F14, F22.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f07_reference.py`, exit 0 in about 2 s, 330 lines, output byte-identical on a second run, line-feed endings. Largest disagreement between routes, per quantity (f07:L262 to L278; 121 comparisons in 15 quantities): block normal force, lever formula against the free body solved by elimination with moments about the pull point and the friction direction from the drum's surface velocity, 1.1 × 10⁻¹⁵; braking torque, μ N r against the cross product about the drum centre, 9.4 × 10⁻¹⁶; block heat rate, M ω against friction force × sliding speed, 1.0 × 10⁻¹⁵; self-grip height, b/μ against bisection on the determinant of the lever system, 0; band ratio, e^(μθ) against a Runge-Kutta march of dT/dψ = μT in 4000 steps, 3.0 × 10⁻¹³ (at μθ = 6.27); band torque and heat rate, (T_1 − T_2) r against the friction summed round the wrap, 2.2 × 10⁻¹³; tight end, from the sense against the end at which the surface enters, no disagreement; pulls for a wanted torque, closed forms against bisection, 2.0 × 10⁻¹⁵; rope power, torque × ω against work per turn × turns per second, 1.4 × 10⁻¹⁶; μ from two readings, against bisection on the march, 1.9 × 10⁻¹⁵; spring reading in grip mode, 4.3 × 10⁻¹⁵. The free-body route uses the same physics as (1), so it checks the directions, signs and arithmetic, not the short-shoe model itself (plan 12). Section 10 of the f07 output confirms that 48 of 48 cited chapter values print the same digits as this script (f07:L280 to L329).

**Revision 0.3 (24 December 2026, same machine):** `f07_reference.py` was corrected in one line of text (the count of property cases, 5.5-F26) and re-run; the only changed output line is f07:L220, and no line moved. `reference/f07_extra.py` (158 lines of output, f07x) prints the working values of the manuscript, applies the answer rule to the answers as printed, 5 of 5 accepted (f07x:L82 to L87), and in its section 8 evaluates the fixture cases a second time at full precision. `reference/make_fixtures.py` writes `draft/fixtures.json` (F07-F0 to F36) from the functions of `f07_reference.py` (pivot and bearing forces from the closed form, checked against the free-body solution); every non-zero expected number is matched to a printed line, and a second run is byte-identical. `reference/check_content.py` looks up every number of `draft/content.md` in the two outputs (without section 8 of f07x): 881 of 881 found, 264 of them answer numbers. A number found is a number some reference line prints, not proof that it stands in the right place. Run records are in the commits of this revision; none of this is a test of the application.

**Revision 0.4 (24 December 2026, same machine):** `f07_extra.py` gained section 9, appended after the earlier end of its output so that no line number moved (the answer rule in the unit of each box, 32 of 32 as intended). `make_fixtures.py` adds units, friction directions, the pin and bearing force sizes (F1, F2, F26), the normal-force ratio of F18, the learner's size of F19's signed height, the ten-turn limit of F34 and the box-unit cases of F36, each F36 case checked against section 9. `check_content.py` also searches section 9: 915 of 915 numbers found, 270 of them answer numbers. `f07_reference_output.txt` is unchanged.

**Revision 0.6 (24 December 2026, same machine):** `f07_extra.py` gained section 10, appended after section 9 so that no line number moved: the working numbers the written sections print. `make_fixtures.py` copies them into a `written` block of `draft/fixtures.json`; no fixture case changed.

**Property tests** (to be written in T2, not executed): the block torques are equal both ways when c = 0; (c, s) → (−c, −s) leaves N unchanged; the friction on the drum always opposes its rotation; reversing the band's drum from clockwise to counter-clockwise swaps its tight and slack ends and divides the torque by e^(μθ) for the same pull; the band never reports `self-locking`; every torque scales with the pull; the heat rate is zero at rest and scales with ω; the tension query increases from T_2 at ψ = 0 to T_1 at ψ = θ; the rope power from M ω equals work per turn × turns per second; in `grip` mode S/W = e^(−μθ) for every W.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; every torque sentence carries "against the rotation" or the drum's sense; no sentence calls a brake safe or a heat rate a temperature (FE3); the self-locking sentence never carries a number.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (no numbers, X1 counts); A001 both directions at 40 mm and the 700 mm self-locking state; A002 both directions and the marker by drag and by keyboard; A003 the three weights; keyboard-only route; mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and both CSV tables, with the empty self-locking cells); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3 | A001 | P001; P004 | P101, P102 | F1 to F4, F12, F16, F17, F24 to F26, F28, F30, F32 |
| LO2 | C3, C4 | A001 | P001 (c); P007 | P103, P104 | F4, F5, F15, F18, F19, F27 |
| LO3 | C5, C6 | A002 | P002; P005 | P105, P106 | F0, F6 to F9, F13, F20, F21, F24, F29, F30 |
| LO4 | C7 | A003 | P003; P006 | P107, P108 | F10, F11, F14, F22, F23, F31 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference output and the task brief. The plan is not edited; each is for its next draft or for faculty.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1 to W3 and P1 to P3; master L4 reserves `<topicId>-Pnnn` for problems, so "F07-P1" and "F07-P001" could be read as one ID | plan 6.7 heading 8; master L4 | F07-P001 to P007 and P101 to P108, with a mapping (3.4) |
| 5.5-F2 | All three of the plan's activities list "Play", but the model has no time coordinate: a brake on a steadily turning drum is a static balance | plan 6.7 heading 7 | No Play; the drum's turning is a curved arrow (2.8, 3.3) |
| 5.5-F3 | The driving question ("more than two and a half times the pull the other way") fits the band brake (ratio 2.669), but the plan's entry device is the block brake, whose ratio is only 1.124 | plan 1, 6.7 headings 3, 6, 7 | The question names the band brake and is answered in A002; A001 stays the entry (1.3, 3.3) |
| 5.5-F4 | FM3's sentence for the self-locking block, "No pull is needed, and none would release it", is not true: lifting the lever (a negative pull) releases it | FM3 | "You would have to lift the lever to let go" (2.6) |
| 5.5-F5 | FB2 says the equals sign of e^(μθ) is never shown without "at the point of slipping". A band or rope on a turning drum slips all the time, so the ratio holds whenever the drum turns, with the sliding μ | FB2; FE2 | F07 says "while the drum turns under it" (2.4). F06 words its offer "at the point of slipping, or while it slips steadily" (its 5.5-F3); closed for F06, open for the plan's FB2 |
| 5.5-F6 | W3 asks for μ "if the rope makes one and a half turns and is slipping"; a rope on a turning drum is always slipping, so the condition is redundant | plan 6.7 heading 8 | Worded "the rope slips on the turning drum" (P003) |
| 5.5-F7 | Activity 3 changes the weight on the rope, but FE2 says the readings are given, not simulated: with a new weight the spring reading must come from somewhere | plan 6.7 heading 7; FE2 | `grip` mode, S = W e^(−μθ) with μθ fixed by the preset's readings (WD-4) |
| 5.5-F8 | LO2 ("find the condition at which the brake grips by itself") has no action in the plan's activities, only "the height c and the self-grip limit" in More | plan 6.7 headings 2, 7 | A001 adds the face-height steps, one past the limit (3.3) |
| 5.5-F9 | The task brief of 22 December 2026 asks for "block or shoe, band, band and block" brakes and for "absorption and transmission dynamometers as the plan scopes them". The plan scopes the block, the simple band and the rope brake only, and lists band-and-block brakes as out of scope (FF-10) and other dynamometers as FF-16 | plan 6.7 heading 5; FF-10, FF-16 | Out of scope, removable as WD-1 (1.2) |
| 5.5-F10 | The task brief names F05 as the owner of the belt tension ratio; the plan gives it to F06 (FM1 "traction/tension/power"; FD-5) | FM1; FD-5 | F06, as the plan (2.7); F06 agrees (its 5.5-F11) |
| 5.5-F11 | The plan's block-brake frame puts the rubbing face below the pivot only. The helping direction depends on the sign of c; the plan's assessment line "say for a drawn brake whether friction helps the lever" needs the other case too | plan 6.7 heading 5 | c signed (WD-2); P104 |
| 5.5-F12 | FE2 calls the rope-brake power "exact from the two readings"; it is exact for a rope whose tension acts on its centre line, which is idealised; the plan's 5.73 kW without the rope's thickness is an approximation of it, 1.6 % low | FE2; 6.7 heading 8 | Labelled (2.4, 2.5) |
| 5.5-F13 | W3's answer "μ = 0.259" rounds the chapter's printed 0.2585 a second time; the value is 0.258480, so 0.258 to three decimals. FM4 gives no rule for a coefficient | 6.7 heading 8; ch:L225; FM4 | μ to three decimals (2.5): 0.258 (P003) |
| 5.5-F14 | FE3 ("no heat design") and the starter ("no heat design") allow no heat rate to be shown, but the brief asks for it and the power is the rate of heat. The plan gives no drum speed for the block and band presets | FE3; plan 6.7 heading 6 | Heat rate P = M ω only, no temperature; 300 rev/min `[New]` (2.2) |
| 5.5-F15 | **Against F01, for its owner:** F01 has μs and μk; F07 uses one μ for a drum held still and a drum turning. The "most the brake can hold" on a still drum would use μs | F01 2.2, 2.7 | One μ, stated (2.1, 2.6); F01 0.3 keeps both and calls one μ the case μs = μk = μ (its 5.5-F21); for faculty (FF-1) |
| 5.5-F16 | **Against F01 (draft 0.2):** F01 2.7 offered F07 "items 1 and 2", including the friction angle; F07 does not use the friction angle | F01 2.7 | Closed: F01 0.3 offers item 1 only (its 5.5-F22) |
| 5.5-F17 | **Against F03 (draft 0.2):** F03 2.7 item 4 owned "the power lost M ω", the same relation as F07's heat rate and F04's slip heat; it is general mechanics, and master P2 asks for one owner | F03 2.7 | Closed: F03 0.3 withdraws the claim (its 5.5-F17) and F04 0.3 claims none (its 5.5-F17); F07 applies the relation to its own torques (2.7 item 4) |
| 5.5-F18 | The plan says the block brake's two routes are "the same algebra". This file's route B takes moments about the pull point and finds the friction direction from the drum's surface velocity, so the direction rule is checked independently; the short-shoe model itself is still checked by nothing | plan 6.7 heading 5, 12 | Stated (5.2) |
| 5.5-F19 | The plan's table does not give the pin force or the drum bearing's load, which a learner needs to see that friction also loads the pivot | 6.7 heading 6 | Outputs in More (2.5) |

Topic-level findings:

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F20 | Master L1 asks the Introduction for an estimated effort; the chapter plan gives none and nothing is measured | 45 minutes as a labelled estimate `[New]` (1.1, 3.1), to be replaced by a measured figure; for the owner |
| 5.5-F21 | The band's rig layout (pin end to lever end clockwise), the self-locking band 1 × 10⁻¹² b, the force and tension scales and every `[New]` domain bound are unmeasured proposals | Kept as `[New]` |
| 5.5-F22 | (Revision 0.2) F06 had no specification, so F07's dependence on it could not be checked | Closed in revision 0.3: F06 0.2 checked (2.7). The edge stays a candidate until approved; the reference scripts recompute the ratio |
| 5.5-F23 | F06 0.2 accepted a wrap of at most six turns (12π); revision 0.2 of this file allowed ten turns of rope | Closed in revision 0.4: F06 0.3 accepts 20π, and F07 allows 0.25 to 10 turns again (2.2, WD-7) |
| 5.5-F24 | F06 0.2 offered the ratio only inside a full run that needs a mass, a speed, a way of fixing the tensions and a tension in 1 N to 100 000 N | Closed: F06 0.3 offers the entry `wrapRatio` (2.7 (iv)) |
| 5.5-F25 | F07 finds μ from two rope readings, ln(W/S)/θ, which is F06's relation turned round; F06 0.3 offers no inverse for μ (its wrap-needed relation solves for θ) | Kept in F07 as a rearrangement of the ratio it consumes (2.7 item 3); if F06 offers the inverse, F07 takes it |
| 5.5-F26 | Errors found in revision 0.2 of this file while drafting the manuscript: figure F07-FIG6 named but never described; the property line said 22 cases where the script runs 12; "eases it off a little" at heights where the torque nearly halves; F5 worded two ways; "raise the block's face below the pivot" where the face moves further down; P106's 74.07 N printed to two decimals against the force rounding (one decimal); P103 asked "how many times larger" without saying than what, and listed a torque it had not asked for; P104's hint used the sign symbol s in learner text; P002 wrote (1601 − 600.0) × 0.200 = 200.3, which multiplies to 200.2 | Each corrected (2.1, 2.6, 3.4, 3.5, 5.1, f07:L220) |
| 5.5-F27 | Found in revision 0.3 by an independent audit of the manuscript and fixtures: marking values for power (W) and length (m) not in the unit of the box; the drawn block-brake layout not stated where the friction directions depend on it; "simple band brake" undefined and two recap rows true only for it; b and the band preset's radius missing from Concepts; μ = ln(W/S)/θ used without derivation; short block stated only in the recap; "reversing divides the torque" true one way only; three working lines whose printed factors do not give the printed result (1333 × 0.285/0.750, 750/1.669, 202.0 × 31.42); fixtures without units, friction directions, force sizes, the P103 ratio or several named wrong numbers; the count of F36 cases wrong | Corrected in revision 0.4 (manuscript, 2.1, 2.4, 2.7, 3.3 to 3.7, 5.1, fixtures, f07x section 9) |
| 5.5-F28 | **Runtime wave 1:** 2.6 said that in the self-locking state "steps (iii) and (iv) give no values", but step (iii) is the self-grip height and coefficient, which 2.5 gives and fixtures F5 and F15 expect in that state | 2.6 reworded: forces, torque, pull and heat rate are not given; the height and coefficient are. No fixture changed |
| 5.5-F29 | No code was named for a non-empty solver configuration or a snapshot of another model, and no order was given when an input has several faults | `f07.unsupported-snapshot`; the order of 2.6 (2.2, 2.6) |
| 5.5-F30 | The smooth-drum row words only the block, though the band in `given-torque` with μ = 0 is refused too; and a coefficient or wrap near 0 would ask for a force that is no finite number | The band's wording of the same sentence; both cases `f07.no-friction` (2.6) |
| 5.5-F31 | **Against F06's range, not worked around:** `wrapRatio` accepts a coefficient from 0 to 6. In `readings` mode S may be any value above 0 and below W, so ln(W/S)/θ has no upper bound (W 400 N, S 0.001 N, a quarter turn: 8.21). Band and `grip` cases are all inside | The run stays valid and gives the coefficient; its query round the rope is refused, `f07.ratio-not-available`, and F07 writes no e^(μθ) of its own. For the owner: keep this, or bound the spring reading from below. No lesson case is above 0.42 |
| 5.5-F32 | The sentences of 2.6 and 3.3 print W − S, the thin-rope percentage and the spring reading as a percentage of the weight, which 2.5 does not list as outputs, while 5.2 asks every number in a sentence to equal a model value | Open for wave 2: add them to 2.5 and the model, or record them as display arithmetic. Wave 1 adds no output |
| 5.5-F33 | Left undecided for wave 2: which sentence shows when two states hold (drum held still, no pull, smooth drum, the friction role); μ = 0 is role `neutral`, whose sentence speaks of a level face; the "toward" or "away" of the helps and fights sentences follows `frictionOnBlock`, not the role; the self-locking state gives no friction direction to draw; `selfLockMu` = b/\|c\| means gripping on the helping sense only; `selfLockHeightM` is signed; 2.2 gives `readings` as the rope's default while A003 (2.3) is `grip` with the same numbers (the model's preset is `grip`) | Recorded; nothing changed |
| 5.5-F34 | 1.1 gives the difficulty as "introductory to intermediate"; the manifest takes one word | `intermediate` in `topic.ts`; for faculty (FF-4) |
| 5.5-F35 | **Runtime wave 2, provisional (closes 5.5-F33 for now):** one sentence per case. Where two states hold the order is: the model's refusal message (grips by itself), then for the rope its one sentence, then no friction, no pull, drum held still, then the tight end or the friction role. "Toward" or "away" follows `frictionOnBlock`. The sentences that compare both directions are said only once the learner has had both; before that the sentence for the case on screen | `view.ts`; for the owner |
| 5.5-F36 | 3.3 words the block observation only at 0, 40, 600 and 700 mm. At 200 and 400 mm with friction helping the same form is used ("1.41 times the torque of a level face ...", "2.4 times ..."); at any height but 0 and 40 mm with friction fighting: "Moving away from the pivot, the top of the drum drags the block that way and eases it off: ..." | Provisional `[New]` wording |
| 5.5-F37 | **Provisional (closes 5.5-F32 for now):** some printed steps are plain arithmetic on model values and givens, not model outputs: a moment as a force times its arm, W − S and the two percentages; the radius to the middle of a rope, (D + d)/2, the angle of a rope from its turns, 2π n_t, and the 0.61 m of the rope figure; in the problems, the ratio of the two normal forces of P103 (a marked answer formed from two model values and compared with fixture F18), the ratio of the two torques of P001, and the two slip values taken in degrees (P105) and as a number of turns (P108). Each is compared with the reference by a test | `view.ts`, `content.ts`, `lesson.ts`; no output was added to the model |
| 5.5-F38 | 5.5-F31 is presented as it stands: the run is valid and shows the coefficient, the query round the rope is refused. No lesson case is near the limit | Unchanged; for the owner |
| 5.5-F39 | Drawing data not fixed by this file: the band needs a wrap over half a turn for the drawn layout; the lever is cranked when the pivot is less than 30 mm above the face; force scales 200 N = 40 mm (block) and 500 N = 60 mm (band); the band is drawn 30 mm thick at 2000 N | Provisional; `view.ts` |
| 5.5-F40 | Learner wording that the manuscript does not contain: the options and replies of the quick checks, the one-line gists, the recall questions and answers, the reply to a wrong answer with no named slip and the scope line. The check of the sixth idea first states that the lever end is slack, so that "up or down" has one answer. The problem titles, which no page showed, are removed | Provisional; needs faculty review with the manuscript |
| 5.5-F41 | The shared problem view shows its own hint for practice problems only, while the assessment promises a hint for each question | Closed: the hints of every card, questions included, are put in with the card's drawing (`Figures.tsx`) |
| 5.5-F42 | **Screens (stage B), choices this file leaves open or that differ from it (3.2 to 3.4, 4):** the activities are chosen with three buttons; the block brake is drawn at one force scale whose frame height follows the face height; arrows are on screen from the start of the first activity, without values; a Concepts panel asks its question once, as the quick check under the drawing, and two panels that share a drawing show it twice, with what the check asks already on it; the guess is optional and sits above the drawing; nothing that answers it is shown on entry, and it appears once the learner has guessed or carried out the action the guess is about (A001 and A002: reversing the drum; A003: hanging another weight): until then A001 and A002 show no tile, sentence, badge or More number, A001 draws N and friction at one length and A002 has no thickness, no "tight" or "slack" and no marker; in A003 only the table of the three weights waits, since the power at the weight on the rope does not answer the guess; the notes on the problems stand at the top of Solved problems, and the fourth practice problem, which has no worked example of its own, stands under the pairs and above the way on, so the page is laid out by the topic rather than by the shared Solved view; the hints of a card are opened one at a time. Not built: saving an observation, the JSON and CSV export and the print record | **Provisional, for the owner.** The export and notebook stay open for every new topic |
| 5.5-F43 | The shared Overview prints the question and the first paragraphs above the opening guess, and the driving question of section 1 (with its factor) would answer that guess there. The Overview asks "Does it matter to a brake which way the drum turns?" instead (1, 3.2); the factor is reached in the second activity | **Provisional.** Changed when the screens were built |
| 5.5-F44 | **Specified and not built:** the assessment lists all eight questions at once, with no question navigator (3.5); "Next" and the way back in the Recap are plain text with no link and no status, and there is no printable sheet (3.7). Built in revision 0.8: the "explored" state of each activity (3.3), the change named beside the two torques (4, Compare row) and a table with the same points as the plot (4, Plot row) | The rest needs the shared assessment and reading views; the words "Answer one at a time" are removed from the page and the manuscript |
| 5.5-F45 | The shared Overview lists the manifest's objectives beside the opening guess, and the earlier titles ("for each direction of rotation", "from the direction of rotation") partly answered it | The titles of `topic.ts`, 1.2 and the manuscript are now the learner's words, without those phrases; the meaning is unchanged. The unused second list of outcomes in `lesson.ts` is removed |
| 5.5-F46 | 2.2, 2.7 and 4.1 gave the solver configuration as `{}`, while the shared run adapter writes the belt model's version (`modelF06`) into `solverConfig`, so the model's own `solve` refused a run the adapter recorded | The model accepts exactly `{ modelF06: "0.1.0" }` (the ruling made for F02 and F04); 2.2, 2.7 and 4.1 say so. The adapter records no setting of its own |
| 5.5-F47 | P108's third answer (the dynamometer does not measure the power directly: it measures two forces and the speed) is a statement about the device and no output of the model, so the content file states it and the content test compares it with "No", typed from this file's row in 3.4, not with a fixture | **Provisional, for the owner.** |
| 5.5-F48 | **Screens (revision 0.8), choices made where this file leaves them open:** an explored activity is marked with a tick on its button and the line "You have explored this activity.", kept while the page is open and not stored; Reset this takes the mark off the activity it restarts; A001 counts the 700 mm height turning either way; the change is named at the height in hand, from the two torques; every moment in More has its sense in words and the moment equation is printed with its numbers (1.3, 4); More of A001 draws the lever with its block alone, with the pivot pin's force, only the pull where the brake grips by itself; the arms a, b and c are marked on the stage with letters only, since the entry shows no numbers; a pull by hand has a grip mark (3.3); each worked example has a free-body drawing with directions only (3.4) | **Provisional, for the owner** |

#### Requests from other specifications (revision 0.3)

Every specification and chapter plan on this branch was searched for "F07", "brake" and "dynamometer".

| Source file and section | Request | Adopted | Reason, or where |
|---|---|---|---|
| F01 SSOT 2.7 (consumers) | F07 may consume item 1, friction at a dry contact up to μN and against the slip | Yes | 2.4, 2.7; concept edge only (WD-3) |
| F01 SSOT 2.7 (consumers) | F07 may consume item 2, the friction angle (revision 0.2; F01 0.3 no longer offers it to F07) | No | No brake here needs it (5.5-F16) |
| F01 SSOT 1.3 (transfer goal) | F07 uses the limit μN at a rubbing surface and the three states | Yes | Manuscript F07-C2 names sliding (drum turning) and holding up to the limit (drum held still) |
| F03 SSOT 2.7 | Nothing for F07 (no friction radius in scope) | Agreed | F03 edge stays dropped (2.7) |
| F04 SSOT 1.3 (transfer goal) | Brakes turn energy into heat at a rubbing face as a clutch does | Yes | 1.3; manuscript F07-C1 and the recap |
| F05 SSOT 2.7 | Convention: angle of wrap in radians in formulas, degrees on screen; nothing else | Yes | Already so (2.2) |
| F06 SSOT 2.7 (offer) | Take e^(μθ) and T_2 e^(μψ) from F06, with m = 0 or v = 0 and one μ | Yes | 2.7; checked in (i) to (vii) |
| F06 SSOT 2.7, 5.5-F3 | Word the relation "at the point of slipping, or while it slips steadily" | Yes | Manuscript F07-C5, recap |
| F06 SSOT 5.5-F8 | ψ for the angle round the wrap, as F07 | Yes | Unchanged |
| F06 SSOT 3.7 | F06 names F07 as its next topic for the band brake | Yes | Manuscript recap links back to Belt tension and power |
| F06 0.3 SSOT 2.2, 2.7, WD-11 | Call `wrapRatio`; ten turns of rope | Yes (revision 0.4) | 2.2, 2.7 (ii), (iv), (v); F34 |
| F01 0.3, F03 0.3, F04 0.3 | One μ as the special case μs = μk; no claim on P = M ω | Yes (revision 0.4) | 2.7; 5.5-F15 to F17 |
| F08 SSOT 3.3, 5.5-F25 | F08 follows F07's activity selector and notes F07's ψ | Nothing to do | No request |
| Chapter plan 6.7, 7.4 | Scope, cases W1 to P3, and the belt element returning as the band | Yes, as in revision 0.2 | 1.2, 3.4, F07-C5 |
| Chapter plan, shared parts (friction-state badge) | Badge: held, about to slip, sliding, contact lost | In part | The friction arrows carry "sliding" or "holding" (3.3); F07 adds its own role badge (2.6) |
| Chapter plan FM3 | Self-locking sentence "none would release it" | No | Not true (5.5-F4) |

Hits for "F07" in the M02 specification are M02's own case numbers. Mentions of a brake in the gears and dynamics plans and in D06 are scenery or exclusions and ask nothing of this topic.

## 6. Implementation and readiness

Later T2 files, only after scope approval, F01's and F06's approval and the master Q3/Q4 queue (F07 comes in the later wave with F08, plan 8.3): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts`, `model.ts` (section 2, consuming F06's ratio through its approved API), `Lab.tsx`, original assets F07-FIG1 to F07-FIG6 in `assets/`, `tests/reference.json` cut from the two reference outputs, model, content, sentence and browser tests. Shared parts likely needed (plan section 5, none built, none approved): force arrows, the friction-state badge, the free-body view, the wrap view (shared with F06). No dependency is added. What exists now, all a draft: `topic.ts` (status `draft`), `model.ts` and `run.ts`; `view.ts`, `content.ts`, `lesson.ts`, `activities.ts` and `labCase.ts`; the screens `Lab.tsx`, `TryBrake.tsx`, `Rig.tsx` and `Figures.tsx` with `lab.css`; model, run, view, content and drawing tests and two browser specifications under `tests/`. The figures are drawn on screen, so there is no `assets/` folder, and the tests read `draft/fixtures.json` in place of a `tests/reference.json`. A build shows the lesson only when the topic is on the preview review list, and no production build does. Not built: what 5.5-F42 and F44 list. **Phase B drafted on the owner's instruction of 24 December 2026 ("resume the task and finish fully")**, given when the owner had been told that Phase B waited on their acceptance of the specifications: `draft/content.md` (F07-content-0.3 since revision 0.8) and `draft/fixtures.json` now exist. That instruction is the go-ahead for Phase B; it is not an item-by-item scope review, a source check or a faculty approval, and source intake T0 and every gate below stay BLOCKED. AGENTS.md item 4 is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file and its manuscript are drafts, unreviewed; F01, F03 and F06 are unreviewed drafts. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1, FF-3, FF-4, FF-5, FF-10, FF-15, FF-16; every `[Memory]` statement |
| Upstream edges | BLOCKED | F01 edge not approved; F06 edge a candidate, checked against an unapproved draft (2.7, 5.5-F23 to F25); F03 dropped by FD-5 (b) |
| Scientific and content tests | BLOCKED | Model, run, view, content and drawing tests exist and pass locally on the draft (all 37 fixtures); no independent review of them; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Local Chromium only, on a preview build with a temporary review admission: the two browser specifications, the accessibility sweep and the internal-name sweep passed on 28 December 2026. Firefox, WebKit, a touch device, a screen reader and a learner have not been tried; nothing is qualified |
| Performance/security/export | BLOCKED | Not executed; the export is not built (5.5-F42) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |

Record of this revision: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f07`, cut from `claude/content-f03` at `d5e1ea1` (the F01, F02 and F03 drafts; no file of theirs is changed on this branch), master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for topic F07. Record of revision 0.3: branch `claude/phase-b-balancing`, cut from `integration/wave1-2026-12-22` at `eed47aa`; files of this topic folder only.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown | Change the path in the header, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; one preset per device (3.4 lab links) | Rewrite 3.3 for Guided and Explore modes, add an Explore panel to 4, and give P004 to P007 lab links |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1, FS4, FS5 (convention `F-xy-ccw-v1`, senses in words), FL1 symbols (F, N, μ, M, T_1, T_2, θ, P, W), FL2 plain words, FR1, FR2, FR4, FR6, FB1, FE1 to FE3, FA1 to FA4, FM4 rounding | 2.1, 2.4 to 2.6, every answer of 3.4 and 3.5 | Change the symbols in 2 and 3 and re-run the script |
| FD-5 Edges of F07 | (a) add F06 as a prerequisite and owner of e^(μθ); (b) drop F03, since nothing in scope uses a friction radius | 1.1, 2.4, 2.7, 4.1 `upstream`, 6 | (a) F07 would restate e^(μθ), giving it two owners (master P2); (b) restore the F03 row of 2.7 only if a brake with a friction radius comes into scope |
| FD-8 F07 written with the first six | Write it now | This revision | None needed |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on, here through the F03 branch (`claude/content-f03` at `d5e1ea1`) | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-13 Records outside the topic | Status entries about this family say "topic F07" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-6, FD-7, FD-11 and FD-12 are not used by F07 (F07 uses no g: the weight of the lever and band is left out).

Working decisions of this file where the plan has no recommendation, or where it differs (each needs the owner, and the neighbouring owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | Scope as the plan: short-shoe block brake, simple band brake, rope-brake dynamometer; band-and-block, differential band, double-block, internal-shoe brakes and transmission dynamometers out, although the task brief names some of them (5.5-F9) | 1.2, 2.1, 2.7 | Add each device as a value of `device` with its balance in 2.4, a Concepts block and cases |
| WD-2 | The face height c is signed, so the pivot may be above or below the rubbing face, and the helping direction follows the sign (5.5-F11) | 2.1, 2.2, 2.4, P104, F19, F27 | Restrict c ≥ 0 and drop P104 (use another LO2 item) |
| WD-3 | The F01 edge is a concept edge: F07 applies μN at one contact itself, with one μ, and imports no F01 function (5.5-F15, F16) | 2.4, 2.7 | If a code edge is wanted, F01 would offer a friction-limit function |
| WD-4 | The rope brake has a `grip` mode (S from W, μ and the turns), so that A003 can change the weight; μθ is fixed by the preset's readings, ln(400/35) (5.5-F7) | 2.2, 2.3, A003, F11 | Make A003 show the two given readings only, with no weight choice |
| WD-5 | Heat rate P = M ω shown for every brake, with a drum speed of 300 rev/min for the block and band presets, and no temperature (5.5-F14) | 2.2, 2.5, P001 (d), P002 (d), P101 | Drop the heat rate and the speed input for block and band |
| WD-6 | Block self-locking is `unsupported`, `f07.self-locking`, with no values, inside the named state; the band 1 × 10⁻¹² b | 2.5, 2.6, 4.1, F5, F15 | Use whatever master S2 or the chapter SSOT gives |
| WD-7 | Rope turns 0.25 to 10, inside F06's wrap range of 20π (5.5-F23) | 2.2, F34 | Narrow the range and F34 together |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), the band's rig layout, marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new case P007 and the parts added to P001 to P003, the force and tension scales (5.5-F21).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.7, with F01's draft as the source of the friction law and F03's draft as the pattern, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("selected block/band brake equilibrium and measurement", block and band braking, the self-energising condition, torque and power measurement, prerequisite F01, 2d-only, no heat design), its core equations (e^(μθ) at the limit, M = (T_1 − T_2) r, P = M ω) and its hand-check as fixture F07-F0, executed and correct. Changed: prerequisite F03 dropped and F06 added (FD-5). New: four objectives with mapping; signed derivation of the block brake with the friction directions, the self-energising factor and the named self-locking state; the band brake's tight end from the direction of rotation; the rope brake with its thin-rope approximation and μ from the readings; the heat rate; input, output and state tables with ranges and sentences; ownership and consumption; sampling policy; six-section design; three activities with task contracts; seven worked and practice cases (one new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 37 fixtures; findings; working decisions. Added `reference/f07_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026 ("resume the task and finish fully"; not a scope review, source check or faculty approval; T0 and every gate stay BLOCKED). **Added:** `draft/content.md` (F07-content-0.1), `draft/fixtures.json` (F07-F0 to F36), `reference/f07_extra.py` with its output, `reference/make_fixtures.py`, `reference/check_content.py`. **Adopted** from the sibling specifications (5.5, "Requests from other specifications (revision 0.3)"): F06's offer of the tension ratio, checked against F06 0.2 (2.7), and its wording for a steadily slipping band; F01's item 1 and the friction states in words; F04's heat link; the statements that F06 has no specification were removed (header, 1.1, 2.7, 5.5-F22, 6). **Refused:** F01's item 2 (friction angle); the plan's FM3 sentence "none would release it". **Changed:** rope turns at most 6, not 10 (2.2, WD-7). **Corrected:** figure FIG6 described; property cases 12, not 22 (script text and f07:L220); the sentence "eases it off"; F5 wording; "raise" for lowering the face; P002's working; P103's wording; P104's hint; P106's printed pull 74.1 N. New findings 5.5-F23 to F26.

**Revision 0.4 (24 December 2026), audit repair:** after an independent audit of revision 0.3 (5.5-F27). No physics equation changed. **Manuscript (F07-content-0.2):** the drawn layout stated wherever a direction depends on it; short block, simple band brake, b, the band preset, the band's thickness, self-locking, μ = ln(W/S)/θ and absorption dynamometer explained; spring balance anchored below for one and a half turns; text alternatives completed and added to the worked problems' diagrams; time estimate; marking values in the unit of the box; arithmetic and wording corrected. **Changed:** rope turns 0.25 to 10 again (2.2, WD-7), following F06 0.3. **Stale statements** about F01, F03, F04 and F06 updated from branch `claude/phase-b-friction` at `cbbef80`. **Fixtures and scripts:** as in 5.2; `f07_reference_output.txt` unchanged, f07x lines appended only.

**Revision 0.6, runtime wave 2 stage A (24 December 2026):** the run adapter, view data, written sections and their tests, preview-only drafts with no page yet. Presentation decisions recorded as provisional (5.5-F35 to F41). No equation, range, tolerance or fixture case changed; `draft/fixtures.json` gained the `written` block. Status still draft; T0 and every gate BLOCKED.

**Revision 0.5, runtime wave 1 (24 December 2026):** `model.ts` and fixture tests as a draft, preview-only, with a preview-only `topic.ts`; no approval. Wording and missing rules only (5.5-F28 to F31): 2.2, 2.5, 2.6, 2.7 and section 6 corrected; findings 5.5-F28 to 5.5-F34. No equation, range, fixture value or reference output changed; `draft/fixtures.json` was regenerated for the revision number. Status still draft; T0 and every gate BLOCKED.

**Revision 0.7, runtime wave 2 stage B and audit repair (28 December 2026):** the screens (`Lab.tsx`, the Experiment, the drawings) and their drawing and browser tests, then the repairs of an independent audit of them. No equation, range, tolerance or fixture case changed; `draft/fixtures.json` changed in its revision number only. **Screen and manuscript:** the self-grip height only where friction helps; the arm of N named without the sign symbol; products of power printed in watts before kilowatts; both ends of the band named beside "tight" and "slack"; the objectives reworded so that they do not answer the opening guess (1.2); what answers an activity's guess appears only after a guess or the action it is about, the guess staying optional (5.5-F42); one question to a Concepts panel; the fourth practice problem above the way on; drawings that do not stop a finger scrolling the page and whose labels do not cover each other on a phone. **Run adapter:** no method entry in the solver configuration (5.5-F46). Findings 5.5-F37, F40 to F43 brought up to date; 5.5-F44 to F47 added. Status still draft; T0 and every gate BLOCKED. **Solver configuration (5.5-F46):** the snapshot check now accepts exactly the belt model's version and refuses the empty record.

**Revision 0.8 (29 December 2026):** screen items this file already asked for and the screens lacked. The "explored" state of the three activities; the change named beside the two torques of the first; the tension table with the plot's points; senses of the moments and the moment equation; the lever drawn alone with the pivot pin's force, in More of the first activity and in FIG3; the arms marked on the block brake; the grip mark of the pull; free-body drawings on the three worked examples; labels of the Experiment drawings spaced so that they do not cover each other in Chromium, Firefox or WebKit. Findings 5.5-F44 brought up to date and 5.5-F48 added. No equation, range, tolerance or fixture case changed; `draft/fixtures.json` changed in its revision number only; the manuscript is F07-content-0.3. Status still draft; T0 and every gate BLOCKED.
