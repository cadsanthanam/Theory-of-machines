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
