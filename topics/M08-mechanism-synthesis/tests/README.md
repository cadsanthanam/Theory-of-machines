# M08 qualification

Status: draft, preview only. These tests show that the code agrees with an independent calculation. They are not faculty review, source review or a release gate. Never claim an unexecuted PASS: run the commands and report what they print.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks | Independent reference |
| --- | --- | --- |
| `model.test.ts` | `model.ts`: the pivot, the turn, each landing and miss, a pure slide, a stretched blade, a clockwise turn | `reference.json`, written by `make-reference.py` (exact rational arithmetic; needs Python, not part of `npm run test`) |
| `station.test.ts` | Plant station and Experiment logic and wording (`station.ts`); the station says "not a real product"; the peg is called "Peg", a pin tried as the pivot | arithmetic in the test |
| `pegs.test.ts` | `pegs.ts`, the pure functions the written sections add on the model; and that `model.ts` still exports what it did | `content-reference.json` and cases worked by hand in the test |
| `content.test.ts` | The written sections (list below) | `content-reference.json`, written by `content-reference.mjs` |
| `sections.test.tsx` | The five written sections as rendered pages (jsdom): what each shows, and how a problem card marks, advises, reveals and remembers | none: it checks behaviour, not numbers |

Run one file: `npx --no-install vitest run topics/M08-mechanism-synthesis/tests/content.test.ts`

## What `content.test.ts` checks, exactly

Against the independent reference:

- the givens: the case table of `content.ts` and the table restated by hand in the reference script are the same, case by case;
- what the model says about every blade of the lesson (21 blades): turn, sense, both centre lines as whole-number equations, the middle of each move, the pivot, both arms, the miss for each millimetre of peg error; for every tried peg (10 pegs) its four distances, what it can carry, where the marks land and the miss;
- every marked answer of the 16 problems (43 numbers, 11 choices). The test holds a table that says, in the words of each question, which reference value is the key of each field. A number is compared to 1e-9 mm; a choice is compared by its meaning, not by its place in the list.

