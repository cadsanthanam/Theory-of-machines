# Chapter 1 SSOT: Mechanisms and Machines (M01–M08)

Revision 0.1 | 15 December 2026 | Status: **draft proposal, not implementation authority** | Master: v0.9, repository HEAD `d7635ffbcda28aca2d7a58a4852ffee0c9cb7775` (master approval commit `9d1650b89e953338ab0683c961940ea8b42be85e`) | Reviewer: pending

Companion: [MASTER_PLAN.md](MASTER_PLAN.md) explains the reasoning, roadmap and decisions. This file states the rules.

## 0. Authority and how to read this file

**C0.1 Status.** This is a proposal for owner and faculty review. It authorises no code, asset purchase, dependency change, release or topic start. Every gate in master Q1–Q4 and `docs/STATUS.md` stays binding, including "no M02 implementation before the M01 gate".

**C0.2 Known conflict with master P2.** Master P2 allows exactly two normative specification types: the master and one SSOT per topic. A chapter SSOT is a third type. Until amendment AM-01 (section 9) is approved, this file is a planning document only. If AM-01 is rejected, its rules must be folded into the master (common rules) and the eight topic SSOTs (topic rules) instead.

**C0.3 Precedence if approved.** Master, then this chapter SSOT, then topic SSOT. A lower level may narrow a higher rule and may not contradict it. Where this file contradicts master v0.9 today, the contradiction is listed in section 9 and the master wins until amended.

**C0.4 Ownership split.** This file owns what is common to the eight topics: the topic structure, the two experiential tabs, the plant, the station register, shared vocabulary, the chapter source register and chapter sequencing. Topic SSOTs still own equations, model scope, exact content, tasks, problems, fixtures and tolerances (master P2). The topic register in section 6 allocates and constrains; it is not topic content.

**C0.5 Evidence tags.** Every chapter-specific fact carries one tag. Untagged rules are design rules proposed by this file.

| Tag | Meaning |
|---|---|
| `[Source]` | Stated in the Draft 1.0 content blueprint or experiment design book. Those drafts are themselves unapproved and unchecked against the lecture notes. |
| `[Repo]` | Recorded in this repository at the HEAD above. |
| `[New]` | Proposed in the prior design work or in this file. In no source. |
| `[No source]` | A machine, value or geometry that no provided file gives. |
| `[Verify]` | Must be checked against faculty-approved figures before use. |
| `[Checked]` | Arithmetic re-computed while writing this revision. A check of arithmetic, not of source authority. |

**C0.6 No fabricated content.** Nothing tagged `[New]`, `[No source]` or `[Verify]` may reach a learner screen until the owning topic SSOT records a faculty disposition for it (master L4, Q4 T0–T1). An agent may not supply missing sources, approvals or "typical" machine dimensions.

## 1. Scope

| ID | Chapter no. | Title `[Repo]` | Proposed scope `[Source]` | Repository state `[Repo]` | Source state |
|---|---|---|---|---|---|
| M01 | 1.1 | Links, joints and constrained motion | Core | Native draft review lesson, topic SSOT 0.2-review, manifest `2d-only` | Notes foundation `[Source]` |
| M02 | 1.2 | Mobility and mechanisms | Core | Planned, no topic SSOT | Notes foundation `[Source]` |
| M03 | 1.3 | Four-bar chain and inversions | Core | Topic SSOT 0.6 draft against master v0.4; legacy preview only | Notes pp. 3–5 and 8 recorded as locators in the M03 SSOT `[Repo]` |
| M04 | 1.4 | Single-slider crank inversions | Core | Planned | Notes foundation `[Source]`; inversion mapping `[Verify]` |
| M05 | 1.5 | Quick-return mechanisms | Core | Planned | Notes foundation `[Source]`; Whitworth geometry `[No source]` |
| M06 | 1.6 | Double-slider inversions | Core completion | Planned | Notes partial `[Source]`; fixed link per inversion `[No source]` |
| M07 | 1.7 | Special linkages | Enrichment | Planned | Needs faculty-approved sources `[Source]` |
| M08 | 1.8 | Mechanism synthesis | Enrichment | Planned | Needs faculty-approved sources `[Source]` |

Scope labels come from the topic catalogue, which is not an approved syllabus (master P3, P4). Chapter numbers 1.1–1.8 are display labels from the blueprint; stable IDs stay M01–M08.

Out of scope for the chapter: velocity and acceleration analysis (K family), forces, dynamics, strength, manufacturability, numerical optimisation in synthesis.

