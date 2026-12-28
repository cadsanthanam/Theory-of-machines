# D07 qualification

Unreviewed draft tests of an unreviewed draft topic. None is a gate pass.

| File | What it checks |
|---|---|
| `model.test.ts` | `model.ts` against the 41 fixtures of `../draft/fixtures.json`, its states, properties and input rules |
| `run.test.ts` | the run adapter |
| `view.test.ts` | what the screens print and draw, and the marking of a drawing and its reading |
| `content.test.ts` | the problems, the written pages, their numbers against the fixtures, and the replies |
| `rig.test.tsx` | the screens in jsdom: the three activities, what waits for a guess, the lab cases and their link, the drawing kit |
| `e2e/` | two browser specs (Playwright). D07 is not in any build, so they run only on a temporary preview build that admits it |

Unit tests, from the repository root: `npx vitest run topics/D07-rotating-mass-balance-one-plane/tests`. The fixtures come from `../reference/`, which shares no code with the application.
