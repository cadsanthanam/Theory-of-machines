# Chapter 1 master plan: Mechanisms and Machines (M01–M08)

Draft 1.0 | 15 December 2026 | For owner and faculty review | Non-normative

This plan explains the redesign, the roadmap and the decisions needed. The rules are in the [Chapter 1 SSOT](SSOT.md); clause IDs such as X1 or PV9 refer to it. Nothing here authorises implementation, and every existing gate in the master SSOT and `docs/STATUS.md` still applies.

## 1. The redesign in one page

| | Today | Proposed |
|---|---|---|
| Theory | Introduction, Concepts, Solve, Assessment, Summary | Kept. Relabelled Overview, Concepts, Solved problems, Assessment, Recap |
| Experiential | One Experiment tab | Two tabs: **Experiment** and **Plant visit** |
| Experiment | Workspace with toolbar, metrics and inspector | One screen: one mechanism, one handle, one sentence. 2D schematic; small 3D only where motion is spatial |
| Plant visit | Does not exist | Guided walkthrough of one plant with eight stations. Watch a real machine, look inside, change one part, see the outcome |
| 3D look | Prototype built from boxes and cylinders | Real machine models with physically based materials and image-based lighting |
| Clutter | Rejected earlier for overload | A hard, testable clutter budget on every screen (X1) |

Three things this plan does not do:

1. It does not build anything. It is the plan and the specification.
2. It does not approve itself. It conflicts with the master SSOT in seven places (section 9) and each needs your decision.
3. It does not fill gaps in the sources. Unsourced items stay marked and blocked (section 10).

## 2. Why change

- The earlier website was rejected for cognitive overload and complicated controls (owner feedback).
- The shaper station prototype was judged amateurish. Its scene is built from box and cylinder primitives with one hemisphere light and one directional light, with no environment lighting, textures or real part shapes. That is a ceiling of the method, not a tuning problem.
- The goal is experiential self-learning: the student should be able to learn alone, by doing, and see where each mechanism lives in a real machine.

## 3. Design principles

These are design positions to be tested with students. They are not evidence of learning gains.

1. **One idea per screen.** One mechanism, one action, one observation.
2. **Act first, name second.** The student moves the thing, then meets its name.
3. **Same mechanism, three views.** Real machine, schematic, equation, always with the same link names and colours.
4. **Change one thing, see one outcome, read one sentence.**
5. **Nothing can break.** An impossible change shows a stop and gives the reason.
6. **Always a next step, never a forced path.**
7. **Numbers on request.** Equations, tables and graphs stay closed until asked for.
8. **No scores while exploring.** Marking belongs to Assessment only.
9. **Complete without 3D.** Every station works on a device that cannot render it.

## 4. The learner's path through one topic

| Step | Tab | What the learner does |
|---|---|---|
| 1 | Overview | Sees one real application and one question |
| 2 | Concepts | Reads short explanations with labelled figures |
| 3 | Experiment | Moves a clean schematic and reads what happened |
| 4 | Plant visit | Finds the same mechanism inside a real machine and changes a part |
| 5 | Solved problems | Follows a worked method step by step |
| 6 | Assessment | Tries unseen questions with feedback and free retry |
| 7 | Recap | Reads what to remember and goes to the next topic |

The order is a suggestion. All tabs are open at all times. Experiment comes before Plant visit so the idea is built on a simple picture before it is recognised inside a complex machine. Each of the two tabs links to the other and keeps the learner's current case.

## 5. Experiment tab

```
+--------------------------------------------------------------+
| Turn the crank | Hold a different link | Change a length     |  activities (3 or fewer)
+--------------------------------------------------------------+
| Turn the blue crank slowly.                                  |  one instruction
|                                                              |
|                  [ 2D schematic, one handle ]                |  canvas
|                                                              |
| The crank turns fully. The rocker only swings.               |  one observation
+--------------------------------------------------------------+
| Play   Reset this   Show path   More        Next: Hold a link|  controls
+--------------------------------------------------------------+
```

