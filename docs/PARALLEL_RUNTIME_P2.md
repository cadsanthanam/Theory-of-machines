# P2 — Seven-topic native runtime forensic audit (5 December 2026)

**Disposition: initial isolated candidates exist; not integration-ready or production-qualified.** Baseline P0 `bc9ed3844bf221d7d9ebb4c5010c7d2f9e088f0c`; master v0.9.1 blob `92fafb302df890c631cbe05f70ec4aeeccde919b`. Academic B06 `526e38f394035c724acbb8c70f8836ffe3b7ad82`; runtime ancestor `553a49a2f4c7564d15c1b1cfc318a47d62aead02`. Q3a candidate preparation only; all D1–D6, M01 F05, formal Q3/Q4 and T1–T4 remain open. This is a non-normative review package, not a new SSOT.

## WP01 exact source inventory
Compared full recursive trees to P0 and Git compare ancestry for all seven refs: exact requested heads, same merge base, zero behind, 117 additions, zero modifications/deletions to existing files, zero out-of-topic changes. All 52 existing topic SSOTs, seven manuscripts/fixtures, 188 SVGs, historical evidence, shared/runtime baseline, lock, workflows and registry unchanged. No source rights or secret-history clearance inferred from isolation. [Exact inventory](P2-INVENTORY.json).
| Topic | Head | Commits ahead | Added files | Candidate state |
|---|---|---:|---:|---|
| M02 | `d569728190ad067a479e9b7f33dab3728100d6ee` | 6 | 22 | Static study model + UI, protected evidence partial |
| M03 | `04ca9c224785b404ff0b6d6b64256074b57b060b` | 1 | 6 | Lattice model only, no native manifest/lesson |
| M04 | `59e53b0658320aad4fe74b943e684d90d10f8366` | 1 | 14 | Four-frame model + study GUI, tasks/scoring/evidence incomplete |
| M05 | `cf43d0c54419166d20f9827ef1f69606d251f702` | 9 | 17 | Both loop models + UI/evidence, credit defect and qualification open |
| M06 | `3c78424d175988f17dcec2646707905bd18ee35e` | 1 | 17 | Three models + UI/evidence, candidate browser missing |
| M07 | `edbb9d10eb42bdf9088ac4d7bfe2877aab2150a5` | 1 | 19 | P/T/S native candidate, Watt blocked |
| M08 | `1031bffaffd04c60e44bcc32c06f4620119511dc` | 10 | 22 | Static dyads/workbench; guide blocked |

Source inventory: 99 added TS/TSX/JS/MJS/CJS/CSS files; compare-patch lexical scan contained full added-line counts for 97; exact two large lessons M02/M08 retrieved separately. The [source scan](P2-SOURCE-SCAN.json) retains paths/blob IDs, imports, flags and test declarations; patch completeness is a mechanical line-count check only. Reopened seven model files, M03 domain, M04 numeric, M08 geometry, all six lesson bodies and seven manuscripts, selected Lab/evidence/manifest ranges, actual shared contracts and config and seven committed implementation reviews. Not an exhaustive semantic review of every line, every source diagram, every historical reference JSON row (M05 new evidence alone 1.8 MB), or proof of absent defects. Existing T0 rights/source completeness and owner/faculty decisions remain blocked.

## WP02 fresh independent partial checks
| Topic | Executed isolated check scope | Comparisons | Failures |
|---|---|---:|---:|
| M02 | 200 generated topology inventories; independent union-find and count | 1,600 | 0 |
| M03 | 5 lattice link sets, 1,098 admitted regular poses; law-of-cosines coordinates and coupler points | 5,490 | 0 |
| M04 | 181 ordinary interval arithmetic samples; binary64 Math sin/cos/atan2/sqrt comparison, NOT enclosure proof or physical model | 724 | 0 |
| M05 | 8 configurations, 1,448 regular pose queries; independent angular construction, timing/stroke | 10,160 | 0 |
| M06 | 35 configs, 2,555 queries; analytic and alternate double-angle/product references, valid-domain arithmetic | 37,305 | 0 |
| M07 | 728 selected P/T/S poses; inverse relation, toggle/steering formulas; explicit domain and wrappers | 2,912 | 0 |
| M08 | 204 two/three-pose known-circle/signed-offset and boundary cases | 804 | 0 |
| Total | Individual comparisons, overlapping physical fields; not suite test count | 58,995 | 0 |

Fresh JSON evidence in [P2 evidence](p2-evidence/). Actual fetched exact source blobs identified. Executed in isolated V8 after explicit limited TS erasure; some tests use identity/JSON/status/domain shims, clearly noted per result. M02/M03 initial erasure attempts failed at syntax before scientific execution, repaired harness only. No locked compiler/browser execution, no shared run admission/hashing or storage claim from these probes, no independent complete fixture replay. M04 Math smoke is not independent high-precision enclosure qualification. Retained branch evidence remains historical relative to P2; no additive double-counting. For reproducibility regenerate from identified functions and deterministic case definitions in results; scripts not retained as executable test files in P2, so exact runner reproduction requires reconstruction. P2 does not change implementation. Direct Linux Git clone probe failed DNS; available Node v22.16.0/npm10.9.2/TS5.8.3, required Node24.23.0/npm11.21.3/TS5.9.3. No npm ci, lint, full typecheck, Vite dist, Vitest, Playwright, axe or screenshot executed.

