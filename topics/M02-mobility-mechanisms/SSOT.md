# M02 — Mobility and mechanisms

Revision 0.3-sections | 22 December 2026 | Status: draft, preview only (all six sections now hold authored draft content; no source review, no faculty approval) | Read against master SSOT revision 0.11 at development commit 339fb2b; master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md). Sections 1, 2, 4 and 5 are the starter text. Sections 2A, 2B and 3A record what is built in the preview build; section 3 and section 6 are kept in step with them.

## 1. Scope and source intake
Catalogue source/priority N/R1 is provisional. Proposed prerequisites: M01; exact API edges require review. Driving task: Compute mobility from unfamiliar diagram. Proposed interaction: Count links/joints, multiple-joint equivalence, nominal planar mobility, exceptional cases. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs M02-A001… and M02-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Planar topology and independent constraint counting. Candidate core: M=3(n−1)−2j1−j2; common pin of k links counts k−1 binary revolute equivalents. Critical boundaries: Redundant constraints, disconnected graphs, special geometry: nominal mobility is not proof of actual mobility. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
All six sections are written as drafts for the preview build (revision 0.3-sections, 22 December 2026). Section 3A is the record; this is the design in short.
Overview (`intro`): an excavator arm that needs three inputs and a car engine that needs one, the driving question "How many inputs does a machine need?", a first question to hold until the Recap, what the learner should know before starting, and the scope.
Concepts: seven ideas, each with a one-sentence gist and a fuller explanation: three freedoms of a loose flat part, finding the links, what each joint takes away, a pin through three links, the mobility count, what the number means, and when the count can mislead. Three common slips and one unmarked guess lead into the Experiment.
Experiment: "How many hands?" and "Count it", unchanged from section 2A.
Solved problems (`solve`): four worked examples shown a step at a time, each beside an unseen practice problem with a hint and a full solution.
Assessment: eight questions on mechanisms the Experiment does not show, one at a time, with exact whole-number marking, a hint after a failed try and progress by objective.
Recap (`summary`): the take-away sentence, the count at a glance, the answer to the first question, limits, three recall questions, a glossary, print and the link to the next topic.
The objective to activity to worked example to practice to question map is in section 3A and is checked by `tests/content.test.ts`. This is draft content: it is not a finished or approved lesson.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): Four links/four lower pairs gives M=1; common ternary pin counts two pairs. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
State on 22 December 2026: preview-only draft. `topic.ts` keeps `status:"draft"`, so the topic is in the preview build and not in the production build. Built so far: the counting model and Experiment (2A), the Plant station (2B) and the five written sections (3A), with topic-local unit tests that run (`tests/README.md`). Nothing here lifts a gate. All gates stay BLOCKED: source intake and rights (OI-01, OI-14), official syllabus, a complete scientific SSOT (sections 1, 2, 4 and 5 are still starter text), faculty review and approval of the wording, examples and names (F-2), browser, device, screen-reader and evidence qualification, and release. Browser tests for the written sections have not been run (no Playwright browsers on the authoring machine): BLOCKED, not passed. T0/T1 intake via draft/PROMPT.md is still open.

