# D06 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

Expected values come from `../draft/fixtures.json`, written by `../reference/d06_reference.py` without the application model. Do not edit that file by hand.

- `model.test.ts`: the fixtures against the model, the refusals, and properties of the answers.
- `run.test.ts`: the run adapter: the model's own numbers, a stable identity and refusals.
- `view.test.ts`: what the screens will print and draw: rounding, typed values, geometry and sentences.
- `content.test.ts`: every marked answer and printed number of the written sections against the fixtures, the wrong methods they refuse, and the wording rules.

- `rig.test.tsx`: the screens in jsdom: labels of the drawings, the upright edges of the pulse and the nine turns of its axis, the time cursor, the activities and Explore, that what answers a guess waits for the guess or for the action it is about, the order of the page on a narrow screen, the words and the wider line for a motor with power to spare, a case that cannot be drawn, the tables under the written pages' plots, the hints and every section.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: the same screens in a browser, with the keyboard, 320 px, the phone order and reduced motion.

The browser specs need a preview build whose review list admits this topic. Until it does, each test returns at once except the one that checks the placeholder.
