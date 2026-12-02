# TOMM Virtual Lab — Master Product, Pedagogy and Engineering Specification

**Document ID:** TOMM-SSOT-00  
**Revision:** 0.1 — proposed baseline for faculty review  
**Date:** 2 December 2026  
**Status:** DRAFT / NOT FROZEN / NOT IMPLEMENTATION-QUALIFIED  
**Scope:** Public, free-access undergraduate Theory of Machines interactive learning and experimentation platform  
**Canonical format:** Markdown, intended for version control with the implementation repository.

## 0. Reading and governance of this specification

This is the master single source of truth (SSOT) for platform-wide decisions. It establishes the complete intended product boundary, curriculum inventory, pedagogical patterns, architecture, interface contract, numerical governance, verification and delivery sequence. It is not a substitute for the detailed, independently reviewed equations, domains, fixtures and screen contracts required before coding each scientific module. No source-derived numerical answer is accepted merely because it appears in the notes or a prototype.

Normative language: **SHALL** denotes a proposed mandatory requirement upon approval; **SHOULD** denotes a recommended default; **MAY** denotes an optional capability. Requirement IDs are stable; do not renumber deleted items. Labels R1/R2/R3 denote planned release scope, not current implementation. Decisions are provisional until approved. Changes to an approved requirement require a change request, impact assessment, reviewer approval and updated traceability; implementation cannot silently redefine it.

**Document map:** 1 product; 2 inputs and gaps; 3 curriculum registry; 4 learning design; 5 GUI; 6 scientific conventions; 7 model family specifications; 8 architecture; 9 data contracts; 10 offline and exports; 11 hosting and security; 12 tests; 13 content and academic governance; 14 delivery plan; 15 subordinate SSOT ownership; 16 acceptance; 17 decisions and sources.

## 1. Product charter

**P-001 — Mission.** Make the mechanics of machines observable, manipulable, explainable and calculable. Every experiment shall answer a meaningful engineering question, not merely animate a mechanism. Students shall be able to transfer what they learn to a new hand-calculation or design problem.

**P-002 — Audiences.** Undergraduate mechanical, mechatronics, manufacturing, robotics and allied engineering students; faculty for demonstrations, assignments and tutorials; independent learners. Assume basic trigonometry, engineering mechanics and differentiation but provide prerequisite refreshers. Initial language is clear English, with a glossary and translation-ready content keys. No institutional course code or credit allocation is asserted without the approved syllabus.

**P-003 — Public access.** No account, paywall, advertisements, installation, API key or mandatory personal information. All released lessons, interactive simulations, practice and export features available anonymously. No server-side compute or database in R1/R2. No external AI service or paid model required for any educational function. No claim of official assessment or physical laboratory equivalence.

**P-004 — Learning outcomes.** Learners shall (LO1) identify joints, constraints, mobility and inversions; (LO2) calculate and construct position, velocity and acceleration; (LO3) analyse gear trains, tooth contact and cam motion; (LO4) evaluate frictional transmission and drive efficiency; (LO5) analyse inertia forces, turning moment, flywheel and balance; (LO6) predict vibration response, and (LO7) select feasible design parameters and communicate results with assumptions. Each activity maps to an outcome and an observable performance criterion. Formal CO/PO mapping awaits the institution's syllabus.

**P-005 — Success measures.** Proposed targets, not measured results: a new student can launch and run a meaningful first experiment without instruction in two minutes; at least 80% of formative pilot participants can complete a guided task without instructor intervention; median post-test score improves over matched pre-test by at least 15 percentage points (report sample and uncertainty, no causal claim without study design); all released scientific fixtures and browser gates pass. Faculty can open a specific worked case in under three interactions from the catalogue. Accessibility is a release requirement, not an enhancement.

**P-006 — Boundaries.** Planar rigid-body and idealized machine models form the core. Not a multibody CAD/FEA package, safety-certified design calculator, real engine combustion simulator, manufacturing verification tool, proctored examination service or institutional LMS. Advanced models added only when assumptions, references, feasibility and verification can be maintained. 3D is optional for spatial understanding; never a prerequisite to calculate or learn. No fabricated sensor measurements; simulated observations are labelled as such.

## 2. Input inventory and disposition

| ID | Supplied source | Inspected evidence | Role |
|---|---|---|---|
| SRC-01 | tom notes mlm vs 10.10.docx | 74 rendered pages reported in attached extract; native DOCX contains 1,921 body paragraphs, 16 tables and 198 inline shapes | Curriculum seed, diagrams, worked examples and questions; permission and numerical review required |
| SRC-02 | Four-bar chain and inversions · Theory of Machines Lab POC.html | 122 source lines; six learning tabs, four presets, canvas, classification, practice and build task | Learning journey reference, visual design input, candidate regression cases |
| SRC-03 | engine_dynamics_lab_v3.html | 3,770 source lines; slider-crank force lab, harmonic and multi-cylinder torque, four-stroke idealized cycle, CSV and XLSX | Analysis workspace reference and candidate scientific fixtures |

SHA-256 recorded from mounted original bytes:

- SRC-01 `ad3fe97fd102166b67148be17352c7974a603cc629395a76dcc2dd4251a094f5`
- SRC-02 `2c10c10f1e8f8837380fc8327730e315dffbfb065bc947b39a5a77fd2807baa9`
- SRC-03 `c606238a8a0e55e20d25348a1daa21fad03985450357c44b9dac7f67a109c5e2`

Native notes inventory (zero-based body paragraph ranges, excluding floating object text; these are source locators, not stable public content IDs): mechanisms 0–397 including relative-motion material from ~210; gears 398–813; cams 814–983; friction/drives 984–1473; slider-crank dynamics 1474–1577; turning moment/flywheel 1578–1774; balancing 1775–1889; vibration 1890–1920. Notes pages 4–8 illustrate mobility, inversions and quick return; pages 10–14 introduce graphical velocity construction and applications; later sections include embedded handwritten and textbook-style figures, equation objects and solutions. Each figure/formula must be individually inspected and transcribed at content-intake time; paragraph extraction alone cannot qualify them. Problem numbering restarts and repeats across sections, so never use a bare “Problem 4” as an identifier.

### 2.1 What to carry forward and what to repair

| Observation from static source review | Required production disposition |
|---|---|
| SRC-02 lines 39–69: relatable application, outcomes, six tabs, worked steps, questions and construction task | Preserve concept-to-experiment-to-transfer flow; add measurable observation tasks, staged scaffolding and stable routes. |
| SRC-02 lines 75–78: circle-intersection pose returns only one branch; classification checks Grashof sums without first checking closure | Validate polygon feasibility, tied lengths and degeneracy; expose physically continuous assembly branch and valid angle intervals; distinguish strict Grashof, change-point and non-Grashof. |
| SRC-02 lines 109–121: frame-based angle increments; reversal at invalid next sample; randomly generated practice omits closure test; build task checks classification alone | Separate physical time from playback speed; detect endpoints accurately; deterministic seeded feasible cases; build task checks assembly, input identity, achieved requirements and current snapshot. |
| SRC-02 lines 101–109: redraw and recompute swept coupler path on every animation frame, including non-lab tabs | Cache parameter-dependent data, redraw only visible views, suspend inactive animation. |
| SRC-03 lines 1989–2057: clamping invalid dimensions; function comment describes exact forces but uses first-order textbook acceleration | Explicit validation; exact and named textbook-approximation models, with independently consistent kinematics and forces. |
| SRC-03 lines 2060–2090 and 3703–3714: display can substitute cycle mean torque, export recomputes power-based torque; hidden inputs omitted using DOM visibility | All numerical displays and exports use one immutable run snapshot; metadata includes every effective parameter and torque mode, regardless of visibility. |
| SRC-03 lines 2995–3090 and 3538–3612: linearized speed from energy, centered on extrema; zero-work CE assigned zero | Label linear approximation, add energy-consistent exact reconstruction where admissible; report undefined coefficients and stall boundary instead of false zero or negative continuous RPM. |
| SRC-03 lines 3688–3692: Verify uses preset name and static EXPECT text | Compare against independent fixture only if all relevant parameters/model match; otherwise mark modified/not benchmarked. |
| SRC-03: constant pressure pair extrapolated over 360° and idealized triangular torque | Distinguish single-angle textbook exercise, illustrative extrapolation and steady energy-balanced cycle; never imply measured indicator data or realistic combustion. |
| SRC-01: graphical measurement answers, rounded intermediate values and some inconsistent equation notation | Preserve original source answer separately, derive corrected reference independently and document discrepancy; do not silently copy or force agreement. |

Examples requiring review: the notes' slider-crank force example at paragraph 1518 writes an area expression involving (D−d)² while the stated numeric result and correct annular area correspond to D²−d². The notes' paragraph 1520 uses rounded intermediate values. The notes' mobility discussion equates zero/negative nominal mobility with static determinacy categories too generally; redundant/dependent constraints require separate handling. These are review candidates, not an exhaustive source errata audit.

### 2.2 Curriculum gaps

The approved institutional syllabus is not supplied. The six-unit structure in SRC-02 is a sensible organizational starting point, not proof of institutional coverage. The notes cover the six main families but have only introductory vibration material and a limited reciprocating balance section; double-slider inversions are referenced in questions but need a complete instructional treatment. Add proposed topics: instantaneous centres, graphical/analytic construction extensions, straight-line and steering mechanisms, gear design and planetary constraints, cycloidal/jerk-controlled cams and undercutting, brakes/dynamometers, governors and gyroscopic effects, equivalent inertia and dynamic force analysis of links, forced vibration/resonance and isolation. Chain drives, helical/bevel/worm kinematics, mechanism synthesis and two-DOF vibration are extensions, not automatically core syllabus requirements. Obtain faculty scope approval before claiming completeness.

## 3. Curriculum and experiment registry

A module is a coherent lesson and may contain multiple cases or experiments. IDs are stable. “N” = substantial source-notes coverage identified; “P” = prototype; “E” = proposed expansion or substantial material still to author. R1 = first public pilot; R2 = core-course completion subject to syllabus; R3 = advanced enrichment, subject to approval. Source classification is not proof that every subtopic has a worked solution. Each row's outputs and required task are minimum scope, not a complete model specification.

