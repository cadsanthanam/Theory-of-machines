# Plant walk plan: all eight stations in one window

Status: proposal of 18 December 2026 for owner decision. Non-normative: it changes no SSOT, gate, approval or code. It plans the next step after the chapter summary topic M09 (pull request 65, open when this was written, head `4fa9f99`). Draft, preview only, faculty review pending.

Tags as in the chapter SSOT, plus three used here: `[Repo]` read from the repository (M09 files from pull request 65 head `4fa9f99`, everything else from `development` `b4ad687`), `[Measured]` taken from a preview build of `4fa9f99` made in this session (`TOMM_BUILD_MODE=preview npm run build`, gzip sizes from `scripts/verify-dist.mjs`), `[Arithmetic]` worked out from those numbers, `[Proposal]` a design choice of this plan, `[Unsourced]` a number or statement with no source in the repository or a measurement, `[Verify]` must be checked in a spike or on a device before anyone relies on it.

## 1. The ask, and the gap

The owner asked (18 December 2026) for the Plant visit as a single walk-through with all plant visit items in a single window, giving the learner the experience of a wholesome virtual plant visit, not a floor map that opens separate stations.

What pull request 65 does today `[Repo]`: the M09 Plant visit tab shows a floor map of eight stops, one line of progress, a station heading, **one** station mounted at a time, and Previous / Next links. Each station is the component its own topic opens (CS3), so each brings its own page layout, its own WebGL canvas and its own links. Moving from station to station is a route change: the old canvas is destroyed, a "Loading station n…" line shows, a new canvas starts. That is eight pages behind one address, with a map on top. It is correct for CS3 ("no second build") and it is the cheapest way to combine the visits. It is not the experience the owner describes.

The gap, in four points:

1. **No continuity.** Nothing carries from one station to the next: the canvas is rebuilt, the layout re-flows, there is no arrival or departure.
2. **A map is the main way to move.** The owner wants to be taken through the plant, with the map as an orientation aid, not the front door.
3. **Several windows' worth of page.** Each station is a scrolling page: stage, outcome line, learned line, count panel, controls row, More. Eight of those under a map is not one window.
4. **Load is per page, not per journey.** Each station was budgeted as one separate 2 MiB visit (AM-10). A journey through all eight is about 2.7 times one 2 MiB cap (section 5.3). The rules never said how a journey is counted. That needs an owner decision.

## 2. What the repository says today (facts this plan stands on)

| Fact | Source |
|---|---|
| Every station renders `PlantVisitShell`, which owns its own `<Canvas>` (lazy `PlantStage`), its own fallback rung state, and its own page layout (instruction line, stage, floating panel, outcome, learned line, count panel, control row, More) | `[Repo]` `src/shared/plant/PlantVisit.tsx`, `PlantStage.tsx`, each `topics/M0n/Plant.tsx` |
| The room behind each machine is **one rendered picture** (plate, 1800 × 1500 jpg) made for that station's fixed camera; it only fits the home camera. Away from home the room gives way to plain grey | `[Repo]` `stageParts.tsx` `Backdrop`, chapter SSOT PV4 |
| Each station has its own light map (`.hdr`) rendered from its own room. Rooms share one building, windows and sun; the cameras differ | `[Repo]` `engineView.ts` header, `assets/src/README.md` |
| Stage is a fixed 16:10 box on every station; scene width is fixed so the machine keeps its size | `[Repo]` `PlantVisit.tsx`, `engineView.ts` `halfTan` |
| Station state lives in module stores (`engineSession`, …), not in React, so remounting loses nothing | `[Repo]` `progress.ts`, each `plantStore.ts` |
| A tick is "this station's own *What did you learn* line was reached" (PV15). Station 5 (shaper) predates PV15 and has no such line, so it ticks as "Tried" | `[Repo]` `topics/M09-chapter-summary/progress.ts` |
| Station 1 (M01) draws the station 4 engine, so it adds no files | `[Repo]` `STATION_ASSETS` in `verify-dist.mjs` |
| The only exits inside each station are three links: "Open the 2D experiment", "All plant stations", "Next: Solved problems". The walk therefore currently lets the learner fall out of the walk | `[Repo]` each `Plant.tsx` |
| The fallback ladder is chosen per station mount (Full, Lighter, Still images) from `webgl2Available()` and a measured frame check | `[Repo]` `rungs.ts`, `PlantVisit.tsx` |
| Reduced motion must give a cut, never a transition (PV4). No free walking, avatar or panning (PV4); a short optional camera transition after explicit navigation is allowed | `[Repo]` chapter SSOT PV4 |
| Stations load lazily and separately; "a shared floor or bay shell is optional" (PV10). One station selector is "sufficient"; "a fully modelled factory is not required" (PV1). Full workshop scenery is deferred (R6) | `[Repo]` chapter SSOT |
| CS3: the walk "adds no machine, asset, model, what-if or camera path of its own, and a station behaves identically whether opened from its topic or from the walk". CS4: no new content, the page states no fact of its own | `[Repo]` chapter SSOT 5A |

