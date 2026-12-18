# Chapter 1 audit and master build plan (topics M01 to M09, Plant visit stations 1 to 8)

Status: proposal of 18 December 2026 for owner and faculty review. Non-normative: this document changes no SSOT, gate, approval or code (phase 0 of its plan was implemented beside it afterwards; see D.2). It audits what is in the repository and orders the work that follows. Baseline audited: `development` at `b4ad687` (stations 1 to 8), pull request 65 head `39afbb6` (M09, read from its branch), pull request 66 head `dbe0954` (`docs/PLANT_WALK_PLAN.md`, read from its branch), and the live preview at `https://tomm-virtual-lab.cadsanthanam.workers.dev` (build-info commit `f47c9ec`).

Evidence tags used here: `[Repo]` read in a file at the commit above, `[Run]` produced by a command run for this audit (unit tests, preview build, browser run, live host request), `[Derived]` re-computed independently for this audit (script in appendix C), `[Doc]` read on the vendor's own documentation page on 18 December 2026, `[Memory]` recalled from standard textbooks without the book open, so it is a **PROPOSAL, needs faculty review**. No textbook was open in this session. No edition or page number is cited anywhere in this document, and every statement about "what the textbooks say" carries the `[Memory]` tag.

## Executive summary

1. Every number a learner sees in the eight stations and eight Experiment tabs was re-derived independently. 20 of 21 groups match the code exactly. One mismatch: station 3 shows a beam swing of 124° for the 60 mm crank; the exact value is 124.79°, which rounds to 125° (A-05).
2. No wrong equation was found. The errors are in sentences: five learner-facing generalisations say more than the model shows (A-01 to A-04, A-09). The clearest is station 7: "the nearer the links come to a straight line, the less the jaw moves" is contradicted by the station's own numbers (13.7 mm, then 21.6 mm, then 3.9 mm).
3. The chapter is an Experiment and a station per topic, not yet a chapter: 35 of the 48 written sections of M02 to M08 say "Draft: not written yet", and every station's Next button leads to one of them (A-17).
4. Two topics are named after inversions (M04, M06) and show none; their take-away lines are therefore unsupported by any activity (A-06, A-07). Both wait on faculty (OI-02, OI-03).
5. No station claims a force. Kinematics-only (PV14) holds everywhere; two verbs in M07 are force-flavoured (A-21).
6. Stations 1 to 4 and 6 to 8 are operated by a slider in a panel. Nothing on the machine can be dragged. Direct manipulation is feasible with what is already installed and is the best learning value per effort (Part C, option O-1).
7. Measured weight: a station ships 2,164 to 10,236 triangles and 0.74 to 1.74 MB of files. There is ample geometry headroom. The limit is bytes, not triangles.
8. The 2 MiB gate measures gzip size, as master Q2 defines it. Q2 also asks for the actual transfer to be recorded, and it is not. The live host sends `.glb` and `.hdr` files uncompressed, so station 2 really costs 2,033,382 bytes on top of the entry bundle, 97 percent of 2 MiB, against the 1,595,145 the build reports (C-01).
9. The accessibility sweep visits only station 5. Station 8 has three sliders 36 px high, under the 44 px rule (C-03).
10. Real-device frame rate, arrival time and memory are still unmeasured. Nothing in this container can measure them (software WebGL only).
11. Plan: seven phases, 40 pull requests. Phase 0 is nine quick fixes of under a day each. Then transfer and measurement, hands-on interaction, the single-window walk (pull request 66), the missing mechanisms, the written sections, and realism last.
12. Ten owner decisions and fourteen faculty items are listed in Part D with a recommendation each.

## Part A. Technical correctness

### A.1 Method

| Step | What was done | Result |
|---|---|---|
| Read | Chapter SSOT 0.21 in full; `AGENTS.md`; plant grand plan; every `model.ts`, `station.ts`, `mechanisms.ts` and `Try*.tsx` of M01 to M08; `lesson.ts` of M01; M05 topic SSOT 2A to 2C; `summary.ts` of M09 (pull request 65); headings and sequence table of the walk plan (pull request 66) | Appendix B lists every file and how much of it was read |
| Run the repository's own checks | `npm ci`, `TOMM_BUILD_MODE=preview npm test`, `TOMM_BUILD_MODE=preview npm run build` on Node 24.23.0 | 51 test files, 589 tests passed; build verified `[Run]` |
| Dump the code's numbers | A script imports the repository's model and station modules and prints every value a sentence uses | Appendix C |
| Re-derive | A separate Python script computes the same values from plain trigonometry (law of cosines, circle intersection, finite differences, a 720,000-step brute force for the shaper) without reading the solvers | Appendix C |
| Compare | Line by line | Table A.2 |

Severity scale: **High** the chapter cannot meet its stated objective until fixed; **Medium** a learner can take away something false or unsupported; **Low** a small numeric, wording or naming issue; **Info** a note.

### A.2 Numbers re-derived

| # | Quantity | Where shown `[Repo]` | Code value `[Run]` | Independent value `[Derived]` | Result |
|---|---|---|---|---|---|
| 1 | Station 1, crank pin relative turn per crank turn | `M01 station.ts` headline | 360° | 360° (rod angle is periodic and its rate never exceeds r/l = 0.286) | Match |
| 2 | Station 1, piston pin swing | same | 33.203°, shown 33° | 2 asin(40/140) = 33.203° | Match |
| 3 | Station 1, piston slide | same | 80.000 mm | 2r = 80 mm | Match |
| 4 | M01 screw problems (lead 12 mm) | `lesson.ts` worked, practice, questions | 4.5 mm at 135° (model) | 4.5 mm; -9 mm gives -270°; 240° gives 8 mm | Match |
| 5 | M01 pair freedoms R, P, H, C, S, planar | `model.ts` | 1, 1, 1, 2, 3, 3; restraints 6 minus each | Standard lower pairs | Match |
| 6 | M02 mobility: four-bar, braced, five-bar, triangle | `M02 station.ts`, `TryMobility.tsx` | 1, 0, 2, 0 | 3(n-1) - 2j: 1, 0, 2, 0 | Match |
| 7 | M02 case table, 24 cases | `model.ts` | all counted | 9 recounted by hand (F01, F02, F05, F06, F09, F13, F16, F19, E4) | Match on the 9 |
| 8 | Station 3, beam swing, 30 mm crank | `M03 station.ts` headline | 51.612°, shown 52° | 73.398° - 21.787° = 51.612° | Match |
| 9 | Station 3, beam swing, 40 mm crank | same | 70.043°, shown 70°, "18° more" | 83.335° - 13.291° = 70.043° | Match |
| 10 | Station 3, crank swing, 60 mm crank | same | 271.903°, shown 272° | 2 x 135.951° = 271.903° | Match |
| 11 | Station 3, beam swing, 60 mm crank | `M03 Plant.tsx:56` (More, "Beam swing") | 124.349°, shown **124°** | 106.07° + 18.72° = **124.79°**, rounds to 125° | **Mismatch (A-05)** |
| 12 | Station 3, borderline crank | learned line | 50 mm | 60 + 70 - 80 = 50 | Match |
| 13 | M03 Experiment, class for each fixed link, both length sets | `TryFourBar.tsx` | 30/60/70/80: double-crank, crank-rocker, double-rocker, crank-rocker; 40/50/60/80: non-Grashof four times | Same by Grashof and position of the shortest link | Match |
| 14 | M03 double-rocker input limits | reachable arc | 21.787° to 73.398° | 21.787°, 73.398° | Match |
| 15 | M04 strokes and end positions, 30, 40, 50 mm | `M04 station.ts`, `TrySliderCrank.tsx` | 60, 80, 100 mm; 170/110, 180/100, 190/90 mm | l + r, l - r, 2r | Match |
| 16 | M05 time ratio, angles, stroke for r 100, 80, 120 | `TryShaper.tsx`, `M05 Plant.tsx` | 2.000 (240°/120°), 1.710 (227.16°/132.84°), 2.388 (253.74°/106.26°); 180, 144, 216 mm | Same; a brute force with the rod included reverses at 330.000° and 210.000° with stroke 180.0000 mm | Match |
| 17 | M05 lever, pivot and rod choices | `M05 Plant.tsx` reasons | L 150, 210: stroke 150, 210, ratio 2; d 160: 2.508, 225 mm; d 240: 1.753, 150 mm; rod 240, 310: nothing changes but position | Same | Match |
| 18 | Chapter SSOT M05: notes Problem 1 and Whitworth Problem 2 | `SSOT.md:299` | 1.71; 96.38°, 2.735 | 1.7100; 96.379°, 2.7352 | Match |
| 19 | M06 trammel, yoke, Oldham | `M06 model.ts`, `station.ts` | axes 120 by 60 mm; strokes 30, 50, 70 mm; disc centre circle diameter e, twice per turn | Same; the circle follows from Thales' theorem (the two slot lines meet at right angles at the disc centre) | Match |
| 20 | Station 7, jaw travel in the three windows; over-centre; rate | `M07 station.ts` | 13.727, 21.619, 3.882 mm; 0.845 mm; 0.800, 2.076, 1.294 mm per degree | Same (independent closure; rates by finite difference) | Match |
| 21 | Station 8, pivots, turns, miss factor | `M08 station.ts` | (0, 0), 90°, 1.414; (5, -10), 53.130°, 0.894 | Same (two linear equations) | Match |

