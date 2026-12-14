# Project status and resumption checkpoint

Operational record, not a normative SSOT. Update on substantive gates; verify current Git refs and evidence before relying on this snapshot.

## Verified baseline (3 December 2026)

| Item | Identity / state |
|---|---|
| Master SSOT | v0.9; approval commit 9d1650b89e953338ab0683c961940ea8b42be85e; scoped UI-06A–G; final freeze open |
| Tested application source | 740e8eedfac968d2dd35eed78ba62cbda9f93566 |
| Qualification | [47141528857](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47141528857), preview + production matrices passed; 38 unit and 72 browser tests across both |
| Public preview | [v2.1](https://cadsanthanam.github.io/Theory-of-machines/); [deployment 47143778784](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47143778784); 13 public file hashes verified via HTTPS |
| Deployment evidence | [ui-v21-preview-result.json](../deployment/ui-v21-preview-result.json); evidence commit 436152c1202c7bcb0ed6dad43196dd86f3c16d84 |
| Rollback | v2.0 exact archive, recorded in deployment evidence; Actions archive retention is finite; owner should keep verified archives locally |
| Catalogue | 52 entries; 312 section routes; not an approved syllabus |
| Native M01 | [draft review SSOT](../topics/M01-links-joints/SSOT.md); six sections and SVG model review slice; not release-enabled |
| M03 | [v0.6 draft](../topics/M03-four-bar/SSOT.md); legacy preview preserved; native migration not completed |
| Other topics | 50 planned catalogue entries; no authored topic SSOTs on this baseline |

## Open requirements (not waived by the preview)

- UI-06H owner visual review and freeze; shared session/run contracts S2/S3 and E1/E2 production storage/evidence; first topic U7 genuine 3D reconciliation or explicit approved policy; full M01 academic/science/source and rights disposition.
- Q2 real-device performance and manual accessibility/zoom, remaining workspace patterns as needed; approved syllabus and reviewer/reference-device decisions; production host/header/security qualification.
- Production currently excludes all draft lesson entries. The build verifier and tests explicitly protect the current M01-only draft review and all-planned production baseline. Before releasing a topic, update these baseline-specific assertions and registry allowlists under an approved scope, maintaining isolation and cumulative coverage.
- The lock is established for the current baseline; future dependency changes require reviewed resolution, locked install and regression. Historical audit and source documents do not confer current approval.
- Private source originals are not in Git; request cleared source material from the owner when needed. Do not reconstruct missing content or claim review of unavailable sources.

## Next permissible work

Owner reports successful Windows local setup and browser launch on 3 December 2026. This verifies the interactive local setup only, not full dual-mode qualification or an explicit visual freeze. Reconcile M01 topic SSOT with master v0.9 and approved science/rights, complete applicable shared requirements and execute Q4. No M02 implementation before the preceding gate. Local-first operational setup does not imply completed platform or academic qualification.

Local-first setup and browser operation are owner-confirmed; full Linux/WSL dual-mode qualification remains unexecuted. No new public build is required for operational-only changes.

## M01 foundation slice — development candidate

Introduces the S2 model-neutral canonical JSON / SHA-256 identity and immutable run types, M01 swept-run capture adapter using the existing pose solver, versioned provenance for new pose-dependent notebook records, and topic-local scientific regression tests (including the relocated 600-pose oracle), an actual IndexedDB browser-record assertion and a strengthened minimum unit test gate (24 per build mode). Existing records are preserved. The on-screen live session still uses the previous preview state; this is not full S3 session admission, E1 import/migration or E2 qualification. No change to master, physical equations, lesson content, visual freeze or M01 approval status. Local candidate tests and full qualification are pending; no Actions run authorized. F01 was committed at 74cdf6ccd3caae663e5216bbe3078527f6c4f322; no new executed qualification evidence supplied.

## F02 — live run/cursor session (cumulative development candidate)

F02 integrates the M01 admitted run with the actual experiment, metrics, inspector, pose-dependent assessment and notebook capture. New shared latest-request admission rejects obsolete/mismatched results, preserves input identity and accepts an abort signal; no worker is introduced for this analytic model. The topic-local session owns committed settings, cursor, 30-case history, invalid draft flags and playback. The camera remains mounted while no current geometry is shown. The original physical model and lesson content are unchanged. Static review also corrected the F01 exported swept-model type (otherwise callers could not access query without narrowing). Seven additional unit tests and one cross-browser session regression (three projects per mode) were authored; mandatory thresholds 31 unit and 39 browser per mode, with explicit session-suite count. Existing local setup confirmation is not a pass of F01/F02. No GitHub compute or publication authorized. Next: execute cumulative local F01/F02 checks, repair any defects, then F03 notebook/import/export and evidence integrity, preserving M01 science/rights/visual/3D and formal release gates. Do not start M02.

## F03 — notebook and evidence (development candidate)

Adds bounded versioned notebook codec, atomic merge/delete/clear, partitioned backups, registry-gated import validation, M01-owned re-solve and regrading, three actual paused comparison captures, detail/print/CSV outputs and legacy read-only/ungraded handling. Existing DB identity, prior records, master, equations and lockfile retained. F01/F02 execution evidence still not supplied. F03 adds nine unit tests and one three-browser notebook backup/restore regression; mandatory minimums 40 unit and 42 browser per mode. Local execution pending. No Actions or publication. Next: local cumulative qualification and repair; F04 first-topic source/science/rights/3D policy reconciliation and remaining common requirements (persistent display preferences, reference devices, production host and syllabus decisions). No M02 implementation before M01 gate.

## F04 — M01 reconciliation (development candidate)

Reconciled the initial M01 source range and four embedded illustrations privately; no rights-cleared textbook originals are available. Draft M01 revision 0.4 specifies analytic spatial convention, independent fixtures, learning map and Q4 gates; content 0.2.0/data schema 3, supported prior content retained ungraded. Adds stable task/problem IDs, explicit non-home comparison captures and admitted-pose grading, with original explanatory text and unchanged model API/lockfile. Recommend permanent 2d-only for M01 but owner approval is BLOCKED; current SVG is not WebGL. No new dependency or deployment. Five unit and one three-browser regression authored, minimum 45 unit / 45 browser per mode. Added explicit rotation orthogonality/determinant/rigid-distance properties. F01–F04 local execution and independent faculty/rights/device/visual approvals remain open. Next: owner policy decision and F05 local cumulative qualification/repair; no M02 before M01 gate.

## Parallel academic authoring bootstrap — 4 December 2026

50 new nonempty topic-specific draft SSOT starters and 51 standalone prompts (M03 reconciliation included) prepared. M01 and M03 existing SSOTs preserved. No new manifest, runtime, registry, dependency, qualification or publication. Master Q3/Q4 sequential production integration remains binding. T0/T1 completion, independent calculations and approval needed for every new draft; candidate dependency edges not approved. See [protocol](PARALLEL_AUTHORING.md) and [prompt index](TOPIC_PROMPTS.md). Coordinator reviews topic-local drafts before merge. M01 F05 pending. Earlier catalogue counts describe historical baseline.

## Deferred final experiential-learning phase — 9 December 2026

Owner requested planning only, after the complete base platform and course content population, all previous phases and formal qualification/release. [Industrial experiential learning / gamification SSOT proposal](DEFERRED_EXPERIENTIAL_LEARNING_SSOT_PROPOSAL.md) recorded at `8c39b4bb7a6b8e078cec9600b07c3040e41a134d`; coverage cross-check matches all 52 provisional catalogue IDs exactly once. This is a non-normative deferred draft under master P2/P3; no implementation authority, no new topic/physics/registry/dependency changes, no CI dispatch or publication. G0 is BLOCKED pending full base closure and explicit activation approval. At activation reconcile into the master and owning topic SSOTs before code. All current next actions and parallel academic authoring/sequential Q3/Q4 gates remain unchanged.


## M01 F05 focused repair checkpoint — 12 December 2026

Review branch `repair/m01-f05`, development base `fa89fa570d968f12d713bcf4c66b27b8cdd4b9e3`, source checkpoint `4d32a8476bf1f2bd6cb758de87fa2730272bbb7a` (tree `d48cac753f609db2aa58afeaa761b48b8860c557`). Selective M01 notebook/accessibility/CSP and ordinary qualification repairs transferred without later-topic integration. Fresh exact-blob Node 22 report-gate tests 13/13 and six local fixture HTTP responses passed; full pinned native qualification NOT RUN. M01-PLAY-01 proposed, existing playback 20 poses/s FAIL against Q2; no timing change authorized. F05 and Q4 BLOCKED, D1–D6 open, physical/manual/learner evidence outstanding. See [repair and closure record](M01-F05-REPAIR-AND-CLOSURE-RECORD.md). The original sealed integration archive is not accessible here and was not modified. No candidate admission, protected branch change, CI dispatch or deployment. Next: actual playback approval and pinned dual-mode M01 development qualification, then real-device and owner/faculty review.


## M01 owner decisions and playback implementation — 12 December 2026

Owner approved M01-PLAY-01 elapsed-time pacing at b/3.2 per second and requires genuine interactive 3D (target 2d-primary per U7/U9). Topic SSOT rev 0.5-development; owner authorization only. Repaired source `2ddfcc4f25761f11d5198074d811754a404ee3a8` tree `8991dea5aa4cb63a3051cc5af552ed1b0b46d163`. Isolated exact-blob Node/TypeScript probe: 3/3 groups, 7793 assertions, 2409 simulated frame advances, 11 drives, 0 final failures; initial signed-zero test mismatch retained and corrected against existing canonical JSON contract. Fresh pinned native/browser/device evidence NOT RUN; old 20 poses/s FAIL is pre-repair only. 3D pinned dependency lock BLOCKED (no registry/toolchain); no genuine renderer yet, manifest remains 2d-only draft until implementation. F05/Q4, independent faculty, live design freeze and all publication gates remain blocked. See updated [closure record](M01-F05-REPAIR-AND-CLOSURE-RECORD.md). No later-topic changes, protected ref changes, CI dispatch or deployment.

## M01 PoC dependency-resolution bootstrap — 13 December 2026

Owner-authorized isolated dependency candidate resolution from exact parent `f926f0e9c211d964c654242c8b614e82838edfe4` (tree `a62986c1169b6a57795fe8166ba7a60be11fbc80`). The new `.github/workflows/m01-f05-resolve.yml` uses a one-time branch/path/parent-restricted push trigger because the new workflow is not on the default branch and the available connector cannot dispatch it. Read-only repository permission; no publication, no secrets, no workflow writeback. Candidate versions and lock must originate from actual npm metadata and pinned execution; artifact review and separate lock commit required. This checkpoint does not change any application code, package manifests, test inventories, scientific contract, manifest policy, independent approvals or release state. WP02 remains BLOCKED until verified results and lock commit; native app and GPU qualification NOT RUN. Do not start renderer or M02 before applicable gates.

Resolver run 49134020168 failed before npm execution: checkout default depth 1 made `HEAD^` unavailable (job 151143507335). Retain failed-run artifact 16684637201 as diagnostics only, not a candidate lock. Surgical correction: fetch depth 3, bind next run to the first resolver commit and the original parent/tree, verify cumulative changed-path allowlist. No rerun of unchanged failed workflow; one corrected dependency-resolution run authorized. Candidate and qualification gates remain blocked pending actual results.

Resolver run 49134080707 completed pinned Node/npm setup, stable registry selection, npm lock generation, strict peer install (292 packages), exact registry/lock identity comparison, toolchain verifier (370 entries, 30 direct), dependency tree and actual Three/R3F/OrbitControls import. Artifact 16684825613 SHA-256 `677bc219af8cdc4e3725818543cdd934749eb94e62eb6e1d69f16a1944983285` independently checked. Candidate Three 0.187.0 / R3F 9.8.2 / types 0.187.0; existing lock identities unchanged. Existing third-party notice gate failed: R3F package license text unavailable; security audit skipped. Upstream npm gitHead could not be resolved, and release tag v9.8.2 source manifest is 9.8.1; no exact source license fallback authorized. One targeted dependency/license diagnostic resolution uses actual registry versions at or below the candidate, verifies tarball SHA-512, selects only a package with bundled notice text, keeps original strict verifier and records audit before notice check. No lock or code imported unless all checks pass and the artifact is reviewed. The old candidate remains unadmitted. No renderer work, academic approval, or release.

## Web-session PoC execution — 13 December 2026

The requested baseline was verified and hosted resolution performed via scoped non-forced commits. Runs 49134020168 (shallow checkout defect corrected), 49134080707 (actual candidate install, license failure), 49134347859 (12 exact tarball checks, actual zero-vulnerability npm audit, deliberate admission failure) retained. Two latter artifacts downloaded, digests verified and examined. Exact candidate lock is diagnostic only; do not import. The earlier inability to reach npm locally is now overcome by GitHub-hosted execution, but R3F missing license text and unresolved package provenance remain the actual admission blocker. Supplementary exact-model probe: 600 poses, 11 drives, 33,673 assertions PASS under non-pinned tools. No application source, dependencies, renderer, manifest, test inventory or release refs changed. No native cumulative qualification or physical tests. See [execution report](M01-POC-FINAL-QUALIFICATION-REPORT.md), [machine evidence](M01-POC-FINAL-QUALIFICATION.json) and [blocked baseline guide](M01-POC-DEMONSTRATION-GUIDE.md). Levels 1–3 incomplete/blocked. No M02 or publication.


## 14 December 2026 — M01-EVAL-01

Owner authorized evaluation only. Exact source `7a4eb2a58c240d957318e0b25a7cb76abe79054e` / tree `cd89e5540298a994a5ca617a08ef021eab607fff` passed cumulative run 49262802324: 51 unit and 60 browser executions in each mode. Real 3D draft implementation and guided learning/notebook tests passed on applicable cloud browsers. Actual demo artifact 16738559251 verified; separate Vercel/Cloudflare prebuilt upload packages prepared. No hosted deployment: Vercel connected but no executable deployment action available. Existing GitHub Pages and protected refs unchanged. See [current qualification](M01-POC-FINAL-QUALIFICATION-REPORT.md) and [evaluation record](../deployment/m01-eval-01.json). Reference devices, manual accessibility, independent faculty/rights, owner review and production gates remain open. No M02.
