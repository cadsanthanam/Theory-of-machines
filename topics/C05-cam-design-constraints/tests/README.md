# C05 tests

Draft topic: passing tests show that the code agrees with the reference script and with the screens as built, not that anything has been approved.

| File | What it checks |
|---|---|
| `model.test.ts` | Every fixture of `draft/fixtures.json` against `model.ts`, input rules, search states and properties. C05-F38 compares two recorded counts and runs no model code (SSOT 5.5, C05-T10) |
| `content.test.ts` | Written problems, replies and lesson figures against the fixtures and the manuscript |
| `view.test.ts` | The sentences, tables, plots and drawing data that the screens read |
| `rig.test.tsx` | Drawings, the three activities and each section drawing itself |
| `run.test.ts` | The run adapter |
| `e2e/` | Browser specs of the screens; they need a local preview build that admits the topic |
