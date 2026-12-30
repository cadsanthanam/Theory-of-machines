# F05 — Belt geometry and speed ratio

Revision 0.3 | 24 December 2026 | Status: **draft (the Phase A specification of `docs/PARALLEL_AUTHORING.md`, written to the topic template from the chapter plan draft 1.0 and reconciled with its neighbours, with the Phase B lesson manuscript and fixture data drafted; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream draft read: `topics/G01-gear-terminology-ratio/SSOT.md` revision 0.2-draft, on this branch beside the preview-only runtime draft of G01 (file last changed in commit `7cd3ba5`), by another session, not reviewed, not approved | Downstream drafts read: F06 (revision 0.3, on this branch), F07 and F08 (each revision 0.3, on branch `claude/phase-b-balancing`), not approved | Reviewer: pending

Sole topic SSOT for F05. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FB, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. G01's draft is cited by its section numbers; nothing in it is approved, so every use of it here is a candidate edge (2.7). Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f05_reference.py` (output cited as **f05:L*n***, line *n* of `reference/f05_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script or with any other topic's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F05 Belt geometry and speed ratio; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisites | **G01** (as in the starter and `TOPICS.md`), a **learning prerequisite only** (FD-7, plan 7.2): F05 takes from G01 the idea of a signed velocity ratio ω₂/ω₁, driven over driver, with the sign telling the sense of rotation, and the speed of a point on a turning body, v = ω r (G01 2.2, 2.3 items 4 and 5; 2.7 here). F05 imports no G01 function and restates the rule it needs in one sentence (C5). The edge is not approved; no API is frozen |
| Required prior skills (not edges) | Circle geometry: a tangent is at right angles to the radius at its point; arc length = radius × angle in radians; degrees to radians; Pythagoras; rev/min to rad/s |
| Model ownership | F05 owns model `f05-belt-drive` (section 2.7): the geometry of an open and a crossed belt on two pulleys in one plane (belt-line angle, angles of wrap, straight spans, exact length), the short length formula labelled approximate and its difference from the exact length, the centre distance for a given belt length, the velocity ratio with belt thickness and a stated slip, the sense of rotation of the driven pulley, the belt speed, and the path of the belt queried by distance along it. F06 takes the angles of wrap and the thin-belt speed, and F08 asks for the geometry of a belt on two circles; both are candidate edges (2.7) |
| Duration | About 45 minutes: an unmeasured planning figure `[New]`, the manifest's `estimatedMinutes`, to be replaced by a measured one; wave 2 shows "About 45 minutes (an estimate)" in the Overview. The title bar shows no duration, because none is approved (master U2) (5.5-F32) |
| Difficulty | introductory to intermediate (P001, P002, P101, P103 introductory; P003 to P006 and the other items intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved. The plan scopes open and crossed flat-belt drives on two pulleys; stepped (cone) pulleys, quarter-turn drives and idler pulleys are out (FF-1) |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c6` (F05-C1 to F05-C6); Experiment activities F05-A001 to F05-A003; worked and practice problems F05-P001 to F05-P006; assessment items F05-P101 to F05-P108; figures F05-FIG1 to F05-FIG10; fixtures F05-F0 to F05-F33 |

### 1.2 Objectives

LO1 to LO3 are the plan's (6.5 heading 2); LO4 is added by this file for the centre distance of a given belt (5.5-F3).

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the speed and the sense of rotation of the driven pulley of an open or a crossed drive from the pulley diameters, with and without belt thickness and a stated slip | C4, C5 | A001 | P001, P002 (worked); P003, P004 (practice) | P101, P102 | F1, F2, F7, F8, F11, F12, F20, F21, F25, F26, F30 |
| LO2 | Find the angle of wrap on each pulley of an open and of a crossed drive, and say which pulley has the smaller wrap | C1, C2 | A001, A003 | P001, P002 (worked); P003, P004 (practice) | P103, P104 | F0, F1 to F5, F7, F8, F13, F14, F20, F22, F23 |
| LO3 | Calculate the exact belt length of an open and of a crossed drive, and say how far the short formula is from it | C3 | A002, A003 | P001, P002 (worked); P003, P004 (practice) | P105, P106 | F0, F1 to F5, F7, F8, F15, F16, F20, F22, F23, F28 |
| LO4 | Find the centre distance for a belt of given length, approximately by the short formula and exactly by correcting it, and recognise when no centre distance exists because the pulleys would touch | C6 | A003 | P005 (worked); P006 (practice) | P107, P108 | F4, F6, F9, F10, F17, F18, F19, F24, F27, F31 |

Excluded content, and why (all pending FF-1): stepped (cone) pulleys, quarter-turn and other non-parallel drives, idler and jockey pulleys (plan 6.5 heading 5); belt sag, stretch and creep (FE2: "belt sag and stretch left out"); the slip predicted from tensions (F06 owns tensions; the slip here is a given percentage, FE2); a slip given for each pulley separately (5.5-F9); belt tensions, power and the tension ratio (F06); V-belts (F06, FB5); chains (F08). They are excluded because the chapter plan places them out of scope or in another topic; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | A motor driving a machine shaft by a flat belt (plan 6.5 heading 3) |
| Driving question | "Two shafts are 1.2 m apart. How long a belt do you order, how fast does the second shaft turn, and which way?" (plan 6.5 heading 3; catalogue task "Estimate belt length and output speed") |
| Teaching values | One Overview sentence (plan R1, FL4): "The pulley sizes, speeds, belt thickness and slip in this topic are round numbers chosen for teaching. The belt is taken as tight and straight between the pulleys. Its length is measured on the pulley surfaces, as for a thin belt. Its thickness is used only for the speed and for the length of its middle line. The slip is a given percentage, not a prediction." (FF-5, FE2, FE3) |
| Weak-learner scaffolds | One drive met throughout (pulleys of 200 and 500 mm, centres 1.2 m, driver the small pulley at 900 rev/min); the belt drawn as two straight spans and two arcs, coloured and numbered in running order; the tangent drawn at right angles to the radius before any formula; the angle γ found from one right-angled triangle; every angle of wrap shown on the pulley as a shaded sector with its value; the sense of rotation always in words ("the same way as the motor", "the opposite way") and with a curved arrow (FS4, FS5); the Unroll action that lays the belt out against a ruler; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision FD-2) |
| Transfer goal | Belt tension and power (F06) loads this same drive: the wrap on the small pulley, 165.6°, and the belt speed, 9.42 m/s, come from here (plan 7.4). Gear ratios (G01) use the same signed ratio; a chain drive (F08) is a belt with teeth |

Likely misconceptions (plan 6.5 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | The belt covers half of each pulley | C2, A001, P001, P103 feedback |
| M-b | A crossed belt is the same length as an open one | C3, A001, P002, P004, P108 feedback |
| M-c | Slip changes the direction or the pulley sizes instead of the speed | C4, P001, P102 feedback |
| M-d | The larger pulley turns faster | C4, A001, P101 feedback |
| M-e | The short length formula is the exact one | C3, A002, A003, P106 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f05_reference.py` (FF-4). The starter's hand-check (equal radii 0.1 m, centres 0.5 m: length 1.628319 m, wrap π) is kept as fixture F05-F0, recomputed and correct (ch:L171; f05:L199 to L209).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f05-belt-drive`, version 0.1.0 (draft), owner F05. No model dependency (G01 is a learning prerequisite only, 2.7). Kind `swept` (master S2): `solve` computes the geometry, the length or the centre distance, the velocity ratios, the sense and the belt speed; `query(ℓ)` gives the point of the belt at the distance ℓ along it from a fixed start, the piece it lies on, its running direction, and how far each pulley has turned while the belt runs ℓ |
| Geometry | Convention `F-xy-ccw-v1` (FS1): x to the right, y up, anticlockwise positive. The driver pulley's centre is at (0, 0) and the driven pulley's at (C, 0). Both pulleys and the belt lie in the x-y plane. Pulley diameters d₁ (driver) and d₂ (driven); r is the smaller radius and R the larger, whichever pulley it belongs to. The **belt-line angle** γ is the angle between a straight span and the line of centres. Figures F05-FIG1, F05-FIG2 |
| Assumptions | `Idealised` (FE2): a thin, tight belt, straight between the pulleys, touching each pulley on a single arc, of fixed length (no sag, stretch or creep); the geometry is on the pulley radii; for speed, the belt's centre line runs at the radius (d + t)/2 on each pulley; a **total slip** s, given, takes the fraction s off the driven speed (FE2: the slip is not predicted); the pulleys of one drive lie in one plane, so they must not touch: C > R + r for either drive (plan O-11, FM3). Every number is a property of that model with teaching values, not a design (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. One approximate variant, the short length formula, labelled approximate everywhere (FE1), with its difference from the exact length |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form for everything when the centre distance is given (FM2). When the belt length is given, the centre distance is found by a bounded bisection on the closed-form length (2.4, working decision WD-2; an exception to FM2, finding 5.5-F4). `query(ℓ)` evaluates the piece and the point in closed form |
| Boundary | 2.6: pulleys touching or overlapping; a belt too short to fit; equal pulleys; a driver at rest; a crossed belt with the shafts just beyond touching |
| Sampling | 2.8: query coordinate ℓ in metres from 0 to L, endpoints included |
| Verification | Independent references `ch05_reference.py` and `reference/f05_reference.py` (route A closed forms and the bisection; route B a construction with coordinates, the tangent lines found by bisection, the arcs by `atan2`, the sense of the driven pulley from the belt's velocity there, and the centre distance by the secant method; route C a walk along the assembled path as short chords; route D, open drive only, the outline integral of the two pulleys' convex hull; largest disagreements in 5.2). Sections 9 to 13 of the topic-local output (added in revision 0.3) hold the belt on F08's pitch circles, the lesson's intermediate values, the values of the common slips and the speeds in SI. Fixtures 5.1 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (the Experiment preset) |
|---|---|---|---|---|---|
| `drive` | — | `open` or `crossed` | — | the two values | `open` |
| `driverDiameterM` | d₁ | diameter of the driving pulley | m (mm) | 0.01 ≤ d₁ ≤ 3 `[New]` | 0.200 |
| `drivenDiameterM` | d₂ | diameter of the driven pulley | m (mm) | 0.01 ≤ d₂ ≤ 3 `[New]` | 0.500 |
| `given` | — | `centre-distance` (C given, L found) or `belt-length` (L given, C found) | — | the two values | `centre-distance` |
| `centreDistanceM` | C | distance between the shaft centres; present with `centre-distance` only | m (mm) | 0.01 ≤ C ≤ 30 `[New]` | 1.200 |
| `beltLengthM` | L | belt length on the pulley radii; present with `belt-length` only | m | 0.05 ≤ L ≤ 100 `[New]` | (none in the preset) |
| `beltThicknessM` | t | belt thickness, for the speed ratio and the centre-line length | m (mm) | 0 ≤ t ≤ 0.05 `[New]` | 0.005 |
| `slip` | s | total slip between driver and driven pulley, as a fraction | — (%) | 0 ≤ s ≤ 0.2 `[New]` | 0.03 |
| `driverSpeedRadPerS` | ω₁ | angular speed of the driver, anticlockwise positive | rad/s (rev/min with the sense in words) | −2100 ≤ ω₁ ≤ 2100 `[New]` (about ±20 000 rev/min) | 94.2477796076938 (900 rev/min anticlockwise) |

**Cross-field constraints:** exactly one of `centreDistanceM` and `beltLengthM`, matching `given` (`f05.not-valid`); C > R + r, else the run is `infeasible` (`f05.pulleys-overlap`, 2.6); with `belt-length`, L above the shortest belt that fits (the length at C = R + r), else `infeasible` (`f05.belt-too-short`). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the touching band 1 × 10⁻¹² C (and 1 × 10⁻¹² L for the shortest belt); the band 1 × 10⁻¹² L at the joints and ends of the query (2.4); the bisection of 2.4 (bracket and stopping rule).

### 2.3 Inputs of the Experiment presets

The Experiment uses only these committed cases of 2.2 (all with d₁ = 0.200 m, d₂ = 0.500 m, t = 0.005 m, s = 0.03, ω₁ = 900 rev/min anticlockwise):

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | `drive` `open` or `crossed`; Play | C = 1.200 m |
| A002 | Unroll (an action, no parameter) | `open`, C = 1.200 m |
| A003 | C = 1200, 900, 600, 400, 360, 340 mm by steps; in More, `crossed` at 400 mm and "Fit a 3.000 m belt" (`given` `belt-length`, L = 3.000 m) | `open` |

### 2.4 Derivation `[Memory]` (signed, SI)

**The belt-line angle.** Each straight span touches both pulleys, so it is at right angles to both radii at its ends. Draw a line from the centre of the small pulley parallel to the span: with the line of centres it makes a right-angled triangle whose hypotenuse is C. For an **open** belt both pulleys are on the same side of the span, and the short side is R − r; for a **crossed** belt the span passes between the pulleys, and the short side is R + r:

  open: sin γ = (R − r)/C;  crossed: sin γ = (R + r)/C.  (1)

Each span has the length C cos γ (the long side of the triangle).

**The angles of wrap.** The radii at the two ends of an arc are each turned by γ from the perpendicular to the line of centres. For an **open** belt the small pulley's arc lies on the far side from the large pulley and is shortened by 2γ; the large pulley's is lengthened by 2γ:

  open: θ_small = π − 2γ, θ_large = π + 2γ;  crossed: θ = π + 2γ on both pulleys.  (2)

The two open wraps add to 2π. With equal pulleys (open), γ = 0 and each pulley is wrapped exactly half way round, which is the only case in which "the belt covers half of each pulley" holds (M-a). F06's rule FB4 (the pulley with the smaller wrap slips first) is F06's; F05 reports which wrap is smaller (2.7).

**The exact length.** Two spans and two arcs:

  open: L = 2C cos γ + π(R + r) + 2γ(R − r);  crossed: L = 2C cos γ + (π + 2γ)(R + r).  (3)

These are **exact** for the model (FE1, FE2). The crossed length depends on R and r only through R + r. The crossed belt is longer than the open one for the same pulleys and centres (M-b; checked over 140 drives, f05:L257).

**The short formula (approximate).** For centres large compared with the pulleys:

  L ≈ 2C + π(R + r) + (R ∓ r)²/C, minus for open, plus for crossed.  (4)

It is **never longer** than the exact length, and equal to it only for equal pulleys on an open belt (checked over 140 drives, f05:L258, L259), by about (R ∓ r)⁴/(12 C³) when C is large (f05:L260) `[Derived]`. It is exact for equal pulleys on an open belt (f05:L209). For the preset it is 0.02 mm short (open) and 0.74 mm short (crossed); for the crossed belt at 400 mm centres, 26.9 mm short (M-e; ch:L138, L141, L156; f05:L10, L20, L67).

**How the length changes with the centre distance.** Differentiating (3) gives dL/dC = 2 cos γ for both drives (checked numerically, f05:L261): moving the shafts 1 mm apart needs 2 cos γ mm more belt, a little less than 2 mm. So L grows steadily with C, and for each belt longer than the shortest that fits there is exactly one centre distance.

**Centre distance for a given belt length (F05).** With L given:

- *Short formula (approximate).* (4) is a quadratic in C: 2C² − bC + (R ∓ r)² = 0 with b = L − π(R + r); its larger root C ≈ (b + √(b² − 8(R ∓ r)²))/4. It is **never smaller** than the exact centre distance (it is larger except for equal pulleys on an open belt), because the short formula's length is never longer at any C (f05:L72, L108, L114, L121).
- *By hand (exact to the printed digits).* Take the short-formula C, work out the exact length L(C) by (3), and correct once: C + (L − L(C))/(2 cos γ). One correction lands within 0.0001 mm in every case of this topic (f05:L73, L110, L116, L123, L181, L191).
- *In the model (exact).* Bisection on the exact length (3), on the bracket [R + r, (L − π(R + r))/2]. The bracket holds the answer: L(R + r) is the shortest belt that fits, and L(C) − 2C falls steadily towards π(R + r) as C grows (its derivative 2 cos γ − 2 is never positive), so L(C) ≥ 2C + π(R + r) and the length at the upper end is at least L. The search halves the bracket until it no longer shrinks in double precision (at most 200 halvings) and returns the midpoint (WD-2).
- *No centre distance.* If L is not longer than the length at C = R + r, the belt cannot be fitted: `infeasible`, `f05.belt-too-short`. For a crossed belt that shortest belt is 2π(R + r): at C = R + r the spans have shrunk to nothing. The short formula can still give a number here (0.201 m for a 1.2 m open belt on 200 and 300 mm pulleys, f05:L195), smaller than R + r: the short formula does not know the pulleys would overlap (5.5-F11).

**Velocity ratio and sense (consumes G01's idea, 2.7).** The belt does not stretch, so every point of it moves at one speed v. Where it lies on a pulley without slipping, the pulley's rim moves with it: v = |ω₁| ρ₁ = |ω₂| ρ₂, where ρ is the radius of the belt's centre line, (d + t)/2. A total slip s makes the driven pulley turn the fraction s slower. The model takes the whole of s at the driven pulley: the driver does not slip, so the belt's centre line moves at |ω₁|(d₁ + t)/2, and for a thin belt the belt's speed is the driver's rim speed |ω₁| d₁/2. The sense: an open belt runs round both pulleys the same way; a crossed belt runs round them opposite ways. With G01's signed ratio, driven over driver, anticlockwise positive (G01 2.2):

  ω₂/ω₁ = ± (d₁ + t)/(d₂ + t) × (1 − s), plus for open, minus for crossed.  (5)

The thin belt with no slip gives ±d₁/d₂. The smaller pulley always turns faster (M-d); slip changes only the size of ω₂, never its sign or the pulleys (M-c). In G01's words, an open belt behaves like an internal gear pair (both turn the same way, ratio positive) and a crossed belt like an external pair (they turn opposite ways, ratio negative) (plan 7.2 G-1; 5.5-F6). The model reports the four ratios (thin and no slip; with thickness; with slip; with both) so that their differences can be shown side by side.

**Belt speed.** v = |ω₁| d₁/2 on the thin-belt basis (plan 6.5 heading 6), and |ω₁| (d₁ + t)/2 on the belt's centre line. F06 consumes the thin-belt value (2.7). The thin-belt value is the rim speed of the driver; a belt with thickness moves faster along its straight parts, so learner text calls |ω₁| d₁/2 the "rim speed of the driver (the belt speed if the belt were thin)".

**Length along the belt's centre line.** With a thickness t, the belt's centre line lies on radii r + t/2 and R + t/2. For an open belt R − r and γ are unchanged, so the centre-line length is longer by exactly π t (15.7 mm for the preset's 5 mm belt, f05:L11, L263); for a crossed belt R + r grows, γ grows, and the increase is a little more (18.7 mm, f05:L21). This output is offered beside the length on the pulley radii, which is the plan's length (5.5-F8).

**The path, for the query.** The belt runs in this order when the driver turns anticlockwise: **span 1**, from its touching point on the driven pulley to its touching point on the upper side of the driver; the **arc on the driver**, round its far side; **span 2**, back to the driven pulley; and the **arc on the driven pulley**, back to the start. ℓ = 0 is the start of span 1 and ℓ = L the same point once round. A point exactly at a joint belongs to the piece that ends there. A distance within 1 × 10⁻¹² L of a joint, of 0 or of L counts as at it, so that rounding in the last digit of a piece's length cannot change the piece or refuse the end of the belt. When the driver turns clockwise the belt runs the other way; the path and ℓ are kept, and the running direction and the turns reverse sign.

**Exact and approximate** (FE1, FE2): (1), (2), (3), (5), dL/dC, the centre-line length and the bisection's centre distance are **exact for the model**; (4) and its centre distance are **approximate**, with their difference stated every time; the model is **idealised** (2.1 Assumptions).

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (angles to 0.1° in sentences and two decimals in tables; sizes in mm to one decimal, two in tables where a comparison needs it; belt lengths in m to three decimals; shaft speeds in rev/min to one decimal; belt speed in m/s to two decimals). Proposals of this file `[New]`, not FM4 rules (5.5-F12): the difference between two lengths in mm to two decimals below 10 mm and to one decimal from 10 mm; the belt-line angle γ to two decimals wherever it is shown; where a learner adds the parts of a belt, the parts in mm to two decimals (5.5-F17); the velocity ratio ω₂/ω₁ to three decimals (four in written answers), as G01 2.2 does; the slip in percent to one decimal; angles of wrap also in rad to three decimals where a formula uses them.

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `beltLineAngleRad` γ | (1) | rad (degrees) | valid |
| `wrapDriverRad`, `wrapDrivenRad` | (2), on the pulley each belongs to | rad (degrees) | valid |
| `wrapSmallerRad`, `smallerWrapPulley` | the smaller of the two, and `driver`, `driven` or `equal` | rad (degrees); — | valid |
| `spanLengthM` | C cos γ, each span | m | valid |
| `arcDriverM`, `arcDrivenM` | radius × wrap | m | valid |
| `beltLengthM` L | (3) with C given; the input with L given | m | valid |
| `centreDistanceM` C | the input with C given; the bisection of 2.4 with L given | m (mm) | valid |
| `shortFormulaLengthM`, `shortFormulaShortfallM` | (4) at C; exact − short | m; m (mm) | valid; labelled approximate |
| `shortFormulaCentreDistanceM`, `shortFormulaCentreExcessM` | the root of 2.4 with L given; short − exact | m (mm) | present with `belt-length` and a valid run |
| `shortestBeltM` | the length at C = R + r | m | present with `belt-length` |
| `sinBeltLineAngle`, `halfRimsM`, `extraArcM`, `shortFormulaLastTermM` | the terms of (1), (3) and (4) at C, for the printed working: (R ∓ r)/C, π(R + r), 2γ times (R ∓ r), and (R ∓ r)²/C, minus for open, plus for crossed (5.5-F37) | —; m; m; m | valid |
| `handCorrection` | the one correction by hand of 2.4 at the short formula's C: `bM`, `rootTermM2` = 8(R ∓ r)², and there the exact `beltLengthM`, `beltLineAngleRad`, `twiceCosine`, `excessM`, `moveM` (5.5-F37) | m, m², rad, — | present with `belt-length` and a valid run |
| `centreLineLengthM` | (3) on radii + t/2 | m | valid; absent for a crossed belt with C ≤ R + r + t (within the touching band), where that line does not fit (5.5-F25) |
| `velocityRatio.thinNoSlip`, `.withThickness`, `.withSlip`, `.withBoth` | (5) with (t, s) = (0, 0), (t, 0), (0, s), (t, s) | — | valid |
| `drivenSpeedRadPerS` ω₂ | `velocityRatio.withBoth` × ω₁ | rad/s (rev/min with the sense in words) | valid |
| `drivenSense` | `same` (open) or `opposite` (crossed); `at-rest` when ω₁ = 0 | — | valid |
| `beltSpeedMPerS`, `beltSpeedCentreLineMPerS` | |ω₁| d₁/2; |ω₁|(d₁ + t)/2 (the first is the driver's rim speed, the belt speed if the belt were thin) | m/s | valid |
| `tangentPoints`, `centres` | the four touching points in running order; (0, 0) and (C, 0) | m | valid (for drawing only) |
| `diagnostics` | `f05.equal-pulleys` when d₁ = d₂ | — | informative |
| query `piece`, `pointM`, `runningDirection` at ℓ | 2.4 The path | —; m; unit vector | 0 ≤ ℓ ≤ L |
| query `driverTurnRad`, `drivenTurnRad`, `timeS` at ℓ | ℓ/(d₁/2) with the sign of ω₁; `velocityRatio.withBoth` × that; |driverTurn|/|ω₁| (5.5-F24) | rad; s | `timeS` `unsupported` (`f05.at-rest`) when ω₁ = 0, the two turns then 0 |

No signed value is shown to the learner: speeds are sizes with "anticlockwise", "clockwise", "the same way as the driver" or "the opposite way" in words (FS4, FS5); the signed ratio is in More and in Solved problems (FS4).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) r, R; with C given, the touching test (C ≤ R + r within the band gives `infeasible`). (iii) With L given: the shortest belt; L not above it gives `infeasible`; otherwise the bisection for C and the short-formula root. (iv) γ, wraps, spans, arcs, L, the short formula, the centre-line length. (v) The four ratios, ω₂, the sense, the belt speeds. (vi) Tangent points. There is no branch other than open or crossed and no event; the only iteration is the bounded bisection of (iii).

**State sentences** (FS4, FS5; the sense in words and by an arrow, never by colour alone, U6):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Open drive | `open`, valid | `valid` | "Open belt: both pulleys turn the same way. The small pulley is wrapped {θ_small}°, the large one {θ_large}°. The belt is {L} m long." |
| Crossed drive | `crossed`, valid | `valid` | "Crossed belt: the pulleys turn opposite ways. Both are wrapped {θ}°. The belt is {L} m long." |
| Speed | ω₁ ≠ 0 | `valid` | "The driven pulley turns at {n₂} rev/min {anticlockwise / clockwise}, {the same way as / the opposite way to} the driver." |
| Driver at rest | ω₁ = 0 | `valid`; query time `unsupported` `f05.at-rest` | "The driver is not turning, so nothing turns. The belt's shape and length are the same." |
| Equal pulleys | d₁ = d₂ | `valid`, diagnostic `f05.equal-pulleys` | open: "Equal pulleys: the two straight parts are parallel, each pulley is wrapped exactly half way round, and, with no slip, both turn at the same speed. Here the short formula is exact." crossed: "Equal pulleys: with no slip, both turn at the same speed, opposite ways." (5.5-F26) |
| Short formula | always shown in More | `valid` | "The short formula gives {L_s} m, {difference} mm short of the exact length." |
| Centre distance found | `belt-length`, valid | `valid` | "A {L} m belt fits with the shafts {C} mm apart. The short formula says {C_s} mm, {difference} mm too far." |

**Infeasible states (FM3: no belt is drawn; the pulleys stay drawn):**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Pulleys touch or overlap | C ≤ R + r (within 1 × 10⁻¹² C), either drive | `infeasible`, `f05.pulleys-overlap` | "The pulleys would touch. Move the shafts apart: they must be more than {R + r} mm apart." (FM3) |
| Belt too short | `belt-length` and L ≤ the shortest belt (within 1 × 10⁻¹² L) | `infeasible`, `f05.belt-too-short` | "This belt is too short. Even with the pulleys touching, a {drive} belt needs more than {L_min} m." |

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Size not positive | d₁, d₂, C or L ≤ 0 | `invalid-input`, `f05.size-not-positive` | "A pulley size and the distance between the shafts must be more than zero." |
| Outside the range | any other value outside 2.2 (including t < 0, s < 0, s > 0.2) | `invalid-input`, `f05.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key; both or neither of `centreDistanceM` and `beltLengthM`, or the one that does not match `given`; an unknown `drive` or `given` | `invalid-input`, `f05.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside the belt | ℓ < 0 or ℓ > L (beyond the band of 2.4); any query of an infeasible run | query `unsupported` (the run stays as it was), `f05.position-out-of-range`; `f05.no-belt` | Not reachable by a learner: "That point is not on this belt." |
| Query distance not a number | non-finite ℓ | query `invalid-input`, `f05.not-valid` | Export and tests only: "Enter a number for the distance along the belt." |
| Another model's snapshot | topic, model, version, schema version or convention differs, the solver configuration is not `{}`, or the snapshot has another key | `unsupported`, `f05.unsupported-snapshot` | "This is not a run of this model." |

**One code per refusal**, in this order: `f05.not-valid`, `f05.size-not-positive`, `f05.out-of-range`; then `f05.pulleys-overlap` or `f05.belt-too-short`. A query of an invalid or unsupported run returns the run's status and diagnostics.

With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). An infeasible run is a run: it is exported with its status and reason, and the stage keeps the pulleys drawn without a belt.

### 2.7 What F05 owns, what it offers, and what it consumes (candidate, not frozen)

F05 owns exactly these equations (master P2; plan FM1 "open/crossed tangent geometry and ideal/specified slip ratio"):

1. The belt-line angle (1), the angles of wrap (2), the spans and arcs, and the exact length (3) of an open and a crossed belt; the touching boundary C > R + r.
2. The short formula (4), labelled approximate, with its difference from (3).
3. The centre distance for a given length: the bisection, the short-formula root, the shortest belt and the belt-too-short state.
4. The velocity ratio (5) with thickness and a stated slip, the sense of the driven pulley, and the belt speed.
5. The centre-line length of a belt of thickness t.
6. The belt path in running order and its query by distance.

What F05 offers downstream (candidate edges, each to be approved at the start of the consumer's cycle, master Q3):

| To | What | From F05 | Note |
|---|---|---|---|
| F06 (draft revision 0.3; its 1.1, 2.7 and 5.5-F13) | The angle of wrap on each pulley in radians (`wrapDriverRad`, `wrapDrivenRad`), the smaller wrap and which pulley has it (`wrapSmallerRad`, `smallerWrapPulley`, `equal` for a crossed or an equal-pulley drive); the belt speed on the **thin-belt basis**, `beltSpeedMPerS` = |ω₁| d₁/2 (9.42477796076938 m/s for the preset, f05:L15), not the centre-line speed; the drive kind; the running order of the spans: span 1 runs **onto** the driver when the driver turns anticlockwise, and span 2 does when it turns clockwise. The whole given slip is at the driven pulley (2.4), so a consumer does not apply it again to v | items 1, 4, 6 | **Confirmed** as F06 states it: F06 takes the thin-belt speed, as the plan does, and the centre-line speed (9.66039740978861 m/s) stays an extra output. F06 owns the tension ratio e^(μθ), the tight and slack sides and power (plan FM1, FD-5; F07 2.7 and its finding 5.5-F10 agree). F05 does **not** decide which span is tight or which pulley slips first (FB4 is F06's) |
| F07 (draft revision 0.3, on branch `claude/phase-b-balancing`) | Nothing. F07's band brake takes its angle of wrap as its own input, and its tension ratio from F06 | — | Read for this file only; F05 offers F07 the convention "angle of wrap in radians in formulas, degrees on screen" (FL1), nothing else |
| F08 (draft revision 0.3, on branch `claude/phase-b-balancing`; its 2.7, WD-4, 5.5-F2 and 5.5-F24) | A thin open belt on F08's two pitch circles: its exact length at a centre distance, its tangent points (to draw the chain's straight runs), and the centre distance for a belt of a given length: the entry `beltGeometry` below | items 1, 3 | **Adopted** as a candidate, display-only edge (5.5-F19). Checked: 90.9155442151827 pitches at 500 mm and 508.655659682 mm for 92 links, as F08 quotes them (f05:L404 to L430; ch:L236, L237). The 508.7 mm is a **centre distance**, not a length, so F08 needs both directions. Where no belt fits, F08 omits the comparison (f05:L440 to L442) |

**The geometry entry (candidate, not frozen).** `beltGeometry({ drive, driverDiameterM, drivenDiameterM, given, centreDistanceM | beltLengthM })` evaluates items 1 and 3 with no thickness, slip or speed, and is the function `solve` itself uses for its geometry (one owner, one equation set, master P2). It takes exactly those keys and returns `status`, `code` (null when valid) and `diagnostics` (empty when valid; otherwise the one sentence and its fields) and, when valid, `beltLineAngleRad`, `wrapDriverRad`, `wrapDrivenRad`, `spanLengthM`, `arcDriverM`, `arcDrivenM`, `beltLengthM`, `centreDistanceM`, `tangentPoints` (the start and end of span 1, then of span 2, in the running order of an anticlockwise driver) and `centres`; with `belt-length` also `shortestBeltM`, the short-formula root `shortFormulaCentreDistanceM`, labelled approximate, and `shortFormulaCentreExcessM` (root minus exact). With `f05.belt-too-short` it returns `shortestBeltM` too, as F05-F18, F19, F27 and F33 ask (5.5-F28). Domain `[New]`: d from 0.01 to 5 m, C from 0.01 to 30 m, L from 0.05 to 500 m, wider than 2.2 so that every F08 pitch circle (to 4.775 m) and chain (to 400 m) fits (f05:L439). Statuses and codes as 2.6. The frame is `F-xy-ccw-v1` with the driver at the origin, the same as F08's. F05's open spans are tilted by γ (5.97° at F08's 509.2 mm, f05:L435), while F08's A001 takes its strand parallel to the line of centres; the runs F08 draws in A003 carry F05's tilt.

F05 consumes (a learning edge only, FD-7):

| From | What | F05 uses it for | Gap found (5.5) |
|---|---|---|---|
| G01 (draft revision 0.2-draft, on this branch, with a preview-only runtime draft) | The signed velocity ratio ω₂/ω₁, driven over driver, anticlockwise positive, always written in full (G01 2.2, its working decision FG-1); the sign rule, negative when the shafts turn opposite ways (external pair), positive when they turn the same way (internal pair) (G01 2.3 item 4); the speed of a point on a turning body, v = ω r, and the pitch-line speed |ω₁| r₁ as a size (G01 1, 2.3 item 5); rev/min to one decimal and the ratio to three (G01 2.2) | (5), C4, C5, the sentence of the open and crossed analogy, the rounding of the ratio | G01's name, in its specification and in its learner text, is "velocity ratio", while the plan and this topic's title say "speed ratio" (5.5-F5, F21); G01 now has a model API, which F05 does not use (5.5-F21); G01's convention ID `G-xy-ccw-v1` and this family's `F-xy-ccw-v1` describe the same frame (5.5-F6); G01's draft lists no downstream topic outside Gears (5.5-F7). G01's gear ratio G (larger tooth count over smaller, unsigned) is not used. G01 uses φ for the pressure angle; F05 uses no φ (plan G-5) |

F05 does **not** own: tensions, the tension ratio, power, centrifugal tension and the slip that tensions would cause (F06); gears and tooth counts (G01); chains (F08). F05 imports no function from G01.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, ℓSI)`, the geometry entry `beltGeometry` above, and `shortFormulaCentreDistance(drive, d₁, d₂, L)`, the root of the short formula turned round: it answers also for a belt too short to fit, and gives null when there is no real root (5.5-F37). Snapshot: topicId `F05`, modelId `f05-belt-drive`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-xy-ccw-v1`, solverConfig `{}`.

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Distance ℓ along the belt in metres from the start of span 1, [0, L], endpoints included (f05:L265 to L281). Every displayed or exported point of the belt, and every turn of a pulley, is an exact closed-form query |
| Infeasible runs | No belt: every query is `unsupported` (`f05.no-belt`) |
| Display | The belt is drawn from `tangentPoints`, `centres` and the radii; the Unroll of A002 lays the four pieces out from ℓ = 0 to L in running order; Play moves a mark along the belt and turns both pulleys by the query's `driverTurnRad` and `drivenTurnRad`, so a slipping driven pulley visibly falls behind the belt. Play runs one belt length in 6 s of screen time `[New]`, with "Slowed down" shown; the rate is not a model quantity. Nothing is interpolated or computed by the renderer (master U7) |
| Cursor | The cursor is not a parameter (master S3). It follows playback and a scrubber in More (exact entry, steps of 1/100 of L). A new committed case resets the cursor to 0. The joints between the pieces are marked |
| Export grid | 100 equal intervals from 0 to L, both ends included (preset open: steps of 0.0351833195806498 m, f05:L273), plus the cursor row |
| Convergence | The bisection for C stops when the bracket no longer shrinks in double precision; it agrees with the secant method on route B to 6.5 × 10⁻¹⁶ (5.2). No other numerical method runs in the model |

## 3. Teaching content and experiment design

The learner wording of this section is written out in `draft/content.md` (Phase B draft, content version 0.1-draft), under these block IDs: `F05-intro.question`, `.paragraphs`, `.guess`, `.figure`, `.prior`, `.scope`, `.symbols`, `.outcomes`; `F05-C1` to `F05-C6`; `F05-experiment.entry`; `F05-A001` to `F05-A003`; `F05-P001` to `F05-P006`; `F05-assessment.rules`; `F05-P101` to `F05-P108`; `F05-summary.ideas`, `.formulas`, `.mistakes`, `.limits`, `.recall`, `.next`, `.glossary`. The equations, states, rules and numbers stay specified here; where the manuscript and this section differ, this section governs.

### 3.1 Overview (route `intro`)

- **Application and question.** The motor and machine shaft joined by a flat belt, and the driving question (1.3). Figure F05-FIG1 (original, procedural): the preset drive in its plane, belt open, the motor pulley on the left labelled "driver", the machine pulley on the right labelled "driven", the centre distance marked "1.2 m".
- **Prerequisite refresher.** Two sentences and one link: "In Gear terminology and ratio you wrote the velocity ratio as ω₂/ω₁, driven over driver, with a minus sign when the two shafts turn opposite ways. A belt does the same job as a pair of gears, but the shafts can be far apart. Here the same ratio is also called the speed ratio."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes (an estimate)", a planning figure `[New]`, until a measured one exists (1.1).
- **Teaching values.** The sentences of 1.3.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure). Numbers are the preset's (f05 lines given).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F05-C1 | Where the belt leaves the pulley | "The straight part of the belt just touches each pulley, so it is at right angles to the radius where it touches. Slide that span across to the small pulley's centre and you get a right-angled triangle: its long side is the centre distance C, its short side is R − r for an open belt and R + r for a crossed one. Its angle γ, the belt-line angle, fixes everything else. For the preset open belt γ = 7.18°; crossed, 16.96°." (ch:L137, L140; f05:L7, L17) | F05-FIG2: the triangle drawn on the drive, open and crossed side by side | — | "Which belt leaves the pulleys at a steeper angle, open or crossed?" |
| F05-C2 | How much of each pulley the belt covers | "An open belt covers less than half of the small pulley and more than half of the large one: π − 2γ and π + 2γ. The preset small pulley is wrapped 165.6°, the large one 194.4°. A crossed belt covers more than half of both: π + 2γ, 213.9° on each." (ch:L137, L140; f05:L8, L18) | F05-FIG3: each wrap as a shaded sector with its angle | M-a | "Does the belt cover half of each pulley?" |
| F05-C3 | How long the belt is | "Add the two straight spans and the two arcs. The preset open belt: two spans of 1190.59 mm and arcs of 289.09 mm and 848.06 mm make 3518.33 mm, that is 3.518 m. The crossed belt is 84.1 mm longer. The short formula 2C + π(R + r) + (R ∓ r)²/C is only approximate: here it is 0.02 mm short (open) and 0.74 mm short (crossed), but for a crossed belt with the shafts close together it can be centimetres short. The middle line of an open belt of thickness t is π t longer than the length on the pulleys: 3.534 m for the preset's 5 mm belt." (ch:L138, L141, L142, L156; f05:L9, L10, L11, L20, L26, L67, L446) | F05-FIG4: the belt unrolled against a ruler, its four pieces coloured | M-b, M-e | "Is a crossed belt longer, shorter or the same as an open one?" |
| F05-C4 | How fast the driven pulley turns | "The belt moves at one speed all round, and, for a thin belt with no slip, each pulley's rim moves with it. So the small pulley turns faster: ω₂/ω₁ = d₁/d₂. The preset's 900 rev/min motor turns the machine at 360.0 rev/min. A thick belt runs on a slightly bigger circle, (d + t), giving 365.3 rev/min; a 3 % slip takes 3 % off, 349.2 rev/min; both together, 354.4 rev/min." (ch:L143; f05:L13, L14) | F05-FIG5: the belt speed arrow on both rims, the same length (thin belt, no slip) | M-c, M-d | "Which pulley turns faster, the large one or the small one?" |
| F05-C5 | Which way it turns | "An open belt runs round both pulleys the same way, so they turn the same way. A crossed belt runs round them opposite ways. With the sign of Gear terminology and ratio: ω₂/ω₁ is positive for an open belt, like an internal gear pair, and negative for a crossed belt, like two external gears in mesh." (ch:L144; f05:L15, L25) | F05-FIG6: the two drives with curved arrows | — | "The motor turns anticlockwise. Which way does the machine pulley turn with a crossed belt?" |
| F05-C6 | Fitting a belt you can buy | "Belts come in set lengths, so you often know L and need C. The short formula turns into a quadratic for C. To be exact, work out the true length at that C and correct once: moving the shafts apart by 1 mm uses 2 cos γ mm more belt. A belt shorter than the one that fits with the pulleys touching cannot be used at all. That shortest belt is the exact length with C = R + r." (f05:L69 to L74, L261) | F05-FIG7: the large pulley moved along the line of centres | — | "Moving the shafts 10 mm apart: how much longer must the belt be?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next (X1, V2); the activity choice is one selector (A001 Open or crossed, A002 Measure the belt, A003 Move the shafts closer) and is outside the five-control count, as in F01 to F04. Entry (FA4): the open drive at rest, both pulleys and the belt drawn, no numbers, one instruction sentence; justified value on entry: none. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F05-A001) | Open or crossed | "Switch the belt between open and crossed, then press Play." | Open / Crossed (one two-way choice); Play; Reset this; More. Next is in the activity selector row | After both have been played: "Open: both pulleys turn the same way, and the small one is wrapped 165.6°. Crossed: they turn opposite ways, and both are wrapped 213.9°." (plan; ch:L137, L140, L144; f05:L8, L18) | γ and the two wrap formulas; ω₂/ω₁ signed; the four speeds 360.0, 365.3, 349.2 and 354.4 rev/min with the sense in words (f05:L14, L24); the driver's rim speed 9.42 m/s (the belt speed if the belt were thin) |
| 2 (F05-A002) | Measure the belt | "Press Unroll and read the belt against the ruler." | Unroll (action: the two spans and two arcs are laid out in a line in running order); Reset this; More; Next | "Two straight parts of 1.191 m and two curved parts make 3.518 m of belt." (plan, with its words "spans" and "arcs" put in the lesson's words; ch:L138; f05:L31 to L34) | The exact formula term by term; the short formula and its 0.02 mm error; the centre-line length of the 5 mm belt, 3.534 m, which is π t = 15.7 mm more (f05:L11) |
| 3 (F05-A003) | Move the shafts closer | "Slide the large pulley toward the small one." | Centre distance by steps (1200, 900, 600, 400, 360, 340 mm); Reset this; More; Next | "The closer the shafts, the less the open belt wraps the small pulley. At 400 mm it wraps only 136.0°." (plan, with "open" added, 5.5-F38; ch:L149; f05:L53) At 340 mm: the overlap sentence of 2.6 | The table of centre distances (f05:L36 to L62); the crossed belt at 400 mm, 302.1° and 2.233 m, the short formula 26.9 mm short (f05:L63 to L67); "Fit a 3.000 m belt": 938.2 mm, short formula 938.23 mm (f05:L69 to L74) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F05-A001 | LO1, LO2 | Preset open drive at rest (the entry) | Explored after Play has run with both open and crossed; no score (X7) | The state sentences; the observation sentence | P001 to P004, P101 to P104 |
| F05-A002 | LO3 | Preset open drive | Explored after Unroll has finished once | The observation sentence | P001, P002, P105, P106 |
| F05-A003 | LO2, LO3, LO4 | Preset open drive at 1200 mm | Explored after three different centre distances, one of them 400 mm or less | The observation sentence; the overlap sentence at 340 mm | P005, P006, P103, P107, P108 |

Arrows and marks (FA1 to FA3): no forces are drawn in F05. The belt speed (thin belt) is one arrow on each rim at the same scale, printed as a bar marked "5 m/s" `[New]`; the senses are curved arrows with their words (FS5); each wrap is a shaded sector with its angle; the span 1 to arc order is numbered. Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("same way", "opposite way"; "more", "less", "the same"), never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Velocity ratio and sense, with thickness and slip | P001 (c), P002 (c) | P003, P004 |
| M2 Belt-line angle and angles of wrap | P001 (a), P002 (a) | P003, P004 |
| M3 Exact length and the short formula's error | P001 (b), P002 (b) | P003, P004 |
| M4 Centre distance for a given belt, and the belt that is too short | P005 | P006 |

Mapping to the chapter plan's case names: P001 = plan F05-W1, P002 = F05-W2, P003 = F05-P1, P004 = F05-P2. P005 and P006 are new in this file; P001 adds the centre-line length to part (b); P004 adds the length difference. All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, the drive drawn with the triangle of C1, the principle, substitutions with units, the result with its label (exact or approximate) and its meaning, revealed step by step. The answer fields are listed in `draft/content.md`; P001's 0.02 mm and P003's 0.06 mm short-formula errors are shown, not asked (WD-8). Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 opens A001 (open) and P002 opens A001 (crossed), at the route `/#/lab/F05/experiment`; the others have no lab link (FD-2). P005 has none because the lab's only fitting case is a 3.000 m belt (A003), not P005's 3.200 m; revision 0.3 as first written named A003 for it. Answers are checked with the rule of 3.6.

**F05-P001 (worked; M2, M3, M1).** A motor pulley of 200 mm diameter drives a machine pulley of 500 mm by an open flat belt; the shafts are 1.2 m apart; the motor turns at 900 rev/min anticlockwise. (a) Find the belt-line angle and the angle of wrap on each pulley. (b) Find the exact belt length and how far the short formula is from it; the belt is 5 mm thick: how long is its centre line? (c) How fast and which way does the machine pulley turn, for a thin belt with no slip, for the 5 mm belt, for 3 % slip, and for both?
1. r = 0.100 m, R = 0.250 m. Open: sin γ = (R − r)/C = 0.150/1.2, **γ = 7.18°** (0.1253 rad).
2. Small pulley (the motor's): π − 2γ = **165.6°** (2.891 rad); large pulley: π + 2γ = **194.4°**. They add to 360°.
3. Each span C cos γ = 1190.59 mm; arcs 100 × 2.89094 = 289.09 mm and 250 × 3.39225 = 848.06 mm. L = 2 × 1190.59 + 289.09 + 848.06 = 3518.33 mm = **3.518 m** (exact).
4. Short formula 2 × 1.2 + π × 0.35 + 0.150²/1.2 = 3.518 m (approximate), **0.02 mm** short: good enough here. The centre line of a 5 mm belt is π × 5 = 15.7 mm longer: **3.534 m**.
5. ω₂/ω₁ = d₁/d₂ = 0.200/0.500 = 0.400: **360.0 rev/min**. With thickness (200 + 5)/(500 + 5): 365.347, so **365.3 rev/min**; with 3 % slip 360.0 × 0.97 = **349.2 rev/min**; both: **354.4 rev/min**. Open belt: **anticlockwise, the same way as the motor**. Rim speed of the motor pulley π × 0.200 × 900/60 = **9.42 m/s** (the belt speed if the belt were thin).
(ch:L136 to L138, L143, L144; f05:L6 to L15.)

**F05-P002 (worked; M2, M3, M1).** Pulleys of 200 mm (driver, 900 rev/min anticlockwise) and 500 mm, shafts 1.2 m apart, with a crossed belt 5 mm thick that slips 3 %; the open belt on the same pulleys and shafts is 3518.332 mm long. (a) Find γ and the wraps. (b) Find the exact length, the short formula's error, and how much longer than the open belt it is. (c) Which way does the machine turn, and how fast with the 5 mm belt and 3 % slip?
1. Crossed: sin γ = (R + r)/C = 0.350/1.2, **γ = 16.96°**.
2. Both pulleys: π + 2γ = **213.9°** (3.73353 rad), 48.3° more on the small pulley than the open belt.
3. Spans 1147.82 mm each; arcs together 3.73353 × 350 = 1306.74 mm; L = 2 × 1147.82 + 1306.74 = 3602.38 mm = **3.602 m** (exact), **84.1 mm** longer than open. Short formula 3.602 m, **0.74 mm** short.
4. The speeds have the same sizes as in P001 (354.4 rev/min with both), but a crossed belt reverses the sense: **clockwise, the opposite way to the motor**; ω₂/ω₁ = −0.3938 (four decimals in a written answer, 2.5).
(ch:L139 to L144; f05:L16 to L26.)

**F05-P003 (practice; M1, M2, M3).** Open belt; pulleys 150 mm (driver, 1440 rev/min) and 450 mm; centres 900 mm; belt 6 mm thick; 2 % slip. Find γ, both wraps, the exact length, and the driven speed thin with no slip, with thickness, with slip and with both; find the driver's rim speed (the belt speed if the belt were thin).
Hints: (1) "Open belt: sin γ = (R − r)/C; small pulley 180° − 2γ." (2) "Speed: n₂ = n₁ (d₁ + t)/(d₂ + t)(1 − s)."
Solution: **γ = 9.59°**; wraps **160.8°** and **199.2°**; **L = 2.768 m** (short formula 0.06 mm short). Speeds **480.0**, **492.6**, **470.4**, **482.8 rev/min**, the same way as the driver; driver's rim speed **11.31 m/s** (ch:L159 to L162; f05:L79 to L88).

**F05-P004 (practice; M1, M2, M3).** Crossed belt; pulleys 300 mm (driver, 240 rev/min) and 600 mm; centres 1.5 m; belt 8 mm thick; 4 % slip. Find γ, the wrap, the exact length and the four driven speeds; then the wraps and length of an open belt on the same pulleys, and the difference in length.
Hints: (1) "Crossed: sin γ = (R + r)/C, and both wraps are 180° + 2γ." (2) "The open belt uses R − r instead."
Solution: **γ = 17.46°**; wrap **214.9°** on both; **L = 4.550 m**; speeds **120.0**, **121.6**, **115.2**, **116.7 rev/min**, the opposite way to the driver. Open: wraps **168.5°** and **191.5°**, **4.429 m**; the crossed belt is **121.0 mm** longer (ch:L163 to L169; f05:L90 to L104).

**F05-P005 (worked, new; M4).** The preset pulleys (200 and 500 mm) are to take a stock belt 3.200 m long. (a) Open belt: how far apart must the shafts be? Find it by the short formula, then correct it to the exact value. What is the shortest belt that fits at all? (b) The same belt crossed.
1. Shortest open belt: with the pulleys touching, C = R + r = 350 mm, sin γ = 150/350, γ = 25.377° (0.44291 rad); straight parts 2 × 316.23 mm, curves 1099.56 + 132.87 mm; L = 1864.89 mm = **1.865 m** (f05 section 14); 3.200 m is longer, so it fits.
2. Short formula: b = L − π(R + r) = 3.200 − 1.09956 = 2.10044 m; C = (b + √(b² − 8(R − r)²))/4 = **1039.40 mm** (approximate).
3. Exact length at 1039.40 mm by (3): 3.20004 m, 0.04 mm too long. There γ = 8.30° and 2 cos γ = 1.979, so move in by 0.0378/1.979 = 0.019 mm: **C = 1039.38 mm** (exact; the model's bisection gives the same). The small pulley is wrapped **163.4°**.
4. Crossed: the shortest belt is 2π(R + r) = **2.199 m**. Short formula 988.24 mm; the exact length there is 3.20135 m, 1.35 mm too long; 2 cos γ = 1.870, so move in by 0.72 mm: **C = 987.52 mm**, wrap **221.5°**.
Figures: F05-FIG8 (P001), F05-FIG9 (P002), F05-FIG10 (P005).
(f05:L106 to L117.)

**F05-P006 (practice, new; M4).** A crossed belt 3.000 m long joins pulleys of 250 and 350 mm. Find the centre distance by the short formula and exactly. What is the shortest crossed belt for these pulleys?
Hints: (1) "Short formula: 2C² − bC + (R + r)² = 0 with b = L − π(R + r); take the larger root." (2) "Check the exact length there and correct by (L − L(C))/(2 cos γ)."
Solution: short formula **983.0 mm**; exact **982.6 mm**; shortest belt 2π × 0.3 = **1.885 m** (f05:L119 to L125).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; rotation of parameter sets is left to faculty, FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f05_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F05-P101 | LO1 | "A 120 mm motor pulley turning at 1450 rev/min drives a 360 mm pulley by an open belt (thin, no slip). How fast does the driven pulley turn, and which way?" | 483.3 rev/min; the same way as the motor (f05:L134, L135) | (1) "The rims move at the belt's speed: n₁ d₁ = n₂ d₂." (2) "An open belt keeps the sense." | If 4350: "The larger pulley turns slower, not faster: multiply by d₁/d₂, which is less than 1." (f05:L136) If "opposite": "Only a crossed belt reverses the sense." |
| F05-P102 | LO1 | "A 250 mm pulley at 600 rev/min drives a 400 mm pulley by a crossed belt 6 mm thick, with 2 % slip. Find the driven speed and its sense." | 370.8 rev/min, the opposite way (f05:L145, L146) | (1) "Add the thickness to both diameters." (2) "Then take 2 % off: multiply by 0.98." | If 376.3: "Add the thickness to both pulleys, not only the driver." If 385.9: "Slip makes the driven pulley slower: multiply by 0.98, not 1.02." If 367.5: "You left out the belt's thickness." If 378.3: "You left out the slip." (f05:L145, L147) |
| F05-P103 | LO2 | "Open belt: pulleys of 180 and 540 mm diameter, shafts 1.0 m apart. (a) On which pulley is the angle of wrap smaller? (b) What is that angle?" | (a) the 180 mm pulley (a choice); (b) 159.3° (2.780 rad) (f05:L150) | (1) "sin γ = (R − r)/C, with radii." (2) "On an open drive one wrap is 180° − 2γ and the other is 180° + 2γ." | If 137.8°: "Use the radii, 90 and 270 mm, not the diameters." If 200.7°: "That is the large pulley's wrap; the small one has 180° − 2γ." If (a) the 540 mm pulley: "The belt covers more than half of the larger pulley." If 180°: "The belt covers half of each pulley only when the pulleys are equal." (f05:L153) |
| F05-P104 | LO2 | "Crossed belt: pulleys of 160 and 400 mm diameter, shafts 0.8 m apart. What angle of each pulley does the belt cover?" | 221.0° on both (3.857 rad) (f05:L156) | (1) "Crossed: sin γ = (R + r)/C." (2) "Both wraps are 180° + 2γ." | If 162.7°: "For a crossed belt use R + r, not R − r." If 139.0°: "A crossed belt covers more than half of each pulley: 180° + 2γ." (f05:L159) |
| F05-P105 | LO3 | "Open belt: pulleys of 240 and 600 mm diameter, shafts 1.5 m apart. Find the exact belt length." | 4.341 m (f05:L164) | (1) "Two spans C cos γ, plus π(R + r), plus 2γ(R − r) with γ in radians." (2) "sin γ = (R − r)/C." | If 4.298 m: "Add the extra 2γ(R − r): the large pulley's arc is longer than half its rim." If 5.661 m: "Use radii in π(R + r), not diameters." (f05:L165) The short formula's 4.341 m is accepted: here it is only 0.03 mm short (5.5-F13) |
| F05-P106 | LO3 | "Crossed belt: pulleys of 300 and 500 mm diameter, shafts only 0.5 m apart. Find the exact length, and say by how many millimetres the short formula misses it." | 2.598 m; 21.8 mm short (f05:L170) | (1) "sin γ = (R + r)/C = 0.8." (2) "Short formula: 2C + π(R + r) + (R + r)²/C." | If 2.577 m for the exact length: "That is the short formula. With the shafts this close it is well short." If 321.8 mm: "For a crossed belt the last term of the short formula has (R + r)², not (R − r)²." (f05:L170, L176) |
| F05-P107 | LO4 | "An open belt 3.000 m long joins pulleys of 200 and 400 mm diameter. How far apart must the shafts be?" | 1023.9 mm (f05:L179) | (1) "Short formula: 2C² − bC + (R − r)² = 0 with b = L − π(R + r)." (2) "Take the larger root, then check the exact length." | If 519.0 mm: "Use radii in π(R + r) and (R − r)², not diameters." (f05:L183) The short formula's 1023.9 mm is accepted: here it is 0.004 mm from the exact value |
| F05-P108 | LO4 | "Two pulleys of 200 and 300 mm diameter are to be joined by a crossed belt. (a) Can a 1.2 m belt be used? (b) How far apart must the shafts be for a 2.4 m belt?" | (a) No: even with the pulleys touching a crossed belt needs 1.571 m; (b) 766.1 mm (f05:L185, L186, L189) | (1) "With the pulleys touching, a crossed belt has no straight spans: L = 2π(R + r)." (2) "For (b), the short formula with (R + r)², then one correction." | If (a) "yes": "With the pulleys touching, a crossed belt already needs 1.571 m. If the short formula gave you about 201 mm, you used (R − r)², which is for an open belt; with (R + r)² the equation has no real answer." If (a) "yes" from 1.295 m: "1.295 m is the shortest open belt; a crossed belt needs more." If 766.5 mm in (b): "That is the short formula's value; correct it once." (f05:L195, L196) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FF-15:

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| shaft speed | 0.05 rev/min | 0.002 | 370.8; 371 rev/min | 376.3, 385.9, 367.5, 378.3 (P102); 4350 (P101) |
| angle (wrap, γ) | 0.05° | 0.002 | 159.3°; 159° | 137.8°, 200.7°, 180° (P103); 162.7°, 139.0° (P104) |
| belt length | 0.0005 m | 0.0005 | 4.341 m; 4.34 m | 4.298 m, 5.661 m (P105); 2.577 m for 2.598 m (P106) |
| length difference | 0.05 mm | 0.02 | 21.8 mm; 22 mm | 321.8 mm (P106) |
| centre distance | 0.05 mm | 0.0001 | 1023.9 mm; 1024 mm | 519.0 mm (P107); 983.0 mm for 982.6 mm (P006); 766.5 mm for 766.1 mm (P108) |
| driver's rim speed | 0.005 m/s | 0.002 | 11.31 m/s | — |
| ratio ω₂/ω₁ | 0.0005 | 0.002 | −0.394 | +0.394 for a crossed belt (sense marked separately) |

A sense ("the same way", "the opposite way", "anticlockwise", "clockwise") and a yes-or-no answer (P108 (a)) are marked separately from any number, as a choice. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1. A slip that falls inside the tolerance is not used for feedback: the short formula's answer is accepted in P105 (0.03 mm off) and P107 (0.004 mm) (5.5-F13). The same holds for the length fields of P001 to P005 and for P005's open centre distance (0.02 mm off). The centre-distance rule (0.05 mm + 0.01 %) does tell the two apart in P005 (crossed, 0.72 mm), P006 (0.38 mm) and P108 (b) (0.40 mm), so the one correction is assessed (5.5-F18). The sense choices of P001 to P004, P101 and P102, the pulley choice of P103 (a) and the yes-or-no of P108 (a) are choice fields.

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.5 heading 9, draft): "Two tangent lines fix the belt: its length, its wrap and its direction. The small pulley of an open drive has the least wrap."
- **Formula and condition sheet.**

| Quantity | Open belt | Crossed belt | Condition |
|---|---|---|---|
| Belt-line angle | sin γ = (R − r)/C | sin γ = (R + r)/C | C > R + r |
| Wrap | small π − 2γ, large π + 2γ | π + 2γ on both | γ in rad |
| Exact length | 2C cos γ + π(R + r) + 2γ(R − r) | 2C cos γ + (π + 2γ)(R + r) | thin, tight belt |
| Short formula (approximate) | 2C + π(R + r) + (R − r)²/C | 2C + π(R + r) + (R + r)²/C | never longer than the exact length |
| Centre distance for a belt | larger root of 2C² − bC + (R ∓ r)² = 0, b = L − π(R + r); then C + (L − L(C))/(2 cos γ) | same | L above the length with the pulleys touching |
| Speed | n₂ = n₁ (d₁ + t)/(d₂ + t)(1 − s), same way | same size, opposite way | s a given total slip |
| Driver's rim speed | v = π d₁ n₁/60 | same | the belt speed if the belt were thin |
| Middle line | L + π t | longer by a little more than π t | belt of thickness t |
| Shortest belt | exact length at C = R + r | 2π(R + r) | pulleys touching |

- **Limitations** (FE2, FE3): a thin, tight, straight belt of fixed length; no sag, stretch or creep; the slip is a given number, not a prediction; nothing about tension, power or whether a belt will hold (that is Belt tension and power). A real crossed belt rubs on itself where it crosses, so it suits shafts far apart at low speed `[Memory]`.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Belt tension and power (F06), linked by title with its true status (not labelled available). Back link: Gear terminology and ratio, for the velocity ratio and its sign.
- **Glossary** (master L1, U8): the words of the lesson, plain word first, engineering term second.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the drive in its plane, seen along the shafts; in A002 a ruler strip under it for the unrolled belt; instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip (wrap on each pulley; length; driven speed and sense) right. Mobile: stage, instruction, sentence, observation, controls, More. Advanced (More): numbers, equations, the four speeds, the short formula, the table of centre distances, the scrubber |
| Parameter schema | No numeric input in the Experiment. A001: Open / Crossed and Play; A002: Unroll; A003: centre distance by steps, and in More the crossed belt at 400 mm and "Fit a 3.000 m belt"; each commit is one case; hidden effective values (d₁, d₂, t, s, ω₁) are listed in More and exported |
| Diagram | The two pulleys with their centres, the belt from `tangentPoints` and the radii, the two spans numbered in running order, each wrap as a shaded sector with its angle, γ marked at the small pulley, the belt-speed arrows at one scale, curved sense arrows with words; all positions from model outputs only; the renderer computes nothing (master U7, A3). Text alternative from the model, for example: "Open belt on pulleys of 200 and 500 mm, shafts 1200 mm apart. The small pulley is wrapped 165.6°, the large one 194.4°. The belt is 3.518 m long. The driven pulley turns at 354.4 rev/min the same way as the motor." |
| Visualization policy (U7) | `2d-only`: a belt drive in one plane, seen along the shafts, is the whole geometry (plan 6.5 heading 10). A crossed belt twists out of the plane where its spans cross; the drawing shows the crossing as one span passing over the other, and the model ignores the twist (2.1). No 3D dependency or asset |
| Plot | None: the activities are pictures and a table. A003's table in More lists C, γ, both wraps, L and the short formula's error for each step |
| Playback | Belt travel and screen time are distinct (U4). Play runs one belt length in 6 s of screen time, "Slowed down" shown, and repeats until paused. Section change, hidden tab or unmount pauses (U4). Reduced motion: no continuous motion; Play steps the mark to the four joints in turn, with the turned angles printed. Unroll animates the pieces into a line in 2 s `[New]`; reduced motion shows the end state at once |
| Construction | Not applicable: no graphical construction method is taught in F05 (L3) |
| Compare, feedback, saved observation | A001 shows open and crossed side by side in More with the changed choice named (U5). The learner may save an observation with the run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; the overlap state at 340 mm keeps the pulleys and removes the belt, with the sentence; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F05"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-xy-ccw-v1"; `parametersSI` (every key of 2.2 present for the run, including hidden effective values); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, "thin tight belt on the pulley radii", "total slip given", "touching band 1e-12 C", "bisection on [R + r, (L − π(R + r))/2]", "short formula approximate"); `upstream` (none: G01 is a learning prerequisite only); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5, each a Numeric with its status and, where not valid, its reason; omitted quantities absent, not zero); `sampling` (coordinate "ℓ", unit "m", start 0, end L, intervals 100, endpoints included, step; absent for an infeasible run); `cursor` (ℓ and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,drive,driver_diameter_m,driven_diameter_m,given,centre_distance_m,belt_length_m,belt_thickness_m,slip,driver_speed_rad_per_s,belt_line_angle_rad,wrap_driver_rad,wrap_driven_rad,span_length_m,short_formula_length_m,short_formula_shortfall_m,centre_line_length_m,velocity_ratio_with_both,driven_speed_rad_per_s,driven_sense,belt_speed_m_per_s,status,reason`. (2) The belt path at the export grid plus the cursor row marked in `row`: `row,l_m,piece,x_m,y_m,direction_x,direction_y,driver_turn_rad,driven_turn_rad,time_s,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs, the drive drawn with its wraps, the learner's observation, results with their labels (exact, approximate), the sense in words, assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f05 output; the chapter output prints three to six decimals and is cited where it holds the number (finding 5.5-F2). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻¹² rad for angles, 1 × 10⁻¹² m for lengths and distances, 1 × 10⁻¹² for ratios, 1 × 10⁻⁹ |ω₁| for speeds (rad/s), 1 × 10⁻⁹ m/s for belt speeds, 1 × 10⁻¹² s for times and 1 × 10⁻¹² for the components of a unit vector; pieces, senses, statuses and codes must match exactly. Each numeric value in `draft/fixtures.json` carries its own `atol` and `rtol` by this rule (the speed tolerance evaluated for that case's ω₁). Inputs are SI; ω₁ = 900 rev/min is 94.2477796076938 rad/s. Unless stated: `given` `centre-distance`, t = 0, s = 0, ω₁ = 94.2477796076938 (anticlockwise).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F05-F0 | Starter hand-check: `open`, d₁ = d₂ = 0.2, C = 0.5, ω₁ = 62.8318530717959 | γ 0; wraps 3.14159265358979 both; L 1.62831853071796; short formula 1.62831853071796 (equal); ratio 1; diagnostic `f05.equal-pulleys` | ch:L171; f05:L199 to L209 | Starter check kept; executed 22 December 2026, correct |
| F05-F1 | Preset: `open`, d₁ = 0.2, d₂ = 0.5, C = 1.2, t = 0.005, s = 0.03 | γ 0.125327831168065; wrap driver 2.89093699125366, driven 3.39224831592592; smaller `driver`; span 1.19058808997907; arcs 0.289093699125366, 0.848062078981481; L 3.51833195806498; short 3.51830742875643; shortfall 0.0245293085514575 mm; centre line 3.53403992133293; ratios 0.4, 0.405940594059406, 0.388, 0.393762376237624; ω₂ = 0.393762376237624 ω₁; sense `same`; belt speed 9.42477796076938, centre line 9.66039740978861 | ch:L136 to L138, L143, L144; f05:L6 to L15 | Ordinary nominal case, open |
| F05-F2 | F1 with `crossed` | γ 0.295968803358931; wraps 3.73353026030766 both; span 1.1478240283249; L 3.60238364775748; short 3.60164076208976; centre line 3.62107308908867; ratios −0.4, −0.405940594059406, −0.388, −0.393762376237624; sense `opposite`; L − L(F1) = 84.0516896925001 mm | ch:L139 to L144; f05:L16 to L26 | Crossed nominal case |
| F05-F3 | A003: F1 with C = 0.9, 0.6, 0.4, 0.36 | γ 0.167448079219689, 0.252680255142079, 0.384396774495639, 0.429775431304528; wrap driver 2.80669649515041, 2.63623214330564, 2.37279910459852, 2.28204179098074; L 2.92461578745222, 2.33725650916128, 1.95649630981469, 1.88301278502593; short 2.92455742875643, 2.33705742875643, 1.95580742875643, 1.88205742875643 | ch:L145 to L153; f05:L36 to L60 | Activity A003 |
| F05-F4 | A003: F1 with C = 0.35, 0.34; `open` C = 0.1 (inside R − r) | `infeasible`, `f05.pulleys-overlap` (all three); query `unsupported` `f05.no-belt` | ch:L157; f05:L61, L62, L238, L239 | Touching boundary and beyond |
| F05-F5 | F2 with C = 0.4 | γ 1.06543581651074; wraps 5.27246428661127; L 2.23266083493469; short 2.20580742875643 (shortfall 26.8534061782586 mm) | ch:L154 to L156; f05:L63 to L67 | Short formula far off at close centres |
| F05-F6 | F1 with `given` `belt-length`, L = 3.0 | C 0.938204556667697; short-formula C 0.938230630408254; shortest belt 1.86488627401219; at that C, wrap driver 161.60015575459° | f05:L69 to L74 | A003 More, fit a belt |
| F05-F7 | P003: `open`, d₁ = 0.15, d₂ = 0.45, C = 0.9, t = 0.006, s = 0.02, ω₁ = 150.79644737231 | γ 0.167448079219689; wraps 2.80669649515041, 3.47648881202917; L 2.76753615477273; short 2.76747779607694; ratios 0.333333333333333, 0.342105263157895, 0.326666666666667, 0.335263157894737; belt speed 11.3097335529233 | ch:L159 to L162; f05:L79 to L88 | Practice open case |
| F05-F8 | P004: `crossed`, d₁ = 0.3, d₂ = 0.6, C = 1.5, t = 0.008, s = 0.04, ω₁ = 25.1327412287183; and the same `open`, t = s = 0 | crossed: γ 0.304692654015398; wraps 3.75097796162059; L 4.5497576869801; ratios −0.5, −0.506578947368421, −0.48, −0.486315789473684; belt speed 3.76991118430775. Open: γ 0.10016742116156; wraps 2.94125781126667, 3.34192749591291; L 4.42872923178374 | ch:L163 to L169; f05:L90 to L104 | Practice crossed case |
| F05-F9 | P005: preset pulleys, `belt-length`, L = 3.2, `open` and `crossed` | open: C 1.0393786063878, short-formula C 1.03939770972321, shortest belt 1.86488627401219; crossed: C 0.987522157240216, short-formula C 0.98824257562623, shortest belt 2.19911485751286 | f05:L106 to L117 | Worked centre distance |
| F05-F10 | P006: `crossed`, d₁ = 0.25, d₂ = 0.35, `belt-length`, L = 3.0 | C 0.982598007838634; short-formula C 0.982982035429199; shortest belt 1.88495559215388 | f05:L119 to L125 | Practice centre distance |
| F05-F11 | P101: `open`, d₁ = 0.12, d₂ = 0.36, C = 1.0, ω₁ = 151.843644923507 | ratio 0.333333333333333; driven 483.333333333333 rev/min; sense `same` | f05:L127 to L136 | Assessment answer |
| F05-F12 | P102: `crossed`, d₁ = 0.25, d₂ = 0.4, C = 1.2, t = 0.006, s = 0.02, ω₁ = 62.8318530717959 | ratios −0.625, −0.630541871921182, −0.6125, −0.617931034482759; driven −370.758620689655 rev/min; sense `opposite` | f05:L137 to L147 | Assessment answer |
| F05-F13 | P103: `open`, d₁ = 0.18, d₂ = 0.54, C = 1.0 | γ 0.180986451246548; wrap driver 2.7796197510967 (159.260480389045°), driven 3.50356555608289 | f05:L148 to L153 | Assessment answer |
| F05-F14 | P104: `crossed`, d₁ = 0.16, d₂ = 0.4, C = 0.8 | γ 0.35757110364551; wraps 3.85673486088081 (220.974630229445°) | f05:L154 to L159 | Assessment answer |
| F05-F15 | P105: `open`, d₁ = 0.24, d₂ = 0.6, C = 1.5 | L 4.34109494720764; short 4.34106891450771 | f05:L160 to L165 | Assessment answer |
| F05-F16 | P106: `crossed`, d₁ = 0.3, d₂ = 0.5, C = 0.5 | γ 0.927295218001612; L 2.59847323583721; short 2.57663706143592; shortfall 21.8361744012898 mm | f05:L166 to L176 | Assessment answer |
| F05-F17 | P107: `open`, d₁ = 0.2, d₂ = 0.4, `belt-length`, L = 3.0 | C 1.02387379449008; short-formula C 1.02387770624984; shortest belt 1.576130602917 | f05:L177 to L183 | Assessment answer |
| F05-F18 | P108: `crossed`, d₁ = 0.2, d₂ = 0.3, `belt-length`, L = 1.2 and L = 2.4 | 1.2: `infeasible`, `f05.belt-too-short`, shortest belt 1.5707963267949; 2.4: C 0.766137835166895, short-formula C 0.766532937609602 | f05:L184 to L192 | Assessment answer; belt too short |
| F05-F19 | `open`, d₁ = 0.2, d₂ = 0.3, `belt-length`, L = 1.2 | `infeasible`, `f05.belt-too-short`; shortest belt 1.29543190403312; no short-formula C is output (the root 0.201084630169527 would lie inside R + r) | f05:L193 to L196 | The short formula would give a false answer |
| F05-F20 | Equal pulleys `crossed`: d₁ = d₂ = 0.2, C = 0.5, ω₁ = 62.8318530717959 | γ 0.411516846067488; wraps 3.96462634572477; L 1.70944040813612; short 1.70831853071796; ratio −1; diagnostic `f05.equal-pulleys`; smaller `equal` | f05:L210 to L218 | Equal pulleys, crossed |
| F05-F21 | Driver the large pulley: `open`, d₁ = 0.5, d₂ = 0.2, C = 1.2, ω₁ = 37.6991118430775 | wrap driver 3.39224831592592, driven 2.89093699125366; smaller `driven`; L 3.51833195806498 (as F1); ratio 2.5; driven 900 rev/min | f05:L219 to L227 | Speed-up drive; wraps follow the pulleys |
| F05-F22 | F2 with C = 0.35000035 (R + r times 1 + 10⁻⁶) | γ 1.56938211382182; wraps 6.28035688123344; span 0.000494974870559125; L 2.19911485817282 (just above 2π(R + r) = 2.19911485751286) | f05:L228 to L232 | Crossed belt just beyond touching |
| F05-F23 | F1 with C = 0.35000035 | γ 0.442910569732518; wrap driver 2.25577151412476; L 1.8648869064678 | f05:L233 to L237 | Open belt just beyond touching |
| F05-F24 | F1 with C = 0.35 − 10⁻¹³ and C = 0.35 + 10⁻¹³ (inside the band); C = 0.35 × (1 + 10⁻⁹) | the first two `infeasible` `f05.pulleys-overlap`; the last `valid` | by rule (2.6) | Band on both sides of the boundary |
| F05-F25 | Driver at rest: F1 with ω₁ = 0, t = s = 0 | geometry as F1; ω₂ 0; sense `at-rest`; belt speed 0; query `timeS` `unsupported` `f05.at-rest` | f05:L240 to L248 | Zero speed |
| F05-F26 | F2 with ω₁ = −94.2477796076938 (clockwise), t = s = 0 | driven 360 rev/min anticlockwise (ω₂ = −0.4 ω₁, positive); sense `opposite` | f05:L249 | Sense with a clockwise driver |
| F05-F27 | `crossed`, preset pulleys, `belt-length`, L = 1.9 | `infeasible`, `f05.belt-too-short`; shortest belt 2.19911485751286 | f05:L250 to L253 | Belt too short |
| F05-F28 | Properties over 140 drives (r 0.02 to 0.5 m, R/r 1 to 5, C from (R + r)(1 + 10⁻³) to 20 (R + r)) | open wraps add to 2π (largest error 0); crossed longer than open (least difference 0.002 m); exact minus short positive (least relative 3.9 × 10⁻¹⁰ open, 2.4 × 10⁻⁷ crossed); dL/dC = 2 cos γ (within 4.7 × 10⁻⁸ by central difference); crossed length depends on R + r only (spread 4.4 × 10⁻¹⁶); open centre-line length − length = π t (within 5.0 × 10⁻¹³) | f05:L254 to L263 | Property tests |
| F05-F29 | Queries of F1 and F2 with t = s = 0 at ℓ = 0, 0.5, span, span + 0.1, the end of the driver's arc, L/2, the end of span 2, L − 0.1, L | open: pieces span-1, span-1, span-1, arc-driver, arc-driver, span-2, span-2, arc-driven, arc-driven; points (1.16875, 0.248039185412305), (0.672671629175389, 0.185539185412305), (−0.0125, 0.0992156741649222), (−0.0902408898712882, 0.0430880702194707), (−0.0125, −0.0992156741649222), (0.264792123221494, −0.134151197905929), (1.16875, −0.248039185412305), (1.26780785234826, 0.240628541864669), (1.16875, 0.248039185412305); driven turned 2 rad at ℓ = 0.5; time 0.0530516476972984 s at ℓ = 0.5. Crossed: pieces in the same order; first point (1.12708333333333, −0.239130005901021); driven turned −2 rad at ℓ = 0.5 | f05:L265 to L281 and section 14 | Query, joints, closing of the path |
| F05-F30 | F1 with, one at a time: d₁ = 0; C = −1; s = 0.25; s = −0.01; t = −0.001; ω₁ = 2200; d₂ = NaN (JSON null with `nonFinite`, which the test turns into the double); an extra key | `f05.size-not-positive` (two); `f05.out-of-range` (four, with the field); `f05.not-valid` (two) | by rule (2.2, 2.6) | Single-field domains |
| F05-F31 | `given` `centre-distance` with `beltLengthM` also present; `given` `belt-length` with no `beltLengthM`; `drive` `quarter-turn`; `given` `pulley-size` | `f05.not-valid` (all four) | by rule (2.2) | Mode schema |
| F05-F32 | F1 queries at ℓ = −0.01 and ℓ = L + 0.01 | the queried output `unsupported`, `f05.position-out-of-range`; the run stays `valid` | by rule (2.6, 2.8) | Query domain |
| F05-F33 | The geometry entry of 2.7 on F08's pitch circles (p = 0.015875 m, 17 and 38 teeth: d = 0.0863947845340599 and 0.192239353668876 m), `open`: C = 0.5, 0.4, 0.6; `belt-length` L = 1.4605, 1.27, 1.651; tangent points at C = 0.509204456649912; 7 and 12 teeth with L = 16p; d₁ = 5.5 | lengths 1.44328426441602, 1.24468966931508, 1.64234846125457 m; C 0.508655659682011, 0.412763888668048, 0.604342572918342 m; the four tangent points; 7 and 12 teeth: `infeasible`, `f05.belt-too-short`; d₁ = 5.5: `invalid-input`, `f05.out-of-range` | f05:L404 to L442 and section 14 | The F08 edge, both directions, its domain and the case where no belt fits |

Coverage of the template's categories: ordinary source-style cases F7 to F18 (new numbers, no source); independently derived nominal F0, F1, F2, F3, F5; limit and zero F0, F20, F22, F23, F25; invalid cross-field F31; invalid single-field F30; infeasible F4, F18, F19, F24, F27; singular: none (the model has no singular state; the crossed belt's γ → 90° at touching is an infeasible boundary, F22, F24); branch open or crossed F1, F2 and every pair; event: none; unsupported F25 (query time), F32; boundaries on both sides F4 with F23 and F22, F24; symmetry and property F21, F26, F28; exact and approximate agreement F1 to F5, F9, F15, F16, F28; grid convergence: the walk of route C uses Richardson extrapolation (5.2); search convergence F6, F9, F10, F17, F18 and 5.2; the edge offered to F08 F33.

The fixtures are written as pure data to `draft/fixtures.json` by `reference/make_fixtures.py`, which takes every number from the reference module and finds it on a line of its output (F05-F30 to F32, the band cases and the statuses are by rule).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f05_reference.py`, exit 0 in about 0.4 s, output byte-identical on a second run. Largest disagreement between routes, per quantity (f05:L283 to L296): length, closed form against the construction, 2.0 × 10⁻¹⁶, against the walk, 8.0 × 10⁻¹² (crossed belt just beyond touching), and, open drive only, against the outline integral, 4.2 × 10⁻¹⁵; wrap on each pulley, closed form against the construction, 1.2 × 10⁻¹⁴, and against the outline (open), 2.2 × 10⁻¹⁶; span, 1.4 × 10⁻¹⁴; the walk closes on its start to 2.3 × 10⁻¹⁶ m and the spans are at right angles to the radii to 4.3 × 10⁻¹⁴; velocity ratio, formula against the belt's velocity at the driven arc, 1.1 × 10⁻¹⁶ (the sense agrees in every case); centre distance, bisection on the closed form against the secant method on the construction, 6.5 × 10⁻¹⁶, and the length at that centre distance against the target, 3.0 × 10⁻¹⁶. Section 8 of f05 output confirms that 101 of 101 cited chapter values print the same digits as this script (f05:L298 to L400). The belt speed and the centre-line length are single-method quantities (a product, and (3) on other radii); the centre-line length is checked against π t for the open drive by property (F28).

**Executed for revision 0.3** (24 December 2026, `py -3.11 -B`): `reference/f05_reference.py`, exit 0, 496 lines, byte-identical on a second run; lines 1 to 400 are unchanged from revision 0.2, so every earlier citation holds. The appended sections compare the belt on F08's pitch circles with the values F08 and the chapter output print (8 of 8 agree, f05:L443) and agree between routes to 6 × 10⁻¹⁶ (f05:L494 to L496). `reference/make_fixtures.py` wrote `draft/fixtures.json` (34 fixtures, 64 cases), byte-identical on a second run. Every numeric answer field of `draft/content.md` (57 of 57) and every bold number in it (48 of 48) was found in the two outputs, and each answer field was compared with the reference module's value for its own case. None of this tests an application: there is none.

**Executed for the audit repair** (24 December 2026, `py -3.11 -B`): `reference/f05_reference.py`, exit 0, with section 14 added at the end (lines 1 to 496 unchanged), byte-identical on a second run; `reference/make_fixtures.py` regenerated `draft/fixtures.json` (34 fixtures), byte-identical on a second run. The answer and displayed-arithmetic checks of the repaired manuscript are scratch checks, not tests of an application.

**Executed for runtime wave 2 stage A** (24 December 2026, `py -3.11 -B`): `reference/f05_reference.py` and `reference/make_fixtures.py`, each byte-identical on a second run. Section 15 was appended to the reference output (lines 1 to 505 unchanged). The `fixtures` array of `draft/fixtures.json` is unchanged; a `lesson` block of 89 values was added beside it.

**Executed for the screen repairs** (28 December 2026, `py -3.11 -B`): `reference/f05_reference.py` and `reference/make_fixtures.py`, each byte-identical on a second run. Ten values were appended to section 15 of the reference output (the earlier lines are unchanged); the `fixtures` array is unchanged and the `lesson` block now holds 99 values.

**Property tests** (written in `tests/model.test.ts` in runtime wave 1 and run locally on 24 December 2026; not a qualification): the open wraps add to 2π and the crossed wraps are equal; the crossed belt is never shorter than the open belt on the same pulleys and centres; the short formula is never longer than the exact length, and is equal to it for equal pulleys on an open belt; dL/dC = 2 cos γ; the crossed length depends on R + r only; the open centre-line length exceeds the length by π t; the centre distance found for a length gives that length back; the short-formula centre distance is never less than the exact one; the ratio's sign is + for open and − for crossed, and, with no slip, |ω₂/ω₁| > 1 exactly when the driver is the larger pulley (5.5-F27); slip never changes the sign; swapping driver and driven inverts the ratio and swaps the wraps; the query path is continuous, closes at ℓ = L, and its pieces have the lengths of the spans and arcs.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; every sense is named in words; the short formula's value never appears without "approximate" or its shortfall (FE1); no sentence claims a tension, a power, or that a belt will hold or slip (FE3).

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 counts, belt drawn without numbers); A001 Open and Crossed with Play; A002 Unroll; A003 every centre-distance step including 340 mm (belt removed, sentence shown), the crossed belt and Fit a belt in More; keyboard-only route; mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C4, C5 | A001 | P001, P002; P003, P004 | P101, P102 | F1, F2, F7, F8, F11, F12, F20, F21, F25, F26, F30 |
| LO2 | C1, C2 | A001, A003 | P001, P002; P003, P004 | P103, P104 | F0, F1 to F5, F7, F8, F13, F14, F20, F22, F23 |
| LO3 | C3 | A002, A003 | P001, P002; P003, P004 | P105, P106 | F0, F1 to F5, F7, F8, F15, F16, F20, F22, F23, F28 |
| LO4 | C6 | A003 | P005; P006 | P107, P108 | F4, F6, F9, F10, F17, F18, F19, F24, F27, F31 |

F29 and F32 (queries) serve the Experiment's drawing and Play for all objectives. F33 serves the edge offered to F08 and no objective of this topic.

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference script, the upstream G01 draft and the sibling drafts. None of them is edited here; each is for its owner's next draft or for faculty.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1, W2, P1 and P2; master L4 reserves `<topicId>-Pnnn` for problems, so "F05-P1" and "F05-P001" could be read as one ID | plan 6.5 heading 8; master L4 | F05-P001 to F05-P006 and F05-P101 to F05-P108, with a mapping (3.4) |
| 5.5-F2 | The chapter output prints three to six decimals, too few for a 1e−9 relative fixture tolerance | plan appendix B | `reference/f05_reference.py` prints full precision and checks 101 cited chapter values at their printed digits (f05:L298 to L400) |
| 5.5-F3 | The plan has no objective, case or model output for the centre distance of a given belt length, which the driving question ("how long a belt do you order") and the brief for this file ask for | plan 6.5 headings 2, 5, 8 | LO4, C6, P005, P006, P107, P108, the `belt-length` mode (2.2, 2.4), fixtures F6, F9, F10, F17 to F19, F27 |
| 5.5-F4 | **FM2 says every quantity has a closed form and only a best-value search runs in the application.** The centre distance for a given exact length has no closed form (the length equation is transcendental in C) | plan FM2 | A bounded bisection with a proven bracket runs in the model (2.4, WD-2), as Chapter 2's KM2 allows a bounded refinement; the short formula's quadratic root is given beside it, labelled approximate. For the owner: extend FM2 to name this search, or keep the exact centre distance out of the application |
| 5.5-F5 | **For G01's owner and the plan's:** G01's draft names ω₂/ω₁ the "velocity ratio", signed and written in full (G01 2.2, FG-1); the plan and this topic's title say "speed ratio" and write n₂/n₁ = d₁/d₂ unsigned (plan 6.5 heading 5) | G01 2.2; plan 6.5; FL1 | This file uses G01's signed ω₂/ω₁ in More and Solved problems and the plain words "speed" and "the same way / the opposite way" in sentences (FS4); "speed ratio" is kept as the plain name of ω₂/ω₁ and the title, and the lesson says both names, G01's first where it recalls G01 (5.5-F21). For FF-2 |
| 5.5-F6 | **For G01's owner and the plan's:** G01's draft uses convention `G-xy-ccw-v1` ("plane x-y, y up, anticlockwise positive", G01 2.1); this family uses `F-xy-ccw-v1` (FS1) with the same content. Two IDs for one frame make a learner's or a test's comparison of signs across the two families look like a change of convention. The plan's analogy (an open belt like an internal pair, a crossed belt like an external pair, plan 7.2 G-1) holds under both | G01 2.1; FS1; plan 7.2 | Kept `F-xy-ccw-v1`; for the master owner: one ID for the shared frame |
| 5.5-F7 | **For G01's owner:** G01's draft says its names are used by G02 to G07 (G01 2.4) and lists no learning dependent outside the Gears family, while F05 and F08 propose G01 as their one prerequisite (`TOPICS.md`, plan 7.2). G01 settles G-1 (the sign rule) as the plan hoped, uses φ for the pressure angle (G-5), and states v = ω r as its refresher; nothing in it conflicts with what F05 takes. Re-read on 24 December 2026 against G01's files on this branch: still so, and G01's manifest names M01 as its only prerequisite | G01 1, 2.3, 2.4; G01 `topic.ts`; plan 7.2 | No change needed in F05; for G01: name F05 and F08 as learning dependents when the edge is approved (FD-7) |
| 5.5-F8 | The plan's length is on the pulley radii (thin belt) while its speed ratio uses (d + t). With the plan's own 5 mm belt the belt's centre line is 15.7 mm longer (exactly π t for an open belt), about 640 times the short formula's 0.02 mm error, so the length a learner would order depends on which length a supplier quotes `[Memory]` | plan 6.5 headings 5, 6; f05:L11, L21 | The length on the radii stays the plan's length; the centre-line length is an extra output (2.5), shown in More and in P001 (b); for faculty: which length the notes use (FF-4) |
| 5.5-F9 | The plan uses one total slip s. Many treatments give a slip for each pulley, combined as (1 − s₁)(1 − s₂), close to 1 − (s₁ + s₂) `[Memory]`; creep is a separate effect | plan 6.5 heading 5 | One total slip (2.2); per-pulley slip and creep out of scope (1.2); for faculty (FF-1) |
| 5.5-F10 | **About siblings:** F07's draft (revision 0.3: 2.7, 5.5-F10) names F06 as the owner of the tension ratio and needs nothing from F05. The plan's FE2 row for F08 compares the chain's short formula with "the chain treated as a belt on the pitch circles", which is F05's open-belt length (3); F08's specification now asks for it (5.5-F19) | F07 draft 2.7; plan FE2; F08 2.7 | F05 offers F06 the wraps and belt speed, F08 the geometry and F07 nothing (2.7) |
| 5.5-F11 | The short formula's centre distance is always a little larger than the exact one, so it always exists when the exact one does; but the quadratic can also give a centre distance for a belt that cannot be fitted (0.201 m for a 1.2 m open belt on 200 and 300 mm pulleys, inside R + r = 0.25 m) | f05:L195; 2.4 | The model gives no short-formula centre distance for an infeasible run (F19); P108's feedback uses the case |
| 5.5-F12 | FM4 has no rounding for a ratio, for a small difference of two lengths, or for a slip in percent. At one decimal of a millimetre (FM4's size rule) the open preset's short-formula error would show as 0.0 mm. The plan's "0.03 mm" for the open preset (6.5 heading 6 table; FE2 row) is a double rounding: the value is 0.0245 mm (ch:L138 prints 0.025), which is 0.02 mm to two decimals | plan FM4, 6.5 heading 6, FE2; ch:L138; f05:L10 | Proposed here (2.5) as `[New]`: differences of lengths in mm to two decimals, the ratio to three decimals as G01, slip to 0.1 %; this file says 0.02 mm (C3, P001) |
| 5.5-F13 | In P105 and P107 the short formula's answer lies inside the answer tolerance (0.03 mm and 0.004 mm off); in P108 (b) it did too (0.4 mm) until the audit repair | f05:L164, L180, L190 | Accepted for P105 and P107; the centre-distance rule was tightened to 0.05 mm + 0.01 % so that P108 (b) asks for the correction (3.6); P106 is the item where the short formula fails (21.8 mm) |
| 5.5-F14 | FL1 gives no symbols for the centre distance C, the belt length L, the diameters d₁ and d₂, the belt thickness t, the slip s or the distance along the belt; the plan uses C, L, d, t and s without listing them | plan FL1, 6.5 heading 5 | C, L, d₁, d₂, t, s as the plan uses them, and ℓ for the distance along the belt (so that s keeps its meaning); for FF-2 |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F15 | Master L1 asks the Introduction for an estimated effort; none exists | — | No duration shown (1.1, 3.1); for the owner |
| 5.5-F16 | The Play rate (one belt length in 6 s), the Unroll time (2 s), the belt-speed scale (5 m/s) and the A003 steps are unmeasured proposals | — | Kept as `[New]` |
| 5.5-F17 | Rounded parts of a belt do not add to the rounded total: 1.191 + 0.289 + 1.191 + 0.848 is 3.519, but the preset belt is 3.518 m (crossed likewise, 3.603 against 3.602) | f05:L446, L449 | Where a learner adds parts, they are given in mm to two decimals (C3, P001, P002, 2.5). A002's list and figure give the parts in mm to two decimals; its observation sentence names only the straight parts' length, in the lesson's words |
| 5.5-F18 | The answer tolerance of 3.6 for a belt length (0.0005 m + 0.05 %) also accepts the short formula's length in P001 to P005; the first centre-distance rule (0.05 mm + 0.1 %) accepted its centre distance too, and is now 0.05 mm + 0.01 %; and a shortfall of 0.02 or 0.06 mm is smaller than the 0.05 mm band of a length difference, so an answer of zero would pass | 3.6; f05:L10, L20, L83, L94, L104 | The two small shortfalls are shown, not asked; P106, the `err` field of P002 and the centre distances of P005 (crossed), P006 and P108 (b) test the point; for faculty (FF-15) |
| 5.5-F19 | **F08 asks for the edge** (F08 2.7, WD-4, 5.5-F2, 5.5-F24). Adopted: F05 owns the equations, and F08 computing them would give one equation set two owners (master P2). Three points for F08: its 2.7 names the length and the tangent points, but its 508.7 mm is the centre distance for 92 links, so it needs the inverse too; its domain goes beyond F05's learner inputs (pitch circles to 4.775 m, chains to 400 m); and for some tooth pairs an even link count passes F08's chain-too-short test while no belt fits (7 and 12 teeth, 16 links: 15.87 pitches needed by F08's short formula, 16.06 by the belt; 868 pairs with 7 ≤ z₁ ≤ z₂ ≤ 150) | F08 2.4, 2.7; f05:L404 to L443 | The entry `beltGeometry` with a wider domain (2.7, WD-7); F08 omits the comparison when the status is `f05.belt-too-short` |
| 5.5-F20 | **F06's use** (F06 2.7, 5.5-F13) is confirmed: thin-belt speed, both wraps, the smaller wrap, the drive kind, the order of the spans. F06's draft 0.2 stated the tight span for an anticlockwise driver only, where it is span 1 (F06 revision 0.3 now states span 2 for a clockwise driver). F05 did not say where the slip sits for the belt speed | F06 2.4, 2.5, 2.7 | Both stated in 2.4 and 2.7 |
| 5.5-F21 | **G01 re-read on this branch.** G01's learner text calls ω₂/ω₁ the "velocity ratio", so a refresher that said the learner had written the "speed ratio" there was wrong. G01 also now has a model (`solvePair` and its equations), which the plan's G-6 says does not exist | G01 `lesson.ts`, `model.ts`; plan 7.2 G-6 | Refresher reworded (3.1); F05 still imports nothing from G01 |
| 5.5-F22 | P002 printed ω₂/ω₁ as −0.394, while 2.5 gives four decimals in a written answer | 2.5, 3.4 | −0.3938; −0.394 is accepted by 3.6 |
| 5.5-F23 | Revision 0.2 said the short formula is "always short" and its centre distance "always larger"; for equal pulleys on an open belt both are exact | f05:L209 | Wording corrected (2.4) |

Findings of runtime wave 1 (24 December 2026), from writing `model.ts` and its tests. No fixture, reference script or expected value changed.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F24 | 2.5 gave the query time as driverTurn/\|ω₁\|, which is negative for a clockwise driver | 2.4, 2.5 | \|driverTurn\|/\|ω₁\|, as the reference script computes it (time = ℓ divided by the rim speed) |
| 5.5-F25 | The middle line of a crossed belt needs C > R + r + t; pulleys that do not touch (C > R + r) can be closer than that, and 2.5 called the length always valid | 2.2, 2.5 | `centreLineLengthM` is absent there; the run stays `valid` and no code is given |
| 5.5-F26 | The equal-pulley sentences said both pulleys turn at the same speed, which a given slip makes false | 2.6; `draft/content.md` | "with no slip" added to both sentences, here and in the manuscript |
| 5.5-F27 | The property "the ratio exceeds 1 exactly when the driver is larger" is false with slip, for pulleys nearly equal | 5.2 | Restated for no slip |
| 5.5-F28 | 2.7 did not list what `beltGeometry` gives with a refusal or the excess of the short-formula root, both of which F05-F33 asks for | 2.7, F33 | Stated in 2.7; `diagnostics` carries the sentence and the fields |
| 5.5-F29 | No code for a snapshot the model does not take or a query distance that is not finite, and no order among the refusal codes | 2.6 | Stated in 2.6; `f05.unsupported-snapshot` added |
| 5.5-F30 | For wave 2: a belt too short has no centre distance, so the model gives no pulley positions for that state (with the pulleys touching or overlapping it gives `centreDistanceM` and `centres`); at rest the turns are 0 and the running direction is that of an anticlockwise driver; a centre distance found from a long belt can be above the 30 m input range and then cannot be entered back; the model gives the sentences of refusals and of equal pulleys only, not those of a valid drive | 2.2, 2.6, 2.8, 3.3 | Open for wave 2 |
| 5.5-F31 | Manifest: 1.1 gives no duration and a range of difficulty | 1.1, 5.5-F15 | `intermediate`; `estimatedMinutes` 1 as an unmeasured placeholder that must not be shown; no `modelDependencies` (superseded by 5.5-F32) |
| 5.5-F32 | The manifest needs a positive whole number of minutes and master L1 asks the Introduction for an estimated effort; a placeholder of 1 would be printed as a figure | master L1, U2; 1.1 | **Coordinator's decision, 24 December 2026, provisional and for the owner:** `estimatedMinutes` is 45, the planning figure F07 and F08 use, unmeasured and marked `[New]`. It reverses, provisionally, the earlier "no estimate" position of this section and of the change log; master U2's "do not invent duration" concerns the approved duration of the title bar |

Findings of runtime wave 2 stage A (24 December 2026), from writing `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. No model equation, fixture or earlier expected value changed, and no number of the manuscript needed correction.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F33 | Presentation points this file leaves open or does not fit: the order of the practice problems beside the worked ones; the growth of the belt for 10 mm more centre distance is a difference above 10 mm, which 2.5 gives one decimal (the manuscript first printed 19.84 mm and now prints 19.8 mm); the "Predict first" lines have no field in the shared lesson shape; the manuscript's word list has no units | 2.5, 3.2, 3.4 | **Provisional, for the owner:** practice in the order P003, P004, P006, so that each follows the worked problem it is paired with (P001, P002, P005); 19.8 mm, following 2.5; the predictions are exported beside the lesson; a unit column is added to the word list |
| 5.5-F34 | Limits of the shared screens: question cards show no hint; the lesson shape has no glossary, outcomes or next and back links; the solved page heads its cards "Worked example", while the manuscript says "Worked problem"; the shared advice shows the first slip of the list within the margin of the answer | 3.2, 3.4, 3.5, 3.7 | All content is written in full; hints are also kept apart in `hints`, the word list and the next and back links are exported beside the lesson, the Overview lists the manifest's objective titles, not the learner-worded outcomes of the manuscript, which no page shows. Each slip value of this topic, typed as printed, is marked wrong and shows its own sentence. For stage B and the shared screens |
| 5.5-F35 | What the model does not give a screen: the state sentences of a valid drive; pulley positions for a belt that is too short (5.5-F30); the short formula's value for a belt that cannot be fitted, which two common slips produce (5.5-F11); an adapter bound on the distance along the belt | 2.4, 2.6, 2.8, 3.4, 3.5 | The sentences are the view's, from section 3; the stage draws nothing for a belt that is too short; the model gives the two slip values through `shortFormulaCentreDistance` (5.5-F37); the adapter takes any exact whole-number range and the model refuses a distance off the belt. For a case with no belt the shared adapter answers a query with the run's own status and sentence, not the model's `f05.no-belt` |
| 5.5-F36 | **Screens (stage B), choices this file leaves open or that differ from it:** the straight parts are numbered 1 and 2 in activities 1 and 3; in activity 2 the four parts are numbered 1 to 4, as on the ruler, and no speed or turning arrows are drawn; the sense of each pulley is given in words in a line under the drawing; Unroll colours the parts on the drive as they appear on the ruler and does not move the pieces themselves; with reduced motion each press of Play takes the mark to the next joint; the belt shows from the start the shaded wraps but no values; the goals of the three activities in the manuscript are shown nowhere (3.3 specifies one instruction sentence each, and the first goal says that crossing changes the direction, which answers its guess). The exact entry and joint marks of the scrubber, γ at the small pulley and the "Find." lines, missing until 29 December 2026, are built (5.5-F41). No sentence answers the guess of the second activity. Where the guesses sit and what waits for them is 5.5-F40. Not built: saving an observation, the JSON and CSV export and the print record of 4.1 | 3.3, 4, 4.1 | **Provisional, for the owner.** The export and notebook stay open for every new topic |

Findings of the audit of the screens (28 December 2026) and their repair.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F37 | Terms of the printed working (sin γ, π(R + r), the extra curve, (R ∓ r)²/C, b, the term under the root, the one correction by hand, the short formula's root for a belt that cannot be fitted, and several common-slip speeds) were worked out in the screen files | 2.5, 2.7, 3.4, 3.5 | **Done:** fields of the model and `shortFormulaCentreDistance`, tested against the `lesson` block of the fixtures; each slip speed is a run of the model on the wrong drive. Adding the slip instead of taking it off stays a wrong sum in `content.ts` on a model speed |
| 5.5-F38 | Text: a reply of P106 printed its other marked answer; P001 printed 365.35 before 365.3; the gists of ideas 2 and 5 answered their own "Predict first"; the assessment note promised one question at a time; the Overview printed the study time a second time; "C_new" printed with its underscore; the activity 3 sentence read against a crossed belt shown from More, which also counted as a shaft distance stepped to | 3.2 to 3.5 | **Done:** "well short"; 365.347; new gists (the key statements of 3.2 stay as the explanation); the time is left to the shared page; "corrected C"; "the open belt"; only stepped distances count and the slider is off beside a case from More. **Not built, provisional:** the one-at-a-time question navigator of 3.5, since the shared page lists all eight. The "Predict first" lines of ideas 2, 3 and 5 still ask nearly what their Quick checks ask (3.2 gives the predictions) |
| 5.5-F39 | The Overview drawing was not Figure 1: an arrow on the driven pulley, shaded wraps beside a guess about the wrap, and no sizes, distance or speed | 3.1 | **Done:** an arrow on the driver only, no shading, the two diameters, "1.2 m" and "900 rev/min anticlockwise" printed (no dimension line; the speed at the foot of the drawing). The `labels` that `view.ts` lists for the other figures, not drawn at that repair, are drawn since 29 December 2026 (5.5-F41) |
| 5.5-F40 | The guesses stood below the controls, and More listed "What to observe", the numbers, the table of shaft distances and the two drawings before any guess or action | 3.3, 4 | **Corrected:** each guess, still optional, stands above the drawing. What to observe, the numbers, the two drawings of activity 1 and the table of activity 3 appear after a guess, or once the learner has chosen Crossed (activity 1), unrolled the belt (2), or tried three shaft distances, one of them 400 mm or closer (3). What to do and the values kept the same stay open. The worked-problem link to the crossed drive arrives with them shown |

Findings of runtime wave 3 (29 December 2026).

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F41 | Specified in sections 1 to 4 but not on the screens: the explored mark on the activity buttons; the exact entry and joint marks of the scrubber; γ at the small pulley; the short formula under More for the belt on the drawing; what each problem asks to be found; the radii to the touching points and the lettered sizes of the triangle; the labels of figures 1.3 and 3.2 and of the worked examples; the triangle of the stock-belt example; the end reading on the ruler | 1.3, 2.6, 2.8, 3.2 to 3.4, 4 | **Done,** inside the topic folder. A tick, read out as "explored", follows the completion rule of the task contract and is no score. The new marks and the short formula appear only after the action that already shows the numbers, so no guess is answered early. The triangle letters its sides on the drawing and the sizes stand below it. No model, fixture or reference change |
| 5.5-F42 | Screen faults: on a phone in Firefox the number of a straight part lay on "driver (motor)" when the shafts were close; dragging the large pulley did not prevent the browser's own handling of the press (WebKit can then select text and lose the next drag); the press was also measured from the drawing's border box, so it read a little off (under 1 px) | 4 | **Done:** a little more room above the drawings that carry the two names; the press on the handle is prevented and measured from inside the border. A screen test reads a press through a wide border; browser tests check overlapping labels at 320, 390 and 1366 px and drag twice running |
| 5.5-F43 | The typed distance of 2.8 is a number field in the Experiment, while section 4 says "no free entry" there | 2.8, 4 | **Built as 2.8 says, provisional for the owner:** the field moves the cursor, which is not a parameter (master S3), and commits no case; a distance off the belt shows the model's sentence and leaves the mark. Section 4's remark is read as being about parameters. Three new strings are in `draft/content.md` |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (F05 follows F04; G01 is ahead of it in the queue): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2, with the entry `beltGeometry`; no model import from G01), `Lab.tsx`, original assets F05-FIG1 to F05-FIG10 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): a pulley-and-belt drawing that F06 would reuse with tension shown by line thickness, a wrap sector, curved sense arrows. None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Runtime wave 1 has written `model.ts`, `tests/model.test.ts`, a draft manifest `topic.ts` and a placeholder `Lab.tsx`, preview-only and in no build. Runtime wave 2 stage A (24 December 2026) added draft, preview-only `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. Stage B added draft, preview-only screens (`Lab.tsx`, `Figures.tsx`, `Rig.tsx`, `TryBelt.tsx`) with screen and browser tests, and on 28 December 2026 the findings of an audit of those screens were repaired (5.5-F37 to 5.5-F39). Runtime wave 3 (29 December 2026) built the specified parts still missing from the screens (5.5-F41 to F43). The topic is still in no build: it is not on the review list. The Phase B drafts exist: `draft/content.md` (the lesson manuscript) and `draft/fixtures.json` (the fixtures of 5.1 as data, written by `reference/make_fixtures.py`). AGENTS.md item 4 (one topic vertical slice at a time) is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1, FF-2, FF-3, FF-4, FF-5, FF-15; every `[Memory]` statement |
| Upstream edges | BLOCKED | The G01 learning edge (FD-7) is not approved; G01 is on this branch as a preview-only draft, itself unreviewed (5.5-F5 to F7, F21). The offers to F06 and F08 (2.7) are not approved |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content, lesson and screens and their tests exist and pass locally (29 December 2026: 278 of 278 topic tests, all 34 fixtures); an agent's audit of the screens is not an independent review; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Run locally on 29 December 2026 with a temporary admission of the topic: its 16 browser tests passed in Chromium, Firefox and WebKit (Playwright's builds); the accessibility sweep and the identifier check passed in Chromium only. No real device or screen reader; not a qualification |
| Performance/security/export | BLOCKED | Not executed; the export of 4.1 is not built (5.5-F36) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |

**Phase B (24 December 2026).** Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Phase B is drafted on branch `claude/phase-b-friction`.

Record of revision 0.2: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f05`, cut from `claude/content-f04` at `2fafe42` (the F04 draft, itself cut from the F03, F02 and F01 drafts; no F01 to F04 file is changed on this branch), master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for topic F05.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown to learners | Change the path in the header, 1.4, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; lab links only for P001 and P002 | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default), add an Explore panel to 4, and give every problem a lab link |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1, FS4, FS5, FL1 symbols (γ, θ, v, n, ω; r and R), FE1 to FE3, FA1 to FA4, FM3 (the overlap state and its sentence), FM4 rounding | 2.1, 2.4 to 2.6, every answer of 3.4 and 3.5 | Change the symbols and words in 2 to 3 and re-run the script |
| FD-7 The G01 edge | A learning prerequisite only; no G01 model is imported (plan 7.2) | 1.1, 2.7, C5, 3.1 refresher, 4.1 `upstream` none | If G01 becomes a model edge: import its sign rule and ratio type in 2.7 and record its identity in `upstream` |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on; this branch is cut from the F04 branch (`claude/content-f04` at `2fafe42`), which is cut from the F03, F02 and F01 branches and from `integration/wave1-2026-12-22` | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the plan recommends writing the chapter SSOT (FW-1) before the topic SSOTs; the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-13 Records outside the topic | Status entries about this family say "topic F05" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-5, FD-6, FD-8, FD-11 and FD-12 are not used by F05 (F05 uses no g and no friction).

