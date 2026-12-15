# Chapter 1 master plan: Mechanisms and Machines (M01–M08)

Draft 1.4 | 15 December 2026 | Adds the pull request sequence and the repository branch facts; faculty review pending | Non-normative

This plan explains the redesign, the roadmap and the proposed decisions. The rules are in the [Chapter 1 SSOT](SSOT.md), draft 0.5; clause IDs such as X1 or PV9 refer to it. Nothing here authorises implementation; the approved master SSOT and the gates in `docs/STATUS.md` prevail. Repository facts were read at HEAD `d7635ff` on 15 December 2026.

## 1. The redesign in one page

|  | Today | Proposed |
|---|---|---|
| Theory | Introduction, Concepts, Solve, Assessment, Summary | Kept. Relabelled Overview, Concepts, Solved problems, Assessment, Recap |
| Experiential | One Experiment tab | Two tabs: **Experiment** and an optional **Plant visit** (a seventh visible link only where a station is approved; six canonical sections). |
| Experiment | Workspace with toolbar, metrics and inspector | One screen: one mechanism, one handle, one sentence. 2D schematic; small 3D only where motion is spatial |
| Plant visit | Does not exist | Optional guided industrial visit, eight proposed stations. Watch a machine, reveal its mechanism, change one part and see the outcome. |
| 3D look | Prototype built from boxes and cylinders | Recognisable, technically faithful machine models. Real part shapes and shared environment lighting are required for hero machines; other refinement only when useful. |
| Clutter | Rejected earlier for overload | Testable entry-state limits; only essential learning information visible (X1). |
| Chapter summary | Does not exist | One page: map of the eight take-aways, one full walk through the same stations, and "Spot the mechanism". |

Three things this plan does not do:

1. It does not build anything. It is the plan and the specification.
2. It does not approve itself. You approved the six conflicts in principle on 15 December 2026 (SSOT section 9A). They take effect only when the master SSOT is revised, which is a later step.
3. It does not fill gaps in the sources. Unsourced items stay marked and blocked (section 10).

## 2. Why change

- The earlier website was rejected for cognitive overload and complicated controls (owner feedback).
- The earlier shaper prototype was rejected as amateurish. It is built from box and cylinder primitives with one hemisphere light and one directional light. Correct functional shapes, clear joints and accurate motion come first; photorealism is not the aim. Two rules are firm for hero machines so that the rejected look cannot pass: real part shapes, and one shared lighting setup with environment lighting (R3, R5).
- The goal is experiential self-learning: the student should be able to learn alone, by doing, and see where each mechanism lives in a real machine.

## 3. Design principles

These are design positions to be tested with students. They are not evidence of learning gains.

1. **One idea per screen.** One mechanism, one action, one observation.
2. **Act first, name second.** The student moves the thing, then meets its name.
3. Same mechanism, three representations: real machine, schematic and equation, with persistent link identities. Ground and input changes are labelled explicitly; compatible views share the same model and case.
4. **Change one thing, see one outcome, read one sentence.**
5. Safe exploration. Explain infeasible requests, motion limits, rigid configurations or singularities accurately; always offer Reset. Do not invent a pose or call every restriction a jam.
6. **Always a next step, never a forced path.**
7. Numbers only when essential to the current lesson; detailed equations, tables and graphs on request.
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

The order is a suggestion. All available tabs remain directly accessible; Plant visit appears only for approved stations and can be skipped. Experiment comes first by default. The two experiences link to each other and preserve compatible cases; otherwise the student is told about the alternative case and can return to the original.

## 5. Experiment tab

```
+--------------------------------------------------------------+
| Turn the crank | Fix a different link | Change a length      |  activities (3 or fewer)
+--------------------------------------------------------------+
| Turn the blue crank slowly.                                  |  one instruction
|                                                              |
|                  [ 2D schematic, one handle ]                |  canvas
|                                                              |
| The crank turns fully. The rocker only swings.               |  one observation
+--------------------------------------------------------------+
| Play   Reset this   Show path   More        Next: Fix a link |  five controls at most
+--------------------------------------------------------------+
```

