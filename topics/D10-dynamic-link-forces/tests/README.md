# D10 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

Expected values come from `../draft/fixtures.json`, written by `../reference/d10_reference.py` without the application model. Do not edit that file by hand.

- `model.test.ts`: the fixtures against the model, the refusals, and properties of the answers.
- `run.test.ts`: the run adapter: the model's own numbers, a stable identity and refusals.
- `view.test.ts`: what the screens will print and draw: rounding, typed values, geometry and sentences; the cases the solved problems open, the pin forces at the three speeds, the table at every degree and the values the model uses.
- `content.test.ts`: every marked answer and printed number of the written sections against the fixtures, the wrong methods they refuse, and the wording rules.
- `rig.test.tsx`: the drawn linkage and free-body diagrams (labels apart on a phone and on a wide stage), what each activity shows before and after the learner acts, that what answers a guess is absent on entry and there after a guess or after the action, the rocker stop buttons, the explored marks, Undo, the pin forces at the three speeds, the 1° table, the values the model uses, the solved cases opened in the Experiment, the Overview, the plot tables, the hints, and every section drawing itself.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: the Experiment and the written sections in a browser, with the crank pin dragged again and again, the order on a phone and a window narrowed on Concepts. The drag by a real finger runs in Chromium only (it needs a CDP session); what keeps the page from scrolling under the pin is checked in every browser. They need a preview build that lists D10; without one the lesson tests return at once, and one test checks that the route shows the placeholder.
