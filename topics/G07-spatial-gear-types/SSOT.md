# G07 — Spatial gear types

Revision 0.2-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; not reviewed, not approved, not eligible for production) | Master: root `SSOT.md` revision 0.11 | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, sections 3.7, 4, 9 and 10, which is itself a draft. The items marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Level.** Demonstration only: one ratio and one angle for each of three kinds of gear.

**Identity.** G07, family Gears, prerequisite G01. Model dependency: G01, API 0.1.0. Core or enrichment status: not known (catalogue tag E/R3 is provisional).

**Driving question.** Two shafts must be joined. Which kind of gear fits?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Choose a gear family from the way two shafts lie | G07-A001 | C1 | none; practised in A001 | T1, T2, T3 |
| LO2 | Calculate ω2/ω1 of a helical, a bevel and a worm pair | G07-A002 | C2 | W1 to W3, P1 to P3 | T4, T5, T6 |
| LO3 | Calculate the helix angle, the two pitch cone angles, and the lead and lead angle | G07-A002 | C3, C4, C5 | W1 to W3, P1 to P3 | T7, T8, T9 |

**Wrong ideas addressed** `[Memory; FG-15]`: a thicker worm changes the ratio; the helix angle changes the ratio; bevel gears are only for right angles; shafts that cross in one view meet.

**Left out.** Tooth shape and contact, overlap, forces and end thrust, friction, efficiency, whether a wheel can drive its worm, the direction of rotation of bevel and worm pairs, design sizes, internal bevel gears. Crossed helical gears and mitre gears are named only.

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. No figure is copied; all drawings are generated from the model.

## 2. Scientific model

### 2.1 Frame and assumptions

Static, exact within its assumptions, SI units, convention `G-xy-ccw-v1`. Gear 1 is the driver. Rigid pitch surfaces, fixed shafts, steady speed. The helical pair has parallel shafts, outside teeth and a signed ω2/ω1. The bevel and worm results are sizes without a sign, because "clockwise" has no common meaning for shafts that are not parallel. The worm drives and the shafts cross at 90°.

### 2.2 Equations

1. Shafts, from a point and a direction on each line: parallel when the directions are parallel; otherwise the shortest distance is |(p2 − p1) · (u1 × u2)| / |u1 × u2|. Zero distance: the lines meet. Otherwise they are skew.
2. Helical: mt = mn / cos β; d = mt z; a = mn (z1 + z2) / (2 cos β), so cos β = mn (z1 + z2) / (2a); axial pitch π mn / sin β; **ω2/ω1 = −z1/z2**, taken from G01.
3. Bevel: the cones share a line from the point where the shafts meet, so γ1 + γ2 = Σ and sin γ1 / sin γ2 = z1/z2. Hence tan γ1 = sin Σ / (z2/z1 + cos Σ). Size of ω2/ω1 = z1/z2. Both cone angles are below 90° when cos Σ > −(smaller count / larger count).
4. Worm: axial pitch px = π m; lead = starts × px; tan λ = lead / (π d1). In one turn the wheel moves by one lead at its pitch circle, so the size of ω2/ω1 = starts / wheel teeth. Wheel diameter m z; centre distance (d1 + d2) / 2.

### 2.3 API and inputs

`model.ts` exports `classifyAxes`, `solveHelical`, `solveBevel`, `solveWorm`. From G01 it uses `omega2OverOmega1`, `centreDistance`, `pitchRadius` and the tooth-count limits. The last function and `angleBetweenLines_rad` in the shaft result go beyond the list in chapter section 10.3.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| z1, z2 | whole, 3 to 500 | 12 to 100 | helical 22, 55; bevel 20, 48 |
| Normal module mn | above 0 | list of G01 | 3 mm |
| Centre distance a, or helix angle β (exactly one) | a above 0; 0 ≤ β < 90° | a from straight teeth to 45°, step 0.5 mm | 120 mm |
| Shaft angle Σ | above 0, below 180° | 60° to 120°, step 5°, or the widest angle the tooth counts allow | 90° |
| Starts | whole, 1 to 500 | 1 to 6 | 3 |
| Wheel teeth | whole, 3 to 500 | 20 to 100 | 54 |
| Axial module m and worm diameter d1 (both or neither) | above 0 | m 2 to 10 mm; d1 as 8 to 20 modules | 5 mm; 10 modules |
| Driver speed | finite | 0 to 3000 rev/min | 1100; 720; 1440 |

