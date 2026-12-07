# M02 isolated draft test suites — P2-R

The model and runtime remain draft under P0 Q3a. The earlier 146-check replay is historical. P2 isolated replay scripts verify pinned source blob hashes and report exact-source assertions; not TypeScript, Vitest, browser, Web Crypto or storage qualification.

From an exact clean checkout at this candidate, run:

```sh
node topics/M02-mobility-mechanisms/tests/p2-isolated-science.mjs
node topics/M02-mobility-mechanisms/tests/p2-isolated-capture.mjs
```

See draft/p2-science-executed.json and draft/p2-capture-executed.json for actual isolated results and shims. Unit suites include existing model/learning/evidence and P2 scientific/evidence tests. Baseline Playwright discovery must only test draft exclusion in tests/e2e. tests/candidate requires a separately authorized candidate-only build/discovery; do not change baseline registry/config or claim a browser pass. Pinned local npm ci, lint, typecheck, Vitest and Playwright remain unexecuted in this checkpoint. Exact blocked scope and coordinator requests are in draft/implementation-review.md.
