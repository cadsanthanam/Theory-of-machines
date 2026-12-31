# G01 — Gear terminology and ratio

Revision 0.2-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; not reviewed, not approved, not eligible for production) | Master: root `SSOT.md` revision 0.11 as at commit 286a333 | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, sections 3.1, 4, 9 and 10, which is itself a draft. The conventions marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Identity.** G01, family Gears, prerequisite M01 (preview draft). Model dependencies: none. Core or enrichment status: not known (catalogue tag N/R2 is provisional). Difficulty `intermediate`, 45 minutes `[New, not measured]`. Refresher given inside the topic: the speed of a point on a turning body is turning speed times radius.

**Driving question.** How can a fast motor drive a slow machine: how fast, which way, and how far apart are the shafts?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Name the pitch, base, tip and root circles and the pitch point; calculate pitch diameter, circular pitch and base pitch | G01-A001 | C1, C2 | W1, W2 | T1, T2 |
| LO2 | Calculate ω2/ω1 with its sign and the driven speed, external and internal | G01-A002 | C1, C3 | W1, P1, W2, P2 | T3, T4 |
| LO3 | Calculate the centre distance; decide whether two gears can mesh | G01-A001, A002 | C4 | W1, P1, W2, P2 | T5, T6 |
| LO4 | Choose whole tooth counts for a ratio and a centre distance, or show that none exist | G01-A003 | C5 | W3, P3 | T7, T8 |

**Wrong ideas addressed** `[Memory; FG-15]`: the bigger gear turns faster; two gears always turn the same way; the size of the teeth changes the ratio; any two gears mesh.

**Left out.** Tooth shape in contact, continuity of contact, interference, tooth fouling of internal pairs, backlash, strength, wear, materials. Diametral pitch appears once, in More, as a conversion.

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. No figure is copied; all drawings are generated from the model.

## 2. Scientific model

### 2.1 Identity, frame and assumptions

Model `gear-pair`, API 0.1.0, static, exact within its assumptions, convention `G-xy-ccw-v1`: plane x-y, y up, anticlockwise positive, SI units. Gear 1 is the driver and may be the larger gear. In an internal pair gear 2 is the ring. Rigid gears, fixed shafts, steady speed, standard centre distance, no backlash.

This is a **pitch-circle model**. It does not check whether teeth foul each other (an internal pair with close tooth counts, or a gear with very few teeth), or whether a pair has continuous contact. The Experiment says so on screen.

### 2.2 Symbols and units

| Symbol | Meaning | Unit inside | Shown as |
|---|---|---|---|
| m | module | m | mm |
| z1, z2 | teeth of driver and driven gear | none | whole number |
| φ | pressure angle, 20° by default (WD, FG-2) | rad | degrees |
| ka, kf | addendum and dedendum coefficients, 1 and 1.25 by default (WD, FG-2) | none | not shown as symbols |
| d, r | pitch diameter, pitch radius | m | mm, 2 decimals |
| rb, ra, rf | base, tip (addendum) and root (dedendum) radius | m | drawn |
| p, pb | circular pitch, base pitch | m | mm, 2 decimals |
| a | centre distance | m | mm, 2 decimals |
| ω1, ω2 (n1, n2) | speeds, anticlockwise positive | rad/s | rev/min, 1 decimal |
| ω2/ω1 | velocity ratio, driven over driver, signed. Always written in full (WD, FG-1) | none | 3 decimals (4 in written answers) |
| G | gear ratio, larger tooth count over smaller, 1 or more, unsigned | none | 3 decimals |
| v | pitch-line speed, a magnitude | m/s | 2 decimals |

### 2.3 Equations

