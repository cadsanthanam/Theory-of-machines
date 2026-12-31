# F07 tests
All of them test a draft. They qualify nothing: T0 and every readiness gate stay BLOCKED, and no one has reviewed the model or the text.

- `model.test.ts`: the model against every fixture of `../draft/fixtures.json` (written by the Python reference, read in place), the properties of SSOT 5.2 and the input rules.
- `run.test.ts`: the run adapter.
- `view.test.ts`: the values and sentences of the Experiment and the drawing data, the senses of the moments against the drawn layout, the moment equation and when an activity counts as explored.
- `content.test.ts`: every answer, slip and printed number and sum of the written sections, and the words shared with the manuscript.
- `rig.test.tsx`: the drawings, the three activities (including what waits for a guess or for the action it is about, the change named, the lever drawn alone and the explored mark), the free bodies of the worked examples and each section drawing itself.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: browser checks. They test the lesson only in a preview build that admits the topic; in any other build they check that the placeholder is shown or return at once. They run in Chromium, Firefox and WebKit.

Never claim unexecuted PASS.
