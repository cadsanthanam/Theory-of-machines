# Project status and resumption checkpoint

Operational record, not a normative SSOT. Update on substantive gates; verify current Git refs and evidence before relying on this snapshot.

## Verified baseline (3 December 2026)

| Item | Identity / state |
|---|---|
| Master SSOT | v0.9; approval commit 9d1650b89e953338ab0683c961940ea8b42be85e; scoped UI-06A–G; final freeze open |
| Tested application source | 740e8eedfac968d2dd35eed78ba62cbda9f93566 |
| Qualification | [47141528857](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47141528857), preview + production matrices passed; 38 unit and 72 browser tests across both |
| Public preview | [v2.1](https://cadsanthanam.github.io/Theory-of-machines/); [deployment 47143778784](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47143778784); 13 public file hashes verified via HTTPS |
| Deployment evidence | [ui-v21-preview-result.json](../deployment/ui-v21-preview-result.json); evidence commit 436152c1202c7bcb0ed6dad43196dd86f3c16d84 |
| Rollback | v2.0 exact archive, recorded in deployment evidence; Actions archive retention is finite; owner should keep verified archives locally |
| Catalogue | 52 entries; 312 section routes; not an approved syllabus |
| Native M01 | [draft review SSOT](../topics/M01-links-joints/SSOT.md); six sections and SVG model review slice; not release-enabled |
| M03 | [v0.6 draft](../topics/M03-four-bar/SSOT.md); legacy preview preserved; native migration not completed |
| Other topics | 50 planned catalogue entries; no authored topic SSOTs on this baseline |

## Open requirements (not waived by the preview)

- UI-06H owner visual review and freeze; shared session/run contracts S2/S3 and E1/E2 production storage/evidence; first topic U7 genuine 3D reconciliation or explicit approved policy; full M01 academic/science/source and rights disposition.
- Q2 real-device performance and manual accessibility/zoom, remaining workspace patterns as needed; approved syllabus and reviewer/reference-device decisions; production host/header/security qualification.
- Production currently excludes all draft lesson entries. The build verifier and tests explicitly protect the current M01-only draft review and all-planned production baseline. Before releasing a topic, update these baseline-specific assertions and registry allowlists under an approved scope, maintaining isolation and cumulative coverage.
- The lock is established for the current baseline; future dependency changes require reviewed resolution, locked install and regression. Historical audit and source documents do not confer current approval.
- Private source originals are not in Git; request cleared source material from the owner when needed. Do not reconstruct missing content or claim review of unavailable sources.

## Next permissible work

Owner reports successful Windows local setup and browser launch on 3 December 2026. This verifies the interactive local setup only, not full dual-mode qualification or an explicit visual freeze. Reconcile M01 topic SSOT with master v0.9 and approved science/rights, complete applicable shared requirements and execute Q4. No M02 implementation before the preceding gate. Local-first operational setup does not imply completed platform or academic qualification.

Local-first setup and browser operation are owner-confirmed; full Linux/WSL dual-mode qualification remains unexecuted. No new public build is required for operational-only changes.

## M01 foundation slice — development candidate

Introduces the S2 model-neutral canonical JSON / SHA-256 identity and immutable run types, M01 swept-run capture adapter using the existing pose solver, versioned provenance for new pose-dependent notebook records, and topic-local scientific regression tests (including the relocated 600-pose oracle), an actual IndexedDB browser-record assertion and a strengthened minimum unit test gate (24 per build mode). Existing records are preserved. The on-screen live session still uses the previous preview state; this is not full S3 session admission, E1 import/migration or E2 qualification. No change to master, physical equations, lesson content, visual freeze or M01 approval status. Local candidate tests and full qualification are pending; no Actions run authorized. F01 was committed at 74cdf6ccd3caae663e5216bbe3078527f6c4f322; no new executed qualification evidence supplied.

## F02 — live run/cursor session (cumulative development candidate)

F02 integrates the M01 admitted run with the actual experiment, metrics, inspector, pose-dependent assessment and notebook capture. New shared latest-request admission rejects obsolete/mismatched results, preserves input identity and accepts an abort signal; no worker is introduced for this analytic model. The topic-local session owns committed settings, cursor, 30-case history, invalid draft flags and playback. The camera remains mounted while no current geometry is shown. The original physical model and lesson content are unchanged. Static review also corrected the F01 exported swept-model type (otherwise callers could not access query without narrowing). Seven additional unit tests and one cross-browser session regression (three projects per mode) were authored; mandatory thresholds 31 unit and 39 browser per mode, with explicit session-suite count. Existing local setup confirmation is not a pass of F01/F02. No GitHub compute or publication authorized. Next: execute cumulative local F01/F02 checks, repair any defects, then F03 notebook/import/export and evidence integrity, preserving M01 science/rights/visual/3D and formal release gates. Do not start M02.

## F03 — notebook and evidence (development candidate)

Adds bounded versioned notebook codec, atomic merge/delete/clear, partitioned backups, registry-gated import validation, M01-owned re-solve and regrading, three actual paused comparison captures, detail/print/CSV outputs and legacy read-only/ungraded handling. Existing DB identity, prior records, master, equations and lockfile retained. F01/F02 execution evidence still not supplied. F03 adds nine unit tests and one three-browser notebook backup/restore regression; mandatory minimums 40 unit and 42 browser per mode. Local execution pending. No Actions or publication. Next: local cumulative qualification and repair; F04 first-topic source/science/rights/3D policy reconciliation and remaining common requirements (persistent display preferences, reference devices, production host and syllabus decisions). No M02 implementation before M01 gate.

## F04 — M01 reconciliation (development candidate)

Reconciled the initial M01 source range and four embedded illustrations privately; no rights-cleared textbook originals are available. Draft M01 revision 0.4 specifies analytic spatial convention, independent fixtures, learning map and Q4 gates; content 0.2.0/data schema 3, supported prior content retained ungraded. Adds stable task/problem IDs, explicit non-home comparison captures and admitted-pose grading, with original explanatory text and unchanged model API/lockfile. Recommend permanent 2d-only for M01 but owner approval is BLOCKED; current SVG is not WebGL. No new dependency or deployment. Five unit and one three-browser regression authored, minimum 45 unit / 45 browser per mode. Added explicit rotation orthogonality/determinant/rigid-distance properties. F01–F04 local execution and independent faculty/rights/device/visual approvals remain open. Next: owner policy decision and F05 local cumulative qualification/repair; no M02 before M01 gate.

## Parallel academic authoring bootstrap — 4 December 2026

50 new nonempty topic-specific draft SSOT starters and 51 standalone prompts (M03 reconciliation included) prepared. M01 and M03 existing SSOTs preserved. No new manifest, runtime, registry, dependency, qualification or publication. Master Q3/Q4 sequential production integration remains binding. T0/T1 completion, independent calculations and approval needed for every new draft; candidate dependency edges not approved. See [protocol](PARALLEL_AUTHORING.md) and [prompt index](TOPIC_PROMPTS.md). Coordinator reviews topic-local drafts before merge. M01 F05 pending. Earlier catalogue counts describe historical baseline.


## B06 — Mechanisms academic acceptance preparation (review-only branch)

B05-R1 `3aa5521ff8c7cb70c0b3bd24a04e56a14bea087a` consolidated seven provisional packages. B06 prepares [acceptance packet](MECHANISMS_B06.md), [decision register](MECHANISMS_B06_DECISIONS.md) and machine-readable review indexes: 90 stable problems, 31 activities, seven six-section manuscripts, 188 SVGs, 208 resolved image references, 14 parsed reference JSON documents. This is structural/contract review only; no independent faculty approval, official syllabus/rights clearance, scientific qualification or runtime change. All D1–D6 remain OPEN, T1/T2 blocked. Next: named owner/faculty decisions and M01 F05-A local cumulative qualification on development; no M02 before Q4. No CI or deployment authorized. Review branch only; earlier STATUS sections remain historical.


## P0 — owner authorization for isolated parallel runtime candidates (5 December 2026)

Owner expressly authorized parallel M02–M08 non-promoted candidate coding, not formal T2 completion or release. Master revision 0.9.1 (Q3a) is approved for this procedural scope only. Parent B06 `526e38f394035c724acbb8c70f8836ffe3b7ad82`; runtime ancestor `553a49a2f4c7564d15c1b1cfc318a47d62aead02`; prior master blob `d572d394dee2c0eaab2458b838c41de24042039f`. Verified ancestry: B06 five commits ahead, zero behind; no runtime differences. P0 is on `review/parallel-runtime-p0`; use the actual Git commit from that branch as the common start of `implementation/m02` through `implementation/m08`. No topic, scientific contract, academic artifact, code, lock, registry, workflow or release record changed here. Topic agents only own their directories and keep manifests draft; shared requests and blockers in `draft/implementation-review.md`. The earlier academic-only procedural limit is superseded only for this isolated candidate scope; all topic science/rights/approval gates remain in force. D1–D6 open, M01 F05 and Q4 open. M03 lattice and continuous contracts separate; M07 Watt depends on pinned lattice; M08 guidance blocked until separately accepted and qualified continuous owner. Candidate integration/qualification and any evaluation preview require subsequent coordinator review and separate authorization where applicable. Formal sequential Q3/Q4 and production gates unchanged. All six workflow triggers inspected: no push match for coordinator or implementation branches; no Actions dispatch, merge or deployment. Next: seven isolated topic candidates in parallel within Q3a, and M01 local F05 on the production critical path.


## P2 — initial parallel runtime forensic review (5 December 2026)

P0 bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c; all seven implementation branches verified, 117 topic-local additions only, no modifications to pinned artifacts. Six native draft manifests, M03 lattice model only. All 90 problems/31 activities indexed; 80/27 literal IDs in six native lessons, M03 10/4 absent. Fresh limited V8 probes 58,995 comparisons with zero scientific mismatches (selected arithmetic/model source, explicit shims/type erasure; M04 arithmetic-only; no locked suite). See [P2 audit](PARALLEL_RUNTIME_P2.md), [shared plan](P2-SHARED.md), [defects](P2-DEFECTS.json), [prompts](p2-prompts/). Critical missing M03 native lab, M04 guided/scoring/evidence, M05 independent credit, M07 Watt/M08 guide dependencies; all D1–D6 and M01 F05/Q4 open. Next P2-R isolated branch repairs; no merge, deployment, Actions, formal qualification or production integration. P2 review-only; master and code unchanged.


## P3A — isolated shared candidate foundation (6 December 2026)

Owner authorized coordinator shared implementation and local candidate-build preparation only. Base P2 `e457ec934f9278c38f0f017e6de1f9ff1112594c`; integration/mechanisms-p3a contains actual versioned learning-history contract, named model ownership, fail-closed candidate registry/build/asset scope, typed planar evidence and separate exact browser suite/runner. See [P3A foundation and integration guide](PARALLEL_RUNTIME_P3A.md) and [actual isolated evidence](P3A-EXECUTION.json). Six exact TS sources compiled under available TS5.8.3; 10 core and 13 policy groups passed. Git DNS and pinned tools unavailable; actual Chromium navigation blocked, no IndexedDB assertion or full application build/qualification. Empty local candidate scope intentionally blocks candidate build until P3B exact composition and rights decisions. M07 advanced to R2 `f1987fb1c27249c6364da35b487e489cc7b14917`; native owner/TLA/performance tests pending. No topic files, lock, master, workflows or release records changed; no deployment. M01 F05, D1–D6, Q3/Q4 and T1–T4 open. Next: separately authorized P3B composition and wiring, then pinned local qualification.

## P3A follow-up — exact candidate unit gate (7 December 2026)

Reverified existing P3A tip `e3d588c9837953675b548144ceb63099376dd4cf`, direct P2 ancestry, unchanged master v0.9.1 blob, all seven candidate P0 comparisons (topic-local only), and all six workflow triggers. Added schema-2 exact candidate unit inventory, isolated Vitest discovery and report gate before build/browser qualification; baseline 45/45 floors and M01 tests retained, candidate browser specs excluded from baseline discovery by path. Fresh isolated report-validator adversary checks: 14 cases passed in V8; not pinned Vitest. Empty candidate scope, rights, owner contracts, native builds and all formal gates remain blocked. No topic files, lock, workflows or release records edited. Next: pinned local qualification after separately authorized exact composition and wiring.

## P3B — exact seven-topic composition and partial repair (7 December 2026)

Isolated branch integration/mechanisms-p3b; P3A base 5de942436454de2877e9e30402bccf51826a7fd3; original exact source composition d60b536337e272e5c7d5d6dd9643060c052c0fbf. All seven original source trees and 188 assets retained, 90/31 stable identifiers present. Named owner manifests, M03 ledger paths, M03/M08 planar evidence and test harness compatibility partially repaired. See [P3B report](PARALLEL_RUNTIME_P3B.md), [source map](P3B-SOURCE-INVENTORY.json), [execution record](P3B-EXECUTION.json). Fresh isolated numerical/reference replays and registry selection only; M06 source-transform failed before assertions; no native builds or full suite. Candidate scope empty, D1–D6, M01 F05/Q4, remaining wiring and native qualification open. Run bash scripts/qualify-p3b.sh locally; empty scope fails closed after baseline qualification. No production integration, manifest promotion, deployment, CI dispatch or formal acceptance.

## P4A — shared runtime wiring, planar evidence, accessibility and pinned 3-browser evaluation (branch `integration/mechanisms-p4a`)

Isolated evaluation branch `integration/mechanisms-p4a` (baseline P3B `66454d5b011fceafbea8fbb21c6372f9d06bf74d`, tree `cc5e5c9d38e6cdd538b19a13e2ee0110bb13fd66`). Completed shared `useLearningGuard` / `tomm-local-learning-history-v1` fail-closed reveal and formative attempt wiring across `M02–M08` (`M03` re-audited), completed `M02–M08` `PlanarEvidenceDiagram` (`xy`, `m`) projections and native unit/browser evidence tests, repaired baseline ESLint/TS issues, KaTeX candidate font verification, closed search dialog isolation, Playwright 1.59 `<select>` accessibility, `lesson-content` root test IDs, WebKit `IDBFactory.prototype.open` mocks, and `M05`/`M06` candidate formative notebook copy alignment. See [P4A audit report](P4A-AUDIT-REPORT.md), [coverage matrix](P4A-COVERAGE-MATRIX.json) (`42` sections, `90` problems, `31` activities, `188` SVGs), [candidate scope proposal](P4A-CANDIDATE-SCOPE-PROPOSAL.json) (`1250` unit / `113` browser topic specs), and [D1–D6 rights register](P4A-D1-D6-RIGHTS-REGISTER.json).

Pinned Linux Docker qualification (`scripts/qualify-p4a.sh all`, `tomm-qual:24.04`, Node `24.23.0`, npm `11.21.3`, lock SHA-256 `ecde52d7...`): `production` baseline passed `67/67` unit + `93/93` 3-browser E2E + `verify-test-reports.mjs`; `preview` passed `67/67` unit and `90/93` E2E (`3` pre-existing failures at frozen `M01/session.spec.ts:11` due to `M01/Figures.tsx:78` `<select>` without `aria-label`); checked-in empty `config/local-candidate-scope.json` (`topics: []`) verified fail-closed; ephemeral 8-topic Linux candidate build passed `1274/1274` unit tests (`verify-candidate-unit-reports.mjs`), `verify-dist.mjs` (`293` files, `126,591` gzip bytes), and `360/360` 3-browser E2E tests (`verify-candidate-reports.mjs`). Next permissible work: owner/faculty decisions `D1–D6` (including `TECH-BLK-M01-PREREQ` and `TECH-BLK-M06-SVG-ENTITIES`), M01 F05/Q4 closure, and authorized `local-candidate-scope.json` population; no promotion, release, Actions dispatch, or merge authorized.
