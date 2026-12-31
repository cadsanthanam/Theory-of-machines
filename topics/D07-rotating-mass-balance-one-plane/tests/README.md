# D07 qualification

Unreviewed draft tests of an unreviewed draft topic. None is a gate pass.

| File | What it checks |
|---|---|
| `model.test.ts` | `model.ts` against the 41 fixtures of `../draft/fixtures.json`, its states, properties and input rules |
| `run.test.ts` | the run adapter |
| `view.test.ts` | what the screens print and draw, the marking of a drawing and its reading, and the places of the labels of a drawing |
| `content.test.ts` | the problems, the written pages, their numbers against the fixtures, and the replies |
| `rig.test.tsx` | the screens in jsdom: the three activities, what waits for a guess, the lab cases and their link, the drawing kit, the order of the Concepts page, where a pointer falls on a drawing and what a press on it does |
| `e2e/` | two browser specs (Playwright), with drags in a row on the disc and on the drawing surface and checks that labels do not cover each other. D07 is not in any build, so they run only on a temporary preview build that admits it; on any other build they return at once and count as passed |

Unit tests, from the repository root: `npx vitest run topics/D07-rotating-mass-balance-one-plane/tests`. The fixtures come from `../reference/`, which shares no code with the application.