| ID / title | Basis / release | Required interaction and outputs | Observable learner task |
|---|---|---|---|
| M01 Links, joints and constrained motion | N/R1 | Identify ground, joints and relative DOF; manipulate joint constraints; classify pairs | Explain why a motion is constrained |
| M02 Mobility and mechanisms | N/R1 | Count links/joints, multiple-joint equivalence, nominal planar mobility, exceptional cases | Compute mobility from unfamiliar diagram |
| M03 Four-bar chain and inversions | N+P/R1 | Link lengths, frame/input/branch, valid angle range, coupler locus, transmission angle | Build a feasible crank-rocker and justify classification |
| M04 Single-slider crank inversions | N/R1 | Frame choice, piston/oscillating cylinder/pump/rotary configurations; stroke | Identify grounded link and trace relative motion |
| M05 Quick-return mechanisms | N/R1 | Crank-slotted lever and Whitworth distinct geometries; travel, cutting/return angles/time ratio | Achieve a specified return ratio and compare both |
| M06 Double-slider inversions | N(partial)+E/R2 | Elliptical trammel, Scotch yoke, Oldham coupling; trajectories and constraints | Predict locus and explain motion conversion |
| M07 Special linkages | E/R3 | Watt, approximate/exact straight-line linkages, toggle and steering geometry | Compare path error and mechanical advantage |
| M08 Mechanism synthesis | E/R3 | Two/three-position guided synthesis, candidate feasibility, workspace | Meet motion specification without singularity |
| K01 Relative velocity: four-bar | N/R1 | Scaled space and velocity polygons, analytic vectors, angular velocities | Construct missing vector and calculate output speed |
| K02 Slider-crank velocity | N/R1 | Position, velocity, rod angular speed, rubbing speed, point velocity | Solve source-style piston and pin problem |
| K03 Compound linkage velocity | N/R2 | Six-bar/toggle/offset slider, vector constraints | Construct full polygon with correct direction |
| K04 Instantaneous centres | E/R2 | Kennedy theorem, IC diagram, velocities, infinite centre | Locate centres and cross-check vector method |
| K05 Four-bar acceleration | N/R1 | Normal/tangential vectors, acceleration polygon, angular accelerations | Separate radial and tangential components |
| K06 Slider-crank acceleration | N/R1 | Exact vs approximate motion, constant/nonconstant input speed | Explain acceleration sign and approximation error |
| K07 Coriolis acceleration | N/R2 | Rotating slot, relative sliding, vector direction, 2ω×v | Predict direction for reversal of rotation |
| G01 Gear terminology and ratio | N/R2 | Pitch/base/addendum circles, tooth counts, external/internal mesh, rpm | Select driver/driven sizes for ratio |
| G02 Involute and law of gearing | N/R2 | Generate involute, conjugate mesh, pitch point and common normal | Demonstrate constant signed speed ratio |
| G03 Contact path and sliding | N/R2 | Approach/recess, arc, contact ratio, sliding, multiple tooth pairs | Calculate contact ratio and zero-sliding location |
| G04 Interference and minimum teeth | N/R2 | Pressure angle, teeth, addendum, interference bounds, idealized undercut note | Choose a feasible pair with continuous contact |
| G05 Simple, compound, reverted trains | N/R2 | Shaft topology, signed rpm, integer tooth counts, center constraints | Design target train ratio within tooth limits |
| G06 Epicyclic trains | N/R2 | Sun/ring/carrier, compound variants, tabular method, fixed member | Solve output speed with a specified input and reaction member |
| G07 Spatial gear types | E/R3 | Helical, bevel, worm ratio demonstrations and assumptions | Select appropriate gear family for axes |
| C01 Cam/follower basics | N/R2 | Translating/oscillating, knife-edge/roller/flat, offset, trace point | Distinguish pitch curve and physical profile |
| C02 Follower motion laws | N+E/R2 | Uniform velocity, SHM, uniform acceleration/deceleration, cycloidal; S/V/A/J | Compare peak acceleration and discontinuities |
| C03 Translating cam profiles | N/R2 | Rise/dwell/return, knife/roller/flat envelopes, eccentricity, pressure angle | Construct profile from displacement law |
| C04 Oscillating roller cam | N/R2 | Pivot/arm geometry, angular displacement, roller envelope | Design a prescribed oscillation sequence |
| C05 Cam design constraints | E/R3 | Curvature/undercut, pressure angle, jerk and smoother motion laws | Modify design to reduce peak pressure angle |
| F01 Friction and inclined plane | N/R2 | Force vector, static limit, slipping regime, force angle | Predict impending direction and required effort |
| F02 Power screws and screw jack | N/R2 | Lead, thread friction, torque raise/lower, collar, efficiency, self-locking | Determine whether load back-drives ideal screw |
| F03 Pivot and collar bearings | N/R2 | Uniform pressure/wear assumptions, effective friction radius, torque and power | Compare bearing torque between assumptions |
| F04 Friction clutches | N/R2 | Disc/cone, active faces, pressure/wear, torque, slip energy | Size a clutch for target torque |
| F05 Belt geometry and speed ratio | N/R2 | Open/crossed geometry, wrap, length, slip, direction | Estimate belt length and output speed |
| F06 Belt tension and power | N/R2 | Flat/V-belt, friction, centrifugal tension, initial tension, power limit | Determine feasible power and tension budget |
| F07 Brakes and dynamometers | E/R3 | Block/band braking, self-energizing condition, ideal torque/power measurement | Explain force direction and calculate torque |
| F08 Chain drives | E/R3 | Sprocket geometry, ideal ratio, polygonal motion | Compare speed variation with tooth count |
| D01 Slider-crank forces and torque | N+P/R1 | Gas/inertia/gravity, thrusts, crank effort, torque, reversal speed | Reproduce an independently verified source case |
| D02 Turning moment and energy | N+P/R1 | Torque input segments/harmonics, mean, signed work, cumulative energy | Identify energy extrema and calculate fluctuation |
| D03 Flywheel sizing and speed | N+P/R1 | Inertia, speed extrema, exact/linearized models, stall eligibility | Select inertia for allowable speed fluctuation |
| D04 Multi-cylinder torque | N+P/R2 | Explicit cycle, phase/firing offsets, component and combined curves | Compare single- and multi-cylinder ripple at equal basis |
| D05 Four-stroke idealized torque | N+P/R2 | 720° torque/work strokes, energy and speed | Explain cycle work and power relation |
| D06 Intermittent machines | N/R2 | Punch/rivet/press torque or work pulses, recharge and inertia | Size flywheel from specified duty cycle |
| D07 Rotating mass balance: one plane | N/R2 | Mass-radius phasor polygon, resultant, correction | Balance residual with correction mass and angle |
| D08 Rotating mass balance: two planes | N/R2 | Axial position, force/couple polygons, two correction planes | Achieve force and couple balance |
| D09 Reciprocating mass balance | N/R2 | Primary/secondary force and couple, crank phases, partial balancing | Compare residual harmonics before/after correction |
| D10 Dynamic link forces | E/R3 | Free-body diagrams, inertia force/couple, known masses and joint reactions | Verify Newton–Euler balance |
| D11 Governors | E/R3 | Watt/Porter/Proell or spring-loaded type, equilibrium speed, sensitivity and stability | Distinguish mean-speed regulation from flywheel smoothing |
| D12 Gyroscopic effects | E/R3 | Rotor angular momentum and precession vector, reaction couple | Predict couple direction using right-hand rule |
| V01 Free undamped vibration | N/R2 | Mass/spring or torsional equivalent, initial conditions, response and energy | Calculate natural frequency and test parameter changes |
| V02 Free damped vibration | N/R2 | Underdamped/critical/overdamped, log decrement, decay | Estimate damping from peaks and identify regime |
| V03 Forced vibration and resonance | E/R2 | Harmonic excitation, amplitude/phase response, frequency sweep | Predict resonance shift and transient vs steady response |
| V04 Vibration isolation | E/R3 | Force/base excitation, transmissibility and isolation | Select stiffness/damping for a specified frequency band |
| V05 Two-DOF vibration | E/R3 | Coupled masses, modal frequencies and shapes, absorber | Identify modes and antiresonance |

Registry: 52 proposed modules (M 8, K 7, G 7, C 5, F 8, D 12, V 5). Release groupings shall be derived from the registry, not hand-maintained totals. M/K share the mechanisms and kinematics course families; D/V share the dynamics family, preserving six high-level navigation groups (Mechanisms; Velocity & acceleration; Gears; Cams; Friction & drives; Dynamics & vibrations).

## 4. Pedagogical operating model

**ED-001 — One lesson journey.** Every core module provides six routeable sections: (1) Introduction: real application, one driving question, prerequisites and two to four assessable outcomes; (2) Concepts: micro-explanations, named quantities, annotated diagrams, one prediction; (3) Experiment: guided activity and free exploration; (4) Solve: worked example, graphical/analytic solution, practice; (5) Assessment: unseen transfer and/or build task; (6) Summary: formula sheet, physical limits, common misconceptions and links. Section completion means task evidence, not simply tab visited. Learner may skip freely; prerequisite prompts are nonblocking.

**ED-002 — Layered complexity.** Default Guided mode: 2–4 meaningful inputs, clear preset and one immediate task; explicit predicted outcome before reveal; advanced parameters collapsed. Explore mode: complete approved parameter set, control groups and comparison. Solve mode: independent working, stepwise hints, no initial answer disclosure. Faculty presentation view is a layout preference, not a different solver or privileged login. Keep core task available without animation or drag gestures. Avoid repetitive instructions, excessive cards or a “dashboard of numbers” before understanding.

**ED-003 — Predict–observe–explain–transfer.** Every guided experiment includes a prediction, controlled intervention, observation record, explanatory prompt and changed-condition question. Example M03: predict which link rotates when grounding another; hold lengths fixed; change ground; observe input/output interval and locus; explain frame dependence; design a linkage for a specified rocker swing. Provide feedback after action, distinguish incorrect concept from invalid geometry, and permit retry.

**ED-004 — Graphical problem solving as first-class learning.** Use a mathematical construction canvas with true equal-aspect coordinates, grid, scale, snap options, line/ray, perpendicular, parallel, circle intersection, vector arrows, point labels, undo/redo and numeric/keyboard alternatives. Learner performs required construction steps. Overlay canonical solution only after reveal; score geometric relations, lengths, directions and label identity, not exact pixel locations. Show scale (e.g. 1 cm represents 0.1 m/s) and acknowledge screen vs physical print scale. Compare measured graphical answers with analytic solution and expected graphical tolerance. Never substitute pre-drawn animation for actual construction activity.

**ED-005 — Worked examples and practice.** Steps: identify given/unknown, convert units, select sign convention, draw geometry, choose principle, substitute with units, compute, check physical plausibility, interpret result. Steps can reveal one at a time and link to exact simulator state. Provide at least one worked case and two practice cases per assessable numerical objective; for conceptual modules substitute appropriate manipulation/classification tasks. Randomized practice uses explicit seed, allowed domains, exact validation, answer derivation and retry ceiling; cannot generate impossible mechanisms or unsupported assumptions. Include easy, standard and design/transfer variants with calibrated difficulty. Retain original problem IDs in source map, not visible audit jargon.

