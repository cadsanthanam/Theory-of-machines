# G04 — Interference and minimum teeth

Revision 0.2-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; not reviewed, not approved, not eligible for production) | Master: root `SSOT.md` revision 0.11 | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, which is itself a draft. The conventions marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Identity.** G04, family Gears, prerequisites G01, G02 and G03, each also a model dependency at API 0.1.0: radii (G01), line of action and interference points (G02), contact ratio (G03). Difficulty `intermediate`, 50 minutes `[New, not measured]`.

**Driving question.** How small can the pinion be?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Find the two interference points, and decide by calculation whether a tip reaches past one | G04-A001 | C1 | W1, P1 | T1, T2 |
| LO2 | Calculate the largest addendum that avoids interference | G04-A001 | C2 | W1, P1 | T3, T4 |
| LO3 | Calculate the smallest number of pinion teeth for a gear ratio and for a rack, and say which question each number answers | G04-A002 | C3, C4 | W2, P2, W3, P3 | T5, T6 |
| LO4 | Choose a pair without interference and with continuous contact, and repair a pair that fails | G04-A003 | C5 | none | T7, T8 |

**Wrong ideas addressed** `[Memory; FG-15]`: 17 teeth are always the minimum; a limit of 14.16 allows 14 teeth; a larger module removes interference; the small gear digs into the large one.

**Two questions kept apart.** "Do these two gears interfere in mesh?" depends on the pair. "Was this gear undercut when it was cut?" depends on the cutter. The learner text never mixes their numbers, and never gives 17 without its condition.

**Left out.** The shape and strength of an undercut tooth, profile shift as a calculation (named once as a remedy, with its cost), ring gears, pinion-shaped cutters, spread centres as an input, pointed teeth as a check (the Experiment only warns).

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. All drawings are generated from the model.

## 2. Scientific model

### 2.1 Identity, frame and assumptions

Model `interference`, API 0.1.0, closed form, convention `G-xy-ccw-v1`, SI units. External spur pair at the standard centre distance, or a pinion with a rack. Rigid exact involutes. There is no speed: driver and direction do not matter. The pinion is the gear with fewer teeth, gear 1 when the counts are equal; either gear may be the larger one.

### 2.2 Equations

1. **Largest tip radius** of a gear: √(rb² + (a sin φ)²), with its own rb. The shaft, the foot of the line of action on its own base circle and the other interference point form a right-angled triangle. Largest addendum: that radius less the pitch radius.
2. **Excess** = tip radius less largest tip radius, along a radius. It must not be compared with the overrun of G03, which is along the line of action.
3. **Largest contact ratio** = (z1 + z2) tan φ / 2π, with both addenda at their largest.
4. **Fewest teeth, pinion with a wheel**: z ≥ 2k / (√(G² + (1 + 2G) sin² φ) − G), G = wheel over pinion ≥ 1, k = addendum of the wheel in modules. It protects the pinion's flank from the wheel's tip. The pinion's own tip is then clear if its addendum is not larger.
5. **Two equal gears**: G = 1, z ≥ 2k / (√(1 + 3 sin² φ) − 1).
6. **Pinion with a rack**: z ≥ 2k / sin² φ, the limit for G → ∞. The same formula gives the fewest teeth that a rack-shaped cutter does not undercut, with k the height of the straight part of its tooth above the pitch line.

Always round up. Then the wheel must be whole: the smallest whole pair is found by a bounded search up to 500 teeth.

**Shafts apart.** The learner text uses the condition of G02 and G03: "Moving the shafts apart shortens the contact" is true if no tip circle reaches past N1 or N2 at the standard distance.

### 2.3 Inputs, ranges and API

`model.ts` exports `checkPair`, `minimumPinionTeeth`, `pairForRatio` and, beyond the plan, `checkRack`. No topic imports them yet.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| Module | finite, above 0 | the list of G01 | 4 mm |
| z1, z2 | whole, 3 to 500 | 8 to 150 for both; pinion 8 to 40 in activity 2 | 18, 45 |
| Pressure angle | 10° to 30° inclusive | 14.5°, 20°, 25° | 20° |
| Addendum coefficients | above 0, at most 1.5 | 0.5 to 1.2, step 0.05 or typed; separate values in More | 1 |
| Gear ratio | finite, 1 or more, or `rack` | 1, 3:2, 2, 5:2, 3, 4, 5, 10, Rack | 5:2 |