- Twenty proposed core groups across eight topics account for all 37 earlier activities in SSOT section 6A. Merged content remains in scope; optional exact straight-line linkage, guided four-bar and third-position synthesis are explicitly deferred pending approved sources. No claim of complete syllabus coverage until faculty approval.
- "Hold this input" in 1.2 fixes an independent input coordinate; "Fix this link" in 1.3 and 1.4 changes ground. The two operations look similar but are mechanically distinct.
- Where time matters, equal-time ticks and simple comparisons replace default graphs. Timing is measured only at qualified constant input speed, not manual drag speed.
- Optional spatial views in Experiment: cylindrical, screw, spherical and planar pairs in 1.1, and exploded Oldham coupling in 1.6. Other 3D is used selectively in Plant visit.

## 6. Plant visit tab

```
+--------------------------------------------------------------+
| Station 5: Machine shop                                      |
+--------------------------------------------+-----------------+
|                                            | What if...      |
|        [ real shaping machine, 3D ]        |  Reverse motor  |  3 or fewer choices
|                                            |  Longer crank   |
|   ( schematic opens here on request )      |  Shorter crank  |
+--------------------------------------------+-----------------+
| Slow and fast directional strokes exchange.                  |  one outcome
+--------------------------------------------------------------+
| Play   Reset station   X-ray   More   Next                   |  map and schematic in More
+--------------------------------------------------------------+
```

Every station supports arrive, watch, look inside, change, outcome and take-away (PV2), without requiring a fixed sequence or blocking the next topic.

| Station | Topic | Setting | Example change and outcome |
|---|---|---|---|
| 1 | 1.1 | Assembly line | Deferred. No station at first release; the contrasts are in the Experiment tab |
| 2 | 1.2 | Fixture bay | Add a diagonal brace to a four-bar: it locks |
| 3 | 1.3 | Beam engine house (locomotive shed later) | Change the crank length within the approved range: the swing of the beam changes |
| 4 | 1.4 | Engine and pump house | Fix a different link in the ideal chain: compare an approved pump/engine inversion; not a literal machine conversion. |
| 5 | 1.5 | Machine shop | Reverse ideal constant-speed input: slow and fast directional strokes exchange. |
| 6 | 1.6 | Drive line and drawing office | Increase the shaft offset: the disc slides further, speed unchanged |
| 7 | 1.7 | Vehicle bay and fixture shop | Turn both wheels the same angle: no single turn centre |
| 8 | 1.8 | Design office | Move the wiper pivot: the blade misses the target |

What makes it a walkthrough without the usual problems:

- Guided camera. Direct station switching by default; optional short transitions, limited orbit/zoom and named viewpoints. No free walking or avatar. Reduced motion uses cuts; usability and device performance must be measured, not assumed.
- **See, then modify.** Tapping a part names it. What-if cards swap, add, remove or reverse one element. The outcome is computed by the same model as the Experiment tab, never scripted.
- Linked schematic. The 2D schematic is synchronized and available on request, in the same colours and with the same persistent link identities. Avoid two competing live panels by default.
- Optional visit pass and report. Record completed what-ifs, not mastery; a single simple progress indication is enough. Map, pass and report stay out of the main workspace; defer full presentation until shown useful. No points, timers or leaderboards.

Station settings, what-if values and their source tags are in SSOT section 6. Several settings have no source and need faculty approval before use.

## 6A. Chapter summary page

Your idea, approved in principle. Rules: SSOT section 5A.

- One page for the chapter, not a ninth topic. No six tabs and no change to the topic or route counts.
- Three parts only: a map of the eight take-away sentences; a full plant walk through the same stations in order; and "Spot the mechanism", where the learner names the chain and the fixed link of a machine, unmarked and with free retry.
- No second build. The walk plays the existing stations and adds no machine, model or content of its own.
- The teaching value is integration: the same chain becomes different machines when a different link is fixed or a length changes. No single topic shows that.

## 7. Engineering visual quality

The aim is recognisable machinery and clearly visible kinematics, not cinematic realism. Good geometry, clear joints, accurate motion and readable lighting matter more than textures or scenery.

**7.1 What a station asset must be** (PV11, R1–R8): modelled from a named reference, built around true joint axes, real part shapes, restrained materials, one shared lighting setup with environment lighting, driven by the model, and signed off against approved drawings, CAD or photographs. Real part shapes and the shared lighting are firm for hero machines. Detailed fasteners, wear and photorealistic textures are optional.

