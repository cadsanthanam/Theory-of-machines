# M09 — Chapter summary: mechanisms at work

Revision 0.1 | 18 December 2026 | Status: draft, preview only, nothing approved | Master v0.9 plus the master revision 0.10 clauses merged on 15 December 2026 | Reviewer: pending

Sole topic SSOT. The rules that govern it are in the [chapter SSOT](../../chapters/CH01-mechanisms-machines/SSOT.md) section 5A and 5A.1 (owner request of 18 December 2026). This file records what is built. It owns no equation, figure, model or station: those belong to M01 to M08 (chapter SSOT C0.4).

## 1. Scope

- Family Mechanisms, after M08. Prerequisites: M01 to M08 (all in the preview build). No model dependency, no model API, no asset.
- Objectives: LO1 recall the key idea and rule of each Chapter 1 topic; LO2 match each machine in the plant to the mechanism idea it shows. Estimated 45 minutes (a proposal).
- Excluded: any new explanation, definition, equation, number, figure, problem or marked assessment. The summary restates what the topics and their stations already say and links to them (CS4).
- Visualisation: Experiment surface `2d-only` (the tab links to the topic experiments; it draws nothing). Plant visit `3d-primary`, but only by playing the existing stations (CS3).

## 2. Single table

`summary.ts` holds one table, `rows`, one row per topic M01 to M08: title, objective (chapter SSOT section 6, `[Source]`), take-away (section 6, `[New]`), station number and name (PV8), experiment title, the station's own "arrive" line, the rule, one sentence of what the finished station shows, the machine, and which of the four written tabs the topic itself has. Every tab reads this table; nothing is typed twice. `tests/summary.test.ts` ties each row to its origin: the titles to `TOPICS.md`, the station names to the plant map, the "arrive" line to each station's export, each rule to the station equation or model that computes it (M05: the time ratio equals cutting crank angle over return crank angle, from `cslRun`), each "shows" sentence to the station's `learned` line, and the written-tab list to the topic's `Lab.tsx`.

## 3. Six tabs (each summarises the matching tabs of M01 to M08)

| Tab | What it shows | From |
|---|---|---|
| Overview | Chapter map: eight cards with take-away, link to the topic, link to its station; Walk the whole plant; objectives | Section 6 take-aways |
| Concepts | Per topic: what it explains, the rule, link to its Concepts where written; M01 adds its eight concept gists | Objectives, station equations; M01 `lesson.ts` |
| Experiment | Per topic: the experiment's title, take-away, links to the experiment and to its station, and whether the station shares the experiment's case (it does for M02, M04, M05, M07 and M08; M01, M03 and M06 keep their own, as `sharesCase` records and a test checks against each Try screen) | Each topic's experiment |
| Plant visit | The whole plant walk (section 4) | The eight stations |
| Solved problems | Per topic: M01's worked and practice problems with a link; the others "Not written yet in this topic" | Each topic's Lab |
| Assessment | "Match the machine to its idea" (section 5), then the list of each topic's own assessment (M01: 8 questions) | `rows`; M01 `lesson.ts` |
| Recap | One card per topic: key idea, rule, what the station shows; print | `rows` |

A tab a topic has not written says so in one line and links nowhere (chapter SSOT 5A.1, CS6 departure). Wording on every tab is marked draft, faculty review pending.

## 4. Plant walk

`Plant.tsx`, the manifest's `loadPlant`. A floor map of stations 1 to 8 (one row of eight numbers on a phone), a tick per station, one line "n of 8 stations done", the station heading, the station, and Previous and Next station. The place is the `station` query parameter (`?sub=plant&station=n`), or, without one, where the learner left it (module state `progress.ts`, so leaving by another tab and coming back resumes). Focus moves to the heading when the station changes. Each station is the component its topic's `loadPlant` opens, loaded lazily the first time it is shown and mounted alone; its state lives in its own session store, so a station is identical from the walk and from its topic (CS3), and the 2D Experiment keeps sharing it where it already did.

Ticks (`progress.ts`) read the station's own session through the same test the station uses for "What did you learn" (PV15): stations 1 to 4 and 6 to 8. The shaper (station 5) has no such line (built before PV15): it shows "Tried" once the crank has turned or a what-if was chosen. Resetting a station clears its tick.

Size: nothing is added to the entry and no asset is added. The walk's own code is a few kilobytes in its lazy chunk. The per-station cost in `verify-dist` is unchanged (preview build: all eight stations 0.96 to 1.61 MB gzip, cap 2 MiB, entry 126,531 bytes gzip of 250 KiB).

## 5. End check: Match the machine to its idea

Eight items in a fixed order that is not the chapter order (M05, M02, M07, M01, M08, M04, M03, M06). Each names a station, a machine and the station's "arrive" line, and offers the eight "what the station shows" sentences in chapter order as a list. A right choice gives one sentence: what the station shows and the rule. A wrong one says "Not that one", to look again and that retry is free. No score, no count, no timer, nothing stored (CS5, X7). Start again clears all answers. Not claimed: that the eight sentences are distinguishable for every learner (faculty review), or that a marked version is wanted (owner).

## 6. Not built, and open

- Faculty review of every sentence (OI-18); the take-away of M04 is the chapter's ("same chain, different fixed link"), while its station shows only the in-line stroke (OI-02), so the Recap shows both.
- Topic-owned take-aways and "Spot the mechanism" items (OI-18) as authored content in each topic SSOT; today the table is the single place.
- The master amendment for 53 entries and 318 routes (chapter SSOT 5A.1). The catalogue page lists M09 inside Mechanisms.
- Real-device frame rate (OI-12) of walking through several stations in one session (each station is unmounted before the next loads; not measured), screen readers, Firefox and WebKit.
- The home and sidebar "Virtual plant visit" entries still open station 1 and the map; the map links to the walk.