**ED-006 — Feedback and assessment.** Formative quizzes use distractors tied to misconceptions; numeric answers accept units, signed values, explicit angle wrap and per-question tolerance. Multi-part tasks grade independently. Build tasks check physical constraints and computed criteria using current valid immutable snapshot; record which requirements passed. No “Correct” for an unanswered item. Distinguish hint use, completion and score. No claim of secured examinations: all client-side answers/code can be inspected. Do not implement leaderboards or high-stakes grading in public static app.

**ED-007 — Learning evidence.** Observation tables are learner-authored, derived values labelled, export includes task/preset and model version. Compare A/B runs with a shared independent axis and meaningful controlled variables; require explicit common units and compatible model versions. Changes to parameters invalidate previous live claims but saved cases remain immutable. Optional local notebook stores prediction, observation and explanation. Student can print a lab record without personal data; filename optional, never uploaded.

**ED-008 — Teaching quality.** Use original, natural engineering explanations; one new concept per subsection; equations paired with symbols, units, diagram and interpretation. Include what a model neglects. Terms like bearing thrust, shaking force, torque and actual vibration amplitude must not be conflated. Never expose internal validation/gate IDs, debugging output or AI-facing wording in ordinary learner screens. Faculty review before publication; student pilots include students with weaker fundamentals. No generative chatbot is required: use deterministic contextual hints tied to approved content.

## 5. Information architecture, GUI and interaction system

### 5.1 Routes and navigation

- `/` landing: concise description, Continue learning (if available), Browse experiments, Quick start and course map; no forced onboarding.
- `/catalog` topic cards grouped by six course families; search by title, synonyms and objectives; filters by topic, skill (concept/experiment/construction/design), level and availability. Only actually released content opens. Planned modules shown separately if desired, without broken actions.
- `/lab/:moduleId/:section` lesson. Stable internal route IDs and a hash-based implementation (`/#/lab/M03/experiment`) allow identical static hosting on GitHub Pages or Cloudflare Pages. Unknown route shows friendly recoverable not-found screen. Browser Back/Forward, deep links, copy-link and reload preserve intended route. A shared case link is versioned and contains no PII.
- `/notebook` saved local runs/observations, import/export, delete with confirmation; `/glossary`, `/help`, `/about`, `/privacy`, `/licenses`, `/release-notes`.

**UX-001 — Desktop lesson shell.** Header: lab brand, breadcrumb, lesson title, help and display options. Left collapsible catalogue 240–280 px; central workspace flexible; inspector or tasks only when useful. Lesson tabs horizontally visible/wrap with proper semantics. Intro/concepts use readable text width ~70 characters. Simulation view uses 2 columns at sufficiently wide screens: inputs 280–340 px; diagram and synchronized outputs flex. Full-screen presentation hides sidebar/secondary controls without hiding essential model state, pause or exit. Avoid nested scroll traps. Do not rigidly force three-column layouts.

**UX-002 — Simulation workspace.** At entry show ready, paused default state, meaningful preset, concise task and diagram. Parameter controls include name, symbol, unit, valid domain, slider and exact numeric input where applicable, reset-to-preset, and inline explanation of invalid combinations. Slider and numeric control share value semantics; wider typed domain must have a documented policy, never silent mismatch. Group by geometry, motion, force/material and advanced settings. Inputs support Enter/blur commit and safe incomplete typing. Show “Editing — results from last run” or invalidate until recomputation; never portray stale values as current.

**UX-003 — Viewport.** Equal geometric scale, labels and dimension arrows, optional grid, axes and legend. Play/pause, single step, scrub, exact coordinate/angle, reset view, zoom/pan if useful, and slower/faster playback independent of physical RPM. Show physical and playback speed separately. User edits or switches modes pause, recalculate and restore pose only if valid; choose documented valid default otherwise and explain. Plot selection updates mechanism, table and relevant metrics to same sample. Compare traces via differentiated line style and labels, not color alone. Display vector scaling separately from geometry scaling. Unknown result is “Not defined” with reason, never zero.

**UX-004 — Result hierarchy.** 2–4 task-relevant headline metrics, synchronized chart(s), observation table, then derivation/assumptions. Contextual callout explains the phenomenon in ordinary language. Advanced tables expandable and keyboard operable. Plots include quantity, unit, independent variable, zero line when meaningful, exact values via keyboard accessible inspector, scale disclosure, gaps for invalid states. Do not place force N and torque N·m on one unlabeled axis. Dual-axis plots only if justified and distinctly labelled; prefer aligned panels. Table and chart provide equivalent numeric data. Export from run snapshot rather than reading DOM.

**UX-005 — Responsive design.** Desktop target 1440×900 and 1280×800; tablet 768×1024/1024×768; mobile 360×800, 390×844 and 320 px minimum width. Below approximately 900 px, hide catalogue behind accessible modal drawer; stack content with active task and mechanism near top, input groups collapsible, essential controls sticky only if unobscured. Responsive charts do not shrink text into illegibility; tables have labelled local horizontal scroll. Portrait and landscape both usable; no compulsory rotation. Mobile drawer Escape, focus containment, return focus and scroll management. Sliders, buttons and tap targets aim ≥44 CSS px; preserve 24 px WCAG minimum with exceptions. No hidden content or overflow masking as repair.

**UX-006 — Design tokens.** Proposed engineering visual identity: light neutral background `#F6F8FB`, surfaces `#FFFFFF`, primary ink `#172435`, muted `#475569`, accent `#1D4ED8`, semantic positive `#166534`, caution `#92400E`, negative `#B91C1C`, grid `#E2E8F0`. Ground gray, input blue, coupler teal, output violet; positive/negative force arrows labelled. Tokens separately specified for dark theme after contrast review; dark optional, never invert engineering imagery blindly. Typography system sans, math typeset, tabular numerals for results, monospace only for structured data. Base 16 px, normal body line height 1.5–1.65, spacing 4/8/12/16/24/32 px, subtle borders and minimal shadow. All contrast pairs measured, not assumed compliant.

**UX-007 — Accessibility.** WCAG 2.2 AA target: semantic landmarks, heading hierarchy, visible focus, skip link, meaningful names and values, labels linked to inputs, tabs with keyboard arrow/Home/End behavior and tabpanel linkage, modal focus management, no drag-only tasks, non-color status, reduced motion default respected, pause and keyboard shortcuts documented. SVG title/desc plus equivalent text and tabular values for scientific diagrams; canvas never sole information channel. Live region only for meaningful committed events, not frame-by-frame numbers. Zoom 200%, reflow at 320 CSS px, contrast 4.5:1 normal text and 3:1 relevant large text/UI graphics, actual screen-reader verification. Avoid keyboard conflicts with browser shortcuts. Accessibility review includes simulation alternatives, not only shell.

**UX-008 — Interaction states.** Empty/not-started, loading, ready/paused, playing, editing, calculating, invalid, singular, unsupported, interrupted, error, saved, stale and offline states defined per module. Error message states cause, remedy and affected outputs. No fabricated placeholders or static success badges. Local storage failure does not block simulation. Worker failure offers safe retry or supported smaller problem. Navigation away stops motion; preserve committed parameters and explicit unsaved observation warning only where necessary.

## 6. Common scientific contract

**SCI-001 — Units and coordinates.** SI internally: metre, kilogram, second, newton, pascal, joule, radian, rad/s, N·m. Degrees, rpm, mm, kN and kPa as explicitly converted UI inputs; allow units appropriate to each problem. No implicit mixed units. Canonical planar frame +x right, +y up, positive rotation CCW; screen projection flips y only in rendering. Modules using clockwise or TDC-positive crank angle shall expose a named transformation and diagram; never change sign conventions silently. Frame, origins, reference plane and phase zero are explicit. Store full double precision, round only at presentation. Display precision and grading tolerance are independent.

**SCI-002 — Model ownership.** Every computed result has module ID, model ID, semantic model version, input schema version, assumptions, domain, coordinate convention, deterministic input snapshot, solver configuration and numerical status. No UI, chart, assessment, export or explanatory text may independently recompute scientific quantities from raw input if they are owned by the solver. Derived metrics use named pure functions of the same validated result. View logic may only format, transform coordinates or select data. Model versions distinguish exact, approximate and illustrative cases; changes in physical meaning require a model-version change.

**SCI-003 — Validation.** Validate individual and cross-field constraints before computing: finite numbers, ranges, integer counts where required, positive lengths and inertia, feasibility, supported geometry and physically meaningful domain. No silent clamps, arbitrary epsilon denominators, zero substitutions or fabricated curves. Distinguish `invalid-input`, `infeasible`, `singular`, `underdetermined`, `unsupported`, `nonconverged`, `event-limited` and valid results. Singular poses may have valid geometry but undefined velocity/force; expose per-output validity. Small floating-point excursions may be corrected only inside an explicitly documented roundoff tolerance, never to repair invalid physical input. For zero-speed, zero-force and zero-work cases, report meaningful zero only where actually defined.

**SCI-004 — Numerical method.** Prefer closed form and direct vector methods for ideal planar systems. Use bounded root search/continuation and pivoted linear systems for constrained geometry; explicitly track branch and condition number. Integrate sampled curves with documented schemes and event-aware boundaries; evaluate analytic segment integrals when available. For ordinary ODEs use reviewed analytic solution or deterministic adaptive RK method with local tolerance, max step and event root finding. No dependence of physics on `requestAnimationFrame` or display refresh. Web Workers for sweeps/long calculations only where measured; cancel outdated work and refuse stale worker responses. All iterations and sample counts bounded; failures visible and reproducible.

**SCI-005 — Proposed precision floor.** Each detailed model spec owns dimension-specific absolute tolerances, scales and relative tolerances. Initial recommendation for well-conditioned analytic results: relative error ≤1e−8 versus independent oracle with an explicit per-quantity absolute floor; normalized closure residual ≤1e−9; conservation or balance residual ≤1e−7 on a representative dimensionless scale; numerical sweep/integral metric convergence ≤0.1% with half step (absolute tolerance near zero). These are targets to verify and refine before freeze, not universal proof of correctness. Graphical assessment tolerance shall instead reflect declared construction scale and learner action (e.g. 2–5% or a small angular tolerance, calibrated per task), independent of analytic acceptance. Reject a tolerance inflated merely to accommodate incorrect source answers.

**SCI-006 — Scientific honesty.** Every model lists physical omissions such as rigidity, no clearance, friction model, ideal mesh, prescribed speed and neglected rod mass. Source problems with assumed values shall label them as demo inputs, not original problem data. Use independent benchmark derivations (separate Python/NumPy/SciPy scripts or hand calculations, pinned in CI) and original source locators. Never create expected outputs using the production solver under test. Where a source answer is inaccurate, retain historical value and reason for discrepancy. Do not present uncertainty-free engineering advice for real machinery.

