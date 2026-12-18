# K01 — Relative velocity: four-bar

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority N/R1 is provisional. Proposed prerequisites: M03; exact API edges require review. Driving task: Construct missing vector and calculate output speed. Proposed interaction: Scaled space and velocity polygons, analytic vectors, angular velocities. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs K01-A001… and K01-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Consume M03 pose; own four-bar velocity equations. Candidate core: vB=vA+ω3 k×rBA=ω4 k×rBO4; input vA=ω2 k×rAO2. Critical boundaries: Singular determinant; actual scaled graphical construction, no duplicate position solver. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Singular determinant; actual scaled graphical construction, no duplicate position solver.
Experiment: Scaled space and velocity polygons, analytic vectors, angular velocities; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Construct missing vector and calculate output speed; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): A=(.1,0), B=(.2,.1), O4=(.2,0), O2=(0,0), ω2=2 gives ω3=−2,ω4=−2 rad/s,vB=(.2,0) m/s. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.

## 7. Chapter 2 master plan (18 December 2026)
The proposed design for this topic is in [the Chapter 2 master plan](../../chapters/CH02-kinematics/MASTER_PLAN.md), section 6.1: four objectives or fewer, the wrong ideas addressed, the equations and sign convention, the preset and its reference numbers, three Experiment activities with their sentences, one Plant visit station, four solved and practice cases, the assessment blueprint and the tests. Machine and preset proposed there: Beam engine of station 3 (crank 30, rod 60, beam 70, frame 80 mm) at a declared 10 rad/s. On 18 December 2026 the owner decided against whole machines in the Chapter 2 Plant visit (plan section 0.5): the machine named here is superseded and the link lengths and numbers stand as the preset of the basic mechanism. Plan draft 1.7 replans the station as a bare rig on a strobe bench (plan rule 4.4 and heading 8 of this topic's section; the chapter rules are mirrored in [the Chapter 2 chapter SSOT](../../chapters/CH02-kinematics/SSOT.md), draft revision 0.1). That plan is a non-normative proposal; this file stays the sole topic SSOT and stays a draft. Sections 1 to 6 above are to be rewritten to the template from the plan (its build slice a) once the owner approves the chapter decisions.

Candidate hand-check of section 5: executed on 18 December 2026 by `chapters/CH02-kinematics/reference/ch02_reference.py` (independent of any application code). Result: ω3 = -2, ω4 = -2 rad/s, v_B = (0.2, 0) m/s, as stated above. It is kept as fixture K01-F0. This is one executed check, not a qualification: source intake, the complete model tables, faculty review and every gate in section 6 remain BLOCKED.
