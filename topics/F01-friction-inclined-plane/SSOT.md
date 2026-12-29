# F01 — Friction and inclined plane

Revision 0.3 | 24 December 2026 | Status: **draft (the Phase A topic specification of `docs/PARALLEL_AUTHORING.md`, written to the topic template from the chapter plan draft 1.0, reconciled with the sibling specifications, with the Phase B drafts `draft/content.md` and `draft/fixtures.json`; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for F01. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FR, FP, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f01_reference.py` (output cited as **f01:L*n***, line *n* of `reference/f01_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F01 Friction and inclined plane; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisite | M01 (as in the starter). It is a **learning** prerequisite: F01 uses the idea of a sliding pair, a body that may move along a guide but not into it (M01's prismatic pair). F01 imports **no** M01 model API |
| Required prior skills (not edges) | Weight W = m g; resolving a force into two parts at right angles; sine, cosine, tangent and their inverses in degrees; Newton's second law along a line; v² = 2 a s from rest |
| Model ownership | F01 owns model `f01-block-on-plane` (section 2.7). It consumes no other topic's model. Candidate consumers (2.7): F02 by a model edge (the efforts and the no-push state per unit weight); F03, F04, F06 and F07 by concept edges (the friction law, applied by each with one μ); D11 by the direction rule FR1 in words. No API is frozen |
| Duration | About 45 minutes: an unmeasured planning figure `[New]`, the manifest's `estimatedMinutes`, to be replaced by a measured one; the shared Overview prints it from the manifest ("About 45 minutes for the topic"), and the lesson text does not repeat it. The title bar shows no duration, because none is approved (master U2) (5.5-F31) |
| Difficulty | introductory to intermediate (P001, P003 to P007 introductory; P002 intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (F01-C1 to F01-C7); Experiment activities F01-A001 to F01-A003; worked and practice problems F01-P001 to F01-P007; assessment items F01-P101 to F01-P106; figures F01-FIG1 to F01-FIG9; fixtures F01-F0 to F01-F41. The Phase B manuscript `draft/content.md` carries every block under these IDs (section 3, block map) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Decide whether a block on a plane is held, on the point of slipping, or sliding, and give the size and direction of the friction force in each case (and the acceleration when it slides) | C1, C2, C3, C4, C7 | A001, A002 | P001, P003 (worked); P005, P007 (practice) | P101, P102 | F0, F1, F4 to F12, F14, F16, F18, F20 to F22, F30, F32 |
| LO2 | Find the force that starts a block up the plane and the force that just holds it, for a force along the plane, at an angle to it, or horizontal | C6 | A002, A003 | P001, P002 (worked); P004, P005, P006 (practice) | P103, P104 | F2, F3, F6, F10, F12, F13, F14, F15, F17 to F19, F23, F24, F27 to F29, F31, F39 |
| LO3 | Use the friction angle to state the steepest slope a block stays on and the direction of pull that needs the least force | C5, C6 | A001, A003 | P002, P003 (worked); P006, P007 (practice) | P105, P106 | F3, F8, F11, F13, F15, F16, F19, F20, F25, F26, F29, F34 |

Excluded content, and why (all pending FF-1): tipping of the block (the block is a particle that never tips; FF-1 names it as a syllabus question); a block that is already moving when the run starts (every run starts at rest, so the band of slopes between the sliding and the static friction angles, where a moving block keeps sliding, is not modelled); wedges and two-body systems; rolling; friction that depends on speed, area or pressure; screw threads (F02); rubbing faces, bearings and clutches (F03, F04); belts and bands (F06, F07). They are excluded because the chapter plan places them in other topics or out of the plan until faculty decide; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A crate sits on a loading ramp. Will it stay? If not, how hard must you push to hold it, and how hard to move it up?" (plan 6.1 heading 3). Loading ramps; the same balance returns inside a screw thread (F02) `[New]` |
| Driving question | "Will the crate stay on the ramp, and which way does friction act on it?" |
| Teaching values | One Overview sentence (plan R1, FL4): "Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials." (FF-5) |
| Weak-learner scaffolds | One crate met throughout (40 kg, μs 0.30, μk 0.25); the crate drawn alone with its four forces before any formula (plan principle 1); the three-step rule "which way it would slip, which way friction acts, how much" (FR2); friction always shown as "needed" beside "the most available"; zero friction drawn as a ring marked 0 (FA3); one fixed force scale (FA1); one sentence after each action; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision FD-2) |
| Transfer goal | F02 unwraps a screw thread into this ramp and uses the horizontal-push result; F03, F04, F06 and F07 use the limit μN at a rubbing surface and the three states; P006 (sledge on snow) and P007 (wooden blocks) carry the method to new devices |

Likely misconceptions (plan 6.1 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | The friction force is always μN | C2, A001, A002, P003, P005, P007, P101 |
| M-b | Friction always acts down the slope | C3, A002, P005, P101, P102 |
| M-c | A heavier block slides sooner | C5, P003 (c), P106 feedback |
| M-d | The normal force is always the weight, or always W cos α whatever the pull | C1, A003 (More), P002, P006, P102, P104 |
| M-e | Pulling along the plane is the easiest way to move the block | C6, A003, P002, P105 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f01_reference.py` (FF-4). The starter's hand-check (10 kg, 30°, g = 9.81) is kept as fixture F01-F0, recomputed and correct (ch:L33; f01:L223 to L227).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f01-block-on-plane`, version 0.1.0 (draft), owner F01, no dependencies. **Exact for the Coulomb model** (plan FE2): every output is a closed form of the stated equations. Kind `swept` (master S2): `solve` classifies the run and computes every force; `query(t)` gives the position and velocity along the plane at time t after release. A candidate pure entry `perWeight` gives the efforts and the no-push state per unit weight for consumers (2.7) |
| Geometry | Convention `F-xy-ccw-v1` with the plane's own axes (FS1, FS3, FD-4). The ramp rises to the right at slope α from the horizontal. Axis t along the plane, **up the slope positive**; axis n across the plane, **away from the surface positive**. The applied force acts along a line at angle θ from the up-slope direction, positive away from the surface, −90° ≤ θ ≤ 90° (θ = 0 along the plane; θ = −α horizontal toward the ramp; θ = 90° − α vertical; θ = 90° straight off the ramp). Its size F is **signed along that line**: a negative F pushes the other way. The crate's position s along the plane is measured from where it is released, up the slope positive; time t = 0 at release. Figure F01-FIG1 |
| Assumptions | `Idealised` (FE2): the crate is a rigid block that does not tip and is treated as a particle; one flat rigid ramp that does not move; dry (Coulomb) friction with one coefficient at rest μs and one while sliding μk, independent of speed, area and pressure; μk ≤ μs; the applied force keeps its size and direction while the crate slides; no air drag; every run starts at rest. Every number is a property of that model with teaching values of μ, not a measurement or a design (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. No approximate variant is used, so no short form is shown as exact |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (FM2). `solve` evaluates the run outputs once in a fixed order (2.6); `query(t)` evaluates s = ½ a t², v = a t. No iteration, search or time stepping runs in the application; work per run and per query is constant and bounded. The least force over directions is a closed form (θ = φs), not a search |
| Boundary | 2.6: invalid inputs with their own sentences; the classification band; contact lost; the singular, infeasible and unsupported effort states; the end-of-run event |
| Sampling | 2.8: query coordinate t in seconds; held and on-the-point runs 0 to 60 s, sliding runs 0 to the end of the run; cursor values are exact queries, never interpolated |
| Verification | Independent references `ch05_reference.py` and `reference/f01_reference.py` (routes A plane-axis closed forms, B world-frame vectors with Gaussian elimination, C bisection, golden-section search and time stepping; largest disagreements in 5.2). Fixtures 5.1, also as pure data in `draft/fixtures.json`, generated by `reference/make_fixtures.py`; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default |
|---|---|---|---|---|---|
| `massKg` | m | mass of the block | kg (kg) | 0.1 ≤ m ≤ 1000 `[New]` | 40 |
| `slopeRad` | α | slope of the ramp from the horizontal | rad (degrees) | 0 ≤ α ≤ π/3 (60°) `[New]` | 0.261799387799149 (15°, the Experiment entry) |
| `muStatic` | μs | coefficient of friction at rest | — | 0 ≤ μs ≤ 1.5 `[New]` | 0.30 |
| `muKinetic` | μk | coefficient of friction while sliding | — | 0 ≤ μk ≤ μs `[New]` | 0.25 |
| `effortMode` | — | `given` (the run uses F), `start-up` (the model sets F to the start-up effort of 2.5), `limit-down` (the model sets F to the limit-down effort) | — | the three values | `given` |
| `effortN` | F | applied force, signed along its line | N (N) | −100 000 ≤ F ≤ 100 000 `[New]`; present in mode `given` only | 0 |
| `effortAngleRad` | θ | direction of the applied force's line from the up-slope direction, positive away from the surface | rad (degrees) | −π/2 ≤ θ ≤ π/2 | 0 |
| `gravityMPerS2` | g | gravitational acceleration | m/s² | 9.78 ≤ g ≤ 9.84 `[New]` | 9.81 (FS2, FD-12, FF-7) |
| `runLengthM` | L | distance along the ramp the crate may slide before the run ends | m (m) | 0.1 ≤ L ≤ 10 `[New]` | 2.0 |

**Cross-field constraints:** μk ≤ μs (otherwise a crate that just breaks free would at once be slowed below its own balance; the from-rest slide of 2.4 would not be consistent); `effortN` present exactly when `effortMode` is `given` (in the other modes it is an unknown key). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Two constants of model version 0.1.0, recorded in the export assumptions, not inputs: the classification band b = 1 × 10⁻¹² (W + |F|) N and the angle tolerance 1 × 10⁻¹² rad (2.6); the query time cap 60 s (2.8).

### 2.3 Inputs of the Experiment presets

The Experiment uses only these committed cases of 2.2 (all with m = 40 kg, μs = 0.30, μk = 0.25, g = 9.81 m/s², L = 2.0 m):

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | α from 0° to 30° in 0.5° steps | mode `given`, F = 0, θ = 0 |
| A002 | F from 0 to 300 N in 10 N steps | α = 20°, mode `given`, θ = 0 |
| A003 | θ from 0° to 50° in 1° steps | α = 20°, mode `start-up` |

### 2.4 Derivation `[Memory]` (signed, SI)

**Forces on the block.** Draw the block alone (FR2 step 1). Its weight W = m g acts straight down; resolved on the plane's axes it is −W sin α along t and −W cos α along n. The applied force F along its line has F cos θ along t and F sin θ along n. The ramp pushes on the block with a normal force N along +n (N > 0 while they touch; a ramp cannot pull) and a friction force F_f along t (signed, up the slope positive). The block presses on the ramp with −N and drags it with −F_f (FR4).

**Across the plane.** While the block touches the ramp it does not move across it:

  N + F sin θ − W cos α = 0, so N = W cos α − F sin θ.  (1)

A pull that lifts (F sin θ > 0) reduces N; a push into the ramp (F sin θ < 0) increases it (M-d). If (1) gives N ≤ 0 the ramp would have to pull: **contact is lost** and no friction acts.

**Along the plane, the friction that balance needs.** If the block does not slip, F cos θ − W sin α + F_f = 0, so the friction needed is

  F_need = W sin α − F cos θ.  (2)

Its sign gives the direction (FR5): F_need > 0 means friction must act up the slope (the block would otherwise slip down); F_need < 0 means down the slope.

**Coulomb's law and the three states** (FR3). Friction at rest can supply any value up to μs N.
- **Held:** |F_need| < μs N. Then F_f = F_need, which is generally *not* μs N (M-a).
- **On the point of slipping:** |F_need| = μs N. Then F_f = F_need = ±μs N; the block is about to slip the opposite way to F_f.
- **Sliding:** |F_need| > μs N. The block slides the way the unbalanced force points, and friction is μk N against the sliding: F_f = sign(F_need) μk N. Newton's second law along t gives

  a = (F cos θ − W sin α + F_f)/m.  (3)

Because m a = −sign(F_need) (|F_need| − μk N) and |F_need| > μs N ≥ μk N, the acceleration is never zero and points the way the block slides: from rest the block speeds up steadily and never turns back. With constant forces the motion from rest is s(t) = ½ a t², v(t) = a t. The run ends when |s| reaches L, at t_L = √(2L/|a|), with speed v_L = a t_L; by work and energy ½ m v_L² = m |a| L, so |v_L| = √(2 |a| L).

**Friction angle and the steepest slope.** Define φ = atan μ (φs for μs). The total reaction R of the ramp (N and F_f together) leans from the normal by atan(|F_f|/N). While held this is less than φs; on the point of slipping it is exactly φs; while sliding it is atan μk. With no applied force F_need = W sin α and N = W cos α, so the block is held when tan α < μs, on the point of slipping when α = φs, and slides when α > φs. The weight cancels: the steepest slope a block stays on is φs whatever its mass (M-c). The same relation read the other way is the board test: a pair whose block starts to slide, with no push, at the slope α has μs = tan α. While held with no push the reaction leans by exactly α.

**Effort that starts the block up.** On the point of moving up, friction is μs N down the slope: F cos θ − W sin α − μs (W cos α − F sin θ) = 0, so F (cos θ + μs sin θ) = W (sin α + μs cos α). Multiplying by cos φs and using μs = tan φs:

  F_u = W sin(α + φs) / cos(θ − φs).  (4)

**Effort at the point of slipping down.** Friction is μs N up the slope: F cos θ − W sin α + μs (W cos α − F sin θ) = 0, so

  F_d = W sin(α − φs) / cos(θ + φs), signed along the line θ.  (5)

If α > φs, F_d > 0 is the least force along the line that holds the block. If α < φs, F_d < 0: the block stays by itself, and a push of size |F_d| the other way along the line starts it down. If α = φs, F_d = 0.

**Normal force at the two limits.** Substituting (4) and (5) in (1) and using cos α cos(θ ∓ φ) − sin(α ± φ) sin θ = cos φ cos(α + θ):

  N_u = W cos φs cos(α + θ) / cos(θ − φs), N_d = W cos φs cos(α + θ) / cos(θ + φs).  (6)

**Where (4) and (5) hold.** (4) needs cos(θ − φs) > 0, that is θ > φs − 90°. For θ ≤ φs − 90° a push so steeply into the ramp adds more limiting friction (μs F |sin θ|) than push along it (F cos θ): no push in that direction can start the block up (`singular`, FM3). By (6) both limits need cos(α + θ) > 0, that is −90° − α < θ < 90° − α: a pull that is vertical or steeper lifts the block off before it starts up, whatever μs (`infeasible`; f01:L244). The lower end is reached only on a level ramp with θ = −90° (5.5-F25). (5) is given only for θ < 90° − φs; for steeper pulls its denominator changes sign and the formula stops meaning "the force that holds it" (`unsupported` in version 0.1.0). On a smooth ramp with θ = −90° that denominator is zero: a push straight into the ramp cannot hold the block (`singular`, 5.5-F25). For every θ inside both bounds, the block is held for every F between F_d and F_u along that line, because |F_need| ≤ μs N is equivalent to F cos(θ + φs) ≥ W sin(α − φs) together with F cos(θ − φs) ≤ W sin(α + φs).

**Special directions.** Along the plane (θ = 0): F_u = W (sin α + μs cos α), F_d = W (sin α − μs cos α). Horizontal, toward the ramp (θ = −α): F_hu = W tan(α + φs), F_hd = W tan(α − φs) (signed); F_hu needs α + φs < 90°. **Least effort:** (4) is least when cos(θ − φs) = 1, at θ = φs (a pull tilted above the plane by the friction angle), F_min = W sin(α + φs), with N = W cos(α + φs) cos φs there; it needs α + φs < 90° (M-e).

**Smooth ramp (μs = μk = 0).** φs = 0 and F_u = F_d = W sin α / cos θ: at that force the block balances with no friction at all, so the on-the-point state merges with "held, no friction needed" (2.6).

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (forces to 0.1 N below 1000 N and to 1 N from 1000 N; angles to 0.1° in sentences and 0.01° in tables). This file adds `[New]`: accelerations in m/s² to two decimals, speeds in m/s to two decimals, times in s to two decimals, coefficients to three decimals.

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `weightN` W | m g | N | valid |
| `state` | one of `held`, `impending-up`, `impending-down`, `sliding-up`, `sliding-down`; omitted when contact is lost | — | run `infeasible` when contact is lost |
| `frictionNeededNone` | true when held with no friction needed | — | held only |
| `normalForceN` N | (1) | N | omitted when contact is lost |
| `frictionNeededN` F_need | (2), signed | N | as N |
| `frictionLimitN` | μs N | N | as N |
| `frictionN` F_f | held: F_need; on the point: ±μs N; sliding: sign(F_need) μk N | N, signed (sentences give size and "up/down the slope") | as N |
| `frictionOnRampN` | −F_f (FR4) | N | as N |
| `reactionN` | √(N² + F_f²) | N | as N |
| `reactionTiltRad` | atan(|F_f|/N) | rad (degrees) | as N |
| `accelerationMPerS2` a | (3) when sliding, 0 otherwise | m/s², signed | as N |
| `timeToRunEndS` t_L, `speedAtRunEndMPerS` v_L | √(2L/|a|), a t_L | s; m/s, signed | sliding only; omitted (not zero) otherwise |
| `appliedForceN` | the F used by the run: F (mode `given`), F_u (`start-up`), F_d (`limit-down`) | N, signed | valid unless the chosen effort is not |
| `frictionAngleRad` φs | atan μs; also "the steepest slope it stays on" | rad (degrees) | valid |
| `steepestSlopeCoefficient` | tan α of the run: the coefficient at rest of a pair whose block, with no push, starts to slide at this slope (the board test, F01-P003) | — | valid |
| `effortStartUpN` F_u, `normalAtStartUpN` N_u | (4), (6) at the run's θ | N | `singular` for θ ≤ φs − 90°; `infeasible` for θ ≥ 90° − α |
| `effortLimitDownN` F_d, `normalAtLimitDownN` N_d | (5), (6) at the run's θ, signed | N | `unsupported` for θ ≥ 90° − φs; then `infeasible` for θ ≥ 90° − α; `singular` for θ ≤ −90° − φs; then `infeasible` for θ ≤ −90° − α |
| `leastEffortStartUpN` F_min, `leastEffortAngleRad`, `normalAtLeastEffortN` | W sin(α + φs) at θ = φs; N there W cos(α + φs) cos φs | N; rad (degrees); N | `infeasible` for α + φs ≥ 90° |
| `horizontalStartUpN` F_hu | W tan(α + φs) | N | `singular` for α + φs ≥ 90° |
| `horizontalLimitDownN` F_hd | W tan(α − φs), signed | N | valid |
| query `displacementM` s(t), `velocityMPerS` v(t) | ½ a t², a t | m, m/s, signed | 0 ≤ t ≤ t_end (2.8) |

Signed values appear only in More and in Solved problems; learner sentences give sizes with the direction in words (FS4). The effort outputs are properties of the ramp, the crate and the direction θ; they do not depend on F, so A001 and A002 can show them in More whatever push is applied.

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) Compute W, φs and the effort outputs with their statuses. (iii) Choose the applied force: F (`given`), or F_u or F_d; if the chosen effort is not valid the run takes that effort's status and diagnostic and has no state. (iv) Compute N by (1). With b = 1 × 10⁻¹² (W + |F|): if N ≤ b, contact is lost. (v) Compute F_need by (2) and classify: |F_need| ≤ b → held, no friction needed; |F_need| < μs N − b → held; |F_need| ≤ μs N + b → on the point of slipping; otherwise sliding. In modes `start-up` and `limit-down` the state is set to `impending-up` or `impending-down` directly (or held, no friction needed, when μs = 0), and fixture F10 checks that classifying the same force in mode `given` gives the same state. The band only absorbs rounding: a learner's whole-step input never lands inside it (in A002 the nearest step to a state boundary is 20 N, 3.6 N below F_d = 23.6 N, f01:L68, L97; in A001 it is 16.5°, 0.2° below φs, f01:L60). The boundary values of the effort statuses use the angle tolerance 1 × 10⁻¹² rad on the side of the non-valid status.

**State sentences** (the state badge reads Held, About to slip, Sliding or Contact lost, in words and shape, not colour alone; FA2, U6):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Held, friction up the slope | held, F_f > 0 | `valid` | "Held. Friction {F_f} N up the slope, of a possible {μs N} N." |
| Held, friction down the slope | held, F_f < 0 | `valid` | "Held. Friction {|F_f|} N down the slope, of a possible {μs N} N." |
| Held, no friction needed | |F_need| ≤ b | `valid` | "Held. No friction is needed: the forces balance on their own." |
| About to slip down | impending, F_need > 0 | `valid` | "About to slip down the slope. Friction {μs N} N up the slope, at its limit." |
| About to slip up | impending, F_need < 0 | `valid` | "About to slip up the slope. Friction {μs N} N down the slope, at its limit." |
| Sliding down | sliding, F_need > 0 | `event-limited` (or `valid` if t_L > 60 s) | "Sliding down the slope. Friction {μk N} N up the slope." If μk = 0: "Sliding down the slope. The ramp is smooth, so there is no friction." |
| Sliding up | sliding, F_need < 0 | as above | "Sliding up the slope. Friction {μk N} N down the slope." (smooth: as above with "up") |
| Contact lost | N ≤ b | `infeasible`, `f01.contact-lost` | "The pull lifts the crate off the ramp." (FM3) |

**Effort states** (More and Solved problems):

| Output | Condition | Status and code | Sentence |
|---|---|---|---|
| F_u, F_hu | θ ≤ φs − 90° (F_hu: α + φs ≥ 90°) | `singular`, `f01.push-into-surface` | "No push in this direction can start it up the slope. Pushing harder only presses it down harder." (FM3) |
| F_u | θ ≥ 90° − α | `infeasible`, `f01.lifts-before-moving-up` | "Pulled this steeply, the crate lifts off the ramp before it starts up." |
| F_d | θ ≥ 90° − φs | `unsupported`, `f01.steep-pull-hold-not-given` | "For a pull this steep the holding force is not given here." |
| F_d | otherwise θ ≥ 90° − α | `infeasible`, `f01.lifts-before-holding` | "Pulled this steeply, the crate lifts off the ramp." |
| F_d | otherwise θ ≤ −90° − φs (only μs = 0 with θ = −90°) | `singular`, `f01.push-into-surface` | "No push in this direction can hold it on a smooth ramp. It only presses the crate onto the ramp." |
| F_d | otherwise θ ≤ −90° − α (only α = 0 with θ = −90°) | `infeasible`, `f01.lifts-before-holding` | "Pulled this steeply, the crate lifts off the ramp." |
| F_d valid | F_d > b; |F_d| ≤ b; F_d < −b | `valid` | "The least pull along this line that holds it is {F_d} N." / "It is on the point of slipping down with no pull." / "It stays by itself. A push of {|F_d|} N the other way starts it down." |
| F_min | α + φs ≥ 90° | `infeasible`, `f01.least-pull-lifts` | "The easiest direction would lift the crate off this ramp, so no least pull is given." |

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Mass not positive | m ≤ 0 | `invalid-input`, `f01.mass-not-positive` | "The mass must be more than zero." |
| Negative coefficient | μs < 0 or μk < 0 | `invalid-input`, `f01.mu-negative` | "A coefficient of friction cannot be negative." |
| Sliding above static | μk > μs | `invalid-input`, `f01.kinetic-above-static` | "The coefficient while sliding cannot be larger than the coefficient at rest." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `f01.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key, including `effortN` in modes `start-up` and `limit-down` | `invalid-input`, `f01.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside its range | t < 0 or t > t_end, the end allowing one rounding step (2.8) | query `unsupported`, `f01.time-out-of-range` | Not reachable by a learner; export and tests only: "Time must be from 0 s to {t_end} s." |
| Query time not a number | t not finite | query `invalid-input`, `f01.not-valid` | Not reachable by a learner: "Enter a number for time." |
| Another model's snapshot | topic, model, version, schema version or convention differs, the solver configuration is not `{}`, or the snapshot has another key | `unsupported`, `f01.unsupported-snapshot` | "This is not a run of this model." |
| End of the run (event) | sliding and t = t_L | event `end-of-run`, endpoint included | "The crate has slid {L} m and reached the end of its run. Press Reset this to start again." |
| Handle at its limit | A001 at 0° or 30°; A002 at 0 or 300 N; A003 at 0° or 50° | not a model state (display limit) | "The ramp tilts from 0° to 30° on this rig." / "The push goes up to 300 N on this rig." / "The rope swings from 0° to 50° on this rig." |

When an input set breaks more than one row, one code is returned, taken in this order: `f01.not-valid`, `f01.mass-not-positive`, `f01.mu-negative`, `f01.kinetic-above-static`, `f01.out-of-range` (which names the first field outside its range in the order of the table of 2.2).

There are **no branches** (each state is unique) and **no iteration**. The one event is the end of the run. With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.7 What F01 owns, and who may consume it (candidate, not frozen)

F01 owns exactly these equations (master P2: one owner per shared equation; plan FM1 "block Coulomb equilibrium and slip classification"):

1. The friction law at a dry contact: at rest friction supplies what balance needs up to μs N; on the point of slipping it equals μs N; while sliding it is μk N against the sliding; no friction once contact is lost (N ≤ 0). The direction rule FR1 (friction on a body acts against the way that body slips, or is about to slip, over the other surface) and the equal and opposite pair FR4.
2. The friction angle φ = atan μ, the tilt of the total reaction, and the steepest slope a body stays on, φs.
3. The block on a plane: equations (1) to (3), the state classification with its band, and the slide from rest.
4. The efforts at the point of slipping (4) to (6), with their domains; the along-plane, horizontal (W tan(α ± φ)) and least-effort forms.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, tSI)`. Snapshot: topicId `F01`, modelId `f01-block-on-plane`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-xy-ccw-v1`, solverConfig `{}`.

**Candidate entry per unit weight** (added in revision 0.3 on F02's finding 5.5-F8; nothing frozen): `perWeight(slopeRad, muStatic, effortAngleRad)`, a pure function of the same model with no mass, g or run. Every force of 2.4 is W times a function of α, μs and θ (fixture F32), so it returns, for W = 1: F_u/W and N_u/W, F_d/W and N_d/W along the line θ, F_hu/W and F_hd/W, F_min/W with its angle, each with the status and code of 2.6; and the no-push state on slope α (`held`, held with no friction needed, `impending-down` or `sliding-down`), classified as in 2.6 (v) with W = 1, F = 0 and the band 1 × 10⁻¹². Domains: α and μs as 2.2, θ as 2.2; outside them the whole result is `invalid-input` with `f01.not-valid`, `f01.mu-negative` or `f01.out-of-range`. Its fields are `effortStartUpPerWeight`, `normalAtStartUpPerWeight`, `effortLimitDownPerWeight`, `normalAtLimitDownPerWeight`, `leastEffortPerWeight`, `leastEffortAngleRad`, `normalAtLeastEffortPerWeight`, `horizontalStartUpPerWeight`, `horizontalLimitDownPerWeight` (each with its own status), `frictionAngleRad`, `noPushState` and `frictionNeededNone`. It uses μs only: no output of it depends on μk. A consumer multiplies by its own weight or load, so a load in newtons beyond the mass range of 2.2 (F02's 8000 N and 25 kN) needs no conversion to a mass. Fixture F41 (f01:L382 to L398).

**One coefficient in a consumer.** Item 1 has a coefficient at rest μs and one while sliding μk, with μk ≤ μs. A consumer that uses one μ for both takes μs = μk = μ, a special case that item 1 allows; F02, F03, F04, F06 and F07 do so. F01 keeps the two coefficients for its own lesson, because LO1, C4 and P005 teach the difference. Whether a held drum, a starting clutch or a belt about to slip should use a separate μs is a question for each consumer's faculty review (FF-1), not a change to item 1 (finding 5.5-F21).

Candidate consumers (edges are the starters' proposals as listed in plan FM1 and 7.3, reconciled in revision 0.3 with each consumer's own specification; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | Kind of edge | May consume | Does not take from F01 |
|---|---|---|---|
| F02 | model edge (candidate) | items 2, 3 and 4 through `perWeight`: the friction angle, the no-push state on the unwrapped thread (self-locking, edge, overhauling in F02's words), and the horizontal efforts W tan(λ ± φ) with their `singular` status; μs = μk = μ; slope λ ≤ 60° (2.2) | thread geometry, lead angle, collar, efficiency (F02); the screw pair and lead (M01) |
| F03 | concept edge | item 1 in words: friction on a rubbing face is at most μN, along the face and against the sliding; F03 applies μ dN to each face element itself, with one μ. No F01 function is called (F01 has none for a face element) | friction radius, pressure and wear laws (F03) |
| F04 | concept edge, through F03 | item 1 in words: the three states and sliding friction while a clutch slips; one μ | clutch capacity and slip (F04); friction radius (F03) |
| F06 | concept edge | item 1 in words: friction supplies what balance needs up to μN, equals μN at the point of slipping, acts against the slipping (FR1); the three named states (FR3); one μ | the tension ratio e^(μθ) (F06), wrap (F05) |
| F07 | concept edge | item 1 in words: μN at one contact against the slip, at most μN at rest; FR1 and FR4; one μ. F07 uses no friction angle (item 2 is not offered) | brake lever balance and the band ratio (F07; F06 for e^(μθ), FD-5) |
| D11 | words only | the direction rule FR1 (item 1), applied in words to the governor's sleeve. The friction force at the sleeve is D11's given input, not μN and not an F01 output; D11 calls no F01 function | governor dynamics; the size of the sleeve friction |

F01 does **not** own: the screw pair and its lead (M01); threads (F02); friction radius and the uniform-pressure and uniform-wear assumptions (F03); belts, bands and the tension ratio (F05 to F07); tipping (not planned, FF-1).

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Time t in seconds since release. t_end = t_L for a sliding run with t_L ≤ 60 s; otherwise 60 s. Endpoints included; a time past t_end by no more than 8 ε max(1, t_end) (ε the double-precision machine epsilon) is taken as t_end. Every displayed or exported value at a time is an exact closed-form query |
| Held and on-the-point runs | s = 0 and v = 0 for every t in [0, 60] s (f01:L304); Play shows "Nothing moves: the crate is held." and stops |
| Sliding runs | Valid interval [0, t_L], event `end-of-run` at t_L (preset: 1.95 s, f01:L292). The slowest slide in the Experiment presets is at 17° in A001, a = 0.52 m/s², 2.77 s for the 2 m run (f01:L289), well inside 60 s |
| Display | The crate is drawn at s(t) from the query at each displayed instant; nothing is interpolated by the renderer. Playback at real speed; More offers "Slowed 4 times" (model time = elapsed clock / 4, never accumulated per frame; `[New]`, not measured) |
| Cursor | The cursor is not a parameter (master S3). It follows playback and a scrubber in More (0 to t_end, exact entry, steps of 0.01 s). A new committed case resets the cursor to 0. No tie or branch rule is needed (unique solution) |
| Export grid | 100 equal intervals from 0 to t_L, both ends included, plus the cursor row (preset step 0.0195 s, f01:L297); held runs export one row at t = 0 |
| Convergence | Not applicable: no numerical method runs in the model. The reference script's time stepping agrees with the closed form to 8.6 × 10⁻¹² (5.2) |

## 3. Teaching content and experiment design

**Block map of the Phase B manuscript** (`draft/content.md`, content version 0.1-draft, revision 0.3 of this file; draft, faculty review pending). Each block of the manuscript starts with a marker comment carrying the ID below; the manuscript is the learner wording of this section and adds nothing to the model.

| Section of this file | Blocks of `draft/content.md` |
|---|---|
| 3.1 Overview | `F01-intro.question`, `F01-intro.paragraphs`, `F01-intro.guess`, `F01-intro.figure` (F01-FIG1), `F01-intro.prior`, `F01-intro.scope`, `F01-intro.symbols`, `F01-intro.outcomes` |
| 3.2 Concepts | `F01-C1` to `F01-C7` (gist, body, equations, example, misconception, quick check, figure F01-FIG2 to F01-FIG6) |
| 3.3 Experiment | `F01-experiment.entry` (entry state and the state sentences of 2.6), `F01-A001`, `F01-A002`, `F01-A003` |
| 3.4 Solved problems | `F01-solve.methods`, `F01-P001` to `F01-P007` (answer fields, hints, feedback, full solutions; figures F01-FIG7 to F01-FIG9 for F01-P001 to F01-P003) |
| 3.5 Assessment | `F01-assessment.rules`, `F01-P101` to `F01-P106` |
| 3.6 Answer rule | the Tolerance column of every answer-field table, and `F01-assessment.rules` |
| 3.7 Recap | `F01-summary.ideas`, `F01-summary.formulas`, `F01-summary.mistakes`, `F01-summary.limits`, `F01-summary.recall`, `F01-summary.glossary`, `F01-summary.next` |

Every number in the manuscript is printed by `reference/f01_reference.py` (sections 1 to 8, section 10 for the intermediate steps and the values of the common slips, f01:L399 to L411, and section 11 for the values added by the audit repair, f01:L413 to L424) or by the chapter script. The prediction prompts of 3.2 appear as quick checks with one reply per option (WD-3, section 7).

### 3.1 Overview (route `intro`)

- **Application and question.** The crate on the loading ramp and the driving question (1.3). Figure F01-FIG1 (original, procedural): a ramp at 15° with the crate, the up-slope axis "+ along the ramp" and the away-from-surface axis drawn small at the crate; label "40 kg".
- **Prerequisite refresher.** One sentence and a link: "In Links, joints and constrained motion you met the sliding pair: a block on a guide can move along it but not into it. Here the guide is a ramp, and we ask what holds the block still."
- **Running example.** The opening paragraphs state the crate that the topic follows (40 kg, μs = 0.30, μk = 0.25) before any block uses it.
- **Guess.** "You push the crate up the ramp, but not hard enough to make it move up. Can the friction on the crate point down the slope?" Options: Yes, No; not marked (5.5-F37).
- **Outcomes.** The three objectives of 1.2 in learner words. **Effort.** Printed once, by the shared Overview, from the manifest's planning figure of 45 minutes `[New]`, until a measured one exists (1.1); the lesson text does not repeat it.
- **Teaching values.** The sentence of 1.3.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment ramp or a drawing in the same style (original, procedural, no textbook figure). Numbers in the figures are the preset's (f01 lines given).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F01-C1 | One body, four forces | "Draw the crate on its own. Four forces act on it: its weight W, straight down; your push or pull F; the normal force N from the ramp, at right angles to the ramp; and the friction force from the ramp, along the ramp. Across the ramp nothing moves, so N = W cos α − F sin θ: a rope that lifts makes N smaller, a push into the ramp makes it larger." | F01-FIG2: free-body diagram of the crate on 20° with the rope at 25°, the four arrows in the five line styles of FA2, two axis arrows labelled "+ up the slope" and "+ away from the ramp"; drawn values: pull 100 N, N = 326.5 N, friction 43.6 N up the slope, held (f01:L416, L417) | M-d | "A rope pulls the crate a little upward. Does the ramp press on the crate more, less or the same?" |
| F01-C2 | Friction gives only what is needed | "At rest, friction is only as large as it needs to be to stop slipping, up to a limit of μs N. On the 15° ramp it needs 101.6 N, and the most it could give is 113.7 N, so the crate stays and friction is 101.6 N." (f01:L26 to L28) | F01-FIG3: two bars side by side, "needed" and "most available", at 10°, 15° and 20° (68.1 of 115.9; 101.6 of 113.7; 134.2 of 110.6 N; f01:L58, L59, L62) | M-a | "Make the ramp gentler. Does the friction force get bigger, smaller or stay the same?" |
| F01-C3 | Which way friction acts | "First say which way the crate would slip, then friction acts the other way, along the ramp. Push the crate up hard enough and it would slip up, so friction acts down the slope." The rule (FR1): friction acts on a body against the way that body slips, or is about to slip, over the other surface | F01-FIG4: the 20° crate pushed up with 50 N (friction 84.2 N up the slope) and with 200 N (65.8 N down the slope) (f01:L71, L86) | M-b | "You push the crate up the ramp, but not hard enough to move it. Which way does friction act?" |
| F01-C4 | Three states, two coefficients | "Held: friction is what balance needs. About to slip: friction has reached μs N. Sliding: friction is μk N against the sliding, and μk is no larger than μs. If a pull would need the ramp to pull back, the crate leaves the ramp and there is no friction at all." The state names and the badge shapes | F01-FIG5: the four badges (Held, About to slip, Sliding, Contact lost) with one example each | M-a | "Once the crate is sliding, is the friction force larger or smaller than just before it started?" |
| F01-C5 | The friction angle and the steepest slope | "The ramp's push N and its friction together lean away from the normal. They can lean at most by the friction angle φs, where tan φs = μs. With no push, the crate stays on any slope up to φs: 16.7° for μs = 0.30. The weight cancels, so a heavier crate stays on exactly the same slopes." (f01:L6, L55) | F01-FIG6: the total reaction R inside a wedge of half-angle φs about the normal, for held (R tilted 15°) and about to slip (tilted 16.7°) (f01:L28, L39) | M-c | "A crate twice as heavy, on the same ramp. Does it start to slide at a steeper slope, a gentler slope, or the same slope?" |
| F01-C6 | Pushing and pulling at an angle | "To start the crate up with a force at θ above the ramp you need F = W sin(α + φs) / cos(θ − φs). It is least when the rope is tilted above the ramp by the friction angle: then F = W sin(α + φs). Along the ramp you need 244.8 N, at 16.7° only 234.5 N, and a horizontal push needs 292.5 N, because it presses the crate onto the ramp." (ch:L5, L7, L8) | F01-FIG2 reused with three force arrows drawn to the one scale | M-e, M-d | "Which needs the least force to start the crate up: a push along the ramp, a rope tilted a little upward, or a horizontal push?" |
| F01-C7 | When it slides | "Once it slides, the net force along the ramp makes it speed up: a = (force along the ramp, with friction μk N against the sliding) / m. Released on the 20° ramp the crate picks up 1.05 m/s every second and is moving at 2.05 m/s after 2 m." (ch:L9; f01:L11, L12) | none (the Experiment shows it) | — | "Released on a steeper ramp, will it pick up speed faster or slower?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: Play (where something moves), Reset this, one activity action, More, Next (five at most, X1, V2); the activity choice is one selector (A001 Tilt the ramp, A002 Push it up, A003 Find the easiest pull) and is outside the five-control count, as in V01. Entry (FA4): the 15° ramp with the crate held, the weight, normal and friction arrows drawn without numbers, nothing moving, one instruction sentence; justified value on entry: none. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F01-A001) | Tilt the ramp | "Raise the end of the ramp and watch the friction arrow." | The ramp's raised end: drag, arrow keys, 0° to 30° in 0.5° steps; each release commits one run; Play releases the crate | After each commit, the state sentence of 2.6, for example at 15°: "Held. Friction 101.6 N up the slope, of a possible 113.7 N." After one held and one sliding slope have been committed: "Up to 16.7° friction grows only as much as it must. Beyond that it has reached its limit and the crate slides." (f01:L6, L55 to L64) | N, friction needed and the limit as a table of the slopes tried; tan φs = μs; "While it is held, the ramp's total push leans by exactly the slope angle." (f01:L28, L33, L287); released: acceleration and speed after 2 m (f01:L61 to L64) |
| 2 (F01-A002) | Push it up | "Push along the ramp, a little harder each time." | The push arrow: drag its tail or arrow keys, 0 to 300 N in 10 N steps on the 20° ramp; each release commits one run; Play releases | The state sentence after each commit (at 0, 10, 20 N: sliding down; 30 to 240 N: held, friction up the slope to 130 N and down the slope from 140 N; 250 N and more: sliding up; f01:L66 to L96). After the learner has committed a held push with friction up, a held push with friction down and a push that slides up: "Friction first helps you hold the crate, then turns round and resists you. The crate starts up at 244.8 N." (f01:L13) | The two equations (1), (2); the three states; "It just holds at 23.6 N; friction is zero at 134.2 N." (f01:L97) |
| 3 (F01-A003) | Find the easiest pull | "Swing the rope and find the direction that needs the least force." | The rope: drag or arrow keys, 0° to 50° above the ramp in 1° steps, on the 20° ramp, mode `start-up`; the rope arrow shows F_u at that angle on the fixed scale; a hold mark keeps the least force and its angle among the angles tried (a comparison of model outputs, not a calculation). No Play (nothing moves) | After angles below and above 16.7° have been tried: "The least pull is 234.5 N, with the rope 16.7° above the ramp, between the 16° and 17° steps. That angle is the friction angle." (from F_min and φs; f01:L15). The hold mark at 17° reads 234.5 N too (f01:L99, L103, L109) | F = W sin(α + φs)/cos(θ − φs); N falls as the rope tilts up (368.7 N at 0°, 248.3 N at 30°, f01:L100, L106); the horizontal push 292.5 N for comparison (f01:L16) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F01-A001 | LO1 (main), LO3 | Paused; 15° ramp, crate held, no push (the entry) | Explored after one held and one sliding slope have been committed; no score (X7); replay free | The state sentence with model values; the observation sentence; at 0° "Held. No friction is needed: the forces balance on their own." (f01:L56) | P003, P007, P106 ask the same without the rig |
| F01-A002 | LO1, LO2 | Paused; 20° ramp; push 0 N along the ramp (the crate would slide down) | Explored after the three kinds of run named in the observation have been committed | The state sentence; the observation sentence | P001, P005, P101, P103 |
| F01-A003 | LO2, LO3 | Paused; 20° ramp; rope at 0°, mode `start-up` (crate about to slip up, 244.8 N) | Explored after rope angles on both sides of φs have been committed | The observation sentence; the hold mark | P002, P006, P105 |

Force arrows (FA1 to FA3): one force scale for all three activities, printed as a bar marked "100 N", fixed so that 400 N is 40 % of the drawn ramp length `[New]`; it never rescales. Weight W solid straight down; applied force F solid with a grip mark at its tail; normal N dashed at right angles to the ramp; friction F_f dotted along the ramp with the state badge; total reaction R thin, shown on request in More. Zero friction is a ring marked "0". Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("held", "about to slip", "slides"; in A003 "smaller", "larger" or "the same" as along the ramp, asked for a rope a little upward, about 15°: the pull there is 234.6 N against 244.8 N along the ramp, and equals it again only at 33.4°, f01:L419), never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Friction state: N, friction needed against the limit, the state, the friction force with its direction, and the acceleration and speed after a distance when it slides | P001, P003 | P005, P007 |
| M2 Force along the plane at the point of slipping (just holds; starts up; starts down) | P001 | P004, P005 |
| M3 Force in another direction: a rope at θ, a horizontal push, and the least force at θ = φs | P002 | P004 (horizontal), P006 |
| M4 Friction angle: the steepest slope from μs, and μs from the steepest slope | P003 | P007 |

Mapping to the chapter plan's case names: P001 = plan F01-W1, P002 = F01-W2, P004 = F01-P1, P005 = F01-P2. P003, P006 and P007 are new in this file; P001 adds the speed after 2 m and P002 the horizontal push, P005 the speed after 1.5 m (finding 5.5-F3). All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, a free-body diagram of the case, the principle, substitutions with units, the result with its direction and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 links to the Experiment at its own case (`/#/lab/F01/experiment`, preset F01-A002: the 20° ramp with a push of 0 N). P002 (60 kg), P003 (8 kg, μs = 0.466) and P005 (15 kg) have no lab link: the lab holds one crate, 40 kg with μs = 0.30 and μk = 0.25 (FD-2, 5.5-F12). Each worked case has a figure with a brief and a text alternative (F01-FIG7 to F01-FIG9) that does not show the answers. Learners see the practice cases numbered 1 to 4 (F01-P004 to F01-P007). Every number is entered as a size, with a direction chosen separately. Answers are checked with the rule of 3.6. The practice cases' feedback for each common slip, and the intermediate values of the worked steps, are printed in section 10 of f01 output (f01:L401 to L411).

**F01-P001 (worked; M1, M2).** A crate of 40 kg rests on a loading ramp at 20°. Between crate and ramp μs = 0.30 and μk = 0.25. (a) Will it stay with no push? (b) If not, what is its acceleration, and how fast is it moving after it has slid 2 m? (c) What push along the ramp just holds it? (d) What push along the ramp starts it up?
1. W = m g = 40 × 9.81 = 392.4 N. Draw the crate alone: W down, N away from the ramp, friction along it.
2. Across the ramp, with no push: N = W cos α = 392.4 × cos 20° = 368.7 N.
3. With no push the crate would slip down, so friction must act up the slope. Needed: W sin α = 134.2 N. Most available: μs N = 0.30 × 368.7 = 110.6 N. 134.2 N is more than 110.6 N: **it slides down**.
4. Sliding friction μk N = 0.25 × 368.7 = 92.2 N, up the slope (against the sliding). Net force down the slope 134.2 − 92.2 = 42.0 N; a = 42.0/40 = **1.05 m/s² down the slope**.
5. From rest over 2 m: v = √(2 a s) = √(2 × 1.051 × 2) = **2.05 m/s down the slope** (after 1.95 s).
6. Just holding with a push P up the ramp: the crate is about to slip down, so friction is at its limit and acts up: P + 110.6 = 134.2, **P = 23.6 N**.
7. Starting it up: the crate is about to move up, so friction is at its limit and acts down: P = 134.2 + 110.6 = **244.8 N**. Check with the friction angle: W sin(α + φs)/cos φs = 392.4 × sin 36.70°/cos 16.70° = 244.8 N.
Interpretation: between 23.6 N and 244.8 N the crate stays; friction is up the slope below 134.2 N and down the slope above it. (ch:L3 to L6, L9; f01:L112 to L121.)

**F01-P002 (worked; M3).** A box of 60 kg on a ramp at 12°, μ = 0.25 (at rest and sliding). (a) Does it stay by itself? (b) A rope pulls it at 25° above the ramp: what pull starts it up, and what is the normal force then? (c) Compare a pull along the ramp and a horizontal push. (d) What is the least pull, and in which direction? (e) What push along the ramp starts it down?
1. W = 588.6 N; φ = tan⁻¹ 0.25 = 14.04°. 12° is less than 14.04°, so it **stays by itself**: friction 122.4 N up the slope, of a possible 143.9 N.
2. Rope at θ = 25°, about to move up, friction μN down the slope. Across: N = W cos α − F sin θ. Along: F cos θ = W sin α + μ (W cos α − F sin θ). So F = W (sin α + μ cos α)/(cos θ + μ sin θ) = W sin(α + φ)/cos(θ − φ) = 588.6 × 0.43894/0.98175 = **263.2 N**. Then N = 575.7 − 263.2 × sin 25° = **464.5 N**: the rope carries part of the weight, so friction is smaller.
3. Along the ramp (θ = 0): W sin(α + φ)/cos φ = **266.3 N**. Horizontal push (θ = −12°): W tan(α + φ) = 588.6 × tan 26.036° = **287.5 N**, the largest, because it presses the box onto the ramp.
4. Least pull: with θ = φ, cos(θ − φ) = 1, so F = W sin(α + φ) = **258.4 N at 14.04° above the ramp**.
5. Starting it down: the formula F_d = W sin(α − φ)/cos φ comes out negative, −21.6 N, so the push must be the other way: **a push of 21.6 N down the ramp** starts it down.
(ch:L16 to L21; f01:L122 to L133.)

**F01-P003 (worked, new; M4, M1).** A box is put on a board, and one end of the board is raised slowly. The box starts to slide when the board reaches 25°. (a) Find μs between box and board. (b) An 8 kg box of the same kind lies on the same board at 15°. What friction acts on it, and what is the most the board could give? (c) Would a 16 kg box start to slide at a different angle?
1. At 25° the box is about to slip down with no push: friction μs N = W sin α while N = W cos α. So μs = tan 25° = **0.466**. The friction angle is 25°.
2. At 15°: W = 78.48 N; N = W cos 15° = 75.8 N; friction needed W sin 15° = 20.3 N up the slope; most available μs N = 0.466 × 75.8 = 35.3 N. **Held; friction 20.3 N up the slope**, not 35.3 N (57 % of the limit).
3. In tan α = μs the weight does not appear: the 16 kg box also starts at **25°**. At 15° its friction is 40.6 N and its limit 70.7 N: both double.
Interpretation: at 15° the ramp's total push leans 15° from the normal, less than the friction angle of 25°. (f01:L134 to L148.)

**F01-P004 (practice; M2, M3).** A box of 25 kg (W = 245.25 N) on a plane at 35°, μs = 0.40. Find the push along the plane that just holds it and the push along the plane that starts it up; then the same two for a horizontal push.
Hints: (1) "Is 35° steeper than the friction angle? Find φ = tan⁻¹ μs first." (2) "Along the plane: W sin α ∓ μs W cos α. Horizontal: W tan(α ∓ φ)."
Solution: φ = 21.80°, so it would slide by itself. Along: N = 200.9 N, μs N = 80.36 N, W sin α = 140.67 N; holds at **60.3 N**, starts up at **221.0 N**. Horizontal: holds at W tan 13.20° = **57.5 N**, starts up at W tan 56.80° = **374.8 N** (ch:L22 to L25; f01:L149 to L157).

**F01-P005 (practice; M1, M2).** A box of 15 kg on a ramp at 10°, μs = 0.35, μk = 0.30. It is pushed up along the ramp with 20 N; then, from rest again, with 90 N. In each case, is it held or does it slide, and what is the friction force (size and direction)? With 90 N, if it moves, find its acceleration and its speed after it has moved 1.5 m. What push along the ramp would just start it up?
Hints: (1) "N = W cos α, and the most friction can give is μs N." (2) "Friction needed = W sin α − push; its sign tells you which way friction acts."
Solution: W = 147.15 N; N = 144.9 N; limit 50.7 N; W sin α = 25.6 N. With 20 N: needed 5.6 N up the slope, less than 50.7 N: **held, friction 5.6 N up the slope**. With 90 N: needed 64.4 N down the slope, more than 50.7 N: **slides up; friction μk N = 43.5 N down the slope**; a = (90 − 25.552 − 43.474)/15 = 20.974/15 = **1.40 m/s² up the slope**; after 1.5 m, v = √(2 × 1.398 × 1.5) = **2.05 m/s** (1.46 s). It would start at 25.6 + 50.7 = **76.3 N** (ch:L26 to L31; f01:L158 to L171, L298 to L302).

**F01-P006 (practice, new; M3).** A sledge of 35 kg on a snow slope at 10°, μs = 0.15 (a teaching value). (a) A rope pulls at 30° above the slope. What pull starts it up, and what is the normal force then? (b) What is the least pull, and in which direction? (c) How does it compare with a pull along the slope?
Hints: (1) "Resolve across the slope first: the rope lifts part of the weight." (2) "F = W sin(α + φ)/cos(θ − φ); it is least when θ = φ."
Solution: W = 343.35 N; φ = 8.53°. (a) F = 343.35 × sin 18.53°/cos 21.47° = **117.3 N**; N = 338.1 − 117.3 × sin 30° = **279.5 N**. (b) **109.1 N at 8.53° above the slope**. (c) Along the slope **110.3 N**: the 30° rope tilts too far (f01:L172 to L179).

**F01-P007 (practice, new; M4, M1).** Wooden blocks on a wooden ramp have μs = 0.62 (a teaching value). (a) What is the steepest slope a block stays on with no push? (b) A 2.5 kg block lies on this ramp at 30°. Is it held? What friction acts, and what is the most available?
Hints: (1) "The steepest slope is the friction angle: tan φs = μs." (2) "At 30°, find the friction that balance needs, W sin α, and compare it with the most friction can give, μs W cos α."
Solution: (a) tan⁻¹ 0.62 = **31.8°**. (b) W = 24.525 N; N = 21.24 N; needed W sin 30° = 12.26 N up the slope; limit 0.62 × 21.24 = 13.17 N: **held, friction 12.3 N up the slope, of a possible 13.2 N** (f01:L180 to L184).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; rotation of parameter sets is left to faculty, FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f01_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F01-P101 | LO1 | "A 30 kg box rests on a ramp at 25°. Between box and ramp μs = 0.55 and μk = 0.45. A worker pushes up along the ramp with 50 N. Is the box held, about to slip, or sliding? Give the size and direction of the friction force on the box." (b) "In a second test, a 20 kg box rests on a level floor with μs = 0.50 and is pushed along the floor with 98.1 N. Is it held, about to slip, or sliding?" | Held; 74.4 N; up the slope (f01:L188 to L190). (b) About to slip (f01:L422) | (1) "Find the friction that balance needs: W sin α minus the push." (2) "Compare it with the most friction can give, μs N." | If 146.7 N: "That is the most friction could give, μs N. Unless the box is on the point of slipping or sliding, friction is only what balance needs." If 120.0 N: "μk N applies only while the box slides." If 124.4 N: "Remember the 50 N push: friction need only make up W sin α − 50 N." If 174.4 N: "The push helps hold the box, so subtract it." If "down the slope": "Without friction the box would slip down (124.4 N down against 50 N up), so friction acts up." (f01:L191). (b) If "held": "On a level floor N = W. Work out the most friction can give, μs N, and compare it with the push." If "sliding": "The push is equal to the limit, not more than it." |
| F01-P102 | LO1 | "A 12 kg crate on a ramp at 8° (μs = 0.40, μk = 0.32) is pulled by a rope with 80 N at 30° above the ramp. Is it held, about to slip, or sliding? Give the friction force (size and direction) and, if it moves, its acceleration." | Sliding; 24.5 N down the slope; 2.37 m/s² up the slope (f01:L193 to L196) | (1) "The rope lifts the crate a little: N = W cos α − F sin θ." (2) "If it slides, friction is μk N against the sliding." | If 37.3 N or 1.30 m/s²: "The rope pulls partly away from the ramp, so N is less than W cos α: 116.6 − 40.0 = 76.6 N." If 30.6 N or 1.86 m/s²: "While sliding use μk = 0.32, not μs." If "up the slope" for friction: "Friction acts against the way the crate moves or would move. Find that way first." If "down the slope" for the acceleration: "The rope's 69.3 N along the ramp beats the weight's 16.4 N, so it moves up." (f01:L197, L198) |
| F01-P103 | LO2 | "A 50 kg block lies on a plane at 30°, μs = 0.20. Find the push along the plane that just keeps it from sliding down, and the push along the plane that starts it up." | 160.3 N; 330.2 N (f01:L199 to L201) | (1) "About to slip down, friction μs N acts up the slope and helps you." (2) "Starting up, friction acts down the slope and works against you." | If 245.25 N: "That is W sin α alone; friction μs W cos α = 84.96 N must be subtracted here" (holding) or "added here" (starting up). If 375.7 N or 473.8 N: "Along the plane the weight's part is W sin α and N = W cos α; sin and cos are swapped." If the two are swapped: "The smaller push holds it; the larger starts it up." (f01:L202) |
| F01-P104 | LO2 | "A 20 kg box on a ramp at 25° (μs = 0.30) is pushed horizontally toward the ramp. Find the horizontal push that starts it up the ramp, and the horizontal push that just stops it sliding down." | 174.8 N; 28.6 N (f01:L204) | (1) "A horizontal push also presses the box onto the ramp, so N grows." (2) "F = W tan(α + φ) and W tan(α − φ), with φ = tan⁻¹ μs." | If 150.3 N or 32.6 N: "W(tan α ± μs) leaves out the extra normal force from the push; use W tan(α ± φ)." If 136.3 N or 29.6 N: "Those are pushes along the ramp; this push is horizontal." (f01:L205 to L207) |
| F01-P105 | LO3 | "A 45 kg crate is on a ramp at 15°, μs = 0.36. You can start it up the ramp in one of four ways: a rope (a) along the ramp, (b) at 20° above the ramp or (c) at 35° above the ramp, or (d) a horizontal push towards the ramp. Which needs the least force? What pull does the rope at 35° need? What is the least possible pull, and at what angle above the ramp?" | (b); 261.1 N at 35° (f01:L211); 251.9 N at 19.8° (f01:L208 to L213) | (1) "The easiest direction is tilted above the ramp by the friction angle." (2) "The least pull is W sin(α + φs)." | If (a): "Tilting the rope a little lifts the crate and reduces friction." If (c): "At 35° you lift more than you save." If (d): "A horizontal push presses the crate onto the ramp, so it needs the most of the four." At 35°, if 267.8 N: "That is the pull along the ramp. Here the rope is at 35°."; if 326.9 N (f01:L420): "The rope also lifts the crate, so N is less than W cos α." If 15° for the angle: "The best angle is set by friction, φs = tan⁻¹ 0.36, not by the slope." |
| F01-P106 | LO3 | "Rubber pads on a steel ramp have μs = 0.45 (a teaching value). What is the steepest slope a pad stays on with no push? Does a pad stay on a ramp at 26°?" | 24.2°; no, it slides (f01:L214 to L219) | (1) "On the steepest slope the pad is about to slip: tan α = μs." (2) "Compare 26° with that angle." | If 25.8°: "0.45 is a tangent, not an angle in radians: α = tan⁻¹ 0.45." (f01:L220) If "yes": "Compare 26° with your steepest slope: friction cannot hold a pad on a steeper ramp." If "it depends on the pad's mass": "The weight cancels: every pad starts to slide at the same slope." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FF-15:

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| force | 0.05 N | 0.01 (exceptions below) | three-figure rounding, g = 9.8, φ rounded to 0.1° | μN when held (P101), W cos α for N under a rope (P102), W(tan α ± μ) (P104: 14 % off), along-ramp values for a horizontal push (P104: 3.3 % off) |
| acceleration | 0.005 m/s² | 0.01 | 2.37 for 2.366 | 1.30 and 1.86 (P102) |
| speed | 0.005 m/s | 0.01 | 2.05 | |
| time (no field in this revision) | 0.005 s | 0.01 | | |
| angle | 0.05° | 0.002 | 24.2° for 24.23°, 19.8° for 19.80° | 25.8° (P106), 20° for the least-pull angle of P105 (0.2° off) |
| coefficient | 0.0005 | 0.005 | 0.466 for 0.4663 | |

Exceptions for force fields: F01-P006 `Fmin` and `Falong` use 0.05 N + 0.3 %, because 1 % cannot tell the least pull (109.1 N) from the pull along the slope (110.3 N); φ rounded to 0.1° is still accepted. F01-P002 `Fdown` uses 0.2 N + 1 %, because this small difference is sensitive to the rounding of φ: 21.17 N (φ = 14.0°, f01:L424) is accepted and 20.9 N (cos φ left out) is not.

The window is centred on the unrounded value, never on the printed one; the printed value always falls inside it, because atol is at least half of the last printed digit. A common-slip sentence is shown when a wrong answer lies within the field's tolerance of the slip value, and if two slips qualify the nearer one wins. A state is chosen from held, about to slip, sliding in every item and problem (and a direction from "up the slope", "down the slope"); numbers are entered as sizes, and a direction is part of the answer, marked separately. Multiple choice (P105 part 1) is marked on the exact option. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.1 heading 9, draft): "Friction gives only what is needed, up to μN. Find which way the block would slip, then which way friction acts, then how much."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Normal force | N = W cos α − F sin θ | block touching the ramp (N > 0) |
| Friction needed | F_need = W sin α − F cos θ, up the slope if positive | block at rest |
| States | held if |F_need| < μs N; about to slip if = μs N; sliding if > μs N, then friction μk N against the sliding | μk ≤ μs |
| Sliding | a = (F cos θ − W sin α ∓ μk N)/m; v = √(2 a s) from rest | constant forces; − μk N sliding up, + μk N sliding down; a and s as sizes in v |
| Friction angle | tan φs = μs; steepest slope with no push = φs | any mass |
| Starting it up | F = W sin(α + φs)/cos(θ − φs); along the ramp W(sin α + μs cos α); horizontal W tan(α + φs) | θ above φs − 90° and below the vertical |
| Holding it | F = W sin(α − φs)/cos(θ + φs); along the ramp W(sin α − μs cos α); horizontal W tan(α − φs) | θ below 90° − φs and below the vertical; a negative value means it stays by itself |
| Least pull | W sin(α + φs) at θ = φs | α + φs below 90° |

- **Limitations** (FE2, FE3): one coefficient at rest and one while sliding, independent of speed and area; a rigid block that does not tip; every run starts at rest. The coefficients are teaching values. No statement about safety, strength or wear.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Power screws and screw jack (F02), linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the ramp and crate with the force arrows; instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip (state badge; in More: N, friction needed, limit) right; no parameter panel. Mobile: stage, instruction, state sentence, observation, controls, More. Essential controls: Play (A001, A002), Reset this, the activity's handle, More, Next. Advanced (More): numbers, equations, the table of runs tried, the efforts, scrubber, playback rate, Undo |
| Parameter schema | No numeric input in the Experiment. A001 slope by drag or keys (0.5°); A002 push by drag or keys (10 N); A003 rope angle by drag or keys (1°). Each release or key step commits one case; hidden effective values (m, μs, μk, g, L, mode) are listed in More and exported |
| Diagram | Ground and ramp in the ground token; the crate as a square block in the input token with "40 kg"; the ramp's slope marked with its angle; the crate drawn at s(t) from `query(t)`; arrows from the run's outputs only (FA2); the renderer computes nothing (master U7, A3). Text alternative from the model, for example: "Ramp at 15.0°. The crate is held. Weight 392.4 N down; the ramp pushes 379.0 N at right angles; friction 101.6 N up the slope, of a possible 113.7 N." |
| Visualization policy (U7) | `2d-only` on the one experiential surface: every force lies in one plane and nothing is hidden behind anything; a third dimension would add nothing to an objective (plan 6.1 heading 10). No 3D dependency or asset |
| Plot | None in the Experiment. The table of runs tried (More) is the accessible numeric alternative: slope or push or rope angle, state, N, friction needed, limit, friction, acceleration, with units in headers |
| Playback | Model time and screen time are distinct (U4). Play releases a sliding crate at real speed (More: "Slowed 4 times"); the crate stops at the end of its run with the sentence of 2.6. A held crate: Play shows the held sentence and nothing moves. Section change, hidden tab or unmount pauses (U4). Reduced motion: no transitions; playback stays learner-controlled |
| Construction | Not applicable: no graphical construction method is taught in F01 (L3). The friction-angle wedge (C5) is a drawn figure, not a construction task |
| Compare, feedback, saved observation | The table of runs tried compares immutable runs of one activity with the changed input named (U5). The learner may save an observation (text) with the current run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F01"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-xy-ccw-v1"; `parametersSI` (every key of 2.2 present for the run's mode, including hidden effective values); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, "g as given", "classification band 1e-12 (W + |F|) N", "angle tolerance 1e-12 rad", "query cap 60 s"); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5 as a Numeric with its status and, where not valid, its reason; omitted quantities absent, not zero); `events` (`end-of-run` with its time, sliding runs only); `sampling` (coordinate "t", unit "s", start 0, end t_end, intervals 100, endpoints included, step); `cursor` (t and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,mass_kg,slope_rad,mu_static,mu_kinetic,effort_mode,applied_force_N,effort_angle_rad,gravity_m_per_s2,state,normal_N,friction_needed_N,friction_limit_N,friction_N,acceleration_m_per_s2,effort_start_up_N,effort_start_up_status,effort_limit_down_N,effort_limit_down_status,least_effort_N,least_effort_angle_rad,status,reason`. (2) The motion of one sliding run at the export grid plus the cursor row marked in `row`: `row,t_s,s_m,v_m_per_s,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason` (or the effort's own status column). Values come from the model, never from the page.

**Print record:** objective, inputs (m, α, μs, μk, F, θ), the free-body drawing at the cursor, the learner's observation, results (state, N, friction, limit, efforts), assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f01 output; the chapter output prints three or four decimals and is cited where it holds the number (finding 5.5-F2). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ W for every force (N) of the case, 1 × 10⁻⁹ g for accelerations, 1 × 10⁻¹² rad for angles, 1 × 10⁻⁹ s for times, 1 × 10⁻⁹ m for positions, 1 × 10⁻⁹ m/s for speeds; states, statuses, codes and events must match exactly. In `draft/fixtures.json` every numeric expected entry carries its own `atol` and `rtol`, with the formulas above evaluated for that case. Inputs are SI; where an angle is written in degrees the input is that value times π/180 in double precision; "tan 25°" means the double `Math.tan(25 π/180)`. Unless stated: g = 9.81, L = 2, mode `given`, θ = 0, F = 0.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F01-F0 | Starter hand-check: m = 10, α = 30°, μs = μk = tan 30° = 0.577350269189626 | W = 98.1; N = 84.9570921112534; F_need = 49.05; state `impending-down`; F_f = 49.05; φs = π/6. Also μs = μk = 0.5: `sliding-down`, F_f = 42.4785460556267, a = −0.657145394437327; μs = μk = 0.6: `held`, F_f = 49.05 of 50.9742552667521 | ch:L33; f01:L223 to L235 | Starter check kept; executed 22 December 2026, correct |
| F01-F1 | Preset: m = 40, α = 20°, μs = 0.3, μk = 0.25; queries t = 0.5, 1, t_L | W = 392.4; φs = 0.291456794477867 rad (16.6992442339936°); N = 368.73538439639; F_need = 134.208704240992; limit 110.620615318917; `sliding-down`; F_f = 92.1838460990976; on ramp −92.1838460990976; R = 380.083734442262, tilt 14.0362434679265° (= atan μk); a = −1.05062145354737; run `event-limited`, end-of-run t_L = 1.95122280543728, v_L = −2.04999654004329; s(0.5) = −0.131327681693421, v(0.5) = −0.525310726773685; s(1) = −0.525310726773685, v(1) = −1.05062145354737; s(t_L) = −2 | ch:L3, L4, L9; f01:L6 to L12, L292 to L296 | Ordinary nominal case, slide |
| F01-F2 | Preset, θ = 0 | F_u = 244.82931955991, N_u = 368.73538439639; F_d = 23.5880889220753 | ch:L5, L6; f01:L13, L14 | Efforts along the plane |
| F01-F3 | Preset | F_min = 234.50395766729 at 0.291456794477867 rad, N there 301.351168003755; F_hu = 292.47789423026; F_hd = 22.6308348477096 | ch:L7, L8; f01:L15, L16 | Least and horizontal efforts |
| F01-F4 | Preset with θ = π/2, F = W cos α = 368.73538439639; and F = 368.73538439639 − 1e−6 | First: run `infeasible`, `f01.contact-lost` (N is zero within the band, so the normal force and friction are omitted from the outputs, 2.5). Second: `sliding-down`, N = 9.99999997475243e−7 | ch:L10; f01:L17, L18, L281 to L284 | Contact boundary, both sides |
| F01-F5 | Preset with θ = π/2, F = 300 | `sliding-down`; N = 68.7353843963905; limit 20.6206153189171; F_f = 17.1838460990976; a = −2.92562145354737; t_L = 1.16928648409473, v_L = −3.42088962321053. Efforts at θ = π/2: F_u `infeasible` `f01.lifts-before-moving-up`; F_d `unsupported` | f01:L19 to L25 | Pull straight off; misconception M-d |
| F01-F6 | Entry: m = 40, α = 15°, μs = 0.3, μk = 0.25 | N = 379.02929423583; F_f = 101.560593298229; limit 113.708788270749; `held`; R = 392.4 tilted 15°; F_u = 215.269381568978; F_d = −12.14819497252 | ch:L11, L13, L14; f01:L26 to L30 | Held case, friction not μN; stays by itself |
| F01-F7 | As F6 with α = 10° and α = 0 | 10°: N = 386.43856228199, F_f = 68.1395449165035, limit 115.931568684597, `held`. 0°: `held`, no friction needed, F_f = 0, limit 117.72 | ch:L12; f01:L31 to L36 | Held cases; zero friction |
| F01-F8 | As F6 with α = atan 0.3 = 0.291456794477867 | `impending-down`; N = 375.85103432078; F_f = limit = 112.755310296234; tilt = φs | f01:L37 to L39 | Angle of repose boundary |
| F01-F9 | Preset with F = W sin α = 134.208704240992 | `held`, no friction needed; N = 368.73538439639 | f01:L40 to L42 | Friction changes direction |
| F01-F10 | Preset with F = F_u (θ = 0); with F = F_d (θ = 0); with F = F_min at θ = φs; modes `start-up` (θ = 0) and `limit-down` (θ = 0); F = F_u ± 3.186e−10 and ± 1e−6 | `impending-up` (F_f = −110.620615318917); `impending-down` (F_f = 110.620615318917); `impending-up` (N = 301.351168003755, F_f = −90.4053504011264); the two modes give the same states and forces as the `given` runs; ± half the band: `impending-up`; −1e−6: `held`; +1e−6: `sliding-up` | f01:L43 to L51, L275 to L280 | Mode equivalence; classification band |
| F01-F11 | A001 sweep: preset with α = 0° to 30° in 0.5° steps | `held` for every α ≤ 16.5°, `sliding-down` for every α ≥ 17°; the nine rows printed, e.g. 17°: a = −0.522829009330703, t_L = 2.76598714506626; 30°: a = −2.78107269721866 | f01:L54 to L64 | Activity A001 |
| F01-F12 | A002 sweep: preset with F = 0 to 300 in 10 N steps | 0 to 20 N `sliding-down` (a = −1.05062145354737, −0.80062145354737, −0.55062145354737); 30 to 240 N `held` with F_f = 104.208704240992 down to −105.791295759008 (sign change between 130 and 140 N); 250 to 300 N `sliding-up` (a = 0.590186241497749 to 1.84018624149775) | f01:L65 to L97 | Activity A002 |
| F01-F13 | A003 sweep: preset, mode `start-up`, θ = 0° to 50° in 1° steps | every F_u valid; least of the 51 at 17°, 234.507188450571 (exact least 234.50395766729, difference 0.00323078328048609); falls to 17°, rises after; rows at 0, 10, 16, 17, 18, 25, 30, 40, 50° as printed | f01:L98 to L109 | Activity A003, hold mark |
| F01-F14 | P001 = F1 and F2 | as F1, F2; μk N = 92.1838460990976; μs W cos α = 110.620615318917 | ch:L3 to L9; f01:L112 to L121 | Worked case |
| F01-F15 | P002: m = 60, α = 12°, μs = μk = 0.25; θ = 25° and θ = 0 | W = 588.6; φ = 14.0362434679265°; no rope: `held`, F_f = 122.376821215333, limit 143.93441944798; θ = 25°: F_u = 263.163189828969, N_u = 464.520107952262, F_d = −26.9250127908392, N_d = 587.116679894929; θ = 0: F_u = 266.311240663313, F_d = −21.5575982326463; F_min = 258.359852833911, N there 513.07620940055; F_hu = 287.540444241221, F_hd = −20.9271566834823 | ch:L16 to L21; f01:L122 to L133 | Worked case |
| F01-F16 | P003: μs = μk = tan 25° = 0.466307658154999; m = 8 and 16 at α = 15° and 25° | 8 kg, 15°: N = 75.8058588471661, F_f = 20.3121186596458, limit 35.3488525134504, `held`; 16 kg, 15°: F_f = 40.6242373192917, limit 70.6977050269008, `held`; 25°: `impending-down` for both (F_f = 33.1670811814101 and 66.3341623628202); share of limit at 15° 0.57461889751349 | f01:L134 to L148 | Worked case; mass independence |
| F01-F17 | P004: m = 25, α = 35°, μs = μk = 0.4 | W = 245.25; φ = 21.8014094863518°; F_u = 221.028436559844, N_u = 200.897038861875; F_d = 60.3108054703439; F_hu = 374.801406932122; F_hd = 57.5165031227317; no push `sliding-down`, a = −2.41243221881376 | ch:L22 to L25; f01:L149 to L157 | Practice case |
| F01-F18 | P005: m = 15, α = 10°, μs = 0.35, μk = 0.3; F = 0, 20, 90; L = 1.5 for F = 90 | N = 144.914460855746; limit 50.7200612995112; F = 0: `held`, F_f = 25.5523293436888; F = 20: `held`, F_f = 5.5523293436888; F = 90: `sliding-up`, F_f = −43.4743382567239, a = 1.39822215997249, t_L = 1.46478045677804, v_L = 2.04808849416168; F_u = 76.2723906432001; F_d = −25.1677319558224 | ch:L26 to L31; f01:L158 to L171, L298 to L302 | Practice case |
| F01-F19 | P006: m = 35, α = 10°, μs = μk = 0.15; θ = 30° and 0 | W = 343.35; φ = 8.53076560994813°; θ = 30°: F_u = 117.257369097262, N_u = 279.505057448111, F_d = 11.2537984998206; θ = 0: F_u = 110.342163101452, F_d = 8.90204050242929; F_min = 109.121376345149, N there 321.946627605331 | f01:L172 to L179 | Practice case |
| F01-F20 | P007: m = 2.5, α = 30°, μs = μk = 0.62 | φs = 31.7989128242944°; N = 21.2392730278134; F_f = 12.2625; limit 13.1683492772443; `held` | f01:L180 to L184 | Practice case |
| F01-F21 | P101: m = 30, α = 25°, μs = 0.55, μk = 0.45, F = 50; second case (P101 (b)): m = 20, α = 0, μs = 0.50, μk = 0.45, F = 98.1 | N = 266.726381724886; F_f = 74.3765544302879; limit 146.699509948687; `held`; slips μk N = 120.026871776199, W sin α = 124.376554430288. Second case: N = 196.2, `impending-up` | f01:L187 to L191, L422 | Assessment answer |
| F01-F22 | P102: m = 12, α = 8°, μs = 0.4, μk = 0.32, F = 80, θ = 30° | N = 76.5743570522577; F_need = −52.8985748577362; limit 30.6297428209031; `sliding-up`; F_f = −24.5037942567225; a = 2.36623171675114; slips 37.3037942567225 N, 1.29956505008448 and 1.85573600306943 m/s² | f01:L192 to L198 | Assessment answer |
| F01-F23 | P103: m = 50, α = 30°, μs = 0.2 | F_u = 330.207092111253; F_d = 160.292907888747; N = 424.785460556267 | f01:L199 to L202 | Assessment answer |
| F01-F24 | P104: m = 20, α = 25°, μs = 0.3 | F_hu = 174.803181140746; F_hd = 28.6251276573278; slips: along 136.262979298502 and 29.572426608548, W(tan α ± μs) 150.349562530011 and 32.6295625300107 | f01:L203 to L207 | Assessment answer |
| F01-F25 | P105: m = 45, α = 15°, μs = 0.36 | F_u at θ = 0, 20°, 35°, −15°: 267.762531626019, 251.93594755207, 261.068841052653, 306.802903478888; F_min = 251.934395377023 at 19.7988763545249° | f01:L208 to L213 | Assessment answer |
| F01-F26 | P106: μs = μk = 0.45; m = 1, α = 26° | φs = 24.2277453179542°; `sliding-down`, a = −0.332694632613177 | f01:L214 to L220 | Assessment answer |
| F01-F27 | Preset with θ = −80° | F_u `singular`, `f01.push-into-surface` (θ ≤ φs − 90° = −73.3007557660064°); F_d = 50.2847291568023, N_d = 418.256175528128; at θ = φs − 90° + 0.1°: F_u = 134360.938748967 (valid, near-singular) | f01:L236 to L240 | Singular effort |
| F01-F28 | Preset with θ = 80° and θ = 75° | θ = 80°: F_u `infeasible` (formula 521.923419247104, N_u −145.258845356798), F_d `unsupported`; θ = 75°: F_u `infeasible`, F_d `unsupported`; the start-up limit lifts the crate from θ = 90° − α = 70° | f01:L241 to L247 | Infeasible and unsupported efforts; vertical-pull boundary |
| F01-F29 | m = 40, α = 60°, μs = 1.5; α = 60°, μs = tan 30°; α = 59.9°, μs = tan 30° | F_min `infeasible` `f01.least-pull-lifts` and F_hu `singular` for the first two (α + φs ≥ 90°); third: F_min = 392.399402340774 valid | f01:L248 to L251 | Least-effort domain boundary |
| F01-F30 | Smooth: μs = μk = 0, m = 40, α = 0 and α = 10° | 0°: `held`, no friction needed; 10°: `sliding-down`, F_f = 0, a = −1.70348862291259 (= −g sin α), t_L = 1.53235848324062, v_L = −2.61035524242398; F_u = F_d = 68.1395449165035, and the state at that force is `held`, no friction needed | f01:L252 to L263 | Zero friction; smooth sentence |
| F01-F31 | Level floor: m = 40, α = 0, μs = 0.3 | F_u = 117.72; F_d = −117.72; F_u + F_d = 0 | f01:L264 to L267 | Symmetry property |
| F01-F32 | m = 0.1, 40, 1000 at α = 15°, preset μ | `held` for all three; F_f/limit = 0.893163974770409 for all three | f01:L268 to L271 | Mass independence property |
| F01-F33 | Preset with g = 9.78 and 9.84 | N = 367.607753251447, a = −1.04740854390349; N = 369.863015541334, a = −1.05383436319125 | f01:L272 to L274 | Gravity range ends |
| F01-F34 | A001 held slopes; α = φs | greatest reaction tilt over the held slopes 16.5° (< φs); tilt at α = φs equals φs | f01:L285 to L287 | Friction-angle property |
| F01-F35 | Preset run: queries t = −0.01, t = t_L, t = t_L + 0.001; entry run: query t = 10, t = 60, t = 60.001 | Preset: −0.01 and t_L + 0.001 `unsupported`, `f01.time-out-of-range`; t_L valid (endpoint included). Entry: s = 0, v = 0 at 10 and 60; 60.001 `unsupported` | f01:L297, L304; rule (2.8) | Query domain |
| F01-F36 | Preset with μk = 0.35 | `invalid-input`, `f01.kinetic-above-static` | by rule (2.2) | Cross-field constraint |
| F01-F37 | Preset with, one at a time: m = 0; m = −1; m = 1000.5; α = −0.01; α = π/3 + 0.01; μs = −0.1; θ = π/2 + 0.001; F = 100 001; g = 9.7; L = 0 | m = 0, −1: `f01.mass-not-positive`; μs = −0.1: `f01.mu-negative`; the others `f01.out-of-range` with the field | by rule (2.2, 2.6) | Single-field domains |
| F01-F38 | Preset with F = NaN; without `slopeRad`; with an extra key `mu`; mode `start-up` with `effortN` present | `invalid-input`, `f01.not-valid` | by rule (master S2) | Non-finite, missing, unknown keys; mode schema |
| F01-F39 | Preset, mode `start-up`, θ = −80°; mode `start-up`, θ = 80°; mode `limit-down`, θ = 80° | runs `singular` `f01.push-into-surface`; `infeasible` `f01.lifts-before-moving-up`; `unsupported` `f01.steep-pull-hold-not-given`; no state | f01:L237, L242, L243; rule (2.6 iii) | Effort status carried to the run |
| F01-F40 | The Experiment presets | slowest slide a = −0.522829009330703 (A001 at 17°), 2 m in 2.76598714506626 s < 60 s; export step for the preset 0.0195122280543728 s | f01:L288, L289, L297 | Sampling policy |
| F01-F41 | Candidate entry `perWeight` (2.7), θ = −α (horizontal) in every case: (i) α = atan(0.006/(π × 0.027)) = 0.0706179077427033 rad (4.04610807170111°, F02's preset lead angle), μs = 0.15; (ii) α = 20°, μs = 0.3; (iii) μs = 0.15 with α = 0, α = atan 0.15 and α = 30°; (iv) α = 60°, μs = 1.5 | (i) F_hu/W = 0.223102723682487, F_hd/W = −0.0784322774269056, F_min/W = 0.217749313965468, no push `held`; (ii) F_hu/W = 0.745356509251426, F_hd/W = 0.0576728716812172, no push `sliding-down`; W = 392.4 times these equals F3's F_hu and F_hd with difference 0; (iii) α = 0: held, no friction needed, F_hu/W = 0.15, F_hd/W = −0.15; α = atan 0.15: `impending-down`, F_hd/W = 0, F_hu/W = 0.30690537084399; α = 30°: `sliding-down`, F_hu/W = 0.796312997729362, F_hd/W = 0.393290327704174; (iv) F_hu `singular` `f01.push-into-surface`, F_hd/W = 0.0644930218088953, `sliding-down` | f01:L385 to L398 | Consumption contract offered to F02 (5.5-F19). 108 N·m times the ratios of (i) prints 24.0950941577086 and −8.4706859621058 N·m (f01:L393), the same 15 digits as F02's thread torques (f02:L10, L13) |

Coverage of the template's categories: ordinary source-style cases F14 to F26 (new numbers, no source); independently derived nominal F0, F1 to F3, F6; limit and zero F7 (α = 0), F9 (zero friction), F30 (μ = 0), F31; invalid cross-field F36, F38 (mode schema); invalid single-field F37, F38; singular, branch and event: singular F27, F39; infeasible F4, F28, F29; unsupported F28, F39; event `end-of-run` F1, F5, F18, F30, F35; no branches exist (2.6); boundaries on both sides F4, F8, F10, F29; symmetry and property F31 to F34 and the properties of 5.2; work and energy F1, F18 and 5.2; grid convergence: not applicable (no numerical method in the model), replaced by the route agreement of 5.2 and the sampling bound F40; exact and approximate agreement: not applicable (no short form in F01); consumption contract F41 (the per-unit-weight entry of 2.7).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f01_reference.py`, exit 0, output byte-identical on a second run. Every state was found by route A (plane axes) and route B (world-frame vectors) with the same result. Largest disagreement between routes, per quantity (f01:L307 to L323): normal force, friction needed, friction and acceleration, plane axes against world-frame vectors, 2.4 × 10⁻¹⁶ of W or g or better; normal force at a limit, (1) against the closed form (6), 7.4 × 10⁻¹⁴; effort to start up, closed form against vector balance and against bisection, 1.1 × 10⁻¹³ (worst at the near-singular case F27); effort at the point of slipping down and its normal, 3.3 × 10⁻¹⁶; least effort against a golden-section search, 1.9 × 10⁻¹⁶; horizontal efforts, 2.3 × 10⁻¹⁶; the vertical-pull boundary, bisection against 90° − α, 2.2 × 10⁻¹⁶ rad; the slide over the run length, closed form against time stepping, 8.3 × 10⁻¹² in time and 8.6 × 10⁻¹² in speed. The direction of least effort found by search differs from φs by 1.9 × 10⁻⁸ rad, limited by the flatness of the minimum, as the chapter plan explains for its own search (appendix B): it is not used as a fixture value. Section 8 of f01 output confirms that 53 of 53 cited chapter values print the same digits as this script (f01:L328 to L381).

**Executed for revision 0.3** (24 December 2026, the same machine, `py -3.11 -B`): `reference/f01_reference.py`, exit 0, output byte-identical on a second run. Sections 9 and 10 were appended after section 8 (f01:L382 to L411); lines 1 to 381 are unchanged from revision 0.2, so every earlier citation of this file and of the sibling files still holds. Section 9: the per-unit-weight efforts of route A and route B print the same 15 digits in both cases (f01:L386, L390); 392.4 N times the ratios minus section 1's horizontal efforts is 0 N (f01:L394); 108 N·m times the ratios at F02's preset lead angle prints 24.0950941577086 and −8.4706859621058 N·m (f01:L393), the same digits as F02's thread torques (f02:L10, L13). `reference/make_fixtures.py` imports the reference module, computes every expected value by route A and looks each one up on its output line; it wrote `draft/fixtures.json` (fixtures F01-F0 to F01-F41, 653 sources, of which 150 are rules), a second run gave a byte-identical file, the file parses as JSON, and every full-precision value quoted in 5.1 is in it. The manuscript check (`check_answers.py` of the coordinating session, against f01 output and ch output) found 41 of 41 numeric answer fields and 28 of 28 bold answers; a scan of every other number in the learner text found each one in the two outputs (the only exception is the tolerance 0.0005 of the answer rule). These are runs of reference scripts and text checks, not tests of an application.

**Executed for the audit repair** (24 December 2026, the same machine, `py -3.11 -B`): `reference/f01_reference.py` with section 11 appended (f01:L412 to L424; lines 1 to 411 are unchanged, so every earlier citation holds), exit 0, output byte-identical on a second run. `reference/make_fixtures.py` rewrote `draft/fixtures.json` with per-entry tolerances; a second run gave a byte-identical file that parses as JSON. The manuscript check found 42 of 42 numeric answer fields and 28 of 28 bold answers in the two outputs. These are runs of reference scripts and text checks, not tests of an application.

**Property tests** (to be written in T2, not executed): the friction on the ramp is always −F_f (FR4); while held |F_f| < μs N and the reaction tilt is below φs; on the point of slipping |F_f| = μs N; contact is lost exactly where N crosses zero (plan 6.1 heading 10); F_d ≤ F_u for every valid θ, and every F between them is held; F_u at θ = φs equals F_min, and F_u(θ) is larger for every other valid θ (except α = φs = 0, where F_u = 0 in every direction); scaling m scales every force and leaves every state, angle and acceleration unchanged; at α = 0, F_u = −F_d; s(t_L) = ±L and ½ m v_L² = m |a| L; the three modes give the same states and forces at the same applied force.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; every friction force in a sentence carries "up the slope" or "down the slope" (FR2); no sentence calls a held friction force μN (plan 9.2).

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 counts, arrows without numbers); A001 to one held and one sliding slope, the observation; A002 through the three kinds of run, the friction arrow turning round; A003 across φs, the hold mark; handle limits; keyboard-only route (arrow keys, Space for Play); mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3, C4, C7 | A001, A002 | P001, P003; P005, P007 | P101, P102 | F0, F1, F4 to F12, F14, F16, F18, F20 to F22, F30, F32 |
| LO2 | C6 | A002, A003 | P001, P002; P004, P005, P006 | P103, P104 | F2, F3, F6, F10, F12, F13 to F15, F17 to F19, F23, F24, F27 to F29, F31, F39 |
| LO3 | C5, C6 | A001, A003 | P002, P003; P006, P007 | P105, P106 | F3, F8, F11, F13, F15, F16, F19, F20, F25, F26, F29, F34 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0) and its reference script. The plan is not edited; each is for the plan's next draft or for faculty.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1, W2, P1, P2; master L4 reserves `<topicId>-Pnnn` for problems, so "F01-P1" and "F01-P001" could be read as one ID | 6.1 heading 8; master L4 | This file uses F01-P001 to F01-P007 (worked and practice) and F01-P101 to F01-P106 (assessment), with a mapping (3.4) |
| 5.5-F2 | The chapter output prints three or four decimals, too few for a 1e−9 relative fixture tolerance (for example ch:L9 prints the acceleration to four decimals) | appendix B | `reference/f01_reference.py` prints full precision and checks 53 cited chapter values at their printed digits (f01:L328 to L381) |
| 5.5-F3 | Master L2 asks for one worked and one practice case per distinct method. In the plan the rope-at-an-angle method and the least pull are worked (W2) but never practised; the friction-angle method (LO3, steepest slope from μs and μs from a slope) has no case at all; the speed after a distance appears only in the preset table | 6.1 headings 6, 8 | Added worked P003 (friction angle), practice P006 (rope and least pull) and P007 (friction angle); the speed after a distance added to P001 and P005, the horizontal push to P002 |
| 5.5-F4 | The chapter script's state function has no "on the point of slipping" state: it returns "at rest, friction holds" when \|F_need\| equals μs N exactly (`abs(need) <= mus * N`), while FR3 names three states. It also compares without a band, so an exact boundary built in floating point could land on either side | `ch05_reference.py` `f01_state`; FR3 | Three states with an explicit classification band b = 1e−12 (W + \|F\|) (2.6); fixtures F8, F10 on and beside the boundary |
| 5.5-F5 | The plan's start-up formula F = W sin(α + φ)/cos(θ − φ) needs contact at the limit, which fails for every pull at or beyond the vertical (θ ≥ 90° − α), whatever μ (N_u = W cos φ cos(α + θ)/cos(θ − φ)). At θ = 90° the formula gives 816.1 N while contact is already lost at 368.7 N (f01:L24; ch:L10). The plan gives the singular side (θ ≤ φ − 90°, FM3) but not this one | 6.1 heading 5; FM3 | `infeasible` `f01.lifts-before-moving-up` (2.6); derivation (6); fixtures F5, F28 |
| 5.5-F6 | The holding formula F = W sin(α − φ)/cos(θ + φ) and the sentence "a negative value means the block stays by itself, and its size, taken the other way, is what starts it down" hold only while θ < 90° − φ (and below the vertical); beyond that the denominator changes sign and the formula stops meaning the holding force. The least force W sin(α + φ) needs α + φ < 90° | 6.1 heading 5 | Domains stated (2.4); `unsupported` and `infeasible` statuses with sentences (2.6); fixtures F28, F29 |
| 5.5-F7 | The constraint μk ≤ μs is not stated. Without it a block that just breaks free would at once be slowed below its own balance and the from-rest slide of heading 5 is not consistent | 6.1 heading 5; FS, FM3 | Cross-field constraint and invalid state `f01.kinetic-above-static` (2.2, 2.6); fixture F36 |
| 5.5-F8 | FS3 defines θ but not its range, nor whether F is signed; heading 5's "size, taken the other way" needs a signed F or a second direction. The horizontal push is not given as a value of θ | FS3; 6.1 heading 5 | θ ∈ [−90°, 90°], F signed along its line, horizontal toward the ramp is θ = −α (2.1, 2.2) |
| 5.5-F9 | The example sentence of FR3, "Held. Friction 101.6 N of a possible 113.7 N.", gives no direction, against FR2 (which way friction acts is stated before its size) | FR2, FR3 | Sentences carry "up the slope" or "down the slope" (2.6) |
| 5.5-F10 | Activity 3 swings the rope on the 20° ramp, where the crate slides with no rope. The plan does not say what force the crate feels while the learner swings the rope, or how the run is defined | 6.1 heading 7 | Effort mode `start-up`: the model sets F to F_u at the chosen angle (2.2, 2.6); the run is about to slip up |
| 5.5-F11 | The released slide ("after 2 m its speed is 2.05 m/s") needs a run length, an end-of-run event and a time range, none of which the plan gives; FM3 lists no event | 6.1 headings 6, 7; FM3 | Input `runLengthM`, event `end-of-run`, query policy (2.2, 2.6, 2.8) |
| 5.5-F12 | The plan's activities all use the one crate (40 kg); W2 (60 kg on 12°) cannot open in the Experiment without a second crate, which the entry rules (FA4, X1) do not discuss | 6.1 headings 7, 8 | P002 has no lab link unless faculty and FD-2 allow a second preset (3.4) |
| 5.5-F13 | FL1 gives θ two meanings in the family (the force angle in F01, the angle of wrap in F05 to F07); a learner meets both within this chapter | FL1; O-02 | Kept as the plan has it; listed for FF-2 |
| 5.5-F14 | Master L1 asks the Introduction for an estimated effort; the plan gives none ("No measured figure exists") and master U2 forbids inventing one | section 6 "Difficulty and time"; master L1, U2 | No duration shown (1.1, 3.1); for the owner |
| 5.5-F15 | No model domain (ranges of m, α, μ, F, θ, g), no step for the Experiment handles beyond "steps of 10 N" and no marking tolerance (FF-15 open) are given | 6.1 headings 5, 7, 9; FF-15 | Proposed in 2.2, 2.3 and 3.6 as `[New]` |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F16 | LO2 has three directions (along, at an angle, horizontal); P103 assesses along the plane, P104 horizontal; a rope at an angle is assessed only through P105 (LO3) | — | Accepted; faculty may add an item (FF-15) |
| 5.5-F17 | Between the sliding and the static friction angles (14.04° and 16.70° for the preset) a moving crate would keep sliding while a crate at rest stays. The model starts every run at rest and cannot show this | — | Stated as a limitation (1.2, 3.7); for faculty (FF-1) |
| 5.5-F18 | The slow-motion factor 4 and the force scale (400 N at 40 % of the ramp length) are unmeasured proposals | — | Kept as `[New]` |

Reconciliation findings of revision 0.3, from the sibling specifications (merged on `integration/wave1-2026-12-22`) and the chapter plan. No file of another topic is edited; statements there that this revision makes stale are for their owners.

| ID | Finding (source) | Disposition in this file |
|---|---|---|
| 5.5-F19 | F02 5.5-F8, WD-2, WD-3 and fixture F02-F35: F02 needs item 3 (the no-push state) as well as items 2 and 4; F01's input is a mass of at most 1000 kg with g, not a load in newtons (F02's preset is 8000 N, its P004 25 kN); F01's slope domain ends at 60°; F01 has μs and μk, F02 one μ | — | **Adopted:** F02's row lists items 2, 3 and 4 (2.7); the candidate entry `perWeight` gives the efforts and the no-push state per unit weight, so a consumer multiplies by its own load and no mass cap applies; fixture F41 checks it at F02's preset lead angle against F02's own torques (5.2). **Kept:** the 60° slope bound, which F02 already applies to λ (its WD-3); the two coefficients, which `perWeight` does not need (it uses μs only) |
| 5.5-F20 | D11 5.5-F4 and D11 2.7: F01's row said D11 consumes "the friction state of a body on a surface and the friction force in it" (from plan 7.3); D11 applies FR1 in words with the sleeve friction a given force | — | **Adopted:** D11's row is "words only": FR1, the force is D11's input, no F01 function. Plan 7.3 says otherwise; the plan is not edited, and this file is the topic authority |
| 5.5-F21 | F07 5.5-F15, F06 5.5-F3, F03 5.5-F9, F04 5.5-F9: each consumer uses one μ for rest and sliding, where F01 has μs and μk | — | **Not adopted as a change to F01:** F01 keeps μs and μk, because LO1, C4, A002 and P005 teach the difference and misconception M-a is corrected with both. One μ is the special case μs = μk = μ, which item 1 allows; 2.7 now says so for every consumer. Whether a held drum (F07), a clutch's holding capacity (F04) or a belt on the point of slipping (F06) should use a separate μs is for those topics and faculty (FF-1) |
| 5.5-F22 | F07 5.5-F16 and F07 2.7: F01 offered F07 items 1 and 2, but F07 uses no friction angle | — | **Adopted:** F07's row offers item 1 only |
| 5.5-F23 | F03 5.5-F9, WD-2; F07 WD-3; F04 and F06 2.7: F01 offered F03 "the limit μN on a rubbing face, sliding friction during slip", but F01 has no function for a face element; F03, F04, F06 and F07 each apply the law themselves | — | **Adopted:** those four rows are concept edges in words; no F01 function is offered to them. If an owner later wants a code edge, F01 would add a friction-limit function (WD-2, section 7) |
| 5.5-F24 | Error found in revision 0.2: 2.5 had no output for the normal force at the least effort, although fixture F3 expects one | — | Corrected: `normalAtLeastEffortN` added to 2.5 |

Findings of runtime wave 1 (24 December 2026), from writing `model.ts` and its tests. No fixture changed.

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F25 | The holding effort F_d had no status at two corners of θ = −90°: with μs = 0 formula (5) divides by cos(−90°), and with α = 0 it gives a pull of W straight up with N_d = 0, which 2.5 called valid although contact is lost. 2.4 stated only the upper end of cos(α + θ) > 0 | — | Corrected in 2.4, 2.5 and 2.6: `singular` `f01.push-into-surface` with its own sentence, and `infeasible` `f01.lifts-before-holding` |
| 5.5-F26 | 2.2 made another solver configuration `unsupported` but 2.6 gave no code or sentence for a snapshot this model does not take | — | Added `f01.unsupported-snapshot` to 2.6 |
| 5.5-F27 | The query domain was silent on a time that is not finite, and on rounding at the end: i × (t_L/100) is not always t_L at i = 100 | — | 2.6 and 2.8: `f01.not-valid`; the end may be missed by one rounding step, as the common run adapter allows for a coordinate bound |
| 5.5-F28 | The property of 5.2 that F_u(θ) is larger than F_min for every other valid θ is false on a level smooth floor, where F_u = 0 in every direction | — | 5.2 states the exception |
| 5.5-F29 | Choices the SSOT left open, needed by wave 2 | — | Inside the classification band the friction needed and the friction are reported as exactly 0; `frictionNeededNone` is present in the state `held` only; a run whose chosen effort is not valid, or that loses contact, keeps W, φs and the effort quantities and omits the rest; the run data also carries `queryEndS` (t_end) and `events` (empty when t_L > 60 s); `solve` takes the snapshot of 2.7 and `solveBlock` the parameters alone; the field names of `perWeight` are listed in 2.7 |
| 5.5-F30 | The manifest (master S5) requires `estimatedMinutes` as a positive whole number, one `difficulty` and search synonyms; 1.1 gives no duration (5.5-F14), a range of difficulty, and no synonyms | — | `topic.ts` carries `estimatedMinutes` 1 as a placeholder that is not an estimate and must not be shown; difficulty `introductory` (all worked and practice problems but P002, 1.1); synonyms from this file's own terms. For the owner and faculty (FF-4) (superseded by 5.5-F31) |
| 5.5-F31 | The manifest needs a positive whole number of minutes and master L1 asks the Introduction for an estimated effort; a placeholder of 1 would be printed as a figure | master L1, U2; 1.1 | **Coordinator's decision, 24 December 2026, provisional and for the owner:** `estimatedMinutes` is 45, the planning figure F07 and F08 use, unmeasured and marked `[New]`. It reverses, provisionally, the earlier "no estimate" position of this section and of the change log; master U2's "do not invent duration" concerns the approved duration of the title bar |
| 5.5-F32 | Presentation choices the SSOT left open, needed by the screens (runtime wave 2 stage A), **all provisional** | 3.3, 4 | One mode with an unmarked guess, as 3.3. The stage draws 5 m of ramp with the crate starting in the middle, so that it can slide 2 m either way (`view.ts`, `STAGE`). The text alternative of 4 gains one clause naming the push or the rope. The table of runs tried shows signed values. The text alternatives of figures F01-FIG1 to FIG6 are in `view.ts`, those of the worked examples in `content.ts`. The two hints are kept apart and also joined into the one hint the shared card shows. The word list and the next and previous topics stand beside the lesson data, which has no field for them; the learning outcomes, skills and study time are Overview paragraphs; each misconception is a paragraph of its concept. The least-pull angle of F01-P002 is checked against the fixture's friction angle, which it equals |
| 5.5-F33 | The shared Gears layout (`src/shared/gears/Problems.tsx`, `lesson.ts`) does not fit this topic in four places | — | Recorded for stage B and for sharing, nothing under `src/` changed: the Solved page shows one practice problem beside each worked example, so a fourth (F01-P007) is not shown; a question shows no hint button; `adviceFor` takes the first slip that fits, not the nearer (no two slip windows of this topic overlap, tested); `LessonData` has no word list, outcomes or neighbouring topics |
| 5.5-F34 | The lesson shows intermediate steps and wrong-method values that no fixture entry holds | 5.1 | They are worked out in `content.ts` and `lesson.ts`, not by the model (5.5-F38). Section 12 of the reference script prints them and `make_fixtures.py` writes them to a `lesson` block of `draft/fixtures.json`; the fixtures and sections 1 to 11 are unchanged. `tests/content.test.ts` checks the numbers of the content and lesson drafts against the fixture file, the given data and arithmetic on it. No number of the manuscript needed correction |
| 5.5-F35 | Choices made while building the screens (runtime wave 2 stage B), **all provisional** | 3, 4, 4.1 | Built: the Experiment of 3.3 (dragging or the slider; real speed, with "Slowed 4 times" in More; a push along the ramp is drawn ending at the crate's lower face, so that a small push is not hidden in the crate), the drawings F01-FIG1 to FIG9, and the six sections. The Solved page is laid out in the topic, so that F01-P007 stands alone with a note; the two hints open one at a time in place of the card's single hint; the word list and neighbours follow the Recap. Differences from this file that stay open: the Assessment uses the shared page, which lists all six items and has no navigator (3.5); some symbols keep an underscore (5.5-F39). Not built: a saved run, the JSON and CSV export, the print record, the import and the notebook observation (4, 4.1), the printable sheet of 3.7, and therefore the save, reload and export scenarios of 5.2 |
| 5.5-F36 | Two Overview choices forced by the shared page, **provisional presentation decision** | 3.1, 5.5-F32 | The shared page lists the outcomes ("What you will learn") from the manifest, so the Overview paragraphs no longer repeat them in the learner words of 3.1 and F01-intro.outcomes; the objectives shown are the manifest's wording. It prints the note straight under the guess, so the answer that stood there is replaced by "Write your guess down. The experiment will show you.", as in the finished lessons. The answer is still given: the Experiment draws the friction arrow on the 15° ramp at entry (101.6 N in More), and concept 2 states it. The sentence "About 45 minutes (an estimate)." stays, beside the study time the shared page also shows. `draft/content.md` was unchanged then. The guess of this row is replaced by 5.5-F37 |
| 5.5-F37 | The first Overview guess, "Is there a friction force on it at all?", was answered by implication: the heading above it asks which way friction acts on the crate, and the third paragraph says friction gives what is needed to stop the slipping | 3.1 | New guess, **provisional wording**: "You push the crate up the ramp, but not hard enough to make it move up. Can the friction on the crate point down the slope?" Nothing else on the Overview settles it (heading, paragraphs, figure, outcomes, scope, refresher; a unit test and a browser test look for "down the slope"). The answer is yes: in F01-A002 the crate is held while the friction arrow turns round between 130 and 140 N, and concept 3 states it. It is close to the guess of F01-A002. A guess on how large friction is against its limit was not taken: the third paragraph settles it. `draft/content.md` shows the new guess and the neutral note |
| 5.5-F38 | Some working lines and slip values are arithmetic on model values and given data, written in the text files and not returned by the model | 3.4, 3.5 | **Kept as arithmetic, provisional.** In `content.ts`: the net force of F01-P001; in F01-P002 the sine and cosine factors, F sin θ in the normal force, the angle of the horizontal tangent and the two differences from the least pull; the share of the limit in F01-P003; the sums and differences of α, θ and φ printed in F01-P001, P004, P006, P104 and P105; the net force of F01-P005, which is 90 less the two values as printed beside it (20.974 N, as the manuscript; the unrounded net force is 20.973 N); F sin θ in F01-P006; the parts of the rope's pull in F01-P102. The slip values W tan α ∓ μs W (F01-P004, P104), friction added instead of taken away (P005), N taken as W cos α (P006, P105), the parts of the pull fed back to the model (P102) and μs read as radians (P007, P106). In `lesson.ts`: the net force of concept 7 and the acceleration written from it. `tests/content.test.ts` compares each printed number and slip value with `draft/fixtures.json`, the given data, or arithmetic on them. Where a run in the file already gives a value it is taken from the run |
| 5.5-F39 | Unicode has no subscript f or d, and the shared reading pages and problem cards print plain strings | FD-4; 3.1, 3.2 | **A limit of the shared pages, for the owner's list.** Fᵤ and Fₘᵢₙ use Unicode subscripts; F_f, F_d and F_need keep the underscore, the same in every sentence of the topic. The drawings and their keys set a true subscript f |
| 5.5-F40 | Learner text on screen and in the manuscript differ in two ways | 3, `draft/content.md` | **Provisional.** "Draft content, faculty review pending." is on screen (Overview, Concepts, More of the Experiment) and is not in the manuscript. The manuscript's "What to do" and "What to observe" lists of the three activities are not shown: the screen has the instruction, the state sentence and the observation |
| 5.5-F41 | Choices of the audit repair of 28 December 2026 | 3.3, 3.4 | **Provisional.** The unmarked guess of the Experiment stands above the stage, before the action (3.3); on a phone this moves the slider further down. More of F01-A002 names the three states, More of F01-A003 the normal force at 0° and 30°, and the hidden settings of 4 include the run length and how the push or pull is set. The Solved page keeps its order and no longer says that the practice problem beside a worked example uses its method: it points to the list of methods. Noticed then and fixed on 29 December 2026: the two friction-angle drawings, like the badge drawings before, repeated their caption as the name of the drawing; the sentence under each is now only seen, and the drawing's name says it |
| 5.5-F42 | More of the three activities printed what answers their guesses before any guess or action: the friction angle, the push at which friction is zero, and the normal force and horizontal push beside the pull along the ramp | 3.3 | **Corrected:** those values appear after a guess, or once the ramp is at 20° or more, the push at 200 N or more, or the rope at 15° or more, or once the finding of the activity is on screen. The rules, the numbers of the case shown and the settings stay open; the guess stays optional. |
| 5.5-F43 | No activity showed that it had been explored (3.3, task contract; the one progress indication of the Chapter 1 rule X6, adopted with FD-2) | 3.3 | **Built 29 December 2026, provisional wording:** the button of an activity carries a tick, read aloud as "(explored)", once what was tried shows its finding (A001 a held and a sliding slope; A002 the three kinds of run; A003 rope angles on both sides of the friction angle). A guess alone does not set it. It stays for the visit, through Reset this and a change of activity; nothing is saved and there is no score. |
| 5.5-F44 | 3.1 and F01-intro.guess give the Overview guess the options Yes and No; the shared Overview page prints a guess as text and has no control for it | 3.1 | **Left, needs the shared Overview page.** The question and the neutral note are shown (5.5-F36, F37); the Experiment's three guesses have their options |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (F01 follows C04): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2), `Lab.tsx`, original assets F01-FIG1 to F01-FIG6 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): force arrows (beside or within the existing arrow kit), the friction-state badge, the free-body view. None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Runtime wave 1 (24 December 2026) added `model.ts` and `tests/model.test.ts` as a draft, preview-only; the test reads `draft/fixtures.json` in place, so no `tests/reference.json` is cut. It also added the draft manifest `topic.ts` and a `Lab.tsx` that renders nothing; the topic is in no build. Runtime wave 2 stage A (24 December 2026) added `run.ts`, `view.ts`, `content.ts` and `lesson.ts` as drafts with their tests, preview-only; no screen imports them yet. Runtime wave 2 stage B (28 December 2026) added the screens (`Lab.tsx`, `TryFriction.tsx`, `Rig.tsx`, `Figures.tsx`), their unit tests and two browser test files, preview-only; the figures are drawn in code and `assets/` holds no file. Runtime wave 3 (29 December 2026) added the explored mark on the activity buttons (5.5-F43), preview-only. Not built: see 5.5-F35 and F44. The topic is in a build only when a test admits it for the run; it is on no review list. The Phase B drafts exist: `draft/content.md` (the lesson manuscript, content version 0.1-draft; block map in section 3) and `draft/fixtures.json` (pure data, generated by `reference/make_fixtures.py`). AGENTS.md item 4 (one topic vertical slice at a time) is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1 to FF-5, FF-7, FF-12, FF-15; every `[Memory]` statement (FF-3) |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content, lesson and screens and their tests exist and pass locally (runtime wave 3, 29 December 2026: 183 of 183 topic tests, all 42 fixtures); an audit of the screens and texts was done, no independent scientific review; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Run locally in Chromium only, on a preview build with the topic admitted for the run (29 December 2026): 15 of 15 topic browser tests, the accessibility sweep in six settings and the identifier sweep. No other browser, no real phone, no screen reader, no learner |
| Performance/security/export | BLOCKED | Export and import are not built (5.5-F35); performance and security not measured |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |
| Phase B drafts (manuscript and fixture data) | BLOCKED (drafted, not accepted) | Drafted 24 December 2026 (revision 0.3) on the owner's instruction below; checks of 5.2; not reviewed; the wording and every `[Memory]` statement need faculty review |

**Phase B authority.** On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED.

Record of revision 0.2: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f01-64102f`, master revision 0.11. Record of revision 0.3: branch `claude/phase-b-friction`, cut from `integration/wave1-2026-12-22` at `eed47aa` (all 30 Phase A specifications merged), master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for topic F01.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown to learners | Change the path in the header, 1.4, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default) and add an Explore parameter panel to 4 |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1 to FS5 (convention `F-xy-ccw-v1`, up-slope positive, θ from the up-slope direction), FL1 symbols (W, N, F_f, F, μs, μk, φ, α, θ), FL2 plain words, FR1 to FR6, FA1 to FA4, FM4 rounding | 2.1, 2.4, 2.5, 2.6, every signed answer of 3.4 and 3.5, 3.3 arrows | Change 2.1 and 2.4, re-sign F_f, a, F_d and s in 2.5 and 5.1; re-run the script with the new signs; rewrite the sentences of 2.6 |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on (`integration/wave1-2026-12-22`), not from verified `development` | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the plan recommends writing the chapter SSOT (FW-1) before the topic SSOTs; the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs (FN, FS, FL, FR, FE, FM, FA) as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-12 One value of g | g = 9.81 m/s², as the plan (FS2); a declared input of the model (`gravityMPerS2`), not a hidden constant | 2.2, every fixture, every answer | Change the default, re-run `reference/f01_reference.py` and replace the numbers of 3, 5.1; V01 uses 9.80665 as a fixed constant (cross-chapter, R13) |
| FD-13 Records outside the topic | Status entries about this family say "topic F01" (the foundation slices F01 to F05 of `docs/STATUS.md` are different things) | Section 6 record and the hand-over note say "topic F01"; fixture IDs are F01-Fn, not foundation slices | Not a decision this file can take; `docs/` is not edited here |

Working decisions of revision 0.3 (taken on the owner's standing direction for unattended work to decide rather than ask; each can be reversed locally):

| ID | Decision | Where used | To reverse |
|---|---|---|---|
| WD-1 | Offer F02 a pure per-unit-weight entry `perWeight` (items 2, 3, 4) instead of widening the mass range or adding a weight input to `solve` | 2.1, 2.7, F41; reference section 9 | Drop `perWeight` and give `solve` an optional weight in newtons; F02's WD-2 changes with it |
| WD-2 | F03, F04, F06 and F07 take item 1 as a concept edge in words; F01 offers them no function | 2.7, 5.5-F23 | Add a friction-limit function `limit(muStatic, normalN)` with fixtures, if an owner asks for a code edge |
| WD-3 | The prediction prompts of 3.2 become quick checks (three options, one reply each, `ConceptData.check`); the C3 and C4 prompts are made specific (a 200 N push; a holding push taken away) so that each has one right answer | `draft/content.md` C1 to C7 | Keep them as unmarked prompts with no answer |
| WD-4 | Every answer of a solved problem or assessment item is a field: numbers with the decimals and tolerance of 3.6, states and directions as choice fields marked apart from the size; feedback gives each common slip of 3.4 and 3.5 with its value, and an "Otherwise" sentence. New slip values and intermediate steps are printed in reference section 10 | `draft/content.md` sections 4 and 5; f01:L399 to L411 | Edit the fields; re-run the reference script and the checks of 5.2 |
| WD-5 | `draft/fixtures.json` keeps the format's fields for each fixture's first case and lists further cases under `variants` with the same fields; sweeps, slips and properties are kept as `sweep`, `slips` and `properties`; a non-finite input is written as the string "NaN" | `draft/fixtures.json`, `reference/make_fixtures.py` | Change the generator; the data are regenerated, never edited by hand |

FD-5, FD-6, FD-7, FD-8 and FD-11 are not used by F01. Proposals of this file that are not plan decisions and await faculty or the owner: model domain bounds (2.2), the classification band and angle tolerance (2.6), the effort modes (2.2), the run length and the 60 s query cap (2.8), marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new cases P003, P006, P007 and the parts added to P001, P002, P005, the slow-motion factor and the force scale (5.5-F18).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.1, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (block Coulomb equilibrium and slip classification, M01 prerequisite, 2d-only, "static friction balances up to μs N; kinetic opposes slip; no tensile N"; "do not assume static friction always μN; loss of contact") and its hand-check as fixture F01-F0, executed and correct. New: three objectives with mapping; signed derivation; input, output and state tables with ranges and sentences; ownership statement; sampling policy; six-section design; three activities with task contracts; seven worked and practice cases (three new) with stepwise solutions; six assessment items with answer rules, tolerances, hints and feedback; export contract; 41 fixtures; findings; working decisions. Added `reference/f01_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open. **Revision 0.3 (24 December 2026):** Phase B of `docs/PARALLEL_AUTHORING.md` on the owner's instruction of that day (section 6). Reconciled with the sibling specifications: 2.7 rewritten (consumer rows by kind of edge, the one-μ rule, the candidate `perWeight` entry), findings 5.5-F19 to 5.5-F24 (adopted: F02's item 3 and per-unit-weight entry, D11's words-only edge, F07's item 1 only, concept edges for F03, F04, F06, F07; not adopted: one μ in F01), 1.1 and 2.1 updated; 2.5 corrected (`normalAtLeastEffortN`). Added fixture F01-F41, sections 9 and 10 of `reference/f01_reference.py` and its output (lines 1 to 381 unchanged), `reference/make_fixtures.py`, `draft/content.md` (block map in section 3) and `draft/fixtures.json`; 5.2, 6 and 7 record the checks, the readiness and the working decisions WD-1 to WD-5. Status still draft; T0 and every gate BLOCKED.

**Revision 0.3, audit repair, 24 December 2026** (no change to the model, no owner decision, no faculty approval). Manuscript: the same form as F04; internal identifiers and authoring tags moved into comments; labels and feedback no longer give away other fields; answers are sizes with directions chosen separately; displayed working reproduces from its own figures; the running example is stated first; negative θ defined; figures F01-FIG7 to F01-FIG9 for the worked problems; a lab link for P001; a glossary. Items: F01-P101 gained part (b), whose answer is "about to slip"; F01-P105 now also asks for the pull at 35° (261.1 N). Specification: 2.6 gives an order between invalid codes; 3.4 states which problems have no lab case and why; 3.6 centres the window on the unrounded value, states the slip-matching rule, and sets 0.3 % for F01-P006 `Fmin` and `Falong` and 0.2 N for F01-P002 `Fdown`; 3.7 writes the sliding formula with ∓ and adds the condition of the holding row. Checks: section 11 of the reference script; fixtures regenerated with `atol` and `rtol` on each numeric value, units on properties and slips, `atTimeS` as the query key, no normal force for the contact-lost case of F01-F4, and the second case of F01-F21. Not changed: no estimated effort is shown (master U2, no measured figure exists); it stays an owner decision.

**Revision 0.3, runtime wave 1, 24 December 2026:** `model.ts` and fixture tests as a draft, preview-only; no approval. Draft manifest `topic.ts` and placeholder `Lab.tsx`. Findings 5.5-F25 to 5.5-F30; 2.4 to 2.8, 5.2 and section 6 corrected accordingly; no fixture, reference script or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Planning figure, 24 December 2026 (revision unchanged):** `estimatedMinutes` 45 replaces the placeholder 1 (1.1, 5.5-F31). Still draft; no approval; every gate as before.

**Revision 0.3, runtime wave 2 stage A, 24 December 2026:** run, view, content and lesson drafts, preview-only; no approval. Findings 5.5-F32 to 5.5-F34; reference section 12 and the `lesson` block of `draft/fixtures.json` added. Status still draft; T0 and every gate BLOCKED.

**Close-out, 24 December 2026 (revision unchanged):** 3.1 now shows the 45-minute planning figure, as 1.1 does.

**Revision 0.3, runtime wave 2 stage B, 28 December 2026:** the screens (`Lab.tsx`, `TryFriction.tsx`, `Rig.tsx`, `Figures.tsx`), their unit and browser tests, preview-only draft; findings 5.5-F35 and F36. No change to the model, a fixture or a revision number. No approval; status still draft; T0 and every gate BLOCKED.

**Addition of 28 December 2026 (revision unchanged):** the Overview paragraph that repeated the study time is removed. The shared page's line, which remains, does not say that the figure is an estimate (for the owner).

**Audit repair of the screens, 28 December 2026 (revision unchanged):** new Overview guess; the model gains the output `steepestSlopeCoefficient` (2.5), from which the marked coefficient of F01-P003 is now taken; no fixture, reference script, model version or content version changed. The other repairs are wording and layout (5.5-F37 to F41), and sections 2.4, 3.1, 5.5 and 6 are brought up to date. No approval; status still draft; T0 and every gate BLOCKED.

**Addition of 28 December 2026 (revision unchanged):** three assessment replies no longer state the marked direction (a reply never prints the marked answer); `draft/content.md` agrees.

**Addition of 28 December 2026 (revision unchanged):** the assessment note no longer says "one at a time": the shared page lists all the questions, and the one-question-at-a-time navigator of section 3 is not built (provisional, for the owner).

**Guess pass, 28 December 2026 (revision unchanged; draft):** in the Experiment what under More answers a guess waits for the guess or the action (5.5-F42).

**Runtime wave 3, 29 December 2026 (revision unchanged; draft):** the explored mark on the activity buttons (5.5-F43) and the once-only reading of the two friction-angle drawings (5.5-F41); 5.5-F44 records the Overview guess options as left. No change to the model, a fixture, the reference scripts or a marked answer. No approval; status still draft; T0 and every gate BLOCKED.

**Firefox follow-up, 29 December 2026 (revision unchanged; draft):** Firefox sets the drawings' words wider than Chromium. The loading-ramp, four-forces, friction-bars and state-badge drawings were given more room and their labels moved apart and in from the edges. Also, in WebKit the second drag of a handle moved a text selection instead: pressing the handle no longer starts a text selection (the browser's default is now prevented). No label changed its words; no change to the model, a fixture, the manuscript or a marked answer. No approval; status still draft; T0 and every gate BLOCKED.

**Pointer positions, 29 December 2026 (revision unchanged; draft).** A pointer on the draggable drawing is now read from the content box of the drawing, inside its CSS border; before, it was off by up to the border's width. No value or model changed.
