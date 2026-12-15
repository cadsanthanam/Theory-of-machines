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

## Open proposals (no gate lifted)

- 15 December 2026: Chapter 1 experiential redesign, [master plan](../chapters/CH01-mechanisms-machines/MASTER_PLAN.md) draft 1.3 and [draft chapter SSOT](../chapters/CH01-mechanisms-machines/SSOT.md) revision 0.4. Proposes two experiential tabs (Experiment, Plant visit) and a chapter summary page for M01–M08. The owner approved the chapter decisions in principle on 15 December 2026 (chapter SSOT section 9A). Master revision 0.10 (pull request after PR 1; clause list in master section 10) adopts the amendments when the owner merges it. It approves structure only: no code, asset, pilot, topic start or release, and every gate below stays in force. The pull request sequence is in plan section 11A. Until the merge, master v0.9 prevails.

## Next permissible work

Owner browser review and freeze; reconcile M01 topic SSOT with master v0.9 and approved science/rights, complete applicable shared requirements and execute Q4. No M02 implementation before the preceding gate. Local-first operational setup does not imply completed platform or academic qualification.

Local-first infrastructure changes (scripts, documentation, manual CI trigger) require actual local execution before being called qualified. No new public build is required for operational-only changes.
