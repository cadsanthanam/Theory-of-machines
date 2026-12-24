# Dynamics and vibrations, balancing and machine-dynamics part: plan for D07 to D12

Draft 1.2 | 24 December 2026 | Proposal for owner and faculty review | Non-normative

This document plans six topics, D07 to D12, one topic at a time: rotating mass balance in one plane and in two planes, reciprocating mass balance, dynamic link forces, governors, and gyroscopic effects. For each it says what the topic teaches, what the learner does in the Experiment tab, which numbers appear, how each number was checked, and the order of the document work. It changes no SSOT, gate, approval or code. Nothing in it authorises implementation. The master `SSOT.md` (revision 0.11) and the gates in `docs/STATUS.md` prevail. Baseline read: local branch `integration/wave1-2026-12-22` at `a94e728` (22 December 2026), which is local `development` plus that day's wave 1 and wave 2 integration merges. None of it is pushed. Draft 1.2 is compared with the six topic specifications as they stand after their audit, on the local branches `claude/phase-b-balancing` (`29300b2`: D07 to D09), `claude/phase-b-engine` (`2387af0`: D10) and `claude/phase-b-governors` (`485fe6d`: D11, D12); where the two differ, the specification is the topic authority. Section 13 lists what changed and what did not.

## 0. How to read this plan

**0.1 What this document is, and its authority.** On 22 December 2026 the owner asked, in the owner's words, "make a detailed plan to start all teh chapters, topics in paralell in this machine", and then chose "Documents only": chapter plans, reference scripts and topic specifications, with no runtime code and no preview builds. That request sits inside the owner's standing direction of 4 December 2026 for parallel T0/T1 academic authoring (`docs/PARALLEL_AUTHORING.md`). This file is one of the stage 1 documents: a chapter-level plan, modelled on `chapters/CH02-kinematics/MASTER_PLAN.md`.

- **It covers D07 to D12 only.** The master groups the D and V topics as one family, Dynamics and vibrations (master A3) `[Repo]`. D01 to D06 are planned in `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1) and V01 to V05 in `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (draft 1.0). Both say that D07 to D12 are in neither of them. This file is the third part.
- **It lifts no gate.** Every gate of master Q1 to Q4 stays BLOCKED for all six topics. Source intake (T0) is **BLOCKED**: no lecture notes and no textbook were available (0.3).
- **It is to be consolidated with the other two parts later.** The chapter number, the chapter name and the directory `chapters/CH06-dynamics/` are another session's proposal (decision DD-1 of the D01 to D06 part) and remain an owner decision (YD-1 here). Where this part needs something the other parts define, it cites it. Where this part would choose differently, the difference is listed as an open item in 11.3. This file edits neither of them.
- **It is not a chapter SSOT.** Master P2 allows one optional chapter SSOT per topic family. None is written here.

**0.2 Evidence tags.** Every fact carries one.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py`, which shares no code with the application or with the other two reference scripts. 34 quantities in the main sections, and 14 more in the sections appended for draft 1.1, are each found by two routes. The largest relative disagreement is 1.1 × 10⁻⁷ (D12 dip of a released wheel, closed form against time stepping); in the main sections it is 1.2 × 10⁻⁸ (D10 driving torque). Output: `reference/ch06_d07_d12_reference_output.txt`. |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard Theory of Machines teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved (master L4, Q4). |

Every formula in this plan is `[Memory]`. It was written from recall and then checked numerically by a second route. That shows the formula is consistent with Newton's laws for the stated model. It does not show that it is the notation or the method the course uses.

**0.3 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository and were not opened. No textbook was open. Nothing outside this repository was read. No statement below claims to follow the notes. Which problems, figures and notation the notes use for D07 to D12 is faculty item FY-1.

**0.4 What this plan does not do.** It writes no lesson text for release, no topic SSOT, no `topic.ts`, no runtime code and no executable test. It edits no existing file. Wording in quotation marks is draft `[New]` wording, written so that nothing is left to be invented later; faculty may change every sentence. Prerequisite edges are the starters' proposals only. No API is frozen.

## 1. This part in one page

**The part's question.** The engine topics D01 to D06 ask what force and torque a running engine needs and makes. This part asks "**what does the running machine do to its own frame, and how is that controlled?**" A mass off the axis pulls on the bearings once a turn. A piston that stops and starts twice a turn shakes the engine along its stroke. Moving links need pin forces that a still drawing would never show. A governor holds the mean speed when the load changes. A spinning rotor turned about another axis pushes back about a third.

**Three groups** `[New]`:

- **Balancing, D07 to D09.** One disc, then a shaft with several discs, then an engine. The same idea each time: add up m r with its direction, and put back the opposite.
- **Forces in moving links, D10.** The four-bar of K01 and K05, now with mass.
- **Two machines that control motion, D11 and D12.** A governor (mean speed) and a gyroscope (the couple of a turning rotor).

| No. | ID | Title `[Repo]` | The learner's question `[New]` | The one idea | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|
| 1 | D07 | Rotating mass balance: one plane | "Where, and how heavy, must the balance mass be?" | Add every m r as an arrow; the balance mass closes the polygon | "Put the balance mass opposite the heaviest mass" |
| 2 | D08 | Rotating mass balance: two planes | "The shaft does not roll on knife edges. Why does it still shake when it spins?" | Forces can cancel while their couples do not; two correction planes fix both | "Balanced at rest means balanced when running" |
| 3 | D09 | Reciprocating mass balance | "Why can a rotating counterweight never fully balance a piston?" | The piston's force acts along one line; a rotating mass makes a force in every direction | "A counterweight removes the shaking" |
| 4 | D10 | Dynamic link forces | "How much harder must the pins work when the linkage runs fast?" | Each moving link needs a force m a_G and a couple I α; at a given crank angle these grow with the square of the speed | "Pin forces are the same as when the linkage is still" |
| 5 | D11 | Governors | "The load drops and the engine speeds up. What brings the speed back?" | A governor finds a new balance of ball force against weight or spring at a new mean speed | "A governor smooths the speed within a cycle, like a flywheel" |
| 6 | D12 | Gyroscopic effects | "Why does the bow rise when the ship turns to port?" | Turning a spin axis needs a couple about a third axis, Ω × H; the frame feels the opposite | "The couple acts about the spin axis or about the turn axis" |

**Where the numbers come from.** Every preset and case is new and was run through the reference script. Each quantity was found by two independent routes. The six candidate hand-checks in the starters were run and are correct (finding HY-01).

## 2. What exists today, and what is missing

### 2.1 Audit of the repository `[Repo]`

| Item | State at `a94e728` |
|---|---|
| Topic SSOTs | Six starters, `topics/D07-*` to `topics/D12-*`, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)", written against master v0.9. Each has six short sections that mostly instruct a future author |
| Topic code | None. No `topic.ts`, model, lesson or test in any D07 to D12 folder |
| Authoring prompts | `topics/D07-*/draft/PROMPT.md` to `topics/D12-*/draft/PROMPT.md`, one per topic |
| Chapter plans | `chapters/CH06-dynamics/MASTER_PLAN.md` (D01 to D06, draft 0.1) and `MASTER_PLAN_V01-V05.md` (draft 1.0). No chapter SSOT for the family |
| Upstream topics this part consumes | M01, M03, M04, K01, K05, K06 have topic SSOTs. M03, M04, K01, K05, K06 have models in the preview build. F01 is planned on the unmerged branch `claude/friction-plan-08881d` (read with `git show`; not in this worktree) |
| Run contract | `docs/STATUS.md` records that the M03, M04, K01, K02, K05 and K06 models do not yet return the S2 run contract |
| Catalogue | D07, D08, D09 tagged N/R2; D10, D11, D12 E/R3 (`TOPICS.md`), all provisional |
| Master queue | Q3 places D07, D08, D09 before V01 to V03, and D10, D11, D12 after V03 and before V04, V05 |
| Reference scripts | `reference/ch06_reference.py` (D01 to D06) and `reference/ch06_vibrations_reference.py` (V01 to V05). This part adds `reference/ch06_d07_d12_reference.py` and does not edit the others |

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| HY-01 | **The six candidate hand-checks in the starters (section 5 of each) are all correct.** Details in the table below | `[Derived]` output block "STARTER HAND-CHECKS" | Kept as proposed fixtures D07-F0 to D12-F0. The starters are not edited by this plan; recording the run in each starter is build item YB-6 |
| HY-02 | The starters cite master v0.9 and its approval commit. The master is now revision 0.11 | Starter headers; master section 10 | Each topic SSOT rewrite is made against the current master |
| HY-03 | Every starter's section 3 asks for "prediction, exact preset and action", the master's default pattern. Chapters 1 and 2 replaced it with one mode and an optional, unmarked guess; both other parts of this family propose the same (V part VN1; D part DR7). Only a chapter SSOT can make that replacement (master P2) | Starter section 3 | Rule YN1; decision YD-7 |
| HY-04 | The D01 to D06 part hands D09 the inertia force of the reciprocating parts, F_I = −m_R a (its E2, owned by D01), and says D09 "should consume D01's inertia force and not restate it". The D09 starter's proposed prerequisites are M04, K06 and D07, with no D01 edge | `MASTER_PLAN.md` section 9; D09 starter section 1 | Decision YD-2. The D09 specification follows the YD-2 recommendation and takes D01's inertia force (a candidate edge; YD-2 is still open). It is the same number as m a from K06's exact acceleration (`[Derived]`: +411.429 N and −228.571 N at the two stops, as D01's +411.43 N and −228.57 N) |
| HY-05 | The D01 to D06 part hands D10 the slider-crank with a massive connecting rod (its DR10, faculty item FD-3). The D10 starter is built on the four-bar (prerequisites M03, K01, K05) and has no slider-crank edge | `MASTER_PLAN.md` sections 9 and 12.2; D10 starter section 1 | Decision YD-3. This plan keeps D10 on the four-bar for its first release and computes no rod-mass case |
| HY-06 | The D11 starter's check uses g = 9.81. The D01 to D06 and V parts use 9.80665. The friction plan (FS2) uses 9.81 | D11 starter section 5; both part plans; friction plan section 4 | This part uses 9.80665 and states 9.81 only where a case says so (YS4); decision YD-4 and CY-2 |
| HY-07 | The friction plan lists D11 as a consumer of F01. What D11 needs is F01's direction rule (friction opposes the slip, or the impending slip), applied to the sleeve. It needs no F01 model call: the sleeve friction is a given force | Friction plan rule FR1 and its consumer list; D11 starter section 1 | D11 cites the rule and does not re-derive it (YM6) |
| HY-08 | The D12 starter asks to "compare 2d-only and optional 2d-primary based on actual spatial objective benefit". D12 is the only topic here whose model is truly spatial: three perpendicular vectors | D12 starter section 4; master U7 | Section 6.6 heading 8; decision YD-5 |
| HY-09 | The four-bar kinematics written independently in this script reproduce the published K01 and K05 fixtures: at 10 rad/s and 90°, ω3 = −2.16795 and ω4 = 3.60555 rad/s (K01-F4: −2.168, +3.606), α3 = 30.9844 and α4 = 26.1731 rad/s² (K05-F4: +31, +26.2), \|v_B\| = 0.252388 m/s (0.2524), \|a_B\| = 2.04567 m/s² (2.05) | `[Derived]`; `topics/K01-*/SSOT.md`, `topics/K05-*/SSOT.md` fixture tables | D10 can consume K01 and K05 as they stand; its presets use the same 30/60/70/80 mm linkage |
| HY-10 | The usual symbols collide across the family: M is a couple here, a mass in some books, and a torque in the friction plan; I (D part) against J (V part) for inertia; ω for shaft speed, spin and forcing frequency; T for driving torque, period and transmissibility | Section 4.3; both part plans | Rules YS1 to YS3; consolidation items CY-3 to CY-5 |
| HY-11 | D07, D08 and D09 are N/R2 in the catalogue; D10, D11 and D12 are E/R3. The plan gives the R2 topics the fuller Experiment and keeps the R3 topics to the core idea | `TOPICS.md` | Section 6 |
| HY-12 | The D11 catalogue row names "Watt/Porter/Proell or spring-loaded type" | `TOPICS.md` | Proell is not planned here (YD-8, FY-8) |

The six starter checks, as run `[Derived]`:

| Starter | Check as written in section 5 | Recomputed | Result |
|---|---|---|---|
| D07 | 1 kg, r = 0.1, angle 0; correction at r = 0.05 needs 2 kg at 180° | 2 kg at 180° | **Correct** |
| D08 | U = 0.1 at z = 0.5; planes 0 and 1 m: corrections −0.05 kg·m each | −0.05 and −0.05 kg·m | **Correct** |
| D09 | m 2, r 0.05, l 0.2, ω 10: primary 10 N, secondary 2.5 N | 10 N and 2.5 N | **Correct** for the short form. The exact force's second harmonic is 2.5402504 N; the starter's 2.5 N is the short form's, as the starter intends |
| D10 | m 2, a_G = (3, 0), I 0.1, α 4: net force (6, 0) N, moment 0.4 N·m | (6, 0) N, 0.4 N·m | **Correct** |
| D11 | h = 0.25, g 9.81: ω ≈ 6.26418 rad/s, ≈ 59.819 rev/min | 6.264183905 rad/s, 59.818550 rev/min | **Correct** with g = 9.81. With g = 9.80665 the same height gives 6.263114 rad/s and 59.8083 rev/min |
| D12 | H = 2i, Ω = 3k gives +6j N·m rotor torque | (0, 6, 0) N·m by the cross product and by rotating H through a small time step | **Correct**. The reaction on the frame is 6 N·m about −y |

## 3. Design principles for this part

The principles of the Chapter 1 and Chapter 2 plans carry over where they apply (one mechanism, one handle, one sentence; a fixed, printed scale; extremes are found, not announced). This part adds six. Each is a design position to be tested with students, not evidence of learning.

1. **The machine first, the polygon second.** The learner sees the rotor wobble or the frame shake before working on any diagram. The polygon is drawn from the masses on the screen, one arrow at a time.
2. **One rule for every balancing topic.** "Add up m r with its direction; put back the opposite." D07 uses it for forces, D08 adds the same rule for couples, D09 shows where it stops working.
3. **Every arrow says what pushes on what.** A force is always "of A on B" (YQ8). The frame's view and the rotor's view are never mixed on one diagram.
4. **Speed shows up as its square.** Every topic in D07 to D10 shows that doubling the speed gives four times the force: D07 and D10 by running the same case at two speeds, D08 in its Concepts, and D09 in its formula P = m_R r ω².
5. **Limits of the model are part of the lesson.** A rotor already balanced has no unbalance angle. Two correction planes in one place have no unique solution. A spin parallel to the turn has no gyroscopic couple. Each is shown as what it is, never as a zero or a large number (master U5).
6. **Every number says what kind it is.** Exact for the stated model, a short form with its stated error, or an idealisation of a real machine (rule YX1).

## 4. Proposed rules for this part

These are proposals. They become rules only if the owner approves them and they are carried into the chapter SSOT for the family after consolidation with the other two parts (build item YB-2).

### 4.1 Structure

**YN1. Same structure as Chapters 1 and 2.** The six sections of master L1 with the labels of revision 0.10 (Overview, Concepts, Experiment, Solved problems, Assessment, Recap). In the Experiment: one mode, an optional and unmarked guess, at most three activities, one handle, one instruction sentence and one observation sentence after the action, at most five controls (Chapter 1 SSOT X1 to X10, V1 to V8) `[Repo]`. A selector that stands for a handle (a speed, a plane) is proposed to count as that handle's button equivalent (X9), not as a further control (for design review). This agrees with D part DR7 and V part VN1. Adopting it for the family needs the chapter SSOT (YD-7).

**YN2. Routes.** `#/lab/D0x/<section>` and `#/lab/D1x/<section>` as today. No route, chapter page or catalogue change is proposed.

