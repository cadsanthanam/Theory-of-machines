# M08 — P0 static candidate implementation checkpoint

P0 base `bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c`; B06 `526e38f394035c724acbb8c70f8836ffe3b7ad82`; runtime `553a49a2f4c7564d15c1b1cfc318a47d62aead02`. Q3a master 0.9.1 blob `92fafb302df890c631cbe05f70ec4aeeccde919b` explicitly authorizes static candidate code only. Prior master `d572d394dee2c0eaab2458b838c41de24042039f`. P0 tree runtime comparison against development: no changed runtime files. Branch newly created from exact P0 after a 404 on implementation/m08; all six workflows inspected; no push trigger matches branch. No dispatch.

Pinned M08 SSOT `e67a1b4d33e95e2308b08bc6b658a4d602f59733`, manuscript `23d6f3852c86b31f1f3655de9b62c0cf1a6f42dc`, fixtures `623286a67bf551da7dd7df7e194f4a0e42e96049`, historical ledger `ccc4781e84327025db942926ea7acf815d2790ba`, historical numerical reference `5602f82ef8d245e071f36611ef36e31f709e7303`, editorial audit `05e2e63fb70bfe816cb3faf67501859663b5a668`. Static model IDs M08-dyad2-exact and M08-dyad3-exact, 0.4-draft, schema 1, planar-world-ccw-x-right-y-up, exactly rankGuard=.001/relativeResidualLimit=1e-9. Shared scientific-run `3c860786b9eb09d4a14ef58506115b615a274326` and run-admission `4d0ab15928c22ca8f0611470f1696540d93bde58` unchanged. M03 SSOT `fb01a8dbaa1ad427b377e02f3f9f25982b11f976` continuous contract 0.2.0-draft remains unqualified, no owner import, no lattice fallback, no M07 dependency.

## Scope and requirement trace

- SSOT §§2.1–2.4: geometry.ts exact binary64 rank, shortest chord, q, ratio, signed offset, exact centre/radius bounds, scaled triple solve, residual checks. model.ts validates exact SI shape, snapshot identity and fixed config, uses shared immutable run; no query coordinate. Tests model.test.ts checks all 51 static fixture records, V052 static shape subset, exact identity, independent global-coordinate oracle and transformations.
- S3/U4: session.ts uses existing LatestRunAdmission, synchronous invalid/stale masking, bounded 30-case history, reset/undo and valid current capture; diagnostic run not numerical capture. session.test.ts exercises delayed admission and failure paths. No cursor/playback for a static model.
- §§3–4 learning/graphical construction, full activity and problem metadata, lesson/view, assessment, assistance persistence, notebook validation/export, accessibility, share links: **BLOCKED/unfinished in this checkpoint**; no manufactured credits or view. No manifest yet; avoids a catalogue entry for incomplete functionality. A001/A002 and A005/A006 and P001–P004/P009–P010 static learning workflow still requires implementation; A003/A004, A007/A008, P005–P008/P011–P012 conditional only. No 3D dependency; D3 approval open.
- §§2.5–2.8: guide mode entirely BLOCKED pending exact coordinator-approved immutable M03 continuous owner API with certified regularIntervals/component IDs/seamRegular and independently verified predicates. No forward code or samples, no V027 inferred finite status. V046 exact zero-ground infeasible remains unchanged; previous floating-point harness limitation retained in editorial review. All 89 records, 21 grids, 53 families, 6 sections, 12 problem IDs, 8 activity IDs (4 guided + 4 assessment), 44 SVGs, 52 image occurrences preserved.
- Rights: no new source originals, copied third-party material or academic file edits. B06 D1–D6, M01 F05/Q4, T1–T4, device, faculty, rights and formal visual gates OPEN. No release.

## Executed evidence

Local container: node v22.16.0; npm 10.9.2; tsc 5.8.3. `git ls-remote https://github.com/cadsanthanam/Theory-of-machines.git refs/heads/review/parallel-runtime-p0` exited 128 (Could not resolve host github.com). Pinned Node 24.23.0/npm 11.21.3 and locked install unavailable. No claimed npm ci, Vitest, Playwright, typecheck, build, screenshot or physical device result. Isolated V8 source-body reference check executed the actual algorithm body emitted in geometry.ts after removing TS-only annotations; compared against pinned fixture expected values. 51/51 static records matched (357 individual comparisons); maximum coordinate error 6.938893903907228e-18 m, radius error 4.440892098500626e-16 m, residual 4.440892098500626e-16 m. See implementation-reference-results.json. This is not a full shared-contract or browser execution. Future locked test commands: `npm ci`; `npx vitest run topics/M08-mechanism-synthesis/tests/model.test.ts topics/M08-mechanism-synthesis/tests/session.test.ts`; `npm run check`. Mandatory baseline 45/45 per mode unchanged.