Also checked `[Derived]`: the Ackermann arithmetic in the chapter SSOT (inner 45° gives outer 32.0°) and the locomotive what-if sums (230 against 240; 230 against 220). Both match.

### A.3 Findings

| ID | Item | Location `[Repo]` | Finding | Severity | Evidence | Fix |
|---|---|---|---|---|---|---|
| A-01 | Station 7 "What did you learn", repeated in M09 "shows" | `topics/M07-special-linkages/station.ts:144`; pull request 65 `summary.ts` (M07 row) | "The nearer the links come to a straight line, the less the jaw moves for the same turn of the handle" is false over the first half of the swing. The station's own windows read 13.7 mm (opening end), 21.6 mm (middle), 3.9 mm (last). The rate rises from 1.22 mm per degree at 105° to about 2.2 at 50°, then falls to zero at the line | Medium | Row 20; `tests/station.test.ts:30` itself asserts the middle is the most | Reword to what the numbers show: the jaw moves most in mid-swing, and over the last part, as the links come into line, it moves less and less and stops at the line. Add a test that the sentence's ordering matches `ranking()` |
| A-02 | M07 Experiment, More, definition of the dead centre | `topics/M07-special-linkages/TryToggle.tsx:102` | "When the handle pin B, the link and the link pin C lie in one straight line": B and C are the two ends of the link, so they always do. The three points that line up are the handle pivot A, B and C (the station says this correctly at `Plant.tsx:87` to `90`). "The arm cannot turn, however the handle moves" also overstates: the arm's rate is zero at that instant | Medium | Read; `validToggle` in `model.ts` tests the collinearity of A, B, C | Name A, B and C. Say the arm stops for an instant |
| A-03 | M03 Experiment, double-rocker sentence | `topics/M03-four-bar/TryFourBar.tsx:45` | "only the coupler does" (turn all the way round) is never seen. The Experiment keeps one assembly branch and Play reverses at each limit, so the coupler turns 138.4° on screen. The full turn needs the linkage to pass through the limit onto the other branch | Medium | `[Derived]` 138.41° on branch +1, 218.00° on branch -1; `inputOf` fixes `branch = 1`; Play reverses at `TryFourBar.tsx:143` | Short term: reword to what is shown. Later (P2-6): let the linkage pass through the in-line pose so the full turn is seen. **PROPOSAL, needs faculty review** |
| A-04 | Station 3 learned line states a station-specific rule | `topics/M03-four-bar/station.ts:206`; `TryFourBar.tsx:177` | "the crank can turn fully only while crank + frame stays below rod + beam" is true here only because the frame is the longest link and the crank the shortest. As a rule to remember it is the wrong pairing; the rule is shortest + longest against the other two (the station's own Show the rule says so). The Experiment's "one link can turn all the way round" should be "the shortest link" | Medium | Read; `equation()` at `station.ts:196` gives the general form | Use the general form in both, with the station's lengths in brackets |
| A-05 | Station 3, beam swing of the 60 mm crank | `topics/M03-four-bar/Plant.tsx:56`, `station.ts:34` and `:68` | Shown 124°. Exact 124.79°. The crank is kept 0.01° off each limit, and the beam moves with a square-root law there, so 0.01° of crank costs 0.44° of beam | Low | Row 11. The existing test compares the value with samples of the same inset arc (`tests/station.test.ts:44` to `52`), so it cannot see this | Take the two end values in closed form (beam 106.07° where crank and rod are in line, 18.72° at the crank limit) and test against that |
| A-06 | M04 shows no inversion | `topics/M04-single-slider-crank-inversions/Plant.tsx:49`, `TrySliderCrank.tsx:121` | The topic title, objective and take-away ("Same chain, different fixed link, different machine") are about inversions. Neither tab shows one; M09 repeats the take-away | Medium | Read; chapter SSOT OI-02 | Phase 4 (P4-1) after faculty confirm the link-to-machine mapping. Until then M09 should use the stroke sentence for M04 |
| A-07 | M06 shows no inversion relationship | `topics/M06-double-slider-inversions/TryDoubleSlider.tsx:150` | "These three machines are drawn separately." The topic is "Double-slider inversions" | Medium | Read; chapter SSOT OI-03 | Phase 4 (P4-2) |
| A-08 | Station 6 slide distance | `topics/M06-double-slider-inversions/station.ts:95` | "slid up to {e} mm along each slot" gives the amplitude either side of the shaft; the total travel is 2e | Low | Row 19: s = e cos q runs from -e to +e | "up to e mm either side of the shaft, 2e in all" |
| A-09 | Station 1 learned line reads as a general law | `topics/M01-links-joints/station.ts:159` | "Each joint allows exactly one motion" is true of these three joints. The same topic's Concepts teach pairs with two and three freedoms | Low | `lesson.ts` "Lower pairs" | "Each of these three joints allows one motion" |
| A-10 | Two counting frames with no bridge | `topics/M01-links-joints/station.ts:153`; `topics/M02-mobility-mechanisms/station.ts:126` | Station 1 counts in space (a pin has 5 restraints of 6). Station 2 counts in the plane (a pin takes away 2 of 3). Nothing connects them | Low | Read | One sentence in station 2's Count it. **PROPOSAL, needs faculty review** |
| A-11 | Engineering terms missing on screen | Stations 2, 3, 4, 5, 8 | X10 asks for the everyday word first and the engineering term second. Not found in any `Plant.tsx`, `station.ts` or `Try*.tsx`: Kutzbach or Gruebler (M02), Grashof's law by name in the station (M03), top/bottom or inner/outer dead centre (M04), quick-return ratio (M05 says "time ratio"), pole and perpendicular bisector (M08 says "pivot" and "centre line") | Low | grep over the files named | Add the term once, in each "Show the ..." panel. Terms and spelling are a faculty choice |
| A-12 | "Dead centre" for a handle-driven toggle | `topics/M07-special-linkages/Plant.tsx:87`, `TryToggle.tsx:91` | Seen from the handle, the in-line pose is usually called the toggle position; "dead centre" describes it from the arm's side `[Memory]` | Low | **PROPOSAL, needs faculty review** | Faculty choose the term |
| A-13 | M05 turning direction | `topics/M05-quick-return-mechanisms/Plant.tsx:52`; chapter `SSOT.md:320` | Experiment turns counter-clockwise and cuts to the left; the station turns clockwise and cuts forward. The take-away says "turning direction matters" but no control reverses the crank | Low | Read; the SSOT lists the reconcile as open | P2-5: one convention, plus a Reverse what-if |
| A-14 | M05 equal-time marks are quantised | `TryShaper.tsx:28` | 15 marks against 9 reads as 1.67 beside "about 1.7"; 17 against 7 reads as 2.43 beside "about 2.4" | Info | Row 16; stated in M05 topic SSOT 2B | None needed; keep "about" |
| A-15 | M09 rule for M03 | pull request 65 `summary.ts` (M03 row) | "only while shortest + longest is less than the other two" is a necessary condition, not the whole rule (the shortest must be the crank or the frame), and at equality the crank can still turn | Low | Read | Fix with A-04 |
| A-16 | Oldham circle is marked "no source" | chapter `SSOT.md:332` | The diameter equal to the offset follows from geometry and matches the model | Info | Row 19 | Retag `[Checked]`; a citable source is still a faculty item |
| A-17 | Written sections | `topics/M0[2-8]*/Lab.tsx:9`; each `Plant.tsx` Next link (for example `M04 Plant.tsx:88`) | Overview, Concepts, Solved problems, Assessment and Recap are not written for M02 to M08: 35 of 48 sections. Every station's primary Next step opens "Draft: not written yet" | High | Read | Phase 5. Until then point Next at the next station or the Experiment |
| A-18 | Ackermann symbol in the chapter SSOT | chapter `SSOT.md:344` | "track 1.5 m" is used as c in cot(outer) - cot(inner) = c/b. In the textbook form c is the distance between the steering pivots, not the wheel track `[Memory]`. Not built yet | Low | Arithmetic matches; naming is **PROPOSAL, needs faculty review** | Fix the word when the activity is authored |
| A-19 | Station 3 and its Experiment open on different fixed links | `TryFourBar.tsx:106` (fixed link 60 mm); `station.ts:11` (frame 80 mm) | "Open the 2D experiment" from the beam engine lands on another inversion of the chain. The station says its case is not shared | Low | Read | Open the Experiment on the 80 mm frame when arriving from the station |
| A-20 | Station 2 learned line | `topics/M02-mobility-mechanisms/station.ts:139` | "A bar helps only if it adds more freedom than its joints take away": "helps" is undefined | Low | Read | "A new bar adds 3 freedoms and each new pin joint takes away 2" |
| A-21 | Force-flavoured verbs | `topics/M07-special-linkages/TryToggle.tsx:38` and `:102` | "pulls the clamp arm down onto the workpiece", "the link pulls the arm". No force is claimed, but PV14 is strict | Low | grep for force, press, pull, lock, load, torque, power over all station and Experiment files found nothing else | "moves" for "pulls" |
| A-22 | Scope edge | Station 6 guess ("same speed"), station 7 rate (mm per degree) | Speed ratios are kinematics, but the chapter SSOT puts velocity analysis in the K family | Info | chapter `SSOT.md:46` | Faculty confirm the wording is in scope |

### A.4 Per topic: what is right, and what the topic does not yet cover

Definitions and notation in the files read are consistent with the standard texts as recalled `[Memory]`: lower and higher pairs, binary to quaternary links, completely, incompletely and successfully constrained motion, form and force closure, Kutzbach's planar count with a shared pin counted as k - 1 pairs, Grashof's classification by the position of the shortest link, stroke 2r for the in-line slider-crank, cos(beta/2) = r/d for the crank and slotted lever, cos(beta/2) = CD/CA for Whitworth, the ellipse of the trammel, stroke 2r of the Scotch yoke, the unit speed ratio of the Oldham coupling, and the rotation pole at the crossing of the perpendicular bisectors. Texts to check against, without edition or page: Rattan, *Theory of Machines*; Khurmi and Gupta, *Theory of Machines*; Bevan, *The Theory of Machines*; Uicker, Pennock and Shigley, *Theory of Machines and Mechanisms*; Norton, *Design of Machinery*.

| Topic | Kinematic model as built `[Repo]` | Correct? | Not covered (candidate content; whether it belongs is a syllabus question, OI-14) |
|---|---|---|---|
| M01 | Six ideal lower pairs with pose, freedoms and restraints; screw lead 12 mm | Yes | No higher pair or zero-freedom (rigid) joint in the model, so "bolted parts are one link" and the cam contact cannot be shown; "Name the parts" (OI-09) |
| M02 | Integer count 3(n-1) - 2 j1 - j2, 24 cases, never clamped, special geometry flagged | Yes | Gruebler's criterion for one freedom, the chain test, a redundant freedom (roller), a case where the count is wrong shown on screen `[Memory]` |
| M03 | Exact four-bar, lengths on a mm lattice, ground and input chosen, both branches, limits as events, transmission angle | Yes | Change point (40/60/60/80 is `[No source]`), passing through a limit, coupler curves, locomotive coupling rod and Watt indicator exhibits, the crank-rocker's own time ratio |
| M04 | Frame-fixed slider-crank with offset and branch; stroke without cancellation | Yes | All three other inversions (OI-02); the offset case is in the model but not offered |
| M05 | Crank and slotted lever with the rod and ram; reversal exactly at the tangent positions | Yes | Whitworth (OI-05); reverse direction; stroke formula on screen |
| M06 | Trammel, Scotch yoke, Oldham as three closed forms | Yes | Which link is fixed in each (OI-03); the exploded Oldham view (V7) |
| M07 | Toggle clamp as a four-bar with an over-centre stop; rate from the instantaneous centre | Yes; all dimensions are proposals | Watt, steering, any other straight-line or copying linkage (OI-04) |
| M08 | Two positions of a rigid body, one pivot; coincident and parallel cases handled | Yes; Case 2 is a proposal | Two-position four-bar (each mark may be pinned anywhere on its own centre line), three positions, function generation (OI-04) |
| M09 | A table of sentences taken from the eight topics; states no fact of its own | Inherits A-01, A-06, A-15 | Depends on the written sections of M02 to M08 |

### A.5 Forces and dynamics wording

No sentence in any station or Experiment states a force, torque, pressure, power, friction or wear as a result. Every station's caveat says so in words. The only items are A-21 (two verbs) and A-22 (speed ratios, in scope if faculty agree). Station 7 keeps to displacement throughout, including the over-centre stop.

### A.6 Claims with no test

| Claim | Why the present tests do not cover it |
|---|---|
| The generalisation in each "What did you learn" line | Tests pin the string, not its truth against the data (A-01, A-04, A-09) |
| Station 3 beam swing at 60 mm | Compared with samples of the same arc (A-05) |
| "Only the coupler" turns fully (double-rocker) | The e2e checks the sentence appears, not that the motion is shown (A-03) |
| Seven of eight stations meet the 44 px rule and axe | `tests/scaffold/e2e/accessibility-sweep.spec.ts:21` filters the station route to M05 |
| Actual transfer of a station | Master Q2 asks for it to be recorded beside the gzip figure; `verify-dist` records only the gzip figure (C-01) |
| Code actually loaded by one station | `verify-dist` counts all lazy code as an upper bound; measured here once by hand (C.1) |
| 30 frames per second, arrival time, memory on a real device | Not measurable in CI (software WebGL); OI-12 open |
| Experiment and station show the same case | Only where a session is shared (M02, M04, M05, M07, M08); not M01, M03, M06 |

## Part B. Pedagogy

### B.1 The teaching loop, station by station

PV15 asks for: a question on arrival, an optional unmarked guess, one hands-on action, an outcome line from the model, the equation on request, and a "What did you learn" line. `[Repo]` from each `station.ts` and `Plant.tsx`.

| Station | Question | Guess | Hands-on action today | Outcome from the model | Equation on request | Learned line | Gap |
|---|---|---|---|---|---|---|---|
| 1 Assembly line (M01) | How can the two parts move relative to each other? | Only turn, only slide, turn and slide (per joint) | Slider for the crank angle, or Play | Relative turn and slide over one turn; pair name, freedoms, restraints | Show the joint type | After all three joints | A-09; no rigid or higher pair |
| 2 Fixture bay (M02) | How many hands hold every bar still? | 0, 1, 2 (per frame) | A slider per hand, or Push the bars | Hands needed; comparison with the four-bar as arithmetic | Count it | After all three frames | A-10, A-20 |
| 3 Beam engine (M03) | Will the crank turn all the way round? | Round, part (per crank) | Slider or Play | Beam swing, or how far the crank swings before it stops | Show the rule | After all three cranks | A-04, A-05; one fixed link only |
| 4 Engine (M04) | How far does the piston travel? | 1, 2 or 3 crank lengths (per crank) | Slider or Play | Stroke, comparison, end positions | Show the stroke | After all three cranks | A-06; dead centres not named |
| 5 Machine shop (M05) | None (instruction only) | **None** | Pick a part, pick one of three values, Play | Time ratio after one turn, one reason sentence | Numbers in More | **None** | Older pilot pattern: 12 choices against the limit of 3 (X1); A-13 |
| 6 Drive line (M06) | Same speed as the input? | Same, different (per offset) | Slider or Play | Output angle equals input; slide; circle | Show the circle | After all three offsets | A-07, A-08 |
| 7 Fixture shop (M07) | Where does the jaw move most? | One of three windows (once) | Slider through a 10° window, or Play | Jaw travel along its arc | Show dead centre | After all three windows | A-01, A-02, A-12 |
| 8 Design office (M08) | How many peg positions can do it? | One, a line, anywhere (once) | Two sliders for the peg, one for the turn | Miss in mm at each mark | Show the centre lines | After the pivot is found and one more peg tried | A-11; peg cannot be dragged |

### B.2 Misconceptions: addressed, and what a learner can still get wrong

| Station | Misconception it removes (plant grand plan section 3) | What a learner can still take away wrongly |
|---|---|---|
| 1 | A joint is just where two parts touch | That every joint allows exactly one motion (A-09). That two bolted parts are two links: never shown |
| 2 | More bars means more freedom | That the count is always right: the caveat is text only, no case shows a count that fails. That the space count of station 1 and the plane count here are different rules (A-10) |
| 3 | Any crank on a four-bar turns all the way round | "Crank + frame below rod + beam" as the rule (A-04). That a crank that stops has jammed, not reached a limit of its range |
| 4 | Stroke equals crank radius | That stroke is always 2r: the offset case is one sentence in More. The plan also names "piston speed is uniform"; nothing on screen addresses it (no equal-time marks here) |
| 5 | The return takes as long as the cut | That the rod or the speed changes the ratio: only reachable by trying all 12 choices. Nothing asks for a prediction first |
| 6 | Offset shafts need a speed change or a flexible part | That the disc slides e in all (A-08). Why the centre goes round twice per turn is in the equation only |
| 7 | Kinematics gives clamp force | The monotonic rule (A-01). That "dead centre" and "toggle position" are different things (A-12) |
| 8 | Any pivot will do | That one pivot is the whole of synthesis: the step to a four-bar is not hinted. "Centre line" is not a term they will meet in a text (A-11) |

### B.3 Text and controls on arrival `[Run]`

Measured in Chromium on the preview build, station section only, More closed. "Controls" counts visible buttons, links, inputs, selects and summaries inside the station; this is this audit's own rule, not the repository's e2e rule (bound 12 plus the Look around switch, PV3), so the two are not comparable.

| Station | Words, 1366 px | Words, 390 px | Controls, 1366 px | Controls, 390 px | Label chips |
|---|---|---|---|---|---|
| 1 | 80 | 71 | 15 | 13 | 3 |
| 2 | 80 | 62 | 14 | 12 | 4 |
| 3 | 69 | 60 | 14 | 12 | 4 |
| 4 | 70 | 61 | 15 | 13 | 4 |
| 5 | 73 | 72 | 12 | 10 | 5 |
| 6 | 80 | 71 | 14 | 12 | 4 |
| 7 | 102 | 93 | 15 | 13 | 6 |
| 8 | 105 | 92 | 16 | 14 | 5 |

Reading: X1 sets one instruction sentence and at most five persistent controls besides the handle, with window chrome on top. Stations 7 and 8 carry about 30 percent more words than the rest. The walk plan's fixed console (pull request 66, section 4.1) is the right place to cut this; nothing here needs its own pull request before that.

### B.4 Consistency

| Topic | Finding | Evidence `[Repo]` |
|---|---|---|
| Loop | Seven stations follow PV15; station 5 does not (no guess, no learned line, 12 choices) | `M05 Plant.tsx`; grand plan row D |
| Guess timing | Per case in stations 1 to 4 and 6; once per station in 7 and 8 | each `setGuess` |
| Same case in both tabs | Shared session in M02, M04, M05, M07, M08; not in M01, M03, M06 | pull request 65 `summary.ts` `sharesCase`; `TryFourBar.tsx:106` (A-19) |
| Direction | M05 Experiment and station turn opposite ways (A-13) | `M05 Plant.tsx:52` |
| Next step | Every station's primary Next is "Solved problems", unwritten for M02 to M08 (A-17) | `Lab.tsx:9` of each |
| Play | The stations use the shared play clock; the Experiments still stop on a hidden page and cap a frame at 100 ms | `TryFourBar.tsx:137` to `139`; `usePlayClock.ts` |
| Names of the equation panel | Show the joint type, Count it, Show the rule, Show the stroke, Show the circle, Show dead centre, Show the centre lines | each `Plant.tsx`. Acceptable: each names its own idea |
| Terms | Engineering term absent in five stations (A-11) | grep |

## Part C. Realism and interaction feasibility

### C.1 What a station is made of, measured

`[Run]` from the preview build of `b4ad687` and a Chromium visit to each station with an empty cache. JS and CSS are gzip sizes (the live host sends them with Brotli, so real bytes are a little lower). "As served" uses the raw size of `.glb`, `.hdr` and `.jpg`, because that is what the live host sends (C-01).

| Station | Baked casting: triangles | Textures (base, ORM) | Room plate | Light map | Files, raw bytes | Files, gzip bytes | Lazy code really loaded, gzip | Extra transfer as served | Share of 2 MiB | `verify-dist` figure |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 (uses 4's files) | 10,040 | 1536² x 2 | 1800 x 1500 | 256 x 128 | 1,552,294 | 963,082 | 303,263 | 1,855,557 | 88% | 1,437,012 |
| 2 | 9,444 | 2048² x 2 | 1800 x 1500 | 256 x 128 | 1,736,204 | 1,121,225 | 297,178 | 2,033,382 | 97% | 1,595,145 |
| 3 | 9,248 | 1536² x 2 | 1800 x 1500 | 256 x 128 | 1,355,268 | 792,550 | 299,390 | 1,654,658 | 79% | 1,265,861 |
| 4 | 10,040 | 1536² x 2 | 1800 x 1500 | 256 x 128 | 1,552,294 | 963,082 | 296,318 | 1,848,612 | 88% | 1,437,012 |
| 5 | 10,236 | 2048² x 2 | 1800 x 1500 | 256 x 128 | 1,604,976 | 941,193 | 298,493 | 1,903,469 | 91% | 1,415,201 |
| 6 | 3,996 | 1536² x 2 | 1800 x 1500 | 256 x 128 | 864,326 | 532,099 | 296,386 | 1,160,712 | 55% | 1,005,524 |
| 7 | 2,164 | 1536² x 2 | 1800 x 1500 | 256 x 128 | 763,433 | 544,595 | 297,604 | 1,061,037 | 51% | 1,018,087 |
| 8 | 2,616 | 1536² x 2 | 1800 x 1500 | 256 x 128 | 738,322 | 474,541 | 297,623 | 1,035,945 | 49% | 948,051 |

"Lazy code really loaded" is the JS and CSS the browser fetched for one station minus the entry bundle (126,332 bytes gzip); the three.js chunk is 249.71 kB of it. `verify-dist` instead counts all lazy code (433,155 bytes) as an upper bound. Each casting is one mesh with one material; the moving parts are built in code and are not in these counts.

Findings from the measurement:

| ID | Finding | Evidence | Severity | Fix |
|---|---|---|---|---|
| C-01 | The gate reports gzip size only (the method of master Q2, `SSOT.md:312`, which also says "record actual transfer separately"). Actual transfer is not recorded, and for `.glb` and `.hdr` it is the raw size, because the live host sends them uncompressed | `[Run]` `engine-casting` is served with `content-length: 636100` and no `content-encoding` when gzip and Brotli are offered, while `index-*.js` comes back `content-encoding: br`. `[Doc]` Cloudflare's list of compressed content types has no `model/gltf-binary` and no `application/octet-stream`. `scripts/verify-dist.mjs:60` to `74` | Medium | P0-4 (record the actual transfer beside the gzip figure) and P1-1 (ship them compressed) |
| C-02 | `studio.hdr` (529,495 bytes) is fetched by no station but is added to every station's figure | `src/shared/plant/PlantStage.tsx:21`: every station passes its own `setting.environment`; browser run fetched one `.hdr` per station, never `studio` | Low | Count it only where it is fetched |
| C-03 | The accessibility sweep covers one station; station 8 has three sliders 36 px high | `tests/scaffold/e2e/accessibility-sweep.spec.ts:21`; browser run: "Peg across (mm)", "Peg up (mm)", "Turn of the wiper (percent)" at 226 x 36 and 308 x 36 (`M08 Plant.tsx:67` to `71`) | Medium | P0-3 |
| C-04 | Hashed files are revalidated on every visit | `[Run]` `cache-control: public, max-age=0, must-revalidate` on `assets/*`. `[Doc]` this is the Workers static-assets default; a `_headers` rule can set `immutable` for fingerprinted files. `[Repo]` the preview build already writes `dist/_headers` (`scripts/verify-dist.mjs:20-21`: five security headers under `/*`, no `Cache-Control` rule), and `[Run]` the live host returns those five headers | Low | P1-2 |
| C-05 | No object on any machine can be dragged; seven stations have no part picking | No pointer handler in any `PlantScene.tsx` except M05's `plantPicking.tsx`; every mesh carries `raycast={noHit}` or none | Medium (learning value) | Phase 2 |
| C-06 | Away from the home camera the room is plain grey | Chapter SSOT PV4; `stageParts.tsx` | Low | P6-1 |
| C-07 | Poster rung is the live 2D schematic, not still images of the machine with an X-ray overlay as PV9 words it | `M04 Plant.tsx:39` and the same line in each station | Low | Owner decides whether the schematic is enough (D.5 item 9) |

### C.2 Per station

"Geometry", "materials" and "lighting" are from the asset files and `assets/src/*.py` names; "look" was not judged by eye in this audit, and no claim is made about how real it looks. R8 sign-off is the owner's and faculty's.

| Station | Baked vs live | Realism headroom (bytes left under 2 MiB as served) | Interaction today | Most valuable additions |
|---|---|---|---|---|
| 1 | Engine house plate and cutaway casting baked; flywheel, crank, rod, piston live | 241,595 | Joint buttons, slider, Play, Look around | Tap a joint on the engine to choose it; highlight the two parts of the joint; a rigid (bolted) joint as a fourth choice once the M01 model has one |
| 2 | Bay plate and table baked; bars live | 63,770 | Rig buttons, hand sliders, Push | Drag a bar end by hand; ghost of the reachable range; a count that fails (special geometry) as a fourth frame after faculty approve it |
| 3 | House plate, bedplate and post baked; crank, rod, beam live | 442,494 | Crank buttons, slider, Play | Drag the crank pin; ghosts at the two beam limits; coupler-point trace; Fix a different link (Phase 4) |
| 4 | House plate and cutaway block baked; moving parts live | 248,540 | Crank buttons, slider, Play | Drag the crank; ghost pistons at both dead centres; equal-time marks for the piston (removes "uniform speed"); section view already in the casting |
| 5 | Shop plate and casting baked; drive live; X-ray fade; part picking | 193,683 | Part picking, 12 choices, Play | PV15 loop; Reverse; equal-time marks on the 3D ram as in the Experiment |
| 6 | House plate and housing baked; hubs and disc live | 936,440 | Offset buttons, slider, Play | Exploded view along the shaft (chapter SSOT V7 names it); drag the input hub; trace of the disc centre exists |
| 7 | Shop plate and bench baked; clamp links live | 1,036,115 | Window buttons, slider, Play | Drag the handle itself; ghost of the in-line pose; rate bar that grows and shrinks with the handle |
| 8 | Office plate and board baked; blade, arm, peg live | 1,061,207 | Three sliders | Drag the peg on the board; drag the wiper; show both centre lines appearing as each mark is satisfied |

### C.3 Options

Cost columns: "KB" is download weight; "frame time" could not be measured on a real device here, so it is stated only as a direction. Entries marked (estimate) are unsourced estimates to be replaced by a measurement in the pull request that adds the feature.

| ID | Option | Benefit to learning | KB (gzip) | Frame time | Effort | Risk | Licence | New dependency | Recommendation |
|---|---|---|---|---|---|---|---|---|---|
| O-1 | Drag the crank, handle, hub or peg on the machine: R3F pointer events, a ray onto the mechanism plane, then the station's existing `turnTo` or `setPeg` | High: the hand is on the machine, not on a panel | Code only, a few KB (estimate) | None while idle | M for the shared part, S per station | Touch drag against page scroll and Look around; must keep the slider as the keyboard and screen-reader route (X9) | None | No | **Do first** (P2-1, P2-2) |
| O-2 | Tap a part to name it and give its role (PV6), on all stations | Medium: links the machine to the vocabulary | Code only | None | S per station; M05 has it | Small targets on a phone: needs a 44 px hit proxy as M05's hit lines do | None | No | Do (P2-4) |
| O-3 | Ghost poses and traces: both dead centres, both limits, the in-line pose, a coupler-point path, drawn from model samples | High for M03, M04, M07 | Code only | A few extra draw calls | S each | Clutter: off by default, inside "Show the ..." | None | No | Do (P2-3) |
| O-4 | Measurement overlays: stroke bracket (exists in 4), angle arcs, equal-time marks on the 3D ram and piston | High for M04 and M05 | Code only | Small | S each | Numbers on entry would break X1: show on request | None | No | Do with O-3 |
| O-5 | Exploded view (Oldham, clamp), display only (PV7) | Medium: shows the tongues and slots | Code only | None | M | One more control: place it in More (PV3) | None | No | Do for station 6 (P6-2) |
| O-6 | Section or cutaway by clipping planes | Low to medium: the castings are already cut away | Code only | Fill-rate cost on phones (not measured) | M | Earlier plan dropped it for the five-control rule | None | No | Defer |
| O-7 | Compressed delivery of `.glb` and `.hdr`: ship them gzipped and inflate in the browser with `DecompressionStream`, or quantise the meshes (`KHR_mesh_quantization`) | None directly; buys up to 492,121 bytes per station (engine casting 636,100 raw against 143,979 gzip) for realism or for the walk | Saves | Small one-off inflate | S to M | `[Doc]` `DecompressionStream` is Baseline, widely available since May 2023; older browsers need the uncompressed file as a fallback | None | No | **Do** (P1-1) |
| O-8 | WebP textures through the browser's own decoder | None directly; smaller textures | Saves (amount not measured) | None | S | Quality on normal-free ORM maps must be compared by eye; Safari versions to check against the reference devices (OI-12) | None | No | Measure in P1-1, adopt if it pays |
| O-9 | More detailed castings and 2048² maps where bytes allow | Recognition (R3) | +100 to +400 KB per station (estimate from the present files) | More GPU memory: a 2048² RGBA map with mipmaps is about 22 MB, a 1536² about 13 MB (arithmetic) | M per station (about 10 minutes of render per camera change, per project notes) | Stations 2, 4, 5 have little room until O-7 lands | Own work | No | After O-7, on owner sign-off of R8 |
| O-10 | A panorama of the room (one equirectangular render per station from the existing Blender scene) so the room stays when looking around | Low for learning, high for "it is a place" | +150 to +400 KB per station (estimate) | None | M per station | No parallax, so only right within the present ±40° limits; needs PV4 wording | Own work | No | Optional, Phase 6 |
| O-11 | Single-window whole-plant walk | High for the chapter as one story | See pull request 66 | See pull request 66 | L | See pull request 66 | None | No | Do as planned there (Phase 3) |
| O-12 | Sound: a synthesised machine rhythm, off by default | Low to medium: quick return is audible | Code only if synthesised | None | S | Classrooms; never the only cue (U6); no recordings, so no rights | None | No | Defer; owner decision |
| O-13 | KTX2 or Draco or meshopt compression | Smaller GPU memory and files | Saves | Decoder start-up | M | Decoders are WebAssembly: CSP rule D2, OI-13 open | Apache-2.0 or MIT (as recorded in `docs/PLANT_ENHANCEMENT_PLAN.md` section 4) | Yes (decoder) | Reject until OI-13 is closed |
| O-14 | `@react-three/drei`, post-processing, a physics engine | Convenience, outlines, "real" motion | +76 to +184 KB (measured in `docs/PLANT_ENHANCEMENT_PLAN.md` section 4) | Higher | S | drei defaults fetch from the network (breaks D2); physics breaks X3 (the model owns every pose) | MIT, Zlib | Yes | Reject, as that review already did |
| O-15 | One 3D world with free walking, or VR | Immersion | Replaces eight plates with a whole building | High | L | Breaks PV4, CS3, R6 (walk plan O3); no device evidence | - | Possibly | Reject for now |

### C.4 The whole-plant walk

Pull request 66 plans this (option O2 guided walk, step-through transition T1, prefetch the next station only, dispose behind; sequence W0 to W8). This audit adds three measured facts to it:

1. Real lazy code per station is about 297,000 to 303,000 bytes gzip, not the 433,155 upper bound. This answers one "not measured" line of that plan.
2. As served today a walk of all eight stations transfers 8,614,823 bytes of station files (seven distinct sets, station 1 reusing station 4's) at raw size, against 5,369,285 at gzip size. P1-1 removes most of the difference.
3. With `max-age=0` every return to a station revalidates each file. P1-2 removes those round trips.

Continuity between stations needs no new science. It needs the shared window (W1), the same camera height and light family (already R5), and the take-away sentence carried across the cut (T1), which is only safe once A-01, A-04 and A-09 are fixed, because the walk would repeat those sentences as captions.

### C.5 Performance

| Topic | State | Evidence |
|---|---|---|
| Fallback ladder | Full, Lighter, Still images; chosen from `webgl2Available()` and a measured median frame interval over 130 frames against 30 fps; the learner can switch; context loss drops to Still images | `src/shared/plant/rungs.ts`, `PlantVisit.tsx:35` to `72`, `PlantStage.tsx:51` to `63` `[Repo]` |
| Low-end phone | Not measured. The Lighter rung turns off antialiasing, shadows and the light map and fixes pixel ratio at 1 | `PlantStage.tsx:82` to `85` `[Repo]`; OI-12 open |
| Memory | Arithmetic only: two 1536² maps (about 25 MB with mipmaps), a plate (about 11 MB), a 2048² shadow map on the full rung; two 2048² maps are about 45 MB. Whether a station frees them on leaving is not measured | Texture sizes `[Run]`; walk plan W0 |
| Loading | Each station lazy and separate; no 3D code on a 2D-only visit | `verify-dist` entry-closure check `[Run]` |
| Arrival time | 3.4 to 3.8 s to a canvas in this container, software WebGL, local server. Not a device figure | `[Run]`; do not quote |

### C.6 Accessibility

| Topic | State | Evidence |
|---|---|---|
| Keyboard | Every action has a button or a range input; Look around has on-screen buttons and keys | each `Plant.tsx`; chapter SSOT PV4 `[Repo]` |
| Screen reader | The canvas is one `role="img"` with a label; outcome and learned lines are `role="status"`; sliders carry `aria-valuetext` | `PlantStage.tsx:79`; each `Plant.tsx` `[Repo]`. Not tested with a real screen reader (STATUS, open) |
| Reduced motion | CSS transitions and animations are cut globally. Play is learner-started, so nothing moves on entry (X8) | `src/app/bootstrap.css:38` `[Repo]` |
| Targets | 44 px met on stations 1 to 7 in this run; three sliders fail on station 8 (C-03) | `[Run]` |
| Contrast and axe | Swept for every topic section in light and dark at three widths, but for station 5 only (C-03) | `accessibility-sweep.spec.ts:8` to `21` `[Repo]` |
| Drag (new in Phase 2) | Must never be the only route: keep each slider, and give the dragged part a visible focus state | X9 |

## Part D. Master build plan

### D.1 Order, and why

Ordered by learning value per unit of effort, then by what each step unblocks.

| Phase | What | Why here |
|---|---|---|
| 0 | Truth fixes | A false sentence costs more learning than any missing feature, and each fix is hours. The walk would repeat these sentences as captions |
| 1 | Transfer and measurement | Small. Gives every later phase bytes to spend and device numbers to decide with |
| 2 | Hands on the machine | The largest gain in "interactive, real 3D" for the least work: no new asset, no new dependency, no faculty item |
| 3 | Single-window walk | The owner's stated goal; large; already planned in pull request 66; safer after phases 0 and 1 |
| 4 | Missing mechanisms | High academic value, but each waits on a faculty item. Runs beside phases 2 and 3 as items close |
| 5 | Written sections | The highest academic value of all (35 sections), and the most dependent on sources and faculty time (OI-14). Drafting can start now under `docs/PARALLEL_AUTHORING.md` |
| 6 | Realism and sign-off | Lowest learning value per effort; needs the bytes from phase 1 and the R8 review |

Size: S under one day, M one to three days, L more than three days. Every pull request targets `development`, stays preview-only and draft-labelled, runs `npm run check`, unit tests in both modes and the Chromium e2e in both modes, and updates `docs/STATUS.md` (AGENTS rule 7). "Tests" below lists only what is new.

### D.2 Phase 0: truth fixes (all S)

Progress, 18 December 2026 (owner: "proceed with identified enhancements"): P0-1 to P0-7 and P0-9 are implemented in the pull request that carries this document; the record is in `docs/STATUS.md`. P0-8 waits on faculty items F-2 and F-3. The M09 rows of P0-1 and P0-2 (A-01, A-15 in `summary.ts`) wait for pull request 65, which holds that file. The table below is the plan as audited; the audit text above describes the code before these fixes.

| ID | Goal | Files | Depends on | New tests | Acceptance |
|---|---|---|---|---|---|
| P0-1 | Station 7 sentences say what the numbers show; dead centre names A, B, C; "moves" for "pulls" (A-01, A-02, A-21) | `topics/M07-special-linkages/station.ts`, `TryToggle.tsx`, tests; M09 `summary.ts` once pull request 65 is merged | None | The learned line's ordering is asserted against `ranking()` and the three window values | No sentence contradicts a number on the same screen |
| P0-2 | Station 3: general rule in the learned line; exact beam swing at the limits (A-04, A-05, A-15) | `topics/M03-four-bar/station.ts`, `Plant.tsx`, `TryFourBar.tsx`, tests | None | Closed-form swing for 60 mm (106.07° + 18.72°) to 0.01° | More shows 125°; learned line names shortest + longest |
| P0-3 | Sweep all eight stations for axe and 44 px; fix the three station 8 sliders (C-03) | `tests/scaffold/e2e/accessibility-sweep.spec.ts`, `topics/M08-mechanism-synthesis/lesson.css` | None | The sweep itself | Sweep passes on eight stations at three widths, light and dark |
| P0-4 | Record actual transfer per station beside the gzip figure; count `studio.hdr` only where fetched (C-01, C-02) | `scripts/verify-dist.mjs`, its tests | None | A fixture build with a `.glb` checks both figures | `Build verified` prints `gzipStations` and `servedStations`; the cap and its method are unchanged |
| P0-5 | Small wording: station 6 slide (A-08), station 1 (A-09), station 2 (A-20), one bridging sentence on space and plane counts (A-10) | three `station.ts`, tests | None | Strings | Reads true for the cases shown |
| P0-6 | Double-rocker sentence says what is shown (A-03, interim) | `topics/M03-four-bar/TryFourBar.tsx`, e2e string | None | e2e string | Sentence true for one branch |
| P0-7 | A station's primary Next goes somewhere that exists (A-17, interim) | eight `Plant.tsx` | Owner decision 7 if the walk changes the exits first | e2e: Next from each station does not land on "not written yet" | No dead end from a station |
| P0-8 | Engineering term second in each "Show the ..." panel (A-11, A-12) | seven `Plant.tsx` or `station.ts` | Faculty item F-2, F-3 | Strings | Each station names its rule once |
| P0-9 | Chapter SSOT housekeeping: Oldham circle retagged `[Checked]`, Ackermann wording, this audit recorded (A-16, A-18) | `chapters/CH01-mechanisms-machines/SSOT.md`, `docs/STATUS.md` | Owner word (AGENTS rule 7) | None | Change log entry |

### D.3 Phase 1: transfer and measurement

| ID | Goal | Files | Size | Depends on | New tests | Acceptance |
|---|---|---|---|---|---|---|
| P1-1 | Ship `.glb` and `.hdr` compressed (O-7); measure WebP textures (O-8) and adopt only if they pay | `src/shared/plant/stageParts.tsx`, `PlantStage.tsx`, asset build scripts, `PROVENANCE.md` hashes, `verify-dist` | M | P0-4; owner decision 3 | Unit: inflate path and fallback path give the same bytes; e2e: station loads with `DecompressionStream` removed | `servedStations` for station 2 falls by at least 400 KB; no new dependency; CSP unchanged |
| P1-2 | `immutable` caching for fingerprinted files (C-04) | `scripts/verify-dist.mjs` (`reviewHeaders`, line 20: add one `/assets/*` rule to the `_headers` file it already writes in preview mode) | S | Owner decision 4 (hosting, AGENTS rule 3) | A build test reads `dist/_headers` and finds the `/assets/*` rule; production mode still writes no `_headers` | Live `assets/*` answers `max-age=31556952, immutable`; `index.html` unchanged |
| P1-3 | Walk plan W0 spike, plus a frame-time readout under More in the preview build (median, slowest 5 percent, rung) | `src/shared/plant/PlantVisit.tsx`, walk plan results section | M | Pull request 66 | Unit on the statistic | Numbers for arrival, release of textures on leaving and code loaded are written into the walk plan |

Not a pull request: the owner opens two stations on each reference device and sends the readout (OI-12).

Progress, 18 December 2026: the frame-time readout of P1-3 is implemented (`src/shared/plant/frameStats.ts`; the line is under More on every station's 3D views, in the preview build). It measures while the machine runs on Play, when the stage draws every frame; station 2 has no Play and shows no figure. The W0 spike of P1-3 (arrival time, release of textures on leaving, code loaded) is not done: its results belong in `docs/PLANT_WALK_PLAN.md`, which is in pull request 66 and not yet on `development`. P1-1 is implemented on the plan's recommended method (owner decision 3 was not answered separately; the owner's "proceed" was read as the recommendation): the build gzips every casting and light map and the stage inflates them in the browser, with three.js's bundled inflate routine as the fallback where `DecompressionStream` is missing. The as-served record of station 2 fell from 2,181,440 to 1,627,398 bytes (554,042 less; acceptance was at least 400 KB), with no new dependency. Mesh quantisation was not tried: gzip alone met the acceptance figure and also covers the light maps. WebP (O-8) was measured as an indication only and not adopted; the figures and why they are not yet a basis for a decision are in `docs/STATUS.md`. P1-2 waits on owner decision 4.

### D.4 Phase 2: hands on the machine

Progress, 18 December 2026: P2-1 is implemented, and P2-2 on stations 1, 2, 3, 7 and 8. Station 6 is left out: its input hub is hidden behind the middle disc from the station's camera, so it needs a visible grip on the input side first. The record is in `docs/STATUS.md`. The table below is the plan as audited. P2-3 is implemented on stations 4, 3 and 7 (ghost poses, the 30 degree ticks, the rod pin's path, the rate bar), each inside its "Show the ..." panel; the marks on station 5's ram are left to P2-5, which rebuilds that station's loop and waits on owner decision 6. The "equal-time marks" of the table are built as equal steps of crank angle, since no station has time or speed (PV14). P2-4 is implemented on stations 1 to 4 and 6 to 8: a tap is matched on the stage against each part's reach (a pure function in `src/shared/plant/picking.ts`, no hit meshes in the scene), the keyboard route is a list in More, and on station 1 the tap chooses the joint.

| ID | Goal | Files | Size | Depends on | New tests | Acceptance |
|---|---|---|---|---|---|---|
| P2-1 | Shared drag-on-the-machine helper (pointer ray to the mechanism plane, angle about a pivot, capture, cancel on Look around) and station 4's crank | `src/shared/plant/` (new module), `topics/M04-*/PlantScene.tsx`, `Plant.tsx` | M | None | Unit on the ray-to-angle mathematics; e2e drag by mouse and by touch; keyboard route unchanged | Dragging the crank pin calls the same `turnTo` as the slider; the slider stays; no model code in the scene (X3) |
| P2-2 | The same on stations 3, 1, 6, 7 (handle), 8 (peg and wiper), 2 (bar ends) | six `PlantScene.tsx` | M (S each) | P2-1 | e2e per station | Each station's one hands-on action can be done on the machine |
| P2-3 | Ghosts, traces and measures on request (O-3, O-4): dead-centre ghosts and equal-time marks (4), limit ghosts and coupler trace (3), in-line ghost and rate bar (7), equal-time marks on the ram (5) | four `PlantScene.tsx`, `station.ts` for the sampled data | M | None | Unit: ghost poses equal model poses at the event angles | Nothing new on entry (X1); each appears inside its "Show the ..." |
| P2-4 | Tap a part to name it and give its role (PV6) on stations 1 to 4 and 6 to 8 | `src/shared/plant/picking.ts`, seven `PlantScene.tsx` | M | None | Unit on hit proxies of 44 px; e2e | Every labelled part can be tapped and has a keyboard equivalent |
| P2-5 | Station 5 on the PV15 loop, a Reverse what-if, one turning convention in both tabs (A-13; walk plan W4) | `topics/M05-*/Plant.tsx`, `station.ts` (new), `TryShaper.tsx`, topic SSOT 2B and 2C | M | Owner decision 6 | Unit for the new station module as in the other seven | Guess, outcome, learned line; three what-if cards, not twelve, on entry (X1) |
| P2-6 | The four-bar passes through an in-line pose onto the other branch, so the coupler's full turn is seen; station 3's link opens the Experiment on the same fixed link (A-03, A-19) | `topics/M03-four-bar/TryFourBar.tsx`, `model.ts` only if needed, topic SSOT 2A | M | Faculty item F-4 | Unit: continuity of every joint through the pose; coupler sweep 360° over the two branches | The sentence and the motion agree |

### D.5 Phase 3: the single-window walk

As sequenced in `docs/PLANT_WALK_PLAN.md` (pull request 66), unchanged: P3-1 is its W1 (window and chrome, L), P3-2 its W2 (step-through travel, M), P3-3 its W3 (load policy, M), P3-4 its W5 (start and finish frames, S). Its W0 is P1-3 here and its W4 is P2-5. Depends on pull request 65 being merged, the owner's answers in pull request 66 section 12, and P0-1, P0-2 and P0-5 (the captions reuse those sentences).

### D.6 Phase 4: missing mechanisms (each waits on faculty)

| ID | Goal | Size | Blocked by | Acceptance |
|---|---|---|---|---|
| P4-1 | M04 "Fix a different link": the three other inversions in the Experiment, then one exhibit in station 4 | L | OI-02 (F-7) | Link identities and colours persist across the four views (X2); each caption is faculty-approved |
| P4-2 | M06: one view that shows the trammel, the yoke and the Oldham coupling as the same chain with a different fixed link | M | OI-03 (F-8) | Same |
| P4-3 | M05 Whitworth in the Experiment | M | OI-05 (F-10) | Ratio 2.735 for the notes' givens reproduced; stroke qualified |
| P4-4 | M03 change point and "Change a length"; the locomotive coupling rod as a second exhibit | L | OI-06, OI-11 (F-11, F-12) | The linkage pauses at the branch ambiguity (X4) |
| P4-5 | M07 Watt straight line and steering in the Experiment | L | OI-04 (F-9) | Sourced dimensions; steering uses the pivot distance (A-18) |
| P4-6 | M08: from one pivot to a two-position four-bar (each mark pinned anywhere on its own centre line) | M | OI-04 (F-9) | Branch-continuous motion between the two positions is checked, not assumed |
| P4-7 | M01: a rigid (zero-freedom) joint and one higher pair in the model, so station 1 can show "two parts, one link" and the Experiment can show the cam contact | M | OI-09, OI-10, OI-15 | Contact case is labelled a concept comparison if no closing force is modelled |

### D.7 Phase 5: written sections

One pull request per topic, M02 to M08 in order (P5-1 to P5-7), each adding Overview, Concepts, Solved problems, Assessment and Recap in the shape `topics/M01-links-joints/lesson.ts` already has (objectives, concepts with one-line gists, four worked, four practice, eight questions, a learning map). P5-8: M09 fills by itself (its tabs read each topic) and gains its Spot the mechanism items (OI-18). Every number newly authored, not copied from the lecture-note problems, until rights are cleared (OI-14). Size L each. Blocked by F-13 and F-14. Acceptance per topic: each objective maps to one activity, one worked problem, one practice problem and two questions; every numeric answer is re-derived by an independent script in the pull request.

### D.8 Phase 6: realism and sign-off

| ID | Goal | Size | Depends on | Acceptance |
|---|---|---|---|---|
| P6-1 | Room panorama per station so the room stays while looking around (O-10) | M per station | P1-1; owner decision 10; PV4 wording | Station still under 2 MiB by both figures |
| P6-2 | Exploded view of the Oldham coupling (O-5) | M | None | Display only (PV7); in More |
| P6-3 | Detail upgrades that the R8 review asks for, station by station (O-9) | M per station | P1-1; F-12 | R1 to R8 signed, with the asset version |

Then the chapter acceptance of chapter SSOT section 11: first-time learners, fallback, performance on the reference devices, keyboard-only completion, traceability, concept transfer. None of it can be done by an agent alone.

### D.9 Quick wins, medium, large

| Under one day | One to three days | More than three days |
|---|---|---|
| P0-1 to P0-9, P1-2 | P1-1, P1-3, P2-1 to P2-6, P3-2, P3-3, P4-2, P4-3, P4-6, P4-7, P6-1 to P6-3 (per station) | P3-1, P4-1, P4-4, P4-5, P5-1 to P5-8 |

### D.10 Risks

| Risk | Effect | Guard |
|---|---|---|
| Drag fights page scroll or Look around on a phone | The hands-on action becomes the frustrating one | Capture only when the press starts on the handle part; slider always present; real-device check in P2-1 before P2-2 |
| A reworded sentence is still not what faculty want | Second round of edits | P0 keeps the "Draft wording, faculty review pending" mark; F-1 is one sitting with all eight sentences on one page |
| `DecompressionStream` missing on a reference device | Station fails to load | Uncompressed fallback file, tested; rung falls to Still images on any failure, as today |
| The walk refactor regresses live stations | Eight stations break at once | Walk plan's own guard: slot component first, one station at a time, standalone layout kept |
| Faculty items stay open | Phases 4 and 5 do not start | Phases 0 to 3 need none of them; each faculty item below names the pull request it releases |
| Byte budget tightens as detail is added | Station 2 is at 97 percent in real bytes today | P1-1 before any P6 item; both figures printed by the build |
| No device evidence | Frame-rate claims stay unproven | P1-3 readout and the owner's device session |
| Proposal values hardening into "the course numbers" | Unsourced dimensions taught as fact | Every proposal stays listed in each station's More and in F-11 until closed |

### D.11 Open faculty items

Each releases the work named. An agent cannot close any of them.

| ID | Item | Releases |
|---|---|---|
| F-1 | Approve the eight "What did you learn" sentences after P0 | Walk captions (P3-2), M09 |
| F-2 | Which engineering terms to show, and their spelling: Kutzbach or Gruebler; Grashof; top/bottom or inner/outer dead centre; quick-return ratio; pole | P0-8 |
| F-3 | "Dead centre" or "toggle position" for the clamp | P0-8 |
| F-4 | May the four-bar pass through an in-line pose onto the other branch in the Experiment | P2-6 |
| F-5 | Wording that bridges 6 freedoms in space and 3 in the plane | P0-5 |
| F-6 | Are "same speed" (station 6) and "mm per degree" (station 7) in the chapter's scope | Stations 6, 7 as they stand |
| F-7 | Inversion-to-machine link identities for M03 and M04; which of 60 and 70 mm is the rod in station 3 (OI-02) | P4-1, P4-4 |
| F-8 | Fixed link of each double-slider inversion (OI-03) | P4-2 |
| F-9 | Sources for M07 and M08; the Ackermann symbol (OI-04) | P4-5, P4-6 |
| F-10 | Whitworth figure, ratio and stroke (OI-05) | P4-3 |
| F-11 | Every proposed value: station 3 cranks 40 and 60 mm; M03 change point; M04 50 mm; M05 80 and 120 mm and the lever, pivot and rod choices; M06 offsets and radii; all station 7 dimensions and windows; station 8 Case 2 (OI-06) | Leaving draft |
| F-12 | Settings and hero machines; R8 sign-off of each station (OI-08, OI-11) | P6-3 |
| F-13 | Coverage against the official syllabus, using the right-hand column of table A.4 (OI-14, OI-16) | Scope of phases 4 and 5 |
| F-14 | Authoring or review of the 35 written sections and the M09 items (OI-18) | Phase 5 |

### D.12 Owner decisions, with a recommendation each

| # | Decision | Recommendation |
|---|---|---|
| 1 | Fix the sentences in phase 0 now, as drafts, before faculty review | Yes. Preview only, reversible, and they are wrong today |
| 2 | Print the actual transfer per station beside the gzip figure (the cap and its Q2 method unchanged) | Yes, in P0-4 |
| 3 | How to shrink the binary files: gzip inside the file with an uncompressed fallback, or mesh quantisation | Measure both in P1-1; prefer gzip inside the file, because it also covers the light maps |
| 4 | Add a caching rule for fingerprinted files to the `_headers` file the preview build already writes (a hosting change, AGENTS rule 3) | Yes |
| 5 | Dragging on the machine becomes the main hands-on action, with the slider kept as the equal route | Yes; station 4 first |
| 6 | Station 5 moves to the same loop as the others, with one turning direction in both tabs | Yes; cutting stroke forward in both |
| 7 | Order of the large items | Phase 2, then the walk; phases 4 and 5 beside them as faculty items close. Where a choice is forced, written sections for M02 to M05 before any phase 6 item |
| 8 | Reference devices (OI-12) | Name two phones and one laptop, the cheapest phone students actually use among them |
| 9 | Is the live schematic enough as the no-WebGL view, or are rendered still images wanted (C-07) | The schematic is enough; reword PV9 |
| 10 | Sound and room panoramas (O-12, O-10) | Defer both until phase 6 |

The decisions asked in pull request 66 section 12 (the walk) still stand and are not repeated here.

### D.13 Definition of done

| Phase | Done when |
|---|---|
| 0 | No finding of Medium or above in table A.3 remains except A-06, A-07 and A-17; the sweep covers eight stations; the build prints both transfer figures |
| 1 | Station 2's actual transfer is under 80 percent of 2 MiB; fingerprinted files are immutable on the live host; W0 numbers and at least one phone's frame times are written down |
| 2 | Each station's one hands-on action can be done on the machine by mouse and by touch, and by keyboard through its slider; station 5 follows PV15; the Experiment and station of M05 turn the same way |
| 3 | The walk plan's own acceptance for W1, W2, W3 and W5 |
| 4 | Each built item has its faculty item closed and recorded in the chapter SSOT, with an independent reference check in its tests |
| 5 | No section of M02 to M08 says "not written yet"; every numeric answer is re-derived by a script in the repository |
| 6 | R1 to R8 signed for each station; chapter SSOT section 11 checks recorded with real results |

## Appendix A. Sources

| Source | Used for | How |
|---|---|---|
| Repository files at the commits in the status line | Every `[Repo]` statement | Read directly (appendix B) |
| Commands run for this audit | Every `[Run]` statement | Node 24.23.0, npm 11.21.3, Chromium (Playwright), curl; 18 December 2026 |
| Independent script | Every `[Derived]` statement | Appendix C |
| Cloudflare documentation, "Content compression" | C-01: list of content types that are compressed | Read 18 December 2026 `[Doc]` https://developers.cloudflare.com/speed/optimization/content/compression/ |
| Cloudflare documentation, "Workers static assets: Headers" | C-04: default `Cache-Control`, `_headers` file | Read 18 December 2026 `[Doc]` https://developers.cloudflare.com/workers/static-assets/headers/ |
| MDN, "DecompressionStream" | O-7: Baseline, widely available since May 2023 | Read 18 December 2026 `[Doc]` https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream |
| Rattan; Khurmi and Gupta; Bevan; Uicker, Pennock and Shigley; Norton | Named as the places to check definitions | **Not opened.** `[Memory]` only. No edition or page is claimed |
| Private lecture notes (SR-01) and the project's blueprint files (SR-02 to SR-09) | Nothing | Not accessed |

## Appendix B. Files read, and how

Read in full: `AGENTS.md`; `chapters/CH01-mechanisms-machines/SSOT.md` (revision 0.21); `docs/PLANT_GRAND_PLAN.md`; `model.ts` and `station.ts` of M01 to M08 (M05 has no `station.ts`); `topics/M02-mobility-mechanisms/mechanisms.ts`; `topics/M01-links-joints/lesson.ts`; `topics/M03-four-bar/TryFourBar.tsx`; `topics/M04-single-slider-crank-inversions/Plant.tsx`, `Lab.tsx`, `topic.ts`; `src/shared/plant/rungs.ts`, `contract.ts`, `PlantStage.tsx`; `scripts/verify-dist.mjs` lines 1 to 24 and 55 to 79; `wrangler.jsonc`; M09 `summary.ts` (pull request 65).

Read in part (the learner-facing strings, by search): every other `Try*.tsx`, `Plant.tsx` and `PlantOverlay.tsx`; `topics/M05-quick-return-mechanisms/parts.ts`; `src/shared/plant/PlantVisit.tsx`, `camera.ts`; `tests/scaffold/e2e/accessibility-sweep.spec.ts`; the station tests of M03 and M07; `docs/PLANT_ENHANCEMENT_PLAN.md` sections 3 and 4; `docs/STATUS.md` open requirements, open proposals and the section "Live review preview on Cloudflare"; M05 topic SSOT 2A to 2C; `docs/PLANT_WALK_PLAN.md` headings, option table and sequence table (pull request 66); master `SSOT.md` clauses U7, D2, Q2 and section 10 rows only.

Not read: the rest of the master `SSOT.md`; `MASTER_PLAN.md` beyond its headings; the topic SSOTs of M01 to M04 and M06 to M08 beyond their headings; every `PlantScene.tsx`, `geometry.ts` and `*View.ts` (searched for pointer handlers only); `assets/src/*.py`; M09's `Lab.tsx`, `Plant.tsx` and tests; the legacy M03 preview; anything outside Chapter 1.

Inferred, not read: that the stations look as their asset names suggest (no picture was judged); frame time on any real device; that the live host's behaviour for `.glb` and `.hdr` is the same for every visitor (one request each, through this session's network proxy, compared with a JS file on the same host that did come back compressed).

## Appendix C. Reproducing the numbers

Code values: a TypeScript file that imports each topic's `model.ts` and `station.ts`, bundled with the repository's own esbuild and run on Node 24, printed the values in the "Code value" column of table A.2. Independent values: the Python below (standard library only). Transfer figures: `TOMM_BUILD_MODE=preview npm run build`, then a Chromium visit to `#/lab/<ID>/experiment?sub=plant` with an empty cache, summing gzip size for `.js` and `.css` and raw size for `.glb`, `.hdr` and `.jpg`. Live host: `curl -H 'Accept-Encoding: gzip, br' -D -` on one `.glb`, one `.hdr`, one `.jpg` and the entry script.

<details><summary>Independent derivation (Python 3, standard library)</summary>

```python
from math import *
D = 180 / pi
def ang(a, b, c):                      # angle opposite side c, law of cosines
    return acos((a*a + b*b - c*c) / (2*a*b))

# M01 station 1 (r 40, l 140)
print(2*asin(40/140)*D)                # piston-pin swing 33.203
# M02 Kutzbach 3(n-1) - 2 j1 - j2
print(3*3-2*4, 3*4-2*6, 3*4-2*5, 3*2-2*3, 3*5-2*7, 3*2-2*2-1)
# M03 station 3: crank a, rod 60, beam 70, frame 80
for a in (30, 40):
    far, near = ang(70, 80, 60+a)*D, ang(70, 80, 60-a)*D
    print(a, near, far, far-near)      # 51.612 and 70.043
lim = ang(60, 80, 130)*D               # 60 mm crank: limit where rod and beam are in line
print(2*lim)                           # 271.903
print(ang(70, 80, 120)*D + ang(80, 130, 60)*D)   # beam swing 106.07 + 18.72 = 124.79
# M03 double-rocker (ground 70, input 80, coupler 30, output 60): coupler turn on one branch
def coup(th, br, a=80, b=30, c=60, g=70):
    Ax, Ay = a*cos(th), a*sin(th); dx, dy = g-Ax, -Ay; d = hypot(dx, dy)
    x = (b*b - c*c + d*d)/(2*d); h = sqrt(max(0, b*b - x*x)); ux, uy = dx/d, dy/d
    return atan2(x*uy + br*h*ux, x*ux - br*h*uy)
t0, t1, n = ang(80, 70, 30), ang(80, 70, 90), 20000
for br in (1, -1):
    prev = None; acc = lo = hi = 0
    for i in range(1, n):
        v = coup(t0 + (t1-t0)*i/n, br)
        if prev is not None:
            acc += (v - prev + pi) % (2*pi) - pi; lo = min(lo, acc); hi = max(hi, acc)
        prev = v
    print(br, degrees(hi-lo))          # 138.41 and 218.00
# M04
for r in (30, 40, 50): print(140+r, 140-r, 2*r)
# M05 crank and slotted lever
for r, d, L in ((100,200,180), (80,200,180), (120,200,180), (100,160,180), (100,240,180)):
    al = asin(r/d); print((pi+2*al)/(pi-2*al), (pi-2*al)*D, 2*L*r/d)
def ram(th, d=.2, r=.1, L=.18, ell=.27):         # brute force with the rod
    Bx, By = r*cos(th), d + r*sin(th); rho = hypot(Bx, By)
    return L*Bx/rho + sqrt(ell*ell - (L - L*By/rho)**2)
N = 720000; xs = [ram(2*pi*i/N) for i in range(N)]
print(360*xs.index(max(xs))/N, 360*xs.index(min(xs))/N, 1000*(max(xs)-min(xs)))   # 330, 210, 180
b = 2*acos(50/75); print(b*D, (2*pi-b)/b)        # Whitworth 96.379, 2.7352
# M06 Oldham: disc centre at 60 degrees, distance from the midpoint of the shafts
e, q = 10, radians(60); print(hypot(e*cos(q)**2 - e/2, e*cos(q)*sin(q)))          # e/2
# M07 toggle clamp
A = (83.0, 20.0); a, b = 32.0, 81.0; cx, cy, jaw = 30.0, -20.0, 105.0
rc, cang = hypot(cx, cy), atan2(cy, cx); phi0 = atan2(20 - A[1], -30 - A[0])
w = lambda x: (x + 3*pi) % (2*pi) - pi
def arm(H):
    phi = phi0 + radians(H - 5); B = (A[0] + a*cos(phi), A[1] + a*sin(phi)); dd = hypot(*B)
    g = acos((rc*rc + dd*dd - b*b)/(2*rc*dd)); base = atan2(B[1], B[0])
    return min((base + g - cang, base - g - cang), key=lambda t: abs(w(t - pi)))
rise = lambda H: jaw*abs(w(arm(H) - pi))
print([abs(rise(p) - rise(q)) for p, q in ((100, 90), (60, 50), (15, 5))], rise(0))  # 13.727 21.619 3.882 0.845
# M08 pole of two positions: |P-A1| = |P-A2| and |P-B1| = |P-B2|
def pole(A1, B1, A2, B2):
    a1, b1, c1 = 2*(A2[0]-A1[0]), 2*(A2[1]-A1[1]), A2[0]**2 + A2[1]**2 - A1[0]**2 - A1[1]**2
    a2, b2, c2 = 2*(B2[0]-B1[0]), 2*(B2[1]-B1[1]), B2[0]**2 + B2[1]**2 - B1[0]**2 - B1[1]**2
    det = a1*b2 - a2*b1; return (c1*b2 - c2*b1)/det, (a1*c2 - a2*c1)/det
print(pole((20,0), (20,30), (0,20), (-30,20)), pole((25,-10), (25,20), (17,6), (-7,24)))
```

</details>
