# G02 — Involute and law of gearing

Revision 0.2-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; not reviewed, not approved, not eligible for production) | Master: root `SSOT.md` revision 0.11 as at commit 286a333 | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, sections 3.2, 4, 9 and 10, which is itself a draft. The conventions marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Identity.** G02, family Gears, prerequisite G01. Model dependency: G01 API 0.1.0 (radii, base pitch, centre distance). Difficulty `intermediate`, 50 minutes `[New, not measured]`. Refreshers given inside the topic: radians and arc length.

**Driving question.** Why does a gear pair run so smoothly, and what happens if the shafts are a little too far apart?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Draw an involute from its base circle with a taut string, and calculate a point on it from its roll angle or its radius | G02-A001, A002 | C1, C2 | W1, P1, W2, P2 | T1, T2 |
| LO2 | State the law of gearing, and find the pitch point, the line of action and the stretch where real teeth touch | G02-A003 | C3, C4 | W3 | T3, T4 |
| LO3 | Explain why ω2/ω1 stays the same when the shafts move apart, and calculate the new pressure angle and length of contact | G02-A004 | C5 | W3, P3 | T5, T6 |

**Wrong ideas addressed** `[Memory; FG-15]`: any smooth tooth gives a steady ratio; teeth touch on the pitch circles; spreading the shafts changes the ratio; the pressure angle is 20° everywhere on a tooth.

**Left out.** Sliding, contact ratio as a named quantity (G03), interference and undercut (G04), backlash as a number, ring gears in contact, shafts closer than standard, tooth shapes that are not involute (FG-16), strength.

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. All drawings are generated from the model.

## 2. Scientific model

### 2.1 Identity, frame and assumptions

Model `involute-mesh`, API 0.1.0, closed form, convention `G-xy-ccw-v1`: plane x-y, y up, anticlockwise positive, SI units. Driver centre at the origin, driven centre on +x, driver turning anticlockwise. The driver may be the larger gear. External pairs only.

This is a **one-flank model**: it follows the pushing flank of one tooth of each gear. Rigid exact involutes, fixed parallel shafts. It does not judge the other flank, root clearance or tooth fouling. If the driver turns clockwise the other flanks push and the line of action is the mirror image.

### 2.2 Symbols and units

| Symbol | Meaning | Unit inside | Shown as |
|---|---|---|---|
| rb, rb1, rb2 | base radius | m | mm |
| t | roll angle of a point: angle of the unwrapped string | rad | rad in problems, degrees on the slider |
| r, α | distance of a point from the centre, pressure angle at that point | m, rad | mm, degrees |
| inv α | involute function, tan α − α | rad | text only |
| φ, φ′ | pressure angle of the cutter, and in use | rad | degrees |
| a, a′ | standard centre distance, and centre distance in use | m | mm |
| P, N1, N2 | pitch point; ends of the line of action on the base circles | m | drawn |
| s | position on the line of action from P, positive in the direction of the push | m | mm before or after P |
| θ1, θ2 | turns from contact at P, anticlockwise positive | rad | degrees |
| pb | base pitch | m | mm |
| ω2/ω1 | velocity ratio, driven over driver, signed, always written in full (WD, FG-1) | none | 3 decimals |

### 2.3 Equations

1. **Curve.** The string leaves the base circle at T = rb (cos t, sin t), and its free part has the length of the arc it left, rb t, directed back along the tangent. So x = rb (cos t + t sin t), y = rb (sin t − t cos t).
2. The free end swings about T at each instant, so the normal to the curve is the string. **The normal to an involute touches its base circle**, and rb t is the radius of curvature. The arc of the curve from the base circle is rb t² / 2.
3. Triangle O, T, A: r² = rb² + (rb t)², cos α = rb / r, tan α = t. The polar angle of A is t − α = inv α. There is no real curve for r < rb.
4. **Law of gearing.** Two smooth flanks in contact have equal velocity components along the common normal. If that normal crosses the line of centres at P, |ω2/ω1| = O1P / O2P. The ratio is constant only if P is fixed.
5. **Line of action.** At contact the common normal touches both base circles (2), so it is one fixed line, and P is fixed. From the similar triangles at P: O1P = a′ rb1 / (rb1 + rb2) = a′ z1 / (z1 + z2) and ω2/ω1 = −rb1 / rb2 = −z1 / z2.
6. **Pressure angle in use.** cos φ′ = (rb1 + rb2) / a′. Direction of the push on the driven tooth: (sin φ′, cos φ′).
7. PN1 = rb1 tan φ′, PN2 = rb2 tan φ′.
8. **Where real teeth touch.** The driven tip circle cuts the line at s = PN2 − √(ra2² − rb2²), the driver tip circle at s = √(ra1² − rb1²) − PN1. Contact starts at the larger of the first value and −PN1, and ends at the smaller of the second value and PN2.
9. **Turn.** s = rb1 θ1, so contact lasts for θ1 from s_start / rb1 to s_end / rb1, and θ2 = −θ1 z1 / z2. Roll angles: t1 = (PN1 + s) / rb1, t2 = (PN2 − s) / rb2.
10. **Hand-over.** The next pair arrives one base pitch pb = π m cos φ later. The pairs hand over without a gap when s_end − s_start ≥ pb.

