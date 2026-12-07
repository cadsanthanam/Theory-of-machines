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



## P2-R execution checkpoint — isolated M05 repair (5 December 2026)

**Disposition: implemented candidate repair; isolated reference/learning/evidence/session checks PASS; integration and qualification BLOCKED.** This checkpoint supplements, not supersedes or rewrites, the preceding P1 record. No formal T1–T4 or D1–D6 decision is awarded.

### Authorization, source identities and scope
- Exact standalone P2 instruction: `e457ec934f9278c38f0f017e6de1f9ff1112594c:docs/p2-prompts/M05.md`, blob `e6bf540915aa7d120936dbbc2c56f8846083aed2`. Read in full. The P2 ref was verified against this commit. Central report blob `3905d8f39279c67a38d53845122f65471ae8fdcb`, shared dispositions blob `350f8e3ab857e1e6b6210cdb0821e0e6309918d1`, prior P2 M05 probe blob `8477a206ff55d757025bd05556adee563e94905f`.
- Starting implementation head `cf43d0c54419166d20f9827ef1f69606d251f702`; P0/Q3a `bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c`; B06 `526e38f394035c724acbb8c70f8836ffe3b7ad82`; runtime `553a49a2f4c7564d15c1b1cfc318a47d62aead02`; master v0.9.1 blob `92fafb302df890c631cbe05f70ec4aeeccde919b`.
- Sole M05 SSOT `0cef2ec241e2c5f671f1a38bf907dc08e6f68fb3`; manuscript `56184725ace237037d37c98a94d4c8d121412880`; fixture JSON `4b6576b45c03d5d06975bc877fccd54e783115a8`; historical verification `0d6d8cd7d4e0bacf05a6a3c5aa97a89abc89711f`; historical ledger `802a5b9143e6c707defd3d9091e3a5fd7e257f39`; content review `ab1e2b69ed22b6e3064cbd039402e5b6ebbda6b9`. All retained byte-identical, including original 25 SVGs and prior P1 numerical evidence. Scientific model blob `33ecd35069aa1d44b2c8219d79d32213e0da9a3d` unchanged; no new solver or tolerance.
- Reopened the exact prompt, central report/shared dispositions and P2 probe; inspected governing clauses, pinned topic source, question/activity definitions, exact fixtures, prior evidence and actual runtime/shared contracts. Fresh verification exercised all specified fixture families. This pass is not a new exhaustive line-by-line audit of every large historical payload or a new raster review of all artwork. Previous source review remains historical evidence, not a new pass. No private source original published.
- Models M05-CSL and M05-WH, both 0.1.0; snapshot schema 1; content 0.1.0-editorial-draft. No scientific runtime dependency on M04. M01/M02/M04 remain conceptual prerequisites. No upstream/shared modifications or API approval.

### P2-R changes and source-level disposition

| Repair | Actual implementation | Evidence / remaining limitation |
|---|---|---|
| Fail closed independent-credit path | learning.ts always returns formative-only; evidence.ts rejects claimed independent credit and does not emit correctQuestion; Lab explicitly labels formative practice | PASS isolated learning/evidence checks including forged flags and backup import; BLOCKED actual browser reload/clear and shared durable exposure history |
| Required learning responses and capture integrity | A002 endpoint coordinates, driver angles, elapsed times and period; A003 actual submitted dimension and ratio; exact field set, re-solve capture cycle and exact pose query; P009 checks current paused admitted capture and unrounded Q | PASS isolated field-key and grading probes; browser workflow BLOCKED |
| Comparison and stale state | Preserve guided captured stages; compare recorded runs/designs; hide current output while angle text uncommitted; reject stale/invalid captures; bounded elapsed-time advancement | PASS isolated session checks with specified shims; native UI verification BLOCKED |
| Dimensional presentation | SVG dimension extension lines, leaders and ticks, reserved label rails and coincidence handling; actual model-owned quantities and x,y coordinate tables; full-precision SI result and reference tables | Implemented; visual non-overlap, mobile reflow, keyboard, contrast, real print BLOCKED |
| Evidence integrity | Topic record schema 2 on existing notebook envelope; app commit and buildId required; actual inputs, exact run/capture, response keys/units, predictions, observation; guarded saves; visible failure; print-only provenance and objective/conclusion; matched JSON/CSV filenames | PASS isolated regrade/tamper/duplicate/merge checks; actual IndexedDB transactions, browser file and print round trip BLOCKED |
| Unsupported historical records | Prior schema 1 M05 attempts are not treated as current supported records; import rejected visibly; prior records not overwritten; compatible historical read-only presentation/migration deferred | PASS source/isolated rejection path; BLOCKED integration/migration |
| Isolation | Extended baseline draft exclusion and candidate browser tests; no registry/allowlist change | Authored, NOT RUN; candidate deliberately not eligible |

