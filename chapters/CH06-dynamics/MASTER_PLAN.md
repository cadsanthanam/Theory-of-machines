# Chapter 6 draft plan: Dynamics, engine forces and flywheels (D01 to D06)

Draft 0.4 | 24 December 2026 | **DRAFT. Proposal for owner and faculty review. Non-normative. Not a chapter SSOT.** | Preview-only academic draft under [`docs/PARALLEL_AUTHORING.md`](../../docs/PARALLEL_AUTHORING.md) and the owner's direction of 22 December 2026

This document plans the first six Dynamics topics one by one: what each teaches, what the learner does in the Experiment, which numbers appear, how each number is checked, what the model of each topic would offer to the others, and the order of the build. It changes no SSOT, gate, approval, starter or code. Nothing in it authorises implementation; the master [`SSOT.md`](../../SSOT.md) and the gates in [`docs/STATUS.md`](../../docs/STATUS.md) prevail. Every topic stays `status: "draft"`. Baseline read: `integration/wave1-2026-12-22` at `2f8ea5d` (22 December 2026). Draft 0.2 also reads the six topic specifications on the local branches `claude/phase-b-engine` (`36ac4c0`: D01, D02, D03, D06) and `claude/phase-b-governors` (`16290c4`: D04, D05); section 14 lists what changed and what did not. Draft 0.3 compares the D02, D04, D05 and D06 parts with those specifications as they stand after their audit (`claude/phase-b-engine` `2387af0`: D02, D06; `claude/phase-b-governors` `485fe6d`: D04, D05); where the two differ, the specification is the topic authority. Draft 0.4 does the same for D01 and D03 (`claude/phase-b-engine` `290c4af`). The reference script and its output are unchanged.

**Scope: D01 to D06 only.** D07 to D12 (balancing, link forces, governors, gyroscopes) and V01 to V05 (vibrations) are in the same family and are **not planned here**. Section 9 lists what this plan hands over to them.

## 0. How to read this plan

**0.1 What "Chapter 6" means here (a proposal).** The repository defines one chapter per topic family (master P2) and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (`src/shared/catalogue.ts:5`) `[Repo]`. Chapter 1 is Mechanisms and Chapter 2 is Kinematics (decision KD-1 of the [Chapter 2 plan](../CH02-kinematics/MASTER_PLAN.md)). By the same count the Dynamics and vibrations family is the sixth chapter. No file uses the words "Chapter 6", no folder exists for chapters 3 to 5, and the syllabus is not approved (`TOPICS.md`: "Formal syllabus approval pending"). **The folder name `CH06-dynamics` and the number 6 are proposals for the owner (decision DD-1).** A chapter SSOT for this family would in time also cover D07 to D12 and V01 to V05, which this plan does not.

**0.2 Evidence tags.** Every fact carries one, as in the Chapter 2 plan.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by [`reference/ch06_reference.py`](reference/ch06_reference.py), which shares no code with the application. Where the physics allows, each number is found by two independent methods; the script reports 176 such comparisons, none failed. Output: [`reference/ch06_reference_output.txt`](reference/ch06_reference_output.txt). Proposed fixtures: [`reference/fixtures.json`](reference/fixtures.json). No number in this plan was worked by hand. |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard Theory of Machines teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved. |

**0.3 What was not available.** The private lecture notes (the "N" of `TOPICS.md`) and the private prototype (the "P"; listed as SRC-03 in `archive/SSOT-v0.1-reference-only.md`) are not in the repository. **Source review is BLOCKED.** No statement below claims to follow the notes, no syllabus coverage is claimed, and no faculty approval is claimed. No textbook was open. The theory is written in this plan's own words and every number is newly authored.

**0.4 What this plan does not do.** It writes no lesson text for release, builds nothing and approves nothing. Wording in quotation marks is draft `[New]` wording for learners, in plain English and without internal names; faculty may change every sentence.

**0.5 How the topics are ordered.** Display order is D01 to D06. **Teaching and build order is D01, D02, D03, D05, D04, D06**, because the multi-cylinder topic adds up the four-stroke curve (the D04 starter lists D05 as a prerequisite, and the master queue Q3 places D05 before D04) `[Repo]`. Section 6 follows the teaching order.

## 1. The chapter in one page

**The chapter's question.** Chapter 2 asked "how fast, and how quickly does that change?". This part of Chapter 6 asks "**what forces does that take, what torque reaches the shaft, and how does a flywheel keep the speed steady when the torque is not?**"

**One chain of six ideas.** Each topic hands exactly one thing to the next.

| Order | Topic | The one idea a weak student must leave with `[New]` | Hands on |
|---|---|---|---|
| 1 | D01 Slider-crank forces and torque | The crank does not feel the gas force. It feels the piston effort (gas force, less what it takes to accelerate the piston), and only the part of it that acts across the crank turns the shaft | Crank torque at every angle |
| 2 | D02 Turning moment and energy | Area under the torque curve is work. Where the torque is above the load the machine stores energy; where it is below, it gives energy back. The fluctuation of energy is the gap between the highest and lowest stored energy | Fluctuation of energy |
| 3 | D03 Flywheel sizing and speed | A flywheel does not add power. It only lends and borrows energy inside a cycle, and a heavier one lends the same energy for a smaller change of speed | Inertia and speed limits |
| 4 | D05 Four-stroke idealised torque | A four-stroke cylinder gives one working stroke in two turns of the crank. The cycle is 720°, so power is work per cycle times half the turns per second | A 720° torque curve |
| 5 | D04 Multi-cylinder torque | More cylinders, evenly spaced, do not add their fluctuations. They fill each other's gaps (for the curves used here) | A combined curve |
| 6 | D06 Intermittent machines | In a press the motor works all the time at a small steady power and the flywheel does the punching | A duty cycle |

**What the learner sees.** One slider-crank with a flywheel, drawn once and reused (the shared rig of section 7), and one plot pair used in every topic from D02 on: torque against crank angle above, stored energy below, on the same angle axis (the flywheel angle in D06). D01 is diagram-first (force arrows on the mechanism; the master's simulation-first pattern). D02 to D06 are plot-first (master U2 layouts) `[New]`.

**What every topic's Experiment has in common `[New]`.** It opens paused on a valid preset with a useful picture (master U4). The learner predicts before the answer shows. One input is changed at a time. Every limiting or impossible state has a plain sentence and a named status, never a zero or a blank. The numbers on screen are fixtures of [`reference/fixtures.json`](reference/fixtures.json) or, where a specification changed a case, of that topic's `draft/fixtures.json`.

## 2. What exists today, and what is missing

### 2.1 Audit of the repository `[Repo]`

| Item | State at `2f8ea5d` |
|---|---|
| Topic SSOTs | Six starters, `topics/D01-*` to `topics/D06-*`, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)", written against master v0.9 (the master is now revision 0.11). Six short sections that mostly instruct a future author |
| Topic code | None. No `topic.ts`, model, lesson or test in any D folder |
| Authoring prompts | `topics/D0x-*/draft/PROMPT.md`, one per topic |
| Chapter SSOT or plan | None for this family before this folder |
| Catalogue (`TOPICS.md`) | D01 to D03 `N+P/R1`; D04, D05 `N+P/R2`; D06 `N/R2`. Columns give a proposed interaction and a driving task per topic. "Formal syllabus approval pending" |
| Kinematics D01 needs | Position: `queryAt` of [`topics/M04-single-slider-crank-inversions/model.ts`](../../topics/M04-single-slider-crank-inversions/model.ts). Piston velocity: `velocitiesAt` of [`topics/K02-slider-crank-velocity/model.ts`](../../topics/K02-slider-crank-velocity/model.ts). Piston acceleration: `accelerationsAt` of [`topics/K06-slider-crank-acceleration/model.ts`](../../topics/K06-slider-crank-acceleration/model.ts). All three topics are `draft` with `modelApiVersion: "0.1.0"` |
| Drawing parts | [`src/shared/kinematics/SliderRig.tsx`](../../src/shared/kinematics/SliderRig.tsx) and `ArrowKit.tsx` draw the slider-crank and its arrows for K02 and K06. No shared plot part exists |
| Master queue | Q3: `... K06 → D01 → D02 → D03 → K04 ... F06 → D05 → D04 → D06 → D07 ...`. Master Q3, wave W4: "K01 introduces graphical construction, D01 advanced plots and numerical exports". The Chapter 2 SSOT proposes amendment AM-K1 (finish K01 to K07 before D01); the master has not adopted it |
| Earlier planning notes | `archive/SSOT-v0.1-reference-only.md` section 7.5 holds historical notes for D01 to D06. They are history, not authority (AGENTS.md rule 2). They were read as input and agree with this plan on every point checked (finding H-09) |

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| H-01 | The six candidate hand-checks of the starters are all correct. D01: −50 N·m. D02: mean 10 N·m, 20π J, fluctuation 4 J. D03: 40 J, midpoint 10 rad/s, coefficient 0.2. D04: a constant 20 N·m. D05: 40π J, 400π W. D06: 40 W, 40 J from the motor, 80 J from the flywheel | `[Derived]` fixtures `D01-F0` to `D06-F0` | Kept as fixtures. D01's sign (a push away from the shaft at the quarter turn gives a negative torque) fixes the chapter convention of section 3 |
| H-02 | Every starter says "Propose 2d-only" and names no machine, preset, speed, range or learner sentence | Starters, section 4 | Section 6 fixes each. The Experiment stays `2d-only`. A Plant visit is an owner decision (DD-6), not assumed |
| H-03 | The private prototype is the only "P" behind D01 to D05, and it is not in the repository. D06 has no prototype (`N/R2`) | `TOPICS.md`; archive source table | Nothing is ported. Every preset here is `[New]`. The private file's behaviour is not described from memory |
| H-04 | The position model limits the crank to 20 to 120 mm and the rod to 40 to 300 mm; the velocity model rejects zero speed and speeds above 1000 rad/s; both reject a rod not longer than the crank | `[Repo]` model files; `[Run]` appendix B | Every preset and case here lies inside those limits. Engines of textbook size (cranks of 150 to 300 mm) cannot be offered until the owner decides DD-4 |
| H-05 | `velocitiesAt` and `accelerationsAt` take the crank and rod in millimetres and return SI; `queryAt` takes metres | `[Repo]` signatures | D01 must convert at the boundary (master S1). Stated in the API sketch of 6.1 |
| H-06 | The M04, K02 and K06 models do not yet use the common run contract of master S2 | `docs/STATUS.md` line "Master S2: the M03, M04, K01, K02, K05 and K06 models do not use the common run contract" | D01's import edge should be fixed only after that work settles (dependency X-1, section 8). Since then the K02 and K06 topics record run adapters in the preview build (22 December 2026), not approved |
| H-07 | The independent kinematics of the reference script and the application's own exports agree | `[Run]` appendix B: 11 fixtures, largest gap 6.9 × 10⁻¹⁶ of the natural scale | D01 can consume the three exports with no correction factor |
| H-08 | The catalogue row of D03 does not ask for rim sizing or hoop stress | `TOPICS.md` line 44 | Planned as an optional solved problem only (6.3), behind faculty item FD-8 |
| H-09 | The archive notes ask for the same safeguards this plan reaches independently: a two-force massless rod, checks by vector balance and by virtual work, the reversal speed with its existence condition, the mm² scale in radians, the exact midpoint identity, a stall event, and the warning that one pulse per 360° is not a four-stroke engine | Archive section 7.5 | Each is a fixture: `D01-F1`, `D01-F5`, `D02-F4`, `D03-F1`, `D03-F4`, `D05-F4` |
| H-10 | The starters are written against master v0.9 and predate the Chapter 1 and Chapter 2 rules on written sections, activity groups and stations | Starter headers | Section 10 lists the changes each starter would need. The starters are not edited here |

### 2.3 What the catalogue flags ask of this plan

| Flag | Meaning in `TOPICS.md` `[Repo]` | What this plan does about it |
|---|---|---|
| `N` | Coverage identified in the lecture notes | Intake under master L4 is **BLOCKED** (notes not available). Each topic's problem types below are `[Memory]` of standard teaching and must be matched to the notes by faculty (FD-1) |
| `P` | A private prototype exists (D01 to D05) | Not ported and not described. Presets are `[New]`. If the owner wants parity with the prototype, that needs its own intake (DD-9) |
| `R1` | First-priority group: D01, D02, D03 | Planned first and in full, with the largest fixture sets. "R1/R2/R3 are priority groups, not batch release gates" |
| `R2` | Core-completion group: D04, D05, D06 | Planned to the same depth, built after R1, each consuming a model API from R1 |

## 3. One sign convention for the whole chapter

Proposed convention identifier: **`D-xy-ccw-v1`**, an extension of the Chapter 2 convention `K-xy-ccw-v1` (Chapter 2 SSOT KV6) so that no K quantity changes sign on entering this chapter `[New]`.

| Item | Rule | Basis |
|---|---|---|
| Axes | Crank shaft centre O at the origin. The stroke line is +x, from the crank shaft toward the piston. +y is a quarter turn counter-clockwise from +x. Screen inversion only in the renderer (master S1) | `[Repo]` K convention |
| Crank angle θ | Counter-clockwise from the +x axis. θ = 0 is the **extended stop** (piston farthest from the shaft); θ = 180° is the **folded stop**. Names as in Chapter 2 | `[Repo]` |
| Crank speed ω | Steady, counter-clockwise, ω ≥ 0 in this chapter. A clockwise request is `invalid-input` (`D01.speed-out-of-range`) | `[New]`, DD-5 |
| Piston position, velocity, acceleration | x, v = dx/dt, a = d²x/dt², each positive **away from the shaft**. Exactly the K02 and K06 outputs (`vB[0]`, `aB[0]`) | `[Repo]` |
| Rod slant φ | sin φ = (r/l) sin θ, −90° < φ < 90°. It is the negative of the position model's `theta3` | `[Derived]`, `[Run]` |
| Gas load F_L | The net force of the working fluid on the piston, positive **toward the shaft**. Single-acting: gauge pressure × bore area. Double-acting: p_cover × A_cover − p_crank × A_crank, where the crank-side area leaves out the piston rod | `[New]` |
| Weight | Stroke elevation β is 0 (horizontal), +90° (cylinder above the shaft) or −90° (cylinder below). The weight of the reciprocating parts adds m_R g sin β toward the shaft, with g = 9.80665 m/s². For a horizontal engine the weight is carried by the guide and is left out of the side thrust | `[New]`, FD-4 |
| Inertia force F_I | F_I = −m_R a, positive **away from the shaft**. Near the extended stop it is positive and opposes the gas load | `[Memory]` name, `[Derived]` sign |
| Piston effort F_P | F_P = F_L + m_R g sin β + m_R a = F_L + m_R g sin β − F_I, positive toward the shaft. It is the force the piston passes to the rod along the stroke line | `[Derived]` |
| Connecting rod | Massless, pin-jointed, a two-force member. Force F_Q = F_P / cos φ, **positive in compression** | `[New]` scope, FD-3 |
| Side thrust | The side thrust, the guide's force on the piston without its weight, is F_N = F_P tan φ in +y. The piston's thrust on the guide is equal and opposite | `[Derived]` |
| Crank-pin effort F_T | The part of the rod's force on the crank pin that acts across the crank: F_T = F_Q sin(θ + φ), positive counter-clockwise | `[Derived]` |
| Radial force F_R | The part along the crank, F_R = F_Q cos(θ + φ), positive **toward the shaft** | `[Derived]` |
| Crank torque T | T = F_T r, the torque of the rod on the crank about O, **positive counter-clockwise, that is, in the direction of rotation**. Positive torque drives the shaft; negative torque means the shaft is driving the piston | `[Derived]` |
| Load torque T_load | The resisting torque of the driven machine, stated as a positive number when it opposes rotation. The net torque on the shaft is T − T_load | `[New]` |
| Stored energy E | E(θ) = ∫(T − T_load) dθ from the start of the cycle. **Positive E means energy has gone into the flywheel** since the start; a falling E means the flywheel is giving energy out | `[New]` |
| Units | SI inside every model: m, kg, s, N, Pa, J, rad, rad/s, N·m (master S1). Lessons show mm, degrees, rev/min, kN, MPa and kW where a student expects them, converted at the boundary. 1 rev/min = π/30 rad/s | `[Repo]` |