**A limit of a common rule.** "Moving the shafts apart shortens the contact" holds when the tip circles limit both ends. If a tip reaches past N1 or N2, contact is cut at that point. Cut at one end, the length does not change with a′; cut at both ends, it grows. Example: 12 and 12 teeth at 14.5°. The rule holds whenever no tip reaches past N1 or N2 at the standard distance, and the learner text states that condition each time. The Experiment shows a note when an end is cut, and a second note that gives the reason whenever the length does not fall. The second note is needed because the first one disappears once the shafts are far enough apart (12 and 12 teeth at 14.5°, 2 mm apart: 12.02 mm becomes 12.80 mm).

### 2.4 Inputs, ranges and API

`model.ts` exports `involuteFunction`, `involutePoint`, `involuteAtRadius`, `solveMesh`, `standardMesh` and `queryMesh`. G03 and G04 import these names.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| Base radius, roll angle | rb above 0; t finite, 0 or more | roll angle 0 to the tip of the tooth, step 0.5° or typed | 0 |
| Module | finite, above 0 | the list of G01, in More | 4 mm |
| z1, z2 | whole, 3 to 500 | 12 to 60 and 12 to 120, in More | 18, 45 |
| Pressure angle | 10° to 30° inclusive | 14.5°, 20°, 25°, in More | 20° |
| Addendum coefficients | above 0, at most 1.5 | not offered | 1 |
| Centre distance | at least the standard distance | 0 to half a module extra by slider (steps of an eighth), up to one module typed | standard |
| Turn of the driver | within the contact of the followed pair | first to last contact, step 0.5° or typed | 0 (contact at P) |

### 2.5 Statuses and diagnostics

| Status | Code | When |
|---|---|---|
| `invalid-input` | `base-radius-not-positive`, `module-not-positive`, `z1-…` and `z2-not-finite`, `-not-integer`, `-out-of-range`, `pressure-angle-out-of-range`, `addendum-not-positive`, `addendum-out-of-range` | as named |
| `invalid-input` | `roll-angle-not-finite`, `roll-angle-negative`, `radius-not-positive`, `centre-distance-not-positive`, `turn-not-finite` | **new here**: the plan's G02 row names no code for these inputs. `radius-not-positive` and `centre-distance-not-positive` are already in the chapter reference script |
| `infeasible` | `below-base-circle`; `centres-inside-base-circles` (with the sum of the base radii); `no-involute-contact`; `pair-not-in-contact` | as named |
| `unsupported` | `centres-closer-than-standard` (with the standard distance) | the other flanks would decide, and this model does not follow them |
| `valid` | `engagement-at-limit`, `teeth-no-longer-engage` | contact equal to, or shorter than, one base pitch |

A point with t = 0 is `valid` and classed `cusp-on-base-circle`.

### 2.6 Run contract (master S2)

`run.ts` wraps `solveMesh` and `queryMesh` as a swept run over the turn of the driver and solves nothing. Exact queries inside the contact interval go to the model; outside it a query returns `pair-not-in-contact`.

## 3. Learning design

Learner text is in `lesson.ts` (Overview, Concepts, Recap), `content.ts` (Solved problems, Assessment), `view.ts` and `build.ts` (Experiment). Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

Overview: driving question, an unmarked guess about moved shafts, objectives, refreshers, scope limits. Concepts, each with one idea sentence, a figure, a quick check whose replies name the slip, and the explanation: C1 string and involute; C2 pressure angle at a point; C3 law of gearing; C4 line of action and where real teeth touch; C5 shafts too far apart. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment "The string and the flank"

The plan's first task is split in two, so that watching and constructing are separate steps. Entry is paused.