**SCI-007 — Samples and synchronization.** Authoritative angle/time samples contain the actual independent variable, validity and values. Exact single-point query for scrub position; interpolate only when declared and bounded, never across branch switches, invalid intervals or discontinuities. Integration grids, display sample grids, export grids and grading tolerances may differ but must use the same model; record each configuration. Include start/end as appropriate; distinguish repeated endpoint from an independent sample. Piecewise changes specify one-sided limits and event rules. Animation is playback of a result or calls the same pure point solver; no alternate visual physics.

## 7. Model family design and minimum verification

The following defines the proposed scientific scope and key equations for planning. Before implementation each module SHALL have a reviewed model-owner specification with variable dictionary, complete derivation, assumptions, parameter domains/defaults, sign diagrams, numerical procedure, failure semantics, and approved fixtures. Formula summaries below are not permission to implement unreviewed variants.

### 7.1 M / K — Mechanisms and kinematics

- Planar mobility: M = 3(n−1)−2j₁−j₂ for independent ideal constraints; count a common n-link pin as n−1 binary joints. Do not infer true mobility of exceptional overconstrained mechanisms solely from the formula. Provide topology presets, not arbitrary general mechanism solving in R1.
- Four-bar: fixed pivots O₂=(0,0), O₄=(g,0); input A=a(cosθ,sinθ); B from intersection of circles radius b around A and c around O₄. Closure requires positive lengths and max length ≤ sum of others (equality degenerate); at each pose |b−c| ≤ |O₄−A| ≤ b+c. Coincident centres with equal radii imply indeterminacy, unequal imply infeasibility. Classify strict Grashof s+l<p+q, equality change point, non-Grashof s+l>p+q only after feasibility. Ties/parallelogram/antiparallelogram are named special cases, not arbitrary first-index classification. Track physical link identity across inversions and input selection. Assembly branch explicit (orientation sign/continuation), cannot teleport. For restricted input, solve feasible interval endpoints, stop or reverse with explanatory label, do not force 360° playback.
- Transmission angle between output and coupler: specify interior 0–180° and optionally acute effective angle; 40–140° guidance is illustrative, not universal validity. Coupler point defined by local coordinates with selectable offsets; compute locus on selected branch. Input/output angle, range and speed sign displayed. Toggle/dead centre and singularity separate from invalid link lengths.
- Slider-crank: exact in-line displacement away from dead centre x=r(1−cosθ)+l−sqrt(l²−r²sin²θ) with l>r for nondegenerate full rotation. For offset case use separately derived circle-line intersection and explicit assembly. Exact derivatives via chain rule; constant ω special case, general a=x''(θ)ω²+x'(θ)α. Textbook approximation x≈r[(1−cosθ)+sin²θ/(2n)], n=l/r; derivatives consistent with that expression. Display both and residual when comparing. Other inversions re-anchor rigid bodies using a reference transform; derive actual mechanism and ram constraints rather than rotating the entire image alone.
- Relative velocity vB=vA+ω k×rBA, acceleration aB=aA+α k×rBA−ω²rBA. Rotating sliding constraint includes relative acceleration and Coriolis 2ω×vrel; support direction reversal and zero relative speed. Solve unknown rates via pivoted linear equations, condition/near-singularity reporting. Rubbing speed = relative angular speed magnitude × pin radius. Instantaneous centres use intersection/parallel geometry, infinite centre for translation; no fake finite IC.
- Quick-return variants have different geometric conditions; for crank-slotted lever with pivot separation d>r, ratio (π+2asin(r/d))/(π−2asin(r/d)) at constant driving speed under the specified geometry. Whitworth requires its own linkage and constraints; do not reuse formula without derivation. Derive actual ram travel from configuration. Mechanical advantage via consistent force/torque or virtual work; ideal divergence at toggle not infinite real machine capacity.
- Fixtures: M01/M02 known 0/1/2-DOF topologies plus multiple joints; M03 strict and change-point, impossible polygon, tied minima, both branches, input restricted and feasible boundary; M05 source d=300 mm,r=120 mm quick-return ratio ≈1.709953 (source gives 1.72; independently check its angle/arithmetic rounding); K01 source four-bar example independently solve both relevant branch and direction; K05 compare analytic derivatives with centered finite differences away from singularity; slider-crank x(0)=0, x(π)=2r, velocity zero at dead centres, reversal and units; Coriolis sign reversal when either ω or relative velocity reverses.

### 7.2 G — Gear systems

- External involute spur gears: pitch radii r=mz/2, circular pitch πm, base radius rb=r cosφ, base pitch pb=πm cosφ. Involute generated from base circle; true geometry in view, not decorative triangles. Use compatible module and pressure angle, integer teeth, feasible radii, declared center distance and addendum. For standard external pair at reference center distance a=r₁+r₂, signed ratio ω₂/ω₁=−z₁/z₂; internal pair has positive sign. Modified center distance/profile shift requires separate validated model.
- External path of approach/recess from intersection of common tangent with addendum circles, total L=√(ra1²−rb1²)+√(ra2²−rb2²)−a sinφ; distinguish path and pitch arc; transverse contact ratio ε=L/pb. Verify approach and recess individually nonnegative and within usable involute segments, interference boundaries and ε≥1 continuous ideal contact. Separate tooth undercut from mesh interference. Relative sliding zero at pitch point; direction changes through it. Invalid geometry has no nominal contact animation claiming feasibility. Advanced tooth root fillet/manufacturing strength out of scope unless independently modelled.
- Simple/compound/reverted gear trains represented as shafts (shared ω) and mesh edges (signed constraints); identify driver/driven, reject inconsistent loops, integer design and center distance checks. Epicyclic simple planetary: (ωs−ωc)zs+(ωr−ωc)zr=0 for internal ring, with zr=zs+2zp for equal module and standard geometry; planet-spacing constraints if depicting several equally spaced planets. Determine degree of freedom, reject insufficient independent inputs. Compound variants use explicit graph and carrier-relative equations; show tabular method and result, not memorize one ratio.
- Fixtures: equal external gears counterrotate, ratio 20:40 gives −1/2; external 20/40 teeth, m=5 mm, φ=20°, standard addendum has independently derived contact length/ratio; external/internal sign, zero sliding at pitch point, interference boundary and invalid low teeth; reverted equal center distances with integer ratios; planetary fixed ring zs=20,zr=60 gives ωc=ωs/4; all members locked together is valid relative-zero solution; underdetermined input rejected. Numerical solver and drawn tooth phase must agree.

### 7.3 C — Cam and follower systems

- Motion schedule: ordered rise/dwell/return intervals with positive non-dwell angular duration, total exactly 2π within tolerance, continuity and lift endpoints. Use normalized progress u=(θ−θstart)/β. SHM rise s=h(1−cosπu)/2; cycloidal s=h[u−sin(2πu)/(2π)]; uniform velocity and piecewise constant acceleration profiles explicitly expose boundary discontinuities. Return defined with same physical derivatives and opposite displacement direction; dwell constant. For constant ω, v=ω ds/dθ, a=ω² d²s/dθ², jerk=ω³ d³s/dθ³; α terms if variable ω supported later. Do not display finite acceleration/jerk at a mathematical jump as a true value.
- Inverse-motion construction: trace point locus in cam-fixed coordinates by rotation of follower reference geometry; knife edge locus is profile, roller profile inward normal offset from pitch curve with radius, flat face profile is envelope of follower line. Distinct on-axis, offset and oscillating geometries. Compute pressure angle from actual follower motion and contact normal; signed orientation and units. Roller undercut check via signed curvature and envelope validity; identify cusps, interference or self-intersections; no successful design when invalid. Ideal contact maintained by assumed external force, not solved spring dynamics unless modelled.
- Fixtures: endpoint lift and dwell continuity for each law, SHM peak v=hπω/(2β), peak a=hπ²ω²/(2β²), cycloidal acceleration zero at endpoints, known circular zero-lift profile, roller radius limit, impossible total schedule, offset direction and angular follower case; convergence of sampled profile and independent normal/curvature geometry. Provide source-note profile construction exercises with actual learner-generated construction steps.

### 7.4 F — Friction and drives

- Incline: signed free-body force balance, N≥0, static |Ff|≤μsN, impending and kinetic friction direction opposite relative motion. Do not assume equality for a stationary arbitrary load. Applied-force angle can change normal force; detachment unsupported/explicit. Separate force equilibrium and prescribed-motion dynamics.
- Square-thread screw: lead L=starts×pitch, λ=atan(L/(πdm)), friction angle ρ=atanμ, raise T=Wdm/2 tan(λ+ρ), signed lowering resistance T=Wdm/2 tan(ρ−λ) with defined direction. Thread-only self-locking ρ>λ, equality neutral; include collar contribution before asserting system self-locking. Raising efficiency useful axial work / input torque work; distinguish mean vs major diameter and multiple-start thread. Turnbuckle two threads handled explicitly. Never generalize square-thread result to trapezoidal without corrected friction relation.
- Collar/pivot/clutch: uniform pressure or uniform wear named assumptions; annular effective radius pressure 2(Ro³−Ri³)/(3(Ro²−Ri²)), wear (Ro+Ri)/2 where admissible; solid disk limit treated separately. Torque=μWR_eff times actual number of active friction interfaces for plate clutch; cone clutch uses defined semi-angle and axial/normal conversion. Slip-energy exercises require explicit inertias and torque assumptions, not transient animation falsely claimed as a thermal prediction.
- Belt: open wrap small pulley π−2asin((R−r)/C), larger π+2asin((R−r)/C); crossed both π+2asin((R+r)/C). Validate positive radii and non-overlap/tangent geometry; exact tangent lengths/arc sums separate from textbook approximation. Speed ratio with explicitly defined driver and driven slip convention; no conflation with creep. Flat capstan limiting relation Ttight_eff/Tslack_eff=exp(μθwrap) and V-groove wedge factor based on defined half-angle; effective tensions exclude centrifugal term Tc=mv² when total-tension convention applies. Power=(Ttight−Tslack)v. Initial tension relationship depends on model convention; maximum-power condition Tc=Tmax/3 only for classical fixed allowable total tension and capstan assumptions. Do not report tension ratio as actual under arbitrary sub-limit load.
- Fixtures: incline μ=0 and impending boundary; screw λ=ρ and overhauling sign; zero collar coefficient, pressure vs wear limiting radius, active face count; equal open pulley wrap π, crossed geometry invalid, μ=0 zero frictional traction at limit, power units, no negative effective tension, centrifugal maximum-power analytic optimum under stated assumptions. Brakes, dynamometers, chains each get separate domain specifications if approved.

