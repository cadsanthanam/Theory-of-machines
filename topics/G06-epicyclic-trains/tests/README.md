# G06 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 27 G06 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections, written by `reference/make_content_reference.py`. Speeds come from the table in exact fractions and are compared with the planet as one rigid body. Torques come from power and balance and are compared with the tooth forces on a planet.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G06-epicyclic-trains/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes without a fixture; properties of trains.
- `run.test.ts`: the run contract: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed speeds and torques against the fixtures; typed values and their messages; the drawing (touching pitch circles, a tooth in a space at every mesh while turning, planet places); the sentences; the check of x and y. The checks of layout and wording are consistency checks and use no independent value.
- `content.test.ts`: every marked answer against `content-reference.json`; the printed arithmetic worked out again from the printed figures; every slip refused and named; no reply contains the answer; language rules.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.

## Tolerances

Fixtures: 1e-9 relative, with a floor of 1e-12 times the natural scale. Tooth counts, numbers of planets and true or false values must be equal.