## Coordinator requests

Do not alter M01-only preview or production verifier merely to run this branch. For later authorized integration, shared registry / `scripts/generate-catalogue.mjs`, `src/app/App.tsx`, course status, build verifier, preview allowlist and tests require explicit isolated M08 review scope and cumulative draft isolation regression; no changes here. Shared notebook exposure history/attempt evidence and graphical construction primitive/calibration require coordinator agreement; do not add second storage or global solver. A subsequent topic-local slice must implement actual learner objects and assessment/evidence before manifest publication. No next topic, merge, dispatch, promotion or deployment.

## Learner construction checkpoint

construction.ts implements topic-owned learner objects, not a solved-overlay shortcut: directed chord parent indices, midpoint, perpendicular/typed line equation, signed offset placement or independent line intersection, learner-selected centre and circle, distance measurement and strict construction validation. Mutating a parent invalidates downstream objects. checkConstruction requires a valid admitted run and matching input identity, tests all SSOT §4.3 physical tolerances and target distances, and supports the specified guided pair versus equivalent assessment chord pair. No assessment credit for a rejected case. Exact line operations are from learner objects, not hidden analytic centres. Tests construction.test.ts authored for erroneous steps, sign, parent identity, keyboard equation, alternate independent chord and invalid geometry. Isolated source-body check against all 25 valid static reference records: 75 checks, 75 matches (correct guided construction, missing chord rejected, wrong radius rejected per record). This check supplied plain JSON canonicalization for fixture inputs, not a shared-API qualification. See implementation-construction-results.json. Also hardened diagnostic output for subnormal short chords (finite q/ratio only); authored an adversarial model test, not executed in pinned Vitest. Actual graphical pointer UI, undo/redo history, task UI and exposure/evidence integration still require work; no grade is awarded by this core alone.

## Final candidate implementation disposition (supersedes incomplete earlier checkpoints)

**Partial candidate, not T1/T2/T3/T4 or release approval.** The native TypeScript/React static teaching candidate is now present, but its locked compilation and browser qualification have not been executed. All source changes are restricted to M08. The actual pinned academic SSOT, manuscript, historical ledger, reference verification, fixture bank, content review and 44 SVG bytes remain identical to P0/B06. No external or restricted original was imported.

### Requirement-to-artifact traceability

