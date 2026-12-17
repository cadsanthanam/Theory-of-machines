# M02 — Mobility and mechanisms

Revision 0.2-experiment | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority N/R1 is provisional. Proposed prerequisites: M01; exact API edges require review. Driving task: Compute mobility from unfamiliar diagram. Proposed interaction: Count links/joints, multiple-joint equivalence, nominal planar mobility, exceptional cases. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs M02-A001… and M02-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Planar topology and independent constraint counting. Candidate core: M=3(n−1)−2j1−j2; common pin of k links counts k−1 binary revolute equivalents. Critical boundaries: Redundant constraints, disconnected graphs, special geometry: nominal mobility is not proof of actual mobility. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Redundant constraints, disconnected graphs, special geometry: nominal mobility is not proof of actual mobility.
Experiment: Count links/joints, multiple-joint equivalence, nominal planar mobility, exceptional cases; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Compute mobility from unfamiliar diagram; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): Four links/four lower pairs gives M=1; common ternary pin counts two pairs. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.

## 2A. Experiment and counting model (revision 0.2-experiment, development, preview only; owner delegated course-design decisions on 15 and 16 December 2026)
Status: draft; not faculty-approved; source and rights dispositions stay open. This section implements only the chapter SSOT M02 Experiment ("How many hands?" and "Count it"); the other five sections show "Draft: not written yet". It does not approve the starter text above.
- Counting model (`model.ts`): exact integer arithmetic, Mnom = 3(n-1) - 2 j1 - j2, a pin shared by k bodies is k-1 binary pairs, a guide is one pair, a maintained smooth contact is one scalar. The reviewed case table F01 to F23 is ported from branch `harden/m02` (commit 2bf73d18, SSOT section 2.2) with the same incidence rows. Disconnected cases (F12, F20) and the incompatible case (F15) are reported, not counted; the minus sign of F07 is kept. No rank solver and no claim of actual mobility: counts are nominal.
- Reference: `tests/reference-mobility.json` transcribes the independent fixture ledger of that branch (section 5 there); `tests/mobility.test.ts` also recounts each case with a separate scalar-restriction ledger, checks relabelling and joint-order invariance and k = 2, 3, 4 shared pins. All 20 valid rows and the three non-counted rows pass.
- Experiment shapes (`mechanisms.ts`): triangle (F05 incidence, mobility 0), four-bar (F01, 1), five-bar (F02, 2) and a braced four-bar (new local case E4: four-bar plus a diagonal brace pinned at B and D; B and D each join three bodies; n = 5, j1 = 6, Mnom = 0, matching the chapter SSOT what-if). Dimensions are arbitrary drawing units. Poses are exact circle intersections kept local to this topic (cross-topic ownership, OI-09; M03 will own the general four-bar solver). Four-bar: frame 4, crank 1.2, coupler 3.6, rocker 2.8 (a crank-rocker, so every crank angle closes). Five-bar: frame 4, cranks 1.5, links 2.6, handles 0 to 180 degrees; an impossible closure is refused and named ("cannot reach any further").
- Screen (`TryMobility.tsx`): one instruction, the stage, one handle (two for the five-bar; a "push the frame" handle that cannot move a rigid assembly), one observation after the first action, then four controls: mechanism choice, Count it, Reset, Next (Solved problems). Entry is paused on the four-bar. "Count it" shows links including the frame, joints (naming the shared pins), mobility, and the equation on request; the caveat that nominal counting can fail for special geometry stays visible (chapter SSOT M02 open item).
- Not done: "Hold this input" as a separate gesture (V4; the handles stand in for it, an unmoved handle is a held input), the 37-to-20 activity mapping, the other five sections, singular and redundant examples (F07, F14, F23 are in the table but not drawn), figures D01 to D05, assessment and solved problems.

## 2B. Plant station, Fixture bay (17 December 2026, development, preview only; owner request)
Status: draft; not faculty-approved; source and rights dispositions stay open. Chapter SSOT M02 "Pilot Plant station decisions" and PV15 are the rules; this section records what is built.
- Learning goal (draft wording): find out how many hands it takes to hold every bar of a frame still, and see why the count of bars and joints gives that number. Take-away `[New]`: mobility is the number of independent inputs needed.
- Frames (`station.ts`): four-bar (n 4, joints 4, hands 1), four-bar with a brace (n 5, joints 6, hands 0; the pins at B and D join three bars and count as two joints each) and five-bar (n 5, joints 5, hands 2). Hands needed are `countMobility` of the same case records the 2D Experiment uses; poses are `poseOf`. A unit test fixes these numbers to the chapter SSOT what-ifs.
- Loop: optional guess (0, 1 or 2 hands, locked after the test), test (move every hand, or push a rigid frame), outcome line (what was seen, whether the guess matched, the comparison with the four-bar as arithmetic of the count), Count it (counts, equation, caveat), then "What did you learn" after all three frames. A reach the bars cannot make is refused and says so (X4). Nothing is stored in run records.
- Scene: a Blender-rendered fixture bay (same building, windows and sun as the shaper room), a baked table with an upright tooling plate and the two pedestals that carry the fixed pins, and code-built bars, bushings, pins and hand knobs in four layers. Scripts in `assets/src/`, hashes in `assets/PROVENANCE.md`. Bars are 150 mm per drawing unit (frame pins 600 mm apart), arbitrary teaching sizes, not a named product.
- Not claimed: faculty review of the setting or the wording, a reference fixture (OI-11), real-device frame rate (OI-12), screen-reader and Firefox or WebKit checks, rendered-output rights beyond the repository's own statement.

