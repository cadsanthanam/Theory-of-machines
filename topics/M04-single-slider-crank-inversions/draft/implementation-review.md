# M04 P0 isolated implementation review — partial draft candidate

## Authorization and exact provenance

- Branch: implementation/m04. Parent: P0 bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c; P0 is one commit beyond B06 526e38f394035c724acbb8c70f8836ffe3b7ad82. Original runtime reference: 553a49a2f4c7564d15c1b1cfc318a47d62aead02. Runtime paths compared unchanged between that baseline and P0.
- P0 explicitly authorizes isolated candidate preparation only. All B06 D1–D6 decisions and T1/T2/T3/T4 remain open. No registry/allowlist, shared API, workflow, dependency or owner SSOT changes.
- Exact blobs: original master d572d394dee2c0eaab2458b838c41de24042039f; P0 master 92fafb302df890c631cbe05f70ec4aeeccde919b; TOPICS 8b8c9420aca6ce46ddc8f387a04c7b54df036fc2; topic SSOT 59d1d0be96f8fe5e6839cedc65d0ad6f5dde46fd; manuscript 3be15f618b01de52e81c72b9617ab0f3315d004b; fixtures eab2e86dfc7cd8b9cff184e1473fa2f9e569f2f1; reference-verification 5b61cc9aa423fabb1865c801c01b1825df04fbab; review-ledger 90da6280307859d3453f31913afb58dd98f060d6; content-review f14145f0173283e1f77822b94cfe3e32be9267e5.
- B06 report 950b3d6c448a512d1557d95cba34f970fb6aeeba; decisions c0d1ebf2997b66b407eb032bb45c0a6ebdd1f6fc; matrix b63cc907678cde09c91884c1361728576474ce34; asset register 3798f8d1744a60e75a322300f2ff28d9045a3769. No original restricted images or notes added. The existing 16 original SVGs, 35 fixture groups, 120 grouped records and 13 supplementary groups remain unchanged.
- Shared dependencies: scientific-run 3c860786b9eb09d4a14ef58506115b615a274326 and run-admission 4d0ab15928c22ca8f0611470f1696540d93bde58; exact local Git blob hashes matched for isolated compilation. Existing M01 pattern and shared Button, catalogue and notebook contracts inspected. P0 workflow triggers do not match this branch: manual-only platform CI/retired preview, main promotion paths, or historical named resolver branches. No dispatch. 
- Model m04-rrrp-position 0.1.0, schema 1, convention m04-planar-ground-v1. Content 0.1.0-editorial-draft. Manifest status draft and 2d-only candidate. No public enablement.

## Implementation and coverage