No durable exposure record was fabricated. Ordinary formative checking, hint/reveal and case opening remain possible; current help flags are descriptive only. Clearing, deleting or importing notebook records cannot earn independent credit through this topic adapter. Durable versioned exposure tracking and qualified independent progress are deferred to approved shared work. Build and commit identifiers are provenance fields, not proof of authenticity. Schema 2 is a topic-local candidate record decision, not a shared schema or approved compatibility promise.

### Per-item traceability
All 6 sections, 69 structured blocks, 9 stable problems and 3 activities remain. The following field counts are actual candidate answer fields (worked examples use staged reveal), not marks or independent tests.

| ID | Source case and expected interaction | Implemented response/observation | Verification |
|---|---|---|---|
| P001 | F-C1 worked CSL | Staged original solution and exact-case link | Reference PASS; reveal UI BLOCKED |
| P002 | F-C3 CSL practice | 6 required fields, hints/reveal | Isolated keys/checks PASS; UI BLOCKED |
| P003 | F-W1 fully dimensioned Whitworth replacement | Staged solution, actual stroke 120 mm; no ambiguous historical stroke | Reference PASS; replacement approval/UI BLOCKED |
| P004 | F-W3 WH practice | 7 required fields | Isolated keys/checks PASS; UI BLOCKED |
| P005 | F-C2/F-W2 worked inverse | Distinct loop solutions and reveal-only exact designs | Reference PASS; UI BLOCKED |
| P006 | F-C4/F-W4 and typed variants | 9 fields, exact vs rounded input distinction | Isolated keys/checks PASS; UI BLOCKED |
| P007 | F-C8/F-W8 neutral topology | 24 fields, neutral initial figures | Isolated keys/checks PASS; UI BLOCKED |
| P008 | F-T1, F-A008C/F-A008W | 22 fields, signed timing/actual geometry | Isolated keys/checks PASS; UI BLOCKED |
| P009 | F-C5/F-W5, typed and design-boundary variants | 3 response fields plus both distinct valid paused designs and exact fixed inputs; actual Q target, no credit from rounded display | Isolated actual-design acceptance, stale/forgery rejection PASS; UI BLOCKED |
| A001 | Both CSL and WH | 24 fields; 2 CSL reversal and 5 WH quarter-cycle captures; predictions | Isolated checks PASS; UI BLOCKED |
| A002 | F-C1/F-C1R/F-C1N/F-W1 | 71 fields including endpoint readings; 8 captures; compare retained stages | Isolated checks PASS; UI BLOCKED |
| A003 | F-C2/F-W2 | 11 fields including actual chosen dimension/Q; 4 endpoint captures and comparison | Isolated checks PASS; UI BLOCKED |

Mapping: lesson.ts carries original blocks; learning.ts and cases.ts own answer/case requirements; Lab.tsx owns prediction, capture and reveal interaction; run.ts/model.ts own current immutable scientific state; evidence.ts validates supported records. Tests are tests/model.test.ts, tests/learning-evidence.test.ts, tests/p2-isolated-reference.mjs and tests/candidate-browser/m05.spec.ts. No new problem or activity ID.