- 20 core activities across the eight topics, merged from the 37 in the source design book with no syllabus point dropped (SSOT section 6).
- "Hold a link" is the single gesture for grounding in 1.2, 1.3 and 1.4, so mobility and inversion feel like one idea.
- Where time matters, equal-time ticks replace graphs.
- 3D appears in two places only, behind a button: the spatial pairs in 1.1 and the exploded Oldham coupling in 1.6.

## 6. Plant visit tab

```
+--------------------------------------------------------------+
| Station 5  Machine shop                        Map and pass  |
+--------------------------------------------+-----------------+
|                                            |  [ schematic ]  |  moves in step
|        [ real shaping machine, 3D ]        +-----------------+
|                                            | What if...      |
|                                            |  Reverse motor  |  3 or fewer cards
|                                            |  Longer crank   |
|                                            |  Shorter crank  |
+--------------------------------------------+-----------------+
| The tool now cuts on the fast stroke.                        |  one outcome
+--------------------------------------------------------------+
| Play   Reset station   X-ray   Open the schematic   Next     |
+--------------------------------------------------------------+
```

Every station runs the same loop: arrive, watch, look inside, change, outcome, take-away (PV2).

| Station | Topic | Setting | Example change and outcome |
|---|---|---|---|
| 1 | 1.1 | Assembly line | Bolt a pinned pivot: the two parts now act as one link |
| 2 | 1.2 | Fixture bay | Add a diagonal brace to a four-bar: it locks |
| 3 | 1.3 | Locomotive shed and beam engine house | Fit unequal cranks: one turns, the other only rocks |
| 4 | 1.4 | Engine and pump house | Bolt a different link to the floor: the engine becomes a pump |
| 5 | 1.5 | Machine shop | Reverse the motor: cutting and return swap |
| 6 | 1.6 | Drive line and drawing office | Increase the shaft offset: the disc slides further, speed unchanged |
| 7 | 1.7 | Vehicle bay and fixture shop | Turn both wheels the same angle: no single turn centre |
| 8 | 1.8 | Design office | Move the wiper pivot: the blade misses the target |

What makes it a walkthrough without the usual problems:

- **Guided camera.** The camera travels along the plant route between stations and to named viewpoints at each machine. There is no free walking, so nobody gets lost or motion-sick, and weak devices cope.
- **See, then modify.** Tapping a part names it. What-if cards swap, add, remove or reverse one element. The outcome is computed by the same model as the Experiment tab, never scripted.
- **Linked schematic.** The 2D schematic moves in step beside the machine, in the same colours.
- **Visit pass and report.** One stamp per station for a completed change, and a printable report of what the learner changed and what happened. No points, timers or leaderboards.

Station settings, what-if values and their source tags are in SSOT section 6. Several settings have no source and need faculty approval before use.

## 7. Reaching real-machine quality

Realism is decided by the assets and the lighting, not by more code.

**7.1 What a station asset must be** (PV11, R1–R8): modelled from a named reference; built around the mechanism's true joint axes; real part shapes; physically based materials; image-based lighting; driven only by the model; signed off against reference photographs.

**7.2 Pipeline.**

| Stage | Output |
|---|---|
| Reference | Dimensioned drawing, measured machine or CAD, recorded in the source register |
| Kinematic skeleton | Joint axes and link lengths taken from the topic model |
| CAD or 3D modelling | Machine built around the skeleton |
| Preparation | Clean meshes, named nodes per link, levels of detail, baked ambient occlusion |
| Export | glTF 2.0 binary, PBR materials, compressed geometry and textures |
| Look development | One shared lighting setup and environment map for all stations |
| Verification | Mesh anchors compared with model joints; realism review; device measurements |

**7.3 Where the models come from.** This is the largest open decision.

| Option | Realism | Rights in a public repository | Note |
|---|---|---|---|
| A. Modelled for this project in CAD | High, and exact to the kinematics | Clear, if the project owns the work | Needs a CAD modeller and a 3D artist for materials |
| B. OEM or institute CAD with written permission | Highest | Only with explicit permission to publish | Maker names and logos need permission too |
| C. Licensed third-party models | Varies | Must be checked per asset; a licence that forbids redistributing the model file cannot be used in a public repository or on a public static host | Geometry rarely matches the validated mechanism, so the skeleton must be rebuilt |
| D. Procedural code, as in the prototype | Low | Clear | Already rejected on quality |

