# M05 tests

Draft topic, preview only. A passing test here is not a qualification result; the gates in the topic SSOT section 6 stay BLOCKED. Never record a result that was not executed.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks |
|---|---|
| `model.test.ts` | `model.ts` against the independent rows in `reference-csl.json` (F-C0 to F-C5, F-C8), closure residuals, phase labels, rejected inputs, the pilot preset |
| `content.test.ts` | every marked answer in `content.ts` and every example sentence in `lesson.ts` against `content-reference.json`; marking of right answers; every named slip refused by the marker; a reply for each wrong option; the objective map; the copy rules; choice questions that do not repeat the reading text |
| `content-statements.test.ts` | every number in every worked step and explanation; every printed sum reworked from its printed numbers; every formula statement in the text evaluated for two reference cases; wrong signs and inverted formulas are caught |
| `reading.test.tsx` | the Concepts page rendered to static markup: "Think first" before the ideas that answer it, and the crank pin B labelled at both turn-back positions |
| `station.test.ts` | the teaching loop of station 5: question, guess, outcome, reason, equation and learned line for all 81 cases against a separate sweep of the ram position |
| `geometry.test.ts`, `shaper-view.test.ts`, `part-looks.test.ts`, `parts-store.test.ts`, `what-if.test.ts` | the Plant station's code-built parts, camera, looks, shared session and the 81 what-if cases |

## Independent references

- `reference-csl.json`: cross-check rows for the model, computed in Python and recorded on branch `authoring/m05`.
- `content-reference.mjs` and `content-reference.json`: the answers of problems M05-P011 to M05-P020, and the stroke of the Experiment's shaper with the rail at three heights. The script uses only Node built-ins and does not import the production model. Regenerate with `node topics/M05-quick-return-mechanisms/tests/content-reference.mjs > topics/M05-quick-return-mechanisms/tests/content-reference.json`; verify with the same command and `--check`. Change a given in `content.ts` and in the script together, then regenerate.

Both are independent calculations, not human review.

## Browser specs (Playwright, need a preview build)

`e2e/shaper.spec.ts` (Experiment and the five written sections), `e2e/direction.spec.ts` (turning sense), `e2e/plant.spec.ts` (Plant station). Run one with `npx --no-install playwright test <spec> --project=chromium` after `npm run build` in preview mode. All three were run on Chromium on 22 December 2026 (31 tests: Experiment and written sections 10, direction 1, Plant station 20). Set `TOMM_E2E_PORT` when port 4173 is in use. Firefox and WebKit: not run.
