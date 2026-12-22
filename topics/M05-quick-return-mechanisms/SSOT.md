# M05 — Quick-return mechanisms

Revision 0.3-pilot | Status: draft, preview only (2A crank-and-slotted-lever model contract; 2B Experiment; 2C Plant station; section 3 records the five written sections added on 22 December 2026 as unreviewed draft content; sections 1, 2 and 4 above the pilot notes are still the T1 starter) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority N/R1 is provisional. Proposed prerequisites: M02,M04; exact API edges require review. Driving task: Achieve a specified return ratio and compare both. Proposed interaction: Crank-slotted lever and Whitworth distinct geometries; travel, cutting/return angles/time ratio. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs M05-A001… and M05-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own distinct crank-slotted lever and Whitworth geometry. Candidate core: Uniform driver time ratio equals ratio of stroke driver-angle magnitudes; derive distinct loops. Critical boundaries: Different topologies; zero stroke and actual output extrema. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

### 2A. Pilot model contract: crank and slotted lever only (16 December 2026, draft, preview only)

Authority and scope. The owner delegated the pilot decisions on 16 December 2026 (chapter SSOT 0.6, "Pilot decisions"; chapter SSOT G3). This section is the topic-level contract for `model.ts` and its tests; it covers the crank and slotted lever (CSL) only. Whitworth, the Concepts, Solve and Assessment content, any screen and any release stay outside it. No faculty approval, source or rights gate is lifted: those remain open (chapter OI-05, OI-14).

Provenance. The equations and tolerances below are condensed from the longer draft on branch `authoring/m05` (topic SSOT sections 2.1, 2.2, 2.4 and 5, commit `1470d2a`). That draft is the fuller record; where this section is silent the draft is not authoritative until ported.

Conventions (`M05-xy-ccw-v1`). Origin O is the fixed slot pivot, +x right along the horizontal ram guide, +y up, driver angle theta CCW from +x, SI metres and radians. C = (0, d). Crank pin B = C + r(cos theta, sin theta). Slot centreline is the ray O to B; the rod pin P lies on that ray at fixed distance L from O (not at B). The ram guide is the line y = L. The rod PR has fixed length l and the right-hand assembly is selected explicitly (R_x greater than P_x). Constant driver speed omega.

Inputs and domain (inclusive): d 0.020 to 0.500 m, r 0 to 0.400 m, L 0.020 to 0.300 m, rod l 0.022 to 0.900 m, omega pi/3 to 4 pi rad/s (10 to 120 rpm). Also r/d is 0 or within 0.01 to 0.8, and 1.1 L at most l at most 3 L. Values outside the domain, non-finite or non-numeric are rejected with a reason; nothing is clamped.

Equations. rho = |OB| = sqrt(d^2 + r^2 + 2 d r sin theta); u = B/rho; P = L u; R = (x, L) with x = P_x + sqrt(l^2 - (L - P_y)^2). With k = r/d and alpha = asin k: the ram reverses exactly where the slot is tangent to the driver circle, x_min = H - L k, x_max = H + L k, stroke S = 2 L k, H = sqrt(l^2 - g^2), g = L k^2 / (1 + sqrt(1 - k^2)). Reversal angles theta_max = 2 pi - alpha (ram at x_max) and theta_min = pi + alpha (ram at x_min). Cutting runs from theta_max across theta = 0 to theta_min (driver angle pi + 2 alpha, ram moving toward -x); return runs from theta_min to theta_max (pi - 2 alpha, toward +x). Time ratio Q = (pi + 2 alpha)/(pi - 2 alpha), cutting time (pi + 2 alpha)/omega, return time (pi - 2 alpha)/omega, mean speeds S over those times. Inverse design: k = sin((pi/2)(Q - 1)/(Q + 1)), r = d k, then validated against the domain. Zero crank radius is a valid stationary pose with no distinct strokes; stroke timing, angles and reversals are reported as absent with the reason "No distinct strokes at zero crank radius", never as zero.

