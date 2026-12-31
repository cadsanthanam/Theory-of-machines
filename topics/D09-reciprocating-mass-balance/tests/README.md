# D09 tests
All are draft checks of unreviewed content; none is a qualification.

- `model.test.ts`: the model against every fixture of `draft/fixtures.json` and the properties of SSOT 5.2. Several tests search a whole turn, so the file has a 30 s limit.
- `run.test.ts`: the run adapter.
- `view.test.ts`: what the screens print and draw.
- `content.test.ts`: every answer, slip and printed number of the written sections against the fixtures, the printed arithmetic, and the replies.
- `rig.test.tsx`: the screens, including what waits for a guess or an action, the Concepts page and the places of the cylinder numbers.
- `e2e/`: browser specs, run in Chromium, Firefox and WebKit (the engines differ in how wide they set text, so the label checks need all three). They do something only in a preview build that admits the topic; otherwise each returns at once except the route check.

Never claim unexecuted PASS.