### 2.4 Statuses and diagnostics

| Status | Code |
|---|---|
| `invalid-input` | From the chapter plan: `teeth-not-integer`, `teeth-out-of-range`, `starts-not-integer`, `starts-out-of-range`, `shaft-angle-out-of-range` |
| `invalid-input` | Codes of the chapter or of G01, not in the G07 row of the plan: `speed-not-finite`, `module-not-positive`, `centre-distance-not-positive` |
| `invalid-input` | **New here**: `teeth-not-finite`, `starts-not-finite`, `helix-angle-out-of-range`, `needs-distance-or-helix-angle`, `worm-size-incomplete`, `worm-diameter-not-positive`, `driver-unknown`, `axis-not-finite`, `axis-direction-zero` |
| `infeasible` | `centre-distance-too-small` (the smallest distance is returned) |
| `unsupported` | `crown-or-internal-bevel-not-modelled` (the ratio and the largest angle are returned); `wheel-driving-worm-not-modelled`; **new here** `axes-coincide` |

Classifications: `parallel`, `intersecting`, `skew`, and `spur-limit` at β = 0, where the axial pitch is withheld as `singular`. Zero speed is valid and gives zero.

### 2.5 Run contract (master S2)

`run.ts` has three static adapters, `spatial-pairs-helical`, `spatial-pairs-bevel` and `spatial-pairs-worm`. Each records the G01 model version. An invalid input is refused before a run exists; an infeasible or unsupported pair is a run with that status. The shaft question is not a run.

## 3. Learning design

Learner text is in `lesson.ts` (Overview, Concepts, Recap), `content.ts` (Solved problems, Assessment) and `view.ts` (Experiment). Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

Overview: driving question, an unmarked guess about a thicker worm, objectives, refresher link, scope limits. Concepts, each with a quick check whose replies name the slip: C1 the shafts decide the family; C2 the ratio is found by counting; C3 helical; C4 bevel; C5 worm. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment "Three gearboxes"

The page opens on A001. A002 starts on the helical pair, paused.

| Task | What the learner does | What appears |
|---|---|---|
| G07-A001 Which kind of gear | For three pairs of shafts, seen from above and from the front, chooses how they lie and which gears suit | A reply for each wrong choice; a sentence with the reason when both are right. Layouts: E1 parallel, 150 mm; E2 crossing at 90°, 140 mm apart; E3 meeting at 60° |
| G07-A002 One ratio, one angle | Chooses a gearbox, guesses, changes one value, presses Run | Two flat views, ω2/ω1, output speed and the angle; a sentence that says what moved and that the ratio did not; turn counters |

| View | What it is | What it is not |
|---|---|---|
| Helical, along the shafts | Pitch circles to scale, with a mark on each that turns by the model's speeds | No teeth |
| Helical, unrolled strip | Centre lines of the teeth on both pitch cylinders, true angle and spacing | Its height is not a face width |
| Bevel, cut through both shafts | Pitch cones with true angles and proportions | No module, so no size; no teeth |
| Bevel, wide ends | Two separate circles with radii in the ratio of the teeth | No direction of rotation |
| Worm, along the wheel shaft | Pitch cylinder of the worm with its projected thread lines, pitch circle of the wheel, to scale | The worm length is not a design size; no teeth |
| Worm, one turn unrolled | Threads, lead and lead angle | Not the thread shape |

Only the helical view turns, because only there is the direction modelled. The threads are drawn right-handed; the direction of the wheel is not derived from this.

