# Chapter 2 master plan: Kinematics, velocity and acceleration (K01 to K07)

Draft 1.2 | 18 December 2026 | Proposal for owner and faculty review | Non-normative | Draft 1.1 recorded the owner's decision KD-1. Draft 1.2 records the owner's decision KD-2 (no whole machines; section 0.5) and puts the Plant visit parts on hold; no number, objective or Experiment activity is changed

This document plans Chapter 2 topic by topic: what each topic teaches, what the learner does in the Experiment tab and in the Plant visit, which numbers appear, how each is checked, and the order of the build. It changes no SSOT, gate, approval or code. Nothing in it authorises implementation; the master `SSOT.md` and the gates in `docs/STATUS.md` prevail. Baseline read: `development` at `86cbdc5` (18 December 2026).

## 0. How to read this plan

**0.1 What "Chapter 2" means here.** The repository defines one chapter per topic family (master P2: "an optional chapter SSOT ... one per topic family") and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (`src/shared/catalogue.ts:5`). Chapter 1 is the Mechanisms family (M01 to M08). This plan therefore takes Chapter 2 to be the **Kinematics family, K01 to K07** `[Repo]`. No file in the repository uses the words "Chapter 2", and the syllabus is not approved (`TOPICS.md`: "Formal syllabus approval pending"), so this reading is the repository's own structure and not a syllabus fact. **The owner confirmed it on 18 December 2026 (decision KD-1): Chapter 2 is Kinematics, K01 to K07.** The syllabus itself is still not approved; if it later splits velocity and acceleration into two chapters, sections 6.1 to 6.4 and 6.5 to 6.7 separate cleanly.

**0.2 Evidence tags.** Every fact carries one.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application. Each rate is found by two methods (vector-loop equations and finite differences of position) that agree to 3.5 x 10⁻⁹ for velocities and 6.9 x 10⁻⁷ for accelerations, relative. Output: `reference/ch02_reference_output.txt`. |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard Theory of Machines teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved (Chapter 1 SSOT C0.6). |

**0.3 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository or the project files. No statement below claims to follow them. Which problems, figures and notation the notes use for K01 to K07 is a faculty item (section 11). No textbook was open.

**0.4 What this plan does not do.** It writes no lesson text for release, builds nothing, and approves nothing. Wording shown in quotation marks is draft `[New]` wording so that nothing is left to be invented during the build; faculty may change every sentence.

**0.5 Owner direction of 18 December 2026 (13:29 UTC): basic mechanisms only.** The owner decided KD-2 against this plan's recommendation. The Chapter 2 Plant visit is **not** to show the whole Chapter 1 machines, because the entire machine may dilute the core ideas of velocity and acceleration. It is to be a **new experience built on the basic mechanisms only**: pedagogically the best available, technically accurate, best in class for interface and experience, and simple, planned topic by topic. Before the replan the owner wants suggestions from other AI systems; the self-contained prompt for that is [`OUTSIDE_REVIEW_PROMPT.md`](OUTSIDE_REVIEW_PROMPT.md). What the new Plant visit is (a bay of bare rigs, a second 2D experience, or something else) is **open**; this draft proposes nothing in its place, so that the outside answers are not steered.

Until the replan, read the rest of this document as follows.

| Part | State after the owner's direction |
|---|---|
| Topics K01 to K07, their order, objectives, wrong ideas, science, sign convention (headings 1 to 6 of each topic in section 6) | Stand |
| Section 1: the paragraph "The one design decision that shapes everything" and the column "Machine (existing station)" | **Superseded** |
| Section 3, the six design principles | Stand as positions to be tested; read "machine" as "mechanism". They are item 8 of the outside prompt, offered for criticism |
| Preset link lengths, declared speeds and every `[Derived]` number | Stand. They are properties of the mechanism (four-bar 30/60/70/80 mm, slider-crank 40/140 mm, crank and slotted lever 200/100/180/270 mm), not of the machine that was drawn around it. Read "beam engine", "engine", "shaper" and "toggle clamp" in a table of numbers as the name of that mechanism's preset. KD-7 (speeds) is still open |
| Experiment activities (heading 7 of each topic), solved problems, assessment blueprint, recap | Stand. The Experiment was already the bare mechanism in 2D |
| Rules KN, KV, KC, KM; KS2 to KS6; quality bar (section 9) | Stand as proposals; KS2, KS5 and KS6 are re-read in the replan |
| Rule KS1 (second visit, same machines) | **Superseded** |
| Plant visit tables (heading 8 of each topic): the "Machine" row and every sentence that names a machine or a machine part (beam, piston, ram, handle, jaw) | **On hold.** The question, the wrong idea and the numbers stand; the scene, the action and the wording are replanned on the basic mechanism |
| Chapter level 7.2 (order by machine), 7.3 (plant map row "Second visit"), 7.4 (transfer budget equal to the machine's) | **Superseded**; KD-4 falls away |
| Build sequence: dependencies X-1, X-3 and X-5, pull request CK-4, the station slices (e) and CK-40 | **On hold.** They were sized for overlays on existing scenes. A new scene per mechanism is new work that is not estimated here |
| Risks (section 10) that concern reused machines | To be rewritten in the replan |

Next step: the owner collects outside answers with the prompt; each claim in them is checked against `reference/ch02_reference.py`; then section 4.4, heading 8 of each topic, and sections 1, 7 and 8 are rewritten topic by topic.

## 1. The chapter in one page

**The chapter's question.** Chapter 1 asked "how does it move?". Chapter 2 asks "**how fast, and how quickly does that change?**" for the same machines.

**The one design decision that shapes everything.** *Superseded by the owner's decision of 18 December 2026 (section 0.5): no whole machines. Kept for the record.* The learner goes back to machines already met in Chapter 1 and this time carries instruments: an arrow that shows a point's velocity, and later a second arrow that shows its acceleration. No new machine has to be understood first, so all attention goes to the new idea. The same four machines carry all seven topics.

| No. | ID | Title `[Repo]` | The learner's question `[New]` | Machine (existing station) | The one idea | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|---|
| 2.1 | K01 | Relative velocity: four-bar | The crank turns steadily. How fast is the beam end going? | Beam engine (station 3) | A point on a turning link moves at right angles to the link; the three velocities close a triangle | "The far end moves at the crank's speed" |
| 2.2 | K02 | Slider-crank velocity | Where is the piston fastest? | Engine (station 4) | The piston stops at both ends and is fastest just before the quarter turn | "Fastest at mid-stroke" and "never faster than the crank pin" |
| 2.3 | K03 | Compound linkage velocity | How much faster is the tool on the return? | Shaper (station 5) | Speed is passed from link to link; at a sliding joint only the part across the slot is passed on | "A steady crank gives the same ram speed both ways" |
| 2.4 | K04 | Instantaneous centres | Why does the jaw stop while the handle still moves? | Toggle clamp (station 7) | At any instant a moving link turns about one point; one crossing point gives a speed ratio | "A centre of rotation must be a real pin" |
| 2.5 | K05 | Four-bar acceleration | The beam end stops for an instant. Is its acceleration zero? | Beam engine (station 3) | Acceleration has a part toward the pivot and a part along the path | "No speed means no acceleration"; "steady speed means no acceleration" |
| 2.6 | K06 | Slider-crank acceleration | Where is the piston's acceleration greatest? | Engine (station 4) | Greatest at the ends of the stroke, and not the same at the two ends | "Acceleration is greatest where speed is greatest" |
| 2.7 | K07 | Coriolis acceleration | When does the Coriolis part appear, and which way does it point? | Shaper (station 5) | It appears only when a point slides along a turning link: 2 x angular speed x sliding speed, across the slot | "It appears whenever something rotates" |

Display numbers 2.1 to 2.7 are labels `[New]`; stable IDs stay K01 to K07.

**Headline numbers the learner will discover** (all `[Derived]`, section 6 gives the cases):

- Beam engine at 10 rad/s: the crank pin always moves at 0.30 m/s, the beam end between 0 and 0.43 m/s. It stops twice a turn. Where it stops its acceleration is 1.52 m/s² at one end of the swing and 5.28 m/s² at the other.
- Engine at 100 rad/s: the piston is fastest at 75° of crank turn, 4.16 m/s, a little faster than the crank pin (4.00 m/s). Its acceleration is 514 m/s² at the outer end and 286 m/s² at the crank end, and zero where it is fastest.
- Shaper at 30 rev/min: the return takes half the time of the cut, but the tool's top speed on the return is three times its top speed on the cut (0.57 against 0.19 m/s).
- Toggle clamp: the arm's speed is the handle's speed times one ratio of two distances, and that ratio falls to zero as the three pins line up.
- Shaper: the Coriolis part vanishes four times in every turn, and reversing the motor does not change it.

## 2. What exists today, and what is missing

### 2.1 Audit of the repository `[Repo]`

| Item | State at `86cbdc5` |
|---|---|
| Topic SSOTs | Seven starters, `topics/K01-*` to `topics/K07-*`, each 3.7 to 3.9 KB, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)". Each has six short sections that mostly instruct a future author ("Derive 2 to 4 observable objectives ...") |
| Topic code | None. No `topic.ts`, model, lesson or test in any K folder; `assets/`, `reference/`, `tests/` hold a README each |
| Authoring prompts | `topics/K0x-*/draft/PROMPT.md`, one per topic, for the parallel-authoring protocol of 4 December 2026 |
| Chapter SSOT or plan | None for Kinematics. `chapters/` holds Chapter 1 only |
| Chapter 1 rules | Scoped to Chapter 1 ("This file governs Chapter 1 only", Chapter 1 SSOT CS8). They do not yet apply to K topics |
| Machines usable for K stations | Beam engine (M03), engine (M04), shaper (M05), toggle clamp (M07), each with a pure position model. The beam engine, engine and clamp have a hand-drag grip (phase 2, `src/shared/plant/TurnGrab.tsx`); the shaper has part picking and no crank grip |
| Shared parts for arrows or constructions | None. `src/shared/ui/` has `Button`, `Panel`, `Playback`, `Workspace` only |
| Master queue | Q3 orders the K topics K01, K02, K05, K06, then D01 to D03, then K04, K03, K07. Master W4: "K01 introduces graphical construction" |

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| G-01 | Every starter says "Propose 2d-only". The owner's direction since 15 December is two experiential tabs with a Plant visit | Starter section 4; Chapter 1 SSOT 9A | Section 4, rule KS1: Experiment `2d-only`, Plant visit `3d-primary` on an existing machine |
| G-02 | The starters name no machine, preset, speed or learner sentence | All seven | Section 6 fixes each |
| G-03 | The seven candidate hand-checks in the starters (section 5 of each) are all correct. K01: ω3 = -2, ω4 = -2 rad/s, v_B = (0.2, 0) m/s. K02: -0.5 m/s, rod not turning. K03: (0.1, 0.6) m/s. K04: six centres, 0.30 m/s. K05: (-1.6, 0.3) m/s². K06: -6.6666667 m/s². K07: +1.2 j m/s² | `[Derived]` output blocks "K01 starter hand-check" and "Starter hand-checks of K02 to K07" | Kept as fixtures K01-F0 to K07-F0; each starter now records the run (section 7 of each) |
| G-04 | K07's starter lists prerequisites K02 and K05. The Coriolis part arises at the sliding block of the slotted lever, which is M05 and K03 | Starter K07 section 1; section 6.7 here | Proposed prerequisites K03 and K05 (KD-6) |
| G-05 | K07's driving task is "Predict direction for reversal of rotation". On a mechanism driven at constant speed, reversing the input reverses both the link's turning and the sliding, so the Coriolis part does not change | `[Derived]`: +0.3692 m/s² forward and reversed at 30°; -0.7591 both ways at 300° | The reversal task is set on a plain turning arm where turning and sliding are chosen separately (6.7, activity 1); the shaper shows the "no change" result as a what-if |
| G-06 | K02 and K06 name "rubbing speed" and "nonconstant input speed" with no values | Starters | Covered in Solved problems with new numbers (6.2, 6.5, 6.6); not in the Experiment |
| G-07 | K03's "six-bar/toggle/offset slider" names three mechanisms and builds none. Only the shaper drive exists as a model | Starter K03; `topics/M05-*/model.ts` | K03 is planned on the shaper drive. A pin-jointed six-bar is **not designed in this plan** and waits on faculty item FK-3 |
| G-08 | The M05 Experiment and station turn opposite ways (Chapter 1 audit A-13, open as P2-5) | `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md:80` | Must be closed before K03 or K07, where direction is the lesson (section 8, dependency X-2) |
| G-09 | 35 of 48 written sections of M02 to M08 are "not written yet" (audit A-17) | Same audit, summary item 3 | Section 9: a K topic is not done until all six sections are written |
| G-10 | No Chapter 1 station shows a speed or an acceleration (PV14 held everywhere), so no existing sentence has to be withdrawn | Same audit, summary item 5 | None |

