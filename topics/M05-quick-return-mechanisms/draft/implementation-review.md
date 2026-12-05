# M05 — isolated runtime candidate implementation review

Status: **DRAFT / partial verification**. P0 Q3a authorizes non-promoted candidate development only. This document records implementation and evidence, not amended academic/scientific authority or formal T2 completion. No public preview authorized.

## 1. Exact authorization and baseline

- Repository: cadsanthanam/Theory-of-machines. Branch: implementation/m05 (absent before creation, created at verified P0).
- B06: `526e38f394035c724acbb8c70f8836ffe3b7ad82`; runtime ancestor: `553a49a2f4c7564d15c1b1cfc318a47d62aead02`; P0: `bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c`.
- Original master v0.9: `d572d394dee2c0eaab2458b838c41de24042039f`; P0 governing master v0.9.1: `92fafb302df890c631cbe05f70ec4aeeccde919b`. P0 is one commit ahead of B06; its scoped Q3a amendment explicitly authorizes isolated M02–M08 candidate code. Verified runtime tree unchanged relative to pinned runtime. Six workflow triggers inspected: none matches implementation/m05. No Actions dispatch.
- All academic files and assets retained byte-for-byte. No M04 numerical import; both six-link quick-return loops are M05-owned. Conceptual M01/M02/M04 prerequisites, no approved refresher substitution. Model IDs M05-CSL and M05-WH, version 0.1.0, snapshot schema 1; content version 0.1.0-editorial-draft; notebook M05 schema 1 on existing shared notebook envelope. No historical runtime M05 evidence format approved; unsupported records rejected rather than upgraded or credited.

| Pinned M05 source | Git blob |
|---|---|
| SSOT.md | `0cef2ec241e2c5f671f1a38bf907dc08e6f68fb3` |
| draft/content.md | `56184725ace237037d37c98a94d4c8d121412880` |
| draft/fixtures.json | `4b6576b45c03d5d06975bc877fccd54e783115a8` |
| draft/review-ledger.md | `802a5b9143e6c707defd3d9091e3a5fd7e257f39` |
| draft/reference-verification.json | `0d6d8cd7d4e0bacf05a6a3c5aa97a89abc89711f` |
| draft/content-review.md | `ab1e2b69ed22b6e3064cbd039402e5b6ebbda6b9` |

Actual source review: read the full M05 SSOT and manuscript in slices, parsed current and historical reference payloads, read B06 report/matrix/decision dispositions, AGENTS and operational guidance, checked P0 authorization and governing contracts against the prior master review. Reopened all 25 SVG payloads; inspected titles, descriptions, viewBox and text labels (no script, image, foreignObject, event handler or external/data URL matches in static scan). P007 neutral artwork names/labels verified; solved inverse figures retain answer-bearing dimensions and are mapped only to reveal roles. Prior editorial render evidence retained, not a new raster/browser result. Relevant M01 F01–F04 implementation patterns, registry, app, shared scientific-run, admission, notebook codec/storage and UI contracts inspected. Limit: this execution did not independently re-read every line of the entire governing master, all historical ledger/reference entries, all M01 code/tests and all owner SSOTs anew; prior review and targeted source inspection are not a claim of exhaustive fresh source acceptance. Private originals not re-opened in this runtime pass; retain H05 disposition, no new source material or rights clearance.

## 2. Implementation and traceability