| State | Learner sentence |
|---|---|
| Count not whole, or outside the control | "A gear has a whole number of teeth."; "A worm has a whole number of starts."; "Use from 12 to 100 teeth." The previous pair stays and is labelled previous |
| Centre distance too small | "These gears cannot be brought closer than 115.5 mm.", with a button that sets a distance that works |
| Helix angle above 45° | "At more than 163.34 mm the helix angle would be larger than 45°, which this page does not show." |
| Straight teeth | "At this centre distance the teeth are straight: this is a spur pair." |
| Shaft angle too wide | The larger gear would have to be a flat gear or an internal bevel gear, which this page does not show; a button sets the widest angle |
| Equal bevel gears at 90° | Named as mitre gears |
| Equal bevel gears | No gear becomes flat below 180°, and the list of sizes says so |
| More than one value changed since the last accepted pair | "More than one value changed.", with the old and the new size of ω2/ω1; no single cause is named |
| Another centre distance, shaft angle or worm diameter | The page says that each is a new pair with the same tooth counts, cut to fit |

### 3.3 Solved problems

| ID | Case | Answers |
|---|---|---|
| W1 | mn 3, 22 drives 55, a 120 mm, 1100 rev/min | β 15.74°; d1 68.57 mm; ω2/ω1 −0.4; −440 rev/min |
| P1 | mn 4, 25 drives 60, a 180 mm, 960 rev/min | β 19.19°; d1 105.88 mm; −0.4167; −400 rev/min |
| W2 | 20 drives 48, Σ 75°, 720 rev/min | γ 19.97° and 55.03°; 300 rev/min |
| P2 | 18 drives 30, Σ 110°, 800 rev/min | γ 35.35° and 74.65°; 480 rev/min |
| W3 | 3 starts, 54 teeth, m 5, d1 50 mm, 1440 rev/min | 80 rev/min; lead 47.12 mm; λ 16.70° |
| P3 | 2 starts, 36 teeth, m 4, d1 48 mm, 1080 rev/min | 60 rev/min; lead 25.13 mm; λ 9.46° |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Lengths, ratios and speeds are accepted within 0.5 percent, angles within 0.1° `[New; FG-14]`.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | Two views, shafts meeting at 75° | They meet; bevel |
| T2 | LO1 | Two views, shafts 130 mm apart at 90° | They cross without meeting; worm, or crossed helical |
| T3 | LO1 | Two shafts given by coordinates, the second by two points; the prompt does not say that they are parallel | 100 mm; spur or helical |
| T4 | LO2 | mn 2.5, 28 drives 70, a 130 mm, 1500 rev/min clockwise | −0.4; +600 rev/min |
| T5 | LO2 | 16 drives 40, Σ 80°, 900 rev/min | 0.4; 360 rev/min |
| T6 | LO2 | 4 starts, 60 teeth, 1500 rev/min; then a new pair with a worm twice as thick and the same wheel teeth | 0.0667; 100 rev/min; stays the same |
| T7 | LO3 | mn 5, 19 and 38 teeth, a 150 mm | β 18.19° |
| T8 | LO3 | 20 and 50 teeth, Σ 60° | 16.10° and 43.90° |
| T9 | LO3 | 3 starts, m 6, d1 66 mm | lead 56.55 mm; λ 15.26° |

## 4. Interface