## 2A. Experiment and counting model (revision 0.2-experiment, development, preview only; owner delegated course-design decisions on 15 and 16 December 2026)
Status: draft; not faculty-approved; source and rights dispositions stay open. This section implements only the chapter SSOT M02 Experiment ("How many hands?" and "Count it"). At revision 0.2 the other five sections showed "Draft: not written yet"; since revision 0.3-sections they hold draft content (section 3A). It does not approve the starter text above.
- Counting model (`model.ts`): exact integer arithmetic, Mnom = 3(n-1) - 2 j1 - j2, a pin shared by k bodies is k-1 binary pairs, a guide is one pair, a maintained smooth contact is one scalar. The reviewed case table F01 to F23 is ported from branch `harden/m02` (commit 2bf73d18, SSOT section 2.2) with the same incidence rows. Disconnected cases (F12, F20) and the incompatible case (F15) are reported, not counted; the minus sign of F07 is kept. No rank solver and no claim of actual mobility: counts are nominal.
- Reference: `tests/reference-mobility.json` transcribes the independent fixture ledger of that branch (section 5 there); `tests/mobility.test.ts` also recounts each case with a separate scalar-restriction ledger, checks relabelling and joint-order invariance and k = 2, 3, 4 shared pins. All 20 valid rows and the three non-counted rows pass.
- Experiment shapes (`mechanisms.ts`): triangle (F05 incidence, mobility 0), four-bar (F01, 1), five-bar (F02, 2) and a braced four-bar (new local case E4: four-bar plus a diagonal brace pinned at B and D; B and D each join three bodies; n = 5, j1 = 6, Mnom = 0, matching the chapter SSOT what-if). Dimensions are arbitrary drawing units. Poses are exact circle intersections kept local to this topic (cross-topic ownership, OI-09; M03 will own the general four-bar solver). Four-bar: frame 4, crank 1.2, coupler 3.6, rocker 2.8 (a crank-rocker, so every crank angle closes). Five-bar: frame 4, cranks 1.5, links 2.6, handles 0 to 180 degrees; an impossible closure is refused and named ("cannot reach any further").
- Screen (`TryMobility.tsx`): one instruction, the stage, one handle (two for the five-bar; a "push the frame" handle that cannot move a rigid assembly), one observation after the first action, then four controls: mechanism choice, Count it, Reset, Next (Solved problems). Entry is paused on the four-bar. "Count it" shows links including the frame, joints (naming the shared pins), mobility, and the equation on request; the caveat that nominal counting can fail for special geometry stays visible (chapter SSOT M02 open item).
- Not done: "Hold this input" as a separate gesture (V4; the handles stand in for it, an unmoved handle is a held input), the 37-to-20 activity mapping, singular and redundant examples in the Experiment itself (F07 and F14 are now drawn in the written sections, F23 is not drawn), figures D01 to D05. The other five sections, solved problems and assessment were not done at revision 0.2; see section 3A.

## 2B. Plant station, Fixture bay (17 December 2026, development, preview only; owner request)
Status: draft; not faculty-approved; source and rights dispositions stay open. Chapter SSOT M02 "Pilot Plant station decisions" and PV15 are the rules; this section records what is built.
- Learning goal (draft wording): find out how many hands it takes to hold every bar of a frame still, and see why the count of bars and joints gives that number. Take-away `[New]`: mobility is the number of independent inputs needed.
- Frames (`station.ts`): four-bar (n 4, joints 4, hands 1), four-bar with a brace (n 5, joints 6, hands 0; the pins at B and D join three bars and count as two joints each) and five-bar (n 5, joints 5, hands 2). Hands needed are `countMobility` of the same case records the 2D Experiment uses; poses are `poseOf`. A unit test fixes these numbers to the chapter SSOT what-ifs.
- Loop: optional guess (0, 1 or 2 hands, locked after the test), test (move every hand, or push a rigid frame), outcome line (what was seen, whether the guess matched, the comparison with the four-bar as arithmetic of the count), Count it (counts, equation, caveat), then "What did you learn" after all three frames. A reach the bars cannot make is refused and says so (X4). Nothing is stored in run records.
- Scene: a Blender-rendered fixture bay (same building, windows and sun as the shaper room), a baked table with an upright tooling plate and the two pedestals that carry the fixed pins, and code-built bars, bushings, pins and hand knobs in four layers. Scripts in `assets/src/`, hashes in `assets/PROVENANCE.md`. Bars are 150 mm per drawing unit (frame pins 600 mm apart), arbitrary teaching sizes, not a named product.
- Update (18 December 2026, owner: "proceed with identified enhancements"; `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` plan item P2-2): the learner can take hold of a hand pin on the fixture (the yellow knob under the pin letter B; in the five-bar also D) and turn its bar by hand, with the shared drag of station 4 (`src/shared/plant/drag.ts`, `TurnGrab.tsx`). The pointer's angle about the fixed pin (A, or E for the right hand) goes to `dragHand` in `station.ts`, which moves that hand the short way in whole degrees, keeps a five-bar hand inside its own range and then calls the same `moveHand` as the slider, so a reach the bars cannot make is refused in the same words and the scene still solves nothing (X3, X4). Target at least 44 px; while Look around is on the drag moves the camera. The sliders and the keys remain the equal route (X9). One hint ("Drag pin B to turn the bar", or "Drag pin B or pin D to turn a bar") shows until the first drag; a rigid frame has no hand pin and no hint.
- Update (18 December 2026, plan item P2-4, tap a part to name it, chapter SSOT PV6): a tap on a part of the 3D machine names it in one line under the stage; a tap on nothing lets go. The tap is matched against each part's reach on the stage for the pose and camera on show, a target at least 44 px across (`src/shared/plant/picking.ts` `pickPart`; the reach is in `fixtureView.ts`), so a thin link can be tapped along its whole length. A drag (of a part, of the camera, of the page) is never a tap. A press on a label chip does the same. The keyboard and screen reader route is the "Name a part" list inside More (X9), so the controls on screen stay as few as before (X1). The line is display only: naming a part changes no model value, record or outcome. Each bar's sentence is built from the rig's own data (`barRole`): "A rigid bar pinned at A and B. It counts as one link.", then "Pin A is fixed to the plate." when one of its pins is fixed, then "A hand moves the bar by pin B." only on an input bar whose free end carries a hand knob. The plate: "The plate does not move. It carries the fixed pins A and D." (A and E on the five-bar). When the rig changes, a bar named before is named again from the new rig, or let go of when the new rig has no such bar. Draft `[New]` wording for faculty review.
- Not claimed: faculty review of the setting or the wording, a reference fixture (OI-11), real-device frame rate (OI-12), screen-reader and Firefox or WebKit checks, rendered-output rights beyond the repository's own statement.