### 2.1 Sizes `[Measured]`

Preview build of `4fa9f99`: entry 126,532 B gzip (cap 250 KiB); all lazy JS and CSS 447,100 B gzip; `gzipStations` (verify-dist's per-station figure, shared code counted in full, plus the shared `studio.hdr`, plus the station's own files): M01 1,450,957, M02 1,609,090, M03 1,279,806, M04 1,450,957, M05 1,429,146, M06 1,019,469, M07 1,032,032, M08 961,996 B; cap 2,097,152 B.

Station files alone (gzip each file; the `.jpg` maps gain nothing from gzip) `[Measured]`:

| Station files | Bytes | What is in them |
|---|---|---|
| M02 fixture bay | 1,113,117 | plate, light map, table glb, two 2048² maps |
| M03 beam engine | 784,626 | plate, light map, casting glb, two 1536² maps |
| M04 engine (also M01) | 957,026 | same kinds |
| M05 shaper | 931,543 | same kinds, 2048² maps |
| M06 drive line | 528,705 | same kinds |
| M07 toggle clamp | 540,456 | same kinds |
| M08 wiper pivot | 470,982 | same kinds |
| **All distinct stations** | **5,326,455** | |

The shared 3D code is mostly one 248,275 B chunk (three.js) plus a 20,958 B look-around chunk and small shell chunks `[Measured]`. `verify-dist` counts all 447,100 B of lazy code in every station figure, which overstates what a walk loads. The real code a walk loads has not been captured from the network `[Verify]`.

Decoded texture memory is not measured. By arithmetic only (RGBA8, full mip chain, no GPU compression, three.js default) `[Arithmetic]`: a plate is about 14 MB, a 1536² map about 12.6 MB, a 2048² map about 22.4 MB, so one station is about 40 MB (M03, M04, M06, M07, M08) or 59 MB (M02, M05), and all seven distinct stations resident would be about 316 MB. That is the reason section 5.4 unloads behind the learner.

## 3. The shape of the single window: three options

