# V03 — Forced vibration and resonance

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority E/R2 is provisional. Proposed prerequisites: V01,V02; exact API edges require review. Driving task: Predict resonance shift and transient vs steady response. Proposed interaction: Harmonic excitation, amplitude/phase response, frequency sweep. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs V03-A001… and V03-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own harmonic forced response, consume free primitives. Candidate core: X=F0/sqrt((k−mω²)²+(cω)²), phase atan2(cω,k−mω²). Critical boundaries: Undamped resonance no finite steady solution; transient vs steady, peak vs natural frequency. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Undamped resonance no finite steady solution; transient vs steady, peak vs natural frequency.
Experiment: Harmonic excitation, amplitude/phase response, frequency sweep; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Predict resonance shift and transient vs steady response; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): m1,k100,c2,F0=1,ω10: X=.05 m,phase π/2. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.
