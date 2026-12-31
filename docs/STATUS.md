# Project status and resumption checkpoint

Operational record, not a normative SSOT. Update on substantive gates; verify current Git refs and evidence before relying on this snapshot.

## 30 December 2026 · All 52 topics in the review build, for the owner's review

This entry replaces the "next action" of the entries below. It lifts no gate: every topic stays `status: "draft"`, the production build holds no topic, and no source review, faculty approval or release status is recorded.

**The owner's words and how they were read**

| Words (30 December) | Reading, for the owner to confirm or narrow |
|---|---|
| "i want everything to be pushed to website for actual faculty qualification, after my review i will give my feedback eher. hence push it just like final production release. as iam the only person who has access, i can review in real browser." | Put all 52 topics in the review build and publish it on the review site through the real pipeline (push, pull request to `main`, Cloudflare build), so the owner can review it in a browser. Not read as a release in the records: no topic is marked ready or released, and the production list stays empty, because the faculty review this serves has not happened. |

One point of fact for the owner: only the owner can change the site, but its address is open to anyone who has the link. Search engines are told not to index it and its footer says it is a draft review build.

**What was done**

- All 30 lessons of Chapters 4 to 7 have their third round and their audit repairs merged. F07, F08, D07, D08 and D09 came in at `8e915332`; D09 was then audited (1 MUST, 2 SHOULD, all recomputed numbers agree) and its repairs merged at `59ccb370`. The table of states in the entry below was true when written and is replaced by this line.
- `b57693ce`: C01 to C05, F01 to F08, D01 to D12 and V01 to V05 are added to the review build's list (`REVIEW_AUTHORIZED`) and to the hand-typed lists that guard it. The review build now holds all 52 topics.
- `67fd5df3`: the 2 MiB station cap is checked against the code a station can really load (the closure figure the build already recorded), not against all lazy code. With 52 lessons, all lazy code is about 1.9 MiB gzip by itself, so no station could pass whatever its own size. The cap is unchanged; the old figure is still recorded. **Provisional until the owner confirms it.**
- `86d957b9`: D09's browser test no longer forces its click on a choice. In WebKit the forced click sometimes landed before the activity had settled (failed 1 run in 1 and 2 in 5 on `b57693ce`). The lesson is unchanged.
- `f3f69f01`: the pull request checks may run 90 minutes instead of 45, because the Chromium browser tests of 52 topics took 29.6 minutes locally.

**Checks actually run** (by the coordinator, on this machine)

| Check | Head | Result |
|---|---|---|
| `npm run check`, production and preview | `b57693ce` | PASS (rc 0 both) |
| `npm run test`, production and preview | `b57693ce` | PASS: 12,069 passed in each mode |
| `npm run build` with `verify-dist`, production | `b57693ce` | PASS: 7 files, home 125,829 bytes gzip, no topic |
| `npm run build` with `verify-dist`, preview | `b57693ce` | PASS: 337 files, 52 topics, home 141,260 of 256,000 bytes gzip; largest station M02 at 1,466,670 of 2,097,152 |
| All browser tests, Chromium, production build | `b57693ce` | 744 passed, 282 skipped (preview-only tests), **5 FAILED**: the five tests of `tests/plant/e2e/plant-shell.spec.ts` |
| All browser tests, Chromium, preview build | `b57693ce` | 1,025 passed, 1 skipped (a production-only test), **5 FAILED**: the same five |
| `plant-shell.spec.ts` alone, Chromium, in a worktree of the same commit with no worktrees nested inside it | `b57693ce` | PASS: 5 of 5. In the main checkout its Vite dev server times out on the first page; that checkout holds about 68 nested session worktrees. Read as a fault of this machine's layout, not of the code; **to be confirmed by the pull request checks**, which run in a clean checkout |
| D09 browser tests, Chromium, Firefox, WebKit | `86d957b9` | PASS: 15 of 15 in each |
| The 30 lessons' own browser tests, three browsers (admitted in a scratch worktree) | `8e915332` | Chromium 462 passed; Firefox 461 passed, 1 skipped; WebKit 461 passed, 1 skipped (the D10 test already recorded) |
| No internal identifier in the sections of the 30 lessons | `8e915332` | Chromium 30 passed; Firefox 30 passed; WebKit NA: the test leaves WebKit out by its own rule |
| Accessibility sweep, all 52 topics, three widths, light and dark | `8e915332` | PASS in Chromium, Firefox and WebKit (6 of 6 each) |
| Firefox and WebKit on the other 22 topics, on this head | | NOT RUN |
| Real devices, screen reader, 200 % zoom, `platform-ci.yml`, `verify-test-reports`, `qualify-local` | | NOT RUN |

**Where it is published.** Recorded in the section "Publication of 30 December 2026" at the end of this entry once each step has really happened and the served build has been read back. Until a line there says so, nothing of this entry is on any site.

**Open for the owner** (adds to the list in the entry below, whose item 3 is settled by the words above)

1. Confirm or narrow the reading in the table, and the change to what the station cap measures.
2. The review itself: every lesson is a draft written without the source intake (T0), so the owner's and the faculty's review is the first check of the content against the course.
3. D09: the Concept 5 prompt (specification 3.2 says at the start, the manuscript at the end; 5.5-F49); a typed `?case=P007` skips the link gate (5.5-F60); shared code copied into `Concepts.tsx` (5.5-F61); a small dot under the frame before the action in the first solved problem's case.
4. C05's least-size searches still hold the browser for up to two seconds while they run. F08's overlap check now compares the ink of the digits and still fails at 14 px in Chromium and Firefox and at 16 px in all three.

**Gates.** T0 source intake and every readiness gate stay BLOCKED for the 30 topics of Chapters 4 to 7. M01 remains the topic in qualification under Q3 and Q4. No topic is production-eligible.

**Next permissible action.** The owner's review of the review site, and the owner's feedback. Fixes from that feedback go to `development` and reach the site by a pull request to `main`, as before. For GATE: unchanged from the entry below.

### Publication of 30 December 2026

| Step | State |
|---|---|
| `integration/wave1-2026-12-22` and `development` pushed, no force | DONE: first at `d90e4906` (both were at `21c1748`), last before the merge at `c1797ed9` |
| `https://development-tomm-virtual-lab.cadsanthanam.workers.dev` serves the pushed head | DONE: its `build-info.json` gives `d90e4906`, preview mode, about two minutes after the push, so Cloudflare's own Linux build and `verify-dist` passed. Opened in Chromium: the catalogue says 52 of 52 topics; the Experiment of C01, F05, D09, V01 and D12 each shows its lesson and no placeholder; the footer reads "Review preview: draft content, faculty review pending." Nothing else was checked on the site |
| Pull request `development` to `main`, checks, merge | DONE: cadsanthanam/Theory-of-machines#92, merged on 31 December 2026 as `f45618b2` on the owner's word "merge it once the checks pass". Production check, preview check and Cloudflare build all passed on `c1797ed9`, on the fourth run (table below) |
| `https://tomm-virtual-lab.cadsanthanam.workers.dev` serves the merged `main` | DONE: its `build-info.json` gives `f45618b2`, preview mode, about two minutes after the merge. Opened in Chromium at 1366 px: 52 of 52 topics, all six sections of every topic (312 of 312) load their lesson with no placeholder, page error or failed request; `noindex, nofollow` is sent; the footer reads "Review preview: draft content, faculty review pending." The plant stations and phone widths were not opened on the live site |

**The four runs of the pull request checks.** The production check passed every time. The preview check runs 1,031 Chromium tests.

| Head | Preview check | Cause and repair |
|---|---|---|
| `bf40e083` | 4 failed | Accessibility sweep, two passes: out of the 5 minute limit with 52 topics, no finding reported; now 15 minutes. K05 at 320 px: a real display fault, the value of the second arrow scale ran off the picture with a Linux system font; repaired in the shared `Plate.tsx`. D06 phone layout: see the next rows |
| `1f82af2b` | 2 failed | D03 phone layout: the test read a box while the lesson swapped its phone layout for the two-column one. D06 had the same fault; the first explanation given for it, in `1f82af2b`, was wrong. Repaired in D02, D03, D06 and D10. M02 panel contrast: no reading within 5 seconds; now 20, the limit of 4.5 unchanged |
| `c034bdc7` | 1 failed | D01: the same layout fault, written differently |
| `c1797ed9` | Pass | |

The five plant-stage tests that fail in the main checkout of the owner's machine pass on GitHub, so that was the folder layout of the machine.

