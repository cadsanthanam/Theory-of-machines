# Cams chapter master plan: cams and followers (C01 to C05)

Draft 1.2 | 24 December 2026 | Proposal for owner and faculty review | Non-normative

This document plans the Cams family topic by topic: what each topic teaches, what the learner does in the Experiment tab, which numbers appear, how each number was checked, and the order of the documents that follow. It changes no SSOT, gate, approval or code. Nothing in it authorises implementation; the master `SSOT.md` and the gates in `docs/STATUS.md` prevail. Baseline read: branch `claude/cams-plan-ddc6e7`, cut from the local branch `integration/wave1-2026-12-22` at `2f8ea5d` (local `development` plus the unreviewed wave-one fixes of 22 December 2026; none of it is pushed). Draft 1.1 was corrected on branch `claude/plan-fix-cams`, cut from `claude/phase-b-cams` at `4b22721`, where the five topic specifications stand at revision 0.3 with lesson manuscripts and fixtures `[Repo]`. It was asked for under the owner's instruction of 24 December 2026, "resume the task and finish fully" `[Brief]`. That is not a review or an approval. Draft 1.2 was then compared with the specifications as repaired after their manuscript audit, at `32de1fc` on `claude/phase-b-cams` `[Repo]`.

**Change log.** 1.0 (22 December 2026): first draft. 1.1 (24 December 2026): corrected from the findings the five topic specifications recorded against 1.0 (section 0.7); values added at the end of the reference output, whose earlier lines are unchanged. No owner decision is taken. 1.2 (24 December 2026): corrected where 1.1 differed from the audited specifications (section 0.8); values again added only at the end of the reference output. No owner decision is taken.

## 0. How to read this plan

**0.1 Authority.** On 22 December 2026 the owner asked, in their words, "make a detailed plan to start all teh chapters, topics in paralell in this machine", and then chose "Documents only": chapter plans, reference scripts and topic specifications, with no runtime code and no preview builds `[Brief]`. That request sits inside the owner's standing direction of 4 December 2026 for parallel T0/T1 academic authoring (`docs/PARALLEL_AUTHORING.md`) `[Repo]`. This plan is the first-stage document for one topic family. **It lifts no gate.** It approves no topic, source, syllabus, right, asset, hosting or release; it starts no implementation; every gate of master Q1 to Q4 and `docs/STATUS.md` stays binding, and every gate named in this plan is BLOCKED.

**0.2 What "this chapter" means.** The repository defines one optional chapter document per topic family (master P2) and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (`src/shared/catalogue.ts`, line 5; master U1) `[Repo]`. Chapters 1 and 2 are the first two families. Taking the families in that order makes the Cams family, C01 to C05, the fourth chapter. That number and the name are a **proposal** (owner decision CD-1). They appear in the directory name, in the two reference file names and in CD-1, and nowhere else in this text, so that a different number costs one rename. The syllabus is not approved (`TOPICS.md`: "Formal syllabus approval pending").

