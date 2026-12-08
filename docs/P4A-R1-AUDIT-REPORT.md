# P4A-R1 — Technical Closure, Baseline Repair & Reproducible Qualification Audit Report

**Branch:** `integration/mechanisms-p4a-r1`  
**Prior P3B Baseline:** `66454d5b011fceafbea8fbb21c6372f9d06bf74d`  
**Prior P4A Commit:** `c513e26e69a02e1fce23f0eb05d1cde8f5c7b2fe` (tree `62fcc907946a76caad78d12e90e59e25928dc0aa`)  
**Pinned P4A-R1 Source & Test Commit:** `35ad51f4eb0c8e07aa4724e0de0233c2d59966f1` (tree `5a19037cdb2703d3e9db99b2d8061ae6a1b0f65e`)  
**Clean-Checkout Qualified Commit:** `316ab4d4b89492a0643eac963e56d28e73cf1b7a` (tree `a5520feb8d5961eeb8ee6cea76dfa41aab5a345e`)  
**Reproducible Local Command:** `bash scripts/qualify-p4a.sh /work all /evidence`  
**Scope & Governance Boundary:** Isolated non-promoted local evaluation candidate only. No production integration, manifest promotion, `config/local-candidate-scope.json` population, GitHub Actions dispatch, remote push, Pages update, or release acceptance is authorized.

---

## 1. Executive Disposition & Technical Closure Boundary

P4A-R1 achieves **full technical engineering closure** across all reproducible toolchain, persistence, accessibility, historical-import compatibility, prerequisite-composition, SVG-entity validation, standalone numerical, and traceability defects (`WP01–WP10`), verified from a fresh clean Git clone of `316ab4d4b89492a0643eac963e56d28e73cf1b7a` inside the pinned Linux container `tomm-qual:24.04` (`overallExitCode: 0`, `42 PASS`, `0 FAIL`, `1 BLOCKED`, `0 NOT RUN`).

At the same time, **formal candidate admission and release acceptance remain explicitly BLOCKED** by unresolved human/faculty decisions (`D1–D6`):

| Boundary | Current State | Evidence Basis |
|---|---|---|
| **Technical Engineering & Reproducible Qualification (`WP01–WP10`)** | **CLOSED (VERIFIED)** | Clean clone of `316ab4d4` passed `verify-p4a-source.mjs`, `verify-toolchain.mjs`, `npm ci --offline`, `npm audit`, `production` (`71/71` unit, `93/93` E2E), `preview` (`71/71` unit, `93/93` E2E), all `7` standalone numerical scripts, and disposable 8-topic `candidate` evaluation (`1274/1274` unit, `357/357` E2E). |
| **Checked-in Candidate Runtime Admission (`config/local-candidate-scope.json`)** | **BLOCKED (BY DESIGN)** | Checked-in [config/local-candidate-scope.json](../config/local-candidate-scope.json) intentionally preserves `topics: []` (blob `1bd62d5e4c39c896546dac95bc5a6540d9ed0651`) and fails closed in `candidate-checkedin-gate`. |
| **Independent Qualification & Formal Release (`development` / `main` / CI / Pages)** | **OPEN / NOT AUTHORIZED** | Open decisions `D1–D6`, including `M01` F05/Q4 review of the authorized `Figures.tsx` surgical fix and owner/faculty approvals; zero promotion or remote dispatch performed. |

---

## 2. Authoritative Environment & Host-Persisted Evidence Binding

Because self-referential commit hashes cannot bind post-commit execution logs inside the qualified commit itself, clean-checkout qualification of `316ab4d4b89492a0643eac963e56d28e73cf1b7a` was persisted directly to the host directory `d:\Projects\p4a-r1-evidence` (`193` files, surviving exit and failure states via container volume mount) and bound cryptographically externally, with this evidence-record commit (`docs/P4A-R1-AUDIT-REPORT.md` + `docs/STATUS.md`) preserving identical `topics/`, `src/`, `scripts/`, `tests/`, and `docs/P4A-SOURCE-INVENTORY.json` trees.