## 2. Topic structure

**N1. Seven destinations in three groups.** Theory is unchanged in purpose. The single Experiment section becomes two experiential tabs.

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

**N4. Section bar.** One bar, seven links, the two Experience links visually paired. No group headings that need a second click. `aria-current` marks the active destination. At 600 px and below the master's labelled native select applies (U2).

**N5. Free movement, clear next step.** No forced order (master L1). Every destination ends with exactly one named next step, for example "Next: Plant visit" or "Next: 1.6 Experiment". The suggested order is the order of N1.

**N6. Cross-links between the two experiential tabs.** Experiment offers "See it in the plant". Plant visit offers "Open the schematic". Switching preserves the current run, parameters, cursor and validity state (master U7 switching rule applied across tabs).

**N7. Chapter level.** No new chapter route. The plant map (PV8) is the chapter-level view and opens inside Plant visit. The Mechanisms family in the catalogue gains one "Start plant visit" link to station 1.

**N8. Topics without a station.** A topic shows the Plant visit tab only when its manifest declares an approved station. Until then the tab is absent, not a placeholder (master A3: no fabricated placeholders).

## 3. Rules common to both experiential tabs

**X1. Clutter budget.** These are hard limits at first view. Each is testable in the browser. They narrow master U2, U4 and U5.

| Item visible on entry | Limit |
|---|---|
| Mechanisms or machines in view | 1 |
| Highlighted thing to act on | 1 |
| Instruction | 1 sentence, verb first |
| Observation or outcome text | 1 sentence, appears after the action |
| Activity choices (Experiment) | 3 or fewer |
| What-if cards (Plant visit) | 3 or fewer |
| Persistent controls besides the handle | 5 or fewer |
| Numbers, equations, graphs, tables | 0 until requested |
| Things moving at once without the learner acting | 0 |
| Modal dialogs on entry, tours, pop-up tips | 0 |

**X2. One vocabulary, one colour per role.** Link names and role colours are the same in Concepts, Experiment, Plant visit and Solved problems. Roles map to the master U3 tokens: frame to ground / fixed body, input crank to input / moving primary, coupler or connecting rod to coupler / secondary link, output or slider to output link, traced point or path to marked point / path. Every link also carries a text label; colour is never the only cue (master U6).

**X3. One model.** Experiment and Plant visit read the same immutable model result through the same session (master S2, S3, U7). A what-if card is a named parameter or topology change committed to that model. No renderer-owned solver, no second clock, no pre-scripted outcome animation that the model did not produce.

**X4. Nothing can break.** A change never produces an impossible machine. If the mechanism cannot assemble or cannot complete its motion, the model's own status (`infeasible`, `event-limited`, master S2) is shown as a visible stop with one everyday sentence that gives the reason. Reset is always visible and restores the current activity or station only.

**X5. Guessing is optional and never marked.** An optional "Your guess" may precede a change. It is not graded and not required (narrows master L1 and U8, see AM-04).

**X6. Progress records actions, not visits.** An activity is done when its observation has been earned by the learner's action. A station stamp is earned by completing one what-if. Opening a tab earns nothing (master U2, E1).

**X7. No scores in the experiential tabs.** No points, timers, lives, leaderboards or speed badges. Marking lives in Assessment only.

**X8. Entry state.** Opens paused on a valid, working preset (master U4). Nothing moves until the learner acts.

**X9. Equivalent input.** Every drag has a button and keyboard equivalent. Targets are at least 44 by 44 CSS px. Arrow keys step the input, Space plays and pauses (master U6).

**X10. Wording.** Everyday words first, the engineering term second. One idea per sentence. No audit, build or model jargon on learner screens (master U8 copy standard).

## 4. Experiment tab

**V1. Purpose.** Build the idea on a clean schematic. One screen, one mechanism, one thing to move, one sentence that says what just happened `[New]`, built on the source rule of one large recognisable mechanism with only the controls needed `[Source]`.

**V2. Screen anatomy, top to bottom.**

1. Activity row: two or three plain names. Choosing one replaces the model in place.
2. Instruction: one sentence that names the handle.
3. Canvas: most of the screen; 2D engineering schematic.
4. Observation: one sentence in a fixed place, shown after the action.
5. Controls: Play or Pause, Reset this, at most two toggles or presets, More, Next.

**V3. One handle.** One drag handle per screen, with a static "Drag me" label until first touched. A forbidden move springs back with a reason; the model never simply freezes `[Source]` `[New]`.

