# P3A — Shared infrastructure and local candidate foundation

Owner instruction 6 December 2026 authorizes isolated shared implementation and local evaluation-build preparation only under Q3a. Base P2 e457ec934f9278c38f0f017e6de1f9ff1112594c, parent P0 bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c, master v0.9.1 blob 92fafb302df890c631cbe05f70ec4aeeccde919b. Branch integration/mechanisms-p3a. No topic composition, production integration, deployment, release, scientific approval or CI dispatch. The master and every topic SSOT remain unchanged.

## Implementation disposition

| WP | Source implementation | Evidence / remaining work |
|---|---|---|
| WP01 S01 | Existing scientific-run.ts and run-admission.ts unchanged. M03 topic-owned revalidation retained; M07 R2 now available, exact model identity below. | Isolated real Web Crypto and admission check PASS; M07 R2 full native composition and performance BLOCKED. |
| WP02 S02 | src/shared/learning-history.ts and learning-history-store.ts implement versioned descriptive exposure/attempt history, item/content/variant keys, transactional read-modify-write, before-reveal callback, bounds, failure-closed semantics. | Strict isolated TypeScript and reducer checks PASS. Browser storage tests BLOCKED. Topic callbacks must be wired in P3B; independent credit intentionally never granted by this foundation. |
| WP03 S03 | catalogue.ts named ownedModels/modelDependencies with exact modelId/version, legacy exact API support, generator duplicate/owner/cycle/eligibility checks. | Exact owner matching tested in Node. Full Zod/TS manifest generator and named-owner Vitest tests NOT RUN; actual manifest declarations must be reconciled in P3B. |
| WP04 S04 | candidate-policy.mjs, config/local-candidate-scope.json, generate-catalogue.mjs, vite.config.ts, build-info, App/course view/shell/search/navigation. | Separate candidate mode, scope hash and local labels, clean committed build, candidate-only dist; real synthetic Git pin tests PASS. Scope intentionally empty; actual application candidate build BLOCKED pending composition and rights decision. |
| WP05 S05 | Exact source-commit and blob pins, conservative SVG rejection, build module scope check, publicDir disabled, candidate artifact SHA manifest, strict emitted SVG allowlist, loopback-only server with exact file hashes/MIME/nosniff/local CSP. | Synthetic policy adversaries PASS. Actual 188-artwork scan, Vite artifact, browser resource loads and all Q2 metrics NOT RUN. Lexical rejection is not a sanitizer or rights/security certification. |
| WP06 S06 | Additive explicit planar xy/metres and legacy spatial xz diagram union; equal-aspect projection; candidate notebook label and separate learning-history deletion; mechanism CSV naming. | Pure projection and unchanged legacy codec checks PASS. Topic adapters need typed planar output and actual UI/print/import verification in P3B. |
| WP07 S07/S09 | Optional distinct playUnavailable/coordinateUnavailable flags in shared Playback, default behavior unchanged. No premature shared graphical solver. | Source implementation only; topic-local zero-rate repairs retained. Native browser regression NOT RUN. |
| WP08 S08 | Dedicated playwright.candidate.config.ts, exact per-file/title/project report verifier, actual route/asset/budget and storage browser tests, qualification runner. Existing baseline Playwright config, 45/45 report gate and qualification runner unchanged. | Authored suites NOT RUN under pinned environment. No actual dist or screenshots. |

## Exact source candidates for P3B

These refs were observed during this phase; independently reverify before composition. No files copied from them into this branch.

| Topic | Commit |
|---|---|
| M01 | development 553a49a2f4c7564d15c1b1cfc318a47d62aead02 (runtime ancestor) |
| M02 | aa33975c0e89d516d8ca4831e9f33f60a81b5b46 |
| M03 | 1febdfe20c8246d0a249a614ef75d9e773cfe5f0 |
| M04 | b05046ec6e40148e3ef80e8a2db43359939c4c3e |
| M05 | f87032e1633c1b347e1c14fb78bbebad0d016902 |
| M06 | b225f6eab55f5f1936733b344686bfc378e148ad |
| M07 | f1987fb1c27249c6364da35b487e489cc7b14917 (advanced from supplied P2-R 6ca6252a253b045751b9d7b77b43f1bbd08708c6) |
| M08 | 7ce67f1da1b023e6bbee832a0c4bb7574f1cd983 |

M07 R2 handoff reports deterministic cold/warm behavior using an initialization barrier over 18 genuine M03 owner geometries, bounded immutable outcome memo and preserved prior canonical runs; new model blob 7b821ec24489b853165307e6a298b11104203295. M03 model/domain pins f9fdd81fa8ad122f8f1da9c8f91553ed432b587f / 0a24cdbd10031ffc6ac44de5081aa5d98fc5430b; no shared solver changes necessary in P3A. R2's top-level await and preinitialization startup costs require actual pinned Vite/browser/Q2 testing; no target relaxation by inference. The R2 reported assertions are not new executions in P3A. M07's 102 Peaucellier excluded-side diagnostic grid-count discrepancies remain reviewer decisions. M04 full-domain enclosure/method equivalence remains open. M08 continuous guidance stays blocked until separately accepted and qualified M03 continuous owner; no version alias.

## Local learning-history contract

New separate IDB database tomm-local-learning-history-v1, store history, schema 1, bounded to 1 MiB/4096 items/128 attempts per item. The existing tomm-review-notebook-v1 database, version, records, 10 MiB notebook and 5 MiB import limits remain untouched. No destructive migration. On the candidate server, port 4174 also separates browser origin from ordinary preview 4173.