**0.3 Evidence tags.** Every fact carries one.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Brief]` | Stated in the task brief that the coordinating session gave this session on 22 December 2026. Not yet recorded in a repository file. |
| `[Derived]` | Computed for this plan by `reference/ch04_reference.py`, which shares no code with the application. Each quantity is found by two methods that share no formula (section 0.5). Output: `reference/ch04_reference_output.txt`. |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard Theory of Machines teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved. |

**0.4 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository and were not opened; no file outside this repository was opened. No textbook was open. Source intake (T0) for C01 to C05 is therefore **BLOCKED** and is recorded as BLOCKED, not as done. Which problems, figures, names and notation the notes use is a faculty item (section 10.2).

**0.5 How the numbers were checked.** Method A is the closed form: the motion-law formulas, the rotation of the trace point, analytic normals and curvature. Method B works on positions only: central differences, Simpson integration, the circle through three points, and a drop test that lowers a follower onto the sampled cam profile until it touches and reads where it stops. The drop test is an analysis of the finished cam, so it checks the whole chain from law to profile. Largest disagreement per quantity, relative to its natural scale `[Run]`:

| Quantity | Method A against method B | Largest disagreement |
|---|---|---|
| Law velocity, acceleration, jerk coefficients | Closed form against central differences | 7.2 x 10⁻¹⁰, 5.4 x 10⁻⁹, 2.6 x 10⁻⁸ |
| Law displacement and velocity | Closed form against Simpson integrals | 8.3 x 10⁻¹⁵, 6.9 x 10⁻¹⁴ |
| Law peak coefficients | Closed-form constants against a search | 6.0 x 10⁻⁹ |
| Velocity and acceleration in time units | Program against differences and integrals | 4.7 x 10⁻¹⁰ or better |
| C01 disc cam, follower height | Closed form against the drop test | 2.6 x 10⁻⁸ |
| C03 follower displacement recovered from the cam (knife edge, roller, flat face) | Program against the drop test | 5.2 x 10⁻⁸ |
| C03 flat-face contact point | s′ against the touching point of the drop test | 9.1 x 10⁻⁸ |
| C03 and C05 pressure angle, translating | Formula against the numeric normal | 1.0 x 10⁻¹⁰ rad |
| C03 and C05 largest pressure angle | Golden-section search against a 20 001-point grid | 5.6 x 10⁻¹⁰ rad |
| C04 follower swing recovered from the cam | Program against the drop test | 2.1 x 10⁻¹⁰ rad |
| C04 pressure angle, swinging follower | Vector formula against the numeric normal | 6.1 x 10⁻¹¹ rad |
| C04 and C05 curvature of the pitch curve | Closed form against the three-point circle | 2.3 x 10⁻⁷ |
| C05 flat-face profile radius | Rb + s + s″ against the three-point circle | 1.2 x 10⁻⁶ |
| Three hand formulas: disc-cam lift with offset, cosine rule for the roller centre, radius at the cam's tip | Hand formula against the general calculation | 3.5 x 10⁻¹⁶ or better |
| Draft 1.1: smallest pitch radius searched up to the joins | Closed form against the three-point circle, extrapolated to each join | 6.0 x 10⁻⁶ |
| Draft 1.1: largest v, a, j over a stroke | Closed-form peak against central differences | 1.9 x 10⁻⁶ |
| Draft 1.1: pressure angles (translating and swinging) | Formula against the numeric normal | 9.5 x 10⁻¹¹ rad |
| Draft 1.2: brief cam's peak pressure angle; least roller for 30° | Formula against the numeric normal | 8.7 x 10⁻¹¹ rad; 7.9 x 10⁻¹⁰ |
| Draft 1.2: smallest pitch radius on the rise, and with the least roller | Closed form against the three-point circle | 7.7 x 10⁻⁷ |

The largest figures are the size expected of the numerical step (three points, or a difference taken beside a join), not of the closed form. One comparison is kept out of the table on purpose: a flat face dropped on the design-brief cam of C05 does **not** recover the program (it is held off by up to 3.54 mm), because that cam cannot be followed by a flat face. That is a finding of the plan (section 6.5), not a disagreement.

**0.6 What this plan does not do.** It writes no lesson text for release, no chapter SSOT, no `topic.ts`, no runtime code and no executable test. It edits nothing outside `chapters/CH04-cams/`. Wording in quotation marks is draft `[New]` wording so that nothing is left to be invented later; faculty may change every sentence.

**0.7 Corrections in this draft.** One row for each finding the specifications (revision 0.3, section 5.5) recorded against draft 1.0 or against a starter. "Stands" means draft 1.0 is kept, with the reason. Numbers were checked against the reference output, including the values added at its end for this draft.

| Finding | What changed, or why not |
|---|---|
| C01-R1 | LO1 and case W2: "where its line lies" is for sliding followers only; W2 (iv) is given its line |
| C01-R2 | Stands: LO1's "slides or swings" has no Experiment handle, but it has a concept block, cases and items (quality check D3); the model has no swinging follower |
| C01-R3, C02-R6, C03-R6, C04-R6, C05-R11 | Six to ten cases per topic instead of four (section 6) |
| C01-R4 | 6.1 activity 1: "10 mm inside it all the way round" reworded; the gap along a line from O is 10.00 to 10.26 mm |
| C01-R5 | Stands: not an error; the specification derives the offset angles the plan found by search |
| C01-R6 | CG3: 2 percent no longer proposed for calculated answers. Of the finding's two examples one is inside 2 percent (20.38 against 20.00, 1.9 percent) and one just outside (13.09 against 13.42, 2.5 percent); the first is enough |
| C01-R7 | 4.3: no prime circle or pitch curve reported for a flat face in C01 |
| C01-R8 | CM4: a flat face has no line-offset limit; ranges are the topic's |
| C01-R9 | CC3 and 6.1: s is measured from the lowest position |
| C01-R10 | CM1: C01 uses M01's words, no computed edge |
| C01-R11, C02-R7, C03-R13, C04-R16, C05-R6 | CM2 rewritten: closed forms and bounded root finding in the application; grid and bisection for design searches; golden-section only as a check |
| C01-R12, C03-R16 | CC5: a speed is stated only where rates are shown |
| C01-R13 | H-04: the starter's "pitch radius" is the prime radius |
| C02-R1 | "Five ways" is now "Four ways" (section 1 and 6.2) |
| C02-R2 | "No step" for the cycloidal law now says velocity and acceleration only; its jerk steps by 790 m/s³ (section 1, 6.2, 6.5) |
| C02-R3 | CP3: ranges changed to v ±0.5 m/s, a ±20 m/s², j ±1000 m/s³ |
| C02-R4 | CC6: three significant figures for v, a and j |
| C02-R5, C05-R9 | "None" for a jerk is now "0 between the joins; not finite at them" |
| C02-R8 | CM4: zero dwells and a stroke meeting a stroke |
| C02-R9, C04-R4 | CM1: C02 gives its laws without a lift; C04 reads them |
| C02-R10, C03-R9 | Principle 1 and 6.2: C02 draws the preset cam only, as a fixed picture |
| C02-R11 | Stands: 6.2 already says the signs reverse on a return, and the starter's check is right |
| C02-R12 | CC7: one-sided values only for the quantity that steps |
| C02-R13 | 6.2 LO1: "read", not "draw and read" |
| C02-R14, C03-R15 | Stands: C01 records the shared trace point and cam frame; no plan text to change |
| C03-R1 | Stands: H-03 already says the check is right on the low dwell only; C03-F0 now records both values |
| C03-R2, C04-R3, C05-R2 | CM1 and 6.5: each geometry owner gives its pitch curve's radius; C05 teaches and uses it |
| C03-R3 | CM1 and 6.3 LO4: C03 says whether a flat face can follow; C05 designs to it |
| C03-R4, C04-R5 | CG2: tools added for a right-angle line, turning a point about a point, snapping to a crossing, and measuring |
| C03-R5, C03-R7, C04-R13 | CG3: pressure angle calculated, not measured; bands measured from O to the expected point; arc travel for a swing |
| C03-R8, C04-R11, C05-R13 | CM4 and section 6: uniform velocity with a roller or flat face is unsupported; 25.5° removed from 6.5 |
| C03-R10 | CC3: offset stops helping the rise past a point |
| C03-R11, C04-R8 | CC3, CC4 and 6.4: sign words for the pressure angle |
| C03-R12 | 6.3: what the offset does and does not change for a flat face |
| C03-R14, C04-R14 | CC7: radii step where acceleration steps, and are given from both sides |
| C04-R1 | Stands: H-08 already says the starter's point is a check of the formula, not a layout |
| C04-R2 | Stands: concerns the starter's wording, not this plan |
| C04-R7 | 6.4 LO4: checking offered candidates; the search is C05's |
| C04-R9 | 6.4: with a larger swing the rise's largest value is at its end; searches include stroke ends |
| C04-R10 | 6.4: the tangent and pressure-angle formulas now hold for both directions of turning (checked numerically in the added output block) |
| C04-R12 | CM4: two more impossible layouts; the arm's own body is not modelled |
| C04-R15 | 6.4: the radius is given only where the pitch curve is convex |
| C04-R17 | Stands: no shared module until a second real reuse (master A3) |
| C05-R1 | Stands: H-02 already says 25 per metre belongs to the 40 mm pitch circle |
| C05-R3 | 6.5 P1: completed with a return and dwells; the rise's values are unchanged |
| C05-R4 | 6.5 laws table: 32.61 mm, not 32.64 mm, for uniform acceleration (32.6064 mm at the inner join of the return). Output line 349 keeps the old figure so that cited lines do not move; the added block gives the right one |
| C05-R5 | 6.5: no limit figure for a swinging follower; the limit is an input |
| C05-R7 | 6.5: the nose formula's condition |
| C05-R8 | 6.5 activity sentences: 33 mm gives just under 30° (32.92 mm gives 30°); the point forms at a return of 32.9° |
| C05-R10 | 6.5 blueprint: the table must include the least s + s″ |
| C05-R12 | Stands: 6.5 already states the sign reversal of the starter's formula |

C01-Q to C05-Q rows in the same sections ask things of other topics, not of this plan. Two things the specifications do differently are not findings and are recorded where they apply: C05's fourth objective (6.5) and C05 not showing the displacement diagram on entry (CD-9).

**0.8 Corrections in draft 1.2.** Places where draft 1.1 differed from the audited specifications. The specification is followed.

| Where | What changed |
|---|---|
| 1, CP1 | C05 shows the pressure-angle plot, not the displacement diagram, on entry |
| CF2 | C03 draws two of the four curves in other line styles |
| CG2 | The learner, not the application, draws the roller circles and face lines |
| CM2 | C04 uses golden-section search in the application, for its smallest radius |
| 6, 10.2 | Difficulty differs by topic; C03 has nine cases, so forty-one in all |
| 6.1 (C01) | LO2 names curves rather than marking them; case W2 gives each line in the question; assessment types |
| 6.2 (C02) | Assessment types |
| 6.3 (C03) | Practice case P009 added; what is solved twice; what More holds |
| 6.4 (C04) | "Along the normal"; what More holds; assessment types |
| 6.5 (C05) | Return peak at 213.8°, not 213.9°; a larger roller as a fifth change; rise-only radii of P009; assessment types |

Not folded in: the misconceptions, concept blocks and extra clauses of objectives that the specifications add. They add to this plan and contradict nothing in it.

## 1. The chapter in one page

**The chapter's question.** Chapters 1 and 2 took a mechanism and asked how it moves and how fast. This chapter turns the question round: **you decide how the follower must move; what shape must the cam be, and will that shape work?**

**The design decision that shapes everything.** Each screen shows two drawings of the same thing, side by side and tied together: the cam with its follower, and one plot, which is the displacement diagram except in C05, where the pressure-angle plot takes its place (CD-9). A dot on the plot and the follower on the cam move as one. The learner comes to read either drawing as the other `[New]`.

**One cam, met four times `[New]`.** Topics C02 to C05 keep one set of numbers, so that a result met once is recognised when it returns.

| Name used in this plan | Numbers |
|---|---|
| The disc cam (C01 only) | A round disc of radius 40 mm turning about a point 10 mm from its centre; roller radius 10 mm. Needs no motion law |
| The chapter cam (C02, C03, C04) | Base circle radius 30 mm, roller radius 10 mm, lift 20 mm. Rise in 0° to 120°, dwell to 180°, return in 180° to 270°, dwell to 360°. Simple harmonic rise and return. Cam turns counter-clockwise at 200 rev/min, so the rise takes exactly 0.100 s |
| The design brief (C05) | The chapter cam with the return shortened to 60° |

| ID | Title `[Repo]` | The learner's question `[New]` | The one idea | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|
| C01 | Cam/follower basics | The roller runs on the cam's edge. Is the edge the curve that sets the follower's motion? | The motion is set by the path of the roller's centre around the cam (the pitch curve), not by the edge alone | "The cam alone decides the motion"; "base circle and prime circle are the same" |
| C02 | Follower motion laws | Four ways to lift a follower 20 mm in a tenth of a second. Which needs the least acceleration, and which asks for an acceleration that is not finite? | A law is judged by its velocity, its acceleration and its jumps, not by its displacement curve, which looks much the same for all of them | "A smooth-looking displacement curve means a smooth motion"; "steady speed is the gentlest way to lift" |
| C03 | Translating cam profiles | The follower must rise, wait, come back and wait. What shape of cam does that, and why does the same motion need three different cams for a knife edge, a roller and a flat face? | Hold the cam still and carry the follower round it; the cam is the curve that touches the follower in every position | "The cam for a roller is the pitch curve made smaller"; "pressure angle is a property of the cam alone" |
| C04 | Oscillating roller cam | The follower now swings on a pivot. Is the cam the same shape, and does it matter which way the cam turns? | The roller centre moves on an arc, so the same law gives a different cam, and the two directions of rotation are not alike | "A swinging follower is a sliding follower with a hinge"; "the direction of rotation does not matter" |
| C05 | Cam design constraints | The return must now be done in 60° instead of 90°. The drawing can still be made. Will the cam still work? | Three checks: the follower must not be pushed too far sideways, the cam must be a shape that can exist, and the motion must not jump | "Any displacement diagram can be made into a cam"; "a smoother law costs nothing" |

**Headline numbers the learner will discover** (all `[Derived]`; section 6 gives the cases).

- The disc cam lifts a knife edge, a roller and a flat face the same 20 mm, but at a quarter turn they have risen 8.73, 8.99 and 10.00 mm. Same cam, three motions.
- Lifting 20 mm in 0.100 s: uniform velocity needs only 0.20 m/s but an acceleration that is not finite at both ends; simple harmonic peaks at 9.87 m/s² and starts with a jump of that size; uniform acceleration needs 8.00 m/s², the least; cycloidal needs 12.57 m/s², the most of the four, and is the only one of the four whose velocity and acceleration never jump (its jerk still does).
- On the chapter cam the roller is pushed at most 17.0° off its line of travel on the rise and 22.2° on the quicker return. Moving the follower line 5 mm to the right changes these to 11.5° and 27.3°: offset helps one stroke and hurts the other.
- With a flat face the point of contact wanders 15 mm to one side on the rise and 20 mm to the other on the return, so the face must be at least 35 mm wide.
- A follower arm of 75 mm swinging 15° on the same program is pushed at most 12.6° off its travel on the rise and 27.4° on the return. Turn the cam the other way and the figures become 22.9° and 17.7°.
- Shortening the return to 60° raises its largest pressure angle to 31.5°. A base circle of 32.9 mm, or a follower line 1.7 mm to the left, or a return of 63.6°, or a roller of 12.9 mm, each brings it back to 30°. A smoother law makes it worse: 36.1° for the 3-4-5 polynomial and 37.8° for cycloidal.
- With a roller, that 60° return leaves a profile radius of 14.0 mm at the tip of the cam. With a flat face it cannot be made at all unless the base circle is larger than 70 mm.

## 2. What exists today, and what is missing

### 2.1 Audit of the repository `[Repo]`

| Item | State at `2f8ea5d` |
|---|---|
| Topic SSOTs | Five starters, `topics/C01-*` to `topics/C05-*`, each 3.7 to 3.8 KB, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)". Each has six short sections that mostly instruct a future author |
| Topic code | None. No `topic.ts`, model, lesson or test in any C folder; each has `assets/`, `draft/`, `reference/` and `tests/` folders and a `draft/PROMPT.md` |
| Chapter SSOT or plan | None for this family before this file. `chapters/` holds Chapters 1 and 2 only |
| Catalogue | C01 to C04 are tagged N/R2 (C02 N+E), C05 is E/R3; all five are "planned" |
| Master queue | Q3 places C01, C02, C03, C04 after G06 and C05 later, after G07 |
| Chapter rules in force | The Chapter 1 SSOT governs Chapter 1 only (its CS8). The Chapter 2 SSOT is a draft for K01 to K07. Neither applies to C topics yet |
| Shared parts | `src/shared/construction/`, `src/shared/kinematics/`, `src/shared/learning/`, `src/shared/plant/`, `src/shared/ui/` exist from Chapters 1 and 2. None draws a cam or a displacement diagram |
| Earlier mention of cams | Chapter 1 SSOT open item OI-15: "Cam model ownership (C01) and contact assumptions; use a clearly labelled conceptual comparison if dynamic contact is not qualified." The M01 station notes list "the cam and spring follower" as not done |
| Starter header | Each starter cites master v0.9; the master is now revision 0.11 |

The table is the state at the first baseline. At `4b22721` (24 December 2026) the five topic specifications are rewritten to revision 0.3, each with `draft/content.md`, `draft/fixtures.json` and its own reference script; there is still no topic code and no chapter SSOT `[Repo]`.

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| H-01 | The five candidate hand-checks in the starters (section 5 of each) were executed. Four are correct as written; the fifth has one correct number and one number that is correct only for a curve the sentence does not name (H-02) | `[Derived]` output block "Starter hand-checks" | Kept as the first fixture of each topic. The starters are not edited here (CD-11) |
| H-02 | C05 starter: "Circular pitch radius 40 mm, inward roller offset 5 mm gives 35 mm, κ = 25 m⁻¹". The 35 mm is correct. 25 m⁻¹ is the curvature of the 40 mm pitch circle. The 35 mm circle it has just produced has curvature 28.571 m⁻¹. The sentence does not say which curve κ belongs to | `[Derived]`: 25.000000 and 28.571429 per m | Recorded as: correct for the pitch circle, wrong if read as the profile. The topic SSOT must name the curve (done: C05-F0) |
| H-03 | C03 starter: "Centered knife-edge dwell base 30 mm gives radius 30 mm". True on the dwell at zero lift. On a dwell at full lift the radius is base plus lift | `[Derived]`: 30.000000 mm and, with a 20 mm lift, 50.000000 mm | Recorded as correct for the low dwell; the topic SSOT must say which dwell (done: C03-F0) |
| H-04 | C01, C02 and C04 starters: 35 mm; s = 0.01 m, v = 0.1 m/s, a = 0; roller centre (0.05, 0) m | `[Derived]` | Correct. C01's starter calls the 35 mm a "pitch radius"; it is the prime radius (C01-R13) |
| H-05 | The C03 starter's formula for an in-line roller, tan φ = s′/(Rp + s), agrees with the numeric normal of the pitch curve to 4.5 x 10⁻¹¹ rad | `[Derived]` | Used, and extended to an offset follower (6.3) |
| H-06 | The starters name no cam, dimension, speed or learner sentence | All five | Section 6 fixes each |
| H-07 | C01 comes before C02 and C03 in the starters' prerequisite edges, yet a cam profile normally needs a motion law (C02) and a construction (C03) | Starter section 1 of each | C01 is planned on a round disc cam, which is a complete cam with closed-form motion and needs no law (CD-6) |
| H-08 | The C04 starter's check point puts the pivot to the right of the cam with the arm pointing back at it (ψ = π). That is a check of the formula, not a layout a learner could use: the roller centre lies on the line of centres | Starter C04 section 5 | The preset puts the pivot on the left with the roller above the line of centres, so that the lift is counter-clockwise (rule CC4). The formula is the same |
| H-09 | Every starter says "Propose 2d-only" | Starter section 4 | Adopted (rule CV1). A Plant visit is not designed here (CD-8) |
| H-10 | The starters name "no contact guarantee" as a boundary of C01, and Chapter 1 OI-15 leaves the contact assumption open | Starter C01; Chapter 1 SSOT | Rule CC8: the models are geometry only and assume contact; no force, spring or jump is computed or claimed |
| H-11 | `docs/STATUS.md` (22 December entry) records "Python is not installed on this machine". Python 3.11.9 runs here as `py -3.11` | `[Run]`, appendix B | Reported; `docs/` is not edited by this plan |

## 3. Design principles for this chapter

The principles of the Chapter 1 and Chapter 2 plans carry over where they apply. This chapter adds six, each a design position to be tested with students, not evidence of learning `[New]`.

1. **Two drawings, one dot.** The cam and one plot are on screen together, and one marker links them. The plot is the displacement diagram, except in C05, where the pressure-angle plot takes its place. In C02 only the preset cam is drawn; other programs show the follower alone.
2. **The motion is chosen first.** The learner sets what the follower must do and then looks for the cam. A cam is never shown as something to memorise.
3. **Hold the cam, carry the follower.** The cam is found by stopping it and taking the follower round it against the rotation. The learner sees the swap of viewpoint happen, once, before any construction.
4. **A jump is shown as a jump.** A step in velocity or acceleration is drawn as a step, and a value that is not finite is drawn as leaving the plot. No tall spike stands in for it.
5. **One scale for everything being compared.** Laws compared on one screen share one vertical scale, so "taller" always means "larger".
6. **Every fix has a price.** In the design topic each change that cures one fault shows what it costs in size, in the other stroke or in acceleration.

## 4. Proposed chapter rules

These are proposals. A chapter SSOT is **not** written with this plan; it follows the owner's decisions (section 10.1).

### 4.1 Structure

**CN1. Same structure as the earlier chapters.** Six sections per topic with the labels Overview, Concepts, Experiment, Solved problems, Assessment, Recap (master L1). For the Experiment, the Chapter 1 clauses X1 to X10 (clutter budget, one vocabulary, one model, safe exploration, optional unmarked guess, progress, no scores, paused entry, equivalent input, wording) and V1 to V8 (one screen, one handle, at most three activities, More on request) are proposed for C01 to C05, as the Chapter 2 draft proposes them for K01 to K07. They do not apply until a chapter SSOT says so (CD-2).

**CN2. Routes.** `#/lab/C0x/<section>` as today. A chapter page at `#/chapter/C` is possible under master U1 and is not planned here. The 52-topic and 312-route counts do not change.