**V4. Hold a link.** Tapping a link grounds it. This one gesture serves mobility (M02) and inversion (M03, M04) `[New]`. Needs faculty approval (OI-07).

**V5. Time without graphs.** Where timing is the lesson (M05, the M06 Scotch yoke), equal-time ticks and position marks replace plots. Timing counts only during Play at constant input speed, never during a manual drag `[Source]` `[New]`.

**V6. More.** Numbers, the equation, "Why?" and the detailed quantity table open on request and close again. On narrow screens they open below the canvas, never over the mechanism.

**V7. 3D in this tab.** 2D is the first view (master U2). 3D appears only where the motion is spatial, behind a button, opening paused: the screw, ball and planar pairs in M01, and the exploded Oldham coupling in M06 `[New]`.

**V8. Activity count.** At most three core activities per topic. The source design book's 37 named activities reduce to 20 core activities with every syllabus point retained by merging `[New]`. The list is in section 6.

## 5. Plant visit tab

**PV1. Concept.** One plant, eight stations, one per topic, visited in syllabus order along a marked route `[New]`. The learner is a visitor on a guided walkthrough: watch a real machine work, look inside it, change one part, see the outcome. It is an industry visit, not a game.

**PV2. Station loop.** Every station follows the same six steps, so the learner learns the pattern once.

| Step | Learner does | Screen shows |
|---|---|---|
| Arrive | Nothing | Camera eases to the station; one sentence says what to notice |
| Watch | Presses Play | The machine runs slowly |
| Look inside | Presses X-ray | Casing fades; the mechanism stays, in role colours, with the schematic beside it |
| Change | Picks one what-if card | The change is applied to the machine and the schematic together |
| Outcome | Watches | One sentence states the result and the reason |
| Take away | Reads | One take-away sentence, a stamp, and the named next step |

**PV3. Screen anatomy.** Station view (most of the screen); schematic inset that moves in step; what-if cards (three or fewer); observation line; controls: Play, Reset station, X-ray, Open the schematic, Next station. The visit pass and map open from one button and are closed by default.

**PV4. Guided camera.** No free walking, no avatar, no panning. Movement between stations is a slow eased camera move along the route; with reduced motion it is a cut. At a station the learner may orbit within limits, zoom within limits, and jump to named viewpoints (Whole machine, Mechanism, Detail). The machine can never leave the frame. Camera state never affects the model or any record (master U7).

**PV5. What-if cards.** Each card changes one element: a part swapped for another size, a part added or removed, a fixed link changed, a direction reversed. Each card has a plain name, an optional guess, a model-computed outcome and a one-sentence reason. Card values stay inside validated ranges. Cards are discrete; there are no free sliders in this tab.

**PV6. Direct selection.** Tapping a part names it and gives its one-line role, in the Concepts wording. Where a part has what-if options, the same tap offers them.

**PV7. X-ray.** X-ray, cutaway and exploded views are display choices and are labelled as such (master U7). They never change the model.

**PV8. Map, pass and report.** The plant map shows eight stations in order with the route. The visit pass shows one stamp per station (X6). The visit report lists each change the learner made and its outcome in sentences, for printing or export as a conceptual record (master E2). The learner can leave and resume at the same station.

**PV9. Fallback ladder.** Learning must be complete at every rung (master U7).

| Rung | When | What the learner gets |
|---|---|---|
| Full | WebGL 2 available and the device meets the measured budget | Full station |
| Light | Below the budget | Lower-detail model, simpler lighting |
| Poster | No WebGL, context lost, asset failure, or learner choice | Still images of the machine with the X-ray overlay, the live schematic, the same what-if cards and outcomes |

The rung is chosen from measured capability, not from a guess about the device. The learner can switch down at any time. No learner state is lost on a switch.

**PV10. Loading.** The plant shell (floor, bay, lighting) and each station machine load lazily and separately. A 2D-only visit to any other tab requests no 3D code or asset (master U7).

**PV11. Realism requirements.** A station is accepted only when all of these pass review.

