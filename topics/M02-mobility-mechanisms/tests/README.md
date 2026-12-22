# M02 tests

Status: draft topic, preview build only. These tests check that the code and the content agree with references that are kept apart from the production code. How far each reference is independent is stated below; do not read more into it. They are not a qualification and they approve nothing: source intake, faculty review, device and screen-reader checks and release stay BLOCKED (topic SSOT section 6). Never claim a PASS that was not run.

## Unit tests (Vitest, run by `npm run test`)

| File | What it checks |
|---|---|
| `mobility.test.ts` | The counting model against `reference-mobility.json` (the independent fixture ledger for cases F01 to F23) and against a separate ledger of single restrictions; relabelling, joint order and shared pins. |
| `station.test.ts`, `fixture-view.test.ts` | The Plant station's frames, hands, drag and part naming; the name of the count once, beside the equation; part names equal to the lesson's. |
| `content.test.ts` | The written sections. Every marked answer of the sixteen problems, and the five counts quoted in the reading text, against `content-reference.json` (a number for a count, a short key for a choice); the links on each joint against the reference; what each problem says can move, against the rank route on the reference's geometry and on the lesson's own drawing; a whitelist of the numbers stated in steps, explanations, hints and slips; exact whole-number marking; feedback and hints that do not give the answer away, and assessment hints that do not sort the joints; every wrong option with its own feedback naming the mistake; stems and options that do not give the answer away; every slip reachable; the learning map against the objectives in `topic.ts`; no assessment question on a mechanism the Experiment shows; no internal identifiers; the name "Kutzbach criterion" once in Concepts and once in the glossary, after the words "mobility count" (a working decision, provisional until faculty ratify it); words explained before they are used; short sentences; drawings that match the counted mechanism; every added style rule scoped to the written sections. |
| `sections.test.tsx` | The six sections rendered through `Lab.tsx` (jsdom): no placeholder text, the draft note, worked steps, the practice flow, one assessment question at a time with answers kept when the learner leaves and returns, the Recap; a hint that stays open through edits, credit kept through an edit of spaces only and withdrawn by a real change, focus on the heading of a new question, the mark tied to a choice and its options, reveal buttons as `aria-expanded` toggles. |

Run only this topic:

```
npx --no-install vitest run topics/M02-mobility-mechanisms
```

## Reference for the written problems, and how far it is independent

`reference.mjs` is a plain Node script. It does not import `model.ts` or any other production file. It holds its own hand-typed parts, joints and joint positions for each problem. It uses three routes:

1. Hand: every count typed as a literal.
2. Ledger: the counting rule applied by the script to its own list. This is the same rule as the production model, typed a second time. It catches a wrong case, a wrong incidence or a typing slip. It cannot catch an error in the rule itself.
3. Rank: a different method that never uses the counting formula. Each joint becomes equations on the small motions of the parts it joins; the rank is found by elimination; freedoms = 3 × moving parts − rank. The same elimination says which parts can move.

Routes 1 and 2 must agree on every count. Route 3 must equal the counted mobility for ordinary geometry and must differ for the mechanisms marked special (the repeated guide, the three pins in one line, and the repeated bar of the reading text).

What this does and does not establish:

- Mobility, the meaning of the number and the choices about real motion rest on two different methods.
- The numbers of links and joints rest on two typings of one rule, not on two methods.
- A choice is matched by a short key ("inputs:1", "moves:disk"). The sentence the learner reads is not judged by the script.
- Route 3 is a first-order calculation at one pose. It does not follow a motion through its range.
- The reading text is checked only for the five counts it quotes.

```
node topics/M02-mobility-mechanisms/tests/reference.mjs --check    # recompute and compare with content-reference.json
node topics/M02-mobility-mechanisms/tests/reference.mjs --write    # rewrite content-reference.json after a deliberate content change
node topics/M02-mobility-mechanisms/tests/reference.mjs --motion   # read mechanisms as JSON on stdin and print what can move (rank route only)
```

`content.test.ts` runs the `--check` form itself, so a stale `content-reference.json` fails the unit tests. It uses `--motion` to put the lesson's drawn geometry through the rank route. When a problem changes, change the script's own list by hand first; never copy numbers from the production model into it.

## Browser tests (Playwright, `e2e/`)

`mobility.spec.ts`, `plant.spec.ts` and `plant-drag.spec.ts` cover the Experiment and the Plant station. `written.spec.ts` covers a small part of the written sections: the name of the count, the feedback on a wrong option, and the size of the options.

Browser tests need a preview build and installed Playwright browsers. On 22 December 2026, for revision 0.3.2-sections, a preview build passed on Chromium only: the M02 specs (22 tests), the shared accessibility sweep (six width and theme passes over every section, and the pass over stations M01 to M04), the M02 tests of `plant-parts.spec.ts` and the Next-link test of `plant-visit-entry.spec.ts`. Firefox, WebKit, real devices and screen readers: not run. For the revisions before it no browser test was run (no browsers were installed on that machine).

### Manual look at the accessibility rules (not a test run, not a PASS)

This is a record of a look by hand. It is not the shared spec, it was not run by Playwright, and it must not be counted as a browser test result.

- When and on what: 22 December 2026, a preview build of the working tree that was then committed as c3db9d0, in the Chromium browser pane of the authoring tool only.
- What was measured, by a script typed into the page: the three rules of the shared sweep (axe-core run on the page, visible buttons, links, inputs and summaries at least 44 × 44 px, no sideways scrolling) at 320, 390 and 1366 px wide, in light and dark. Twenty states at each: the six sections as opened; the five written ones with every panel open; Solved problems with all steps, hints, answers, feedback and solutions shown; each of the eight questions after a wrong check with its hint open.
- What it found: nothing in those states. An earlier look the same day found the choice options too small (13 × 44 px); that was fixed the same day.
- What was not measured: Firefox and WebKit; a screen reader; keyboard-only use from start to finish; focus order; zoom and text spacing; real phones; the print layout; states the script did not open (for example a right answer, or a question left half answered). The axe-core copy was served from `node_modules` by a scratch server, not through the project's test fixture.
