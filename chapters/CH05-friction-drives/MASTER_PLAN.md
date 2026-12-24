# Friction and drives: chapter master plan (F01 to F08)

Draft 1.2 | 24 December 2026 | Proposal for owner and faculty review | Non-normative

**Change log.** Draft 1.0, 22 December 2026: first draft. Draft 1.1, 24 December 2026: corrected from the findings of the topic specifications F01 to F08, one row per finding in appendix C; values appended to the reference output; no owner decision taken and no gate changed. The findings were read from `claude/phase-b-friction` at `abe009b` (F01 to F06) and `claude/phase-b-balancing` at `e504a1d` (F07 and F08). Draft 1.2, 24 December 2026: compared with the eight specifications after their independent audits (`claude/phase-b-friction` at `d7851c6`, `claude/phase-b-balancing` at `29300b2`). Where the plan said otherwise, it now follows them: the quoted learner sentences and questions of sections 1 and 6, the conditions on the F04 powers, the F04 slip heat, the F06 powers at other speeds and the F07 reversal, the F05 rim and middle-line speeds, the F02 and F08 driving questions, the F03 percentage, the estimated effort and the owner of P = M ω. Two values are appended to the reference output. No owner decision is taken and no gate changes.

This document plans the Friction and drives family topic by topic: what each topic teaches, what the learner does in the Experiment, which numbers appear, how each number was checked, and the order of the document work. It changes no SSOT, gate, approval, queue or code. Nothing in it authorises implementation; the master `SSOT.md` and the gates in `docs/STATUS.md` prevail. Baseline read: commit `2f8ea5d` on the local branch `integration/wave1-2026-12-22` (local `development` plus the unreviewed wave-one fixes of 22 December 2026; not pushed).

## 0. How to read this plan

**0.1 What this chapter is.** The repository defines one chapter per topic family (master P2) and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (`src/shared/catalogue.ts:5`) `[Repo]`. Chapter 1 is Mechanisms and Chapter 2 is Kinematics (owner decision KD-1 of 18 December 2026). Counting on in that order, Friction and drives is the fifth family, so this directory is named `CH05-friction-drives`. **The number and the name are a proposal, not a decision** (owner decision FD-1 in section 11). No file in the repository numbers this family, and the syllabus is not approved (`TOPICS.md`: "Formal syllabus approval pending"). So that a later rename stays cheap, the number appears only in this paragraph, in FD-1 and in file paths; everywhere else the plan says "this chapter" or "Friction and drives".

**0.2 Authority.** On 22 December 2026 the owner asked, in the owner's words as relayed in the brief that started this work, "make a detailed plan to start all teh chapters, topics in paralell in this machine", and then chose "Documents only": chapter plans, reference scripts and topic specifications, with no runtime code and no preview builds. This sits inside the owner's standing direction of 4 December 2026 for parallel T0/T1 academic authoring (`docs/PARALLEL_AUTHORING.md`). This plan is stage 1 of that request for one family. **It lifts no gate.** Every gate of master Q1 to Q4 and of `docs/STATUS.md` stays as it is, and every gate named in this plan is BLOCKED.

**0.3 Evidence tags.** Every fact carries one.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit |
| `[Derived]` | Computed for this plan by `chapters/CH05-friction-drives/reference/ch05_reference.py`, which shares no code with the application. Wherever possible each quantity is found by two methods that do not share a formula; the largest disagreement per quantity is in appendix B. Output: `reference/ch05_reference_output.txt` |
| `[Run]` | Produced by a command run for this plan (appendix B) |
| `[Memory]` | Recalled from standard Theory of Machines teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan |
| `[New]` | Proposed here. In no source. Blocked from learners until approved |

**0.4 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository, and nothing outside the repository was opened. No textbook was open. **Source intake (T0) is BLOCKED for all eight topics.** No statement below claims to follow the notes. Which problems, figures and notation the notes use for F01 to F08 is a faculty item (section 11.2).

**0.5 What this plan does not do.** It writes no lesson text for release, no chapter SSOT, no `topic.ts`, no runtime code and no executable test. It edits no topic SSOT. Wording in quotation marks is draft `[New]` wording, written so that nothing is left to be invented later; faculty may change every sentence. Every number is original to this plan; none is taken from a book.

## 1. The chapter in one page

**The chapter's question.** Chapters 1 and 2 treated every joint as perfectly smooth. This chapter asks: **what does rubbing do to a machine, and how do we use it?** Friction wastes effort in a screw and a bearing. The same friction is the whole working principle of a clutch, a belt and a brake.

**Three ideas carry all eight topics** `[Memory]`.

1. **Friction answers; it does not push first.** A surface at rest supplies only as much friction as is needed, up to a limit. The limit is μ times the normal force. Only at that limit, or when sliding, is the friction force equal to μN (F01, F02).
2. **Torque from a rubbing face is μ times the load times a friction radius.** The radius depends on how the pressure is spread over the face (F03, F04, F07).
3. **Wrap multiplies grip.** A belt or band wrapped on a drum can hold a ratio of gripping tensions that grows with the angle of wrap, up to e^(μθ) and no further (F06, F07). A chain gives up friction altogether and grips with teeth (F08), and F05 supplies the geometry that F06 needs.

| ID | Title `[Repo]` | The learner's question `[New]` | Device in the Experiment `[New]` | The one idea | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|
| F01 | Friction and inclined plane | A crate sits on a loading ramp. Will it stay, and how hard must you push to move it up? | A crate on a ramp | Friction is only as large as it needs to be, up to μN | "The friction force is always μN" |
| F02 | Power screws and screw jack | You stop turning the handle of a screw jack that is holding up a beam. Why does the load not come back down, and what does that cost? | A screw jack | A thread is a ramp wrapped round a cylinder; it holds the load when the ramp is flatter than the friction angle | "A good screw should be efficient and also hold its load" |
| F03 | Pivot and collar bearings | A shaft presses on a ring and turns. Why do two engineers get two friction torques from the same dimensions? | A thrust collar | Torque = μ × load × friction radius, and the friction radius depends on the pressure assumption | "There is one correct radius, the mean radius" |
| F04 | Friction clutches | The engine is spinning and the car is still. How much torque can the clutch carry, and where does the energy go while it slips? | A single-plate clutch, then a cone | Every pair of rubbing faces carries the full axial force | "More plates share the spring force between them" |
| F05 | Belt geometry and speed ratio | Two shafts are 1.2 m apart. How long a belt do you order, how fast does the second shaft turn, and which way? | Two pulleys, open and crossed | Belt length and wrap follow from two tangent lines | "The belt length is two centre distances plus half of each rim" |
| F06 | Belt tension and power | The motor is strong enough and the belt is whole, yet it squeals and the machine slows. How much power can this belt carry? | The same open drive | The tension ratio can grow to e^(μθ) and no further; the limit sets the power | "The tight side is always e^(μθ) times the slack side" |
| F07 | Brakes and dynamometers | The same band brake lever stops the drum easily one way and needs more than two and a half times the pull the other way. Why? | A block brake, a band brake, a rope brake | The direction of rubbing decides whether friction helps or fights the lever | "A brake works equally well in both directions" |
| F08 | Chain drives | A chain cannot slip. Is the speed it delivers perfectly steady? | A sprocket and a chain strand | The chain lies on a polygon, so its speed ripples; more teeth, less ripple | "No slip means perfectly steady speed" |

Display numbers for the topics are not assigned in this draft; they follow FD-1. Stable IDs stay F01 to F08.

**Headline numbers the learner will find** (all `[Derived]`; section 6 gives every case).

- Crate of 40 kg on a 20° ramp, μ 0.30: it slides. It needs 23.6 N to hold it and 244.8 N to start it up. On a 15° ramp it stays, and the friction force is 101.6 N, not the limit of 113.7 N.
- Screw jack carrying 8 kN on a 30 mm thread of 6 mm pitch, μ 0.15: 24.10 N·m at the thread to raise, 8.47 N·m to lower, thread efficiency 31.7 %. With three starts the thread is 56.7 % efficient and the load runs down by itself.
- Thrust collar of radii 30 and 60 mm carrying 12 kN, μ 0.05: 28.00 N·m by uniform pressure, 27.00 N·m by uniform wear. For a solid pivot, uniform pressure gives one third more than uniform wear.
- Single-plate clutch, radii 80 and 120 mm, 3.2 kN spring force, μ 0.30: 192.0 N·m. A slipping start from rest turns three quarters of the starting energy into heat in the case of section 6.4.
- Open belt on 200 and 500 mm pulleys 1.2 m apart: 3.518 m of belt and 165.6° of wrap on the small pulley. Crossed, the belt is 84.1 mm longer and the wrap is 213.9°.
- That belt, μ 0.30, limit 900 N, at 9.42 m/s: the ratio of the gripping tensions can reach 2.380 and the belt carries 4.75 kW. Slackened to 400 N of initial tension it slips at 2.84 kW.
- Band brake, 225° of wrap, μ 0.25: 200.3 N·m with the drum turning one way and 75.04 N·m the other, for the same pull on the lever.
- Chain of 15.875 mm pitch on a 17-tooth driver at 300 rev/min: the chain speed ripples between 1.334 and 1.357 m/s, 1.70 %. With 9 teeth the ripple is 6.03 %.

## 2. What exists today, and what is missing

This section describes the repository at the baseline. Since then the eight topics have draft specifications (F01 to F06 at revision 0.3, F07 and F08 at revision 0.4) on the branches named in the change log; appendix C says what they changed here.

### 2.1 Audit of the repository `[Repo]`

| Item | State at `2f8ea5d` |
|---|---|
| Topic SSOTs | Eight starters, `topics/F01-*` to `topics/F08-*`, each 3.7 to 3.9 KB, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)". Each has six short sections that mostly instruct a future author. Each header still names master v0.9; the master is at revision 0.11 |
| Topic code | None. No `topic.ts`, model, lesson or test in any F folder; `assets/`, `reference/` and `tests/` hold a README each |
| Authoring prompts | `topics/F0x-*/draft/PROMPT.md`, one per topic, for the parallel-authoring protocol of 4 December 2026 |
| Chapter SSOT or plan | None for this family before this file. `chapters/` holds Chapter 1 and Chapter 2 |
| Chapter 1 and 2 rules | Each chapter SSOT governs its own family only. Neither applies to F topics yet |
| Catalogue | F01 to F06 are flagged N/R2 (in the notes, core); F07 and F08 are flagged E/R3 (extension, enrichment). The flags are provisional |
| Master queue (Q3) | F01, F02, F03, F04, F05, F06 follow C04; F07 and F08 come near the end, after C05. G01 is ahead of F05 and F08 in the queue |
| Shared parts that exist | `src/shared/kinematics/` (velocity and acceleration arrows, three rigs), `src/shared/construction/`, `src/shared/learning/` (the Solved problems and Assessment page set), `src/shared/ui/`. None draws a force, a pressure or a belt |
| Upstream topics | M01 exists as a preview draft and owns the screw pair with a signed lead relation. G01 has only a starter; another session is planning the Gears family now |

### 2.2 The eight starter hand-checks, executed `[Run]`

Each starter's section 5 gives a "candidate hand-check (not executed or approved)". All eight were recomputed by the reference script on 22 December 2026 (output blocks "starter hand-check" of each topic).

| Topic | Starter's case | Starter's values | Recomputed | Result |
|---|---|---|---|---|
| F01 | 10 kg on 30°, g = 9.81 | N ≈ 84.957 N; down-slope 49.05 N; μs ≥ 0.57735 | 84.957 N; 49.050 N; tan 30° = 0.57735 | Correct |
| F02 | W 1000 N, dm 0.04 m, μ 0.1, tan λ 0.05 | raise 3.015075 N·m; lower 0.995025 N·m | 3.015075; 0.995025 (also by force balance) | Correct |
| F03 | ri 0.02, ro 0.04 m, W 1000 N, μ 0.1 | wear 3 N·m; pressure 3.111111 N·m | 3.000000; 3.111111 (also by integration) | Correct |
| F04 | 2 faces, W 1000 N, μ 0.3, Reff 0.05 m | 30 N·m | 30.000000 | Correct |
| F05 | Equal radii 0.1 m, centres 0.5 m | length 1.628319 m; wrap π | 1.628319 m; 3.141593 rad (also by construction) | Correct |
| F06 | μ 0.3, wrap π, slack-side gripping tension 100 N, 10 m/s | tight ≈ 256.633 N; power ≈ 1566.33 W | 256.633 N; 1566.33 W (also by belt elements) | Correct |
| F07 | Tight 300 N, slack 100 N, r 0.2 m, ω 10 rad/s | torque 40 N·m; power 400 W | 40.000000; 400.000000 | Correct |
| F08 | Pitch 0.0127 m, 20 teeth; 20 driving 40 | radius ≈ 0.040593 m; ratio 0.5 | 0.040592078 m; 0.500000 | **Ratio correct. The radius is 0.040592 m to six decimals; the starter's last digit is one too high** |

The starters are not edited by this plan. Recording these results in each starter (as Chapter 2 did in a section 7) is part of the first document slice of each topic (section 8).

### 2.3 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| O-01 | Seven of the eight hand-checks are exactly right; F08's pitch radius is wrong in its sixth decimal | 2.2 | Kept as fixtures F0x-F0 with the recomputed values; F08's corrected |
| O-02 | The starters use one letter for different things. α is the belt-line angle in F05 and the cone half-angle in F04. T is a torque in F02 and F03 and a tension in F06 and F07. φ is the friction angle here and the pressure angle in the G01 starter | Starters, section 2 of each | One symbol set for the family (4.3); notation is faculty item FF-2 |
| O-03 | F07 needs the limiting tension ratio e^(μθ), which F06 owns ("Own traction/tension/power"). The F07 starter lists prerequisites F01 and F03 only | F06 and F07 starters | Not resolved here; no edge is invented. Owner decision FD-5 |
| O-04 | The F07 starter's scope is block and band brakes and measurement. Nothing in that scope uses F03's friction radius | F07 starter | The F03 edge is kept as proposed and marked "no use found yet"; FD-5 |
| O-05 | F02 has a collar term, which needs a friction radius. F03 owns that radius, comes after F02 and is not its prerequisite | F02 and F03 starters | F02 takes the collar's friction radius as a given input and says that F03 explains it (6.2); FD-6 |
| O-06 | The catalogue task for F02 is "Determine whether load back-drives ideal screw". A screw with no friction always runs back; the question only has content with friction | `TOPICS.md` row F02 | The driving question is reworded (section 1); the catalogue is not edited |
| O-07 | Every starter says "Propose 2d-only". Chapters 1 and 2 add a Plant visit. Chapter 1 rule PV14 says a station "makes no claim about loads", and Chapter 2 rule KS4 bars force wording. This family is about loads | Starters section 4; Chapter 1 SSOT PV14; Chapter 2 plan KS4 | Experiment `2d-only`; no Plant visit is planned. Whether to plan one is FD-3 |
| O-08 | The F04 starter's "cone normal amplification W/sinα" is the relation for a cone that is already engaged. It leaves out friction along the cone while the cone is being pushed in | F04 starter; `[Memory]` | Stated as an idealisation (4.7); the engaging force is out of scope |
| O-09 | The F06 starter says "limiting effective tension ratio". That is right only if "effective" means the tension less the centrifugal tension | F06 starter | Rule FB3 fixes the words: T1 and T2 are the tensions in the belt; the gripping part is T minus Tc |
| O-10 | The F08 starter's "ideal average ratio inverse teeth" is right. The ratio of pitch-circle diameters is close but not the same: 2.225 against 2.235 for 17 and 38 teeth | `[Derived]` F08 preset | Learner activity 3 of F08 |
| O-11 | The F05 starter's exact open-belt length formula is correct. Its "pulley nonoverlap" boundary matters: tangent lines exist for an open belt whenever the centre distance exceeds R − r, but the pulleys of one drive lie in one plane and need more than R + r | `[Derived]`; F05 starter | Model status in 6.5 |
| O-12 | "F01" to "F05" already name the M01 foundation slices in `docs/STATUS.md`, and "F01" to "F19" name findings in the Chapter 2 review record | `docs/STATUS.md` lines 112 to 126; `chapters/CH02-kinematics/REVIEW.md` | Risk in section 10. Status entries about this family should say "topic F01" |
| O-13 | `docs/STATUS.md` records Python as not installed on this machine. Python 3.11.9 runs here as `py -3.11` | `[Run]` appendix B | Reported to the owner; `docs/` is not edited by this plan |

## 3. Design principles for this chapter

These are design positions to be tested with students, not evidence of learning. The nine principles of the Chapter 1 master plan and the first six of Chapter 2 carry over only if the owner adopts the same structure for this family (FD-2). This chapter adds seven `[New]`.

1. **One body at a time.** Before any formula, the body is drawn alone with every force on it: its weight, the push or pull, the normal force and the friction force. A force is never drawn without saying which body it acts on.
2. **Friction has three states, always named.** At rest and holding; on the point of slipping; sliding. The screen and the sentence say which one the body is in. The formula F = μN appears only in the last two.
3. **Say which way before how much.** Every case first states which way the surface slips or is about to slip, then which way friction acts on the body, then the size.
4. **A number travels with its assumption.** A bearing or clutch torque is never shown without the words "uniform pressure" or "uniform wear". A belt tension ratio is never shown without "at the point of slipping" or "below the limit".
5. **Limits, not forecasts.** Most results in this chapter are capacities: the most a belt can carry, the least pull that holds. The wording says "can carry up to", not "carries".
6. **The same case walks through the family.** The ramp of F01 is unwrapped from the thread of F02. The open drive of F05 is the drive loaded in F06. The belt element of F06 is the band element of F07. A device met once is recognised when it returns.
7. **Extremes are found, not announced** (Chapter 2 principle 5, reused). A hold mark keeps the smallest pull or the largest power seen so far, so the learner finds the best pull angle and the best belt speed by looking for them.

## 4. Proposed chapter rules