****7.2 Pipeline.****

| Stage | Output |
|---|---|
| Reference | Dimensioned drawing, measured machine or CAD, recorded in the source register |
| Kinematic skeleton | Joint axes and link lengths taken from the topic model |
| Modelling | Machine built around the skeleton, in code or in a free and open-source tool |
| Preparation | Clean meshes, named nodes per link; levels of detail and baked ambient occlusion if needed. |
| Export | Prefer glTF 2.0 binary; appropriate materials; compression only after security/performance check. |
| Look development | One lighting setup shared by all stations, with a rights-cleared environment map. |
| Verification | Mesh anchors compared with model joints; realism review; device measurements |

****7.3 Where the models come from.**** This is the largest open decision.

| Option | Realism | Rights in a public repository | Note |
|---|---|---|---|
| A. Modelled for this project in free and open-source tools or in code | High where the modeller is skilled, and exact to the kinematics | Clear: the project owns the work and no software licence restricts publishing | Tools such as Blender, FreeCAD, CadQuery or OpenSCAD, or geometry written in code; each tool's licence is checked at use. Cost is modelling effort, not licence fees. |
| B. OEM or institute CAD with written permission | Highest | Only with explicit permission to publish | Maker names and logos need permission too. Not expected: no proprietary CAD licence is affordable (decision D14). |
| C. Openly licensed third-party models | Varies | Only CC0, public domain, CC BY, MIT, Apache-2.0 or BSD, verified on the source page; anything NonCommercial, NoDerivatives, ShareAlike, unclear or restricted cannot be used in a public repository or on a public static host | Geometry rarely matches the validated mechanism, so the skeleton must be rebuilt |
| D. Procedural code, as in the prototype | Variable; suitable for genuinely simple parts | Clear | Earlier prototype rejected; use appropriate primitives where technically faithful, not crude substitutes for complex parts. |

Recommendation: purpose-built models for hero exhibits, made in free and open-source tools or in code, with plain primitives only for parts that really are simple shapes; openly licensed third-party models only when accurate; OEM or institution CAD only if written redistribution rights are ever offered. No mandatory 3D artist or photorealistic pipeline. Every public asset requires provenance (PV12).

****7.4 Honest limits.****

- Engineering clarity is assessed under R1–R8, and the owner confirms each station is clearly better than the rejected prototype. No claim of OEM-grade appearance or of learning gains before review and pilot.
- Station transfer/triangle budgets remain unmeasured. Keep the current approved 2 MiB extra compressed-transfer and 30 fps targets until a separately approved amendment. Pilot records shell (if any), per-station transfer, frame timing, stalls and input response on agreed devices.
- Devices that cannot render the station get the Poster rung (PV9): still images with the X-ray overlay, the live schematic and the same what-if cards.

****7.5 How far realism can go without a proprietary licence.**** Stated plainly, not tested yet: no model has been built under this limit.

- **Reachable.** Recognisable machines with correct part shapes: castings with real profiles, T-slots and dovetail slideways, gears, shafts, slotted levers, fasteners, bevels. Restrained metal and paint materials, one shared environment lighting setup, tone mapping and soft contact shadows. That is the clear, technical-illustration look of good web 3D viewers, with every moving part driven by the model. Three.js ships a procedural room environment under its MIT licence, which can serve as the first shared environment; an openly licensed environment map (for example one published as CC0, verified at intake) is the alternative.
- **Not reachable.** A specific maker's machine, logos or paint, scanned surface wear, photographic textures, and film-grade rendering. Those need either manufacturer permission or a licensed asset library, and the budget excludes both. A machine built from general knowledge is labelled representative (R1) until faculty name a reference drawing.
- **The real limits are not the licence.** They are the modelling effort for each hero machine, the approved 2 MiB and 30 fps targets for the visit, and a named reference to model from. Free tools produce the same glTF files as paid ones.
- **No third-party model is chosen.** None has been found or checked. The first candidate for each station is built here; a download is considered only when its licence page has been read and recorded.

## 8. Fit with the repository