| Requirement | Implementation / evidence | Current disposition |
|---|---|---|
| S2, SSOT 2.1–2.4: immutable SI static snapshots and rank | geometry.ts, model.ts, model.test.ts, implementation-final-static-results.json | Exact predicates and residual checks implemented; isolated static execution passed; shared hashing/admission tests authored, not executed |
| S3: current run admission, invalid/stale handling, no cursor | session.ts, Workbench.tsx, session.test.ts | Implemented candidate; no stale solved metrics during input edit; committed diagnostic distinct from a valid capture; locked test pending |
| SSOT 2.5–2.8: four-bar reconstruction, directed order, connected regular intervals, minimum acute transmission angle, mounting | Conditional lesson only, all guide reference inputs retained in original bank | BLOCKED: exact qualified immutable M03 continuous owner contract, certified regularIntervals/component identities/seamRegular and owner authorization absent; no lattice, rounding, copied solver, fabricated motion or score |
| U4/U7, SSOT 3–4: six sections and teaching layout | topic.ts, lesson.ts, Lab.tsx, lesson.css, lesson.test.ts | Native draft, construction-first, candidate 2D-only, formal visual policy approval pending. Static refresher independent of M03/M07. Four-bar prerequisite/visual gates open |
| Role separation and exact content | lesson.ts explicit 1-based source spans, static URL map, presets.ts exact SI only; lesson.test.ts | 6 canonical sections, 12 problems, 16 variants, 26 hints, 44 SVGs/52 manuscript references, 8 stable activities (four investigations and four assessment identities). Selected variant only; hints/solutions mounted on request. The manuscript's worked concept figures are instructional demonstrations, not hidden assessment solutions. No runtime import of manuscript/fixture JSON. |
| LO1/LO2 A001/A002, §§4.1–4.3 | Workbench.tsx, construction.ts, Lab.tsx, evidence.ts | A001 builds three signed-offset circles and records classifications; A002 builds original circle, predicts and records three distinct rejected comparisons, restores original case; checked captures, explanation and notebook save. Explore exact practice cases and coordinate edits. Per-case drawing fit and zoom provided; fixed-scale A/B comparative overlay, graphical compass-arc interaction, full touch/keyboard/physical calibration and general-purpose construction sharing remain incomplete. |
| P001–P004, A005/P009, A006/P010 | Lab.tsx, lesson.ts, presets.ts, evidence.ts, evidence.test.ts | Four actual static practice problems; both primary/reserve assessment variants, re-solve both P010 constructions and classify all replacement diagnostics with exact reasons/rank; explicit reveal, progressive hints; response and learner drawing retained in memory across section/variant switches. Numerical fields ±0.1 mm, geometric tolerances from SSOT. Formative only; no durable unseen-history mastery credit. |
| P005–P008, P011/A007, P012/A008, A003/A004 | typed role-specific paper-study content and original assets | Content and stable IDs preserved; all six conditional problem IDs and four conditional activity IDs do not generate guide runs, feedback-based completion or numerical credit. |
| E1/E2: evidence, backup, CSV, regrading | evidence.ts, shared notebook adapter via topic.ts, evidence.test.ts | Saved observation/attempt identity includes version, problem/activity/variant, app commit, assistance, snapshot/runId and learner construction; rejection diagnostics carry input, identity and status and are independently re-solved on import. No trusted stored score, no independent credit, no guide result. Uses existing shared notebook storage and backup codec. CSV only valid static observations plus diagnostic labels. Printable summary. Historical fixture evidence unchanged; no legacy M08 runtime notebook format is claimed. Unknown versions refused without deleting existing records. |
| Exact share links, durable exposure history, attempts/exports | in-memory assessment draft and case-to-experiment navigation; shared notebook only | Partial: no persistent cross-reload exposure ledger, deep-link/case restoration across reload, or independently unseen scoring. No new storage. No shared grading shortcut. |
| Accessibility, responsiveness, browser isolation | semantic labels/fieldsets, SVG text/non-color geometry, keyboard numeric alternatives, focus CSS, zoom controls; tests/e2e/draft-isolation.spec.ts, tests/integration/m08.spec.ts | Candidate source and authored tests only. Actual accessibility, contrast, focus, responsive layout, device calibration, images and browser behavior NOT RUN. No screenshots claimed. |

### Executed scientific results and authored suites

The final isolated source-body recheck is tied to exact geometry blob `5aec3ca12e8c2d1b7324565200ec6bba99b563ed`, model blob `c7ac0ed02ce79935ca414ca6d76ea5428db99bf3`, shared canonical serializer `3c860786b9eb09d4a14ef58506115b615a274326`, fixture blob `623286a67bf551da7dd7df7e194f4a0e42e96049`. See `draft/implementation-final-static-results.json` for machine-readable results. The exact fetched TS bodies were executed in an isolated V8 environment after removing type syntax (one initial stripping syntax error corrected before successful run; no scientific mismatch). 51 static records / 418 comparisons, 14 raw-schema cases, two subnormal checks and 100 independent global-equation/reversal property cases / 1,000 comparisons = **1,434 passed comparisons, zero failed**. This supersedes, not adds to, the initial 357 overlapping static checks. Previous 25 valid cases / 75 construction checks passed in a separate source-body test using a plain fixture JSON adapter; not a browser or shared-run test. Max observed centre discrepancy 6.938893903907228e-18 m, radius discrepancy and residual 4.440892098500626e-16 m. Static fixture families executed: V001–V009, V021–V023, V033–V036, V038, V041–V044, V048, V051; V052 static schema subset. All 35 conditional guide records, 3 analytical records, 21 grid cases, remaining V052 guide checks and supplementary V053 remain reference-only/not runtime tested. No M03 simulation, interval claim or synthetic substitute. Earlier V046 exact coincident ground classification is preserved (infeasible); no finite guide status inferred.