| SSOT scope | Implementation | Actual status |
|---|---|---|
| §2.1 persistent RRRP topology and four ground charts | model.ts; named persistent bodies/joints, anchor coordinates and link orientations | Candidate code; nominal and closure probes passed |
| §2.2 strict SI input and effective inactive fields | model.validate, validateSnapshot, snapshot | Strict shape, finite numbers, ranges, mode-specific offset/root; not every F20/F21 abstract policy row executed |
| §2.3–2.6 four position charts and signed travel | model.ts owner only | Four charts, signed roots, offset and rod motion exercised; independent full-field oracle pending |
| §2.7 exact binary64 sign, bounded trig enclosure, event catalogue, intervals, samples, special states | numeric.ts and model.ts | Outward-rounded BigInt interval operations, 224-bit normal/2304-bit fallback; exact cardinal geometry and symbolic event IDs, representability fail-closed, F08/F25 distinct, F35 checked. Formal independent error-bound review, full event adjacency proof, worst-case domain/performance and complete expected field tests remain BLOCKED |
| §2.8 canonical interface | model.ts | Candidate position only; no downstream velocity/dynamics or duplicated solver; no API freeze |
| S2/S3 | run.ts | Shared createRun and LatestRunAdmission; capture re-solve, latest request and immutable identity checks executed. Low-level model.query is for trusted owner-solved runs; UI must use branded adapter. Complete stale-view/evidence contract still pending |
| §3 intro / concepts / summary | lesson.ts, Lab.tsx, figures.ts | Typed original content extraction, native headings/tables/math/figures, 16 distinct SVG references. Native view not built or browser-tested |
| §3 experiment | Four activity prompts and separate observations, Explore native model-backed angle/event/step controls, plot, table and session captures | A001–A004 included; exact guided presets, mapped-frame identity checks, prediction gates across mode controls, diagnostic capture, prescribed capture counts, explanatory choice validation and activity completion NOT implemented. Free text is not graded |
| §3 solve | Seven worked and seven practice entries, explicit hints/reveal | P001–P010, P017–P018, P020–P021. No exact case-to-lab links or practice automatic scoring; progressive worked solution substeps incomplete |
| §3 assessment | Seven independent prompts P011–P016, P019; neutral P011 figure, one-question navigator, separate hint/reveal | Independent scoring, per-field tolerances, pose-capture checks, assistance/attempt/mastery evidence, retry persistence and linked case navigation NOT implemented. No fake mastery |
| §4 GUI / U4/U6 | Lab.tsx and lesson.css | Basic responsive owner-output 2D, plot gaps, explicit calculation and cursor, valid paused capture, reset and step. No autoplay or event-safe playback clock, speed, 30-case undo, nearest certified commit-selection policy, alternate root layer, fully accurate role hatching/guide dimensions, field-level diagnostics, certified visual contrast/keyboard/browser testing; draft only |
| E1/E2 evidence | run.ts capture/verifyCapture, session compare table | Compact immutable capture and exact re-solve utility tested; persistent notebook adapter, task/attempt/objective IDs, diagnostics, historical import, complete JSON/CSV/print/download, metadata/app commit and storage/error integration BLOCKED |
| §5 tests | tests/model.test.ts, tests/lesson.test.ts; draft/isolated-reference-results.json | Tests authored; Vitest NOT RUN. 98 projected fixture rows executed independently via Node, not the full reference suite. 24 regular geometry probes; eight admission assertions. No replacement of historical evidence |
| Browser | tests/e2e/draft-isolation.spec.ts; tests/candidate-browser.spec.ts | Authored only, NOT RUN. Candidate tests deliberately outside default match until coordinator authorizes candidate build. No fabricated screenshot or pass |

### Scientific and academic limits

The 98 executable reference rows include F01–F19, F22–F35, with F06 tested via event representatives and F35 extreme queries. F20/F21 contain 22 policy-only abstract records. The isolated projection checks statuses, signed travel when supplied and normalized closure for valid poses. It does not compare all reference expected fields, exact high-precision event enclosures or supplementary groups. Formal tolerance/error-bound review remains open; model status is not proof of production numerical certification. The independent nominal oracle is not an exhaustive arbitrary-precision oracle. Inputs remain restricted to the SSOT domain; no silently scaled cases. All stable IDs are kept in typed lesson entries (21 problems, 4 activities, 6 sections, 16 original SVG links), but academic delivery coverage is not equivalent to automated assessment coverage. Author-time conversion only; no raw draft/fixture JSON rendered. All static content is original source material; no user data or restricted source added.

### Actual local execution

Host Node 22.16.0 / npm 10.9.2 / TypeScript 5.8.3, not the pinned Node 24.23.0 / npm 11.21.3 / TypeScript 5.9.3. Git clone failed DNS resolution. Locked installation and full repository lint/typecheck/build unavailable. Local exact numeric.ts, model.ts, run.ts and shared scientific-run/run-admission blobs compiled using strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, noUnusedLocals and noUnusedParameters flags, ES2022, CommonJS. Exit 0. Executed a manually transferred numeric/status fixture projection using Node assertions and cached actual model solves: 98/98 rows, 36 distinct inputs; maximum travel error 1.3877787807814457e-17 m and normalized closure 2.7755575615628914e-16. Separate nominal independent geometry 24 cases; maximum travel error 2.7755575615628914e-17 m. Eight admission/capture assertions passed using exact pinned shared files. See isolated-reference-results.json. The committed Vitest suite is authored separately, not executed. React view and content parser output not compiled against locked dependencies. No Playwright execution, screenshots, benchmark acceptance or CI run.

### Required coordinator work (no shared edits performed)