Queries. theta must lie in [0, 2 pi]; out-of-range queries are rejected, not wrapped. Evaluation is closed form, O(1), no root search; there is no renderer-owned solver and no second clock.

Acceptance tolerances (from the draft): positions and lengths 1e-10 m absolute plus 1e-8 relative; times 1e-10 s plus 1e-8 relative; angles 1e-9 rad plus 1e-8 relative; ratio 1e-10 plus 1e-8 relative; mean velocities 1e-9 m/s plus 1e-8 relative; closure residuals 1e-9 (normalised). The tests use these.

Verification. `tests/model.test.ts` compares the model with independent cross-check rows F-C0 to F-C5 and F-C8 (`tests/reference-csl.json`, Python with NumPy, SciPy and mpmath, recorded on `authoring/m05`), checks closure residuals over 720 samples, phase labels, rejection of out-of-range queries, and the pilot preset (d 0.200, r 0.100, L 0.180, l 0.270, 30 rpm; ratio 2; r 0.080 gives 1.71 and r 0.120 gives 2.39). The reference rows are an independent calculation, not a human review.

Still open: source rights for any figure or problem (OI-14), the Whitworth stroke dimension (OI-05), faculty approval of every M05 number and figure, and approval to leave preview.

### 2B. Pilot Experiment screen: "Try the shaper" (16 December 2026, draft, preview only)

Implemented in `TryShaper.tsx`; it draws and times the 2A model and solves nothing itself. Entry is paused at driver angle 0 (X8). One handle sets the driver angle (0 to 360 degrees). A manual drag is a position change, not a timing measurement: it shows only the stroke direction ("The ram moves left, cutting.") and clears any marks. Play runs at the model's constant speed (30 rpm) and drops an equal-time mark every 15 degrees of driver angle (24 marks per cycle) on the ram guide; a mark belongs to the stroke that starts at its angle, so the preset gives 16 cutting and 8 return marks. After one full playing cycle the observation is "Cutting takes about {Q to one decimal} times as long as the return: {n} equal-time marks against {24 - n}." The ratio Q is the model's, the counts are the marks'; with the 80 mm what-if the marks (15 against 9) are a 15-degree-quantised view of Q = 1.71. This one number is the minimal value indispensable to the objective that X1 allows. Crank radius choice: 100 mm (start), 80 mm, 120 mm (chapter SSOT 0.6). Exact values (d, r, L, rod, speed, stroke, angles, Q) are under More. Until 22 December 2026 the other sections showed "Draft: not written yet"; they now carry the draft content recorded in section 3. The Experiment writes no storage. Not approved by faculty.

### 2C. Pilot Plant station: generic shaper drive (16 December 2026, draft, preview only)

