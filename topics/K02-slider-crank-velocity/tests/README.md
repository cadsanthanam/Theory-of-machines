# K02 tests

These tests check the topic against expected values that do not come from the topic code. No gate is claimed here and no PASS is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`, written by `topics/K02-slider-crank-velocity/reference/make_reference_json.py` from `chapters/CH02-kinematics/reference/ch02_reference.py`. Do not edit it by hand.
- Closed forms written in the test files from the equations of the topic SSOT.
- The values printed in the topic SSOT (3.3, 3.4 and 5.1), checked to their last printed digit.

Numbers are compared with the KM3 tolerance of topic SSOT 2.1: 1e-9 relative to the natural scale, with an absolute floor of 1e-12. Answers are marked with the SSOT printed answers, and wrong answers must be marked wrong.

## Files

- Unit tests (Vitest, `npm run test`): `bench.test.ts`, `build.test.ts`, `content.test.ts`, `model.test.ts`, `view.test.ts`.
- Browser tests (Playwright, `e2e/`): `build.spec.ts`, `experiment.spec.ts`.

## Open for the owner

- K02-F21 and K02-F22: the model returns invalid-input where topic SSOT 5.1 expects infeasible and singular (`model.test.ts`).

These tests pin what the code does now and say so in their titles. They do not settle the disagreement.