| | Option | What the learner gets | Cost and risk | Verdict |
|---|---|---|---|---|
| O1 | **Cut-through.** One persistent frame; the station swaps inside it with a cross-dissolve | One window, but eight rooms in a slideshow | Smallest. No new assets. Still feels like pages | Floor, not target |
| O2 | **Guided walk.** One persistent window with fixed chrome and a fixed stage; arriving and leaving a station is a short "step through" transition (the old room pushes in and dissolves, the next room settles); one route strip shows where you are; the station's own scene is unchanged | A continuous visit: you are taken from room to room in one frame, with no layout jump and no page change | Medium. Reuses every station. Needs a walk-aware station layout, a load and unload policy, a transition. No new rendering approach | **Recommended** |
| O3 | **One world.** One 3D scene with all eight bays and a camera that moves continuously along a floor | The truest walk | Replaces eight rendered plates with a baked whole-plant room; breaks PV4 (no free walking) unless guided; breaks CS3 (a second build of the stations' surroundings); R6 says full workshop scenery is deferred; cannot meet the 2 MiB reading without streaming; every station's camera, light map and labels must be redone | Not now. Revisit only if the owner wants it after O2 is on a device |

O2 has two optional steps that raise the feeling of a walk without leaving O2: a rendered corridor strip between stations (section 4.2, tier T2) and one persistent canvas (section 5.5). Both are separate pull requests behind a measurement.

## 4. Experience design (O2)

### 4.1 The window `[Proposal]`

One region, always the same size and place, in the M09 Plant visit tab. Top to bottom:

1. **Route strip** (one row). Eight stops with a tick on each finished one, the current stop marked, and "Station 4 of 8: Engine and pump house". Every stop is a button: free roam is always one tap away. On a phone the strip becomes "‹ 4 of 8 ›" plus a "Stations" list that opens over the stage.
2. **Stage** (16:10, as every station today). The only large thing on the screen. The station's floating choice panel stays over it (movable and hideable, as built).
3. **One line** under the stage: the station's own *arrive* sentence before the first action, then its outcome sentence. These already exist, they are not new content.
4. **Console row**: Play/Pause, Reset, Labels, Look around (all the station's own), and the walk's Back and Continue.

What moves out of the page flow: the "What did you learn" line and the count panel ("Show the stroke", and the like). Today they sit under the controls and push the page down. In the walk they open as a drawer over the lower part of the stage, closed by default, and open by themselves when the station reaches that step. That is what keeps the whole visit in one window.

Target: at 1920 × 1080 and at 1366 × 768 `[Proposal, the owner's device is unknown: the Windows app was named once]` the route strip, stage, one text line and the console row fit without scrolling, with the drawer open. A phone portrait fits the stage and the console without scrolling the stage out of view; the drawer is a sheet.

### 4.2 Moving between stations `[Proposal]`

Triggers: Continue, Back, a stop on the route strip, a deep link `?sub=plant&station=n` (kept, section 5.7). No auto-advance, ever: the learner sets the pace.

The transition, in three tiers. The learner never waits on tier choice: each tier works without the next.

| Tier | What it is | Assets | Verdict |
|---|---|---|---|
| T0 | Cut (reduced motion, no WebGL, slow link, or the learner's choice in More) | none | Always available (PV4) |
| T1 | **Step through.** The stage freezes on the last frame of the old station, pushes in about 8 percent and fades while the new station's first frame is ready underneath, which then settles from the same scale. About 0.8 s. The caption line shows the old station's take-away and the next station's name (below) | none | **Recommended first** |
| T2 | **Corridor.** A rendered strip of the building between two stations pans past for about 1.5 s | One strip per leg, about 100 to 200 KB each `[Unsourced estimate from plate sizes]`, seven legs; the strip is loaded with the destination station or on idle | Optional, after T1 is on a device; needs owner approval because R6 defers workshop scenery |

Timings are proposals for a trial with a few learners, not measured values. If the destination is not ready when T1 ends, the frozen frame stays with a quiet "Loading station n…" status (never a blank stage); on a failed load the learner stays where they are and Try again is offered (section 6).

The caption in T1 uses **only existing sentences** (CS4): "You saw: {the station's `shows` sentence}. Next: {the next station's name}." Both strings already exist in `topics/M09-chapter-summary/summary.ts` `[Repo]` and are tested against their origins there. No new bridging text is proposed, because a bridge sentence would be new content that faculty have not reviewed.

### 4.3 Continuity of scene

What makes eight rooms feel like one building, with no new rendering:

- **Same building language.** The rooms already share building, windows and sun `[Repo]`. The two plates read for this plan (M04, M05) also show the same floor, yellow floor tape and a dashed white centre line `[Verify on the other six]`. The route strip and the transition can use that line as the visual "path".
- **Fixed chrome.** The strip, stage frame, text line and console never move, so only the room changes.
- **Light carries over.** The incoming room's light map cross-fades from the outgoing one over the same 0.8 s, so the metal does not jump (section 5.5, persistent canvas, makes this exact; with per-station canvases it is a dissolve).
- **The learner's state carries over.** The chosen fallback rung and the Labels switch stay for the whole visit (section 5.2).
- **Home view on arrival.** Look around is switched off at each arrival `[Repo, behaviour already]`; the camera cannot carry into the next room because plates only fit the home camera.

### 4.4 Guided order and free roam

- **Guided by default.** Entering the walk starts at the learner's place (resumed) or Station 1. Continue is always the primary button and goes in chapter order 1 to 8 (PV1). After the station's *What did you learn* line shows, Continue is visually emphasised. It is never disabled before that (PV2: never gate).
- **Free roam always.** Any stop on the strip opens that station. There are no locks, no required order, no timer.
- **Resume.** The place is kept for the page session as in pull request 65 `[Repo]`. Across a reload it is not kept; whether to keep it is an owner question (section 10), because it touches the master's record rules `[Verify master E1/E2]`.
- **Done is quiet.** Ticks and one line "n of 8 stations done" only (X6, CS7: no dashboard, no score, no certificate).

### 4.5 Start and finish `[Proposal]`

- **Start.** A first frame before Station 1 with the one sentence "The whole plant in one visit" and a Start button, over the Station 1 room (no new plate). It also carries the "Skip the visit" link the plan already has. It costs nothing new to load because the Station 1 files are what Start requests.
- **Finish.** After Station 8: "Plant visit done: n of 8 stations done" with two links, **Match the machine to its idea** (the unmarked end check already built in M09, CS5) and **Back to any station**. The optional visit report (PV8) stays closed by default and is outside this plan.

### 4.6 Narration and text budget

The owner has twice asked for less text (17 December 2026). In the walk, persistent text is limited to:

| Element | Text | Source |
|---|---|---|
| Route strip | "Station 4 of 8: Engine and pump house" | `rows` in `summary.ts` `[Repo]` |
| Line under the stage | The station's arrive sentence, then its outcome sentence | each station `[Repo]` |
| Floating panel and drawer | Exactly what each station shows today | each station `[Repo]` |
| T1 caption (about 0.8 s, also announced) | "You saw: … Next: …" from two existing strings | `summary.ts` `[Repo]` |

No voice-over, no tour pop-ups, no tutorial overlay `[Proposal]`: voice is a new asset class, needs captions, language and review, and is not in any SSOT.

### 4.7 The teaching loop (PV15) in a continuous visit

PV15 stays station-owned and unchanged: arrive, optional unmarked guess, one action, model outcome, reason with equation on request, *What did you learn* line. The walk adds only the rhythm around it:

1. Arrive (T1 settles), the arrive sentence shows.
2. The station's loop runs. The drawer opens on its own at the learned step.
3. The learned line shows: the tick appears, Continue is emphasised.
4. Continue, or any stop.

**Station 5 is the one station without PV15** `[Repo]`, so the walk has a mismatch in the middle: no learned line, a "Tried" tick. The grand plan already lists its upgrade (row D) for after the pattern is approved. For a continuous visit it should be done before the walk ships (section 11, PR W4).

Order of the visit is the chapter order. Why this order teaches well (parts and joints, counting freedom, four-bar, slider-crank, its inversions, double sliders, special linkages, synthesis) is a faculty question: the repository records the order (PV1) but no argument for it `[Unsourced]`; faculty should confirm or reorder (section 10).

## 5. Technical plan

### 5.1 What pull request 65 gives us (reuse)

| Reuse as is | Where |
|---|---|
| The table of eight rows (names, take-aways, arrive and shows sentences) | `summary.ts` |
| Ticks read from each station's own session, with the Tried rule for station 5; `subscribeAll` | `progress.ts` |
| Lazy loaders for the eight station components and the place memory | `Plant.tsx`, `progress.ts` |
| URL contract `?sub=plant&station=n` and focus-to-heading on change | `Plant.tsx` |
| Route registration, catalogue counts, topic scaffolding, tests that count topics and routes | PR 65 files outside `topics/M09` |
| The unmarked end check as the finish link | `Lab.tsx` |
| Unit tests tying every sentence to its origin | `tests/summary.test.ts` |

What is replaced: the floor map (`.walk-map`) becomes the route strip; the page-level heading, the "Loading…" fallback and the page-bottom Previous/Next links become the window chrome; `Plant.tsx` becomes the walk shell.

### 5.2 What must change in shared and station code

1. **A walk context** (`src/shared/plant/walkContext.ts`, no three.js): `{ embedded: true, rung, setRung, labels, go(n), next, previous }` or nothing when a station is opened on its own. A station reads it; without it, it behaves exactly as today. This keeps CS3's "behaves identically" true for the model, the choices, the records and the outcome, while the chrome differs (section 10 asks the owner to confirm that reading of CS3).
2. **Station exits** (one small shared component, used in all eight `Plant.tsx`): "Next: Solved problems", "All plant stations" and "Open the 2D experiment" render as today standalone. In the walk "Next: Solved problems" is replaced by Continue and the other two move into More, so the learner does not fall out of the walk by accident.
3. **Walk-aware layout** (shared `StationLayout` with slots: stage, panel, line, drawer, console): the eight `Plant.tsx` files hand their existing nodes to the slots instead of composing the page themselves. Today the eight files are 92 to 107 lines each `[Repo]` and share most of the structure. This is the largest change of the plan, about 30 to 50 changed lines per station `[Unsourced estimate]`.
4. **`PlantVisitShell` reads the walk's rung** so that a step-down at station 2 starts station 3 on the Lighter rung (the ladder is today per mount), and exposes `onFirstFrame` so the walk knows when the new room is painted `[Verify: a new callback in PlantStage]`.
5. **Last-frame handover** for T1: the shell exposes `snapshot()`. Reading a WebGL canvas after the frame has been presented returns a blank image unless it is read in the same task as the render, or the context was created with `preserveDrawingBuffer`. The reliable way, a forced `gl.render` then `toBlob` in the same task, is `[Verify]` in the spike. If it fails, the fallback is to keep the old station mounted and hidden for about 1 s (two WebGL contexts alive at once; the desktop context limit is not recorded in the repository `[Verify]`).
6. **A poster rung** has no canvas to snapshot: it uses a plain CSS dissolve of the DOM, same timing.

### 5.3 Loading, and how the 2 MiB cap is counted for a walk

Facts `[Measured]` and `[Arithmetic]`:

- A full walk downloads all seven distinct station file sets: **5,326,455 B** plus shared code (0.3 to 0.45 MB) = 5.2 to 5.5 MiB, about 2.5 to 2.7 times 2 MiB. M01 re-uses the engine files, so it adds nothing.
- Opening the walk costs shared code plus Station 1: 957,026 B of files, within the cap.
- Any two neighbouring stations in the walk, files only: 1→2 2.07 MB, 2→3 1.90, 3→4 1.74, 4→5 1.89, 5→6 1.46, 6→7 1.07, 7→8 1.01. With 0.447 MB of code counted in full (the verify-dist reading), 1→2, 2→3, 3→4 and 4→5 are 2.09 to 2.40 MiB: **over 2 MiB if two stations count together**.
- Download time on a link of the stated speed, arithmetic only, files only: Station 2 (largest) 0.9 s at 10 Mbit/s, 4.5 s at 2 Mbit/s; the smallest (M08) 0.4 s and 1.9 s. The speeds are scenarios, not measured user conditions `[Unsourced]`.

Policy `[Proposal]`:

1. **Per-arrival rule.** Opening the walk or arriving at a station costs at most 2 MiB by the verify-dist count (no change to the cap or to what is measured today).
2. **Prefetch the next station only**, in the background, at low priority, after the current station's first frame is shown and the page has been idle (or earlier if Continue gets focus). Prefetch is code (`import()`) plus the station's file URLs through `fetch` or `<link rel="prefetch">`; the URLs come from a tiny exported list per station, because the hashed URLs are only known where the station imports them with `?url`.
3. **No prefetch** when the Save-Data hint is on, when the rung is Still images, or when the learner is offline. Whether `navigator.connection.saveData` is available on the learner's browsers is `[Verify]`; the decision is a pure function so it can be tested without a browser.
4. **Never more than one station resident** in memory (section 5.4). Prefetch warms the HTTP cache only, so it holds no GPU memory.
5. **A new verify-dist check** reports `walk.firstOpen` (code plus Station 1), `walk.stepMax` (largest single arrival) and `walk.pairMax` (largest current plus prefetched neighbour), and fails only on the first two. `pairMax` is reported and is exceeded today by four pairs; whether it may exceed 2 MiB is an owner decision (section 10). Options for the owner: (a) allow it, because prefetch is background and never in memory together; (b) forbid it and cut the heaviest stations (the 2048² maps of M02 and M05 and the ORM maps are the biggest files; the gain from shrinking them is not measured `[Verify]`); (c) forbid prefetch and accept a wait at each arrival, hidden by T1.

### 5.4 Memory lifecycle

- On leaving a station: dispose its canvas, drop its textures from the three.js loader cache, then free the context. The repository does not record whether leaving a station frees all of this today `[Verify]`. It matters because the walk revisits stations (1 to 8 and back) and a leak would show only there.
- Test hook: `data-textures` and `data-geometries` on the canvas from `renderer.info.memory`, in the same way `data-view`, `data-shadows` and `data-environment` are exposed today `[Repo]`; the e2e walks 1 to 8 and back and asserts the counts return to their level at Station 1 (section 8).
- Frame budget: the existing rung check (30 fps median, PV9) runs per station while it plays; its verdict persists across the walk (section 5.2, item 4).

### 5.5 One persistent canvas: a measured decision, not a starting point

Today every arrival builds a WebGL context, compiles shaders, builds a PMREM environment from the station's `.hdr` and uploads the textures. A persistent canvas would keep one context for the whole visit, hand the scene child and the setting (light map, sun) to it per station and cross-fade the environment. It makes the light carry-over exact, removes context churn and removes the snapshot problem of section 5.2, item 5.

It is a large change to `PlantVisitShell`, `PlantStage` and every `PlantScene` (the R3F reconciler does not inherit React context from outside the Canvas; the repo already re-provides `RungContext` for that reason `[Repo]`) and it is not needed if T1 is smooth. **Decision rule:** build it only if the spike (section 11, PR W0) measures an arrival (click to first painted frame) slower than 1.0 s on the reference laptop with a warm cache, or a visible hitch at the end of T1, or context loss on repeated walks. Until then it is not planned.

### 5.6 What is not touched

The models, the station logic, every station's `station.ts`, the rendered plates, the casting files, the light maps, the picking, the floating panel, Look around, the 2D Experiment sharing (M02 and M07 share the handle with the 2D page through their sessions) `[Repo]`. No new runtime dependency.

### 5.7 State and address

- `?sub=plant&station=n` is kept. Travel pushes a history entry (Back and Forward walk the stations); resuming without a parameter replaces. `[Proposal]`: the owner may prefer Back to leave the walk (section 10).
- A bad `station` value falls back to Station 1 as in PR 65 `[Repo]`.
- The walk's own record is the eight sessions and one place; no second store (CS3).

## 6. Fallbacks

| Situation | What happens |
|---|---|
| No WebGL 2 | Poster rung on every station: still images, the live schematic, the same choices and outcomes (PV9). The walk is the same window: route strip, text line, console; arrival is a CSS dissolve. One quiet line says why (the existing notice) |
| Slow device | The existing measured step down to Lighter applies and then persists for the visit; the learner can change quality in More at any time |
| Phone, portrait | One column. Strip collapses to "‹ 4 of 8 ›" with a Stations sheet; stage on top; panel below the stage (as the stations do today); drawer is a sheet; Look around off by default; Move and Hide absent on a phone as PV3 says |
| Phone, landscape | Stage and console side by side where the width allows `[Proposal, to test]` |
| Slow or lost network at arrival | Frozen last frame with "Loading station n…" status; after a failure the learner stays at the current station and sees Try again; the poster rung of the destination still loads without 3D |
| Lost WebGL context | Existing behaviour: step to Still images and say so; ticks and state are kept (stores are outside React) |
| Prefetch fails | Nothing visible; the station loads normally on arrival |
| Reduced motion | T0 cut, no push-in, no cross-fade (PV4) |
| Offline after first load | Stations already cached open; others show the load failure above |

## 7. Accessibility

- **Order and landmarks.** One `main` region for the walk; the route strip is a `nav`; the stage keeps its `role="img"` and label; the line under the stage and the drawer keep their `role="status"` regions as today `[Repo]`.
- **Announcement on arrival.** One polite live message: "Station 4 of 8, Engine and pump house. {arrive sentence}". Focus moves to the station heading (PR 65 already does this on change, not on first arrival `[Repo]`).
- **Route strip.** Real buttons or links with the name and state in text ("done", "tried", "not yet"), not colour alone; 44 px targets on every width (the accessibility sweep requires it `[Repo]`); on a phone the Stations sheet carries the full names.
- **Keyboard.** Tab reaches strip, stage controls, console. No new global shortcuts: the Look around keys are arrows, Shift-arrows, plus, minus, 0 and Home while a button has focus `[Repo]`, and Alt-Left is Back in many browsers `[Verify]`; PageUp and PageDown scroll. Arrows inside the strip move between stops (roving focus).
- **Motion.** Reduced motion gives a cut. No flashing. The T1 push-in is 8 percent at 0.8 s `[Proposal]`.
- **Screen reader.** The canvas is a labelled image today; the walk does not change that. The visit is complete without the canvas through the Poster rung, which is also what a screen-reader learner can choose. Real screen-reader testing has not been done on any station `[Repo, STATUS open item]`.
- **Contrast and axe** run on every station inside the walk at three widths (section 8).

## 8. Test plan

Unit (Vitest, both modes):

- Walk state machine (pure): order, previous, next, resume, bad station value, free roam, no gating.
- Prefetch policy (pure): current rung, Save-Data, offline, already cached, last station.
- verify-dist walk figures: first open, step max, pair max; a station without a files list fails the build.
- Caption builder: every T1 caption string equals the `shows` and `stationName` strings of `rows`.
- Every station's exit component renders standalone and walk variants; no walk link leaves the walk by default.

Component:

- Walk shell with fake stations: one mounted, the route strip ticks, focus and live message on arrival, Back and Forward.

Playwright e2e (Chromium, software WebGL, preview mode; Firefox and WebKit are not run in this repository today `[Repo]`):

- Walk 1 to 8 with Continue: only that station's files are requested before prefetch; with prefetch, only station n+1's (match file names to `STATION_ASSETS`); no failed requests.
- Walk 1 to 8 and back to 1 twice: `data-textures` and `data-geometries` return to Station 1's level (leak check); canvas count never above two.
- Rung persistence: force a step-down at station 2, check station 3 starts on Lighter.
- No WebGL (the `getContext` stub already used in `tests/plant/e2e/plant-shell.spec.ts`): the whole walk works on Still images.
- Reduced motion (`emulateMedia`): arrival is a cut; no transition class set.
- Keyboard only: reach every station and Continue, no trap.
- Phone viewport (390 × 844 and 360 × 640): no horizontal scroll, 44 px targets, strip collapses.
- Axe sweep per station inside the walk at 1920, 1366 and 390 px wide.
- Look around and Reset view still work inside the walk; PV3's visible-control bound is re-stated for the walk (the stations' bounds are 13 to 16 today `[Repo]`).
- Visual: one screenshot per station in the walk at 1366 × 768 to check the viewport target of section 4.1.
- Learner-facing wording check: the three-line list in 4.6 is the whole of the persistent text; a test counts visible text blocks.

Not testable in the container, listed as open: real-device frame rate across eight stations in one session (OI-12), touch gestures, screen readers, Firefox, WebKit, and a trial of the transition timing with learners.

Software WebGL is slow; e2e must not wait for a full Play turn and must use key presses over many clicks `[Repo, earlier gotchas]`.

## 9. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Per-station canvases make T1 stutter | Walk feels like pages | Spike first; persistent canvas (5.5) if measured |
| Walk-aware layout refactor touches eight stations | Regressions in stations that are live | Slot component first with all eight tests unchanged; one station at a time in the PR; keep the standalone layout as the default |
| Memory leak on revisits | Tab crash on phones | `renderer.info` assertion in e2e; unload policy; one resident station |
| Total transfer 5.3 MB for a full walk | Slow on weak links | Prefetch next only; poster rung; optional diet PR; show nothing blocking |
| Cap reading disputed | Rework | Owner decision on 5.3 before W3 |
| T1 caption reads as new content | Faculty objection (CS4) | Only existing sentences, tested |
| CS3 reading ("behaves identically") | Chrome differs in the walk | Owner and faculty confirm the reading; amend CS3 wording |
| R6 (no workshop scenery) vs T2 corridor | Scope question | T2 optional, owner decides after T1 |
| Station 5 has no PV15 | Uneven walk | W4 before release |
| Pull request 65 changes under review | Rebase churn | Start W1 after 65 merges, or stack on its branch |
| Learner wants to resume across reloads | Lost place | Owner decision; no record without a rule |
| Authored bridge text asked for later | New unreviewed content | Needs a faculty-authored line per leg in each topic SSOT, not an agent |

## 10. Open items

For the owner (section 12 lists the questions in short form):

1. Option O2 (guided walk) as the target, with O1 as the floor and O3 not now.
2. How a walk counts against the 2 MiB (section 5.3, options a to c).
3. Corridor strips (T2): yes or no, after T1.
4. Back button: walk the stations, or leave the walk.
5. Whether the place is kept across a reload.
6. A start frame and a finish frame (section 4.5): yes or no.
7. Move the home and sidebar "Virtual plant visit" entries to open the walk (PR 65 left them on station 1 and the map).
8. Station 5's pedagogy upgrade before the walk ships.

For faculty (cannot be closed by an agent): the order and the argument for it (PV1), the wording of every sentence the walk shows (OI-18), the reading of CS3 and CS4 for walk chrome and captions, and the existing items for each station (OI-03, OI-04, OI-06, OI-08, OI-09, OI-10, OI-11, OI-12).

SSOT changes this plan would need, all proposals for the owner, none made here:

- Chapter SSOT: a new PV16 "Whole-plant walk" (the single window, the transition, the strip, loading policy), an update to PV1 ("a simple station selector is sufficient" is the floor, not the target), a clarification of CS3 (behaviour identical, chrome walk-aware), and the T2 decision against R6.
- AM-10: how a walk counts against 2 MiB.
- M09 topic SSOT section 4 (the walk is described there as a floor map).
- `docs/STATUS.md` at each pull request (AGENTS rule 7).

## 11. Staged pull request sequence

Sizes are estimates for planning `[Unsourced estimate]` (S under 150 changed lines, M 150 to 600, L over 600, tests included). Every pull request targets `development`, preview only, one at a time, as the plant work has gone so far; sync to `main` only on the owner's word.

| PR | What | Size | Depends on | Done when |
|---|---|---|---|---|
| W0 | **Spike, no product change.** Measure on the build: arrival time per station (click to first frame), context creation and PMREM cost, whether leaving a station frees textures, whether `toBlob` after a forced render returns the frame, real code loaded by a walk. Result written into this plan | S | PR 65 merged or stacked | Numbers recorded; the section 5.5 decision rule applied |
| W1 | **Window and chrome.** Walk shell replaces the floor map: route strip, fixed stage, line, console, drawer slots, `walkContext`, shared exits, station layouts moved to the slot component (eight `Plant.tsx`), phone strip. Cut only (T0), no transition, no prefetch | L | W0 | Eight stations work in the new window; standalone stations unchanged; section 8 layout, keyboard, phone, axe tests pass |
| W2 | **Step-through travel (T1).** Snapshot handover, caption from existing sentences, rung persistence, reduced-motion cut, failed-load handling | M | W1 | Transition on every pair; reduced motion and no-WebGL paths tested |
| W3 | **Load policy.** Per-station file lists, next-station prefetch with its pure policy, dispose-behind with the `renderer.info` hook, `verify-dist` walk figures, resolved cap reading in AM-10 | M | W2 and the owner's answer on 5.3 | Network and leak e2e pass; verify-dist reports the three walk figures |
| W4 | **Station 5 on PV15** (grand plan row D): guess, feedback, learned line, tick | M | none (can run in parallel) | The shaper ticks as Done like the others |
| W5 | **Start and finish frames**, home and sidebar entries open the walk, M09 SSOT and chapter SSOT PV16 text | S | W1 | Owner's answers on items 6 and 7 |
| W6 | **Optional: one persistent canvas** | L | W0 numbers | Only if the section 5.5 rule triggers |
| W7 | **Optional: corridor strips (T2)** rendered with the existing Blender route | L | Owner approval | One strip per leg, hashes in `PROVENANCE.md`, budget kept |
| W8 | **Optional: weight diet**: smaller maps for M02 and M05, measured against the look | M | W3 | `pairMax` under the chosen limit without a visible loss |

Order: W0, W1, then W2, W3 and W4 in any order, then W5. W6 to W8 only on evidence or the owner's word. A learner could use the walk after W1, plainly, and W2 makes it feel continuous.

## 12. Decisions needed from the owner

1. **Go for O2, the guided single window**, with the floor map demoted to a route strip? (Recommended: yes.)
2. **How should the 2 MiB cap count a whole walk?** Per arrival with background prefetch of the next station, per arrival with no prefetch, or lower the heaviest stations? (Recommended: per arrival plus next-station prefetch; walk total is about 5.3 MB.)
3. **Transition feel:** start with the plain push-in and dissolve (no new files), and decide on rendered corridors after seeing it? (Recommended: yes.)
4. **Start and finish frames and the home entries** opening the walk? (Recommended: yes.)
5. **Back button and resume:** Back walks stations; place kept for the page session only? (Recommended: yes.)
6. **Station 5 upgraded to the PV15 loop before the walk ships?** (Recommended: yes.)
7. **Who confirms the order of the eight stations and the CS3 and CS4 readings:** faculty, as listed in section 10.

## 13. What was not checked

Firefox and WebKit; real-device frame rate and touch; screen readers; whether the six plates not viewed share the floor line; the browser context limit; Save-Data support in learners' browsers; real code loaded by a walk; decoded GPU memory (section 2.1 is arithmetic); whether leaving a station frees its textures today; the corridor strip size; the transition timings with learners; the owner's browser and screen.
