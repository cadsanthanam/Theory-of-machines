# M07 — Special linkages

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority E/R3 is provisional. Proposed prerequisites: M02,M03; exact API edges require review. Driving task: Compare path error and mechanical advantage. Proposed interaction: Watt, approximate/exact straight-line linkages, toggle and steering geometry. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs M07-A001… and M07-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own selected Watt/exact straight-line/toggle/steering cases; reuse matching M03 geometry. Candidate core: Derive each closure and path error; steering cotδo−cotδi=t/L. Critical boundaries: Approximate versus exact path; toggle singularity, ideal steering. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 2B. Plant station, Vehicle bay and fixture shop (17 December 2026, development, preview only, DRAFT; station 7 is row I of the grand plan)
Status: draft; not faculty-approved; source and rights dispositions stay open (OI-04). Chapter SSOT M07 "Pilot Plant station decisions" and PV15 are the rules; this section records what is built.
- Learning goal (draft wording): find out where a hand toggle clamp moves its jaw a lot and where it hardly moves it, and see why the jaw nearly stops as the handle nears the dead-centre line. Take-away `[New]`: where the link and the arm line up, a big handle turn moves the jaw very little (displacement transmission, not force).
- Model (`model.ts`, `station.ts`): a hold-down toggle clamp as a planar four-bar (frame pivots D and A, handle crank AB, link BC, clamp arm DC carrying the jaw pad J). Every pose comes from circle-circle closure on the branch nearest the dead-centre line; unit tests compare it with a 50-digit independent calculation (`tests/make-reference.py`, `tests/reference.json`). The jaw measure is the distance the jaw point has travelled along its circular path from its lowest position (arc length, not height); the dead-centre position is where the link and the arm lie on one line (A, B, C collinear).
- Dimensions are PROPOSALS (OI-06): arm pivot D at the origin, handle pivot A at (83, 20) mm, handle crank AB = 32 mm, link BC = 81 mm, link pin C at (30, -20) mm in the arm's own frame, jaw point 105 mm from D along the arm. A hard stop sits 5 degrees past the dead-centre line (handle at 0 degrees; dead centre at a handle angle of 5 degrees). Nothing here is a qualified clamp drawing; no named product.
- Loop (PV15): optional guess (which part of the handle's swing moves the jaw most: opening, middle or last), then the learner moves the handle (slider, keys, Play), reads the jaw travel along its arc from the model, and tests three windows of the handle's swing (100 to 90, 60 to 50, 15 to 5 degrees). A window is tested when the handle has stood at both of its ends. The model's numbers: 13.7 mm in the opening window, 21.6 mm in the middle, 3.9 mm in the last. Count it (Show dead centre): the line angle, the jaw rate per degree of handle, how far back along its arc the jaw has come 5 degrees past dead centre (0.84 mm) and the equation of the rate.
- Test rule: a window counts when the handle has landed at both ends within 0.5 degrees, or passed through in a single move of 20 degrees or less. The guess is locked once a window is tested.
- Scene: a Blender-rendered vehicle bay and fixture shop (same building, windows and sun as the other stations, its own camera), a baked static base (bedplate, brackets, graphite pad, workpiece with holes) and live code-built handle, link, arm and pins, seen from the front; the handle's grip arc, the jaw arc and the dead-centre line are drawn on request. Teaching model, larger than life (0.06 units per mm). Scripts in `assets/src/`, hashes in `assets/PROVENANCE.md`.
- The station keeps its session in `plantStore.ts`. The 2D Experiment (`TryToggle.tsx`) shows the same clamp with the same model and shares the handle position with the station through the same session (chapter SSOT N6, X3); Play, the dead-centre line and the cue stay local to each page.
- Not claimed: faculty review, the dimensions, the stop angle and the windows (OI-06), the setting (OI-08), a qualified clamp geometry or source (OI-04), real-device frame rate (OI-12), screen-reader and Firefox or WebKit checks, rendered-output rights beyond the repository's own statement, any force, holding force, or "infinite force" (PV14: the model is displacement only), the Watt straight line and the steering examples (not built, no approved source).

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Approximate versus exact path; toggle singularity, ideal steering.
Experiment: Watt, approximate/exact straight-line linkages, toggle and steering geometry; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Compare path error and mechanical advantage; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Compare 2d-only and optional 2d-primary based on actual spatial objective benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): Track1.5 m, wheelbase3 m, inner45° gives outer atan(1/1.5)≈33.690°. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.
