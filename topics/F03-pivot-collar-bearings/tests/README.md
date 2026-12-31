# F03 tests
Draft, preview-only. They qualify nothing: T0 and every readiness gate stay BLOCKED, and no one independent has reviewed them. Never claim unexecuted PASS.
- `model.test.ts`: the model against every fixture in `../draft/fixtures.json`, the property tests of SSOT 5.2 and the input rules no fixture covers.
- `run.test.ts`: the run adapter.
- `view.test.ts`: rounding, sentences, tables and drawing geometry of the view.
- `content.test.ts`: answers, slips and every printed number of the problems and lesson against the fixtures.
- `rig.test.tsx`: the drawings' labels, the three activities, the guesses, the marks of explored activities, the sketches of the worked examples and each section's rendering.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: browser cases. They act only in a preview build that admits the topic; otherwise the written-section cases return at once.