| ID | Requirement |
|---|---|
| R1 | Reference: the machine is modelled from a named reference (dimensioned drawing, measured machine, CAD, or approved figure) recorded in the source register. A representative machine is labelled representative; no maker's name or logo without permission. |
| R2 | Skeleton first: the asset is built around the topic model's joint axes and link lengths. Mesh anchors match model joints within the tolerance the topic SSOT sets (master U7). |
| R3 | Form: real part shapes with bevelled edges, fasteners, slideways and guards as on the reference. No box or cylinder primitives standing in for parts. |
| R4 | Materials: physically based materials by real material class (cast iron, machined steel, paint, brass, rubber), with roughness and wear appropriate to a maintained machine. |
| R5 | Light: image-based lighting from a locally bundled, rights-cleared environment map, soft shadows and tone mapping, identical across stations. |
| R6 | Setting: a restrained plant shell. No decorative clutter, no moving background. |
| R7 | Motion: every moving part is driven by the model. Secondary effects (for example chips on the cutting stroke `[New]`) are labelled illustrative. |
| R8 | Sign-off: side-by-side comparison with reference photographs, signed by faculty and owner, recorded with the asset version. |

**PV12. Asset format and provenance.** glTF 2.0 binary with PBR materials, compressed geometry and compressed textures, named nodes matching model link IDs, and levels of detail. Each asset has a provenance record: author, source reference, licence, permission to publish in a public repository and on a public static host, and file hashes. An asset without a clear public-redistribution right is not committed to any branch (master A1, D2; AGENTS rule 5).

**PV13. Hero machine first.** Each station ships with one hero machine. Further exhibits listed in section 6 are added only after the hero passes R1–R8 and the student test (section 11) `[New]`.

**PV14. Truthfulness.** The station shows an idealised kinematic model inside a realistic body. It makes no claim about loads, clearances, wear, collision, cutting physics or manufacturability (master P1, U7).

## 6. Topic register

For each topic: the objective, the Experiment activities, the station, the what-if cards and the take-away. Topic SSOTs turn these into exact content. Visualisation policy is per surface (AM-07): Experiment is `2d-primary` for M01 and M06 and `2d-only` otherwise; Plant visit is `3d-primary` with the Poster rung as the accessible alternative.

### M01 (1.1) Links, joints and constrained motion

- Objective `[Source]`: recognise a link, a joint and the motion a connection permits, from familiar objects before formal terms.
- Experiment `[New]` merge of `[Source]` activities: **Try a joint** (pin, slider in guide, round shaft in hole, bolted; "More joints" opens screw, ball and planar pairs in a small 3D view), **Keep it in contact** (cam and spring-loaded follower, spring on and off), **Name the parts** (tap a link or joint on a working mechanism).
- Station 1, Assembly line. Machines: engine connecting rod and windscreen wiper `[Source]`; cam with spring-loaded follower `[Source]`, shown as an engine valve train `[No source]`. Hero `[New]`: single-cylinder engine cutaway, shared with station 4.
- What-if `[New]`: bolt a pivot that was pinned (parts now act as one link); remove the collars from a shaft in its bearing (it can slide as well as turn); remove the follower spring (the follower can lose contact).
- Take-away `[New]`: a joint is defined by the motion it allows.
- Open: the existing M01 topic SSOT and lesson cover six ideal joints with four objectives `[Repo]` and predate this structure; reconciliation is required (OI-10). A model with a ternary or quaternary link has no source geometry `[No source]`. "Name the parts" needs a linkage model owned by a later topic (OI-09).

### M02 (1.2) Mobility and mechanisms

- Objective `[Source]`: count links and joints correctly, determine nominal planar mobility and explain what the number means.
- Experiment: **How many hands?** (hold links until nothing moves; triangle, four-bar, five-bar, braced four-bar) `[Source]` models, `[New]` gesture; **Count it** (step through links and joints; equation on request) `[Source]`.
- Station 2, Fixture bay. Setting `[No source]`; the models are `[Source]`. Hero `[New]`: pin-jointed frames on a fixture table.
- What-if `[New]`: add a diagonal brace to a four-bar (n = 5, j₁ = 6, F = 0 `[Checked]`); add a fifth bar (n = 5, j₁ = 5, F = 2 `[Source]` `[Checked]`); join three bars at one pin (counts as two joints `[Source]`).
- Take-away `[New]`: mobility is the number of independent inputs needed.
- Open: the caveat that counting can fail for special geometry must stay visible `[Source]`.

### M03 (1.3) Four-bar chain and inversions

