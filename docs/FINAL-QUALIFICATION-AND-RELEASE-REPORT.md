# Theory of Machines Virtual Laboratory

## Final qualification and release decision

<!-- result-start -->
**Production release is BLOCKED.** The isolated source repairs and pinned native technical qualification passed. The operational candidate scope is empty. Formal candidate and academic acceptance are blocked. Production deployment and public production smoke testing are **NOT RUN**. The existing v2.1 design preview remains public.

| Milestone | Disposition |
|---|---|
| Source repairs for the identified defects | PASS |
| Native engineering qualification of the checked-in scope | PASS |
| Formal candidate qualification | BLOCKED |
| Academic acceptance | BLOCKED |
| Production release ready | BLOCKED |
| Production deployed and verified | NOT RUN |
<!-- result-end -->

Two measured Q2 requirements failed. M01 displayed 20 poses/s against 30 fps, and both measured M04 cases exceeded the 250 ms routine-sweep target. The public preview also lacks four mandatory response headers. Release requires resolution of these findings, source-bound D1–D6 decisions, M01 F05/Q4 and the outstanding device, accessibility and learner evidence.

The [machine-readable record](FINAL-QUALIFICATION-AND-RELEASE.json) contains the test inventories, artifact identities, per-topic status, decisions and evidence checksums.

## Source and repairs

| Identity | Commit | Tree |
|---|---|---|
| Original natively tested R1 | `316ab4d4b89492a0643eac963e56d28e73cf1b7a` | `a5520feb8d5961eeb8ee6cea76dfa41aab5a345e` |
| R1 synchronization checkpoint | `af6e7acb92492aa6110e42be168d52fe910831b8` | `301a21be7efbf2b86a17e38bc99dd39540451b39` |
| Remote R2 baseline | `b3e4d412f5cbfdc3c92954182e4e3794ca956ff5` | `3ea2902b0158395cfe337fd9c9a1582f9e768b86` |
| M01 historical repair and first final proposal | `49a510a56bdf51d386d250d8088a5e047285318c` | `a7d75c500528f93898c37fd7853a5a0a480c0a78` |
| M04 archived-producer repair and qualified proposal | `9441e1aab17c9e732d892abb4d56f9caee86dc8e` | `0a842aec4dacf94301e742ccfa72b5dfeff18e99` |
| Consolidated implementation used by the proposal | `1244e67114e4a55ac4d9137b300889d109f9e1e9` | `bd384a8a5ce129c48823bca1bde50cdfae33e4a2` |
| Exact clean source including the proposal | `bcd360ec7fa1f2147e183ede9fbbfc59df358750` | `7d2379053882c554548fdffe086a5a6910ce8be0` |

