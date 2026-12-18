# K07 — Coriolis acceleration

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority N/R2 is provisional. Proposed prerequisites: K02,K05; exact API edges require review. Driving task: Predict direction for reversal of rotation. Proposed interaction: Rotating slot, relative sliding, vector direction, 2ω×v. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs K07-A001… and K07-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own rotating-frame relative motion; consume relevant geometry. Candidate core: a=aO+α×r+ω×(ω×r)+2ω×vrel+arel. Critical boundaries: Absolute vs relative velocity; reversal, zero terms. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Absolute vs relative velocity; reversal, zero terms.
Experiment: Rotating slot, relative sliding, vector direction, 2ω×v; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Predict direction for reversal of rotation; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): ω=3 k,vrel=.2 i gives Coriolis +1.2 j m/s². Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.

## 7. Chapter 2 master plan (18 December 2026)
The proposed design for this topic is in [the Chapter 2 master plan](../../chapters/CH02-kinematics/MASTER_PLAN.md), section 6.7: four objectives or fewer, the wrong ideas addressed, the equations and sign convention, the preset and its reference numbers, three Experiment activities with their sentences, one Plant visit station, four solved and practice cases, the assessment blueprint and the tests. Machine and preset proposed there: A plain turning arm, then the shaper drive of station 5 at 30 rev/min. On 18 December 2026 the owner decided against whole machines in the Chapter 2 Plant visit (plan section 0.5): the machine named here is superseded and the link lengths and numbers stand as the preset of the basic mechanism. Plan draft 1.7 replans the station as a bare rig on a strobe bench (plan rule 4.4 and heading 8 of this topic's section; the chapter rules are mirrored in [the Chapter 2 chapter SSOT](../../chapters/CH02-kinematics/SSOT.md), draft revision 0.1). That plan is a non-normative proposal; this file stays the sole topic SSOT and stays a draft. Sections 1 to 6 above are to be rewritten to the template from the plan (its build slice a) once the owner approves the chapter decisions. The owner decided on 18 December 2026 (KD-6, 15:47 UTC) that the prerequisites are K03 and K05 in place of K02 and K05 (finding G-04); the plan also moves the "reversal of rotation" task to the plain turning arm, because on a mechanism driven at constant speed a reversal leaves the Coriolis part unchanged (finding G-05); section 1 above is not changed until the topic is rewritten to the template (build slice a).

Candidate hand-check of section 5: executed on 18 December 2026 by `chapters/CH02-kinematics/reference/ch02_reference.py` (independent of any application code). Result: Coriolis +1.2 j m/s², as stated above. It is kept as fixture K07-F0. This is one executed check, not a qualification: source intake, the complete model tables, faculty review and every gate in section 6 remain BLOCKED.