- Branches other than `main` were read on 15 December 2026. `development` is the documented integration branch (AGENTS rule 3) and is 7 commits ahead of `main`: the M01 run, session and notebook evidence foundation, 50 topic SSOT starters and a deferred experiential-learning proposal. `integration/mechanisms-final-qualification` is 52 commits ahead of `main` and holds draft runtime candidates for M02 to M08; its own status record says production is blocked by open gates D1 to D6 and the M01 gate. `integration/mechanisms-owner-evaluation` adds an M01 3D joint view with `@react-three/fiber` 9.8.1 and `three` 0.187.0. All of these implement the six-section structure, so none of it matches this plan yet. Which of them the build starts from is an owner decision (section 11A).
- The master already selects Three.js with React Three Fiber as the optional 3D stack (A2, U7). Neither is installed on `main` (read at HEAD `d7635ff`); the evaluation branch above installs them.
- Checked on the npm registry on 15 December 2026: `@react-three/fiber` 9.8.2 requires React `>=19 <19.4`; the repository pins React 19.1.10; `three` is 0.187.0; both MIT. Re-check compatibility, licence and lockfile at dependency intake; versions are not specification constants.
- The master rules that matter most are kept: one scientific model, no renderer-owned solver, lazy loading, working fallback, no runtime external assets, no uncleared assets in Git.
- One engineering check is open: compressed glTF decoders commonly use WebAssembly, and the master's content security policy forbids `unsafe-eval`. Whether the decoders run under that policy must be tested in real browsers before the compression method is chosen (OI-13).

## 9. Where this conflicts with the master SSOT

Full table with clause references: SSOT section 9. The conflicts that need a decision:

| # | Conflict | Proposed resolution |
|---|---|---|
| 1 | The master allows two specification types. A chapter SSOT is a third (P2) | Add the chapter type, or fold these rules into the master and topic SSOTs |
| 2 | Six sections and six links per topic (L1, U2) | Seven visible links only when station approved; `?sub=plant` proposed on the Experiment route. Six canonical sections; 312 routes retained in principle, subsection tests still required. |
| 3 | Section labels are Introduction, Solve, Summary | Overview, Solved problems, Recap, for all topics |
| 4 | The master requires predict, record and explain, with Guided and Explore modes (L1, L2, U8) | In Chapter 1 the guess is optional and unmarked; one mode with "More" |
| 5 | One 3D policy per topic, 2D first, low-poly procedural preferred (U7) | Policy per tab; Plant visit 3D when justified, with a full non-3D fallback. Real part shapes and shared environment lighting for hero machines; other refinement optional. |
| 6 | One topic at a time, M01 first; M06 after D03; M07 and M08 near the end (Q3, AGENTS rule 4) | One authorized preview-only paired 2D/shaper pilot exception; recommend M06 after M05, subject to queue amendment. |

The 2 MiB 3D transfer target and 30 fps stay as approved. The pilot measures the real figures; any change is a separate amendment.

You approved all six in principle on 15 December 2026, and the chapter summary page adds one extension (a chapter route, AM-17). Until the master SSOT itself is revised, the master wins in every case.

## 10. What is missing or unverified

- The private lecture notes were available to the owner's revision 0.2, not to the repository work. The relevant introductory text and two quick-return numerical givens were located; see SSOT SR-01 and the change log held in the project files. `[Source]` still means an unapproved blueprint/design book; `[Notes]` means located text, not approval or verified figure. The hash quoted in revision 0.2 is identical to the repository record. Rights remain open.
- M07 and M08 require approved sources. Toggle principle and Watt's indicator context exist in the notes, but separate straight-line and steering geometries and synthesis cases remain unsourced/unchecked. M06 is mentioned in the notes; complete inversion mapping and model references are still needed.
- M03 named classes and M04 named inversions/fixed-link labels are located in the notes. Exact mapping to persistent IDs and approved figures remains unconfirmed.
- Whitworth source description and Problem 2 givens are available (CD 50, CA 75, PA 150, PR 135 mm); for these givens the standard construction gives a time ratio of 2.735 (SSOT section 6, M05); validate the figure and stroke. Earlier 210°/150° sketch is not the source solution. Problem 1 uses d = 300 mm, r = 120 mm, ratio ≈ 1.71 for ideal crank/slotted lever, distinct from the proposed d = 200 mm teaching preset.
- Problems 1 and 2 in the notes resemble standard textbook examples. The master forbids publishing textbook-derived material without rights, so learner content uses newly authored numbers until a rights check clears them (OI-14).
- Station settings still needing approval: fixture bay, exact cam/valve-train geometry, particular Whitworth exhibit, Scotch yoke application and separate Watt linkage application. The notes explicitly mention the spring-held valve and shaping/slotting applications.
- `[Checked]` marks arithmetic, not geometry or model qualification. The original-note crank/slotted lever ratio was recalculated; toggle, Watt and Whitworth complete geometries/solutions have not been independently qualified.
- No student has tested any of this. The usability findings in the earlier review are predictions.
- The existing M01 lesson and topic SSOT, and the M03 topic SSOT, were written before this structure and need reconciling.