1. Module definition: d = m z, so r = m z / 2. The pitch circle carries z pitches: p = π d / z = π m.
2. Base circle: rb = r cos φ. The base pitch is the same count of pitches on the base circle: pb = 2π rb / z = π m cos φ.
3. External gear: ra = r + ka m, rf = r − kf m. Ring gear, whose teeth point inward: ra = r − ka m, rf = r + kf m.
4. No slip at the pitch point P. External pair: P lies between the shafts, so ω1 r1 = −ω2 r2 and **ω2/ω1 = −z1/z2**. Internal pair: both shafts lie on the same side of P, so ω1 r1 = +ω2 r2 and **ω2/ω1 = +z1/z2**.
5. Driven speed ω2 = (ω2/ω1) ω1. Pitch-line speed v = |ω1| r1.
6. Centre distance: external a = m (z1 + z2) / 2; internal a = m (z2 − z1) / 2.
7. Gear ratio G = larger tooth count / smaller tooth count. It is not ω2/ω1: 18 driving 45 and 45 driving 18 both have G = 2.5.
8. Two standard gears can mesh when they have the same module and the same pressure angle. Their base pitches are then equal.
9. Small ring: its tip circle is outside its base circle when r − ka m ≥ r cos φ, that is z ≥ 2 ka / (1 − cos φ). For ka = 1 this gives at least 34 teeth at 20°, 63 at 14.5° and 22 at 25°. The model compares whole tooth counts, so a ring whose two circles coincide counts as clear.
10. Choice of a pair: z1 + z2 = 2a/m (external) or z2 − z1 = 2a/m (internal), with z1/z2 equal to the size of ω2/ω1. Two conditions fix two counts, so there is one answer or none.

### 2.4 Inputs, ranges and API

`model.ts` exports `solvePair`, `canMesh`, `selectPair`, the eight one-line equations, and the constants of the chapter plan, section 10.3. Its names are used by G02 to G07.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| Module | finite, above 0 | list 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 mm `[Memory; FG-2]` | 4 mm |
| z1 | whole, 3 to 500 | 12 to 60, step 1, slider or typed | 18 |
| z2 | whole, 3 to 500 | 12 to 120, step 1, slider or typed | 45 |
| Mesh | external or internal | two choices | external |
| Driver speed | finite | −1500 to +1500 rev/min; slider step 50, any typed value | +750 rev/min |
| Pressure angle | 10° to 30° inclusive | 14.5°, 20°, 25° (in More) | 20° |
| Addendum coefficient | above 0, at most 1.5 | not offered | 1 |
| Dedendum coefficient | above 0, below 1.5 | not offered | 1.25 |

Method: closed form. `selectPair` tries at most 498 driver tooth counts, each with the one driven count that fits the distance; lengths and ratios are compared at 10⁻⁹ relative.

### 2.5 Statuses and diagnostics

| Status | Code | When |
|---|---|---|
| `invalid-input` | `module-not-positive`; `z1-not-finite`, `z1-not-integer`, `z1-out-of-range` and the same with `z2`; `mesh-unknown` | as named |
| `invalid-input` | `pressure-angle-out-of-range`, `addendum-not-positive`, `addendum-out-of-range`, `speed-not-finite` | chapter codes; the plan's G01 row does not list them, but without them a bad value would give a result that is not a number |
| `invalid-input` | `dedendum-out-of-range`, `centre-distance-not-positive`, `ratio-not-positive` | **new here**: the plan names no code for these inputs |
| `infeasible` | `ring-not-larger-than-pinion`; `module-mismatch`, `pressure-angle-mismatch` (both base pitches are still returned); `no-integer-tooth-pair` | as named |
| `valid` | `ring-tip-inside-base-circle` | small ring (equation 9): sizes and speeds hold, the drawn tooth is a sketch near its tip |

Zero speed is `valid` with every speed zero. A negative speed is `valid`. There is no classification, event or branch.

### 2.6 Run contract (master S2)

`run.ts` wraps `solvePair` as a static run and solves nothing. All parameters of a run are numbers, so the kind of mesh is recorded as `meshSign`, −1 external and +1 internal, which is the sign of ω2/ω1. An invalid input is refused before a run exists; an infeasible pair is a run with that status.

## 3. Learning design

Learner text is in `lesson.ts` (Overview, Concepts, Recap), `content.ts` (Solved problems, Assessment) and `view.ts` (Experiment). Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

Overview: driving question, an unmarked guess, objectives, refresher links, scope limits. Concepts, each with one idea sentence, a figure where it helps, a quick check whose replies name the slip, and the explanation: C1 rolling cylinders and P; C2 module and circles; C3 ratio and sign, and G; C4 centre distance and meshing; C5 choosing teeth. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment "Two wheels, one ratio"