**CN3. Order.** Display order C01 to C05. Any build order is master Q3's. This plan orders documents only (section 7).

### 4.2 Frame, signs and units

**CC1. Convention `C-xy-ccw-v1` `[New]`.** Cam centre O at the origin. x to the right, y up, angles and angular rates counter-clockwise positive (master S1). SI units inside every model: m, rad, s. On screen: mm, degrees, rev/min, m/s, m/s², m/s³.

**CC2. Cam angle.** θ is the angle the cam has turned from the start of the rise, counter-clockwise positive. In every preset the cam turns counter-clockwise at a constant speed. A clockwise cam appears once, as a what-if in C04. Consequence for every drawing: on the cam, the stations are stepped off **clockwise**, against the rotation.

**CC3. Translating follower.** It moves along a vertical line above the cam. Displacement s is measured upward from its lowest position. The follower line is x = e: e = 0 is **in line** with the cam centre; e > 0 is a line to the right of the centre. The trace point starts at height √(Rp² − e²) above O. With a counter-clockwise cam, e > 0 lowers the pressure angle on the rise and raises it on the return, up to a point: on the chapter cam the rise's largest value falls from 17.0° (in line) to 11.5° at 5 mm and rises again to 14.5° at 10 mm, where the value on the dwell takes over `[Derived]`. The pressure angle's sign is counter-clockwise from the line of travel, positive leaning left; learners see the size and the side in words. s is measured from the lowest position over the turn, which with an offset is not always the position at θ = 0 (C01).

**CC4. Swinging (oscillating) follower.** Pivot P at (−c, 0), to the left of the cam. Arm length L. The arm direction ψ is measured counter-clockwise from +x. The roller is above the line of centres. The swing λ is measured from the lowest position and is counter-clockwise positive, so ψ = ψ0 + λ. The starting direction follows from the cosine rule: cos ψ0 = (c² + L² − Rp²)/(2cL). A positive pressure angle leans away from the pivot.

**CC5. Declared cam speed.** Every preset that shows a rate states one constant cam speed. C01 shows none; C03 shows no time, although the program it reads carries a speed. Displacement and its slope s′ = ds/dθ belong to the cam's shape and do not depend on speed. Velocity, acceleration and jerk are shown **for the declared speed**: v = ω s′, a = ω² s″, j = ω³ s‴. The text beside each plot says so ("Shown for a cam speed of 200 rev/min"). They do not depend on how fast the learner drags the cam (Chapter 1 rule V5).

**CC6. Rounding.** Displacements and radii in mm to two decimals. Angles to whole degrees in sentences and one decimal in More. Pressure angles to one decimal. Velocities in m/s, accelerations in m/s² and jerks in m/s³ to three significant figures (two decimals would print −0.0724 m/s as −0.07). Tables in this plan keep their own rounding. Every displayed number is formatted from the model's value at display time; no sentence contains a typed-in result.

**CC7. Values that are not finite.** Where a law's velocity steps, its acceleration is not a finite number; where its acceleration steps, its jerk is not. The model returns the two one-sided values and names the join. The screen shows "Not defined here: the velocity steps" (master U5), never a large finite number and never zero. The two one-sided values are shown for the quantity that steps; the quantities above it read "Not defined here" (at a velocity step both one-sided accelerations are zero, and neither is the acceleration there). Where acceleration steps, the pitch curve's radius of curvature and the flat face's profile radius step too, and are given from both sides.

**CC8. What the models leave out.** Every model in this chapter is geometry and kinematics of rigid, ideal parts. The follower is **assumed** to stay on the cam. No spring, weight, force, torque, contact stress, wear or follower jump is computed, and no learner sentence claims one. An acceleration may be compared with standard gravity (9.80665 m/s²) as a size only, and only in More. Where the geometry itself fails (a profile that turns back on itself), the screen says that the cam cannot be made or followed, and why.

### 4.3 Symbols and vocabulary

Plain word first, engineering term second (Chapter 1 rule X10). The engineering terms are `[Memory]`; which textbook's names the students are examined on is faculty item FC-1.

| Symbol | Plain words | Term | Unit on screen |
|---|---|---|---|
| θ | How far the cam has turned | Cam angle | degrees |
| ω, N | How fast the cam turns | Cam speed | rad/s, rev/min |
| h | How far the follower travels in all | Lift | mm |
| β | The cam angle one stroke takes | Angle of rise, angle of return | degrees |
| u | The fraction of that stroke done so far, (θ − θ0)/β | none | none |
| s | How far the follower is above its lowest position | Displacement | mm |
| s′, s″, s‴ | Slope of the displacement diagram, and its slopes | none | mm/rad, ... |
| v, a, j | How fast, how quickly that changes, how quickly that changes | Velocity, acceleration, jerk | m/s, m/s², m/s³ |
| Rb | The smallest circle that fits inside the cam, about its centre | Base circle | mm |
| Rr | Radius of the roller | Roller radius | mm |
| Rp | The circle the roller's centre sits on at zero lift, Rb + Rr | Prime circle | mm |
| e | How far the follower's line misses the cam centre | Offset | mm |
| φ | The angle between the push on the follower and the way it can move | Pressure angle | degrees |
| ρ | The radius of the circle that fits the curve at one point | Radius of curvature | mm |
| c, L | Pivot distance, arm length (swinging follower) | none | mm |
| ψ, λ | Direction of the arm; how far it has swung | Follower angle, swing | degrees |

Words used on screen, each `[Memory]`: cam; follower; knife edge, roller, flat face; in line, offset; trace point (the knife edge's tip, the roller's centre, or the point of the flat face on the follower's line); pitch curve (the path of the trace point around the cam); cam profile (the cam's own edge); rise, dwell, return; displacement diagram; undercutting. For a flat face C01 draws and reports no prime circle or pitch curve; in C03 the path of the face's trace point is a construction line, not the cam.

### 4.4 The cam drawing

**CF1. True shape.** The cam is drawn with equal scales in x and y and a printed scale bar (master L3, U9).

**CF2. Four curves, four line styles.** Base circle: thin solid. Prime circle: short dashes. Pitch curve: long dash and dot. Cam profile: thick solid. Each carries its name on a leader line. Colour is never the only difference (master U6). C03 departs: it draws the prime circle thin dashed and the pitch curve dotted.

**CF3. The marker.** One dot on the displacement diagram and one on the cam (the trace point) are the same model state. Dragging either moves both.

**CF4. Held-cam view.** One button, "Hold the cam", redraws the same state with the cam still and the follower carried round clockwise. Nothing in the model changes; it is a display choice and is labelled as one (master U7). It replaces the turning view; the two are never animated at once.

### 4.5 Plots of displacement, velocity, acceleration and jerk

**CP1. The displacement diagram is always shown.** Chapter 1 rule X1 allows no graph on entry "except an explicitly justified essential value or visual comparison". Justified here: in this chapter the displacement diagram is the object being studied, as the mechanism is in Chapter 1. One diagram, s against θ, is on screen on entry. Velocity, acceleration and jerk appear on request, one at a time (CD-9). C05 departs: its pressure-angle plot is on screen on entry and the diagram is in More.

**CP2. Axes.** Horizontal: cam angle from 0° to 360°, ticked every 30°, with the strokes named above the axis (Rise, Dwell, Return, Dwell). A second scale in seconds at the declared speed is available in More. Vertical: one quantity per plot, with its unit on the axis: s in mm, v in m/s, a in m/s², j in m/s³. Two units never share an axis (master U5).

**CP3. One fixed scale per activity.** Within an activity the vertical range of each plot is fixed for every case offered there and printed on the axis. It does not change when the learner picks another law. Proposed for the C02 comparison, over the whole turn at 200 rev/min with the rise law changing and the return kept simple harmonic: s from 0 to 25 mm; v from −0.5 to +0.5 m/s; a from −20 to +20 m/s²; j from −1000 to +1000 m/s³. The largest sizes to be shown are 0.42 m/s and 17.5 m/s² (the return) and 790 m/s³ (the cycloidal rise) `[Derived]`. A case that changes both strokes, or the 3-4-5 polynomial (1200 m/s³ on the rise), needs its own range.

**CP4. Jumps and values that are not finite.** A step is drawn as two end dots joined by a dotted vertical line. The filled dot is the value on the stroke that starts there. No sloping line is drawn across a step (master U4). A value that is not finite is drawn as an arrow leaving the plot with the words "not finite", carries no number, and reads "Not defined here" in the table (CC7).

**CP5. Where the curve comes from.** Each curve is drawn from the closed form at every whole degree and at each join. Peaks are the model's closed-form peaks, never the largest sample. The cursor reads the model's value at its exact angle.

**CP6. The same laws without units.** More offers f, f′, f″ and f‴ against u, with the table of peak coefficients (section 6.2). It shows that each law has one shape whatever the lift, angle and speed.

**CP7. Without colour or sight.** Laws compared on one plot differ in line pattern (solid, long dash, dot, dash and dot, double dash) and carry a label at the right-hand end. Every plot has a table of exact values (master U5, U6).

### 4.6 Constructions (master L3 applied)

**CG1. Where.** C03 and C04: an unmarked Experiment activity, guided Solved problems with feedback per step, and marked items in Assessment. Twelve stations at 30° unless the case states otherwise `[Memory]`.