**YN3. Order.** Display order D07 to D12. Build order follows master Q3 (section 8).

**YN4. No Plant visit station is proposed.** The tab stays absent (Chapter 1 SSOT N8). Decision YD-6.

**YN5. What may be on the stage on entry** (the X1 exception, justified per topic and no more): the machine drawing; for D07 one empty phasor diagram beside it that fills as the learner acts; for D08 one phasor diagram that already shows the activity's starting polygon (the activity and the selected plane decide whether it holds the force or the couple polygon; the other is in More); for D09 one figure set by the activity (a force curve in activities 1 and 2, the phasor diagram in activity 3); for D10 nothing but the linkage, the torque curve and the inertia arrows appearing only after the action; for D11 one speed-against-ball-radius curve, drawn point by point; for D12 the vehicle or the stand, with the three labelled axes of its frame. At most two figures with units on entry. Tables and a second diagram stay in More.

### 4.2 Coordinates and signs

**YC1. D07 and D08: the rotor frame.** The shaft axis is +z. Angles θ are measured from a reference mark on the rotor, counter-clockwise seen from the +z end looking back along the shaft (master S1, counter-clockwise positive). The end view shows the x and y axes of the rotor; the side view shows z increasing to the right. A mass is given by m, its radius r from the axis, its angle θ and, in D08, its plane z.

**YC2. D08 planes.** The two correction planes are L (the smaller z) and M (the larger z). Moments of m r are taken about plane L unless a problem names another plane. The bearings are at stated z values that need not coincide with L and M.

**YC3. D09 adopts the D part's convention `D-xy-ccw-v1`** by reference: O at the crank centre, the stroke along +x from the shaft toward the piston, θ counter-clockwise from +x, θ = 0 at the extended stop and 180° at the folded stop, ω ≥ 0 counter-clockwise, F_I positive away from the shaft (D part section 3) `[Repo]`. D09 adopts it; D10 follows YC4 instead. This part adds only the third axis: +z = x × y, out of the drawing, along the crankshaft, so that the D07 rotor frame and the engine frame are the same. For an in-line engine, cylinder 1 has the most negative z, and α_i is the crank angle of cylinder i when crank 1 is at θ = 0, counter-clockwise. The shaking couple is taken about +y through the engine's centre plane (z = 0). Where the force of the same order is not zero, the couple's size depends on that choice (D09-W2: 100.5 N·m holds about the centre plane only), and the screen says so.

**YC4. D10 adopts the K01 four-bar frame** by reference: O2 at the origin, O4 at (g, 0) on +x, the open assembly with B above the frame line, angles counter-clockwise from +x `[Repo]`. Link numbers: 1 frame, 2 crank, 3 coupler, 4 rocker. The plane of the linkage is horizontal (no weight) unless a case says "vertical plane", where gravity acts along −y.

**YC5. D11: the governor frame.** The spindle is vertical. r is the ball's distance from the axis; h is the height of the upper arm pivot above the plane of the balls. Sleeve lift is positive upward, measured from the lowest working position.

**YC6. D12: the vehicle frame.** x forward (the bow, the nose), y to port (the left side), z up: a right-handed frame. Spin is a vector along the spin axis by the right-hand rule: "clockwise seen from behind" points forward (+x). A turn to port is a rotation about +z; a turn to starboard about −z. The bow rising is a rotation about −y. The D12 frame differs from YC1 to YC4 on purpose: it is the frame in which the ship and aircraft words make sense. Its mapping to the D-xy frame is not needed by any D12 case (CY-6). The wheel on a stand (6.6) uses its own ground frame: origin at the pivot O, x along the axle from the pivot to the wheel at the start, z up, y = z × x, spin vector from the pivot to the wheel for "clockwise seen from the pivot end"; the D12 specification names it `D12-stand-xyz-v1` `[New]`.

**YC7. Words on screen, signs in the working.** Learner sentences give directions in words ("opposite the heavy side", "the bow rises", "up at the front bearing"). Signed values and vectors appear in More and in Solved problems.

### 4.3 Symbols and units

**YS1. SI throughout the model** (master S1): kg, m, s, rad, N, N·m. On screen, lengths in mm, angles in degrees, speeds in rev/min with rad/s beside them (D10, which follows K01 and K05, says rad/s in its sentences and gives rev/min in More), m r in kg·mm (or g·mm for small rotors), m r z in kg·mm². 1 rev/min = π/30 rad/s (D part) `[Repo]`.

**YS2. Symbols** `[Memory]`, FY-2:

| Symbol | Meaning | Unit | Topics |
|---|---|---|---|
| m, r, θ | A mass, its radius from the axis, its angle | kg, m, rad | D07 to D09 |
| U | The unbalance: the vector sum of m r (written as a phasor) | kg·m | D07, D08 |
| U_z | The couple phasor: the vector sum of m r z about a reference plane | kg·m² | D08 |
| m_c, r_c | A correction mass and its radius | kg, m | D07, D08 |
| N, ω | Shaft speed in rev/min; in rad/s | rev/min, rad/s | all |
| m_R, l, n | Reciprocating mass; rod length; n = l/r (D part) | kg, m, — | D09 |
| P, S | Primary and secondary force amplitudes, m_R r ω² and m_R r ω²/n | N | D09 |
| c | Share of m_R r carried by the counterweight | — | D09 |
| a_G, α, I_G | Mass-centre acceleration; angular acceleration; inertia about the mass centre | m/s², rad/s², kg·m² | D10 |
| F_ij | Force of link i on link j | N | D10 |
| T | Driving torque on the crank (D part) | N·m | D10 |
| M | A couple: unbalanced couple (D08), shaking couple (D09), load couple (D10), gyroscopic couple (D12) | N·m | D08 to D12 |
| h, m, m_s, F | Governor height; one ball's mass; sleeve mass; sleeve friction | m, kg, kg, N | D11 |
| S, k | Spring force on the sleeve; spring stiffness | N, N/m | D11 |
| I, ω, H | Rotor inertia about its spin axis; spin speed; angular momentum H = I ω | kg·m², rad/s, N·m·s | D12 |
| Ω | Precession: the rate at which the spin axis turns | rad/s | D12 |

**YS3. Avoided letters.** The sleeve mass is m_s, not M, because M is a couple here. Inertia is I, as in the D part (the V part uses J; CY-3). Ω is the precession, never a shaft speed.

**YS4. g = 9.80665 m/s²** unless a case gives another value as a given; then the case says so (HY-06, YD-4).

**YS5. Display precision.** Three significant figures on screen, as the V part proposes (CY-13); the reference keeps six.

### 4.4 Definitions the lessons depend on

**YQ1. Unbalance.** U = Σ m_i r_i e^{iθ_i}, a vector in the plane of rotation. The rotating force of the rotor on its bearings (the total of all bearings) is ω² |U|, along the direction of U and turning with the rotor `[Memory]`. The split between two bearings is D08's.

**YQ2. Static balance.** U = 0: the mass centre is on the axis, and the rotor rests in any position on knife edges. **Dynamic balance**: U = 0 and U_z = 0, so that neither a force nor a couple reaches the bearings when it runs `[Memory]`, FY-15.

**YQ3. One-plane correction.** m_c r_c = |U|, at the angle of U plus 180°. Only the product m_c r_c is fixed; any radius serves. When |U| = 0 there is no correction and its angle is "Not defined", never 0° (master U5). A computed sum is not exactly zero (three equal arrows at 120° give 3.5 × 10⁻¹⁷ kg·m), so the test is |U| ≤ 1 × 10⁻¹² Σ m r on the component sum `[New]`; the couple phasor and a correction need their own zero rules with their own scales (D08 specification 2.3).

**YQ4. Two-plane correction.** With planes L and M at z_L ≠ z_M: U_M = −Σ (z_i − z_L) U_i / (z_M − z_L) and U_L = −U − U_M. The corrections do not depend on which plane moments are taken about; the couple phasor does, unless U = 0 (D08 starter: "origin invariance") `[Derived]`. z_L = z_M is `singular`.

**YQ5. The couple phasor is drawn along m r z**, where z is measured from the reference plane with its sign: in the direction of the mass for a positive arm and reversed for a mass on the other side of the plane; it is not the couple vector, which is a quarter turn ahead `[Memory]`. The plan says so wherever a couple polygon appears, FY-3.

**YQ6. Primary and secondary.** The shaking force of one cylinder along the stroke is −m_R a, with a from K06. The short form is P cos θ + S cos 2θ with P = m_R r ω² and S = P/n `[Memory]`. "Primary" and "secondary" are the once-per-turn and twice-per-turn parts of the short form. The primary is exactly the first harmonic of the exact force; the secondary is not exactly its second (93.37 N against S = 91.43 N on the preset). The exact force has further harmonics (4th, 6th, …) that the short form leaves out.

**YQ7. Partial balance.** A counterweight m_c r_c = c m_R r opposite the crank leaves (1 − c) P cos θ along the stroke and adds −c P sin θ across it (+y, YC3). For the once-a-turn part, the largest residual in any direction over a turn is max(1 − c, c) P, least at c = 0.5 `[Derived]`. With the twice-a-turn and higher parts of the exact force the residual is larger (6.3 heading 5).

**YQ8. Inertia force and inertia couple.** For a link of mass m and inertia I_G: the inertia force −m a_G acts at G, and the inertia couple is −I_G α. Adding them to the real forces turns the equations of motion into a balance (d'Alembert's principle) `[Memory]`. A pin force F_ij is the force of link i on link j, and F_ji = −F_ij.

**YQ9. Governor terms** `[Memory]`, FY-8: **equilibrium speed** (the speed at which the balls rest at a given radius); **range** (the speed at the highest sleeve position minus that at the lowest); **sensitiveness** (range over mean speed; the smaller, the more sensitive); **stable** (the equilibrium speed rises as the balls move out); **isochronous** (one speed for every radius); **unstable** (the speed falls as the balls move out); **dead band** (the band of speed in which friction holds the sleeve still). Hunting, effort and power are named in Concepts but not modelled.

**YQ10. Gyroscopic couple.** For a rotor of angular momentum H = I ω e (e the unit vector of the spin) whose axis turns at Ω, the couple that must act **on the rotor** is M = Ω × H. The rotor pushes back on its frame with −Ω × H, the **reaction couple** `[Memory]`. Size I ω Ω sin β, β the angle between Ω and H.

### 4.5 Pictures and diagrams

**YP1. A fixed, printed scale on every phasor and polygon.** The scale (for example "10 drawing units = 5 kg·mm") is printed beside it, and the diagram never rescales silently while the learner works. When the resultant shrinks after a correction the arrow shrinks; a marker shows "closed" when its length is below the drawing tolerance.

**YP2. Polygons are drawn head to tail in the order of the masses**, and the closing side, drawn back to the start, is the correction, in a different line style (drawn from the start to the last head it is the total). Whether the learner builds the polygon by hand (the starters: "learner-built with geometric scoring") is FY-3.

**YP3. Force arrows.** Arrow kind, colour and head for force are not chosen here; they wait on the D part's DD-10 and the V part's CX-11 (CY-10).

**YP4. D09 curves.** Force against crank angle, 0 to 360° on a fixed axis; the exact force, the primary, the secondary and their sum on one fixed vertical scale.

**YP5. D10 free-body diagrams.** One diagram per link, the inertia force drawn at G with a dashed line, the inertia couple as a curved dashed arrow. The pin forces of each pair are drawn equal and opposite on the two links.

**YP6. D12 vectors.** Spin H, precession Ω and couple M are drawn in three colours, always in two orthographic views of the vehicle (plan and side), with a table of the three vectors' components (section 6.6 heading 8).

### 4.6 Exact, approximate and idealised

