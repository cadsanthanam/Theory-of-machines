# F08 tests
All of them test a draft. They qualify nothing: T0 and every readiness gate stay BLOCKED, and no one has reviewed the model or the text.

- `model.test.ts`: the model against every fixture of `../draft/fixtures.json` (written by the Python reference, read in place), the properties of SSOT 5.2 and the input rules.
- `run.test.ts`: the run adapter.
- `view.test.ts`: the values and sentences of the Experiment (the strip, the named change and the words of More among them), the speed plot and its table, the export tables and the drawing data (the sketched teeth and the layouts of the lesson figures).
- `content.test.ts`: every answer, slip and printed number and sum of the written sections, and what the replies and the Overview must not give away.
- `rig.test.tsx`: the drawings (what a problem drawing leaves out, no straight run of chain, what each lesson figure shows), the three activities (what waits for the guess, the explored state, the strip and the named change) and each section drawing itself.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: browser checks. They test the lesson only in a preview build that admits the topic; in any other build they check that the placeholder is shown or return at once.

Never claim unexecuted PASS.