### 7.5 D — Dynamics, turning moment and balancing

- D01 constant prescribed crank speed: derive piston x,v,a from exact or explicitly approximate kinematics. For gas force FL=pcover Acover−pcrank Acrank, Acover=πD²/4, Acrank=π(D²−d²)/4 where rod on crank side; 0≤d<D. Define pressure basis and differential consistency. Along positive piston axis use Fp=FL+W_axis−m a−Ffriction_signed as applicable. Rod treated massless/two-force member with lumped reciprocating mass; φ from geometry, resolve rod force, transverse reaction, tangential and radial crank components. T=FT r (with documented sign), inertia force in diagram opposes acceleration, not necessarily velocity. Use distinct labels for wall reaction and piston force; radial crank load is not total main-bearing reaction without further model. Validate via vector balance and virtual work T=Fp dx/dθ when assumptions permit. Reversal speed solved with existence/sign constraints, not arbitrary positive root. Illustrative flywheel α=(T−Tresist)/I does not change prescribed-speed piston kinematics; separate coupled dynamics if later implemented.
- D02 torque cycle: C=2π for a revolution, 4π for four-stroke, or declared multi-revolution cycle. W=∫₀ᶜ T(θ)dθ, Tmean=W/C, P=Tmean ω for constant speed/declared nominal speed; actual time-average power uses W/period when speed varies. E(θ)=∫₀ᶿ(T−Tresist)dθ; for periodic steady energy balance require E(C)=E(0), not an arbitrary selected mean. If power-derived resistance mismatches cycle average, display nonperiodic surplus/deficit and restrict steady speed claims. ΔE=max E−min E; angular extrema at torque crossings or segment endpoints. Coefficient of energy fluctuation uses explicitly defined reference work (per cycle or per stroke as applicable), undefined at zero denominator. Source graph scales convert mm² to N·m × radians, not degrees directly.
- D03 flywheel I=mk², kinetic energy ½Iω²; Cs=(ωmax−ωmin)/ωref with explicit reference. Textbook ΔE=Iωmid² Cs with ωmid=(ωmax+ωmin)/2 follows exactly from difference of squared extrema; full speed curve reconstructed from energy by ω=√(2K/I) for valid K>0. To target prescribed arithmetic extrema mean, solve additive energy constant with physical constraints and report if no positive full-cycle solution; if mean defined as time average, solve that different constraint using ∫dθ/ω. Linearized speed approximation labelled and restricted to a reviewed small-fluctuation domain; do not depict sustained negative rpm. At K=0 stop at event, identify invalid full-revolution assumption. Increasing flywheel inertia reduces fluctuations for fixed cycle work and reference conditions, does not regulate long-term mean speed. Include energy/work/torque units and signs. Sizing from target Cs, mass or radius uses documented reference; compare exact result.
- D04/D05: phase-shifted torque curves sum over common cycle, explicit crank geometry versus firing phase. A 360° idealized single-acting triangular pulse is not a 720° four-stroke engine. Four-stroke suction/compression/expansion/exhaust signed work segments, triangle shapes are illustrative; support source problem defined signed areas and no real pressure claim. D06 arbitrary piecewise intermittent load and motor recharge across actual operation period; use positive power/energy budget and reject impossible periodic duty cycle.
- D07/D08 rotating unbalance: U=Σm_j r_j exp(iφ_j), force amplitude ω²|U|; C=Σm_j r_j z_j exp(iφ_j), couple amplitude ω²|C|. Correction vector(s) enforce U=0 and C=0 for two distinct planes, reject coincident planes and impossible constraints; show residuals and phase reference. D09 primary acceleration harmonic rω²cosθ, secondary rω²(r/l)cos2θ under approximation; phase for secondary doubled, forces and moments by signed axis/plane. Partial balance may trade one directional force for another, state assumptions. Do not equate unbalance force directly to housing vibration displacement.
- Fixtures: source gas engine 210 rpm, D=220 mm, stroke 440 mm, l=924 mm, d=40 mm, mr=20 kg, p1=500 kPa,p2=60 kPa,θ=30°, P=22 kW,mf=8 kg,k=0.6 m; independently derive textbook and exact results and validate both, preserve original rounded reference. Dead-centre torque zero; zero-mass gas-only case; vertical gravity sign; invalid rod geometry; load reversal domain; constant torque ΔE=0; T=T0+A sinθ implies ΔE=2|A| and W=2πT0; T0=0 CE undefined; 720° cycle work; torque resistance mismatch and stall; energy residual under grid refinement. One-plane equal opposed masses balance, two-plane correction residual near zero, distinct-plane failure, primary/secondary phase cancellation cases. CSV, charts, KPI and answers match at selected angles and after energy-mode change.

### 7.6 V — Vibrations

- SDOF m x¨+c x˙+kx=F(t); m>0,k>0,c≥0, displacement about equilibrium; ωn=√(k/m), fn=ωn/(2π), cc=2√(km), ζ=c/cc. Free undamped and damped analytic solutions with x0,v0, distinguish under/critical/over regimes and stable critical limit; ωd=ωn√(1−ζ²) only underdamped. Log decrement δ=(1/q)ln(|x_i|/|x_{i+q}|) for same-side peaks q cycles apart; undefined if no oscillatory peaks.
- Forced vibration F0 cos(ωt): steady amplitude X=F0/√((k−mω²)²+(cω)²), phase from atan2(cω,k−mω²); singular undamped resonance has no bounded steady-state solution; transient response depends on initial conditions and time. Show physical time, displacement/velocity/energy and phase plane if educational. Frequency sweep normalized ratio; resonance peak displacement frequency differs from ωn for damping. Force and base-excitation transmissibility separately specified. Torsional equivalent uses I and torsional stiffness/damping, with compatible units. Two-DOF: symmetric positive mass/stiffness matrices, modal basis and initial conditions; repeated modes require care. Do not claim real-machine measured response.
- Fixtures: undamped energy invariant, x0/v0 exact, analytical natural frequency, positive damping monotonically reduces unforced total energy, regime transition continuity, log decrement known ζ, static forced response F0/k, damping-free resonance event/no steady result, frequency refinement and zero forcing. Time integration cross-checked against analytic solution where possible.

## 8. Technology and application architecture

**ARC-001 — Local-first static web app.** The browser performs deterministic computations and renders results. A static hosting/CDN service serves versioned assets, not simulation requests. No Render service, PostgreSQL, Supabase, Firebase, Docker runtime or backend API needed for public learning. This avoids operating cost proportional to computation, cold starts, authentication and database privacy concerns. Not a promise that free plans remain unchanged; retain portable static build. Browser-only is suitable for the specified bounded 2D models, subject to measured performance. Heavy future computations require a separate design review.

| Layer | Proposed implementation | Rationale and constraint |
|---|---|---|
| Language | TypeScript, strict mode; modern ECMAScript | Typed model contracts and safer refactoring; number = IEEE 754 double |
| UI | React + Vite | Component reuse, static output, code splitting; no SSR service |
| Routing | React Router, hash routing | Reliable deep links on static subpaths with no server rewrites |
| Styles | CSS Modules + CSS custom properties; accessible native controls, minimal primitives | Stable design tokens and no oversized component dependency |
| State | React reducer/context for session and UI; pure model result selectors | Single state owner; no global duplicate input/result state; external store only on measured need |
| Validation | Zod or reviewed equivalent, one schema per version | Runtime input/import validation plus inferred types; approve exact dependency at freeze |
| Numerical kernel | Pure TS; small reviewed vector/matrix utilities; analytic solvers and deterministic integration | No generic game physics engine for scientific truth; independent Python oracles dev-only |
| Visuals | SVG for mechanisms, vectors, construction and smaller plots; Canvas 2D for dense traces when profiled | Accurate geometry, responsive and accessible; DOM text/table alternative |
| Plotting | Shared typed SVG plot component; optional reviewed plotting library only if it meets accessibility and bundle budgets | Consistent cursor, scales, scientific data ownership |
| Equations | KaTeX, locally bundled fonts and accessible math | Fast formula rendering; accessible text/MathML; no CDN reliance |
| Parallel work | Native Web Workers with typed messages, transferable numeric arrays when justified | UI responsiveness; no worker for trivial computations |
| Local persistence | IndexedDB with thin wrapper; localStorage for small display prefs | No server; versioned migration, import/export, quota fallback |
| PWA | Service worker + precache manifest (Vite plugin candidate), web app manifest | Offline after explicit module download or successful cache; atomic release upgrade |
| Export | Native Blob/CSV/JSON, print stylesheet; reviewed lazy-loaded XLSX writer | Reproducible data; workbook qualification required; no custom ZIP implementation by default |
| Test | Vitest, Testing Library, fast-check, Playwright (Chromium/Firefox/WebKit), axe-core | Unit, property, accessibility and actual browser evidence |
| Dev oracle | Python with pinned NumPy/SciPy where useful | Independent equations and fixtures, not shipped to browser |
| Tooling | Node supported LTS, npm lockfile, ESLint, formatter, GitHub Actions | Exact runtime/dependency versions and action commit SHAs pinned at Wave 0; no unspecified latest installs |
| Deployment | Cloudflare Pages static primary; GitHub Pages portable alternative | Free tier, no Functions or paid features; release from qualified artifact only |

No dependency is adopted merely because it is fashionable. Wave 0 verifies supported versions, licenses, CVEs and browser compatibility and locks exact versions in a toolchain manifest. This SSOT selects families and architecture, not unverified package version numbers. React/Vite are intentionally not combined with Next.js, backend microservices or a second numerical runtime.

### 8.1 Logical architecture and boundaries

```text
Public browser
  App shell / router / catalogue / lesson content
       |                       |
  Experiment session          Learning tasks & local notebook
       |                       |
  validated input snapshot ----+----> deterministic assessment
       |
  model registry --> pure scientific solver --> immutable result
       |                    |                     |
  optional worker       fixtures              selectors
                                                 |
                            +--------+-----------+---------+
                            |        |           |         |
                          SVG     plots       tables     export
                                                 |
                                            saved run

Static CDN serves HTML, hashed JS/CSS, content and assets only.
GitHub repository --> CI + independent oracle + browser gates --> qualified dist --> CDN.
```

Dependency direction: `domain` imports no React, DOM, persistence, routes or UI. `content` references typed registry IDs, never implements formulas in prose as executable JS. `application` orchestrates commands, validation, worker and state; `presentation` renders typed view models. `infrastructure` provides storage/export and static hosting adapters. Renderer cannot mutate physics. Tests assert import boundaries. Shared geometry primitives are reused but per-model equations remain owned by the family.

