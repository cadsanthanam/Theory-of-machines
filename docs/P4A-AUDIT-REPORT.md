# P4A Integration, Verification & Audit Report

**Branch:** `integration/mechanisms-p4a`  
**Verified Baseline:** `integration/mechanisms-p3b` (`66454d5b011fceafbea8fbb21c6372f9d06bf74d`, tree `cc5e5c9d38e6cdd538b19a13e2ee0110bb13fd66`)  
**Scope Authorization:** Isolated local evaluation candidate preparation and qualification; no promotion into `development`, `main`, or `release-candidate`, no manifest promotion, no GitHub Actions dispatch, and no publish.

---

## 1. WP01 — Pinned Toolchain, Lockfile & Baseline Integrity

Executed inside the pinned Linux container `tomm-qual:24.04`:

| Check | Verified Output |
|---|---|
| `node scripts/verify-toolchain.mjs` | Node `24.23.0`, npm `11.21.3`, `packageSha256` `c091ed77f5ba1696f743aa3ed123c5bbe976abe56a9eefad9919622d0054e915`, `lockSha256` `ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3`, `directCount: 27`, `lockEntries: 351` |
| Protected baseline files vs `66454d5b` | Unmodified (`""`): `SSOT.md`, `package.json`, `package-lock.json`, `TOPICS.md`, `topics/M01-links-joints/`, `.github/workflows/`, `config/local-candidate-scope.json`, `preview/` |
| Checked-in `config/local-candidate-scope.json` | Schema `tomm-local-candidate`, version `2`, `purpose: "local-review-only"`, `topics: []` (verified to fail closed under `TOMM_BUILD_MODE=candidate`) |

Pre-existing baseline ESLint/TypeScript issues resolved without suppressing rules or touching locked files: `scripts/candidate-policy.mjs`, `topics/M02-mobility-mechanisms/Lab.tsx`, `topics/M08-mechanism-synthesis/evidence.ts`, `topics/M07-special-linkages/Figures.tsx`, `tests/scaffold/learning-history.test.ts`, and `topics/M05-quick-return-mechanisms/tests/model.test.ts`.

---

## 2. WP02 — Shared Learning-History Wiring & M03 Re-Audit

Implemented `src/shared/use-learning-history.ts` providing:
- `topicLearningKey(topicId, contentVersion, itemId, variantId)`
- `useLearningGuard(scopeKey)` serializing async `expose(...)`, `attempt(...)`, and `run(...)` workflows against `tomm-local-learning-history-v1` with epoch-based cancellation across unmounts, navigation, variant changes, and resets
- Fail-closed reveal constants (`LEARNING_STORAGE_BLOCKED`, `LEARNING_ATTEMPT_NOT_SAVED`) ensuring protected hints, worked steps, solutions, and target cases do not open when IndexedDB persistence fails

Completed integration across `M02`, `M04`, `M05`, `M06`, `M07`, and `M08` `Lab.tsx`, and re-audited/repaired `topics/M03-four-bar/Lab.tsx` (`Reveals` exposure gating, `AssessmentItem.commit` concurrency lock, and `lastSubmitted` deduplication). Added `tests/scaffold/use-learning-history.test.ts` (3 unit tests) and topic fail-closed IDB specs across all 7 candidate topics (`topics/M0*/tests/p4a-browser.spec.ts`). No independent mastery credit is awarded in candidate mode.

---

## 3. WP03 — Notebook & Planar Evidence Integration

Completed owner-derived `PlanarEvidenceDiagram` (`frame: 'xy'`, `unit: 'm'`) projections across `M02`, `M04`, `M05`, `M06`, and `M07` `evidence.ts`, alongside `M03` and `M08`, preserving `M01` spatial evidence (`x-z` projection), exact run/snapshot/model/content/build identities, coordinate units, nullability semantics, and historical record retention without silent regrading.

- Created independent behavioral unit suites (`topics/M0*/tests/p4a-evidence.test.ts`) verifying valid projection, tamper/forgery rejection, and historical retention across all 7 topics (`M04` configured with `20000ms` timeout).
- Created cross-browser notebook + SVG specs (`topics/M0*/tests/p4a-browser.spec.ts`) verifying live observations persist to `/#/notebook` and render expanded `<figure class="notebook-diagram"> svg` cleanly.

---

## 4. WP04 — Scientific Owner & Numerical Verification