**CG2. Tools, and no others.** A circle about a point with a typed radius. A line through the centre at a typed angle. A line touching a named circle (for the offset circle). A length stepped off from a circle along a line. An arc of typed radius about a point (the arm of C04). A line through a point at right angles to a line (flat-face lines, C03). A turn of a point about another point by a typed angle (the arm at each station's swing, C04). Mark a point, snapping to the crossing of two drawn curves. A measure of distance and angle, ungraded. Undo and redo. Each has a form and keyboard route. The learner places the points and draws the roller circles or face lines with these tools; the application draws the smooth curve through the points and the cam from the learner's own circles or lines, and says so.

**CG3. Marking rule, a starting proposal.** A constructed station point is accepted within 2° in direction and within 3 percent of the lift in distance, both measured from O to the expected point (an offset station is not on a line through O). A swing has no lift in millimetres: C04 uses 3 percent of the arc travel. A pressure angle is calculated, not measured on the drawing, because the tools cannot give the normal to a learner's curve. A calculated answer is **not** accepted within 2 percent, the figure draft 1.0 took from the Chapter 2 draft (its KC4): in C01 that accepts a wrong follower's answer. The specifications use 0.5 percent or 0.02 mm and 0.5° (C01), and 1 percent plus a stated absolute tolerance (C02 to C05). Geometry is marked, never pixels. All these figures need faculty review (FC-7).

### 4.7 Models

**CM1. One owner per equation set** (master P2, A3). The prerequisite edges are the starters' proposals and no others. No API is frozen here.

| Owner | Owns | Prerequisites (starter proposal) | Would consume |
|---|---|---|---|
| C01 | Follower classification; trace point, base and prime circle relations; the round disc cam with knife edge, roller and flat face, in line and offset | M01 | M01's words only; no computed edge |
| C02 | The normalised laws f(u) and their three derivatives, also given without a lift (`shape`); a rise-dwell-return program; rates at a declared speed | C01 | Nothing computed |
| C03 | Pitch curve of a translating follower and its radius of curvature where convex; roller and flat-face profiles; pressure angle of a translating follower; flat-face contact point, face width, profile radius and whether a flat face can follow | C01, C02 | C02's program |
| C04 | Geometry of the swinging follower; its pitch curve, its radius of curvature where convex, and its profile; its pressure angle | C01, C02 | C02's `shape` outputs, times the swing |
| C05 | Curvature as a taught quantity and a design rule; undercut tests; designing to a limit (searches and changes) | C02, C03, C04 | C02's program; C03's and C04's curves, pressure angles and radii |

Each geometry owner computes the radius of curvature of its own pitch curve; C05 never derives it (C05-R2). The graph has no cycle. The 3-4-5 polynomial is one more law and would be owned by C02 even though it is first taught in C05 (CD-7).

**CM2. Closed form in the application.** Every displayed quantity is an explicit formula. A peak with a closed form uses it (every motion law, every extreme of the disc cam). A peak without one is found by bounded root finding on the closed-form derivative, with stroke ends and inner joins as candidates, and ties reported as ties. A design search (C05) is a grid, a check that the rule changes only once, and bisection, with four stated outcomes; where the rule does not change only once, no single answer is given. Golden-section search is an independent check, except that C04 also uses it, after a fixed scan, to find the smallest convex radius. Nothing depends on the frame rate.

**CM3. Fixtures.** Each topic's fixtures are to be cut from `reference/ch04_reference_output.txt`, which was produced without the application's code (master S4). Proposed tolerance: 1 x 10⁻⁹ relative to the natural scale for closed forms. The specifications cut theirs from their own reference scripts, which cite this output by line, so no existing line of it may change or move.

**CM4. States that are not ordinary results.** Inputs that cannot be a cam (an offset not smaller than the prime radius, strokes that do not add to 360°, an arm too short to reach the prime circle) are invalid input. A dwell may be zero, and a stroke that meets a stroke is judged by the same join rule. A uniform-velocity stroke gives the pitch curve corners: a knife edge can follow it, a roller or flat face is declared unsupported. A swinging arm past the line of centres, or a pivot the cam would reach, is also an impossible layout; clearance of the arm's own body is not modelled. A flat face has no line-offset limit. Each topic states its input ranges. A quantity that is not finite is reported as such for that quantity only (CC7). A profile that turns back on itself is a valid calculation with a stated verdict, "cannot be made", not a failure of the model.

### 4.8 Visualisation

**CV1. Experiment `2d-only` for all five topics.** A plate cam and its follower move in one plane; nothing in the five topics needs depth. This is the starters' own proposal.

**CV2. No Plant visit is designed here.** Chapters 1 and 2 pair the Experiment with a Plant visit. For this chapter none is proposed in this draft; the Plant visit tab is absent until a station is approved (Chapter 1 rule N8). Whether a cam bench is wanted is owner decision CD-8.

## 5. Shared parts to build once (a proposal only)

Nothing here is built or authorised. Master A3 allows a shared part only on actual reuse; each row would start inside one topic.

| Part | What it would accept | Used by | Notes |
|---|---|---|---|
| Motion diagram | Series of points, join positions, "not finite" marks, one cursor. No equations (master A3: shared plots accept data, not physics) | All five | Implements CP1 to CP7. No chart package (master A2) |
| Cam stage (2D) | Point lists for the four curves, the follower's pose, the scale. No physics | C01, C03, C04, C05 | Implements CF1 to CF4 |
| Construction tools | The circle, arc, tangent and step-off tools of CG2 | C03, C04 | An extension of `src/shared/construction/` `[Repo]`, which today serves the Chapter 2 diagrams |
| Solved problems and Assessment pages | Cases and items as data | All five | `src/shared/learning/` `[Repo]` as it stands |
| Session | Case, cam angle, declared speed | Each topic | Topic-local first |

No new npm dependency is proposed anywhere in this plan.

## 6. Topic plans

Every topic uses the same ten headings. Sentences in quotation marks are draft `[New]`. Numbers are `[Derived]` unless tagged otherwise. Teaching statements are `[Memory]` and need faculty review.

Common to all five:

- **Sections.** Overview, Concepts, Experiment, Solved problems, Assessment, Recap.
- **Controls in the Experiment.** Play, Reset this, one activity action, More, Next (five at most, Chapter 1 rule V2).
- **Cases.** Two worked (W) and two practice (P) per topic are planned here, with new numbers. Master L2 asks for a worked and a practice case per distinct method, which needs more: the specifications have six (C01), eight (C02, C04), nine (C03) and ten (C05), forty-one in all.
- **Assessment.** Two unseen items per objective, free retry, feedback per item. The items are **not written in this plan**; they are written with each topic SSOT from new parameter sets run through the reference script.
- **Difficulty and time.** As the specifications give it: C01 introductory, C02 and C03 intermediate, C04 intermediate to advanced, C05 advanced. No time estimate is offered, because none can be supported before a student test.

---

### 6.1 C01 Cam/follower basics

**1. Identity.** Prerequisite M01 (starter proposal). Owns the follower classification, the circle definitions and the disc cam (CM1).

**2. Question.** "The roller runs on the cam's edge. Is the edge the curve that sets the follower's motion?"

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Classify a follower three ways: how it moves (slides or swings), what touches the cam (knife edge, roller, flat face) and, for a sliding follower, where its line lies (in line or offset) |
| LO2 | On a drawing, name the trace point, base circle, prime circle, pitch curve and cam profile, and calculate the base, prime and pitch-circle radii of a disc cam (prime radius = base radius + roller radius) |
| LO3 | Explain, with one cam and three followers, that the follower's motion is set by the pitch curve and not by the profile alone, and read the lift and the angle of rise from one turn |

**4. Wrong ideas addressed `[Memory]`.** (a) The roller rolls on the pitch curve. (b) Base circle and prime circle are two names for one circle. (c) The cam alone decides the motion. (d) Lift is the cam's largest radius. (e) The cam pulls the follower back down; in the model contact is assumed and nothing is said about what keeps it (CC8).

**5. Science.** A disc of radius R turns about O; its centre is a distance q from O. At θ = 0 the disc centre is straight below O, so an in-line follower is at its lowest. Height of the trace point above O:

- Flat face: y = R − q cos θ, at any offset.
- Knife edge on the line x = e: y = −q cos θ + √(R² − (e − q sin θ)²).
- Roller: the same with R + Rr in place of R.
- Base circle radius R − q. In line, the lift is 2q for all three. The roller's pitch curve is a circle of radius R + Rr about the disc centre.
- Offset: lowest and highest heights are √((R ∓ q)² − e²) for the knife edge, with R + Rr for the roller. s is measured from the lowest height; with an offset the follower is not there at θ = 0 (knife edge 0.45 mm up at e = 10 mm).

The knife-edge expression has the form of the piston position of a slider-crank with crank q and rod R, and the flat-face expression that of a Scotch yoke; this is noted as a link to Chapter 1 and was not compared with the M04 or M06 models.

**6. Preset and reference numbers.** The disc cam: R = 40 mm, q = 10 mm, roller 10 mm. Base circle 30 mm, prime circle 40 mm, pitch curve a circle of 50 mm about the disc centre, lift 20 mm.

| Cam angle | Knife edge (mm) | Roller (mm) | Flat face (mm) |
|---|---|---|---|
| 0° | 0.00 | 0.00 | 0.00 |
| 30° | 1.03 | 1.09 | 1.34 |
| 60° | 4.05 | 4.24 | 5.00 |
| 90° | 8.73 | 8.99 | 10.00 |
| 120° | 14.05 | 14.24 | 15.00 |
| 150° | 18.35 | 18.41 | 18.66 |
| 180° | 20.00 | 20.00 | 20.00 |

The second half turn mirrors the first. The flat face is ahead of the knife edge by at most 1.27 mm and of the roller by at most 1.01 mm, both at 90°. With the follower line 10 mm to the right: the knife edge lifts 20.71 mm and takes 187.9° to rise; the roller lifts 20.43 mm and takes 184.9°; the flat face still lifts 20.00 mm in 180.0°.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Find the circles | "Turn the cam and watch the centre of the roller." | The cam; action button Show the circles | "The roller's centre stays on a circle of 50 mm about the disc centre, a circle 10 mm larger than the disc, with the same centre." | Base 30, prime 40, lift 20 mm; the names of the four curves; along a line from the turning centre the gap between disc and pitch curve is 10.00 to 10.26 mm, not always 10 |
| 2 | Swap the follower | "Choose a follower and turn the cam a quarter turn." | The cam; three follower choices | "Same cam, same 20 mm lift, but at a quarter turn the flat face is up 10.00 mm and the knife edge only 8.73 mm." | The table above; the three height formulas |
| 3 | Move the follower off centre | "Slide the follower's line 10 mm to the right and turn the cam once." | The follower line | "The knife edge now lifts 20.71 mm and takes 188° to rise, while the flat face still lifts 20.00 mm in 180°." | Lowest and highest heights; why a flat face does not notice the offset |

**8. Solved and practice cases.**

| ID | Given | Answers |
|---|---|---|
| C01-W1 | Disc cam, R = 40 mm, q = 10 mm, roller 10 mm, in line | Base 30 mm; prime 40 mm; pitch curve a 50 mm circle about the disc centre; lift 20 mm; roller displacement 4.24 mm at 60°, 8.99 mm at 90°, 14.24 mm at 120° |
| C01-W2 | Four followers described in words: (i) a rod sliding in a guide that points at the cam centre, ending in a small wheel; (ii) a lever on a fixed pin, with a small wheel at its end resting on the cam; (iii) a rod sliding in a guide whose line misses the cam centre by 8 mm on the right, ending in a sharp point; (iv) a rod sliding in a guide whose line passes 5 mm to the left of the centre, ending in a flat plate at right angles to the rod | (i) slides, roller, in line; (ii) swings, roller (where its line lies: not used); (iii) slides, knife edge, offset 8 mm to the right; (iv) slides, flat face, offset 5 mm to the left, which on a disc cam does not change the motion |
| C01-P1 | Disc cam, R = 60 mm, q = 15 mm, roller 12 mm, in line | Base 45 mm; prime 57 mm; pitch curve a 72 mm circle; lift 30 mm; at 90° the knife edge is up 13.09 mm and the roller 13.42 mm; a flat face is up 22.50 mm at 120° |
| C01-P2 | Disc cam, R = 50 mm, q = 12 mm, knife edge on a line 15 mm to the right | Base 38 mm; lowest height 34.91 mm, highest 60.16 mm, lift 25.24 mm (24.00 mm in line); the rise takes 189.2° and the return 170.8°; a flat face would lift 24.00 mm at any offset |

W2 is a reasoning case with no calculation (master L1 allows this for a conceptual topic). The specification adds C01-P005 (worked, the preset disc with the line 10 mm to the right) and C01-P006 (practice, classification).

**9. Assessment blueprint.** LO1: pick the follower that fits three words from four described in words; say which word changes when a guide is moved. LO2: give the base, prime and pitch-curve radii and the lift of a new disc cam; pick the pitch curve from four drawn curves and work back to the disc, base and prime radii. LO3: predict which of two followers is higher at a stated angle on a new disc cam, then calculate; find the lift and the angle of rise with an offset line.

**10. Visualisation and open items.** `2d-only`: one plane, no depth. Open: CD-6 (the disc cam as the first cam), FC-1 (names), FC-9 (whether contact and follower return are mentioned), FC-11.

---

### 6.2 C02 Follower motion laws

**1. Identity.** Prerequisite C01 (starter proposal). Owns the laws and the program (CM1).

**2. Question.** "Four ways to lift a follower 20 mm in a tenth of a second. Which needs the least acceleration, and which asks for an acceleration that is not finite?"

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Read a displacement diagram (lift, rise, dwells, return) and turn a cam angle into a time at a given cam speed. Drawing one is left out: the topic has no construction tools |
| LO2 | For a named law, calculate displacement, velocity and acceleration at a given cam angle, and the largest velocity and acceleration of the stroke |
| LO3 | Say where a program has a step in velocity, acceleration or jerk, how big it is, and what it means for the next quantity up |
| LO4 | Rank laws for one stroke by largest velocity and by largest acceleration, and say which have no step in velocity or acceleration |

**4. Wrong ideas addressed `[Memory]`.** (a) A smooth-looking displacement curve means a smooth motion. (b) Steady speed is the gentlest way to lift. (c) The law with the lowest peak acceleration is the best. (d) Acceleration at a step is "very large" (it is not a finite number). (e) Doubling the cam speed doubles the acceleration (it makes it four times, and the jerk eight times).

**5. Science.** For a rise that starts at θ0 and takes β, u = (θ − θ0)/β and s = h f(u). For a return, s = h(1 − f(u)). At constant cam speed, with stroke time T = β/ω: v = (h/T) f′, a = (h/T²) f″, j = (h/T³) f‴ on a rise, with signs reversed on a return.

| Law | f(u) | Largest f′ | Largest f″ | Largest finite f‴ | Where it meets a dwell |
|---|---|---|---|---|---|
| Uniform velocity | u | 1 | 0 | 0 | Velocity steps at both ends: acceleration not finite there |
| Simple harmonic | (1 − cos πu)/2 | π/2 = 1.5708 | π²/2 = 4.9348 | π³/2 = 15.503 | Acceleration steps at both ends: jerk not finite there |
| Uniform acceleration and retardation | 2u² up to u = ½, then 1 − 2(1 − u)² | 2 | 4 | 0 | Acceleration steps at both ends and at mid-stroke: jerk not finite at three places |
| Cycloidal | u − sin(2πu)/(2π) | 2 | 2π = 6.2832 | 4π² = 39.478 | Velocity and acceleration are zero at both ends: no step in either; the jerk steps by a finite amount |
| 3-4-5 polynomial | 10u³ − 15u⁴ + 6u⁵ | 15/8 = 1.875 | 10/√3 = 5.7735 at u = 0.2113 | 60, at both ends | Velocity and acceleration are zero at both ends; jerk steps by a finite amount |

The first four are the catalogue's laws for C02. The fifth is taught in C05 (CD-7); C02 mentions it only in More. For a return the signs of v, a and j are reversed.

**6. Preset and reference numbers.** Lift 20 mm in 120° at 200 rev/min (20.944 rad/s): T = 0.1000 s, so h/T = 0.200 m/s, h/T² = 2.00 m/s², h/T³ = 20.0 m/s³.

| Law | Largest velocity (m/s) | Largest acceleration (m/s²) | Largest finite jerk (m/s³) | Step where it meets a dwell |
|---|---|---|---|---|
| Uniform velocity | 0.20 | not finite at the ends, zero between | 0 between the ends; not finite at them | Velocity, 0.20 m/s |
| Simple harmonic | 0.31 | 9.87 | 310 | Acceleration, 9.87 m/s² |
| Uniform acceleration and retardation | 0.40 | 8.00 | 0 between the joins; not finite at them | Acceleration, 8.00 m/s², and 16.0 m/s² at mid-stroke |
| Cycloidal | 0.40 | 12.6 | 790 | None in velocity or acceleration; jerk, 790 m/s³ |
| 3-4-5 polynomial | 0.375 | 11.5 | 1200 | Jerk, 1200 m/s³ |

Values on the rise (displacement in mm, velocity in m/s, acceleration in m/s²):

| Law | At 30° | At 60° | At 90° |
|---|---|---|---|
| Uniform velocity | 5.00, 0.20, 0 | 10.00, 0.20, 0 | 15.00, 0.20, 0 |
| Simple harmonic | 2.93, 0.22, +6.98 | 10.00, 0.31, 0 | 17.07, 0.22, −6.98 |
| Uniform acceleration and retardation | 2.50, 0.20, +8.00 | 10.00, 0.40, steps from +8.00 to −8.00 | 17.50, 0.20, −8.00 |
| Cycloidal | 1.82, 0.20, +12.6 | 10.00, 0.40, 0 | 18.18, 0.20, −12.6 |
| 3-4-5 polynomial | 2.07, 0.21, +11.25 | 10.00, 0.375, 0 | 17.93, 0.21, −11.25 |

The whole chapter cam at 200 rev/min: the 90° return takes 0.0750 s, with a largest speed of 0.42 m/s and a largest acceleration of 17.5 m/s². One turn takes 0.300 s.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Read the diagram | "Turn the cam and follow the dot along the diagram." | The cam; Play | "The follower rises 20 mm in the first 120°, waits for 60°, comes back in 90° and waits again." | Time scale: rise 0.100 s, return 0.075 s at 200 rev/min |
| 2 | Same lift, four laws | "Choose a law, then press Show velocity." | Law choice; action button cycles displacement, velocity, acceleration | One sentence per law, for example: "Cycloidal starts and ends with no acceleration, and pays for it with the largest peak, 12.6 m/s²." | The two tables above; the laws without units (CP6) |
| 3 | Find the jumps | "Show acceleration and step the cam through the start of the rise." | Step buttons | Simple harmonic: "The acceleration goes from zero to 9.87 m/s² in no time at all, so the jerk here is not a finite number." | Jerk plot; "What a step means" |

The four per-law sentences of activity 2 `[New]`: uniform velocity, "The smallest peak speed of the four, 0.20 m/s, but the velocity steps at both ends, so the acceleration there is not a finite number."; simple harmonic, "A peak of 0.31 m/s, and the acceleration jumps straight to 9.87 m/s² at the start."; uniform acceleration and retardation, "The lowest peak acceleration of the four, 8.00 m/s², but it flips from plus to minus at mid-stroke."; cycloidal, as in the table.

**8. Solved and practice cases.**

| ID | Given | Answers |
|---|---|---|
| C02-W1 | Simple harmonic rise, lift 30 mm in 150°, cam at 240 rev/min | Cam speed 25.13 rad/s; stroke time 0.1042 s. At 50°: s = 7.50 mm, v = 0.392 m/s, a = 6.82 m/s². Largest v = 0.452 m/s, largest a = 13.6 m/s² |
| C02-W2 | Uniform acceleration and retardation, lift 36 mm in 90°, cam at 15 rad/s | Stroke time 0.1047 s. At 30°: s = 8.00 mm, v = 0.458 m/s, a = +13.1 m/s². At 60°: s = 28.00 mm, v = 0.458 m/s, a = −13.1 m/s². Largest v = 0.688 m/s at 45° |
| C02-P1 | Cycloidal rise, lift 25 mm in 100°, cam at 300 rev/min | Cam speed 31.42 rad/s; stroke time 0.0556 s. At 25°: s = 2.27 mm, v = 0.450 m/s, a = 50.9 m/s², which is its largest. Largest v = 0.900 m/s; largest jerk 5760 m/s³ |
| C02-P2 | Lift 16 mm, cam at 12 rad/s. Rise in 90° (simple harmonic), dwell 45°, return in 135° (uniform acceleration and retardation), dwell 90° | Rise time 0.1309 s, return time 0.1963 s. At 60°: s = 12.00 mm, v = +0.166 m/s, a = −2.30 m/s². At 120°: s = 16.00 mm, at rest. At 180°: s = 12.44 mm, v = −0.109 m/s, a = −1.66 m/s². At 240°: s = 1.58 mm, v = −0.072 m/s, a = +1.66 m/s². Largest on the rise 0.192 m/s and 4.61 m/s²; on the return 0.163 m/s and 1.66 m/s² |

W1 teaches the rev/min conversion and the stroke time. P2 is the first whole-turn case and the first return. The specification adds C02-P005 and P006 (joins, worked and practice) and C02-P007 and P008 (ranking, worked and practice).

The cam in activity 1 is a fixed, labelled picture of the preset cam, made from C03's reference output: C02 owns no cam geometry, so for any other program the follower is shown alone.

**9. Assessment blueprint.** LO1: from a new diagram (given also in words), give the stroke times and where the follower is back at its lowest; find the cam speed for a stated stroke time. LO2: displacement, velocity and acceleration at an angle on a return; the largest velocity and other values for a second law. LO3: in a new program, choose the angles where the jerk is not finite and give the size of one jump; give a jump in velocity and say what the acceleration is there. LO4: order three laws by largest acceleration and give one value; compare two laws on different stroke angles.

**10. Visualisation and open items.** `2d-only`: the topic is plots. Open: CD-4 (declared speed), CD-7 (the fifth law), FC-3 (law names and which are in the syllabus), FC-6.

---

### 6.3 C03 Translating cam profiles

**1. Identity.** Prerequisites C01 and C02 (starter proposal). Owns the translating pitch curve, the roller and flat-face profiles and the translating pressure angle (CM1).

**2. Question.** "The follower must rise, wait, come back and wait. What shape of cam does that, and why does the same motion need three different cams for a knife edge, a roller and a flat face?"

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Build the pitch curve of an in-line or offset sliding follower by holding the cam still, carrying the follower round against the rotation and stepping off the displacement at each station |
| LO2 | Get the cam profile from the pitch curve: the same curve for a knife edge, the curve touching every roller circle for a roller, the curve touching every face line for a flat face |
| LO3 | Calculate the pressure angle of a roller follower at a given cam angle, find where it is largest, and say what the offset does to it |
| LO4 | For a flat face, find how far the point of contact moves off the follower's line and the least width of face, and decide from Rb + s + s″ whether a flat face can follow the cam at all |

**4. Wrong ideas addressed `[Memory]`.** (a) The roller cam is the pitch curve moved in by the roller radius along each radius (it is moved in along the normal). (b) The stations go round the cam in the direction of rotation. (c) The pressure angle belongs to the cam; a different follower line gives the same angle. (d) A flat face always touches the cam on the follower's centre line. (e) Offset is always an improvement.

**5. Science.** With d = √(Rp² − e²):

- Trace point in the ground frame: T = (e, d + s). The same point on the cam: T turned back (clockwise) through θ. For a knife edge Rp = Rb and this is the profile.
- Normal to the pitch curve at T, pointing away from the cam: along (e − s′, d + s).
- Roller profile: the point of T moved Rr along the normal toward the cam, then turned back through θ.
- Pressure angle: tan φ = (s′ − e)/(d + s). In line: tan φ = s′/(Rp + s), the starter's formula (H-05).
- Flat face at right angles to its travel: contact at (s′, Rb + s) in the ground frame; radius of the profile there ρ = Rb + s + s″; the face must reach from the largest s′ to the most negative s′. The offset does not change the cam or where it touches as measured from O; measured from the follower's stem the touching point moves by −e, so where the face sits on its stem depends on e (8 mm right and 27 mm left at e = 7 mm, against 15 and 20 in line), though its width does not. Its pressure angle is zero throughout. C03 also gives the pitch curve's radius of curvature where it is convex, as a number for C05; its screens do not teach it.
- A uniform-velocity stroke is supported for a knife edge only.

**6. Preset and reference numbers.** The chapter cam, roller follower in line.

| Cam angle | s (mm) | s′ (mm/rad) | Trace point from O (mm) | Pressure angle | Cam profile from O (mm) |
|---|---|---|---|---|---|
| 0° | 0.00 | 0.00 | 40.00 | 0.0° | 30.00 |
| 30° | 2.93 | 10.61 | 42.93 | 13.9° | 33.31 |
| 60° | 10.00 | 15.00 | 50.00 | 16.7° | 40.52 |
| 90° | 17.07 | 10.61 | 57.07 | 10.5° | 47.28 |
| 120° to 180° | 20.00 | 0.00 | 60.00 | 0.0° | 50.00 |
| 210° | 15.00 | −17.32 | 55.00 | 17.5° | 45.56 |
| 240° | 5.00 | −17.32 | 45.00 | 21.1° | 35.85 |
| 270° to 360° | 0.00 | 0.00 | 40.00 | 0.0° | 30.00 |

Largest pressure angle: 17.0° at 52.3° on the rise, 22.2° at 230.8° on the return. No limit line is drawn before C05 (CD-10). At 30° the profile is 9.62 mm inside the trace point measured from O, not 10 mm: the roller touches the cam along the normal, which is not the radius there.

| Follower line | Largest on the rise | Largest on the return |
|---|---|---|
| 10 mm left | 28.0° | 14.5° |
| 5 mm left | 22.5° | 17.0° |
| In line | 17.0° | 22.2° |
| 5 mm right | 11.5° | 27.3° |
| 10 mm right | 14.5° | 32.5° |

With an offset the pressure angle is not zero on a dwell: 7.2° at 5 mm and 14.5° at 10 mm on the low dwell. That is the 14.5° in the table's first and last rows.

Knife edge on the same program, base 30 mm: the profile is the pitch curve; largest pressure angle 21.2° on the rise and 27.3° on the return. Flat face, base 30 mm: contact moves up to 15.00 mm to the right on the rise and 20.00 mm to the left on the return, so the face is at least 35.00 mm wide; the profile's smallest radius is 10.00 mm, at the start of the return; the base circle must be larger than 20 mm for this program.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Carry the follower round | "Press Hold the cam, then step the follower round." | Step buttons; action button Hold the cam | "The twelve dots are the pitch curve: 40 mm from the centre on the low dwell and 60 mm on the high one." | The table above; the turning view and the held view as two stills |
| 2 | From pitch curve to cam | "Choose the follower's tip, then press Show the cam." | Tip choice; construction tools (CG2) for the learner's own points | Roller: "The cam touches every roller circle from inside, 10 mm from the pitch curve along the normal." Flat face: "The cam touches the face up to 15 mm to one side and 20 mm to the other, so the face must be 35 mm wide." | A flat-face base circle of 30, 20 or 15 mm (at 20 mm the cam comes to a point, at 15 mm it turns back); the flat-face formulas |
| 3 | Watch the pressure angle | "Turn the cam and watch the angle between the push and the follower's travel." | The cam; follower-line choice (5 mm left, in line, 5 mm right) | In line: "The angle reaches 17.0° on the rise and 22.2° on the quicker return." 5 mm right: "The rise drops to 11.5° and the return grows to 27.3°." | tan φ = (s′ − e)/(d + s); the offset table |

**8. Solved and practice cases.** In every case the cam turns counter-clockwise and the stations are 30° apart.

| ID | Given | Answers |
|---|---|---|
| C03-W1 | The chapter cam, roller in line: base 30 mm, roller 10 mm, lift 20 mm; rise 120°, dwell 60°, return 90°, dwell 90°; simple harmonic both ways | The table of heading 6: displacements, trace-point distances, profile distances and pressure angles at each station; largest pressure angle 17.0° at 52.3° and 22.2° at 230.8° |
| C03-W2 | The same program with a flat face, base 30 mm | Contact offsets at the stations 0, 10.61, 15.00, 10.61, 0, 0, 0, −17.32, −17.32, 0, 0, 0 mm; face at least 35.00 mm; profile radius 52.50 mm at 0°, 40.00 mm at 60°, 10.00 mm at the start of the return, 25.00 mm at 210°, 55.00 mm at 240°; smallest 10.00 mm; base circle must exceed 20 mm |
| C03-P1 | Roller follower on a line 8 mm to the right: base 25 mm, roller 8 mm, lift 30 mm; rise 150° (uniform acceleration and retardation), dwell 30°, return 120° (simple harmonic), dwell 60° | Prime 33 mm; trace point starts 32.02 mm above O. Displacements at the stations: 0, 2.40, 9.60, 20.40, 27.60, 30.00, 30.00, 25.61, 15.00, 4.39, 0, 0 mm. Pressure angle 13.9° at 60° and 33.0° at 240°. Largest 17.6° at 75° on the rise and 34.9° at 256.6° on the return. On the dwells: 14.0° low, 7.4° high |
| C03-P2 | Knife edge in line: base 20 mm, lift 25 mm; rise 90° (uniform velocity), dwell 90°, return 120° (simple harmonic), dwell 60° | Profile distances at the stations: 20.00, 28.33, 36.67, 45.00, 45.00, 45.00, 45.00, 41.34, 32.50, 23.66, 20.00, 20.00 mm. Pressure angle 38.5° at the start of the rise (its largest), 29.3° at 30°, 23.5° at 60°, 19.5° just before the end. Largest on the return 32.0° at 255.1° |

Each problem with a construction can be solved twice: by construction and by calculation. P1's return goes past 30° and the learner is told that C05 takes it up; P2 also goes past 30°, without that remark. The specification adds C03-P005 (worked, offset), P006 (practice, flat face), P007 and P008 (worked and practice, whether a flat face can follow) and P009 (practice, where the cam touches a roller).

**9. Assessment blueprint.** LO1: place three missing station points on a part-built pitch curve. LO2: from four drawn curves pick the cam for a roller and the cam for a knife edge on the same program; calculate where a cam touches a roller. LO3: calculate the pressure angle at a stated angle for a new cam; say whether moving the line to the right raises or lowers it on the return. LO4: give the least face width for a new program.

**10. Visualisation and open items.** `2d-only`. Open: CD-3 (direction of rotation and the side of positive offset), CD-5 (the chapter cam), FC-2, FC-4 (the limit quoted for pressure angle), FC-7 (stations and marking).

---

### 6.4 C04 Oscillating roller cam

**1. Identity.** Prerequisites C01 and C02 (starter proposal). Owns the swinging-follower geometry, pitch curve, profile and pressure angle (CM1).

**2. Question.** "The follower now swings on a pivot. Is the cam the same shape, and does it matter which way the cam turns?"

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | From the pivot distance, arm length and prime radius find the arm's starting direction, and from a swing find where the roller's centre is and how far it has travelled along its arc |
| LO2 | Build the pitch curve by carrying the pivot round its circle against the rotation and striking the arm's arc at each station, then move in by the roller radius along the normal for the cam |
| LO3 | Find the pressure angle (between the push on the roller and the way its centre can move, which is at right angles to the arm) and compare rise with return and one direction of rotation with the other |
| LO4 | Check offered swings or stroke angles against a stated arc travel and a stated limit on pressure angle. Searching for a design is C05's |

**4. Wrong ideas addressed `[Memory]`.** (a) A swinging follower is a sliding follower with a hinge, so the cam is the same. (b) The roller's centre moves along a radius of the cam. (c) The pressure angle is measured from the arm (it is measured from the line at right angles to the arm). (d) The direction of rotation does not matter. (e) On a dwell the pressure angle is zero.

**5. Science.** With a the unit vector along the arm from P, and k × v a quarter turn of v counter-clockwise:

- Roller centre C = P + L a, ψ = ψ0 + λ(θ), cos ψ0 = (c² + L² − Rp²)/(2cL). Its distance from O: r² = c² + L² − 2cL cos ψ. Its travel along the arc: Lλ.
- The same point on the cam: C turned back through θ.
- Tangent to the pitch curve at C, seen from the ground: V = λ′L (k × a) − δ k × C, with δ = +1 for a counter-clockwise cam and −1 for a clockwise one. The normal n is at right angles to it, pointing away from the cam.
- Cam profile: C − Rr n, turned back through θ.
- Pressure angle: tan φ = (n · a)/(n · (k × a)), positive leaning away from the pivot; equivalently φ = atan2(L − c cos ψ − δLλ′, c sin ψ). It is zero only where the normal is at right angles to the arm.
- Follower rates at cam speed ω: angular velocity ωλ′, angular acceleration ω²λ″.

**6. Preset and reference numbers.** Pivot 85 mm to the left of O, arm 75 mm, base 30 mm, roller 10 mm (prime 40 mm), swing 15°, on the chapter program. 40, 75 and 85 make a right triangle, so at the start the arm is at right angles to the line from O to the roller centre and the pressure angle is zero there.

| Cam angle | Swing | Arm direction | Roller centre from O (mm) | Pressure angle (size) |
|---|---|---|---|---|
| 0° | 0.00° | 28.07° | 40.00 | 0.0° |
| 30° | 2.20° | 30.27° | 42.87 | 11.6° |
| 60° | 7.50° | 35.57° | 49.79 | 10.2° |
| 90° | 12.80° | 40.88° | 56.65 | 0.3° |
| 120° to 180° | 15.00° | 43.07° | 59.47 | 12.5° |
| 210° | 11.25° | 39.32° | 54.65 | 26.0° |
| 240° | 3.75° | 31.82° | 44.91 | 23.8° |
| 270° to 360° | 0.00° | 28.07° | 40.00 | 0.0° |

At full swing the roller centre is 59.47 mm from O, a gain of 19.47 mm, after travelling 19.63 mm along its arc. Largest pressure angle: 12.6° at 41° on the rise (and 12.5° again at the top, where it stays through the dwell), 27.4° at 222° on the return. With the cam turning clockwise instead: 22.9° on the rise, 17.7° on the return. The sign of the angle changes during the rise; the reference output keeps the signed values. Smallest convex radius of the pitch curve 36.16 mm, leaving 26.16 mm for the profile. The radius is given only where the pitch curve is convex.

With a larger swing the largest value on the rise can be the value on the top dwell, at the end of the rise (16.1° for 20° of swing, 19.4° for 25°), so a search must include stroke ends. A uniform-velocity stroke is unsupported with this roller.

At 200 rev/min: on the rise the follower's largest angular velocity is 4.11 rad/s and angular acceleration 129 rad/s²; the roller centre reaches 0.308 m/s and 9.69 m/s² along its arc. On the return: 5.48 rad/s, 230 rad/s², 0.411 m/s and 17.2 m/s².

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Watch the arm | "Turn the cam and watch the arm swing." | The cam; Play | "The arm starts 28.1° above the line of centres and swings 15° more, taking the roller's centre 19.6 mm along its arc." | The cosine rule; the table above |
| 2 | Carry the pivot round | "Press Hold the cam, then step the pivot round its circle." | Step buttons; construction tools (CG2) | "Each dot is where the arm's arc ends at that station; the twelve dots are the pitch curve, and the cam is 10 mm inside it, measured along the normal." | A choice of roller on the preset with a 30° return: one follows, one makes a sharp point, one cannot follow |
| 3 | Which way should it turn? | "Press Reverse the cam and compare the largest angles." | Action button Reverse the cam | "Counter-clockwise the largest pressure angle is 12.6° on the rise and 27.4° on the return; clockwise it is 22.9° and 17.7°." | Pressure-angle plot in both directions; a choice of return angle (90°, 105°, 120°); the dwell value, which the direction does not change |

**8. Solved and practice cases.**

| ID | Given | Answers |
|---|---|---|
| C04-W1 | The preset of heading 6: pivot 85 mm left of O, arm 75 mm, base 30 mm, roller 10 mm, swing 15°; rise 120°, dwell 60°, return 90°, dwell 90°; simple harmonic; cam counter-clockwise | Starting arm direction 28.07°; the table of heading 6; full-swing distance 59.47 mm; arc travel 19.63 mm; largest pressure angle 12.6° (rise) and 27.4° (return) |
| C04-W2 | The same follower with the cam at 200 rev/min | Rise in 0.100 s, return in 0.075 s. Rise: largest 4.11 rad/s and 129 rad/s²; roller centre 0.308 m/s. Return: 5.48 rad/s and 230 rad/s²; roller centre 0.411 m/s. At a cam angle of 60°: swing 7.50°, 4.11 rad/s, no angular acceleration |
| C04-P1 | Pivot 120 mm left of O, arm 100 mm, base 35 mm, roller 12 mm, swing 20°; rise 150° (cycloidal), dwell 30°, return 120° (cycloidal), dwell 60°; cam counter-clockwise | Prime 47 mm; starting arm direction 22.39°. Swing 6.13° at 60°, 13.87° at 90°, 10.00° at 240°. Full-swing distance 81.69 mm (gain 34.69 mm); arc travel 34.91 mm. Pressure angle 13.5° on the low dwell and 8.0° on the high dwell; largest 27.6° at 54.4° on the rise and 26.5° at 238.1° on the return |
| C04-P2 | Arm 90 mm, pivot 110 mm from O, prime 45 mm. The roller's centre must travel 24 mm along its arc | Swing 24/90 rad = 0.2667 rad = 15.28°; starting arm direction 23.37°; at full swing the roller centre is 68.83 mm from O, a gain of 23.83 mm |

The specification adds C04-P005 and P006 (both directions of turning) and C04-P007 and P008 (checking offered stroke angles against a limit). On P1's cam the smallest convex radius, 47.00 mm, is the whole low dwell, so it has no single angle (the output's 300.08° is a grid artefact).

