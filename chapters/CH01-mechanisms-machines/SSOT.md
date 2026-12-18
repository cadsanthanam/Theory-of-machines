# Chapter 1 SSOT: Mechanisms and Machines (M01–M09)

Revision 0.22 | 18 December 2026 | Status: **draft; chapter rules approved in principle by the owner (section 9A); master revision 0.10, proposed in the pull request that carries this revision, adopts the amendments when the owner merges it; even then this file authorises structure only, not topic science, sources, rights, assets, a pilot start or a release** | Baseline: master v0.9, repository HEAD `d7635ffbcda28aca2d7a58a4852ffee0c9cb7775` (master approval commit `9d1650b89e953338ab0683c961940ea8b42be85e`), read for revision 0.1 and HEAD re-checked for revision 0.3 | Faculty approval: pending

Companion: [MASTER_PLAN.md](MASTER_PLAN.md), draft 1.4, explains the reasoning, roadmap and decisions. This file states proposed rules. Revision 0.2 and its change log were supplied by the owner; they were prepared outside this repository with access to the private lecture notes. The change log, which holds the note locators, stays in the project files and is not in Git.

## 0. Authority and how to read this file

**C0.1 Status.** The owner approved the decisions in section 9A in principle on 15 December 2026. That approval settles what this file proposes; it does not change the master. Master revision 0.10 (proposed in the pull request that carries this revision; clause list in its section 10) adopts the amendments in section 9 that follow from the owner's decisions. Until the owner merges it, master v0.9 prevails and this file authorises no code, asset purchase, dependency change, release, pilot or topic start. After it, each of those still needs its own owner go-ahead. Every gate in master Q1–Q4 and `docs/STATUS.md` stays binding, including "no M02 implementation before the M01 gate". Faculty items in section 8 remain open.

**C0.2 Known conflict with master P2.** Master P2 allows exactly two normative specification types: the master and one SSOT per topic. A chapter SSOT is a third type. Master revision 0.10 adopts AM-01 when the owner merges it; until then this file is a planning document only. If AM-01 is not adopted, its rules must be folded into the master (common rules) and the eight topic SSOTs (topic rules) instead.

**C0.3 Precedence if approved.** Master, then this chapter SSOT, then topic SSOT. A lower level may narrow a higher rule and may not contradict it. Where this file contradicts master v0.9 today, the contradiction is listed in section 9 and the master wins until amended.

**C0.4 Ownership split.** This file owns what is common to the eight topics: the topic structure, the two experiential tabs, the plant, the chapter summary page, the station register, shared vocabulary, the chapter source register and chapter sequencing. Topic SSOTs still own equations, model scope, exact content, tasks, problems, fixtures and tolerances (master P2). The topic register in section 6 allocates and constrains; it is not topic content. Any shared scientific primitive requires explicit ownership, interfaces and qualification; this chapter does not independently specify or duplicate solvers.

**C0.5 Evidence tags.** Chapter-specific facts use the tags below; more than one may apply. Untagged rules are proposed design rules. `[Notes]` identifies text inspected in SR-01, not an approved or independently qualified diagram. `[Source]` identifies draft content only.

| Tag | Meaning |
|---|---|
| `[Source]` | Stated in the unapproved Draft 1.0 content blueprint or experiment design book. Not equivalent to lecture-note or syllabus authority. |
| `[Repo]` | Recorded in this repository at the HEAD above. Read directly for revision 0.1; HEAD unchanged when re-checked for revision 0.3. |
| `[New]` | Proposed in the prior design work or in this file. In no source. |
| `[No source]` | A machine, value or geometry that no provided file gives. |
| `[Verify]` | Must be checked against faculty-approved figures before use. |
| `[Checked]` | Arithmetic re-computed for revision 0.1, 0.2 or 0.3. A check of arithmetic under the stated construction, not source authority or complete mechanism qualification. |
| `[Notes]` | Reported in revision 0.2 as located in the private lecture-note text (SR-01). Not re-read for revision 0.3, which had no access to the file. Figures, conventions, rights and faculty acceptance remain subject to review. |

**C0.6 No fabricated content.** No learner-facing claim, including `[Source]`, `[Notes]` or `[Checked]`, may be released without the applicable source, faculty and scientific disposition in the owning topic SSOT (master L4, Q4 T0–T1). `[New]`, `[No source]` and `[Verify]` remain blocked until resolved. An agent may not invent a source, approval or typical machine dimension.

## 1. Scope

| ID | Chapter no. | Title `[Repo]` | Proposed scope `[Source]` | Repository state `[Repo]` | Source state |
|---|---|---|---|---|---|
| M01 | 1.1 | Links, joints and constrained motion | Core | Native draft review lesson, topic SSOT 0.2-review, manifest `2d-only` | Notes text located `[Notes]`; detailed figures and six-joint reconciliation `[Verify]` |
| M02 | 1.2 | Mobility and mechanisms | Core | Planned, no topic SSOT | Notes text located `[Notes]`; formula assumptions `[Verify]` |
| M03 | 1.3 | Four-bar chain and inversions | Core | Topic SSOT 0.6 draft against master v0.4; legacy preview only | Named applications located `[Notes]`; earlier repository locators retained `[Repo]`; figures `[Verify]` |
| M04 | 1.4 | Single-slider crank inversions | Core | Planned | Notes text and named inversions located `[Notes]`; figure-based mapping `[Verify]` |
| M05 | 1.5 | Quick-return mechanisms | Core | Planned | Both mechanisms and both numerical givens located `[Notes]`; figure and solution qualification `[Verify]` |
| M06 | 1.6 | Double-slider inversions | Core completion | Planned | Notes questions and elliptical trammel mention `[Notes]`; complete inversion mapping and models need approved sources |
| M07 | 1.7 | Special linkages | Enrichment | Planned | Toggle principle and Watt indicator context `[Notes]`; separate Watt path and steering need approved material `[Verify]` |
| M08 | 1.8 | Mechanism synthesis | Enrichment | Planned | Needs faculty-approved sources `[Source]` |

Scope labels come from the topic catalogue, which is not an approved syllabus (master P3, P4). Chapter numbers 1.1–1.8 are display labels from the blueprint; stable IDs stay M01–M08.

Out of scope for the chapter: velocity and acceleration analysis (K family), forces, dynamics, strength, manufacturability, numerical optimisation in synthesis.

## 2. Topic structure

**N1. Up to seven destinations in three groups.** The six existing learning sections remain; the proposed optional Plant visit is a seventh visible destination only where an approved station exists. It is not a prerequisite for Experiment or assessment.

| Group | Tab label | Route (proposed, AM-05) | Learner question |
|---|---|---|---|
| Learn | Overview | `#/lab/<ID>/intro` | Why does this matter? |
| Learn | Concepts | `#/lab/<ID>/concepts` | What is it called and how does it work? |
| Experience | Experiment | `#/lab/<ID>/experiment` | What happens when I move it? |
| Experience | Plant visit | `#/lab/<ID>/experiment?sub=plant` | Where is it in a real machine, and what if I change a part? |
| Practise | Solved problems | `#/lab/<ID>/solve` | How do I work it out? |
| Practise | Assessment | `#/lab/<ID>/assessment` | Can I do it alone? |
| Practise | Recap | `#/lab/<ID>/summary` | What must I remember? |

**N2. Routes.** The six canonical section routes, the 312-route count, legacy M03 redirects and saved-record identity are preserved. Plant visit uses the subsection mechanism master U1 already defines (`sub=<id>`), with `plant` as a reserved ID. The alternative, a seventh canonical section `plant`, is recorded in AM-05 and not recommended.

**N3. Labels.** The current application labels are Introduction, Concepts, Experiment, Solve, Assessment, Summary `[Repo]`. The blueprint uses Overview, Concepts, Experiment, Solved numerical problems, Assessment, Recap `[Source]`. This file proposes the labels in N1. Labels are platform-wide, so this is a master change (AM-03).

**N4. Section bar.** One bar, six or seven links as applicable; the two Experience links are visually paired. No group headings that need a second click. `aria-current` marks the active destination. At 600 px and below the master's labelled native select applies (U2).

**N5. Free movement, clear next step.** No forced order (master L1). Every destination has one named primary next step; when a station is absent or skipped, continue to the next available learning section. The suggested order is N1. Topic switching uses the existing course sidebar; no second navigation bar is added.

**N6. Cross-links.** Experiment offers "See it in the plant"; Plant visit offers "Open the schematic". Where the same model and case are supported, switch views without changing run, parameters, cursor or validity. Otherwise offer the compatible approved case explicitly, retain the original case for return, and never silently substitute geometry. The current station or activity is resumed on return.

**N7. Chapter level.** One chapter summary page (section 5A, AM-17). The Mechanisms family in the catalogue links to it; it replaces the separate "Start plant visit" link. The optional plant map (PV8) still opens inside Plant visit. Unapproved stations and unreleased topics are not presented as available.

**N8. Topics without a station.** A topic shows the Plant visit tab only when its manifest declares an approved station. Until then the tab is absent, not a placeholder (master A3: no fabricated placeholders).

## 3. Rules common to both experiential tabs

**X1. Clutter budget.** The following are testable entry-state defaults. The only exception is a minimal value or visual comparison indispensable to the current learning objective, identified and justified in the topic SSOT. No general dashboard or blanket exception. Counts exclude the global section bar and activity/what-if selectors, which have their own limits; all workspace action controls, including Next and map access, count.

| Item visible on entry | Limit |
|---|---|
| Mechanisms or machines in view | 1 |
| Highlighted thing to act on | 1 |
| Instruction | 1 sentence, verb first |
| Observation or outcome text | 1 sentence, appears after the action |
| Activity choices (Experiment) | 3 or fewer |
| What-if cards (Plant visit) | 3 or fewer |
| Persistent controls besides the handle | 5 or fewer; Play/Pause counts as one; place secondary actions inside More. |
| Numbers, equations, graphs, tables | None by default, except an explicitly justified essential value or visual comparison; equations, detailed tables and plots on request. |
| Things moving at once without the learner acting | 0 |
| Modal dialogs on entry, tours, pop-up tips | 0 |

**X2. One vocabulary, persistent link identity.** Link IDs, base colours and names are consistent across Concepts, Experiment, Plant visit and Solved problems. Default role colours use master U3 tokens (ground, input, coupler, output, path). During inversion retain link identities and indicate the current ground or input using a labelled ground symbol, outline or marker; do not silently recolour links to new identities. Colour is never the only cue (U6).

