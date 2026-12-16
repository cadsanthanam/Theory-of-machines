# M04 — Single-slider crank inversions

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority N/R1 is provisional. Proposed prerequisites: M01,M02; exact API edges require review. Driving task: Identify grounded link and trace relative motion. Proposed interaction: Frame choice, piston/oscillating cylinder/pump/rotary configurations; stroke. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs M04-A001… and M04-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own slider-crank positions/branches; identify grounded member separately for each inversion. Candidate core: Centered x=r cosθ±sqrt(l²−r²sin²θ); derive offset and actual inversion loop separately. Critical boundaries: Do not treat all inversions as identical slider geometry; dead center, infeasible root, branch meeting. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Do not treat all inversions as identical slider geometry; dead center, infeasible root, branch meeting.
Experiment: Frame choice, piston/oscillating cylinder/pump/rotary configurations; stroke; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Identify grounded link and trace relative motion; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): r=.05,l=.15 m, positive branch θ=0,π gives .20,.10 m; stroke .10 m. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.

## 2A. Experiment and runtime model (development, preview only; owner allowed preview-only M02 to M06 builds on 16 December 2026, 10:04Z)
Status: draft; not faculty-approved; rights and source dispositions stay open. This section implements only the chapter SSOT M04 Experiment "Turn the crank"; the other five sections show "Draft: not written yet".
- Model (`model.ts`): the frame-fixed chain only (draft SSOT of branch `harden/m04`, commit 3529750f, section 2.3): crank OA = r about O, rod AB = l, slider pin B on the guide line y = e; x = r cos q + b sqrt(l^2 - h^2) with h = e - r sin q. Queries return valid, tangent (|D| <= 1e-12 m^2), infeasible or invalid-input; the run gives the dead centres l + r and l - r (offset: sqrt((l +- r)^2 - e^2)) and the stroke S = 4 l r / (outer + inner), which is exactly 2r for e = 0. SI units in the model; mm on screen. Ranges follow the SSOT table (r .02 to .12 m, l .04 to .30 m, e -.08 to .08 m).
- Not ported: the crank-fixed, rod-fixed and slider-fixed charts (F09 to F11, F13, F14, F16, F18, F22, F23, F29, F31), because the mapping to rotary engine, oscillating cylinder and pump is open (OI-02); the certified binary64 predicates of the SSOT (F25 equality to 3.5e-18 m, F32 to F35); the event catalogue and intervals (not needed while the rod is longer than every crank offered); the comparison transform between charts (A001).
- Reference: `tests/make-reference-frame.py` (mpmath, 60 digits) computes poses by the circle-line construction and extrema by search plus a root find of dx/dq, a different route from the model's collinear closed form; it asserts the SSOT ledger values (F01 to F06, F12, F15, F17, F24, F26, F27, F30) to 1e-11 m before writing `tests/reference-frame.json`, which adds the chapter presets r = 30, 40, 50 mm with rod 140 mm. Unit tests compare the model to it (1e-10 m, 1e-8 relative; angles 1e-8 deg), check closure (rod length, guide line) on a seeded 400-sample sweep, the tangent rows F06 to F08 and the invalid-input rows F20 and F21. This is a reproducible check, not faculty approval.
- Screen (`TrySliderCrank.tsx`): one instruction, the stage (crank and rod lengths beside the bars, the stroke between the two dead centres), one handle (crank angle, 0 to 360), one observation after the first action (stroke is twice the crank; a dead-centre sentence at 0 and 180 degrees while paused), then controls: crank length (30, 40, 50 mm), Play or Pause, Reset, More, Next. Entry is paused (X8). More lists crank, rod, slider position, dead centres and stroke, and says that fixing a different link is not built. Crank 50 mm is a proposal (OI-06).
- Not done: prediction, branch choice, offset guide in the UI, the rod-shorter-than-crank what-if, "Fix a different link", figures, solved problems, assessment, recap, saved observations.
