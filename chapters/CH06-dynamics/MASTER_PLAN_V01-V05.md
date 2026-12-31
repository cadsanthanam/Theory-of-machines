# Dynamics and vibrations, vibration part: plan for V01 to V05

Draft 1.2 | 24 December 2026 | Proposal for owner and faculty review | Non-normative

This document plans the five vibration topics, V01 to V05, topic by topic: what each topic teaches, what the learner does in the Experiment tab, which numbers appear, how each number was checked, and the order of the document work. It changes no SSOT, gate, approval or code. Nothing in it authorises implementation; the master `SSOT.md` (revision 0.11) and the gates in `docs/STATUS.md` prevail. Baseline read: local branch `integration/wave1-2026-12-22` at `2f8ea5d` (22 December 2026), which is local `development` plus that day's wave 1 integration merges; none of it is pushed.

## Change log

| Draft | Date | Change |
|---|---|---|
| 1.0 | 22 December 2026 | First draft |
| 1.1 | 24 December 2026 | Corrected from the findings the five topic drafts (revision 0.3) recorded against draft 1.0; new values added at the end of the reference output. No decision taken, no gate lifted |
| 1.2 | 24 December 2026 | Brought into line with the repaired topic drafts (V01 to V04 at `7a1ea35`, V05 at `485fe6d`), which are the authority where they differ; one block added at the end of the reference output. No decision taken, no gate lifted |

## Changes in draft 1.2

Where this plan contradicted a repaired topic draft, or itself, the plan changed. The models, the headline values and the answers of the solved cases agree and are unchanged.

| Topic | What changed | Follows |
|---|---|---|
| V01 | VS2 names the slip as V01 now states it; assessment line (items on a disc and a pump, five changes); 0.400 m/s | V01 2.1 to 3.5 |
| V02 | Driving question back to the topic's wording, with its honest answer beside it (section 1, 6.2); "pulled" and "for good" in V02-P2; assessment line no longer asks why; c = 16 top and ζ to three figures | V02 1.3, 3.4, 3.5 |
| V02 | VE2: ζ ≈ δ/2π is high (by up to 4.8 % at ζ = 0.3), where draft 1.1 said low | V02 C7; end of the reference output |
| V03 | Take-away: "nearly in step", "nearly opposite"; C3 wording; assessment line; VM1: V03 takes ωn from V01 directly | V03 2.6, 3.5, 3.7 |
| V04 | Forces of 1000 N and more read "about" (VS4, section 1, 6.4); activity 1 and 3 sentences; only a quick run-up reaches less (VE2, C5); D07 owns the out-of-balance force (7.3, CX-12); assessment line | V04 2.5, 2.6, 3.2, 3.3, 3.5 |
| V05 | What is unchanged in V05-P3 at 42 rad/s; assessment line; VD-4 names the two-mass convention. The plan already matched the repaired statements on the absorber's energy and on rotor 1 | V05 3.4, 3.5 |
| All | V05 drafts are at revision 0.4 (2.1, 8, 11.1) | V05 change log |

## Corrections in this draft

Sources: section 5.5 of the V01 to V04 specifications on the local branch `claude/phase-b-vibrations` (at `7a596fd`) and of V05 on `claude/phase-b-governors`; their section 7 proposals trace to the same IDs. Numbers marked (R) were recomputed in the block "PLAN CORRECTIONS" at the end of `reference/ch06_vibrations_reference_output.txt`. "Stands" means draft 1.0 is unchanged.