Working decisions of this file where the plan has no recommendation, or where it differs (each needs the owner, and the upstream owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | LO4 and the `belt-length` mode are added: the centre distance for a given belt, the shortest belt and the belt-too-short state (5.5-F3) | 1.2, 2.2, 2.4 to 2.6, C6, A003 More, P005, P006, P107, P108, F6, F9, F10, F17 to F19, F27 | Drop LO4 and the mode; A003 More loses "Fit a belt"; P005, P006, P107, P108 are replaced by length and wrap items |
| WD-2 | The exact centre distance is found in the model by bisection on [R + r, (L − π(R + r))/2] (5.5-F4) | 2.1 Method, 2.4, 2.8 | Report only the short-formula centre distance, labelled approximate, and the hand correction as teaching content |
| WD-3 | ω₂/ω₁ is signed and written in full as in G01's draft, with "speed ratio" as its plain name (5.5-F5); four ratios are output side by side (thin and no slip; thickness; slip; both) | 2.4, 2.5, C4, C5, 3.4, 3.6 | Show n₂/n₁ unsigned with the sense in words only, as the plan writes it |
| WD-4 | The centre-line length of a belt of thickness t is an extra output, beside the plan's length on the radii (5.5-F8) | 2.4, 2.5, A002 More, P001 (b), F1, F2, F28 | Drop the output and the sentence |
| WD-5 | One total slip s, up to 0.2; no per-pulley slip, no creep (5.5-F9) | 2.2, 2.4 | Add `slipDriver` and `slipDriven` with the product rule |
| WD-6 | The query coordinate is the distance ℓ along the belt from the start of span 1, in running order for an anticlockwise driver; the pulleys' turns follow the run's full ratio (2.4, 2.8) | 2.1, 2.5, 2.8, 4.1, F29, F32 | Make the model static and draw Play from the speeds alone (the renderer would then compute angles, which master U7 does not allow) |
| WD-7 | The edge F08 asks for is offered as a geometry entry `beltGeometry`, without thickness, slip or speed, with a wider domain than the learner's inputs (5.5-F19) | 2.7, 5.1 F33 | Withdraw the entry; F08 then omits its comparison and draws no straight runs, as its draft already provides |
| WD-8 | In the Phase B answer fields, short-formula errors under 0.1 mm are shown and not asked, and senses are choice fields (5.5-F18) | 3.4, 3.6, `draft/content.md` | Ask them with a tighter tolerance of their own (FF-15) |
| WD-9 | The whole given slip is taken at the driven pulley, so the belt speed is the driver's surface speed (the reading already implied by v = |ω₁| d₁/2) | 2.4, 2.7 | Split the slip between the pulleys, with WD-5 |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), the touching band (2.6), the rounding of ratios, length differences and slip (2.5), marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new cases P005 and P006 and the parts added to P001 and P004, the Play and Unroll timings and the belt-speed scale (5.5-F16).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.5, with G01's draft revision 0.2-draft (branch `integration/wave1-2026-12-22`) as the source of the signed velocity ratio, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("open/crossed tangent geometry and ideal/specified slip ratio", prerequisite G01, 2d-only, tangent feasibility, pulley non-overlap, the approximation kept separate), its exact open-belt length formula and its hand-check as fixture F05-F0, executed and correct. New: four objectives with mapping (LO4 added); the derivation of γ, the wraps and both exact lengths; the short formula with its error and dL/dC = 2 cos γ; the centre distance for a given belt by the short formula, a hand correction and a bounded bisection; the shortest belt and the belt-too-short state; the signed velocity ratio with thickness and slip and the sense; the centre-line length; the belt path and its query; input, output and state tables with ranges and sentences; ownership, offers and consumption with the gaps; sampling policy; six-section design; three activities with task contracts; six worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 33 fixtures; findings; working decisions. Added `reference/f05_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open.

**Revision 0.3 (24 December 2026), draft:** reconciled with the other specifications now on the branch. Adopted F08's candidate edge as the entry `beltGeometry` (2.7, F05-F33, WD-7), with its numbers checked. Confirmed F06's use and stated the clockwise tight span and where the slip sits (2.4, 2.7, WD-9). Re-read G01 on this branch and reworded the refresher to its "velocity ratio". Corrected: the short formula's "always short" and "always larger" (equal pulleys), parts that did not add to the rounded length, P002's ratio to four decimals, the rounding of length differences and of γ. Added sections 9 to 13 to the reference output (lines 1 to 400 unchanged), `reference/make_fixtures.py`, and the Phase B drafts `draft/content.md` and `draft/fixtures.json` (WD-8), on the owner's instruction of 24 December 2026 recorded in section 6. Findings 5.5-F17 to F23. No owner or faculty decision was taken; T0 and every gate stay BLOCKED. **Sweep of 24 December 2026:** the F06 row of 2.7 and 5.5-F20 updated for F06 revision 0.3; nothing else changed.

**Audit repair, 24 December 2026** (revision 0.3 unchanged; draft): an independent audit of the manuscript was applied. Scientific wording: |ω₁| d₁/2 is now called the driver's rim speed (the belt speed only for a thin belt), since the middle line of a thick belt moves faster; "both rims have the belt's speed" limited to a thin belt with no slip; P108's feedback now says that the crossed belt's short formula has no real root and that 201 mm comes from the open-belt term. Teaching added: the belt-line angle's name, why the middle line of an open belt is π t longer, the shortest belt that fits, a pulley choice in P103, a glossary. Marking: centre distance 0.05 mm + 0.01 % (was 0.1 %), so the one correction is assessed; the radian row of 3.6 removed. Model text: a band of 1 × 10⁻¹² L at the joints and ends of the query (2.4). Fixtures: `atol` and `rtol` on each numeric value; F05-F29 adds the other two joints; F05-F32 encodes the outcome on the queried output; F05-F30 encodes NaN by `nonFinite`; F05-F33's limit cites a line in metres; reference output section 14 added. Lab link kept for P001 and P002 only (3.4). Statements about F07 and F08 updated to their revision 0.3. Learner text: identifiers and authoring notes moved into comments, figures 1 to 10. Not done: no estimated effort (master U2; owner's decision, 5.5-F15). T0 and every gate stay BLOCKED.

**Revision 0.3, runtime wave 1, 24 December 2026:** `model.ts` and fixture tests as a draft, preview-only; no approval. Findings 5.5-F24 to 5.5-F31; 2.5, 2.6, 2.7, 5.2 and section 6 corrected accordingly, and two sentences of `draft/content.md`; no fixture, reference script or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Planning figure, 24 December 2026 (revision unchanged):** `estimatedMinutes` 45 replaces the placeholder 1 (1.1, 5.5-F32). Still draft; no approval; every gate as before.

**Revision 0.3, runtime wave 2 stage A, 24 December 2026:** run, view, content and lesson drafts, preview-only; no approval. Findings 5.5-F33 to 5.5-F35; section 15 of the reference output and the `lesson` block of the fixtures added; 5.2 and section 6 brought up to date. Status still draft; T0 and every gate BLOCKED.

**Close-out, 24 December 2026 (revision unchanged):** 3.1 now shows the 45-minute planning figure, as 1.1 does. The belt growth for 10 mm more centre distance is printed to one decimal (19.8 mm), as 2.5 says (5.5-F33).

**Revision 0.3, runtime wave 2 stage B (revision unchanged), draft:** the lesson screens and their screen and browser tests, preview-only; no approval. Finding 5.5-F36. The opening guess's note no longer gives its answer, and the Overview no longer repeats the objectives.

**Screen audit repair, 28 December 2026** (revision 0.3 unchanged; draft): the terms of the printed working moved into the model (2.5, 2.7), ten values appended to the reference output and the fixtures' `lesson` block (5.2); P106's reply, P001's speed step, two gists, the assessment note, the Overview drawing and the activity 3 controls corrected, with 3.3, 3.4 and 3.5 and the manuscript in step. Findings 5.5-F37 to 5.5-F39, and 5.5-F34 to F36 brought up to date. T0 and every gate stay BLOCKED.

**Guess pass, 28 December 2026** (revision 0.3 unchanged; draft): in the Experiment each guess stands above the drawing, and what under More answers it waits for the guess or the action (5.5-F40).

**Runtime wave 3, 29 December 2026** (revision 0.3 unchanged; draft): the parts of sections 1 to 4 still missing from the screens were built (explored marks, typed distance along the belt, joint marks, γ at the small pulley, the short formula for the belt shown, the "Find." lines, the labels and radii of the figures) and two screen faults repaired (5.5-F41 to F43; 5.5-F36 and F39 and section 6 brought up to date). Three interface strings added to `draft/content.md`; no model, fixture or reference file changed. T0 and every gate stay BLOCKED.

**Audit of wave 3, 29 December 2026 (revision unchanged; draft):** the direction words on the two figures are now the drive scene's words for the model's speeds, not words chosen in the figure. What the figures print is unchanged. No change to the model, a fixture or a marked answer.