### 8.2 Repository layout (proposed)

```text
tomm-virtual-lab/
  README.md LICENSE CONTENT_LICENSE.md THIRD_PARTY_NOTICES.md
  docs/ssot/SSOT-00.md ... approved subordinate specifications
  docs/adr/                 architecture decision records
  docs/traceability/        requirements, module and file manifest
  docs/evidence/            manifests and summarized qualification reports
  src/
    app/                    router, shell, catalogue, error boundary
    application/            session reducer, commands, queries, worker client
    domain/
      core/                 units, status, vectors, tolerances, registry contracts
      mechanisms/ kinematics/ gears/ cams/ friction/ dynamics/ vibration/
    content/                validated topic manifests, lessons, questions, citations
    experiments/            module adapters: inputs, view metadata, tasks
    ui/                     tokens, accessible controls, diagram, plot, construction
    infrastructure/         IndexedDB, cache, import/export, worker entry
  public/                   only cleared static assets and host configuration
  tests/unit/ tests/property/ tests/integration/ tests/e2e/ tests/accessibility/
  fixtures/                 independently approved numerical fixture data
  oracle/                   independent reference code and dependency lock
  scripts/                  content validation, budgets, evidence, release
  .github/workflows/        CI and gated deployment
  package.json package-lock.json tsconfig.json vite.config.ts
```

Keep copyrighted teaching source and unpublished answer bank in permission-controlled storage, not the public repo. Store hashes, source locators and rights records; include only cleared original/re-authored assets in public releases. No huge raw Word document in the site bundle.

## 9. Data and state contracts

**DATA-001 — Registry.** Each module record: stable `id`, `slug`, `title`, `unitId`, `prerequisites[]`, `outcomeIds[]`, `releaseStatus`, `modelRefs[]`, `contentVersion`, `sections`, `presets[]`, `activityIds[]`, `assetRefs[]`, `sourceRefs[]`, `estimatedMinutes`, `difficulty`. Validation rejects duplicate IDs, cyclic prerequisites, missing targets, unknown models, undeclared assets and released modules with incomplete sections. Registry drives navigation and build manifest, not hardcoded menus.

**DATA-002 — Model interface (illustrative TS contract, formalize in SSOT-02).**

```ts
type RunStatus = 'valid' | 'event-limited' | 'invalid-input' |
  'infeasible' | 'singular' | 'underdetermined' | 'unsupported' | 'nonconverged';
type Quantity = { valueSI: number; dimension: string };
type Diagnostic = { code: string; fieldIds: string[]; severity: 'info'|'warning'|'error' };
type InputSnapshot<P> = Readonly<{
  moduleId: string; modelId: string; modelVersion: string;
  schemaVersion: number; parametersSI: P; conventionId: string;
  solverConfig: Readonly<Record<string, unknown>>;
}>;
type ModelResult<O> =
  | { status: 'valid'|'event-limited'; outputs: O; diagnostics: Diagnostic[] }
  | { status: Exclude<RunStatus,'valid'|'event-limited'>;
      diagnostics: Diagnostic[]; partial?: Partial<O> };
interface Model<P, O, S> {
  validate(raw: unknown): { ok: true; value: P } | { ok: false; issues: Diagnostic[] };
  solve(input: InputSnapshot<P>): ModelResult<O>;
  sample(result: ModelResult<O>, coordinateSI: number): ModelResult<S>;
}
```

The actual typed contracts shall use discriminated model-specific input/outputs and explicit optional/undefined statuses. If `sample` needs source data, the result or run record owns validated input. No NaN or Infinity serialized; use null plus status for missing numeric value. `partial` cannot be exported as fully valid; validity per quantity and sample required. Canonical serialization normalizes field order, −0 policy, SI units and version; use SHA-256 for reproducibility when supported; no claim of tamper resistance or authenticity from unkeyed hash.

**DATA-003 — Single run ownership.** `draftInputs` → validation → `committedSnapshot` → model computation → `runId/result` → view selectors. Session state owns active preset, model, current cursor, playback, selected overlays, comparison runs and activity state. Parameters/preset edits create new run; cursor changes do not alter input identity. Workers receive monotonically increasing request ID + input identity; responses accepted only for current request; aborted or stale ignored. Save and export explicitly capture run ID, model version and relevant activity. No unrelated display setting changes scientific hash.

**DATA-004 — Content/problem schema.** `problemId`, `sourceRef`, rights status, learning outcomes, prompt blocks, known and unknown quantities, given/assumed flags, model/preset ref, solver version, unit/sign rules, solution steps (each with explanation and equation references), independent fixture ID, answer acceptance policy, hint sequence, misconceptions, difficulty and review status. Preserve source-original and approved-corrected values separately in editorial metadata; only approved content visible. No arbitrary executable formula strings or unsafe HTML evaluation. Seeded variants reference a named generator and constraints; deterministic fixture tests include rejection paths.

**DATA-005 — Persistence schema.** IndexedDB stores `preferences`, `progress`, `savedRuns`, `observations`, `downloadedModules` metadata with record schema version. Progress records objective/task ID, status, timestamp, attempts and content version, not just tab visited. Local data belongs to this browser origin and may be evicted. Use migration tests, transactional writes, size limits (initial target 10 MB local notebook with user-visible management), explicit clearing and backup/import. No cross-device sync promise; optional future account system separate. Imported JSON has schema/version, bounded length/count, supported model ID, validation and explicit migration; never eval strings or load remote URLs. Recompute imported scientific outputs or mark legacy/unverifiable; do not trust imported scores.

## 10. Evidence, sharing, offline and exports

**EV-001 — Reproducible run.** Export metadata: module, model version, app release/commit, input schema, input values and units, assumptions, sign convention, solver method/resolution, independent axis, output units, validity, UTC creation timestamp and optional student-entered notes. No hidden user identifiers. CSV uses explicit columns and units, metadata companion JSON if necessary; XLSX workbook includes Inputs, Results, Model/Assumptions and Observations sheets when applicable. Preserve full numeric precision (or disclosed export precision); numerical cells numeric, no locale ambiguity. Text values protected against spreadsheet formula injection. CSV quoting, decimal, Unicode and line-ending behavior tested. Include endpoint according to sampling policy. Data from hidden controls still exported. Invalid output has blank value + reason; no “verified” badge without benchmark.

**EV-002 — Printable record.** Print-friendly HTML: experiment title, objective, inputs, method, observations, relevant diagrams/plots, derived values, conclusion prompt and assumptions. User may save to PDF through browser. No server PDF engine. Optional raw SVG/PNG figure exports preserve axis/units and model context; useful for lab notebooks, not branded fake instrument output. Student observations distinguished from calculated data. No automated grade certificates.

**EV-003 — Compare and share.** A/B comparison displays changed inputs, compatible units, common sampling or explicit alignment and difference metrics; independent model modes clearly named. Share link contains compact versioned validated public case parameters and section route only; never includes names, notes or scores. Reject oversized/invalid links, unknown versions with migration or friendly explanation. Short links without backend not required. Saved file is the reliable cross-device transfer path.

**EV-004 — Offline design.** First online visit can load selected lessons; explicit “Make available offline” for chosen modules and dependencies. Service worker precaches app shell, content version and needed assets, never caches arbitrary uploaded data or third-party requests. Cache version keyed by release; avoid mixed chunks across release. Show update available and apply only when learner accepts or no active work; retain previous compatible asset set while active session runs, clean old caches safely. Offline indicator means browser network/cache state, not guaranteed future storage. Test first-visit offline failure, repeat offline, cache eviction, update, import/export offline. Static app still works without install/service-worker support when online.

## 11. Deployment, cost, security and privacy

### 11.1 Hosting decision

| Option | Decision | Reason |
|---|---|---|
| Cloudflare Pages Free | Proposed primary | Static asset requests free without Functions under documented policy; preview URLs, HTTPS, CDN and configurable headers |
| GitHub Pages | Approved architectural fallback, subject to scope/terms review | Public repository static hosting, simple release workflow; soft bandwidth limit |
| Vercel Hobby | Not default | Personal/noncommercial restrictions require eligibility check for institutional deployment |
| Render / PostgreSQL | Not needed for R1/R2 | No server logic or centrally stored data required |

As checked 2 Dec 2026 against official documentation [W1–W5]: Cloudflare Pages Free documents 500 builds/month, one concurrent build, 20,000 files and 25 MiB per asset; static asset requests that do not invoke Functions are free/unlimited under the published policy. GitHub Pages documents 1 GB published site limit and soft 100 GB/month bandwidth. Free hosting is conditional on provider terms, quotas, account eligibility and continued availability. Do not promise unlimited forever or institutional SLA. Recheck before public launch. No custom domain required; use provider subdomain; custom registration is optional and not guaranteed free.

**OPS-001 — Pipeline.** Create a new GitHub repository (proposed `tomm-virtual-lab`), do not overwrite other projects. Use private controlled staging for rights-sensitive materials; public source only after permission. Branch protection, reviewed PR, tagged release. CI runs exact pinned commands, publishes immutable `dist` archive and SHA-256 from candidate commit; preview deployed from that artifact, browser smoke on actual HTTPS URL; production approval promotes identical tested bytes (no independent untested rebuild). Cloudflare direct-upload deployment from CI via restricted project token is preferred; alternatively verified Git build only if artifact equality reproducible. Static base path tested for fallback. GitHub Actions deploy-pages workflow for GitHub fallback. No credentials in repo, UI or export. Rollback to previous qualified artifact and document model/cache compatibility. No release on failed or skipped required checks.

**OPS-002 — Costs.** Target zero recurring cash cost using public eligible repository and free static plan. No paid database/API, no paid analytics, no paid CDN assets or fonts. Development machines and institutional review time not zero-cost. GitHub Actions minutes/storage for private repos and artifacts subject to plan; keep compact evidence retention, avoid continuous unnecessary builds. Monitor build quota, transfer limits and site size; if terms change switch static host rather than introducing paid dependency without approval. No automatic upgrade to paid plan. No uptime guarantee, disaster recovery from tagged source/verified artifacts.

**SEC-001 — Threat model.** Public code and client-side answer banks are inspectable. Main risks: XSS in content/import, dependency supply chain, malicious links/files, privacy leakage, stale assets, resource exhaustion and unauthorized deployment. Render typed content safely, sanitize any approved HTML/MathML path, avoid `eval`, inline script injection and untrusted remote resources, validate URLs and downloads, cap imported bytes, sample counts and solver work. Content-security policy restrict scripts to self, no unsafe eval, object-src none, base-uri self, frame-ancestors policy and connect-src self for primary host, style exceptions only if measured required by math renderer; verify actual headers and no violations. Set referrer policy, nosniff, permissions policy (no camera/microphone/geolocation), HTTPS and secure redirects. GitHub Pages header constraints evaluated; use feasible meta CSP subset but do not claim full header equivalence. Revisit deployment if mandatory security header cannot be delivered.