These would become the chapter SSOT if the owner approves (section 8, item FW-1). Until then they are proposals. No chapter SSOT is written in this draft.

### 4.1 Structure

**FN1. Same structure as Chapters 1 and 2, if the owner says so (FD-2).** The six sections of master L1, the one-mode Experiment with an optional unmarked guess, the clutter budget X1, the Experiment anatomy V1 to V8 and the wording rule X10 of the Chapter 1 SSOT would apply to F01 to F08. Chapter 2's reading of X1 as limits on the entry state only (KD-13) is assumed.

**FN2. No Plant visit is planned.** Each topic has one experiential surface, the Experiment, with policy `2d-only`, as every starter proposes. The Plant visit tab is absent, not a placeholder (Chapter 1 rule N8). Reasons and the open question are in FD-3.

**FN3. Routes.** `#/lab/F0x/<section>` as today. The 52-topic and 312-route counts do not change. A chapter page is not proposed in this draft.

**FN4. Order.** Display order F01 to F08. The build order is the master's (Q3). The order of the document work is in section 8.

### 4.2 Frames, signs and units

**FS1. Convention `F-xy-ccw-v1`.** x to the right, y up, angles, angular speeds and torques counter-clockwise positive (master S1). SI units in every model: m, kg, s, N, N·m, W, Pa, rad, rad/s. Display units: mm for sizes, degrees for angles, rev/min for shaft speeds, kW from 1000 W, MPa for pressure. Conversion happens at the boundary only.

**FS2. Gravity.** g = 9.81 m/s² in every case of this chapter, as the F01 starter uses. It is a declared input of each model, not a hidden constant (FF-7).

**FS3. The plane's own axes (F01, F02).** For a body on a plane, one axis lies along the plane with **up the slope positive**, and the other is at right angles to the plane with **away from the surface positive**. The slope angle α is measured from the horizontal. The angle θ of an applied force is measured from the up-slope direction, positive away from the surface.

**FS4. Learner sentences give sizes with direction in words** ("up the slope", "against the rotation", "clockwise"), not signed numbers. Signed values appear only in More and in Solved problems.

**FS5. Rotating parts.** A drum's or pulley's sense of rotation is always stated in words and drawn with one curved arrow. A braking torque is given as a size "against the rotation"; its signed value is in More.

### 4.3 Symbols and vocabulary

**FL1. One symbol, one meaning, across the eight topics** `[New]`, with two stated exceptions, θ and p, and with ψ read by its topic; all subject to FF-2.

| Symbol | Meaning | Topics |
|---|---|---|
| W | Weight of a body, or the axial load on a screw, bearing or clutch (N) | F01 to F04, F07 |
| N | Normal force between two surfaces (N). Never a speed | All |
| F_f | Friction force on the named body (N) | All |
| F | Applied force: push, pull, or effort at a handle or lever (N) | F01, F02, F07 |
| μ; μ_s, μ_k | Coefficient of friction; the static and sliding values where both matter | All |
| φ | Friction angle, tan φ = μ | F01, F02 |
| α | Slope of the plane (F01 only) | F01 |
| λ | Lead angle of a thread | F02 |
| β | Half-angle of a wedge-shaped contact: the cone of a cone clutch, the groove of a V-belt | F04, F06 |
| γ | Angle between the belt's straight span and the line of centres | F05 |
| θ | Angle of wrap of a belt or band (rad in formulas, degrees on screen); in F01 the angle of the applied force | F05 to F07; F01 |
| r_i, r_o, R_f | Inner and outer radius of a rubbing ring; its friction radius | F03, F04 |
| p | Contact pressure (Pa). In F08 only, the chain pitch (m), always written "pitch p" | F03, F04; F08 |
| M | Torque or moment (N·m) | F02 to F04, F07 |
| T_1, T_2, T_c, T_0 | Tension on the tight side, on the slack side, centrifugal tension, initial tension (N) | F06, F07 |
| P | Power (W) | F03, F04, F06, F07 |
| n; ω | Shaft speed in rev/min; in rad/s | All |
| n_p; n₁, n₂ in F04 | Number of pairs of rubbing faces; the numbers of discs on the two shafts, n_p = n₁ + n₂ − 1 | F04 |
| C, L, d₁, d₂, t | Centre distance, belt or chain length, pulley diameters, belt thickness | F05, F06, F08 |
| s; ℓ | Total slip as a share of the speed; distance along the belt | F05 |
| m; T_max | Belt mass per metre; the tension limit | F06 |
| μ_e | Effective coefficient, μ / sin β | F06 |
| ψ | Angle round a wrap (F06, F07); angle of the carrying pin (F08) | F06 to F08 |
| P_s | Power at which the belt slips | F06 |
| χ | Angle the driving sprocket has turned | F08 |
| v | Belt or chain speed (m/s) | F05, F06, F08 |
| z | Number of teeth | F08 |
| η | Efficiency | F02 |

Torque is M so that T can mean tension only, and the effort is F so that P can mean power only. Many textbooks use T for both torque and tension and P for both effort and power `[Memory]`; if the students' examination notation does that, faculty decide which to follow (FF-2).

**FL2. Plain word first, term second** (Chapter 1 rule X10). Draft pairs: "on the point of slipping" (limiting friction); "the steepest slope it stays on" (angle of repose); "holds its load" (self-locking); "the load runs down by itself" (overhauling); "rubbing faces" (friction surfaces); "the side that pulls" (tight side); "angle of wrap" (angle of lap or contact).

**FL3. Words that are not used.** No learner sentence says that friction "always opposes motion"; it opposes the slipping of one surface over the other, and that is what drives a belt (FR1). No sentence calls μ a property of one material; it belongs to a pair of surfaces in a stated condition.

**FL4. The coefficient values are teaching values.** Every μ in this plan is a round figure chosen for the lesson `[New]`. None is material data, and no sentence presents one as such (FF-5).

**FL5. One coefficient or two.** F01 separates μ_s from μ_k. F02 to F07 use one μ, which is the case μ_s = μ_k. Whether a still drum, a holding clutch, a thread at rest or a belt on the point of slipping needs a separate μ_s is faculty's to say (FF-1).

### 4.4 Saying which way friction acts

**FR1. The rule, in one sentence** `[Memory; wording New]`: "Friction acts on a body along the surface of contact, against the way that body slips, or is about to slip, over the other surface." A moving surface therefore drags the body resting on it the way the surface is going.

**FR2. Three statements, in this order, in every case.** (1) Which body the forces are drawn on. (2) Which way that body slips or is about to slip over the other surface ("the crate is about to move up the slope"). (3) Which way friction acts on it ("so friction on the crate acts down the slope"). The size comes after.

**FR3. Three states, always named.**

| State | What is true | What the screen says (draft) |
|---|---|---|
| At rest, holding | F_f is whatever balance needs, and it is below μ_s N | "Held. Friction 101.6 N up the slope, of a possible 113.7 N." |
| On the point of slipping | F_f = μ_s N | "About to slip down the slope." |
| Sliding | F_f = μ_k N, against the sliding | "Sliding down the slope." |

A fourth outcome is not a friction state: **contact lost**, when balance would need the surfaces to pull on each other (N below zero). The model reports it and shows no friction force.

**FR4. The two friction forces of a pair are always equal and opposite.** When the friction on the block is drawn, the friction on the drum is drawn the other way, or the screen says which body is shown.

**FR5. When the direction of slip is not known, it is found, not assumed.** The model first computes the friction that balance needs with no slipping. Its sign gives the direction; its size against μ_s N gives the state (6.1).

**FR6. Belts, bands and brakes.** The tight side is found from FR1, never from a picture: friction from a moving rim drags the belt along with the rim. So on a driving pulley and on a brake drum the tight side is the side where the rim's surface runs in under the belt or band. On a driven pulley, where the belt drags the rim, the tight side is the side where the belt runs off.

### 4.5 Uniform pressure and uniform wear

**FP1. Two named assumptions, and only these two names.**

| Name on screen | What is assumed | Draft sentence | Used for `[Memory]` |
|---|---|---|---|
| **Uniform pressure** | The pressure p is the same over the whole face | "New, well-fitted faces press evenly." | New faces; bearings, where it gives the larger friction torque and so the safer estimate of the loss |
| **Uniform wear** | The product p × r is the same over the whole face, because wear grows with pressure and with rubbing speed | "After running in, the faces press harder near the centre, and the wear is the same everywhere." | Run-in faces; clutches, where it gives the smaller torque and so the safer estimate of capacity |

**FP2. No torque without its name.** Every friction torque of a ring, disc or cone is shown with one of the two names beside it. Where both are shown they are side by side, never averaged. A torque worked from a given friction radius (F02's collar) names neither, because μ W R_f holds under both and no assumption is made there.

**FP3. The friction radius.** Torque = μ × W × R_f for one pair of flat rubbing faces. R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²) for uniform pressure and (r_o + r_i)/2 for uniform wear `[Memory; both confirmed by integration, Derived]`. "Friction radius" is the only name used for R_f. A model should use the equal form (2/3)(r_o² + r_o r_i + r_i²)/(r_o + r_i) for uniform pressure, which does not lose digits on a narrow ring.

**FP4. The solid face.** With no central hole, uniform wear gives a pressure without limit at the centre. The torque is still finite (μ W r_o / 2). The screen shows the pressure curve leaving the top of its scale and says so; it never shows a made-up finite peak.

### 4.6 Belts, bands and chains

**FB1. Tight side T_1, slack side T_2, with T_1 at least T_2.** In a diagram the tight span is the thicker line and carries the label "tight"; colour is never the only cue (master U6).

**FB2. The limit, and the words around it.** At the point of slipping, (T_1 − T_c)/(T_2 − T_c) = e^(μθ), with θ in radians. Below that the ratio is smaller and is set by the load. The equals sign is never shown without "at the point of slipping" or "while it slips steadily": a band or rope on a turning drum slips all the time, and the ratio holds whenever it does.

**FB3. T_1 and T_2 are the tensions actually in the belt.** The centrifugal tension T_c = m v², where m is the belt's mass per metre, is part of both. The part that presses the belt on the rim, T − T_c, is called the gripping tension. This is the convention of the F06 starter's "effective" tension (O-09). Some textbooks instead write T_1 and T_2 for the gripping parts and add T_c afterwards `[Memory]`; both give the same numbers (FF-2).

**FB4. Which pulley governs.** With the same μ on both pulleys, the pulley with the smaller wrap slips first; in an open drive that is the smaller pulley. The plan's cases use the small pulley's wrap and say so.

**FB5. Wedge contact.** For a V-belt of groove angle 2β the formulas keep their form with μ replaced by μ / sin β `[Memory]`.

**FB6. Chains.** The speed ratio of a chain drive is the ratio of tooth numbers, stated in words as whole numbers ("17 to 38"); the signed decimal ω₂/ω₁ appears in More. Both sprockets turn the same way. The pitch-circle radius is the radius on which the pin centres lie, (pitch p) / (2 sin(π/z)).

### 4.7 Exact, approximate, idealised

**FE1. Every result carries one of three labels** (master S1), in More and in every topic SSOT.

| Label | Meaning here |
|---|---|
| **Exact** | Follows from the stated model with no further approximation |
| **Approximate** | A shortened formula; the plan states its error against the exact result |
| **Idealised** | The stated model itself is a simplification of the real device, and the screen says which effects are left out |

**FE2. The register.**

| Result | Label | Left out, or error |
|---|---|---|
| Block on a plane: state, forces, efforts (F01) | Exact for the Coulomb model | Idealised: μ does not depend on speed, pressure or area; rigid block that does not tip |
| Square-thread torques, self-locking condition, efficiency (F02) | Exact for the model | Idealised: all the thread contact at the mean diameter; square thread; the collar's friction radius is given |
| V or trapezoidal thread with μ / cos(half thread angle) | Approximate `[Memory]` | Not in the core of this plan (FF-9) |
| Friction radius for uniform pressure and uniform wear (F03, F04) | Exact for each assumption | The assumptions themselves are idealised; a real face lies between them `[Memory]` |
| Cone clutch torque with W / sin β (F04) | Exact for the engaged cone | Idealised: friction along the cone during engagement is left out (O-08) |
| Slip time and heat with a constant friction torque (F04) | Exact for the model | Idealised: constant torque; no other torque on either rotor; no temperature claim |
| Open and crossed belt length and wrap (F05) | Exact for a thin, tight belt on two circles | Belt sag and stretch left out |
| Short belt-length formula 2C + π(R + r) + (R ∓ r)²/C (F05) | Approximate | Preset: 0.02 mm short (open), 0.74 mm short (crossed). Crossed with centres at 400 mm: 26.9 mm short `[Derived]` |
| Speed ratio with belt thickness and a stated slip (F05) | Idealised | The slip is a given percentage, not predicted |
| Limiting tension ratio e^(μθ); centrifugal tension (F06, F07) | Exact for a perfectly flexible belt | Idealised: no bending stiffness, constant μ round the wrap |
| Initial tension T_0 = (T_1 + T_2)/2 (F06) | Approximate `[Memory]` | Assumes the belt's length stays the same and that it stretches in proportion to tension. Written with the gripping tensions instead, the preset gives 617.0 N for 648.1 N, and slip at 400 N of initial tension at 3.08 kW for 2.84 kW (FF-11) |
| Speed for most power, v = √(T_max / 3m) (F06) | Exact for the model | The tension limit is a given number, not a strength calculation |
| Block brake with one normal force at one point (F07) | Approximate | Good for a short shoe only (FF-10) |
| Rope-brake power (F07) | Idealised: exact from the two readings for a rope whose tension acts on its centre line | The readings are given; in activity 3 a changed weight gets its spring reading from the belt relation (6.7). Leaving out the rope's thickness gives 1.6 % too little in F07-W3 |
| Pitch radius; greatest, least and mean chain speed on the driver (F08) | Exact for rigid links on a polygon | Idealised: the strand stays parallel to itself; the driven sprocket's own ripple is out of scope |
| Chain length in pitches by the short formula (F08) | Approximate | Preset: 90.85 pitches against 90.92 with the chain treated as a belt on the pitch circles `[Derived]`. These are two models of the length; the difference is not the formula's error |

