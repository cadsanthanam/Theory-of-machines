# M02 tests

Status: draft topic, preview build only. These tests check that the code and the content agree with independent references. They are not a qualification and they approve nothing: source intake, faculty review, device and screen-reader checks and release stay BLOCKED (topic SSOT section 6). Never claim a PASS that was not run.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks |
|---|---|
| `mobility.test.ts` | The counting model against `reference-mobility.json` (the independent fixture ledger for cases F01 to F23) and against a separate ledger of single restrictions; relabelling, joint order and shared pins. |
| `station.test.ts`, `fixture-view.test.ts` | The Plant station's frames, hands, drag and part naming. |
| `content.test.ts` | The written sections. Every marked answer of the sixteen problems, and the counts quoted in the reading text, against `content-reference.json`; exact whole-number marking; feedback and hints that do not give the answer away; the learning map against the objectives in `topic.ts`; no assessment question on a mechanism the Experiment shows; no internal identifiers and no formula named after a person on learner screens; short sentences; drawings that match the counted mechanism. |
| `sections.test.tsx` | The six sections rendered through `Lab.tsx` (jsdom): no placeholder text, the draft note, worked steps, the practice flow, one assessment question at a time with answers kept when the learner leaves and returns, and the Recap. |

Run only this topic:

```
npx --no-install vitest run topics/M02-mobility-mechanisms
```

## Independent reference for the written problems

`reference.mjs` is a plain Node script. It does not import `model.ts` or any other production file. It holds its own hand-typed list of parts and joints for each problem and reaches every answer three ways: the values written by hand, the loop rule M = (joint freedoms) − 3 × (joints − links + 1), and a ledger that removes one restriction at a time. The three must agree or the script fails.

```
node topics/M02-mobility-mechanisms/tests/reference.mjs --check   # recompute and compare with content-reference.json
node topics/M02-mobility-mechanisms/tests/reference.mjs --write   # rewrite content-reference.json after a deliberate content change
```

`content.test.ts` runs the `--check` form itself, so a stale `content-reference.json` fails the unit tests. When a problem changes, change the script's own list by hand first; never copy numbers from the production model into it.

## Browser tests (Playwright, `e2e/`)

`mobility.spec.ts`, `plant.spec.ts` and `plant-drag.spec.ts` cover the Experiment and the Plant station. There is no browser spec for the written sections yet.

Browser tests need a preview build and installed Playwright browsers. On 22 December 2026 they were not run for this change because no Playwright browsers were installed on the authoring machine: BLOCKED, not passed. The shared spec `tests/scaffold/e2e/plant-visit-entry.spec.ts` was edited (the M02 station now ends at "Next: Solved problems") and is likewise not run.

Hand check, not a test run: on 22 December 2026 the three rules of the shared accessibility sweep (axe, targets of at least 44 px, no sideways scrolling) were measured by script in a Chromium browser pane on the five written sections, with every panel open and every question visited, at 320, 390 and 1366 px in light and dark. Nothing was found after one fix (the choice options). This does not replace the spec, which must still be run in Chromium, Firefox and WebKit.