- Objective `[Source]`: explain how four links transmit motion and how link lengths and the fixed link influence behaviour.
- Experiment: **Turn the crank** (30, 60, 70, 80 mm `[Source]`; 30 + 80 = 110 < 130 `[Checked]`), **Hold a different link** (double crank, crank-rocker, double rocker `[Source]`), **Change a length** (Grashof 30/60/70/80 and non-Grashof 40/50/60/80 `[Source]`; change point 40/60/60/80 `[No source]`).
- Station 3, Locomotive shed and beam engine house. Machines: beam engine, locomotive coupling rod, Watt's indicator `[Source]`, also recorded as notes locators in the M03 SSOT `[Repo]`. Hero `[New]`: to be chosen by faculty between beam engine and locomotive (OI-11).
- What-if `[New]`: unequal cranks 30 and 40 mm with 200 mm frame and rod (230 < 240, so only the 30 mm crank turns fully `[Checked]`); coupling rod shortened to 190 mm with equal 30 mm cranks (230 > 220, no link turns fully `[Checked]`); beam engine crank length changed within the Grashof range.
- Take-away `[New]`: link lengths decide which links can turn fully.
- Open: which application belongs to which inversion `[Verify]`. The notes show the locomotive coupling as a parallelogram, which is an equal-length special case and must not be classified with a unique-shortest rule `[Repo]`. The M03 topic SSOT is drafted against master v0.4 and needs reconciliation.

### M04 (1.4) Single-slider crank inversions

- Objective `[Source]`: understand conversion between rotation and reciprocation and how grounding different links changes the mechanism.
- Experiment: **Turn the crank** (r = 40 mm, rod 140 mm, stroke 2r = 80 mm `[Source]` `[Checked]`; r = 30 `[Source]`, r = 50 `[New]`), **Hold a different link** (reciprocating engine, rotary engine, oscillating-cylinder engine, pendulum or hand pump `[Source]`).
- Station 4, Engine and pump house. Machines: single-cylinder engine cutaway, hand pump, oscillating-cylinder engine `[Source]`. Hero `[New]`: the engine cutaway shared with station 1.
- What-if `[New]`: longer crank (stroke becomes twice the new radius, inline only `[Source]`); connecting rod shorter than the crank (the crank cannot complete a turn); a different link bolted to the floor (the machine becomes a pump or an oscillating-cylinder engine `[Verify]`).
- Take-away `[New]`: same chain, different fixed link, different machine.
- Open: the link-to-machine mapping in the prior design is the common textbook one and is unconfirmed `[Verify]`. Do not rely on textbook inversion numbers `[Source]`. The rotary engine is the historical inversion, not a Wankel `[Source]`.

### M05 (1.5) Quick-return mechanisms

- Objective `[Source]`: explain why a reciprocating tool can return faster than it cuts and calculate the cutting-to-return time ratio.
- Experiment: **Crank and slotted lever** (centre distance 200 mm, r = 100 mm, 240° to 120°, ratio 2 `[Source]` `[Checked]`; presets r = 80 and 120 mm give 1.71 and 2.39 `[New]` `[Checked]`), **Whitworth** (210° to 150°, ratio 1.4 `[Source]` `[Checked]`; geometry `[No source]`).
- Station 5, Machine shop. Hero: shaping machine with crank and slotted lever `[Source]`. Second exhibit: a machine with a Whitworth drive, which machine `[No source]`.
- What-if `[New]`: reverse the motor (cutting and return swap); longer crank r = 120 mm (ratio 2.39, longer stroke); shorter crank r = 80 mm (ratio 1.71, shorter stroke).
- Take-away `[New]`: equal distance, unequal time; turning direction matters.
- Open: the Whitworth sketch geometry was derived in the prior design, not sourced; the blueprint's separate verified Whitworth numerical is still to be written `[Source]`. The existing shaper prototype is a geometry reference only and fails R3–R5.

### M06 (1.6) Double-slider inversions

- Objective `[Source]`: recognise how two sliding pairs can produce elliptical paths, reciprocation and rotary transmission.
- Experiment `[Source]`: **Elliptical trammel** (30 and 60 mm, axes 120 by 60 mm; midpoint draws a circle), **Scotch yoke** (r = 25 mm, stroke 50 mm; presets 15 and 35 `[New]`), **Oldham coupling** (offset presets `[New]`; optional 3D exploded view).
- Station 6, Drive line and drawing office. Machines: Oldham coupling between offset shafts, trammel `[Source]`; Scotch yoke application `[No source]`. Hero `[New]`: the Oldham drive line, whose sliding faces are genuinely three-dimensional.
- What-if `[New]`: increase the shaft offset (the middle disc slides further, output speed unchanged `[Source]`); set the offset to zero (the disc stops sliding); move the trammel tracing point to the middle of the bar (a circle `[Source]`).
- Take-away `[New]`: two sliding pairs can trace, reciprocate or transmit rotation.
- Open: which link is fixed for each of the three inversions `[No source]`, so no "Hold a link" view here until sourced. The statement that the Oldham disc centre runs on a circle of diameter equal to the offset is a standard result not in the provided sources `[No source]`.