The proposal refers to its implementation parent. A subsequent documentation-only commit carries this report. Its identity can be resolved independently from the integration branch. [GitHub branch](https://github.com/cadsanthanam/Theory-of-machines/tree/integration/mechanisms-final-qualification)

- Removed the M04 import that failed native checking. Rejected inconsistent historical scores and notes before the costly solve. Accepted scientific captures still pass the original validation and enclosure checks. The previously timing-out notebook regression passed in 9.25 seconds with its original timeout.
- Fixed a second M04 issue found with the actual archived producer. Its first committed format omitted objective IDs and guided assistance fields. The immediate successor introduced those fields under the same version tuple. The validator uses the exact producer identity and payload shape, regrades the responses, re-solves captures, preserves original values and grants zero credit. The original assessment file that failed before the repair, an archived guided investigation and a paused position all passed. Altered run identities in the guided and paused records were rejected.
- Repaired learning-history refresh ordering and scope changes. An earlier read can no longer replace a newer committed exposure on hydration. IndexedDB completion and same-tab, cross-tab and focus notifications drive refresh. Six focused tests include a new out-of-order completion regression.
- Restored the archived M01 question, comparison and capture predicates for schema 0/1. The validator checks the saved response and grading label, verifies the purpose of the re-solved capture and retains supported earlier records without credit. The authorized changes affect the validator and its existing tests. Earlier archived producers and question keys were inspected at their original commits.
- Bound draft test discovery to real files and titles, preserved the original mandatory titles and separated browser listing from execution. The runner checks actual browser versions, admission, report completeness, clean source and the bytes in each retained distribution. The proposal binds 334 source and test entries plus the separate M01 prerequisite browser files. M03 continues to own the Watt geometry.
- The separate HTTPS rehearsal found a caught CSP violation in the qualified `9441e1a` bundles on Chromium, Firefox and WebKit. The pinned Zod release can use an interpreted validator. The catalogue now selects that mode before schema creation. The ordinary local server enforces the mandatory headers and its existing browser tests check those headers, CSP events and console errors on application startup.

The native R2 baseline recorded six failed steps. The first repair checkpoint passed its preview browser suite but four production executions timed out during simultaneous workloads. The December 9 run at `49a510a` stopped with Docker exit 137 after 38 production browser executions. Its journal contains 16 completed steps. The December 10 run on the same source passed both ordinary browser suites and all seven numerical suites before the machine stopped during draft unit testing. Both interrupted runs lack a final assessment. All attempts remain in the archive.

The intermediate `9441e1a` run passed all 41 required technical ledger dispositions. The separate host rehearsal exposed the CSP issue after this run. Both the complete native evidence and the twelve pre-repair HTTPS route observations are preserved in `previous-9441e1a/`. An initial supplemental M04 timing harness also mistook the 420-digit oracle’s 365 **probe coordinates** for sweep rows. The corrected harness checks the 361-point grid, exact event aliases and the union of both, while retaining the original probe report.

## Verification and artifacts

The pinned Linux runner used Node 24.23.0, npm 11.21.3, TypeScript 5.9.3 and Playwright 1.65.2. Chromium 159.0.8154.6 revision 1255, Firefox 159.0 revision 1572 and WebKit 27.2 revision 2388 were verified from the installed binaries. The local Docker image ID is `sha256:2bab95d9f269ce215c50a122576581b3f7df89758028776a2069e39125e70c4c`. The master SSOT SHA-256 is `02235406e63baeeb17f23df2b17894b64d5c394340aca81a3bad4ef45df691ee`. The lockfile SHA-256 is `ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3`.

The technical replay command below requires a new evidence directory outside a clean Linux checkout. The host supplies the two absolute paths. A successful technical run with the formal gate blocked returns exit code 2 and records `TECHNICAL_PASS_ADMISSION_BLOCKED`.

```bash
git checkout --detach bcd360ec7fa1f2147e183ede9fbbfc59df358750
: "${TOMM_P4A_R1_ARCHIVE:?Supply the original R1 archive}"
: "${FINAL_TECHNICAL_EVIDENCE:?Supply a new absolute external evidence directory}"
export TOMM_P4A_R1_ARCHIVE PLAYWRIGHT_WORKERS=1
bash scripts/qualify-p4b.sh "$PWD" technical "$FINAL_TECHNICAL_EVIDENCE"
node scripts/verify-p4b-dispositions.mjs technical "$FINAL_TECHNICAL_EVIDENCE"
```

<!-- native-start -->
| Native scope | Unit titles passed | Browser collected | Browser passed | Build ID and distribution SHA-256 |
|---|---|---|---|---|
| production | 72 | 93 | 93 | `e4ac14a1e504de9b1d64367b0ba6c250c68194bfade5c46c03f76a897cd857a7` · `df585d7f9cd7902b1777c2ff2b69f132dfdfb349e5123f2570f8123a62e215c9` |
| preview | 72 | 93 | 93 | `76532a9503b727d6341bcd6af90a3ddcc1e16badc97cb7f240c94166512c58c2` · `e779dc98121238d838af3787b5d4ea0e1883fa53cb3292e959fd1fca6782cb5e` |
| Draft technical scope | 1275 | 357 | 0 | Formal artifact BLOCKED |

Each ordinary mode ran 31 browser cases on each of three engines and 72 unit titles. The only ordinary unit addition since R1 exercises late history hydration. All 1,274 inherited draft titles and one new archived M04 producer regression ran across 39 files. All 357 inherited browser executions were collected. Their formal execution remains blocked. All 48 admission, ledger and report-verifier regressions passed. The ledger recorded 41/41 required technical entries and 39 PASS, 0 FAIL, 2 BLOCKED and 10 NOT RUN across both mode lists. The terminal result distinguishes the empty scope from test execution failure. The independent readback rehashed 168 native evidence payloads and matched discovered titles to actual results. Both distribution tarballs were expanded and compared with every file in their manifests. The production-mode artifact contains the planned catalogue.

The dependency audit returned 0 findings. A pattern scan of 1312 reachable historical blobs found 0 credential-pattern matches. The complete pin inventory covers 893 tracked paths and the unchanged lockfile. Detailed reports and the dependency licence inventory are in `final-qualified/toolchain/`.
<!-- native-end -->

**Original R1 archive — PASS.** The original 21,049,902-byte archive, its expanded files and its internal checksum relationships were checked independently. The repository verifier passed all 193 payloads. Raw reports contain 71 ordinary unit tests and 93 browser executions per mode. The R1 disposable evaluation ran 1,274 unit tests and 357 browser executions on its own composition. Its records belong to that historical build.

| R1 object | SHA-256 |
|---|---|
| Original tarball | `315a52184a930cb27f2319f76e27abf71c539e9e9d4117c4f9b44368a3b48d67` |
| Evidence manifest | `efc27af055c142703ba0572d6e8c263fe96e393b155e72a259d8d32769fb6969` |
| Checksum inventory | `76e8f96d74cda15ad61f2df27737495db44d27acbb84aca474d0688e46c1955b` |

## Scientific and academic scope

<!-- science-start -->
| Topic | Executed scientific scope — PASS | Independent evidence |
|---|---|---|
| M01 · Links and joints | Six joint models, planar and spatial transforms, relative poses, 600 seeded/boundary comparisons with the quaternion oracle and the original learning/capture predicates. | 600 independent quaternion comparisons |
| M02 · Mobility and mechanisms | Original isolated scientific suite and versioned replay, planar counts, common-pin equivalence, disconnected and exceptional cases, protected answers. | 3360 original checks and 23 replay cases |
| M03 · Four-bar chain and inversions | Exact lattice 1.3.0-draft, both branches, closure/reachability, event sides and sampled paths. Independent 80-decimal reference. | 4104 high-precision pose comparisons |
| M04 · Single-slider crank inversions | Four RRRP inversions, 120-decimal oracle, enclosures, event aliases, infeasibility and equality cases. F21 uses run admission. | 141 records, 124 bounds, 12 event enclosures |
| M05 · Quick-return mechanisms | Crank-slotted lever and Whitworth, signed cut/return, exact and rounded inverse designs, independent solutions and concurrent learning interactions. | 88491 grid queries and 274747 science checks |
| M06 · Double-slider inversions | Trammel, Scotch yoke and Oldham, signed angular motion, zero offset, standstill and the e/2 analytical relationship. | Independent analytical, frame, isolation and session references |
| M07 · Special linkages | Watt geometry delegated to the exact M03 lattice, cold/warm owner identity, Peaucellier, toggle, steering and sampled-row acceptance. | 72 Watt windows, 210 Peaucellier grids |
| M08 · Mechanism synthesis | Static two- and three-position synthesis, rank, degeneracy, construction scoring, measurements and evidence export. | 20 static presets and independent construction/evidence replay |

M04 withheld 33 quantities across three infeasible cases and rejected F21 at run admission. **Routine sweep latency — FAIL.** The historical 537 ms cold near-singular solve was one observation. Seven fresh-process cold solves and 30 warm solves of the equal-length case produced the same result digest. Cold p95 was 519.93 ms and warm p95 was 531.19 ms. The home case measured 629.45 ms cold and 562.29 ms warm. Both exceeded the 250 ms routine target. The frozen M04 specification proposes a synchronous solver. D4 must define the routine and heavy domains. For any approved heavy case, qualification must demonstrate progress by 100 ms, cancellation within 250 ms and the approved maximum runtime while preserving outward enclosures.

The M07 discrepancy reproduced in 102 grid configurations. Each contributed two diagnostic samples. The exact owner classified the 144 collapse-side samples as unsupported and the 60 tangency-side samples as infeasible. Independent coordinate selection and the owner’s query intervals excluded all 204 from the regular metrics. The coordinates and classifications are in `forensics/m07-diagnostic-rows.json`.
<!-- science-end -->

The item audit reconciled 42 sections, 90 problems, 31 activities, 188 original SVGs and 208 manuscript figure references across M02–M08. Every item ID was checked against its question, hint, answer or activity markers, source blob, objectives, scientific applicability and evidence owner. M01 separately contains six sections, four objectives, four worked examples, four practice problems, eight assessment questions and four activities. The evidence archive contains the per-item results in `forensics/academic-items.json`. Study-only, formative-only and blocked classifications remain in the [coverage matrix](P4A-COVERAGE-MATRIX.json).

All 188 original SVGs matched their source hashes, passed the SVG security validator and rendered visible content in pinned Chromium. Each contained a title and description. The 14 contact sheets were inspected, including M02 common-pin incidence, M04 alternative roots, M06 Oldham centre and body directions, and the separate M08 givens and answer drawings. No external requests occurred. `forensics/figures/` retains the per-file checks and renderings for the independent review.

The manifest readback checked all eight topic trees, prerequisites, versions, exact owner dependencies and scientific reference pins. The M07 Watt contract resolves to the original M03 model and domain blobs at `1febdfe20c8246d0a249a614ef75d9e773cfe5f0`. M08 declares only its two static dyad models. The full readback is in `forensics/owner-contracts.json`.

The archived M05 and M08 producers also supplied genuine schema-1 formats that the final validators retained without credit. The M06 archived assistance note matched its still-current schema and content tuple and carried zero assessment credit. No original student backup was available. The untouched producer outputs, dates, source identities, before/after results and explicit limits are in `historical-owner-replays/` and `historical-specimen/`. Other unsupported inputs require preservation of the original backup and a separate compatibility decision.

**Academic acceptance — BLOCKED for M01–M08.** Independent calculations establish specific answers and behaviors within the tested domains. A named independent faculty reviewer must still check each item against its original academic source, interpretation of the diagram, units, explanation, hints, level of disclosure and workload. The review requires the recorded exact content and asset identities. Official syllabus decisions and publication rights remain open.

| Topic | Problems or questions | Activities | Original SVGs in the M02–M08 register | Academic acceptance and specific decision |
|---|---:|---:|---:|---|
| M01 | 4 worked, 4 practice, 8 assessment | 4 | Separate M01 diagrams | BLOCKED · Review the four objectives, projected joint diagrams, source rights and F05/Q4. |
| M02 | 16 | 4 | 53 | BLOCKED · Review common-pin equivalence, exceptional configurations and the protected key. |
| M03 | 10 | 4 | 14 | BLOCKED · Review lattice-only geometry, both assembly branches and sampled-path interpretation. |
| M04 | 21 | 4 | 16 | BLOCKED · Review all four inversions, corrected F08 versus F25 and the certified performance domain. |
| M05 | 9 | 3 | 25 | BLOCKED · Approve the fully dimensioned Whitworth F-W1 case, signed timing and inverse-design rounding. |
| M06 | 10 | 4 | 22 | BLOCKED · Reconcile missing original sources and approve the three inversions and corrected Oldham e/2 interpretation. |
| M07 | 12 | 4 | 14 | BLOCKED · Decide enrichment scope, Watt prerequisites and excluded event-side samples. |
| M08 | 12 | 8 | 44 | BLOCKED · Decide enrichment, static construction scoring and the treatment of conditional material. |

## Application, accessibility and performance

<!-- gui-start -->
Both ordinary modes traversed all 312 canonical routes at the root and repository subpath in Chromium, Firefox and WebKit (3744 route visits). The route assertions checked page errors, request failures and external origins. The native suites exercised keyboard and focus, axe checks, responsive layouts, history, storage failure and import atomicity in the applicable modes. Screenshots and layout measurements were retained.

A fresh Question 7 response was generated through the unmodified archived v2.1 application, exported and imported through the final preview. An inconsistent mixed import was rejected atomically. The genuine producer output retained identical record values and zero assessment credit after re-export. This fixture was produced during qualification. No original learner backups were supplied. Unsupported tuples remain outside the compatibility claim.

| Cold Chromium measurement | Median LCP (ms) | Median CLS | Required gzip bytes | LCP/CLS |
|---|---|---|---|---|
| production `/` | 1,144 | 0.00251 | 171,433 | PASS |
| preview `/` | 1,072 | 0.00048 | 172,664 | PASS |
| preview `/Theory-of-machines/#/lab/M01/experiment` | 1,536 | 0.05505 | 198,823 | PASS |

Each cold row used five fresh contexts at 4× CPU slowdown, 10 Mbps down, 2 Mbps up and 100 ms latency. Production home JS and CSS totalled 122,869 gzip bytes against a limit of 256,000. The preview lesson used 198,823 required gzip bytes against 1,572,864. A release-enabled production lesson remains unavailable. Thirty committed edits measured 27.4 ms p95 against 100 ms (PASS). Field INP was **NOT RUN**.

**M01 visible playback — FAIL.** Over 10.02 seconds the browser delivered 59.88 callbacks/s median. The displayed pose changed at 20 updates/s median. M01 limits display updates to one tick per 40 ms while master Q2 calls for at least 30 fps. D3/D4 must reconcile these contracts before a playback acceptance claim.

The desktop stress run completed 404 mount/play/unmount cycles in 901.6 s. Every post-unmount observation recorded zero page workers and zero pending animation callbacks. After garbage collection, each observation had one document, 1,141 DOM nodes and 378 JavaScript event listeners. Window and document retained the same set of 18 listeners. Heap after collection rose from 5,381,648 to 7,354,404 bytes during the measured interval. The run logged zero page errors, failed requests or requests to external origins.

At 1280 CSS pixels the M01 preview displayed the course navigation on the left, the screw and nut in the centre, and the helical settings on the right. The readout showed one freedom, five restraints and −8.40 mm at −252°. At 768 pixels the settings moved below the stage. The 390-pixel viewport used a section selector. Entering 361° hid the screw and the three quantities, displayed the editing message and showed the focus outline on the numeric field. Re-entering 240° restored the screw, one freedom, five restraints and 8.00 mm of axial travel. The viewport and document both measured 390 pixels across. The production M01 introduction at 1280 pixels displayed “Coming soon” and the link to browse course topics. These observations are from browser screenshots.

The browser reports retain the viewport sizes and routes for all 360 responsive checks.
<!-- gui-end -->

Physical Android and iOS testing, manual screen-reader testing and the M01/M02 learner pilots are **NOT RUN**. Their acceptance gates are **BLOCKED**. Record device and OS, touch interaction, orientation, text entry, reflow, focus and announcements, storage and recovery on the exact eligible build. The learner evaluation needs actual task completion, assistance and misunderstandings, including weaker learners. Keep identifiable participant information outside public Git.

Operational candidate GUI testing for M02–M08 is **NOT RUN** on this source. The ordinary modes test isolation of these draft runtimes. The archived R1 browser executions belong to the historical disposable composition.

## Required decisions

| Decision and affected scope | Who decides | Proposed disposition and evidence needed |
|---|---|---|
| D1 · Official syllabus, M01–M08 | Owner and curriculum reviewer | Supply course, regulation year and approved outcome locators. Decide required versus enrichment status for M07/M08 and accept prerequisite/refresher edges. |
| D2 · Source completeness, corrections and rights, every topic and asset | Owner and rights reviewer | Reconcile original manuscripts, corrections, missing intake and checked-in source hashes. Identify rights holder, permission, intended audience and publication scope. Decide M04 F08/F25, M05 F-W1 and M06 source coverage. Local review and public release have different audiences. |
| D3 · Visualization, workload, accessibility, construction | Owner, faculty and UX reviewers | Review M01 joint projection, the proposed topic-specific 2D policies, M08 scoring and the measured playback conflict. Complete manual accessibility, physical devices and learner review on an eligible artifact. |
| D4 · Scientific owner contracts, domains and tolerances | Scientific owner and a distinct independent faculty reviewer | Accept the exact model versions, parameters, event certificates, failure domains and prerequisite contracts in the proposal. Resolve M04 latency and approved heavy-case behavior, M07 excluded samples and the M01 display pacing interpretation. |
| D5 · Authored academic items | Owner and a distinct independent faculty reviewer | Complete signed item-level dispositions for all 90 problems, 31 activities and M01’s separate inventory. Record independent worked answers and corrections against exact source identities. |
| D6 · Editorial acceptance and integration | Owner/coordinator | Accept topic-specific D1–D5, formal scope, editorial state and the authorized stage. Record M01 F05/Q4 and approve each subsequent T1/T2/T3/T4 step in order. |

Formal local admission requires an independently supplied approval file and digest bound to the exact scope commit, tree, scope SHA-256 and original B06 register blob, each of the eight source tuples and the M01 F05/Q4 disposition. The named reviewer, dated record, scope and provenance must be verified outside the repository. The [B06 register](MECHANISMS_B06_DECISIONS.md) and [proposal](P4B-CANDIDATE-SCOPE-PROPOSAL.json) identify the decisions and files.

The master Q3 queue interleaves K and D topics before M06 and places M07/M08 later. The proposed production disposition is to preserve the published queue. If the owner requires consecutive M01–M08 release, a separately signed change must specify the new order, displaced topics and approved prerequisite edges before any out-of-order promotion. M01 F05 and predecessor Q4 remain mandatory.

For M01, the owner must record the visual decision on the live v2.1 design, its projection and accessibility choices, source permissions and the F05 disposition on the cumulative F01–F04 development slice. For Q4, bind the approved topic scope, independent review, reference-device results and release artifact to the applicable production commit. The isolated engineering results in this report can support that review.

## Hosting, promotion and rollback

**Current public host — FAIL for production headers.** HTTPS served all 13 probed public files with the archived v2.1 bytes. The preview identifies commit `740e8eedfac968d2dd35eed78ba62cbda9f93566` and build `eacaaa7c1c78b27a91760742fce4ac7a2472f063600188bd0bcc29837a16d9f5`. The responses lacked CSP, nosniff, Referrer-Policy and Permissions-Policy. The plain deep URL returned 404. The canonical repository-subpath hash URL is the supported navigation form. The public Pages configuration endpoint returned 404 to the unauthenticated probe. [Existing v2.1 preview](https://cadsanthanam.github.io/Theory-of-machines/)

The 12 December 2026 follow-up GETs confirmed the same public build, the four missing headers on the home page and `build-info.json`, and HTTP 404 on `/Theory-of-machines/lab/M01/intro`.

The lowest-cost documented alternative assessed was a static Cloudflare Pages Free project with a versioned `_headers` file. The small distribution fits its file and size limits. Owner account selection, routing, post-upload bytes and real HTTPS response headers require verification. No cloud project or hosting account was created. [Static response headers](https://developers.cloudflare.com/pages/configuration/headers/) · [Free-plan limits](https://developers.cloudflare.com/pages/platform/limits/)

The proposed `_redirects` file redirects plain lesson links to canonical hash routes and maps repository-subpath asset requests to the same static bytes. Keep the rules with the approved hosting configuration and verify each public response after deployment. [Static redirects, splats and fragments](https://developers.cloudflare.com/pages/configuration/redirects/)

**Local HTTPS rehearsal — PASS.** On `bcd360e`, all 12 navigations passed across the two ordinary distributions, three native browser engines and two URL roots. Each plain lesson URL reached its canonical hash route. All 42 file responses matched the distribution hashes and carried the required headers. All three engines loaded the application without a CSP violation. The evidence includes the local configuration, responses and browser observations in `host-rehearsal/`. Public-host acceptance remains **BLOCKED**.

```text
/Theory-of-machines/lab/* /Theory-of-machines/#/lab/:splat 302
/lab/* /#/lab/:splat 302
/Theory-of-machines/* /:splat 200
```

Proposed header configuration for qualification on the approved host follows. The Vite application uses inline style attributes for parts of its presentation. Verify this allowance on the actual release distribution along with any local math assets.

```text
/*
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
```

1. Resolve the measured engineering findings and owner/faculty decisions. Complete the applicable physical-device, manual accessibility and learner evidence. Commit only the authorized scope and real D2 record references on a separate reviewed scope commit. Verify exact source/tree and the independent digest.
2. Run formal local qualification in the pinned clean Linux environment with all three external inputs. Inspect every native report, artifact hash and mode-specific ledger row. The operational candidate distribution is local-only.

   ```bash
   export TOMM_P4A_R1_ARCHIVE=/approved/history/p4a-r1-evidence.tar.gz
   export TOMM_P4B_APPROVAL_FILE=/approved/decisions/p4b-approval.json
   : "${TOMM_P4B_APPROVAL_SHA256:?Export the independently supplied SHA-256 first}"
   bash scripts/qualify-p4b.sh "$PWD" all /approved/evidence/new-formal-run
   node scripts/verify-p4b-dispositions.mjs all /approved/evidence/new-formal-run
   ```

3. Complete the actual topic’s Q4 gate. Build the release-enabled distribution from the approved clean commit. Record master, topic, model, content, lock, per-file and tarball hashes, attest the intended scope and preserve rollback bytes before promotion. Verify the exact release distribution in an authorized evaluation environment.
4. On the approved host deploy the exact authorized bytes. Check the public build ID and every asset hash, certificate, response headers, routes, draft isolation, external requests, notebook operations and applicable learning and accessibility flows. Record production acceptance only after successful live smoke testing.
5. If public smoke fails, switch back to the previous verified deployment and compare the public build ID and file hashes again. The retained v2.1 preview ZIP SHA-256 is `1a48331121ad78e0db3eba988fcb2ba8db58807e3916c9c0641e5652ee6d0976`. The preceding v2.0 preview ZIP is `bfaaf0a7436b28ee084eb7db23e3f3825b5ce1a12b22ea4d66bd1734a8b53034`. All 14 distribution entries in each ZIP were verified. Restoring the existing preview uses its own extracted `dist/` and the matching preview build ID. A first production deployment needs an owner-approved withdrawal or previous-production rollback target.

## Persistent evidence

A local rollback rehearsal served v2.1, switched to v2.0, and restored v2.1. Chromium reloaded the M01 introduction at the same repository-subpath URL on each switch. All 13 public file responses and the build identity matched the selected archive at each of the three stages. The evidence is in `forensics/preview-rollback.json`. These are the existing design-preview artifacts. First-production rollback still requires an approved destination.

<!-- archive-start -->
Persistent owner-workstation location `D:/Projects/tomm-final-qualification-evidence/archive/theory-of-machines-final-evidence.tar.gz`. The archive contains 1146 payloads and its manifest and checksum inventory. A second sequential read verified all 1148 members. The full archive is held outside public Git. The report and its receipt follow the sealed payload to avoid a circular hash.

| Object | Identity |
|---|---|
| Archive bytes | 342778591 |
| Archive SHA-256 | `fead1dc99aa6bcd94b5f62b8ca094dd62b8dfdba8ba57d8434cdbbd9f2dc7c8b` |
| Manifest SHA-256 | `a8c16b1401819b7dab9586cdfb286b855ec2216709ebec37bfa9105b0d5a2ed0` |
| Checksum inventory SHA-256 | `a56a917435760a0240daead0c5a30b8897f2b49fa7bc84a3baa3da5e6ec2abc4` |
<!-- archive-end -->

An independent Windows readback checked the archive digest and both external inventories, then streamed and rehashed all 1,148 tar members. The adjacent `workstation-readback.json` records **PASS**. To repeat it from the archive directory in PowerShell 7.6, run `./verify-sealed-results.ps1 -ArchiveDirectory $PWD.Path`.

To verify the retained copy, run `sha256sum -c theory-of-machines-final-evidence.tar.gz.sha256` in the archive directory. Extract the verified archive into an empty directory, compare the extracted `evidence-manifest.json` and `SHA256SUMS` with the two published digests above, then run `sha256sum -c SHA256SUMS` in that directory. The adjacent `github-sync.json` receipt records the later documentation commit and its independently verified remote tree.