| Item | Verified Value |
|---|---|
| Container image & digest | `tomm-qual:24.04` (`tomm-qual@sha256:2bab95d9f269ce215c50a122576581b3f7df89758028776a2069e39125e70c4c`) |
| Container OS / kernel | Ubuntu `24.04.5 LTS` (`Linux 6.18.33.2-microsoft-standard-WSL2 x86_64`) |
| Pinned toolchain | Node `v24.23.0`, npm `11.21.3`, TypeScript `5.9.3`, Python `3.12.3` (`mpmath 1.2.1`), Playwright `1.65.2` |
| Pinned browsers | `chromium-1255`, `chromium_headless_shell-1255`, `firefox-1572`, `webkit-2388`, `ffmpeg-1013` |
| `package.json` SHA-256 | `c091ed77f5ba1696f743aa3ed123c5bbe976abe56a9eefad9919622d0054e915` (`directCount: 27`) |
| `package-lock.json` SHA-256 | `ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3` (`lockEntries: 351`) |
| `npm ci --offline` | `added 273 packages in 10s`; `verify-toolchain.mjs` passed optional Tailwind WASM tarball & 6 bundled packages |
| `npm audit --audit-level=low --json` | `{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}` |
| `npm ls --all --json` | Persisted (`83,954` bytes, `problems: 0`) |
| Master `SSOT.md` blob SHA-1 | `92fafb302df890c631cbe05f70ec4aeeccde919b` (unmodified vs P3B) |
| Protected baseline paths | Unmodified vs `66454d5b`: `SSOT.md`, `package.json`, `package-lock.json`, `TOPICS.md`, `preview/`, `.github/workflows/`, `config/local-candidate-scope.json` |
| Authorized M01 exception | `topics/M01-links-joints/Figures.tsx` (`63647d02...` -> `2341e8cd...`, `aria-label="View"` on `View <select>`); all other M01 files, models, fixtures, and tests unchanged |
| Instructional SVG assets | All `188` SVGs (`22` M06 + `166` across M02/M03/M04/M05/M07/M08) hash-identical to P3B baseline |
| Owned tree (`topics/`, `src/`, `scripts/`, `tests/`) | `776` tracked files, `53` paths changed vs P3B (`37` changed files vs P4A `c513e26e`) |
| External `evidence-manifest.json` SHA-256 | `efc27af055c142703ba0572d6e8c263fe96e393b155e72a259d8d32769fb6969` (`193` files indexed, generated `2026-12-08T01:33:20.628Z`) |
| External `SHA256SUMS` SHA-256 | `76e8f96d74cda15ad61f2df27737495db44d27acbb84aca474d0688e46c1955b` |

---

## 3. Forensic Defect Re-Audit & Disposition Matrix (WP11)