### M07 (1.7) Special linkages

- Objective `[Source]`: appreciate how link geometry can produce a desired path or mechanical behaviour. Enrichment.
- Experiment `[Source]` activities with `[New]` geometry: **Toggle**, **Watt straight line**, **Steering** (wheelbase 2.5 m, track 1.5 m, inner 45°, outer 32.0° `[Source]` `[Checked]`). Optional Peaucellier–Lipkin comparison has no source geometry `[No source]`.
- Station 7, Vehicle bay and fixture shop. Machines: car steering, toggle clamp `[Source]`; Watt linkage application `[No source]`. Hero: not chosen.
- What-if `[New]`: both front wheels turned through the same angle (the wheel lines no longer meet at one turn centre); toggle started from a more bent position; Watt linkage swung beyond its useful range.
- Take-away `[New]`: geometry shapes the path and the motion transfer.
- Open: **blocked on sources.** The whole topic needs faculty-approved material `[Source]`. Toggle and Watt dimensions and the numbers computed from them in the prior design are proposals and were not re-checked here. Opening activity undecided between toggle (deck) and Watt linkage (design book) `[Source]`. Never show infinite force at toggle alignment `[Source]`.

### M08 (1.8) Mechanism synthesis

- Objective `[Source]`: choose or construct a simple mechanism that meets a stated motion requirement. Enrichment.
- Experiment: **Find the pivot** (A₁(20, 0), B₁(20, 30), A₂(0, 20), B₂(−30, 20) mm; pivot (0, 0); 90° anticlockwise `[Source]` `[Checked]`), **Why there?** (perpendicular bisector construction `[Source]`).
- Station 8, Design office. Task: move a windscreen wiper between two set positions `[Source]`.
- What-if `[New]`: move the pivot (the blade misses the target by a distance shown in mm); show the centre lines (the correct pivot is where they cross).
- Take-away `[New]`: synthesis starts from the motion you need.
- Open: **blocked on sources.** The guided four-bar candidate and the optional third position need a faculty-validated case `[No source]`.

## 7. Source and evidence register

| ID | Item | Location | State |
|---|---|---|---|
| SR-01 | Lecture notes "tom notes mlm vs 10.10.docx" | Private; SHA-256 recorded in `AUDIT_AND_MIGRATION.md` and the M03 SSOT `[Repo]` | **Not available to the Chapter 1 design work.** Nothing in the blueprint, design books or this file was checked against it. |
| SR-02 | Content blueprint, Draft 1.0 | Project files (not in Git) | Unapproved draft; basis of `[Source]` tags |
| SR-03 | Experiment design book, Draft 1.0 | Project files | Unapproved draft; basis of `[Source]` tags |
| SR-04 | Visual booklet, 9 pages | Project files | States its diagrams are not validated engineering diagrams |
| SR-05 | Source-based experiment design deck, 8 slides | Project files | One mock-up per topic; differs from SR-03 in places |
| SR-06 | Redesigned Experiment-tab design book | Project files, `chapter1-experiment-design/index.html` | `[New]`; awaiting review |
| SR-07 | UX review and 3D proposal | Project files | `[New]`; awaiting review; superseded in part by this file |
| SR-08 | Plant visit redesign v2 | Project files | `[New]`; awaiting review; basis of section 5 |
| SR-09 | Shaper station prototype | Project files | Geometry reference only; rejected for visual quality |
| SR-10 | Topic catalogue `TOPICS.md` rev 0.3 | Repository | Planning list, not an approved syllabus `[Repo]` |

None of SR-02 to SR-09 is in the public repository, and none may be copied into it without a rights decision (master P4, A1).

## 8. Open items

Each item blocks the work named in the last column until closed by the named party. An agent cannot close them.

