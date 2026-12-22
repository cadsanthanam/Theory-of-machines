# M06 qualification

Status: draft, preview only. These tests show that the code agrees with an independent calculation. They are not faculty review, source review or a release gate. Never claim an unexecuted PASS: run the commands and report what they print.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks | Independent reference |
| --- | --- | --- |
| `double-slider.test.ts` | `model.ts`: trammel, Scotch yoke and Oldham positions, the loci, stroke 2r, the Oldham circle, invalid input | `reference.json`, written by `make-reference.py` (mpmath, 50 digits; needs Python, not part of `npm run test`) |
| `geometry.test.ts` | Plant station: each hub tongue stays inside its groove of the middle disc at every offset and angle | arithmetic in the test |
| `grip.test.ts` | Plant station: where the two knobs stand, that they clear the disc, the output hub, the panel and the bolts, that one is always in view, the angle a hand asks for, and that drawing the parts apart changes no pose, reading or record | distances, plates and lines of sight worked out in the test; the reading and pose comparisons are before against after, not against a second model |
| `station.test.ts` | Plant station logic and wording (`station.ts`) | cross products and a separate circle calculation in the test |
| `content.test.ts` | The written sections (list below) | `content-reference.json`, written by `content-reference.mjs` |

Run one file: `npx --no-install vitest run topics/M06-double-slider-inversions/tests/content.test.ts`

## What `content.test.ts` checks, exactly

Against the independent reference:

- every marked answer of the 16 problems: each number to 1e-8 mm, each choice by its meaning (not by its position in the list);
- every number written in a prompt, a given, a worked step, a hint, a slip and an explanation of the 16 problems. The test lists, text by text, the numbers it expects in reading order; each is a given of the case or a reference value printed as the page prints it. A number in a label or an option must be a given;
- the phrases that state a result: the name of a path, left or right, the wording of each option that is marked right, "back to the same point", "twice";
- the three Concepts captions, the two step sizes of the yoke paragraph and the Recap's transfer answer.

Marking:

- the printed answers are marked right and a clearly wrong set is marked wrong;
- no two answers of one problem can be swapped and still be marked right (they differ by more than twice the tolerance); the one equal pair, the two distances of the circle in practice 2, is named in the test;
- the usual slips are marked wrong wherever they can be made: the two trammel distances swapped, sine and cosine swapped, the Oldham travel since the start instead of the distance from the shaft, crank for stroke, stroke for crank, a circle twice the offset, half sizes for whole sizes and the reverse;
- the value of each named slip, worked out in the test from the givens, is also refused in its own field, with the wrong side and a calculator left in radians added;
- a position is accepted within 0.5 percent or half its last printed digit and refused just beyond; a size that is an exact whole number is marked exactly: one millimetre off is wrong;
- every wrong option has a reply of its own, and choosing it shows that reply;
- each printed sum (times, divided by, plus, with a sine or cosine) gives the printed result when it is worked again from the printed figures.

Wording and layout rules:

- an angle is always given with where it is measured from; the Oldham problems ask for distances from the shafts;
- the first feedback of a question has no number and no formula;
- the figure of a worked example draws and reads out only what is given (rendered to markup in the test); the Experiment's own drawing is held as it was;
- all 20 cases fit the Experiment's drawing frame and none repeats an Experiment preset;
- the right option of a choice does not sit in the same place from question to question (no place holds more than half);
- a path-only figure can be asked for the trammel alone, by type and by a thrown error;
- the Scotch yoke's sliding piece is drawn on the pin and inside the slot at every size and angle; the station's part names are the lesson's;
- the problems say where the dot sits on the bar and how the slot stands to the travel; Concepts says what q means past 90 degrees;
- each machine is listed with four parts and two sliding joints; the Recap's link points at a section that the next topic's `Lab.tsx` serves by name (the test fails, not passes, if it cannot tell);
- no internal identifier and no fixed-link claim in learner text; sentences of 30 words at most.

Not checked by any test:

- the sentences of Overview, Concepts and Recap that carry no number (they are read by a person, not compared with anything);
- that the geometry matches a cited source. Every case is newly authored (chapter SSOT OI-14);
- the size of a control on screen. The 44 px rule for the radio buttons is a CSS rule the unit test can only find by its text; measuring it needs the browser tests below.

## Reference for the written sections

`content-reference.mjs` uses Node built-ins only and does not import `model.ts` or `content.ts`. Its routes differ from the model's closed forms (a cos q, b sin q, r cos q, r sin q, e cos q, e sin q):

- trammel: the bar is a rigid rod with one end on each guide. The ends are found by a search: one leg is moved, the other follows from Pythagoras, until the rod stands at the stated angle as read by `atan2`. This route calls no sine, cosine or tangent. The dot is the point that divides the rod in the stated ratio. Width and height are measured on a sweep of the whole turn;
- Scotch yoke: the pin is found on the crank circle by the same search and then projected on the line of travel and on the slot; the stroke is measured on a sweep;
- Oldham coupling: the disc centre is the crossing of the two slot lines (Cramer's rule), with the slot directions from the tangent of the half angle; the circle is the widest gap between swept centres; trips per turn are counted as a winding number;
- a wanted size is found by bisection on the measured size;
- each trammel and yoke pose is also cross-checked inside the script against a second route (half-angle tangent and a rotation).

How far the independence goes: the search is a different computation from the closed forms, not different mathematics. `atan2` is the inverse of the same trigonometry, and the half-angle tangent used by the cross-check and by the Oldham route is the sine and cosine by another name. The script is independent in its code and its route, not in the theory it rests on.

What the reference cannot show: every correct route gives the same numbers. It guards against slips (a swapped distance, sine for cosine, a wrong sign or quadrant, a wrong factor of two). It does not guard against a convention that the lesson and the reference share; those conventions (which end of the bar is a, where 0 degrees is) are restated in the script by hand.

Commands, from the repository root:

- `node topics/M06-double-slider-inversions/tests/content-reference.mjs` prints the reference.
- `node topics/M06-double-slider-inversions/tests/content-reference.mjs --check` compares it with `content-reference.json` (the unit test runs this; it takes about a second).
- `node topics/M06-double-slider-inversions/tests/content-reference.mjs --write` rewrites `content-reference.json`. Do this only after changing a case on purpose, and change the same case in `content.ts`; the unit test fails if the two tables differ.

## Browser tests (Playwright, after a preview build)

- `e2e/doubleslider.spec.ts`: the Experiment.
- `e2e/plant.spec.ts`: the Plant station (Chromium).
- `e2e/plant-drag.spec.ts`: dragging a knob, and the parts drawn apart (Chromium and WebKit; skipped on Firefox). The finger drag is real touch input on Chromium. On WebKit the finger, and on both browsers the pen and the press on a knob while Play runs, are pointer events made in the page, which is weaker evidence than a real device.
- `tests/scaffold/e2e/plant-visit-entry.spec.ts` (repository level): the station's Next leads to Solved problems.
- `tests/scaffold/e2e/accessibility-sweep.spec.ts` (repository level): axe, the 44 px rule and sideways overflow on every section of this topic.

There is no browser test written for the five written sections alone.

## Not covered

Faculty review, source and rights intake, screen-reader checks, Firefox, WebKit apart from `plant-drag.spec.ts`, real devices, the print view.