That the keyed design meets the positions asked for (worked again in the test with its own rotation, not the model's):

- turned about the keyed pivot through the keyed turn, both marks land on their targets to 0.1 mm (the turn is printed to 0.1 degree); turned the other way, or about a point 1 mm away, they do not;
- a keyed pivot without a keyed turn is equally far from the two places of each mark, and a point 1 mm away is not;
- the keyed second place of the third point keeps its distance from both marks and stays on the same side of the blade;
- a keyed miss is the distance from where a mark lands, turned about the wrong peg, to its target, at both marks;
- only one of the four suggested pegs of the "which peg" question is equally far from both places of both marks.

Uniqueness comes from the reference script: it solves the two equal-distance conditions in exact fractions, reports a zero determinant as "no pivot", and otherwise proves that the pivot lands both marks exactly.

Marking:

- the answers as the page prints them (with a true minus sign) are marked right; a number outside the allowance and every other option are marked wrong;
- a place on the paper is marked to half a millimetre and a turn to 0.2 degree; a length within half a percent or half its last printed digit, and refused at 1.5 percent;
- a turn is asked the shorter way round, and 360 degrees less the turn is refused with its own sentence;
- an answer worked from the rounded numbers a question prints (three questions) is still marked right.

Feedback:

- every field a learner answers has its own advice; every wrong option has a sentence of its own, and that sentence is what the page says;
- every wrong number that a named slip produces is marked wrong and is told that slip; another wrong number is told what to check;
- a slip sentence fits the number it is attached to: middles, moves, arms, half turns, the rest of a half turn, peg errors and the two wrong forms of the miss rule are worked again from the reference;
- no advice holds the printed answer of its field; an empty answer and a word in place of a number are told so.

Numbers in sentences:

- each number in a prompt, a given, a worked step, a hint or an explanation is a given of that case, a reference value of that case, or a difference, half or quotient of those that the test lists. This is a membership check and is loose for small whole numbers;
- so the arithmetic shown in the worked steps is also worked again, expression by expression: each square root, mean, quotient, product, one-step equation, slope angle and divided equation (16 expressions), and also the sums in the explanations and in Concepts (2 expressions). A sum must give its printed result from its printed numbers, with no extra allowance;
- the numbers in the Concepts paragraphs and in the Recap's transfer answer are compared with the reference values of their figures.

Shape and wording:

- one pivot is claimed only for a blade that turns, and the two cases of centre lines on top of each other are explained and worked;
- four worked examples, four practice problems and eight questions; each objective has its activity, two worked examples, two practice problems and four questions; a practice problem asks for what its worked example showed;
- no case repeats a case of the Experiment and no two problems share their givens;
- the right option is not always in the same place; no question prints the pivot or a decimal answer it asks for;
- the figure of a problem draws its givens at their coordinates and leaves the answer off (rendered to markup in the test); each layer of a figure draws its part from the reference values and is absent when not asked for;
- no internal identifier, placeholder or keyboard minus in learner text; sentences of 30 words at most;
- the Recap's link and the Overview's links lead to sections that the target topic declares, and (for a written section) that its `Lab.tsx` does not serve as a placeholder.

Each of these was tried against a deliberate fault on 22 December 2026 (a changed given, a midpoint keyed as the pivot, a wrong sense, a wrong count, the peg error keyed as the miss, the slip feedback removed, the option feedback removed, a wrong number in a worked step, a slip value that does not fit its sentence, a widened allowance, a doubled miss rate, swapped marks, a peg on the wrong side, the pivot or the centre lines drawn on a problem figure, an edit that keeps old marks, a solution offered too early, a wrong number in Concepts, a Recap link to nowhere, the Assessment not served). Each fault made at least one test fail. The faults were removed again.

Not checked by any test:

- the sentences of Overview, Concepts and Recap that carry no number (they are read by a person, not compared with anything), including the three kinds of synthesis task and their examples;
- that each worked step gives a reason. The steps were written to do so; no test can tell;
- that the geometry matches a cited source. Every case is newly authored (chapter SSOT OI-14);
- the size of a control on screen and the contrast of a drawing. Those need the browser tests below.

## Reference for the written sections

`content-reference.mjs` uses Node built-ins only and does not import `model.ts`, `pegs.ts` or `content.ts`. Its route differs from the model's (which crosses two unit-normal centre lines in floating point and reads the turn with `atan2`):

- every given is a whole number of millimetres, so the script works in exact fractions (BigInt) and makes a decimal only at the end;
- pivot: the two conditions "as far from A1 as from A2" and "as far from B1 as from B2", written with squared distances, are two linear equations in whole numbers, solved by Cramer's rule. A zero determinant is reported as "no pivot";
- turn: the cosine and the sine come from the dot and the cross product of the two blade directions, as exact fractions;
- proof: both marks are turned about the pivot with that exact cosine and sine and must land exactly on A2 and B2;
- miss: a mark is turned about the wrong peg and the distance to its target is measured. The rule miss = 2 sin(turn/2) x d is not used; it is checked against this in exact arithmetic.

How far the independence goes: the script is independent in its code and its route. It rests on the same plane geometry. It guards against slips (a swapped mark, a wrong sign, a wrong factor of two, a midpoint in place of a crossing), not against a convention that the lesson and the reference share. Those conventions (x across to the right, y up, anticlockwise positive, mark A first) are restated in the script by hand.

Commands, from the repository root:

- `node topics/M08-mechanism-synthesis/tests/content-reference.mjs` prints the reference.
- `node topics/M08-mechanism-synthesis/tests/content-reference.mjs --check` compares it with `content-reference.json` (the unit test runs this).
- `node topics/M08-mechanism-synthesis/tests/content-reference.mjs --write` rewrites `content-reference.json`. Do this only after changing a case on purpose, and change the same case in `content.ts`; the unit test fails if the two tables differ.

## Browser tests (Playwright, after a preview build)

- `e2e/plant.spec.ts` and `e2e/plant-drag.spec.ts`: the Plant station.
- `tests/scaffold/e2e/plant-visit-entry.spec.ts` (repository level): the station's Next leads to Solved problems.
- `tests/scaffold/e2e/accessibility-sweep.spec.ts` (repository level): axe, the 44 px rule and sideways overflow on every section of this topic, at three widths, light and dark.

There is no browser spec written for the five written sections alone: a new spec would need a row in the skip policy of `scripts/verify-test-reports.mjs` for the production build, which is outside this topic. The accessibility sweep is the browser check of the new pages.

Runs on 22 December 2026, on the authoring machine, of the working tree that became this commit (Chromium only, port 4182, after a preview build):

- `e2e/plant.spec.ts`, `e2e/plant-drag.spec.ts` and `tests/scaffold/e2e/plant-visit-entry.spec.ts`: 24 passed, 1 skipped (the production-only test of the entry spec).
- `tests/scaffold/e2e/accessibility-sweep.spec.ts`, the six section sweeps (three widths, light and dark) and "stations M05 to M08": 7 passed. The sweep measures each page as it opens.
- A one-off script, not kept in the repository, took the same three measurements (axe, 44 px, sideways overflow) on what a learner reveals: a practice problem after a wrong attempt with its hint and solution open, all eight Assessment questions (two after a wrong attempt), and Overview, Concepts and Recap with every answer opened. 72 measurements at 1366, 390 and 320 px, light and dark: no problem found. This is a record of one run, not a test anyone can re-run from the repository.

Firefox and WebKit were not run.

## Not covered

Faculty review, source and rights intake, screen-reader checks, Firefox and WebKit, real devices, the print view.

## Review and WP-14 run, 22 December 2026 (base `9c3debe`, code as committed, Windows)

`npm run check`, `npm run test` (135 files, 2,097 tests, none skipped) and `npm run build`: PASS in production and in preview. The browser tests of this topic: 21 passed on Chromium (preview build, port 4193). Firefox, WebKit, a screen reader and a real device were not run.
