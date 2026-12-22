# G03 — Contact path and sliding

Revision 0.2-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; not reviewed, not approved, not eligible for production) | Master: root `SSOT.md` revision 0.11 | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, sections 3.3, 4, 9 and 10, which is itself a draft. The conventions marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Identity.** G03, family Gears, prerequisites G01 and G02. Model dependencies: G01 API 0.1.0 (centre distance, radii for the drawing) and G02 API 0.1.0 (line of action, interference points, tip crossings, contact point). Difficulty `intermediate`, 50 minutes `[New, not measured]`.

**Driving question.** How does a gear keep driving when every tooth soon lets go?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Calculate the path of approach, the path of recess, the path of contact and the arc of contact | G03-A001 | C1, C2 | W1, P1 | T1, T2 |
| LO2 | Calculate the contact ratio, and say how many pairs touch and for how much of the time | G03-A002 | C3 | W2, P2 | T3, T4 |
| LO3 | Calculate the sliding speed at a point of contact, and find where it is zero | G03-A003 | C4 | W3, P3 | T5, T6 |
| LO4 | Predict how the contact ratio changes with tooth height, pressure angle and number of teeth | G03-A002 | C5 | none: a prediction, not a calculation; practised in A002 | T7, T8 |

**Wrong ideas addressed** `[Memory; FG-15]`: teeth roll without sliding; one pair always carries the drive; a contact ratio of 1.6 means that 1.6 teeth touch at once; taller teeth always raise the contact ratio.

**Left out.** Interference limits as numbers, undercut and smallest tooth counts (G04), spread centres as an input (G02), ring gears, load sharing, friction, heat and wear.

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. All drawings are generated from the model.

## 2. Scientific model

### 2.1 Identity, frame and assumptions

Model `contact-path`, API 0.1.0, closed form, convention `G-xy-ccw-v1`: plane x-y, y up, anticlockwise positive, SI units. Driver centre at the origin, driven centre on +x. External spur pair, standard centre distance, rigid exact involutes. The driver may be the larger gear. For a clockwise driver the other flanks push, and the picture is mirrored in the line of centres; lengths, ratios and sliding speeds do not change.

### 2.2 Symbols

r, rb, ra: pitch, base and tip radius (m inside, mm shown), with 1 for the driver and 2 for the driven gear. φ: pressure angle. P: pitch point. N1, N2: ends of the line of action on the base circles. s: position on the line of action from P, positive the way the contact point travels. pb: base pitch. ω: signed speed, anticlockwise positive. ε: contact ratio, written in words for the learner.

### 2.3 Equations

1. **Approach.** Contact starts where the driven tip circle cuts the line of action: KP = √(ra2² − rb2²) − r2 sin φ, while KP ≤ PN1 = r1 sin φ.
2. **Recess.** Contact ends where the driver tip circle cuts it: PL = √(ra1² − rb1²) − r1 sin φ, while PL ≤ PN2 = r2 sin φ.
3. **Path and arc.** g = KP + PL. The line of action unwinds from the base circle, so gear k turns through g / rbk; the arc on either pitch circle is g / cos φ.
4. **Contact ratio.** Pairs follow one another one base pitch pb = π m cos φ apart, so ε = g / pb. With n the whole part of ε, n + 1 pairs touch for the share ε − n of the time and n pairs for the rest. If ε is whole, n pairs touch all the time.
5. **Sliding.** Seen from gear 1, gear 2 turns about P at ω2 − ω1. The contact point is at the distance |s| from P along the common normal, so the surfaces slide at |ω1 − ω2| |s| = (|ω1| + |ω2|) |s| for an external pair. It is zero at P only.

**Interference.** If a tip crossing lies past N1 or N2 by more than 10⁻⁹ of the module, contact on the involute ends there. The model does not shorten the path. It returns `event-limited`, the overrun along the line of action, and withholds every quantity that needs the missing part. The overrun here is along the line; G04 measures an excess along a radius. The two must not be compared.

**Rules and their condition.** Each of these holds only while no tip reaches past N1 or N2, and the learner text says so wherever it gives one: taller teeth raise ε, a larger pressure angle lowers it, more teeth raise it, the module has no effect. "Moving the shafts apart shortens the contact" also holds only if no tip reaches past N1 or N2 at the standard distance. With one end cut the length stays constant at first; with both ends cut it grows at first (12 and 12 teeth at 14.5°: 12.02 mm at the standard distance, 12.79 mm when 0.2 mm further apart, module 4 mm).

### 2.4 Inputs, ranges and API

