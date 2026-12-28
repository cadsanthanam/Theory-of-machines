# D02 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

Expected values come from `../draft/fixtures.json`, written by `../reference/d02_reference.py` without the application model. Do not edit that file by hand.

- `model.test.ts`: the fixtures against the model, the refusals, and properties of the answers.
- `run.test.ts`: the run adapter: the model's own numbers, a stable identity and refusals.
- `view.test.ts`: what the screens will print and draw: rounding, typed values, geometry and sentences.
- `content.test.ts`: every marked answer and printed number of the written sections against the fixtures, the wrong methods they refuse, and the wording rules.
- `rig.test.tsx`: the screens without a browser: the engine drawing's labels, the shared angle axis, the three activities and Explore, what answers each guess (absent on entry, there after a guess and after the action alone), the last step carried into Explore, every practice problem on the Solved page, the Overview without the answer to its guess, the hints and the marker of the questions, and every section drawing itself.
- `e2e/experiment.spec.ts`: the Experiment in a browser, by pointer and keyboard, at phone widths and with reduced motion.
- `e2e/sections.spec.ts`: the written sections in a browser.

The browser specs run only while the topic is on the preview review list; otherwise they check nothing but the production placeholder.