Recommendation: option A for the hero machines, B where a maker or the institute offers CAD. The repository is public, so every asset needs a recorded right to publish (PV12).

**7.4 Honest limits.**

- "OEM-grade" is defined here by the review in R8, not by a claim. It can only be confirmed on the first finished station.
- No transfer-size or triangle budget for a station exists yet, because nothing has been measured. The master's current 3D target is 2 MiB of extra compressed transfer. Whether a real machine fits that is unknown until the pilot. I have not proposed a number.
- Devices that cannot render the station get the Poster rung (PV9): still images with the X-ray overlay, the live schematic and the same what-if cards.

## 8. Fit with the repository

- The master already selects Three.js with React Three Fiber as the optional 3D stack (A2, U7). Neither is installed.
- Checked on the npm registry on 15 December 2026: `@react-three/fiber` 9.8.2 requires React `>=19 <19.4`; the repository pins React 19.1.10. `three` is 0.187.0. Both MIT. Versions are fixed at lock time under master A2, not in a specification.
- The master rules that matter most are kept: one scientific model, no renderer-owned solver, lazy loading, working fallback, no runtime external assets, no uncleared assets in Git.
- One engineering check is open: compressed glTF decoders commonly use WebAssembly, and the master's content security policy forbids `unsafe-eval`. Whether the decoders run under that policy must be tested in real browsers before the compression method is chosen (OI-13).

## 9. Where this conflicts with the master SSOT

Full table with clause references: SSOT section 9. The conflicts that need a decision:

| # | Conflict | Proposed resolution |
|---|---|---|
| 1 | The master allows two specification types. A chapter SSOT is a third (P2) | Add the chapter type, or fold these rules into the master and topic SSOTs |
| 2 | Six sections and six links per topic (L1, U2) | Seven links; Plant visit lives on the Experiment route as `?sub=plant`, so the 312 routes stay |
| 3 | Section labels are Introduction, Solve, Summary | Overview, Solved problems, Recap, for all topics |
| 4 | The master requires predict, record and explain, with Guided and Explore modes (L1, L2, U8) | In Chapter 1 the guess is optional and unmarked; one mode with "More" |
| 5 | One 3D policy per topic, 2D first, low-poly procedural preferred (U7) | Policy per tab; Plant visit is 3D-first with a full non-3D fallback; real glTF models are the default there |
| 6 | 3D transfer target of 2 MiB (U7, Q2) | Replace with a measured plant budget after the pilot |
| 7 | One topic at a time, M01 first; M06 after D03; M07 and M08 near the end (Q3, AGENTS rule 4) | One exception for a realism pilot; decide whether M06 moves up |

Until you approve a master revision, the master wins in every case and the chapter SSOT stays a draft.

## 10. What is missing or unverified

- The lecture notes file the blueprint cites is not available to this work. Its hash is recorded in the repository, the file is not. Every "Source" tag means "stated in the Draft 1.0 blueprint or design book", which are themselves unapproved.
- Topics 1.7 and 1.8 have no approved sources. Topic 1.6 is partly covered; the fixed link for each double-slider inversion is not given.
- Inversion-to-machine mappings in 1.3 and 1.4 are unconfirmed.
- The Whitworth geometry was derived in earlier design work, not sourced.
- Station settings without a source: valve train, fixture bay, the Whitworth machine, the Scotch yoke application, the Watt linkage application.
- Numbers I re-computed are tagged "Checked" in the SSOT. The toggle and Watt linkage figures from the earlier design were not re-checked and are not repeated.
- No student has tested any of this. The usability findings in the earlier review are predictions.
- The existing M01 lesson and topic SSOT, and the M03 topic SSOT, were written before this structure and need reconciling.

## 11. Roadmap