## 3. Design principles for this chapter

The nine principles of the Chapter 1 master plan (section 3 there) carry over unchanged. Chapter 2 adds six, each a design position to be tested with students, not evidence of learning.

1. **The arrow lives on the machine first.** A velocity is drawn at the point it belongs to, on the moving machine, before any separate diagram appears.
2. **The diagram is made from the machine's own arrows.** "Collect the arrows" slides the same arrows, without turning or stretching them, to one starting point. The learner sees the velocity triangle being made instead of being told it exists.
3. **One kind of arrow per screen on entry.** Velocity screens show no acceleration. Acceleration screens show velocity only on request.
4. **A fixed, printed scale.** An arrow's length is its size. The scale never changes silently, so "twice as long" always means "twice as fast".
5. **Extremes are found, not announced.** A hold mark keeps the longest arrow seen so far, so the learner discovers where the piston is fastest by looking for it.
6. **Draw it yourself before the exam asks you to.** The scaled construction is the examination skill `[Memory]`. Each graphical topic ends with the learner building the diagram step by step, unmarked in the Experiment and with feedback in Solved problems (master L3).

## 4. Proposed chapter rules

These become `chapters/CH02-kinematics/SSOT.md` if the owner approves (build item CK-1). Until then they are proposals.

### 4.1 Structure

**KN1. Same structure as Chapter 1.** Chapter 1 SSOT clauses N1 to N8 (seven destinations, routes, labels, section bar, free movement, cross-links, chapter level, no placeholder tab), X1 to X10 (clutter budget, one vocabulary, one model, safe exploration, optional unmarked guess, progress, no scores, paused entry, equivalent input, wording), V1 to V8 (Experiment anatomy) and PV1 to PV15 (Plant visit, fallback ladder, asset rules, teaching loop) apply to K01 to K07, with only the changes listed in 4.2 to 4.5.

**KN2. Routes.** `#/lab/K0x/<section>` as today; Plant visit at `#/lab/K0x/experiment?sub=plant`; chapter page at `#/chapter/K` (the pattern of Chapter 1 SSOT amendment AM-17). The 52-topic and 312-route counts do not change.

**KN3. Order.** Display order K01 to K07. Build order follows master Q3 (section 8).

### 4.2 Vectors (new)

**KV1. Four arrow kinds, each with a line pattern and a letter as well as a colour** (master U6: colour is never the only cue).

| Kind | Letter on the arrow | Pattern | Used in |
|---|---|---|---|
| Velocity | v | Solid, filled head | K01 to K04, on request in K05 to K07 |
| Acceleration toward the pivot (normal) | n | Solid, open head | K05 to K07 |
| Acceleration along the path (tangential) | t | Dashed, open head | K05 to K07 |
| Coriolis part | c | Double line, open head | K07 |

The sliding velocity and sliding acceleration of K03 and K07 use the velocity and tangential patterns with the letter s. Colour tokens are chosen from master U3 at build time and checked for contrast in both themes.

**KV2. Fixed scale.** Each activity and each station has one velocity scale and one acceleration scale, chosen so that the longest arrow over the full cycle of every case offered there is 30 percent of the shorter side of the stage. The scale is printed as a bar with its value (for example "0.1 m/s"). It does not change when the learner picks a what-if; that is how "twice the speed" visibly doubles every arrow.

**KV3. Position.** An arrow starts at the point it describes and moves with it. A zero vector is drawn as a ring at the point with the text "0", never as nothing.

**KV4. Collect the arrows.** The move from machine to diagram is a pure translation of each arrow to a common start point, 600 ms, replaced by a cut under reduced motion. Lengths and directions do not change during it. The diagram's sides keep the colours and letters of the arrows they came from.

**KV5. Declared speed.** Every preset states one constant input speed. Arrows show the velocity and acceleration the point has **at that speed in the present position**. They do not depend on how fast the learner drags the crank, and Play is slowed for viewing; the text beside the scale bar says so ("Shown for a crank speed of 10 rad/s"). This keeps Chapter 1 rule V5 (a manual drag is not a timing measurement).

**KV6. Sign convention `K-xy-ccw-v1`.** x to the right, y up, angles and angular rates counter-clockwise positive, SI units in the model. Learner sentences give sizes with direction in words ("toward the crank shaft", "clockwise"), not signed numbers. Signed values appear only in More and in Solved problems.

**KV7. Rounding.** Speeds in m/s to two decimals. Accelerations in m/s² to three significant figures below 1000 and to the whole number from 1000 up. Angular speeds in rad/s to two decimals. Angular accelerations in rad/s² to three significant figures. Angles to whole degrees in sentences and one decimal in More. Ratios to two decimals. Every displayed number is formatted from the model's value at display time; no sentence contains a typed-in result.

**KV8. Numbers on entry (the X1 exception).** X1 allows "an explicitly justified essential value". In this chapter the quantity the question is about is essential, so the outcome line may carry at most two numbers with units. Everything else (tables, equations, other points) stays in More.