**9. Assessment blueprint.** LO1: starting direction and full-swing distance for new lengths; the swing that gives a stated arc travel. LO2: place two missing station points on a part-built pitch curve; calculate where the cam touches a roller and say whether a roller can follow a given bend. LO3: calculate the pressure angle at stated angles; say which direction of rotation gives the smaller angle on the rise and give the top dwell's value. LO4: choose the smaller of two swings that meets a stated arc travel and check one pressure angle; choose the return angle that keeps a limit.

**10. Visualisation and open items.** `2d-only`. Open: CD-3 (layout: pivot on the left, lift counter-clockwise), FC-4 (limit for a swinging follower), FC-12 (the definition and the layout).

---

### 6.5 C05 Cam design constraints

**1. Identity.** Prerequisites C02, C03 and C04 (starter proposal). Owns curvature as a taught quantity and design rule, the undercut tests and the design searches (CM1). The radius itself comes from C03 and C04.

**2. Question.** "The return must now be done in 60° instead of 90°. The drawing can still be made. Will the cam still work?"

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the largest pressure angle of a roller cam and bring it under a stated limit by a larger base circle, an offset, more cam angle, another roller or another law, saying what each costs |
| LO2 | Test a cam for undercutting: for a roller, compare the smallest convex radius of the pitch curve with the roller radius; for a flat face, check that Rb + s + s″ stays positive, and find the smallest base circle |
| LO3 | Compare laws by jerk, choose one with no step in acceleration, and state its price in peak velocity, peak acceleration and pressure angle |