## WP03–04 academic-to-runtime and GUI coverage
All 90 stable problems and 31 activity IDs indexed against exact manuscripts/lesson source in [coverage register](P2-COVERAGE.json). All 80 problem/27 activity IDs in six existing lessons appear as literal IDs, no extra IDs; M03 lacks all 10/4. All 150 direct asset basenames in those six lessons present; M03 missing all 14 native lesson asset references. B06 has 164 unique directly referenced SVGs plus 24 M02 catalogue/retained SVGs = 188; all unchanged. A literal is not proof that a question, hint, answer, task, diagram, scoring or reveal works. Full semantic comparison/field tests required. Current actual topic statuses:
| Topic | Sections | Problems in lesson | Activities in lesson | Native manifest | Model | GUI | Evidence | Tests |
|---|---:|---:|---:|---|---|---|---|---|
| M02 | 6/6 authored | 16/16 | 4/4 | Draft | static | Partial, unexecuted | observations only/partial | Authored/isolated only |
| M03 | 0/6 | 0/10 | 0/4 | Absent | lattice | Absent | Absent | Authored/isolated only |
| M04 | 6/6 authored | 21/21 | 4/4 | Draft | 4 charts | Partial, unexecuted | capture only; no adapter | Authored/isolated only |
| M05 | 6/6 authored | 9/9 | 3/3 | Draft | 2 loops | Partial, unexecuted | authored; credit flaw | Authored/isolated only |
| M06 | 6/6 authored | 10/10 | 4/4 | Draft | 3 inversions | Partial, unexecuted | partial | Authored/isolated only |
| M07 | 6/6 authored | 12/12 | 4/4 | Draft | P/T/S only | Partial, unexecuted | formative partial | Authored/isolated only |
| M08 | 6/6 authored | 12/12 | 8/8 | Draft | static only | Partial, unexecuted | static formative | Authored/isolated only |

Source-level findings: M04 Lab explicitly lacks guided completion and continuous playback, manual Explore capture and study reveal only; implement approved behavior. M02 study checks and exposure local, protected assessment evidence blocked. M05 local assistance state and import grade falsely may establish independent credit, correct now. M06 has authored role blocks and zero-rate inspection concerns; no dedicated candidate browser suite. M07 W blocks activity and corresponding question checks, independent models candidate only. M08 static learner construction exists; conditional guide notice is correct, not missing due to oversight. M03 has no UI. No visual readiness claim: no rendered screenshot, contrast/reflow/keyboard/touch/physical device or student pilot evidence. Verify source-level semantic roles, all figures including hidden metadata, exact answer visibility, no stale view, actual model-owned diagram/plot and user workflows in later qualified build.

## WP05–07 integration and dependency plan
See [shared repair plan](P2-SHARED.md) and [defect register](P2-DEFECTS.json). M03 brand issue is cross-contract source evidence: createFourBarRun marks object in WeakSet, verifyFourBarRun regenerates; shared LatestRunAdmission returns immutableJson clone, not branded object. Do not weaken verification; restore owner-verified identity after admission with latest generation, test actual query and stale race. M05 evidence permits correctQuestion from imported assistance flags, with transient Lab exposure; do not infer independent mastery. Correctness of regrade and exposure independence are separate. Current M01-only registry intentionally blocks M02–M08 preview; M07 declares M03 version but owner manifest absent, validation of all manifests can block build even if draft. M08 version alias and multiple M03 contracts require centrally approved exact version metadata. M03 lattice handoff first, M07 Watt integration only after exact immutable owner and candidate-use decision; separate continuous owner approval + independent qualification before any M08 guidance. No duplicate solvers, fake adapters or rounding. Shared changes proposed, not made here.

## WP08 execution order
1. Seven topic-specific repair prompts in [p2-prompts/](p2-prompts/) execute on exact existing branches, not P2 review branch. M03 lattice model/manifest and owner API first; independently implement M07 P/T/S and M08 static. M04 actual scoring/evidence and M05 credit defect priority. Each branch reports exact changed files and tests; no parallel shared edits.
2. Coordinator independently verify repaired trees and remaining blockers, obtain separate authorization for shared change package and isolated integration branch, resolve M03/M07 dependency and exact versioning. Do not require conditional M08 guide to be falsely complete; restrict any review scope explicitly. Preserve all mandatory M01 floors and prior exact legacy artifact.
3. Network-enabled local locked install and cumulative dual-mode qualification (M01 F05 remains formal production bottleneck); separate candidate browser configuration with actual candidate routes after authorization, real tests and artifact manifests, no CI dispatch. No public preview until separate explicit authorization, lawful content, verified artifact/host/smoke and applicable review safeguards. Formal T1–T4 sequential under Q3/Q4 unchanged.

P2 review branch from exact P0; no merge of any topic branch and no topic/shared/runtime/SSOT changes. Scope of this audit is verified inventory, lexical/source targeted audit, partial isolated scientific experiments and actionable repair prompts, not full exhaustive semantic, source-rights or locked qualification. Remaining exhaustive work assigned to specific P2-R and integration checkpoints. 