**FE3. Truthfulness.** The topics state forces, torques and powers of an ideal model with a chosen μ. They make no claim about strength, heat, wear life, noise, or whether a real device is safe (the starters' own limits: "no strength certification", "no thermal or disengagement claims", "no heat design"). No screen calls a result a design. The power turned to heat at a brake or a slipping clutch may be shown, in watts; no temperature is claimed.

### 4.8 Models and rounding

**FM1. One owner per equation set** (master P2, A3). The ownership is the starters' proposal; no edge is frozen and none is added here.

| Owner | Owns (starter's words in quotation marks) | Proposed prerequisite edges, from the starters | Would consume |
|---|---|---|---|
| F01 | "block Coulomb equilibrium and slip classification" | M01 | Nothing from a model; M01 supplies the idea of a sliding pair |
| F02 | "square-thread statics and optional collar term" | M01, F01 | F01's horizontal efforts and no-push state; the screw pair from M01. M01's model has one fixed lead, so F02 works the lead out itself until M01 offers it as an input |
| F03 | "annular pressure/wear torque" | F01 | F01's friction law |
| F04 | "ideal disc/cone capacity; consume effective radius" | F01, F03 | F03's friction radius |
| F05 | "open/crossed tangent geometry and ideal/specified slip ratio" | G01 | Nothing from a G01 model; the idea of a speed ratio and its sign (section 7.2) |
| F06 | "traction/tension/power; consume wrap" | F01, F05 | F05's angle of wrap |
| F07 | "selected block/band brake equilibrium and measurement" | F01, F03 | See O-03 and O-04 (FD-5) |
| F08 | "sprocket and scoped polygonal action" | G01 | Nothing from a G01 model; pitch circle and tooth ratio (section 7.2). The F08 specification also proposes a display-only use of F05's open-belt geometry (FD-16) |

Downstream, the D11 starter proposes F01 as a prerequisite. The graph of these proposals is acyclic.

P = M ω is general mechanics. F03, F04 and F07 do not claim it; F07 applies it to its own torques. Whether one topic should own it is for consolidation (FW-11).

**FM2. Closed form in the application.** Every quantity of section 6 has a closed form. The integrations, searches, time stepping and element sums of the reference script exist to check those forms; none would run in the application. The two extremes a learner looks for have closed forms too, the least pull at θ = φ and the most power at √(T_max/(3m)), so no search runs for them; the hold mark keeps the extreme the learner has reached. One quantity added by the F05 specification has no closed form, the centre distance for a given belt length, and needs a bounded bisection (FD-15).

**FM3. States the model must return** (proposals for the topic SSOTs, in the words of master S2).

| Situation | Status | What is shown |
|---|---|---|
| μ below zero, μ_k above μ_s, r_i not smaller than r_o, zero or negative size | `invalid-input` | The previous result marked as previous; the field named |
| Contact lost on the plane (N would be negative) | `infeasible` | No friction force; "The pull lifts the crate off the ramp." |
| A start-up or holding force asked for where the pull would lift the block first (θ at or above 90° − α), or a holding force at θ at or above 90° − φ | `infeasible` (lifts first) or `unsupported` (no holding force given) | No force; the sentence says which |
| Thread with λ + φ at or above 90° | `singular` | It cannot be turned to raise the load |
| Clutch: driven side faster than the driving side | `invalid-input` | "Here the engine side must turn at least as fast as the gearbox side." |
| Clutch: a slip with no friction torque | slip results `unsupported` | "With no friction torque the two sides would never meet." |
| Sprocket with fewer than 7 teeth | `unsupported` | No ripple value; the F08 specification's limit |
| Pulleys overlap; crossed belt with centres not beyond R + r | `infeasible` | No belt drawn; "The pulleys would touch. Move the shafts apart." |
| Block brake at or past b = μc on the self-helping side | `unsupported` | No effort value; "The brake grips by itself. No pull is needed; you would have to lift the lever to let go." |
| Solid face with uniform wear | `valid`; the centre pressure alone is reported `singular`, since master S2 has no "not defined" value | Torque shown; pressure curve leaves its scale (FP4) |
| Push aimed so steeply into the surface (θ at or below φ − 90°) that pressing harder adds more friction than push | `singular` | "No push in this direction can start it. Pushing harder only presses it down harder." |

**FM4. Rounding in learner text** `[New]`. Forces in N to one decimal below 1000 N and to the whole newton from 1000 N. Torques in N·m to two decimals below 100 N·m and to one decimal from 100 N·m. Power in W to the whole watt below 1000 W and in kW to two decimals from 1000 W. Pressure in MPa to three decimals. Angles to one decimal of a degree in sentences and two decimals in tables. Sizes in mm to one decimal (two in tables where a comparison needs it); belt and chain lengths in m to three decimals. Shaft speeds in rev/min to one decimal; belt speed in m/s to two decimals; chain speed in m/s to three decimals. Tension ratios to three decimals; efficiencies in percent to one decimal; a speed ripple in percent to two decimals. Energy in J to the whole joule, except where a ratio of two shown energies sits beside a percentage (F02), when it is to 0.1 J: from whole joules the preset's 31.7 % would read as 31.8 %. Friction coefficients and effective coefficients to three decimals; percentage errors and slip to 0.1; the percentage by which one bearing torque exceeds the other, where a learner calculates it, to two decimals (F03); the unrounded number of belts and a speed ratio to three decimals; a difference of two lengths in mm to two decimals, and parts that a learner adds likewise; times to 0.001 s and angular speeds to 0.1 rad/s; accelerations and speeds of a sliding body to two decimals; a count of pitches to two decimals; a rise and fall below 10 mm to 0.01 mm; a ripple rate to 0.1 per second; a chain length that is a whole number of pitches to 0.1 mm, exactly. Every displayed number would be formatted from the model's value at display time; no sentence would contain a typed-in result.

### 4.9 Force arrows and the entry screen

**FA1. One force scale per activity**, printed as a bar with its value (for example "100 N"). It does not change when the learner changes a case, so "twice as long" always means "twice the force" (Chapter 2 rule KV2, applied to forces). A force spread round a face (F03, F04) is drawn as a strip with its own labelled scale.

**FA2. Five kinds of force arrow, told apart by line and letter as well as colour** `[New]`: weight W (solid, straight down), applied force F (solid, with a grip mark at its tail), normal force N (dashed, at right angles to the surface), friction F_f (dotted, along the surface, with a small state badge: held, about to slip, sliding), and the total surface reaction R (thin, the sum of N and F_f, shown on request). Colours are design tokens under master U3 and are not chosen here.

**FA3. Zero is drawn.** A friction force of zero is a ring with "0" at the contact, not an absence.

**FA4. Entry state (X1).** One device, one handle, one instruction sentence, at most five controls, no numbers, nothing moving. Arrows without numbers count as the picture. Numbers, the equation and the table open in More. The one justified exception per topic, where the question compares two values, is named in that topic's section 6 heading 7.

## 5. Shared parts to build once (proposal only)

Nothing in this table is built, and none of it is authorised. Where a part exists already, the proposal is to reuse it, not to copy it. No new npm dependency is proposed anywhere in this plan.

| Part | Where it might live | What it accepts | Used by | Notes |
|---|---|---|---|---|
| Force arrows | With the existing arrow kit, `src/shared/kinematics/ArrowKit.tsx` `[Repo]`, or beside it | Start point, vector, kind (FA2), scale. No physics | All eight Experiments | Whether to widen the kinematics kit or add a sibling is a design choice for the first build slice, not made here |
| Friction-state badge | Shared UI | Three states in each topic's words (F02: Holds its load, On the edge, Runs down), and contact lost where it can happen | F01, F02, F04, F06, F07 (which adds its own role badge) | Text and shape, not colour alone |
| Free-body view | Shared | A body outline, its forces, an optional friction-angle wedge | F01, F02, F07 | Draws; never balances |
| Pressure strip | Shared | A list of (radius, pressure) pairs and the friction radius | F03, F04 | A small labelled plot beside the ring; clips honestly (FP4) |
| Wrap view | Shared | A rim, a wrap angle, a list of (angle, tension) pairs | F06, F07 | Line thickness shows tension; "tight" and "slack" labels |
| Solved problems and Assessment pages | `src/shared/learning/` `[Repo]` | As Chapter 2 uses them | All eight | Reuse as built |
| Model primitives | Topic-local, one owner each (FM1) | | | Friction state (F01), friction radius (F03), wrap geometry (F05), tension ratio (F06). Extract to `src/shared/` only on real reuse and only with the owner's approval (master A3) |

## 6. Topic plans

Every topic below uses the same ten headings, so that nothing is specified in one topic and assumed in another. Sentences in quotation marks are draft `[New]`. Numbers are `[Derived]` unless tagged otherwise, and are rounded by FM4. Statements about usual teaching are `[Memory]`.

Common to all eight:

- **Sections.** Overview, Concepts, Experiment, Solved problems, Assessment, Recap (master L1). No Plant visit (FN2).
- **Visualization policy.** Experiment `2d-only` (master U7), as each starter proposes; the reasons are given under heading 10 of each topic.
- **Controls in the Experiment.** Play (where something moves), Reset this, one activity action, More, Next: five at most (Chapter 1 rule V2).
- **Solved problems.** W is worked in full in the lesson; P is practice with hints and a check. Each worked case is solved by two routes where two exist.
- **Case labels.** W1, P1 and so on are this plan's own labels. The topic specifications number problems as master L4 requires (F01-P001) and map the two in their section 3.4. Where a specification added a case so that a method has practice (master L2), its numbers live there and in its reference output, not here.
- **Assessment size.** Two unseen items per objective, free retry, feedback per item. The items are **not written in this plan**; they are written with each topic SSOT (section 8) from new parameter sets run through the reference script.
- **Difficulty and time.** This plan estimates neither, and no measured figure exists. The F07 and F08 specifications show "About 45 minutes (an estimate)" `[New]`; F01 to F06 show none. One rule for the family is for the owner.

---

### 6.1 F01 Friction and inclined plane

**1. Identity and edges.** Proposed prerequisite: M01 (starter). Owns the friction state of a block on a plane and the efforts at the point of slipping (FM1). Root of the family: F02, F03, F04, F06 and F07 propose it as a prerequisite, and so does D11.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Decide whether a block on a plane is held, on the point of slipping, or sliding, and give the size and direction of the friction force in each case |
| LO2 | Find the force that starts a block up the plane, and the force that just holds it, for a force along the plane, at an angle, or horizontal |
| LO3 | Use the friction angle to state the steepest slope a block stays on and the direction of pull that needs the least force |

**3. Driving question and application.** "A crate sits on a loading ramp. Will it stay? If not, how hard must you push to hold it, and how hard to move it up?" Application: loading ramps and wedges; the same balance reappears inside a screw thread (F02).

**4. Wrong ideas addressed `[Memory]`.** (a) The friction force is always μN. (b) Friction always acts down the slope. (c) A heavier block slides sooner. (d) The normal force is always the weight, or always W cos α whatever the pull. (e) Pulling along the plane is the easiest way to move the block.

**5. Science.** Block of weight W = mg on a plane at α; applied force F at angle θ (FS3).

- Along the plane: F cos θ − W sin α + F_f = 0, with F_f positive up the slope. Across it: N + F sin θ − W cos α = 0.
- Finding the state (FR5): N = W cos α − F sin θ. If N is not positive, contact is lost. The friction that balance needs is F_need = W sin α − F cos θ. If its size is at most μ_s N the block is held and F_f = F_need. Otherwise it slides the way the unbalanced force points, F_f = μ_k N against the sliding, and its acceleration is (F cos θ − W sin α + F_f)/m.
- At the point of moving up: F = W sin(α + φ)/cos(θ − φ). At the point of moving down: F = W sin(α − φ)/cos(θ + φ); a negative value means the block stays by itself, and its size, taken the other way, is what starts it down.
- These two forms hold only while the block stays on the plane: the starting form for θ below 90° − α, the holding form for θ below both 90° − α and 90° − φ. For the preset the first limit is 70°; straight up, contact is lost at 368.7 N although the starting formula gives 816.1 N. θ runs from −90° to 90°, F is signed along its line, a horizontal push toward the ramp is θ = −α, and μ_k is not above μ_s.
- Least force to start it up: θ = φ, F = W sin(α + φ). Horizontal force: W tan(α + φ) to start it up, W tan(α − φ) to hold it. The block stays with no applied force when α is at most φ_s.
- Checked two ways `[Derived]`: the two resolved equations against the friction-angle forms (largest difference 1.0 × 10⁻¹⁵); a search over θ against the least-force result (2.4 × 10⁻¹⁶ in force); time stepping of the slide against work and energy (2.5 × 10⁻¹²).

**6. Preset and reference numbers.** Crate of 40 kg (W = 392.4 N) on a ramp at 20°, μ_s = 0.30, μ_k = 0.25 `[New]`; friction angle 16.70°.

| Case | Result |
|---|---|
| No applied force, 20° | N = 368.7 N. Balance needs 134.2 N of friction; the limit is 110.6 N. The crate slides |
| Released | Slides at 1.05 m/s²; after 2 m its speed is 2.05 m/s |
| Force along the plane that just holds it | 23.6 N |
| Force along the plane that starts it up | 244.8 N |
| Least force that starts it up | 234.5 N, at 16.70° above the plane (the friction angle) |
| Horizontal force that starts it up | 292.5 N |
| Pull straight off the plane at which contact is lost | 368.7 N |
| Ramp lowered to 15°, no applied force | Held. Friction 101.6 N of a possible 113.7 N. It starts up at 215.3 N and starts down at a push of 12.1 N |
| Ramp lowered to 10°, no applied force | Held. Friction 68.1 N of a possible 115.9 N |
| Steepest slope it stays on | 16.70° |

**7. Experiment.** Entry: the screen opens on the 15° ramp with the crate held, showing the weight, normal and friction arrows and no numbers. The 20° preset, where the crate slides, is reached in activity 1. Justified value on entry (FA4): none.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Tilt the ramp | "Raise the end of the ramp and watch the friction arrow." | Ramp end; Reset this | "Up to 16.7° friction grows only as much as it must. Beyond that it has reached its limit and the crate slides." | N, friction needed and limit as a table; tan φ = μ |
| 2 | Push it up | "Push along the ramp, a little harder each time." | Push arrow; steps of 10 N | "Friction first helps you hold the crate, then turns round and resists you. The crate starts up at 244.8 N." | The two equations; the three states |
| 3 | Find the easiest pull | "Swing the rope and find the direction that needs the least force." | Rope direction; at each direction the model sets the pull to its starting value, so the crate is about to move up; a hold mark keeps the least found | "The least pull is 234.5 N, with the rope 16.7° above the ramp, between the 16° and 17° steps. That angle is the friction angle." | F = W sin(α + φ)/cos(θ − φ); the horizontal case |

A released slide ends after a stated length of ramp, an input of the topic specification. F01-W2 uses a second crate, so it has no Experiment link unless FD-2 allows a second preset.

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F01-W1 | The preset: 40 kg, 20°, μ_s 0.30, μ_k 0.25 | State: slides. Holding force along the plane 23.6 N; starting force 244.8 N; released, 1.05 m/s² |
| F01-W2 | 60 kg on a 12° ramp, μ 0.25; a rope at 25° above the ramp | Friction angle 14.04°. Stays by itself. Rope force to start it up 263.2 N; along the ramp 266.3 N; least 258.4 N at 14.04°. A push of 21.6 N down the ramp starts it down |
| F01-P1 | 25 kg (W = 245.25 N) on a 35° plane, μ 0.40 | Friction angle 21.80°. Along the plane: holds at 60.3 N, starts up at 221.0 N. Horizontal: holds at 57.5 N, starts up at 374.8 N |
| F01-P2 | 15 kg on a 10° plane, μ_s 0.35, μ_k 0.30; pushed up the plane with 20 N, then with 90 N | N = 144.9 N, limit 50.7 N. With 20 N: held, friction 5.6 N up the slope. With 90 N: slides up, friction 43.5 N down the slope, acceleration 1.40 m/s². It would start at 76.3 N |

**9. Assessment blueprint and recap.** LO1: given a block, a slope and a push, name the state and give the friction force with its direction (one item where the answer is not μN). LO2: find a starting force and a holding force for a new block; one item with a horizontal force. LO3: choose the easiest pull direction from four; give the steepest slope for a given μ. Take-away (draft): "Friction gives only what is needed, up to μN. Find which way the block would slip, then which way friction acts, then how much."

**10. Visualization policy, tests and open items.** `2d-only`: every force lies in one plane and nothing is hidden behind anything; a third dimension would add nothing to an objective. Tests to write with the topic SSOT: the table above and the four cases as fixtures, starter check F01-F0; property tests (the two friction forces of the pair are equal and opposite; the state never reports more than μ_s N while held; contact lost exactly where N crosses zero). Open: FF-3, FF-4, FF-5 (μ values), FF-7 (g), FF-12 (the rule's wording); whether tipping of the block is in the syllabus (FF-1).

---

### 6.2 F02 Power screws and screw jack

**1. Identity and edges.** Proposed prerequisites: M01, F01 (starter). Owns square-thread statics and the collar term (FM1). M01 supplies the screw pair and its lead; F01 supplies the ramp with a horizontal force.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the lead and the lead angle of a thread from its pitch, number of starts and mean diameter |
| LO2 | Calculate the torque to raise and to lower a load on a square thread, with and without collar friction |
| LO3 | Decide whether a screw holds its load, and calculate its efficiency |

**3. Driving question and application.** "You stop turning the handle of a screw jack that is holding up a beam. Why does the load not come back down, and what does that cost you in effort?" Application: the screw jack; the same reasoning covers a vice and a press screw.

**4. Wrong ideas addressed `[Memory]`.** (a) Pitch and lead are the same thing. (b) Lowering a load needs no torque. (c) A screw can be both highly efficient and self-holding. (d) Collar friction is small enough to leave out. (e) A coarser thread is always harder to turn and so always safer.

**5. Science.** One turn of the thread, unwrapped at the mean diameter d_m, is a ramp of height equal to the lead L on a base of π d_m: tan λ = L/(π d_m), with L = pitch × number of starts. The load W is the block; the effort is a horizontal force at the mean radius (F01, horizontal case).

- Raising: M = (W d_m/2) tan(φ + λ). Lowering: M = (W d_m/2) tan(φ − λ). A negative lowering torque means the load runs down by itself and that much torque must hold it back.
- The screw holds its load when φ is greater than λ. At φ = λ it is on the edge, a state of its own. Raising needs λ + φ below 90°.
- The mean diameter of a square thread is the outside diameter less half the pitch `[Memory]`.
- Collar: M_c = μ_c W R_c, added to both. R_c is the collar's friction radius, taken as given here (O-05); F03 shows where it comes from.
- Efficiency of the thread: η = W L/(2π M) = tan λ/tan(λ + φ). It is greatest, (1 − sin φ)/(1 + sin φ), at λ = 45° − φ/2. At the edge of holding (λ = φ) it is (1 − μ²)/2, under 50 %. That is the best a holding thread can reach only while φ is at most 30°; for a larger φ the best holding thread is below one third. Either way a screw that holds is under 50 % efficient.
- Checked three ways `[Derived]`: the force balance on the unwrapped ramp, the tan(φ ± λ) forms, and a work balance over one turn (work in = load raised + friction work along the thread). Largest differences 9.9 × 10⁻¹⁶ and 3.5 × 10⁻¹⁵. Best efficiency by search against the closed form: no difference in the value, 5.3 × 10⁻⁹ in the angle.

**6. Preset and reference numbers.** Screw jack `[New]`: load 8 kN; square thread of 30 mm outside diameter and 6 mm pitch, so the mean diameter is 27 mm; μ = 0.15 (friction angle 8.53°); collar μ_c = 0.12 on a friction radius of 20 mm; handle 400 mm long. One turn unwrapped is a ramp 6 mm high on a base of 84.8 mm.

| Starts | Lead (mm) | Lead angle | Holds its load? | Thread torque to raise (N·m) | Thread torque to lower (N·m) | Thread efficiency | With collar: raise, lower (N·m) | Overall efficiency | Force on the handle: raise, lower (N) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 6 | 4.05° | Yes | 24.10 | 8.47 | 31.7 % | 43.30, 27.67 | 17.6 % | 108.2, 69.2 |
| 2 | 12 | 8.05° | Yes, barely | 32.16 | 0.90 | 47.5 % | 51.36, 20.10 | 29.7 % | 128.4, 50.3 |
| 3 | 18 | 11.98° | No | 40.40 | 6.51 to hold it back | 56.7 % | 59.60, 12.69 | 38.5 % | 149.0, 31.7 |

For μ = 0.15 the best possible thread efficiency is 74.2 %, at a lead angle of 40.7°; at the edge of holding it is 48.9 %. With three starts the thread alone lets the load run down, but the collar's 19.20 N·m is more than the 6.51 N·m needed to hold it back, so this jack as a whole still stays put: 12.69 N·m must be applied to lower it. The lesson states both facts and does not call the three-start jack unsafe or safe (FE3). This assumes that the collar slips with the thread when the screw unwinds, and one μ at rest and turning.

**7. Experiment.** Entry: the single-start jack at rest, load on, no numbers.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Unwrap the thread | "Press Unwrap and watch one turn of the thread." | Action button Unwrap | "One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°." | tan λ = L/(π d_m); pitch and lead |
| 2 | Raise and lower | "Turn the handle to raise the load, then turn it the other way to lower it." | Handle; Play | "Raising needs 24.10 N·m at the thread. Lowering still needs 8.47 N·m, because friction holds the load." | The force arrows on the ramp for both directions; the collar's share; the handle force as a number only, being tens of newtons beside kilonewtons (FA1) |
| 3 | Will it run back? | "Choose one, two or three starts and let go of the handle." | Three choices; action button Let go | "With three starts the slope (12.0°) is steeper than the friction angle (8.5°). The thread no longer holds the load by itself." | Efficiency against lead angle, with the holding edge marked; the collar note above. The screen says only whether the load stays or runs down; the descent is not animated, since the model has no inertia |

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F02-W1 | The preset, single start, thread only | Lead angle 4.05°, friction angle 8.53°; holds. Raise 24.10 N·m, lower 8.47 N·m; thread efficiency 31.7 % |
| F02-W2 | The preset with its collar and handle | Collar torque 19.20 N·m. Raise 43.30 N·m (108.2 N on the handle), lower 27.67 N·m (69.2 N). Overall efficiency 17.6 % |
| F02-P1 | 25 kN; square thread, 50 mm outside diameter, 8 mm pitch, two starts (mean diameter 46 mm, lead 16 mm); μ 0.12; collar μ_c 0.10 on 30 mm; handle 600 mm | Lead angle 6.32°, friction angle 6.84°; holds, barely. Thread: raise 134.4 N·m, lower 5.27 N·m, efficiency 47.4 %. With collar (75.00 N·m): raise 209.4 N·m (349.1 N), lower 80.27 N·m (133.8 N); overall efficiency 30.4 % |
| F02-P2 | 5 kN; mean diameter 40 mm, lead 20 mm; μ 0.10; no collar | Lead angle 9.04°, friction angle 5.71°; does not hold. Raise 26.33 N·m; 5.82 N·m to hold the load back while lowering; efficiency 60.4 % |

**9. Assessment blueprint and recap.** LO1: lead and lead angle of a multi-start thread. LO2: raising and lowering torque with a collar; handle force. LO3: decide holding or not for a new μ and lead; efficiency; explain in one sentence why a holding screw is under 50 % efficient. Take-away (draft): "A thread is a ramp. It holds its load when the ramp is flatter than the friction angle, and it pays for that with efficiency below one half."

**10. Visualization policy, tests and open items.** `2d-only`: the lesson is the unwrapped ramp, which is flat. The thread itself is drawn as a side view with one highlighted turn; a turning 3D screw would show the motion M01 already shows and no force. Tests: the table and the four cases as fixtures, starter check F02-F0; property tests (raise torque exceeds lower torque; efficiency by the work ratio equals tan λ/tan(λ + φ); the holding edge is exactly λ = φ). Open: FD-6 (collar radius as an input); FF-9 (other thread forms); FF-13 (the "under 50 %" statement); FF-3, FF-4, FF-5.

---

### 6.3 F03 Pivot and collar bearings

**1. Identity and edges.** Proposed prerequisite: F01 (starter). Owns the friction torque of a flat ring under uniform pressure and under uniform wear (FM1). F04 proposes to consume its friction radius.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Say what uniform pressure and uniform wear each assume, and sketch how the pressure varies with radius under each |
| LO2 | Calculate the friction torque and the power lost in a flat pivot or collar bearing under each assumption |
| LO3 | Compare the two results for a given bearing and explain why they differ less as the ring gets narrower |

**3. Driving question and application.** "A shaft presses on a ring and turns. Why do two engineers get two friction torques from the same dimensions?" Application: the thrust collar of a vertical or propeller shaft, and the foot of a vertical shaft.

**4. Wrong ideas addressed `[Memory]`.** (a) The friction torque is μ × W × the mean radius, always. (b) The pressure on a rubbing face is the same everywhere. (c) More collars give more friction torque. (d) A larger bearing area means more friction. (e) Uniform wear means uniform pressure.

**5. Science.** Axial load W on a flat ring from r_i to r_o, coefficient μ. A thin ring at radius r of width dr carries the force p × 2πr dr and the friction torque μ p × 2πr² dr.

- Uniform pressure: p = W/(π(r_o² − r_i²)); M = μ W R_f with R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²).
- Uniform wear: p r = W/(2π(r_o − r_i)), so the pressure is greatest at the inner edge; M = μ W R_f with R_f = (r_o + r_i)/2.
- Power lost: P = M ω.
- Several collars on one shaft share the load, so each carries a lower pressure; the total friction torque is unchanged.
- Solid face (r_i = 0): 2r_o/3 against r_o/2, a ratio of 4/3; uniform wear gives a pressure without limit at the centre (FP4).
- Checked two ways `[Derived]`: the closed forms against numerical integration of the pressure itself, which also has to return the load W. Largest differences 5.0 × 10⁻¹⁴ (torque) and 1.2 × 10⁻¹³ (load).
- Not in this plan's cases: conical and truncated conical pivots. The F03 specification includes them, marked removable, because its brief asked for them; scope is FF-1 and the owner of the cone factor is FD-14.

**6. Preset and reference numbers.** Thrust collar `[New]`: W = 12 kN, radii 30 and 60 mm, μ = 0.05, 240 rev/min.

| Case | Assumption | Friction radius (mm) | Torque (N·m) | Power lost (W) | Pressure (MPa) |
|---|---|---|---|---|---|
| Collar 30 to 60 mm | Uniform pressure | 46.67 | 28.00 | 704 | 1.415 everywhere |
| | Uniform wear | 45.00 | 27.00 | 679 | 2.122 at the inner edge, 1.061 at the outer |
| Solid, 0 to 60 mm | Uniform pressure | 40.00 | 24.00 | 603 | 1.061 everywhere |
| | Uniform wear | 30.00 | 18.00 | 452 | Without limit at the centre, 0.531 at the edge |
| Narrow ring, 55 to 60 mm | Uniform pressure | 57.54 | 34.52 | 868 | 6.643 everywhere |
| | Uniform wear | 57.50 | 34.50 | 867 | 6.945 inner, 6.366 outer |

Uniform pressure gives 3.7 % more torque than uniform wear for the collar, 33.3 % more for the solid face and 0.06 % more for the narrow ring.

**7. Experiment.** Entry: the collar seen from below as a ring, with the shaft's turning arrow, no numbers.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | See the pressure | "Switch between new faces and run-in faces." | Two choices: Uniform pressure, Uniform wear | "New faces press evenly. Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge." | The pressure strip with values; p r = constant, so in general r_o/r_i times as hard |
| 2 | Where does the torque come from? | "Slide the thin ring from the inner edge to the outer edge." | A thin ring that the learner moves | "A ring near the outside gives more torque: it has a longer arm, and under uniform pressure more area. All the rings together act at the friction radius." | The ring's share of load and torque per millimetre of radius; the two friction radii, 46.67 and 45.00 mm |
| 3 | Change the hole | "Make the hole larger, then close it." | Inner radius | "As the ring narrows, the two answers meet. With no hole, uniform pressure gives a third more torque than uniform wear." | The table above; the centre pressure note (FP4) |

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F03-W1 | The preset collar | Uniform pressure 28.00 N·m, 704 W. Uniform wear 27.00 N·m, 679 W |
| F03-W2 | Solid flat pivot under a 100 mm shaft: W 20 kN, μ 0.06, 150 rev/min | Uniform pressure: friction radius 33.33 mm, 40.00 N·m, 628 W, 2.546 MPa. Uniform wear: 25.00 mm, 30.00 N·m, 471 W |
| F03-P1 | W 30 kN, radii 40 and 70 mm, μ 0.04, 120 rev/min; the pressure is not to exceed 0.4 MPa (uniform pressure) | One collar has 10 367 mm² and may take 4147 N, so 7.23 collars are needed: use 8, at 0.362 MPa. Torque 67.64 N·m and 850 W (uniform pressure), 66.00 N·m and 829 W (uniform wear), the same for any number of collars |
| F03-P2 | W 9 kN, radii 45 and 75 mm, μ 0.05, 300 rev/min | Uniform pressure: 61.25 mm, 27.56 N·m, 866 W. Uniform wear: 60.00 mm, 27.00 N·m, 848 W. Uniform pressure gives 2.08 % more torque than uniform wear |

**9. Assessment blueprint and recap.** LO1: match two pressure curves to the two names; say which face is new. LO2: torque and power for a new ring under a named assumption. LO3: without calculating, order three rings by how far apart the two answers are. Take-away (draft): "Friction torque is μ times the load times the friction radius. Say which assumption gave the radius."

**10. Visualization policy, tests and open items.** `2d-only`: a ring seen along the shaft axis, with a pressure strip beside it, shows everything the objectives need. Tests: the table and four cases as fixtures, starter check F03-F0; property tests (the pressure integrates to W under both assumptions; uniform pressure never gives less torque than uniform wear; the two meet as r_i approaches r_o). Open: FF-1 (conical pivots, and who owns the cone factor if they are in); FF-6 (which assumption for which device); FF-3, FF-4, FF-5.

---

### 6.4 F04 Friction clutches

**1. Identity and edges.** Proposed prerequisites: F01, F03 (starter). Owns the torque capacity of plate and cone clutches and the slip calculation; consumes F03's friction radius (FM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Count the pairs of rubbing faces in a single-plate or multi-plate clutch and explain why each pair carries the full axial force |
| LO2 | Calculate the torque a plate clutch can carry, and size one for a target torque within a pressure limit |
| LO3 | Calculate the torque of a cone clutch and explain the gain from the cone's half-angle |
| LO4 | Calculate how long a clutch slips, the speed at which the two sides meet, and the energy turned to heat |

**3. Driving question and application.** "The engine is spinning and the car is standing still. How does the clutch join them without a shock, how much torque can it carry, and where does the energy go while it slips?" Application: the single-plate clutch of a car; the multi-plate clutch of a motorcycle.

**4. Wrong ideas addressed `[Memory]`.** (a) In a multi-plate clutch the spring force is shared between the plates. (b) A single plate has one rubbing face. (c) A cone clutch transmits more because it has more area. (d) No energy is lost if the clutch is let in smoothly. (e) Torque capacity depends on speed.

**5. Science.**

- Plate clutch: M = n_p μ W R_f, where n_p is the number of pairs of rubbing faces and R_f is F03's friction radius. A single plate gripped on both sides has n_p = 2. With n₁ discs on one shaft and n₂ on the other, n_p = n₁ + n₂ − 1. The same axial force W passes through every pair.
- Against a demanded torque the clutch is disengaged, engaged without slip, on the point of slipping or slipping (the F04 specification's four names).
- Pressure limit under uniform wear: the greatest pressure is at the inner edge, so W = 2π p_max r_i (r_o − r_i), and M = n_p μ π p_max r_i (r_o² − r_i²). Sizing is worked under uniform wear only; the uniform-pressure form is for faculty (FF-6).
- Cone clutch of half-angle β, engaged: the faces press with a total normal force W/sin β, so M = μ W R_f / sin β, with the cone's end radii in R_f. The face width is (r_o − r_i)/sin β. The force needed to push the cone in, and whether it releases by itself, are not modelled (O-08, FF-14).
- Slip with a constant friction torque M between a rotor of inertia I₁ at ω₁ and one of inertia I₂ at ω₂, with no other torque: they meet at ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂) after t = I₁I₂(ω₁ − ω₂)/((I₁ + I₂)M), and the heat is ½ (I₁I₂/(I₁ + I₂))(ω₁ − ω₂)². If an engine holds the driving side at ω₁ while a load of inertia I₂ starts from rest and nothing else resists it, the heat equals the energy given to the load, ½ I₂ω₁²: half the work put in. The driving side is not slower than the driven side; equal speeds need no slip, and with no friction torque the two never meet.
- Checked `[Derived]`: plate and cone torques against integration over the faces (3.2 × 10⁻¹⁴, 1.2 × 10⁻¹⁴); the sizing radius by bisection against the cube root (no difference); slip time, common speed and heat by time stepping against the closed forms and against the kinetic energy lost (at most 3.7 × 10⁻¹²).

**6. Preset and reference numbers.** Single-plate clutch `[New]`: two pairs of rubbing faces, radii 80 and 120 mm, spring force W = 3.2 kN, μ = 0.30.

| Quantity | Uniform wear | Uniform pressure |
|---|---|---|
| Friction radius (mm) | 100.00 | 101.33 |
| Torque it can carry (N·m) | 192.0 | 194.6 |
| Pressure (MPa) | 0.159 at the inner edge, 0.106 at the outer | 0.127 everywhere |
| Most power it can pass at 2400 rev/min (kW) | 48.25 | 48.90 |

One pair of faces alone would carry 96.00 N·m; doubling the spring force gives 384.0 N·m (both by uniform wear). Slip case `[New]`: a 0.5 kg·m² rotor at 150 rad/s is joined to a 1.5 kg·m² rotor at rest by a friction torque of 120 N·m, which is what the preset faces carry when held engaged by 2000 N instead of 3.2 kN, under uniform wear (a slipping clutch passes what it can carry). They meet at 37.5 rad/s after 0.469 s. The kinetic energy falls from 5625 J to 1406 J; 4219 J, 75.0 % of the starting energy, becomes heat. If an engine holds the first rotor at 150 rad/s instead, the slip lasts 1.875 s, the engine puts in 33 750 J, the second rotor gains 16 875 J and 16 875 J becomes heat.

**7. Experiment.** Entry: a side view of the plate between the flywheel and the pressure plate, springs drawn, nothing turning, no numbers.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Count the rubbing pairs | "Add a plate and count the pairs of faces that rub." | Add plate, Remove plate: one pair at a time, from (1, 1) to (4, 3) discs, as the F04 specification lists | "Each pair of rubbing faces carries the full spring force. Two pairs: 192.0 N·m (uniform wear)." | M = n_p μ W R_f; the force path through the pack |
| 2 | Flat or cone | "Tilt the faces closer to the shaft (make β smaller) and watch the normal force." | Half-angle β, from 90° (flat) down to 10° | "A cone presses its faces together harder than the force along the shaft that holds it engaged. At 12.5° the gain is 4.62." | W/sin β; the comparison in F04-P2; β and the friction angle side by side, with no claim about whether the cone lets go (FF-14) |
| 3 | Let the clutch slip | "Press Play and watch the two speeds meet." | Play; the preset faces held engaged by 2000 N, so they carry 120.0 N·m (uniform wear) | "The speeds meet at 37.5 rad/s after 0.469 s. Three quarters of the starting energy became heat." | The two speed lines; the energy bar; the held-engine case |

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F04-W1 | The preset plate clutch | Uniform wear 192.0 N·m, at most 48.25 kW at 2400 rev/min, greatest pressure 0.159 MPa. Uniform pressure 194.6 N·m |
| F04-W2 | Size a clutch: 120 N·m, two pairs, μ 0.30, pressure limit 0.1 MPa (uniform wear), outer radius 1.5 times the inner | Inner radius 79.9 mm, outer 119.8 mm, axial force 2004 N. Rounded to 80 and 120 mm: 2011 N at the pressure limit, 120.6 N·m |
| F04-W3 | The preset slip case | 37.5 rad/s, 0.469 s, heat 4219 J (75.0 %) |
| F04-P1 | Multi-plate: three discs on one shaft and two on the other; radii 60 and 90 mm; μ 0.10; W 1.5 kN. Then: what axial force gives 60 N·m? | Four pairs. Uniform wear 45.00 N·m (inner-edge pressure 0.133 MPa); uniform pressure 45.60 N·m. For 60 N·m: 2000 N, inner-edge pressure 0.177 MPa |
| F04-P2 | Cone clutch: half-angle 12.5°, mean radius 100 mm, face width 50 mm, μ 0.25, W 600 N | Radii 94.6 and 105.4 mm. Normal force 2772 N. Uniform wear 69.30 N·m; uniform pressure 69.37 N·m. A flat pair with the same W and mean radius (uniform wear): 15.00 N·m. Gain 4.62 |
| F04-P3 | A 0.8 kg·m² rotor at 120 rad/s joined to a 2.4 kg·m² rotor at 30 rad/s, same direction, friction torque 90 N·m | 52.5 rad/s after 0.600 s; kinetic energy 6840 J to 4410 J; heat 2430 J |

**9. Assessment blueprint and recap.** LO1: count pairs in a drawn pack; say what one spring force does to each pair. LO2: capacity of a new clutch; one sizing item. LO3: torque of a new cone; compare with a flat pair. LO4: meeting speed, slip time and heat for new rotors. Take-away (draft): "A clutch carries n_p × μ × W × the friction radius. While it slips, the missing energy is heat."

**10. Visualization policy, tests and open items.** `2d-only`: a section through the axis shows the faces, the force path and the cone angle; the slip is two speed lines against time. Tests: the tables and six cases as fixtures, starter check F04-F0; property tests (torque proportional to n_p and to W; cone torque tends to the flat value as β tends to 90°; heat plus final kinetic energy equals starting kinetic energy). Open: FF-6 (uniform wear as the default for a clutch); FF-14 (cone half-angle against the friction angle, 12.5° against 14.04° in F04-P2); FF-1 (centrifugal clutch); FF-3, FF-4, FF-5.

---

### 6.5 F05 Belt geometry and speed ratio

**1. Identity and edges.** Proposed prerequisite: G01 (starter). Owns the geometry of open and crossed belts and the speed ratio with a stated slip (FM1). F06 proposes to consume its angle of wrap. What it needs from G01 is in section 7.2.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the speed and direction of the driven pulley from the pulley diameters, with and without belt thickness and a stated slip |
| LO2 | Find the angle of wrap on each pulley of an open and of a crossed drive |
| LO3 | Calculate the exact belt length of an open and of a crossed drive, and say how far the short formula is from it |
| LO4 | Find the centre distance for a belt of a given length, and the shortest belt that fits (added by the F05 specification, with its cases there; for the owner) |

**3. Driving question and application.** "Two shafts are 1.2 m apart. How long a belt do you order, how fast does the second shaft turn, and which way?" Application: a motor driving a machine shaft by a flat belt.

**4. Wrong ideas addressed `[Memory]`.** (a) The belt covers half of each pulley. (b) A crossed belt is the same length as an open one. (c) Slip changes the direction or the pulley sizes instead of the speed. (d) The larger pulley turns faster. (e) The short length formula is the exact one.

**5. Science.** Pulley radii r (small) and R (large), centre distance C, belt-line angle γ (FL1).

- Open drive: sin γ = (R − r)/C. Wrap on the small pulley π − 2γ, on the large pulley π + 2γ. Length L = 2C cos γ + π(R + r) + 2γ(R − r). Both pulleys turn the same way.
- Crossed drive: sin γ = (R + r)/C. Wrap on both pulleys π + 2γ. Length L = 2C cos γ + (π + 2γ)(R + r). The pulleys turn opposite ways.
- Short formula: L ≈ 2C + π(R + r) + (R ∓ r)²/C, minus for open and plus for crossed. Approximate (FE2).
- Speed: n₂/n₁ = d₁/d₂ for a thin belt with no slip; (d₁ + t)/(d₂ + t) for a belt of thickness t; multiplied by (1 − s) for a total slip s.
- The length is on the pulley radii (a thin belt). The centre line of a belt of thickness t is longer by π t on an open drive: 15.7 mm for the 5 mm preset belt, far more than the short formula's error. Which length the notes use is FF-4.
- The pulleys of one drive lie in one plane, so the model needs C greater than R + r for either drive (O-11).
- Checked two ways `[Derived]`: the closed forms against a construction with coordinates (find the tangent line by bisection, then add two straight spans and two arcs). Largest differences 2.0 × 10⁻¹⁶ (length) and 2.2 × 10⁻¹⁶ (wrap).
- Out of scope: stepped (cone) pulleys, quarter-turn drives, idler pulleys, a separate slip at each pulley, creep (FF-1).

**6. Preset and reference numbers.** Pulleys of 200 and 500 mm diameter, centres 1.2 m, driver (the small pulley) at 900 rev/min `[New]`.

| Quantity | Open | Crossed |
|---|---|---|
| Belt-line angle γ | 7.18° | 16.96° |
| Wrap on the small pulley | 165.6° | 213.9° |
| Wrap on the large pulley | 194.4° | 213.9° |
| Each straight span (m) | 1.191 | 1.148 |
| Exact belt length (m) | 3.518 | 3.602 |
| Short formula falls short by | 0.02 mm | 0.74 mm |
| Direction of the driven pulley | Same as the driver | Opposite |

The crossed belt is 84.1 mm longer than the open one and wraps the small pulley 48.3° more. Driven speed: 360.0 rev/min for a thin belt with no slip; 365.3 with a 5 mm thick belt; 349.2 with 3 % slip; 354.4 with both. Rim speed of the driver 9.42 m/s (the belt speed if the belt were thin).

Moving the shafts closer (open drive): at centres of 600 mm the small pulley's wrap is 151.0° and the belt 2.337 m; at 400 mm, 136.0° and 1.956 m (short formula 0.69 mm short); at 360 mm, 130.8° and 1.883 m. A crossed belt at 400 mm wraps 302.1°, is 2.233 m long, and the short formula is 26.9 mm short. Below 350 mm the pulleys would touch and the model gives no belt.

**7. Experiment.** Entry: the open drive at rest, both pulleys and the belt drawn, no numbers.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Open or crossed | "Switch the belt between open and crossed, then press Play." | Two choices; Play | "Open: both pulleys turn the same way, and the small one is wrapped 165.6°. Crossed: they turn opposite ways, and both are wrapped 213.9°." | The angle γ and the two wrap formulas; speeds |
| 2 | Measure the belt | "Press Unroll and read the belt against the ruler." | Action button Unroll: the two spans and two arcs are laid out in a line | "Two straight parts of 1.191 m and two curved parts make 3.518 m of belt." | The exact formula term by term; the short formula and its error |
| 3 | Move the shafts closer | "Slide the large pulley toward the small one." | Centre distance | "The closer the shafts, the less the belt wraps the small pulley. At 400 mm it wraps only 136.0°." | The table of centre distances; the touching limit |

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F05-W1 | The preset, open | γ 7.18°; wraps 165.6° and 194.4°; length 3.518 m; 360.0 rev/min, same direction; 354.4 rev/min with a 5 mm belt and 3 % slip |
| F05-W2 | The preset, crossed | γ 16.96°; wrap 213.9° on both; length 3.602 m, 84.1 mm more than open; opposite direction |
| F05-P1 | Open; pulleys 150 and 450 mm; centres 900 mm; driver at 1440 rev/min; belt 6 mm thick; 2 % slip | γ 9.59°; wraps 160.8° and 199.2°; length 2.768 m. Speed 480.0 rev/min thin and no slip; 492.6 with thickness; 470.4 with slip; 482.8 with both. Rim speed of the driver 11.31 m/s; the middle line of the 6 mm belt moves at 11.76 m/s |
| F05-P2 | Crossed; pulleys 300 and 600 mm; centres 1.5 m; driver at 240 rev/min; belt 8 mm thick; 4 % slip. Compare with an open belt on the same pulleys | γ 17.46°; wrap 214.9°; length 4.550 m; opposite direction. Open: wraps 168.5° and 191.5°, 4.429 m. Speed 120.0 rev/min ideal; 121.6 with thickness; 115.2 with slip; 116.7 with both |

**9. Assessment blueprint and recap.** LO1: driven speed and direction for a new drive, one item with thickness and slip. LO2: wrap on the small pulley, open and crossed. LO3: exact length; one item asks whether the short formula is good enough at a short centre distance. Take-away (draft): "Two tangent lines fix the belt: its length, its wrap and its direction. The small pulley of an open drive has the least wrap."

**10. Visualization policy, tests and open items.** `2d-only`: a belt drive in one plane, seen along the shafts, is the whole geometry. Tests: the tables and four cases as fixtures, starter check F05-F0; property tests (equal pulleys give wrap π on both; the two open wraps add to 2π; the crossed belt is never shorter than the open one; the construction closes). Open: FD-7 and section 7.2 (the G01 edge); FF-1 (stepped pulleys); FF-3, FF-4.

---

### 6.6 F06 Belt tension and power

**1. Identity and edges.** Proposed prerequisites: F01, F05 (starter). Owns the limiting tension ratio, centrifugal and initial tension, and belt power; consumes F05's angle of wrap (FM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Explain why the tension ratio grows with the angle of wrap, and use (T_1 − T_c)/(T_2 − T_c) = e^(μθ) only at the point of slipping or while the belt slips steadily |
| LO2 | Calculate the power a belt can carry from its tension limit, speed, wrap and mass per metre |
| LO3 | Use the initial tension to decide whether a belt slips at a given load, and find the belt speed that gives the most power. The F06 specification adds the range of initial tension in which a load is carried within the limit, from the catalogue task (for the owner) |
| LO4 | Compare a V-belt with a flat belt using the effective coefficient μ/sin β |

**3. Driving question and application.** "The motor is strong enough and the belt is whole, yet it squeals and the machine slows. How much power can this belt carry before it slips, and what changes that limit?" Application: the flat-belt drive of F05; the V-belt of a machine tool.

**4. Wrong ideas addressed `[Memory]`.** (a) The tight side is always e^(μθ) times the slack side. (b) A faster belt always carries more power. (c) Tightening a belt raises its power without limit. (d) The larger pulley decides when the belt slips. (e) Centrifugal tension pulls the belt off the pulley but does not load the belt.

**5. Science.**

- A short piece of belt on the rim, subtending dθ, is pressed on the rim by its two end tensions and pulled along by their difference. With friction at its limit this gives d(T − T_c)/(T − T_c) = μ dθ, so (T_1 − T_c)/(T_2 − T_c) = e^(μθ) at the point of slipping (FB2). T_c = m v² (FB3).
- Rim pull T_1 − T_2; power P = (T_1 − T_2) v.
- With the tight side at its limit T_max: P = (T_max − m v²)(1 − e^(−μθ)) v. It is greatest at v = √(T_max/(3m)), where T_c = T_max/3, and it is zero at v = √(T_max/m).
- Initial tension: T_0 = (T_1 + T_2)/2, with the whole tensions (approximate, FE2; the other reading is in the FE2 row). For a given T_0 the belt slips when the rim pull reaches 2(T_0 − T_c)(e^(μθ) − 1)/(e^(μθ) + 1).
- V-belt of groove angle 2β: μ is replaced by μ/sin β (FB5).
- Checked two ways `[Derived]`: e^(μθ) against a force balance on 200 000 short belt elements (7.2 × 10⁻¹¹, the size expected of the element length); best speed by search against the closed form (6.7 × 10⁻⁹ in speed, 3.6 × 10⁻¹⁶ in power); slip power for a given T_0 by a 2 × 2 solve against the closed form (2.5 × 10⁻¹⁶).

**6. Preset and reference numbers.** The open drive of F05, loaded `[New]`: flat belt, μ = 0.30, wrap on the small pulley 165.6° (2.891 rad), mass 0.35 kg/m, tension limit 900 N, belt speed 9.42 m/s.

| Quantity | Value |
|---|---|
| Greatest tension ratio (gripping tensions) | 2.380 |
| Centrifugal tension | 31.1 N |
| Tight side at its limit; slack side | 900.0 N; 396.1 N |
| Rim pull; power the belt can carry | 503.9 N; 4.75 kW |
| Initial tension that goes with it | 648.1 N |
| Same case with the belt's mass ignored | 4.92 kW, 3.6 % too high |
| Speed for the most power; that power | 29.28 m/s; 10.19 kW |
| Speed at which the belt can carry nothing | 50.71 m/s |
| Power the belt can carry at 5, 20 and 40 m/s | 2.58, 8.81 and 7.89 kW |
| At 3 kW with the initial tension kept at 648.1 N | Tight 807.2 N, slack 488.9 N, ratio 1.695: below the limit, no slip |
| Initial tension lowered to 500 N; to 400 N | The belt slips at 3.61 kW; at 2.84 kW |
| V-belt, groove angle 40°, otherwise the same | Effective coefficient 0.877, ratio 12.626, slack side 99.9 N, 7.54 kW |

The whole tensions at the limit, 900.0 N and 396.1 N, stand in the ratio 2.272; the 2.380 is the ratio of the gripping tensions. The belt speed is F05's thin-belt one; taken on the centre line of the 5 mm belt it would be a little higher, and so would the centrifugal tension and the power (FF-4).

The powers at other speeds, the most power included, are with the tight side kept at 900 N at every speed, which means setting the initial tension again: 648.1 N at 9.42 m/s and 726.0 N at 29.28 m/s.

This answers the driving question: a 3 kW load runs without slip on the belt at 648.1 N of initial tension, and slips on the same belt slackened to 400 N.

**7. Experiment.** Entry: the small pulley with the belt wrapped on it, tight and slack spans labelled, no numbers. Justified value on entry (FA4): none.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Follow the tension round the pulley | "Move the marker along the belt from the slack side to the tight side." | A marker on the wrapped belt | "Each bit of wrap multiplies the grip. Over 165.6° the gripping tension can grow 2.38 times, and no more." | The short belt piece and its three forces; e^(μθ); V-belt on request |
| 2 | Load the belt | "Raise the load until the belt slips. Then slacken the belt and try again." | Load; initial tension (two settings: 648 N and 400 N) | "At 648.1 N of initial tension the belt slips at 4.75 kW. Slackened to 400 N it slips at 2.84 kW." | Tight and slack tensions as the load rises; the ratio against its limit |
| 3 | Run it faster | "Raise the belt speed and find where the belt carries the most power." | Belt speed; a hold mark keeps the greatest power found | "With its tight side kept at 900 N, the belt carries most, 10.19 kW, at 29.28 m/s. Faster than that, its own mass uses up the tension." | Power against speed; T_c = T_max/3 at the peak; zero at 50.7 m/s |

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F06-W1 | The preset | Ratio 2.380; T_c 31.1 N; slack side 396.1 N; 4.75 kW; initial tension 648.1 N |
| F06-W2 | The preset: best speed, and the V-belt | 29.28 m/s and 10.19 kW. V-belt: effective coefficient 0.877, ratio 12.626, 7.54 kW at 9.42 m/s |
| F06-P1 | A flat belt must carry 7.5 kW at 15 m/s; μ 0.25; wrap 160°; 0.5 kg/m. Find the least tensions | Ratio 2.010; T_c 112.5 N; rim pull 500.0 N; slack side 607.6 N; tight side 1108 N; initial tension 857.6 N |
| F06-P2 | V-belt: groove angle 38°, μ 0.28, wrap 150°, 0.40 kg/m, 20 m/s, tension limit 1.2 kN. How many belts for 40 kW? Then: best speed for one belt | Effective coefficient 0.860; ratio 9.503; T_c 160.0 N; slack side 269.4 N; 18.61 kW per belt; 2.15, so 3 belts. Most power per belt 22.64 kW at 31.62 m/s |

**9. Assessment blueprint and recap.** LO1: say whether a given pair of tensions is at the limit, below it, or impossible, with numbers chosen so that comparing the whole tensions gives the wrong verdict. LO2: power from a tension limit, with centrifugal tension. LO3: slip or no slip at a given load and initial tension; best speed. LO4: ratio for a V-belt against a flat belt on the same wrap. Take-away (draft): "Wrap multiplies grip: the ratio of the gripping tensions can reach the limiting ratio e^(μθ) and no further. That limit, not the motor, decides what the belt can carry."

**10. Visualization policy, tests and open items.** `2d-only`: one pulley in its plane, with the belt's thickness showing tension, and one plot of power against speed. Tests: the table and four cases as fixtures, starter check F06-F0; property tests (the ratio is 1 at zero wrap and rises with wrap; power is zero at v = 0 and at √(T_max/m); a tension pair below the limit is never reported as slipping). Open: FF-2 (the T_1, T_2 convention of FB3); FF-11 (initial tension); FF-1 (rope drives, creep); FF-3, FF-4, FF-5.

---

### 6.7 F07 Brakes and dynamometers

**1. Identity and edges.** Proposed prerequisites: F01, F03 (starter). Owns the balance of the chosen block and band brakes and the power measurement (FM1). It also uses the limiting tension ratio, which F06 owns and which the starter does not list (O-03); the F03 edge has no use in the scope below (O-04). Both are FD-5. Catalogue flag E/R3: enrichment.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | For a single block brake, state which way friction acts on the block and on the drum for each direction of rotation, and calculate the braking torque |
| LO2 | Say when friction helps the lever, and find the condition at which the brake grips by itself |
| LO3 | For a simple band brake, find the tight side from the direction of rotation and calculate the braking torque and the pull on the lever |
| LO4 | Calculate the power absorbed by a rope brake from its two readings |

**3. Driving question and application.** "The same band brake stops the drum easily when it turns one way and needs more than two and a half times the pull when it turns the other way. Why does the direction of rotation matter?" Activity 2 answers it; activity 1, the block brake, whose two torques differ only 1.124 times, is the way in. Application: a hoist or winch brake; measuring an engine's power on a test bed.

**4. Wrong ideas addressed `[Memory]`.** (a) A brake works equally well in both directions. (b) Friction on the block acts against the drum's rotation (that is the friction on the drum). (c) A brake that helps itself is always better. (d) The tight side of a band is the side fixed to the lever. (e) A dynamometer measures power directly.

**5. Science.**

- Block brake, frame `[New]`: lever along +x from its pivot at the origin; pull F downward at x = a; the block is under the lever at x = b and rubs on the top of the drum; the rubbing face is a distance c below the pivot (c is negative when the face is above the pivot, which swaps the helping direction); drum radius r. One normal force N at one point (short shoe, approximate, FE2).
- Directions (FR1): with the drum turning counter-clockwise its top surface moves toward the pivot, so friction on the block acts toward the pivot and friction on the drum acts away from it, against the rotation. With the drum clockwise both reverse.
- Moments about the pivot: F a = N (b − μc) for the counter-clockwise drum, where friction helps the pull; F a = N (b + μc) for the clockwise drum. Braking torque M = μ N r. With c = 0 the direction makes no difference.
- The brake grips by itself when b is not greater than μc on the helping side (FM3).
- Simple band brake: one end of the band on the pivot pin, the other on the lever at distance b; pull F at a; wrap θ. At the point of slipping T_1/T_2 = e^(μθ). The tight end is the end where the drum's surface runs in under the band (FR6). M = (T_1 − T_2) r. If the slack end is on the lever, F a = T_2 b; if the tight end is, F a = T_1 b.
- Rope brake: dead weight W on one end of the rope, spring balance reading S on the other, drum diameter D, rope diameter d, speed n. M = (W − S)(D + d)/2, P = M ω. This takes the rope's tension to act on its centre line.
- The power turned to heat is M ω; the F07 specification takes 300 rev/min `[New]` for the block and band presets to show it, with no temperature (FE3). The pin force at the lever's pivot is shown in More.
- Checked `[Derived]`: block brake by vector moments of the three forces on the lever against the lever formula (no difference; the two are the same algebra, so this checks the directions and signs, not the arithmetic); band ratio and torque by summing the friction on 200 000 band elements (5.4 × 10⁻¹¹, 1.4 × 10⁻¹¹); rope-brake power as work per turn times turns per second against torque times angular speed (no difference).
- Out of scope: differential band brake, band-and-block brake, internal shoes, long pivoted shoes, heat (FF-10).

**6. Preset and reference numbers.** Block brake `[New]`: F = 180 N, a = 600 mm, b = 240 mm, c = 40 mm, drum radius 160 mm, μ = 0.35. Band brake `[New]`: F = 120 N, a = 500 mm, b = 100 mm, drum radius 200 mm, wrap 225°, μ = 0.25.

| Case | Result |
|---|---|
| Block brake, drum counter-clockwise (friction helps) | N = 477.9 N, braking torque 26.76 N·m |
| Block brake, drum clockwise | N = 425.2 N, braking torque 23.81 N·m |
| Ratio of the two | 1.124 |
| Rubbing face level with the pivot (c = 0) | N = 450.0 N, 25.20 N·m both ways |
| c raised to 200, 400, 600 mm, counter-clockwise | 35.58, 60.48, 201.6 N·m |
| The brake grips by itself at | c = 685.7 mm |
| Band brake, greatest tension ratio | 2.669 |
| Band brake, slack end on the lever | Tight 1601 N, slack 600.0 N, braking torque 200.3 N·m |
| Band brake, drum reversed (tight end on the lever) | Tight 600.0 N, slack 224.8 N, braking torque 75.04 N·m |
| Pull for 150 N·m, each way | 89.9 N; 239.9 N |

**7. Experiment.** Entry: the block brake at rest with the drum's turning arrow, the lever and the block drawn, no numbers.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Which way does friction push the lever? | "Reverse the drum and watch the friction arrow on the block." | Action button Reverse the drum; face-height steps in More, one past the self-grip limit | "With the top of the drum moving toward the pivot, the drum drags the block that way and presses it on harder: 26.76 N·m. Moving away from the pivot, it eases it off a little: 23.81 N·m." | The lever with its three forces; moments about the pivot; the height c and the self-grip limit |
| 2 | Wrap a band | "Reverse the drum and see which end of the band goes tight." | Action button Reverse the drum | "The band is tight where the drum runs in under it. With the slack end on the lever the brake gives 200.3 N·m; reversed, only 75.04 N·m." | The band tensions round the wrap (the wrap view of F06); the lever balance |
| 3 | Measure the power | "Hang the weight, read the spring balance, and work out the power." | Weight on the rope; the spring reading follows from the belt relation with the preset readings' μθ | "The rope takes 365.0 N more on the weight side. At 250 rev/min the drum gives up 5.83 kW to the rope, all of it as heat." | M = (W − S)(D + d)/2; the effect of leaving out the rope's thickness |

No activity has Play: the model is a static balance with no time, and the drum's turning is a curved arrow. "Eases it off a little" holds at the preset face height.

Justified value on entry for activity 3 (FA4): the two readings, 400 N and 35 N, because the task is to compute from them.

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F07-W1 | The preset block brake, both directions | 26.76 N·m (N = 477.9 N) and 23.81 N·m (N = 425.2 N); grips by itself only at c = 685.7 mm |
| F07-W2 | The preset band brake, both directions | Ratio 2.669; 200.3 N·m and 75.04 N·m |
| F07-W3 | Rope brake: dead weight 400 N, spring balance 35 N, drum 1.2 m, rope 20 mm, 250 rev/min. The rope makes one and a half turns and slips on the turning drum: what is μ? | Torque 222.65 N·m; 5.83 kW (5.73 kW if the rope's thickness is left out); μ = 0.258 |
| F07-P1 | Block brake: braking torque 60 N·m wanted; drum radius 150 mm; μ 0.30; a 750, b 300, c 50 mm | N = 1333 N. Pull 506.7 N with the drum counter-clockwise, 560.0 N clockwise |
| F07-P2 | Band brake: 400 N·m wanted; drum radius 250 mm; wrap 270°; μ 0.30; lever 800 mm; band end at 120 mm | Ratio 4.111; T_1 − T_2 = 1600 N; tight 2114 N, slack 514.3 N. Pull 77.1 N with the slack end on the lever, 317.1 N with the tight end |
| F07-P3 | Rope brake: dead weight 650 N, spring balance 48 N, drum 1.5 m, rope 25 mm, 180 rev/min | Torque 459.0 N·m; 8.65 kW (8.51 kW without the rope's thickness) |

**9. Assessment blueprint and recap.** LO1: draw or choose the friction arrow on the block and on the drum for a stated rotation; braking torque. LO2: say for a drawn brake whether friction helps the lever; find c at which it grips by itself. LO3: name the tight end for a stated rotation; torque and pull. LO4: power from two readings. Take-away (draft): "Find which way the drum's surface moves. Friction drags the block or the band that way. Whether that helps the lever or fights it decides how hard you must pull."

**10. Visualization policy, tests and open items.** `2d-only`: lever, block, drum and band all lie in one plane. Tests: the table and six cases as fixtures, starter check F07-F0; property tests (the two block-brake torques are equal when c = 0; reversing the drum swaps the band's tight and slack ends; going from the sense that leaves the lever end slack to the one that makes it tight divides the torque by e^(μθ), and going back multiplies it by the same; the friction on the drum always opposes its rotation). Open: FD-5 (edges); FF-10 (short shoe limit, other brake types); FF-1 and FF-16 (which dynamometers are in the syllabus); FF-3, FF-4, FF-5.

---

### 6.8 F08 Chain drives

**1. Identity and edges.** Proposed prerequisite: G01 (starter). Owns sprocket geometry and the chain-speed ripple on the driving sprocket (FM1). What it needs from G01 is in section 7.2. Catalogue flag E/R3: enrichment.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the pitch-circle diameter of a sprocket from the chain pitch and the number of teeth, and the speed ratio of a chain drive from the tooth numbers |
| LO2 | Explain why the chain's speed ripples even though the sprocket turns steadily, and calculate the greatest, least and mean chain speed |
| LO3 | Compare the ripple for different numbers of teeth, and estimate a chain's length in whole pitches |

**3. Driving question and application.** "A chain cannot slip, so is the speed it delivers perfectly steady? Why do sprockets with few teeth run rough?" Application: the chain of a bicycle or motorcycle; a conveyor drive.

**4. Wrong ideas addressed `[Memory]`.** (a) No slip means perfectly steady speed. (b) The speed ratio is the ratio of pitch-circle diameters. (c) The pitch is measured along the arc. (d) A chain may have any length. (e) A sprocket's size alone, not its tooth number, sets how smoothly it runs.

**5. Science.**

- The pin centres of the links lie on a regular polygon of z sides, each side one pitch p long. Pitch-circle radius R = p/(2 sin(π/z)); diameter 2R.
- Speed ratio n₂/n₁ = z₁/z₂, exactly, on average over a tooth. Both sprockets turn the same way. The pitch diameters are not in that same ratio (O-10).
- Driving sprocket at steady ω. The straight strand is carried by one pin at a time. That pin moves on the pitch circle, so the strand's speed is ω R cos ψ, where ψ runs from −π/z to +π/z as each tooth takes over. Greatest speed ω R; least ω R cos(π/z); mean z p n/60 (n in rev/min). The ripple, as a share of the greatest speed, is 1 − cos(π/z). The strand also rises and falls by R(1 − cos(π/z)).
- Chain length in pitches, short formula (approximate, FE2): K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² p/C, rounded up to an even whole number; the centre distance is then adjusted to suit.
- Checked two ways `[Derived]`: pitch radius by bisection on the straight distance between two neighbouring pins against the closed form (2.2 × 10⁻¹⁶); greatest and least chain speed by finite differences of the carrying pin's position (6.7 × 10⁻¹¹); mean speed as distance per tooth over time per tooth (2.8 × 10⁻¹⁶); centre distance for a whole number of links by bisection against the quadratic formula (2.2 × 10⁻¹⁶).
- Out of scope: the ripple of the driven sprocket's own speed, which depends on the span length and on how the two sprockets are phased (the starter's "actual engagement/phase assumptions"); chain types, loads and wear (FF-8).
- Fewer than 7 teeth is not modelled; the ripple is already 9.90 % at 7 (the F08 specification's limit).

**6. Preset and reference numbers.** Chain of 15.875 mm pitch, 17 teeth driving 38, driver at 300 rev/min, centres about 500 mm `[New]`.

| Quantity | Value |
|---|---|
| Pitch-circle diameters | 86.4 mm and 192.2 mm |
| Driven speed | 134.2 rev/min, same direction |
| Ratio of teeth; ratio of pitch diameters | 2.235; 2.225 |
| Chain speed: greatest, least, mean | 1.357, 1.334, 1.349 m/s |
| Ripple | 1.70 % of the greatest speed |
| Rise and fall of the strand | 0.74 mm |
| Length for centres of 500 mm, short formula | 90.85 pitches, so 92 links (1.4605 m of chain) |
| Centre distance that suits 92 links | 509.2 mm by the short formula; 508.7 mm with the chain treated as a belt on the pitch circles |

The 508.7 mm and the 90.92 pitches use F05's open-belt geometry; the F08 specification proposes a display-only edge from F05 for them (FD-16). They compare two models and are not the short formula's error.

Ripple against the number of teeth on the driver:

| Teeth | 7 | 9 | 11 | 13 | 15 | 17 | 19 | 21 | 23 | 25 | 30 | 40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ripple (%) | 9.90 | 6.03 | 4.05 | 2.91 | 2.19 | 1.70 | 1.36 | 1.12 | 0.93 | 0.79 | 0.55 | 0.31 |

The ripple is 1.02 % with 22 teeth and first falls below 1 % with 23.

**7. Experiment.** Entry: the 17-tooth sprocket with a few links of chain leaving it along a straight strand, at rest, no numbers.

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | A chain on a polygon | "Turn the sprocket slowly and watch the straight part of the chain." | Sprocket; Play | "The chain rides on the corners of a polygon. Its straight part rises and falls 0.74 mm and its speed changes between 1.334 and 1.357 m/s, 85 times a second." | ω R cos ψ; the speed against sprocket angle. A magnified height gauge and a speed axis from 90 % to 100 %, both labelled, since neither change can be seen at true scale |
| 2 | Fewer teeth, rougher drive | "Choose 9, 17 or 25 teeth and compare." | Three choices; Play | "With 9 teeth the speed ripples by 6.03 %. With 17 it is 1.70 %, and with 25 it is 0.79 %." | The table of ripple against teeth; 1 − cos(π/z). The plot shows speed as a share of its greatest value, because the mean speed changes with the teeth; mean speeds are listed beside it |
| 3 | Count teeth, not diameters | "Count the teeth on both sprockets and find the driven speed." | Tap a sprocket to count its teeth | "17 teeth drive 38, so the driven sprocket makes 134.2 rev/min, turning the same way." | The pitch diameters, 86.4 and 192.2 mm, and why their ratio is not the speed ratio; chain length in links for a chosen centre distance. The picture stays still, since the driven sprocket's own ripple is not modelled |

**8. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| F08-W1 | The preset | Diameters 86.4 and 192.2 mm; 134.2 rev/min; chain speed 1.357, 1.334, 1.349 m/s; ripple 1.70 % |
| F08-W2 | The preset: chain length for centres of about 500 mm | 90.85 pitches by the short formula; use 92 links; centres 509.2 mm |
| F08-P1 | Pitch 19.05 mm; 21 teeth driving 57; driver at 480 rev/min; centres about 760 mm | Diameters 127.8 and 345.8 mm; 176.8 rev/min; chain speed 3.212, 3.176, 3.200 m/s; ripple 1.12 %. Length 119.61 pitches, so 120 links (2.286 m); centres 763.7 mm |
| F08-P2 | Pitch 12.7 mm at 600 rev/min, ratio 3: compare 11 teeth driving 33 with 25 driving 75 | 11 teeth: diameter 45.1 mm, speeds 1.416, 1.359, 1.397 m/s, ripple 4.05 %, rise and fall 0.91 mm. 25 teeth: 101.3 mm, 3.183, 3.158, 3.175 m/s, 0.79 %, 0.40 mm. Both give 200.0 rev/min |

**9. Assessment blueprint and recap.** LO1: pitch diameter and driven speed for new tooth numbers; one item offers the diameter ratio as a wrong answer. LO2: greatest and least chain speed; explain the ripple in one sentence. LO3: choose the least tooth number for a ripple below a stated figure; chain length in links. The F08 specification adds the worked and practice cases for the first of these and for wrong idea (e). Take-away (draft): "A chain cannot slip, but it rides on a polygon. Count teeth for the ratio, and use more teeth for a smoother drive."

**10. Visualization policy, tests and open items.** `2d-only`: a sprocket and chain in their plane. Tests: the tables and four cases as fixtures, starter check F08-F0 with the corrected radius (O-01); property tests (the mean of ω R cos ψ over one tooth equals z p n/60; the ripple falls as z rises; the pitch radius tends to z p/(2π) for large z). Open: FD-7 and section 7.2 (the G01 edge); FF-8 (driven-side ripple, chain length model); FF-1; FF-3, FF-4.

---

## 7. Chapter level

**7.1 No chapter page and no Plant visit in this draft.** A chapter page and a plant map exist for Chapter 1 and are planned for Chapter 2 `[Repo]`. Neither is proposed here (FN2, FN3). If the owner wants a Plant visit for this family (FD-3), three things would have to be settled first, and none is settled by this plan:

1. Chapter 1 rule PV14 says a station makes no claim about loads, and Chapter 2 rule KS4 bars force wording. A friction station is about loads, so the rule would need an exception written for this family.
2. A station that shows a force must show where the figure comes from. The only honest source is the topic model, so the station would be a second view of the Experiment, not a new claim.
3. Candidate scenes, named only so that the question can be judged `[New]`: a crate on a loading ramp (F01), a screw jack under a beam (F02), a belt drive on a workshop machine (F05, F06), a band brake on a hoist drum (F07), a chain drive on a conveyor (F08). No scene is designed here.

**7.2 What this chapter needs from G01 (open cross-chapter item).** The F05 and F08 starters each propose G01 as their one prerequisite. G01 has since been written and built by another session: a draft specification (revision 0.2) and a model in `topics/G01-gear-terminology-ratio/model.ts`. It is not reviewed. This plan uses only its sign rule and pitch circle, which are as its starter stated `[Repo]`: "Own basic spur ratio and pitch geometry. Candidate core: d=mz, rb=r cosφ; external ratio −z1/z2, internal positive", with M01 as its prerequisite.

| # | What F05 or F08 would lean on | Stated in the G01 starter? | What this plan does |
|---|---|---|---|
| G-1 | The idea of a speed ratio between two shafts, with a sign for the sense of rotation | Yes: external mesh negative, internal positive | F05: an open belt turns both pulleys the same way (ratio positive, as an internal mesh); a crossed belt reverses (negative, as an external mesh). F08: a chain turns both sprockets the same way. The sign rule is restated in one sentence in each topic, so neither topic fails if G01 words it differently |
| G-2 | A pitch circle, and a ratio set by counting teeth | Yes: d = m z | F08 builds its own pitch circle from the chain pitch, d = p / sin(π/z). It does not use the module |
| G-3 | Converting rev/min to rad/s | Not stated | Restated where first used (display units, FS1). Nothing is needed from G01 |
| G-4 | Circular pitch (the arc between teeth) | Not in the starter; the draft specification defines it, p = π m, an arc | F08's pitch p is a straight chord, and F08 says so beside G01's meaning |
| G-5 | A symbol for the pressure angle | The starter uses φ | This chapter uses φ for the friction angle (FL1). The two never meet in one topic of this family, but a learner goes from G01 to F05. Faculty item FF-2 |
| G-6 | A model API from G01 | Not in the starter; a model now exists (`solvePair` and others) | None is imported. The edge is a learning prerequisite only (FD-7) |
| G-7 | Names and frame | G01 writes ω₂/ω₁ as the signed "velocity ratio", r for a pitch radius, a for the centre distance, and the frame `G-xy-ccw-v1` | This family says "speed ratio", uses R and C, and calls the same frame `F-xy-ccw-v1`. One frame ID is for the master owner; letters are FF-2 |
| G-8 | Pitch-line speed and gear ratio | G01's ω r is one steady speed; its gear ratio is the larger tooth count over the smaller | For a chain ω R is only the greatest speed, and F08's ratio of teeth is not called a gear ratio |

Asked of G01's owner: name F05 and F08 as learning dependents when FD-7 is decided, and agree one frame ID with this family. Nothing in this plan waits on the answer.

**7.3 Downstream.** The D11 starter proposes M01 and F01 as its prerequisites `[Repo]`. The D11 draft takes only rule FR1 from F01, in words, with the friction force at its sleeve a given input; it calls no F01 function. D11 is outside this plan.

**7.4 One set of cases across the family.** The presets are chosen so that a device met once returns `[New]`:

| Thread | Where it starts | Where it returns |
|---|---|---|
| The ramp and the friction angle | F01 preset | F02: one turn of the thread unwrapped is a ramp of slope λ, and the F01 result with a horizontal effort gives the thread torque |
| The friction radius | F03 preset | F02 takes it as a given for the collar (O-05); F04 uses it for the plate and the cone |
| The open belt drive, 200 and 500 mm pulleys at 1200 mm centres | F05 preset | F06 loads the same drive: the wrap of 165.64° on the small pulley and the thin-belt speed of 9.425 m/s come from F05 |
| The belt element on a rim | F06 | F07: the band of a band brake is the same element with the rim turning under it |
| A ratio from counting | G01 (draft) | F08 |

---

## 8. Build sequence (documents only)

The owner chose "Documents only" on 22 December 2026. This section therefore orders document work and nothing else. No effort is estimated in time; none can be supported. Nothing here starts without the owner's word, and each item stops for review.

**8.1 Items.**

| ID | Item | Waits on | What it contains | How it is checked |
|---|---|---|---|---|
| FW-0 | This plan and the reference run | Nothing | The three files of this directory | Reference script run, exit 0; numbers of the plan compared with the output (appendix B). **Done in this draft; awaits owner and faculty review** |
| FW-1 | Chapter SSOT, draft 0.1 | FD-1 to FD-7 | The rules of section 4 as the owner decides them, in the form of the Chapter 2 SSOT. **Not written in this draft** | Document review. Stays a draft until the owner approves it |
| FW-2 | F01 topic SSOT (Phase A of `docs/PARALLEL_AUTHORING.md`) | FW-1; FF-1 for scope | The starter rewritten to `topics/TOPIC_TEMPLATE.md`: objectives, six-section content, signed SI derivations, inputs and outputs, valid domains and statuses (FM3), the Experiment tables, the worked and practice cases of 6.1, two unseen assessment items per objective with solutions, fixtures | See 8.2 |
| FW-3 | F05 topic SSOT | FW-1; FD-7 | As FW-2, from 6.5 | See 8.2 |
| FW-4 | F02 topic SSOT | FW-2; FD-6 | As FW-2, from 6.2 | See 8.2 |
| FW-5 | F03 topic SSOT | FW-2 | As FW-2, from 6.3 | See 8.2 |
| FW-6 | F06 topic SSOT | FW-2, FW-3 | As FW-2, from 6.6 | See 8.2 |
| FW-7 | F04 topic SSOT | FW-5 | As FW-2, from 6.4 | See 8.2 |
| FW-8 | F07 topic SSOT | FW-6; FD-5; FD-8 | As FW-2, from 6.7 | See 8.2 |
| FW-9 | F08 topic SSOT | FW-1; FD-7; FD-8 | As FW-2, from 6.8, with the starter's radius corrected (O-01) | See 8.2 |
| FW-10 | Phase B for each topic: `draft/content.md` and an optional pure-data `draft/fixtures.json` | The owner's acceptance of that topic's SSOT scope | The lesson text for learners, in the same order as FW-2 to FW-9 | Reading review; every number traced to the reference output |
| FW-11 | Family consistency note | FW-2 to FW-9 | One page: the symbols, the shared cases of 7.4 and the edges, checked across the eight SSOTs | Document review |

**8.2 What every topic SSOT slice must show.** (a) The reference script extended with the new parameter sets for the unseen assessment items, in a separate block, and its output regenerated; (b) the run exits 0 and a second run is byte-identical; (c) every number in the SSOT is a correct rounding (FM4) of a number in the output; (d) the starter hand-check recorded with its result from 2.2; (e) T0 recorded as BLOCKED with the reason; (f) every gate recorded as BLOCKED; (g) only the topic's own directory edited, on its own branch, as `docs/PARALLEL_AUTHORING.md` requires. The slice then stops for scope review.

**8.3 Order.** First F01 and F05: they have no edge inside this family. Then F02, F03 and F06. Then F04 and F07. F08 can be written at any point after FD-7. Master Q3 places F01 to F06 in one run and F07 and F08 in a later wave `[Repo]`; that order governs implementation and is not changed here. Whether the F07 and F08 documents are written with the first six is FD-8.

**8.4 Limits on this machine.** The machine that produced this plan had about 15 GB of memory, nearly full, with other sessions running. Document slices need only an editor and `py -3.11`, and the reference run takes about a second. The proposal is at most two topic sessions at a time (FD-9).

**8.5 What cannot start.** Topic SSOT work on the real notes (T0) cannot start until the notes are made available under master P3. Runtime work (models, Experiments, tests) is not part of "Documents only" and follows master Q3 and Q4 when the owner authorises it.

---

## 9. Quality bar

**9.1 For a document of this chapter.** A plan revision or a topic SSOT of this family is ready for review only when every line holds. The right-hand column is the state of this draft.

| # | Check | This draft |
|---|---|---|
| 1 | Every learner-facing number is in the reference output, and is a correct rounding of it | Checked by a script (appendix B) |
| 2 | Every such number is found by two methods where two exist; where only one exists, the plan says so | Appendix B; section 12 lists the single-method quantities |
| 3 | Every case has complete givens: a reader can solve it with nothing looked up elsewhere | Read through for the 36 cases; not reviewed by a second person |
| 4 | Every friction force is stated with the direction of slipping first (FR1 to FR6) | Written; faculty review open (FF-12) |
| 5 | Every bearing and clutch torque carries its assumption; every tension ratio carries "at the point of slipping" or "below the limit" (FP2, FB2) | Written |
| 6 | Each result is marked exact, approximate or idealised (4.7) | Written |
| 7 | Each objective maps to an activity, a solved case and an assessment line | Written per topic (headings 2, 7, 8, 9); the assessment items themselves are not written |
| 8 | Each distinct method has one worked case and one practice case (master L2) | Not met by this plan's cases alone: several methods had no practice case, or no case at all (F01's friction-angle method, for one). The topic specifications added them |
| 9 | Every statement carries an evidence tag; every `[Memory]` and `[New]` statement is open to faculty | Written; FF-3 |
| 10 | No sentence, figure or number is taken from a book | No book was open; nothing outside the repository was read |
| 11 | Learner wording is plain (master L2, Chapter 1 rule X10): no audit or tool language | Written; not tested with students |
| 12 | Gates are recorded as they are | T0 BLOCKED; every other gate BLOCKED; nothing claimed PASS |

**9.2 For a built topic, later.** Not authorised and not specified here. If the owner adopts the structure of Chapters 1 and 2 (FD-2), the quality bar of the Chapter 2 plan would apply with force arrows in place of velocity arrows, and this chapter would add four checks `[New]`: the friction state shown equals the model's state in every case; no torque or tension ratio appears without its assumption; every sentence is true for every case it can appear in; and marking tolerances are the ones faculty set (FF-15).

---

## 10. Risks

| # | Risk | Why it matters | What this plan does about it |
|---|---|---|---|
| R1 | A learner reads a force or power figure as design data | The μ values, loads and speeds are round teaching values, not material or catalogue data | FL4 and FE3; every Overview says so in one sentence; FF-5 |
| R2 | F = μN is used everywhere | It is the most common error in this subject `[Memory]`, and it gives wrong answers whenever the body is held | The three states are always named (principle 2, FR1); the held state shows "friction needed" beside "limit" |
| R3 | The tension ratio e^(μθ) is read as an equality at every load | It holds only at the point of slipping | FB2; F06 activity on part load shows a ratio of 1.695 against a limit of 2.380 |
| R4 | Two answers for one bearing confuse the learner | Uniform pressure and uniform wear differ by a few per cent, and books differ on which to use `[Memory]` | Both are always shown side by side with their names (FP1 to FP3); FF-6 |
| R5 | Notation differs from the notes | T, P, φ and α each mean two things across textbooks and across the starters (O-02) | One symbol set (FL1); FF-2 decides before any SSOT is written |
| R6 | G01 settles differently from its starter | F05 and F08 lean on its sign rule | 7.2: both topics restate what they need in one sentence; no model dependency (FD-7) |
| R7 | The F07 edge question is left open and F07 copies F06's relation | Two owners of one equation set, against master P2 | O-03, FD-5; no edge is invented here |
| R8 | IDs collide | "F01" to "F05" already name the M01 foundation slices in `docs/STATUS.md`, and "F01" to "F19" name findings in the Chapter 2 review (O-12). Labels of this plan start with F as well. The hand-over notes of the sibling plan sessions say the Cams plan uses FC-n and the Vibrations plan uses FV-n for faculty items; this plan avoids both labels, but did not read those plans | Status entries say "topic F01"; this plan's labels are listed in 11.3 |
| R9 | Work starts before a gate opens | This plan is long and detailed, and may be read as approval | Authority paragraph (0.2); every gate recorded BLOCKED; the build sequence is documents only |
| R10 | Wrong numbers reach a learner | A plan with some 400 figures will hold slips | Two methods per quantity; a script compares the plan with the output; faculty comparison with the notes is still open (FF-4) |
| R11 | The syllabus differs from the starters | Conical pivots, centrifugal clutches, stepped pulleys, rope drives, tipping of the block and other dynamometers are common in this subject `[Memory]` and absent from the starters | Listed as out of scope in each topic; FF-1 decides |
| R12 | No Plant visit makes this family look thinner than Chapters 1 and 2 | The owner's design intent values the plant | 7.1 says what a station would need; FD-3 |
| R13 | Cross-chapter values disagree | The hand-over note of the Vibrations plan session says it uses g = 9.80665 m/s²; this plan uses 9.81 (FS2) | FD-12 and FF-7; changing g means one constant in the reference script and a rerun |
| R14 | The reference script is trusted too far | Two methods that share a wrong model agree with each other | Section 12; the models themselves are `[Memory]` and wait for faculty (FF-3) |

---

## 11. Decisions and open items

### 11.1 Owner decisions, with a recommendation each

| ID | Decision | Recommendation | Blocks |
|---|---|---|---|
| FD-1 | The chapter's number and name. Proposed: Chapter 5, "Friction and drives", directory `chapters/CH05-friction-drives/` | Accept, and decide it together with the numbers of the Gears, Cams and Dynamics families, since the four follow one rule (the catalogue's family order). A rename touches the directory name, the reference file names and paragraph 0.1 only | FW-1 |
| FD-2 | Whether this family adopts the structure of Chapters 1 and 2: six sections, one-mode Experiment with an optional unmarked guess, entry-state budget X1, anatomy V1 to V8, wording rule X10 (FN1) | Accept. A learner should not relearn the screen in each family | FW-1 and every topic SSOT |
| FD-3 | Plant visit for this family: none planned (FN2, 7.1) | None for now. Ask again after two topics have been tried with students | Nothing in the document work |
| FD-4 | The frames, signs, symbols and words of 4.2 to 4.6 as the working set for the topic SSOTs | Accept in principle, subject to FF-2 | FW-1 |
| FD-5 | The edges of F07 (O-03, O-04): (a) add F06 as a prerequisite and model owner of the tension ratio; (b) keep or drop the F03 edge | (a) Add F06. The alternative, F07 restating the relation, gives one equation set two owners. (b) Keep F03 only if faculty put a brake or dynamometer with a friction radius in scope (FF-1, FF-10); otherwise drop it | FW-8 |
| FD-6 | F02's collar: the friction radius is a given input, with one sentence pointing to F03; no edge from F03 to F02 (O-05) | Accept. The alternative is to move F03 before F02, which changes master Q3's order | FW-4 |
| FD-7 | The G01 edge of F05 and F08 is a learning prerequisite only; neither topic imports a G01 model (7.2) | Accept, and confirm when the Gears plan settles | FW-3, FW-9 |
| FD-8 | Whether the F07 and F08 topic SSOTs are written with the first six, although master Q3 implements them in a later wave | Write them with the others. They are documents, and F07 reuses F06 while it is fresh | FW-8, FW-9 |
| FD-9 | Base branch, order and number of sessions for the document slices (8.3, 8.4). `docs/PARALLEL_AUTHORING.md` names `content/<id>` branches cut from verified `development`; this plan was cut from the unpushed integration branch | Cut the topic branches from whichever branch the owner accepts this plan into; at most two topic sessions at a time on this machine; F01 and F05 first | FW-2 onward |
| FD-10 | Whether the chapter SSOT (FW-1) is written before the topic SSOTs | Yes, as one session's work, so that the eight SSOTs cite stable rule IDs | FW-2 onward |
| FD-11 | The F08 starter's hand-check prints 0.040593 m; the value is 0.040592 m to six decimals (2.2, O-01). `topics/` is not edited by this plan | Correct it when FW-9 rewrites that file, not as a separate edit | Nothing |
| FD-12 | One value of g across chapters (R13) | Decide once for the whole course with faculty (FF-7); this plan is rerun with one constant changed | Fixtures of F01 only; the other seven topics do not use g |
| FD-13 | Two records to correct outside this directory, which this plan may not edit: `docs/STATUS.md` says Python is not installed on this machine, and `py -3.11` runs 3.11.9 (O-13); status entries about this family should say "topic F01" (O-12) | The coordinating session or the owner makes both edits | Nothing |
| FD-14 | Who owns the cone factor 1/sin β: F04, as this plan has it, or F03, whose specification includes conical pivots | Follow FF-1: with no conical pivot, F04 owns the factor; with them, F03 owns the face integral and F04 consumes it, as both drafts now assume | F03 and F04 SSOT acceptance |
| FD-15 | Whether F05's centre distance for a given belt may be found by a bounded bisection in the application (FM2) | Allow it, as Chapter 2 rule KM2 allows a bounded refinement | F05 SSOT acceptance |
| FD-16 | Whether F08 may take F05's open-belt geometry for display (its belt comparison and straight runs) | Accept as display only; without it the comparison is left out | F08 SSOT acceptance |

### 11.2 Faculty items

None of these can be closed by an agent. Each row says what stays blocked until it is closed.

| ID | Item | Blocks |
|---|---|---|
| FF-1 | The syllabus scope of F01 to F08 against the notes: which subtopics are in. Named as out of scope in this plan and common in the subject `[Memory]`: conical and truncated conical pivots, centrifugal clutches, stepped and cone pulleys, rope drives, tipping of a block, V-thread and Acme threads, internal expanding shoes, the full list of dynamometers | Scope of every topic SSOT |
| FF-2 | Notation: M for torque and T for tension only; P for power only; T_1 as the tight side; φ as the friction angle (G01's starter uses φ for the pressure angle); α, λ, β, γ, θ as in 4.3 | FW-1 |
| FF-3 | Every `[Memory]` statement and every draft sentence in quotation marks | Release of any learner text |
| FF-4 | Compare the 36 solved and practice cases with the notes: type, difficulty, and whether the notes' own problems should replace them | Topic SSOTs; T0 |
| FF-5 | The coefficients of friction and the magnitudes chosen for the cases (loads, sizes, speeds, pressures): sensible for teaching, and said to be teaching values | Topic SSOTs |
| FF-6 | Which assumption is the default for which device: this plan shows both and leads with uniform wear for a clutch and for a worn bearing, uniform pressure for a new one | F03, F04 |
| FF-7 | The value of g: 9.81 m/s² here | F01 fixtures |
| FF-8 | F08: the speed ripple is worked for the driver sprocket with a straight strand of constant direction; the driven side and the true strand geometry are left out. The chain length uses the usual short formula, compared with a belt laid on the pitch circles | F08 |
| FF-9 | Thread forms other than square (V and Acme, with μ / cos of the half-angle) | F02 scope |
| FF-10 | The block brake is the short-shoe model with the normal force at one point; the limit of that model, and other brake types (double block, internal shoe, band and block, differential band) | F07 scope |
| FF-11 | The initial tension relation T_0 = (T_1 + T_2)/2, which assumes a belt that stretches in proportion to its load | F06 |
| FF-12 | The wording of FR1 (slip direction first, then friction direction), of the three states, and of the plain-word pairs of FL2 | Every topic |
| FF-13 | The statement that a screw which holds its load is less than 50 % efficient, which is exact for the thread alone and is stated here without the collar | F02 |
| FF-14 | The cone clutch: the half-angle of 12.5° against the friction angle of 14.0° in case F04-P2, and whether the force to engage (with friction along the cone) belongs in the syllabus (O-08) | F04 |
| FF-15 | Marking tolerances for assessment answers, and how many figures a learner must give. None is proposed in this plan | Assessment items |
| FF-16 | Which dynamometers the notes teach, and under which names; this plan works the rope brake and mentions no other | F07 |

### 11.3 Labels used in this plan

For anyone merging the chapter plans: rules FN, FS, FL, FR, FP, FB, FE, FM, FA (each numbered without a hyphen); findings O-01 to O-13; owner decisions FD-n; faculty items FF-n; document work items FW-n; needs from G01 G-1 to G-8; risks R1 to R14; cases F0x-W n and F0x-P n; starter checks F0x-F0.

---

## 12. Honest limits

- **Draft 1.1 corrects what the topic specifications reported**, after checking each report against this plan and the chapter output. It is not a second review of the plan, and the specifications are themselves unreviewed drafts.
- **No source was read.** The notes are not in the repository and nothing outside it was opened. T0 is BLOCKED for all eight topics. Whether these eight plans match the course as taught is not known.
- **The science is recalled.** Every model in section 6 is standard first-course material written from memory `[Memory]`. The reference script shows that the numbers follow from the models. It cannot show that the models are the ones the course wants, or that a model is right where both methods share its assumptions (R14).
- **Some quantities have one method only.** The collar torque (μ W R_f with R_f given), the handle force (a torque divided by a length), the speeds with slip in F05 (one formula), the equivalent coefficient of a V-belt (μ / sin β), the initial tension (an assumed relation, FF-11) and the whole numbers of collars, belts and links (rounding up). The chain length is given by two different models, which differ by 0.07 of a pitch for the preset; that is a comparison of models, not a check.
- **Where the largest disagreement is exactly zero**, the two routes are close in algebra (the block brake, for instance). Those rows guard against a wrong sign or a slip in copying, not against a wrong model.
- **No student has seen any of this.** The design principles, the activities and the draft sentences are untested. No difficulty level and no time is claimed.
- **Nothing was built or run except the reference script.** No `npm` command, build, unit test or browser test was run for this plan, by instruction and because of the machine's memory. No claim is made about the application.
- **The repository was not read in full.** Appendix A says what was read and what was only searched. The Chapter 2 plan was read for structure and rules, not line by line.
- **The other chapter plans were not read.** What this plan says about them comes from their starters and from two hand-over notes left outside the repository by the Cams and Vibrations plan sessions.
- **The assessment items are not written.** The plan gives a blueprint per objective only.
- **Counts in this plan** (36 cases, "some 400 figures") were counted by hand or estimated, except where a script is named.

---

## Appendix A. Files read

All at commit `2f8ea5d`.

**Read in full:** `AGENTS.md`; `SSOT.md` (master, revision 0.11); `docs/PARALLEL_AUTHORING.md`; `docs/REPOSITORY_MAP.md`; `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; `topics/F01-friction-inclined-plane/SSOT.md` and its `draft/PROMPT.md`; `topics/F02-power-screws-screw-jack/SSOT.md` and its `draft/PROMPT.md`.

**Read as complete differences against the F01 starter** (the starters share one template, so the differing lines are the whole content): the `SSOT.md` and `draft/PROMPT.md` of F03 to F08 and of `topics/G01-gear-terminology-ratio/`.

**Read in part:** `docs/STATUS.md` (lines 1 to 131: the entries of 22 and 20 December 2026, the verified baseline, the open requirements and proposals, the foundation slices); `chapters/CH02-kinematics/MASTER_PLAN.md` (sections 0 to 5, the start of the first topic plan, sections 7 to 12 and the appendices; the other topic plans and the review record by headings only); `chapters/CH02-kinematics/SSOT.md` (headings and opening); `chapters/CH02-kinematics/reference/ch02_reference.py` and its output (opening and end); `chapters/CH01-mechanisms-machines/SSOT.md` (headings; rules X1 to X10, V1, V2, PV1 to PV3, PV9 to PV15).

**Searched only:** `docs/LOCAL_DEVELOPMENT.md` (for Python); `src/shared/catalogue.ts` (family order); the listing of `src/shared/`; `topics/M01-links-joints/SSOT.md` (the screw pair); `topics/D11-governors/SSOT.md` (its proposed prerequisites); `chapters/CH02-kinematics/REVIEW.md` (finding IDs); `.gitignore`.

**Outside the repository:** two hand-over notes of sibling plan sessions in the shared notes folder of this work (Cams, Vibrations), read as information only. No notes, books or web pages.

## Appendix B. Reproducing the numbers

```
cd chapters/CH05-friction-drives/reference
py -3.11 -B ch05_reference.py > ch05_reference_output.txt
```

`[Run]` 22 December 2026, Python 3.11.9 on Windows 11, standard library only. Exit code 0; the run takes about one second; a second run gives a byte-identical file of 335 lines. The first 297 are those of draft 1.0, byte for byte, because the topic specifications cite them by number; lines from 298 are the corrections and, from 332, the two audit additions, both appended on 24 December 2026. The chapter output prints two to six decimals; the topic reference scripts print full precision for fixtures. The script imports nothing from the application and no third-party package. It sets its own output to UTF-8 with LF line ends, so the redirected file does not depend on the console.

**Largest relative disagreement between the two methods, per quantity** (copied from the summary block of the output):

| Largest disagreement | Quantity and the two methods |
|---|---|
| 1.02e-15 | F01 effort at the point of slipping (resolved balance vs friction-angle form) |
| 2.42e-16 | F01 least effort (search vs closed form) |
| 5.61e-08 | F01 angle of least effort (search vs friction angle) |
| 2.47e-16 | F01 horizontal effort (resolved balance vs W tan(alpha + phi)) |
| 2.50e-12 | F01 speed after sliding (time stepping vs work and energy) |
| 9.85e-16 | F02 thread torque (force balance vs tan(phi +/- lambda)) |
| 3.45e-15 | F02 thread torque (work balance over one turn vs force balance) |
| 2.34e-16 | F02 thread efficiency (work ratio vs tan(lambda)/tan(lambda + phi)) |
| 0.00e+00 | F02 best efficiency (search vs (1 - sin phi)/(1 + sin phi)) |
| 5.28e-09 | F02 lead angle of best efficiency (search vs 45 deg - phi/2) |
| 5.03e-14 | F03 bearing torque (integration of the pressure vs effective radius) |
| 1.16e-13 | F03 axial load recovered from the pressure (integration vs given) |
| 3.20e-14 | F04 plate clutch torque (integration vs effective radius) |
| 0.00e+00 | F04 clutch inner radius for a target torque (bisection vs cube root) |
| 1.21e-14 | F04 cone clutch torque (integration over the cone vs closed form) |
| 9.19e-14 | F04 cone normal force (integration vs W / sin(beta)) |
| 3.65e-12 | F04 slip time (time stepping vs closed form) |
| 2.03e-12 | F04 common speed after slip (time stepping vs momentum balance) |
| 1.49e-12 | F04 heat in the slip (summed T x slip speed x dt vs energy balance) |
| 0.00e+00 | F04 heat in the slip (closed form vs kinetic energy lost) |
| 2.01e-16 | F05 belt length (tangent construction vs closed form) |
| 2.22e-16 | F05 angle of wrap (tangent construction vs closed form) |
| 7.15e-11 | F06 tension ratio at the point of slipping (belt elements vs exp(mu theta)) |
| 6.66e-09 | F06 belt speed for most power (search vs sqrt(Tmax / 3m)) |
| 3.57e-16 | F06 greatest power (search vs closed form) |
| 2.52e-16 | F06 power at slip for a given initial tension (2 x 2 solve vs closed form) |
| 0.00e+00 | F07 block brake normal force (vector moments vs lever formula) |
| 0.00e+00 | F07 block brake torque (vector moment about the drum centre vs mu N r) |
| 5.40e-11 | F07 band tension ratio (band elements vs exp(mu theta)) |
| 1.42e-11 | F07 band brake torque (summed element friction vs (T1 - T2) r) |
| 0.00e+00 | F07 dynamometer power (work per turn x turns per second vs torque x angular speed) |
| 2.17e-16 | F08 pitch radius (bisection on the chord vs p / (2 sin(pi/z))) |
| 6.69e-11 | F08 greatest and least chain speed (finite differences vs closed form) |
| 2.78e-16 | F08 mean chain speed (distance per tooth over time per tooth vs z p n) |
| 2.18e-16 | F08 centre distance for a whole number of links (bisection vs quadratic formula) |

Largest of all: 5.61e-08, the position of a flat minimum found by a search with a finite tolerance. Every closed form against closed form agrees to 4e-15 or better; integrations, element sums and time stepping agree to 2e-10 or better.

**The plan against the output.** After the last edit of this draft, a throwaway script read every decimal number in sections 1, 2, 6, 7 and 10 of this plan and looked, in the output block of the same topic, for a number of which it is a correct rounding, allowing for the unit changes the plan makes (m to mm, W to kW, a fraction to a percentage, Pa to MPa). A second pass compares the same numbers with the output printed to nine more decimals, which catches a number rounded twice (draft 1.0 had two: 38.4 % and 0.259). Neither pass can tell whether a number sits beside the right label. The result is recorded in the commit message of this plan. That script is not part of the repository.

**Starter hand-checks.** The last block of each topic in the output, headed "starter hand-check", reproduces section 5 of that starter. The results are in 2.2.

## Appendix C. Corrections in this draft

One row for each finding that the topic specifications F01 to F08 recorded about this plan or its reference script (their sections 5.5 and 7). "F01-3" means finding 5.5-F3 of the F01 specification. Where several specifications reported the same thing, they share a row. Each was checked against this plan and the chapter output before anything was changed. "Changed" means the text above was edited. "Stands" means it was not, for the reason given. No row decides an owner or faculty question.

| Findings | What was reported | Outcome |
|---|---|---|
| F01-1, F02-1, F03-1, F04-1, F05-1, F06-1, F07-1, F08-1 | The labels W1 and P1 can be read as master L4 problem IDs | Changed: section 6 says they are this plan's labels and that the specifications map them |
| F01-2, F02-2, F03-2, F04-2, F05-2, F06-2 | The chapter output has too few decimals for fixtures at 1e-9 | Stands: the output is this plan's check at printed digits. Appendix B now says where full precision is |
| F01-3, F02-3, F03-5 | Some methods have no practice case, or no case (master L2) | Changed: 9.1 row 8 and section 6. The added cases stay in the specifications |
| F08-10, F08-11 | No case for the least tooth number, or for wrong idea (e) | Changed: 6.8 heading 9 and 9.1 row 8 |
| F01-4 | The script's state test has no "on the point of slipping" | Changed: a three-state test with a band is appended to the script; the old lines are unchanged |
| F01-5, F01-6 | The starting and holding formulas have no domain; the pull lifts the crate first | Changed: 6.1 heading 5 and FM3; values appended to the output |
| F01-7 | μ_k ≤ μ_s is not stated | Changed: 6.1 heading 5 and FM3 |
| F01-8 | The range of θ, the sign of F and the horizontal case are not stated | Changed: 6.1 heading 5 |
| F01-9 | The example state sentence gives no direction | Changed: FR3 |
| F01-10, F01-11 | Activity 3 needs a defined pull; the slide needs a run length and an end | Changed: 6.1 heading 7 |
| F01-12 | F01-W2 cannot open in the Experiment | Changed: note under 6.1 heading 7; the choice stays with FD-2 |
| F01-13, F02-14, F08-25 | θ, T and ψ have two meanings, or are missing from the symbol table | Changed: FL1 states the exceptions and lists ψ and χ. M is already used for torque (O-02) |
| F01-14, F02-18 | No estimated effort for the Introduction | Stands: no measured figure exists, and master U2 bars inventing one. For the owner |
| F01-15, F02-15 | No model domains, steps or marking tolerances | Stands: a family plan; the specifications propose them, and tolerances are FF-15 |
| F01-20 | D11 takes only rule FR1 from F01 | Changed: 7.3 |
| F01-21, F02-19, F03-15, F04-9, F07-15 | One μ is used where F01 has two | Changed: FL5. Whether a second is needed is FF-1 |
| F02-4 | (1 − μ²)/2 is the best holding efficiency only for φ ≤ 30° | Changed: 6.2 heading 5. The "under 50 %" conclusion stands |
| F02-5 | Three-start overall efficiency is 38.5 %, not 38.4 % | Changed: 6.2 table. Checked: 38.4507 %, a number that had been rounded twice |
| F02-6 | The edge λ = φ is counted as "holds"; two assumptions about the collar are unstated | Changed: 6.2 headings 5 and 6 |
| F02-7 | No domain or state for a thread that cannot raise | Changed: 6.2 heading 5 and FM3 |
| F02-8 | F02 also needs F01's no-push state, per unit weight | Changed: FM1, F02 row. The upstream question was settled in F01 revision 0.3 |
| F02-9 | M01's screw has one fixed lead | Changed: FM1, F02 row |
| F02-10 | The mean-diameter rule is not stated; F02-P2 gives no pitch or starts | Changed: the rule is in 6.2 heading 5. F02-P2 stands: its answers need only the mean diameter and lead |
| F02-11 | A descent after letting go is not modelled | Changed: 6.2 heading 7 |
| F02-12 | Two force scales in one activity | Changed: 6.2 heading 7 |
| F02-13 | 84.8 mm is the ramp's base, not its length | Changed: 6.2 heading 7. Along the slope it is 85.0 mm |
| F02-16 | The catalogue task assumes an ideal screw | Stands: O-06 already rewords it |
| F02-21, F03-6 | F02's collar torque names no pressure assumption | Changed: FP2 allows a torque from a given friction radius to name neither |
| F02-22 | The shared state badge's words do not fit F02 | Changed: section 5 |
| F02-25 | Whole joules give 31.8 % against 31.7 % | Changed: FM4 |
| F03-3 | Conical pivots are out of the plan but in F03's brief | Changed: 6.3 heading 5 records both. Scope is FF-1 |
| F03-4, F04-4 | The cone factor has two claimed owners | Changed: new decision FD-14; nothing is decided |
| F03-7 | Master S2 has no "not defined" status | Changed: FM3 |
| F03-8 | A ring's share needs a width | Changed: 6.3 heading 7 |
| F03-9 | F01 has no function F03 can call | Stands: the edge is one of concept (FM1) |
| F03-10 | Friction round a face does not fit one force scale | Changed: FA1 |
| F03-11 | "Twice as hard" holds for the preset only | Changed: the general ratio r_o/r_i is in More |
| F03-12 | The cubed form of R_f loses digits for a narrow ring | Changed: FP3 |
| F03-13 | Which assumption leads for which device | Stands: both are shown; FF-6 |
| F03-17, F07-17 | Who owns P = M ω | Changed: a note after FM1's table. For FW-11 |
| F03-20 | N used for a speed | Stands: FL1 already keeps N for the normal force and n for rev/min; the fault was in the F03 draft |
| F03-21 | "More area and a longer arm" is wrong for pieces of equal area under uniform wear | Changed: 6.3 activity 2 now compares rings of the same width |
| F03-22 | No item matches the two pressure curves to their names | Stands: the blueprint is a proposal; FF-15 |
| F04-3 | The clutch has no named states | Changed: 6.4 heading 5 |
| F04-6 | No pack sequence for Add plate and Remove plate | Changed: 6.4 heading 7 |
| F04-7 | Sizing is given only for uniform wear | Changed: 6.4 heading 5 says so; FF-6 |
| F04-8 | Activity 2 goes below the friction angle | Changed: 6.4 heading 7 shows both angles and claims nothing; FF-14 |
| F04-10, F04-20 | The slip torque of 120 N·m is not what the drawn clutch passes (192 N·m) | Changed: 6.4 headings 6 and 7 push the faces with 2000 N. Checked: 120.000 N·m, appended to the output |
| F04-11 | Nothing is said for a faster driven side, equal speeds or no torque | Changed: 6.4 heading 5 and FM3 |
| F04-13 | No rounding for times, speeds in rad/s or inertia | Changed: FM4 for times and speeds; an inertia is a given and is shown as given |
| F04-19 | n stands for pairs and for speed | Changed: n_p in 6.4 and FL1. The script's output keeps its wording |
| F04-21 | A flat-pair torque has no assumption named | Changed: F04-P2 |
| F05-3, F05-11 | No objective for the centre distance of a given belt; the short formula can give an impossible one | Changed: LO4 proposed in 6.5, for the owner |
| F05-4 | The exact centre distance has no closed form (FM2) | Changed: FM2; new decision FD-15 |
| F05-5, F05-6, F05-7, F05-21, F08-15 to F08-20 | G01's names, frame, circular pitch, model, gear ratio and dependents | Changed: 7.2, including the statement that G01 had no model, which is no longer true |
| F05-8, F06-13 | Belt thickness lengthens the belt and raises its speed | Changed: 6.5 heading 5 and a note in 6.6. Checked: π t = 15.708 mm, appended. Which the notes use is FF-4 |
| F05-9 | Slip at each pulley and creep are not mentioned | Changed: out-of-scope line of 6.5 |
| F05-10, F08-2 | F08's belt comparison uses F05's geometry | Changed: FM1, 6.8 and new decision FD-16 |
| F05-12 | "0.03 mm" is a number rounded twice; rounding rules are missing | Changed: 0.02 mm in 6.5 and FE2 (0.0245 mm, appended); FM4 |
| F05-13 | The short formula passes some assessment tolerances | Stands: a matter for the items; FF-15 |
| F05-14, F06-8 | Symbols missing from FL1 | Changed: FL1 |
| F05-17 | Rounded parts of a belt do not add to the rounded total | Changed: FM4 |
| F05-19 | F08 asks F05 for an edge | Changed: with F05-10 above |
| F06-3, F07-5 | The equals sign of e^(μθ) also holds while a belt or band slips steadily | Changed: FB2 and 6.6 LO1; wording is FF-12 |
| F06-4 | The best belt speed needs no search | Changed: FM2. The least pull needs none either |
| F06-5 | T_0 can be read with whole or gripping tensions | Changed: FE2 and 6.6, with 617.0 N and 3.08 kW appended. FF-11 |
| F06-6 | The catalogue asks for a tension budget | Changed: added to LO3 as the specification's proposal |
| F06-7 | FB4 needs the same μ on both pulleys | Stands: FB4 already says "With the same μ on both pulleys" |
| F06-9 | Rounding rules missing for the V-belt and belt count | Changed: FM4 |
| F06-10 | A pair of tensions can give the same verdict either way | Changed: 6.6 heading 9 |
| F06-12 | The load has no stated steps | Stands: the specification states them |
| F06-14 | The starter's "slack effective 100 N" can be read two ways | Stands: 2.2 reads it as the gripping tension, which is FB3's meaning; with no belt mass given, the other tension is a gripping one too and the power is the same |
| F06-15 | Another check of e^(μθ) agrees more closely | Stands: nothing to change |
| F06-18 | It is the gripping tension that grows 2.38 times | Changed: section 1, 6.6 headings 6, 7 and 9. Checked: whole tensions 2.272, gripping 2.380 |
| F07-2 | A brake model has no time, so no Play | Changed: 6.7 heading 7 |
| F07-3 | The driving question fits the band brake, not the block | Changed: section 1 and 6.7 heading 3 |
| F07-4 | A self-locking brake is released by lifting the lever | Changed: FM3 |
| F07-6 | "And is slipping" is redundant | Changed: F07-W3 |
| F07-7 | A changed weight needs a spring reading from somewhere | Changed: 6.7 heading 7 and FE2; the owner may prefer the given readings only |
| F07-8 | The self-grip condition has no action | Changed: 6.7 heading 7 |
| F07-9 | Some brakes and dynamometers in F07's brief are out | Stands: FF-10, FF-16 |
| F07-10 | Whether F05 or F06 owns the tension ratio | Stands: F06, as FM1; FD-5 |
| F07-11 | The pivot can be above the rubbing face | Changed: 6.7 heading 5 |
| F07-12 | The rope-brake power is exact only for an idealised rope | Changed: FE2 and 6.7 heading 5 |
| F07-13 | μ is 0.258, not 0.259 | Changed: F07-W3. Checked: 0.258480, a number that had been rounded twice |
| F07-14 | The heat rate, and a drum speed for it | Changed: FE3 and 6.7 heading 5 |
| F07-18 | The block brake's directions can be checked independently | Stands: the statement is about the chapter script |
| F07-19 | Pin force not shown | Changed: 6.7 heading 5 |
| F08-3, F08-4 | Rounding of chain lengths, pitch counts and small rises | Changed: FM4 |
| F08-5 | The starter's pitch radius is 0.040592 m | Stands: O-01 and FD-11 already say so |
| F08-6, F08-8 | The ripple cannot be seen at true scale; the mean speed changes with the teeth | Changed: 6.8 heading 7 |
| F08-7 | Chain length has no action | Changed: 6.8 heading 7 |
| F08-9 | No lower limit on teeth | Changed: 6.8 heading 5 and FM3 |
| F08-12 | An animated driven sprocket would contradict the model | Changed: 6.8 heading 7 keeps that picture still |
| F08-13 | The two chain lengths are two models | Changed: FE2 and 6.8 heading 6 |
| F08-14 | A ratio of whole numbers, and a decimal | Changed: FB6 |
| F08-27 | n stands for turns per second in z p n, where FL1 makes it rev/min | Changed: 6.8 writes z p n/60 with n in rev/min. The script's output keeps its wording |

Findings not listed here are about a specification's own earlier revision, or ask something of another topic rather than of this plan. Two are for other owners and are passed on, not acted on: D11 speaks of a clutch with flying shoes as part of F04, which this plan leaves out (FF-1); and statements in F07 and F08 about F06 and F05 that later revisions made out of date are theirs to check.
