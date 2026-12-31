# G03 tests

No gate is claimed here and no result is recorded here: results belong in the evidence of a run.

## Where the expected values come from

- `reference.json`: the 21 G03 fixtures of `chapters/CH03-gears/reference/fixtures.json`, copied unchanged by `reference/make_reference_json.py`.
- `content-reference.json`: the numbers of the written sections, written by `reference/make_content_reference.py` from the chapter reference script. Every pair is compared there with a traced contact of two flanks, with the velocities of the two touching points and with a sampled count of pairs.
- Neither script uses the application model. Do not edit the two JSON files by hand; run `py topics/G03-contact-path-sliding/reference/<script>` from the repository root.

## Files

- `model.test.ts`: every fixture; the codes that have no fixture; what is withheld with interference; properties of any pair (tip circles at both ends, sliding as a relative velocity, counted pairs against the contact ratio, a reversed driver).
- `run.test.ts`: the run contract: equal to a direct model call, a stable identity, refusals.
- `view.test.ts`: printed figures against the fixtures; typed values and their messages; drawn teeth touch at every contact point; strip and curve; the sentences.
- `rig.test.tsx`: labels of the mesh drawing inside the stage and clear of one another at 270, 296 and 860 px. Text widths are estimates.
- `content.test.ts`: every marked answer against `content-reference.json`; the answers in words; the condition of each design rule; printed arithmetic worked out again; one reply for every slip; no reply contains the answer; language rules.
- `wrong-methods.test.tsx`: named wrong methods, each worked out from the printed question without the model, are refused by the marker and named by the reply; figures and terms beside the text they belong to.
- `e2e/experiment.spec.ts` and `e2e/sections.spec.ts`: browser tests. In a production build only the first test of `experiment.spec.ts` asserts anything (that the route is closed); the others return at once.

## Tolerances

Fixtures: the tolerance written in `reference.json`, with its floor times the natural scale (module, driver speed, or 1). Drawn teeth: within 0.006 module of a contact point, because an outline is a chain of short straight lines.