`model.ts` exports `solveContact`, `queryContact` and `contactRatioFromPath`. G04 imports these names.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| Module | finite, above 0 | the list of G01, in More | 4 mm |
| z1, z2 | whole, 3 to 500 | 12 to 60 and 12 to 120 | 18, 45 |
| Pressure angle | 10° to 30° inclusive | 14.5°, 20°, 25° | 20° |
| Addendum coefficients | above 0, at most 1.5 | one value for both gears, 0.5 to 1.2, step 0.05 or typed | 1 |
| Speed of the driver | any finite number | −1500 to 1500 rev/min, step 50 | 750 |
| Turn from contact at P, in the driver's own direction | within the contact of the followed pair | first to last contact, step 0.25° or typed | 0 |

### 2.5 Statuses and diagnostics

| Status | Code | When |
|---|---|---|
| `invalid-input` | `module-not-positive`, `z1-…` and `z2-not-finite`, `-not-integer`, `-out-of-range`, `pressure-angle-out-of-range`, `addendum-not-positive`, `addendum-out-of-range` | as named; found by G02 and passed on with this model's field names |
| `invalid-input` | `speed-not-finite`, `turn-not-finite`, `path-not-positive`, `base-pitch-not-positive` | **new here**: the plan's G03 row names no code for these inputs |
| `valid` | `contact-ratio-at-limit` | ε within 10⁻⁹ of 1, class `limit` |
| `valid` | `contact-ratio-below-one` | ε below 1, class `discontinuous` |
| `event-limited` | `interference-on-approach`, `interference-on-recess` | a tip past N1, past N2, or both, in this order; class `interference` |
| `infeasible` | `pair-not-in-contact` | a query outside the contact of the followed pair |

A withheld quantity is `{valueSI: null, unitSI, status: 'unsupported', reason}`. A path gives its own code as the reason; a quantity that needs both ends gives all codes, joined with "and". Beyond the plan's list, the model also returns the angles of approach and recess, the sliding speeds under interference (withheld at the affected end only), `pairIntervals`, and the positions of all pairs in contact in a query. A query on a pair with interference withholds the count of pairs.

### 2.6 Run contract (master S2)

`run.ts` wraps `solveContact` and `queryContact` as a swept run over the turn of the driver and solves nothing. The coordinate range is one turn either way; the contact interval of a run is `validTurnInterval_rad`.

## 3. Learning design

Learner text is in `lesson.ts` (Overview, Concepts, Recap), `content.ts` (Solved problems, Assessment) and `view.ts` (Experiment). Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

Concepts, each with one idea sentence, a figure, a quick check whose replies name the slip, and the explanation: C1 approach and recess; C2 arc of contact; C3 contact ratio; C4 rolling and sliding; C5 what makes the contact ratio larger, with its condition. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment "Follow the contact point"

Entry is paused with the chapter pair in contact at P.

| Task | What the learner does | What appears |
|---|---|---|
| G03-A001 Follow one pair of teeth | Guesses which part touches first; runs from first to last contact | The ringed pair on its path, approach or recess in words, path, arc and turns |
| G03-A002 Count the pairs | Guesses the effect of shorter teeth; changes addendum, pressure angle and tooth counts | Every pair in contact; a strip of the number of pairs; contact ratio; the change since the start of the activity beside the guess |
| G03-A003 Roll or slide? | Guesses where the teeth do not slide; runs; changes speed and direction | Sliding speed, its V-shaped plot, signed speeds. Plot and values stay hidden until the gears have moved |

| State | Learner sentence |
|---|---|
| ε equal to 1 | "One pair leaves at the instant the next arrives. There is no overlap." |
| ε below 1 | "1 pair touches for 88.3 % of the time, and no pair for the other 11.7 %. This pair cannot drive steadily." |
| A tip past N1 or N2 | "Not defined: the driven gear’s tooth tip reaches past the end of the line of action.", or the driver's, with a link to the next topic. Path, arc and contact ratio show "Not defined". The stage note says that the thick line is cut at N1 or N2 and is not a full path of contact |
| Turn outside the contact | "These two teeth touch only from −17.36° to 15.30°." |
| Speed 0 | "The gears are at rest, so nothing slides." |
| A bad entry | A message at the field; the previous pair stays and is labelled previous |

### 3.3 Solved problems