## 11. Roadmap

Phases have entry and exit conditions, not dates. No effort estimates are given because none can be supported yet.

| Phase | Work | Exit |
|---|---|---|
| 0. Decisions and sources | Confirm owner decisions; reconcile notes/rights and per-topic source gaps. | Common decisions and M01 prerequisites approved; other topic-specific items remain blocked only where applicable. |
| 1. Specification | Master amendment and chapter specification review; reconcile M01; define shared UI and pilot scope. M05 pilot requires explicit exception and approved source case. | Approved versions at recorded commits; pilot and applicable topic gates explicitly authorized. |
| 2. Minimal experiment pilot | M01 2D workspace first; with authorized exception, minimal M05 schematic for paired comparison. | Source/geometry review; X1 checks and initial unaided learner interaction review. |
| 3. Paired Plant visit pilot | M05 shaper station, modelled in free tools or code, and schematic if exception approved; otherwise the first station waits for a topic that has one. Preview only. Shared shell and fallback, no full plant required. | R1–R8, parity, device budgets, fallback and student concept transfer; owner go/no-go before scaling. |
| 4. Core topics | M01–M05 sequentially through T0–T4 after applicable gates; 2D first, approved station may follow separately. | Each topic passes its gate before the next starts |
| 5. Chapter completion | M06, if the queue change is approved | Topic gate |
| 6. Enrichment | M07, M08, only after sources are approved | Topic gates |
| 7. Chapter release | Chapter summary page (map, full walk, Spot the mechanism); chapter acceptance; optional map, pass and report only as justified; chapter-level pilot. | Chapter acceptance (SSOT section 11) |

The paired pilot establishes pedagogical usefulness before investing in detailed assets. No M05 prototype or other topic implementation may bypass the master without a recorded narrow exception. Without it, pilot M01 only. Unresolved M07/M08 sources must not block unrelated M01 qualification. The existing approved queue stands until amended.

### 11A. Proposed pull request sequence

Each row is one reviewable pull request, merged by the owner before the next starts. Rows 3 onward are code and wait for the base decision below and for row 2 to be merged.

| # | Pull request | Contents | Waits on |
|---|---|---|---|
| 1 | Chapter 1 plan and draft SSOT (open) | Documents only | Owner review |
| 2 | Master revision 0.10 | Master SSOT clause changes (list in its section 10), chapter SSOT 0.5, this plan, status pointers. Documents only | Owner merge |
| 3 | Platform contracts | Section labels, manifest policy per surface and optional Plant visit entry, `sub=plant` reserved and hidden unless a manifest declares a station, chapter page route with an honest Coming soon state, tests. 312 routes unchanged. No 3D dependency | Row 2 |
| 4 | Experience kit and M01 Experiment benchmark | Shared Experiment parts (activity row, one instruction, one handle, one observation, More, named Next), automated clutter test (X1), M01 reconciled to the new structure (OI-10). The "Name the parts" group waits on OI-09 | Status 15 December 2026: M01 "Try a joint" built with the X1 test and `JointSession.setCursor`; shared Experiment parts are not yet extracted because only one topic uses them, to be done when M05 is built | Row 3, owner go-ahead for M01 reconciliation |
| 5 | 3D dependency intake | Pinned `three` and React Three Fiber with a locked install, notices and licence check, no use yet | Row 3, base decision |
| 6 | Plant visit shell | Lazy shell, Light and Poster rungs, shared lighting setup (R5), forced no-WebGL and context-loss tests, bundle-size check. No machine model | Row 5 |
| 7 | M05 paired pilot, preview only | Schematic and shaper station inside the application behind the preview allowlist | Separate owner go-ahead, an approved M05 case, a named reference and a licence-clean purpose-made model (R1, R3, PV12), reference devices (OI-12) |
| 8 | M02, M03, M04, M05, M06 in turn | Each through T0 to T4; station only where approved | Each topic's gate; sources and faculty items in SSOT section 8 |
| 9 | Chapter summary page and acceptance | Map, full walk, Spot the mechanism, SSOT section 11 checks | Rows 7 and 8 |

