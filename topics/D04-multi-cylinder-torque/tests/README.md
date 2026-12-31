# D04 qualification
- `model.test.ts`, `run.test.ts`, `view.test.ts`, `content.test.ts`: the model, run adapter, view and written problems against `draft/fixtures.json` and `content-reference.json`, both written by Python without the model.
- `rig.test.tsx`: the plots, the three activities, Explore and the written pages.
- `e2e/experiment.spec.ts`, `e2e/sections.spec.ts`: the lesson in a browser. They run against a preview build that admits D04 and its prerequisites; until then every build shows the placeholder and the other tests return at once.

Draft content; no faculty review, no qualification. Never claim unexecuted PASS.