## 3A. Written sections (revision 0.3-sections, 22 December 2026, development, preview only; owner direction of 22 December 2026)
Status: draft; not source-reviewed; not faculty-approved; no approval, gate, eligibility or release status is lifted. Every sentence, example and number below is newly written for this topic (OI-14). Nothing is copied from the lecture notes or from a textbook, and the review-branch manuscript (`review/mechanisms-b06`, read only) was used as a list of ideas to cover, not as text.
- Objectives (from `topic.ts`, unchanged): the first is to count links and joints correctly, including the frame and shared pins; the second is to find the nominal mobility and explain what the number means. The starter text asked for two to four objectives; two are kept as a draft proposal.
- Files: `lesson.ts` (reading text, recap, learning map), `content.ts` (the sixteen problems), `sketches.ts` and `Sketch.tsx` (drawings), `Sections.tsx` (Overview, Concepts, Recap), `Problems.tsx` (Solved problems, Assessment), `Lab.tsx` (routing by section), `lesson.css` (styles added under one marked block). `model.ts`, `mechanisms.ts`, `TryMobility.tsx` and the Plant station files are unchanged.
- Numbers: no answer is typed into the content. Each problem names a case of the model's own table and takes its links, joints, contacts and mobility from `countMobility`; the worked steps print the same values. The choice answers ("what the number means", "can the block still slide", "can you trust the count") are keyed to the mobility and to the geometry class the model records, and the content throws if the model disagrees.
- Independent reference: `tests/reference.mjs` does not import the model. It holds its own hand-typed list of parts and joints for each problem and reaches each answer three ways (the answers written by hand, a loop rule, and a ledger of single restrictions); all three must agree. Its output is `tests/content-reference.json`, and `tests/content.test.ts` checks every marked answer against it.
- Drawings: built in code from the model's case incidence (which links meet at which joint) and a hand-placed layout per case, so a drawing cannot show a different mechanism from the one that is counted. Each has a text description ("The drawing in words"). No figure file was brought over from the review branch, because that branch has no per-asset provenance record for the M02 figures. D01 to D05 stay not done.
- Marking: whole numbers are marked exactly, a minus sign is accepted typed either way, an unfinished answer is not marked wrong, and feedback and hints never print the answer. Practice shows the full solution after a real attempt. Assessment answers and the open question survive a move to another section and back; they are held for the browser session only. Nothing is written to the notebook or to run records (E1 evidence is not built).
- Shared components: the shared Solved problems and Assessment pages (`src/shared/learning`) and the kinematics reading page were not used, because they have no place for a drawing and their wording is tied to drawn-vector tasks. The pure helpers of `src/shared/learning` (marking and field builders) are used read-only. Nothing in `src/shared` was edited.
- Station exit: because Solved problems is now written, the Plant station's last button leads there (`writtenSolve` in `src/app/plant-visit.ts`), as it does for M01.

Learning map (checked by `tests/content.test.ts`):

