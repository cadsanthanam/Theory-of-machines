# G05 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 21 G05 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections and of the design tasks, written by `reference/make_content_reference.py` in exact fractions, with an exhaustive search for the design problems.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G05-simple-compound-reverted-trains/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes without a fixture; properties of trains.
- `run.test.ts`: the run contract: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed figures against the fixtures; typed values and their messages; the drawing (centres, touching pitch circles, teeth in spaces while turning); the sentences; the design tasks against the search. The checks of layout and wording are consistency checks and use no independent value.
- `content.test.ts`: every marked answer against `content-reference.json`; the printed arithmetic worked out again from the printed figures; every slip refused and named; no reply contains the answer; language rules.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.
- The shared stage and the mesh angle are tested in `tests/scaffold/gears-stage.test.tsx`.

## Tolerances

Fixtures: 1e-9 relative, with a floor of 1e-12 times the natural scale (the module for lengths, the input speed for speeds, 1 for pure numbers). Tooth counts, counts of solutions and true or false values must be equal.
