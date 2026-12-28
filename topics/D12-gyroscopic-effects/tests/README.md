# D12 tests

- `model.test.ts`, `run.test.ts`, `view.test.ts`, `content.test.ts`: the models, run adapters, view and written problems against `draft/fixtures.json` and `content-reference.json`, both written by Python without the model.
- `rig.test.tsx`: the drawings (labels inside and apart, arrows against the model, no answers on problem drawings), the three activities and each section.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: the lesson in a browser. They run against a preview build that admits D12; until the topic is on the preview review list every build shows the placeholder and the other tests return at once.

Draft content; no faculty review, no qualification.