### Figure-role readback (25 unchanged SVGs, 27 occurrences)
| Block(s) | Original assets | Initial/reveal role |
|---|---|---|
| I01 | shaper-cycle.svg | Introduction |
| C02, P001-question | csl-c1.svg; C02 also csl-extrema.svg | Concept/worked given |
| C03, P003-question | whitworth-w1.svg; C03 also whitworth-extrema.svg | Concept/worked given |
| C04 | csl-timing.svg, whitworth-timing.svg | Timing concepts |
| A002-feedback | csl-radius-change.svg, csl-speed-change.svg | Feedback |
| A003-question | csl-design-start.svg, whitworth-design-start.svg | Initial givens |
| E01-explore | csl-zero.svg, whitworth-coaxial.svg | Explore limiting cases |
| P002-question | csl-c3.svg | Given |
| P004-question | whitworth-w3.svg | Given |
| P005-solution-step-2 | csl-c2.svg, whitworth-w2.svg | Reveal only |
| P006-solution | csl-c4.svg, whitworth-w4.svg | Reveal only |
| P007-question | assessment-p007-first.svg, assessment-p007-second.svg | Neutral given, no topology label |
| P008-question | assessment-p008-csl.svg, assessment-p008-whitworth.svg | Given |
| P009-answer | csl-c5.svg, whitworth-w5.svg | Reveal-only ideal design |

All pinned lesson figure references and alt-role mappings inspected from actual source; no new artwork or new visual qualification. Stage dimension leaders are implemented, but crossing/overlap has not been ruled out in a browser.

### Fresh executed evidence (not cumulative with historical checks)
Final result `draft/p2r-final-check.json` blob `5bf94983246abd421fd90f16652fd3fc6cb7ee34` and runner `tests/p2-isolated-reference.mjs` blob `f7a74101ffaeed688ac8f89734396c8f48b1bc5c`. Executed source commit `313481335887ebe19c28af4652b92d622b28668b`; harness commit `65860586259bdaf7c3add53b0fa4e167dfcc9bdb`. The subsequent Lab/browser/test-only change leaves the executed scientific, learning, evidence and session source blobs unchanged. The intermediate actual result `draft/p2r-isolated-check.json` blob `c12d41c269646a5cba50e3302b74c9e47002fbd4` is retained separately (overlapping checks, not added).

| Final execution category | Assertions | Failures |
|---|---:|---:|
| Scientific/reference | 274747 | 0 |
| Admission/schema/range (20+8+12+9+9) | 58 | 0 |
| Properties/design/timing | 192 | 0 |
| Learning and evidence | 119 | 0 |
| Independent response-key comparison | 135 | 0 |
| Session/admission logic | 7 | 0 |
| **Total** | **275258** | **0** |

35 valid cases, 241 reference queries and independent bisection position checks, 88,491 refined-grid queries including exact events, 6 design decisions. Maximum normalized closure residual 6.661338147750939e-16; maximum independent position discrepancy 1.4397271087773018e-16 m. These are numerical comparisons, not physical experiments. No fresh discrepancy requiring a scientific SSOT edit. Prior P2 1,448 poses / 10,160 regular checks and P1 verification counts remain historical and are not summed with this execution.

Reproduce from repository root:
```sh
node topics/M05-quick-return-mechanisms/tests/p2-isolated-reference.mjs
```
Actual execution used the exact retrieved source function bodies with explicit TypeScript syntax erasure in V8. Shared canonical JSON, immutable JSON and codec logic were exercised; canonical-string identity substitutes for SHA-256; equivalent UTF-8 length and AbortController substitutes are used as described in the result. Session probes use transformed actual shared LatestRunAdmission and topic session. No fresh real Web Crypto, TypeScript project compiler, DOM, Vitest, Playwright or IndexedDB pass is claimed. Two initial harness syntax attempts failed before assertions; corrected harness produced the recorded results; neither failed attempt is counted as a successful check.