Route `experiment?sub=plant` (manifest `plantVisit`, `loadPlant`; chapter SSOT PV1 to PV14). `Plant.tsx` owns the clock and the choices; `PlantScene.tsx` draws the 3D machine from `cslPose` and owns no solver. All parts are built in code from three.js geometry builders (`geometry.ts`: extruded and bevelled outlines; slotted lever with a real slot, crank wheel with lightening holes, hub and pin, rod with two eyes, slide block, ram with tool head, guide ways, casing with bolt circle); no third-party asset. Tone mapping is Neutral so the role colours stay true. Lighting is the shared setup (R5): a studio environment map generated by `scripts/studio-hdr.mjs` (original, no download; falls back to three's `RoomEnvironment` if it cannot load) plus one directional light that casts a soft shadow on the full rung only. Opens paused. Controls: Play/Pause, Reset, X-ray (display only, fades the casing), More, Next, plus three choices for each of four parts (12 in all, all from the model; Plant enhancement plan phase 2): crank radius r 80, 100 start, 120 mm; lever length L 150, 180 start, 210 mm; connecting rod 240, 270 start, 310 mm; pivot distance d 160, 200 start, 240 mm. Any combination is valid (81 cases, unit-tested). After one full turn at constant speed the outcome line reads "With the {r} mm crank, cutting takes about {Q} times as long as the return." followed by one sentence about the part changed last, from the model: crank and pivot distance change the time ratio, lever length changes the stroke and not the ratio, rod length changes neither (Q for the start case 2.00, crank 80 and 120 mm 1.71 and 2.39). Undo steps back one change (named in its label), history is capped, and Reset station restores the start case. The poster rung shows the live 2D schematic with the same choices and outcome and requests no 3D code.

**Drive sense · 20 December 2026 · draft A-13/X-2 correction for review.** Experiment and Plant visit both advance the model angle counter-clockwise in the front view. Cutting runs from maximum x toward minimum x. Return runs toward maximum x. They cover equal distances in different times. K03 and K07 use the same convention. The right-hand mounting of the illustrative tool is unchanged. The model describes motion only and makes no claim about chip formation. A rear inspection view can reverse apparent screen direction. The common angle, case and phase persist across the two tabs. This supersedes the earlier negative station clock and remains subject to review. Not built: part tapping (PV6), schematic inset, orbit, map, pass, still-image captures with X-ray overlay (the poster uses the live schematic), R1 to R8 review, frame-rate measurement on real devices (only the automatic step-down is in place). Truthfulness (PV14): idealised kinematics only; no loads, clearances, wear, collision, cutting physics or workpiece. Not approved by faculty.

Shared session (chapter SSOT N6, X3): the four lengths (crank radius, lever length, rod length, pivot distance) and the driver angle are kept in one module-level session (`shaperSession`, `plantStore.ts`) used by the 2D Experiment and the Plant station, so switching views keeps the same case and angle; playback pauses when a view unmounts, and the marks and the Plant outcome restart. The session lasts for the page load only (nothing is stored).

Photoreal benchmark (17 December 2026, draft, preview only, awaiting owner approval of the look): the station is now drawn as a machine in a workshop. The static machine is a baked casting (`assets/shaper-casting.glb` with albedo and occlusion-roughness-metalness maps) authored by `assets/src/casting.py`; the room is a rendered backdrop (`machine-shop-plate.jpg`) drawn with the fixed camera in `shaperView.ts`, and `machine-shop.hdr` lights the machine from the same room; the sun of the plate is the live key light with a soft shadow. The moving drive (toothed bull gear, slotted lever, rod, ram and tool head, bosses, ways) is still built in code from the model's dimensions and keeps the role colours (X2). The lever's pivot is placed so the ram line stays at one height for every lever length (display placement only; poses and joint offsets still come from `cslPose`). The guard over the window is a clear sheet that never catches a click; X-ray clears its reflections. Labels with leader lines, a title bar and a status pill are drawn over the stage (display only, hidden from assistive technology; the Part selector stays the keyboard route); the choice panel floats beside the machine on wide screens. All assets are original (`assets/PROVENANCE.md`); the machine is a generic cutaway, not a named one (OI-11 open). Not measured: real-device frame rate.

## 3. Six-section learning design

### 3A. What is written (22 December 2026, draft, preview only)

Authority and limits. Written under the owner direction of 22 December 2026 for preview-only draft work on a development candidate. No approval, gate, eligibility or release status is lifted: the topic stays `status:"draft"`, the production build still lists no eligible topic, and nothing here has been read by a teacher. Scope is the crank and slotted lever only. Whitworth is not taught and is not named in any learner text (chapter OI-05 open). The Experiment (2B) and the Plant station (2C) are unchanged.

Files. `lesson.ts` holds the Overview, Concepts and Recap text. `content.ts` holds the solved problems and assessment questions. `Reading.tsx` and `Figures.tsx` are topic-local pages and figures (the shared Chapter 2 reading page needs a strobe station and Chapter 2 links, so it does not fit). `Lab.tsx` routes the sections; Solved problems and Assessment use the shared `SolvePage` and `AssessmentPage` read-only. Every number shown in a sentence, formula example, worked step or marked answer is computed from `model.ts` (`cslRun`, `crankRadiusForRatio`) at load; no answer is typed in by hand.

Sections.
- Overview: the question "Why does the tool come back faster than it cuts?", a short shaper story, a guess to make before starting, the parts figure, the two goals from the manifest, and links to the two refreshers (M02, M04).
- Concepts, six ideas in order: name the parts; find where the ram turns back (lever just touching the crank-pin circle, crank at right angles to the lever); split one turn into the cut (180° + 2α) and the return (180° − 2α) with sin α = r/d; turn the angles into times; same distance, different time (stroke S = 2Lr/d, mean speeds); choose the crank for a time ratio. Each idea has a one-line gist, a formula, a worked example on the Experiment's shaper and a longer explanation that opens on request. Then a symbols-and-units table, common mistakes and one "think first" question with its answer.
- Solved problems: two worked examples, each by two methods, and two practice problems with a hint and a staged check.
- Assessment: six questions, three per objective, mixed choice and numeric.
- Recap: key ideas, formula table with the Experiment's values, what the model leaves out, three recall questions, glossary, print, and one named next step (M06, chapter N5).

Figures. Two line figures drawn in code from `cslPose` and `cslRun`: the named parts at a 30° crank angle, and the two turn-back positions with the cut arc (solid) and the return arc (dashed), direction arrowheads, α and the stroke. Role colours follow chapter X2; labels stay at 13 CSS px or more down to a 320 px screen. No figure, drawing or photograph was brought from the manuscript branch or any outside source.

Objective map (master L2).

| Objective | Experiment activity | Worked | Practice | Questions |
|---|---|---|---|---|
| LO1 Explain why the cutting stroke takes longer than the return | Play one full turn and count the equal-time marks on each stroke | M05-P011 | M05-P012 | M05-P015, P016, P017 |
| LO2 Relate crank radius to the time ratio | Change the crank radius and play one full turn again | M05-P013 | M05-P014 | M05-P018, P019, P020 |

Problem register (master L4). IDs M05-P011 to M05-P020. M05-P001 to P009 stay reserved for the nine blocks of the unported 4 December manuscript (branch `review/mechanisms-b06`, `draft/content.md`), so no ID is reused with a different meaning.

| ID | Kind | Given | Asked |
|---|---|---|---|
| P011 | worked, by calculation and by drawing | d 200, r 100, L 180 mm, 30 rev/min | both crank angles, both times, time ratio, stroke |
| P012 | practice | d 250, r 90, L 220 mm, 40 rev/min | the same six |
| P013 | worked, by calculation and by sharing out the turn | d 240, L 200 mm, 45 rev/min, time ratio 1.5 | angle α, crank radius, stroke, both times |
| P014 | practice | d 180, L 150 mm, 20 rev/min, time ratio 3 | the same five |
| P015 | choice | none | why the cut takes longer |
| P016 | numeric | 50 rev/min, cutting angle 225° | return angle, both times, time ratio |
| P017 | choice | motor speed doubled | what happens to the times and the ratio |
| P018 | numeric | d 220, r 154, L 160 mm, 60 rev/min | both crank angles, both times, time ratio, stroke |
| P019 | choice | crank 100 to 120 mm on the P011 shaper | what happens to the ratio and the stroke |
| P020 | numeric | d 230, L 250 mm, 48 rev/min, time ratio 1.25 | angle α, crank radius, stroke, both times |

Rod lengths (270, 330, 300, 300, 280, 400 mm) are set inside the model's domain; they change neither the ratio nor the stroke and are not asked for.

Provenance of numbers (plan D.7, chapter OI-14). P011 uses the Experiment's start case, which is the chapter's pilot preset (chapter SSOT 0.6; its r 100 mm, ratio 2 part is tagged `[Source]`, meaning the unapproved draft blueprint, and L and the rod come from the draft fixture F-C2), so the worked example and the Experiment agree. Every other given was newly chosen on 22 December 2026. The manuscript's examples that use the lecture-note givens were deliberately not ported. No lecture-note or textbook problem, wording or figure is copied. This is the author's statement, not a rights review; OI-14 stays open.

Draft proposals awaiting faculty (not decisions).
- Term (plan A-11, A-12, P0-8, F-2). Learner text says "time ratio", defined as cutting time ÷ return time, so it is always greater than 1 here. "Quick-return ratio" is named once in Concepts, with the caution that some books write it the other way up, and once in the Recap glossary. Which name and which way up the course uses is the faculty's choice; one edit in `lesson.ts` and `content.ts` changes it.
- Answer rule. Angles are accepted within ±0.5 degrees. Every other number uses the shared rule (2 % or the last printed digit). Feedback names the field that is wrong and never shows the answer before the staged reveal.
- Turning convention. Text and figures use the 2C convention: crank counter-clockwise in the front view, tool cutting to the left.
- Objectives. Only the two manifest objectives are used. The starter's wider list (Whitworth, comparison of both mechanisms) is not covered.

Not done. No drawing-board task (the "by drawing" method is described in steps, not marked). No learner-built graphical construction (section 4). No notebook export. No Whitworth content. No change to `topic.ts` (content version, objectives and minutes are as before). Reading level, wording and every number are unreviewed.

### 3B. Starter notes kept for the full topic

Introduction: authentic application and driving task above. Concepts: definitions, annotated figures, signed derivation, misconceptions including different topologies, zero stroke and actual output extrema. Experiment: crank-slotted lever and Whitworth distinct geometries. Solve and Assessment: unseen practice per distinct method, including "achieve a specified return ratio and compare both". These remain the target for the complete topic; 3A covers only the crank-and-slotted-lever part of them.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): 220° cutting/140° return gives 11/7; full revolution 360°. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution.

