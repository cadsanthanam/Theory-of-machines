# M06 — Double-slider inversions

Revision 0.1-authoring | Status: draft (substantive T1 starter, incomplete) | Master v0.9 approval commit 9d1650b89e953338ab0683c961940ea8b42be85e | Reviewer pending

Sole topic SSOT candidate. These scope, equations and check cases are proposals, not verified/approved authority. Expand in place following [template](../TOPIC_TEMPLATE.md) and [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Scope and source intake
Catalogue source/priority N(partial)+E/R2 is provisional. Proposed prerequisites: M01,M02; exact API edges require review. Driving task: Predict locus and explain motion conversion. Proposed interaction: Elliptical trammel, Scotch yoke, Oldham coupling; trajectories and constraints. Derive 2–4 observable objectives, application, prerequisite refresher, misconception and transfer. Stable IDs M06-A001… and M06-P001…. Source intake BLOCKED: inspect exact original notes and figures/answers, record independent answer disposition and rights; no originals in public Git. Syllabus pending.

## 2. Scientific model
Proposed ownership: Own trammel, Scotch yoke, Oldham kinematics. Candidate core: Trammel ellipse x=a cosθ,y=b sinθ with stated point orientation; yoke x=r cosθ; ideal Oldham equal shaft angular speed. Critical boundaries: Degenerate ellipse, coincident axes; no wear/contact claims. Derive in named SI frames with sign conventions. Complete per-mode input/output tables, default/step/ranges, valid domains and cross-field constraints, branches, invalid/singular/event recovery, bounded method, sampling and tolerances. Exact vs approximate explicitly distinguished. No duplicate upstream solver or renderer science.

## 3. Six-section learning design
Introduction: authentic application and driving task above.
Concepts: definitions, annotated figures, signed derivation, misconceptions including Degenerate ellipse, coincident axes; no wear/contact claims.
Experiment: Elliptical trammel, Scotch yoke, Oldham coupling; trajectories and constraints; prediction, exact preset and action, observed relation, explanation and transfer.
Solve: worked example and independently verified unseen practice per distinct method, complete signed stepwise solutions.
Assessment: Predict locus and explain motion conversion; unseen questions for every objective, exact answer rules and feedback.
Summary: conditions, formulas, limitations and next topic.
Complete actual content and objective→activity→assessment→fixture mapping during T1; not a finished lesson. Reference versioned draft/content.md after authoring.

## 4. GUI and evidence
Propose 2d-only; justify any additional 3D benefit. Use established shell, stage and display-only controls, exact model query, accessible diagram/plot/table and mobile ordering. Define valid controls, graph units/scale, invalid recovery, cursor/pause, evidence and export. Graphical construction when required must be learner-built with geometric scoring. No new shared implementation or dependencies now.

## 5. Verification
Candidate hand-check (not executed or approved): a=.06,b=.04 m: endpoints (.06,0),(0,.04); r=.03 yoke stroke .06 m. Independently recompute; expand to complete nominal cases, boundary/zero, invalid, singular/event and applicable invariants/refinement. Specify complete inputs and expected outputs/status with dimensional atol/rtol. Never derive fixtures from eventual production model. Record actual reference execution. 

## 6. Readiness
Complete T0/T1 via draft/PROMPT.md. Later approved T2 files: topic.ts, lesson.ts, model/ or approved owner import, Lab.tsx, assets and topic-local tests. All gates BLOCKED: source/rights, complete scientific SSOT and faculty approval, sequential implementation, runtime/browser/device/evidence qualification and release. No manifest, production code or test execution in this bootstrap.

## 2A. Experiment and runtime model (development, preview only; owner allowed preview-only M02 to M06 builds on 16 December 2026, 10:04Z)
Status: draft; not faculty-approved; rights and source dispositions stay open. This section implements the chapter SSOT M06 Experiment ("Elliptical trammel", "Scotch yoke", "Oldham coupling") as one screen "Trace the path"; the other five sections show "Draft: not written yet".
- Model (`model.ts`): positions only, SI units, from the draft SSOT of branch `harden/m06` (commit 16eed361), section 2: trammel A = (L cos q, 0), B = (0, L sin q), L = a + b, P = (a cos q, b sin q) with AP = b and BP = a; Scotch yoke X = r cos q, h = r sin q, stroke 2r; Oldham centre C = (s cos q, s sin q) with s = e cos q, t = e sin q, orbit circle of diameter e about the shaft midpoint, twice per turn. Ranges follow the SSOT table (a, b 0 to .12 m with a + b >= .005; r .005 to .12; e 0 to .04). Invalid input returns `invalid-input`; no fake pose.
- Not ported: velocities and accelerations, phase rate, periods, the S2 snapshot envelope and the 361-point grid, the ground-to-ground equivalences (A001) and the side schematic of the Oldham disc faces.
- Reference: `tests/make-reference.py` (mpmath, 50 digits) places the trammel by imposed bar direction and interpolates P, rotates the physical crank vector for the yoke, and solves the 2 by 2 slot system for the Oldham centre, a different route from the model's closed forms; it asserts the ledger positions to 1e-12 m before writing `tests/reference.json`, which adds the chapter presets. Unit tests compare the model to it (1e-12 m), check bar length and AP and BP on every trammel row, that C lies on both slot lines, the loci (ellipse, circle, segments), stroke 2r, the Oldham circle, and the invalid rows.
- Screen (`TryDoubleSlider.tsx`): one instruction, the stage, one handle (turning angle, 0 to 360), one observation sentence after the first action, then controls: machine, size, Play or Pause, Reset, Next, and More (numbers and a short explanation per machine). Entry is paused (X8). Sizes: trammel 30 and 60 mm from the ends (axes 120 by 60 mm) and the middle of the bar (circle), from the chapter SSOT; yoke 15, 25, 35 mm (25 mm sourced, 15 and 35 new); Oldham offsets 10, 20, 30 mm (proposals, OI-06). The statement that the disc centre circle is as wide as the offset follows the draft SSOT derivation (C minus M has length e/2); the chapter SSOT still marks it [No source] [Verify].
- Not done: prediction, the optional 3D exploded Oldham view, any inversion or fixed-link view (OI-03), figures, solved problems, assessment, recap, saved observations.

## 2B. Plant station, Drive line (17 December 2026, development, preview only, DRAFT; station 6 is row F of the grand plan)
Status: draft; not faculty-approved; source and rights dispositions stay open. Chapter SSOT M06 "Pilot Plant station decisions" and PV15 are the rules; this section records what is built.
- Learning goal (draft wording): find out whether an Oldham coupling between offset shafts changes the speed, and see how the middle disc and the circle of its centre account for it. Take-away `[New]`: two sliding pairs can transmit rotation between offset shafts.
- Model (`station.ts`): every position comes from `oldhamAt` and `oldhamOrbit`; the output hub's angle equals the input's because the two slot lines pass through the disc centre a quarter turn apart (unit tests check the slot-line identity against cross products and the circle against an independent calculation). Offsets 0, 10 (start, proposal) and 30 mm (proposal).
- Test rule: an offset is tested when the input shaft has stood in every 30 degree position (a turn of up to 90 degrees counts every position on the way, a bigger jump only where it lands). The progress line shows only the positions seen.
- Scene: a Blender-rendered drive-line bay (same building, windows and sun as the other stations, its own camera), a baked static back panel and motor flange, and live code-built input hub, middle disc with crossed slots, and output hub, seen along the shafts. Index marks on both hubs make the equal speed visible; an amber ring and dot show the circle of the disc centre on request. Teaching model, larger than life. Scripts in `assets/src/`, hashes in `assets/PROVENANCE.md`.
- The station keeps its own session (`plantStore.ts`). The 2D Experiment is not wired to it.
- Not claimed: faculty review, the 10 and 30 mm offsets (OI-06), the setting (OI-08), the source of the disc-centre circle diameter, real-device frame rate (OI-12), screen-reader and Firefox or WebKit checks, rendered-output rights beyond the repository's own statement, the trammel and the Scotch yoke in the station, any inversion view (OI-03), force, torque, backlash or wear (PV14).
