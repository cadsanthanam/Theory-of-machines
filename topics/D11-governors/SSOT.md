# D11 — Governors

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority E/R3 is provisional. Proposed prerequisites: M01,F01; exact API edges require review. Driving task: Distinguish mean-speed regulation from flywheel smoothing. Proposed interaction: Watt/Porter/Proell or spring-loaded type, equilibrium speed, sensitivity and stability. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs D11-A001… and D11-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own selected ideal equilibrium governor models. Candidate core: Watt h=g/ω²; derive Porter/Proell/spring geometry separately. Critical boundaries: Equilibrium not dynamic stability; friction/preload/travel. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Equilibrium not dynamic stability; friction/preload/travel.
Experiment: Watt/Porter/Proell or spring-loaded type, equilibrium speed, sensitivity and stability; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Distinguish mean-speed regulation from flywheel smoothing; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): h=.25,g9.81: ω≈6.26418 rad/s, rpm≈59.819. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.
