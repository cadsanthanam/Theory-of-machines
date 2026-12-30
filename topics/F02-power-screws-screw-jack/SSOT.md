# F02 — Power screws and screw jack

Revision 0.3 | 24 December 2026 | Status: **draft (the Phase A topic specification of `docs/PARALLEL_AUTHORING.md`, written to the topic template from the chapter plan draft 1.0, reconciled with the sibling specifications, with the Phase B manuscript and fixture data drafted; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream and neighbour drafts read: `topics/F01-friction-inclined-plane/SSOT.md` revision 0.3 (draft, commit `7dc749b`, not approved), `topics/M01-links-joints/SSOT.md`, and for its findings `topics/F03-pivot-collar-bearings/SSOT.md` revision 0.3 (draft) | Reviewer: pending

Sole topic SSOT for F02. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FR, FP, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. F01's draft is cited by its section numbers; nothing in it is approved, so every use of it here is a candidate edge (2.7). Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f02_reference.py` (output cited as **f02:L*n***, line *n* of `reference/f02_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script or with F01's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F02 Power screws and screw jack; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisites | M01 and F01 (as in the starter). **M01** is a learning prerequisite: the screw pair turns and advances together, and lead is the advance per turn (M01 lesson, "Screw lead"). **F01** is a learning and a candidate model prerequisite: one turn of the thread, unwrapped, is F01's ramp with a horizontal push, and F02 takes the push, its domain and the holding state from F01's per-unit-weight entry `perWeight` (2.4, 2.7). Neither edge is approved; no API is frozen |
| Required prior skills (not edges) | Torque = force × radius; work = torque × angle turned; tangent and arctangent in degrees; the friction angle tan φ = μ and the three friction states (F01 C2 to C5) |
| Model ownership | F02 owns model `f02-square-screw` (section 2.7). It consumes F01's block-on-plane relations (candidate) and M01's lead relation (candidate); see 2.7 and findings 5.5-F8, 5.5-F9. No topic proposes to consume F02's model (F03 uses its jack in words, in F03-P007) |
| Duration | About 45 minutes: an unmeasured planning figure `[New]`, the manifest's `estimatedMinutes`, to be replaced by a measured one; the shared Overview prints it from the manifest ("About 45 minutes for the topic"), and the lesson text does not repeat it. The title bar shows no duration, because none is approved (master U2) (5.5-F33) |
| Difficulty | intermediate (P001, P004, P005 introductory to intermediate; P002, P003, P007 intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (F02-C1 to F02-C7); Experiment activities F02-A001 to F02-A003; worked and practice problems F02-P001 to F02-P007; assessment items F02-P101 to F02-P106; figures F02-FIG1 to F02-FIG9; fixtures F02-F0 to F02-F35. The Phase B manuscript `draft/content.md` carries every block under these IDs (section 3, block map) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the lead of a thread from its pitch and number of starts, the mean diameter of a square thread from its outside diameter and pitch, and the lead angle; and describe one turn of the thread as a ramp | C1, C2 | A001 | P001 (worked); P004 (practice) | P101, P102 | F0, F1, F3, F5, F8, F12, F13, F16, F17, F27, F31 |
| LO2 | Calculate the torque to raise and to lower a load on a square thread, say whether lowering means turning the screw down or holding it back, add the collar's friction, and find the force on the handle | C3, C4, C6 | A002 | P001, P002 (worked); P004, P005, P007 (practice) | P103, P104 | F0, F1 to F6, F9, F10, F12, F13, F15, F18, F19, F24, F25, F26, F29 |
| LO3 | Decide whether a screw holds its load, runs back, or is on the edge, for the thread alone and for the whole jack with its collar; calculate the efficiency; and use the lead angle of best efficiency to explain why a screw that holds its load is less than 50 % efficient | C5, C6, C7 | A003 | P001, P002, P003 (worked); P005, P006, P007 (practice) | P105, P106 | F1 to F7, F11, F13 to F15, F20, F21, F22, F23, F24, F28, F29 |

Excluded content, and why (all pending FF-1, FF-9): V, trapezoidal and Acme threads (the μ / cos(half-angle) form is approximate and outside the plan's core, FE2, FF-9); the friction radius of the collar (F03 explains it; here it is a given input, FD-6, O-05); the stresses in the screw, buckling, wear, heating and strength of any kind (FE3, "no strength certification"); differential and compound screws; how fast an overhauling load runs down (inertia is not modelled, 2.6); the thread's hand (left or right), which changes the turning sense in words but no number. They are excluded because the chapter plan places them out of scope or in other topics; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "You stop turning the handle of a screw jack that is holding up a beam. Why does the load not come back down, and what does that cost you in effort?" (plan 6.2 heading 3, reworded from a car jack to the jack of the lesson's figure, under a beam). A screw jack under a load; the same reasoning covers a bench vice and a press screw `[New]` |
| Driving question | "When you let go of the handle, does the load stay up or run back down?" The catalogue's task "Determine whether load back-drives ideal screw" is reworded because a screw with no friction always runs back (plan O-06); the catalogue is not edited |
| Teaching values | One Overview sentence (plan R1, FL4): "Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Nothing here says whether a real jack is strong or safe." (FF-5, FE3) |
| Weak-learner scaffolds | One jack met throughout (8000 N load; 30 mm thread of 6 mm pitch; μ 0.15); one turn of the thread unwrapped into a ramp before any formula; the F01 crate named as "the same ramp you met before"; the collar added only after the thread is understood, as a separate line ("plus the collar"); lowering always said in words ("turn it down" or "hold it back"), never by a minus sign alone; one sentence after each action; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision FD-2) |
| Transfer goal | The same ramp-and-friction-angle reasoning for a vice, a press, a lifting table and a lead screw (P007); F03 later explains the collar's friction radius that F02 takes as given |

Likely misconceptions (plan 6.2 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | Pitch and lead are the same thing | C1, A001, P004, P101, P102, P105 feedback |
| M-b | Lowering a load needs no torque | C4, A002, P001, P103 feedback |
| M-c | A screw can be both highly efficient and hold its load | C7, A003 (More), P003, P006, P106 |
| M-d | Collar friction is small enough to leave out | C6, A002 (More), P002, P104 feedback |
| M-e | A coarser thread is always harder to turn and so always safer | C5, A003, P002 (c), P005 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f02_reference.py` (FF-4). The starter's hand-check (W 1000 N, d_m 0.04 m, μ 0.1, tan λ 0.05: raise 3.015075 N·m, lower 0.995025 N·m) is kept as fixture F02-F0, recomputed and correct (ch:L75; f02:L193 to L204).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f02-square-screw`, version 0.1.0 (draft), owner F02. Candidate dependencies: F01 `f01-block-on-plane`, through its entry `perWeight` (horizontal efforts and the holding state on a ramp; 2.7), and M01's lead relation (2.7); neither is frozen. Kind `swept` (master S2): `solve` computes the geometry, the states, the torques, the efficiencies and the handle force; `query(ψ)` gives the load's travel and the work done when the handle has been turned through ψ in the chosen sense |
| Geometry | Convention `F-xy-ccw-v1` (FS1). Side view: x to the right, y up, the screw axis vertical, **load up positive**. The unwrapped turn is drawn in F01's plane axes (FS3) with slope α = λ: one turn of the thread at the mean diameter is a ramp rising L over a base of π d_m. Turning senses are named, not signed by a hand rule: the **raising sense** is the sense that lifts the load. The thread's hand is not modelled (1.2). The handle angle ψ is measured in the sense of the chosen operation, from where the operation starts. Figure F02-FIG1 |
| Assumptions | `Idealised` (FE2): a square thread of depth p/2 `[Memory]`, so d_m = d_o − p/2; all the thread contact at the mean diameter; one coefficient μ for the thread, the same at rest and while turning; the load does not turn (it sits on a cup, and the screw turns under it); the collar's friction torque is μ_c W R_c with the friction radius R_c **given** (FD-6; F03 explains it). No pressure assumption (uniform pressure or uniform wear) is made in F02: which one holds decides how R_c follows from the ring's two radii, and the formula μ_c W R_c is the same under either (5.5-F21); slow turning, so no inertia and no speed effect; the load W acts along the axis; the nut is fixed. Every number is a property of that model with teaching values of μ, not a measurement or a design (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. No approximate variant is used, so no short form is shown as exact |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (FM2). `solve` evaluates the run outputs once in a fixed order (2.6); `query(ψ)` evaluates travel and work. No iteration, search or time stepping runs in the application; work per run and per query is constant and bounded. The best lead angle is a closed form (45° − φ/2), not a search |
| Boundary | 2.6: invalid inputs with their own sentences; the holding edge of the thread and of the whole jack; the singular raise (λ + φ ≥ 90°); a smooth thread (μ = 0) |
| Sampling | 2.8: query coordinate ψ in radians, one turn [0, 2π], endpoints included; let-go runs have no handle motion |
| Verification | Independent references `ch05_reference.py` and `reference/f02_reference.py` (routes A closed forms, B force balance on a thread element in the screw's own frame by Gaussian elimination, C axial balance with a work balance over one turn, golden-section search and bisection; largest disagreements in 5.2). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (the Experiment preset) |
|---|---|---|---|---|---|
| `loadN` | W | axial load on the screw | N (N, kN) | 1 ≤ W ≤ 1 000 000 `[New]` | 8000 |
| `outsideDiameterM` | d_o | outside (nominal) diameter of the square thread | m (mm) | 0.005 ≤ d_o ≤ 0.2 `[New]` | 0.030 |
| `pitchM` | p | pitch: distance between neighbouring thread crests | m (mm) | 0.0005 ≤ p ≤ 0.05 `[New]`, and p < d_o | 0.006 |
| `starts` | n | number of starts (separate threads wound side by side) | — | whole number 1 to 4 `[New]` | 1 |
| `muThread` | μ | coefficient of friction at the thread | — | 0 ≤ μ ≤ 1.0 `[New]` | 0.15 |
| `collar` | — | `none` (the thread alone) or `given` (add the collar's friction) | — | the two values | `none` |
| `collarMu` | μ_c | coefficient of friction at the collar | — | 0 ≤ μ_c ≤ 1.0 `[New]`; present when `collar` is `given` only | 0.12 |
| `collarFrictionRadiusM` | R_c | friction radius of the collar (given; F03 explains it) | m (mm) | 0.001 ≤ R_c ≤ 0.2 `[New]`; present when `collar` is `given` only | 0.020 |
| `handleLengthM` | ℓ | distance from the screw axis to where the hand pushes | m (mm) | 0.05 ≤ ℓ ≤ 2.0 `[New]` | 0.400 |
| `operation` | — | `raise`, `lower` or `let-go` (no torque applied) | — | the three values | `let-go` (the Experiment entry) |

**Cross-field constraints:** p < d_o, so the core diameter d_o − p is positive (`f02.pitch-too-large`); the lead angle λ = atan(n p / (π (d_o − p/2))) is at most 60° (`f02.lead-angle-too-steep`), which keeps every call inside F01's slope domain (F01 2.2; finding 5.5-F8); `collarMu` and `collarFrictionRadiusM` present exactly when `collar` is `given`; `starts` an integer. Solver configuration: exactly one key, `modelF01`, with F01's model version (`{ modelF01: '0.1.0' }` for this version): the record of the upstream model that the shared run adapter writes. F02 has no solver setting of its own; anything else, the empty record included, is `unsupported` (5.5-F43). Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the torque band 1 × 10⁻¹² W (d_m/2 + R_c) for the jack's holding edge with a collar; one turn as the query interval. The tolerances at the thread's holding edge (the band 1 × 10⁻¹² per unit weight, F01 2.6 (v)) and at the singular raise (1 × 10⁻¹² rad, F01 2.6) are F01's, inside `perWeight`; F02 sets none of its own there. The model uses no g: the load is a force.

### 2.3 Inputs of the Experiment presets

The Experiment uses only these committed cases of 2.2 (all with W = 8000 N, d_o = 30 mm, p = 6 mm, μ = 0.15, ℓ = 400 mm; with the collar, μ_c = 0.12 and R_c = 20 mm):

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | n = 1, 2 or 3 | `collar` `none`, `operation` `let-go` |
| A002 | `operation` `raise` or `lower` (the handle's direction); in More, `collar` `none` or `given` | n = 1 |
| A003 | n = 1, 2 or 3, then `operation` `let-go`; in More, `collar` `none` or `given` | — |

### 2.4 Derivation `[Memory]` (signed, SI)

**Lead (M01).** A thread with n starts and pitch p advances its lead L = n p in one turn; turning through ψ moves the load L ψ/(2π) (M01 lesson, "Screw lead"; consumed, not owned, 2.7).

**Mean diameter and lead angle (F02).** A square thread has a depth of half its pitch `[Memory]`, so its mean diameter is d_m = d_o − p/2 and its core diameter d_c = d_o − p. Cut one turn of the thread at the mean diameter and lay it flat: it is a ramp that rises L over a base of π d_m (figure F02-FIG2). Its slope is the lead angle,

  tan λ = L / (π d_m).  (1)

**The thread is F01's ramp (consumed from F01, not re-derived).** The load W presses the nut's thread on the screw's thread as F01's block presses its ramp: W along the axis is the block's weight, and the thread that carries the load is the screw's (the nut is fixed), and turning the screw pushes that thread round along the base direction, which on the unwrapped ramp is a horizontal push of size F_t at the mean radius. F01 2.4 gives, for a horizontal push toward the ramp (F01 θ = −α) on slope α with friction angle φ = atan μ (F01 run with μs = μk = μ):
F02 reads these from F01's candidate entry `perWeight(slopeRad, muStatic, effortAngleRad)` (F01 2.7, added in F01 revision 0.3), which gives them for unit weight, and multiplies by its own load:

- the push that starts the block up: F_hu = W tan(α + φ), `singular` when α + φ ≥ 90° (F01 2.6, `f01.push-into-surface`);
- the signed push at the point of slipping down: F_hd = W tan(α − φ);
- with no push, the block is `held` when α < φ, `impending-down` when α = φ, `sliding-down` when α > φ (F01 2.4, "Friction angle and the steepest slope").

F02 calls `perWeight` with α = λ, μs = μ and a horizontal effort (θ = −λ; the two horizontal efforts do not depend on θ), and multiplies F_hu/W and F_hd/W by W and by the mean radius d_m/2. Nothing about the balance is derived again here; the derivation and its checks are F01's (F01 2.4, 5.2). The reference script checks the result by its own routes (5.2), which is verification, not a second owner.

**Thread torques (F02).** Raising, the screw must push the load up the ramp:

  M_r = (d_m/2) F_hu = (W d_m/2) tan(λ + φ).  (2)

Lowering, the screw turns the other way. F02 signs the lowering torque **in the lowering sense**:

  M_l = −(d_m/2) F_hd = (W d_m/2) tan(φ − λ).  (3)

M_l > 0: the handle must be turned the lowering way with M_l; friction holds the load (M-b). M_l < 0: the load drives the screw down by itself, and a torque of size |M_l| must be applied against the lowering to hold it back. M_l = 0: no torque is needed either way.

**Holding: the thread alone (F02 names, F01 state).** Let go of the handle (no torque). The thread is F01's block on slope λ with no push:

| F01 state with no push | F02 thread state | Plain words (FL2) |
|---|---|---|
| `held` (λ < φ) | `self-locking` | "holds its load" |
| `impending-down` (λ = φ) | `edge` | "on the edge of holding" |
| `sliding-down` (λ > φ) | `overhauling` | "the load runs down by itself" |

F01's fourth word, held with no friction needed, belongs to a level ramp and cannot occur, because λ > 0. The boundary is λ = φ, where M_l = 0 (3). A smooth thread (μ = 0) always overhauls.

**The collar (F02, a separate addition).** In a screw jack the screw's head turns under the load cup, which does not turn. Friction at that ring (the collar) resists the turning in either sense with the torque

  M_c = μ_c W R_c,  (4)

R_c being the collar's friction radius, **given** here (FD-6). F03 shows how it follows from the ring's inner and outer radii under one of two named pressure assumptions (uniform pressure, uniform wear); (4) holds under either, and F02 makes neither (5.5-F21). The collar torque adds to both: M_r,total = M_r + M_c, M_l,total = M_l + M_c (lowering sense). The collar only ever adds friction, so the whole jack may hold its load when the thread alone would overhaul.

**Holding: the whole jack (F02).** Let go with the collar present. The jack `holds` when M_l + M_c > 0, is on the `edge` when M_l + M_c = 0, and `runs-back` when M_l + M_c < 0. Without a collar the jack's state is the thread's state (`self-locking` → `holds`, `edge` → `edge`, `overhauling` → `runs-back`). This assumes that the collar and the thread both slip when the screw unwinds (the cup does not turn), and one coefficient for starting and for turning (5.5-F6).

**Handle.** A push F at the end of a handle of length ℓ gives F ℓ, so F_r = M_r,total/ℓ and F_l = M_l,total/ℓ (signed in the lowering sense), with M_c omitted when there is no collar.

**Work over a turn and efficiency (F02).** In one turn the load rises L; the work put in is 2π M_r and the work done on the load is W L. The **thread efficiency** is their ratio:

  η = W L / (2π M_r) = tan λ / tan(λ + φ),  (5)

using L = π d_m tan λ. With the collar the **overall efficiency** is η_o = W L/(2π M_r,total) = η M_r/M_r,total. η = 1 when μ = 0.

**Lead angle of best efficiency.** dη/dλ = 0 gives λ* = 45° − φ/2 and η* = (1 − sin φ)/(1 + sin φ) `[Memory]`. For μ = 0 every lead angle gives η = 1 and λ* is not defined.

**Why a screw that holds its load is under 50 % efficient.** At the edge (λ = φ), η = tan φ / tan 2φ = (1 − μ²)/2. η rises with λ up to λ*, and λ* ≥ φ while φ ≤ 30°: so for μ ≤ tan 30° the most efficient thread that holds is the one on the edge, at (1 − μ²)/2, under one half. For φ > 30° the best a holding thread can do is η* < 1/3. With a collar, a jack on its own holding edge (which needs λ ≥ φ, and λ + φ below 90° for it to be raised at all) has M_c = −M_l, so η_o = tan λ / (tan(λ + φ) + tan(λ − φ)) ≤ 1/2, because tan is convex on (0°, 90°) `[Derived]`; a jack that holds with more collar friction is less efficient still. Both statements hold for every μ > 0 (sweep, f02:L273, L274; 5.5-F4).

**Raising domain.** (2) needs λ + φ < 90°. At or beyond that, F01's horizontal push is `singular`: no torque, however large, raises the load (2.6).

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (forces to 0.1 N below 1000 N and to 1 N from 1000 N; torques to 0.01 N·m below 100 N·m and to 0.1 N·m from 100 N·m; efficiencies in percent to 0.1; angles to 0.1° in sentences and 0.01° in tables; sizes in mm to 0.1, two decimals in tables where a comparison needs it). Work in J is shown to 0.1, not to FM4's whole joule, so that a turn's balance closes on the screen (151.4 = 48 + 103.4; 5.5-F25).

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `meanDiameterM` d_m, `coreDiameterM` d_c | d_o − p/2; d_o − p | m (mm) | valid |
| `leadM` L | n p (M01) | m (mm) | valid |
| `unwrappedBaseM`, `unwrappedSlopeLengthM` | π d_m; √(L² + (π d_m)²) | m (mm) | valid |
| `leadAngleRad` λ, `frictionAngleRad` φ | (1); atan μ | rad (degrees) | valid |
| `threadState` | `self-locking`, `edge` or `overhauling` (from F01's no-push state, 2.4) | — | valid |
| `threadForceRaiseN` | W tan(λ + φ) = F01 F_hu at α = λ | N | `singular` when λ + φ ≥ 90° |
| `threadNormalRaiseN`, `threadFrictionRaiseN` | N and the friction force μ N (a size) on the unwrapped ramp while raising; N from F01's `perWeight` for the level push (5.5-F27) | N | as `threadForceRaiseN` |
| `threadForceLowerN` | the level push when lowering, −W tan(λ − φ) = M_l/(d_m/2), signed in the lowering sense | N | valid |
| `threadNormalLowerN`, `threadFrictionLowerN` | N and the friction force μ N (a size) while lowering, from the same entry | N | valid |
| `threadTorqueRaiseNm` M_r | (2) | N·m | as `threadForceRaiseN` |
| `threadTorqueLowerNm` M_l | (3), signed in the lowering sense | N·m (sentences: "turn it down" or "hold it back" with the size) | valid |
| `threadEfficiency` η | (5) | fraction (percent) | as `threadForceRaiseN` |
| `collarTorqueNm` M_c | (4) | N·m | present when `collar` is `given`; omitted otherwise |
| `totalTorqueRaiseNm`, `totalTorqueLowerNm` | M_r + M_c; M_l + M_c | N·m | present with the collar; raise as `threadForceRaiseN` |
| `overallEfficiency` η_o | W L/(2π M_r,total) | fraction (percent) | present with the collar; as `threadForceRaiseN` |
| `jackState` | `holds`, `edge` or `runs-back` (2.4) | — | valid |
| `handleForceRaiseN`, `handleForceLowerN` | M_r,total/ℓ; M_l,total/ℓ, signed in the lowering sense (thread torques when there is no collar) | N | raise as `threadForceRaiseN` |
| `appliedTorqueNm` | the torque the run's operation needs, in its own sense: raise M_r,total; lower M_l,total; let-go 0 | N·m | raise as `threadForceRaiseN` |
| `bestLeadAngleRad` λ*, `bestEfficiency` η* | 45° − φ/2; (1 − sin φ)/(1 + sin φ) | rad (degrees); fraction (percent) | `unsupported` when μ = 0 (`f02.no-best-angle`) |
| `efficiencyAtHoldingEdge` | (1 − μ²)/2 | fraction (percent) | valid |
| `leadOnHoldingEdgeM` | π d_m μ: the lead that would put a thread of this mean diameter and μ on the edge of holding | m (mm) | valid |
| `bestAngleThreadState` | the thread state at λ*, from F01's no-push state at that angle | — | omitted when μ = 0 (no best angle) |
| query `loadTravelM` s(ψ) | +L ψ/(2π) raising, −L ψ/(2π) lowering | m (mm), load up positive | 0 ≤ ψ ≤ 2π; operations `raise` and `lower` |
| query `workInJ`, `workOnLoadJ`, `frictionWorkJ`, `collarWorkJ` | M_applied ψ; W s(ψ); work in − work on the load; M_c ψ | J | as above; the friction work is never negative (5.2) |

Exact and idealised (FE1, FE2): equations (1) to (5), the holding states, the best lead angle and the 50 % statements are **exact for the model**; the model itself is **idealised** (2.1 Assumptions). d_m = d_o − p/2 is a definition for a square thread of depth p/2, exact by that definition. No F02 output is approximate. Signed values appear only in More and in Solved problems; learner sentences give sizes with the sense in words (FS4, FS5).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) Geometry: d_m, d_c, L, λ, φ. (iii) The thread's raising and lowering forces and its no-push state, from F01's `perWeight` (2.4); a `singular` raise from F01 makes `threadForceRaiseN`, `threadTorqueRaiseNm`, `threadEfficiency` and every raise total `singular` with `f02.cannot-raise`. (iv) Collar torque and totals; the jack's state with the band 1 × 10⁻¹² W (d_m/2 + R_c). (v) Efficiencies, best lead angle, handle forces. (vi) The applied torque for the operation; a `raise` run whose raise is singular takes the status `singular`. The thread's edge uses F01's classification band (F01 2.6 (v), as `perWeight` applies it); a whole-number Experiment case is never near it (2 starts: λ 8.05° against φ 8.53°, f02:L28).

**State sentences** (the state badge reads Holds its load, On the edge or Runs down, in words and shape, not colour alone; FA2, U6):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Let go, holds, thread self-locking | `let-go`, thread `self-locking` | `valid` | "It holds. The thread's slope ({λ}°) is gentler than the friction angle ({φ}°), so friction stops the load running down." With the collar, add: "The collar adds more friction." |
| Let go, edge (thread) | `let-go`, thread `edge`, no collar | `valid` | "On the edge. The thread's slope equals the friction angle: the load is about to run down." |
| Let go, runs down (thread) | `let-go`, thread `overhauling`, no collar | `valid` | "The load runs down by itself. The thread's slope ({λ}°) is steeper than the friction angle ({φ}°)." |
| Let go, collar holds an overhauling thread | `let-go`, thread `overhauling` or `edge`, jack `holds` | `valid` | "The thread alone would not hold the load, but the collar's friction does. Lowering needs {M_l,total} N·m." (true for an overhauling thread and for one on the edge) |
| Let go, jack on the edge | `let-go`, jack `edge`, collar present | `valid` | "On the edge. The collar's friction only just holds the load." |
| Let go, jack runs back | `let-go`, jack `runs-back`, collar present | `valid` | "The load runs down by itself, even with the collar's friction." |
| Raising | `raise`, valid | `valid` | "Raising needs {M} N·m at the screw: {F} N on the end of the {ℓ} mm handle." (thread only, A002: "Raising needs {M_r} N·m at the thread.") |
| Lowering, turn it down | `lower`, M_l,total > band | `valid` | "Lowering still needs {M} N·m, because friction holds the load. Turn the handle the lowering way." |
| Lowering, no torque | `lower`, |M_l,total| ≤ band | `valid` | "Lowering needs no torque: the load is on the edge of running down." |
| Lowering, hold it back | `lower`, M_l,total < −band | `valid` | "The load drives the screw down. Hold the handle back with {|M|} N·m ({|F|} N) to lower it slowly." |
| Cannot raise | λ + φ ≥ 90° (`raise`, or any raise output) | `singular`, `f02.cannot-raise` | "This thread cannot raise the load, however hard you turn: its slope and its friction angle add up to a right angle or more." (FM3; from F01 `f01.push-into-surface`) |
| No best lead angle | μ = 0 | output `unsupported`, `f02.no-best-angle` | "With no friction, every lead angle is 100 % efficient." |

The let-go states say only whether the load stays or runs down. How fast an overhauling load runs down needs the inertia of the load and the screw, which the model leaves out: the stage shows the load with a downward arrow and the sentence, and does not animate a descent (2.8, 5.5-F11).

**Invalid inputs:** one code is returned, taken in this order: `f02.not-valid`, `f02.load-not-positive`, `f02.mu-negative`, `f02.out-of-range`, `f02.pitch-too-large`, `f02.lead-angle-too-steep` (5.5-F28). A number of starts that is whole but outside 1 to 4 is `f02.out-of-range` with the sentence "Choose 1, 2, 3 or 4 starts."

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Load not positive | W ≤ 0 | `invalid-input`, `f02.load-not-positive` | "The load must be more than zero." |
| Negative coefficient | μ < 0 or μ_c < 0 | `invalid-input`, `f02.mu-negative` | "A coefficient of friction cannot be negative." |
| Pitch too large | p ≥ d_o | `invalid-input`, `f02.pitch-too-large` | "The pitch must be smaller than the outside diameter." |
| Thread too steep | λ > 60° | `invalid-input`, `f02.lead-angle-too-steep` | "This thread is steeper than 60°. Choose a smaller pitch or fewer starts." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `f02.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key; `starts` not a whole number; collar keys present with `collar` `none` or absent with `given` | `invalid-input`, `f02.not-valid` | "Enter a number for {quantity}." (`starts`: "Choose 1, 2, 3 or 4 starts."; an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside one turn | ψ < 0 or ψ > 2π | two layers: the model's `query` gives `unsupported`, `f02.angle-out-of-range`; the shared run adapter (`run.ts`), which checks its coordinate first, gives `invalid-input`, `outside-coordinate-range` | Not reachable by a learner; export and tests only: "The handle angle must be from 0° to 360°." |
| Query of a let-go run | any ψ | query `unsupported`, `f02.no-handle-motion` | Not reachable by a learner: "Nothing is turning." |
| Query angle not a number | ψ not finite, raise or lower run | query `invalid-input`, `f02.not-valid` | Not reachable by a learner: "Enter a number for the handle angle." |
| Another model's snapshot | topic, model, version, schema version or convention differs, the solver configuration is not exactly `{ modelF01: '0.1.0' }`, or the snapshot has another key | `unsupported`, `f02.unsupported-snapshot` | "This is not a run of this model." |
| Handle at its limit (display) | A002 handle at the end of one turn | not a model state | "One turn done. Press Reset this to start again." |

There are **no branches** (each state is unique), **no iteration** and **no events** (the end of a turn is the end of the query interval, not an event). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What F02 owns, and what it consumes (candidate, not frozen)

F02 owns exactly these equations (master P2: one owner per shared equation; plan FM1 "square-thread statics and optional collar term"):

1. The square-thread geometry beyond the lead: d_m = d_o − p/2, d_c = d_o − p, the unwrapped turn and the lead angle (1).
2. The thread torques (2) and (3) with the lowering-sense sign, as the F01 horizontal efforts times the mean radius.
3. The thread's holding states named `self-locking`, `edge`, `overhauling`, as F01's no-push states on slope λ.
4. The collar torque (4) with a given friction radius, the totals, and the whole jack's states `holds`, `edge`, `runs-back`.
5. The handle force; the work over a turn; the thread and overall efficiencies; the best lead angle and best efficiency; the efficiency at the holding edge; and the two "under 50 %" statements.

F02 consumes (each a candidate edge that needs approval at the start of F02's cycle, master Q3):

| From | What | F02 uses it for | Gap found (5.5) |
|---|---|---|---|
| F01 (draft revision 0.3) | Through `perWeight`: the friction angle (F01 2.7 item 2); the horizontal efforts W tan(α ± φ) with their `singular` status (item 4); the no-push state on a ramp (item 3) | Equations (2), (3); the thread states; `f02.cannot-raise` | None open: F01 0.3 lists F02 for items 2, 3 and 4 and gives them per unit weight, so no mass or g is needed (5.5-F8, resolved). Its slope domain stops at 60°, which F02 keeps as its lead-angle limit |
| M01 | Lead = starts × pitch and travel s = L ψ/(2π) (M01 lesson "Screw lead") | Output `leadM`; the query's travel | M01's model fixes L = 0.012 m/rev and its SSOT text does not state the multi-start rule (5.5-F9) |

Until the owner decides the M01 gap, F02's model would compute L = n p and s = L ψ/(2π) itself (WD-1), to be replaced by M01's function. F01's side is offered: `perWeight` (WD-2), checked for F02's preset lead angle by F01's fixture F01-F41 and by F02-F35. No topic proposes to consume F02. F02 does **not** own: the screw pair and its lead (M01); the block on a plane, the friction law and the friction angle (F01); the collar's friction radius and the uniform-pressure and uniform-wear assumptions (F03); thread strength, wear or heat (none; FE3).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, ψSI)`, and a pure function `threadEfficiencyAt(leadAngleRad, mu)` for the curve of section 4 (equation (5); `singular` when λ + φ ≥ 90°; 0 ≤ λ < 90°, 0 ≤ μ ≤ 1; 5.5-F30). Snapshot: topicId `F02`, modelId `f02-square-screw`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-xy-ccw-v1`, solverConfig `{ modelF01: '0.1.0' }` (F01's model version, as the shared run adapter writes it).

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Handle angle ψ in radians, turned in the sense of the run's operation since the operation began. Interval [0, 2π] (one turn), endpoints included; an angle past 2π by no more than 8 ε · 2π (ε the double-precision machine epsilon) is taken as 2π. Every displayed or exported value at an angle is an exact closed-form query |
| Raise and lower runs | s(ψ) = ±L ψ/(2π); work in, work on the load, friction work and collar work at ψ (f02:L284 to L296). The preset single start, raising: one turn lifts 6 mm, takes 151.4 J, gives the load 48 J (f02:L288) |
| Let-go runs | No handle motion: every query is `unsupported` (`f02.no-handle-motion`). The stage is still; an overhauling load is shown with its arrow and sentence only (2.6) |
| Display | The handle and the load are drawn at ψ and s(ψ) from the query at each displayed instant; nothing is interpolated by the renderer. Play turns the handle through one turn at a display rate of one turn in 4 s `[New]`; the rate is not a model quantity (no speed is modelled), and More says "Not to time" |
| Cursor | The cursor is not a parameter (master S3). It follows playback and a scrubber in More (0° to 360°, exact entry, steps of 1°). A new committed case resets the cursor to 0. No tie or branch rule is needed (unique solution) |
| Export grid | 100 equal intervals from 0 to 2π, both ends included (step 0.0628 rad, 3.6°; f02:L82), plus the cursor row; let-go runs export no motion table |
| Convergence | Not applicable: no numerical method runs in the model. The reference script's summed walk over one turn agrees with the closed-form friction work to 6.6 × 10⁻¹⁵ (5.2) |

## 3. Teaching content and experiment design

**Block map of the Phase B manuscript** (`draft/content.md`, content version 0.1-draft, revision 0.3 of this file; draft, faculty review pending). Each block of the manuscript starts with a marker comment carrying the ID below; the manuscript is the learner wording of this section and adds nothing to the model.

| Section of this file | Blocks of `draft/content.md` |
|---|---|
| 3.1 Overview | `F02-intro.question`, `F02-intro.paragraphs`, `F02-intro.guess`, `F02-intro.figure` (F02-FIG1), `F02-intro.prior`, `F02-intro.scope`, `F02-intro.symbols`, `F02-intro.outcomes` |
| 3.2 Concepts | `F02-C1` to `F02-C7` (gist, body, equations, example, misconception, quick check, figures F02-FIG1 to F02-FIG6) |
| 3.3 Experiment | `F02-experiment.entry` (entry state and the state sentences of 2.6), `F02-A001`, `F02-A002`, `F02-A003` |
| 3.4 Solved problems | `F02-solve.methods`, `F02-P001` to `F02-P007` (answer fields, hints, feedback, full solutions; on P001 to P003 the figures F02-FIG7 to F02-FIG9, their text alternatives and lab links) |
| 3.5 Assessment | `F02-assessment.rules`, `F02-P101` to `F02-P106` |
| 3.6 Answer rule | the Tolerance column of every answer-field table, and `F02-assessment.rules` |
| 3.7 Recap | `F02-summary.ideas`, `F02-summary.formulas`, `F02-summary.mistakes`, `F02-summary.limits`, `F02-summary.recall`, `F02-summary.glossary`, `F02-summary.next` |

Every number in the manuscript is printed by `reference/f02_reference.py` (sections 1 to 8, and section 9 for the intermediate steps and the values of the common slips, added in revision 0.3, and section 11 for those added by the audit repair) or by the chapter script, except plain arithmetic on the given data (a half diameter in metres, a squared coefficient).

Learner headings in the manuscript carry descriptive titles numbered within the manuscript (Idea 1 to 7, Activity 1 to 3, Worked problem 1 to 3, Practice problem 1 to 4 for P004 to P007, Question 1 to 6 for P101 to P106) and figures are numbered in order of appearance; the IDs of this file stay in the marker comments. No ID or objective tag is learner text.

### 3.1 Overview (route `intro`)

- **Application and question.** The screw jack under a beam and the driving question (1.3). Figure F02-FIG1 (original, procedural): a screw jack under a beam in side view, the screw with one turn of its thread highlighted, the load cup, the collar ring and the handle; labels "load 8 kN", "handle".
- **Prerequisite refresher.** Two sentences and two links: "In Links, joints and constrained motion you met the screw pair: it turns and advances together, by its lead in each turn. In Friction and inclined plane you met a crate on a ramp and the friction angle. Here the ramp is wrapped round a screw."
- **Outcomes.** The three objectives of 1.2 in learner words. **Effort.** Printed once, by the shared Overview, from the manifest's planning figure of 45 minutes `[New]`, until a measured one exists (1.1); the lesson text does not repeat it.
- **Teaching values.** The sentences of 1.3.
- **Guess first** (optional, unmarked; added in revision 0.3 for the Overview's prediction, WD-4): "You turn the handle to lower the load. Do you have to push at all, or does the load come down by itself?" Options: I have to push / It comes down by itself. The note answers it for this jack: 8.47 N·m to turn it down; a coarser thread on the same screw lets the load run down (f02:L13, L53).
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure). Numbers in the figures are the preset's (f02 lines given). In `draft/content.md` each prediction prompt is the block's quick check, with options and one reply per option (WD-5).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F02-C1 | Pitch, starts and lead | "The pitch is the distance from one thread crest to the next. A screw can have more than one thread wound side by side: these are its starts. In one turn the screw moves by its lead, which is the pitch times the number of starts. With one start the lead equals the pitch; with two starts it is twice the pitch." | F02-FIG3: side view of a 6 mm pitch thread with one, two and three starts, one start's thread drawn heavier; the lead marked as 6, 12 and 18 mm (f02:L71 to L73) | M-a | "A screw has two starts and a pitch of 6 mm. How far does it move in one turn?" |
| F02-C2 | One turn is a ramp | "Cut one turn of the thread along the middle of its depth and lay it flat. It becomes a ramp: it rises by the lead over a run of π times the mean diameter. Its slope is the lead angle, tan λ = L / (π d_m). For a square thread the mean diameter is the outside diameter minus half the pitch: 30 − 3 = 27 mm, so the run is 84.8 mm and the slope is 4.0°." (ch:L36, L37, L39; f02:L7, L8) | F02-FIG2: the highlighted turn unrolling into a ramp 6 mm high on an 84.8 mm base | M-a | "Give the same screw three starts. Is the ramp steeper, gentler or the same?" |
| F02-C3 | Raising: the crate pushed up the ramp | "The load is the crate and the thread is its ramp. Turning the screw pushes its thread round, along the base of the unwrapped ramp, like a horizontal push on the crate in Friction and inclined plane. The push that moves the load up is W tan(λ + φ) and acts at the mean radius, so the torque to raise is M = (W d_m/2) tan(λ + φ), while λ + φ is below 90°: 24.10 N·m for the jack." (ch:L40; f02:L10) | F02-FIG4: the unwrapped ramp with W, the push at the mean radius, N and friction, in F01's arrow styles (FA2) | — | "Which takes more torque: raising the load on a steep thread or on a gentle one?" |
| F02-C4 | Lowering: turn it down or hold it back | "Lowering, friction acts the other way along the ramp. The push at the thread is W tan(φ − λ), and the torque is that push times the mean radius: M = (W d_m/2) tan(φ − λ). If the thread is gentler than the friction angle this is positive: you must turn the screw down, 8.47 N·m for the jack. If the thread is steeper it is negative: the load drives the screw down, and you must hold it back." (ch:L41, L55; f02:L13, L53) | F02-FIG4 with the push reversed | M-b | "With a gentle thread, will the load come down by itself when you start lowering?" |
| F02-C5 | Does it hold its load? | "Let go of the handle. The load stays if the thread's slope is gentler than the friction angle: the thread holds its load (it is self-locking). If the slope is steeper, the load runs down by itself (the thread is overhauling). When the two angles are equal, the load is on the edge. For μ = 0.15 the friction angle is 8.5°: one or two starts hold, three starts run back." (ch:L39, L46, L53; f02:L83) | F02-FIG5: the three unwrapped ramps (4.0°, 8.1°, 12.0°) beside the friction-angle line at 8.5° | M-e | "Three starts move the load three times as far per turn. Will the jack still hold its load?" |
| F02-C6 | The collar, added on | "In a jack the load sits on a cup that does not turn, and the screw's head turns under it. That ring rubs too. Its friction torque is μ_c W R_c, where R_c is the ring's friction radius; it is given here, and the topic on pivot and collar bearings shows how it comes from the ring's sizes under uniform pressure or uniform wear. The collar adds 19.20 N·m to the jack both when raising and when lowering, so it can make a jack hold its load even when the thread alone would run back." (ch:L43, L57; f02:L23, L63) | F02-FIG1 detail: the collar ring with its friction torque arrow, drawn apart from the thread | M-d | "Does the collar make lowering easier or harder?" |
| F02-C7 | Efficiency, and the price of holding | "Efficiency is the work done on the load divided by the work you put in: η = W L/(2π M) = tan λ / tan(λ + φ). It is greatest (η*, 74.2 % for μ = 0.15) at the best lead angle λ* = 45° − φ/2 = 40.7°. But a thread that holds its load must be no steeper than the friction angle, and there its efficiency is at most (1 − μ²)/2 = 48.9 %. A screw that holds its load is always less than half efficient." (ch:L42, L59, L60; f02:L11, L66, L67) | F02-FIG6: efficiency against lead angle for μ = 0.15 (f02:L276 to L282), the holding region shaded up to 8.5°, the best point marked; the jack marked at 4.05° (31.7 %), with two starts at 8.05° (47.5 %) and three at 11.98° (56.7 %) | M-c | "Can you make a jack that holds its load and is 60 % efficient?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five of Play (where something moves), Reset this, the activity's action or handle, a starts choice, More, Next (X1, V2); the activity choice is one selector (A001 Unwrap the thread, A002 Raise and lower, A003 Will it run back?) and is outside the five-control count, as in F01. Entry (FA4): the single-start jack at rest with its load on, thread only, the load's weight arrow drawn without a number, nothing moving, one instruction sentence; justified value on entry: none. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F02-A001) | Unwrap the thread | "Press Unwrap and watch one turn of the thread." | Unwrap (action), starts choice 1, 2 or 3, Reset this, More, Next. Unwrap shows the highlighted turn laid flat beside the screw, drawn to the screw's scale | After the first Unwrap: "One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°." After Unwrap with a second number of starts: "With {n} starts the thread climbs {L} mm in one turn: {n} times the pitch. The slope is {λ}°." (2 starts: 12 mm, 8.1°; 3 starts: 18 mm, 12.0°; f02:L71 to L73). Choosing one start again: "With one start the thread climbs 6 mm in one turn, the same as the pitch. The slope is 4.0°." | tan λ = L/(π d_m); d_m = d_o − p/2; pitch against lead; the slope length 85.0 mm (f02:L7) |
| 2 (F02-A002) | Raise and lower | "Turn the handle to raise the load. Then press Reset this and turn it the other way to lower it." | The handle (drag round, or arrow keys, one step = 10°): the first drag direction commits `raise` or `lower`; Play turns one full turn in that sense; Reset this; More; Next | After a raise commit: "Raising needs 24.10 N·m at the thread." After a lower commit: "Lowering still needs 8.47 N·m, because friction holds the load." After both: "Lowering takes less torque than raising, but it still takes torque." (ch:L40, L41; f02:L10, L13) | The unwrapped ramp with its force arrows for the run's sense; one turn's work: raising 151.4 J in, 48 J to the load; lowering 53.2 J in, 48 J given by the load, 101.2 J to friction (f02:L78, L81); the handle force (60.2 N raising, 21.2 N lowering, f02:L14); "Add the collar's friction": raising 43.30 N·m (108.2 N), lowering 27.67 N·m (69.2 N), overall efficiency 17.6 % (ch:L43, L44; f02:L23 to L25) |
| 3 (F02-A003) | Will it run back? | "Choose one, two or three starts and let go of the handle." | Starts choice 1, 2 or 3; Let go (action); Reset this; More; Next. No Play | The let-go sentence of 2.6 for the case. After three starts: "With three starts the slope (12.0°) is steeper than the friction angle (8.5°). The thread no longer holds the load by itself." (ch:L53; f02:L48, L83) | Efficiency against lead angle (F02-FIG6) with the three cases and the holding edge marked; thread efficiencies 31.7 %, 47.5 %, 56.7 % (f02:L11, L31, L51); "Add the collar's friction": all three hold; with three starts "The thread alone would not hold the load, but the collar's friction does. Lowering needs 12.69 N·m." (ch:L57; f02:L63, L84) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F02-A001 | LO1 | Paused; single-start jack, thread only, not unwrapped (the entry) | Explored after Unwrap with two different numbers of starts; no score (X7); replay free | The observation sentences with model values | P004, P101, P102 |
| F02-A002 | LO2 | Paused; single start, handle at 0°, thread only | Explored after one raise and one lower commit | The raising and lowering sentences | P001, P002, P103, P104 |
| F02-A003 | LO3 | Paused; single start chosen, handle held | Explored after Let go with one holding and one overhauling thread | The let-go sentence; the observation sentence | P005, P007, P105, P106 |

Force arrows (FA1 to FA3): one force scale for the unwrapped ramp in all three activities, printed as a bar marked "2 kN", fixed so that 8 kN is 40 % of the drawn base `[New]`; it never rescales. On the ramp: weight W solid along the axis; the push at the mean radius solid with a grip mark; normal N dashed; friction dotted with the badge. The handle force is given as a number only, in More, so that one activity has one force scale (FA1; 5.5-F12). Torques are numbers with a curved arrow showing the sense in words (FS5). Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("holds", "runs down", "on the edge"; in A002 "more", "less" or "the same" torque to lower), never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Thread geometry: mean diameter, lead from pitch and starts, lead angle | P001 | P004 |
| M2 Thread torque to raise and to lower, with the lowering sense in words | P001 | P004, P005, P007 |
| M3 Collar torque, totals, handle force and overall efficiency | P002 | P004, P007 |
| M4 Holding: thread state, and the whole jack with its collar | P001, P002 (c) | P005, P007 |
| M5 Efficiency and the lead angle of best efficiency; the most efficient thread that holds | P003 | P006 |

Mapping to the chapter plan's case names: P001 = plan F02-W1, P002 = F02-W2, P004 = F02-P1, P005 = F02-P2. P003, P006 and P007 are new in this file; P001 adds the work over one turn, P002 adds part (c), the three-start jack with its collar (from the plan's preset table). All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, a figure of the case that does not give away an unknown (F02-FIG7 to F02-FIG9) with its text alternative, the principle, substitutions with units, the result with its sense in words and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. Each worked case links to the lab (master L1): P001 to A002's starting state (one start, no collar); P002 to A003 with three starts and the collar, for part (c), parts (a) and (b) being A002's More; P003 to A003's More, the efficiency graph, for parts (a) and (b), part (c) having no lab case. The practice cases have no lab link (one preset jack, FD-2; 5.5-F12). A lowering torque or push is entered as a size, and the direction ("Turn it down", "Hold it back") is chosen separately. Answers are checked with the rule of 3.6.

**F02-P001 (worked; M1, M2, M4).** A screw jack carries 8000 N. Its square thread has an outside diameter of 30 mm and a pitch of 6 mm, single start; μ = 0.15. Leave out the collar. (a) Find the mean diameter, the lead and the lead angle. (b) Does the thread hold its load? (c) Find the torque to raise the load and the torque to lower it. (d) How efficient is the thread, and where does the rest of the work go in one turn?
1. Square thread: depth p/2 = 3 mm, so d_m = 30 − 3 = **27 mm**. Single start: L = p = **6 mm**.
2. One turn unwrapped: a ramp 6 mm high on a base of π × 27 = 84.82 mm. tan λ = 6/84.82 = 0.07074, **λ = 4.05°**.
3. Friction angle φ = tan⁻¹ 0.15 = 8.53°. 4.05° is gentler than 8.53°: **it holds its load** (self-locking).
4. Raising is the ramp push W tan(λ + φ) at the mean radius: M_r = (W d_m/2) tan(λ + φ), W d_m/2 = 8000 N × 0.0135 m = 108 N·m; 108 × tan 12.577° = **24.10 N·m**.
5. Lowering: M_l = 108 × tan(φ − λ) = 108 × tan 4.485° = **8.47 N·m, turned the lowering way**: friction still holds the load.
6. Efficiency η = tan λ / tan(λ + φ) = 0.07074/0.2231 = **31.7 %**. Check by work: one turn takes 2π × 24.10 = 151.4 J and lifts 8000 N by 6 mm, 48 J; 48/151.4 = 31.7 %. The other 103.4 J goes to friction at the thread.
Interpretation: the jack holds its load because its thread is flatter than the friction angle, and it pays for that with two-thirds of the work lost. (ch:L36 to L42; f02:L6 to L14.)

**F02-P002 (worked; M3, M4).** The jack of P001 (restated in full in the manuscript, with its thread torques of 24.10 N·m and 8.47 N·m) also has a collar: μ_c = 0.12 on a friction radius of 20 mm. The handle is 400 mm long. (a) Find the collar torque, the total torques to raise and to lower, and the forces on the handle. (b) Find the overall efficiency. (c) The same jack is made with three starts. Does the thread hold its load? Does the jack?
1. Collar: M_c = μ_c W R_c = 0.12 × 8000 × 0.020 = **19.20 N·m**, against the turning both ways.
2. Raise: 24.095 + 19.20 = 43.295, **43.30 N·m**; on the handle 43.295/0.4 = **108.2 N**. Lower: 8.47 + 19.20 = **27.67 N·m**, turned the lowering way; **69.2 N** on the handle.
3. Overall efficiency: the load gains 8000 × 0.006 = 48 J, out of 2π × 43.295 = 272.0 J in: **17.6 %**. The collar takes more of the work than the thread's own efficiency suggests (M-d).
4. Three starts: L = 3 × 6 = 18 mm, tan λ = 18/84.82, **λ = 11.98°**, steeper than 8.53°: **the thread overhauls**. Thread alone, lowering: 108 × tan(8.53° − 11.98°) = −6.51 N·m: it must be held back with 6.51 N·m.
5. With the collar: −6.51 + 19.20 = **+12.69 N·m**, turned the lowering way: **the jack as a whole holds its load**, and lowering needs 12.69 N·m (31.7 N on the handle). Raising: at the thread 108 × tan(11.98° + 8.53° = 20.51°) = 40.40 N·m; 40.40 + 19.20 = 59.60 N·m (59.60/0.4 = 149.0 N); overall efficiency 144 J / (2π × 59.60 = 374.5 J) = 38.5 %.
Interpretation: the collar's friction holds a load that the thread alone would let run down. Whether such a jack is safe is not a question this model answers (FE3). (ch:L43, L44, L53 to L58; f02:L15 to L25, L46 to L65.)

**F02-P003 (worked, new; M5).** A square thread runs with μ = 0.15. (a) At what lead angle is the thread most efficient, and how efficient is it there? Does such a thread hold its load? (b) What is the most efficient thread with this μ that still holds its load? (c) On the jack of P001 (mean diameter 27 mm), what lead would put the thread on the edge of holding?
1. φ = 8.53°. Best lead angle λ* = 45° − φ/2 = 45° − 4.27° = 40.73°, **40.7°**; η* = (1 − sin φ)/(1 + sin φ) = (1 − 0.1483)/(1 + 0.1483) = **74.2 %**. 40.7° is much steeper than 8.53°: **it does not hold its load**.
2. A thread that holds must be no steeper than φ. Efficiency rises with the lead angle up to 40.7°, so the best holding thread is on the edge, λ = φ: η = tan φ / tan 2φ = (1 − μ²)/2 = (1 − 0.0225)/2 = **48.9 %**, under one half.
3. On the edge tan λ = μ, so L = π d_m μ = π × 27 × 0.15 = **12.7 mm**. Two starts of 6 mm (12 mm, 8.05°) is just inside the edge: 47.5 % (P001's jack with two starts).
(ch:L46, L49, L59, L60; f02:L28, L31, L66, L67, L85.)

**F02-P004 (practice; M1 to M4).** A screw jack lifts 25 kN. Its square thread has an outside diameter of 50 mm, a pitch of 8 mm and two starts; μ = 0.12. The collar has μ_c = 0.10 on a friction radius of 30 mm, and the handle is 600 mm long. Find the lead angle, say whether the thread holds its load, and find the thread torques to raise and to lower, the thread efficiency, the total torques, the forces on the handle and the overall efficiency.
Hints: (1) "Lead = pitch × starts; mean diameter = outside diameter − pitch/2." (2) "M = (W d_m/2) tan(φ ± λ); then add the collar's μ_c W R_c to both."
Solution: d_m = 46 mm, L = 16 mm, λ = 6.32°; φ = 6.84°: **holds, barely**. Raise 575 × tan 13.16° = **134.4 N·m**, lower 575 × tan 0.525° = **5.27 N·m** (turn it down); thread efficiency **47.4 %**. Collar 75.00 N·m: raise 209.448, **209.4 N·m** (209.448/0.6 = **349.1 N**), lower **80.27 N·m** (80.27/0.6 = **133.8 N**); overall 400 J / 1316.0 J = **30.4 %** (ch:L62 to L68; f02:L92 to L103).

**F02-P005 (practice; M2, M4).** A lead screw carries 5 kN. Its square thread has a mean diameter of 40 mm and a lead of 20 mm; μ = 0.10; no collar. Does it hold its load? Find the torque to raise the load, the torque needed while lowering (and which way), and the efficiency.
Hints: (1) "Compare the lead angle with the friction angle." (2) "A negative lowering torque means you must hold the load back."
Solution: λ = tan⁻¹(20/(π × 40)) = **9.04°**; φ = 5.71°: **it does not hold its load** (overhauling). Raise **26.33 N·m**; lowering: (5000 × 0.02) tan(5.71° − 9.04°) = −5.82 N·m, so **hold it back with 5.82 N·m**; efficiency **60.4 %** (ch:L70 to L73; f02:L104 to L112).

**F02-P006 (practice, new; M5).** With μ = 0.10, at what lead angle is a square thread most efficient, and how efficient? What is the most efficient thread that still holds its load?
Hints: (1) "Best lead angle = 45° − φ/2." (2) "The best thread that holds is on the edge, λ = φ: η = (1 − μ²)/2."
Solution: φ = 5.71°; best at 42.14°, **42.1°**, **81.9 %**; it does not hold. On the edge: (1 − 0.01)/2 = **49.5 %** (f02:L121 to L123).

**F02-P007 (practice, new; M2 to M4).** A small press screw carries 4000 N. Its square thread has an outside diameter of 24 mm, a pitch of 5 mm and three starts; μ = 0.12. Its collar has μ_c = 0.15 on a friction radius of 12 mm; the handle is 250 mm long. Does the thread alone hold the load? Does the press with its collar? Find the torque and the handle force to lower the load, and to raise it.
Hints: (1) "First the thread alone: compare λ and φ, and find (W d_m/2) tan(φ − λ)." (2) "Add the collar's μ_c W R_c to the lowering torque: if the sum is positive, the press holds."
Solution: d_m = 21.5 mm, L = 15 mm, λ = **12.52°**; φ = 6.84°: the thread **overhauls**; alone it must be held back with **4.28 N·m**. Collar 7.20 N·m: lowering total −4.28 + 7.20 = **+2.92 N·m**, turned down: **the press holds its load**; 2.92/0.25 = **11.7 N** on the handle. Raise: at the thread 43 × tan(12.52° + 6.84° = 19.36°) = 15.11 N·m; 15.11 + 7.20 = **22.31 N·m** (22.31/0.25 = **89.2 N**); overall efficiency 60 J / (2π × 22.31 = 140.2 J) = 42.8 % (f02:L124 to L135).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). Question 5 has two parts so that the whole screw with its collar is assessed (LO3). Feedback names the method, not the answer. The items are fixed (no seeded generator in this revision; rotation of parameter sets is left to faculty, FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f02_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F02-P101 | LO1 | "A square thread has three starts, an outside diameter of 40 mm and a pitch of 4 mm. Find its lead, its mean diameter and its lead angle." | 12 mm; 38 mm; 5.74° (f02:L147, L148) | (1) "Lead = pitch × number of starts." (2) "Mean diameter = outside diameter − pitch/2; then tan λ = lead / (π × mean diameter)." | If 4 mm or 1.92°: "That is the pitch. With three starts the screw moves three pitches in one turn." If 5.45°: "Use the mean diameter, 38 mm, not the outside diameter." If 6.06°: "That uses the core diameter, 36 mm. The thread is unwrapped at the mean diameter." (the core diameter is at the bottom of the grooves) (f02:L149) |
| F02-P102 | LO1 | "A jack screw raises its load 50 mm in 10 turns of the handle. Its square thread has a pitch of 2.5 mm and a mean diameter of 30 mm. How many starts does it have, and what is its lead angle?" | 2 starts; 3.04° (f02:L150, L151) | (1) "Distance per turn = lead." (2) "Starts = lead / pitch." | If 1 start: "Find how far the screw moves in one turn, then compare it with the pitch." If 1.52°: "That uses the pitch as the lead. Divide the travel by the turns to get the lead." (f02:L152) |
| F02-P103 | LO2 | "A screw jack lifts 12 kN with a single-start square thread of 39 mm outside diameter and 6 mm pitch; μ = 0.13. Leave out the collar. Find the torque to raise the load and the torque to lower it, and say whether lowering means turning the screw down or holding it back." | 39.81 N·m; 16.51 N·m; turn it down (f02:L154 to L162) | (1) "Mean diameter 36 mm; find λ and φ." (2) "Raise (W d_m/2) tan(φ + λ); lower (W d_m/2) tan(φ − λ)." | If 43.13 N·m (39 mm used for the radius only): "Use the mean radius, 18 mm, not half of 39 mm." (f02:L163) If 42.15 N·m (39 mm used throughout): "Use the mean diameter, 36 mm, not the outside diameter, 39 mm." For lowering, 17.88 and 18.84 N·m likewise (section 9 of the output). If 39.54 N·m, or 16.62 N·m for lowering: "tan(λ + φ) is not tan λ + tan φ" (the difference form for lowering) (section 11). If 0: "Friction still holds the load: lowering needs torque." If "hold it back": "λ = 3.04° is gentler than φ = 7.41°, so the load does not run down; you must turn it down." If −39.81 N·m: "Lowering is not raising backwards: friction changes direction, so use tan(φ − λ)." |
| F02-P104 | LO2 | "A jack lifts 20 kN. Its single-start square thread has an outside diameter of 44 mm and a pitch of 8 mm; μ = 0.11. The collar has μ_c = 0.14 on a friction radius of 25 mm. The handle is 500 mm long. Find the force on the end of the handle to raise the load and to lower it." | 279.9 N; 176.8 N (size); turn it down (f02:L164 to L175) | (1) "Thread torques first; the collar adds μ_c W R_c = 70 N·m to both." (2) "Handle force = total torque / handle length." | If 139.9 N or 36.8 N: "The collar's friction is missing: it adds 70 N·m both ways." If 103.2 N for lowering: "The collar resists turning both ways, so add it when lowering too." (f02:L176) If 278.9 N to raise: "The thread part uses tan(λ + φ), not tan λ + tan φ." (section 11) If "hold it back": the thread alone already holds and the collar adds friction |
| F02-P105 | LO3 | "A lead screw carries 6 kN. Its square thread has an outside diameter of 35.5 mm, a pitch of 7 mm and two starts; μ = 0.12. (a) First without a collar: will the load stay up if you let go? What torque is needed while lowering, and which way does it act? How efficient is the thread? (b) A collar is then fitted, with μ_c = 0.10 on a friction radius of 20 mm. Does the whole screw with its collar hold the load? What torque is needed while lowering now, and which way?" | (a) No, it runs down (λ 7.93° > φ 6.84°); hold it back with 1.82 N·m; 52.8 %. (b) Yes, it stays up; 10.18 N·m; turn it down (f02:L177 to L185; section 11) | (1) "Lead = 14 mm, mean diameter 32 mm: compare λ with φ." (2) "A negative lowering torque is a holding-back torque. For part (b), add the collar's μ_c W R_c to it, keeping the sign." | If "it holds" in (a): "With two starts the lead is 14 mm, not 7 mm: the slope is 7.93°, steeper than 6.84°." (f02:L186) If 116 %: "Efficiency is tan λ / tan(λ + φ), never more than 100 %." If "turn it down" in (a): "The lowering torque is negative: the load drives the screw." If 1.85 N·m: tan(φ − λ) is not tan φ − tan λ. In (b), 13.82 N·m (sign dropped), 1.82 N·m (collar left out) and 16.80 N·m (pitch as lead) each have a note (section 11) |
| F02-P106 | LO3 | "A designer wants a square-thread screw, μ = 0.08 (a teaching value), that holds its load and is 55 % efficient (the thread alone). Is it possible? Give the most efficient thread that holds its load, and the best efficiency possible with this μ and its lead angle." | No; at most 49.7 % (on the edge); the best is 85.2 % at 42.71°, which does not hold (f02:L187 to L189) | (1) "A thread that holds is no steeper than the friction angle." (2) "On the edge, η = (1 − μ²)/2." | If 85.2 % for the holding thread: "That is the best of all threads. It is far steeper than the friction angle, so it does not hold." (f02:L190) If 50 %: "(1 − μ²)/2 is just under one half: 49.7 %." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. **The window is centred on the unrounded value**, not on the printed, rounded one; the printed value always lies inside it (checked for every field of the manuscript). The same rule marks the practice problems and the questions, and the manuscript states it in both places. Proposed values `[New]`, pending FF-15:

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| torque | 0.005 N·m | 0.01 | three-figure rounding of λ and φ; 0.90 N·m for 0.902 | outside diameter for d_m (P103: 8 % off); collar left out (P104) |
| force | 0.05 N | 0.01 | 279.9 N, 280 N | 139.9 N (P104) |
| angle | 0.05° | 0.002 | 5.74° and 5.7° (P101), 3.04° (P102) | 5.45°, 6.06° (P101: 0.3° off), 1.52° (P102) |
| length (mm) | 0.05 mm | 0.002 | 38 mm, 12 mm | 4 mm for the lead (P101) |
| efficiency (percent) | 0.05 | 0.005 | 52.8 %, 49.7 % | 116 % (P105) |
| starts | exact whole number | — | 2 | 1 (P102) |
| work (J) | 0.05 J | 0.01 | 103.4 J (P001) | 151.4 J, the work put in |

Fields with other limits, so that a common wrong method does not pass:

| Field | atol | rtol | Accepts | Rejects |
|---|---|---|---|---|
| P004 thread torque to raise, both totals; handle forces (N: atol 0.05 N) | 0.005 N·m | 0.005 | 134.4, 209.4, 80.27 N·m; 349.1, 133.8 N | tan λ + tan φ: 132.7, 207.7 N·m, 346.1 N |
| P004 thread torque to lower | 0.01 N·m | 0.01 | 5.27; 5.22 from angles to 0.01° | tan φ − tan λ: 5.34 |
| P103 both torques | 0.005 N·m | 0.005 | 39.81, 16.51 | 39.54, 16.62 |
| P104 push to raise | 0.05 N | 0.003 | 279.9, 280 | 278.9 |
| P104 push to lower | 0.05 N | 0.001 | 176.8; 176.9 from angles to 0.01° | 177.07 |
| P105 (a) lowering torque | 0.01 N·m | 0.01 | 1.82; 1.83 from angles to 0.01°; 1.84 from angles to 0.1° | tan φ − tan λ: 1.85 |
| P106 best efficiency of a holding thread | 0.05 point | 0.002 | 49.7 % | 50 % |

The limit of P105 (a) is 0.01 N·m + 1 % and not a wider floor, because 0.05 N·m would also accept the tan φ − tan λ value of 1.85.

A state is chosen from "It holds", "On the edge", "It runs down", and the lowering sense from "Turn it down", "Hold it back"; a lowering torque or push is always entered as a size, and each choice is marked separately from the size. Choices are marked exactly. A correct answer is marked correct first. Otherwise a slip sentence shows when the answer is within the field's own tolerance of the slip value (atol and rtol taken on the slip value), the nearest slip value winning; a slip that falls inside the window of the correct answer is never used. An efficiency typed as a fraction (for example 0.317) gets "Give the efficiency in percent." These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.2 heading 9, draft): "A thread is a ramp. It holds its load when the ramp is flatter than the friction angle, and it pays for that with efficiency below one half."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Lead | L = n p | n starts, pitch p |
| Mean diameter | d_m = d_o − p/2 | square thread, depth p/2 |
| Lead angle | tan λ = L / (π d_m) | one turn unwrapped at d_m |
| Raise | M = (W d_m/2) tan(λ + φ) | λ + φ below 90° |
| Lower | M = (W d_m/2) tan(φ − λ): positive, turn it down; negative, hold it back | — |
| Holds its load | λ < φ (thread); M_lower + M_collar > 0 (whole jack) | on the edge when equal |
| Collar | M_c = μ_c W R_c, added to raising and to lowering | R_c given (pivot and collar bearings) |
| Handle | F = M / ℓ | — |
| Efficiency | η = W L / (2π M) = tan λ / tan(λ + φ) | thread alone; with the collar use the total torque |
| Best | λ = 45° − φ/2, η = (1 − sin φ)/(1 + sin φ) | μ above 0 |
| Holding costs efficiency | η ≤ (1 − μ²)/2 < 50 % for a thread that holds (μ ≤ 0.577); under 50 % for a jack that holds | — |

- **Limitations** (FE2, FE3): a square thread with all its contact at the mean diameter; one μ, the same at rest and turning; the collar's friction radius given; no speed, inertia or heat; nothing about strength, wear or whether a real jack is safe. The coefficients are teaching values.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Words used in this topic:** a short glossary (`F02-summary.glossary`), plain word first: pitch, starts, lead, mean and core diameter, lead angle, friction angle, torque, coefficient of friction, self-locking, overhauling, collar, friction radius, efficiency.
- **Next topic:** Pivot and collar bearings (F03), linked by title with its true status (not labelled available): "Pivot and collar bearings, where the collar's friction radius comes from. Coming soon."
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the jack in side view with one highlighted turn, and beside it the unwrapped ramp (A001 after Unwrap; A002 and A003 always); instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip (state badge; in More: λ, φ, torques) right; no parameter panel. Mobile: stage (jack above ramp), instruction, sentence, observation, controls, More. Advanced (More): numbers, equations, the collar choice, the work over a turn, efficiency against lead angle, scrubber, Undo |
| Parameter schema | No numeric input in the Experiment. A001 and A003: a choice of 1, 2 or 3 starts; A002: the handle by drag or arrow keys (10° per key step); each commit is one case; hidden effective values (W, d_o, p, μ, μ_c, R_c, ℓ, operation) are listed in More and exported |
| Diagram | Side view: the nut and body as ground, the screw in the input token with its pitch drawn true and the chosen starts' threads, the load cup and the collar ring, the handle at ψ from `query(ψ)`, the load drawn at s(ψ). The unwrapped ramp drawn true (4.0°, 8.1°, 12.0°) with F01's arrow styles (FA2) from the run's outputs only; the renderer computes nothing (master U7, A3). Text alternative from the model, for example: "Screw jack, one start. One turn of the thread is a ramp of 4.0°, gentler than the friction angle of 8.5°. Let go: it holds its load." |
| Visualization policy (U7) | `2d-only`: the lesson is the unwrapped ramp, which is flat; the side view shows the thread and the starts; a turning 3D screw would repeat the motion M01 shows and add no force (plan 6.2 heading 10). No 3D dependency or asset |
| Plot | Efficiency against lead angle for the run's μ, in More (A003): x lead angle 0° to 60° in degrees, y efficiency 0 to 100 %, the holding region shaded to φ with a label, the best point and the run's point marked; computed by the model's `threadEfficiencyAt` (2.7) at 0.5° steps, not by the renderer (a `query` is over the handle angle only); table alternative with the same points |
| Playback | Model angle and screen time are distinct (U4). Play turns the handle one turn in the run's sense at one turn in 4 s, "Not to time"; it stops at 360° with the sentence of 2.6. Section change, hidden tab or unmount pauses (U4). Reduced motion: no transitions; Play steps in 30° steps on each press |
| Construction | Not applicable: no graphical construction method is taught in F02 (L3) |
| Compare, feedback, saved observation | A003's table in More compares the three starts (λ, state, thread efficiency) with the changed input named (U5). The learner may save an observation with the run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F02"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-xy-ccw-v1"; `parametersSI` (every key of 2.2 present for the run's collar choice, including hidden effective values); `solverConfig` `{ modelF01: '0.1.0' }`; `assumptions` (the list of 2.1 row Assumptions, "collar friction radius given", "angle tolerance 1e-12 rad", "jack torque band 1e-12 W (d_m/2 + R_c)", "query interval one turn"); `upstream` (F01 and M01 model identities and versions used, once approved); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5 as a Numeric with its status and, where not valid, its reason; omitted quantities absent, not zero); `sampling` (coordinate "psi", unit "rad", start 0, end 2π, intervals 100, endpoints included, step; absent for let-go runs); `cursor` (ψ and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,load_N,outside_diameter_m,pitch_m,starts,mu_thread,collar,collar_mu,collar_friction_radius_m,handle_length_m,operation,mean_diameter_m,lead_m,lead_angle_rad,friction_angle_rad,thread_state,jack_state,thread_torque_raise_N_m,thread_torque_lower_N_m,collar_torque_N_m,total_torque_raise_N_m,total_torque_lower_N_m,thread_efficiency,overall_efficiency,handle_force_raise_N,handle_force_lower_N,status,reason`. (2) One turn of a raise or lower run at the export grid plus the cursor row marked in `row`: `row,psi_rad,load_travel_m,work_in_J,work_on_load_J,friction_work_J,collar_work_J,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs (W, d_o, p, n, μ, collar, ℓ), the jack and its unwrapped ramp at the cursor, the learner's observation, results (λ, φ, states, torques, efficiencies, handle forces), assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f02 output; the chapter output prints two or three decimals and is cited where it holds the number (finding 5.5-F2). Every numeric expected value in `draft/fixtures.json` (and every numeric property and sweep point) carries its own `atol` and `rtol`, evaluated for its case from the formulas here. **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ W d_m/2 for torques (N·m), 1 × 10⁻⁹ W for forces (N), 1 × 10⁻¹² m for lengths, 1 × 10⁻¹² rad for angles, 1 × 10⁻¹² for efficiencies, 1 × 10⁻⁹ W L for works (J), 1 × 10⁻⁹ mm for the two properties printed in millimetres; states, statuses, codes must match exactly. Inputs are SI. Efficiencies are fractions in the model (percent only on screen). Unless stated: thread only (`collar` `none`), `operation` `let-go`, ℓ = 0.4.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F02-F0 | Starter hand-check: W = 1000, d_o = 0.04 + 0.001π, p = 0.002π, n = 1, μ = 0.1 (so d_m = 0.04 and tan λ = 0.05) | d_m = 0.04; tan λ = 0.05 (λ = 2.86240522611175°); `self-locking`; M_r = 3.01507537688442; M_l = 0.995024875621891; η = 0.331666666666667 | ch:L75; f02:L193 to L204 | Starter check kept; executed 22 December 2026, correct |
| F02-F1 | Preset: W = 8000, d_o = 0.03, p = 0.006, n = 1, μ = 0.15, ℓ = 0.4 | d_m = 0.027, d_c = 0.024, L = 0.006, base 0.0848230016469244, slope length 0.0850349434549947; λ = 0.0706179077427033 rad (4.04610807170111°); φ = 0.148889947609497 rad (8.53076560994813°); thread `self-locking`, jack `holds`; thread force raise 1784.82178945989; M_r = 24.0950941577086; M_l = 8.4706859621058; η = 0.31705363832193; handle 60.2377353942714 and 21.1767149052645; properties (the forces of Figures 4 and 5): lowering push 627.458219415245, raising N 8105.99638108735 and friction 1215.8994571631, lowering N 7935.78776489758 and friction 1190.36816473464 (N) | ch:L36 to L42; f02:L6 to L14, L375, L376 | Ordinary nominal case |
| F02-F2 | F1 with `collar` `given`, μ_c = 0.12, R_c = 0.02 | M_c = 19.2; totals 43.2950941577086 and 27.6706859621058; η_o = 0.176450413540694; jack `holds`; handle 108.237735394271 and 69.1767149052645 | ch:L43, L44; f02:L15 to L25 | Collar addition |
| F02-F3 | F1 with n = 2 | L = 0.012; λ = 8.05225896214139°; `self-locking`; M_r = 32.1613597884062; M_l = 0.901984752256038; η = 0.475069295494459 | ch:L45 to L49; f02:L26 to L34 | Two starts, close to the edge |
| F02-F4 | F3 with the collar of F2 | totals 51.3613597884062 and 20.101984752256; η_o = 0.297477999020401; handle 128.403399471015 and 50.2549618806401 | ch:L50, L51; f02:L35 to L45 | Collar, two starts |
| F02-F5 | F1 with n = 3; operations `let-go`, `raise`, `lower` | L = 0.018; λ = 11.9808135676862°; thread `overhauling`, jack `runs-back` (no collar); M_r = 40.4044245843082; M_l = −6.51105838004414 (hold it back); η = 0.567222823763061; handle 101.011061460771 and −16.2776459501104 | ch:L52 to L56; f02:L46 to L54 | Overhauling thread; signed lowering |
| F02-F6 | F5 with the collar of F2 | M_c = 19.2; totals 59.6044245843082 and 12.6889416199559; thread `overhauling`, jack `holds`; η_o = 0.384506887954532; handle 149.01106146077 and 31.7223540498896 | ch:L57, L58; f02:L55 to L65 | Collar holds an overhauling thread |
| F02-F7 | μ = 0.15 (any geometry) | λ* = 40.7346171950259°; η* = 0.74164377375765; efficiency at the holding edge 0.48875; property: lead on the holding edge of the 27 mm mean diameter 12.7234502470387 mm | ch:L59, L60; f02:L66, L67, L85 | Best efficiency; edge efficiency |
| F02-F8 | A001: F1 with n = 1, 2, 3 | L = 0.006, 0.012, 0.018; base 0.0848230016469244; λ = 4.04610807170111°, 8.05225896214139°, 11.9808135676862° | f02:L70 to L73 | Activity A001 |
| F02-F9 | A002 raise: F1, `raise`; queries ψ = 0, π/2, π, 2π | appliedTorque 24.0950941577086; s = 0, 0.0015, 0.003, 0.006; work in 0, 37.8484853967058, 75.6969707934116, 151.393941586823; on the load 0, 12, 24, 48; friction 0, 25.8484853967058, 51.6969707934116, 103.393941586823 | f02:L75 to L78, L284 to L288 | Activity A002; work balance |
| F02-F10 | A002 lower: F1, `lower`; queries ψ = 0, π, 2π | appliedTorque 8.4706859621058; s = 0, −0.003, −0.006; work in 0, 26.6114447894178, 53.2228895788356; on the load 0, −24, −48; friction 0, 50.6114447894178, 101.222889578836 | f02:L79 to L81, L289 to L292 | Activity A002, lowering |
| F02-F11 | A003: F1 with n = 1, 2, 3, `let-go`, thread only and with the collar of F2 | thread: `self-locking`, `self-locking`, `overhauling`; jack with collar: `holds`, `holds`, `holds` | f02:L83, L84 | Activity A003 |
| F02-F12 | P004: W = 25000, d_o = 0.05, p = 0.008, n = 2, μ = 0.12, collar μ_c = 0.1, R_c = 0.03, ℓ = 0.6 | d_m = 0.046; L = 0.016; λ = 6.31785594442357°; φ = 6.84277341263094°; `self-locking`; M_r = 134.448253759265; M_l = 5.26803180926812; η = 0.473505422768432; M_c = 75; totals 209.448253759265 and 80.2680318092681; η_o = 0.303950861819692; handle 349.080422932108 and 133.780053015447 | ch:L62 to L68; f02:L92 to L103 | Practice case |
| F02-F13 | P005: W = 5000, d_o = 0.05, p = 0.02, n = 1, μ = 0.1; and d_o = 0.045, p = 0.01, n = 2 | both: d_m = 0.04, L = 0.02; λ = 9.04306107903769°; φ = 5.71059313749964°; `overhauling`; M_r = 26.3346228492819; M_l = −5.82282123102374; η = 0.604356265144823; the two inputs give identical outputs | ch:L69 to L73; f02:L104 to L120 | Practice case; outputs depend on d_m and L only |
| F02-F14 | P006: μ = 0.1 | λ* = 42.1447034312502°; η* = 0.819002487577582; edge efficiency 0.495 | f02:L121 to L123 | Practice case |
| F02-F15 | P007: W = 4000, d_o = 0.024, p = 0.005, n = 3, μ = 0.12, collar μ_c = 0.15, R_c = 0.012, ℓ = 0.25; and thread only | d_m = 0.0215; L = 0.015; λ = 12.520860099529°; thread `overhauling`; M_r = 15.112019820697; M_l = −4.2753616196087; η = 0.631900745156203; M_c = 7.2; totals 22.312019820697 and 2.9246383803913; jack `holds`; η_o = 0.427988889497832; handle 89.2480792827879 and 11.6985535215652; thread only: jack `runs-back`, handle 60.4480792827879 and −17.1014464784348 | f02:L124 to L144 | Practice case |
| F02-F16 | P101: d_o = 0.04, p = 0.004, n = 3 (with W = 1000, μ = 0.1) | L = 0.012; d_m = 0.038; λ = 5.74002868662565° | f02:L147 to L149 | Assessment answer |
| F02-F17 | P102: d_o = 0.03125, p = 0.0025, n = 2 (W = 1000, μ = 0.1) | L = 0.005; d_m = 0.03; λ = 3.03678865343532° | f02:L150 to L153 | Assessment answer |
| F02-F18 | P103: W = 12000, d_o = 0.039, p = 0.006, n = 1, μ = 0.13 | d_m = 0.036; λ = 3.03678865343532°; φ = 7.40691212849523°; `self-locking`; M_r = 39.8137398878822; M_l = 16.5070000358263; η = 0.287819128142348 | f02:L154 to L163 | Assessment answer |
| F02-F19 | P104: W = 20000, d_o = 0.044, p = 0.008, n = 1, μ = 0.11, collar μ_c = 0.14, R_c = 0.025, ℓ = 0.5 | λ = 3.64264688772257°; M_r = 69.9546706865167; M_l = 18.4063130542031; M_c = 70; totals 139.954670686517 and 88.4063130542031; handle 279.909341373033 and 176.812626108406; η_o = 0.181950275541297 | f02:L164 to L176 | Assessment answer |
| F02-F20 | P105: W = 6000, d_o = 0.0355, p = 0.007, n = 2, μ = 0.12 | d_m = 0.032; L = 0.014; λ = 7.92805467208211°; `overhauling`; M_r = 25.3120110458615; M_l = −1.8186237096526; η = 0.528168828446567. Variant with collar μ_c = 0.10, R_c = 0.02: M_c = 12; totals 37.3120110458615 and 10.1813762903474; jack `holds`; η_o = 0.358303260665497 | f02:L177 to L186, L416 to L426 | Assessment answer |
| F02-F21 | P106: μ = 0.08 | φ = 4.57392125990086°; λ* = 42.7130393700496°; η* = 0.852288816588999; edge efficiency 0.4968 | f02:L187 to L190 | Assessment answer |
| F02-F22 | Thread edge: F1 with μ = tan λ = 0.0707355302630646 | φ = λ; thread `edge`, jack `edge`; M_l = 0 (within 1e−9 W d_m/2); M_r = 15.3557070510976; η = 0.497498242379202; `lower` sentence "no torque" | f02:L205 to L213 | Holding boundary |
| F02-F23 | F1 with μ = tan λ − 1e−6 and tan λ + 1e−6 | first: `overhauling`, M_l = −0.000107462318254516; second: `self-locking`, M_l = 0.000107462303127117 | f02:L214 to L230 | Both sides of the edge |
| F02-F24 | Smooth thread: F1 with μ = 0 | φ = 0; `overhauling`; M_r = 7.63943726841098; M_l = −7.63943726841098; η = 1; λ* and η* `unsupported` (`f02.no-best-angle`) | f02:L231 to L240 | Zero friction |
| F02-F25 | W = 1000, d_o = 0.007, p = 0.005, n = 4, μ = 1.0; operations `let-go` and `raise` | λ = 54.7451009133436°, φ = 45°: raise outputs `singular` `f02.cannot-raise`; M_l = −0.386422646177486 valid; `raise` run `singular` | f02:L241 to L248 | Singular raise |
| F02-F26 | As F25 with μ = 0.6 | φ = 30.9637565320735°; λ + φ = 85.7°: valid; M_r = 29.9860409294708; η = 0.106152688490113; M_l = −0.991493251268867 | f02:L249 to L256 | Near the singular boundary |
| F02-F27 | d_o = 0.005, p = 0.0045, n = 4 (W = 1000, μ = 0.1) | λ would be 64.3605986887113° > 60°: `invalid-input`, `f02.lead-angle-too-steep` | f02:L257, L258 | Lead-angle domain |
| F02-F28 | F5 with collar μ_c = 0.12, R_c = 0.00678235247921265 | M_c = 6.51105838004414 = −M_l; jack `edge`; total lower 0; η_o = 0.488502096901504 (< 0.5) | f02:L259 to L271 | Jack holding boundary; 50 % property with the collar |
| F02-F29 | Properties over F1 to F28 and the sweep of f02:L274 | M_r > M_l in every valid case; friction work ≥ 0 at every query; thread efficiency of every holding thread < 0.5 and of every jack on its holding edge < 0.5 (sweep: 0.494742189790299 and 0.499949998213355); η(λ) for μ = 0.15 at 2°, 4°, 8°, 20°, 40°, 50°, 70° as printed, rising to λ* and falling after; the sweep grid is recorded as `sweepGrid` (μ = 0.01 k, k = 1 to 100; λ = 89° × j/400, j = 1 to 399, stopped at λ + φ = 90°) | f02:L272 to L282, L432 | Property tests |
| F02-F30 | F1 `raise`: query ψ = −0.001, 2π, 2π + 0.001; F1 `let-go`: query ψ = 0 | each entry keys the handle angle as `atPsiRad`: −0.001 and 2π + 0.001 `unsupported` `f02.angle-out-of-range`; 2π valid (s = 0.006); let-go `unsupported` `f02.no-handle-motion` | f02:L288, L297; rule (2.8) | Query domain |
| F02-F31 | F1 with p = 0.03 (= d_o) | `invalid-input`, `f02.pitch-too-large` | by rule (2.2) | Cross-field constraint |
| F02-F32 | F1 with, one at a time: W = 0; W = −1; μ = −0.1; collar `given` with μ_c = −0.1 | W: `f02.load-not-positive`; μ, μ_c: `f02.mu-negative` | by rule (2.6) | Single-field signs |
| F02-F33 | F1 with, one at a time: W = 1 000 001; d_o = 0.21; p = 0.0004; n = 5; μ = 1.01; ℓ = 0.04; collar `given` with R_c = 0.0005 | `invalid-input`, `f02.out-of-range` with the field | by rule (2.2) | Single-field domains |
| F02-F34 | F1 with W = NaN; without `pitchM`; with an extra key `mu`; n = 1.5; `collar` `none` with `collarMu` present; `collar` `given` without `collarFrictionRadiusM` | `invalid-input`, `f02.not-valid` | by rule (master S2) | Non-finite, missing, unknown keys; mode schema |
| F02-F35 | F01's `perWeight` (F01 2.7) with slopeRad = λ of F1, muStatic = 0.15, effortAngleRad = −λ; also with the λ of 2 and 3 starts; the inputs also carry `loadN` 8000 and `meanDiameterM` 0.027 for the torques | F_hu/W = 0.223102723682487 = tan(λ + φ) = M_r/108; F_hd/W = −0.0784322774269056 = −M_l/108; no-push state `held` (F02 `self-locking`). 2 starts: `held`; 3 starts: `sliding-down` (`overhauling`) | f02 section 10; F01 fixture F01-F41 and f01:L386, L393 | Consumption contract (5.5-F8); the reference scripts of both topics print the same digits. The fixture test of the draft models (runtime wave 1) checks it against `perWeight` and `solve` |

Coverage of the template's categories: ordinary source-style cases F12 to F21 (new numbers, no source); independently derived nominal F0, F1 to F7; limit and zero F22 (edge), F24 (μ = 0); invalid cross-field F27, F31, F34; invalid single-field F32, F33, F34; singular F25; branch: none exist (2.6); event: none (2.6); infeasible: none in F02 (contact is not lost on a thread under axial load); unsupported F24, F30; boundaries on both sides F22, F23, F25 with F26, F28; symmetry and property F13 (d_m and L only), F29; work and energy F9, F10 and 5.2; upstream consumption F35; grid convergence: not applicable (no numerical method in the model), replaced by the route agreement of 5.2; exact and approximate agreement: not applicable (no short form in F02).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f02_reference.py`, exit 0, output byte-identical on a second run. Every thread state was found by route A (angles) and route B (friction needed against the limit, in the screw's own frame) with the same result. Largest disagreement between routes, per quantity (f02:L299 to L316): thread torque to raise, closed form against force balance 1.4 × 10⁻¹⁵ and against the work over one turn 1.3 × 10⁻¹⁵; thread torque to lower 1.5 × 10⁻¹⁶ (relative to W d_m/2); normal force, force balance against axial balance, 0; thread efficiency, closed form against the work ratio, 1.3 × 10⁻¹⁵; friction work over a turn, closed form against a summed walk round the helix, 6.6 × 10⁻¹⁵; collar torque 1.9 × 10⁻¹⁶; overall efficiency 1.4 × 10⁻¹⁶; best efficiency, closed form against golden-section search, 2.7 × 10⁻¹⁶; efficiency at the holding edge, two closed forms, 1.1 × 10⁻¹⁶; lead angle of the holding edge, φ against bisection on the lowering torque, 2.8 × 10⁻¹⁷ rad; outputs for two inputs with the same d_m and L, 0. The lead angle of best efficiency found by search differs from 45° − φ/2 by 1.8 × 10⁻⁸ rad, limited by the flatness of the maximum: it is not used as a fixture value. Section 8 of f02 output confirms that 52 of 52 cited chapter values print the same digits as this script (f02:L318 to L371). Single-method quantities, as the plan notes (plan 12): the collar torque (its work check is the same formula) and the handle force (a torque divided by a length).

**Executed for revision 0.3** (24 December 2026, the same machine, `py -3.11 -B`): `reference/f02_reference.py`, exit 0, output byte-identical on a second run. Sections 9 and 10 were appended after section 8; lines 1 to 371 are unchanged from revision 0.2, so every earlier citation of this file, of F01's and of the other sibling files still holds. Section 9 prints the intermediate steps and the values of the common slips that the manuscript reads; section 10 prints F02's side of the `perWeight` contract and finds the same digits in F01's committed output (4 of 4 values, f01:L386, L393). The script also gained a route A helper for the whole jack, which prints nothing. `reference/make_fixtures.py` imports the reference module, computes every expected value by route A and looks each one up on its output line; it wrote `draft/fixtures.json` (fixtures F02-F0 to F02-F35), a second run gave a byte-identical file, and the file parses as JSON. The manuscript check (`check_answers.py` of the coordinating session, against f02 output and ch output) found 54 of 54 numeric answer fields and 37 of 37 bold answers; a scan of the other numbers in the learner text above 10 or with decimals found each one in the two outputs except 0.0135 (d_m/2 in metres) and 0.0225 (μ²). These are runs of reference scripts and text checks, not tests of an application.

**Executed for the audit repair** (24 December 2026, the same machine, `py -3.11 -B`): `reference/f02_reference.py` and `reference/make_fixtures.py`, exit 0, each byte-identical on a second run. Section 11 was appended after section 10 (lines 1 to 410 unchanged except the wording of one label on line 163, no number changed; the closing line moved to the end). The fixtures gained per-value `atol` and `rtol`, the P105 collar variant, seven properties, `sweepGrid`, the key `atPsiRad` in F30 and two F35 inputs, and cite lines L106 (F13) and L247 (F25) where they cited a heading; no earlier expected value changed. `check_answers.py` found 55 of 55 numeric answer fields and 37 of 37 bold answers. A separate script recomputed the 55 fields from its own formulas, found each printed value inside its window and none of the 71 numeric slip values inside the window of its correct answer, and reproduced 69 lines of displayed working from the figures on the line. None of this tests an application.

**Property tests** (written in `tests/model.test.ts` in runtime wave 1 and run locally on 24 December 2026; not a qualification): M_r > M_l for every valid case; the thread's state equals F01's no-push state at α = λ; the edge is exactly λ = φ and there M_l = 0; the jack's state equals the thread's without a collar; adding a collar never changes `holds` to `runs-back`; friction work ≥ 0 at every query; η = W L/(2π M_r) equals tan λ / tan(λ + φ); η ≤ η* for every λ, with equality at λ*; a holding thread and a jack on its holding edge have η < 1/2; scaling W scales every torque and force and leaves every angle, state and efficiency unchanged; outputs depend on (d_o, p, n) only through d_m and L.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; every lowering torque in a sentence carries "turn it down" or "hold it back"; no sentence calls a jack safe or unsafe (FE3); the collar is never mentioned when `collar` is `none`.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 counts, weight arrow without a number); A001 with two numbers of starts and its observation; A002 raise, lower and Play to 360°; A003 let go with 1, 2 and 3 starts, and with the collar in More; keyboard-only route; mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

**Executed for runtime wave 2 stage A** (24 December 2026, the same machine, `py -3.11 -B`): `reference/f02_reference.py` and `reference/make_fixtures.py`, each byte-identical on a second run. Section 12 was appended (lines 1 to 432 unchanged; the closing line moved to the end). The `fixtures` array of `draft/fixtures.json` is unchanged; a `lesson` block was added beside it.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2 | A001 | P001; P004 | P101, P102 | F0, F1, F3, F5, F8, F12, F13, F16, F17, F27, F31 |
| LO2 | C3, C4, C6 | A002 | P001, P002; P004, P005, P007 | P103, P104 | F0 to F6, F9, F10, F12, F13, F15, F18, F19, F24 to F26, F29 |
| LO3 | C5, C6, C7 | A003 | P001, P002, P003; P005, P006, P007 | P105, P106 | F1 to F7, F11, F13 to F15, F20 to F24, F28, F29 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference script, and the upstream drafts F01 and M01. None of them is edited here; each is for its owner's next draft or for faculty.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1, W2, P1, P2; master L4 reserves `<topicId>-Pnnn` for problems, so "F02-P1" and "F02-P001" could be read as one ID | plan 6.2 heading 8; master L4 | F02-P001 to F02-P007 and F02-P101 to F02-P106, with a mapping (3.4) |
| 5.5-F2 | The chapter output prints two or three decimals, too few for a 1e−9 relative fixture tolerance | plan appendix B | `reference/f02_reference.py` prints full precision and checks 52 cited chapter values at their printed digits (f02:L318 to L371) |
| 5.5-F3 | Master L2 asks for one worked and one practice case per distinct method. The plan's best-lead-angle method (heading 5, "greatest ... at λ = 45° − φ/2") has no case; the collar holding an overhauling thread is in the preset table only, with no worked or practice case; mean diameter from outside diameter is practised (P1) but not worked | plan 6.2 headings 5, 6, 8 | Added worked P003 and practice P006 (best efficiency), P002 (c) worked and P007 practice (collar holds an overhauling thread); P001 works the mean diameter |
| 5.5-F4 | "At the edge of holding (λ = φ) it is (1 − μ²)/2, always under 50 %": the edge efficiency is the most a holding thread can reach only while φ ≤ 30° (μ ≤ 0.577); beyond that the best holding thread is at λ* = 45° − φ/2 < φ and below one third. The conclusion "under 50 %" holds for every μ > 0. The plan states it "without the collar" (FF-13); with a collar, a jack that holds is also under 50 % (convexity of tan; sweep f02:L274) | plan 6.2 heading 5; FF-13 | Both statements derived and tested (2.4; F28, F29); for FF-13 |
| 5.5-F5 | The preset table gives the three-start overall efficiency as 38.4 %; the value is 0.3845069, which FM4 rounds to 38.5 % (ch:L57 prints 38.45 %) | plan 6.2 heading 6, table row 3 | This file uses 38.5 % (P002) |
| 5.5-F6 | "The screw holds its load when φ is at least λ" puts the edge (λ = φ, lowering torque zero, load about to run down) inside "holds"; FR3 names an on-the-point state separately. The collar statement ("this jack as a whole still stays put") assumes the collar slips together with the thread when the screw unwinds (the cup does not turn) and one μ at rest and turning; neither is stated | plan 6.2 headings 5, 6; FR3 | Three named thread states and three jack states with their boundary (2.4, 2.6); both assumptions stated (2.1); fixtures F22, F23, F28 |
| 5.5-F7 | The raising formula needs λ + φ < 90° and the plan gives no domain for the inputs, no lead-angle limit and no state for a thread that cannot raise | plan 6.2 heading 5; FM3 | `singular` `f02.cannot-raise` from F01's singular push (2.6); domains in 2.2; fixtures F25, F26, F27 |
| 5.5-F8 | **Against F01 (draft 0.2), for its owner (resolved by F01 revision 0.3):** F01 2.7 lists F02 as a consumer of items 2 (friction angle) and 4 (efforts), but F02 also needs item 3 (the no-push state on a ramp) for its holding states. F01's model takes a mass (0.1 to 1000 kg) and g, not a load in newtons: F02's preset is 8000 N (815.5 kg at g 9.81) and P004 is 25 kN, beyond F01's mass range. F01's slope domain ends at 60°, which bounds F02's lead angle. F01 has separate μs and μk; F02 has one μ | F01 2.2, 2.7; plan FM1, 7.4 | **Resolved:** F01 0.3 lists F02 for items 2, 3 and 4 and offers `perWeight` (F01 2.7, 5.5-F19, F01-F41), which uses μs only and needs no mass. F02 adopts it (2.4, 2.7, WD-2); F35 is now data. Kept: λ ≤ 60° (2.2, WD-3) |
| 5.5-F9 | **Against M01, for its owner:** M01's helical pair fixes the lead at L = 0.012 m/rev ("illustrative constant lead"), so its model cannot give the travel for another lead; the multi-start rule (lead = starts × pitch) is in M01's lesson text but not in M01's SSOT. F02's LO1 therefore partly repeats M01's lesson | M01 SSOT, model paragraph; M01 `lesson.ts` "Screw lead"; plan FM1 | WD-1 (section 7): F02 computes L = n p and s = L ψ/(2π) until M01 offers the relation with the lead as an input; LO1 keeps lead as a recap and adds the mean diameter and lead angle, which are F02's own |
| 5.5-F10 | The mean diameter d_m = d_o − p/2 is used for the preset (27 mm) and P1 (46 mm) but not stated as a rule; P2 gives the mean diameter and the lead with no pitch or starts, so its model input is not determined (any pitch and starts with p n = 20 mm and d_o − p/2 = 40 mm give the same answers) | plan 6.2 headings 5, 6, 8 | Rule stated (2.4, `[Memory]`); P005's fixture uses two such inputs and checks that they agree (F13) |
| 5.5-F11 | A003 "let go of the handle" shows an overhauling load "no longer holds": how the load then runs down needs inertia, which no part of the plan models; an animated descent would be a motion the model does not produce | plan 6.2 heading 7 | The let-go states say only stay or run down; no descent animation; let-go runs have no query (2.6, 2.8) |
| 5.5-F12 | A002's More shows "the force arrows on the ramp for both directions" and the plan's table gives the handle force: two force scales in one activity would break FA1 (ramp forces of kilonewtons, handle forces of tens of newtons). Only one preset jack exists, so P004 to P007 cannot open in the Experiment | plan 6.2 heading 7; FA1; FA4 | Handle force as a number only (3.3); P001 and P002 (c) have lab links, the others none (3.4) |
| 5.5-F13 | The A001 observation "a ramp 6 mm high and 84.8 mm long" calls the base "long"; along the slope the ramp is 85.0 mm (ch:L37) | plan 6.2 heading 7 | Reworded: "rises 6 mm over a run of 84.8 mm" (3.3) |
| 5.5-F14 | The starter writes the torque T; the plan writes M (FL1, O-02) | starter section 2; plan FL1 | M used; for FF-2 |
| 5.5-F15 | No model domain, no Experiment steps and no marking tolerance (FF-15 open) are given | plan 6.2 headings 5, 7, 9; FF-15 | Proposed in 2.2, 2.3, 3.3 and 3.6 as `[New]` |
| 5.5-F16 | The catalogue task "Determine whether load back-drives ideal screw": a frictionless screw always back-drives; the plan rewords it (O-06) | `TOPICS.md` row F02; plan O-06 | Driving question as in 1.3; catalogue not edited |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F17 | The wrong method tan φ + tan λ for tan(φ + λ) (and the difference form for lowering) fell inside a 1 % torque window in P103, P104 and P004 (revision 0.3 noted only P103 and left it unused) | — | **Changed by the audit repair:** the fields concerned have tighter limits (3.6), so the wrong method is rejected and has its own feedback; for FF-15 |
| 5.5-F18 | Master L1 asks the Introduction for an estimated effort; none exists | — | No duration shown (1.1, 3.1); for the owner |
| 5.5-F19 | One μ for starting and turning: a thread that just holds when still (static μ) may run back once moving if the sliding μ is lower; the model cannot show this | — | Stated as a limitation (2.1, 3.7); for faculty (FF-1) |
| 5.5-F20 | The playback rate (one turn in 4 s) and the force scale (8 kN at 40 % of the drawn base) are unmeasured proposals | — | Kept as `[New]` |

Findings of other specifications that ask something of this topic, and errors corrected in revision 0.3:

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F21 | F03 5.5-F6: FP2 asks for the assumption's name beside every friction torque of a ring, and F02's collar torque names none; F03 offers two remedies, naming the assumption or stating that R_c is a given friction radius under either | F03 5.5-F6, its P007; plan FP2; FD-6 | **Adopted, the second remedy:** R_c is stated as given, neither assumption is made here, and μ_c W R_c holds under either (2.1, 2.4, 3.2 C6, the manuscript's F02-C6 with the pointer to F03). **Not adopted:** printing "uniform wear" beside the preset's torque. F02 has no ring radii, so the name would claim a calculation it does not make and would add the F03 edge that FD-6 excludes |
| 5.5-F22 | The plan's shared friction-state badge lists F02 as a consumer, with the words held, about to slip, sliding and contact lost | plan 5 ("Friction-state badge"), FR3 | The same three-state badge with F02's words, Holds its load, On the edge, Runs down (2.6); no contact-lost state on a thread under axial load. For the shared part's review (section 6) |
| 5.5-F23 | Errors of revision 0.2: (a) 2.4 said the screw's turning pushes the nut's thread, while 2.1 fixes the nut; (b) 2.2 gave F02 its own angle tolerance for the thread's edge and singular raise, while 2.6 used F01's band; (c) the collar-holds sentence said the thread alone "would let the load run down", not true of a thread on the edge; (d) section 4 asked for the efficiency curve from `query`, whose coordinate is the handle angle | 2.1, 2.2, 2.4, 2.6, 4 | Corrected: 2.4, 2.2, 2.6 with 3.3, and 2.7 with 4 (`threadEfficiencyAt`) |
| 5.5-F24 | Error of revision 0.2: the P103 slip value 43.13 N·m, described as the outside diameter used for d_m, uses 39 mm for the radius but 36 mm for the lead angle. A learner who uses 39 mm throughout gets 42.15 N·m | 3.5; f02:L163 and section 9 | Both values named in the slip feedback (3.5); likewise 17.88 and 18.84 N·m for lowering |
| 5.5-F25 | FM4 rounds energy to the whole joule; with it the preset turn reads 151 J in, 48 J to the load and 103 J to friction, and 48/151 gives 31.8 % against 31.7 % | plan FM4 | Work shown to 0.1 J (2.5, 3.6), a departure from the plan's proposal; for the owner |
| 5.5-F26 | Audit repair of 24 December 2026 (an independent audit of F01 to F03): two marking faults (P105 lowering torque rejected a value reached from the item's own feedback angles; wrong tan-sum methods accepted), identifiers and authoring tags in learner text, displayed working that did not reproduce from its figures, worked cases without figure or lab link, feedback that gave away answers, and labels that gave away the lowering sense | 3.2 to 3.7, 5.1; manuscript | Repaired as recorded in the change log. Not done: no effort estimate is added (5.5-F18, owner's decision) |

Findings of runtime wave 1 (24 December 2026), from writing `model.ts` and its tests. No fixture, reference script or earlier expected value changed.

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F27 | Section 4 draws the normal and friction forces on the unwrapped ramp "from the run's outputs only", and fixture F1 expects them and the level push when lowering as properties, but 2.5 listed none of them | — | Added to 2.5: `threadNormalRaiseN`, `threadFrictionRaiseN`, `threadForceLowerN`, `threadNormalLowerN`, `threadFrictionLowerN`. The normal forces are F01's (`perWeight`, effort angle −λ); the friction size is μ N at the point of slipping. **Still open** for wave 2 and F01's owner: A003 has no push, and neither `perWeight` nor this model gives N and the friction on a ramp with no push |
| 5.5-F28 | 2.6 gave no order between the invalid codes and no code for a whole number of starts outside 1 to 4 | — | Order stated above the invalid-input table of 2.6. `f02.not-valid` covers a missing, non-finite or unknown key, a `collar` or `operation` outside its values, `starts` not whole, and a collar key present with `collar` `none`; its fields name every such key |
| 5.5-F29 | No code for a snapshot the model does not take, or for a query angle that is not finite; silent on rounding at the end of the turn and on the query of a run that failed | — | 2.6 and 2.8: `f02.unsupported-snapshot`, `f02.not-valid`, one rounding step at 2π. A query of a run that is not `valid` (including a `singular` raise run) returns the run's status and diagnostics; a let-go run is refused before the angle is looked at |
| 5.5-F30 | Choices at the boundaries | — | A thread in the state `edge` reports M_l and the lowering push as exactly 0; a jack total inside its band is exactly 0 (so "no torque" can be tested as equal to 0, with or without a collar); a friction work no larger than 1 × 10⁻¹² of the work in plus the work on the load is exactly 0. `threadEfficiencyAt` takes 0 ≤ λ < 90°, past the 60° of `solve`, because fixture F29 asks for 70°; it returns a Numeric, gives 1 for μ = 0, uses F01's angle tolerance, and refuses other arguments as `invalid-input` |
| 5.5-F31 | What wave 2 needs to know of the result's shape | — | Quantities with a domain are Numeric with `code` (`threadForceRaiseN`, `threadNormalRaiseN`, `threadFrictionRaiseN`, `threadTorqueRaiseNm`, `threadEfficiency`, `totalTorqueRaiseNm`, `overallEfficiency`, `handleForceRaiseN`, `appliedTorqueNm`, `bestLeadAngleRad`, `bestEfficiency`); the others are numbers; the four collar quantities are omitted without a collar; a `singular` raise run keeps all its data. A query gives `psiRad`, `loadTravelM`, `workInJ`, `workOnLoadJ`, `frictionWorkJ` and, with a collar, `collarWorkJ`. `solve` takes the snapshot of 2.7 and `solveScrew` the parameters alone. M01's model still exports only its constant lead, so WD-1 stands and nothing is imported from M01 |
| 5.5-F32 | The manifest shape requires `estimatedMinutes`, and the specification gives none (1.1, 5.5-F18) | — | `topic.ts` holds 1 as a placeholder that is not an estimate and must not be shown (superseded by 5.5-F33) |
| 5.5-F33 | The manifest needs a positive whole number of minutes and master L1 asks the Introduction for an estimated effort; a placeholder of 1 would be printed as a figure | master L1, U2; 1.1 | **Coordinator's decision, 24 December 2026, provisional and for the owner:** `estimatedMinutes` is 45, the planning figure F07 and F08 use, unmeasured and marked `[New]`. It reverses, provisionally, the earlier "no estimate" position of this section and of the change log; master U2's "do not invent duration" concerns the approved duration of the title bar |

Findings of runtime wave 2 stage A (24 December 2026), from writing `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. No model equation, fixture or earlier expected value changed, and no number of the manuscript needed correction.

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F34 | The lesson screens show intermediate steps and values of wrong methods that no fixture entry holds | Section 12 appended to `reference/f02_reference.py` (from the equations of 2.4, not from `model.ts`); `make_fixtures.py` writes its 78 values to a new `lesson` block of `draft/fixtures.json`. `tests/content.test.ts` compares every number of the problem and lesson text with the fixtures, that block, the given data or arithmetic it works itself |
| 5.5-F35 | Presentation points this file leaves open | **Provisional, for the owner:** one way of reading, with no Intuition and Engineering switch (as G01); the figure geometry and stage sizes of `view.ts`; the handle and the beam are not drawn to scale; the "Find" lines of the manuscript's problems are carried by the prompt and the box labels; the sentence of 3.3 for one start is used only until a thread with more starts has been unwrapped |
| 5.5-F36 | The ramp of A003 has no push, and no model gives the normal force and friction there (5.5-F27) | `rampScene` draws the weight only after Let go. **Open** for F01's owner and the owner |
| 5.5-F37 | Limits of the shared screens (`src/shared`) that the drawing stage will meet | `SolvePage` shows one practice problem beside each worked problem, so the fourth (F02-P007) would not show; a question shows no hint button; `LessonData` has no glossary, outcomes or next and back links (`glossary` and `neighbours` are exported from `lesson.ts`, the outcomes are paragraphs of the Overview). **Open**, shared change or topic-local page |
| 5.5-F38 | 3.6 asks for a slip to be matched with the box's limits taken on the slip value, and for the nearest slip; the shared marking takes one absolute limit for the box, computed on the answer, and the first slip that fits | Accepted for the draft: no two slips of a box lie within twice its limit, so the first is the nearest (tested). A typed fraction for an efficiency is matched within the same limit. For the shared part's owner |

Findings of runtime wave 2 stage B (28 December 2026), from building the six screens and their tests. No model equation, fixture or expected value of a result changed.

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F39 | The shared Overview lists the outcomes from the manifest and prints the note under the guess directly below the question, so the manuscript's outcome paragraphs repeated the list and its guess note answered the guess | **Provisional presentation decision, for the owner:** `lesson.ts` leaves out "By the end of this topic you can" and its three paragraphs (the "About 45 minutes" sentence stays), and the note reads "Write your guess down. The experiment will show you." The answer is shown in Experiment activity 2 (the sentence after a lowering turn) and in the lowering idea of Concepts (quick check and example). The first Overview paragraph of the manuscript still asks why the load does not come back down, which hints at the answer; it is left as written |
| 5.5-F40 | Presentation points of the lab that section 3.3 and section 4 leave open | **Provisional, for the owner:** the handle is a slider from −360° to 360° (right raises, left lowers) beside a drag point on the jack; playback is one turn in 4 s, marked "Not to time"; the force figures of Concepts draw the slope at 18°, and say so; the worked-example sketches are not to scale; the efficiency graph uses the shared plot; after Let go the ramp shows the weight and the friction angle only (5.5-F36); the save and export of 4.1 is not built, as no screen of this stage provides it |
| 5.5-F41 | The limits of 5.5-F37 | Met inside this topic, `src/shared` unchanged: the fourth practice problem stands in its own block with a note that it has no worked example; the two hints are two panels the learner opens; the word list and the next and back links follow the Recap |
| 5.5-F42 | Corrections to the view that the screens showed to be needed | `view.ts`: the handle now turns the other way when lowering; the text of the drawing no longer gives the result before Unwrap or Let go; More names the collar only while it is added (5.2), and its work over a turn then includes the collar's work; the push arrow ends at the face of the block; new `travelLine` and `screwScene`. Tested in `tests/rig.test.tsx` |
| 5.5-F43 | The tested run contract differed from 2.2 and 2.7: a run records `{ modelF01: '0.1.0' }`, which the model's own `solve` refused, and a query outside one turn is refused with another status by the adapter | **Working decision of the audit repair, 28 December 2026, not an owner approval:** the run keeps the record of the upstream version and `solve` requires exactly that key and version; the adapter is unchanged. Both query layers are stated in 2.6, as F01 does. Tested in `tests/model.test.ts` and `tests/run.test.ts`. No fixture or reference script assumes a solver configuration |
| 5.5-F44 | Unicode has no subscript c, and the shared reading pages and problem cards print plain strings | **A limit of the shared pages, for the owner's list.** dₒ, dₘ, Mᵣ, Mₗ, Fₜ and ηₒ use Unicode subscripts; d_c, μ_c, R_c and M_c keep the underscore, the same in every sentence of the topic. The collar drawing sets a true subscript c |
| 5.5-F45 | Some displayed working lines and slip values are arithmetic in a text file and not model output | **Recorded, provisional.** In `content.ts`: W dₘ/2, the two wrong tangent forms, the mean radius used for half the outside diameter, half pitches, squares of μ, half the friction angle, lengths in metres, the number of starts of Question 2 (travel, turns and pitch) and the verdict of Question 6 (55 % against the model's edge efficiency). In `lesson.ts`: W dₘ/2 = 108 N·m and the half pitch. `tests/content.test.ts` compares each number with `draft/fixtures.json` or with arithmetic on it. Every other marked answer is a model output or is read off one |
| 5.5-F46 | No screen uses the run adapter of `run.ts`; `view.ts` (`sampleOf`) calls the model's `query` with an object built by hand and cast to `Run` | **Recorded:** the adapter is for the save and export of 4.1, which is not built (5.5-F40). The screens show only model results; no run identity or snapshot is made from that object |
| 5.5-F47 | The screens differ from `draft/content.md` in places | **Provisional:** the skills are a sentence of the Overview; "Draft content, faculty review pending." is on screen and not in the manuscript; a misconception is a line of the body of its idea, not a block of its own; the "What to do" lists of the activities are not shown, the screen having the instruction, the state sentence and the observation |
| 5.5-F48 | Choices of the audit repair of 28 December 2026 | **Provisional.** A reply to a wrong answer ends before any marked answer of its problem. The remark "It is close to the edge." is shown for a thread without collar that holds with less than 1° between its slope and the friction angle, a display choice of `view.ts`. The handle's range in `view.ts` is −360° to 360°, as on screen. The Solved page keeps its order and no longer says that the practice problem beside a worked example uses its method: it points to the list of methods. The efficiency graph of Concepts has its points in a closed table under it |
| 5.5-F49 | The guesses stood below the controls, and More printed what answers them before any guess or action: the lead with three starts, the torques to raise and lower with the work and the push, and in activity 3 the graph, its points and the table of states, also when a worked problem opens More | 3.3, 4 | **Corrected:** each guess, still optional, stands above the drawing. Those rows appear after a guess, or once the thread has been unwrapped with three starts or two numbers of starts (activity 1), the load raised and lowered (2), or the handle let go with three starts (3). The rule, the angles, the values kept the same and the sampled efficiencies stay open |

Findings of runtime wave 3 (29 December 2026), from comparing section 3 with the screens. No model equation, fixture, reference script or marked answer changed.

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F50 | No activity showed that it had been explored (3.3, task contract; the one progress indication of the Chapter 1 rule X6, adopted with FD-2) | **Built, provisional wording:** the button of an activity carries a tick, read aloud as "(explored)", once what was tried shows its finding (A001 two numbers of starts unwrapped; A002 one raise and one lower; A003 one holding and one running-down thread let go). A guess alone does not set it. It stays while the Experiment is open, through Reset this and a change of activity; nothing is saved and there is no score |
| 5.5-F51 | 3.3 asks for a torque to have a curved arrow that shows its sense in words; the jack had none | **Built, provisional wording and place:** in activity 2, once the handle has chosen a way, a curved arrow runs round the front of the screw just above the nut, the way the end of the handle goes, with "torque to raise" or "torque to lower"; the text of the drawing says so too. The drawing shows a right-hand thread, the usual hand, in a fixed nut (the model itself has no hand): raising turns the screw anticlockwise seen from above, so the arrow runs from left to right across the front, and lowering turns it clockwise. Before the audit of wave 3 the handle turned the opposite way. It takes the sense from the model's torque and is drawn only while the torque acts the way the handle turns, which every case of activity 2 does. The size stays in the sentence. Nothing turns it on in activities 1 and 3, which have no torque on the screw |
| 5.5-F52 | What section 3 names and the screens still do not have | **Left.** 3.1, the options of the Overview guess: the shared Overview prints a guess as text, with no control. 3.3 A001, the unrolled turn "drawn to the screw's scale": it is drawn to its true shape on a scale of its own, because at the jack's scale (6 stage units to 1 mm) its 84.8 mm run is wider than the jack's whole stage. 3.5, one question at a time (shared page). 3.7, the link to the next topic and the printable sheet. 4 and 4.1, saving, export, print and import (5.5-F40). The normal force and friction after Let go (5.5-F36) need a model that gives them |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (F02 follows F01): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2, importing F01's and M01's functions once they exist, 2.7), `Lab.tsx`, original assets F02-FIG1 to F02-FIG9 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): force arrows, the friction-state badge, the free-body view (for the unwrapped ramp). None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Runtime wave 1 (24 December 2026) added, as a draft and preview-only, `model.ts`, `tests/model.test.ts` (which reads `draft/fixtures.json` in place, so no `tests/reference.json` is cut), the manifest `topic.ts` (status draft) and a `Lab.tsx` that renders nothing; the topic is in no build, and runtime wave 1 wrote no lesson, view, content or browser test. Runtime wave 2 stage A (24 December 2026) added `run.ts`, `view.ts`, `content.ts` and `lesson.ts` as drafts with `tests/run.test.ts`, `tests/view.test.ts`, `tests/content.test.ts` and `tests/reference.ts`, preview-only. Runtime wave 2 stage B (28 December 2026) added the screens (`Lab.tsx`, `TryScrew.tsx`, `Rig.tsx`, `Figures.tsx`, `lab.css`) with `tests/rig.test.tsx` and two Chromium browser specs; the drawings are components of the topic, not files in `assets/`; the topic is in no committed build. Runtime wave 3 (29 December 2026) added the explored mark on the activity buttons and the curved torque arrow of activity 2 (5.5-F50, F51), preview-only; what is left is in 5.5-F52. The Phase B drafts exist: `draft/content.md` (the lesson manuscript, content version 0.1-draft; blocks in the map of section 3) and `draft/fixtures.json` (pure data, generated by `reference/make_fixtures.py`). AGENTS.md item 4 (one topic vertical slice at a time) is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation. The upstream F01 draft is unreviewed too |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1 to FF-5, FF-9, FF-12, FF-13, FF-15; every `[Memory]` statement (FF-3) |
| Upstream edges | BLOCKED | F01 and M01 edges not approved; the consumption gaps 5.5-F8 and 5.5-F9 are open with their owners |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content, lesson and screens and their tests exist and pass locally (runtime wave 3, 29 December 2026: 188 of 188 topic tests pass); no independent review of them; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Run locally only, in Chromium, on a preview build that listed the topic for the run: 13 topic specs, 6 accessibility sweeps and the identifier sweep of this topic passed (29 December 2026). No other browser, no assistive technology, no person's review |
| Performance/security/export | BLOCKED | Not executed: nothing built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |
| Phase B drafts (manuscript and fixture data) | BLOCKED (drafted, not accepted) | Drafted 24 December 2026 (revision 0.3) on the owner's instruction below; checks of 5.2; not reviewed; the wording and every `[Memory]` statement need faculty review |

**Phase B authority.** On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED.

Record of this revision: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f02`, cut from `claude/content-f01-64102f` at `26b248a` (the F01 draft; no F01 file is changed on this branch), master revision 0.11. Revision 0.3 is written on branch `claude/phase-b-friction`, on top of the F01 Phase B commits (`7dc749b`); only files of this topic are changed by it. No reviewer, lock, CI run, artifact or URL exists for topic F02.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown to learners | Change the path in the header, 1.4, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; one preset jack (3.4 lab links) | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default), add an Explore panel to 4, and give P004 to P007 lab links |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1, FS3 to FS5, FL1 symbols (W, M, F, μ, φ, λ, η; M for torque), FL2 plain words ("holds its load", "the load runs down by itself"), FR1 to FR5, FA1 to FA4, FM4 rounding | 2.1, 2.4, 2.5, 2.6, every answer of 3.4 and 3.5 | Change the symbols and words in 2 to 3; re-sign M_l if the lowering sign is changed, and re-run the script |
| FD-6 Collar radius | The collar's friction radius is a given input, with one sentence pointing to F03; no edge from F03 to F02 (O-05) | 2.1, 2.2 (`collarFrictionRadiusM`), 2.4 (4), C6, 3.7 | If F03 comes first: replace the input by F03's friction radius from the collar's sizes, add an F03 edge, and add the uniform-pressure and uniform-wear names (FP2) to every collar torque |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on; this branch is cut from the F01 branch (`claude/content-f01-64102f` at `26b248a`), which is cut from `integration/wave1-2026-12-22` | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the plan recommends writing the chapter SSOT (FW-1) before the topic SSOTs; the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-13 Records outside the topic | Status entries about this family say "topic F02" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-5, FD-7, FD-8, FD-11 and FD-12 are not used by F02 (F02 uses no g).

Working decisions of this file where the plan has no recommendation (each needs the owner, and the upstream owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | Until M01 offers the screw relation with the lead as an input, F02's model computes L = n p and s = L ψ/(2π) itself, labelled as M01's relation (5.5-F9) | 2.4 "Lead", 2.5 `leadM`, the query | Replace by M01's function; nothing else changes |
| WD-2 | F02 consumes F01's horizontal efforts and no-push state through F01's candidate entry `perWeight` (F01 0.3), with μs = μ and no μk (the entry uses μs only) | 2.4, 2.6 (iii), 2.7, F35 | If F01 drops the entry for a weight input to `solve`, F02 passes W in newtons; if F01 keeps mass input only, F02 converts W to a mass with F01's g (the 1000 kg cap would exclude P004) or the owner moves the equations' ownership |
| WD-3 | Lead angle limited to 60° to stay inside F01's slope domain | 2.2, F27 | Widen with F01's domain |
| WD-4 | An optional, unmarked guess on the Overview (the lesson's data shape has one; revision 0.2 designed none) | 3.1, `F02-intro.guess` | Delete the block |
| WD-5 | The prediction prompts of 3.2 become the quick checks of the concept blocks, with options and replies | 3.2, `F02-C1` to `F02-C7` | Keep the prompts unmarked without options and add separate quick checks |
| WD-6 | The collar radius stays a given number; neither pressure assumption is named beside its torque (5.5-F21) | 2.1, 2.4, 3.2 C6, manuscript | Reverse FD-6: take R_c from F03's function with the two radii and an assumption's name |
| WD-7 | `draft/fixtures.json` follows F01's shape (first case in the normal fields, others under `variants`; `sweep` and `properties` alongside); a non-finite input is the string "NaN" | `draft/fixtures.json`, `reference/make_fixtures.py` | Change the generator; the data are regenerated, never edited by hand |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), the angle tolerance and the jack's torque band (2.6), the operation input and the let-go state without motion (2.6, 2.8), marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new cases P003, P006, P007 and the parts added to P001 and P002, the playback rate and the force scale (5.5-F20).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.2, with F01's draft revision 0.2 as the upstream pattern and source of the ramp relations, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("square-thread statics and optional collar term", prerequisites M01 and F01, 2d-only, overhauling, thread type and collar assumptions, no strength certification), its core equations (now consumed from F01 for the ramp part) and its hand-check as fixture F02-F0, executed and correct. New: three objectives with mapping; signed derivation that takes the ramp from F01; named thread and jack holding states with their boundary; input, output and state tables with ranges and sentences; ownership and consumption statement with the two upstream gaps; sampling policy; six-section design; three activities with task contracts; seven worked and practice cases (three new) with stepwise solutions; six assessment items with answer rules, tolerances, hints and feedback; export contract; 36 fixtures; findings; working decisions. Added `reference/f02_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open. **Revision 0.3 (24 December 2026):** Phase B of `docs/PARALLEL_AUTHORING.md` on the owner's instruction of that day (section 6). Reconciled with the sibling specifications: F01 revision 0.3's `perWeight` entry adopted (2.1, 2.4, 2.7, F35, WD-2; 5.5-F8 resolved); F03's finding on the collar torque's assumption adopted by stating R_c as given under neither named assumption (5.5-F21); the M01 lead gap stays open (5.5-F9). Corrected the four errors of 5.5-F23 and the P103 slip of 5.5-F24. Added a block map (3), an Overview guess (3.1), a tolerance for work (3.6), findings 5.5-F21 to 5.5-F25, working decisions WD-4 to WD-7, sections 9 and 10 of `reference/f02_reference.py` and its output (lines 1 to 371 unchanged), `reference/make_fixtures.py`, `draft/content.md` and `draft/fixtures.json`. Status still draft; T0 and every gate BLOCKED.

**Revision 0.3, audit repair, 24 December 2026:** after an independent audit. Manuscript: identifiers, objective tags, authoring tags and status wording moved out of learner text; descriptive headings and figure numbers; figure briefs kept in comments; tan⁻¹ in place of atan; displayed working restated so that it reproduces from its figures; worked problems given figures (F02-FIG7 to FIG9), text alternatives and lab links; the answer rule stated in Solved problems and Assessment; lowering torques and pushes entered as a size with a separate direction; a second part with a collar in Question 5; tighter limits where a wrong method passed and new slip feedback (3.6); feedback no longer quotes answers; core diameter, λ*, η*, η_o, F_t, N and square thread defined; a glossary. Specification: the F03 revision cited (header); 1.3 and 3.1 reworded from a car jack to the jack under a beam; 2.4 jack-edge condition; 3.2, 3.4, 3.5, 3.6, 3.7 and 5.1 brought in line; findings 5.5-F17 revised and 5.5-F26 added. Reference: section 11 appended and one label reworded; fixtures regenerated with per-value tolerances (5.2). No model equation, domain or earlier expected value changed. Status still draft; T0 and every gate BLOCKED.

**Revision 0.3, runtime wave 1, 24 December 2026:** `model.ts` and fixture tests as a draft, preview-only; no approval. Findings 5.5-F27 to 5.5-F32; 2.5 to 2.8, 5.1, 5.2 and section 6 corrected accordingly; no fixture, reference script or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Planning figure, 24 December 2026 (revision unchanged):** `estimatedMinutes` 45 replaces the placeholder 1 (1.1, 5.5-F33). Still draft; no approval; every gate as before.

**Revision 0.3, runtime wave 2 stage A, 24 December 2026:** run, view, content and lesson drafts, preview-only; no approval. Findings 5.5-F34 to 5.5-F38; section 12 of the reference output and the `lesson` block of the fixtures added; 5.2 and section 6 brought up to date. Status still draft; T0 and every gate BLOCKED.

**Close-out, 24 December 2026 (revision unchanged):** 3.1 now shows the 45-minute planning figure, as 1.1 does.

**Revision 0.3, runtime wave 2 stage B, 28 December 2026:** the six screens built as a preview-only draft; no approval. Findings 5.5-F39 to 5.5-F42; section 6 brought up to date. Status still draft; T0 and every gate BLOCKED.

**Revision 0.3, addition of 28 December 2026:** the Overview opens with "What happens to the load next?" in place of "Why does the load not come back down?", which half answered the guess below it (provisional presentation decision, as 5.5-F39; `draft/content.md` unchanged).

**Addition of 28 December 2026 (revision unchanged):** the Overview paragraph that repeated the study time is removed. The shared page's line, which remains, does not say that the figure is an estimate (for the owner).

**Revision 0.3, audit repair of the screens and model, 28 December 2026** (no approval): the model's snapshot check takes the upstream record a run writes (5.5-F43); two outputs added, the lead on the holding edge and the state at the best lead angle, so that no marked answer is worked out in the text file (2.5); replies end before the marked answer; true subscripts where Unicode has them; cards called by their headings; instruction of activity 2 names Reset this; one table added under the efficiency graph of Concepts. Findings 5.5-F43 to 5.5-F48. No fixture, reference script, model version or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Addition of 28 December 2026 (revision unchanged):** the assessment note no longer says "one at a time": the shared page lists all the questions, and the one-question-at-a-time navigator of section 3 is not built (provisional, for the owner).

**Guess pass, 28 December 2026** (revision unchanged; draft): in the Experiment each guess stands above the drawing, and what under More answers it waits for the guess or the action (5.5-F49).

**Runtime wave 3, 29 December 2026 (revision unchanged; draft):** the explored mark on the activity buttons (5.5-F50) and the curved torque arrow of Experiment activity 2 (5.5-F51); 5.5-F52 records what is left. No change to the model, a fixture, the reference scripts or a marked answer. No approval; status still draft; T0 and every gate BLOCKED.

**Firefox follow-up, 29 December 2026** (revision unchanged; draft): Firefox sets the drawings' words wider than Chromium. In the figure of one turn laid flat and the figure of one, two and three starts the labels were moved apart and in from the edges, and "runs down" beside the jack now stands on two lines, clear of the thread. Also fixed: the jack drew its "runs down" arrow for three starts before Let go, in activities 1 and 3, which answered the guess of activity 3; it is now drawn only after Let go. Pressing the handle no longer starts a text selection, so that a second drag stays a drag in Safari. No change to the model, a fixture, the manuscript or a marked answer. No approval; status still draft; T0 and every gate BLOCKED.

**Pointer positions, 29 December 2026 (revision unchanged; draft).** A pointer on the draggable drawing is now read from the content box of the drawing, inside its CSS border; before, it was off by up to the border's width. No value or model changed.

**Audit of wave 3, 29 December 2026 (revision unchanged; draft):** the handle and the torque arrow of the jack now turn the way the drawn right-hand thread needs (5.5-F51); a browser spec drags the handle twice running. No change to the model, a fixture, the reference scripts or a marked answer.
