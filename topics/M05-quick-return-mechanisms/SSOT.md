# M05 — Quick-return mechanisms

Revision 0.2-pilot | Status: draft (substantive T1 starter, incomplete; section 2A adds the scoped crank-and-slotted-lever pilot model contract) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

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

Implemented in `TryShaper.tsx`; it draws and times the 2A model and solves nothing itself. Entry is paused at driver angle 0 (X8). One handle sets the driver angle (0 to 360 degrees). A manual drag is a position change, not a timing measurement: it shows only the stroke direction ("The ram moves left, cutting.") and clears any marks. Play runs at the model's constant speed (30 rpm) and drops an equal-time mark every 15 degrees of driver angle (24 marks per cycle) on the ram guide; a mark belongs to the stroke that starts at its angle, so the preset gives 16 cutting and 8 return marks. After one full playing cycle the observation is "Cutting takes about {Q to one decimal} times as long as the return: {n} equal-time marks against {24 - n}." The ratio Q is the model's, the counts are the marks'; with the 80 mm what-if the marks (15 against 9) are a 15-degree-quantised view of Q = 1.71. This one number is the minimal value indispensable to the objective that X1 allows. Crank radius choice: 100 mm (start), 80 mm, 120 mm (chapter SSOT 0.6). Exact values (d, r, L, rod, speed, stroke, angles, Q) are under More. Sections other than Experiment show "Draft: not written yet". No storage is written. Not approved by faculty.

### 2C. Pilot Plant station: generic shaper drive (16 December 2026, draft, preview only)

Route `experiment?sub=plant` (manifest `plantVisit`, `loadPlant`; chapter SSOT PV1 to PV14). `Plant.tsx` owns the clock and the choices; `PlantScene.tsx` draws the 3D machine from `cslPose` and owns no solver. All parts are built in code from three.js geometry builders (`geometry.ts`: extruded and bevelled outlines; slotted lever with a real slot, crank wheel with lightening holes, hub and pin, rod with two eyes, slide block, ram with tool head, guide ways, casing with bolt circle); no third-party asset. Tone mapping is Neutral so the role colours stay true. Lighting is the shared setup (R5). Opens paused. Controls: Play/Pause, Reset, X-ray (display only, fades the casing), More, Next, plus three choices for each of four parts (12 in all, all from the model; Plant enhancement plan phase 2): crank radius r 80, 100 start, 120 mm; lever length L 150, 180 start, 210 mm; connecting rod 240, 270 start, 310 mm; pivot distance d 160, 200 start, 240 mm. Any combination is valid (81 cases, unit-tested). After one full turn at constant speed the outcome line reads "With the {r} mm crank, cutting takes about {Q} times as long as the return." followed by one sentence about the part changed last, from the model: crank and pivot distance change the time ratio, lever length changes the stroke and not the ratio, rod length changes neither (Q for the start case 2.00, crank 80 and 120 mm 1.71 and 2.39). Undo steps back one change (named in its label), history is capped, and Reset station restores the start case. The poster rung shows the live 2D schematic with the same choices and outcome and requests no 3D code.

Drive sense: this station drives the crank clockwise (model driver angle 2 pi minus progress), so the long cutting stroke is the forward stroke, away from the pivot, with the tool head at the forward end. The 2D Experiment keeps the model's counter-clockwise convention, where the long stroke moves left. Same model; the two views are not yet reconciled (open). Not built: part tapping (PV6), schematic inset, orbit, map, pass, still-image captures with X-ray overlay (the poster uses the live schematic), R1 to R8 review, frame-rate measurement on real devices (only the automatic step-down is in place). Truthfulness (PV14): idealised kinematics only; no loads, clearances, wear, collision, cutting physics or workpiece. Not approved by faculty.

Shared session (chapter SSOT N6, X3): the four lengths (crank radius, lever length, rod length, pivot distance) and the driver angle are kept in one module-level session (`shaperSession`, `plantStore.ts`) used by the 2D Experiment and the Plant station, so switching views keeps the same case and angle; playback pauses when a view unmounts, and the marks and the Plant outcome restart. The session lasts for the page load only (nothing is stored).

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Different topologies; zero stroke and actual output extrema.
Experiment: Crank-slotted lever and Whitworth distinct geometries; travel, cutting/return angles/time ratio; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Achieve a specified return ratio and compare both; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): 220° cutting/140° return gives 11/7; full revolution 360°. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.