**X3. One model.** Experiment and Plant visit read the same immutable model result through the same session (master S2, S3, U7). A what-if card is a named parameter or topology change committed to that model. No renderer-owned solver, no second clock, no pre-scripted outcome animation that the model did not produce.

**X4. Safe exploration, truthful outcomes.** A valid default is always available. An unassemblable request is rejected without inventing a pose; an assemblable but motion-limited case stops at its actual limit; singular or branch-ambiguous cases are identified and paused; a rigid structure remains stationary. Do not label every limit as a jam or claim collision/physical failure unless modelled. Explain the reason in everyday words and keep Reset visible. Reset restores only the current activity or station.

**X5. Guessing is optional and never marked.** An optional "Your guess" may precede a change. It is not graded and not required (narrows master L1 and U8, see AM-04).

**X6. Progress records actions, not visits.** Mark an activity explored after its specified meaningful action and resulting observation, not merely opening a tab. A station completion record may be earned after one completed what-if. Use one unobtrusive progress indication; optional pass and report live inside the map/More, not the main workspace. Completion is not evidence of mastery (U2, E1).

**X7. No scores in the experiential tabs.** No points, timers, lives, leaderboards or speed badges. Marking lives in Assessment only.

**X8. Entry state.** Opens paused on a valid, working preset (master U4). Nothing moves until the learner acts.

**X9. Equivalent input.** Every drag has a button and keyboard equivalent. Targets are at least 44 by 44 CSS px. Arrow keys step the input, Space plays and pauses (master U6). Keyboard controls act only in the focused experiment workspace and must not override standard text entry or page navigation. All state feedback is available without colour or motion.

**X10. Wording.** Everyday words first, the engineering term second. One idea per sentence. No audit, build or model jargon on learner screens (master U8 copy standard).

## 4. Experiment tab

**V1. Purpose.** Build the idea on a clean schematic. One screen, one mechanism, one thing to move, one sentence that says what just happened `[New]`, built on the source rule of one large recognisable mechanism with only the controls needed `[Source]`.

**V2. Screen anatomy, top to bottom.**

1. Activity row: two or three plain names. Choosing one replaces the model in place; variants are selected within the activity, not extra tabs.
2. Instruction: one sentence that names the handle.
3. Canvas: most of the screen; 2D engineering schematic.
4. Observation: one sentence in a fixed place, shown after the action.
5. Controls: Play/Pause, Reset this, one activity-specific action, More and named Next (at most five in total). Where Play is not relevant, omit it. Additional presets or optional machine links belong inside More or replace the activity-specific action.

**V3. One handle.** One highlighted drag handle at a time, with a static "Drag me" cue until first use. Forbid displacement outside the constraint by projecting to allowed motion or stopping at the valid limit, with a short reason; do not imply elastic spring-back. For multiple independent coordinates, select or focus one handle at a time, with equivalent buttons and keyboard access.

**V4. Two distinct actions.** M02 "Hold this input" temporarily fixes one independent generalized coordinate on the current branch, not an arbitrary whole link. M03/M04 "Fix this link" changes the reference ground while preserving chain topology and link identities. Offer explicit selection and Undo/Reset; do not conflate these operations. Exact admissibility, branches and source mapping belong to the topic SSOT (OI-07).

**V5. Time without graphs.** For M05 and Scotch yoke, show equal-time marks only during a qualified constant-input-speed cycle, with cutting/return text and filled/hollow marks where relevant. Manual dragging is not a timing measurement. Show essential timing or displacement comparisons after the action; detailed plots and equations are optional.

**V6. More.** Numbers, the equation, "Why?" and the detailed quantity table open on request and close again. On narrow screens they open below the canvas, never over the mechanism.

**V7. 3D in this tab.** 2D is first (master U2). Optional paused spatial views clarify cylindrical, screw, spherical and planar pairs in M01 and the exploded Oldham coupling in M06. Ordinary planar pairs remain 2D; no separate 3D learning stage.

**V8. Activity count.** At most three core activity groups per topic. The 37 named activities in SR-03 map to 20 proposed groups in sections 6 and 6A. Retained and merged activities remain in scope; supplementary or deferred activities are explicitly marked. This is inventory reconciliation, not proof of approved syllabus coverage (OI-14, OI-16).

## 5. Plant visit tab

**PV1. Concept.** One optional virtual industrial visit, eight proposed stations in chapter order `[New]`; station 1 is deferred (section 6, M01). Students may enter any approved station directly or skip the visit. Watch a recognisable machine work, look inside, change one part and see the outcome. A simple station selector is sufficient; a fully modelled factory is not required.

**PV2. Station loop.** The following six moments describe a suggested experience, not six compulsory steps. Direct access to the schematic and optional what-if changes remains available; never gate the next learning section on the loop.

| Step | Learner does | Screen shows |
|---|---|---|
| Arrive | Nothing | Station opens paused; one sentence says what to notice. Optional camera transition only after navigation action. |
| Watch | Presses Play | The machine runs slowly |
| Look inside | Presses X-ray | Casing fades; the mechanism stays in consistent colours. Schematic inset available on request. |
| Change | Picks one what-if card | The change is applied to the machine and the schematic together |
| Outcome | Watches | One sentence states the result and the reason |
| Take away | Reads | One take-away sentence and named next step; optional completion record. |

**PV3. Screen anatomy.** One dominant station view, one instruction, up to three what-if choices and one outcome line. A synchronized schematic inset is optional (closed on entry); it replaces or accompanies the model only on request. Default controls: Play/Pause, Reset station, X-ray, More, Next (five total); map, pass, detailed views and Open the schematic may be accessed in More or replace an action. The direct Experiment tab link remains available. Window controls (owner request, 17 December 2026): where the choice panel floats over the stage it has Move (mouse, touch, arrow keys; Home puts it back) and Hide, and a Parts and choices button, with Undo, stands in its place while it is hidden; Labels shows or hides the leader-line labels. These are display chrome on top of the five default controls: they never change the model, Move and Hide are absent on a phone and in the still-image view, and the e2e bound on visible controls is 12 (one more per station for the Look around switch, PV4; the on-screen view buttons appear only while it is on). Title bars and status pills over the stage were removed on 17 December 2026 (owner request to reduce text): the page heading, the Labels chips and the notes in More carry that content.

**PV4. Guided camera.** No free walking, avatar or panning. Station changes default to a direct cut; a short optional camera transition is permitted after explicit navigation, and reduced motion always uses a cut. Limited orbit/zoom and named viewpoints (Whole machine, Mechanism, Detail) are optional and discoverable; keep the machine in frame. Camera state never affects the model or records (U7). **Look around (owner request, 17 December 2026, preview only):** the prohibition on panning above is relaxed to a limited move. Every Plant station has a "Look around" switch, off by default, so the page scrolls and the picture stays as the lesson frames it. On, the learner turns (mouse drag, one finger), zooms (wheel, pinch) and moves (right-drag, two fingers) with three.js's own OrbitControls (no new dependency), or uses on-screen buttons (turn, tilt, zoom, Reset view) and the keys while a button has focus (arrows turn and tilt, Shift with arrows moves, plus and minus zoom, 0 or Home resets). Limits (`src/shared/plant/camera.ts`): 40 degrees either way, 25 degrees above the home height and nothing below it, half to 1.3 times the home distance, and a box of 4 by 3 by 3 units (100 mm each) for the look-at point, so the machine cannot be lost. The rendered room is one picture made for the home camera, so once the camera leaves home it gives way to a plain grey and the lighting stays live; Reset view, or switching the look-around off, brings the room back exactly. The part names follow the camera and stand at their parts without leader lines. The camera never changes the model, the guess, the records or the outcome line.

**PV5. What-if choices.** Each changes one element: part size, added/removed part, grounded link or direction. Plain names, optional guess, model-computed outcome and one-sentence reason. Cases must be approved and have explicit validity/status behaviour; an unassemblable demonstration shows rejection, not fictitious motion. Discrete choices, no free sliders in this tab.

**PV6. Direct selection.** Tapping a part names it and gives its one-line role, in the Concepts wording. Where a part has what-if options, the same tap offers them.

**PV7. X-ray.** X-ray, cutaway and exploded views are display choices and are labelled as such (master U7). They never change the model.

**PV8. Map, pass and report.** A simple map or ordered station list shows the eight proposed stations and which are available. The optional pass shows completion from X6; the optional visit report records actual changes and outcomes for print/export under E2. Both are closed by default; defer their full presentation until the pilot shows value. Learners can leave and resume at the same station.

**PV9. Fallback ladder.** Learning must be complete at every rung (master U7).

| Rung | When | What the learner gets |
|---|---|---|
| Full | WebGL 2 available and the device meets the measured budget | Full station |
| Light | Below the budget | Lower-detail model, simpler lighting |
| Poster | No WebGL, context lost, asset failure, or learner choice | Still images of the machine with the X-ray overlay, the live schematic, the same what-if cards and outcomes |

The rung is chosen from measured capability, not from a guess about the device. The learner can switch down at any time. No learner state is lost on a switch.

**PV10. Loading.** The station selector and each machine load lazily and separately. A shared floor or bay shell is optional. The shared lighting setup (R5) is required and loads with the first station opened. A 2D-only visit to any other tab requests no 3D code or asset (U7).

**PV11. Engineering visual quality.** A station is accepted only when R1–R8 pass review. Recognisable, technically faithful models take priority over photorealism. Two rules are firm for every hero machine (owner decision, 15 December 2026): real part shapes (R3) and shared environment lighting (R5). Other visual refinement is optional and must not obscure the mechanism or exceed the approved device budget.

| ID | Requirement |
|---|---|
| R1 | Reference: the machine is modelled from a named reference (dimensioned drawing, measured machine, CAD, or approved figure) recorded in the source register. A representative machine is labelled representative; no maker's name or logo without permission. |
| R2 | Skeleton first: the asset is built around the topic model's joint axes and link lengths. Mesh anchors match model joints within the tolerance the topic SSOT sets (master U7). |
| R3 | Form (firm): real part shapes with correct functional interfaces, slideways and supports, modelled from the reference. No box or cylinder primitive standing in for a complex part. A primitive is acceptable only where the real part has that shape, for example a plain shaft. Bevels, fasteners and guards where they aid recognition. |
| R4 | Materials: restrained, distinguishable surfaces; PBR and material-class appearance preferred if useful. Surface wear, scratches and photorealistic textures are optional, not acceptance gates. |
| R5 | Light (firm): one lighting setup shared by all stations, with image-based environment lighting from a locally bundled, rights-cleared environment map, and tone mapping. Neutral and readable; no distracting shadows. |
| R6 | Setting: neutral background or restrained plant context; no decorative clutter or moving background. Full workshop scenery is deferred. |
| R7 | Motion: every moving part is driven by the model. Secondary effects (for example chips on the cutting stroke `[New]`) are labelled illustrative. |
| R8 | Sign-off: compare with the approved reference drawing, CAD or photographs as applicable; faculty and owner sign off recognition, part identity, kinematic fidelity and clarity, recorded with asset version. The owner also confirms the station is clearly better than the rejected shaper prototype (SR-09). No photorealism requirement. |