**SEC-002 — Data minimization.** No signup, tracking pixels, external analytics, user-profile uploads or persistent cross-site IDs in initial release. Privacy page explains local persistence, export/delete, host-level request logs under provider policy, and no central progress. User may clear notebook and cache separately. Optional future anonymous usage analytics requires faculty/privacy approval, clear purpose, retention and opt-out; no default telemetry. Faculty issue reports go to public issue tracker only with warning not to attach identifiable student work. No personal student data in fixture, screenshot or evidence commits.

**SEC-003 — Licensing and dependencies.** Proposed permissive code license MIT and original teaching content CC BY 4.0, pending actual owner and institutional permission. Imported textbook images/solutions are not automatically relicensed. Re-author problems and diagrams as needed, cite appropriate references, keep permission records and third-party notice. Pin lockfile, review dependency and license changes, scan vulnerabilities and secrets in CI; critical/high actionable issues block release unless documented approved mitigation. Use locally bundled resources; no runtime third-party CDNs or hidden network dependencies.

## 12. Verification, performance and release evidence

**QA-001 — Test hierarchy.** Each model has (a) independent analytic/hand-derived golden fixtures and numerical reference script where needed; (b) boundary and invalid tests; (c) property/metamorphic tests; (d) integration tests for shared output ownership; (e) content and assessment tests; (f) actual browser tests. Coverage percentages are a secondary signal, not a qualification substitute. Proposed ≥90% branch coverage for scientific kernels, ≥80% for application logic, with every known critical branch explicitly tested. Independently reviewed exceptions documented. Do not use snapshot screenshots alone to verify physics.

| Gate | Minimum required evidence |
|---|---|
| Q0 Specification | Approved module scope, model and UI contracts; source and rights mapping; acceptance criteria |
| Q1 Reproducible build | Exact commit, clean install, lockfile, runtime/browser versions, lint/typecheck/build, no unexplained warnings, dist checksum |
| Q2 Scientific | Reference fixture inputs/outputs, residuals, tolerance and independent oracle provenance; invalid/singular/approximation paths; convergence |
| Q3 Pedagogical | Faculty review of outcomes, assumptions, narrative, solution steps, assessment keys and misconceptions; pilot observations |
| Q4 Integration | All view selectors, cursor, parameter changes, compare, assessment, data export/import and persistence agree; no stale/duplicate results |
| Q5 GUI/browser | Chromium, Firefox, WebKit real execution; keyboard/touch; screenshots of actual candidate; responsive and print evidence; zero unexpected JS errors |
| Q6 Accessibility | Automated axe checks (no unresolved serious/critical; review all), contrast, manual keyboard, NVDA/VoiceOver or equivalent manual review, reduced motion and nonvisual task equivalents |
| Q7 Performance/offline | Measured bundle, startup, interactions, worker cancellation, long-session memory, offline cache/update, no unexpected runtime requests |
| Q8 Security/licensing | Dependency and secret scans, content import threat tests, permissions, license/asset review, host header and privacy checks |
| Q9 Release | Identical qualified artifact served at preview/production, real URL smoke, rollback verification, review sign-off and known-limitations record |

A skipped/unavailable test is not a pass. Record PASS/FAIL/BLOCKED/NOT APPLICABLE with justification; unresolved blocking status prevents the relevant release. Module can remain hidden/unreleased without blocking unrelated qualified modules if common dependencies are unaffected. All new waves run cumulative regression, not only new-module tests.

**QA-002 — Required browser scenarios.** Home and catalogue; invalid/unknown route; deep-link and back/forward; new user guided flow; pause/play/step/scrub; slider/number synchronization; valid/invalid input; singularity warning; model switch and branch selection; chart/table/diagram exact agreement; solve/hint/retry; build task; comparison; notebook save/reload/delete; import valid/invalid/legacy; export CSV/XLSX/print and reparse; keyboard-only construction; mobile drawer; reduced motion; storage denial; offline start/update; worker timeout/cancel; hidden/inactive tab; error recovery; no user PII in output. Each module adds domain-specific interaction tests. Screenshot matrix includes ready, active control, boundary/invalid, result, worked solution and mobile; screenshots from actual candidate and route/device metadata, not mockups. Physical device smoke recommended Android Chrome and iOS Safari, browser emulation is not a replacement for actual device evidence.

**QA-003 — Performance budgets (proposed acceptance targets).** Measure on production build, reference low/mid-range Android phone plus desktop Chrome with agreed network/CPU throttling and cold/warm cache, document conditions. Initial JS/CSS ≤250 KiB gzip combined excluding lazily loaded fonts and module assets; first complete core lesson network transfer ≤750 KiB compressed; each common lesson load ≤1.5 MiB, with explicit approval for larger offline pack. All standard interactive tasks work at 30 fps minimum during supported animation on reference device, target 60 fps desktop. UI feedback ≤100 ms for committed simple controls; routine static sweep ≤250 ms target, ≤1 s with progress indication for heavier accepted cases, cancellation always responsive. LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 as lab targets with field metrics distinguished from synthetic measurements. No long task >50 ms in ordinary playback where avoidable; do not claim 60 fps simply from `requestAnimationFrame`. Run 15-minute animation/navigation stress scenario; no leaked workers/listeners or unbounded memory; after stop/dispose check retained state against defined baseline. Record profiling and exceptions. Avoid autoplay, repeated sweep each frame, unnecessary DOM writes and oversized image assets; memoize static geometry and precompute parameter-only curves. Do not degrade numerical accuracy silently to hit speed budgets.

**QA-004 — Evidence manifest.** Store `releaseId`, candidate commit SHA, clean tree proof, toolchain lock hash, source/spec hashes, fixture manifest hash, test command/exit status, output log paths, test counts, actual screenshot paths and dimensions, artifact SHA-256, preview URL and verified production URL, time/device/browser details, reviewer and blockers. Keep raw evidence in CI artifacts/releases and compact immutable manifest in repository. Mark actual execution vs planned vs reviewed. Do not invent browser screenshots, test counts, learning gains or deploy URLs.

## 13. Content authoring and academic governance

**GOV-001 — Intake pipeline.** Inventory all source paragraphs, tables, equations, figures and embedded images into a private index with stable source IDs and location. Extract editable text; manually inspect image-only equations/solutions, original diagrams and graphical measurements. For each candidate problem: identify givens/unknowns, missing assumptions, source answer and method; independently rederive; flag inconsistency; decide retain/correct/replace with review; generate solver fixture and learner-facing steps; verify export and task; approve publication rights. Never overwrite original source files. Duplicate problem numbers are disambiguated by family and source locator, e.g. `SRC01-D01-P1515`. Record original document hash and review date. All derived notes are re-authored for web usability; do not dump 74 pages into HTML.

**GOV-002 — Responsibilities.** Faculty/product owner approves syllabus, release scope, instructional sequence, terminology and academic correctness; scientific owner derives/approves equations and benchmarks; UI owner defines interaction and accessibility; implementation owner maintains architecture and tests; independent reviewer challenges assumptions and checks evidence; release maintainer owns deployment and rollback. One person may hold multiple roles but independent numerical verification must not be merely a repeat of implementation. Automated code generation cannot self-certify its own output; reviewers may be humans supported by tools. Institutional/public endorsement and name/logo require approval.

**GOV-003 — Traceability.** One machine-readable requirement registry maps each requirement ID to owner document, owner role, module IDs, source references, implementation files, test IDs, review and status. Maintain module matrix with actual release state and blockers. Each PR references changed IDs and evidence; changes to a frozen SSOT trigger formal revision and affected tests. No duplicated equations with conflicting ownership between specifications; master points to scientific owner docs for normative details. Prior versions retained in Git history.

**GOV-004 — Pilot protocol.** Recruit consenting volunteer students with varied prior achievement (proposed 8–12 for formative usability; larger study if evaluating learning). No mandatory identifiable data in public site. Observe first-run navigation, completion, error recovery, graphical construction, explanation, accessibility and transfer. Collect paired pre/post questions matched to outcomes and qualitative feedback separately with permission; avoid claims of causal learning gains from uncontrolled small samples. Faculty classroom walkthrough with projector. Iterate highest-impact problems before broader launch. Publication/research data collection requires institutional ethics review where applicable.

## 14. Implementation roadmap — cumulative vertical slices

Do not build all topic pages before the first working scientific experience. Each wave ends with actual runnable code, reviewed content and relevant evidence; later waves inherit the exact committed approved baseline. Estimates are indicative work allocation, not promises or deployment dates.

| Wave | Deliverable / scope | Exit condition and dependency |
|---|---|---|
| W0 — Specification and source intake | Approve scope, source/rights register, exact pinned toolchain, draft subordinate contracts for R1, Git repo and independent fixtures | P0 decisions resolved; no scientific production code before corresponding model approval |
| W1 — Platform foundation | App shell, routes/catalogue, theme, responsive layout, registry, input/result contracts, error states, test harness, initial local persistence | Real browser runs on local and preview; baseline CI and architecture tests |
| W2 — First vertical slice M03 | Exact four-bar model, two assembly branches, feasibility, trace, guided/solve/assessment, compare, export, keyboard and mobile | Full Q0–Q8 for M03; student pilot; common framework adjusted through approved changes |
| W3 — Mechanism/kinematics foundations | M01/M02/M04/M05, K01/K02/K05/K06; construction engine, numerical units, velocity/acceleration diagrams | Independent vector/geometry fixtures and construction scoring evidence |
| W4 — Engine vertical slice | D01–D03; exact/approx slider-crank, gas/inertia/torque, harmonic and piecewise TMD, flywheel, consistent export | Physics/energy/stall benchmarks, synchronized plots, source case traceability |
| W5 — R1 integration/public pilot | 12 planned R1 modules; offline/download/notebook/export, privacy/licensing, qualified staging and release | All released module gates; exact artifact public static URL; pilot acceptance |
| W6 — Gears | G01–G06, ratio/involute/mesh/planetary design | Geometry and integer train constraints, actual browser phase sync |
| W7 — Cams | C01–C04; displacement curves, inverse construction and roller/flat/offset geometry | SVAJ discontinuities and profile fixtures, geometry and assessment review |
| W8 — Friction/drives | F01–F06; FBD, screw/collar/clutch, belt constraints | Sign, efficiency/tension and limiting-case validation |
| W9 — Advanced core kinematics/dynamics | M06, K03/K04/K07, D04–D09; phase/firing, intermittent work, balance | Residuals, source fixtures, cycle consistency, construction tests |
| W10 — Vibrations and R2 | V01–V03, cumulative course completion, accessibility, device and student pilot | Confirm approved syllabus mapping; all R2 gates; release qualified modules |
| W11 — R3 enrichment | Approved M07/M08/G07/C05/F07/F08/D10–D12/V04/V05 in separate coherent waves | Explicit faculty scope approval, model-owner specs and independent tests |