| Objective | Experiment activity | Worked examples | Practice | Questions |
|---|---|---|---|---|
| Count links and joints | M02-A001 "Count it" | M02-P001, M02-P002 | M02-P005, M02-P006 | M02-P009 to M02-P012 |
| Find the nominal mobility and explain it | M02-A002 "How many hands?" | M02-P003, M02-P004 | M02-P007, M02-P008 | M02-P013 to M02-P016 |

Problems (case of the model's table, then the counted values n, j1, j2 and Mnom):

| Id | Kind | Mechanism | Case | n | j1 | j2 | Mnom |
|---|---|---|---|---|---|---|---|
| M02-P001 | worked | crank, rod and sliding block | F04 | 4 | 4 | 0 | 1 |
| M02-P002 | worked | three bars that share a pin | F03 | 4 | 4 | 0 | 1 |
| M02-P003 | worked | cam and follower | F13 | 3 | 2 | 1 | 1 |
| M02-P004 | worked | one block on two parallel guides | F07 | 2 | 2 | 0 | -1 |
| M02-P005 | practice | arm with a sliding sleeve | F21 | 5 | 4 | 0 | 4 |
| M02-P006 | practice | three bars on a fixed pin, plus an end bar | F22 | 5 | 4 | 0 | 4 |
| M02-P007 | practice | arm with a disk on a track | F16 | 3 | 2 | 1 | 1 |
| M02-P008 | practice | two bars and the frame | F05 | 3 | 3 | 0 | 0 |
| M02-P009 | question | two bars in a row | F08 | 3 | 2 | 0 | 2 |
| M02-P010 | question | two bars on a fixed pin, plus an end bar | F18 | 4 | 3 | 0 | 3 |
| M02-P011 | question | bars and one three-cornered plate | F09 | 6 | 7 | 0 | 1 |
| M02-P012 | question | a pinned bar and a loose bar | F12 | not counted: the loose bar is not part of the mechanism, which has 2 links | | | |
| M02-P013 | question | a disk on a track | F06 | 2 | 0 | 1 | 2 |
| M02-P014 | question | two blocks pressed together on a guide | F19 | 3 | 2 | 1 | 1 |
| M02-P015 | question | three bars on one fixed pin | F10 | 4 | 3 | 0 | 3 |
| M02-P016 | question | two bars in one straight line | F14 | 3 | 3 | 0 | 0 |

The first two worked examples, the first two practice problems and the first four questions ask for the counts only; the mobility column is given for the record. No question uses a mechanism shown in the Experiment. M02-P004 and M02-P016 carry the caveat that the count can mislead (a repeated guide, and three pins in one line).

Draft proposals for faculty (none is approved; each is marked so here and stays open):
- P-1, the name of the formula. Learner screens call it "the mobility count" and give "degrees of freedom" as the other name for mobility. No person's name is shown, because which name and spelling to teach is faculty item F-2 (audit findings A-11 and A-12, plan item P0-8). Proposal: once faculty choose, show the chosen name once in Concepts and once in the Recap glossary. A unit test keeps the names off the screens until then.
- P-2, the notation. n for links counting the frame, j₁ for joints that take away two freedoms (pins and slides), j₂ for contacts that can slide, M for mobility. This is the model's notation; the source's mobility-criterion notation is still to be reconciled (OI-01).
- P-3, the application. An excavator arm (three cylinders, three inputs) against a car engine (one input). Generic machines, no named product, no measured data.
- P-4, the meaning and the caveat. "Mobility is the number of separate inputs needed to hold every link in place", taken from the chapter take-away; M = 0 is called a rigid frame, a negative M is called a warning that the count has taken away too much, and the count is called a first check that does not look at lengths or angles.
- P-5, the plain words. "Freedom" for one independent motion, "pin" and "slide" before "joint", "contact that can slide" for a higher pair. The engineering terms lower pair and higher pair are not used yet; they belong with F-2.

Not done:
- The one-freedom criterion and the chain test of the review manuscript, and a redundant-freedom example (a roller that can spin without moving anything else).
- A link from a problem to the same case opened in the Experiment (the Experiment draws four shapes only).
- Notebook and evidence records for these sections (master E1, E2), and a saved assessment state across browser sessions.
- The "Spot the mechanism" item for the chapter page (OI-18) and the 37-to-20 activity mapping (V8).
- Figures D01 to D05, and any figure from the review branch.
- Browser tests for the written sections, real-device checks, screen-reader checks, and faculty reading of every sentence.