| Sole SSOT requirement / stable scope | Candidate files and actual function | Verification state |
|---|---|---|
| §1 core scope, prerequisites, three LOs; P003 source disposition | topic.ts, lesson.ts, cases.ts; exact F-W1 fixed OP=.06 m, stroke .12 m; no inferred original stroke, no forces/dynamics | core check executed; scope and rights open |
| §2.1 strict scalar/metadata/config, exact topology, stable rod reach and policy comparison, positive uniform speed | model.ts readSnapshot/snapshot/solve; model.ts bounds and admission; invalid/unsupported/infeasible/singular/nonconverged without current pose | isolated reference comparisons and compiled core executed; full test runner blocked |
| §2.2 CSL +d centre, same-ray OP, tangent event extrema, right-hand rod, r=0 | model.ts solve/query/phaseAt/grid; stationary phase clock with null stroke timing | compiled core executed, exact and near events; browser blocked |
| §2.3 WH −d centre, opposite-ray OP, horizontal-arm reversal, fixed output arm, d=0 | model.ts solve/query; full rotation, equal-time coaxial case, true stroke 2L | compiled core executed; F-Wtiny included |
| §2.4 timing, signed means, wrap, seam, inverse design, event-inclusive grid | model.ts targetDimension/designAccept/phaseAt/grid; exact vs rounded snapshots, canonical bearing | compiled and JS checks executed; no tolerance changes |
| §3 Intro/Concepts/Summary | Lab.tsx, Figures.tsx, lesson.ts; authentic shaper, refresher, layered explanation, derivations, concept prediction/reveal, formula sheet print | typed extraction 69 blocks, runtime reading/layout not run |
| A001 LO1 | learning.ts activitySteps/checkActivity; Lab prediction, 2 CSL reversals and 5 WH quarter-cycle captures, identification/reason | implemented, learning/evidence tests authored NOT RUN |
| A002 LO2 | exact F-C1/F-C1R/F-C1N/F-W1, four predictions/eight captures, stroke/time/ratio/speed/direction, comparative reasoning | model reference cases executed, workflow NOT RUN |
| A003 LO3 | starts F-A003Cstart/F-A003Wstart, one editable dimension per mode, two valid actual designs, four endpoint captures, exact target cases after check/reveal | core design decisions executed, workflow NOT RUN |
| P001/P003/P005 | worked reveal steps, exact case links; separate geometry and timing explanations | pinned content and case IDs, presentation NOT RUN |
| P002/P004/P006 | unseen practice forms, tolerances, progressive hints, fixed-case links after check/reveal, exact and typed variants | grading authored, NOT RUN |
| P007 | neutral first/second arrangements, labelled choices and reasoning | artwork source inspected; accessibility/grade NOT RUN |
| P008 | F-T1 arithmetic plus two unseen geometry subparts, angle sum, signed direction/velocity and stroke | fixture/model evidence; full scoring NOT RUN |
| P009 | actual valid paused both-mode snapshots; exact fixed dimensions, unrounded ratio target, actual stroke; preserve prior capture on mode switch unless edited; no answer preset before check/reveal | six core acceptance cases executed; UI evidence/regrade NOT RUN |
| §4 run/session, editing, reset, history, exact cursor, stale result | run.ts uses shared canonical SHA-256, deep frozen snapshot/run and latest-request admission; Lab pause/commit/scrub/step/events/compare | compiled core executed incl Web Crypto and pending/stale/undo; full interaction blocked |
| §4 visualization/plot | Figures.tsx projects model anchors; equal aspect, full-cycle envelope, signed travel, reversal marks, absolute-angle plot, reference comparison, labelled coordinates, keyboard equivalents, local scroll, pan/zoom/fit | code review only; actual dynamic visual geometry and 320px/desktop/screen-reader/contrast tests open |
| §4 E1/E2 notebook and evidence | evidence.ts validates bounded shared schema, re-solves captures, compares hashes/canonical fields, regrades via same learning predicates, JSON restore, full-precision CSV; Lab uses shared addRecord and downloads | authored and inspected, no IndexedDB/backup browser round trip; no extra storage |
| §5 fixture families/independent tests | tests/model.test.ts, tests/learning-evidence.test.ts; candidate browser and isolation suites | isolated core executed, Vitest/Playwright NOT RUN |
| §6/Q3a | draft topic.ts, no eligible registry entry, candidate-only browser suite kept outside current global browser match; ordinary draft-isolation test authored | tree comparison, build isolation execution pending; no formal gate closed |

