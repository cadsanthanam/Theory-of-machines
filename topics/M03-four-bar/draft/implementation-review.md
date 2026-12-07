# M03 lattice owner candidate — implementation checkpoint

Status: **partial candidate, draft; not T1/T2/T3/T4 acceptance.** This increment intentionally contains only the model-owned lattice domain, position/run API and scientific test supplements. No learner-facing runtime is represented as complete.

## Baseline and authority

P0 bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c (tree 6ee93af0578244973b76ac973f81c6448a366bba), direct child of B06 526e38f394035c724acbb8c70f8836ffe3b7ad82. Development runtime 553a49a2f4c7564d15c1b1cfc318a47d62aead02 is the ancestor of B06. Original master d572d394dee2c0eaab2458b838c41de24042039f; P0 master 92fafb302df890c631cbe05f70ec4aeeccde919b. P0 explicitly authorizes isolated candidate coding. B06 M03 scope is core; lattice lesson only. Continuous guidance is excluded. Topic-only changes; no shared files, legacy preview, existing fixtures or historical tests modified.

Pinned blobs:
- M03 SSOT: fb01a8dbaa1ad427b377e02f3f9f25982b11f976
- content.md: f62b008232ca2065ae55240d4b5b463fdb1f54a5
- fixtures.json: e68a977b84213d36aaf4d7f94036b11bac90c0dc
- reference-verification.json: 39cbf4ab70ecb51df574140ca24ebb7cc2fa741d
- review-ledger.md: f37d41013806a0f56ac3750f191ccbcfeff46fb7
- content-review.md: eba14239268d7eb384726136d8c41738a13d6c00
- instructional SVG subtree: 92aaef197ee4ef964242102cc178d0f34380bec6
- shared scientific-run.ts: 3c860786b9eb09d4a14ef58506115b615a274326
- lockfile: 28f7f63639f6538140d44ddc1680db2c64aa0016

Inventory preserved: six canonical sections, ten stable P001–P010 problems, four guided A001–A004 activities, historical A005–A008 assessment-task mappings to P007–P010, fourteen SVGs, nine presets, 61 current and 24 historical scientific records. Content 0.9.0-draft; editorial B01-B04.1-provisional. Model M03-planar-four-bar-exact / 1.3.0-draft; schema 1; planar-ccw-x-right-y-up.

## Requirement traceability and limits

| Area | Candidate implementation / evidence | Remaining |
|---|---|---|
| SSOT 2.1–2.3, strict SI snapshot and cyclic role mapping | model.ts, grid admission, exact integer-mm predicates; isolated schema and fixture checks | Broader schema adversaries and per-field diagnostics; independent check of all role/flag fields |
| SSOT 2.4–2.7, closure, Grashof, event/domain, assembly and geometry | domain.ts and model.ts; exact represented-coordinate circular guards, bounded outward cosine enclosure, event/regular query distinction, principal angles, coupler point and residual | Exact independent cutoff/next-float and high-precision adversaries; exhaustive field-level fixture comparisons and independent domain proof |
| SSOT continuous owner, 2.10 | Not implemented | BLOCKED: separate certified interval/component/seam contract and approval not in B06 lattice candidate scope |
| Master S2/S3, immutable snapshot/run | Shared createRun; model-owned createFourBarRun and verifyFourBarRun; query requires owner-verified immutable run; cursor separate | Session/capture/evidence integration, pause/stale/assistance/attempt semantics not implemented |
| Sampling, animation, locus trace, plots and visual controls | Point P query only; no trace or animation | Not implemented; sample only admitted regular components and exact event markers; never infer solver results in renderer |
| Six canonical sections and LO mappings | Academic source intact | No topic.ts, lesson.ts, task metadata, React Lab, diagrams/plot rendering or CSS in this increment. All six sections remain unimplemented as runtime. |
| P001–P010, A001–A004, primary/alternate and historical A005–A008 | Identifiers preserved; associated science exercised where fixture records exist | All learner tasks, predictions, hints, solutions, unseen scoring, evidence grading and answer separation remain unimplemented |
| E1/E2 notebook, backup, CSV/print, historical read-only | No application adapters, no extra store | BLOCKED for this increment; preserve exact run and objective/task/attempt version identity and re-solve/regrade |
| Accessibility and browser/draft isolation | No app registration or rendering; existing global baseline unchanged | No topic browser tests authored or executed; keyboard, zoom, focus, non-colour, responsive and full isolation qualification open |
| Rights/visual/faculty/prerequisite/T1–T4 | No academic content copied into new runtime; only original candidate equations and tests | All formal gates open; source/figure rights and final U7 approval not inferred |

