# M06 candidate implementation review — draft only

## Authority and pinned identity
- P0 base `bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c` (master blob 92fafb302df890c631cbe05f70ec4aeeccde919b), direct parent B06 526e38f394035c724acbb8c70f8836ffe3b7ad82; original v0.9 master d572d394dee2c0eaab2458b838c41de24042039f.
- Runtime pin 553a49a2f4c7564d15c1b1cfc318a47d62aead02: prior runtime-tree comparison found no differences from P0. Q3a explicitly permits isolated candidate implementation; it does not close T1/T2/T3/T4 or predecessor gates. implementation/m06 was absent and created at P0. No global changes.
- Topic SSOT 075cff5a6b618a9605474c8dae3c6733a2e1c327; manuscript 573ad887c09d3bc9503ae27cf8193c2c636eda4b; fixtures 26a39fb41f6e20c579c4fd408f3e2c5ad17b5508; historical reference 038232664c123b47a3858f824072e439ab015ebd; review ledger 09afc5bd5140cada449e7341e3232b91ffb923d3; content review 57fc98700e3fb0d0d62b19f39bc9cfd006b729dc. All pinned files preserved. Six canonical sections, ten problem IDs, four activities, 22 SVGs, 22 fixture groups and 35 configurations; captures 6/5/4/6, six zero-state cases, 46 domain cases, 219 frame records, 18 refinement records. No new variants. Asset identities:
- assets/chain.svg e51132adefd0de7cae1af1c5a397492d70fd91e4
- assets/oldham-faces.svg 644573cd69055c9853c23b51f0916c9c59da752a
- assets/oldham-orbit.svg 26101d6927256600e765f0938a8ec13915e8d3d0
- assets/oldham-seam.svg 5eb99226f2afb4e76ead6295a36a86b4207b941f
- assets/oldham-zero.svg e1c8a4c2b7d7710c80f999ef03a5f998e3321b73
- assets/oldham.svg 46ffeb364674107658445cf16ecf710bb6a0820c
- assets/p001-trammel.svg d4d3756328a13802b03944eedc2989cfe4491ed6
- assets/p002-trammel.svg 12ec5e7829392fef1b30afe7585d5a232048aa4c
- assets/p003-yoke.svg d7de8580f5efd0562b57777c96bb22d7d028777d
- assets/p004-yoke.svg 681add9c750774a0438ea9b19487964efd0d7b4e
- assets/p005-oldham.svg c7443eb0c011a2b1122b8d95720f9efa1a094b45
- assets/p006-oldham.svg 7fecf941a864a2c39673468d1f150581be2be86b
- assets/p007-chain.svg fa050b16958551cc954213035181d5dd268877a8
- assets/p008-trammel.svg 8a797f7eb912f51eed164bab30d5014e0843597b
- assets/p009-yoke.svg 6b94186b3be3d8bcd9686d24e96f69107ad0f156
- assets/p010-oldham.svg 2d152d566b97a11efbc08c4e9082ca4e98b8f374
- assets/topology.svg 8882e7541d152db2a5b0bfdc69a025c62999856a
- assets/trammel-limits.svg 51cae47ddf485d5615ef04c83fec29731dae83dd
- assets/trammel.svg b605df4f29284f8d40b554ff6c570bfac04480bb
- assets/yoke-curves.svg 940c4c03b4afc119076040f570a7120bf5b2cf7d
- assets/yoke-radius.svg 2e50ef00e8bd276aa3d45a1cfd8026091d50d53a
- assets/yoke.svg 13fbf8c2f7915606e4a4bb877ff178fe04331276
- Shared exact blobs used in isolated compilation: scientific-run.ts 3c860786b9eb09d4a14ef58506115b615a274326, run-admission.ts 4d0ab15928c22ca8f0611470f1696540d93bde58, notebook-codec.ts 6eb76b0bdabc6c36e5dfd3b81358a6e7c5a17b92. No additional topic-model dependency; M01/M02 learning prerequisite/refresher approval pending. Model IDs m06-trammel, m06-yoke, m06-oldham version 0.1.0; content 0.3.1-editorial-draft, schema 1, m06-xy-phase-v1. Candidate 2D only, not final U7 approval.
- Relevant master contracts, B06 matrix/decision context, topic contract, manuscript, fixture data, shared run/notebook contracts, actual M01 patterns and registry/build guards inspected. Complete fresh line-by-line review of every governance, historical reference and M01 file and every individual SVG has not been completed in this implementation turn. Prior academic inspection is not fresh runtime qualification. No new restricted source material introduced.

