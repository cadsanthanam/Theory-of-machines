# M04 tests
Draft, preview-only topic. These are development checks. They are not qualification evidence, and no gate is passed by them. Never claim an unexecuted PASS.

Unit tests (Vitest, run by `npm run test`):
- `slider-crank.test.ts`: the model (`model.ts`) against `reference-frame.json`, closure on a seeded sweep, tangent and invalid-input rows.
- `station.test.ts`: the engine station (numbers from the model, the both-ends test, the optional guess, the sentences, the equal-step ticks).
- `engine-view.test.ts`: the station's view (the fixed camera, the engine on the stage, the labels, the ghost poses and step ticks).
- `content.test.ts` (22 December 2026): the written sections. Every marked answer of the eight problems equals `content-reference.json` to 1e-9; printed step values, common slips, tolerance limits, the Concepts example, the learning map, scope limits (no inversion or machine names, no 50 mm crank, no 140 mm rod, no speed or force), no internal identifiers in learner text, and sentences of at most 30 words.

Reference data:
- `reference-frame.json` is written by `make-reference-frame.py` (Python with mpmath, 60 digits). The script is not run by `npm run test`; it needs Python with mpmath on the machine.
- `content-reference.json` is written by `content-reference.mjs`, a dependency-free Node script that does not import the model (sine rule for the position, scan and golden-section search for the dead centres, bisection for the reverse problems). `node topics/M04-single-slider-crank-inversions/tests/content-reference.mjs --check` recomputes it and compares it with the file; `--write` regenerates the file. `content.test.ts` runs the check on every test run.

Browser tests (Playwright, `e2e/`, preview build only): `slidercrank.spec.ts` (Experiment), `plant.spec.ts` and `plant-drag.spec.ts` (station). There is no browser test of the five written sections yet. A browser test that was not run on a machine is BLOCKED, not passed.