Written-section answers (22 December 2026). `tests/content-reference.mjs` is a dependency-free Node script that does not import `model.ts`. It finds the ram position from the joint geometry, differentiates by the chain rule, finds the two turn-back angles by a 1° scan and bisection, and finds each design crank radius by bisection on the radius. Its stored output is `tests/content-reference.json` (10 cases); `node tests/content-reference.mjs --check` recomputes and compares. `tests/content.test.ts` (22 tests) runs that check, compares every marked numeric answer and every choice key with the reference, confirms that the printed answers mark right and typical slips mark wrong, and holds the copy rules (sentence length, no internal identifiers, no Whitworth, the term used as proposed above). The reference is an independent calculation by the same author, not a human review. The browser specs in `tests/e2e` were updated but not executed on 22 December 2026 (no Playwright browser installed in that worktree): BLOCKED.

## 6. Readiness

State at 22 December 2026: draft, preview only. Present in the repository: `topic.ts`, `model.ts` (2A), the Experiment (2B), the Plant station (2C), and draft content for all six sections (3A) with topic-local unit tests. This is a development candidate, not a qualified topic.

Gates. Source intake and rights: BLOCKED (original notes not inspected; OI-14 open). Complete scientific SSOT for the whole topic, including Whitworth: BLOCKED (OI-05; sections 1, 2 and 4 are still the starter). Faculty review and approval of the model, every number, the wording, the term and the figures: BLOCKED (F-2 and reviewer pending). Browser, device, assistive-technology and performance qualification: BLOCKED (no executed evidence recorded here). Evidence pack, release and production eligibility: BLOCKED. Unit tests and builds that were actually run are recorded in `docs/STATUS.md` by the integrator, not here; a passing unit test lifts none of these gates.