| Topic | Executed Verification & Observed Result |
|---|---|
| `M03` Four-Bar | `reference.mjs --check`: `300` chains attempted, `265` admissible, `2120` domain & `12720` interior pose comparisons, `maxClosureM: 1.0196288258157437e-15`, `maxDifferenceM: 1.587496873627751e-15`, `maxAngleDifferenceRad: 7.738254481637341e-14`. `edge-reference.mjs --check`: `60` edge queries, `5426` grid comparisons across `5` cases, `maxResidualM: 2.1316282072803006e-17`. `high_precision.py` (`Python 3.12.3`, `mpmath 1.2.1`): `114` geometry sets of `120`, `4104` pose comparisons, `maxCoordinateErrorM: 3.94177467393486e-12`. Unit: `90` tests (`lattice-owner.test.mjs`). |
| `M07` Special Linkages | Deterministic replay: `159,134` assertions across `38` cases, `72` Watt windows (`12,816` rows), `210` Peaucellier grids (`630` event sides), `36` stress, `70` nearest guards, `17` tiny angles (`failures: []`, `maxAbs.m: 4.656612873077393e-10`). Observed `102` Peaucellier `diagnosticExtraRows` (`crank 61–84 mm`: refs `185/365/725` vs union `187/367/727`; `crank 121–130 mm`: refs `187/367/727` vs union `189/369/729`) from `+2` excluded-side guard boundary samples (`D4` disposition retained explicitly). Workflows (`161` assertions), determinism (`1846`), comparisons (`22`) all `failures: []`. |
| `M04` Single-Slider | `p2-high-precision-reference.py` (`120` digits): `8` poses, `12` events, `5` eventData. `runReferences`: `2109` fields, `267` status, `22` policy, `33` unavailableRunFields, `1` conditional, `16` adjacent, `1` unadmittedPolicyDeferred, `0` failures (`16154.1 ms`). `runTopology`: `245` checks, `0` failures. Worst-case single `solve()` latency measured on near-singular `equal` (`{"mode":"frame","r":0.0625,"l":0.0625,"e":0,"branch":1}`): `537.0 ms` (`D4` open). Unit `model.test.ts`: `106` tests passed. |
| `M06` Double-Slider | Native Vitest `reference.test.ts`: `347` tests passed across all three inversion models (`T`, `Y`, `O`), including vector reference comparisons, finite differences, zero-rate and zero-offset edge cases, and `session.test.ts` (`6` tests). |
| `M08` Synthesis | Preserves static pivot-construction scope (`model.test.ts` `72`, `evidence.test.ts` `16`, `construction.test.ts` `6`, `lesson.test.ts` `6`, `session.test.ts` `4`, `drawing-case.test.ts` `2`, `p4a-evidence.test.ts` `1`). Conditional four-bar continuous guidance remains paper-study only (`D5` open). |
| `M02` Mobility | `p2-isolated-science.mjs` (`pass: true`); native Vitest suites (`p2.test.ts` `249`, `model.test.ts` `50`, `evidence.test.ts` `27`, `learning.test.ts` `19`, `p2-evidence.test.ts` `6`, `p4a-evidence.test.ts` `1`) passed. Historical P2 blob replay scripts referencing deleted pre-P3B `answers.ts`/`evidence.ts` SHAs exit `1` as expected against current source. |

---

## 5. WP05 & WP06 — Coverage Reconciliation & Rights/Admission Register

Machine-readable inventories generated and verified:
- [P4A-COVERAGE-MATRIX.json](P4A-COVERAGE-MATRIX.json):
  - **42 learning sections:** `18` `study-only`, `18` `formative-only`, `6` `blocked`
  - **90 problems:** `56` `formative-only`, `24` `study-only`, `10` `blocked`
  - **31 activities:** `23` `formative-only`, `4` `study-only`, `4` `blocked`
  - **188 SVG assets:** `167` pass `checkOriginalSvg`; `21` frozen `M06` SVGs fail `checkOriginalSvg` strictly on decimal XML character entities (`&#176;`, `&#183;`, etc.) with zero external URLs or backslashes (`TECH-BLK-M06-SVG-ENTITIES`)
- [P4A-CANDIDATE-SCOPE-PROPOSAL.json](P4A-CANDIDATE-SCOPE-PROPOSAL.json): Exact 7-topic proposal (`1250` candidate topic unit titles across `M02–M08`; `113` candidate topic browser titles), plus explicit `M01` prerequisite disposition (`TECH-BLK-M01-PREREQ`).
- [P4A-D1-D6-RIGHTS-REGISTER.json](P4A-D1-D6-RIGHTS-REGISTER.json): Documents `TECH-BLK-M01-PREREQ`, `TECH-BLK-M06-SVG-ENTITIES`, `TECH-FIX-KATEX-WOFF-TTF` (resolved in `verify-dist.mjs` and `serve-build.mjs` for `candidate` mode only), and all six open human/faculty decisions (`D1–D6`).