**Found on the way, repaired on 31 December 2026** (the owner's words: "Fix them")

| Fault | Repair |
|---|---|
| V05 gave wrong or not-a-number results for a middle spring of about 1e-13 N/m or less | `483cbf00`: shapes from a sum in which nothing cancels. No printed number or fixture changed. A spring above zero and below 1e-280 N/m is refused, provisional for faculty (V05 5.5-F40) |
| The browser logged a negative rectangle width in C01 | `52431e36`: the shared line plot is empty while the drawing is a pixel or two wide, which lasts one frame |
| `scripts/verify-test-reports.mjs` counted 22 topics and did not know D10's touch test | `bc427393`: 52 topics, D10's test listed, floors at 12,084 unit and 1,031 browser tests. The unit floor had been the number of test files since 22 December |

| Check on `bc427393` | Result |
|---|---|
| Lint and type check; both builds with `verify-dist`; unit tests | Pass; 12,084 in each mode |
| Browser tests, review build, three browsers at once on the owner's machine | **STOPPED on the owner's word** ("can we stop browser checks, and proceed with final production push") before any browser finished. Chromium: 808 passed, 0 failed. Firefox: 376 passed, 1 failed (accessibility sweep, out of its 15 minutes). WebKit: 335 passed, **18 failed**: the same sweep out of time, and pages or answers not found in time in K01 to K04, K07, C02, D11 and the shared shell tests |
| Cause of the WebKit failures | NOT ESTABLISHED. WebKit ran with two workers beside two other browsers, and has needed one worker on this machine before; a real fault in Safari is not excluded |
| Browser tests, production build, three browsers; the report gate on a full report | NOT RUN |

**On the main site.** cadsanthanam/Theory-of-machines#93 merged on 31 December 2026 as `fdd9b351`. Lint, unit tests and builds had passed on GitHub in both modes, and the whole production check (Chromium). On the owner's words above it was merged **before its preview browser run finished**; that run's result is not recorded here. `https://tomm-virtual-lab.cadsanthanam.workers.dev` gives `fdd9b351` in `build-info.json`; 312 of 312 lesson sections of the 52 topics open in Chromium at 1366 px with no placeholder, page error or failed request.

**Next.** The owner reviews the site by hand and brings comments back to this work. To settle before a release: the WebKit failures above (first step: the 18 tests again in WebKit alone, one worker), the preview browser run of pull request 93, and the report gate on a full report.

## 30 December 2026 · Third round on the 30 lesson drafts, and GATE groundwork

Written earlier on the same day, before the entry above; its table of states, its rows marked NOT RUN and its next action are replaced by that entry. Local only: `integration/wave1-2026-12-22` is ahead of `origin/integration/wave1-2026-12-22` and `origin/development` (both at `21c1748`) and nothing of this entry is pushed. `origin/main` is untouched. This entry replaces the "next action" of the entries below.

**The owner's words and how they were read**

| Date | Words | Reading, for the owner to confirm or narrow |
|---|---|---|
| 29 December | "resume tha task" | Carry on with what is left inside the scope already recorded on 24 December (draft-labelled, preview-only builds of the 30 topics) that needs no decision of the owner: runs in Firefox and WebKit, the topic-local parts recorded on 28 December as not built, and defects recorded but not fixed. |
| 30 December | "resume the tasks" | The same. |
| 30 December | "i also planned to include GATE questions with answers. get me your plan"; "Past papers"; "Start that way"; "Download them" | Recorded in [GATE_QUESTIONS.md](GATE_QUESTIONS.md) section 1. Actual past papers are the source; the right to republish them is not confirmed; groundwork that holds no question text may start; the 22 official papers may be downloaded to an ignored local folder. |

**Where the 30 topics stand**

| State | Topics |
|---|---|
| Third round merged, independently audited, audit repairs merged | C01 to C05, F01 to F06, V01 to V05, D01 to D06, D10 to D12 (25) |
| Third round merged and audited; audit repairs still in the Balancing session's working folder, not committed | F07, F08, D07, D08 |
| Third round committed on `claude/runtime-balancing` (`78a53e6e`), not merged, not audited | D09 |

None of the 30 is in the preview list or in any build. All stay `draft`.

**What the third round did**

- Every lesson's own browser specs were run in Firefox and WebKit as well as Chromium by the session that owns it. Faults found and fixed: Firefox sets axis numbers wider (shared plot: 6 px more left margin, 9 px a digit); WebKit starts a text selection when a drag handle is pressed; pointer positions were taken from the outer box of a bordered drawing and are now mapped through the drawing's own transform; Safari keeps a `legend` at its old width when an open page is narrowed (fixed locally in D06 and D10; the shared rule is on the owner's list).
- Topic-local parts recorded on 28 December as not built were built: linked cases from solved problems, drawing kits, plots with a second axis row and tappable points.
- C05's three pages that run least-size searches now draw first and fill their values in afterwards (`59808a38`); at four times slowdown the page is there in about a second where it took 2 to 12 seconds. Each search still holds the browser while it runs.

**Independent audit of the third round** (read-only, by the audit model; it ran no tests or browsers): seven reports covering 29 topics and the shared plot. 7 MUST findings (C01, C03 twice, C04, C05, D10, D12) and about 25 SHOULD. Every number the auditors recomputed agreed with the lessons, except one slip of an auditor's own (V03 beat amplitude: 100 mm is right). All MUST repairs are merged. SHOULD repairs are merged for the Cams, Friction, Governors, Engine and Vibrations families; the Balancing family's are the ones not yet committed. D09 has not been audited.

**Rules applied in the repairs** (coordinator's rulings, open to the owner's correction): a case opened from a solved problem opens before its action, with no answer on entry; direction words and case givens come from the model or `content.ts`, not typed into a screen; rig tests pin exact sentences; a subject calculation lives in model code; a recorded run holds only settings really used.

**Changes outside topic folders** (all by the Vibrations session, which owns the shared plot): `src/shared/charts/LinePlot.tsx`, `charts.css`, `ticks.ts` and `tests/scaffold/charts-line-plot.test.tsx` (optional log axis, a second row under the x axis, tappable points, a long title that wraps, the wider left margin, guards for a log axis). `docs/GATE_QUESTIONS.md` and `docs/GATE_INDEX.md` are new. Model additions: C01 `flatKnifeGap`, the learner's cam construction of C03 and C04, C05 `judge` and `strokeActedOn`, V05 `steadyMotionAt`; each is tested against a fixture or against the existing solver.

**Checks actually run**

| Check | Result |
|---|---|
| Each merge of the round, by the coordinator in a trial worktree: catalogue generator in both modes, the named topics' unit tests with `tests/bootstrap` and `tests/scaffold`, eslint, tsc | PASS at every merge; the last, `59808a38` into `cb503ed8`, ran 2,540 tests in 92 files; the two merges touching the shared plot ran all 30 topics (8,068 and 8,221 tests) |
| Each lesson's browser specs in Chromium, Firefox and WebKit | Reported PASS by the owning sessions for the 29 merged lessons (D10: one spec skipped in Firefox and WebKit). Not re-run by the coordinator on the merged head |
| `npm run check`, `npm run test`, both builds with `verify-dist`, on the head of this entry | NOT RUN |
| The 30-lesson browser run and both sweeps on the merged head, three browsers | NOT RUN (waits for the Balancing family) |
| Real devices, screen reader, CI, `verify-test-reports`, `qualify-local` | NOT RUN |

**GATE groundwork** (detail in [GATE_QUESTIONS.md](GATE_QUESTIONS.md); list in [GATE_INDEX.md](GATE_INDEX.md))

- The syllabus of GATE 2027 Mechanical Engineering is mapped to the topics. Two degrees of freedom is in the syllabus; critical speeds of shafts and rolling resistance have no topic here.
- The 22 official Mechanical Engineering papers of 2007 to 2022 (IIT Kharagpur archive, 79.2 MB) are in `private-reference/gate/`, which the repository ignores. No paper, question text, option text or figure is in any branch. The 2021 papers print a copyright line on their question pages.
- Every paper was read twice by AI readers. 238 questions are listed (200 with a topic), by location only. The second reading found no missed question and no misread digit, unit, sign, mark or key; 32 records were corrected; one could not be confirmed from the scan; four questions are flagged as flawed or readable two ways. No person has checked the list.
- The 22 questions of D03 and V02 were worked without the key by two solvers working apart: they agree on all 22, and on the 19 that have a printed key both are inside it.
- Not found: the final answer keys (no key at all in the files of 2007 to 2011 and 2013); the papers of 2023 to 2026.

**Open for the owner**

1. Confirm or narrow the readings in the first table.
2. GATE: the right to republish question text and figures (until then only locations are in the repository); where the questions appear (a labelled group inside Assessment needs a multiple-select kind on the shared Assessment page); which years; the two syllabus gaps; the wording that the site is not affiliated with the organisers; the rulings of GATE_QUESTIONS.md section 10.
3. Preview admission of any of the 30, and the size gate (the preview M02 station is 3,864 bytes under its cap).
4. Not built, each needing a decision: save, export, import, print and the notebook; the one-question-at-a-time assessment; Recap links and the printable sheet; the glossary.
5. Shared pages: the Safari `legend` rule in `src/shared/gears/gears.css`; links that depend on the shared card's "Right." text; shared code copied into D07 and D08 `Concepts.tsx`.
6. Lesson points left as they are and recorded in each topic's SSOT 5.5: D02 P106 radian reminder; D06 rev/min and rad/s rounded separately; F05 and F06 SSOT 2.8 against section 4 on free entry, and F05's unused `goal` strings; F06's marker reading before a guess; F02 lead and friction angle under More on entry; D04 recording D01's version; D11 links opening the lab's own governors; D12 "Rolling | nothing"; V04 band and the r = √2 line drawn on entry; V05 worked examples opened apart from activities; D08 concept 7 prediction and a typed `?case=P005`; the marking allowance of the drawing kits; D03 middle-speed control; C05's searches still holding the browser.
7. Public-repo hygiene of `draft/PROMPT.md` (carried over).

**Gates.** T0 source intake and every readiness gate stay BLOCKED for all 30 topics: no source review, no faculty approval and no release status has been recorded, and none can be supplied by an agent. M01 remains the topic in qualification under Q3 and Q4.

**Next permissible action.** Merge the Balancing family's repairs and D09 when their session reports its three-browser runs; audit D09; then run `npm run check`, the tests in both modes, both builds and the 30-lesson run with both sweeps in three browsers on the merged head, and record the results here. For GATE: find the final keys and the later papers, run the course's model code on the pilot questions, and wait for the owner on item 2 before any question text or solution enters a branch. No push, `main` promotion, Actions run or preview admission without the owner naming it.

## 28 December 2026 · Runtime drafts for Chapters 4 to 7: all 30 lessons built, audited and repaired

The owner said "resume the work". The screens for the remaining topics were built, an independent read-only audit of all 30 lessons and the shared plot was run, and its findings were repaired. This entry replaces the "next action" of the entries below. On the owner's word ("Push it", 28 December) `integration/wave1-2026-12-22` was pushed without force at `9bdb520`, the commit that added this entry on top of `0dda793`. On the owner's further word ("Update development", the same day) `development` was fast-forwarded to the head of this branch and pushed without force, so the two branches are again at one commit. `origin/main` is at `aaca015`, untouched.

**Where the 30 topics stand**

| State | Topics |
|---|---|
| Full draft lesson: model, run record, six sections, Experiment, unit and browser tests; audited and repaired | C01 to C05, F01 to F08, V01 to V05, D01 to D12 (30) |
| In a build | None. Preview list unchanged (22 topics), production 0. Every manifest says `status: "draft"` |

The size gate recorded on 24 December is unchanged and is still the owner's decision: `scripts/verify-dist.mjs` charges every Plant station with all lazily loaded code against a 2 MiB cap, and the preview build has M02 at 2,093,288 of 2,097,152 bytes. A topic can also be listed only together with its prerequisites and the topics whose models it uses, so admission would go family by family.

**Checks actually run on `0dda793` (this machine, Node 24.23.0, npm 11.21.3)**

| Check | Result |
|---|---|
| `npm run check`, production | PASS (catalogue 52, eligible 0) |
| `npm run test`, production and preview | PASS in each, 11,727 tests in 345 files |
| `npm run build` with `verify-dist`, preview | PASS, 22 eligible, build `fc82b4fd85f9…`, lazy code 942,785 bytes gzip |
| `npm run build` with `verify-dist`, production | PASS, 0 eligible, build `5a3c8b1e69f2…` |
| Every reference script and fixture generator of the 30 topics and the five chapter scripts, re-run on an extracted copy | PASS, 35 of 35: each output file and `draft/fixtures.json` reproduced unchanged |
| Lesson browser specs of the 30, Chromium, on a scratch copy with the 30 admitted (not committed) | PASS, 375 of 375 |
| Identifier sweep for the 30, same copy | PASS, 30 of 30 |
| Accessibility sweep for the 30 (axe, 44 px targets, overflow; 1366, 390 and 320 px; light and dark), same copy | PASS, 6 of 6 runs |
| Each merge before it was made: generator in both modes, the family's tests with `tests/bootstrap` and `tests/scaffold`, ESLint, `tsc --noEmit`, scope limited to the family's folders (and `src/shared/charts/` for the plot) | PASS for all merges |
| Firefox, WebKit, real phones or tablets, a screen reader, the full browser suite in the main checkout, `verify-test-reports`, `qualify-local`, CI | NA, not run |

The same lesson specs and sweeps also passed on `f62f14c`, before the last six merges (375, 30 and 6 of 6). The worker sessions report a Chromium pass of each topic's specs and sweeps in their own worktrees after each repair; those reports are not evidence recorded here.

**The audit (28 December)**

Seven read-only passes covered the 30 lessons and `src/shared/charts/`. Each recomputed the worked, practice and assessment answers independently of the topic's model, and read the screens against the topic SSOT. They ran no test and opened no browser, so their layout findings rest on reading the code.

- **Answers:** no wrong number, unit, sign or rounding was found in any recomputed answer. D12's directions were checked by cross product in ten cases, V03 by a separate numerical integration, D10 with a separate four-bar solution.
- **One wrong number on a screen:** D05's third activity printed the starting engine's flywheel under "this engine" after a stroke was changed. Fixed.
- **Wrong state or case shown:** F07 (self-grip distance shown for both drum directions), D07 (unbalanced moments beside the balanced disc), C05 (a sentence false when the rise is the worse stroke), D08 (plane M's mass marked with plane L's radius), F08 (chain drawn against its own SSOT), F06 (figure and caption disagreed). Fixed.
- **Two crashes found by reading, each confirmed by a failing test before the fix:** C03 (flat-face follower in the third activity), C04 (return angle picked after a changed follower).
- **Answers given away:** about half the Overviews settled their own opening guess; replies, drawings, lab links and panels under "More" showed marked answers or the answer to an open guess. Fixed topic by topic; what remains is listed below.
- **Science outside the model:** every topic computed some marked answers or stated results in lesson or screen files. Values were right. Moved into the models where they were marked answers or stated results; working arithmetic that only repeats printed figures is recorded in each SSOT 5.5.
- **Content never shown:** closing sentences and second methods of worked examples, D02's sixth practice problem, C03's ninth card. Fixed.
- **Tests that proved nothing** (identities, a value compared with itself). Replaced.
- **Recorded runs:** in F02, F04, F07, D07, D08, D09 and V01 to V05 the run adapter recorded a snapshot the topic's own model refused. Fixed; every one of the 30 now has a test that a run recorded as the page records it is accepted by its model.
- **Shared plot:** faint series contrast, a values table for plots that had none, a visible table caption, slider text with units, numbers kept whole in tables at phone width. Fixed.

**Rules applied in the repairs, for the owner to confirm or change.** They are working decisions of this run, not specification text; each departure from a topic SSOT is recorded in that SSOT's 5.5.

- Marked answers and stated results come from the model, with a fixture test. Printed working repeats from the printed figures.
- The opening guess and each activity's guess stay optional. What answers a guess is not shown on entry; it appears after a guess or after the activity's own action. Objective titles and Overview text do not settle the guess. Where a specification said otherwise (F03 "both curves always drawn", F08 and D08 activity wording, D01's layout on a phone), the screen follows this rule and 5.5 says so.
- Replies never print the marked answer. Drawings beside problems do not show it.
- Problem ids are the SSOT's stable ids. A pure number has no unit. Products are printed in their unit first (W, then kW).
- A sentence about "this" machine reports the case on the stage; panels clear when a value they depend on changes; a refused value leaves nothing from the previous case looking current.
- Static drawings do not block scrolling. Dead code is deleted. SSOT section 6, 5.5 and each tests README say what is now true.

**Changes outside the topic folders since `c7a8563`:** `src/shared/charts/LinePlot.tsx`, `PlotTable.tsx`, `charts.css` and `tests/scaffold/charts-line-plot.test.tsx` (the plot repairs above). Inside topic folders but not screen work: a 30 s time limit in the model tests of C05, D09 and D10, which search a whole cycle and timed out at 5 s in a loaded full run. No change to `scripts/`, the boundary baseline, the preview list, `package.json` or the lockfile. No fixture value changed in the repairs; F05 gained fixture entries from its reference script, and F07 and F08 changed their revision label only.

**Open for the owner**

- Whether these topics may join the preview review list, and how the station budget is measured once they do.
- The reading of "now start the runtime implementation" as preview-only scope (entry of 24 December, "started").
- The rules above, and the working decisions of the entries below (study time, D04, F07's rope-brake coefficient, F04 sizing, the Cams answer margins).
- **Not built in any of the 30:** save, export, import and print of a run; the notebook observation; a one-question-at-a-time assessment with a navigator; most lab links from problems; V04's logarithmic view; D04's Explore inspector; D12's two-step hints.
- **Shared lesson pages, not changed here:** a practice problem is shown only beside a worked example, paired by position; there is no subscript renderer, so objective titles and symbols with capital subscripts print an underscore; `Problems.tsx` puts a space before the degree sign; a concept's quick check follows the statement that answers it; the study time is not labelled an estimate.
- **Left as they are, each recorded in its SSOT 5.5:** D01 starts at 0° where its specification says 60°, and its second activity shows at rest where the torque is largest; D05's first activity shows the power the second asks about; D03's first plot marks the fastest and slowest points; activity titles "The sticky sleeve" (D11) and "Space them badly" (D04) hint at their guesses; V02 shows δ under "More" on entry; in D06 the dashed motor line is hard to tell from the punch pulse with a large spare motor; in D07's second practice drawing a label covers an arrow's number; F06's belt is drawn thicker with tension on entry; D04's and D05's run records lack the plotting settings their specifications name; the thresholds for "has done the action" (D03: 270° of the turn) were chosen by the builders.
- **Public repository hygiene:** the `draft/PROMPT.md` files address an AI author, mention "another chat's changes" and hold the repository address with the account name; some SSOT lines quote the owner's instruction or name working branches. No e-mail address, local path or credential was found.

Every gate stays as recorded: T0 to T4 unmet for all 30 topics, source intake and faculty review BLOCKED; nothing here is reviewed, approved or qualified. A pass in Chromium on this machine is not a three-browser or device qualification.

**Next permissible action:** the owner's decisions above. No further work on these 30 topics is planned without them. M01 remains the one topic under Q3/Q4 qualification.

## 24 December 2026 · Runtime drafts for Chapters 4 to 7: run stopped at the owner's word

The owner said "can we stop with this run … commit everything and push to remote", then "can you stop all and save the work". Work in flight was brought to a committed state or set aside, and the branch was pushed. This entry replaces the "next action" of the two entries below.

**Where each of the 30 topics stands on `integration/wave1-2026-12-22`**

| State | Topics |
|---|---|
| Full lesson: model, six sections, Experiment, unit and browser tests | C01, C02, C03, C04, C05, D01, V01, V02, V03, V04 (10) |
| Model, run adapter, view, written problems and lesson text with their unit tests; `Lab.tsx` still an empty placeholder | D02, D03, D04, D05, D06, D07, D08, D09, D10, D11, D12, F01, F02, F03, F04, F05, F06, F07, V05 (19) |
| Model, fixture tests and manifest only | F08 (1). Its half-finished lesson text is a local, unchecked commit `378f5a7` on `claude/runtime-balancing`; not merged, not pushed |

**No topic of the 30 is in any build.** The preview review list is unchanged (22 topics), production is 0. Admitting the ten finished lessons was tried and withdrawn: `scripts/verify-dist.mjs` charges every Plant station with all lazily loaded code against a 2 MiB cap, the preview build stood 4 KiB under that cap for M02 before this work, and ten lessons add about 290 KiB. Changing how the cap is measured needs the owner's word (the script says so and already records the per-station figure). Until then the ten lessons' browser specs read the generated registry and treat an unlisted topic as closed.

**Checks actually run on `4497dc1` (this machine, Node 24.23.0, npm 11.21.3)**

| Check | Result |
|---|---|
| `npm run check`, production | PASS (catalogue 52, eligible 0) |
| `npm run test`, production and preview | PASS in each, 10,705 tests in 322 files |
| `npm run build` and `verify-dist`, production | PASS, 0 eligible, build `130dbe484652…` |
| `npm run build` and `verify-dist`, preview, on `1e095b1` (before the last merge, which changed no built file) | PASS |
| The ten lessons' browser specs, Chromium, preview build with the list unchanged | PASS, 132 (each sees the placeholder) |
| The same specs, Chromium, on a scratch copy with the ten admitted (not committed) | PASS, 132 |
| Accessibility and identifier sweeps for the ten on that scratch copy | NOT COMPLETED: stopped with the run. V01 alone passed both earlier. The sessions report a pass per topic in their own worktrees, except the Cams sweep, which failed on one shared 43 px breadcrumb link; that link is widened in `1e095b1` and the sweep was not re-run |
| Firefox, WebKit, the full browser suite, `verify-test-reports`, `qualify-local`, CI | NA, not run |
| Final audit of the runtime work | NOT DONE: the run was stopped before it |

**Changes outside the topic folders:** `src/shared/charts/` (new shared line plot and value table) with `tests/scaffold/charts-line-plot.test.tsx`; `src/app/bootstrap.css` (breadcrumb links at least 44 px wide); `tests/scaffold/no-internal-ids.test.ts` (time limit 60 s; it reads every source file and timed out at 5 s under load). No change to `scripts/`, the boundary baseline, `package.json` or the lockfile.

**Open for the owner, added by this run**

- Whether these topics may join the preview review list, and how the station budget is to be measured once they do.
- The reading of "now start the runtime implementation" as preview-only scope approval (entry "started", below).
- The working decisions and open points listed in the entry below, and these: D01's Experiment starts at 0° as the manuscript says, where the specification says 60°; V04's logarithmic view, the exports and the notebook observation are not built in any lesson; the shared lesson pages cannot show a practice problem without a worked partner, hints on assessment questions, or the nearest of two close wrong answers; numbers in running text are checked less strictly than answer fields (Governors family).

Every gate stays as recorded: T0 to T4 unmet for all 30 topics, source intake and faculty review BLOCKED; nothing here is reviewed, approved or qualified.

**Next permissible action:** the owner's decisions above; then screens for the 19 topics, F08's lesson text, the sweeps and the three-browser run, and an audit before any admission.

## 24 December 2026 · Runtime drafts for Chapters 4 to 7: models merged, lesson pilot merged

Continues the entry below; the reading of the owner's instruction recorded there still stands and still awaits the owner.

| Item | State |
|---|---|
| Branch | `integration/wave1-2026-12-22` at `e79b2b1`, local only; `origin` is at `3493403` |
| Wave 1, done | All 30 topics have `model.ts`, `tests/model.test.ts` reading `draft/fixtures.json` in place, a draft manifest `topic.ts`. Merged family by family from local branches `claude/runtime-*` |
| Wave 2, pilot done | V01 as a full lesson (six sections, Experiment, unit and browser tests) and a shared line plot, `src/shared/charts/` |
| Wave 2, in progress | Run adapter, view, written problems and lesson text for the other topics (C01 to C05 merged); then their screens. `Lab.tsx` is an empty placeholder in the 29 topics not yet built |
| Registry | Unchanged: preview 22 draft topics, production 0. None of the 30 topics is on the review list, so none is in any build |
| Remote | Nothing of this work is pushed |

**Change to the plan.** Manifests were moved into wave 1: the topic boundary check (master A3) refuses a model that imports another topic's model unless the importer's manifest names it, so a model without a manifest could not be merged. `scripts/topic-boundary-baseline.txt` was not touched; the count of listed exceptions is still 11.

**Checks actually run (this machine, Node 24.23.0, npm 11.21.3)**

| Check | Result |
|---|---|
| Each family before its merge, on a trial merge: generator in production and preview mode, the family's tests with `tests/bootstrap` and `tests/scaffold`, ESLint on the family's folders, `tsc --noEmit`; scope limited to the family's own topic folders | PASS for all merges |
| `npm run check` on `e79b2b1`, production mode | PASS (catalogue 52, eligible 0) |
| `npm run test` on `e79b2b1`, production mode | PASS, 7,680 tests in 244 files |
| V01 in a browser, by the coordinator, on a scratch preview build with V01 admitted in that copy only (1024 px and 375 px) | Run, plot, energy bars, solved problems work; no console error; no sideways scroll |
| V01 browser specs, the accessibility sweep limited to V01 (axe, 44 px targets, overflow; light and dark; 1366, 390, 320 px) and the identifier sweep for V01, Chromium only, same scratch build | PASS: 15, 6 and 1 tests |
| Firefox, WebKit, the full browser suite, preview-mode unit suite, `npm run build`, `verify-test-reports`, `qualify-local`, CI | NA, not run |

**Working decisions taken in this run, provisional until the owner confirms them**

- **Study time.** Where a specification gave none (C01 to C05, F01 to F06), the manifest and SSOT 1.1 now carry 45 minutes as a labelled, unmeasured planning estimate, as F07 and F08 already did. This settles the inconsistency recorded in the entry below in one direction; the owner may reverse it.
- **D04.** Where several stored-energy peaks are equal, the reference now names the first, as D02 does (angles change in four fixtures, no value). Nine fixture tolerances were widened to 5e-7 J, because the values are printed to six decimals and SSOT 5.1 already requires half a unit of the last printed digit.
- **Manuscript corrections found by the models:** C03 (73.7°, not 73.6°; 0.834, not 0.835), C04 (49.45, not 49.44), C05 (25.4°, not 25.7°), F05 (two sentences now say "with no slip").
- **Objective IDs and synonyms.** Manifests number objectives LO1 to LO4 where a specification wrote O1 to O4; search synonyms are newly written.

**Open, for the owner or faculty:** F07's rope brake can infer a friction coefficient above the limit F06's model accepts (F07 5.5-F31); F04's sizing entry can return dimensions its own solver refuses (F04 5.5-F29); the answer margins the Cams lessons use for rates, times and jerk; V01's features not built (export, import, notebook observation; V01 5.5-F31). Every item in the entry below stays open.

Every gate stays as recorded: T0 to T4 unmet for all 30 topics, source intake and faculty review BLOCKED.

**Next permissible action:** finish wave 2 family by family; at each family's merge, admit its topics to the preview review list as a provisional working decision and run the browser suite; then one audit and a closing entry. No push until the owner names it.

## 24 December 2026 · Runtime drafts for Chapters 4 to 7: started

After the entry below was pushed, the owner said on 24 December 2026: "now start the runtime implementation for these topics" (C01–C05, F01–F08, V01–V05, D01–D12). This run reads that as scope approval for draft-labelled, preview-only builds of those 30 topics, of the kind allowed for M02 to M06 on 16 December. It lifts `AGENTS.md` rule 4 for preview builds only. It approves no content, source or right, qualifies no topic and permits no production release; the owner should confirm or narrow this reading, including whether these topics may join the preview's review list.

| Item | State |
|---|---|
| Baseline | `integration/wave1-2026-12-22` at `3493403`; master `SSOT.md` as on that commit |
| Wave 1, in progress | The science of each topic as a pure `model.ts`, written from section 2 of its specification and tested against every case of its `draft/fixtures.json`. Six sessions, one topic at a time, on local branches `claude/runtime-*`. No manifest, screen or registry entry yet |
| Wave 2, not started | Manifest, run adapter, Experiment, the six sections from the manuscripts, unit and browser tests, one pilot topic first |
| Registry | Unchanged: preview 22 draft topics, production 0 |
| Remote | Nothing of this work is pushed |

Every gate stays as the entry below records it: T0 to T4 unmet for all 30 topics, source intake and faculty review BLOCKED, owner decisions undecided.

**Next permissible action:** finish and merge wave 1 topic by topic with its checks recorded here; then the pilot of wave 2.

## 24 December 2026 · Lesson manuscripts for Chapters 4 to 7 (Phase B drafts)

On 24 December 2026 the owner asked for the 22 December documents-only work to be finished and pushed. This run read that as the go-ahead to draft Phase B of [PARALLEL_AUTHORING.md](PARALLEL_AUTHORING.md) for the 30 topics C01–C05, F01–F08, V01–V05 and D01–D12. That protocol asks for the scope of each topic specification to be accepted before Phase B; no topic's scope was accepted one by one, so the owner should confirm or withdraw that reading. The run lifts no gate: every topic stays `status: "draft"`, the production build lists no eligible topic, and no runtime code, `topic.ts`, registry entry or test was added.

| Ref | State after the run |
|---|---|
| Local and remote `integration/wave1-2026-12-22` | `1c8649b` plus this record, built on `eed47aa` (see `git log eed47aa..integration/wave1-2026-12-22`). `1c8649b` is the commit the checks below ran on |
| Local and remote `development` | Fast-forwarded to the integration head and pushed after this entry was committed. The push triggers no workflow |
| Remote `main`, review site, GitHub Pages | Unchanged. No pull request opened, no workflow dispatched |
| Registry | Unchanged from the entry below: preview 22 draft topics, production 0 |

**What changed** (221 files, all under `topics/<ID>/` or `chapters/CH04` to `CH06`)

- **Thirty lesson manuscripts.** Each of the 30 topics gained `draft/content.md` (the six sections as learner text, with block markers) and `draft/fixtures.json` (expected values as data, each citing a line of the topic's reference output). Every number a learner reads was printed by the topic's stdlib reference script. Topic specifications moved to revision 0.3 or 0.4 to record what the manuscripts settled.
- **Independent audit and repair.** Worker sessions ran on Claude Sonnet 5.6. Auditors on Claude Fable 5.2 then solved every problem again from the givens without the reference scripts, 474 problems in all, and read each manuscript against its specification and the master. Printed answers reproduced almost everywhere; the errors found were of other kinds: tolerances that accepted an item's own listed slip or rejected its printed answer, statements true only under an unstated condition, a few wrong directions or figures, methods assessed but not taught, internal identifiers and status wording in learner text, and displayed arithmetic that did not reproduce from the figures shown. The worker sessions repaired them and recorded the repairs in each topic's `SSOT.md`. The repaired text has had no second audit.
- **Chapter plans.** The plans were corrected from the findings the topic specifications recorded against them, then compared again with the repaired topics: Cams draft 1.2, Friction and drives draft 1.2, Vibrations (V01–V05) draft 1.2, Dynamics D07–D12 draft 1.2 and Dynamics D01–D06 draft 0.4. Chapter reference outputs only gained lines at the end; topic scripts that cite them by line number still reproduce.

**Checks** (Windows 11, Node 24.23.0, npm 11.21.3, Python 3.11 standard library; run on `1c8649b`, the head before this record)

| Check | Result |
|---|---|
| The 30 topic reference scripts, re-run from the committed files in a scratch copy | PASS: each reproduces its committed output byte for byte (line endings ignored) |
| The five chapter reference scripts of Chapters 4 to 6 | PASS, same test |
| Fixture generation (`make_fixtures.py`, or `--check` and `--fixtures` in D01–D03, D06, D10) | PASS: each leaves `draft/fixtures.json` unchanged; all 30 files parse as JSON |
| Changed paths | PASS: only `SSOT.md`, `draft/content.md`, `draft/fixtures.json` and `reference/` files of the 30 topics, and plan and reference files of the three chapter folders |
| Scan of the changed files for e-mail addresses, local paths and session identifiers | PASS: none found |
| `npm run check` (production) | PASS |
| `npm run test` (production) | PASS, 4,575 tests in 194 files |
| `npm run build` with `verify-dist` (production) | PASS, 0 eligible topics, build `50dd576cf9f6…` |
| Preview-mode check, test and build; browser suite; `scripts/verify-test-reports.mjs`; `scripts/qualify-local.sh`; CI | NA: not run. This run changed no file the application or its tests import |

Limits of this evidence:

- The fixtures are written by the same scripts whose output they cite, so agreement between them is by construction. The independent evidence is the auditors' recomputation, which is recorded in session reports, not in the repository.
- No manuscript has been rendered: nothing parses `draft/content.md` yet, so what reaches a learner depends on a port that does not exist. Lab links in the manuscripts are untried.
- No source was opened. Every teaching statement is recalled and checked numerically only; statements about engineering practice are marked for faculty in each specification.

**Blocked or open**

- Source intake (T0), source checks and faculty review for all 30 topics: BLOCKED, as before. Every readiness gate T0 to T4 stays unmet.
- Owner decisions listed in the chapter plans and topic specifications (the CD, FD, VD, YD and DD series) are all undecided. Three run across chapters: g as 9.80665 or 9.81 m/s²; J or I for moment of inertia; one Experiment mode or Guided and Explore.
- Study time in the Overview: F01–F06 show none (master U2: do not invent a duration); the other families show the planning figure of their specification, marked as an estimate. One rule is needed.
- Assessment hints in D01–D03: the specifications said hints appear only in the review after submission; they now say hints follow a wrong Check with retry, to agree with the master's Assessment row. The owner should confirm that reading.
- Nine values in the D01–D06 plan are quoted from the D03 and D06 topic references because `ch06_reference.py` does not print them (D03 group C at 90 rev/min; D06 coefficients at 16 kg·m²). They need a run of the chapter script by its owner.
- D08 has no practice problem on sharing pulls between bearings away from the balance planes; D01's double-acting load is worked but not practised.
- Seen in passing and not touched: the implemented topic K01 says "At rest" although its model rejects zero speed.

**Next permissible action:** owner review of the pushed integration branch, of the reading of the 24 December instruction above, and of the open decisions; then source intake and faculty review topic by topic. M01 reconciliation and qualification under Q3/Q4 remain the next implementation gate, as before.

## 22 December 2026 · Integration run under the owner's standing delegation

On 22 December 2026 the owner authorised an unattended run and delegated the choices in it. This entry records what that run did; it ended in the early hours of 23 December, India time. It lifts no gate: every topic stays `status: "draft"`, the production build lists no eligible topic, and nothing was pushed, proposed as a pull request, dispatched or published. Decisions taken in the run are provisional working decisions for the owner and faculty to ratify; they are listed in [docs/decisions/WORKING-DECISIONS.md](decisions/WORKING-DECISIONS.md), [PROPOSED-AMENDMENTS.md](decisions/PROPOSED-AMENDMENTS.md) (PA-01 to PA-29, none in force) and [OPEN-QUESTIONS-2026-12-22.md](decisions/OPEN-QUESTIONS-2026-12-22.md).

| Ref | State after the run |
|---|---|
| Local `integration/wave1-2026-12-22` | `23cbfaa` plus this record, built on `339fb2b` (see `git log 339fb2b..integration/wave1-2026-12-22`). `23cbfaa` is the commit the checks below ran on |
| Local `development` | Fast-forwarded from `339fb2b` to the integration head after this entry was committed. Not pushed |
| Remote `development`, remote `main`, review site, GitHub Pages | Unchanged from the audit entry below |
| Registry | Preview 22 draft topics: M01–M08 and K01–K07 by the owner's earlier word, G01–G07 by a provisional working decision of this run that the owner has not confirmed. Production 0 |

**What changed**

- **Chapter 1 (M01–M08) and Chapter 2 (K01–K07).** Each topic had an independent review that recomputed its answer key from first principles without the production model, then repairs. The findings and repairs are recorded in each topic's `SSOT.md`; most were problems that accepted a wrong method, missing givens, statements true only under an unstated condition, slip replies, labels at 320 px and see-through station panels. Work packages WP-01 to WP-15, WP-17 and WP-18 of the working-decisions file are done; WP-16 (replace early-return browser tests by skips with reasons) is not done. M02–M08 and K01–K07 carry draft run adapters for the master S2 run record; no Experiment stores a run yet.
- **Chapter 3, Gears (G01–G07).** The chapter plan (draft 0.2) and all seven topics were written as preview-only drafts: model, Experiment and six sections each, with shared drawing parts in `src/shared/gears`. Each topic then had an independent review of the same kind; its findings are in the topic `SSOT.md`. No source was opened and no faculty member has seen them.
- **Chapters 4 to 7.** Chapter plans and Phase A topic specifications (revision 0.2, draft) with reference scripts for C01–C05, F01–F08, V01–V05 and D01–D12. Documents only; their academic content has not been reviewed.
- **Shared code.** One engine exhibit for stations 1 and 4; a play clock that holds while the page is hidden; a report-only content security policy in the preview build (not enforced: PA-24); the plate scale strip; a guard test that keeps internal identifiers off learner pages; label placement in the shared gear mesh drawing.
- **Records.** Stale lines listed under WP-18 were corrected except three in `AGENTS.md`, which are agent instructions and wait for the owner.

**Checks** (Windows 11, Node 24.23.0, npm 11.21.3; run on `23cbfaa`, the head before this record)

| Check | Production | Preview |
|---|---|---|
| `npm run check` | PASS | PASS |
| `npm run test` | PASS, 4,575 tests in 194 files | PASS, 4,575 tests in 194 files |
| `npm run build` with `verify-dist` | PASS, 0 eligible topics | PASS, 22 eligible topics |
| Browser suite, Chromium, Firefox and WebKit | NA: not run | PASS: 1,617 tests, 1,179 passed, 438 skipped for listed reasons, 0 failed |
| `scripts/verify-test-reports.mjs` | NA | PASS for preview build `cfe35c03c247…`: 1,872 route checks and 180 reflow checks |

Limits of this evidence:

- Browser tests ran on one Windows machine. The 3D stations are exercised on Chromium only, by the suite's own rule. No real phone, screen reader or reference device was used.
- Two earlier three-browser runs failed and were not hidden: `fff0290` showed five failures and `7803de6` one (1,197 passed, 410 skipped). All six were in tests, not in the product: one text reading and one label measurement on Firefox (the reading failed for two topics), and three time limits on WebKit. They were corrected before the run above. The last correction leaves WebKit out of the identifier guard's lesson reading (22 tests), because that reading took six to ten minutes per Chapter 2 topic there; Chromium and Firefox still read every lesson. Three unit test files (`catalogue`, `app`, `plant-inflate`) are load-sensitive and carry a 30 s limit.
- The report gate's allowed-skip table and its floors (unit 4,575; browser 539 per project) were edited in this run to follow the merged suite. The table's own rule asks for a reviewed commit: the owner should review those edits.
- `scripts/qualify-local.sh`, CI and the pinned Linux environment were not run. No qualification is claimed.

**Blocked or open, unchanged by this run**

- Source intake, source checks and faculty review for every topic: BLOCKED (an agent cannot supply them).
- Owner decisions: licence; pull requests #65 and #66; confirmation of #90 and #91; reference devices; enforcement of the content security policy; the preview admission of G01–G07; the gate edits above; the three `AGENTS.md` lines.
- Private-notes details remain in the Chapter 1 specification and in `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` (PA-03, PA-07); removing them from history needs an owner decision.

**Next permissible action:** owner review of this branch and of the decisions files; then, on the owner's word only, push and pull request. Until then M01 reconciliation and qualification under Q3/Q4 remain the next gate, as before.

## 22 December 2026 · Repository audit

Read-only audit of local `development` at `c4b52308d0b139703264db21ff3cf6160ab146a2`. This entry changes documentation only. No approval, eligibility, hosting or CI setting changed. Entries below are dated history.

| Ref | State on 22 December 2026 |
|---|---|
| Local `development` | `c4b5230`, one commit ahead of the remote: the plant part store rename that removes a file-name pair differing only in case. Not pushed; no pull request checks have run on it |
| Remote `development` | `7f07662048b91118e317d44130ad2cda6c1bb15c` |
| Remote `main` | `aaca01573930ed867ae7fc57fa4e11d1ed0e1ac0`; the Cloudflare review site served this commit in preview mode (its `build-info.json`, read over HTTPS) |
| GitHub Pages | Still the 3 December build `740e8ee` |
| Registry | Preview 15 draft topics (M01–M08, K01–K07); production 0. The other 37 catalogue entries have starter specifications only |
| Open pull requests | [#65](https://github.com/cadsanthanam/Theory-of-machines/pull/65) and [#66](https://github.com/cadsanthanam/Theory-of-machines/pull/66) (draft) |

Merges after the 20 December entry, not recorded until now:

- [#89](https://github.com/cadsanthanam/Theory-of-machines/pull/89) merged the Chapter 2 repairs (`79c879e`) into development as `fbdb296`.
- [#90](https://github.com/cadsanthanam/Theory-of-machines/pull/90) promoted `fbdb296` to main as `aaca015`. This is the build now on the review site.
- [#91](https://github.com/cadsanthanam/Theory-of-machines/pull/91) merged `723e02d` into development as `7f07662`: the M05 shaper direction (a draft A-13/X-2 correction) and narrow-screen Chapter 2 diagrams. It is not on main. The Chapter 2 plan and review record still list X-2 as open.

The pull request checks passed on `79c879e`, `fbdb296` and `723e02d`. The owner's authorisation for #90 and #91 is not recorded in this repository; the owner should confirm it here.

Correction to the 20 December entry and the [Chapter 2 review record](../chapters/CH02-kinematics/REVIEW.md): the tested candidate `264641e7cc1fcdfdf06458e96f67235e3b564f14` is not an object in this repository or on GitHub. The tree recorded for it, `2f3a24560cfffc0096a5a85c5a2507fc53fa67c3`, is the tree of `6ee819b`, which is in the history. Cite `6ee819b` for that evidence.

Checks run on `c4b5230` (Windows 11, Node 24.23.0, npm 11.21.3), each in production and preview mode:

| Check | Result |
|---|---|
| `npm run check` | PASS |
| `npm run test` | PASS, 1,215 tests in 99 files per mode |
| M03 `reference.mjs --check` and `edge-reference.mjs --check` | PASS |
| `npm run build` with `verify-dist` | PASS. Production 7 files, home 124,418 B gzip. Preview 171 files, home 128,974 B gzip, largest station M02 at 1,744,604 B against the 2,097,152 B cap |
| Lock file against the pin in `platform-ci.yml` | PASS |
| `npm audit` | 0 reported |
| Browser tests | BLOCKED: no Playwright browsers on this machine |
| Python reference scripts | BLOCKED: Python is not installed on this machine |
| `scripts/qualify-local.sh` | NA: needs Linux |

Scan of every blob reachable from all 130 refs: no credential, key or token and no secrets file. `git fsck` is clean. The three frozen `preview/` blobs equal their pinned IDs. All 36 tracked binary assets match the hashes in their provenance records.

Found and not changed here:

- `scripts/verify-test-reports.mjs` still requires zero skipped browser tests and the 3 December suite titles, so `platform-ci.yml` cannot pass (open since 16 December). The last formal qualification is still run 47141528857 on `740e8ee`. Firefox and WebKit have not run on the current code.
- Master A3: M01 imports M04's scene, view, station and assets with no declared dependency. K04, K05 and K07 import `Rig` and `view` from K01 and K03. The generator checks only the `src/shared` boundary.
- Master S2: the M03, M04, K01, K02, K05 and K06 models do not use the common run contract.
- `AGENTS.md` item 4 and its last line, the README (master revision and live link), the headers and readiness sections of the M02 and M04–M08 topic specifications, and 13 `tests/README.md` files describe an earlier state.
- The Chapter 2 sequence exception, F17, F18, FK-1 to FK-16 and CK-41 remain open.
- Four tracked files give the file name and hash of the private lecture notes, and the Chapter 1 specification states the given dimensions of two of their problems. Whether this may stay public is the owner's decision under OI-14.
- The repository has no licence file (master D2 leaves the licences undecided).
- A compiled Python cache file was committed and removed on 18 December; `__pycache__/` is not ignored.
- 72 of the 128 remote branches are unmerged. `learner-interface-polish` holds a six-entry tree and must not be merged.

Next permissible action: the owner decides whether to open a pull request for `c4b5230` and records the authorisation for #90 and #91. The review listed in the 20 December entry is unchanged. Keep the production allowlist closed.

## 20 December 2026 · Chapter 2 local review

[Current record and finding dispositions](../chapters/CH02-kinematics/REVIEW.md). The repair starts from development `5274908b7a742e5f1998d0a178effd6d06c1fb07`. Main `03037e918c9b24068dfd67d60c1e4e78444b7ae0` had the same tree. Public metadata identified a preview build. Candidate code `264641e7cc1fcdfdf06458e96f67235e3b564f14` passed both local build modes, lint, type checking and 1,215 tests per mode. The record links the focused tests and identifies the measured builds. The subsequent record-only commit does not change the application.

F01–F16 and F19 have candidate corrections. F17 and F18 remain open. The next permitted review covers FK-1 to FK-16, rights, the sequencing exception, student observations, manual accessibility and physical hardware. CK-41, academic approval and release eligibility remain open. No remote branch, deployment or CI configuration was changed. Entries below are dated history.

## Verified baseline (3 December 2026)

| Item | Identity / state |
|---|---|
| Master SSOT | v0.9; approval commit 9d1650b89e953338ab0683c961940ea8b42be85e; scoped UI-06A–G; final freeze open |
| Tested application source | 740e8eedfac968d2dd35eed78ba62cbda9f93566 |
| Qualification | [47141528857](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47141528857), preview + production matrices passed; 38 unit and 72 browser tests across both |
| Public preview | [v2.1](https://cadsanthanam.github.io/Theory-of-machines/); [deployment 47143778784](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47143778784); 13 public file hashes verified via HTTPS |
| Deployment evidence | [ui-v21-preview-result.json](../deployment/ui-v21-preview-result.json); evidence commit 436152c1202c7bcb0ed6dad43196dd86f3c16d84 |
| Rollback | v2.0 exact archive, recorded in deployment evidence; Actions archive retention is finite; owner should keep verified archives locally |
| Catalogue | 52 entries; 312 section routes; not an approved syllabus |
| Native M01 | [draft review SSOT](../topics/M01-links-joints/SSOT.md); six sections and SVG model review slice; not release-enabled |
| M03 | [v0.6 draft](../topics/M03-four-bar/SSOT.md); legacy preview preserved; native migration not completed |
| Other topics | 50 planned catalogue entries; no authored topic SSOTs on this baseline |

## Open requirements (not waived by the preview)

- UI-06H owner visual review and freeze; shared session/run contracts S2/S3 and E1/E2 production storage/evidence; first topic U7 genuine 3D reconciliation or explicit approved policy; full M01 academic/science/source and rights disposition.
- Q2 real-device performance and manual accessibility/zoom, remaining workspace patterns as needed; approved syllabus and reviewer/reference-device decisions; production host/header/security qualification.
- Production currently excludes all draft lesson entries. The build verifier and tests explicitly protect the current M01-only draft review and all-planned production baseline. Before releasing a topic, update these baseline-specific assertions and registry allowlists under an approved scope, maintaining isolation and cumulative coverage.
- The lock is established for the current baseline; future dependency changes require reviewed resolution, locked install and regression. Historical audit and source documents do not confer current approval.
- Private source originals are not in Git; request cleared source material from the owner when needed. Do not reconstruct missing content or claim review of unavailable sources.

## Open proposals (no gate lifted)

- 15 December 2026: Chapter 1 experiential redesign, [master plan](../chapters/CH01-mechanisms-machines/MASTER_PLAN.md) draft 1.3 and [draft chapter SSOT](../chapters/CH01-mechanisms-machines/SSOT.md) revision 0.4. Proposes two experiential tabs (Experiment, Plant visit) and a chapter summary page for M01–M08. The owner approved the chapter decisions in principle on 15 December 2026 (chapter SSOT section 9A). Master revision 0.10 (clause list in master section 10) was merged into `development` on 15 December 2026 as PR 2 (`7e6879a`). It approves structure only: no asset, pilot, topic start or release, and every gate below stays in force. The pull request sequence is in plan section 11A. Row 3, platform contracts (section labels, manifest `plantVisit` and `loadPlant`, hidden Plant visit link and `sub=plant`), is the first code change; no topic declares a station yet. Asset rule: no proprietary CAD licence; free tools, code or openly licensed assets only (chapter SSOT PV12). Row 3 was merged as PR 3 (`244d405`) and row 5, the 3D dependency intake (`three` 0.187.0, `@react-three/fiber` 9.8.1, exact pins, notices ported from the evaluation branch), as PR 4 (`0290f54`). Row 6, the Plant visit shell (`src/shared/plant/`: lazy stage, shared lighting, Full, Light and Poster rungs, context-loss and no-WebGL fallback), is added in the next pull request. It is not imported by the app yet, so the home bundle is unchanged (gzip JS+CSS 122,332 bytes). A one-off build of the test harness measured the lazy 3D chunk at 251.6 kB gzip (935.8 kB raw) before any station model; this is the starting figure against the 2 MiB extra-transfer target. Row 4 (M01 "Try a joint", M01 SSOT revision 0.5, owner approval 15 December 2026) rebuilds the M01 Experiment as one screen with an automated X1 clutter test; Assessment, Concepts, notebook and model code are unchanged, and guided observation capture is removed from the Experiment (consequences are listed in the M01 SSOT). No frame-rate or real-device measurement has been made, and `verify-dist` still sums all assets, so it must be revised before the first station imports the shell.
- 16 December 2026: [Plant visit enhancement plan](PLANT_ENHANCEMENT_PLAN.md), approved by the owner with four decisions delegated and recorded in section 7; implemented phase by phase, preview build only (progress log in section 8). Phase 1 (pick parts, Undo, Reset station) is merged into `development` (pull request 23). Phase 2 (lever, rod and pivot-distance choices; 12 choices; M05 topic SSOT section 2C updated) is merged (pull request 28). Phase 3 (part shapes and materials, Neutral tone mapping; code-built geometry, no asset) is merged (pull request 30). Phase 4 (generated studio environment map, soft shadow on the full rung, licence and size gates) is in its own pull request: `npm run check` clean, unit and Chromium e2e passed in preview mode; not run on real devices. After phase 4 the owner can test the plan's whole sequence in the preview build; faculty review, OI-11 and OI-12 remain open. No gate or approval changed; faculty review, reference machine (OI-11) and reference devices (OI-12) remain open.
- 17 December 2026: [Photoreal benchmark for the shaper station](PLANT_ENHANCEMENT_PLAN.md) (plan section 9, owner request: the Plant visit must look like a rendered workshop). Route chosen: hybrid, with a Blender-rendered room backdrop, a matching lighting map and a baked shaper casting, all original work generated by scripts in `topics/M05-quick-return-mechanisms/assets/src/`, and the moving drive still live in three.js; no new runtime dependency (three's `GLTFLoader` is already in the pinned package). `verify-dist` now counts `.hdr`, `.jpg` and `.glb` assets against the 2 MiB lazy cap (key `gzipAssets`). Only the shaper station is changed; the other seven stations are not started and wait for the owner to approve this look. `npm run check`, unit tests in both modes and Chromium e2e in preview passed in the container (software WebGL). OPEN: owner approval of the look; faculty recognition review (R8); real-device frame rate; Firefox, WebKit, screen readers; confirmation of the rights statement for Blender-rendered output; no named reference machine (OI-11).
- 17 December 2026: [Movable panel and surface realism](PLANT_ENHANCEMENT_PLAN.md) (plan section 10, owner request): the shaper's choice panel can be moved (mouse, touch, keys) and hidden, with Undo reachable while hidden, and Labels can be hidden; PV3 amended (window controls). A code-made grain bump map and a vignette add realism at no download weight. `npm run check`, unit tests in both modes and Chromium e2e in preview passed in the container (software WebGL). OPEN: real-device frame rate and touch drag on a phone-size tablet; owner approval of the look.
- 17 December 2026: [Plant grand plan](PLANT_GRAND_PLAN.md) and station 2, Fixture bay (owner request: a grand plan, then one station at a time, starting with the first, with better pedagogy). Station 1 is deferred by the chapter SSOT, so station 2 is the first buildable. It follows the new PV15 loop (optional guess, test, model-tied feedback, count, "what did you learn"), uses the shaper's visual pipeline (rendered bay, baked table, live bars) and the M02 model, and shares its frame with the 2D Experiment. The floating panel, panel drag, grain and a scene kit moved to `src/shared/plant/`. `verify-dist` now measures the 2 MiB cap per station (`gzipStations`): shared lazy code, the shared map and that station's files; the cap is unchanged and the measurement is for owner confirmation (chapter SSOT AM-10). Preview only. OPEN: faculty review of wording and setting (OI-08), real-device frame rate, screen readers, the pedagogy upgrade of the shaper, stations 3, 4, 6 and the rest in the order of the grand plan.
- 17 December 2026: station 4, Engine and pump house (owner: "implement any order"; grand plan row C, in-line engine only, topic SSOT 2B, chapter SSOT 0.15). Same PV15 loop as station 2: optional guess of the stroke, turn the handle or press Play until both ends are seen, outcome and comparison from the M04 model, Show the stroke (markers, equation), "What did you learn". Rendered engine house, baked cutaway engine, live flywheel, crank, rod and piston. The crank and angle are shared with the 2D Experiment. Preview only. OPEN: faculty review of wording and setting (OI-08), the 50 mm crank (OI-06), real-device frame rate, screen readers, "Fix a different link" (OI-02), the shaper pedagogy upgrade, stations 3, 6 and the rest.
- 17 December 2026: station 3, Beam engine house (owner: "go"; grand plan row E, crank-rocker only, DRAFT, topic SSOT 2B, chapter SSOT 0.17). Same PV15 loop: optional guess whether the crank turns all the way round, turn the handle or press Play, outcome from the model (beam swing, or how far a non-Grashof crank swings before it stops), Show the rule. Cranks 30 mm (source lengths), 40 and 60 mm (proposals); the 50 mm borderline is not shown. Preview only; the link mapping, the two proposal cranks and the setting are unsourced (OI-02, OI-06, OI-11); no approval or gate changed.
- 17 December 2026: station 6, Drive line and drawing office (owner: "ok proceed and implement the next task in production"; grand plan row F, Oldham drive line only, DRAFT, topic SSOT 2B, chapter SSOT 0.18). Same PV15 loop: optional guess whether the output shaft keeps the input's speed, turn the input shaft or press Play, outcome from the model, Show the circle. Offsets 0, 10 (start) and 30 mm; the 10 and 30 mm offsets, the setting and the circle-diameter source are unsourced (OI-06, OI-08); no trammel, yoke or inversion view (OI-03). Preview only; no approval or gate changed.
- 17 December 2026: station 7, Vehicle bay and fixture shop (owner: asked for the remaining virtual labs to be implemented in detail; grand plan row I, toggle clamp only, DRAFT, topic SSOT 2B, chapter SSOT 0.20). Same PV15 loop: optional guess where in the handle's swing the jaw moves most, move the handle or press Play, outcome from the model, test three handle windows, Show dead centre. The clamp model, dimensions, stop angle and windows are proposals written for the station (OI-04, OI-06, OI-08); displacement only, never force (PV14). No Watt or steering. Preview only; no approval or gate changed.
- 17 December 2026: station 8, Design office (owner: asked for the remaining virtual labs to be implemented in detail; grand plan row J, two-position pivot case only, DRAFT, topic SSOT 2B, chapter SSOT 0.21). Same PV15 loop: optional guess how many peg positions can carry the blade to its second position, pick a case, move the peg and turn the wiper, see how far each mark misses, find the pivot, Show the centre lines. Case 1 is the chapter's checked case; Case 2, the peg range, the tolerance and the setting are proposals (OI-04, OI-06, OI-08); no four-bar synthesis or third position. Preview only; no approval or gate changed. Stations 1 to 8 are now all built as drafts.
- 17 December 2026: station 1, Assembly line (owner: "proceed with next station"; grand plan row G, DRAFT, topic SSOT M01 Plant station section, chapter SSOT 0.19; reverses the N8 deferral at the owner's word). It reuses the station 4 engine and its assets (no new rendered files). Same PV15 loop: choose a joint (crank pin, piston pin, piston in its cylinder), optional guess (only turn, only slide, both), turn the crank or press Play, outcome from the M04 and M01 models, Show the joint type. Preview only; the machine and the three joints are proposals (OI-09, OI-10, OI-11); no bolted joint (the M01 model has none); no approval or gate changed.
- 18 December 2026: [Chapter 2 master plan](../chapters/CH02-kinematics/MASTER_PLAN.md), draft 1.0 (owner request: a comprehensive plan for each topic of Chapter 2, with learning-focused plant visits and virtual labs; documents only). It takes Chapter 2 to be the Kinematics family, K01 to K07, because master P2 defines one chapter per topic family; no file names a "Chapter 2" and the syllabus is not approved, so the plan asked the owner (decision KD-1); the owner confirmed it on 18 December 2026: Chapter 2 is Kinematics, K01 to K07. The plan proposes a second visit to four existing machines with velocity and acceleration arrows, one station per topic, chapter rules for vectors and constructions, 28 new solved and practice cases and a 42 pull request sequence. Every learner number in it was computed by `chapters/CH02-kinematics/reference/ch02_reference.py`, standard-library Python that shares no code with the application: two methods agree to 3.5e-9 (velocities) and 6.9e-7 (accelerations), relative, and the positions equal those of the M03, M04, M05 and M07 models at the 16 poses compared. The seven candidate hand-checks in the K starters were executed and are correct; each starter records that in a new section 7 and is otherwise unchanged. Not done: no lecture notes or textbook were read (every teaching statement is tagged as recalled and needs faculty review), no assessment item is written, nothing is built, and no gate, approval, queue or topic status changes. Owner decision of 18 December 2026 (KD-2, recorded in draft 1.2, section 0.5): no whole machines in the Chapter 2 Plant visit; a new experience on the basic mechanisms only. The plan's station design (second visit to four machines) is therefore superseded and its Plant visit parts are on hold; topics, objectives, numbers and Experiment activities stand. The owner asked for a prompt to collect suggestions from other AI systems first: `chapters/CH02-kinematics/OUTSIDE_REVIEW_PROMPT.md`. Draft 1.3 (18 December 2026): the owner supplied two outside answers (the first cut off inside K05); every number in them was recomputed with the reference run (plan section 13), and the Plant visit is replanned topic by topic as a test bay: five bare rigs for seven stations, measuring marks instead of a dashboard, one fixed view squared for measuring, 2D rung built first. Three wordings of the earlier drafts were corrected (plan 13.4); no objective, Experiment activity or solved case changed. Draft 1.4 (18 December 2026, supersedes the test bay of draft 1.3): the owner supplied the first answer in full and directed that it be the base, with the second answer taken where it is better. The Plant visit is now planned as a strobe bench: the same five bare rigs on a dark bedplate with an etched scale, watched through flashes at equal times, with a locked camera (true-scale front view by default, one fixed tilt view), one kit of six code-built parts and the textbook open assembly of the four-bar as the chapter convention. The first answer's new numbers were recomputed and agree; its wording slips and the items not adopted are listed in plan sections 13.5 and 13.6. Draft 1.5 closes plan 13.7: the four-bar tables of K01, K04 and K05 and the reference output are regenerated in the open assembly (228 table cells re-checked against the reference run, one known rounding note; four-bar positions equal the M03 model's with `branch: 1` at eight angles), the slider-crank stroke ends are named extended stop and folded stop, and five Experiment activities that repeated a station are re-cut to explain instead of find. Draft 1.6 (18 December 2026, owner request for a more intuitive, less cluttered, visually richer design a slow learner can follow): new plan rule 4.6, KF1 to KF13 (a short lesson on reading the dots, named parts, one caption at a time, a hint ladder, slow replay, the same controls in the same place, code-only visual richness, plain words defined on tap); the seven outcome lines rewritten to the plan's own limit of two quantities (six of seven broke it) with a Why? row each; quality rows Q13 to Q15; plan 13.8 records the counts and the ideas not adopted. A hardening pass (plan 13.9, owner go-ahead of 18 December 2026, 15:41 UTC) rechecked every id and section reference, the dot-gap lists and stop numbers against the reference run (all agree) and the aids against the Chapter 1 clutter budget X1: five conflicts were found and fixed (outcome text now one sentence, no tour on entry, five controls on entry, one instruction sentence, two figures on entry), and KD-13 asks the owner to confirm reading X1 as an entry-state limit. Draft 1.7 (18 December 2026): the owner accepted six decisions at 15:47 UTC (decision card "Accept all six"): KD-3 finish K01 to K07 before D01 to D03, KD-5 a five-student test including at least two students who find the subject hard, KD-6 K07 prerequisites K03 and K05, KD-7 declared speeds 10 rad/s, 100 rad/s and 30 rev/min as drafts, KD-8 the strobe bench, KD-13 X1 read as entry-state limits only (KD-12 was decided at 15:41 UTC). Item CK-1 is written: [the Chapter 2 chapter SSOT](../chapters/CH02-kinematics/SSOT.md), draft revision 0.1 (the plan's rules, shared parts, quality bar and open items, mirrored word for word and re-checked by a line-by-line comparison; it authorises no build). It proposes one amendment to the master, AM-K1 (move D01 to D03 after K07 in the topic queue), which is **not** applied to the master; the starters of D01 to D03 and the K starters' section 1 are unchanged. The seven K topic SSOTs changed only in the pointer sentence of their section 7 until slice a (below). Still open for the owner: KD-9 (2D first, one rig for review), KD-10 (order of the bench walk), KD-11; faculty items FK-1 to FK-16. All proposals, untested with students. Slice a (18 December 2026, owner word "go", 15:55 UTC; documents only): the seven topic SSOTs K01 to K07 are rewritten to the topic template, revision 0.2, replacing the starters' sections 1 to 6 (the executed hand-checks are kept as fixtures K0n-F0). Each has objectives mapped to tasks, items and fixtures, a derivation, input tables against the real M03, M04 and M05 domains, 17 to 24 fixtures with expected values from `ch02_reference.py` (141 in all), two unseen items per objective (52 in all, answers from the reference script), task and problem contracts, the exact state sentences, and findings (24 in all, plan 13.10). One plan slip was corrected: the zero of the piston acceleration is at 75.136°, not 75.139°. K07 now states prerequisites K03 and K05 (KD-6). Not changed: the master, the chapter rules, any code, any gate; every gate in each file stays BLOCKED, and the derivations and item wordings are read by no reviewer yet. Build go-ahead (18 December 2026, 16:16 UTC, owner word "proceed with chapter 2 build ... make decisions yourself and close"): KD-9 yes, KD-10 yes, KD-11 not now were closed on the plan's recommendations (plan 11.1, chapter SSOT 9); the faculty items FK-1 to FK-16 gate publishing, not building; K03 and K07 still wait for the M05 turning convention (Chapter 1 audit A-13); each pull request still needs the owner's merge tap. K01 slice b (executed 18 December 2026): `topics/K01-relative-velocity-four-bar/model.ts` (closed-form velocity layer over the M03 pose query) with 28 tests against fixtures K01-F0 to K01-F21 (expected values from `ch02_reference.py` through `reference/make_reference_json.py`); `npm run check` clean, `npm test` 689 passed in preview and in production mode. One fixture was corrected (K01-F18 and K05-F15 take the exact angle arccos(-1/4)). No lesson text, Experiment, station or release exists yet; every gate other than the unit tests of K01 stays BLOCKED. K01 Experiment activities 1 and 2 (owner word 17:18 UTC, "yes i approve, proceed and implement chapter 2"): the first Chapter 2 screen exists in the preview review build only (K01 added to the owner-authorized review list in `scripts/generate-catalogue.mjs`; production is unchanged, still zero eligible topics). `src/shared/kinematics/` holds the arrow kit (fixed scale, shapes, the collect-the-arrows triangle, arrow colours checked at 3:1 on the stage in both themes); `topics/K01-relative-velocity-four-bar/` holds the topic, the Experiment and its tests. Checks run: `npm run check` clean; `npm test` 712 passed in preview and in production mode; browser tests 238 passed, 1 skipped (preview build, Chromium, 10.9 minutes), 8 of them new for K01; axe-core by hand on 12 views, no violations. Not built: Concepts, Solve, Assessment, Summary, Experiment activity 3 (construction kit), the Plant visit station; K02 to K07. Not executed: Firefox, WebKit, a real device. Next permissible action: the K01 text sections (Concepts, Solve, Assessment, Summary), then K02 with the same kits. Build, slice d (18 December 2026): K01 Experiment activity 3 (build the triangle) on a new shared construction kit (`src/shared/construction/`, CK-3 first part); form route only, hint ladder KF13, unmarked; 39 new unit tests, 7 new browser tests, axe by hand clean; preview build only, nothing else of Chapter 2 is built (K01 Concepts, Solve, Assessment, Summary; K02 to K07; the Plant visit). Merge and publish need the owner's tap.
- 19 December 2026: Chapter 2 build slices on the review branch (preview build only, nothing published beyond K01 activities 1 and 2): K01 activity 3 and the shared construction kit (`src/shared/construction`), then the Experiment sections (three activities each) of K02, K06, K05 and K04, with shared arrow, rig and `BuildActivity` code. Each has model, view and build unit tests against the independent reference and browser tests; the construction activities use the form route only. Not built: K03 and K07 Experiments (they wait on the turning convention, audit A-13), the Concepts, Solve, Assessment and Summary sections of K01 to K07 (still "Draft: not written yet"), the strobe-bench Plant visit, pointer drawing, marked items. The five-student test (KD-5) and faculty review (FK items) have not happened.
- 19 December 2026: Chapter 2 Solved problems and Assessment pages for K01, K02, K06, K05 and K04 (preview build only): four solved problems (two worked with two methods each, two practice) and eight questions per topic, on one shared page set (`src/shared/learning`). Every marked answer is computed from the topic's model and compared in tests with the value printed in the SSOT. Not built: Concepts, Introduction and Summary of all seven topics; K03 and K07 (no Experiment, Solve or Assessment; they wait on the turning convention, audit A-13); the Plant visit. Items that ask for a drawing are answered by numbers. Item wording has had no faculty review.
- 19 December 2026: Chapter 2 K03 (Compound linkage velocity) Experiment (three activities), Solved problems and Assessment, preview build only. K03 does not wait for the M05 turning convention (audit A-13): it uses the chapter's counter-clockwise rule, and A-13 stays a Chapter 1 reconcile. Model checked against the SSOT table and fixtures; every marked answer compared with the SSOT. Not built: K07; Concepts, Introduction and Summary of K01 to K07; the strobe-bench Plant visit; pointer drawing; marked items. Item wording has had no faculty review.
- 19 December 2026: Chapter 2 K07 (Coriolis acceleration) Experiment (three activities), Solved problems and Assessment, preview build only. The model matches every fixture of the topic SSOT; every marked answer is compared with the SSOT. All seven Chapter 2 topics now have an Experiment, Solved problems and Assessment. Not built: Concepts, Introduction and Summary of K01 to K07; the strobe-bench Plant visit and station 2.7; pointer drawing; marked items. Item wording has had no faculty review.

## Next permissible work

Owner reports successful Windows local setup and browser launch on 3 December 2026. This verifies the interactive local setup only, not full dual-mode qualification or an explicit visual freeze. Reconcile M01 topic SSOT with master v0.9 and approved science/rights, complete applicable shared requirements and execute Q4. No M02 implementation before the preceding gate. Local-first operational setup does not imply completed platform or academic qualification.

Local-first setup and browser operation are owner-confirmed; full Linux/WSL dual-mode qualification remains unexecuted. No new public build is required for operational-only changes.

## M01 foundation slice — development candidate

Introduces the S2 model-neutral canonical JSON / SHA-256 identity and immutable run types, M01 swept-run capture adapter using the existing pose solver, versioned provenance for new pose-dependent notebook records, and topic-local scientific regression tests (including the relocated 600-pose oracle), an actual IndexedDB browser-record assertion and a strengthened minimum unit test gate (24 per build mode). Existing records are preserved. The on-screen live session still uses the previous preview state; this is not full S3 session admission, E1 import/migration or E2 qualification. No change to master, physical equations, lesson content, visual freeze or M01 approval status. Local candidate tests and full qualification are pending; no Actions run authorized. F01 was committed at 74cdf6ccd3caae663e5216bbe3078527f6c4f322; no new executed qualification evidence supplied.

## F02 — live run/cursor session (cumulative development candidate)

F02 integrates the M01 admitted run with the actual experiment, metrics, inspector, pose-dependent assessment and notebook capture. New shared latest-request admission rejects obsolete/mismatched results, preserves input identity and accepts an abort signal; no worker is introduced for this analytic model. The topic-local session owns committed settings, cursor, 30-case history, invalid draft flags and playback. The camera remains mounted while no current geometry is shown. The original physical model and lesson content are unchanged. Static review also corrected the F01 exported swept-model type (otherwise callers could not access query without narrowing). Seven additional unit tests and one cross-browser session regression (three projects per mode) were authored; mandatory thresholds 31 unit and 39 browser per mode, with explicit session-suite count. Existing local setup confirmation is not a pass of F01/F02. No GitHub compute or publication authorized. Next: execute cumulative local F01/F02 checks, repair any defects, then F03 notebook/import/export and evidence integrity, preserving M01 science/rights/visual/3D and formal release gates. Do not start M02.

## F03 — notebook and evidence (development candidate)

Adds bounded versioned notebook codec, atomic merge/delete/clear, partitioned backups, registry-gated import validation, M01-owned re-solve and regrading, three actual paused comparison captures, detail/print/CSV outputs and legacy read-only/ungraded handling. Existing DB identity, prior records, master, equations and lockfile retained. F01/F02 execution evidence still not supplied. F03 adds nine unit tests and one three-browser notebook backup/restore regression; mandatory minimums 40 unit and 42 browser per mode. Local execution pending. No Actions or publication. Next: local cumulative qualification and repair; F04 first-topic source/science/rights/3D policy reconciliation and remaining common requirements (persistent display preferences, reference devices, production host and syllabus decisions). No M02 implementation before M01 gate.

## F04 — M01 reconciliation (development candidate)

Reconciled the initial M01 source range and four embedded illustrations privately; no rights-cleared textbook originals are available. Draft M01 revision 0.4 specifies analytic spatial convention, independent fixtures, learning map and Q4 gates; content 0.2.0/data schema 3, supported prior content retained ungraded. Adds stable task/problem IDs, explicit non-home comparison captures and admitted-pose grading, with original explanatory text and unchanged model API/lockfile. Recommend permanent 2d-only for M01 but owner approval is BLOCKED; current SVG is not WebGL. No new dependency or deployment. Five unit and one three-browser regression authored, minimum 45 unit / 45 browser per mode. Added explicit rotation orthogonality/determinant/rigid-distance properties. F01–F04 local execution and independent faculty/rights/device/visual approvals remain open. Next: owner policy decision and F05 local cumulative qualification/repair; no M02 before M01 gate.

## Parallel academic authoring bootstrap — 4 December 2026

50 new nonempty topic-specific draft SSOT starters and 51 standalone prompts (M03 reconciliation included) prepared. M01 and M03 existing SSOTs preserved. No new manifest, runtime, registry, dependency, qualification or publication. Master Q3/Q4 sequential production integration remains binding. T0/T1 completion, independent calculations and approval needed for every new draft; candidate dependency edges not approved. See [protocol](PARALLEL_AUTHORING.md) and [prompt index](TOPIC_PROMPTS.md). Coordinator reviews topic-local drafts before merge. M01 F05 pending. Earlier catalogue counts describe historical baseline.

## Deferred final experiential-learning phase — 9 December 2026

Owner requested planning only, after the complete base platform and course content population, all previous phases and formal qualification/release. [Industrial experiential learning / gamification SSOT proposal](DEFERRED_EXPERIENTIAL_LEARNING_SSOT_PROPOSAL.md) recorded at `8c39b4bb7a6b8e078cec9600b07c3040e41a134d`; coverage cross-check matches all 52 provisional catalogue IDs exactly once. This is a non-normative deferred draft under master P2/P3; no implementation authority, no new topic/physics/registry/dependency changes, no CI dispatch or publication. G0 is BLOCKED pending full base closure and explicit activation approval. At activation reconcile into the master and owning topic SSOTs before code. All current next actions and parallel academic authoring/sequential Q3/Q4 gates remain unchanged.

## Pull request checks — 16 December 2026 (development candidate)

New `.github/workflows/pull-request.yml`: on pull requests to `development` or `main` only, read-only permissions, SHA-pinned actions, exact Node install, `npm ci` with a lock-unchanged check, `npm run check`, unit tests, `npm run build` (allowlist, identity and budget), Chromium e2e including the accessibility sweep, in production and preview mode. It never deploys or touches the Pages record. Firefox and WebKit are NOT run there yet (OPEN); they stay in the manual `platform-ci.yml`.

Drift found while writing it: the lock hash pinned in `platform-ci.yml` and `scripts/qualify-local.sh` still named the 3 December lock, so both would have failed since the 3D dependency intake (PR 4). Both now pin the current merged `package-lock.json` (sha256 91ad1fa1...bed68d). `scripts/verify-test-reports.mjs` also hard-codes the old suite titles and counts and a zero-skip rule, so `platform-ci.yml` is expected to fail at that step until it is reconciled (OPEN, not fixed here). Coverage reporting needs a new pinned dev dependency and is deferred to its own explicit lockfile change.
## Accessibility sweep — 16 December 2026 (development candidate)

M01 preview, six sections x light/dark x 1366/390/320 px = 36 states, Chromium, container only. Before: axe `scrollable-region-focusable` failed on Concepts and Summary at 320 px (pair table not keyboard reachable); many targets under 44 px (sidebar topic links 38 px, brand, rail link 36 px, breadcrumb, footer About, details summaries, inline action links). After: 0 axe violations, 0 targets under 44 px, 0 horizontal overflow, enforced by `tests/scaffold/e2e/accessibility-sweep.spec.ts` (preview build only). Pair table wrapper is now a focusable labelled region. NOT tested: Firefox, WebKit, real devices, screen readers, 200 % zoom; these stay OPEN. Inline links inside running text are exempt from the 44 px rule.

## Live review preview on Cloudflare — 16 December 2026 (owner decision, development candidate)

Owner decision (16 December 2026): the project is greenfield and unshared, so each merged step is published for real-time testing instead of held back. This is a REVIEW PREVIEW, not final production: draft content, faculty review pending, no topic production-eligible, search engines told not to index (`robots.txt`, `X-Robots-Tag`). The preview-mode footer says so.

Mechanism: committed `wrangler.jsonc` (static assets from `dist`, no Worker code, no secrets, no new dependency; `npx wrangler` is fetched by Cloudflare as before). Its build command is `TOMM_BUILD_MODE=preview npm run build`, so the strict `scripts/verify-dist.mjs` allowlist still runs. Preview mode additionally emits `dist/_headers` (noindex, nosniff, no-referrer, permissions policy, frame deny), allowlisted in verify-dist for preview mode only; production mode emits none. A committed config stops wrangler autoconfig, which previously added `dist/.assetsignore` and failed the gate. No content security policy is set yet (OPEN: needs measuring against the 3D stage first).

Gate before merge stays the pull request checks. Cloudflare dashboard (owner): set the production branch to `development` under Settings > Build > Branch control; other branches then run the Preview command instead of deploying. Verified locally only with `wrangler deploy --dry-run` (build, gate and asset read pass); the first real deploy is observed by the owner.

## Home budget measures the entry closure — 16 December 2026

`scripts/verify-dist.mjs` now sums the gzip size of the entry closure only (assets referenced by `index.html` plus their static imports, `scripts/entry-closure.mjs`) against the 250 KiB home budget, and reports lazy chunks separately (`gzipLazy`, capped at 2 MiB gzip, the SSOT U7 extra-transfer target). Measured: preview home 123,626 B and lazy 25,308 B (the old all-assets sum was 148,800 B); production home 122,413 B, lazy 0. Needed before the first station imports the Plant shell, whose lazy 3D chunk is about 251.6 kB gzip. Covered by `tests/bootstrap/entry-closure.test.mjs`.
## Branch inventory — 16 December 2026

`docs/BRANCH_INVENTORY.md` groups every remote branch by what it supplies and sets the porting rules (no wholesale merges, provenance in each PR, statuses never upgraded). Deleting branches is proposed, not done; the owner decides.

## M05 pilot, step 1: crank and slotted lever model — 16 December 2026 (development candidate, preview only)

`topics/M05-quick-return-mechanisms/model.ts`: pure O(1) model (validation, analytic extrema, reversal angles, timing, pose, inverse design) ported from the draft SSOT equations on `authoring/m05` (commit 1470d2a). 13 unit tests compare it with the independent Python cross-check rows F-C0 to F-C5 and F-C8 (tolerances from the draft: 1e-10 m, 1e-9 deg-equivalent, ratio 1e-10) and check closure residuals over 720 samples, phase labels, out-of-range rejection and the pilot preset (ratios 2, 1.71, 2.39). Pilot decisions are recorded in chapter SSOT 0.6. NOT done: topic registration, any screen, the 3D station; source rights, Whitworth stroke dimension and faculty approval stay OPEN. The topic is not in the preview allowlist, so nothing learner-visible changed.

## M05 pilot, step 2: "Try the shaper" screen — 16 December 2026 (development candidate, preview only)

M05 is registered in the preview build only (`REVIEW_AUTHORIZED = ['M01','M05']`; production unchanged, still no draft topic). `topics/M05-quick-return-mechanisms/TryShaper.tsx` is the one-screen Experiment described in the M05 topic SSOT section 2B and chapter SSOT 0.7. Verified in the container, Chromium: `npm run check`, 77 unit tests, 33 e2e in preview and 27 in production (6 skipped), including the new M05 clutter-budget, live-handle, equal-time-marks (16 and 8 at 100 mm; 15 and 9, Q 1.71, at 80 mm) and honest-placeholder tests, and the accessibility sweep extended to M05 (axe, 44 px targets, overflow; 72 states). OPEN: Firefox, WebKit, real devices and screen readers; faculty approval of every M05 figure and number; reference machine OI-11 and devices OI-12; the Plant station, what-if cards and other M05 sections are later steps.

## M05 pilot, step 3: Plant station — 16 December 2026 (development candidate, preview only)

M05 declares `plantVisit` (route `experiment?sub=plant`). `Plant.tsx` (clock, choices, outcome) and `PlantScene.tsx` (code-built 3D shaper from `cslPose`) load lazily through the shared shell; the shell's More disclosure now accepts station content. Entry closure unchanged (123,885 B gzip against 250 KiB); lazy 3D 288,479 B gzip against the 2 MiB cap. Verified in the container, Chromium with software WebGL: `npm run check`, unit tests, 39 e2e in preview (new: station entry and controls, full-turn outcome 2.0 and 2.4, X-ray display only, poster rung with no 3D request, 2D Experiment requests no 3D code, accessibility sweep including the station) and the production run. OPEN: R1 to R8 acceptance review; real-device frame rate and WebGL; part tapping, schematic inset, orbit, still-image captures; clockwise (3D) versus counter-clockwise (2D) drive sense; reference machine OI-11 and devices OI-12; faculty approval.

## M05 shared session between the 2D Experiment and the Plant visit — 16 December 2026 (development candidate, preview only)

The crank radius and driver angle now live in one page-level session (`shaperSession`), so switching between "Experiment" and "Plant visit" keeps the same case and angle (chapter SSOT N6, X3). Playback pauses on navigation; marks and the Plant outcome restart. New e2e test for the round trip. Found by Codex review of PR 16.

## Theme refresh (design v3.0) — 16 December 2026 (development candidate)

Review finding resolved: master SSOT U3 bans decorative gradients and glass, so the stylesheet uses none (flat accent, opaque header). U3 base tokens and shape tokens are revised in master revision 0.11 to the v3.0 values.

Owner asked for a more modern look. Done with tokens and one extra stylesheet, no new dependency: refreshed palette (indigo accent, cooler neutrals, deeper dark mode), larger radii, layered shadows, translucent header, pill section tabs, gradient primary buttons, gentle hover lift; motion respects prefers-reduced-motion. Kinematic role colours, sizes and layout are unchanged. Contrast of the main token pairs measured at 6.1:1 or better for text and accent, 3.7:1 or better for control borders; axe (including colour contrast) and the 44 px target checks pass across 36 states plus M05 in Chromium. CSS size change within budget. OPEN: not yet seen on real devices or other browsers; brand colour and logo are the owner's to choose.

## Plant visit entry points — 16 December 2026 (development candidate, preview only)

Owner could not find the tour. Added: home-page panel, catalogue link, sidebar and drawer link, and the station map `#/plant` (eight proposed stations, one open); station page links back to the map. All appear only where a topic declares a Plant visit (preview: M05); production unchanged and `#/plant` is "Page not found" there. Verified in the container, Chromium: unit tests both modes (79), e2e preview and production, accessibility sweep now covers home, catalogue and the map. OPEN: the multi-station walk-through needs approved stations 2 to 8 (sources, heroes, rights); interim departure from N7 recorded in chapter SSOT 0.9.

## M02 Experiment and counting model — 16 December 2026 (development candidate, preview only)

M02 is registered in the preview build (`REVIEW_AUTHORIZED` now M01, M02, M05; preview registry 3). `model.ts` counts nominal planar mobility for the 23 reviewed cases, checked against the independent ledger ported from `harden/m02` (2bf73d18); `TryMobility.tsx` is the one-screen "How many hands?" / "Count it" Experiment on four shapes. Other sections say "Draft: not written yet". Topic SSOT 0.2-experiment, chapter SSOT 0.10. Not claimed: faculty review, rights, real-device and screen-reader checks.

## M01 learning-flow pass — 16 December 2026 (development candidate, preview only)

Concepts now lead with one-sentence gists and open full text on demand; the authored activities A001 and A003 appear as one-tap quick checks under their figures; Recap has a four-prompt recall check; the slider label overlap is fixed. No model, evidence or assessment change. M01 SSOT 0.6. Not claimed: faculty review, screen-reader and real-device checks, true spaced review.

### Owner decision on M02 to M06 preview builds — 16 December 2026

The owner answered a decision card in the project thread (16 December 2026, 10:04Z): "Allow preview-only M02 to M06" rather than waiting for M01 qualification. This is the owner's scope approval for draft-labelled preview builds of M02 to M06, one topic at a time, in `development` and the preview deploy. It lifts the STATUS "do not begin M02" gate and AGENTS rule 4 for preview builds only. It does not qualify M01, does not approve content, sources or rights, and does not permit production release.

Theme fix found by the M02 PR's CI: link and button colours no longer transition (only brightness and shadow do), because a theme switch right after opening the M02 draft page let axe read a half-blended pair (4.24:1). Test added in `modern-design.spec.ts`.

## M03 Experiment and four-bar model — 16 December 2026 (development candidate, preview only)

M03 is registered in the preview build (`REVIEW_AUTHORIZED` now M01, M02, M03, M05; preview registry 4). `model.ts` is the exact four-bar model from the topic SSOT, passing all 24 independent fixtures plus a random closure property test; `TryFourBar.tsx` is the one-screen Experiment. The earlier static demonstration stays reachable from More. Other sections say "Draft: not written yet". Topic SSOT 2A, chapter SSOT 0.11. Not claimed: faculty review, rights, real-device and screen-reader checks.

## M04 Experiment and slider-crank model — 16 December 2026 (development candidate, preview only)

M04 is registered in the preview build (`REVIEW_AUTHORIZED` now M01, M02, M03, M04, M05; preview registry 5), under the owner's 10:04Z decision to allow preview-only M02 to M06. `model.ts` is the frame-fixed slider-crank (position, dead centres, stroke), tested against an independent 60-digit reference (`tests/make-reference-frame.py` writes `tests/reference-frame.json`; the draft SSOT ledger values F01 to F06, F12, F15, F17, F24, F26, F27, F30 are asserted equal inside the script). `TrySliderCrank.tsx` is the one-screen Experiment "Turn the crank". "Fix a different link" is not built: the link-to-machine mapping is open (chapter SSOT OI-02). Other sections say "Draft: not written yet". Topic SSOT 2A, chapter SSOT 0.12. Not claimed: faculty review, rights, real-device and screen-reader checks.

## M06 Experiment and double-slider model — 16 December 2026 (development candidate, preview only)

M06 is registered in the preview build (`REVIEW_AUTHORIZED` now M01 to M06; preview registry 6), under the owner's 10:04Z decision to allow preview-only M02 to M06. `model.ts` holds the position model of the three double-slider machines (elliptical trammel, Scotch yoke, Oldham coupling), tested against an independent 50-digit reference (`tests/make-reference.py` writes `tests/reference.json`; the draft SSOT ledger positions T1 to T8, Y1 to Y5, O1 to O5 are asserted equal inside the script). `TryDoubleSlider.tsx` is the one-screen Experiment "Trace the path". No inversion view and no mapping between the machines: that waits for sources (chapter SSOT OI-03). Other sections say "Draft: not written yet". Topic SSOT 2A, chapter SSOT 0.13. Not claimed: faculty review, rights, real-device and screen-reader checks.


## Plant visit: engine runs on slow devices, Look around, less text — 17 December 2026 (development candidate, preview only)

Owner request (17 December 2026): the engine did not run for them, pan/zoom/rotate like a 3D viewer, and less text. Cause found for the first: Play used a 100 ms frame cap (a device that draws 4 to 10 frames a second ran the machine at a quarter speed or less: measured 12 deg/s against 45 at 1920 by 1080, device scale 2, software WebGL) and stopped itself when the page reported `document.hidden`. One shared clock (`src/shared/plant/usePlayClock.ts`, 250 ms cap, no hidden stop) now drives the engine and shaper Play buttons. The owner's own browser and GPU were not available, so this is the measured cause, not a confirmed match. Look around: `camera.ts` (pure limits and projection), `ViewRig.tsx` (OrbitControls), `ViewTools.tsx`, `viewStore.ts`; chapter SSOT 0.16 (PV3, PV4). Text: title bars and status pills removed, shorter chips and instructions. Tests: `tests/scaffold/camera.test.ts`, `play-clock.test.tsx`, `e2e/plant-look-around.spec.ts`, and the M04 hidden-host Play test.

## Chapter 1 audit, phase 0 truth fixes — 18 December 2026 (development candidate, preview only)

Owner (18 December 2026): asked for an audit of all stations and Chapter 1 topics as a master build plan, then "can you proceed with identified enhancements". The audit and plan are in `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` (non-normative). Phase 0 of that plan is implemented at commit `0100c56`; everything stays preview-only draft content and no approval or gate changed.

| Plan item | What changed | Evidence |
|---|---|---|
| P0-1 (A-01, A-02, A-21) | Station 7 learned line takes its ordering from `ranking()` and says "less and less" only over the last part of the swing (the rate peaks near 45° of handle); the Experiment's dead centre names A, B and C; "moves" for "pulls" | `topics/M07-special-linkages/tests/station.test.ts` |
| P0-2 (A-04, A-05) | Station 3 beam swing adds the two exact limit poses in closed form: the 60 mm crank shows 125° (exact 124.79°), was 124°. Learned line and Experiment state the general shortest + longest rule | `topics/M03-four-bar/tests/station.test.ts` (two-triangle check to 0.01°) |
| P0-5, P0-6 (A-03, A-08, A-09, A-10, A-20) | Stations 1, 2, 6 and the double-rocker line say only what is shown; station 2's equation panel bridges the plane count to station 1's count in space | the three `station.test.ts`, `fourbar.spec.ts` |
| P0-7 (A-17) | A station's Next opens written Solved problems (M01 only), else the next station, else the station map; never a "Draft: not written yet" page. `src/app/plant-visit.ts` `stationExit`, `src/app/StationNext.tsx` | `tests/scaffold/plant-visit.test.ts` (reads each `Lab.tsx`), `plant-visit-entry.spec.ts` |
| P0-3 (C-03) | The accessibility sweep visits all eight stations with their panels open. It found two faults, both fixed: station 8's three sliders (36 px, now 44 px) and the still-image view, a scrollable region that could not take keyboard focus (now a labelled, focusable region) | `tests/scaffold/e2e/accessibility-sweep.spec.ts` |
| P0-4 (C-01, C-02) | `Build verified` and `w1-evidence/dist-manifest.json` also record `servedStations`: text at gzip size, binary files at raw size, the shared studio map only for a station with no light map of its own. The 2 MiB cap and its gzip method (master Q2) are unchanged | `tests/bootstrap/station-transfer.test.mjs` |
| P0-9 (A-16, A-18) | Chapter SSOT 0.22: Oldham circle retagged `[Checked]` (source still open); a `[Verify]` note on the steering symbol | chapter SSOT change log |

Checks run on `0100c56` in a cloud container (Node 24.23.0, Chromium, software WebGL): `npm run check` clean; unit tests 598 passed in preview mode and 598 in production mode; browser suite 200 passed and 1 skipped on the preview build, 50 passed and 151 skipped on the production build; both builds verified. Not run: Firefox, WebKit, real devices, screen readers.

Transfer record of the preview build at `0100c56` (bytes, on top of the entry bundle):

| Station | `gzipStations` (the capped figure) | `servedStations` (record only) |
|---|---|---|
| M01, M04 | 1,437,112 | 1,985,549 |
| M02 | 1,595,245 | 2,169,459 |
| M03 | 1,265,961 | 1,788,523 |
| M05 | 1,415,301 | 2,038,231 |
| M06 | 1,005,624 | 1,297,581 |
| M07 | 1,018,187 | 1,196,688 |
| M08 | 948,151 | 1,171,577 |

Both columns count all lazy code (433,255 bytes) as an upper bound; measured by hand for the audit, one station loads about 300,000 bytes of it. With that upper bound the as-served record of M02 is above 2 MiB (2,097,152) and M05 is 97 percent of it; with the measured code M02 is 97 percent. This is the case for plan item P1-1 (ship `.glb` and `.hdr` compressed).

Follow-up on the same day: the first pipeline run of `0100c56` (run 50254039165) failed in the preview job. The station sweep as first written loaded 48 3D scenes, which doubled the load on the two-worker runner (24.0 minutes against 11.5 on the base), and two long M05 station tests ran past the 30 s default (30.5 s and 34.4 s; 15.9 s and 15.7 s on the base). Fixed in the next commit: each station is now loaded once and measured at three widths and in both themes by resizing that page, plus one pass of its still-image view (8 loads, 56 measurements); the four long M05 station tests have the 90 s budget their neighbours already had. The still-image pass fails for every station if the focusable-region fix is removed.

Review finding on `fabe295` (Codex, P2, verified): the 2D four-bar Experiment's length rule said "the shortest link can turn all the way round" also when the learner fixes the shortest link, where that link stands still and the two links joined to it turn (the double-crank the screen then shows). The rule now reads "the shortest link can turn all the way round relative to the two links joined to it. Which links you see turning depends on which link is fixed: fix the shortest link itself and the two links joined to it turn instead." (`TryFourBar.tsx`), and the station 3 learned line carries the same qualifier (`station.ts`). The four-bar e2e test now selects the shortest link as the fixed link and reads the rule. Draft wording `[New]`, faculty review pending (F-1).

Observed, not diagnosed: in the 390 px and 320 px sweeps the fourth station opened in one page session (M04) showed the still-image view instead of the 3D stage. The container has software WebGL only, so this says nothing yet about real devices; it is a question for the walk-plan spike (P1-3).

Still open from phase 0: P0-8 (engineering term second in each "Show the ..." panel) waits on faculty items F-2 and F-3. The M09 summary rows for A-01 and A-15 live in pull request 65 (`topics/M09-chapter-summary/summary.ts`) and must be corrected there or after it merges. All wording remains draft, faculty review pending.

Next permissible action: owner review of this pull request; then phase 1 (P1-1 to P1-3) and phase 2 (hands on the machine, station 4 first) of the plan, each as its own pull request into `development`.

## Chapter 1 plan, phase 2: hands on the machine (P2-1, P2-2) — 18 December 2026 (development candidate, preview only)

Owner (18 December 2026): "can you proceed with identified enhancements". Plan items P2-1 and P2-2 of `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md`: the learner takes hold of the moving part on the 3D machine itself, with mouse, pen or finger. Six of the eight stations have it. Draft, preview only; not faculty-reviewed.

| Station | What is taken hold of | Where the value goes |
|---|---|---|
| 4 (M04 engine) and 1 (M01, same engine) | The crank pin: the yellow knob under pin letter A (station 1: "the yellow knob") | Each station's own `turnTo` |
| 3 (M03 beam engine) | The crank pin, pin letter A | `turnTo`; the 60 mm crank stops at its limit under the hand and the stop is recorded |
| 7 (M07 toggle clamp) | The black rubber grip of the handle | `turnTo`; the handle stays between the stop and fully open |
| 2 (M02 fixture) | The hand pins: B, and in the five-bar also D | New `dragHand` (short way, whole degrees, a five-bar hand inside its range), then the same `moveHand` as the slider; an impossible reach is refused in the same words |
| 8 (M08 wiper design) | The peg (placed on the board) and the blade (turned about the peg) | `setPeg`; new `dragTurn`, then the same `setTurn` as the slider, so a full turn by hand counts as a try |

Shared code, `src/shared/plant/`: `drag.ts` (pure arithmetic: ray onto the mechanism plane, angle about a pivot, grab offsets for a turn and for a slide; the store `plantHand`), `PlaneGrab.tsx` (the invisible target: pointer capture, at least 44 px on screen, page scroll held off only while a finger is on the target, stands down while Look around is on), `TurnGrab.tsx` and `SlideGrab` built on it, `HandHint.tsx` (one line over the stage that names the part, gone after the first drag). The scene still solves nothing (X3): every drag ends in the station's own state change, the one its slider calls. The sliders and keys are unchanged and remain the equal route (X9). A grab pauses Play.

Station 6 (M06 drive line) is not done. From the station's camera the input hub is hidden behind the middle disc; the part in reach is the output hub. Turning the output by hand would contradict the station's instruction ("Turn the input shaft and watch the output shaft") and its question. It needs a visible grip on the input side first (a design choice, not made here).

Checks, container only (Chromium with software WebGL): `npm run check` clean; unit tests 613 passed in the preview build and 613 in the production build (15 new: drag arithmetic, `dragHand`, `dragTurn`); e2e 221 passed, 1 skipped in the preview build (11.8 minutes; 25 new tests across the six stations: mouse drag to the station's outcome, the limit or range, Look around takes the drag, touch without page scroll and a target of at least 44 px, keyboard route after a drag) and 50 passed, 172 skipped in the production build. Station sizes after the change (gzip budget method, bytes): M01 and M04 1,441,457; M02 1,599,590; M03 1,270,306; M05 1,419,646; M06 1,009,969; M07 1,022,532; M08 952,496 (cap 2,097,152).

Follow-up on the same day: the first pipeline run with the drag tests (`e41cba1`, run 50268119533) failed in the preview job: five tests that make several drags in a row ran past the 30 second default (30.1 to 31.4 seconds; 17 to 20 seconds in the container). Every pointer move draws a frame, and the shared runner's software WebGL took about 1.8 times as long as the container on the other drag tests of the same run. The seven multi-drag tests now have a 90 second budget, as the long M05 station tests do. Re-run in the container under five workers, which stretched them to 23 to 39 seconds: 50 of 50 passed (all 25 drag tests, twice).

Not claimed: any real device. Touch was exercised through the browser's touch emulation only, so the feel of a finger drag against page scroll on a phone (the risk named in the plan, D.10) is still to be checked on hardware (OI-12). No screen-reader run; Firefox and WebKit not run. On a narrow stage the 44 px targets of station 8's peg and blade can overlap when the peg is near the blade; the nearer target takes the press (not measured on a device). The hint wording is draft `[New]`.

Next permissible action: owner review; then P2-3 (ghosts and traces on request) and P2-4 (tap a part to name it), and station 6 once an input grip is chosen.

## Chapter 1 plan, phase 2: ghosts, ticks and a rate bar on request (P2-3) — 18 December 2026 (development candidate, preview only)

Owner (18 December 2026): "can you proceed with identified enhancements", then "proceed as per the suggested fix/implementation". Plan item P2-3 of `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md`: the poses that explain each station's outcome stay on the machine while the learner moves it. Three stations have it. Draft, preview only; not faculty-reviewed.

| Station | Shown only inside | What appears on the machine | What the panel adds |
|---|---|---|---|
| 4 (M04 engine) | "Show the stroke" | A faint crank arm, rod and piston at both dead centres; five ticks on the stroke bar, the piston pin at every 30 degrees of crank | One sentence from the model: equal steps of the crank, unequal steps of the piston (40 mm crank: 3.9 mm between 150 and 180 degrees, 21.5 mm between 60 and 90 degrees) |
| 3 (M03 beam engine) | "Show the rule" | A faint crank arm, rod and beam at two end poses; an amber arc for the path of the rod pin B over the beam's whole swing | Turning cranks: the two ends of the beam's swing, crank and rod in one line. The 60 mm crank: the two stops, rod and beam in one line |
| 7 (M07 toggle clamp) | "Show dead centre" | A faint handle, link and clamp arm at the dead centre (handle at 5 degrees) | A bar: jaw movement per degree of handle now, against the most anywhere in the swing (2.25 mm per degree with the handle at 45 degrees) |

How it is held to the rules. Nothing new is on the stage on entry (X1): every item above sits inside the station's existing "Show the ..." switch, and an e2e test reads the stage before and after. The scene solves nothing (X3): each ghost pose is the model's pose at an angle the model or a closed form names, drawn through the same view function as the live parts; unit tests check that the ghost equals the live pose at that angle and that the named pins are in one line. Positions only (PV14): the plan's "equal-time marks" are built as equal steps of crank angle, and the rate bar is millimetres of jaw per degree of handle, not a speed and not a force. The ghost takes no pointer, so the drag targets of P2-1 and P2-2 are unchanged.

One thing the work showed. For the 60 mm crank of station 3 the beam's swing does not run from stop to stop: one end of the swing is a stop, the other is the pose with crank and rod in one line, between the stops. The sentence for that crank therefore names the stops and the arc separately. The ghost poses there are the model's exact limits (its domain events), not the 0.01 degree inset the handle uses.

Not done: the marks on station 5's ram. They belong with P2-5, which rebuilds that station's loop and waits on owner decision 6.

Checks, container only (Chromium with software WebGL): `npm run check` clean; unit tests 626 passed in the preview build and 626 in the production build (13 new); e2e 221 passed, 1 skipped in the preview build (12.2 minutes; the three stations' existing "Show the ..." tests now also read the stage before, during and after) and 50 passed, 172 skipped in the production build. Station sizes after the change (gzip budget method, bytes): M01 and M04 1,443,552; M02 1,601,685; M03 1,272,401; M05 1,421,741; M06 1,012,064; M07 1,024,627; M08 954,591 (cap 2,097,152).

Not claimed: any real device, a screen reader, Firefox or WebKit. Whether the ghosts read clearly was judged from container screenshots only (1280 px, and 390 px for stations 3 and 4). All new sentences are draft `[New]` wording for faculty review (OI-04, OI-06).

Next permissible action: owner review; then P2-4 (tap a part to name it), and station 6's drag once an input grip is chosen.

## Chapter 1 plan, phase 2: tap a part to name it (P2-4) — 18 December 2026 (development candidate, preview only)

Owner (18 December 2026): "can you proceed with identified enhancements". Plan item P2-4 of `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md`, chapter SSOT PV6 ("Tapping a part names it and gives its one-line role"). Until now only station 5 had it. Draft, preview only; not faculty-reviewed.

What the learner gets. On stations 2, 3, 4, 6, 7 and 8 a tap on a part of the 3D machine names it in one line under the stage, for example "Rod AB. The rod joins the crank pin A to the piston pin B. It carries the crank's motion to the piston." A ring marks the part and follows it as it moves; a tap on nothing lets go. A press on a label chip does the same. On station 1, which is about joints, a tap on a joint chooses it, the same step as its button in the panel.

How it is built. A tap is a press and release on the canvas within 8 px, so a drag of a part, a look-around drag and a page scroll are never taps; the listener takes no event away from the drag targets of P2-1 and P2-2. The tap is matched on the stage, not in the 3D scene: each station's view file gives every labelled part a reach (line pieces along it, for the pose and camera on show), and the pure function `pickPart` in `src/shared/plant/picking.ts` names the nearest part within 22 px, which makes every piece a target at least 44 px across however thin the part is drawn (X9). No hit meshes were added to any scene. The keyboard and screen reader route is a "Name a part" list inside More, announced through the same line, so the controls on screen are as few as before (X1; the stations' control-count tests are unchanged). The line is display only: it changes no model value, record or outcome.

The sentences. PV6 asks for "the Concepts wording", but only M01 has a written Concepts section. The 23 part sentences of stations 3, 4, 6, 7 and 8 are therefore new draft wording `[New]`, each limited to what the station's own model and geometry state (which link turns about which fixed pivot, what joins what, what is fixed); they are listed in each topic SSOT, section 2B, for faculty review. Station 2 builds each bar's sentence from the rig's data (its pins, the fixed one, a hand only on an input bar). One sentence was corrected during the work: the middle disc of station 6 slides only when the shafts are set apart, so its sentence now says so.

Checks, container only (Chromium with software WebGL): `npm run check` clean; unit tests 649 passed in the preview build and 649 in the production build (23 new: the tap arithmetic, and for every station that each part's own dot names it in several poses and that every sentence is a sentence without force or speed words); e2e 229 passed and 1 skipped in the preview build (12.7 min; 8 new in `tests/scaffold/e2e/plant-parts.spec.ts`), 50 passed and 180 skipped in the production build. Station sizes after the change (gzip budget method, bytes): M01 and M04 1,448,485; M02 1,606,618; M03 1,277,334; M05 1,426,674; M06 1,016,997; M07 1,029,560; M08 959,524 (cap 2,097,152); all lazy code together grew by about 4.9 kB.

After the first review (two findings by the review bot on pull request 72, both real, both fixed with a browser test that fails without the fix): a press that strays further than 8 px at any moment is a drag for good, also when it comes back to where it began before the release (the tap listener now follows the pointer's movement and not only its two ends); and on station 2 the re-naming of the chosen part after a frame change is done by the station's page and not by its 3D overlay, so the still-image view, which has no overlay, no longer keeps the old frame's sentence. Re-run after these fixes: `npm run check` clean, unit tests 649 in both builds, and the browser tests of the three specs concerned (part naming, station 2, look around: 54 passed, preview build). The whole browser suite was not run again in the container after the fixes; the pull request's pipeline runs it.

Not claimed: any real device, a screen reader, Firefox or WebKit. Taps were made with the mouse in the browser tests; a finger tap on a phone goes through the same pointer events but was not tried on hardware (OI-12). On station 6 the input hub is mostly hidden behind the disc, so its tap target is small on the stage; the list reaches it. Nothing on the stage tells a newcomer that parts can be tapped (the sentence that says so is next to the list in More): a hint was left out to keep the entry screen as it is (X1), and is an owner choice.

Next permissible action: owner review; then station 6's drag once an input grip is chosen, P1-3, and the items that wait on owner decisions (P1-1, P1-2, P2-5).

## Chapter 1 plan, phase 1: frame-time readout (P1-3, first part) — 18 December 2026 (development candidate, preview only)

Owner (18 December 2026): "can you proceed with identified enhancements". Plan item P1-3 of `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md`, the readout only. Why: master U7 asks for 30 frames a second, and no station has a figure from a real device (chapter SSOT OI-12); until now the only evidence was whether the view stepped down to the lighter rung.

What it is. Under More, on the Full 3D and Lighter 3D views of every station, one line of plain text: "Frame time on Play: median 16.7 ms (about 60 frames a second). The slowest 5 percent of frames took 21.3 ms or longer. View: Full 3D. Frames measured: 300." (the figures are an example of the format, not a measurement). Before Play has run it says that nothing is measured yet. It is a review aid of the preview build: a production build does not show it. Nothing is stored or sent; the figures live in the page and are gone when the station is left.

How it is measured. Only while the machine runs on Play, because only then does the stage draw every frame, so only then is the time between two frames the time the device needed; while the stage waits for a touch it draws on demand and the gaps say nothing. The gap before Play starts and the first 10 frames of a stage (shader compilation) are dropped, the newest 300 frames are kept, and no figure is given under 60 frames. "Slowest 5 percent" is the 95th percentile by the nearest-rank rule: one frame in twenty took that long or longer. A change of view starts a new measurement, so the figures always belong to the view named in the line. The step-down rule of PV9 is unchanged; it reads the same frame intervals as before.

Files: `src/shared/plant/frameStats.ts` (pure: `percentile`, `frameStats`, `createFrameLog`, `frameLine`, the store), `PlantStage.tsx` (the existing frame probe also feeds the log and reports about every 30 frames), `PlantVisit.tsx` (the line; it reads the store itself, so the stage is not redrawn when the figures change; it is not a live region, so a screen reader is not interrupted).

Checks, container only (Chromium with software WebGL): `npm run check` clean; unit tests 654 passed in the preview build and 654 in the production build (5 new in `tests/scaffold/plant-frames.test.ts`); e2e 232 passed and 1 skipped in the preview build (14.0 min; 1 new in `tests/scaffold/e2e/plant-frames.spec.ts`), 50 passed and 183 skipped in the production build. The figures this container shows are those of software rendering and say nothing about a phone or a laptop; none is recorded here.

Not done, not claimed: the W0 spike of P1-3 (arrival time, release of textures on leaving a station, code loaded), whose results belong in the walk plan of pull request 66; any figure from a real device (the owner's device session, OI-12); station 2, which has no Play and therefore shows no figure; frames drawn while dragging or looking around, which are drawn on demand and are not measured.

Next permissible action: owner review; then the owner opens two stations on each reference device, presses Play and reads the line (plan D.3).

## Chapter 1 plan, phase 1: castings and light maps shipped compressed (P1-1) — 18 December 2026 (development candidate, preview only)

Owner (18 December 2026): "can you proceed with identified enhancements". Plan item P1-1 of `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` (findings C-01, O-7). Owner decision 3 of the plan (the method) was not answered separately; this follows the plan's recommendation, gzip inside the file, and is a one-commit change to undo.

Why. The review hosts compress text but send `.glb` and `.hdr` files as they are (checked on the live host on 18 December 2026), so a casting of 636,100 bytes that gzip brings to about 152,000 travelled at full size. Station 2 really transferred about 2.18 MB against a gzip-method figure of 1.61 MB.

What changed. A build now gzips every casting and light map itself and the stage inflates them in the browser, whatever the host does.
- Build: `vite.gz-assets.ts`, a small Vite plugin for imports that end in `?gz`. In a build it emits the file gzipped at level 9 as `assets/<name>.glb-<hash>.gz` (or `.hdr-<hash>.gz`); on the dev server and in unit tests the import gives the plain file. The source files in the repository are unchanged, so every recorded asset hash holds (`PROVENANCE.md` files untouched).
- Browser: `src/shared/plant/inflate.ts`. The first bytes decide, not the file name: gzip data is inflated, anything else is used as it is (the dev server, or a host that already undid the compression). The browser's own `DecompressionStream` does the work where it exists; otherwise the inflate routine that ships with three.js (`three/addons/libs/fflate.module.js`) is loaded, only then. No new dependency.
- Loaders: `InflatingGLTFLoader` (`stageParts.tsx`) fetches, inflates and hands the bytes to three.js's own `GLTFLoader.parse`; the light map goes through `HDRLoader.createDataTexture`. A failed download is reported as before, so the room light or the still images take over as before.
- Gate: `scripts/verify-dist.mjs` no longer accepts a plain `.glb` or `.hdr` in `dist`, and checks that every gzipped one inflates to what its name says. The 2 MiB cap and its gzip method (master Q2) are unchanged. `scripts/station-transfer.mjs` reads the new names.

Measured, preview build, bytes (before is a build of `5946f82`, after is this change):

| Station | `servedStations` before | after | less | `gzipStations` (the capped figure) before | after |
|---|---|---|---|---|---|
| M01 | 1,997,530 | 1,446,974 | 550,556 | 1,449,093 | 1,435,439 |
| M02 | 2,181,440 | 1,627,398 | 554,042 | 1,607,226 | 1,598,277 |
| M03 | 1,800,504 | 1,285,136 | 515,368 | 1,277,942 | 1,263,926 |
| M04 | 1,997,530 | 1,446,974 | 550,556 | 1,449,093 | 1,435,439 |
| M05 | 2,050,212 | 1,472,673 | 577,539 | 1,427,282 | 1,418,182 |
| M06 | 1,309,562 | 1,037,700 | 271,862 | 1,017,605 | 1,012,879 |
| M07 | 1,208,669 | 1,033,927 | 174,742 | 1,030,168 | 1,027,528 |
| M08 | 1,183,558 | 973,781 | 209,777 | 960,132 | 957,000 |

Both figures still count all lazy code in full (447,774 bytes, an upper bound; it grew by about 2.5 kB, the fallback inflate routine and the loader). The served figure and the capped figure are now within 4 percent of each other on every station. The plan's acceptance for P1-1 (station 2 falls by at least 400 KB as served, no new dependency) is met.

The picture is the same. Each of the eight stations was opened from this build and from the live site (the old loaders) in the same Chromium with software rendering, and the two canvas images compared pixel by pixel at 818 by 511: no pixel differs on any station. This comparison also found the one place that needed a second change: station 5 loads its casting in its own scene file, not through the shared helper.

Checks, container only (Chromium with software WebGL): `npm run check` clean; unit tests 661 passed in the preview build and 661 in the production build (7 new in `tests/scaffold/plant-inflate.test.ts`: both inflate routes give back a real casting and a real light map byte for byte, plain data passes through, a missing file is an error, and a scan of the sources that no casting or light map is imported as a plain URL or handed to three.js's own fetching loaders); e2e, full preview run: 233 passed, 1 failed, 1 skipped (13.3 min); production build: 50 passed, 185 skipped. Two tests are new (`tests/scaffold/e2e/plant-gz.spec.ts`: the files arrive gzipped with no Content-Encoding and the station is drawn from them; the same with `DecompressionStream` removed, through the fallback). The one failure was a station 5 test that stops the light map by its file name, `**/*.hdr`, which the new name no longer matches. The same pattern stood in the other seven stations' tests, where it had stopped nothing and the test still passed, because the room light is on show for a moment before the map arrives. All eight now stop `<name>.hdr-<hash>.gz` and also prove that the request was made and stopped; re-run: 8 passed. The whole suite was not run a second time in the container after that correction to the tests; the pull request's pipeline runs it. On the development server, which serves the plain files, station 4 was opened and drew with its own light map.

WebP textures (O-8), measured as an indication only, not adopted. Re-encoding the 21 station JPEG files (4,530,884 bytes together) with WebP gave 1,554,972 bytes at quality 80 and 2,803,058 at quality 90. This is not yet a basis for a decision: the files were re-encoded from JPEG and not from the lossless renders, the quality settings are not matched to the JPEGs', no picture was compared by eye, and the packed occlusion, roughness and metalness maps carry data, not colour, so loss shows differently there. If the owner wants it, the right test is to re-export from the Blender sources and compare each station by eye (plan O-8, owner decision 3).

Not done, not claimed: mesh quantisation (not needed for the acceptance figure); Firefox, WebKit, any real device; a browser old enough to lack `DecompressionStream` was imitated by removing it in Chromium, not run for real; the time the inflate takes on a slow phone was not measured (in this container it is not noticeable; the frame-time line does not cover loading).

Review fix after the merge into `development` (18 December 2026, found by the review bot on the sync pull request, confirmed before it was changed). The casting loader passed download errors on, but a file that arrived and was not a casting at all (a host's error page sent with status 200) made three.js's `parse` throw at once, and that was not passed on: the station stayed on "Loading 3D view" and did not fall back to its still images. three.js's own `GLTFLoader.load` guards against this and the first version of the loader had lost that guard. The loader now reports it as a load error, once. Tests that failed before the change: two unit tests (a web page in place of the casting, plain and gzipped) and one end-to-end test on station 4 (the still-image view appears, with its notice); two more unit tests cover a cut-off casting and cut-off gzip data, which were already reported. Checks: `npm run check` clean; unit tests 665 passed in each build mode; the three tests of `tests/scaffold/e2e/plant-gz.spec.ts` pass on a preview build; the full end-to-end suite was not re-run in the container for this change (the pipeline runs it). The light map path was read again: its faults were already caught, and the room light stays.

Next permissible action: owner review; then P1-2 (owner decision 4) and the items that wait on owner decisions.

## Chapter 1 · 360° plant inspection · 19 December 2026

The development preview adds **Inspect 360°** at M01–M08 under Chapter 1 draft PV4a. Open `#/lab/M04/experiment?sub=plant&view=360` to inspect the engine. Drag to orbit, use the view menu for the rear or underside and close inspection to return to the guided lesson with the current pose. The workshop is illustrative. Guided camera limits, science, Chapter 2, lockfile, historical M03 files and production eligibility are unchanged.

Base `36f1ece50d02bf71c1775503952958240b07f0e1` on master v0.11. Commit `34cf82651565dafdcd1a697ba9582322811c6ba2` keeps cached meshes available on repeat visits. Commit `d4d7700ef0eb88c46e6498e4ff141d1787b98cdd` adds inspection, the station selector and tests. This checkpoint changes documentation only.

Local checks on `d4d7700` with Node 24.23.0 and npm 11.21.3 passed in both modes (lint, types, 1,102 unit tests each and build verification). Preview included 15 topics and production included zero. The largest estimated station transfer was M02 at 1,723,363 bytes. Both M03 reference checks passed. The initial integration with identical code passed 45 targeted Chromium cases covering the viewer, guided stations, fallback and Chapter 2 assessments. A separate local combination with `1972658` passed six unit and seven browser checks including answer retention after navigation. That pending change is outside this integration.

On `d4d7700`, selected Chromium checks passed on the expected local port 4173 (11 preview, 13 production, three preview-only skips in production). These covered all 312 routes under both URL prefixes. At 320 px, all eight stations and an engine revisit reached full 3D and the rear view without page errors or horizontal overflow. Local browser checks used Chromium 158 with SwiftShader. The full browser matrix, physical device performance, manual accessibility and faculty review remain open. Review reverse angles and touch controls next. M05 direction consistency and retry after a failed asset download remain separate audit items. No release gate changed.

## Chapter 2 · Session answers · 19 December 2026

Integration of `1972658355cba7e889e7696954f3cb76fd49c7ad` into `8e56c98c094014358e2b6dab5403e62aba1f8c62` addresses the answer-loss finding on [PR 84](https://github.com/cadsanthanam/Theory-of-machines/pull/84) under master U8. Navigation keeps the current answers and marks in memory. A reload starts a fresh session. The combined preview passed 1,105 unit tests. A Chromium comparison on K03 and K07 confirmed that returning from Experiment preserved the checked answers and score with the fix. Verify both CI jobs on the updated PR before promotion, then check the hosted preview identity. Academic approval and production eligibility are unchanged.

## Cloudflare branch previews · 19 December 2026

Workers Builds ran the same branch twice. The [original build](https://github.com/cadsanthanam/Theory-of-machines/runs/155838685119) at `7b9dc39` failed. The [retest](https://github.com/cadsanthanam/Theory-of-machines/runs/155839063432) at `66c909676d2b9b7827848c771b97343c88209d94` succeeded after adding only `"previews": {}` to `wrangler.jsonc`. The branch URL served the matching preview build. The live URL still served `55a2ff4`. The earlier dashboard advice about switching the production branch is superseded. Keep the live deployment on `main`.

[Worker Previews configuration](https://developers.cloudflare.com/workers/previews/configuration/) requires a top-level previews object even when the site has no preview-specific bindings. Keep assets and the custom build at the top level. The deploy and versions upload dry runs do not exercise this requirement. The new bootstrap test failed against the original file and passed with the fix. Preview lint, types and all 1,106 unit tests passed locally. For the next sync, check the branch build and its served build identity separately from the live site. Older branches inherit the fix when they incorporate this development revision. No hosting settings, application code or eligibility gates changed.

## Chapter 2 · Isolated preview work · 19 December 2026

From development 9b73651 under master 0.11 and Chapter 2 draft 0.1. The owner requested the remaining chapter work isolated from concurrent development and the live site. K01, K02, K05, K06, K04, K03 and K07 now have a draft Overview, Concepts and Recap, with a chapter map and unmarked questions. Build and qualification evidence follow separately. The earlier reports of missing sections describe past slices. No approval, eligibility, hosting or deployment change.

Chapter 2 bench checkpoint. The seven flat drawings and their 21 alternate cases use the existing velocity, acceleration and centre models. All 35 new bench tests passed locally in preview, including model-derived findings, finite positions, arrow limits and station copy. This is a draft for review. Remaining evidence includes the renderer, browser tests, accessibility and device checks.

The lazy Three.js layer uses the same in-plane coordinates as the flat fallback. Only stations 2.1–2.3 and 2.5–2.7 offer the second, fixed 12° view. Each station reached its finding in local Chromium both with and without WebGL. The first accessibility run found insufficient contrast on the dark-theme Run control. It now uses the existing on-accent token and awaits retest. The preview catalogue test now checks exactly 15 enabled plant links and still requires zero in production.

Drawing checkpoint. All 111 targeted preview browser checks passed after the contrast repair, including dark and light bench sweeps at three widths. The new scaled drawing board uses the existing model values for the 28 worked/practice cases and 19 assessment items. It measures direction and vector length in diagram units, keeps in-session work and leaves the existing numerical answer field marks separate. Construction drags propose one of the form's directions, including wrong directions. Draw remains explicit. Next checks include the new pointer route and the cumulative suite.

Isolation finding. At 3f20605 the production registry was empty and the chapter URL rejected, yet a statically reachable chapter import still emitted two draft chunks. This was detected in a local build. The generated registry now emits a chapter loader only for preview with all seven stations. verify-dist rejects the unexpected chapter import or output files in production.

### Chapter 2 review candidate · 19 December 2026

[Review record and student protocol](../chapters/CH02-kinematics/REVIEW.md) for [source 97c736c](https://github.com/cadsanthanam/Theory-of-machines/commit/97c736c6493c710d5010eb508e4c4550f5b2674a) built from development 9b73651. This entry supersedes earlier implementation checklists for the isolated candidate only. All seven topics have six sections, an optional station and a flat fallback. The problem boards cover 28 worked or practice problems and 19 assessment items. No specification status or release flag changed.

Local verification on the matching Git tree passed lint, type checks, build verification and 1,165 unit tests in each mode. The independent chapter reference matched byte for byte. Chromium passed all 115 targeted preview checks and 163 applicable production checks. The 191 preview-specific skips in production are explicit in the report. The seven stations retained their findings during forced graphics context loss. No pipeline was dispatched.

CK-41 stays open. Review the candidate in isolation, beginning with K01. Resolve the sequence, master and chapter decisions, faculty and rights items, real student evidence, physical device measurements, manual accessibility and integration checks before release. Keep the production allowlist closed.

### Chapter 2 development integration · 19 December 2026

The owner authorised integrating the [review candidate](https://github.com/cadsanthanam/Theory-of-machines/commit/0254c8a2c5df929c0672d9de90a6a1939d78c5d3) into development, starting at [9b73651](https://github.com/cadsanthanam/Theory-of-machines/commit/9b736511329c5856cc5563e38a09ace2bbb7a2a3). This authorisation covers development only. The existing [review record](../chapters/CH02-kinematics/REVIEW.md) remains the record of the isolated review. CK-41, student evidence, faculty review, physical-device checks and release decisions remain open.

The integration keeps the machine list and the seven Kinematics benches separate. A local trial merge against PR #65 preserved all 11 existing conflict sections in nine files with identical text. PR #66 remained conflict-free. Neither source branch was changed. The preview passed lint, type checks, 1,166 unit tests, build verification and five targeted Chromium tests including the walk through all 21 alternate cases. The production-only navigation check was skipped in that preview run. Use the pull request's two Chromium jobs and its exact merge tree for the integration decision. Keep main, the deployment record and the production allowlist unchanged.

[PR #86](https://github.com/cadsanthanam/Theory-of-machines/pull/86) review correction. K01-T5 used the given 10 rad/s for drawing and scaled only the numeric key. Both now use the same 15 rad/s model result. The regression reproduced the wrong speed before the correction and passed afterwards, including rejection of the original vector. A comparison of the relevant drawing measurements with the marking fields passed for all 47 boards. Use the checks on the corrected head for the merge decision.

### Chapter 2 public review candidate · 19 December 2026

The owner authorised promotion of the development snapshot [eeaff28](https://github.com/cadsanthanam/Theory-of-machines/commit/eeaff28988452dd9feb2a4e20da1e66de4cf4031) to main for the existing Cloudflare review site in [PR #87](https://github.com/cadsanthanam/Theory-of-machines/pull/87). CK-41, academic and device review, student evidence and production eligibility remain open. The Pages record and deployment settings stay unchanged.

PR review found the rolling wheel's annotations fixed at their starting positions. Three new tests reproduced the error. The K04 bench now measures velocity from the current contact, moves the construction with the wheel and compares the most recent five degrees of each trace with the local arc. The contact history remains in track coordinates. The 23 targeted bench and vector tests passed. Verify both PR jobs on the corrected revision and compare the deployed main build with its own exact manifest.
