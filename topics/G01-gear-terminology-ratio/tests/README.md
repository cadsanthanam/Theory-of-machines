# G01 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 18 G01 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections and the design tasks, written by `reference/make_content_reference.py` from the chapter reference script and an exact-fraction search.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G01-gear-terminology-ratio/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes that have no fixture (`z1-not-finite`, `z2-not-finite`, `mesh-unknown`, `speed-not-finite`, `addendum-out-of-range` and the codes added here); properties of a pair.
- `run.test.ts`: the run contract: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed figures against the fixtures; typed values and their messages; the drawing; the sentences; the design tasks. The checks of layout and wording are consistency checks and use no independent value.
- `rig.test.tsx`: on stages 270, 296 and 860 px wide, every label is inside the drawing and none covers another or the P mark (estimated letter widths; the browser tests measure the real ones at 320 px).
- `content.test.ts`: values of wrong methods worked out in the test are refused; every marked answer against `content-reference.json`; the printed arithmetic worked out again from the printed figures; one reply for every slip; no reply contains the answer; language rules.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.
- The shared parts are tested in `tests/scaffold/gears-tooth-outline.test.ts`, `gears-mesh-bench.test.tsx` and `gears-lesson.test.tsx`.

## Tolerances

Fixtures: 1e-9 relative, with a floor of 1e-12 times the natural scale (the module for lengths, the driver speed for speeds, 1 for pure numbers). Whole numbers and true or false values must be equal.
