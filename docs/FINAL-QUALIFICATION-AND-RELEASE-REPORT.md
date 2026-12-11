# Theory of Machines Virtual Laboratory

## Final qualification and release decision

<!-- result-start -->
The M04 archived-producer repair passed its focused native regression. Cumulative qualification of commit `9441e1a` is in progress. Formal candidate admission and production readiness are **BLOCKED**. The existing public site serves the v2.1 design preview. Production deployment and production smoke testing are **NOT RUN**.
<!-- result-end -->

The [machine-readable record](FINAL-QUALIFICATION-AND-RELEASE.json) contains the test inventories, artifact identities, per-topic status, decisions and evidence checksums.

## Source and repairs

| Identity | Commit | Tree |
|---|---|---|
| Original natively tested R1 | `316ab4d4b89492a0643eac963e56d28e73cf1b7a` | `a5520feb8d5961eeb8ee6cea76dfa41aab5a345e` |
| R1 synchronization checkpoint | `af6e7acb92492aa6110e42be168d52fe910831b8` | `301a21be7efbf2b86a17e38bc99dd39540451b39` |
| Remote R2 baseline | `b3e4d412f5cbfdc3c92954182e4e3794ca956ff5` | `3ea2902b0158395cfe337fd9c9a1582f9e768b86` |
| M01 historical repair and first final proposal | `49a510a56bdf51d386d250d8088a5e047285318c` | `a7d75c500528f93898c37fd7853a5a0a480c0a78` |
| Consolidated implementation used by the proposal | `d6094a6c397cf9275d979174722d0cfbc39e6e4a` | `3057873693a7f8592b83b6f969fced30564d8e86` |
| Exact clean source including the proposal | `9441e1aab17c9e732d892abb4d56f9caee86dc8e` | `0a842aec4dacf94301e742ccfa72b5dfeff18e99` |