| Finding | Subject | What changed, or why the plan stands |
|---|---|---|
| V01 F1 | Sentences rounded to two figures | Changed: observation sentences and headline numbers now follow VS4 (0.314 s, 0.628 s, 0.157 s, 0.200 J) |
| V01 F2 | Case labels W, P against master L4 IDs | Changed (section 6, common): W and P are labels of this plan only |
| V01 F3 | A method without a worked or a practice case | Changed (section 6, common): the shortfall is stated; the drafts add the cases |
| V01 F4 | Output digits too few for VM4 | Changed (VM4, VB-5 to VB-9): fixtures come from each topic's own reference script |
| V01 F5 | Pull buttons, drag range, zero pull | Stands: controls and ranges belong to the topic SSOT (master P2) |
| V01 F6 | Energy bars and trace together | Changed (6.1 activity 3): the bars replace the trace |
| V01 F7 | Second start in no activity | Changed (6.1 activity 1, More) |
| V01 F8 | Range of the phase angle and first peak | Changed (6.1 heading 4) |
| V01 F9 | Owner of the static deflection relation | Changed (VM1): V01, both directions |
| V01 F10 | J and Jp easily confused | Stands: Jp is named in words; FV-2 |
| V01 F11 | No model domain | Stands: domains belong to the topic SSOT; each draft proposes one |
| V01 F12 | No marking tolerance | Stands: FV-8 is open |
| V01 F15 | Effort and slow-motion factor unmeasured | Stands; the durations the drafts use are noted |
| V01 F16, F17 | V02 calls V01 when c = 0; V03 reaches it through V02 | Changed (VM1), as candidate edges |
| V01 F18 | V04 uses V01's static relations | Changed (VM1), as a candidate edge |
| V01 F20 | V05 uses V01 | Changed (VM1), as a candidate edge |
| V01 F21 | g: 9.80665 here, 9.81 elsewhere | Left open (11.3, CX-5) |
| V01 F22 | J here, I elsewhere | Left open (11.3, CX-3) |
| V02 F1 | Critical damping is not the fastest way into a band | Changed (section 1; 6.2 LO4, numbers, activity 2, recap; the question's wording was restored in draft 1.2). (R): 0.143 s just above ζ = 0.690 against 0.237 s at critical |
| V02 F2 | The "envelope" is not a bound | Changed (VP6, 6.2): called the curve through the tops; the bound is 1.005 times it at ζ = 0.1 (R) |
| V02 F3 | Two-figure sentences | Changed: 0.237 s, 0.573 s |
| V02 F4 | How a tap becomes a measurement | Changed (6.2 activity 3): marks snap to the model's tops |
| V02 F5 | "To rest" without naming the band | Changed: the sentences say "within 1 mm of rest for good" |
| V02 F6 | Case labels | As V01 F2 |
| V02 F7 | Methods without a worked case | As V01 F3 |
| V02 F8 | A band time has no closed form | Changed (VM2): a bounded search is allowed for derived times |
| V02 F9 | Output digits | As V01 F4 |
| V02 F10 | No domain | As V01 F11 |
| V02 F11 | Which outputs exist in which regime | Changed (VM3) |
| V02 F12 | Cancellation just above critical damping | Changed (6.2 heading 4). Confirmed (R): the two-root form loses digits at ζ = 1 + 10⁻¹⁴ |
| V02 F13 | Who evaluates c = 0 | Changed (VM1): handed back to V01 |
| V02 F15 | Starter hand-check correct but not a preset | Stands: already GV-04 |
| V03 F1 | Sine force and lag settle GV-05 | Stands: VQ4 already fixes both |
| V03 F2 | MF leaves a top of 6 below ζ about 0.084 | Stands, confirmed (R): 0.0836 |
| V03 F3 | Peak position must not come from a search | Changed (6.3 headings 5, 12): closed form only |
| V03 F4 | "First reaches 95 %" is not "the start has died away" | Changed (VE2; 6.3 numbers, activity 3, P3). (R): 1.45 s against 1.56 s at r = 1; 1.07 s against 0.16 s at r = 0.5 |
| V03 F5 | "13.5 % of the starting motion" is the decay factor | Changed (6.3 heading 5) |
| V03 F6 | ω = 0 is a limit, not a state | Changed (6.3 heading 4) |
| V03 F7 | Two query coordinates | Changed (VM5): the draft uses two models; no master change |
| V03 F8 | A fixed scale cannot hold a growing swing | Changed (VP1). (R): ±125 mm is passed at 0.623 s |
| V03 F9 | Case labels and missing cases | As V01 F2, F3 |
| V03 F10 | Lags in whole degrees | Stands: withdrawn by V03; VS4 already says so |
| V03 F11 | The 1 rad/s steps show 100 mm, not 100.5 mm | Stands: the sentence is true on the grid and More gives the true peak |
| V03 F12 | No domain | As V01 F11 |
| V03 F15 | "Singular" must not hide the growing motion | Changed (VM3) |
| V04 F1 | Starter check correct | Stands: GV-01 |
| V04 F2 | Two-figure forces and lengths | Changed (section 1, 6.4): 26.6 N, 70.1 N, 19.1 N, 39.2 mm |
| V04 F3 | 191 rev/min is not a step of 10 rev/min | Changed (6.4 heading 5, activity 1): the sentence uses 190 rev/min, 1020 N, 5.12 times (R) |
| V04 F4 | LO4 had no activity | Changed (6.4 activity 1 More; QD5): a moving-floor view |
| V04 F5 | Who owns F0 = mu e ω² | Changed (6.4 heading 4): an arithmetic step of V04-W1 only; VD-7 and CX-12 stay open |
| V04 F6 | Mount choice has a closed form for a stated ζ; c or ζ held | Changed (6.4 heading 4, W2, activity 3 More). (R): r = 3.40, k = 171 kN/m at ζ = 0.05 |
| V04 F7 | V04 needs V01's δst and k | Changed (VM1), as a candidate edge |
| V04 F8 | Force in the mounts is mω²X | Stands: it is the force on the mass, which equals the sum in the mounts |
| V04 F9 | Largest TR from the formula, not a search | Changed (VQ6, 6.4 heading 5). (R): 5.12 at r = 0.990 |
| V04 F10 | A TR curve can leave the top | Changed (VP3): cut below ζ about 0.085 (R) |
| V04 F11 | Nothing said for r = √2 itself | Changed (VQ7) |
| V04 F12 | Case labels and missing cases | As V01 F2, F3 |
| V04 F13 | The catalogue names a frequency band | Stands: GV-08 and FV-4 already raise it |
| V04 F14 | Run-up forces are steady values | Changed (6.4 heading 6, C5) |
| V04 F15 | No domain | As V01 F11 |
| V04 F16 | Whole-degree lags are right | Stands |
| V05 F1 | Starter check correct; GV-07 | Stands: the draft adopts VD-6, which is still undecided |
| V05 F2 | V05 uses V01's frequency and shaft stiffness | Changed (VM1), as a candidate edge |
| V05 F3 | V05 uses V03's undamped steady response | Changed (VM1), as a candidate edge |
| V05 F4 | Nothing from V02 | Stands |
| V05 F5 | J against I | Left open (11.3, CX-3) |
| V05 F6 | No coupling spring: shape undetermined only if the two sides match | Changed (VM3) |
| V05 F7 | Zero frequency also without end springs | Changed (VM3) |
| V05 F8 | The absorber swings 25.0 mm at every spring | Changed (6.5 headings 4, 5, activity 3). Confirmed (R) |
| V05 F9 | The machine stands still in the steady motion only | Changed (section 1, VE2, 6.5). (R): 11.2 mm from rest in ten periods |
| V05 F10 | The swing passes wholly only in a symmetric pair | Changed (6.5 heading 6, C6) |
| V05 F11 | No test for forcing at a natural frequency | Stands: the tolerance belongs to the topic SSOT |
| V05 F12 | Case labels; two rotors lack a worked case | As V01 F2, F3 |
| V05 F13 | Free motion only from rest | Stands: every case here starts from rest; the draft states the limit |
| V05 F14 | The weak-spring what-if needs its own time axis | Changed (VP1) |
| V05 F15, F16 | No range for the absorber spring or the pull | Stands: ranges belong to the topic SSOT |
| V05 F17 | Marking the node on a drawing needs a scoring rule | Changed (6.5 heading 10) |
| V05 F18 | The r² formula is exact, not a short form | Changed (appendix B wording) |
| V05 F19 | No domain | As V01 F11 |
| V05 F20 | All 91 cited values reproduced | Stands |

Not about this plan, so not listed: V01 F13, F14, F19; V02 F14, F16 to F21; V03 F13, F14, F16 to F24; V04 F17 to F24; V05 F21 to F24. They concern the topic files or one another.

## 0. How to read this plan

**0.1 What this document is, and its authority.** On 22 December 2026 the owner asked, in the owner's words, "make a detailed plan to start all teh chapters, topics in paralell in this machine", and then chose "Documents only": chapter plans, reference scripts and topic specifications, with no runtime code and no preview builds. That request sits inside the owner's standing direction of 4 December 2026 for parallel T0/T1 academic authoring (`docs/PARALLEL_AUTHORING.md`). This file is one of the stage 1 documents: a chapter-level plan, modelled on `chapters/CH02-kinematics/MASTER_PLAN.md`.

- **It covers V01 to V05 only.** The master groups the D and V topics as one family, Dynamics and vibrations (`src/shared/catalogue.ts`, master A3) `[Repo]`. The dynamics topics D01 to D06 are being planned in a separate document by another session; D07 to D12 are in neither.
- **It lifts no gate.** Every gate of master Q1 to Q4 stays BLOCKED for all five topics. Source intake (T0) is BLOCKED: no lecture notes were available (0.3).
- **It is to be consolidated with the D01 to D06 part later.** The chapter number, the chapter name and the directory `chapters/CH06-dynamics/` are another session's proposal and remain an owner decision (VD-1). This file deliberately does not use the name `MASTER_PLAN.md`. The conventions that must agree between the two parts are listed as open items in 11.3; this plan does not guess what the other part says.
- **It is not a chapter SSOT.** Master P2 allows one optional chapter SSOT per topic family. None is written here; it follows the owner's decisions (section 8).

**0.2 Evidence tags.** Every fact carries one.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by `chapters/CH06-dynamics/reference/ch06_vibrations_reference.py`, which shares no code with the application. Each quantity is found by a closed form and by a second route. Two algebraic routes agree to 4.2 x 10⁻¹⁶; a closed form and a fixed-step time integration agree to 1.9 x 10⁻⁹ or better, relative. The one exception, the position of a flat peak found by a search (4.0 x 10⁻⁷), is explained in appendix B. Output: `reference/ch06_vibrations_reference_output.txt`. |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard Theory of Machines and vibration teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved (master L4, Q4). |

Every formula in this plan is `[Memory]`: it was written from recall and then checked numerically, which shows that it is self-consistent with the equation of motion, not that it is the notation or the method the course uses.

**0.3 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository and were not opened. No textbook was open. Nothing outside this repository was read. No statement below claims to follow the notes; which problems, figures and notation the notes use for V01 to V05 is a faculty item (11.2).

**0.4 What this plan does not do.** It writes no lesson text for release, no topic SSOT, no `topic.ts`, no runtime code and no executable test. It edits no file outside `chapters/CH06-dynamics/`. Wording shown in quotation marks is draft `[New]` wording so that nothing is left to be invented later; faculty may change every sentence. Prerequisite edges are the starters' proposals only; no API is frozen.

## 1. This part in one page

**The part's question.** The earlier chapters treat a machine's parts as rigid. This part asks "**what happens when something in the machine can spring back?**" A mass on a spring has a rate of its own. Push it at that rate and a small force makes a large motion. Mount it softly enough and almost none of the force reaches the floor.

**One rig, met five times** `[New]`. V01 to V03 use the same mass and spring (2.5 kg on 1000 N/m, natural frequency 20 rad/s), first alone, then with a damper, then with a force. V04 puts a machine on mounts with the same natural frequency. V05 couples two masses so that one of the two natural frequencies is again 20 rad/s. A number met once is recognised when it returns.

| No. | ID | Title `[Repo]` | The learner's question `[New]` | The one idea | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|
| 1 | V01 | Free undamped vibration | Pull the mass a little, or a lot, and let go. Which takes longer to come back? | The time of one swing depends on the mass and the spring, not on how far you pull | "A bigger pull takes longer" |
| 2 | V02 | Free damped vibration | How much damping stops the mass soonest? | Each swing is a fixed fraction of the one before; critical damping is the least that stops the swing past the centre, and a little less gets close to rest sooner | "More damping always stops it sooner" |
| 3 | V03 | Forced vibration and resonance | A small force pushes steadily, again and again. At what rate does the swing become large? | Near the system's own frequency a small force gives a large swing, and the motion falls behind the force | "Resonance means the swing is infinite" and "the mass always follows the force" |
| 4 | V04 | Vibration isolation | Do spring mounts always keep a machine's shaking away from the floor? | Mounts help only above 1.41 times the natural frequency; below that they make it worse | "Any soft mount isolates" and "more damping always helps" |
| 5 | V05 | Two-DOF vibration | Two masses joined by a spring: how many ways can they swing? | Two masses have two natural frequencies, each with its own shape; a tuned small mass can hold a machine still in steady running | "Each mass has its own frequency" and "the absorber soaks up the vibration" |

Display numbers 1 to 5 are placeholders; the chapter's own numbering waits on VD-1. Stable IDs stay V01 to V05.

**Headline numbers the learner will discover** (all `[Derived]`; section 6 gives the cases).

- The rig swings once every 0.314 s (3.18 Hz) whether it is pulled 10 mm or 30 mm. Four times the mass doubles that time.
- With a light damper each swing reaches 0.53 of the one before. The critical damper (100 N·s/m) has the mass within 1 mm of rest for good in 0.237 s with no swing past the centre; twice as strong takes 0.573 s; a damper of ζ = 0.7 takes only 0.145 s, with a swing past the centre of less than 1 mm.
- A 20 N force moves the mass 20 mm when applied slowly and 100 mm at 20 rad/s. At that speed the mass is a quarter of a cycle behind the force. With no damper the swing would grow by 200 mm every second.
- A 100 kg machine shaking with 200 N passes about 1020 N to the floor at 191 rev/min and 26.6 N at 600 rev/min. A heavier damper lowers the first figure to 283 N and raises the second to 70.1 N.
- Two 2 kg masses swing together at 20 rad/s and opposite at 30 rad/s. Pull one alone and the swing passes wholly to the other in 0.314 s. A 4 kg mass on a 1600 N/m spring holds a 20 kg machine still in steady running at its own resonance; started from rest it still moves, because nothing damps the start.

## 2. What exists today, and what is missing

### 2.1 Audit of the repository `[Repo]`

| Item | State at `2f8ea5d` |
|---|---|
| Topic SSOTs (as read for draft 1.0; by 24 December 2026 each has a draft on a local branch: revision 0.3, V05 revision 0.4) | Five starters, `topics/V01-*` to `topics/V05-*`, each 3.7 to 3.8 KB, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)", written against master v0.9. Each has six short sections that mostly instruct a future author |
| Topic code | None. No `topic.ts`, model, lesson or test in any V folder; `assets/`, `reference/` and `tests/` hold a README each |
| Authoring prompts | `topics/V0x-*/draft/PROMPT.md`, one per topic, for the parallel-authoring protocol of 4 December 2026 |
| Chapter SSOT or plan | None for Dynamics and vibrations. `chapters/` holds Chapter 1 and Chapter 2 only |
| Chapter 1 and 2 rules | Scoped to their own families. They do not yet apply to V topics |
| Shared parts for springs, dampers or plots | None. `src/shared/ui/` has `Button`, `Panel`, `Playback`, `Workspace`. `src/shared/kinematics/` (arrows, rigs), `src/shared/construction/` and `src/shared/learning/` (solved-problem and assessment pages) were built for Chapter 2 |
| Catalogue | V01, V02 tagged N/R2; V03 E/R2; V04, V05 E/R3 (`TOPICS.md`), all provisional. The syllabus is not approved |
| Master queue | Q3 places V01, V02, V03 after D09 and V04, V05 last of all 52. Q3 also says D01 introduces "advanced plots and numerical exports" |
| Registry | Preview 15 draft topics (M01 to M08, K01 to K07); production 0. No V topic is in either (`docs/STATUS.md`, 22 December entry) |

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| GV-01 | **The five candidate hand-checks in the starters (section 5 of each) are all correct.** V01: ωn = 10 rad/s, E = 0.01 J, x(π/20) = 0. V02: ζ = 0.5, ωd = 8.660254 rad/s, δ = 3.627599. V03: X = 0.05 m, phase π/2. V04: T = 1/3 at ζ = 0, r = 2; crossover at √2. V05: ω² = 100 and 300 with shapes (1, 1) and (1, -1) | `[Derived]` output block "STARTER HAND-CHECKS", each by a closed form and by a time run or a second algebraic route | Kept as proposed fixtures V01-F0 to V05-F0. The starters are not edited by this plan (0.4); recording the run in each starter is item VB-5 to VB-9 |
| GV-02 | The starters cite master v0.9 and its approval commit. The master is now revision 0.11: revision 0.10 renamed three section labels, added the optional chapter SSOT and allowed a chapter SSOT to replace Guided and Explore with one mode | Starter headers; master section 10 | Each topic SSOT rewrite (slice a) must be made against the current master |
| GV-03 | Every starter says "prediction, exact preset and action", the master's default Guided and Explore pattern. Chapters 1 and 2 replaced it with one mode and an optional, unmarked guess. Only a chapter SSOT can make that replacement for a family (master P2) | Starter section 3; master L1, L2, U8; Chapter 1 SSOT X5 | Rule VN1 proposes the same structure; decision VD-2 |
| GV-04 | The V02 hand-check case (ζ = 0.5) is correct but teaches poorly: each peak is 1/37.6 of the one before, so from 20 mm the second peak is 0.53 mm and cannot be seen | `[Derived]` "peak ratio 37.6224" | The V02 preset uses ζ = 0.1; the starter's case stays as a fixture only |
| GV-05 | The V03 starter gives "phase atan2(cω, k − mω²)" without saying whether the force is a sine or a cosine, or whether the phase is a lag or a lead | Starter V03 section 2 | Rule VQ4 fixes both; faculty item FV-2 |
| GV-06 | The V04 starter is right that one expression serves both the force passed to the support and the absolute motion under a moving base, and that the relative motion is a different expression. It gives no case for the relative motion | Starter V04 section 2; `[Derived]` Z/Y = 1.169 where X/Y = 0.265 | V04 objective LO4 and cases V04-W3, V04-P3 |
| GV-07 | The V05 starter writes the damped matrix equation and names an absorber, with no values. A damped two-mass model does not in general separate into two independent damped modes | Starter V05 section 2 ("no arbitrary damping decoupling") | This plan proposes the undamped two-mass model and the undamped absorber only; decision VD-6 |
| GV-08 | The catalogue task for V04, "Select stiffness/damping for a specified frequency band", names a band. Every case here uses one running speed plus the pass through resonance on the way up | `TOPICS.md` row V04 | Stated openly; faculty item FV-4 asks whether a band is needed |
| GV-09 | The usual symbols of this subject collide with each other and, probably, with the dynamics topics: T (period, transmissibility, torque), δ (logarithmic decrement, static deflection), M (magnification, mass matrix), ω (forcing frequency, shaft speed) | Section 4.3 | Rule VS3; consolidation item CX-3 |
| GV-10 | The starters propose M01 as the only prerequisite of V01. What V01 needs from M01 is the idea of one degree of freedom. Everything else it needs is school physics (Newton's second law, radians) | Starter V01 section 1 | The edge is kept as proposed. The physics is listed as prior skill, not as a new edge |
| GV-11 | `docs/STATUS.md` (22 December entry, line "Python reference scripts") records Python as not installed on this machine. Python 3.11.9 is present as `py -3.11`; plain `python` is the Microsoft Store stub | `[Run]` `py -3.11 --version` | Appendix B gives the working command. `docs/` is not edited by this plan |
| GV-12 | No V starter names a machine, a preset, a speed or a learner sentence | All five | Section 6 proposes each |

## 3. Design principles for this part

The principles of the Chapter 1 and Chapter 2 plans carry over where they apply (one mechanism, one handle, one sentence; a fixed, printed scale; extremes are found, not announced). This part adds six, each a design position to be tested with students, not evidence of learning.

1. **The motion first, the graph second.** The learner sees the mass move, and the trace is drawn by that motion as it happens. A finished curve is never the first thing on the screen.
2. **One rig, changed one part at a time.** The same mass and spring gain a damper in V02 and a force in V03. What is new on the screen is what the topic is about.
3. **Ratios before formulas.** "Each swing is about half the one before" and "five times what the same force does slowly" come before ζ and the magnification factor are named.
4. **A fixed, printed scale.** A trace or curve never rescales silently. If a value leaves the plot, a mark says where it went (rule VP2).
5. **The limits of the model are part of the lesson.** "No damper at all" and "exactly at resonance" are shown as what they are: a swing that grows without settling, and a value that does not exist. No zero or large number is invented to fill the gap (master U5).
6. **Every number says what kind it is.** Exact for the stated model, a short form with its error, or an idealisation of a real machine (rule VE1).

## 4. Proposed rules for this part

These are proposals. They become rules only if the owner approves them and they are carried into the chapter SSOT for the family after consolidation with the D01 to D06 part (section 8, item VB-4).

### 4.1 Structure

**VN1. Same structure as Chapters 1 and 2.** The six sections of master L1, with the labels of revision 0.10 (Overview, Concepts, Experiment, Solved problems, Assessment, Recap). In the Experiment: one mode, an optional and unmarked guess, at most three activities, one handle, one instruction sentence, one observation sentence after the action, at most five controls (Chapter 1 SSOT X1 to X10, V1 to V8) `[Repo]`. Adopting it for this family needs the chapter SSOT (VD-2).

**VN2. Routes.** `#/lab/V0x/<section>` as today. No route, chapter page or catalogue change is proposed by this part. The 52-topic and 312-route counts do not change.

**VN3. Order.** Display order V01 to V05. Build order follows master Q3 (section 8).

**VN4. No Plant visit station is proposed.** The Plant visit tab stays absent for V01 to V05 (Chapter 1 SSOT N8: a tab appears only where a station is approved). Whether the family should have one later is decision VD-3; none is designed here.

**VN5. One live trace is the X1 exception.** X1 allows no graph on entry "except an explicitly justified essential value or visual comparison". Justified here, and no more: (1) the stage of V01 to V03 and V05 carries one empty time axis beside the rig, on which the motion draws its own trace after the learner acts; (2) the stage of V03 activity 1 and of V04 carries one response curve, drawn point by point as the learner changes the speed; (3) on entry at most two figures with units, the two that define the rig (for example "2.5 kg" and "1000 N/m"). Tables, equations and a second curve stay in More. Decision VD-2 asks the owner to confirm this reading.

### 4.2 Coordinates and signs

**VC1. Displacement is measured from the position of static equilibrium** (the place where the mass rests). For a mass hanging on a spring this removes the weight from the equation of motion: gravity moves the rest position down by δst = m g / k and changes nothing else `[Memory]`. The symbol is x.

**VC2. Positive directions (convention `V-x-eq-v1`).** x to the right for a rig drawn horizontally; x upward for a rig drawn vertically (master S1: +x right, +y up). Velocity, acceleration and applied force are positive in the same direction as x. Many textbooks take downward as positive for a hanging mass `[Memory]`; this plan does not, so that one rule serves every screen. Faculty item FV-3.

**VC3. The default rig of V01 to V03 is drawn horizontally** `[New]`, on a frictionless guide, so that gravity is not on the first screen at all. The hanging mass appears in V01 Concepts, where the static deflection is taught. The machine of V04 is drawn vertically. Decision VD-8.

**VC4. A moving support** has displacement y(t), positive in the same direction as x, measured from its own mean position. The relative displacement is z = x − y (the stretch of the mount). The letter y here is a displacement of the support, not the screen axis; it is used only in V04 and is always written y(t) or Y.

**VC5. Rotation.** A twist angle θ is measured from the untwisted position, counter-clockwise positive seen from the free end of the shaft (master S1). Used in V01-P2 and V05-P2 only.

**VC6. Two masses.** x1 and x2 have the same positive direction, and both are measured from their own rest positions. Mass 1 is the one nearer the wall, or the main machine when there is an absorber. A shape is written as the ratio X2/X1 with X1 = 1.

**VC7. Words on screen, signs in the working.** Learner sentences give sizes with the direction in words ("in step with the force", "opposite to the force", "toward the centre"). Signed values appear only in More and in Solved problems.

### 4.3 Symbols and units

**VS1. Symbols.** All proposals, pending FV-2.

| Symbol | Quantity | SI unit | Shown as |
|---|---|---|---|
| m, k, c | mass, spring stiffness, viscous damping coefficient | kg, N/m, N·s/m | kg, N/m (kN/m from 10 000 N/m up), N·s/m |
| J, kt | mass moment of inertia about the shaft axis, torsional stiffness | kg·m², N·m/rad | the same |
| x, X | displacement, and its amplitude (always positive) | m | mm |
| ωn | natural frequency, as an angular rate | rad/s | rad/s |
| fn, Tn | natural frequency in cycles, and the period of one swing: fn = ωn/2π, Tn = 1/fn | Hz, s | Hz, s |
| cc | critical damping coefficient, cc = 2√(k m) = 2 m ωn | N·s/m | N·s/m |
| ζ | damping ratio, ζ = c/cc | none | a number |
| ωd, Td | damped frequency ωd = ωn √(1 − ζ²), and damped period Td = 2π/ωd | rad/s, s | rad/s, s |
| δ | logarithmic decrement (VQ3) | none | a number |
| F0, ω | amplitude and angular frequency of a harmonic force F0 sin ωt | N, rad/s | N; rad/s, Hz or rev/min (VS2) |
| r | frequency ratio, r = ω/ωn | none | a number |
| X0 | displacement the force amplitude would give if applied slowly, X0 = F0/k | m | mm |
| MF | magnification factor, MF = X/X0 | none | a number |
| φ | phase lag of the displacement behind the force (VQ4) | rad | degrees |
| TR | transmissibility (VQ6) | none | a number, and as a percentage where the sentence needs one |
| FT | amplitude of the force passed to the support | N | N |
| δst | static deflection, δst = m g / k | m | mm |

**VS2. rad/s, Hz and rev/min.** The model works in rad/s (master S1). A frequency is never shown as a bare number.

- The word "frequency" with a value in **Hz** means cycles per second. A value in **rad/s** is called the "angular frequency" in Concepts and written with its unit everywhere.
- A natural frequency is shown in both where it is the headline: "3.18 Hz (20 rad/s)".
- The speed of a machine is shown in **rev/min**, with rad/s beside it in More: ω = 2π N / 60. The symbol N for rev/min must agree with the dynamics part (CX-4).
- Formulas are written with ω in rad/s. Taking √(k/m) for a frequency in Hz, or putting a value in Hz into a formula written for rad/s, is the commonest slip of this subject `[Memory]` and is one of the wrong ideas of V01.

**VS3. One letter, one meaning.** T is never used alone: periods are Tn and Td, transmissibility is TR, and torque does not appear in this part. δ is the logarithmic decrement only; the static deflection is always δst. M is not used for the magnification factor (MF), so that it stays free for a mass matrix. The base motion is y(t), Y (VC4). Inertia is J in this part; whether the dynamics part uses I is item CX-3.

**VS4. Rounding.** Frequencies, periods, times, displacements in mm, forces and ratios (ζ, MF, TR, δ) to three significant figures. Phase to whole degrees in sentences and one decimal in More. A force of 1000 N or more is shown to the nearest 10 N with the word "about". A percentage of isolation to the whole number. Every displayed number is formatted from the model's value at display time; no sentence contains a typed-in result (as Chapter 2 rule KV7). Standard gravity is 9.80665 m/s²; whether solved answers use 9.81 is FV-11.

### 4.4 Definitions that the lessons depend on

**VQ1. Natural frequency** is ωn = √(k/m) for the undamped system, whatever damping is present. The frequency at which a damped system actually swings when left alone is ωd.

**VQ2. Three regimes, by the damping ratio.** ζ < 1 under-damped (it swings); ζ = 1 critically damped; ζ > 1 over-damped (it returns without a swing). ζ = 0 is the undamped case of V01. A negative c is not offered.

**VQ3. Logarithmic decrement.** δ = ln(x_i / x_(i+1)), where x_i and x_(i+1) are two successive peaks **on the same side**, one damped period Td apart. Over n whole cycles δ = (1/n) ln(x_0 / x_n). For the model δ = 2πζ / √(1 − ζ²), and back the other way ζ = δ / √(4π² + δ²). It is defined only for ζ < 1: a critically damped or over-damped motion has no successive peaks, and the model returns "Not defined" with that reason (master U5).

**VQ4. Force and phase lag.** The applied force is F(t) = F0 sin ωt. The steady motion is x(t) = X sin(ωt − φ). φ is the **lag** of the displacement behind the force: 0 ≤ φ ≤ 180°, φ = atan2(c ω, k − m ω²) = atan2(2ζr, 1 − r²). It is 90° at r = 1 for every damping ratio. A positive φ always means "the mass is behind the force"; the word "lead" is not used.

**VQ5. Magnification factor.** MF = X / X0 = 1 / √((1 − r²)² + (2ζr)²), where X0 = F0/k. X0 is called "the slow-push displacement" in plain words; it is a displacement the force would cause if applied slowly, not the static deflection δst under the weight.

**VQ6. Transmissibility.** TR = FT / F0 = √(1 + (2ζr)²) / √((1 − r²)² + (2ζr)²). The force passed to the support is the sum of the spring force and the damper force, which are a quarter of a cycle apart; it is not k X. The same expression gives X/Y, the absolute motion of the mass over the motion of a moving support. The relative motion is a different quantity: Z/Y = r² / √((1 − r²)² + (2ζr)²). For ζ > 0, TR is largest at r² = (√(1 + 8ζ²) − 1)/(4ζ²), a little below r = 1 (5.12 at r = 0.990 for ζ = 0.1); this value is taken from the formula, never from a search.

**VQ7. Isolation.** The mounts isolate when TR < 1, which happens for r > √2 and for no smaller r, at every damping ratio. "Isolation of 87 %" means TR = 0.13. The percentage is shown only for r > √2; below that the sentence says how many times the force is multiplied. At r = √2 itself TR = 1: the sentence says the floor feels the same force as the machine makes, with neither a percentage nor a multiple.

**VQ8. Resonance and peak are two words.** "Resonance" means forcing at ω = ωn (r = 1). The "peak" is where the steady amplitude is largest: r = √(1 − 2ζ²), a little below 1, with MF = 1 / (2ζ √(1 − ζ²)). For ζ of 1/√2 or more there is no peak. The two are named separately on screen because their difference is one of the wrong ideas of V03.

**VQ9. Mode, shape and node.** A natural mode is a motion in which both masses swing at one frequency and pass through their rest positions together. Its shape is the ratio X2/X1 (VC6): only the ratio is fixed, not the sizes. A node is a point of the connecting spring or shaft that does not move in that mode.

### 4.5 Plots: axes and scaling

**VP1. Time traces.** Horizontal axis: time in seconds, from 0, covering a stated whole number of natural periods of the preset (five for V01 and V02; the longer starts of V03 and V05 state their own span). Vertical axis: displacement in mm, symmetric about zero. Each activity has **one fixed displacement scale**, chosen so that the largest value over every case offered in that activity is 80 percent of the half-height. It does not change when the learner picks a what-if; that is how "half the swing" is seen as half. The scale is printed. Two cases need their own treatment: a swing that grows without limit (V03 with no damper) stops where it leaves the scale set by the damped case, with a sentence giving its growth per second (on ±125 mm, at 0.623 s); a what-if that needs a much longer time span (V05 with the weak spring) has its own stated time axis and playback rate.

**VP2. Response curves (V03).** Horizontal axis: frequency ratio r, linear, 0 to 3, with a second row of labels in rad/s for the preset. Vertical axis: magnification factor MF, linear, 0 to 6. A curve that leaves the top (ζ below about 0.084) is cut at the top edge with a mark that gives its peak value; the axis is not stretched. The vertical line r = 1 is drawn. Curves for other damping ratios appear only on request, one at a time, against the first.

**VP3. Transmissibility curves (V04).** Horizontal axis: r, linear, 0 to 4, with machine speed in rev/min as a second row for the preset. Vertical axis: TR, linear, 0 to 6. Two reference lines are always drawn and labelled: TR = 1, and r = √2 where every curve crosses it. The region r > √2 below TR = 1 is shaded and named "isolation". A curve that leaves the top (ζ below about 0.085) is cut with a mark giving its largest value, as in VP2. Because the isolation values are small on a linear axis, More offers the same curve on logarithmic axes (TR from 0.01 to 10, r from 0.1 to 10); the first view stays linear so that "five times worse at resonance" is seen at its true size.

**VP4. Phase curves.** φ from 0 to 180°, linear, on the same r axis as VP2, with the 90° line. Shown on request under the response curve, sharing its cursor.

**VP5. Where no value exists.** ζ = 0 at r = 1: the curve has a gap and the label "No steady value: the swing keeps growing" (master U5: never an invented number). The same for the forced two-mass system at either of its natural frequencies.

**VP6. Marks.** Peaks of a trace carry a dot. The curve through the tops, ±x0 e^(−ζ ωn t), is drawn on request in V02 and called that. It is not a bound: the trace rises above it just after each top, and the bound is larger by 1/√(1 − ζ²) (1.005 at ζ = 0.1). A hold mark keeps the largest steady amplitude found so far in a sweep and says "largest so far" until the sweep has passed the peak (as the hold mark of the Chapter 2 plan).

**VP7. Time on screen is slowed, and says so.** A swing of 0.314 s is too quick to follow. Play runs at a stated slow-motion factor and a badge names it ("Slowed 4 times") `[New]; the factor is a proposal, not measured`. The time axis and every number are in the model's seconds, never the screen's (master U4: physical speed is distinct from playback speed).

**VP8. Every plot has its table.** The values behind a trace or curve are available as a table with units in the headers (master U5, U6).

### 4.6 Exact, approximate and idealised

**VE1. Three labels, used in More and in Solved problems.** "Exact for this model": a closed form of the stated linear equation. "Short form": an approximation, always with its stated error and range. "Idealised": a statement about what the model leaves out of a real machine.

**VE2. Which is which.**

| Result | Kind | Note `[Derived]` unless tagged |
|---|---|---|
| ωn, fn, Tn, cc, ζ, ωd, Td; the free response in all three regimes; δ = 2πζ/√(1 − ζ²) | Exact for this model | |
| MF, φ, TR, Z/Y; r at the peak and MF at the peak | Exact for this model | |
| The two natural frequencies and shapes of two masses; the absorber's tuned condition | Exact for this model | The machine stands still in the steady motion only |
| δ ≈ 2πζ, and ζ ≈ δ/2π | Short form | δ ≈ 2πζ is low by 0.13 % at ζ = 0.05, 0.50 % at 0.1, 2.0 % at 0.2, 4.6 % at 0.3. ζ ≈ δ/2π is high by 0.13 %, 0.50 %, 2.1 %, 4.8 % |
| ωd ≈ ωn | Short form | ωd is lower than ωn by the same percentages as δ ≈ 2πζ |
| "The peak is at resonance", MF at the peak ≈ 1/(2ζ) | Short form | 1/(2ζ) is exact at r = 1; it is lower than the true peak by 0.13 %, 0.50 %, 2.0 %, 4.6 % at the same four ζ |
| ζ ≈ (r2 − r1)/2 from the half-power points | Short form | 1.0 % high at ζ = 0.1 |
| TR = 1/(r² − 1) for choosing mounts | Short form (damping neglected) | With ζ = 0.05 the true TR is 0.105 where the short form gives 0.100; with ζ = 0.1, 0.120 |
| "The start-up swing has died away after ln(20)/(ζ ωn)" | Short form (decay factor only), used for a start from rest at r = 1 | Preset: 1.50 s by the short form; the start is within 5 % of X for good from 1.45 s. First reaching 95 % of the swing (1.56 s) is a different event |
| A spring with no mass, a damper whose force is proportional to speed, a rigid mass, a rigid floor, motion along one line, no friction, a force that is a pure sine | Idealised `[Memory]` | Every number in this plan is a property of that model, not a measurement |
| The force on the floor while a machine runs up through resonance | Idealised | The steady value at each speed is shown. A quick run-up reaches less, a slow one need not; the model does not compute a run-up |

**VE3. What no V topic claims.** No stress, fatigue life, noise level, comfort or safety judgement; no statement that a real mount, shaft or absorber will behave as the numbers say (master P1).

### 4.7 Models

**VM1. One owner per equation set** (master P2, A3). The ownership is the starters' proposal; the consuming edges are candidates and are not frozen.

| Proposed owner | Owns | Proposed prerequisite edges (starters) | May consume, if approved |
|---|---|---|---|
| V01 | Free response of one mass on one spring, no damping; the torsional equivalent; the static deflection δst = m g/k and its inverse | M01 | Nothing |
| V02 | Free response with viscous damping in the three regimes; the logarithmic decrement | V01 | V01's natural frequency; V01's undamped response when c = 0 |
| V03 | Steady and starting response to a harmonic force; magnification and phase | V01, V02 | V01's natural frequency; V02's cc, ζ, ωd, free response and band time (V01's undamped response only through V02) |
| V04 | Transmissibility of force and of absolute base motion; relative base motion | V03 | V03's steady response; V01's static deflection relations |
| V05 | Two coupled masses with no damping: frequencies, shapes, free response, forced response, the tuned absorber | V01, V02, V03 | V01's single-mass frequency and solid shaft stiffness; V03's undamped steady amplitude of the machine alone; nothing from V02 |

The consuming edges lie inside the prerequisite chain, so the graph stays acyclic. Prerequisite edges are unchanged. Every consuming edge is a candidate proposed by a topic draft and needs approval.

**VM2. Closed form only in the application** `[New]`. Every response at a time t and every steady amplitude is an explicit formula, so a cursor or a scrub lands on an exact value and no result depends on a frame rate (master S4: "no refresh-rate-dependent physics"). No time stepping runs in the application. A derived time (the last time a swing is outside a band, the first time it reaches a value) has no closed form and needs a bounded search with a stated cap and tolerance (master S1). The time integration of the reference script exists only to check the formulas independently.

**VM3. States that are not ordinary results.** m ≤ 0 or k ≤ 0 or c < 0: `invalid-input`, each with its own sentence (zero stiffness, "nothing pulls the mass back, so it does not vibrate", is not the same message as negative stiffness, "the mass runs away"). ζ = 0 with r = 1, and the forced two-mass system at a natural frequency: `singular`, no steady amplitude. δ, ωd, Td, the tops and the curve through them for ζ ≥ 1: not defined; the two real roots for ζ < 1: not defined. `singular` covers the steady quantities only: the growing motion is still returned. Two masses with no coupling spring: each swings alone at its own frequency; only when the two are equal is the shape `underdetermined`. A free pair with nothing holding it to the ground (two rotors on a free shaft, or two masses with no end springs): one frequency is zero, reported as "moving together, not a vibration"; a mass held by nothing is an invalid input.

**VM4. Fixtures.** Each topic's fixtures come from that topic's own independent reference script at full precision (the chapter output prints too few figures for the tolerance), which checks the chapter values it cites at their printed digits; none comes from the application's code (master S4: never from the production model). Proposed tolerance for closed-form quantities: 1 x 10⁻⁹ relative to the natural scale (X0 or x0 for displacements, ωn for frequencies), the master's initial target for well-conditioned analytic cases.

**VM5. One query coordinate is not enough for V03.** The master's swept model (S2) has one query coordinate. V03 has two natural ones: time, for the starting motion, and forcing frequency, for the response curve. The V03 draft answers this with two models, a swept one in time and a static one for each forcing frequency, which needs no master change. It is not decided here.

## 5. Shared parts to build once (proposal only)

Nothing below is built, and nothing is to be built from this document. The homes are suggestions. Parts marked ‡ are likely to be wanted by the dynamics topics too and should be designed once for both parts (CX-7).

| Part | Suggested home | What it accepts | Used by | Notes |
|---|---|---|---|---|
| Spring, damper and mass drawing kit (2D) | `src/shared/vibration/` | Positions from the model; no physics | V01 to V05 | SVG: a coil spring that stretches, a dashpot, a block on a guide, ground hatching, a moving base plate, a disc on a shaft. Master A3: shared parts accept data, not equations |
| Time trace ‡ | A shared plot part | A list of (t, x) points, peak marks, an optional envelope, a cursor | V01, V02, V03, V05 | Fixed scale (VP1); the trace is revealed up to the cursor |
| Response curve ‡ | The same plot part | A list of (r, value) points, reference lines, a gap list, a hold mark | V03, V04, V05 | Fixed axes (VP2, VP3); gaps at undefined points (VP5); linear and logarithmic axes |
| Energy bars | `src/shared/vibration/` | Two non-negative values and their fixed total | V01 | Two bars and a total line |
| Force arrow ‡ | To be agreed with the dynamics part (CX-11) | Point, signed size, scale | V03, V04 | An arrow kit exists for velocities and accelerations in `src/shared/kinematics/` `[Repo]`; whether a force arrow is a new kind in that kit is not decided here |
| Slow-motion clock | `src/shared/ui/Playback.tsx` exists `[Repo]` | A slow-motion factor | V01 to V05 | VP7; whether the existing part already separates model time from screen time must be checked before anything is added |
| Solved-problem and assessment pages | `src/shared/learning/` exists `[Repo]` | Authored items | V01 to V05 | Built for Chapter 2; reuse, do not copy |

No new npm dependency is proposed anywhere in this plan.

## 6. Topic plans

Every topic below uses the same twelve headings so that nothing is specified in one topic and assumed in another. Sentences in quotation marks are draft `[New]`. Numbers are `[Derived]` unless tagged otherwise. Every case, preset value and application is `[New]`: none comes from a book or from the notes.

Common to all five:

- **Sections.** Overview, Concepts, Experiment, Solved problems, Assessment, Recap (VN1). No Plant visit (VN4).
- **Visualization policy.** `2d-only` on the one experiential surface, as every starter proposes. The motion is along one line; a third dimension would add nothing to any objective.
- **Controls in the Experiment.** Play, Reset this, one activity action, More, Next (Chapter 1 SSOT V2: five at most). Every drag has buttons and keys (X9): the pull distance and the forcing speed can be set in steps.
- **Difficulty and time.** `intermediate`; 45 minutes estimated `[New]` (the V03 to V05 drafts use 50), to be replaced by a measured figure from a student test (section 9).
- **Assessment size.** Two unseen items per objective, free retry, feedback per item. The items themselves are **not written in this plan**; they are written with the topic SSOT (slice a) from new parameter sets run through the reference script.
- **Case labels and coverage.** W and P are labels of this plan only: master L4 reserves `<topicId>-Pnnn`, and each topic draft maps them to such IDs. Some methods below have no worked or no practice case, which master L2 requires; the drafts add them (40 cases against the 27 here).
- **Solved problems.** W is worked, P is practice. Each practice case has an empty first answer, a check, hints and a full solution on request (master U8).

---

### 6.1 V01 Free undamped vibration

**1. Identity.** Proposed prerequisite: M01 (starter; see GV-10). Prior skills, not edges: Newton's second law, radians, the sine and cosine of an angle that grows with time. Proposed owner of the undamped free response of one mass (VM1). **Driving question:** "Pull the mass a little, or pull it a lot, and let go. Which takes longer to come back?" Application for the Overview `[New]`: a machine on its spring mounts bounces at a rate of its own when it is bumped.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the natural frequency in rad/s and in Hz, and the period, from the mass and the stiffness, from the static deflection, or (for a disc on a shaft) from the inertia and the torsional stiffness |
| LO2 | Write the motion that follows a given starting displacement and starting velocity, and state its amplitude and the displacement at a given time |
| LO3 | Predict how the period changes when the mass or the stiffness changes, and state that it does not change with the size of the swing |
| LO4 | Show that the energy passes between the spring and the mass while their sum stays the same, and find the greatest speed from it |

**3. Wrong ideas addressed `[Memory]`.** (a) A bigger pull takes longer to come back. (b) A heavier mass swings faster. (c) Gravity changes the frequency of a mass hanging on a spring. (d) The mass is fastest at the ends of its swing. (e) A frequency in Hz can be put straight into a formula written for rad/s.

**4. Science `[Memory]`.** m x″ + k x = 0, so x″ = −ωn² x with ωn = √(k/m); fn = ωn/2π; Tn = 2π/ωn. From x(0) = x0 and x′(0) = v0: x = x0 cos ωn t + (v0/ωn) sin ωn t = X cos(ωn t − ψ), with X = √(x0² + (v0/ωn)²) and ψ = atan2(v0/ωn, x0). ψ is taken in (−180°, 180°]; the first peak after the start is at ψ/ωn, or at (ψ + 2π)/ωn when ψ < 0. Greatest speed ωn X at the centre; greatest acceleration ωn² X at the ends. Energy ½ k x² + ½ m x′² = ½ k X², constant. Hanging mass: δst = m g / k and ωn = √(g/δst). Disc on a shaft: J θ″ + kt θ = 0, ωn = √(kt/J), and for a solid round shaft kt = G Jp / L with Jp = π d⁴/32. Outside the model: k = 0 (the mass drifts, no period) and k < 0 (the displacement grows as cosh; from the preset values it doubles in 0.066 s) are two different invalid states (VM3).

**5. Preset and reference numbers.** The rig: m = 2.5 kg, k = 1000 N/m, drawn horizontally, released from 20 mm at rest.

| Quantity | Value |
|---|---|
| ωn, fn, Tn | 20.0 rad/s, 3.18 Hz, 0.314 s |
| Amplitude; greatest speed; greatest acceleration | 20.0 mm; 0.400 m/s; 8.00 m/s² |
| Energy | 0.200 J in all; at one eighth of a period 0.100 J in the spring and 0.100 J in the mass (x = 14.1 mm, speed 0.283 m/s) |
| The same rig hung vertically | Rests 24.5 mm lower; the frequency is unchanged: √(g/δst) = 20.0 rad/s |
| Period timed for releases of 10, 20 and 30 mm | 0.314 s each; the three agree with 2π/ωn to 8 x 10⁻¹³ |
| Four times the mass (10 kg) | 10.0 rad/s, 1.59 Hz, 0.628 s; greatest speed 0.200 m/s |
| Four times the stiffness (4000 N/m) | 40.0 rad/s, 6.37 Hz, 0.157 s; energy 0.800 J |
| Twice the mass; half the mass | 14.1 rad/s, 0.444 s; 28.3 rad/s, 0.222 s |
| Second start: x0 = 12 mm, v0 = +0.32 m/s | v0/ωn = 16.0 mm; amplitude 20.0 mm; ψ = 53.1°; first peak at 0.0464 s; x(0.10 s) = +9.55 mm |

**6. Overview and Concepts (blocks to write, in order).** Overview: the machine on its mounts, one question. Concepts: C1 what pulls the mass back (the spring force, toward the rest position, larger the further it is pulled); C2 one swing, the period and the frequency, Hz against rad/s (VS2); C3 ωn = √(k/m), and why the pull distance is not in it; C4 the motion as a cosine, amplitude and starting velocity; C5 where it is fastest, and the energy picture; C6 the hanging mass and the static deflection; C7 the same idea for a disc on a shaft.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Pull and let go | "Pull the mass to one side and let it go." | The mass (drag, or the buttons 10, 20, 30 mm); Play | "The mass comes back every 0.314 s, whether you pull it 10 mm or 30 mm." | ωn = √(k/m) = 20.0 rad/s = 3.18 Hz; the table of the trace; the second start (12 mm with a push of 0.32 m/s); "Why does the pull not matter?" |
| 2 | Change the mass or the spring | "Choose a heavier mass or a stiffer spring and let it go again." | What-if choice: four times the mass, four times the stiffness | "With four times the mass each swing takes twice as long: 0.628 s instead of 0.314 s." / "With a spring four times as stiff each swing takes half as long: 0.157 s." | Both cases side by side on the fixed scale; twice and half the mass |
| 3 | Follow the energy | "Let the mass go and watch the two bars." | Action button Show energy | "The energy passes between the spring and the mass, and the two together always make 0.200 J." (The two bars take the place of the trace, which stays in More.) | Fastest at the centre, 0.400 m/s = ωn X; equal shares at one eighth of a period |

**8. Visualization policy.** `2d-only`. Workspace pattern simulation-first (master U2): the rig with its trace beside it (VN5). No Plant visit.

**9. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| V01-W1 | m = 5 kg, k = 4500 N/m; at t = 0 the mass is 8 mm to the right of rest and moving left at 0.45 m/s (x0 = +8 mm, v0 = −0.45 m/s). Find the frequency, the amplitude, the position and velocity at 0.05 s, the greatest speed and the energy | ωn 30.0 rad/s, fn 4.77 Hz, Tn 0.209 s; v0/ωn = −15.0 mm, X = 17.0 mm, ψ = −61.9°; x(0.05 s) = −14.4 mm, v(0.05 s) = −0.271 m/s; greatest speed 0.510 m/s; energy 0.650 J |
| V01-W2 | A machine of 120 kg settles 6.0 mm when it is lowered onto its springs. Find its natural frequency and the total stiffness of the springs | ωn 40.4 rad/s, fn 6.43 Hz, Tn 0.155 s; k = m g/δst = 196 kN/m (196 133 N/m) |
| V01-P1 | m = 0.8 kg, k = 500 N/m; x0 = −7 mm, v0 = +0.6 m/s. Find the frequency, the amplitude, the position and velocity at 0.10 s and the energy | ωn 25.0 rad/s, fn 3.98 Hz, Tn 0.251 s; v0/ωn = 24.0 mm, X = 25.0 mm, ψ = 106.3°; x(0.10 s) = +20.0 mm (19.97), v(0.10 s) = −0.376 m/s; greatest speed 0.625 m/s; energy 0.156 J |
| V01-P2 | A disc with J = 0.25 kg·m² is fixed to the free end of a solid steel shaft 20 mm in diameter and 0.5 m long, held at its other end; G = 80 GPa `[Memory: a typical value for steel, FV-10]`. The disc is twisted 2° and released. Find kt, the natural frequency, the greatest angular speed and the angle after 0.01 s | Jp = 1.571 x 10⁻⁸ m⁴; kt = 2513 N·m/rad; ωn 100.3 rad/s, fn 16.0 Hz, Tn 0.0627 s; greatest angular speed 3.50 rad/s; angle after 0.01 s +1.08° |
| V01-P3 | A motor settles 2.5 mm on its mounts. Find its natural frequency, and the speed in rev/min that turns once per swing | ωn 62.6 rad/s, fn 9.97 Hz, Tn 0.100 s; 598 rev/min |

W1 teaches the starting velocity and its sign. W2 and P3 teach the static-deflection route. P3 is the bridge to V03: a motor running at 600 rev/min would push this system almost exactly at its own rate.

**10. Assessment blueprint.** LO1: fn and Tn of a disc on a shaft; fn and the mount stiffness from a static deflection given in mm. LO2: amplitude from x0 and v0; position at a stated time. LO3: predict the new period after a stated change of mass or stiffness, without recalculating from the start; choose, from five changes, every one that leaves the period unchanged. LO4: speed at a stated position from the energy; the position where the two energies are equal.

**11. Recap.** Take-away (draft): "A mass on a spring swings at a rate set by the mass and the spring alone. A bigger pull gives a bigger swing in the same time." Formula sheet: ωn = √(k/m), fn = ωn/2π, Tn = 1/fn, ωn = √(g/δst), greatest speed ωn X.

**12. Tests and open items.** Proposed fixtures: the table of heading 5, the five cases, the starter check V01-F0 (GV-01). Property tests: the timed period is the same at three amplitudes; the energy is constant; four times the mass halves ωn. Open: FV-1 (preset), FV-2 (notation), FV-3 (direction for a hanging mass), FV-4 (whether springs in series and parallel, the energy method and pendulums belong here; none is planned), FV-6 (cases against the notes), VD-8.

---

### 6.2 V02 Free damped vibration

**1. Identity.** Proposed prerequisite: V01 (starter). Proposed owner of the damped free response in its three regimes (VM1). **Driving question:** "How much damping stops the mass soonest?" Its honest answer, given in activity 2 and the recap: critical damping is the least that brings the mass back without a swing past the centre, and a little less gets within a small band sooner. Application for the Overview `[New]`: the pointer of a spring scale has to settle quickly so that it can be read.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the critical damping coefficient and the damping ratio, say which of the three regimes a system is in, and find the damped frequency and period |
| LO2 | Find the logarithmic decrement from two measured peaks, and from it the damping ratio and the damping coefficient |
| LO3 | Predict the peaks of an under-damped motion: the ratio of one to the next, and the number of swings to fall to a stated fraction |
| LO4 | Compare how the three regimes return to rest, and state that critical damping is the least damping that returns the mass without a swing past the centre, although a little less brings it close to rest sooner |

**3. Wrong ideas addressed `[Memory]`.** (a) More damping always brings the mass to rest sooner. (b) Each swing is smaller than the last by the same number of millimetres. (c) Damping changes the frequency a great deal (at ζ = 0.1 it is 0.5 % lower). (d) The logarithmic decrement can be used for any damping. (e) Critical damping means the mass does not move.

**4. Science `[Memory]`.** m x″ + c x′ + k x = 0; cc = 2√(k m) = 2 m ωn; ζ = c/cc. Under-damped (ζ < 1): x = e^(−ζ ωn t) [x0 cos ωd t + ((v0 + ζ ωn x0)/ωd) sin ωd t], ωd = ωn √(1 − ζ²). Critically damped (ζ = 1): x = [x0 + (v0 + ωn x0) t] e^(−ωn t). Over-damped (ζ > 1): x = C1 e^(s1 t) + C2 e^(s2 t), with s1, s2 = −ωn (ζ ∓ √(ζ² − 1)), C1 = (v0 − s2 x0)/(s1 − s2), C2 = (s1 x0 − v0)/(s1 − s2). Released at rest, the peaks on the starting side fall at t = n Td and are x0 e^(−n δ). Close to ζ = 1 the two-root form loses digits to cancellation, so the application needs one form that stays accurate there, with the critical branch only at exact equality. δ and its use: VQ3. A critically damped mass crosses its rest position at most once, and only if it is thrown hard enough toward it: with the preset and v0 = −1.0 m/s it crosses at 0.033 s; released at rest it never does.

**5. Preset and reference numbers.** The V01 rig with a damper: m = 2.5 kg, k = 1000 N/m, so cc = 100 N·s/m; released from 20 mm at rest.

| Damper c (N·s/m) | ζ | Regime | Key values | Last time 1 mm or more from rest |
|---|---|---|---|---|
| 10 (light) | 0.10 | Under-damped | ωd 19.9 rad/s, Td 0.316 s, δ 0.631; each peak is 0.532 of the one before; peaks 20.0, 10.6, 5.66, 3.01, 1.60 mm | 1.45 s |
| 16 (activity 3) | 0.16 | Under-damped | ωd 19.7 rad/s, Td 0.318 s, δ 1.018; each peak 0.361 of the one before; peaks 20.0, 7.22, 2.61, 0.942 mm | 0.842 s |
| 100 (critical) | 1.00 | Critically damped | Repeated root −20.0 s⁻¹; x = 8.12 mm at 0.10 s, 1.83 mm at 0.20 s | 0.237 s |
| 200 (heavy) | 2.00 | Over-damped | Roots −5.36 and −74.6 s⁻¹; x = 12.6 mm at 0.10 s, 7.38 mm at 0.20 s | 0.573 s |

Critical damping is not the quickest way inside the 1 mm band. Just above ζ = 0.690 (c = 69.0 N·s/m), where the first swing past the centre is exactly 1 mm, the mass is within 1 mm for good from 0.143 s, the shortest of any damper; at ζ = 0.70 from 0.145 s.

The short form δ ≈ 2πζ is 0.50 % low at ζ = 0.1, 1.3 % at 0.16, 2.0 % at 0.2 and 4.6 % at 0.3 (VE2).

**6. Overview and Concepts (blocks to write, in order).** Overview: the spring scale, one question. Concepts: C1 what a damper does (a force against the motion, larger the faster the mass moves); C2 light damping: the swing dies away, each peak a fixed fraction of the last; C3 the damping ratio and critical damping; C4 the three regimes side by side; C5 the damped frequency, and how little it differs; C6 the logarithmic decrement, and measuring damping from two peaks; C7 where the decrement cannot be used.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Watch it die away | "Let the mass go and watch the top of each swing." | The mass; Play | "Each swing reaches just over half the height of the one before." | Peaks 20.0, 10.6, 5.66, 3.01 mm; ratio 0.532; δ = 0.631; the curve through the tops; "Is the fall the same number of millimetres each time?" |
| 2 | Try three dampers | "Fit each damper in turn and let the mass go." | What-if choice: light, critical, heavy | "Of these three, the middle damper has the mass within 1 mm of rest for good soonest, in 0.237 s, and it never swings past the centre." | The three traces on one fixed scale; 1.45 s, 0.237 s, 0.573 s to stay within 1 mm; ζ = 0.1, 1, 2; a card "just under critical": ζ = 0.7 takes 0.145 s, with a small swing past the centre |
| 3 | Measure the damping | "Mark two tops of the trace and work out the damping ratio." | Two marks on the trace, which snap to the model's tops (tap, or choose peaks from a list); action button Compare | "Your two peaks give a damping ratio of {measured}; the model's value is 0.160." | δ = ln(20.0/7.22) = 1.018; ζ = δ/√(4π² + δ²) = 0.160; the short form δ/2π gives 0.162 |

**8. Visualization policy.** `2d-only`. Simulation-first: the rig with a dashpot, and its trace beside it. No Plant visit.

**9. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| V02-W1 | m = 4 kg, k = 2500 N/m, c = 40 N·s/m; released from 10 mm at rest. Find cc, ζ, the regime, ωd, Td, δ, and the displacement after one and two damped periods and at 0.10 s | ωn 25.0 rad/s; cc 200 N·s/m; ζ 0.200, under-damped; ωd 24.5 rad/s; Td 0.257 s; δ 1.283; peak ratio 3.61; x(Td) = 2.77 mm; x(2Td) = 0.769 mm; x(0.10 s) = −3.88 mm |
| V02-W2 | On a trace, a peak of 12.0 mm is followed four whole cycles later by a peak of 3.0 mm. The damped period is 0.25 s and the mass is 3 kg. Find δ, ζ, k and c | δ = ln(4)/4 = 0.347; ζ = 0.0551 (short form 0.0552); ωd 25.1 rad/s; ωn 25.2 rad/s; k = 1901 N/m; c = 8.32 N·s/m; cc 151 N·s/m. Checked backward: a time run with these k and c gives a fourth peak of 3.000 mm and a period of 0.2500 s |
| V02-P1 | m = 10 kg, k = 9000 N/m, c = 90 N·s/m. Find ζ, ωd, Td, δ and the number of whole cycles for the peaks to fall below one tenth of the first | ωn 30.0 rad/s; cc 600 N·s/m; ζ 0.150; ωd 29.7 rad/s; Td 0.212 s; δ 0.953; peak ratio 2.59; ln(10)/δ = 2.42, so 3 whole cycles (the third peak is 0.0573 of the first) |
| V02-P2 | m = 2 kg, k = 50 N/m; pulled 50 mm and released at rest. For dampers of 8, 20 and 52 N·s/m, name the regime and find the displacement after 0.5 s. Which is within 2.5 mm of rest for good soonest? | ωn 5.00 rad/s, cc 20.0 N·s/m. c = 8: ζ 0.40, under-damped, x(0.5 s) = −6.10 mm, within 2.5 mm from 1.52 s. c = 20: critical, x(0.5 s) = +14.4 mm, from 0.949 s. c = 52: ζ 2.60, over-damped, roots −1.00 and −25.0 s⁻¹, x(0.5 s) = +31.6 mm, from 3.04 s. Of these three, the critical damper is soonest |
| V02-P3 | Peaks of 9.0 mm and 2.0 mm are three whole cycles apart; m = 1.2 kg, k = 3000 N/m. Find δ, ζ, c and the damped period | δ = 0.501; ζ = 0.0795 (short form 0.0798); ωn 50.0 rad/s; cc 120 N·s/m; c = 9.54 N·s/m; ωd 49.8 rad/s; Td 0.126 s |

**10. Assessment blueprint.** LO1: classify a system from m, k, c; find the damper that makes a given system critical. LO2: ζ from two peaks several cycles apart; c from ζ. LO3: the height of the n-th peak; the number of swings to fall to a stated fraction. LO4: choose, from three traces, the one that is critically damped; say which of two dampers brings the mass within a stated band for good sooner.

**11. Recap.** Take-away (draft): "With light damping each swing is a fixed fraction of the one before. Critical damping brings the mass back soonest without a swing past the centre; more damping than that is slower. A little less than critical gets close to rest sooner, with a small swing past the centre." Formula sheet: cc = 2√(k m), ζ = c/cc, ωd = ωn √(1 − ζ²), δ = (1/n) ln(x_0/x_n) = 2πζ/√(1 − ζ²).

**12. Tests and open items.** Proposed fixtures: the table of heading 5, the five cases, the starter check V02-F0. Property tests: peaks at t = n Td are x0 e^(−n δ); the critical case never changes sign when released at rest; the three regimes meet continuously at ζ = 1. Open: FV-1, FV-2, FV-8 (when the short form is accepted in an answer), FV-13 (names of the regimes), FV-4 (dry friction damping is not planned), FV-6.

---

### 6.3 V03 Forced vibration and resonance

**1. Identity.** Proposed prerequisites: V01, V02 (starter). Proposed owner of the response to a harmonic force (VM1). **Driving question:** "A small force pushes steadily, again and again. At what rate does the swing become large, and does the mass keep in step with the force?" Application for the Overview `[New]`: a machine that shakes its own frame badly at one speed and runs smoothly above and below it.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the steady amplitude and the phase lag for a harmonic force, from m, k, c, F0 and the forcing frequency, by way of r and ζ |
| LO2 | Describe the three parts of the response curve (slow forcing, forcing near the natural frequency, fast forcing) and how the lag passes from 0 through 90° to 180° |
| LO3 | Find where the amplitude is largest and how large, and say when there is no peak at all |
| LO4 | Tell the starting motion from the steady motion, and estimate how long the start takes to die away |

**3. Wrong ideas addressed `[Memory]`.** (a) At resonance the swing is infinite. (b) The amplitude is largest exactly at the natural frequency whatever the damping. (c) The mass always moves the way the force pushes. (d) A larger force moves the resonance to a different frequency. (e) The steady swing depends on how the motion was started.

**4. Science `[Memory]`.** m x″ + c x′ + k x = F0 sin ωt. The model requires ω > 0: slow forcing is a limit, and the point r = 0 of a curve is labelled as that limit. Steady part: x = X sin(ωt − φ), X = X0 · MF (VQ5), φ as VQ4. Peak: r = √(1 − 2ζ²), MF = 1/(2ζ √(1 − ζ²)), for ζ < 1/√2 (VQ8). Whole motion from x0, v0 (ζ < 1): x = X sin(ωt − φ) + e^(−ζ ωn t) [A cos ωd t + B sin ωd t], A = x0 + X sin φ, B = (v0 − ω X cos φ + ζ ωn A)/ωd. No damper and r ≠ 1, from rest: x = (X0/(1 − r²)) (sin ωt − r sin ωn t). No damper and r = 1, from rest: x = (X0/2)(sin ωn t − ωn t cos ωn t): no steady state exists, and the swing grows by X0 ωn / 2 in every second (VM3, VP5).

**5. Preset and reference numbers.** The V02 rig with a force: m = 2.5 kg, k = 1000 N/m, c = 10 N·s/m (ζ = 0.1), F0 = 20 N, so X0 = 20.0 mm.

| r | ω (rad/s) | MF | X (mm) | Lag φ |
|---|---|---|---|---|
| 0.25 | 5 | 1.07 | 21.3 | 3.1° |
| 0.5 | 10 | 1.32 | 26.4 | 7.6° |
| 0.75 | 15 | 2.16 | 43.2 | 18.9° |
| 0.9 | 18 | 3.82 | 76.4 | 43.5° |
| 1 | 20 | 5.00 | 100 | 90.0° |
| 1.1 | 22 | 3.29 | 65.8 | 133.7° |
| 1.25 | 25 | 1.62 | 32.5 | 156.0° |
| 1.5 | 30 | 0.778 | 15.6 | 166.5° |
| 2 | 40 | 0.330 | 6.61 | 172.4° |
| 3 | 60 | 0.125 | 2.49 | 175.7° |

The rows r = 0.5, 1 and 2 were also found by integrating the equation of motion in time; they agree to 2.4 x 10⁻¹⁰.

- **Peak.** r = 0.990 (19.8 rad/s), MF = 5.03, X = 100.5 mm, against exactly 100 mm at r = 1. The peak's position and height come from the closed form (VQ8), never from a search: a search misses the position by 4 x 10⁻⁷ because the top is flat. For ζ = 0.05, 0.2, 0.3, 0.5 the peak MF is 10.0, 2.55, 1.75, 1.15 at r = 0.997, 0.959, 0.906, 0.707. From ζ = 0.707 up there is no peak.
- **Half-power points** for the preset: r = 0.884 and 1.086.
- **Twice the force** (40 N): 200 mm at r = 1; the peak stays at 19.8 rad/s.
- **Starting from rest at r = 1.** x = +15.8 mm at 0.10 s, +50.2 mm at 0.50 s, +94.99 mm at 3.00 s. The decay factor e^(−ζωn t) of the starting motion is 13.5 % after 1 s, 1.8 % after 2 s and 0.25 % after 3 s. The starting motion is within 5 mm of the steady swing for good from 1.45 s; the swing first reaches 95 mm at 1.56 s. These are different events: at r = 0.5 the swing first reaches 95 % of its steady 26.4 mm at 0.16 s, but the start dies away only at 1.07 s.
- **No damper, forced at 20 rad/s from rest.** x = +78.5 mm at 0.5 s, +274 mm at 2.0 s, +568 mm at 3.0 s: the swing grows by 200 mm every second and never settles.
- **No damper, forced at 18 rad/s from rest (More only).** The swing swells and fades every 3.14 s, reaching up to 200 mm, about a steady part of 105 mm.

**6. Overview and Concepts (blocks to write, in order).** Overview: the machine with one bad speed, one question. Concepts: C1 a force that repeats, its size and its rate; C2 slow forcing: the spring alone resists, X ≈ X0; C3 fast forcing: the mass has no time to move, X is small and nearly opposite; C4 forcing near the natural frequency: only the damper limits the swing; C5 the magnification factor and the response curve; C6 the lag, and why it is a quarter cycle at resonance; C7 the start, and why it dies away; C8 no damper: a swing that grows, not an infinite swing.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Sweep the forcing speed | "Raise the forcing speed step by step and watch how far the mass swings." | Speed control (steps of 1 rad/s, slider or keys); the hold mark keeps the largest swing so far | "The swing is largest near 20 rad/s: 100 mm, five times what the same force does when it is applied slowly." | The table of heading 5; the peak at 19.8 rad/s, 100.5 mm; a second curve for a heavier damper |
| 2 | Watch the lag | "Choose a slow, a matching and a fast forcing speed, and compare the force arrow with the mass." | What-if choice: 10, 20, 40 rad/s | "At the matching speed the mass is a quarter of a cycle behind the force." (slow: "The mass moves almost in step with the force, 8° behind." fast: "The mass moves almost opposite to the force, 172° behind.") | The phase curve under the response curve; force and displacement traces on one time axis |
| 3 | Start from rest | "Switch the force on at 20 rad/s and watch the swing grow." | Action button Switch on; what-if: remove the damper | "The swing grows for about a second and a half and then stays at 100 mm." (no damper: "With no damper the swing never settles: it grows by 200 mm every second.") | The start has died away by 1.45 s; for this case 95 mm is first reached at 1.56 s; the decay factor after 1, 2 and 3 s |

**8. Visualization policy.** `2d-only`. Activity 1 is plot-first (master U2): the response curve, built point by point, with the rig as the supporting view. Activities 2 and 3 are simulation-first. No Plant visit.

**9. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| V03-W1 | m = 10 kg, k = 4000 N/m, c = 40 N·s/m; force 50 N at 15 rad/s. Find the steady amplitude and the lag | ωn 20.0 rad/s; cc 400 N·s/m; ζ 0.100; r 0.750; X0 12.5 mm; MF 2.16; X = 27.0 mm; φ = 18.9° |
| V03-W2 | The same system. Find the amplitude and lag at ω = ωn, and the forcing frequency and amplitude at the peak | At 20 rad/s: MF 5.00, X = 62.5 mm, φ = 90.0°. Peak at r = 0.990, 19.8 rad/s (3.15 Hz): MF 5.03, X = 62.8 mm, φ = 84.2° |
| V03-P1 | m = 20 kg, k = 18 000 N/m, c = 240 N·s/m; force 90 N at 6 Hz. Find the steady amplitude and the lag | ω 37.7 rad/s; ωn 30.0 rad/s; cc 1200 N·s/m; ζ 0.200; r 1.257; X0 5.00 mm; MF 1.30; X = 6.52 mm; φ = 139.0° (the forcing is above the natural frequency, so the lag is more than 90°) |
| V03-P2 | m = 5 kg, k = 2000 N/m. A force of 10 N at the natural frequency gives a measured swing of 40 mm. Find ζ and c | X0 5.00 mm; MF 8.00; ζ = 1/(2 MF) = 0.0625; cc 200 N·s/m; c = 12.5 N·s/m. Checked forward: these values give 40.0 mm at 90.0° |
| V03-P3 | The system of V03-W1 is at rest when the 50 N force is switched on at 20 rad/s. About how long until the starting motion has died away to within 5 % of the steady 62.5 mm? | Short form ln(20)/(ζ ωn) = 1.50 s; by the model 1.45 s (estimates between the two are accepted in the V03 draft). The swing first reaches 95 % at 1.56 s, which is a different question |

P1 teaches the conversion from Hz and the second quadrant of the lag. P2 is the usual way damping is measured from a resonance test `[Memory]`.

**10. Assessment blueprint.** LO1: X and φ for new values, once below and once above the natural frequency. LO2: for three forcing frequencies, say how the swing compares with the slow push and whether the mass is nearly in step, a quarter cycle behind or nearly opposite; MF and lag at stated frequency ratios. LO3: the forcing frequency and size of the largest swing; decide whether a system with ζ = 0.8 has a peak. LO4: estimate the time for the start to fall to 5 %; the steady swing for two different starts.

**11. Recap.** Take-away (draft): "Forced near its own frequency, a system swings far more than the force would move it slowly, and only the damping limits the swing. Well below that frequency the mass keeps nearly in step with the force; at it, the mass is a quarter of a cycle behind; well above it, the mass moves nearly opposite." Formula sheet: r = ω/ωn, X0 = F0/k, MF, φ, peak at r = √(1 − 2ζ²).

**12. Tests and open items.** Proposed fixtures: the table and list of heading 5 (peak values from the closed form only), the five cases, the starter check V03-F0. Property tests: φ = 90° at r = 1 for every ζ; X is proportional to F0; MF tends to 1 as r tends to 0; the no-damper case at r = 1 returns `singular`. Open: FV-1, FV-2 (sine or cosine force; the name "magnification factor"), FV-4 (the response to a rotating unbalance, whose curve rises with r², is not planned), FV-5 (V03 is tagged E), VM5.

---

### 6.4 V04 Vibration isolation

**1. Identity.** Proposed prerequisite: V03 (starter). Proposed owner of the transmissibility quantities (VM1). **Driving question:** "Do spring mounts always keep a machine's shaking away from the floor?" Application for the Overview `[New]`: a machine with a small out-of-balance force, standing on four mounts on a workshop floor.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the transmissibility and the force passed to the floor for a machine on spring and damper mounts at a given speed |
| LO2 | State that mounts reduce the force only when the running speed is more than 1.41 times the natural frequency, at any damping, and that above that speed more damping passes more force |
| LO3 | Choose a mount stiffness, or a static deflection, that gives a required reduction at a given running speed |
| LO4 | For a moving support, find the absolute motion of the mounted mass and, separately, the stretch of the mount |

**3. Wrong ideas addressed `[Memory]`.** (a) Any spring mount reduces the force on the floor. (b) More damping always helps. (c) Stiffer mounts hold the machine more firmly, so they pass less shaking. (d) If the mounted mass hardly moves, the mount hardly stretches. (e) The force on the floor is the spring force alone.

**4. Science `[Memory]`.** The machine is the V03 system. The floor feels the spring force and the damper force together: FT = √((k X)² + (c ω X)²), so TR = FT/F0 as VQ6. TR = 1 at r = √2 for every ζ; for r > √2, TR < 1 and it rises with ζ. With no damping and r > √2, TR = 1/(r² − 1), so a required TR needs r = √(1 + 1/TR), that is ωn = ω/r, k = m ωn², δst = g/ωn². A rotating out-of-balance of mass mu at radius e gives F0 = mu e ω²; this is an arithmetic step of V04-W1 only, not a V04 model (VD-7, CX-12). With a stated damping ratio ζ and a wanted TR = T, the mounts follow in closed form from u = r²: T² u² − 2B u − (1 − T²) = 0, B = T² + 2ζ²(1 − T²). Holding c fixed instead, as activity 3 does, changes ζ from mount to mount. Moving support y = Y sin ωt: m x″ + c(x′ − y′) + k(x − y) = 0; X/Y = TR; Z/Y = r² · MF (VQ6); the force in the mounts has amplitude m ω² X.

**5. Preset and reference numbers.** Machine m = 100 kg on mounts with total k = 40 000 N/m and c = 400 N·s/m: ωn = 20.0 rad/s (191 rev/min), ζ = 0.10, δst = 24.5 mm. Shaking force 200 N, the same at every speed `[New: a simplification; a real out-of-balance force grows with the square of the speed, as V04-W1 shows]`. Running speed 600 rev/min (62.8 rad/s), so r = 3.14. That r is close to π only because 600 rev/min is 20π rad/s; it has no meaning.

| Quantity | Value |
|---|---|
| At 600 rev/min | TR 0.133; force on the floor 26.6 N; isolation 87 %; the machine itself swings 0.562 mm |
| At 191 rev/min (r = 1), in steady running | TR 5.10; force on the floor about 1020 N; the machine swings 25.0 mm |
| Isolation begins above | 270 rev/min (r = √2) |
| Heavier damper, c = 2000 N·s/m (ζ = 0.5) | 283 N at 191 rev/min (TR 1.41); 70.1 N at 600 rev/min (TR 0.350) |
| Stiff mounts, k = 160 kN/m | ωn 40.0 rad/s (382 rev/min), ζ 0.05, r 1.57: TR 0.686, 137 N, isolation 31 %, δst 6.13 mm |
| Preset mounts, k = 40 kN/m | r 3.14: TR 0.133, 26.6 N, isolation 87 %, δst 24.5 mm |
| Soft mounts, k = 25 kN/m | ωn 15.8 rad/s (151 rev/min), ζ 0.126, r 3.97: TR 0.0956, 19.1 N, isolation 90 %, δst 39.2 mm |

Transmissibility for the plot of the lesson:

| ζ | r = 0.5 | r = 1 | r = √2 | r = 2 | r = 3 | r = 4 |
|---|---|---|---|---|---|---|
| 0 | 1.33 | no value | 1.00 | 0.333 | 0.125 | 0.0667 |
| 0.1 | 1.33 | 5.10 | 1.00 | 0.356 | 0.145 | 0.0853 |
| 0.2 | 1.31 | 2.69 | 1.00 | 0.412 | 0.193 | 0.125 |
| 0.5 | 1.24 | 1.41 | 1.00 | 0.620 | 0.370 | 0.266 |

The speed control of activity 1 steps by 10 rev/min, so 191 rev/min is not one of its steps: at 190 rev/min the floor force is about 1020 N (TR 5.12). The largest TR for ζ = 0.1 is 5.12, at r = 0.990 (189 rev/min).

The crossing TR = 1 was also found by bisection for ζ = 0.05, 0.1, 0.2, 0.5 and 1: r = 1.414213562 in each. To choose mounts with damping neglected: TR of 0.5, 0.2, 0.1, 0.05 needs r = 1.73, 2.45, 3.32, 4.58.

**Moving support (More, and cases W3 and P3).** An instrument of 2 kg on k = 800 N/m, c = 16 N·s/m (ωn 20.0 rad/s, ζ 0.20), on a base that moves 2 mm at 50 rad/s (r = 2.5): X/Y = 0.265, so the instrument moves 0.529 mm; Z/Y = 1.17, so the mount stretches 2.34 mm, more than the base moves. For ζ = 0.2 the relative motion Z/Y is 0.322, 2.50, 1.74, 1.29, 1.06 at r = 0.5, 1, √2, 2, 4: it tends to 1, not to 0.

**6. Overview and Concepts (blocks to write, in order).** Overview: the machine on its mounts, one question. Concepts: C1 two paths to the floor, the spring and the damper; C2 transmissibility, and the curve; C3 the three regions: below resonance (the floor feels a little more than the shaking force), near resonance (much more), above √2 (less); C4 why every curve crosses at √2; C5 the price of damping: it lowers the steady force near resonance (a quick run-up reaches less than the steady value, a slow one need not) and raises it at running speed; C6 choosing mounts, and why soft mounts mean a large static deflection; C7 the other way round: protecting an instrument from a moving floor; C8 the stretch of the mount is a separate question.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Run the machine up | "Raise the machine's speed and watch the force on the floor." | Speed control (steps of 10 rev/min, slider or keys); the hold mark keeps the largest force so far | "At 600 rev/min the floor feels 26.6 N of the machine's 200 N shaking force." (at 190 rev/min: "The mounts make it worse: the floor feels about 1020 N, 5.12 times the shaking force.") | The transmissibility curve with TR = 1 and r = √2 marked; isolation begins above 270 rev/min; the logarithmic view; a moving-floor view with three what-if speeds of the support (LO4) |
| 2 | Add damping | "Fit the heavier damper and compare the two speeds." | What-if choice: light damper, heavy damper | "The heavier damper cuts the force at 191 rev/min from about 1020 N to 283 N, and raises it at 600 rev/min from 26.6 N to 70.1 N." | Both curves on the fixed axes; they cross at r = √2 |
| 3 | Choose the mounts | "Pick the mounts that keep the floor force under 20 N at 600 rev/min." | What-if choice: stiff, medium, soft | "The soft mounts pass 19.1 N, and the weight of the machine squeezes them 39.2 mm." (stiff: "These mounts pass 137 N: the machine runs too close to their own frequency." medium: "These mounts pass 26.6 N, not yet under 20 N.") | The table of heading 5; static deflection against isolation; the short form r = √(1 + 1/TR) |

**8. Visualization policy.** `2d-only`. Plot-first for activity 1 (the transmissibility curve, with the machine on its mounts as the supporting view); simulation-first for 2 and 3. The force arrows on the machine and on the floor are a new kind of arrow for the platform (section 5, CX-11). No Plant visit.

**9. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| V04-W1 | A machine of 200 kg stands on mounts of total stiffness 320 kN/m and total damping 800 N·s/m. It runs at 1500 rev/min with an out-of-balance of 0.02 kg·m. Find the shaking force, the transmissibility and the force on the floor | ω 157.1 rad/s; F0 = mu e ω² = 493 N; ωn 40.0 rad/s; cc 16 000 N·s/m; ζ 0.050; r 3.93; TR 0.0745; FT = 36.7 N; isolation 93 %; the machine swings 0.107 mm |
| V04-W2 | A machine of 80 kg runs at 1500 rev/min. No more than one tenth of its shaking force may reach the floor. Neglecting damping, find the total mount stiffness and the static deflection. Then check with ζ = 0.05 | r = √11 = 3.32; ωn 47.4 rad/s (7.54 Hz); k = 179 kN/m (179 447 N/m); δst 4.37 mm. With ζ = 0.05: TR = 0.105, a little over the target. The exact choice for ζ = 0.05: r = 3.40, ωn 46.2 rad/s, k = 171 kN/m, δst 4.59 mm |
| V04-W3 | An instrument of 2 kg stands on mounts with k = 800 N/m and c = 16 N·s/m. Its bench moves up and down 2 mm at 50 rad/s. Find the motion of the instrument and the stretch of the mounts | ωn 20.0 rad/s; ζ 0.200; r 2.50; X/Y 0.265, X = 0.529 mm; Z/Y 1.17, Z = 2.34 mm; force in the mounts 2.65 N |
| V04-P1 | A machine of 50 kg on mounts with k = 180 kN/m and c = 600 N·s/m runs at 1440 rev/min with a shaking force of 300 N. Find TR and the force on the floor | ω 150.8 rad/s; ωn 60.0 rad/s; cc 6000 N·s/m; ζ 0.100; r 2.51; TR 0.210; FT = 62.9 N; isolation 79 % |
| V04-P2 | The same machine is run at 720 rev/min, with the same 300 N. Do the mounts help? | r 1.26, below √2. TR 1.63; FT = 490 N. The mounts make it worse: the floor feels 1.63 times the shaking force |
| V04-P3 | An instrument of 5 kg on mounts with k = 4500 N/m and c = 60 N·s/m stands on a floor that moves 1.5 mm at 12 Hz. Find the motion of the instrument and the stretch of the mounts | ω 75.4 rad/s; ωn 30.0 rad/s; ζ 0.200; r 2.51; X/Y 0.262, X = 0.393 mm; Z/Y 1.17, Z = 1.75 mm; force in the mounts 11.2 N |

**10. Assessment blueprint.** LO1: TR and FT for new values above √2. LO2: decide, for four running speeds, whether given mounts help; say which of two dampers passes less force above √2 and at r = 1. LO3: the mount stiffness for a required percentage of isolation; the static deflection that goes with it; the isolation given by mounts that sink a stated distance. LO4: X and Z for a new base motion; choose which of the two a designer of clearances needs.

**11. Recap.** Take-away (draft): "Mounts keep a machine's shaking from the floor only when it runs faster than 1.41 times the natural frequency of the machine on its mounts. Softer mounts isolate better and let the machine sink further; damping helps through resonance and costs a little at running speed." Formula sheet: TR; r = √2; TR = 1/(r² − 1) and r = √(1 + 1/TR) with damping neglected; δst = g/ωn²; Z/Y.

**12. Tests and open items.** Proposed fixtures: the tables of heading 5, the six cases, the starter check V04-F0. Property tests: TR = 1 at r = √2 for every ζ; for r > √2, TR rises with ζ; for r < √2 it falls with ζ; X/Y equals TR. Open: FV-1, FV-2 (the name and symbol of transmissibility), FV-4 (a frequency band; the unbalance response curve), FV-5 (V04 is tagged E), FV-12 (the wording of the isolation percentage), CX-11.

---

### 6.5 V05 Two-DOF vibration

**1. Identity.** Proposed prerequisites: V01, V02, V03 (starter). Proposed owner of the two-mass model and the absorber (VM1). **Driving question:** "Two masses joined by a spring: how many ways can they swing, and can one small mass hold a large one still while it runs?" Application for the Overview `[New]`: a machine that must run at a speed where it shakes badly, quietened by a small mass on a spring fixed to it.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Write the two equations of motion of two masses joined by springs, and find the two natural frequencies from the frequency equation |
| LO2 | Find the shape that goes with each frequency, say which is in step and which opposite, and locate the node |
| LO3 | Write a free motion as the sum of the two modes, and explain the passing of the swing from one mass to the other |
| LO4 | Explain how a tuned absorber holds a machine still in steady running at one speed, find its spring and mass, and name the two new resonances it brings |

**3. Wrong ideas addressed `[Memory]`.** (a) Each mass has its own natural frequency, √(k1/m1) and √(k2/m2). (b) The system always swings in one of its modes. (c) A mode's shape gives the actual sizes of the swings. (d) An absorber soaks up the vibration. (e) An absorber works at every speed.

**4. Science `[Memory]`.** Chain wall, k1, m1, k2, m2: m1 x1″ + (k1 + k2) x1 − k2 x2 = F1(t), m2 x2″ − k2 x1 + k2 x2 = 0. With stiffnesses k11, k12, k22 in general, the frequency equation is m1 m2 ω⁴ − (m1 k22 + m2 k11) ω² + (k11 k22 − k12²) = 0, and the shape is X2/X1 = −(k11 − m1 ω²)/k12. The two shapes satisfy m1 + m2 (X2/X1)₁ (X2/X1)₂ = 0. A free motion from rest is the sum of the two modes, each with the share fixed by the start. Force F1 sin ωt on mass 1: X1 = F1 (k22 − m2 ω²)/Δ, X2 = −k12 F1/Δ, Δ = (k11 − m1 ω²)(k22 − m2 ω²) − k12². With k22 = k2 and k2/m2 = ω²: X1 = 0 and X2 = −F1/k2: the absorber's spring pushes back on the machine with a force equal and opposite to the applied force. This is the steady motion; nothing is dissipated, so a start from rest never dies away. At the machine's own resonance X2 = −F1/(m2 ω²) and the spring force on the machine is −F1 at every absorber spring. Tuned to the machine's own frequency, with μ = m2/m1, the two new natural frequencies are at r² = 1 + μ/2 ∓ √(μ + μ²/4). Two rotors J1, J2 on a free shaft of stiffness kt: one frequency is zero (both turn together), the other is ω = √(kt (J1 + J2)/(J1 J2)), with the node at J2/(J1 + J2) of the length from rotor 1. Boundaries: VM3.

**5. Preset and reference numbers.**

**Preset A, activities 1 and 2.** Wall, spring k, mass m, coupling spring kc, mass m, spring k, wall: m = 2 kg each, k = 800 N/m each, kc = 500 N/m.

| Quantity | Value |
|---|---|
| Mode 1 (in step, X2/X1 = +1) | ω² = 400, 20.0 rad/s, 3.18 Hz, period 0.314 s; the coupling spring does not stretch |
| Mode 2 (opposite, X2/X1 = −1) | ω² = 900, 30.0 rad/s, 4.77 Hz, period 0.209 s; the middle of the coupling spring stays still |
| Neither is a single-mass guess | √(k/m) happens to equal mode 1 here; √((k + kc)/m) = 25.5 rad/s is not a natural frequency of the pair |
| Mass 1 pulled 10 mm, mass 2 held at rest position, both released | x1 = 10 cos 5t cos 25t, x2 = 10 sin 5t sin 25t (mm). At 0.10 s: −7.03 and +2.87 mm. At 0.314 s: 0 and +10.0 mm. Back at mass 1 at 0.628 s |
| Weak coupling spring, kc = 41 N/m | Modes at 20.0 and 21.0 rad/s; the swing passes to mass 2 in 3.14 s |
| No coupling spring | Both frequencies 20.0 rad/s; the shape is not fixed (VM3) |

The two periods were also timed from a fixed-step run started in each shape: they agree with 2π/ω to 4 x 10⁻¹², and the shape ratio holds to 1 x 10⁻¹⁴ over five periods.

**Preset B, activity 3.** Machine m1 = 20 kg on k1 = 8000 N/m (ωn = 20.0 rad/s), force 40 N at 20 rad/s, its own resonance; X0 = 5.00 mm. Absorber mass m2 = 4 kg.

| Absorber spring k2 (N/m) | Machine swings X1 (mm) | Absorber swings X2 (mm) |
|---|---|---|
| No absorber | No steady value: the swing keeps growing | |
| 1200 | 8.33 | 25.0 |
| 1400 | 3.57 | 25.0 |
| **1600 (tuned)** | **0** | **25.0** (opposite to the force) |
| 1800 | 2.78 | 25.0 |
| 2000 | 5.00 | 25.0 |

With the tuned absorber the pair has natural frequencies 16.0 and 25.0 rad/s (153 and 238 rev/min). If the speed drifts to 21 rad/s the machine swings 2.44 mm, against 48.8 mm without the absorber; at 19 rad/s, 2.85 mm against 51.3 mm. A fixed-step run of ten periods started on the tuned solution moves the machine by less than 10⁻¹⁰ mm. Started from rest instead, the tuned machine swings up to 11.2 mm in the first ten forcing periods. The absorber swings 25.0 mm at every spring setting; what the setting changes is how much the machine swings.

**6. Overview and Concepts (blocks to write, in order).** Overview: the machine and its small mass, one question. Concepts: C1 two masses, two coordinates, two equations; C2 swinging in step and swinging opposite, and which spring works in each; C3 the frequency equation; C4 the shape and the node; C5 any free motion is a mix of the two; C6 the hand-over of the swing between two equal masses on equal springs (only then can it pass wholly across), slow when the coupling is weak; C7 forcing two masses: two resonances and, between them, a speed where the steady swing of the first mass is zero; C8 the tuned absorber, what it does in steady running and what it costs.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | Find the two ways it swings | "Start the two masses together, then start them opposite." | What-if choice: Together, Opposite; Play | "Together they swing 3.18 times a second; opposite, with the middle spring working, 4.77 times a second." | The frequency equation; the shapes (1, 1) and (1, −1); the node at the middle of the coupling spring |
| 2 | Pull one mass only | "Pull the left mass, hold the right one, and let both go." | The left mass (drag or buttons); what-if: weak middle spring | "The swing passes to the other mass and back: after 0.314 s the first is still and the second swings the full 10 mm." (weak spring: "With a weak middle spring the hand-over takes ten times as long, 3.14 s.") | The motion as the sum of the two modes; both traces on one time axis |
| 3 | Tune the absorber | "Change the small spring until the machine stands still." | Stiffness control for the small spring (steps of 100 N/m, slider or keys) | "With the 1600 N/m spring the machine's steady swing is zero; the small mass swings 25.0 mm, as it does at every setting." (at 1400: "The machine still swings 3.57 mm.") | The table of heading 5; the two new resonances at 153 and 238 rev/min; what happens at 19 and 21 rad/s; this is the steady motion, and from a start at rest the machine still moves |

**8. Visualization policy.** `2d-only`. Simulation-first for activities 1 and 2 (two masses on one line, two traces on one time axis); activity 3 shows the machine and its absorber with one curve of X1 against the small spring's stiffness. No Plant visit.

**9. Solved problems (new numbers).**

| ID | Given | Answers |
|---|---|---|
| V05-W1 | Chain wall, k1, m1, k2, m2, with m1 = 3 kg, m2 = 1.5 kg, k1 = 2400 N/m, k2 = 1200 N/m. Find the two natural frequencies, the two shapes and the node of the second mode | Frequency equation 4.5 ω⁴ − 9000 ω² + 2 880 000 = 0: ω² = 400 and 1600. Mode 1: 20.0 rad/s (3.18 Hz), X2/X1 = +2.00. Mode 2: 40.0 rad/s (6.37 Hz), X2/X1 = −1.00, node at the middle of spring k2 |
| V05-W2 | A machine of 150 kg on mounts of 540 kN/m has to run at 60 rad/s (573 rev/min), which is its own resonance. The shaking force is 180 N. Design an absorber whose mass may swing 4 mm, and find the two new natural frequencies | k2 = F0/X2 = 45 000 N/m; m2 = k2/ω² = 12.5 kg; mass ratio 1/12; new natural frequencies 52.0 and 69.3 rad/s (496 and 662 rev/min), ratios 0.866 and 1.155 |
| V05-W3 | In the chain of V05-W1, m1 is pulled 6 mm while m2 is held at its rest position, and both are released. Write the motion and find both displacements at 0.05 s | x1 = 2 cos 20t + 4 cos 40t, x2 = 4 cos 20t − 4 cos 40t (mm). At 0.05 s: x1 = −0.584 mm, x2 = +3.83 mm. At 0.10 s: −3.45 and +0.950 mm |
| V05-P1 | Chain wall, k1, m1, k2, m2, with m1 = 5 kg, m2 = 2 kg, k1 = 4000 N/m, k2 = 1500 N/m. Find the frequencies, shapes and node; then, with m2 pulled 10 mm, m1 held at rest position and both released, find both displacements at 0.05 s | ω² = 419.4 and 1430.6. Mode 1: 20.5 rad/s (3.26 Hz), X2/X1 = +2.27. Mode 2: 37.8 rad/s (6.02 Hz), X2/X1 = −1.10, node at 0.476 of spring k2 from m1. Shares at m1: +2.97 and −2.97 mm. At 0.05 s: x1 = +2.48 mm, x2 = +2.47 mm. At 0.10 s: +1.02 and −5.71 mm |
| V05-P2 | Two rotors, J1 = 0.4 and J2 = 0.6 kg·m², are joined by a shaft of torsional stiffness 2160 N·m/rad, free to turn in its bearings. Find the natural frequency of torsional vibration and the position of the node | One frequency is zero: both rotors turning together. The other: ω² = 9000, 94.9 rad/s, 15.1 Hz (906 rev/min); the rotors turn opposite ways in the ratio θ2/θ1 = −0.667; node at 0.600 of the shaft length from rotor 1 |
| V05-P3 | A machine of 60 kg on mounts of 96 kN/m is shaken by 120 N at 40 rad/s. An absorber mass of 6 kg is fitted. Find its spring, its swing, the two new natural frequencies, and the machine's swing if the speed rises to 42 rad/s, the force and the absorber unchanged | k2 = 9600 N/m; X2 = 12.5 mm; new natural frequencies 34.2 and 46.8 rad/s (326 and 447 rev/min). At 42 rad/s the machine swings 1.28 mm, against 12.2 mm without the absorber |

**10. Assessment blueprint.** LO1: the two frequencies of a new chain; choose the correct pair of equations of motion from four. LO2: the shape of each mode and the position of the node as a fraction of the spring (a drawn mark would need a scoring rule); for two rotors on a shaft, the frequency and the node. LO3: the shares of the two modes for a given start; say what start gives a pure mode. LO4: the absorber spring and mass for a stated swing and speed; say what happens to the machine at each of three speeds (tuned, slightly off, at a new resonance).

**11. Recap.** Take-away (draft): "Two masses joined by springs have two natural frequencies, each with its own shape. A small mass tuned to the running speed can hold a machine still in steady running at that one speed, and it brings a new resonance on each side." Formula sheet: the frequency equation; X2/X1; the tuned condition k2/m2 = ω²; X2 = F0/k2.

**12. Tests and open items.** Proposed fixtures: the tables of heading 5, the six cases, the starter check V05-F0. Property tests: the two shapes satisfy m1 + m2 (X2/X1)₁ (X2/X1)₂ = 0; a start in a pure shape keeps that shape; the forced amplitudes by the direct solution and by the sum over modes agree; at the tuned speed X1 = 0. Open: FV-1, FV-2, FV-4 (multi-rotor and geared torsional systems are not planned), FV-5 (V05 is tagged E), FV-14 (the absorber at this level), VD-6 (no damped two-mass model).

## 7. Part level

**7.1 No chapter page, map or station is proposed by this part.** Those belong to the family's chapter SSOT and are decided once for D and V together (VD-1, VD-3, CX-10).

**7.2 Order inside the part.** V01, V02, V03 in that order; V04 after V03; V05 after V03. V04 and V05 do not depend on each other, so either may be authored first.

**7.3 Links out of this part, named and not designed.** The out-of-balance force F0 = mu e ω² that V04 uses is owned by D07 (V04 2.6, citing the D07 draft). The link is for learning only: no model edge is proposed here (CX-12).

**7.4 Counts.** Five topics; 20 objectives, four per topic, which is the upper limit of master L1; 15 Experiment activities, three per topic; 27 solved and practice cases (12 worked, 15 practice; the topic drafts carry 40), five starter checks. No assessment item is written.

## 8. Build sequence (documents only)

No effort estimates in time are given; none can be supported. Nothing after VB-9 is authorised by the owner's choice of "Documents only"; rows VB-10 and VB-11 are listed so that the whole path is visible.

| # | Item | Waits on | Verification |
|---|---|---|---|
| VB-0 | This plan and the reference run | - | Done in this branch: the script was run, and the numbers in this plan were cross-checked against its output (appendix B) |
| VB-1 | Owner decisions VD-1 to VD-12 | Owner review of this plan | Recorded in a next draft of this plan |
| VB-2 | Consolidation with the D01 to D06 part: one plan for the family, with the conventions of 11.3 agreed | VB-1; the other part | Line-by-line comparison of the two rule sections |
| VB-3 | Source intake (T0) for V01 to V05 | **BLOCKED**: the owner must supply the cleared lecture notes | Source locator, rights and answer disposition per master L4; nothing can be recorded until the notes are available |
| VB-4 | Chapter SSOT for the family, from section 4 here and the other part's rules | VB-1, VB-2 | Document review; stays a draft until the owner approves it |
| VB-5 to VB-9 | Topic SSOT of V01, V02, V03, V04, V05 rewritten to `topics/TOPIC_TEMPLATE.md` (slice a), each on its own `content/v0x` branch (`docs/PARALLEL_AUTHORING.md`), with fixtures from the topic's own reference script, two unseen assessment items per objective from new parameter sets, and a record of the executed starter check | VB-1; VB-3 for any statement about the notes; FV-1, FV-2 for learner numbers and notation | Every expected value traced to a line of the reference output; reviewer reads the derivation |
| VB-10 | Phase B drafts (`draft/content.md`) | Explicit scope acceptance of each topic SSOT (`docs/PARALLEL_AUTHORING.md`) | Not authorised here |
| VB-11 | Any implementation (model, Experiment, sections) | Master Q3 and Q4: V01 to V03 follow D09 in the queue, V04 and V05 are last; each needs its predecessor's gate and an owner go-ahead | Not authorised here |

**State on 24 December 2026.** VB-5 to VB-10 exist as drafts on local branches (revision 0.3, V05 revision 0.4, lesson manuscripts and fixtures), written on the owner's instruction of that date. That instruction is not a scope review, source check or approval; T0 and every gate stay BLOCKED. VB-1 to VB-4 are still open.

**What can start without faculty.** VB-1, VB-2 and VB-4 contain no learner science beyond the conventions. Slice a (VB-5 to VB-9) can be drafted now as candidate material, as the protocol allows when T0 is blocked, and stays "draft" until the faculty items close.

## 9. Quality bar

**For the documents of this stage** (what VB-0 to VB-9 must meet):

| # | Check | How it is shown |
|---|---|---|
| QD1 | Every learner-facing number is in the reference output | Cross-check record (appendix B) |
| QD2 | Every number was found by two routes, or says why only one exists | The last block of the reference output |
| QD3 | Every teaching statement carries `[Memory]` or `[New]`; no source, edition or page is cited | Reading of the document |
| QD4 | Every case has complete givens, units, a sign convention and answers | Tables of heading 9 |
| QD5 | Every objective has an activity or a More view of one (V04 LO4), a solved case and an assessment line | Headings 2, 7, 9, 10 of each topic |
| QD6 | No gate is claimed as passed | Section 0 and section 8 |

**For a V topic, later** (proposed; it mirrors the Chapter 2 bar, and nothing here is executed):

| # | Check | How it would be shown |
|---|---|---|
| Q1 | All six sections are written | e2e visits each section |
| Q2 | Entry state meets X1 with the one exception of VN5 | Automated count test |
| Q3 | Every sentence is true for every case it can appear in | Unit test enumerates cases and compares each number with the model |
| Q4 | Every model output matches the independent fixtures | 10⁻⁹ relative (VM4) |
| Q5 | Plots are faithful: fixed scale across what-ifs, gaps at undefined points, exact values in the table | Unit and e2e |
| Q6 | Every drag has a button or keyboard route; targets at least 44 px; axe clean in both themes | Accessibility sweep |
| Q7 | Units are never bare: every frequency carries Hz, rad/s or rev/min | String test over the topic's sentences |
| Q8 | No claim about stress, life, noise or safety (VE3) | String test |
| Q9 | Five students, alone, think aloud through the Experiment; each answers the topic's question before and after | **Not something a build can show.** Decision VD-11 |

## 10. Risks

| Risk | Guard |
|---|---|
| The topics become a formula sheet with an animation beside it | Principles 1 and 3; the trace is drawn by the motion; ratios before symbols |
| Hz and rad/s are mixed, in the lesson or by the learner | VS2; quality row Q7; wrong idea (e) of V01 |
| Phase is read as a lead in one place and a lag in another | VQ4: lag only, one definition; FV-2 |
| A curve rescales and "five times larger" is no longer seen | VP1 to VP3: fixed, printed scales; marks for values that leave the plot |
| "No value" at undamped resonance is drawn as a very large number | VP5, VM3 |
| The run-up through resonance is taken for a prediction of a real machine | VE2: the steady value at each speed, labelled idealised |
| Short forms are taught as exact | VE1, VE2: every short form carries its error |
| The absorber is taught as something that soaks up energy | V05 wrong idea (d); the Science heading says nothing is dissipated |
| The motion is too fast to see, or the slowed motion is taken for the real rate | VP7: a named slow-motion factor; every number in model seconds |
| Notation differs from the notes and from the dynamics part | FV-2; consolidation items CX-2 to CX-6 |
| Two parts of one chapter are written with two sets of rules | Section 11.3; VB-2 before any chapter SSOT |
| Scope grows to every vibration subject of a full course | FV-4 lists what is **not** planned; nothing is added without faculty |
| V topics start before their place in the queue | Section 8; nothing here authorises a start |

## 11. Decisions and open items

### 11.1 Owner decisions, with a recommendation each

None is decided. The topic drafts proceed on the recommendations, on the owner's direction of 22 December 2026 as each draft records it, to be ratified; none departs from one.

| ID | Decision | Recommendation | Topic drafts (revision 0.3; V05 0.4) |
|---|---|---|---|
| VD-1 | Is Dynamics and vibrations one chapter with a dynamics part and a vibration part? What are its number, name and directory? (`chapters/CH06-dynamics/` is another session's proposal.) | One chapter, because master P2 allows one chapter SSOT per family and the catalogue has D and V as one family. The number and the directory name are the owner's to choose; this file moves with them | All five adopt it |
| VD-2 | Adopt the Chapter 1 and 2 structure for the V topics (one mode, an optional unmarked guess, the clutter budget X1), with the one exception of VN5: a single live trace or curve on the stage? | Yes. It keeps the site consistent, and a vibration lesson cannot work without one trace. It takes effect only through the chapter SSOT | All five adopt it. V04 puts the moving floor in a More view, not a fourth activity; V01 counts its three pull buttons as one selector |
| VD-3 | A Plant visit for the V topics? | Not now. The tab stays absent (VN4). Decide after the first V Experiments have been reviewed; a station would be new design work and is not started here | All five adopt it |
| VD-4 | Adopt convention `V-x-eq-v1` as the draft: displacement from static equilibrium; right or up positive; force F0 sin ωt; phase as a lag (VC1 to VC7, VQ4)? | Yes, as a draft, pending FV-2 and FV-3 | All five adopt it; V04 takes upward as positive for its vertical machine; V05 extends it to two masses as `V-x2-eq-v1` |
| VD-5 | Units on screen: rad/s in formulas, Hz beside every headline frequency, rev/min for machine speeds (VS2)? | Yes | All five adopt it |
| VD-6 | Limit V05 to two masses with no damping and the undamped absorber? | Yes. The starter's damped matrix equation stays out of the learner scope until faculty ask for it (FV-14) | V05 adopts it |
| VD-7 | Keep the response to a rotating unbalance, whirling of shafts, multi-rotor and geared torsional systems, dry friction and vibration instruments out of this plan until faculty say which are in the course? | Yes (FV-4). None is designed here | All five adopt it; V04 uses the out-of-balance force only as arithmetic in one case |
| VD-8 | Draw the default rig of V01 to V03 horizontally, and the machine of V04 vertically (VC3)? | Yes: gravity then enters once, in V01 Concepts, where it is explained | V01 to V03 and, by extension, V05 horizontal; V04 vertical |
| VD-9 | Leave the master queue as it is (V01 to V03 after D09; V04 and V05 last)? | Yes for now. Document work is covered by the standing direction of 4 December; any implementation start needs its own decision | All five adopt it |
| VD-10 | One rig through the part (2.5 kg, 1000 N/m, 20 rad/s) and the presets of section 6, as drafts? | Yes, pending FV-1. Every value is new and can be replaced by rerunning the reference script | All five use these presets |
| VD-11 | A five-student test per topic as part of "done" (row Q9), with at least two students who find the subject hard, as Chapter 2 decided (KD-5)? | Yes | All five assume it |
| VD-12 | Supply the cleared lecture notes so that source intake (T0) for V01 to V05 can begin? | This is the one blocker that only the owner can remove | No draft can take it; still the blocker |

### 11.2 Faculty items

| ID | Item | Blocks |
|---|---|---|
| FV-1 | Approve or replace the preset values of section 6 and the choice of round values | All learner numbers |
| FV-2 | Notation: ωn, fn, Tn or τ for the period, ζ or ξ, r or β for the frequency ratio, δ, φ, "magnification factor" or another name and symbol, TR or another symbol, X0, cc; force as sine or cosine; phase as lag | Concepts and Solved problems of all five topics |
| FV-3 | Positive direction for a hanging mass (upward here; downward in many books), and the letter for base motion | V01, V04 |
| FV-4 | Scope against the syllabus. **Not planned here:** springs in series and parallel and other equivalent stiffness; the energy method; pendulums; transverse vibration of beams and shafts; whirling and critical speed; the response to rotating or reciprocating unbalance; dry friction damping; vibration measuring instruments; three or more rotors and geared torsional systems; a frequency band in V04. Say which belong to the course and to which topic | Scope of every topic SSOT |
| FV-5 | Are V03, V04 and V05 (tagged E, extension) in the syllabus? | V03, V04, V05 |
| FV-6 | Compare the solved and practice cases (27 here, 40 in the topic drafts) with the notes' problems; say which notes problems must appear, subject to rights | Solved problems |
| FV-7 | Every `[Memory]` statement, every formula of the Science headings, and every draft sentence in section 6 | Release of any V topic |
| FV-8 | When a short form (δ ≈ 2πζ, peak at r = 1, TR = 1/(r² − 1)) is accepted in an answer, and the marking tolerances for calculated answers | Assessment |
| FV-9 | The applications named in the five Overviews (machine on mounts, spring scale, machine with one bad speed, machine on a workshop floor, machine with an absorber) | Overviews |
| FV-10 | G = 80 GPa for steel in V01-P2 (a recalled typical value) | V01-P2 |
| FV-11 | Standard gravity 9.80665 m/s² or 9.81 m/s² in solved answers (V01-W2 gives 40.43 or 40.44 rad/s) | V01, V04 answers |
| FV-12 | The wording of isolation as a percentage ("isolation of 87 %") | V04 |
| FV-13 | The names of the three regimes ("under-damped", "critically damped", "over-damped") and any other term the course uses | V02 |
| FV-14 | Whether the absorber is taught at this level, and whether a damped absorber or a damped two-mass system is wanted | V05 scope |

### 11.3 Conventions to agree with the D01 to D06 part at consolidation

These are open. The table states what this part uses. Draft 1.0 was written without sight of the other parts; the conflicts seen since are listed under the table and are not resolved here.

| ID | Item | What this part uses |
|---|---|---|
| CX-1 | Chapter number, name, directory and file names; one consolidated plan | Directory `chapters/CH06-dynamics/` as proposed elsewhere; this file's name avoids `MASTER_PLAN.md` |
| CX-2 | Sign convention for rotation and for the zero of a crank or shaft angle | Counter-clockwise positive, twist from the untwisted position (VC5) |
| CX-3 | Symbols that both parts are likely to need: ω (here: forcing frequency and natural frequency), T (here never alone: Tn, Td, TR), the letter for mass moment of inertia (here J), m (here the vibrating mass), k (here stiffness), δ (here the logarithmic decrement; δst for static deflection), E (here energy) | Section 4.3 |
| CX-4 | The symbol for rev/min and the conversion sentence ω = 2πN/60 | N, used in More only |
| CX-5 | The value of gravity | 9.80665 m/s² (FV-11) |
| CX-6 | Rounding of displayed numbers | Three significant figures (VS4) |
| CX-7 | One shared plot part, its fixed-scale rule and its rule for undefined points; whether the angle axis of the dynamics plots and the time and frequency axes here are one component | VP1 to VP8; section 5 |
| CX-8 | The wording of the labels exact, short form (approximate) and idealised | VE1 |
| CX-9 | Rule, decision and item prefixes must not collide | Rules VN, VC, VS, VQ, VP, VE, VM; decisions VD; faculty FV; findings GV; build items VB; document checks QD; consolidation CX |
| CX-10 | The experiential structure and the Plant visit decision are made once for the family, because there is one chapter SSOT | VN1, VN4, VN5; VD-2, VD-3 |
| CX-11 | Force arrows: kind, colour, head and scale | V03 and V04 draw an applied force and a force on the floor; no design is fixed here |
| CX-12 | Links between D and V topics | No model edge. V04 cites D07 for the out-of-balance force (7.3). D07 to D12 are planned in neither this part nor the D01 to D06 part |
| CX-13 | The reference scripts: naming, and one way of stating agreement between routes | `reference/ch06_vibrations_reference.py`; relative disagreement per quantity |
| CX-14 | The order of the family in the master queue | Unchanged (VD-9) |

**Conflicts seen on 24 December 2026, all left open.**

- **g** (CX-5): this part, and the other two chapter parts, use 9.80665 m/s²; the D11 starter and the friction plan use 9.81 m/s².
- **Inertia symbol** (CX-3): J here; I in the D01 to D06 and D07 to D12 parts.
- **Modes of the Experiment** (CX-10): this part proposes one mode with an optional, unmarked guess; the D01 to D06 part marks inputs Guided or Explore and asks for a prediction before the first reveal (its DR7).

## 12. Honest limits

- No lecture notes and no textbook were read for this plan. Every statement about usual teaching, and every formula, is `[Memory]`. Source intake (T0) is BLOCKED for all five topics.
- The numbers are correct for the stated ideal linear models, to the agreement stated in appendix B. They are not measurements of any machine, mount, shaft or absorber.
- The two routes check the arithmetic and the formulas against the equation of motion. They do not check that the equation of motion is the right model for a lesson, that the notation is the course's, or that the cases are the right ones to teach.
- The 27 solved and practice cases here (40 in the topic drafts) are new. They are not taken from any book and have not been compared with the notes.
- Assessment items are specified by type and count, not written.
- Nothing was built or rendered, so no claim is made about legibility of a trace on a phone, frame rate, code size, the slow-motion factor, or whether students learn more this way.
- No `npm` command, build, unit test or browser test was run for this plan; the machine's memory did not allow it and the task did not need it. The only thing executed is the reference script.
- The design positions of section 3 and the rules of section 4 are untested with students.
- The five starters were read and their hand-checks executed for draft 1.0; this plan edits no topic file.
- Draft 1.0 was written without sight of the D01 to D06 part; draft 1.1 searched the other two parts for the conflicts of 11.3 only. Agreement between them is not established.
- Draft 1.1 checked the findings against this plan. Draft 1.2 compared this plan with the repaired topic drafts. Neither is a review of the topic drafts' own content, fixtures or manuscripts.

## Appendix A. Files read

Read in full: `AGENTS.md`; `SSOT.md` (revision 0.11); `docs/PARALLEL_AUTHORING.md`; `docs/REPOSITORY_MAP.md`; `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; the five V starters (`topics/V01-*` to `topics/V05-*`, `SSOT.md`) and each one's `draft/PROMPT.md`.

Read in part: `docs/STATUS.md` (from the top through the entry "Deferred final experiential-learning phase": the 22 December and 20 December entries, the verified baseline, "Open requirements", "Open proposals", "Next permissible work" and the F01 to F04 and parallel-authoring entries; the dated history after that was not read); `chapters/CH02-kinematics/MASTER_PLAN.md` (sections 0 to 5, topic 6.1 in full, sections 7 to 12 and the appendices; topics 6.2 to 6.7 and section 13 were not read); `chapters/CH02-kinematics/SSOT.md` (the headings and section 0); `chapters/CH02-kinematics/reference/ch02_reference.py` (the first 90 lines and the list of functions), `ch02_reference_output.txt` (the first and last lines) and `shaper_fixtures.py` (the first lines); `chapters/CH01-mechanisms-machines/SSOT.md` (sections 0 to 5, for X1 to X10, V1 to V8 and PV1 to PV15); `src/shared/catalogue.ts` (the first 25 lines); `.gitignore`; the file listings of `src/shared/`, `chapters/` and the five V topic folders.

For draft 1.1: sections 5.5 and 7 of the five topic specifications at revision 0.3; the open-item tables of the other two chapter parts, found by search; the V01 to V04 topic reference scripts were run, not reviewed; the session's shared notes folder.

For draft 1.2: the teaching sections (3) and the model state tables of the five repaired specifications, the changes to them since draft 1.1, and parts of the lesson manuscripts found by search.

Not read: any file outside this repository apart from those notes; the application's models, views and tests; the other chapter plans being written on 22 December.

## Appendix B. Reproducing the numbers

```
cd chapters/CH06-dynamics/reference
py -3.11 -B ch06_vibrations_reference.py > ch06_vibrations_reference_output.txt
```

On a machine where Python is `python3`, use `python3 -B` in place of `py -3.11 -B`. Python standard library only; the script writes plain ASCII with the same line ends on every platform. `[Run]` on 22 December 2026 with Python 3.11.9 on Windows 11: about two seconds, and two successive runs gave identical output.

**The routes.** A: the closed form for the stated linear model. B: a second algebraic route (phasor algebra for the forced response; one Jacobi rotation of the mass-normalised stiffness matrix, the second equation of motion, and the sum over modes for two masses). C: classical fourth-order Runge-Kutta integration of the equation of motion at a fixed step (0.1 ms for the free and starting motions; 1/800 of a forcing period for the steady state), with periods read from timed zero crossings and steady amplitudes from a one-period Fourier sum after the starting motion has decayed below 10⁻¹⁰.

**Added for draft 1.1.** The block "PLAN CORRECTIONS" at the end of the output (from line 375) holds the values behind the corrected statements. The 374 lines above it are unchanged from draft 1.0, because the topic specifications cite them by line number. Draft 1.2 added a short block after it, moving no line. The table below covers those 374 lines; the added block prints its two routes side by side.

**Largest disagreement between routes, per quantity** `[Run]`, relative to the natural scale of each quantity, as printed in the last block of the output.

| Quantity | Routes | Largest disagreement |
|---|---|---|
| V01 natural frequency: √(k/m) against √(g/δst) | A, A | 0 |
| V01 displacement | A, C | 5.4 x 10⁻¹³ |
| V01 velocity | A, C | 4.2 x 10⁻¹² |
| V01 total energy kept by the time run | C | 6.4 x 10⁻¹⁵ |
| V01 period: 2π/ωn against timed zero crossings | A, C | 8.1 x 10⁻¹³ |
| V01 amplitude against the first peak of the time run | A, C | 1.2 x 10⁻¹³ |
| V01 time of the first peak | A, C | 5.8 x 10⁻¹¹ |
| V02 peak heights: x0 e^(−nδ) against the time run | A, C | 4.2 x 10⁻¹³ |
| V02 peak heights: x0 e^(−nδ) against the closed-form response | A, A | 8.7 x 10⁻¹⁷ |
| V02 damped period against timed peaks | A, C | 1.6 x 10⁻¹¹ |
| V02 logarithmic decrement against the value measured on the time run | A, C | 5.2 x 10⁻¹³ |
| V02 time to stay within a band | A, C | 1.9 x 10⁻⁹ |
| V02 displacement, all three regimes | A, C | 4.3 x 10⁻¹³ |
| V02 back-check of the measured cases: peak ratio over 4 cycles; damped period; peak ratio over 3 cycles | C against the givens | 1.8 x 10⁻¹²; 3.2 x 10⁻¹³; 6.4 x 10⁻¹⁴ |
| V03 steady amplitude: formula against phasor algebra | A, B | 2.7 x 10⁻¹⁶ |
| V03 phase lag: formula against phasor algebra | A, B | 1.4 x 10⁻¹⁶ |
| V04 force on the support: formula against phasor algebra | A, B | 4.2 x 10⁻¹⁶ |
| V03 steady amplitude: formula against the time run | A, C | 2.4 x 10⁻¹⁰ |
| V03 phase lag: formula against the time run | A, C | 1.4 x 10⁻¹⁰ |
| V04 force on the support: formula against the time run | A, C | 2.3 x 10⁻¹⁰ |
| V03 position of the peak: formula against a golden-section search | A, search | 4.0 x 10⁻⁷ (see below) |
| V03 height of the peak: formula against the search | A, search | 2.2 x 10⁻¹⁶ |
| V03 whole response from rest | A, C | 7.7 x 10⁻¹³ |
| V03 time to reach 95 % of the steady swing | A, C | 8.8 x 10⁻¹² |
| V03 no damper at resonance, from rest | A, C | 2.1 x 10⁻¹² |
| V03 no damper, beating, from rest | A, C | 5.0 x 10⁻¹² |
| V04 crossover where TR = 1: √2 against bisection | A, search | 1.6 x 10⁻¹⁶ |
| V04 absolute motion X/Y: formula against phasor algebra | A, B | 2.1 x 10⁻¹⁶ |
| V04 relative motion Z/Y: formula against phasor algebra | A, B | 1.9 x 10⁻¹⁶ |
| V04 absolute motion X/Y: formula against the time run | A, C | 5.1 x 10⁻¹¹ |
| V04 relative motion Z/Y: formula against the time run | A, C | 1.2 x 10⁻¹¹ |
| V05 natural frequency squared: frequency equation against the Jacobi rotation | A, B | 2.5 x 10⁻¹⁶ |
| V05 shape X2/X1: first equation against the Jacobi rotation | A, B | 2.2 x 10⁻¹⁶ |
| V05 shape X2/X1: first equation against second equation | A, A | 3.9 x 10⁻¹⁶ |
| V05 natural period: frequency equation against timed zero crossings | A, C | 9.3 x 10⁻¹⁰ |
| V05 shape kept over five periods of the time run | A, C | 1.4 x 10⁻¹⁴ |
| V05 free response: sum of the two modes against the time run | A, C | 7.9 x 10⁻¹² |
| V05 free response: sum of the two modes against the product (beat) form | A, A | 8.7 x 10⁻¹⁷ |
| V05 two-rotor frequency: closed form against the frequency equation | A, A | 0 |
| V05 forced amplitudes: direct solution against the sum over the modes | A, B | 2.8 x 10⁻¹⁶ |
| V05 absorber: the two new natural frequencies, closed form (tuned to the machine's own frequency) against the frequency equation | A, A | 1.5 x 10⁻¹⁶ |
| V05 absorber: machine stays still in a ten-period time run | A, C | 3.5 x 10⁻¹² |
| V05 absorber: absorber swing in the time run against the direct solution | A, C | 4.2 x 10⁻¹² |

Summary: 14 quantities compare two algebraic routes and agree to 4.2 x 10⁻¹⁶. 31 quantities compare an algebraic route with a time run, a timed crossing or a search. Of those, 30 agree to 1.9 x 10⁻⁹ or better. The remaining one, the position of the response peak found by a search, agrees to 4.0 x 10⁻⁷: the top of a smooth peak is flat, so a search can fix its position only to about the square root of the rounding error, while the height of the same peak agrees to 2.2 x 10⁻¹⁶. That figure is the expected limit of the search, not a disagreement between formulas.

**Starter hand-checks** `[Run]`, block "STARTER HAND-CHECKS" of the output.

| Starter | Stated in section 5 of the starter | Computed | Result |
|---|---|---|---|
| V01 | m = 2, k = 200, x0 = 0.01, v0 = 0: ωn = 10, E = 0.01 J, x(π/20) = 0 | ωn = 10.000000000000 rad/s; E = 0.010000000000 J; x(π/20) = 6 x 10⁻¹⁹ m (closed form), 1 x 10⁻¹⁶ m (time run) | Correct |
| V02 | m = 1, k = 100, c = 10: ζ = 0.5, ωd ≈ 8.660254, δ ≈ 3.627599 | ζ = 0.500000000000; ωd = 8.660254038 rad/s; δ = 3.627598728; the time run gives the same nine decimals | Correct |
| V03 | m = 1, k = 100, c = 2, F0 = 1, ω = 10: X = 0.05 m, phase π/2 | X = 0.050000000000 m and phase 1.570796326795 rad by the formula and by phasor algebra; 0.0500000000 m and 1.5707963270 rad by the time run | Correct |
| V04 | ζ = 0, r = 2: T = 1/3; crossover √2 | T = 0.333333333333333; T = 1 at r = 1.414213562373 for ζ = 0 and for ζ = 0.3 | Correct |
| V05 | M = I kg, K = [[200, −100], [−100, 200]]: ω² = 100, 300; modes (1, 1), (1, −1) | ω² = 100.000000000 and 300.000000000 by the frequency equation and by the Jacobi rotation, 100.000000 and 300.000000 by timed periods; ratios +1 and −1 | Correct |

"Correct" means that the stated values equal the computed ones to the digits stated. It is a check of arithmetic for the starter's own model, not an approval of the starter.

**Cross-check of this document against the output.** Each number in sections 1 and 6 was compared by reading with the line of the output it comes from, after rounding by VS4. In addition, a throwaway scan confirmed that every decimal number in sections 1 and 6 equals, after rounding, some value printed in the output. The scan is loose: it shows that each number has a source line, not that the right line was used, so the reading is the check that counts. Neither is an automated test kept in the repository.
