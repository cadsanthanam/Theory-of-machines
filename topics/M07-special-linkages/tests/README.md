# M07 qualification

Status: draft, preview only. These tests show that the code agrees with an independent calculation and that the pages behave as the content says. They are not faculty review, source review or a release gate. Never claim an unexecuted PASS: run the commands and report what they print.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks | Independent reference |
| --- | --- | --- |
| `model.test.ts` | `model.ts`: toggle clamp poses, the rate, the toggle position, invalid input | `reference.json`, written by `make-reference.py` (mpmath, 50 digits; needs Python, not part of `npm run test`) |
| `geometry.test.ts` | Plant station: the scene geometry follows the model's pins and sizes | arithmetic in the test |
| `station.test.ts` | Plant station numbers, state and sentences (`station.ts`); the station says "not a real product"; its part names and sentences are those of Concepts | `reference.json` and arithmetic in the test |
| `content.test.ts` | The written sections (list below) | `content-reference.json`, written by `content-reference.mjs` |
| `sections.test.tsx` | The five written sections as rendered pages (jsdom): authored content in every section, steps one at a time, hints on request, per-slip feedback, the count and the kept answers of the Assessment, names for screen readers | the content itself (`content.ts`, `lesson.ts`) |

Run one file: `npx --no-install vitest run topics/M07-special-linkages/tests/content.test.ts`

## The independent reference of the written sections

`content-reference.mjs` uses Node built-ins only and imports no production code. It restates the six clamps and the 21 cases by hand and reaches each value by another route than the production code:

- a clamp position by a numerical search (pin C is swung round D until its measured distance from pin B is the link length), where `model.ts` intersects two circles in closed form; a second search inside the script cross-checks the first;
- a rate by measured differences of the arm angle, where `model.ts` uses an analytic formula;
- the arc of pin B as the length of a many-sided polygon;
- Watt's linkage by a search for the right bar's angle, where `special.ts` intersects two circles;
- steering by cutting the inner wheel's axle line with the rear-axle line and measuring the outer wheel's angle, where `special.ts` uses the cotangent condition.

`node topics/M07-special-linkages/tests/content-reference.mjs --check` compares a fresh run with `content-reference.json`; `--write` rewrites the file.

How far the independence goes: the routes are different computations, not different mathematics. The script guards against slips (a wrong branch, a wrong sign, a swapped angle, degrees for radians). It cannot show that a convention shared by both sides is the one faculty wants.

What it found on 22 December 2026: for clamp T the production model returns the mirror-image assembly from 68° to 79° of handle (its rule keeps the root nearer the clamped arm angle). The lesson now refuses such a position and no problem uses one; `model.ts` was not changed (topic SSOT 2C, "Model limit").

## What `content.test.ts` checks, exactly

Against the independent reference:

- every marked answer of the 16 problems: each number to 1e-6, each choice by the key of its meaning, not by its place in the list; a field with no reference entry fails the test;
- every position the lesson uses (arm turn, jaw distance, both angles, the rate, the distances), and the lesson's rate formula against the measured rate;
- the wrong value of every named slip, recomputed from the reference and the givens;
- the reading numbers of Concepts and Recap, sentence by sentence, and the Watt and steering numbers;
- every number written in a problem or in the reading text is a given, a reference value or a sum that a worked line shows.

Marking and feedback:

- the printed answers are marked right; an answer three allowances away is marked wrong; every wrong option is marked wrong;
- an answer worked from the printed givens, as a learner would work it, is marked right in every field of every problem;
- a length is accepted within half a percent or half its last printed digit and refused at 1.5 percent; a rate keeps 2 percent;
- the small-difference answers carry an absolute allowance, and the in-line distance typed for the out-of-line one is marked wrong;
- each named slip is marked wrong, is not right by accident, cannot be mistaken for another slip of the same field, and gets its own sentence; any other wrong number gets the problem's general pointer; an empty answer and a word get their own messages;
- each wrong option has its own sentence and the right option has none; the right option is not always in the same place;
- no stem prints one of its own decimal answers, no hint or slip prints an answer, and no two problems ask the same thing with the same numbers.

Worked lines: the arc, difference, quotient, sine and root lines of the worked steps and explanations are parsed and redone with the printed numbers; each must print the printed result.