| ID | Area / WP | Severity | Owner | Verified Resolution & Evidence | Final Disposition |
|---|---|---|---|---|---|
| **G-DEL-1** | Persistent qualification evidence (`WP01`) | **High** | Engineering (`scripts/qualify-p4a.sh`) | Replaced ephemeral `/tmp` storage with host-persisted `/evidence` (`d:\Projects\p4a-r1-evidence`), capturing raw unit/browser JSON reports, discovery inventories, dist manifests, `24` route screenshots + `78` Playwright PNGs, `3` Playwright traces (`trace.zip`), numerical JSONs, `dispositions.json`/`jsonl`, `SHA256SUMS`, and `evidence-manifest.json` on exit/failure/interrupt. | **CLOSED** |
| **G-DEL-2** | Toolchain audit & source preflight (`WP01`) | **High** | Engineering (`scripts/verify-p4a-source.mjs`, [P4A-SOURCE-INVENTORY.json](P4A-SOURCE-INVENTORY.json)) | Implemented `npm audit --audit-level=low --json`, `npm ls --all --json`, lockfile hashes, and non-self-referential `verify-p4a-source.mjs` validating all `776` owned files, `188` original SVGs, empty candidate scope, frozen paths, and the single M01 `Figures.tsx` exception. | **CLOSED** |
| **G-DEL-3** | Docs commit metadata & deliverables (`WP11`) | **Low-Med** | Engineering (`docs/`) | Replaced placeholder `"HEAD_BEFORE_SCOPE_PIN"` in [P4A-CANDIDATE-SCOPE-PROPOSAL.json](P4A-CANDIDATE-SCOPE-PROPOSAL.json) with verified source commit `35ad51f4eb0c8e07aa4724e0de0233c2d59966f1`, recorded exact qualified commit `316ab4d4b89492a0643eac963e56d28e73cf1b7a` + external evidence hashes, and documented severity matrix + P4B entry criteria in this report & [STATUS.md](STATUS.md). | **CLOSED** |
| **M01 preview** | Frozen M01 `View` control selector (`WP02`) | **High** | Engineering (Authorized M01 exception) | Reproduced `M01/tests/e2e/session.spec.ts:11` timeouts on P3B `66454d5b`; added `aria-label="View"` on the `View <select>` in `topics/M01-links-joints/Figures.tsx:78` without altering scientific models, fixtures, or tests. Passed `3/3` browsers + full `93/93` preview regression. M01 F05/Q4 acceptance remains under `D6`. | **CLOSED (TECH)** / **D6 OPEN** |
| **TECH-BLK-M01-PREREQ** | M01 prerequisite candidate policy (`WP03`) | **High** | Engineering (`scripts/candidate-policy.mjs`) | Updated `scripts/candidate-policy.mjs` to admit `M01` strictly as a prerequisite composition anchor alongside `M02–M08` with `browserSpecs: []`, preserving `M01`'s `5` mandatory unit specs and `3` `tests/e2e/*.spec.ts` files without fabricating smoke tests (`357` exact candidate browser executions = `119 × 3`). Tested in `tests/bootstrap/candidate-policy.test.mjs`. | **CLOSED (TECH)** / **D2, D6 OPEN** |
| **TECH-BLK-M06-SVG-ENTITIES** | M06 decimal XML entity validator block (`WP04`) | **High** | Engineering (`scripts/candidate-policy.mjs`) | Audited why `checkOriginalSvg` rejected `21/22` frozen M06 SVGs (`&#176;`, `&#183;`, etc.). Upgraded `checkOriginalSvg` to decode valid numeric XML references after strict syntax/context verification while rejecting decoded XSS/script/event-handler/CSS-comment/entity/external-URL bypasses (`188/188` SVGs pass unmodified). Verified via adversarial security tests in `tests/bootstrap/candidate-policy.test.mjs`. | **CLOSED (TECH)** / **D2 OPEN** |
| **G-WP02-1** | M05 shared guard concurrency & `Retry` reset (`WP05`) | **Medium** | Engineering (`topics/M05-quick-return-mechanisms/Lab.tsx`) | Routed M05 `checkResponse`, hints, and solution reveals through the shared `useLearningGuard` mutex and cancelled in-flight operations on `Retry` before resetting learner state. | **CLOSED** |
| **G-WP02-2** | Cross-topic exposure hydration vs reveal gating (`WP05`) | **Low-Med** | Engineering (`src/shared/use-learning-history.ts`, `M02–M08` `Lab.tsx`) | Implemented typed `hasExposure(itemId, variantId?, exposure?)` distinguishing `hint` vs `solution`/`case` exposures, uniform mount hydration across `M02–M08`, and fixed `M02` `studiedInVisit` vs `persistedExposed` direct `?case=` reload race while keeping fail-closed confirmation. Verified across `M02` (`81/81` 3-browser) and full candidate E2E (`357/357`). | **CLOSED** |
| **G-WP02-3** | React caller unit tests for `useLearningGuard` (`WP05`) | **Low** | Engineering (`tests/scaffold/use-learning-history.test.ts`) | Added React DOM unit coverage exercising `useLearningGuard` `inFlight` mutex, `scopeKey`-change cancellation, stale callback suppression, typed `hasExposure`, and storage-error propagation without adding new packages (`5/5` tests pass). | **CLOSED** |
| **G-WP03-1** | Historical notebook import & retention (`WP06`) | **High** | Engineering (`M02–M08` `evidence.ts`, `src/app/notebook-adapters.ts`, `tests/scaffold/notebook-codec.test.ts`, `p4a-evidence.test.ts`) | Aligned all `M02–M08` `evidence.ts` adapters and `importNotebook` so valid-shaped historical schema/content/model versions return `{ historical: true }` ungraded without fabricated diagrams or mastery credit, while malformed/tampered backups fail closed. Updated `M04/tests/p4a-evidence.test.ts` and `tests/scaffold/notebook-codec.test.ts` (`6/6` pass). | **CLOSED** |
| **G-WP04-1** | Standalone numerical closure & classifications (`WP07`) | **Medium** | Engineering + Kinematics (`D4`/`D5`) | Wired all `7` standalone numerical runners (`numerical-m02`..`numerical-m08`) into `qualify-p4a.sh` with persisted JSON logs; added versioned current replays `M02/tests/p4a-replay.mjs` and `M08/tests/p4a-replay.mjs` preserving historical SHA-pinned P2/P2-R scripts intact; classified all M04 (`33` unavailable fields, `F21-unadmitted-run`, `224/2304`-bit interval latency) and M07 (`102` Peaucellier excluded-side guard rows) observations under open `D4`. | **CLOSED (TECH)** / **D4, D5 OPEN** |
| **G-WP05-1** | Complete academic/runtime matrix (`WP08`) | **Medium** | Engineering ([P4A-COVERAGE-MATRIX.json](P4A-COVERAGE-MATRIX.json)) | Regenerated schema v2 matrix across all `42` learning sections, `90` problems, `31` activities, and `188` SVGs with `learningObjectives`, exact `sourceSpans` (`manuscriptPath`, `manuscriptBlobSha1`, lines), `fixtureIds`, `modelAssociations` (`simulationUsed`), `hintCount`, `answerLeakageChecked`, `evidenceOwnership`, and dual checked-in vs evaluated status (`0` null objectives, `0` missing leakage checks). | **CLOSED** |

