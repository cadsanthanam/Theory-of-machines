# <ID> — <Topic title>

Revision: 0.1 | Status: draft | Master: exact approved revision/commit and scope (check current root SSOT.md) | Reviewer: pending

Complete all sections before approval. This template is not a specification; replace every placeholder and justify non-applicable items. Keep topic-specific details here; refer to master rules by ID, do not copy them. Include complete student-facing explanations and problem solutions here or reference exact versioned local content blocks implementing this contract. Do not create additional normative SSOTs within a topic.

## 1. Learning scope and sources

- Topic ID, title, family, prerequisites and scientific model-owner dependencies (IDs/API versions, acyclic), required prior skills, duration, core/enrichment status (subject to syllabus). Stable local subsection IDs for authored subtopics; preserve six canonical sections. Identify prior released prerequisites or approved equivalent refresher.
- Two to four measurable objectives: `LO1...` with activity and assessment IDs; state excluded content and why.
- One authentic application, driving question, likely misconceptions, weak-learner scaffolds and transfer goal.
- Source map: source ID + original file hash + page/figure/problem/paragraph locator; rights and review status; each numerical answer classified as retained, corrected, replaced or blocked. Keep permission-restricted material outside public Git. Reference approved local `reference/` items by path. Inspect all relevant diagrams and handwritten calculations, not just extracted text.

## 2. Complete scientific model

For each supported model/variant:

| Item | Required specification |
|---|---|
| Identity | Model ID/version, owner topic and dependencies, exact/approximate/illustrative label. The middle number of the version rises when a public function is added or changed, or when a status or a result changes; the last number rises for a change that no caller can see |
| Geometry | Named coordinate frame, origins, signs, diagram, joint/link identities, branches, reference angle/time |
| Assumptions | Rigid/ideal constraints, omitted forces, constant or variable speed, physical limitations |
| Inputs | Every key, symbol, meaning, SI unit, display unit, allowed range (inclusive/exclusive), step, default, conversion, cross-field constraint |
| Equations | Complete derivation, intermediate and final expressions, symbol definitions and dimensions, exact and approximate variants distinguished |
| Outputs | Every quantity, definition, unit, sign, valid/undefined status and display precision |
| Method | Exact algorithm, branch/root choice, numerical method, grid, event localization, termination, maximum work, tolerance |
| Boundary | Invalid input, no assembly, degeneracy, singularity, unsupported domain, zero cases, discontinuities, event-limited result, recovery |
| Sampling | Query coordinate, ranges, endpoint inclusion, exact vs permitted interpolation, sample/export steps and convergence |
| Verification | Independent references, tolerance with absolute/relative scales, residual checks, benchmark IDs and expected results |

Provide a parameter table for each mode; no “etc.” or unspecified valid ranges. A separate formula summary is not a substitute for derivation. Use master S1–S4. If another topic owns the equations, reference its exact API/version, provide only additional physics and integration fixtures here. Never duplicate a shared model. Conceptual interactive models specify topology/constraint logic, correct classifications and allowed states even without numerical outputs.

## 3. Teaching content and experiment design

Specify actual content, not instructions to a future writer. Use the six section routes from L1/U1.

| Section | Contents to author and approve |
|---|---|
| Introduction | Authentic example, question, prerequisite refresher, objectives |
| Concepts | Ordered explanations, symbols and units, annotated figure IDs, prediction, misconception correction |
| Experiment | Guided task(s): prediction, preset, action, observation, expected qualitative/numerical relationship, explanation, transfer; explore parameters and comparison |
| Solve | Reviewed worked and unseen practice cases; stepwise explanation, diagram construction where relevant; exact case-to-lab mapping |
| Assessment | Unseen question or manipulation per objective; answer rule, feedback, hints, retry behaviour |
| Summary | Concise formula/condition sheet, physical assumptions, takeaways, next topic |