Inventory from exact source: 6 sections; 9 stable problems (3 worked, 3 practice, 3 assessment); 3 activity IDs; 25 SVGs (27 manuscript references); 35 valid cases including F-Wtiny; 241 query records; 20 admission (5 valid boundary entries), 8 reach-boundary, 12 scalar, 9 metadata, 9 query-range, 4 property families, 6 design decisions and independent F-T1 timing arithmetic. Variants not counted as extra problems. Cases contains only pinned SI inputs, not expected fixture outputs. Runtime lesson is explicit typed blocks, not a Markdown dump or fixture import; author-facing check blocks not rendered. No graded graphical construction is introduced (SSOT excludes it, pending syllabus). 2D-only candidate policy, not U7 approval.

## 3. Executed evidence and limits

- `draft/implementation-reference.json`: actual isolated ECMAScript execution of core function bodies against pinned reference data: 12,931 comparisons, zero failures, including all 35 cases and 241 reference queries, guard/schema/query families, properties and design acceptance. Event categories tested at canonical named event coordinates; wrapped bearing equivalence only for reference comparison, output canonicalization separate. This was not a TypeScript project test.
- `draft/compiled-core-check.json`: actual exact Git-blob reconstruction of model.ts/run.ts and shared scientific-run.ts/run-admission.ts, strict standalone TypeScript compilation exit 0. Actual Node Web Crypto/session execution, 355,231 assertions, 35 valid cases, 28 admission/reach cases, six design decisions, 88,491 event-inserted grid queries and 241 independent scalar-bisection oracle queries. Maximum normalized closure 6.661338147750939e-16; max independent position error 1.4397271087773018e-16 m. Zero failed assertions. Counts are checks, not independent scenarios; overlap previous comparison counts, do not add. Harness transcribed pinned case inputs and selected reference values; actual model/run sources hash verified. Command, source hashes, output and harness SHA-256 retained. Raw output and local harness also available in execution artifact handoff. No scientifically justified answer discrepancy requiring academic edits.
- Four authored test files, NOT RUN with actual locked test runners. Candidate browser suite deliberately requires separately authorized coordinator eligibility and test configuration. No screenshot captured. Draft isolation regression is not a passed test. No full app build, typecheck, lint, Vitest, Playwright, axe, IndexedDB, print or device qualification.
- GitHub DNS clone failed (Could not resolve host: github.com); available Node 22.16.0/npm 10.9.2/tsc 5.8.3 differs from pinned Node 24.23.0/npm 11.21.3/TypeScript 5.9.3. Locked npm ci unavailable. No substitute package versions installed. Source writes via authenticated connector; no local full checkout or CI.

## 4. Remaining functionality / candidate risks

Full project type/schema/React integration unverified. Browser interaction/reveal and assessment leakage checks, accessibility/keyboard/contrast, plot and labels overlap (including coincident anchors), zoom/fit, exact decimal controls, print and performance are unqualified. Dynamic dimension values are shown in a labelled strip, not individually dimensioned engineering leader lines; the latter remains to be implemented/reviewed if required before visual acceptance. Local contextual instruction exists but cross-app contextual Help content and suppression need coordinator review. Partial evidence support: shared notebook adapter and restore/regrade functions authored, not executed as full app; assistance tracked in current session and saved attempts, no demonstrated cross-reload per-item assistance restoration; independent mastery across reload remains blocked. Current data version rejects unsupported evidence; any later historical migration/read-only presentation needs approval. Textual prediction/observation gates are not semantic grading of free text; structured choice/numeric checks are actual predicates. Conservative edits clear capture groups; verify cancellation and multi-mode preservation in browser. No hidden answer protection beyond self-study visibility; client-side code inspectable, no secure exam claim. No unsupported partial-cycle/event-limited poses are fabricated. Existing reference evidence unchanged.

## 5. Shared integration requests (do not implement here)