### 2.4 Statuses and diagnostics

| Status | Code | When |
|---|---|---|
| `valid` | `wheel-tip-interference`, `pinion-tip-interference` | tip crossing more than 10⁻⁹ module past the interference point; class `interference` |
| `valid` | `interference-at-limit` | the furthest tip crossing within 10⁻⁹ module of its interference point; class `limit` |
| `valid` | `rack-tip-interference` | **new here**: the same for `checkRack` |
| `valid` | `no-whole-pair-in-range` | **new here**: a limit exists, but no whole pair up to 500 teeth has the ratio |
| `infeasible` | `wheel-teeth-not-whole` | the ratio needs a fraction of a tooth; gives the next pair that works |
| `infeasible` | `wheel-teeth-out-of-range` | **new here**: the wheel would need more than 500 teeth |
| `invalid-input` | `gear-ratio-below-one`, `gear-ratio-not-finite`, and the pair codes of G02 | as named |
| `invalid-input` | `pinion-teeth-not-finite`, `-not-integer`, `-out-of-range` | **new here**: the field is `pinionTeeth`, not z1 |

With interference the contact ratio is withheld as in G03. `checkPair` also returns `classification`, `contactRatio` and `contactClassification`. For a pair the band is measured along the line of action, on the same lengths as in G03, so the two topics always agree on whether there is interference. For a rack, which G03 does not treat, it is measured along a radius.

### 2.5 Run contract (master S2)

`run.ts` wraps `checkPair` as a static run and solves nothing.

## 3. Learning design

Learner text is in `lesson.ts` (Overview, Concepts, Recap), `content.ts` (Solved problems, Assessment) and `view.ts` (Experiment). Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

C1 the interference points; C2 the largest addendum; C3 the fewest teeth in mesh, with a table by ratio and pressure angle; C4 undercutting, the second question; C5 what to change and what it costs. Each has a figure and a quick check whose replies name the slip. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment "How small can the pinion be?"

The plan proposed a choice between a pair mode and a ratio mode. Here the mode belongs to the activity (WD). Nothing moves by itself.

| Task | What the learner does | What appears |
|---|---|---|
| G04-A001 Find the interference point | Guesses what goes wrong first; takes teeth off the pinion; tries 12 and 12 | N1, N2, the tip crossings, a striped stretch past an end, the excess in mm. 15 teeth just clear with 45, 14 do not |
| G04-A002 How few teeth? | Guesses the smallest pinion for 5:2; changes ratio, angle, addendum; tries the rack | The pair, or the reason why there is no whole wheel; the formula's answer behind a button; the rack with its tip line |
| G04-A003 A pair that works | Repairs 12 and 30 teeth, ratio kept | Three repairs, each ticked with its cost; another module does not help; a contact ratio below 1 as a second failure |

**What the drawing shows.** The drawn flank is a true involute outside the base circle and a simple line below it. No undercut tooth is drawn, and the page says so beside the picture. A drawn overlap marks interference, not a cut. A tip past the end has a red ring and the words "too far", so colour is not the only sign. When a real pinion would be undercut by a rack-shaped cutter as high as the wheel’s addendum, the note beside the picture says so.

| State | Learner sentence |
|---|---|
| Clear | "No interference." and "The wheel’s tip circle clears its limit by 0.92 mm." |
| Limit | "The tip passes exactly through the interference point. This is the largest addendum this pair allows." |
| Interference | "Interference. The wheel’s tips reach too far. These teeth would dig in."; the contact ratio is "Not defined" |
| No whole wheel | "15 teeth cannot make 5:2 with a whole wheel. The next pair that works is 16 and 40."; the previous pair stays, labelled. "That works" is said only when the next pair also has a contact ratio above 1 |
| Bad entry | A message at the field; the previous pair stays, labelled |

### 3.3 Solved problems