| Task | What the learner does | What appears |
|---|---|---|
| G02-A001 Unwrap the string | Runs or sets the roll angle; may show the gear | The growing curve; the arc left by the string beside the straight string measured on the drawing; distance and pressure angle of A |
| G02-A002 Build a flank | On a 40 mm base circle, at 15° to 90° in steps of 15°, chooses the direction of each string and types its length; undo, redo, hint, true curve | The string exactly as asked, right or wrong; a check that names the first wrong string and why; the learner's points beside the exact ones |
| G02-A003 Follow the push | Guesses where the line of push will cross after 6°; turns the driver | Contact point, common normal and tangent; crossing distance; ω2/ω1; the guess repeated, not marked. The figures stay hidden until the driver has been turned |
| G02-A004 Spread the shafts | Makes three guesses; moves the shafts | Each change beside its guess; a table, standard beside now; whether the teeth hand over; one sentence that a gap has opened, without a number |

The construction is the master L3 activity of this chapter. A point is accepted within 0.2 mm, and a length that equals the chord S to T to two decimals is refused at any radius. The lengths are calculated and typed, so one decimal place is enough. The earlier limit of 1 mm accepted the chord at 15°, 30° and 45°. Both are working values (FG-13).

| State | Learner sentence |
|---|---|
| Roll angle 0 | "The string is fully wound. The curve starts here, on the base circle, and the string has no length yet." |
| Tooth count not whole or outside the control | "A gear has a whole number of teeth."; "Use from 12 to 60 teeth." The previous pair stays and is labelled previous |
| Shafts closer than standard | "Use 0 or more. Closer than the standard distance, the teeth would jam. This page does not model that." |
| Length of contact not shorter after the shafts were moved | The reason: contact used the whole line N1 N2 at the standard distance, or it uses one tooth from base circle to tip |
| Contact equal to one base pitch | "One pair lets go at the instant the next arrives." |
| Contact shorter than one base pitch | The model's sentence that the teeth no longer hand over |
| A tip reaches past N1 or N2 | A note that the page stops contact there |

With the controls offered, `no-involute-contact` cannot be reached.

### 3.3 Solved problems

20°, addendum 1 module. ω2/ω1 is negative for opposite turning.

| ID | Case | Answers |
|---|---|---|
| W1 | rb 50 mm, t 0.6 rad | string 30.00; r 58.31; α 30.96°; x 58.21; y 3.47 mm |
| P1 | rb 45 mm, t 0.8 rad | string 36.00; r 57.63; α 38.66°; x 57.18; y 7.20 mm |
| W2 | m 5, 24 teeth, tip radius 65 mm | rb 56.38; α 29.84°; t 0.5737; string 32.34 mm |
| P2 | m 3, 30 teeth, tip radius 48 mm | rb 42.29; α 28.24°; t 0.5371; string 22.71 mm |
| W3 | m 4, 18 drives 45, 1.5 mm too far apart | φ′ 21.78°; O1P 36.43 mm; −0.400; contact 15.07 mm; 1.28 base pitches |
| P3 | m 5, 20 drives 30, 1.5 mm too far apart | φ′ 21.79°; −0.667; contact 19.49 mm; 1.32 base pitches; hands over |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Calculated answers are accepted within 0.5 percent (1 percent for lengths of contact) or half the last printed digit `[New; FG-14]`.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | Half-finished construction, rb 50 mm: length and end of the string at 60° | 52.36 mm; point C |
| T2 | LO1 | rb 60 mm, t 0.7 rad | r 73.24 mm; α 34.99° |
| T3 | LO2 | Drawing of m 4, 28 and 40 teeth: line of action and four points | line 2; A last contact, B end on the driver's base circle, C pitch point, D first contact |
| T4 | LO2 | Normal crosses at 50 of 150 mm; what keeps the ratio constant | 0.500; the law of gearing |
| T5 | LO3 | m 5, 24 drives 36, 2 mm too far apart | −0.667; 21.98°; shorter |
| T6 | LO3 | m 4, 20 and 20, 83 mm instead of 80 mm | 0.89 base pitches; does not hand over |

## 4. Interface

2D only; no Plant station in this pass (WD, OG-2). The drawing uses the shared display parts in `src/shared/gears` and the construction kernel in `src/shared/construction`; no shared part was changed. The two gears are drawn so that their flanks touch at the model's contact point at every centre distance. Every control works by keyboard and is at least 44 by 44 px. Each stage has a text alternative; all numbers are also in a list or a table. No notebook entry, saved evidence or export exists yet.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py` (unwrapped string beside the parametric curve; closed form beside a traced contact of two flanks), never from the application model. Tolerance 10⁻⁹ relative, floor 10⁻¹² times the natural scale.