**Checks of the convention `[Derived]`.** At the preset of 6.1 and θ = 30°: gas load +1200 N, inertia force +324.76 N (away from the shaft), piston effort +875.24 N, rod force +884.31 N (compression), side thrust +126.33 N, crank-pin effort +547.03 N, radial force +694.82 N, torque +21.881 N·m. The same torque comes from the vector balance, from virtual work (T = −F_P dx/dθ) and from a numerical ratio of piston travel to crank travel; the three agree to 2.5 × 10⁻¹³. The starter's hand-check (1000 N pushing the piston **away** from the shaft at 90°) gives −50 N·m in this convention, as the starter states.

**Where textbooks differ, and what is proposed `[Memory]`.**

| Choice | The two usual forms | Proposed here |
|---|---|---|
| Name of the θ = 0 position | "Inner dead centre" in many horizontal-engine treatments and "top dead centre" for vertical engines; some treatments give the name "inner" to the other stop | Keep "extended stop" and "folded stop" from Chapter 2 until faculty decide (FD-2, which inherits item FK-7 of Chapter 2). Offer "top dead centre" as a second name on a vertical engine, and in the list of other books' names |
| Piston acceleration | The exact closed form, or the short form with two terms, a ≈ −rω²(cos θ + cos 2θ / n) | Exact in the model and in every reported value. Short form taught and labelled "approximate" (4.3) |
| Sign of the inertia force | Written as a positive quantity subtracted from the gas force, or as −m a added | The first, with the direction stated: F_P = F_L − F_I. Both give the same number |
| Coefficient names | C_s or K_s for speed; C_E or K_E for energy; some treatments use the "coefficient of steadiness", the reciprocal of C_s | C_s and C_E. Mention the reciprocal once |
| What "x % fluctuation of speed" means | A total spread of x % of the mean, or ±x % about the mean (a spread of 2x %) | Total spread. Every problem statement says "in total" or "above and below". The two readings differ by a factor of two in the inertia (`D03-F1`) |
| Mean speed | The midpoint of the highest and lowest speeds, or the time average | Midpoint, because it makes ΔE = I ω_mid² C_s exact. The time average is shown beside it to make the difference visible (`D03-F2`) |
| Four-stroke cycle start | Suction first, or the working stroke first | Suction first: suction, compression, expansion, exhaust (FD-10) |

## 4. Equations and their owners

Master P2 gives every shared equation one owner topic. Other topics consume the owner's model API and do not restate the equation as their own.

### 4.1 Owned by existing topics, consumed here `[Repo]`

| Quantity | Owner | Export that supplies it | Form | Used by |
|---|---|---|---|---|
| Piston position x(θ), rod slant | M04 | `queryAt(input, q)` → `x`, `theta3`, with `input` from `rigInput(rMm, lMm)` of K02 (r, l in metres, no offset, open branch) | Exact closed form | D01 (drawing, rod slant) |
| Piston velocity v(θ) | K02 | `velocitiesAt(rMm, lMm, theta, omega)` → `vB[0]` in m/s | Exact | D01 (virtual-work check, power), D03 (idealisation check) |
| Piston acceleration a(θ) | K06 | `accelerationsAt(rMm, lMm, theta, omega)` → `aB[0]` in m/s², crank at steady speed | Exact | D01 (inertia force) |
| Short forms of v and a | K02, K06 | `shortFormulaSpeed`, `shortFormulaAccel`, `worstShortFormulaError` | Approximate, first two harmonics | D01 (the "approximate" column only); D09 later |
| Angle of fastest piston, zero acceleration | K02, K06 | `stationaryAngle`, `zeroAcceleration` | Exact, by bounded search | D01 (the angle of the longest torque arm is the same angle: 75.136° at the preset, `[Derived]` and `[Run]`) |

D01 does **not** restate x, v or a. Three points need the K owner's agreement before D01's scope can be approved (dependency X-1):

1. **Zero speed.** `velocitiesAt` returns `invalid-input` at ω = 0 `[Run]`, but a static force analysis (ω = 0) is a natural first case in D01. Either K02 and K06 export the speed-free ratios dx/dθ and d²x/dθ² (preferred, DD-3), or D01 queries at 1 rad/s, where v and a are numerically those ratios, and scales by ω and ω².
2. **Units.** The K exports take millimetres. D01 holds SI and converts at the call.
3. **Run contract.** The K models are being moved to the master S2 contract in a separate session. D01's edge is written against whatever that work leaves.

### 4.2 Owned in this chapter `[New]`

One row per equation set. "Reused by" means "consumes the owner's API".

| # | Equation set | Owner | Reused by |
|---|---|---|---|
| E1 | Gas load from pressures and areas, single- and double-acting; a load steady on each half turn as an input form | D01 | No consumer of the pressure forms. D05 (four values over 720°) and D02 (two values over 360°) build the half-turn list |
| E2 | Inertia force F_I = −m_R a; piston effort F_P = F_L + m_R g sin β − F_I | D01 | D02, D05, **D09** (primary and secondary parts), **D10** (not in its first release) |
| E3 | Rod force F_Q = F_P / cos φ; side thrust F_N = F_P tan φ | D01 | D10 (not in its first release) |
| E4 | Crank-pin effort F_T = F_P sin(θ + φ) / cos φ; radial force F_R = F_P cos(θ + φ) / cos φ | D01 | D10 (not in its first release) |
| E5 | Crank torque T = F_T r = −F_P dx/dθ (exact); T ≈ F_P,short r (sin θ + sin 2θ / 2n), F_P,short from the short-form acceleration (approximate) | D01 | D02, D05; D03 and D04 through D02 |
| E6 | Speed at which the piston effort reverses at a stated angle, ω_rev² = (F_L + m_R g sin β) / (−m_R d²x/dθ²), which exists only where d²x/dθ² and F_L + m_R g sin β have opposite signs | D01 | none |
| E7 | Work per cycle W = ∫T dθ; mean torque T_mean = W / Θ, with Θ the cycle angle | D02 | D03, D04, D05, D06 |
| E8 | Stored energy E(θ) = ∫(T − T_load) dθ; crossings; fluctuation of energy ΔE = E_max − E_min | D02 | D03, D04, D05, D06 |
| E9 | Coefficient of fluctuation of energy C_E = ΔE / W | D02 | D04, D05 |
| E10 | Area bookkeeping: running total of signed areas between crossings; 1 mm² = (N·m per mm) × (rad per mm) | D02 | D03, D05 (solved problems) |
| E11 | Flywheel energy ½ I ω²; ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s, exact with ω_mid the midpoint; C_s = (ω_max − ω_min) / ω_mid | D03 | D05, D06 |
| E12 | Inertia from the fluctuation of energy, I = ΔE / (ω_mid² C_s); from the coefficient of energy, I = C_E W / (ω_mid² C_s) | D03 | D05, D06 |
| E13 | Speed curve ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I) (exact); linearised form (approximate); stall where the bracket reaches zero | D03 | D06 |
| E14 | Rim-type flywheel: I = m R²; m = ρ A 2πR; rim speed v = Rω; hoop stress σ = ρ v². **Optional**, not in the catalogue row | D03 | none |
| E15 | The 720° cycle: Θ = 4π; stroke works; T_mean = W_net / 4π; power P = W_net × (N/2) / 60 = T_mean ω, N in rev/min | D05 | D04 (the cycle only) |
| E16 | Phase composition T_total(θ) = Σ T_single(θ − δ_i) on one cycle basis; firing delays from a firing order; cancellation of harmonics that are not multiples of the cylinder count | D04 | none in D01 to D06; D09 uses the same crank phase idea for forces and owns it there |
| E17 | Punching: largest force F_max = τ π d t; energy per hole E_h = ½ F_max t; share of the cycle spent punching; motor power E_h / t_c; flywheel share ΔE = E_h (1 − f) | D06 | none |

### 4.3 Exact and approximate: what is taught where

| Topic | Taught as the method | Shown as "approximate" | Why `[Derived]` |
|---|---|---|---|
| D01 | Exact x, v, a from the owners; exact torque | Short form for a and for T, in one labelled column of the solved problems and one Experiment overlay | At the preset (n = 3.5) the short form's acceleration is off by at most 1.243 % of rω² and its torque by at most 0.2495 N·m, 0.481 % of the largest torque. At n = 2.5 the acceleration error reaches 3.644 % of rω² (`D01-F2`). A student's answer worked with the short form therefore differs in the third figure, and the answer rule must say which form is expected (FD-5) |
| D02 | Exact integrals: closed form for harmonic curves, exact quadratics for straight-line curves, closed-form energy for the engine curve | Nothing is approximate except the grid check | Section 6.2 |
| D03 | Exact energy balance and the exact midpoint identity | The linearised speed curve | With the middle-speed form, ω ≈ ω_min + (E − E_min) / (I ω_mid), the largest gap is ω_mid C_s² / 8: 0.0050 % of the mean speed with the sized flywheel (C_s = 0.02) and 2.0000 % with one twenty times lighter (C_s = 0.40) (`D03-F2`). The form that starts from a known speed has larger gaps |
| D05 | Stroke works as given numbers; triangles as the idealised shape | The triangle shape itself is an idealisation and says so | A steady gas load per stroke through the real crank gives the same net work and mean torque and a fluctuation of 869.890 J against 870.871 J (`D05-F2`) |
| D04 | Exact sum of shifted curves | Nothing | Section 6.5 |
| D06 | Energy bookkeeping, exact for a rectangular pulse | "Punching takes t/2s of the cycle" assumes a uniform punch speed | Section 6.6 |

## 5. Proposed chapter rules

Short, and `[New]` unless tagged. They would become the rule section of a chapter SSOT if the owner asks for one.