1. After owner/faculty/rights/syllabus and B06 decision clearance, review bounded numerical arithmetic and all expected quantities, exact event enclosures and interval segmentation, high-precision independent oracle, performance; close predecessor and candidate domain/interface decisions. Do not enable M04 yet.
2. src/app registry/catalogue and generated registry/preview selector: authorize candidate-only M04 registration only after review; retain baseline M01-only public preview and production exclusion. Regression: all existing route, 45/45 M01 per mode tests, production draft isolation and manifest validators unchanged.
3. playwright.config.ts and build/verification scripts: coordinator-controlled candidate-only test entry/config and manifest-aware verifier; include candidate-browser.spec.ts only in explicitly authorized candidate run. Keep current baseline dist guard, test floors and workflows intact. Run pinned npm ci/typecheck/lint/Vitest/Playwright locally, inspect actual responsive output, keyboard/focus, color contrast and accessibility. No bypass or CI dispatch.
4. Complete topic-local task/preset/capture/assessment mechanics before qualification. Then inspect src/app/notebook-adapters.ts and src/shared/notebook-codec.ts contracts for compact M04 snapshot/cursor evidence and full grid external export (not full grids in notebook rows). Topic-local evidence adapter may use existing loadNotebookEvidence interface once complete; if a shared change is required, propose versioned backward-compatible registration and regression for M01 backup/import/revalidation and storage limits. No replacement store.
5. Maintain T1, T2, T3 and T4 OPEN, U7 candidate, M01 F05/predecessor gate, numerical D4, rights and independent faculty/visual approval. This commit is partial implementation, not a completed lab or production authorization.


---

## P2-R checkpoint — isolated interactive candidate, 2026-12-05

Authorization: exact P2 e457ec934f9278c38f0f017e6de1f9ff1112594c, standalone docs/p2-prompts/M04.md blob 22d357ec88d60e0b16fe5901bb90d2873040e224; central P2 report blob 3905d8f39279c67a38d53845122f65471ae8fdcb, shared plan 350f8e3ab857e1e6b6210cdb0821e0e6309918d1 and defect record 66460cd1533c1b04a037b22740ffffbad9291cb2. Verified expected branch HEAD 59e53b0658320aad4fe74b943e684d90d10f8366 and exact P2 review ref before work; first P2-R repair commit fd1ad16c239f844d8ed28b8890dd32fbe32a012a. P0 ancestry, SSOT/rights constraints, master v0.9.1, B06 and shared exact version IDs as recorded above remain authoritative. No P2 merge or shared edit. Manifest draft, position model m04-rrrp-position 0.1.0, convention m04-planar-ground-v1, schema 1, content 0.1.0-editorial-draft. All D1–D6, M01 F05 and Q3/Q4 remain open. No T1–T4 acceptance.

### Repair coverage and actual qualification

| Requirement | Source and status |
|---|---|
| Four charts; signed roots and offset; F08 replacement distinct from F25; F35; exact cardinals and events | model.ts blob 6c5329c79f6db88af5aa4b17c39f0cb88c326b0c, numeric.ts e28d5efa740818eb1d2c048077e69bcdb387995a unchanged. PASS sampled independent field/status and topology probes. Exact sign before D; dyadic outward fixed-point integer bounds, alternating Taylor tails for bounded radian range, atan reduction and bounded alternating tail, normal 224 bits / fallback 2304, exact symbolic event algebra and adjacent binary64 checks. No assumed Math.sin error bound. BLOCKED formal proof over full domain, SSOT method equivalence/owner acceptance (direct inverse-trig enclosure rather than prescribed monotone-cell bisection), worst-case near-event precision/performance and exhaustive angular/residual contract. No expanded physical domain. |
| S2/S3, current/previous state, U4 | session.ts + existing run.ts use existing shared admission; angle separate from parameters, paused record, invalid edit suppresses view and saves; 30 retained dimension bookmarks, reset, nearest certified candidate selection, explicit event selection and branch controls; event-bounded display clock; PASS isolated session assertions. BLOCKED continuous numerical admission proof between display steps, actual browser timing, focus, keyboard, reduced-motion/accessibility, control ergonomics, complete geometry styling/alternate-root overlay and full visual qualification. |
| Guided activities | tasks.ts, session.ts, Lab.tsx. A001 4 matched captures, A002 8 and two predictions, A003 6, A004 5 (3 valid + 2 diagnostics). Only paused exact case identity/status allowed, typed comparison/field feedback and restart/undo. PASS 23 captures/re-solve/tamper/stale checks; browser prediction/feedback/actual learner-flow BLOCKED. |
| P001–P021 and LO1–LO4 | tasks.ts + lesson.ts + Lab Exercise. Typed numerical/qualitative responses and all required fields, ±0.1 mm/deg; case links explicit assisted study; hint/reveal and answer blocks separate; navigation retains in-memory drafts. PASS all-field self-consistency checks and regrade, independent numeric model fixture comparisons. BLOCKED actual DOM/alt-text inspection, cross-route/reload/exposure ledger, durable independent mastery and faculty content review. No independent credit. |
| Notebook and E1/E2 | evidence.ts, topic.ts lazy loadNotebookEvidence; use shared existing store and codec (6eb76b0bdabc6c36e5dfd3b81358a6e7c5a17b92). Compact schema 1 m04-formative-v1, attempt/problem/activity/objective IDs, assistance flags, predictions/captures, app commit, model/content versions, assumptions ID. Re-solve canonical observations and regrade; reject tampered claims, unsupported versions, and missing identity; no fabricated migrated grades; previous unsupported records not modified. CSV full grid and companion JSON separate from notebook; explicit save and print. PASS isolated adapter/codec/roundtrip probes; BLOCKED actual IndexedDB, storage failure UX, printing/download/registry integration, real Web Crypto identity and backward compatibility qualification. |
| Draft isolation | topic manifest remains draft; existing default isolation tests and registry/config/allowlist unchanged. Candidate browser tests separate; actual browser execution BLOCKED. No production promotion. |

