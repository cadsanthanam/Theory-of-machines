# D03 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

Expected values come from `../draft/fixtures.json`, written by `../reference/d03_reference.py` without the application model. Do not edit that file by hand.

- `model.test.ts`: the fixtures against the model, the refusals, and properties of the answers.
- `run.test.ts`: the run adapter: the model's own numbers, a stable identity and refusals.
- `view.test.ts`: what the screens will print and draw: rounding, typed values, geometry and sentences.
- `content.test.ts`: every marked answer and printed number of the written sections against the fixtures, the wrong methods they refuse, and the wording rules.

- `rig.test.tsx`: the drawings' labels at phone and wide widths, the three activities and Explore, what answers a guess (absent on entry, present after a guess or after the action without one), the order of the controls on a phone, the Overview, the hints, the angle marker and each section drawing itself.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: the lesson in a browser, with keyboard use, narrow screens (the guess above the plots, each control next to what it changes, Play beside the flywheel, no number broken in a table, drawings that let a finger scroll) and reduced motion.

The browser tests run only in a preview build that lists the topic. Otherwise all but the placeholder check return at once, so a pass then says nothing about the lesson.
