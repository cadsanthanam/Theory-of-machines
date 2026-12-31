# C05 tests

Draft topic: passing tests show that the code agrees with the reference script and with the screens as built, not that anything has been approved.

| File | What it checks |
|---|---|
| `model.test.ts` | Every fixture of `draft/fixtures.json` against `model.ts`, input rules, search states and properties. C05-F38 compares two recorded counts and runs no model code (SSOT 5.5, C05-T10) |
| `content.test.ts` | Written problems, replies and lesson figures against the fixtures and the manuscript |
| `view.test.ts` | The sentences, tables, plots and drawing data that the screens read |
| `rig.test.tsx` | Drawings, the three activities and each section drawing itself |
| `run.test.ts` | The run adapter |
| `load.test.tsx` | Loading the lesson and opening its first pages works out no written problem; each page works out its own when first shown |
| `e2e/` | Browser specs of the screens; they need a local preview build that admits the topic |

Added on 29 December 2026: the case view of each written problem and when its card’s link appears, the slider values outside the usual range, the change that acts on the harder stroke, the values of the sweep tables and the step through them, the parts named under the plot, the jerk of the rise against the reference’s largest values, the values in use, the explored marks and the mark in the Overview figure.

The cam drawing is dragged four times in a row in `e2e/`, with no text left selected (WebKit).
A drag from and to whole pixels near O turns the cam by the angle swept about O, measured inside the drawing's border, in `e2e/`.