The specification has a fourth objective: the least base circle that meets the pressure-angle limit and the least that avoids undercutting, and which of the two governs.

**4. Wrong ideas addressed `[Memory]`.** (a) Any displacement diagram can be made into a cam. (b) A bigger roller is always safer. (c) A smoother law is better in every way. (d) Offset lowers the pressure angle (it lowers it on one stroke). (e) A flat face has no limit because its pressure angle is zero.

**5. Science.**

- Curvature of the pitch curve of a translating follower, positive where it bulges away from the cam centre, with r = d + s: κ = [r(r − s″) + (s′ − e)(2s′ − e)] / [r² + (s′ − e)²]^(3/2). This is the starter's formula κ = (x′y″ − y′x″)/(x′² + y′²)^(3/2) with the sign chosen so that convex is positive; the pitch curve is traced clockwise as θ grows, which reverses the sign (the starter's "signed offset side").
- At the tip of the cam (s′ = 0, in line): ρ = r²/(r − s″). This is the tightest bend only where s″ steps at the tip (simple harmonic, uniform acceleration); with a cycloidal return s″ is zero there and the tightest bend is elsewhere.
- Roller: the profile's radius is the pitch curve's radius less Rr where the pitch curve is convex. It must stay positive.
- Flat face: ρ = Rb + s + s″ must stay positive, so Rb must exceed the largest value of −(s + s″). C03 gives this verdict; C05 designs to it.
- A pressure angle limit of 30° for a sliding follower is used below as a guide figure `[Memory]`; faculty item FC-4. No figure is proposed for a swinging follower: the limit is an input, and a swinging case states its own.