Authored five Vitest files: model (69 cases including generated fixture/schema cases), session (3), construction (3), lesson (5), evidence (12) = 92 authored cases. Six baseline browser draft isolation cases; 12 additional actual browser integration cases (six section routes, construction/invalid/undo, variant masking, formative notebook attempt, guide exclusion, keyboard/mobile axe, in-memory draft preservation). The integration file is deliberately outside baseline Playwright discovery. Neither Vitest nor Playwright was executed. Node/npm pinned versions and locked dependencies unavailable; direct GitHub clone failed DNS. The isolated V8 environment has no Web Crypto, TextEncoder or AbortController, so run hashing, admission, React, notebook, browser and accessibility tests are not represented by those isolated counts. No npm ci, eslint, full TypeScript typecheck, Vite/dist, browser capture or student/device evaluation is claimed. Baseline M01 45 unit/45 browser per-mode floor not modified.

### Precise coordinator actions (no global edits in M08)

1. `scripts/generate-catalogue.mjs`: when separately authorized, allow M08 as a draft review ID in an isolated candidate mode only; retain M01 and exclude M08 from production and the current preview. Regression: both baseline registry counts, M01/M03 legacy behavior, draft isolation in every section, exact catalogue ID and dependency graph. Current hard-coded `reviewIds` accepts only M01. `src/shared/catalogue.ts` requires semver: static manifest deliberately omits optional modelApiVersion rather than misrepresent SSOT 0.4-draft; content registry alias 0.4.0-b04-revised-draft maps explicitly to editorial 0.4-b04-revised-draft in evidence. Confirm version mapping or approve exact candidate-version support before shared numerical consumers.
2. `scripts/verify-dist.mjs` and `scripts/serve-build.mjs`: for the authorized candidate only, permit emitted original M08 SVG asset names and image/svg+xml MIME. Current artifact allowlist permits only js/css/woff2; local server lacks SVG MIME. Maintain legacy SHA-1 freeze, relative references and gzip budget; regression: no unknown or external asset, SVG load in all three browsers, base-path tests, current production/preview untouched. Do not loosen baseline budget or security gates.
3. `playwright.config.ts`, baseline build/test assertions and evidence collection: add a separate explicit candidate integration discovery for `topics/M08-mechanism-synthesis/tests/integration/m08.spec.ts`; keep existing `tests/e2e/draft-isolation.spec.ts` in current baseline. Run pinned Node 24.23.0/npm 11.21.3, locked npm ci, targeted unit suite, both mandatory baseline modes, then coordinator-approved candidate build and integration suite with screenshots/axe and mobile/desktop actual calibration. No Actions. Do not mark authored tests passed.
4. `src/shared/notebook-codec.ts`, `src/shared/review-notebook.ts`, `src/app/ReviewNotebook.tsx`: define durable exposure/attempt version semantics that survive reload, import and notebook deletion, and support planar evidence presentation. Current implementation deliberately never returns correctQuestion. Regression: exposed answer cannot become unseen via reload, alternate, import/delete/clear; no cross-variant leak; old records read-only/ungraded; no stale or invalid credit. Shared evidence diagram shape is x-z-specific in current application; M08 omits it rather than remap coordinates falsely. Also approve common construction tools and fixed-scale comparison/share-state contract before shared rollout.
5. M03 owner: provide exact separately approved and qualified continuous API at immutable commit, certified connected regularIntervals/component identities/seamRegular, full SI endpoints and directed query semantics. Preserve M03 owner responsibility and all guide fixtures. No implementation of conditional LO3/LO4 until then. No M07 numerical dependency. Faculty, source/right, formal visualization/prerequisite, physical calibration, D1–D6 and sequential T1–T4 gates remain open.

### Candidate source identity at pre-review commit `522c0170047f12acd5df8d9812f4daba1af9c942`