The scientific requirements were inspected in detail; complete line-by-line teaching/source/SVG and M01 F03/F04 integration audit was not completed. The remaining learner-facing work must use that audit before authoring. This is not a claim of full SSOT compliance or full scientific qualification. Integer-mm internal arithmetic is an intentional exact lattice policy with SI boundary values, not a continuous solver. Regular intervals are represented-coordinate candidate intervals, not a certified continuous guide contract. Generic parameter/input diagnostics and failure outcomes without partial geometry are intentional initial limitations.

## Executed checks and reproducibility

Local direct Git access failed DNS. Shared scientific-run source transferred through the connector and verified against its exact pinned Git blob. Available Node 22.16.0, npm 10.9.2, TypeScript 5.8.3; required Node 24.23.0, npm 11.21.3 and locked dependencies unavailable. Strict isolated tsc emitted the two candidate modules and pinned shared contract; Node standalone test exited zero. See implementation-executed.json for commands, blob identities, counts, results and limitations. The isolated test used a SHA-256-verified projection of the exact pinned current/historical fixture settings and statuses; independent triangle-bearing oracle for regular positions. It did not compare every stored numerical reference field. Guard checks verify exclusion, not precise side classification for every boundary. No tolerance changed. Vitest suite authored but NOT RUN; Playwright NOT RUN, no screenshot captured. No pinned npm ci or GitHub Actions. M01 45 unit/45 browser per mode floor untouched.

## Owner API handoff

M07 Watt candidate: import fourBarSnapshot, createFourBarRun, fourBarModel and verifyFourBarRun from topics/M03-four-bar/model.ts at this commit, only after coordinator records candidate-use approval. Set lengthsSI on the exact admitted integer-mm grid, 1-based connected link indices, branch +/-1, dimensionless couplerU and couplerV. Use createFourBarRun(fourBarSnapshot(parameters)), inspect run.result.status, then fourBarModel.query(run, thetaRad) for a separate cursor. Valid data has O,D,A,B,P in SI, phiRad/psiRad principal, muRad/signedMuRad/acuteMuRad and closureResidualM. Never reinterpret event-limited as regular or infer pose from rejected results. Deserialized records or immutable shared-admission clones require await verifyFourBarRun(record) before query; it regenerates and compares canonical identity/result. No scientific solver copied to M07. Handoff requires exact model/domain blobs and the branch commit.

M08: continuous M03-planar-four-bar-exact-continuous 0.2.0-draft is BLOCKED, not exported or aliased. Needs separately authorized continuous input policy, certified regular interval endpoints/components/seam with independent cutoff and event tests. Do not round continuous lengths into the lattice or treat these represented intervals as continuous proof. K01 historical off-grid input requires approved replacement. No velocity or acceleration code.

## Coordinator integration requests (not changes)

- src/app/notebook-adapters.ts: after evidence adapter exists, integrate model-owned verification, immutable identity and historical read-only handling; regression: reject mutated result/hash/assistance and stale capture; re-solve/regrade under exact versions.
- src/shared/catalogue.ts and existing registry/build rules: review separately authorized continuous model versioning when appropriate; keep M03 draft unregistered in baseline preview/production. Regression: no draft navigation or assets leaked and M01 remains the only enabled baseline preview. No request to relax allowlists or test floors.
- Shared run admission: test the documented owner revalidation of immutable admission copies when wiring M03 session. Regression: a superseded request never becomes current and a cloned/mutated run cannot supply a pose.
- Execute pinned local npm ci, complete independent reference comparison and topic tests, then coordinator-authorized integration/browser qualification under unchanged baseline guardrails. No CI dispatch, promotion, deployment or integration in this branch.

Next M03 increment: finish native typed lesson/session/evidence/React Lab, full scientific qualification and learning/browser tests, after the outstanding source audit and scope decisions. No next topic initiated.


## P2-R implementation checkpoint (draft candidate; no acceptance)

Authority: P0 bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c; P2 e457ec934f9278c38f0f017e6de1f9ff1112594c, exact standalone prompt blob af526500734f15be0d1e40cc19a03fb84f349436. Direct parent 04ca9c224785b404ff0b6d6b64256074b57b060b. No registry or shared edits, no dispatch/deployment, no change to source manuscript, fixtures, SSOT, historical references or SVGs. Draft content 0.9.0-draft, owner model 1.3.0-draft. No gate promotion.

Implemented: topic.ts (draft manifest); lesson.ts (82 structured content blocks, six sections, 61 exact case inputs, ten problem mappings, four guided investigations, A005–A008 assessment mappings, 14 original SVG references); Figures.tsx (typed lesson figures, model-sourced planar mechanism and segmented plots); Lab.tsx and lesson.css (six routes, focused task controls, exploration, explicit hints/solutions, primary/alternate formative checks, playback, settings, reset/undo, comparison, capture/save/export). session.ts revalidates the actual shared immutable admission clone once through verifyFourBarRun and checks the request generation before retaining the branded owner run; cursor changes query that run. Edit/invalid/pending masks and exact event stop/reverse/seam behavior. sampling.ts supplies bounded fixed-grid rows, exact events and component endpoints, with no bridge over invalid components. assessment.ts rechecks exact case and reasoning requirements; evidence.ts validates versions/identity, re-solves observations and exports JSON/CSV with gap rows. Imported or revealed answers never confer independent mastery. model.ts adds latticeMargins for owner diagnostic arithmetic only; domain.ts unchanged.