### Blocked qualification and exact shared requests

The execution environment did not provide a network-resolved GitHub checkout or required Node 24.23.0/npm 11.21.3/TS 5.9.3 locked environment (available Node 22.16.0/npm 10.9.2/TS 5.8.3). Locked install, full typecheck/lint, builds, Vitest and Playwright are NOT RUN. Current candidate browser eligibility is intentionally blocked; authored 7 candidate-browser tests and 1 baseline isolation test are NOT RUN. No screenshot, accessibility, physical-device or print execution evidence. Existing M01 45-unit/45-browser floor per mode retained.

| Central dependency | Request for coordinator only | Acceptance/regression |
|---|---|---|
| S02: src/shared/review-notebook.ts, src/app/notebook-adapters.ts, src/app/ReviewNotebook.tsx | Approved versioned durable exposure/attempt provenance and transaction before reveal; privacy-safe clear/delete, migration and rejection of imported independent assertions; read-only historical handling | Real cross-tab/reload/clear/import/tamper/quota/transaction tests; preserve existing notebook behavior and M01 evidence |
| S04: scripts/generate-catalogue.mjs, distribution verifier and bootstrap/scaffold route assertions | Separately authorized candidate build/registry eligibility with exact dependency checks; no public or release eligibility change | Planned route stays isolated in ordinary builds; M05 only in approved candidate mode; dependency/manifest/draft regression |
| S05: scripts/verify-dist.mjs and actual build server MIME/allowlist | Verify exact SVG bytes and safe delivery in authorized candidate build | No new asset rights, path escape or distribution leak; serve actual MIME and verify all 25 assets |
| S06: src/shared/notebook-codec.ts, src/app/ReviewNotebook.tsx | Explicit planar coordinate/axis/units contract, no assumed x-z spatial mapping | Planar and M01 spatial displays/exports tested from real model values; current M05 uses x,y tables only |
| S08: playwright.config.ts and baseline/candidate report gate | Approved candidate-only test discovery plus exact test coverage thresholds; locked local execution | All three engines, 320px/mobile, keyboard/screen-reader/reduced motion, full routes, saved-record and print tests, existing baseline floors unchanged |

S07 is not required for the current M05 phase-clock/zero-CSL policy. No partial-cycle/event-limited interval is authorized: rejected full cycle hides current plot and result, with no fabricated interpolated gap. Manual graded construction remains outside current specified scope unless separately approved. Formal rights/licensing, full historical rights/secret audit, official syllabus, F-W1 original replacement, independent science/faculty review, U7 2D-only approval, weak-learner pilot, prerequisite and owner/API decisions, M01 F05/Q4 and sequential T1–T4 remain BLOCKED/open. No next topic started.

### Source tree / handoff
Pre-checkpoint implementation head: `48963f4f169b3336f81066969da3585595f20fad`. P2-R commits to this point, all topic-local, atomic and marked [skip ci]:
`da972a622c05dcc106c98aeecf4bd2ae9d1c77f4`,
`9f269ae04da93c9948ad8404f413acea1a70eda4`,
`0ec95ecf8a7209125e8eb74eaedeef4967d28b4c`,
`24fb4d725b2d3b81355d0f6a0d011248c29e4a2f`,
`313481335887ebe19c28af4652b92d622b28668b`,
`65860586259bdaf7c3add53b0fa4e167dfcc9bdb`,
`acc74890a5b2642ad93582419c179dd65e28a0b8`,
`48963f4f169b3336f81066969da3585595f20fad`.
Pre-checkpoint tree verified no changes outside M05, no deletions, all P0 blobs unchanged, P2 branch unchanged and zero Actions runs for M05. The enclosing checkpoint commit records this append; its exact SHA and post-commit branch/tree verification are supplied in the handoff. No force push, merge, workflow dispatch, promotion or deployment.