- `Lab.tsx` — `9e49020e7a1b1a87f03d2a69a2a166543c71385f`
- `Workbench.tsx` — `2049b9d5d69e4a63a35bd97dbdb8423b97741bd9`
- `construction.ts` — `7ec06ad6bca4fcccf26a4d7cc8d88aea4aef7773`
- `draft/implementation-construction-results.json` — `976d227d1267c8d8432cdbc0027a412ac8117105`
- `draft/implementation-final-static-results.json` — `5ed6e237c114a76310592626c9c91d37fb584491`
- `draft/implementation-reference-results.json` — `87b708099c88ad3e3cd720e357239efa101bf10a`
- `draft/implementation-review.md` — `7105e2dcceade9600fcfbabdb8023e7ff94ae019`
- `evidence.ts` — `8cf5d0450f804ad66d4dd01d47037798e1e93339`
- `geometry.ts` — `5aec3ca12e8c2d1b7324565200ec6bba99b563ed`
- `lesson.css` — `eae959166882df00bde7726f98f5d2f48a21bea8`
- `lesson.ts` — `e017170b00d457ca3b9b4e12ac1a300166776d52`
- `model.ts` — `c7ac0ed02ce79935ca414ca6d76ea5428db99bf3`
- `presets.ts` — `36507faf67c21c9bd4c96dd661c349699c0c0bea`
- `session.ts` — `3fd13eeda51e59932c0b01390fed14d97662f310`
- `tests/construction.test.ts` — `7f29da9be7393f739608543680ae560770b449e6`
- `tests/e2e/draft-isolation.spec.ts` — `dddd897d5d820a3d5cf670192b808edf23d270f4`
- `tests/evidence.test.ts` — `e1632b33fbee142076c7a272478cfdc6d5646014`
- `tests/integration/m08.spec.ts` — `a8beac1b3040818332a6293a40e47acfe1044f12`
- `tests/lesson.test.ts` — `4f4494cf85d0acb7a5bff9bf57181a6a9af4d215`
- `tests/model.test.ts` — `d3bf78ee67ca07447b69135017a4ba6fa1f5f4d5`
- `tests/session.test.ts` — `851d820451676a65eca9e71af40b4d04b760885f`
- `topic.ts` — `cb01cf81cfb3b31575ef15c682b63da48ae22fa7`

No code outside M08, no deletions, no pinned academic asset or evidence modifications, no forced update/merge/promotion/CI dispatch. Final branch and workflow-run checks must be done against the final audit commit after this append.


## P2-R — static construction and evidence repair checkpoint (2026-12-05)

**Disposition: repaired topic-local draft candidate; not qualified for release or integration.**
Exact standalone instruction: `docs/p2-prompts/M08.md` at P2 commit `e457ec934f9278c38f0f017e6de1f9ff1112594c`, blob `9a0f670f122430ba8589be1d8469d35ac952c42d`; central report blob `3905d8f39279c67a38d53845122f65471ae8fdcb`; shared plan blob `350f8e3ab857e1e6b6210cdb0821e0e6309918d1`. Starting implementation `1031bffaffd04c60e44bcc32c06f4620119511dc`; P0 `bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c`. Q3a only. No owner, version, registry, shared contract, approval, workflow, or deployment changes.

### Implemented and traced

| Requirement | Implementation | Evidence and limit |
|---|---|---|
| Learner-created chord, midpoint, bisector, intersection, signed offset, circle; measurement before Check | construction.ts, Workbench.tsx; canonical measurement tied to current construction; free pointer and typed placement | construction.test.ts and executed static probe; browser qualification pending |
| Parent edits invalidate dependent objects, measurement and stale checks; exact reset and undo | construction.ts, session.ts, Workbench.tsx | construction/session tests; executed parent invalidation comparisons |
| No solution-based fit or snapping; common scale and pan/zoom | drawing-frame.ts, Workbench.tsx, lesson.css, Lab.tsx | drawing-case.test.ts, executed transform comparisons; device calibration pending |
| A001: +40, 0, -40 mm and comparison | Lab.tsx, evidence.ts, three independently checked constructions, common frame | evidence.test.ts, isolated replay, authored candidate browser case |
| A002: valid triple and three rejected triples | Lab.tsx, evidence.ts: target-only view, diagnostic code/status/rank, restore, never invented result | evidence.test.ts, isolated replay, authored candidate browser case |
| P001–P004 | Lab.tsx/Workbench.tsx, problem-specific givens, measured construction, numeric response, side or rank as applicable, exact case link | model/construction/evidence tests and isolated replay; browser suite authored |
| P009 primary/reserve | Lab.tsx/evidence.ts, formative classification plus reason | isolated evidence replay for both variants |
| P010 primary/reserve | Lab.tsx/evidence.ts, two measured constructions and three diagnostic replacements; check before reveal, explicit reveal before result-bearing notebook save | isolated replay both variants; browser cases authored |
| P005–P008, P011–P012; A003/A004/A007/A008 | preserved conditional study only | blocked owner, no executable guide |
| Exact input links and restoration | case-link.ts, Lab.tsx, 2048-character cap, strict snapshot validation, no result or personal data in link | drawing-case.test.ts and browser test authored; not executed in locked stack |
| Checked evidence/CSV/print/backup | evidence.ts schema 2, Lab.tsx; measured construction, result, assumptions, re-solve; v1 historical read-only; CSV per target and blank invalid values | executed evidence replay; print is explicitly not physically calibrated; actual shared IndexedDB and browser pending |
| Independent mastery | never grants independent credit | both variants replayed; durable exposure tracking remains a shared blocker |