Coverage trace:
- P001/P003/P005: authored worked examples, structured blocks and explicit reveal; exact case links; browser presentation unqualified.
- P002/P004/P006: practice fields and answer checks, executed exact learner-answer checks; P004 missing input rejected.
- P007/P008/P009/P010 (A005/A006/A007/A008): both variants, reasoning, model-owned observations where required, missing/blank response rejection, formative-only reveal/import; tests cover eight variants and evidence revalidation.
- A001: R01/R02/R03/R04/R04-upper; A002: impossible/degenerate/R06; A003: R05/180/upper/reverse/R06-pi/coincidence; A004: 0/180/P=A. Executed exact step and evidence checks for all seventeen listed steps. Guided prediction is a formative local prerequisite, not a durable independence award.
- F01–F14 assets preserved, referenced by structured lesson; inventory test only, no visual qualification.

Final isolated execution: draft/p2-isolated-results.json records source tree 9ca72fa263cc51cadd8f22e47dea59223ade4a02, exact tested blobs and detailed outcomes. Tests use explicit TS type erasure in connector V8 and test-only SHA-256/UTF-8/AbortController/UUID host shims; not a native compiler or browser. First intermediate run evidence retained in p2-isolated-first.json; CSV learning harness ReferenceError from missed Array<string> erasure was repaired in transformer, not suppressed in production code. Final: 3616 fixture assertions (61 current, 24 historical); 30168 Watt assertions (18 geometries, 2898 poses, 72 windows), 64 session checks, 89 learning/evidence checks; all four pass, total 33937. Fixture maxima: point 2.0816681711721685e-17 m, angle 8.881784197001252e-16 rad, residual 2.7755575615628914e-17 m. Watt: point 1.5265566588595902e-16 m, closure 1.1102230246251565e-16 m, sample metric 6.938893903907228e-17 m, refinement 0. Independent bearing oracle and projected error/span; checks are represented-coordinate samples, not continuum proof. Historical comparisons cover selected stored fields, not every historical reference field. Reproduce using tests/p2-isolated-run.cjs with a checkout and pinned source inputs; native Vitest wrapper tests/p2-repair.test.mjs and candidate-browser/m03.spec.ts authored but NOT RUN. Final Lab-only guard adjustment allows non-lab P007 check irrespective of previous session edit; this JSX was not executed by the isolated suites.

Blocked/unqualified: direct Git DNS; pinned Node 24.23.0/npm 11.21.3 and locked install unavailable, no full TypeScript build/native Vitest/Playwright or screenshots. Candidate browser config/build needs coordinator authorization, not baseline allowlist changes. Fixed segmented sampling is not adaptive curve-error certification; additional diagram angle/range annotation, complete print layout, objective progress presentation, keyboard/zoom/reflow/assistive-tech review and full visual/manual interaction audit remain unqualified or incomplete. No independent mastery: durable shared prediction/reveal/attempt provenance and independent credits not authorized. Faculty, source/rights, D1–D6, M01 F05, formal T1–T4 all remain open. No assertion of complete P2 closure.

M07 Watt owner handoff: model.ts f9fdd81fa8ad122f8f1da9c8f91553ed432b587f; domain.ts 0a24cdbd10031ffc6ac44de5081aa5d98fc5430b; topic.ts 66888457dfd64e179d3e1474b02be7980300b55f. Exact lattice owner remains M03-planar-four-bar-exact v1.3.0-draft. Use canonical snapshot, createFourBarRun and verifyFourBarRun; never copy solver. All 18/72 permitted Watt settings passed isolated reference checks; await coordinator candidate-use approval and pin containing commit, no M07 files edited. M08 continuous owner contract remains blocked: exact dyadic predicates, certified regular connected components/IDs, seamRegular, represented endpoint neighbor checks, sub-ULP gap preservation, exact target/forward reconstruction, continuous/lattice parity need separate implementation and approval. No continuous alias, rounding, velocities/accelerations, or K01 off-grid substitution.

Coordinator requests: S01 admission clone handled locally; S02 durable independent evidence remains blocked; S03 multiple/continuous API only under separate scope; S04 registry/candidate build eligibility; S05 SVG packaging/safe handling; S06 notebook integration and diagram/axis semantics; S08 isolated candidate-browser configuration and unchanged baseline regression floors. No changes to these shared concerns. Next: coordinator candidate integration and pinned native qualification, complete remaining presentation/accessibility/assessment-evidence work within authorization. Do not dispatch Actions or deploy.
