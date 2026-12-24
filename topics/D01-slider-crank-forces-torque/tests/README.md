# D01 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

Expected values come from `../draft/fixtures.json`, written by `../reference/d01_reference.py` without the application model. Do not edit that file by hand.

- `model.test.ts`: the fixtures against the model, the refusals, and properties of the answers.
- `run.test.ts`: the run adapter: the model's own numbers, a stable identity and refusals.
- `view.test.ts`: what the screens will print and draw: rounding, typed values, geometry and sentences.
- `content.test.ts`: every marked answer and printed number of the written sections against the fixtures, the wrong methods they refuse, and the wording rules.

There are no screen or browser tests yet: the screens are not built.