### Content and figures

Pinned SSOT `e67a1b4d33e95e2308b08bc6b658a4d602f59733`; manuscript `23d6f3852c86b31f1f3655de9b62c0cf1a6f42dc`; fixture bank `623286a67bf551da7dd7df7e194f4a0e42e96049`; lesson role map `e017170b00d457ca3b9b4e12ac1a300166776d52` unchanged. Actual source scan: 6 sections, 12 problems, 16 variants, 8 stable activities, 52 figure occurrences and 44 unique original SVGs, all source spans match. All 44 SVG source files inspected for visible labels, metadata and unsafe embedded script/image/event/external references; no such unsafe occurrence found in that scan. No rendered screenshot or visual browser claim. Initial question/hint/common role scan found zero assessment answer SVG references. This is a source-level check, not a browser leak test.

Figure-to-role/test mapping (lesson.ts contains exact per-occurrence spans; lesson.test.ts checks role integrity, candidate browser tests exercise reveal and masking):
- Introduction F00; Concepts F05, F02a/b/c, F06 feedback, F03a/b, F07, F01, R3-givens, F08, F09.
- A001 F02a; A002 F03a; A003 BDEF givens and F04-R3-result feedback; A004 F10 feedback.
- P001 F02a/F02c; P002 P002 givens/answer; P003 F03a/b; P004 P004 givens/answer.
- P005 R2 givens/answer; P006 S2 givens/answer; P007 R3 givens, F04a-A-construction, F04b-B-construction, F04-R3-result; P008 S3 givens/answer.
- P009 no figure; P010 primary/reserve P010a/b two/three givens and corresponding answer assets; P011 T3/V049 givens/answers; P012 V031/V032 givens/answers. All conditional figures remain study-only. No historical asset overwritten.

### Actual executed checks (new, not cumulative)

- `draft/p2r-static-results.json` blob `384ed4e21b973cf5f0bddf521c46f2a7cd6020bf`: **1,396 comparisons, zero failures**. 331 fixture checks covering all 51 static records (25 valid, 26 rejected); 179 construction checks; 66 drawing-frame checks; 14 schema checks; 6 adjacent binary64 boundary checks; 800 known-circle comparisons (160 independent dyadic circles under rotation/translation). Actual source bodies in V8, limited type-syntax removal, actual shared canonical JSON and immutable copy; no real run hashing/admission, TS compiler or test runner. Initial harness syntax error and 25 false failures from accidentally changing strict inequality during non-null erasure were diagnosed, corrected in the harness, then rerun. Production predicates were not changed to satisfy those failures. Corrected result retains source hashes and per-case results.
- `draft/p2r-evidence-results.json` blob `78172b0552a1e68368a342bc518dd8e924ca380c`: **46 comparisons, zero failures**. All six static problems (including primary/reserve of P009/P010), both investigations, tampering, missing measurement, diagnostic CSV, v1 historical handling, explicit reveal guard, Explore backup and CSV. Actual shared codec with explicit UTF8 and deterministic canonical-input identity shims; not a Web Crypto/admission/IndexedDB test. Hash-pinned replay script: `node topics/M08-mechanism-synthesis/tests/p2r-evidence-probe.mjs` from repository root. The probe function was actually run in V8; Node file invocation remains unexecuted.
- Authored tests: 106 generated unit cases across six test files, six baseline isolation cases and 25 candidate browser cases. Counts refer to authored cases only, not actual Vitest/Playwright execution. Historical P2 204 cases/804 comparisons and earlier evidence preserved, not counted as new passes.
- Environment probe: Node v22.16.0; npm 10.9.2; TypeScript 5.8.3. `git ls-remote https://github.com/cadsanthanam/Theory-of-machines.git refs/heads/implementation/m08` exit 128, Could not resolve host github.com. Pinned Node 24.23.0/npm 11.21.3/TS 5.9.3 and locked dependency install unavailable. No npm ci, lint, complete typecheck, build, Vitest, Playwright, screenshots or physical print/device test executed. No GitHub Actions invoked.

