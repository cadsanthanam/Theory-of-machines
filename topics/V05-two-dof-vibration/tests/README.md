# V05 qualification

`model.test.ts` checks the model against `../draft/fixtures.json`. `run.test.ts`, `view.test.ts`, `content.test.ts` and `rig.test.tsx` check the
run adapters, the wording and rounding, every printed number against the fixtures, and the drawings and the Experiment. `e2e/` holds the browser
specs, which run only against a preview build that admits this topic; until one does, each returns at once and proves nothing. The topic is a draft and no gate is passed by these tests. Never claim an
unexecuted PASS.