The proposal refers to its implementation parent. A subsequent documentation-only commit carries this report. Its identity can be resolved independently from the integration branch. [GitHub branch](https://github.com/cadsanthanam/Theory-of-machines/tree/integration/mechanisms-final-qualification)

- Removed the M04 import that failed native checking. Rejected inconsistent historical scores and notes before the costly solve. Accepted scientific captures still pass the original validation and enclosure checks. The previously timing-out notebook regression passed in 9.25 seconds with its original timeout.
- Fixed a second M04 issue found with the actual archived producer. Its first committed format omitted objective IDs and guided assistance fields. The immediate successor introduced those fields under the same version tuple. The validator uses the exact producer identity and payload shape, regrades the responses, re-solves captures, preserves original values and grants zero credit. The original assessment file that failed before the repair, an archived guided investigation and a paused position all passed. Altered run identities in the guided and paused records were rejected.
- Repaired learning-history refresh ordering and scope changes. An earlier read can no longer replace a newer committed exposure on hydration. IndexedDB completion and same-tab, cross-tab and focus notifications drive refresh. Six focused tests include a new out-of-order completion regression.
- Restored the archived M01 question, comparison and capture predicates for schema 0/1. The validator checks the saved response and grading label, verifies the purpose of the re-solved capture and retains supported earlier records without credit. The authorized changes affect the validator and its existing tests. Earlier archived producers and question keys were inspected at their original commits.
- Bound draft test discovery to real files and titles, preserved the original mandatory titles and separated browser listing from execution. The runner checks actual browser versions, admission, report completeness, clean source and the bytes in each retained distribution. The proposal binds 334 source and test entries plus the separate M01 prerequisite browser files. M03 continues to own the Watt geometry.

The native R2 baseline recorded six failed steps. The first repair checkpoint passed its preview browser suite but four production executions timed out during simultaneous workloads. The December 9 run at `49a510a` stopped with Docker exit 137 after 38 production browser executions. Its journal contains 16 completed steps. The December 10 run on the same source passed both ordinary browser suites and all seven numerical suites before the machine stopped during draft unit testing. Both interrupted runs lack a final assessment. All attempts remain in the archive.

## Verification and artifacts

The pinned Linux runner used Node 24.23.0, npm 11.21.3, TypeScript 5.9.3 and Playwright 1.65.2. Chromium 159.0.8154.6 revision 1255, Firefox 159.0 revision 1572 and WebKit 27.2 revision 2388 were verified from the installed binaries. The image digest is `sha256:2bab95d9f269ce215c50a122576581b3f7df89758028776a2069e39125e70c4c`. The master SSOT SHA-256 is `02235406e63baeeb17f23df2b17894b64d5c394340aca81a3bad4ef45df691ee`. The lockfile SHA-256 is `ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3`.

The technical replay command below requires a new evidence directory outside a clean Linux checkout. The host supplies the two absolute paths. A successful technical run with the formal gate blocked returns exit code 2 and records `TECHNICAL_PASS_ADMISSION_BLOCKED`.

```bash
git checkout --detach 9441e1aab17c9e732d892abb4d56f9caee86dc8e
: "${TOMM_P4A_R1_ARCHIVE:?Supply the original R1 archive}"
: "${FINAL_TECHNICAL_EVIDENCE:?Supply a new absolute external evidence directory}"
export TOMM_P4A_R1_ARCHIVE PLAYWRIGHT_WORKERS=1
bash scripts/qualify-p4b.sh "$PWD" technical "$FINAL_TECHNICAL_EVIDENCE"
node scripts/verify-p4b-dispositions.mjs technical "$FINAL_TECHNICAL_EVIDENCE"
```

<!-- native-start -->
The checked-in proposal binds 1,275 draft unit titles, including one new M04 archived-producer regression, and 357 candidate browser executions. The new focused test passed on the exact source. The cumulative ledger and raw browser reports are being collected in `final-qualified/`.
<!-- native-end -->

**Original R1 archive — PASS.** The original 21,049,902-byte archive, its expanded files and its internal checksum relationships were checked independently. The repository verifier passed all 193 payloads. Raw reports contain 71 ordinary unit tests and 93 browser executions per mode. The R1 disposable evaluation ran 1,274 unit tests and 357 browser executions on its own composition. Its records belong to that historical build.

| R1 object | SHA-256 |
|---|---|
| Original tarball | `315a52184a930cb27f2319f76e27abf71c539e9e9d4117c4f9b44368a3b48d67` |
| Evidence manifest | `efc27af055c142703ba0572d6e8c263fe96e393b155e72a259d8d32769fb6969` |
| Checksum inventory | `76e8f96d74cda15ad61f2df27737495db44d27acbb84aca474d0688e46c1955b` |

## Scientific and academic scope

<!-- science-start -->
Independent numerical report readback is in progress.
<!-- science-end -->

The item audit reconciled 42 sections, 90 problems, 31 activities, 188 original SVGs and 208 manuscript figure references across M02–M08. Every item ID was checked against its question, hint, answer or activity markers, source blob, objectives, scientific applicability and evidence owner. M01 separately contains six sections, four objectives, four worked examples, four practice problems, eight assessment questions and four activities. The evidence archive contains the per-item results in `forensics/academic-items.json`. Study-only, formative-only and blocked classifications remain in the [coverage matrix](P4A-COVERAGE-MATRIX.json).

The manifest readback checked all eight topic trees, prerequisites, versions, exact owner dependencies and scientific reference pins. The M07 Watt contract resolves to the original M03 model and domain blobs at `1febdfe20c8246d0a249a614ef75d9e773cfe5f0`. M08 declares only its two static dyad models. The full readback is in `forensics/owner-contracts.json`.

The archived M05 and M08 producers also supplied genuine schema-1 formats that the final validators retained without credit. The M06 archived assistance note matched its still-current schema and content tuple and carried zero assessment credit. No original student backup was available. The untouched producer outputs, dates, source identities, before/after results and explicit limits are in `historical-owner-replays/` and `historical-specimen/`. Other unsupported inputs require preservation of the original backup and a separate compatibility decision.

**Academic acceptance — BLOCKED for M01–M08.** Independent calculations establish specific answers and behaviors within the tested domains. A named independent faculty reviewer must still check each item against its original academic source, interpretation of the diagram, units, explanation, hints, level of disclosure and workload. The review requires the recorded exact content and asset identities. Official syllabus decisions and publication rights remain open.

## Application, accessibility and performance

<!-- gui-start -->
On the exact preview, 30 committed edits measured 17.1 ms p95. Desktop playback measured 20 visible poses/s and approximately 60 animation callbacks/s. The M01 40 ms display-tick limit conflicts with the 30 fps master target. Five fresh cold loads per route produced median LCP values of 976 ms for production home, 944 ms for preview home and 1,372 ms for the preview experiment. All three median CLS values were below 0.1. The 15-minute stress result is pending.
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

## Hosting, promotion and rollback

**Current public host — FAIL for production headers.** HTTPS served all 13 probed public files with the archived v2.1 bytes. The preview identifies commit `740e8eedfac968d2dd35eed78ba62cbda9f93566` and build `eacaaa7c1c78b27a91760742fce4ac7a2472f063600188bd0bcc29837a16d9f5`. The responses lacked CSP, nosniff, Referrer-Policy and Permissions-Policy. The plain deep URL returned 404. The canonical repository-subpath hash URL is the supported navigation form. The public Pages configuration endpoint returned 404 to the unauthenticated probe. [Existing v2.1 preview](https://cadsanthanam.github.io/Theory-of-machines/)

The lowest-cost documented alternative assessed was a static Cloudflare Pages Free project with a versioned `_headers` file. The small distribution fits its file and size limits. Owner account selection, routing, post-upload bytes and real HTTPS response headers require verification. No cloud project or hosting account was created. [Static response headers](https://developers.cloudflare.com/pages/configuration/headers/) · [Free-plan limits](https://developers.cloudflare.com/pages/platform/limits/)

The proposed `_redirects` file redirects plain lesson links to canonical hash routes and maps repository-subpath asset requests to the same static bytes. Keep the rules with the approved hosting configuration and verify each public response after deployment. [Static redirects, splats and fragments](https://developers.cloudflare.com/pages/configuration/redirects/)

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

<!-- archive-start -->
The raw qualification evidence is retained outside the checkout and Docker containers. Archive sealing follows completion of the measurements.
<!-- archive-end -->