### Explicit blocked or partial requirements and decisions

- No continuous guidance until independently accepted immutable M03-planar-four-bar-exact-continuous owner 0.2.0-draft provides certified regularIntervals/component IDs/seamRegular and exact target queries, directed unwrapped travel without sub-ULP gap coalescence, whole-interval transmission/mounting proof. All 35 conditional and 3 analytical records, 21 grids, 53 families, V052/V053 and V046 exact zero-ground classification retained. No M07 dependency and no fabricated guide status.
- No shared exposure ledger, independent mastery credit, secure examination claim or durable cross-reload assessment draft restoration. In-memory variant drafts only; exact link restores input, not full learner objects. Explore confirms certain parameter/case changes but unsaved work can still be lost on shell navigation. Full compass-arc interaction and physical calibration remain open.
- Registry remains draft, existing semver alias and omitted optional modelApiVersion retained rather than changing shared metadata semantics. Coordinator must authorize exact version mapping, SVG build allowlist and MIME, notebook planar presentation and candidate browser integration. Rights, faculty, visualization, prerequisite, D1–D6, M01 F05, Q3/Q4 and T1–T4 gates remain open.
- Implementation choices within Q3a: require explicit measurement to Check, use canonical geometry binding rather than pixel tolerance, use schema 2 additive evidence and historical read-only v1, require explicit reveal for P010 result-bearing notebook save, preserve input-only links rather than inventing shared draft persistence. No deployment, release or merge.

### Changed source/evidence blobs at pre-review head `81c491b497c57df1382747a2bdf7022e4c73e4a4`

- `Lab.tsx` — `d488c66e85b9e8d33ea5b1cbd30ea2c7409182ec`
- `Workbench.tsx` — `260e02bea882012b4255c3bb8d7ef9bd30e7f1c1`
- `case-link.ts` — `31c64535db3ff42beb86ab239f4c58998211ae83`
- `construction.ts` — `0fb630d1e5c492b31bb7c52596c2241463bac472`
- `draft/p2r-evidence-results.json` — `78172b0552a1e68368a342bc518dd8e924ca380c`
- `draft/p2r-static-results.json` — `384ed4e21b973cf5f0bddf521c46f2a7cd6020bf`
- `drawing-frame.ts` — `3d005302b3109c83d27aedebc9ed8812e9133afc`
- `evidence.ts` — `269409a59f4b9515b4021042ee22e4e201339bdb`
- `lesson.css` — `ba05da5301c3f889fc929c9e63204af67cb1cf78`
- `model.ts` — `a80aa82b782d0ff331460aec9bdfbcbf00b16e81`
- `session.ts` — `3c656dd9a1d31ef5b2af20ca5a4b5f9c97dd208c`
- `tests/construction.test.ts` — `72ca5f1524c3d700bb7b1af924c346079ef8fc86`
- `tests/drawing-case.test.ts` — `82aebd7edeedf662bfe91b3fc8dacf2e32fd382a`
- `tests/evidence.test.ts` — `f96dce238539a03f97472be3363b743e1f01ea27`
- `tests/integration/m08.spec.ts` — `0e9e46a8cba7aa0c40fa134415b646b6b00c8e6d`
- `tests/lesson.test.ts` — `9d33394d30320a7ed1f88a22d4d13510c1c6f41e`
- `tests/model.test.ts` — `095870d7f8c3da195c5d18ade90a8cb01e96a001`
- `tests/p2r-evidence-probe.mjs` — `0e236d1465048174711c612a151515ad1caf8a41`
- `tests/session.test.ts` — `33111eef973e5b5758051839910403cce7fc46cc`

All 601 baseline P0 blobs compared unchanged before this append; historical implementation files not overwritten except surgical source edits and this appended review. No deletions or non-topic edits. Final branch/tree and Actions verification follows the audit commit.