Wording added on 22 December 2026: the in-line pose is called "toggle position" everywhere, with its other name given once in Concepts and once in the glossary; a position problem says where angles start and which of the two assemblies the clamp is in; what holds only for these six clamps is said of these clamps; steering with pivots 1.5 m apart, a 2.5 m wheelbase and an inner angle of 45° gives 32.0°.

Structure and wording: 4 worked, 4 practice and 8 questions; two worked, two practice and four questions for each objective of the manifest; each worked example has at least six steps, most with a stated reason, and a practice problem of the same kind on a different clamp; the figures carry letters and no numbers; the Recap link points at a section M08 serves by name; `Lab.tsx` serves all six sections and no longer says "not written yet"; no internal identifier in learner text; no force claim beyond saying that force is not worked out; sentences of 30 words at most; both names of the dead centre and the open steering length are stated; Peaucellier is named without a number.

Also: the model's branch limit is asserted (clamp T at 70° is refused, the other clamps are accepted over the whole swing), and the reading models keep their rigid lengths and return null for what cannot be built.

## Browser tests (Playwright)

| File | What it checks |
| --- | --- |
| `e2e/plant.spec.ts`, `e2e/plant-drag.spec.ts` | The Plant station, with the button "Show toggle position" |
| `e2e/sections.spec.ts` | The five written sections in the preview build: authored content in each, the Overview's way into the Experiment, the five Concepts drawings at a readable size, steps one at a time, per-slip feedback for a wrong option and a wrong number, the Assessment's count and kept answers, the Recap's links, every control at least 44 by 44 pixels at 1280 and 390 px wide, no sideways scrolling at 320 px. In the production build each test asserts that the topic is not offered; nothing is skipped. |

Run on one port of your own, after a preview build: `TOMM_E2E_PORT=4181 TOMM_BUILD_MODE=preview npx playwright test topics/M07-special-linkages/tests/e2e --project=chromium --reporter=list`

## Checks run on 22 December 2026 (branch `claude/m07-sections-ee72e7`, base `2f8ea5d`)

Each line is a command that was run on the working tree of this change, with what it printed.

| Check | Production mode | Preview mode |
| --- | --- | --- |
| `npm run check` (generate, ESLint, TypeScript) | PASS | PASS |
| `npm run test` (Vitest) | PASS: 120 files, 1,729 tests passed, none skipped | PASS: 120 files, 1,729 tests passed, none skipped |
| `npm run build` (with `scripts/verify-dist.mjs`) | PASS: 0 eligible topics | PASS |

The base had 1,688 unit tests; this change adds 41 (31 in `content.test.ts`, 10 in `sections.test.tsx`). Neither `tests/scaffold/plant-inflate.test.ts` nor `tests/bootstrap/app.test.tsx` timed out in these runs, so no re-run was needed.

Browser, preview build, Chromium only, port 4181, list reporter:

- `topics/M07-special-linkages/tests/e2e` (three spec files) with `tests/scaffold/e2e/plant-visit-entry.spec.ts`: 31 passed, 1 skipped. The skip is "production offers no plant visit anywhere", which that scaffold spec skips in a preview build by design.
- `tests/scaffold/e2e/accessibility-sweep.spec.ts`: 9 passed (it scans every section of every preview topic, the five new M07 pages included, in light and dark at three widths).

Mutation check of the new tests (each change made by hand, run, then undone): the jaw distance 1 percent off, the rate 0.2 percent off, the branch guard removed, slip feedback replaced by the general pointer, option feedback replaced by the general pointer, the hint always shown, the steering condition with half the pivot distance, one slip value changed, the placeholder text put back. Each made at least one test fail.

Not run, and so BLOCKED, not passed: Firefox and WebKit, a screen reader, a real phone or tablet, the full browser suite, and any faculty or source review.

## Review and WP-14 run, 22 December 2026 (base `9c3debe`, code as committed, Windows)

`npm run check`, `npm run test` (135 files, 2,097 tests, none skipped) and `npm run build`: PASS in production and in preview. The browser tests of this topic: 28 passed on Chromium (preview build, port 4193). Firefox, WebKit, a screen reader and a real device were not run.