Phases have entry and exit conditions, not dates. No effort estimates are given because none can be supported yet.

| Phase | Work | Exit |
|---|---|---|
| 0. Decisions and sources | Owner decisions in section 13; notes supplied; faculty closes the mapping and source items | Open items OI-01 to OI-08 and OI-11 dispositioned |
| 1. Specification | Master revision carrying the approved amendments; chapter SSOT approved; M01 topic SSOT reconciled; station 5 specification | Approved specifications at recorded commits |
| 2. Realism pilot | Station 5 shaper to R1–R8, inside the application, preview only | Realism sign-off; measured budget on reference devices; parity; student test with 5 to 8 students; go or no-go for the other stations |
| 3. Shared experiential shell | Experiment screen shell and plant shell, built against M01 | Clutter-budget tests green; fallback ladder proven |
| 4. Core topics | M01, M02, M03, M04, M05, one at a time through the master's T0–T4 cycle, each with both tabs | Each topic passes its gate before the next starts |
| 5. Chapter completion | M06, if the queue change is approved | Topic gate |
| 6. Enrichment | M07, M08, only after sources are approved | Topic gates |
| 7. Chapter release | Plant map, visit pass, visit report, chapter-level student pilot | Chapter acceptance (SSOT section 11) |

Phase 2 before phase 4 is deliberate. Realism is the biggest unknown and the costliest thing to get wrong, so it is tested on one machine before eight are commissioned. If you refuse the sequencing exception, the pilot becomes station 1 on M01.

## 12. Risks

| Risk | Guard |
|---|---|
| Overload returns through the plant visit | Clutter budget X1 enforced by automated tests; one machine in view |
| Realistic body, wrong kinematics | Skeleton-first assets; anchors verified against the model (R2) |
| No rights to publish a model | Provenance record before any commit (PV12) |
| Weak lab computers and phones | Three-rung fallback chosen by measurement (PV9) |
| Assets cost more than expected | One hero machine per station first (PV13); engine cutaway shared by stations 1 and 4 |
| Unsourced content reaches learners | Tags and the traceability check (C0.6, SSOT section 11) |
| Scope spreads across eight topics at once | One topic at a time; pilot gate before the rest |
| The plant visit entertains but does not teach | Student test compares Experiment only with Experiment plus Plant visit before the remaining stations are built |

## 13. Decisions needed from you

| # | Decision | Recommendation |
|---|---|---|
| D1 | Approve the seven-destination structure and the two experiential tabs | Approve |
| D2 | Plant visit on the Experiment route (`?sub=plant`) or as a seventh section | Experiment route; keeps all 312 routes and their tests |
| D3 | Relabel sections for all topics: Overview, Solved problems, Recap | Approve, to match the blueprint |
| D4 | Allow a chapter SSOT as a third specification type | Approve; otherwise I fold the rules into the master and topic SSOTs |
| D5 | Where station models come from (section 7.3) | Purpose-built CAD for hero machines |
| D6 | Realism pilot on the station 5 shaper ahead of the normal topic order | Approve as a preview-only exception |
| D7 | Move M06 up to complete the chapter after M05 | Your call; it changes the master build queue |
| D8 | Hero machine for each station, especially station 3 (beam engine or locomotive) | Faculty to choose |
| D9 | Reference devices for measuring the plant budget | Needed before the pilot can exit |
| D10 | Supply the lecture notes and approved sources for 1.6 to 1.8 | Needed before any topic intake |

## 14. Earlier work and how it is used

| Earlier item | Use here |
|---|---|
| Content blueprint and experiment design book, Draft 1.0 | Source of objectives, activities and worked values |
| Redesigned Experiment-tab design book | Basis of the Experiment tab: one screen, 20 core activities, Hold a link |
| UX review and 3D proposal | Twelve screen fixes kept, except the chapter strip: the plant map and the named Next step replace it, to avoid a second navigation bar |
| Plant visit redesign v2 | Basis of the Plant visit tab. Changed: it is now its own tab beside Experiment, not the front of the Experiment tab |
| Shaper station prototype | Geometry reference only |