---

## 4. Clean-Checkout Execution Summary (`qualify-p4a.sh`, 43 Steps)

Executed natively inside `tomm-qual:24.04` against a fresh read-only clone of `316ab4d4b89492a0643eac963e56d28e73cf1b7a` (`overallExitCode: 0`):
- **Preflight & Integrity (`6/6 PASS`):** `env-capture`, `verify-toolchain`, `lockfile-hash`, `npm-ls`, `npm-audit` (`0` vulnerabilities), `verify-p4a-source` (`p4a-source-integrity-pass`, `cleanWorktree: true`).
- **`production` Baseline (`9/9 PASS`):** `check-production` (`catalogueCount: 52, eligibleCount: 0`), `vitest-list-production` (`71`), `vitest-production` (**`15` files / `71` passed**), `build-production` (`commit: 316ab4d4...`, `buildId: 54f2b6f80a8674b2d5f41fc1b721ba513fd5e350210a595870ceeaa8cf558d73`, `7` files, `122,762` gzip JS/CSS bytes, `reviewCount: 0`), `verify-dist-production`, `playwright-list-production` (`93` tests in `13` files), `e2e-production` (**`93/93` passed**, `6.8m`), `verify-reports-production` (`1872` canonical route checks + `180` reflow checks), `visual-capture-production`.
- **`preview` Baseline (`9/9 PASS`):** `check-preview` (`catalogueCount: 52, eligibleCount: 1`), `vitest-list-preview` (`71`), `vitest-preview` (**`15` files / `71` passed**), `build-preview` (`commit: 316ab4d4...`, `buildId: 8bd51679710680b10c3fbcb05a5f72ffd433b35ede849478aae4f5b141b20cf8`, `15` files, `150,018` gzip JS/CSS bytes, `reviewCount: 3`), `verify-dist-preview`, `playwright-list-preview` (`93` tests in `13` files), `e2e-preview` (**`93/93` passed**, `8.0m`, `M01/Figures.tsx` fix green in Chromium/Firefox/WebKit), `verify-reports-preview`, `visual-capture-preview`.
- **Standalone Numerical Runners (`7/7 PASS`):** `numerical-m02`..`numerical-m08` (Section 6).
- **Checked-In Candidate Gate (`1 BLOCKED` as designed):** `candidate-checkedin-gate` failed closed with `Local candidate scope is empty; coordinator approval and exact composition required`.
- **Disposable 8-Topic Candidate Evaluation (`11/11 PASS`):** Ephemeral clone commit `11a0e22090aa5fbd52c32acd94f80feaebf5c5bf` applying [P4A-CANDIDATE-SCOPE-PROPOSAL.json](P4A-CANDIDATE-SCOPE-PROPOSAL.json) without modifying any `M06` SVGs or `M01` tests: `check-candidate` (`catalogueCount: 52, eligibleCount: 8`), `vitest-list-candidate` (`1274`), `vitest-candidate` (**`39` files / `1274` passed**), `verify-unit-candidate` (exact `1274` titles), `build-candidate` (`buildId: 02c503992415d1391ac8382a5ca973d115cd58f58211516b5e4f3608b66a94a2`, `scopeSha256: df3dbb7a326802b9907ea9b22035d21317d9c08c05764cd46be832fa5d632f2f`, `293` files, `126,753` gzip home JS/CSS bytes, `reviewCount: 0`), `verify-dist-candidate`, `playwright-list-candidate` (`357` tests in `17` files), `e2e-candidate` (**`357/357` passed**, `20.2m` with `PLAYWRIGHT_WORKERS=1`), `verify-reports-candidate`, `visual-capture-candidate`.