| ID | Case | Answers |
|---|---|---|
| W1 | m 4, 14 and 35, 20° | largest tip radius 73.83; interference; addendum 3.83 mm; largest contact ratio 2.838 |
| P1 | m 5, 17 and 51, 20° | 133.17; no interference; 5.67 mm |
| W2 | ratio 5:2, 20° | 14.64; 15; pair 16 and 40 |
| P2 | ratio 7:4, 20° | 13.85; 14; pair 16 and 28 |
| W3 | 16 and 48, 20°, rack-shaped cutter | no interference in mesh; 17.10; 18; undercut |
| P3 | 11 and 33, 25°, rack-shaped cutter | no interference in mesh; 11.20; 12; undercut |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Tooth counts are exact. Other tolerances: 0.5 percent or the printed digit for formula results; stated absolute values for lengths `[New; FG-14]`.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | m 3, 13 and 52 | tips of the wheel; 0.47 mm |
| T2 | LO1 | 60 drives 12: does it help to let the small gear drive? | no; base circle of the 12-tooth gear; equal gears: both tips |
| T3 | LO2 | m 5, 14 and 42 | 109.67 mm; 4.67 mm |
| T4 | LO2 | 20 and 20, 14.5° | 0.90 module; both gears |
| T5 | LO3 | ratio 9:4 | 14.42; 15; 16 |
| T6 | LO3 | rack-shaped cutter, 14.5°, 0.8 module | 25.52; 26; undercut, but may still mesh with some wheels |
| T7 | LO4 | five pairs for a ratio of 2:1 | 16 and 32, full depth |
| T8 | LO4 | 13 and 39: which change does not help, and two costs | module; contact ratio; larger gears |

## 4. Interface

2D only; no Plant station in this pass (WD, OG-2). The drawing uses the shared display parts in `src/shared/gears`; no shared part was changed. Every control works by keyboard and is at least 44 by 44 px. The stage has a text alternative. A small gap is printed with as many decimals as its first figure needs, so it never looks like zero. No notebook entry, saved evidence or export exists yet.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py`, never from the application model. All angles below are 20° unless named.

| Fixture | Purpose | Status | Diagnostics | Main expected values |
|---|---|---|---|---|
| G04-T-… (32) | Fewest teeth for eight ratios at 14.5°, 20°, 25° (addendum 1) and 20° (0.8) | `valid` | none | equal gears 23, 13, 9; ratio 5:2 at 20° 14.637, 15, pair 16 and 40 |
| G04-R-… (4) | The same for a rack | `valid` | none | 32, 18 (17.097), 12 |
| G04-L1 | 14/35 at the largest addendum | `valid` | `interference-at-limit` | excess 0; 0.9565 module |
| G04-L2, L3 | 12/30, 14/35 | `valid` | `wheel-tip-interference` | 0.721, 0.174 mm |
| G04-L4, L5 | 16/40, 18/45 | `valid` | none | −0.372, −0.919 mm |
| G04-L6 | 60 drives 12 | `valid` | `wheel-tip-interference` | 0.951 mm; the pinion is gear 2 |
| G04-L7 | 12/12 | `valid` | both tips | 0.105 mm each |
| G04-L8 | 13/14 with addenda 1.2 and 0.8 | `valid` | `pinion-tip-interference` | 0.173 mm |
| G04-I1 | 15 teeth for 5:2 | `infeasible` | `wheel-teeth-not-whole` | 37.5; next 16 and 40 |
| G04-I2 | Pressure angle outside the domain | `invalid-input` | `pressure-angle-out-of-range` | none |
| G04-I3 | Ratio below one | `invalid-input` | `gear-ratio-below-one` | none |

Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.3 and 3.4 are checked against `tests/content-reference.json`.

**Checks still missing:** faculty review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | The reference has several methods, but one author |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-1 (symbols), FG-2 (20° full depth), FG-4 (form of the minimum-teeth formula, and whether 17 or 18 is taught), FG-5 (how much undercutting and profile shift), FG-9 and FG-10 (all numbers and sentences), FG-12 (wording), FG-14 (rounding in answers), FG-15 (the wrong ideas). Open for the owner: OG-2 (no station in this pass), OG-9 (student test), and admission of G04 to the preview build, which rests on the standing delegation only.

**Change log.** 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; mesh and cutting kept apart; three-activity Experiment with a rack; preview build of six sections. After an independent development review the same day: class of a pair measured as in G03; rack tip marked; wording, conditions and replies repaired. That review is not a source review or a faculty approval.
