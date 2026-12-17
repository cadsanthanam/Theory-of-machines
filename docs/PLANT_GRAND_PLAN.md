# Plant visit grand plan: eight stations, one at a time

Status: proposal of 17 December 2026 for owner decision. Non-normative: it changes no SSOT, gate or approval. It orders work the chapter SSOT already specifies (section 6, PV1 to PV14, R1 to R8) and adds one teaching pattern for every station (section 2). Tags as in the chapter SSOT: `[Source]` `[Notes]` `[New]` `[Checked]` `[No source]` `[Verify]`; `[Repo]` was read from `development` on 17 December 2026.

## 1. Where the visit stands `[Repo]`

| Station | Topic | State |
|---|---|---|
| 1 Assembly line | M01 | **Built** (preview only, draft) on the station 4 engine, at the owner's word of 17 December 2026; the chapter SSOT had deferred it (N8) |
| 2 Fixture bay | M02 | **Built in this change** (preview only) |
| 3 Locomotive shed and beam engine house | M03 | **Built** (preview only, draft), beam engine as a crank-rocker only. Model and 2D Experiment exist |
| 4 Engine and pump house | M04 | **Built** (preview only), in-line engine only. Model and 2D Experiment exist |
| 5 Machine shop | M05 | Built, benchmark of the visual standard (photoreal shaper, PR 37 to 43) |
| 6 Drive line and drawing office | M06 | **Built** (preview only, draft), Oldham drive line only. Model and 2D Experiment exist |
| 7 Vehicle bay and fixture shop | M07 | **Built** (preview only, draft), toggle clamp only; model written for the station from textbook kinematics, dimensions are proposals (17 December 2026) |
| 8 Design office | M08 | **Built** (preview only, draft), two-position pivot case only; model written for the station, Case 1 is the chapter's checked case, Case 2 a proposal (17 December 2026) |

**Which station comes first.** Station 1 is the first on the map and it is deliberately empty. The chapter SSOT says "no station at first release" and names the engine cutaway of station 4 as the likely later hero, which needs the M04 model approved (OI-09, OI-11). So the first station that can be built now is station 2, the fixture bay. It uses an M02 model that is already tested (23 reviewed cases, independent reference), a one-screen 2D Experiment that already exists, and only `[Source]` shapes. This is the reading used in this change; it can be reversed by the owner's word.

## 2. One teaching pattern for every station (new, applies from station 2)

The shaper pattern (select a part, pick one of three values, read the result) shows an effect but never asks the learner to expect anything. Every later station follows this loop instead. Each step is optional to skip; nothing gates the next section (PV2).