---

## 5. Exact Test Discovery & Execution Reconciliation (WP10)

| Suite / Topic | Unit Specs (Files) | Unit Passed / Total | Browser Specs (Files) | Browser Titles × 3 | Browser Passed / Executions |
|---|---:|---:|---:|---:|---:|
| **Baseline (`production` & `preview`)** (`bootstrap` 5, `scaffold` 5, `M01` 5) | 15 | **71 / 71** | 13 | 31 | **93 / 93** (each mode) |
| └─ Growth vs earlier P4A baseline (`67` unit) | — | `+4` (`candidate-policy` `+2`, `use-learning-history` `+1`, `notebook-codec` `+1`) | — | — | `M01` `session.spec.ts` (`3/3`) fixed (`90->93` preview) |
| **Candidate Composition (`M01–M08` + `candidate/e2e`)** | **39** | **1,274 / 1,274** | **17** | **119** | **357 / 357** |
| ├─ `M01` Links & joints (prerequisite anchor) | 5 | 24 / 24 | 0 (`3` mandatory in `e2e/`) | 0 candidate (`3` in baseline) | `browserSpecs: []` (no fabricated smoke test; `-3` vs P4A `360`) |
| ├─ `M02` Mobility and mechanisms | 6 | 352 / 352 | 3 | 29 | 87 / 87 |
| ├─ `M03` Four-bar linkage | 3 | 95 / 95 | 2 | 13 | 39 / 39 |
| ├─ `M04` Single-slider crank inversions | 5 | 118 / 118 | 2 | 7 | 21 / 21 |
| ├─ `M05` Quick-return mechanisms | 3 | 165 / 165 | 2 | 9 | 27 / 27 |
| ├─ `M06` Double-slider inversions | 3 | 354 / 354 | 2 | 21 | 63 / 63 |
| ├─ `M07` Special linkages | 7 | 59 / 59 | 2 | 7 | 21 / 21 |
| ├─ `M08` Mechanism synthesis | 7 | 107 / 107 | 2 | 27 | 81 / 81 |
| └─ Framework `tests/candidate/e2e/{learning-history,routes}.spec.ts` | — | — | 2 | 6 | 18 / 18 |

**Coverage Matrix Summary ([P4A-COVERAGE-MATRIX.json](P4A-COVERAGE-MATRIX.json)):** `42` learning sections (`study-only: 21`, `formative-only: 19`, `conditional-mixed: 2`), `90` problems (`study-only: 21`, `formative-only: 63`, `study-only-conditional: 6`), `31` activities (`formative-only: 25`, `study-only-conditional: 6`), `188` SVGs (`policy-pass-runtime-served: 188`, `0` blocked), `0` null learning objectives, `0` missing answer-leakage checks. All `24` dark-theme route captures (`1280px` & `320px`), `78` Playwright test PNGs, and `3` `trace.zip` archives are retained in `d:\Projects\p4a-r1-evidence`.