| Fixture | Purpose | Status | Diagnostics | Main expected values |
|---|---|---|---|---|
| G02-F0 | Starter hand-check: rb = 40 mm, roll angle 1 rad | `valid` | none | r 56.569 mm; string 40.000 mm; angle 45.000° |
| G02-F1 | Chapter pinion base circle, roll angle 0.5 rad | `valid` | none | r 37.822 mm; string 16.914 mm; angle 26.565° |
| G02-F2 | Chapter pinion, the point on the pitch circle (roll angle tan 20 deg) | `valid` | none | r 36.000 mm; string 12.313 mm; angle 20.000° |
| G02-F3 | Roll angle zero: the point is on the base circle and the curve starts there | `valid` | none | r 33.829 mm; string 0.000 mm; angle 0.000° |
| G02-F6 | Chapter pinion: the involute point at a given radius (the tip circle) | `valid` | none | t 0.6310 rad; string 21.345 mm; angle 32.250° |
| G02-I1 | A radius inside the base circle has no involute point | `infeasible` | `below-base-circle` | none |
| G02-I2 | Negative base radius | `invalid-input` | `base-radius-not-positive` | none |
| G02-F4 | Law of gearing on the chapter pair at the standard centre distance | `valid` | none | φ′ 20.000°; ω2/ω1 −0.4000; contact 19.281 mm = 1.633 base pitches |
| G02-F5 | The same gears with the centres spread by 1.5 mm | `valid` | none | φ′ 21.777°; ω2/ω1 −0.4000; contact 15.075 mm = 1.277 base pitches |
| G02-L1 | Centres spread until one pair lets go exactly as the next arrives | `valid` | `engagement-at-limit` | φ′ 23.126°; ω2/ω1 −0.4000; contact 11.809 mm = 1.000 base pitches |
| G02-L2 | Centres spread so far that each pair lets go before the next arrives | `valid` | `teeth-no-longer-engage` | φ′ 23.388°; ω2/ω1 −0.4000; contact 11.169 mm = 0.946 base pitches |
| G02-L3 | Centres spread so far that the flanks never touch on the line of action | `infeasible` | `no-involute-contact` | φ′ 28.321°; tip crossings in the wrong order |
| G02-Q1 | Query: chapter pair at standard centres, 6 degrees after pitch-point contact | `valid` | none | +3.543 mm along the line; driven gear −2.40° |
| G02-Q2 | Query: centres spread by 1.5 mm, 4 degrees before pitch-point contact | `valid` | none | −2.362 mm along the line; driven gear +1.60° |
| G02-Q3 | Query beyond last contact: this pair of flanks is no longer touching | `infeasible` | `pair-not-in-contact` | none |
| G02-I3 | Centres closer than the sum of the base radii: no line of action | `infeasible` | `centres-inside-base-circles` | sum of base radii 118.40 mm |
| G02-I4 | Centres closer than standard: outside what a one-flank model can judge | `unsupported` | `centres-closer-than-standard` | standard distance 126.00 mm |

The starter's hand-check (rb 40 mm, t 1 rad gives r = 40√2 mm) was recomputed and is fixture G02-F0. Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.2 to 3.4 are checked against `tests/content-reference.json`, written by `reference/make_content_reference.py`.

An independent development review on 22 December 2026 recomputed the model, the answers and the readouts from geometry and repaired the teaching faults it found. It is not a source review or a faculty review.

**Checks still missing:** faculty review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | The reference has two methods, but one author |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-1 (symbols; ω2/ω1 in full), FG-2 (20° full depth, list of modules), FG-9 and FG-10 (all numbers and sentences), FG-13 (is the construction examined, and to what tolerance), FG-14 (rounding in answers), FG-15 (the wrong ideas), FG-16 (a tooth shape that is not an involute). Open for the owner: OG-2 (no station in this pass), OG-9 (student test), and admission of G02 to the preview build, which rests on the standing delegation only.

**Change log.** 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; line of action in general form with the limits N1 and N2; spread centres; hand-over test; learner construction; the limit of the "shorter contact" rule; preview build of six sections. Review repairs, same day: the condition of that rule stated everywhere and its exceptions explained; construction tolerance 0.2 mm; words explained before use; labels placed without overlap. The model did not change.