2D only (WD, FG-8 and OG-5): every quantity taught here can be read from a flat view of a pitch surface, and a flat picture of a real spatial tooth would be false. Every control works by keyboard and is at least 44 by 44 px. Each view has a text alternative and a caption that says what it is not. No Plant station, notebook entry, saved evidence or export exists.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py`, never from the application model. Tolerance 10⁻⁹ relative, floor 10⁻¹² times the natural scale.

| Fixture | Purpose | Status | Classification | Diagnostics | Main expected values |
|---|---|---|---|---|---|
| G07-A1 | Two shafts side by side | `valid` | `parallel` | none | distance 120.00 mm |
| G07-A2 | Two shafts that meet at a right angle | `valid` | `intersecting` | none | distance 0.00 mm |
| G07-A3 | Two shafts that cross at a right angle without meeting | `valid` | `skew` | none | distance 160.00 mm |
| G07-A4 | Two shafts that meet at 75 degrees | `valid` | `intersecting` | none | distance 0.00 mm |
| G07-A5 | Two parallel shafts given by points that are not opposite each other | `valid` | `parallel` | none | distance 150.00 mm |
| G07-F1 | Helical pair on parallel shafts: helix angle for a required centre distance | `valid` | `parallel` | none | β 15.74°; mt 3.117 mm; d1 68.57 mm; d2 171.43 mm; smallest a 115.50 mm; ω2/ω1 −0.4000 |
| G07-L1 | Helix angle zero: the helical pair becomes a spur pair | `valid` | `spur-limit` | none | mt 3.000 mm; a 115.50 mm |
| G07-I1 | A centre distance smaller than the spur centre distance | `infeasible` | none | `centre-distance-too-small` | smallest a 115.50 mm |
| G07-F2 | Bevel pair: pitch cone angles | `valid` | `intersecting` | none | size of ω2/ω1 0.4167; γ 22.62° and 67.38° |
| G07-F3 | Bevel pair: pitch cone angles | `valid` | `intersecting` | none | size of ω2/ω1 0.4167; γ 19.97° and 55.03° |
| G07-F4 | Bevel pair: pitch cone angles (equal gears at a right angle: both 45 degrees) | `valid` | `intersecting` | none | size of ω2/ω1 1.0000; γ 45.00° and 45.00° |
| G07-F6 | Bevel pair: pitch cone angles (the larger gear drives, on a shaft angle above 90 degrees) | `valid` | `intersecting` | none | size of ω2/ω1 2.4000; γ 76.14° and 23.86° |
| G07-F7 | Bevel pair: pitch cone angles (the widest shaft angle the control allows for this pair) | `valid` | `intersecting` | none | size of ω2/ω1 0.4167; γ 24.54° and 85.46° |
| G07-L2 | A shaft angle so wide that the larger bevel gear would be an internal gear | `unsupported` | none | `crown-or-internal-bevel-not-modelled` | size of ω2/ω1 0.4167; largest Σ 114.62° |
| G07-I2 | Shaft angle zero is not a bevel pair | `invalid-input` | none | `shaft-angle-out-of-range` | none |
| G07-F0 | Starter hand-check: 2-start worm, 40-tooth wheel | `valid` | `skew` | none | size of ω2/ω1 0.0500 |
| G07-F5 | Worm and wheel: 3 starts, 54 teeth, axial module 5 mm, worm pitch diameter 50 mm | `valid` | `skew` | none | a 160.00 mm; size of ω2/ω1 0.0556; lead 47.12 mm; λ 16.70° |
| G07-I3 | Non-integer number of starts | `invalid-input` | none | `starts-not-integer` | none |
| G07-I4 | Zero starts | `invalid-input` | none | `starts-out-of-range` | none |
| G07-I5 | Wheel driving the worm is outside the demonstration model | `unsupported` | none | `wheel-driving-worm-not-modelled` | none |

The starter's hand-check (2 starts, 40 teeth, 1000 rev/min gives 50 rev/min) was recomputed and is fixture G07-F0. Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.2 to 3.4 are checked against `tests/content-reference.json`, written by `reference/make_content_reference.py`.

**Development review, 22 December 2026.** A second agent recomputed the numbers, the model and the drawings with its own script and repaired wording, labels and one sentence of the Experiment. It is not a source review or a faculty review.

**Checks still missing:** faculty review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | The references use other methods, but have one author |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-1 (ω2/ω1 in full), FG-8 (is this topic taught, and is demonstration level enough), FG-10 (all numbers and sentences), FG-14 (rounding), FG-15 (the wrong ideas); whether the direction of a bevel or worm wheel should be taught. Proposal, not on any page: (1) look at each bevel gear from its own back, along its shaft towards the point where the shafts meet; one turns clockwise and the other anticlockwise. (2) Right-hand worm: curl the fingers of the right hand the way the worm turns; where the wheel touches the worm, its rim moves opposite to the thumb. For a left-hand worm use the left hand. Open for the owner: OG-5 (2D only, or a 3D view later), and admission of G07 to the preview build, which rests on the standing delegation only.

**Change log.** 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; four model functions; preview build of six sections. Same day, after a development review: shaft angle, hand, starts, lead and lead angle defined in the open text; a changed worm or helix angle is called a new pair; T3 and T6 reworded; labels moved; the sentence for several changes.
