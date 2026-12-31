# Branch inventory and reconciliation plan

Measured 16 December 2026 against `development` (after PR 10). "Ahead" and "behind" are commit counts versus `development`. Nothing here deletes, force-pushes or merges a side branch. Content in these branches is draft and unreviewed by faculty; reuse means porting under the Chapter 1 SSOT, not merging.

## Rules

1. `development` is the only integration branch. Side branches are read-only sources.
2. Nothing is merged wholesale. Port the smallest useful unit (a model, a fixture file, an SVG, a test) in its own PR, with provenance (branch and commit) in the PR body.
3. Every ported unit keeps its own status: draft, rights open, faculty approval open. Porting never upgrades a status.
4. Branch deletion is a destructive step and needs the owner's say-so; this plan only proposes it.

## Groups

| Group | Branches | Ahead / behind | What it supplies | Plan |
| --- | --- | --- | --- | --- |
| Integration, owner evaluation | `integration/mechanisms-owner-evaluation` | 83 / 26 | 608 files: draft runtime for M02 to M08 plus M01 3D evaluation (98 files in M02, 81 in M08, 56 in M07, 55 in M04). Uses the six-section structure, not the seven-tab Chapter 1 structure. | Source for M02 to M06 ports (work package 7). Port per topic, adapt to the chapter tab structure. |
| Integration, final qualification | `integration/mechanisms-final-qualification` | 47 / 28 | 563 files, same topics. Production recorded BLOCKED (D1 to D6 and M01 F05). | Reference only; owner-evaluation is the newer superset for most topics. |
| Integration, earlier | `integration/mechanisms-p3a`, `p3b`, `p4a-r1`, `p4a-r2` | 15 to 37 / 28 | Earlier steps of the same line. | Superseded; keep until the owner agrees to delete. |
| M01 native 3D repair | `repair/m01-f05` | 33 / 26 | Native WebGL M01: `Joint3D.tsx`, `JointVisualization.tsx`, `jointGeometry.ts`, `poseMatrix.ts`, `playback-clock.ts`, visualization e2e, qualification reports, 8 `m01-f05-*` workflows. | See "M01 coexistence" below. Do not take the workflows. |
| M05 authoring | `authoring/m05` (13), `harden/m05` (8), `content/m05` (3), `implementation/m05` (24) | all 28 behind | `authoring/m05`: M05 SSOT (hardened draft), 25 SVG figures, `draft/fixtures.json`, `reference-verification.json`, content and review ledger. `implementation/m05`: 265 files (runtime draft, shares files with M02, M06 to M08). | Source for the shaper pilot (work package 5): port the model constants and fixtures from `authoring/m05` first. Take `implementation/m05` only for the M05 folder. |
| Other topic authoring | `authoring/m02..m08`, `harden/m02..m08`, `content/m02..m08`, `implementation/m02..m08` | 1 to 25 / 28 | Per-topic SSOT drafts, review ledgers, runtime drafts. | Same pattern as M05, in topic order M02, M03, M04, M06 (plan rows 8 and 9). |
| Kinematics reference line | `content/k01..k07`, `review/kinematics-*`, `repair/kinematics-*` | 7 to 59 / 28 | Kinematics reference probes and review records (`docs/k2-f1-r3c`, 121 files in the newest). | Read when a topic needs an independent numeric reference; do not port documents wholesale. |
| Review branches | `review/mechanisms-*`, `review/parallel-runtime-*` | 1 to 7 / 28 | Review records. | Read-only history. |
| Old platform line | `design-system-v2-review`, `first-topic-*`, `learner-*`, `w1-*`, `w2-*`, `ui-v2-*`, `ui-v21-refinement`, `course-scaffold-3d-v06`, `visual-baseline-v1`, `template-refinement-v04`, `design-template-v03`, `build-plan-v07-review`, `m01-publication-preflight`, `release-candidate` | 0 to 161 / 33 to 83 | Early design and scaffold history that `development` already contains in later form (those with 0 ahead are fully contained). | Candidates for deletion after owner approval. Not reused. |
| Chapter 1 work | `claude/ch1-*`, `claude/project-thread-*` | 0 ahead (merged) | Merged PRs 1 to 10. | Candidates for deletion after owner approval. |

## M01 coexistence (2D Experiment and native 3D)

- Chapter rule (SSOT, 3D per tab): 2D stays the first view; 3D is optional, lazy, and lives in the Plant visit shell (`src/shared/plant`), which is the only module importing three and React Three Fiber.
- `repair/m01-f05` has its own M01 3D code (`Joint3D.tsx` and helpers). Do not merge it: it predates the Experiment rebuild (PR 7) and would reintroduce the guided flow that PR removed.
- Reuse path: port `jointGeometry.ts` and `poseMatrix.ts` only if the owner approves a 3D "Try a joint" view; check them against `session.ts` poses first (model-owned poses, no renderer-owned solver). That is a later, separate proposal, not scheduled.

## Open

- `learner-interface-polish` holds a tree of six files only (checked 22 December 2026). Never merge it: a merge would remove files that this repository needs.
- Owner: approve deleting the "Old platform line" and merged `claude/*` branches (95 remote branches in total at the audit), or keep them.
- Whether `implementation/*` runtime drafts are worth porting at all, or each topic is rebuilt from its SSOT and fixtures; decide per topic when it starts.
- Rights and faculty approval for every ported figure and problem stay OPEN (see chapter SSOT).