### Per-problem traceability

| Stable problem | Objective and type | Pinned independent references | Source, evidence status |
|---|---|---|---|
| M04-P001 | LO1; worked | F01a, topology | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P002 | LO1; practice | P002 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P003 | LO2; worked | F01a, F01b | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P004 | LO2; practice | F15 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P005 | LO2; worked | F03a, F24 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P006 | LO2; practice | F12, supplement.P006 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P007 | LO3; worked | F18a | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P008 | LO3; practice | F13 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P009 | LO3; worked | F09 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P010 | LO3; practice | F16 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P020 | LO3; worked | F18b | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P021 | LO3; practice | F14 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P017 | LO4; worked | F05, F06 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P018 | LO4; practice | F10 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P011 | LO1; assessment | topology, A001, P011, stationary B at rod/slider, supplement.P011 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P012 | LO2; assessment | F17, P012-extra | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P013 | LO2; assessment | F04, F30 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P014 | LO3; assessment | P014 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P015 | LO3; assessment | F22 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P016 | LO3; assessment | F11, F31 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |
| M04-P019 | LO4; assessment | F08-replacement, F28, F29, F33 | tasks.ts fields/cases; lesson.ts prompt/hints/reveal; Lab Exercise; all-field scoring and regrade probe PASS; actual UI BLOCKED |

### Per-activity traceability

| ID | Exact case inventory | Test status |
|---|---|---|
| M04-A001 | frame, crank, rod, slider mapped A001 configurations, 4 records | session probe: captures/re-solves/forgery/stale, PASS; browser prediction gate authored, BLOCKED |
| M04-A002 | four centered plus two offset quadratures and two extrema, 8 records | same probe PASS; second prediction and offset manipulation UI BLOCKED |
| M04-A003 | 90/180 in crank, rod, slider, 6 records | same probe PASS; browser comparison BLOCKED |
| M04-A004 | first symbolic meeting, 90 infeasible, 180 both branches, rod coincidence, 5 records | same probe PASS; two diagnostics not standalone poses; browser flow BLOCKED |

### Figure traceability (16 source asset links)

| Original SVG | Typed lesson use | Implementation and qualification |
|---|---|---|
| f01-frame.svg | intro; concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f01-chain.svg | concepts; M04-A001 prompt | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f01-crank.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f01-rod.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f01-slider.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f02-centered.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f02-offset-roots.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f04-centered-stroke.svg | concepts; M04-P003 reveal | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f04-offset-stroke.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f03-crank-projection.svg | concepts; M04-P007 reveal | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f03-rod-projection.svg | concepts; M04-P009 reveal | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f03-slider-projection.svg | concepts; M04-P020 reveal | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f04-feasibility.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| f04-coincidence.svg | concepts | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| p005-offset.svg | M04-P005 reveal | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |
| p011-neutral.svg | M04-P011 prompt | figures.ts / Blocks; source link preserved; browser rendering/accessibility BLOCKED |

### Raw results and reproduction