Key = exact topicId/contentVersion/itemId/variantId. Each exposure event and formative attempt is persisted within one serialized IDB readwrite transaction; only after transaction completion does revealAfterExposure invoke the protected callback. Callers must integrate actual route/attempt generation checks and use the callback for each protected hint/solution/case reveal, not reveal first. Attempt correctness comes from the topic's rechecked result; the store only describes provenance. No raw learner response, PII, external data or imported authority. Missing history, clear/delete, imported records and storage failure can never establish unseen status; no independent credit value exists in schema 1. Preserve formative checking when persistence is unavailable but report failure and do not reveal protected content through an unrecorded protected path. In this foundation the topic-specific callbacks are deliberately not edited. Clear learning history is separate from notebook deletion; both controls available in candidate notebook, browser site-data controls remove both. No ledger backup/import, so external metadata cannot assert independence. A future approved independent-credit policy requires separate qualification.

## Candidate scope and build preparation

The checked-in config/local-candidate-scope.json has an empty topics array and intentionally rejects candidate build/test/serve until P3B records exact scope. Do not populate it with inferred approval. For each admitted topic include id, directory, source commit containing the exact approved runtime/test blobs, human-readable scope (explicitly include excluded functions), rightsDecision object with status cleared-for-local-review, named approver and actual decision/evidence locator, files list of exact repository-relative runtime TS/TSX/CSS/SVG blob identities, browserSpecs list of exact candidate-only spec files, blob identities and complete test titles. The code checks declared rights disposition and exact bytes, not the authenticity of a human decision; coordinator must inspect actual records and never commit private locators/uncleared material. Fetch pinned source commits in local Git before qualification. If composition requires topic-local edits, commit those first, pin that resulting source commit before the scope configuration commit, and record original source lineage. Include M01 only with exact reviewed scope and a candidate-specific behavioral suite; prerequisites/dependencies must be selected or explicitly permitted by the existing approved refresher contract. All manifests remain draft. Declare named exact owner IDs/versions on actual topic manifests in P3B without changing scientific model identity (including M08 short 0.4-draft); the old semver-shaped modelApiVersion field is a legacy exact compatibility path, not a version alias.

Candidate build uses TOMM_BUILD_MODE=candidate, dist-candidate, candidate-evidence, scope SHA-256 and exact current Git/lock/registry build identity, no Vite dev/preview, no GitHub Actions, loopback verified server at 127.0.0.1:4174. The production and ordinary preview modes retain original eligibility, legacy M03 bytes and baseline tests. The candidate server rejects source files, unverified artifact bytes, legacy preview paths and .vite/manifest.json. The candidate artifact must never be promoted as production. No public hosting authorization. Verify all original allowed SVGs at composition; rejected source requires explicit disposition, not broad bypass. Home JS/CSS budget uses static entry closure for candidate; cold direct-route budget is measured by new browser suite. Other Q2 fps/latency/LCP/CLS/long navigation, actual device and accessibility gates remain required and unexecuted.

## P3A follow-up — exact candidate unit discovery

The original candidate runner had no dedicated unit execution/report gate; its baseline Vitest glob would discover M02–M08 tests in a composed checkout. Candidate scope schema 2 (checked-in scope remains empty) now requires `unitSpecs` for every selected topic: each entry is an exact test path, source blob and full Vitest test names (`fullName`, including describe ancestors). The policy checks complete `.test.ts/.test.tsx/.test.mjs` inventory under each pinned topic's tests directory against its source commit and verifies exact bytes. Keep candidate behavioral browser specs outside the baseline `tests/e2e/` tree; baseline isolation tests there are retained. Baseline Vitest excludes M02–M08 candidate unit suites in this isolated branch; M01 and shared suites and both 45/45 baseline thresholds remain intact. Candidate Vitest runs exact pinned files only, then checks every reported file and full test name, passed status and zero skipped/todo/failed tests before build and browser qualification. P3B must populate schema 2 and independently check all required behavioral and scientific coverage; title inventory alone is not scientific adequacy.

Fresh isolated V8 execution of the exact pure report-validator and committed test-case function: 14 cases passed (one positive and thirteen rejection checks). This is not a native Vitest execution, no integrated build or browser evidence. No new model changes, approvals or candidate admission.

## Next permissible action

P3B only after owner authorization to compose exact topics. Wire ledger callbacks and typed planar evidence outputs, reconcile named manifest contracts, verify M07 R2 and M04 numerical obligations, restrict M08 to static scope, ensure actual topic candidate browser specs exercise all permitted workflows and exact titles. Add test requirements for unanswered/reveal, backup/restore, stale requests, cross-record provenance and full accessibility/device/performance as applicable. Resolve rights before including content. Do not weaken frozen specifications or minimum baseline suite.

After P3B scope is populated and committed, on clean Linux/WSL with pinned Node 24.23.0/npm11.21.3:
    bash scripts/qualify-candidate.sh
This first checks the exact scope, then runs the original dual-mode local baseline qualification, then the separate candidate lint/typecheck/build/browser/report gate. Logs and exit codes retained in local-evidence. This runner does not publish. It is authored, not executed in the current environment.

## Actual isolated evidence

See P3A-EXECUTION.json for exact source hashes, commands, check groups and limitations. Local Node22.16.0/npm10.9.2/TS5.8.3; GitHub DNS unavailable. Six exact TS files strictly compiled; 10 core groups and 13 policy groups passed (not native Vitest). Actual installed Chromium launch attempted twice; loopback navigation blocked by ERR_BLOCKED_BY_ADMINISTRATOR before storage assertions. No full locked check, lint, build, Vitest, pinned browser, screenshot, Q2/device or scientific/faculty acceptance. Raw standalone reproduction package delivered separately. No source-level or isolated test claim constitutes formal release qualification.
