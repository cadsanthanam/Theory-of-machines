# P4A-R2 web-session follow-up — technical repair and execution disposition

Baseline: 5112bf363b217d3464b5b3171579eba5f7a51cc5. Repaired source checkpoint: 6200f08a5ad95f6e2cebdedc81013a4c1769ea01, tree 454f313b15ed130ab0734cd5750358a8a7103d11. This document and the refreshed pending proposal are subsequent documentation changes. No final release is authorized or certified.

## Repairs

- Qualification completion now uses an explicit mode-specific disposition ledger: every applicable step must occur exactly once, with expected exit code, status, timestamp and detail. Missing, extra, duplicated, failed, incomplete, falsely successful and unauthorized admission records fail. Formal mode requires the original R1 evidence archive. Technical mode must record the formal admission gate as BLOCKED.
- Formal admission validates real calendar dates, and requires distinct independent faculty reviewers for both D4 and D5 (normalized case/whitespace). It remains an integrity/completeness gate, not independent proof of a person's signature.
- Compatible historical M04/M05/M06 evidence is rechecked against retained learning validators before ungraded retention. A contradictory saved score is rejected; M04 also checks its saved explanatory note. Incompatible historical schemas are still not silently migrated. Authentic older backup compatibility remains open.
- Exact topic source proposal repinned to repaired source, preserving all inherited title inventories. Operational scope remains empty and all eight manifests remain draft.

## Fresh actual source execution

| Probe | Checks | Failures | Method |
|---|---:|---:|---|
| M02 | 3360 | 0 | Exact pinned isolated science harness |
| M07 | 161526 | 0 | Exact isolated science, learning, owner and comparison harness; old-owner state failure reproduced |
| Admission | 19 | 0 | Exact test bodies in V8 equivalent assert/test callbacks |
| Completion ledger | 26 | 0 | Exact test bodies in V8 equivalent assert/test callbacks |
| M05 after latest source repair | 275282 | 0 | Isolated reference/learning/session harness; 24 extra historical checks |
| M08 | 49 | 0 | Historical isolated probe adjusted for current evidence types, plus 3 extra historical checks |

See [machine-readable evidence](P4A-R2-WEB-REGRESSION.json) for exact methods and identities. These checks do not constitute a native TypeScript, Vitest, browser, physical-device or production-host qualification. M04 and M06 latest historical regrading changes have authored but not executed native regressions.

## Release disposition

- Source repairs committed; technical closure NOT CERTIFIED.
- Pinned Node 24.23.0/npm 11.21.3/TypeScript 5.9.3 plus locked dependencies and all three browsers are needed for cumulative native execution. Web session's shell DNS cannot resolve github.com. The GitHub connector permits source manipulation but does not provide a native execution environment or workflow dispatch.
- Original 193-file R1 archive remains absent; reported hashes are not independently verified archive bytes.
- D1–D6, M01 F05/Q4, archived historical compatibility, manual/physical learner and accessibility qualification, host security and release authorization remain unresolved.
- No fabricated approvals, synthetic operational rights, manifest changes, protected branch updates, CI dispatch or deployment.

A native qualification run does not require any Codex tokens: the existing pinned shell/container can run the committed deterministic script without an AI agent. For a strictly remote alternative, a separate non-deploying cloud runner must be authorized and configured; this is not implemented or dispatched here. Do not mark release ready on the isolated evidence alone.