**6. Preset and reference numbers.** The design brief: the chapter cam with the return in 180° to 240°. Largest pressure angle 17.0° on the rise and **31.5° at 213.8°** on the return.

Five changes, and what each does to the return:

| Change | Result | Cost |
|---|---|---|
| Larger base circle | Base 32.9 mm (prime 42.9 mm) gives exactly 30.0°. Base 20, 30, 40, 50, 60 mm give 37.8°, 31.5°, 26.9°, 23.4°, 20.7° | A larger cam |
| Offset to the left | 1.70 mm gives exactly 30.0° and the rise goes from 17.0° to 18.9°. 5 mm gives 27.1° and 22.5°. 7.33 mm makes both 25.0° | The rise gets worse; 5 mm to the right would make the return 35.8° |
| More cam angle | A return over 63.6° gives 30.0° | 3.6° less dwell |
| Larger roller, base circle kept | A roller of 12.9 mm gives exactly 30.0° (13 mm as a whole millimetre) | 12.97 mm of cam left under the roller, not 14.00 mm |
| Another law on the return | Simple harmonic 31.5°; 3-4-5 polynomial 36.1°; uniform acceleration and retardation 37.4°; cycloidal 37.8°. Uniform velocity is not offered with a roller or flat face | Every law without a step in acceleration is worse here |

Undercutting with the roller (base 30 mm, roller 10 mm, simple harmonic):

| Return angle | Smallest convex radius of the pitch curve (at the tip, 180°) | Left for the profile |
|---|---|---|
| 90° | 36.00 mm | 26.00 mm |
| 60° | 24.00 mm | 14.00 mm |
| 45° | 16.36 mm | 6.36 mm |
| 35° | 11.09 mm | 1.09 mm |
| 30° | 8.57 mm | none: undercut |

The profile comes to a point when the return is 32.9°. On this cam the pressure angle passes 30° long before that. A larger roller on the brief cam raises the pitch curve's smallest radius (roller 5, 10, 15, 30 mm: 20.86, 24.00, 27.26, 37.65 mm) but leaves less for the profile (15.86, 14.00, 12.26, 7.65 mm).

Flat face on the brief cam, base 30 mm: contact travels 15.00 mm to the right and 30.00 mm to the left (face at least 45.00 mm). Rb + s + s″ is negative from 180° to 200°, with a least value of −40.00 mm, so the base circle must be larger than **70 mm**. With base 30 mm the drawn curve turns back on itself, and a flat face lowered onto it is held off the intended motion by up to 3.54 mm; with base 70 or 75 mm the lowered face follows the program again.

Laws on the chapter cam (lift 20 mm in 0.100 s on the rise; the same law on the return; base 30 mm, roller 10 mm, in line):

| Law | Largest velocity (m/s) | Largest acceleration (m/s²) | Largest finite jerk (m/s³) | Step in acceleration at the dwells | Largest pressure angle on the rise | Smallest convex pitch radius |
|---|---|---|---|---|---|---|
| Simple harmonic | 0.31 | 9.87 | 310 | 9.87 m/s² | 17.0° | 36.00 mm |
| Uniform acceleration and retardation | 0.40 | 8.00 | 0 between the joins; not finite at them | 8.00 m/s² | 20.9° | 32.61 mm |
| Cycloidal | 0.40 | 12.6 | 790 | none | 21.2° | 31.61 mm |
| 3-4-5 polynomial | 0.375 | 11.5 | 1200 | none | 20.0° | 32.98 mm |

The smallest radii in this table are over the whole turn and lie on the return. On the rise alone, which is what the specification's C05-P009 gives, they are 43.64, 37.02, 38.86 and 40.00 mm.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Bring the angle under the line | "The return is over the 30° line. Choose one change and bring it under." | One slider at a time: base circle, follower line, return angle, roller; action button Find the least | Base circle: "A base circle of 33 mm brings the return to just under 30°, and the cam is 3 mm larger in radius." Follower line: "5 mm to the left brings the return to 27.1°, and the rise goes up to 22.5°." Roller: "A roller of 12.9 mm brings the return to 30.0°, and leaves 12.97 mm for the cam." | The sweep tables; the laws on the return |
| 2 | Find the cam that cannot be made | "Shorten the return and watch the tip of the cam." | Return-angle slider; tip choice roller or flat face | Roller: "At a return of 32.9° the cam's tip becomes a sharp point; any shorter and the cam cannot be made." Flat face: "With a flat face this 60° return already fails; the base circle must be larger than 70 mm." | ρ = r²/(r − s″); Rb + s + s″ |
| 3 | What a smoother law costs | "Swap the law and compare the peaks." | Law choice | "Cycloidal removes the jump in acceleration, and raises the peak from 9.87 to 12.6 m/s² and the pressure angle from 17.0° to 21.2°." | The table of laws; jerk plots |

**8. Solved and practice cases.**

| ID | Given | Answers |
|---|---|---|
| C05-W1 | The design brief: base 30 mm, roller 10 mm, in line, lift 20 mm; rise 120°, dwell 60°, return 60°, dwell 120°; simple harmonic; limit 30° | Largest pressure angle 17.0° (rise) and 31.5° at 213.8° (return). To reach 30.0°: base 32.9 mm, or follower line 1.70 mm to the left (rise then 18.9°), or a return over 63.6° |
| C05-W2 | The same brief: is it undercut with the 10 mm roller, and can a flat face of base 30 mm follow it? | Pitch curve's smallest convex radius 24.00 mm at the tip, profile 14.00 mm: not undercut. Flat face: s + s″ falls to −70.00 mm, so no; the base circle must exceed 70 mm, and the face must be at least 45.00 mm wide |
| C05-P1 | Cycloidal rise of 25 mm in 100°, dwell 40°, cycloidal return in 120°, dwell 100°; base 28 mm, roller 9 mm, in line; limit 30° | Largest pressure angle 30.7° at 44.8° (rise); the return reaches only 26.4° and does not set the limit. A base of 29.4 mm (prime 38.4 mm) gives 30.0°. Smallest convex radius of the pitch curve on the rise 32.75 mm at 73.1° |
| C05-P2 | Lift 18 mm in 80° at 25 rad/s. Compare simple harmonic, cycloidal and the 3-4-5 polynomial | Stroke time 0.0559 s. Simple harmonic: 0.506 m/s, 28.5 m/s², 1600 m/s³, with a step of 28.5 m/s² at each end. Cycloidal: 0.645 m/s, 36.3 m/s², 4080 m/s³. 3-4-5 polynomial: 0.604 m/s, 33.3 m/s², 6200 m/s³ |

The specification adds C05-P005 and P006 (least base circle for both rules), P007 (swinging follower), P008 (roller size) and P010 (flat face); its P009 is the law comparison. Where an observation quotes a value, it is filled from the model, not typed in.