---

## 6. Standalone Numerical Verification & Open Scientific Findings (WP07)

| Topic | Executed Runners & Verified Measurements (Persisted in `d:\Projects\p4a-r1-evidence\numerical\`) | Open Scientific / `D4–D5` Classification |
|---|---|---|
| **M02** | `p2-isolated-science.mjs`: **`3,360 / 3,360` checks pass**. New versioned current replay `p4a-replay.mjs`: `cases: 23`, `problems: 12`, `workedRejected: 4`, `evidence: 3`, `negative: 2`, `status: PASS`. | Historical P2 blob scripts (`isolated-replay.mjs`, `p2-isolated-capture.mjs`) remain untouched as pre-P3B provenance; superseded cleanly by `p4a-replay.mjs`. |
| **M03** | `reference.mjs --check`: `300` chains attempted, `265` admissible, `2,120` domain & `12,720` interior poses, `maxClosureM: 1.0196288258157437e-15`, `maxDifferenceM: 1.587496873627751e-15`, `maxAngleDifferenceRad: 7.738254481637341e-14`. `edge-reference.mjs --check`: `60` queries, `5,426` grid comparisons across `5` cases, `maxResidualM: 2.1316282072803006e-17`. `high_precision.py` (`mpmath 1.2.1`, `80` digits): `114/120` sets, `4,104` comparisons, `maxCoordinateErrorM: 3.94177467393486e-12`. `p2-isolated-run.cjs`: `fixtureChecks: PASS` (`3,616` assertions), `wattChecks: PASS` (`18` geometries, `72` windows, `2,898` poses, `30,168` assertions), `sessionChecks: PASS` (`64`), `learningChecks: PASS` (`89`). | Preserved as sole Watt geometry owner (`M07` Watt depends on pinned `M03` lattice). |
| **M04** | `p2-high-precision-reference.py` (`mpmath` `120` digits): `8` poses, `12` events, `5` eventData. `runReferences`: `141` records, `40` runs, `2,109` fields, `267` status, `22` policy, `1` conditional, `16` adjacent, `0` failures (`10,694 ms`). `runHighPrecision`: `124/124` bounds, `12/12` event enclosures/aliases (`2,918 ms`). `runTopology`: `245` checks, `0` failures. | **Classified findings (`D4` OPEN):** (1) All `33` `unavailableRunFields` are intentional infeasible withdrawals across `F19/F19/0`, `F25/F25/0`, `F28/F28/0` (`11` fields each). (2) `1` `unadmittedPolicyDeferred` (`F21-unadmitted-run`) is enforced at `run.ts queryPosition` WeakSet admission (`invalid-input`/`unadmitted-run`) rather than raw `model.query`. (3) Near-singular `solve()` latency (`~537 ms` cold `equal`; `220–499 ms` warm profiled; `1` `2304`-bit escalation on `F35-underflow`) stems from eager `361`-sample `224`-bit Taylor/Machin `BigInt` sweeps and awaits `D4` latency/outward-proof certification. |
| **M05** | Repaired `p2-isolated-reference.mjs` (`0` failures): `validCases: 35`, `referenceQueries: 241`, `gridQueries: 88,491`, `maxClosure: 6.66133814775094e-16`, `maxOracleError: 1.4397271087773e-16`; `science: 274,747`, `admission: 58`, `properties: 192`, `learning/evidence: 119`, `key audit: 135`, `session: 7`. | Closed technically (`G-WP04-1`). |
| **M06** | CJS reference core: `15` metric buckets (`936` fixture-rows/vectors, `624` finite-differences, `2,190` frame, `1,533` frame-oracle, `maxAbsVectorSI[2]: 1.7763568394002505e-15`, `0` failures); session: `35` checks, `0` failures; isolated full core: `32,490` boundary-grid, `750` vector, `maxClosureResidual: 1.3877787807814457e-16`, `0` failures. | Closed technically. |
| **M07** | Repaired `p2-workflow-transform.cjs`; `p2-isolated-run.cjs`: `science` (`159,134` assertions, `38` cases, `72` Watt windows/`12,816` rows, `210` Peaucellier grids, `maxAbs.m: 4.656612873077393e-10`, `0` failures), `learning` (`161`), `ownerContract` (`2,209`, `18` owner geometries), `comparison` (`22`). | **Classified finding (`D4` OPEN):** All `102` Peaucellier `diagnosticExtraRows` are `+2` excluded-side guard boundary samples (`72` rows at `61–84 mm` `±B` collapse guard + `30` rows at `121–130 mm` `±A` tangent guard); `regularCount === regularRows` on all `210` grids. Boundary presentation awaits `D4` sign-off. |
| **M08** | New versioned `p4a-replay.mjs`: `presets: 20`, `practice: 4`, `activities: 2`, `assessment: 2`, `evidence: 2`, `negative: 1`, `scope: "static-dyad-synthesis-only"`, `status: PASS`. | **`D5` OPEN:** Continuous four-bar guidance remains paper-study only pending owner decision. |

---

## 7. Open Human Decisions (`D1–D6`) & Explicit P4B Entry Criteria

Per [P4A-D1-D6-RIGHTS-REGISTER.json](P4A-D1-D6-RIGHTS-REGISTER.json), all six governance gates remain **OPEN** and cannot be self-certified by an agent:

- **D1 (`OPEN`, Owner + curriculum/faculty reviewer):** Official syllabus unit/outcome mapping, prerequisite/refresher policy, M07/M08 enrichment scope.
- **D2 (`OPEN`, Owner + legal/rights reviewer):** OER/original source rights clearance and explicit `rightsDecision` sign-off in `config/local-candidate-scope.json`.
- **D3 (`OPEN`, Owner + assessment/faculty reviewer):** Formal assessment independence policy, summative credit threshold, and anti-cheating criteria.
- **D4 (`OPEN`, Owner + technical/kinematics reviewer):** Numerical method certification covering `M04` `224`/`2304`-bit interval bounds, `361`-sample latency budget, and `M07` Peaucellier `+2` excluded-side guard boundary display.
- **D5 (`OPEN`, Owner + kinematics reviewer):** Whether `M08` extends to continuous four-bar guidance on the `M03` owner or retains static dyad synthesis scope.
- **D6 (`OPEN`, Repository owner):** `M01` F05/Q4 closure (including review/ratification of the authorized surgical `M01/Figures.tsx:78` `aria-label="View"` fix), formal candidate scope population, CI dispatch eligibility, and public Pages release decision.

### Mandatory P4B Entry Criteria

Before opening **P4B** (or populating checked-in `config/local-candidate-scope.json` or promoting any branch), every condition below must be satisfied:
1. **Verified Technical Starting Point:** Branch cleanly from P4A-R1 clean-checkout commit `316ab4d4b89492a0643eac963e56d28e73cf1b7a` (and this evidence-record commit) with `node scripts/verify-p4a-source.mjs` passing (`0` mutations to frozen `SSOT.md`, lockfile, `188` SVGs, and `M01` science/tests).
2. **Written `D6` & `M01` F05/Q4 Disposition:** Explicit owner sign-off accepting (or superseding) the `M01/Figures.tsx:78` `aria-label="View"` accessibility repair and closing `M01` F05/Q4.
3. **Signed `D2` & `D1` Candidate Scope Authorization:** Named reviewer sign-off populating `config/local-candidate-scope.json` (using exact hashes from [P4A-CANDIDATE-SCOPE-PROPOSAL.json](P4A-CANDIDATE-SCOPE-PROPOSAL.json)) and ratifying `TECH-BLK-M01-PREREQ` + `TECH-BLK-M06-SVG-ENTITIES` dispositions.
4. **Ratified `D4`, `D3`, and `D5` Dispositions:** Written reviewer resolution for M04 interval performance/certification bounds and M07 Peaucellier guard rows (`D4`), summative/independent mastery requirements (`D3`), and M08 continuous guidance vs static scope (`D5`).
5. **Re-Qualification After Any Operational Scope Population:** Once authorized, re-run `bash scripts/qualify-p4a.sh /work all /evidence` against the updated clean commit so `candidate-checkedin-gate` transitions from `BLOCKED` to `PASS` prior to any promotion discussion.