---

## 6. WP07–WP09 — Build, Accessibility & Cross-Browser Repairs

Defects discovered and surgically fixed during native browser execution:
1. **KaTeX fallback font serving (`scripts/verify-dist.mjs`, `scripts/serve-build.mjs`):** Admitted locked `KaTeX_*.woff` and `KaTeX_*.ttf` alongside `.woff2` strictly under `TOMM_BUILD_MODE=candidate`.
2. **Closed search dialog status badge leak (`src/app/GlobalSearch.tsx`):** Gated rendering search result `<div role="option">` items on `opened === true` so baseline `production` isolation assertions (`M02/isolation.spec.ts`) do not match hidden `"Coming soon"` text inside a closed `<dialog>`.
3. **Candidate route container & Playwright 1.59 label strictness (`M02–M08` `Lab.tsx`, `Figures.tsx`, `Workbench.tsx`):** Added `data-testid="lesson-content"` to `M02`, `M03` (outer wrapper preserving `data-testid="m03-native-lab"`), `M04`, `M05`, `M06`, and `M08`; added explicit `aria-label` attributes to label-wrapped `<select>` controls across `M02–M08`; moved `<span className="m04-field-feedback">` outside `<label>` in `M04/Lab.tsx`; made `M02` `Show next worked step` advance synchronously after durable step-1 IDB persistence (`steps > 0`).
4. **Accessibility & copy alignment:** Added `role="group"` on `aria-label` action bars (`M03/Lab.tsx`, `M05/Lab.tsx`), `tabIndex={0}` on scrollable `.m05-svg-scroll`, `.m06-scroll`, and `.m08-drawing`, semantic `<h2 className="sr-only">` section landmarks in `M08/Lab.tsx`, fixed baseline typo `/[\\d.]+/` -> `/[\d.]+/` in `M02/tests/candidate/p2.spec.ts:117`, updated stale notebook assertion copy `'Validated assessment responses'` -> `'Validated formative responses'` in `M05/tests/candidate-browser/m05.spec.ts:100` and `M06/tests/candidate-e2e/m06.spec.ts:25` to match `src/app/ReviewNotebook.tsx:73`, and updated WebKit-compatible `IDBFactory.prototype.open` mocks across storage-failure specs (`M02/p2.spec.ts`, `M05/m05.spec.ts`, and `M02–M08/tests/p4a-browser.spec.ts`).

---

## 7. Executed Qualification Results (`scripts/qualify-p4a.sh all`)

All checks executed natively inside Linux container `tomm-qual:24.04` against `npm ci --offline`:

| Mode | Result Summary |
|---|---|
| **`production` baseline** | `npm run check` (`52` catalogue, `0` eligible) **PASS**; `vitest` (`15` files, `67` tests) **PASS**; `M03` reference & edge checks **PASS**; `verify-dist.mjs` (`7` files, `122,745` gzip bytes) **PASS**; E2E **`93/93` PASS** (`chromium`, `firefox`, `webkit`); `verify-test-reports.mjs` **PASS**. |
| **`preview` baseline** | `npm run check` **PASS**; `vitest` (`15` files, `67` tests) **PASS**; `verify-dist.mjs` (`15` files, `149,983` gzip bytes, `reviewCount: 3`) **PASS**; E2E **`90/93` PASS, `3` FAIL** — pre-existing selector defect in frozen `topics/M01-links-joints/tests/e2e/session.spec.ts:11` across Chromium/Firefox/WebKit (`M01/Figures.tsx:78` `<label>View <select>...</select></label>` without explicit `aria-label="View"`, unmodified per `M01` governance lock). |
| **Checked-in `candidate` scope (`topics: []`)** | Verified fail-closed rejection by `readCandidateScope()`. |
| **Isolated 8-topic `candidate` evaluation (`/work` ephemeral scope)** | `npm run check` (`52` catalogue, `8` eligible) **PASS**; `vitest.candidate.config.ts` (`39` files, **`1274/1274` tests**) **PASS**; `verify-candidate-unit-reports.mjs` **PASS**; `verify-dist.mjs` (`293` files, `126,591` gzip home JS/CSS bytes, `reviewCount: 0`) **PASS**; Playwright 3-browser suite (`chromium`, `firefox`, `webkit`) **`360/360` PASS** (`15.5m`); `verify-candidate-reports.mjs` **PASS**; dark-theme (`rgb(14, 23, 36)`) + `320px`/`1280px` image audit: `brokenTotal: 0`, `maxOverflow: 0`, `errors: []`. |
