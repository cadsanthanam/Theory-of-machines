# G04 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 47 G04 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections, written by `reference/make_content_reference.py` from the chapter reference script, with a second method for each kind of number.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G04-interference-minimum-teeth/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes that have no fixture; properties of any pair (largest tip circles through the projected feet of the line of action, agreement with G03, swapped gears, another module); the formula for the fewest teeth against a check of the whole pair; the rack as the limit of a large wheel.
- `run.test.ts`: the run contract: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed figures against the fixtures; typed values and their messages; the drawn tip stands on the line of action and touches the other tooth when there is no interference; the rack; the sentences.
- `rig.test.tsx`: labels of the drawings inside the stage and clear of one another at 270, 296 and 860 px. Text widths are estimates.
- `content.test.ts`: every marked answer and the table against `content-reference.json`; the answers in words; printed arithmetic worked out again; one reply for every slip; no reply contains the answer; language rules, among them that 17 never stands without its condition.
- `wrong-methods.test.ts`: wrong methods worked out from the printed questions without a model, each refused; agreement with G03 at the limit; sentences and conditions repaired after the independent review.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.

## Tolerances

Fixtures: the tolerance written in `reference.json`, with its floor times the module for lengths. Tooth counts are exact. Drawn teeth: within 0.006 module of the tip crossing, because an outline is a chain of short straight lines.