**KV9. Singular positions.** Where the rate equations have no unique solution (the 2 x 2 system's determinant is zero), no arrow is invented: the model returns `singular`, the arrows of the affected link are hidden, and one sentence says why. None of the presets in section 6 reaches such a position `[Derived]`; the rule covers later cases.

### 4.3 Constructions (master L3 applied)

**KC1. Where.** Experiment activity 3 of K01 and K05 (unmarked, free retry). Solved problems of K01, K02, K03, K05, K06, K07 (guided, with feedback per step). Assessment (marked on geometry).

**KC2. Tools, and no others.** Draw a vector of known size and direction from a point. Draw a line through a point parallel to, or at right angles to, a chosen link. Mark the crossing of two lines. Measure a side. Undo and redo. Each tool has a keyboard and form equivalent: choose the start point, choose "parallel to" or "at right angles to" and the link from lists, type a length.

**KC3. One step at a time.** The construction offers the next step's tool only. A wrong choice of direction is not corrected silently: the line is drawn as chosen, the triangle fails to close or closes at the wrong point, and the comparison with the model shows by how much.

**KC4. Marking rule (Assessment only).** A direction is accepted within 2°. A length is accepted within 3 percent of the largest vector of the diagram. A measured answer is accepted within 5 percent; a calculated answer within 2 percent. Geometry is marked, never pixels.

### 4.4 Stations (changes to PV1 to PV15)

**KS1. Second visit, same machines.** *Superseded by the owner's decision of 18 December 2026 (section 0.5): no whole machines. Kept for the record.* A K station is an existing Chapter 1 machine with a new overlay. It reuses that machine's scene, casting, room plate and environment files without change, as station 1 already reuses the engine of station 4 (`topics/M01-links-joints/Plant.tsx:15-18` `[Repo]`). A K station adds no casting, texture or room file.

**KS2. Instruments.** Three overlay parts, built in code: an arrow at a point (KV1 to KV3), a hold mark that keeps the largest value seen so far in the present case, and a pair of ticks on the crank circle where a chosen quantity is zero. They are annotations, not machine parts, so R3 (real part shapes) does not apply to them; they are never drawn so as to look like part of the machine.

**KS3. Loop.** PV15 without change: one question on arrival, an optional unmarked guess from three options, one hands-on action, one outcome line from the model, a reason with the equation on request, and a "What did you learn" line after the station's cases.

**KS4. Truthfulness (PV14 extended).** The stations of this chapter show speeds and accelerations of an ideal rigid model at a declared constant input speed. They state no force, load, stress, power, wear or comfort. An acceleration may be compared with standard gravity (9.80665 m/s²) as a size only.

**KS5. Without 3D.** The Poster rung is the 2D schematic of the same model with the same arrows, question, guess, cases and outcome (as the Chapter 1 stations do today, audit C-07). Every station is complete there.

**KS6. Cases.** At most three what-if cards per station (X1). "Twice the speed" is allowed as one of them in every station because it carries the two scaling ideas of the chapter (velocity doubles, acceleration becomes four times).

### 4.5 Models

**KM1. One owner per equation set** (master P2, A3).

| Owner | Owns | Consumes (public API only) |
|---|---|---|
| K01 | Four-bar velocities: ω3, ω4, point velocities, velocity image | M03 `queryAt` |
| K02 | Slider-crank velocities: piston velocity, rod angular velocity, rubbing speeds | M04 `queryAt` |
| K03 | Slotted-lever velocities: sliding and across-slot parts, lever and rod angular velocity, ram velocity | M05 `cslRun`, `cslPose` |
| K04 | Centres: location by inspection and by the three-centres rule, ratios | M03, M04, M07 poses; K01 and K02 for cross-checks in tests only |
| K05 | Four-bar accelerations | K01 |
| K06 | Slider-crank accelerations, exact and short formula | K02 |
| K07 | Slotted-lever accelerations including the Coriolis part; the plain turning arm | K03 |

The graph is acyclic. No K model recomputes a position: each calls the M model and differentiates in closed form. No renderer, sentence or marking rule computes a rate.

**KM2. Closed form only.** Every rate is the solution of a 2 x 2 linear system or an explicit formula. No numerical differentiation, root search or time stepping runs in the application. Peak values over a turn are found on a fixed grid of 3600 crank positions followed by a golden-section refinement, bounded at 200 iterations, computed once per case and cached.

**KM3. Fixtures.** Each topic's `tests/reference.json` is cut from `reference/ch02_reference_output.txt`, which was produced without the application's code (master: "never derive fixtures from eventual production model"). Model tests compare against it at 1 x 10⁻⁹ relative to the natural scale (r ω for velocities, r ω² for accelerations).

## 5. Shared parts to build once

| Part | Where | What it accepts | Used by | Notes |
|---|---|---|---|---|
| Arrow kit (2D) | `src/shared/vectors/` | Start point, vector, kind, scale. No physics | All seven Experiments, all Poster rungs | SVG. Includes the scale bar, the zero ring, the hold mark and Collect the arrows (KV2 to KV4) |
| Diagram view | `src/shared/vectors/` | A list of vectors with head-to-tail order | K01, K02, K03, K05, K06, K07 | Read-only polygon made by Collect the arrows |
| Construction kit | `src/shared/construction/` | Points, links, allowed tools, target geometry | K01, K02, K03, K05, K06, K07 | Master L3; KC1 to KC4. Master W4 already assigns this to K01 |
| Instruments (3D) | `src/shared/plant/instruments/` | The same vector data | All seven stations | Code-built arrow, hold mark, zero ticks (KS2). No new dependency: `three` and React Three Fiber as installed |
| Kinematic session | Topic-local stores first; extract only on real reuse (master A3) | Case, crank angle, declared speed | Each topic | Shares case and angle between Experiment and station (N6), as `engineSession` does today |

No new npm dependency is proposed anywhere in this plan.

## 6. Topic plans

Every topic below uses the same twelve headings so that nothing is specified in one topic and assumed in another. Sentences in quotation marks are draft `[New]`. Numbers are `[Derived]` unless tagged otherwise. Symbols: O2 crank shaft, A crank pin, B the next joint, ω angular velocity, α angular acceleration.

Common to all seven:

- **Sections.** Overview, Concepts, Experiment, Plant visit, Solved problems, Assessment, Recap (KN1).
- **Policy.** Experiment `2d-only`; Plant visit `3d-primary` with the Poster rung of KS5.
- **Controls in the Experiment.** Play, Reset this, one activity action, More, Next (V2: five at most).
- **Difficulty and time.** `intermediate`; 45 minutes estimated `[New]`, to be replaced by a measured figure from the student test (section 9).
- **Assessment size.** Two unseen items per objective, free retry, feedback per item, marking by KC4. The items themselves are **not written in this plan**; they are written with the topic SSOT (build slice a) from new parameter sets run through the reference script.

---

### 6.1 K01 Relative velocity: four-bar (2.1)

**1. Identity.** Prerequisite M03. Owns four-bar velocity (KM1). First topic to use the arrow kit and the construction kit.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | State the direction (at right angles to the link) and size (ω x radius) of the velocity of a point on a link that turns about a fixed pivot |
| LO2 | Build the velocity triangle of a four-bar to scale from v_B = v_A + v_BA, with v_BA at right angles to AB, and read v_B, ω3 and ω4 from it |
| LO3 | Explain that doubling the crank speed doubles every velocity and leaves the triangle's shape unchanged |
| LO4 | Find the velocity of any point on the rod from the velocity image |

**3. Wrong ideas addressed `[Memory]`.** (a) The far end moves at the crank pin's speed. (b) The relative velocity of B about A lies along AB. (c) The velocity triangle is a picture of the mechanism. (d) All points of one link have the same velocity.

**4. Science.** Positions from M03. With r_BA = B - A, r_BO4 = B - O4 and k x (x, y) = (-y, x):

- v_A = ω2 k x r_AO2, size ω2 a.
- v_A + ω3 k x r_BA = ω4 k x r_BO4: two scalar equations, unknowns ω3, ω4.
- v_B = ω4 k x r_BO4; v_BA = ω3 k x r_BA; a point P on AB at fraction u from A has v_P = v_A + u v_BA (the velocity image).
- Status `singular` when r_BA is parallel to r_BO4 (KV9). Not reached by the two presets below `[Derived]`.

**5. Preset and reference numbers.** Beam-engine four-bar of station 3: crank 30, rod 60, beam 70, frame 80 mm (30, 60, 70, 80 is the Chapter 1 source case; `topics/M03-four-bar/station.ts`), branch as the station, start at 60°. Declared crank speed 10 rad/s counter-clockwise `[New]`.

| Crank angle | v_A (m/s) | v_B (m/s) | v_BA (m/s) | ω3 (rad/s) | ω4 (rad/s) |
|---|---|---|---|---|---|
| 0° | 0.30 | 0.42 | 0.36 | -6.00 | -6.00 |
| 30° | 0.30 | 0.34 | 0.07 | -1.13 | -4.84 |
| 60° (start) | 0.30 | 0.18 | 0.17 | +2.85 | -2.62 |
| 90° | 0.30 | 0.08 | 0.28 | +4.63 | -1.14 |
| 120° | 0.30 | 0.00 | 0.30 | +5.00 | 0.00 |
| 180° | 0.30 | 0.19 | 0.16 | +2.73 | +2.73 |
| 240° | 0.30 | 0.30 | 0.04 | -0.67 | +4.33 |
| 300° | 0.30 | 0.10 | 0.24 | -4.08 | +1.40 |

Over one turn: the beam end stops at 120.00° and 311.81° (crank and rod in one line). Its greatest speed is 0.43 m/s at 5.48° one way and 0.30 m/s at 236.12° the other. The crank turns 191.81° while the beam swings one way and 168.19° the other. With the 40 mm crank the greatest beam-end speed is 0.70 m/s. Rod midpoint at 60°: 0.23 m/s. At 20 rad/s and 60°: v_B = 0.3674 m/s, exactly twice 0.1837.

**6. Overview and Concepts (blocks to write, in order).** Overview: the beam engine, one question ("The crank turns steadily. Does the beam?"). Concepts: C1 speed of a point on a turning link, with ω = 2πN/60; C2 direction at right angles, and why (the link cannot stretch); C3 relative velocity in words, then v_B = v_A + v_BA; C4 the velocity triangle, side by side with the linkage; C5 reading ω3 and ω4 from the triangle; C6 velocity image; C7 what changes with speed and what does not.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | See the speed arrows | "Turn the blue crank and watch the two arrows." | Crank pin; Play | "Each arrow stays at right angles to its own link. Pin A always moves at 0.30 m/s. The beam end B changes between 0 and 0.43 m/s." | Table of the five quantities; "Why at right angles?" |
| 2 | Collect the arrows | "Press Collect the arrows." | Crank pin; action button Collect the arrows | "The arrows close a triangle. The third side is how B moves as seen from A, and it is at right angles to the rod." | v_B = v_A + v_BA; Add a point on the rod (velocity image) |
| 3 | Build the triangle | "Draw the velocity of A, then the two lines that fix B." | Construction tools (KC2); action button Compare | "Your triangle gives v_B = {measured} m/s. The model gives {exact} m/s." | Steps as text; ω3 = v_BA / AB, ω4 = v_B / O4B |

**8. Plant visit: station 2.1, Beam engine house, speed.**

| Element | Content |
|---|---|
| Machine | Station 3 beam engine, unchanged (KS1) |
| Question on arrival | "The crank turns steadily. Does the beam end ever stop?" |
| Guess (unmarked) | Never / Once in a turn / Twice in a turn |
| Hands-on action | Turn the crank by its pin, or Play. A velocity arrow rides on the beam end with a hold mark each way |
| Outcome line | "The beam end stops twice in each turn, where the crank and the rod fall in one line. In between it reaches 0.43 m/s one way and 0.30 m/s the other." |
| What-if cards | Twice the speed: "Every arrow is twice as long. The places where the beam end stops have not moved." Longer crank, 40 mm: "The beam end now reaches 0.70 m/s." |
| On request | Show the triangle: the velocity triangle beside the machine, with v_B = v_A + v_BA |
| What did you learn (draft) | "A point on a turning link moves at right angles to the link, at angular speed times radius. A steady crank does not give a steady beam: the beam end's speed follows the velocity triangle and falls to zero when crank and rod are in line." |
| Not offered | The 60 mm crank of station 3: it does not turn fully, and at its limits the speed ratio is not defined (KV9) |

**9. Solved problems (new numbers; W worked, P practice).**

| ID | Given | Answers |
|---|---|---|
| K01-W1 | Station linkage, crank at 30°, 120 rev/min (12.57 rad/s) | v_A 0.38, v_B 0.43, v_BA 0.09 m/s; ω3 -1.42, ω4 -6.08 rad/s |
| K01-W2 | Crank 50, rod 120, rocker 100, frame 150 mm; 45°; 8 rad/s; B above the frame line | v_A 0.40, v_B 0.10, v_BA 0.35 m/s; ω3 -2.91, ω4 +0.98 rad/s |
| K01-P1 | 40, 110, 80, 120 mm; 70°; 12 rad/s; B above the frame line | v_A 0.48, v_B 0.37, v_BA 0.20 m/s; ω3 -1.84, ω4 +4.68 rad/s |
| K01-P2 | 60, 150, 90, 160 mm; 300°; 90 rev/min; B above the frame line | v_A 0.57, v_B 0.55, v_BA 0.04 m/s; ω3 +0.27, ω4 -6.09 rad/s |

W1 teaches the rev/min conversion. Each is solved twice in the lesson: by construction and by the two equations.

**10. Assessment blueprint.** LO1: pick the correct arrow at a marked point from four; give its size. LO2: complete a part-built triangle; read ω4. LO3: predict a value after a speed change without recalculating. LO4: mark the rod point's velocity on a given triangle.

**11. Recap.** Take-away (draft): "Velocities of points on rigid links close a triangle whose sides are at right angles to the links." Read-the-arrows item for the chapter page: four arrows drawn at B, one correct.

**12. Tests and open items.** Model against K01 fixtures (table above, four problems, starter check K01-F0). Property tests: v_BA is at right angles to AB at 3600 positions; doubling ω2 doubles every output. Sentence tests: every number in a sentence equals the formatted model value. Open: FK-1 (declared speed), FK-2 (notation), FK-4 (problem set against the notes).

---

### 6.2 K02 Slider-crank velocity (2.2)

**1. Identity.** Prerequisites M04, K01. Owns slider-crank velocity (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Build the velocity triangle of a slider-crank (pin velocity at right angles to the crank, piston velocity along the stroke, relative velocity at right angles to the rod) and read the piston speed and the rod's angular speed |
| LO2 | Say where the piston's speed is zero and where it is greatest, and why the greatest is neither at mid-stroke nor exactly at the quarter turn |
| LO3 | Calculate the piston speed from the formula for a given crank angle and speed in rev/min |
| LO4 | Calculate the rubbing speed at a pin from its radius and the relative angular speed of the two links it joins |

**3. Wrong ideas addressed `[Memory]`.** (a) The piston is fastest in the middle of its stroke. (b) The piston can never move faster than the crank pin. (c) The piston is fastest at the quarter turn. (d) The piston moves like the crank pin's shadow, the same going out as coming back.

**4. Science.** In-line slider-crank, crank r, rod l, n = l / r, crank angle θ from the outer dead centre, piston position x from the crank shaft.

- x = r cos θ + √(l² - r² sin² θ).
- Piston velocity (negative is toward the crank shaft): v = -r ω [sin θ + sin θ cos θ / √(n² - sin² θ)].
- Rod angular velocity: ω3 = -ω cos θ / √(n² - sin² θ).
- Short formula `[Memory]`: v ≈ -r ω (sin θ + sin 2θ / 2n). Its largest error over a turn is 0.40 percent of r ω for n = 3.5.
- Rubbing speed at a pin of radius ρ joining links i and j: ρ |ωi - ωj|.

The three closed forms agree with the loop solution to 7 x 10⁻¹⁶ over a turn `[Derived]`.

**5. Preset and reference numbers.** Engine of station 4: crank 40, rod 140 mm (n = 3.5), in line, start at 60° (`topics/M04-*/station.ts`). Declared speed 100 rad/s `[New]` (about 955 rev/min).

| Crank angle | Piston position (mm) | Piston speed (m/s) | Rod ω3 (rad/s) |
|---|---|---|---|
| 0° | 180.0 | 0.00 | -28.57 |
| 30° | 173.2 | 2.50 | -25.00 |
| 45° | 165.4 | 3.41 | -20.63 |
| 60° (start) | 155.6 | 3.97 | -14.74 |
| 90° | 134.2 | 4.00 | 0.00 |
| 120° | 115.6 | 2.95 | +14.74 |
| 180° | 100.0 | 0.00 | +28.57 |

The crank pin moves at 4.00 m/s throughout. Greatest piston speed, and where:

| Crank | Greatest piston speed (m/s) | As a multiple of the pin's speed | Crank angle | Angle between crank and rod there | Piston's place in the stroke, from the outer end |
|---|---|---|---|---|---|
| 30 mm | 3.07 | 1.02 | 78.40° | 89.48° | 45.1 % |
| 40 mm | 4.16 | 1.04 | 75.14° | 88.83° | 44.0 % |
| 50 mm | 5.31 | 1.06 | 72.26° | 87.85° | 43.1 % |

At the quarter turn the piston's speed equals the pin's speed exactly and the rod is not turning (ω3 = 0). At 200 rad/s with the 40 mm crank the greatest speed is 8.32 m/s at the same angle.

**6. Overview and Concepts.** Overview: the engine, one question ("Is the piston fastest in the middle?"). Concepts: C1 the three known directions; C2 the triangle; C3 the rod's angular speed and why it is zero at the quarter turn; C4 the formula and the short formula, and when the short one is good enough; C5 rev/min to rad/s; C6 rubbing speed at the crank pin and the piston pin.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Watch the piston's speed | "Turn the crank and watch the piston's arrow." | Crank pin; Play | "The piston stops at both ends of its stroke. The crank pin never changes speed." | Table; Collect the arrows |
| 2 | Find the fastest point | "Turn the crank until the piston's arrow is longest." | Crank pin; a hold mark keeps the longest arrow; action button Clear the mark | "Fastest at 75° of crank turn: 4.16 m/s, a little faster than the crank pin (4.00 m/s). The rod is then almost at right angles to the crank." Shown once the crank has been within 2° of the peak | The formula; "Why faster than the pin?": piston speed = ω x OM, where M is the point where the rod's line meets the line through the crank shaft at right angles to the stroke; OM is longest, 41.6 mm, at 75° |
| 3 | Build the triangle | "Draw the pin's velocity, then the two lines that fix the piston's." | Construction tools; Compare | "Your triangle gives {measured} m/s. The model gives {exact} m/s." | Steps as text |

**8. Plant visit: station 2.2, Engine house, speed.**

| Element | Content |
|---|---|
| Machine | Station 4 engine, unchanged |
| Question | "Start with the piston at its outer end and turn the crank. When is the piston moving fastest?" |
| Guess | Before the crank's quarter turn / Exactly at the quarter turn / After the quarter turn |
| Action | Turn the crank by hand, or Play. Arrow on the piston, hold mark, crank-angle readout |
| Outcome | "Fastest at 75°, before the quarter turn: 4.16 m/s. At the quarter turn the piston moves at exactly the crank pin's speed, 4.00 m/s." |
| What-if cards | Longer crank, 50 mm: "Fastest at 72°: 5.31 m/s." Shorter crank, 30 mm: "Fastest at 78°: 3.07 m/s." Twice the speed: "Fastest at the same place: 8.32 m/s." |
| On request | Show the triangle |
| What did you learn (draft) | "The piston stops at each end of its stroke and is fastest just before the crank's quarter turn, where the rod is nearly square to the crank. A longer crank moves that point earlier and raises the speed." |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K02-W1 | Station engine, crank at 45°, 1200 rev/min (125.66 rad/s) | Pin 5.03 m/s; piston 4.29 m/s toward the crank shaft; ω3 25.92 rad/s clockwise |
| K02-W2 | Crank 60, rod 240 mm; 60°; 300 rev/min; crank pin 30 mm diameter, piston pin 20 mm diameter | Pin 1.88 m/s; piston 1.84 m/s; ω3 4.02 rad/s clockwise; rubbing speed 0.53 m/s at the crank pin (relative angular speed 35.44 rad/s) and 0.04 m/s at the piston pin |
| K02-P1 | Crank 50, rod 200 mm; 120°; 40 rad/s | Pin 2.00 m/s; piston 1.51 m/s toward the crank shaft; ω3 5.12 rad/s counter-clockwise |
| K02-P2 | Crank 75, rod 300 mm; 30°; 600 rev/min | Pin 4.71 m/s; piston 2.87 m/s; ω3 13.71 rad/s clockwise |

**10. Assessment blueprint.** LO1: complete the triangle, read ω3. LO2: mark on a crank circle where the piston is fastest; choose the reason. LO3: calculate from rev/min. LO4: one rubbing-speed calculation.

**11. Recap.** Take-away (draft): "The piston's speed is zero at both ends and greatest just before the quarter turn; there it is slightly more than the crank pin's speed." Read-the-arrows item: piston arrows at four crank positions, one impossible.

**12. Tests and open items.** Fixtures as tabled. Properties: piston speed zero at 0° and 180°; ω3 zero at 90° and 270°; closed form equals loop solution. Open: FK-1, FK-4, FK-5 (pin sizes for rubbing speed are new numbers).

---

### 6.3 K03 Compound linkage velocity (2.3)

**1. Identity.** Prerequisites M05, K01, K02. Owns slotted-lever velocity (KM1). Planned on the shaper drive only (finding G-07).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Carry velocity through a six-link mechanism in the right order: start at the driven link, and move on only to a point whose velocity can be fixed by two known directions |
| LO2 | At a block sliding in a slot, split the pin's velocity into a part along the slot (sliding) and a part across it (which turns the slotted link) |
| LO3 | Find the ram's velocity at a given crank angle and compare the greatest cutting and return speeds |

**3. Wrong ideas addressed `[Memory]`.** (a) A steady crank gives the same ram speed in both strokes. (b) The block's sliding speed is the lever's speed. (c) The ratio of times is the ratio of top speeds.

**4. Science.** Frame of the M05 model: lever pivot O at the origin, crank centre C at (0, d), crank pin B = C + r (cos θ, sin θ), unit vector e from O to B, t = k x e.

- Pin velocity v_B = r ω (-sin θ, cos θ).
- Sliding speed along the slot: s = v_B · e. Across the slot: v_B · t. Lever angular velocity: ω_L = (v_B · t) / OB = ω r (r + d sin θ) / (d² + r² + 2 d r sin θ).
- Lever top P (distance L from O): v_P = L ω_L, at right angles to the lever.
- Rod and ram: v_R (along the guide) = v_P + ω_rod k x r_RP.
- At mid-cut (pin farthest from O) ω_L = ω r / (d + r); at mid-return ω_L = -ω r / (d - r).

The closed form for ω_L agrees with the loop solution to 7 x 10⁻¹⁶ `[Derived]`. OB is never zero because d > r, so no singular position exists.

**5. Preset and reference numbers.** Shaper of station 5: d 200, r 100, L 180, rod 270 mm, 30 rev/min (π rad/s), the Chapter 1 start case (`topics/M05-*/plantStore.ts:20`). Pin speed 0.31 m/s throughout. Negative ram velocity is the cutting direction of the M05 model.

| Crank angle (M05 frame) | Along the slot (m/s) | Across the slot (m/s) | Lever ω_L (rad/s) | Ram velocity (m/s) |
|---|---|---|---|---|
| 0° | +0.28 | +0.14 | +0.63 | -0.10 |
| 30° | +0.21 | +0.24 | +0.90 | -0.15 |
| 90° (mid-cut) | 0.00 | +0.31 | +1.05 | -0.19 |
| 150° | -0.21 | +0.24 | +0.90 | -0.15 |
| 210° (end of cut) | -0.31 | 0.00 | 0.00 | 0.00 |
| 270° (mid-return) | 0.00 | -0.31 | -3.14 | +0.57 |
| 330° (end of return) | +0.31 | 0.00 | 0.00 | 0.00 |

| Crank | Top cutting speed (m/s) | Top return speed (m/s) | Ratio of top speeds, (d + r)/(d - r) | Ratio of times | Mean cutting, mean return (m/s, three decimals) |
|---|---|---|---|---|---|
| 80 mm | 0.16 | 0.38 | 2.33 | 1.71 | 0.114, 0.195 |
| 100 mm | 0.19 | 0.57 | 3.00 | 2.00 | 0.135, 0.270 |
| 120 mm | 0.21 | 0.85 | 4.00 | 2.39 | 0.153, 0.366 |

In this model both top speeds fall exactly at mid-stroke (90° and 270°).

**6. Overview and Concepts.** Overview: the shaper; "The return is quicker. How much faster does the tool actually go?" Concepts: C1 the order of work through a chain of links; C2 the sliding block: along and across; C3 the same lever, a longer radius: from the pin to the lever top; C4 the rod and the ram; C5 mean speed against top speed.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Split the pin's speed | "Turn the crank and watch the pin's arrow split in two." | Crank pin; Play | "Only the part across the slot turns the lever. Where the pin moves straight along the slot, the lever stops." | Table; ω_L = across-slot speed / OB |
| 2 | Pass it on | "Press Next link to follow the speed to the ram." | Crank pin; action button Next link (three presses: lever point, lever top, ram) | "The ram moves at {v} m/s." | The four relations of heading 4 |
| 3 | Cut and return | "Press Play and watch one full turn." | Play; two hold marks on the ram, one per stroke | "Top speed on the cut 0.19 m/s, on the return 0.57 m/s: three times as fast. The return takes half the time." | (d + r)/(d - r); time ratio from M05 |

**8. Plant visit: station 2.3, Machine shop, speed.**

| Element | Content |
|---|---|
| Machine | Station 5 shaper, unchanged |
| Question | "The return stroke takes half the time of the cut. How much faster is the tool at its fastest on the return?" |
| Guess | The same top speed / Twice / Three times |
| Action | Play one turn, or turn the crank by hand. A speed bar rides on the ram with one hold mark per stroke |
| Outcome | "Top speed on the cut 0.19 m/s. On the return 0.57 m/s. Three times as fast." |
| What-if cards | Shorter crank, 80 mm: "0.16 and 0.38 m/s: 2.33 times." Longer crank, 120 mm: "0.21 and 0.85 m/s: 4.00 times." Reverse the motor: "The fast stroke and the slow stroke change places." |
| On request | Show the split: the pin's arrow with its two parts |
| What did you learn (draft) | "On the return the crank pin passes close to the lever's pivot, so the same pin speed swings the lever faster. The tool's top speed changes by more than the stroke times do." |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K03-W1 | Station shaper, crank at 120°, 30 rev/min | Along the slot 0.11 m/s toward O; across 0.30 m/s; ω_L 1.01 rad/s; ram 0.18 m/s; ω_rod 0.12 rad/s |
| K03-W2 | d 240, r 90, L 300, rod 400 mm; 45°; 40 rev/min | Pin 0.38; along +0.21; across 0.32 m/s; ω_L 1.02 rad/s; ram 0.30 m/s |
| K03-P1 | d 300, r 120, L 300, rod 420 mm; 240°; 4 rad/s | Pin 0.48; along -0.35; across -0.33 m/s; ω_L -1.60 rad/s; ram 0.46 m/s |
| K03-P2 | d 160, r 60, L 220, rod 320 mm; 300°; 60 rev/min | Pin 0.38; along +0.27; across -0.26 m/s; ω_L -2.36 rad/s; ram 0.50 m/s |

All four sets lie inside the M05 model's stated domain (r/d between 0.01 and 0.8, rod between 1.1 and 3 times L, L at most 300 mm) `[Repo]`.

**10. Assessment blueprint.** LO1: put four construction steps in order. LO2: given the pin's arrow and the slot, mark the two parts. LO3: calculate ω_L at mid-cut and mid-return and the ratio.

**11. Recap.** Take-away (draft): "Work through a machine one joint at a time. A sliding joint passes on only the part of the velocity that is across the slot." Read-the-arrows item: four splits of one pin arrow, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: along² + across² = pin speed²; ω_L zero exactly at the two reversal angles the M05 run reports; ram velocity zero there. Open: FK-3 (is a pin-jointed six-bar required by the notes?), X-2 (one turning convention for M05).

---

### 6.4 K04 Instantaneous centres (2.4)

**1. Identity.** Prerequisites M02, M03, K01 (starter). Owns centre location and ratios (KM1). No construction-kit dependency: the two lines are drawn by the app on request and the learner reads the crossing.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the point of a moving link that has no velocity at this instant from the velocity directions of two of its points, and use speed = angular speed x distance from that point |
| LO2 | Count the centres of a mechanism, N = n (n - 1) / 2, and place those found by inspection: pins, a sliding pair (at infinity, at right angles to the slide), rolling contact |
| LO3 | Find the remaining centres of a four-bar and a slider-crank from the rule that the three centres of any three links lie on one line `[Memory]` |
| LO4 | Use the centre shared by two links to get their speed ratio: ω4 / ω2 = I12 I24 / I14 I24, and piston speed = ω2 x I12 I24 |

**3. Wrong ideas addressed `[Memory]`.** (a) A centre of rotation must be a real pin. (b) The centre is a fixed point. (c) The centre must lie inside the link. (d) A sliding block has no centre. (e) The centre has no acceleration (it has no velocity only).

**4. Science.** Centre I13 of the coupler: crossing of the lines through A and B at right angles to v_A and v_B. Centre I24: crossing of the coupler's line AB with the line of the fixed pivots. With s the position of I24 along the line from I14 toward I12 and s12 the position of I12: ω4 / ω2 = (s - s12) / s. The links turn opposite ways when I24 lies between the fixed pivots and the same way when it lies outside. For the slider-crank, I24 lies on the line through the crank shaft at right angles to the stroke, where the rod's line meets it, and the piston speed is ω2 times its distance from the crank shaft. When the two lines that define a centre are parallel the centre is at infinity and the link is not turning.

Each ratio from a centre agrees with the loop solution of K01 and K02 `[Derived]`.

**5. Presets and reference numbers.**

*Wheel (activity 1)* `[New]`: radius 100 mm, centre moving at 1.00 m/s, so 10 rad/s. Contact point 0.00, centre 1.00, rim point level with the centre 1.41, top 2.00 m/s.

*Engine (activity 2)*, station 4 preset at 100 rad/s:

| Crank angle | Rod's centre I13 (mm, from the crank shaft) | A to I13 (mm) | Rod speed from it (rad/s) | I24 above the crank shaft (mm) | Piston speed = 100 x that (m/s) |
|---|---|---|---|---|---|
| 30° | (173.2, 100.0) | 160.0 | 25.00 | 25.0 | 2.50 |
| 60° | (155.6, 269.6) | 271.3 | 14.74 | 39.7 | 3.97 |
| 90° | At infinity | - | 0.00 | 40.0 | 4.00 |

*Beam-engine four-bar (activity 3)* at 60° and 10 rad/s: I24 is 16.63 mm from the crank shaft and 63.37 mm from the beam pivot, so ω4 = 10 x 16.63 / 63.37 = 2.62 rad/s, opposite in sense to the crank; I13 is at (-37.6, -65.1) mm and gives ω3 = 2.85 rad/s.

*Toggle clamp (station)*, station 7 dimensions (`topics/M07-*/station.ts`: handle pivot A, arm pivot D, 85.38 mm apart; handle angle H, 5° = the three pins in line):

| Handle angle H | Crossing point to arm pivot D (mm) | Crossing point to handle pivot A (mm) | Arm speed / handle speed | Jaw movement per handle degree (mm) |
|---|---|---|---|---|
| 100° | 50.04 | 35.33 | 0.71 | 1.29 |
| 55° | 39.13 | 46.25 | 1.18 | 2.17 |
| 15° | 59.44 | 25.94 | 0.44 | 0.80 |
| 6° | 82.13 | 3.25 | 0.04 | 0.07 |
| 5° | 85.38 | 0.00 | 0.00 | 0.00 |

The ratios equal the M07 model's own `armPerHandle` to four decimals `[Run]`. The crossing point lies between the pivots throughout, so arm and handle turn opposite ways.

**6. Overview and Concepts.** Overview: the clamp; "The handle is still moving. Why has the jaw stopped?" Concepts: C1 a rolling wheel has one still point; C2 finding the still point from two velocity directions; C3 it moves, and it need not be on the link; C4 counting centres; C5 centres by inspection; C6 three centres in one line; C7 a speed ratio from one centre.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | The still point of a rolling wheel | "Roll the wheel and watch the four arrows." | Wheel; Play | "The point touching the ground is not moving. The top moves at twice the centre's speed." | Speed = ω x distance from the still point; values |
| 2 | Find the rod's still point | "Press Draw the two lines, then turn the crank." | Crank pin; action button Draw the two lines | "For this instant the rod is turning about the crossing point. At the quarter turn the lines never meet: the rod is not turning at all." | I13, distances, ω3; link to K02 |
| 3 | Three centres in one line | "Press Extend the rod's line to the frame line." | Crank pin; action button Extend the rod's line | "Beam speed / crank speed = 16.6 / 63.4 = 0.26." | All six centres listed; N = n (n - 1) / 2; the same rule on the engine gives the piston speed |

**8. Plant visit: station 2.4, Fixture shop, centres.**

| Element | Content |
|---|---|
| Machine | Station 7 toggle clamp, unchanged |
| Question | "Follow the link's line to the base line. Where is the crossing point when the clamp locks?" |
| Guess | At the handle pivot / At the arm pivot / Somewhere between them |
| Action | Lower the handle by its grip (existing drag), or Play. Overlay: the link's line extended to the line of the two fixed pivots, a dot at the crossing, the two distances |
| Outcome, part way (at 55°) | "The crossing point is 46.25 mm from the handle pivot and 39.13 mm from the arm pivot: the arm turns 1.18 times as fast as the handle." |
| Outcome, locked | "The crossing point has reached the handle pivot. Arm speed / handle speed = 0 / 85.38 = 0: the jaw has stopped although the handle still can move." |
| Cases | Three handle positions to stop at: 100°, 55°, 15°; then lock |
| On request | Show all the centres |
| What did you learn (draft) | "The arm's speed compared with the handle's is set by one point: where the link's line meets the line of the two fixed pivots. When that point reaches the handle pivot, the arm stops." |
| Not said | Anything about clamping force (KS4; Chapter 1 audit A-21) |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K04-W1 | Station engine at 30°, 100 rad/s | I24 25.00 mm above the crank shaft: piston 2.50 m/s. I13 at (173.21, 100.00) mm, 160.00 mm from A: rod 25.00 rad/s |
| K04-W2 | Station four-bar at 60°, 10 rad/s | I24 16.63 mm from O2, 63.37 mm from O4: ω4 = 2.62 rad/s, opposite to the crank |
| K04-P1 | Four-bar 50, 120, 100, 150 mm at 45°, 8 rad/s (K01-W2) | I24 20.97 mm from O2 on the far side from O4: ω4 = 0.98 rad/s, same sense as the crank |
| K04-P2 | Wheel of radius 0.3 m rolling at 2 m/s; and counting | 6.67 rad/s; top 4.0 m/s; rim point level with the centre 2.83 m/s; 6 centres for four links, 15 for six |

**10. Assessment blueprint.** LO1: place the still point given two arrows. LO2: count and place centres by inspection. LO3: find I24 on an unseen four-bar. LO4: one ratio, with the sense of turning.

**11. Recap.** Take-away (draft): "At each instant a moving link turns about one point. Find it, and every speed on the link follows from its distance to that point." Read-the-arrows item: four arrow sets on a rolling wheel, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: ratio from I24 equals K01's ω4 / ω2 at 3600 positions; the engine's I24 distance times ω equals K02's piston speed; the clamp ratio equals `armPerHandle`. Open: FK-6 (is K04 in the syllabus? `TOPICS.md` tags it E, extension), FK-2 (centre notation I12 or P12).

---

### 6.5 K05 Four-bar acceleration (2.5)

**1. Identity.** Prerequisites M03, K01. Owns four-bar acceleration (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | State the two parts of the acceleration of a point on a turning link: toward the pivot, ω² r, and along the path, α r |
| LO2 | Show with a case that a point can have no speed and still accelerate, and can have steady speed and still accelerate |
| LO3 | Build the acceleration diagram of a four-bar: draw the known parts (a_A and the two parts toward a pivot, from the velocity results), then the two lines whose crossing fixes B; read α3 and α4 |
| LO4 | Explain that at a steady input speed every acceleration grows with the square of that speed |

**3. Wrong ideas addressed `[Memory]`.** (a) Steady speed means no acceleration. (b) No speed means no acceleration. (c) Acceleration points along the velocity. (d) The part toward the pivot exists only when the link is speeding up.

**4. Science.** With ω3, ω4 from K01:

- a_A = α2 k x r_AO2 - ω2² r_AO2.
- a_A + α3 k x r_BA - ω3² r_BA = α4 k x r_BO4 - ω4² r_BO4: two equations, unknowns α3, α4.
- Parts at B: toward the pivot ω4² c; along the path α4 c.
- Same determinant as K01, so the same `singular` status.

**5. Preset and reference numbers.** K01 preset; crank at a steady 10 rad/s (α2 = 0). a_A = 3.00 m/s² toward the crank shaft throughout.

| Crank angle | a_B (m/s²) | Toward the pivot | Along the path | Relative part toward A | Relative part across the rod | α3 (rad/s²) | α4 (rad/s²) |
|---|---|---|---|---|---|---|---|
| 0° | 2.87 | 2.52 | 1.37 | 2.16 | 3.72 | +62.1 | -19.6 |
| 60° (start) | 2.50 | 0.482 | 2.45 | 0.488 | 3.15 | +52.5 | +35.1 |
| 90° | 1.64 | 0.0909 | 1.64 | 1.29 | 1.11 | +18.6 | +23.4 |
| 120° (beam end stopped) | 1.52 | 0.000 | 1.52 | 1.50 | 0.217 | -3.61 | +21.7 |
| 180° | 2.04 | 0.521 | 1.98 | 0.446 | 2.10 | -35.0 | +28.2 |
| 300° | 4.21 | 0.137 | 4.21 | 0.998 | 2.57 | -42.8 | -60.2 |
| 311.81° (beam end stopped) | 5.28 | 0.000 | 5.28 | 1.50 | 2.77 | -46.1 | -75.5 |

At 20 rad/s and 60°: a_B = 10.0 m/s², exactly four times. At 20 rad/s the two stopped-end values are 6.06 and 21.1 m/s². The two stopped-end values differ by a factor of 3.49.

**6. Overview and Concepts.** Overview: the beam engine again; "The beam end stops and comes back. What made it come back?" Concepts: C1 acceleration is change of velocity, and velocity has direction; C2 a steady circle: toward the centre, ω² r; C3 speeding up along the path: α r; C4 both at once; C5 the acceleration diagram, built in the same order as the velocity triangle; C6 reading α3 and α4; C7 the square law.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | A steady crank still accelerates | "Turn the crank. Then press Twice the speed." | Crank pin (crank and pin only on the stage); action button Twice the speed | "The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s². At twice the speed it is four times as large: 12.0 m/s²." | ω² r; show the velocity arrow |
| 2 | Two parts at the beam end | "Turn the crank and watch the two parts at B." | Crank pin; action button Show the sum | "Where the beam end stops, the part toward the pivot vanishes. The part along the path does not: 1.52 m/s² at one end of the swing and 5.28 m/s² at the other." | Table of heading 5 |
| 3 | Build the acceleration diagram | "Draw the three known parts, then the two lines that fix B." | Construction tools; Compare | "Your diagram gives a_B = {measured} m/s². The model gives {exact} m/s²." | Steps as text; α3, α4 |

**8. Plant visit: station 2.5, Beam engine house, acceleration.**

| Element | Content |
|---|---|
| Machine | Station 3 beam engine, unchanged |
| Question | "The beam end stops for an instant at each end of its swing. Is its acceleration zero there?" |
| Guess | Yes, zero / No, and the same at both ends / No, and different at the two ends |
| Action | Turn the crank until the beam end stops, at each end of the swing (recorded as a pass through 120.00° and 311.81°, as station 4 records its dead centres). Two arrows on the beam end, kinds n and t |
| Outcome, first end | "Speed 0. Acceleration 1.52 m/s² along the path. It is this acceleration that turns the beam end back." |
| Outcome, both ends | "At the other end 5.28 m/s²: about three and a half times as much." |
| What-if card | Twice the speed: "6.06 and 21.1 m/s²: four times as much." |
| On request | Show the diagram |
| What did you learn (draft) | "No speed does not mean no acceleration. At each end of its swing the beam end has no speed and is accelerating back the way it came. At a steady crank speed, acceleration grows with the square of that speed." |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K05-W1 | Station linkage at 120°, steady 10 rad/s | a_A 3.00; a_B 1.52 m/s², all of it along the path; α3 -3.61, α4 +21.7 rad/s² |
| K05-W2 | K01-W2 linkage and position, steady 8 rad/s | a_A 3.20; a_B 4.51 m/s² (toward pivot 0.0963, along path 4.50); α3 +20.9, α4 +45.0 rad/s² |
| K05-P1 | As W2, but the crank is also speeding up at 20 rad/s² | a_A 3.35; a_B 4.75 m/s²; α3 +13.6, α4 +47.5 rad/s² |
| K05-P2 | K01-P1 linkage and position, steady 12 rad/s | a_A 5.76; a_B 4.29 m/s² (toward pivot 1.75, along path 3.91); α3 +35.2, α4 +48.9 rad/s² |

Each K05 problem continues a K01 problem, so the learner reuses a velocity triangle already built.

**10. Assessment blueprint.** LO1: draw both parts at a point given ω and α. LO2: choose the true statement for a described instant. LO3: complete a part-built diagram. LO4: predict after a speed change.

**11. Recap.** Take-away (draft): "Acceleration has a part toward the pivot, set by the speed, and a part along the path, set by how the speed is changing." Read-the-arrows item: four n and t pairs at a stopped beam end, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: at the two stop angles the part toward the pivot is zero; doubling ω2 multiplies every acceleration by four. Open: FK-1, FK-4.

---

### 6.6 K06 Slider-crank acceleration (2.6)

**1. Identity.** Prerequisites M04, K02. Owns slider-crank acceleration (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the piston's acceleration at a crank angle from the acceleration diagram and from the formula |
| LO2 | Explain why the acceleration is greatest at the ends of the stroke and why the two ends differ: r ω² (1 + r/l) and r ω² (1 - r/l) |
| LO3 | Relate zero acceleration to greatest speed |
| LO4 | State how far the short formula is from the exact one for a given rod-to-crank ratio |

**3. Wrong ideas addressed `[Memory]`.** (a) Acceleration is greatest where speed is greatest. (b) The piston has no acceleration at a dead centre because it is at rest. (c) The two ends of the stroke are alike. (d) The short formula is exact.

**4. Science.** Signs as K02 (negative is toward the crank shaft).

- Exact: a = -r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / (n² - sin² θ)^(3/2)].
- Short `[Memory]`: a ≈ -r ω² (cos θ + cos 2θ / n).
- At the outer dead centre the size is r ω² (1 + 1/n), at the crank end r ω² (1 - 1/n), both exact.
- With the crank speeding up at α: a_A gains a part α r along its path and the same two equations are solved (problem K06-P2).

The exact form agrees with the loop solution to 7 x 10⁻¹⁶ `[Derived]`.

**5. Preset and reference numbers.** K02 preset, steady 100 rad/s; r ω² = 400 m/s².

| Crank angle | Piston acceleration, exact (m/s²) | Short formula (m/s²) | Direction |
|---|---|---|---|
| 0° (outer end) | 514 | 514 | Toward the crank shaft |
| 30° | 406 | 404 | Toward the crank shaft |
| 60° | 143 | 143 | Toward the crank shaft |
| 75.14° (to two decimals; the zero is at 75.139°) | 0 | 3.33 | Exact value is zero here |
| 90° | 119 | 114 | Away from the crank shaft |
| 120° | 257 | 257 | Away from the crank shaft |
| 180° (crank end) | 286 | 286 | Away from the crank shaft |

Zero at 75.14° and 284.86°, the positions of greatest piston speed. In units of standard gravity: 52.4 at the outer end, 29.1 at the crank end.

| Case | Outer end (m/s²) | Crank end (m/s²) |
|---|---|---|
| Crank 30 mm | 364 | 236 |
| Crank 40 mm | 514 | 286 |
| Crank 50 mm | 679 | 321 |
| Crank 40 mm at 200 rad/s | 2057 | 1143 |

| Rod (crank 40 mm) | n | Largest error of the short acceleration formula over a turn, as a share of r ω² |
|---|---|---|
| 100 mm | 2.5 | 3.64 % |
| 140 mm | 3.5 | 1.24 % |
| 200 mm | 5 | 0.41 % |

**6. Overview and Concepts.** Overview: the engine; "The piston stops at each end. Is that where nothing is happening?" Concepts: C1 the acceleration diagram of the slider-crank; C2 the formula; C3 the two dead centres and the rod's angle; C4 zero acceleration at greatest speed; C5 the short formula and its error; C6 a crank that is speeding up.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | The piston's acceleration through a turn | "Turn the crank and watch the piston's arrow." | Crank pin; Play | "The acceleration is largest where the piston stops, and zero where the piston is fastest, at 75°." | Table; show the velocity arrow |
| 2 | The two ends are not alike | "Press Outer end, then Crank end." | Two position buttons (one action control, two states) | "Outer end 514 m/s². Crank end 286 m/s². The rod's angle makes the difference: r ω² (1 + r/l) against r ω² (1 - r/l)." | The two expressions with numbers |
| 3 | Short formula against exact | "Choose a rod length and turn the crank." | Rod 100, 140 or 200 mm; two arrows, exact and short | "With the 140 mm rod the short formula is never more than 1.24 % of r ω² out. With the 100 mm rod, 3.64 %." | Both formulas |

The acceleration diagram is built by the learner in Solved problems (KC1), not here, to keep three activities.

**8. Plant visit: station 2.6, Engine house, acceleration.**

| Element | Content |
|---|---|
| Machine | Station 4 engine, unchanged |
| Question | "Where is the piston's acceleration greatest?" |
| Guess | Where it moves fastest / At the outer end of the stroke / At the crank end of the stroke |
| Action | Turn the crank by hand, or Play. Acceleration arrow on the piston with a hold mark at each end |
| Outcome | "Greatest at the outer end: 514 m/s², about 52 times the acceleration of free fall. At the crank end 286 m/s². Where the piston is fastest it is zero." |
| What-if cards | Twice the speed: "2057 m/s² at the outer end: four times as much." Longer crank, 50 mm: "679 and 321 m/s²." Shorter crank, 30 mm: "364 and 236 m/s²." |
| On request | Show the diagram |
| What did you learn (draft) | "The piston's acceleration is greatest at the ends of its stroke, where its speed is zero, and it is not the same at the two ends. Doubling the speed makes it four times as large." |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K06-W1 | Station engine at 45°, steady 100 rad/s | 285 m/s² toward the crank shaft (short formula 283); rod α3 1975 rad/s² |
| K06-W2 | K02-W2 engine and position, 300 rev/min | 22.2 m/s² toward the crank shaft (short formula 22.2); α3 215 rad/s² |
| K06-P1 | K02-P1 engine and position, steady 40 rad/s | 50.0 m/s² away from the crank shaft (short formula 50.0); α3 349 rad/s² |
| K06-P2 | As P1, but the crank is also speeding up at 200 rad/s² | 42.4 m/s² away from the crank shaft; α3 375 rad/s² |

**10. Assessment blueprint.** LO1: one diagram, one formula calculation. LO2: calculate both dead-centre values for unseen r, l, N. LO3: choose where acceleration is zero on a speed sketch. LO4: decide from n whether the short formula is within a stated error.

**11. Recap.** Take-away (draft): "The piston's acceleration is greatest where it stops and zero where it is fastest; the outer end is the harder of the two." Read-the-arrows item: four acceleration arrows at the outer end, one correct in direction and relative size.

**12. Tests and open items.** Fixtures as tabled. Properties: dead-centre values equal r ω² (1 ± r/l); the zero of acceleration coincides with the peak of K02's speed to 10⁻⁶ rad. Open: FK-1, FK-4, FK-7 (wording "outer end" and "crank end" against the notes' terms for the dead centres).

---

### 6.7 K07 Coriolis acceleration (2.7)

**1. Identity.** Proposed prerequisites K03 and K05 (finding G-04, decision KD-6). Owns slotted-lever acceleration and the plain turning arm (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Say when a Coriolis part exists (a point sliding along a link that is turning) and when it is zero |
| LO2 | Give its size, 2 ω v, and its direction: the sliding velocity turned through a quarter turn in the sense of ω `[Memory]` |
| LO3 | Write the acceleration of a sliding point as five parts (the slotted link's point: toward the pivot and along its path; the slide's own acceleration along the slot; the Coriolis part across the slot) and complete the acceleration diagram of the crank and slotted lever |

**3. Wrong ideas addressed `[Memory]`.** (a) It appears whenever something rotates. (b) It is a force. (c) It acts along the slot. (d) The 2 has no reason. (e) Reversing a machine reverses it.

**4. Science.** Frame as K03, with ρ = OB.

- Pin acceleration at steady crank speed: a_B = -r ω² (cos θ, sin θ), size r ω².
- a_B = (ρ'' - ρ ω_L²) e + (ρ α_L + 2 ρ' ω_L) t, where ρ' is the sliding speed s of K03.
- Coriolis part: 2 s ω_L along t. Slide acceleration: ρ'' = a_B · e + ρ ω_L². Lever angular acceleration: α_L = (a_B · t - 2 s ω_L) / ρ.
- The ram's acceleration follows from the lever top and the rod as in K03.
- Plain turning arm (activity 1): a block at radius ρ sliding at s on an arm turning at ω has Coriolis part 2 ω s and a part ω² ρ toward the pivot.

The five parts add up to a_B with a residual below 10⁻¹⁵ m/s² at every tabled position `[Derived]`.

**5. Presets and reference numbers.**

*Turning arm* `[New]`: arm at 2 rad/s counter-clockwise, block 0.3 m out, sliding outward at 0.5 m/s. Coriolis part 2 x 2 x 0.5 = 2.00 m/s²; part toward the pivot 1.20 m/s².

*Shaper*, K03 preset, 30 rev/min; pin acceleration 0.987 m/s² throughout. The sign of the Coriolis part is along t.

| Crank angle | Sliding speed (m/s) | Lever ω_L (rad/s) | Coriolis part (m/s²) | Lever point, toward O | Lever point, along its path | Slide acceleration | Lever α_L (rad/s²) | Ram acceleration (m/s²) |
|---|---|---|---|---|---|---|---|---|
| 0° | +0.28 | +0.63 | +0.353 | 0.0883 | +0.530 | -0.353 | +2.37 | -0.414 |
| 30° | +0.21 | +0.90 | +0.369 | 0.213 | +0.277 | -0.533 | +1.05 | -0.239 |
| 90° (mid-cut) | 0.00 | +1.05 | 0.000 | 0.329 | 0.000 | -0.658 | 0.00 | 0.000 |
| 150° | -0.21 | +0.90 | -0.369 | 0.213 | -0.277 | -0.533 | -1.05 | +0.212 |
| 210° (end of cut) | -0.31 | 0.00 | 0.000 | 0.000 | -0.987 | 0.000 | -5.70 | +0.934 |
| 270° (mid-return) | 0.00 | -3.14 | 0.000 | 0.987 | 0.000 | +1.97 | 0.00 | 0.000 |
| 330° (end of return) | +0.31 | 0.00 | 0.000 | 0.000 | +0.987 | 0.000 | +5.70 | -0.842 |

Over one turn the Coriolis part is zero at 90°, 210°, 270° and 330°. Its extremes are 0.391 m/s² (at 16.20° and 163.80°, on the cutting side) and 0.862 m/s² (at 248.65° and 291.35°, on the return side). At 60 rev/min the larger extreme is 3.45 m/s². With the motor reversed, at the same crank position, the sliding speed and the lever's angular speed both change sign and the Coriolis part, the ram's acceleration and every other acceleration are unchanged (checked at 30° and 300°).

**6. Overview and Concepts.** Overview: the shaper's sliding block; "The block slides along a lever that is swinging. Does that add anything?" Concepts: C1 two motions at once: carried round and sliding along; C2 the Coriolis part, size and direction rule; C3 where the 2 comes from, in two steps; C4 when it is zero; C5 the five-part sum; C6 the acceleration diagram of the crank and slotted lever.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Slide on a turning arm | "Push the block outward or inward. Then press Turn the other way." | Block (the direction pushed sets the slide's direction); action button Turn the other way | "Coriolis part 2 x 2 x 0.5 = 2.00 m/s², at right angles to the arm. Turn the slide arrow a quarter turn the way the arm is turning: that is its direction." | The four combinations side by side |
| 2 | Where the 2 comes from | "Press Next reason." | Action button Next reason (two presses) | "One ω v because the slide arrow is being turned with the arm. One more ω v because, further out, the arm carries the block faster. Together 2 ω v." | The two terms in symbols |
| 3 | Find it in the shaper | "Turn the crank and watch the Coriolis arrow at the block." | Crank pin; action button Show all five parts | "The Coriolis part is zero four times in a turn: twice where the lever stops, twice where the block stops sliding." | Table of heading 5; the five parts closing on the pin's acceleration |

**8. Plant visit: station 2.7, Machine shop, Coriolis.**

| Element | Content |
|---|---|
| Machine | Station 5 shaper, unchanged |
| Question | "How many times in one turn does the Coriolis part vanish?" |
| Guess | Never / Twice / Four times |
| Action | Play one turn, or turn the crank by hand. Arrow of kind c on the block; zero ticks appear on the crank circle as they are found |
| Outcome | "Four times. At the middle of each stroke the block is not sliding. At each end of the stroke the lever is not turning. It is largest on the return side: 0.862 m/s²." |
| What-if cards | Reverse the motor: "The slide reverses and the lever's turning reverses, so the Coriolis part is the same as before." Twice the speed: "3.45 m/s²: four times as much." |
| On request | Show all five parts |
| What did you learn (draft) | "A Coriolis part appears only when a point slides along a link that is turning. Its size is 2 x the link's angular speed x the sliding speed, and it acts across the slot." |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K07-W1 | Station shaper at 30°, 30 rev/min | Coriolis 0.369 m/s²; lever point 0.213 toward O and 0.277 along its path; slide acceleration 0.533 toward O; α_L +1.05 rad/s²; ram 0.239 m/s² |
| K07-W2 | K03-W2 machine and position | Coriolis 0.420 m/s²; α_L +1.43 rad/s²; ram 0.497 m/s² |
| K07-P1 | K03-P1 machine and position | Coriolis 1.12 m/s²; α_L -12.3 rad/s²; ram 3.72 m/s² |
| K07-P2 | Arm turning clockwise at 3 rad/s; block 0.25 m out moving inward at 0.4 m/s | Coriolis 2.40 m/s²; part toward the pivot 2.25 m/s²; direction by the rule of LO2 |

**10. Assessment blueprint.** LO1: sort six described situations into "Coriolis part present" and "absent". LO2: size and direction for an unseen arm case. LO3: complete a part-built diagram for the slotted lever.

**11. Recap.** Take-away (draft): "Sliding along a turning link adds a part 2 ω v across the slot. No sliding, or no turning, and it is gone." Read-the-arrows item: four Coriolis arrows for one arm case, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: five-part closure at 3600 positions; Coriolis zero exactly at the M05 reversal angles and at 90° and 270°; invariance under reversal of ω. Open: FK-1, FK-4, FK-8 (direction-rule wording), X-2.

## 7. Chapter level

**7.1 Chapter page `#/chapter/K`** (Chapter 1 SSOT 5A pattern, three parts, no new content of its own):

| Part | Content |
|---|---|
| Chapter map | The seven take-away sentences of heading 11, one per topic, each opening its topic |
| Second visit | The seven stations, one Next control |
| Read the arrows | One item per topic (heading 11): four candidate arrows on a station machine, one correct, unmarked, free retry |

**7.2 Order of the second visit** (decision KD-4). *Superseded, with 7.3 and 7.4, by section 0.5.* Recommended: by machine, so each machine is loaded once and the acceleration question follows the velocity question on the same machine.

| Stop | Machine | Stations in order |
|---|---|---|
| 1 | Beam engine | 2.1 speed, 2.5 acceleration |
| 2 | Engine | 2.2 speed, 2.6 acceleration |
| 3 | Toggle clamp | 2.4 centres |
| 4 | Shaper | 2.3 speed, 2.7 Coriolis |

A topic's own Plant visit tab opens its one station directly.

**7.3 Plant map.** The map at `#/plant` gains a second row, "Second visit: with instruments", listing 2.1 to 2.7 with honest availability (CS6). Station numbers 1 to 8 are not renumbered.

**7.4 Transfer budget.** A K station requests the files of its machine and no others (KS1), so its file transfer equals that machine's Chapter 1 figure (audit C.1), and is zero if the learner has already visited the machine and the cache rule of P1-2 is in place. The overlay is code. Its size is **not measured**; each station's pull request must print it. `scripts/verify-dist.mjs` needs K01 to K07 added to `STATION_ASSETS`, each pointing at its machine's existing prefix.

## 8. Build sequence

No effort estimates in time are given; none can be supported. Size: S one file group, M a topic slice, L a shared kit.

**8.1 Dependencies on Chapter 1 work.**

| ID | Needed from Chapter 1 | Why | State |
|---|---|---|---|
| X-1 | Hand-drag grips on the four machines | KS3 hands-on action | Done for stations 3, 4 and 7 (phase 2, `86cbdc5`). Station 5 has part picking and no crank grip: one must be added with station 2.3 (small, the shared `TurnGrab`) |
| X-2 | One turning convention for M05 in both tabs (audit A-13, P2-5) | K03 and K07 teach direction | Open |
| X-3 | Compressed delivery and cache rule (P1-1, P1-2) | The second visit revisits four machines | Open |
| X-4 | Reference devices (OI-12) | Frame rate with overlays | Open; cannot be measured in a container |
| X-5 | Station 5 on the PV15 loop (P2-5) | 2.3 and 2.7 use the loop on the same scene | Open; the K stations bring their own overlay, so this is not blocking |

**8.2 Pull requests.** Each row is one reviewable pull request into `development`, preview build only, merged before the next starts. Topic slices: **a** topic SSOT to the template plus fixtures; **b** model and tests; **c** Experiment; **d** the five written sections; **e** station.

| # | Pull request | Size | Waits on | Verification |
|---|---|---|---|---|
| CK-0 | This plan and the reference run | S | - | Reference script run; numbers cross-checked |
| CK-1 | Chapter SSOT `chapters/CH02-kinematics/SSOT.md` from section 4; status pointer | S | Owner decisions KD-3, KD-5, KD-6, KD-7 and the replan of section 0.5 (KD-1 and KD-2 are decided; KD-4 falls away) | Document review |
| CK-2 | Arrow kit and diagram view (section 5) | L | CK-1 | Unit: arrow length and direction against input to 0.5° and 1 px; Collect the arrows preserves each vector; reduced motion; contrast in both themes |
| CK-3 | Construction kit | L | CK-1 | Unit: KC4 marking on synthetic constructions; keyboard route end to end; axe |
| CK-4 | Instruments for stations | M | CK-2 | Harness test as `tests/plant/`: arrow follows a moving anchor; Poster rung shows the same vectors |
| CK-5 to CK-9 | K01 slices a to e | M each | CK-2, CK-3 (c), CK-4 (e), FK-1, FK-2 | a: review. b: fixtures at 10⁻⁹. c: X1 count test, sentence tests. d: no "not written yet". e: e2e drag to outcome, guess, cases, learned line, a11y sweep |
| CK-10 to CK-14 | K02 slices a to e | M each | K01 | As K01 |
| CK-15 to CK-19 | K05 slices a to e | M each | K01 | As K01 |
| CK-20 to CK-24 | K06 slices a to e | M each | K02 | As K01 |
| CK-25 to CK-29 | K04 slices a to e | M each | K01, K02 | As K01 (no construction slice dependency) |
| CK-30 to CK-34 | K03 slices a to e | M each | K01, K02, X-2 | As K01 |
| CK-35 to CK-39 | K07 slices a to e | M each | K03, K05, X-2 | As K01 |
| CK-40 | Chapter page `#/chapter/K`, plant map second row, second-visit order | M | All stations | e2e walk of seven stations; honest availability |
| CK-41 | Chapter acceptance record | S | X-4, student test | Section 9 checklist filled with evidence |

Forty-two pull requests. The topic order K01, K02, K05, K06, K04, K03, K07 is master Q3's order for the K topics. Master Q3 places D01 to D03 between K06 and K04; whether Chapter 2 is finished first is decision KD-3.

**8.3 What can start without faculty.** CK-1 to CK-4 contain no learner science. Slices b (models) can be built and tested against the reference run. Slices a, c, d and e carry learner wording and numbers and stay "draft" on screen until the faculty items close, as the Chapter 1 stations do.

## 9. Quality bar: when a topic and a station are done

A K topic is done only when every line holds, with the evidence recorded in the pull request.

| # | Check | How it is shown |
|---|---|---|
| Q1 | All six sections are written; no "not written yet" | e2e visits each section |
| Q2 | Entry state meets X1: one mechanism, one highlighted handle, one instruction sentence, at most five controls, at most two numbers (KV8), nothing moving | Automated count test, as M01's |
| Q3 | Every sentence is true for every case it can appear in | Unit test enumerates cases and compares each number with the model; the lesson of Chapter 1 audit A-01 |
| Q4 | Every model output matches the independent fixtures | 10⁻⁹ relative (KM3) |
| Q5 | Arrows are faithful: direction within 0.5°, length within 1 px of the printed scale, fixed scale across what-ifs | Unit and e2e |
| Q6 | Every drag has a button or keyboard route; targets at least 44 px; outcome and learned lines are `role="status"`; axe clean in both themes at three widths | Accessibility sweep extended to all seven stations |
| Q7 | Complete without 3D: the Poster rung asks the same question and reaches the same outcome | e2e with WebGL disabled |
| Q8 | No force, load or power wording (KS4) | String test over the topic's sentences |
| Q9 | Station transfer and overlay code size printed; within 2 MiB | `verify-dist` |
| Q10 | Both build modes pass unit tests; Chromium e2e in preview | Pipeline run id |
| Q11 | Five students, alone, think aloud through Experiment then station; each answers the topic's question before and after | **Not something a build can show.** Owner decision KD-5; protocol in the chapter SSOT |
| Q12 | Frame rate on the reference devices with overlays on | X-4 |

## 10. Risks

| Risk | Guard |
|---|---|
| Arrows clutter the machine | One arrow kind on entry (principle 3); X1 count test (Q2); everything else behind More or "Show the ..." |
| A true number in a wrong sentence | Q3; sentences formatted from the model only (KV7) |
| The triangle is taught as a recipe | Collect the arrows first (principle 2), construction second |
| Acceleration read as force | KS4, Q8 |
| Signs confuse weak learners | Words for direction in sentences; signed values only in More (KV6) |
| The same machine twice feels repetitive | New question each time; the second-visit order pairs speed with acceleration (7.2); student test Q11 decides |
| Small Coriolis values (below 1 m/s²) look negligible beside 514 m/s² | Scales are per station (KV2); the lesson is when and which way, not how large |
| Declared speeds are unrealistic for the real machines | Marked `[New]`; FK-1; the caveat line of each station already says the machine is representative |
| Scope grows to a pin-jointed six-bar or more machines | G-07; one hero per station (PV13) |
| K topics start before Chapter 1 gates | Section 0; nothing here authorises a start |

## 11. Decisions and open items

### 11.1 Owner decisions, with a recommendation each

| ID | Decision | Recommendation |
|---|---|---|
| KD-1 | Is Chapter 2 the Kinematics family, K01 to K07? | **Decided: yes** (owner, 18 December 2026, decision card in the project thread). It was the recommendation: it is how the repository is already organised |
| KD-2 | Second visit to the same four machines, with no new machine? | **Decided: no** (owner, 18 December 2026, 13:29 UTC). No whole machines; a new experience on the basic mechanisms only (section 0.5). The recommendation here was yes and is withdrawn |
| KD-3 | Finish K01 to K07 before D01 to D03, or keep master Q3's interleaving? | Finish the chapter first; needs a one-line queue amendment in the master |
| KD-4 | Second-visit order by machine (7.2) or by topic number? | Falls away with KD-2. The order of the new visit is part of the replan |
| KD-5 | A five-student test per topic as part of "done" (Q11)? | Yes, starting with K01 before the other six are built |
| KD-6 | K07 prerequisites K03 and K05, replacing K02 and K05? | Yes |
| KD-7 | Declared speeds 10 rad/s (beam engine), 100 rad/s (engine), 30 rev/min (shaper)? | Yes as drafts, pending FK-1 |

### 11.2 Faculty items

| ID | Item | Blocks |
|---|---|---|
| FK-1 | Approve or replace the declared speeds and the choice of round values in rad/s | All learner numbers |
| FK-2 | Notation: link numbering, ω and α symbols, centre names (I12 or P12), "velocity image", letters for diagram points (o, a, b and o', a', b') | Concepts, Solved problems |
| FK-3 | Does K03 need a pin-jointed six-bar (toggle or four-bar with slider) from the notes, in addition to the shaper drive? If yes, supply the mechanism and dimensions | K03 scope |
| FK-4 | Compare the 28 solved and practice cases with the notes' problems; say which notes problems must appear, subject to rights (Chapter 1 OI-14) | Solved problems |
| FK-5 | Pin diameters for the rubbing-speed problem (30 and 20 mm are new) | K02-W2 |
| FK-6 | Is K04 (tagged E, extension) in the syllabus? | K04 |
| FK-7 | Terms for the two dead centres ("outer end" and "crank end" here) | K02, K06 |
| FK-8 | Wording of the Coriolis direction rule | K07 |
| FK-9 | Every `[Memory]` statement and every draft sentence in section 6 | Release of any K topic |
| FK-10 | Graphical marking tolerances of KC4 (2°, 3 %, 5 %, 2 %) | Assessment |

## 12. Honest limits

- No lecture notes and no textbook were read for this plan. Every statement about usual teaching is `[Memory]`.
- The numbers are correct for the stated ideal models. They are not measurements of any real engine, shaper or clamp.
- The 28 solved and practice cases are new. They are not taken from any book, and they have not been compared with the notes.
- Assessment items are specified by type and count, not written.
- Nothing was built, so no claim is made about frame rate, overlay size, legibility of arrows on a phone, or whether students learn more this way.
- The design positions of section 3 are untested with students.

## Appendix A. Files read

`AGENTS.md`; `SSOT.md` (P1 to P3, A3, L1 to L3, U1, U2, U7, S3, S5, E1, Q3); `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; `docs/PARALLEL_AUTHORING.md`; `docs/STATUS.md` (head and last entry); `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` (summary, Parts B and C, phase tables); `chapters/CH01-mechanisms-machines/MASTER_PLAN.md` (whole); `chapters/CH01-mechanisms-machines/SSOT.md` (sections 0 to 5A, outline of the rest); the seven K starters and `draft/PROMPT.md` of K01; `src/shared/catalogue.ts`; `topics/M03-four-bar/model.ts` and `station.ts`; `topics/M04-*/model.ts` and `station.ts`; `topics/M05-*/model.ts` and `plantStore.ts`; `topics/M07-*/model.ts` and `station.ts`; `topics/M01-links-joints/Plant.tsx` (imports); `scripts/verify-dist.mjs` (station assets). Not read: the remaining sections of the master, the M06 and M08 topics, any test file other than `topics/M03-four-bar/tests/station.test.ts` lines 22 to 42.

## Appendix B. Reproducing the numbers

```
cd chapters/CH02-kinematics/reference
python3 ch02_reference.py > ch02_reference_output.txt
```

Python standard library only. The last line of the output reports the largest disagreement between the two methods. `[Run]` on 18 December 2026: velocity level 3.52 x 10⁻⁹, acceleration level 6.93 x 10⁻⁷ (the size expected of the finite-difference step, not of the closed forms).

`[Run]` Positions were also compared with the application's own models (`queryAt` of M03 and M04, `cslRun` and `cslPose` of M05, `toggleAt` and `armPerHandle` of M07) at 16 poses by loading the TypeScript files under Node 22 with type stripping: every coordinate agreed to the three decimals printed, the M05 run reported reversals at 210° and 330° and a time ratio of 2, and `armPerHandle` returned -0.6678, -1.1820, -0.4363 and -0.0396 at handle angles 105°, 55°, 15° and 6°, as the reference does. That comparison is a one-off check, not a repository test.