One stage, entry paused with the chapter pair, pitch circles and P on, other circles off. The scale changes only when the picture no longer fits or becomes small, so a larger module looks larger; a scale bar is always shown. The turning is slowed 50 times; gear 2 is turned by the model's ω2.

| Task | What the learner does | What appears |
|---|---|---|
| G01-A001 Name it and size it | Switches on one circle at a time; changes the module or a tooth count | One sentence for each circle; d1, d2, p, pb, a; a sentence that says what changed and that ω2/ω1 did not change with the module |
| G01-A002 Which way, how fast | Guesses the faster gear and the direction, then presses Run; repeats with an internal pair | Painted teeth, turn counters (beside the gears only on a stage at least 480 px wide, always in the text), direction arrows, teeth counted past P (equal on both gears), the run compared with the guess (not marked), and ω2/ω1, gear ratio, driven speed, centre distance, pitch-line speed. These figures stay hidden until Run |
| G01-A003 Choose a pair | Picks tooth counts for a given ratio and distance: 3 mm, 120 mm, 1:3; 5 mm, 150 mm, 2:3; 4 mm, 125 mm, 2:5 | What fits and what does not; the third task has no answer and offers 126 mm |

| State | Learner sentence |
|---|---|
| Tooth count not whole | "A gear has a whole number of teeth." The previous pair stays and is labelled previous |
| Tooth count or speed outside the control | "Use from 12 to 60 teeth." (12 to 120 for z2); "Use from −1500 to 1500 rev/min." |
| Ring too small | "The ring must have more teeth than the gear inside it." Previous pair kept |
| Ring tips inside the base circle | "This ring has so few teeth that the tips of its teeth are not involute. Sizes and speeds are right; the tooth shape drawn is only a sketch. At this pressure angle a ring needs at least 34 teeth." |
| Driver at rest | "The driver is at rest, so the driven gear is at rest too. The sizes stay the same." |
| Task without an answer | "No pair of whole tooth counts fits 125 mm with this module. Try 126 mm or another module." |

### 3.3 Solved problems

All 20°, full depth. Signed speeds are anticlockwise positive.

| ID | Case | Answers |
|---|---|---|
| W1 | m 4, 18 drives 45, external, +750 rev/min | d 72 and 180 mm; a 126 mm; ω2/ω1 −0.4; −300 rev/min; 2.83 m/s |
| P1 | m 5, 20 drives 32, external, −960 rev/min | a 130 mm; −0.625; +600 rev/min; 5.03 m/s |
| W2 | m 3, 24 drives a ring of 84, +700 rev/min | d 72 and 252 mm; a 90 mm; +0.2857; +200 rev/min |
| P2 | m 2, 18 drives a ring of 90, −1000 rev/min | a 72 mm; +0.2; −200 rev/min |
| W3 | m 2.5, a 100 mm, ratio 3 to 5, external | 30 and 50 |
| P3 | m 3, a 105 mm, ratio 5 to 2, external | 50 and 20 |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Calculated answers are accepted within 0.5 percent (1 percent for the pitch-line speed) or half the last printed digit `[New; FG-14]`; tooth counts must be exact.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | Name four lettered circles, m 4, 18 teeth | A pitch, B root, C tip, D base |
| T2 | LO1 | m 6, 22 teeth: d, p, pb | 132 mm; 18.85 mm; 17.71 mm |
| T3 | LO2 | 15 drives 40, external, −1200 rev/min | −0.375; +450 rev/min |
| T4 | LO2 | 20 drives a ring of 75, +900 rev/min | 240 rev/min, anticlockwise |
| T5 | LO3 | m 2.5, 24 with 64: external, then ring | 110 mm; 50 mm |
| T6 | LO3 | Which gear meshes with A (m 3, 20 teeth, 20°) | B (m 3, 37 teeth, 20°); pb 8.86 mm for A and 9.12 mm for D |
| T7 | LO4 | m 4, a 140 mm, ratio 3 to 4 | 30 and 40 |
| T8 | LO4 | m 5, a 120 mm, ratio 2 to 5 | sum 48; no pair |

## 4. Interface