For each task use ID, objective, prerequisites, learner-facing wording, exact actions, starting state, observable evidence, pass/retry criteria, feedback and transfer. Avoid unnecessary activities: each must advance an objective. For each problem use ID, source/disposition, difficulty, given/unknown, units/sign, exact geometry, approved answer, independent derivation, tolerance, stepwise explanation and preset reference; distinguish graphical measurement error from analytic tolerance. For generated cases specify seeded algorithm, valid constraints, attempt cap and reviewed fallback. For conceptual questions define accepted reasoning and misconceptions, not invented numerical targets.

## 4. Topic-specific GUI and interaction contract

Use common shell and design tokens (U1–U7). Specify only differences and content-specific details.

- Layout and priority per section: labelled sketch/wireframe or precise component sequence; desktop and mobile order; primary task; essential vs advanced controls.
- Parameter schema: control type, units, range/step/default, preset values, conditional visibility and effect, validation message, whether a change triggers recomputation. Hidden effective values remain visible in metadata/export.
- Diagram: geometry, anchors, labels, colours/line patterns, axes, dimensions, physical/vector scales, optional layers, branch selection, keyboard/text equivalent; specify relationship to actual model query.
- Visualization policy (U7): choose 2d-only, 2d-primary or 3d-primary and justify against objectives; for 3D define model anchors/transforms, coordinate mapping, fidelity, display-only features, controls, asset rights, fallback, budget and synchronization/context-loss tests. No second solver.
- Plot/table: each series, independent variable, units, range policy, sample grid, invalid gaps, exact cursor synchronization, output validity, displayed quantities and accessible numeric alternative.
- Playback: physical vs display time, initial pose, feasible intervals, event handling, scrub/step and reset, pause behaviour, nearest-feasible cursor tie/branch rule.
- Construction if relevant: allowed tools, sequence, constraints, tolerances, snap/undo, keyboard path, reveal policy and scoring.
- Compare, task feedback, saved observation, export and invalid/recovery states. Specify exact user-visible text for special scientific states. No unsupported or inert controls.

## 5. Verification cases and source approval

Include fixture table (actual numeric expected values in local tests/fixtures or here, never invented): ID, model/version, all effective inputs and query, independent method/source, expected outputs, tolerances, expected status, purpose. Minimum categories as applicable: ordinary source-style case, independently derived nominal case, limit/zero, invalid cross-field, singular/branch/event, symmetry or property, grid convergence/energy balance, exact/approx agreement within declared range. For qualitative model, expected topology/classification and invalid states.

Browser scenarios: first-run guided activity, parameter edit and invalid recovery, model query/plot/table agreement, build task and unseen assessment, keyboard-only route, mobile route, save/reload/export reparse and relevant scientific edge. Reference shared tests rather than reprinting master Q1. Add source answer discrepancy table and rights approval. Include objective → activity → assessment → fixture/test mapping, compact table or derived report.

## 6. Implementation and readiness

List only files needed in this topic's directory: `topic.ts`, `lesson.ts`, `model.ts` or owner model import, `Lab.tsx`, relevant assets, reference material and tests. Declare model dependencies and public API. No separate file-build manifest. Note required shared component changes and get master approval if contracts change.

| Gate | Status (PASS/FAIL/BLOCKED/NA) | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | To complete |
| Source/rights and faculty content review | BLOCKED | To complete |
| Scientific and content tests | BLOCKED | Not executed |
| Integrated browser/UX/accessibility | BLOCKED | Not executed |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed |

Record exact approved master/topic commits, reviewer, date, lock/content/model versions, CI run, artifact checksum, evaluation and public smoke results, rollback target and actual URL when available. Keep manifest draft/ready/release-enabled distinct from verified deployed release. Do not claim qualification from planned tests or mockups. Mark NA only with reason; all blocking defects resolved before release. Future changes to model, source answers, scope or user interaction update this same SSOT and affected tests.