M07 and M08 wait on faculty-approved sources (OI-04). Rows 3 to 6 can be built without faculty input because they contain no learner science; rows 7 and 8 cannot.

## 12. Risks

| Risk | Guard |
|---|---|
| Overload returns through the plant visit | Clutter budget X1 enforced by automated tests; one machine in view |
| Realistic body, wrong kinematics | Skeleton-first assets; anchors verified against the model (R2) |
| No rights to publish a model | Provenance record before any commit (PV12) |
| Weak lab computers and phones | Three-rung fallback chosen by measurement (PV9) |
| Assets cost more than expected | One approved hero exhibit per station; no station for M01 at first release; engine for M04; reuse only where model ownership and rights permit. |
| Unsourced content reaches learners | Tags and the traceability check (C0.6, SSOT section 11) |
| Scope spreads across eight topics at once | One topic at a time; pilot gate before the rest |
| The plant visit entertains but does not teach | Formative comparison of 2D alone and 2D + Plant visit, including independent concept-transfer question; do not scale without observed benefit and owner decision. |

## 13. Decisions

Recorded on 15 December 2026. "In principle" means accepted as the basis for the master revision; nothing starts until that revision and a separate go-ahead.

| # | Decision | Status |
|---|---|---|
| D1 | Seven destinations, with Plant visit shown only where a station is approved | Approved in principle |
| D2 | Plant visit on the Experiment route (`?sub=plant`) | Approved in principle |
| D3 | Relabel sections for all topics: Overview, Solved problems, Recap | Approved in principle |
| D4 | Allow a chapter SSOT as a third specification type | Approved in principle |
| D5 | Hero machines are purpose-made CAD; real part shapes and shared environment lighting are firm | Approved |
| D14 | No proprietary CAD licence: free and open-source tools, code-built geometry or openly licensed assets only | Owner instruction, 15 December 2026 |
| D6 | One paired M05 schematic and shaper pilot ahead of the normal order, preview only, after a minimal M01 screen | Approved in principle |
| D7 | M06 follows M05 | Approved in principle |
| D8 | Hero machine for each station. Recommended: M01 none at first release; M02 fixture; M03 beam engine; M04 engine; M05 shaper; M06 Oldham; M07 toggle; M08 wiper fixture | Open: faculty and owner |
| D9 | Reference devices for measuring the plant budget | Open: needed before the pilot can exit |
| D10 | Review the lecture notes' figures and approve remaining sources for M06 to M08 | Open: faculty |
| D11 | Approve the 37-to-20 activity mapping and the learner test targets | Open: faculty |
| D12 | Confirm the repository baseline at adoption | Baseline read at HEAD `d7635ff`; repeat at the commit where the master revision is adopted |
| D13 | Chapter summary page with one combined plant visit | Approved in principle; rules in SSOT section 5A |

Also approved in principle: the optional unmarked guess with one mode, and the 3D rule per tab (SSOT section 9A, items 4 and 5).

**Next steps:** master revision 0.10 carries these amendments (proposed in the pull request that carries this plan; takes effect when the owner merges it). After that, the pull request sequence in section 11A. The M01 topic SSOT reconciliation, the minimal M01 screen and the shaper pilot each still need their own go-ahead.

## 14. Earlier work and how it is used

| Earlier item | Use here |
|---|---|
| Content blueprint and experiment design book, Draft 1.0 | Source of objectives, activities and worked values |
| Redesigned Experiment-tab design book | 20 proposed groups; earlier 37 activities explicitly mapped; distinguish hold input from fix link. |
| UX review and 3D proposal | Screen fixes retained selectively: named Next, visible handle, consistent controls, accessible input; one progress indicator and no second persistent nav bar. |
| Plant visit redesign v2 | Optional Plant visit as seventh visible destination (Experiment subsection); no mandatory machine-first sequence or cinematic factory. |
| Shaper station prototype | Geometry reference only |