## Traceability and limits
| Requirement | Candidate file / evidence | Status |
|---|---|---|
| Three independent ideal analytic models, signed rates, bounds, zero and null applicability, exact 0/2pi endpoints, 361 grid and interpolation bound | model.ts; tests/oracle.ts, tests/reference.test.ts; isolated results | Executed core partial qualification |
| S2/S3 immutable run, canonical identity, cursor separation, invalid/stale rejection, reset/undo/phase/playback | model.ts, session.ts; tests/session.test.ts; isolated session checks | Executed isolated core, full interaction unverified |
| Six canonical sections, question/reveal roles, figure allowlist, progressive hints and solutions, 10 problems and 4 activities | topic.ts, lesson.ts, lesson-types.ts, learning.ts, Lab.tsx | Authored native React candidate; role extraction 79 spans; browser not run |
| Exact lab cases; scoring from owner runs and captured queries, signed tolerances, qualitative answers, prediction gates | learning.ts, Lab.tsx; isolated hand-answer/incorrect/activity checks | Core checks executed; UI and all alternative reveal paths not qualified |
| Model-driven diagrams, plot and table | Figures.tsx, Lab.tsx, lesson.css | Authored; rendering, responsive layout, labels, contrast, focus, keyboard and all plot/arrow refinements BLOCKED pending browser run |
| E1/E2 notebook capture, evidence validation/re-solve/regrading, assistance persistence, export | evidence.ts, Lab.tsx; isolated evidence checks | Partial; actual IndexedDB, cross-record/legacy/version behavior, printable observation completeness, backup/import/export integration, storage failure and leak tests BLOCKED |
| Reference fixtures | tests/reference.test.ts, tests/oracle.ts, tests/isolated-check.mjs, draft/implementation-reference-results.json | 62 exact projected cases executed with independent vector oracle and finite differences; all 46/219/18 records authored in Vitest, not executed as Vitest |
| Draft isolation | tests/e2e/isolation.spec.ts | Authored; Playwright NOT RUN. No screenshots claimed. |
| Production gating | registry, build verifier, master, lock, shared modules untouched | BLOCKED; M01 F05 and T1–T4 remain open |

## Executed checks
Container Node v22.16.0, npm 10.9.2, TypeScript 5.8.3; pinned Node 24.23.0/npm 11.21.3 unavailable. git ls-remote failed DNS; no locked npm ci or full repository checkout. Isolated core compiled with strict/noUncheckedIndexedAccess/exactOptionalPropertyTypes/noUnusedLocals/noUnusedParameters target ES2022 module CommonJS and exact shared source blobs. Exit 0. Command: tsc --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --noUnusedLocals --noUnusedParameters --target es2022 --module commonjs --lib es2022,dom --outDir out topics/M06-double-slider-inversions/{model,session,learning,evidence}.ts topics/M06-double-slider-inversions/tests/oracle.ts
Then node topics/M06-double-slider-inversions/tests/isolated-check.mjs out isolated-inputs.json isolated-result.json (exit 0). Reproduce inputs from pinned fixture cases, captures and zeroCases with input projection in the retained result. 34162 fresh comparisons across categories; zero failures. 7 x 361 boundary sweep poses. Exact 62 input projection matched pinned fixtures during connector transfer, 2597 additional direct field comparisons to retained fixture expected values, no discrepancies. Neither count includes historic academic or central checks. Max vector absolute errors SI 2.7755575615628914e-17, 7.979727989493313e-17, 1.7763568394002505e-15; FD 8.315237387535035e-12, 7.458997308695814e-10; closure 1.3877787807814457e-16. The 15 isolated adversaries and 12 invalid query comparisons are not a fresh execution of all 46 domain rows. Frame/refinement suites authored, not executed as full pinned suites. TypeScript core compile only, not full React/project semantic typecheck or Vitest. No GitHub Actions, no screenshots, no browser pass.

## Coordinator requests and excluded work
- scripts/generate-catalogue.mjs and scripts/verify-dist.mjs: separate owner-authorized evaluation-build eligibility and verifier entries for M06 only after academic clearance; retain production and public preview exclusions, test absence of draft modules/assets and direct routes. Do not loosen existing M01 45/45 floors. scripts/verify-test-reports.mjs: add candidate-specific evidence coverage in authorized evaluation mode without weakening baseline assertions.
- src/app/App.tsx: verify topic route/section lazy integration, history and production guard when approved; src/app/notebook-adapters.ts: verify eligible-only adapter loading and E1/E2 re-solve/import behavior. No direct common import of M06.
- src/shared/ui/Playback.tsx: current disabled control grouping may disable stepping at zero rate. Angle inspection remains possible; separate play-disabled and step-disabled semantics if shared change authorized. Test zero-rate angle inspection, signed playback, distinct endpoint captures, stale admission and keyboard.
- Complete and test all SSOT GUI details, including immutable A/B comparisons, advanced/detailed output tables, stage expand/zoom focus restore, velocity-arrow layers, all required plot traces, optional student reasoning and route-change unsaved warning. Current source is partial in these areas. Guided reveal, assistance, storage, print/export, exact grading, and alt/title/desc leakage require actual browser integration and test evidence before acceptance. Do not promote.
- Original manuscript and SVG assets already pinned, no new third-party content. D1–D6 rights, independent faculty, syllabus, source discrepancies, prerequisite, visualization, accessibility and Q gates pending. No approval inferred; formal qualification remains open.