| ID | Case | Answers |
|---|---|---|
| W1 | m 4, 18 drives 45, 20° | approach 10.25; recess 9.03; path 19.28; arc 20.52 mm; driver turns 32.66° |
| P1 | m 6, 21 drives 56, 20° | 15.71; 13.90; 29.61; 31.51 mm; 28.65° |
| W2 | m 3, 16 drives 40, 20°, addendum 0.8 | path 11.73 mm; ε 1.325; two pairs 32.5 % |
| P2 | m 5, 20 drives 45, 20° | path 24.30 mm; ε 1.646; two pairs 64.6 % |
| W3 | pair of W1 at 750 rev/min | 1.127; 0.993; 0.550 m/s at 5 mm |
| P3 | m 5, 20 drives 32, 25°, 600 rev/min | 1.078; 1.025; 0.817 m/s at 8 mm |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Calculated answers are accepted within 0.5 percent or half the last printed digit; shares of the time within 0.5 percentage points, so that a contact ratio rounded to two decimals gives a share that is also accepted `[New; FG-14]`.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | m 4, 25 and 40, 20° | path 19.63 mm; arc 20.89 mm |
| T2 | LO1 | m 2.5, 30 drives 50, two parts of the path given | 20.45°; tip of the driven gear |
| T3 | LO2 | two parts of the path and the base pitch given | 1.380; one or two pairs; 38.0 % |
| T4 | LO2 | path of contact given, m 3, 14.5° | 2.140; two or three pairs; 14.0 % |
| T5 | LO3 | 24 drives 60 at 1000 rev/min, 6 mm before P | 0.880 m/s; falls to zero |
| T6 | LO3 | 26 drives 39, 900 rev/min clockwise | first contact; 1.188 m/s; pitch point |
| T7 | LO4 | which of four changes raises ε | more teeth |
| T8 | LO4 | effect of three changes, and the condition | rises; falls; stays the same; no tip past N1 or N2 |

## 4. Interface

The strip covers the life of one pair, which is longer than one tooth spacing; its caption says that the share of the time is counted from one first contact to the next. 2D only; no Plant station in this pass (WD, OG-2). The drawing uses the shared display parts in `src/shared/gears`; no shared part was changed. Drawn flanks touch at every contact point of the model. On a narrow stage the end labels are shortened to "first" and "last". Every control works by keyboard and is at least 44 by 44 px. Stage, strip and plot have text alternatives. No notebook entry, saved evidence or export exists yet.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py` (closed form, traced contact of two flanks with the velocities of the touching points, sampled count of pairs), never from the application model.

| Fixture | Purpose | Status | Diagnostics | Main expected values |
|---|---|---|---|---|
| G03-F0 | Starter hand-check, 12 mm over 8 mm | `valid` | none | ε 1.500 |
| G03-F1 | Chapter pair, 750 rev/min | `valid` | none | path 19.281 mm; ε 1.633; sliding 1.127 and 0.993 m/s |
| G03-F2 | m 6, 21/56, 480 rev/min | `valid` | none | path 29.606 mm; ε 1.671 |
| G03-F3 | m 3, 16/40, addendum 0.8 | `valid` | none | path 11.731 mm; ε 1.325 |
| G03-F4 | m 5, 20/32, 25° | `valid` | none | path 20.592 mm; ε 1.446 |
| G03-F5 | m 2, 40/80, 14.5° | `valid` | none | path 13.142 mm; ε 2.160 |
| G03-F6 | F1 with the driver clockwise | `valid` | none | as F1, mirrored |
| G03-F7 | F1 at rest | `valid` | none | as F1, sliding 0 |
| G03-L1 | Addendum cut until ε = 1 | `valid` | `contact-ratio-at-limit` | addendum 0.5736 module |
| G03-L2 | Addendum 0.5 module | `valid` | `contact-ratio-below-one` | ε 0.883 |
| G03-L3 | 12 drives 30 | `event-limited` | `interference-on-approach` | overrun 1.554 mm |
| G03-L4 | 60 drives 12 | `event-limited` | `interference-on-recess` | overrun 2.329 mm |
| G03-L5 | 12 drives 12 | `event-limited` | both | overrun 0.178 mm at each end |
| G03-Q1, Q2 | Half-way through approach, recess | `valid` | none | −5.124 mm, 0.563 m/s; +4.516 mm, 0.497 m/s; two pairs |
| G03-Q3 | F5 pair at P | `valid` | none | three pairs |
| G03-Q4 | Q2 with the driver clockwise | `valid` | none | +4.516 mm, two pairs |
| G03-Q5 | Beyond last contact | `infeasible` | `pair-not-in-contact` | none |
| G03-I1, I2 | Addendum zero, negative | `invalid-input` | `addendum-not-positive` | none |
| G03-I3 | Pressure angle outside the domain | `invalid-input` | `pressure-angle-out-of-range` | none |

Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.3 and 3.4 are checked against `tests/content-reference.json`.

An independent development review of 22 December 2026 recomputed the model, the readouts and the keyed answers from geometry without this code; it is not a faculty or source review. **Checks still missing:** faculty review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | A development review of 22 December 2026 found no wrong model output; no qualified independent reviewer has signed |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-1 (symbols), FG-2 (20° full depth), FG-3 (definition of the contact ratio and the name of the arc), FG-7 (name and form of the sliding formula), FG-9 and FG-10 (all numbers and sentences), FG-14 (rounding in answers), FG-15 (the wrong ideas). Open for the owner: OG-2 (no station in this pass), OG-9 (student test), and admission of G03 to the preview build, which rests on the standing delegation only.

**Change log.** 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; interference withholds instead of shortening; every design rule with its condition; three-activity Experiment; preview build of six sections.