New files in draft/p2-results/ preserve exact raw individual JSON records; no old evidence modified. tests/p2-reference-probe.mjs and tests/p2-topology-probe.mjs compare independently pinned data against the candidate owner; tests/p2-probe-harness.mjs is explicit source-specific syntax erasure for isolated execution only. Host actual Python command `python /tmp/m04_p2_hp.py` exit 0 (committed identical tests/p2-high-precision-reference.py, blob 8d926466c43631e7d28477a0374172b952dff1f1, produces /tmp/m04-p2-hp.json); 120-decimal-digit mpmath calculations from exact stored dyadics, generated reference blob f90f44220cfda61171eceb000080868a31dac10a (SHA256 462472574420951c90994a7ed13f5ccd39a88dc3bbf12f74ed8a55b2754ba166). Production output never used as expected oracle. Actual isolated connector V8 commands fetched the exact source blobs, applied the recorded erasure functions, evaluated JS with shared canonical JSON/immutability functions, and invoked runReferences/runHighPrecision/runTopology. For session and evidence probes only, canonical-string run identity replaced Web Crypto SHA, exact same immutable input solves memoized, AbortController and UTF8 byte-length shims supplied; real shared admission generation and notebook codec logic syntax-erased, actual lesson metadata parsed from typed source. No DOM or browser/storage emulation. These are not pinned tsc/Vitest/Playwright passes.

- F01–24: 56 records, 597 field, 106 status, 16 neighbor comparisons (neighbor subset counted within the field/status counts), 22 policy rows including deferred branded check, 11 unavailable whole-run partial fields. F25–35: 64 records, 1198 field, 125 status, 22 unavailable fields and one conditional case. Supplementary: 21 records, 314 field, 36 status. Total 141 records (120 grouped + 21 supplemental), 2109 field and 267 status comparisons, zero mismatches; 33 historical partial expected fields unavailable for wholly failed runs per SSOT. F21 unadmitted-run additionally tested in session probe. 13 supplementary groups preserved. F35 nonzero underflow/fail-closed status tested; conditional case retained, not treated as universal proof.
- High precision: 8 poses, 124 quantities and 124 returned error bounds; 12 event enclosures and 12 exact rounded aliases; zero failures. Reference decimal tail allowance 1e-105 in rational comparisons; this is finite sampling, not an outward proof.
- Interval topology: 15 independent reference cases, 245 comparisons, zero discrepancies (crossing, touch, isolated, seams, one-ULP neighboring geometry). Prior 5485 oracle probes remain historical only.
- Session and task: 248 assertions, zero failures, 23 activity captures across exact prescribed sequences, forged capture rejected, stale/dirty/playing and F21 unadmitted-run blocked, latest generation/undo/event stop, 21 problem all-field scoring and 4 activity completion self-consistency. Not independent validation of every authored pedagogical key.
- Evidence and codec: 105 assertions, zero failures, attempts and guided records regraded/re-solved, compact backup round trips, unsupported/tampered independence rejected, full grid export and forged pose rejection. Actual browser persistence/import/print not run.
- Observed isolated runtime elapsed: fixture batches 10874/7871/7496 ms for 21/17/14 distinct input solves; HP 5377 ms for 10. Session 6126 ms with 8 memoized solves. Tool-host timing is not browser performance acceptance.

Host remains Node 22.16.0 / npm 10.9.2 / tsc 5.8.3; pinned Node 24.23.0 / npm 11.21.3 / TS 5.9.3 not available; git ls-remote/clone DNS failure, locked npm ci not possible. Authored tests/p2-reference.test.mjs, p2-session.test.mjs and updated candidate-browser.spec.ts; NOT RUN under pinned Vitest/Playwright. No full repository build/typecheck/lint, screenshots, actual GUI or storage qualification. Prior P0 compiled-core result is historical only. Suggested exact local commands after authorized checkout and pinned installation: `npm ci`, `npm run check`, `npm test -- topics/M04-single-slider-crank-inversions/tests`, and authorized coordinator candidate browser config; do not modify default allowlist or config. No CI dispatch, no deployment.

### Coordinator handoff / remaining blockers

D1–D6, M01 F05, Q3/Q4, T1–T4 all OPEN. Maintain M04 unregistered; authorize isolated preview only after independent faculty/rights/syllabus/visual, model/precision and downstream physical-domain decisions. Durable exposure ledger and true independent credit need shared versioned owner contract; no topic-local fake durable mastery. P2 shared integration requests remain coordinator-owned (registry, notebook routing and eligibility, candidate build/test config), including regression of all existing M01 45/45 per mode gates and draft isolation. Full pinned local qualification and actual browser acceptance must occur before promotion. No scope changes to normative or historical files. This P2-R checkpoint closes the specified code-preparation work only to the extent documented; it is NOT full runtime or production acceptance.