R1 planned modules = M01–M05 (5), K01/K02/K05/K06 (4), D01–D03 (3): 12. R2 adds 29 modules; R3 adds 11. Prioritize W2 before building other mechanism pages: one completed, tested lesson establishes reusable patterns. Implementation must not be gated on filling all 52 lesson texts, but no lesson is released incomplete. Suggested effort split: 15% specifications/source validation, 25% reusable platform and first slices, 40% remaining module engineering and content, 20% integrated QA/piloting/release. Re-estimate after W2 measured effort; not calendar commitments.

### 14.1 Exact W0 work packages and first deliverables

| WP | Output | Acceptance |
|---|---|---|
| WP0-A | `source-register` and `curriculum-map` | All known headings and problem families indexed; image-only material flagged; formal syllabus requested; rights status per asset |
| WP0-B | Platform, pedagogical, UX and scientific convention specifications | Decisions consistent; approved stable requirement IDs and ownership |
| WP0-C | Four-bar detailed model and reference fixtures | Independently derive classification, branch, endpoints and residuals; review edge cases including ties/impossible polygons; explicit UI task definitions |
| WP0-D | Engine detailed model planning and source verification queue | Corrected annular area; exact/approx distinction; torque/energy mode and export ownership; source problem provenance |
| WP0-E | Toolchain and repository blueprint | Verify current supported versions and licenses, lock manifest, CI/deploy plan, file-build order and budget |
| WP0-F | Review and freeze decision | Approve only reviewed specs; record unresolved decisions; do not mark entire project frozen if module contracts pending |

### 14.2 W2 proposed first vertical-slice acceptance scenarios

1. Open M03 Introduction on desktop, mobile and keyboard; learn mechanism role and identify fixed/input/coupler/output from diagram.
2. Predict classification for feasible lengths 55,25,60,40 mm (connected order); select frame of 55 mm, then 40 mm; confirm strict Grashof and correct grounded-link-dependent class. Clarify that a selected adjacent input may be the rocker rather than the crank; require explicit driver selection.
3. Switch assembly branch, inspect closure and coupler path; parameter edit invalidates old result; test impossible lengths (e.g. 10,10,10,40 mm), equality, ties and singular pose. No drawn valid mechanism for impossible chain.
4. Scrub and step, observe transmission angle and restricted range; compare A/B two valid runs; preserve run context and sync all views. Play rate independent of 60/120 Hz screens.
5. Solve worked case with progressive steps; generate seeded feasible practice, handle unanswered, correct/incorrect and retry; build a double-crank with required geometry and input selection; assessment verifies latest valid snapshot.
6. Save run/observations, reload, share case link, import/export JSON/CSV and print; verify numerical data match fixture and visible result. Offline and local storage-denied fallback.
7. Verify WCAG target interactions, actual browser screenshots and performance, faculty/student review and preview deploy from exact candidate. The pilot is an actual site, not a screenshot demonstration.

### 14.3 File-generation dependency order

A future exact per-wave manifest shall assign each file ID, relative path, requirement owner, imports, generated/manual status, tests and acceptance. Foundation order: (1) toolchain and repository docs, (2) domain units/status/geometry/contracts, (3) independent fixtures and pure model + tests, (4) typed registry and content schemas, (5) application session and selectors, (6) common controls/diagram/plot/construction, (7) module adapter and route/content, (8) assessment/persistence/export, (9) integrated browser tests, (10) evidence and release. Do not prescribe hundreds of filenames now before component contracts are reviewed. No empty placeholder production modules that imply availability.

## 15. Subordinate SSOT structure and authority

SSOT-00 remains canonical platform-level decisions. The following are controlled child specifications, not competing sources of truth. Each child begins with scope, IDs, dependencies, exact owner, frozen version and acceptance criteria. Model owners may refine details only within approved master bounds; contradiction escalates via change request. Implementation wave references precise versions.

| ID | Document / ownership | Required contents before corresponding implementation |
|---|---|---|
| SSOT-01 | Curriculum, pedagogy and source traceability | Approved syllabus map, module/task/outcome registry, problem IDs, source provenance, learning flow, original vs corrected answers, rights |
| SSOT-02 | Common scientific and application data contracts | Units, frames, status, precision, run/worker/persistence/export schema, registry, state ownership |
| SSOT-03A | Mechanisms and kinematics numerical owner | M/K full equations, domains, geometry branches, graphical construction and independent benchmarks |
| SSOT-03B | Gears numerical owner | G mesh geometry, trains, cases, tolerances and fixtures |
| SSOT-03C | Cams numerical owner | C schedules, SVAJ, envelope, profiles, curvature and fixtures |
| SSOT-03D | Friction and drives numerical owner | F signed FBD and laws, drive models, domains and fixtures |
| SSOT-03E | Dynamics numerical owner | D forces, torque, work, flywheel, balancing, extended dynamics, fixtures |
| SSOT-03F | Vibrations numerical owner | V analytic/ODE models, excitation and fixtures |
| SSOT-04 | Platform architecture and toolchain | Pinned versions, ADRs, directory and boundary rules, CI, offline and hosting |
| SSOT-05 | GUI/UX design system | Tokens, responsive wireframes, screen/state contracts, interaction patterns and WCAG checklist |
| SSOT-06 | Lesson, exercise and assessment authoring | Module-specific content, input metadata, worked steps, tasks, rubrics and reviewed hints |
| SSOT-07 | Qualification and evidence | Tests, tolerances references (scientific values owned by 03x), browser matrices, pilot and release gates |
| SSOT-08 | Build and integration manifest | File IDs, dependency order, wave manifest, requirements-to-test mapping and delivery checklist |

Do not split the master itself just to inflate document count. Create only the child specifications needed for the current implementation phase; remaining children stay pending, not fabricated or frozen. Detailed source/problem extraction may be a separate versioned registry referenced by SSOT-01. Per-module contracts can be individual files under their owner family rather than large monoliths.

## 16. Definition of done and product acceptance

A module is complete only when its approved requirements are implemented; source and rights traceability exists; independent numerical benchmarks and boundary tests pass; all scientific results and exported values derive from one authoritative run; lesson includes a meaningful guided experiment, problem/transfer activity and formative assessment; accessibility and responsive behavior tested; no critical/high unresolved scientific, functional or accessibility defect; reviewed screenshots and logs from exact committed candidate available. A module is “released” only when that artifact is actually accessible and smoke-tested at public HTTPS URL. A production release may contain a qualified subset but must disclose coverage honestly. “Course complete” requires approved syllabus mapping and all core requirements; “best-in-class” is a design objective, not a certification earned by writing this plan.

Release checklist for maintainers: source/syllabus approved; all scoped specs frozen; dependency manifest locked; clean reproducible CI; independent scientific evidence; content and rights approved; actual browser matrix; accessibility/manual checks; performance and offline; no secrets or PII; exact qualified artifact deployed; rollback available; pilot issues dispositioned; known limitations displayed appropriately; reviewer sign-off. No manufactured verification claims.

## 17. Proposed decisions, open issues and references

| ID | Proposed decision / outstanding issue | Required resolution |
|---|---|---|
| DEC-01 | 6 high-level families, 52 module candidates, R1 12 modules | Approve actual institutional syllabus and identify required vs enrichment modules |
| DEC-02 | Static local-first, no login or central database | Approve public-only learning model; institutional grading is a separate later project if desired |
| DEC-03 | Cloudflare Pages Free primary; GitHub Pages fallback | Verify actual account eligibility and launch terms; select URL/ownership |
| DEC-04 | React/TS/Vite, SVG-first, exact/approx named models | Approve technical direction; pin actual dependencies at W0 |
| DEC-05 | One master plus controlled owner specs; first vertical slice M03 | Approve governance and implementation order |
| DEC-06 | MIT code and CC BY 4.0 original content proposed | Establish rights and institutional authorization; do not publish supplied source assets without clearance |
| DEC-07 | English-first, no forced institutional branding | Confirm product name and logo permission, syllabus/CO alignment, accessibility targets |
| DEC-08 | Local practice and notebook, not secured grades | Approve feature limits and privacy policy |
| DEC-09 | R1 model accuracy and UX budgets are provisional | Approve tolerances in each numerical owner spec and reference devices after pilot |
| DEC-10 | Missing content and scanned solutions need manual verification | Complete source inventory, independently verify problem bank; source errata currently preliminary |

### 17.1 External references checked for architectural/pedagogical decisions

- [W1] GitHub Pages, service overview: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- [W2] GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- [W3] Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- [W4] Cloudflare Pages pricing/static requests: https://developers.cloudflare.com/pages/functions/pricing/
- [W5] Vercel Hobby terms and limits: https://vercel.com/docs/plans/hobby
- [W6] Vite static deployment: https://vite.dev/guide/static-deploy
- [W7] W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- [W8] PhET interactive simulation design rationale: https://phet.colorado.edu/en/about — research-informed interactive exploration, productive guidance; used as a pedagogical design benchmark, not proof of this project's effectiveness.

Future scientific owner documents should identify exact edition/page or primary technical references for each derivation; candidates include Norton (Design of Machinery), Uicker/Pennock/Shigley (Theory of Machines and Mechanisms), standard machine-design texts for gear and drive models and a reviewed mechanical vibrations textbook. No specific edition or page has been verified here; do not treat these candidates as source citations for a numerical benchmark. Avoid copying copyrighted illustrations or text.

### 17.2 Limitations of this revision

This is a comprehensive master plan, not a full forensic audit of every source equation, handwritten diagram or problem. The mounted DOCX text/structure and selected rendered source pages, and both HTML sources, informed the inventory; source-code observations are static findings, not executed browser failures. No application has been implemented, run, deployed, or certified. Exact package versions, full mathematical oracle fixtures, complete content/problem inventory, institution syllabus, copyright permissions, user tests and provider-account qualification remain open. All numerical formulas above are proposed scientific planning requirements pending specialist review. No repository changes made. New topic scope, static hosting preference, license candidates, performance targets and delivery waves are recommendations made without explicit prior approval.

**Next authorized action requested:** review and approve/revise SSOT-00, then execute W0 source intake and detailed M03 scientific/UX contracts before production implementation. Deliver the first independently validated browser-accessible lesson as soon as its own gates pass; keep the rest of the platform modular and add qualified lessons cumulatively.
