# M06 qualification

Status: draft, preview only. These tests show that the code agrees with an independent calculation. They are not faculty review, source review or a release gate. Never claim an unexecuted PASS: run the commands and report what they print.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks | Independent reference |
| --- | --- | --- |
| `double-slider.test.ts` | `model.ts`: trammel, Scotch yoke and Oldham positions, the loci, stroke 2r, the Oldham circle, invalid input | `reference.json`, written by `make-reference.py` (mpmath, 50 digits; needs Python, not part of `npm run test`) |
| `geometry.test.ts` | Plant station: each hub tongue stays inside its groove of the middle disc at every offset and angle | arithmetic in the test |
| `station.test.ts` | Plant station logic and wording (`station.ts`) | cross products and a separate circle calculation in the test |
| `content.test.ts` | The written sections: every marked answer, every number in a worked step and in a figure caption, the marking of right and wrong answers, the objective mapping, sizes that fit the Experiment, no internal IDs and no fixed-link claim in learner text, sentence length | `content-reference.json`, written by `content-reference.mjs` |

Run one file: `npx --no-install vitest run topics/M06-double-slider-inversions/tests/content.test.ts`

## Reference for the written sections

`content-reference.mjs` uses Node built-ins only and does not import `model.ts` or `content.ts`. Its routes differ from the model's closed forms:

- angles: cosine and sine from the tangent of the half angle;
- trammel: the bar is placed on the two guides and the dot is stepped along it; width and height are measured on a sweep of the whole turn;
- Scotch yoke: the crank vector is turned by a 2 by 2 rotation; the stroke is measured on a sweep;
- Oldham coupling: the disc centre is the crossing of the two slot lines (Cramer's rule); the circle is the widest gap between swept centres; trips per turn are counted as a winding number;
- a wanted size is found by bisection on the measured size.

Commands, from the repository root:

- `node topics/M06-double-slider-inversions/tests/content-reference.mjs` prints the reference.
- `node topics/M06-double-slider-inversions/tests/content-reference.mjs --check` compares it with `content-reference.json` (the unit test runs this).
- `node topics/M06-double-slider-inversions/tests/content-reference.mjs --write` rewrites `content-reference.json`. Do this only after changing a case on purpose, and change the same case in `content.ts`; the unit test fails if the two tables differ.

Every case is newly authored (chapter SSOT OI-14). The reference shows that the lesson's numbers follow from the stated geometry. It does not show that the geometry matches a cited source.

## Browser tests (Playwright, after a preview build)

- `e2e/doubleslider.spec.ts`: the Experiment.
- `e2e/plant.spec.ts`: the Plant station.
- `tests/scaffold/e2e/plant-visit-entry.spec.ts` (repository level): the station's Next leads to Solved problems.

There is no browser test for the five written sections yet. On 22 December 2026 no Playwright browser was installed on the authoring machine, so none of the browser tests was run for that change: BLOCKED, not passed.

## Not covered

Faculty review, source and rights intake, screen-reader checks, Firefox and WebKit, real devices, the print view.
