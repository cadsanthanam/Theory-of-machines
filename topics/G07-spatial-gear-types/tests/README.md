# G07 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 20 G07 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections, the shaft layouts, and the values that known slips give, written by `reference/make_content_reference.py`. It finds the helix angle by bisection, the pitch cones from the relative angular velocity of the shafts, and classifies shafts with the chapter reference's closest-approach method.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G07-spatial-gear-types/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes that have no fixture; properties of each pair.
- `run.test.ts`: the three run adapters: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed figures against the fixtures; typed values, messages and offered corrections; the sentences; the shaft layouts; the geometry of the drawings. The checks of layout and wording are consistency checks and use no independent value.
- `content.test.ts`: every marked answer against `content-reference.json`; the printed arithmetic worked out again from the printed figures; one reply for every slip; no reply contains the answer; language rules.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.

## Tolerances

Fixtures: 1e-9 relative, with a floor of 1e-12 times the natural scale (the module for lengths, 0.1 m for shaft distances, the driver speed for speeds, 1 for pure numbers and angles).