| ID | Item | Needs | Blocks |
|---|---|---|---|
| OI-01 | Supply the lecture notes (SR-01) to the design work under the private-source rules | Owner | Confirming every `[Source]` tag; all topic T0 intake |
| OI-02 | Confirm inversion-to-machine mappings for M03 and M04 against approved figures | Faculty | M03 and M04 Hold-a-link captions; stations 3 and 4 |
| OI-03 | Fixed link for each double-slider inversion | Faculty | Any inversion view in M06 |
| OI-04 | Approved sources for M07 and M08 | Faculty | All M07 and M08 content and stations 7 and 8 |
| OI-05 | Whitworth geometry and a verified Whitworth numerical; which machine carries it | Faculty | M05 second activity and second exhibit |
| OI-06 | Approve or replace proposed values: M03 change point 40/60/60/80; M04 r = 50; M05 r = 80 and 120; M06 yoke radii and Oldham offsets; M07 toggle and Watt dimensions | Faculty | The presets and what-if cards that use them |
| OI-07 | Approve "Hold a link" as the chapter gesture for grounding | Faculty | V4 |
| OI-08 | Approve station settings tagged `[No source]`: valve train, fixture bay, Whitworth machine, Scotch yoke application, Watt linkage application | Faculty | Those exhibits |
| OI-09 | Model ownership across topics. M01 and M02 use four-bar or slider-crank motion whose equations belong to M03 and M04, which come later in the build order. Options: a shared planar-linkage position primitive in `src/shared` under master governance, a reordered build, or static figures in the early topics | Owner, science reviewer | M01 "Name the parts"; M02 activities; station 1 hero |
| OI-10 | Reconcile the M01 topic SSOT and lesson with this structure | Owner, faculty | M01 gate |
| OI-11 | Hero machine per station; asset source for each (project CAD, OEM CAD with permission, or licensed) | Owner | All station asset work |
| OI-12 | Reference devices and the measured plant budget | Owner | PV9 rung thresholds; AM-10 |
| OI-13 | Whether WASM decoders for compressed glTF run under the D2 content security policy without relaxing it | Engineering check in real browsers | Asset compression choice |
| OI-14 | Official syllabus; rights and licence decisions | Owner, institution | Any release (already open in master section 9) |
| OI-15 | Cam model owner for M01 "Keep it in contact" (catalogue places cam and follower basics in C01) | Owner, science reviewer | That activity |

## 9. Proposed amendments to master v0.9

This section is the plain list of where this file conflicts with or extends the master. Nothing here is in force. Each needs owner approval in a master revision, recorded per P3.

| ID | Master clause | Today | Proposed | Kind |
|---|---|---|---|---|
| AM-01 | P2; README "Source of truth" | Exactly two normative types | Add a third: one optional chapter SSOT per family, at `chapters/<ID>-<slug>/SSOT.md`, with the precedence in C0.3 and the split in C0.4 | Conflict |
| AM-02 | A1 | Tree has no `chapters/`; no home for cross-topic plant code or assets | Add `chapters/`; plant shell code and shared plant assets under `src/shared/plant/`; station assets in the owning topic's `assets/` | Extension |
| AM-03 | L1, U8, `course-view.ts` labels | Introduction, Solve, Summary | Overview, Solved problems, Recap; slugs unchanged. Applies to all 52 topics | Conflict (labels) |
| AM-04 | L1 Experiment row; L2 Guided and Explore modes; U8 GuidedActivity "prediction before reveal", "explicit save" | Learner predicts, records, explains; two modes | In Chapter 1 the guess is optional and unmarked, the observation is a model-derived sentence, recording is optional, and there is one mode with progressive disclosure instead of a Guided and Explore switch | Conflict |
| AM-05 | U1 | Six sections; `sub=<id>` for authored subsections | Reserve `sub=plant` on the Experiment route for the Plant visit tab; 312 routes unchanged. Alternative not recommended: a seventh section `plant`, which changes the route count, the scaffold tests and the 3,744-visit matrix | Extension |
| AM-06 | U2 "Six actual links"; simulation stage row | Six links; toolbar, 2–4 metrics and inspector | Seven links where a station is approved; in Chapter 1 metrics and inspector open on request (X1); the catalogue's Mechanisms family may carry one "Start plant visit" link (N7) | Conflict (link count); narrowing (stage) |
| AM-07 | U7 | One visualisation policy per topic; procedural low-poly preferred; "2D remains first view unless topic policy states otherwise" | Policy declared per surface (Experiment, Plant visit); Plant visit is `3d-primary` with the Poster rung as the accessible alternative; for plant stations rights-cleared PBR glTF is the default, not the exception | Conflict |
| AM-08 | U9 | 50k triangles and 40 draw calls stated for the M01 joints lesson | State that these caps apply to that lesson only; station budgets come from AM-10 | Clarification |
| AM-09 | S5; `src/shared/catalogue.ts`; `scripts/generate-catalogue.mjs` | One `visualizationPolicy`, one `load3D` | Manifest declares experiential surfaces, per-surface policy and a lazy plant entry | Extension |
| AM-10 | U7, Q2 | 3D target of 2 MiB extra compressed transfer and 30 fps median | Keep 30 fps. Replace the single transfer figure with a measured plant budget in two parts: plant shell, and per station. **No figure is proposed here because none has been measured**; the realism pilot produces it (G3) | Conflict (pending measurement) |
| AM-11 | Q3 queue; AGENTS rule 4; `docs/STATUS.md` | M01, M02, M03, M04, M05, then K and D topics; M06 after D03; M07 and M08 near the end; one topic at a time | (a) Permit one preview-only realism pilot, the station 5 shaper, before M05's turn. (b) Decide whether M06 moves up to complete the chapter. (c) No other reordering | Conflict |
| AM-12 | U10 "No new standalone prototype"; A3 preview allowlist | Only M01 is allowlisted for draft review | The pilot is built inside the application behind the preview allowlist, never standalone and never in a production build | Extension |
| AM-13 | D1 build allowlist | Fonts and current assets | Add reviewed asset classes for station models, textures and environment maps | Extension (already anticipated by D1) |
| AM-14 | D2 | No `unsafe-eval` | No change proposed. If OI-13 shows a decoder needs a policy relaxation, choose a different compression path or bring a separate amendment | None yet |
| AM-15 | `topics/TOPIC_TEMPLATE.md` (non-normative) | No station sections | Add "Plant station" to sections 3 and 4: reference, hero, what-if cards, asset provenance, parity fixtures | Extension |
| AM-16 | E1, E2 | Progress and records defined for runs and observations | State that stamps and the visit report are records of completed what-ifs, stored and exported under E1 and E2 | Clarification |

