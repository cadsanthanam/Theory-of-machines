# Mechanisms owner evaluation — integration checkpoint

14 December 2026. Owner requested an integrated M01–M08 browser evaluation, not production promotion. Source merge complete; hosted eight-topic evaluation NOT DEPLOYED.

## Source identity
- Merge commit: 9561536e9a135406af297baf53b8a44b3dc362ee
- Exact tested tree: b11fc1d0fa3fbf3245d06afdc8092786218883a1
- Parents: ade607d6482a6f7f2e773755486ff39beebc90ef (eight-topic integration), 338ff07d2cd1bccf5183af910942e59822502437 (M01 evaluation).
- Rehearsal local commit ff9a175cbd93fbf898d9b66fb0c0afc7fea9261f has the same tree; its build IDs are not the remote merge commit's build IDs.
- M02–M08 runtime and candidate admission policy unchanged. Retained integration shared notebook and named-model contracts; merged M01 3D, playback, exact dependency lock and notice admission. Ordinary build graph verification uses the M01 verifier; formal candidate verifier retained. No formal candidate proposal retargeted.

## Executed in Vercel sandbox
Node 24.23.0 via npm exec, npm 11.21.3. Initial Node 24.24.0 engine check failed as expected; pinned version then used. npm ci --ignore-scripts --no-audit --no-fund completed. npm run check passed. Ordinary Vitest 16 files / 77 tests passed. Separate technical-only Vitest include topics/M0[1-8]-*/tests/**/*.test.{ts,tsx,mjs}: 40 files / 1280 tests passed, including overlapping M01 tests. Not formal candidate qualification. Production ordinary build 7 files passed; M01 preview 17 files passed, home gzip 124163, core 200314, extra 3D 256139. These builds do not contain all eight topics. No new browser execution, audit scan, physical device or independent academic evidence. Sandbox stopped; raw reports were not exported before expiry. No GitHub Actions run triggered.

## Blocking gates
The checked-in local-candidate scope remains empty and local-only. D2 rights clearance and D6 source-bound admission remain open under docs/P4A-D1-D6-RIGHTS-REGISTER.json; candidate mode also requires the formal admission verifier. Do not fabricate rights decisions or repurpose a local-only build for hosted use. The owner request is evaluation intent, not independent rights sign-off. A scoped protected-host evaluation policy and exact runtime rights disposition must be established before eight-topic deployment. M04 routine latency, full browser qualification, manual/device review and formal production gates remain open. Experiential tour is deferred, not part of this merge.

Existing M01 Vercel deployment and main, release-candidate, development, prior integration and repair branches unchanged. No new deployment or URL.