1. **Goal line.** One sentence on arrival says what the learner will find out (a question, not a definition).
2. **Guess (optional, never marked).** Before the change takes effect, the learner may pick an expected outcome from at most three discrete options. A wrong guess costs nothing and is not shown in red (master decision "optional unmarked guess").
3. **Do one thing.** One hands-on action on the real-looking machine (the station's one what-if), with the model owning every pose (X3).
4. **Feedback from the model.** One outcome line, computed from the topic model, says what happened and why. If a guess was made, the line says whether it matched, in plain words.
5. **Explain.** A short reason built from the same numbers ("count it", "compare with the start case"), with the equation on request.
6. **What did you learn.** After the station's cases are done, one line states the take-away (chapter SSOT section 6) and keeps the caveat that limits it. The wording is draft until faculty approve it and is marked as such.
7. **Kinematics only (PV14).** No loads, friction, collision, wear or cutting physics are shown or implied. Any number comes from the topic model; any sentence that is not sourced is marked draft in the station's More panel.

The loop is implemented once per station as a pure module (state and sentences, no rendering), so it is unit tested without a browser. The shared pieces (floating panel, panel drag, grain) now live in `src/shared/plant/`.

## 3. Station plan

For each station: machine, topic and misconception, the one hands-on change, assets, blockers. "Blocked" names the open item that stops it (chapter SSOT section 8); an agent cannot close those.

| # | Machine (hero) | Teaches, and the misconception it removes | The one hands-on change | New assets | Blockers |
|---|---|---|---|---|---|
| 1 | Engine connecting rod and wiper, later the station 4 engine `[Source]` | M01. A joint is defined by the motion it allows. Misconception: a joint is just "where two parts touch" | Swap one pin for a rigid fastening and see two parts act as one link | Reuse station 4 engine; a rendered bay plate if separate | Deferred by SSOT; M01 gate (F05); OI-09, OI-10, OI-11. Do last of the mechanisms |
| 2 | Pin-jointed frames on a fixture table `[New]` (setting `[No source]`) | M02. Mobility is the number of independent inputs (hands) needed to fix every bar. Misconception: more bars means more freedom | Change the frame: four-bar, add a brace, swap for a five-bar; guess the hands first | Rendered fixture bay, baked fixture table, code-built bars | OI-08 (station setting), OI-07 (hold semantics), OI-06 none (no preset values). Faculty approval of wording |
| 3 | Beam engine (crank-rocker) `[New]` | M03. Link lengths decide which links can turn fully. Misconception: any crank on a four-bar turns all the way round | Change the crank length within and beyond the Grashof range | Rendered engine house, baked beam and base, code-built links | OI-02 (link mapping and figures), OI-06 (change-point values), OI-11 (hero). Locomotive coupling rod is a later exhibit: its change-point motion must pause (X4) |
| 4 | Single-cylinder engine cutaway, in-line only `[New]` | M04. Rotation becomes reciprocation, stroke is 2r. Misconception: stroke equals crank radius; piston speed is uniform | Longer crank (r 30, 40, 50 mm); the two dead centres | Rendered engine house (shared with 3 if one bay), baked block, code-built crank, rod, piston | OI-02 for any inversion (not in this station), OI-06 for r = 50. Inversions wait for sources |
| 5 | Shaper `[Source]` `[Notes]` | M05. Equal distance, unequal time. Misconception: the return takes as long as the cut | Crank, lever, rod, pivot choices | Done | Pedagogy upgrade (guess, feedback, learned line) is a follow-up on this station once the pattern is approved |
| 6 | Oldham drive line `[New]` | M06. Two sliding pairs can transmit rotation between offset shafts. Misconception: offset shafts need a speed change or a flexible part | Increase the shaft offset within an approved range; offset zero | Rendered drive line, baked housing and shafts, code-built discs | OI-03 (no inversion view), OI-06 (offsets), OI-08. The disc-centre circle diameter is `[No source]` `[Verify]` |
| 7 | Toggle clamp `[New]` | M07. Geometry shapes the motion transfer. Misconception: kinematics gives clamp force | Start the toggle from a more bent position | Rendered fixture shop | OI-04 (sources), OI-06 (dimensions). Built as a draft: the model and every dimension are proposals |
| 8 | Wiper design fixture `[New]` | M08. Synthesis starts from the motion you need | Move the pivot; show the centre lines | Rendered design office with a tilted drawing board | OI-04. Built as a draft: the model is written for the station, Case 1 is the checked case, Case 2 and the numbers beyond it are proposals |

## 4. Order and pull request sequence

Each row is one pull request into `development`, then a sync to `main` when CI is green and the owner has said to put it live (the owner's standing instruction for this plant work, 17 December 2026). One station at a time: the next row starts only on the owner's word.

| Row | Pull request | Needs |
|---|---|---|
| A | **Station 2, Fixture bay, with this plan and the teaching pattern** (this change) | Nothing open |
| B | Student and device test of stations 2 and 5 (not code): guess then test, phone width, a real frame rate | Owner and a few learners (OI-12) |
| C | Station 4, Engine and pump house, in-line engine only. **Built**, preview only; the owner left the order to the agent (17 December 2026), so it started before row B | OI-06 for r = 50 shown as draft |
| D | Station 5 pedagogy upgrade to the same loop | Owner approval of the pattern |
| E | Station 3, Beam engine. **Built**, preview only, as a draft (17 December 2026, owner "go"): link mapping, the 40 and 60 mm cranks and the setting are proposals | OI-02, OI-06, OI-11 closed by faculty to make it more than a draft |
| F | Station 6, Oldham drive line. **Built**, preview only, as a draft (17 December 2026, owner "implement the next task in production"): the 10 and 30 mm offsets and the setting are proposals | OI-03, OI-06, OI-08 closed by faculty to make it more than a draft |
| G | Station 1, Assembly line, reusing the station 4 engine. **Built**, preview only, as a draft (17 December 2026, owner "proceed with next station"): the machine and the three joints are proposals | M01 gate; OI-09, OI-10, OI-11 closed by faculty to make it more than a draft |
| H | Chapter summary page (map, full walk, Spot the mechanism; chapter SSOT section 5A) | At least three stations |
| I | Station 7, Toggle clamp. **Built**, preview only, as a draft (17 December 2026, owner asked for the remaining stations in detail): the model, dimensions, stop angle and handle windows are proposals | OI-04, OI-06, OI-08 closed by faculty to make it more than a draft |
| J | Station 8, Wiper design fixture. **Built**, preview only, as a draft (17 December 2026): Case 2, the peg range and the tolerance are proposals | OI-04, OI-06, OI-08 closed by faculty to make it more than a draft |

If E or F is blocked longer than C, the order of C, D, E, F can change without cost: each station is independent apart from the shared kit.

## 5. Work shared by every station (do once, keep reused)

- **Visual standard (R1 to R8, PV11), as for the shaper:** a Blender-rendered room plate from the station's fixed camera, a matching lighting map, a baked static casting (glTF with albedo and one packed occlusion, roughness and metalness map), live three.js parts for everything the learner changes, DOM labels over the stage, a floating panel that can be moved and hidden, a Labels toggle, and a vignette. All original work of this repository, scripts kept in the topic's `assets/src/`, hashes in its `PROVENANCE.md`. No third-party model or image, so no licence record beyond the repository's own (PV12).
- **Same room family:** every bay uses the same sun and window light as the shaper's room so the plant looks like one building (R5).
- **Constraints:** open-source tools only; each station's own transfer (shared lazy code plus that station's assets) at most 2 MiB gzip (AM-10); 30 fps median target; 44 px touch targets; keyboard route for every action; reduced motion honoured; phone width keeps the panel below the stage.
- **Budget check:** `scripts/verify-dist.mjs` sums every lazy asset today. With two stations the sum is no longer one station's transfer, so it now reports the cost of opening each station (shared lazy code, shared environment map, that station's files) and fails if any station exceeds 2 MiB. The cap itself is unchanged; this is a clarification of how it is measured and is listed for owner confirmation in the chapter SSOT.
- **Open for the owner or faculty, not for an agent:** approval of each hero (OI-11), faculty sign-off of each station's wording (R8), rights of Blender-rendered output, real-device frame rates (OI-12), and every faculty item that blocks a station in section 3.