Unchanged and relied on: P1, P3, P4, A2 (Three.js and React Three Fiber are already the selected optional 3D stack), A3, L3, L4, U3 tokens, U4 entry and pause rules, U6, S1–S4, D1, D2, Q1, Q4.

## 10. Sequencing and gates

**G1.** This file lifts no gate. Current permitted work remains owner review and freeze of design v2.1, then M01 reconciliation and qualification `[Repo]`.

**G2. Build order inside the chapter.** M01 to M05 in order, as master Q3 already has it. M06 next if AM-11(b) is approved. M07 and M08 only after OI-04.

**G3. Realism pilot (needs AM-11(a) and AM-12).** One station, the M05 shaper, built to R1–R8 inside the application as a preview-only review candidate. Exit evidence: the realism sign-off (R8), measured transfer and frame rate on the recorded reference devices for all three rungs of PV9, 2D to 3D parity, and the student test in section 11. The remaining stations are built only if the pilot passes. If AM-11(a) is refused, the pilot is station 1 on M01 instead.

**G4. Per-topic cycle additions to master Q4.** T0 adds the station reference and rights intake. T1 adds the station specification: hero, what-if cards with validated ranges, asset brief, anchors, parity fixtures. T2 adds asset intake with the provenance record (PV12). T3 adds R1–R8, PV9 on real devices and the clutter-budget checks (X1).

**G5.** A topic may be released with its Experiment tab before its station is ready (N8). A station is never released without its topic.

## 11. Chapter acceptance

| Check | Method | Pass |
|---|---|---|
| First-time learner, each tab | 5 to 8 students who find the topic hard `[Source]`, no faculty help | Each finds the moving part, starts, changes the intended variable, explains the result in their own words, resets `[Source]`, and finds the next step `[New]`; in Plant visit, points to the mechanism after X-ray `[New]` |
| Clutter budget | Automated browser test of the entry state of every activity and station | Every limit in X1 met |
| One model | Parity test between schematic, station and exported values at fixed cases, including jam states | Identical run identity and outcomes (master U7) |
| Realism | PV11 review | R1–R8 signed |
| Fallback | Forced no-WebGL, context loss and asset failure | Poster rung completes every what-if with no lost state |
| Performance | Recorded reference devices, master Q2 method | Measured budget from G3 met; 30 fps median |
| Accessibility | Master U6 and Q1 | Keyboard-only completion of every activity and station; reduced motion honoured |
| Traceability | Review of every learner-facing fact | Each maps to a closed source or a recorded faculty disposition; no open tag from C0.5 remains |

The student tests produce observed issues, not claimed learning gains (master L2, Q1).

## 12. Change log

| Revision | Date | Change |
|---|---|---|
| 0.1 | 15 December 2026 | First draft. Two experiential tabs, plant visit rules, topic register, source register, open items, proposed master amendments. |