| Exact path | Reason and proposed coordinator change | Regression / decision |
|---|---|---|
| scripts/generate-catalogue.mjs | Current authorized draft review is M01-only; keep both existing builds unchanged. After separate authorization create a coordinator-scoped local evaluation eligibility for M05, resolve conceptual prerequisites or explicitly approve equivalent refresher; no production eligibility | Catalogue uniqueness, acyclic prerequisites, 52 topics/312 routes, M05 placeholder in current builds, no M05 bundle in production, no implicit T1/T2 |
| scripts/verify-dist.mjs; tests/bootstrap/catalogue.test.mjs; tests/scaffold/e2e/scaffold.spec.ts | Baseline-specific preview/production registry and placeholder expectations; update only in separately authorized evaluation context, not weaken current guard | Cumulative existing preview and production suite, exact asset/hash/registry verification, keep M01 45 unit / 45 browser per-mode floor and mandatory inventories |
| playwright.config.ts | Add separately authorized candidate-browser path for M05 evaluation mode; do not count unexecuted candidate suite as passes or change baseline coverage | Run all existing browser projects plus actual M05 candidate tests, add missing comprehensive workflows and device checks; retain screenshots/results only after execution |
| src/app/App.tsx; src/app/notebook-adapters.ts; src/app/ReviewNotebook.tsx | Existing route and adapter already registry-gated; verify eligible M05 module uses same component across sections, back/forward preservation, topic-scoped objective and question progress, per-item assistance across reload and retained history. Add shared hooks only if required by accepted contract | No hardcoded M05 direct import; current draft isolation, M01 old records and identity intact, mixed-topic notebook backup/import, no invalid or assisted credit |
| src/shared/design.css; src/shared/ui/Workspace.tsx; src/shared/ui/Playback.tsx | Existing shared controls reused; M05 CSS local. Review measured stage/inspector, focus, tokens, 320px and display layers before proposing common changes | M01 visual/session regressions; no parallel design system |
| scripts/qualify-local.sh | Run exact pinned toolchain/lock and local cumulative qualification after coordinator authorization; no changes needed simply to run | Preserve both modes and required suite floors; retain logs/artifacts from actual execution |

D1–D6 owner/faculty decisions all OPEN; syllabus, nomenclature, geometry/range/zero convention, rights/licensing/history audit, F-W1 replacement, learning prerequisites, 2D policy, independent science/faculty signoff and weaker-learner pilot pending. M01 F05/Q4 and sequential predecessors remain binding. Formal T1/T2/T3/T4 not closed; no release, merge, deployment or Actions. Recommend coordinator review of this isolated scientific/learning candidate, then approved local integration/qualification; not production readiness.

## 6. Added file identities at pre-review commit

Pre-review head: `4f07bf9f628da4ae232d4fa0c323828cfc1f233b`. Review file added separately; final exact commit must be read back and compared to P0. All below are additions, no pre-existing file modifications/deletions.

| Topic-relative path | Git blob |
|---|---|
| Figures.tsx | `e5300898316bc6cb776708cecbc067b15b6fab44` |
| Lab.tsx | `f49ce5ca5bab47f25003a08929f0ee198927114e` |
| cases.ts | `60a3f0bd5e8d980b1816e2211f21e56e7119cfa3` |
| draft/compiled-core-check.json | `8c7b880fd97f515e2e5959796a978c89d8ff73b3` |
| draft/implementation-reference.json | `20b04195c559a3a5ccb0006f5196800f8b6f8f5e` |
| evidence.ts | `f06d05baa22fbb0578ad52ab469a434351cb2961` |
| learning.ts | `23e7c0849fc4eea891e7d103114864426290e80f` |
| lesson.css | `8b878373b371fc11382409f10c1ae34e292c9f20` |
| lesson.ts | `8d885f07406c4033e50314db9d7fa131bdfed86f` |
| model.ts | `33ecd35069aa1d44b2c8219d79d32213e0da9a3d` |
| run.ts | `51a613e769f6bc882845688322df9c275fc431c0` |
| tests/candidate-browser/m05.spec.ts | `8bc42abe92d645d3f280777af2a0e2bcb0793c5c` |
| tests/e2e/draft-isolation.spec.ts | `456f738c73a8b5788ac5961d39267c3496386634` |
| tests/learning-evidence.test.ts | `c4db840701fd2dbc7e848c3eb885c58086b854a9` |
| tests/model.test.ts | `52906ae0fc857752f3063724fbc9abf52711835d` |
| topic.ts | `9c21a99cea2272e1ab006792d26b44489889e2df` |
| draft/implementation-review.md | this document (self hash intentionally not included) |