2D only; no Plant station in this pass (WD, OG-2). The drawing uses the shared display parts in `src/shared/gears`: true involute flanks from the base circle, a radial sketch below it. Every control works by keyboard and is at least 44 by 44 px. The stage has a text alternative with the current pair; all numbers are also in a list. No notebook entry, saved evidence or export exists yet.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py` (two methods: tooth counts and radii; equal velocity of the pitch point), never from the application model. Tolerance 10⁻⁹ relative, floor 10⁻¹² times the natural scale (module for lengths, driver speed for speeds, 1 for pure numbers).

| Fixture | Purpose | Status | Diagnostics | Main expected values |
|---|---|---|---|---|
| G01-F0 | Starter hand-check of the G01 starter specification | `valid` | none | ω2/ω1 −0.5000; −300.0 rev/min; a 60.00 mm; v 1.257 m/s |
| G01-F1 | Chapter pair, external mesh (the preset of G01 to G03) | `valid` | none | ω2/ω1 −0.4000; −300.0 rev/min; a 126.00 mm; v 2.827 m/s |
| G01-F2 | Internal mesh: pinion inside a ring gear | `valid` | none | ω2/ω1 +0.2857; +200.0 rev/min; a 90.00 mm; v 2.639 m/s |
| G01-F3 | Chapter pair with the driver reversed (negative input speed is valid) | `valid` | none | ω2/ω1 −0.4000; +300.0 rev/min; a 126.00 mm; v 2.827 m/s |
| G01-F4 | Chapter pair at rest (zero input speed is valid and gives zeros) | `valid` | none | ω2/ω1 −0.4000; 0 rev/min; a 126.00 mm; v 0.000 m/s |
| G01-F7 | Step-up pair: the 45-tooth gear drives the 18-tooth gear | `valid` | none | ω2/ω1 −2.5000; −750.0 rev/min; a 126.00 mm; v 2.827 m/s |
| G01-L1 | Internal pair whose ring is so small that its tooth tips lie inside its base circle | `valid` | `ring-tip-inside-base-circle` | ω2/ω1 +0.4000; +280.0 rev/min; a 27.00 mm; v 1.319 m/s |
| G01-F5 | Tooth counts for a signed ratio at a fixed centre distance | `valid` | none | 18 and 45 |
| G01-F6 | A centre distance that no integer tooth pair of this module fits | `infeasible` | `no-integer-tooth-pair` | none |
| G01-I1 | Non-integer tooth count | `invalid-input` | `z1-not-integer` | none |
| G01-I2 | Zero tooth count | `invalid-input` | `z1-out-of-range` | none |
| G01-I3 | Negative tooth count | `invalid-input` | `z1-out-of-range` | none |
| G01-I4 | Negative module | `invalid-input` | `module-not-positive` | none |
| G01-I5 | Zero module | `invalid-input` | `module-not-positive` | none |
| G01-I6 | Internal mesh whose ring is not larger than the pinion | `infeasible` | `ring-not-larger-than-pinion` | none |
| G01-I7 | Internal mesh with equal tooth counts | `infeasible` | `ring-not-larger-than-pinion` | none |
| G01-I8 | Two gears of different module cannot mesh | `infeasible` | `module-mismatch` | pb 11.809 and 14.761 mm |
| G01-I9 | Two gears of different pressure angle cannot mesh | `infeasible` | `pressure-angle-mismatch` | pb 11.809 and 11.389 mm |

The starter's hand-check (m 2 mm, 20 and 40 teeth, 600 rev/min gives −300 rev/min and 60 mm) was recomputed and is fixture G01-F0. Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.2 to 3.4 are checked against `tests/content-reference.json`, written by `reference/make_content_reference.py`.

**Checks still missing:** independent review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | The reference has two methods, but one author |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-1 (symbols; ω2/ω1 in full), FG-2 (20° full depth, 14.5° as an option, list of modules), FG-9 and FG-10 (all numbers and sentences), FG-11 (how far internal gears go), FG-14 (rounding in answers), FG-15 (the wrong ideas). Open for the owner: OG-2 (no station in this pass), OG-9 (student test), and admission of G01 to the preview build, which rests on the standing delegation only.

**Change log.** 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; ω2/ω1 in full and a separate gear ratio; internal centre distance; meshing condition; ring radii and the small-ring diagnostic; the pitch-circle limit stated; preview build of six sections. Same day, after an independent development review (not a faculty review): conditions added to four statements, labels of narrow drawings moved beside the gears, the coinciding-circles case of equation 9 made consistent.
