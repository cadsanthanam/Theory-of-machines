# C04 tests

Draft topic: passing tests show that the code agrees with the reference script and with the screens as built, not that anything has been approved.

| File | What it checks |
|---|---|
| `model.test.ts` | Every fixture of `draft/fixtures.json` against `model.ts`, input rules, and properties over the whole turn in both directions. C04-F38 compares a count of the reference file with a typed number and runs no model code (SSOT 5.5, C04-T19) |
| `content.test.ts` | Written problems, replies and lesson figures against the fixtures and the manuscript |
| `view.test.ts` | The sentences, tables and drawing data that the screens read |
| `rig.test.tsx` | Drawings, labels on narrow and wide stages, the three activities and each section drawing itself |
| `run.test.ts` | The run adapter |
| `load.test.tsx` | Loading the lesson and opening its first pages works out no written problem; each page works out its own when first shown |
| `e2e/` | Browser specs of the screens; they need a local preview build that admits the topic |

Added on 29 December 2026: the case view of each written problem, when each card’s lab link appears, the parts named under the diagram, the slowed-down badge and the snap to a join, the explored marks, the rates against fixture C04-F6 and the values in use, the ring at a sharp point, the two directions turned through both strokes, and the construction with undo, redo, circles and the learner’s own cam.

The cam drawing is dragged four times in a row in `e2e/`, with no text left selected (WebKit).
A drag from and to whole pixels near O turns the cam by the angle swept about O, measured inside the drawing's border, in `e2e/`.