| ID | Rule |
|---|---|
| DR1 | One convention, `D-xy-ccw-v1` (section 3), for every drawing, plot, table, solved problem and fixture of D01 to D06 |
| DR2 | One owner per equation set (section 4). A topic that needs another's result calls that topic's declared model API (master A3) |
| DR3 | Exact forms in every model and reported value. An approximate form is offered only next to the exact one and is labelled "approximate" in words |
| DR4 | Every force arrow on a drawing is the force **on the named body**, and the label says so ("rod on crank pin"). A learner must never have to guess which of an action and reaction pair is drawn |
| DR5 | Torque and energy are always plotted against crank angle in degrees with the cycle length stated on the axis (360° or 720°; D06 plots against flywheel angle, 3240° at the preset). Two curves with different cycle lengths are never drawn on one axis |
| DR6 | A quantity that has no value shows "Not defined" with the reason in one plain sentence (master U5), and its model output is a `Numeric` with a `Failure` status, never zero |
| DR7 | Each topic's Experiment has at most three activity groups (as Chapter 1 SSOT V8), opens paused on a valid preset, and asks for a prediction before the first reveal |
| DR8 | Every number a guided activity asks the learner to find or predict is a fixture of the reference set. Values at other slider positions come from the same model and are shown, but are never graded until they too are fixtures |
| DR9 | Steady-state results (fluctuation of energy, speed limits) are reported only when the cycle balances. If the work in does not equal the work out, the model says so instead of reporting a fluctuation |
| DR10 | The rod is massless in D01 to D06. The lesson says so where it first matters, and says that a later topic adds it; no topic of the first release does (D10's first release keeps the four-bar) |
| DR11 | Learner-facing text is plain English, carries no internal identifier, and names real limits of the idealisation (no friction, no measured combustion, rigid parts) |
| DR12 | No station, bench or machine picture makes a claim about forces, stresses or power beyond what the topic's model computes (the Dynamics counterpart of Chapter 1 PV14 and Chapter 2 KS4, which govern those chapters only) |

## 6. Topic plans

In teaching order. Each topic has the same nine headings. Sentences in quotation marks are draft learner wording `[New]`. All numbers are `[Derived]` and carry the fixture that holds them. "Guided" inputs are the two to four a first-time learner sees (master L2); "Explore" inputs appear on request.

**The torque curve, defined once.** From D02 on, a torque curve is one of five kinds. D02 owns the type; the other topics build or consume it.

```ts
// A sketch in the vocabulary of master S2. Documentation, not code.
type TorqueCurve =
  | { kind: 'harmonic'; cycleSpanRad: number; meanTorqueNm: number;
      harmonics: { order: number; cosNm: number; sinNm: number }[] }      // analytic; each order repeats over the cycle
  | { kind: 'polyline'; cycleSpanRad: number;
      vertices: [angleRad: number, torqueNm: number][] }                   // straight segments; a jump is two vertices at one angle
  | { kind: 'areas'; torqueScaleNmPerMm: number; angleScaleRadPerMm: number;
      signedAreasMm2: number[]; meanTorqueNm?: number; cycleSpanRad?: number } // a diagram problem: an energy ledger, no curve
  | { kind: 'engine'; engine: D01Params }                                  // from D01: its cycle angle, its work between two angles
  | { kind: 'sum'; cycleSpanRad: number;
      parts: { curve: TorqueCurve; delayRad: number }[] };                 // built by D04, evaluated by D02
// Every kind: 0 < cycle angle ≤ 100π (50 turns; D06's preset needs 18π, its range reaches 100π). Proposed in D02's specification.
```

### 6.1 D01 Slider-crank forces and torque

**1. The one idea.** "The crank does not feel the gas force. It feels what is left after the piston has been speeded up or slowed down, and only the part of that force which acts across the crank turns the shaft."

**2. The commonest wrong idea.** "Torque is the gas force times the crank radius, so the torque is greatest when the force is greatest." At the preset the gas load is the same 1200 N at every angle, yet the torque is 0 at both stops, 21.881 N·m at 30° and 51.816 N·m at 90° (`D01-F1`). A second wrong idea: "the inertia force always opposes the motion." It opposes the **acceleration**: at the preset it acts away from the shaft (+411.43 N) at the extended stop and toward the shaft (−228.57 N) at the folded stop, and it is zero at 75.136°, where the piston is fastest.

**3. Objectives (measurable).**

| ID | The learner can |
|---|---|
| D01-O1 | Find the inertia force and the piston effort, with sign, from the gas load, the reciprocating mass, the speed and the crank angle, for a horizontal or a vertical engine |
| D01-O2 | Resolve the piston effort into the rod force, the side thrust, the crank-pin effort and the radial force, and say on which body each acts |
| D01-O3 | Find the crank torque two ways (crank-pin effort × radius, and piston effort × piston travel per radian of crank), show that they agree, and tell driving from resisting torque |
| D01-O4 | Find the speed at which the piston effort reverses at a stated angle, and say why no such speed exists at some angles |

**4. Prerequisites.** M04 (the slider-crank and its stops), K02 (piston velocity), K06 (piston acceleration, exact and short forms). From outside the course: free-body diagrams, Newton's second law, the moment of a force. The Overview carries a three-line refresher of the last three.

**5. Activity groups (three).**

| Group | What the learner does | What they find `[Derived]` |
|---|---|---|
| A. Where the torque comes from | Crank at rest, gas load on. Turns the crank by hand from stop to stop and watches the rod's force on the crank pin | Torque is zero at both stops. It is largest not at 90° but at about 75.14° (49.932 N·m), where the piston would be moving fastest. The "torque arm", piston travel per radian, is 41.6098 mm there, a little more than the crank radius |
| B. What the piston's mass takes away | Sets the speed to 0, raises it in steps to 200 rad/s, then moves it freely until the piston effort is zero | At the extended stop the piston effort falls from 1200 N to 1097.14, 788.57, 274.29 and then −445.71 N at 200 rad/s. It reverses at 170.78 rad/s (1630.9 rev/min). At 75.14° the torque stays 49.932 N·m at every speed, because the piston is not accelerating there |
| C. Stand the engine upright (Explore) | Changes the orientation; switches on the "approximate" overlay | With the cylinder above the shaft the reversal speed rises to 171.34 rad/s; below, it falls to 170.22 rad/s. The short form's torque differs from the exact by at most 0.2495 N·m over the stroke |

**6. The Experiment.** Diagram-first.

*Inputs.*

| Input | Symbol | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|---|
| Crank angle (the cursor, not a parameter) | θ | degree | 0 to 360 | 1 | 60 | Guided |
| Crank speed | ω | rad/s, with rev/min beside it | 0 to 300 | 5 | 100 | Guided |
| Gas load toward the shaft | F_L | N | 0 to 3000 (Explore: −3000 to 3000, a resisting load) | 50 | 1200 | Guided |
| Reciprocating mass | m_R | kg | 0 to 5 | 0.1 | 0.8 | Explore |
| Crank radius | r | mm | 20 to 120 | 1 | 40 | Explore |
| Rod length | l | mm | longer than r, up to 300 | 1 | 140 | Explore |
| Orientation | β | choice | horizontal, cylinder above, cylinder below | | horizontal | Explore |

These are the ranges of the Experiment's controls, not of the model: `D01-F4` uses 12 kg, and the D01 specification proposes a model bound of 0 to 50 kg `[New]`.

*What is shown.* The mechanism to scale with force arrows, each labelled with the body it acts on (DR4): gas load on the piston, inertia force, piston effort, rod on piston, guide on piston, rod on crank pin split into the part across the crank and the part along it. Four readouts: piston effort, rod force, side thrust, crank torque. Below, the torque over one turn with the cursor on it and a faint second line for "gas load alone".

*What the learner changes and predicts.* Before group A: "At which crank angle will the same push give the most torque: 45°, about 75°, 90° or 135°?" Before group B: "The crank now turns fast. At the extended stop, will the force on the crank pin be more than, equal to or less than the gas load?" Then: "Find the speed at which the rod stops pushing."

*Initial state.* Paused, preset, θ = 60°: piston effort +1085.64 N, rod force +1120.49 N, side thrust 277.25 N, torque +43.153 N·m.

*Invalid and limiting states.*

| State | Status | What the learner reads |
|---|---|---|
| Rod not longer than the crank (l ≤ r) | `invalid-input`, `D01.rod-not-longer-than-crank` (`D01-F7a`, `b`) | "The rod must be longer than the crank, or the crank cannot turn all the way round." The last valid result stays on screen marked as the previous one (master S3) |
| Crank outside the position model's limits | `invalid-input`, `D01.crank-out-of-range` (`D01-F7c`) | "Choose a crank from 20 to 120 mm." |
| Rod outside the position model's limits | `invalid-input`, `D01.rod-out-of-range` `[New]` | "Choose a rod from 40 to 300 mm, longer than the crank." |
| Speed above 1000 rad/s, or clockwise | `invalid-input`, `D01.speed-out-of-range` (`D01-F7d`, `e`). Reachable only by typed entry | "Choose a speed from 0 to 1000 rad/s, turning counter-clockwise." |
| Crank at rest, ω = 0 | `valid`, diagnostic `D01.static-case` (`D01-F6`). Alternative: `invalid-input`, as K02 does (DD-3) | "The crank is at rest. Nothing is being speeded up, so the piston effort equals the gas load." At 30°: 1200 N and 30.000 N·m |
| Either stop, θ = 0° or 180° | `valid` (`D01-F8a`, `b`) | "The rod lies along the crank. However large the force, it cannot turn the shaft here." Piston effort 788.571 N and 1428.571 N; torque 0 |
| Piston effort exactly zero (the reversal speed) | `valid`; every force and the torque are zero | "At this speed the gas load is just enough to speed up or slow down the piston. Nothing is left for the crank." |
| The reversal speed exists but is above 1000 rad/s (for example at 75°) | `valid`; the value is given with a note, `D01.reversal-above-speed-range` `[New]` | "This speed is higher than the model allows, so the Experiment cannot reach it." |
| Piston effort negative | `valid`; rod force negative (tension), side thrust reversed, torque negative on the first half turn | "The rod is now being pulled: the shaft is dragging the piston along." |
| No reciprocating mass, m_R = 0 | `valid` | "With no mass to speed up, the piston effort equals the gas load at every speed." |
| Reversal speed asked at an angle where the inertia force helps the gas load | The run is `valid`; the one quantity is `infeasible` with a reason (`D01-F5e`, 120°) | "Not defined: at this angle the piston's inertia pushes the same way as the gas load, so no speed makes the piston effort zero." |
| A missing or non-number entry | `invalid-input` (master S2) | The field's own message |

**7. Solved problems and assessment shape.**

Solved-problem types `[Memory]`, each to be matched to the notes (FD-1), with one worked and one unseen practice case per objective, with different numbers. The horizontal engine at 30° is the concept example, not a solved problem, and the double-acting case has no practice or assessment case:

| Type | Worked case `[Derived]` | Result |
|---|---|---|
| Horizontal engine, forces and torque at one angle (concept example) | Preset at 30° (`D01-F1-030`) | Section 3 |
| Vertical engine with the pressure given | r 60 mm, l 240 mm, 1.5 kg, 900 rev/min, 40°, 0.70 MPa gauge on a 90 mm bore, cylinder above (`D01-F3`) | Gas load 4453.21 N, weight 14.710 N, inertia force +650.72 N, piston effort 3817.20 N, rod force 3867.46 N, side thrust 621.49 N, crank-pin effort 2929.74 N, torque 175.784 N·m. Laid horizontal: 3802.49 N and 175.107 N·m |
| Double-acting cylinder with a piston rod (for reference) | r 100 mm, l 300 mm, bore 150 mm, rod 30 mm, 0.50 and 0.10 MPa, 12 kg, 240 rev/min, 60° (`D01-F4`) | Areas 17671.46 and 16964.60 mm², gas load 7139.27 N, piston effort 6886.23 N, torque 700.179 N·m. Short form: 695.797 N·m |
| Speed at which the piston effort reverses | Preset, extended stop (`D01-F5a`) | 170.7825 rad/s. At 0.9 of it the piston effort is +228.00 N, at 1.1 of it −252.00 N |

Assessment: eight items, two per objective, none with an answer filled in (master U-rules).

| Objective | Items (`D01-P101` to `P108`) |
|---|---|
| D01-O1 | Inertia force and piston effort at the extended stop; an upright engine with no gas load, the direction first and then the effort |
| D01-O2 | Rod force, side thrust and which body it acts on (a worded choice); crank-pin effort and radial force |
| D01-O3 | Crank torque two ways at rest; torque at speed, driving or resisting |
| D01-O4 | Reversal speed at the extended stop; which angles have one, and its value at one of them |

Every item has a numeric answer, some with a direction or a choice. Tolerance proposed at 0.5 % of the expected value; answers are the exact forms unless an item asks for the short form (FD-5). The values are in the D01 specification and its own reference output.

**8. Model API sketch.**

```ts
type D01Params = {
  crankRadiusM: number;          // 0.020 to 0.120, the limits of the position model
  rodLengthM: number;            // 0.040 to 0.300 and greater than crankRadiusM
  reciprocatingMassKg: number;   // 0 to 50
  crankSpeedRadS: number;        // 0 to 1000, counter-clockwise
  strokeElevationDeg: 0 | 90 | -90;
  gasLoad:
    | { kind: 'force'; towardShaftN: number }
    | { kind: 'single-acting'; gaugePressurePa: number; boreM: number }
    | { kind: 'double-acting'; coverPressurePa: number; crankSidePressurePa: number; boreM: number; pistonRodM: number }
    | { kind: 'per-half-turn'; towardShaftN: number[] };   // two values over 360° or four over 720°; steps only at a stop
};
type D01Query = {                // every field a Numeric with its own status
  pistonPositionM; pistonVelocityMS; pistonAccelerationMS2;        // passed through from M04, K02, K06
  gasLoadTowardShaftN; weightTowardShaftN; inertiaForceAwayFromShaftN;
  pistonEffortTowardShaftN; rodForceCompressionN; wallForceOnPistonYN;
  crankPinEffortN; crankRadialForceTowardShaftN; crankTorqueNm; rodSlantRad;
  reversalSpeedRadS;                                               // infeasible where no such speed exists at this angle
  approxTwoHarmonic: { pistonAccelerationMS2; pistonEffortTowardShaftN; crankTorqueNm };
};
type D01Run = { strokeM; cycleSpanRad;                              // 2π, or 4π for a four-value half-turn list
  torqueCurve: TorqueCurve /* kind 'engine' */ };
// Also offered, so that no consumer restates D01's physics:
//   d01WorkBetween(params, fromRad, toRad)   work of the crank torque, closed form
//   d01InertiaForceAt({ crankRadiusM, rodLengthM, reciprocatingMassKg, crankSpeedRadS }, theta)   F_I alone, no gas load needed
// Model<D01Params, D01Run, D01Query>, kind 'swept', coordinate: crank angle in radians.
```

- **Imports (master A3):** `queryAt` (M04), `velocitiesAt` (K02), `accelerationsAt` (K06), through their declared APIs only. Millimetre arguments converted at the call. D01's model restates no kinematic formula; the lesson quotes K06's two forms of the acceleration.
- **Statuses:** `valid`, `invalid-input`; per-quantity `infeasible` for the reversal speed. Never `event-limited`: a full turn always exists when l > r.
- **Diagnostics:** `D01.rod-not-longer-than-crank`, `D01.crank-out-of-range`, `D01.speed-out-of-range`, `D01.static-case`.
- **Method:** closed form at every angle, for the reversal speed and for the work between two angles. Only the greatest values over a cycle are searched: a grid of 3600 points, then a bounded golden-section refinement.
- **Tolerances (proposed):** error at most atol + rtol × the natural scale of the quantity (master S4), with rtol 10⁻⁹ and atol 10⁻¹² in its unit. The master's design target is 10⁻⁸; the reference's two closed-form routes agree to 1.9 × 10⁻¹³, so the tighter value is safe.

**9. Fixtures (25).**

| Fixture | Purpose | Two methods compared |
|---|---|---|
| `D01-F0` | Starter hand-check | Vector statics; virtual work; numerical ratio |
| `D01-F1-000` to `-180` | Preset every 30° | The same three for torque; vector form and angle form for each force; closed-form acceleration against a second difference of position |
| `D01-F2` | Largest error of the short forms at n = 2.5, 3.5, 5 | Search over a turn |
| `D01-F3`, `D01-F4` | Vertical engine; double-acting engine | As `D01-F1` |
| `D01-F5a` to `e` | Reversal speed in five settings, one with no answer | Closed form against the root of F_P(ω) |
| `D01-F6` | Crank at rest | As `D01-F1` |
| `D01-F7a` to `e` | Five invalid inputs | Status and code only |
| `D01-F8a`, `b` | The two stops | Torque zero; acceleration against rω²(1 ± 1/n) |
| `D01-F9` | Work of the inertia torque from 0 to θ equals −½ m_R v², and is zero over a turn | Closed form against Simpson's rule, 4000 cells |

### 6.2 D02 Turning moment and energy

**1. The one idea.** "The area under the torque curve is work. While the engine's torque is above the load the machine stores the extra; while it is below, the machine gives it back. The fluctuation of energy is the gap between the most and the least it ever holds."

**2. The commonest wrong idea.** "The machine holds the most energy where the torque is greatest." At the preset the torque is greatest, 1550 N·m, at 45°, where the stored energy is +200.000 J. The stored energy goes on rising while the torque is above the load, and peaks at +412.2555 J at 81.116°, where the falling torque crosses the load line (`D02-F1`). A second wrong idea is to convert a diagram's areas with the angle scale in degrees; the answer is then wrong by a factor of 57.296 (`D02-F4`).

**3. Objectives.**

| ID | The learner can |
|---|---|
| D02-O1 | Find the work per cycle and the mean torque of a given torque curve |
| D02-O2 | Find where the curve crosses the load line, and say at each crossing whether the stored energy is at a high or a low |
| D02-O3 | Find the fluctuation of energy and its coefficient, by integration and by a running total of areas, with the area scale in radians |
| D02-O4 | Say when a steady fluctuation does not exist, and why |

**4. Prerequisites.** D01 (crank torque and its sign). From outside the course: the integral as an area; work of a torque = torque × angle in radians.

**5. Activity groups (three).**

| Group | What the learner does | What they find `[Derived]` |
|---|---|---|
| A. Area is work | Preset curve 1000 + 400 sin 2θ − 150 cos 4θ N·m with the load at the mean. Predicts where the stored energy is highest, then reveals the energy curve | Work per cycle 6283.185 J, mean 1000 N·m. Crossings at 8.884°, 81.116°, 188.884° and 261.116°. Lowest energy −12.2555 J at 8.884°, highest +412.2555 J at 81.116°. Fluctuation 424.511 J; coefficient 0.067563 |
| B. Change the shape | Changes one term at a time | Two-per-turn term 200, 400, 600 N·m: fluctuation 238.886, 424.511, 617.500 J. Four-per-turn term 0, −150, −300 N·m: 400.000, 424.511, 477.772 J. The mean, and so the work, never changes |
| C. The area ledger | Six areas read from a diagram, +320, −410, +280, −350, +490, −330 mm², with 1 mm = 400 N·m and 1 mm = 5°. Keeps a running total | Running totals 0, +320, −90, +190, −160, +330, 0 mm² (the lesson names them after the areas, "after the fifth area", not by a crossing number). Fluctuation 490 mm². 1 mm² = 34.906585 J, so 17104.227 J (`D02-F4`) |

**6. The Experiment.** Plot-first.

*Inputs.*

| Input | Unit | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Crank angle (cursor) | degree | 0 to 360 | 1 | 0 | Guided |
| Two-per-turn term (sine) | N·m | 0 to 600 | 50 | 400 | Guided |
| Four-per-turn term (cosine) | N·m | −300 to 0 | 50 | −150 | Guided |
| Mean torque | N·m | 200 to 2000 | 50 | 1000 | Explore |
| Load torque | N·m | "equal to the mean", or 0 to 2000 | 50 | equal to the mean | Explore |
| Curve | choice | the preset; a straight-line curve (`D02-F3`); the engine of the previous topic with a load of [+1200, −1200] N on the two half turns (`D02-F5`) | | preset | Explore |

*What is shown.* Above: torque against crank angle, the load line, and the areas between them shaded in two tones with their signs. Below, on the same angle axis: stored energy, with a marker at each crossing and a bracket for the fluctuation. Four readouts: work per cycle, mean torque, fluctuation of energy, coefficient.

*What the learner changes and predicts.* Before the energy curve is shown: "Where in the turn does the shaft hold the most energy: at 45°, at about 81°, or at 90°?" In group B: "If this term is made larger, will the work per turn change? Will the fluctuation?"

*Initial state.* Paused, preset, cursor at 0° (torque 850.000 N·m, stored energy 0), energy curve hidden until the first prediction is made.

*Invalid and limiting states.*

| State | Status | What the learner reads |
|---|---|---|
| Both terms zero: the torque never leaves its mean (in the Experiment a steady 1000 N·m; `D02-F6` is a steady 250 N·m) | `valid`, fluctuation 0, diagnostic `D02.no-fluctuation` | "The torque is steady. There is nothing for a flywheel to do." |
| The work in over a cycle does not equal the work out (the load takes more or less work per cycle than the engine gives) | The run is `valid` for work and torque; fluctuation and coefficient are `infeasible`; diagnostic `D02.cycle-does-not-balance` (DR9) | "The load takes more work per cycle than the engine gives. The machine slows down every cycle, so there is no steady fluctuation." If the load takes less: "The engine gives more work per cycle than the load takes. The machine speeds up every cycle, so there is no steady fluctuation." |
| A load above the largest torque: the curve never reaches it | As above, with no crossings (`D02-F7`: load 1600 N·m against a largest torque of 1550 N·m; −3769.911 J per cycle) | The same sentence |
| The work per cycle is zero | Fluctuation `valid`; coefficient `singular` (`D02-F8`: the inertia torque of the engine rig alone, fluctuation 6.925490 J = ½ m_R v_max²) | "Not defined: the work per cycle is zero, so the ratio has no value." (DD-7) |
| A balanced cycle whose work is negative | Fluctuation `valid`; coefficient `unsupported` | "Not defined: this cycle gives no work to compare the swing with." |
| A ledger with no mean torque and cycle angle given | Work, mean and coefficient `unsupported`; the fluctuation stays | "A list of areas does not say how much work one cycle does." |
| A straight-line curve that does not end at its starting torque, or a harmonic order that does not repeat over the cycle | `invalid-input` (proposed in the D02 specification) | The field's own message |
| A ledger of areas that does not return to zero | `invalid-input`, `D02.areas-do-not-close` (`D02-F4x`, +30 mm² left over) | "These areas do not add up to zero. Check the last area, or the mean line." Closure tolerance for rounded data: FD-7 |
| The curve touches the load line without crossing | `valid`; a touch is not a high or a low of energy | Nothing special |
| A straight-line curve with angles out of order, or not spanning the cycle | `invalid-input`, `D02.vertices-out-of-order` or `D02.curve-does-not-span-the-cycle` (`D02-F10x`) | "The angles must go up from one corner to the next. Check the order of the points." or "The curve must cover the whole cycle, from 0° to the end of the cycle." |

**7. Solved problems and assessment shape.**

| Type `[Memory]` | Worked case `[Derived]` | Result |
|---|---|---|
| Torque given as a formula, load steady | The preset (`D02-F1`) | Group A |
| Engine torque and load torque both vary | 1500 + 450 sin 3θ against 1500 + 180 sin θ N·m (`D02-F2`) | Crossings at 0, 53.729, 126.271, 180, 233.729, 306.271°. Highest +218.475 J at 53.729°, lowest −278.475 J at 126.271°. Fluctuation 496.951 J; coefficient 0.052728 |
| Torque as straight lines | Corners (0, 0) (60, 900) (150, 400) (180, 0) (240, −300) (330, −100) (360, 0), degrees and N·m (`D02-F3`) | Work 1099.557 J, mean 175.000 N·m, crossings 11.667° and 166.875°, fluctuation 1085.058 J, coefficient 0.986814 |
| Areas from a diagram | Group C | Group C |

The engine of the previous topic (`D02-F5`) is shown in the Experiment's Explore choice, not as a solved problem: work per turn 192.000 J, mean 30.558 N·m, fluctuation 28.153 J, coefficient 0.146629.

Assessment: eight items, two per objective. Kinds: read a value from the plot (2); numeric with unit, tolerance 0.5 % proposed, angles within 0.5° (3); mark the crossing where the energy is highest (1); a ledger to complete (1); "this load is never met: what happens?" (1).

**8. Model API sketch.**

```ts
type D02Params = {
  curve: TorqueCurve;
  load: { kind: 'mean' } | { kind: 'constant'; torqueNm: number } | { kind: 'curve'; curve: TorqueCurve };
};
type D02Run = {
  cycleSpanRad; workPerCycleJ: Numeric; meanTorqueNm: Numeric; netWorkPerCycleJ: Numeric;  // a bare ledger has none
  crossingsRad: number[]; energyAtCrossingsJ: number[]; breakpointsRad: number[];         // corners, steps and crossings
  energyMax: { angleRad; valueJ }; energyMin: { angleRad; valueJ };   // the first of equal highs and lows
  fluctuationOfEnergyJ: Numeric; coefficientOfFluctuationOfEnergy: Numeric;
};
type D02Query = { torqueNm; loadTorqueNm; storedEnergyJ };            // each a Numeric
// Model<D02Params, D02Run, D02Query>, kind 'swept', coordinate: crank angle in radians over one cycle.
```

- **Statuses:** `valid`, `invalid-input`; per-quantity `infeasible` (cycle does not balance), `singular` (zero work) and `unsupported` (negative work; a ledger without a mean torque and cycle angle).
- **Diagnostics:** `D02.no-fluctuation`, `D02.cycle-does-not-balance`, `D02.areas-do-not-close`.
- **How the integral is taken, by kind of curve.**

| Kind | Stored energy | Crossings | Error |
|---|---|---|---|
| `harmonic` | Closed-form antiderivative | Sign changes on a grid of cells 0.1° wide, each refined by bisection (bounded) | Rounding only, once the crossings are found. A pair of crossings inside one cell would be missed; the energy between them is at most max\|T′\| h² / 4, with h the cell width. A cell-splitting rule with a bound and a fixture is needed at T1 |
| `polyline` | Exact quadratic on each segment | Exact, one linear equation per segment | Rounding only |
| `areas` | Running total | Given | None; the ledger must close |
| `engine` | D01's work between two angles (closed form, owned by D01), less the load's own work up to that angle | As `harmonic` | As `harmonic` |
| `sum` | Sum of the parts' energies | Exact on the merged corners if every part is straight lines; otherwise as `harmonic` | As its parts |

- **Independent check, used only in tests:** Simpson's rule on the grid, with the triangle between the last node and the crossing added. On the preset it agrees with the closed form to 1.3 × 10⁻⁹ at 3600 cells and 9.7 × 10⁻¹¹ at 7200. (The energy read at the nearest node, without that triangle, misses one extreme by at most max\|T′\| h² / 8 and the fluctuation by at most max\|T′\| h² / 4; the latter is what the reference output prints.) A straight-line curve must not be integrated on a grid whose nodes miss its corners: the error is then 8.274 × 10⁻⁴ J at 1001 cells and 8.483 × 10⁻⁵ J at 2003, against 6.8 × 10⁻¹³ J when the corners are nodes (`D02-F3`).
- **Tolerances (proposed):** closed-form outputs rtol 10⁻⁹ on the work per cycle; crossings 10⁻⁹ rad; grid comparisons 10⁻⁷.

**9. Fixtures (10).** `D02-F0` starter hand-check; `F1` preset; `F2` varying load, crossings also in closed form; `F3` straight lines, three grids; `F4` ledger and `F4x` ledger that does not close; `F5` engine curve; `F6` constant torque; `F7` load never met; `F8` zero work.

### 6.3 D03 Flywheel sizing and speed

**1. The one idea.** "A flywheel does not add power. It lends energy when the engine is weak and takes it back when the engine is strong. A heavier flywheel lends the same energy for a smaller change of speed."

**2. The commonest wrong idea.** "A bigger flywheel reduces the fluctuation of energy." The fluctuation of energy belongs to the torque curve and the load: at the preset it is 424.5111 J whatever the flywheel. Halving the inertia doubles the coefficient of fluctuation of speed to 0.04; doubling it halves the coefficient to 0.01 (`D03-F1`). A second wrong idea is to read "2 %" as 2 % above and below; that halves the flywheel, 10.753 kg·m² in place of 21.506 kg·m².

**3. Objectives.**

| ID | The learner can |
|---|---|
| D03-O1 | Find the inertia that keeps the speed within a stated total fluctuation, from the fluctuation of energy and the mean speed; and the reverse |
| D03-O2 | Find the highest and lowest speeds and say where in the cycle each occurs |
| D03-O3 | Tell the exact speed curve from the linearised one and the midpoint speed from the time-average speed, and say when the difference matters |
| D03-O4 | Recognise a flywheel too light to carry the cycle, and find where the machine stops |

**4. Prerequisites.** D02 (stored energy, fluctuation of energy). From outside the course: kinetic energy of a rotating body, ½ I ω²; moment of inertia as a given number.

**5. Activity groups (three).**

| Group | What the learner does | What they find `[Derived]` |
|---|---|---|
| A. Size it | The previous topic's curve at 300 rev/min. Target: speed within 2 % in total. Tries inertias 2, 5, 10, 20 and 40 kg·m² | Coefficients 0.21506, 0.08602, 0.04301, 0.02151, 0.01075. The target needs 21.506 kg·m², which gives 297.000 to 303.000 rev/min. The fluctuation of energy is 4.000 % of the 10612.777 J stored at the mean speed |
| B. Watch the speed | Follows the speed round one cycle and switches on the linearised curve | Fastest at 81.116° and again at 261.116°, where the stored energy is highest; slowest at 8.884° and again at 188.884°. With the sized flywheel the estimate from the slowest point, dividing by I ω_mid, differs from the exact curve by at most 0.0050 % of the mean speed; with one twenty times lighter (speed 25.133 to 37.699 rad/s) by 2.0000 % |
| C. Too light | The speed is known at one moment: 90 rev/min at the fastest point. Starts at 12 kg·m² and lowers it to 10, 9 and 8 | The flywheel must be more than 9.558 kg·m². The lowest speed is 40.60 rev/min with 12 and 18.92 rev/min with 10. With 9 the machine stops at 175.9°. With 8 it holds 355.306 J where the turn takes out 424.511 J, and it stops at 165.485° (`D03-F4b`; values from `d03_reference_output.txt`, not from this plan's script) |

A note for the reviewer: with 60 rev/min at the fastest point, the smallest inertia and the sized inertia of group A are both 21.505982 kg·m², by coincidence of the chosen speeds. The D03 specification therefore uses 90 rev/min in the activity of group C, and keeps the 60 rev/min case as a worked problem (`D03-P009`) that says the equal number is chance.

**6. The Experiment.** Plot-first.

*Inputs.*

| Input | Symbol | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|---|
| Crank angle (cursor) | θ | degree | 0 to 360 | 1 | 0 | Guided |
| Flywheel inertia | I | kg·m² | 0.1 to 40 | 0.1 below 1, then 1 | 20 | Guided |
| Mean speed | N | rev/min | 60 to 600 | 10 | 300 | Guided |
| Allowed fluctuation of speed, in total | C_s | % | 0.5 to 10 | 0.5 | 2 | Guided (group A) |
| How the speed is stated | | choice | mean speed; speed at a named angle | | mean speed (group C's preset sets "at a named angle") | Explore |
| Torque curve | | choice | any curve of the previous topic | | its preset | Explore |

*What is shown.* Speed against crank angle with a band from the lowest to the highest speed; the previous topic's stored-energy curve above it on the same axis; a flywheel that turns (display only: playback speed is not the physical speed, master U4). Four readouts: fluctuation of energy, coefficient of fluctuation of speed, highest speed, lowest speed.

*What the learner changes and predicts.* "If the flywheel is made twice as heavy, what happens to the fluctuation of energy? To the change of speed?" Then: "How light can the flywheel be before the machine cannot finish a cycle?"

*Initial state.* Paused, I = 20 kg·m² at 300 rev/min: coefficient 0.02151, speed 296.77 to 303.23 rev/min.

*Invalid and limiting states.*

| State | Status | What the learner reads |
|---|---|---|
| Inertia or speed not positive or out of range; allowed fluctuation 0 or less, or 2 or more; angle outside the cycle; not a number | `invalid-input`: `D03.inertia-out-of-range`, `D03.speed-out-of-range`, `D03.fluctuation-out-of-range`, `D03.angle-out-of-range`, `D03.not-finite` (`D03-F27-1` to `4`) | One plain sentence for each (D03 specification 2.6) |
| Mean speed stated, flywheel so light that the formula's coefficient is 2 or more (lowest speed zero or below) | `infeasible`, `D03.no-running-speed` (`D03-F5`). At 300 rev/min the limit is 0.215060 kg·m² | "Not defined: no flywheel this light can run at this mean speed with this torque curve." |
| Speed stated at an angle, stored energy runs out (reaching exactly zero counts) before the cycle is complete | `event-limited`, `D03.stall`, valid from the stated angle to the stall angle, with the smallest inertia that would complete the cycle (`D03-F4`) | "The flywheel's energy runs out at 162°. The machine stops." The cycle time and the time-average speed have no value |
| A ledger of areas from the previous topic, which gives the swing of energy but no curve | Sizing works; the speed curve, the angles of the highest and lowest speeds, the at-angle statement, the cycle time and the query are `unsupported` | "A table of areas gives the swing of energy, not the energy at each angle. The speed curve needs the torque curve itself." |
| No fluctuation of energy (steady torque) | `valid`; coefficient 0; one speed | "The speed does not change." |
| A very heavy flywheel | `valid`; coefficient tends to zero | Nothing special |
| The previous topic's cycle does not balance | `infeasible`; the upstream diagnostic `D02.cycle-does-not-balance` is passed on | "The engine and the load do not balance over a cycle, so the speed never settles." |

**7. Solved problems and assessment shape.**

| Type `[Memory]` | Worked case `[Derived]` | Result |
|---|---|---|
| Inertia for an allowed fluctuation | 424.511 J, 300 rev/min, 2 % in total (`D03-F1`) | 21.506 kg·m²; 31.1018 to 31.7301 rad/s |
| Speeds from a given flywheel | The same curve with 1.075299 kg·m² (`D03-F2b`) | 25.1327 to 37.6991 rad/s; coefficient 0.4. Cycle time 0.201557 s; time-average speed 31.1733 rad/s, 0.7723 % below the midpoint |
| Speed stated at an angle | 1.075299 kg·m², 31.4159 rad/s at 0° (`D03-F3`) | Exact 31.0510 to 41.8776 rad/s. The estimate from the known speed gives 43.6195 rad/s at the top, 4.1595 % too high |
| Stall | 60 rev/min at the fastest point, 17.205 kg·m² (`D03-F4`) | The flywheel must be more than 21.506 kg·m²; it holds 339.609 J and stops at 162.247° |
| Optional: a rim-type flywheel (FD-8) | 21.506 kg·m² at a mean rim radius of 0.45 m, cast iron of 7200 kg/m³ (`D03-F6`) | Mass 106.202 kg; section 5216.9 mm² (51.07 mm × 102.15 mm, taking the width as twice the thickness); rim speed 14.2785 m/s; hoop stress 1.4679 MPa. A limit of 6 MPa would allow 28.868 m/s |

Assessment: nine items, three for D03-O1 and two for each other objective. Kinds: numeric with unit (5), "in total" against "above and below" (1), a choice of factor with the inertia tripled and the middle speed halved (1), mark the fastest point on the energy curve (1), "will this machine complete the cycle?" with a reason (1).

**8. Model API sketch.**

```ts
type D03Params = {
  energy: D02Params;                       // consumed through D02's API
  inertiaKgM2: number;                     // greater than 0
  speed: { kind: 'midpoint'; speedRadS: number } | { kind: 'at-angle'; angleRad: number; speedRadS: number };
};
type D03Run = {
  fluctuationOfEnergyJ; speedMidRadS;
  speedMaxRadS: Numeric; speedMinRadS: Numeric; coefficientOfFluctuationOfSpeed: Numeric;
  cycleTimeS: Numeric; timeMeanSpeedRadS: Numeric;
  stallAngleRad?: number; validIntervalRad: [number, number];
  smallestInertiaKgM2: number;     // midpoint: ΔE / (2 ω_mid²); at an angle: 2 [E(θ_ref) − E_min] / ω_ref²
};
type D03Query = { speedRadS; speedLinearisedRadS; flywheelEnergyJ; timeFromRefS };  // each a Numeric
// Pure helpers: inertiaFor(fluctuationOfEnergyJ, speedMidRadS, coefficient) and, for a time schedule
// with no torque curve, speedAfter(speedBeforeRadS, energyGivenJ, inertiaKgM2).
// Model<D03Params, D03Run, D03Query>, kind 'swept', coordinate: crank angle in radians.
```

- **Statuses:** `valid`, `event-limited` (stall), `infeasible` (no running speed; upstream imbalance), `invalid-input`; per quantity, `unsupported` (a ledger of areas) and `singular` (time to the stall angle exactly at the limit).
- **Diagnostics:** `D03.stall`, `D03.no-running-speed`, `D03.no-fluctuation` and the five input codes above.
- **Method:** the speed curve is the energy balance in closed form at every angle; no time stepping in the model. The cycle time is the integral of dθ/ω, taken piece by piece between D02's breakpoints on D03's own nodes (D02 declares no grid).
- **Independent check, used only in tests:** fourth-order time stepping of I dω/dt = T − T_load. At a step of 10⁻⁴ s it follows the exact curve to 1.0 × 10⁻¹² rad/s with the sized flywheel and gives the same cycle time to 4.3 × 10⁻¹⁴; the stall angle agrees to 8.5 × 10⁻¹⁶.
- **Tolerances (proposed):** speeds and inertia rtol 10⁻⁹; cycle time, time-average speed and time from the reference angle 10⁻⁸ (10⁻⁶ within 0.1 % of the limit inertia or of C_s = 2); stall angle 10⁻⁶ rad.
- **A limit the lesson states once.** The usual method draws the torque curve at the mean speed and puts all the inertia in the flywheel. With the engine rig and a flywheel of 0.05 kg·m² that gives a coefficient of 0.056305; keeping the piston's mass in the energy equation gives 0.055693, a difference of 1.100 % (`D03-F7`).

**9. Fixtures (9).** `D03-F0` starter hand-check; `F1` sizing, with the "above and below" reading; `F2a`, `F2b` speed curves, exact, linearised and time-stepped; `F3` speed stated at an angle; `F4` stall; `F5` no running speed; `F6` rim (optional); `F7` size of the idealisation.

### 6.4 D05 Four-stroke idealised torque

Taught fourth, before D04 (section 0.5).

**1. The one idea.** "A four-stroke cylinder gives one working stroke in two turns of the crank. Its cycle is 720° long, so its power is the work of one cycle times **half** the turns per second."

**2. The commonest wrong idea.** "Power is the work per cycle times the revolutions per second." For the preset that gives 18750 W. The engine completes a cycle every two revolutions, so the power is 9375 W, exactly half (`D05-F1`). The same mistake drawn on a plot is one working pulse every 360°: a 1050 J pulse every turn means 167.113 N·m and 26250 W, every two turns 83.556 N·m and 13125 W (`D05-F4`).

**3. Objectives.**

| ID | The learner can |
|---|---|
| D05-O1 | Place the four strokes on a 720° axis and give the sign of the work done on the crank in each |
| D05-O2 | Find the net work per cycle and the mean torque (net work divided by 4π) |
| D05-O3 | Find the power from the net work per cycle and the speed |
| D05-O4 | Find the fluctuation of energy of the cycle and the flywheel it calls for |

**4. Prerequisites.** D02 (work, mean torque, stored energy), D03 (for D05-O4 only). D01 is named by the starter; it is needed only for the optional stroke shape of group C.

**5. Activity groups (three).**

| Group | What the learner does | What they find `[Derived]` |
|---|---|---|
| A. Four strokes, one that pays | Stroke works −30, −220, +1050, −50 J (suction, compression, expansion, exhaust), each drawn as a triangle. Adds them | Net work 750 J. Peaks −19.099, −140.056, +668.451 and −31.831 N·m. The mean torque is only 59.683 N·m, less than a tenth of the peak |
| B. From work to power | Predicts the power at 1500 rev/min, then doubles the speed | 9375 W, not 18750 W. At 3000 rev/min: 18750 W, with the same work per cycle and the same fluctuation of energy |
| C. What the flywheel must carry | Reveals the stored-energy curve; then changes one stroke | Lowest at 368.036°, highest at 531.964°. Fluctuation 870.871 J, 1.161 times the net work. Compression −320 J: net 650 J, 8125 W, fluctuation 893.787 J. Expansion +1250 J: net 950 J, 11875 W, fluctuation 1023.781 J. For a 4 % total fluctuation of speed at 1500 rev/min the preset needs 0.882376 kg·m² |

**6. The Experiment.** Plot-first.

*Inputs.*

| Input | Unit | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Crank angle (cursor) | degree | 0 to 720 | 1 | 0 | Guided |
| Work in the expansion stroke | J | 0 to 2000 | 50 | +1050 | Guided |
| Work in the compression stroke | J | −500 to 0 | 10 | −220 | Guided |
| Speed | rev/min | 600 to 3000 | 100 | 1500 | Guided |
| Work in the suction stroke | J | −100 to 0 | 5 | −30 | Explore |
| Work in the exhaust stroke | J | −200 to 0 | 5 | −50 | Explore |
| Shape of each stroke | choice | a triangle; a steady gas load through the real crank | | triangle | Explore |

*What is shown.* Torque against crank angle over 720° with the four strokes named along the axis and the mean line drawn; four bars for the stroke works and a fifth for the net; the stored-energy curve below. Four readouts: net work per cycle, mean torque, power, fluctuation of energy.

*What the learner changes and predicts.* "The engine turns at 1500 rev/min and gives 750 J each cycle. What is its power?" (two choices and a free entry). "Where will the mean line lie: near the top of the working stroke, halfway, or close to zero?"

*Initial state.* Paused, preset, cursor at 0°, the stored-energy curve hidden until group C.

*Invalid and limiting states.*

| State | Status | What the learner reads |
|---|---|---|
| Net work negative (the engine is being driven) | `valid`, diagnostic `D05.net-work-not-positive`; power reported with its sign, never made positive (`D05-F3`: −20 J, −1.592 N·m, −250 W); coefficient of fluctuation of energy not defined | "This cycle takes in more work than it gives out. It cannot run by itself." |
| Net work exactly zero | `valid`, the same diagnostic; torque and power zero; fluctuation still reported; coefficient `singular`, as in D02 | "Not defined: the work per cycle is zero." |
| All four works zero | `valid`; zero torque; `D02.no-fluctuation` passed on | "Nothing happens in this cycle." |
| Speed zero or negative | `invalid-input`, `D05.speed-not-positive` `[New]` (`D05-F7a`, `F7b`) | "Choose a speed above zero." |
| A 360° cycle asked of this topic | `unsupported`, `D05.not-four-stroke` `[New]`. The two-stroke and steam cases belong to D02 and D04 | "This topic covers the four-stroke cycle." |

**7. Solved problems and assessment shape.**

| Type `[Memory]` | Worked case `[Derived]` | Result |
|---|---|---|
| Stroke works given; find mean torque, power, fluctuation | The preset (`D05-F1`) | Groups A to C |
| Stroke areas given in mm² with scales | Authored in the D05 specification (`D05-F14`, `D05-F15`) | Fluctuation of energy and flywheel |
| A more faithful shape | A steady gas load in each stroke, −375, +2750, +13125 and +625 N toward the shaft, through the engine rig's crank (`D05-F2`) | Same net work and mean torque. Peak 546.128 N·m, about 75.14° after the stop. Fluctuation 869.890 J against the triangles' 870.871 J |
| A cycle that does not pay | Expansion 280 J against 300 J of losses (`D05-F3`) | −20 J, −250 W |

Assessment: eight items, two per objective. Kinds: order the strokes and sign them (2), numeric with unit (3), "which power is right, and what is wrong with the other?" (1), read the lowest-energy angle from the plot (1), a one-line explanation of why the mean torque is so far below the peak (1).

**8. Model API sketch.**

```ts
type D05Params = {
  strokeWorksJ: [suction: number, compression: number, expansion: number, exhaust: number];
  shape: { kind: 'triangle' } | { kind: 'steady-load-through-crank'; crankRadiusM: number; rodLengthM: number };
  crankSpeedRadS: number;                  // greater than 0
};
type D05Run = {
  cycleSpanRad;                            // always 4π
  netWorkPerCycleJ; meanTorqueNm; powerW; strokePeakTorquesNm: number[];
  torqueCurve: TorqueCurve;                // 'polyline' for triangles, 'engine' with a load per half turn otherwise
  energy: D02Run;                          // work, mean and fluctuation come from D02, not recomputed here
};
// Model<D05Params, D05Run, D05Query>, kind 'swept', coordinate: crank angle over 720°.
```

- **Owns:** the stroke schedule on 720°, and the power relation. **Consumes:** D02 for every integral; D01's load per half turn for the optional shape (D05 builds the four values; D01 evaluates the torque).
- **Statuses:** `valid`, `invalid-input`, `unsupported`; per-quantity `singular` at zero net work.
- **Diagnostics:** `D05.net-work-not-positive`.
- **Method and error:** triangles are a polyline, so D02's exact segments apply. The fluctuation of a single working triangle also has a hand form, W_e (1 − T_mean / T_peak)², which the reference uses as its second method (agreement exact to rounding). It holds only when the mean torque is above zero and below the expansion peak and the other three strokes do no positive work.
- **Tolerances (proposed):** rtol 10⁻⁹ on the net work.
- **What the lesson must say (DR11):** the stroke works are given numbers, not the result of a combustion model. No claim is made about a real engine's pressure diagram. The speed control changes only how often the cycle happens (in a real engine the torque curve changes with speed too); at twice the speed the flywheel for the same coefficient is a quarter of the size. The crank shape leaves out the piston's mass, and the lesson does not say that the mass never matters.
- **Phase reference.** The curve starts with the suction stroke at θ = 0, so the working stroke starts at 360°. The D05 specification also lets the model accept either sign for any stroke work (the sliders keep the usual signs).

**9. Fixtures (5).** `D05-F0` starter hand-check; `F1` preset; `F2` crank shape; `F3` net work not positive; `F4` 360° against 720°.

### 6.5 D04 Multi-cylinder torque

**1. The one idea.** "More cylinders, evenly spaced, do not add their fluctuations. Each fills the gaps the others leave, so the shaft gets more work and a smoother torque at the same time." This is said of the curves used here; it is not a rule for every curve (two cylinders 180° apart on the curve of 6.2 are no smoother on an equal basis).

**2. The commonest wrong idea.** "Two cylinders give twice the fluctuation of one." With the four-stroke cylinder of the previous topic, one cylinder has a fluctuation of 870.871 J; two firing 360° apart give twice the work with 679.467 J; four give four times the work with 187.500 J (`D04-F2`). A second wrong idea: "the firing order changes the torque curve." The orders 1-3-4-2 and 1-2-4-3 use the same set of firing delays and give the same curve (`D04-F3`); firing order can matter for balance and bearing loads, which this topic does not cover (D09 treats the balance of a given crank arrangement; no topic yet treats the bearing loads).

**3. Objectives.**

| ID | The learner can |
|---|---|
| D04-O1 | Build the combined torque curve by shifting one cylinder's curve and adding, on one cycle length |
| D04-O2 | Find the firing delays for evenly spaced cylinders (cycle length divided by the number of cylinders), and from a given firing order |
| D04-O3 | Compare the fluctuation of energy of one and of several cylinders **on an equal basis**, the same work per cycle |
| D04-O4 | Explain what uneven spacing costs |

**4. Prerequisites.** D05 (the 720° curve), D02 (stored energy and its fluctuation). D01 is named by the starter and is needed only for the two-engine case in Explore.

**5. Activity groups (three).**

| Group | What the learner does | What they find `[Derived]` |
|---|---|---|
| A. Add a second cylinder | Predicts, then adds a cylinder firing 360° after the first | Work 1500 J per cycle, mean 119.366 N·m. Fluctuation 679.467 J, coefficient 0.452978, against 870.871 J and 1.161161 for one. One cylinder doing 1500 J would have 1741.741 J, 2.563 times as much |
| B. Count up | Three, four and six cylinders, evenly spaced | Fluctuation 430.038 J, 187.500 J and 75.496 J; coefficient 0.191128, 0.062500 and 0.016777. Against one cylinder of the same work: 6.075, 18.579 and 69.212 times smaller. With four, the torque never falls below zero; with six it stays between 261.014 and 534.761 N·m |
| C. Space them badly | Two cylinders firing 180° and then 540° apart | Fluctuation 1118.757 J, more than one cylinder alone (870.871 J), although the work has doubled |

**6. The Experiment.** Plot-first.

*Inputs.*

| Input | Unit | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Crank angle (cursor) | degree | 0 to 720 | 1 | 0 | Guided |
| Number of cylinders | count | 1, 2, 3, 4, 6 | | 1 | Guided |
| Spacing | choice | even; uneven (group C); chosen firing delays | | even | Guided |
| Firing delay of each cylinder | degree | 0 up to, not including, the cycle length | 10 | even | Explore |
| Firing order | list | every cylinder once | | 1-3-4-2 for four | Explore |
| One cylinder's curve | choice | previous topic's preset (720°); the D02 preset curve (360°); the engine rig of D01 (360°), hidden until D01 and D02 are built | | preset | Explore |

*What is shown.* Each cylinder's curve as a thin line, the sum as a heavy line, the mean line; the stored-energy curve below. Readouts: work per cycle, mean torque, fluctuation of energy, coefficient. One comparison line: "One cylinder doing the same work: … J".

*What the learner changes and predicts.* "A second cylinder is added. Will the fluctuation of energy double, stay about the same, or fall?" Before group C: "The two cylinders now fire close together. Better or worse than one cylinder?"

*Initial state.* Paused, one cylinder: the previous topic's result unchanged (870.871 J; ratio to itself 1.000).

*Invalid, unsupported and limiting states.*

| State | Status | What the learner reads |
|---|---|---|
| A firing order that leaves a cylinder out or names one twice | `invalid-input`, `D04.firing-order-not-a-permutation` (`D04-F5a`) | "The firing order must name every cylinder once." |
| Fewer or more firing delays than cylinders | `invalid-input`, `D04.delay-count-mismatch` (`D04-F5b`) | "Give one firing delay for each cylinder." |
| A firing delay outside the cycle | `invalid-input`, `D04.delay-outside-cycle` (`D04-F5c`) | "A firing delay must lie from 0 up to, but not including, the cycle angle (here 720°)." |
| The single cylinder's curve does not match the declared cycle | `unsupported`, `D04.mixed-cycle-basis` (`D04-F5d`) | "Cylinders on a 360° cycle and on a 720° cycle cannot be added on one axis." |
| One cylinder | `valid`; the single curve unchanged (`D04-F2-1`) | Nothing special |
| Two or more cylinders with the same firing delay | `valid`, `D04.cylinders-coincide` `[New]` with `D04.uneven-firing` (`D04-F6`, `F6b`) | "The cylinders that fire together act on the shaft like one larger cylinder." |
| The combined torque is steady (two equal sine curves half a turn apart) | `valid`, `D02.no-fluctuation` passed on (`D04-F0`) | "The cylinders cancel each other's rise and fall exactly." The equal-basis ratio has no value (`singular`) |
| Spacing that is not even, including spacing that would be even on the other cycle length | `valid`, `D04.uneven-firing` `[New]` | A sentence that the cylinders do not fire at equal intervals |

**7. Solved problems and assessment shape.**

| Type `[Memory]` | Worked case `[Derived]` | Result |
|---|---|---|
| Four-stroke, several cylinders | Groups A to C (`D04-F2`) | As above |
| Torque given as a formula for one cylinder, three cylinders 120° apart on a 360° cycle | Each 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m (`D04-F1`) | The sum is 1200 + 180 sin 3θ + 75 cos 6θ N·m: only the terms whose order is a multiple of three survive. Fluctuation 128.854 J against 550.615 J for one cylinder; on an equal basis 12.820 times smaller |
| Two engines with cranks at right angles | Two engine rigs of D02 (`D04-F4`; reference only until then) | Fluctuation 18.031 J and coefficient 0.046957, against 28.153 J and 0.146629 for one; on an equal basis 3.123 times smaller |
| Firing delays from a firing order | 1-3-4-2 and 1-2-4-3 (`D04-F3`) | Firing delays by cylinder 0, 540, 180, 360° and 0, 180, 540, 360°; the same combined curve |

Assessment: eight items, two per objective. Kinds: firing delays for a given count (1), build a sum at one angle from two readings (1), numeric with unit (3), equal-basis comparison as a ratio (1), "which spacing is smoother, and why?" (1), "does the firing order change this curve?", with the delays (1).

**8. Model API sketch.**

```ts
type D04Params = {
  cycleSpanRad;                            // 2π or 4π, stated, and checked against the single curve
  single: TorqueCurve;                     // from D05, D02 or D01, through their APIs
  cylinders: number;                       // a whole number from 1 to 12
  firing: { kind: 'even' }
        | { kind: 'delays'; delaysRad: number[] }
        | { kind: 'order'; order: number[] };          // evenly spaced firing, in this order
};
type D04Run = {
  cycleSpanRad; firingDelaysRad: number[];
  torqueCurve: TorqueCurve;                // kind 'sum'
  energy: D02Run;                          // from D02
  equalBasis: { singleFluctuationJ: Numeric; ratio: Numeric };
};
// Model<D04Params, D04Run, D02Query & { partsNm: number[] }>, kind 'swept'.
```

- **Owns:** phase composition and the equal-basis comparison. D04 builds the parts and their delays; D02 evaluates and integrates the sum. **Consumes:** the single curve from its owner and every integral from D02.
- **The equal basis:** the same cycle, the same work per cycle and the same curve shape, with the cylinder size free, so that ΔE_eq = n ΔE_1. For a real engine the shape does not scale exactly, so it is an idealisation and the lesson names it.
- **Words for delays:** "firing delay", how far a cylinder's cycle runs behind cylinder 1's. It is not the angle at which the working stroke starts, which is 360° later on D05's curve.
- **Statuses:** `valid`, `invalid-input`, `unsupported`.
- **Diagnostics:** the six D04 codes above, plus `D04.cycle-not-declared` and `D04.cylinder-count`; `D02.no-fluctuation` is passed on.
- **How the sum is represented:** a sum of shifted polylines is itself a polyline on the merged corners, so it is integrated exactly; a sum of shifted harmonic curves is a harmonic curve; a sum of engine curves has the sum of their closed-form energies. No sampling is involved.
- **Independent check, used only in tests:** the summed curve integrated on a grid of 7200 cells against the exact polyline (agreement 5.1 × 10⁻¹³ or better); for four cylinders two hand forms, fluctuation = one cylinder's net work / 4 and peak = 2 × net work / π.
- **Tolerances (proposed):** rtol 10⁻⁹ on the work per cycle; grid comparisons 10⁻⁶.

**9. Fixtures (14).** `D04-F0` starter hand-check; `F1` harmonic cancellation; `F2-1`, `F2-2`, `F2-2u`, `F2-3`, `F2-4`, `F2-6` four-stroke counts, one uneven; `F3` firing order; `F4` two engine rigs; `F5a` to `F5d` invalid and unsupported requests.

### 6.6 D06 Intermittent machines

**1. The one idea.** "In a press, the motor works all the time at a small steady power and stores its work in the flywheel. The flywheel does the punching."

**2. The commonest wrong idea.** "The motor must be strong enough to punch the hole." At the preset one hole takes 1357.17 J in 0.12 s. The motor is rated at 678.58 W and gives only 81.43 J in that time; the flywheel gives the other 1275.74 J and gets it back over the remaining 1.88 s (`D06-F1`). A second wrong idea is to mix up the share of the cycle's **time** and the share of the crank's **angle** taken by the operation; they are equal only under the assumptions of section 8 below.

**3. Objectives.**

| ID | The learner can |
|---|---|
| D06-O1 | Find the energy of one operation from the force and the distance, or take it as given |
| D06-O2 | Find the motor power from the energy per cycle and the cycle time |
| D06-O3 | Find the energy the flywheel gives during the operation, and the inertia for an allowed fall of speed |
| D06-O4 | Find the speed after the operation, and recognise a flywheel or a motor too small for the duty |

**4. Prerequisites.** D02 (energy between a torque curve and a load line), D03 (flywheel energy, speeds, stall). From outside the course: shear strength × sheared area as a force `[Memory]`.

**5. Activity groups (three).**

| Group | What the learner does | What they find `[Derived]` |
|---|---|---|
| A. Who does the work? | Press punching a 20 mm hole in 12 mm plate, shear strength 300 MPa, 30 holes a minute. Predicts the motor's share | Largest force 226.19 kN. Energy per hole 1357.17 J. Punching takes 0.06 of the cycle. Motor 678.58 W. During the punch the motor gives 81.43 J and the flywheel 1275.74 J |
| B. A thicker plate | 8, 12, 16 and 20 mm | Energy per hole 603.19, 1357.17, 2412.74 and 3769.91 J: twice the thickness, four times the energy. With the control's flywheel of 16 kg·m² the coefficient of fluctuation of speed is 0.04527, 0.09974, 0.17354 and 0.26526 (`d06_reference_output.txt` L410 to L413) |
| C. A lighter flywheel | 16, 8, 4, 2 and 1 kg·m² at a mean of 270 rev/min | Coefficient 0.09974, 0.19947, 0.39895, 0.79790 and 1.59579; with 1 kg·m² the speed swings from 485.43 to 54.57 rev/min. Below 0.797897 kg·m² the flywheel cannot give the energy at this mean speed. A flywheel of 2.393690 kg·m² entering the punch at 28.274 rad/s stops three-quarters of the way through it (`D06-F3`) |

**6. The Experiment.** Plot-first, with a small drawing of the press. The stall case is shown in group C's More view, with the speed before the punch stated (the controls have no speed statement of their own).

*Inputs.*

| Input | Unit | Range | Step | Preset | Mode |
|---|---|---|---|---|---|
| Time in the cycle (cursor) | s | 0 to the cycle time (2 at the preset) | 0.01 | 0 | Guided |
| Plate thickness | mm | 4 to 20 | 1 | 12 | Guided |
| Flywheel inertia | kg·m² | 1 to 40 | 1 | 16 | Guided |
| Hole diameter | mm | 10 to 30 | 1 | 20 | Explore |
| Shear strength | MPa | 100 to 400 | 10 | 300 | Explore |
| Holes per minute | per minute | 10 to 60 | 5 | 30 | Explore |
| Motor | choice, W | "just enough", or 100 to 3000 | 50 | just enough | Explore |

Fixed in the preset: ram stroke 100 mm; flywheel at a mean of 270 rev/min, nine turns for each hole.

*What is shown.* The press as a crank, ram and flywheel with its motor (a drawing; DR12). The torque asked of the flywheel shaft over one cycle: a pulse of 400.000 N·m for 194.40° of flywheel angle against a steady 24.000 N·m from the motor, over 3240°. Flywheel speed against time over the 2 s cycle. Three bars: energy per hole, from the motor during the punch, from the flywheel. Readouts: energy per hole, motor power, flywheel's share, speed before and after.

*What the learner changes and predicts.* "During the punch, how much of the work comes from the motor: nearly all, about half, or very little?" In group C: "How light can the flywheel be before the press cannot punch at this speed?" In group B: "The plate is twice as thick. Twice the energy, or more?"

*Initial state.* Paused, 12 mm plate, I = 16 kg·m²: coefficient 0.09974, speed 283.46 falling to 256.54 rev/min.

*Invalid and limiting states.*

| State | Status | What the learner reads |
|---|---|---|
| The operation takes none of the cycle, or all of it or more | `invalid-input`, `D06.duty-fraction-out-of-range` (`D06-F6a`, `b`) | "The operation must take part of the cycle, not none of it and not all of it." |
| Motor power below energy per operation ÷ cycle time | `infeasible`, `D06.motor-too-small` (`D06-F4`: 500 W is short by 357.168 J at every hole; fastest steady rate 22.105 holes a minute) | "The motor gives less energy per cycle than one hole takes. The flywheel slows down at every hole." |
| The flywheel's energy runs out inside the operation | `event-limited`, `D06.stall`, with the stall angle and the smallest inertia that gets through (`D06-F3`: 145.80° of flywheel angle; 3.191587 kg·m²) | "The flywheel stops before the hole is through." |
| Mean speed stated, flywheel so light the formula's coefficient is 2 or more | `infeasible`, `D03.no-running-speed` passed on | As in D03 |
| Motor exactly balanced, large flywheel | `valid`; coefficient tends to zero | Nothing special |
| Motor power above energy per cycle ÷ cycle time | `valid`, `D06.motor-idles` `[New]`: the motor works until the flywheel is full again and then gives nothing; for the press the cycle time is then an output | "The motor has power to spare. It refills the flywheel in [recharge time] and then idles until the next hole." |
| Plate thicker than the ram's stroke | `invalid-input`, `D06.plate-too-thick` | "The plate is thicker than the ram's stroke, so the punch cannot go through it." |

**7. Solved problems and assessment shape.**

| Type `[Memory]` | Worked case `[Derived]` | Result |
|---|---|---|
| Punching press: motor power and flywheel | The preset, coefficient 0.10 (`D06-F1`) | I = 15.957936 kg·m²; speed 29.6881 falling to 26.8606 rad/s (283.500 to 256.500 rev/min) |
| The same with a pulse that rises and falls | A triangular pulse of the same energy and angle, peak 800.000 N·m (`D06-F2`) | Fluctuation 1276.959 J against 1275.738 J, 0.096 % more (a model check, not a solved problem in the specification) |
| Riveting machine: speed after one rivet, and the rate of working | 2.2 kW motor; each rivet takes 8 kJ in 0.8 s; flywheel 30 kg·m² at 320 rev/min (`D06-F5`) | The flywheel gives 6240 J; speed falls to 253.90 rev/min; recharge 2.8364 s; at most 990 rivets an hour |
| A motor too small; a flywheel too light | `D06-F4`, `D06-F3` | As above |

Assessment: eight items, two per objective. Kinds: numeric with unit (4), "who supplies the energy during the punch?" as shares (1), thickness scaling (1), "will it get through?" with a reason (1), spot the error in a solution that takes a ratio of angles from two different shafts (1). (Under this topic's assumptions the share of the angle equals the share of the time, so there is no error to find between those two.)

**8. Model API sketch.**

```ts
type D06Params = {
  operation:
    | { kind: 'punch'; holeDiameterM: number; plateThicknessM: number; shearStrengthPa: number; strokeM: number }
    | { kind: 'energy'; energyPerOperationJ: number; share: number }          // share of the cycle angle
    | { kind: 'timed'; energyPerOperationJ: number; operationTimeS: number };
  cycleTimeS: number;                      // greater than 0
  flywheelTurnsPerCycle: number;           // 9 at the preset
  inertiaKgM2: number;
  speed: { kind: 'from-rate' }                                    // midpoint speed = 2π × turns per cycle / cycle time
       | { kind: 'before-operation'; speedRadS: number };
  motor: { kind: 'balanced' } | { kind: 'steady-torque'; powerW: number } | { kind: 'steady-power'; powerW: number };
  pulseShape: 'rectangle' | 'triangle';
};
type D06Run = {
  largestForceN: Numeric; energyPerOperationJ; dutyFraction; motorPowerW;
  motorEnergyDuringOperationJ; flywheelEnergyJ;
  netEnergyPerCycleJ; fastestSteadyRatePerS: Numeric;
  torqueCurve: TorqueCurve;                // the pulse on the flywheel shaft, a 'polyline'
  flywheel: D03Run | { speedBeforeRadS: number; speedAfterRadS: number };  // D03's run; the second for 'timed'
};
// Model<D06Params, D06Run, D03Query>, kind 'swept', coordinate: flywheel angle over one cycle (time for a timed operation).
```

- **Owns:** the load schedule of an intermittent machine. **Consumes:** D02 for the energy of pulse less motor, D03 for speeds and stall.
- **Statuses:** `valid`, `event-limited`, `infeasible`, `invalid-input`, `unsupported` (mixed schedules).
- **Diagnostics:** `D06.stall`, `D06.motor-too-small`, `D06.duty-fraction-out-of-range`, `D06.mixed-schedule`, `D06.plate-too-thick`, `D06.motor-idles`.
- **The speed follows the rate.** The cycle time, the turns per cycle and the midpoint speed are tied (t_c = 2π × turns / ω_mid, exact for a rectangular pulse against a just-enough steady torque), so changing the holes per minute changes the mean speed; the 270 rev/min above is the preset's. **Assumptions the lesson states, each a faculty item (FD-11).** (a) The punch force falls in a straight line from its largest value to zero as the punch goes through, so the energy is half the largest force times the thickness. (b) The punch moves at a uniform speed, so punching takes thickness ÷ (2 × stroke) of the cycle. (c) The motor gives a steady torque. With (c) at its just-enough value and a rectangular pulse, the share of the time equals the share of the angle exactly: 0.060000 each by time stepping, and a cycle time of 2.000000 s. With a steady-power motor and an operation at a steady power (the riveter) the two shares are also equal, because both parts run between the same two speeds; they differ for a mixed schedule, or when a motor with power to spare idles.
- **Independent check, used only in tests:** time stepping through punch and recharge; speed after the punch agrees with the energy balance to 5.6 × 10⁻¹⁴, and the speed returns to its start to 9.6 × 10⁻¹³.
- **Tolerances (proposed):** rtol 10⁻⁹ on the energy per operation; stall angle 10⁻⁹ rad.

**9. Fixtures (8).** `D06-F0` starter hand-check; `F1` press; `F2` triangular pulse; `F3` stall; `F4` motor too small; `F5` riveter; `F6a`, `F6b` invalid duty fractions.

## 7. Shared parts, rigs and stations

### 7.1 One rig for the engine topics `[New]`

The **engine rig** is the slider-crank rig of Chapter 2 (crank 40 mm, rod 140 mm, declared speed 100 rad/s; Chapter 2 SSOT, topic table) `[Repo]` with three things added: a reciprocating mass of 0.8 kg, a gas load of 1200 N and a flywheel on the crank shaft. A learner who has just finished K02 and K06 meets the same mechanism at the same speed, and the piston velocity and acceleration they found there are the ones used here.

| Topic | Uses the engine rig for | Its own picture |
|---|---|---|
| D01 | Everything: force arrows on the mechanism | |
| D02 | The "engine of the previous topic" curve (`D02-F5`) | Torque and energy plots |
| D03 | The flywheel on the shaft; the idealisation check (`D03-F7`) | Speed plot |
| D05 | The optional stroke shape (`D05-F2`) | 720° plot and stroke bars |
| D04 | Two rigs with cranks at right angles (`D04-F4`; reference only until the engine rig can be used) | Thin and heavy curves |
| D06 | The press is the same linkage driven the other way: the crank drives the ram | Pulse and speed plots; a drawing of the press |

### 7.2 Parts to build once

| Part | First needed by | Reused by | Notes |
|---|---|---|---|
| Force arrows on the slider-crank | D01 | None yet: D05 draws no force arrows, and D06's press drawing has none | Built on the existing `SliderRig` and `ArrowKit` of `src/shared/kinematics`. Chapter 2 gives each kind of arrow a head, a line, a mark and a letter as well as a colour (KV1). Force needs a sixth kind that cannot be mistaken for velocity or acceleration: an owner and design decision (DD-10) |
| Torque and energy plot pair | D02 (D01 uses the upper half) | D03, D04, D05, D06 | One angle axis shared by both plots, a load line, signed shading, markers at crossings, a cursor, exact values reachable by keyboard, gaps at invalid states (master U2 plot-first, U5). No shared plot part exists today |
| The `TorqueCurve` type and its integrals | D02 | D03, D04, D05, D06 | A model API of D02, not a shared utility: D02 is the scientific owner (master A3) |
| Stroke bars and energy bars | D05 | none yet | Small; topic-local. D06's three unsigned bars are its own |

The plot pair and the numerical export (master Q3 names D01 as the topic that introduces them) are common contracts, and `src/shared` has neither yet (AGENTS rule 4). A shared-contract review is needed before T2; it must cover 360°, 720° and 3240° axes, a narrow pulse, up to 12 thin part curves and a time axis.

### 7.3 Stations (a proposal only)

The starters propose `2d-only` and this plan keeps the Experiment `2d-only`. A Plant visit for Dynamics is not assumed. If the owner wants one (DD-6), two stations would cover the six topics:

| Station | Topics | What only a station can add |
|---|---|---|
| An **engine test bed**: one cylinder, a flywheel and a brake load on a bedplate | D01 to D05; D04 adds cylinders on the same shaft | The flywheel seen to slow and quicken within one turn when it is too light; under the strobe of Chapter 2 the flash marks crowd where the shaft is slow |
| A **press shop**: a punching press with its motor and flywheel | D06 | The flywheel dipping at each hole and recovering before the next |

Both would need a truthfulness rule of their own (DR12): Chapter 1 PV14 and Chapter 2 KS4 forbid any statement of force or power in those chapters' stations, and a Dynamics station exists to show exactly those. The recommendation is to decide this after the D01 to D03 Experiments are approved.

## 8. Build order with dependencies

Nothing here starts a build. Master Q4 allows one topic implementation at a time, after that topic's own scope approval.

**Dependencies outside the chapter.**

| ID | Dependency | State |
|---|---|---|
| X-1 | The M04, K02 and K06 model APIs settle (run contract of master S2; SI arguments; a speed-free form, DD-3) | Open. K02 and K06 have preview run adapters (`sliderCrankVelocityRun`, `sliderCrankAccelerationRun`), not approved; no speed-free form |
| X-2 | The queue: the master places D01 to D03 after K06; the Chapter 2 SSOT proposes K04, K03 and K07 first (AM-K1, not adopted) | Owner decision DD-2 |
| X-3 | Source intake of the notes for D01 to D06 (master L4) | **BLOCKED** |
| X-4 | The convention of section 3 and the owners of section 4 are approved, in a chapter SSOT or in the D01 topic SSOT | Not started |
| X-5 | Faculty review of the fixtures and an independent science review of the reference script (master Q4, T1) | Not started |

**Order inside the chapter.**

| Step | Topic | Needs | Delivers to later steps |
|---|---|---|---|
| 1 | D01 | X-1, X-4; M04, K02, K06 | The forces model; the `'engine'` torque curve; force arrows; the upper plot |
| 2 | D02 | Step 1 | `TorqueCurve` and its integrals; the plot pair |
| 3 | D03 | Step 2 | Flywheel speeds, sizing, stall |
| 4 | D05 | Step 2 (step 1 for the optional shape; step 3 for one objective) | The 720° curve |
| 5 | D04 | Steps 2 and 4 (step 1 for the two-engine case) | The combined curve |
| 6 | D06 | Steps 2 and 3 | Nothing inside D01 to D06 |

The import graph is D01 → D02 → D03 → D06, D02 → D06, D02 → D05 → D04, D03 → D05, with the optional edge D01 → D05 (D04 reaches D01 through D02). It has no cycle (master A3). Steps 4 to 6 are the R2 group; D06 depends on nothing in step 4 or 5 and could come before them if the owner prefers.

**Authoring (T1) can run ahead of building (T2).** Under `docs/PARALLEL_AUTHORING.md` the six topic SSOTs could be drafted in parallel from this plan, each on its own branch, once the owner confirms the convention. Building cannot.

## 9. What this plan hands to D07 to D12 and to the vibration topics

Not planned here. Listed so that the later plan does not re-derive or contradict them.

| Later topic | Takes from D01 to D06 | Note |
|---|---|---|
| D09 Reciprocating mass balance | The inertia force of the reciprocating parts (E2, owned by D01), and its split into a once-per-turn and a twice-per-turn part, which is the short form owned by K06 | D09 owns the unbalanced reciprocating force on the frame and its balancing (the rotating out-of-balance force is D07's). It should consume D01's inertia force and not restate it; the D09 specification does so, which needs the D01 → D09 link (owner decision YD-2 of the D07 to D12 plan). The crank-phase idea of D04 (E16) reappears for forces; D09 owns that use |
| D10 Dynamic link forces | The piston effort, rod force, side thrust and crank-pin loads of D01 (E2 to E4) as the massless-rod limit | D10's first release keeps the four-bar and does not take the slider-crank with a heavy rod, so no topic of the first release covers rod inertia: the rod's mass, its equivalent two-mass system and the correction couple have no place yet (FD-3; owner decision YD-3 of the D07 to D12 plan) |
| D07, D08 Rotating mass balance | Nothing directly | The radial force on the crank (E4) is a natural lead-in |
| D11 Governors | One sentence of contrast | A flywheel evens out the speed **within** a cycle; a governor changes the mean speed when the load changes. D03's Recap can say so; D11 owns it |
| D12 Gyroscopic effects | Nothing | |
| V01 to V05 | The harmonic content of a torque curve (D02, D04) as a possible periodic forcing | A pointer only |

## 10. Changes each starter would need

The starters are **not edited** by this plan. This table is what a T1 author would change in each `topics/D0x-*/SSOT.md`.

| Starter | Section | Now | Proposed change |
|---|---|---|---|
| All six | Header | "Master v0.9 approval commit 9d1650b…" | Re-base on the current master revision (0.11) and name the chapter document once one exists |
| All six | 1 | "Derive 2–4 observable objectives …" | The four objectives of section 6 here; the one idea; the commonest wrong idea |
| All six | 2 | "Derive in named SI frames with sign conventions" | Adopt `D-xy-ccw-v1` (section 3) by reference; list owned and consumed equation sets from section 4.2 |
| All six | 3 | Instructions to a future author | Three activity groups; solved-problem types; assessment shape, from section 6 |
| All six | 4 | "Propose 2d-only" | Keep `2d-only` for the Experiment. Add the layout (diagram-first for D01, plot-first for the rest), the input table with ranges, the initial state and the table of invalid and limiting states. State the Plant visit as undecided (DD-6) |
| All six | 5 | One candidate hand-check, "not executed" | Mark it recomputed and correct (H-01); add the fixture list and tolerances of section 6; cite `reference/fixtures.json` as a proposal until reviewed |
| D01 | 1 | Prerequisites "M04,K02,K06; exact API edges require review" | Name the three exports of section 4.1 and the three open points (zero speed, units, run contract) |
| D01 | 2 | "Newton–Euler or ideal virtual work T=Fx dx/dθ; define gas/inertia/gravity and mass model" | Both, as each other's check. Massless rod; reciprocating mass as one number; weight only along the stroke. Write the virtual-work form with its sign in this convention, T = −F_P dx/dθ |
| D01 | 2 | "Input driving vs resisting sign, rod mass assumptions, dead center" | Add the reversal speed and its existence condition (E6); the static case |
| D02 | 2 | "ΔE=∫(T−Tload)dθ" | The symbol ΔE is used there for the running energy; keep E(θ) for the running energy and ΔE for the fluctuation only |
| D02 | 2 | "Periodic imbalance explicit; refine extrema/segment joins" | The rule DR9 and the table of integration methods by kind of curve (6.2); the `singular` coefficient at zero work (DD-7) |
| D03 | 2 | "Stall/negative radicand; midpoint versus time mean, approximation" | The two ways of stating the speed (midpoint; at an angle) and the status each can end in. Say whether rim sizing is in scope (FD-8) |
| D04 | 1 | Prerequisites "D01,D02,D05" | Keep; mark D01 as needed only for the two-engine case |
| D04 | 2 | "firing order not inferred" | Add: the combined curve depends on the set of firing delays, not on which cylinder has which (`D04-F3`); the four invalid and unsupported requests |
| D05 | 1 | Prerequisites "D01,D02" | Add D03 for the flywheel objective, or move that objective to D03's solved problems |
| D05 | 2 | "No measured combustion claims; phase conventions" | Suction-first cycle start (FD-10); triangles as the default shape, the crank shape as an option |
| D06 | 2 | "Time versus angle, negative stored energy, boundaries" | The three assumptions of 6.6 heading 8; the two failure states (motor too small; stall) |
| D06 | 1 | "N/R2" | Note that no prototype stands behind this topic; every preset is new |

## 11. Risks

| Risk | Why it matters | What reduces it |
|---|---|---|
| The notes use a different sign, origin or name from section 3 | Every worked answer would disagree with the faculty's in sign or by a named angle | FD-2, FD-13 before any lesson text. The convention is invertible (master S1 allows a named alternative with a mapping) |
| The notes' answers were worked with the short forms | A learner's correct exact answer would be marked against a rounded approximate one | FD-5; both columns are already computed (`D01-F1`, `F3`, `F4`) |
| Textbook-size engines cannot be offered | The position model stops at a 120 mm crank | DD-4 |
| D01 is approved against K exports that then change | Rework of the import edge | X-1: wait for the run-contract work before D01's T2 |
| A learner takes the idealisations for the real machine | Steady gas load, massless rod, no friction, rigid shaft | DR10, DR11; the measured size of two of them (`D03-F7`: 1.100 %; `D05-F2`: 870.871 against 869.890 J) |
| The reference script is the only check of its own numbers | Two methods in one file by one author are not an independent review | X-5. The kinematics part alone has been compared with the application's exports (H-07) |
| The plot pair is built for D02 and found wanting at D04 or D06 | 720° and 3240° axes, many thin curves, a time axis | Design the part against all six uses in section 7.2 before building it |
| Presets that coincide by accident | A learner reads a rule into it (the two 21.506 kg·m² values in 6.3) | The D03 specification changed group C's preset (its WD-4, for the owner); this plan's script still computes the old one |

## 12. Open questions

### 12.1 For the owner, with a recommendation each

| ID | Question | Recommendation |
|---|---|---|
| DD-1 | Is this family "Chapter 6", and is `chapters/CH06-dynamics` the right folder? One chapter document for D01 to D12 and V01 to V05, or separate ones for engine dynamics, balancing and vibrations? | Keep the folder; decide the split when D07 to D12 are planned |
| DD-2 | Where do D01 to D03 sit in the queue: after K06 (master Q3) or after K07 (AM-K1)? Is the teaching order D01, D02, D03, D05, D04, D06 accepted, with the display order unchanged? | Follow whichever the master adopts; accept the teaching order |
| DD-3 | May K02 and K06 be asked to export the speed-free ratios dx/dθ and d²x/dθ² with SI arguments? If not, D01 queries at 1 rad/s. And is the crank at rest a `valid` case of D01 or `invalid-input` as in K02? | Ask for the exports; treat rest as `valid` |
| DD-4 | Widen the position model's limits (crank 20 to 120 mm, rod to 300 mm) for engines of textbook size, or keep every D problem inside them? | Keep inside them for the first release of D01; revisit with FD-1 |
| DD-5 | Clockwise rotation: refused (proposed) or offered as a mirrored case? | Refuse |
| DD-6 | A Plant visit for Dynamics: none, or the two stations of 7.3? | Decide after the D01 to D03 Experiments are approved |
| DD-7 | Which `Failure` value means "this ratio has no value" (the coefficient of fluctuation of energy when the work per cycle is zero)? The plan proposes `singular`. Is a failed quantity inside a `valid` outcome the intended shape (master S2: "Quantity validity belongs to each output")? | `singular`; yes |
| DD-8 | Should D01's building wait for the K run-contract work? | Yes for T2; T1 authoring need not wait |
| DD-9 | The private prototype behind D01 to D05: match it, ignore it, or review it under master L4? | Review under L4 if the owner can supply it; until then ignore |
| DD-10 | A sixth arrow kind for force in the Chapter 2 visual language, and its colour, head and letter | Owner and design review |
| DD-11 | Should a chapter SSOT be drafted from this plan, as was done for Chapter 2? | After faculty have seen sections 3 and 4 |
| DD-12 | Does the five-student test of Chapter 2 (KD-5) apply to Dynamics topics as part of "done"? | Yes, starting with D01 |
| DD-13 | Experiment modes: Guided and Explore (this plan and the D01 to D06 specifications, the master default) or one mode with an optional unmarked guess (the D07 to D12 and V01 to V05 plans)? | One rule for the whole family, settled at consolidation |
| DD-14 | Inertia symbol: I (this plan and D07 to D12) or J (V01 to V05)? | I; decide for the whole family |
| DD-15 | g: 9.80665 m/s² (the chapter plans) or 9.81 (the D11 starter and the friction plan)? | 9.80665 in models; a case may give 9.81 as a stated given |

### 12.2 For faculty

| ID | Item |
|---|---|
| FD-1 | Match the solved-problem types of section 6 to the notes, problem by problem (master L4). **BLOCKED** until the notes are available to a reviewer |
| FD-2 | Names of the two stops in Dynamics: extended and folded stop as in Chapter 2, inner and outer dead centre, top and bottom dead centre for vertical engines (inherits FK-7 of Chapter 2) |
| FD-3 | Is the rod's mass wanted in D01 (an equivalent two-mass system and a correction couple), or left for a later revision of D10? (As the plans stand, no first-release topic covers it) |
| FD-4 | Weight: along the stroke only, for vertical engines, as proposed? The value of g: 9.80665 m/s² as used here, or 9.81 as most problems state? |
| FD-5 | Exact or short form in the expected answers; the tolerance for a learner's numeric answer (0.5 % proposed; it cannot separate the exact from the short form, or one speed from another, in some cases found by the D01 and D03 specifications, and K05 uses 2 %; D03 uses 0.01 rad/s or 0.1 rev/min for speeds, and absolute bands for angles) |
| FD-6 | Piston friction or a steady resistance on the piston: left out here. If wanted, it is a force that opposes the piston's velocity and so changes direction at each stop |
| FD-7 | How closely must the areas of a diagram problem add up to zero before the ledger is refused, given that printed areas are rounded? |
| FD-8 | Rim-type flywheels and hoop stress: in D03, in a later machine-design course, or left out? If in: what share of the inertia is taken to be in the rim? |
| FD-9 | The coefficient of fluctuation of speed: total spread over the mean (proposed), the symbol, and whether the "coefficient of steadiness" is named. The mean speed: midpoint (proposed) or time average |
| FD-10 | The four-stroke cycle: suction first (proposed) or working stroke first; the names of the strokes; triangles (proposed) or another idealised shape |
| FD-11 | The press: energy as half the largest force times the thickness, or an energy per unit of sheared area as some problems give; the punching share t / 2s; a motor of steady torque or of steady power; the gear ratio between flywheel and crank shaft. (A punch driven by a crank takes a different share of the cycle from t / 2s; the D06 specification finds a few per cent on the flywheel's share) |
| FD-12 | Are 360° cases (two-stroke, steam) wanted in D04 alongside the four-stroke ones? |
| FD-13 | Symbols: m_R, F_L, F_I, F_P, F_Q, F_N, F_T, F_R, T, E, ΔE, C_E, C_s, n = l/r |
| FD-14 | An independent science review of `reference/ch06_reference.py` and of every fixture, by someone other than its author (master Q4, T1) |

## 13. Honest limits

- **Not a chapter SSOT.** This is a draft plan. It approves nothing, lifts no gate and makes no topic eligible for anything.
- **Source review is BLOCKED.** The notes and the prototype were not seen. No claim of syllabus coverage is made. Every "solved-problem type" is `[Memory]` of standard teaching and may not match the notes.
- **No faculty approval exists** for any convention, equation, number, sentence or fixture here.
- **Every number is newly authored** by running the reference script. None comes from a textbook, the notes, the prototype or the application.
- **The reference is one author's work.** Two methods per number guard against slips of algebra and of code; they do not replace an independent reviewer (FD-14).
- **Not verified:** the textbook names and symbols tagged `[Memory]`; that any learner finds the six ideas clear (no student has seen them); the proposed learner tolerance; every range and step in the input tables (none was tried in a build).
- **Nothing was built.** No runtime file, test or existing document was changed. The API sketches are documentation in the master's vocabulary, not code, and have not been compiled.
- **The comparison with the application's models is a one-off** (appendix B), not a repository test.

## 14. Corrections in this draft

**Change log.** Draft 0.4, 24 December 2026: the D01 and D03 parts compared with their specifications after the audit and corrected where the plan contradicted them; no gate, approval or owner decision changes; the reference script and its output are unchanged. Draft 0.3, 24 December 2026: the D02, D04, D05 and D06 parts compared with their specifications after the audit and corrected where the plan contradicted them; no gate, approval or owner decision changes; the reference script and its output are unchanged. Draft 0.2, 24 December 2026: text corrected from the findings recorded in sections 5.5 and 7 of the D01 to D06 topic specifications; no gate, approval or owner decision changes, and the reference script, its output and `fixtures.json` are unchanged. Draft 0.1, 22 December 2026: first draft.

Each finding was checked against this plan. "Changed" (75 rows): the plan's text or numbers changed. "Stands" (38 rows): the plan was left as it was, for the reason given. "Reference run" (3 rows): the text now says what is needed, and a new value waits for a run of this plan's script. A row may cover several findings that ask the same thing. Each specification's section 7 lists the working decisions it takes on DD-1 to DD-12; those decisions stay the owner's.

| Source and finding | Result | What changed, or why not |
|---|---|---|
| D01 5.5-F1 | Stands | The plan keeps Guided and Explore, as the six specifications do; the other two plans use one mode. Open owner decision DD-13, not settled. Also D02, D03, D04, D05 5.5-F1 and D06 WD-1 |
| D01 5.5-F2 | Stands | The words "outward stroke" are in the reference output only, not in the plan's text. The output is not edited; stop and stroke names stay with FD-2 |
| D01 5.5-F3 | Changed | True for 75.1356°, which is 75.14° to two decimals: 6.1 group A and 6.4 heading 7. The grid value 88.00° is not quoted in the plan |
| D01 5.5-F4 | Changed | True: D02-F5's load drives on both strokes and is not D01's constant load. 6.2 says it is given to D01 as a load per half turn |
| D01 5.5-F5 | Stands | Not so: section 3 (row Weight) already says that in a horizontal engine the guide carries the weight and it is left out of the side thrust. The specification's extra guide-force output is its own |
| D01 5.5-F6 | Changed | True: one code named the wrong field for a rod. 6.1 states table now has `D01.rod-out-of-range` |
| D01 5.5-F7 | Stands | Already recorded (4.1 point 1, DD-3) |
| D01 5.5-F8 | Stands | Already recorded (H-05, 4.1 point 2) |
| D01 5.5-F9 | Changed | True: the K02 and K06 specifications record preview run adapters, not approved. H-06 and X-1 |
| D01 5.5-F10 | Changed | FD-5 records that 0.5 % cannot separate some answers. The tolerance stays open |
| D01 5.5-F11 | Reference run | True: 1405.64 N is a value the Experiment shows. 6.1 heading 7 no longer offers it as an item; a replacement value needs a reference run |
| D01 5.5-F12 | Changed | 6.1 heading 6 says the ranges are the controls', not the model's |
| D01 5.5-F13 | Changed | Section 9 records the D01 → D09 link the D09 specification uses, still the owner's decision |
| D01 5.5-F14 | Changed | True: no first-release topic covers rod inertia. DR10, FD-3, section 4.2 (E2 to E4) and section 9 |
| D01 5.5-F15 | Changed | 6.1 states table: reversal speed above the model's range |
| D01 5.5-F16 | Stands | The plan never calls the effort at a stop the largest; its "a large piston effort" is true |
| D01 5.5-F17 | Stands | g: 9.80665 here and in the other plans, 9.81 in the D11 starter and the friction plan. Open owner decision DD-15, not settled |
| D01 5.5-F18 | Stands | The plan states the hand-check's load as pushing away from the shaft, with −50 N·m, which agrees |
| D01 5.5-F19 | Stands | The plan's API puts no sign limit on the load; only the Guided control keeps it positive |
| D01 5.5-F20 | Changed | 6.1 states table gives the rod's lower limit, 40 mm |
| D01 5.5-F21 | Changed | True: no shared plot or numerical-export contract exists. 7.2 asks for a shared-contract review |
| D01 5.5-F22, F23, F25 | Changed | D01 takes a load steady on each half turn (two values over 360°, four over 720°) and no free segments. 6.1 heading 8, 6.4 heading 8 and section 4.2 (E1) |
| D01 5.5-F24 | Changed | D01 offers the work between two angles. 6.1 heading 8 and 6.2 heading 8 (the `'engine'` row no longer restates D01's physics) |
| D01 5.5-F26 | Stands | A refusal between specifications: a load that reverses is written as a half-turn list by whoever needs it. The plan says so under D01 5.5-F4 |
| D01 5.5-F27 | Stands | The plan is right: D05 is section 6.4 and D04 is 6.5. The wrong citation was in the specification |
| D01 5.5-F28 | Changed | D01 offers the inertia force alone. 6.1 heading 8 |
| D01 5.5-F29 | Stands | About the specification's own codes; no plan text involved |
| D02 5.5-F2 | Changed | As D01 5.5-F4: 6.2 heading 6 |
| D02 5.5-F3 | Changed | As D01 5.5-F24 |
| D02 5.5-F4 | Changed | True: the plan gave the bound for one extreme where a missed pair of crossings and the printed figure need h² / 4. 6.2 heading 8 states both |
| D02 5.5-F5 | Changed | 6.2 group C: the lesson names areas, not crossing numbers |
| D02 5.5-F6 | Stands | The plan's API comment already reports the first of equal highs and lows |
| D02 5.5-F7 | Changed | 6.2 heading 8: a cell-splitting rule and fixture are needed at T1; the grid is cells of 0.1°, not a fixed 3600 |
| D02 5.5-F8 | Stands | Open faculty item FD-7 |
| D02 5.5-F9 | Changed | True: a bare ledger has no mean torque. 6.2 states table and API |
| D02 5.5-F10, F13 | Changed | 6.2 states table: closing curves and repeating orders, as the specification proposes; comment in the curve type |
| D02 5.5-F11, F23 | Changed | 6.2 states table and 6.4: a balanced cycle with negative work has no coefficient |
| D02 5.5-F12 | Changed | As D01 5.5-F21 |
| D02 5.5-F14 | Stands | Already in section 10 |
| D02 5.5-F15, F21, F25 | Changed | D02 declares breakpoints and no grid. 6.2 API and 6.3 heading 8 |
| D02 5.5-F16 | Changed | True: the Experiment's steady case is 1000 N·m, the fixture 250 N·m. 6.2 states table |
| D02 5.5-F17 | Stands | The extra cases belong to the topic specification; the plan's ten fixtures are unchanged |
| D02 5.5-F18 | Stands | As D01 5.5-F27 |
| D02 5.5-F19 | Changed | The `'engine'` kind takes D01's own cycle angle (curve type and 6.1 API) |
| D02 5.5-F20, F24 | Changed | D04 builds the `'sum'` (parts and delays) and D02 evaluates it: curve type and 6.5 heading 8. The plan already had the `'sum'` kind |
| D02 5.5-F22 | Changed | One bound, 0 < cycle angle ≤ 100π, noted in the curve type |
| D02 5.5-F26, F27 | Stands | About the specification's own numbers and codes; no plan text involved |
| D03 5.5-F2, F6, F20 | Changed | D03 integrates between D02's breakpoints on its own nodes. 6.3 heading 8 |
| D03 5.5-F3 | Reference run | The plan already flagged the equal numbers. 6.3 names the changed preset (90 rev/min, 8 kg·m²); its values need a reference run here |
| D03 5.5-F4 | Changed | True: one name for two limits. 6.3 API, defined for each statement |
| D03 5.5-F5 | Changed | 6.3 states table: a ledger sizes but gives no speed curve |
| D03 5.5-F7 | Changed | The midpoint case already counts equality; 6.3 states that the at-angle case does too |
| D03 5.5-F8 | Stands | Open faculty item FD-9 |
| D03 5.5-F9 | Changed | 6.3 states table: no cycle time or time-average speed in a stall |
| D03 5.5-F10 | Changed | True: the rim section assumes a width of twice the thickness. 6.3 heading 7 |
| D03 5.5-F11 | Changed | 6.3 inputs table |
| D03 5.5-F12 | Changed | As D02 5.5-F22 |
| D03 5.5-F13 | Stands | The plan already has the 0.882376 kg·m² that both specifications reproduce |
| D03 5.5-F14 | Stands | Rounding only |
| D03 5.5-F15 | Stands | As D02 5.5-F17 |
| D03 5.5-F16, F17 | Changed | D03 offers the speed after an energy step and the time from the reference angle. 6.3 and 6.6 API |
| D03 5.5-F18 | Stands | The false claim was the specification's. The plan says only that one computed case lies below the midpoint, which is true; in other curves it can lie above |
| D03 5.5-F19 | Changed | FD-5 (answers that 0.5 % cannot separate). The rest is about the specification's own text |
| D03 5.5-F21, F22 | Stands | Covered by the rows above; no further request on the plan |
| D04 5.5-F2 | Changed | 6.5 API declares the cycle angle |
| D04 5.5-F3, F4 | Changed | As D01 5.5-F22 to F25 and D02 5.5-F19, F20; adopted by D01 and D02, not built |
| D04 5.5-F5, F6 | Changed | 6.5 states table: coinciding and unevenly spaced cylinders, with the proposed codes |
| D04 5.5-F7 | Changed | 6.5 states table: no equal-basis ratio when the combined torque is steady |
| D04 5.5-F8 | Changed | 6.5 states what the equal basis holds equal, and that it is an idealisation |
| D04 5.5-F9 | Changed | True: not a rule for every curve. 6.5 heading 1 |
| D04 5.5-F10 | Changed | As D02 5.5-F24 |
| D04 5.5-F11 | Changed | 6.5: "firing delay", relative to cylinder 1; 6.4 states the phase reference |
| D04 5.5-F12 | Changed | True that no topic is named. 6.5 heading 2 |
| D04 5.5-F13 | Changed | As D01 5.5-F21 (up to 12 thin curves) |
| D04 5.5-F14, F15 | Stands | The extra cases and the assessment set belong to the specification |
| D04 5.5-F16 | Stands | The plan already needs D01 only for the two-engine case |
| D04 5.5-F17 | Changed | True: the sentence was wrong when only some cylinders fire together. 6.5 states table |
| D04 5.5-F18, F19 | Stands | About the specification's own text |
| D04 5.5-F20 | Changed | D04 sizes no flywheel and uses no power relation. Section 4.2 (E11, E12, E15) |
| D05 5.5-F2, F3 | Changed | As D01 5.5-F22 to F25 and D02 5.5-F19 |
| D05 5.5-F4 | Changed | As D02 5.5-F11: 6.4 states table |
| D05 5.5-F5 | Changed | 6.4 states table: negative and zero net work are two states |
| D05 5.5-F6 | Changed | 6.4 states table gives the two proposed codes |
| D05 5.5-F7 | Changed | As D01 5.5-F3 |
| D05 5.5-F8 | Changed | 6.4: the crank shape leaves out the piston's mass, and the lesson does not say the mass never matters. The size is in the specification |
| D05 5.5-F9 | Changed | 6.4 heading 8 gives the conditions of the hand form |
| D05 5.5-F10 | Stands | The plan already names D03 for the flywheel objective (6.4 heading 4) |
| D05 5.5-F11 | Changed | 6.4: phase reference |
| D05 5.5-F12 | Changed | 6.4: the model may accept either sign, as the specification proposes |
| D05 5.5-F13, F18 | Changed | 6.4: what the speed control changes; twice the speed, a quarter of the flywheel |
| D05 5.5-F14 | Stands | As D02 5.5-F17 |
| D05 5.5-F15 | Stands | As D01 5.5-F27: D05 is plan section 6.4 |
| D05 5.5-F16 | Stands | The plan already allows the bars to stay topic-local |
| D05 5.5-F17 | Changed | True: D05 does not need E1. Section 4.2 |
| D05 5.5-F19 | Stands | Harmless: the crank shape does not depend on speed |
| D05 5.5-F20 to F22 | Stands | About other drafts and the specification's own text |
| D05 5.5-F23 | Changed | As D04 5.5-F20 (E15) |
| D06 5.5-F1 | Changed | As D02 5.5-F22 |
| D06 5.5-F2 | Changed | As D03 5.5-F16, F17: 6.6 API |
| D06 5.5-F3 | Changed | 6.6 API: three kinds of operation |
| D06 5.5-F4 | Changed | True: the three inputs are tied. 6.6 heading 8 and API |
| D06 5.5-F5 | Changed | True: with a steady-power motor and operation the two shares are equal. 6.6 heading 8 |
| D06 5.5-F6 | Changed | 6.6 assessment item replaced, as there is no error to find |
| D06 5.5-F7, F21 | Changed | 6.6 states table: a motor with power to spare; the cycle time is then an output |
| D06 5.5-F8 | Stands | One event, D06's code with D03's as its cause; the plan's state stays |
| D06 5.5-F9 | Changed | FD-11 records that a crank-driven punch changes the share |
| D06 5.5-F10 | Changed | 6.6: where the stall is shown, and that group C has no prediction yet |
| D06 5.5-F11 | Changed | As D01 5.5-F21 |
| D06 5.5-F12, F13 | Stands | As D02 5.5-F17; nothing else is asked of the plan |
| D06 5.5-F14 | Changed | D06 does not use the rim flywheel. Section 4.2 (E14) |
| D06 5.5-F15 | Changed | 7.2: D06 reuses neither the stroke bars nor the force arrows |
| D06 5.5-F16, F17 | Reference run | True: the Experiment's flywheel is 16 kg·m², not the sized 15.958. 6.6 group B says so; the four coefficients at 16 kg·m² need a reference run |
| D06 5.5-F18, F22, F23 | Stands | About the specification's own cases and ranges |
| D06 5.5-F19 | Changed | 6.6 states table: plate thicker than the stroke |
| D06 5.5-F20 | Stands | The plan gives no stall formula for the triangular pulse, so there is nothing wrong to correct |
| Across plans: inertia J or I | Stands | I here and in the D07 to D12 plan, J in the V01 to V05 plan. Recorded as open owner decision DD-14 |

### Draft 0.3: D02, D04, D05 and D06 compared with the audited specifications

These rows are changes made after the table above, and where the two differ these stand. They replace the rows D04 5.5-F15 ("Stands"), D06 5.5-F10 (group C now has a prediction question) and D06 5.5-F16, F17 ("Reference run": the four coefficients are now quoted from the D06 reference).

| Topic | Where | What changed |
|---|---|---|
| D02 | 3, 6.2 | No kinematics of its own; the `'areas'` sketch has mean torque and cycle angle; the energy question; both unbalanced-load sentences; codes and sentences for a bad straight-line curve; the engine curve is not a solved problem; angle tolerance; `unsupported`; the load's work and the `sum` crossings |
| D04 | 3, 6.5, 7, 8 | "Firing delay" throughout; the D02 preset curve, with the engine rig hidden until built; state sentences; the coinciding-cylinders fixtures; one firing-delay item and three numeric ones; the diagnostic codes |
| D05 | 4, 6.4, 7 | `D05Query`; the areas problems are written (`D05-F14`, `F15`); the speed sentence; D04 takes the 720° cycle; no force arrows yet |
| D06 | 2, 6.6, 8 | Coefficients at 16 kg·m²; cursor range; group C prediction; motor and plate sentences and codes; motor kind names, run shape, `unsupported` and diagnostics; "just-enough" torque; import edges D02 → D06 and D03 → D05 |

Values quoted from a topic's reference that this plan's script does not print: the D06 coefficients 0.04527, 0.17354 and 0.26526 at 16 kg·m² (0.09974 is at L398). A reference run would let the plan cite its own output.

Seen while comparing, for the topics' owners: the D05 specification says D05 draws no force arrows, but its figure brief D05-FIG1 asks for a gas-force arrow on the piston.

### Draft 0.4: D01 and D03 compared with the audited specifications

Where these rows differ from the tables above, these stand. They replace the rows D01 5.5-F5 ("Stands": "guide force" now means the force with the weight), D01 5.5-F11 and D03 5.5-F3 (both "Reference run": each specification now gives its own values).

| Topic | Where | What changed |
|---|---|---|
| D01 | 3, 4, 5, 8 | "Side thrust" for F_P tan φ; short torque from the short-form effort; the condition for a reversal speed; who consumes the torque; no direct D01 → D04 edge; what the lesson says about rod inertia |
| D01 | 6.1 | Third objective; activity B; five state sentences; solved-problem coverage; the assessment items; API ranges and key names; method and tolerance rule |
| D03 | 3, 4 | Accuracy of the estimate tied to the middle-speed form; time average shown beside the midpoint |
| D03 | 6.3, 13 | Group C at 90 rev/min from 12 kg·m² down to 8, with the 60 rev/min case as a worked problem; repeated extremes; input codes; ledger sentence; nine assessment items; status, diagnostic and tolerance lists |

Values quoted from a topic's reference that this plan's script does not print: D03 group C at 90 rev/min (9.558 kg·m²; 40.60 and 18.92 rev/min; 175.9°; 355.306 J; 165.485°). A reference run would let the plan cite its own output.

Seen while comparing, for the topics' owners: D01's lesson says a later topic adds the rod's own mass, but no topic of the first release does (its 5.5-F14); D01's control table lets the rod be r + 1 mm, which can fall below its own lowest rod length of 40 mm.

## Appendix A. Files read

`AGENTS.md`; `SSOT.md` (whole); `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; `docs/PARALLEL_AUTHORING.md`; `docs/REPOSITORY_MAP.md`; `docs/STATUS.md` (latest entry); the six D starters and `draft/PROMPT.md` of D01; `chapters/CH02-kinematics/SSOT.md` (whole), `MASTER_PLAN.md` (sections 0 to 4.1, 6.1, 6.6, 7 to 12, appendices), `REVIEW.md` (head) and its reference scripts (heads); `chapters/CH01-mechanisms-machines/SSOT.md` (rule headings); `topics/M04-single-slider-crank-inversions/model.ts`; `topics/K02-slider-crank-velocity/model.ts` and SSOT sections 1 and 2; `topics/K06-slider-crank-acceleration/model.ts` and SSOT sections 1 and 2; the three `topic.ts` files; `src/shared/catalogue.ts` (head); `archive/SSOT-v0.1-reference-only.md` (section 7.5 and the source table), as history only.

## Appendix B. Reproducing the numbers

```
cd chapters/CH06-dynamics/reference
py ch06_reference.py            # print the report
py ch06_reference.py --write    # rewrite fixtures.json and ch06_reference_output.txt
py ch06_reference.py --check    # recompute everything and compare with fixtures.json; exit code 0 or 1
```

Python 3.11, standard library only (`py` on Windows; `python3` elsewhere).

`[Run]` on 22 December 2026, `--check` run twice: both times "PASS 71 fixtures recomputed and equal to fixtures.json; 176 two-method agreements within tolerance", exit code 0. Largest relative disagreement between two methods, by kind: closed form against closed form 1.9 × 10⁻¹³; closed form against finite difference 2.1 × 10⁻⁹; against quadrature 7.6 × 10⁻⁷ (the straight-line curve on a grid that misses its corners, kept on purpose); root finding 2.8 × 10⁻¹⁶; time stepping 1.7 × 10⁻¹⁰; a highest or lowest value sampled from time stepping 5.7 × 10⁻⁷.

`[Run]` on 22 December 2026, one-off and outside the repository: the three model files (`topics/M04-*/model.ts`, `topics/K02-*/model.ts`, `topics/K06-*/model.ts`) were bundled unchanged with the repository's own `esbuild` into a temporary folder and called under Node at the inputs of the 11 valid D01 fixtures that have a running crank. Against the reference's own kinematics the largest gaps were: position 6.9 × 10⁻¹⁶ of the crank radius; velocity 1.1 × 10⁻¹⁶ of rω; acceleration 2.8 × 10⁻¹⁶ of rω²; rod slant against −`theta3` 5.6 × 10⁻¹⁷ rad; short-form acceleration 1.4 × 10⁻¹⁶ of rω². `zeroAcceleration(40, 140, 100)` returned 75.1356°, the reference's angle of the longest torque arm. `velocitiesAt` returned `invalid-input` at zero speed, for a rod shorter than the crank and for a 150 mm crank, as section 4.1 and finding H-04 say. No repository file was written and no test was added.