**YX1.** Every learner-facing number is exact, approximate or idealised, or is marked illustrative where it rests on a stand-in (D11's throttle link), and the screen says which.

| Topic | Exact for the stated model | Approximate, with its stated error | Idealised (what the real machine has that the model leaves out) |
|---|---|---|---|
| D07 | Unbalance, correction, rotating force | — | Rigid rotor; point masses; all masses in one plane; the bare disc is balanced; the steady weight on the bearings is not part of the rotating force |
| D08 | Force and couple phasors, two-plane corrections, rigid-shaft bearing reactions | — | Rigid shaft (no bending: below the first critical speed); point masses; simple bearings; the bearing loads are the forces of the shaft on its bearings, without weight |
| D09 | The shaking force −m_R a from K06's exact acceleration | Primary plus secondary: largest error 3.977 N on the D01 rig (1.243 % of P), at 90°; it grows as the rod gets shorter, to 53.3 % of P at n = 1.25 `[Derived]` | Rod mass left out; the gas force adds no net force on the frame, only a torque reaction (D01) |
| D10 | Pin forces and driving torque for the stated masses | — | Slender uniform bars; G at mid-length; frictionless pins; rigid links; steady crank speed |
| D11 | Equilibrium speeds of the stated governors | — | Arms massless; ball weight neglected in the Hartnell governor; a constant sleeve friction; equilibrium only, not the motion (hunting) |
| D12 | M = Ω × H for the planned cases: a spin axis at right angles to a steady turn, or along it (no couple), or at the instant of fastest pitch | — | Rigid rotor and bearings; the manoeuvre is given, not computed; the wheel on a stand is shown in steady precession only (6.6 heading 7). A slanted axis or a changing Ω would need the rotor's transverse inertia, and is out of scope |

### 4.7 Models and owners

**YM1. Equation sets owned in this part** `[New]` (one owner each, master P2):

| Set | Content | Owner |
|---|---|---|
| YE1 | One-plane unbalance U, the correction, the rotating force ω²\|U\|, the knife-edge rest position | D07 |
| YE2 | Couple phasor U_z, two-plane corrections, rigid-shaft bearing reactions of rotating masses, including its couple case | D08 |
| YE3 | Primary and secondary split of one cylinder's shaking force; counterweight residual along and across | D09 |
| YE4 | In-line engine: primary and secondary force and couple phasors from the crank arrangement | D09 |
| YE5 | Inverse dynamics of the four-bar: pin forces and driving torque for given masses, inertias and load couple | D10 |
| YE6 | Equilibrium speed of the Watt, Porter (equal arms, pivots on the axis) and Hartnell governors, with sleeve friction; spring design; stable, isochronous and unstable | D11 |
| YE7 | Gyroscopic couple and reaction couple for steady precession; the bearing forces that the couple makes on a two-bearing rotor, with the weight shares | D12 |

The lever rule for a couple on two bearings is the same equation in YE2 and YE7 (master P2 asks for one owner). The two specifications keep their own cases and add no D08 → D12 edge; whether a shared statics helper replaces both is decision YD-15.

**YM2. Consumed, not re-derived** `[Repo]`:

| Consumer | From | What | Note |
|---|---|---|---|
| D07, D11, D12 | M01 | Links, frame, one degree of freedom | Starter edge |
| D08 | D07 | YE1 | Starter edge |
| D09 | M04, K06, D07 | Slider-crank frame; exact and short-form piston acceleration; the phasor addition of YE1 | Starter edges. The D09 specification also consumes D01's E2 (YD-2) and D08's couple sum (YD-14) as candidate edges; both decisions are open |
| D10 | M03, K01, K05 | Four-bar pose, velocities, accelerations | Starter edges. Kinematics reproduced to the published fixtures (HY-09). K05 outputs a_A, a_B, α3, α4 only; D10 forms a_G3 = (a_A + a_B)/2 and a_G4 = a_B/2, exact for rigid links, until K05 offers a coupler point's acceleration |
| D11 | F01 | Direction rule for friction | Starter edge; rule only (HY-07) |

**YM3. Failure values** (master S2). `invalid-input`: a negative mass, radius, length, inertia or stiffness; a rod not longer than the crank. `singular`: coincident correction planes (D08); a four-bar with coupler and rocker in one line, where the 9 × 9 system loses rank and the pin forces have no unique value (K01's own status, passed on; a rocker stop, with crank and coupler in one line, is regular). `infeasible`: a four-bar that does not assemble (K01's status, passed on). "Not defined" on screen (status `underdetermined`, inside a valid result, never zero): the angle of a zero unbalance (D07, D08), the direction of a zero gyroscopic couple (D12). `infeasible` also: a Hartnell design whose required spring force falls as the radius grows (negative stiffness), and a governor radius equal to or larger than the arm length (D11); a positive stiffness can still give an unstable governor (300 rev/min at 90 mm and 260 at 120 mm: 43.9 N/m), so stability is judged from the preload, not the sign of k. D12: a wheel with no spin has no precession rate (`infeasible`). Numeric domains, the states near the limits (for example planes very close together, where the masses reach 315 kg at 1 mm apart) and the remaining state sentences are set in each topic specification, which proposes them as `[New]`.

**YM4.** No model in this part reads another part's reference script. The reference script shares no code with the application.

**YM5.** D10 imports K01 and K05 through their declared APIs only once they return the S2 run contract (`docs/STATUS.md`; the D part's X-1 asks the same for D01). Until then, D10's T1 work may proceed and its T2 waits (YD-13). The preview build already has run adapters for K01 and K05 (`fourBarVelocityRun`, `fourBarAccelerationRun`, conventionId `K-xy-ccw-v1`); whether they meet S2 is not established here.

**YM6.** D11 applies F01's rule FR1 in words ("friction at the sleeve acts against the way the sleeve moves, or is about to move"). It calls no F01 function.

## 5. Shared parts to build once (proposal only)

Nothing below is built, and nothing is to be built from this document. Homes are suggestions. Parts marked ‡ are likely to be wanted by the other two parts too and should be designed once (CY-10, CY-11).

| Part | Suggested home | What it accepts | Used by | Notes |
|---|---|---|---|---|
| Rotor drawing kit (end view and side view) | `src/shared/balancing/` | Masses (m, r, θ, z), planes, bearings, a rotor angle | D07, D08 | SVG. Accepts data, not equations (master A3) |
| Phasor and polygon diagram ‡ | A shared plot part | A list of 2D vectors, their order, a closing vector, a printed scale | D07, D08, D09 (crank phases) | Fixed scale (YP1); head-to-tail (YP2). The V part's response curve is a different part |
| Angle-axis curve plot ‡ | The shared plot part the D part proposes for D02 | (θ, value) lists on a fixed axis | D09, D10 | The D part's section 7.2 designs this; reuse, do not copy |
| Free-body diagram kit | `src/shared/dynamics/` | Link outlines, points, force and couple values | D10 | Force arrow kind waits on CY-10 |
| Governor drawing | Topic-local in D11 | Arm lengths, ball radius, sleeve position | D11 | No second consumer; not shared |
| Two-view vector drawing | Topic-local in D12 | Three vectors, the vehicle outline | D12 | No second consumer; not shared |
| Solved-problem and assessment pages | `src/shared/learning/` exists `[Repo]` | Authored items | D07 to D12 | Built for Chapter 2; reuse |

No new npm dependency is proposed. A 3D view for D12 would use the master's pinned Three.js stack only if YD-5 approves it.

## 6. Topic plans

Every topic uses the same twelve headings as the V part. Sentences in quotation marks are draft `[New]`. Numbers are `[Derived]` unless tagged otherwise. Every case, preset value and application is `[New]`: none comes from a book or the notes.

Common to all six:

- **Sections.** Overview, Concepts, Experiment, Solved problems, Assessment, Recap (YN1). No Plant visit (YN4).
- **Controls in the Experiment.** Play where the activity has a motion to play, Reset this, one activity action, More, Next (Chapter 1 SSOT V2: five at most). No button that would do nothing (master U8). Every drag has buttons and keys (X9).
- **Difficulty and time.** D07 to D09 `intermediate`, 45 minutes; D10 to D12 `advanced`, 50 minutes `[New]`, to be replaced by measured figures.
- **Assessment size.** Two unseen items per objective, free retry, feedback per item. The items are **not written here**; they are written with each topic SSOT from new parameter sets run through the reference script.
- **Solved problems.** W is worked, P is practice. Each practice case has an empty first answer, a check, hints and a full solution on request (master U8). The labels W1, W2, P1, P2 below are the plan's own; each topic specification numbers its problems `<topicId>-Pnnn` (master L4) with a mapping table, and adds cases where a method has no worked or practice example here (graphical construction, speed, classification, Hartnell design, the precessing wheel).
- **Fixtures.** The preset table, every case and the starter check (D0x-F0) become proposed fixtures with atol + rtol per master S4. The chapter output prints six significant figures, too few for a 10⁻⁹ tolerance, so each topic's own reference script prints full precision and checks the values cited here. None is approved.

---

### 6.1 D07 Rotating mass balance: one plane

**1. Identity.** Proposed prerequisite: M01 (starter). Prior skills, not edges: adding vectors, centripetal force m r ω². Owner of YE1. **Driving question:** "Where, and how heavy, must the balance mass be?" Application for the Overview `[New]`: a fan or a car wheel that shakes at speed, and the small clip-on weight a tyre shop adds to stop it.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the unbalance (size and angle) of several masses in one plane by adding their m r as vectors |
| LO2 | Find the balance mass at a given radius and the angle where it goes, and check that the polygon closes |
| LO3 | Find the rotating force on the bearings at a given speed, and predict how it changes when the speed changes |
| LO4 | Explain why a rotor balanced in this way rests in any position on knife edges |

**3. Wrong ideas addressed `[Memory]`.** (a) The balance mass goes opposite the heaviest mass. (b) A heavier balance mass is always better. (c) Only the mass matters, not how far out it is. (d) The force grows in proportion to the speed. (e) A rotor balanced at one speed has to be balanced again at another.

**4. Science `[Memory]`.** U = Σ m_i r_i e^{iθ_i}; force on the bearings ω²|U|, turning with the rotor; correction m_c r_c = |U| at arg U + 180° (YQ3). Two routes in the script: the phasor sum, and the force found from 720 samples of the rotating forces over a turn (largest gap 4.3 × 10⁻¹⁵ relative).

**5. Preset and reference numbers.** One disc: 0.20 kg at 150 mm, 0°; 0.15 kg at 120 mm, 90°; 0.10 kg at 180 mm, 210°. Correction radius 160 mm. Speed 1200 rev/min (125.664 rad/s).

| Quantity | Value |
|---|---|
| m r of the three masses | 30, 18, 18 kg·mm |
| Unbalance U | (14.4115, 9.0) kg·mm; 16.991 kg·mm at 31.98° |
| Rotating force at 1200 rev/min | 268.31 N |
| Correction at 160 mm | 0.10619 kg at 211.98° |
| Force after correction | below 10⁻¹² N (zero to rounding) |
| Force at 600, 1200, 2400 rev/min | 67.08, 268.31, 1073.24 N |
| The same correction put opposite the heaviest mass (at 180°) | 9.362 kg·mm left (55.1 % of before); 147.84 N at 1200 rev/min |
| Three equal m r at 0, 120, 240° | \|U\| = 3.5 × 10⁻¹⁷ kg·m (rounding only): balanced, angle "Not defined" |

**6. Overview and Concepts (blocks, in order).** Overview: the shaking fan, one question. Concepts: C1 a mass off the axis pulls outward, m r ω²; C2 several masses: add the pulls as arrows; C3 m r as the measure of unbalance, and why the speed can be left out until the end; C4 the closing arrow is the balance; C5 static balance and the knife-edge test (YQ2); C6 what one plane cannot do (a pointer to D08).

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Spin it | "Run the disc and watch the force on the bearings." | Speed buttons 600, 1200, 2400 rev/min; Play | "At 1200 rev/min the two bearings together feel 268 N, turning with the disc." After a run at 2400 rev/min: "At 2400 rev/min the two bearings together feel 1070 N: twice the speed gives four times the force." | U = 17.0 kg·mm at 32.0°; the force at three speeds |
| 2 | Place the balance mass | "Drag the balance mass round the rim until the bearings go quiet." | The balance mass (drag, or arrow keys: 1° a press, 10° with Shift; the specification gives no button for the drag, which Chapter 1 rule X9 asks for) | At 212°: "The two bearings together still feel 0.0714 N: 0.0266 % of the shake is left. The arrows close." (The exact angle is 211.985°; on 5° steps 210° and 215° would still leave 9.29 N and 14.1 N, so the steps are 1°.) Opposite the heaviest mass (180°): "The two bearings together still feel 148 N: 55.1 % of the shake is left." | The closed polygon at its fixed scale; the mass 0.106 kg at 160 mm |
| 3 | Rest it on knife edges | "Set the disc on the knife edges and let it go." | Action button Release | Before: "The disc rolls 122° clockwise, until its heavy side, at 32°, is at the bottom." After: "The disc stays where it is put." | Static balance means the mass centre is on the axis |

**8. Visualization policy.** `2d-only`. The motion is a rotation in one plane; a third dimension adds nothing to any objective. Workspace pattern simulation-first: the end view of the disc with the phasor diagram beside it (YN5).

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| D07-W1 | Four masses in one plane: 1.2 kg at 100 mm, 30°; 0.8 kg at 140 mm, 100°; 1.5 kg at 90 mm, 200°; 0.6 kg at 120 mm, 300°. Balance mass at 150 mm. Speed 450 rev/min. Find the unbalance, the force on the bearings and the balance mass | m r 120, 112, 135, 72 kg·mm; U = (−6.384, 61.77) kg·mm, 62.10 kg·mm at 95.90°; ω 47.12 rad/s; force 137.9 N; balance 0.4140 kg at 275.90° |
| D07-W2 | A rotor is measured to have 2400 g·mm of unbalance at 75°. Balance it either by drilling material out at 90 mm or by adding a mass at 120 mm. Find each, and the force at 3000 rev/min before balancing | Remove 26.67 g at 75°, 90 mm; or add 20.0 g at 255°, 120 mm; 236.9 N |
| D07-P1 | 0.5 kg at 200 mm, 0°; 0.7 kg at 150 mm, 135°; 0.4 kg at 250 mm, 250°. Balance mass at 180 mm; speed 900 rev/min | m r 100, 105, 100 kg·mm; U 21.46 kg·mm at 246.81°; force 190.6 N; balance 0.1192 kg at 66.81° |
| D07-P2 | 3 kg at 120 mm, 40° and 2 kg at 150 mm, 160°. A single 2.5 kg mass is to balance them. Find its radius and angle | Unbalance 334.07 kg·mm at 91.05°; 133.63 mm at 271.05° |

W1 teaches adding four m r by their x and y parts. W2 teaches that removing material on the heavy side is the same as adding on the light side. P2 turns the question round: the mass is given, the radius is found.

**10. Assessment blueprint.** LO1: the unbalance of three masses (size and angle). LO2: the balance mass at a stated radius; choose every placement that balances, from five proposed. LO3: the force at a new speed without recalculating U. LO4: say which of two discs rolls on knife edges, and to which side. In the preset the heaviest mass also has the largest m r, so at least one item gives a heavier mass at a smaller radius, to separate "opposite the heaviest" from "opposite the largest m r".

**11. Recap.** Take-away (draft): "Add up every m r as an arrow. The balance mass closes the arrows, and then a stiff disc is quiet at every speed." Formula sheet: U = Σ m r (with direction); m_c r_c = |U|, opposite U; force = ω²|U|.

**12. Tests and open items.** Fixtures: heading 5, the four cases, D07-F0. Property tests: the force scales with ω²; the correction does not depend on the speed; the result does not depend on the order of the masses; any r_c gives the same m_c r_c. The knife-edge test (activity 3) is part of D07's set: the disc comes to rest with U pointing down, which needs no dynamics of the turn (computed: 122° clockwise). The polygon's "closed" marker appears below 0.5 drawing units `[New]`. Open: FY-2, FY-3, FY-15.

---

### 6.2 D08 Rotating mass balance: two planes

**1. Identity.** Proposed prerequisite: D07 (starter). Owner of YE2. **Driving question:** "The shaft does not roll on knife edges. Why does it still shake when it spins?" Application `[New]`: a crankshaft or a long fan rotor balanced on a machine that spins it and measures the force at both bearings.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Tell from the force and couple polygons whether a shaft is balanced at rest, when running, or neither |
| LO2 | Find the correction masses and their angles in two chosen planes, taking moments about one of them |
| LO3 | Find the bearing forces of an unbalanced shaft at a given speed |
| LO4 | Explain why a correction in one plane only leaves the shaft shaking, and why two planes in the same place cannot work |

**3. Wrong ideas addressed `[Memory]`.** (a) Balanced at rest means balanced when running. (b) One correction plane is enough if the masses are close together. (c) Corrections must go in the planes of the masses. (d) The answer depends on which plane the moments are taken about. (e) A couple can be cancelled by a single mass.

**4. Science `[Memory]`.** Force phasor U = Σ m r e^{iθ}; couple phasor about L, U_z = Σ m r (z − z_L) e^{iθ}; corrections by YQ4. Bearing forces of a rigid shaft on two bearings from the force and moment balance of the rotating loads. Routes: the phasor solution, and the bearing loads found from 720 samples of every rotating force over a turn (gaps below 2.0 × 10⁻¹⁵ relative); the corrections found with L and with M as the reference plane agree to 8.7 × 10⁻¹⁶.

**5. Preset and reference numbers.** Shaft on bearings at z = 0 and 800 mm; correction planes L at 100 mm and M at 700 mm, correction radius 125 mm; 900 rev/min. Masses: 1.2 kg at 100 mm, 0°, z 200 mm; 1.0 kg at 120 mm, 120°, z 400 mm; 0.8 kg at 150 mm, 250°, z 600 mm.

| Quantity | Value |
|---|---|
| m r; m r (z − z_L) | 120, 120, 120 kg·mm; 12 000, 36 000, 60 000 kg·mm² |
| Force phasor | 20.917 kg·mm at 335.00° |
| Couple phasor about L | 36 587.5 kg·mm² at 223.54° |
| Correction in L | 71.339 kg·mm at 207.71°: 0.5707 kg at 125 mm |
| Correction in M | 60.979 kg·mm at 43.54°: 0.4878 kg at 125 mm |
| Bearing loads before, at 900 rev/min | 489.7 N at z = 0; 398.3 N at z = 800 mm |
| Bearing loads after | below 10⁻¹² N |
| Activity A pair: 1.0 kg at 100 mm, 0°, z 200 mm and 1.0 kg at 100 mm, 180°, z 600 mm | Force phasor 0 (rounding); couple phasor 40 000 kg·mm²; 355.3 N·m at 900 rev/min; bearings 444.1 N each, opposite |
| Activity B: the preset corrected in L only, by the one-plane rule | Force phasor 0; U_z 36 587.5 kg·mm², couple 325.0 N·m; bearings 406.2 N each, opposite |
| Planes L and M at the same z | `singular`: no pair of corrections exists |

**6. Overview and Concepts.** Overview: the balancing machine, one question. Concepts: C1 two equal masses opposite but in different planes: no unbalance, but a couple; C2 the moment of m r about a plane, m r z, and its polygon (YQ5); C3 static and dynamic balance (YQ2); C4 two planes: take moments about L to find M, then the force polygon to find L; C5 why the result does not depend on the reference plane; C6 bearing forces before and after; C7 limit: a rigid shaft (YX1).

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Balanced at rest | "Put the shaft on knife edges, then spin it." | Action buttons Release, then Play | "It stays put on the knife edges. Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions." | Force polygon closed on the stage; U_z = 40 000 kg·mm², couple 355 N·m |
| 2 | One plane is not enough | "Balance the preset shaft in plane L only, as in D07." | Action button Balance in L | "The shaft no longer rolls on knife edges, but running it still pushes each bearing 406 N." | U_z left, 36 600 kg·mm²; couple 325 N·m |
| 3 | Two planes | "Turn the balance mass in plane M until the couple polygon closes, then the one in plane L until the force polygon closes." | One handle, with a selector for plane L or M (1° steps) | With 208° in L and 44° in M: "Before, the bearings were pushed 490 N and 398 N; now 2.3 N and 3.4 N." (The exact angles 207.706° and 43.542° are not on any step grid; the nearest 5° steps would leave 20.5 N and 9.0 N.) | The exact balance: 0.571 kg at 207.7° in L, 0.488 kg at 43.5° in M; both polygons closed |

**8. Visualization policy.** `2d-only`. The masses sit along the shaft, but every quantity is a phasor in the end plane or a position along the shaft: an end view and a side view, side by side, show all of it. A 3D view would show the masses at their angles but would hide the closed polygons the objectives depend on.

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| D08-W1 | 2.0 kg at 120 mm, 0°, z 150 mm; 1.5 kg at 100 mm, 90°, z 300 mm; 1.8 kg at 80 mm, 200°, z 450 mm; 1.0 kg at 140 mm, 300°, z 600 mm. Correction planes at the bearings, z = 0 and 750 mm; correction radius 150 mm; 600 rev/min | Force phasor 175.88 kg·mm at 353.31°; couple about L 52 759.8 kg·mm² at 288.92°; L: 158.70 kg·mm at 196.87°, 1.0580 kg; M: 70.346 kg·mm at 108.92°, 0.4690 kg; bearing loads before 626.5 N and 277.7 N |
| D08-W2 | An overhung mass: 1.0 kg at 100 mm, 0°, z −100 mm (outside the planes); 1.5 kg at 120 mm, 150°, z 250 mm. Planes and bearings at z = 0 and 500 mm; correction radius 100 mm; 1000 rev/min | Force phasor 105.94 kg·mm at 121.84°; couple 53 892.7 kg·mm² at 155.32°; L: 61.594 kg·mm at 226.94°, 0.6159 kg; M: 107.785 kg·mm at 335.32°, 1.0779 kg; bearings 675.5 N and 1182 N |
| D08-P1 | 0.9 kg at 150 mm, 45°, z 100 mm; 1.2 kg at 110 mm, 160°, z 350 mm; 0.7 kg at 130 mm, 280°, z 500 mm. Planes and bearings at z = 0 and 600 mm; radius 120 mm; 750 rev/min | Force phasor 52.565 kg·mm at 104.07°; couple 32 450.4 kg·mm² at 216.85°; L: 88.825 kg·mm at 249.92°, 0.7402 kg; M: 54.084 kg·mm at 36.85°, 0.4507 kg; bearings 547.9 N and 333.6 N |
| D08-P2 | Three 0.5 kg masses at 100 mm, at 0, 120 and 240°, in planes z = 100, 300 and 500 mm. Planes and bearings at z = 0 and 600 mm; radius 100 mm; 1200 rev/min | Force phasor 0: balanced at rest; couple 17 320.5 kg·mm² at 210°, 273.5 N·m; L: 0.2887 kg at 210°; M: 0.2887 kg at 30°; bearings 455.9 N each |

W2 teaches a mass outside the planes (its z − z_L is negative). P2 teaches a shaft that passes the knife-edge test and still needs two corrections.

**10. Assessment blueprint.** LO1: classify three shafts as unbalanced, balanced at rest only, or fully balanced, from their polygons (judge U first: if U ≠ 0 the shaft is unbalanced even when the couple about one particular plane is zero). LO2: corrections for three masses, with planes given. LO3: bearing forces at a stated speed. LO4: say what is left after a one-plane correction; say why coincident planes fail.

**11. Recap.** Take-away (draft): "Balancing the forces stops the rolling. Balancing the couples too stops the shaking. That takes masses in two planes." Formulas: Σ m r = 0 and Σ m r z = 0 (both with direction).

**12. Tests and open items.** Fixtures: heading 5, the four cases, D08-F0, the singular case. Property tests: corrections independent of the reference plane; bearing loads zero after correction at every speed; moving the reference plane changes the couple phasor only when U ≠ 0; shifting every z together with the planes changes nothing. Open: FY-3 (the tabular method), FY-15.

---

### 6.3 D09 Reciprocating mass balance

**1. Identity.** Proposed prerequisites: M04, K06, D07 (starter); D01 subject to YD-2. Owner of YE3 and YE4. **Driving question:** "Why can a rotating counterweight never fully balance a piston?" Application `[New]`: a single-cylinder engine on a test stand that shakes along its cylinder, and a four-cylinder car engine that is smooth once a turn but buzzes twice a turn.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Split the shaking force of one cylinder into its primary and secondary parts, and state how far the two together are from the exact force |
| LO2 | Choose a counterweight share and find the force left along and across the stroke, the largest left in any direction, and what the counterweight does not touch |
| LO3 | Find the primary and secondary forces and couples of an in-line engine from its crank angles and cylinder spacing, say which are balanced, and compare an engine before and after its cranks are rearranged |

**3. Wrong ideas addressed `[Memory]`.** (a) A counterweight can balance a piston completely. (b) The secondary force is always negligible. (c) Primary plus secondary is the exact force. (d) If the forces of an engine balance, so do its couples. (e) The gas force shakes the frame along the stroke (it pushes the piston and the cylinder head equally, so it adds no net force; it does turn the engine against its mounts, the torque reaction of D01).

**4. Science `[Memory]`.** Shaking force on the frame along +x: −m_R a, with a from K06 (exact). Short form P cos θ + S cos 2θ (YQ6). Counterweight residual (YQ7). Multi-cylinder: θ_i = θ + α_i; primary force amplitude P |Σ e^{iα_i}|, couple P |Σ z_i e^{iα_i}|; secondary with 2α_i and S (YC3). Routes: exact force against a five-point second difference of the piston position (3.3 × 10⁻¹⁰); harmonic amplitudes from a sampled Fourier sum on two grids; engine amplitudes as phasors and as the largest of 3600 samples (below 2 × 10⁻¹⁵).

**5. Preset and reference numbers.** The D01 engine rig `[Repo]`: crank 40 mm, rod 140 mm (n = 3.5), m_R = 0.8 kg, 100 rad/s (954.93 rev/min).

| Quantity | Value |
|---|---|
| Primary amplitude P; secondary S | 320.0 N; 91.43 N |
| Exact force at the extended and folded stops | +411.43 N; −228.57 N (as D01) |
| Largest gap between exact and P + S | 3.977 N at 90°: 1.243 % of P |
| Harmonics of the exact force: 1st, 2nd, 4th, 6th | 320.0, 93.37, 1.987, 0.0476 N |
| Counterweight share c = 0: largest along / across / any, once-a-turn part only | 320 / 0 / 320 N |
| c = 0.5 | 160 / 160 / 160 N |
| c = 2/3 | 106.7 / 213.3 / 213.3 N |
| c = 1 | 0 / 320 / 320 N |
| With every part of the exact force: c = 0.5, largest along / any | 251 / 251 N |
| With every part: c = 1, largest along / any | 95.4 / 334 N |
| In-line, 100 mm cylinder pitch: two cylinders at 0, 180° | Primary force 0, couple 32.0 N·m; secondary force 182.9 N, couple 0 |
| Three cylinders at 0, 120, 240° | Primary force 0, couple 55.43 N·m; secondary force 0, couple 15.84 N·m |
| Four cylinders at 0, 180, 180, 0° | Primary force 0, couple 0; secondary force 365.7 N, couple 0 |
| Six cylinders at 0, 240, 120, 120, 240, 0° | All four zero (short form; the exact force keeps 0.286 N, and three cylinders 0.143 N) |

**6. Overview and Concepts.** Overview: the shaking test stand, one question. Concepts: C1 the piston's force on the frame, from D01 and K06 (consumed, not re-derived); C2 the short form: once a turn and twice a turn; C3 how good the short form is (1.24 % here); C4 the counterweight: what it removes along the stroke and what it adds across; C5 several cylinders: the primary as a phasor at the crank angles, the secondary at twice them; C6 couples from cylinder spacing; C7 the gas force adds no net shaking force (only the torque reaction of D01).

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Two waves | "Run the engine and compare the force with its two parts." | Play; the crank angle cursor | "Once a turn plus twice a turn comes within 4 N of the true force, out of 411 N." | The four harmonics; P = 320 N, S = 91.4 N |
| 2 | Add a counterweight | "Choose how much counterweight to add, and watch the shake." | Share buttons 0, ½, ⅔, 1 | At ½: "The once-a-turn shake is 160 N whichever way you look: half of it moved across the stroke. The twice-a-turn part is still there." At 1: "The once-a-turn shake along the stroke is gone, but 320 N of it now acts across. The twice-a-turn part is still there." | The along and across curves on one scale |
| 3 | More cylinders | "Choose an engine and see what is left." | Engine buttons: 2, 3, 4, 6 cylinders | Four cylinders: "The once-a-turn forces and couples cancel. 366 N twice a turn is left." Six: "The once-a-turn and twice-a-turn forces and couples all cancel. Only a very small shake is left." | The phasor diagrams at α_i and 2α_i |

**8. Visualization policy.** `2d-only`. The engine is drawn in side view (the D01 rig) and, for activity 3, as a row of cylinders seen from above with their crank angles; the forces are curves against crank angle.

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| D09-W1 | One cylinder: r 60 mm, l 240 mm, m_R 2.4 kg, 600 rev/min. A counterweight carries 2/3 of m_R r. Crank at 30° | n = 4; ω 62.83 rad/s; P 568.5 N, S 142.1 N; stops +710.6 N, −426.4 N; at 30°: primary 492.3 N, secondary 71.06 N, sum 563.4 N against exact 565.7 N; counterweight 96 kg·mm; left along the stroke 164.1 N, across −189.5 N; largest residual over a turn 379.0 N (once-a-turn part), 410.9 N at 97.4° with every part of the exact force |
| D09-W2 | Two cylinders with cranks at 90°, pitch 120 mm; each 1.5 kg, r 50 mm, l 200 mm; 1200 rev/min | Primary force 1675 N; primary couple 100.5 N·m; secondary force 0; secondary couple 35.53 N·m |
| D09-P1 | One cylinder: r 50 mm, l 225 mm, m_R 1.8 kg, 900 rev/min; crank at 45° | n = 4.5; P 799.4 N, S 177.7 N; at 45°: primary 565.3 N, secondary 0, sum 565.3 N, exact 567.6 N; stops +977.1 N, −621.8 N |
| D09-P2 | Four cylinders at 0, 180, 180, 0°, pitch 110 mm; each 1.2 kg, r 45 mm, l 160 mm; 3000 rev/min | Primary force and couple 0; secondary force 5996 N; secondary couple 0 |

**10. Assessment blueprint.** LO1: P and S for a cylinder; how far the short form is from the exact force at a stated angle, as a share of P (where an item asks for only one of the two and they differ by less than the tolerance, as at W1's 30°, either is accepted; P1 asks for both at 45°, 0.40 % apart, and marks those two answers at 0.1 %). LO2: the residual along and across for a stated share; the share that makes the largest residual smallest. LO3: which of the four amplitudes are zero for a stated crank arrangement; one amplitude by phasors.

**11. Recap.** Take-away (draft): "A piston shakes along one line, once a turn and, a little, twice a turn. A rotating counterweight can only move part of that shake to the side. Several cylinders, with their cranks spread out, can cancel it."

**12. Tests and open items.** Fixtures: heading 5, the four cases, D09-F0. Property tests: exact force equal to −m_R a from K06; largest residual max(1 − c, c) P (once-a-turn part); six-cylinder all zero in the short form (the exact 0.286 N is a separate fixture); reversing the order of cylinders, with z mirrored, leaves the force and couple sizes unchanged. The D09 specification consumes D08's arm-weighted couple sum for YE4's couple phasor; that candidate link D08 → D09 is not one of this plan's edges and is decision YD-14. Open: YD-2, YD-10, FY-4, FY-5.

---

### 6.4 D10 Dynamic link forces

**1. Identity.** Proposed prerequisites: M03, K01, K05 (starter). Owner of YE5. **Driving question:** "How much harder must the pins work when the linkage runs fast?" Application `[New]`: a packaging machine whose rocking arm is driven by a four-bar; at speed its pins wear and its motor needs more torque than the load alone asks for.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the inertia force and inertia couple of each moving link from accelerations given by K05 |
| LO2 | Draw the free-body diagram of each link and solve for the pin forces and the driving torque at one crank angle |
| LO3 | Check the driving torque by a power balance, and find it in the slow-turning limit by virtual work |
| LO4 | Predict how the driving torque and the pin forces change with speed, and how the driving torque changes over one turn |

**3. Wrong ideas addressed `[Memory]`.** (a) A linkage at steady speed needs no torque beyond the load. (b) The inertia force acts at the pin. (c) The inertia couple can be left out. (d) Doubling the speed doubles the forces. (e) The torque needed at steady speed is the same at every crank angle.

**4. Science `[Memory]`.** For links 2, 3, 4: Σ F = m a_G and Σ M_G = I_G α. Unknowns F12, F32, F43, F14 (two components each) and T; with the crank's mass centre at O2, nine equations, solved together. Slender uniform bars: I_G = m L²/12, G at mid-length `[Memory]`. A constant signed load couple M4 on the rocker (negative: clockwise); it resists only while the rocker turns against it and helps on the other swing (1.35 J per swing for 1.5 N·m over the preset's 51.6° swing), so over a turn the driving torque still averages zero. Routes: (1) the 9 × 9 system; (2) the links taken one at a time with d'Alembert's forces (rocker about O4, then coupler, then crank), with speeds and accelerations from five-point differences of the pose (pin forces agree to 5.9 × 10⁻⁹); the driving torque also from the power balance T ω2 + M4 ω4 + Σ m g · v_G = d(KE)/dt, with the kinetic energy from closed-form speeds and its rate by a central difference (1.2 × 10⁻⁸). Kinematics reproduce K01-F4 and K05-F4 (HY-09).

**5. Preset and reference numbers.** The K01 linkage, crank 30, coupler 60, rocker 70, frame 80 mm; open assembly; crank at 90°, 100 rad/s; horizontal. Coupler 0.20 kg (I_G 6.0 × 10⁻⁵ kg·m²); rocker 0.24 kg (9.8 × 10⁻⁵ kg·m²); crank balanced (G at O2), 0.15 kg as in W2 (its mass enters only the frame force on the crank, in a vertical plane).

| Quantity | Value |
|---|---|
| B; ω3, ω4 | (49.96, 63.23) mm; −21.68, +36.06 rad/s |
| α3, α4 | +3098, +2617 rad/s² |
| a_G3; a_G4 | (−63.22, −230.4) m/s², 238.9; (−63.22, −80.41) m/s², 102.3 |
| Inertia force and couple of the coupler | (12.64, 46.08) N; −0.1859 N·m |
| Inertia force and couple of the rocker | (15.17, 19.30) N; −0.2565 N·m |
| F12 (frame on crank) | (−30.43, −42.80) N; 52.51 N |
| F32 (coupler on crank) | (30.43, 42.80) N; 52.51 N |
| F43 (rocker on coupler) | (17.79, −3.285) N; 18.09 N |
| F14 (frame on rocker) | (2.616, −22.58) N; 22.73 N |
| Driving torque T | +0.9129 N·m |
| Force of the links on the frame | (27.82, 65.38) N |
| Slow-turning limit (ω2 → 0, the same as masses zero in a horizontal plane), load −1.5 N·m on the rocker | Every pin force (18.03, 11.99) N, 21.65 N; T = 0.5408 N·m = −M4 ω4/ω2 |
| Inertia and the same load together | F12 73.14 N, F32 73.14 N, F43 36.86 N, F14 23.20 N; T 1.454 N·m |
| T and \|F32\| at 10, 50, 100 rad/s (no load) | 0.00913, 0.2282, 0.9129 N·m; 0.525, 13.13, 52.51 N |
| T over one turn at 100 rad/s (no load) | Mean 0 (to 10⁻¹⁶); greatest +1.808 N·m at 329.1°; least −2.954 N·m at 15.1° |

**6. Overview and Concepts.** Overview: the packaging machine, one question. Concepts: C1 accelerations from K05 (consumed); C2 inertia force at G and inertia couple; C3 free-body diagrams, F_ij = −F_ji (YQ8); C4 solving link by link, rocker first; C5 the power check; C6 speed squared; C7 over a turn the torque goes both ways and averages to zero with no load or a constant load couple (no energy is lost); C8 the force on the frame (a lead-in to balancing linkages, not planned).

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Slowly, with a load | "Turn the linkage slowly against the load on the rocker." | Action button Turn slowly | "Every pin carries the same 21.7 N, and the crank needs 0.541 N·m." | Each free-body diagram; the virtual-work check |
| 2 | Now fast | "Run it at 10, 50 and 100 rad/s with no load." | Speed buttons | "Ten times the speed, a hundred times the torque: 0.00913 N·m at 10 rad/s, 0.913 N·m at 100 rad/s." | With the load as well: 1.45 N·m; the inertia forces drawn at G |
| 3 | Round a turn | "Run one full turn at 100 rad/s and watch the driving torque." | Play; the crank-angle cursor | "The crank has to push up to 1.81 N·m and hold back up to 2.95 N·m. Over a whole turn the two balance." | The torque curve at its fixed scale; extremes and their angles |

**8. Visualization policy.** `2d-only`. A planar linkage in its own plane; free-body diagrams are planar.

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| D10-W1 | The preset (heading 5) | As heading 5, worked link by link, rocker first |
| D10-W2 | The preset linkage in a vertical plane at 10 rad/s; crank 0.15 kg with G at O2; no load | F12 (0.4746, 2.542) N, 2.586 N; F32 1.171 N; F43 0.7389 N; F14 2.698 N; T −0.01424 N·m. Weight alone gives T = −0.02337 N·m, inertia alone +0.00913 N·m: at 10 rad/s the weight matters 2.56 times as much as the inertia; at 100 rad/s 0.0256 times |
| D10-P1 | The preset at crank 180°, 100 rad/s | B (19.09, 34.50) mm; ω3 = ω4 = 27.27 rad/s; α3 +3502, α4 −2823 rad/s²; F12 61.45 N; F43 16.28 N; F14 8.241 N; T −0.7936 N·m |
| D10-P2 | A four-bar 50/120/100/150 mm at 45°, 40 rad/s, horizontal; coupler 0.40 kg (4.8 × 10⁻⁴ kg·m²), rocker 0.30 kg (2.5 × 10⁻⁴ kg·m²), crank balanced; resisting 3 N·m on the rocker | B (137.0, 99.15) mm; ω3 −14.54, ω4 +4.907 rad/s; α3 +521.7, α4 +1126 rad/s²; F12 83.86 N; F43 47.83 N; F14 34.08 N; T +0.9645 N·m |

W2 teaches when weight matters and when it does not. P1 is the position where the coupler and rocker turn at the same rate.

**10. Assessment blueprint.** LO1: inertia force and couple of one link from given a_G and α. LO2: one pin force and T at a given angle. LO3: T from a power balance. LO4: T at a new speed without solving again; the sign of T at a stated angle from the curve.

**11. Recap.** Take-away (draft): "A moving link needs a force m a_G at its mass centre and a couple I α. At the same crank angle they grow with the square of the speed, so a fast linkage works its pins far harder than a slow one."

**12. Tests and open items.** Fixtures: heading 5, the four cases, D10-F0, and a `singular` pose from another linkage (the preset never reaches it: the least |sin| of its coupler-rocker angle is 0.700): K01-F18's 40/30/50/60 mm at the crank angle arccos(−1/4). Property tests: T from the solve equals the power balance; the static case equals virtual work; forces scale with ω² at fixed geometry with no weight and no load; F_ij = −F_ji. Open: YD-3 (slider-crank with rod mass), YD-13, YD-17 (offset inertia force, two-mass model and correction couple), FY-6, FY-7.

---

### 6.5 D11 Governors

**1. Identity.** Proposed prerequisites: M01, F01 (starter). Owner of YE6. **Driving question:** "The load drops and the engine speeds up. What brings the speed back?" Application `[New]`: a small generator set whose engine must hold its speed when lights are switched off.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the equilibrium speed of a Watt and a Porter governor at a given ball radius, and the range and sensitiveness over its travel |
| LO2 | Find the speeds at which sleeve friction lets the sleeve start to rise and to fall, and the dead band between them |
| LO3 | Find the spring force and stiffness for a Hartnell governor to work between two stated speeds, and say whether a given preload makes it stable, isochronous or unstable |
| LO4 | Say how a governor differs from a flywheel (the catalogue's task; D11 owns the contrast, D part section 9) |

**3. Wrong ideas addressed `[Memory]`.** (a) A governor smooths the speed within each cycle. (b) A heavier sleeve makes the governor run slower (it runs faster). (c) Isochronous is best (it cannot settle; it hunts). (d) Friction only slows the governor (it widens a band both ways). (e) The balls fly out because they are pushed outward.

**4. Science `[Memory]`.** Watt: ω² = g/h. Porter, equal arms of length L with both pivots on the axis: h = √(L² − r²), ω² = (m g + m_s g ± F)/(m h), + while the sleeve rises. Hartnell, ball weight neglected: ω² = (m_s g + S) b/(2 a m r), with a the ball arm and b the sleeve arm of the bell crank, sleeve lift (b/a)(r − r1), S = S1 + k (b/a)(r − r1); isochronous preload S1* = k (b/a) r1 − m_s g; stable when S1 < S1*. Routes: the closed forms against a virtual-work balance of the same linkage (largest gap 2.6 × 10⁻¹⁰); the Watt radius at a speed by bisection.

**5. Preset and reference numbers.** Porter: balls 1.5 kg each, sleeve 12 kg, four arms 250 mm, pivots on the axis; ball radius 150 to 200 mm.

| Quantity | Value |
|---|---|
| r = 150, 175, 200 mm: h | 200.0, 178.5, 150.0 mm |
| Porter speed | 200.6, 212.3, 231.6 rev/min |
| Watt speed at the same heights | 66.87, 70.77, 77.21 rev/min (Porter is 3 times Watt: √((m + m_s)/m)) |
| Sleeve lift; range; range/mean | 100 mm; 31.03 rev/min; 0.1436 |
| Illustrative throttle (full open at the lowest sleeve, shut at the top): full, half and no load | Lift 0, 50, 100 mm; 200.6, 214.5, 231.6 rev/min |
| Friction 20 N at the sleeve, at r = 150 mm | Starts to rise at 215.2, to fall at 184.8 rev/min; dead band 30.39 rev/min (0.152 of the mean). Here the sleeve sits on its bottom stop, which also holds it below 184.8 |
| Friction 20 N at r = 175 mm | Starts to rise at 227.8, to fall at 195.6 rev/min; dead band 32.2 rev/min |
| Dead band over mean speed | 0.152 at every radius, because ω_rise/ω₀ = √(1 + F/((m + m_s) g)) |
| Hartnell: balls 2.0 kg, ball arm 120 mm, sleeve arm 80 mm, ball radius 100 to 140 mm, fulcrum at 120 mm radius, sleeve 5 kg, spring 20 kN/m | Lift 26.67 mm; isochronous preload 1284.3 N |
| Preload 1000 N (stable) at 100, 120, 140 mm | 399.3, 408.2, 414.5 rev/min |
| Preload 1284.3 N (isochronous) | 450.2 rev/min at every radius |
| Preload 1500 N (unstable) | 485.2, 479.5, 475.5 rev/min |

The throttle in activity 1 is illustrative only (YX1), and its loaded speeds are labelled so: the plan does not model the engine's torque curve; it shows the governor's new balance. The Hartnell numbers neglect the ball's weight; with the balls above the fulcrum it would change the preset's speeds at 1000 N preload by +0.47 % at 100 mm and −0.31 % at 140 mm. Both Porter cases here have m_s = 8 m, so both give a Porter to Watt ratio of 3; it is not a constant, and the topic's other cases use other ratios.

**6. Overview and Concepts.** Overview: the generator set, one question. Concepts: C1 governor against flywheel (LO4); C2 the balls are pulled in, not pushed out; C3 Watt and Porter: ω² = g/h, then the sleeve load; C4 range and sensitiveness; C5 friction and the dead band (F01's rule, applied to the sleeve); C6 a spring instead of weight: Hartnell; C7 stable, isochronous, unstable; C8 what is not modelled: hunting, effort, power.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Change the load | "Switch the load from full to half to none and watch the balls." | Load buttons 100, 50, 0 % | "With no load the balls move out, the sleeve rises 100 mm and the engine settles at 232 rev/min instead of 201." | The speed-against-radius curve; the Watt curve beside it |
| 2 | Sticky sleeve | "With friction at the sleeve, change the speed slowly, up and then down." | Friction switch (0 or 20 N); speed slider in 1 rev/min steps | "At 175 mm the sleeve does not move at all between 196 and 228 rev/min." | Starting at r = 175 mm, so that the sleeve can be seen to fall as well as rise; dead band 32.2 rev/min (30.4 at the bottom) |
| 3 | Set the spring | "Choose the spring's preload and run the governor through its travel." | Preload buttons 1000 N, 1284 N (isochronous), 1500 N; the middle one carries 1284.30 N exactly | 1000 N: "The faster it runs, the further out the balls go: stable." 1284 N: "One speed, 450 rev/min, holds the balls anywhere." 1500 N: "The balls go out as the speed falls: it cannot hold a speed." | The three speed curves on one scale |

**8. Visualization policy.** `2d-only`. The governor is symmetric about its spindle; a front view shows every length the model uses. No activity has a motion to play; activity 3's action draws the curve. (Set to 1284 N exactly, the preset would be very slightly stable, 450.107 to 450.122 rev/min.)

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| D11-W1 | Porter: balls 2.5 kg, sleeve 20 kg, arms 300 mm, pivots on the axis; ball radius 180 to 220 mm | h 240.0 and 204.0 mm; 19.18 and 20.80 rad/s; 183.1 and 198.6 rev/min; lift 72.08 mm; range 15.52 rev/min |
| D11-W2 | The W1 governor with 30 N of friction at the sleeve, at r = 180 mm | Rises at 195.2, falls at 170.2 rev/min; dead band 24.96 rev/min (0.137 of the mean) |
| D11-P1 | A Watt governor runs at 75 rev/min, then at 80 rev/min | h 158.98 and 139.73 mm; the balls rise 19.25 mm |
| D11-P2 | Hartnell: balls 1.8 kg, ball arm 100 mm, sleeve arm 60 mm, sleeve 4 kg. It is to run at 300 rev/min with the balls at 90 mm and at 315 rev/min at 120 mm. Find the spring forces, the stiffness and the lift | 493.7 N and 744.2 N; 13 916 N/m; lift 18.0 mm |

**10. Assessment blueprint.** LO1: equilibrium speed at a radius; range over a travel. LO2: the two speeds with friction. LO3: spring stiffness for two stated speeds; classify a preload. LO4: choose the device (flywheel or governor) for two described problems.

**11. Recap.** Take-away (draft): "A flywheel evens out the speed within a cycle. A governor moves the throttle when the load changes, and settles at a new mean speed."

**12. Tests and open items.** Fixtures: heading 5, the four cases, D11-F0 (with its g = 9.81 stated as a given). Property tests: closed form equals virtual work; isochronous preload gives one speed; friction band symmetric in ω², not in rev/min. Invalid: r ≥ L (`infeasible`). Other states (the isochronous governor at its own speed, an unstable balance, the stops, friction too large to let the sleeve fall) are named in the D11 specification. The controlling force, used there to picture stability, is pending FY-8. Open: YD-4, YD-8, FY-8, FY-9.

---

### 6.6 D12 Gyroscopic effects

**1. Identity.** Proposed prerequisite: M01 (starter). Prior skills, not edges: vectors and the cross product, angular momentum of a disc. Owner of YE7. **Driving question:** "Why does the bow rise when the ship turns to port?" Application `[New]`: a ship's turbine, and a propeller aircraft turning.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the size of the gyroscopic couple, I ω Ω, for a rotor whose axis is turned, and the steady precession rate of a supported spinning wheel |
| LO2 | Find its direction on the rotor from Ω × H, and the reaction on the frame |
| LO3 | Say what a turning, pitching or (aircraft) turning vehicle does because of its rotor, in the vehicle's own words |
| LO4 | Find the extra bearing forces the couple makes |

**3. Wrong ideas addressed `[Memory]`.** (a) The couple acts about the spin axis. (b) The couple acts about the turn axis. (c) The frame feels the same couple as the rotor. (d) Spinning faster makes a gyroscope precess faster (it precesses slower). (e) A spin parallel to the turn gives a couple.

**4. Science `[Memory]`.** H = I ω e; couple on the rotor M = Ω × H; reaction −Ω × H (YQ10). Steady precession of a wheel held at one end: Ω = m g d/(I ω). Bearing forces from a couple M with bearings a span s apart: M/s at each bearing, in opposite directions (up and down when the ship turns, sideways when it pitches). Routes: the cross product, and the change of H over a short time when H is rotated about Ω by Rodrigues' formula (1.7 × 10⁻¹³); the bearing pair recombined into a couple (1.3 × 10⁻¹⁶).

**5. Preset and reference numbers.** A demonstration wheel: 1.2 kg disc, radius 60 mm (I = m R²/2 = 0.00216 kg·m²), axle horizontal, its centre 100 mm from the pivot of a stand; spin along +x away from the stand.

| Quantity | Value |
|---|---|
| Weight couple | 1.177 N·m about +y |
| 3000 rev/min: precession (steady) | 1.734 rad/s (16.56 rev/min), counter-clockwise seen from above (Ω about +z: Ω × H along +y, as the weight couple) |
| 6000 rev/min | 0.8671 rad/s (8.280 rev/min) |
| 1500 rev/min | 3.468 rad/s (33.12 rev/min) |
| Starter case: H = 2 i, Ω = 3 k | 6 N·m about +y on the rotor; 6 N·m about −y on the frame |
| Ω parallel to H | No couple; direction "Not defined" |
| Wheel let go from rest with the axle level: largest dip at 1500, 3000, 6000 rev/min | 14.5°, 3.82°, 0.957° |
| The same: mean precession over a whole nod, below the steady value | 3.2 %, 0.22 %, 0.014 % |

**6. Overview and Concepts.** Overview: the ship, one question. Concepts: C1 spin as a vector (right-hand rule); C2 angular momentum H = I ω; C3 turning H needs a couple, Ω × H; C4 the reaction on the frame; C5 the precessing wheel; C6 ships: turning, pitching (and rolling, which gives no couple: Ω parallel to H); C7 aircraft turning; C8 bearing forces.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | The wheel that does not fall | "Spin the wheel, hold it out on the stand and let go." | Spin buttons 1500, 3000, 6000 rev/min; Release | "It does not fall. It turns round the stand at 16.6 rev/min. Spin it twice as fast and it turns half as fast." | Ω = m g d/(I ω); the three vectors in plan and side view. "16.6 rev/min is the steady turning. A wheel let go from rest also dips and nods, about 4° at 3000 rev/min, more when it spins slower." |
| 2 | Turn the ship | "Turn the ship to port, then to starboard." | Turn buttons | To port: "The rotor pushes the bow up." To starboard: "The bow is pushed down." | 4160 N·m; going straight each bearing carries 8830 N; turning to port the rotor presses 6060 N on its front bearing and 11 600 N on its back one |
| 3 | Reverse the spin | "Make the rotor spin the other way and turn to port again." | Spin direction switch; Turn to port | "Now the bow goes down." Once both the spin and the turn have been reversed: "Reversing either the spin or the turn reverses the effect." | The rule M = Ω × H in the component table |

**8. Visualization policy (proposed: `2d-primary`, decision YD-5).** D12 is the only topic of this part whose model is truly spatial: H, Ω and M are three perpendicular vectors, and objective LO2 is about which way the third one points.

- **2D first, and complete on its own.** Two orthographic views of the vehicle (plan from above; side from starboard, so that the bow points right in both), the three vectors drawn in each, and a table of their components in the vehicle frame (YC6). Every objective and every assessment item can be done from it. This is what is built first.
- **Optional 3D, with a stated benefit.** A small rotatable view of the same rotor and the same three arrows, so that the learner can see that they are mutually perpendicular and turn the scene to check the right-hand rule. Stated learning benefit: LO2, the direction of Ω × H, which learners often find hard from two flat views `[Memory]`.
- **What U7 asks for, and what this plan supplies.** A right-handed frame and an orientation convention: YC6. Approved 3D equations: YE7, not approved yet (FY-10). Independent fixtures: heading 5 and the cases, checked by two routes; none approved. Everything else U7 lists (lazy loading, fallback, budgets of 2 MiB and 30 fps, parity tests, keyboard equivalents) is T2 work, not started and not authorised.
- **Recommendation.** Declare `2d-primary` in the D12 topic SSOT, build and approve the 2D view first, and add the 3D view only after its budget and benefit are measured. If the owner prefers, `2d-only` loses nothing an assessment depends on.

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| D12-W1 | A ship's turbine rotor, 1800 kg, radius of gyration 0.35 m, runs at 3600 rev/min clockwise seen from the stern. The ship turns to port at 12 m/s on a 240 m radius. The rotor's bearings are 1.5 m apart | I 220.5 kg·m²; ω 377.0 rad/s; H 83 127 N·m·s forward; Ω 0.05 rad/s about +z; couple on the rotor 4156 N·m about +y; reaction about −y: the bow rises; bearing forces 2771 N; with the weight shared (8826 N each), the downward load of the rotor is 6055 N on the front bearing and 11 597 N on the back one: it lifts at the front. These are vertical loads; the sideways force that carries the rotor round the turn (m v²/R = 1080 N, 540 N a bearing) is left out, and the answer says so |
| D12-W2 | An aircraft's engine and propeller, 40 kg, radius of gyration 0.25 m, 2400 rev/min clockwise seen from the cockpit. The aircraft turns right at 60 m/s on a 150 m radius | I 2.5 kg·m²; H 628.3 N·m·s forward; Ω 0.4 rad/s about −z; couple on the rotor 251.3 N·m about −y; reaction about +y: the nose drops |
| D12-P1 | The W1 ship pitching, bow rising at its fastest 0.03 rad/s | Ω about −y; couple on the rotor 2494 N·m about +z; reaction about −z: the ship swings to starboard; bearing forces 1663 N, the rotor pushing the front bearing to starboard |
| D12-P2 | A 5 kg disc, radius 150 mm, spins at 1500 rev/min about a horizontal axis on a turntable turning at 30 rev/min counter-clockwise seen from above; its bearings are 300 mm apart | I 0.05625 kg·m²; H 8.836 N·m·s; Ω 3.142 rad/s; couple 27.76 N·m; bearing forces 92.53 N, the rotor pushing its front bearing up; with the weight the rotor pulls up on that bearing with a net 68.0 N, so the bearing must hold the axle down. "Front" is the end the spin vector points to |

**10. Assessment blueprint.** LO1: the couple's size for a stated rotor and turn, and the steady precession rate of a supported wheel (heading 5), which also needs a worked and a practice case in the topic specification. LO2: its direction on the rotor and on the frame. LO3: what the bow or nose does for a stated spin and manoeuvre (four combinations). LO4: the bearing forces.

**11. Recap.** Take-away (draft): "Turning a spinning rotor's axis takes a couple about a third axis, at right angles to both. The rotor pushes its frame the other way."

**12. Tests and open items.** Fixtures: heading 5, the four cases, D12-F0, the parallel case. Property tests: reversing spin or turn reverses M; M perpendicular to both H and Ω; |M| = I ω Ω sin β. Open: YD-5, YD-9, FY-10, FY-11.

## 7. Part level

- **The phasor idea runs through D07, D08 and D09** and is owned once (YE1). D08 consumes it; D09 consumes it for the crank phases.
- **D09 uses D08's couple sum in its specification** (candidate link D08 → D09, YD-14).
- **D10 is the one place where links have mass.** Its force on the frame (heading 5: 27.82, 65.38 N) is the linkage's shaking force; balancing linkages is not planned.
- **D11 and D12 stand apart** from the others. D11 needs F01's direction rule; D12 needs only M01 and vectors.
- **Contrasts that cross the parts** (owned where stated): flywheel against governor (D11, D part section 9); the rotating unbalance as a forcing m r ω² (D07 owns the force; whether V03 or V04 uses it is not proposed by either part, CY-18).

## 8. Build sequence (documents only)

| Item | Work | Depends on |
|---|---|---|
| YB-1 | Owner review of this plan; decisions in 11.1 | — |
| YB-2 | Consolidate the three parts into one family plan; settle 11.3; draft a chapter SSOT only if the owner asks | YB-1, D part and V part reviews |
| YB-3 | Faculty review of sections 4 and 6 (11.2) | Notes available to a reviewer |
| YB-4 | Independent review of the reference script and its output (FY-12) | — |
| YB-5 | Topic SSOT rewrites, one at a time in queue order: D07, D08, D09, then D10, D11, D12 (master Q3), each against master 0.11 | YB-2, YB-3 for its topic |
| YB-6 | Record the six hand-checks as executed and correct in each starter's section 5 (HY-01) | Part of YB-5 |
| YB-7 | Fixture files per topic, with tolerances, from each topic's full-precision reference | YB-4, YB-5 |

No T2 work (code, tests, builds) is in this sequence. It is not authorised.

## 9. Quality bar

| ID | Before a topic SSOT based on this plan is offered for approval |
|---|---|
| QY-1 | Every learner-facing number is in the reference output and was found by two routes; the largest disagreement is recorded |
| QY-2 | Every case has complete givens (including speed, radius and g where used) and complete answers |
| QY-3 | Every limit and invalid state has a named status (YM3), and none shows as zero |
| QY-4 | Every direction is stated in words on screen and as a signed value in More (YC7) |
| QY-5 | Every number is marked exact, approximate (with its error) or idealised (YX1) |
| QY-6 | Every formula, term and case is faculty-reviewed or still marked `[Memory]` |
| QY-7 | An independent reviewer has rerun the script and matched the output (FY-12) |
| QY-8 | No borrowed wording or numbers from any book (AGENTS.md rule 5) |

## 10. Risks

| Risk | Why it matters | What reduces it |
|---|---|---|
| The notes use other angle origins or senses for balancing | Every correction angle would differ | FY-2, FY-3 first; angles are invertible |
| The notes teach graphical polygons only | Phasor arithmetic would not match the expected working | YP2 keeps the polygon central; FY-3 |
| D09's edges are not settled | D09 would restate D01's E2, against master P2 | YD-2 |
| K01 and K05 change before D10 is built | D10's fixtures would move | YM5; the plan's numbers reproduce today's K01-F4 and K05-F4 |
| Gyroscope directions are taught with "active" and "reactive" couples that differ from YQ10 | Learners would get the sign of the bow's motion wrong | FY-10; the plan always names which body the couple acts on |
| g = 9.81 in faculty answers | Small mismatches (6.263 against 6.264 rad/s) | YD-4; state g as a given in every case |
| A learner takes D10's slender bars or D11's massless arms for real parts | Wrong confidence in the numbers | YX1 on screen |
| The script is one author's work | Two routes are not an independent review | FY-12 |

## 11. Decisions and open items

### 11.1 Owner decisions, with a recommendation each

| ID | Question | Recommendation |
|---|---|---|
| YD-1 | Is the family "Chapter 6" in `chapters/CH06-dynamics/` (D part DD-1, V part VD-1)? One chapter for D01 to D12 and V01 to V05, or separate ones for engine dynamics, balancing and machine dynamics, and vibrations? | Keep one folder; decide the split at consolidation |
| YD-2 | Add D01 as a prerequisite of D09, so that D09 consumes D01's inertia force instead of computing m a from K06 itself? (The D09 specification proceeds on the recommendation.) | Add the edge. D01 is earlier in the queue, so the graph stays acyclic |
| YD-3 | D10's scope: the four-bar only (the starter), or also the slider-crank with a massive rod, which the D part hands to D10 (DR10, FD-3) and which needs D01 and K06 edges? | Four-bar only in D10's first release; rod mass in a later revision of D10 once D01 is approved, unless faculty want it in D01. (The D10 specification keeps the four-bar and refuses the D part's hand-over for this release.) |
| YD-4 | g = 9.80665 everywhere (both other parts and the D11 specification), or 9.81 (D11 starter, friction plan)? | 9.80665 in models; a case may give 9.81 as a stated given |
| YD-5 | D12's Experiment: `2d-primary` (optional 3D) or `2d-only`? | `2d-primary`, built 2D first (6.6 heading 8) |
| YD-6 | A Plant visit for balancing, governors or gyroscopes? | None now (D part DD-6, V part VD-3) |
| YD-7 | One-mode Experiment structure with an optional unmarked guess for this family (needs a chapter SSOT)? The V part proposes one mode; the D01 to D06 specifications keep the master default, Guided and Explore | One mode for this part; one rule for the whole family at consolidation |
| YD-8 | D11 scope: Watt, Porter and Hartnell in; Proell (named in the catalogue), Hartung, Wilson-Hartnell, Pickering and inertia governors out? | As proposed; Proell only if faculty ask (FY-8) |
| YD-9 | D12 scope: wheel, ship (turning, pitching), aircraft turning in; two- and four-wheeled vehicles on curves and an inclined spin axis out? | As proposed (FY-11) |
| YD-10 | D09 scope: in-line engines only; V-engines, radial engines and direct-and-reverse cranks out? Locomotive hammer blow out? | As proposed (FY-4) |
| YD-11 | Label prefixes of this part (Y…) to be renamed at consolidation | Yes, with the other parts |
| YD-12 | Queue: accept master Q3's place of D07 to D12 | Accept |
| YD-13 | D10 waits for K01 and K05 to return the S2 run contract before T2 | Yes (as the D part's X-1 for D01) |
| YD-14 | Add the link D08 → D09, so that D09 consumes D08's arm-weighted couple sum (as the D08 and D09 specifications propose) instead of writing Σ z e^{iα} inside YE4? Open; not adopted by this plan | Add it at the edge review: D08 is earlier in the queue and it keeps one owner for the sum (master P2) |
| YD-15 | The lever rule for a couple on two bearings is used by D08 (rotating masses) and by D12 (gyroscopic couple). Keep two owners for two cases, or make one shared statics helper? | Keep both for the first releases; settle at consolidation (YB-2) |
| YD-16 | Inertia symbol: I (this part and D01 to D06) or J (V01 to V05)? | I for rotor and link inertia; decide for the whole family |
| YD-17 | D10: teach the single offset inertia force, the two-mass model of a link and its correction couple, or leave them out? The specification leaves them out and says so in the lesson | Owner decision; no recommendation here |

### 11.2 Faculty items

| ID | Item |
|---|---|
| FY-1 | Match every case of section 6 to the notes, topic by topic (master L4). **BLOCKED** until the notes are available to a reviewer |
| FY-2 | Names and symbols: "unbalance", m r in kg·mm or g·mm, the angle reference and its sense (YC1, YS2) |
| FY-3 | D07 and D08 working: graphical polygons, a tabular method (m, r, θ, z, m r, m r z), complex numbers, or all three; whether learners build polygons by hand (starters: "learner-built with geometric scoring"); the couple polygon drawn along m r z (YQ5) |
| FY-4 | D09: names "primary" and "secondary"; the usual counterweight share in teaching; direct and reverse cranks; V-engines; hammer blow; scope |
| FY-5 | D09: exact or short form in expected answers; the learner's tolerance (D part FD-5 proposes 0.5 %) |
| FY-6 | D10: d'Alembert's inertia force and couple or Newton–Euler as the taught method; slender bars, I = m L²/12; whether the load should always oppose the rocker (its sign following ω4, giving a mean torque above zero) instead of a constant couple |
| FY-7 | D10: whether a graphical (force polygon) solution is expected, and whether the slider-crank with rod mass belongs here (with YD-3) |
| FY-8 | D11 terms: equilibrium speed, range, sensitiveness (recalled usage varies: some texts take mean over range, so that larger is more sensitive), stability, isochronism, hunting, effort, power, controlling force; Porter with unequal arms or offset pivots; Proell |
| FY-9 | D11 friction: the name and definition of the dead-band ratio (here band over mean speed); whether friction is a force at the sleeve, as here |
| FY-10 | D12: "active" and "reactive" gyroscopic couple; ship words (bow, stern, port, starboard; steering, pitching, rolling); how rotor sense is stated; approval of YE7 as the 3D equation for U7 |
| FY-11 | D12: an inclined spin axis (the sin β factor) and vehicles on curves: in or out |
| FY-12 | An independent science review of `reference/ch06_d07_d12_reference.py` and its output by someone other than its author (master Q4, T1) |
| FY-13 | The value of g (with the D part's FD-4) |
| FY-14 | Are the presets realistic enough: the demonstration wheel, the 1800 kg ship rotor, the packaging-machine linkage, the generator governor? |
| FY-15 | Definitions of static and dynamic balance, and the knife-edge test as the classroom check |

### 11.3 Conventions to agree with the other two parts at consolidation

| ID | Item | D01 to D06 part | V01 to V05 part | This part |
|---|---|---|---|---|
| CY-1 | Chapter number and folder | Proposes CH06, DD-1 | VD-1 | YD-1 |
| CY-2 | g | 9.80665 (FD-4 asks) | 9.80665 | 9.80665 (the D11 starter and the friction plan use 9.81) |
| CY-3 | Inertia symbol | I | J | I (owner decision YD-16) |
| CY-4 | Torque and couple | T for torque | — | T for driving torque, M for a couple. The friction plan uses M for torque |
| CY-5 | Speed symbols | ω, N | ω for forcing frequency | ω shaft and spin; Ω precession only |
| CY-6 | Frames | `D-xy-ccw-v1` | `V-x-eq-v1` | Adopts `D-xy-ccw-v1` and adds +z along the crankshaft (YC3); rotor frame YC1 is the same; D12 uses a vehicle frame (YC6) |
| CY-7 | Label prefixes | DR, DD, FD, H, X, E | VN … VM, VD, FV, GV, CX | YN … YM, YD, FY, HY, CY, YE, YB, QY. The friction plan's FD-n (owner decisions) collides with the D part's FD-n (faculty items) |
| CY-8 | D01's inertia force in D09 | Hands it to D09 | — | YD-2 |
| CY-9 | Rod mass | Hands it to D10 (FD-3) | — | YD-3 |
| CY-10 | Force arrow kind | DD-10 | CX-11 | Waits on both (YP3) |
| CY-11 | Plant visit | DD-6 | VD-3 | YD-6 |
| CY-12 | Experiment structure | DR7; the D01 to D06 specifications keep Guided and Explore | VN1, VD-2 (one mode) | YN1, YD-7 (one mode) |
| CY-13 | Display precision | — | 3 significant figures | Agrees (YS5) |
| CY-14 | Learner tolerance | FD-5, 0.5 % proposed | — | Agrees, pending FY-5. K05 uses 2 % for calculated answers, the D10 specification proposes 1 % and 2 %, and the D09 specification marks two answers at 0.1 % |
| CY-15 | Run contract for consumed K models | X-1 | — | YM5, YD-13 |
| CY-16 | Names of the two stops | FD-2 (extended and folded) | — | Uses extended and folded, pending FD-2 |
| CY-17 | Flywheel against governor sentence | D11 owns it (section 9) | — | Accepted: D11 LO4 |
| CY-18 | Rotating unbalance as a forcing in V03 or V04 | — | CX-12: no D–V links proposed | None proposed here either |

## 12. Honest limits

- **Not a chapter SSOT.** This is a draft plan. It approves nothing, lifts no gate and makes no topic eligible for anything.
- **Source review (T0) is BLOCKED.** The notes and textbooks were not seen. No claim of syllabus coverage is made. Every solved-problem type is `[Memory]` of standard teaching and may not match the notes.
- **No faculty approval exists** for any convention, equation, number or sentence here.
- **Every number is newly authored** by running the reference script. None comes from a textbook, the notes or the application.
- **The reference is one author's work.** Two routes per number guard against slips of algebra and code; they do not replace an independent reviewer (FY-12).
- **Not computed:** the slider-crank with a massive rod (YD-3); Proell and other governors (YD-8); inclined spin axes and vehicles on curves (YD-9); V and radial engines (YD-10); linkage balancing. None of them has a number in this plan.
- **Not verified:** that any learner finds the six ideas clear (no student has seen them); every range and step of the Experiment controls (none was tried in a build); whether the presets suit the faculty (FY-14).
- **Nothing was built or run against the application.** No runtime file, test or existing document was changed. The D10 kinematics were compared with the published K01 and K05 fixture values only, not with the models' code.

## 13. Corrections in this draft

**Change log.** Draft 1.2, 24 December 2026: compared with the six topic specifications after their audit (commits in the header) and corrected where the plan contradicted them; one value appended to the reference output (share of the shake left at 212°); no gate, approval or owner decision changes, and one question is added (YD-17). Draft 1.1, 24 December 2026: corrected from the findings recorded in sections 5.5 and 7 of the D07 to D12 topic specifications (commits named in the header); no gate, approval or owner decision changes. Draft 1.0, 22 December 2026: first draft.

Each finding was checked against this plan and the reference output, with new values computed in the appended sections of the script where they were needed. "Changed" means the plan's text or numbers changed; "Stands" means the plan was left as it was, for the reason given. 91 rows changed the plan and 20 leave it; the last 7 rows group the findings that are only about a specification's own text or another topic's interface.

| Source and finding | Result | What changed, or why not |
|---|---|---|
| D07 5.5-F1 | Changed | True. The exact angle 211.985° is off a 5° grid (9.29 N and 14.1 N left at 210° and 215°). 6.1 activity 2: 1° steps, and the sentence states the 0.07 N left at 212° |
| D07 5.5-F2 | Changed | Case labels stay as the plan's own; section 6 says the topic specifications number them `<topicId>-Pnnn` |
| D07 5.5-F3 | Changed | Section 6 and YB-7: fixtures come from each topic's full-precision reference |
| D07 5.5-F4 | Changed | Section 6 says the specifications add cases for methods the plan has no example of. The plan's four cases are unchanged |
| D07 5.5-F5 | Changed | YQ3 gives the numeric zero rule |
| D07 5.5-F6 | Changed | YQ1 says what pushes on what, and that the force is the total of the bearings |
| D07 5.5-F7 | Changed | True: activity 3 needed a rest position that no equation set held. Added to YE1; 6.1 gives 122° clockwise (computed for this draft) |
| D07 5.5-F8 | Changed | True: the preset's heaviest mass also has the largest m r. Preset kept; 6.1 heading 10 asks for an item that separates the two |
| D07 5.5-F9 | Changed | YN1 states the proposed reading: a selector is a handle's button equivalent |
| D07 5.5-F10 | Changed | YM3 says each topic specification sets the domains and remaining states |
| D07 5.5-F11 | Changed | 6.1 heading 12 gives the 0.5 drawing-unit "closed" rule. Tolerances for a learner's drawing stay with FY-3 |
| D07 5.5-F12 | Changed | YX1 D07 row |
| D07 5.5-F13 | Stands | The plan gives no place for a learner-built polygon; the specification chooses a construction-first pattern. It stays open with FY-3 and YP2 |
| D08 5.5-F1 | Changed | True (20.5 N and 9.0 N at 210°, 45°). 6.2 activity 3: 1° steps and the residual 2.3 N and 3.4 N |
| D08 5.5-F2 | Changed | As D07 5.5-F2 |
| D08 5.5-F3 | Changed | 6.2 activity 3: one handle with a plane selector |
| D08 5.5-F4 | Changed | YN5: one diagram whose polygon is set by the activity and the plane |
| D08 5.5-F5 | Changed | As D07 5.5-F4 |
| D08 5.5-F6 | Changed | YQ5 gives the reversed arrow for a negative arm |
| D08 5.5-F7 | Changed | YQ3 points to the zero rules and scales |
| D08 5.5-F8 | Changed | True: one lever rule, two claimants. YE2 and YE7 reworded, the overlap recorded under YM1, owner decision YD-15. Also D12 5.5-F20 |
| D08 5.5-F9 | Changed | True: the loads are opposite at every rotor angle, one up and one down only at some. 6.2 activity 1 says "in opposite directions" |
| D08 5.5-F10 | Changed | YM3: planes very close together (315 kg at 1 mm apart, computed) and domains are set in the specification |
| D08 5.5-F11 | Changed | YX1 D08 row |
| D08 5.5-F12 | Changed | True: moving every z with the planes changes nothing. 6.2 heading 12 rewritten |
| D08 5.5-F13 | Changed | 6.2 heading 10: judge U first |
| D09 5.5-F1 | Changed | YN5: one figure set by the activity |
| D09 5.5-F2 | Changed | As D07 5.5-F2 |
| D09 5.5-F3 | Changed | True: with the secondary, the force along the stroke reaches 251 N at c = ½ and 95.4 N at c = 1. 6.3 table, activity 2 and YQ7 name the once-a-turn part |
| D09 5.5-F4 | Changed | True: 410.9 N at 97.4° with every part. 6.3 W1 gives both |
| D09 5.5-F5 | Changed | True: the exact force keeps 0.286 N (six cylinders) and 0.143 N (three). 6.3 table, activity 3 and heading 12 |
| D09 5.5-F6 | Changed | True: the sign is −c P sin θ, as the W1 output already shows. YQ7 |
| D09 5.5-F7 | Changed | YC3 |
| D09 5.5-F8 | Changed | The D08 → D09 link is recorded as open owner decision YD-14 and noted in 6.3 heading 12 and section 7. It is not adopted: the plan's edges are unchanged |
| D09 5.5-F9 | Changed | True: 0.40 % apart at W1's 30° and P1's 45°. 6.3 heading 10. The tolerance itself stays open (FY-5) |
| D09 5.5-F10 | Changed | As D07 5.5-F10 |
| D09 5.5-F11 | Changed | YQ6 |
| D09 5.5-F12 | Changed | True: 53.3 % of P at n = 1.25 (computed). YX1 D09 row |
| D09 5.5-F13 | Changed | 6.3 heading 12: with z mirrored, the couple sizes are unchanged too |
| D09 5.5-F16 | Stands | The specification proceeds on YD-2's recommendation. YD-2 stays open; it now notes this |
| D09 2.7 and request table (V04) | Stands | D09 takes no ownership of the rotating out-of-balance force. The plan already gives it to D07 (section 7) |
| D10 5.5-F1 | Changed | True: rank is lost when coupler and rocker are in one line; crank and coupler in one line is regular. YM3 |
| D10 5.5-F2 | Changed | True: the preset's least \|sin\| is 0.700. 6.4 heading 12 names K01-F18's linkage |
| D10 5.5-F3 | Changed | True: K01-F19 reports `infeasible`. YM3 |
| D10 5.5-F4 | Changed | True: a constant couple does no net work over a turn (1.35 J per swing). 6.4 headings 4 and 6; FY-6 asks whether the load should follow the rocker |
| D10 5.5-F5 | Changed | 6.4 table: slow-turning limit |
| D10 5.5-F6 | Changed | True: K05 outputs no mass-centre acceleration. YM2 |
| D10 5.5-F7 | Stands | Checked: K01's specification gives "At rest" for zero speed in one place and "non-zero" in its input table, and the model rejects 0. It is K01's to mend, not this plan's |
| D10 5.5-F8 | Changed | 6.4 heading 5: the preset carries the crank's 0.15 kg |
| D10 5.5-F9 | Changed | 6.4 activity sentences at three figures (2.95 N·m, not 3.0) |
| D10 5.5-F10 | Changed | 6.4 W1 no longer says "six-step" |
| D10 5.5-F11 | Stands | A property of the plan script's routes, not an error. Appendix B already says the gaps come from finite differences |
| D10 5.5-F12 | Changed | CY-14 records the three tolerances; open with FY-5 |
| D10 5.5-F13 | Changed | As D07 5.5-F2 |
| D10 5.5-F14 | Stands | The plan already keeps D10 on the four-bar (HY-05, YD-3) |
| D10 5.5-F15 | Changed | True: YC3 and YC4 disagreed about D10. YC3 now covers D09 only |
| D10 5.5-F16 | Changed | As D07 5.5-F10 |
| D10 5.5-F17 | Changed | YM5 notes the run adapters in the preview build. YD-13 kept |
| D10 5.5-F18 | Changed | YN5 gives D10's stage on entry |
| D10 5.5-F19 | Changed | YS1 |
| D10 5.5-F33 | Changed | The specification refuses the D part's hand-over of the slider-crank with a heavy rod. YD-3 records it and stays open |
| D11 5.5-F1 | Changed | True: at r = 150 mm the bottom stop holds the sleeve below 184.8 rev/min too. 6.5 activity 2 starts at 175 mm (195.6 to 227.8 rev/min) |
| D11 5.5-F2 | Changed | True: the share is 0.152 at every radius. 6.5 table |
| D11 5.5-F3 | Stands | The specification reproduced all D11 numbers; none changed |
| D11 5.5-F4 | Stands | D11 takes the friction force as a given and calls no F01 function (YM6), as the plan says. The difference from F01's draft is for consolidation |
| D11 5.5-F5 | Changed | 6.5 note: the ratio 3 is not a constant |
| D11 5.5-F6 | Changed | 6.5 table gives the fulcrum radius, 120 mm |
| D11 5.5-F7 | Changed | True: k = 43.9 N/m for 300 rev/min at 90 mm and 260 at 120 mm, and that governor is unstable. YM3 |
| D11 5.5-F8 | Changed | 6.5 heading 12 points to the named states |
| D11 5.5-F9 | Changed | As D07 5.5-F3 |
| D11 5.5-F10 | Changed | As D07 5.5-F2 |
| D11 5.5-F11 | Changed | As D07 5.5-F4 |
| D11 5.5-F12 | Changed | 6.5 activity 1: "the balls move out" |
| D11 5.5-F13 | Changed | True: +0.47 % and −0.31 % (computed). 6.5 note |
| D11 5.5-F14 | Changed | 6.5 note: activity 1's loaded speeds are labelled illustrative |
| D11 5.5-F15 | Changed | Section 6 common controls and 6.5 heading 8: no Play without a motion |
| D11 5.5-F16 | Stands | A sampling rule belongs to the topic specification, which gives one |
| D11 5.5-F17 | Changed | True: 1284 N gives 450.107 to 450.122 rev/min. 6.5 activity 3 button carries the exact preload |
| D11 5.5-F18 | Changed | FY-8 |
| D11 5.5-F19 | Changed | 6.5 heading 12: the controlling-force view is pending FY-8 |
| D11 5.5-F20 | Changed | As D07 5.5-F10 |
| D11 5.5-F21 | Stands | The plan's P1 asks for heights only, which needs no arm length |
| D11 5.5-F22 | Stands | LO4 is a reasoning objective; no number or fixture is needed |
| D11 5.5-F26 | Changed | True for a four-stroke engine: the ripple repeats once a cycle. Section 1 table, 6.5 headings 3 and 11 now say "cycle" |
| D11 1.3 (revision 0.4) | Stands | It says no topic covers the centrifugal clutch. The plan never mentions that clutch, so nothing to change |
| D12 5.5-F1 | Changed | True: for a steady turn at right angles to the spin, or along it, M = Ω × H is the whole couple. YX1 D12 row rewritten |
| D12 5.5-F2 | Changed | True that a released wheel dips and nods (14.5°, 3.82°, 0.957°). 6.6 table and activity 1. The specification first gave 3.1, 0.13 and 0.054 %, which are averages over a fixed 20 s; it now gives the whole-nod figures, 3.2, 0.22 and 0.014 %, as the plan does |
| D12 5.5-F3 | Changed | True: 1080 N sideways, 540 N a bearing, is left out. 6.6 W1 says the loads are downward ones |
| D12 5.5-F4 | Changed | The directions are confirmed; the plan now defines the "front" bearing for the turntable (P2) |
| D12 5.5-F5 | Changed | True: net 68.0 N upward on the front bearing. 6.6 P2 |
| D12 5.5-F6 | Changed | 6.6 LO1 and heading 10 name the precessing wheel |
| D12 5.5-F7 | Changed | As D07 5.5-F2 |
| D12 5.5-F8 | Changed | True: seen from port the bow points left. 6.6 heading 8 uses the view from starboard |
| D12 5.5-F9 | Changed | As D07 5.5-F3 |
| D12 5.5-F10 | Changed | YM3: no spin is `infeasible` |
| D12 5.5-F11 | Changed | YC6 declares the stand frame |
| D12 5.5-F12 | Changed | As D07 5.5-F10 |
| D12 5.5-F13 | Changed | 6.6 activity 3 sentence |
| D12 5.5-F14 | Changed | 6.6 activity 2: 8830 N each going straight |
| D12 5.5-F15 | Changed | As D11 5.5-F15 |
| D12 5.5-F20 | Changed | As D08 5.5-F8: not adopted, owner decision YD-15 |
| Across plans: g | Stands | 9.80665 here and in both other plans; 9.81 in the D11 starter and the friction plan. Open owner decision YD-4 (CY-2) |
| Across plans: inertia J or I | Changed | Recorded as open owner decision YD-16 (CY-3); not settled |
| Across plans: one mode or Guided and Explore | Changed | YD-7 and CY-12 now say the D01 to D06 specifications keep Guided and Explore. Open owner decision; not settled |
| D07 5.5-F14 to F18 | Stands | About the specification's own text, choices and unmeasured values; no plan text involved |
| D08 5.5-F14 to F19 | Stands | F14 to F16 concern how D07's rules carry into D08, F17 to F19 the specification's own text; no plan text involved |
| D09 5.5-F14, F15, F17 | Stands | Requests or notes about D01, K06 and M04; nothing in this plan to change |
| D09 5.5-F18 to F24 | Stands | About the specification's own text, choices and unmeasured values; no plan text involved |
| D10 5.5-F20 to F32 | Stands | About the specification's own items, choices and corrections (F32 already agrees with section 7); no plan text involved |
| D11 5.5-F23 to F25, F27 | Stands | About the specification's own models and values, and D03's sentence of contrast; no plan text involved |
| D12 5.5-F16 to F19, F21 | Stands | About the specification's own scope and choices; no plan text involved |

### Draft 1.2: compared with the audited specifications

These rows are changes made after the table above, and where the two differ these stand.

| Topic | Where | What changed |
|---|---|---|
| D07 | 6.1 activities 1 to 3, worked cases, assessment, take-away | The specification's sentences (both bearings together; 0.0714 N and 0.0266 % at 212°); four arrows solved by components; five placements, choose all that balance; "a stiff disc"; drag or arrow keys for the balance mass |
| D07, D08 | Sections 1 to 5 | Closing side drawn back to the start; scale in drawing units; D08 opens with its polygon drawn; no unique solution for two planes in one place; "Not defined" is the screen's words for `underdetermined` |
| D08 | 6.2 | The couple-sum total is U_z, the couple is in N·m; activity 3 starts with the masses in place and only turns them; exact balance angles in More |
| D09 | 6.3, sections 2 to 4 | LO2 and LO3 as the specification has them; "Two waves"; P1 asks for both forces at 45° and marks them at 0.1 %, and the gap is a share of P; rod mass left out; candidate edges from D01 and D08 named; no two-speed run in D09 |
| D10 | 6.4, section 1 | "At the same crank angle" for the speed-squared rule; LO3 and LO4; no free-body diagram is asked in the assessment; offset force, two-mass model and correction couple recorded as left out (YD-17) |
| D11 | 6.5 | Concepts C2 and C3; activity 2 instruction and observation; D11-P1: the balls rise 19.25 mm (the reference output's label at L393 says "fall"; the value is right and the line is not changed); radius equal to the arm length is also refused |
| D12 | 6.6, section 3 | Bearing forces are sideways when the ship pitches; entry stage is the vehicle or the stand |

Seen while comparing, for the topics' owners: the D07 (activity 2), D08 (activity 3) and D09 (activity 1) specifications give drag and keys but no button for the drag, which Chapter 1 rule X9 asks for.

## Appendix A. Files read

`AGENTS.md`; `SSOT.md` (whole, revision 0.11); `docs/STATUS.md` (22 and 20 December entries, the verified baseline, open requirements and proposals, next permissible work); `docs/PARALLEL_AUTHORING.md`; `docs/REPOSITORY_MAP.md`; `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; the six starters `topics/D07-*` to `topics/D12-*` (`SSOT.md` and `draft/PROMPT.md`); `chapters/CH06-dynamics/README.md`; `chapters/CH06-dynamics/MASTER_PLAN.md` (whole); `chapters/CH06-dynamics/MASTER_PLAN_V01-V05.md` (sections 0 to 6.1 and 7 to appendix B); `chapters/CH02-kinematics/MASTER_PLAN.md` (headings and section 0) and `reference/ch02_reference.py` (head); `topics/K01-relative-velocity-four-bar/SSOT.md` (scope, frame and fixtures); `topics/K05-four-bar-acceleration/SSOT.md` (scope and fixtures); `topics/K06-slider-crank-acceleration/SSOT.md` (scope and equations); `topics/M03-four-bar/SSOT.md` (limits); `topics/M04-single-slider-crank-inversions/SSOT.md` (head); the friction plan on branch `claude/friction-plan-08881d`, `chapters/CH05-friction-drives/MASTER_PLAN.md` (sections 4.2 to 4.4, 6.1 and 11.3), read with `git show` and not checked out.

## Appendix B. Reproducing the numbers

```
cd chapters/CH06-dynamics/reference
py -3.11 -B ch06_d07_d12_reference.py > ch06_d07_d12_reference_output.txt
```

Python 3.11, standard library only (`py -3.11` on this Windows machine, where plain `python` is the Microsoft Store stub; `python3` elsewhere). The script takes no arguments, reads no file and writes only to the console. It needs well under a second.

`[Run]` on 24 December 2026, twice: exit code 0 both times, and the two outputs byte-for-byte identical (591 lines). Lines 1 to 522 are byte-for-byte the output of draft 1.0, so line numbers cited by the topic specifications still hold; lines 523 to 591 are the values added for draft 1.1. The block ending at line 522 lists the largest relative disagreement between the two routes for each of 34 quantities, and the block at the end lists 14 more. By kind (main sections):

| Kind of comparison | Largest relative disagreement |
|---|---|
| Phasor sums against sampled rotating forces (D07, D08, D09 engines) | 5.4 × 10⁻¹⁵ |
| Exact piston force against a five-point second difference (D09) | 3.3 × 10⁻¹⁰ |
| Four-bar speeds and accelerations, closed form against five-point differences (D10) | 3.6 × 10⁻¹⁰ |
| Pin forces, 9 × 9 solve against link-by-link d'Alembert with differenced kinematics (D10) | 5.9 × 10⁻⁹ |
| Driving torque, solve against power balance (D10) | 1.2 × 10⁻⁸ |
| Governor speeds, closed form against virtual work (D11) | 2.6 × 10⁻¹⁰ |
| Gyroscopic couple, cross product against rotating H (D12) | 1.7 × 10⁻¹³ |

In the added block the largest are 1.1 × 10⁻⁷ (D12 dip: closed form against fourth-order time stepping), 1.7 × 10⁻⁹ (D07 rest angle: closed form against a search), 2.4 × 10⁻¹⁰ and below (D09 to D11).

The disagreements above 10⁻¹² all come from finite differences, searches and time stepping, whose step was chosen to balance truncation against rounding; the closed forms themselves agree with each other to rounding. Both routes for each quantity are in one file by one author, which is why FY-12 asks for an independent review.