**PV12. Asset format and provenance.** Prefer glTF 2.0 binary for 3D; named nodes match model link IDs. Use suitable PBR or simple materials; compression and levels of detail only if justified by measured performance and approved security policy. The environment map of R5 is an asset under this rule. Preserve the prior pipeline as options, not mandatory dependencies. Every asset records author, source, licence, public repository/static-host redistribution permission and file hashes. Without clear rights, do not commit to any branch (A1, D2; AGENTS rule 5). No proprietary CAD or modelling licence is available to the project (owner, 15 December 2026), so every hero machine is built in code or with free and open-source tools. A third-party model, texture or environment map is admissible only under CC0, public domain, CC BY, MIT, Apache-2.0 or BSD terms, with its notice on the licences page; NonCommercial, NoDerivatives, ShareAlike, unclear terms and manufacturer or marketplace CAD with restricted redistribution are not admissible. The licence is verified on the source's own page at intake and recorded with the asset; it is never assumed from the site's reputation.

**PV13. Hero exhibit first.** Each station starts with one approved hero. Further exhibits follow only after R1–R8 and student evaluation. An approved schematic or static cutaway may deliver the learning objective without a detailed 3D asset.

**PV14. Truthfulness.** The station shows an idealised kinematic model inside a realistic body. It makes no claim about loads, clearances, wear, collision, cutting physics or manufacturability (master P1, U7).

**PV15. Teaching loop (plant grand plan section 2, owner request of 17 December 2026, preview only).** A station after the shaper pilot follows one loop. (1) One sentence on arrival asks what the learner will find out. (2) An optional guess from at most three discrete options, never marked in colour or score, locked once the test is done. (3) One hands-on action, with the model owning every pose (X3). (4) One outcome line from the topic model that says what happened and whether the guess matched. (5) A short reason built from the same numbers, with the equation on request. (6) After the station's cases are done, one "What did you learn" line that states the topic take-away and keeps its caveat, marked draft until faculty approve the wording. The loop adds the guess and the learned line to the PV3 anatomy without adding a default control: the guess options sit in the choice panel, and the learned line is text. The shaper keeps its pilot pattern until a later pull request moves it to this loop.

## 5A. Chapter summary page

Owner decision of 15 December 2026 (section 9A, item 9). The page ties the eight topics together. It is deliberately small.

**CS1. One page, not a topic. Superseded for the preview draft by 5A.1 (owner request of 18 December 2026): the summary is now the topic M09.** One page per chapter at the proposed route `#/chapter/M` (AM-17). It has no six-tab structure, adds no catalogue entry and leaves the 52-topic and 312-route counts unchanged. It is reached from the Mechanisms family in the catalogue and from the named Next step of the last released topic's Recap.

**CS2. Three parts only, in this order.**

| Part | What the learner does | Built from |
|---|---|---|
| Chapter map | Reads one take-away sentence per topic and can open any topic | The approved take-away of each topic SSOT |
| Full plant walk | Visits the approved stations in chapter order with one Next station control | The same stations, cases, what-if choices and records as each topic's Plant visit |
| Spot the mechanism | Sees one station machine, picks the chain and the fixed link from a short list, reads one sentence of explanation | One item per topic, authored and approved in that topic's SSOT |

**CS3. No second build.** The full walk plays the existing stations. It adds no machine, asset, model, what-if or camera path of its own, and a station behaves identically whether opened from its topic or from the walk. PV1 to PV14 apply unchanged, including direct cuts by default (PV4) and the fallback ladder (PV9). The learner can leave and resume at the same station.

**CS4. No new content.** The page shows only content already approved in topic SSOTs. Topic SSOTs own the take-away sentences and the Spot the mechanism items (C0.4). The page states no fact of its own.

**CS5. Unmarked.** Spot the mechanism has free retry and no score, timer or record of right and wrong (X7). Marking stays in each topic's Assessment.

**CS6. Honest availability.** A part appears only when it has at least two approved entries; otherwise it is absent, not a placeholder (master A3). Unreleased topics appear on the map as a title with "Coming soon" and no content.

**CS7. Clutter.** X1 applies. The page has no dashboard, progress chart, certificate or chapter score. The one progress indication of X6 is enough.

**CS8. Other chapters.** This file governs Chapter 1 only. Whether every chapter gets a summary page is a master decision (AM-17). A chapter without stations would have the map and Spot the mechanism only.

### 5A.1 Owner request of 18 December 2026: the summary is a topic, M09 (preview only, DRAFT, nothing approved)

The owner asked for one final topic in Chapter 1, named appropriately, that summarises all the topics, with "the same tab arrangement" as the other topics, each of the six tabs summarising the matching tabs of M01 to M08, and with the plant visit combined into one visit for the whole chapter. This replaces CS1 and the "no catalogue entry" part of CS1, and so the "one page" form of 5A. What changes and what does not:

- **Topic.** M09, "Chapter summary: mechanisms at work", family Mechanisms, after M08 in `TOPICS.md`. The catalogue is 53 entries and the section routes are 318 (53 × 6). The master still says 52 and 312 (U1, U2, STATUS baseline table); the change to the master is a PROPOSAL for the owner (AM-17 amended: a chapter summary topic per family, not a page). Until the master is amended, M09 is listed in the preview build only (`REVIEW_AUTHORIZED`); production offers no draft topic. The proposed route `#/chapter/M` is not built.
- **Six tabs, each a summary of the same tab in M01 to M08** (CS2's three parts become tabs): Overview is the chapter map (one take-away per topic, the CS2 "chapter map"); Concepts gives, per topic, what it explains (the objective above) and its rule; Experiment lists the eight experiments with links to the topic experiment and its station; Solved problems and Assessment list what each topic has written and link to it; Assessment also holds "Match the machine to its idea" (CS2 "Spot the mechanism", reshaped: eight items, one per topic, unmarked, free retry, no score, no timer, no record, CS5, X7); Recap is one card per topic with key idea, rule and station.
- **Plant visit link (Experiment tab, `sub=plant`) is the full plant walk** (CS2 "full plant walk", CS3): a floor map of stations 1 to 8 with a tick per station, any station can be opened and Next station follows the order 1 to 8, and the station shown is the component the topic itself opens, reading the same session (CS3: no machine, asset, model, what-if or camera path of its own). Only one station is mounted at a time and nothing is fetched before a station is opened, so each station keeps the cost that `verify-dist` measures for it (2 MiB cap, AM-10); a learner who walks all eight downloads each station once, one after the other, never together. A tick means the station's own "What did you learn" line was reached (PV15). The shaper (station 5) has no such line yet (pre-PV15), so it ticks as "Tried" once the crank has been turned or a what-if chosen. The station's own links ("Open the 2D experiment", "All plant stations", "Next: Solved problems") leave the walk for the topic, as they do everywhere; the walk adds Next station.
- **CS4 holds.** The summary states no fact of its own. Take-aways and objectives are the `[New]` and `[Source]` lines of section 6; each rule and each "what the station shows" sentence is checked by a unit test against the station or model that computes it. All wording is draft, faculty review pending (OI-18).
- **CS6 does not hold as written.** CS6 says a part appears only when it has at least two approved entries. Here a tab that a topic has not written (M02 to M08 have written the Experiment and the Plant visit only; M01 has written all six) shows one line, "Not written yet in this topic", and a link only where the topic has the tab. No placeholder content is made up. The line goes when the topic writes the tab. Faculty or the owner may prefer to hide the tab until at least two topics have written it.
- **Open (owner or faculty):** the name; whether the end check may ever be scored; take-away and rule wording (OI-18); the master amendment; whether the catalogue page should list M09 apart from the eight topics; whether the home and sidebar "Virtual plant visit" entries should open the walk (they still open station 1 and the station map; the map links to the walk).

## 6. Topic register

For each topic: the objective, the Experiment activities, the station, the what-if cards and the take-away. Topic SSOTs turn these into exact content. Visualisation policy is per surface (AM-07): Experiment is `2d-primary` for M01 and M06 and `2d-only` otherwise; Plant visit is `3d-primary` with the Poster rung as the accessible alternative.

### M01 (1.1) Links, joints and constrained motion

- Objective `[Source]`: recognise a link, a joint and the motion a connection permits, from familiar objects before formal terms.
- Experiment `[New]` merge of `[Source]` activities: Try a joint (pin, slider in guide, round shaft in hole, bolted; "More joints" opens screw, ball and planar pairs in a small 3D view), Keep it in contact (cam and spring-loaded follower, spring on and off), Name the parts (tap a link or joint on a working mechanism). `[Notes]` supports turning, sliding, screw, cylindrical, spherical and planar pair terminology; distinguish fixed connection from a movable pair. Add the source-based lower/higher pair and constrained-motion distinctions as contextual explanations; exact contact illustrations require review.
- Station 1, Assembly line: **deferred, no station at first release** (N8). A demonstration bench would repeat "Try a joint" in 3D and is not a real machine. Candidate machines for a later station: engine connecting rod and windscreen wiper `[Source]`; spring-held IC engine valve `[Notes]`, exact cam and valve-train geometry `[Verify]`. A later station uses a real machine, preferably the station 4 engine cutaway once its model is approved (OI-09, OI-11).
- Contrasts `[New]`, shown in the Experiment tab until a station exists: replace a pinned pivot with a rigid connection (two parts act as one link); remove shaft collars (independent slide and turn, subject to remaining constraints `[Notes]`); remove the follower spring (contact may be lost under specified closing-force/contact assumptions, not necessarily immediately). If only kinematics is available, present the no-closing-force case as an explicitly labelled conceptual comparison, not a dynamic prediction.
- Take-away `[New]`: a joint is defined by the motion it allows.
- Open: the existing M01 topic SSOT and lesson cover six ideal joints with four objectives `[Repo]` and predate this structure; reconciliation is required (OI-10). A model with a ternary or quaternary link has no source geometry `[No source]`. "Name the parts" needs a linkage model owned by a later topic (OI-09).

**Pilot Plant station decisions (17 December 2026, owner "proceed with next station", preview only, DRAFT, nothing approved).**
- Station built: station 1, Assembly line, as a draft that reverses the "deferred, no station at first release" line above (N8) at the owner's word of 17 December 2026 that both station 4 and station 1 are to be implemented. N8's reason (a bench that repeats "Try a joint" in 3D is not a real machine) is met by using a real machine: the station 4 engine, drawn by station 4's own scene and assets (no new rendered files).
- Joints (proposal, OI-09, OI-10, OI-11): crank pin (crank and connecting rod), piston pin (rod and piston), piston in its cylinder (piston and frame). The main bearing is not offered (it repeats the crank pin). Joint kinds come from the M01 model (revolute, prismatic); the motion of each joint comes from the M04 slider-crank model (crank 40 mm, rod 140 mm `[Source]`, in line).
- Loop (PV15): choose a joint, guess how its two parts can move relative to each other (only turn, only slide, or both; optional), turn the crank or press Play, read the outcome (the relative turn in degrees and the relative slide in mm over one crank turn, and the M01 pair with its freedoms and restraints), open Show the joint type (name, allowed motion, 6 minus freedoms). What did you learn appears after all three joints.
- Not done: a rigidly bolted joint (two parts acting as one link; the M01 model has no zero-freedom pair), the cam and spring follower, the windscreen wiper, "Name the parts" (OI-09), faculty review (OI-08), real-device frame rate (OI-12), force or speed of any kind (PV14).

### M02 (1.2) Mobility and mechanisms

- Objective `[Source]`: count links and joints correctly, determine nominal planar mobility and explain what the number means.
- Experiment: How many hands? (hold independent input coordinates on a valid branch; triangle, four-bar, five-bar and braced four-bar) `[Source]` models, `[New]` gesture; Count it (links and joints, including the frame and shared pin; equation on request) `[Source]`.
- Station 2, Fixture bay. Setting `[No source]`; the models are `[Source]`. Hero `[New]`: pin-jointed frames on a fixture table.
- What-if `[New]`: add a diagonal brace to a four-bar (n = 5, j₁ = 6, F = 0 `[Checked]`); add a fifth bar (n = 5, j₁ = 5, F = 2 `[Source]` `[Checked]`); join three bars at one pin (counts as two joints `[Source]`). Treat counts as nominal for ordinary independent planar constraints; three links sharing one pin contribute two equivalent binary joints, not two physical pins `[Notes]`.
- Take-away `[New]`: mobility is the number of independent inputs needed.
- Open: the caveat that counting can fail for special geometry must stay visible `[Source]`.

**Pilot Plant station decisions (17 December 2026, owner request "start with the first station", preview only, nothing approved).**
- First station built: station 2, Fixture bay. Station 1 is deferred above (N8), so this is the first station on the map that can be built. The owner can reverse the choice.
- Hero and setting: a generic fixture table with an upright tooling plate on which pin-jointed frames are mounted. Setting `[No source]`, shapes `[Source]` as above. The rig is built from the M02 model's own cases: four-bar (F01), the same with a diagonal brace pinned at B and D (local case E4) and the five-bar (F02). Poses are the Experiment's (`mechanisms.ts`); nothing is solved in the renderer.
- Loop (PV15): guess how many hands (0, 1 or 2, optional), move each hand (or push a rigid frame), read the outcome line and the comparison with the four-bar (one more bar adds 3, joints take away 2 each: 1 + 3 - 4 = 0 with the brace, 1 + 3 - 2 = 2 with the fifth bar), open Count it for the counts and the equation. When all three frames are tested a "What did you learn" line gives the take-away `[New]`: mobility is the number of independent inputs, or hands, needed to fix every bar.
- The one hands-on change is the frame itself (three choices, X1), as the SSOT what-ifs say: add a diagonal brace, add a fifth bar. The third what-if (three bars at one pin, counted as two joints) is shown by the brace's pins B and D, ringed while Count it is open.
- Wording is draft, from counted values only. The caveat that counts are nominal stays in Count it and in More.
- The frame and hand angles are held in one session shared with the 2D Experiment (N6): the Experiment opens on the frame the station left.
- Not done: part picking (the bars are labelled, not selectable), a Whitworth or other exhibit, faculty review (OI-08 covers the setting), real-device frame rate (OI-12), and the 37-to-20 mapping.


### M03 (1.3) Four-bar chain and inversions

- Objective `[Source]`: explain how four links transmit motion and how link lengths and the fixed link influence behaviour.
- Experiment: Turn the crank (30, 60, 70, 80 mm `[Source]`; 30 + 80 = 110 < 130 `[Checked]`), Fix a different link (double crank, crank-rocker, double rocker `[Source]`), Change a length (Grashof 30/60/70/80 and non-Grashof 40/50/60/80 `[Source]`; change point 40/60/60/80 `[No source]`).
- Station 3, Locomotive shed and beam engine house. Beam engine (crank-rocker), locomotive coupling rod (double crank) and Watt's indicator (double lever) are named in the notes `[Notes]`; earlier locators `[Repo]`. Recommended hero `[New]`: beam engine, an ordinary crank-rocker like the Experiment tab's opening case. The locomotive coupling rod is a later exhibit: with equal cranks and rod equal to frame it is a change-point linkage (for example 30 + 200 = 30 + 200 `[Checked]`), so under this file's own rule its motion pauses at branch ambiguity twice per turn unless an approved way through the dead centres is modelled (OI-11). The first-release what-if is the beam engine crank-length change below; the two locomotive what-ifs follow with that exhibit.
- What-if `[New]`: unequal cranks 30 and 40 mm with 200 mm frame and rod (230 < 240, so only the 30 mm crank turns fully `[Checked]`); coupling rod shortened to 190 mm with equal 30 mm cranks (230 > 220, no link turns fully `[Checked]`); beam engine crank length changed within the Grashof range. These are nominal ideal four-bar classifications; confirm continuous motion on the chosen assembly branch. Unequal cranks do not prove a real locomotive jams; the linkage cannot maintain both-wheel full rotation in the specified ideal case.
- Take-away `[New]`: link lengths decide which links can turn fully.
- Open: application classes are named in SR-01 under "Inversions of Four Bar Chain" `[Notes]`; exact persistent link mapping and figures remain `[Verify]`. The notes explicitly identify equal locomotive cranks `[Notes]`; the earlier proposal reports a parallelogram `[Repo]`. Verify ground/rod equality against the figure; do not use a unique-shortest rule for the equal-length special case. Change-point motion must pause at branch ambiguity. M03 topic SSOT was reported drafted against master v0.4 and needs reconciliation.

**Pilot Plant station decisions (17 December 2026, owner "go" after the 12:33Z requests, preview only, DRAFT, nothing approved).**
- Station built: station 3, Locomotive shed and beam engine house, the beam engine as an ordinary crank-rocker only (grand plan row E). The locomotive coupling rod and Watt's indicator exhibits are not built. Built as a draft like station 4 although OI-02, OI-06 and OI-11 are open: every value or choice that is not in the sources above is marked as a proposal in the station's More and in the topic SSOT 2B.
- Mapping (proposal, OI-02): crank OA 30 mm, rod AB 60 mm, beam DB 70 mm, frame OD 80 mm, the crank as input and the beam as the output rocker. Only the lengths 30, 60, 70, 80 mm are `[Source]` (30 + 80 = 110 < 130 `[Checked]`); which of the 60 and 70 mm links is the rod and which is the beam is the agent's choice. The other choice (rod 70, beam 60) was not built.
- Hero and setting: a generic teaching beam engine (bedplate, samson post, round crank housing), drawn 10 times life size, in the same building as the other stations. Setting `[No source]`; no named engine.
- Loop (PV15): guess whether the crank turns all the way round (optional, two choices), turn the handle or press Play, read the outcome (the beam swing in degrees for a turning crank; for a crank that cannot turn fully, how far it swings and that it stopped where the rod and beam line up), open Show the rule (the path of the crank pin on the engine, the model's classification, shortest plus longest against the other two). Cranks: 30 mm (start, `[Source]`), 40 mm (proposal, still turns fully, beam swing larger), 60 mm (proposal, 60 + 80 = 140 > 130, no link turns fully). The borderline crank (50 mm, 50 + 80 = 60 + 70) is NOT shown: the linkage can pause or take either branch there (see the Open bullet above).
- A crank that cannot turn fully stops AT the model's limit and cannot be dragged across the gap: the crank moves the way a real crank does, by the short way within the part of its range it is connected to.
- The station's crank is not shared with the 2D Experiment (its length sets and fixed links differ); stated in More.
- Not done: faculty review (OI-08), real-device frame rate (OI-12), the 40 and 60 mm values and the link mapping (OI-02, OI-06), the hero machine (OI-11), "Fix a different link", the locomotive coupling rod, force or speed of any kind (PV14).

### M04 (1.4) Single-slider crank inversions

- Objective `[Source]`: understand conversion between rotation and reciprocation and how grounding different links changes the mechanism.
- Experiment: Turn the crank (r = 40 mm, rod 140 mm, stroke 2r = 80 mm `[Source]` `[Checked]`; r = 30 `[Source]`, r = 50 `[New]`), Fix a different link (reciprocating engine, rotary engine, oscillating-cylinder engine, pendulum or hand pump `[Source]`). Include dead-centre and stroke comparison inside Turn the crank. Historical Gnome rotary, oscillating-cylinder and pendulum/Bull engine are explicitly named in SR-01 `[Notes]`; hand-pump model needs its own approved mapping.
- Station 4, Engine and pump house. Machines: single-cylinder engine cutaway, hand pump, oscillating-cylinder engine `[Source]`; named pendulum/Bull and oscillating-cylinder examples `[Notes]`. Recommended hero `[New]`: single-cylinder engine cutaway; reusable as a secondary exhibit for M01 if approved.
- What-if `[New]`: longer crank (stroke is 2r for a fully rotating inline slider-crank); rod shorter than crank (full rotation unavailable, some assemblies may remain feasible; reject impossible configurations); ground another chain link (display the corresponding approved ideal inversion, not a literal conversion of the same physical engine into a pump `[Verify]`).
- Take-away `[New]`: same chain, different fixed link, different machine.
- Open: SR-01 names pendulum/Bull engine (source link 4 fixed), oscillating-cylinder engine (source link 3 fixed), and historical Gnome engine (source crank link 2 fixed) `[Notes]`. These source labels are not universal IDs; verify against each figure and establish the common chain mapping before captions or model use. The Gnome is not a Wankel.


**Pilot Plant station decisions (17 December 2026, owner request "implement any order", preview only, nothing approved).**
- Station built: station 4, Engine and pump house, in-line slider-crank only (grand plan row C). Order of stations is the agent's choice under the owner's words of 17 December 2026; station 1 stays deferred (N8).
- Hero and setting: a cutaway single-cylinder teaching engine on a pedestal, drawn 2.4 times life size, in a generic engine house. Setting `[No source]`, shapes `[Source]` as above; no named engine. The mechanism is the M04 model's frame-fixed chain (crank OA, rod AB, slider B on a guide through the crank pivot); nothing is solved in the renderer.
- Loop (PV15): guess the stroke (1, 2 or 3 crank lengths, optional), turn the handle or press Play until both ends of the travel have been seen, read the outcome line and the comparison with the 40 mm crank, open Show the stroke for the markers and the equation. When 30, 40 and 50 mm are all tested a "What did you learn" line gives the take-away `[New]`: the stroke is twice the crank length.
- The one hands-on change is the crank length (three choices, X1), as the SSOT what-ifs say: a longer crank. The rod-shorter-than-crank what-if and the offset guide are not shown (the model supports them; the UI does not offer them, as in the Experiment). "Ground another chain link" is not built (OI-02).
- Wording is draft, from model numbers only; no force, pressure, speed or load is shown or implied (PV14). The 50 mm crank is a proposal (OI-06) and is marked as such in More.
- The crank length and angle are held in one session shared with the 2D Experiment (N6).
- Not done: "Fix a different link" and the hand pump and oscillating-cylinder exhibits, faculty review (OI-08 covers the setting), real-device frame rate (OI-12), and the 37-to-20 mapping.

### M05 (1.5) Quick-return mechanisms

- Objective `[Source]`: explain why a reciprocating tool can return faster than it cuts and calculate the cutting-to-return time ratio.
- Experiment: Crank and slotted lever (teaching preset centre distance 200 mm, r = 100 mm, 240°/120°, ratio 2 `[Source]` `[Checked]`; presets r = 80 and 120 mm give 1.71 and 2.39 `[New]` `[Checked]`). SR-01 Problem 1 has AC = 300 mm, CB1 = 120 mm `[Notes]`; ideal ratio ≈ 1.71 `[Checked]`, separate from the 200 mm preset. Whitworth: earlier sketch 210°/150°, ratio 1.4 `[Source]` `[Checked]` is an unqualified illustration, not the note solution. SR-01 Problem 2 gives CD = 50 mm, CA = 75 mm, PA = 150 mm and PR = 135 mm `[Notes]`; for these givens the standard Whitworth construction gives cos(β/2) = CD/CA = 50/75, β = 96.38°, time ratio (360° − β)/β = 2.735 `[Checked]`, subject to the figure review in OI-05; verify the original geometry, extreme positions and stroke independently.
- Station 5, Machine shop. Recommended hero: shaping machine with crank and slotted lever `[Source]` `[Notes]`. Whitworth is used in shaping and slotting machines `[Notes]`; the particular second exhibit and geometry require approval.
- What-if `[New]`: reverse the ideal constant-speed input (slow and fast directional strokes exchange; no claim that a real tool cuts backwards); longer crank r = 120 mm (ratio 2.39 at d = 200 mm, stroke change subject to verified complete linkage); shorter crank r = 80 mm (ratio 1.71 at d = 200 mm). Same distance in both directions for a given case. Stroke magnitudes depend on ram linkage and geometry.
- Take-away `[New]`: equal distance, unequal time; turning direction matters.
- Open: the Whitworth source description and numerical givens are available `[Notes]`; the earlier sketch was derived separately. Verify figure, full-cycle behaviour (the notes describe the slotted bar as oscillating), cutting convention, ratio and effective stroke before use. Existing shaper prototype is a geometry reference only; it fails R3 and R5 as built.

**Pilot decisions (16 December 2026, under the owner's delegation of that date; preview only, nothing approved).**
- Pilot machine: a generic shaping machine, no maker or model named (no rights issue from a brand). Mechanism: crank and slotted lever only; the Whitworth sibling follows after the pilot.
- Pilot preset: d = 200 mm, r = 100 mm, L = 180 mm (slot pivot to rod pin), rod 270 mm, 30 rpm. This keeps the chapter's teaching preset (r = 100 mm, 240 degrees cutting and 120 degrees return, ratio 2 `[Source]`) and takes L and the rod length from the draft M05 fixture F-C2 (`authoring/m05`, commit 1470d2a) `[Repo]`. What-ifs keep the same L and rod: r = 80 mm (ratio 1.71) and r = 120 mm (ratio 2.39), checked by the model tests; rod 1.1 to 3 times L holds for all three.
- Model: `topics/M05-quick-return-mechanisms/model.ts`, ported from the draft SSOT section 2 (equations only, not the 900 KB fixture files) and tested against the independent Python cross-check rows F-C0 to F-C5 and F-C8 (`tests/reference-csl.json`, provenance in the file). Reference check is analytic and reproducible; it is not faculty approval.
- Reference machine and reference devices (OI-11, OI-12): still open. The pilot uses a code-built generic shaper; any claim about a named real machine waits for a source. The earlier textbook-style problem numbers (d = 300, r = 120, ratio 1.71) stay as Solved-problem material and are separate from the preset above.
- Still open and marked so in the pilot: source rights (OI-14), the Whitworth stroke dimension (OI-05), faculty approval of every M05 figure and number.

**Pilot screen decisions (16 December 2026, step 2; preview only, nothing approved).**
- M05 joins M01 as an owner-authorised draft in the preview build only (`REVIEW_AUTHORIZED` in the catalogue generator). Production still lists no draft topic.
- Experiment "Try the shaper": one handle (driver angle), the crank-radius choice (100, 80, 120 mm), Play, Reset, More, Next. Equal-time marks appear only during constant-speed playback and clear on any manual drag (V5). The one number in the entry observation, the time ratio, is the X1 exception justified in the M05 topic SSOT section 2B. Other M05 sections say they are not written; no content is invented.
- The 3D Plant station, the what-if cards and the other topics are separate steps.

**Pilot Plant station decisions (16 December 2026, step 3; preview only, nothing approved).**
- M05 declares a Plant visit (`experiment?sub=plant`): one station, a code-built generic shaper (M05 topic SSOT 2C). No third-party asset, so PV12 needs no licence record.
- The three what-if cards are the crank radii already chosen for the pilot (80, 100 start, 120 mm); the outcome is the model's time ratio after one full turn.
- The station drives the crank clockwise so the cutting stroke is forward; the 2D Experiment keeps counter-clockwise. Open: reconcile.
- Open: R1 to R8 acceptance review, part tapping, schematic inset, still-image captures, real-device frame rate, reference machine (OI-11) and devices (OI-12).

**Plant visit entry points (16 December 2026, owner request after live review; preview only).** The owner could not find the tour: it was reachable only from the Plant visit tab of M05. Until the chapter summary page exists (section 5A), the visit is reachable from a home-page panel ("Start the plant visit"), a link on the catalogue page, a "Virtual plant visit" link at the top of the course sidebar and drawer, and a station map at `#/plant` (PV8) that lists the eight proposed stations in order with one open (station 5, Machine shop) and the rest "Coming soon". This is an interim departure from N7 (which links the Mechanisms family to the summary page instead); it is removed when the summary page is built. Production offers none of these (no station is eligible there) and `#/plant` is "Page not found" there.

### M06 (1.6) Double-slider inversions

- Objective `[Source]`: recognise how two sliding pairs can produce elliptical paths, reciprocation and rotary transmission.
- Experiment `[Source]`: **Elliptical trammel** (30 and 60 mm, axes 120 by 60 mm; midpoint draws a circle), **Scotch yoke** (r = 25 mm, stroke 50 mm; presets 15 and 35 `[New]`), **Oldham coupling** (offset presets `[New]`; optional 3D exploded view).
- Station 6, Drive line and drawing office. Machines: Oldham coupling between offset shafts, trammel `[Source]`; Scotch yoke application `[No source]`. Hero `[New]`: the Oldham drive line, whose sliding faces are genuinely three-dimensional.
- What-if `[New]`: increase parallel-shaft offset within an approved range (middle disc slides further; ideal output speed unchanged `[Source]`); set offset to zero (relative sliding ceases); move the trammel tracing point to the midpoint (circle `[Source]`); change Scotch yoke crank radius (inline stroke 2r, `[Source]`).
- Take-away `[New]`: two sliding pairs can trace, reciprocate or transmit rotation.
- Open: SR-01 asks for double-slider inversions and mentions elliptical trammels `[Notes]`, but no complete verified fixed-link mapping or detailed Oldham/Scotch yoke geometry was located in the introductory text. No inversion view until sourced. Oldham disc-centre circle diameter equal to offset remains `[No source]` `[Verify]`.

**Pilot Plant station decisions (17 December 2026, owner "ok proceed and implement the next task in production", preview only, DRAFT, nothing approved).**
- Station built: station 6, Drive line and drawing office, the Oldham drive line only (grand plan row F). The elliptical trammel and the Scotch yoke are in the 2D Experiment, not in the station; no inversion view (OI-03). Built as a draft like stations 3 and 4 although OI-03, OI-06 and OI-08 are open: every value or choice not in the sources above is marked as a proposal in the station's More and in the topic SSOT 2B. The agent chose it as the next station because its model and 2D Experiment already exist and it needs no new source (station 1 is deferred by N8; stations 7 and 8 have no model).
- Offsets: 10 mm (start) and 30 mm are the 2D Experiment's proposals (OI-06); 0 mm is the chapter's "offset zero" what-if.
- Hero and setting: a generic teaching drive line (motor flange on a back panel, input hub, middle disc, output hub, bolted rails), drawn larger than life, seen along the shafts, in the same building as the other stations. Setting `[No source]`; no named coupling.
- Loop (PV15): guess whether the output shaft turns at the same speed as the input (optional, two choices), turn the input shaft or press Play, read the outcome (the output shaft turned exactly as far as the input; how far the middle disc slid; the circle of its centre), open Show the circle (the path of the disc centre and its equation). The circle diameter equal to the offset stays `[No source]` `[Verify]`.
- Not done: faculty review (OI-08), real-device frame rate (OI-12), the 10 and 30 mm offsets (OI-06), the setting, the trammel, Scotch yoke and any inversion view (OI-03), force, torque, backlash or wear of any kind (PV14).

### M07 (1.7) Special linkages

- Objective `[Source]`: appreciate how link geometry can produce a desired path or mechanical behaviour. Enrichment.
- Experiment `[Source]` activities with `[New]` geometry: Toggle, Watt straight line, Steering (wheelbase 2.5 m, track 1.5 m, inner 45°, outer 32.0° `[Source]` `[Checked]`). Optional Peaucellier–Lipkin comparison has no source geometry `[No source]`. Recommended opening: toggle clamp, then path tracing and steering. Toggle principle is in SR-01 `[Notes]`; retain the optional exact straight-line comparison only after sourcing.
- Station 7, Vehicle bay and fixture shop. Machines: car steering, toggle clamp `[Source]`; Watt linkage application `[No source]`. Recommended hero `[New]`: toggle clamp. Source notes describe toggle principle `[Notes]`, not a qualified clamp CAD geometry.
- What-if `[New]`: both front wheels turned through the same angle (the wheel lines no longer meet at one turn centre); toggle started from a more bent position; Watt linkage swung beyond its useful range. Steering comparison is ideal Ackermann geometry, not a claim of exact behaviour for every physical linkage. Toggle observation concerns displacement transmission, not actual clamp force.
- Take-away `[New]`: geometry shapes the path and the motion transfer.
- Open: SR-01 contains the toggle principle and Watt's indicator mechanism `[Notes]`; the separate Watt straight-line geometry, Peaucellier–Lipkin and steering examples still require faculty-approved sources. Prior toggle and Watt dimensions have not been requalified. Opening toggle is recommended, not approved. Never infer actual output force or infinite force from kinematics alone.

**Pilot Plant station decisions (17 December 2026, owner: "think of best possible, intuitive, easy to understand ... implement with great detail" for the remaining virtual labs, preview only, DRAFT, nothing approved).**
- Station built: station 7, Vehicle bay and fixture shop, the toggle clamp only (grand plan row I). Watt straight line and steering are not in the station and not built (no approved source, OI-04). The model and the station logic were written for this station from textbook four-bar kinematics (circle-circle closure) and are checked against an independent 50-digit calculation; every dimension, the stop angle and the three handle windows are marked as proposals in the station's More and in the topic SSOT 2B.
- Hero: a hold-down hand toggle clamp on a bench, drawn larger than life. Setting `[No source]`; no named product.
- Loop (PV15): optional guess (where in the handle's swing does the jaw move most), move the handle or press Play, read the jaw travel along its arc from the model, test three windows of the handle's swing, open Show dead centre (the line angle, jaw rate per handle degree, the stop past dead centre, the equation). Only displacement is shown: the station never states or implies a clamp force (the chapter's "Never infer actual output force" rule and PV14).
- Not done: faculty review (OI-04, OI-06, OI-08), real-device frame rate (OI-12), Watt and steering, any force claim.

### M08 (1.8) Mechanism synthesis

- Objective `[Source]`: choose or construct a simple mechanism that meets a stated motion requirement. Enrichment.
- Experiment: **Find the pivot** (A₁(20, 0), B₁(20, 30), A₂(0, 20), B₂(−30, 20) mm; pivot (0, 0); 90° anticlockwise `[Source]` `[Checked]`), **Why there?** (perpendicular bisector construction `[Source]`).
- Station 8, Design office. Recommended hero `[New]`: a windscreen wiper design fixture (2D illustration sufficient initially); task: move a wiper between two set positions `[Source]`.
- What-if `[New]`: move the pivot (the blade misses the target by a distance shown in mm); show the centre lines (the correct pivot is where they cross).
- Take-away `[New]`: synthesis starts from the motion you need.
- Open: approved sources still required. Guided four-bar candidate and optional third-position activity are preserved in the inventory as supplementary, deferred pending validated cases `[No source]`. Meeting target poses is not sufficient: require branch-continuous, feasible motion through the intended interval; no claim about collision or manufacturability without a separate model.

**Pilot Plant station decisions (17 December 2026, owner: "think of best possible, intuitive, easy to understand ... implement with great detail" for the remaining virtual labs, preview only, DRAFT, nothing approved).**
- Station built: station 8, Design office, the two-position pivot case only (grand plan row J). Source case `[Source]` `[Checked]` as above (Case 1); Case 2 is a proposal. Guided four-bar synthesis and the third position are not built (no validated cases). The model and the station logic were written for this station from standard kinematics (perpendicular bisectors of the two moves) and are checked against an independent exact calculation.
- Hero: the windscreen wiper design fixture of the recommendation above, drawn as a tilted drawing board with a squared sheet, a blade, an arm and a peg, in a design office with a windscreen test rig behind. Setting `[No source]`; no named product.
- Loop (PV15): optional guess (how many peg positions can do it), pick a case, move the peg and turn the wiper, read how far each mark missed, find the peg that lands both marks, try one more, open Show the centre lines (both lines, the crossing, the equation). The "miss" the what-if asks for is shown in mm as the outcome line, equal at both marks because the blade always turns through the required angle.
- Not done: faculty review (OI-04, OI-06, OI-08), real-device frame rate (OI-12), direct drag of the peg in 3D, third position, four-bar synthesis, any claim about the sweep, collisions or manufacture.

## 6A. Activity inventory reconciliation

All 37 names from SR-03 Draft 1.0 are accounted for below. The 20 core groups are those in section 6 (3/2/3/2/2/3/3/2); the table is a faculty-review inventory, not an additional learner menu. Retained or merged does not mean scientifically qualified. Deferred activities remain in the backlog, and official syllabus coverage is not established.

### M01 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Pin joint — turn the link | Try a joint | Retained |
| Sliding joint — move along a guide | Try a joint | Merged |
| Cylindrical pair — slide and turn | Try a joint | Merged; spatial option |
| Spring-loaded follower — keep contact | Keep it in contact | Retained; contact assumptions |
| Find the links and joints | Name the parts | Retained; OI-09 |
| Other joint motions — short demonstrations | Try a joint | Merged; optional spatial variants |

### M02 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Triangle — try to move it | How many hands? | Merged |
| Four-bar — one input | How many hands? | Merged |
| Five-bar — two inputs | How many hands? | Merged |
| Count the links and joints | Count it | Retained |
| Shared pin — one location, two equivalent joints | Count it | Merged |

### M03 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Motion of a four-bar | Turn the crank | Retained |
| Fix a different link — inversion | Fix a different link | Retained |
| Change link lengths — motion type | Change a length | Retained |
| Trace a coupler point | Turn the crank | Merged; Show path |
| Motion limit and change point | Change a length | Merged; boundary preset pending |

### M04 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Crank and piston — motion conversion | Turn the crank | Retained |
| End positions and stroke | Turn the crank | Merged; radius presets |
| Reciprocating engine | Fix a different link | Merged; named application |
| Oscillating cylinder engine | Fix a different link | Merged; OI-02 |
| Rotary engine | Fix a different link | Merged; Gnome, OI-02 |
| Pendulum pump / hand pump | Fix a different link | Merged; OI-02 |

### M05 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Crank and slotted lever — watch a cycle | Crank and slotted lever | Retained |
| Compare cutting and return time | Crank and slotted lever | Merged; both model groups |
| Change the quick-return geometry | Crank and slotted lever | Merged; approved presets |
| Whitworth quick-return — compare mechanism | Whitworth | Retained; OI-05 |

### M06 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Elliptical trammel — draw an ellipse | Elliptical trammel | Retained |
| Scotch yoke — rotation into sliding | Scotch yoke | Retained |
| Oldham coupling — connect offset shafts | Oldham coupling | Retained; spatial option |

### M07 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Watt linkage — approximate straight motion | Watt straight line | Retained; OI-04 |
| Exact straight-line linkage — optional comparison | Watt straight line | Supplementary; deferred |
| Toggle mechanism — small output motion | Toggle | Retained; recommended first |
| Steering linkage — inner and outer wheel angles | Steering | Retained; OI-04 |

### M08 — earlier activities and proposed placement

| Earlier activity (SR-03) | Core group / location | Disposition |
|---|---|---|
| Two positions — find a pivot | Find the pivot / Why there? | Merged; bisector hint |
| Test the movement between targets | Find the pivot | Merged; test motion |
| Guided four-bar — improve a candidate | Optional extension (not a core group) | Supplementary; deferred |
| Third target — optional extension | Optional extension (not a core group) | Supplementary; deferred |

## 7. Source and evidence register

| ID | Item | Location | State |
|---|---|---|---|
| SR-01 | Lecture notes "tom notes mlm vs 10.10.docx" | Private attachment; repository hash locator reported in AUDIT_AND_MIGRATION.md and M03 SSOT `[Repo]`. Local SHA-256: ad3fe97fd102166b67148be17352c7974a603cc629395a76dcc2dd4251a094f5 | The quoted hash is identical to the repository record `[Repo]`. Text reported as inspected for revision 0.2: Kinematic Pair; constrained motions; pair classification; mobility; four-bar and slider-crank inversions; Problems 1–2; toggle. Source figure and solution verification, rights and faculty approval remain open. Problems 1 and 2 resemble standard textbook examples; see OI-14. |
| SR-02 | Content blueprint, Draft 1.0 | Project files (not in Git) | Unapproved draft; basis of `[Source]` tags |
| SR-03 | Experiment design book, Draft 1.0 | Project files | Unapproved draft; basis of `[Source]` tags |
| SR-04 | Visual booklet, 9 pages | Project files | States its diagrams are not validated engineering diagrams |
| SR-05 | Source-based experiment design deck, 8 slides | Project files | One mock-up per topic; differs from SR-03 in places |
| SR-06 | Redesigned Experiment-tab design book | Project files, `chapter1-experiment-design/index.html` | `[New]`; awaiting review |
| SR-07 | UX review and 3D proposal | Project files | `[New]`; awaiting review; superseded in part by this file |
| SR-08 | Plant visit redesign v2 | Project files | `[New]`; awaiting review; basis of section 5 |
| SR-09 | Shaper station prototype | Project files | Geometry reference only; rejected for visual quality |
| SR-10 | Topic catalogue `TOPICS.md` rev 0.3 | Repository | Planning list, not an approved syllabus `[Repo]` |

SR-01 is private; SR-02 to SR-09 were reported outside the public repository. No source text, image, CAD or private attachment may be copied into public Git or hosting without an explicit rights decision (P4, A1). Source locators are in the change log held in the project files; no source text or file is embedded here.

## 8. Open items

Each item blocks the work named in the last column until closed by the named party. An agent cannot close them.

| ID | Item | Needs | Blocks |
|---|---|---|---|
| OI-01 | Review SR-01 under private-source rules; file is accessible, text located. Verify figures, repository hash and approved use. Resolve apparent source wording issues (cylindrical/rolling pair and mobility-criterion notation) before teaching. | Owner | Only source-dependent claims and topic intake requiring those claims; do not block unrelated approved topics. |
| OI-02 | Confirm exact inversion-to-machine link identities and geometry against SR-01 figures; named classes/labels located in text. | Faculty | M03 and M04 Fix-a-link captions; stations 3 and 4 |
| OI-03 | Complete and approve fixed link mapping for each double-slider inversion; introductory notes mention the topic but do not establish this mapping. | Faculty | Any inversion view in M06 |
| OI-04 | Approve M07/M08 sources, especially steering, straight-line geometries and synthesis; toggle principle located in SR-01. | Faculty | All M07 and M08 content and stations 7 and 8 |
| OI-05 | Qualify Whitworth source Problem 2 figure, geometry, ratio and stroke; approve exact exhibit. Source numerical givens are available; ratio 2.735 computed under the standard construction (section 6, M05). | Faculty | M05 second activity and second exhibit |
| OI-06 | Approve or replace proposed values: M03 change point 40/60/60/80; M04 r = 50; M05 r = 80 and 120; M06 yoke radii and Oldham offsets; M07 toggle and Watt dimensions | Faculty | The presets and what-if cards that use them |
| OI-07 | Approve separate M02 independent-input hold and M03/M04 ground-link selection semantics. | Faculty | V4 |
| OI-08 | Approve station settings: fixture bay, exact valve-train geometry, particular Whitworth machine, Scotch yoke application and separate Watt linkage application. | Faculty | Those exhibits |
| OI-09 | Resolve cross-topic model ownership before use: prefer a topic-scoped static or approved existing shared primitive for early examples; shared planar primitive only with explicit governance/qualification. Reorder only by master amendment; no duplicate solvers. | Owner, science reviewer | Dynamic M01 part identification and M02 models dependent on later topics, and any shared engine exhibit. |
| OI-10 | Reconcile the M01 topic SSOT and lesson with this structure. Experiment reconciled in `development` on 15 December 2026 (M01 SSOT revision 0.5); "Name the parts", "Keep it in contact", the learning-map activities A001 and A003 and the X6 evidence mapping remain open | Owner, faculty | M01 gate |
| OI-11 | Approve the recommended hero exhibits in section 6 (station 1 deferred; station 3 beam engine). Asset source is decided: purpose-made models built in code or with free and open-source tools (section 9A, items 6 and 10); each asset still needs its provenance record (PV12). | Owner, faculty | All station asset work |
| OI-12 | Reference devices and the measured plant budget | Owner | PV9 rung thresholds; AM-10 |
| OI-13 | Whether WASM decoders for compressed glTF run under the D2 content security policy without relaxing it | Engineering check in real browsers | Asset compression choice |
| OI-14 | Official syllabus; rights and licence decisions. Includes a rights check on the lecture-note problems, which resemble standard textbook examples (master P4); learner content uses newly authored numbers until cleared. | Owner, institution | Any release (already open in master section 9) |
| OI-15 | Cam model ownership (C01) and contact assumptions; use a clearly labelled conceptual comparison if dynamic contact is not qualified. | Owner, science reviewer | That activity |
| OI-16 | Approve 37-to-20 mapping (section 6A), deferred content and actual syllabus coverage. | Faculty, owner | Final topic content freeze and chapter acceptance |
| OI-17 | Repository baseline. Done for this revision: HEAD, master clauses, gates, the M01 manifest and the dependency facts were read from the repository and the npm registry on 15 December 2026, and HEAD was unchanged at re-check. Remaining: repeat the check at the commit where a master revision is adopted. | Owner, engineering reviewer | Master and chapter adoption |
| OI-18 | Chapter summary: approved in principle as a page (section 9A, item 9; rules in section 5A); the owner asked on 18 December 2026 for a topic instead (5A.1, M09, draft). Remaining: each topic SSOT authors its take-away sentence and one Spot the mechanism item; the route needs AM-17. | Faculty for the items; owner for AM-17 | The chapter page |

## 9. Proposed amendments to master v0.9

This section is the plain list of where this file conflicts with or extends the master. Nothing here is in force until the owner merges master revision 0.10, which adopts AM-01 to AM-09, AM-11, AM-12, AM-13, AM-16 and AM-17 in the clauses its section 10 lists. AM-10 retains the current targets, and AM-14 and AM-15 propose no master change. The owner decisions on these amendments are in section 9A; each takes effect only through the approved master revision, recorded per P3.

| ID | Master clause | Today | Proposed | Kind |
|---|---|---|---|---|
| AM-01 | P2; README "Source of truth" | Exactly two normative types | Add a third: one optional chapter SSOT per family, at `chapters/<ID>-<slug>/SSOT.md`, with the precedence in C0.3 and the split in C0.4 | Conflict |
| AM-02 | A1 | Tree has no `chapters/`; no home for cross-topic plant code or assets | Add `chapters/`; plant shell code and shared plant assets under `src/shared/plant/`; station assets in the owning topic's `assets/` | Extension |
| AM-03 | L1, U8, `course-view.ts` labels | Introduction, Solve, Summary | Overview, Solved problems, Recap; slugs unchanged. Applies to all 52 topics | Conflict (labels) |
| AM-04 | L1 Experiment row; L2 Guided and Explore modes; U8 GuidedActivity "prediction before reveal", "explicit save" | Learner predicts, records, explains; two modes | One exploration mode with progressive disclosure; guessing/recording optional and unmarked; observation is model-derived. Conceptual explanation/transfer remains a formative learning goal, not a mandatory gate within Experiment. | Conflict |
| AM-05 | U1 | Six sections; `sub=<id>` for authored subsections | Reserve `sub=plant` on Experiment route when approved; 312 canonical routes proposed unchanged. Revalidate deep links, reload/back/forward, saved state, accessibility and route visit matrix including the subsection. Alternative seventh canonical route not recommended. | Extension |
| AM-06 | U2 "Six actual links"; simulation stage row | Six links; toolbar, 2–4 metrics and inspector | Seven links where a station is approved; in Chapter 1 metrics and inspector open on request (X1); the catalogue's Mechanisms family may carry one "Start plant visit" link (N7) | Conflict (link count); narrowing (stage) |
| AM-07 | U7 | One visualisation policy per topic; procedural low-poly preferred; "2D remains first view unless topic policy states otherwise" | Policy per surface; Plant visit 3D-primary when justified, full Poster alternative. Recognisable CAD-style assets; glTF preferred; real part shapes and shared environment lighting required for hero machines (R3, R5); other refinement optional under PV11–PV12. | Conflict |
| AM-08 | U9 | 50k triangles and 40 draw calls stated for the M01 joints lesson | State that these caps apply to that lesson only; station budgets come from AM-10 | Clarification |
| AM-09 | S5; `src/shared/catalogue.ts`; `scripts/generate-catalogue.mjs` | One `visualizationPolicy`, one `load3D` | Manifest declares experiential surfaces, per-surface policy and a lazy plant entry | Extension |
| AM-10 | U7, Q2 | 3D target of 2 MiB extra compressed transfer and 30 fps median | Retain current 2 MiB/30 fps targets until a separate approved amendment. Pilot measures shell (if any) and station budgets; document transfer, frame time and interaction latency. Any revised cap requires approval, not automatic replacement. | None yet Measurement, for owner confirmation (17 December 2026): from the second station on, the 2 MiB applies to opening one station (all lazy code counted in full, the shared environment map and that station's own files), because each station loads separately (PV10). `verify-dist` reports `gzipStations` per station and fails any above 2 MiB. The cap itself is unchanged. |
| AM-11 | Q3 queue; AGENTS rule 4; `docs/STATUS.md` | M01, M02, M03, M04, M05, then K and D topics; M06 after D03; M07 and M08 near the end; one topic at a time | (a) One explicitly authorized preview-only M05 paired 2D/shaper pilot before its normal turn, no full topic implementation. (b) M06 follows M05 in the queue. (c) No other reordering. | Conflict |
| AM-12 | U10 "No new standalone prototype"; A3 preview allowlist | Only M01 is allowlisted for draft review | The pilot is built inside the application behind the preview allowlist, never standalone and never in a production build | Extension |
| AM-13 | D1 build allowlist | Fonts and current assets | Reviewed station model classes and the shared environment map (R5); other textures only with rights and measured need. | Extension (already anticipated by D1) |
| AM-14 | D2 | No `unsafe-eval` | No change proposed. If OI-13 shows a decoder needs a policy relaxation, choose a different compression path or bring a separate amendment | None yet |
| AM-15 | `topics/TOPIC_TEMPLATE.md` (non-normative) | No station sections | Add "Plant station" to sections 3 and 4: reference, hero, what-if cards, asset provenance, parity fixtures | Extension |
| AM-16 | E1, E2 | Progress and records defined for runs and observations | One optional station completion record and visit report record actual completed what-ifs under E1/E2, not mastery or a graded score. | Clarification |
| AM-17 | U1 routes; U2 catalogue | No chapter-level route or page | One chapter summary page per family at `#/chapter/<family prefix>`, linked from the catalogue family; three parts as in section 5A; no change to topic or section-route counts | Extension |

Unchanged and relied on: P1, P3, P4, A2 (Three.js and React Three Fiber are already the selected optional 3D stack), A3, L3, L4, U3 tokens, U4 entry and pause rules, U6, S1–S4, D1, D2, Q1, Q4.

## 9A. Owner decisions recorded

Recorded from the owner's answers in the project thread on 15 December 2026. "Approved in principle" means the owner accepts the proposal as the basis for the master revision. It is not the master revision, and it starts no work.

| # | Decision | Owner answer | Amendments and items |
|---|---|---|---|
| 0 | Visual target: revision 0.2 priorities, with real part shapes and shared environment lighting firm for hero machines | Approved | PV11, R3, R5, R8 |
| 1 | Allow a chapter-level specification | Approved in principle | AM-01; D4 |
| 2 | A seventh visible tab, Plant visit, only where a station is approved, on the Experiment route | Approved in principle | AM-05, AM-06; D1, D2 |
| 3 | Rename three tabs for all topics: Overview, Solved problems, Recap | Approved in principle | AM-03; D3 |
| 4 | In Chapter 1 the guess is optional and unmarked; one mode replaces Guided and Explore | Approved in principle | AM-04 |
| 5 | 3D rule per tab: Experiment 2D first; Plant visit 3D with a full non-3D fallback | Approved in principle | AM-07 |
| 6 | Hero machines are purpose-made CAD | Approved | D5; asset-source part of OI-11 |
| 10 | No proprietary CAD licence is affordable: build in code or with free and open-source tools, or use openly licensed assets; realism is whatever that allows (plan section 7.5) | Owner instruction in the project thread, 15 December 2026 | PV12, OI-11 |
| 7 | One shaper pilot ahead of the normal order, preview only, after a minimal M01 screen | Approved in principle | AM-11(a), AM-12; D6 |
| 8 | M06 follows M05 | Approved in principle | AM-11(b); D7 |
| 9 | Chapter summary page: map of the take-aways, full walk through the same stations, Spot the mechanism | Approved in principle | Section 5A; AM-17; D13 |

Not decided by these answers, and settled with the master revision: AM-02, AM-08, AM-09, AM-13, AM-15 and AM-16, which are the repository, manifest, allowlist, template and record changes that follow from the items above. AM-10 and AM-14 propose no change.

Still open and not for the owner alone: the faculty items in section 8 (OI-02 to OI-08, OI-15, OI-16), hero machine choices in OI-11, reference devices (OI-12), rights (OI-14) and the engineering check OI-13. They block the topics and stations they name. They do not block adoption of the chapter rules.

## 10. Sequencing and gates

**G1. This file lifts no gate.** At the baseline, permitted work is owner review and freeze of design v2.1, then M01 reconciliation and qualification `[Repo]`. No preview, implementation or release authority is created by this revision.

**G2. Build order inside the chapter.** M01 to M05 in order, as master Q3 already has it. M06 next (approved in principle, AM-11(b)); the queue changes only when the master revision is adopted. M07 and M08 only after OI-04. The chapter summary page is built with the chapter release and grows as topics are released (CS6).

**G3. Pedagogy and engineering-clarity pilot (AM-11(a), AM-12).** First establish the minimal shared 2D interaction through M01. The owner approved the exception in principle (section 9A, item 7); it takes effect with the master revision and a separate go-ahead to start. With that exception, test M05 schematic and shaper station together inside the application, using only approved cases and R1–R8. Exit: source/rights sign-off, model parity, device transfer/frame and interaction measurements for PV9, and student concept-transfer test in section 11. Other stations proceed only if benefits justify cost and the owner approves. Without the exception, pilot the M01 Experiment tab only (M01 has no station); M05 and the first station wait their turn. No full M05 topic start or gate bypass.

**G4. Per-topic cycle additions to Q4 are conditional on a station being in approved scope: T0 source/rights intake; T1 reference, hero, what-if ranges and model anchors; T2 asset provenance; T3 R1–R8, PV9 device and X1 checks.** Core 2D qualification has its own topic gate and does not require a completed station.

**G5.** A topic may be released with its Experiment tab before its station is ready (N8). A station is never released without its topic.

## 11. Chapter acceptance

| Check | Method | Pass |
|---|---|---|
| First-time learner, each tab | 5 to 8 students who find the topic hard `[Source]`, no faculty help | Proposed pilot `[New]`: at least 7 of 8 struggling students (or all but one in a 5–7 person group) independently start, manipulate, interpret, reset and find Next; first action understood within 10 seconds as a formative target `[New]`. Each recurring blocker is corrected and retested. Optional Plant visit: identify the mechanism after X-ray. |
| Clutter budget | Automated browser test of the entry state of every activity and station | Every limit in X1 met |
| One model | Parity at matched cases, input/time samples and status events (including infeasible, motion limit and singularity); preserve records on compatible switches. | Identical authoritative case/run and model outcomes for matching views; no invented pose or silent case substitution. |
| Engineering clarity | PV11 review | R1–R8 signed |
| Fallback | Forced no-WebGL, context loss and asset failure | Poster rung completes every what-if with no lost state |
| Performance | Recorded reference devices, master Q2 method | Existing approved targets met unless separately amended; 30 fps median target, with reported stalls and input response; no new limit assumed. |
| Accessibility | Master U6 and Q1 | Keyboard-only completion of every activity and station; reduced motion honoured |
| Traceability | Review of every learner-facing fact | Each maps to a closed source or a recorded faculty disposition; no open tag from C0.5 remains |
| Chapter summary page | Review against section 5A; open every station from its topic and from the full walk | Three parts only; no content, asset or model of its own; station state identical from both entries; X1 met |
| Concept transfer | After the activity, ask a new equivalent question without showing the explanation; compare 2D alone with 2D plus Plant visit using equivalent tasks and record starting knowledge. | Proposed `[New]`: all but one independently explain and apply the principle. Add further stations only if evidence indicates benefit; report sample size, order effects and difficulties. |

Student tests are formative. Record observed usability and concept-transfer results; a small pilot does not establish statistically proven learning gains. All thresholds here are proposed targets with no source, pending faculty approval (master L2, Q1).

## 12. Change log

| Revision | Date | Change |
|---|---|---|
| 0.1 | 15 December 2026 | First draft. Two experiential tabs, plant visit rules, topic register, source register, open items, proposed master amendments. |
| 0.2 | 15 December 2026 | Surgical review: source reconciliation, 37-to-20 mapping, UX and kinematic corrections, CAD-style visual quality, staged pilot and transfer evaluation. All approvals and gates remain open. |
| 0.3 | 15 December 2026 | Revision 0.2 ported into the repository with ten review corrections. Owner decision: real part shapes (R3) and shared environment lighting (R5) are firm for hero machines. Station 1 deferred; station 3 hero changed to the beam engine; Whitworth ratio 2.735 recorded; rights check added to OI-14; new thresholds tagged; AM-10 retyped; OI-17 narrowed; OI-18 added. |
| 0.4 | 15 December 2026 | Sign-off version. Owner decisions recorded in section 9A (nine items approved, eight of them in principle pending the master revision). Chapter summary page added as section 5A with AM-17. N7, G2, G3, OI-18 and C0.1 updated. Master v0.9 unchanged; no gate lifted. |
| 0.5 | 15 December 2026 | Companion plan reference corrected to 1.4. Statuses in C0.1, C0.2 and section 9 updated for master revision 0.10 (proposed). Owner instruction of 15 December 2026 added: no proprietary CAD licence; PV12 asset licence rule and decision 10 in section 9A. |
| 0.6 | 16 December 2026 | Pilot decisions for M05 recorded under the owner's delegation (generic shaper, crank and slotted lever, preset d 200, r 100, L 180, rod 270, 30 rpm). Preview only; no approval or gate changed. |
| 0.7 | 16 December 2026 | M05 pilot screen decisions recorded (step 2). Preview only; no approval or gate changed. |
| 0.8 | 16 December 2026 | M05 Plant station decisions recorded (step 3). Preview only; no approval or gate changed. |
| 0.9 | 16 December 2026 | Plant visit entry points recorded (home panel, catalogue and sidebar links, station map); interim departure from N7. Preview only. |
| 0.10 | 16 December 2026 | M02 Experiment recorded: one-screen "How many hands?" and "Count it" on four shapes, preview only, topic SSOT 0.2-experiment. "Hold this input" (V4) is represented by the handles for now. Owner decision, 16 December 2026 10:04Z (decision card): draft-labelled preview builds of M02 to M06 are allowed now, one topic at a time; this lifts the M02 start gate (STATUS, AGENTS rule 4) for preview builds only, not production. |
| 0.11 | 16 December 2026 | M03 Experiment recorded: one-screen "Turn the crank / Fix a different link / Change a length", preview only, topic SSOT 2A; link order for 30, 60, 70, 80 mm proposed (OI-02). |
| 0.12 | 16 December 2026 | M04 Experiment recorded: one-screen "Turn the crank" (crank 30, 40, 50 mm; rod 140 mm; stroke and dead centres), preview only, topic SSOT 2A; "Fix a different link" not built (OI-02). |
| 0.13 | 16 December 2026 | M06 Experiment recorded: one-screen "Trace the path" for the elliptical trammel (axes 120 by 60 mm and the midpoint circle), Scotch yoke (r 15, 25, 35 mm) and Oldham coupling (offsets 10, 20, 30 mm: proposals, OI-06), preview only, topic SSOT 2A; no inversion mapping between the machines (OI-03); optional 3D exploded Oldham view not built. |
| 0.14 | 17 December 2026 | Station 2 (Fixture bay) pilot decisions recorded under M02; PV15 teaching loop added; AM-10 measurement clarified per station (for owner confirmation). Preview only; no approval or gate changed. |
| 0.15 | 17 December 2026 | Station 4 (Engine and pump house, in-line engine only) pilot decisions recorded under M04, preview only; owner left the order of stations to the agent. No approval or gate changed. |
| 0.16 | 17 December 2026 | Owner requests (17 December 2026): the Play clock of the Plant visit no longer stops on a hidden-page flag and keeps real speed on slow frames (250 ms cap instead of 100 ms); Look around added to the three stations (PV4 amended: limited turn, zoom and move); less always-on text: title bar and status pill removed, chips 5 to 4 (engine) and 6 to 5 (shaper), shorter instruction copy. Preview only; no approval or gate changed. |
| 0.17 | 17 December 2026 | Station 3 (Locomotive shed and beam engine house, beam engine as a crank-rocker only) pilot decisions recorded under M03, preview only, draft with unsourced values marked as proposals; owner said "go". No approval or gate changed. |
| 0.18 | 17 December 2026 | Station 6 (Drive line and drawing office, Oldham drive line only) pilot decisions recorded under M06, preview only, draft with unsourced values marked as proposals; owner asked for the next task in production. No approval or gate changed. |
| 0.19 | 17 December 2026 | Station 1 (Assembly line, on the station 4 engine) pilot decisions recorded under M01, preview only, draft; reverses the N8 deferral at the owner's word. No approval or gate changed. |
| 0.20 | 17 December 2026 | Station 7 (Vehicle bay and fixture shop, toggle clamp only) pilot decisions recorded under M07, preview only, draft with a station model written for it and unsourced values marked as proposals; owner asked for the remaining stations to be implemented in detail. No approval or gate changed. |
| 0.21 | 17 December 2026 | Station 8 (Design office, the two-position pivot case only) pilot decisions recorded under M08, preview only, draft with a station model written for it and unsourced values marked as proposals; completes stations 1 to 8 as drafts. No approval or gate changed. |
| 0.22 | 18 December 2026 | Chapter summary built as topic M09 (owner request): section 5A.1 supersedes CS1 for the preview draft, OI-18 updated. Catalogue 53, routes 318 (master amendment proposed, not made). Draft, preview only. No approval or gate changed. |
