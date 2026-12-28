# C04 tests

Draft topic: passing tests show that the code agrees with the reference script and with the screens as built, not that anything has been approved.

| File | What it checks |
|---|---|
| `model.test.ts` | Every fixture of `draft/fixtures.json` against `model.ts`, input rules, and properties over the whole turn in both directions. C04-F38 compares a count of the reference file with a typed number and runs no model code (SSOT 5.5, C04-T19) |
| `content.test.ts` | Written problems, replies and lesson figures against the fixtures and the manuscript |
| `view.test.ts` | The sentences, tables and drawing data that the screens read |
| `rig.test.tsx` | Drawings, labels on narrow and wide stages, the three activities and each section drawing itself |
| `run.test.ts` | The run adapter |
| `e2e/` | Browser specs of the screens; they need a local preview build that admits the topic |
