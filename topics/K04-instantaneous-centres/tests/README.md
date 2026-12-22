# K04 tests

No gate is claimed here and no PASS is recorded here: results belong in the evidence of a run.

## Where the expected values come from

Independent values, which do not come from the topic code:

- `reference.json`, written by `topics/K04-instantaneous-centres/reference/make_reference_json.py` from `chapters/CH02-kinematics/reference/ch02_reference.py`. Do not edit it by hand.
- Closed forms written in the test files from the equations of the topic SSOT.
- The values printed in the topic SSOT (3.3, 3.4 and 5.1).

Consistency checks compare one part of the code with another, so they cannot find an error both share. Some property tests compare the centres with the K01 and K02 models (cross-topic consistency, not independent values).

## Tolerances

- Against `reference.json` and the hand closed forms: KM3 of topic SSOT 2.1, 1e-9 relative to the natural scale, with an absolute floor of 1e-12.
- Against an SSOT print: within half a unit of the last printed digit. A printed 0 is an exact zero and gets the KM3 tolerance.
- Marking uses each field's own tolerance from the topic SSOT (2 percent for a calculated answer, 5 percent for a measured one), or half a unit of the printed digit if that is larger.
- Word limits on worked steps and on item prompts and slips are the limits each topic was built to. No SSOT clause sets them; the titles give the number.

## Files

- `model.test.ts`: model results against `reference.json`, hand closed forms and the SSOT 5.1 prints; properties (closure, reversal, scaling) at 3600 angles where the title says so.
- `content.test.ts`: solved problems and assessment items against `reference.json`, hand closed forms and the SSOT 3.3 and 3.4 prints; the SSOT printed answers must be marked right and wrong answers wrong.
- `bench.test.ts`: the station sentences against reference values, and station limits (25 words a sentence, KF3 and Q13). The checks that every frame is finite and fits the plate are consistency checks.
- `view.test.ts`: consistency checks only: the view (arrows, scales, layout) against the topic model and its own rules. These do not use independent values.
- `build.test.ts`: consistency checks only: the construction steps against the topic model. These do not use independent values.
- Browser tests (Playwright, `e2e/`): `experiment.spec.ts`.

## Open for the owner

- K04-F8 to K04-F12: no K04 toggle clamp implementation; the tests check the M07 toggle model against the values printed in topic SSOT 5.1 (`model.test.ts`).
- reference.json carries the extra ids K04-F4b, K04-F18 and K04-F19, which topic SSOT 5.1 does not define; the tests label them as extra cases.

These tests pin what the code does now and say so in their titles. They do not settle the disagreement.
