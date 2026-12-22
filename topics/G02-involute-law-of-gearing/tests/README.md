# G02 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 17 G02 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections and of the construction activity, written by `reference/make_content_reference.py` from the chapter reference script. Curve points come from the unwrapped string; every pair is also compared there with a traced contact of two flanks.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G02-involute-law-of-gearing/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes that have no fixture; properties of the curve and of a pair, including contact that is cut at N1 or N2.
- `run.test.ts`: the run contract: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed figures against the fixtures; typed values and their messages; both drawn teeth touch at the model's contact point; the sentences; the construction activity against independent points.
- `content.test.ts`: every marked answer against `content-reference.json`; the printed arithmetic and angles worked out again from the printed figures; one reply for every slip; no reply contains the answer; language rules.
- `rig.test.tsx`: the labels of the drawings on a phone and on a wide stage: inside the stage and not on top of one another.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.

## Tolerances

Fixtures: 1e-9 relative, with a floor of 1e-12 times the natural scale. Drawn teeth: within 0.004 module of the contact point, because an outline is a chain of short straight lines.