**9. Assessment blueprint.** LO1: for a new cam over the limit, choose from three changes the one that meets it and give the angle after it; choose the side of an offset and give both angles. LO2: the pitch curve's radius at the tip and what is left for the cam; the least base circle of a flat face from a table of s and s″ (use a law, such as simple harmonic, whose least s + s″ falls on a row of the table; otherwise a table can give the wrong answer). The specification's fourth objective: the least base circle for a pressure-angle limit, and by the nose formula for no undercutting. LO3 (the specification's LO4): choose the laws with no step in acceleration; give the largest acceleration of two laws.

**10. Visualisation and open items.** `2d-only`. Open: CD-7 (the fifth law), CD-10 (whether a limit line is shown), FC-4 (the limit), FC-8 (whether this enrichment topic is in the syllabus, and how far curvature is taken).

## 7. Document-only build sequence

No effort estimates are given; none can be supported. Under the owner's choice of documents only `[Brief]`, the sequence stops before any runtime work. Each row is one reviewable change of documents.

| # | Document | Waits on | Verification |
|---|---|---|---|
| CB-0 | This plan and the reference run | Nothing | Reference script run; plan numbers cross-checked against its output (done, appendix B) |
| CB-1 | Owner decisions CD-1 to CD-11 recorded | Owner | Recorded in the repository by the owner or at the owner's word |
| CB-2 | Chapter SSOT for this family, written from section 4 | CB-1 | Line-by-line comparison with this plan, as Chapter 2 did |
| CB-3 to CB-7 | Topic SSOTs of C01 to C05 rewritten to `topics/TOPIC_TEMPLATE.md` (phase A of `docs/PARALLEL_AUTHORING.md`), one topic per branch `content/c0x`, with fixtures cut from the reference output and two unseen items per objective | CB-1 for conventions. The five can be written in parallel because the conventions and numbers are fixed here; they are reviewed in the order C01 and C02, then C03 and C04, then C05 | Every expected value traced to a line of the reference output; item answers from new reference runs |
| CB-8 | `draft/content.md` for each topic (phase B) | Scope acceptance of that topic's SSOT | Faculty reading |

Not in this sequence, and not authorised by a documents-only choice: models, Experiments, lesson pages, shared parts, any preview build. When they are authorised, master Q3 places C01 to C04 after G06 and C05 after G07, and the slices used for Chapter 2 (model and tests, Experiment, written sections) are the natural pattern.

**State on 24 December 2026** `[Repo]`. CB-3 to CB-8 are drafted on `claude/phase-b-cams`. CB-1 is not recorded and CB-2 is not written, so the specifications rest on this plan's recommendations as working decisions; none is accepted.

**What can proceed without faculty.** CB-2 to CB-7 as drafts. Nothing with learner wording or numbers leaves draft until the faculty items close.

## 8. Quality bar

**For the documents (now).**

| # | Check | How it is shown |
|---|---|---|
| D1 | Every learner number in this plan is in the reference output or follows from it by rounding | Cross-check recorded in appendix B |
| D2 | Every quantity is computed by two methods that agree | Section 0.5 |
| D3 | Each objective has an Experiment activity or a concept block, a worked and a practice case, and an assessment type | Headings 3, 7, 8, 9 of each topic |
| D4 | Each topic has two to four objectives | Three or four each |
| D5 | Each starter's hand-check is executed and its result recorded | H-01 to H-04 |
| D6 | No sentence claims a force, a jump or a wear effect | CC8; read-through |
| D7 | No source review is claimed; T0 is recorded as BLOCKED | 0.4 |
| D8 | Draft learner sentences are short and plain (master L2) | Read-through; not tested with students |

**For a topic, when a build is authorised (later).** The Chapter 2 plan's quality bar (its section 9: all six sections written, entry state within the clutter budget, every sentence true for every case it can appear in, model against independent fixtures, keyboard route for every drag, both build modes, a five-student test) is the proposed starting point, with two additions for this chapter: every plot obeys CP3 and CP4 (fixed scale; no finite stand-in for a value that is not finite), and the held-cam view shows the same model state as the turning view at every tested angle.

## 9. Risks

| Risk | Guard |
|---|---|
| Two drawings on one screen overload a weak learner | One marker ties them; velocity, acceleration and jerk appear one at a time on request (CP1); to be tested with students |
| The displacement diagram on entry breaks the clutter budget | Stated as the one justified exception and put to the owner (CD-9) |
| The learner's textbook turns the cam clockwise and lays stations off the other way | CC2 is one stated convention; the direction is a faculty item (FC-2); a mirror view costs no model change |
| "Not finite" is read as "very large" | CP4: an arrow leaving the plot, no number, and the words "Not defined here" |
| Acceleration is read as force, and the learner expects a statement about the follower leaving the cam | CC8; D6; a faculty item on whether to mention it (FC-9) |
| A round disc is not what the learner calls a cam | It is introduced as the simplest cam and replaced by the chapter cam from C02 on (CD-6, FC-11) |
| The pressure-angle limit of 30° is taken as a law | It is tagged a guide figure; it is shown only if the owner and faculty agree (CD-10, FC-4) |
| The sign of the offset is misapplied | CC3 states the side in words ("to the right of the centre, cam counter-clockwise"); every case states its side in words |
| The swinging follower's pressure angle is measured from the wrong line | The line of travel is drawn on screen at right angles to the arm; wrong idea (c) of C04 |
| The design topic becomes a formula list | Each fix is an action with its price shown (principle 6) |
| The numbers resemble a textbook problem | All numbers were chosen for this plan and no book was open; a comparison with the notes is a faculty item (FC-5); master P4 and Chapter 1 OI-14 on rights stay open |
| C topics are started before their gates | Section 0.1; nothing here authorises a start |

## 10. Decisions and open items

### 10.1 Owner decisions, with a recommendation each

None of these is decided. The last column says what the specifications did while waiting: "used" means a working decision that the owner can still reverse; each specification's section 7 says what reversing it changes.

| ID | Decision | Recommendation | What the specifications did |
|---|---|---|---|
| CD-1 | Is the Cams family, C01 to C05, the fourth chapter, with the directory `chapters/CH04-cams/`? | Yes: it is the catalogue's family order (M, K, G, C, F, D and V). If another number is chosen, rename the directory and the two reference files; nothing else in this plan carries the number | Used by all five |
| CD-2 | Do the Chapter 1 rules for the Experiment (X1 to X10, V1 to V8) apply to C01 to C05, as the Chapter 2 draft applies them to K01 to K07? | Yes, so that every chapter's Experiment behaves alike | Used by all five |
| CD-3 | One convention for every preset: cam counter-clockwise, sliding follower above the cam, offset positive to the right, swinging follower's pivot on the left with the lift counter-clockwise? | Yes as the model's convention (it is master S1's). What the learner's drawing shows is FC-2 | Used by all five |
| CD-4 | Declared cam speed 200 rev/min, chosen so that a 120° rise takes exactly 0.100 s? | Yes as a draft, pending FC-6 | Used by C02, C04 and C05; C01 and C03 do not depend on it |
| CD-5 | The chapter cam (base 30, roller 10, lift 20 mm; 120°, 60°, 90°, 90°; simple harmonic) and the design brief (return in 60°) as the presets shared by C02 to C05? | Yes: one cam met four times | Used by C02, C03 and C04 (chapter cam) and C05 (design brief) |
| CD-6 | C01 taught on a round disc cam, so that it needs no motion law and keeps the starter's prerequisite (M01 only)? | Yes. The alternative is to let C01 borrow the chapter cam as a fixed table of points, which hides where the cam came from | Used by C01 |
| CD-7 | Is the 3-4-5 polynomial in scope, taught in C05 and owned by C02's model? | Yes: the catalogue asks C05 for "smoother motion laws", and one polynomial is the least that shows the idea | Used by C02 and C05; C03 and C04 accept the law if C02 offers it |
| CD-8 | A Plant visit for this chapter? | Not now. Decide after the 2D Experiments of C01 to C03 exist; a bare cam on a bench, in the manner of the Chapter 2 bench, is the likely form | Used by all five (no visit) |
| CD-9 | Is the displacement diagram on entry an accepted exception to the clutter budget (CP1)? | Yes: without it the chapter's subject is off screen | Used by C01 to C04. **Departed from in C05**: the pressure-angle plot takes the diagram's place on entry; the diagram is in More |
| CD-10 | Should a limit line for the pressure angle (30° for a sliding follower) be drawn in C03 and C05? | Yes in C05 only, labelled as a guide figure, and only after FC-4 | C03 and C04 draw no line. C05 draws one labelled "guide figure", **ahead of FC-4** |
| CD-11 | Should each C starter record the result of its executed hand-check (findings H-01 to H-04), as the K starters do in their section 7? This plan was not allowed to edit `topics/` | Yes, at the owner's word, with the two wording fixes of H-02 and H-03 | Each rewritten specification records its starter's check as its first fixture (C01-F0 to C05-F0), with the wording fixes of H-02 and H-03, under the task's brief and not on a separate word from the owner |

### 10.2 Faculty items

| ID | Item | Blocks |
|---|---|---|
| FC-1 | Which textbook's names and symbols the students are examined on: rise or outstroke, return or fall, prime circle, in-line or radial, the letters for lift, angles and pressure angle | Notation everywhere |
| FC-2 | Direction of cam rotation in the learner's drawings, the direction in which stations are laid off, and which side of the centre is called a positive offset | C03, C04, C05 drawings |
| FC-3 | The names of the laws, and which of the five are in the syllabus (C02 is tagged N+E) | C02, C05 |
| FC-4 | The limit quoted for the pressure angle of a sliding follower, and whether a different one is taught for a swinging follower | C03 to C05 |
| FC-5 | Compare the forty-one solved and practice cases of the specifications with the notes' problems; say which notes problems must appear, subject to rights | Solved problems |
| FC-6 | Approve or replace the declared speed and the preset dimensions | All learner numbers |
| FC-7 | Number of stations in a construction (twelve at 30° here) and the marking tolerances of CG3 | Constructions, Assessment |
| FC-8 | Whether C05 (tagged E, enrichment) is in the syllabus, and whether curvature is taught by formula or only by its effect | C05 |
| FC-9 | Whether the lesson should mention what keeps the follower on the cam and the idea of the follower leaving it, given that the model computes neither | C01, C02 Concepts |
| FC-10 | Every `[Memory]` statement and every draft sentence in section 6 | Release of any C topic |
| FC-11 | The round disc as the first cam, and the remark that it moves a knife edge as a slider-crank moves a piston | C01 |
| FC-12 | The definition of pressure angle for a swinging follower, and the layout with the arm at right angles to the line O to C at the start | C04 |

## 11. Honest limits

- No lecture notes and no textbook were read. Every statement about usual teaching is `[Memory]`. Source intake is BLOCKED.
- The numbers are correct for the stated ideal geometry. They are not measurements of any real cam.
- The cases are new. They were not taken from any book and have not been compared with the notes.
- This plan specifies assessment items by type; the specifications write them, and no faculty member has read them.
- The two methods of the reference script were written by one author in one sitting. They share no formula, and the drop test uses only the finished profile, but no second person has read the derivations. The topic scripts for C02 to C05 recompute the chapter values they cite, which caught one short search (C05-R4); they were written by the same kind of author and are not a review.
- Nothing was built, so no claim is made about how the two linked drawings read on a phone, about frame rate or size, or about whether students learn more this way. The design positions of section 3 are untested.
- The corrections of section 0.7 were made from the specifications' findings. Those of section 0.8 come from reading each audited specification's objectives, science, lesson content and interface tables against this plan; the manuscripts and fixture files were not compared line by line.
- The 30° limit, the twelve stations, the marking tolerances and the plot ranges are proposals.
- The owner's two statements in section 0.1 are quoted from the task brief; they are not yet recorded in a repository file.
- `npm ci`, `npm test`, builds and browser tests were not run for this plan, by instruction, because the machine was short of memory. Nothing in this plan depends on them, and no result of theirs is claimed.

## Appendix A. Files read

Read in full: `AGENTS.md`; `SSOT.md` (master revision 0.11); `docs/PARALLEL_AUTHORING.md`; `docs/REPOSITORY_MAP.md`; `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; the five starters `topics/C01-cam-follower-basics/SSOT.md`, `topics/C02-follower-motion-laws/SSOT.md`, `topics/C03-translating-cam-profiles/SSOT.md`, `topics/C04-oscillating-roller-cam/SSOT.md`, `topics/C05-cam-design-constraints/SSOT.md` and each one's `draft/PROMPT.md`.

Read in part: `docs/STATUS.md` (lines 1 to 111: the entries of 22 and 20 December, the verified baseline, "Open requirements", "Open proposals" and "Next permissible work"; the headings of the rest); `chapters/CH02-kinematics/MASTER_PLAN.md` (sections 0 to 5, topic 6.1, sections 7 to 12 and the appendices; the headings of topics 6.2 to 6.7 and of section 13); `chapters/CH02-kinematics/SSOT.md` (section 0 and the headings); `chapters/CH02-kinematics/reference/ch02_reference.py` (first 140 lines), `ch02_reference_output.txt` (first 60 and last 30 lines) and `shaper_fixtures.py` (first 40 lines); `chapters/CH01-mechanisms-machines/SSOT.md` (the headings; X1 to X10, V1 to V7, PV1 to PV3, PV14, PV15; the M01 station notes; open items OI-09 to OI-17); `src/shared/catalogue.ts` (lines 1 to 14); a listing of `src/shared/`.

Not read: `chapters/CH02-kinematics/REVIEW.md` and `OUTSIDE_REVIEW_PROMPT.md`; the Chapter 1 master plan beyond a search for the word "cam"; any topic other than the five above; any test; any other file under `src/`; anything outside this repository.

## Appendix B. Reproducing the numbers

```
cd chapters/CH04-cams/reference
py -3.11 -B ch04_reference.py > ch04_reference_output.txt
```

Python standard library only; on a machine where `python3` is Python 3.8 or later, `python3 -B ch04_reference.py` is the same run. The script writes plain ASCII with line-feed endings, so the committed output can be compared byte for byte. The block headed "Largest disagreement" lists it for each quantity; the block after it, added for draft 1.1, lists its own. Lines 1 to 386 are the output of draft 1.0, unchanged.

`[Run]` on 22 December 2026, Windows 11, Python 3.11.9 (`py -3.11`): exit code 0 in about 8 seconds; a second run produced an identical file; overall largest disagreement 1.21 x 10⁻⁶ (section 0.5). The five starter hand-checks are the first block of the output (findings H-01 to H-04).

`[Run]` Every decimal number in sections 0.5, 1 and 6 of this plan was then compared with the output by a one-off script that rounds the output's values to the plan's places; the comparison is not a repository test and the script is not kept. Result: every value is in the output except five that the plan gets from output values by plain arithmetic, which were checked by hand (one turn of the cam takes 0.300 s; 63.6° is 3.6° more than 60°; the trace point at 30° is 42.93 mm from O and the profile 33.31 mm, a difference of 9.62 mm; and the two values 0.1963 s and 19.63 mm, which the output prints as 0.196350 and 19.6350 and which are π/16 and 75 mm x π/12, just below the half). The comparison found two slips in the first writing, both corrected before the commit.

`[Run]` on 24 December 2026, same machine, for draft 1.1: the chapter script exits 0 and its first 386 lines are byte-identical to the committed draft 1.0 output; each of the five topic reference scripts (`topics/C0*/reference/c0*_reference.py`) exits 0 and reproduces its own committed output byte for byte.

`[Run]` on 24 December 2026, for draft 1.2: the chapter script exits 0 and its first 421 lines are byte-identical to draft 1.1's output; the added block gives the values of section 0.8.

Not run: `npm ci`, `npm test`, any build, any browser test, any GitHub Action. Every gate stays BLOCKED.
